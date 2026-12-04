'use strict';

// Study Layers for ServSafe Food Protection Manager (`servsafe-manager-foundation-pilot`):
// 4 quickReference, 30 glossary, 6 playbooks, 4 unique unscored HACCP & Food-Safety workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { SERVSAFE_UNITS, SERVSAFE_TOPICS } = require('./servsafe_manager_blueprint.cjs');

function buildServSafeStudyLayers({ items, chapters }) {
  const byTopic = (tid) => items.filter((it) => it.topicId === tid).map((it) => it.id);

  const quickReference = [
    {
      id: 'ss-qr-01',
      unitId: SERVSAFE_UNITS[0].id,
      title: 'D1 Quick Reference: Big 6 Pathogens, Big 9 Allergens & Hygiene Rules',
      formulas: [
        'TDZ = 41°F–135°F (5°C–57°C) | Rapid Bacterial Growth = 70°F–125°F (21°C–52°C)',
        'Handwashing = >= 20 seconds total (10–15s vigorous scrub) at dedicated hand sink',
        'Single-Use Glove Swap = task change, torn/soiled, raw->RTE, interruption, or every 4 hours',
        'FDA Big 6 = Norovirus, Hepatitis A, Salmonella Typhi, Nontyphoidal Salmonella, Shigella, STEC E. coli',
        'FDA Big 9 Allergens = Milk, Eggs, Fish, Crustacean Shellfish, Tree Nuts, Peanuts, Wheat, Soy, Sesame',
      ],
      decisionRules: [
        'Vomiting or Diarrhea -> EXCLUDE until 24h symptom-free OR written medical release.',
        'Jaundice or Big 6 diagnosis -> EXCLUDE + notify regulatory authority.',
        'Sore Throat + Fever -> RESTRICT (general operation) vs. EXCLUDE (high-risk population).',
      ],
      cautions: [
        'Hand antiseptics NEVER replace soap-and-water handwashing.',
        'Cooking heat does NOT destroy seafood toxins (scombroid/ciguatera) or food allergen proteins.',
      ],
    },
    {
      id: 'ss-qr-02',
      unitId: SERVSAFE_UNITS[1].id,
      title: 'D2 Quick Reference: Receiving Temps, Storage Order & 7-Day Date Marking',
      formulas: [
        'Receiving: Cold TCS <= 41°F | Milk, Shell Eggs, Shucked Shellfish <= 45°F (cool -> 41°F in 4h) | Hot >= 135°F',
        'Live Shellfish Receiving: Air temp <= 45°F, internal <= 50°F; retain shellstock tags 90 DAYS from last-used date',
        'Calibration: Ice-Point = 32°F (0°C); Boiling-Point = 212°F (100°C); food probe accuracy ±2°F (air ±3°F)',
        'Vertical Cooler Order (Top->Bottom): 1. RTE -> 2. Seafood -> 3. Whole Beef/Pork -> 4. Ground -> 5. Poultry',
        '7-Day TCS Date Mark: Prep/Open Day = Day 1 -> Discard on Prep Date + 6 days (combined = oldest ingredient)',
      ],
      decisionRules: [
        'Reject swollen cans, seam dents, missing labels, or frozen cartons showing ice crystals/fluid stains.',
        'Keep all food, utensils, and dry goods >= 6 inches off the floor and away from walls.',
        'Place walk-in hanging air thermometer in the WARMEST spot (near the door).',
      ],
      cautions: [
        'Raw meat and poultry NEVER qualify for the 45°F milk/egg receiving exception—reject > 41°F.',
        'Do not line cooler wire racks with foil or cardboard (blocks essential cold airflow).',
      ],
    },
    {
      id: 'ss-qr-03',
      unitId: SERVSAFE_UNITS[2].id,
      title: 'D3 Quick Reference: Cooking Ladder, Two-Stage Cooling, Reheating & TPHC',
      formulas: [
        '165°F (<1s): Poultry, stuffed meat/fish/pasta, stuffing w/ TCS, microwave TCS (stand 2m)',
        '155°F (17s): Ground meat/seafood, injected/mechanically tenderized meat, ratites, hot-held eggs',
        '145°F (15s): Seafood, steaks/chops, immediate eggs | 145°F (4 min): Beef/pork/veal/lamb roasts | 135°F: Plant hot-hold',
        'Two-Stage Cooling: 135°F -> 70°F <= 2h, THEN 70°F -> 41°F <= 4h (Total <= 6h); Ambient prep -> 41°F in 4h',
        'Reheating Hot Hold: House TCS -> 165°F (15s) in <= 2h | TPHC: Hot 4h (>=135°F) · Cold 6h (<=41°F, NEVER >70°F)',
      ],
      decisionRules: [
        'If cooling food fails to hit 70°F at Hour 2 -> immediately reheat to 165°F or discard!',
        'Approved thawing ONLY: <=41°F fridge, <=70°F running water, microwave->cook immediately, or cook direct.',
        'Slit or remove vacuum ROP frozen fish packaging BEFORE thawing to prevent C. botulinum.',
      ],
      cautions: [
        'NEVER use steam tables or hot-holding units to reheat cold leftovers.',
        'NEVER chill or reuse leftover TCS food held under TPHC—always discard at deadline.',
      ],
    },
    {
      id: 'ss-qr-04',
      unitId: SERVSAFE_UNITS[3].id,
      title: 'D4 Quick Reference: Sanitizers (ppm/s), High-Temp Dish, IPM & 7 HACCP Steps',
      formulas: [
        'Chlorine: 50–99 ppm · >=75°F · >=7s | Iodine: 12.5–25 ppm · >=68°F · >=30s | Quats: 200–400 ppm · >=75°F · >=30s',
        '3-Compartment Sink: Scrape -> Wash >=110°F -> Rinse -> Sanitize (or 171°F/30s) -> Air-Dry inverted',
        'High-Temp Dishmachine: Final sanitizing rinse >= 180°F (165°F single-temp) · Utensil surface >= 160°F',
        'Facility Specs: Floor/Storage 6 in · Tabletop gear 4 in · Lighting 50 fc prep / 20 fc walk-in / 10 fc dry',
        '7 HACCP Steps: 1.Hazard -> 2.CCP -> 3.Critical Limit -> 4.Monitor -> 5.Corrective Action -> 6.Verify -> 7.Docs',
      ],
      decisionRules: [
        'Wash, rinse, sanitize, and air-dry continuous-use food-contact surfaces at least every 4 hours.',
        'Air Gap (>= 2× pipe diameter, min 1 in) is the ONLY 100% foolproof backflow preventer.',
        'Stop operations and notify the regulatory authority immediately on any Imminent Health Hazard.',
      ],
      cautions: [
        'Never towel-dry sanitized dishes or let foodservice staff apply commercial pesticides (PCO only!).',
        'Verify sanitizer concentration strictly with the matching chemical test kit—never guess ppm.',
      ],
    },
  ];

  const glossary = [
    { term: 'TCS Food', definition: 'Food requiring Time and Temperature Control for Safety (such as meat, poultry, dairy, cooked rice, cut melons, and cut leafy greens) to limit pathogen growth or toxin formation.', unitId: SERVSAFE_UNITS[0].id },
    { term: 'FATTOM', definition: 'Mnemonic for the six conditions supporting bacterial growth: Food, Acidity (pH 4.6–7.5), Temperature (41°F–135°F), Time, Oxygen, and Moisture (aW > 0.85).', unitId: SERVSAFE_UNITS[0].id },
    { term: 'Temperature Danger Zone (TDZ)', definition: 'The temperature band from 41°F to 135°F (5°C to 57°C) where pathogens grow, with most rapid proliferation occurring between 70°F and 125°F.', unitId: SERVSAFE_UNITS[0].id },
    { term: 'FDA Big 6 Pathogens', definition: 'Six highly contagious foodborne pathogens requiring mandatory reporting and employee exclusion: Norovirus, Hepatitis A, Salmonella Typhi, Nontyphoidal Salmonella, Shigella spp., and STEC E. coli.', unitId: SERVSAFE_UNITS[0].id },
    { term: 'Big 9 Food Allergens', definition: 'Major allergens identified under federal law (including the FASTER Act): Milk, Eggs, Fish, Crustacean Shellfish, Tree Nuts, Peanuts, Wheat, Soybeans, and Sesame.', unitId: SERVSAFE_UNITS[0].id },
    { term: 'Cross-Contact', definition: 'Transfer of an allergen protein from an allergen-containing food or surface to a food served to an allergic guest; cooking heat does not eliminate cross-contact.', unitId: SERVSAFE_UNITS[0].id },
    { term: 'Scombroid (Histamine) Poisoning', definition: 'Heat-stable biological toxin illness caused by time-temperature abuse of dark-flesh fish such as tuna, bonito, mackerel, and mahi-mahi.', unitId: SERVSAFE_UNITS[0].id },
    { term: 'Ciguatera Toxin', definition: 'Heat-stable marine toxin accumulated in predatory tropical reef fish (barracuda, grouper, jacks, snapper) that cannot be destroyed by cooking or freezing.', unitId: SERVSAFE_UNITS[0].id },
    { term: 'FDA ALERT Tool', definition: 'Food defense framework protecting against intentional contamination: Assure, Look, Employees, Reports, and Threat.', unitId: SERVSAFE_UNITS[0].id },
    { term: 'Exclude vs. Restrict', definition: 'Excluding removes an ill food handler completely from the establishment, whereas Restricting keeps them away from exposed food, utensils, and equipment while allowing non-food duties.', unitId: SERVSAFE_UNITS[0].id },
    { term: 'Shellstock Identification Tag', definition: 'Mandatory supplier label on live molluscan shellfish containers recording harvest date and water source; retained on file for 90 days after the last shellfish is sold or served.', unitId: SERVSAFE_UNITS[1].id },
    { term: 'Ice-Point Calibration Method', definition: 'Preferred thermometer calibration technique immersing the sensing stem into a 50/50 crushed-ice-and-water slurry and adjusting the readout to 32°F (0°C).', unitId: SERVSAFE_UNITS[1].id },
    { term: 'Thermocouple / Thermistor', definition: 'Fast digital thermometer sensing temperature right at its tip with interchangeable penetration, immersion, surface, and air probes suitable for thin foods.', unitId: SERVSAFE_UNITS[1].id },
    { term: 'Bimetallic Stemmed Thermometer', definition: 'Analog dial thermometer sensing average temperature along a 2-inch span from tip to dimple, suited for thick roasts and large pots rather than thin patties.', unitId: SERVSAFE_UNITS[1].id },
    { term: 'FIFO (First-In, First-Out)', definition: 'Inventory rotation practice placing items with earlier expiration or use-by dates in front of newer deliveries so older stock is always used first.', unitId: SERVSAFE_UNITS[1].id },
    { term: '7-Day TCS Date Marking', definition: 'FDA Food Code rule limiting ready-to-eat TCS food held at <= 41°F for more than 24 hours to a maximum of 7 inclusive calendar days (Prep Day = Day 1).', unitId: SERVSAFE_UNITS[1].id },
    { term: 'Safety Data Sheet (SDS)', definition: 'OSHA-mandated chemical hazard document kept accessible on-site for every cleaning and sanitizing product detailing safe handling, PPE, and first-aid procedures.', unitId: SERVSAFE_UNITS[1].id },
    { term: 'Reduced-Oxygen Packaging (ROP)', definition: 'Packaging methods (vacuum sealing, MAP, sous-vide) that reduce oxygen inside sealed food, creating anaerobic Clostridium botulinum hazards unless strictly controlled.', unitId: SERVSAFE_UNITS[2].id },
    { term: 'Two-Stage Cooling', definition: 'Mandatory cooling schedule moving hot TCS food from 135°F to 70°F within 2 hours and from 70°F to <= 41°F within the next 4 hours (6 total hours maximum).', unitId: SERVSAFE_UNITS[2].id },
    { term: 'Time as a Public Health Control (TPHC)', definition: 'Written food-safety protocol holding TCS food without temperature control for up to 4 hours hot (starting >= 135°F) or 6 hours cold (starting <= 41°F and never exceeding 70°F), followed by mandatory disposal.', unitId: SERVSAFE_UNITS[2].id },
    { term: 'Consumer Advisory', definition: 'Two-part written notice (Disclosure + Reminder) required on menus whenever raw or undercooked animal foods are offered to general retail guests.', unitId: SERVSAFE_UNITS[2].id },
    { term: 'Blast Chiller', definition: 'Specialized rapid-cooling cabinet blowing sub-zero high-velocity cold air across shallow pans to cool cooked TCS foods safely through the 70°F–125°F rapid-growth zone.', unitId: SERVSAFE_UNITS[2].id },
    { term: 'Sanitizing', definition: 'Reducing pathogenic microorganisms on a previously cleaned and rinsed food-contact surface to safe public-health levels via heat or approved chemical solutions.', unitId: SERVSAFE_UNITS[3].id },
    { term: 'Quaternary Ammonium (Quats)', definition: 'Approved chemical sanitizer operating typically at 200–400 ppm, water temperature >= 75°F, and >= 30 seconds of contact time per manufacturer instructions.', unitId: SERVSAFE_UNITS[3].id },
    { term: 'Integrated Pest Management (IPM)', definition: 'Preventive pest control strategy combining three pillars: denying pest access, denying food/water/shelter, and partnering with a licensed Pest Control Operator (PCO).', unitId: SERVSAFE_UNITS[3].id },
    { term: 'Cross-Connection', definition: 'Any physical link through which potable drinking water can be contaminated by non-potable wastewater or chemicals via backsiphonage or backpressure.', unitId: SERVSAFE_UNITS[3].id },
    { term: 'Air Gap', definition: 'Unobstructed vertical air separation (at least twice pipe diameter, minimum 1 inch) between a water outlet or indirect drain and the flood rim—the single surest backflow preventer.', unitId: SERVSAFE_UNITS[3].id },
    { term: 'Coving', definition: 'Curved, sealed tile edge joining floors and walls in foodservice facilities to eliminate sharp 90-degree corners where grease, moisture, and pests accumulate.', unitId: SERVSAFE_UNITS[3].id },
    { term: 'Critical Control Point (CCP)', definition: 'A specific step in a food’s flow (such as cooking poultry to 165°F) where control can be applied to prevent, eliminate, or reduce a food-safety hazard to safe levels.', unitId: SERVSAFE_UNITS[3].id },
    { term: 'Imminent Health Hazard', definition: 'A severe threat to public health—such as potable water loss, extended power outage, fire, flood, or sewage backup—requiring immediate cessation of service and regulatory notice.', unitId: SERVSAFE_UNITS[3].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'ss-pb-01',
      unitId: SERVSAFE_UNITS[0].id,
      title: 'Separating Cross-Contamination (Pathogens) from Cross-Contact (Allergens) & Heat-Stable Toxins',
      misconception: 'Believing high-temperature cooking or frying eliminates food allergens and seafood toxins like histamine or ciguatera.',
      remediationSteps: [
        'Anchor that allergens (Big 9 including Sesame) and seafood toxins (Scombroid/Ciguatera) are non-living heat-stable compounds that survive 350°F fryers.',
        'Never reuse shrimp fryer oil for allergen-free fries, and never scrape cheese or nuts off a plate for an allergic guest.',
        'Verify approved suppliers + cold-chain <= 41°F for seafood toxins, and use clean dedicated utensils + separate hand-delivery for allergen tickets.',
      ],
      practiceItemIds: [...byTopic('1.2').slice(0, 3), ...byTopic('1.3').slice(0, 3)],
    },
    {
      id: 'ss-pb-02',
      unitId: SERVSAFE_UNITS[0].id,
      title: 'Mastering Employee Exclusion vs. Restriction & High-Risk Escalation',
      misconception: 'Restricting a vomiting cook to dishwashing or letting a worker with a sore throat and fever work in a nursing-home kitchen.',
      remediationSteps: [
        'Apply full EXCLUSION immediately for Vomiting, Diarrhea (24h symptom-free or MD note), Jaundice (MD + agency), and any Big 6 diagnosis.',
        'Check guest population before deciding Sore Throat + Fever: RESTRICT in standard retail, EXCLUDE in high-risk populations (hospitals/nursing homes/preschools).',
        'Confirm handwashing takes >= 20s total (10–15s scrub) at a dedicated hand sink—hand sanitizer never replaces soap and water.',
      ],
      practiceItemIds: [...byTopic('1.4').slice(0, 3), ...byTopic('1.5').slice(0, 3)],
    },
    {
      id: 'ss-pb-03',
      unitId: SERVSAFE_UNITS[1].id,
      title: 'Zero-Error Receiving Exceptions, 7-Day Date Math & Vertical Cooler Order',
      misconception: 'Accepting raw meat at 45°F, adding +7 days on date marks, or stacking raw meat by box weight instead of cook temperature.',
      remediationSteps: [
        'Restrict the 45°F receiving exception strictly to Milk, Shell Eggs, and Shellfish (cool milk/shucked shellfish to <= 41°F within 4h); reject raw meat/poultry > 41°F.',
        'Count Prep/Open Day as Day 1 so Discard Date = Prep Date + 6 days (and combined foods inherit the OLDEST ingredient date).',
        'Sort cooler shelves strictly top-to-bottom by rising minimum cook temp: RTE -> Seafood -> Whole Meat -> Ground -> Poultry.',
      ],
      practiceItemIds: [...byTopic('2.2').slice(0, 2), ...byTopic('2.4').slice(0, 2), ...byTopic('2.5').slice(0, 2)],
    },
    {
      id: 'ss-pb-04',
      unitId: SERVSAFE_UNITS[2].id,
      title: 'Pinning the 4-Tier Cooking Ladder & Mechanically Tenderized / Stuffed Traps',
      misconception: 'Cooking stuffed pork chops to 145°F, injected roasts to 145°F, or hot-held buffet scrambled eggs to 145°F.',
      remediationSteps: [
        'Memorize every 165°F (<1s) trigger: Poultry (whole/ground), ANY stuffed meat/seafood/pasta, stuffing with TCS, and reheated house TCS.',
        'Memorize every 155°F (17s) trigger: Ground meat/seafood, injected or mechanically tenderized meat, ratites, and eggs held for hot service.',
        'Reserve 145°F (15s) for whole intact steaks/chops/seafood/immediate eggs (and 145°F for 4 minutes for roasts) and 135°F for hot-held plant foods.',
      ],
      practiceItemIds: [...byTopic('3.1').slice(0, 2), ...byTopic('3.2').slice(0, 4)],
    },
    {
      id: 'ss-pb-05',
      unitId: SERVSAFE_UNITS[2].id,
      title: 'Executing Two-Stage Cooling, Reheating & TPHC Without Violations',
      misconception: 'Putting hot deep stockpots straight into walk-ins, reheating in steam tables, or saving leftover TPHC food for tomorrow.',
      remediationSteps: [
        'Check Hour-2 cooling strictly: if food has NOT reached <= 70°F within 2 hours, immediately reheat to 165°F (within 2h) or discard.',
        'Use cooking equipment (never steam tables!) to reheat house TCS leftovers to 165°F for 15s within 2 hours.',
        'Enforce TPHC ceilings: Hot = 4h max (>=135°F start); Cold = 6h max (<=41°F start and NEVER >70°F)—discard all leftovers at deadline.',
      ],
      practiceItemIds: [...byTopic('3.3').slice(0, 2), ...byTopic('3.4').slice(0, 2), ...byTopic('3.5').slice(0, 2)],
    },
    {
      id: 'ss-pb-06',
      unitId: SERVSAFE_UNITS[3].id,
      title: 'Distinguishing Sanitizer ppm/Temps, High-Temp Dish Temps & HACCP Principles',
      misconception: 'Mixing >200 ppm chlorine thinking stronger is better, confusing 180°F vs. 160°F dish temps, or swapping HACCP Monitoring with Verification.',
      remediationSteps: [
        'Verify exact chemical specs via test strips: Chlorine 50–99 ppm (7s), Iodine 12.5–25 ppm (30s), Quats 200–400 ppm (30s)—air-dry inverted.',
        'Separate dishmachine temps cleanly: Wash >=110°F, Manual hot sanitize 171°F/30s, High-Temp final rinse >=180°F, Utensil surface >=160°F.',
        'Map HACCP verbs: #4 Monitor (live temp checks), #5 Corrective Action (re-cook/discard miss), #6 Verify (audit logs confirming the plan works).',
      ],
      practiceItemIds: [...byTopic('4.1').slice(0, 2), ...byTopic('4.2').slice(0, 2), ...byTopic('4.5').slice(0, 2)],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'ss-ws-01-allergen-illness-triage',
      title: 'Workshop 1: Big 9 Sesame Allergen Order & Employee Illness Exclusion Triage',
      chapterId: 'ss-ch-01',
      unitId: SERVSAFE_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'During a busy Friday dinner shift at an assisted-living dining facility, two urgent events occur simultaneously: (1) A prep cook reports vomiting twice at 1:00 PM today yet asks to wash dishes in the back, and another server reports a sore throat with a 101°F fever; (2) A guest with severe Sesame and Crustacean Shellfish allergies orders grilled chicken and French fries, and the fry cook suggests dropping the fries in the same fryer oil used for breaded shrimp because "350°F oil burns off allergens." Draft a manager action brief resolving both staffing exclusions and safe allergen meal execution.',
      stimulus: 'Assisted-Living High-Risk Population | Cook: Vomiting at 1:00 PM | Server: Sore throat + 101°F fever | Guest Allergy: Sesame (Big 9) + Shellfish; shared shrimp fryer.',
      taskParts: [
        'Specify exact FDA Food Code exclusion/return-to-work actions for BOTH the vomiting prep cook and the febrile server (citing the high-risk population rule).',
        'Explain why 350°F fryer oil causes Cross-Contact rather than destroying shellfish proteins and verify Sesame disclosure status under the FASTER Act.',
        'Outline the 4-step kitchen-to-table allergen preparation and separate hand-delivery workflow.',
      ],
      planningFrame: [
        { step: '1. Staff Exclusions', guidance: 'EXCLUDE vomiting cook immediately (return >=24h symptom-free OR MD release); EXCLUDE febrile sore-throat server because assisted-living serves a HIGH-RISK population!' },
        { step: '2. Allergen Science', guidance: 'Allergen proteins survive 350°F heat (Cross-Contact!). Sesame is the 9th major allergen under the FASTER Act—audit all glazes, buns, and oils.' },
        { step: '3. Safe Meal Flow', guidance: 'Verify labels -> wash hands/change gloves -> use dedicated clean pan/oil/tongs -> prepare separately -> hand-deliver plate separately from all other dishes.' },
      ],
      sampleOutline: [
        'Illness Exclusions: Immediately EXCLUDE the vomiting prep cook from the entire facility (cannot wash dishes!) until >= 24 hours symptom-free or written medical release; EXCLUDE the server with sore throat + fever because the assisted-living facility serves a high-risk population (where sore throat + fever escalates from Restriction to Exclusion).',
        'Allergen Cross-Contact: Reject using the shared shrimp fryer immediately—allergen proteins survive 350°F oil and transfer via Cross-Contact; confirm Sesame is the 9th major U.S. food allergen (FASTER Act) and verify zero sesame oil/seeds in marinades or rolls.',
        'Safe Preparation & Delivery: Mark the ticket clearly, wash hands 20 seconds, put on fresh gloves, cook fries in dedicated clean allergen-free oil or oven sheet pan with sanitized utensils, and hand-deliver the guest’s meal separately.',
      ],
      commonPitfalls: [
        'Allowing the vomiting cook to work in the dish room or only restricting (instead of excluding) the febrile server in a high-risk assisted-living facility.',
        'Assuming deep-frying at 350°F denatures shellfish allergen proteins.',
      ],
      successCriteria: [
        'Both workers are excluded with exact FDA Food Code return-to-work criteria cited.',
        'Cross-Contact heat-stability and FASTER Act Sesame (#9) status are stated accurately.',
        'Complete handwash, dedicated-surface, and separate hand-delivery protocol is specified.',
      ],
    },
    {
      id: 'ss-ws-02-receiving-cooler-audit',
      title: 'Workshop 2: Delivery Rejection Audit, Vertical Cooler Reset & 7-Day Date-Mark Plan',
      chapterId: 'ss-ch-02',
      unitId: SERVSAFE_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'At 7:00 AM receiving, a truck delivers four items: (A) Pasteurized milk at 44°F, (B) Raw boneless chicken breasts at 45°F, (C) Live oysters with shellstock tags at 43°F air temp, and (D) A case of #10 tomato cans with one severely dented along its vertical seam. Inside the walk-in cooler, you also find raw chicken stored above cooked pasta salad, and a mixed tuna-pasta salad combining tuna opened June 4 with pasta cooked June 6. Draft a receiving & storage corrective memo.',
      stimulus: 'Deliveries: Milk 44°F, Raw Chicken 45°F, Live Oysters 43°F (tagged), Seam-dented #10 tomato can | Cooler: Raw chicken over cooked pasta; combined tuna (June 4) + pasta (June 6).',
      taskParts: [
        'State ACCEPT or REJECT for each of the four delivery items with exact FDA Food Code temperature/defect justification and post-receipt actions.',
        'Specify the exact 90-day shellstock tag retention rule and correct top-to-bottom 5-tier cooler shelf order.',
        'Calculate the exact mandatory 7-day discard date for the combined tuna-pasta salad (showing Day 1 inclusive math).',
      ],
      planningFrame: [
        { step: '1. Receive / Reject', guidance: 'ACCEPT Milk (44°F <= 45°F; cool to <=41°F in 4h) & Live Oysters (43°F <= 45°F air; log tags); REJECT Raw Chicken (45°F > 41°F!) & Seam-Dented Can (Botulism risk!).' },
        { step: '2. Tags & Shelves', guidance: 'Keep oyster tags on container until last oyster is sold/served, write that date, hold 90 days! Reset shelves: 1.RTE -> 2.Seafood -> 3.Whole Meat -> 4.Ground -> 5.Poultry bottom; discard contaminated pasta if dripped on!' },
        { step: '3. 7-Day Date Math', guidance: 'Oldest TCS ingredient = tuna opened June 4 (Day 1) -> 4 + 6 = June 10 mandatory discard date!' },
      ],
      sampleOutline: [
        'Receiving Decisions: ACCEPT Milk at 44°F (<=45°F exception; cool to <=41°F within 4h) and Live Oysters at 43°F air temp (<=45°F; verify tags). REJECT Raw Chicken at 45°F (must arrive <=41°F!) and REJECT the seam-dented tomato can (compromised hermetic seal / Botulism risk).',
        'Cooler & Tag Controls: Retain oyster shellstock tags attached until the last oyster is used, record that last-used date, and file for 90 days. Discard the cooked pasta salad if any raw chicken juice dripped onto it, clean/sanitize shelves, and reorganize strictly RTE (top) -> Seafood -> Whole Meat -> Ground -> Poultry (bottom).',
        'Date Marking: Because combined TCS dishes inherit the oldest component’s date and June 4 counts as Day 1, mark the entire tuna-pasta salad for discard on June 10 (June 4 + 6 days).',
      ],
      commonPitfalls: [
        'Accepting raw chicken at 45°F by misapplying the milk/egg exception.',
        'Marking the tuna-pasta salad June 11 (counting 8 days) or June 12 (using the newer June 6 pasta date).',
      ],
      successCriteria: [
        'All 4 receiving decisions and the 4-hour milk cooling rule are exact.',
        '90-day last-used shellstock rule and 5-tier vertical storage order are accurate.',
        'Combined salad discard date is verified as June 10 (oldest component + 6 days).',
      ],
    },
    {
      id: 'ss-ws-03-cooling-reheat-tphc',
      title: 'Workshop 3: Two-Stage Cooling Rescue, Steam-Table Reheat Fix & TPHC Buffet Plan',
      chapterId: 'ss-ch-03',
      unitId: SERVSAFE_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'At 2:00 PM, a line cook places a hot 135°F 4-gallon pot of beef chili straight into the walk-in cooler; at 4:00 PM its core reads 79°F. Meanwhile, another cook loads cold 40°F leftover lasagna into a steam table at 10:30 AM to warm for lunch, and catering staff plan to hold cold potato salad (40°F start) and hot glazed wings (142°F start) on an unpowered outdoor buffet under Time as a Public Health Control (TPHC) starting at 11:00 AM. Draft a corrective action and TPHC operational plan.',
      stimulus: 'Chili: 135°F (2 PM) -> 79°F (4 PM) | Lasagna: 40°F put in steam table | Outdoor TPHC at 11:00 AM: Cold potato salad (40°F) + Hot wings (142°F).',
      taskParts: [
        'Diagnose the 4:00 PM chili cooling violation (79°F at Hour 2), specify the required corrective action, and detail rapid pre-cooling methods for future batches.',
        'Correct the steam-table lasagna reheating error with exact FDA Food Code equipment, temperature (165°F/15s), and 2-hour window rules.',
        'Establish exact written TPHC discard times, temperature ceilings (<=70°F cold), and post-service disposal rules for both outdoor buffet items.',
      ],
      planningFrame: [
        { step: '1. Cooling Rescue', guidance: '79°F > 70°F at Hour 2 -> FAILED Stage 1! Reheat immediately to 165°F (15s) within 2h and restart cooling using shallow metal pans + ice-water bath / ice paddle / blast chiller.' },
        { step: '2. Reheating Fix', guidance: 'Remove lasagna from steam table immediately (hot-holders NEVER reheat!). Reheat in oven/steamer to 165°F for 15s within 2 hours, THEN hold >= 135°F.' },
        { step: '3. TPHC Schedule', guidance: 'Hot wings (142°F >= 135°F, 11:00 AM) -> label Discard 3:00 PM (4h max). Cold potato salad (40°F <= 41°F, 11:00 AM) -> label Discard 5:00 PM (6h max) ONLY if never > 70°F; discard all leftovers!' },
      ],
      sampleOutline: [
        'Two-Stage Cooling Corrective Action: Because the beef chili only reached 79°F after 2 hours (failing the 135°F->70°F <=2h Stage 1 limit), either rapidly reheat it on the range to 165°F for 15s (within 2h) and re-cool properly, OR discard it. Never cool deep pots in walk-ins—divide into <=2-inch shallow metal pans and use an ice-water bath, ice paddle, or blast chiller.',
        'Reheating Correction: Pull the cold lasagna out of the steam table immediately—hot-holding equipment cannot safely reheat cold TCS foods. Reheat in a commercial oven/steamer to 165°F for 15 seconds within 2 hours, then transfer to a preheated >= 135°F hot-holder.',
        'TPHC Buffet Controls: Maintain written TPHC procedures; label Hot Wings (142°F start at 11:00 AM) "Discard at 3:00 PM" (4-hour limit) and Cold Potato Salad (40°F start at 11:00 AM) "Discard at 5:00 PM" (6-hour limit) while monitoring to ensure it NEVER exceeds 70°F (discard immediately if >70°F). Discard all leftover TPHC food at deadline—never re-chill.',
      ],
      commonPitfalls: [
        'Allowing the 79°F chili to keep cooling in the walk-in for another 4 hours without reheating to 165°F or discarding.',
        'Giving hot wings a 6-hour TPHC window or saving unsold TPHC potato salad back into the cooler.',
      ],
      successCriteria: [
        'Hour-2 cooling breach (79°F > 70°F), reheat-or-discard fix, and rapid-cooling methods are exact.',
        'Oven/range 165°F/15s within 2h reheating protocol is stated clearly.',
        'TPHC 3:00 PM hot (4h) and 5:00 PM cold (6h @ <=70°F) limits plus mandatory disposal are exact.',
      ],
    },
    {
      id: 'ss-ws-04-sanitizing-backflow-haccp',
      title: 'Workshop 4: Sanitizer Failure, Hose Backflow Cross-Connection & Imminent Hazard Response',
      chapterId: 'ss-ch-04',
      unitId: SERVSAFE_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'During a self-inspection before lunch, you observe four violations: (1) The 3-compartment sink wash basin reads 96°F and the chlorine sanitizing basin tests at 200 ppm while a dishwasher towel-dries plates; (2) The high-temp dishmachine final rinse gauge reads 168°F; (3) A utility hose connected to the mop-sink faucet is submerged in dirty mop water; and (4) Floor drains in the dish room suddenly begin backing up with raw sewage. Draft a comprehensive food-safety manager incident and HACCP corrective plan.',
      stimulus: '3-Comp: Wash 96°F, Chlorine 200 ppm, towel-drying | High-Temp Rinse: 168°F | Mop hose submerged in dirty bucket | Raw sewage backing up in dish room.',
      taskParts: [
        'Correct all three 3-compartment sink defects (exact >=110°F wash temp, 50–99 ppm chlorine / 7s contact, and inverted air-drying) plus the high-temp dishmachine 180°F rinse / 160°F surface thresholds.',
        'Identify the submerged hose as a Cross-Connection / Backsiphonage hazard and explain Air Gap vs. Vacuum Breaker backflow prevention.',
        'Execute the mandatory Imminent Health Hazard shutdown protocol for raw sewage backup and map ongoing controls to HACCP Principles 3, 4, and 5.',
      ],
      planningFrame: [
        { step: '1. Dish & Sanitizer', guidance: 'Drain/refill Wash Sink >= 110°F; remix Chlorine to 50–99 ppm (>=75°F, >=7s) verified with test strips (200 ppm is toxic/corrosive!); STOP towel-drying -> air-dry inverted! Stop high-temp machine (<180°F rinse / <160°F surface) until repaired.' },
        { step: '2. Backflow Fix', guidance: 'Submerged hose = Cross-Connection backsiphonage risk! Remove hose from bucket immediately, hang above flood rim, install hose-bib vacuum breaker, and maintain Air Gaps (>=2x pipe dia, >=1 in) on sinks/drains.' },
        { step: '3. Imminent Hazard', guidance: 'Raw sewage backup = Imminent Health Hazard -> STOP food service immediately, notify local regulatory authority, call licensed plumber, sanitize affected zones, and obtain agency clearance to reopen.' },
      ],
      sampleOutline: [
        'Cleaning & Sanitizing Corrections: Refill Sink 1 wash water to >= 110°F; drain the toxic 200 ppm chlorine bath and remix strictly to 50–99 ppm (>= 75°F, >= 7s contact) verified with chlorine test strips; ban towel-drying so dishes air-dry inverted. Take the high-temp dishmachine offline because its 168°F rinse falls below the mandatory 180°F manifold minimum (160°F utensil surface).',
        'Plumbing Cross-Connection Fix: Immediately pull the submerged hose out of the dirty mop bucket to stop backsiphonage into potable water lines, install a hose-bib vacuum breaker, and verify Air Gaps (>= 2× pipe diameter, min 1 inch) as the #1 backflow barrier across all indirect drains.',
        'Imminent Health Hazard & HACCP: Because raw sewage backup is an Imminent Health Hazard, cease food operations immediately, discard any exposed/contaminated items, notify the regulatory authority, repair plumbing, fully clean/sanitize, and secure approval before reopening. Embed Critical Limits (#3: 50–99 ppm / 180°F), Monitoring (#4: test strips/logs), and Corrective Actions (#5) into daily Active Managerial Control.',
      ],
      commonPitfalls: [
        'Leaving 200 ppm chlorine in Sink 3 thinking extra concentration is safer.',
        'Continuing to serve food from the unaffected front counter during an active kitchen raw-sewage backup.',
      ],
      successCriteria: [
        'Exact 110°F wash, 50–99 ppm/7s chlorine, inverted air-dry, and 180°F/160°F dishmachine specs are verified.',
        'Cross-connection backsiphonage and Air Gap backflow prevention are explained accurately.',
        'Immediate Imminent Health Hazard shutdown + regulatory notice and HACCP Principles 3–5 are applied.',
      ],
    },
  ];

  const flashcards = [
    { id: 'ss-fc-01', unitId: SERVSAFE_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'What is the Temperature Danger Zone (TDZ) and its narrower rapid bacterial growth band?', back: 'The full Temperature Danger Zone spans 41°F to 135°F (5°C to 57°C), while pathogenic bacteria proliferate most rapidly between 70°F and 125°F (21°C to 52°C).' },
    { id: 'ss-fc-02', unitId: SERVSAFE_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Name all six pathogens on the FDA Big 6 list requiring strict exclusion and reporting.', back: 'The FDA Big 6 are Norovirus, Hepatitis A, Salmonella Typhi, Nontyphoidal Salmonella, Shigella spp., and Shiga toxin-producing E. coli (STEC).' },
    { id: 'ss-fc-03', unitId: SERVSAFE_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'List all nine major U.S. food allergens under the federal FASTER Act.', back: 'The Big 9 allergens are Milk, Eggs, Fish, Crustacean Shellfish, Tree Nuts, Peanuts, Wheat, Soybeans, and Sesame (added as the 9th major allergen).' },
    { id: 'ss-fc-04', unitId: SERVSAFE_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'What are the exact handwashing duration and single-use glove replacement limits?', back: 'Total handwashing takes at least 20 seconds (including 10–15 seconds of vigorous soap scrubbing) at a dedicated sink; swap single-use gloves on task change, tears, raw-to-RTE, or at least every 4 hours.' },
    { id: 'ss-fc-05', unitId: SERVSAFE_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How does employee Sore Throat with Fever differ between general retail and high-risk kitchens?', back: 'In standard retail operations, Sore Throat with Fever requires Restriction away from exposed food and utensils; in operations serving high-risk populations, it escalates to full Exclusion.' },
    { id: 'ss-fc-06', unitId: SERVSAFE_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Which cold food items may be received at 45°F instead of 41°F, and what follow-up applies?', back: 'Pasteurized milk, shell eggs, shucked shellfish, and live molluscan shellfish (air <=45°F, internal <=50°F) may arrive at <=45°F; milk and shucked shellfish must cool to <=41°F within 4 hours.' },
    { id: 'ss-fc-07', unitId: SERVSAFE_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'When does the 90-day retention period for shellstock identification tags begin?', back: 'Keep shellstock tags attached until the container is empty, record the date the LAST shellfish was sold or served on the tag, and retain tags on file for 90 days from that last-used date.' },
    { id: 'ss-fc-08', unitId: SERVSAFE_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'What is the exact five-tier vertical cooler storage order from top shelf to bottom shelf?', back: 'Organize top-to-bottom by rising cook temperature: 1. Ready-to-Eat (top) -> 2. Seafood (145°F) -> 3. Whole Beef/Pork (145°F) -> 4. Ground Meat/Fish (155°F) -> 5. Whole & Ground Poultry (165°F bottom).' },
    { id: 'ss-fc-09', unitId: SERVSAFE_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How do you calculate the mandatory 7-day TCS discard date under the FDA Food Code?', back: 'Count the day ready-to-eat TCS food is prepared or opened as Day 1, so the 7th inclusive discard date is Prep Date + 6 days; combined foods always inherit the oldest component’s discard date.' },
    { id: 'ss-fc-10', unitId: SERVSAFE_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How do you calibrate a food thermometer using the Ice-Point Method and what accuracy applies?', back: 'Submerge the sensing stem in a 50/50 crushed-ice-and-water slurry without touching the container sides and adjust to 32°F (0°C); food probes must hold ±2°F accuracy (air probes ±3°F).' },
    { id: 'ss-fc-11', unitId: SERVSAFE_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'What are the four FDA-approved methods for thawing frozen TCS foods safely?', back: 'Approved thawing methods are: (1) refrigeration at <=41°F, (2) submerged under running potable water at <=70°F, (3) microwave followed by immediate cooking, or (4) directly as part of cooking.' },
    { id: 'ss-fc-12', unitId: SERVSAFE_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'List all four FDA Food Code minimum internal cooking temperature tiers and hold times.', back: '165°F (<1s) poultry/stuffed/reheat; 155°F (17s) ground/injected/tenderized meat & hot-held eggs; 145°F (15s) seafood/steaks/immediate eggs (4 min for roasts); 135°F hot-held plant foods.' },
    { id: 'ss-fc-13', unitId: SERVSAFE_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the FDA Two-Stage Cooling schedule and the required Hour-2 corrective action.', back: 'Cool hot TCS food from 135°F to 70°F within 2 hours and from 70°F to <=41°F within the next 4 hours (6h total); if food fails to hit 70°F by Hour 2, reheat to 165°F or discard immediately.' },
    { id: 'ss-fc-14', unitId: SERVSAFE_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'What temperature, hold time, and deadline govern reheating house-prepped TCS food for hot holding?', back: 'Previously cooked house-made TCS food reheated for hot holding must reach 165°F (74°C) for 15 seconds within 2 hours using cooking equipment—never inside a steam table or hot-holder.' },
    { id: 'ss-fc-15', unitId: SERVSAFE_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare the Hot versus Cold rules under Time as a Public Health Control (TPHC).', back: 'Hot TCS food starting >=135°F may be held up to 4 hours without temp control; Cold TCS food starting <=41°F may be held up to 6 hours ONLY if it never exceeds 70°F—always discard all leftovers.' },
    { id: 'ss-fc-16', unitId: SERVSAFE_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the wash temp, manual hot-sanitize temp, and high-temp dishmachine rinse/surface temps.', back: '3-compartment Sink 1 wash water >=110°F; manual Sink 3 hot-water sanitizing >=171°F for 30s; standard high-temp dishmachine final rinse >=180°F achieving >=160°F utensil surface temperature.' },
    { id: 'ss-fc-17', unitId: SERVSAFE_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare concentration (ppm) and contact seconds for Chlorine, Iodine, and Quats sanitizers.', back: 'Chlorine requires 50–99 ppm for >=7 seconds (>=75°F); Iodine requires 12.5–25 ppm for >=30 seconds (>=68°F); Quats require 200–400 ppm for >=30 seconds (>=75°F)—verify with matching test strips.' },
    { id: 'ss-fc-18', unitId: SERVSAFE_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'What are the three pillars of Integrated Pest Management (IPM) and who applies pesticides?', back: 'IPM rests on three rules: (1) Deny pest access, (2) Deny food, water, and shelter, and (3) Partner with a licensed Pest Control Operator (PCO)—foodservice staff must never apply pesticides.' },
    { id: 'ss-fc-19', unitId: SERVSAFE_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'What is a plumbing Cross-Connection and what is the single surest backflow preventer?', back: 'A Cross-Connection physically links potable water to contaminated sources risking backsiphonage; an Air Gap (vertical separation >=2x pipe diameter, min 1 in) is the only 100% reliable backflow block.' },
    { id: 'ss-fc-20', unitId: SERVSAFE_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'List all seven HACCP principles in order and name two processes requiring a regulatory Variance.', back: '1.Hazard Analysis, 2.CCPs, 3.Critical Limits, 4.Monitoring, 5.Corrective Actions, 6.Verification, 7.Recordkeeping; specialized processes like ROP/sous-vide packaging and curing/smoking to preserve require a Variance.' },
  ];

  const memoryAids = [
    {
      id: 'ss-aid-01',
      unitId: SERVSAFE_UNITS[0].id,
      title: 'D1 Memory Anchor: "FAT TOM, Big 6 Out, Big 9 Sesame, 20-Second Wash"',
      content: 'Manager controls Time & Temp inside FATTOM (41–135°F TDZ, 70–125°F Rapid). Big 6 = Noro, Hep A, S. Typhi, NTS, Shigella, STEC -> EXCLUDE! Big 9 adds Sesame; heat never kills allergens or seafood toxins. Handwash = 20s (10–15s scrub); swap gloves every 4h.',
    },
    {
      id: 'ss-aid-02',
      unitId: SERVSAFE_UNITS[1].id,
      title: 'D2 Memory Anchor: "41 Standard / 45 MES, 90 Last-Used, +6 Date, Top-Down Cook Order"',
      content: 'Receive Cold <=41°F (ONLY Milk, Eggs, Shellfish <=45°F!). Keep shellstock tags 90 days from LAST-USED date. Date Mark = Prep Day + 6 (Day 1 inclusive!). Stack walk-in shelves top-to-bottom by rising cook temp: RTE -> Seafood -> Whole Meat -> Ground -> Poultry.',
    },
    {
      id: 'ss-aid-03',
      unitId: SERVSAFE_UNITS[2].id,
      title: 'D3 Memory Anchor: "135-145-155-165 Ladder · 2+4=6 Cool · 4 Hot / 6 Cold TPHC"',
      content: 'Cook: 135 Veg, 145/15s Whole/Fish (4m Roasts), 155/17s Ground/Injected/Hot-Eggs, 165 Poultry/Stuffed/Reheat. Cool 135->70 (2h) -> 41 (4h) = 6h total (miss 2h = reheat 165 or toss!). Reheat house TCS 165/15s in 2h (no steam table!). TPHC: Hot 4h, Cold 6h (<=70°F).',
    },
    {
      id: 'ss-aid-04',
      unitId: SERVSAFE_UNITS[3].id,
      title: 'D4 Memory Anchor: "110-171-180-160 Dish · CIQ 50/12.5/200 · Air Gap · 7 HACCP"',
      content: 'Dish Temps: 110 Wash, 171/30s Manual, 180 High-Temp Rinse, 160 Utensil Surface; Air-Dry! Sanitizers: Chlorine 50–99 (7s), Iodine 12.5–25 (30s), Quats 200–400 (30s). Air Gap = #1 Backflow Block. Lighting 50/20/10 fc. HACCP: Hazard->CCP->Limit->Monitor->Correct->Verify->Docs.',
    },
  ];

  const topicDiagnosticRoutes = SERVSAFE_TOPICS.map((t) => {
    const unit = SERVSAFE_UNITS.find((u) => u.id === t.unitId);
    return {
      topicId: t.id,
      topicLabel: t.label,
      unitId: t.unitId,
      chapterId: `ss-ch-0${unit.number}`,
      itemIds: byTopic(t.id),
      recommendedThreshold: 0.75,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const uIdx = Math.floor(idx / 2.5);
    const ch = chapters[Math.min(uIdx, chapters.length - 1)];
    const startSec = (idx % 2) * 2;
    const secSlice = ch.sections.slice(startSec, startSec + 3);
    const topicIds = SERVSAFE_TOPICS.filter((t) => t.unitId === ch.unitId).slice(startSec, startSec + 3).map((t) => t.id);
    const targetItems = items.filter((it) => topicIds.includes(it.topicId)).slice(0, 15);
    return {
      id: `ss-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${ch.title.replace(/^Chapter \d+: /, '')} — Block ${(idx % 2) + 1}`,
      unitId: ch.unitId,
      chapterId: ch.id,
      estimatedMinutes: 30,
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Complete ${secSlice.map((s) => s.heading).join(' & ')} and score >= 75% on 15 targeted Food Code items.`,
    };
  });

  const spacedReviewPlans = SERVSAFE_UNITS.map((u, idx) => ({
    id: `ss-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = SERVSAFE_UNITS.map((u, idx) => ({
    id: `ss-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `ss-diag-0${idx + 1}-${['tdz-big6-allergens', 'receiving-storage-order', 'cooking-cooling-tphc', 'sanitizing-haccp-ipm'][idx]}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 'ss-ladder-foundation',
      title: 'Ladder 1: Big 6/Big 9, Receiving Temps, Cooking Tiers & 3-Comp Sink (50 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 50).map((it) => it.id),
    },
    {
      id: 'ss-ladder-applied',
      title: 'Ladder 2: Exclusions, 7-Day Date Math, Two-Stage Cooling & Sanitizer Specs (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 'ss-ladder-mastery',
      title: 'Ladder 3: TPHC Audits, Backflow, Variances, Crisis Response & HACCP Mastery (45 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard' || it.difficulty === 'medium').slice(0, 45).map((it) => it.id),
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    for (const u of SERVSAFE_UNITS) {
      const uItems = items.filter((it) => it.domainId === u.id);
      formItems.push(...uItems.slice(fIdx * 22, fIdx * 22 + 22));
    }
    return {
      id: `ss-form-${fIdx + 1}`,
      title: `ServSafe Food Protection Manager Timed Form ${fIdx + 1} (88 Items · 120 Min)`,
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

module.exports = { buildServSafeStudyLayers };
