'use strict';

// Native Learning Library Chapters (4 chapters x 5 sections = 20 sections, 20 inline KCs)
// and 4 text-accessible pharmacy workflow diagrams for PTCB PTCE (ptcb-ptce-foundation-pilot).

const { unitReferences } = require('./ptcb_ptce_blueprint.cjs');

const PTCE_CHAPTER_SPECS = [
  {
    unit: 1,
    summary: 'Covers PTCB PTCE Domain 1 (Medications — 40%): Top-200 brand/generic equivalents and stems, cardiovascular/endocrine/CNS classes, anti-infective/respiratory/GI/pain therapies, NTI drugs and boxed warnings, and dosage forms, storage, reconstitution, and LASA safeguards.',
    objective: 'Map Top-200 medications to mechanisms, indications, safety alerts, storage temperatures, and interaction risks accurately.',
    sections: [
      {
        heading: '1.1 Top-200 Brand/Generic Equivalents & Pharmacologic Drug Stems',
        keyTerms: ['Generic vs. Brand Naming', '-pril (ACE Inhibitors)', '-sartan (ARBs)', '-statin (HMG-CoA Reductase)', '-olol (Beta-Blockers)', '-prazole (PPIs)'],
        content: 'Recognizing pharmacologic stems lets pharmacy technicians classify hundreds of Top-200 medications rapidly at order entry and pick-station verification. Common suffixes map directly to mechanism and therapeutic class: -pril denotes ACE inhibitors (lisinopril/Zestril), -sartan denotes angiotensin II receptor blockers (losartan/Cozaar), -statin denotes HMG-CoA reductase inhibitors (atorvastatin/Lipitor, rosuvastatin/Crestor), -olol denotes beta-blockers (metoprolol/Lopressor, Toprol-XL), -prazole denotes proton pump inhibitors (omeprazole/Prilosec), and -dipine denotes dihydropyridine calcium channel blockers (amlodipine/Norvasc). Knowing exact brand-to-generic pairings catches selection errors before pharmacist verification.',
        examples: [
          'Matching Eliquis -> apixaban (Factor Xa anticoagulant) and Xarelto -> rivaroxaban prevents therapeutic duplication on a discharge profile.',
          'Recognizing -tidine (famotidine/Pepcid, H2 blocker) vs. -prazole (pantoprazole/Protonix, PPI) confirms distinct acid-suppression classes.',
        ],
        nonExamples: [
          'Assuming all drugs ending in -ine share one therapeutic class—sertraline (SSRI), cetirizine (antihistamine), and amlodipine (CCB) are completely unrelated.',
          'Substituting metoprolol tartrate (IR, BID) for metoprolol succinate (ER, QD) without prescriber approval alters dosing kinetics.',
        ],
        misconception: 'Believing generic drugs have weaker active ingredients than brand-name products—FDA AB-rated generics contain the identical active ingredient, strength, dosage form, and route of administration with proven bioequivalence.',
        dataRows: [
          ['-pril / -sartan', 'ACE inhibitors (lisinopril) & ARBs (losartan) for hypertension/HF', 'Confusing dry cough side effect (ACEI) with ARB tolerability'],
          ['-statin / -dipine', 'Lipid lowering (atorvastatin) & CCB vasodilation (amlodipine)', 'Mixing up Lipitor (atorvastatin) with Zocor (simvastatin)'],
          ['-prazole / -tidine', 'PPIs (omeprazole) vs. H2 antagonists (famotidine)', 'Confusing Prilosec (omeprazole) with Prozac (fluoxetine)'],
        ],
        retrieval: [
          'Which therapeutic classes correspond to -pril, -sartan, -olol, -statin, and -prazole?',
          'Why can a technician never swap metoprolol tartrate and metoprolol succinate interchangeably?',
        ],
        transfer: 'Master drug stems first, then anchor high-volume non-stem brand/generics (Eliquis=apixaban, Jardiance=empagliflozin, Januvia=sitagliptin, Ozempic=semaglutide)!',
        check: {
          prompt: 'A technician processes an e-prescription for Eliquis 5 mg twice daily. Which generic name and therapeutic class match this medication?',
          choices: [
            'Apixaban, a Factor Xa anticoagulant',
            'Atorvastatin, an HMG-CoA reductase inhibitor for hyperlipidemia',
            'Amlodipine, a dihydropyridine calcium channel blocker for hypertension',
            'Alprazolam, a Schedule IV benzodiazepine prescribed for acute panic',
          ],
          answerIndex: 0,
          rationale: 'Eliquis is the brand name for apixaban, a direct Factor Xa inhibitor (DOAC) used to prevent stroke in nonvalvular atrial fibrillation and treat DVT/PE.',
        },
      },
      {
        heading: '1.2 Cardiovascular, Endocrine & CNS Therapeutic Classes',
        keyTerms: ['Loop vs. Thiazide Diuretics', 'Anticoagulants vs. Antiplatelets', 'GLP-1 & SGLT2 Agents', 'Levothyroxine Administration', 'SSRIs vs. SNRIs', 'Benzodiazepines'],
        content: 'Cardiovascular, endocrine, and central nervous system prescriptions account for the largest volume of chronic outpatient refills. Loop diuretics (furosemide/Lasix) and thiazides (hydrochlorothiazide) lower fluid volume and potassium, whereas spironolactone spares potassium. Anticoagulants (warfarin, apixaban, enoxaparin) target clotting factors, whereas antiplatelets (clopidogrel/Plavix, aspirin) inhibit platelet aggregation. Endocrine cornerstones include metformin (first-line Type 2 diabetes), SGLT2 inhibitors (-flozin, empagliflozin/Jardiance), GLP-1 agonists (-glutide, semaglutide), and levothyroxine (Synthroid—taken on an empty stomach 30–60 minutes before breakfast). CNS agents span SSRIs (sertraline, escitalopram), SNRIs (duloxetine, venlafaxine), anticonvulsants (gabapentin, levetiracetam), and Schedule IV benzodiazepines (alprazolam, lorazepam).',
        examples: [
          'Flagging concurrent potassium supplements with lisinopril + spironolactone alerts the pharmacist to hyperkalemia risk.',
          'Reminding patients (via pharmacist counseling) that levothyroxine absorption drops sharply if taken alongside calcium or iron supplements.',
        ],
        nonExamples: [
          'Treating clopidogrel (antiplatelet) as an interchangeable therapeutic substitute for apixaban (anticoagulant).',
          'Dispensing Lantus (insulin glargine, long-acting basal) when a prescription calls for Humalog (insulin lispro, rapid-acting mealtime).',
        ],
        misconception: 'Assuming all insulins act at the same speed—mixing up rapid-acting mealtime insulin (lispro/aspart) with long-acting basal insulin (glargine/degludec) is an ISMP high-alert error that can cause fatal hypoglycemia.',
        dataRows: [
          ['Furosemide vs. Spironolactone', 'Loop wastes K+; Spironolactone spares K+', 'Assuming all diuretics cause hypokalemia'],
          ['Levothyroxine (Synthroid)', 'Empty stomach 30-60 min AM; separate from Ca/Fe/antacids', 'Dispensing varying strengths without double-checking mcg'],
          ['Insulin Lispro vs. Glargine', 'Lispro = rapid mealtime; Glargine = basal 24-hour', 'Confusing Humalog and Lantus pens during fill'],
        ],
        retrieval: [
          'How do loop/thiazide diuretics differ from spironolactone regarding serum potassium?',
          'Why must levothyroxine be separated from calcium, iron, and antacids?',
        ],
        transfer: 'Always verify insulin onset class (rapid vs. long-acting), anticoagulant vs. antiplatelet mechanism, and microgram strength on levothyroxine!',
        check: {
          prompt: 'Which diabetes medication class works by blocking renal glucose reabsorption in the proximal tubule, causing glucosuria and sharing the -flozin suffix?',
          choices: [
            'SGLT2 inhibitors (empagliflozin)',
            'Biguanides such as metformin that lower hepatic gluconeogenesis',
            'Sulfonylureas such as glipizide that stimulate pancreatic insulin release',
            'Long-acting basal insulins such as insulin glargine injected subcutaneously',
          ],
          answerIndex: 0,
          rationale: 'SGLT2 inhibitors (empagliflozin/Jardiance, dapagliflozin/Farxiga, canagliflozin/Invokana) inhibit sodium-glucose cotransporter 2 in the kidney to excrete excess glucose in urine.',
        },
      },
      {
        heading: '1.3 Anti-Infectives, Respiratory, GI & Pain Pharmacology',
        keyTerms: ['Beta-Lactam Cross-Allergy', 'Fluoroquinolones & Tetracyclines', 'Rescue vs. Controller Inhalers', 'NSAIDs vs. Acetaminophen', 'Opioid Analgesics', 'Antiemetics & Laxatives'],
        content: 'Anti-infective therapy requires strict attention to allergies, chelating interactions, and duration completion. Penicillins (amoxicillin/clavulanate = Augmentin) and cephalosporins (cephalexin/Keflex) share beta-lactam rings; macrolides (azithromycin/Z-Pak) offer alternatives; tetracyclines (doxycycline) and fluoroquinolones (ciprofloxacin, levofloxacin) chelate divalent/trivalent cations (Ca, Mg, Fe, Al) and cause photosensitivity. In respiratory care, short-acting beta-2 agonists (albuterol/ProAir) provide rapid rescue bronchodilation, whereas inhaled corticosteroids (fluticasone/Flovent) serve as daily controllers requiring mouth rinsing to prevent oral thrush (candidiasis). Pain management contrasts acetaminophen (Tylenol, max 4,000 mg/day healthy adult, hepatotoxicity risk) with NSAIDs (ibuprofen, naproxen, meloxicam—GI bleed/renal risk) and Schedule II opioids (oxycodone, hydrocodone/acetaminophen, morphine).',
        examples: [
          'Alerting the pharmacist when a patient on hydrocodone/acetaminophen 5/325 mg also buys OTC extra-strength acetaminophen to prevent exceeding 4,000 mg/day.',
          'Attaching an auxiliary "Avoid prolonged sunlight / separate from milk & antacids" reminder cue (per pharmacist review) for doxycycline.',
        ],
        nonExamples: [
          'Telling an asthma patient to use fluticasone (ICS controller) for acute sudden wheezing instead of albuterol (SABA rescue).',
          'Filling amoxicillin for a patient with documented severe penicillin anaphylaxis without alerting the pharmacist.',
        ],
        misconception: 'Thinking inhaled corticosteroids like fluticasone open airways instantly during an acute asthma attack—only short-acting beta-2 agonists (albuterol) act rapidly enough for acute rescue.',
        dataRows: [
          ['Albuterol vs. Fluticasone', 'Albuterol = SABA rescue; Fluticasone = ICS controller (rinse mouth)', 'Using a steroid controller inhaler for acute rescue'],
          ['Doxycycline / Ciprofloxacin', 'Photosensitivity; separate from Ca/Fe/Mg/Al cations', 'Taking tetracycline with antacids or iron tablets'],
          ['Acetaminophen vs. Ibuprofen', 'APAP max 4 g/day (liver); NSAIDs risk GI bleed/kidney', 'Missing hidden APAP inside Norco/Percocet combos'],
        ],
        retrieval: [
          'Why must patients rinse and spit after using an inhaled corticosteroid (ICS)?',
          'What is the maximum daily acetaminophen dose for a healthy adult, and which organ is injured by overdose?',
        ],
        transfer: 'SABA (albuterol) = rescue; ICS = daily controller + rinse mouth; APAP = liver (4 g/day max); NSAIDs = stomach/kidneys!',
        check: {
          prompt: 'Which instruction helps prevent oral candidiasis (thrush) after administering a fluticasone inhaled corticosteroid?',
          choices: [
            'Rinse mouth with water and spit',
            'Swallow two full glasses of cold milk immediately before inhaling',
            'Use the steroid inhaler strictly during sudden acute wheezing episodes',
            'Store the pressurized metered-dose inhaler inside a subzero freezer',
          ],
          answerIndex: 0,
          rationale: 'Rinsing the mouth with water and spitting after every inhaled corticosteroid dose removes residual deposited steroid from the oropharynx, preventing fungal thrush.',
        },
      },
      {
        heading: '1.4 Narrow Therapeutic Index (NTI) Drugs, Boxed Warnings & Interactions',
        keyTerms: ['Narrow Therapeutic Index (NTI)', 'Warfarin & Vitamin K/INR', 'Digoxin, Lithium, Phenytoin', 'FDA Boxed Warnings', 'CYP450 Grapefruit Interactions', 'Duplicate Therapy'],
        content: 'Narrow Therapeutic Index (NTI) medications have a razor-thin gap between therapeutic effectiveness and life-threatening toxicity, requiring consistent generic manufacturers and close lab monitoring. Classic PTCE NTI drugs include warfarin (Coumadin—monitored by INR, antagonized by vitamin K), digoxin (Lanoxin—toxicity worsened by hypokalemia), lithium (toxicity worsened by NSAIDs/dehydration), phenytoin (Dilantin), carbamazepine (Tegretol), theophylline, and levothyroxine. FDA Boxed Warnings ("Black Box Warnings") represent the strictest FDA safety alerts—such as tendon rupture on fluoroquinolones, fatal respiratory depression combining opioids with benzodiazepines, and severe bleeding on anticoagulants. Key food/drug interactions include grapefruit juice inhibiting CYP3A4 (raising simvastatin/atorvastatin toxicity), tyramine-rich aged cheeses with MAOIs (hypertensive crisis), and alcohol with metronidazole (disulfiram-like reaction).',
        examples: [
          'Flagging a new ibuprofen refill for a patient stabilized on lithium so the pharmacist can evaluate lithium toxicity risk.',
          'Recognizing steady vitamin K intake (leafy greens) rather than wild fluctuations keeps a warfarin patient\'s INR in target range (typically 2.0–3.0).',
        ],
        nonExamples: [
          'Switching a patient\'s levothyroxine or warfarin between different generic manufacturers every month without flagging the pharmacist.',
          'Ignoring a DUR alert when metronidazole and an alcohol-containing cough elixir appear on the same profile.',
        ],
        misconception: 'Assuming warfarin patients must eliminate 100% of leafy greens forever—the clinical rule is CONSISTENT daily vitamin K intake so the prescriber can titrate a stable warfarin dose.',
        dataRows: [
          ['Classic NTI Drugs', 'Warfarin, digoxin, lithium, phenytoin, carbamazepine, levothyroxine', 'Casual manufacturer swaps or skipping lab alerts'],
          ['Grapefruit / Tyramine / ETOH', 'Grapefruit=CYP3A4 statins; Tyramine=MAOIs; Alcohol=metronidazole', 'Mixing up vitamin K (warfarin) with grapefruit (statins)'],
          ['FDA Boxed Warnings', 'Opioid+Benzo sedation; Fluoroquinolone tendonitis; Clozapine agranulocytosis', 'Treating boxed alerts as optional minor side notes'],
        ],
        retrieval: [
          'Name five classic Narrow Therapeutic Index (NTI) drugs frequently tested on the PTCE.',
          'Which food interacts with simvastatin via CYP3A4, and which dietary nutrient directly affects warfarin INR?',
        ],
        transfer: 'Memorize NTI drugs (Warfarin, Lithium, Digoxin, Phenytoin, Carbamazepine, Levothyroxine, Theophylline) and key food pairs (Vitamin K=Warfarin, Grapefruit=Statins, Tyramine=MAOIs, Alcohol=Metronidazole)!',
        check: {
          prompt: 'Which dietary compound inhibits intestinal CYP3A4 enzymes and can raise blood levels of simvastatin or atorvastatin to toxic concentrations?',
          choices: [
            'Grapefruit juice',
            'Plain boiled distilled water consumed alongside morning breakfast',
            'Dietary vitamin K found in raw spinach and steamed broccoli',
            'Table salt (sodium chloride) sprinkled lightly on dinner vegetables',
          ],
          answerIndex: 0,
          rationale: 'Furanocoumarins in grapefruit juice irreversibly inhibit intestinal CYP3A4, sharply increasing systemic exposure and rhabdomyolysis risk for CYP3A4-metabolized statins like simvastatin.',
        },
      },
      {
        heading: '1.5 Dosage Forms, Routes, Stability, Reconstitution & LASA Pairs',
        keyTerms: ['Enteric-Coated (EC) & Extended-Release (ER)', 'Sublingual & Transdermal Routes', 'Refrigerated 2-8°C (36-46°F)', 'Controlled Room Temp 20-25°C', 'Powder Reconstitution', 'Auxiliary Labels'],
        content: 'Dosage form design directly controls drug absorption and safety. Enteric-coated (EC) tablets resist stomach acid to dissolve in the intestine, while extended-release (ER/XR/SR/CR) formulations meter drug release over 12–24 hours—NEITHER may be crushed or chewed, or dose dumping and toxicity occur. Sublingual tablets (nitroglycerin) dissolve under the tongue for rapid venous absorption bypassing first-pass hepatic metabolism; nitroglycerin must stay in its original amber glass bottle with cap tightly sealed because heat, moisture, and light degrade potency quickly. USP storage temperatures define Controlled Room Temperature as 20°C–25°C (68°F–77°F), Refrigerator as 2°C–8°C (36°F–46°F—used for unopened insulin, vaccines, and reconstituted cephalexin/amoxicillin-clavulanate), and Freezer as −25°C to −10°C. Always use purified/distilled water for oral antibiotic powder reconstitution, tap the powder loose first, add half the water, shake, add the remainder, and apply "Shake Well" and exact BUD/refrigeration auxiliary labels.',
        examples: [
          'Storing unopened Lantus pens in the refrigerator (2°C–8°C), while noting an opened in-use Lantus pen stays at room temperature for up to 28 days.',
          'Checking reconstituted amoxicillin suspension stability (14 days; room temp or fridge) vs. amoxicillin/clavulanate (Augmentin—10 days refrigerated!).',
        ],
        nonExamples: [
          'Crushing potassium chloride ER tablets or oxycodone ER tablets to mix in applesauce—causes lethal rapid dose dumping.',
          'Repackaging sublingual nitroglycerin tablets into a plastic daily pill organizer weeks in advance.',
        ],
        misconception: 'Assuming all reconstituted oral antibiotics MUST be refrigerated—azithromycin and clarithromycin suspensions stay at room temperature (refrigerating clarithromycin makes it bitter and gritty!), whereas Augmentin and cephalexin require refrigeration.',
        dataRows: [
          ['Do-Not-Crush Forms', 'EC (enteric-coated), ER/XR/SR/CR, sublingual, hazardous chemo', 'Crushing ER tablets causing fatal dose dumping'],
          ['USP Temp Ranges', 'Room: 20-25°C (68-77°F); Fridge: 2-8°C (36-46°F); Freezer: -25 to -10°C', 'Freezing unopened insulin or vaccines (destroys potency!)'],
          ['Reconstitution Rules', 'Use purified water; tap bottle loose; add in 2 portions; Shake Well', 'Refrigerating clarithromycin or leaving Augmentin unrefrigerated'],
        ],
        retrieval: [
          'What are the exact USP Celsius and Fahrenheit ranges for Refrigerator and Controlled Room Temperature storage?',
          'Why must sublingual nitroglycerin tablets remain strictly in their original amber glass container?',
        ],
        transfer: 'Never crush EC/ER; Fridge = 2-8°C (36-46°F) and NEVER freeze insulin/vaccines; Nitroglycerin stays in original amber glass!',
        check: {
          prompt: 'Which USP temperature range defines standard pharmacy refrigerator storage for unopened insulin pens and refrigerated vaccines?',
          choices: [
            '2°C to 8°C (36°F to 46°F)',
            '20°C to 25°C (68°F to 77°F) controlled room temperature range',
            '−25°C to −10°C (−13°F to 14°F) standard deep freezer storage',
            '30°C to 40°C (86°F to 104°F) excessive heat incubation range',
          ],
          answerIndex: 0,
          rationale: 'USP refrigerated storage is strictly 2°C–8°C (36°F–46°F); freezing destroys protein-based insulin and many vaccines, while temperatures above 8°C accelerate potency loss.',
        },
      },
    ],
  },
  {
    unit: 2,
    summary: 'Covers PTCB PTCE Domain 2 (Federal Requirements — 12.5%): Controlled Substances Act (CSA) Schedules I–V, DEA number validation and Forms 222/106/41/CSOS, OBRA \'90, CMEA pseudoephedrine caps, HIPAA, FDA Recall Classes I–III, DSCSA, PPPA, and USP <795>/<797>/<800>.',
    objective: 'Apply federal pharmacy laws, controlled substance controls, recall protocols, and USP compounding regulations without compliance violations.',
    sections: [
      {
        heading: '2.1 Controlled Substances Act (CSA) Schedules I–V, Refills & Inventory',
        keyTerms: ['Schedules I-V', 'C-II Zero Refills', 'C-III/IV 5 Refills / 6 Months', 'Biennial Inventory', 'Exact C-II vs. Estimated C-III-V Count', '3-File vs. 2-File Storage'],
        content: 'The Controlled Substances Act (CSA) classifies drugs into five schedules by medical use and abuse potential: Schedule I (C-I: no accepted U.S. medical use, high abuse—heroin, LSD, MDMA); Schedule II (C-II: accepted medical use, high abuse/severe dependence—oxycodone, morphine, fentanyl, amphetamine salts, methylphenidate; ZERO refills allowed); Schedule III (C-III: moderate dependence—acetaminophen/codeine, buprenorphine, testosterone); Schedule IV (C-IV: lower dependence—alprazolam, lorazepam, zolpidem, tramadol); and Schedule V (C-V: lowest abuse—diphenoxylate/atropine, pregabalin, codeine cough syrups <= 200 mg/100 mL). C-III and C-IV prescriptions allow at most 5 refills within 6 months of issue date. Federal law requires an initial inventory plus a biennial (every 2 years) controlled substance inventory—EXACT physical count for C-IIs, while C-III–V may be estimated UNLESS the stock bottle holds > 1,000 tablets/capsules.',
        examples: [
          'Rejecting a refill request on an oxycodone (C-II) prescription because federal law strictly prohibits refills on Schedule II medications.',
          'Performing an exact tablet-by-tablet count on an open 5,000-count alprazolam (C-IV) bottle during biennial inventory because it holds > 1,000 units.',
        ],
        nonExamples: [
          'Processing a 6th refill on a zolpidem (C-IV) prescription written 7 months ago.',
          'Estimating an open hydrocodone/acetaminophen (C-II) bottle count instead of performing an exact physical count.',
        ],
        misconception: 'Thinking federal law allows 6 refills on C-III/IV prescriptions—the prescription itself is the original fill plus at most 5 REFILLS (6 total fills) within 6 months.',
        dataRows: [
          ['C-II Rules', '0 refills; exact biennial count; separate/red-C file; max 90d multi-Rx', 'Allowing any refill or estimating C-II inventory'],
          ['C-III / C-IV Rules', 'Max 5 refills within 6 months; 1x transfer allowed (unless shared DB)', 'Refilling a C-IV prescription past 6 months from issue'],
          ['Biennial Inventory', 'Every 2 years; EXACT count for C-II & C-III-V bottles > 1,000 units', 'Estimating open C-III/IV bottles larger than 1,000 tabs'],
        ],
        retrieval: [
          'What are the federal refill and expiration limits for Schedule II vs. Schedule III/IV prescriptions?',
          'When must a Schedule III–V bottle receive an EXACT count during the DEA biennial inventory?',
        ],
        transfer: 'C-II = 0 refills + exact count always; C-III/IV = max 5 refills in 6 months; Biennial = every 2 years (exact for C-II and any > 1,000-unit C-III–V)!',
        check: {
          prompt: 'Under federal Controlled Substances Act rules, what is the maximum number of refills and time limit permitted on a Schedule IV lorazepam prescription?',
          choices: [
            '5 refills within 6 months',
            'Zero refills allowed under any federal pharmacy circumstance',
            '11 refills permitted across 12 full months from issue date',
            'Unlimited refills as long as the prescriber DEA stays active',
          ],
          answerIndex: 0,
          rationale: 'Schedule III and Schedule IV prescriptions may be refilled up to 5 times within 6 months of the original written date (whichever limit is reached first).',
        },
      },
      {
        heading: '2.2 DEA Number Validation Checksum, Forms 222/106/41 & CSOS',
        keyTerms: ['DEA Prefix Letters', 'DEA 7-Digit Checksum', 'DEA Form 222 (C-II Orders)', 'CSOS Electronic Ordering', 'DEA Form 106 (Theft/Loss)', 'DEA Form 41 (Destruction)'],
        content: 'Every valid prescriber DEA number has 2 letters followed by 7 digits. The first letter indicates registrant type (A, B, F, G = physicians/dentists/vets/pharmacies; M = mid-level practitioners like NPs/PAs; X was historically DATA-waived buprenorphine), and the second letter matches the first letter of the prescriber\'s LAST name (or 9 for some legacy registrants). Validate the 7 digits via the DEA checksum formula: Step 1: add digits 1 + 3 + 5; Step 2: add digits 2 + 4 + 6 and multiply that sum by 2; Step 3: add Steps 1 and 2 together—the LAST digit (ones place) MUST equal digit 7! Memorize the core DEA forms: Form 222 orders/transfers Schedule II drugs (single-sheet blue-ink form; electronic alternative is CSOS—Controlled Substance Ordering System); Form 106 reports theft or significant loss of controlled substances (notify DEA in writing within 1 business day); Form 41 documents controlled substance destruction/disposal; Form 224 registers a retail pharmacy (renewed every 3 years).',
        examples: [
          'Validating Dr. Brown\'s DEA AB1234563: (1+3+5) = 9; 2*(2+4+6) = 24; 9 + 24 = 33 -> last digit 3 matches digit 7 = VALID!',
          'Using DEA Form 106 when a pharmacy break-in results in theft of oxycodone bottles, and DEA Form 41 when documenting witness destruction of expired controlled stock.',
        ],
        nonExamples: [
          'Using DEA Form 222 to report a burglary (requires Form 106) or using Form 106 to order Schedule II morphine (requires Form 222 or CSOS).',
          'Accepting DEA number AB1234569 without running the checksum (9 + 24 = 33 -> check digit must be 3, NOT 9!).',
        ],
        misconception: 'Assuming DEA Form 222 is still a triplicate carbon form—DEA retired the triplicate Form 222 in 2021 in favor of a single-sheet Form 222 (copy retained by purchaser) alongside electronic CSOS.',
        dataRows: [
          ['DEA Checksum', '(d1+d3+d5) + 2*(d2+d4+d6) -> ones digit = d7; 2nd letter = last name', 'Forgetting to double the even-positioned digits (d2+d4+d6)'],
          ['Form 222 / CSOS', 'Ordering & transferring Schedule II drugs (single-sheet / electronic)', 'Using Form 222 to order Schedule IV alprazolam'],
          ['Form 106 / 41 / 224', '106=Theft/Loss (1 bus day); 41=Destruction; 224=Pharmacy Registration', 'Swapping Form 106 (theft) and Form 41 (destruction)'],
        ],
        retrieval: [
          'Walk through the 3-step DEA checksum calculation on DEA number FM4728195.',
          'Match DEA Forms 222, 106, 41, and 224 to their exact regulatory purposes.',
        ],
        transfer: '222/CSOS = C-II Orders; 106 = Theft/Loss (think 1-0-6 = cops!); 41 = Destruction; 224 = Registration; Checksum = Odds + 2*(Evens)!',
        check: {
          prompt: 'Which DEA form must a pharmacy submit after discovering theft or significant unexplained loss of Schedule II controlled substances?',
          choices: [
            'DEA Form 106',
            'DEA Form 222 single-sheet controlled substance order form',
            'DEA Form 41 controlled substance breakage and disposal record',
            'DEA Form 224 new retail pharmacy registration application',
          ],
          answerIndex: 0,
          rationale: 'DEA Form 106 is the official federal report for theft or significant loss of controlled substances (initial written notice to DEA within 1 business day).',
        },
      },
      {
        heading: '2.3 OBRA \'90 Counseling, CMEA Pseudoephedrine Caps & HIPAA',
        keyTerms: ['OBRA \'90 Offer to Counsel', 'Prospective DUR', 'CMEA (3.6 g/day & 9 g/30d)', 'Behind-the-Counter Logbook', 'HIPAA Privacy & Minimum Necessary', 'Technician Scope Boundary'],
        content: 'The Omnibus Budget Reconciliation Act of 1990 (OBRA \'90) requires pharmacists to maintain patient medication profiles, perform prospective Drug Utilization Review (DUR—checking interactions, allergies, duplications, and dosing), and offer patient counseling (originally Medicaid, now universally adopted by state boards). Technicians may ASK if a patient has questions for the pharmacist ("offer to counsel"), but ONLY a pharmacist may provide clinical counseling! The Combat Methamphetamine Epidemic Act (CMEA) of 2005 restricts OTC pseudoephedrine (PSE) and ephedrine sales to behind-the-counter storage, government photo ID verification, logbook entry (retained 2 years), and strict quantity caps: 3.6 grams per day, 9 grams per 30 days retail, and 7.5 grams per 30 days mail-order. HIPAA protects Protected Health Information (PHI), enforcing the Minimum Necessary standard and Notice of Privacy Practices without blocking treatment, payment, or healthcare operations (TPO).',
        examples: [
          'Calculating max daily 30 mg pseudoephedrine tablets under CMEA: 3,600 mg / 30 mg = 120 tablets/day (and 9,000 mg / 30 mg = 300 tablets/30 days).',
          'Referring a patient asking "Can I take ibuprofen with my lisinopril?" straight to the pharmacist rather than offering clinical advice as a technician.',
        ],
        nonExamples: [
          'Selling 12 grams of pseudoephedrine to one walk-in customer in a 30-day window (violates the 9 g/30-day CMEA cap).',
          'Discussing a neighbor\'s HIV refill openly within earshot of the crowded pharmacy waiting line (HIPAA breach).',
        ],
        misconception: 'Thinking pharmacy technicians can answer clinical questions like "Is this rash from my antibiotic?"—even when you know the answer, clinical judgment, DUR resolution, and counseling belong strictly to the pharmacist.',
        dataRows: [
          ['OBRA \'90', 'Patient profiles, prospective DUR, offer to counsel (pharmacist counsels!)', 'Technician giving clinical counseling instead of referring to RPh'],
          ['CMEA (PSE Limits)', '3.6 g/day | 9 g/30d retail | 7.5 g/30d mail | photo ID + 2-yr logbook', 'Confusing the 7.5 g mail-order limit with 9 g retail cap'],
          ['HIPAA Privacy', 'Protects PHI; Minimum Necessary rule; TPO permitted without extra auth', 'Sharing PHI with unauthorized family or loud counter talk'],
        ],
        retrieval: [
          'What are the exact CMEA daily, 30-day retail, and 30-day mail-order gram limits for pseudoephedrine?',
          'Under OBRA \'90, what may a pharmacy technician do regarding patient counseling vs. what is restricted to the pharmacist?',
        ],
        transfer: 'CMEA = 3.6 g/day, 9 g/30d retail (7.5 g mail); OBRA \'90 = Techs OFFER counseling, Pharmacists GIVE counseling; HIPAA = Minimum Necessary!',
        check: {
          prompt: 'Under the federal Combat Methamphetamine Epidemic Act (CMEA), what are the maximum retail pseudoephedrine purchase limits per customer?',
          choices: [
            '3.6 g/day and 9 g/30 days',
            '1.0 g/day and 3.0 g per 90-day calendar quarter',
            '10.0 g/day and 30.0 g per 30-day retail window',
            '7.5 g/day and 15.0 g per 30-day retail counter sale',
          ],
          answerIndex: 0,
          rationale: 'CMEA caps retail OTC pseudoephedrine at 3.6 grams per day and 9 grams per 30 days (7.5 g/30 days for mail-order), with photo ID and behind-the-counter logbook tracking.',
        },
      },
      {
        heading: '2.4 FDA Recall Classes I–III, MedWatch, DSCSA & PPPA Packaging',
        keyTerms: ['FDA Recall Class I', 'FDA Recall Class II', 'FDA Recall Class III', 'FDA MedWatch (Form 3500)', 'PPPA Child-Resistant Caps', 'DSCSA Track-and-Trace'],
        content: 'FDA drug recalls are ranked by clinical danger from most severe (Class I) to least severe (Class III): Class I carries a reasonable probability of serious adverse health consequences or death (e.g., wrong potent drug in bottle, microbial contamination of sterile injectables); Class II may cause temporary or medically reversible adverse health effects (e.g., subpotent antibiotic tablets); Class III is unlikely to cause adverse health consequences (e.g., minor exterior label typo or container defect). Technicians immediately pull recalled lot numbers from active shelves and segregate them into clearly marked quarantine bins. Adverse drug events and product quality defects are voluntarily reported to FDA MedWatch (Form 3500). The Poison Prevention Packaging Act (PPPA) mandates child-resistant (CR) packaging for most oral Rx drugs—exceptions include sublingual nitroglycerin, oral contraceptives in mnemonic packs, and explicit patient/prescriber easy-open waivers. The Drug Supply Chain Security Act (DSCSA) establishes serialized track-and-trace verification (T3/EPCIS) to block counterfeit drugs.',
        examples: [
          'Pulling a specific lot of valsartan tablets contaminated with a carcinogen (Class I/II) immediately from shelves into a "DO NOT DISPENSE — RECALLED" quarantine bin.',
          'Dispensing sublingual nitroglycerin in an easy-open amber glass vial without needing a PPPA waiver because SL nitroglycerin is federally exempt.',
        ],
        nonExamples: [
          'Classifying a mislabeled high-potency insulin vial as a minor Class III recall instead of an urgent Class I threat.',
          'Leaving recalled bottles on active dispensing shelves with a sticky note instead of physically quarantining them.',
        ],
        misconception: 'Assuming the prescriber is the ONLY person who can request non-child-resistant (easy-open) caps—under PPPA, the PATIENT may request a blanket easy-open waiver for all prescriptions, whereas a prescriber\'s waiver applies only to that specific prescription.',
        dataRows: [
          ['FDA Recall Classes', 'Class I=Death/serious harm; Class II=Reversible; Class III=Unlikely harm', 'Reversing Class I (worst) and Class III (mildest)'],
          ['PPPA Exceptions', 'SL nitroglycerin, oral contraceptives, aerosols, patient blanket waiver', 'Requiring a prescriber note for a patient\'s blanket easy-open cap'],
          ['MedWatch & DSCSA', 'MedWatch=adverse events/defects; DSCSA=serialized supply chain trace', 'Confusing FDA MedWatch (safety) with DEA Form 106 (theft)'],
        ],
        retrieval: [
          'Contrast FDA Recall Classes I, II, and III with one concrete pharmacy example of each.',
          'Name two medications federally exempt from Poison Prevention Packaging Act (PPPA) child-resistant caps.',
        ],
        transfer: 'Recall I = fatal/serious (remember "1 = #1 emergency!"), II = temporary/reversible, III = minor label/packaging; PPPA exempt = SL nitroglycerin + patient blanket waiver!',
        check: {
          prompt: 'A manufacturer recalls a sterile IV potassium chloride lot contaminated with live bacteria capable of causing fatal sepsis. Which FDA recall classification applies?',
          choices: [
            'Class I recall',
            'Class II recall for temporary reversible minor discomfort',
            'Class III recall for cosmetic exterior carton misprinting',
            'Class IV recall restricted strictly to herbal tea supplements',
          ],
          answerIndex: 0,
          rationale: 'FDA Class I recalls represent the highest severity—situations with a reasonable probability that using the defective product will cause serious adverse health consequences or death.',
        },
      },
      {
        heading: '2.5 USP <795> Non-Sterile, USP <797> Sterile & USP <800> Hazardous Drugs',
        keyTerms: ['USP <795> Non-Sterile', 'USP <797> Sterile (Cat 1/2/3)', 'USP <800> Hazardous Drugs', 'Negative vs. Positive Pressure', 'NIOSH HD List', 'CSTD Closed-System Transfer'],
        content: 'Three core United States Pharmacopeia (USP) chapters govern pharmacy compounding safety. USP <795> governs non-sterile compounding (creams, ointments, oral suspensions, capsules), setting Beyond-Use Date (BUD) defaults when no stability study exists: 14 days refrigerated for unpreserved aqueous formulations, 35 days for preserved aqueous formulations, and 180 days (or 90 days for non-aqueous dosage forms containing minimal water) at controlled room temperature. USP <797> governs sterile compounding (IV admixtures, ophthalmics, injections), organizing CSPs into Categories 1, 2, and 3 by sterility assurance, requiring ISO Class 5 primary engineering controls (PEC) inside positive-pressure ISO 7 buffer / ISO 8 ante-rooms for non-hazardous preparations. USP <800> protects healthcare workers from Hazardous Drugs (HDs on the NIOSH list—antineoplastics like methotrexate/cyclophosphamide, hormones, teratogens), mandating NEGATIVE-pressure containment rooms, externally vented Biological Safety Cabinets (BSC) or CACIs, double chemotherapy gloves, and Closed-System Transfer Devices (CSTDs).',
        examples: [
          'Compounding sterile cisplatin chemotherapy inside an externally vented Class II BSC located in a NEGATIVE-pressure ISO 7 HD buffer room under USP <800>.',
          'Assigning a 14-day refrigerated BUD to an unpreserved aqueous oral suspension under revised USP <795> rules.',
        ],
        nonExamples: [
          'Compounding hazardous oncology injectables inside a horizontal Laminar Airflow Workbench (LAFW) that blows chemo aerosols straight into the technician\'s face.',
          'Keeping a non-hazardous sterile IV cleanroom at negative pressure (pulls dirty outside air into the cleanroom!).',
        ],
        misconception: 'Confusing cleanroom pressure directions—non-hazardous sterile rooms (USP <797>) use POSITIVE pressure to keep outside dirt OUT, whereas hazardous drug rooms (USP <800>) use NEGATIVE pressure to keep toxic chemo vapors IN.',
        dataRows: [
          ['USP <795> / <797> / <800>', '<795>=Non-sterile; <797>=Sterile CSPs; <800>=Hazardous Drugs (NIOSH)', 'Mixing up chapter numbers <795>, <797>, and <800>'],
          ['Positive vs. Negative Room', 'Non-HD Sterile = POSITIVE pressure; HD Sterile = NEGATIVE pressure', 'Using a horizontal LAFW for hazardous chemotherapy drugs'],
          ['USP <800> PPE', 'Double chemo gloves (ASTM D6978), coated HD gown, CSTD, vented BSC', 'Wearing single thin exam gloves to mix antineoplastics'],
        ],
        retrieval: [
          'Match USP Chapters <795>, <797>, and <800> to their exact compounding domains.',
          'Why must a non-hazardous sterile buffer room maintain positive pressure while a hazardous drug room maintains negative pressure?',
        ],
        transfer: '795=Non-Sterile, 797=Sterile (Positive pressure), 800=Hazardous Drugs (Negative pressure + externally vented BSC + double chemo gloves)!',
        check: {
          prompt: 'Which USP chapter mandates negative-pressure containment rooms, externally vented biological safety cabinets, and double chemotherapy gloves when handling NIOSH hazardous drugs?',
          choices: [
            'USP General Chapter <800>',
            'USP General Chapter <795> for non-sterile oral creams only',
            'OBRA \'90 Medicaid prospective drug utilization review guidelines',
            'Combat Methamphetamine Epidemic Act behind-the-counter log rules',
          ],
          answerIndex: 0,
          rationale: 'USP <800> establishes mandatory containment, negative-pressure engineering controls, and specialized PPE to protect pharmacy staff and patients from NIOSH-listed hazardous drugs.',
        },
      },
    ],
  },
  {
    unit: 3,
    summary: 'Covers PTCB PTCE Domain 3 (Patient Safety and Quality Assurance — 26.25%): ISMP high-alert medications and Tall Man lettering, medication error prevention and MERP/MedWatch reporting, sterile aseptic technique and garbing order, non-sterile compounding and BUDs, and pharmacy QA audits.',
    objective: 'Prevent high-alert and LASA medication errors, maintain ISO Class 5 aseptic integrity, and execute systematic quality assurance controls.',
    sections: [
      {
        heading: '3.1 ISMP High-Alert Medications & Tall Man Lettering',
        keyTerms: ['ISMP High-Alert Drugs', 'Anticoagulants & Insulins', 'Oral Methotrexate (Weekly!)', 'FDA/ISMP Tall Man Lettering', 'LASA Separation', 'Independent Double-Check'],
        content: 'The Institute for Safe Medication Practices (ISMP) designates High-Alert Medications as drugs bearing a heightened risk of causing catastrophic patient harm when used in error. Major community/ambulatory high-alert classes include insulins, anticoagulants (warfarin, apixaban, enoxaparin), opioids, oral chemotherapeutic agents (especially oral methotrexate for rheumatoid arthritis—dosed ONCE WEEKLY, never daily!), sulfonylureas (glipizide/glyburide), and pediatric liquid medications. To combat Look-Alike, Sound-Alike (LASA) confusion, FDA and ISMP promote Tall Man Lettering—capitalizing dissimilar mid-word syllables (hydrOXYzine vs. hydrALAZINE; predniSONE vs. prednisoLONE; glipiZIDE vs. glyBURIDE; DOPamine vs. DOBUTamine; metFORMIN vs. metroNIDAZOLE)—paired with physical shelf separation and barcode scanning.',
        examples: [
          'Hard-stopping an order entered as "methotrexate 10 mg PO DAILY" for rheumatoid arthritis—non-oncologic methotrexate is strictly ONCE WEEKLY!',
          'Using Tall Man shelf labels (hydrALAZINE vs. hydrOXYzine) and separating look-alike bottles into non-adjacent bays.',
        ],
        nonExamples: [
          'Storing hydralazine 25 mg and hydroxyzine 25 mg side by side in identical white bottles without Tall Man labels.',
          'Overriding a high-alert insulin dose alert without an independent pharmacist double-check.',
        ],
        misconception: 'Assuming High-Alert drugs cause MORE frequent errors than ordinary drugs—they do not necessarily fail more often, but the CONSEQUENCES of an error with insulin, anticoagulants, or weekly methotrexate are devastating.',
        dataRows: [
          ['ISMP High-Alert Top List', 'Insulins, anticoagulants, opioids, weekly oral methotrexate, chemo', 'Assuming high-alert means most frequently prescribed'],
          ['Tall Man Pairs', 'hydrALAZINE/hydrOXYzine; predniSONE/prednisoLONE; glipiZIDE/glyBURIDE', 'Relying solely on alphabetical shelf proximity'],
          ['Weekly Methotrexate Trap', 'Non-oncologic RA/psoriasis dosing is ONCE WEEKLY (fatal if daily!)', 'Bypassing daily methotrexate hard-stop alerts'],
        ],
        retrieval: [
          'Why is oral methotrexate for rheumatoid arthritis one of ISMP\'s top community high-alert hazards?',
          'Give three official FDA/ISMP Tall Man Lettering LASA pairs.',
        ],
        transfer: 'High-Alert = devastating harm if wrong (Insulin, Anticoagulants, Opioids, Weekly Methotrexate, Chemo); Tall Man capitalizes the DIFFERENT letters!',
        check: {
          prompt: 'Which ISMP high-alert medication error commonly causes fatal bone-marrow suppression when a non-oncologic rheumatoid arthritis prescription is accidentally entered as DAILY instead of ONCE WEEKLY?',
          choices: [
            'Oral methotrexate',
            'Oral loratadine 10 mg non-drowsy allergy relief tablet',
            'Topical hydrocortisone 1% anti-itch over-the-counter cream',
            'Oral polyethylene glycol 3350 osmotic laxative powder',
          ],
          answerIndex: 0,
          rationale: 'For autoimmune conditions like rheumatoid arthritis or psoriasis, oral methotrexate is strictly dosed ONCE WEEKLY; inadvertent daily dosing causes severe pancytopenia and fatal toxicity.',
        },
      },
      {
        heading: '3.2 Medication Error Prevention, Barcode Scanning & MERP Reporting',
        keyTerms: ['Five Rights of Medication Safety', 'Barcode Medication Verification (BCMA)', 'Two Patient Identifiers', 'Root Cause Analysis (RCA)', 'ISMP MERP Reporting', 'Just Culture'],
        content: 'Preventing dispensing errors relies on layered system safeguards rather than relying on human perfection alone. Core workflow defenses include verifying Two Patient Identifiers (full name AND date of birth or address) at BOTH drop-off and point-of-sale pick-up, mandatory Barcode Scanning of every stock bottle NDC against the entered prescription (never scanning one bottle twice to bypass multi-bottle verification!), keeping a clean distraction-free counter with one prescription processed at a time, and routing every DUR alert and final product check to the pharmacist. When an error or near-miss occurs, a Just Culture organization investigates system breakdowns via Root Cause Analysis (RCA) and voluntarily reports anonymized lessons to the ISMP Medication Errors Reporting Program (MERP) while disclosing actual patient-reaching errors honestly through the pharmacist.',
        examples: [
          'Catching a wrong-patient bag handoff at pick-up by asking the customer to state both their full name and date of birth rather than asking "Are you John Smith?"',
          'Scanning EVERY individual stock bottle when filling 90 tablets from two different bottles to catch an accidental wrong-strength bottle.',
        ],
        nonExamples: [
          'Scanning the first stock bottle twice to save two seconds when grabbing a second bottle off the shelf.',
          'Hiding a near-miss wrong-strength pick out of fear of punishment instead of logging it to fix shelf clutter.',
        ],
        misconception: 'Thinking open-ended verification ("Are you Maria Lopez?") is as safe as active verification—distracted or hard-of-hearing patients frequently nod "yes" to someone else\'s name; always ask the patient to STATE their name and DOB.',
        dataRows: [
          ['Point-of-Sale Safety', 'Verify 2 identifiers (Name + DOB/Address) actively at drop-off & pick-up', 'Asking yes/no "Are you John?" instead of having them state DOB'],
          ['Barcode Scanning', 'Scan EVERY stock bottle NDC actually poured into the vial', 'Double-scanning Bottle #1 while pouring from unverified Bottle #2'],
          ['MERP vs. MedWatch', 'ISMP MERP = medication errors/near-misses; FDA MedWatch = ADEs/defects', 'Blaming individuals instead of fixing system root causes (RCA)'],
        ],
        retrieval: [
          'Why must technicians verify two active patient identifiers at BOTH intake and pick-up?',
          'How does Root Cause Analysis (RCA) under a Just Culture prevent recurring pharmacy errors?',
        ],
        transfer: 'Two active identifiers + scan EVERY bottle + one Rx at a time + report near-misses to ISMP MERP for system RCA!',
        check: {
          prompt: 'Which pharmacy checkout habit MOST effectively prevents handing a finished prescription bag to the wrong patient?',
          choices: [
            'Verify full name and date of birth',
            'Ask the customer whether the prescription bag feels heavy',
            'Hand the bag quickly to whoever steps forward first at checkout',
            'Match the patient\'s first initial against the prescription copay',
          ],
          answerIndex: 0,
          rationale: 'Actively confirming two independent patient identifiers—typically full name plus date of birth (or street address)—at pick-up is the primary defense against wrong-patient dispensing errors.',
        },
      },
      {
        heading: '3.3 Sterile Compounding Aseptic Technique, ISO Classes & Garbing Order',
        keyTerms: ['ISO Class 5 PEC', 'First Air & 6-Inch Rule', 'Horizontal LAFW vs. Vertical BSC', 'Garbing Order (Dirtiest to Cleanest)', '70% Isopropyl Alcohol (IPA)', 'Coring Prevention (45° Bevel Up)'],
        content: 'USP <797> sterile compounding protects patients from fatal bloodstream infections. Primary Engineering Controls (PECs—Horizontal LAFW for non-hazardous IVs; Vertical Class II BSC for hazardous drugs) supply HEPA-filtered ISO Class 5 "First Air" (<= 3,520 particles >= 0.5 microns per cubic meter). Technicians work at least 6 inches inside the LAFW, never blocking HEPA first air upstream of critical sites (needle hubs, syringe plungers, vial stoppers), and clean horizontal hoods top-to-bottom, back-to-front using overlapping strokes with sterile 70% IPA. Garbing proceeds strictly from DIRTIEST to CLEANEST: shoe covers -> hair/beard cover -> face mask -> hand/forearm scrub (30 seconds under fingernails/wrists, air/lint-free dry) -> non-shedding gown -> alcohol hand rub -> sterile powder-free gloves (sanitized routinely with sterile 70% IPA). To prevent rubber vial stopper "coring," insert the needle bevel UP at a 45° angle and tilt to 90° as it pierces the septum.',
        examples: [
          'Wiping the LAFW back wall, ceiling, side walls, and work deck from cleanest to dirtiest (back-to-front) with sterile 70% IPA before every shift and after spills.',
          'Inserting a sterile needle into a vial rubber stopper bevel-up at 45°, pivoting straight to 90° to avoid slicing rubber chunks (coring) into the IV bag.',
        ],
        nonExamples: [
          'Putting on sterile gloves BEFORE putting on shoe covers and a face mask (contaminates gloves immediately!).',
          'Working 1 inch from the front edge of the LAFW where turbulent room air enters and compromises ISO 5 sterility.',
        ],
        misconception: 'Thinking 99% isopropyl alcohol disinfects better than 70% IPA—sterile 70% IPA is MORE effective because the 30% water slows evaporation and penetrates microbial cell walls to denature proteins.',
        dataRows: [
          ['Garbing Sequence', 'Shoe -> Hair -> Mask -> 30s Hand Wash -> Gown -> Alcohol Rub -> Sterile Gloves', 'Donning sterile gloves before gown or shoe covers'],
          ['LAFW Aseptic Rules', 'Work >= 6 in inside; never block HEPA first air; clean back-to-front', 'Blocking airflow upstream of an open IV vial stopper'],
          ['Coring Prevention', 'Swab stopper with 70% IPA (let dry!); pierce bevel-UP at 45° -> 90°', 'Jabbing a large-bore needle straight at 90° into rubber'],
        ],
        retrieval: [
          'Recite the exact USP <797> garbing order from dirtiest to cleanest.',
          'Why do aseptic technicians work at least 6 inches inside an LAFW and use 70% IPA rather than 99% IPA?',
        ],
        transfer: 'Garb dirtiest -> cleanest (Shoes, Hair, Mask, Wash, Gown, Sterile Gloves); work >= 6 inches inside ISO 5 First Air; pierce bevel-up 45° -> 90°!',
        check: {
          prompt: 'In what exact order must a compounding technician don sterile garb under USP <797> before entering the ISO Class 7 buffer room?',
          choices: [
            'Shoe, hair, mask, wash, gown, gloves',
            'Sterile gloves first, then gown, then shoe covers and hair bonnet last',
            'Gown first, then sterile gloves, followed by 30-second soap handwashing',
            'Mask and sterile gloves only, skipping hair covers and shoe covers',
          ],
          answerIndex: 0,
          rationale: 'USP <797> garbing flows strictly from dirtiest to cleanest: shoe covers, hair/beard cover, face mask, 30-second hand/forearm scrub, gown, alcohol rub, and sterile gloves last.',
        },
      },
      {
        heading: '3.4 Non-Sterile Compounding Equipment, Geometric Dilution & BUDs',
        keyTerms: ['Class A Prescription Balance', 'Graduated Cylinder (20% Rule)', 'Trituration & Levigation', 'Geometric Dilution', 'Master Formulation & Compounding Records', 'USP <795> BUD Limits'],
        content: 'Non-sterile compounding (USP <795>) requires exact technique for uniform dose accuracy. Mortar and pestles vary by purpose: Wedgewood/porcelain mortars have rough interiors ideal for grinding powders (trituration), whereas glass mortars have smooth non-porous interiors ideal for liquids, dyes, and staining chemicals (like iodine or gentian violet) that would stain porcelain. Levigation reduces particle size of an insoluble powder by forming a smooth paste with a small amount of non-solvent levigating agent (mineral oil or glycerin) on an ointment slab using a spatula. Geometric dilution mixes a potent small-quantity drug evenly into a large base by adding an equal volume of diluent step-by-step (doubling volume each round). Always measure liquids using a graduated cylinder where the target volume is at least 20% of the cylinder\'s total capacity (read at the bottom of the meniscus!). Document every batch in a Compounding Record tied to its Master Formulation Record (MFR) and assign conservative USP <795> BUDs.',
        examples: [
          'Using a 10 mL graduated cylinder (not a 100 mL cylinder!) to measure 6 mL of flavoring syrup because 6 mL is 60% (>= 20%) of 10 mL.',
          'Mixing 1 g of potent steroid powder with 1 g of base (= 2 g), then adding 2 g (= 4 g), then 4 g (= 8 g), continuing geometrically for perfect uniformity.',
        ],
        nonExamples: [
          'Measuring 3 mL of concentrated liquid in a 100 mL graduate (only 3% of capacity—massive measurement error!).',
          'Grinding gentian violet staining dye inside a porous unglazed porcelain Wedgewood mortar instead of a smooth glass mortar.',
        ],
        misconception: 'Thinking a higher-capacity graduated cylinder is safer for tiny volumes—accuracy requires choosing the SMALLEST graduate that holds the volume so the measurement sits at >= 20% of total capacity.',
        dataRows: [
          ['Mortar Selection', 'Wedgewood/Porcelain = grinding powders; Glass = liquids & staining dyes', 'Mixing dark staining dyes in porous porcelain mortar'],
          ['Levigation vs. Geometric', 'Levigation = paste with oil/glycerin; Geometric = equal-part doubling', 'Dumping 0.5 g potent drug straight into 50 g base at once'],
          ['Graduated Cylinder 20% Rule', 'Measured volume must be >= 20% of cylinder capacity; read meniscus bottom', 'Measuring 4 mL inside a 50 mL graduated cylinder (< 20%)'],
        ],
        retrieval: [
          'When do you select a glass mortar instead of a porcelain/Wedgewood mortar?',
          'Explain the 20% graduated cylinder rule and how Geometric Dilution achieves uniform potency.',
        ],
        transfer: 'Glass = dyes/liquids, Porcelain = grinding; Levigation = paste; Geometric = double equal parts; Cylinder volume >= 20% capacity!',
        check: {
          prompt: 'Which compounding technique ensures uniform distribution of a tiny quantity of potent active powder throughout a much larger ointment base?',
          choices: [
            'Geometric dilution',
            'Autoclave steam sterilization at 121°C for 30 minutes',
            'Measuring 2 mL of solvent inside a 250 mL conical flask',
            'Direct filtration through a 0.22-micron IV syringe filter',
          ],
          answerIndex: 0,
          rationale: 'Geometric dilution blends an equal portion of diluent with the potent drug and repeatedly doubles the incorporated base volume, guaranteeing homogeneous drug distribution.',
        },
      },
      {
        heading: '3.5 Quality Assurance Audits, Quarantine, Cold-Chain & Hygiene',
        keyTerms: ['FIFO / FEFO Stock Rotation', 'Expired Drug Quarantine', 'Reverse Distributor', 'Temperature Log Monitoring', 'SDS Safety Data Sheets', 'Automated Dispensing Cabinets (ADCs)'],
        content: 'Daily pharmacy quality assurance keeps inventory safe, potent, and compliant. Rotate shelf stock using FEFO (First Expired, First Out) so shortest-dated bottles dispense first; pull expired or recalled items immediately into a clearly labeled, physically separated quarantine zone and process returns through a licensed Reverse Distributor (using DEA Form 222/41 for controlled substances). Monitor refrigerator (2°C–8°C) and freezer temperatures continuously (or log min/max twice daily); if a cold-chain excursion occurs, quarantine affected vaccines/insulins immediately and contact manufacturers before discarding or using. Maintain Safety Data Sheets (SDS) accessible to all staff for hazardous chemicals/spills, verify Automated Dispensing Cabinet (ADC) refill pockets via barcode scanning, and clean counting trays with 70% IPA between every penicillin, sulfa, or cytotoxic count to prevent severe allergic cross-contamination.',
        examples: [
          'Cleaning a manual counting tray and spatula thoroughly with 70% IPA immediately after counting amoxicillin or sulfamethoxazole/trimethoprim.',
          'Quarantining refrigerated insulin vials after an overnight power outage raised fridge temp to 16°C and calling the manufacturer for stability data.',
        ],
        nonExamples: [
          'Throwing expired Schedule II oxycodone tablets into the regular back-room trash can.',
          'Leaving expired amoxicillin stock bottles on active dispensing shelves until the end of the quarter.',
        ],
        misconception: 'Assuming an expiration date printed as "06/2027" expires on June 1—under USP convention, a month/year expiration date remains valid through the LAST day of that month (June 30, 2027).',
        dataRows: [
          ['FEFO & Expiration Dates', 'First Expired, First Out; MM/YYYY valid through last day of month', 'Pulling MM/YYYY stock on the 1st of the month or leaving expired stock'],
          ['Cross-Contamination QA', 'Clean tray with 70% IPA after penicillin, sulfa, NSAID, or HD counts', 'Counting lisinopril on uncleaned amoxicillin powder dust'],
          ['Cold-Chain Excursion', 'Log min/max twice daily; quarantine & verify stability if out of 2-8°C', 'Dispensing frozen or heat-exposed vaccines without checking'],
        ],
        retrieval: [
          'Why must counting trays be wiped with 70% IPA immediately after counting penicillins or sulfonamides?',
          'On what exact calendar day does a stock bottle labeled "EXP 08/2027" legally expire?',
        ],
        transfer: 'FEFO rotates shortest date first; MM/YYYY = last day of month; clean tray after PCN/Sulfa; quarantine excursions & expired stock for Reverse Distributor!',
        check: {
          prompt: 'A stock bottle of cephalexin capsules carries an expiration date printed as "09/2027." Under USP standards, on what exact date does this medication expire?',
          choices: [
            'September 30, 2027',
            'September 1, 2027 at 12:00 AM midnight',
            'August 31, 2027 at the close of the prior month',
            'October 15, 2027 after a 15-day grace period',
          ],
          answerIndex: 0,
          rationale: 'When a manufacturer prints only month and year (MM/YYYY), USP defines the expiration date as the very last day of the stated month (September 30, 2027).',
        },
      },
    ],
  },
  {
    unit: 4,
    summary: 'Covers PTCB PTCE Domain 4 (Order Entry and Processing — 21.25%): prescription Sig decoding and Joint Commission error-prone abbreviations, days\' supply math across all dosage forms, concentration/dilution/alligation calculations, pediatric dosing and IV drip rates, and third-party billing, DAW codes, and 11-digit NDCs.',
    objective: 'Decode prescriptions cleanly, verify every pharmacy calculation with 100% mathematical precision, and adjudicate third-party claims accurately.',
    sections: [
      {
        heading: '4.1 Prescription Sig Decoding, Latin Abbreviations & Do-Not-Use Symbols',
        keyTerms: ['Route Codes (PO, SL, PR, IM, IV, SubQ)', 'Eye/Ear Codes (OD/OS/OU, AD/AS/AU)', 'Frequency Codes (QD, BID, TID, QID, QHS)', 'Joint Commission Do-Not-Use List', 'Leading vs. Trailing Zeros', 'AC / PC / PRN'],
        content: 'Accurate order entry depends on translating Latin Sig abbreviations cleanly while catching dangerous abbreviations on The Joint Commission\'s "Do Not Use" list. Standard frequencies include BID (twice daily), TID (three times daily), QID (four times daily), Q4H (every 4 hours), AC (before meals), PC (after meals), and PRN (as needed). Eye/ear codes: O = optic/eye (OD = right eye, OS = left eye, OU = both eyes); A = aural/ear (AD = right ear, AS = left ear, AU = both ears)—note ISMP recommends spelling out "right/left/both eyes/ears" to prevent confusion! The Joint Commission Do-Not-Use list strictly bans U/u (write "unit"), IU (write "international unit"), QD/QOD (write "daily" / "every other day"), trailing zeros (write "5 mg", NEVER "5.0 mg"—can be misread as 50 mg!), and naked decimals without a leading zero (write "0.5 mg", NEVER ".5 mg"—can be misread as 5 mg!).',
        examples: [
          'Decoding "ii gtt OS q12h x 7d" -> "Instill 2 drops into the LEFT eye every 12 hours for 7 days."',
          'Catching a dangerous handwritten "U" ("10U" misread as "100" units of insulin!) and clarifying with the pharmacist before entry.',
        ],
        nonExamples: [
          'Writing "5.0 mg" with a trailing zero or ".25 mg" without a leading zero—classic tenfold overdose triggers.',
          'Confusing AS (left ear) with OS (left eye) when typing an ear-drop Sig—potentially blinding if ear drops go into the eye!',
        ],
        misconception: 'Thinking trailing zeros add helpful precision—in medication orders, "2.0 mg" is a top Joint Commission safety violation because a faint decimal point turns 2.0 mg into a lethal 20 mg overdose.',
        dataRows: [
          ['O (Eye) vs. A (Ear)', 'OD/OS/OU = Right/Left/Both Eyes; AD/AS/AU = Right/Left/Both Ears', 'Entering ear drops (AD/AS) as eye drops (OD/OS)'],
          ['Zero Rules', 'ALWAYS use leading zero (0.5 mg); NEVER trailing zero (5 mg, not 5.0)', 'Writing .5 mg (misread 5 mg) or 5.0 mg (misread 50 mg)'],
          ['Do-Not-Use Codes', 'Ban U, IU, QD, QOD, MS/MSO4/MgSO4 -> spell out units/daily/morphine', 'Confusing QD (daily) with QID (4x/day) or U with 0'],
        ],
        retrieval: [
          'Translate "i-ii tabs PO q6h prn pain" and "ii gtt AU BID x 5d" into plain patient-friendly directions.',
          'Why does The Joint Commission mandate leading zeros (0.5 mg) while banning trailing zeros (5.0 mg)?',
        ],
        transfer: 'O = Optic (eye), A = Aural (ear), D = Dexter (right), S = Sinister (left), U = Uterque (both); Leading YES (0.5), Trailing NO (5)!',
        check: {
          prompt: 'Which handwritten medication notation violates The Joint Commission\'s Do-Not-Use list because a faint decimal point can cause a tenfold overdose?',
          choices: [
            '5.0 mg (trailing zero)',
            '0.5 mg written clearly with a leading zero before the decimal',
            '500 mg written as a clean whole integer with spaced units',
            '10 units written out completely using the full word "units"',
          ],
          answerIndex: 0,
          rationale: 'Trailing zeros (5.0 mg) are strictly banned on The Joint Commission Do-Not-Use list because a missed decimal point turns 5.0 mg into a dangerous 50 mg tenfold overdose.',
        },
      },
      {
        heading: '4.2 Days\' Supply Calculations (Tablets, Insulin, Eye Drops & Inhalers)',
        keyTerms: ['Total Qty / Daily Dose', 'Max Daily PRN Rule', 'Insulin U-100 (100 units/mL)', 'Ophthalmic 20 Drops/mL', 'Inhaler Actuations', 'Rounding Down Whole Days'],
        content: 'Accurate Days\' Supply calculation prevents third-party insurance audit clawbacks and ensures patients do not run out early. The universal formula is Days\' Supply = Total Quantity Dispensed / Maximum Daily Usage (for range/PRN directions like "1–2 tabs q6h prn," ALWAYS calculate using the MAXIMUM daily dose: 2 tabs × 4 = 8 tabs/day!). Standard unit conversions tested heavily on PTCE: U-100 insulin holds 100 units per mL (a standard 10 mL vial = 1,000 units; a 5-pen box of 3 mL pens = 15 mL = 1,500 units—plus check room-temperature 28-day expiration caps!); ophthalmic solutions default to 20 drops per mL (10 mL bottle = 200 drops); inhalers bill by total metered actuations (e.g., 200 puffs ÷ 8 puffs/day = 25 days). Always round partial days DOWN to whole days when billing insurance unless payer rules state otherwise.',
        examples: [
          'Insulin box (5 pens × 3 mL × 100 units/mL = 1,500 units) dosed at 25 units BID (50 units/day) -> 1,500 / 50 = 30 days\' supply.',
          'Eye drops: 5 mL bottle (5 × 20 = 100 drops) dosed 1 gtt OU BID (4 drops/day) -> 100 / 4 = 25 days\' supply.',
        ],
        nonExamples: [
          'Calculating a PRN Sig ("1–2 tabs PO q8h prn") using the minimum 3 tabs/day instead of the maximum 6 tabs/day.',
          'Forgetting to multiply drops by 2 eyes when the Sig reads OU (both eyes)!',
        ],
        misconception: 'Assuming a single 10 mL vial of U-100 insulin always lasts 50 days if the patient uses 20 units/day—once punctured, most U-100 insulins expire in 28 days at room temperature, capping usable days\' supply per stability rules!',
        dataRows: [
          ['PRN / Range Sigs', 'ALWAYS divide by MAXIMUM daily dose (e.g., 1-2 tabs q6h = 8/day)', 'Using minimum dose, causing early refill rejections'],
          ['Insulin & Eye Drops', 'U-100 = 100 units/mL (3 mL pen = 300 u); Eye drops = 20 gtt/mL', 'Forgetting x2 eyes for OU or ignoring 28-day open-vial BUD'],
          ['Inhalers & Liquids', 'Total actuations / puffs per day; Total mL / mL per day', 'Dividing by gram canister weight instead of actuation count'],
        ],
        retrieval: [
          'Compute the days\' supply for 60 tablets with Sig "1–2 tabs PO q6h prn pain."',
          'How many total units are inside a 5-pen carton of 3 mL U-100 insulin pens?',
        ],
        transfer: 'Max daily dose for PRN ranges! U-100 = 100 units/mL; Eye drops = 20 gtt/mL (x2 for OU!); Inhaler = total puffs / puffs per day!',
        check: {
          prompt: 'A patient receives one 10 mL bottle of ophthalmic drops (20 drops/mL) with directions "2 drops in BOTH eyes twice daily." What is the exact days\' supply?',
          choices: [
            '25 days',
            '50 days (forgetting to double drops for both eyes OU)',
            '100 days (using 2 drops total per day instead of 8)',
            '10 days (assuming strictly 8 drops per milliliter of liquid)',
          ],
          answerIndex: 0,
          rationale: '10 mL × 20 drops/mL = 200 total drops. At 2 drops × 2 eyes × 2 times/day = 8 drops/day, the bottle lasts 200 / 8 = 25 days.',
        },
      },
      {
        heading: '4.3 Percentage (% w/v, % w/w), Ratio Strength, Dilution & Alligation',
        keyTerms: ['% w/v (g per 100 mL)', '% w/w (g per 100 g)', 'Ratio Strength (1:X)', 'Dilution Formula (C1V1 = C2V2)', 'Alligation Alternate Grid', 'Stock-to-Diluent Parts'],
        content: 'Pharmaceutical concentration math rests on four rock-solid definitions: % w/v = grams of solute per 100 mL of solution (0.9% NaCl = 0.9 g / 100 mL = 9 g / 1,000 mL); % w/w = grams of drug per 100 g of ointment/cream (2% cream in 30 g = 0.6 g drug); Ratio Strength 1:X = 1 gram in X mL (1:1,000 epinephrine = 1 g / 1,000 mL = 1 mg/mL = 0.1% w/v). To dilute one stock solution with pure diluent (0%), use C1 × V1 = C2 × V2. To blend TWO different nonzero concentrations (High% and Low%) to hit an intermediate Desired%, draw the Alligation Alternate tic-tac-toe grid: Parts High = Desired − Low; Parts Low = High − Desired; Total Parts = Parts High + Parts Low; then scale each fraction by Total Volume/Weight needed!',
        examples: [
          'Making 500 mL of 40% dextrose from 70% and 20% stocks: Parts 70% = 40 − 20 = 20; Parts 20% = 70 − 40 = 30 (50 total) -> 200 mL of 70% + 300 mL of 20%.',
          'Diluting 50% dextrose to make 250 mL of 10% dextrose: V1 = (10 × 250) / 50 = 50 mL of D50W + 200 mL sterile water.',
        ],
        nonExamples: [
          'Assigning "High − Desired" to the HIGH stock instead of crossing diagonally to the LOW stock in Alligation Alternate.',
          'Treating 1:1,000 ratio strength as 1% instead of 0.1% (1 / 1,000 × 100 = 0.1%).',
        ],
        misconception: 'Forgetting that the denominator in % w/v is always 100 mL and the numerator is always GRAMS (not milligrams!)—1% w/v equals 1 g / 100 mL = 10 mg/mL!',
        dataRows: [
          ['% w/v & % w/w', 'Grams per 100 mL (% w/v) or per 100 g (% w/w); 1% = 10 mg/mL', 'Putting milligrams instead of grams in the % numerator'],
          ['C1 × V1 = C2 × V2', 'Diluting 1 stock with 0% diluent; Diluent = V2 − V1', 'Forgetting to subtract V1 from V2 to find diluent needed'],
          ['Alligation Alternate', 'Parts High = Desired − Low; Parts Low = High − Desired', 'Failing to cross diagonally when assigning parts to stocks'],
        ],
        retrieval: [
          'How many grams of dextrose are contained in 500 mL of D5W (5% w/v dextrose in water)?',
          'Use Alligation Alternate to find how many grams of 5% cream and 1% cream make 40 g of 2% cream.',
        ],
        transfer: '1% w/v = 1 g/100 mL = 10 mg/mL; Ratio 1:1,000 = 0.1% = 1 mg/mL; Alligation crosses diagonally: High gets (D−L), Low gets (H−D)!',
        check: {
          prompt: 'How many milliliters of 50% dextrose stock (D50W) are needed to prepare 500 mL of a 10% dextrose solution using C1V1 = C2V2?',
          choices: [
            '100 mL of D50W',
            '250 mL of D50W mixed equally with sterile water for injection',
            '50 mL of D50W diluted up to a final volume of 500 mL',
            '400 mL of D50W topped off with 100 mL of sterile water',
          ],
          answerIndex: 0,
          rationale: 'Using C1V1 = C2V2: 50% × V1 = 10% × 500 mL -> V1 = 5,000 / 50 = 100 mL of D50W stock (plus 400 mL sterile diluent to reach 500 mL).',
        },
      },
      {
        heading: '4.4 Pediatric Dosing (mg/kg, Clark/Young/BSA), IV Drip Rates & mEq',
        keyTerms: ['Weight Conversion (1 kg = 2.2 lb)', 'Clark\'s Rule (lb/150)', 'Young\'s Rule (age/(age+12))', 'BSA Dosing (BSA/1.73)', 'IV gtt/min & mL/hr', 'mEq Electrolyte Math'],
        content: 'Pediatric and hospital IV math demands double-checked unit conversions. Always convert pounds to kilograms FIRST by dividing by 2.2 (44 lb ÷ 2.2 = 20 kg) before multiplying mg/kg/day (and watch carefully whether the question asks for TOTAL DAILY dose vs. SINGLE DIVIDED dose!). Classic estimation rules: Clark\'s Rule = (Weight in lb / 150) × Adult Dose; Young\'s Rule (ages 1–12) = (Age / (Age + 12)) × Adult Dose; BSA Rule = (Child BSA m² / 1.73 m²) × Adult Dose. Hospital IV flow rates: Pump Rate (mL/hr) = Total Volume (mL) / Hours; Gravity Drip Rate (gtt/min) = (Total Volume mL × Drop Factor gtt/mL) / Total Minutes (always round gravity drops/min to the nearest whole drop!). Remember microdrip tubing is ALWAYS 60 gtt/mL (so gtt/min equals mL/hr!), and convert Celsius to Fahrenheit via °F = (°C × 1.8) + 32.',
        examples: [
          '1,000 mL NS infused over 8 hours using 15 gtt/mL macrodrip tubing -> (1,000 × 15) / (8 × 60) = 15,000 / 480 = 31.25 -> 31 gtt/min (125 mL/hr).',
          'A 33-lb child (15 kg) prescribed amoxicillin 40 mg/kg/day divided BID -> 600 mg/day -> 300 mg per individual dose.',
        ],
        nonExamples: [
          'Multiplying pounds by 2.2 instead of dividing by 2.2—overdoses a child by nearly 5× (4.84×)!',
          'Dividing by HOURS instead of MINUTES inside the gtt/min gravity drip formula.',
        ],
        misconception: 'Forgetting to divide a daily mg/kg/day calculation by the number of daily doses (BID=2, TID=3, QID=4) when a question asks for the SINGLE dose volume!',
        dataRows: [
          ['Pediatric Formulas', 'lb÷2.2=kg; Clark=(lb/150)×Adult; Young=(Age/(Age+12))×Adult; BSA/1.73', 'Multiplying lb by 2.2 or giving full daily dose every 8 hours'],
          ['IV Flow Formulas', 'mL/hr = Vol/hr; gtt/min = (Vol × DropFactor) / Minutes; Microdrip = 60', 'Using hours instead of minutes in the gtt/min denominator'],
          ['Electrolytes & Temp', 'mL = Ordered mEq / (mEq/mL); °F = 1.8°C + 32; °C = (°F − 32) / 1.8', 'Confusing 2 mEq/mL KCl concentration with 1 mEq/mL'],
        ],
        retrieval: [
          'Why does a microdrip tubing set (60 gtt/mL) always make gtt/min numerically equal to mL/hr?',
          'Compare Clark\'s Rule, Young\'s Rule, and BSA Rule denominators.',
        ],
        transfer: 'lb ÷ 2.2 = kg; Check DAILY vs. SINGLE dose; gtt/min = (mL × gtt/mL) / MIN (never hours!); Microdrip 60 gtt/mL => gtt/min = mL/hr!',
        check: {
          prompt: 'An IV order calls for 1,200 mL of Lactated Ringer\'s to infuse over 10 hours using a 15 gtt/mL administration set. What is the gravity drip rate in drops per minute?',
          choices: [
            '30 gtt/min',
            '120 gtt/min (computing hourly mL/hr instead of drops/minute)',
            '1,800 gtt/min (dividing by 10 hours instead of 600 minutes)',
            '15 gtt/min (halving the drop factor across 10 hours)',
          ],
          answerIndex: 0,
          rationale: 'gtt/min = (1,200 mL × 15 gtt/mL) / (10 hr × 60 min/hr) = 18,000 / 600 = 30 gtt/min (at 120 mL/hr).',
        },
      },
      {
        heading: '4.5 Third-Party Billing, DAW Codes (0–9), 11-Digit NDC & Prior Auth',
        keyTerms: ['BIN / PCN / Group / Member ID', 'DAW Codes 0, 1, 2', '11-Digit NDC (5-4-2)', 'Prior Authorization (PA)', 'Coordination of Benefits (COB)', 'AWP & Dispensing Fee'],
        content: 'Third-party claim adjudication transmits four primary insurance card fields electronically: BIN (Bank Identification Number, 6 digits), PCN (Processor Control Number), Group Number, and Cardholder/Member ID. Dispense As Written (DAW) codes tell the payer why a brand or generic product was chosen: DAW 0 = No product selection indicated (generic allowed), DAW 1 = Substitution not allowed by PRESCRIBER, DAW 2 = Substitution allowed, PATIENT requested brand product, DAW 3 = Pharmacist selected, DAW 4 = Generic not in stock, DAW 5 = Brand dispensed at generic price. The National Drug Code (NDC) identifies manufacturer (1st segment), drug/strength/form (2nd segment), and package size (3rd segment)—10-digit package NDCs (4-4-2, 5-3-2, or 5-4-1) MUST be zero-padded to the HIPAA 11-digit 5-4-2 format by adding a single leading zero to whichever segment is short! When a claim rejects "Prior Authorization Required," contact the prescriber to document medical necessity; when a patient holds two plans, bill Coordination of Benefits (COB) primary first (using the Birthday Rule for dependents).',
        examples: [
          'Converting 10-digit NDC 0071-0155-23 (4-4-2 format) to 11-digit HIPAA billing format -> 00071-0155-23 (leading zero added to 1st segment).',
          'Entering DAW 1 when a prescriber signs "Brand Medically Necessary" on Synthroid, vs. DAW 2 when the prescriber allows generic but the patient insists on brand.',
        ],
        nonExamples: [
          'Adding a trailing zero to the end of an NDC segment instead of a leading zero to the front (completely changes the drug ID!).',
          'Using DAW 1 when the PATIENT (not the prescriber) requested the brand-name drug—insurance audit fraud risk!',
        ],
        misconception: 'Thinking a patient\'s secondary insurance pays FIRST—under Coordination of Benefits (COB), primary coverage always adjudicates first, and for children covered by both parents, the parent whose birthday (month/day, NOT year!) falls earlier in the calendar year is primary.',
        dataRows: [
          ['DAW 0 / 1 / 2', '0=No selection; 1=Prescriber DAW; 2=Patient requested brand', 'Billing DAW 1 when the patient—not prescriber—demanded brand'],
          ['11-Digit NDC (5-4-2)', 'Seg 1=Manufacturer (5), Seg 2=Drug/Strength (4), Seg 3=Pack Size (2)', 'Adding trailing zeros instead of a leading zero to pad 5-4-2'],
          ['COB Birthday Rule', 'Parent with earlier month/day birthday is primary (ignore birth year!)', 'Picking the older parent by birth year instead of calendar month/day'],
        ],
        retrieval: [
          'Convert 10-digit NDC 12345-678-90 (5-3-2 format) into the HIPAA 11-digit 5-4-2 billing format.',
          'Distinguish DAW 0, DAW 1, and DAW 2 during prescription claim adjudication.',
        ],
        transfer: 'NDC = 5-4-2 (leading zero ONLY on short segment: 1=Mfr, 2=Drug/Strength, 3=Pkg); DAW 1 = Prescriber, DAW 2 = Patient; COB = Earlier Month/Day!',
        check: {
          prompt: 'A prescriber writes "Brand Medically Necessary — Do Not Substitute" on a Synthroid prescription. Which Dispense As Written (DAW) code must the technician enter for third-party billing?',
          choices: [
            'DAW 1',
            'DAW 0 indicating no product selection restriction was specified',
            'DAW 2 indicating the patient personally requested the brand drug',
            'DAW 4 indicating generic tablets were temporarily out of stock',
          ],
          answerIndex: 0,
          rationale: 'DAW 1 signifies "Substitution not allowed by prescriber," accurately reflecting a prescriber\'s explicit "Brand Medically Necessary" instruction.',
        },
      },
    ],
  },
];

