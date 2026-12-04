#!/usr/bin/env node
'use strict';

// HESI A2 Native Learning Library Chapters (5 chapters x 4 sections = 20 sections,
// 20 zero-warning inline knowledge checks with key strictly shorter than longest distractor,
// and 5 accessible original SVG clinical/scientific diagrams).

const HESI_A2_CHAPTER_SPECS = [
  {
    unit: 1,
    summary: 'Master HESI A2 Mathematics (20% of pilot) across fraction/decimal/percent arithmetic, 24-hour military clock & Roman numerals, household-to-metric conversions, and proportional safe-dosage calculations.',
    objective: 'Compute exact clinical conversions, time/temperature equivalents, fraction operations, and weight- or volume-based dosage rates without rounding prematurely.',
    sections: [
      {
        heading: 'Fractions, Mixed Numbers, Decimals, Percentages & Order of Operations',
        content: 'HESI A2 Mathematics tests rapid fluency across **improper fractions**, **mixed numbers**, **decimals**, and **percentages** using **PEMDAS** (Parentheses, Exponents, Multiplication/Division left-to-right, Addition/Subtraction left-to-right). To add or subtract mixed numbers (`e.g., 3 2/5 + 1 3/4`), convert to common denominators (`20`: `3 8/20 + 1 15/20 = 4 23/20 = 5 3/20`); to **multiply or divide mixed numbers**, ALWAYS convert to improper fractions first (`2 1/2 ÷ 3/4 = 5/2 × 4/3 = 20/6 = 3 1/3`, using **Keep-Change-Flip** for division!). Convert fractions to decimals by dividing numerator by denominator (`5/8 = 0.625`), and convert decimals to percents by shifting the decimal **two places right** (`0.045 = 4.5%`). For clinical medication safety, use a **leading zero** before decimals less than 1 (`0.5 mg`, NEVER `.5 mg`) and **omit trailing zeros** (`5 mg`, NEVER `5.0 mg`) to prevent tenfold dosing errors!',
        keyTerms: ['Improper Fraction Conversion Before Multiply/Divide', 'Keep-Change-Flip (Reciprocal Division)', 'Leading Zero Safety (`0.5 mg`, Never `.5 mg`; No `5.0 mg`)', 'Percent Change = `(New - Original) / Original × 100%`'],
        examples: [
          'Dividing `4 1/2` tablets into `3/4`-tablet doses: convert `4 1/2 = 9/2`, multiply by reciprocal `4/3 -> 36/6 = 6` full doses.',
          'A clinic reduces triage wait times from `40 minutes` to `30 minutes`: percent decrease `= (40 - 30) / 40 × 100% = 25%`.',
        ],
        nonExamples: [
          'Multiplying mixed numbers separately by whole and fraction parts (`2 1/2 × 3 1/2 != 6 1/4`; true product is `5/2 × 7/2 = 35/4 = 8 3/4`!).',
          'Writing `.25 mg` without a leading zero or `2.0 mg` with a trailing zero on a medication administration record.',
        ],
        misconception: 'Dividing percent change by the *new* value instead of the *original* baseline value (`40 -> 30` is a `25%` drop because `10 / 40 = 0.25`, not `10 / 30 = 33.3%`).',
        dataRows: [
          ['Add / Subtract Fractions', 'Find Least Common Denominator (LCD), combine numerators, simplify', 'Never add denominators together (`1/4 + 1/4 = 2/4 = 1/2`, not `2/8`)'],
          ['Divide Fractions', 'Convert mixed -> improper, multiply by reciprocal (`a/b × d/c`)', 'Forgetting to convert mixed numbers to improper fractions first'],
          ['Decimal <-> Percent', '`0.075 -> 7.5%` (× 100); `0.4% -> 0.004` (÷ 100)', 'Turning `0.4%` into `0.4` instead of `0.004` (`100x` error!)'],
          ['Joint Commission Zero Rule', 'Write `0.4 mg` (leading zero) and `4 mg` (no trailing zero)', 'Writing `.4 mg` or `4.0 mg` risks `4 mg` / `40 mg` misreads'],
        ],
        retrieval: [
          'What is the exact simplified mixed-number result of `3 3/4 ÷ 1 1/2`?',
          'Why do hospital medication protocols mandate `0.25 mg` (leading zero) while prohibiting `2.0 mg` (trailing zero)?',
        ],
        transfer: 'On HESI A2 fraction word problems, translate **"of"** as multiplication (`3/5 of 45 = 27`) and **"how many X fit into Total"** as division (`Total ÷ X`).',
        check: {
          prompt: 'Which medication notation follows clinical safety rules to prevent tenfold decimal misreading?',
          choices: [
            '0.25 mg with a leading zero and no trailing zero',
            '.25 mg written without a leading zero before the point',
            '2.0 mg written with a terminal zero after the point',
            '.50 mg combining an omitted zero and terminal zero',
          ],
          answerIndex: 0,
          rationale: 'Safe clinical notation requires a leading zero before decimals less than 1 (`0.25 mg`) and forbids trailing zeros (`2 mg`, not `2.0 mg`) so a missed decimal point cannot cause a 10x overdose.',
        },
      },
      {
        heading: '24-Hour Military Time, Roman Numerals & Celsius-Fahrenheit Scales',
        content: 'Hospital charts use **24-hour military time** (`0000` to `2359`, four digits without colons or a.m./p.m.) to eliminate shift confusion: **midnight `12:00 a.m.` is `0000`** (`12:25 a.m. = 0025`), morning hours `01:00 a.m.–11:59 a.m.` match `0100–1159`, **noon `12:00 p.m.` is `1200`** (`12:40 p.m. = 1240`), and afternoon/evening `1:00 p.m.–11:59 p.m.` add **`1200`** (`4:35 p.m. = 1635`; `11:05 p.m. = 2305`). Decode **Roman numerals** using `I = 1, V = 5, X = 10, L = 50, C = 100, D = 500, M = 1,000`: placing a smaller symbol immediately before a larger one **subtracts** (`IV = 4, IX = 9, XL = 40, XC = 90, CD = 400, CM = 900`), and never repeat a symbol more than three times consecutively. Convert temperatures accurately via **`°F = (1.8 × °C) + 32`** and **`°C = (°F - 32) / 1.8`** (memorize clinical anchors: `0°C = 32°F`, `37°C = 98.6°F`, `38°C = 100.4°F` fever threshold, `40°C = 104°F`, `100°C = 212°F`!).',
        keyTerms: ['`0000–0059` = `12:00–12:59 a.m.`; `1200` = `12:00 p.m.` Noon', 'Afternoon/Evening Military = `12-hr + 1200` (`e.g., 7:45 p.m. = 1945`)', 'Subtractive Roman Pairs (`IV=4, IX=9, XL=40, XC=90, CD=400, CM=900`)', '`°F = 1.8(°C) + 32` & `°C = (°F - 32) / 1.8` (`37°C = 98.6°F`)'],
        examples: [
          'An IV antibiotic hung at `2145` (`9:45 p.m.`) infuses over `6 hours`: `2145 + 6 hr = 2745 -> 2745 - 2400 = 0345` (`3:45 a.m.` next day).',
          'Converting a pediatric tympanic temperature of `39.0°C` to Fahrenheit: `(1.8 × 39) + 32 = 70.2 + 32 = 102.2°F`.',
        ],
        nonExamples: [
          'Adding `1200` to `12:30 p.m.` to get `2430`—noon hour `12:00–12:59 p.m.` stays `1200–1259`, whereas `12:30 a.m.` becomes `0030`!',
          'Writing `49` in Roman numerals as `IL`—subtractive notation works by place value (`40 + 9 = XL + IX = XLIX`)!',
        ],
        misconception: 'Confusing `0030` (`12:30 a.m.` just after midnight) with `1230` (`12:30 p.m.` just after noon), or forgetting to subtract `32` BEFORE dividing by `1.8` when converting `°F -> °C`.',
        dataRows: [
          ['12:15 a.m. vs 12:15 p.m.', '`12:15 a.m. = 0015`; `12:15 p.m. = 1215`', 'Never write `2415` on a 24-hour clinical flowsheet'],
          ['6:50 p.m. <-> Military', '`6 + 12 = 18 -> 1850`', 'Keep minutes (`50`) on a 60-minute base when adding durations'],
          ['Roman Place Values', '`XL = 40`, `XC = 90`, `CD = 400`, `CM = 900`', 'Convert hundreds, tens, and ones separately (`94 = XCIV`)'],
          ['Fever Anchor Points', '`37.0°C = 98.6°F`; `38.0°C = 100.4°F`; `40.0°C = 104.0°F`', 'Sanity-check that `°F` is always numerically larger above `-40°`'],
        ],
        retrieval: [
          'How is `12:08 a.m.` written in 4-digit military time versus `12:08 p.m.`?',
          'What Arabic number corresponds to the Roman numeral `MCMXCIV`?',
        ],
        transfer: 'Break every Roman numeral by decimal place (`thousands | hundreds | tens | ones`): `1994 = 1000 (M) + 900 (CM) + 90 (XC) + 4 (IV) = MCMXCIV`.',
        check: {
          prompt: 'A nurse records vital signs forty-two minutes past midnight. How is that timestamp charted in four-digit 24-hour format?',
          choices: [
            '0042',
            '1242 representing afternoon',
            '2442 exceeding daily rollover',
            '0420 shifting the digit places',
          ],
          answerIndex: 0,
          rationale: 'In 24-hour military time, the midnight hour (`12:00 a.m.` to `12:59 a.m.`) uses `00` for the hours place, so `12:42 a.m.` is charted as `0042`.',
        },
      },
      {
        heading: 'Household, Metric & Clinical Volume, Mass and Length Conversions',
        content: 'HESI A2 expects instant recall of **SI metric prefixes** (`kilo = 10^3`, `base = 1`, `centi = 10^-2`, `milli = 10^-3`, `micro = 10^-6`) and **clinical household-to-metric bridges**: **`1 L = 1,000 mL` (`1 mL = 1 cc`)**, **`1 kg = 1,000 g`**, **`1 g = 1,000 mg`**, **`1 mg = 1,000 mcg`**, **`1 m = 100 cm = 1,000 mm`**. Memorize liquid equivalents for intake & output (`I&O`) totals: **`1 tsp = 5 mL`**, **`1 tbsp = 3 tsp = 15 mL`**, **`1 fl oz = 2 tbsp = 30 mL`**, **`1 standard cup = 8 fl oz = 240 mL`**, **`1 pint = 2 cups = 16 fl oz = 480 mL`**, **`1 quart = 2 pints = 32 fl oz = 960 mL`**, and **`1 gallon = 4 quarts = 128 fl oz`**! For patient anthropometrics, **`1 kg = 2.2 lb`** (**divide pounds by `2.2` to get kilograms!**) and **`1 inch = 2.54 cm`** (`1 foot = 12 in`, `1 yard = 3 ft`, `1 mile = 5,280 ft`).',
        keyTerms: ['Metric `1,000x` Steps: `kg -> g -> mg -> mcg` & `L -> mL`', 'Oral I&O Equivalents: `1 tsp = 5 mL`, `1 tbsp = 15 mL`, `1 oz = 30 mL`, `1 cup = 240 mL`', 'Weight Bridge: `kg = lb ÷ 2.2` (`1 kg = 2.2 lb`)', 'Length Bridge: `1 in = 2.54 cm` (`1 m = 100 cm = 1,000 mm`)'],
        examples: [
          'Calculating shift oral intake (`I&O`): `1 cup broth (240 mL) + 6 oz juice (6 × 30 = 180 mL) + 2 tbsp liquid antacid (2 × 15 = 30 mL) = 450 mL`.',
          'Converting an infant weight of `11 lb 8 oz` (`11.5 lb`, since `8 / 16 = 0.5 lb`) to kilograms: `11.5 ÷ 2.2 = 5.23 kg`.',
        ],
        nonExamples: [
          'Multiplying `176 lb × 2.2 = 387.2 kg` instead of dividing `176 ÷ 2.2 = 80 kg`—kilograms are always the *smaller* number than pounds (`~half`)!',
          'Treating `11 lb 8 oz` as `11.8 lb`—there are **`16` avoirdupois ounces in `1 pound`**, so `8 oz = 8/16 = 0.5 lb`!',
        ],
        misconception: 'Converting `8 oz` of body weight as `0.8 lb` (`1 lb = 16 oz`, so `8 oz = 0.5 lb` and `4 oz = 0.25 lb`), or multiplying by `2.2` when converting pounds to kilograms.',
        dataRows: [
          ['Liquid Household -> mL', '`1 tsp = 5 mL`, `1 tbsp = 15 mL`, `1 fl oz = 30 mL`', 'Note `8 fl oz = 240 mL` (clinical cup), `1 pt = 480 mL`'],
          ['Mass Ladder (`1,000x`)', '`1 kg = 1,000 g`; `1 g = 1,000 mg`; `1 mg = 1,000 mcg`', 'Moving larger -> smaller multiplies by `1,000` (3 places right)'],
          ['Pounds & Ounces -> kg', 'First `oz ÷ 16 -> decimal lb`, then `total lb ÷ 2.2 = kg`', 'Check that `kg` is roughly half the `lb` value!'],
          ['Feet & Inches -> cm', '`total inches = (ft × 12) + in`, then `× 2.54 = cm`', '`5 ft 6 in = 66 in × 2.54 = 167.64 cm`'],
        ],
        retrieval: [
          'How many total milliliters should a nurse record for a patient who drinks `4 fl oz` of apple juice, `1 standard 8-oz cup` of water, and `2 teaspoons` of syrup?',
          'How many micrograms (`mcg`) are equivalent to `0.125 mg` of digoxin?',
        ],
        transfer: 'Use **dimensional analysis** (unit-factor cancellation) on every HESI A2 conversion so unwanted units cancel diagonally before you touch numbers!',
        check: {
          prompt: 'During a morning shift, a client consumes one 8-oz cup of tea, 4 fl oz of broth, and 2 tablespoons of liquid supplement. What total oral intake is charted?',
          choices: [
            '390 mL',
            '285 mL using teaspoon volume for tablespoons',
            '420 mL doubling the supplement measurement',
            '360 mL omitting both supplement tablespoons',
          ],
          answerIndex: 0,
          rationale: 'Convert each item to milliliters using clinical equivalents: `8 fl oz cup = 240 mL` + `4 fl oz broth (4 × 30) = 120 mL` + `2 tbsp (2 × 15) = 30 mL` -> `240 + 120 + 30 = 390 mL`.',
        },
      },
      {
        heading: 'Ratios, Proportions, Safe Dosage Foundations (`D/H × V`, `mL/hr`, `gtt/min`) & Algebra',
        content: 'Set up ratios (`a : b` or `a / b`) with **matching unit positions** on both sides (`mg / mL = mg / x mL`) and cross-multiply! Master the four foundational HESI A2 clinical rate & dosage formulas: (1) **Oral/Parenteral Dose Volume**: **`Volume to Administer = (Desired Dose / Dose on Hand) × Vehicle`** (ONLY after converting `Desired` and `Have` to the **exact same mass unit**, e.g., both `mg`!); (2) **Weight-Based Pediatric Dosing**: convert `lb -> kg` (`÷ 2.2`), multiply by `mg/kg/day`, and divide by doses per day (`BID = 2`, `TID = 3`, `QID = 4`, `q6h = 4`, `q8h = 3`, `q12h = 2`!); (3) **IV Infusion Pump Rate**: **`mL/hr = Total Volume (mL) ÷ Time (hours)`** (`e.g., 100 mL over 30 min = 100 ÷ 0.5 hr = 200 mL/hr`!); and (4) **Gravity IV Drip Rate**: **`gtt/min = (Total Volume in mL × Drop Factor in gtt/mL) ÷ Total Time in MINUTES`**, rounded to the nearest **whole drop**! In linear algebra, isolate `x` using inverse operations and check solutions by substitution.',
        keyTerms: ['`(Desired / Have) × Vehicle` (Match Units First!)', 'Frequency Codes: `BID=2/day`, `TID=3/day`, `QID/q6h=4/day`, `q8h=3/day`', 'IV Pump `mL/hr = mL ÷ hr` (`30 min = 0.5 hr`, `45 min = 0.75 hr`)', 'Gravity Drip `gtt/min = (mL × gtt/mL) ÷ minutes` (Round to Whole Drop)'],
        examples: [
          'Order: **Amoxicillin `0.5 g` PO**. Supply: **`250 mg` per `5 mL`**. First convert `0.5 g = 500 mg`; then `(500 mg / 250 mg) × 5 mL = 10 mL`!',
          'Infuse `250 mL` normal saline over `45 minutes` (`0.75 hr`) on an electronic IV pump: `250 ÷ 0.75 = 333.3 -> 333 mL/hr`.',
        ],
        nonExamples: [
          'Plugging `0.5 g` directly over `250 mg` without unit conversion (`0.5 / 250 × 5 = 0.01 mL`—off by `1,000x`!).',
          'Dividing `100 mL` piggyback ordered over `30 minutes` by `30` (`3.3 mL/hr`) instead of `0.5 hours` (`100 ÷ 0.5 = 200 mL/hr`!).',
        ],
        misconception: 'Confusing **mg/kg/day** (total 24-hour allowance that must be divided by the number of daily doses) with **mg/kg/dose** (amount given at each individual administration).',
        dataRows: [
          ['Unit Alignment Step', 'Convert `g <-> mg <-> mcg` BEFORE `D / H × V`', 'Mismatched numerator/denominator units cause `1,000x` errors'],
          ['Piggyback Pump (`< 1 hr`)', '`mL/hr = Volume ÷ (minutes / 60)`', '`50 mL` over `15 min` (`0.25 hr`) runs at `200 mL/hr`!'],
          ['Gravity Tubing `gtt/min`', '`(mL × drop factor) ÷ total minutes`', 'Always round final `gtt/min` to a whole integer (`can\'t drip 0.4 gtt`)'],
          ['Tablet Scoring Rule', 'Administer half-tablets (`0.5`) ONLY if tablets are scored', 'Unscored or enteric-coated tablets must never be split/crushed'],
        ],
        retrieval: [
          'An order specifies `0.4 mg` IM, and the vial label reads `200 mcg/mL`. How many milliliters should be drawn up?',
          'If `1,200 mL` infuses by gravity over `10 hours` (`600 min`) using `15 gtt/mL` macrodrip tubing, what is the flow rate in `gtt/min`?',
        ],
        transfer: 'Check the question unit BEFORE rounding: **`mL/hr` divides by hours**, **`gtt/min` divides by minutes** (and rounds to a whole drop)!',
        check: {
          prompt: 'A provider orders 100 mL of IV piggyback cefazolin to infuse over 30 minutes via an electronic infusion pump. At what hourly rate is the pump programmed?',
          choices: [
            '200 mL/hr',
            '50 mL/hr multiplying volume by half',
            '3.3 mL/hr dividing volume by thirty',
            '100 mL/hr assuming a full sixty-minute run',
          ],
          answerIndex: 0,
          rationale: 'Electronic IV pumps run in `mL/hr`: `30 minutes = 0.5 hours`, so `100 mL ÷ 0.5 hr = 200 mL/hr`.',
        },
      },
    ],
  },
  {
    unit: 2,
    summary: 'Master HESI A2 Reading Comprehension (20% of pilot) across health-science passages: identifying central claims vs. details, tracking procedural sequences, drawing strictly supported inferences, and evaluating author purpose and tone.',
    objective: 'Analyze clinical, public-health, and patient-education passages using explicit textual evidence without importing outside assumptions.',
    sections: [
      {
        heading: 'Main Idea, Topic Sentence & Best Summary in Health-Science Passages',
        content: 'Distinguish **Topic** (`who/what the passage is about` in 2–5 words, e.g., *"postoperative early ambulation"*) from **Main Idea** (`the overarching claim or point the entire passage makes about that topic`)! While a **topic sentence** often appears near the start or end of a paragraph, an **implied main idea** must cover **all** major paragraphs—neither **too narrow** (repeating a single supporting statistic from Paragraph 2) nor **too broad/extreme** (claiming something beyond the author\'s scope). A strong **Summary** captures the main claim plus the core supporting pillars in **objective, neutral language**, omitting minor anecdotes and personal opinions.',
        keyTerms: ['Topic (Subject Phrase) vs. Main Idea (Complete Central Claim)', 'Umbrella Test: Covers All Paragraphs (Neither Too Narrow Nor Too Broad)', 'Implied Main Idea (Synthesized Across Supporting Evidence)', 'Objective Summary (Main Claim + Key Pillars, Zero Opinion)'],
        examples: [
          'A 3-paragraph passage describing how early mobilization after abdominal surgery prevents DVT, stimulates peristalsis, and reduces ateletasis has the main idea: *"Early postoperative ambulation prevents major cardiopulmonary and gastrointestinal complications."*',
          'Rejecting a summary option that focuses solely on *"compression stockings"* when compression stockings appeared in only one sentence of Paragraph 1 (`too narrow`!).',
        ],
        nonExamples: [
          'Selecting an option containing extreme absolutes (*"Early walking eliminates 100% of surgical complications"*) unsupported by the passage.',
          'Confusing an engaging opening hook story about one patient with the passage\'s analytical thesis.',
        ],
        misconception: 'Picking the first true sentence you recognize from the passage as the "main idea"—on HESI A2, three distractors are often *true supporting details* that fail the umbrella test!',
        dataRows: [
          ['Topic', 'Short noun phrase naming the subject', 'Ask: "Who or what is this entire text discussing?"'],
          ['Stated / Implied Main Idea', 'Complete claim uniting every paragraph', 'Eliminate single-paragraph details and sweeping absolutes'],
          ['Best Summary', 'Condensed restatement of thesis + major supports', 'Reject choices that inject editorial advice or minor trivia'],
          ['Best Passage Title', 'Mirrors both exact scope and central angle', 'Should match all sections, not just the final paragraph'],
        ],
        retrieval: [
          'How do you apply the "umbrella test" when two answer choices in a main-idea question both state accurate facts from the passage?',
          'What features disqualify a candidate sentence from serving as an objective summary of a clinical research brief?',
        ],
        transfer: 'Before checking choices on a HESI A2 main-idea stem, summarize *"Topic + What the author proves about it"* in 10 words of your own.',
        check: {
          prompt: 'When evaluating four accurate statements from a three-paragraph epidemiology article to identify its main idea, which criterion selects the right option?',
          choices: [
            'The overarching claim spanning the entire text',
            'The first vivid statistical figure cited inside the opening sentence',
            'The most technical microbiological term defined in paragraph two',
            'A personal recommendation added outside the scope of the study',
          ],
          answerIndex: 0,
          rationale: 'A true main idea functions as an umbrella encompassing the central point of every paragraph without narrowing to a single detail or stretching beyond the text.',
        },
      },
      {
        heading: 'Supporting Details, Procedural Sequences & Fact vs. Opinion',
        content: 'On HESI A2 detail and `EXCEPT / NOT` questions, **locate the exact sentence** in the passage rather than relying on memory—watch carefully for **scope shifts** (`may reduce` vs. `prevents all`), **reversed cause-and-effect**, and **chronological sequence words** (`prior to`, `subsequently`, `simultaneously`, `only after`, `meanwhile`, `following`). Pay special attention when clinical steps are narrated *out of order* (`"Before collecting the blood culture, but after verifying two patient identifiers, scrub the hub for 15 seconds"` -> Step 1: Verify IDs -> Step 2: Scrub hub -> Step 3: Draw culture!). Separate **Facts** (statements **verifiable or falsifiable** by objective measurement, audit, or historical record—even if a cited figure were later revised!) from **Opinions / Value Judgments** (subjective evaluations signaled by `best`, `most compassionate`, `unfair`, `ought to`, `preferable`, `inspiring`).',
        keyTerms: ['Textual Anchor Verification (Match Qualifiers & Quantifiers)', 'Chronological vs. Narrative Order (`Prior to` / `Only After`)', 'Fact (Objectively Verifiable Statement) vs. Opinion (Value Judgment)', '`NOT / EXCEPT` Inversion Check (3 Supported, 1 Contradicted/Absent)'],
        examples: [
          '`"Administer the bronchodilator prior to chest physiotherapy"`: even though chest physiotherapy is mentioned second, the chronological sequence places the bronchodilator **first**.',
          '`"Hospital readmissions fell by 14% between 2023 and 2025"` is a **fact** (empirically checkable); `"Telehealth follow-up is the most rewarding nursing role"` is an **opinion** (`most rewarding` is subjective).',
        ],
        nonExamples: [
          'Classifying a sentence containing a calendar year (`"In 2025, outpatient clinics remain the noblest setting for primary care"`) as a pure fact—`noblest` makes it an opinion!',
          'Reading in haste and picking the *first* true statement on a `"Which statement is NOT supported by the passage?"` question.',
        ],
        misconception: 'Assuming a statement is a "fact" only if you personally know it is true—any concrete empirical claim whose truth can be objectively measured or verified counts as factual in structure, whereas value adjectives signal opinion.',
        dataRows: [
          ['Explicit Detail', 'Restates passage fact using accurate synonyms', 'Beware quantifier swaps (`some` -> `always`, `correlates` -> `causes`)'],
          ['Sequence / Protocol', 'Reconstruct actual timeline (`1 -> 2 -> 3`)', 'Watch `before`, `prior to`, `once`, and `having completed`'],
          ['Fact', 'Measurable, observable, or historically checkable', 'Numbers, dates, physiological measurements, audit counts'],
          ['Opinion', 'Subjective judgment, preference, or obligation', 'Adjectives like `ideal`, `worst`, `essential`, `most ethical`, `should`'],
        ],
        retrieval: [
          'In the instruction *"Document the skin assessment immediately after repositioning the patient, having first raised the bed to waist height,"* what happens first, second, and third?',
          'Why is *"Community vaccination clinics are the most admirable use of municipal funds"* classified as an opinion?',
        ],
        transfer: 'On `NOT / EXCEPT` items, mentally mark each choice `[T]` (in passage) or `[X]` (missing/contradicted)—three `[T]`s prove your lone `[X]`!',
        check: {
          prompt: 'Which sentence from a hospital infection-control bulletin expresses an opinion rather than a verifiable fact?',
          choices: [
            'Alcohol-based hand rub dispensers are the most convenient safety upgrade ever invented.',
            'Alcohol-based hand rubs containing 60% to 95% ethanol reduce transient skin flora counts.',
            'Surgical hand antisepsis protocols specify scrubbing nails, hands, and forearms.',
            'Soap-and-water washing is required after caring for patients with Clostridioides difficile.',
          ],
          answerIndex: 0,
          rationale: 'Superlative value judgments such as `"most convenient ... ever invented"` reflect subjective preference (opinion), whereas microbiology efficacy and protocol rules are verifiable facts.',
        },
      },
      {
        heading: 'Logical Inference, Unstated Conclusions & Context Clues',
        content: 'A valid HESI A2 **inference** (or **implied conclusion**) is an unstated statement that **must logically follow** from combining facts explicitly given in the passage—never a speculative leap, emotional projection, or verbatim copy! Test candidate inferences with the **"Must-Be-True / Strongly-Supported" standard**: if the passage states that *Drug X is excreted 95% unchanged by the kidneys and toxic plasma levels accumulate whenever glomerular filtration drops below 30 mL/min*, you can validly infer that *patients with severe renal impairment require a reduced dose or alternative agent* (you CANNOT infer that Drug X causes liver cirrhosis!). For **vocabulary-in-context** questions, cover the target word, read `1–2 sentences` before and after for **definition/appositive**, **contrast (`unlike, whereas, however, although`)**, **restatement (`that is, or`)**, or **example (`such as, including`)** clues, and predict your own word before checking options—familiar words often carry **secondary clinical meanings** (`patent airway = open/unobstructed`, `labile blood pressure = fluctuating`)!',
        keyTerms: ['Evidence-Bound Inference (Strict Consequence of Stated Premises)', 'Reject Speculative Leaps & Verbatim Restatements', 'Contrast Signal Clues (`Unlike`, `Whereas`, `However`, `Conversely`)', 'Secondary Clinical Meanings (`Patent = Open`, `Insidious = Gradual`)'],
        examples: [
          '`"Unlike acute epiglottitis, whose onset is abrupt and fulminant, chronic bronchitis develops insidiously over years"` -> `insidiously` contrasts with `abrupt`, meaning **gradually and subtly**.',
          '`"Ensure the intravenous catheter remains patent before infusing potassium"` -> `patent` in clinical context means **open and unobstructed** (not a legal invention!).',
        ],
        nonExamples: [
          'Picking the everyday legal definition of `patent` (*"exclusive government copyright"*) when the sentence describes an airway or IV line!',
          'Inferring that *"nurses dislike electronic health records"* from a passage stating *"staff required two weeks of workflow training during EHR rollout."*',
        ],
        misconception: 'Thinking "inference" means guessing creative background stories—on HESI A2, the narrower, boringly cautious conclusion anchored to two passage facts beats dramatic speculation every time!',
        dataRows: [
          ['Valid Inference', 'Unstated conclusion directly entailed by passage premises', 'Combine Fact A + Fact B; keep hedged language (`likely`, `suggests`)'],
          ['Over-Inference Trap', 'Introduces new causal claims, blame, or universal rules', 'Watch out for `always`, `never`, `proves all`, `refuses to`'],
          ['Contrast Clue', '`Although`, `yet`, `while`, `in contrast to`', 'Target word means the *opposite* of the paired descriptor'],
          ['Polysemous Clinical Words', '`Patent` (open), `depressed` (lowered), `negative` (absent)', 'Always test your choice back inside the exact passage sentence!'],
        ],
        retrieval: [
          'In *"The patient remained febrile despite antipyretic therapy, whereas her roommate\'s temperature normalized,"* what context clue defines `febrile`?',
          'What does `labile` mean in *"Postoperatively, the client exhibited labile blood pressure ranging from 88/52 to 168/98 mmHg within twenty minutes"*?',
        ],
        transfer: 'Plug your chosen synonym directly into the sentence in place of the target word: if grammar and clinical logic stay seamless, you have your match.',
        check: {
          prompt: 'In the note "The toddler airway remained patent without stridor throughout transport," what does the word "patent" mean in context?',
          choices: [
            'Open and unobstructed',
            'Protected by legal registration',
            'Obvious to casual observers',
            'Swollen by allergic edema',
          ],
          answerIndex: 0,
          rationale: 'In clinical assessment, a `patent` airway, vessel, or catheter is open, clear, and unobstructed so air or fluid passes freely.',
        },
      },
      {
        heading: 'Author Purpose, Tone, Text Structure & Patient-Education Synthesis',
        content: 'Identify **Author\'s Purpose** by genre and language: **To Inform / Explain** (neutral, objective presentation of disease mechanisms, discharge instructions, or epidemiology data—by far the most common purpose in health-science passages!), **To Persuade / Argue** (advocating policy change, funding, or behavioral adoption using `should`, `must`, `crucial`, and counter-argument rebuttals), or **To Instruct / Direct** (imperative step-by-step patient self-care guides). **Tone** reflects the author\'s attitude through diction: clinical passages typically adopt an **objective, analytical, matter-of-fact, cautious, or empathetic** tone—almost NEVER extreme hostility, sarcasm, or apathy! Recognize **Text Structures**: **Cause-and-Effect** (`consequently, leads to, stems from`), **Compare-and-Contrast** (`similarly, conversely, whereas`), **Problem-Solution** (`to mitigate this barrier`), and **Chronological / Process** (`initially, next, finally`).',
        keyTerms: ['Purpose Trio: Inform (Objective), Persuade (Advocacy), Instruct (Steps)', 'Clinical Tone: Objective, Cautious, Analytical, or Empathetic', 'Text Structures: Cause-Effect, Compare-Contrast, Problem-Solution, Process', 'Target Audience Calibration (Plain-Language Patient vs. Peer Clinician)'],
        examples: [
          'A handout titled *"How to Use Your Peak Flow Meter in 4 Steps"* using numbered action verbs (`Stand up`, `Zero the marker`, `Exhale sharply`) has the primary purpose **to instruct patients in self-monitoring**.',
          'An editorial arguing *"State legislatures must mandate nurse-to-patient staffing ratios to curb preventable mortality"* has a **persuasive / urgent** purpose and tone.',
        ],
        nonExamples: [
          'Labeling a balanced textbook comparison of Type 1 and Type 2 diabetes as *"persuasive"* when the author neither favors a policy nor urges action.',
          'Choosing extreme tone labels like *"cynical"*, *"indignant"*, or *"flippant"* for a cautious peer-reviewed public-health summary.',
        ],
        misconception: 'Assuming any passage mentioning serious illnesses (`sepsis`, `heart failure`) has a *"tragic"*, *"fearful"*, or *"pessimistic"* tone—scientific explanations of severe disease still maintain an **objective, clinical** tone!',
        dataRows: [
          ['To Inform / Explain', 'Neutral facts, mechanisms, classifications, statistics', 'Tone: Objective, informative, expository, analytical'],
          ['To Persuade', 'Policy call-to-action, `should/must`, value claims', 'Tone: Earnest, concerned, advocating, Measured'],
          ['To Instruct', 'Sequential commands, safety warnings, teach-back cues', 'Tone: Clear, direct, supportive, instructional'],
          ['Compare & Contrast', 'Weighs similarities and distinctions across two entities', 'Transitions: `both`, `similarly`, `by contrast`, `whereas`'],
        ],
        retrieval: [
          'Why can a clinical article about fatal heatstroke complications still have an **objective** tone rather than a **depressing** tone?',
          'Which organizational structure shapes a passage contrasting attenuated live vaccines with inactivated mRNA vaccines?',
        ],
        transfer: 'Distinguish **subject gravity** (serious illness) from **author tone** (objective vs. emotional word choice)—judge tone strictly by the author\'s adjectives and verbs!',
        check: {
          prompt: 'A discharge leaflet lists step-by-step insulin pen priming directions and warning signs of hypoglycemia in plain sixth-grade language. What is its primary purpose?',
          choices: [
            'To instruct patients in safe home self-administration',
            'To debate federal insulin pricing regulations with lawmakers',
            'To entertain families with humorous hospital anecdotes',
            'To critique endocrine textbook classifications for researchers',
          ],
          answerIndex: 0,
          rationale: 'Numbered procedural steps and plain-language safety signs written directly for discharged clients serve to instruct patients in safe home self-care.',
        },
      },
    ],
  },
  {
    unit: 3,
    summary: 'Master HESI A2 Vocabulary & Grammar (20% of pilot) across high-frequency clinical context words, Greek/Latin medical affixes, confusable usage pairs, parts of speech, pronoun/verb agreement, and concise error-free syntax.',
    objective: 'Decode clinical terminology accurately and apply standard English grammar, agreement, modifier placement, and punctuation to healthcare communication.',
    sections: [
      {
        heading: 'High-Frequency HESI Clinical & Academic Context Vocabulary',
        content: 'HESI A2 Vocabulary tests precise meanings of words frequently used in nursing assessments and care plans: **`abstain`** (voluntarily refrain, e.g., NPO before surgery), **`acute`** (sudden, sharp, intense) vs. **`chronic`** (long-lasting), **`adhere`** (hold fast / follow regimen), **`adverse`** (undesired, harmful), **`ambulate`** (walk), **`assent`** / **`comply`**, **`bilateral`** (both sides), **`cease`** (stop), **`compensatory`** (offsetting an imbalance, e.g., compensatory tachycardia), **`concave`** (curved inward) vs. **`convex`** (rounded outward), **`contingent`** (dependent upon), **`contraindication`** (reason to withhold a treatment), **`defecate`** (bowel elimination) & **`void` / `urinate`**, **`deleterious`** (harmful), **`deteriorating`** (worsening), **`discrete`** (distinct, separate lesions) vs. **`discreet`** (tactful, private), **`distended`** (swollen/expanded), **`emesis`** (vomiting), **`exacerbate`** (worsen), **`febrile`** (feverish), **`flaccid`** (limp, lacking tone), **`hematologic`** (blood-related), **`hydration`**, **`impending`** (about to occur), **`impervious`** (impenetrable to moisture), **`insidious`** (gradual, subtle onset), **`intact`** (unbroken skin), **`labile`** (rapidly changing), **`latent`** (dormant/hidden), **`lethargic`** (sluggish, difficult to arouse), **`manifestation`** (observable sign/symptom), **`occluded`** (blocked/closed) vs. **`patent`** (open), **`ominous`** (threatening poor outcome), **`overt`** (obvious), **`paroxysmal`** (sudden spasmodic episode), **`precipitous`** (extremely rapid, e.g., precipitous labor), **`predispose`** (make susceptible), **`preexisting`**, **`rationale`**, **`supine`** (lying face-up) vs. **`prone`** (lying face-down), **`triage`** (prioritizing care by acuity), **`untoward`** (adverse/unexpected), and **`virulent`** (highly pathogenic)!',
        keyTerms: ['`Discrete` (Separate Lesions) vs. `Discreet` (Confidential/Tactful)', '`Patent` (Open) vs. `Occluded` (Blocked); `Supine` (Back) vs. `Prone` (Stomach)', '`Exacerbate` (Worsen) vs. `Alleviate` / `Mitigate` (Relieve)', '`Insidious` (Gradual Hidden Onset) vs. `Precipitous` / `Abrupt` (Sudden)'],
        examples: [
          'Charting *"discrete maculopapular lesions on the forearm"* (`separate, non-merging spots`) vs. *"maintaining discreet conversations at the nurses\' station"* (`respecting HIPAA privacy`).',
          'A beta-blocker carries a **contraindication** (`clinical reason NOT to give`) when a patient\'s resting heart rate is `42 bpm` (`severe bradycardia`).',
        ],
        nonExamples: [
          'Writing *"discreet rash bumps"* when describing distinct individual papules (`discrete` = separate (`e`s are separated by `t`!); `discreet` = quiet privacy).',
          'Confusing **`precipitous` delivery** (`unusually rapid birth`) with **`precipitate`** as a chemistry noun (`insoluble solid`).',
        ],
        misconception: 'Assuming `untoward` means "moving backward" (`untoward` in nursing means **adverse, unfavorable, or unexpected**, as in *"no untoward effects following transfusion"*).',
        dataRows: [
          ['`Discrete` vs. `Discreet`', '`Discrete` = separate/distinct; `Discreet` = tactful/private', 'Memory hook: in `discrE-T-E`, the `T` separates the two `E`s!'],
          ['`Supine` vs. `Prone`', '`Supine` = lying on SPINE (face up); `Prone` = face down', 'Lateral = side-lying; Fowler\'s = head of bed elevated 45–60°'],
          ['`Labile` vs. `Latent`', '`Labile` = unstable/fluctuating; `Latent` = hidden/inactive', 'Latent TB shows zero active symptoms and is non-infectious'],
          ['`Impervious` vs. `Permeable`', '`Impervious` = waterproof barrier; `Permeable` = allows passage', 'Occlusive wound dressings are impervious to external bacteria'],
        ],
        retrieval: [
          'How do `discrete` and `discreet` differ in meaning inside clinical documentation?',
          'Which HESI vocabulary word describes a sudden, spasmodic coughing or dysrhythmia episode (`e.g., nocturnal dyspnea`)?',
        ],
        transfer: 'Use antonym pairs to lock HESI vocabulary in memory: `patent <-> occluded`, `acute <-> chronic`, `insidious <-> precipitous`, `supine <-> prone`, `concave <-> convex`.',
        check: {
          prompt: 'Dermatology notes describe twenty separate, non-overlapping papules across the patient back while staff hold private bedside handoffs. Which word pair fits?',
          choices: [
            'discrete papules; discreet handoffs',
            'discreet papules; discrete bedside handoffs',
            'occluded papules; flaccid handoffs',
            'latent papules; supine handoffs',
          ],
          answerIndex: 0,
          rationale: '`Discrete` means distinct and separate (`separate lesions`), whereas `discreet` means tactful and respectful of privacy (`confidential handoffs`).',
        },
      },
      {
        heading: 'Medical Roots, Prefixes, Suffixes & Confusable Word Pairs',
        content: 'Break unfamiliar medical words from **end to beginning** (`Suffix -> Prefix -> Root + Combining Vowel`): common **prefixes** include `a-/an-` (without, `apnea`), `brady-` (slow, `bradycardia`), `tachy-` (fast, `tachypnea`), `dys-` (painful/difficult/abnormal, `dysphagia` = swallowing vs. `dysphasia` = speech!), `hyper-` (excessive) vs. `hypo-` (deficient/below), `inter-` (between) vs. `intra-` (within, `intravenous`), `poly-` (many/excessive, `polyuria`) vs. `olig-` (scanty, `oliguria`), `sub-` (under). High-yield **roots**: `cardi/o` (heart), `cephal/o` (head), `cholecyst/o` (gallbladder), `cost/o` (rib), `cyan/o` (blue), `cyst/o` (bladder), `derm/at/o` (skin), `encephal/o` (brain), `enter/o` (small intestine), `erythr/o` (red), `gastr/o` (stomach), `glyc/o` (sugar), `hemat/o` (blood), `hepat/o` (liver), `hyster/o` (uterus), `leuk/o` (white), `my/o` (muscle), `nephr/o` / `ren/o` (kidney), `neur/o` (nerve), `oophor/o` (ovary), `oste/o` (bone), `pneum/o` / `pulmon/o` (lung), `salping/o` (fallopian tube), `thromb/o` (clot). **Suffixes**: `-algia/-dynia` (pain), `-ectomy` (surgical removal), `-emia` (blood condition), `-itis` (inflammation), `-lysis` (breakdown), `-megaly` (enlargement), `-oma` (tumor/mass), `-osis` (abnormal condition), `-ostomy` (new surgical opening) vs. `-otomy` (incision into), `-pathy` (disease), `-penia` (deficiency, `leukopenia`), `-plasty` (surgical repair). Also master HESI **confusable usage pairs**: **`affect`** (verb = to influence; psych noun = facial emotional expression!) vs. **`effect`** (noun = result; formal verb = to bring about change), **`lie`** (`lie, lay, lain` = recline, no object) vs. **`lay`** (`lay, laid, laid` = place an object down), **`fewer`** (countable items) vs. **`less`** (uncountable mass), **`farther`** (physical distance) vs. **`further`** (degree/time), **`among`** (`3+`) vs. **`between`** (`2`), **`i.e.`** (*that is*) vs. **`e.g.`** (*for example*)!',
        keyTerms: ['`Dysphagia` (Difficulty Swallowing) vs. `Dysphasia` (Impaired Speech)', '`-ectomy` (Removal) vs. `-ostomy` (Stoma Opening) vs. `-otomy` (Incision)', '`Affect` (Verb: Influence / Psych Noun: Demeanor) vs. `Effect` (Noun: Result)', '`Lie / Lay / Lain` (Recline) vs. `Lay / Laid / Laid` (Place an Object)'],
        examples: [
          'Post-stroke aspiration precautions target **`dysphagia`** (`phagein` = to eat/swallow), whereas speech-language therapy for word-finding targets **`dysphasia`** (`phasis` = speech)!',
          '`"Please **lie** down on the exam table while I **lay** the sterile drape across the tray"` (`lie` takes no direct object; `lay` acts on `the sterile drape`).',
        ],
        nonExamples: [
          'Writing *"The patient was laying in bed all morning"*—reclining uses `lying` (`lie -> lying`), never `laying` (unless placing an object)!',
          'Writing *"less than ten syringes"*—syringes are countable plural nouns, requiring **`fewer than ten syringes`** (`less` modifies uncountable `less fluid`)!',
        ],
        misconception: 'Thinking `affect` is *never* a noun—in nursing mental-status exams, **`affect` is a noun meaning observable emotional expression** (*"The client displayed a flat affect"*), while in everyday cause-effect sentences `effect` is the noun (*"side effect"*).',
        dataRows: [
          ['`Cholecystectomy` vs. `Nephrostomy`', '`Cholecystectomy` = gallbladder removal; `Nephrostomy` = kidney opening', '`-ectomy` removes; `-ostomy` creates a permanent/temp opening'],
          ['`Leukopenia` vs. `Thrombocytosis`', '`-penia` = low count (WBCs); `-cytosis` = elevated cell count', '`Oliguria` = `< 400 mL/day` urine; `Anuria` = `< 50–100 mL/day`'],
          ['`Affect` vs. `Effect`', 'Verb: *Medication affects BP*; Noun: *Medication side effect*', 'Clinical exception: *blunted/flat affect* (emotional expression)'],
          ['`Fewer` vs. `Less`', '`Fewer` = countable (`fewer errors`); `Less` = mass (`less pain`)', 'Test: if you can count `1, 2, 3...`, pick `fewer`!'],
        ],
        retrieval: [
          'Distinguish `tracheotomy`, `tracheostomy`, and `laryngectomy` by their suffixes.',
          'Choose the correct verb: *"Yesterday afternoon, the postoperative patient (lay / laid) quietly in the semi-Fowler position."*',
        ],
        transfer: 'Remember past-tense `lie` (`recline`): Present = `lie` (*lie down today*), Past = **`lay`** (*yesterday she lay quietly*), Past Participle = `has lain`!',
        check: {
          prompt: 'Which sentence uses "lie" or "lay" accurately according to standard clinical English grammar?',
          choices: [
            'The technician laid the sterile gauze beside the suture tray.',
            'The dizzy patient was laying on the stretcher for twenty minutes.',
            'Please lay still on your left side during the ultrasound scan.',
            'Yesterday the surgical instruments lain unwrapped on the counter.',
          ],
          answerIndex: 0,
          rationale: '`Laid` is the past tense of transitive `lay` (*to place an object*), taking the direct object `the sterile gauze` (`reclining` requires `lying`, `lie still`, and `were laid`).',
        },
      },
      {
        heading: 'Parts of Speech, Subject-Verb Agreement & Pronoun Case/Antecedents',
        content: 'Identify all **eight parts of speech** by how a word functions *in that specific sentence* (`noun, pronoun, verb, adjective, adverb, preposition, conjunction, interjection`—note a linking verb like `looks, feels, remains, becomes` takes a **predicate adjective** `"The patient feels weak"`, whereas an action verb takes an **adverb** `"The nurse palpated gently"`!). For **Subject-Verb Agreement**, cross out intervening prepositional phrases (`of the vials`, `along with the interns`) so the verb agrees strictly with the true subject (`"The **box** [of sterile syringes] **is** on the cart"`!). Remember **indefinite pronouns**: `each, everyone, everybody, anyone, nobody, neither, either` are **singular** (`"Each of the nurses **has** signed"`); with **`neither...nor` / `either...or`**, the verb agrees with the **closer subject** (`"Neither the charge nurse nor the **physicians were** notified"` vs. `"Neither the physicians nor the **charge nurse was** notified"`!). Collective nouns (`staff, team, committee, family`) take singular verbs when acting as one unit. Master **Pronoun Case**: **Subjective** (`I, he, she, we, they, who`) for subjects AND after linking verbs (`"It was **she**"`), **Objective** (`me, him, her, us, them, whom`) after action verbs and **prepositions** (`"between you and **me**"`, NEVER `"between you and I"`!; `"The preceptor gave **her** and **me** feedback"`), and **Possessive** (`its, your, their, whose`—**NEVER an apostrophe**; `it\'s = it is`, `who\'s = who is`!).',
        keyTerms: ['Cross Out Prepositional Phrases to Match True Subject + Verb', '`Neither...nor / Either...or` Matches the Closer Subject', 'Prepositions Require Objective Pronouns (`between you and me`, `to her and him`)', 'Possessive Pronouns Have Zero Apostrophes (`its, their, whose` vs. `it\'s, who\'s`)'],
        examples: [
          'Isolate compound pronouns by dropping the other person: *"The physician thanked [Dr. Patel and] **me**"* (you would say *"thanked me"*, never *"thanked I"*!).',
          'Substitute `he/him` to pick **`who` vs. `whom`**: *"(Who / Whom) did the triage nurse page?"* -> *"She paged **him**"* (`m -> whom`!).',
        ],
        nonExamples: [
          'Writing *"Strictly confidential information was shared between the pharmacist and I"*—`between` is a preposition requiring objective **`me`**!',
          'Writing *"Everyone on the night shift must renew their BLS card"* in formal HESI grammar—singular `everyone` clashes with plural `their` (`recast as "All night-shift nurses must renew their BLS cards"` or `"his or her"`!).',
        ],
        misconception: 'Adding `-ly` after sensory linking verbs (`"The incision smells badly"` implies the incision has nostrils! Use predicate adjective `"The wound smells **bad**"` or `"appears **pale**"`).',
        dataRows: [
          ['Singular Indefinites', '`Each, every, either, neither, everyone, anybody, nobody`', 'Always pair with singular verb (`is, was, has, requires`)'],
          ['`Either/Or` & `Neither/Nor`', 'Verb matches the noun closest to the verb', '`Neither the tablets nor the **elixir is** expired`'],
          ['`Who` vs. `Whom`', '`Who` = subject (`he/they`); `Whom` = object (`him/them`)', '`The patient **who** arrived` vs. `The specialist **whom** we called`'],
          ['`Its` vs. `It\'s` / `Whose` vs. `Who\'s`', '`Its / Whose` = possessive; `It\'s / Who\'s` = contraction (`is`)', 'Expand `it is` to test instantly: *"The pump lost **its** power"*'],
        ],
        retrieval: [
          'Select the correct verb: *"Neither the primary surgeon nor the circulating nurses (was / were) aware of the latex allergy."*',
          'Why is *"Give the narcotic keys to Charge Nurse Kim or myself"* considered a reflexive-pronoun error on HESI A2?',
        ],
        transfer: 'Reflexive pronouns (`myself, yourself, himself, herself`) are valid **only** when the exact same person is already the subject (*"I double-checked the calculation myself"*), never as a polite substitute for `I` or `me`!',
        check: {
          prompt: 'Which sentence demonstrates proper pronoun case and subject-verb agreement in formal clinical writing?',
          choices: [
            'Each of the sterile instrument trays is inspected by the technician and me.',
            'Each of the sterile instrument trays are inspected by the technician and I.',
            'Neither the charge nurse nor the residents has reviewed its lab results.',
            'The handoff report remains strictly confidential between the physician and myself.',
          ],
          answerIndex: 0,
          rationale: 'Singular subject `Each` (ignoring `of the sterile instrument trays`) takes singular verb `is`, and preposition `by` requires the objective-case pronoun `me`.',
        },
      },
      {
        heading: 'Clause Structure, Punctuation, Misplaced Modifiers & Clear Clinical Charting',
        content: 'Eliminate sentence-boundary and modifier errors that cloud clinical communication: an **Independent Clause** expresses a complete thought (`Subject + Verb`), whereas a **Dependent (Subordinate) Clause** starts with `although, because, since, when, while, if` and cannot stand alone (`fragment`!). Joining two independent clauses with **only a comma** creates a **Comma Splice** (and with zero punctuation, a **Fused Run-On**)—fix it using: (1) a **period**, (2) a **comma + coordinating conjunction (`FANBOYS`: `for, and, nor, but, or, yet, so`)**, or (3) a **semicolon** (`;` or `; however,` with a conjunctive adverb!). Watch **Dangling and Misplaced Modifiers**: an introductory participial phrase MUST immediately precede the **exact noun performing that action** (`"Walking down the hallway, **the nurse** noticed the loose handrail"`—NEVER `"Walking down the hallway, **the loose handrail** was noticed"` or `"Having spiked a fever of 39.4°C, **the nurse** administered acetaminophen"`!). Use **parallel structure** in lists (`"assessing vitals, auscultating lungs, and documenting intake"`—all `-ing` gerunds!), and prefer concise, objective chart phrasing over clichés or redundancies (`past medical history -> medical history`).',
        keyTerms: ['Comma Splice Fix: `.` | `, + FANBOYS` | `;` | `; however,`', 'Introductory Modifier Must Precede Its True Doer (No Walking Beds!)', 'Parallel Grammatical Form Across Coordinated Series (`A, B, and C`)', 'Possessive Apostrophes: Singular `patient\'s` vs. Plural `patients\'`'],
        examples: [
          '**Dangling modifier trap**: *"Oozing purulent drainage, the resident irrigated the laceration"* makes *the resident* ooze drainage! Corrected: *"Because **the laceration** was oozing purulent drainage, the resident irrigated it."*',
          '**Semicolon + conjunctive adverb**: *"The potassium level dropped to 2.9 mEq/L**; therefore,** telemetry monitoring was initiated."*',
        ],
        nonExamples: [
          'Joining two complete clauses with `, however,` (`"The oxygen saturation fell, however, the patient remained calm"` -> **comma splice!** Must be `; however,`).',
          'Mixing verb forms in a care plan (`"The client will ambulate twice daily, coughing deeply, and to use the incentive spirometer"` -> non-parallel!).',
        ],
        misconception: 'Treating `however`, `therefore`, `consequently`, or `moreover` like `FANBOYS` conjunctions—they are **conjunctive adverbs**, so between two independent clauses they REQUIRE a **semicolon before and a comma after** (`; however,`)!',
        dataRows: [
          ['Comma Splice', '`Clause 1, Clause 2` (or `Clause 1, however, Clause 2`)', 'Fix with `;` or `, and/but/so` or `; however,`'],
          ['Dangling Modifier', '`Reviewing the ECG, sinus bradycardia appeared`', 'Ask: *Who reviewed the ECG?* Put `the cardiologist` right after `,`!'],
          ['Parallelism', 'Matching parts of speech across lists & `not only...but also`', '`calm, cooperative, and oriented` (three adjectives)'],
          ['Plural Possessives', '`nurses\' lounge` (regular `-s`), `children\'s ward` (irregular)', 'Form the plural FIRST (`nurses` / `children`), then add `\'` or `\'s`!'],
        ],
        retrieval: [
          'Why is *"Barking loudly through the stethoscope, the pediatric nurse assessed croup"* grammatically flawed, and how should it be revised?',
          'How should `"The patient refused oral analgesics, nevertheless, he requested an ice pack"` be punctuated?',
        ],
        transfer: 'On EVERY HESI A2 sentence starting with an `-ing` or `-ed` phrase followed by a comma, check the **very first noun after the comma**—if that noun didn\'t perform the opening action, eliminate that choice immediately!',
        check: {
          prompt: 'Which clinical documentation sentence is free of dangling modifiers and comma-splice errors?',
          choices: [
            'Auscultating the right lower lobe, the nurse heard coarse crackles.',
            'Auscultating the right lower lobe, coarse crackles were heard clearly.',
            'The oxygen saturation rose to 96%, however, tachypnea persisted.',
            'Wrapped in a warm blanket, the orderly wheeled the stretcher.',
          ],
          answerIndex: 0,
          rationale: 'Immediately after `"Auscultating the right lower lobe,"` the subject `"the nurse"` names the person performing auscultation; the other options dangle modifiers or splice clauses with `, however,`.',
        },
      },
    ],
  },
  {
    unit: 4,
    summary: 'Master HESI A2 Anatomy & Physiology (20% of pilot) across directional planes, tissues, musculoskeletal mechanics, neuroendocrine homeostatic loops, cardiopulmonary transport, and renal/GI/reproductive physiology.',
    objective: 'Trace anatomical organization, directional relationships, physiological pathways, and homeostatic feedback loops across all eleven human organ systems.',
    sections: [
      {
        heading: 'Anatomical Planes, Tissues, Integumentary & Musculoskeletal Systems',
        content: 'Start from **standard anatomical position** (erect, feet forward, palms facing anteriorly!): **Sagittal** divides left/right (`midsagittal` = equal halves), **Frontal / Coronal** divides anterior (ventral) from posterior (dorsal), and **Transverse (Horizontal)** divides superior from inferior. Master **proximal** (closer to limb trunk attachment, e.g., elbow is proximal to wrist) vs. **distal** (farther from trunk), **medial** (toward midline) vs. **lateral**, and **superficial** vs. **deep**. Four primary **tissues**: **Epithelial** (avascular sheets/glands: simple squamous for alveolar diffusion, pseudostratified ciliated columnar in trachea, stratified squamous in epidermis), **Connective** (extracellular matrix: bone, hyaline cartilage, blood, adipose, **ligaments = bone-to-bone**, **tendons = muscle-to-bone**), **Muscle** (`skeletal` = striated voluntary; `cardiac` = striated involuntary with intercalated discs; `smooth` = non-striated involuntary visceral), and **Nervous** (neurons + neuroglia). **Integumentary**: epidermis (`stratum corneum -> granulosum -> spinosum -> basale`, melanocytes, avascular) over vascular **dermis** (`eccrine` sweat thermoregulation, `sebaceous` sebum, vitamin D synthesis). **Skeletal (`206` adult bones = `80` axial + `126` appendicular)**: **osteoblasts** build bone (`calcitonin`), **osteoclasts** resorb bone (`PTH`), red marrow (`hematopoiesis`), synovial joints. **Sliding-filament contraction**: `Ca2+` released from **sarcoplasmic reticulum** binds **troponin**, shifting **tropomyosin** so **myosin heads** pull **actin** using **ATP** (`sarcomere` Z-disc to Z-disc)!',
        keyTerms: ['Planes: Sagittal (L/R), Coronal/Frontal (Ant/Post), Transverse (Sup/Inf)', 'Tendons (Muscle -> Bone) vs. Ligaments (Bone -> Bone)', 'Osteoblasts (Build Bone) vs. Osteoclasts (Resorb Bone -> Raise Blood `Ca2+`)', 'Sarcomere Contraction: `ACh` -> SR `Ca2+` -> Troponin/Tropomyosin -> Actin-Myosin'],
        examples: [
          'The **wrist (carpal region)** is **distal** to the elbow (`olecranon`) and **proximal** to the fingertips (`phalanges`).',
          'When serum calcium drops, **parathyroid hormone (PTH)** stimulates **osteoclasts** to resorb bone matrix and release `Ca2+` into blood.',
        ],
        nonExamples: [
          'Saying ligaments attach skeletal muscle to bone—**ligaments** connect **bone to bone** across joints (`ACL`), whereas **tendons** connect **muscle to bone** (`Achilles tendon`)!',
          'Claiming the **epidermis** bleeds when scratched superficially—epithelial epidermis is **avascular**, receiving nutrients by diffusion from capillaries in the underlying **dermis**!',
        ],
        misconception: 'Thinking ATP is needed *only* for the power stroke—in skeletal muscle, **fresh ATP binding is ALSO required to detach myosin heads from actin** (which is why ATP depletion after death causes *rigor mortis*!).',
        dataRows: [
          ['Directional Pairs', '`Proximal/Distal` (limbs); `Medial/Lateral` (midline); `Anterior/Posterior`', 'Always evaluate assuming palms face forward (anatomical position)!'],
          ['Epidermis vs. Dermis', 'Epidermis = keratinized stratified squamous (avascular); Dermis = vascular CT', '`Stratum basale` houses dividing keratinocytes & melanocytes'],
          ['Axial (`80`) vs. Appendicular (`126`)', 'Axial = skull, ossicles, hyoid, ribs, sternum, vertebrae; Appendicular = limbs/girdles', 'Clavicle, scapula, and pelvic Coxal bones belong to **Appendicular**!'],
          ['Muscle Types', 'Skeletal (multi-nucleated voluntary), Cardiac (intercalated discs), Smooth (visceral)', 'Calcium binds **troponin** in striated muscle to expose actin sites'],
        ],
        retrieval: [
          'Which anatomical plane slices the body into anterior and posterior portions, and how does it differ from a transverse plane?',
          'Contrast the cellular roles of **osteoblasts**, **osteocytes**, and **osteoclasts** in bone remodeling.',
        ],
        transfer: 'Memory hooks: **osteoBLast = Builds** bone; **osteoCLast = Cleaves/chews** bone; **BLB = Bone-Ligament-Bone**; **MTB = Muscle-Tendon-Bone**!',
        check: {
          prompt: 'Which connective-tissue band stabilizes a synovial joint by anchoring one bone directly to an adjacent bone?',
          choices: [
            'Ligament',
            'Tendon linking gastrocnemius to calcaneus',
            'Sarcolemma wrapping individual myofibrils',
            'Myelin insulating peripheral motor axons',
          ],
          answerIndex: 0,
          rationale: 'Dense regular connective-tissue **ligaments** connect bone to bone to stabilize joints, whereas **tendons** attach muscle to bone.',
        },
      },
      {
        heading: 'Nervous, Special Sensory & Endocrine Homeostatic Systems',
        content: 'Follow neural signaling: **Dendrites** receive input -> **Soma / Axon Hillock** integrates -> **Axon** conducts action potentials (`depolarization` via **`Na+` influx**, `repolarization` via **`K+` efflux**, resting gradient restored by **`Na+/K+` ATPase: `3 Na+` out, `2 K+` in`**; **myelin** from **oligodendrocytes** in CNS vs. **Schwann cells** in PNS speeds saltatory conduction across nodes of Ranvier!) -> **Synaptic Terminal** releases neurotransmitters. **CNS Regions**: **Cerebrum** (frontal = voluntary motor/Broca speech/executive; parietal = somatosensory; temporal = auditory/Wernicke comprehension; occipital = vision), **Cerebellum** (coordination, balance, posture), **Hypothalamus** (master homeostatic thermostat, hunger/thirst, pituitary control), and **Brainstem** (`midbrain, pons, medulla oblongata`—**medulla controls vital HR, BP, and respiration**!). **Autonomic NS**: **Sympathetic** (`fight-or-flight`: dilates pupils & bronchioles, raises HR/BP, inhibits GI) vs. **Parasympathetic** (`rest-and-digest` via **CN X Vagus**: slows HR, constricts pupils, stimulates digestion). **Eye & Ear**: light refracts through cornea/lens onto **retina** (`rods` = dim scotopic monochrome; `cones` = bright photopic color in fovea centralis); sound vibrates tympanic membrane -> ossicles (`malleus, incus, stapes`) -> **cochlea (Organ of Corti)** via CN VIII (`semicircular canals/vestibule` = equilibrium). **Endocrine Homeostasis** (predominantly **negative feedback**, except **oxytocin labor contractions** & **LH surge** positive feedback!): **Anterior Pituitary** (`FLAT PiG`: `FSH, LH, ACTH, TSH, Prolactin, GH`), **Posterior Pituitary** stores hypothalamic **`ADH` (vasopressin: renal water reabsorption)** and **`Oxytocin`**, **Thyroid** (`T3/T4` metabolism + `Calcitonin` lowers `Ca2+`), **Parathyroid** (`PTH` raises `Ca2+`), **Adrenal Cortex** (`Aldosterone` saves `Na+`/excretes `K+`; `Cortisol` stress glucose) vs. **Medulla** (`Epinephrine/Norepinephrine`), and **Pancreas Islets** (**Beta cells = `Insulin`** lowers blood glucose; **Alpha cells = `Glucagon`** raises blood glucose via glycogenolysis)!',
        keyTerms: ['Action Potential: `Na+` In (Depolarize) -> `K+` Out (Repolarize) -> `3 Na+ Out / 2 K+ In` Pump', 'Medulla Oblongata (Vital Respiratory/Cardiac Centers) vs. Cerebellum (Coordination)', 'Anterior Pituitary (`FSH, LH, ACTH, TSH, PRL, GH`) vs. Posterior (`ADH & Oxytocin`)', 'Antagonistic Pairs: `Insulin / Glucagon` (Glucose) & `PTH / Calcitonin` (`Ca2+`)'],
        examples: [
          'In **diabetes insipidus** (deficient **ADH** from the posterior pituitary), collecting ducts stay impermeable to water, causing massive dilute polyuria and hypernatremia.',
          'Activation of the **sympathetic** nervous system releases **epinephrine/norepinephrine**, stimulating `beta-2` bronchodilation and `beta-1` increased heart rate.',
        ],
        nonExamples: [
          'Saying the **posterior pituitary synthesizes** ADH and oxytocin—they are synthesized in the **hypothalamus** and merely stored/secreted by the posterior pituitary!',
          'Confusing **Schwann cells** (PNS myelination) with **oligodendrocytes** (CNS myelination).',
        ],
        misconception: 'Assuming **aldosterone** retains both sodium AND potassium—aldosterone triggers renal distal-tubule **`Na+` (and water) reabsorption IN EXCHANGE FOR `K+` and `H+` secretion** into urine!',
        dataRows: [
          ['Brainstem vs. Cerebellum', 'Medulla = HR, BP, breathing; Cerebellum = fine motor balance/gait', 'Damage to cerebellum causes **ataxia**, not paralysis'],
          ['Sympathetic vs. Parasympathetic', 'Sympathetic = `↑ HR, bronchodilation, mydriasis`; Parasymp = `↓ HR, ↑ GI`', 'Vagus nerve (`CN X`) carries ~75% of parasympathetic fibers'],
          ['Posterior Pituitary', 'Releases **ADH** (water retention) & **Oxytocin** (uterine/milk ejection)', 'ADH targets kidney collecting-duct aquaporin channels'],
          ['Adrenal Cortex (`Salt/Sugar`)', '**Aldosterone** (`↑ Na+, ↓ K+`, ↑ BP) & **Cortisol** (`↑ glucose`, anti-inflam)', 'Triggered by RAAS (`angiotensin II`) and `ACTH`, respectively'],
        ],
        retrieval: [
          'Which ions move into and out of a neuron during depolarization versus repolarization?',
          'Which pancreatic islet cells secrete **insulin** versus **glucagon**, and how does each hormone change blood glucose?',
        ],
        transfer: 'Remember **Aldosterone = "Salt-retaining hormone"**: wherever **`Na+` goes, water follows osmotically** (raising blood volume and BP), while **`K+` is excreted**!',
        check: {
          prompt: 'Damage to which brainstem structure immediately threatens life by disrupting involuntary respiratory rhythm and vasomotor blood-pressure centers?',
          choices: [
            'Medulla oblongata',
            'Occipital visual cortex',
            'Corpus callosum commissure',
            'Hippocampal memory gyrus',
          ],
          answerIndex: 0,
          rationale: 'The **medulla oblongata** houses the vital cardiac, vasomotor, and respiratory rhythmicity centers controlling involuntary heart rate, vessel tone, and breathing.',
        },
      },
      {
        heading: 'Cardiovascular, Hematology, Lymphatic/Immune & Respiratory Systems',
        content: 'Trace **blood flow through the heart** without skipping a valve: `Superior/Inferior Vena Cava & Coronary Sinus -> Right Atrium -> Tricuspid (Right AV) Valve -> Right Ventricle -> Pulmonic Semilunar Valve -> Pulmonary Trunk/Arteries (DEOXGENATED!) -> Lungs (Gas Exchange) -> Pulmonary Veins (OXYGENATED!) -> Left Atrium -> Mitral / Bicuspid (Left AV) Valve -> Left Ventricle (thickest myocardium!) -> Aortic Semilunar Valve -> Aorta -> Systemic Arteries -> Arterioles (primary resistance vessels!) -> Capillaries -> Venules -> Veins (valves + skeletal muscle pump)`. **Conduction pathway**: **`SA Node` (`pacemaker, 60–100 bpm`) -> `AV Node` (delay for atrial kick) -> `Bundle of His` -> `Left/Right Bundle Branches` -> `Purkinje Fibers`** (`ECG`: `P` = atrial depolarization, `QRS` = ventricular depolarization, `T` = ventricular repolarization). **`Cardiac Output = HR × Stroke Volume`**; **`Systole`** = ventricular contraction (`LUB S1` = AV valves close; `DUB S2` = semilunar valves close). **Blood**: plasma (`55%`: albumin maintains **oncotic pressure**, fibrinogen clots), **erythrocytes** (biconcave anucleate RBCs with iron-heme hemoglobin, `120-day` lifespan, stimulated by renal **erythropoietin `EPO`**), **leukocytes** (`Never Let Monkeys Eat Bananas`: neutrophils, lymphocytes `B/T`, monocytes, eosinophils, basophils), **platelets (thrombocytes)**. **Immunity**: **Innate** (skin, acid, phagocytes, NK cells, fever, complement) vs. **Adaptive** (**Humoral B-cell plasma antibodies `IgG/IgM/IgA/IgE`** vs. **Cell-mediated `CD8+` cytotoxic & `CD4+` helper T cells**; **Active** makes memory cells via infection/vaccine vs. **Passive** transfers ready-made maternal/immune-globulin antibodies). **Respiratory**: `Pharynx -> Larynx (epiglottis guards airway!) -> Trachea -> Bronchi -> Bronchioles -> Type I Alveoli` (**Type II pneumocytes secrete `surfactant`** to lower surface tension and prevent alveolar collapse!). **Diaphragm contraction** increases thoracic volume and drops intrathoracic pressure below atmospheric (**Boyle\'s Law**); **`CO2` / `H+` in CSF (`chemoreceptors`)** is the primary normal drive to breathe (`CO2 + H2O <-> H2CO3 <-> H+ + HCO3-`!).',
        keyTerms: ['Heart Valves: `Tricuspid -> Pulmonic -> (Lungs) -> Mitral/Bicuspid -> Aortic`', 'Pulmonary Arteries Carry Deoxygenated Blood; Pulmonary Veins Carry Oxygenated!', 'SA Node Pacemaker -> AV Node -> Bundle of His -> Purkinje (`CO = HR × SV`)', 'Type II Alveolar Surfactant + Boyle\'s Law Inspiration + `CO2/H+` Respiratory Drive'],
        examples: [
          'A resting patient with `HR = 75 bpm` and `Stroke Volume = 60 mL/beat` has **`Cardiac Output = 75 × 60 = 4,500 mL/min = 4.5 L/min`**.',
          'Premature neonates (`< 32 weeks`) develop Respiratory Distress Syndrome because immature **Type II alveolar cells** produce insufficient **pulmonary surfactant**, causing atelectasis.',
        ],
        nonExamples: [
          'Assuming *all* arteries carry oxygenated blood—**arteries carry blood AWAY from the heart**, so the **pulmonary arteries** (and fetal umbilical arteries) carry **deoxygenated** blood!',
          'Classifying **breastmilk `IgA`** or **rabies immune globulin (`RIG`)** as active immunity—receiving pre-formed antibodies with zero host memory-cell generation is **passive immunity** (`natural` vs. `artificial`)!',
        ],
        misconception: 'Thinking low arterial oxygen (`PO2`) is the main stimulus for breathing in healthy adults—central chemoreceptors in the medulla respond primarily to **rising arterial `PCO2` (drop in CSF pH)**!',
        dataRows: [
          ['Right vs. Left Heart', 'Right = low-pressure pulmonary pump (`Tricuspid`); Left = high-pressure systemic (`Mitral`)', '**Left ventricle** has 3x thicker myocardium to overcome systemic SVR'],
          ['Heart Sounds `S1` & `S2`', '`S1 ("lub")` = AV valves close (start systole); `S2 ("dub")` = semilunar close (diastole)', 'Valves NEVER make sound opening—only closing!'],
          ['Immunity Matrix (4 Types)', 'Natural Active (infection), Artificial Active (vaccine), Natural Passive (`IgG/IgA`), Artificial Passive (`IVIG`)', 'Only **Active** immunity builds long-lived memory B and T lymphocytes'],
          ['Ventilation Mechanics', 'Inspiration = active diaphragm contraction (`↑ volume, ↓ pressure`); Expiration = passive recoil', '`CO2` travels mostly (~70%) dissolved in plasma as **bicarbonate (`HCO3-`)**'],
        ],
        retrieval: [
          'Name the exact chamber and valve that oxygenated blood enters immediately upon returning from the pulmonary veins.',
          'Why does chronic kidney failure cause normocytic anemia (`low RBC count`)?',
        ],
        transfer: 'Remember **"Arteries = Away, Veins = Visit (return)"**, and **"Try Before You Buy"** (`Tricuspid` on the Right BEFORE `Bicuspid/Mitral` on the Left)!',
        check: {
          prompt: 'Oxygenated blood returning from the lungs via the pulmonary veins flows directly into which cardiac chamber?',
          choices: [
            'Left atrium',
            'Right atrium receiving systemic caval blood',
            'Right ventricle pumping into the pulmonary trunk',
            'Coronary sinus draining venous myocardium',
          ],
          answerIndex: 0,
          rationale: 'Four pulmonary veins return freshly oxygenated blood from the lungs directly into the **left atrium**, which then passes blood through the mitral (bicuspid) valve into the left ventricle.',
        },
      },
      {
        heading: 'Digestive, Renal/Urinary, Fluid-Electrolyte & Reproductive Systems',
        content: 'Follow **digestion & absorption**: **Mouth** (salivary **amylase** begins starch digestion) -> **Pharynx/Esophagus** (peristalsis, lower esophageal sphincter) -> **Stomach** (**parietal cells** secrete **`HCl`** & **`intrinsic factor`** for Vitamin `B12` absorption; **chief cells** secrete **`pepsinogen -> pepsin`** for proteins) -> **Small Intestine** (`duodenum -> jejunum -> ileum`, villi/microvilli = **primary site of chemical digestion AND nutrient absorption!**): **Liver** produces **bile** (stored/concentrated in **gallbladder**, released via `CCK` to **emulsify fats** mechanically—bile is NOT an enzyme!), while **exocrine pancreas** secretes **bicarbonate** (`secretin` neutralizes acid chyme) plus **`pancreatic amylase, trypsin/chymotrypsin, and lipase`**! **Large Intestine (Colon)** reabsorbs water/electrolytes and houses vitamin-K-producing flora (`hepatic portal vein` routes GI nutrient blood straight to the liver first!). **Renal Nephron**: `Afferent arteriole -> Glomerulus (filtration of water, glucose, ions, urea; retains cells & albumin!) -> Bowman\'s capsule -> Proximal Convoluted Tubule (PCT: reabsorbs 100% glucose/amino acids & ~65% Na+/water!) -> Loop of Henle (descending = water out; ascending = NaCl out, countercurrent multiplier) -> Distal Convoluted Tubule (DCT: PTH Ca2+ & Aldosterone Na+/K+ tuning) -> Collecting Duct (ADH water channels) -> Renal Pelvis -> Ureter -> Bladder -> Urethra`. **RAAS cascade**: low renal perfusion -> juxtaglomerular **`Renin`** -> `Angiotensin I` -> lung **`ACE`** -> **`Angiotensin II`** (potent vasoconstrictor + triggers **Aldosterone** & **ADH**!). **Reproductive**: **Testes** (`seminiferous tubules` = spermatogenesis via `FSH`; **Leydig interstitial cells** = **testosterone** via `LH`; matures in **epididymis**); **Ovaries** (`follicle` secretes **estrogen**, `LH surge` triggers Day-14 **ovulation**, **corpus luteum** secretes **progesterone** to maintain secretory **endometrium**; **fertilization occurs in the fallopian tube / oviduct**, implantation in uterus, **hCG** sustains corpus luteum!).',
        keyTerms: ['Small Intestine (Duodenum/Jejunum) = Primary Digestion & Absorption Site', 'Liver Makes Bile (Fat Emulsification) vs. Gallbladder Stores/Concentrates Bile', 'Nephron Path: `Glomerulus -> PCT (100% Glucose) -> Loop of Henle -> DCT -> Collecting Duct`', 'Fertilization in Fallopian Tube (`LH` Surge Ovulation; Progesterone Maintains Endometrium)'],
        examples: [
          'Why glucosuria appears in uncontrolled diabetes mellitus (`blood glucose > ~180 mg/dL`): filtered glucose saturates **proximal convoluted tubule (PCT)** `Na+-glucose` cotransporters (`transport maximum`)!',
          'After gastrectomy removing **parietal cells**, loss of **intrinsic factor** prevents ileal Vitamin `B12` absorption, causing **pernicious anemia**.',
        ],
        nonExamples: [
          'Saying the **gallbladder synthesizes bile** or that bile chemically hydrolyzes triglycerides—the **liver** synthesizes bile, the gallbladder *stores* it, and **pancreatic lipase** hydrolyzes fats after bile emulsifies droplets!',
          'Stating fertilization normally occurs inside the uterine cavity—fertilization occurs in the **ampulla of the fallopian (uterine) tube**, and the blastocyst implants in the endometrium ~6–7 days later!',
        ],
        misconception: 'Confusing **filtration** (`blood -> filtrate` at the glomerulus) with **reabsorption** (`filtrate -> peritubular blood`, reclaiming `99%` of water and `100%` of glucose in the PCT) and **secretion** (`blood -> filtrate`, clearing `H+, K+, creatinine, drugs`).',
        dataRows: [
          ['Gastric Cell Roles', 'Parietal = `HCl + Intrinsic Factor`; Chief = `Pepsinogen`; G-cells = `Gastrin`', 'Pepsin digests proteins best at acidic gastric `pH ~1.5–2.0`'],
          ['Bile vs. Pancreatic Lipase', 'Bile = physical fat emulsification; Lipase = enzymatic ester cleavage', 'Cholecystokinin (`CCK`) contracts gallbladder when fats enter duodenum'],
          ['Nephron Segment Jobs', 'Glomerulus = filter; PCT = bulk & 100% glucose reabsorption; CD = ADH water', 'Healthy urine contains **zero** glucose, RBCs, or large plasma proteins'],
          ['Ovarian Cycle Hormones', '`FSH` grows follicle (`estrogen`); `LH surge` ovulates; Corpus luteum = `progesterone`', 'Drop in progesterone/estrogen triggers menstrual shedding if unfertilized'],
        ],
        retrieval: [
          'Trace a drop of filtrate from Bowman\'s capsule to the ureter, naming each nephron segment in order.',
          'Distinguish the roles of the **liver**, **gallbladder**, and **exocrine pancreas** in lipid digestion.',
        ],
        transfer: 'Spot the HESI A2 GI classic: **Liver = produces bile + detoxifies ammonia to urea + makes albumin/clotting factors**; **Gallbladder = stores & concentrates bile**!',
        check: {
          prompt: 'Which nephron segment normally reabsorbs 100% of filtered glucose and amino acids back into peritubular capillary blood?',
          choices: [
            'Proximal convoluted tubule',
            'Glomerular capillary filtration tuft',
            'Ascending limb of Henle',
            'Prostatic urethral lumen',
          ],
          answerIndex: 0,
          rationale: 'The **proximal convoluted tubule (PCT)** uses sodium-coupled secondary active transport to reabsorb 100% of filtered glucose and amino acids along with ~65% of water and NaCl.',
        },
      },
    ],
  },
  {
    unit: 5,
    summary: 'Master HESI A2 Biology & Chemistry Foundations (20% of pilot) across water polarity, macromolecules, cell organelles/tonicity, ATP respiration, Mendelian genetics, atomic bonding/stoichiometry, and molarity/pH/buffers.',
    objective: 'Connect molecular structure, cellular energetics, genetic inheritance, chemical stoichiometry, and acid-base/tonicity chemistry to physiological processes.',
    sections: [
      {
        heading: 'Water Polarity, Macromolecules, Cell Organelles & Membrane Transport',
        content: 'Water\'s bent **polar covalent** geometry (`O` partial negative, `H` partial positive) enables intermolecular **hydrogen bonding**, producing **cohesion** (surface tension), **adhesion** (capillary action), **high specific heat** (thermal homeostasis), **high heat of vaporization** (evaporative sweat cooling), **lower density of ice**, and **universal polar/ionic solvency**! Master the four **biological macromolecules** (built by **dehydration synthesis / condensation** removing `H2O`, broken by **hydrolysis** adding `H2O`): **Carbohydrates** (`monosaccharides` like `glucose C6H12O6` -> glycogen in liver/muscle, cellulose in plant walls; quick ATP fuel), **Lipids** (hydrophobic `C-H` chains: triglycerides = `1 glycerol + 3 fatty acids` [`saturated` = single bonds, solid vs. `unsaturated` = `C=C` kinks, liquid], **phospholipids** = amphipathic bilayer with hydrophilic phosphate heads + hydrophobic tails, **steroids** = 4-ring cholesterol/cortisol/estrogen), **Proteins** (`amino acids` joined by **peptide bonds**; `primary -> secondary -> tertiary -> quaternary` 3D folding determines **enzyme active-site specificity**—extreme pH/fever **denatures** shape!), and **Nucleic Acids** (`nucleotides` = sugar + phosphate + base: `DNA` double-stranded deoxyribose `A-T, G-C` vs. `RNA` single-stranded ribose `A-U, G-C`). **Organelles**: **Nucleus** (chromatin), **Ribosomes** (`70S` prokaryotic / `80S` eukaryotic protein synthesis), **Rough ER** (membrane/secreted proteins) vs. **Smooth ER** (lipids, steroid synthesis, liver **detoxification**, `Ca2+` storage), **Golgi Apparatus** (modifies, sorts, packages vesicles), **Lysosomes** (acidic hydrolytic digestion/autophagy), **Mitochondria** (cristae aerobic **ATP**), **Chloroplasts** (plant photosynthesis). **Membrane Transport**: **Passive** (`down gradient, 0 ATP`: simple diffusion of `O2/CO2/lipids`, facilitated channel/carrier diffusion of `glucose/ions`, **osmosis** = water moves **toward higher solute hypertonic side**!) vs. **Active** (`against gradient, uses ATP`: `Na+/K+` pump, endocytosis/exocytosis). Clinical **Tonicity**: RBCs in **isotonic `0.9% NaCl`** stay normal; in **hypotonic (`0.45% NaCl` / pure water)** water rushes IN -> **swelling / hemolysis (`lysis`)**; in **hypertonic (`3% NaCl`)** water rushes OUT -> **shriveling (`crenation`)**!',
        keyTerms: ['Hydrogen Bonding -> High Specific Heat, Cohesion & Sweat Cooling', 'Dehydration Synthesis (Builds Polymers, `-H2O`) vs. Hydrolysis (Breaks, `+H2O`)', 'Rough ER (Secreted Proteins) -> Golgi (Sort/Ship) vs. Smooth ER (Lipids/Detox)', 'RBC Tonicity: Hypotonic -> Swell/Hemolysis; Hypertonic -> Shrivel/Crenation'],
        examples: [
          'Infusing sterile **pure water** (`0%` solute, severely hypotonic!) intravenously drives osmotic water entry into RBCs, causing fatal intravascular **hemolysis**—which is why IV fluids use isotonic `0.9% NaCl` or `D5W`!',
          'High fever (`41.5°C`) disrupts weak hydrogen/ionic bonds holding an **enzyme\'s tertiary active site**, causing **denaturation** without breaking covalent peptide backbones.',
        ],
        nonExamples: [
          'Saying **prokaryotes (bacteria)** have mitochondria or membrane-bound nuclei—prokaryotes have **circular nucleoid DNA, plasma membrane, cell wall, and ribosomes**, with ZERO membrane-bound organelles!',
          'Claiming osmosis moves *solute* molecules—**osmosis is strictly the diffusion of WATER** across a selectively permeable membrane from lower solute (higher free water) to higher solute concentration!',
        ],
        misconception: 'Reversing **hypotonic** and **hypertonic** cell volume changes—remember **"HYPO = Hippo"** (cells in a **hypotonic** bath swell up fat like a hippo and burst; cells in a **hypertonic** bath lose water and crenate!).',
        dataRows: [
          ['Macromolecule Monomers', 'Carbs = monosaccharides; Proteins = amino acids; Nucleic = nucleotides', 'Lipids (`glycerol + fatty acids`) are NOT true repeating polymers'],
          ['Rough ER -> Golgi -> Secretion', 'Ribosome on Rough ER -> transport vesicle -> Golgi -> plasma exocytosis', 'Insulin and antibodies follow this exact secretory pathway!'],
          ['Passive vs. Active Transport', 'Passive = high -> low (`0 ATP`); Active = low -> high (`requires ATP`)', 'Facilitated diffusion (`GLUT` carriers) is STILL passive (`0 ATP`)!'],
          ['Osmotic Tonicity (`0.9% NaCl`)', 'Isotonic = no net shift; Hypotonic = cell swells; Hypertonic = crenation', 'Water ALWAYS chases the higher osmolarity ("salt sucks")!'],
        ],
        retrieval: [
          'What happens to human erythrocytes placed into a `3.0% NaCl` hypertonic saline solution versus distilled water?',
          'Which organelle synthesizes steroid hormones and detoxifies lipid-soluble drugs inside hepatocytes?',
        ],
        transfer: 'Two unforgettable HESI A2 hooks: **"Salt sucks"** (water moves toward higher solute concentration) and **"HYPO = Hippo"** (hypotonic swells the cell)!',
        check: {
          prompt: 'What happens to red blood cells suspended inside a strongly hypertonic 3% sodium chloride solution?',
          choices: [
            'Crenation as water exits osmotically',
            'Hemolysis as water rushes inward',
            'Mitotic division doubling cell volume',
            'Unchanged biconcave equilibrium volume',
          ],
          answerIndex: 0,
          rationale: 'In a hypertonic extracellular bath (`3% NaCl` > intracellular `0.9%`), water diffuses out of red blood cells by osmosis toward the higher solute concentration, causing cell shrinkage (**crenation**).',
        },
      },
      {
        heading: 'Cellular Respiration, Cell Division (Mitosis vs. Meiosis), Gene Expression & Genetics',
        content: 'Trace **aerobic cellular respiration** (`C6H12O6 + 6 O2 -> 6 CO2 + 6 H2O + ~30–38 ATP`): (1) **Glycolysis** (`cytosol`, anaerobic, `1 glucose -> 2 pyruvate + 2 net ATP + 2 NADH`); (2) **Pyruvate Oxidation & Citric Acid / Krebs Cycle** (`mitochondrial matrix`, `2 ATP + 6 NADH + 2 FADH2 + CO2`); (3) **Electron Transport Chain & Chemiosmosis / Oxidative Phosphorylation** (`inner mitochondrial membrane / cristae`, **`~26–34 ATP`**—**`O2` is the final electron acceptor**, forming `H2O`!). Without `O2`, human muscle runs **lactic acid fermentation** to regenerate `NAD+` so glycolysis keeps yielding `2 ATP`. Compare **Mitosis** (`somatic growth/repair`: `1` division `PMAT` -> **`2` genetically identical diploid `2n = 46` daughter cells**) vs. **Meiosis** (`gametogenesis`: `2` divisions `Meiosis I & II`, **crossing over in Prophase I** + independent assortment in Metaphase I -> **`4` genetically unique haploid `n = 23` gametes**!). **Central Dogma**: **Replication** (`DNA -> DNA`, semiconservative via DNA polymerase in S phase) -> **Transcription** (`DNA template -> mRNA` in nucleus via RNA polymerase; `A->U, T->A, C->G, G->C`; introns spliced out, exons kept!) -> **Translation** (`mRNA codons` read in triplets at **ribosome** matched by **`tRNA` anticodons** carrying amino acids; `AUG` = Methionine start!). **Mendelian & Non-Mendelian Genetics**: `genotype` (`Aa`) vs. `phenotype` (trait); `Aa × Aa -> 1 AA : 2 Aa : 1 aa` (`3:1` dominant phenotype); **Incomplete Dominance** (`red × white = pink` blended heterozygote) vs. **Codominance** (**`AB` blood type** expresses *both* `IA` and `IB` antigens fully; `ii = Type O` universal RBC donor, `AB+` = universal RBC recipient!) and **X-linked recessive** (`hemophilia, color blindness`: sons inherit X strictly from mother!).',
        keyTerms: ['Respiration Stages: Glycolysis (Cytosol, 2 ATP) -> Krebs (Matrix, 2 ATP) -> ETC (Cristae, ~28–34 ATP + `O2`)', 'Mitosis (`2` Identical Diploid `2n=46`) vs. Meiosis (`4` Unique Haploid `n=23`, Prophase I Crossing Over)', 'Transcription (`DNA -> mRNA`, `T` pairs with `A`, `A` pairs with `U`) -> Translation (Ribosome `tRNA`)', 'Punnett Ratios (`Aa × Aa = 3:1`), Codominance (`AB` Blood) & X-Linked Recessive'],
        examples: [
          'Transcribing DNA template `3\'-TAC GGA CTT-5\'` into mRNA yields **`5\'-AUG CCU GAA-3\'`** (swap `T->A, A->U, C->G, G->C`—if any option contains `T` in RNA, cross it out immediately!).',
          'Crossing a heterozygous `Type A (IAi)` parent with a heterozygous `Type B (IBi)` parent yields **`25% AB, 25% Type A, 25% Type B, and 25% Type O (ii)`**!',
        ],
        nonExamples: [
          'Saying **Glycolysis** requires oxygen or occurs inside mitochondria—glycolysis occurs in the **cytosol** in *all* prokaryotes and eukaryotes, with or without oxygen!',
          'Expecting an affected father (`XhY`) to pass X-linked hemophilia to his **son**—fathers always give their **Y chromosome** to sons (and their `Xh` to 100% of daughters)!',
        ],
        misconception: 'Confusing **sister chromatid separation** (`Anaphase` of Mitosis and `Anaphase II` of Meiosis) with **homologous chromosome separation** (`Anaphase I` of Meiosis I, which reduces ploidy `2n -> n`!).',
        dataRows: [
          ['Glycolysis vs. ETC', 'Glycolysis = Cytosol (`2 net ATP`); ETC = Inner Mito Membrane (`~28–34 ATP`)', '`O2` accepts low-energy electrons at the end of ETC to form `H2O`'],
          ['Mitosis vs. Meiosis', 'Mitosis = 1 div -> `2 × 2n (46)`; Meiosis = 2 divs -> `4 × n (23)`', 'Crossing over of non-sister chromatids happens ONLY in **Prophase I**'],
          ['DNA vs. RNA', 'DNA: deoxyribose, double helix, `A-T`; RNA: ribose, single strand, `A-U`', 'Chargaff rule in dsDNA: `%A = %T` and `%G = %C` (`A+G = 50%`)'],
          ['Inheritance Patterns', 'Complete (`3:1`), Incomplete (blend), Codominance (`IAIB` both expressed)', 'Carrier mother (`XHXh`) × unaffected father (`XHY`) -> `50%` of sons affected'],
        ],
        retrieval: [
          'Which stage of aerobic cellular respiration generates the largest ATP yield, where in the cell does it occur, and what molecule serves as the final electron acceptor?',
          'If two cystic fibrosis carriers (`Cc × Cc`) have a child, what is the probability the child is an unaffected carrier (`Cc`) versus affected (`cc`)?',
        ],
        transfer: 'On mRNA transcription items, check two things first: **(1) zero `T`s allowed in RNA (`use U`)**, and **(2) antiparallel direction (`3\'->5\'` template makes `5\'->3\'` mRNA)**!',
        check: {
          prompt: 'During which meiotic phase do homologous chromosomes pair as tetrads and exchange genetic segments via crossing over?',
          choices: [
            'Prophase I',
            'Telophase II cytokinesis',
            'Somatic G1 interphase',
            'Mitotic anaphase centromere split',
          ],
          answerIndex: 0,
          rationale: 'Synapsis of homologous chromosomes into tetrads and genetic recombination (**crossing over**) occur uniquely during **Prophase I** of meiosis.',
        },
      },
      {
        heading: 'Atomic Structure, Periodic Trends, Chemical Bonding, Reactions & Kinetics',
        content: 'Master subatomic accounting: **Atomic Number (`Z`) = Protons** (uniquely defines the element!), **Mass Number (`A`) = Protons + Neutrons** (`Neutrons = A - Z`), and in a neutral atom **`Electrons = Protons`** (**Cations `+`** *lost* electrons, e.g., `Ca2+` has `20 p+` and `18 e-`; **Anions `-`** *gained* electrons, e.g., `Cl-` has `17 p+` and `18 e-`!). **Isotopes** (`C-12` vs. `C-14`, `I-127` vs. `I-131`) share the **same proton number** (`same element`) with **different neutron counts**! **Periodic Table**: horizontal **Periods** = electron shells; vertical **Groups** = **valence electrons** (`Group 1` alkali `+1`, `Group 2` alkaline earth `+2`, `Group 17` halogens `-1`, `Group 18` noble gases full octet inert); **Electronegativity & Ionization Energy increase UP and RIGHT toward Fluorine (`F`)**, while **Atomic Radius increases DOWN and LEFT toward Francium**! **Chemical Bonds**: **Ionic** (electron *transfer* metal + nonmetal, e.g., `Na+Cl-`), **Nonpolar Covalent** (*equal* electron sharing, e.g., `O2, CH4`), **Polar Covalent** (*unequal* sharing due to electronegativity difference, e.g., `H2O, HCl`), and weak intermolecular **Hydrogen Bonds** (`H` bonded to `F, O, or N` attracted to lone pair on neighboring `F, O, N`!). Classify reactions (**Synthesis** `A + B -> AB`, **Decomposition** `AB -> A + B`, **Single Replacement** `A + BC -> AC + B`, **Double Replacement / Neutralization** `AB + CD -> AD + CB`, **Combustion** `CxHy + O2 -> CO2 + H2O`) and balance equations using **coefficients only** (Conservation of Mass!). Convert `grams <-> moles <-> particles` using **Molar Mass (`g/mol`)** and **Avogadro\'s number (`6.022 × 10^23`)**. **Reaction rates** increase with temperature, reactant concentration, surface area, and **catalysts / enzymes** (**which lower Activation Energy `Ea` without changing `ΔH` or equilibrium, and are NOT consumed!**).',
        keyTerms: ['`Protons = Z`; `Neutrons = Mass (A) - Z`; Isotopes Differ ONLY in Neutrons', 'Electronegativity Increases Up & Right (`F > O > N > Cl`); Radius Opposite', 'Ionic (Transfer) vs. Polar Covalent (Unequal Share) vs. H-Bond (`F, O, N` Intermolecular)', 'Catalysts / Enzymes Lower Activation Energy (`Ea`) Without Shifting Equilibrium'],
        examples: [
          'How many protons, neutrons, and electrons are in **`24Mg2+`** (`atomic number Z = 12`, `mass number A = 24`)? **`12` protons**, `24 - 12 = `**`12` neutrons**, and `12 - 2 = `**`10` electrons** (`+2` charge means *lost* 2 negative electrons!).',
          'Converting `36.0 g` of glucose (`molar mass = 180 g/mol`) to moles: `36.0 g ÷ 180 g/mol = 0.20 mol`.',
        ],
        nonExamples: [
          'Adding 2 electrons to `Mg2+` to get `14` electrons—electrons carry a `-1` charge, so a `+2` cation **lost** `2` electrons (`12 - 2 = 10`)!',
          'Changing subscripts (`H2O -> H2O2`) when balancing `H2 + O2 -> H2O`—only adjust front **coefficients** (`2 H2 + O2 -> 2 H2O`)!',
        ],
        misconception: 'Calling the covalent `O-H` bond *inside* a single water molecule a "hydrogen bond"—intramolecular `O-H` is **polar covalent**, whereas the attraction *between* two separate water molecules is a **hydrogen bond**!',
        dataRows: [
          ['Subatomic Particles', 'Proton (`+1, 1 amu`), Neutron (`0, 1 amu`) in nucleus; Electron (`-1, ~0 amu`)', 'Changing protons = new element; neutrons = isotope; electrons = ion'],
          ['Bonding Continuum', 'Ionic (`NaCl`) > Polar Covalent (`H2O`) > Nonpolar (`O2`) >> H-bond (intermolecular)', 'Hydrogen bonds require `H` covalently attached to **`F, O, or N`**'],
          ['Stoichiometry Bridge', '`grams ÷ Molar Mass = moles`; `moles × mole ratio = product moles`', 'At STP (`0°C, 1 atm`), `1 mole` of ideal gas occupies **`22.4 L`**'],
          ['Kinetics & Equilibrium', '`↑ Temp / ↑ Conc / Catalyst -> ↑ Rate`; Le Chatelier opposes stress', 'Adding a catalyst speeds forward AND reverse rates equally!'],
        ],
        retrieval: [
          'Determine the exact proton, neutron, and electron counts in an **`131I-` iodide anion** (`atomic number 53`).',
          'How does adding an enzyme catalyst affect a reaction\'s activation energy (`Ea`) versus its overall enthalpy change (`ΔH`)?',
        ],
        transfer: 'Remember **"F-O-N"** (*Chemistry is FON!*): intermolecular **hydrogen bonding** occurs whenever hydrogen is directly bonded to **Fluorine, Oxygen, or Nitrogen**!',
        check: {
          prompt: 'A calcium cation has atomic number 20, mass number 40, and a +2 ionic charge. How many electrons surround its nucleus?',
          choices: [
            '18 electrons',
            '20 electrons matching a neutral atom',
            '22 electrons adding two negative charges',
            '40 electrons equaling the mass number',
          ],
          answerIndex: 0,
          rationale: 'A neutral calcium atom (`Z = 20`) has 20 protons and 20 electrons; forming a `Ca2+` cation requires **losing 2 electrons**, leaving `20 - 2 = 18` electrons.',
        },
      },
      {
        heading: 'Solutions, Molarity/Dilutions, Acids, Bases, pH, Buffers, Redox & Nuclear Decay',
        content: 'Master clinical solution chemistry: a **solution** dissolves a **solute** uniformly inside a **solvent** (`"like dissolves like"`: polar water dissolves ionic electrolytes & polar glucose, while nonpolar lipids dissolve in nonpolar solvents; **solid solubility increases with temperature**, whereas **dissolved gas (`O2, CO2`) solubility DECREASES at higher temperatures and lower pressures**!). Compute **Molarity `M = moles of solute ÷ Liters of solution`**, **Percent w/v = `(grams solute / 100 mL solution) × 100%`** (`0.9% NaCl = 0.9 g / 100 mL = 9 g/L`), and **Dilutions `M1V1 = M2V2`** (`or C1V1 = C2V2`). **Acids & Bases**: **Brønsted-Lowry Acids donate `H+` protons** (`HCl, H2CO3`) while **Bases accept `H+`** (`NH3, HCO3-, OH-`). **`pH = -log10[H+]`** and **`pH + pOH = 14`** at `25°C` (`pH < 7` acidic, `7` neutral, `> 7` basic): **every `1`-unit drop in pH means a `10-fold` increase in `[H+]`** (`pH 4` is **`100x` more acidic** than `pH 6`, and **`1,000x`** more acidic than `pH 7`!). Human **arterial blood pH stays tightly buffered at `7.35–7.45`** (`< 7.35` = **acidosis**, `> 7.45` = **alkalosis**) via the **`H2CO3 / HCO3-` carbonic acid–bicarbonate buffer** (a weak acid + its conjugate base resisting pH swings!). **Redox (`OIL RIG`)**: **Oxidation Is Loss** of electrons (oxidation state increases; reducing agent), **Reduction Is Gain** of electrons (oxidation state decreases; oxidizing agent). **Nuclear Decay & Half-Life**: **Alpha (`4/2 He`)** (heavy, stopped by paper/skin; `-2 Z, -4 A`), **Beta (`0/-1 e-`)** (neutron -> proton + electron; `+1 Z, 0 A`, stopped by foil/plastic), and **Gamma (`0/0 γ`)** (high-energy photon, **most penetrating**—requires lead/concrete; `0` mass/charge change!). After `n` half-lives, **`Remaining = Initial × (1/2)^n`**!',
        keyTerms: ['`M = mol / L` & Dilution `M1V1 = M2V2` (`Convert mL -> L` for Molarity!)', 'Logarithmic pH Scale: Each `1` Unit = `10x` `[H+]` (`Blood pH = 7.35–7.45`)', 'Bicarbonate Buffer (`H2CO3 <-> H+ + HCO3-`) Resists pH Shifts', 'OIL RIG Redox & Nuclear Penetration (`Alpha < Beta < Gamma`; `N = N0(1/2)^n`)'],
        examples: [
          'Preparing `500 mL` of `0.20 M` NaCl from a `2.0 M` stock bottle: `M1V1 = M2V2 -> (2.0 M)(V1) = (0.20 M)(500 mL) -> V1 = 50 mL` stock + `450 mL` sterile water.',
          'Technetium-99m (`half-life = 6 hours`): if `64 mCi` is calibrated at `0600`, after `18 hours` (`2400`, `n = 18 / 6 = 3` half-lives), `64 × (1/2)^3 = 8 mCi` remains!',
        ],
        nonExamples: [
          'Saying a solution of `pH 3` has *"twice"* the `[H+]` of `pH 6`—the pH scale is base-10 logarithmic, so `10^(6 - 3) = 10^3 = 1,000 times` more `[H+]`!',
          'Plugging `250 mL` directly into `M = moles / L` without converting `250 mL = 0.250 L`!',
        ],
        misconception: 'Thinking a **buffer** locks solution pH strictly at `7.0`—a buffer (`weak acid + conjugate base`) resists pH changes around *its own pKa* (for example, human blood is buffered slightly alkaline at **`7.35–7.45`**)!',
        dataRows: [
          ['Molarity & `% (w/v)`', '`M = mol / L`; `0.9% NaCl = 0.9 g per 100 mL = 9 g/L`', 'Convert `mL -> L` (`÷ 1,000`) whenever solving `mol = M × L`!'],
          ['pH & Blood Acid-Base', '`pH = -log[H+]`; normal arterial blood `pH = 7.35–7.45`', '`ΔpH = 2` units equals a **`100-fold`** (`10^2`) change in `[H+]`'],
          ['Redox (`OIL RIG`)', 'Oxidation = loses `e-` (`Zn -> Zn2+ + 2e-`); Reduction = gains `e-`', 'The species oxidized acts as the **reducing agent**'],
          ['Radioactive Decay', 'Alpha (`-4 A, -2 Z`, paper), Beta (`0 A, +1 Z`, Al), Gamma (`0,0`, lead)', '`n = elapsed time / t1/2`; halve the sample `n` times!'],
        ],
        retrieval: [
          'How many times greater is the hydrogen ion concentration `[H+]` of gastric juice at `pH 2` compared with urine at `pH 6`?',
          'Compare the mass, charge, and shielding required for **alpha**, **beta**, and **gamma** radiation.',
        ],
        transfer: 'Count half-lives on your fingers instead of guessing formulas: `0 -> 100%`, `1 -> 50%`, `2 -> 25%`, `3 -> 12.5%`, `4 -> 6.25%`!',
        check: {
          prompt: 'How does the hydrogen-ion concentration of a solution at pH 3 compare with a solution at pH 6?',
          choices: [
            '1,000 times higher [H+]',
            '3 times higher [H+] on a linear scale',
            '30 times higher [H+] multiplying by ten',
            '1,000 times lower [H+] with excess hydroxide',
          ],
          answerIndex: 0,
          rationale: 'Because `pH = -log10[H+]`, each 1-unit decrease in pH represents a 10-fold increase in `[H+]`; moving from pH 6 down to pH 3 (`3` units) increases `[H+]` by `10^3 = 1,000` times.',
        },
      },
    ],
  },
];

