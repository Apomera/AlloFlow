'use strict';

// Study layers for DAT Native Learning Library (dat-foundation-pilot-learning-library):
// 5 quickReference, 30 glossary, 6 misconceptionRemediationPlaybooks,
// 4 unscored DAT Strategy & PAT-Prep workshops, 20 flashcards (back >= 80c),
// 5 memoryAids, 20 topicDiagnosticRoutes, 10 studySessionPlans, 5 spacedReviewPlans,
// 5 unitReviewRoutes, 3 reviewLadders, 3 timed practiceForms.

const {
  ADA_DAT_OVERVIEW_URL,
  ADA_DAT_PREPARE_URL,
  DAT_UNITS,
  TOPIC_SPECS,
  unitReferences,
} = require('./dat_blueprint.cjs');

function chId(unitNum) {
  return `dat-ch-${String(unitNum).padStart(2, '0')}`;
}

function unitId(unitNum) {
  return DAT_UNITS[unitNum - 1].id;
}

function buildDatStudyLayers(chapters, items) {
  // 1. Quick Reference Cards (5 — 1 per DAT domain)
  const quickReference = [
    {
      id: 'dat-qr-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Biology Quick Reference: Cell Division, Taxonomy, Oral Embryology & Genetics',
      formulas: [
        'Hardy-Weinberg: p + q = 1, p^2 + 2pq + q^2 = 1; Mitosis/Meiosis II = chromatids split; Meiosis I = homologs split (2n -> n).',
        'Tooth Embryology: Enamel = surface ectoderm (ameloblasts); Dentin/Pulp/Cementum = neural crest ectomesenchyme.',
      ],
      decisionRules: [
        'Check father-to-son transmission immediately on pedigrees (present rules out X-linked inheritance completely).',
        'Verify BOTH lactose present AND glucose absent (high cAMP-CAP) for maximal bacterial lac operon transcription.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'dat-qr-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'General Chemistry Quick Reference: Gases, Colligative, Equilibria & Electrochem',
      formulas: [
        'PV = nRT (T in K); r1/r2 = sqrt(M2/M1); dTf = i*Kf*m; dH_rxn = dHf(Prod) - dHf(React) = Bond(Broken) - Bond(Formed).',
        'E_cell = E_red(cathode) - E_red(anode) (NEVER scale E0); dG = dH - TdS = -nFE; Ksp(MX2) = 4s^3.',
      ],
      decisionRules: [
        'Remove 4s electrons BEFORE 3d electrons for transition-metal cations, and multiply concentration by van \'t Hoff i for colligative ranks.',
        'Remember ONLY temperature changes K; weak acid + strong base reaches equivalence strictly ABOVE pH 7.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'dat-qr-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Organic Chemistry Quick Reference: CARDIO, Mechanisms, EAS & Carbonyls',
      formulas: [
        'IHD = (2C + 2 + N - H - X)/2; Acidity down column: HI > HBr > HCl > HF (size); Acyl reactivity: Cl > Anhydride > Ester > Amide.',
        'Alkenes: Hg(OAc)2/NaBH4 (Mark, no shift), BH3/H2O2 (Anti-Mark SYN); Alkynes: Lindlar (cis), Na/NH3 (trans).',
      ],
      decisionRules: [
        'Halogens (-F/-Cl/-Br/-I) are the ONLY deactivating ortho/para EAS directors; Friedel-Crafts fails on meta-deactivated rings.',
        'Extraction ladder: HCl -> amines; NaHCO3 -> RCOOH (pKa ~ 5); NaOH -> phenols (pKa ~ 10); PCC stops 1-deg alcohol at aldehyde.',
      ],
      references: unitReferences(3),
    },
    {
      id: 'dat-qr-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Reading Comprehension Quick Reference: Mapping & Statement-Reason Protocol',
      formulas: [
        'Pacing Budget: 3 scientific passages / 50 questions / 60 min = 20 min/passage (4 min keyword map + 16 min Qs).',
        'Statement-Reason 3-Step Tally: [1. Statement T/F] -> [2. Reason T/F] -> [3. Causal BECAUSE link Y/N].',
      ],
      decisionRules: [
        'Audit subject-verb entity pairings on exact anchor lines to defeat DAT term-swap distractors.',
        'Keep clinical inferences strictly inside study boundaries (in vitro != human cure; short nonsmoker trial != universal guarantee).',
      ],
      references: unitReferences(4),
    },
    {
      id: 'dat-qr-05',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Quantitative Reasoning Quick Reference: Conversions, Logs, Normal Curve & Trig',
      formulas: [
        'F = (9/5)C + 32; A = P(1 + r/n)^(nt); log(xy) = log x + log y; Normal tails: > +1 SD = 16%, > +2 SD = 2.5%.',
        'Triples: 3-4-5, 5-12-13, 8-15-17; 30-60-90 (1:sqrt3:2); 45-45-90 (1:1:sqrt2); Perp slope m1*m2 = -1.',
      ],
      decisionRules: [
        'Square or cube linear conversion factors for area (1 yd^2 = 9 ft^2) and volume units before calculating.',
        'On Quantitative Comparison, test {-2, -1/2, 0, +1/2, +2}; a single reversal proves D (Cannot be determined).',
      ],
      references: unitReferences(5),
    },
  ];

  // 2. Glossary (30 terms — 6 per DAT domain)
  const glossarySpecs = [
    [1, 'Ameloblasts vs. Odontoblasts', 'Surface-ectoderm cells depositing acellular tooth enamel versus neural-crest-derived cells secreting inner dentin matrix.'],
    [1, 'Double Fertilization', 'Angiosperm hallmark fusing one sperm with the egg (2n zygote) and a second sperm with two polar nuclei (3n endosperm).'],
    [1, 'Deuterostome Development', 'Embryonic pattern shared by chordates and echinoderms featuring radial indeterminate cleavage and anus-first blastopore fate.'],
    [1, 'Meiosis I Nondisjunction', 'Failure of homologous chromosomes to separate in Anaphase I, yielding 100% aneuploid gametes (two n+1 and two n-1).'],
    [1, 'Batesian vs. Mullerian Mimicry', 'Harmless mimic copying a toxic warning signal versus two genuinely noxious species converging on a shared warning pattern.'],
    [1, 'Countercurrent Multiplier', 'Loop of Henle permeability design (water-permeable descending, salt-pumping ascending) building the hyperosmotic renal medulla.'],
    [2, 'Van \'t Hoff Factor (i)', 'Number of dissolved solute particles generated per formula unit, governing freezing-point depression and osmotic pressure.'],
    [2, 'Graham\'s Law of Effusion', 'Inverse square-root relation r1/r2 = sqrt(M2/M1) showing lighter gas molecules escape tiny pinholes faster at equal temperature.'],
    [2, 'Common-Ion Suppression', 'Le Chatelier shift reducing an ionic salt\'s molar solubility when a shared ion is already present, while keeping Ksp constant.'],
    [2, 'Salt Hydrolysis', 'Acid-base reaction of conjugate ions with water, making weak-acid/strong-base salts basic (pH > 7) and strong-acid/weak-base salts acidic.'],
    [2, 'Intensive Electrode Potential (E0)', 'Voltage per unit charge (J/C) that never multiplies when scaling half-reaction stoichiometric coefficients.'],
    [2, 'Positron Emission vs. Beta-Minus', 'Proton-to-neutron conversion lowering atomic number Z by 1 versus neutron-to-proton conversion raising Z by 1 (mass number A unchanged).'],
    [3, 'CARDIO Acidity Hierarchy', 'Organic conjugate-base stability checklist: Charge, Atom size/electronegativity, Resonance, Dipole induction, and Orbital s-character.'],
    [3, 'Meso Stereoisomer', 'Achiral optically inactive molecule possessing two or more chiral centers paired with an internal plane of symmetry.'],
    [3, 'Oxymercuration-Demercuration', 'Two-step Markovnikov alkene hydration (Hg(OAc)2/H2O then NaBH4) preventing carbocation rearrangements via a mercurinium ion.'],
    [3, 'Huckel Aromaticity (4n + 2)', 'Planar, cyclic, fully conjugated ring carrying 2, 6, 10, or 14 pi electrons for exceptional resonance stabilization.'],
    [3, 'Pyridinium Chlorochromate (PCC)', 'Anhydrous chromium(VI) oxidant halting primary alcohol oxidation selectively at the aldehyde without forming carboxylic acid.'],
    [3, 'Bicarbonate Selective Extraction', 'Liquid-liquid separation using aqueous NaHCO3 (H2CO3 pKa 6.4) to deprotonate carboxylic acids (pKa ~ 5) while leaving phenols (pKa ~ 10) organic.'],
    [4, 'Paragraph Keyword Map', 'Ultra-short 2-to-4-word index per paragraph logging enzymes, metrics, and investigators for rapid DAT RC detail verification.'],
    [4, 'Entity-Swap Distractor', 'Reading trap reusing authentic passage nouns while assigning one enzyme\'s or cohort\'s action to a different named subject.'],
    [4, 'In Vitro Boundary', 'Methodological limit recognizing that laboratory dish or extracted-tooth tests require living human trials before proving clinical efficacy.'],
    [4, 'Statement-and-Reason Matrix', 'DAT RC question style requiring separate truth checks on Clause 1 and Clause 2 before verifying whether Clause 2 causes Clause 1.'],
    [4, 'Critical Enamel pH', 'Acidity threshold below which tooth mineral demineralizes (~5.5 for hydroxyapatite versus ~4.5 for fluoride-strengthened fluorapatite).'],
    [4, 'Cautious Scientific Optimism', 'Balanced academic tone acknowledging encouraging early data while emphasizing the need for larger multi-year randomized trials.'],
    [5, 'Dimensional Unit Bridge', 'Chained conversion factors canceling unwanted units diagonally, with squared/cubed factors for area and volume conversions.'],
    [5, 'Inverse Variation Constant', 'Hyperbolic relation xy = k where doubling one variable halves the other while keeping their product fixed.'],
    [5, 'Empirical Normal Tail Split', 'Symmetry property dividing outside-SD probabilities in half (2.5% strictly above +2 SD, 16% strictly above +1 SD).'],
    [5, 'Expected Value (E[X])', 'Probability-weighted long-run mean sum(x_i * P(x_i)) quantifying average clinical warranty cost or payoff.'],
    [5, 'Perpendicular Negative Reciprocal', 'Coordinate condition m1 * m2 = -1 linking slopes of orthogonal lines in the xy-plane.'],
    [5, 'Quantitative Comparison Flip Test', 'Testing negatives, zero, proper fractions, and integers > 1 to detect whether Quantity A vs. B reverses (proving D).'],
  ];
  const glossary = glossarySpecs.map(([u, term, definition], idx) => ({
    id: `dat-gl-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(u),
    chapterId: chId(u),
    term,
    definition,
    references: unitReferences(u),
  }));

  // 3. Misconception Remediation Playbooks (6)
  const misconceptionRemediationPlaybooks = [
    {
      id: 'dat-pb-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Fixing Meiosis Ploidy Counts, Germ-Layer Enamel/Dentin & X-Linked Pedigrees',
      misconception: 'Doubling chromosome count during S phase, placing enamel in mesoderm, or labeling father-to-son pedigrees X-linked.',
      diagnosticSignal: 'Off-by-2x chromatid/chromosome errors or inverted craniofacial germ-layer answers.',
      steps: [
        'Count centromeres for chromosomes (2n stays 2n after S phase) and individual strands for chromatids (doubles 2n -> 4n).',
        'Lock tooth embryology: Enamel = surface ectoderm; Dentin, Pulp, Cementum = neural crest ectomesenchyme.',
        'Scan every pedigree for father-to-son arrows first—a single affected father->son rules out X-linked traits immediately.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'dat-pb-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Eliminating Bond-Energy Sign Flips, E0 Scaling & Titration pH = 7 Traps',
      misconception: 'Using Products - Reactants for bond energies, multiplying E0 by stoichiometric factors, or placing weak-acid equivalence at pH 7.',
      diagnosticSignal: 'Correct magnitudes with opposite signs on thermochemistry and electrochemistry items.',
      steps: [
        'Use Products - Reactants strictly for dHf, and Bonds Broken (Reactants) - Bonds Formed (Products) strictly for bond energies.',
        'Never multiply E0_red when scaling half-reactions to balance electrons.',
        'Identify the salt present at equivalence: conjugate base of a weak acid hydrolyzes to pH > 7.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'dat-pb-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Resolving Halogen EAS Exceptions, Rearrangement-Free Hydration & Acid-Base Extractions',
      misconception: 'Calling halogens meta directors, shifting carbocations during oxymercuration, or extracting phenol with NaHCO3.',
      diagnosticSignal: 'Wrong EAS isomer or wrong aqueous/organic extraction layer on multi-step Orgo questions.',
      steps: [
        'Tag halogens (-F, -Cl, -Br, -I) as the lone deactivating ortho/para directors on benzene.',
        'Remember Hg(OAc)2/NaBH4 gives Markovnikov alcohol with ZERO rearrangement, and BH3/H2O2 gives anti-Markovnikov SYN.',
        'Check pKa cutoffs on extraction: NaHCO3 (6.4) pulls RCOOH (~5) only; NaOH (15.7) pulls phenols (~10).',
      ],
      references: unitReferences(3),
    },
    {
      id: 'dat-pb-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Defeating RC Entity-Swap Traps & Unrelated True-True Statement-Reason Pairs',
      misconception: 'Trusting familiar scientific terms without verifying subject-verb alignment, or assuming two true passage sentences are causally linked.',
      diagnosticSignal: 'Missing Statement-and-Reason stems by choosing "True/True Related" when facts are independent.',
      steps: [
        'Verify Clause 1 truth and Clause 2 truth independently on their exact anchor lines.',
        'Test causal direction explicitly: does Clause 2 actually CAUSE Clause 1, or are both merely true in the same article?',
        'Check directional modifiers ("lower" vs. "higher", "in vitro" vs. "in vivo") word-for-word.',
      ],
      references: unitReferences(4),
    },
    {
      id: 'dat-pb-05',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Preventing Unit-Area Conversion Errors, Log-Sum Myths & Normal-Tail Doubling',
      misconception: 'Using linear factors for square units, splitting log(x + y), or reporting 5% instead of 2.5% above +2 SD.',
      diagnosticSignal: 'Factor-of-2 or factor-of-3 misses on DAT Quantitative Reasoning.',
      steps: [
        'Square linear conversion factors for area (1 yd^2 = 9 ft^2) and cube them for volume.',
        'Remember logarithms split products/quotients only—never sums log(x + y).',
        'Halve symmetric normal outside-tail percentages when asked for a single-direction tail (> +2 SD = 2.5%).',
      ],
      references: unitReferences(5),
    },
    {
      id: 'dat-pb-06',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Stopping Quantitative Comparison Fraction Reversals & Slope Sign Errors',
      misconception: 'Testing only positive integers on Quantitative Comparison or forgetting the minus sign on perpendicular slopes.',
      diagnosticSignal: 'Picking Quantity A or B when proper fractions or negatives flip the inequality to D.',
      steps: [
        'Always test -2, -1/2, 0, +1/2, and +2 whenever variables are not restricted to integers > 1.',
        'Compute perpendicular slope by BOTH flipping the fraction AND negating the sign (m1 * m2 = -1).',
        'Sketch 30-60-90 and 5-12-13 triangles explicitly before writing trig ratios.',
      ],
      references: unitReferences(5),
    },
  ];

  // 4. Four Unscored DAT Strategy & PAT-Prep Workshops (unique planningFrame/successCriteria/sampleOutline)
  const constructedResponseWorkshops = [
    {
      id: 'dat-ws-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Workshop 1: SNS 90-Minute Bio/GenChem/Orgo Pacing Plan',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 25,
      prompt: 'Design an executable 90-minute pacing and triage schedule for the 100-question ADA DAT Survey of the Natural Sciences (40 Biology, 30 General Chemistry, 30 Organic Chemistry) with zero calculator access and a built-in final review buffer.',
      taskParts: [
        '(a) Allocate exact minute budgets across Biology, General Chemistry, and Organic Chemistry reflecting calculation intensity',
        '(b) Set objective 45-second Biology and 75-second Chemistry bailout rules so no single stoichiometry setup derails Organic Chemistry',
        '(c) Build a final 8-minute flagged-review sweep prioritizing un-simplified setup questions and stereochemistry double-checks',
      ],
      planningFrame: [
        'Speed-Weighted Split: Biology 28 min (40 Qs, ~42 sec/Q) -> General Chemistry 32 min (30 Qs, ~64 sec/Q, no calculator) -> Organic Chemistry 22 min (30 Qs, ~44 sec/Q) -> Review Buffer 8 min.',
        'Zero-Calculator Triage: Recognize un-simplified fraction setups immediately instead of multiplying decimals needlessly.',
        'Flag Discipline: Mark at most 6–8 calculation/mechanism items across SNS while always locking in a best guess first.',
      ],
      successCriteria: [
        'Reaches Question 71 (Organic Chemistry start) with at least 30 full minutes remaining on the 90-minute clock.',
        'Avoids stalling on unfamiliar Biology taxonomy trivia by selecting the highest-probability elimination choice in <= 45 seconds.',
        'Uses the 8-minute final review specifically to re-verify stoichiometry signs, E0 non-scaling, and R/S priority #4 wedge flips.',
      ],
      sampleOutline: [
        'Min 90->62 (Biology Q1-40): Fast recall sweep; flag only pedigree/Hardy-Weinberg calculations taking > 50 sec.',
        'Min 62->30 (Gen Chem Q41-70): Convert C->K, check i*m colligatives, match fraction setups cleanly without brute decimals.',
        'Min 30->08 (Orgo Q71-100): Apply CARDIO, SN1/SN2/E1/E2 matrix, and EAS/carbonyl reagent roadmap crisply.',
        'Min 08->00 (Review): Re-audit flagged stoichiometry signs and R/S inversions.',
      ],
      commonPitfalls: [
        'Burning 40 minutes agonizing over obscure Biology trivia and rushing through high-yield Organic Chemistry mechanisms.',
        'Multiplying out 4-digit decimals by hand when DAT General Chemistry choices leave answers in un-simplified fractional expressions.',
        'Leaving flagged items blank instead of saving a placeholder selection before moving forward.',
      ],
      references: [ADA_DAT_OVERVIEW_URL, ADA_DAT_PREPARE_URL],
    },
    {
      id: 'dat-ws-02',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Workshop 2: Organic Chemistry Reagent & Mechanism Map',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 30,
      prompt: 'Construct a unified one-page DAT Organic Chemistry synthesis roadmap linking Alkenes, Alkynes, Alcohols, Aromatic Rings, and Carbonyls by regioselectivity, stereochemistry, and protecting-group compatibility.',
      taskParts: [
        '(a) Map all three alkene hydration pathways (H3O+, oxymercuration-demercuration, hydroboration-oxidation) by Markovnikov outcome, stereochemistry, and rearrangement risk',
        '(b) Organize EAS synthesis order rules for pairing activating o/p groups, halogens, and deactivating meta groups without Friedel-Crafts failures',
        '(c) Compare hydride selectivity (NaBH4 vs. LiAlH4), Grignard protic guards, and acid-base extraction cutoffs (HCl, NaHCO3, NaOH)',
      ],
      planningFrame: [
        'Alkene/Alkyne Hub: Tag every reagent by [Regio: Mark vs. Anti-Mark] + [Stereo: Syn vs. Anti] + [Shift: Yes vs. No].',
        'Aromatic Synthesis Order: Install alkyl/acyl chains BEFORE strong meta deactivators (-NO2, -SO3H) so Friedel-Crafts succeeds.',
        'Carbonyl & Extraction Matrix: Pair chemoselective oxidants (PCC vs. Jones) and reductants (NaBH4 vs. LiAlH4) alongside pKa 5/10 extraction steps.',
      ],
      successCriteria: [
        'Predicts multi-step 3-reagent organic syntheses cleanly without confusing cis (Lindlar) and trans (Na/NH3) alkyne reductions.',
        'Flags protic Grignard destroyers (-OH, -NH, -COOH) and applies acetal protection correctly on bifunctional substrates.',
        'Separates amines, carboxylic acids, and phenols in exact aqueous extraction sequence.',
      ],
      sampleOutline: [
        'Alkene Trio: H3O+ (Mark + shifts) | 1. Hg(OAc)2/H2O 2. NaBH4 (Mark, NO shifts) | 1. BH3/THF 2. H2O2/OH- (Anti-Mark SYN).',
        'Aromatic Rule: Benzene -> Acylation -> Clemmensen (clean 1-deg alkyl) -> Nitration (p-isomer) vs. Nitration FIRST -> Bromination (m-isomer).',
        'Carbonyl Ladder: Acyl Cl > Anhydride > Ester > Amide | PCC stops 1-deg OH at aldehyde | LiAlH4 reduces amide -> amine.',
      ],
      commonPitfalls: [
        'Attempting Friedel-Crafts alkylation after nitrating benzene instead of before.',
        'Assuming NaBH4 reduces esters or carboxylic acids just like LiAlH4.',
        'Overlooking radical anti-Markovnikov reversal when peroxides (ROOR) accompany HBr.',
      ],
      references: [ADA_DAT_OVERVIEW_URL, ADA_DAT_PREPARE_URL],
    },
    {
      id: 'dat-ws-03',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Workshop 3: Reading Comprehension Passage-Mapping Protocol',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 25,
      prompt: 'Develop a repeatable 20-minute-per-passage Reading Comprehension workflow tailored to 14-paragraph dental and biomedical articles, integrating paragraph keyword indexing with the 3-step Statement-and-Reason verification grid.',
      taskParts: [
        '(a) Build a 4-minute numbered paragraph map (P1–P14) capturing only high-signal biomedical anchors (genes, enzymes, clinical metrics, dates, author shifts)',
        '(b) Apply anchor-line entity verification to neutralize term-swap and subgroup-overgeneralization distractors',
        '(c) Execute the 3-slot [Statement T/F | Reason T/F | Causal Link Y/N] audit on two biomedical Statement-and-Reason stems',
      ],
      planningFrame: [
        '4-Minute Map Budget: Write 2–4 nouns per paragraph (never prose sentences), circling transition pivots ("However", "Conversely", "In contrast").',
        'Anchor-First Verification: Jump straight to the mapped paragraph number, read the full sentence + qualifier, and confirm Subject -> Action -> Target.',
        'Decoupled Statement-Reason Check: Grade Clause 1 and Clause 2 separately before testing whether Clause 2 truly explains Clause 1.',
      ],
      successCriteria: [
        'Locates factual retrieval targets in under 15 seconds without re-reading unrelated paragraphs.',
        'Distinguishes in vitro lab evidence from human randomized clinical proof on every inference question.',
        'Separates "Both true and related" from "Both true, NOT related" cleanly without guesswork.',
      ],
      sampleOutline: [
        'Map Sample: P1 Caries burden | P2 S. mutans pH 5.5 | P3 Fluorapatite pH 4.5 | P4 Saliva buffer | P5 2022 RCT (n=180) | P6 Limitations.',
        'Detail Audit: Match stem keyword "critical pH" -> Jump to P3 -> Verify exact numbers (4.5 fluorapatite vs. 5.5 hydroxyapatite).',
        'Statement-Reason Grid: [S: True] | [R: True] | [Causal Link: Does R cause S? Check P3 directly -> Lock exact combo].',
      ],
      commonPitfalls: [
        'Skipping mapping and burning 6 minutes hunting blindly across 14 paragraphs for a single enzyme name.',
        'Over-highlighting full paragraphs so the scratchpad becomes as long as the passage itself.',
        'Marking "Both true and related" automatically whenever both sentences appear accurately somewhere in the passage.',
      ],
      references: [ADA_DAT_OVERVIEW_URL, ADA_DAT_PREPARE_URL],
    },
    {
      id: 'dat-ws-04',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Workshop 4: PAT Keyhole/TFE/Angle/Hole-Punch/Cube-Counting/Pattern-Folding Strategy Guide',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 30,
      prompt: 'Build a text-first spatial-strategy playbook covering all 6 Perceptual Ability Test (PAT) sub-sections (90 visual items in 60 minutes, separate from the text-accessible exam banks in this pack), including exact pacing targets and elimination heuristics for each visual task.',
      taskParts: [
        '(a) Establish a 60-minute PAT time budget across all 6 fifteen-question sub-sections (Keyholes, Top-Front-End, Angle Ranking, Hole Punching, Cube Counting, Pattern Folding)',
        '(b) Document crisp elimination rules for Keyholes, TFE line-event matching, and Angle Ranking rapid-glance anchoring',
        '(c) Outline error-proof tabular/grid scratchpad methods for Hole Punching (4x4 symmetry grid), Cube Counting (0-to-5 painted-face tally table), and Pattern Folding (unique-face anchoring)',
      ],
      planningFrame: [
        '60-Min PAT Pacing (90 Qs): Start with highest-speed accuracy banks if helpful, budgeting ~10 min Keyholes, ~12 min TFE, ~6 min Angles, ~9 min Hole Punching, ~9 min Cube Counting, ~12 min Pattern Folding (+2 min buffer).',
        'Grid & Tally Guarantees: Hole Punching uses a 4x4 dot grid unfolded strictly in reverse fold order; Cube Counting tallies EVERY cube\'s exposed faces (0–5) once per figure before answering all 3–4 sub-questions.',
        'Elimination Over Mental Rotation: On Keyholes/TFE/Pattern Folding, reject choices via single mismatched proportions, dashed-vs-solid hidden edges, or impossible adjacent-face pairings.',
      ],
      successCriteria: [
        'Replaces slow 3D mental rotation with rapid binary feature elimination on Keyholes, TFE, and Pattern Folding.',
        'Achieves near-100% accuracy on Hole Punching and Cube Counting via systematic 4x4 unfolding and exposed-face tally tables.',
        'Prevents time-sink traps on Angle Ranking by anchoring the largest and smallest angles first and avoiding prolonged staring.',
      ],
      sampleOutline: [
        'Keyholes & TFE: Verify outer silhouette proportions first; confirm solid (visible) vs. dashed (hidden) line events across aligned orthographic views.',
        'Angles: Lock sharpest (smallest) and widest (largest) angle immediately via rapid glance/laptop-hinge comparison to cut choices to 2.',
        'Hole Punch & Cubes: 4x4 grid mirror-unfold step-by-step | Tally every cube (0,1,2,3,4,5 exposed faces, excluding bottom) and verify total cube count.',
        'Pattern Folding: Always fold INTO the page; anchor on the ONE unique non-symmetric face and audit immediate adjacent neighbors.',
      ],
      commonPitfalls: [
        'Spending 18 minutes wrestling with Keyholes and TFE at the start and running out of time on fast-scoring Cube Counting and Hole Punching.',
        'Counting painted faces on the bottom touching the ground during Cube Counting (bottom faces are never painted!).',
        'Folding Pattern-Folding nets OUT of the page instead of INTO the page, reversing chiral shaded faces.',
      ],
      references: [ADA_DAT_OVERVIEW_URL, ADA_DAT_PREPARE_URL],
    },
  ];

  // 5. Flashcards (20 unique — 1 per section, back >= 80c)
  const flashcardSpecs = [
    [1, 'Meiosis I vs. Meiosis II separation & nondisjunction gamete impact', 'Meiosis I separates homologous chromosomes (2n -> n; nondisjunction yields 100% abnormal gametes: two n+1, two n-1); Meiosis II separates sister chromatids (50% normal if nondisjunction occurs).'],
    [1, 'Angiosperm double fertilization & deuterostome phyla', 'Angiosperm double fertilization yields a 2n zygote plus triploid (3n) endosperm; Chordata and Echinodermata are deuterostomes (radial indeterminate cleavage, anus-first blastopore).'],
    [1, 'Tooth embryology (enamel vs. dentin) & Loop of Henle countercurrent', 'Enamel arises from surface ectoderm (ameloblasts) while dentin, pulp, and cementum derive from neural crest ectomesenchyme; descending Loop loses water while thick ascending pumps out salt.'],
    [1, 'X-linked pedigree screen & maximal bacterial lac operon control', 'Father-to-son transmission immediately rules out X-linked inheritance; maximal lac operon transcription requires BOTH lactose present (repressor off) AND glucose absent (high cAMP-CAP).'],
    [2, 'Colligative van \'t Hoff comparison & dilution "water added" rule', 'Compare freezing-point depression or boiling-point elevation strictly by total particle molality (i * m); dilution "water added" equals V_final minus V_initial, never V_final alone.'],
    [2, 'Transition-metal cation electron removal & isoelectronic radii', 'Remove highest-n 4s electrons BEFORE 3d electrons (Fe2+ = [Ar]3d6); across an isoelectronic series, higher nuclear proton count Z pulls the identical electron shell into a smaller radius.'],
    [2, 'Equilibrium K constancy & weak-acid / strong-base equivalence pH', 'ONLY temperature alters the numerical value of equilibrium constant K (omitting solids/liquids); titrating a weak acid with strong base places equivalence strictly ABOVE pH 7 via A- hydrolysis.'],
    [2, 'Bond-energy enthalpy direction & intensive E0 reduction potentials', 'Compute dH from bond energies as Bonds Broken (reactants) minus Bonds Formed (products) opposite to dHf; NEVER multiply standard reduction potential E0 by stoichiometric coefficients.'],
    [3, 'CARDIO organic acidity down a column vs. across a row', 'Across a period, electronegativity controls acidity (HF > H2O > NH3 > CH4); down a group, larger anion atomic radius wins (HI > HBr > HCl >> HF) despite fluorine\'s higher electronegativity.'],
    [3, 'Alkene hydration trio & alkyne cis/trans selective reductions', 'H3O+ gives Markovnikov + shifts; Hg(OAc)2/NaBH4 gives Markovnikov with ZERO shifts; BH3/H2O2 gives anti-Markovnikov SYN; Lindlar reduces alkynes to cis (Z) while Na/NH3(l) gives trans (E).'],
    [3, 'Halogen EAS exception & PCC vs. Jones alcohol oxidation', 'Halogens (-F, -Cl, -Br, -I) are the ONLY deactivating ortho/para EAS directors; anhydrous PCC in CH2Cl2 stops primary alcohol oxidation cleanly at the aldehyde while Jones yields carboxylic acid.'],
    [3, 'Hydride chemoselectivity (NaBH4 vs. LiAlH4) & acid-base extraction', 'NaBH4 reduces aldehydes/ketones only while LiAlH4 reduces all carbonyls (amides -> amines!); aqueous HCl extracts amines, NaHCO3 extracts RCOOH (~pKa 5), and NaOH extracts phenols (~pKa 10).'],
    [4, '4-minute DAT RC paragraph keyword mapping & swap-trap defense', 'Log 2-4 high-signal biomedical keywords (enzymes, metrics, dates) per paragraph to jump straight to anchor lines and audit exact Subject -> Verb -> Target pairings against swap distractors.'],
    [4, 'Calibrating scientific author tone & paragraph function', 'Biomedical authors favor tempered stances like "cautiously optimistic" or "analytically skeptical"; read the opening topic and closing transition sentences to verify a paragraph\'s structural job.'],
    [4, 'In vitro vs. in vivo clinical inference boundary', 'Laboratory dish, animal, or short narrow-cohort findings cannot prove long-term general human efficacy; select conservative inferences that honor stated study-design boundaries.'],
    [4, '3-step DAT Statement-and-Reason evaluation protocol', 'Audit Clause 1 truth alone, audit Clause 2 truth alone (checking directional inversions), and ONLY if both are true test whether Clause 2 genuinely CAUSES Clause 1 rather than merely co-occurring.'],
    [5, 'Area/volume unit conversions & temperature conversion formulas', 'Square linear conversion factors for area (1 yd^2 = 9 ft^2) and cube them for volume; convert temperatures via F = (9/5)C + 32 and C = (5/9)(F - 32).'],
    [5, 'Logarithm product/power laws & inverse variation constant', 'Logarithms split products/quotients (log(xy) = log x + log y) never sums (log(x + y)); inverse variation obeys constant product x1*y1 = x2*y2 = k.'],
    [5, 'Empirical normal distribution tail splits & expected value', 'Symmetric normal curves place 68% within +/-1 SD (16% > +1 SD) and 95% within +/-2 SD (2.5% strictly > +2 SD); expected value equals probability-weighted sum(x_i * P(x_i)).'],
    [5, 'Perpendicular slopes, special right triangles & QC flip testing', 'Perpendicular slopes obey m1 * m2 = -1 (flip and negate); lock in 3-4-5, 5-12-13, 8-15-17 and 30-60-90 ratios; test {-2, -1/2, 0, +1/2, +2} on Quantitative Comparison to catch reversals.'],
  ];
  const flashcards = flashcardSpecs.map(([u, front, back], idx) => ({
    id: `dat-fc-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(u),
    chapterId: chId(u),
    front,
    back,
    references: unitReferences(u),
  }));

  // 6. Memory Aids (5 — 1 per DAT domain)
  const memoryAids = [
    {
      id: 'dat-ma-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Biology Anchor: FLAT PEG Pituitary & Enamel-Ectoderm / Dentin-Crest',
      mnemonic: 'FLAT PEG (Anterior) | ADH/Oxytocin (Posterior) | Enamel = Ectoderm',
      content: 'Anterior pituitary synthesizes FSH, LH, ACTH, TSH, Prolactin, Endorphins, and GH; posterior pituitary releases hypothalamic ADH and Oxytocin; tooth Enamel is surface ectoderm while Dentin/Pulp are neural crest.',
      references: unitReferences(1),
    },
    {
      id: 'dat-ma-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'General Chemistry Anchor: B-F Bond Energy & Unscaled E0',
      mnemonic: 'Broken - Formed (Bonds) | Prod - React (dHf) | E0 Never Multiplies',
      content: 'Use Broken minus Formed for bond-dissociation enthalpy and Products minus Reactants for heats of formation; keep standard electrode potentials E0 unscaled regardless of half-reaction stoichiometry.',
      references: unitReferences(2),
    },
    {
      id: 'dat-ma-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Organic Chemistry Anchor: CARDIO Acidity & Halogens Deactivate O/P',
      mnemonic: 'C-A-R-D-I-O | Halogens = Sole Deactivating O/P | NaHCO3 -> Acid, NaOH -> Phenol',
      content: 'Rank organic acids via Charge, Atom (size down column, EN across row), Resonance, Dipole, Orbital; remember halogens deactivate benzene yet direct ortho/para; separate acids (pKa 5) from phenols (pKa 10) with NaHCO3 first.',
      references: unitReferences(3),
    },
    {
      id: 'dat-ma-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Reading Comprehension Anchor: M-A-S-R Passage Protocol',
      mnemonic: 'Map (4 min) -> Anchor -> Swap-Check -> 3-Step Statement/Reason',
      content: 'Build a 2-4 word paragraph map, jump directly to anchor lines to defeat entity-swap traps, and grade Statement truth, Reason truth, and causal BECAUSE linkage in three strict steps.',
      references: unitReferences(4),
    },
    {
      id: 'dat-ma-05',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Quantitative Reasoning Anchor: 68-95-99.7 Half-Tails & 3-4-5 / 5-12-13 / 8-15-17',
      mnemonic: '> +1 SD = 16% | > +2 SD = 2.5% | Perp = Flip & Negate',
      content: 'Halve symmetric normal outside-SD areas for one-tailed percentages (> +2 SD = 2.5%), spot Pythagorean triples immediately, and probe fractions/negatives on every Quantitative Comparison.',
      references: unitReferences(5),
    },
  ];

  // 7. Topic Diagnostic Routes (20 — 1 per topic)
  const topicDiagnosticRoutes = TOPIC_SPECS.map((t, idx) => {
    const u = t.unit;
    const ch = chapters[u - 1];
    const sec = ch.sections[t.sec];
    const topicItems = items.filter((it) => (it.topicIds || []).includes(t.id));
    return {
      id: `dat-route-${String(idx + 1).padStart(2, '0')}`,
      topicId: t.id,
      domainId: unitId(u),
      chapterId: ch.id,
      sectionId: sec.id,
      title: `Topic ${t.id}: ${t.label}`,
      itemIds: topicItems.map((it) => it.id),
      recommendedCheckId: ch.knowledgeChecks[t.sec].id,
      references: unitReferences(u),
    };
  });

  // 8. Study Session Plans (10)
  const studySessionPlans = [
    { id: 'dat-sess-01', title: 'Session 1: Cell Biology, Division & Organismal Diversity', domainIds: [unitId(1)], chapterIds: [chId(1)], durationMinutes: 50, itemIds: items.slice(0, 25).map((i) => i.id) },
    { id: 'dat-sess-02', title: 'Session 2: Vertebrate Systems, Oral Embryology & Genetics', domainIds: [unitId(1)], chapterIds: [chId(1)], durationMinutes: 50, itemIds: items.slice(25, 50).map((i) => i.id) },
    { id: 'dat-sess-03', title: 'Session 3: Stoichiometry, Gases, Solutions & Periodic VSEPR', domainIds: [unitId(2)], chapterIds: [chId(2)], durationMinutes: 55, itemIds: items.slice(50, 73).map((i) => i.id) },
    { id: 'dat-sess-04', title: 'Session 4: Kinetics, Acid-Base, Thermochem & Electrochem', domainIds: [unitId(2)], chapterIds: [chId(2)], durationMinutes: 55, itemIds: items.slice(73, 95).map((i) => i.id) },
    { id: 'dat-sess-05', title: 'Session 5: Orgo Structure, Stereochemistry & SN1/SN2/E1/E2', domainIds: [unitId(3)], chapterIds: [chId(3)], durationMinutes: 55, itemIds: items.slice(95, 118).map((i) => i.id) },
    { id: 'dat-sess-06', title: 'Session 6: Aromatic EAS, Spectroscopy, Carbonyls & Extraction', domainIds: [unitId(3)], chapterIds: [chId(3)], durationMinutes: 55, itemIds: items.slice(118, 140).map((i) => i.id) },
    { id: 'dat-sess-07', title: 'Session 7: Biomedical RC Detail Mapping & Author Purpose', domainIds: [unitId(4)], chapterIds: [chId(4)], durationMinutes: 45, itemIds: items.slice(140, 160).map((i) => i.id) },
    { id: 'dat-sess-08', title: 'Session 8: Clinical Inference & Statement-Reason Mastery', domainIds: [unitId(4)], chapterIds: [chId(4)], durationMinutes: 45, itemIds: items.slice(160, 180).map((i) => i.id) },
    { id: 'dat-sess-09', title: 'Session 9: QR Conversions, Algebra, Logs & Probability', domainIds: [unitId(5)], chapterIds: [chId(5)], durationMinutes: 45, itemIds: items.slice(180, 200).map((i) => i.id) },
    { id: 'dat-sess-10', title: 'Session 10: QR Statistics, Coordinate Trig & Quantitative Comparison', domainIds: [unitId(5)], chapterIds: [chId(5)], durationMinutes: 45, itemIds: items.slice(200, 220).map((i) => i.id) },
  ];

  // 9. Spaced Review Plans (5 — 1 per domain)
  const spacedReviewPlans = DAT_UNITS.map((u, idx) => ({
    id: `dat-spaced-0${idx + 1}`,
    domainId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review: ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.domainId === u.id).map((f) => f.id),
    checkIds: chapters[idx].knowledgeChecks.map((k) => k.id),
  }));

  // 10. Unit Review Routes (5 — 1 per domain)
  const unitReviewRoutes = DAT_UNITS.map((u, idx) => ({
    id: `dat-unit-route-0${idx + 1}`,
    domainId: u.id,
    chapterId: chapters[idx].id,
    title: `Complete ${u.shortLabel} Mastery Route`,
    sectionIds: chapters[idx].sections.map((s) => s.id),
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    workshopId: constructedResponseWorkshops[idx === 0 || idx === 1 ? 0 : idx === 2 ? 1 : idx === 3 ? 2 : 3].id,
    itemIds: items.filter((i) => i.domainId === u.id).map((i) => i.id),
  }));

  // 11. Review Ladders (3)
  const reviewLadders = [
    {
      id: 'dat-ladder-01',
      title: 'Tier 1 — Core Science Recall & Direct Computations',
      difficultyFilter: 'foundational',
      itemIds: items.filter((i) => i.difficulty === 'foundational').map((i) => i.id),
    },
    {
      id: 'dat-ladder-02',
      title: 'Tier 2 — Multi-Step Mechanisms, Equilibria & Passage Synthesis',
      difficultyFilter: 'intermediate',
      itemIds: items.filter((i) => i.difficulty === 'intermediate').map((i) => i.id),
    },
    {
      id: 'dat-ladder-03',
      title: 'Tier 3 — High-Score Synthesis, Statement-Reason & QC Mastery',
      difficultyFilter: 'advanced',
      itemIds: items.filter((i) => i.difficulty === 'advanced').map((i) => i.id),
    },
  ];

  // 12. Timed Practice Forms (3 — mirroring official ADA DAT section timings)
  const practiceForms = [
    {
      id: 'dat-form-01',
      title: 'Timed Survey of Natural Sciences Block (100 Items: 40 Bio / 30 GC / 30 OC — 90 min)',
      timedMinutes: 90,
      officialExam: false,
      itemIds: [...items.slice(0, 40), ...items.slice(50, 80), ...items.slice(95, 125)].map((i) => i.id),
    },
    {
      id: 'dat-form-02',
      title: 'Timed Reading Comprehension Science Block (40 Items — 48 min)',
      timedMinutes: 48,
      officialExam: false,
      itemIds: items.slice(140, 180).map((i) => i.id),
    },
    {
      id: 'dat-form-03',
      title: 'Timed Quantitative Reasoning Block (40 Items — 45 min)',
      timedMinutes: 45,
      officialExam: false,
      itemIds: items.slice(180, 220).map((i) => i.id),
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

module.exports = { buildDatStudyLayers };
