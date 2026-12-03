'use strict';

// Study layers for ATI TEAS 7 Native Learning Library:
// 4 quickReference, 30 glossary, 6 misconceptionRemediationPlaybooks,
// 4 unscored TEAS 7 Strategy & Diagnostic workshops, 20 flashcards (back >= 80c),
// 4 memoryAids, 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 timed practiceForms.

const { TEAS_UNITS, TOPIC_SPECS, unitReferences } = require('./teas_7_blueprint.cjs');

function chId(unitNum) {
  return `teas7-ch-${String(unitNum).padStart(2, '0')}`;
}

function unitId(unitNum) {
  return TEAS_UNITS[unitNum - 1].id;
}

function buildTeasStudyLayers(chapters, items) {
  // 1. Quick Reference Cards (4 — 1 per section)
  const quickReference = [
    {
      id: 'teas7-qr-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Reading Quick Reference: Main Idea, Sequences, Bias & Source Credibility',
      formulas: [
        'Hierarchy: Topic (1-3 words) -> Main Idea (full central claim) -> Supporting Details (evidence/stats).',
        'Chronology Check: "Do A prior to B" = Step 1 A, Step 2 B; check chart titles, units, and footnotes first.',
      ],
      decisionRules: [
        'Primary Source = original study/eyewitness data; Secondary Source = textbook, review, or news summary.',
        'Verifiable Fact = testable true/false; Opinion = "best, worst, should"; Correlation never proves Causation alone.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'teas7-qr-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Mathematics Quick Reference: Conversions, Proportions, Geometry & Stats',
      formulas: [
        '1 kg = 2.2 lb | 1 in = 2.54 cm | 1 tsp = 5 mL | 1 tbsp = 15 mL | 1 oz = 30 mL | 1 cup = 240 mL.',
        '°F = 1.8(°C) + 32 | °C = (°F - 32)/1.8 | % Change = ((New - Orig)/Orig) x 100% | Circle A = pi*r^2.',
      ],
      decisionRules: [
        'Multiplying or dividing an inequality by a NEGATIVE number strictly flips the inequality sign!',
        'Sort data before finding Median; outliers pull Mean toward the long tail (Right skew: Mean > Median).',
      ],
      references: unitReferences(2),
    },
    {
      id: 'teas7-qr-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Science Quick Reference: Human A&P, Genetics, Chemistry & Experimental Design',
      formulas: [
        'CO = HR x SV | Vital Capacity = TV + IRV + ERV | MAP = (SBP + 2*DBP) / 3 | M1V1 = M2V2.',
        'pH (0-14): 1 unit step = 10x [H+] change | Monohybrid Aa x Aa = 3:1 phenotype (75% dom / 25% rec).',
      ],
      decisionRules: [
        'Blood Flow: RA -> Tricuspid -> RV -> Pulm Artery (DeO2) -> Lungs -> Pulm Veins (O2) -> LA -> Mitral -> LV -> Aorta.',
        'Mitosis = 2 identical 2n (46) somatic cells; Meiosis = 4 unique n (23) gametes; DRY MIX (Dep=Y, Indep=X).',
      ],
      references: unitReferences(3),
    },
    {
      id: 'teas7-qr-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'English Quick Reference: Punctuation, Agreement & Medical Root Etymology',
      formulas: [
        'Semicolon: Complete Clause ; Complete Clause | Colon: Complete Clause : List or Explanation.',
        'Medical Decoding: Read SUFFIX first -> Prefix -> Root (e.g., brady- slow, tachy- fast, -ectomy remove).',
      ],
      decisionRules: [
        'Cross out intervening prepositional phrases ("of/with/in") to match the true Subject and Verb.',
        'Its = possessive (no apostrophe!), It\'s = it is; Affect = verb, Effect = noun; Revising = structure, Editing = mechanics.',
      ],
      references: unitReferences(4),
    },
  ];

  // 2. Glossary (30 terms — distributed cleanly across all 4 sections)
  const glossarySpecs = [
    [1, 'Main Idea vs. Topic', 'Topic names the broad 1-3 word subject, whereas Main Idea states the author\'s full central claim supported across the passage.'],
    [1, 'Objective Summary', 'Condensed restatement of a passage\'s central thesis and key supporting points written neutrally without outside opinions.'],
    [1, 'Primary vs. Secondary Source', 'Primary sources provide original firsthand data or eyewitness accounts (clinical trial, diary); secondary sources analyze or summarize them (textbook).'],
    [1, 'Connotation vs. Denotation', 'Denotation is a word\'s literal dictionary meaning, whereas connotation captures its positive or negative emotional overtone.'],
    [1, 'Correlation vs. Causation', 'Observing two variables change together (correlation) does not establish that one directly causes the other without controlled evidence.'],
    [1, 'Index vs. Glossary', 'An Index lists alphabetical page numbers at the back of a book, while a Glossary defines specialized technical vocabulary.'],
    [2, 'Order of Operations (PEMDAS)', 'Precedence sequence executing Parentheses, Exponents, Multiplication/Division left-to-right, and Addition/Subtraction left-to-right.'],
    [2, 'Inequality Sign Reversal', 'Algebraic rule requiring the inequality symbol to flip direction whenever both sides are multiplied or divided by a negative number.'],
    [2, 'Percent Change', 'Relative change formula ((New - Original) / Original) x 100% always measured against the original starting baseline.'],
    [2, 'Dimensional Analysis', 'Unit-cancellation conversion technique chaining equivalence fractions (such as 1 kg = 2.2 lb and 1 oz = 30 mL) to convert measures accurately.'],
    [2, 'Mean, Median, Mode & Range', 'Descriptive statistics capturing arithmetic average (outlier-sensitive), sorted middle value (outlier-resistant), most frequent value, and Max - Min spread.'],
    [2, 'Skewness', 'Asymmetry of a distribution named for its long tail—right-skewed data pulls the Mean above the Median, while left-skewed pulls Mean below Median.'],
    [3, 'Sinoatrial (SA) Node', 'Natural electrical pacemaker in the right atrium initiating each heartbeat before impulses travel through the AV node and Purkinje fibers.'],
    [3, 'Cardiac Output (CO)', 'Volume of blood pumped per minute by one ventricle, calculated as Heart Rate (bpm) multiplied by Stroke Volume (mL/beat).'],
    [3, 'Alveoli', 'Microscopic thin-walled pulmonary air sacs surrounded by capillaries where O2 and CO2 exchange passively across the respiratory membrane.'],
    [3, 'Osteoblast vs. Osteoclast', 'Bone remodeling cells where Osteoblasts build new mineralized bone matrix and Osteoclasts resorb (break down) bone to release calcium.'],
    [3, 'Nephron', 'Microscopic functional kidney unit performing glomerular filtration, selective tubular reabsorption, and secretion to regulate fluid balance and urine.'],
    [3, 'Negative Feedback Loop', 'Homeostatic regulatory mechanism (such as insulin/glucagon or thyroid TSH) that counteracts deviations to restore a physiological set point.'],
    [3, 'Innate vs. Adaptive Immunity', 'Innate immunity offers rapid non-specific defense (skin, phagocytes, inflammation), while Adaptive immunity builds specific B-cell antibody and T-cell memory.'],
    [3, 'Mitosis vs. Meiosis', 'Mitosis produces two genetically identical diploid (46) somatic cells; Meiosis produces four genetically unique haploid (23) gametes.'],
    [3, 'Transcription & Translation', 'Gene expression steps copying DNA into mRNA in the nucleus (Transcription, substituting Uracil) and decoding mRNA into protein at ribosomes (Translation).'],
    [3, 'Logarithmic pH Scale', '0-14 acidity measure (-log10[H+]) where pH < 7 is acidic, 7 is neutral, > 7 is basic, and every 1-unit shift represents a 10-fold [H+] change.'],
    [3, 'Catalyst / Enzyme', 'Substance or biological protein accelerating chemical reaction rates by lowering Activation Energy without being permanently consumed.'],
    [3, 'Independent vs. Dependent Variable', 'Experimental roles where the Independent Variable is deliberately manipulated (x-axis) and the Dependent Variable is the measured outcome (y-axis).'],
    [4, 'Comma Splice', 'Punctuation error joining two complete independent clauses with only a comma—repaired via semicolon, period, or comma plus FANBOYS conjunction.'],
    [4, 'Dangling Modifier', 'Introductory descriptive phrase lacking a clear logical subject immediately following the comma (e.g., "Running late, the chart fell").'],
    [4, 'Subject-Verb Agreement', 'Grammatical matching of singular/plural subjects with verbs after ignoring intervening prepositional phrases such as "of the patients."'],
    [4, 'Revising vs. Editing', 'Writing stages distinguishing big-picture structure, unity, and clarity changes (Revising) from surface spelling, grammar, and punctuation fixes (Editing).'],
    [4, 'Medical Prefix & Root Morphemes', 'Greek/Latin modifiers (brady- slow, tachy- fast, hyper- high, hypo- low) combined with organ roots (cardi-, hepat-, nephr-, hemat-).'],
    [4, 'Medical Surgical Suffixes', 'Word endings defining clinical procedures or states: -itis (inflammation), -ectomy (removal), -otomy (incision), -ostomy (opening), -pathy (disease).'],
  ];
  const glossary = glossarySpecs.map(([u, term, definition], idx) => ({
    id: `teas7-gl-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(u),
    chapterId: chId(u),
    term,
    definition,
    references: unitReferences(u),
  }));

  // 3. Misconception Remediation Playbooks (6)
  const misconceptionRemediationPlaybooks = [
    {
      id: 'teas7-play-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Separating Main Idea, Outside Knowledge & Chronological Traps',
      misconception: 'Picking a true outside fact or single narrow statistic as a passage\'s Main Idea, or misreading "prior to" step order.',
      diagnosticSignal: 'Missed items in topics 1.1, 1.2, or 1.5 introducing external assumptions or inverted sequence steps.',
      remediationSteps: [
        'Distinguish broad Topic (1-3 words), Main Idea (full thesis covering ALL paragraphs), and single Supporting Details.',
        'Number procedural directions chronologically ("Prior to B, do A" -> 1: A, 2: B) before checking answer options.',
        'Eliminate any inference choice that relies on real-world medical trivia absent from the passage text.',
      ],
      targetItemIds: items.filter((i) => i.topicIds.includes('1.1') || i.topicIds.includes('1.2')).slice(0, 6).map((i) => i.id),
      references: unitReferences(1),
    },
    {
      id: 'teas7-play-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Eliminating PEMDAS, Inequality Sign-Flip & Percent-Change Errors',
      misconception: 'Running multiplication before left-placed division, forgetting to flip <= when dividing by negatives, or dividing percent change by the New value.',
      diagnosticSignal: 'Errors in topics 2.1, 2.2, or 2.3 on order of operations, negative inequalities, or percent increase/decrease.',
      remediationSteps: [
        'Execute Multiplication/Division strictly LEFT-to-RIGHT and Addition/Subtraction strictly LEFT-to-RIGHT.',
        'Circle negative coefficients on inequalities—dividing or multiplying by a negative ALWAYS reverses the inequality arrow.',
        'Anchor Percent Change strictly to the ORIGINAL starting value: ((New - Original) / Original) x 100%.',
      ],
      targetItemIds: items.filter((i) => i.topicIds.includes('2.1') || i.topicIds.includes('2.2') || i.topicIds.includes('2.3')).slice(0, 6).map((i) => i.id),
      references: unitReferences(2),
    },
    {
      id: 'teas7-play-03',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Mastering Clinical Unit Conversions, Radius Halving & Median Sorting',
      misconception: 'Multiplying lb by 2.2 instead of dividing, confusing tbsp (15 mL) with oz (30 mL), plugging diameter into pi*r^2, or skipping Median sorting.',
      diagnosticSignal: 'Missed items in topics 2.4 or 2.5 on metric/household/temperature conversions, circles, or statistics.',
      remediationSteps: [
        'Write unit-cancellation fractions explicitly: kg = lb / 2.2; 1 tsp = 5 mL, 1 tbsp = 15 mL, 1 oz = 30 mL, 1 cup = 240 mL.',
        'Check temperature sanity: human body temp is 37°C = 98.6°F via °F = 1.8(°C) + 32.',
        'Always halve diameter to obtain radius r before using pi*r^2, and always sort numbers ascending before finding Median.',
      ],
      targetItemIds: items.filter((i) => i.topicIds.includes('2.4') || i.topicIds.includes('2.5')).slice(0, 6).map((i) => i.id),
      references: unitReferences(2),
    },
    {
      id: 'teas7-play-04',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Untangling Cardiopulmonary Flow, Respiratory Mechanics & Organ Functions',
      misconception: 'Assuming Pulmonary Arteries carry oxygenated blood, thinking the diaphragm moves up on inhalation, or swapping Osteoblasts and Osteoclasts.',
      diagnosticSignal: 'Missed items in topics 3.1 or 3.2 reversing blood oxygenation, breathing pressure, or endocrine/immune cells.',
      remediationSteps: [
        'Trace the four-valve loop: RA -> Tricuspid -> RV -> Pulm Artery (DeO2) -> Lungs -> Pulm Veins (O2) -> LA -> Mitral -> LV -> Aorta.',
        'Apply Boyle\'s Law: diaphragm contracts DOWN -> volume UP -> thoracic pressure DROPS -> air enters lungs.',
        'Use cues: OsteoBlasts Build / OsteoClasts Crush; B-cells make antibodies (Humoral); Small Intestine absorbs nutrients.',
      ],
      targetItemIds: items.filter((i) => i.topicIds.includes('3.1') || i.topicIds.includes('3.2')).slice(0, 6).map((i) => i.id),
      references: unitReferences(3),
    },
    {
      id: 'teas7-play-05',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Conquering Genetics, Logarithmic pH, Catalysts & Experimental Variables',
      misconception: 'Treating pH shifts linearly instead of powers of 10, leaving Thymine in mRNA, or swapping Independent and Dependent variables.',
      diagnosticSignal: 'Missed items in topics 3.3, 3.4, or 3.5 involving Punnett squares, pH/molarity, or experimental design.',
      remediationSteps: [
        'Substitute Uracil (U) for Thymine (T) during Transcription (DNA -> mRNA) and distinguish Mitosis (2x46) from Meiosis (4x23).',
        'Compute pH acidity ratios as 10^(pH_high - pH_low) and dilutions via M1V1 = M2V2; catalysts strictly lower Activation Energy.',
        'Apply DRY MIX (Dependent/Responding = Y-axis; Manipulated/Independent = X-axis) and isolate ONE variable per test.',
      ],
      targetItemIds: items.filter((i) => i.topicIds.includes('3.3') || i.topicIds.includes('3.4') || i.topicIds.includes('3.5')).slice(0, 6).map((i) => i.id),
      references: unitReferences(3),
    },
    {
      id: 'teas7-play-06',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Fixing Comma Splices, Prepositional Agreement Traps & Medical Suffixes',
      misconception: 'Using "it\'s" as possessive, matching verbs to prepositional objects, or confusing -ectomy, -otomy, and -ostomy.',
      diagnosticSignal: 'Missed items across Section 4 on punctuation, subject-verb agreement, revision stages, or medical roots.',
      remediationSteps: [
        'Check both sides of every semicolon for complete clauses, and expand "it\'s" to "it is" to prevent possessive apostrophe errors.',
        'Cross out prepositional phrases ("of the charts") before matching singular/plural Subject and Verb.',
        'Decode compound medical words starting from the SUFFIX (-itis inflammation, -ectomy removal, -otomy incision, -ostomy opening).',
      ],
      targetItemIds: items.filter((i) => i.domainId === unitId(4)).slice(0, 6).map((i) => i.id),
      references: unitReferences(4),
    },
  ];

  // 4. Unscored TEAS 7 Strategy & Diagnostic Workshops (4 — 100% unique fields)
  const constructedResponseWorkshops = [
    {
      id: 'teas7-ws-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Workshop 1: Clinical Passage Evidence & Author Purpose Audit',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 20,
      prompt: 'You are reviewing a 3-paragraph community health flyer funded by a sleep-supplement vendor claiming its herbal gummies "dramatically cure insomnia in every shift worker" based on a 12-person customer survey, alongside a 2025 peer-reviewed nursing trial (n = 480) showing structured cognitive-behavioral sleep routines cut sleep-onset latency by 38%.',
      taskParts: [
        '(a) Contrast the Author\'s Purpose, Tone, and Primary vs. Secondary evidence quality of both documents',
        '(b) Identify two specific indicators of commercial Bias or logical fallacy (sample size / correlation-causation / loaded language) in the vendor flyer',
        '(c) Draft a 3-sentence Objective Summary of the peer-reviewed trial free of personal opinion or unsupported outside claims',
      ],
      planningFrame: [
        'Purpose & Source Audit: Vendor flyer = Persuasive commercial ad with loaded language ("dramatically cure"); 2025 clinical trial = Informative Primary Source (original randomized data, n = 480)',
        'Bias & Fallacy Flags: Undisclosed commercial profit incentive, Hasty Generalization from tiny self-selected survey (n = 12), and absolute claim ("every shift worker") lacking a control group',
        'Objective Summary Rule: State Topic (shift-worker insomnia), Main Idea (behavioral sleep routines reduce onset latency by 38%), and neutral key evidence without adding personal recommendations',
      ],
      successCriteria: [
        'Accurately labels the vendor flyer as Persuasive with commercial bias and the 2025 study as an Informative Primary Source',
        'Pinpoints loaded language, tiny sample size (n = 12), and financial conflict of interest as credibility flaws',
        'Writes a concise, neutral summary anchored strictly to the 2025 trial facts without outside assumptions',
      ],
      sampleOutline: [
        '1. Purpose & Evidence Comparison: The vendor flyer seeks to persuade buyers using a tiny 12-person survey, whereas the 2025 nursing study provides peer-reviewed primary experimental evidence across 480 participants.',
        '2. Bias & Fallacy Critique: Commercial ownership, absolute diction ("every shift worker"), and an uncontrolled 12-person sample expose commercial bias and hasty generalization.',
        '3. Neutral Summary: In a 2025 study of 480 adults, structured cognitive-behavioral sleep routines lowered sleep-onset latency by 38%, demonstrating measurable improvement without supplemental medication.',
      ],
      commonPitfalls: [
        'Labeling the supplement flyer "Informative" merely because it quotes the number 12',
        'Injecting outside advice ("Nurses should ban all supplements") into an Objective Summary',
        'Confusing a textbook summary with a Primary Source original clinical trial',
      ],
      references: unitReferences(1),
    },
    {
      id: 'teas7-ws-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Workshop 2: Multi-Step Metric & Dosage Ratio Drill Sheet',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 20,
      prompt: 'A pediatric clinic intake nurse evaluates a 44-lb child with a fever of 39.0°C who drank 1.5 cups of electrolyte solution plus 2 teaspoons of oral suspension (concentration 100 mg per 5 mL). Clinic intake volume rose from 160 visits last month to 200 visits this month.',
      taskParts: [
        '(a) Convert the child\'s weight into kilograms (1 kg = 2.2 lb) and temperature into degrees Fahrenheit (°F = 1.8°C + 32) using dimensional analysis',
        '(b) Compute total oral fluid intake in mL (1 cup = 240 mL; 1 tsp = 5 mL) and total milligrams of medication delivered by 2 teaspoons',
        '(c) Calculate the clinic\'s exact Percent Increase in monthly visits and verify by checking against the original baseline',
      ],
      planningFrame: [
        'Weight & Temp Math: 44 lb / (2.2 lb/kg) = 20 kg (sanity check: kg < lb); °F = (1.8 x 39.0) + 32 = 70.2 + 32 = 102.2°F',
        'Fluid & Ratio Math: Fluid = (1.5 x 240 mL) + (2 x 5 mL) = 360 + 10 = 370 mL; Med volume = 10 mL -> Proportion 100 mg / 5 mL = x / 10 mL -> x = 200 mg',
        'Percent Increase: ((200 - 160) / 160) x 100% = (40 / 160) x 100% = 25% increase (divided by ORIGINAL 160, NOT 200!)',
      ],
      successCriteria: [
        'Divides 44 lb by 2.2 to obtain exactly 20 kg and computes exactly 102.2°F without reversing Celsius/Fahrenheit formulas',
        'Accurately totals 370 mL of oral fluid and sets up a unit-matched proportion yielding 200 mg of suspension',
        'Divides the 40-visit increase by the original 160 visits (25%) rather than dividing by the new 200 visits (20%)',
      ],
      sampleOutline: [
        '1. Anthropometric & Temp Conversions: Dividing 44 lb by 2.2 lb/kg gives 20 kg; applying 1.8(39.0) + 32 gives 102.2°F.',
        '2. Fluid & Suspension Totals: 1.5 cups (360 mL) plus 2 tsp (10 mL) equals 370 mL total fluid; at 100 mg / 5 mL, 10 mL delivers 200 mg.',
        '3. Clinic Growth Rate: (200 - 160) / 160 x 100% = 25% monthly visit increase.',
      ],
      commonPitfalls: [
        'Multiplying 44 lb x 2.2 = 96.8 kg instead of dividing to convert pounds to kilograms',
        'Confusing 1 teaspoon (5 mL) with 1 tablespoon (15 mL) and logging 30 mL instead of 10 mL',
        'Dividing 40 / 200 = 20% by using the New visit count in the Percent Change denominator',
      ],
      references: unitReferences(2),
    },
    {
      id: 'teas7-ws-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Workshop 3: Human Organ-System Integration Concept Map',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 25,
      prompt: 'During vigorous sprint exercise, a runner\'s heart rate climbs from 70 bpm to 140 bpm (stroke volume rises to 90 mL/beat), respiratory rate deepens via diaphragm contraction, lactic acid temporarily lowers blood pH from 7.4 toward 7.3, and sweating triggers ADH release.',
      taskParts: [
        '(a) Calculate Cardiac Output (CO = HR x SV) in L/min and trace blood flow from the Right Ventricle through the lungs to the Aorta',
        '(b) Explain how Boyle\'s Law diaphragm mechanics increase oxygen uptake at the Alveoli and how increased ventilation restores acid-base pH homeostasis',
        '(c) Trace how the Hypothalamus/Posterior Pituitary ADH negative feedback loop acts on Kidney Nephrons to conserve water during dehydration',
      ],
      planningFrame: [
        'Cardiopulmonary Math & Loop: CO = 140 bpm x 90 mL = 12,600 mL/min = 12.6 L/min; RV -> Pulm Valve -> Pulm Artery (DeO2) -> Alveoli -> Pulm Veins (O2) -> LA -> Mitral -> LV -> Aortic Valve -> Aorta',
        'Ventilation & pH Buffer: Diaphragm contracts DOWN -> thoracic volume UP -> intrapulmonary pressure DROPS -> air enters; blowing off acidic CO2 raises blood pH back toward 7.40',
        'Endocrine-Renal Feedback: Sweating raises blood osmolarity -> Hypothalamus signals Posterior Pituitary to release ADH -> renal Nephron collecting ducts insert aquaporins to reabsorb water',
      ],
      successCriteria: [
        'Computes exact Cardiac Output (12.6 L/min) and names Pulmonary Artery (deoxygenated) and Pulmonary Veins (oxygenated) accurately',
        'Correctly links downward diaphragm contraction to decreased intrathoracic pressure and alveolar gas diffusion',
        'Maps ADH release to renal Nephron collecting-duct water reabsorption as a Negative Feedback loop',
      ],
      sampleOutline: [
        '1. Cardiovascular Surge: At 140 bpm and 90 mL/beat, Cardiac Output hits 12.6 L/min as blood cycles from RV through Pulmonary Arteries to Alveoli and returns via Pulmonary Veins to LV/Aorta.',
        '2. Pulmonary & pH Compensation: Vigorous downward diaphragm contraction lowers thoracic pressure to pull air into alveoli while exhaling excess CO2 stabilizes blood pH near 7.4.',
        '3. Neuroendocrine-Renal Water Conservation: Elevated plasma osmolarity prompts ADH release from the posterior pituitary, directing kidney nephrons to reabsorb water and output concentrated urine.',
      ],
      commonPitfalls: [
        'Labeling Pulmonary Arteries as carrying oxygen-rich blood during pulmonary circulation',
        'Claiming the diaphragm moves upward during active inhalation',
        'Stating ADH is synthesized inside the kidney instead of the hypothalamus (stored/released by posterior pituitary)',
      ],
      references: unitReferences(3),
    },
    {
      id: 'teas7-ws-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Workshop 4: Medical Root-Word & Grammar Revision Clinic',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 20,
      prompt: 'Edit the following flawed clinical orientation note and decode its medical terms: "Walking down the hallway, the lab binder fell from Elena\'s arm, it\'s pages scattered everywhere. The box of blood tubes were labeled for patients with bradycardia, nephritis, and hepatomegaly. Furthermore, patients should be told how medications effect their daily energy."',
      taskParts: [
        '(a) Repair all four grammatical/mechanical errors (Dangling Modifier, Comma Splice, Apostrophe error, Subject-Verb Agreement, and Affect/Effect)',
        '(b) Decode "bradycardia," "nephritis," and "hepatomegaly" using suffix-first Greek/Latin morpheme analysis',
        '(c) Explain which fixes belong to the Revising stage versus the Editing/Proofreading stage and adapt one sentence into plain patient-friendly language',
      ],
      planningFrame: [
        'Grammar Repairs: (1) Dangling modifier -> "Walking down the hallway, Elena dropped the lab binder"; (2) Comma splice + apostrophe -> "; its pages scattered"; (3) Agreement -> "The box of blood tubes WAS labeled"; (4) Verb -> "affect their daily energy"',
        'Medical Etymology: bradycardia = condition (-ia) of slow (brady-) heart (cardi); nephritis = inflammation (-itis) of the kidney (nephr); hepatomegaly = enlargement (-megaly) of the liver (hepat/o)',
        'Revision vs. Editing & Audience: Surface spelling/apostrophe/agreement fixes = Editing; restructuring unclear sentences and translating jargon ("slow heartbeat, kidney swelling, enlarged liver") for patients = Revising',
      ],
      successCriteria: [
        'Eliminates the dangling modifier, comma splice, "it\'s" possessive error, plural verb "were" with singular "box," and noun "effect"',
        'Correctly translates all three Greek/Latin medical compounds starting from their suffixes',
        'Cleanly separates surface Editing from structural/audience-focused Revising',
      ],
      sampleOutline: [
        '1. Polished Clinical Note: "Walking down the hallway, Elena dropped the lab binder; its pages scattered everywhere. The box of blood tubes was labeled for patients with bradycardia, nephritis, and hepatomegaly. Furthermore, patients should understand how medications affect their daily energy."',
        '2. Root Decoding: Bradycardia = slow heart rate; Nephritis = kidney inflammation; Hepatomegaly = enlarged liver.',
        '3. Process & Plain-Language Adaptation: Fixing apostrophes, verb agreement, and "affect" constitutes Editing, whereas reorganizing clarity and replacing jargon with "slow heart rate" for patient brochures constitutes Revising.',
      ],
      commonPitfalls: [
        'Matching the verb "were" to the prepositional object "tubes" instead of singular subject "box"',
        'Confusing "hepat-" (liver) with "hemat-" (blood) when decoding hepatomegaly',
        'Leaving "it\'s" with an apostrophe for possessive ownership',
      ],
      references: unitReferences(4),
    },
  ];

  // 5. Flashcards (20 — 1 per topic, every back >= 80c)
  const flashcardSpecs = [
    [1, 'How do Topic, Main Idea, and Supporting Details differ in an ATI TEAS 7 passage?', 'Topic is the broad 1-3 word subject, Main Idea is the author\'s full central claim covering the passage, and Supporting Details are facts or examples proving that claim.'],
    [1, 'How do an Index and a Glossary differ, and how should you decode "prior to" in directions?', 'An Index lists alphabetical page numbers at the back while a Glossary defines technical terms; in "Do A prior to B," action A always happens chronologically first.'],
    [1, 'Contrast the four main Author\'s Purposes and explain Denotation versus Connotation.', 'Inform (neutral facts), Persuade (argue a stance), Instruct (step-by-step directions), and Entertain (story); Denotation is literal dictionary meaning while Connotation is emotional tone.'],
    [1, 'How do you tell a verifiable Fact from an Opinion and detect commercial Bias?', 'Facts are empirically testable true/false claims while Opinions use value words ("best, should"); Bias shows up through loaded language, omitted counterevidence, and financial conflicts.'],
    [1, 'Contrast Primary vs. Secondary sources and explain why Correlation does not prove Causation.', 'Primary sources present original firsthand data or eyewitness accounts (clinical trials, diaries) while Secondary sources summarize them (textbooks); co-occurring trends need controlled trials to prove cause.'],
    [2, 'State the exact PEMDAS precedence rules for Division/Multiplication and Fraction Division.', 'Parentheses -> Exponents -> Multiplication/Division strictly LEFT-to-RIGHT -> Addition/Subtraction LEFT-to-RIGHT; divide fractions by multiplying by the reciprocal ("keep, change, flip").'],
    [2, 'What critical algebraic rule applies when solving an inequality with a negative coefficient?', 'Multiplying or dividing both sides of an inequality by a NEGATIVE number strictly reverses (flips) the inequality symbol—always verify by plugging a test value back in.'],
    [2, 'Write the exact Percent Change formula and explain how sequential discounts and taxes combine.', 'Percent Change = ((New - Original) / Original) x 100%, always divided by Original; sequential percents multiply their factors (e.g., 20% off then 10% tax = 0.80 x 1.10 = 0.88).'],
    [2, 'Recite the clinical conversion bridges for kg/lb, inches/cm, household liquids (mL), and °C <-> °F.', '1 kg = 2.2 lb; 1 in = 2.54 cm; 1 tsp = 5 mL, 1 tbsp = 15 mL, 1 fl oz = 30 mL, 1 cup = 240 mL; °F = 1.8(°C) + 32 and °C = (°F - 32) / 1.8.'],
    [2, 'State Circle Area, Cylinder Volume, and how outliers shift Mean vs. Median in skewed data.', 'Circle Area = pi*r^2 (halve diameter!), Cylinder Vol = pi*r^2*h; Mean is pulled toward extreme outliers/long tail (Right skew: Mean > Median), whereas sorted Median resists outliers.'],
    [3, 'Trace blood through all 4 heart valves and explain how the diaphragm drives inhalation.', 'RA -> Tricuspid -> RV -> Pulmonary Valve -> Pulm Artery (DeO2) -> Lungs -> Pulm Veins (O2) -> LA -> Mitral -> LV -> Aortic Valve -> Aorta; diaphragm contracts DOWN to drop thoracic pressure.'],
    [3, 'Contrast Insulin vs. Glucagon, Nephron function, and Innate vs. Adaptive Immunity.', 'Insulin (beta cells) lowers glucose while Glucagon (alpha cells) raises it; Nephrons filter blood at the Glomerulus; Innate is fast non-specific defense while Adaptive builds B-cell antibodies and T-cell memory.'],
    [3, 'Compare Mitosis vs. Meiosis and contrast Transcription with Translation.', 'Mitosis yields 2 identical diploid (46) somatic cells while Meiosis yields 4 unique haploid (23) gametes; Transcription copies DNA -> mRNA (with Uracil) in the nucleus, and Translation builds proteins at ribosomes.'],
    [3, 'Explain Atomic Number vs. Mass Number, the logarithmic pH scale, Molarity, and Catalysts.', 'Atomic Number = protons (element ID), Mass = protons + neutrons; every 1-unit pH drop equals a 10x jump in [H+]; M = mol/L (M1V1 = M2V2); Catalysts speed reactions by lowering Activation Energy.'],
    [3, 'Differentiate Independent Variable, Dependent Variable, Control Group, and Confounding Variables.', 'Independent Variable is manipulated (x-axis), Dependent Variable is measured (y-axis), Control Group provides a placebo/baseline, and Confounding Variables occur when two factors vary simultaneously.'],
    [4, 'Contrast Semicolon vs. Colon usage, Its vs. It\'s, and Affect vs. Effect.', 'Semicolons join two complete clauses while Colons follow a complete clause to introduce a list; "its" is possessive (no apostrophe!), "it\'s" = it is; "affect" is usually a verb, "effect" a noun.'],
    [4, 'How do you fix Prepositional Subject-Verb traps and Dangling Modifiers?', 'Cross out intervening prepositional phrases ("of the tubes") to match the true Subject and Verb, and place the actor performing an introductory participial phrase immediately after the comma.'],
    [4, 'Distinguish Revising from Editing in the writing process and explain Audience Adaptation.', 'Revising improves macro structure, unity, transitions, and clarity, whereas Editing fixes surface spelling, punctuation, and grammar; match formal clinical register for peers and plain terms for patients.'],
    [4, 'Name the four Context Clue types and distinguish "elicit/illicit" plus "principal/principle."', 'Definition, Synonym/Example, Contrast/Antonym ("unlike/despite"), and Inference; "elicit" draws out (verb) vs. "illicit" illegal; "principal" primary/head vs. "principle" fundamental rule.'],
    [4, 'Decode brady-, tachy-, hyper-, hypo-, hepat-, nephr-, -itis, -ectomy, -otomy, and -ostomy.', 'Brady=slow, tachy=fast, hyper=high, hypo=low; hepat=liver, nephr=kidney; -itis=inflammation, -ectomy=surgical removal, -otomy=incision, -ostomy=creating an opening (decode suffix first!).'],
  ];
  const flashcards = flashcardSpecs.map(([u, front, back], idx) => ({
    id: `teas7-fc-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(u),
    chapterId: chId(u),
    topicId: TOPIC_SPECS[idx].id,
    front,
    back,
    references: unitReferences(u),
  }));

  // 6. Memory Aids (4 — 1 per section)
  const memoryAids = [
    {
      id: 'teas7-ma-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'TEAS Reading Purpose & Source Recall Cue',
      mnemonic: 'PIE-I Guides Purpose; Primary Produces Data, Secondary Summarizes',
      explanation: 'Persuade, Inform, Entertain, Instruct anchor Author\'s Purpose; Primary sources hold original firsthand studies or eyewitness records while Secondary sources (textbooks, reviews) synthesize them.',
      references: unitReferences(1),
    },
    {
      id: 'teas7-ma-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Clinical Liquid & Negative-Inequality Mnemonic',
      mnemonic: '5-15-30-240 Fills Teaspoon to Cup; Divide by Negative, Flip the Arrow',
      explanation: '1 tsp = 5 mL, 1 tbsp = 15 mL, 1 fl oz = 30 mL, 1 cup = 240 mL (and 1 kg = 2.2 lb); whenever multiplying or dividing an inequality by a negative number, strictly reverse the inequality sign.',
      references: unitReferences(2),
    },
    {
      id: 'teas7-ma-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Heart Valves, Bone Cells & Scientific Variables Mnemonic',
      mnemonic: 'Try Pulling My Aorta; Blasts Build, Clasts Crush; DRY MIX Plots Science',
      explanation: 'Tricuspid -> Pulmonary -> Mitral -> Aortic trace heart valves in flow order; Osteoblasts build bone while Osteoclasts resorb it; Dependent/Responding = Y-axis, Manipulated/Independent = X-axis.',
      references: unitReferences(3),
    },
    {
      id: 'teas7-ma-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'RAVEN Affect/Effect & Suffix-First Medical Etymology Cue',
      mnemonic: 'RAVEN Splits Affect/Effect; Decode Medical Words From the Suffix Back',
      explanation: 'Remember Affect Verb, Effect Noun (RAVEN); read medical compounds backward starting at the suffix (-itis inflammation, -ectomy removal, -pathy disease) followed by prefix and root.',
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
      id: `teas7-route-${t.id.replace('.', '-')}`,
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
  const studySessionPlans = [
    { id: 'teas7-sess-01', title: 'Session 1: Main Ideas, Summaries & Procedural Sequences', domainIds: [unitId(1)], chapterIds: [chId(1)], durationMinutes: 35, itemIds: items.slice(0, 23).map((i) => i.id) },
    { id: 'teas7-sess-02', title: 'Session 2: Text Craft, Bias Detection & Evidence Integration', domainIds: [unitId(1)], chapterIds: [chId(1)], durationMinutes: 40, itemIds: items.slice(23, 55).map((i) => i.id) },
    { id: 'teas7-sess-03', title: 'Session 3: Arithmetic, PEMDAS, Linear Equations & Inequalities', domainIds: [unitId(2)], chapterIds: [chId(2)], durationMinutes: 40, itemIds: items.slice(55, 78).map((i) => i.id) },
    { id: 'teas7-sess-04', title: 'Session 4: Proportions, Clinical Conversions, Geometry & Stats', domainIds: [unitId(2)], chapterIds: [chId(2)], durationMinutes: 45, itemIds: items.slice(78, 110).map((i) => i.id) },
    { id: 'teas7-sess-05', title: 'Session 5: Human A&P I (Cardiopulmonary, Neuro, Musculoskeletal)', domainIds: [unitId(3)], chapterIds: [chId(3)], durationMinutes: 40, itemIds: items.slice(110, 126).map((i) => i.id) },
    { id: 'teas7-sess-06', title: 'Session 6: Human A&P II (Endocrine, GI, Renal, Immune & Skin)', domainIds: [unitId(3)], chapterIds: [chId(3)], durationMinutes: 40, itemIds: items.slice(126, 142).map((i) => i.id) },
    { id: 'teas7-sess-07', title: 'Session 7: Cell Biology, Mitosis/Meiosis & Punnett Genetics', domainIds: [unitId(3)], chapterIds: [chId(3)], durationMinutes: 35, itemIds: items.slice(142, 156).map((i) => i.id) },
    { id: 'teas7-sess-08', title: 'Session 8: General Chemistry (pH, Molarity) & Scientific Reasoning', domainIds: [unitId(3)], chapterIds: [chId(3)], durationMinutes: 40, itemIds: items.slice(156, 180).map((i) => i.id) },
    { id: 'teas7-sess-09', title: 'Session 9: Punctuation, Clauses, Agreement & Clinical Revision', domainIds: [unitId(4)], chapterIds: [chId(4)], durationMinutes: 35, itemIds: items.slice(180, 200).map((i) => i.id) },
    { id: 'teas7-sess-10', title: 'Session 10: Vocabulary Precision & Greek/Latin Medical Etymology', domainIds: [unitId(4)], chapterIds: [chId(4)], durationMinutes: 35, itemIds: items.slice(200, 220).map((i) => i.id) },
  ];

  // 9. Spaced Review Plans (4 — 1 per section)
  const spacedReviewPlans = TEAS_UNITS.map((u, idx) => ({
    id: `teas7-spaced-0${idx + 1}`,
    domainId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review: ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.domainId === u.id).map((f) => f.id),
    checkIds: chapters[idx].knowledgeChecks.map((k) => k.id),
  }));

  // 10. Unit Review Routes (4 — 1 per section)
  const unitReviewRoutes = TEAS_UNITS.map((u, idx) => ({
    id: `teas7-unit-route-0${idx + 1}`,
    domainId: u.id,
    chapterId: chapters[idx].id,
    title: `Complete ${u.shortLabel} Mastery Route`,
    sectionIds: chapters[idx].sections.map((s) => s.id),
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    workshopId: constructedResponseWorkshops[idx].id,
    itemIds: items.filter((i) => i.domainId === u.id).map((i) => i.id),
  }));

  // 11. Review Ladders (3)
  const reviewLadders = [
    {
      id: 'teas7-ladder-01',
      title: 'Tier 1 — Core TEAS 7 Reading, Unit Bridges, Organ Systems & Grammar Recall',
      difficultyFilter: 'foundational',
      itemIds: items.filter((i) => i.difficulty === 'foundational').map((i) => i.id),
    },
    {
      id: 'teas7-ladder-02',
      title: 'Tier 2 — Applied Proportions, Conversions, Genetics, Chemistry & Revision',
      difficultyFilter: 'intermediate',
      itemIds: items.filter((i) => i.difficulty === 'intermediate').map((i) => i.id),
    },
    {
      id: 'teas7-ladder-03',
      title: 'Tier 3 — Complex Multi-Step Clinical Math, Physiology Integration & Rhetoric',
      difficultyFilter: 'advanced',
      itemIds: items.filter((i) => i.difficulty === 'advanced').map((i) => i.id),
    },
  ];

  // 12. Timed Practice Forms (3 — mirroring TEAS 7 section timing)
  const practiceForms = [
    {
      id: 'teas7-form-01',
      title: 'Timed TEAS 7 Simulation Form A (70 Section-Weighted Items — 85 min)',
      timedMinutes: 85,
      officialExam: false,
      itemIds: [
        ...items.slice(0, 18),
        ...items.slice(55, 73),
        ...items.slice(110, 132),
        ...items.slice(180, 192),
      ].map((i) => i.id),
    },
    {
      id: 'teas7-form-02',
      title: 'Timed TEAS 7 Simulation Form B (70 Section-Weighted Items — 85 min)',
      timedMinutes: 85,
      officialExam: false,
      itemIds: [
        ...items.slice(18, 36),
        ...items.slice(73, 91),
        ...items.slice(132, 154),
        ...items.slice(192, 204),
      ].map((i) => i.id),
    },
    {
      id: 'teas7-form-03',
      title: 'Timed TEAS 7 Comprehensive Capstone Block (80 Items — 95 min)',
      timedMinutes: 95,
      officialExam: false,
      itemIds: [
        ...items.slice(36, 55),
        ...items.slice(91, 110),
        ...items.slice(154, 180),
        ...items.slice(204, 220),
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

module.exports = { buildTeasStudyLayers };
