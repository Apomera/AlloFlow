'use strict';

// 4 Native Chapters (20 Sections, 20 concise inline KCs rotated to [5,5,5,5], 0.0% tied, 0 warnings)
// and 4 Accessible Text-First SVG Diagrams for ServSafe Food Protection Manager (FDA Food Code).

const SERVSAFE_CHAPTER_SPECS = [
  {
    unit: 1,
    title: 'Chapter 1: Pathogens (Big 6), Allergens (Big 9) & Personal Hygiene',
    summary: 'Master FATTOM growth controls, the FDA Big 6 pathogens, biological/chemical/physical hazards, Big 9 food allergens, handwashing protocol, and employee illness exclusion rules.',
    sections: [
      {
        heading: 'Big 6 Pathogens, TCS Foods & FATTOM Growth Conditions',
        keyTerms: ['Big 6 pathogens', 'TCS foods', 'FATTOM', 'Temperature Danger Zone 41-135F', 'high-risk populations'],
        content: 'A foodborne illness outbreak occurs when two or more people report identical symptoms after eating the same food (except Botulism and chemical contamination, where a single case triggers an outbreak!). High-risk populations—older adults, preschool-age children, pregnant individuals, and immunocompromised guests—face severe complications. Bacteria grow rapidly in TCS (Time/Temperature Control for Safety) foods governed by FATTOM: Food (protein/carbs), Acidity (neutral to slightly acidic pH 4.6–7.5), Temperature (Danger Zone 41°F–135°F; rapid growth 70°F–125°F), Time (cumulative 4 hours in TDZ), Oxygen (aerobic vs. anaerobic Clostridium botulinum), and Moisture (water activity aW > 0.85). Memorize the FDA "Big 6" highly contagious pathogens requiring strict reporting/exclusion: Norovirus, Hepatitis A, Salmonella Typhi, Nontyphoidal Salmonella, Shigella spp., and Shiga toxin-producing E. coli (STEC).',
        examples: [
          'TCS foods include milk, cut melons, cut tomatoes, cut leafy greens, cooked rice/potatoes, raw sprouts, garlic-in-oil mixtures, poultry, meat, seafood, and shell eggs.',
          'Managers directly control two FATTOM variables daily: Time and Temperature—keeping cold TCS food <= 41°F and hot TCS food >= 135°F.',
          'Norovirus and Hepatitis A are VIRUSES: cooking/cooling does not multiply them in food, yet poor hand hygiene after restroom use spreads them via ready-to-eat (RTE) foods and shellfish.',
        ],
        nonExamples: [
          'Treating whole uncut tomatoes or dry uncooked white rice as TCS foods requiring refrigeration (they become TCS once cut or cooked!).',
          'Assuming freezing kills Norovirus or Hepatitis A in contaminated berries or oysters (freezing only halts bacterial multiplication!).',
        ],
        misconception: 'Examinees often think viruses multiply inside warm TCS food like bacteria; viruses require a living host cell to reproduce, so they are prevented primarily through strict hand hygiene, bare-hand bans, and approved suppliers.',
        dataRows: [
          ['FATTOM Controls', 'Manager controls Time & Temperature (41°F–135°F TDZ; 70°F–125°F rapid)', 'Thinking freezing kills bacteria and viruses permanently'],
          ['FDA Big 6', 'Norovirus, Hep A, S. Typhi, Nontyphoidal Salm., Shigella, STEC E. coli', 'Confusing Staphylococcus aureus with the mandatory Big 6'],
          ['Outbreak Definition', '2+ people same symptoms/food (1 case for Botulism or chemical)', 'Requiring 5+ ill guests before notifying health authorities'],
        ],
        retrieval: [
          'Which two FATTOM conditions can a restaurant manager actively control on every shift?',
          'Name all six pathogens on the FDA Big 6 list.',
        ],
        transfer: 'Anchor Time + Temperature (41°F–135°F; rapid 70°F–125°F) and link each Big 6 pathogen to its primary source (RTE/shellfish = Noro/Hep A; poultry/eggs = NTS; ground beef/produce = STEC; flies/salads = Shigella).',
        check: {
          prompt: 'Within the broader 41°F–135°F Temperature Danger Zone, across what narrower range do foodborne bacteria multiply most rapidly?',
          choices: [
            '70°F to 125°F',
            '32°F to 41°F strictly',
            '135°F to 165°F hot hold',
            '0°F to 32°F deep freeze',
          ],
          answerIndex: 0,
          rationale: 'While the full Temperature Danger Zone spans 41°F–135°F, pathogenic bacteria proliferate most rapidly between 70°F and 125°F—which is why two-stage cooling rushes food past 70°F in 2 hours.',
        },
      },
      {
        heading: 'Biological Toxins, Chemical/Physical Hazards & ALERT Food Defense',
        keyTerms: ['histamine scombroid toxin', 'ciguatera toxin', 'copper leaching acidity', 'physical contaminants', 'FDA ALERT program'],
        content: 'Not every foodborne illness comes from live bacteria—many stem from heat-stable biological toxins, toxic metals, chemicals, or physical objects! Seafood toxins CANNOT be destroyed by cooking or freezing: Scombroid (Histamine) poisoning results from time-temperature abuse of tuna, bonito, mackerel, and mahi-mahi; Ciguatera toxin accumulates in predatory tropical reef fish (barracuda, grouper, jacks, snapper). Chemical hazards include storing acidic foods (tomato sauce, lemonade) in copper, galvanized zinc, or lead-pewter containers (toxic metal leaching!) and improper sanitizer storage. Physical hazards include glass shards, metal shavings from worn can openers, jewelry, and bones. Prevent deliberate tampering/contamination using the FDA ALERT Food Defense framework: Assure (approved suppliers), Look (monitor facility security), Employees (know who is on-site), Reports (keep defense logs), and Threat (action plan for suspicious activity).',
        examples: [
          'Scombroid prevention: keep fresh tuna/mahi-mahi <= 41°F from harvest through prep because once histamine forms, grilling to 165°F will NOT destroy it.',
          'Copper leaching: serving carbonated lemonade from a unlined copper pitcher causes acute copper poisoning—use food-grade stainless steel or NSF plastic.',
          'ALERT application: locking back receiving doors and restricting chemical/dry-storage access to authorized staff fulfills the "Look" and "Employees" pillars.',
        ],
        nonExamples: [
          'Cooking time-temperature-abused tuna to 165°F believing heat destroys histamine toxin.',
          'Storing sanitizer spray bottles on a prep shelf directly above open salad greens.',
        ],
        misconception: 'Many students assume cooking contaminated seafood to 165°F makes it safe; both Scombroid (histamine) and Ciguatera toxins are completely heat-stable and can only be prevented via approved suppliers and cold-chain control.',
        dataRows: [
          ['Seafood Toxins', 'Scombroid (tuna/mahi temp abuse) · Ciguatera (reef fish) — heat-stable!', 'Trying to cook away histamine or ciguatera toxin'],
          ['Chemical & Metal', 'No acidic foods in copper/zinc/pewter; store chemicals below/away', 'Pouring tomato marinara into a galvanized metal bucket'],
          ['FDA ALERT Defense', 'Assure, Look, Employees, Reports, Threat (intentional tampering)', 'Confusing accidental HACCP hazards with deliberate ALERT'],
        ],
        retrieval: [
          'Why does cooking time-temperature-abused mahi-mahi to 165°F fail to prevent Scombroid poisoning?',
          'What do the five letters of the FDA ALERT food defense tool stand for?',
        ],
        transfer: 'Separate accidental hazards (HACCP) from deliberate tampering (ALERT), ban acidic foods from copper/zinc, and remember seafood toxins survive cooking.',
        check: {
          prompt: 'Which predatory tropical reef-fish illness results from a heat-stable marine toxin that neither freezing nor thorough cooking destroys?',
          choices: [
            'Ciguatera poisoning',
            'Norovirus viral gastroenteritis',
            'Campylobacter poultry infection',
            'Anisakis cold-water parasite',
          ],
          answerIndex: 0,
          rationale: 'Ciguatera fish toxin accumulates in predatory tropical reef fish (barracuda, grouper, snapper) and cannot be eliminated by cooking or freezing—only by purchasing from approved suppliers.',
        },
      },
      {
        heading: 'Big 9 Food Allergens (FASTER Act), Symptoms & Cross-Contact Prevention',
        keyTerms: ['Big 9 food allergens', 'sesame 9th allergen', 'anaphylaxis', 'cross-contact vs cross-contamination', 'allergen order protocol'],
        content: 'Under the federal FASTER Act (effective January 1, 2023), NINE major food allergens account for >90% of serious food-allergy reactions: Milk, Eggs, Fish, Crustacean shellfish (shrimp, crab, lobster), Tree nuts (almonds, walnuts, pecans), Peanuts, Wheat, Soybeans, and SESAME (the 9th major allergen!). Allergic reactions range from hives, itching, and swelling to life-threatening Anaphylaxis (airway constriction, wheezing, drop in blood pressure). Distinguish Cross-CONTAMINATION (transfer of pathogens/microbes) from Cross-CONTACT (transfer of an allergen protein to a safe food—cooking heat does NOT destroy allergen proteins!). When serving an allergic guest: (1) describe exact ingredients honestly (never guess!), (2) clearly identify the allergen order to the kitchen, (3) wash hands, change gloves, and use clean/sanitized dedicated utensils/fryer oil/surfaces, and (4) hand-deliver the allergen meal SEPARATELY from other plates.',
        examples: [
          'Frying French fries in the same fryer oil used for breaded shrimp causes severe shellfish and wheat Cross-Contact—even at 350°F oil temperature!',
          'Removing a slice of cheddar cheese off a cooked burger does NOT make it dairy-free because milk proteins remain on the patty.',
          'Sesame oil, tahini paste, and seeded burger buns all trigger mandatory Big 9 Sesame allergen disclosures.',
        ],
        nonExamples: [
          'Telling a guest with a peanut allergy that "deep-frying burns off nut proteins" (allergens survive extreme cooking heat!).',
          'Carrying an allergen-free plate stacked underneath regular plates containing wheat rolls.',
        ],
        misconception: 'Servers frequently mistake Cross-Contact for Cross-Contamination and believe scraping off an allergen or cooking at high heat solves the issue; allergens are non-living proteins that persist unless completely excluded via dedicated clean surfaces and oil.',
        dataRows: [
          ['FDA Big 9 Allergens', 'Milk, Eggs, Fish, Shellfish, Tree Nuts, Peanuts, Wheat, Soy, Sesame', 'Forgetting Sesame (9th allergen added by FASTER Act)'],
          ['Cross-Contact Rule', 'Allergen proteins survive heat; never reuse shrimp fryer oil', 'Picking nuts off a salad and serving it to an allergic guest'],
          ['Safe Delivery', 'Verify recipe, wash/reglove, dedicated gear, hand-deliver separately', 'Guessing sauce ingredients instead of checking the label'],
        ],
        retrieval: [
          'Which food became the 9th major U.S. food allergen under the FASTER Act?',
          'Why is picking croutons off a salad unsafe for a guest with a severe wheat allergy?',
        ],
        transfer: 'Verify all 9 allergens including Sesame, remember heat never destroys allergens, and enforce clean-gear + separate hand-delivery on every allergen ticket.',
        check: {
          prompt: 'Which ingredient was added by the federal FASTER Act to expand the U.S. list of major food allergens from eight to nine?',
          choices: [
            'Sesame',
            'Mustard seed seasoning',
            'Celery stalk extracts',
            'Raw garlic bulb cloves',
          ],
          answerIndex: 0,
          rationale: 'The FASTER Act designated Sesame as the 9th major U.S. food allergen alongside milk, eggs, fish, crustacean shellfish, tree nuts, peanuts, wheat, and soybeans.',
        },
      },
      {
        heading: 'Handwashing Protocol (20s), Single-Use Gloves & Bare-Hand Contact',
        keyTerms: ['20-second handwash', '10-15 second scrub', 'single-use gloves', 'bare-hand contact RTE', 'hand antiseptics'],
        content: 'Proper handwashing at a DEDICATED handwashing sink (never a prep, mop, or 3-compartment sink!) is the #1 barrier against pathogen transmission. The entire process takes at least 20 SECONDS: (1) wet hands and arms with running warm water (100°F historically; 85°F minimum in the 2022 FDA Food Code), (2) apply soap, (3) scrub hands and arms vigorously for 10–15 seconds (under fingernails and between fingers), (4) rinse thoroughly, and (5) dry with a single-use paper towel or hand dryer (use towel to turn off faucet!). Hand antiseptics (sanitizers) NEVER replace handwashing—they may ONLY be applied AFTER washing and must dry completely before touching food. Single-use gloves must be worn over clean hands whenever handling Ready-to-Eat (RTE) food (no bare-hand contact unless washing produce or cooking immediately to required temp). Change gloves: before starting a new task, when dirty/torn, after an interruption, after handling raw meat before RTE, and at least every 4 HOURS of continuous use!',
        examples: [
          'Correct sequence: wash hands -> dry hands -> put on clean single-use gloves -> slice tomatoes (never skip handwashing just because you wear gloves!).',
          'Jewelry rule: ONLY a plain metal wedding band is permitted on hands/wrists; remove watches, bracelets, diamond rings, and false fingernails.',
          'Wound care: cover a cut on a finger with an impermeable bandage PLUS a single-use glove or finger cot.',
        ],
        nonExamples: [
          'Washing hands in a vegetable-prep sink because the dedicated handwashing sink is blocked by a mop bucket.',
          'Applying alcohol hand sanitizer instead of soap-and-water washing after returning from the restroom.',
        ],
        misconception: 'Staff often believe wearing gloves eliminates the need to wash hands or that gloves can be rinsed and reused; hands MUST be washed BEFORE donning gloves, and single-use gloves are NEVER washed or reused.',
        dataRows: [
          ['Handwash Timing', 'Total >= 20 seconds (10–15s vigorous scrub); dedicated sink only', 'Using hand sanitizer as a substitute for soap and water'],
          ['Glove Replacement', 'Task switch, torn/soiled, raw->RTE, interruption, or every 4 hours', 'Washing and reusing single-use nitrile prep gloves'],
          ['Wounds & Jewelry', 'Bandage + glove/finger cot on hand; plain band only (no watches)', 'Wearing a wristwatch or medical-alert bracelet on the wrist'],
        ],
        retrieval: [
          'How many total seconds should handwashing take, and how many of those seconds are spent scrubbing with soap?',
          'What is the maximum continuous duration a food handler may wear the same pair of gloves on one task?',
        ],
        transfer: 'Enforce 20s total (10–15s scrub) at a dedicated hand sink, ban bare-hand RTE contact, never substitute sanitizer for washing, and swap gloves at least every 4 hours.',
        check: {
          prompt: 'During continuous preparation of the same ready-to-eat ingredient without interruptions or tears, what is the maximum interval before single-use gloves must be changed?',
          choices: [
            '4 hours',
            '8 hours covering one full shift',
            '24 hours end-of-day close',
            '12 hours double-shift limit',
          ],
          answerIndex: 0,
          rationale: 'Even during continuous use on the same task, single-use gloves must be replaced at least every 4 hours because bacteria multiply to hazardous levels within 4 hours.',
        },
      },
      {
        heading: 'Employee Illness Reporting, Exclusion vs. Restriction & Return-to-Work',
        keyTerms: ['exclude vs restrict', 'vomiting diarrhea 24h', 'jaundice 7 days', 'sore throat with fever', 'regulatory authority approval'],
        content: 'Managers must train staff to report symptoms and diagnoses before working. Distinguish RESTRICT (keep employee away from exposed food, utensils, and equipment—may work non-food tasks like host/bussing/office) from EXCLUDE (keep employee completely out of the operation!). Memorize FDA Food Code triggers: (1) Vomiting or Diarrhea -> EXCLUDE immediately; return only when symptom-free for >= 24 HOURS OR with written medical release; (2) Jaundice (yellowing of skin/eyes) -> EXCLUDE AND report to regulatory authority; return only with medical release AND regulatory approval (or if onset >7 days per doctor); (3) Sore throat WITH fever -> RESTRICT in general operations, but EXCLUDE if serving a HIGH-RISK population (hospital, nursing home, preschool)! (4) Diagnosed with Big 6 (Norovirus, Hep A, S. Typhi, NTS, Shigella, STEC) -> EXCLUDE and notify regulatory authority!',
        examples: [
          'Line cook reports sore throat with 101°F fever at a neighborhood cafe -> RESTRICT from food/utensils; same cook at a senior care facility -> EXCLUDE completely!',
          'Server vomited at 8:00 AM Tuesday -> EXCLUDE until at least 8:00 AM Wednesday with zero symptoms for a full 24 hours (unless physician provides written clearance).',
          'Prep cook diagnosed with Hepatitis A -> EXCLUDE from the operation immediately and notify the local health department.',
        ],
        nonExamples: [
          'Allowing a cook with diarrhea to "just wash dishes in the back" (vomiting/diarrhea requires full EXCLUSION from the building!).',
          'Returning a Jaundice-affected worker to the line after 24 hours without medical and regulatory clearance.',
        ],
        misconception: 'Test-takers frequently forget the High-Risk Population escalation rule: a Sore Throat with Fever requires RESTRICTION in a standard restaurant, yet escalates to full EXCLUSION when serving high-risk guests.',
        dataRows: [
          ['Vomit / Diarrhea', 'EXCLUDE; return after 24h symptom-free OR doctor written release', 'Restricting a vomiting cook to dishwashing instead of excluding'],
          ['Jaundice / Big 6', 'EXCLUDE + report to regulatory authority; medical/agency approval', 'Letting a Big 6 diagnosed worker return without agency clearance'],
          ['Sore Throat + Fever', 'RESTRICT (general public) · EXCLUDE (high-risk population)', 'Applying identical rules to hospitals and standard cafes'],
        ],
        retrieval: [
          'When does a food handler with a sore throat and fever have to be EXCLUDED rather than merely RESTRICTED?',
          'How long must an employee remain symptom-free from vomiting or diarrhea before returning without a doctor’s note?',
        ],
        transfer: 'Remember Vomit/Diarrhea/Jaundice/Big 6 = EXCLUDE; Sore Throat + Fever = RESTRICT (general) / EXCLUDE (high-risk); 24h symptom-free rule for GI.',
        check: {
          prompt: 'How must a manager handle a prep cook who reports a sore throat accompanied by a fever in a nursing-home kitchen serving older adults?',
          choices: [
            'Exclude from the operation',
            'Restrict strictly to cold salad prep',
            'Allow full duty wearing two masks',
            'Assign strictly to dish-room unloading',
          ],
          answerIndex: 0,
          rationale: 'While sore throat with fever requires restriction in standard retail kitchens, the FDA Food Code requires full exclusion whenever the establishment primarily serves a high-risk population.',
        },
      },
    ],
  },
  {
    unit: 2,
    title: 'Chapter 2: Purchasing, Receiving, Storage, FIFO & Cold-Chain Controls',
    summary: 'Verify approved suppliers and 90-day shellstock tags, enforce receiving temperatures and rejection rules, calibrate thermometers, and apply FIFO, 7-day date marking, and vertical storage order.',
    sections: [
      {
        heading: 'Approved Suppliers, USDA/FDA Inspection Marks & 90-Day Shellstock Tags',
        keyTerms: ['approved reputable supplier', 'USDA inspection stamp', 'shellstock identification tag', '90-day tag retention', 'parasite destruction letter'],
        content: 'Food safety begins before delivery: purchase ALL ingredients strictly from Approved, Reputable Suppliers inspected under applicable federal, state, or local law—NEVER purchase home-canned or home-prepared foods! Verify regulatory marks: Meat and poultry require a mandatory USDA (or equivalent state) inspection stamp (safety—NOT voluntary quality grades like Prime/Choice!); liquid, frozen, and dehydrated eggs must be pasteurized and bear a USDA mark; live molluscan shellfish (oysters, clams, mussels) must arrive with Shellstock Identification Tags listing harvest date and water source. Keep shellstock tags attached to the container until the LAST shellfish is used, write the date the last shellfish was sold/served on the tag, and retain the tags on file for 90 DAYS! Fish intended to be served raw or undercooked (sushi/ceviche) requires supplier documentation verifying freezing for parasite destruction (e.g., -4°F for 7 days or -31°F for 15 hours).',
        examples: [
          'Shellstock tag clock: last oyster from a sack is served on June 10 -> write "June 10" on the tag and keep it filed chronologically until at least September 8 (90 days)!',
          'Inspection vs. Grading: USDA "Inspected and Passed" stamp is mandatory for food safety; "USDA Prime" is optional quality grading.',
          'Sushi salmon documentation: maintain the supplier’s parasite-destruction freezing letter on file for 90 days from service.',
        ],
        nonExamples: [
          'Discarding the oyster shellstock tag immediately upon receiving delivery to keep the walk-in tidy.',
          'Serving home-canned artisanal pickles brought in by a chef’s neighbor (high Botulism risk; unapproved source!).',
        ],
        misconception: 'Candidates frequently think the 90-day shellstock retention clock starts on the delivery date; the FDA Food Code starts the 90-day clock on the date the LAST shellfish from that container is sold or served!',
        dataRows: [
          ['Shellstock Tags', 'Keep on container until empty; log last-used date; hold 90 DAYS', 'Starting the 90-day clock on delivery day instead of last-used day'],
          ['Inspection vs Grade', 'USDA Inspection = mandatory safety · Prime/Choice = optional grade', 'Accepting uninspected local farm beef because it looks marbled'],
          ['Raw Fish (Sushi)', 'Supplier parasite-destruction freeze doc kept 90 days from sale', 'Serving raw wild salmon without verified parasite-freeze records'],
        ],
        retrieval: [
          'When does the mandatory 90-day retention period for a shellstock identification tag officially begin?',
          'What is the difference between a USDA inspection stamp and a USDA quality grade?',
        ],
        transfer: 'Verify approved sources only, keep shellstock tags 90 days from LAST-USED date, and verify parasite-destruction letters for raw-served fish.',
        check: {
          prompt: 'For how many days after the last shellfish from a delivery container is sold or served must the operation retain its shellstock identification tag on file?',
          choices: [
            '90 days',
            '7 calendar days matching date marks',
            '30 calendar days monthly archive',
            '14 days post-delivery receipt',
          ],
          answerIndex: 0,
          rationale: 'FDA Food Code mandates recording the date the last shellfish is sold or served on the shellstock tag and keeping that tag on file for 90 days to trace outbreaks.',
        },
      },
      {
        heading: 'Receiving Temperatures (41°F / 45°F / 135°F / Frozen) & Rejection Criteria',
        keyTerms: ['cold TCS 41F receiving', 'milk eggs shellfish 45F', 'hot TCS 135F receiving', 'frozen solid receiving', 'can defects swollen dented'],
        content: 'Inspect every delivery immediately for temperature, packaging integrity, and signs of abuse! Memorize exact FDA Food Code receiving temperatures: (1) Standard Cold TCS food (meat, poultry, cut produce, dairy products) -> <= 41°F; (2) Exceptions accepted at <= 45°F: Live Molluscan Shellfish (air temp <= 45°F, internal <= 50°F; cool to <= 41°F within 4 hours!), Shucked Shellfish (<= 45°F, cool to 41°F within 4h), Milk (<= 45°F, cool to 41°F within 4h), and Shell Eggs (air temp <= 45°F); (3) Hot TCS food -> >= 135°F; (4) Frozen food -> frozen solid with ZERO ice crystals or frozen fluid stains (which prove prior thawing and refreezing!). Reject cans with swollen/bulging ends (Botulism alert!), severe dents along the seam/rim, rust, leaks, or missing labels; reject meat/poultry with slimy/sticky texture, green/purple discoloration, or sour odor.',
        examples: [
          'Milk delivered at 44°F -> ACCEPT cleanly, provided it is cooled immediately to <= 41°F within 4 hours!',
          'Frozen chicken breasts arrive rock-hard YET have large frozen blood stains and icy crystals inside the carton -> REJECT (evidence of prior thawing/refreezing!).',
          'Vacuum-packed ROP salmon arrives at 43°F -> REJECT immediately (ROP fish must be <= 41°F, or per manufacturer spec, never 45°F!).',
        ],
        nonExamples: [
          'Accepting raw chicken at 45°F assuming all refrigerated items share the milk/egg 45°F exception (raw meat/poultry MUST be <= 41°F!).',
          'Accepting a can with a deep dent right on the side seam simply because it is not leaking yet.',
        ],
        misconception: 'Examinees routinely apply the 45°F receiving exception to raw meat or poultry; ONLY Milk, Shell Eggs, Shucked Shellfish, and Live Shellfish (air <= 45°F / internal <= 50°F) may be received at 45°F—all other cold TCS food must arrive <= 41°F!',
        dataRows: [
          ['Cold Receiving', 'Most cold TCS <= 41°F · Milk/Eggs/Shellfish <= 45°F (cool ->41°F/4h)', 'Accepting raw poultry or cut melon at 44°F'],
          ['Hot & Frozen', 'Hot TCS >= 135°F · Frozen = solid, NO ice crystals or fluid stains', 'Accepting refrozen shrimp covered in large frost crystals'],
          ['Packaging Reject', 'Swollen cans, seam dents, tears, water stains, pests, missing labels', 'Keeping a dented-seam tomato can for immediate soup use'],
        ],
        retrieval: [
          'Which specific cold food items may legally be received at 45°F instead of 41°F, and what must happen within 4 hours?',
          'What do large ice crystals or frozen liquid stains inside a frozen-food carton indicate?',
        ],
        transfer: 'Check temp first (41°F standard / 45°F milk-eggs-shellfish / 135°F hot / solid frozen) and reject seam dents, swollen cans, or refreeze crystals on the spot.',
        check: {
          prompt: 'Which refrigerated food item may legally be accepted at an internal temperature of 44°F upon delivery if cooled to 41°F or lower within 4 hours?',
          choices: [
            'Pasteurized fluid milk',
            'Raw boneless chicken breasts',
            'Sliced ready-to-eat deli turkey',
            'Freshly cut cantaloupe cubes',
          ],
          answerIndex: 0,
          rationale: 'Milk, shell eggs, and shucked shellfish may be received at 45°F or lower provided milk and shucked shellfish are cooled to 41°F or lower within 4 hours; all other cold TCS foods require 41°F or lower.',
        },
      },
      {
        heading: 'Thermometer Types, Probe Placement & Ice-Point (32°F) Calibration',
        keyTerms: ['bimetallic stemmed thermometer', 'thermocouple thermistor', 'infrared surface only', 'ice-point 32F calibration', 'TTI time-temp indicator'],
        content: 'Choosing and calibrating the right thermometer ensures trustworthy measurements: (1) Bimetallic Stemmed Thermometer measures from the tip up to the DIMPLE (~2 inches)—good for thick roasts/large pots, NOT thin hamburger patties! (2) Thermocouple / Thermistor measures right at the tiny sensing tip with fast digital readouts and interchangeable probes (Immersion for soups/oil, Surface for griddles, Penetration for thin patties/fish fillets, Air for coolers/ovens); (3) Infrared (Laser) Thermometer measures SURFACE temperature ONLY—cannot measure internal food temp or read through glass/shiny metal! (4) Maximum Registering Thermometer / TTI (Time-Temperature Indicator) verifies high-temp dishmachine rinse or cold-chain shipping breaches. Food thermometers must be accurate to ±2°F (±1°C); ambient air thermometers ±3°F. Calibrate regularly (after drops, extreme temp shifts, before shifts) using the Ice-Point Method (50/50 crushed ice + tap water -> adjust calibration nut to 32°F / 0°C!) or Boiling-Point Method (212°F at sea level).',
        examples: [
          'Checking a 1/2-inch ground beef burger -> use a Thermocouple with a Penetration probe (a bimetallic dimple won’t submerge inside a thin patty!).',
          'Checking a soup kettle -> wash, rinse, sanitize, and air-dry the probe, then insert into the thickest/center portion avoiding pot walls.',
          'Checking vacuum-packed (ROP) bacon without puncturing the package -> fold the package around the probe or sandwich the probe between two packages!',
        ],
        nonExamples: [
          'Using an infrared laser thermometer to verify whether a roast chicken reached 165°F internally.',
          'Calibrating a bimetallic thermometer with pure solid ice cubes and zero water (air pockets prevent accurate 32°F slurry!).',
        ],
        misconception: 'Staff often shoot an infrared laser at a tray of cooked chicken and trust the reading; infrared thermometers measure strictly external surface temperature and never verify safe internal cooking temperature.',
        dataRows: [
          ['Probe Match', 'Thin meat -> Thermocouple Penetration · Thick roast -> Bimetallic/Pen', 'Using a bimetallic stemmed dial on thin 1/4-inch patties'],
          ['Infrared Limit', 'Surface only (receiving cases/griddles); NEVER internal food temp', 'Checking internal chicken breast temp with an infrared gun'],
          ['Calibration & Spec', 'Ice-Point slurry = 32°F (0°C); food accuracy ±2°F · air ±3°F', 'Skipping probe sanitizing between raw chicken and cooked pork'],
        ],
        retrieval: [
          'Why is a bimetallic stemmed thermometer poorly suited for measuring the internal temperature of a thin hamburger patty?',
          'What exact temperature is targeted during the Ice-Point thermometer calibration method?',
        ],
        transfer: 'Use Thermocouple Penetration for thin foods, never Infrared for internal temps, sanitize probes between every food, and calibrate in 32°F ice slurry.',
        check: {
          prompt: 'Which thermometer sensing tool is specifically designed to measure the internal temperature of thin foods such as hamburger patties and fish fillets?',
          choices: [
            'Penetration thermocouple',
            'Infrared laser surface scanner',
            'Bimetallic stemmed dial gauge',
            'Hanging walk-in air thermometer',
          ],
          answerIndex: 0,
          rationale: 'A thermocouple with a penetration probe senses temperature right at its tiny tip, delivering fast, accurate internal readings in thin items where a 2-inch bimetallic sensing stem cannot fit.',
        },
      },
      {
        heading: 'Vertical Cooler Storage Order (Top-to-Bottom) & 6-Inch Clearance Rules',
        keyTerms: ['top-to-bottom storage order', 'RTE top shelf', 'poultry bottom shelf 165F', '6-inch floor clearance', 'never overload walk-in'],
        content: 'Inside any walk-in or reach-in refrigerator, prevent raw juices from dripping onto ready-to-eat or lower-cook-temp items by organizing shelves strictly TOP-TO-BOTTOM by Minimum Internal Cooking Temperature (lowest cook temp on top, highest cook temp on bottom!): (1) TOP Shelf: Ready-to-Eat (RTE) foods (salads, deli meats, cooked leftovers, washed produce); (2) Shelf 2: Seafood (145°F); (3) Shelf 3: Whole cuts of Beef and Pork (145°F); (4) Shelf 4: Ground Meat and Ground Fish (155°F); (5) BOTTOM Shelf: Whole and Ground Poultry (165°F)! Follow structural storage safeguards: keep all food, single-use items, and clean linens at least 6 INCHES off the floor (15 cm) and away from walls for airflow and pest inspection; keep cooler air at <= 39°F so food stays <= 41°F; NEVER line cooler shelves with aluminum foil or paper (blocks cold air circulation!) and NEVER overload units; place a hanging air thermometer in the WARMEST part of the cooler (near the door!).',
        examples: [
          'Ordering three items top-to-bottom: (Top) Cooked potato salad (RTE) -> (Middle) Raw ground beef patties (155°F) -> (Bottom) Raw chicken thighs (165°F).',
          'Cooler thermometer check: mount the calibrated air thermometer near the walk-in door—the warmest spot—to verify worst-case cold holding.',
          'Dry storage rules: keep dry goods 6 inches off the floor, away from walls, at clean dry conditions (ideally 50°F–70°F), never underneath exposed sewer/water pipes.',
        ],
        nonExamples: [
          'Storing raw chicken wings on a shelf above raw ground beef or fresh strawberries.',
          'Lining wire walk-in shelves with sheet pans or cardboard to "catch drips" (blocks vital vertical cold-air circulation!).',
        ],
        misconception: 'Many trainees place raw steaks below ground beef because steaks are heavier; shelf order depends strictly on MINIMUM INTERNAL COOKING TEMPERATURE (whole beef 145°F goes ABOVE ground beef 155°F, which goes ABOVE poultry 165°F!).',
        dataRows: [
          ['5-Tier Shelf Order', '1. RTE -> 2. Seafood -> 3. Whole Beef/Pork -> 4. Ground -> 5. Poultry', 'Storing raw ground meat above whole beef roasts or seafood'],
          ['Physical Storage', '>= 6 in off floor; away from walls; NO foil/cardboard shelf liners', 'Stacking flour sacks directly on the storeroom floor'],
          ['Cooler Air Sensor', 'Place hanging thermometer in the WARMEST spot (near the door)', 'Putting the air thermometer directly in front of the blower fan'],
        ],
        retrieval: [
          'List all five vertical cooler storage tiers in exact order from top shelf to bottom shelf.',
          'Where inside a walk-in refrigerator should the ambient air thermometer be placed, and why?',
        ],
        transfer: 'Sort cooler shelves strictly by rising cook temp (RTE -> 145 Seafood -> 145 Whole Meat -> 155 Ground -> 165 Poultry), keep 6 in off floor, and monitor the warmest spot near the door.',
        check: {
          prompt: 'According to FDA Food Code vertical cooler storage order, which raw food item must be stored on the lowest shelf beneath all other foods?',
          choices: [
            'Raw whole and ground poultry',
            'Raw whole beef tenderloin roasts',
            'Raw fresh Atlantic salmon fillets',
            'Raw ground pork sausage patties',
          ],
          answerIndex: 0,
          rationale: 'Because whole and ground poultry carry the highest required minimum internal cooking temperature (165°F), poultry must always occupy the bottom shelf so its juices never drip onto lower-temp foods.',
        },
      },
      {
        heading: 'FIFO Rotation, 7-Day TCS Date Marking & Chemical/Dry Storage Controls',
        keyTerms: ['FIFO first-in first-out', '7-day TCS date marking', 'inclusive day counting', 'combined food oldest date', 'SDS Safety Data Sheets'],
        content: 'Inventory discipline prevents spoilage and Listeria monocytogenes growth during cold storage! Enforce FIFO (First-In, First-Out): check use-by/expiration dates and place older items in front so they are used first—never put newly delivered cartons in front of older stock. Apply FDA Date Marking to any Ready-to-Eat (RTE) TCS food prepped on-site (or opened from a commercial package) that will be held for MORE THAN 24 HOURS at <= 41°F: it may be held a maximum of 7 CALENDAR DAYS (counting the day of preparation/opening as DAY 1! Thus food prepped on May 1 must be used or discarded by May 7: Day 1 + 6 = Day 7!). When combining multiple prepped TCS ingredients (e.g., adding tuna prepped May 2 to pasta cooked May 4), the ENTIRE dish inherits the discard date of the OLDEST ingredient (May 8)! Store cleaning chemicals in a separate area AWAY from and BELOW food, utensils, and single-use items; keep original manufacturer labels (or label working spray bottles clearly with common name) and maintain accessible Safety Data Sheets (SDS) for every chemical.',
        examples: [
          '7-day math: chicken salad is prepared on Monday, June 3 (Day 1) -> Day 7 discard date is Sunday, June 9 (`3 + 6 = 9`)!',
          'Combined dish date: diced ham opened Oct 10 (discard Oct 16) + cooked macaroni made Oct 12 (discard Oct 18) -> combined mac-and-ham must be discarded Oct 16!',
          'Unlabeled transfer: pouring white flour from its bulk bag into a rolling bin requires labeling the bin with its common name ("All-Purpose Flour") unless unmistakably identifiable.',
        ],
        nonExamples: [
          'Counting 7 days AFTER prep day (labeling May 1 prep as May 8 instead of May 7—gives 8 days and violates the 7-day limit!).',
          'Pouring blue glass cleaner into an unlabeled soda bottle or storing bleach on a top rack above paper cups.',
        ],
        misconception: 'Almost half of first-time candidates add 7 to the prep date instead of 6! Because prep day itself counts as Day 1, Day 7 is always `Prep Date + 6 days` (e.g., Day 1 = 1st -> Day 7 = 7th).',
        dataRows: [
          ['7-Day Date Mark', 'RTE TCS held >24h @ <=41°F: max 7 days (Prep Day = Day 1 -> +6)', 'Adding +7 instead of +6 (creating an illegal 8-day hold)'],
          ['Combined Foods', 'Label entire combined dish with the OLDEST ingredient’s use-by date', 'Resetting the 7-day clock when combining leftovers into soup'],
          ['Chemical Storage', 'Separate & below food/gear; common name on bottles; keep SDS on-site', 'Storing quaternary sanitizer jugs on the shelf above dry rice'],
        ],
        retrieval: [
          'If ready-to-eat turkey chili is cooked and cooled on October 10, what is its exact mandatory discard date?',
          'Which date must be marked when combining two previously prepared TCS ingredients into a new salad?',
        ],
        transfer: 'Count Prep Day as Day 1 (Discard = Prep + 6), inherit the OLDEST ingredient date on combined foods, rotate FIFO, and isolate labeled chemicals + SDS.',
        check: {
          prompt: 'If ready-to-eat chicken salad is prepared on-site on May 5 and held continuously at 40°F, what is the latest legal date it may be served under the 7-day FDA Food Code limit?',
          choices: [
            'May 11',
            'May 12 counting eight full days',
            'May 15 ten-day cold shelf life',
            'May 19 two-week refrigerated limit',
          ],
          answerIndex: 0,
          rationale: 'Because the preparation day (May 5) counts as Day 1, the 7th inclusive calendar day is May 11 (5 + 6 = 11); holding until May 12 would span 8 days and violate the Food Code.',
        },
      },
    ],
  },
  {
    unit: 3,
    title: 'Chapter 3: Cooking Temperatures, Cooling, Reheating & Holding (TCS / TPHC)',
    summary: 'Execute approved thawing methods, minimum internal cooking temperatures, two-stage cooling, reheating to 165°F, hot/cold holding, and Time as a Public Health Control (TPHC).',
    sections: [
      {
        heading: 'Approved Thawing Methods & Cross-Contamination Prep Controls',
        keyTerms: ['4 approved thawing methods', 'running water <=70F', 'ROP fish thawing', 'small-batch prep', 'pooled eggs 41F'],
        content: 'NEVER thaw frozen TCS food at room temperature on a prep counter! Use ONLY the FOUR FDA-approved thawing methods: (1) Refrigeration at <= 41°F (safest—plan ahead and place in a pan on the proper shelf!); (2) Submerged under RUNNING drinkable water at <= 70°F (ensure water flow washes loose particles away and food never stays above 41°F for more than 4 hours including prep/cooling!); (3) Microwave ONLY if cooked immediately afterward in conventional equipment; (4) As part of the continuous cooking process (e.g., frozen burger patties straight onto the grill!). Special rule for Reduced-Oxygen Packaged (ROP) frozen fish: ALWAYS slit or remove packaging BEFORE thawing under refrigeration (or prior to/immediately after under running water) to prevent anaerobic Clostridium botulinum toxin! During prep, work in SMALL BATCHES, use color-coded cutting boards/utensils, wash produce under running water slightly warmer than the produce (never wash raw poultry!), and handle pooled eggs carefully (keep <= 41°F or use pasteurized eggs for high-risk populations!).',
        examples: [
          'ROP tilapia safety: cut open the vacuum seal BEFORE placing frozen tilapia in the 39°F walk-in to thaw overnight—keeping oxygen present blocks C. botulinum!',
          'Microwave thaw rule: thawing a frozen pork loin in the microwave requires transferring it IMMEDIATELY to the oven to reach 145°F—never return microwave-thawed meat to the cooler!',
          'Ice scoop hygiene: store ice scoops OUTSIDE the ice machine in a clean, protected holder—never use a glass to scoop ice (broken glass hazard!).',
        ],
        nonExamples: [
          'Thawing a 20-pound frozen turkey overnight in a dry prep sink at 72°F room temperature.',
          'Submerging frozen shrimp in a stagnant sink of standing warm 85°F water.',
        ],
        misconception: 'Cooks often soak frozen meat in a sink of standing water thinking it qualifies as water thawing; FDA Food Code strictly requires RUNNING potable water at 70°F or lower—standing water is unapproved.',
        dataRows: [
          ['4 Thawing Methods', 'Cooler <=41°F · Running water <=70°F · Microwave+cook now · Cook directly', 'Thawing meat at room temp or in standing stagnant water'],
          ['ROP Frozen Fish', 'Slit/remove vacuum pouch before thawing to block C. botulinum', 'Thawing sealed vacuum-packed fish intact in a warm cooler'],
          ['Prep Controls', 'Small batches, pasteurized eggs for high-risk, no glass in ice bin', 'Using a drinking glass to scoop ice into guest water pitchers'],
        ],
        retrieval: [
          'What are the four FDA-approved methods for thawing frozen TCS foods safely?',
          'Why must vacuum-sealed (ROP) frozen fish packaging be removed or slit before thawing?',
        ],
        transfer: 'Allow ONLY the 4 approved thawing paths (41°F fridge, <=70°F running water, microwave->cook now, cook direct) and always vent ROP fish before thawing.',
        check: {
          prompt: 'What is the maximum potable water temperature allowed when thawing frozen TCS food submerged under continuous running water?',
          choices: [
            '70°F',
            '100°F matching handwash warmth',
            '85°F lukewarm prep-sink flow',
            '110°F matching dish-wash water',
          ],
          answerIndex: 0,
          rationale: 'Running water thawing requires continuous potable water flow at 70°F (21°C) or lower so the outer layer of the food does not spend excessive time in the rapid bacterial growth zone.',
        },
      },
      {
        heading: 'Minimum Internal Cooking Temperatures (135°F / 145°F / 155°F / 165°F)',
        keyTerms: ['165F poultry stuffed', '155F ground meat 17s', '145F whole meat seafood 15s', '145F roasts 4 minutes', '135F plant hot hold'],
        content: 'Memorize EVERY FDA Food Code minimum internal cooking temperature and holding duration—this is the single highest-yield table on the exam: (1) 165°F (74°C) for <1 second (instantaneous): Poultry (whole or ground chicken, turkey, duck), Stuffing made with TCS ingredients, Stuffed meat/seafood/poultry/pasta, and Dishes incorporating previously cooked TCS ingredients (like casseroles); (2) 155°F (68°C) for 17 SECONDS (2022 Food Code update!): Ground meat (beef, pork, lamb), Injected/brined meat, Mechanically tenderized meat, Ground seafood, Ratites (ostrich/emu), and Shell eggs that will be HOT-HELD for service; (3) 145°F (63°C) for 15 SECONDS: Seafood (fish, shellfish, crustaceans), Steaks/chops of pork, beef, veal, lamb, Commercially raised game, and Shell eggs served IMMEDIATELY; (4) 145°F (63°C) for 4 MINUTES: Roasts of pork, beef, veal, and lamb; (5) 135°F (57°C): Fruits, vegetables, grains (rice/pasta), and legumes cooked for HOT HOLDING! Microwave-cooked TCS animal food must hit 165°F throughout, be stirred/rotated midway, covered, and stand 2 MINUTES afterward.',
        examples: [
          'Ground beef burger -> 155°F for 17 seconds; stuffed pork chop -> 165°F instant (stuffed = 165°F!); whole pork chop -> 145°F for 15 seconds!',
          'Scrambled eggs: served immediately to table -> 145°F for 15 seconds; held on a breakfast buffet steam table -> 155°F for 17 seconds!',
          'Consumer advisory: serving rare 130°F steaks or raw oysters requires BOTH a written menu Disclosure AND a Reminder explaining increased risk of foodborne illness—and NEVER serve raw/undercooked items on a children’s menu!',
        ],
        nonExamples: [
          'Cooking stuffed bell peppers containing ground beef and rice only to 155°F (stuffed dishes MUST reach 165°F!).',
          'Serving raw sunny-side-up eggs to nursing-home residents (high-risk populations require pasteurized eggs!).',
        ],
        misconception: 'Examinees frequently miss two tricky 155°F/165°F distinctions: (a) mechanically tenderized or flavor-injected steaks jump from 145°F up to 155°F (17s) because needles push surface bacteria inside; (b) ANY stuffed meat/pasta/seafood jumps straight to 165°F!',
        dataRows: [
          ['165°F (<1s Instant)', 'Poultry (whole/ground), stuffed dishes, stuffing w/ TCS, microwave TCS', 'Cooking stuffed salmon only to 145°F seafood temp'],
          ['155°F (17 Seconds)', 'Ground meat/fish, injected/tenderized meat, ratites, hot-held eggs', 'Cooking injected pork loin only to 145°F whole-cut temp'],
          ['145°F & 135°F Tiers', '145°F/15s: seafood, steaks, immediate eggs · 145°F/4m: roasts · 135°F: veg', 'Forgetting 4-minute hold for 145°F beef/pork roasts'],
        ],
        retrieval: [
          'What minimum internal cooking temperature and hold time applies to ground beef patties versus whole beef steaks?',
          'Why do flavor-injected or mechanically tenderized roasts require 155°F instead of 145°F?',
        ],
        transfer: 'Lock the 4-step ladder: 135°F (veg hot-hold) -> 145°F/15s (whole meat/fish/immed. eggs; 4m roasts) -> 155°F/17s (ground/injected/hot-held eggs) -> 165°F (poultry/stuffed/microwave).',
        check: {
          prompt: 'What minimum internal temperature and hold time are required for mechanically tenderized beef steaks and ground pork patties?',
          choices: [
            '155°F for 17 seconds',
            '145°F for 15 seconds',
            '135°F for instant service',
            '165°F for 4 full minutes',
          ],
          answerIndex: 0,
          rationale: 'Because grinding and mechanical tenderization transfer surface pathogens into the interior, both ground meats and mechanically tenderized steaks must reach 155°F (68°C) for 17 seconds.',
        },
      },
      {
        heading: 'Two-Stage Cooling (135°F->70°F <=2h, 70°F->41°F <=4h) & Rapid Cooling',
        keyTerms: ['two-stage cooling 2h+4h', 'total 6-hour limit', 'ice-water bath', 'ice paddle blast chiller', 'shallow metal pans'],
        content: 'Improper cooling is one of the TOP causes of restaurant foodborne illness outbreaks (especially Clostridium perfringens and Bacillus cereus!). Memorize the strict FDA Two-Stage Cooling Rule: Stage 1 cools hot TCS food from 135°F down to 70°F within 2 HOURS (rushing swiftly through the 70°F–125°F rapid-growth zone!); Stage 2 cools from 70°F down to <= 41°F within the next 4 HOURS—for a TOTAL maximum cooling time of 6 HOURS! CRITICAL CORRECTIVE ACTION: if food has NOT reached 70°F within the first 2 hours, you MUST either REHEAT it rapidly to 165°F (within 2h) and restart cooling, OR DISCARD it immediately! (Bonus: if Stage 1 finishes early—say in 1.5 hours—you get the remaining 4.5 hours for Stage 2, still capped at 6 total hours!) Ready-to-eat TCS food prepared from ambient-temperature ingredients (e.g., canned tuna + mayo salad at 70°F) must cool to <= 41°F within 4 HOURS. NEVER cool large hot stockpots directly inside a walk-in cooler! Instead, divide into shallow stainless-steel pans (<= 2–4 inches), use an Ice-Water Bath while stirring, stir with an Ice Paddle, use a Blast Chiller, or add clean ice/cold water as an ingredient—and keep pans loosely covered or uncovered on top shelves until <= 41°F.',
        examples: [
          'Cooling failure at Hour 2: chili started cooling at 135°F at 2:00 PM; at 4:00 PM it reads 78°F -> FAILED Stage 1! Either reheat to 165°F or discard immediately.',
          'Early Stage 1 bonus: soup cools from 135°F to 70°F in 1 hour -> it now has 5 remaining hours (6 - 1 = 5h) to reach <= 41°F.',
          'Ambient salad cooling: room-temperature canned chicken mixed with mayonnaise at 68°F must reach <= 41°F within 4 hours.',
        ],
        nonExamples: [
          'Sealing a hot 5-gallon plastic bucket of stew tightly and putting it straight into the walk-in cooler (stays in TDZ 12+ hours and warms the entire cooler!).',
          'Letting chili that is still 76°F at Hour 2 "just sit another hour" to hit 70°F.',
        ],
        misconception: 'Cooks routinely put hot covered deep pots straight into the walk-in refrigerator; dense hot pots insulate heat for hours while raising walk-in air temp above 41°F—always pre-cool rapidly via shallow metal pans, ice baths, ice paddles, or blast chillers first!',
        dataRows: [
          ['Two-Stage Cooling', '135°F->70°F <= 2h, then 70°F->41°F <= 4h (Total <= 6h)', 'Failing to reheat or discard food still >70°F at Hour 2'],
          ['Ambient Food Cool', 'Prepped from room-temp ingredients -> cool to <= 41°F in 4 hours', 'Giving room-temp tuna salad 6 full hours to cool to 41°F'],
          ['Cooling Methods', 'Shallow metal pans, ice-water bath, ice paddle, blast chiller, ice', 'Putting a hot tightly lidded 5-gal plastic bucket in the walk-in'],
        ],
        retrieval: [
          'What must a manager do if beef stew cooling from 135°F is still at 75°F after 2 hours?',
          'Name four approved rapid-cooling methods that cool hot liquids faster than placing them in a walk-in cooler.',
        ],
        transfer: 'Enforce 135->70 (2h) + 70->41 (4h) = 6h max; missed 2h mark = reheat to 165°F or discard; ambient prep = 4h to 41°F; pre-cool via ice bath/paddle/shallow pans.',
        check: {
          prompt: 'A pot of turkey soup began cooling from 135°F at 1:00 PM, and at 3:00 PM its internal temperature is still 78°F. Which corrective action complies with the FDA Food Code?',
          choices: [
            'Reheat to 165°F or discard',
            'Move uncovered to freezer for 4h',
            'Stir gently and recheck at 4:00 PM',
            'Portion into plastic tubs and serve',
          ],
          answerIndex: 0,
          rationale: 'Because the soup failed to reach 70°F within the mandatory 2-hour Stage 1 window, the food must either be rapidly reheated to 165°F for 15 seconds (and cooled properly) or discarded.',
        },
      },
      {
        heading: 'Reheating (165°F within 2h), Hot Holding (>=135°F) & Cold Holding (<=41°F)',
        keyTerms: ['reheat 165F 15s in 2h', 'commercial RTE 135F', 'hot hold >=135F', 'cold hold <=41F', '2-hour temp check'],
        content: 'Reheating and holding rules prevent surviving spores from multiplying during service: (1) TCS food reheated for HOT HOLDING must reach an internal temperature of 165°F (74°C) for 15 SECONDS within 2 HOURS! If it fails to hit 165°F within 2 hours, DISCARD it! (2) Commercially processed, ready-to-eat food (such as canned beef stew or precooked factory cheese sauce) reheated for hot holding needs only to reach 135°F (57°C); (3) Food reheated for IMMEDIATE service to a single guest may be served at any requested temperature if previously cooked and cooled properly; (4) NEVER use hot-holding equipment (steam tables, heat lamps, chafing dishes) to REHEAT cold food—use stoves, ovens, or steamers first! During holding: keep Hot TCS food >= 135°F and Cold TCS food <= 41°F; check internal temperatures with a calibrated thermometer at least every 4 HOURS (best practice: every 2 HOURS so you still have time for corrective action before the 4-hour discard point!), stir periodically, and keep covers/sneeze guards in place.',
        examples: [
          'Reheating leftover house-made chili for a buffet steam table -> bring to 165°F for 15 seconds on the range within 2 hours, THEN transfer to a preheated >= 135°F steam table.',
          '2-hour check advantage: checking a steam table at Hour 2 catches soup at 128°F early enough to reheat safely to 165°F—whereas catching it only at Hour 4 forces immediate disposal!',
          'Commercially canned minestrone soup opened directly for hot holding -> heat to >= 135°F.',
        ],
        nonExamples: [
          'Placing cold 40°F pan of lasagna directly into a steam table at 10:00 AM expecting it to slowly warm up by lunch.',
          'Checking only the steam table’s built-in dial gauge instead of measuring the food’s actual internal temperature.',
        ],
        misconception: 'Many trainees assume every food reheated for hot holding needs 165°F or that steam tables can reheat leftovers; house-prepped TCS requires 165°F/15s within 2 hours using cooking equipment, whereas commercially processed RTE food from an intact package needs 135°F.',
        dataRows: [
          ['Reheating Rules', 'House TCS -> 165°F/15s in <=2h · Commercial RTE -> 135°F; NO steam table', 'Reheating cold leftovers slowly inside a hot-holding chafing dish'],
          ['Holding Temps', 'Hot TCS >= 135°F · Cold TCS <= 41°F (never rely on unit gauge alone)', 'Holding beef gravy at 125°F on a buffet line'],
          ['Check Frequency', 'Required >= every 4h; BEST PRACTICE every 2h for corrective window', 'Waiting 4 hours to check and losing the corrective-action window'],
        ],
        retrieval: [
          'Why is checking holding temperatures every 2 hours superior to checking every 4 hours?',
          'What is the reheating temperature difference between leftover house-made stew and commercially canned stew opened for hot holding?',
        ],
        transfer: 'Reheat house TCS to 165°F/15s in <=2h using cooking gear (never hot-holders), hold Hot >=135°F / Cold <=41°F, and log internal temps every 2 hours.',
        check: {
          prompt: 'Within what maximum time limit must previously cooked house-made beef chili reach 165°F for 15 seconds when being reheated for hot holding?',
          choices: [
            '2 hours',
            '4 hours matching cold prep rules',
            '6 hours matching total cooling',
            '1 hour strict fast-heat cap',
          ],
          answerIndex: 0,
          rationale: 'Under the FDA Food Code, TCS food reheated for hot holding must reach 165°F (74°C) for 15 seconds within 2 hours—if it fails to reach 165°F within 2 hours, it must be discarded.',
        },
      },
      {
        heading: 'Time as a Public Health Control (TPHC 4h / 6h), Buffets & Off-Site Service',
        keyTerms: ['TPHC 4-hour hot rule', 'TPHC 6-hour cold <=70F', 'written TPHC procedures', 'sneeze guard 14 inches', 'no re-serving unwrapped food'],
        content: 'When holding TCS food WITHOUT temperature control (e.g., catered buffets or pizza-by-the-slice counters), operations must maintain WRITTEN procedures in advance and follow strict Time as a Public Health Control (TPHC) limits: (1) HOT TCS food: starts at >= 135°F -> label with removal/discard time -> may be held up to 4 HOURS, then MUST be discarded! (2) COLD TCS food: starts at <= 41°F -> label with removal & discard time -> may be held up to 6 HOURS ONLY IF its temperature NEVER exceeds 70°F (check periodically—if it rises above 70°F at any point, discard immediately! If not monitored for 70°F, cap at 4 hours!). NEVER return TPHC food back into hot/cold holding or reuse it for leftovers! Self-Service & Buffet Rules: install Sneeze Guards 14 inches above the counter extending 7 inches beyond food, label every item, require a CLEAN plate for every return trip, and NEVER re-serve unwrapped food (bread baskets, open crackers, plate garnishes)—only unopened, sound prepackaged items (crackers, butter pats, condiment packets) may be re-served. Off-site catering/vending requires insulated food-grade carriers, clear use-by/reheat labels, and separate raw/RTE packing.',
        examples: [
          'TPHC 6-hour cold check: potato salad removed from 39°F cooler at 11:00 AM -> discard time marked 5:00 PM; at 2:00 PM temp reads 72°F -> exceeds 70°F ceiling -> DISCARD immediately!',
          'TPHC 4-hour hot check: hot fried chicken removed at 142°F at 12:00 PM -> marked "Discard at 4:00 PM"; unsold chicken at 4:00 PM MUST be thrown away—never cooled for tomorrow!',
          'Table re-service: an untouched basket of warm dinner rolls left on a guest’s table MUST be discarded; sealed individual jelly packets in good condition may be re-served.',
        ],
        nonExamples: [
          'Chilling unsold TPHC hot chicken wings at Hour 3.5 to save them for next-day soup.',
          'Allowing a buffet guest to reuse their dirty plate for a second trip to the salad bar.',
        ],
        misconception: 'Examinees frequently mix up the 4-hour and 6-hour TPHC windows; HOT food without temp control is strictly 4 HOURS max (start >=135°F), while COLD food gets 6 HOURS max ONLY if it starts <=41°F AND never exceeds 70°F.',
        dataRows: [
          ['TPHC Hot Food', 'Start >= 135°F -> max 4 HOURS -> discard (never re-chill/reuse!)', 'Cooling leftover TPHC food to save for the next shift'],
          ['TPHC Cold Food', 'Start <= 41°F -> max 6 HOURS if NEVER > 70°F (else discard!)', 'Holding cold TPHC tuna salad that warmed to 74°F until Hour 6'],
          ['Buffets & Re-Serve', 'Clean plate each trip; sneeze guards; re-serve ONLY sealed packs', 'Re-serving untouched unwrapped bread rolls from a cleared table'],
        ],
        retrieval: [
          'What two temperature conditions must cold TCS food satisfy to qualify for the 6-hour Time as a Public Health Control window?',
          'Which items left on a guest’s dining table may legally be re-served to another customer?',
        ],
        transfer: 'Anchor TPHC Hot = 4h (>=135°F start) and TPHC Cold = 6h (<=41°F start & <=70°F ceiling), written plan + discard label required, and never reuse TPHC food.',
        check: {
          prompt: 'Under Time as a Public Health Control (TPHC), what action is required if cold pasta salad removed at 40°F for a 6-hour buffet reaches 73°F after 3 hours?',
          choices: [
            'Discard immediately',
            'Chill rapidly back to 41°F',
            'Keep serving until hour four',
            'Pack extra ice around the pan',
          ],
          answerIndex: 0,
          rationale: 'Cold TCS food held under the 6-hour TPHC rule must never exceed 70°F at any time; once it climbs to 73°F, it loses TPHC protection and must be discarded immediately.',
        },
      },
    ],
  },
  {
    unit: 4,
    title: 'Chapter 4: Cleaning & Sanitizing, IPM, Facility Design & HACCP',
    summary: 'Operate 3-compartment sinks and high-temp dishmachines, verify chemical sanitizer ppm/temp/contact parameters, prevent pests and backflow, and lead Active Managerial Control and HACCP.',
    sections: [
      {
        heading: '3-Compartment Sink Protocol (110°F Wash, Air-Dry) & High-Temp Dishmachines',
        keyTerms: ['5-step manual dishwashing', '110F detergent wash', 'air-dry inverted', '180F final sanitizing rinse', '160F utensil surface'],
        content: 'Cleaning removes visible food and dirt with detergent; Sanitizing reduces pathogens on a CLEAN surface to safe levels—always CLEAN before sanitizing! Set up a 3-Compartment Sink in strict 5-step order: (1) Scrape/Pre-rinse food debris, (2) WASH in Sink 1 with detergent solution at >= 110°F (43°C), (3) RINSE in Sink 2 with clean warm potable water, (4) SANITIZE in Sink 3 via approved chemical solution (verified with test kit!) OR hot-water immersion (>= 171°F for >= 30 seconds!), and (5) AIR-DRY inverted on a clean drainboard—NEVER towel-dry sanitized dishes (recontaminates them!). For High-Temperature Dishwashing Machines: the FINAL SANITIZING RINSE water must reach >= 180°F (82°C) (or >= 165°F for stationary-rack single-temperature machines), and the UTENSIL SURFACE temperature must reach at least 160°F (71°C) verified via a Maximum Registering Thermometer or irreversible heat-sensitive test strip!',
        examples: [
          '3-compartment sink check: Wash water drops to 98°F or looks greasy -> drain, clean sink, and refill with fresh >= 110°F detergent water immediately.',
          'High-temp dishwasher verification: run an irreversible 160°F thermal test strip through a cycle on a plate—it must turn black confirming >= 160°F utensil surface heat!',
          'Manual hot-water sanitizing in Sink 3: immerse clean utensils in >= 171°F water for at least 30 seconds.',
        ],
        nonExamples: [
          'Drying sanitized chef knives with a linen side towel to speed up prep line restocking.',
          'Skipping Sink 2 rinsing so detergent carries straight into Sink 3 (detergent neutralizes sanitizer effectiveness!).',
        ],
        misconception: 'Candidates frequently confuse the THREE hot-water sanitizing temperatures! Anchor cleanly: 110°F = Wash Sink 1, 171°F (30s) = Manual Sink 3 hot-water sanitize, 180°F = High-Temp Machine final rinse, and 160°F = Utensil surface target.',
        dataRows: [
          ['3-Comp Sink Order', 'Scrape -> Wash >=110°F -> Rinse -> Sanitize -> Air-Dry (NO towels!)', 'Towel-drying sanitized dishes or skipping Sink 2 rinse'],
          ['High-Temp Machine', 'Final rinse >= 180°F (165°F single-temp) · Utensil surface >= 160°F', 'Confusing 180°F manifold rinse with 160°F plate surface'],
          ['Manual Hot Sanitize', 'Sink 3 immersion >= 171°F for >= 30 seconds', 'Using 140°F tap water as a thermal sanitizer'],
        ],
        retrieval: [
          'What minimum water temperature is required in Compartment 1 (Wash) versus the final sanitizing rinse of a standard high-temperature dishmachine?',
          'Why must sanitized tableware be air-dried rather than wiped dry with a clean cloth towel?',
        ],
        transfer: 'Pin the four dish temps: 110°F Wash, 171°F/30s Manual Sanitize, 180°F Machine Rinse, 160°F Utensil Surface—and ALWAYS air-dry inverted.',
        check: {
          prompt: 'In a standard multi-temperature high-temperature commercial dishmachine, what minimum temperature must the final sanitizing rinse reach at the manifold?',
          choices: [
            '180°F',
            '110°F matching wash-sink soap',
            '145°F matching whole-meat cook',
            '135°F matching hot-holding heat',
          ],
          answerIndex: 0,
          rationale: 'A standard high-temperature dishmachine requires a final sanitizing rinse of at least 180°F (82°C) at the manifold so dish surfaces achieve at least 160°F (71°C).',
        },
      },
      {
        heading: 'Chemical Sanitizers (Chlorine, Iodine, Quats ppm / Temp / Contact) & 4-Hour Rule',
        keyTerms: ['chlorine 50-99 ppm 7s', 'iodine 12.5-25 ppm 30s', 'quats 200-400 ppm 30s', 'test kit verification', '4-hour continuous use'],
        content: 'Chemical sanitizing effectiveness depends on FIVE factors: Concentration (verified strictly with the matching chemical test kit!), Water Temperature, Contact Time, Water Hardness, and pH! Memorize FDA Food Code parameters for all three approved sanitizers: (1) CHLORINE (Bleach): 50–99 ppm, water temp >= 75°F (or >= 100°F at pH <= 10), contact time >= 7 SECONDS (too high >100 ppm leaves toxic residue and corrodes stainless steel!); (2) IODINE: 12.5–25 ppm, water temp >= 68°F, pH <= 5.0, contact time >= 30 SECONDS; (3) QUATERNARY AMMONIUM (Quats): typically 200–400 ppm per manufacturer label, water temp >= 75°F, contact time >= 30 SECONDS! Clean and sanitize ALL food-contact surfaces: after they are used, before working with a different food type, after any interruption, and at least EVERY 4 HOURS if in constant continuous use (such as a deli meat slicer!). Store wiping cloths between uses submerged inside an approved sanitizer bucket at proper ppm—never leave damp cloths lying on prep counters.',
        examples: [
          'Deli slicer rule: slicing turkey continuously from 8:00 AM -> must fully break down, wash, rinse, sanitize, and air-dry the slicer by 12:00 PM (4-hour cap)!',
          'Sanitizer bucket check: chlorine wiping-cloth bucket tests at 15 ppm -> too weak to kill pathogens -> discard and mix fresh 50–99 ppm solution immediately.',
          'Water temperature trap: mixing chlorine in scalding 150°F water drives off chlorine gas rapidly—keep chlorine water around 75°F–100°F.',
        ],
        nonExamples: [
          'Eyeballing "two capfuls of bleach" into a sink without checking concentration with chlorine test strips.',
          'Using an iodine test strip to measure a quaternary ammonium sanitizing sink.',
        ],
        misconception: 'Staff often assume "stronger sanitizer is safer"; mixing chlorine above 100 ppm creates toxic chemical contamination on dishes and corrodes metal equipment—always verify exact ppm with the matching test kit!',
        dataRows: [
          ['Chlorine Spec', '50–99 ppm · >= 75°F · >= 7 seconds contact time (test strips!)', 'Mixing >200 ppm bleach thinking "extra strong is cleaner"'],
          ['Iodine & Quats', 'Iodine: 12.5–25 ppm / 68°F / 30s · Quats: 200–400 ppm / 75°F / 30s', 'Giving Quats only 7 seconds of contact instead of 30 seconds'],
          ['4-Hour Surface Cap', 'Wash, rinse, sanitize & air-dry continuous-use gear every 4 hours', 'Running a deli slicer 8 straight hours without sanitizing'],
        ],
        retrieval: [
          'Compare the required concentration (ppm) and minimum contact time for Chlorine versus Iodine versus Quats.',
          'How often must a continuously used commercial meat slicer be washed, rinsed, sanitized, and air-dried?',
        ],
        transfer: 'Anchor Chlorine (50–99 ppm / 7s), Iodine (12.5–25 ppm / 30s), Quats (200–400 ppm / 30s), verify with test kits, and sanitize continuous-use equipment every 4 hours.',
        check: {
          prompt: 'What concentration range and minimum contact time are required for an effective chlorine sanitizing solution at 75°F and pH 8.0?',
          choices: [
            '50–99 ppm for 7 seconds',
            '12.5–25 ppm for 30 seconds',
            '200–400 ppm for 30 seconds',
            '10–25 ppm for 60 seconds',
          ],
          answerIndex: 0,
          rationale: 'Chlorine sanitizing solutions require 50–99 ppm concentration and at least 7 seconds of surface contact at 75°F (pH <= 8.0) to reduce pathogens safely without leaving toxic residue.',
        },
      },
      {
        heading: 'Integrated Pest Management (IPM), PCO Partnership & Infestation Signs',
        keyTerms: ['3 IPM rules', 'licensed PCO', 'cockroach oily odor', 'rodent gnaw marks', 'air curtains and screens'],
        content: 'Pests (cockroaches, rodents, flies, birds) carry pathogens like Shigella and Salmonella and damage food supplies. Prevent infestations using the THREE pillars of Integrated Pest Management (IPM): (1) DENY ACCESS (install 16-mesh screens on windows/vents, weatherstripping/door sweeps under exterior doors, self-closing doors, air curtains, and seal utility pipe gaps with steel wool/copper mesh/caulk!); (2) DENY FOOD, WATER, AND SHELTER (keep outdoor dumpsters covered on paved surfaces away from the building, clean grease/spills promptly, store food/linens 6 inches off the floor, and eliminate standing water/cardboard clutter!); and (3) WORK WITH A LICENSED PEST CONTROL OPERATOR (PCO)—foodservice staff should NEVER apply commercial pesticides themselves! Recognize classic infestation signs immediately: Cockroaches (strong oily odor, pepper-like droppings, dark-brown leathery egg capsules—seeing them in daylight indicates a SEVERE infestation!); Rodents (shiny black capsule droppings, gnaw marks, oily rub marks along baseboards, shredded paper nests).',
        examples: [
          'Daylight cockroach sighting: cockroaches are nocturnal, so spotting them scurrying in bright kitchen light signals a heavy established infestation—call the licensed PCO immediately!',
          'Cardboard removal: unpack deliveries and break down corrugated shipping boxes promptly because roach eggs hide inside cardboard glue channels.',
          'Pesticide safety: only a licensed PCO applies pesticides after hours while food and prep surfaces are covered/removed, followed by full wash/rinse/sanitize before prep.',
        ],
        nonExamples: [
          'Having a kitchen manager buy retail bug spray at a hardware store and spray underneath the prep tables during lunch.',
          'Propping open the back kitchen receiving door with a milk crate to cool the kitchen in July.',
        ],
        misconception: 'Managers sometimes buy store-bought pesticide sprays to save PCO fees; unapproved pesticide application by untrained staff causes severe chemical contamination and regulatory violations—ONLY a licensed PCO should apply pesticides.',
        dataRows: [
          ['3 IPM Pillars', '1. Deny Access · 2. Deny Food/Water/Shelter · 3. Licensed PCO', 'Propping back doors open or applying retail bug sprays yourself'],
          ['Roach vs Rodent', 'Roach: oily odor, pepper specks, egg cases · Rodent: gnaw/rub marks', 'Ignoring a daytime cockroach sighting as a harmless stray'],
          ['Exterior Controls', '16-mesh screens, door sweeps, air curtains, closed paved dumpsters', 'Leaving dumpster lids open directly beside the receiving dock'],
        ],
        retrieval: [
          'What are the three core rules of an effective Integrated Pest Management (IPM) program?',
          'Why does spotting live cockroaches during daytime hours indicate an urgent problem?',
        ],
        transfer: 'Enforce the 3 IPM rules (Deny Access, Deny Food/Shelter, Call Licensed PCO), spot roach/rodent clues early, and ban staff-applied pesticides.',
        check: {
          prompt: 'Which physical evidence most strongly signals a cockroach infestation rather than a rodent infestation inside a dry-storage room?',
          choices: [
            'Oily odor and pepper-like specks',
            'Chewed cardboard corners and nests',
            'Greasy rub marks along baseboards',
            'Half-inch shiny black capsule droppings',
          ],
          answerIndex: 0,
          rationale: 'Cockroaches leave a strong oily odor, tiny black-pepper-like droppings, and capsule-shaped leathery egg cases, whereas gnaw marks, baseboard rub trails, and larger capsule droppings indicate rodents.',
        },
      },
      {
        heading: 'Facility Design, NSF/ANSI Equipment, Lighting, Plumbing & Backflow Prevention',
        keyTerms: ['NSF ANSI food equipment', 'coved base tile', 'air gap backflow', 'cross-connection', '50 fc prep lighting'],
        content: 'Safe facility design makes cleaning effortless and prevents drinking-water contamination! Floors, walls, and ceilings in prep areas must be smooth, durable, nonabsorbent, and easy to clean—with COVING (curved sealed baseboards eliminating sharp 90-degree floor-wall corners where dirt/pests hide!). Foodservice equipment must meet NSF/ANSI or UL EPH sanitation standards; floor-mounted stationary gear requires 6-INCH legs (or sealed masonry base), and tabletop gear requires 4-INCH legs (or sealed to the counter). Minimum Lighting (with shatter-resistant bulbs/shields!): 50 foot-candles (540 lux) in food-prep areas, 20 foot-candles (215 lux) in handwashing/buffet/dish/walk-in/restroom areas, and 10 foot-candles (108 lux) in dry storage and dining cleaning! Plumbing & Water Safety: prevent a CROSS-CONNECTION (physical link between safe potable water and dirty wastewater) and BACKFLOW (reverse flow of contaminants via backsiphonage or backpressure!). The ONLY 100% foolproof mechanical backflow preventer is an AIR GAP (vertical unobstructed air space between faucet/drain outlet and flood rim—at least 2× pipe diameter, minimum 1 inch!); vacuum breakers also guard hose bibs.',
        examples: [
          'Cross-connection hazard: leaving a utility hose connected to a mop-sink faucet with its nozzle submerged inside dirty mop water creates acute backsiphonage risk if water pressure drops!',
          'Air gap at prep sink: the drainpipe of a vegetable-prep sink terminates cleanly 2 inches ABOVE the floor drain flood rim (indirect drain air gap prevents sewer backup into food!).',
          'Tabletop slicer clearance: a heavy tabletop mixer must sit on at least 4-inch legs (or be sealed flush to the counter) so staff can clean underneath.',
        ],
        nonExamples: [
          'Attaching a spray hose to a faucet without a vacuum breaker and letting the nozzle rest inside a sink of soapy water.',
          'Installing unshielded bare glass fluorescent bulbs directly over open salad-prep tables.',
        ],
        misconception: 'Examinees often mix up the 6-inch and 4-inch equipment leg clearances or pick vacuum breakers over air gaps; remember 6 inches = Floor (storage & floor gear), 4 inches = Tabletop gear, and AIR GAP is the single surest backflow preventer!',
        dataRows: [
          ['Clearance & Coving', 'Floor/Storage = 6 in · Tabletop gear = 4 in · Coving seals floor-wall', 'Mixing up 4-inch tabletop legs with 6-inch floor clearance'],
          ['Backflow Defense', 'Air Gap = ONLY 100% sure backflow block (>=2x pipe dia, >=1 in)', 'Submerging a connected hose nozzle inside a dirty mop bucket'],
          ['Shatter-Safe Light', '50 fc Prep · 20 fc Handwash/Walk-in/Dish · 10 fc Dry Storage', 'Using unshielded glass bulbs over exposed ready-to-eat food'],
        ],
        retrieval: [
          'What is the single most reliable method for preventing backflow through a plumbing cross-connection?',
          'Compare minimum required foot-candle lighting intensity for food-prep areas, walk-in coolers, and dry storage.',
        ],
        transfer: 'Anchor Air Gap (best backflow block), 6 in floor / 4 in tabletop / Coving, NSF equipment, and 50/20/10 fc shielded lighting.',
        check: {
          prompt: 'Which plumbing safeguard provides the single most reliable protection against backsiphonage and backflow across a cross-connection?',
          choices: [
            'Physical air gap',
            'Simple brass gate valve',
            'Inline sediment mesh screen',
            'Flexible rubber drain hose',
          ],
          answerIndex: 0,
          rationale: 'An air gap—an unobstructed vertical air separation between the water supply or indirect drain outlet and the flood-level rim—is the only completely reliable mechanical barrier against backflow.',
        },
      },
      {
        heading: 'Active Managerial Control, 7 HACCP Principles, Variances & Crisis Response',
        keyTerms: ['Active Managerial Control', '7 HACCP principles', 'Critical Control Point CCP', 'variance and HACCP plan', 'imminent health hazard'],
        content: 'Proactive food safety relies on Active Managerial Control—the manager’s ongoing responsibility to control the CDC’s 5 major foodborne illness risk factors (unapproved sources, inadequate cooking, improper holding temps, contaminated equipment, poor personal hygiene). Formalize high-risk process controls via the SEVEN HACCP Principles in exact sequence: (1) Conduct a Hazard Analysis, (2) Determine Critical Control Points (CCPs—points where a hazard can be prevented, eliminated, or reduced to safe levels, like cooking chicken to 165°F!), (3) Establish Critical Limits (measurable numbers like 165°F for <1s), (4) Establish Monitoring Procedures, (5) Identify Corrective Actions (what to do when a limit is missed!), (6) Verify the System Works, and (7) Establish Recordkeeping and Documentation! Specialized processes—such as Smoking/Curing to preserve food, Reduced-Oxygen Packaging (ROP/sous-vide/vacuum sealing), sprouting seeds/beans, or live molluscan shellfish display tanks—require a formal VARIANCE from the regulatory authority AND a written HACCP plan! Imminent Health Hazards (power/water outage, sewage backup, fire, flood) require stopping operations immediately and notifying the health department before reopening.',
        examples: [
          'HACCP Principle match: requiring ground beef to hit 155°F for 17s = Critical Limit (Principle 3); continuing to cook a 142°F burger until it hits 155°F = Corrective Action (Principle 5)!',
          'Variance trigger: vacuum-sealing house-cured salmon for 14-day refrigerated storage requires a regulatory Variance + written HACCP plan.',
          'Sewage backup response: raw sewage backing up through kitchen floor drains is an Imminent Health Hazard -> cease food service immediately and contact the regulatory authority!',
        ],
        nonExamples: [
          'Continuing to serve guests during a 3-hour potable water outage by "using hand sanitizer instead of washing hands."',
          'Confusing HACCP Monitoring (checking temperatures) with Verification (reviewing monthly logs to prove the overall HACCP system works).',
        ],
        misconception: 'Candidates constantly confuse Principle 4 (Monitoring: live real-time temp checks), Principle 5 (Corrective Action: fixing a missed limit), and Principle 6 (Verification: periodic system audit confirming the plan works).',
        dataRows: [
          ['7 HACCP Principles', '1.Hazard -> 2.CCP -> 3.Limit -> 4.Monitor -> 5.Correct -> 6.Verify -> 7.Docs', 'Confusing live Monitoring (#4) with system Verification (#6)'],
          ['Variance Triggers', 'ROP/sous-vide, curing/smoking to preserve, sprouting beans, live tanks', 'Vacuum-sealing house-made TCS soups without a Variance/HACCP'],
          ['Imminent Hazards', 'Water/power loss, sewage backup, fire, flood -> STOP & notify agency', 'Staying open during a sewage backup or total potable water loss'],
        ],
        retrieval: [
          'List all seven HACCP principles in their exact logical sequence.',
          'Name three specialized kitchen processes that require a regulatory Variance and written HACCP plan.',
        ],
        transfer: 'Walk the 7 HACCP steps cleanly (Hazard -> CCP -> Limit -> Monitor -> Correct -> Verify -> Records), require Variances for ROP/curing, and shut down immediately on Imminent Health Hazards.',
        check: {
          prompt: 'Within a 7-step HACCP plan, continuing to grill a 144°F hamburger patty until its internal temperature reaches 155°F for 17 seconds illustrates which HACCP principle?',
          choices: [
            'Taking corrective action',
            'Conducting initial hazard analysis',
            'Establishing measurable critical limits',
            'Verifying overall system effectiveness',
          ],
          answerIndex: 0,
          rationale: 'Principle 5 (Corrective Action) specifies the immediate predetermined step taken whenever monitoring shows a critical limit (155°F for 17s) has not been met.',
        },
      },
    ],
  },
];

