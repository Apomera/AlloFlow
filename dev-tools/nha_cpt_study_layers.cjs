'use strict';

// Native Study Layers for NHA CPT Certified Phlebotomy Technician (nha-cpt-foundation-pilot):
// 5 quickRef, 30 glossary, 6 playbooks, 4 unique unscored pre-analytical workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 5 memory aids,
// 20 topic routes, 10 study sessions, 5 spaced plans, 5 unit routes, 3 ladders, 3 timed forms.

const { NHA_CPT_UNITS, TOPIC_SPECS } = require('./nha_cpt_blueprint.cjs');

function buildNhaCptStudyLayers(chapters, items) {
  const quickReference = [
    {
      id: 'nha-cpt-qr-01',
      chapterId: 'nha-cpt-ch-01',
      unitId: NHA_CPT_UNITS[0].id,
      title: 'Domain 1 Quick Reference: OSHA BBP, PPE Order & Spill Math',
      formulas: [
        'Fresh blood-spill disinfectant = 1:10 household bleach (100 mL bleach + 900 mL water = 1,000 mL; remake every 24 hours)',
        'Sharps container replacement limit = 3/4 (75%) full (never unscrew used needles from tube holders)',
        'HBV vaccine offer window = free within 10 working days of initial occupational exposure assignment',
      ],
      decisionRules: [
        'PPE DONNING: Gown -> Mask/N95 -> Goggles/Face Shield -> Gloves (Gloves ON last).',
        'PPE DOFFING: Gloves -> Goggles/Face Shield -> Gown -> Mask/N95 -> Hand Hygiene (Gloves OFF first).',
        'Use soap & water (>=20s) — never alcohol gel alone — for visibly soiled hands or C. difficile spores.',
      ],
      cautions: [
        'Never squeeze a needlestick puncture or pour bleach on skin; wash with soap and water and report immediately.',
        'Never discuss lab results with patients or access records outside Minimum Necessary duties.',
      ],
    },
    {
      id: 'nha-cpt-qr-02',
      chapterId: 'nha-cpt-ch-02',
      unitId: NHA_CPT_UNITS[1].id,
      title: 'Domain 2 Quick Reference: ID Rules, Vein Priority & Complication Sequence',
      formulas: [
        'Minimum patient identifiers = 2 independent identifiers (Full Name + DOB or MRN; NEVER room/bed number)',
        'Standard fasting window = 8–12 hours without food or caloric drinks (plain water permitted unless NPO)',
        'Pause IV infusion window (if opposite arm unavailable) = >= 2 minutes before drawing BELOW (distal to) the IV',
      ],
      decisionRules: [
        'Antecubital priority: 1st Median Cubital -> 2nd Cephalic (thumb side) -> 3rd Basilic (last; near brachial artery/median nerve).',
        'Active hematoma or syncope: 1. Release tourniquet -> 2. Withdraw needle & shield -> 3. Apply firm direct pressure -> 4. Position/escalate.',
        'Never draw an arm with a dialysis AV fistula/shunt or an unauthorized mastectomy side.',
      ],
      cautions: [
        'An inpatient wristband taped to the bed rail is INVALID; pause until the nurse verifies identity and re-bands the patient.',
        'Drawing on a competent patient who verbally refuses constitutes legal battery.',
      ],
    },
    {
      id: 'nha-cpt-qr-03',
      chapterId: 'nha-cpt-ch-03',
      unitId: NHA_CPT_UNITS[2].id,
      title: 'Domain 3 Quick Reference: CLSI Order of Draw, Fill Ratios & Dermal Depths',
      formulas: [
        'Light-Blue Sodium Citrate ratio = exact 9:1 blood-to-additive (>=90% full; e.g., 2.7 mL blood + 0.3 mL citrate)',
        'Venipuncture limits: tourniquet 3–4 in above site for <= 60 sec; needle bevel UP at 15–30° angle',
        'Dermal puncture max depths: Infant heel (<1 yr) <= 2.0 mm (medial/lateral plantar); Adult/child finger <= 2.4 mm (3rd/4th pad)',
      ],
      decisionRules: [
        'VENOUS Order: 1. Blood Culture (Yellow SPS) -> 2. Light Blue -> 3. Red/SST -> 4. Green -> 5. Lavender -> 6. Gray.',
        'CAPILLARY Order: 1. Blood Gases -> 2. EDTA (Lavender) FIRST -> 3. Other Additives -> 4. Serum LAST (wipe 1st drop!).',
        'Inversions: Light Blue 3–4x; Red plastic/SST 5x; Green/Lavender/Pink/Gray 8–10x (never shake!).',
      ],
      cautions: [
        'Use a non-additive discard tube (NOT SST clot activator!) before a light-blue tube on a butterfly draw.',
        'Never pump the fist (causes pseudohyperkalemia) or puncture central infant heel (calcaneus osteomyelitis risk).',
      ],
    },
    {
      id: 'nha-cpt-qr-04',
      chapterId: 'nha-cpt-ch-04',
      unitId: NHA_CPT_UNITS[3].id,
      title: 'Domain 4 Quick Reference: Blood Cultures, Forensic COC, Timed & Thermal Rules',
      formulas: [
        'Adult blood culture volume = 8–10 mL per bottle (16–20 mL per set); lab contamination benchmark < 3%',
        'Trough drug draw = 15–30 minutes BEFORE next scheduled dose; GTT drink consumed within 5 min = Time 0',
        'Urine Chain-of-Custody valid temp = 90–100°F (32–38°C) verified within 4 minutes of voiding',
      ],
      decisionRules: [
        'Blood culture order: Butterfly = Aerobic FIRST (tubing air); Syringe = Anaerobic FIRST (plunger air).',
        'Legal blood alcohol: NEVER use isopropyl/ethyl alcohol wipe; use aqueous benzalkonium chloride or povidone-iodine + Gray tube.',
        'Thermal/light buckets: Ice Slurry (Ammonia/Lactate/ABG), Warm 37°C (Cold Agglutinins/Cryo), Foil/Amber (Bilirubin/Vitamins).',
      ],
      cautions: [
        'Modified Allen Test releases the ULNAR artery (not radial) to confirm collateral flow <= 15s before radial ABG.',
        'Never report CLIA-waived POCT patient results when daily liquid QC fails.',
      ],
    },
    {
      id: 'nha-cpt-qr-05',
      chapterId: 'nha-cpt-ch-05',
      unitId: NHA_CPT_UNITS[4].id,
      title: 'Domain 5 Quick Reference: Centrifugation RCF, Temp Math & Pediatric TBV Caps',
      formulas: [
        'RCF (× g) = 1.118 × 10⁻⁵ × r(cm) × RPM² (doubling RPM multiplies RCF by 4×)',
        'Temp conversions: °F = (°C × 9/5) + 32; °C = (°F − 32) × 5/9 (Refrig 2–8°C = 35.6–46.4°F; Warm 37°C = 98.6°F)',
        'Pediatric TBV = weight(kg) × 80 mL/kg (85 mL/kg term neonate); max single draw <= 1–5% TBV; Serum yield ≈ 40% of whole blood',
      ],
      decisionRules: [
        'Label at bedside AFTER draw with 5 elements: Full Name, DOB/MRN, Date, Military Time, Collector Initials.',
        'Clot SST tubes upright 30–60 min before spinning; spin anticoagulated plasma tubes immediately; aliquot within 2 hours.',
        'Mandatory rejection: unlabeled/mislabeled routine blood, QNS (<90% light blue), clotted EDTA, gross hemolysis, wrong additive.',
      ],
      cautions: [
        'NEVER re-spin a gel-separator SST/PST tube (causes potassium leakage across the gel barrier).',
        'NEVER freeze unspun whole blood (lyses all RBCs); freeze only separated serum or plasma aliquots.',
      ],
    },
  ];

  const glossary = [
    { term: 'Standard Precautions', definition: 'CDC baseline infection-control practices treating all blood and body fluids as potentially infectious regardless of diagnosis.' },
    { term: 'Exposure Control Plan', definition: 'Annual OSHA-mandated facility plan detailing bloodborne pathogen engineering controls, PPE, HBV vaccines, and post-exposure response.' },
    { term: 'Engineering Control', definition: 'Physical safety devices—such as self-sheathing needles and rigid sharps bins—that isolate or remove sharps hazards.' },
    { term: '1:10 Bleach Dilution', definition: 'Freshly mixed 1 part household sodium hypochlorite to 9 parts water (remade every 24h) used to disinfect blood spills.' },
    { term: 'Minimum Necessary Rule', definition: 'HIPAA Privacy requirement restricting staff PHI access strictly to data needed for assigned clinical duties.' },
    { term: 'Two-Identifier Verification', definition: 'Matching at least two independent identifiers (full legal name plus DOB or MRN) before every specimen draw.' },
    { term: 'Implied Consent', definition: 'Voluntary nonverbal agreement demonstrated when a patient extends their arm after the phlebotomist explains the procedure.' },
    { term: 'Basal State', definition: 'Early-morning resting, fasting physiological baseline used to minimize dietary, exercise, and diurnal lab variation.' },
    { term: 'Median Cubital Vein', definition: 'First-choice antecubital vein because it is large, well-anchored, less painful, and farthest from major arteries and nerves.' },
    { term: 'Arteriovenous Fistula', definition: 'Surgically created dialysis vascular access; blood draws, tourniquets, and blood-pressure cuffs are strictly forbidden on that arm.' },
    { term: 'Hemoconcentration', definition: 'Increase in concentration of cells and large molecules caused by prolonged tourniquet stasis (> 60 sec) or dehydration.' },
    { term: 'Vasovagal Syncope', definition: 'Temporary loss of consciousness triggered by anxiety or autonomic drop in heart rate/blood pressure during venipuncture.' },
    { term: 'CLSI Order of Draw', definition: 'Standardized tube-collection sequence preventing additive carryover across sterile, citrate, serum, heparin, EDTA, and fluoride tubes.' },
    { term: 'Sodium Citrate (Light Blue)', definition: 'Reversible calcium-binding anticoagulant for coagulation testing requiring an exact 9:1 blood-to-additive ratio and 3–4 inversions.' },
    { term: 'K2EDTA (Lavender/Pink)', definition: 'Calcium-chelating anticoagulant preserving blood-cell morphology for CBC, HbA1c, and blood bank typing; causes high K+/low Ca2+ if carried over.' },
    { term: 'Sodium Fluoride (Gray)', definition: 'Antiglycolytic glucose preservative paired with potassium oxalate anticoagulant in gray-top tubes.' },
    { term: 'Discard Tube', definition: 'Plain non-additive tube drawn first on a butterfly coagulation draw solely to purge tubing dead-space air for a full 9:1 citrate fill.' },
    { term: 'Dermal Puncture', definition: 'Capillary blood collection via infant medial/lateral heel (<= 2.0 mm) or 3rd/4th finger pad (<= 2.4 mm) wiping away the first drop.' },
    { term: 'Osteomyelitis', definition: 'Serious bone infection caused by puncturing too deeply (> 2.0 mm) or into the central infant heel hitting the calcaneus.' },
    { term: 'Aerobic Blood Culture Bottle', definition: 'Oxygen-containing culture broth inoculated FIRST during winged butterfly draws so tubing air enters safely.' },
    { term: 'Chain of Custody', definition: 'Unbroken signed, dated, tamper-evident documentation trail proving forensic specimen integrity for legal admissibility.' },
    { term: 'Glucose Tolerance Test (GTT)', definition: 'Timed series of glucose draws following a standardized oral glucose load consumed within 5 minutes (Time 0).' },
    { term: 'Trough Drug Level', definition: 'Lowest circulating medication concentration drawn 15–30 minutes immediately BEFORE the next scheduled dose.' },
    { term: 'Cold Agglutinins', definition: 'Autoantibodies that clump RBCs below body temperature, requiring pre-warmed tubes maintained at 37°C during draw and transport.' },
    { term: 'Modified Allen Test', definition: 'Pre-ABG test releasing ulnar artery pressure while compressing the radial artery to verify collateral hand perfusion within 5–15 seconds.' },
    { term: 'Therapeutic Phlebotomy', definition: 'Controlled removal of ~450–500 mL whole blood to treat polycythemia vera or hereditary hemochromatosis.' },
    { term: 'Relative Centrifugal Force (RCF)', definition: 'True gravitational separation force (× g) calculated as 1.118 × 10⁻⁵ × r(cm) × RPM², unaffected by centrifuge model differences.' },
    { term: 'Hemolysis', definition: 'Rupture of red blood cells producing pink/red serum and falsely elevated potassium, LD, and AST.' },
    { term: 'Lipemia', definition: 'Milky, turbid serum or plasma caused by elevated postprandial triglycerides that interferes with optical spectrophotometry.' },
    { term: 'QNS (Quantity Not Sufficient)', definition: 'Rejection code for specimens lacking adequate volume or proper blood-to-additive ratio (such as < 90% filled citrate tubes).' },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'nha-cpt-pb-01',
      title: 'Stop Treating EDTA Contamination as Harmless or Swapping Venous/Capillary Draw Orders',
      misconception: 'Assuming lavender EDTA can be drawn before green/SST chemistry tubes or that capillary microtainers use the exact same order as evacuated venous tubes.',
      correction: 'In VENOUS draws, lavender K2EDTA goes near the end (#5) because EDTA carryover spikes potassium and plunges calcium; in CAPILLARY draws, EDTA goes BEFORE serum microtainers to prevent rapid platelet microclotting.',
      stages: [
        { stage: 'Diagnose', instruction: 'Spot whether the stem describes evacuated venipuncture (EDTA #5 after serum/heparin) or dermal microcollection (EDTA before serum).' },
        { stage: 'Verify', instruction: 'Check if a butterfly is used with a light-blue citrate tube first—if yes, insert a NON-additive discard tube (never SST!).' },
        { stage: 'Practice', instruction: 'Drill Domain 3 items checking K+/Ca2+ carryover traps and 9:1 citrate fill failures.' },
      ],
      linkedTopicIds: ['3.1', '3.2', '3.4'],
    },
    {
      id: 'nha-cpt-pb-02',
      title: 'Fix the "Cold Agglutinins Go on Ice" Naming Trap',
      misconception: 'Placing cold agglutinin or cryoglobulin specimens into an ice-water slurry because their names contain "cold" or "cryo."',
      correction: 'Cold agglutinins and cryoglobulins precipitate/clump WHEN COOLED; keep them WARM at 37°C (98.6°F) until serum is separated from cells! Reserve ice-water slurries for ammonia, lactic acid, ABG, PTH, and gastrin.',
      stages: [
        { stage: 'Diagnose', instruction: 'Separate metabolic-breakdown analytes needing ice (ammonia, lactate, ABG) from cold-precipitating proteins needing 37°C warmth.' },
        { stage: 'Verify', instruction: 'Confirm neonatal bilirubin and light-sensitive vitamins (A, B6, B12, folate) use amber/foil wrapping instead of ice.' },
        { stage: 'Practice', instruction: 'Drill Domain 4 Topic 4.3 thermal and light protection scenarios.' },
      ],
      linkedTopicIds: ['4.3', '5.3'],
    },
    {
      id: 'nha-cpt-pb-03',
      title: 'Eliminate the "Pull Needle First" & "Above Active IV" Site-Safety Errors',
      misconception: 'Withdrawing the venipuncture needle before releasing the tourniquet during a hematoma, or drawing above (proximal to) an active IV infusion.',
      correction: 'Always release the tourniquet FIRST before pulling the needle so venous back-pressure does not force blood into tissue. For active IVs, use the OPPOSITE arm first; if impossible, have nursing pause the IV >= 2 minutes and draw BELOW (distal to) the IV.',
      stages: [
        { stage: 'Diagnose', instruction: 'Trace venous flow direction toward the heart: fluid from an IV flows UP (proximal), contaminating any draw taken above the catheter.' },
        { stage: 'Verify', instruction: 'Check every inpatient site for AV fistulas, mastectomy alerts, hematomas, and IV lines before tying the tourniquet.' },
        { stage: 'Practice', instruction: 'Drill Domain 2 Topics 2.3 and 2.4 complication and restricted-site questions.' },
      ],
      linkedTopicIds: ['2.3', '2.4'],
    },
    {
      id: 'nha-cpt-pb-04',
      title: 'Master Blood Culture Bottle Order by Collection Device & Legal Alcohol Prep',
      misconception: 'Always filling the aerobic bottle first even with a syringe, or using 70% isopropyl alcohol wipes before a legal DUI blood alcohol draw.',
      correction: 'Butterfly blood cultures fill AEROBIC first (to vent tubing air safely), whereas SYRINGE blood cultures inoculate ANAEROBIC first (keeping syringe air out). Legal blood alcohol draws strictly require an ALCOHOL-FREE antiseptic (aqueous BZK or povidone-iodine).',
      stages: [
        { stage: 'Diagnose', instruction: 'Identify whether the stem uses a butterfly or syringe for blood cultures, and whether an ethanol draw is forensic/legal.' },
        { stage: 'Verify', instruction: 'Confirm 2% chlorhexidine air-dries completely and never repalpate the site with unsterile gloves.' },
        { stage: 'Practice', instruction: 'Drill Domain 4 Topics 4.1 and 4.2 aseptic and forensic chain-of-custody questions.' },
      ],
      linkedTopicIds: ['4.1', '4.2'],
    },
    {
      id: 'nha-cpt-pb-05',
      title: 'Avoid Re-Spinning Gel Tubes, Freezing Whole Blood, & Guessing Pediatric Limits',
      misconception: 'Re-centrifuging an SST tube for extra serum, freezing whole-blood tubes, or applying adult draw volumes to infants.',
      correction: 'Re-spinning gel tubes drives intracellular potassium above the barrier; freezing whole blood lyses every RBC; pediatric draws must compute TBV (80–85 mL/kg) and stay <= 5% per draw (<= 10%/month).',
      stages: [
        { stage: 'Diagnose', instruction: 'Compute TBV = kg × 80 mL/kg (85 neonate) and RCF = 1.118e-5 × r × RPM² explicitly rather than estimating.' },
        { stage: 'Verify', instruction: 'Ensure SST tubes clot 30–60 min upright before one single balanced spin and aliquot off cells within 2 hours.' },
        { stage: 'Practice', instruction: 'Drill Domain 5 centrifugation, aliquoting, and pediatric blood-volume math items.' },
      ],
      linkedTopicIds: ['5.1', '5.2', '5.4'],
    },
    {
      id: 'nha-cpt-pb-06',
      title: 'Apply Exact PPE Donning/Doffing & Post-Exposure Rules Under Pressure',
      misconception: 'Using alcohol hand rub after C. difficile care, removing the mask before soiled gloves, or squeezing a fresh needlestick.',
      correction: 'Soap and water (>=20s) is mandatory for C. diff spores and visibly soiled hands; Gloves go ON last and come OFF first; after a needlestick, wash gently with soap and water and report immediately for confidential PEP evaluation.',
      stages: [
        { stage: 'Diagnose', instruction: 'Check pathogen type (C. diff -> soap/water; TB -> N95/AIIR) and isolate exact step order.' },
        { stage: 'Verify', instruction: 'Confirm 1:10 fresh bleach for blood spills and 3/4 fill limit for intact needle-plus-holder sharps bins.' },
        { stage: 'Practice', instruction: 'Drill Domain 1 OSHA BBP, PPE, and infection-control scenarios.' },
      ],
      linkedTopicIds: ['1.1', '1.2', '1.3'],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'nha-cpt-ws-01',
      title: 'Workshop 1: Complex Inpatient Venipuncture — Missing Wristband, Mastectomy & Active IV',
      chapterId: 'nha-cpt-ch-02',
      unitId: NHA_CPT_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      prompt: 'You enter an inpatient room to draw a STAT CMP (green), CBC (lavender), and PT/INR (light blue) using a butterfly set. The patient has a left mastectomy alert sign, an active saline IV running in the right forearm, and their wristband is sitting on the bedside tray.',
      taskParts: [
        'Explain why you must pause immediately regarding the bedside-tray wristband and state the exact resolution.',
        'Determine the legally and clinically safe venipuncture site given the left mastectomy and right forearm IV.',
        'Specify the exact tube collection sequence including any required discard tube for the butterfly PT/INR.',
      ],
      planningFrame: [
        { step: '1. ID Gate', guidance: 'Pause draw; request the assigned nurse to verify identity and secure a new wristband physically to the patient.' },
        { step: '2. Site Selection', guidance: 'Avoid left mastectomy arm completely; coordinate with nursing to pause the right IV >= 2 minutes and draw BELOW (distal to) the IV.' },
        { step: '3. CLSI Butterfly Order', guidance: 'Non-additive discard tube -> Light Blue (9:1 full, 3–4x) -> Green PST (8–10x) -> Lavender EDTA (8–10x).' },
      ],
      successCriteria: [
        'Refuses to draw until a verified wristband is physically attached by nursing staff.',
        'Avoids both the mastectomy arm and drawing proximal (above) the active IV catheter.',
        'Includes a non-additive discard tube before the light-blue citrate tube and maintains Blue -> Green -> Lavender order.',
      ],
      sampleOutline: [
        'Identification: Do not rely on the unattached tray wristband; notify the nurse to verify identity and re-band the patient first.',
        'Site: Left arm is restricted (mastectomy); with nursing pausing the right-forearm IV for at least 2 minutes, select a vein distal (below) the IV insertion site and document the IV pause.',
        'Order of Draw (butterfly): Clear/plain non-additive discard tube (purges tubing air) -> Light Blue sodium citrate (fill to 9:1 mark, invert 3–4x) -> Green heparin (invert 8–10x) -> Lavender EDTA (invert 8–10x); label all tubes at bedside.',
      ],
      commonPitfalls: [
        'Using the wristband sitting on the tray or drawing proximal (above) the right forearm IV.',
        'Using a gold SST clot-activator tube as the butterfly discard tube before light blue.',
      ],
    },
    {
      id: 'nha-cpt-ws-02',
      title: 'Workshop 2: Blood Cultures + Cold Agglutinins + Neonatal Bilirubin Special-Handling Triage',
      chapterId: 'nha-cpt-ch-04',
      unitId: NHA_CPT_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      prompt: 'During a busy morning shift, you receive three consecutive special orders: (A) two adult blood-culture sets drawn by butterfly, (B) an inpatient cold agglutinin titer, and (C) an infant heel-stick bilirubin on a 4-day-old newborn.',
      taskParts: [
        'Detail skin antisepsis, bottle inoculation order, and target volume for the butterfly blood culture sets.',
        'Specify temperature control from pre-draw through transport for the cold agglutinin specimen.',
        'State the safe anatomical zone, maximum lancet depth, first-drop handling, and light protection for the newborn bilirubin.',
      ],
      planningFrame: [
        { step: '1. Blood Cultures', guidance: '2% chlorhexidine/70% alcohol dry 30s; 70% alcohol on bottle tops; Butterfly = Aerobic FIRST then Anaerobic; 8–10 mL/bottle across 2 sites.' },
        { step: '2. Cold Agglutinins', guidance: 'Pre-warm tube and maintain strictly at 37°C (98.6°F) until serum is separated; NEVER chill on ice.' },
        { step: '3. Newborn Heel Bilirubin', guidance: 'Medial/lateral plantar heel only; <= 2.0 mm depth; wipe first drop; wrap amber/foil immediately to block light.' },
      ],
      successCriteria: [
        'Selects Aerobic bottle first for butterfly blood cultures and avoids repalpation after chlorhexidine prep.',
        'Explicitly keeps cold agglutinins warm at 37°C rather than placing on ice.',
        'Specifies <= 2.0 mm heel depth, medial/lateral plantar site, first-drop wipe, and amber/foil light shielding.',
      ],
      sampleOutline: [
        'Blood cultures: Cleanse two separate sites with 2% chlorhexidine/70% alcohol (air-dry ~30s, no repalpation), swab bottle stoppers with 70% alcohol, fill Aerobic first then Anaerobic via butterfly (8–10 mL/bottle; 20 mL/set).',
        'Cold agglutinin: Draw into a pre-warmed plain red tube and transport in a 37°C warming block/heel warmer until clotted and separated so cold-reactive antibodies do not clump RBCs.',
        'Newborn bilirubin: Warm heel (<=42°C), puncture medial or lateral plantar surface <= 2.0 mm deep, wipe away drop #1, collect without milking, and immediately shield in amber tube or aluminum foil.',
      ],
      commonPitfalls: [
        'Chilling cold agglutinins on ice or inoculating anaerobic first on a butterfly blood culture draw.',
        'Using a 2.4 mm finger lancet on an infant heel or forgetting foil/amber protection for bilirubin.',
      ],
    },
    {
      id: 'nha-cpt-ws-03',
      title: 'Workshop 3: Needlestick Post-Exposure & Contact/Airborne Isolation Safety Drill',
      chapterId: 'nha-cpt-ch-01',
      unitId: NHA_CPT_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      prompt: 'While drawing blood in a negative-pressure room for a patient with suspected pulmonary tuberculosis and concurrent C. difficile colitis, a colleague accidentally sustains a hollow-bore needlestick through their glove and splashes a small drop of blood onto the counter.',
      taskParts: [
        'List the required PPE for entering this dual-precaution room and the exact doffing sequence plus hand-hygiene agent.',
        'Outline the immediate OSHA post-exposure steps for the injured phlebotomist.',
        'Calculate and specify the disinfectant mixture needed to clean the counter blood spill (500 mL fresh batch).',
      ],
      planningFrame: [
        { step: '1. Dual Precautions', guidance: 'Combine Airborne (fit-tested N95 + AIIR room) + Contact (gown + gloves); doff Gloves -> Eye -> Gown inside, N95 outside door; wash with SOAP AND WATER (>=20s for C. diff).' },
        { step: '2. Post-Exposure', guidance: 'Wash puncture immediately with soap and water (never squeeze/bleach), report right away, log on Sharps Injury Log, get confidential medical eval/PEP.' },
        { step: '3. Spill Cleanup', guidance: 'Fresh 1:10 bleach: 50 mL household bleach + 450 mL water = 500 mL total; wear gloves, absorb, disinfect ~10 min, discard in biohazard.' },
      ],
      successCriteria: [
        'Specifies fit-tested N95 + gown + gloves and soap-and-water handwashing (not alcohol rub) for C. difficile spores.',
        'Prioritizes gentle soap-and-water washing, immediate reporting, and confidential medical evaluation/PEP.',
        'Computes exact 1:10 dilution math (50 mL bleach + 450 mL water = 500 mL) remade within 24 hours.',
      ],
      sampleOutline: [
        'PPE & Hygiene: Don gown, fit-tested N95 respirator, eye shield, and gloves. Doff gloves, shield, and gown before exiting; remove N95 outside closed AIIR door; wash hands with soap and water >=20s because alcohol fails against C. diff spores.',
        'Post-Exposure: Immediately wash needlestick with soap and water without squeezing or applying bleach; notify supervisor right away; complete Sharps Injury Log; report to employee health for confidential baseline labs and timely PEP.',
        'Blood Spill: Wearing fresh PPE, clean counter using fresh 1:10 bleach (50 mL sodium hypochlorite + 450 mL water = 500 mL) with proper contact time and dispose of soiled wipes in biohazard waste.',
      ],
      commonPitfalls: [
        'Relying on surgical mask for TB or alcohol hand sanitizer for C. difficile.',
        'Squeezing the puncture wound or preparing a 1:100 dilution instead of 1:10 bleach.',
      ],
    },
    {
      id: 'nha-cpt-ws-04',
      title: 'Workshop 4: Pre-Analytical Accessioning Audit — Centrifugation, Pediatric TBV & Rejection Triage',
      chapterId: 'nha-cpt-ch-05',
      unitId: NHA_CPT_UNITS[4].id,
      scored: false,
      officialPrompt: false,
      prompt: 'At specimen processing, four items arrive simultaneously: (1) a 3.0 mL light-blue PT/INR tube containing only 1.8 mL blood, (2) a centrifuge set to r = 10 cm at 3,000 RPM for 5 SST tubes that clotted 35 minutes, (3) a cherry-red serum potassium sample, and (4) a draw request for 25 mL total blood from a 5 kg infant (TBV = 80 mL/kg, 5% max single-draw cap).',
      taskParts: [
        'Evaluate the light-blue citrate tube and the cherry-red potassium serum against lab rejection criteria.',
        'Compute the exact centrifuge RCF (× g) and explain how to balance the 5 SST tubes safely without re-spinning.',
        'Calculate the 5 kg infant\'s TBV and 5% maximum draw volume, then decide whether the 25 mL order is safe.',
      ],
      planningFrame: [
        { step: '1. Rejection Triage', guidance: 'Light blue has 1.8/3.0 = 60% (<90% minimum; 6:1 not 9:1) -> REJECT QNS; cherry-red serum = gross hemolysis (falsely spikes K+) -> REJECT & recollect.' },
        { step: '2. Centrifuge Math & Balance', guidance: 'RCF = 1.118e-5 × 10 × 3,000² = 1,006 × g; add 1 matched water balance tube (6th slot opposite #5); spin once only (never re-spin SST).' },
        { step: '3. Pediatric TBV Safety', guidance: 'TBV = 5 kg × 80 mL/kg = 400 mL; 5% safe max = 400 × 0.05 = 20 mL -> 25 mL EXCEEDS safety limit; contact provider to prioritize micro-volumes.' },
      ],
      successCriteria: [
        'Correctly rejects both the short-drawn citrate tube (< 90% / broken 9:1 ratio) and hemolyzed potassium sample.',
        'Calculates RCF ≈ 1,006 × g and specifies adding a 6th water balance tube plus zero SST re-spinning.',
        'Computes TBV = 400 mL and 5% limit = 20 mL, flagging the 25 mL draw as unsafe.',
      ],
      sampleOutline: [
        'Rejections: Reject the 1.8 mL light-blue tube as QNS (breaks 9:1 citrate ratio, falsely prolonging PT/INR) and reject the grossly hemolyzed pink/red serum for potassium (RBC lysis causes pseudohyperkalemia).',
        'Centrifugation: After 35 minutes upright clotting (within 30–60 min window), balance the 5 capped SST tubes with a 6th equal-volume water balance tube opposite tube #5; RCF = 1.118e-5 × 10 × 9,000,000 = 1,006 × g; never re-spin SST gel barriers.',
        'Pediatric Safety: 5 kg × 80 mL/kg = 400 mL TBV; 5% safe limit = 20 mL. Because 25 mL exceeds 20 mL (6.25% TBV), hold and contact the pediatrician to consolidate into micro-volume collections.',
      ],
      commonPitfalls: [
        'Running 5 unbalanced tubes in a centrifuge or approving a 60%-full light-blue coagulation tube.',
        'Drawing 25 mL on a 5 kg infant without calculating the 20 mL (5% TBV) ceiling.',
      ],
    },
  ];

  const flashcards = [
    { id: 'nha-cpt-fc-01', chapterId: 'nha-cpt-ch-01', unitId: NHA_CPT_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'OSHA Hepatitis B Vaccine Offer Deadline', back: 'Employers must offer the 3-dose Hepatitis B vaccine series free of charge within 10 working days of initial occupational exposure assignment.' },
    { id: 'nha-cpt-fc-02', chapterId: 'nha-cpt-ch-01', unitId: NHA_CPT_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'CDC PPE Donning & Doffing Order', back: 'Donning: Gown -> Mask/N95 -> Goggles/Shield -> Gloves. Doffing: Gloves -> Goggles/Shield -> Gown -> Mask/N95 -> Hand Hygiene.' },
    { id: 'nha-cpt-fc-03', chapterId: 'nha-cpt-ch-01', unitId: NHA_CPT_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Blood Spill Disinfectant & Sharps Bin Limit', back: 'Clean blood spills with freshly mixed (<=24h) 1:10 household bleach; replace rigid sharps bins at 3/4 (75%) full and discard needle+holder intact.' },
    { id: 'nha-cpt-fc-04', chapterId: 'nha-cpt-ch-01', unitId: NHA_CPT_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'C. difficile vs. Pulmonary TB Precautions', back: 'C. difficile requires Contact Precautions (gown/gloves) + soap-and-water handwashing (spores resist alcohol); active TB requires Airborne N95 + negative-pressure AIIR.' },
    { id: 'nha-cpt-fc-05', chapterId: 'nha-cpt-ch-02', unitId: NHA_CPT_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Two-Identifier Verification & Missing Wristband', back: 'Match full legal name + DOB or MRN via open-ended questioning; if an inpatient band is missing or on the bed rail, pause until nursing re-bands the patient.' },
    { id: 'nha-cpt-fc-06', chapterId: 'nha-cpt-ch-02', unitId: NHA_CPT_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Antecubital Vein Priority & Basilic Hazard', back: '1st Median Cubital (large, anchored), 2nd Cephalic (lateral thumb side), 3rd Basilic (last choice—rolls easily near brachial artery and median nerve).' },
    { id: 'nha-cpt-fc-07', chapterId: 'nha-cpt-ch-02', unitId: NHA_CPT_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Drawing on an Arm with an Active IV Infusion', back: 'Always use the opposite arm first; only if unavailable may nursing pause the IV for >=2 minutes so the phlebotomist draws BELOW (distal to) the IV site.' },
    { id: 'nha-cpt-fc-08', chapterId: 'nha-cpt-ch-02', unitId: NHA_CPT_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Immediate Syncope / Hematoma Withdrawal Sequence', back: 'Release the tourniquet FIRST, withdraw the needle smoothly, engage the safety shield, apply firm direct pressure, and recline/monitor the patient.' },
    { id: 'nha-cpt-fc-09', chapterId: 'nha-cpt-ch-03', unitId: NHA_CPT_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'CLSI Venipuncture Order of Draw', back: '1. Blood Cultures (Yellow SPS) -> 2. Light Blue (Citrate) -> 3. Red/SST (Serum) -> 4. Green (Heparin) -> 5. Lavender (EDTA) -> 6. Gray (NaF/K-Oxalate).' },
    { id: 'nha-cpt-fc-10', chapterId: 'nha-cpt-ch-03', unitId: NHA_CPT_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Light-Blue Citrate 9:1 Ratio & Butterfly Discard Tube', back: 'Light-blue sodium citrate tubes require an exact 9:1 blood-to-additive ratio (>=90% full) and 3–4 inversions; use a non-additive discard tube first on butterfly draws.' },
    { id: 'nha-cpt-fc-11', chapterId: 'nha-cpt-ch-03', unitId: NHA_CPT_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'EDTA Carryover Electrolyte Signature', back: 'Drawing lavender K2EDTA before chemistry tubes causes falsely critical high potassium (from K2) and falsely near-zero calcium (from Ca2+ chelation).' },
    { id: 'nha-cpt-fc-12', chapterId: 'nha-cpt-ch-03', unitId: NHA_CPT_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Dermal Puncture Depth Limits & Capillary Order', back: 'Infant medial/lateral heel <= 2.0 mm (avoids calcaneus osteomyelitis); 3rd/4th finger <= 2.4 mm; wipe first drop; Capillary order puts EDTA BEFORE serum.' },
    { id: 'nha-cpt-fc-13', chapterId: 'nha-cpt-ch-04', unitId: NHA_CPT_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Blood Culture Bottle Order: Butterfly vs. Syringe', back: 'With a butterfly set, fill AEROBIC first so tubing air enters safely; with a syringe, inoculate ANAEROBIC first so air bubbles near the plunger enter aerobic second.' },
    { id: 'nha-cpt-fc-14', chapterId: 'nha-cpt-ch-04', unitId: NHA_CPT_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Legal Blood Alcohol Antiseptic & Chain of Custody', back: 'Cleanse with an alcohol-free antiseptic (aqueous benzalkonium chloride or povidone-iodine), draw a gray-top tube, apply tamper-evident seals, and sign every handoff.' },
    { id: 'nha-cpt-fc-15', chapterId: 'nha-cpt-ch-04', unitId: NHA_CPT_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Chilled vs. Warmed 37°C vs. Light-Protected Analytes', back: 'Ice slurry: ammonia, lactic acid, ABG, PTH. Warm 37°C: cold agglutinins, cryoglobulins. Foil/amber light shield: bilirubin, vitamins A/B6/B12, folate.' },
    { id: 'nha-cpt-fc-16', chapterId: 'nha-cpt-ch-04', unitId: NHA_CPT_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Modified Allen Test & Trough TDM Timing', back: 'Modified Allen Test releases the ULNAR artery (flush <=15s) to prove collateral flow before radial ABG; Trough drug levels are drawn 15–30 min BEFORE the next dose.' },
    { id: 'nha-cpt-fc-17', chapterId: 'nha-cpt-ch-05', unitId: NHA_CPT_UNITS[4].id, reviewStatus: 'source-reviewed-editorial-pass', front: '5 Bedside Label Elements & Serum vs. Plasma', back: 'Label post-draw at bedside with Full Name, DOB/MRN, Date, Time, and Collector ID; Plasma retains fibrinogen (spin ASAP), while Serum lacks fibrinogen (clot 30–60 min).' },
    { id: 'nha-cpt-fc-18', chapterId: 'nha-cpt-ch-05', unitId: NHA_CPT_UNITS[4].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Centrifuge RCF Formula & SST Re-Spin Ban', back: 'RCF (× g) = 1.118 × 10⁻⁵ × r(cm) × RPM² (doubling RPM quadruples g-force); balance opposite pairs, wait for complete stop, and NEVER re-spin gel SST tubes.' },
    { id: 'nha-cpt-fc-19', chapterId: 'nha-cpt-ch-05', unitId: NHA_CPT_UNITS[4].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Storage Temp Bands & Whole-Blood Freeze Ban', back: 'Ambient 20–25°C (68–77°F), Refrigerated 2–8°C (35.6–46.4°F), Frozen -20°C (-4°F); separate aliquots within 2 hours and NEVER freeze unspun whole blood.' },
    { id: 'nha-cpt-fc-20', chapterId: 'nha-cpt-ch-05', unitId: NHA_CPT_UNITS[4].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Pediatric TBV Formula & Visual Serum Interferences', back: 'Pediatric TBV ≈ 80 mL/kg (85 neonate) with <= 5% single-draw safety cap; Hemolysis = pink/red (high K+), Lipemia = milky (fats), Icterus = dark yellow (bilirubin).' },
  ];

  const memoryAids = [
    { id: 'nha-cpt-aid-01', chapterId: 'nha-cpt-ch-01', unitId: NHA_CPT_UNITS[0].id, title: 'PPE & Fire Safety Anchor', content: 'Gloves ON last, OFF first! Don: G-M-G-G (Gown, Mask, Goggles, Gloves). Doff: G-G-G-M (Gloves, Goggles, Gown, Mask) + Hand Wash. Fire = RACE + PASS; Blood Spill = fresh 1:10 bleach.' },
    { id: 'nha-cpt-aid-02', chapterId: 'nha-cpt-ch-02', unitId: NHA_CPT_UNITS[1].id, title: 'Vein Rank & IV Rule Anchor', content: 'M-C-B vein order: Median Cubital (1st) -> Cephalic (2nd) -> Basilic (3rd, Beware Brachial artery). Active IV? Opposite arm first -> else pause 2 min & draw BELOW. Hematoma? Tourniquet OFF before needle OUT.' },
    { id: 'nha-cpt-aid-03', chapterId: 'nha-cpt-ch-03', unitId: NHA_CPT_UNITS[2].id, title: 'CLSI Order of Draw & Inversion Mnemonic', content: '"Stop Light Red, Stay Put, Green Light Go": Sterile Culture (8-10x) -> Light Blue Citrate 9:1 (3-4x) -> Red/SST (5x) -> Green Heparin (8-10x) -> Lavender EDTA (8-10x) -> Gray Fluoride (8-10x). Capillary = EDTA before Serum!' },
    { id: 'nha-cpt-aid-04', chapterId: 'nha-cpt-ch-04', unitId: NHA_CPT_UNITS[3].id, title: 'Special Handling & Culture Device Rule', content: 'Butterfly = Aerobic FIRST (air in line); Syringe = Anaerobic FIRST. Warm 37°C = Cold Agglutinins/Cryo ("Cold needs Warm!"). Ice Slurry = Ammonia/Lactate/ABG. Foil = Bilirubin/Vitamins. Legal Alcohol = BZK (NO alcohol wipe!).' },
    { id: 'nha-cpt-aid-05', chapterId: 'nha-cpt-ch-05', unitId: NHA_CPT_UNITS[4].id, title: 'Processing & Pediatric Math Anchor', content: '5-Element Bedside Label Post-Draw -> SST clot 30-60m -> Single balanced RCF spin (2x RPM = 4x g; NO re-spin!) -> Aliquot <=2h (2-8°C refrig). Pediatric TBV = kg × 80 mL/kg (85 neonate), cap <= 5%!' },
  ];

  const topicDiagnosticRoutes = TOPIC_SPECS.map((t) => {
    const ch = chapters[t.unit - 1];
    const sec = ch.sections[t.sec];
    const linked = items.filter((it) => (it.topicIds || []).includes(t.id));
    return {
      id: `nha-cpt-route-${t.id.replace('.', '-')}`,
      topicId: t.id,
      title: `Topic ${t.id}: ${t.label}`,
      unitId: NHA_CPT_UNITS[t.unit - 1].id,
      chapterId: ch.id,
      sectionId: sec.id,
      recommendedItemIds: linked.slice(0, 6).map((it) => it.id),
      studyStep: `Review ${sec.heading}, test the inline check, then complete ${linked.length} NHA CPT items for Topic ${t.id}.`,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const unitIdx = idx % 5;
    const ch = chapters[unitIdx];
    const startSec = idx < 5 ? 0 : 2;
    const secSlice = ch.sections.slice(startSec, startSec + 2);
    const topicIds = secSlice.map((s) => s.topicId);
    const targetItems = items.filter((it) => (it.topicIds || []).some((tid) => topicIds.includes(tid))).slice(0, 15);
    return {
      id: `nha-cpt-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${NHA_CPT_UNITS[unitIdx].shortLabel} — Part ${idx < 5 ? 'A' : 'B'}`,
      durationMinutes: 40,
      unitId: NHA_CPT_UNITS[unitIdx].id,
      chapterIds: [ch.id],
      sectionIds: secSlice.map((s) => s.id),
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Master ${secSlice.map((s) => s.heading).join(' & ')} and score >= 80% on 15 targeted NHA CPT items.`,
    };
  });

  const spacedReviewPlans = NHA_CPT_UNITS.map((u, idx) => ({
    id: `nha-cpt-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 12).map((it) => it.id),
  }));

  const unitReviewRoutes = NHA_CPT_UNITS.map((u, idx) => ({
    id: `nha-cpt-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `nha-cpt-diag-0${idx + 1}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 'nha-cpt-ladder-foundation',
      title: 'Ladder 1: Safety, Two-ID & CLSI Order of Draw Core (45 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 45).map((it) => it.id),
    },
    {
      id: 'nha-cpt-ladder-applied',
      title: 'Ladder 2: Special Collections, Dermal Puncture & Lab Math (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 'nha-cpt-ladder-mastery',
      title: 'Ladder 3: Complication Triage, Forensic COC & Rejection Mastery (60 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard').slice(0, 60).map((it) => it.id),
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    for (const u of NHA_CPT_UNITS) {
      const uItems = items.filter((it) => it.domainId === u.id);
      formItems.push(...uItems.slice(fIdx * 20, fIdx * 20 + 20));
    }
    return {
      id: `nha-cpt-form-${fIdx + 1}`,
      title: `NHA CPT Timed Practice Form ${fIdx + 1} (100 Items · 120 Min)`,
      timeLimitMinutes: 120,
      itemCount: formItems.length,
      itemIds: formItems.map((it) => it.id),
    };
  });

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

module.exports = { buildNhaCptStudyLayers };
