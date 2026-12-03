'use strict';

// Native Learning Library Chapters (4 chapters x 5 sections = 20 sections, 20 inline KCs)
// and 4 text-accessible study diagrams for ATI TEAS 7 (Nursing & Allied Health Admissions).

const { unitReferences } = require('./teas_7_blueprint.cjs');

const TEAS_CHAPTER_SPECS = [
  {
    unit: 1,
    summary: 'Covers ATI TEAS 7 Reading (5 topics): summarizing key ideas and clinical details, following multi-step procedural directions and graphics, analyzing craft/structure/purpose, separating fact from opinion/bias, and evaluating medical evidence.',
    objective: 'Analyze informational and healthcare passages for main ideas, sequence, rhetoric, bias, and evidence-backed conclusions.',
    sections: [
      {
        heading: '1.1 Key Ideas, Main Topics, Summaries & Supporting Details',
        keyTerms: ['Main Idea', 'Topic Sentence', 'Supporting Details', 'Objective Summary', 'Logical Inference', 'Implicit Conclusion'],
        content: 'On the ATI TEAS 7 Reading section, distinguish three levels of textual meaning: the Topic (a broad 1-to-3-word subject such as "sleep hygiene"), the Main Idea (the author\'s central complete claim about that topic), and Supporting Details (statistics, clinical examples, or mechanisms proving that claim). An objective summary condenses the passage\'s central thesis and key supporting points in neutral language without injecting outside assumptions or personal commentary. Valid logical inferences must rest strictly on stated textual evidence rather than real-world background knowledge that the passage never mentions.',
        examples: [
          'If a clinic brochure lists handwashing durations, glove-change triggers, and soap temperatures to cut hospital infections, the Main Idea is that systematic hand hygiene reduces healthcare-associated infections.',
          'Inferring that a new clinic wing shortened wait times when the chart shows average triage wait dropping from 42 minutes to 18 minutes stays tightly anchored to passage evidence.',
        ],
        nonExamples: [
          'Selecting a single supporting statistic (e.g., "20 seconds of scrubbing") as the overall Main Idea mistakes one narrow detail for the central claim.',
          'Inserting personal opinions ("Nurses obviously deserve higher pay") inside an objective summary violates textual neutrality.',
        ],
        misconception: 'Equating the first sentence of a passage automatically with the Main Idea, when clinical passages often open with an anecdote or counterexample before stating the thesis mid-paragraph or at the end.',
        dataRows: [
          ['Topic vs. Main Idea', 'Topic = short subject phrase; Main Idea = full central claim', 'Choosing a single statistic as the entire passage thesis'],
          ['Objective Summary', 'Neutral synthesis of thesis + major supporting points', 'Adding unsupported outside knowledge or value judgments'],
          ['Valid Inference', 'Directly necessitated by explicit clues in the passage', 'Extrapolating extreme future predictions absent from text'],
        ],
        retrieval: [
          'How do you distinguish a passage\'s broad Topic from its specific Main Idea?',
          'Why can a factually true outside statement still be the WRONG answer to a TEAS Reading inference question?',
        ],
        transfer: 'Verify every TEAS Reading answer directly against explicit passage lines—eliminate choices that are too narrow (1 detail), too broad, or unsupported outside opinions.',
        check: {
          prompt: 'A three-paragraph hospital flyer describes ergonomic bed height, two-person patient transfers, and mechanical lifts to cut back injuries among nurses. Which statement captures the central thesis rather than one narrow detail?',
          choices: [
            'Coordinated body-mechanics protocols safeguard staff',
            'Mechanical lifts require rechargeable lithium battery packs stored in hallways',
            'Raising hospital beds strictly to waist height eliminates all workplace accidents',
            'Two-person transfers should replace every piece of modern lifting equipment',
          ],
          answerIndex: 0,
          rationale: 'A strong main idea synthesizes all three paragraphs (bed height, two-person transfers, and mechanical lifts) into one overarching claim rather than fixating on one sub-detail or unsupported extreme.',
        },
      },
      {
        heading: '1.2 Procedural Sequences, Multi-Step Directions & Informational Graphics',
        keyTerms: ['Chronological Sequence', 'Procedural Directions', 'Signal Words', 'Table Legend', 'Axis Units', 'Index vs. Glossary'],
        content: 'Allied-health students regularly decode lab protocols, medication labels, appointment schedules, and graphic legends. Pay strict attention to temporal and conditional signal words ("prior to," "subsequently," "unless," "simultaneously," "immediately following") because reversing step order invalidates clinical procedures. When interpreting tables, bar charts, or flowcharts, inspect the title, axis units (e.g., per 1,000 vs. percent), footnotes, and color/symbol legends before computing differences. Know text-feature roles: Table of Contents lists broad chapters at the front, an Index pinpoints alphabetical page numbers at the back, and a Glossary defines technical vocabulary.',
        examples: [
          'Reading "Before drawing blood, verify two patient identifiers and label the tube immediately after collection" places ID verification first and labeling after venipuncture.',
          'Checking a table footnote revealing "Values reported in thousands" prevents misreading 4.2 as four patients instead of 4,200.',
        ],
        nonExamples: [
          'Treating a Glossary at the back of a textbook as an alphabetical page-locator for every mention of a term confuses Glossary with Index.',
          'Comparing two chart bars visually without noticing the vertical axis starts at 50 instead of 0 falls for a truncated-axis distortion.',
        ],
        misconception: 'Assuming the order in which steps are mentioned in a sentence always matches chronological order, when words like "prior to" or "before" deliberately invert sentence order.',
        dataRows: [
          ['Before / Prior To', 'Action following "prior to" occurs SECOND chronologically', 'Executing steps in left-to-right reading order blindly'],
          ['Index vs. Glossary', 'Index = alphabetical page locator; Glossary = definitions', 'Looking up page numbers inside a textbook Glossary'],
          ['Graphic Inspection', 'Always verify title, axis scale, units, and footnotes first', 'Reading raw bar heights without checking per-100,000 units'],
        ],
        retrieval: [
          'In the instruction "Sanitize the counter prior to unpacking sterile gauze," which step happens first?',
          'Which textbook feature lists exact page numbers for every appearance of a specific disease name?',
        ],
        transfer: 'Number procedural steps chronologically as you read ("1 -> 2 -> 3"), and read chart units/footnotes before calculating.',
        check: {
          prompt: 'A lab protocol states: "Calibrate the centrifuge prior to loading sample tubes, and record rotor speed immediately after closing the lid." Which action occurs second?',
          choices: [
            'Position the specimen glassware',
            'Calibrate the centrifuge sensor before touching any lab equipment',
            'Record final rotor speed after locking the safety lid securely',
            'Discard unused collection vials in the biohazard sharps container',
          ],
          answerIndex: 0,
          rationale: 'Chronological order is: (1) calibrate the centrifuge, (2) load sample tubes, (3) close the lid, and (4) record rotor speed—making loading tubes the second step.',
        },
      },
      {
        heading: '1.3 Craft, Text Structure, Point of View & Author\'s Purpose',
        keyTerms: ['Informative vs. Persuasive', 'Problem-Solution', 'Compare-Contrast', 'Cause-Effect', 'Connotative Meaning', 'Point of View'],
        content: 'Authors select organizational patterns and word choices to achieve specific purposes: to Inform (objective textbooks, clinical summaries), to Persuade (editorials, funding proposals urging action), to Entertain (narratives, memoirs), or to Instruct (step-by-step manuals). Recognize five major text structures via clue words: Sequence/Chronological ("first, next"), Cause-and-Effect ("consequently, leads to"), Compare-and-Contrast ("whereas, similarly"), Problem-and-Solution ("challenge, resolved by"), and Descriptive/Spatial. Also separate Denotation (literal dictionary definition) from Connotation (emotional positive or negative association, such as "thrifty" versus "stingy").',
        examples: [
          'An editorial arguing that every county clinic should fund extended evening hours uses value-laden appeals to Persuade readers to support a policy.',
          'Contrasting live-attenuated vaccines with mRNA vaccines using "whereas," "unlike," and "in contrast" signals a Compare-and-Contrast structure.',
        ],
        nonExamples: [
          'Labeling an objective hospital safety manual explaining fire-extinguisher PASS steps as "Persuasive" confuses Instruct/Inform with Persuade.',
          'Treating "frugal" and "miserly" as interchangeable overlooks their sharply opposite positive and negative connotations.',
        ],
        misconception: 'Assuming any passage citing scientific data must be purely Informative, when persuasive essays frequently cite statistics strategically to argue for a policy change.',
        dataRows: [
          ['Inform vs. Persuade', 'Inform = neutral facts; Persuade = advocates a stance/action', 'Calling a policy editorial "Informative" because it cites data'],
          ['Text Structures', 'Cause-Effect, Problem-Solution, Compare-Contrast, Sequence', 'Confusing chronological narrative with Compare-Contrast'],
          ['Denotation vs. Connotation', 'Denotation = literal meaning; Connotation = emotional tone', 'Treating emotionally loaded synonyms as neutral equivalents'],
        ],
        retrieval: [
          'Which transitional signal words reliably indicate a Compare-and-Contrast text structure?',
          'How can you tell when a passage citing medical statistics is Persuasive rather than strictly Informative?',
        ],
        transfer: 'Ask "Does the author push a verdict or policy action?" If yes -> Persuade; if neutral explanation -> Inform; if numbered steps -> Instruct.',
        check: {
          prompt: 'An article opens by detailing rural clinic staffing shortages, then proposes tuition forgiveness and telehealth hubs to eliminate care delays. Which organizational blueprint drives this essay?',
          choices: [
            'Problem-and-Solution',
            'Strict chronological biography tracing one physician from childhood',
            'Spatial physical floor-plan description of an emergency room wing',
            'Humorous narrative memoir written strictly for light entertainment',
          ],
          answerIndex: 0,
          rationale: 'Presenting a concrete healthcare challenge (staffing shortages) followed by targeted remedies (tuition forgiveness and telehealth) defines the Problem-and-Solution structure.',
        },
      },
      {
        heading: '1.4 Distinguishing Facts, Opinions, Bias & Stereotypes',
        keyTerms: ['Verifiable Fact', 'Value Opinion', 'Confirmation Bias', 'Stereotype', 'Loaded Language', 'Tone vs. Mood'],
        content: 'Critical healthcare reading demands separating Verifiable Facts (statements provable true or false through measurement, records, or observation—even if someone cites an incorrect date!) from Opinions (value judgments, preferences, or "should" claims using words like "best," "unfair," or "reckless"). Bias appears when an author selectively omits counterevidence, uses emotionally loaded adjectives, or holds an undisclosed financial conflict of interest. Stereotypes overgeneralize traits onto an entire demographic group without individual evidence. Distinguish Tone (the author\'s attitude expressed through diction) from Mood (the emotional atmosphere felt by the reader).',
        examples: [
          '"Hospital readmissions fell 14% after discharge phone coaching began" is a verifiable Fact; "Phone coaching is the most compassionate innovation in nursing" is an Opinion.',
          'A supplement brochure funded by the capsule manufacturer that hides negative clinical trial dropouts displays commercial Bias.',
        ],
        nonExamples: [
          'Treating "All night-shift workers are irritable" as an objective medical fact overlooks a sweeping demographic Stereotype.',
          'Assuming a statement containing a number ("Over 50% of people hate bad coffee") is automatically a verifiable Fact ignores subjective opinion phrasing.',
        ],
        misconception: 'Thinking a statement must be proven true to be classified as a factual claim rather than an opinion—a testable numerical claim is a fact-type statement, whereas "should/best/worst" signals an opinion.',
        dataRows: [
          ['Fact vs. Opinion', 'Fact = empirically verifiable; Opinion = value/preference', 'Mistaking "best" or "should" recommendations for objective facts'],
          ['Commercial / Selection Bias', 'One-sided evidence, loaded words, financial conflict', 'Trusting manufacturer-funded ads as peer-reviewed neutral science'],
          ['Tone vs. Mood', 'Tone = author\'s attitude; Mood = emotional feeling in reader', 'Swapping author\'s ironic Tone with reader\'s anxious Mood'],
        ],
        retrieval: [
          'What linguistic clues immediately signal an Opinion rather than a verifiable Fact?',
          'How does an undisclosed sponsorship create Bias in a health product pamphlet?',
        ],
        transfer: 'Scan for judgment words ("best, worst, ought, recklessly") to spot Opinions, and check funding/omitted counterarguments to detect Bias.',
        check: {
          prompt: 'A nutrition website owned by a vitamin seller praises its new herbal powder as "miraculous" while omitting two university studies that found zero clinical benefit. Which rhetorical flaw is most evident?',
          choices: [
            'Commercial bias',
            'Balanced peer-reviewed synthesis weighing every clinical study equally',
            'Neutral chronological documentation of routine lab procedures',
            'Objective statistical verification free from financial incentives',
          ],
          answerIndex: 0,
          rationale: 'Financial ownership combined with loaded language ("miraculous") and deliberate omission of contradictory university studies clearly demonstrates commercial bias.',
        },
      },
      {
        heading: '1.5 Integrating Evidence, Primary Sources & Evaluating Medical Claims',
        keyTerms: ['Primary Source', 'Secondary Source', 'Peer-Reviewed Journal', 'Logical Fallacy', 'Correlation vs. Causation', 'Synthesizing Texts'],
        content: 'Nursing and allied-health programs evaluate evidence rigor continuously. Primary Sources provide firsthand, original data or eyewitness accounts (an original clinical trial report, a patient\'s diary, raw census data, a hospital policy memo), whereas Secondary Sources interpret, summarize, or critique primary sources (a textbook chapter, a review article, a newspaper summary of a trial). Strong arguments back claims with peer-reviewed, recent, relevant evidence and avoid logical fallacies—especially mistaking Correlation (two trends moving together) for Causation (one variable directly causing the other), Ad Hominem personal attacks, and Hasty Generalizations from tiny samples.',
        examples: [
          'An original randomized controlled trial published by the researchers who collected patient blood-pressure data is a Primary Source; a nursing textbook summarizing that trial is a Secondary Source.',
          'Noting that towns with more pharmacies also have more hospitals does not prove pharmacies cause illness—avoiding the Correlation-vs-Causation fallacy.',
        ],
        nonExamples: [
          'Citing a single anonymous blog testimonial from 2004 to overrule a 2025 peer-reviewed clinical trial violates source credibility standards.',
          'Dismissing a researcher\'s data solely because of their personal fashion sense commits an Ad Hominem fallacy.',
        ],
        misconception: 'Believing that every published book or scholarly encyclopedia article counts as a Primary Source, when textbooks and encyclopedias are Secondary (or Tertiary) compilations summarizing original research.',
        dataRows: [
          ['Primary vs. Secondary', 'Primary = original data/eyewitness; Secondary = analysis/summary', 'Calling a modern nursing textbook chapter a Primary Source'],
          ['Correlation != Causation', 'Co-occurring trends need controlled trials to prove cause', 'Claiming observational association proves direct causation'],
          ['Evaluating Claims', 'Check recency, peer review, sample size, and relevance', 'Accepting a 3-person anecdote over a 2,000-patient trial'],
        ],
        retrieval: [
          'Is an original clinical trial paper written by the lead investigators a Primary or Secondary source?',
          'Why does an observational correlation alone fail to prove that Factor A caused Outcome B?',
        ],
        transfer: 'Original data/eyewitness = Primary; summary/textbook/review = Secondary; prefer recent peer-reviewed evidence with adequate sample sizes.',
        check: {
          prompt: 'A nursing student researching sepsis bundles compares a firsthand 2024 clinical investigation authored by bedside physicians against a 2025 textbook chapter summarizing ten past trials. Which resource serves as an original primary record?',
          choices: [
            'The hospital team\'s report',
            'The 2025 textbook chapter compiling summaries of ten earlier papers',
            'An online encyclopedia overview written by a science journalist',
            'A social-media thread reacting to a local newspaper headline',
          ],
          answerIndex: 0,
          rationale: 'An original clinical trial authored by the researchers who conducted the study and recorded the primary data is a Primary Source, whereas textbooks, encyclopedias, and commentaries are Secondary Sources.',
        },
      },
    ],
  },
  {
    unit: 2,
    summary: 'Covers ATI TEAS 7 Mathematics (5 topics): fractions/decimals/percentages and PEMDAS, linear equations and inequalities, ratios/proportions/percent change, metric/household/temperature conversions, and geometry plus descriptive statistics.',
    objective: 'Execute multi-step algebraic, proportional, unit-conversion, geometric, and statistical calculations accurately under clinical contexts.',
    sections: [
      {
        heading: '2.1 Numbers, Fractions, Decimals, Percentages & Order of Operations',
        keyTerms: ['PEMDAS', 'Least Common Denominator (LCD)', 'Improper Fraction', 'Decimal-Percent Conversion', 'Rounding & Estimation', 'Rational Ordering'],
        content: 'TEAS 7 arithmetic requires fluent conversion across fractions, decimals, and percentages alongside strict Order of Operations (PEMDAS: Parentheses -> Exponents -> Multiplication/Division strictly LEFT-to-RIGHT -> Addition/Subtraction strictly LEFT-to-RIGHT). Adding or subtracting fractions requires a Least Common Denominator (LCD), multiplying multiplies numerators and denominators directly, and dividing by a fraction multiplies by its reciprocal ("keep, change, flip"). Convert decimals to percentages by multiplying by 100 (moving the decimal two places right) and percentages to decimals by dividing by 100 (two places left).',
        examples: [
          'Evaluating 24 / 6 x 2 + 3^2 proceeds left-to-right on division/multiplication: 4 x 2 + 9 = 8 + 9 = 17 (NOT 24 / 12 + 9 = 11).',
          'Converting 3/8 to a decimal and percent gives 3 / 8 = 0.375 = 37.5%.',
        ],
        nonExamples: [
          'Always performing multiplication BEFORE division even when division sits to the left violates PEMDAS left-to-right precedence.',
          'Adding 2/3 + 1/4 directly as 3/7 instead of finding LCD 12 (8/12 + 3/12 = 11/12) breaks fraction addition rules.',
        ],
        misconception: 'Thinking M always precedes D and A always precedes S in PEMDAS, when Multiplication/Division share equal priority left-to-right and Addition/Subtraction share equal priority left-to-right.',
        dataRows: [
          ['PEMDAS Left-to-Right', 'P -> E -> (M/D left-to-right) -> (A/S left-to-right)', 'Computing 24 / (6 x 2) when no parentheses exist'],
          ['Fraction Division', '(a/b) / (c/d) = (a/b) x (d/c) (multiply by reciprocal)', 'Dividing numerators and denominators without flipping'],
          ['Decimal <-> Percent', 'x 100 (right 2) for %; / 100 (left 2) for decimal', 'Writing 0.045 as 45% instead of 4.5%'],
        ],
        retrieval: [
          'What is the exact value of 36 / 4 x 3 - 5?',
          'How do you express 0.075 as both a percentage and a simplified fraction?',
        ],
        transfer: 'Work M/D and A/S strictly left-to-right, and convert mixed formats (fractions, decimals, percents) into decimals to rank numbers rapidly.',
        check: {
          prompt: 'Evaluate the expression 48 / 6 x 2 + (5 - 2)^2 using standard mathematical precedence.',
          choices: [
            '25',
            '13 obtained by multiplying 6 times 2 before dividing 48',
            '41 obtained by squaring 5 and 2 individually before subtracting',
            '19 obtained by adding 2 plus 9 prior to dividing 48 by 6',
          ],
          answerIndex: 0,
          rationale: 'Parentheses give 3, exponent gives 3^2 = 9, then division/multiplication run left-to-right: 48 / 6 = 8, 8 x 2 = 16, and 16 + 9 = 25.',
        },
      },
      {
        heading: '2.2 Linear Equations, Word Problems & Algebraic Inequalities',
        keyTerms: ['Linear Equation', 'Inverse Operations', 'Distributive Property', 'Inequality Sign Flip', 'Slope-Intercept (y = mx + b)', 'Rate Word Problems'],
        content: 'Solving one-variable linear equations isolates the unknown by distributing parentheses, combining like terms on each side, moving variable terms to one side, and applying inverse operations identically to both sides. Translate clinical word problems carefully ("5 less than twice x" = 2x - 5, NOT 5 - 2x!). For algebraic inequalities (<, <=, >, >=), every operation mirrors linear equations EXCEPT one critical rule: multiplying or dividing both sides by a NEGATIVE number strictly REVERSES (flips) the inequality symbol.',
        examples: [
          'Solving -3x + 8 <= 20 subtracts 8 (-3x <= 12) and divides by -3, flipping the sign to yield x >= -4.',
          'Translating "A clinic nurse earns $38/hour plus a $120 weekend bonus totaling $880" gives 38h + 120 = 880 -> 38h = 760 -> h = 20 hours.',
        ],
        nonExamples: [
          'Forgetting to flip <= to >= after dividing both sides of -4x <= 16 by -4 produces the exact wrong solution set (x <= -4 instead of x >= -4).',
          'Distributing -2(x - 5) as -2x - 10 misses that negative times negative yields +10 (-2x + 10).',
        ],
        misconception: 'Translating "8 less than a number n" as 8 - n instead of n - 8, which reverses subtraction order.',
        dataRows: [
          ['Negative Inequality Rule', 'Multiply/divide by negative -> FLIP inequality direction', 'Keeping <= unchanged when dividing by -3'],
          ['"Less Than" Translation', '"k less than x" always translates to x - k', 'Writing 5 - 2x for "5 less than twice x"'],
          ['Distribution Sign Check', '-a(b - c) = -ab + ac (watch double negative!)', 'Dropping the sign flip on the second distributed term'],
        ],
        retrieval: [
          'When solving -5x + 10 > 35, what must happen to the ">" symbol when dividing by -5?',
          'How do you translate "7 less than three times a dosage d" algebraically?',
        ],
        transfer: 'Always plug your solved x back into the original equation or inequality to verify both sides in 5 seconds.',
        check: {
          prompt: 'Which solution set satisfies the algebraic inequality -4x + 9 <= 29?',
          choices: [
            'x >= -5',
            'x <= -5 formed by keeping the inequality symbol unchanged',
            'x >= 5 formed by adding 9 to 29 instead of subtracting',
            'x <= -9.5 formed by dividing 38 by negative four directly',
          ],
          answerIndex: 0,
          rationale: 'Subtracting 9 yields -4x <= 20; dividing both sides by -4 reverses the inequality sign to give x >= -5 (check x = 0: 9 <= 29, true).',
        },
      },
      {
        heading: '2.3 Ratios, Proportions, Unit Rates & Percent Change',
        keyTerms: ['Ratio & Unit Rate', 'Cross-Multiplication', 'Direct Proportion', 'Percent Increase/Decrease', 'Tax & Discount Stacking', 'Dosage Ratio'],
        content: 'Proportional reasoning powers nursing dosage, pharmacy dilution, and clinic budgeting problems. Set up proportions with matching units in both numerators and both denominators (e.g., mg / mL = mg / mL) before cross-multiplying. Compute Percent Change strictly against the ORIGINAL (starting) value: Percent Change = ((New - Original) / Original) x 100%. Remember that sequential percent changes (such as a 20% discount followed by 10% sales tax) multiply sequentially (0.80 x 1.10 = 0.88, NOT a simple net -10% subtraction!).',
        examples: [
          'If a liquid suspension contains 125 mg per 5 mL and a patient needs 300 mg, setting 125 / 5 = 300 / x yields 125x = 1,500 -> x = 12 mL.',
          'When monthly clinic visits climb from 400 to 460, Percent Increase = (460 - 400) / 400 x 100% = 60 / 400 = 15%.',
        ],
        nonExamples: [
          'Dividing percent change by the NEW value instead of the ORIGINAL baseline yields an inflated or deflated wrong percentage.',
          'Averaging a 20% discount and a 20% markup to assume price returns to 100% ignores that 0.80 x 1.20 = 0.96 (a 4% net drop).',
        ],
        misconception: 'Using the final (new) number in the denominator of Percent Change instead of always dividing by the Original starting amount.',
        dataRows: [
          ['Percent Change Formula', '((New - Original) / Original) x 100%', 'Dividing by the New value instead of Original baseline'],
          ['Unit-Matched Proportion', 'Keep identical units across numerators & denominators', 'Inverting mL/mg on one side while keeping mg/mL on the other'],
          ['Sequential Percents', 'Multiply factors: (1 - d)(1 + t), never simply add/subtract', 'Assuming -20% then +20% returns to the original 100%'],
        ],
        retrieval: [
          'Why does reducing a $100 supply price by 25% and then raising the reduced price by 25% NOT return to $100?',
          'How many mL of a 250 mg / 5 mL medication deliver a 400 mg dose?',
        ],
        transfer: 'Label units on every proportion fraction, divide Percent Change by ORIGINAL, and multiply successive percent factors.',
        check: {
          prompt: 'A pediatric clinic reduces average intake wait time from 50 minutes down to 35 minutes after adding a triage tablet. By what percentage did wait time drop?',
          choices: [
            '30% decrease',
            '42.9% decrease computed by dividing 15 by the new value 35',
            '15% decrease by treating raw minute reduction directly as percent',
            '70% decrease reflecting the remaining fraction of original time',
          ],
          answerIndex: 0,
          rationale: 'Percent Decrease divides the change (50 - 35 = 15) by the ORIGINAL baseline (50): (15 / 50) x 100% = 30%.',
        },
      },
      {
        heading: '2.4 Measurement, Metric/Household & Temperature Conversions',
        keyTerms: ['Metric Prefixes (kilo-milli-micro)', '1 kg = 2.2 lb', '1 tsp = 5 mL', '1 tbsp = 15 mL', '1 oz = 30 mL', '°C <-> °F Formulas'],
        content: 'TEAS 7 nursing-math relies on exact dimensional analysis across Metric (SI) and U.S. Household units. Memorize metric factors of 1,000: 1 kg = 1,000 g; 1 g = 1,000 mg; 1 mg = 1,000 mcg; 1 L = 1,000 mL (and 1 cm = 10 mm, 1 m = 100 cm). Memorize essential clinical equivalents: 1 kg = 2.2 lb, 1 inch = 2.54 cm, 1 tsp = 5 mL, 1 tbsp = 15 mL, 1 fl oz = 30 mL, and 1 cup (8 fl oz) = 240 mL. Convert temperatures precisely with °F = (9/5)°C + 32 (or 1.8°C + 32) and °C = (5/9)(°F - 32).',
        examples: [
          'Converting a 176-lb adult into kilograms via dimensional analysis gives 176 lb / (2.2 lb/kg) = 80 kg.',
          'Converting a patient\'s 39.5°C fever into Fahrenheit gives (1.8 x 39.5) + 32 = 71.1 + 32 = 103.1°F.',
        ],
        nonExamples: [
          'Multiplying pounds by 2.2 instead of dividing by 2.2 turns a 154-lb adult into an impossible 338.8 kg!',
          'Converting 0.25 g into milligrams as 25 mg instead of 250 mg shifts the decimal only two places instead of three (1 g = 1,000 mg).',
        ],
        misconception: 'Confusing teaspoons (5 mL) with tablespoons (15 mL) or fluid ounces (30 mL), creating dangerous 3x or 6x medication dosing errors.',
        dataRows: [
          ['Weight & Length', '1 kg = 2.2 lb; 1 in = 2.54 cm; 1 g = 1,000 mg = 1,000,000 mcg', 'Multiplying lb by 2.2 instead of dividing to get kg'],
          ['Liquid Household', '1 tsp = 5 mL | 1 tbsp = 15 mL | 1 oz = 30 mL | 1 cup = 240 mL', 'Confusing 1 tbsp (15 mL) with 1 fl oz (30 mL)'],
          ['Temperature', '°F = 1.8(°C) + 32  |  °C = (°F - 32) / 1.8', 'Adding 32 before multiplying °C by 1.8'],
        ],
        retrieval: [
          'How many milliliters equal 2 tablespoons plus 1 teaspoon of oral solution?',
          'Convert 102.2°F directly into degrees Celsius.',
        ],
        transfer: 'Sanity-check conversions every time: kg is ALWAYS a smaller number than lb (~half), and °F is higher than °C for human temperatures!',
        check: {
          prompt: 'A patient drinks 1.5 cups of broth and 2 fluid ounces of apple juice during recovery. How many total milliliters of oral fluid should be logged?',
          choices: [
            '420 mL',
            '360 mL counting only the broth while omitting the juice',
            '270 mL using 15 mL per fluid ounce and 160 mL per cup',
            '480 mL counting two full cups instead of one and a half',
          ],
          answerIndex: 0,
          rationale: 'Using 1 cup = 240 mL and 1 fl oz = 30 mL: (1.5 x 240 mL) + (2 x 30 mL) = 360 mL + 60 mL = 420 mL.',
        },
      },
      {
        heading: '2.5 Geometry (Perimeter, Area, Volume) & Descriptive Statistics',
        keyTerms: ['Perimeter & Circumference', 'Area (Triangle, Circle, Trapezoid)', 'Volume (Prism, Cylinder)', 'Mean / Median / Mode / Range', 'Skewness & Outliers', 'Independent vs. Dependent Variables'],
        content: 'TEAS 7 geometry tests clean formula recall: Rectangle Area = lw and Perimeter = 2l + 2w; Triangle Area = (1/2)bh; Circle Area = pi*r^2 and Circumference = 2*pi*r (always divide diameter by 2 to get radius r!); Rectangular Prism Volume = lwh; Cylinder Volume = pi*r^2*h. In descriptive statistics, Mean = sum / count (sensitive to extreme outliers), Median = middle value of an ORDERED dataset (average of the two middle numbers if count is even; resistant to outliers), Mode = most frequent value, and Range = Max - Min. Right-skewed distributions have a long right tail pulling Mean > Median; left-skewed distributions pull Mean < Median.',
        examples: [
          'For a circular clinic table with diameter 10 ft, radius r = 5 ft, so Area = pi * 5^2 = 25*pi ~ 78.54 sq ft.',
          'For heart rates [62, 68, 70, 74, 126], the extreme outlier 126 pulls the Mean up to 80 bpm while the resistant Median remains 70 bpm.',
        ],
        nonExamples: [
          'Plugging the full diameter d = 10 into pi*r^2 instead of radius r = 5 inflates Circle Area by 4x!',
          'Finding the Median of an UNSORTED list [80, 62, 74, 68, 70] by grabbing the middle entry 74 fails to sort the data first.',
        ],
        misconception: 'Thinking a right-skewed distribution has its tallest peak on the right side, when skewness is named strictly for the direction of the LONG TAIL (pulling the Mean toward the tail).',
        dataRows: [
          ['Circle & Cylinder', 'r = d/2; Area = pi*r^2; C = 2*pi*r; Cyl Vol = pi*r^2*h', 'Using diameter instead of radius inside pi*r^2'],
          ['Mean vs. Median', 'Mean = sum/n (pulled by outliers); Median = sorted middle', 'Skipping sorting before locating the dataset Median'],
          ['Skew Direction', 'Right tail -> Positively skewed (Mean > Median)', 'Naming skew after the tall peak instead of the long tail'],
        ],
        retrieval: [
          'How does an extreme high outlier affect a dataset\'s Mean compared to its Median?',
          'What is the volume of a cylindrical beaker with radius 4 cm and height 10 cm (use pi ~ 3.14)?',
        ],
        transfer: 'Sort data before finding Median, halve diameter to get radius r, and name distribution skew after its LONG TAIL.',
        check: {
          prompt: 'Five daily emergency-room wait times (in minutes) are recorded as 28, 14, 22, 18, and 98. Which summary measure resists the extreme 98-minute spike and equals 22 minutes?',
          choices: [
            'The Median',
            'The arithmetic Mean averaging all five wait values to 36 minutes',
            'The overall Range subtracting minimum 14 from maximum 98 minutes',
            'The statistical Mode identifying the most frequently repeated value',
          ],
          answerIndex: 0,
          rationale: 'Sorting the five values gives [14, 18, 22, 28, 98]; the middle value (Median) is 22 minutes and resists the extreme 98-minute outlier that inflates the Mean to 36 minutes.',
        },
      },
    ],
  },
  {
    unit: 3,
    summary: 'Covers ATI TEAS 7 Science (5 topics): Human Anatomy & Physiology across all 11 organ systems, Cell Biology/Macromolecules/Genetics, General Chemistry (atomic structure, pH, molarity, reactions), and Scientific Reasoning.',
    objective: 'Integrate human organ-system physiology, cellular genetics, general chemistry principles, and experimental methodology.',
    sections: [
      {
        heading: '3.1 Human A&P I: Cardiopulmonary, Nervous, Muscular & Skeletal Systems',
        keyTerms: ['Pulmonary vs. Systemic Circuit', 'SA Node Pacemaker', 'Alveoli Gas Exchange', 'Autonomic Nervous System', 'Sarcomere (Actin/Myosin)', 'Osteoblasts vs. Osteoclasts'],
        content: 'Blood flows sequentially from systemic veins -> Vena Cava -> Right Atrium -> Tricuspid Valve -> Right Ventricle -> Pulmonary Valve -> Pulmonary Artery (deoxygenated!) -> Lungs -> Pulmonary Veins (oxygenated!) -> Left Atrium -> Bicuspid/Mitral Valve -> Left Ventricle -> Aortic Valve -> Aorta. The Sinoatrial (SA) node initiates cardiac contraction; Cardiac Output = Heart Rate x Stroke Volume. In the lungs, gas exchange occurs by passive diffusion across thin Alveoli (diaphragm contracts/flattens during inhalation, decreasing thoracic pressure via Boyle\'s Law). The Nervous System divides into CNS (brain/spinal cord) and PNS, including Sympathetic ("fight-or-flight") vs. Parasympathetic ("rest-and-digest") divisions. Skeletal muscle contracts via sliding Actin and Myosin filaments powered by ATP and Ca2+; bones remodel via Osteoblasts (build matrix) and Osteoclasts (resorb/break down bone).',
        examples: [
          'The Pulmonary Artery is the major artery carrying DEOXYGENATED blood away from the right ventricle to the lungs, while Pulmonary Veins return OXYGENATED blood to the left atrium.',
          'During inhalation, diaphragm contraction increases thoracic volume, dropping intrapulmonary pressure below atmospheric pressure so air flows inward.',
        ],
        nonExamples: [
          'Claiming ALL arteries carry oxygenated blood forgets the Pulmonary Artery (and fetal umbilical arteries).',
          'Reversing Osteoblasts (Build) and Osteoclasts (Crush/resorb) inverts bone homeostasis mechanisms.',
        ],
        misconception: 'Assuming the diaphragm moves upward during inhalation, when the diaphragm actively contracts and flattens DOWNWARD to expand thoracic cavity volume.',
        dataRows: [
          ['Heart Valves & Flow', 'RA -> Tricuspid -> RV -> Pulm -> LA -> Mitral -> LV -> Aorta', 'Assuming Pulmonary Arteries carry oxygenated blood'],
          ['Respiratory Mechanics', 'Diaphragm contracts DOWN -> volume up -> pressure drops', 'Thinking passive exhalation requires vigorous diaphragm contraction'],
          ['Bone & Muscle Cells', 'Osteoblasts Build; Osteoclasts Crush; Ca2+ triggers Actin-Myosin', 'Swapping Sympathetic (HR up) with Parasympathetic (rest/digest)'],
        ],
        retrieval: [
          'Trace a red blood cell from the Right Atrium all the way to the Aorta, naming all four heart valves.',
          'What happens to thoracic volume and pressure when the diaphragm contracts?',
        ],
        transfer: 'Remember "Arteries Away, Veins Return" (not oxygen!), "OsteoBlasts Build / OsteoClasts Crush," and "SA Node -> AV Node -> Bundle of His -> Purkinje."',
        check: {
          prompt: 'Which chamber of the human heart pumps oxygenated blood directly through the aortic semilunar valve into the systemic circulation?',
          choices: [
            'Left ventricle',
            'Right atrium receiving venous return via superior vena cava',
            'Right ventricle sending deoxygenated blood toward pulmonary arteries',
            'Left atrium collecting fresh blood straight from pulmonary veins',
          ],
          answerIndex: 0,
          rationale: 'The thick-walled Left Ventricle generates the high systemic pressure needed to propel oxygenated blood through the aortic valve into the aorta and body tissues.',
        },
      },
      {
        heading: '3.2 Human A&P II: Endocrine, GI, Renal, Immune, Integumentary & Reproductive',
        keyTerms: ['Negative Feedback Loop', 'Insulin vs. Glucagon', 'Nephron (Glomerulus/Tubules)', 'Innate vs. Adaptive Immunity', 'Epidermis vs. Dermis', 'FSH / LH / Estrogen'],
        content: 'The Endocrine System regulates homeostasis mostly via Negative Feedback—for example, pancreatic beta cells secrete Insulin to lower high blood glucose, while alpha cells secrete Glucagon to raise low glucose; anterior pituitary TSH stimulates thyroid hormones, and ADH (posterior pituitary) increases water reabsorption in renal collecting ducts. In the GI tract, mechanical and amylase digestion start in the mouth, pepsin/HCl digest proteins in the stomach, most nutrient absorption occurs across small-intestine Villi, and the large intestine absorbs water. In the Kidneys, each Nephron filters blood at the Glomerulus, reabsorbs glucose/water/electrolytes along renal tubules, and excretes urine. Immunity separates fast Innate barriers (skin, neutrophils, macrophages, inflammation) from specific Adaptive immunity (B-cell antibodies/humoral and T-cell cytotoxic/cell-mediated).',
        examples: [
          'When blood osmolarity rises during dehydration, ADH (vasopressin) opens aquaporins in renal collecting ducts to conserve water and concentrate urine.',
          'B-lymphocytes differentiate into plasma cells secreting specific antibodies (Humoral Immunity), whereas Helper T-cells (CD4+) coordinate both arms and Cytotoxic T-cells (CD8+) kill virus-infected cells.',
        ],
        nonExamples: [
          'Locating the bulk of chemical nutrient absorption in the stomach or large intestine ignores the Small Intestine\'s specialized Villi and microvilli.',
          'Classifying non-specific skin barriers or stomach acid as Adaptive Immunity confuses Innate physical/chemical defenses with specific B/T lymphocytes.',
        ],
        misconception: 'Thinking the Posterior Pituitary synthesizes ADH and Oxytocin itself, when those two hormones are synthesized in the Hypothalamus and merely stored/released by the Posterior Pituitary.',
        dataRows: [
          ['Pancreatic Glucose Control', 'Insulin (beta cells) lowers glucose; Glucagon (alpha) raises it', 'Swapping Insulin and Glucagon target actions'],
          ['GI & Renal Functions', 'Small intestine = nutrient absorption; Nephron = blood filtration', 'Assigning major nutrient absorption to the large intestine'],
          ['Innate vs. Adaptive', 'Innate = fast non-specific; Adaptive = B-cell Ab & T-cell memory', 'Assigning antibody production to T-lymphocytes instead of B-cells'],
        ],
        retrieval: [
          'Where in the nephron does initial pressure-driven filtration of blood plasma occur?',
          'Which white blood cells mature into antibody-secreting plasma cells during an Adaptive immune response?',
        ],
        transfer: 'Link organ to signature job: Small Intestine = absorb nutrients; Large Intestine = absorb water; Glomerulus = filter; B-cells = antibodies; Skin = largest organ/innate barrier.',
        check: {
          prompt: 'Which microscopic functional unit inside the kidney performs glomerular blood filtration, selective tubular reabsorption, and waste secretion to form urine?',
          choices: [
            'The nephron',
            'The pulmonary alveolus mediating passive oxygen-carbon dioxide diffusion',
            'The intestinal villus absorbing digested monosaccharides and amino acids',
            'The muscle sarcomere shortening via calcium-dependent cross-bridges',
          ],
          answerIndex: 0,
          rationale: 'Each kidney contains roughly one million nephrons—the structural and functional units responsible for glomerular filtration, tubular reabsorption, and secretion.',
        },
      },
      {
        heading: '3.3 Cell Biology, Macromolecules, Mitosis/Meiosis & Punnett Genetics',
        keyTerms: ['Mitochondria & Ribosomes', '4 Macromolecules', 'Mitosis vs. Meiosis', 'Transcription vs. Translation', 'DNA Base Pairing (A-T, C-G)', 'Punnett Square Probability'],
        content: 'Eukaryotic cells divide labor cleanly across organelles: Nucleus (houses DNA), Ribosomes (synthesize proteins), Rough ER (modifies/folds secreted proteins), Smooth ER (synthesizes lipids/detoxifies), Golgi Apparatus (packages/ships vesicles), Lysosomes (digest cellular waste), and Mitochondria (generate ATP via aerobic cellular respiration). Four organic macromolecules build life: Carbohydrates (monosaccharides, quick energy), Lipids (fatty acids/glycerol, membranes & long-term energy), Proteins (amino acids, enzymes/structure), and Nucleic Acids (nucleotides, DNA/RNA). DNA base-pairs A-T and C-G (RNA substitutes Uracil: A-U); Transcription copies DNA -> mRNA in the nucleus, and Translation decodes mRNA -> polypeptide at ribosomes. Mitosis yields 2 genetically identical diploid (2n = 46) somatic cells, whereas Meiosis yields 4 genetically diverse haploid (n = 23) gametes.',
        examples: [
          'Crossing two heterozygous parents (Aa x Aa) produces genotypes 1 AA : 2 Aa : 1 aa—a 75% dominant phenotype probability and 25% homozygous recessive probability.',
          'Transcribing the DNA template strand 3\'-TAC-GGA-5\' yields complementary mRNA 5\'-AUG-CCU-3\' (substituting U for T).',
        ],
        nonExamples: [
          'Placing Thymine (T) inside an mRNA transcript instead of Uracil (U) violates RNA base-pairing chemistry.',
          'Stating that Mitosis halves chromosome number to 23 confuses somatic Mitosis (2n -> 2n) with gamete-producing Meiosis (2n -> n).',
        ],
        misconception: 'Thinking Ribosomes are found only in eukaryotic cells, when prokaryotic bacteria also possess ribosomes to translate proteins (they simply lack membrane-bound organelles like a nucleus or mitochondria).',
        dataRows: [
          ['Organelle Jobs', 'Ribosome=protein; Golgi=package; Mitochondria=ATP; Lysosome=digest', 'Assigning lipid synthesis to Rough ER instead of Smooth ER'],
          ['Mitosis vs. Meiosis', 'Mitosis = 2 identical diploid (46); Meiosis = 4 unique haploid (23)', 'Claiming Meiosis produces identical somatic skin cells'],
          ['DNA -> RNA -> Protein', 'Transcription (nucleus, U pairs with A) -> Translation (ribosome)', 'Leaving Thymine (T) inside transcribed mRNA strands'],
        ],
        retrieval: [
          'What monomer subunits make up Proteins, Carbohydrates, and Nucleic Acids respectively?',
          'In a cross between a heterozygous carrier (Aa) and a homozygous recessive partner (aa), what percent of offspring express the recessive phenotype?',
        ],
        transfer: 'Pair organelle + monomer + cell division cleanly: Mitosis = "My Toes" (somatic 46), Meiosis = gametes (23); DNA A-T/C-G, RNA A-U/C-G.',
        check: {
          prompt: 'Which organelle modifies, sorts, and packages newly synthesized proteins into membrane-bound secretory vesicles destined for export outside the cell?',
          choices: [
            'Golgi apparatus',
            'Mitochondrion generating cellular adenosine triphosphate via oxidative phosphorylation',
            'Smooth endoplasmic reticulum synthesizing steroid hormones and membrane lipids',
            'Nuclear envelope separating genomic chromosomes from cytosolic ribosomes',
          ],
          answerIndex: 0,
          rationale: 'The Golgi apparatus acts as the cell\'s post office—receiving vesicles from the ER, modifying glycoproteins, and sorting secretory vesicles to their final destinations.',
        },
      },
      {
        heading: '3.4 General Chemistry: Atomic Structure, Bonding, pH, Molarity & Reactions',
        keyTerms: ['Atomic Number & Mass Number', 'Ionic vs. Covalent Bonds', 'Hydrogen Bonding & Water', 'pH Scale (0-14)', 'Molarity (M = mol/L)', 'Catalysts & Activation Energy'],
        content: 'An atom\'s identity is fixed strictly by its Atomic Number (number of Protons, +1 charge), while Mass Number = Protons + Neutrons; Isotopes share the same proton count but differ in neutron count, and Ions gain or lose Electrons (-1 charge). Ionic bonds transfer valence electrons between metals and nonmetals (e.g., Na+Cl-), whereas Covalent bonds share electron pairs between nonmetals (polar if unequal sharing like H2O; nonpolar if equal like O2). Water\'s polarity drives Hydrogen Bonding, producing high specific heat, cohesion, and universal solvent properties. On the logarithmic pH scale (0–14), pH < 7 is acidic (high [H+]), pH = 7 is neutral, and pH > 7 is basic—every 1-unit drop in pH represents a 10x jump in [H+] concentration! Molarity M = moles solute / Liters solution (dilution: M1V1 = M2V2). Catalysts (and biological enzymes) accelerate reactions by lowering Activation Energy without being consumed.',
        examples: [
          'A solution at pH 3 has 10^(6 - 3) = 1,000 times higher [H+] ion concentration than a solution at pH 6.',
          'Diluting 50 mL of 4.0 M NaCl stock to make a 1.0 M solution requires final volume V2 = (4.0 x 50) / 1.0 = 200 mL.',
        ],
        nonExamples: [
          'Calling a shift from pH 5 to pH 3 a "2 times increase in acidity" overlooks the base-10 logarithmic scale (10^2 = 100 times more acidic!).',
          'Claiming a catalyst gets permanently used up or raises reaction activation energy reverses enzyme/catalyst kinetics.',
        ],
        misconception: 'Thinking changing an atom\'s electron count turns it into a different element, when only changing the PROTON count (Atomic Number) changes element identity; changing electrons creates an Ion.',
        dataRows: [
          ['Subatomic Particles', 'Protons = element ID; Neutrons = isotope; Electrons = ion charge', 'Using Mass Number instead of Atomic Number for proton count'],
          ['Logarithmic pH Scale', 'pH < 7 acid, 7 neutral, > 7 base; 1 pH unit = 10x [H+] change', 'Treating pH 2 vs pH 4 as 2x instead of 100x stronger'],
          ['Bonds & Catalysts', 'Ionic=transfer; Covalent=share; Catalyst lowers Activation Energy', 'Claiming enzymes shift equilibrium or get consumed permanently'],
        ],
        retrieval: [
          'How many protons, neutrons, and electrons are present in a neutral Oxygen-18 atom (Atomic Number = 8)?',
          'How many times more acidic is gastric juice at pH 2 than black coffee at pH 5?',
        ],
        transfer: 'Remember: Protons = ID, Neutrons = Mass - Protons, 1 pH unit = 10x [H+], M1V1 = M2V2, and Catalysts ALWAYS lower Activation Energy.',
        check: {
          prompt: 'How does an enzyme or chemical catalyst accelerate the rate of a biochemical reaction without being permanently consumed?',
          choices: [
            'Lowers activation energy',
            'Increases the overall net thermal enthalpy required by reactant molecules',
            'Converts covalent nonmetal bonds permanently into metallic crystal lattices',
            'Eliminates conservation of mass by generating extra product atoms',
          ],
          answerIndex: 0,
          rationale: 'Catalysts and enzymes provide an alternate reaction pathway with a lower Activation Energy barrier, speeding reaction rate while emerging unchanged at completion.',
        },
      },
      {
        heading: '3.5 Scientific Reasoning: Variables, Controls & Experimental Validity',
        keyTerms: ['Independent Variable (IV)', 'Dependent Variable (DV)', 'Control Group', 'Controlled Constants', 'Confounding Variable', 'Reproducibility & Sample Size'],
        content: 'TEAS 7 Scientific Reasoning tests whether you can design and critique controlled experiments. The Independent Variable (IV) is the single factor intentionally manipulated by the researcher ("I change it," plotted on the x-axis), while the Dependent Variable (DV) is the measurable outcome responding to that change (plotted on the y-axis). A Control Group (such as a placebo arm) establishes a baseline for comparison, and Controlled Variables (constants) hold every other condition (temperature, age, dosage timing) identical across groups to prevent Confounding Variables. Larger sample sizes, random assignment, double-blinding, and repeated trials strengthen statistical reliability and validity.',
        examples: [
          'Testing whether 10 mg, 20 mg, or 0 mg (placebo) of a new sleep aid alters hours slept makes drug dose the Independent Variable, hours slept the Dependent Variable, and the 0 mg group the Control Group.',
          'Changing BOTH fertilizer brand AND sunlight hours simultaneously in one plant pot introduces a Confounding Variable that invalidates causal conclusions.',
        ],
        nonExamples: [
          'Calling the measured blood-pressure outcome the Independent Variable reverses IV (manipulated input) and DV (measured response).',
          'Proving a hypothesis "100% forever" from one 4-patient trial overstates scientific inference—experiments support or refute hypotheses rather than proving absolute dogma.',
        ],
        misconception: 'Confusing the Control Group (untreated/placebo comparison group) with Controlled Variables/Constants (factors kept identical across ALL groups, like room temperature).',
        dataRows: [
          ['IV vs. DV (DRY MIX)', 'IV = manipulated cause (x-axis); DV = measured effect (y-axis)', 'Swapping manipulated treatment with measured clinical outcome'],
          ['Control Group vs. Constants', 'Control Group = baseline/placebo; Constants = kept equal in all', 'Manipulating two variables at once (Confounding Variable)'],
          ['Validity Boosters', 'Large n, random assignment, blinding, repeated trials', 'Drawing universal medical laws from an uncontrolled 3-person study'],
        ],
        retrieval: [
          'In an experiment measuring how room temperature affects bacterial colony growth, identify the IV, DV, and two essential constants.',
          'Why does testing two new interventions at the exact same time ruin causal validity?',
        ],
        transfer: 'Use DRY MIX: Dependent/Responding on Y-axis; Manipulated/Independent on X-axis—and change ONLY ONE variable per experiment.',
        check: {
          prompt: 'A microbiologist tests three antibiotic concentrations (0%, 1%, and 5%) on identical agar plates incubated at 37°C and records how wide each bacteria-free clearing grows in millimeters. What represents the measured outcome variable?',
          choices: [
            'Inhibition zone diameter',
            'Antibiotic concentration deliberately varied across the three test groups',
            'Constant 37°C incubation temperature held uniform for every petri dish',
            'The sterile 0% saline disk serving as the baseline comparison control',
          ],
          answerIndex: 0,
          rationale: 'Inhibition zone diameter in millimeters is the Dependent Variable (measured response to the manipulated Independent Variable, antibiotic concentration), while 37°C is a constant and 0% is the control.',
        },
      },
    ],
  },
  {
    unit: 4,
    summary: 'Covers ATI TEAS 7 English & Language Usage (5 topics): standard spelling/capitalization/punctuation, sentence structure and subject-verb agreement, writing process and formal clinical tone, context-clue vocabulary, and Greek/Latin medical roots.',
    objective: 'Apply standard English grammar, punctuation, clarity, and medical root-word etymology to professional healthcare communication.',
    sections: [
      {
        heading: '4.1 Spelling, Capitalization & Punctuation Conventions',
        keyTerms: ['Semicolon vs. Colon', 'Apostrophe (Possession vs. Contraction)', 'Homophones (Affect/Effect)', 'Proper Noun Capitalization', 'Comma Splice', 'Quotation Punctuation'],
        content: 'Master high-frequency TEAS 7 mechanics: use a Semicolon (;) to join two closely related INDEPENDENT clauses without a coordinating conjunction (or to separate complex list items containing internal commas), and use a Colon (:) strictly AFTER a complete independent clause to introduce a list, explanation, or quotation. Never confuse possessive pronouns with contractions: "its" = belonging to it, "it\'s" = it is; "their" = belonging to them, "they\'re" = they are, "there" = location; "affect" is usually a verb ("influences") while "effect" is usually a noun ("result"). Capitalize specific proper nouns and official titles directly preceding a name ("Dr. Patel," "St. Jude Hospital"), but keep generic roles lowercase ("a hospital doctor").',
        examples: [
          'Correct semicolon: "The pharmacy verified the dosage; the nurse administered the infusion promptly."',
          'Correct colon after a complete clause: "Pack three airway tools: an OPA, an NPA, and a suction catheter."',
        ],
        nonExamples: [
          'Writing "The patient\'s symptoms improved, the doctor discharged her" creates a Comma Splice linking two independent clauses with only a comma.',
          'Placing a colon directly after a verb ("The kit includes: gauze, tape, and scissors") breaks formal colon rules.',
        ],
        misconception: 'Using "it\'s" to show possession because singular nouns use apostrophe-s—possessive pronouns (its, hers, yours, theirs, whose) NEVER take an apostrophe!',
        dataRows: [
          ['Semicolon vs. Colon', '; joins 2 complete clauses; : follows a complete clause for a list', 'Putting a colon immediately after "is" or "includes"'],
          ['Affect vs. Effect', 'Affect = verb (to influence); Effect = noun (the outcome)', 'Writing "side affects" instead of "side effects"'],
          ['Its vs. It\'s', 'Its = possessive pronoun; It\'s = contraction of "it is"', 'Writing "The clinic opened it\'s doors early"'],
        ],
        retrieval: [
          'How do you repair the comma splice: "The lab results arrived, the physician reviewed them immediately"?',
          'Choose the correct word: "Lack of sleep can negatively (affect / effect) reaction time, creating a serious (affect / effect) on patient safety."',
        ],
        transfer: 'Test "it\'s" by expanding to "it is"—if "it is" sounds broken, use "its" with NO apostrophe! Check that both sides of a semicolon can stand alone.',
        check: {
          prompt: 'Which sentence punctuates two closely related complete thoughts cleanly without creating a comma splice or misplaced colon?',
          choices: [
            'The lab finished the panel; results posted online.',
            'The lab finished the panel, results posted immediately to the chart.',
            'The lab posted: the metabolic panel, blood count, and culture results.',
            'The lab finished it\'s panel and updated all patients records right away.',
          ],
          answerIndex: 0,
          rationale: 'A semicolon cleanly links two related independent clauses ("The lab finished the panel" and "results posted online") without a comma splice, broken verb-colon split, or apostrophe error.',
        },
      },
      {
        heading: '4.2 Sentence Structure, Clauses, Modifiers & Subject-Verb Agreement',
        keyTerms: ['Independent vs. Dependent Clause', 'Simple / Compound / Complex', 'Subject-Verb Agreement', 'Dangling Modifier', 'Pronoun-Antecedent Agreement', 'Parallel Structure'],
        content: 'Every complete sentence requires at least one Independent Clause (subject + finite verb expressing a complete thought). Compound sentences join two independent clauses with FANBOYS (, for/and/nor/but/or/yet/so) or a semicolon; Complex sentences pair an independent clause with a Dependent Clause introduced by a subordinating conjunction ("because," "although," "while"). For Subject-Verb Agreement, cross out intervening prepositional phrases ("The box [of sterile gloves] IS empty"—singular subject "box" takes singular "is"!) and remember collective nouns ("the committee," "the team") usually take singular verbs when acting as one unit. Place modifiers right beside the noun they describe to avoid Dangling Modifiers.',
        examples: [
          'Correct agreement across prepositional phrase: "A tray of surgical instruments WAS sterilized before noon" (subject = tray, NOT instruments).',
          'Fixing dangling modifier "Walking into the clinic, the sign caught Maria\'s eye" -> "Walking into the clinic, Maria noticed the sign."',
        ],
        nonExamples: [
          'Treating "Although the nurse checked the patient\'s vitals twice." as a complete sentence leaves a Dependent Clause Fragment.',
          'Writing "Each of the nursing students must bring their own stethoscope" creates a singular/plural mismatch in formal TEAS grammar ("Each ... his or her" or rewrite plural "All students ... their").',
        ],
        misconception: 'Matching the verb to the closest noun right before it instead of crossing out prepositional phrases ("of...", "with...", "along with...") to find the true grammatical subject.',
        dataRows: [
          ['Prepositional Trap', 'Cross out "of/with/in" phrases to locate the true subject', 'Writing "The list of medications WERE updated" (subject = list -> WAS)'],
          ['Dangling Modifier', 'Subject right after intro phrase must perform that action', 'Writing "Running late, the chart was dropped by Leo"'],
          ['Clause Types', 'Compound = 2 Indep; Complex = Indep + Dep (because/although)', 'Leaving a "Because..." dependent clause standing as a fragment'],
        ],
        retrieval: [
          'Which verb agrees correctly: "Neither the pharmacist nor the technicians (was / were) notified"?',
          'What makes "After reviewing the X-ray, the fracture appeared clearly" a dangling modifier?',
        ],
        transfer: 'Cross out prepositional phrases for Subject-Verb Agreement, and for "either...or / neither...nor," match the verb to the CLOSER subject!',
        check: {
          prompt: 'Which revision demonstrates correct verb agreement by ignoring an intervening prepositional phrase?',
          choices: [
            'The stack of patient charts is ready.',
            'The stack of patient charts are sitting beside the nursing desk.',
            'Each of the resident physicians have completed morning rounds.',
            'A collection of diagnostic X-rays were filed inside the folder.',
          ],
          answerIndex: 0,
          rationale: 'Crossing out the prepositional phrase "of patient charts" leaves the singular subject "stack," which requires the singular verb "is" (just as singular "Each" and "collection" require singular verbs).',
        },
      },
      {
        heading: '4.3 Writing Process, Paragraph Cohesion, Transitions & Formal Tone',
        keyTerms: ['Prewriting / Drafting / Revising / Editing', 'Topic Sentence & Unity', 'Transitional Cohesion', 'Formal vs. Informal Register', 'Audience Adaptation', 'Concise Elimination of Wordiness'],
        content: 'Strong clinical writing follows four purposeful stages: Prewriting (brainstorming, outlining, analyzing audience), Drafting (writing complete ideas down), Revising (big-picture improvements to organization, clarity, supporting evidence, and removing off-topic sentences), and Editing/Proofreading (polishing spelling, punctuation, and grammar). Maintain paragraph unity by deleting distracting sentences unrelated to the topic sentence, use precise transitions ("however" for contrast, "consequently" for cause-effect, "furthermore" for addition), and tailor register to audience—formal, objective, slang-free prose for hospital leadership or medical journals versus plain, jargon-free language for patient discharge handouts.',
        examples: [
          'Reordering scrambled paragraphs and deleting an off-topic sentence about parking fees from a hand-hygiene memo occurs during Revising, whereas fixing a typo ("recieve" -> "receive") occurs during Editing.',
          'Replacing colloquial slang ("The meds totally knocked out her fever super fast") with formal clinical prose ("The antipyretic rapidly resolved her fever") matches a professional chart note.',
        ],
        nonExamples: [
          'Using "however" to connect two closely agreeing ideas misuses a contrast transition where "moreover" or "furthermore" belongs.',
          'Packing a discharge sheet for an anxious patient with unexplained Latin jargon ("idiopathic epistaxis") fails audience adaptation.',
        ],
        misconception: 'Treating Revising and Editing as identical steps, when Revising addresses big-picture structure, ideas, and coherence while Editing fixes surface grammar, spelling, and punctuation.',
        dataRows: [
          ['Revising vs. Editing', 'Revising = structure/clarity/unity; Editing = spelling/grammar', 'Treating reorganization of paragraphs as simple proofreading'],
          ['Transition Logic', 'Contrast=however; Result=therefore; Add=furthermore', 'Inserting "therefore" between two unrelated or contrasting points'],
          ['Audience Register', 'Formal prose for clinicians; plain clear words for patients', 'Using casual texting slang inside a formal clinic incident report'],
        ],
        retrieval: [
          'Which stage of the writing process focuses on cutting off-topic sentences and strengthening paragraph transitions?',
          'How should word choice differ between a physician peer-review report and a parent discharge brochure?',
        ],
        transfer: 'Big-picture structure/evidence = Revising; surface spelling/commas = Editing; match transition meaning (contrast vs. cause vs. addition) precisely.',
        check: {
          prompt: 'While reviewing a draft nursing policy memo, Maya deletes an unrelated anecdote, reorders two body paragraphs for logical flow, and adds clearer transitions. Which stage of writing is she performing?',
          choices: [
            'Revising',
            'Prewriting brainstorming before drafting any complete sentences',
            'Final mechanical proofreading strictly for spelling and comma errors',
            'Bibliographic citation formatting after publication approval',
          ],
          answerIndex: 0,
          rationale: 'Revising addresses macro-level clarity, paragraph unity, logical ordering, and transitional cohesion—distinct from Prewriting (planning) and Editing/Proofreading (surface mechanics).',
        },
      },
      {
        heading: '4.4 Vocabulary Acquisition, Context Clues & Word Precision',
        keyTerms: ['Definition Context Clue', 'Contrast / Antonym Clue', 'Example Clue', 'Inference Clue', 'Word Precision', 'Commonly Confused Words'],
        content: 'When encountering an unfamiliar academic or clinical term on TEAS 7, decode meaning systematically using four Context Clue types: Definition/Restatement ("set off by commas, dashes, or \'meaning\'"), Synonym/Example ("such as," "including"), Contrast/Antonym ("unlike," "whereas," "yet," "although"), and Cause-Effect/Inference from the surrounding action. Watch high-yield confused pairs tested frequently in nursing writing: "compliment" (praise) vs. "complement" (completes/enhances); "principal" (main/head) vs. "principle" (rule/truth); "elicit" (draw out) vs. "illicit" (illegal); and "stationary" (still) vs. "stationery" (writing paper).',
        examples: [
          'In "Unlike his usually garrulous roommate, Devon remained quiet and concise during rounds," the contrast word "Unlike" reveals "garrulous" means overly talkative.',
          'Using "elicit" accurately: "Open-ended questions help the nurse elicit detailed symptom histories from hesitant patients."',
        ],
        nonExamples: [
          'Confusing "illicit" (unlawful) with "elicit" (evoke/draw out) turns a routine clinical history question into an accusation of crime.',
          'Guessing a word\'s meaning from a similar-sounding unrelated word while ignoring explicit "although" contrast clues in the sentence.',
        ],
        misconception: 'Skipping contrast words like "despite," "unlike," or "however" when scanning context clues, which flips an unfamiliar word\'s meaning to its exact antonym.',
        dataRows: [
          ['Contrast Clues', '"Unlike, although, yet, whereas" signal an OPPOSITE meaning', 'Ignoring "unlike" and picking a synonym of the adjacent word'],
          ['Elicit vs. Illicit', 'Elicit = draw out (verb); Illicit = illegal/forbidden (adj)', 'Writing "illicit a patient history" in a nursing assessment'],
          ['Principal vs. Principle', 'Principal = primary/school head; Principle = fundamental rule', 'Writing "ethical principals" instead of "ethical principles"'],
        ],
        retrieval: [
          'In "Although the initial rash looked benign, the biopsy confirmed a malignant lesion," what contrast clue defines "benign"?',
          'Distinguish "compliment" from "complement" in a clinical teamwork sentence.',
        ],
        transfer: 'Cover the mystery word, predict a plain replacement using surrounding logic/contrast words, and match the closest answer choice.',
        check: {
          prompt: 'Read: "Despite the pharmacy\'s stringent storage rules, one technician left the temperature-sensitive vaccine unrefrigerated." Based on the contrast word "Despite," what does "stringent" mean?',
          choices: [
            'Strict and rigorous',
            'Careless and informal with zero written documentation standards',
            'Temporary and optional depending on daily shift convenience',
            'Expensive and outdated compared to modern digital equipment',
          ],
          answerIndex: 0,
          rationale: '"Despite" signals contrast between the rules and the careless mistake of leaving a vaccine unrefrigerated, proving that "stringent" means strict, tight, and rigorous.',
        },
      },
      {
        heading: '4.5 Medical Greek & Latin Prefixes, Root Words & Suffixes',
        keyTerms: ['Prefix (Hyper/Hypo/Brady/Tachy)', 'Root Word (Cardi/Hemat/Nephr/Pneum)', 'Suffix (-itis / -ectomy / -ology / -pathy)', 'Combining Vowel (o)', 'Anatomical Etymology', 'Morphological Decoding'],
        content: 'Medical terminology breaks down predictably into Prefix (beginning modifier: hyper- high, hypo- low, brady- slow, tachy- fast, a-/an- without, dys- difficult/painful, poly- many, sub- under), Root Word (core body part or substance: cardi- heart, hemat- blood, nephr-/ren- kidney, hepat- liver, pneum-/pulmon- lung, neur- nerve, oste- bone, derm- skin, gastr- stomach), and Suffix (ending condition/procedure: -itis inflammation, -ectomy surgical removal, -otomy cutting into, -scopy visual exam, -pathy disease, -megaly enlargement, -emia blood condition, -algia pain). Always decode medical compounds from the SUFFIX backward to the prefix and root!',
        examples: [
          'Decoding "bradycardia" from suffix/root/prefix: -ia (condition) + cardi (heart) + brady- (slow) = abnormally slow heart rate.',
          'Decoding "hepatomegaly" -> -megaly (enlargement) + hepat/o (liver) = abnormal enlargement of the liver; "nephrectomy" -> surgical removal of a kidney.',
        ],
        nonExamples: [
          'Confusing "-ectomy" (surgical removal/excision) with "-otomy" (surgical incision/cutting into) or "-ostomy" (creating a permanent opening) distorts operative procedures.',
          'Mistaking "hyperglycemia" (high blood sugar) for "hypoglycemia" (low blood sugar) reverses critical emergency prefixes.',
        ],
        misconception: 'Reading medical terms strictly left-to-right instead of starting with the SUFFIX (-itis, -ectomy, -pathy) and then reading prefix + root.',
        dataRows: [
          ['Vital Prefixes', 'Brady=slow | Tachy=fast | Hyper=high | Hypo=low | Dys=painful', 'Reversing brady- (slow) and tachy- (fast) heart rates'],
          ['High-Yield Roots', 'Cardi=heart | Hepat=liver | Nephr=kidney | Hemat=blood | Oste=bone', 'Confusing hepat- (liver) with hemat- (blood)'],
          ['Surgical Suffixes', '-ectomy=remove | -otomy=incise | -ostomy=opening | -itis=inflam', 'Equating tracheotomy (incision) with tracheostomy (opening)'],
        ],
        retrieval: [
          'Decode "dyspnea," "osteomalacia," and "hematuria" using their Greek/Latin morphemes.',
          'What is the difference between "appendicitis" and "appendectomy"?',
        ],
        transfer: 'Split any unfamiliar medical word into Prefix | Root | Suffix and translate Suffix FIRST ("-itis = inflammation of ...").',
        check: {
          prompt: 'Using Greek and Latin word parts, what clinical condition is described by the compound medical term "polyneuropathy"?',
          choices: [
            'Disease of multiple nerves',
            'Surgical excision of a single blocked coronary heart vessel',
            'Acute bacterial inflammation confined strictly to the liver capsule',
            'Visual endoscopic examination of the lower urinary bladder wall',
          ],
          answerIndex: 0,
          rationale: 'Breaking the term down from the suffix: -pathy (disease) + neur/o (nerve) + poly- (many/multiple) = disease affecting multiple peripheral nerves.',
        },
      },
    ],
  },
];

