#!/usr/bin/env node
'use strict';

// NCLEX-RN Next Generation (NGN) Foundation Pilot Items Part 2 (110 original items):
// Chapter 5: Physiological Integrity — Basic Care, Comfort & Pharmacology (55 items: RN5.1=12, RN5.2=15, RN5.3=14, RN5.4=14)
// Chapter 6: Physiological Integrity — Risk Reduction & Physiological Adaptation (55 items: RN6.1=14, RN6.2=14, RN6.3=14, RN6.4=13)

const NCLEX_ITEMS_PHYSIO = [
  // ==================== CHAPTER 5: BASIC CARE, COMFORT & PHARMACOLOGY (55) ====================
  // RN5.1 Basic Care & Comfort (12)
  {
    chapter: 5, topicId: 'RN5.1', practiceId: 'CJ5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A nurse enters a post-operative room and sees a client\'s spouse pressing the morphine Patient-Controlled Analgesia (PCA) demand button while the client naps peacefully. What is the priority nursing action?',
    answer: 'Assess respiratory rate and sedation, and reinforce client-only PCA use',
    distractors: [
      'Thank the spouse for preventing breakthrough pain during afternoon rest',
      'Disable the entire PCA pump permanently and switch strictly to oral acetaminophen',
      'Increase the basal continuous morphine infusion rate so family need not press it',
    ],
    rationale: 'PCA safety relies on the client waking up to self-administer doses; "PCA by proxy" bypasses built-in sedation protection and risks fatal opioid respiratory arrest, requiring immediate respiratory assessment and family education.',
    wrongReasons: [
      'encouraging family members to trigger opioid boluses while the client sleeps creates severe overdose danger.',
      'permanently removing effective pain therapy penalizes the client when safety coaching resolves the hazard.',
      'adding or raising a continuous basal opioid infusion increases respiratory depression risk further.',
    ],
  },
  {
    chapter: 5, topicId: 'RN5.1', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A bedbound adult receiving continuous jejunostomy tube feeding lies flat at 10 degrees while resting. What is the priority nursing intervention to prevent aspiration pneumonia?',
    answer: 'Elevate the head of the bed to 30-45 degrees and keep it elevated continuously',
    distractors: [
      'Place the bed in slight Trendelenburg to aid intestinal formula flow',
      'Double the formula infusion speed so feeding completes before bedtime',
      'Flush the tube with 150 mL of air every hour to test gastric emptying',
    ],
    rationale: 'Maintaining head-of-bed elevation at 30-45 degrees throughout continuous enteral feeding (and for 30-60 minutes after bolus feeds) reduces gastroesophageal reflux and pulmonary aspiration.',
    wrongReasons: [
      'Trendelenburg positioning promotes immediate retrograde reflux into the airway.',
      'accelerating enteral flow increases abdominal distension, vomiting, and aspiration risk.',
      'injecting large air volumes distends the GI tract without reliably verifying tube position.',
    ],
  },
  {
    chapter: 5, topicId: 'RN5.1', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A client with a gastrostomy feeding tube has scheduled extended-release metoprolol succinate, enteric-coated aspirin, and liquid acetaminophen due. Which medication action is safe?',
    answer: 'Give liquid acetaminophen; request non-ER/EC alternatives for the pills',
    distractors: [
      'Crush all three tablets together into one fine powder and dissolve in formula',
      'Mix crushed enteric-coated aspirin directly into the continuous enteral feeding bag',
      'Hold all medications indefinitely because feeding tubes cannot deliver oral drugs',
    ],
    rationale: 'Never crush extended-release (ER) or enteric-coated (EC) tablets—doing so causes immediate toxic dose-dumping or mucosal injury—and never mix drugs into enteral formula; request liquid/immediate-release equivalents and flush separately with water.',
    wrongReasons: [
      'crushing extended-release beta-blockers releases a 24-hour dose instantaneously, risking severe bradycardia and hypotension.',
      'mixing medications into formula clogs tubing, alters bioavailability, and yields unpredictable dosing.',
      'liquid and crushable immediate-release medications are routinely and safely given via feeding tubes with water flushes.',
    ],
  },
  {
    chapter: 5, topicId: 'RN5.1', practiceId: 'CJ1', difficulty: 'foundational', cognitiveProcess: 'understand',
    prompt: 'During a skin check on an immobile nursing-home resident, the nurse observes an intact reddened area over the sacrum that does not turn pale when pressed gently with a gloved finger. How is this staged and managed?',
    answer: 'Stage 1 pressure injury; offload pressure immediately, turn q2h, and do NOT massage the area',
    distractors: [
      'Stage 2 pressure injury; massage briskly with alcohol lotion to restore blood flow',
      'Stage 3 pressure injury; apply tight dry adhesive tape directly over the redness',
      'Normal harmless skin warmth requiring no repositioning modifications',
    ],
    rationale: 'Intact skin with localized non-blanchable erythema defines a Stage 1 pressure injury; immediate pressure redistribution (q2h turns, heel offloading) prevents skin breakdown, while massaging over bony prominences shears fragile capillaries.',
    wrongReasons: [
      'Stage 2 involves partial-thickness dermal loss or open blister, and massaging damages ischemic tissue.',
      'Stage 3 represents full-thickness tissue loss exposing subcutaneous adipose fat.',
      'non-blanchable redness signals early microvascular tissue ischemia rather than normal skin warmth.',
    ],
  },
  {
    chapter: 5, topicId: 'RN5.1', practiceId: 'CJ1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A chronic heel wound is completely obscured by thick, hard, black leathery eschar tissue so the underlying wound bed depth cannot be visualized. How must the nurse classify this pressure injury?',
    answer: 'Unstageable pressure injury',
    distractors: [
      'Stage 2 partial-thickness skin tear',
      'Stage 4 injury automatically even though bone is not visible',
      'Stage 1 intact erythema beneath surface bruising',
    ],
    rationale: 'When full-thickness tissue loss is completely obscured by slough or eschar so true depth cannot be confirmed, NPUAP guidelines classify the wound as Unstageable—and stable dry intact heel eschar is NOT debrided unless infected.',
    wrongReasons: [
      'Stage 2 exhibits shallow pink dermis or serous blister without eschar or slough.',
      'Stage 4 requires direct visualization or palpation of exposed bone, tendon, or muscle.',
      'Stage 1 skin remains completely intact without necrotic eschar.',
    ],
  },
  {
    chapter: 5, topicId: 'RN5.1', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which dietary modification is appropriate for a client with acute chronic kidney disease (CKD Stage 4) showing rising potassium (5.4 mEq/L) and phosphorus (6.1 mg/dL)?',
    answer: 'Restrict high-potassium foods (bananas, oranges, potatoes) and high-phosphorus dairy/colas',
    distractors: [
      'Encourage daily baked potatoes, tomato juice, and salt substitutes containing potassium chloride',
      'Serve double portions of processed deli meats and aged cheese for extra protein',
      'Encourage unrestricted spinach smoothies paired with bran cereals',
    ],
    rationale: 'Advanced CKD impairs renal excretion of potassium, phosphorus, and sodium; avoiding bananas, potatoes, tomatoes, potassium-chloride salt substitutes, dark colas, and high-phosphorus dairy prevents lethal hyperkalemia and bone mineral disease.',
    wrongReasons: [
      'potatoes, tomatoes, and KCl salt substitutes deliver dangerous potassium loads in advanced renal disease.',
      'processed meats and aged cheeses are packed with excess sodium and absorbable phosphorus.',
      'spinach and bran are rich in potassium and phosphorus that accumulate in Stage 4 CKD.',
    ],
    verify: () => 5.4 > 5.0 && 6.1 > 4.5,
  },
  {
    chapter: 5, topicId: 'RN5.1', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A client with newly diagnosed celiac disease asks which breakfast meal is completely gluten-free and safe to eat.',
    answer: 'Scrambled eggs, fresh strawberries, and certified gluten-free corn tortilla',
    distractors: [
      'Whole-wheat toast topped with peanut butter and barley cereal',
      'Warm rye bagel served alongside malt-flavored breakfast shake',
      'Bran muffin baked with standard enriched wheat flour',
    ],
    rationale: 'Celiac disease causes autoimmune villous atrophy triggered by gluten in wheat, barley, rye, and malt (remember BROW—Barley, Rye, Oats unless certified GF, Wheat); eggs, fresh fruit, rice, and corn are naturally gluten-free.',
    wrongReasons: [
      'whole wheat and barley both contain gluten proteins that trigger intestinal villous inflammation.',
      'rye bread and barley malt contain high levels of toxic gluten.',
      'wheat bran and enriched wheat flour trigger severe celiac malabsorption flares.',
    ],
  },
  {
    chapter: 5, topicId: 'RN5.1', practiceId: 'CJ1', difficulty: 'foundational', cognitiveProcess: 'understand',
    prompt: 'An alert post-operative adult sits quietly watching television with BP 122/74 mmHg and HR 76 bpm, yet reports incisional pain as 8 out of 10. How should the nurse interpret this pain report?',
    answer: 'Accept 8/10 pain as real and treat promptly because client self-report is the gold standard',
    distractors: [
      'Withhold analgesics because normal blood pressure and pulse disprove severe pain',
      'Chart pain as 3/10 because watching television proves complete comfort',
      'Ask the family in the hallway to estimate the client\'s true pain level instead',
    ],
    rationale: 'Self-report is the single most reliable indicator of pain; physiological adaptation and distraction (watching TV) frequently occur during intense pain, so normal vitals never invalidate a client\'s reported pain severity.',
    wrongReasons: [
      'vital signs often normalize rapidly during severe pain and are unreliable indicators of pain intensity.',
      'distraction coping behaviors like television viewing do not negate genuine severe pain.',
      'proxy family estimates replace self-report only when a client cannot communicate.',
    ],
  },
  {
    chapter: 5, topicId: 'RN5.1', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which pain assessment scale is most appropriate for a 2-year-old preverbal toddler recovering from inguinal hernia repair?',
    answer: 'FLACC behavioral scale (Face, Legs, Activity, Cry, Consolability)',
    distractors: [
      'Standard adult 0-10 numeric verbal rating scale',
      'Written McGill descriptive adjective questionnaire',
      'Visual analog millimeter line requiring abstract fraction ranking',
    ],
    rationale: 'The FLACC scale scores five objective behavioral indicators (0-2 each, total 0-10) validated specifically for infants and preverbal toddlers aged 2 months to 7 years or non-verbal clients.',
    wrongReasons: [
      'two-year-olds lack numeric abstraction needed to rank pain accurately on a 0-10 scale.',
      'written adult vocabulary questionnaires exceed toddler literacy and cognitive development.',
      'continuous visual analog lines require abstract spatial scaling beyond early childhood.',
    ],
  },
  {
    chapter: 5, topicId: 'RN5.1', practiceId: 'CJ4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A nurse teaches a post-operative abdominal surgery client how to use a bedside incentive spirometer to prevent atelectasis. Which instruction is accurate?',
    answer: 'Seal lips around mouthpiece, inhale slowly and deeply, hold 3-5 seconds, and repeat 10 times hourly',
    distractors: [
      'Blow forcefully into the mouthpiece as hard as possible ten times per hour',
      'Lie completely flat supine while taking rapid shallow breaths through the tube',
      'Use the spirometer only once daily before bedtime to conserve energy',
    ],
    rationale: 'Incentive spirometry works via slow sustained maximal INHALATION (not blowing) in an upright seated position with a 3-5 second breath hold to open collapsed alveoli and prevent postoperative pneumonia.',
    wrongReasons: [
      'exhaling forcefully into an incentive spirometer fails to expand alveoli and defeats its design.',
      'supine shallow breathing reduces diaphragmatic excursion and worsens basilar atelectasis.',
      'once-daily use is far too infrequent to prevent rapid alveolar collapse after surgery.',
    ],
  },
  {
    chapter: 5, topicId: 'RN5.1', practiceId: 'CJ4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A client with an indwelling right-sided nephrostomy or pelvic fracture is on strict prolonged bed rest. Which bedside intervention directly prevents deep vein thrombosis (DVT)?',
    answer: 'Apply properly sized intermittent pneumatic compression (SCD) sleeves and encourage ankle pumps',
    distractors: [
      'Place a firm pillow tightly under both knees to flex calves continuously',
      'Massage swollen tender calves vigorously every four hours to boost flow',
      'Restrict daily oral water intake to 600 mL to reduce leg edema',
    ],
    rationale: 'Sequential compression devices, active calf ankle-pump exercises, hydration, and ordered pharmacologic prophylaxis prevent venous stasis and DVT, whereas knee pillows compress popliteal veins and calf massage can dislodge an existing clot into a lethal PE.',
    wrongReasons: [
      'placing pillows beneath the knees compresses popliteal venous return and promotes clot formation.',
      'massaging a swollen tender calf risks dislodging a DVT directly into the pulmonary arteries.',
      'severe fluid restriction increases blood viscosity and hypercoagulability.',
    ],
  },
  {
    chapter: 5, topicId: 'RN5.1', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A nurse is caring for a dying hospice client who develops noisy rattling airway secretions ("death rattle") while unresponsive and comfortable. Which comfort intervention is most appropriate?',
    answer: 'Turn side-lying, reassure family, and give ordered anticholinergic drops',
    distractors: [
      'Perform deep vigorous tracheal suctioning every fifteen minutes',
      'Infuse rapid intravenous saline boluses to thin oral secretions',
      'Insert a rigid oral airway and prepare for emergency intubation',
    ],
    rationale: 'Terminal pooled secretions are rarely distressing to an unresponsive dying client; gentle lateral positioning, anticholinergic drops (sublingual atropine/glycopyrrolate/scopolamine), and compassionate family reassurance preserve peaceful comfort.',
    wrongReasons: [
      'deep aggressive suctioning causes mucosal bleeding, gagging, and discomfort without stopping pooling.',
      'IV fluid boluses worsen pulmonary congestion and increase terminal airway secretions.',
      'invasive intubation contradicts hospice comfort-only goals of care.',
    ],
  },

  // RN5.2 Dosage Calculations, IV Drip Rates, Weight-Based & Parkland Math (15 — ALL VERIFIED!)
  {
    chapter: 5, topicId: 'RN5.2', practiceId: 'CJ5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An order calls for 1,000 mL of Lactated Ringer\'s to infuse via gravity over 8 hours using macrodrip tubing calibrated at 15 gtt/mL. Rounded to the nearest whole number, what is the correct drip rate?',
    answer: '31 gtt/min',
    distractors: [
      '125 gtt/min calculated by omitting the minute conversion',
      '63 gtt/min calculated using a doubled drop factor',
      '16 gtt/min calculated by dividing total volume by sixteen hours',
    ],
    rationale: 'Using `gtt/min = (Volume_mL * DropFactor) / Minutes`: `(1000 * 15) / (8 * 60) = 15000 / 480 = 31.25`, which rounds cleanly to 31 gtt/min.',
    wrongReasons: [
      '125 represents the hourly infusion rate in mL/hr rather than gravity drops per minute.',
      '63 gtt/min reflects an erroneous 30 gtt/mL drop factor rather than 15 gtt/mL.',
      '16 gtt/min delivers only half of the ordered fluid volume over eight hours.',
    ],
    verify: () => Math.round((1000 * 15) / (8 * 60)) === 31,
  },
  {
    chapter: 5, topicId: 'RN5.2', practiceId: 'CJ5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A provider orders 500 mL of 0.9% NaCl to infuse over 4 hours using 20 gtt/mL gravity tubing. Rounded to the nearest whole number, how many drops per minute should infuse?',
    answer: '42 gtt/min',
    distractors: [
      '21 gtt/min calculated using a 10 gtt/mL tubing set',
      '83 gtt/min calculated by infusing over two hours instead of four',
      '125 gtt/min representing the hourly electronic pump setting',
    ],
    rationale: 'Using the standard gravity formula `(Volume_mL * DropFactor) / Minutes`: `(500 * 20) / (4 * 60) = 10,000 / 240 = 41.67`, rounding cleanly to 42 gtt/min.',
    wrongReasons: [
      '21 gtt/min applies a 10 gtt/mL drop factor and delivers only half the ordered rate.',
      '83 gtt/min infuses the fluid twice as fast as ordered, risking volume overload.',
      '125 is the pump rate in mL/hr (500 / 4), not drops per minute.',
    ],
    verify: () => Math.round((500 * 20) / (4 * 60)) === 42,
  },
  {
    chapter: 5, topicId: 'RN5.2', practiceId: 'CJ5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An IV antibiotic piggyback of 100 mL cefepime is ordered to infuse over 30 minutes via an electronic infusion pump. At what rate in mL/hr should the nurse program the pump?',
    answer: '200 mL/hr',
    distractors: [
      '50 mL/hr which would stretch the infusion to two full hours',
      '100 mL/hr which would infuse the piggyback over sixty minutes',
      '300 mL/hr which would complete the antibiotic in twenty minutes',
    ],
    rationale: 'Since 30 minutes equals 0.5 hours, programming `100 mL / 0.5 hr = 200 mL/hr` delivers the entire 100 mL piggyback accurately in 30 minutes.',
    wrongReasons: [
      '50 mL/hr multiplies 100 by 0.5 instead of dividing, taking four times too long.',
      '100 mL/hr delivers the bag over one full hour rather than the prescribed thirty minutes.',
      '300 mL/hr infuses the antibiotic too rapidly (20 minutes) rather than over 30 minutes.',
    ],
    verify: () => (100 / 0.5) === 200,
  },
  {
    chapter: 5, topicId: 'RN5.2', practiceId: 'CJ5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A provider prescribes 250 mL of IV vancomycin to infuse over 90 minutes via an electronic pump to minimize infusion flushing. Rounded to the nearest whole number, what rate in mL/hr is programmed?',
    answer: '167 mL/hr',
    distractors: [
      '250 mL/hr infusing the entire bag in sixty minutes',
      '125 mL/hr extending the infusion to two full hours',
      '375 mL/hr multiplying total volume by 1.5 hours',
    ],
    rationale: 'Converting 90 minutes to 1.5 hours gives `250 mL / 1.5 hr = 166.67`, which rounds to 167 mL/hr on an electronic infusion pump.',
    wrongReasons: [
      '250 mL/hr infuses vancomycin in 60 minutes rather than the ordered 90 minutes.',
      '125 mL/hr extends the infusion to 120 minutes instead of 90 minutes.',
      '375 mL/hr multiplies instead of dividing by time, causing dangerous rapid vancomycin flushing.',
    ],
    verify: () => Math.round(250 / 1.5) === 167,
  },
  {
    chapter: 5, topicId: 'RN5.2', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A child weighs 44 lb. An oral antibiotic is ordered at 30 mg/kg/day divided into three equal doses every 8 hours. The liquid concentration is 100 mg/5 mL. How many mL should be given for ONE dose?',
    answer: '10 mL per dose',
    distractors: [
      '30 mL per dose giving the entire 24-hour total at once',
      '22 mL per dose forgetting to convert pounds into kilograms',
      '5 mL per dose providing only half of the ordered single dose',
    ],
    rationale: 'Convert weight first: `44 lb / 2.2 = 20 kg`. Daily total = `30 mg/kg * 20 kg = 600 mg/day`. Divided q8h (3 doses) = `200 mg/dose`. Using `100 mg/5 mL` (`20 mg/mL`): `200 / 20 = 10 mL` per dose.',
    wrongReasons: [
      '30 mL delivers the full 600 mg daily amount in a single dose—a threefold overdose.',
      '22 mL omits dividing pounds by 2.2, creating a dangerous 2.2x pediatric overdose.',
      '5 mL delivers only 100 mg per dose, under-treating the pediatric infection by half.',
    ],
    verify: () => {
      const kg = 44 / 2.2; // 20
      const dailyMg = kg * 30; // 600
      const singleMg = dailyMg / 3; // 200
      const ml = singleMg / (100 / 5); // 10
      return kg === 20 && singleMg === 200 && ml === 10;
    },
  },
  {
    chapter: 5, topicId: 'RN5.2', practiceId: 'CJ5', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'An 80 kg adult in cardiogenic shock has an order for IV dopamine at 5 mcg/kg/min. The pharmacy supplies dopamine 400 mg in 250 mL D5W. At what rate in mL/hr should the nurse set the infusion pump?',
    answer: '15 mL/hr',
    distractors: [
      '30 mL/hr doubling the ordered alpha/beta-adrenergic infusion rate',
      '7.5 mL/hr delivering only half of the ordered vasoactive dose',
      '60 mL/hr confusing total milligrams with micrograms per milliliter',
    ],
    rationale: 'Bag concentration = `(400 mg * 1000 mcg/mg) / 250 mL = 1,600 mcg/mL`. Hourly dose needed = `5 mcg/kg/min * 80 kg * 60 min/hr = 24,000 mcg/hr`. Pump rate = `24,000 / 1,600 = 15 mL/hr`.',
    wrongReasons: [
      '30 mL/hr delivers 10 mcg/kg/min, risking severe tachyarrhythmia and vasoconstriction.',
      '7.5 mL/hr delivers only 2.5 mcg/kg/min, leaving cardiogenic hypotension under-treated.',
      '60 mL/hr delivers 20 mcg/kg/min—a fourfold high-alert vasoactive overdose.',
    ],
    verify: () => {
      const concMcgMl = (400 * 1000) / 250; // 1600
      const rate = (5 * 80 * 60) / concMcgMl; // 15
      return concMcgMl === 1600 && rate === 15;
    },
  },
  {
    chapter: 5, topicId: 'RN5.2', practiceId: 'CJ5', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'A 75 kg adult in septic shock has norepinephrine ordered at 0.2 mcg/kg/min from a standard bag containing 4 mg in 250 mL D5W (16 mcg/mL). Rounded to one decimal place, what is the pump rate in mL/hr?',
    answer: '56.3 mL/hr',
    distractors: [
      '28.1 mL/hr using an incorrect 8 mg/250 mL double concentration',
      '112.5 mL/hr doubling the ordered vasopressor rate dangerously',
      '9.4 mL/hr forgetting to multiply minutes by sixty per hour',
    ],
    rationale: 'Concentration = `4,000 mcg / 250 mL = 16 mcg/mL`. Hourly dose = `0.2 * 75 * 60 = 900 mcg/hr`. Pump rate = `900 / 16 = 56.25 -> 56.3 mL/hr`.',
    wrongReasons: [
      '28.1 mL/hr assumes a double-strength 32 mcg/mL bag rather than the supplied 16 mcg/mL bag.',
      '112.5 mL/hr delivers 0.4 mcg/kg/min, risking severe limb/organ ischemia.',
      '9.4 mL/hr omits proper hour conversion and under-infuses life-saving vasopressor support.',
    ],
    verify: () => {
      const conc = (4 * 1000) / 250; // 16
      const mlHr = (0.2 * 75 * 60) / conc; // 56.25
      return conc === 16 && Number(mlHr.toFixed(1)) === 56.3;
    },
  },
  {
    chapter: 5, topicId: 'RN5.2', practiceId: 'CJ5', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'An 80 kg adult arrives in the ED exactly 2 hours after sustaining 40% TBSA partial-thickness burns (no pre-hospital IV fluids received). Using the Parkland formula (4 mL * kg * %TBSA), what hourly rate delivers the remaining first-8-hour volume?',
    answer: '1,067 mL/hr over the remaining 6 hours',
    distractors: [
      '800 mL/hr starting a brand-new eight-hour clock at emergency arrival',
      '1,600 mL/hr infusing the entire 24-hour total during the first eight hours',
      '400 mL/hr applying the slower second-phase 16-hour maintenance rate immediately',
    ],
    rationale: 'Parkland 24-hour total = `4 * 80 * 40 = 12,800 mL` LR; first half = `6,400 mL` within the first 8 hours FROM THE TIME OF BURN. Because 2 hours already elapsed, `6,400 mL / 6 remaining hours = 1,066.67 -> 1,067 mL/hr`.',
    wrongReasons: [
      '800 mL/hr ignores the two elapsed pre-hospital hours since the burn occurred, under-resuscitating burn shock.',
      '1,600 mL/hr infuses twice the first-phase volume and risks severe pulmonary edema and compartment syndrome.',
      '400 mL/hr is the rate for the subsequent 16-hour maintenance window (6,400 / 16).',
    ],
    verify: () => {
      const total24 = 4 * 80 * 40; // 12800
      const firstHalf = total24 / 2; // 6400
      const remHrs = 8 - 2; // 6
      return total24 === 12800 && Math.round(firstHalf / remHrs) === 1067;
    },
  },
  {
    chapter: 5, topicId: 'RN5.2', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A 90 kg adult arrives immediately after sustaining 30% TBSA thermal burns. Using the Parkland formula, what is the hourly Lactated Ringer\'s rate during the FIRST 8 hours and the NEXT 16 hours?',
    answer: '675 mL/hr for the first 8 hours, then 338 mL/hr for the next 16 hours',
    distractors: [
      '1,350 mL/hr for the first 8 hours, then 675 mL/hr for the next 16 hours',
      '450 mL/hr evenly across all twenty-four hours without phase splitting',
      '338 mL/hr for the first 8 hours, then 675 mL/hr for the next 16 hours',
    ],
    rationale: 'Total 24-hour Parkland volume = `4 * 90 * 30 = 10,800 mL`. First half (`5,400 mL`) over 8 hours = `675 mL/hr`; second half (`5,400 mL`) over 16 hours = `337.5 -> 338 mL/hr`.',
    wrongReasons: [
      '1,350 mL/hr infuses the entire 24-hour fluid volume in the first eight hours.',
      'flat 24-hour pacing fails to match peak capillary leak occurring during the first eight hours post-burn.',
      'reversing the two rates severely under-resuscitates early burn shock.',
    ],
    verify: () => {
      const total = 4 * 90 * 30; // 10800
      return total === 10800 && (total / 2 / 8) === 675 && Math.round(total / 2 / 16) === 338;
    },
  },
  {
    chapter: 5, topicId: 'RN5.2', practiceId: 'CJ6', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'A 33 lb child has an order for IV acetaminophen 250 mg every 6 hours. The pediatric reference states a safe single dose is 10-15 mg/kg/dose (max 75 mg/kg/day). How should the nurse respond?',
    answer: 'Hold and clarify because 250 mg exceeds the 225 mg safe single-dose limit',
    distractors: [
      'Administer 250 mg immediately because it sits safely inside the adult range',
      'Give 150 mg independently without notifying the prescribing provider',
      'Hold because 250 mg falls below the minimum therapeutic pediatric threshold',
    ],
    rationale: 'Weight = `33 lb / 2.2 = 15 kg`. Safe single-dose window = `10 * 15 = 150 mg` to `15 * 15 = 225 mg`. The ordered 250 mg exceeds the 225 mg/dose safety ceiling, so the nurse must hold and clarify with the provider.',
    wrongReasons: [
      'adult dosing ceilings never apply to a 15 kg child and risk hepatotoxicity.',
      'nurses cannot unilaterally alter a prescribed dose without a corrected provider order.',
      '250 mg is ABOVE the 225 mg upper limit rather than below the 150 mg minimum.',
    ],
    verify: () => {
      const kg = Math.round((33 / 2.2) * 10) / 10; // 15
      const minDose = kg * 10; // 150
      const maxDose = kg * 15; // 225
      return kg === 15 && 250 > maxDose && minDose === 150;
    },
  },
  {
    chapter: 5, topicId: 'RN5.2', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Using the pediatric Holliday-Segar 4-2-1 rule (4 mL/kg/hr first 10 kg, 2 mL/kg/hr next 10 kg, 1 mL/kg/hr each kg > 20), what is the hourly IV maintenance fluid rate for a 26 kg child?',
    answer: '66 mL/hr',
    distractors: [
      '104 mL/hr multiplying the entire 26 kg weight by 4 mL/kg/hr',
      '52 mL/hr multiplying the entire 26 kg weight by 2 mL/kg/hr',
      '78 mL/hr adding an extra 2 mL/kg/hr for weight above 20 kg',
    ],
    rationale: 'Applying the Holliday-Segar 4-2-1 pediatric maintenance fluid rule to a 26 kg child gives `(10 * 4) + (10 * 2) + (6 * 1) = 40 + 20 + 6 = 66 mL/hr`.',
    wrongReasons: [
      'applying 4 mL/kg/hr to all 26 kg overloads pediatric intravascular volume.',
      'applying 2 mL/kg/hr uniformly underestimates basal fluid needs for the first 10 kg.',
      'each kilogram above 20 kg adds 1 mL/kg/hr rather than 2 mL/kg/hr.',
    ],
    verify: () => (10 * 4) + (10 * 2) + (6 * 1) === 66,
  },
  {
    chapter: 5, topicId: 'RN5.2', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An adult with acute DVT has a continuous IV unfractionated heparin order of 1,200 units/hr. The premixed bag contains 25,000 units in 250 mL D5W (100 units/mL). What is the pump rate in mL/hr?',
    answer: '12 mL/hr',
    distractors: [
      '24 mL/hr assuming a 50 units/mL diluted heparin bag',
      '6 mL/hr delivering only 600 units per hour',
      '120 mL/hr misplacing the decimal point by a factor of ten',
    ],
    rationale: 'Concentration = `25,000 units / 250 mL = 100 units/mL`. Dividing ordered `1,200 units/hr` by `100 units/mL` equals exactly `12 mL/hr`.',
    wrongReasons: [
      '24 mL/hr delivers 2,400 units/hr—doubling high-alert heparin anticoagulation and hemorrhage risk.',
      '6 mL/hr under-anticoagulates an active DVT, risking clot propagation and pulmonary embolism.',
      '120 mL/hr would deliver a catastrophic 12,000 units/hr tenfold overdose.',
    ],
    verify: () => (1200 / (25000 / 250)) === 12,
  },
  {
    chapter: 5, topicId: 'RN5.2', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A 70 kg adult in diabetic ketoacidosis has an IV Regular insulin infusion ordered at 0.1 units/kg/hr. The pharmacy bag contains 100 units Regular insulin in 100 mL 0.9% NS (1 unit/mL). What is the correct pump rate?',
    answer: '7 mL/hr',
    distractors: [
      '70 mL/hr delivering 1.0 unit/kg/hr instead of 0.1 unit/kg/hr',
      '0.7 mL/hr delivering only one-tenth of the ordered insulin dose',
      '14 mL/hr doubling the initial continuous insulin infusion rate',
    ],
    rationale: 'Hourly insulin dose = `0.1 units/kg/hr * 70 kg = 7 units/hr`. At `1 unit/mL`, the infusion pump runs at exactly `7 mL/hr` (verified by two-RN double-check).',
    wrongReasons: [
      '70 mL/hr delivers a lethal tenfold insulin overdose precipitating severe hypoglycemia and hypokalemia.',
      '0.7 mL/hr fails to halt ketogenesis and prolongs severe DKA metabolic acidosis.',
      '14 mL/hr doubles the standard 0.1 units/kg/hr DKA infusion protocol.',
    ],
    verify: () => (0.1 * 70) / (100 / 100) === 7,
  },
  {
    chapter: 5, topicId: 'RN5.2', practiceId: 'CJ5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A client receives 100 mL/hr continuous IV maintenance fluid for 8 hours, drinks two 240 mL cups of water, and voids 920 mL of urine over the 8-hour shift. What is the client\'s exact net 8-hour fluid balance?',
    answer: 'Positive 360 mL (+360 mL)',
    distractors: [
      'Negative 360 mL (-360 mL) reversing intake and output subtraction',
      'Positive 120 mL (+120 mL) counting only one cup of oral water',
      'Positive 800 mL (+800 mL) omitting urinary output completely',
    ],
    rationale: 'Total intake = `(100 mL/hr * 8 hr) + (2 * 240 mL) = 800 + 480 = 1,280 mL`. Subtracting output `920 mL` gives `1,280 - 920 = +360 mL` net positive balance.',
    wrongReasons: [
      'intake (1,280 mL) exceeds output (920 mL), making balance positive rather than negative.',
      'omitting the second 240 mL cup undercounts total shift fluid intake.',
      '800 mL reflects only the IV intake rather than total intake minus output.',
    ],
    verify: () => ((100 * 8) + (2 * 240) - 920) === 360,
  },
  {
    chapter: 5, topicId: 'RN5.2', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An infusion order specifies magnesium sulfate 4 g loading dose in 100 mL to infuse over 20 minutes via electronic pump for severe preeclampsia. What pump rate in mL/hr delivers this loading dose accurately?',
    answer: '300 mL/hr',
    distractors: [
      '200 mL/hr which would take thirty minutes to infuse 100 mL',
      '100 mL/hr which would infuse the loading dose over one full hour',
      '600 mL/hr which would finish the high-alert load in ten minutes',
    ],
    rationale: 'Since 20 minutes equals `1/3` hour (`20/60`), programming `100 mL / (1/3 hr) = 300 mL/hr` delivers the 4 g loading dose cleanly in 20 minutes.',
    wrongReasons: [
      '200 mL/hr delivers 100 mL in 30 minutes rather than the ordered 20 minutes.',
      '100 mL/hr slows the loading dose to 60 minutes, delaying seizure prophylaxis.',
      '600 mL/hr infuses 4 g in only 10 minutes, risking acute maternal respiratory depression.',
    ],
    verify: () => Math.round(100 / (20 / 60)) === 300,
  },

  // RN5.3 High-Alert Medications, Antidotes, Anticoagulants & Drug Levels (14)
  {
    chapter: 5, topicId: 'RN5.3', practiceId: 'CJ6', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An adult taking warfarin for chronic atrial fibrillation has an INR of 5.6 (target 2.0-3.0) with fresh gingival bleeding and dark bruises. Which medication order should the nurse anticipate?',
    answer: 'Hold warfarin and administer Vitamin K (phytonadione)',
    distractors: [
      'Administer intravenous protamine sulfate immediately',
      'Increase tonight\'s warfarin tablet to stabilize clotting factors',
      'Infuse intravenous N-acetylcysteine over sixteen hours',
    ],
    rationale: 'Supratherapeutic warfarin (INR 5.6) with active bleeding requires holding warfarin immediately and administering its specific reversal agent, Vitamin K (plus 4-factor PCC if severe hemorrhage develops).',
    wrongReasons: [
      'protamine sulfate reverses unfractionated heparin (aPTT) rather than warfarin (INR).',
      'raising warfarin doses worsens severe coagulopathy and risks intracranial hemorrhage.',
      'N-acetylcysteine is the antidote for acetaminophen hepatotoxicity, not warfarin.',
    ],
    verify: () => 5.6 > 3.0,
  },
  {
    chapter: 5, topicId: 'RN5.3', practiceId: 'CJ6', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A client on continuous IV unfractionated heparin has an aPTT of 118 seconds (therapeutic 60-80 seconds) and active gross hematuria. After stopping the heparin pump, which antidote is anticipated?',
    answer: 'Intravenous protamine sulfate',
    distractors: [
      'Oral vitamin K tablet with breakfast',
      'Intravenous flumazenil push over thirty seconds',
      'Intramuscular glucagon injection',
    ],
    rationale: 'Protamine sulfate binds acidic heparin molecules rapidly to neutralize unfractionated heparin anticoagulation when aPTT is critically elevated with active hemorrhage.',
    wrongReasons: [
      'Vitamin K reverses warfarin-inhibited clotting factors and does not neutralize heparin.',
      'flumazenil reverses benzodiazepine sedation rather than anticoagulation.',
      'glucagon treats severe hypoglycemia or beta-blocker overdose rather than heparin bleeding.',
    ],
    verify: () => 118 > 80,
  },
  {
    chapter: 5, topicId: 'RN5.3', practiceId: 'CJ1', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'On Day 6 of subcutaneous unfractionated heparin prophylaxis, a postoperative adult\'s platelet count plunges from 280,000/mm3 to 110,000/mm3 with a newly swollen painful left calf. What is the priority nursing action?',
    answer: 'Stop ALL heparin products (including flushes) immediately and notify the provider for suspected HIT',
    distractors: [
      'Switch from unfractionated heparin to subcutaneous enoxaparin (LMWH) tonight',
      'Request an immediate prophylactic transfusion of two units of platelets',
      'Continue heparin because calf swelling means higher heparin doses are needed',
    ],
    rationale: 'A platelet plunge >50% (`(280-110)/280 = 60.7%`) on days 5-10 with new venous thrombosis strongly indicates Heparin-Induced Thrombocytopenia (HIT); STOP all heparin and LMWH immediately and anticipate non-heparin argatroban.',
    wrongReasons: [
      'enoxaparin (LMWH) cross-reacts with HIT antibodies and fuels lethal arterial and venous clotting.',
      'platelet transfusions add fuel to immune-mediated HIT thrombus formation unless catastrophic bleeding occurs.',
      'continuing heparin worsens paradoxical limb-threatening thrombosis in HIT.',
    ],
    verify: () => ((280 - 110) / 280) > 0.50,
  },
  {
    chapter: 5, topicId: 'RN5.3', practiceId: 'CJ5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Before administering a scheduled morning oral digoxin 0.125 mg tablet to an adult with heart failure, the nurse auscultates an apical pulse of 54 bpm for one full minute. What is the required nursing action?',
    answer: 'Hold the digoxin dose and notify the provider',
    distractors: [
      'Administer the tablet because apical pulse exceeds 50 beats per minute',
      'Check a ten-second radial pulse and give digoxin if radial beats feel strong',
      'Give half a tablet (0.0625 mg) independently to keep serum levels steady',
    ],
    rationale: 'For adults, count the apical pulse for a full 60 seconds prior to every digoxin dose and HOLD if heart rate is below 60 bpm (or <70 in children, <90 in infants) to prevent severe bradyarrhythmia or heart block.',
    wrongReasons: [
      'the standard adult nursing safety threshold for holding digoxin is below 60 bpm, not 50 bpm.',
      'a brief ten-second radial check misses irregular rhythms and cannot override a 54 bpm apical pulse.',
      'nurses must never unilaterally halve a medication dose without a provider order.',
    ],
    verify: () => 54 < 60,
  },
  {
    chapter: 5, topicId: 'RN5.3', practiceId: 'CJ6', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An adult receiving IV vancomycin every 12 hours for MRSA bacteremia has a trough level ordered prior to the fourth dose. When should the trough blood sample be drawn, and what is the typical therapeutic trough range?',
    answer: '30 minutes immediately BEFORE the next scheduled dose; target trough 10-20 mcg/mL',
    distractors: [
      '30 minutes immediately AFTER infusion ends; target trough 0.5-2.0 ng/mL',
      'Six hours midpoint between doses; target trough 50-80 mcg/mL',
      'Immediately before the very first loading dose; target trough 0.6-1.2 mEq/L',
    ],
    rationale: 'Vancomycin trough levels reflect lowest steady-state drug clearance to prevent nephrotoxicity and ototoxicity; draw 30 minutes before the fourth dose (typical target 10-20 mcg/mL, 15-20 for severe MRSA) and infuse over >=60 min.',
    wrongReasons: [
      '30 minutes after infusion measures a peak rather than a trough, and 0.5-2.0 ng/mL is digoxin\'s window.',
      'midpoint sampling misses true nadir clearance and 50-80 mcg/mL is severely nephrotoxic.',
      'before the first dose no drug is present, and 0.6-1.2 mEq/L is the therapeutic lithium window.',
    ],
  },
  {
    chapter: 5, topicId: 'RN5.3', practiceId: 'CJ5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A client has orders for 10 units Regular insulin and 24 units NPH insulin subcutaneously before breakfast. In what exact sequence does the nurse prepare both insulins in one syringe?',
    answer: 'Air into NPH then Regular; draw Clear (Regular) before Cloudy (NPH)',
    distractors: [
      'Draw cloudy NPH insulin first, then draw clear Regular insulin into the same syringe',
      'Mix insulin glargine (Lantus) into the same syringe to save one needle stick',
      'Shake the cloudy NPH vial vigorously until foam forms before withdrawing',
    ],
    rationale: 'Follow "Clear before Cloudy" (RN: Regular before NPH) after pressurizing NPH then Regular with air, preventing protamine-containing NPH from contaminating the fast-acting Regular vial; gently roll NPH rather than shaking.',
    wrongReasons: [
      'drawing NPH first contaminates the Regular vial with intermediate-acting protamine crystals.',
      'long-acting insulin glargine (Lantus) must NEVER be mixed in the same syringe with any other insulin.',
      'vigorous shaking creates air bubbles and damages insulin protein structure, altering accurate dosing.',
    ],
  },
  {
    chapter: 5, topicId: 'RN5.3', practiceId: 'CJ5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A telemetry client\'s serum potassium is 2.8 mEq/L and the provider orders IV potassium chloride 20 mEq. Which administration method is safe and mandatory?',
    answer: 'Dilute and infuse via controlled pump at <= 10 mEq/hr with ECG monitoring',
    distractors: [
      'Administer 20 mEq undiluted IV push slowly over two minutes through a hand vein',
      'Infuse 20 mEq over fifteen minutes without an electronic pump to fix K+ fast',
      'Inject concentrated potassium chloride intramuscularly into the deltoid muscle',
    ],
    rationale: 'Concentrated IV potassium chloride is a lethal ISMP high-alert drug that must NEVER be given IV push or undiluted; infuse strictly via diluted electronic pump (max 10 mEq/hr peripheral, 20 mEq/hr central with continuous ECG) after verifying urine output.',
    wrongReasons: [
      'IV push potassium chloride causes instantaneous fatal ventricular fibrillation and cardiac arrest.',
      'infusing 20 mEq in 15 minutes equals 80 mEq/hr—a lethal hyperkalemic infusion rate.',
      'concentrated KCl is severely caustic and never administered intramuscularly.',
    ],
    verify: () => 2.8 < 3.5 && 10 <= 10,
  },
  {
    chapter: 5, topicId: 'RN5.3', practiceId: 'CJ5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A teenager arrives in the emergency department 3 hours after ingesting twenty-five 500 mg acetaminophen tablets (12.5 g). Which specific antidote protects the liver?',
    answer: 'N-acetylcysteine (NAC)',
    distractors: [
      'Intravenous naloxone hydrochloride',
      'Intravenous calcium gluconate',
      'Intravenous digoxin immune Fab',
    ],
    rationale: 'Acetaminophen overdose (>4 g/day adult max; 12.5 g acute ingestion) depletes hepatic glutathione and generates toxic NAPQI; N-acetylcysteine replenishes glutathione stores most effectively when started within 8 hours.',
    wrongReasons: [
      'naloxone reverses opioid-receptor respiratory depression rather than hepatic NAPQI toxicity.',
      'calcium gluconate reverses magnesium toxicity or stabilizes myocardium in hyperkalemia.',
      'digoxin immune Fab binds toxic cardiac glycosides rather than acetaminophen metabolites.',
    ],
    verify: () => (25 * 500) / 1000 === 12.5 && 12.5 > 4.0,
  },
  {
    chapter: 5, topicId: 'RN5.3', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'During conscious sedation with IV midazolam for colonoscopy, an adult becomes unresponsive with SpO2 85% and RR 7/min. After supporting airway and oxygen, which specific benzodiazepine reversal agent is anticipated?',
    answer: 'Intravenous flumazenil',
    distractors: [
      'Intravenous protamine sulfate',
      'Intramuscular epinephrine 0.3 mg',
      'Intravenous atropine sulfate 1 mg',
    ],
    rationale: 'Flumazenil is the competitive GABA-receptor antagonist specifically reversing benzodiazepine oversedation (use cautiously in chronic benzodiazepine users due to seizure risk), alongside airway and ventilatory support.',
    wrongReasons: [
      'protamine sulfate reverses unfractionated heparin rather than benzodiazepine sedation.',
      'epinephrine treats anaphylaxis or cardiac arrest rather than GABA-mediated respiratory depression.',
      'atropine treats symptomatic bradycardia rather than benzodiazepine-induced apnea.',
    ],
  },
  {
    chapter: 5, topicId: 'RN5.3', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An adult taking warfarin for a mechanical mitral valve (target INR 2.5-3.5) asks about eating spinach salads. What is the most accurate nursing guidance?',
    answer: 'Eat a steady, consistent weekly amount of green leafy vegetables rather than making sudden swings',
    distractors: [
      'Eliminate every green vegetable permanently from your diet',
      'Double your spinach intake on days when minor nosebleeds occur',
      'Take over-the-counter aspirin daily alongside warfarin for extra protection',
    ],
    rationale: 'Sudden spikes in dietary Vitamin K antagonize warfarin (dropping INR and risking valve thrombosis), while abrupt elimination drives INR dangerously high; steady consistent Vitamin K intake keeps INR stable.',
    wrongReasons: [
      'eliminating nutritious vegetables completely is unnecessary and makes accidental intake swings hazardous.',
      'self-titrating anticoagulation with diet during active bleeding delays safe provider INR testing.',
      'adding unprescribed aspirin or NSAIDs sharply amplifies GI and intracranial bleeding risk.',
    ],
  },
  {
    chapter: 5, topicId: 'RN5.3', practiceId: 'CJ1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'An adult prescribed lisinopril (ACE inhibitor) for hypertension reports a persistent dry hacking cough and today notices new tongue and lip swelling. Which finding demands immediate emergency care?',
    answer: 'Tongue and lip swelling (ACE-inhibitor angioedema threatening airway obstruction)',
    distractors: [
      'Mild dry hacking cough which signals irreversible pulmonary fibrosis',
      'Expected slight reduction in morning systolic blood pressure',
      'Normal serum potassium of 4.4 mEq/L on clinic labs',
    ],
    rationale: 'While bradykinin-mediated dry cough is a nuisance side effect warranting switch to an ARB, acute lip/tongue swelling represents life-threatening ACE-inhibitor angioedema requiring immediate airway rescue and permanent ACEI discontinuation.',
    wrongReasons: [
      'ACE-inhibitor dry cough is non-life-threatening and resolves after switching drug class.',
      'gradual systolic blood pressure reduction is the intended therapeutic antihypertensive goal.',
      'a potassium of 4.4 mEq/L sits squarely within normal 3.5-5.0 mEq/L reference bounds.',
    ],
  },
  {
    chapter: 5, topicId: 'RN5.3', practiceId: 'CJ4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A client receiving subcutaneous insulin lispro (rapid-acting) at 07:30 asks when breakfast must arrive. What is the peak hypoglycemia window for rapid-acting insulin?',
    answer: 'Onset 15 min, peak 30-90 min; verify meal tray is present first',
    distractors: [
      'Onset at 4 hours and peak at 10 hours; inject well before morning rounds',
      'Peakless flat 24-hour action allowing skipped meals safely',
      'Onset at 2 hours and peak at 6-8 hours matching NPH profiles',
    ],
    rationale: 'Rapid-acting insulins (lispro, aspart, glulisine) begin lowering glucose within 15 minutes and peak in 30-90 minutes, so the meal must be right at the bedside before administration to avoid acute hypoglycemia.',
    wrongReasons: [
      'four-hour onset and ten-hour peak characterize intermediate NPH insulin rather than rapid analogs.',
      'peakless 24-hour coverage describes basal insulin glargine rather than prandial lispro.',
      'injecting rapid insulin hours before eating precipitates severe neuroglycopenic hypoglycemia.',
    ],
  },
  {
    chapter: 5, topicId: 'RN5.3', practiceId: 'CJ6', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An adult taking oral phenytoin for seizure prophylaxis has a serum phenytoin level of 28 mcg/mL (therapeutic 10-20 mcg/mL) with nystagmus and ataxia. What should the nurse do and teach for routine maintenance?',
    answer: 'Hold phenytoin, notify provider, and teach diligent dental hygiene',
    distractors: [
      'Give the next dose early because 28 mcg/mL is subtherapeutic for seizures',
      'Stop brushing teeth firmly to avoid triggering phenytoin gum overgrowth',
      'Expect phenytoin to enhance oral contraceptive effectiveness safely',
    ],
    rationale: 'Phenytoin above 20 mcg/mL causes cerebellar toxicity (nystagmus, ataxia, slurred speech) requiring hold and provider notification; long-term maintenance requires diligent oral hygiene/dental visits for gingival hyperplasia and backup non-hormonal contraception.',
    wrongReasons: [
      '28 mcg/mL significantly exceeds the 10-20 mcg/mL therapeutic range.',
      'poor dental hygiene worsens phenytoin-induced gingival hyperplasia rather than preventing it.',
      'phenytoin induces hepatic enzymes that REDUCE hormonal contraceptive efficacy.',
    ],
    verify: () => 28 > 20 && 10 < 20,
  },
  {
    chapter: 5, topicId: 'RN5.3', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'During an IV vancomycin infusion running rapidly over 25 minutes, an adult develops diffuse bright-red flushing and pruritus across the face, neck, and upper chest with stable BP 118/74 and clear lungs. What is the priority nursing action?',
    answer: 'Pause drip, request antihistamine, and resume slowly over >= 60-90 min',
    distractors: [
      'Double the pump rate so the antibiotic finishes before redness spreads',
      'Diagnose fatal IgE anaphylaxis and permanently ban all future antibiotics',
      'Ignore the flushing because it represents normal therapeutic bone penetration',
    ],
    rationale: 'Rapid vancomycin infusion triggers non-IgE mast-cell histamine release (vancomycin flushing reaction); pausing the drip, treating pruritus with diphenhydramine, and infusing slowly over >=60-120 minutes resolves it safely.',
    wrongReasons: [
      'speeding up the infusion intensifies histamine release and can trigger severe hypotension.',
      'isolated rate-dependent flushing with stable airway/BP differs from true IgE anaphylactic shock.',
      'continuing a rapid 25-minute infusion risks hemodynamic collapse from progressive vasodilation.',
    ],
  },

  // RN5.4 IV Fluids, Central Lines, Blood Transfusions, TPN Safety (14)
  {
    chapter: 5, topicId: 'RN5.4', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An adult with traumatic brain injury and elevated intracranial pressure (ICP) needs maintenance IV fluids. Which IV fluid tonicity is strictly CONTRAINDICATED because it worsens cerebral edema?',
    answer: 'Hypotonic 0.45% NaCl or D5W',
    distractors: [
      'Isotonic 0.9% normal saline maintaining stable osmolality',
      'Ordered hypertonic 3% NaCl infused via central pump for herniation',
      'Balanced isotonic crystalloid monitored closely for serum sodium',
    ],
    rationale: 'Hypotonic fluids (0.45% NaCl, or D5W once dextrose metabolizes) shift free water osmotically INTO brain cells, rapidly worsening cerebral edema and dangerous intracranial hypertension.',
    wrongReasons: [
      'isotonic 0.9% NaCl maintains intravascular volume without driving free water into cerebral tissue.',
      'hypertonic 3% NaCl intentionally draws excess water OUT of swollen brain parenchyma.',
      'avoiding free-water overload is the core neurocritical fluid goal rather than banning isotonic fluids.',
    ],
  },
  {
    chapter: 5, topicId: 'RN5.4', practiceId: 'CJ5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A nurse prepares to initiate a unit of packed red blood cells (PRBCs). Which intravenous priming solution and maximum infusion duration per unit are mandatory?',
    answer: 'Prime exclusively with 0.9% normal saline and complete transfusion within 4 hours',
    distractors: [
      'Prime with Lactated Ringer\'s and infuse slowly over eight hours',
      'Prime with D5W to nourish red cells and complete within six hours',
      'Infuse blood through the same lumen running maintenance potassium chloride',
    ],
    rationale: 'Only isotonic 0.9% NaCl is compatible with blood products (calcium in LR causes clotting; D5W causes hemolysis), and each PRBC unit must finish within 4 hours of leaving the blood bank to prevent bacterial proliferation.',
    wrongReasons: [
      'calcium in Lactated Ringer\'s binds citrate anticoagulant and clots the blood line, and 8 hours breeds bacteria.',
      'dextrose solutions cause osmotic swelling and hemolysis of transfused red blood cells.',
      'medications and electrolytes must never co-infuse through active blood administration tubing.',
    ],
  },
  {
    chapter: 5, topicId: 'RN5.4', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Eight minutes into a PRBC transfusion, the client develops rigors, chest tightness, flank pain, and BP drops from 124/78 to 92/58 mmHg. After stopping the blood immediately, what is the next exact tubing step?',
    answer: 'Disconnect blood tubing at hub and hang fresh 0.9% NS tubing',
    distractors: [
      'Flush the existing blood administration line with 50 mL of normal saline',
      'Leave the blood bag connected at 10 mL/hr so the IV site does not clot',
      'Discard the blood bag and tubing in regular biohazard trash immediately',
    ],
    rationale: 'Disconnecting at the hub and attaching NEW 0.9% NS tubing keeps venous access open for shock rescue WITHOUT pushing residual incompatible blood inside the old tubing into the client; return the intact bag and tubing to the blood bank for testing.',
    wrongReasons: [
      'flushing existing blood-filled tubing forces another 15-20 mL of hemolytic ABO-incompatible blood directly into the bloodstream.',
      'keeping incompatible blood running at any speed worsens fatal disseminated intravascular coagulation and renal failure.',
      'the blood bag and attached tubing must be returned intact to the blood bank for crossmatch investigation.',
    ],
  },
  {
    chapter: 5, topicId: 'RN5.4', practiceId: 'CJ1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Three hours into transfusing the second consecutive unit of PRBCs to an 82-year-old with heart failure, the client develops acute orthopnea, BP 168/94 mmHg, JVD, SpO2 88%, and diffuse bibasilar crackles. Which transfusion complication is occurring?',
    answer: 'Transfusion-Associated Circulatory Overload (TACO)',
    distractors: [
      'Mild localized allergic urticarial hives requiring only oral diphenhydramine',
      'Delayed febrile non-hemolytic reaction without cardiopulmonary compromise',
      'Hypovolemic anaphylactic collapse requiring rapid fluid boluses',
    ],
    rationale: 'Hypertension, jugular venous distension, pink crackles, and dyspnea during rapid or multi-unit transfusion in an elderly heart-failure client define TACO; stop/slow transfusion, sit upright, give O2, and anticipate IV diuretics (furosemide).',
    wrongReasons: [
      'mild allergic reactions cause itching and hives without hypertensive pulmonary edema or JVD.',
      'non-hemolytic febrile reactions present primarily with fever >1 C rather than hydrostatic pulmonary edema.',
      'anaphylaxis produces severe hypotension and bronchospasm rather than hypertension and JVD.',
    ],
  },
  {
    chapter: 5, topicId: 'RN5.4', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A hospitalized adult receiving continuous Total Parenteral Nutrition (TPN) via a PICC line has 10 mL left in the bag, and pharmacy notifies the nurse the next TPN bag will arrive 60 minutes late. What should the nurse hang temporarily?',
    answer: '10% dextrose in water (D10W) at the exact same hourly infusion rate',
    distractors: [
      '0.9% normal saline at half speed until TPN returns',
      'Stop the central line completely and cap the lumen for one hour',
      'Infuse sterile water for injection to keep the PICC lumen flushed',
    ],
    rationale: 'High endogenous insulin secretion driven by dextrose-rich TPN causes rapid, severe rebound hypoglycemia if TPN halts abruptly; infusing D10W temporarily at the matching rate protects blood glucose safely.',
    wrongReasons: [
      'dextrose-free normal saline provides zero glucose to buffer circulating endogenous insulin.',
      'capping the central line abruptly without dextrose risks neuroglycopenic seizures.',
      'plain sterile water without solutes causes severe intravascular hemolysis.',
    ],
  },
  {
    chapter: 5, topicId: 'RN5.4', practiceId: 'CJ5', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'While changing an open central venous catheter cap, the nurse hears a brief sucking sound and the client suddenly develops dyspnea, chest pain, cyanosis, and hypotension. What is the immediate positioning and nursing rescue?',
    answer: 'Clamp line, place left-lateral Trendelenburg, give O2, and call provider',
    distractors: [
      'Sit the client upright at 90 degrees and encourage deep rapid coughing',
      'Flush the central line forcefully with 20 mL saline to clear the air bubble',
      'Place the client prone flat on the abdomen and monitor for thirty minutes',
    ],
    rationale: 'Suspected venous air embolism requires clamping the line immediately to halt further air entry and placing the client in LEFT-LATERAL TRENDELENBURG to trap the air bolus inside the right atrium away from the pulmonary outflow tract.',
    wrongReasons: [
      'sitting upright drives buoyant air straight into the pulmonary artery or cerebral circulation.',
      'flushing pushes additional air rapidly into right-ventricular outflow, precipitating arrest.',
      'prone positioning does not trap air inside the right atrium and delays urgent resuscitation.',
    ],
  },
  {
    chapter: 5, topicId: 'RN5.4', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'To prevent air entry when removing a non-tunneled subclavian central venous catheter, what breathing maneuver and body position are instructed?',
    answer: 'Place supine/Trendelenburg and have client hold breath (Valsalva) on pull',
    distractors: [
      'Sit upright in a chair and take a deep rapid gasp inward as the line slides out',
      'Stand beside the bed breathing rapidly to keep jugular veins empty',
      'Leave the insertion exit site completely uncovered to air-dry for one hour',
    ],
    rationale: 'Supine/Trendelenburg positioning plus holding breath/bearing down (Valsalva) elevates intrathoracic venous pressure above atmospheric pressure, preventing negative-pressure air suction into the open vein tract; cover immediately with an occlusive sterile dressing.',
    wrongReasons: [
      'sitting upright and gasping inward generates strong negative venous pressure that sucks air directly into the subclavian vein.',
      'standing upright reduces central venous pressure and dramatically increases air-embolism risk.',
      'an unoccluded fresh central tract permits delayed air entry through the skin tunnel.',
    ],
  },
  {
    chapter: 5, topicId: 'RN5.4', practiceId: 'CJ1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Inspecting a client\'s peripheral IV site infusing 0.9% NS, the nurse notes cool pale taut skin, swelling around the cannula, and slowed infusion rate without redness or purulence. What complication is present and what action follows?',
    answer: 'IV infiltration; stop infusion, remove catheter, elevate limb, and apply compress',
    distractors: [
      'Purulent septic phlebitis; keep the line infusing while applying antibiotic ointment',
      'Normal positional slowing; flush firmly with 10 mL normal saline to reopen flow',
      'Systemic fluid overload; elevate head of bed while leaving the swollen catheter infusing',
    ],
    rationale: 'Cool, blanched, edematous tissue around a sluggish peripheral IV defines non-vesicant infiltration (fluid leaking into subcutaneous tissue); discontinue the catheter immediately, elevate the limb, and restart in a different extremity/proximal site.',
    wrongReasons: [
      'phlebitis presents with warmth, erythema, tenderness, and a palpable venous cord rather than cool blanched edema.',
      'flushing a dislodged infiltrated catheter forces additional fluid into damaged interstitial tissue.',
      'leaving an infiltrated catheter infusing worsens compartment edema and tissue injury.',
    ],
  },
  {
    chapter: 5, topicId: 'RN5.4', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A client receiving continuous IV norepinephrine through a peripheral line complains of intense burning pain and blanching around the insertion site. What is the priority nursing action?',
    answer: 'Stop drip immediately and notify provider for phentolamine extravasation care',
    distractors: [
      'Slow the norepinephrine drip by half and apply a tight elastic bandage',
      'Flush the burning peripheral catheter briskly with 20 mL lactated Ringer\'s',
      'Switch the same infiltrated line to 5% dextrose without assessing tissue blanching',
    ],
    rationale: 'Vesicant vasopressor extravasation causes severe ischemic tissue necrosis; stop the infusion immediately, aspirate residual drug if protocol directs, elevate, and prepare local subcutaneous phentolamine rescue while securing central venous access.',
    wrongReasons: [
      'continuing vesicant vasopressor infusion into interstitial tissue causes deep full-thickness skin sloughing.',
      'flushing forces concentrated norepinephrine deeper into surrounding ischemic subcutaneous tissue.',
      'reusing an extravasated catheter risks ongoing tissue damage and loss of critical vasopressor delivery.',
    ],
  },
  {
    chapter: 5, topicId: 'RN5.4', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which safety rule governs administration of Total Parenteral Nutrition (TPN) through a multi-lumen central venous catheter?',
    answer: 'Use one dedicated lumen with an in-line filter and 24-hour tubing changes',
    distractors: [
      'Piggyback routine IV antibiotics directly into the TPN lumen to save ports',
      'Reuse the same TPN administration tubing for 96 hours to minimize breaks',
      'Monitor capillary blood glucose only once weekly once infusion stabilizes',
    ],
    rationale: 'Hypertonic dextrose/amino-acid TPN promotes rapid microbial growth and precipitation; dedicating one exclusive central lumen with an in-line filter, 24-hour tubing changes, and q4-6h glucose checks prevents CLABSI and hyperglycemia.',
    wrongReasons: [
      'co-infusing medications into the TPN lumen causes lethal chemical precipitates and infection.',
      'lipid and TPN tubing must be replaced every 24 hours rather than 96 hours due to high bacterial growth risk.',
      'TPN causes rapid glycemic swings requiring capillary glucose monitoring every 4-6 hours.',
    ],
  },
  {
    chapter: 5, topicId: 'RN5.4', practiceId: 'CJ4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An adult with a left-arm arteriovenous (AV) dialysis fistula needs a peripheral IV catheter and blood pressure checks on admission. Where must the nurse perform both procedures?',
    answer: 'Strictly on the right arm; place a Limb Alert sign above the bed protecting the left fistula arm',
    distractors: [
      'Use the dilated left-arm AV fistula vein because it offers rapid large-bore access',
      'Take blood pressures gently on the left arm using a pediatric cuff only',
      'Draw venipuncture samples distal to the left fistula while avoiding the thrill zone',
    ],
    rationale: 'Strict Limb Alert precautions prohibit ALL blood pressures, venipunctures, IV catheters, and tight tourniquets on an AV fistula extremity to prevent catastrophic thrombosis or hemorrhage of life-sustaining dialysis access.',
    wrongReasons: [
      'puncturing an AV fistula for routine IV access can cause massive arterial hemorrhage and permanent access loss.',
      'any blood pressure cuff inflation over a fistula arm compresses flow and clots the graft.',
      'distal venipuncture still requires tourniquet compression and damages collateral venous outflow.',
    ],
  },
  {
    chapter: 5, topicId: 'RN5.4', practiceId: 'CJ6', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'During bedside verification of a client\'s functioning left-forearm arteriovenous (AV) dialysis fistula, which two normal assessment findings confirm patency?',
    answer: 'A palpable vibratory thrill and an audible swishing bruit via stethoscope',
    distractors: [
      'Complete silence on auscultation paired with cool pale fingers',
      'Hard non-pulsatile cord firmness with absent radial pulse',
      'Bright-red arterial spurting around the healed surgical scar',
    ],
    rationale: 'High-pressure arterial blood shunting into a low-resistance vein produces a continuous palpable vibration ("thrill") and audible whooshing sound ("bruit"); absence of either signals acute fistula thrombosis requiring immediate provider alert.',
    wrongReasons: [
      'absence of bruit/thrill with cool pale fingers indicates acute thrombosis or arterial steal syndrome.',
      'a hard silent vessel lacking pulses signals complete clot occlusion.',
      'active bright-red bleeding from a fistula is a life-threatening hemorrhagic emergency.',
    ],
  },
  {
    chapter: 5, topicId: 'RN5.4', practiceId: 'CJ5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'When initiating a blood transfusion at the bedside, how long must the registered nurse remain physically with the client after starting the infusion slowly?',
    answer: 'For the first 15 minutes while infusing slowly (~2 mL/min) and rechecking vital signs',
    distractors: [
      'Leave immediately after pressing start and return after two hours',
      'Delegate the initial 15-minute observation entirely to a UAP',
      'Infuse the first 200 mL wide open over ten minutes to test tolerance',
    ],
    rationale: 'Acute hemolytic and anaphylactic transfusion reactions typically erupt within the first 15 minutes (first 50 mL); slow initiation with direct RN bedside observation and 15-minute vital reassessment ensures immediate reaction detection.',
    wrongReasons: [
      'leaving during the peak hemolytic window delays recognition of lethal ABO incompatibility.',
      'the first fifteen minutes of a blood transfusion cannot be delegated to unlicensed staff.',
      'rapid bolus blood delivery delivers a massive incompatible antigen dose before symptoms can be stopped.',
    ],
  },
  {
    chapter: 5, topicId: 'RN5.4', practiceId: 'CJ4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Which central-line dressing maintenance bundle action directly lowers Central Line-Associated Bloodstream Infection (CLABSI) rates?',
    answer: 'Cleanse with chlorhexidine, air-dry completely, and scrub hub 15 seconds',
    distractors: [
      'Blow air gently across wet chlorhexidine so the transparent dressing sticks faster',
      'Leave an unused triple-lumen central line in place routinely until hospital discharge',
      'Skip hand hygiene whenever accessing needleless hubs with sterile syringes',
    ],
    rationale: 'Evidence-based CLABSI bundles combine strict hand hygiene, 2% chlorhexidine skin antisepsis allowed to air-dry completely, vigorous 15-second alcohol/CHG hub scrubbing ("scrub the hub"), and daily review for prompt line removal.',
    wrongReasons: [
      'blowing across skin introduces oral flora onto the central insertion site and negates chlorhexidine drying efficacy.',
      'every unnecessary central-line day raises CLABSI risk; remove lines promptly once no longer essential.',
      'hand hygiene before every vascular access manipulation remains non-negotiable.',
    ],
  },

  // ==================== CHAPTER 6: RISK REDUCTION & PHYSIOLOGICAL ADAPTATION (55) ====================
  // RN6.1 Acid-Base Balance (ABG Compensation, Anion Gap), Electrolytes & Critical Labs (14)
  {
    chapter: 6, topicId: 'RN6.1', practiceId: 'CJ2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An adult after severe opioid overdose has ABG results: pH 7.24, PaCO2 62 mmHg, HCO3- 25 mEq/L. How is this acid-base disorder classified?',
    answer: 'Uncompensated respiratory acidosis',
    distractors: [
      'Partially compensated metabolic acidosis from renal bicarbonate loss',
      'Fully compensated respiratory alkalosis from hyperventilation',
      'Uncompensated metabolic alkalosis with normal carbon dioxide',
    ],
    rationale: 'Acidemia (pH 7.24 < 7.35) paired with elevated PaCO2 (62 > 45) and completely normal HCO3- (25 within 22-26) defines uncompensated respiratory acidosis driven by acute hypoventilation.',
    wrongReasons: [
      'bicarbonate is normal (25 mEq/L), ruling out both primary metabolic acidosis and renal compensation.',
      'pH is acidotic and PaCO2 is elevated—the exact opposite of respiratory alkalosis.',
      'alkalosis requires pH > 7.45, whereas this client is markedly acidemic at 7.24.',
    ],
    verify: () => 7.24 < 7.35 && 62 > 45 && 25 >= 22 && 25 <= 26,
  },
  {
    chapter: 6, topicId: 'RN6.1', practiceId: 'CJ2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An adult with chronic severe COPD has baseline ABG results: pH 7.37, PaCO2 58 mmHg, HCO3- 32 mEq/L. How does the nurse classify this ABG?',
    answer: 'Fully compensated respiratory acidosis',
    distractors: [
      'Completely normal acid-base equilibrium requiring zero pulmonary context',
      'Uncompensated metabolic alkalosis caused by gastric vomiting',
      'Partially compensated respiratory acidosis with unbuffered acidemia',
    ],
    rationale: 'Although pH sits inside 7.35-7.45 (on the acidic side of 7.40 at 7.37), BOTH PaCO2 (58 > 45) and compensatory renal HCO3- (32 > 26) are markedly elevated, defining fully compensated respiratory acidosis.',
    wrongReasons: [
      'both PaCO2 and HCO3- are strikingly abnormal despite a normalized pH, so this is compensated—not normal.',
      'pH leans slightly acidic (<7.40), matching primary CO2 retention rather than primary metabolic alkalosis.',
      'partial compensation leaves pH outside 7.35-7.45, whereas 7.37 confirms full compensation.',
    ],
    verify: () => 7.37 >= 7.35 && 7.37 <= 7.45 && 7.37 < 7.40 && 58 > 45 && 32 > 26,
  },
  {
    chapter: 6, topicId: 'RN6.1', practiceId: 'CJ2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A client with prolonged nasogastric suctioning for small-bowel obstruction has ABG results: pH 7.52, PaCO2 48 mmHg, HCO3- 36 mEq/L. How is this classified?',
    answer: 'Partially compensated metabolic alkalosis',
    distractors: [
      'Uncompensated respiratory alkalosis from anxiety hyperventilation',
      'Fully compensated metabolic alkalosis with normal arterial pH',
      'Uncompensated metabolic acidosis from gastric acid retention',
    ],
    rationale: 'Alkalemia (pH 7.52 > 7.45) with high HCO3- (36 > 26) identifies metabolic alkalosis from HCl loss, while elevated PaCO2 (48 > 45) shows active respiratory hypoventilation compensation not yet normalizing pH -> partially compensated.',
    wrongReasons: [
      'respiratory alkalosis presents with LOW PaCO2 (<35), whereas here PaCO2 is elevated in compensation.',
      'full compensation requires pH to return within 7.35-7.45, unlike 7.52.',
      'loss of gastric hydrochloric acid creates alkalosis rather than acidosis.',
    ],
    verify: () => 7.52 > 7.45 && 48 > 45 && 36 > 26,
  },
  {
    chapter: 6, topicId: 'RN6.1', practiceId: 'CJ2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An adult in diabetic ketoacidosis has serum labs: Na+ 136 mEq/L, Cl- 98 mEq/L, HCO3- 12 mEq/L. What is the exact Anion Gap (`Na - (Cl + HCO3)`) and interpretation?',
    answer: '26 mEq/L — high-anion-gap metabolic acidosis',
    distractors: [
      '10 mEq/L — normal-anion-gap hyperchloremic acidosis',
      '38 mEq/L — calculated by omitting chloride from the subtraction',
      '14 mEq/L — borderline respiratory compensation without ketosis',
    ],
    rationale: 'Computing `Anion Gap = 136 - (98 + 12) = 136 - 110 = 26 mEq/L`, which far exceeds normal (8-12 mEq/L) and confirms high-anion-gap metabolic acidosis from accumulating organic ketoacids.',
    wrongReasons: [
      'subtracting 110 from 136 gives 26 mEq/L, well above the normal 8-12 mEq/L range.',
      'omitting chloride breaks the electroneutrality formula `Na - (Cl + HCO3)`.',
      'an anion gap of 26 mEq/L confirms significant unmeasured organic acids like ketones or lactate.',
    ],
    verify: () => (136 - (98 + 12)) === 26 && 26 > 12,
  },
  {
    chapter: 6, topicId: 'RN6.1', practiceId: 'CJ2', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'A malnourished adult with cirrhosis has a measured total serum calcium of 7.4 mg/dL and serum albumin of 2.0 g/dL. Using Corrected Calcium = `Measured_Ca + 0.8 * (4.0 - Albumin)`, what is the true corrected calcium?',
    answer: '9.0 mg/dL (within normal 8.5-10.2 mg/dL range)',
    distractors: [
      '5.8 mg/dL indicating life-threatening hypocalcemic tetany',
      '7.4 mg/dL requiring immediate emergent IV calcium chloride bolus',
      '11.4 mg/dL indicating severe hypercalcemic renal crisis',
    ],
    rationale: 'Because ~40% of serum calcium binds albumin, low albumin falsely lowers measured total calcium: `7.4 + 0.8 * (4.0 - 2.0) = 7.4 + 1.6 = 9.0 mg/dL`, confirming normocalcemia.',
    wrongReasons: [
      'subtracting 1.6 instead of adding reverses the hypoalbuminemia correction formula.',
      'treating uncorrected total calcium in severe hypoalbuminemia risks unnecessary iatrogenic hypercalcemia.',
      '11.4 mg/dL miscalculates the albumin factor by over-adding 4.0 mg/dL.',
    ],
    verify: () => Number((7.4 + 0.8 * (4.0 - 2.0)).toFixed(1)) === 9.0,
  },
  {
    chapter: 6, topicId: 'RN6.1', practiceId: 'CJ5', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'A hemodialysis client who missed two sessions arrives with serum potassium 6.9 mEq/L, peaked T waves, and widened QRS complexes on ECG. Which medication is administered FIRST to protect the heart immediately?',
    answer: 'Intravenous calcium gluconate (stabilizes myocardial cell membrane)',
    distractors: [
      'Oral sodium zirconium cyclosilicate powder taking several hours to act',
      'Subcutaneous regular insulin alone without dextrose monitoring',
      'Lactated Ringer\'s rapid bolus containing additional potassium',
    ],
    rationale: 'When hyperkalemia produces ECG changes (peaked T waves, widened QRS), IV calcium gluconate is given FIRST because it antagonizes cardiac membrane excitability within 1-3 minutes, buying time for IV insulin + D50W and dialysis to lower serum K+.',
    wrongReasons: [
      'oral GI potassium binders work far too slowly to avert imminent ventricular fibrillation.',
      'insulin must be given IV with dextrose (D50W) after calcium membrane protection to shift K+ rapidly.',
      'Lactated Ringer\'s contains potassium and worsens severe hyperkalemia.',
    ],
    verify: () => 6.9 > 5.0,
  },
  {
    chapter: 6, topicId: 'RN6.1', practiceId: 'CJ1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Twelve hours after total thyroidectomy, a client reports perioral tingling and displays carpal spasm when the nurse inflates a blood pressure cuff on the arm (positive Trousseau sign). Which electrolyte deficit and urgent complication are suspected?',
    answer: 'Hypocalcemia; monitor closely for tetany and acute laryngospasm',
    distractors: [
      'Hypernatremia from fluid restriction; infuse rapid hypotonic dextrose',
      'Hypermagnesemia; expect absent deep tendon reflexes and flaccidity',
      'Hypophosphatemia; withhold all oral calcium and vitamin D',
    ],
    rationale: 'Inadvertent parathyroid injury during thyroid surgery precipitates acute hypocalcemia (positive Chvostek/Trousseau signs, perioral paresthesia, tetany), risking fatal laryngospasm—keep IV calcium gluconate and airway/tracheostomy gear at bedside.',
    wrongReasons: [
      'hypernatremia causes cellular dehydration and confusion rather than positive Trousseau carpal spasm.',
      'hypermagnesemia depresses reflexes and neuromuscular excitability rather than causing tetany.',
      'hypocalcemia requires calcium replacement rather than withholding calcium.',
    ],
  },
  {
    chapter: 6, topicId: 'RN6.1', practiceId: 'CJ1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Which ECG tracing abnormality is the classic hallmark of severe hypokalemia (serum K+ 2.6 mEq/L)?',
    answer: 'Flattened or inverted T waves with prominent U waves and ST depression',
    distractors: [
      'Tall narrow tented peaked T waves with sine-wave QRS widening',
      'Shortened QT interval with elevated J-point Osborn waves',
      'Regular sawtooth atrial flutter waves at 300 beats per minute',
    ],
    rationale: 'Hypokalemia delays ventricular repolarization, classically producing flattened/inverted T waves, ST-segment depression, and prominent U waves following the T wave—predisposing to Torsades de Pointes and digoxin toxicity.',
    wrongReasons: [
      'tall tented peaked T waves and wide QRS complexes are classic hallmarks of HYPERkalemia.',
      'shortened QT intervals occur in hypercalcemia rather than low potassium.',
      'sawtooth flutter waves represent atrial macro-reentry arrhythmia rather than hypokalemia.',
    ],
    verify: () => 2.6 < 3.5,
  },
  {
    chapter: 6, topicId: 'RN6.1', practiceId: 'CJ5', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'An adult with chronic SIADH has a serum sodium of 116 mEq/L with mild confusion. Why must hypertonic 3% NaCl correction be strictly limited to no more than 6-8 mEq/L per 24 hours?',
    answer: 'Prevents Osmotic Demyelination Syndrome (brain myelin injury)',
    distractors: [
      'Prevents immediate acute hyperkalemic peaked T waves',
      'Prevents sudden rebound hypoglycemia in chronic SIADH',
      'Prevents iron-deficiency anemia from diluted hematocrit',
    ],
    rationale: 'Overly rapid osmotic rise in chronic hyponatremia shrinks adapted brain glial cells violently, causing irreversible Osmotic Demyelination Syndrome (quadriparesis, dysarthria, locked-in syndrome); check serum sodium q2-4h during 3% NaCl.',
    wrongReasons: [
      '3% NaCl correction rate specifically protects cerebral myelin rather than potassium balance.',
      'saline tonicity adjustments do not trigger rebound hyperinsulinemic hypoglycemia.',
      'sodium correction velocity does not cause hematologic iron deficiency.',
    ],
    verify: () => 116 < 135 && 8 <= 8,
  },
  {
    chapter: 6, topicId: 'RN6.1', practiceId: 'CJ2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A critically ill adult with severe alcoholism has serum magnesium of 1.0 mg/dL (normal 1.7-2.2 mg/dL) and persistent hypokalemia despite IV potassium doses. Which lethal arrhythmia and physiological link apply?',
    answer: 'Torsades de Pointes risk; replace IV magnesium because hypomagnesemia prevents renal potassium retention',
    distractors: [
      'Complete heart block; withhold magnesium because low Mg protects the myocardium',
      'Sinus bradycardia; administer IV calcium gluconate to lower magnesium further',
      'Atrial flutter; treat strictly with oral calcium carbonate tablets',
    ],
    rationale: 'Severe hypomagnesemia (1.0 mg/dL) causes refractory hypokalemia (renal ROMK channels waste K+ without magnesium) and prolongs QT interval, predisposing directly to polymorphic ventricular tachycardia (Torsades de Pointes).',
    wrongReasons: [
      'low magnesium increases myocardial irritability rather than protecting cardiac conduction.',
      'calcium gluconate treats HYPERmagnesemia toxicity, whereas this client has severe deficiency.',
      'oral calcium neither corrects hypomagnesemia nor prevents Torsades de Pointes.',
    ],
    verify: () => 1.0 < 1.7,
  },
  {
    chapter: 6, topicId: 'RN6.1', practiceId: 'CJ2', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'An adult with severe sepsis has metabolic acidosis with HCO3- 14 mEq/L. Using Winter\'s Formula (`Expected PaCO2 = 1.5 * HCO3 + 8 +/- 2`), what PaCO2 range confirms appropriate respiratory compensation?',
    answer: '27-31 mmHg (centered at 29 mmHg)',
    distractors: [
      '40-44 mmHg indicating zero pulmonary effort to blow off CO2',
      '16-20 mmHg indicating extreme over-hyperventilation',
      '52-56 mmHg confirming adequate carbon dioxide retention',
    ],
    rationale: 'Applying Winter\'s Formula: `1.5 * 14 + 8 = 21 + 8 = 29 +/- 2 -> 27-31 mmHg`. A measured PaCO2 above 31 mmHg would reveal a dangerous superimposed respiratory acidosis (ventilatory fatigue).',
    wrongReasons: [
      'a PaCO2 of 40-44 mmHg with HCO3- 14 reflects inadequate compensation and concurrent respiratory acidosis.',
      '16-20 mmHg lies well below Winter\'s predicted range, signaling concurrent respiratory alkalosis.',
      'CO2 retention above 45 mmHg worsens acidemia dangerously during metabolic acidosis.',
    ],
    verify: () => {
      const center = 1.5 * 14 + 8; // 29
      return center === 29 && (center - 2) === 27 && (center + 2) === 31;
    },
  },
  {
    chapter: 6, topicId: 'RN6.1', practiceId: 'CJ1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'A client receiving inpatient chemotherapy has a WBC of 1,400/mm3, Hgb 9.2 g/dL, and platelets of 24,000/mm3. Which bleeding precaution is highest priority for this critical thrombocytopenia?',
    answer: 'Avoid IM/rectal routes, razors, and NSAIDs; monitor for bleeding',
    distractors: [
      'Administer routine rectal acetaminophen suppositories for mild fever',
      'Perform vigorous flossing and firm-bristle brushing twice daily',
      'Encourage daily ibuprofen to prevent vascular micro-clots',
    ],
    rationale: 'Platelets below 50,000/mm3 (and especially <30,000/mm3) carry high risk for spontaneous GI, mucosal, and intracranial hemorrhage; enforce strict bleeding precautions (electric razor, soft toothbrush, no IM/rectal/NSAIDs) and neuro checks.',
    wrongReasons: [
      'rectal thermometers or suppositories traumatize friable mucosa, risking severe hemorrhage and sepsis.',
      'vigorous flossing and hard bristles trigger brisk gingival bleeding in thrombocytopenia.',
      'NSAIDs impair platelet aggregation and heighten lethal bleeding risk.',
    ],
    verify: () => 24000 < 50000,
  },
  {
    chapter: 6, topicId: 'RN6.1', practiceId: 'CJ2', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'A panicked adult hyperventilating at 34 breaths/min after a minor car collision complains of finger tingling and lightheadedness; ABG shows pH 7.51, PaCO2 26 mmHg, HCO3- 24 mEq/L. What is the disorder and underlying cause of tingling?',
    answer: 'Uncompensated respiratory alkalosis lowering free ionized calcium',
    distractors: [
      'Uncompensated respiratory acidosis from excess CO2 buildup',
      'Metabolic alkalosis from sudden renal bicarbonate overproduction',
      'Fully compensated metabolic acidosis from mild dehydration',
    ],
    rationale: 'High pH (7.51) with low PaCO2 (26 < 35) and normal HCO3- (24) defines uncompensated respiratory alkalosis; elevated blood pH increases albumin-calcium binding, transiently lowering free ionized calcium and causing tingling.',
    wrongReasons: [
      'respiratory acidosis presents with low pH (<7.35) and high PaCO2 (>45).',
      'normal bicarbonate (24 mEq/L) excludes primary metabolic alkalosis.',
      'alkalemic pH of 7.51 rules out metabolic acidosis completely.',
    ],
    verify: () => 7.51 > 7.45 && 26 < 35 && 24 >= 22 && 24 <= 26,
  },
  {
    chapter: 6, topicId: 'RN6.1', practiceId: 'CJ1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'An adult presenting with severe chest pain has initial troponin I of 1.85 ng/mL (normal < 0.04 ng/mL) and ST-segment elevation across leads V1-V4. Which diagnostic conclusion is indicated?',
    answer: 'Acute anterior STEMI requiring emergent cath-lab reperfusion',
    distractors: [
      'Benign gastroesophageal reflux treatable solely with oral antacids',
      'Chronic stable exertional angina resolving with routine rest',
      'Isolated musculoskeletal rib strain requiring warm compresses only',
    ],
    rationale: 'Markedly elevated cardiac troponin I (specific marker of myocardial necrosis) combined with contiguous ST-elevation across precordial leads V1-V4 confirms acute anterior STEMI requiring rapid percutaneous coronary intervention (door-to-balloon <= 90 min).',
    wrongReasons: [
      'troponin elevation and contiguous ST-elevation indicate acute myocardial necrosis rather than reflux.',
      'stable angina produces transient ischemia without troponin elevation or persistent ST-elevation.',
      'musculoskeletal chest wall pain never elevates cardiac-specific troponin I.',
    ],
    verify: () => 1.85 > 0.04,
  },

  // RN6.2 Cardiac Telemetry, Hemodynamics (MAP), Perioperative Care & Diagnostics (14)
  {
    chapter: 6, topicId: 'RN6.2', practiceId: 'CJ2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A septic adult on the medical floor has a blood pressure of 86/50 mmHg. Calculating Mean Arterial Pressure `MAP = (SBP + 2 * DBP) / 3`, what is the exact MAP and clinical implication?',
    answer: '62 mmHg — below the 65 mmHg threshold required for adequate vital-organ perfusion',
    distractors: [
      '68 mmHg — safely above perfusion limits using simple systolic-diastolic midpoint',
      '74 mmHg — calculated by weighting systolic pressure twice instead of diastolic',
      '45 mmHg — indicating complete mechanical blood-pressure cuff failure',
    ],
    rationale: 'Because the heart spends two-thirds of the cardiac cycle in diastole, `MAP = (86 + 2 * 50) / 3 = 186 / 3 = 62 mmHg`, which falls below the critical 65 mmHg target needed to perfuse kidneys, brain, and myocardium.',
    wrongReasons: [
      '68 mmHg incorrectly computes the unweighted average `(86 + 50)/2`, masking dangerous hypoperfusion.',
      'weighting systolic twice `(2*86 + 50)/3 = 74` reverses cardiac cycle physiology.',
      '62 mmHg is mathematically exact for 86/50 mmHg and warrants urgent hemodynamic escalation.',
    ],
    verify: () => ((86 + 2 * 50) / 3) === 62 && 62 < 65,
  },
  {
    chapter: 6, topicId: 'RN6.2', practiceId: 'CJ2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'After a fluid bolus and norepinephrine initiation, an ICU client\'s blood pressure improves to 108/66 mmHg. What is the exact MAP and evaluation?',
    answer: '80 mmHg — meets the >= 65 mmHg perfusion target',
    distractors: [
      '87 mmHg — calculated by taking the simple midpoint of 108 and 66',
      '58 mmHg — remaining dangerously hypotensive despite therapy',
      '94 mmHg — calculated by doubling systolic pressure instead of diastolic',
    ],
    rationale: 'Computing `MAP = (108 + 2 * 66) / 3 = (108 + 132) / 3 = 240 / 3 = 80 mmHg`, confirming restoration well above the 65 mmHg organ-perfusion threshold.',
    wrongReasons: [
      '87 mmHg fails to weight diastole twice in the arterial pressure cycle.',
      '58 mmHg miscomputes the numerator; true MAP is 80 mmHg.',
      'doubling systolic instead of diastolic overestimates mean arterial perfusion pressure.',
    ],
    verify: () => ((108 + 2 * 66) / 3) === 80 && 80 >= 65,
  },
  {
    chapter: 6, topicId: 'RN6.2', practiceId: 'CJ5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A telemetry alarm sounds showing chaotic, irregular undulating waves with no identifiable QRS complexes (ventricular fibrillation). The client is unresponsive and pulseless. What is the immediate priority?',
    answer: 'Start high-quality CPR and deliver unsynchronized defibrillation immediately',
    distractors: [
      'Deliver synchronized cardioversion at 50 joules after giving IV sedation',
      'Administer oral amiodarone and reassess telemetry in five minutes',
      'Withhold defibrillation because ventricular fibrillation is a non-shockable rhythm',
    ],
    rationale: 'Ventricular fibrillation (and pulseless ventricular tachycardia) are shockable cardiac arrest rhythms; immediate CPR paired with rapid unsynchronized defibrillation offers the highest chance of restoring perfusing rhythm.',
    wrongReasons: [
      'synchronized cardioversion requires detectable R waves and cannot fire reliably on chaotic VF.',
      'oral medications have zero role during pulseless cardiac arrest.',
      'VF and pulseless VT are the two primary SHOCKABLE arrest rhythms (asystole and PEA are non-shockable).',
    ],
  },
  {
    chapter: 6, topicId: 'RN6.2', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An awake telemetry client develops sustained monomorphic ventricular tachycardia at 176 bpm WITH a weak radial pulse, chest pain, diaphoresis, and BP 78/48 mmHg. Which electrical intervention is indicated?',
    answer: 'Synchronized cardioversion (after rapid sedation if possible without delaying rescue)',
    distractors: [
      'Unsynchronized high-energy defibrillation risking R-on-T ventricular fibrillation',
      'Routine outpatient Holter monitor scheduling next week',
      'Carotid sinus massage to slow ventricular conduction',
    ],
    rationale: 'Unstable tachycardia WITH a pulse (hypotension, chest pain, altered mentation) requires synchronized cardioversion timed to the R wave to avoid precipitating ventricular fibrillation during the vulnerable T wave.',
    wrongReasons: [
      'unsynchronized shocks on a perfusing QRS complex can land on the T wave and trigger VF.',
      'hypotension and chest pain at 176 bpm constitute acute hemodynamic instability requiring immediate rescue.',
      'vagal maneuvers act on supraventricular nodes rather than unstable ventricular tachycardia.',
    ],
  },
  {
    chapter: 6, topicId: 'RN6.2', practiceId: 'CJ1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'An adult\'s telemetry strip shows an irregularly irregular ventricular rate of 114 bpm with completely absent P waves and a wavy fibrillatory baseline. What is this rhythm and its major long-term complication?',
    answer: 'Atrial fibrillation; carries high risk of left-atrial clot formation and embolic ischemic stroke',
    distractors: [
      'First-degree AV block; routinely triggers immediate pulseless cardiac arrest',
      'Normal sinus arrhythmia; requires zero anticoagulation assessment',
      'Third-degree complete heart block; always produces ventricular rates above 110',
    ],
    rationale: 'Irregularly irregular R-R intervals without discrete P waves define Atrial Fibrillation; ineffective atrial contraction causes blood stasis in the left atrial appendage, necessitating stroke-prevention anticoagulation and rate/rhythm control.',
    wrongReasons: [
      'first-degree AV block has regular 1:1 P-QRS pairing with a prolonged PR interval (>0.20 s).',
      'sinus arrhythmia displays normal upright P waves before every QRS complex.',
      'third-degree complete heart block causes AV dissociation with slow ventricular escape rates (often 20-40 bpm).',
    ],
  },
  {
    chapter: 6, topicId: 'RN6.2', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An adult with Type 2 diabetes taking daily metformin is scheduled for an abdominal CT scan with iodinated intravenous contrast tomorrow morning. Which medication and renal safety action is mandatory?',
    answer: 'Check renal creatinine/eGFR, screen allergy, and hold metformin 48 hours',
    distractors: [
      'Double the morning metformin dose so contrast dye does not raise blood glucose',
      'Administer contrast freely regardless of an eGFR of 22 mL/min',
      'Keep metformin running continuously because contrast affects only hepatic enzymes',
    ],
    rationale: 'Iodinated contrast can cause transient acute kidney injury; holding metformin prior to/at contrast administration and for 48 hours afterward (until renal function is verified normal) prevents fatal metformin-associated lactic acidosis.',
    wrongReasons: [
      'increasing metformin around contrast exposure sharply raises lactic acidosis danger.',
      'severe baseline renal impairment (eGFR < 30) creates extreme risk for contrast-induced nephropathy.',
      'metformin is cleared renally rather than hepatically, making kidney function verification essential.',
    ],
  },
  {
    chapter: 6, topicId: 'RN6.2', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Four hours after right femoral cardiac catheterization, the nurse finds a rapidly expanding groin hematoma, absent right dorsalis pedis pulse, cool pale foot, and BP dropping from 126/74 to 94/58 mmHg. What is the priority nursing action?',
    answer: 'Apply firm manual pressure above the puncture site and summon emergency help',
    distractors: [
      'Flex the client\'s right hip sharply to ninety degrees to inspect the thigh',
      'Document the absent pedal pulse and recheck with Doppler in one hour',
      'Remove the pressure dressing completely and walk the client to void',
    ],
    rationale: 'Acute post-catheterization femoral bleeding with hematoma expansion, distal arterial compromise, and hypotension demands immediate firm manual compression proximal to the arterial puncture while summoning emergency surgical/cardiology aid.',
    wrongReasons: [
      'flexing the catheterized hip disrupts the arterial clot and accelerates massive groin hemorrhage.',
      'waiting one hour during active arterial bleeding and limb ischemia risks shock and limb loss.',
      'ambulating an actively bleeding post-cath client causes catastrophic arterial hemorrhage.',
    ],
  },
  {
    chapter: 6, topicId: 'RN6.2', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Five days after abdominal bowel resection, an adult coughs hard, feels a "pop," and the nurse observes loops of pink bowel protruding through the open incision (evisceration). What is the immediate priority action?',
    answer: 'Cover with sterile saline-soaked gauze, bend knees low-Fowler, call surgeon',
    distractors: [
      'Gently push the protruding intestinal loops back inside using sterile gloves',
      'Cover the incision with dry sterile gauze and sit the client upright at 90 degrees',
      'Give the client ice chips and await scheduled afternoon surgical rounds',
    ],
    rationale: 'Wound evisceration is a surgical emergency: keep exposed viscera moist with sterile saline-soaked gauze (NEVER push organs back), reduce abdominal tension by flexing knees in low-Fowler, keep NPO, monitor shock vitals, and call the surgeon STAT.',
    wrongReasons: [
      'attempting to reinsert protruding viscera causes bowel perforation, ischemia, and peritonitis.',
      'dry gauze adheres to and tears fragile serosa, while upright 90-degree sitting raises intra-abdominal pressure.',
      'oral intake violates emergency NPO anesthesia safety before immediate operative repair.',
    ],
  },
  {
    chapter: 6, topicId: 'RN6.2', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'During general anesthesia induction with succinylcholine and sevoflurane, a surgical client develops sudden masseter jaw rigidity, surging end-tidal CO2, HR 148 bpm, and rapidly climbing core temperature of 40.2 C. Which emergency drug is given immediately?',
    answer: 'Intravenous dantrolene sodium (for Malignant Hyperthermia)',
    distractors: [
      'Intravenous atropine sulfate to reduce heart rate',
      'Oral acetaminophen tablet crushed into water',
      'Subcutaneous epinephrine to boost metabolic perfusion',
    ],
    rationale: 'Rapidly climbing end-tidal CO2, jaw/muscle rigidity, tachycardia, and extreme hyperthermia during volatile/succinylcholine anesthesia define Malignant Hyperthermia; immediately halt triggers, hyperventilate with 100% O2, cool actively, and infuse IV dantrolene.',
    wrongReasons: [
      'atropine worsens severe tachycardia and fails to stop sarcoplasmic calcium release.',
      'oral antipyretics have zero efficacy against hypermetabolic skeletal muscle calcium cascade.',
      'epinephrine accelerates lethal hypermetabolism and ventricular arrhythmias.',
    ],
  },
  {
    chapter: 6, topicId: 'RN6.2', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which pre-procedure action is mandatory before an outpatient colonoscopy under moderate sedation?',
    answer: 'Verify clear bowel prep, NPO status, consent, and an adult driver home',
    distractors: [
      'Serve a high-fiber bran breakfast two hours prior to stimulate peristalsis',
      'Allow the client to drive themselves home once awake after thirty minutes',
      'Encourage red gelatin and purple grape juice during clear-liquid bowel prep',
    ],
    rationale: 'Safe colonoscopy requires completed clear-liquid prep (no red/purple dyes mimicking blood), verified NPO adherence, valid informed consent, baseline vitals, and an arranged responsible escort because sedatives impair driving for 24 hours.',
    wrongReasons: [
      'solid high-fiber food obscures mucosal visualization and creates severe aspiration risk under sedation.',
      'driving after procedural sedation is strictly prohibited due to delayed cognitive impairment.',
      'red and purple dyes stain colonic mucosa and mimic gastrointestinal bleeding on endoscopy.',
    ],
  },
  {
    chapter: 6, topicId: 'RN6.2', practiceId: 'CJ4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Immediately after an outpatient liver biopsy, in which position should the nurse place the client for the first 2-4 hours to minimize puncture-site hemorrhage?',
    answer: 'Right side-lying with a small rolled pillow tucked beneath the costal margin',
    distractors: [
      'Left side-lying to allow gravity drainage from the right hepatic lobe',
      'Prone flat with vigorous abdominal palpation every fifteen minutes',
      'Sitting upright walking briskly around the clinic recovery bay',
    ],
    rationale: 'Positioning the client on the RIGHT side over a rolled pillow uses body weight to apply gentle direct tamponade pressure over the right-sided hepatic biopsy capsule, reducing post-biopsy hemorrhage.',
    wrongReasons: [
      'left side-lying removes external compression from the punctured right hepatic capsule.',
      'vigorous palpation disrupts fresh hepatic hemostasis and risks internal bleeding.',
      'early ambulation elevates venous pressure and dislodges fragile hepatic puncture clots.',
    ],
  },
  {
    chapter: 6, topicId: 'RN6.2', practiceId: 'CJ5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An awake hospitalized client with symptomatic complete heart block (HR 36 bpm, BP 82/48, dizzy) awaits transcutaneous pacing. Which immediate intravenous medication bridges heart rate while pads are applied?',
    answer: 'Intravenous atropine (while rapidly initiating transcutaneous pacing)',
    distractors: [
      'Intravenous metoprolol to slow ectopic atrial signals',
      'Intravenous adenosine 6 mg rapid push to pause AV conduction',
      'Sublingual nitroglycerin to lower diastolic blood pressure further',
    ],
    rationale: 'AHA symptomatic bradycardia guidelines direct IV atropine (1 mg q3-5 min) and rapid readiness for transcutaneous pacing (or dopamine/epinephrine infusion), since high-degree blocks often require immediate pacing.',
    wrongReasons: [
      'beta-blockers suppress nodal automaticity further and can precipitate complete asystole.',
      'adenosine induces transient AV arrest for SVT and is strictly contraindicated in bradycardia.',
      'nitroglycerin worsens severe hypotension (82/48) without improving heart rate.',
    ],
    verify: () => 36 < 60 && ((82 + 2 * 48) / 3) < 65,
  },
  {
    chapter: 6, topicId: 'RN6.2', practiceId: 'CJ6', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'A nurse assesses a newly placed wet-suction water-seal chest tube system for a pneumothorax. Which observation in the water-seal chamber indicates an ABNORMAL air leak requiring investigation?',
    answer: 'Continuous vigorous bubbling in the water-seal chamber (not suction chamber)',
    distractors: [
      'Gentle intermittent tidaling moving up on inspiration and down on expiration',
      'Steady gentle bubbling inside the separate suction-control chamber',
      'Small intermittent bubbling only when the client coughs during early pneumothorax drainage',
    ],
    rationale: 'Tidaling with respirations and gentle bubbling in the SUCTION chamber are normal, whereas continuous vigorous bubbling in the WATER-SEAL chamber indicates an air leak in the tubing connections or chest wall.',
    wrongReasons: [
      'gentle tidaling confirms patent pleural pressure transmission across the chest tube.',
      'continuous gentle bubbling in the suction-control chamber proves suction is active and normal.',
      'intermittent coughing bubbles during initial pneumothorax evacuation reflect trapped air escaping normally.',
    ],
  },
  {
    chapter: 6, topicId: 'RN6.2', practiceId: 'CJ4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Two hours after a diagnostic bronchoscopy with topical pharyngeal lidocaine spray, the client asks for a glass of iced water. What must the nurse verify BEFORE allowing any oral intake?',
    answer: 'Return of an intact gag and swallow reflex',
    distractors: [
      'Complete disappearance of mild hoarseness lasting up to 48 hours',
      'Normalization of white blood cell count on routine blood work',
      'Two consecutive negative sputum cultures over twenty-four hours',
    ],
    rationale: 'Topical local anesthetic suppresses pharyngeal sensation and protective airway reflexes; verifying a strong gag and swallow reflex before offering ice chips or fluids prevents silent pulmonary aspiration.',
    wrongReasons: [
      'mild vocal hoarseness after scope passage is expected and does not determine swallow safety.',
      'white blood cell counts do not assess pharyngeal neuromuscular airway protection.',
      'waiting 24 hours for sputum cultures unnecessarily delays hydration once gag reflex returns.',
    ],
  },

  // RN6.3 Shock, Sepsis Escalation, Heart Failure & Acute Respiratory Failure (14)
  {
    chapter: 6, topicId: 'RN6.3', practiceId: 'CJ5', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'A 70 kg adult arrives in the ED with suspected septic shock (Temp 39.4 C, HR 128, BP 82/46 mmHg, lactate 4.6 mmol/L). Under the Sepsis 1-Hour Bundle, what exact crystalloid bolus and culture-antibiotic order apply?',
    answer: 'Draw two blood culture sets BEFORE broad-spectrum IV antibiotics and infuse 2,100 mL (30 mL/kg) crystalloid',
    distractors: [
      'Infuse broad-spectrum antibiotics first, then wait 24 hours to collect blood cultures',
      'Infuse 500 mL of 0.45% hypotonic saline slowly over four hours while awaiting cultures',
      'Give oral ciprofloxacin and hold IV fluids until lactate exceeds 8.0 mmol/L',
    ],
    rationale: 'The Surviving Sepsis 1-hour bundle draws serum lactate and two sets of blood cultures immediately BEFORE starting broad-spectrum IV antibiotics (without delaying >1 hr) and infuses `30 mL/kg * 70 kg = 2,100 mL` balanced crystalloid (plus norepinephrine if MAP stays < 65).',
    wrongReasons: [
      'starting antibiotics prior to collecting available blood cultures sterilizes samples and blinds targeted de-escalation.',
      'hypotonic 0.45% saline fails to stay intravascular and 500 mL severely under-resuscitates septic shock.',
      'oral antibiotics and delayed resuscitation dramatically increase septic shock mortality.',
    ],
    verify: () => (30 * 70) === 2100 && ((82 + 2 * 46) / 3) < 65,
  },
  {
    chapter: 6, topicId: 'RN6.3', practiceId: 'CJ2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A motorcycle-crash victim with a high C5 spinal cord injury develops BP 78/44 mmHg, HR 48 bpm, and warm dry flushed extremities. Which shock classification explains this unique vital-sign pairing?',
    answer: 'Neurogenic shock (loss of sympathetic vasomotor tone causing hypotension with bradycardia)',
    distractors: [
      'Hypovolemic hemorrhagic shock (marked by tachycardia and cold clammy skin)',
      'Cardiogenic shock (driven by acute myocardial pump failure with crackles)',
      'Anaphylactic shock (driven by IgE mast-cell bronchospasm and urticaria)',
    ],
    rationale: 'Spinal cord injury above T6 disrupts sympathetic outflow while leaving parasympathetic vagal tone unopposed—producing Neurogenic shock, uniquely marked by HYPOTENSION paired with BRADYCARDIA and warm dry skin.',
    wrongReasons: [
      'hypovolemic shock triggers intense sympathetic compensation: rapid tachycardia and cool clammy pale skin.',
      'cardiogenic shock causes cool mottled extremities, tachycardia, and pulmonary congestion.',
      'anaphylactic shock presents with tachycardia, wheezing, angioedema, and urticaria rather than bradycardia.',
    ],
    verify: () => 48 < 60 && ((78 + 2 * 44) / 3) < 65,
  },
  {
    chapter: 6, topicId: 'RN6.3', practiceId: 'CJ1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'An adult with blunt chest trauma develops rapidly worsening hypotension (BP 76/54 mmHg), distended neck veins (JVD), and muffled distant heart sounds. Which obstructive emergency and treatment are indicated?',
    answer: 'Cardiac tamponade; prepare for emergent pericardiocentesis',
    distractors: [
      'Left-sided heart failure; administer rapid oral beta-blockers',
      'Benign pericarditis; give oral ibuprofen and discharge home',
      'Hypovolemic dehydration; apply warm blankets and oral fluids',
    ],
    rationale: 'Muffled heart sounds, jugular venous distension, and systemic hypotension constitute Beck\'s Triad of acute cardiac tamponade (pericardial blood compressing ventricular filling), requiring emergent pericardiocentesis or surgical window.',
    wrongReasons: [
      'beta-blockers worsen obstructive cardiac output collapse in acute tamponade.',
      'discharging a hypotensive client with Beck triad leads rapidly to pulseless electrical activity arrest.',
      'oral hydration cannot relieve mechanical fluid compression around the heart.',
    ],
  },
  {
    chapter: 6, topicId: 'RN6.3', practiceId: 'CJ1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'An adult with chronic heart failure arrives sitting upright gasping for air, coughing pink frothy sputum, with diffuse coarse crackles across both lung fields and SpO2 85%. Which ventricle is primarily failing and what are the first actions?',
    answer: 'Left-sided heart failure; sit high-Fowler, give O2 and IV furosemide',
    distractors: [
      'Isolated right-sided heart failure; lay flat supine with legs raised',
      'Mild dehydration; infuse 1,500 mL rapid normal saline bolus',
      'Stable chronic COPD; withhold oxygen until SpO2 falls below 80%',
    ],
    rationale: 'Left ventricular failure backs pressure into the pulmonary capillaries ("Left = Lungs"), producing crackles, orthopnea, and pink frothy sputum; high-Fowler positioning, O2/BiPAP, IV loop diuretics, and vasodilators reduce preload rapidly.',
    wrongReasons: [
      'laying a pulmonary-edema client flat with elevated legs floods the alveoli with venous return.',
      'rapid saline boluses worsen fatal cardiogenic pulmonary flooding.',
      'withholding oxygen at SpO2 85% causes severe myocardial and cerebral hypoxia.',
    ],
  },
  {
    chapter: 6, topicId: 'RN6.3', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'During discharge education for chronic heart failure, which daily home self-monitoring rule alerts the client to call the clinic promptly before severe fluid overload develops?',
    answer: 'Weigh daily each morning and report >= 2-3 lb/day or >= 5 lb/week gain',
    distractors: [
      'Weigh once a month at bedtime after dinner and adjust furosemide freely',
      'Skip daily diuretics whenever ankles feel mildly swollen',
      'Drink at least four liters of sports electrolyte drinks daily',
    ],
    rationale: 'Daily standardized morning weights (same scale, light clothing, after voiding, before eating) represent the single most sensitive early marker of fluid retention; gaining 2-3 lb overnight or 5 lb weekly requires prompt provider contact.',
    wrongReasons: [
      'monthly evening weights miss acute decompensation by weeks, and self-titrating diuretics risks electrolyte crises.',
      'skipping diuretics during worsening edema accelerates acute pulmonary congestion.',
      'high fluid and sodium intake precipitates rapid decompensated heart failure.',
    ],
  },
  {
    chapter: 6, topicId: 'RN6.3', practiceId: 'CJ4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An adult with chronic severe hypercapnic COPD (baseline PaCO2 56 mmHg) is admitted with an exacerbation and SpO2 84%. What oxygen saturation target and breathing technique optimize safe gas exchange?',
    answer: 'Titrate controlled low-flow oxygen (e.g., Venturi mask) to SpO2 88%-92% and coach pursed-lip breathing',
    distractors: [
      'Maintain continuous 15 L/min non-rebreather mask targeting 100% SpO2 indefinitely',
      'Withhold all supplemental oxygen completely despite SpO2 84% hypoxia',
      'Instruct rapid deep chest breathing to force carbon dioxide out quickly',
    ],
    rationale: 'In chronic hypercapnic COPD, titrating controlled oxygen (e.g., 24%-28% Venturi mask) to SpO2 88%-92% corrects tissue hypoxia while avoiding hyperoxic V/Q worsening and CO2 narcosis; pursed-lip breathing creates back-pressure preventing small-airway collapse.',
    wrongReasons: [
      'excessive 100% oxygen in chronic CO2 retainers worsens V/Q mismatch, Haldane effect, and hypercapnic somnolence.',
      'leaving SpO2 at 84% causes dangerous hypoxemic organ injury and arrhythmias.',
      'rapid shallow panting worsens air trapping and dynamic hyperinflation in COPD.',
    ],
    verify: () => 88 <= 90 && 92 >= 90 && 84 < 88,
  },
  {
    chapter: 6, topicId: 'RN6.3', practiceId: 'CJ1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Three days after total hip replacement, an adult abruptly develops sharp pleuritic chest pain, sudden dyspnea, HR 124 bpm, RR 30/min, SpO2 87%, and feelings of impending doom. Which complication is suspected and what is the first nursing action?',
    answer: 'Acute Pulmonary Embolism; elevate head of bed to high-Fowler, apply high-flow O2, and notify provider STAT',
    distractors: [
      'Routine postoperative atelectasis; encourage ambulation down the corridor immediately',
      'Mild anxiety attack; reassure the client and recheck saturation in one hour',
      'Incisional muscle spasm; administer oral cyclobenzaprine and lie flat',
    ],
    rationale: 'Sudden pleuritic pain, tachycardia, tachypnea, hypoxia, and impending doom after orthopedic surgery strongly signal acute Pulmonary Embolism; sit high-Fowler, give high-flow oxygen, keep on bed rest, notify provider STAT, and prepare CT angiography and anticoagulation.',
    wrongReasons: [
      'ambulating a client with suspected PE can dislodge additional lower-extremity clots and worsen hypoxemia.',
      'delaying rescue for one hour risks sudden right-ventricular obstructive arrest.',
      'laying flat and sedating a hypoxic PE client accelerates respiratory collapse.',
    ],
  },
  {
    chapter: 6, topicId: 'RN6.3', practiceId: 'CJ6', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'An 80 kg adult receiving crystalloid resuscitation for septic shock is being monitored via an indwelling urinary catheter. What minimum hourly urine output confirms adequate renal perfusion (`>= 0.5 mL/kg/hr`)?',
    answer: 'At least 40 mL/hr',
    distractors: [
      'At least 15 mL/hr for an 80 kg adult',
      'At least 120 mL/hr during initial shock stabilization',
      'At least 20 mL/hr regardless of adult body weight',
    ],
    rationale: 'Adult end-organ renal perfusion target during shock and burn resuscitation is `>= 0.5 mL/kg/hr`: for an 80 kg adult, `0.5 * 80 = 40 mL/hr` minimum hourly urine output.',
    wrongReasons: [
      '15 mL/hr reflects severe oliguria and ongoing renal hypoperfusion in an 80 kg adult.',
      '120 mL/hr exceeds the standard 0.5 mL/kg/hr minimum threshold threefold.',
      '20 mL/hr represents only 0.25 mL/kg/hr—half the required renal perfusion floor.',
    ],
    verify: () => (0.5 * 80) === 40,
  },
  {
    chapter: 6, topicId: 'RN6.3', practiceId: 'CJ2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'An ICU adult with severe gram-negative sepsis develops refractory hypoxemia (PaO2/FiO2 = 130 despite 80% FiO2), diffuse bilateral "white-out" pulmonary infiltrates, and normal cardiac wedge pressure. Which condition and ventilator strategy apply?',
    answer: 'ARDS; use low tidal volume (6 mL/kg), PEEP, and prone positioning',
    distractors: [
      'Simple hydrostatic heart failure; high tidal volumes (12 mL/kg) with zero PEEP',
      'Isolated mild asthma; discharge home on oral montelukast',
      'Simple tension pneumothorax; withhold PEEP and avoid oxygenation',
    ],
    rationale: 'Non-cardiogenic bilateral pulmonary infiltrates with severe refractory hypoxemia (`PaO2/FiO2 <= 300`, here 130 = moderate ARDS) define ARDS, managed with lung-protective low tidal volumes (6 mL/kg predicted body weight), titrated PEEP to prevent alveolar collapse, and proning.',
    wrongReasons: [
      'high tidal volumes (12 mL/kg) cause severe barotrauma and volutrauma in stiff ARDS lungs.',
      'severe refractory hypoxemia requires ICU mechanical ventilation rather than outpatient asthma pills.',
      'PEEP is essential in ARDS to recruit collapsed alveoli and restore oxygenation.',
    ],
    verify: () => 130 <= 200 && 130 > 100,
  },
  {
    chapter: 6, topicId: 'RN6.3', practiceId: 'CJ5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'While caring for a mechanically ventilated client, the ventilator\'s HIGH-PRESSURE alarm sounds persistently. Which clinical causes should the nurse assess immediately?',
    answer: 'Airway secretions, kinked tubing, biting tube, or pneumothorax',
    distractors: [
      'Disconnected ventilator circuit tubing lying open on the bedsheet',
      'Deflated endotracheal cuff allowing air to leak around the trachea',
      'Unplugged wall oxygen hose causing zero airway resistance',
    ],
    rationale: 'High-pressure alarms signal increased resistance or decreased compliance (secretions, biting, kinks, coughing, bronchospasm, pneumothorax), whereas LOW-pressure alarms signal disconnects or cuff leaks; if unsure, disconnect and manually bag-ventilate with 100% O2!',
    wrongReasons: [
      'circuit disconnection drops airway pressure completely, triggering a LOW-pressure/apnea alarm.',
      'a leaking or deflated ET tube cuff triggers a LOW-pressure or low-exhaled-volume alarm.',
      'loss of gas supply creates low airway pressure rather than high resistance.',
    ],
  },
  {
    chapter: 6, topicId: 'RN6.3', practiceId: 'CJ1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Which physical assessment cluster specifically characterizes Right-Sided Heart Failure ("Right = Rest of Body")?',
    answer: 'Jugular venous distension (JVD), dependent pitting pedal edema, hepatomegaly, and ascites',
    distractors: [
      'Isolated dry hacking cough with clear flat neck veins and zero ankle swelling',
      'Frothy pink pulmonary edema sputum with normal flat abdomen and low CVP',
      'Isolated pinpoint pupils with bradypnea and cool dry skin',
    ],
    rationale: 'Right ventricular failure backs venous pressure into the systemic venae cavae, causing JVD, elevated CVP, liver congestion (hepatomegaly), abdominal ascites, dependent ankle/sacral edema, and rapid weight gain.',
    wrongReasons: [
      'flat neck veins and zero peripheral edema argue against systemic right-sided venous congestion.',
      'pink frothy pulmonary sputum with low CVP reflects pulmonary rather than systemic right-sided backup.',
      'pinpoint pupils and bradypnea signify opioid toxicity rather than right ventricular failure.',
    ],
  },
  {
    chapter: 6, topicId: 'RN6.3', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A client with persistent asthma uses both an albuterol (SABA) inhaler and a fluticasone (inhaled corticosteroid) inhaler. Which teaching sequence prevents oral candidiasis and ensures acute rescue safety?',
    answer: 'Use albuterol first for quick rescue or before steroid; rinse and spit mouth thoroughly after fluticasone',
    distractors: [
      'Use fluticasone first during sudden wheezing attacks to relax airways in 60 seconds',
      'Swallow the rinse water after fluticasone to protect esophageal airways',
      'Stop daily fluticasone immediately once no wheezing occurs for three days',
    ],
    rationale: 'Albuterol dilates constricted bronchi rapidly (rescue first), allowing inhaled corticosteroids to penetrate deeper airways; rinsing and spitting after fluticasone prevents oral thrush (candidiasis), and controllers must be taken daily.',
    wrongReasons: [
      'inhaled corticosteroids reduce chronic airway inflammation over weeks and NEVER provide immediate acute bronchodilation.',
      'swallowing corticosteroid rinse water increases systemic absorption and throat thrush rather than clearing residue.',
      'stopping daily controller steroids triggers rebound bronchial hyperreactivity and asthma exacerbations.',
    ],
  },
  {
    chapter: 6, topicId: 'RN6.3', practiceId: 'CJ2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A trauma client loses ~1,200 mL of blood (Class II-III hypovolemic shock) and displays HR 116 bpm, RR 24/min, cool pale clammy skin, anxiety, and BP 114/86 mmHg (narrowed pulse pressure). Why is BP still near normal?',
    answer: 'Sympathetic vasoconstriction maintains BP while tachycardia and perfusion worsen',
    distractors: [
      'Blood loss has completely stopped so fluid resuscitation is unnecessary',
      'Neurogenic parasympathetic dominance is protecting systolic pressure',
      'Normal systolic pressure proves tissue perfusion and organ oxygenation are intact',
    ],
    rationale: 'During compensated hypovolemic shock, intense catecholamine vasoconstriction preserves systolic BP while narrowing pulse pressure (`114 - 86 = 28 mmHg`); tachycardia, anxiety, and cool skin are early warning signs BEFORE sudden hypotensive collapse.',
    wrongReasons: [
      'compensated vital signs hide ongoing internal hemorrhage and demand prompt isotonic/blood resuscitation.',
      'neurogenic shock causes bradycardia and warm skin—the exact opposite of sympathetic compensation.',
      'tachycardia, cool clammy skin, and narrowed pulse pressure already indicate peripheral tissue hypoperfusion.',
    ],
    verify: () => (114 - 86) === 28 && 116 > 100,
  },
  {
    chapter: 6, topicId: 'RN6.3', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Which set of actions defines the evidence-based Ventilator-Associated Pneumonia (VAP) prevention bundle for an intubated ICU client?',
    answer: 'HOB elevated 30-45 degrees, chlorhexidine oral care, daily sedation vacations/weaning screen, and peptic ulcer/DVT prophylaxis',
    distractors: [
      'Flat supine positioning, routine hourly deep suctioning without indications, and continuous deep paralysis',
      'Changing ventilator circuits every twelve hours with sterile tap water rinses',
      'Withholding oral hygiene completely to avoid dislodging endotracheal tape',
    ],
    rationale: 'Standard IHI VAP prevention combines HOB 30-45 degrees, structured oral care (chlorhexidine per unit policy), daily spontaneous awakening and breathing trials to shorten ventilation duration, and GI/DVT prophylaxis.',
    wrongReasons: [
      'supine positioning and prolonged deep sedation dramatically accelerate microaspiration and VAP rates.',
      'frequent unnecessary circuit breaks increase contamination; circuits are changed only when visibly soiled or malfunctioning.',
      'skipping oral care allows dense oral biofilm pathogens to track down into the lower trachea.',
    ],
  },

  // RN6.4 Endocrine Crises, Neurologic Stroke/ICP/GCS & Burn Care (13)
  {
    chapter: 6, topicId: 'RN6.4', practiceId: 'CJ5', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'A 22-year-old with Type 1 diabetes arrives in DKA: glucose 540 mg/dL, pH 7.16, HCO3- 11 mEq/L, Kussmaul respirations, BP 90/56, and serum potassium 2.9 mEq/L. What is the exact safe order of initial IV therapy?',
    answer: 'Infuse 0.9% NS fluid resuscitation AND replace IV potassium FIRST; hold IV Regular insulin until K+ >= 3.3 mEq/L',
    distractors: [
      'Start high-dose IV Regular insulin bolus immediately before checking or replacing potassium',
      'Infuse hypotonic D5W immediately to prevent rapid glucose drop below 400 mg/dL',
      'Administer subcutaneous insulin glargine alone and restrict IV fluids',
    ],
    rationale: 'In DKA, 0.9% NS restores intravascular volume first, AND because IV insulin drives extracellular potassium rapidly into cells, starting insulin when serum K+ is <3.3 mEq/L (here 2.9) precipitates fatal hypokalemic cardiac arrest—replace K+ first!',
    wrongReasons: [
      'infusing IV insulin at K+ 2.9 mEq/L drives serum potassium even lower, triggering ventricular fibrillation.',
      'dextrose is added only later when blood glucose approaches ~250 mg/dL while closing the anion gap.',
      'subcutaneous long-acting basal insulin cannot correct severe acute DKA ketoacidosis or dehydration.',
    ],
    verify: () => 2.9 < 3.3 && 540 > 250 && 7.16 < 7.30,
  },
  {
    chapter: 6, topicId: 'RN6.4', practiceId: 'CJ6', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'During continuous IV Regular insulin therapy for DKA, the client\'s blood glucose declines from 520 mg/dL to 245 mg/dL, while the anion gap remains elevated at 18 mEq/L and pH is 7.28. Which IV fluid adjustment is anticipated?',
    answer: 'Add dextrose (D5 0.45% NS) while keeping IV insulin on to close anion gap',
    distractors: [
      'Stop the IV insulin infusion immediately because glucose fell under 250 mg/dL',
      'Switch to sterile water infusion to drive glucose down below 80 mg/dL fast',
      'Administer oral glucagon tablets and discharge the client home',
    ],
    rationale: 'In DKA, glucose normalizes faster than ketoacidosis clears; once glucose reaches ~200-250 mg/dL, adding D5W prevents hypoglycemia and cerebral edema while allowing IV insulin to continue until the anion gap closes (<12) and pH normalizes.',
    wrongReasons: [
      'stopping insulin while anion gap is 18 and pH is 7.28 halts ketone clearance and rebounds DKA.',
      'plain sterile water causes hemolysis and rapid osmotic shifts provoking cerebral edema.',
      'persistent metabolic acidosis (pH 7.28) requires continued inpatient IV insulin management.',
    ],
    verify: () => 245 <= 250 && 18 > 12 && 7.28 < 7.35,
  },
  {
    chapter: 6, topicId: 'RN6.4', practiceId: 'CJ2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'An 76-year-old with Type 2 diabetes arrives severely dehydrated and stuporous with glucose 840 mg/dL, serum osmolality 348 mOsm/kg, pH 7.36, HCO3- 23 mEq/L, and negative serum ketones. Which endocrine crisis is present?',
    answer: 'Hyperosmolar Hyperglycemic State (HHS)',
    distractors: [
      'Diabetic Ketoacidosis (DKA) with severe high-anion-gap ketoacidosis',
      'Syndrome of Inappropriate Antidiuretic Hormone (SIADH) with hypo-osmolality',
      'Acute Addisonian adrenal crisis with severe hypoglycemia',
    ],
    rationale: 'HHS typically affects older adults with Type 2 diabetes who retain enough endogenous insulin to prevent ketogenesis—producing extreme hyperglycemia (>600 mg/dL), severe hyperosmolality (>320 mOsm/kg), and profound dehydration WITHOUT acidosis or ketones.',
    wrongReasons: [
      'normal pH (7.36), normal HCO3- (23), and negative ketones cleanly exclude DKA.',
      'SIADH produces water retention, hyponatremia, and LOW serum osmolality (<275 mOsm/kg).',
      'adrenal crisis characteristically causes hypoglycemia, hyponatremia, and hyperkalemia rather than glucose 840.',
    ],
    verify: () => 840 > 600 && 348 > 320 && 7.36 >= 7.35,
  },
  {
    chapter: 6, topicId: 'RN6.4', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A hospitalized client with Graves\' disease post-infection develops Temp 40.6 C (105.1 F), HR 162 bpm, agitation, delirium, and vomiting (Thyroid Storm). Which antipyretic is strictly AVOIDED during cooling?',
    answer: 'Aspirin (displaces bound thyroid hormone, worsening storm)',
    distractors: [
      'Acetaminophen paired with cooling blankets and ice packs',
      'Propranolol (beta-blocker) to blunt severe sympathetic tachycardia',
      'Propylthiouracil (PTU) to block new thyroid hormone synthesis',
    ],
    rationale: 'In Thyroid Storm, salicylates (aspirin) displace T4/T3 from thyroxine-binding globulin and increase circulating free thyroid hormone; use acetaminophen + external cooling, beta-blockers (propranolol), antithyroid drugs (PTU/methimazole), and iodine/steroids.',
    wrongReasons: [
      'acetaminophen combined with cooling blankets is the preferred safe antipyretic in thyroid storm.',
      'propranolol is cornerstone therapy to protect against fatal tachyarrhythmias and block T4-to-T3 conversion.',
      'PTU directly inhibits thyroid hormone synthesis and peripheral T4-to-T3 conversion.',
    ],
  },
  {
    chapter: 6, topicId: 'RN6.4', practiceId: 'CJ5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An adult with known Addison\'s disease (adrenal insufficiency) misses steroids during a viral gastroenteritis and arrives hypotensive (BP 74/44), glucose 52 mg/dL, Na+ 126 mEq/L, and K+ 6.0 mEq/L. Which immediate intravenous regimen rescues this Addisonian crisis?',
    answer: 'IV hydrocortisone paired with rapid 0.9% NS and dextrose',
    distractors: [
      'IV insulin drip paired with potassium chloride supplementation',
      'Fluid restriction paired with high-dose furosemide diuresis',
      'Oral levothyroxine tablet with low-sodium clear broth',
    ],
    rationale: 'Acute adrenal crisis causes profound cortisol/aldosterone deficiency producing shock, hypoglycemia, hyponatremia, and hyperkalemia; immediate IV hydrocortisone + rapid 0.9% NS + D50W/dextrose rapidly stabilizes vascular tone and electrolytes.',
    wrongReasons: [
      'insulin worsens severe hypoglycemia (52 mg/dL), and potassium chloride worsens dangerous hyperkalemia (6.0 mEq/L).',
      'fluid restriction and diuretics worsen severe hypovolemic distributive shock (BP 74/44).',
      'levothyroxine treats myxedema coma rather than adrenal cortical insufficiency.',
    ],
    verify: () => 52 < 70 && 126 < 135 && 6.0 > 5.0,
  },
  {
    chapter: 6, topicId: 'RN6.4', practiceId: 'CJ5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A 68-year-old arrives at the ED 75 minutes after sudden onset of right-sided facial droop, arm drift, and slurred speech (last known well 75 min ago). What is the SINGLE highest-priority diagnostic test before any IV thrombolytic (alteplase/tenecteplase)?',
    answer: 'STAT non-contrast CT scan of the head to rule out intracranial hemorrhage',
    distractors: [
      'Routine outpatient carotid Doppler ultrasound scheduled next morning',
      'Lumbar puncture for cerebrospinal fluid protein analysis',
      'Immediate administration of IV alteplase before imaging to save time',
    ],
    rationale: 'Ischemic and hemorrhagic strokes look identical at the bedside; a STAT non-contrast head CT MUST exclude intracranial bleeding FIRST before IV thrombolysis (within 3-4.5 hr of last known well) to prevent catastrophic brain hemorrhage.',
    wrongReasons: [
      'delaying imaging until the next morning forfeits the narrow 3-4.5 hour thrombolytic rescue window.',
      'lumbar puncture delays stroke imaging and is contraindicated if mass effect/hemorrhage is present.',
      'giving thrombolytics prior to excluding hemorrhage on CT is fatal in hemorrhagic stroke.',
    ],
  },
  {
    chapter: 6, topicId: 'RN6.4', practiceId: 'CJ1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'A nurse monitors a traumatic brain injury adult at risk for rising intracranial pressure (ICP). Which bedside change represents the EARLIEST sensitive indicator of increasing ICP?',
    answer: 'Subtle decline in Level of Consciousness (restlessness, confusion, lethargy, or slowed orientation)',
    distractors: [
      'Widening pulse pressure with severe bradycardia and irregular breathing (Cushing triad)',
      'Bilateral fixed dilated pupils unresponsive to bright penlight',
      'Decerebrate extensor posturing of all four extremities',
    ],
    rationale: 'Subtle shifts in Level of Consciousness (restlessness, irritability, drowsiness, confusion) are ALWAYS the earliest clinical sign of rising ICP; Cushing\'s triad, fixed dilated pupils, and posturing are LATE ominous signs of impending brainstem herniation.',
    wrongReasons: [
      'Cushing\'s triad is a late pre-herniation warning indicating severe medullary compression.',
      'fixed dilated pupils signify late cranial nerve III compression from uncal herniation.',
      'decerebrate posturing indicates severe late brainstem injury rather than early ICP rise.',
    ],
  },
  {
    chapter: 6, topicId: 'RN6.4', practiceId: 'CJ4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Which set of bedside nursing measures directly reduces intracranial pressure (ICP) in an adult with severe closed head injury?',
    answer: 'Keep HOB 30 deg, neck midline, avoid straining/clustering care, treat fever',
    distractors: [
      'Flex the neck forward tightly onto the chest and place the bed flat supine',
      'Cluster turning, bed-bathing, and vigorous suctioning back-to-back to finish fast',
      'Encourage forceful Valsalva bearing-down during bowel movements',
    ],
    rationale: 'Keeping HOB at 30 degrees with a neutral midline neck maximizes jugular venous outflow, while spacing nursing care, preventing fever/hypoxia/hypercapnia, and giving stool softeners prevent ICP spikes.',
    wrongReasons: [
      'neck flexion kinks internal jugular veins and supine positioning impairs cerebral venous drainage.',
      'clustering painful or stimulating tasks stacks cumulative ICP surges dangerously.',
      'Valsalva straining elevates intrathoracic pressure, blocking cerebral venous return and spiking ICP.',
    ],
  },
  {
    chapter: 6, topicId: 'RN6.4', practiceId: 'CJ1', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A neurotrauma client opens eyes to verbal command (3), speaks inappropriate random words (3), and exhibits abnormal decorticate flexion to pain (3). What is the exact Glasgow Coma Scale (GCS) score?',
    answer: 'GCS 9 (E3 + V3 + M3)',
    distractors: [
      'GCS 12 indicating mild alert concussion status',
      'GCS 6 indicating deep unarousable coma requiring immediate intubation',
      'GCS 11 mis-scoring decorticate flexion as purposeful localization',
    ],
    rationale: 'Summing Eye opening to speech (3) + Inappropriate words (3) + Abnormal decorticate flexion (3) equals `3 + 3 + 3 = 9`—approaching the critical `<= 8` intubation cutoff and demanding vigilant airway/ICP surveillance.',
    wrongReasons: [
      'a GCS of 12 requires substantially higher verbal orientation and motor localization responses.',
      'a GCS of 6 sums lower eye/verbal/motor scores than E3 + V3 + M3 = 9.',
      'localizing pain scores M5 whereas abnormal decorticate flexion scores M3.',
    ],
    verify: () => (3 + 3 + 3) === 9 && 9 > 8,
  },
  {
    chapter: 6, topicId: 'RN6.4', practiceId: 'CJ1', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'A head-injury client shows NO eye opening even to painful pressure (1), utters NO verbal sounds (1), and extends all limbs rigidly outward in decerebrate posturing to pain (2). What is the exact GCS and priority action?',
    answer: 'GCS 4 (E1 + V1 + M2); prepare immediately for endotracheal intubation and airway protection',
    distractors: [
      'GCS 8 (E2 + V2 + M4); continue routine hourly observation without airway tools',
      'GCS 3 (E1 + V1 + M1); complete flaccid absence of all motor tone',
      'GCS 7 (E2 + V2 + M3); give oral clear fluids to test gag reflex',
    ],
    rationale: 'No eye opening (1) + No verbal response (1) + Abnormal decerebrate extension (2) = `1 + 1 + 2 = 4`. Any GCS `<= 8` ("Less than 8, intubate!") mandates immediate airway protection via endotracheal intubation.',
    wrongReasons: [
      'this client scores 4 rather than 8, and even GCS 8 requires airway protection rather than passive observation.',
      'decerebrate extension scores M2 (total 4), whereas GCS 3 represents zero motor response (M1).',
      'offering oral fluids to a comatose client with GCS 4 causes immediate catastrophic aspiration.',
    ],
    verify: () => (1 + 1 + 2) === 4 && 4 <= 8,
  },
  {
    chapter: 6, topicId: 'RN6.4', practiceId: 'CJ3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'A firefighter rescued from an enclosed house fire arrives alert with singed nasal hairs, soot around the nares, blackened sputum, and a newly raspy hoarse voice. What is the HIGHEST immediate priority?',
    answer: 'Prepare for immediate early endotracheal intubation before progressive laryngeal edema seals the airway',
    distractors: [
      'Apply topical silver sulfadiazine cream to arm burns before evaluating the throat',
      'Obtain a baseline room-air pulse oximetry reading and defer airway gear if SpO2 is 98%',
      'Administer oral lozenges to soothe smoke-irritated vocal cords',
    ],
    rationale: 'Singed nasal hairs, carbonaceous sputum, and progressive hoarseness signal thermal inhalation airway injury; glottic swelling can occlude the trachea rapidly within minutes—and pulse oximetry reads falsely normal in carbon monoxide poisoning—so early intubation is priority #1.',
    wrongReasons: [
      'topical wound creams never take priority over an impending thermal airway obstruction.',
      'normal pulse oximetry cannot detect carbon monoxide carboxyhemoglobin or predict sudden glottic closure.',
      'oral lozenges risk aspiration and ignore imminent upper-airway edematous occlusion.',
    ],
  },
  {
    chapter: 6, topicId: 'RN6.4', practiceId: 'CJ2', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Using the Adult Rule of Nines, an adult sustains partial- and full-thickness burns covering the entire anterior trunk (chest and abdomen), the entire right upper extremity (anterior and posterior), and the anterior surface of the right lower extremity. What is the exact %TBSA?',
    answer: '36% TBSA (18% anterior trunk + 9% entire right arm + 9% anterior right leg)',
    distractors: [
      '45% TBSA counting the entire right lower extremity instead of anterior surface only',
      '27% TBSA counting only half of the anterior trunk as 9%',
      '54% TBSA doubling the right arm calculation to 18%',
    ],
    rationale: 'Adult Rule of Nines allocates: anterior trunk = 18%, entire right arm = 9%, anterior right leg (half of 18% entire leg) = 9% -> `18 + 9 + 9 = 36% TBSA`.',
    wrongReasons: [
      'counting 18% for the right leg includes the unburned posterior surface, inflating TBSA to 45%.',
      'the entire anterior trunk (chest 9% + abdomen 9%) totals 18% rather than 9%.',
      'one entire adult upper extremity equals 9% TBSA, not 18%.',
    ],
    verify: () => (18 + 9 + 9) === 36,
  },
  {
    chapter: 6, topicId: 'RN6.4', practiceId: 'CJ1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'During the FIRST 24 hours (emergent/resuscitative phase) of a 45% TBSA full-thickness burn, which characteristic serum electrolyte shifts result from massive cellular lysis and third-spacing?',
    answer: 'Hyperkalemia, hyponatremia, and elevated hematocrit (hemoconcentration)',
    distractors: [
      'Severe hypokalemia, severe hypernatremia, and markedly diluted hematocrit',
      'Profound hypercalcemia paired with immediate brisk polyuria of 300 mL/hr',
      'Completely unchanged electrolytes until day seven of burn grafting',
    ],
    rationale: 'During the emergent 24-48 hour burn phase, capillary leak shifts plasma/sodium into interstitial edema (hemoconcentration + hyponatremia) while lysed burned cells release intracellular potassium into the blood (hyperkalemia—watch ECG!).',
    wrongReasons: [
      'hypokalemia and hemodilution emerge later during the diuretic/remobilization phase (48-72+ hr), not the initial emergent phase.',
      'emergent burn shock causes oliguria from third-spacing rather than brisk polyuria.',
      'major thermal burns trigger rapid, life-threatening electrolyte and fluid shifts within hours.',
    ],
  },
];

module.exports = { NCLEX_ITEMS_PHYSIO };
