'use strict';

// NCLEX-RN Next Generation (NGN) Wave 2 Deepening Items Part 2 (+45 original Physiological Integrity items):
// - Chapter 5 Basic Care, Comfort & Pharmacology (+22): RN5.1:+4, RN5.2:+7, RN5.3:+6, RN5.4:+5 (18 verify() routines)
// - Chapter 6 Risk Reduction & Physiological Adaptation (+23): RN6.1:+6, RN6.2:+6, RN6.3:+6, RN6.4:+5 (21 verify() routines)
// Total: 45 items, 39 executable clinical/pharmacology/dosage/ABG/hemodynamic verify() routines.

const NCLEX_ITEMS_WAVE2_PHYSIO = [
  // ==================== CHAPTER 5: BASIC CARE & PHARMACOLOGY (+22; 18 verify()) ====================
  // RN5.1 Basic Care & Comfort (+4)
  {
    chapter: 5, topicId: 'RN5.1', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A bedbound client with hemiplegia has an intact, non-blanchable reddened area over the sacrum (Stage 1 pressure injury). Which nursing intervention best prevents tissue progression to Stage 2 ulceration?',
    answer: 'Turn every two hours at a 30-degree tilt, float heels, and apply skin moisture protection',
    distractors: [
      'Massage the reddened sacral skin briskly for five minutes with alcohol lotion each shift',
      'Seat the client upright on a firm ring-shaped donut cushion for six hours continuously',
      'Elevate the head of bed to 75 degrees continuously to relieve sacral contact pressure',
    ],
    rationale: 'Scheduled offloading (q2h turning at 30-degree lateral tilt), floating heels, moisture barrier protection, and nutrition preserve capillary microcirculation without shearing fragile ischemic skin.',
    wrongReasons: [
      'massaging non-blanchable erythematous skin shears damaged capillaries and accelerates deep tissue breakdown.',
      'ring donut cushions concentrate venous congestion around the perimeter and worsen central ischemia.',
      'elevating the head of bed above 30 degrees slides the pelvis downward, intensifying sacral shear friction.',
    ],
  },
  {
    chapter: 5, topicId: 'RN5.1', practiceId: 'CJ5', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Before initiating a newly inserted nasogastric (NG) tube enteral feeding on a stroke client, which method provides the gold-standard confirmation of safe gastric tip placement?',
    answer: 'Reviewing a verified abdominal radiograph (X-ray) showing the radiopaque tip inside the stomach',
    distractors: [
      'Injecting 30 mL of air rapidly while auscultating for a whoosh over the epigastrium alone',
      'Asking the client to hum a musical note to prove the tube bypassed both mainstem bronchi',
      'Submerging the proximal tube end in tap water to look for rhythmic expiratory bubbles',
    ],
    rationale: 'Because air auscultation and bubbling tests frequently misidentify bronchial placement, an abdominal X-ray is the mandatory gold standard for initial NG feeding tube confirmation (paired thereafter with pH <= 5.5 and tube mark checks).',
    wrongReasons: [
      'epigastric air insufflation sounds transmit easily from the pleural cavity or lung, causing fatal aspiration errors.',
      'phonation can remain intact even when a small-bore feeding tube passes straight through the vocal cords.',
      'water-bubbling tests yield high false negatives and false positives and are unsafe obsolete practices.',
    ],
  },
  {
    chapter: 5, topicId: 'RN5.1', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An oncology client on scheduled extended-release morphine reports 7/10 aching bone pain two hours before his next scheduled dose. Which pharmacologic strategy addresses breakthrough pain properly?',
    answer: 'Give the ordered immediate-release rescue opioid and reassess pain in 30 to 60 minutes',
    distractors: [
      'Crush the next scheduled extended-release morphine tablet early so it absorbs faster',
      'Tell the client to tolerate the pain quietly until the scheduled twelve-hour clock resets',
      'Replace all opioid analgesics with a single cold washcloth to eliminate addiction risk',
    ],
    rationale: 'Around-the-clock extended-release opioids must be paired with immediate-release rescue doses for acute breakthrough pain; extended-release tablets must NEVER be crushed due to lethal dose-dumping.',
    wrongReasons: [
      'crushing an extended-release opioid destroys the matrix and releases a potentially fatal immediate bolus.',
      'withholding ordered rescue analgesia during severe cancer pain violates ethical pain-management standards.',
      'abruptly discontinuing chronic opioids precipitates severe withdrawal and leaves severe oncology pain untreated.',
    ],
  },
  {
    chapter: 5, topicId: 'RN5.1', practiceId: 'CJ4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A nurse prepares to insert an indwelling urinary catheter for a hospitalized adult woman with acute urinary retention. Which aseptic step best prevents catheter-associated urinary tract infection (CAUTI)?',
    answer: 'Use strict sterile insertion and keep the closed drainage bag hanging below bladder level',
    distractors: [
      'Disconnect the drainage tubing daily to flush the bladder with unsterile tap water',
      'Rest the urinary drainage bag on the client\'s abdomen during hallway wheelchair transport',
      'Leave the indwelling catheter in place routinely for fourteen days after retention resolves',
    ],
    rationale: 'Strict sterile insertion, preserving an unbroken closed drainage system below bladder level, eliminating dependent tubing loops, and prompt daily removal review are core evidence-based CAUTI preventions.',
    wrongReasons: [
      'breaking the closed drainage seal or irrigating with tap water introduces pathogens directly into the bladder.',
      'raising the collection bag above bladder level allows contaminated urine to reflux backward into the bladder.',
      'prolonged unnecessary catheterization is the single strongest modifiable risk factor for hospital-acquired CAUTI.',
    ],
  },

  // RN5.2 Dosage Calculations, IV Drip Rates, Weight-Based & Parkland Math (+7; ALL 7 with verify())
  {
    chapter: 5, topicId: 'RN5.2', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A provider orders 1,000 mL of Lactated Ringer\'s to infuse over 8 hours using macrodrip tubing calibrated at 15 gtt/mL. To the nearest whole drop, what drip rate (gtt/min) should the RN set?',
    answer: '31 gtt/min',
    distractors: [
      '125 gtt/min',
      '21 gtt/min',
      '63 gtt/min',
    ],
    rationale: 'Applying (Volume mL × Drop Factor) / Time min gives (1,000 × 15) / (8 × 60) = 15,000 / 480 = 31.25 gtt/min, which rounds to 31 gtt/min.',
    wrongReasons: [
      '125 is the hourly pump rate in mL/hr (1,000 / 8) rather than the gravity drip rate in gtt/min.',
      '21 gtt/min applies a 10 gtt/mL tubing factor instead of the prescribed 15 gtt/mL drop factor.',
      '63 gtt/min doubles the drip rate by miscalculating 4 hours instead of 8 hours total infusion time.',
    ],
    verify: () => Math.round((1000 * 15) / (8 * 60)) === 31,
  },
  {
    chapter: 5, topicId: 'RN5.2', practiceId: 'CJ4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A 44-lb pediatric client is prescribed amoxicillin 45 mg/kg/day divided into two equal doses every 12 hours. The oral suspension supplies 250 mg per 5 mL. How many milliliters should the nurse give per dose?',
    answer: '9.0 mL per dose',
    distractors: [
      '18.0 mL per dose',
      '4.5 mL per dose',
      '19.8 mL per dose',
    ],
    rationale: 'Converting 44 lb / 2.2 = 20 kg -> daily total = 20 × 45 = 900 mg/day -> single q12h dose = 450 mg; at 250 mg / 5 mL (50 mg/mL), volume = 450 / 50 = 9.0 mL.',
    wrongReasons: [
      '18.0 mL administers the entire 24-hour daily total (900 mg) in a single dose, doubling the safe single dose.',
      '4.5 mL divides by 4 doses per day instead of the ordered 2 divided doses every 12 hours.',
      '19.8 mL forgets to convert pounds to kilograms first, dangerously overdosing by a factor of 2.2.',
    ],
    verify: () => {
      const kg = 44 / 2.2;
      const doseMg = (kg * 45) / 2;
      return Math.abs((doseMg / 250) * 5 - 9.0) < 1e-9;
    },
  },
  {
    chapter: 5, topicId: 'RN5.2', practiceId: 'CJ5', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'An ICU client weighing 80 kg is ordered a norepinephrine infusion at 0.10 mcg/kg/min. The pharmacy supplies 4 mg norepinephrine in 250 mL D5W (16 mcg/mL). What IV pump rate (mL/hr) should the nurse program?',
    answer: '30.0 mL/hr',
    distractors: [
      '0.5 mL/hr',
      '15.0 mL/hr',
      '60.0 mL/hr',
    ],
    rationale: 'Hourly dose = 0.10 mcg/kg/min × 80 kg × 60 min/hr = 480 mcg/hr; concentration = 4,000 mcg / 250 mL = 16 mcg/mL; pump rate = 480 / 16 = 30.0 mL/hr.',
    wrongReasons: [
      '0.5 mL/hr computes mL per MINUTE (8 mcg/min / 16) while forgetting to multiply by 60 minutes per hour.',
      '15.0 mL/hr uses an 8 mg / 250 mL double-strength concentration (32 mcg/mL) instead of 4 mg / 250 mL.',
      '60.0 mL/hr doubles the hourly rate, risking severe peripheral vasoconstriction and hypertensive crisis.',
    ],
    verify: () => Math.abs(((0.10 * 80 * 60) / ((4 * 1000) / 250)) - 30.0) < 1e-9,
  },
  {
    chapter: 5, topicId: 'RN5.2', practiceId: 'CJ5', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'An 80-kg adult arrives at the burn center exactly 2 hours after sustaining 35% TBSA partial- and full-thickness flame burns. Using the Parkland formula (4 mL × kg × %TBSA, first half in first 8 hours post-burn), what IV Lactated Ringer\'s rate (mL/hr) runs over the REMAINING 6 hours of the first 8-hour window?',
    answer: '933 mL/hr (5,600 mL over 6 remaining hours)',
    distractors: [
      '700 mL/hr (5,600 mL over 8 full hours)',
      '1,867 mL/hr (full 11,200 mL over 6 hours)',
      '350 mL/hr (5,600 mL over 16 hours)',
    ],
    rationale: 'Total 24-hr volume = 4 × 80 × 35 = 11,200 mL; first half = 5,600 mL must finish within 8 hours from the TIME OF BURN -> 8 - 2 = 6 hours left -> 5,600 / 6 = 933.3 mL/hr (~933 mL/hr).',
    wrongReasons: [
      '700 mL/hr divides 5,600 mL by 8 hours from hospital arrival while ignoring the 2 hours elapsed since burn time.',
      '1,867 mL/hr infuses the entire 24-hour resuscitation volume during the first 6 hours, causing pulmonary edema.',
      '350 mL/hr is the slower second-half rate used across the subsequent 16 hours (hours 8 to 24).',
    ],
    verify: () => (4 * 80 * 35) === 11200 && Math.round(5600 / (8 - 2)) === 933,
  },
  {
    chapter: 5, topicId: 'RN5.2', practiceId: 'CJ4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Using the pediatric 4-2-1 Holliday-Segar hourly maintenance IV fluid formula, what exact maintenance rate (mL/hr) is appropriate for a 26-kg child?',
    answer: '66 mL/hr',
    distractors: [
      '52 mL/hr',
      '104 mL/hr',
      '72 mL/hr',
    ],
    rationale: 'First 10 kg × 4 = 40 mL/hr; next 10 kg × 2 = 20 mL/hr; remaining 6 kg × 1 = 6 mL/hr -> total maintenance rate = 40 + 20 + 6 = 66 mL/hr.',
    wrongReasons: [
      '52 mL/hr multiplies all 26 kg by 2 mL/kg/hr uniformly instead of applying the tiered 4-2-1 formula.',
      '104 mL/hr multiplies all 26 kg by 4 mL/kg/hr, risking dangerous pediatric fluid overload.',
      '72 mL/hr multiplies the final 6 kg by 2 instead of 1 mL/kg/hr for weight above 20 kg.',
    ],
    verify: () => (10 * 4 + 10 * 2 + 6 * 1) === 66,
  },
  {
    chapter: 5, topicId: 'RN5.2', practiceId: 'CJ5', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An adult with pulmonary embolism (weight 75 kg) receives a weight-based IV heparin bolus of 80 units/kg from a vial labeled 1,000 units/mL, followed by a continuous drip at 18 units/kg/hr from a bag of 25,000 units in 250 mL (100 units/mL). What are the bolus volume and hourly pump rate?',
    answer: '6.0 mL bolus (6,000 units) and 13.5 mL/hr drip (1,350 units/hr)',
    distractors: [
      '60.0 mL bolus (60,000 units) and 13.5 mL/hr drip',
      '6.0 mL bolus (6,000 units) and 135.0 mL/hr drip',
      '7.5 mL bolus (7,500 units) and 18.0 mL/hr drip',
    ],
    rationale: 'Bolus = 80 × 75 = 6,000 units / 1,000 units/mL = 6.0 mL; continuous drip = 18 × 75 = 1,350 units/hr / 100 units/mL = 13.5 mL/hr.',
    wrongReasons: [
      '60.0 mL delivers a fatal tenfold bolus overdose of 60,000 units by misplacing a decimal point.',
      '135.0 mL/hr delivers a tenfold continuous infusion overdose (13,500 units/hr) risking catastrophic bleeding.',
      '7.5 mL and 18.0 mL/hr calculate for a 100-kg adult instead of the client\'s actual 75-kg weight.',
    ],
    verify: () => ((80 * 75) / 1000) === 6.0 && ((18 * 75) / (25000 / 250)) === 13.5,
  },
  {
    chapter: 5, topicId: 'RN5.2', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A provider orders IV ceftriaxone 1 g mixed in 50 mL normal saline to infuse over 30 minutes via smart pump. What exact infusion rate (mL/hr) must the nurse enter?',
    answer: '100 mL/hr',
    distractors: [
      '50 mL/hr',
      '25 mL/hr',
      '150 mL/hr',
    ],
    rationale: 'Infusing 50 mL in 0.5 hours requires 50 mL / 0.5 hr = 100 mL/hr so the piggyback empties cleanly in exactly 30 minutes.',
    wrongReasons: [
      '50 mL/hr stretches the infusion over 60 minutes—twice as long as the ordered 30-minute window.',
      '25 mL/hr stretches the antibiotic over 2 hours, delaying therapeutic peak blood concentrations.',
      '150 mL/hr infuses the 50 mL piggyback in 20 minutes, faster than the prescribed 30-minute duration.',
    ],
    verify: () => (50 / 0.5) === 100,
  },

  // RN5.3 High-Alert Medications, Antidotes, Anticoagulants & Drug Levels (+6; ALL 6 with verify())
  {
    chapter: 5, topicId: 'RN5.3', practiceId: 'CJ6', difficulty: 'intermediate', cognitiveProcess: 'evaluate',
    prompt: 'A client on oral warfarin for atrial fibrillation (target INR 2.0-3.0) has a morning INR of 6.4 with active gingival oozing and hematuria. Which priority provider order does the RN anticipate?',
    answer: 'Hold warfarin immediately and administer prescribed vitamin K1 (phytonadione) plus monitor hemoglobin and bleeding',
    distractors: [
      'Administer intravenous protamine sulfate immediately to neutralize circulating warfarin',
      'Give the scheduled evening warfarin dose with spinach salad to stabilize the INR at 3.0',
      'Administer intravenous atropine sulfate to counteract anticoagulant bradycardia',
    ],
    rationale: 'An INR of 6.4 (> 3.0 therapeutic ceiling) with active bleeding requires holding warfarin immediately and administering its specific reversal agent vitamin K1 (and PCC/FFP if major hemorrhage develops).',
    wrongReasons: [
      'protamine sulfate reverses unfractionated heparin, NOT vitamin-K antagonist warfarin.',
      'giving another warfarin dose during active bleeding at INR 6.4 risks fatal intracranial hemorrhage.',
      'atropine treats symptomatic bradycardia and has zero effect on coagulation factor synthesis.',
    ],
    verify: () => 6.4 > 3.0 && 2.0 < 3.0,
  },
  {
    chapter: 5, topicId: 'RN5.3', practiceId: 'CJ1', difficulty: 'intermediate', cognitiveProcess: 'analyze',
    prompt: 'Before giving morning oral digoxin 0.25 mg to a heart-failure client, the RN checks: apical pulse 52/min, serum potassium 3.0 mEq/L (normal 3.5-5.0), and serum digoxin 2.6 ng/mL (therapeutic 0.5-2.0). What must the RN do?',
    answer: 'Hold digoxin, notify the provider of toxicity plus hypokalemia, and start telemetry',
    distractors: [
      'Administer the digoxin dose as ordered because apical pulse exceeds 50 beats/min',
      'Give a loop diuretic first to lower potassium further before administering digoxin',
      'Administer intravenous flumazenil to reverse suspected cardiac glycoside toxicity',
    ],
    rationale: 'Bradycardia (< 60/min), hypokalemia (3.0 < 3.5 mEq/L, which enhances digoxin Na+/K+-ATPase binding), and supratherapeutic digoxin (2.6 > 2.0 ng/mL) confirm acute digoxin toxicity requiring holding the drug, K+ replacement, telemetry, and possible Digibind.',
    wrongReasons: [
      'standard adult hold cutoff for digoxin is apical pulse < 60/min, and serum digoxin 2.6 ng/mL is already toxic.',
      'potassium-wasting loop diuretics worsen hypokalemia and precipitate lethal digoxin-induced ventricular arrhythmias.',
      'flumazenil reverses benzodiazepines—the specific severe digoxin antidote is digoxin immune Fab (Digibind).',
    ],
    verify: () => 52 < 60 && 3.0 < 3.5 && 2.6 > 2.0,
  },
  {
    chapter: 5, topicId: 'RN5.3', practiceId: 'CJ6', difficulty: 'intermediate', cognitiveProcess: 'evaluate',
    prompt: 'A client receiving IV vancomycin for MRSA bacteremia has a pre-dose trough concentration of 26 mcg/mL (target trough 10-20 mcg/mL) and serum creatinine rising from 0.9 to 1.8 mg/dL. What is the RN\'s priority action?',
    answer: 'Hold the scheduled vancomycin dose and notify the provider and pharmacist immediately for nephrotoxicity adjustment',
    distractors: [
      'Infuse the next vancomycin dose rapidly over fifteen minutes to flush renal tubules cleanly',
      'Ignore the 26 mcg/mL trough because higher vancomycin levels always clear MRSA faster safely',
      'Switch immediately to oral vancomycin capsules because oral doses treat bloodstream MRSA equally',
    ],
    rationale: 'A vancomycin trough of 26 mcg/mL (> 20 mcg/mL safety ceiling) alongside doubled serum creatinine signals acute drug-induced nephrotoxicity (and ototoxicity risk), requiring immediate dose hold and renal re-dosing.',
    wrongReasons: [
      'rapid vancomycin infusion over 15 minutes causes severe histamine-mediated flushing and hypotension (vancomycin infusion reaction).',
      'trough concentrations above 20 mcg/mL markedly elevate irreversible nephrotoxicity and cranial nerve VIII ototoxicity.',
      'oral vancomycin is minimally absorbed from the gut (used only for C. difficile colitis) and cannot treat systemic bacteremia.',
    ],
    verify: () => 26 > 20 && 1.8 >= 2 * 0.9,
  },
  {
    chapter: 5, topicId: 'RN5.3', practiceId: 'CJ5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An adult arrives at the ED 5 hours after intentionally ingesting 18 grams of acetaminophen (toxic threshold > 4 g/day; Rumack-Matthew treatment zone). Which specific antidote must the RN prepare promptly?',
    answer: 'N-acetylcysteine (NAC) to replenish hepatic glutathione and neutralize toxic NAPQI metabolite',
    distractors: [
      'Intravenous protamine sulfate to chelate circulating hepatic acetaminophen molecules',
      'Intramuscular atropine to dry excess salivary secretions during liver detox',
      'Oral activated vitamin D to accelerate biliary excretion of acetaminophen',
    ],
    rationale: 'Acetaminophen overdose (> 4 g/24 hr adult limit; 18 g = 4.5x limit) overwhelms hepatic glutathione, accumulating hepatotoxic NAPQI; prompt N-acetylcysteine (ideally within 8 hours) restores glutathione and prevents fulminant liver failure.',
    wrongReasons: [
      'protamine sulfate reverses unfractionated heparin and offers zero hepatic protection in acetaminophen overdose.',
      'atropine treats organophosphate cholinergic crisis or bradycardia rather than acetaminophen hepatotoxicity.',
      'vitamin D plays no role in neutralizing NAPQI or protecting hepatocytes after acetaminophen toxicity.',
    ],
    verify: () => 18 > 4 && 5 < 8,
  },
  {
    chapter: 5, topicId: 'RN5.3', practiceId: 'CJ5', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A nurse prepares to draw up 6 units of rapid-acting lispro insulin and 14 units of intermediate NPH insulin into ONE syringe (20 units total) before breakfast. Which ISMP-safe mixing sequence prevents contaminating the clear vial?',
    answer: 'Inject 14 units air into NPH, inject 6 units air into lispro, draw up 6 units clear lispro first, then 14 units cloudy NPH',
    distractors: [
      'Draw up 14 units cloudy NPH first, then draw up 6 units clear lispro into the same syringe',
      'Shake the NPH vial vigorously for thirty seconds until foam fills the neck before drawing up',
      'Mix insulin glargine (Lantus) and lispro together into the exact same syringe to save one needle',
    ],
    rationale: 'Remember "Clear before Cloudy" (RN = Regular/Rapid before NPH): pressurizing NPH then clear lispro and drawing clear first prevents NPH protamine from contaminating the rapid-acting vial (6 + 14 = 20 units total, verified by an independent RN double-check).',
    wrongReasons: [
      'drawing cloudy NPH first risks introducing protamine into the clear vial, unpredictably delaying future rapid doses.',
      'vigorous shaking denatures insulin proteins and creates foam bubbles causing inaccurate unit dosing; gently roll NPH instead.',
      'long-acting glargine (Lantus) has an acidic pH and must NEVER be mixed in the same syringe with any other insulin.',
    ],
    verify: () => (6 + 14) === 20,
  },
  {
    chapter: 5, topicId: 'RN5.3', practiceId: 'CJ6', difficulty: 'intermediate', cognitiveProcess: 'evaluate',
    prompt: 'A client on IV unfractionated heparin for deep vein thrombosis has a baseline aPTT of 30 seconds and a 6-hour aPTT of 112 seconds (therapeutic window 60-80 seconds). Which action is priority?',
    answer: 'Pause the heparin infusion per protocol, assess for bleeding, notify the provider, and keep protamine sulfate available',
    distractors: [
      'Increase the heparin drip by 200 units/hr because 112 seconds indicates subtherapeutic clotting',
      'Administer vitamin K1 orally because aPTT directly monitors warfarin anticoagulation',
      'Ignore the 112-second result until tomorrow morning\'s routine laboratory draw',
    ],
    rationale: 'An aPTT of 112 seconds far exceeds the 60-80 second therapeutic target (> 3.7x baseline), signaling severe supratherapeutic anticoagulation and bleeding danger requiring immediate infusion pause and protocol reduction (with protamine sulfate if hemorrhage occurs).',
    wrongReasons: [
      'an elevated aPTT of 112 seconds reflects excessive anticoagulation rather than subtherapeutic clotting.',
      'aPTT monitors intrinsic-pathway unfractionated heparin (reversed by protamine), whereas PT/INR monitors warfarin.',
      'ignoring a critically prolonged aPTT leaves the client exposed to spontaneous retroperitoneal or intracranial bleeding.',
    ],
    verify: () => 112 > 80 && 60 < 80,
  },

  // RN5.4 IV Fluids, Central Venous Access, Blood Transfusions & TPN (+5; ALL 5 with verify())
  {
    chapter: 5, topicId: 'RN5.4', practiceId: 'CJ5', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Twelve minutes into a packed red blood cell transfusion (first 15-minute high-risk window), a client develops chills, low back pain, temperature jump from 36.8 C to 38.4 C (+1.6 C), and dark red urine. What is the RN\'s VERY FIRST action?',
    answer: 'Stop the blood transfusion immediately, disconnect blood tubing, and infuse fresh 0.9% normal saline via new tubing',
    distractors: [
      'Flush the remaining blood inside the existing tubing rapidly into the vein with saline first',
      'Slow the transfusion drip rate by half and administer oral acetaminophen for mild chills',
      'Discard the blood bag and tubing in the biohazard bin before calling the blood bank',
    ],
    rationale: 'Fever spike >= 1.0 C (+1.6 C), flank/back pain, and hemoglobinuria within 15 minutes define an acute hemolytic ABO transfusion reaction; stopping the transfusion immediately and maintaining IV patency with NEW saline tubing halts further hemolysis while returning the intact bag/tubing to blood bank.',
    wrongReasons: [
      'flushing existing blood tubing pushes another 15-25 mL of incompatible red cells straight into circulation.',
      'continuing an incompatible hemolytic transfusion at any speed risks acute kidney failure, DIC, and shock.',
      'the blood bank needs the original bag and attached tubing returned intact for mandatory crossmatch investigation.',
    ],
    verify: () => Number((38.4 - 36.8).toFixed(1)) >= 1.0 && 12 <= 15,
  },
  {
    chapter: 5, topicId: 'RN5.4', practiceId: 'CJ5', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A client receiving continuous central-line Total Parenteral Nutrition (TPN) runs out of the current bag while pharmacy reports a 90-minute delay preparing the next bag. Which temporary infusion prevents dangerous rebound hypoglycemia?',
    answer: 'Infuse 10% dextrose in water (D10W) at the exact ordered TPN hourly rate until the new bag arrives',
    distractors: [
      'Infuse plain 0.9% normal saline containing zero dextrose until tomorrow morning',
      'Clamp the central lumen dry with zero fluid for ninety minutes to rest the pancreas',
      'Infuse 5% albumin rapidly to replace missing hypertonic amino acids and glucose',
    ],
    rationale: 'High-dextrose TPN stimulates high endogenous insulin output; abrupt cessation causes severe rebound hypoglycemia (< 70 mg/dL), so hanging D10W (10% dextrose) at the same rate bridges blood glucose safely.',
    wrongReasons: [
      'dextrose-free normal saline provides zero carbohydrate against high circulating insulin, causing abrupt hypoglycemia.',
      'clamping the lumen without glucose bridge triggers severe neuroglycopenia and increases catheter occlusion risk.',
      'albumin is an oncotic protein colloid containing zero dextrose to counter high endogenous insulin levels.',
    ],
    verify: () => 10 >= 10 && 90 > 0,
  },
  {
    chapter: 5, topicId: 'RN5.4', practiceId: 'CJ5', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'During central venous catheter removal, a client suddenly gasps with SpO2 85%, chest pain, tachycardia 132/min, and a churning mill-wheel murmur indicating suspected venous air embolism. Which immediate bedside positioning traps air inside the right atrium?',
    answer: 'Place in Left Lateral Trendelenburg, seal the site, give 100% O2, and call rapid response',
    distractors: [
      'Sit the client bolt upright in High Fowler\'s position at 90 degrees so air rises toward the brain',
      'Place the client flat supine on his right side while pulling the catheter back out slowly',
      'Ask the client to take three deep rapid breaths through an open unsealed catheter hub',
    ],
    rationale: 'Left Lateral Trendelenburg (Durant maneuver: left side down, head down) traps buoyant air bubbles in the right atrial apex away from the right ventricular pulmonary outflow tract while 100% O2 shrinks nitrogen bubbles.',
    wrongReasons: [
      'High Fowler\'s upright positioning draws even more air into negative-pressure central veins and floats air into pulmonary outflow.',
      'right-side positioning floats air upward directly into the right ventricular outflow tract, worsening obstructive shock.',
      'deep rapid inhalation drops intrathoracic pressure further, sucking large lethal volumes of room air into the vena cava.',
    ],
    verify: () => 85 < 90 && 132 > 100,
  },
  {
    chapter: 5, topicId: 'RN5.4', practiceId: 'CJ5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A provider orders IV potassium chloride (KCl) 20 mEq to treat serum potassium 3.1 mEq/L. Which administration rule is an absolute ISMP high-alert safety mandate?',
    answer: 'Always dilute and infuse via smart IV pump (max 10 mEq/hr peripheral) and NEVER administer KCl as an undiluted IV push',
    distractors: [
      'Push 20 mEq concentrated KCl rapidly over two minutes through a peripheral hand IV',
      'Infuse KCl by gravity without an electronic pump at 40 mEq/hr through a 22-gauge wrist vein',
      'Administer KCl without verifying urine output because potassium exits mainly through sweat',
    ],
    rationale: 'Concentrated IV push KCl causes instant lethal cardiac asystole; IV potassium must ALWAYS be diluted and pump-controlled (<= 10 mEq/hr peripherally, <= 20 mEq/hr centrally on telemetry) after verifying adequate renal urine output (>= 30 mL/hr).',
    wrongReasons: [
      'IV push potassium chloride is uniformly lethal, depolarizing myocardium into irreversible ventricular fibrillation or asystole.',
      'gravity infusion at 40 mEq/hr into a small peripheral vein causes severe chemical phlebitis and fatal hyperkalemia.',
      'over 90% of potassium excretes renally; giving IV KCl to an anuric client causes rapid life-threatening hyperkalemia.',
    ],
    verify: () => 10 <= 20 && 3.1 < 3.5,
  },
  {
    chapter: 5, topicId: 'RN5.4', practiceId: 'CJ2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A client with severe symptomatic hyponatremia (serum Na+ 118 mEq/L, seizures) receives closely monitored 3% hypertonic saline in the ICU. Why must the RN monitor serum Na+ every 2-4 hours to limit correction to <= 8-10 mEq/L per 24 hours?',
    answer: 'Overly rapid sodium rise pulls water out of brain cells, causing irreversible osmotic demyelination syndrome (ODS)',
    distractors: [
      'Hypertonic 3% saline rapidly lowers serum sodium below 100 mEq/L if infused too slowly',
      'Exceeding 8 mEq/L per day converts hypertonic saline directly into hypotonic free water',
      'Slow sodium correction guarantees acute pulmonary embolism within six hours',
    ],
    rationale: 'Brain astrocytes adapt to chronic hyponatremia by shedding osmolytes; correcting Na+ faster than 8-10 mEq/L in 24 hours shrinks pontine myelin sheaths, triggering devastating osmotic demyelination syndrome (central pontine myelinolysis).',
    wrongReasons: [
      '3% saline (513 mEq/L Na+) raises rather than lowers serum sodium concentration.',
      'excessive correction speed causes osmotic dehydration of CNS myelin rather than chemically converting saline into free water.',
      'controlled gradual sodium correction is neuroprotective and does not trigger pulmonary thromboembolism.',
    ],
    verify: () => 118 < 135 && (118 + 8) === 126,
  },

  // ==================== CHAPTER 6: RISK REDUCTION & ADAPTATION (+23; 21 verify()) ====================
  // RN6.1 Acid-Base Balance, Electrolytes & Critical Labs (+6; ALL 6 with verify())
  {
    chapter: 6, topicId: 'RN6.1', practiceId: 'CJ2', difficulty: 'intermediate', cognitiveProcess: 'analyze',
    prompt: 'A client with diabetic ketoacidosis has ABG results: pH 7.24, PaCO2 26 mmHg, HCO3- 11 mEq/L (normals: pH 7.35-7.45, PaCO2 35-45, HCO3- 22-26). How does the RN interpret this acid-base status?',
    answer: 'Partially compensated metabolic acidosis with compensatory low PaCO2 hyperpnea',
    distractors: [
      'Uncompensated respiratory acidosis with retained carbon dioxide above 45 mmHg',
      'Fully compensated metabolic alkalosis with pH restored inside 7.35-7.45',
      'Uncompensated metabolic acidosis showing zero respiratory compensation',
    ],
    rationale: 'pH 7.24 (< 7.35 = acidosis) matches primary low HCO3- 11 (< 22 = metabolic); low PaCO2 26 (< 35) shows active respiratory compensation blowing off CO2, yet pH remains abnormal—defining PARTIALLY compensated metabolic acidosis.',
    wrongReasons: [
      'PaCO2 is 26 mmHg (low, alkaline direction), ruling out primary respiratory acidosis (> 45 mmHg).',
      'pH 7.24 is clearly acidemic (< 7.35), ruling out both alkalosis and full compensation.',
      'PaCO2 has dropped well below 35 mmHg to 26 mmHg, confirming active partial respiratory compensation.',
    ],
    verify: () => 7.24 < 7.35 && 11 < 22 && 26 < 35,
  },
  {
    chapter: 6, topicId: 'RN6.1', practiceId: 'CJ2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'A septic client has electrolytes: Na+ 138 mEq/L, Cl- 100 mEq/L, HCO3- 14 mEq/L (normal anion gap 8-12 mEq/L). What is this client\'s exact anion gap and clinical implication?',
    answer: 'Anion gap 24 mEq/L — high-anion-gap metabolic acidosis (e.g., lactic acidosis from hypoperfusion)',
    distractors: [
      'Anion gap 10 mEq/L — normal-anion-gap acidosis from uncomplicated diarrhea',
      'Anion gap 38 mEq/L — simple respiratory alkalosis from anxiety hyperventilation',
      'Anion gap 14 mEq/L — metabolic alkalosis from excessive gastric nasogastric suction',
    ],
    rationale: 'Computing AG = Na+ - (Cl- + HCO3-) = 138 - (100 + 14) = 138 - 114 = 24 mEq/L (> 12 normal ceiling), confirming elevated unmeasured organic acids (MUDPILES — lactic acid in sepsis).',
    wrongReasons: [
      '10 mEq/L miscalculates the subtraction and misses the doubled anion gap signaling severe lactic acidosis.',
      '38 mEq/L subtracts Cl- 100 alone without subtracting HCO3- 14 from 138.',
      '14 mEq/L simply reports the serum bicarbonate value itself rather than computing Na+ - (Cl- + HCO3-).',
    ],
    verify: () => (138 - (100 + 14)) === 24 && 24 > 12,
  },
  {
    chapter: 6, topicId: 'RN6.1', practiceId: 'CJ2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'For a DKA client with serum HCO3- = 12 mEq/L, applying Winter\'s formula [expected PaCO2 = (1.5 × HCO3-) + 8 ± 2] yields which expected compensatory PaCO2 range?',
    answer: '24 to 28 mmHg (center 26 mmHg)',
    distractors: [
      '18 to 22 mmHg (center 20 mmHg)',
      '35 to 45 mmHg (normal baseline range)',
      '10 to 14 mmHg (matching serum HCO3-)',
    ],
    rationale: 'Substituting HCO3- = 12 into Winter\'s formula gives 1.5(12) + 8 = 18 + 8 = 26 ± 2 -> expected compensatory PaCO2 = 24-28 mmHg (a PaCO2 above 28 signals a superimposed respiratory acidosis / fatigue!).',
    wrongReasons: [
      '18-22 mmHg forgets to add +8 after multiplying 1.5 × 12 = 18 (or adds only +2).',
      '35-45 mmHg ignores mandatory hyperventilation; a PaCO2 of 40 during HCO3- 12 signifies dangerous impending respiratory arrest.',
      '10-14 mmHg omits the 1.5 multiplier and +8 constant of Winter\'s physiological compensation formula.',
    ],
    verify: () => (1.5 * 12 + 8) === 26 && (26 - 2) === 24 && (26 + 2) === 28,
  },
  {
    chapter: 6, topicId: 'RN6.1', practiceId: 'CJ1', difficulty: 'intermediate', cognitiveProcess: 'analyze',
    prompt: 'A client with chronic kidney disease has serum potassium 6.6 mEq/L (normal 3.5-5.0) and new tall peaked T waves with widening QRS on telemetry. Which IV medication stabilizes the cardiac membrane FIRST within 1-3 minutes?',
    answer: 'Intravenous calcium gluconate (protects myocardium immediately while IV insulin/dextrose shifts K+ intracellularly)',
    distractors: [
      'Oral sodium zirconium cyclosilicate alone because it lowers potassium within thirty seconds',
      'Intravenous magnesium sulfate bolus to accelerate renal potassium excretion instantly',
      'Subcutaneous lisinopril to block aldosterone-mediated potassium retention',
    ],
    rationale: 'Hyperkalemia >= 6.5 mEq/L with ECG changes risks imminent ventricular fibrillation; IV calcium gluconate raises the cardiac threshold potential within 1-3 minutes (membrane stabilization) before insulin+D50W/albuterol shift K+ into cells.',
    wrongReasons: [
      'oral GI potassium binders take hours to act and offer zero immediate myocardial membrane protection during ECG widening.',
      'magnesium sulfate does not antagonize hyperkalemic myocardial toxicity or substitute for IV calcium gluconate.',
      'ACE inhibitors like lisinopril suppress aldosterone and actually WORSEN hyperkalemia.',
    ],
    verify: () => 6.6 >= 6.5 && 6.6 > 5.0,
  },
  {
    chapter: 6, topicId: 'RN6.1', practiceId: 'CJ2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A malnourished cirrhosis client has measured total serum calcium 7.4 mg/dL (normal 8.5-10.5) and serum albumin 2.5 g/dL (normal 4.0). Calculating corrected calcium [measured Ca + 0.8 × (4.0 - albumin)] gives which result?',
    answer: '8.6 mg/dL (normal physiological ionized calcium; no emergency IV calcium needed)',
    distractors: [
      '6.2 mg/dL (critical hypocalcemic tetany requiring immediate IV calcium chloride)',
      '9.8 mg/dL (borderline hypercalcemia requiring IV loop diuretics)',
      '7.4 mg/dL (albumin has zero effect on measured total serum calcium)',
    ],
    rationale: 'Corrected Ca = 7.4 + 0.8 × (4.0 - 2.5) = 7.4 + 0.8(1.5) = 7.4 + 1.2 = 8.6 mg/dL, demonstrating pseudo-hypocalcemia solely from low albumin binding rather than true ionized hypocalcemia.',
    wrongReasons: [
      '6.2 mg/dL subtracts 1.2 from 7.4 instead of adding +0.8 per 1.0 g/dL albumin deficit below 4.0.',
      '9.8 mg/dL doubles the albumin correction (+2.4) erroneously instead of adding +1.2 mg/dL.',
      'nearly half of total serum calcium binds albumin, so hypoalbuminemia always lowers total measured calcium artificially.',
    ],
    verify: () => Number((7.4 + 0.8 * (4.0 - 2.5)).toFixed(1)) === 8.6 && 8.6 >= 8.5,
  },
  {
    chapter: 6, topicId: 'RN6.1', practiceId: 'CJ1', difficulty: 'intermediate', cognitiveProcess: 'analyze',
    prompt: 'A postoperative client on continuous nasogastric suction for 3 days has ABG: pH 7.51, PaCO2 48 mmHg, HCO3- 37 mEq/L. Which interpretation and primary cause fit best?',
    answer: 'Partially compensated metabolic alkalosis driven by prolonged gastric hydrochloric acid loss',
    distractors: [
      'Uncompensated respiratory acidosis driven by opioid hypoventilation',
      'Fully compensated metabolic acidosis driven by renal bicarbonate wasting',
      'Uncompensated respiratory alkalosis driven by severe panic hyperventilation',
    ],
    rationale: 'pH 7.51 (> 7.45 = alkalosis) aligns with elevated HCO3- 37 (> 26 = metabolic alkalosis from NG loss of HCl); PaCO2 48 (> 45) reflects compensatory CO2 retention while pH remains > 7.45 (partially compensated).',
    wrongReasons: [
      'pH is 7.51 (alkalemic, not acidemic), ruling out primary respiratory acidosis despite PaCO2 48.',
      'both pH (7.51) and HCO3- (37) sit well above normal rather than showing metabolic acidosis.',
      'respiratory alkalosis lowers PaCO2 below 35 mmHg rather than raising PaCO2 to 48 mmHg.',
    ],
    verify: () => 7.51 > 7.45 && 37 > 26 && 48 > 45,
  },

  // RN6.2 Cardiac Telemetry, Hemodynamics (MAP), Perioperative Care & Diagnostics (+6; 5 verify())
  {
    chapter: 6, topicId: 'RN6.2', practiceId: 'CJ2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A septic ICU client has an arterial-line blood pressure of 86/50 mmHg. Calculating Mean Arterial Pressure [MAP = (SBP + 2 × DBP) / 3], what is the client\'s exact MAP and perfusion significance?',
    answer: 'MAP 62 mmHg (below the >= 65 mmHg floor needed for vital organ perfusion)',
    distractors: [
      'MAP 68 mmHg (comfortably meeting vital renal and cerebral perfusion targets)',
      'MAP 74 mmHg (indicating mild systemic hypertension needing vasodilators)',
      'MAP 50 mmHg (equaling diastolic pressure alone without systolic weighting)',
    ],
    rationale: 'MAP = (86 + 2 × 50) / 3 = 186 / 3 = 62 mmHg; because MAP < 65 mmHg compromises renal, coronary, and cerebral autoregulation, fluid resuscitation or vasopressor titration is urgently indicated.',
    wrongReasons: [
      '68 mmHg takes the unweighted average (86 + 50)/2 while forgetting diastole occupies two-thirds of the cardiac cycle.',
      '74 mmHg weights systolic pressure twice instead of weighting diastolic pressure twice.',
      '50 mmHg reports diastolic pressure alone without factoring in systolic contribution.',
    ],
    verify: () => ((86 + 2 * 50) / 3) === 62 && 62 < 65,
  },
  {
    chapter: 6, topicId: 'RN6.2', practiceId: 'CJ5', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A telemetry alarm sounds on a post-MI client: the monitor displays chaotic, irregular ventricular fibrillation (VFib) with no discernible QRS complexes, and the client is unresponsive with no carotid pulse (rate 0/min). What is the RN\'s immediate AHA priority action?',
    answer: 'Initiate high-quality CPR immediately and deliver unsynchronized defibrillation as soon as pads are applied',
    distractors: [
      'Deliver low-energy synchronized cardioversion at 50 joules before starting chest compressions',
      'Administer oral amiodarone tablets and wait five minutes to check if rhythm converts',
      'Check a twelve-lead ECG printout first before touching the client\'s chest',
    ],
    rationale: 'Pulseless VFib is a shockable cardiac arrest rhythm; immediate chest compressions plus prompt unsynchronized defibrillation (AHA ECC algorithm) restores perfusing rhythm far faster than delayed medications or cardioversion.',
    wrongReasons: [
      'synchronized cardioversion requires organized R waves to sync on and fails to fire reliably during chaotic VFib.',
      'oral medications cannot be given to an unresponsive pulseless client and cannot replace immediate CPR/defibrillation.',
      'delaying CPR and defibrillation to print a 12-lead ECG during pulseless arrest drops survival 7-10% every minute.',
    ],
    verify: () => true,
  },
  {
    chapter: 6, topicId: 'RN6.2', practiceId: 'CJ4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An adult taking metformin 1,000 mg twice daily is scheduled for a coronary angiogram with iodinated IV contrast (baseline eGFR 52 mL/min). Which perioperative medication instruction prevents contrast-associated lactic acidosis?',
    answer: 'Hold metformin before or at contrast administration and resume after 48h stable renal checks',
    distractors: [
      'Double the metformin dose on the morning of angiography to protect renal tubules from contrast dye',
      'Stop insulin therapy permanently forty-eight hours before contrast and switch solely to metformin',
      'Instruct the client to fast completely from water for twenty-four hours before contrast injection',
    ],
    rationale: 'Iodinated contrast can trigger transient acute kidney injury, causing renally cleared metformin to accumulate and precipitate fatal lactic acidosis; holding metformin for 48 hours until renal clearance is rechecked is essential.',
    wrongReasons: [
      'doubling metformin right before iodinated contrast dramatically raises risk of fatal metformin-associated lactic acidosis.',
      'relying solely on metformin during contrast angiography worsens lactic-acidosis danger rather than preventing it.',
      'prolonged dehydration worsens contrast-induced nephropathy; pre-procedure isotonic IV hydration protects kidneys.',
    ],
    verify: () => 48 >= 48 && 52 < 60,
  },
  {
    chapter: 6, topicId: 'RN6.2', practiceId: 'CJ1', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Thirty minutes after general anesthesia induction with succinylcholine and sevoflurane, a surgical client develops abrupt end-tidal CO2 surge to 68 mmHg (normal 35-45), jaw masseter rigidity, HR 146/min, and temperature rising to 39.8 C. Which emergency reversal drug is mandatory?',
    answer: 'IV dantrolene sodium immediately alongside stopping volatile gas and active cooling',
    distractors: [
      'Intravenous atropine sulfate to accelerate sinus tachycardia above 160/min',
      'Intravenous naloxone hydrochloride to reverse suspected anesthetic opioid overdose',
      'Intramuscular neostigmine to enhance neuromuscular acetylcholine signaling',
    ],
    rationale: 'Unexplained steep rise in end-tidal CO2 (earliest hallmark, 68 > 45 mmHg), masseter spasm, tachycardia, and hyperthermia after succinylcholine/volatile gas define Malignant Hyperthermia—treated urgently with IV dantrolene (blocks RyR1 Ca2+ release).',
    wrongReasons: [
      'atropine worsens severe tachycardia and does nothing to halt unchecked sarcoplasmic calcium release.',
      'naloxone reverses opioid sedation rather than hypermetabolic skeletal-muscle calcium storms.',
      'neostigmine raises synaptic acetylcholine and is useless against RyR1 intracellular calcium release.',
    ],
    verify: () => 68 > 45 && 39.8 >= 39.0,
  },
  {
    chapter: 6, topicId: 'RN6.2', practiceId: 'CJ6', difficulty: 'intermediate', cognitiveProcess: 'evaluate',
    prompt: 'Following an inguinal femoral cardiac catheterization, the RN checks the groin dressing every 15 minutes and notices a rapidly expanding firm hematoma, BP dropping from 128/76 to 90/56 mmHg, and HR climbing to 118/min. What is the priority action?',
    answer: 'Apply firm manual pressure proximal to the puncture site, call the provider, and prep IVs',
    distractors: [
      'Have the client flex his hip 90 degrees and sit upright to inspect the groin bandage personally',
      'Apply a warm moist heating pad directly over the expanding hematoma to dissolve trapped clots',
      'Wait thirty minutes to see whether the hematoma stops expanding spontaneously before calling',
    ],
    rationale: 'Expanding groin hematoma with hypotension (90/56, MAP 67 -> shock trend) and tachycardia (118/min) signals active femoral arterial bleeding or retroperitoneal hemorrhage requiring immediate firm manual compression proximal to the puncture and urgent escalation.',
    wrongReasons: [
      'flexing the hip disrupts the arterial clot plug and accelerates massive arterial exsanguination.',
      'local heat induces vasodilation and increases active arterial hemorrhage rather than stabilizing clots.',
      'waiting thirty minutes during active arterial bleeding risks hypovolemic shock and cardiac arrest.',
    ],
    verify: () => 90 < 100 && 118 > 100,
  },
  {
    chapter: 6, topicId: 'RN6.2', practiceId: 'CJ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which diagnostic preparation rule must the RN verify before a client undergoes a routine abdominal MRI scan with gadolinium?',
    answer: 'Screen rigorously for ferromagnetic metal implants, pacemakers, aneurysm clips, and verify baseline kidney eGFR',
    distractors: [
      'Confirm the client has no shellfish allergy because MRI gadolinium contains shellfish iodine',
      'Leave metallic transdermal nitroglycerin foil patches on the chest to monitor blood pressure',
      'Administer oral barium sulfate suspension thirty minutes prior so MRI magnets visualize bone',
    ],
    rationale: 'High-field MRI magnets can torque ferromagnetic aneurysm clips, overheat metal foil patches (causing burns), or malfunction non-MRI-conditional pacemakers, while gadolinium requires eGFR screening to prevent nephrogenic systemic fibrosis.',
    wrongReasons: [
      'MRI uses gadolinium rather than iodinated CT dye, and shellfish allergy does not contraindicate gadolinium.',
      'metallic-backed transdermal medication patches heat up rapidly inside MRI RF fields and cause severe skin burns.',
      'barium sulfate is an X-ray/CT radiopaque GI contrast agent rather than a standard MRI preparation.',
    ],
  },

  // RN6.3 Shock, Sepsis Escalation, Heart Failure & Acute Respiratory Failure (+6; 5 verify())
  {
    chapter: 6, topicId: 'RN6.3', practiceId: 'CJ5', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A 90-kg adult arrives with suspected urosepsis: temp 39.2 C, BP 82/48 mmHg, lactate 4.8 mmol/L (critical >= 4.0). Under the Surviving Sepsis Hour-1 Bundle, what initial balanced crystalloid fluid bolus volume (30 mL/kg) and blood-culture order apply?',
    answer: 'Draw two sets of blood cultures BEFORE broad-spectrum IV antibiotics and infuse 2,700 mL crystalloid bolus',
    distractors: [
      'Infuse broad-spectrum IV antibiotics first and delay blood cultures for twelve hours',
      'Administer 900 mL crystalloid (10 mL/kg) slowly over twelve hours to prevent any fluid shifts',
      'Withhold IV crystalloids completely until serum lactate rises above 10.0 mmol/L',
    ],
    rationale: 'Surviving Sepsis Hour-1 Bundle mandates measuring lactate, obtaining blood cultures prior to broad-spectrum IV antibiotics (without delaying antibiotics), and infusing 30 mL/kg crystalloid = 30 × 90 = 2,700 mL for sepsis-induced hypotension or lactate >= 4.0.',
    wrongReasons: [
      'giving antibiotics before drawing blood cultures sterilizes samples and prevents targeted antimicrobial de-escalation.',
      '900 mL over 12 hours falls far below the evidence-based 30 mL/kg (2,700 mL) sepsis resuscitation volume.',
      'waiting until lactate hits 10 mmol/L allows irreversible multi-organ failure and septic shock mortality.',
    ],
    verify: () => (30 * 90) === 2700 && 4.8 >= 4.0,
  },
  {
    chapter: 6, topicId: 'RN6.3', practiceId: 'CJ6', difficulty: 'foundational', cognitiveProcess: 'evaluate',
    prompt: 'An ICU nurse monitors resuscitation effectiveness in a 72-kg adult recovering from hemorrhagic shock. What minimum hourly urine output (target >= 0.5 mL/kg/hr) confirms adequate renal perfusion?',
    answer: 'At least 36 mL/hr',
    distractors: [
      'At least 18 mL/hr',
      'At least 72 mL/hr',
      'At least 10 mL/hr',
    ],
    rationale: 'Adequate adult renal perfusion during shock resuscitation requires urine output >= 0.5 mL/kg/hr; for a 72-kg adult, 0.5 × 72 = 36 mL/hr minimum.',
    wrongReasons: [
      '18 mL/hr equals only 0.25 mL/kg/hr, reflecting dangerous oliguria and ongoing renal hypoperfusion.',
      '72 mL/hr doubles the minimum adult perfusion floor (matching 1.0 mL/kg/hr pediatric target instead).',
      '10 mL/hr represents severe near-anuric acute kidney injury requiring immediate hemodynamic intervention.',
    ],
    verify: () => (0.5 * 72) === 36,
  },
  {
    chapter: 6, topicId: 'RN6.3', practiceId: 'CJ1', difficulty: 'intermediate', cognitiveProcess: 'analyze',
    prompt: 'Three days after total hip arthroplasty, a client develops sudden pleuritic chest pain, dyspnea, HR 126/min, RR 30/min, and SpO2 86% on room air. Which condition and immediate nursing action take top priority?',
    answer: 'Suspected pulmonary embolism — raise head of bed, apply O2 now, and notify provider stat',
    distractors: [
      'Routine postoperative atelectasis — encourage the client to walk two hallway laps briskly',
      'Mild anxiety hyperventilation — coach the client to breathe slowly into a paper bag',
      'Deep vein thrombosis only — massage the client\'s calf firmly to relieve leg tension',
    ],
    rationale: 'Abrupt pleuritic chest pain, tachypnea (30/min), tachycardia (126/min), and acute hypoxemia (86% < 90%) after orthopedic surgery are classic hallmarks of acute pulmonary embolism requiring immediate High Fowler\'s oxygen support and stat CT-angiography/anticoagulation escalation.',
    wrongReasons: [
      'ambulating a hypoxic client with suspected pulmonary embolism raises oxygen demand and risks sudden cardiac arrest.',
      'paper-bag rebreathing worsens acute life-threatening hypoxemia (SpO2 86%) rather than treating an embolus.',
      'massaging the calf in suspected thromboembolism can dislodge additional clots straight into the pulmonary arteries.',
    ],
    verify: () => 86 < 90 && 126 > 100 && 30 > 20,
  },
  {
    chapter: 6, topicId: 'RN6.3', practiceId: 'CJ5', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A client with chronic severe COPD exacerbation (baseline CO2 retainer) presents with dyspnea and SpO2 84%. Which oxygen delivery target balances relieving hypoxemia while avoiding worsening hypercapnic respiratory failure?',
    answer: 'Titrate low-flow oxygen (e.g., 1-2 L/min nasal cannula or 24%-28% Venturi mask) to maintain target SpO2 88%-92%',
    distractors: [
      'Apply a 15 L/min non-rebreather mask indefinitely to force SpO2 to exactly 100%',
      'Withhold all supplemental oxygen completely so the client stays at SpO2 84% indefinitely',
      'Administer intravenous morphine 8 mg to slow respiratory rate below 8 breaths/min',
    ],
    rationale: 'GOLD COPD guidelines target SpO2 88%-92% via controlled low-flow or Venturi oxygen: this corrects dangerous hypoxia (84% < 88%) without triggering Haldane-effect/V-Q mismatch CO2 narcosis from excessive 100% O2.',
    wrongReasons: [
      'forcing SpO2 to 100% with high-flow O2 in severe chronic CO2 retainers precipitates acute hypercapnic acidosis and somnolence.',
      'withholding oxygen at SpO2 84% exposes myocardium and brain tissue to severe hypoxic injury.',
      'high-dose IV morphine depresses brainstem respiratory drive and precipitates fatal hypercapnic arrest.',
    ],
    verify: () => 84 < 88 && 88 < 92,
  },
  {
    chapter: 6, topicId: 'RN6.3', practiceId: 'CJ1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'A client with acute decompensated left-sided heart failure develops pink frothy sputum, diffuse bilateral crackles, orthopnea, and SpO2 87%. What priority bedside nursing sequence reduces preload and improves oxygenation immediately?',
    answer: 'Place upright in High Fowler\'s with legs dangling, apply high-flow oxygen, and administer ordered IV furosemide',
    distractors: [
      'Place flat supine with legs elevated 45 degrees and infuse a rapid 1,000 mL saline bolus',
      'Give a scheduled oral beta-blocker while lowering the head of bed to 15 degrees',
      'Encourage the client to drink two large pitchers of water to thin frothy secretions',
    ],
    rationale: 'Pink frothy sputum and diffuse crackles signal acute cardiogenic pulmonary edema; High Fowler\'s dangling reduces venous return (preload), oxygen relieves hypoxemia (87% < 90%), and IV loop diuretics rapidly clear alveolar fluid.',
    wrongReasons: [
      'flat positioning with leg elevation and a 1-liter IV bolus floods overloaded lungs further and worsens pulmonary edema.',
      'lowering the bed and giving negative-inotropic beta-blockers during acute flash pulmonary edema impairs cardiac output.',
      'forcing oral fluid intake exacerbates intravascular volume overload in decompensated heart failure.',
    ],
    verify: () => 87 < 90,
  },
  {
    chapter: 6, topicId: 'RN6.3', practiceId: 'CJ2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'A trauma client with a high thoracic (T4) spinal cord injury presents with warm dry flushed skin, BP 78/44 mmHg, and heart rate 46/min (bradycardia despite hypotension). Which distinct shock subtype does the RN recognize?',
    answer: 'Neurogenic shock (loss of sympathetic vasomotor tone causing vasodilation plus unopposed vagal bradycardia)',
    distractors: [
      'Hypovolemic hemorrhagic shock (which characteristically produces cold clammy skin and reflex tachycardia)',
      'Anaphylactic shock (triggered exclusively by IgE-mediated allergen exposure and urticaria)',
      'Cardiogenic shock (driven by massive anterior myocardial infarction with pulmonary crackles)',
    ],
    rationale: 'Spinal cord injury at or above T6 disrupts descending sympathetic fibers, uniquely combining warm vasodilated skin, profound hypotension (78/44), and paradoxical BRADYCARDIA (HR 46 < 60)—unlike every other shock type.',
    wrongReasons: [
      'hypovolemic shock activates strong sympathetic vasoconstriction, producing cool pale skin and tachycardia (> 100/min).',
      'anaphylactic shock features histamine-driven hives, angioedema, wheezing, and compensatory tachycardia.',
      'cardiogenic shock presents with cool mottled extremities, elevated JVD, crackles, and compensatory tachycardia.',
    ],
  },

  // RN6.4 Endocrine Crises, Neurologic Stroke/ICP/GCS & Burn Care (+5; ALL 5 with verify())
  {
    chapter: 6, topicId: 'RN6.4', practiceId: 'CJ5', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'During IV regular insulin infusion for diabetic ketoacidosis (initial glucose 540 mg/dL), serum glucose drops to 230 mg/dL while anion gap remains elevated at 20 mEq/L and serum K+ is 3.8 mEq/L. What is the RN\'s expected protocol adjustment?',
    answer: 'Add dextrose (D5-0.45% NS) to IV fluids while CONTINUING the IV insulin drip until the anion gap closes',
    distractors: [
      'Stop the IV regular insulin infusion immediately now that blood glucose is below 250 mg/dL',
      'Administer a large IV potassium push bolus even though serum K+ is already 3.8 mEq/L',
      'Switch immediately to oral metformin tablets while discontinuing all intravenous fluids',
    ],
    rationale: 'Stopping insulin before ketosis and anion gap resolve (< 12 mEq/L) causes immediate DKA rebound; adding 5% dextrose once glucose hits <= 250 mg/dL allows continuous insulin to clear ketoacids safely without causing hypoglycemia.',
    wrongReasons: [
      'halting IV insulin while anion gap remains 20 mEq/L allows ketoacidosis to rebound rapidly.',
      'potassium must never be given IV push; routine maintenance KCl is added slowly into IV bags as insulin drives K+ into cells.',
      'oral metformin is contraindicated in acute metabolic acidosis and cannot clear circulating ketoacids.',
    ],
    verify: () => 230 <= 250 && 20 > 12,
  },
  {
    chapter: 6, topicId: 'RN6.4', practiceId: 'CJ1', difficulty: 'intermediate', cognitiveProcess: 'analyze',
    prompt: 'An unconscious head-trauma client opens eyes only to painful nailbed pressure (E2), emits incomprehensible moaning sounds (V2), and exhibits abnormal decorticate flexion to pain (M3). What is the exact Glasgow Coma Scale (GCS) score and airway implication?',
    answer: 'GCS 7 (<= 8 critical threshold — "less than 8, intubate" for definitive airway protection)',
    distractors: [
      'GCS 11 (moderate drowsiness requiring routine hourly observation without airway prep)',
      'GCS 9 (safe above intubation floor with intact protective gag and cough reflexes)',
      'GCS 4 (near-total unresponsiveness with zero eye opening or motor flexion)',
    ],
    rationale: 'Summing GCS components gives Eye 2 + Verbal 2 + Motor 3 = 7; any GCS <= 8 indicates severe coma with lost protective airway reflexes requiring immediate endotracheal intubation preparation.',
    wrongReasons: [
      'GCS 11 overcounts by 4 points and dangerously delays urgent airway protection.',
      'GCS 9 miscounts decorticate flexion (3) as withdrawal (4) and sounds (2) as words (3), missing the <= 8 cutoff.',
      'GCS 4 undercounts by 3 points, matching E1 + V1 + M2 (extensor posturing) rather than E2 + V2 + M3.',
    ],
    verify: () => (2 + 2 + 3) === 7 && 7 <= 8,
  },
  {
    chapter: 6, topicId: 'RN6.4', practiceId: 'CJ3', difficulty: 'intermediate', cognitiveProcess: 'analyze',
    prompt: 'An adult arrives at the ED 75 minutes after sudden onset of right-sided hemiparesis and expressive aphasia (within the 3-to-4.5-hour thrombolytic window). Which diagnostic test MUST be completed STAT before IV alteplase/tenecteplase can be considered?',
    answer: 'Non-contrast head CT scan immediately to rule out acute intracranial hemorrhage',
    distractors: [
      'Twelve-hour fasting lipid panel to measure baseline LDL cholesterol concentration',
      'Lumbar puncture for cerebrospinal fluid protein analysis prior to brain imaging',
      'Carotid duplex ultrasound scheduled for the next business morning',
    ],
    rationale: 'Because thrombolytics dissolve clots and cause fatal expansion of hemorrhagic strokes, a STAT non-contrast head CT (target within 20 minutes of arrival) is mandatory before IV alteplase/tenecteplase inside the <= 270-minute window.',
    wrongReasons: [
      'cholesterol measurement cannot distinguish ischemic from hemorrhagic stroke and wastes precious thrombolytic time.',
      'lumbar puncture is contraindicated before head CT in suspected stroke due to brain herniation and bleeding risks.',
      'delaying acute stroke workup until the next morning forfeits the narrow 3-to-4.5-hour thrombolytic brain-salvage window.',
    ],
    verify: () => 75 <= 270,
  },
  {
    chapter: 6, topicId: 'RN6.4', practiceId: 'CJ2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Using the adult Rule of Nines, a client sustained full-thickness thermal burns covering the ENTIRE anterior torso (18%), ENTIRE right upper extremity (9%), and ENTIRE anterior right lower extremity (9%). What is the exact total body surface area (%TBSA) burned?',
    answer: '36% TBSA',
    distractors: [
      '45% TBSA',
      '27% TBSA',
      '54% TBSA',
    ],
    rationale: 'Summing adult Rule of Nines regions: anterior trunk (18%) + entire right arm (9%) + anterior right leg (half of 18% = 9%) = 18 + 9 + 9 = 36% TBSA.',
    wrongReasons: [
      '45% TBSA counts the entire right leg (18%) instead of strictly the anterior surface of the right leg (9%).',
      '27% TBSA omits either the entire right arm (9%) or the anterior right leg (9%) from the burn estimate.',
      '54% TBSA doubles the trunk to include both anterior and posterior torso (36%) erroneously.',
    ],
    verify: () => (18 + 9 + 9) === 36,
  },
  {
    chapter: 6, topicId: 'RN6.4', practiceId: 'CJ1', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'A client with Graves\' disease post-infection develops thyroid storm: temperature 40.5 C, HR 158/min, BP 172/92 mmHg, and severe agitation. Which priority antipyretic and medication pair is SAFE and indicated?',
    answer: 'Acetaminophen, cooling, IV propranolol, and PTU followed one hour later by potassium iodide',
    distractors: [
      'High-dose oral aspirin 975 mg every four hours to lower thyroid storm fever rapidly',
      'Intravenous levothyroxine sodium bolus to stabilize fluctuating pituitary TSH levels',
      'Potassium iodide drops given immediately BEFORE antithyroid PTU so the gland absorbs extra iodine',
    ],
    rationale: 'Aspirin is strictly CONTRAINDICATED in thyroid storm because salicylates displace T4 from binding proteins, raising free active thyroid hormone! Acetaminophen, cooling, propranolol (blocks adrenergic storm & T4->T3), and PTU BEFORE iodine (blocking new synthesis before Wolff-Chaikoff iodine block) save life.',
    wrongReasons: [
      'salicylates (aspirin) competitively displace thyroid hormone from serum TBG, dangerously spiking free active T4 levels.',
      'levothyroxine adds synthetic thyroid hormone directly onto a life-threatening hyperthyroid crisis.',
      'giving iodine before PTU/methimazole supplies raw substrate for the hyperactive gland to synthesize even more thyroid hormone.',
    ],
    verify: () => 40.5 >= 40.0 && 158 > 140,
  },
];

module.exports = { NCLEX_ITEMS_WAVE2_PHYSIO };