function buildHesiA2Diagrams(chapters) {
  const specs = [
    {
      id: 'hesi-a2-diag-01',
      chapterIdx: 0,
      sectionIdx: 2,
      title: 'HESI A2 Clinical Conversion & Safe Dosage Ladder',
      caption: 'Household-to-metric volume bridges, metric 1,000x steps, and the Desired-over-Have verification workflow.',
      altText: 'Diagram showing 1 tsp = 5 mL, 1 tbsp = 15 mL, 1 oz = 30 mL, 1 cup = 240 mL, kg = lb / 2.2, and D/H x V dosage calculation.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 220" role="img" aria-label="HESI A2 Clinical Conversion and Safe Dosage Ladder"><rect width="680" height="220" rx="14" fill="#f8fafc" stroke="#cbd5e1"/><rect x="20" y="24" width="200" height="172" rx="10" fill="#eef2ff" stroke="#6366f1"/><text x="34" y="50" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e1b4b">1. Household Bridges</text><text x="34" y="76" font-family="sans-serif" font-size="12" fill="#334155">1 tsp = 5 mL | 1 tbsp = 15 mL</text><text x="34" y="100" font-family="sans-serif" font-size="12" fill="#334155">1 fl oz = 30 mL | 1 cup = 240 mL</text><text x="34" y="124" font-family="sans-serif" font-size="12" fill="#334155">1 kg = 2.2 lb (lb ÷ 2.2 = kg)</text><text x="34" y="148" font-family="sans-serif" font-size="12" fill="#334155">1 in = 2.54 cm | 37°C = 98.6°F</text><rect x="240" y="24" width="200" height="172" rx="10" fill="#ecfdf5" stroke="#10b981"/><text x="254" y="50" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">2. Metric 1,000x Steps</text><text x="254" y="78" font-family="sans-serif" font-size="12" fill="#334155">1 kg = 1,000 g</text><text x="254" y="104" font-family="sans-serif" font-size="12" fill="#334155">1 g = 1,000 mg</text><text x="254" y="130" font-family="sans-serif" font-size="12" fill="#334155">1 mg = 1,000 mcg</text><text x="254" y="156" font-family="sans-serif" font-size="12" fill="#334155">Leading 0.5 mg | No 5.0 mg</text><rect x="460" y="24" width="200" height="172" rx="10" fill="#fffbeb" stroke="#f59e0b"/><text x="474" y="50" font-family="sans-serif" font-size="13" font-weight="bold" fill="#78350f">3. Safe Rate Formulas</text><text x="474" y="78" font-family="sans-serif" font-size="12" fill="#334155">Dose = (D ÷ H) × Vehicle</text><text x="474" y="104" font-family="sans-serif" font-size="12" fill="#334155">Pump mL/hr = mL ÷ hours</text><text x="474" y="130" font-family="sans-serif" font-size="12" fill="#334155">Drip = (mL × gtt/mL) ÷ min</text><text x="474" y="156" font-family="sans-serif" font-size="12" fill="#334155">Military: 0000–2359 (+1200 PM)</text></svg>',
      textEquivalent: [
        'Household-to-metric anchors: 1 tsp = 5 mL, 1 tbsp = 15 mL, 1 fl oz = 30 mL, 1 cup = 240 mL, kg = lb divided by 2.2, and 1 inch = 2.54 cm.',
        'Metric mass and volume ladders step by 1,000: kg to g to mg to mcg, and L to mL; always write leading zeros (0.5 mg) and omit trailing zeros (5 mg).',
        'Align Desired and Have units before applying (D / H) x Vehicle; divide by hours for mL/hr pumps and by minutes for whole-number gtt/min gravity drips.',
      ],
    },
    {
      id: 'hesi-a2-diag-02',
      chapterIdx: 1,
      sectionIdx: 0,
      title: 'Health-Science Passage Evidence & Inference Filter',
      caption: 'Separating umbrella main ideas, verifiable facts, and strict evidence-bound inferences from common HESI A2 reading traps.',
      altText: 'Flowchart filtering passage evidence into Umbrella Main Idea, Verifiable Fact vs. Opinion, and Strict Evidence-Bound Inference.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 200" role="img" aria-label="Health-Science Passage Evidence Filter"><rect width="680" height="200" rx="14" fill="#f8fafc" stroke="#cbd5e1"/><rect x="20" y="25" width="195" height="150" rx="10" fill="#e0f2fe" stroke="#0284c7"/><text x="34" y="52" font-family="sans-serif" font-size="13" font-weight="bold" fill="#0c4a6e">Umbrella Main Idea</text><text x="34" y="78" font-family="sans-serif" font-size="12" fill="#334155">Covers ALL paragraphs</text><text x="34" y="102" font-family="sans-serif" font-size="12" fill="#334155">Reject 1-paragraph details</text><text x="34" y="126" font-family="sans-serif" font-size="12" fill="#334155">Reject sweeping absolutes</text><rect x="242" y="25" width="195" height="150" rx="10" fill="#fae8ff" stroke="#a21caf"/><text x="256" y="52" font-family="sans-serif" font-size="13" font-weight="bold" fill="#701a75">Fact vs. Opinion</text><text x="256" y="78" font-family="sans-serif" font-size="12" fill="#334155">Fact: empirically verifiable</text><text x="256" y="102" font-family="sans-serif" font-size="12" fill="#334155">Opinion: value adjectives</text><text x="256" y="126" font-family="sans-serif" font-size="12" fill="#334155">(best, unfair, should)</text><rect x="464" y="25" width="196" height="150" rx="10" fill="#dcfce7" stroke="#16a34a"/><text x="478" y="52" font-family="sans-serif" font-size="13" font-weight="bold" fill="#14532d">Strict Inference</text><text x="478" y="78" font-family="sans-serif" font-size="12" fill="#334155">Premise A + Premise B</text><text x="478" y="102" font-family="sans-serif" font-size="12" fill="#334155">Must logically follow</text><text x="478" y="126" font-family="sans-serif" font-size="12" fill="#334155">Tone: Objective / Cautious</text></svg>',
      textEquivalent: [
        'Umbrella Main Idea test: select the central claim covering all paragraphs while rejecting narrow single-paragraph facts and extreme universal claims.',
        'Fact vs. Opinion check: facts can be objectively measured or verified; opinions contain value judgments like best, noblest, unfair, or ought to.',
        'Inference & Tone check: combine explicit premises without outside speculation, and distinguish serious clinical topics from objective author tone.',
      ],
    },
    {
      id: 'hesi-a2-diag-03',
      chapterIdx: 2,
      sectionIdx: 1,
      title: 'Medical Word Deconstruction & Clinical Syntax Check',
      caption: 'Decoding Suffix -> Prefix -> Root alongside pronoun-case, modifier-placement, and clause-boundary rules.',
      altText: 'Diagram showing Suffix-Prefix-Root medical word decoding alongside pronoun case and dangling-modifier checks.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 200" role="img" aria-label="Medical Word Deconstruction and Clinical Syntax Check"><rect width="680" height="200" rx="14" fill="#f8fafc" stroke="#cbd5e1"/><rect x="20" y="25" width="305" height="150" rx="10" fill="#eef2ff" stroke="#4f46e5"/><text x="36" y="52" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e1b4b">Decode End-to-Start (Suffix -&gt; Prefix -&gt; Root)</text><text x="36" y="80" font-family="sans-serif" font-size="12" fill="#334155">-ectomy (remove) | -ostomy (opening) | -otomy (cut)</text><text x="36" y="104" font-family="sans-serif" font-size="12" fill="#334155">dysphagia (swallow) vs. dysphasia (speech)</text><text x="36" y="128" font-family="sans-serif" font-size="12" fill="#334155">nephr/o (kidney) | hepat/o (liver) | oste/o (bone)</text><rect x="355" y="25" width="305" height="150" rx="10" fill="#fffbeb" stroke="#d97706"/><text x="371" y="52" font-family="sans-serif" font-size="13" font-weight="bold" fill="#78350f">High-Yield HESI Grammar Guardrails</text><text x="371" y="80" font-family="sans-serif" font-size="12" fill="#334155">Preposition + Object: between you and me</text><text x="371" y="104" font-family="sans-serif" font-size="12" fill="#334155">Lie/Lay/Lain (recline) vs. Lay/Laid (place object)</text><text x="371" y="128" font-family="sans-serif" font-size="12" fill="#334155">Opening -ing phrase -&gt; Doer noun right after comma!</text></svg>',
      textEquivalent: [
        'Read medical terms from suffix back to prefix and root: -ectomy means surgical removal, -ostomy means new opening, and -otomy means incision.',
        'Distinguish high-risk clinical look-alikes: dysphagia (swallowing) vs. dysphasia (speech), and discrete (separate) vs. discreet (private).',
        'Enforce clinical syntax: objective pronouns follow prepositions (between you and me), lie means recline while lay takes an object, and opening modifiers precede their true doer.',
      ],
    },
    {
      id: 'hesi-a2-diag-04',
      chapterIdx: 3,
      sectionIdx: 2,
      title: 'Cardiopulmonary Blood Flow & Nephron Filtration Circuit',
      caption: 'Sequential chamber-and-valve pathway through the heart/lungs paired with tubular reabsorption along the nephron.',
      altText: 'Diagram tracing Vena Cava -> RA -> Tricuspid -> RV -> Pulmonic -> Lungs -> LA -> Mitral -> LV -> Aorta and Nephron Glomerulus -> PCT -> Loop -> DCT -> CD.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 210" role="img" aria-label="Cardiopulmonary Blood Flow and Nephron Circuit"><rect width="680" height="210" rx="14" fill="#f8fafc" stroke="#cbd5e1"/><rect x="20" y="22" width="640" height="78" rx="10" fill="#fee2e2" stroke="#dc2626"/><text x="34" y="46" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7f1d1d">Cardiac Pathway (CO = HR × SV; SA Node -&gt; AV Node -&gt; His -&gt; Purkinje)</text><text x="34" y="72" font-family="sans-serif" font-size="12" fill="#1e293b">Vena Cava -&gt; RA -&gt; Tricuspid -&gt; RV -&gt; Pulmonic -&gt; Pulm. Arteries (Deox) -&gt; Lungs -&gt; Pulm. Veins (Ox) -&gt; LA -&gt; Mitral -&gt; LV -&gt; Aorta</text><rect x="20" y="112" width="640" height="78" rx="10" fill="#e0f2fe" stroke="#0284c7"/><text x="34" y="136" font-family="sans-serif" font-size="13" font-weight="bold" fill="#0c4a6e">Nephron &amp; Endocrine Homeostasis</text><text x="34" y="162" font-family="sans-serif" font-size="12" fill="#1e293b">Glomerulus (Filter) -&gt; PCT (100% Glucose, 65% H2O/Na+) -&gt; Loop of Henle -&gt; DCT (Aldosterone Na+/K+, PTH Ca2+) -&gt; CD (ADH H2O)</text></svg>',
      textEquivalent: [
        'Right heart receives systemic venous blood: Vena Cava -> Right Atrium -> Tricuspid Valve -> Right Ventricle -> Pulmonic Valve -> Pulmonary Arteries (deoxygenated) -> Alveolar capillaries.',
        'Left heart pumps oxygenated blood systemically: Pulmonary Veins -> Left Atrium -> Mitral (Bicuspid) Valve -> Left Ventricle -> Aortic Valve -> Aorta.',
        'Nephron segments: Glomerulus filters plasma -> PCT reabsorbs 100% of glucose -> Loop of Henle concentrates medulla -> DCT responds to Aldosterone/PTH -> Collecting Duct responds to ADH.',
      ],
    },
    {
      id: 'hesi-a2-diag-05',
      chapterIdx: 4,
      sectionIdx: 3,
      title: 'Cellular Energetics, Osmotic Tonicity & Acid-Base pH Scale',
      caption: 'ATP synthesis compartments, RBC osmotic shifts around 0.9% NaCl, and logarithmic arterial blood pH buffering (7.35–7.45).',
      altText: 'Diagram summarizing Glycolysis/Krebs/ETC ATP yield, Hypotonic/Isotonic/Hypertonic RBC shifts, and pH = -log[H+] with arterial range 7.35-7.45.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 210" role="img" aria-label="Cellular Energetics, Tonicity and Acid-Base pH Scale"><rect width="680" height="210" rx="14" fill="#f8fafc" stroke="#cbd5e1"/><rect x="20" y="24" width="205" height="162" rx="10" fill="#ecfdf5" stroke="#059669"/><text x="32" y="48" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Aerobic ATP (~30–38)</text><text x="32" y="76" font-family="sans-serif" font-size="12" fill="#334155">Glycolysis (Cytosol): 2 ATP</text><text x="32" y="100" font-family="sans-serif" font-size="12" fill="#334155">Krebs (Matrix): 2 ATP + NADH</text><text x="32" y="124" font-family="sans-serif" font-size="12" fill="#334155">ETC (Cristae): ~28–34 ATP</text><text x="32" y="148" font-family="sans-serif" font-size="12" fill="#334155">Final e- acceptor: O2 -&gt; H2O</text><rect x="238" y="24" width="205" height="162" rx="10" fill="#eef2ff" stroke="#4f46e5"/><text x="250" y="48" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e1b4b">RBC Osmotic Tonicity</text><text x="250" y="76" font-family="sans-serif" font-size="12" fill="#334155">Hypotonic: H2O in -&gt; Lysis</text><text x="250" y="100" font-family="sans-serif" font-size="12" fill="#334155">Isotonic (0.9% NaCl): Stable</text><text x="250" y="124" font-family="sans-serif" font-size="12" fill="#334155">Hypertonic: H2O out -&gt; Crenate</text><text x="250" y="148" font-family="sans-serif" font-size="12" fill="#334155">M1V1 = M2V2 dilutions</text><rect x="456" y="24" width="204" height="162" rx="10" fill="#fffbeb" stroke="#d97706"/><text x="468" y="48" font-family="sans-serif" font-size="13" font-weight="bold" fill="#78350f">pH &amp; Bicarbonate Buffer</text><text x="468" y="76" font-family="sans-serif" font-size="12" fill="#334155">pH = -log10[H+] (1 unit = 10x)</text><text x="468" y="100" font-family="sans-serif" font-size="12" fill="#334155">Blood pH: 7.35–7.45</text><text x="468" y="124" font-family="sans-serif" font-size="12" fill="#334155">H2CO3 &lt;-&gt; H+ + HCO3-</text><text x="468" y="148" font-family="sans-serif" font-size="12" fill="#334155">Half-life: N = N0 × (1/2)^n</text></svg>',
      textEquivalent: [
        'Aerobic respiration compartments: Glycolysis in cytosol (2 net ATP), Krebs cycle in mitochondrial matrix (2 ATP + electron carriers), and ETC on cristae (~28-34 ATP with O2 as final electron acceptor).',
        'Osmotic tonicity on red blood cells: hypotonic fluids cause water influx and hemolysis, isotonic 0.9% NaCl preserves cell volume, and hypertonic fluids draw water out causing crenation.',
        'Logarithmic pH and buffering: each 1-unit pH drop multiplies [H+] by 10; carbonic acid and bicarbonate buffer human arterial blood between pH 7.35 and 7.45.',
      ],
    },
  ];

  const diagrams = specs.map((d) => ({
    id: d.id,
    chapterId: chapters[d.chapterIdx].id,
    sectionId: chapters[d.chapterIdx].sections[d.sectionIdx].id,
    domainId: chapters[d.chapterIdx].domainId,
    title: d.title,
    caption: d.caption,
    altText: d.altText,
    svgMarkup: d.svgMarkup,
    textEquivalent: d.textEquivalent,
    originalDiagram: true,
    essentialVisual: false,
  }));

  const diagramPlacements = specs.map((d, idx) => ({
    id: `hesi-a2-diag-place-${String(idx + 1).padStart(2, '0')}`,
    diagramId: d.id,
    chapterId: chapters[d.chapterIdx].id,
    sectionId: chapters[d.chapterIdx].sections[d.sectionIdx].id,
    position: 'after-intro',
  }));

  return { diagrams, diagramPlacements };
}

module.exports = { HESI_A2_CHAPTER_SPECS, buildHesiA2Diagrams };