function buildTeasDiagrams(chapters) {
  const specs = [
    {
      id: 'teas7-diag-01',
      unit: 1,
      secIdx: 0,
      title: 'TEAS 7 Reading Evidence Pyramid & Source Evaluation Map',
      caption: 'Distinguishes Topic, Main Idea, Supporting Details, Primary vs. Secondary sources, and Fact vs. Opinion.',
      asciiDiagram: [
        'READING HIERARCHY:   [TOPIC (1-3 words)]',
        '                             |',
        '                     [MAIN IDEA (Central Complete Claim)]',
        '                        /              |              \\',
        '               [Detail 1]          [Detail 2]      [Detail 3]',
        '',
        'CRITICAL CHECKS:  Fact (verifiable) vs. Opinion (best/should/unfair)',
        '                  Primary (original study/diary) vs. Secondary (textbook/review)',
        '                  Chronology: "Prior to B, do A"  -->  Step 1 = A, Step 2 = B',
      ].join('\n'),
      altText: 'Diagram linking Topic at the top to Main Idea and three Supporting Details below, paired with quick checks for Fact vs. Opinion, Primary vs. Secondary sources, and chronological signal words.',
      keyTakeaways: [
        'Never mistake one narrow Supporting Detail for the overarching Main Idea of a multi-paragraph passage.',
        'Original clinical studies and eyewitness records are Primary Sources; textbooks and summaries are Secondary Sources.',
      ],
    },
    {
      id: 'teas7-diag-02',
      unit: 2,
      secIdx: 3,
      title: 'TEAS 7 Clinical Metric, Household & Temperature Conversion Ladder',
      caption: 'Summarizes exact conversion factors for mass, volume, length, temperature, and percent change.',
      asciiDiagram: [
        'METRIC SCALE (x1,000 steps):  1 kg = 1,000 g  |  1 g = 1,000 mg  |  1 mg = 1,000 mcg',
        '                              1 L  = 1,000 mL |  1 m = 100 cm    |  1 cm = 10 mm',
        'CLINICAL BRIDGES:             1 kg = 2.2 lb   |  1 in = 2.54 cm',
        'HOUSEHOLD VOLUME:             1 tsp = 5 mL | 1 tbsp = 15 mL | 1 oz = 30 mL | 1 cup = 240 mL',
        'TEMPERATURE:                  F = 1.8(C) + 32    |    C = (F - 32) / 1.8',
        'PERCENT CHANGE:               ((New - Original) / Original) x 100%',
      ].join('\n'),
      altText: 'Reference chart of metric 1,000-fold steps, clinical bridges (1 kg = 2.2 lb, 1 in = 2.54 cm), household liquid volumes (tsp 5 mL, tbsp 15 mL, oz 30 mL, cup 240 mL), temperature formulas, and Percent Change.',
      keyTakeaways: [
        'Divide pounds by 2.2 to obtain kilograms (kg is always smaller than lb); convert °C to °F via 1.8(°C) + 32.',
        'Always divide Percent Change by the ORIGINAL starting value, never the final value.',
      ],
    },
    {
      id: 'teas7-diag-03',
      unit: 3,
      secIdx: 0,
      title: 'Human Cardiopulmonary Blood Flow Circuit & Core Chemistry Checks',
      caption: 'Traces deoxygenated vs. oxygenated blood through all four heart valves alongside pH and cell division.',
      asciiDiagram: [
        '[Body Veins] -> Vena Cava -> [RA] -(Tricuspid)-> [RV] -(Pulm Valve)-> Pulm Artery (DeO2)',
        '                                                                             |',
        '[Body Arteries] <- Aorta <-(Aortic)- [LV] <-(Mitral)- [LA] <- Pulm Veins (O2) <- [LUNGS]',
        '',
        'CELL & CHEM QUICK KEYS:',
        '  Mitosis = 2 identical diploid (46)  |  Meiosis = 4 unique haploid gametes (23)',
        '  pH Scale (0-14): <7 Acid, 7 Neutral, >7 Base  |  Each 1 pH step = 10x [H+] change',
        '  Cardiac Output = HR x SV  |  Vital Capacity = TV + IRV + ERV  |  M1V1 = M2V2',
      ].join('\n'),
      altText: 'Cardiopulmonary circuit diagram tracing blood from Vena Cava through Right Atrium, Tricuspid Valve, Right Ventricle, Pulmonary Valve, Pulmonary Artery to Lungs, returning via Pulmonary Veins through Left Atrium, Mitral Valve, Left Ventricle, Aortic Valve, and Aorta, plus Mitosis/Meiosis and pH log-scale keys.',
      keyTakeaways: [
        'Pulmonary Arteries carry DEOXYGENATED blood to the lungs; Pulmonary Veins return OXYGENATED blood to the Left Atrium.',
        'Every 1-unit shift on the pH scale equals a 10-fold change in hydrogen-ion [H+] concentration.',
      ],
    },
    {
      id: 'teas7-diag-04',
      unit: 4,
      secIdx: 4,
      title: 'Medical Etymology Decoder & TEAS 7 Grammar Mechanics Matrix',
      caption: 'Demonstrates suffix-first medical word decoding alongside semicolon, colon, and agreement rules.',
      asciiDiagram: [
        'MEDICAL WORD DECODER (Read SUFFIX first -> Prefix -> Root):',
        '  [PREFIX: Modifier]  +  [ROOT: Organ/Body]  +  [SUFFIX: Condition/Procedure]',
        '  hyper- (high)          cardi (heart)          -itis (inflammation)',
        '  hypo-  (low)           hepat (liver)          -ectomy (surgical removal)',
        '  brady- (slow)          nephr (kidney)         -otomy (incision) / -ostomy (opening)',
        '  tachy- (fast)          hemat (blood)          -pathy (disease)  / -megaly (enlarged)',
        '',
        'GRAMMAR GUARDRAILS:  Clause 1 ; Clause 2  |  Complete Clause : List',
        '                     Cross out "of/with" phrases before matching Subject + Verb!',
      ].join('\n'),
      altText: 'Matrix showing how Prefix + Root + Suffix combine in medical terms (with examples hyper/hypo/brady/tachy, cardi/hepat/nephr/hemat, -itis/-ectomy/-otomy/-pathy) plus semicolon, colon, and subject-verb agreement rules.',
      keyTakeaways: [
        'Decode compound medical words starting from the Suffix, then Prefix and Root (e.g., hepatomegaly = enlargement of the liver).',
        'Cross out prepositional phrases to locate the true grammatical subject before choosing a singular or plural verb.',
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
  TEAS_CHAPTER_SPECS,
  buildTeasDiagrams,
};
