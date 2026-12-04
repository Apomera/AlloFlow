#!/usr/bin/env node
'use strict';

// Study layers for hesi-a2-foundation-pilot:
// 5 quickReference, 30 glossary, 6 misconceptionRemediationPlaybooks,
// 4 unique unscored HESI A2 nursing-entrance workshops, 20 source-reviewed flashcards (>= 80c),
// 5 memoryAids, 20 topicDiagnosticRoutes, 10 studySessionPlans, 5 spacedReviewPlans,
// 5 unitReviewRoutes, 3 reviewLadders, and 3 timed 60-item practiceForms.

const { HESI_A2_UNITS, TOPIC_SPECS, unitReferences } = require('./hesi_a2_blueprint.cjs');

function buildHesiA2StudyLayers(chapters, items) {
  const quickReference = [
    {
      id: 'hesi-a2-qr-01',
      domainId: HESI_A2_UNITS[0].id,
      chapterId: chapters[0].id,
      title: 'Domain 1: HESI A2 Clinical Conversions, Military Time & Safe Dosage Sheet',
      summary: 'High-speed unit bridges, Roman numerals, 24-hour clock rules, and D/H x V / IV infusion equations.',
      entries: [
        'Volume & I&O: 1 tsp = 5 mL | 1 tbsp = 15 mL | 1 fl oz = 30 mL | 1 cup (8 oz) = 240 mL | 1 pt = 480 mL | 1 qt = 960 mL.',
        'Weight, Length & Temp: kg = lb ÷ 2.2 (1 lb = 16 oz) | 1 in = 2.54 cm | °F = 1.8(°C) + 32 | °C = (°F - 32) ÷ 1.8.',
        'Military & Roman: 0000 = 12:00 a.m. | 1200 = 12:00 p.m. | PM > 12:59 adds 1200 | IV=4, IX=9, XL=40, XC=90, CD=400, CM=900.',
        'Dosing Math: Match units first -> (Desired ÷ Have) × Vehicle | Pump mL/hr = mL ÷ hr | Drip gtt/min = (mL × gtt/mL) ÷ min.',
      ],
    },
    {
      id: 'hesi-a2-qr-02',
      domainId: HESI_A2_UNITS[1].id,
      chapterId: chapters[1].id,
      title: 'Domain 2: Health-Science Passage Analysis, Inference & Rhetoric Guide',
      summary: 'Umbrella main-idea testing, chronological sequence reconstruction, fact vs. opinion, and evidence-bound inference.',
      entries: [
        'Main Idea vs. Detail: Main idea spans ALL paragraphs; eliminate single-paragraph statistics and extreme universal claims.',
        'Fact vs. Opinion: Facts are empirically checkable; opinions use subjective value words (best, ideal, unfair, should).',
        'Inference Rule: Combine explicit passage premises conservatively; reject outside assumptions and emotional leaps.',
        'Purpose & Tone: Clinical texts aim to Inform (objective/analytical), Instruct (imperative steps), or Persuade (policy should/must).',
      ],
    },
    {
      id: 'hesi-a2-qr-03',
      domainId: HESI_A2_UNITS[2].id,
      chapterId: chapters[2].id,
      title: 'Domain 3: HESI Medical Vocabulary, Affixes & Clinical Grammar Matrix',
      summary: 'Top confusable clinical terms, Greek/Latin word parts, pronoun case, and modifier/clause rules.',
      entries: [
        'Clinical Pairs: patent (open) vs. occluded (blocked) | discrete (separate) vs. discreet (private) | supine (back) vs. prone (stomach).',
        'Affixes: dysphagia (swallowing) vs. dysphasia (speech) | -ectomy (removal), -ostomy (stoma opening), -otomy (incision).',
        'Usage & Case: affect (verb/demeanor) vs. effect (result noun) | lie/lay/lain (recline) vs. lay/laid (place) | between you and me.',
        'Sentence Hygiene: Fix comma splices with `.`, `, + FANBOYS`, or `; however,`; place the true doer noun right after opening -ing phrases.',
      ],
    },
    {
      id: 'hesi-a2-qr-04',
      domainId: HESI_A2_UNITS[3].id,
      chapterId: chapters[3].id,
      title: 'Domain 4: Organ Systems, Blood Flow, Nephron & Endocrine Homeostasis',
      summary: 'Cardiac chamber/valve circuit, neuroendocrine feedback pairs, respiratory mechanics, and GI/renal physiology.',
      entries: [
        'Heart & Lungs: Vena Cava -> RA -> Tricuspid -> RV -> Pulmonic -> Pulm. Art (deox) -> Lungs -> Pulm. Veins (ox) -> LA -> Mitral -> LV -> Aorta.',
        'Endocrine Loops: Insulin (↓ glucose) vs. Glucagon (↑ glucose) | PTH (↑ Ca2+) vs. Calcitonin (↓ Ca2+) | ADH (CD water) & Aldosterone (↑ Na+, ↓ K+).',
        'Neuro & Muscle: Depolarize = Na+ in, Repolarize = K+ out | Medulla = vital HR/RR, Cerebellum = balance | Tendon = M-to-B, Ligament = B-to-B.',
        'GI & Renal: Liver makes bile, Gallbladder stores it, Small Intestine absorbs nutrients | Nephron PCT reabsorbs 100% of filtered glucose.',
      ],
    },
    {
      id: 'hesi-a2-qr-05',
      domainId: HESI_A2_UNITS[4].id,
      chapterId: chapters[4].id,
      title: 'Domain 5: Cell Biology, Genetics, Stoichiometry, Tonicity & pH Sheet',
      summary: 'ATP stages, mitosis vs. meiosis, Punnett genetics, subatomic counts, molarity dilutions, and acid-base buffering.',
      entries: [
        'Energetics & Division: Glycolysis (cytosol, 2 ATP) -> Krebs (matrix, 2 ATP) -> ETC (cristae, ~28–34 ATP, O2 acceptor) | Mitosis = 2×2n, Meiosis = 4×n.',
        'Tonicity & Transcription: Hypotonic -> RBC swells/lysis, 0.9% NaCl -> isotonic, Hypertonic -> crenation | RNA uses U (never T) paired with DNA A.',
        'Atoms & Bonds: Protons = Z, Neutrons = A - Z, Cation (+) lost e- | Electronegativity peaks at F | Hydrogen bonds link H to F, O, or N.',
        'Solutions & pH: M = mol ÷ L | M1V1 = M2V2 | pH = -log10[H+] (1 unit = 10x [H+]) | Arterial blood pH 7.35–7.45 buffered by H2CO3 / HCO3-.',
      ],
    },
  ];

  const glossaryRaw = [
    ['Leading Zero Rule', 'Medication safety convention requiring a zero before decimal doses less than one (0.25 mg, never .25 mg) and omitting trailing zeros (2 mg, never 2.0 mg).', 0],
    ['Military Time', '24-hour clock notation (0000 to 2359) eliminating a.m./p.m. ambiguity in clinical charting; midnight is 0000 and afternoon hours add 1200.', 0],
    ['Dimensional Analysis', 'Unit-factor calculation method aligning conversion fractions so unwanted units cancel diagonally until only the target unit remains.', 0],
    ['Drop Factor', 'Tubing calibration constant (gtt/mL, such as 10, 15, or 20 macrodrip and 60 microdrip) used to calculate gravity IV flow rates in gtt/min.', 0],
    ['Implied Main Idea', 'Central thesis of a passage synthesized across all paragraphs when no single sentence states the complete overarching claim.', 1],
    ['Evidence-Bound Inference', 'Unstated conclusion that follows directly from explicit premises in a clinical text without outside speculation.', 1],
    ['Objective Tone', 'Neutral, matter-of-fact authorial attitude presenting clinical mechanisms or study results without emotional bias.', 1],
    ['Patent', 'HESI clinical vocabulary adjective meaning open, clear, and unobstructed, as in a patent airway or intravenous catheter.', 2],
    ['Insidious', 'Gradual, subtle disease onset that progresses with minimal early warning signs before clinical damage becomes apparent.', 2],
    ['Labile', 'Rapidly fluctuating or unstable, such as labile blood pressure or labile emotional affect.', 2],
    ['Dysphagia', 'Difficulty or discomfort in swallowing (distinct from dysphasia, which denotes impaired speech comprehension or production).', 2],
    ['Dangling Modifier', 'Introductory verbal phrase whose true grammatical actor is missing or displaced after the comma, creating unintended clinical meaning.', 2],
    ['Comma Splice', 'Grammatical error joining two independent clauses with only a comma (or with comma + conjunctive adverb like however without a semicolon).', 2],
    ['Sagittal Plane', 'Vertical anatomical plane dividing the body into right and left portions (midsagittal divides into equal halves).', 3],
    ['Osteoclast', 'Multinucleated bone-resorbing cell stimulated by parathyroid hormone (PTH) to break down matrix and release calcium into blood.', 3],
    ['Medulla Oblongata', 'Inferior brainstem region housing vital autonomic centers governing heart rate, vasomotor blood pressure, and respiratory rhythm.', 3],
    ['Antidiuretic Hormone (ADH)', 'Hypothalamic hormone released from the posterior pituitary that inserts aquaporins into renal collecting ducts to conserve water.', 3],
    ['Aldosterone', 'Adrenal cortex mineralocorticoid activated by RAAS that increases distal-tubule sodium (and water) reabsorption while excreting potassium.', 3],
    ['Mitral (Bicuspid) Valve', 'Left atrioventricular heart valve preventing backflow from the left ventricle into the left atrium during ventricular systole.', 3],
    ['Pulmonary Surfactant', 'Lipoprotein mixture secreted by Type II alveolar pneumocytes that lowers surface tension and prevents alveolar collapse during expiration.', 3],
    ['Proximal Convoluted Tubule (PCT)', 'First tubular nephron segment after Bowman capsule that reabsorbs 100% of filtered glucose and amino acids plus ~65% of water and Na+.', 3],
    ['Bile', 'Amphipathic fluid produced by the liver and stored in the gallbladder that mechanically emulsifies dietary lipids for pancreatic lipase.', 3],
    ['Osmosis', 'Passive diffusion of water across a selectively permeable membrane from lower solute concentration toward higher solute concentration.', 4],
    ['Crenation', 'Osmotic shriveling of red blood cells placed in a hypertonic extracellular solution as water exits the cytoplasm.', 4],
    ['Oxidative Phosphorylation', 'Inner-mitochondrial-membrane ATP synthesis coupling the electron transport chain (with O2 as final electron acceptor) to chemiosmosis.', 4],
    ['Meiosis', 'Two-stage reduction division producing four genetically distinct haploid gametes (n = 23), featuring crossing over during Prophase I.', 4],
    ['Codominance', 'Inheritance pattern in which heterozygotes fully and simultaneously express both alleles, exemplified by human AB blood group antigens.', 4],
    ['Isotope', 'Atoms of the same element sharing an identical proton count (atomic number Z) while differing in neutron count and mass number (A).', 4],
    ['Molarity (M)', 'Solution concentration unit defined as moles of dissolved solute divided by total liters of solution (mol/L).', 4],
    ['Bicarbonate Buffer System', 'Primary extracellular blood buffer pair (H2CO3 / HCO3-) maintaining human arterial blood pH within the narrow homeostatic range of 7.35 to 7.45.', 4],
  ];

  const glossary = glossaryRaw.map(([term, definition, uIdx], idx) => ({
    id: `hesi-a2-gloss-${String(idx + 1).padStart(2, '0')}`,
    term,
    definition,
    domainId: HESI_A2_UNITS[uIdx].id,
    chapterId: chapters[uIdx].id,
  }));

  const misconceptionRemediationPlaybooks = [
    {
      id: 'hesi-a2-play-01',
      domainId: HESI_A2_UNITS[0].id,
      chapterId: chapters[0].id,
      title: 'Preventing Unit-Mismatch & Pound-to-Kilogram Inversion Errors in Dosage Math',
      misconception: 'Multiplying pounds by 2.2 instead of dividing, treating 8 oz weight as 0.8 lb, or dividing Desired by Have before matching mg and mcg.',
      diagnosticSignal: 'Missed HESI1.3 and HESI1.4 items yielding 1,000x liquid dose errors or 4.84x pediatric weight overdoses.',
      remediationSteps: [
        'Convert ounces of weight to pounds by dividing by 16 first (8 oz = 0.5 lb), then divide total pounds by 2.2 so kg is always roughly half of lb.',
        'Convert Desired and Have to the exact same mass unit (1 g = 1,000 mg; 1 mg = 1,000 mcg) before computing (D ÷ H) × Vehicle.',
        'Check time denominators: electronic IV pumps divide by hours (mL/hr), whereas gravity tubing divides by total minutes (gtt/min, rounded to whole drops).',
      ],
    },
    {
      id: 'hesi-a2-play-02',
      domainId: HESI_A2_UNITS[1].id,
      chapterId: chapters[1].id,
      title: 'Separating True Supporting Details from Umbrella Main Ideas & Valid Inferences',
      misconception: 'Selecting a single-paragraph statistic as the main idea or choosing speculative causal claims on inference questions.',
      diagnosticSignal: 'Errors on HESI2.1 and HESI2.3 picking narrow factual sentences or choices containing unsupported absolutes (always, never, proves all).',
      remediationSteps: [
        'Apply the umbrella test: verify the main-idea candidate encompasses every paragraph rather than summarizing only Paragraph 1 or 2.',
        'On inference questions, combine two explicit sentences in the text and favor cautious, directly entailed wording over dramatic external leaps.',
        'Judge author tone strictly by diction (objective, analytical, instructional) rather than the clinical severity of the disease discussed.',
      ],
    },
    {
      id: 'hesi-a2-play-03',
      domainId: HESI_A2_UNITS[2].id,
      chapterId: chapters[2].id,
      title: 'Eliminating Pronoun-Case, Lie/Lay & Dangling-Modifier Traps in Clinical Syntax',
      misconception: 'Using subjective "I" after prepositions ("between you and I"), swapping "lying/laying", or placing non-human objects after introductory -ing phrases.',
      diagnosticSignal: 'Missed HESI3.2–HESI3.4 grammar items involving compound pronouns, conjunctive adverbs, or opening participial phrases.',
      remediationSteps: [
        'Cover the first noun in a compound phrase ("between [the nurse and] me") and remember prepositions ALWAYS take objective pronouns (me, him, her, us, them, whom).',
        'Test opening -ing/-ed modifiers immediately: the very first noun after the comma MUST be the person or structure performing that action.',
        'Use a semicolon before and a comma after conjunctive adverbs joining two independent clauses (`; however,`, `; therefore,`).',
      ],
    },
    {
      id: 'hesi-a2-play-04',
      domainId: HESI_A2_UNITS[3].id,
      chapterId: chapters[3].id,
      title: 'Untangling Pulmonary Vessel Oxygenation, Heart Valves & Endocrine Pairs',
      misconception: 'Assuming pulmonary arteries carry oxygenated blood, reversing mitral/tricuspid sides, or confusing liver bile production with gallbladder storage.',
      diagnosticSignal: 'Errors on HESI4.2–HESI4.4 tracing cardiopulmonary blood flow, ADH vs. aldosterone renal action, or GI accessory organs.',
      remediationSteps: [
        'Anchor vessel names by direction: Arteries carry blood Away from the heart (pulmonary arteries carry deoxygenated blood to lungs; pulmonary veins return oxygenated blood to LA).',
        'Use "Try Before You Buy": Right AV = Tricuspid; Left AV = Bicuspid (Mitral) feeding the thick-walled systemic left ventricle.',
        'Pair kidney hormones cleanly: ADH inserts water channels alone (diluting serum Na+), whereas Aldosterone reabsorbs Na+ (with water) while secreting K+.',
      ],
    },
    {
      id: 'hesi-a2-play-05',
      domainId: HESI_A2_UNITS[4].id,
      chapterId: chapters[4].id,
      title: 'Mastering RBC Osmotic Tonicity, Mitosis vs. Meiosis & RNA Transcription',
      misconception: 'Reversing hypotonic swelling vs. hypertonic crenation, leaving Thymine (T) inside transcribed mRNA, or confusing Prophase I with mitosis.',
      diagnosticSignal: 'Missed HESI5.1 and HESI5.2 items on IV fluid shifts, ploidy counts, or codon transcription.',
      remediationSteps: [
        'Use "HYPO = Hippo" and "Salt sucks": hypotonic baths push water INTO cells (hemolysis); hypertonic baths pull water OUT (crenation).',
        'Eliminate any RNA choice containing Thymine (T): DNA A pairs with RNA U, DNA T pairs with RNA A, and C <-> G antiparallel.',
        'Contrast cell division outcomes: Mitosis yields 2 identical diploid (2n = 46) somatic cells; Meiosis yields 4 unique haploid (n = 23) gametes.',
      ],
    },
    {
      id: 'hesi-a2-play-06',
      domainId: HESI_A2_UNITS[4].id,
      chapterId: chapters[4].id,
      title: 'Solving Cation Electron Counts, Molarity Dilutions & Logarithmic pH Shifts',
      misconception: 'Adding electrons for positive cations, forgetting mL-to-L conversion in molarity, or treating the pH scale as linear instead of 10x per unit.',
      diagnosticSignal: 'Errors on HESI5.3 and HESI5.4 items calculating ion electrons, M1V1 = M2V2 water added, or [H+] fold differences.',
      remediationSteps: [
        'Subtract positive charge from atomic number Z to count cation electrons (Ca2+ with Z=20 has 18 e-; Cl- with Z=17 has 18 e-).',
        'Convert mL to L (÷ 1,000) before M = mol ÷ L, and notice whether dilution stems ask for total final volume V2 or added water (V2 - V1).',
        'Compute [H+] ratios as 10^(|pH1 - pH2|): pH 2 vs. pH 5 differs by 10^3 = 1,000-fold in hydrogen-ion concentration.',
      ],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'hesi-a2-wk-01',
      domainId: HESI_A2_UNITS[0].id,
      chapterId: chapters[0].id,
      title: 'Workshop 1: Pediatric Weight-Based Dosing, Reconstitution & 8-Hour Shift I&O Audit',
      prompt: 'A pediatric client weighing 39 lb 10 oz (`39.625 lb` -> round kg to hundredths during intermediate steps or keep exact until final tenth) is prescribed amoxicillin-clavulanate `40 mg/kg/day` PO divided `q12h`. Pharmacy supplies an oral suspension labeled `200 mg / 5 mL`. In addition, during the `0700–1500` shift the child drinks `4 fl oz` water, `1/2` of an `8-oz` cup of apple juice, and `2 tsp` oral medication, and receives `250 mL` normal saline IV over `2 hours`. Show every conversion, single-dose mL volume, IV pump rate (`mL/hr`), and total `0700–1500` fluid intake (`mL`).',
      planningFrame: [
        'Step 1 (Anthropometric Conversion): Convert `10 oz` weight (`10 ÷ 16 = 0.625 lb`) -> `39.625 lb ÷ 2.2 = 18.01 kg` (`~18 kg`).',
        'Step 2 (24-Hour & Single-Dose mg): Multiply `18.01 kg × 40 mg/kg/day = 720.45 mg/day`, then divide by `2` doses (`q12h`) = `360.2 mg/dose`.',
        'Step 3 (Suspension mL & Shift I&O): Compute `(360.2 mg ÷ 200 mg) × 5 mL = 9.0 mL/dose`, IV pump `250 ÷ 2 = 125 mL/hr`, and sum oral + IV mL.',
      ],
      successCriteria: [
        'Converts `10 oz` body weight accurately using `16 oz/lb` (`39.625 lb`, NOT `39.10 lb`) and divides by `2.2` to obtain `~18.01 kg`.',
        'Divides daily `40 mg/kg/day` allowance into two `q12h` doses (`~360 mg/dose`) before applying `(D ÷ H) × V = 9 mL` per dose (using leading/no-trailing zero rules).',
        'Computes IV pump rate `125 mL/hr` and sums total shift intake: `120 mL` water (`4 × 30`) + `120 mL` juice (`0.5 × 240`) + `10 mL` med (`2 × 5`) + `250 mL` IV = `500 mL`.',
      ],
      commonPitfalls: [
        'Writing `39 lb 10 oz` as `39.1 lb` or multiplying pounds by `2.2` instead of dividing.',
        'Giving the entire 24-hour `720 mg` daily total at a single `q12h` administration (`2x` overdose!).',
        'Forgetting to include the `250 mL` IV infusion or `10 mL` liquid medication vehicle inside total shift fluid intake.',
      ],
      selfCheck: [
        'Did I divide ounces of weight by 16 and pounds by 2.2?',
        'Did I divide `mg/kg/day` by 2 for `q12h` dosing before calculating `mL`?',
        'Did I omit trailing zeros (`9 mL`, not `9.0 mL`) on the final clinical charting line?',
      ],
      sampleOutline: [
        'Weight & Dose Math: `39 + 10/16 = 39.625 lb ÷ 2.2 = 18.01 kg`; `18.01 × 40 = 720.4 mg/day ÷ 2 = 360.2 mg/dose`; `(360.2 ÷ 200) × 5 mL = 9 mL` PO q12h.',
        'IV Pump Rate: `250 mL ÷ 2 hr = 125 mL/hr`.',
        'Shift Total Intake (`0700–1500`): `120 mL (water) + 120 mL (juice) + 10 mL (2 tsp med) + 250 mL (IV NS) = 500 mL` total intake.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'hesi-a2-wk-02',
      domainId: HESI_A2_UNITS[1].id,
      chapterId: chapters[1].id,
      title: 'Workshop 2: Health-Science Passage Deconstruction & Clear Clinical Handoff Rewrite',
      prompt: 'Read the clinical brief: *"Although routine urinary catheterization simplifies hourly output measurement in critically ill patients, each indwelling day elevates catheter-associated urinary tract infection (CAUTI) risk by 3% to 7%. Consequently, nurse-driven removal protocols empower bedside staff to discontinue catheters without waiting for morning rounds whenever strict clinical indications—such as acute urinary retention or sacral stage IV pressure-injury protection—have resolved. Units adopting daily nurse-led necessity audits reduced CAUTI incidence by 42% over twelve months; clearly, nurse-led checklists represent the noblest innovation in modern hospital administration."* (1) State the objective umbrella main idea, (2) distinguish one verifiable fact from the single opinion clause, and (3) rewrite the flawed handoff note *"Checking the Foley bag at 1400, cloudy urine was seen between the charge nurse and I, however, the patient laid calm"* in error-free clinical English.',
      planningFrame: [
        'Part 1 (Umbrella Main Idea): Unite CAUTI daily risk, indication-based nurse removal protocols, and measured infection reduction in one neutral sentence.',
        'Part 2 (Fact vs. Opinion): Isolate empirical statistics (`3%–7%/day`, `42% reduction`) from the superlative value claim (`"noblest innovation"`).',
        'Part 3 (Syntax Rewrite): Fix dangling modifier (`Checking...`), preposition case (`between ... me`), comma splice (`; however,`), and `lay` past tense (`lay calmly`).',
      ],
      successCriteria: [
        'States an umbrella main idea covering CAUTI risk and nurse-driven removal efficacy without importing the final opinion clause.',
        'Correctly identifies `"each indwelling day elevates CAUTI risk by 3% to 7%"` (or `"42% reduction"`) as verifiable fact and `"noblest innovation..."` as subjective opinion.',
        'Eliminates all four grammar errors in the handoff sentence: names the observer after the opening participial phrase, changes `I -> me`, fixes `, however,` with `; however,`, and uses `lay calmly`.',
      ],
      commonPitfalls: [
        'Selecting the single `3%–7%` statistic alone as the passage main idea.',
        'Leaving `, however,` as a comma splice or writing `"was laying"` instead of past-tense `"lay"` + adverb `"calmly"`.',
      ],
      selfCheck: [
        'Does my main idea span both the problem (CAUTI risk per catheter day) and the evidence-based nursing protocol?',
        'Did I verify the noun immediately following my opening `-ing` phrase is the clinician who checked the bag?',
      ],
      sampleOutline: [
        'Main Idea: Daily nurse-driven urinary catheter necessity audits and timely removal significantly reduce preventable CAUTI rates in hospitalized patients.',
        'Fact vs. Opinion: Fact = `"Units adopting daily nurse-led necessity audits reduced CAUTI incidence by 42% over twelve months"`; Opinion = `"noblest innovation in modern hospital administration."`',
        'Corrected Handoff: `"Checking the Foley bag at 1400, the charge nurse and I observed cloudy urine; however, the patient lay calmly."` (`or "the observation was shared between the charge nurse and me"`).',
      ],
      references: unitReferences(2),
    },
    {
      id: 'hesi-a2-wk-03',
      domainId: HESI_A2_UNITS[3].id,
      chapterId: chapters[3].id,
      title: 'Workshop 3: Cardiopulmonary Oxygen Transport & Hypovolemic RAAS-ADH Compensation Trace',
      prompt: 'A trauma patient arrives with acute blood loss (`HR = 115 bpm`, `Stroke Volume = 40 mL/beat`, `BP = 86/58 mmHg`). (1) Calculate current Cardiac Output (`L/min`) and trace an erythrocyte from the inferior vena cava to the ascending aorta naming all four chambers, four valves, and pulmonary vessels with oxygenation status; (2) trace how the kidneys, lungs, adrenal cortex, and posterior pituitary cooperate via RAAS and ADH to restore blood volume and arterial pressure.',
      planningFrame: [
        'Part 1A (Cardiac Output): Compute `CO = 115 bpm × 40 mL = 4,600 mL/min = 4.6 L/min`.',
        'Part 1B (12-Stop Anatomical Circuit): Trace `IVC -> RA -> Tricuspid -> RV -> Pulmonic -> Pulmonary Arteries (deox) -> Alveolar Capillaries -> Pulmonary Veins (ox) -> LA -> Mitral -> LV -> Aortic Valve -> Aorta`.',
        'Part 2 (Neuroendocrine Loop): Trace `↓ Renal perfusion -> JG Renin -> Angiotensin I -> Pulmonary ACE -> Angiotensin II -> Vasoconstriction + Adrenal Aldosterone (↑ DCT Na+/H2O, ↓ K+) + Posterior Pituitary ADH (↑ Collecting Duct aquaporins)`.',
      ],
      successCriteria: [
        'Computes exact `CO = 4,600 mL/min (4.6 L/min)` and sequences all four cardiac valves (`Tricuspid, Pulmonic, Mitral/Bicuspid, Aortic`) without reversal.',
        'Explicitly labels **pulmonary arteries as deoxygenated** and **pulmonary veins as oxygenated**.',
        'Distinguishes **Aldosterone** (`adrenal cortex -> DCT Na+ & water reabsorption + K+ excretion`) from **ADH** (`hypothalamus/posterior pituitary -> collecting duct free-water reabsorption`).',
      ],
      commonPitfalls: [
        'Swapping the tricuspid (right) and mitral/bicuspid (left) valves or calling pulmonary arteries oxygenated.',
        'Attributing ADH synthesis to the kidney or confusing aldosterone K+ excretion with K+ retention.',
      ],
      selfCheck: [
        'Did I convert `4,600 mL/min` cleanly into `4.6 L/min`?',
        'Did I name pulmonary capillary **ACE** converting Angiotensin I to Angiotensin II?',
      ],
      sampleOutline: [
        'Cardiac Output & Circuit: `CO = 115 × 40 = 4,600 mL/min (4.6 L/min)`; `IVC -> RA -> Tricuspid -> RV -> Pulmonic SL -> Pulmonary Arteries (deoxygenated) -> Alveoli -> Pulmonary Veins (oxygenated) -> LA -> Mitral (Bicuspid) -> LV -> Aortic SL -> Ascending Aorta`.',
        'RAAS Cascade: Renal juxtaglomerular cells release **renin** -> cleaves hepatic angiotensinogen to **Angiotensin I** -> lung **ACE** produces **Angiotensin II** -> systemic arteriolar vasoconstriction + **adrenal cortex aldosterone** (`DCT Na+ and osmotic water retention, K+ secretion`).',
        'Posterior Pituitary Synergy: Hypothalamic osmoreceptors/baroreceptors trigger **ADH (vasopressin)** release -> inserts aquaporin channels in renal **collecting ducts** -> concentrates urine and restores intravascular volume.',
      ],
      references: unitReferences(4),
    },
    {
      id: 'hesi-a2-wk-04',
      domainId: HESI_A2_UNITS[4].id,
      chapterId: chapters[4].id,
      title: 'Workshop 4: IV Solution Molarity/Tonicity, Arterial Acid-Base Buffer & Genetic Risk Analysis',
      prompt: 'Complete three pre-nursing laboratory analyses: (1) Pharmacy dilutes `40 mL` of `2.5 M` potassium chloride concentrate to a final volume of `500 mL`—calculate final molarity (`M2`), volume of sterile diluent added, and explain why concentrated electrolyte solutions must NEVER be infused hypertonically into peripheral RBCs; (2) A COPD patient retains `CO2`, shifting arterial blood pH from `7.40` toward `7.25`—write the carbonic acid–bicarbonate equilibrium reaction, state the direction it shifts (`Le Chatelier`), and compare `[H+]` between `pH 7` and `pH 5`; (3) Cross a carrier mother for X-linked recessive hemophilia A (`XHXh`) with an unaffected father (`XHY`) to determine exact probabilities among sons and among daughters.',
      planningFrame: [
        'Part 1 (Dilution & Tonicity): Solve `M1V1 = M2V2` (`2.5 × 40 = M2 × 500 -> M2 = 0.20 M`), `500 - 40 = 460 mL` diluent, and describe hypertonic crenation + cardiac arrest hazard.',
        'Part 2 (Acid-Base & Log pH): Write `CO2 + H2O <-> H2CO3 <-> H+ + HCO3-`, show hypercapnia shifts equilibrium right (`↑ H+ -> respiratory acidosis`), and compute `10^(7-5) = 100x` `[H+]`.',
        'Part 3 (X-Linked Punnett): Cross `XHXh × XHY` -> `XHXH, XHXh, XHY, XhY` (`50%` of sons affected, `0%` of daughters affected / `50%` carrier daughters).',
      ],
      successCriteria: [
        'Calculates `M2 = 0.20 M` and `460 mL` added diluent, explaining osmotic water efflux (**crenation**) in hypertonic media.',
        'Writes reversible `CO2 + H2O <-> H2CO3 <-> H+ + HCO3-`, identifies rightward shift raising `[H+]` (respiratory acidosis, compensated renally by retaining `HCO3-`), and calculates `100-fold` `[H+]` difference.',
        'Separates sex-specific probabilities accurately (`50%` of sons have hemophilia `XhY`; `0%` of daughters have hemophilia while `50%` of daughters are carriers `XHXh`).',
      ],
      commonPitfalls: [
        'Reporting `500 mL` as the volume of water *added* instead of `500 - 40 = 460 mL`.',
        'Treating `pH 7` to `pH 5` as a `2x` or `20x` `[H+]` change instead of `10^2 = 100x`.',
        'Confusing *"50% of sons"* (`1/2` of boys) with *"50% of all children"* (`1/4 = 25%` of total offspring).',
      ],
      selfCheck: [
        'Did I check `M1V1 = M2V2` (`2.5 × 40 = 100` matches `0.20 × 500 = 100`)?',
        'Did I distinguish probability *among sons* (`50%`) from probability *among all pregnancies* (`25%`)?',
      ],
      sampleOutline: [
        'Dilution & Osmosis: `M2 = (2.5 M × 40 mL) ÷ 500 mL = 0.20 M`; add `460 mL` diluent; hypertonic extracellular fluid pulls intracellular water out of erythrocytes causing **crenation** (and concentrated IV K+ causes lethal myocardial depolarization).',
        'Buffer & pH Math: `CO2 + H2O <-> H2CO3 <-> H+ + HCO3-`; retained `CO2` drives equilibrium right by Le Chatelier\'s principle, elevating `[H+]` and lowering arterial pH below `7.35` (respiratory acidosis); `pH 5` has `10^(7-5) = 100` times higher `[H+]` than `pH 7`.',
        'X-Linked Punnett (`XHXh × XHY`): Offspring genotypes `25% XHXH` (unaffected daughter), `25% XHXh` (carrier daughter), `25% XHY` (unaffected son), `25% XhY` (affected son) -> `50%` of sons affected, `0%` of daughters affected (`50%` of daughters carriers).',
      ],
      references: unitReferences(5),
    },
  ];

  const flashcardsSpec = [
    [0, 'HESI1.1', 'What are the Joint Commission zero-placement rules for clinical decimal doses?', 'Always include a leading zero before decimals less than 1 (`0.25 mg`, never `.25 mg`) and omit trailing zeros after whole numbers (`2 mg`, never `2.0 mg`) to prevent tenfold misreads.'],
    [0, 'HESI1.2', 'How do `12:30 a.m.` and `12:30 p.m.` convert into 4-digit 24-hour military time?', '`12:30 a.m.` (midnight hour) converts to `0030`, whereas `12:30 p.m.` (noon hour) stays `1230`; afternoon hours from `1:00 p.m.` (`1300`) to `11:59 p.m.` (`2359`) add `1200`.'],
    [0, 'HESI1.3', 'State the exact milliliter equivalents for `1 tsp`, `1 tbsp`, `1 fl oz`, and `1 standard 8-oz cup`.', '`1 teaspoon = 5 mL`, `1 tablespoon (3 tsp) = 15 mL`, `1 fluid ounce (2 tbsp) = 30 mL`, and `1 standard 8-fl-oz cup = 240 mL` (`1 pint = 480 mL`, `1 quart = 960 mL`).'],
    [0, 'HESI1.4', 'Contrast the time denominator in electronic IV pump rate (`mL/hr`) versus gravity IV drip rate (`gtt/min`).', 'Electronic IV pumps divide total mL by **hours** (`30 min = 0.5 hr -> mL/hr`), whereas gravity drip sets multiply `mL × drop factor (gtt/mL)` and divide by **total minutes**, rounding to the nearest whole drop.'],
    [1, 'HESI2.1', 'How do you distinguish a passage\'s umbrella Main Idea from a true Supporting Detail on HESI A2?', 'An umbrella main idea unites the central claim across *all* paragraphs of the passage, whereas a supporting detail cites a specific statistic, example, or step confined to a single paragraph.'],
    [1, 'HESI2.2', 'What separates a verifiable Fact from an Opinion in a health-science article?', 'A fact makes an objective claim checkable against empirical data, measurements, or records, whereas an opinion expresses a subjective value judgment (`best, most ethical, unfair, should`).'],
    [1, 'HESI2.3', 'What standard must a valid HESI A2 Reading inference satisfy?', 'A valid inference is an unstated conclusion directly entailed by combining explicit facts in the passage—avoiding extreme universal words (`always, never`) and outside speculation.'],
    [1, 'HESI2.4', 'Why does a clinical passage about severe septic shock still carry an Objective tone rather than a Tragic tone?', 'Authorial tone is determined by the writer\'s diction and neutrality (calm, analytical, evidence-based terminology), not by the emotional seriousness of the medical condition described.'],
    [2, 'HESI3.1', 'Contrast `patent` vs. `occluded` and `discrete` vs. `discreet` in clinical charting.', '`Patent` means open and unobstructed whereas `occluded` means blocked; `discrete` means separate, non-merging lesions whereas `discreet` means tactful and privacy-conscious.'],
    [2, 'HESI3.2', 'Distinguish `dysphagia` from `dysphasia` and `-ectomy` from `-ostomy` and `-otomy`.', '`Dysphagia` is difficulty swallowing (`risk of aspiration`), whereas `dysphasia` is impaired speech; `-ectomy` = surgical removal, `-ostomy` = artificial opening/stoma, and `-otomy` = surgical incision.'],
    [2, 'HESI3.3', 'When must you choose `me / her / him / whom` instead of `I / she / he / who`?', 'Use objective-case pronouns (`me, her, him, us, them, whom`) as direct/indirect objects of verbs and **always** as objects of prepositions (`between the charge nurse and me`).'],
    [2, 'HESI3.4', 'How do you spot and fix a dangling participial modifier at the start of a clinical sentence?', 'Check the very first noun immediately after the introductory `-ing` or `-ed` phrase\'s comma—that noun must be the exact person or structure performing the opening action!'],
    [3, 'HESI4.1', 'Contrast `tendons` vs. `ligaments` and `osteoblasts` vs. `osteoclasts`.', '**Tendons** attach skeletal muscle to bone whereas **ligaments** connect bone to bone across joints; **osteoblasts** deposit new bone matrix (`calcitonin`), whereas **osteoclasts** resorb bone (`PTH`).'],
    [3, 'HESI4.2', 'How do **ADH** (posterior pituitary) and **Aldosterone** (adrenal cortex) differ in renal fluid regulation?', '**ADH** inserts aquaporins into collecting ducts to reabsorb **free water alone** (diluting plasma), whereas **Aldosterone** stimulates distal tubules to reabsorb **`Na+` (with osmotic water)** while secreting **`K+`**.'],
    [3, 'HESI4.3', 'Trace blood from the right atrium to the left ventricle, noting pulmonary artery vs. vein oxygenation.', '`Right Atrium -> Tricuspid Valve -> Right Ventricle -> Pulmonic Valve -> Pulmonary Arteries (deoxygenated!) -> Alveoli -> Pulmonary Veins (oxygenated!) -> Left Atrium -> Mitral Valve -> Left Ventricle`.'],
    [3, 'HESI4.4', 'Compare the digestive roles of the **liver**, **gallbladder**, **exocrine pancreas**, and **small intestine**.', 'The **liver** synthesizes bile, the **gallbladder** stores/concentrates bile to emulsify fats, the **pancreas** secretes bicarbonate plus amylase/lipase/proteases, and the **small intestine** performs primary digestion and absorption.'],
    [4, 'HESI5.1', 'Compare red blood cell volume changes in **hypotonic**, **isotonic (`0.9% NaCl`)**, and **hypertonic** solutions.', 'In **hypotonic** fluid, water enters RBCs causing swelling and **hemolysis**; in **isotonic `0.9% NaCl`**, net water movement is zero; in **hypertonic** fluid, water exits RBCs causing shriveling (**crenation**).'],
    [4, 'HESI5.2', 'Contrast **Mitosis** and **Meiosis** by division count, crossing over, ploidy, and daughter-cell identity.', '**Mitosis** uses `1` division to produce `2` genetically identical diploid (`2n = 46`) somatic cells; **Meiosis** uses `2` divisions (with **Prophase I crossing over**) to produce `4` genetically unique haploid (`n = 23`) gametes.'],
    [4, 'HESI5.3', 'How do you find protons, neutrons, and electrons in an ion, and what defines an **isotope**?', 'Protons equal atomic number `Z`, neutrons equal `Mass Number (A) - Z`, and electrons equal `Z - charge` (`Ca2+` lost 2 `e-`); **isotopes** share the same proton count `Z` with different neutron counts.'],
    [4, 'HESI5.4', 'State the dilution formula, normal human arterial blood pH range, and how each 1-unit pH shift changes `[H+]`.', 'Dilutions follow `M1V1 = M2V2`; human arterial blood is buffered at **`pH 7.35–7.45`** by `H2CO3 / HCO3-`; and because `pH = -log10[H+]`, every 1-unit drop in pH represents a **10-fold increase** in `[H+]`.'],
  ];

  const flashcards = flashcardsSpec.map(([uIdx, topicId, front, back], idx) => ({
    id: `hesi-a2-fc-${String(idx + 1).padStart(2, '0')}`,
    domainId: HESI_A2_UNITS[uIdx].id,
    chapterId: chapters[uIdx].id,
    topicId,
    front,
    back,
    reviewStatus: 'source-reviewed-editorial-pass',
  }));

  const memoryAids = [
    {
      id: 'hesi-a2-aid-01',
      domainId: HESI_A2_UNITS[0].id,
      chapterId: chapters[0].id,
      title: '"5–15–30–240" Oral Liquid Ladder & "Zero Before, Never After"',
      mnemonic: '1 tsp = 5 mL -> ×3 = 1 tbsp (15 mL) -> ×2 = 1 oz (30 mL) -> ×8 = 1 cup (240 mL); Write `0.5 mg` (Zero Before), NEVER `5.0 mg` (Never After)!',
      content: 'Memorize the `5 -> 15 -> 30 -> 240 mL` liquid progression for shift I&O totals, divide pounds by `2.2` so kg is roughly half of lb, and check leading/trailing zero safety on every decimal.',
    },
    {
      id: 'hesi-a2-aid-02',
      domainId: HESI_A2_UNITS[1].id,
      chapterId: chapters[1].id,
      title: '"U-F-I-T" Health-Science Reading Checklist',
      mnemonic: 'Umbrella main idea (all paragraphs) | Fact = verifiable vs. Opinion = judgment | Inference = strict text entailment | Tone = neutral/objective diction.',
      content: 'Run U-F-I-T across every HESI A2 passage to avoid true-but-narrow single-paragraph traps, extreme universal claims, and emotional tone projections.',
    },
    {
      id: 'hesi-a2-aid-03',
      domainId: HESI_A2_UNITS[2].id,
      chapterId: chapters[2].id,
      title: '"discrE-T-E" (`T` Separates `E`s), "g = Gulp / s = Speak", and "Doer After Comma"',
      mnemonic: 'In `discrE-T-E`, `T` separates the `E`s (= separate); `dysphaGia` = Gulp (swallow) vs. `dysphaSia` = Speak; Opening `-ing` phrase -> Doer noun right after `,`!',
      content: 'Locks in top HESI vocabulary/affix pairs alongside prepositional objective pronouns (`between you and me`) and semicolon conjunctive adverbs (`; however,`).',
    },
    {
      id: 'hesi-a2-aid-04',
      domainId: HESI_A2_UNITS[3].id,
      chapterId: chapters[3].id,
      title: '"Try Before You Buy", "Arteries = Away", & "FLAT PiG"',
      mnemonic: 'Tricuspid (Right) BEFORE Bicuspid/Mitral (Left); Pulmonary Arteries go Away (deoxygenated); Anterior Pituitary = FSH, LH, ACTH, TSH, Prolactin, GH (Posterior = ADH + Oxytocin)!',
      content: 'Prevents the classic right/left AV valve swap, pulmonary artery oxygenation trap, and anterior-vs-posterior pituitary hormone mix-ups.',
    },
    {
      id: 'hesi-a2-aid-05',
      domainId: HESI_A2_UNITS[4].id,
      chapterId: chapters[4].id,
      title: '"HYPO = Hippo / Salt Sucks", "OIL RIG", & "Chemistry is FON"',
      mnemonic: 'Hypotonic swells RBCs like a Hippo (lysis) while Hypertonic salt sucks water out (crenation); Oxidation Is Loss / Reduction Is Gain; H-bonds link H to F, O, or N!',
      content: 'Unites osmotic tonicity, redox electron transfer, hydrogen bonding, and base-10 pH math (`1 pH unit = 10x [H+]`; arterial blood `7.35–7.45`).',
    },
  ];

  // 20 Topic Diagnostic Routes
  const itemsByTopic = new Map();
  for (const it of items) {
    for (const tid of (it.topicIds || [])) {
      if (!itemsByTopic.has(tid)) itemsByTopic.set(tid, []);
      itemsByTopic.get(tid).push(it.id);
    }
  }

  const topicDiagnosticRoutes = TOPIC_SPECS.map((t, idx) => {
    const unit = HESI_A2_UNITS[t.unit - 1];
    const ch = chapters[t.unit - 1];
    const sec = ch.sections[t.sec];
    const tItems = itemsByTopic.get(t.id) || [];
    return {
      id: `hesi-a2-route-${String(idx + 1).padStart(2, '0')}`,
      topicId: t.id,
      domainId: unit.id,
      chapterId: ch.id,
      sectionId: sec.id,
      title: `Topic ${t.id}: ${t.label}`,
      recommendedItemIds: tItems.slice(0, 8),
      remediationPlaybookId: misconceptionRemediationPlaybooks[Math.min(t.unit - 1, misconceptionRemediationPlaybooks.length - 1)].id,
    };
  });

  // 10 Study Session Plans (2 per domain)
  const studySessionPlans = [];
  for (let u = 0; u < 5; u += 1) {
    const unit = HESI_A2_UNITS[u];
    const ch = chapters[u];
    const uItems = items.filter((it) => it.domainId === unit.id).map((it) => it.id);
    studySessionPlans.push({
      id: `hesi-a2-session-${String(u * 2 + 1).padStart(2, '0')}`,
      domainId: unit.id,
      chapterId: ch.id,
      title: `${unit.shortLabel} Part A: Core Foundations & Guided Retrieval`,
      durationMinutes: 35,
      sectionIds: [ch.sections[0].id, ch.sections[1].id],
      practiceItemIds: uItems.slice(0, 15),
    });
    studySessionPlans.push({
      id: `hesi-a2-session-${String(u * 2 + 2).padStart(2, '0')}`,
      domainId: unit.id,
      chapterId: ch.id,
      title: `${unit.shortLabel} Part B: Applied Clinical Scenarios & Error Audit`,
      durationMinutes: 40,
      sectionIds: [ch.sections[2].id, ch.sections[3].id],
      practiceItemIds: uItems.slice(15, 30),
    });
  }

  // 5 Spaced Review Plans & 5 Unit Review Routes
  const spacedReviewPlans = HESI_A2_UNITS.map((unit, uIdx) => {
    const ch = chapters[uIdx];
    const uItems = items.filter((it) => it.domainId === unit.id).map((it) => it.id);
    return {
      id: `hesi-a2-spaced-${String(uIdx + 1).padStart(2, '0')}`,
      domainId: unit.id,
      chapterId: ch.id,
      title: `${unit.shortLabel} 1-3-7-14 Day Spaced Retrieval Schedule`,
      intervalsDays: [1, 3, 7, 14],
      flashcardIds: flashcards.filter((f) => f.domainId === unit.id).map((f) => f.id),
      itemIds: uItems.slice(0, 12),
    };
  });

  const unitReviewRoutes = HESI_A2_UNITS.map((unit, uIdx) => {
    const ch = chapters[uIdx];
    const uItems = items.filter((it) => it.domainId === unit.id).map((it) => it.id);
    return {
      id: `hesi-a2-unit-route-${String(uIdx + 1).padStart(2, '0')}`,
      domainId: unit.id,
      unitId: unit.id,
      chapterId: ch.id,
      quickReferenceId: quickReference[uIdx].id,
      memoryAidId: memoryAids[uIdx].id,
      title: `${unit.shortLabel} Complete Readiness Route`,
      itemIds: uItems.slice(0, 20),
    };
  });

  // 3 Review Ladders (Foundational -> Moderate -> Challenging)
  const reviewLadders = [
    {
      id: 'hesi-a2-ladder-01',
      level: 'foundational',
      title: 'Tier 1: Core HESI A2 Conversions, Definitions, Affixes & Organ Roles',
      itemIds: items.filter((it) => it.difficulty === 'foundational').slice(0, 30).map((it) => it.id),
    },
    {
      id: 'hesi-a2-ladder-02',
      level: 'moderate',
      title: 'Tier 2: Multi-Step Dosage Math, Passage Inference, Syntax & Homeostasis',
      itemIds: items.filter((it) => it.difficulty === 'moderate').slice(0, 30).map((it) => it.id),
    },
    {
      id: 'hesi-a2-ladder-03',
      level: 'challenging',
      title: 'Tier 3: Integrated Pre-Nursing Clinical Reasoning, Stoichiometry & Acid-Base',
      itemIds: items.filter((it) => it.difficulty === 'challenging').slice(0, 30).map((it) => it.id),
    },
  ];

  // 3 Timed 60-Item Cross-Domain Practice Forms (12 items from each of the 5 domains = 60 items/form)
  const itemsByDomain = HESI_A2_UNITS.map((u) => items.filter((it) => it.domainId === u.id));
  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    for (let d = 0; d < 5; d += 1) {
      const slice = itemsByDomain[d].slice(fIdx * 12, (fIdx + 1) * 12);
      formItems.push(...slice.map((it) => it.id));
    }
    return {
      id: `hesi-a2-form-${String(fIdx + 1).padStart(2, '0')}`,
      title: `HESI A2 Composite Practice Form ${fIdx + 1} (60 Cross-Domain Questions)`,
      durationMinutes: 65,
      questionCount: formItems.length,
      itemIds: formItems,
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

module.exports = { buildHesiA2StudyLayers };