function buildServSafeDiagrams() {
  return [
    {
      id: 'ss-diag-01-tdz-big6-allergens',
      title: 'Temperature Danger Zone (41°F–135°F), FDA Big 6 & Big 9 Allergens',
      chapterId: 'ss-ch-01',
      unitId: 'servsafe-d1-pathogens-hygiene',
      caption: 'Visual reference highlighting the 41°F–135°F Danger Zone, 70°F–125°F rapid-growth zone, Big 6 exclusion pathogens, Big 9 FASTER Act allergens, and 20-second handwashing.',
      altText: 'Diagram displaying the Temperature Danger Zone from 41 to 135 degrees Fahrenheit with rapid bacterial growth from 70 to 125 degrees, paired with the FDA Big 6 pathogens, Big 9 food allergens including sesame, and employee illness exclusion rules.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Temperature Danger Zone, Big 6 Pathogens and Big 9 Allergens"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Temperature Danger Zone, FDA Big 6 &amp; Big 9 Allergens</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="187" y="74" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">TDZ &amp; FDA Big 6 Pathogens</text><text x="187" y="102" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">Danger Zone: 41°F – 135°F (5°C – 57°C)</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Rapid Bacterial Growth: 70°F – 125°F</text><text x="187" y="152" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Viruses: Norovirus · Hepatitis A</text><text x="187" y="174" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Bacteria: S. Typhi · NTS · Shigella · STEC</text><text x="187" y="206" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">Vomit/Diarrhea: Exclude >=24h · Jaundice/Big 6: Exclude+Report</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="533" y="74" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">Big 9 Allergens &amp; Hand Hygiene</text><text x="533" y="102" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Milk · Eggs · Fish · Crustacean Shellfish</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Tree Nuts · Peanuts · Wheat · Soy · SESAME (#9)</text><text x="533" y="152" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">Handwash: 20s Total (10–15s Scrub)</text><text x="533" y="174" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Dedicated Sink Only · No Bare-Hand RTE</text><text x="533" y="206" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">Change Single-Use Gloves Every 4h or Task Switch</text></svg>',
    },
    {
      id: 'ss-diag-02-receiving-storage-order',
      title: 'Receiving Thresholds, 7-Day Date Marking & Vertical Cooler Storage Order',
      chapterId: 'ss-ch-02',
      unitId: 'servsafe-d2-purchasing-storage',
      caption: 'Visual cold-chain chart mapping top-to-bottom cooler shelf order (RTE -> Seafood -> Whole Meat -> Ground -> Poultry), receiving limits (41°F/45°F/135°F), and 7-day date marking.',
      altText: 'Diagram showing the five-tier vertical cooler storage order from Ready-to-Eat on top down to Poultry on the bottom shelf, alongside receiving temperature rules, 90-day shellstock tags, and 7-day inclusive date marking.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Cooler Storage Order and Receiving Temperatures"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Vertical Cooler Storage Order &amp; Receiving Controls</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Top-to-Bottom Cooler Shelves</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">1. TOP: Ready-to-Eat (RTE) Foods</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">2. Seafood (145°F)</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">3. Whole Beef &amp; Pork Cuts (145°F)</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">4. Ground Meat &amp; Ground Fish (155°F)</text><text x="187" y="196" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#991b1b">5. BOTTOM: Whole &amp; Ground Poultry (165°F)</text><text x="187" y="222" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Keep >= 6 in off floor · Thermometer in warmest spot</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fefce8" stroke="#a16207" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">Receiving, Calibration &amp; 7-Day Rule</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Cold TCS: &lt;= 41°F · Hot TCS: &gt;= 135°F</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Milk/Eggs/Shellfish: &lt;= 45°F (Cool -&gt; 41°F/4h)</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Ice-Point Calibration: 32°F (0°C) ±2°F</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Shellstock Tags: Retain 90 Days After Last Used</text><text x="533" y="200" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#854d0e">7-Day Date Mark: Prep Day = Day 1 (+6 Days)</text><text x="533" y="222" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">Combined dishes inherit the OLDEST component date</text></svg>',
    },
    {
      id: 'ss-diag-03-cooking-cooling-tphc',
      title: 'Minimum Internal Cooking Ladder, Two-Stage Cooling & TPHC Windows',
      chapterId: 'ss-ch-03',
      unitId: 'servsafe-d3-prep-cooking-holding',
      caption: 'Visual decision ladder pairing all 4 minimum internal cooking temperatures (135/145/155/165°F) with two-stage cooling (2h+4h=6h), reheating (165°F/2h), and TPHC (4h hot / 6h cold).',
      altText: 'Diagram mapping minimum internal cooking temperatures 165, 155, 145, and 135 degrees Fahrenheit alongside the 2-hour plus 4-hour two-stage cooling timeline, 165-degree 2-hour reheating, and 4-hour hot / 6-hour cold TPHC rules.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Cooking Temperatures, Two-Stage Cooling and TPHC"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Cooking Ladder, Two-Stage Cooling &amp; TPHC Controls</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">Minimum Internal Cooking Temps</text><text x="187" y="102" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#9a3412">165°F (&lt;1s): Poultry, Stuffed, Reheat TCS</text><text x="187" y="128" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#c2410c">155°F (17s): Ground/Injected Meat, Hot Eggs</text><text x="187" y="154" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">145°F (15s): Seafood, Steaks, Immed. Eggs</text><text x="187" y="178" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">145°F (4 min): Beef, Pork, Veal, Lamb Roasts</text><text x="187" y="204" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">135°F: Plant Foods &amp; Comm. RTE Hot-Hold</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#eef2ff" stroke="#4338ca" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#312e81">Cooling, Reheating &amp; TPHC Rules</text><text x="533" y="102" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#4338ca">Cool Stage 1: 135°F -&gt; 70°F within 2 Hours</text><text x="533" y="126" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#4338ca">Cool Stage 2: 70°F -&gt; 41°F within 4 Hours (6h)</text><text x="533" y="152" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Reheat Hot Hold: 165°F (15s) within 2 Hours</text><text x="533" y="178" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">TPHC Hot: 4h (&gt;=135°F start) -&gt; Discard</text><text x="533" y="204" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">TPHC Cold: 6h (&lt;=41°F start, NEVER &gt;70°F)</text></svg>',
    },
    {
      id: 'ss-diag-04-sanitizing-haccp-ipm',
      title: 'Sanitizer Matrix, 3-Compartment Sink, Air Gaps & 7 HACCP Principles',
      chapterId: 'ss-ch-04',
      unitId: 'servsafe-d4-sanitizing-haccp',
      caption: 'Visual operations guide detailing Chlorine/Iodine/Quats ppm & contact times, high-temp 180°F/160°F dishmachines, Air Gap backflow defense, IPM, and the 7 HACCP principles.',
      altText: 'Diagram listing sanitizer specifications for Chlorine 50-99 ppm 7s, Iodine 12.5-25 ppm 30s, Quats 200-400 ppm 30s, high-temp 180 degree rinse and 160 degree utensil surface, Air Gap backflow defense, IPM pillars, and the 7 HACCP principles.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Sanitizers, Facility Controls and 7 HACCP Principles"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Sanitizing Parameters, IPM, Plumbing &amp; 7 HACCP Steps</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Chemical &amp; Thermal Sanitizing</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Chlorine: 50–99 ppm · &gt;=75°F · &gt;=7s</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Iodine: 12.5–25 ppm · &gt;=68°F · &gt;=30s</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Quats: 200–400 ppm · &gt;=75°F · &gt;=30s</text><text x="187" y="174" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">3-Comp Wash &gt;=110°F · High-Temp 180°F/160°F</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Air-Dry Inverted · Sanitize Continuous Gear Every 4h</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#4c1d95">IPM, Facility &amp; 7 HACCP Principles</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">1. Hazard Analysis · 2. CCPs · 3. Critical Limits</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">4. Monitor · 5. Corrective Action · 6. Verify</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">7. Recordkeeping &amp; Documentation</text><text x="533" y="174" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5b21b6">Air Gap = Best Backflow Block · 50/20/10 fc</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">IPM: Deny Access · Deny Food/Shelter · Licensed PCO</text></svg>',
    },
  ];
}

module.exports = { SERVSAFE_CHAPTER_SPECS, buildServSafeDiagrams };