function buildPtceDiagrams(chapters) {
  const specs = [
    {
      id: 'ptce-diag-01',
      unit: 1,
      secIdx: 4,
      title: 'Top-200 Drug Stems, NTI Alerts & USP Storage Temperature Ladder',
      caption: 'Maps core PTCE drug suffixes, high-risk Narrow Therapeutic Index drugs, and exact USP storage bands.',
      asciiDiagram: [
        'HIGH-YIELD STEMS:  -pril (ACEI) | -sartan (ARB) | -olol (Beta-Blocker) | -statin (Lipid) | -prazole (PPI)',
        'NTI WATCHLIST:     Warfarin (INR/Vit K) | Digoxin | Lithium | Phenytoin | Carbamazepine | Levothyroxine',
        'FOOD INTERACTIONS: Grapefruit -> Statins (CYP3A4) | Tyramine -> MAOIs | Alcohol -> Metronidazole',
        '',
        'USP STORAGE TEMPERATURES:',
        '  Freezer:      -25°C to -10°C  (-13°F to 14°F)   [Varicella/MMR; NEVER freeze insulin!]',
        '  Refrigerator:   2°C to   8°C  ( 36°F to 46°F)   [Unopened insulin, vaccines, Augmentin susp]',
        '  Room Temp:     20°C to  25°C  ( 68°F to 77°F)   [Tablets, opened insulin 28d, clarithromycin]',
      ].join('\n'),
      altText: 'Reference chart showing core PTCE drug stems (-pril, -sartan, -olol, -statin, -prazole), Narrow Therapeutic Index watchlist, food-drug interactions, and USP Freezer (-25 to -10 C), Refrigerator (2 to 8 C), and Room Temperature (20 to 25 C) ranges.',
      keyTakeaways: [
        'Never crush Enteric-Coated (EC) or Extended-Release (ER/XR) dosage forms, and keep SL nitroglycerin in original amber glass.',
        'Unopened insulin and vaccines require 2–8°C refrigeration (never frozen), while clarithromycin suspension stays at room temperature.',
      ],
    },
    {
      id: 'ptce-diag-02',
      unit: 2,
      secIdx: 1,
      title: 'Federal Controlled Substance Controls, DEA Checksum & USP Chapters',
      caption: 'Summarizes CSA Schedule I-V limits, 3-step DEA checksum verification, DEA Forms, and USP <795>/<797>/<800>.',
      asciiDiagram: [
        'CSA SCHEDULES:  C-I (No med use) | C-II (0 refills, exact count) | C-III/IV (Max 5 refills / 6 mo) | C-V',
        'DEA CHECKSUM:   [2 Letters: Type + LastNameInitial] + [7 Digits: d1 d2 d3 d4 d5 d6 d7]',
        '                Sum = (d1 + d3 + d5) + 2*(d2 + d4 + d6)  ==>  Ones Digit MUST equal d7!',
        'DEA FORMS:      222/CSOS = C-II Orders | 106 = Theft/Loss (1 bus day) | 41 = Disposal | 224 = Registration',
        'CMEA PSE CAPS:  3.6 g/day  |  9.0 g / 30 days (retail)  |  7.5 g / 30 days (mail-order)',
        'USP CHAPTERS:   <795> Non-Sterile  |  <797> Sterile (POS pressure)  |  <800> Hazardous (NEG pressure)',
      ].join('\n'),
      altText: 'Federal pharmacy compliance grid covering CSA Schedules I-V refill rules, the DEA 7-digit checksum formula, DEA Forms 222/106/41/224, CMEA pseudoephedrine limits (3.6 g/day, 9 g/30d), and USP <795>/<797>/<800>.',
      keyTakeaways: [
        'Schedule II prescriptions allow zero refills and require exact biennial counts; C-III/IV cap at 5 refills within 6 months.',
        'DEA checksum adds odd digits plus twice even digits; non-HD sterile rooms stay positive pressure while HD rooms stay negative.',
      ],
    },
    {
      id: 'ptce-diag-03',
      unit: 3,
      secIdx: 2,
      title: 'USP <797> Cleanroom Cascade, Garbing Sequence & High-Alert Defenses',
      caption: 'Illustrates ISO 5/7/8 sterile cleanroom nesting, dirtiest-to-cleanest garbing, and ISMP safety barriers.',
      asciiDiagram: [
        'USP <797> CLEANROOM CASCADE (Non-Hazardous Sterile — POSITIVE PRESSURE):',
        '  [ISO 8 Ante-Room] ---> [ISO 7 Buffer Room] ---> [ISO 5 PEC / LAFW (Work >= 6 in inside First Air)]',
        '',
        'GARBING ORDER (Dirtiest ---> Cleanest):',
        '  1. Shoe Covers -> 2. Hair/Beard -> 3. Face Mask -> 4. 30s Hand Scrub -> 5. Gown -> 6. Alcohol -> 7. Sterile Gloves',
        '',
        'ISMP SAFETY BARRIERS: Tall Man LASA Labels | Scan EVERY Bottle | 2 Active Patient IDs | Weekly Methotrexate Hard-Stop',
      ].join('\n'),
      altText: 'Diagram of the USP <797> positive-pressure cleanroom cascade (ISO 8 Ante -> ISO 7 Buffer -> ISO 5 PEC), 7-step dirtiest-to-cleanest garbing sequence, and ISMP safety checks.',
      keyTakeaways: [
        'Don sterile garb strictly from dirtiest to cleanest (shoe covers first, sterile gloves last) and sanitize gloves routinely with sterile 70% IPA.',
        'Work at least 6 inches inside ISO Class 5 First Air and never block HEPA airflow upstream of critical sites.',
      ],
    },
    {
      id: 'ptce-diag-04',
      unit: 4,
      secIdx: 2,
      title: 'PTCE Pharmaceutical Calculation Toolkit: Alligation, IV Flow & NDC',
      caption: 'Consolidates Alligation Alternate cross-grid, pediatric dosing, IV drip formulas, and 11-digit NDC padding.',
      asciiDiagram: [
        'ALLIGATION ALTERNATE:   High %  \\       /  (Desired - Low)  = Parts High',
        '                                 Desired %',
        '                        Low  %  /       \\  (High - Desired) = Parts Low',
        '',
        'DILUTION & IV FLOW:     C1*V1 = C2*V2  |  mL/hr = Vol/hr  |  gtt/min = (Vol * DropFactor) / MINUTES',
        'PEDIATRIC DOSING:       lb / 2.2 = kg  |  Clark = (lb/150)*Adult  |  Young = (Age/(Age+12))*Adult',
        'BILLING & NDC (5-4-2):  DAW 0=None, 1=Prescriber, 2=Patient  |  Pad short NDC segment with LEADING zero!',
      ].join('\n'),
      altText: 'Calculation toolkit showing the Alligation Alternate cross diagram, C1V1=C2V2 dilution, IV mL/hr and gtt/min formulas, Clark and Young pediatric rules, DAW 0/1/2 codes, and 5-4-2 NDC zero-padding.',
      keyTakeaways: [
        'Always cross diagonally in Alligation Alternate and convert hours to MINUTES in gravity gtt/min calculations.',
        'Convert 10-digit package NDCs to 11-digit 5-4-2 HIPAA billing format by adding a single LEADING zero to the short segment.',
      ],
    },
  ];

  const diagrams = specs.map((d) => ({
    id: d.id,
    domainId: chapters[d.unit - 1].domainId,
    chapterId: chapters[d.unit - 1].id,
    sectionId: chapters[d.unit - 1].sections[d.secIdx].id,
    title: d.title,
    caption: d.caption,
    format: 'text-diagram',
    asciiDiagram: d.asciiDiagram,
    altText: d.altText,
    requiredForComprehension: false,
    keyTakeaways: d.keyTakeaways,
    references: unitReferences(d.unit),
  }));

  const diagramPlacements = diagrams.map((d) => ({
    diagramId: d.id,
    chapterId: d.chapterId,
    sectionId: d.sectionId,
    position: 'after-table',
    optionalVisual: true,
  }));

  return { diagrams, diagramPlacements };
}

module.exports = {
  PTCE_CHAPTER_SPECS,
  buildPtceDiagrams,
};
