'use strict';

// Study layers for PTCB PTCE Native Learning Library:
// 4 quickReference, 30 glossary, 6 misconceptionRemediationPlaybooks,
// 4 unscored PTCE Pharmacy Workflow & Calculation Workshops, 20 flashcards (back >= 80c),
// 4 memoryAids, 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 timed practiceForms.

const { PTCE_UNITS, TOPIC_SPECS, unitReferences } = require('./ptcb_ptce_blueprint.cjs');

function chId(unitNum) {
  return `ptce-ch-${String(unitNum).padStart(2, '0')}`;
}

function unitId(unitNum) {
  return PTCE_UNITS[unitNum - 1].id;
}

function buildPtceStudyLayers(chapters, items) {
  // 1. Quick Reference Cards (4 — 1 per domain)
  const quickReference = [
    {
      id: 'ptce-qr-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Medications Quick Reference: Top-200 Stems, NTI Drugs & USP Storage',
      formulas: [
        'USP Temperatures: Refrigerator 2-8°C (36-46°F) | Controlled Room Temp 20-25°C (68-77°F) | Freezer -25 to -10°C.',
        'Acetaminophen max = 4,000 mg/day healthy adult (check combo opioids!); Levothyroxine = AM empty stomach 30-60 min.',
      ],
      decisionRules: [
        'NTI Watchlist: Warfarin (consistent Vit K, INR), Digoxin, Lithium, Phenytoin, Carbamazepine, Levothyroxine, Theophylline.',
        'Never crush EC/ER/XR/SR tablets; SL nitroglycerin stays in original amber glass; SABA (albuterol)=rescue, ICS=controller+rinse.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'ptce-qr-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Federal Law Quick Reference: CSA Schedules, DEA Checksum, Forms & USP',
      formulas: [
        'DEA Checksum: (d1+d3+d5) + 2*(d2+d4+d6) -> ones digit MUST equal d7; 2nd letter = prescriber last-name initial.',
        'CMEA Pseudoephedrine Caps: 3.6 g/day | 9 g/30d retail | 7.5 g/30d mail-order (photo ID + 2-yr behind-counter log).',
      ],
      decisionRules: [
        'C-II = 0 refills, exact biennial count, DEA Form 222/CSOS; C-III/IV = max 5 refills in 6 months (exact count if bottle > 1,000).',
        'DEA 106 = Theft/Loss (1 bus day), 41 = Disposal, 224 = Registration; FDA Recall I=Serious/Death, II=Reversible, III=Unlikely harm.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'ptce-qr-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Patient Safety & QA Quick Reference: ISMP, Tall Man, USP <797>/<800> & <795>',
      formulas: [
        'USP <795> Default BUDs: Unpreserved aqueous = 14d fridge | Preserved aqueous = 35d | Non-aqueous = 180d (90d if water-minimal).',
        'USP <797> ISO Cascade: ISO 5 PEC (work >= 6 in inside First Air) -> ISO 7 Buffer -> ISO 8 Ante (POS pressure; HD NEG pressure!).',
      ],
      decisionRules: [
        'Garb dirtiest -> cleanest: Shoe -> Hair -> Mask -> 30s Wash -> Gown -> Alcohol -> Sterile Gloves; clean LAFW back-to-front with 70% IPA.',
        'Hard-stop DAILY oral methotrexate for RA (must be WEEKLY!); scan EVERY bottle; verify 2 active patient IDs; Grad cylinder >= 20% rule.',
      ],
      references: unitReferences(3),
    },
    {
      id: 'ptce-qr-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Order Entry & Calculations Quick Reference: Days\' Supply, Alligation, IV & Billing',
      formulas: [
        'Days\' Supply: Total Qty / Max Daily Dose | U-100 = 100 u/mL | Eye drops = 20 gtt/mL (x2 for OU!) | 1 kg = 2.2 lb.',
        'C1V1=C2V2 | Alligation: Parts High=(D-L), Parts Low=(H-D) | gtt/min=(Vol*DF)/MIN | Clark=(lb/150)*Ad | Young=(Age/(Age+12))*Ad.',
      ],
      decisionRules: [
        'Joint Commission Do-Not-Use: ALWAYS leading zero (0.5 mg), NEVER trailing zero (5.0 mg), spell out unit/daily/every other day.',
        'DAW 0=None, 1=Prescriber, 2=Patient; 11-digit NDC = 5-4-2 (pad short segment with LEADING zero); COB Birthday = earlier month/day.',
      ],
      references: unitReferences(4),
    },
  ];

  // 2. Glossary (30 terms)
  const glossarySpecs = [
    [1, 'Narrow Therapeutic Index (NTI)', 'Medications (warfarin, digoxin, lithium, phenytoin, levothyroxine) with a narrow margin between effective dose and serious toxicity.'],
    [1, 'FDA Boxed Warning', 'The strictest FDA labeling alert (formerly Black Box Warning) flagging life-threatening adverse reactions or mandatory restrictions.'],
    [1, 'Enteric-Coated (EC) Tablet', 'Acid-resistant coated oral tablet engineered to bypass the stomach and dissolve in the small intestine—must never be crushed or chewed.'],
    [1, 'Extended-Release (ER/XR/SR)', 'Modified-release formulation metering medication over 12–24 hours; crushing destroys release kinetics and risks fatal dose dumping.'],
    [1, 'Sublingual Administration', 'Placing a tablet (e.g., nitroglycerin) under the tongue for rapid vascular absorption directly into systemic circulation bypassing first-pass metabolism.'],
    [1, 'CYP3A4 Grapefruit Interaction', 'Irreversible inhibition of intestinal CYP3A4 by grapefruit furanocoumarins, elevating blood levels of statins like simvastatin to toxic levels.'],
    [1, 'Reconstitution', 'Adding a measured volume of purified water (or sterile diluent for injectables) to a dry drug powder to form a uniform suspension or solution.'],
    [1, 'Therapeutic Equivalence (AB Rating)', 'FDA Orange Book designation confirming a generic drug is pharmaceutically equivalent and bioequivalent to the reference brand drug.'],
    [2, 'Controlled Substances Act (CSA)', 'Federal statute dividing controlled substances into Schedules I through V based on accepted medical use, abuse potential, and dependence risk.'],
    [2, 'DEA Number Checksum', 'Seven-digit algorithmic check verifying prescriber DEA validity: (d1+d3+d5) + 2*(d2+d4+d6) must end in digit d7.'],
    [2, 'DEA Form 222 & CSOS', 'Single-sheet paper form (and electronic Controlled Substance Ordering System equivalent) required to order or transfer Schedule II drugs.'],
    [2, 'DEA Form 106', 'Mandatory federal form submitted to report theft or significant unexplained loss of controlled substances (written notice within 1 business day).'],
    [2, 'DEA Form 41', 'Official registrant record documenting witnessed destruction or disposal of expired or unusable controlled substances.'],
    [2, 'OBRA \'90', 'Federal law requiring patient medication profiles, prospective Drug Utilization Review (DUR), and pharmacist offers to counsel patients.'],
    [2, 'CMEA (Pseudoephedrine Limits)', 'Combat Methamphetamine Epidemic Act capping retail OTC pseudoephedrine at 3.6 g/day and 9 g/30 days (7.5 g/30d mail-order) with ID logbook.'],
    [2, 'FDA Recall Classes I, II & III', 'Severity tiers ranking drug recalls from Class I (reasonable probability of serious harm/death) to Class II (reversible) and Class III (unlikely harm).'],
    [2, 'USP <795> / <797> / <800>', 'Core U.S. Pharmacopeia compounding standards governing non-sterile (<795>), sterile (<797>), and NIOSH hazardous drug (<800>) preparations.'],
    [3, 'ISMP High-Alert Medications', 'Drugs (insulins, anticoagulants, opioids, weekly oral methotrexate, chemotherapy) carrying extreme risk of catastrophic harm when used in error.'],
    [3, 'Tall Man Lettering', 'FDA/ISMP capitalization of dissimilar mid-word letters (e.g., hydrALAZINE vs. hydrOXYzine) to prevent look-alike/sound-alike selection errors.'],
    [3, 'ISO Class 5 First Air', 'Unidirectional HEPA-filtered air inside a Primary Engineering Control (<= 3,520 particles >= 0.5 microns/m³) that must reach critical sites unobstructed.'],
    [3, 'Coring', 'Slicing small rubber particles from a vial stopper into a sterile preparation—prevented by piercing bevel-up at 45° and rotating to 90°.'],
    [3, 'Geometric Dilution', 'Stepwise equal-part blending of a potent active ingredient into a larger base, doubling incorporated volume each round for uniform potency.'],
    [3, 'Levigation', 'Reducing insoluble powder particle size on an ointment slab by rubbing into a smooth paste using a small amount of non-solvent levigating agent.'],
    [3, 'FEFO (First Expired, First Out)', 'Inventory rotation rule ensuring shortest-dated stock bottles are positioned forward and dispensed first to minimize waste and expired fills.'],
    [4, 'Joint Commission Do-Not-Use List', 'Mandatory safety list banning error-prone abbreviations (U, IU, QD, QOD, trailing zeros like 5.0 mg, naked decimals like .5 mg).'],
    [4, 'Alligation Alternate', 'Cross-grid pharmaceutical math method calculating exact parts of a high- and low-concentration stock needed to prepare an intermediate strength.'],
    [4, 'Clark\'s & Young\'s Pediatric Rules', 'Classic pediatric dose estimates: Clark\'s uses weight (lb/150 × Adult Dose) and Young\'s uses age (Age/(Age+12) × Adult Dose).'],
    [4, 'Microdrip Tubing (60 gtt/mL)', 'Precision IV administration set delivering 60 drops per mL so the gravity drip rate in gtt/min equals the hourly infusion rate in mL/hr.'],
    [4, 'DAW (Dispense As Written) Codes', 'NCPDP billing codes (0–9) explaining product selection: DAW 0 (none), DAW 1 (prescriber brand mandate), DAW 2 (patient brand request).'],
    [4, '11-Digit NDC (5-4-2 Format)', 'HIPAA standard billing drug identifier padded with a single leading zero on the short segment (Manufacturer 5 - Product 4 - Package 2).'],
  ];
  const glossary = glossarySpecs.map(([u, term, definition], idx) => ({
    id: `ptce-gl-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(u),
    chapterId: chId(u),
    term,
    definition,
    references: unitReferences(u),
  }));

  // 3. Misconception Remediation Playbooks (6)
  const misconceptionRemediationPlaybooks = [
    {
      id: 'ptce-play-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Eliminating Top-200 LASA, NTI & Storage Temperature Errors',
      misconception: 'Swapping ER/IR salts, refrigerating all reconstituted liquids, or misreading grapefruit vs. vitamin K food interactions.',
      diagnosticSignal: 'Missed Domain 1 items involving drug stems, NTI drugs, insulin classes, or USP 2–8°C vs. 20–25°C storage.',
      remediationSteps: [
        'Anchor stems (-pril, -sartan, -olol, -statin, -prazole, -flozin) and verify exact salt/release suffix (metoprolol tartrate IR vs. succinate ER).',
        'Separate food interactions cleanly: Vitamin K = warfarin consistency; Grapefruit = CYP3A4 statins; Tyramine = MAOIs; Alcohol = metronidazole.',
        'Lock USP storage ranges: Fridge = 2–8°C (36–46°F, NEVER freeze insulin/vaccines); Room = 20–25°C (68–77°F, clarithromycin/opened insulin 28d).',
      ],
      targetItemIds: items.filter((i) => i.domainId === unitId(1)).slice(0, 6).map((i) => i.id),
      references: unitReferences(1),
    },
    {
      id: 'ptce-play-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Mastering CSA Schedules, DEA Checksums, Forms & CMEA Caps',
      misconception: 'Mixing up DEA Forms 222/106/41, forgetting to double even digits in DEA checksums, or confusing C-II and C-III/IV refill rules.',
      diagnosticSignal: 'Missed Domain 2 items on DEA math, controlled inventory counts, OBRA \'90 scope, or CMEA pseudoephedrine limits.',
      remediationSteps: [
        'Run every DEA checksum methodically: (d1 + d3 + d5) + 2*(d2 + d4 + d6) -> ones digit must match d7, and 2nd letter matches prescriber last name.',
        'Drill DEA forms: 222/CSOS = C-II orders; 106 = theft/loss (1 business day); 41 = destruction; 224 = pharmacy registration.',
        'Memorize CMEA caps (3.6 g/day, 9 g/30d retail, 7.5 g/30d mail) and OBRA \'90 boundary (techs offer counseling; pharmacists counsel).',
      ],
      targetItemIds: items.filter((i) => i.domainId === unitId(2)).slice(0, 6).map((i) => i.id),
      references: unitReferences(2),
    },
    {
      id: 'ptce-play-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Hardening ISMP High-Alert, Tall Man & Error-Prevention Workflows',
      misconception: 'Missing daily oral methotrexate hard stops, double-scanning one stock bottle, or relying on passive yes/no pick-up checks.',
      diagnosticSignal: 'Missed Domain 3 safety items on Tall Man lettering, high-alert meds, barcode verification, or MERP reporting.',
      remediationSteps: [
        'Flag non-oncologic oral methotrexate entered DAILY immediately (must be ONCE WEEKLY!) and isolate ISMP high-alert insulins/anticoagulants.',
        'Require two ACTIVE patient identifiers (patient states name + DOB) at drop-off and pick-up, and scan EVERY stock bottle poured.',
        'Report near-misses and errors to ISMP MERP for system Root Cause Analysis (RCA) and FDA MedWatch for adverse drug events.',
      ],
      targetItemIds: items.filter((i) => i.domainId === unitId(3)).slice(0, 6).map((i) => i.id),
      references: unitReferences(3),
    },
    {
      id: 'ptce-play-04',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Perfecting USP <797>/<800> Aseptic Garbing, Cleanrooms & <795> BUDs',
      misconception: 'Donning sterile gloves before shoe covers, reversing positive vs. negative pressure rooms, or misapplying the 20% graduate rule.',
      diagnosticSignal: 'Missed Domain 3 compounding items on ISO 5/7/8 pressure, LAFW cleaning, coring, geometric dilution, or BUD days.',
      remediationSteps: [
        'Garb strictly dirtiest -> cleanest (Shoe, Hair, Mask, 30s Wash, Gown, Alcohol Rub, Sterile Gloves) and work >= 6 inches inside ISO 5 First Air.',
        'Non-hazardous sterile rooms (<797>) = POSITIVE pressure + Horizontal LAFW; Hazardous rooms (<800>) = NEGATIVE pressure + vented BSC + double chemo gloves.',
        'Apply USP <795> BUDs (14d unpreserved aqueous fridge, 35d preserved aqueous, 180d non-aqueous) and keep cylinder volume >= 20% capacity.',
      ],
      targetItemIds: items.filter((i) => i.domainId === unitId(3)).slice(24, 30).map((i) => i.id),
      references: unitReferences(3),
    },
    {
      id: 'ptce-play-05',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Zero-Error Days\' Supply, Alligation, Pediatric & IV Flow Math',
      misconception: 'Using minimum PRN doses, forgetting x2 eyes for OU drops, crossing alligation backwards, or dividing gtt/min by hours.',
      diagnosticSignal: 'Missed Domain 4 math items on insulin pens, ophthalmic drops, C1V1=C2V2, alligation, Clark/Young rules, or IV rates.',
      remediationSteps: [
        'For PRN range Sigs ALWAYS divide by MAXIMUM daily dose; convert U-100 = 100 units/mL and eye drops = 20 gtt/mL (double for OU!).',
        'Cross diagonally on Alligation Alternate (High gets Desired−Low; Low gets High−Desired) and verify total volume sums cleanly.',
        'Convert lb ÷ 2.2 = kg first, check SINGLE vs. DAILY pediatric dose, and always put MINUTES in the gtt/min denominator!',
      ],
      targetItemIds: items.filter((i) => i.domainId === unitId(4)).slice(12, 18).map((i) => i.id),
      references: unitReferences(4),
    },
    {
      id: 'ptce-play-06',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Clean Sig Decoding, Do-Not-Use Catching, DAW Codes & 11-Digit NDCs',
      misconception: 'Confusing AD/AS/AU (ear) with OD/OS/OU (eye), padding NDCs with trailing zeros, or misusing DAW 1 vs. DAW 2.',
      diagnosticSignal: 'Missed Domain 4 order-entry items on Latin abbreviations, trailing zeros, DAW codes, COB Birthday Rule, or 5-4-2 NDCs.',
      remediationSteps: [
        'Keep O = Optic (eye) vs. A = Aural (ear) airtight, always add leading zeros (0.5 mg), and reject trailing zeros (5.0 mg) or naked U/QD.',
        'Pad 10-digit package NDCs to 11-digit 5-4-2 by inserting ONE leading zero into whichever segment (1st, 2nd, or 3rd) is short.',
        'Assign DAW 1 strictly for Prescriber brand mandate, DAW 2 for Patient brand request, and use earlier calendar Month/Day for COB primary.',
      ],
      targetItemIds: items.filter((i) => i.domainId === unitId(4)).slice(48, 54).map((i) => i.id),
      references: unitReferences(4),
    },
  ];

  // 4. Unscored PTCE Pharmacy Workflow & Calculation Workshops (4 — 100% unique fields)
  const constructedResponseWorkshops = [
    {
      id: 'ptce-ws-01',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Workshop 1: Prescription Sig Decoding & Days\'-Supply Audit',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 25,
      prompt: 'At order entry you receive three prescriptions for one patient: (Rx 1) Latanoprost 0.005% 2.5 mL bottle, Sig "i gtt OU QHS"; (Rx 2) Insulin glargine U-100 carton of 5 pens (3 mL/pen), Sig "30 units SubQ QHS"; (Rx 3) Ibuprofen 600 mg #90, Sig "i-ii tabs PO q6h prn pain" with prescriber note "Brand Not Required — Patient Requests Generic." Package NDC for Rx 3 is 0591-3466-01 (4-4-2).',
      taskParts: [
        '(a) Decode all three Sigs into clear, Joint-Commission-compliant plain English directions free of error-prone abbreviations',
        '(b) Compute exact billable Days\' Supply for Rx 1 (20 gtt/mL), Rx 2 (100 units/mL), and Rx 3 (using maximum daily PRN rule)',
        '(c) Convert Rx 3\'s 10-digit package NDC (0591-3466-01) into 11-digit HIPAA 5-4-2 billing format and select the exact DAW code',
      ],
      planningFrame: [
        'Sig Decoding: Rx 1 = "Instill 1 drop into BOTH eyes once daily at bedtime"; Rx 2 = "Inject 30 units subcutaneously once daily at bedtime" (spell out "units", never "U"!); Rx 3 = "Take 1 to 2 tablets by mouth every 6 hours as needed for pain"',
        'Days\' Supply Math: Rx 1 = (2.5 mL x 20 gtt/mL) / (1 gtt x 2 eyes) = 50 / 2 = 25 days; Rx 2 = (5 x 3 mL x 100 units/mL) / 30 = 1,500 / 30 = 50 days (verify 28-day per-pen room-temp stability—5 pens x 28d = 140d max, so 50 days is valid!); Rx 3 = 90 / (2 x 4) = 90 / 8 = 11.25 -> 11 days',
        'NDC & DAW: 0591-3466-01 is 4-4-2 -> insert leading zero into Segment 1 -> 00591-3466-01; generic permitted and dispensed -> DAW 0',
      ],
      successCriteria: [
        'Translates OU, QHS, SubQ, PO, q6h, and PRN into plain patient language while spelling out "units" and eliminating trailing zeros',
        'Calculates exact Days\' Supply: Rx 1 = 25 days, Rx 2 = 50 days, and Rx 3 = 11 days (rounding 11.25 down using max 8 tabs/day)',
        'Pads NDC 0591-3466-01 accurately to 00591-3466-01 (5-4-2) with a leading zero in segment 1 and selects DAW 0',
      ],
      sampleOutline: [
        '1. Plain-Language Sigs: Write "Instill 1 drop into both eyes at bedtime" (Rx 1), "Inject 30 units under the skin at bedtime" (Rx 2), and "Take 1 to 2 tablets by mouth every 6 hours as needed for pain" (Rx 3).',
        '2. Days\' Supply Audit: Rx 1 = 50 drops / 2 drops per day = 25 days; Rx 2 = 1,500 units / 30 units per day = 50 days (each pen lasts 10 days, well inside 28-day opened stability); Rx 3 = 90 / 8 max tabs/day = 11 days.',
        '3. Billing Verification: Zero-pad the 4-digit labeler code with a leading zero to 00591-3466-01 (5-4-2) and adjudicate with DAW 0.',
      ],
      commonPitfalls: [
        'Forgetting to double eye-drop usage for OU (both eyes), falsely billing Rx 1 as 50 days instead of 25 days',
        'Dividing Rx 3 by minimum 4 tablets/day instead of maximum 8 tablets/day, triggering an insurance clawback',
        'Adding a trailing zero to NDC segment 1 (05910-3466-01) instead of a leading zero (00591-3466-01)',
      ],
      references: unitReferences(4),
    },
    {
      id: 'ptce-ws-02',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Workshop 2: Alligation, Dilution & Pediatric Dosing Drill Sheet',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 25,
      prompt: 'In an inpatient compounding shift you must verify three calculations before pharmacist sign-off: (Calc A) Prepare 400 g of 2.5% hydrocortisone ointment by blending 5% stock ointment and 1% stock ointment; (Calc B) Compute a single oral amoxicillin dose (in mL of 250 mg/5 mL suspension) for a 33-lb child ordered 40 mg/kg/day divided twice daily; (Calc C) Calculate gravity drip rate (gtt/min) and pump rate (mL/hr) for 1,000 mL D5NS infusing over 8 hours through 15 gtt/mL tubing.',
      taskParts: [
        '(a) Set up the Alligation Alternate grid for Calc A and solve for exact grams of 5% ointment and 1% ointment needed',
        '(b) Convert the child\'s weight to kg in Calc B, determine total daily mg, single dose mg, and exact mL per dose',
        '(c) Calculate both hourly pump rate (mL/hr) and whole-number gravity drip rate (gtt/min) for Calc C',
      ],
      planningFrame: [
        'Calc A (Alligation Alternate): High 5%, Low 1%, Desired 2.5% -> Parts 5% = 2.5 - 1 = 1.5; Parts 1% = 5 - 2.5 = 2.5; Total = 4.0 parts -> 5% needed = (1.5 / 4) x 400 = 150 g; 1% needed = (2.5 / 4) x 400 = 250 g (check: 150 + 250 = 400 g; 7.5g + 2.5g = 10g / 400g = 2.5%!)',
        'Calc B (Pediatric Amoxicillin): 33 lb / 2.2 = 15 kg -> Daily dose = 15 kg x 40 mg/kg = 600 mg/day -> Single BID dose = 600 / 2 = 300 mg -> Volume = 300 mg / (50 mg/mL) = 6 mL per dose',
        'Calc C (IV Rate): Pump = 1,000 mL / 8 hr = 125 mL/hr; Gravity = (1,000 mL x 15 gtt/mL) / (8 x 60 min) = 15,000 / 480 = 31.25 -> 31 gtt/min',
      ],
      successCriteria: [
        'Computes exactly 150 g of 5% ointment and 250 g of 1% ointment (and proves active drug equals 10 g = 2.5% of 400 g)',
        'Converts 33 lb -> 15 kg, divides daily 600 mg by 2 for 300 mg single dose, and converts cleanly to 6 mL per dose',
        'Computes 125 mL/hr and converts 8 hours to 480 minutes to yield 31 gtt/min accurately',
      ],
      sampleOutline: [
        '1. Alligation Proof: Parts 5% = 1.5, Parts 1% = 2.5 (4 parts total). Multiply by 400 g: 150 g of 5% ointment + 250 g of 1% ointment = 400 g of 2.5% ointment.',
        '2. Pediatric Suspension: 33 lb ÷ 2.2 = 15 kg × 40 mg/kg/day = 600 mg/day ÷ 2 = 300 mg per dose. At 250 mg/5 mL (50 mg/mL), draw 6 mL per dose.',
        '3. IV Infusion Rates: Pump setting = 1,000 / 8 = 125 mL/hr. Gravity set = (1,000 × 15) / 480 minutes = 31.25 -> set roller clamp to 31 gtt/min.',
      ],
      commonPitfalls: [
        'Crossing the alligation parts backward (mixing 250 g of 5% + 150 g of 1%, which yields 3.5% instead of 2.5%)',
        'Giving the child the full daily 12 mL (600 mg) twice a day instead of dividing by 2 for 6 mL (300 mg) per dose',
        'Dividing 15,000 drops by 8 hours instead of 480 minutes in the gravity drip formula',
      ],
      references: unitReferences(4),
    },
    {
      id: 'ptce-ws-03',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Workshop 3: Controlled Substance DEA Verification & USP <797>/<800> Compliance Log',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 25,
      prompt: 'During morning shift you audit two compliance events: (Event 1) A new Schedule II morphine prescription signed by Dr. Jane Miller lists DEA number FM4728191 alongside a refill request on a 7-month-old Schedule IV lorazepam Rx with 1 refill remaining, plus an unexplained shortage of 40 oxycodone 10 mg tablets; (Event 2) An oncology technician prepares sterile IV cyclophosphamide (a NIOSH hazardous antineoplastic).',
      taskParts: [
        '(a) Validate Dr. Miller\'s DEA number FM4728191 using prefix/last-name and 7-digit checksum math, evaluate the 7-month-old C-IV refill, and select the mandatory DEA form for the 40-tablet C-II theft/loss',
        '(b) Specify the exact USP <800> facility pressure, Primary Engineering Control (PEC), garbing sequence, and PPE required to compound IV cyclophosphamide safely',
        '(c) Contrast non-hazardous USP <797> positive-pressure LAFW workflows against USP <800> negative-pressure hazardous containment',
      ],
      planningFrame: [
        'DEA & CSA Audit: FM4728191 -> F=practitioner, M=Miller (matches!), Odds (4+2+1)=7, 2*(Evens 7+8+9)=2*24=48, Total=55 -> last digit 5 != 1? WAIT check: 4+2+1=7, 7+8+9=24*2=48, 7+48=55 -> FM4728195 is valid, wait check FM4728191: digits d0=4,d1=7,d2=2,d3=8,d4=1,d5=9 -> (4+2+1)+2*(7+8+9)=7+48=55 -> last digit is 5! Let\'s verify DEA number in prompt carefully: FM4728195 is valid; if FM4728191 appears on Rx, checksum FAILS (5 != 1) -> alert pharmacist immediately! Also C-IV lorazepam expired at 6 months (cannot fill at 7 months!); 40-tab C-II shortage -> DEA Form 106 (written notice within 1 business day)',
        'USP <800> Chemo Controls: ISO 7 NEGATIVE-pressure HD buffer room, externally vented Class II Biological Safety Cabinet (BSC) or CACI, Closed-System Transfer Device (CSTD), double ASTM D6978 chemo gloves, impervious HD gown, dirtiest->cleanest garbing',
        'USP <797> vs <800>: Non-HD sterile = POSITIVE pressure + Horizontal LAFW (keeps outside microbes OUT); HD sterile = NEGATIVE pressure + vertical vented BSC (keeps toxic chemo vapors IN)',
      ],
      successCriteria: [
        'Computes the exact DEA checksum (4+2+1) + 2*(7+8+9) = 55 -> expects check digit 5, flagging FM4728191 as INVALID for immediate pharmacist escalation',
        'Identifies that the 7-month-old C-IV prescription is expired past the 6-month federal CSA limit and assigns DEA Form 106 for the 40-tablet C-II shortage',
        'Specifies USP <800> negative-pressure room, externally vented BSC, CSTD, and double chemo gloves vs. USP <797> positive-pressure LAFW',
      ],
      sampleOutline: [
        '1. Controlled Substance Audit: Checksum on FM4728191 gives (4+2+1) + 2(7+8+9) = 7 + 48 = 55 (check digit must be 5, not 1) -> flag invalid DEA to pharmacist! Decline the 7-month-old C-IV refill (CSA expires C-III/IV at 6 months) and initiate DEA Form 106 within 1 business day for the missing 40 oxycodone tablets.',
        '2. USP <800> Hazardous Compounding: Compound IV cyclophosphamide strictly inside a NEGATIVE-pressure ISO 7 HD room using an externally vented vertical BSC, CSTD, impervious gown, and double chemo gloves.',
        '3. Pressure Contrast: Positive pressure protects non-hazardous <797> CSPs from outside contaminants, whereas negative pressure contains hazardous <800> aerosols safely.',
      ],
      commonPitfalls: [
        'Passing DEA number FM4728191 without executing the checksum arithmetic (missing that 7 + 48 = 55 ends in 5, not 1)',
        'Processing a Schedule IV refill at Month 7 merely because "1 refill remains" (6-month federal cutoff overrides remaining refills)',
        'Compounding hazardous cyclophosphamide in a positive-pressure horizontal LAFW that blows antineoplastic aerosols toward the operator',
      ],
      references: unitReferences(2),
    },
    {
      id: 'ptce-ws-04',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Workshop 4: ISMP High-Alert & LASA Medication Safety Review',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 25,
      prompt: 'During a community pharmacy quality review you catch four potential hazards: (1) An e-prescription for rheumatoid arthritis reads "methotrexate 15 mg PO DAILY #30"; (2) Bottles of hydralazine 25 mg and hydroxyzine 25 mg sit side by side in the same shelf bin; (3) A busy cashier hands a refill bag out after asking "Are you David Chen?" without checking date of birth; (4) A technician counts sulfamethoxazole/trimethoprim tablets and immediately pours lisinopril onto the uncleaned tray.',
      taskParts: [
        '(a) Identify the immediate high-alert safety intervention required for the daily rheumatoid arthritis methotrexate order',
        '(b) Design concrete ISMP LASA shelf controls (Tall Man lettering, barcode verification, physical separation) for hydralazine vs. hydroxyzine',
        '(c) Correct both the pick-up identification workflow and the counting-tray cross-contamination hazard, identifying which external program collects anonymized error/near-miss reports',
      ],
      planningFrame: [
        'High-Alert Methotrexate: Hard-stop immediately and escalate to pharmacist—non-oncologic methotrexate is strictly ONCE WEEKLY; daily dispensing causes fatal pancytopenia/mucositis',
        'LASA Controls: Apply FDA/ISMP Tall Man labels (hydrALAZINE vs. hydrOXYzine), separate physically into non-adjacent bins, enforce mandatory barcode scanning of every stock bottle poured',
        'Pick-up & Cross-Contamination QA: Replace passive yes/no questions with 2 ACTIVE identifiers (patient states full name + DOB); wipe counting tray/spatula with 70% IPA after every sulfa/penicillin count; submit anonymized near-miss learnings to ISMP MERP under Just Culture RCA',
      ],
      successCriteria: [
        'Recognizes daily rheumatoid arthritis methotrexate as a lethal ISMP high-alert error requiring immediate pharmacist escalation to verify weekly dosing',
        'Applies exact Tall Man capitalization (hydrALAZINE vs. hydrOXYzine), physical separation, and mandatory barcode scanning',
        'Mandates two active patient identifiers at pick-up, 70% IPA tray cleaning after sulfa drugs, and ISMP MERP reporting for system RCA',
      ],
      sampleOutline: [
        '1. High-Alert Hard-Stop: Hold "methotrexate 15 mg PO daily" immediately and escalate to the pharmacist—rheumatoid arthritis dosing is strictly ONCE WEEKLY to prevent fatal bone-marrow suppression.',
        '2. LASA Separation: Relabel bins with Tall Man lettering (hydrALAZINE vs. hydrOXYzine), physically separate their shelf locations, and require barcode scanning of every bottle used.',
        '3. Counter & QA Fixes: Require every pick-up customer to state full name and DOB actively, sanitize trays with 70% IPA immediately after sulfa/penicillin counts, and report near-misses to ISMP MERP.',
      ],
      commonPitfalls: [
        'Typing methotrexate 15 mg daily as written without flagging the non-oncologic weekly-dosing hard stop',
        'Assuming passive "Are you David Chen?" confirmation satisfies two-identifier safety verification',
        'Reporting routine near-miss dispensing traps to DEA Form 106 instead of ISMP MERP',
      ],
      references: unitReferences(3),
    },
  ];

  // 5. Flashcards (20 — 1 per topic, every back >= 80c)
  const flashcardSpecs = [
    [1, 'Map -pril, -sartan, -olol, -statin, -prazole, and -flozin to their therapeutic drug classes.', '-pril = ACE inhibitor (lisinopril); -sartan = ARB (losartan); -olol = beta-blocker (metoprolol); -statin = lipid lowering (atorvastatin); -prazole = PPI (omeprazole); -flozin = SGLT2 inhibitor (empagliflozin).'],
    [1, 'Contrast furosemide vs. spironolactone potassium effects and rapid vs. basal insulin onset.', 'Furosemide (loop) and HCTZ (thiazide) waste potassium, while spironolactone spares potassium; insulin lispro/aspart are rapid mealtime insulins, whereas insulin glargine/degludec are 24-hour basal insulins.'],
    [1, 'State the max healthy-adult acetaminophen dose, SABA vs. ICS inhaler roles, and tetracycline interactions.', 'Healthy adult acetaminophen cap is 4,000 mg/day (hepatotoxicity risk); albuterol (SABA) is rescue while fluticasone (ICS) is daily controller (rinse mouth for thrush); doxycycline/cipro chelate Ca/Fe/Mg/Al and cause photosensitivity.'],
    [1, 'List 6 classic Narrow Therapeutic Index (NTI) drugs and match Grapefruit, Vitamin K, and Tyramine.', 'NTI watchlist: warfarin, digoxin, lithium, phenytoin, carbamazepine, and levothyroxine. Grapefruit inhibits CYP3A4 (statins), consistent Vitamin K stabilizes warfarin INR, and tyramine triggers hypertensive crisis with MAOIs.'],
    [1, 'State USP Refrigerator and Controlled Room Temperature ranges and explain Do-Not-Crush dosage forms.', 'USP Refrigerator is 2–8°C (36–46°F; never freeze insulin/vaccines) and Controlled Room Temp is 20–25°C (68–77°F). Never crush EC, ER/XR/SR, or sublingual tablets (risks dose dumping); store SL nitroglycerin in original amber glass.'],
    [2, 'Recite federal Controlled Substances Act refill limits and biennial inventory counting rules.', 'C-II allows ZERO refills and ALWAYS requires an exact count; C-III/IV allow max 5 refills within 6 months and may be estimated at biennial (every 2 yr) inventory UNLESS the stock bottle exceeds 1,000 units.'],
    [2, 'Write the DEA number validation checksum formula and match DEA Forms 222, 106, 41, and 224.', 'DEA Checksum: (d1+d3+d5) + 2*(d2+d4+d6) -> ones digit must equal d7 (2nd letter = prescriber last name). Form 222/CSOS = C-II orders; Form 106 = theft/loss (1 bus day); Form 41 = destruction; Form 224 = pharmacy registration.'],
    [2, 'State OBRA \'90 technician vs. pharmacist boundaries and exact CMEA pseudoephedrine caps.', 'Under OBRA \'90, technicians may OFFER counseling, but ONLY pharmacists provide clinical counseling and DUR resolution. CMEA caps OTC pseudoephedrine at 3.6 g/day, 9 g/30d retail, and 7.5 g/30d mail-order with photo ID and 2-yr logbook.'],
    [2, 'Contrast FDA Recall Classes I, II, and III and name two PPPA child-resistant cap exemptions.', 'Class I = reasonable probability of serious harm/death; Class II = temporary/reversible harm; Class III = unlikely to cause harm (label defect). PPPA exempts sublingual nitroglycerin, mnemonic oral contraceptives, and patient blanket waivers.'],
    [2, 'Match USP <795>, <797>, and <800> to compounding scope and contrast positive vs. negative room pressure.', 'USP <795> = non-sterile compounding; USP <797> = sterile CSPs (POSITIVE-pressure cleanroom keeps dirt out); USP <800> = NIOSH hazardous drugs (NEGATIVE-pressure room + externally vented BSC + double chemo gloves keep toxins in).'],
    [3, 'Name 5 ISMP High-Alert drug classes and explain the critical oral methotrexate weekly-dosing rule.', 'ISMP high-alert classes: insulins, anticoagulants, opioids, chemotherapy, and oral methotrexate. Non-oncologic methotrexate (RA/psoriasis) is strictly ONCE WEEKLY—daily dosing causes fatal bone-marrow suppression!'],
    [3, 'List the core error-prevention checks at pick-up and fill, and contrast ISMP MERP vs. FDA MedWatch.', 'Verify TWO active patient identifiers (patient states full name + DOB) at drop-off/pick-up and scan EVERY stock bottle poured. Report medication errors/near-misses to ISMP MERP (system RCA) and adverse events/defects to FDA MedWatch.'],
    [3, 'Recite the USP <797> garbing order, LAFW First Air 6-inch rule, and bevel-up coring prevention.', 'Garb dirtiest -> cleanest: Shoe -> Hair -> Mask -> 30s Wash -> Gown -> Alcohol -> Sterile Gloves. Work >= 6 inches inside ISO 5 First Air, clean back-to-front with sterile 70% IPA, and pierce stoppers bevel-up at 45° -> 90°.'],
    [3, 'Contrast glass vs. porcelain mortars, levigation vs. geometric dilution, and the 20% cylinder rule.', 'Porcelain/Wedgewood grinds powders; smooth glass mixes liquids/staining dyes. Levigation makes a smooth paste with oil/glycerin; geometric dilution doubles equal parts for uniform potency; graduated cylinder volume must be >= 20% capacity.'],
    [3, 'Explain FEFO rotation, USP MM/YYYY expiration dating, and penicillin/sulfa tray-cleaning QA.', 'FEFO = First Expired, First Out; a printed MM/YYYY date stays valid through the LAST day of that month. Wipe manual counting trays with 70% IPA after every penicillin or sulfonamide count to prevent allergic cross-contamination.'],
    [4, 'Decode OD/OS/OU vs. AD/AS/AU and recite The Joint Commission\'s leading/trailing zero rules.', 'O = Optic (OD right, OS left, OU both eyes); A = Aural (AD right, AS left, AU both ears). ALWAYS write leading zeros (0.5 mg), NEVER write trailing zeros (5.0 mg), and spell out "unit", "daily", and "every other day."'],
    [4, 'State the PRN days\'-supply rule and key unit factors for U-100 insulin and ophthalmic drops.', 'Always divide total quantity by MAXIMUM daily PRN dose (rounding down whole days). U-100 insulin = 100 units/mL (3 mL pen = 300 units; check 28-day open stability); ophthalmic drops = 20 drops/mL (double usage for OU!).'],
    [4, 'Write the dilution formula (C1V1=C2V2), % w/v definition, ratio 1:1,000, and Alligation Alternate.', '% w/v = grams per 100 mL (1% = 10 mg/mL); 1:1,000 = 0.1% = 1 mg/mL; C1V1 = C2V2 dilutes one stock with 0% diluent. Alligation Alternate crosses diagonally: Parts High = Desired − Low; Parts Low = High − Desired.'],
    [4, 'Recite pediatric Clark\'s, Young\'s, and BSA formulas plus IV gravity gtt/min and microdrip rules.', 'Convert lb ÷ 2.2 = kg first; Clark = (lb/150)×Adult; Young = (Age/(Age+12))×Adult; BSA = (m²/1.73)×Adult. IV gtt/min = (Vol mL × DropFactor) / MINUTES; microdrip = 60 gtt/mL so gtt/min equals mL/hr!'],
    [4, 'Distinguish DAW 0, 1, and 2, explain 11-digit 5-4-2 NDC padding, and state the COB Birthday Rule.', 'DAW 0 = no selection, DAW 1 = prescriber brand mandate, DAW 2 = patient requested brand. Pad 10-digit package NDCs to 11-digit 5-4-2 with ONE LEADING zero on the short segment; COB primary parent has the earlier calendar Month/Day birthday.'],
  ];
  const flashcards = flashcardSpecs.map(([u, front, back], idx) => ({
    id: `ptce-fc-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(u),
    chapterId: chId(u),
    topicId: TOPIC_SPECS[idx].id,
    reviewStatus: 'source-reviewed-editorial-pass',
    front,
    back,
    references: unitReferences(u),
  }));

  // 6. Memory Aids (4 — 1 per domain)
  const memoryAids = [
    {
      id: 'ptce-ma-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'NTI Drugs, Storage & Do-Not-Crush Recall Cue',
      mnemonic: 'W-D-L-P-C-L Watches NTI; Fridge 2-8°C Never Freezes Insulin; EC/ER Never Crushed',
      explanation: 'Warfarin, Digoxin, Lithium, Phenytoin, Carbamazepine, and Levothyroxine demand strict NTI vigilance; USP refrigeration is 2–8°C (36–46°F), and EC/ER/SL tablets are never crushed.',
      references: unitReferences(1),
    },
    {
      id: 'ptce-ma-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'DEA Forms, Checksum & CMEA Limit Mnemonic',
      mnemonic: '222 Orders C-II, 106 Calls Cops, 41 Destroys; Odds + 2xEvens = d7; CMEA 3.6 & 9',
      explanation: 'Match DEA 222/CSOS (C-II orders), 106 (theft/loss), and 41 (disposal); check DEA digits via (d1+d3+d5)+2(d2+d4+d6) ending in d7; cap OTC pseudoephedrine at 3.6 g/day and 9 g/30 days.',
      references: unitReferences(2),
    },
    {
      id: 'ptce-ma-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'USP <797>/<800> Garbing & Pressure Recall Cue',
      mnemonic: 'Shoes-Hair-Mask-Wash-Gown-Gloves; 797 Positive Keeps Dirt OUT, 800 Negative Keeps Chemo IN',
      explanation: 'Always garb dirtiest to cleanest before entering ISO 7 buffer rooms; work >= 6 inches inside ISO 5 First Air; use positive pressure for non-hazardous <797> and negative pressure for <800> hazardous drugs.',
      references: unitReferences(3),
    },
    {
      id: 'ptce-ma-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'PTCE Math, Zero-Rule & NDC 5-4-2 Recall Cue',
      mnemonic: 'Lead YES (0.5), Trail NO (5.0); Max PRN Daily; Cross Alligation; Pad NDC 5-4-2 Leading Zero',
      explanation: 'Ban trailing zeros, divide PRN days\' supply by maximum daily usage, cross diagonally on Alligation Alternate, put minutes in gtt/min, and insert one leading zero into the short NDC segment.',
      references: unitReferences(4),
    },
  ];

  // 7. Topic Diagnostic Routes (20 — 1 per topic)
  const topicDiagnosticRoutes = TOPIC_SPECS.map((t) => {
    const u = t.unit;
    const ch = chapters[u - 1];
    const sec = ch.sections[t.sec];
    const relatedItems = items.filter((it) => it.topicIds.includes(t.id)).map((it) => it.id);
    return {
      id: `ptce-route-${t.id.replace('.', '-')}`,
      topicId: t.id,
      domainId: unitId(u),
      chapterId: ch.id,
      sectionId: sec.id,
      title: `Topic ${t.id}: ${t.label}`,
      itemIds: relatedItems,
      recommendedCheckId: ch.knowledgeChecks[t.sec].id,
      references: unitReferences(u),
    };
  });

  // 8. Study Session Plans (10)
  const d1 = items.filter((i) => i.domainId === unitId(1));
  const d2 = items.filter((i) => i.domainId === unitId(2));
  const d3 = items.filter((i) => i.domainId === unitId(3));
  const d4 = items.filter((i) => i.domainId === unitId(4));
  const studySessionPlans = [
    { id: 'ptce-sess-01', title: 'Session 1: Top-200 Brand/Generic Stems & Cardiovascular Classes', domainIds: [unitId(1)], chapterIds: [chId(1)], durationMinutes: 35, itemIds: d1.slice(0, 30).map((i) => i.id) },
    { id: 'ptce-sess-02', title: 'Session 2: Endocrine, CNS & Anti-Infective Pharmacology', domainIds: [unitId(1)], chapterIds: [chId(1)], durationMinutes: 35, itemIds: d1.slice(30, 60).map((i) => i.id) },
    { id: 'ptce-sess-03', title: 'Session 3: Respiratory, GI, Pain, NTI Drugs & Boxed Warnings', domainIds: [unitId(1)], chapterIds: [chId(1)], durationMinutes: 35, itemIds: d1.slice(60, 90).map((i) => i.id) },
    { id: 'ptce-sess-04', title: 'Session 4: Dosage Forms, Reconstitution, USP Storage & LASA Pairs', domainIds: [unitId(1)], chapterIds: [chId(1)], durationMinutes: 35, itemIds: d1.slice(90, 120).map((i) => i.id) },
    { id: 'ptce-sess-05', title: 'Session 5: CSA Schedules I–V, DEA Checksums, Forms & OBRA \'90 / CMEA', domainIds: [unitId(2)], chapterIds: [chId(2)], durationMinutes: 35, itemIds: d2.slice(0, 20).map((i) => i.id) },
    { id: 'ptce-sess-06', title: 'Session 6: FDA Recalls, PPPA, DSCSA & USP <795>/<797>/<800>', domainIds: [unitId(2)], chapterIds: [chId(2)], durationMinutes: 35, itemIds: d2.slice(20, 40).map((i) => i.id) },
    { id: 'ptce-sess-07', title: 'Session 7: ISMP High-Alert Meds, Tall Man Lettering & Error Prevention', domainIds: [unitId(3)], chapterIds: [chId(3)], durationMinutes: 40, itemIds: d3.slice(0, 40).map((i) => i.id) },
    { id: 'ptce-sess-08', title: 'Session 8: Sterile/Non-Sterile Compounding, Garbing, BUDs & QA Audits', domainIds: [unitId(3)], chapterIds: [chId(3)], durationMinutes: 40, itemIds: d3.slice(40, 80).map((i) => i.id) },
    { id: 'ptce-sess-09', title: 'Session 9: Sig Decoding, Days\' Supply, Concentration & Alligation Math', domainIds: [unitId(4)], chapterIds: [chId(4)], durationMinutes: 40, itemIds: d4.slice(0, 30).map((i) => i.id) },
    { id: 'ptce-sess-10', title: 'Session 10: Pediatric Dosing, IV Drip Rates, DAW Codes & 11-Digit NDCs', domainIds: [unitId(4)], chapterIds: [chId(4)], durationMinutes: 40, itemIds: d4.slice(30, 60).map((i) => i.id) },
  ];

  // 9. Spaced Review Plans (4 — 1 per domain)
  const spacedReviewPlans = PTCE_UNITS.map((u, idx) => ({
    id: `ptce-spaced-0${idx + 1}`,
    domainId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review: ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.domainId === u.id).map((f) => f.id),
    checkIds: chapters[idx].knowledgeChecks.map((k) => k.id),
  }));

  // 10. Unit Review Routes (4 — 1 per domain)
  const unitReviewRoutes = PTCE_UNITS.map((u, idx) => ({
    id: `ptce-unit-route-0${idx + 1}`,
    domainId: u.id,
    chapterId: chapters[idx].id,
    title: `Complete ${u.shortLabel} Mastery Route`,
    sectionIds: chapters[idx].sections.map((s) => s.id),
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    workshopId: constructedResponseWorkshops[idx === 0 ? 0 : idx === 1 ? 2 : idx === 2 ? 3 : 1].id,
    itemIds: items.filter((i) => i.domainId === u.id).map((i) => i.id),
  }));

  // 11. Review Ladders (3)
  const reviewLadders = [
    {
      id: 'ptce-ladder-01',
      title: 'Tier 1 — Core Top-200 Stems, CSA Schedules, Sig Codes & USP Storage',
      difficultyFilter: 'foundational',
      itemIds: items.filter((i) => i.difficulty === 'foundational').map((i) => i.id),
    },
    {
      id: 'ptce-ladder-02',
      title: 'Tier 2 — Applied DEA Checksums, Days\' Supply, Alligation & Aseptic Rules',
      difficultyFilter: 'intermediate',
      itemIds: items.filter((i) => i.difficulty === 'intermediate').map((i) => i.id),
    },
    {
      id: 'ptce-ladder-03',
      title: 'Tier 3 — Complex Multi-Step Dosing, IV Rates, High-Alert & Billing Audits',
      difficultyFilter: 'advanced',
      itemIds: items.filter((i) => i.difficulty === 'advanced').map((i) => i.id),
    },
  ];

  // 12. Timed Practice Forms (3 — 90-item PTCE exam-length simulations, 110 min)
  const practiceForms = [
    {
      id: 'ptce-form-01',
      title: 'Timed PTCE Practice Form A (90 Domain-Weighted Items — 110 min)',
      timedMinutes: 110,
      officialExam: false,
      itemIds: [
        ...d1.slice(0, 36),
        ...d2.slice(0, 12),
        ...d3.slice(0, 24),
        ...d4.slice(0, 18),
      ].map((i) => i.id),
    },
    {
      id: 'ptce-form-02',
      title: 'Timed PTCE Practice Form B (90 Domain-Weighted Items — 110 min)',
      timedMinutes: 110,
      officialExam: false,
      itemIds: [
        ...d1.slice(36, 72),
        ...d2.slice(12, 24),
        ...d3.slice(24, 48),
        ...d4.slice(18, 36),
      ].map((i) => i.id),
    },
    {
      id: 'ptce-form-03',
      title: 'Timed PTCE Capstone Exam Form C (90 Domain-Weighted Items — 110 min)',
      timedMinutes: 110,
      officialExam: false,
      itemIds: [
        ...d1.slice(72, 108),
        ...d2.slice(24, 36),
        ...d3.slice(48, 72),
        ...d4.slice(36, 54),
      ].map((i) => i.id),
    },
  ];

  return {
    quickReference,
    glossary,
    misconceptionRemediationPlaybooks,
    constructedResponseWorkshops,
    flashcards,
    memoryAids,
    topicDiagnosticRoutes,
    studySessionPlans,
    spacedReviewPlans,
    unitReviewRoutes,
    reviewLadders,
    practiceForms,
  };
}

module.exports = { buildPtceStudyLayers };
