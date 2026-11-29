'use strict';

// Study layers for MCAT Native Learning Library (mcat-foundation-pilot-learning-library):
// 4 quickReference, 32 glossary, 6 misconceptionRemediationPlaybooks,
// 4 unscored MCAT Strategy workshops, 20 flashcards (back >= 85c),
// 4 memoryAids, 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 timed practiceForms.

const {
  MCAT_OVERVIEW_URL,
  MCAT_CP_URL,
  MCAT_CARS_URL,
  MCAT_BB_URL,
  MCAT_PS_URL,
  MCAT_UNITS,
  TOPIC_SPECS,
  unitReferences,
} = require('./mcat_blueprint.cjs');

function chId(unitNum) {
  return `mcat-ch-${String(unitNum).padStart(2, '0')}`;
}

function unitId(unitNum) {
  return MCAT_UNITS[unitNum - 1].id;
}

function buildMcatStudyLayers(chapters, items) {
  // 1. Quick Reference Cards (4 — 1 per MCAT section)
  const quickReference = [
    {
      id: 'mcat-qr-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Section 1 Quick Reference: Chemical & Physical Foundations',
      formulas: [
        'Acid-Base & Thermo: pH = pKa + log([A-]/[HA]); dG = dH - TdS = -RT ln Keq = -nFE; E = E0 - (0.0592/n) log Q.',
        'Fluids, Circuits & Optics: Q = Av; R_poiseuille = 8*eta*L/(pi*r^4); P = IV = I^2R; 1/f = 1/o + 1/i; dB = 10 log(I/I0).',
      ],
      decisionRules: [
        'Convert dS from J/(mol*K) to kJ/(mol*K) before computing dG = dH - TdS, and convert f to meters before computing diopters P = 1/f.',
        'Verify capacitor vs. resistor rules: capacitors add in parallel (Ceq = C1 + C2) and reciprocally in series (opposite of resistors!).',
      ],
      references: unitReferences(1),
    },
    {
      id: 'mcat-qr-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Section 2 Quick Reference: Critical Analysis & Reasoning Skills (CARS)',
      formulas: [
        'Thesis Formula: Author Voice (after contrast pivots) + Controlling Claim + Calibrated Tone = Passage Compass.',
        'Transfer Rule: Strip passage nouns -> Abstract Principle ("If X, author values Y") -> Match exact structure in novel scenario.',
      ],
      decisionRules: [
        'Never attribute a quoted critic\'s view to the passage author; watch for "Yet", "However", and "Nevertheless" pivots.',
        'Reject choices importing outside trivia, extreme unsupported tone words, or facts attacking the wrong party on weaken/strengthen stems.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'mcat-qr-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Section 3 Quick Reference: Biological & Biochemical Foundations',
      formulas: [
        'Enzymes & Amino Acids: v = Vmax[S]/(Km + [S]); kcat = Vmax/[E]; pI = avg of 2 pKa flanking neutral zwitterion; p^2 + 2pq + q^2 = 1.',
        'Immunity & Physiology: MHC I (all nucleated) -> CD8+; MHC II (APCs) -> CD4+; CADET right-shifts Hb-O2 (lower affinity, more unloading).',
      ],
      decisionRules: [
        'Lineweaver-Burk shortcuts: Competitive (Km up, Vmax fixed); Noncompetitive (Km fixed, Vmax down); Uncompetitive (both down, parallel lines).',
        'Distinguish ETC blockers (O2 uptake stops, ATP stops) from proton uncouplers (O2 uptake rises, heat rises, ATP stops).',
      ],
      references: unitReferences(3),
    },
    {
      id: 'mcat-qr-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Section 4 Quick Reference: Psychological, Social & Biological Behavior',
      formulas: [
        'Psychophysics & Learning: Weber JND dI/I = k; Operant (Reinf = UP, Punish = DOWN | Pos = add, Neg = remove); Sleep BAT-D (Beta/Alpha/Theta/Delta).',
        'Epidemiology & Sociology: Incidence = NEW cases/time; Prevalence = ALL active cases; Macro (Functionalism/Conflict) vs. Micro (Symbolic Interactionism).',
      ],
      decisionRules: [
        'Never confuse negative reinforcement (removing discomfort to increase behavior) with punishment (decreasing behavior).',
        'Separate internal validity (confounder control for causation) from external validity (generalizing beyond the study sample).',
      ],
      references: unitReferences(4),
    },
  ];

  // 2. Glossary (32 terms — 8 per section)
  const glossarySpecs = [
    [1, 'Henderson-Hasselbalch Equation', 'Logarithmic buffer relation pH = pKa + log([A-]/[HA]) linking conjugate base-to-acid ratio directly to solution pH.'],
    [1, 'Half-Equivalence Point', 'Titration midpoint where [HA] = [A-], pH equals pKa directly, and buffer capacity reaches its maximum.'],
    [1, 'Nernst Equation', 'Electrochemical formula E = E0 - (0.0592/n) log Q predicting non-standard cell voltage from reaction quotient Q.'],
    [1, 'Enantiomer vs. Diastereomer', 'Nonsuperimposable mirror-image stereoisomers (identical achiral boiling points) versus non-mirror stereoisomers (distinct physical properties).'],
    [1, 'Normal-Phase Silica TLC', 'Polar stationary phase where nonpolar solutes elute fastest (high Rf) and polar H-bonding solutes remain near the baseline.'],
    [1, 'Poiseuille Fourth-Power Law', 'Viscous laminar resistance R = 8*eta*L/(pi*r^4) showing tiny arteriole radius changes produce dramatic 16-fold flow shifts.'],
    [1, 'Thin-Lens Equation', 'Geometric optics law 1/f = 1/o + 1/i paired with m = -i/o distinguishing real inverted (i > 0) from virtual upright (i < 0) images.'],
    [1, 'Beer-Lambert Law', 'Spectrophotometric relation A = epsilon * b * c linking ultraviolet-visible absorbance linearly to path length and solute concentration.'],
    [2, 'Straw-Man Opening Pivot', 'Rhetorical structure summarizing a conventional view before pivoting via "Yet" or "However" to reveal the author\'s actual thesis.'],
    [2, 'Strategic Concession', 'Deliberate acknowledgment of a limited merit in a rival theory before demonstrating its broader explanatory failure.'],
    [2, 'Unsupported Assertion', 'Sweeping claim declared forcefully inside a passage without backing citations, archival records, or concrete examples.'],
    [2, 'Implicit Assumption', 'Unstated premise logically necessary to connect an author\'s cited evidence to their stated conclusion.'],
    [2, 'Analogical Principle Transfer', 'Extracting a topic-neutral rule from a passage and matching its exact logical relationship inside a brand-new scenario.'],
    [2, 'Scope Distortion Trap', 'CARS distractor extending a cautious localized claim into an unsupported universal absolute or unrelated time period.'],
    [2, 'Confounder Weakener', 'New hypothetical evidence introducing an alternative cause that breaks an author\'s claimed unique causal explanation.'],
    [2, 'Tone Calibration', 'Matching an author\'s exact emotional register (e.g., "cautiously skeptical") while rejecting extreme unsupported attitudes.'],
    [3, 'Isoelectric Point (pI)', 'Specific pH at which an amino acid or protein carries zero net electrical charge, averaged from the two flanking pKa values.'],
    [3, 'Uncompetitive Inhibition', 'Inhibitor binding exclusively to the enzyme-substrate (ES) complex, lowering both apparent Km and Vmax equally (parallel Lineweaver-Burk lines).'],
    [3, 'Catalytic Efficiency (kcat/Km)', 'Second-order rate constant measuring how effectively an enzyme binds and converts substrate at low substrate concentration.'],
    [3, 'Protonophore Uncoupler', 'Inner mitochondrial membrane H+ leak agent that collapses ATP synthesis while accelerating ETC electron flow, O2 uptake, and heat.'],
    [3, 'Reducing SDS-PAGE', 'Denaturing gel electrophoresis using SDS plus DTT/BME to cleave disulfide bonds and separate polypeptide monomers strictly by mass.'],
    [3, 'MHC Class I vs. Class II', 'Endogenous peptide presentation on all nucleated cells to CD8+ T cells versus exogenous presentation on APCs to CD4+ helper T cells.'],
    [3, 'Bohr Effect', 'Rightward shift of the hemoglobin-O2 dissociation curve driven by elevated CO2 and lower pH to unload oxygen into active tissues.'],
    [3, 'Hardy-Weinberg Equilibrium', 'Null population-genetics model p^2 + 2pq + q^2 = 1 estimating carrier frequency under random mating and zero evolutionary pressure.'],
    [4, 'Signal Detection Theory', 'Psychophysical framework separating true perceptual sensitivity (d-prime) from subjective decision criterion (hit/miss/false alarm/correct rejection).'],
    [4, 'Weber Fraction (dI/I = k)', 'Proportional constant showing the just-noticeable difference scales directly with baseline stimulus magnitude.'],
    [4, 'Negative Reinforcement', 'Operant increase in voluntary behavior frequency achieved by removing or escaping an aversive stimulus (never punishment).'],
    [4, 'Proactive vs. Retroactive Interference', 'Old memories blocking recall of newly learned material versus newly learned material disrupting recall of older memories.'],
    [4, 'Schachter-Singer Two-Factor Theory', 'Emotion model requiring BOTH physiological autonomic arousal AND a situational cognitive label to produce experienced emotion.'],
    [4, 'Fundamental Attribution Error', 'Tendency to over-attribute others\' actions to stable internal character traits while underestimating situational constraints.'],
    [4, 'Group Polarization', 'Amplification of a like-minded group\'s pre-existing inclination toward a more extreme shared stance after discussion.'],
    [4, 'Social vs. Cultural Capital', 'Value embedded in trusted interpersonal networks versus non-financial educational credentials, tastes, and institutional fluency.'],
  ];
  const glossary = glossarySpecs.map(([u, term, definition], idx) => ({
    id: `mcat-gl-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(u),
    chapterId: chId(u),
    term,
    definition,
    references: unitReferences(u),
  }));

  // 3. Misconception Remediation Playbooks (6)
  const misconceptionRemediationPlaybooks = [
    {
      id: 'mcat-pb-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Fixing Thermodynamics vs. Kinetics & Sign-Unit Traps',
      misconception: 'Equating spontaneous negative dG with fast reaction rate, or mixing J/(mol*K) directly with kJ/mol in dG = dH - TdS.',
      diagnosticSignal: 'Wrong spontaneity cutoff temperature or claiming catalysts shift Keq.',
      steps: [
        'Divide dS in J/(mol*K) by 1,000 immediately to put both dH and TdS in kJ/mol.',
        'Check whether the question asks about speed/Ea (kinetics) or position/dG/Keq (thermodynamics).',
        'Verify enzyme catalysts lower Ea equally in forward and reverse directions while keeping dG and Keq frozen.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'mcat-pb-02',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Resolving Fluid Dynamics (Continuity vs. Poiseuille) & Capacitor Reversals',
      misconception: 'Applying frictionless Bernoulli speed increases to capillary beds or applying resistor series/parallel formulas unchanged to capacitors.',
      diagnosticSignal: 'Predicting fastest blood flow in capillaries or halving capacitance when adding a parallel branch.',
      steps: [
        'Check whether the vessel network sums TOTAL cross-sectional area (capillaries huge total area -> slow flow) vs. single-arteriole r^4 constriction.',
        'Memorize the capacitor mirror rule: C_parallel = C1 + C2 (area adds), 1/C_series = 1/C1 + 1/C2.',
        'Cross-check every thin-lens calculation with sign sanity: diverging lens (f < 0) ALWAYS yields virtual, upright, reduced images.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'mcat-pb-03',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Eliminating Outside-Knowledge & Voice-Confusion Traps on CARS',
      misconception: 'Picking factually true real-world statements unsupported by the passage or confusing a quoted critic\'s opinion with the author\'s thesis.',
      diagnosticSignal: 'Missing Main Idea or Author Tone questions despite understanding passage vocabulary.',
      steps: [
        'Mark every contrast pivot ("Yet", "However", "Instead") to isolate the author\'s own voice from quoted background views.',
        'Summarize the controlling thesis and calibrated tone in one 12-word sentence before opening Question 1.',
        'Reject any option requiring outside coursework or inflating cautious author prose into sweeping extremes.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'mcat-pb-04',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Mastering Enzyme Inhibition, Amino-Acid pI, and Uncoupler Signatures',
      misconception: 'Reversing Km affinity direction, averaging all 3 pKa values for charged amino acids, or confusing ETC blockers with proton uncouplers.',
      diagnosticSignal: 'Misreading Lineweaver-Burk plots, wrong net peptide charge at pH 7.4, or predicting lower O2 uptake with DNP.',
      steps: [
        'Translate lower Km into HIGHER apparent substrate affinity; verify Lineweaver-Burk intercepts (y-axis = 1/Vmax, x-axis = -1/Km).',
        'For pI, write charge states (+1, 0, -1, -2) across pKa thresholds and average ONLY the two pKa values bordering charge 0.',
        'Contrast cyanide (blocks Complex IV -> O2 down, ATP down) with uncouplers (H+ leak -> O2 UP, heat UP, ATP down).',
      ],
      references: unitReferences(3),
    },
    {
      id: 'mcat-pb-05',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Decoding Molecular Assays (SDS-PAGE, Blots) and Hardy-Weinberg Carriers',
      misconception: 'Forgetting reducing agents break disulfide bonds on SDS-PAGE, confusing Southern/Northern/Western targets, or reporting q instead of 2pq for carriers.',
      diagnosticSignal: 'Wrong band counts on dimer gels or miscalculating heterozygous carrier prevalence.',
      steps: [
        'Check gel conditions first: native (charge+shape+size), non-reducing SDS (size with disulfides intact), reducing SDS (monomer subunits).',
        'Anchor SNOW DROP immediately: Southern = DNA, Northern = RNA, Western = Protein.',
        'In Hardy-Weinberg problems, compute q = sqrt(recessive incidence) first, then p = 1 - q, and check whether stem asks for q (allele) or 2pq (carriers).',
      ],
      references: unitReferences(3),
    },
    {
      id: 'mcat-pb-06',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Untangling Psych/Soc Look-Alike Terms & Confounder Research Designs',
      misconception: 'Equating negative reinforcement with punishment, mistaking group polarization for factional splits, or claiming causation from cross-sectional correlations.',
      diagnosticSignal: 'Missing 50/50 Psych/Soc term-discrimination items or research-design validity questions.',
      steps: [
        'Check operant direction FIRST: behavior frequency rises -> reinforcement; drops -> punishment. Then add (+) vs. remove (-).',
        'Classify sociological level immediately: macro stability (Functionalism), macro power inequality (Conflict), micro face-to-face symbols (Symbolic Interactionism).',
        'Audit study design before selecting a conclusion: only randomized controlled experiments establish strong internal causal validity.',
      ],
      references: unitReferences(4),
    },
  ];

  // 4. Four Unscored MCAT Strategy Workshops (100% unique frames/criteria/outlines)
  const constructedResponseWorkshops = [
    {
      id: 'mcat-ws-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Workshop 1 (Chem/Phys Dimensional-Analysis & Equation Map): Zero-Calculator Estimation Protocol',
      frqType: 'MCAT Chem/Phys Quantitative Strategy Workshop (Unscored)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'The MCAT Chem/Phys section provides NO calculator across 59 questions in 95 minutes (~96 seconds/item). High scorers avoid messy long division by converting every quantity into scientific notation (a x 10^n), auditing SI units directly to eliminate mismatched choices, and leveraging proportional scaling ratios (Poiseuille r^4, Coulomb 1/r^2, decibel 10^n, half-life 2^-k). Build a structured Chem/Phys calculation map covering unit-cancel shortcuts, logarithm estimation, and sanity checks.',
      taskParts: [
        '(a) Convert compound physiological quantities (mM, uL, nm, kPa) into clean base-10 scientific notation',
        '(b) Map proportional scaling laws (r^4, 1/r^2, 10^(dB/10)) so ratio questions solve in under 20 seconds',
        '(c) Build a rapid log10 estimation table (log 2 ~ 0.30, log 3 ~ 0.48, log 5 ~ 0.70) for pH and Nernst calculations',
      ],
      planningFrame: [
        'Unit Audit First: Inspect the units of all 4 answer choices (e.g., J/s vs. J, M vs. mM) to reconstruct the governing formula even without memorizing constants.',
        'Scientific Notation Rounding: Round mantissas to 2 significant digits and balance powers of 10 separately; track rounding direction (rounded denominator UP -> true answer slightly HIGHER).',
        'Proportional Ratio Shortcut: Cancel identical constants (pi, 8, eta, k) immediately whenever a stem asks "by what factor does X change when Y doubles?"',
      ],
      successCriteria: [
        'Eliminates calculator dependence via clean scientific-notation exponent separation and tracked rounding direction.',
        'Accurately applies log10(2) ~ 0.30, log10(3) ~ 0.48, and log10(5) ~ 0.70 to pH = -log[H+] and Henderson-Hasselbalch problems.',
        'Verifies physical units and order-of-magnitude physiological plausibility before locking every numerical choice.',
      ],
      sampleOutline: [
        'pH Shortcut Demo: For [H+] = 4.0 x 10^-5 M -> pH = 5 - log(4) = 5 - 0.60 = 4.40 (always lands between 4 and 5!).',
        'Ratio Demo: Arteriole radius drops by 20% (to 0.8r) -> flow scales by (0.8)^4 = 0.4096 (~41% of baseline, nearly 60% drop!).',
        'Optics & Circuit Guardrail: Convert cm to m for diopters (P = 1/f); check R_parallel < smallest resistor and C_parallel = sum.',
      ],
      commonPitfalls: [
        'Carrying four decimal places by hand on a 95-minute timed section when answer choices are spaced a full power of 10 apart.',
        'Forgetting to convert dS from J/(mol*K) to kJ/(mol*K), producing a 1,000-fold error in dG = dH - TdS.',
        'Rounding both numerator and denominator in opposite directions without noting which way the quotient shifts.',
      ],
      references: [MCAT_OVERVIEW_URL, MCAT_CP_URL],
    },
    {
      id: 'mcat-ws-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Workshop 2 (CARS Main-Idea & Tone Audit): 10-Minute Passage Discipline',
      frqType: 'MCAT CARS Reading Architecture Workshop (Unscored)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'The MCAT CARS section tests 9 dense humanities and social-science passages (53 questions) in 90 minutes (~10 minutes per 6-question passage, ~9 minutes per 5-question passage). Rereading passages twice wrecks pacing, while skimming carelessly misses authorial irony and contrast pivots. Design an active 4-minute passage read + 6-minute question-audit workflow that isolates Main Idea, Author Voice, Tone, and Reasoning Beyond the Text principles cleanly.',
      taskParts: [
        '(a) Establish a 4-minute active reading pass tracking paragraph role, contrast pivots, and author vs. critic boundaries',
        '(b) Distill a 12-word controlling thesis plus calibrated tone tag before reading Question 1',
        '(c) Apply systematic elimination rules for Extreme Tone, Outside Knowledge, Out-of-Scope, and Wrong-Voice distractors',
      ],
      planningFrame: [
        'Paragraph-by-Paragraph Function Tag: Assign each paragraph a 4-word structural job (e.g., "P1: foil view | P2: author pivot | P3: archive proof | P4: nuance limit").',
        'Author Compass Lock: Write one concise thesis + tone tag ("Author favors X over Y with measured skepticism") before viewing any stem.',
        'Two-Pass Elimination on Stems: Cut choices violating the Author Compass first; verify the final 2 contenders directly against the exact cited lines.',
      ],
      successCriteria: [
        'Separates the author\'s own thesis cleanly from rival theories quoted strictly for contrast or rebuttal.',
        'Translates passage arguments into topic-neutral principles before answering Reasoning Beyond the Text application items.',
        'Maintains strict 9-to-10-minute per-passage pacing without abandoning final passages to blind guessing.',
      ],
      sampleOutline: [
        'Timing Checkpoints: Passage 3 complete at 30 min remaining = 60 min left; Passage 6 complete at 30 min left; Passage 9 finishes with 2 min buffer.',
        'Trap Taxonomy: Label missed CARS items as Voice Swap, Extreme Modifier, True-But-Off-Scope, or Outside-Coursework Intrusion.',
        'New-Evidence Protocol: On Strengthen/Weaken stems, verify WHOSE claim (author vs. critic) is targeted before flipping polarity.',
      ],
      commonPitfalls: [
        'Highlighting half of every paragraph passively instead of tracking contrast transitions ("yet", "albeit", "conversely").',
        'Falling for a choice that sounds intelligent from undergraduate philosophy yet has zero textual anchor inside the passage.',
        'Spending 14 minutes agonizing over Passage 2 and rushing Passages 8 and 9 blindly.',
      ],
      references: [MCAT_OVERVIEW_URL, MCAT_CARS_URL],
    },
    {
      id: 'mcat-ws-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Workshop 3 (Bio/Biochem Metabolic Pathway & Experiment Design Log)',
      frqType: 'MCAT Bio/Biochem Passage Analysis Workshop (Unscored)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'Modern MCAT Bio/Biochem passages wrap core biochemistry and physiology inside multi-gene knockout experiments, Western blots, enzyme-kinetics tables, and pharmacological inhibitors. Students who read dense acronyms linearly get lost in protein names like "KLF4-delta" or "p-ERK2". Construct a shorthand pathway-mapping and experimental-control audit log that turns dense research passages into clear arrow diagrams and verified control comparisons.',
      taskParts: [
        '(a) Convert dense signaling prose into compact arrow maps (A -> B -| C -> Phenotype) using activation and inhibition symbols',
        '(b) Audit every figure/table for independent variable, dependent variable, error-bar overlap (statistical significance), and positive/negative controls',
        '(c) Cross-check biochemical mechanisms (amino acid charge swap, enzyme inhibitor type, metabolic state) directly against plotted outcomes',
      ],
      planningFrame: [
        'Arrow-Diagram Compression: Translate multi-sentence gene cascades immediately into compact notation (e.g., Drug X -| Kinase A -> Protein B -> Apoptosis) before reading stems.',
        'Figure-First Discipline: Read axes, units, legends, and asterisk/error-bar significance markers ONLY when a question asks about Figure 1 or Table 2.',
        'Control Verification: Confirm wild-type baseline, vehicle-only negative control, and known-activator positive control before endorsing any causal claim.',
      ],
      successCriteria: [
        'Translates multi-step genetic or metabolic cascades accurately without losing double-negative signs ("inhibiting an inhibitor = activation").',
        'Identifies when overlapping error bars or missing vehicle controls invalidate an author\'s or distractor\'s causal claim.',
        'Integrates foundational amino-acid, SDS-PAGE, and metabolic checkpoint rules cleanly with experimental figures.',
      ],
      sampleOutline: [
        'Double-Negative Audit: If Mutation M knocks out Repressor R (which normally blocks Gene G), Gene G transcription INCREASES.',
        'Mutation Charge Map: Replacing acidic Asp (D, -1) with basic Lys (K, +1) disrupts salt bridges and reverses local electrostatic charge (+2 net shift).',
        'Experiment Controls: Positive control proves the assay works; negative/vehicle control proves solvent alone did not cause the effect.',
      ],
      commonPitfalls: [
        'Trying to memorize every novel mutant protein acronym during the first read instead of mapping arrows cleanly.',
        'Claiming two bar-chart heights differ significantly when their 95% confidence error bars overlap substantially.',
        'Forgetting that mRNA changes on RT-PCR/Northern blot do not automatically guarantee identical protein changes if translation or ubiquitination shifts.',
      ],
      references: [MCAT_OVERVIEW_URL, MCAT_BB_URL],
    },
    {
      id: 'mcat-ws-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Workshop 4 (Psych/Soc Research Methods & Sociological Theory Matrix)',
      frqType: 'MCAT Psych/Soc Term Discrimination & Methods Workshop (Unscored)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'MCAT Psych/Soc rewards razor-sharp discrimination among near-synonymous behavioral constructs (e.g., self-serving bias vs. FAE, role strain vs. role conflict, cultural vs. social capital, reliability vs. validity) combined with rigorous critique of observational epidemiology and behavioral experiments. Build a comparative Theory & Research-Methods Matrix to resolve 50/50 term-choice dilemmas and methodological critiques rapidly.',
      taskParts: [
        '(a) Classify sociological vignettes cleanly across Macro-Stability (Functionalism), Macro-Power (Conflict), and Micro-Meaning (Symbolic Interactionism)',
        '(b) Pair high-frequency Psych/Soc look-alike constructs into contrast rows specifying the single decisive differentiating cue',
        '(c) Audit behavioral studies for operationalization, temporal precedence, confounders, Hawthorne/demand bias, and generalizability limits',
      ],
      planningFrame: [
        'Level-of-Analysis Filter: Tag every vignette as Biological/Neural, Individual Cognitive/Clinical, Interpersonal Social, or Structural/Macro Sociological first.',
        'Look-Alike Contrasts: Define every pair by its ONE diagnostic separator (e.g., Role Conflict = 2 roles vs. Role Strain = 1 role; Proactive = old blocks new vs. Retroactive = new blocks old).',
        'Research-Validity Checklist: Check random assignment (internal validity), representative sampling (external validity), and temporal order (cross-sectional cannot prove causation).',
      ],
      successCriteria: [
        'Separates look-alike psychological and sociological terms using exact operational definitions rather than everyday colloquial meanings.',
        'Diagnoses specific methodological threats (selection bias, attrition, Hawthorne effect, reverse causality, social desirability bias) accurately.',
        'Distinguishes incidence from prevalence and explains how healthcare access, SES, and social capital drive population health disparities.',
      ],
      sampleOutline: [
        'Macro/Micro Matrix: Functionalism (manifest/latent stability) | Conflict (class/power inequality) | Symbolic Interactionism (micro labels/dramaturgy).',
        'Bias Contrast Table: Hawthorne (observed subjects alter behavior) | Social Desirability (self-reports flatter norms) | Demand Characteristics (guessing hypothesis).',
        'Validity vs. Reliability: Reliable but invalid = bathroom scale consistently reads 5 lb heavy; Valid = accurately measures true weight.',
      ],
      commonPitfalls: [
        'Relying on everyday conversational definitions of terms like "negative reinforcement", "positive symptom", or "group polarization".',
        'Confusing attrition bias (selective dropout in longitudinal studies) with initial sampling bias.',
        'Claiming a cross-sectional correlation between stress and hypertension proves stress caused hypertension rather than reverse causality or a third variable.',
      ],
      references: [MCAT_OVERVIEW_URL, MCAT_PS_URL],
    },
  ];

  // 5. Flashcards (20 unique — 1 per section, back >= 85c)
  const flashcardSpecs = [
    [1, 'Henderson-Hasselbalch buffer rule & half-equivalence point', 'pH = pKa + log([A-]/[HA]); at half-equivalence [A-] = [HA], so pH = pKa exactly and buffering capacity peaks within pKa +/- 1.'],
    [1, 'Thermodynamics (dG/Keq) vs. Kinetics (Ea/catalyst) boundary', 'dG = dH - TdS determines thermodynamic spontaneity and equilibrium Keq; catalysts lower activation barrier Ea equally in both directions without altering dG or Keq.'],
    [1, 'Normal-phase polar silica TLC elution order', 'Polar silica retains polar H-bonding molecules tightly near the origin (low Rf), while nonpolar hydrocarbon solutes travel farthest with the mobile phase (high Rf).'],
    [1, 'Poiseuille resistance scaling vs. Continuity in capillary beds', 'Individual arteriole resistance scales as 1/r^4 (halving radius raises resistance 16x), whereas huge aggregate capillary cross-sectional area slows linear blood velocity.'],
    [1, 'Capacitors vs. Resistors in parallel and series circuits', 'Capacitors add directly in parallel (Ceq = C1 + C2) and reciprocally in series—exactly opposite to equivalent resistance rules for resistors.'],
    [2, 'Locating the author\'s real voice after a CARS contrast pivot', 'When an opening paragraph summarizes a traditional view before "Yet", "However", or "Nevertheless", the author\'s controlling thesis begins strictly after that pivot.'],
    [2, 'Rhetorical role of a strategic concession in CARS prose', 'Briefly acknowledging a rival theory\'s limited domain before exposing its deeper flaws strengthens authorial credibility without abandoning the main thesis.'],
    [2, 'Identifying the "least supported claim" on CARS', 'Scan all four claims inside the text and select the sweeping assertion backed strictly by emphatic rhetoric rather than archival data, quotes, or case examples.'],
    [2, 'Topic-neutral principle transfer for Reasoning Beyond the Text', 'Strip surface nouns from the author\'s claim into an abstract rule ("If X, author values Y"), then match that exact logical structure in the novel scenario.'],
    [2, 'Strengthening vs. weakening a causal claim with new evidence', 'Weakening supplies an alternative cause or counterexample breaking the causal link; strengthening rules out rival confounders or confirms an explicit prediction.'],
    [3, 'Isoelectric point (pI) calculation for acidic and basic amino acids', 'Average ONLY the two pKa values bordering the zero-net-charge zwitterion: acidic (D, E) average pKa1 + pKaR; basic (K, R, H) average pKaR + pKa2.'],
    [3, 'Competitive, noncompetitive, and uncompetitive inhibition signatures', 'Competitive raises Km (Vmax fixed); pure noncompetitive lowers Vmax (Km fixed); uncompetitive binds ES only and lowers BOTH Km and Vmax equally (parallel lines).'],
    [3, 'ETC blockers (cyanide) vs. protonophore uncouplers (DNP/thermogenin)', 'Cyanide halts electron flow, oxygen uptake, and ATP synthesis; proton uncouplers dissipate H+ as heat, ACCELERATING oxygen uptake while starving ATP synthase.'],
    [3, 'Rule of 8 for MHC Class I and MHC Class II antigen presentation', 'MHC Class I on all nucleated cells presents endogenous peptides to CD8+ cytotoxic T cells (1x8=8); MHC Class II on APCs presents exogenous peptides to CD4+ helper T cells (2x4=8).'],
    [3, 'Hemoglobin Bohr effect and Hardy-Weinberg carrier calculation', 'Elevated CO2, acid, 2,3-BPG, exercise, and temperature shift Hb-O2 right (lower affinity, more unloading); Hardy-Weinberg carriers equal 2pq after finding q = sqrt(q^2).'],
    [4, 'Broca vs. Wernicke aphasia and N2 sleep EEG landmarks', 'Broca frontal lesions cause halting nonfluent speech with intact comprehension; Wernicke temporal lesions cause fluent nonsense with poor comprehension; N2 features sleep spindles and K-complexes.'],
    [4, 'Operant negative reinforcement vs. variable-ratio schedules', 'Negative reinforcement removes an aversive stimulus to INCREASE voluntary behavior frequency; variable-ratio schedules produce the highest rates and strongest extinction resistance.'],
    [4, 'Positive vs. negative symptoms of schizophrenia and Bipolar I vs. II', 'Positive symptoms add abnormal distortions (hallucinations/delusions) while negative symptoms reflect diminished normal function (flat affect/avolition); Bipolar I requires >= 1 full mania.'],
    [4, 'Fundamental Attribution Error, social loafing, and group polarization', 'FAE over-attributes others\' mistakes to personality; social loafing hides effort inside pooled groups; group polarization intensifies a like-minded group\'s initial stance after discussion.'],
    [4, 'Sociological paradigms, incidence vs. prevalence, and research validity', 'Functionalism/Conflict are macro while Symbolic Interactionism is micro; incidence counts new cases per time while prevalence counts all active cases; internal validity governs causation.'],
  ];
  const flashcards = flashcardSpecs.map(([u, front, back], idx) => ({
    id: `mcat-fc-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(u),
    chapterId: chId(u),
    front,
    back,
    references: unitReferences(u),
  }));

  // 6. Memory Aids (4 — 1 per MCAT section)
  const memoryAids = [
    {
      id: 'mcat-ma-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Chem/Phys Anchor: AN OX RED CAT & SUV (Diverging Lenses)',
      mnemonic: 'AN OX / RED CAT + SUV (Smaller, Upright, Virtual)',
      content: 'Oxidation ALWAYS occurs at the Anode and Reduction ALWAYS occurs at the Cathode in both galvanic and electrolytic cells; diverging lenses and convex mirrors ALWAYS form Smaller, Upright, Virtual (SUV) images.',
      references: unitReferences(1),
    },
    {
      id: 'mcat-ma-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'CARS Anchor: V-T-S-P Passage Compass',
      mnemonic: 'V-T-S-P (Voice, Thesis, Scope, Principle)',
      content: 'Track Voice (author vs. quoted critic after pivots), distill 1-sentence Thesis + calibrated tone, enforce passage-only Scope, and extract an abstract Principle before evaluating Reasoning Beyond the Text.',
      references: unitReferences(2),
    },
    {
      id: 'mcat-ma-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Bio/Biochem Anchor: SNOW DROP, Rule of 8, & CADET Face Right',
      mnemonic: 'SNOW DROP | 1x8=8 & 2x4=8 | CADET -> Right',
      content: 'Southern=DNA, Northern=RNA, Western=Protein; MHC I binds CD8+ and MHC II binds CD4+; CO2, Acid, 2,3-BPG, Exercise, and Temp shift Hb-O2 right to release oxygen to active tissues.',
      references: unitReferences(3),
    },
    {
      id: 'mcat-ma-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Psych/Soc Anchor: BAT-D Sleep Waves & OCEAN Traits',
      mnemonic: 'BAT-D (Beta-Alpha-Theta-Delta) & OCEAN (Big Five)',
      content: 'Sleep EEG slows from awake Beta to relaxed Alpha, light N1/N2 Theta (spindles/K-complexes), and deep N3 Delta before paradoxical REM; Big Five personality spans Openness, Conscientiousness, Extraversion, Agreeableness, and Neuroticism.',
      references: unitReferences(4),
    },
  ];

  // 7. Topic Diagnostic Routes (20 — 1 per topic)
  const topicDiagnosticRoutes = TOPIC_SPECS.map((t, idx) => {
    const u = t.unit;
    const ch = chapters[u - 1];
    const sec = ch.sections[t.sec];
    const topicItems = items.filter((it) => (it.topicIds || []).includes(t.id));
    return {
      id: `mcat-route-${String(idx + 1).padStart(2, '0')}`,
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
    { id: 'mcat-sess-01', title: 'Session 1: Acid-Base, Thermodynamics & Electrochemistry Core', domainIds: [unitId(1)], chapterIds: [chId(1)], durationMinutes: 60, itemIds: items.slice(0, 24).map((i) => i.id) },
    { id: 'mcat-sess-02', title: 'Session 2: Organic Separations, Fluids, Circuits & Optics', domainIds: [unitId(1)], chapterIds: [chId(1)], durationMinutes: 60, itemIds: items.slice(24, 60).map((i) => i.id) },
    { id: 'mcat-sess-03', title: 'Session 3: CARS Comprehension, Tone & Rhetorical Function', domainIds: [unitId(2)], chapterIds: [chId(2)], durationMinutes: 50, itemIds: items.slice(60, 96).map((i) => i.id) },
    { id: 'mcat-sess-04', title: 'Session 4: CARS Beyond-the-Text Transfer & New Evidence', domainIds: [unitId(2)], chapterIds: [chId(2)], durationMinutes: 45, itemIds: items.slice(96, 120).map((i) => i.id) },
    { id: 'mcat-sess-05', title: 'Session 5: Amino Acids, Enzyme Kinetics & Bioenergetics', domainIds: [unitId(3)], chapterIds: [chId(3)], durationMinutes: 60, itemIds: items.slice(120, 144).map((i) => i.id) },
    { id: 'mcat-sess-06', title: 'Session 6: Molecular Genetics, Immunology & Organ Physiology', domainIds: [unitId(3)], chapterIds: [chId(3)], durationMinutes: 60, itemIds: items.slice(144, 180).map((i) => i.id) },
    { id: 'mcat-sess-07', title: 'Session 7: Neuroscience, Learning, Memory & Clinical Psych', domainIds: [unitId(4)], chapterIds: [chId(4)], durationMinutes: 60, itemIds: items.slice(180, 216).map((i) => i.id) },
    { id: 'mcat-sess-08', title: 'Session 8: Social Processes, Stratification & Research Methods', domainIds: [unitId(4)], chapterIds: [chId(4)], durationMinutes: 50, itemIds: items.slice(216, 240).map((i) => i.id) },
    { id: 'mcat-sess-09', title: 'Session 9: Cross-Section Quantitative STEM & Experimental Sprint', domainIds: [unitId(1), unitId(3)], chapterIds: [chId(1), chId(3)], durationMinutes: 65, itemIds: [...items.slice(0, 15), ...items.slice(120, 135)].map((i) => i.id) },
    { id: 'mcat-sess-10', title: 'Session 10: Full Four-Section Integrated Capstone Review', domainIds: MCAT_UNITS.map((u) => u.id), chapterIds: chapters.map((c) => c.id), durationMinutes: 75, itemIds: [...items.slice(45, 55), ...items.slice(105, 115), ...items.slice(165, 175), ...items.slice(225, 235)].map((i) => i.id) },
  ];

  // 9. Spaced Review Plans (4 — 1 per section)
  const spacedReviewPlans = MCAT_UNITS.map((u, idx) => ({
    id: `mcat-spaced-0${idx + 1}`,
    domainId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review: ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.domainId === u.id).map((f) => f.id),
    checkIds: chapters[idx].knowledgeChecks.map((k) => k.id),
  }));

  // 10. Unit Review Routes (4 — 1 per section)
  const unitReviewRoutes = MCAT_UNITS.map((u, idx) => ({
    id: `mcat-unit-route-0${idx + 1}`,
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
      id: 'mcat-ladder-01',
      title: 'Tier 1 — Foundational Concepts & Core Formulas',
      difficultyFilter: 'foundational',
      itemIds: items.filter((i) => i.difficulty === 'foundational').map((i) => i.id),
    },
    {
      id: 'mcat-ladder-02',
      title: 'Tier 2 — Experimental Reasoning & Multi-Step Integration',
      difficultyFilter: 'intermediate',
      itemIds: items.filter((i) => i.difficulty === 'intermediate').map((i) => i.id),
    },
    {
      id: 'mcat-ladder-03',
      title: 'Tier 3 — High-Difficulty Quantitative & Beyond-Text Mastery',
      difficultyFilter: 'advanced',
      itemIds: items.filter((i) => i.difficulty === 'advanced').map((i) => i.id),
    },
  ];

  // 12. Timed Practice Forms (3)
  const practiceForms = [
    {
      id: 'mcat-form-01',
      title: 'Timed Mini-MCAT Diagnostic A (40 Balanced Items — 64 min)',
      timedMinutes: 64,
      officialExam: false,
      itemIds: [...items.slice(0, 10), ...items.slice(60, 70), ...items.slice(120, 130), ...items.slice(180, 190)].map((i) => i.id),
    },
    {
      id: 'mcat-form-02',
      title: 'Timed STEM & Experimental Reasoning Block B (60 Items — 95 min)',
      timedMinutes: 95,
      officialExam: false,
      itemIds: [...items.slice(10, 40), ...items.slice(130, 160)].map((i) => i.id),
    },
    {
      id: 'mcat-form-03',
      title: 'Timed CARS & Psych/Soc Integrated Block C (60 Items — 95 min)',
      timedMinutes: 95,
      officialExam: false,
      itemIds: [...items.slice(70, 100), ...items.slice(190, 220)].map((i) => i.id),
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

module.exports = { buildMcatStudyLayers };
