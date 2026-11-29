'use strict';

// Native Learning Library lessons for MCAT Foundation Pilot (mcat-foundation-pilot-learning-library):
// 4 chapters x 5 sections = 20 sections, 20 balanced 4-choice KCs ([5,5,5,5], 0.0% tied, 0 warningCodes),
// plus 4 concept-flow diagrams & 4 placements.

const { MCAT_UNITS, unitReferences } = require('./mcat_blueprint.cjs');

const MCAT_CHAPTER_SPECS = [
  // ---- Section 1: Chemical and Physical Foundations of Biological Systems (5 sections) ----
  {
    unit: 1,
    summary: 'Master physiological acid-base buffering, thermodynamics, kinetics, organic separations, cardiovascular fluid dynamics, electrostatics, optics, and spectroscopy.',
    objective: 'Apply quantitative chemical and physical laws to living systems using dimensional analysis and physiological scaling.',
    sections: [
      {
        heading: 'Solutions, Acid-Base Equilibria, and Physiological Buffering',
        keyTerms: ['Henderson-Hasselbalch', 'Buffer Capacity', 'Half-Equivalence Point', 'Bicarbonate System', 'Common-Ion Effect'],
        content: 'Biological fluids resist fatal pH swings through conjugate weak-acid/weak-base pairs governed by the Henderson-Hasselbalch relation: pH = pKa + log([A-]/[HA]). At the half-equivalence point of a weak-acid titration, [A-] = [HA] so pH equals pKa directly and buffering resistance is maximal within pKa +/- 1. In human arterial plasma (pH ~ 7.4), the carbonic acid/bicarbonate system (pKa = 6.1) succeeds despite lying more than one pH unit above its pKa because alveolar ventilation continuously regulates dissolved CO2 as an open system. Always verify ionic stoichiometry and dilution factors (M1V1 = M2V2) before converting concentration ratios into logarithmic pH shifts.',
        examples: [
          'Tenfold ratio jump: Increasing [A-]/[HA] from 1:1 to 10:1 raises buffer pH by exactly +1.0 unit above pKa.',
          'Respiratory alkalosis: Hyperventilation blows off dissolved CO2, lowering [H2CO3], raising [HCO3-]/[CO2], and elevating plasma pH.',
        ],
        nonExamples: [
          'Assuming equivalence point of a weak acid titrated with strong base sits at pH 7.0 rather than strictly basic (> 7.0).',
          'Forgetting that diprotic H2SO4 supplies two acidic protons per mole when computing normality or neutralization volume.',
        ],
        misconception: 'Equating the half-equivalence point (pH = pKa, maximum buffer capacity) with the equivalence point (steepest vertical jump, complete neutralization) causes frequent titration errors.',
        dataRows: [
          ['pH = pKa + log([A-]/[HA])', '10:1 base/acid -> pKa + 1; 1:10 -> pKa - 1', 'Do not invert [HA]/[A-] inside log term'],
          ['Weak acid + strong base', 'Equivalence pH > 7 due to conjugate base hydrolysis', 'Never assume neutral pH 7.0 at equivalence'],
          ['Open bicarbonate buffer', 'Lungs adjust CO2 fast; kidneys adjust HCO3- slowly', 'Track Le Chatelier shifts from CO2 directly'],
        ],
        retrieval: [
          'Why does plasma bicarbonate buffer arterial pH 7.4 effectively despite having pKa = 6.1?',
          'How does pH change if both [HA] and [A-] in a buffer are diluted 2-fold with pure water?',
        ],
        transfer: 'Compare pH against pKa immediately: if pH > pKa the deprotonated base form dominates; if pH < pKa the protonated acid dominates.',
        check: {
          prompt: 'During titration of a weak monoprotic acid with strong sodium hydroxide, which landmark corresponds directly to pH = pKa?',
          choices: [
            'The half-equivalence midpoint.',
            'The steep equivalence point where stoichiometric neutralization finishes.',
            'The initial starting point before any hydroxide titrant enters the flask.',
            'The post-equivalence plateau dominated strictly by excess strong hydroxide.',
          ],
          answerIndex: 0,
          rationale: 'At the half-equivalence point, exactly half of the weak acid has converted to its conjugate base ([A-] = [HA]), making log(1) = 0 so pH equals pKa directly.',
        },
      },
      {
        heading: 'Thermodynamics, Reaction Kinetics, and Electrochemistry',
        keyTerms: ['Gibbs Free Energy', 'Transition State', 'Rate-Determining Step', 'Galvanic vs. Electrolytic', 'Nernst Equation'],
        content: 'MCAT Chem/Phys sharply separates thermodynamic spontaneity (dG = dH - TdS = -RT ln Keq = -nFEcell) from kinetic reaction speed (governed strictly by activation barrier Ea and catalyst lowering of transition-state energy). Enzymes accelerate forward and reverse reactions identically without shifting Keq or dG. In electrochemistry, remember AN OX (anode = oxidation, electrons leave) and RED CAT (cathode = reduction, electrons enter); galvanic cells have positive Ecell (dG < 0, spontaneous) with negative anodes, whereas electrolytic cells drive non-spontaneous redox (Ecell < 0, dG > 0) using an external power source.',
        examples: [
          'Sign table: Negative dH and positive dS guarantee spontaneity (dG < 0) at every absolute temperature T.',
          'Nernst shift: Increasing product-to-reactant ratio Q > 1 decreases cell potential Ecell relative to standard E0cell.',
        ],
        nonExamples: [
          'Claiming a catalyst makes an endergonic reaction (dG > 0) thermodynamically favorable by shifting equilibrium toward products.',
          'Reversing the anode and cathode signs when switching between galvanic and electrolytic cell diagrams.',
        ],
        misconception: 'Assuming a large negative dG automatically guarantees a fast reaction confuses thermodynamic favorability with kinetic activation energy Ea.',
        dataRows: [
          ['dG = dH - TdS', 'dG < 0 spontaneous; Keq > 1; Ecell > 0', 'Match kJ/mol with J/(mol*K) before subtracting'],
          ['Enzyme catalyst', 'Lowers Ea of forward & reverse identically', 'Never alters dH, dG, or equilibrium Keq'],
          ['Redox cells', 'AN OX & RED CAT hold in ALL electrochemical cells', 'Anode sign flips: (-) galvanic, (+) electrolytic'],
        ],
        retrieval: [
          'State all four sign combinations of dH and dS and identify when spontaneity depends on temperature.',
          'Why does oxidation remain at the anode even when a galvanic battery is recharged electrolytically?',
        ],
        transfer: 'Convert dS from J/(mol*K) to kJ/(mol*K) by dividing by 1,000 BEFORE computing dG = dH - TdS.',
        check: {
          prompt: 'When an enzyme binds a transition state tightly inside a cell, what thermodynamic quantity stays strictly unchanged?',
          choices: [
            'The overall standard free-energy change.',
            'The forward activation barrier required to reach the transition complex.',
            'The reverse rate constant governing conversion back into starting substrate.',
            'The speed at which the biochemical mixture approaches chemical equilibrium.',
          ],
          answerIndex: 0,
          rationale: 'Catalysts stabilize the transition state to accelerate both forward and reverse rates equally while leaving reactant/product energies, dG, and Keq completely unchanged.',
        },
      },
      {
        heading: 'Organic Functional Groups, Stereochemistry, and Lab Separations',
        keyTerms: ['Chiral Enantiomers', 'Diastereomers', 'SN1 vs. SN2', 'Thin-Layer Chromatography', 'IR & NMR Fingerprints'],
        content: 'Organic chemistry on the MCAT centers on biologically relevant carbonyls (aldehydes, ketones, carboxylic acids, esters, amides), nucleophilic acyl substitution, stereochemistry, and analytical laboratory separations. Enantiomers share identical boiling points and solubility in achiral solvents (differing only in optical rotation and chiral receptor binding), whereas diastereomers exhibit distinct physical properties allowing direct separation by recrystallization or silica chromatography. On normal-phase polar silica TLC plates, nonpolar compounds travel farther (higher Rf) while polar hydrogen-bonding compounds adhere tightly near the baseline (lower Rf). Memorize flagship IR stretches: broad O-H (~3300 cm^-1) and sharp C=O (~1700 cm^-1).',
        examples: [
          'SN2 inversion: Primary alkyl halides with strong unhindered nucleophiles in polar aprotic DMSO undergo concerted backside attack with Walden inversion.',
          'Acid-base extraction: Deprotonating a carboxylic acid (pKa ~ 4.5) with aqueous NaHCO3 pulls it selectively into the polar aqueous layer while leaving neutral phenols and alkanes in organic ether.',
        ],
        nonExamples: [
          'Attempting to separate a racemic mixture of two enantiomers by simple fractional distillation without forming diastereomeric salts first.',
          'Using a polar protic solvent to accelerate SN2 when protic hydrogen bonding cages small anions and slows backside attack.',
        ],
        misconception: 'Assuming a molecule with chiral centers must always be optically active overlooks internal mirror planes in achiral meso compounds.',
        dataRows: [
          ['Normal-phase TLC', 'Polar stationary silica; nonpolar elutes fastest (high Rf)', 'Reversed-phase flips polarity order'],
          ['SN1 vs. SN2', 'SN1: 3 deg carbocation, racemic; SN2: 1 deg, inversion', 'Polar aprotic favors SN2; protic favors SN1'],
          ['IR landmarks', 'Broad 3300 cm^-1 = O-H; sharp 1700 cm^-1 = C=O', 'Aldehyde H-NMR appears uniquely at 9-10 ppm'],
        ],
        retrieval: [
          'How can aqueous NaHCO3 separate a carboxylic acid from a phenol dissolved in dichloromethane?',
          'Why do diastereomers separate cleanly on standard silica columns while enantiomers co-elute?',
        ],
        transfer: 'Rank reactivity of carbonyl derivatives from most to least electrophilic: acyl chloride > anhydride > ester/acid > amide.',
        check: {
          prompt: 'On a standard polar silica thin-layer chromatography plate eluted with hexane-ethyl acetate, which dissolved solute travels farthest toward the solvent front?',
          choices: [
            'The most hydrophobic alkane.',
            'The strongly hydrogen-bonding carboxylic acid bearing two oxygen atoms.',
            'The doubly charged zwitterionic salt tightly bound to surface silanols.',
            'The heavily hydroxylated carbohydrate displaying five polar alcohol groups.',
          ],
          answerIndex: 0,
          rationale: 'Polar silica gel strongly retains polar and hydrogen-bonding molecules near the origin, allowing nonpolar hydrophobic alkanes to travel farthest with the mobile phase (highest Rf).',
        },
      },
      {
        heading: 'Biomechanics, Cardiovascular Fluid Dynamics, and Acoustic Waves',
        keyTerms: ['Work-Energy Theorem', 'Continuity Equation', 'Bernoulli Principle', 'Poiseuille Fourth Power', 'Doppler Shift'],
        content: 'Living tissues obey Newtonian mechanics and fluid dynamics directly. In ideal incompressible flow, continuity (A1v1 = A2v2) dictates that total cross-sectional area governs bulk speed—capillaries have HUGE aggregate cross-sectional area so blood slows down for gas exchange—while Bernoulli links higher speed to lower static lateral pressure. In REAL viscous blood vessels, however, Poiseuille law dominates resistance (R = 8 eta L / pi r^4): halving an arteriole radius multiplies vascular resistance 16-fold! In acoustics, sound intensity grows logarithmically in decibels (+10 dB = 10x intensity), and Doppler ultrasound measures blood flow velocity from frequency shifts.',
        examples: [
          'Poiseuille scaling: Dilating an arteriole radius by 2x drops resistance to 1/16 and increases flow 16-fold under fixed pressure gradient.',
          'Decibel scale: Raising sound intensity 1,000-fold (10^3) adds exactly 10 * log10(1000) = +30 dB.',
        ],
        nonExamples: [
          'Applying frictionless Bernoulli to claim capillaries have faster flow than the aorta by looking at a single capillary diameter instead of total cross-sectional area.',
          'Assuming +20 dB merely doubles sound intensity rather than multiplying it by 10^2 = 100-fold.',
        ],
        misconception: 'Thinking blood flows fastest in tiny capillaries ignores that millions of parallel capillaries produce a far larger total cross-sectional area than the aorta.',
        dataRows: [
          ['Continuity A1v1 = A2v2', 'Aggregate area up -> linear flow speed down', 'Use TOTAL parallel area for capillary beds'],
          ['Poiseuille R ~ L / r^4', 'Small radius change triggers massive r^4 flow shift', 'Applies to viscous laminar arteriolar flow'],
          ['Decibels dB = 10 log(I/I0)', '+10 dB = 10x I; +20 dB = 100x I; +30 dB = 1000x I', 'Never treat decibels as linear multiples'],
        ],
        retrieval: [
          'Why is linear blood velocity lowest in capillaries even though an individual capillary is far narrower than the aorta?',
          'If plaque narrows a coronary artery radius to half its original radius, by what factor does laminar resistance multiply?',
        ],
        transfer: 'Spot the word "viscous" or "arteriole resistance" -> jump straight to r^4 scaling; spot "ideal/frictionless" -> use Continuity + Bernoulli.',
        check: {
          prompt: 'Under laminar viscous flow governed by Poiseuille law, what happens to vascular resistance when vasoconstriction reduces arteriole radius by half?',
          choices: [
            'Resistance increases sixteenfold.',
            'Resistance merely doubles in exact linear proportion to vessel diameter.',
            'Resistance drops to one-sixteenth because narrower tubes accelerate fluid.',
            'Resistance remains strictly constant as long as blood viscosity stays fixed.',
          ],
          answerIndex: 0,
          rationale: 'Because Poiseuille resistance is inversely proportional to the fourth power of radius (R ~ 1/r^4), halving radius multiplies resistance by 1/(0.5)^4 = 16.',
        },
      },
      {
        heading: 'Electrostatics, DC Circuits, Geometric Optics, and Nuclear Decay',
        keyTerms: ['Ohm & Kirchhoff Laws', 'Series vs. Parallel Capacitors', 'Thin-Lens Equation', 'Myopia vs. Hyperopia', 'Alpha & Beta Decay'],
        content: 'Circuit and optics questions reward crisp sign conventions and inverse-sum patterns. Resistors add directly in series (Req = R1 + R2) and reciprocally in parallel (1/Req = 1/R1 + 1/R2); capacitors behave OPPOSITELY—adding directly in parallel (same voltage, larger effective plate area) and reciprocally in series! In geometric optics, apply 1/f = 1/o + 1/i and m = -i/o: converging lenses/mirrors have positive f and correct hyperopia (farsightedness), whereas diverging lenses have negative f, always form virtual upright reduced images, and correct myopia (nearsightedness). In nuclear physics, track mass number A and atomic number Z strictly across alpha (-4 A, -2 Z), beta-minus (0 A, +1 Z), and positron/electron capture (0 A, -1 Z).',
        examples: [
          'Axon membrane as RC circuit: Myelination increases membrane resistance Rm and decreases capacitance Cm (thicker dielectric), speeding saltatory conduction.',
          'Optics power: Diopter power P = 1 / f (in meters); a -2.0 D diverging lens has focal length f = -0.50 m (-50 cm) for myopia.',
        ],
        nonExamples: [
          'Adding parallel resistors directly instead of recognizing parallel branches ALWAYS lower equivalent resistance below the smallest single resistor.',
          'Using centimeters instead of meters when computing lens power P = 1/f in diopters.',
        ],
        misconception: 'Applying resistor series/parallel formulas unchanged to capacitors reverses equivalent capacitance on nearly every MCAT RC circuit item.',
        dataRows: [
          ['Resistors vs. Capacitors', 'R_series = sum; C_parallel = sum (opposite rules!)', 'Parallel R < smallest R; series C < smallest C'],
          ['Optics 1/f = 1/o + 1/i', 'Real image -> i > 0 (inverted); Virtual -> i < 0 (upright)', 'Convert focal length to meters for diopters'],
          ['Nuclear decay', 'Alpha: -4A, -2Z; Beta-: 0A, +1Z; Beta+: 0A, -1Z', 'Gamma emission changes energy only (0A, 0Z)'],
        ],
        retrieval: [
          'Explain why adding a resistor in parallel DECREASES total circuit resistance while increasing total battery current.',
          'Which lens type (converging or diverging) corrects myopia, and where does light focus in an uncorrected myopic eye?',
        ],
        transfer: 'Verify optics answers with two quick sanity checks: diverging lenses (f < 0) can ONLY produce virtual, upright, smaller images.',
        check: {
          prompt: 'When two identical capacitors are connected side by side in parallel across a constant-voltage battery, how does equivalent capacitance change?',
          choices: [
            'Total capacitance doubles.',
            'Total capacitance drops to exactly half of a single capacitor value.',
            'Total capacitance drops to zero because parallel plates cancel stored charge.',
            'Total capacitance stays unchanged because battery voltage remains constant.',
          ],
          answerIndex: 0,
          rationale: 'Connecting capacitors in parallel adds their effective plate areas at identical voltage (Ceq = C1 + C2), doubling total equivalent capacitance.',
        },
      },
    ],
  },

  // ---- Section 2: Critical Analysis and Reasoning Skills (CARS) (5 sections) ----
  {
    unit: 2,
    summary: 'Build disciplined passage-only humanities and social-science reading across Foundations of Comprehension, Reasoning Within the Text, and Reasoning Beyond the Text.',
    objective: 'Extract authorial thesis, rhetorical tone, argumentative assumptions, and valid analogical transfers strictly from passage text.',
    sections: [
      {
        heading: 'Foundations of Comprehension: Main Idea, Thesis, and Authorial Tone',
        keyTerms: ['Controlling Main Idea', 'Author vs. Cited Critic', 'Tone Polarity', 'Qualifier Calibration', 'Scope Boundaries'],
        content: 'CARS passages draw from humanities and social sciences (ethics, art history, philosophy, sociology, literature) and require ZERO outside subject knowledge. Roughly 30% of CARS items test Foundations of Comprehension: identifying the central thesis, tracking where the author\'s own voice diverges from quoted scholars, and gauging attitude (e.g., "cautiously admiring", "skeptical yet measured", rather than extreme "hostile"). Build a one-sentence main-idea map after reading: Who is the author arguing against, what thesis do they defend, and how strong is their tone? Reject answer choices that capture only one illustrative paragraph or import extreme modifiers ("never", "exclusively") absent from the author\'s prose.',
        examples: [
          'Voice separation: When Paragraph 2 introduces "Traditionalists contend that..." followed in Paragraph 3 by "Yet this tidy narrative overlooks...", the author\'s stance begins strictly after "Yet".',
          'Tone matching: Calling a theory "ingenious if ultimately incomplete" aligns with "respectfully critical", not "dismissive".',
        ],
        nonExamples: [
          'Attributing a view quoted solely to be refuted in Paragraph 1 directly to the passage author.',
          'Choosing an option that is factually true in real-world history yet never supported inside the passage.',
        ],
        misconception: 'Assuming the first clear claim in Paragraph 1 is the author\'s main thesis misses the frequent CARS "straw-man then pivot" opening structure.',
        dataRows: [
          ['Main idea check', 'Covers full passage arc without narrowing to 1 example', 'Reject true details that miss overarching thesis'],
          ['Voice attribution', 'Tag quotes/critics vs. author pivot markers ("yet", "however")', 'Never conflate quoted view with author view'],
          ['Tone calibration', 'Match author nuance (skeptical/ambivalent/measured)', 'Avoid extreme emotions unsupported by diction'],
        ],
        retrieval: [
          'How do contrast pivots ("nevertheless", "yet", "far from") reveal the boundary between a cited opinion and the author\'s own thesis?',
          'Why do extreme tone words ("outraged", "contemptuous") frequently serve as CARS distractors?',
        ],
        transfer: 'Write a 12-word mental thesis ("Author argues X against Y with Z tone") before opening Question 1 on every CARS passage.',
        check: {
          prompt: 'When a CARS passage opens by summarizing an older scholarly view and pivots with "Yet recent archival studies reveal..." in paragraph two, where does the author\'s core stance begin?',
          choices: [
            'Right after the contrast pivot.',
            'Inside the opening sentence summarizing the traditional scholarly consensus.',
            'Strictly within bibliographic footnotes listed beneath the final paragraph.',
            'Outside the passage inside the reader\'s prior undergraduate history coursework.',
          ],
          answerIndex: 0,
          rationale: 'Contrast pivots like "Yet" signal the author stepping away from a foil or background view to introduce their own controlling thesis.',
        },
      },
      {
        heading: 'Reasoning Within the Text: Argument Function and Rhetorical Structure',
        keyTerms: ['Rhetorical Purpose', 'Paragraph Function', 'Concession & Rebuttal', 'Analogy Role', 'Illustrative Example'],
        content: 'Reasoning Within the Text (~30% of CARS) asks WHY the author included a specific quote, historical anecdote, metaphor, or counterexample. Never answer function questions by merely paraphrasing the literal nouns of the quote—zoom out one level to the claim immediately preceding or following that example. Ask: Does this detail illustrate an abstract principle, qualify an overbroad claim, concede a minor merit to an opponent before rebutting them, or expose an internal contradiction in a rival theory? Match the opening rhetorical verb of each choice ("to illustrate", "to qualify", "to challenge", "to concede") directly against the paragraph\'s logical blueprint.',
        examples: [
          'Concession move: Mentioning that a rival economic model predicts short-term prices accurately BEFORE showing it fails during crises functions "to acknowledge a limited strength before exposing a deeper flaw".',
          'Metaphor function: Comparing a city street grid to a living reef clarifies an abstract claim about adaptive self-organization.',
        ],
        nonExamples: [
          'Picking "to provide a complete biography of the architect" when the architect is mentioned for two lines solely to illustrate minimalist geometry.',
          'Ignoring the sentence right before an example, which almost always states the exact principle being illustrated.',
        ],
        misconception: 'Reading only the single highlighted sentence in isolation obscures its structural relationship to the paragraph\'s topic sentence.',
        dataRows: [
          ['Example function', 'Read 1 sentence before & after to find the governing claim', 'Audit the leading verb of each option first'],
          ['Concession', 'Author grants minor point ("admittedly") to boost credibility', 'Do not mistake brief concession for full agreement'],
          ['Analogy role', 'Clarifies an unfamiliar abstract mechanism via vivid parallel', 'Reject choices claiming the analogy proves causation'],
        ],
        retrieval: [
          'Why should you read the sentence immediately BEFORE a cited example when answering a CARS function question?',
          'How does a strategic concession strengthen an author\'s persuasive ethos?',
        ],
        transfer: 'Cover the literal nouns of the example and ask: "If I deleted these two lines, what logical job in the paragraph would vanish?"',
        check: {
          prompt: 'If an author briefly admits that a rival theory explains early nineteenth-century guilds neatly before arguing it fails in modern markets, what rhetorical move is that admission?',
          choices: [
            'A qualifying strategic concession.',
            'A complete abandonment of the author\'s own stated central argument.',
            'An irrelevant biographical digression unrelated to the economic debate.',
            'A statistical proof demonstrating the rival model works across every era.',
          ],
          answerIndex: 0,
          rationale: 'Granting a rival model\'s limited domain of validity before demonstrating its broader inadequacy is a classic strategic concession that bolsters balanced credibility.',
        },
      },
      {
        heading: 'Reasoning Within the Text: Claims, Evidence, and Unstated Assumptions',
        keyTerms: ['Evidence Sufficiency', 'Unsupported Assertion', 'Implicit Premise', 'Causal vs. Correlational', 'Internal Consistency'],
        content: 'CARS critically audits how well an author supports each sub-claim. Questions frequently ask which claim receives the LEAST empirical backing ("unsupported assertion"), which evidence directly backs a thesis, or which unstated assumption bridges an author\'s premise to their conclusion. Notice the strict evidentiary hierarchy inside a passage: archival statistics, primary texts, or peer-reviewed field studies count as explicit support, whereas sweeping rhetorical declarations ("everyone recognizes that...") represent unsupported assertions. For assumption items, apply the Negation Test mentally: if negating a candidate premise collapses the author\'s conclusion, that premise is a necessary assumption.',
        examples: [
          'Unsupported claim: Author backs Claim A with three census figures and Claim B with primary letters, while merely declaring Claim C "self-evident" -> Claim C is least supported.',
          'Hidden bridge: Arguing "Museum attendance rose after free-entry Fridays, so ticket prices were the sole barrier" assumes no other concurrent marketing campaign or blockbuster exhibit caused the surge.',
        ],
        nonExamples: [
          'Assuming a claim is well supported simply because the author repeats it emphatically twice with vivid adjectives.',
          'Selecting a choice that the author explicitly stated verbatim when asked for an IMPLICIT (unstated) assumption.',
        ],
        misconception: 'Confusing vivid or forceful authorial assertion with actual evidentiary backing leads to missing "least supported claim" questions.',
        dataRows: [
          ['Least supported', 'Scan all 4 claims in passage; pick one with zero evidence', 'Emphatic tone is NOT empirical proof'],
          ['Implicit assumption', 'Unstated link required for premise -> conclusion to hold', 'If negating it wrecks the argument, keep it'],
          ['Causal leap', 'Correlation or sequence alone does not exclude confounders', 'Spot hidden assumptions ruling out alternate causes'],
        ],
        retrieval: [
          'How do you distinguish an author\'s strongly worded opinion from an evidence-backed claim on CARS?',
          'Explain how the negation check identifies a necessary unstated assumption.',
        ],
        transfer: 'Verify every "Which claim is least supported?" option directly in the passage—cross off the three claims that actually cite dates, studies, or quotes.',
        check: {
          prompt: 'When a CARS question asks which claim in a passage receives the LEAST factual support, what textual feature identifies the winning choice?',
          choices: [
            'A sweeping assertion lacking cited evidence.',
            'A cautious point backed directly by archival census counts and diaries.',
            'A secondary hypothesis illustrated through two named comparative case studies.',
            'A historical timeline grounded in explicit publication dates and letters.',
          ],
          answerIndex: 0,
          rationale: 'An assertion declared without accompanying data, examples, or primary citations is unsupported compared with claims explicitly backed by records or case studies.',
        },
      },
      {
        heading: 'Reasoning Beyond the Text: Applying Principles to Novel Scenarios',
        keyTerms: ['Analogical Transfer', 'Principle Extraction', 'Structural Parallel', 'Author Prediction', 'Domain Translation'],
        content: 'Reasoning Beyond the Text (~40% of CARS—the highest-scoring differentiator!) tests whether you can lift an author\'s underlying principle out of its original setting (e.g., Renaissance guild apprenticeship) and predict how that author would evaluate a brand-new scenario (e.g., modern software bootcamps). First distill the passage principle into abstract, topic-free terms ("Author values tacit hands-on mentorship over standardized written exams"). Then evaluate each novel choice purely against that abstract rule—never let surface topic similarity trick you if the underlying mechanism flips!',
        examples: [
          'Abstract transfer: Passage argues public parks thrive when neighborhood residents co-design benches -> Novel match: A public library flourishes when local teens co-curate study rooms.',
          'Author prediction: An art critic who prizes structural honesty over decorative veneer would praise exposed timber bridges and critique faux-marble facades.',
        ],
        nonExamples: [
          'Picking a choice that shares surface vocabulary ("Renaissance" or "painting") while violating the author\'s core causal principle.',
          'Answering based on what YOU personally think is wise policy instead of predicting what the PASSAGE AUTHOR would judge.',
        ],
        misconception: 'Letting personal intuition override the passage author\'s explicit value framework causes misses whenever the author holds an unconventional or provocative stance.',
        dataRows: [
          ['Step 1: Abstract rule', 'Strip surface nouns into "IF condition X, THEN author says Y"', 'Ignore personal opinion completely'],
          ['Step 2: Match logic', 'Pick novel scenario matching the EXACT abstract relation', 'Beware keyword-matching traps with flipped logic'],
          ['Author reaction', 'Keep intensity proportional to passage tone', 'Do not invent extreme views author never held'],
        ],
        retrieval: [
          'Why must you translate a passage\'s argument into topic-neutral terms before tackling an application question?',
          'How can a distractor with matching topic words fail an analogical-transfer question?',
        ],
        transfer: 'Ask "What would THIS specific author say?"—even if you personally disagree with the passage author\'s philosophy.',
        check: {
          prompt: 'When applying a CARS author\'s aesthetic principle to an unfamiliar modern art form, what criterion determines the valid answer?',
          choices: [
            'Strict fidelity to the passage rule.',
            'Alignment with the test-taker\'s personal taste in contemporary sculpture.',
            'Reuse of the highest number of surface nouns copied from paragraph one.',
            'Agreement with outside textbook definitions learned in an art history seminar.',
          ],
          answerIndex: 0,
          rationale: 'Reasoning Beyond the Text measures strict fidelity to the passage author\'s own abstract framework applied accurately to a novel scenario, regardless of outside opinion.',
        },
      },
      {
        heading: 'Reasoning Beyond the Text: Strengthening, Weakening, and Counterarguments',
        keyTerms: ['New-Evidence Impact', 'Alternative Explanation', 'Assumption Attack', 'Scope Relevance', 'Counterexample Test'],
        content: 'New-information questions introduce a fresh hypothetical discovery ("Suppose historians later uncovered...") and ask whether it strengthens, weakens, or leaves unchanged the passage\'s central thesis. To WEAKEN a causal or explanatory claim, look for new evidence that (1) supplies an alternative cause, (2) shows the claimed cause occurred WITHOUT the effect (or effect occurred without the cause), or (3) undermines a key premise the author relied on. To STRENGTHEN, look for evidence eliminating a rival confounder or confirming a risky prediction of the author\'s theory. Watch out for "out-of-scope" distractors that sound dramatically positive or negative yet address a side detail rather than the specific claim named in the stem.',
        examples: [
          'Weakener: Passage claims printing presses drove literacy alone -> Weakened if regions with zero printing presses experienced an identical literacy surge during the same decade.',
          'Strengthener: Eliminating rival variable (e.g., showing literacy remained flat until presses arrived, controlling for trade wealth) directly bolsters the thesis.',
        ],
        nonExamples: [
          'Weakening a minor historical date in a footnote when the stem specifically asks to weaken the author\'s main causal conclusion.',
          'Picking an option that merely restates the author\'s thesis without adding genuinely confirming independent evidence.',
        ],
        misconception: 'Assuming any negative-sounding fact weakens the passage misses when that negative fact actually attacks the author\'s OPPONENT—thereby strengthening the author!',
        dataRows: [
          ['Weaken thesis', 'Break causal link, show counterexample, or add confounder', 'Verify you attack the target claim—not the rival'],
          ['Strengthen thesis', 'Rule out rival causes or confirm an explicit prediction', 'Must add real support, not merely repeat claim'],
          ['No impact trap', 'Fact about an unrelated era, subgroup, or side detail', 'Anchor directly to the exact claim cited in stem'],
        ],
        retrieval: [
          'How can a fact that looks critical actually STRENGTHEN the passage author\'s argument?',
          'Give two distinct logical ways new evidence can weaken a historical causal claim.',
        ],
        transfer: 'Verify WHOSE claim the stem targets (Author vs. Critic X) before deciding whether a new finding strengthens or weakens it.',
        check: {
          prompt: 'If a passage argues that urban streetcar expansion uniquely caused suburban retail growth, what new historical finding would MOST directly weaken that causal claim?',
          choices: [
            'Similar store surges in rail-free towns.',
            'Detailed maps confirming streetcar routes reached outer neighborhoods early.',
            'Municipal budgets showing streetcar construction cost more than planned.',
            'Newspaper editorials praising clean electric traction over horse carriages.',
          ],
          answerIndex: 0,
          rationale: 'Observing the same suburban retail boom where streetcars were absent breaks the claimed unique causal necessity of streetcar expansion.',
        },
      },
    ],
  },

  // ---- Section 3: Biological and Biochemical Foundations of Living Systems (5 sections) ----
  {
    unit: 3,
    summary: 'Master amino acids, enzyme kinetics, metabolic flux, molecular genetics, cell/immune biology, organ-system physiology, and population genetics.',
    objective: 'Connect molecular and biochemical mechanisms to cellular regulation, organ physiology, and quantitative experimental data.',
    sections: [
      {
        heading: 'Amino Acids, Protein Folding, Isoelectric Point, and Enzyme Kinetics',
        keyTerms: ['20 Amino Acids', 'Isoelectric Point (pI)', 'Michaelis-Menten Km & Vmax', 'Competitive vs. Noncompetitive', 'Cooperativity (Hill)'],
        content: 'Amino acids and enzyme kinetics form the single highest-yield foundation of MCAT Bio/Biochem. Memorize side-chain chemistry (nonpolar, polar uncharged, acidic D/E negatively charged at pH 7.4, basic K/R positively charged, H pKa ~ 6.0, disulfide-forming C, helix-breaking P, achiral G). Compute isoelectric point pI by averaging the TWO pKa values flanking the neutral zwitterion: acidic residues average pKa1 + pKaR; basic residues average pKaR + pKa2. In Michaelis-Menten kinetics (v = Vmax[S]/(Km + [S])), competitive inhibitors bind the active site (raising apparent Km while keeping Vmax constant—overcome by high [S]); pure noncompetitive inhibitors bind an allosteric site (lowering Vmax while leaving Km unchanged); uncompetitive inhibitors bind ONLY the ES complex (lowering BOTH apparent Vmax and apparent Km proportionally, giving parallel Lineweaver-Burk lines!).',
        examples: [
          'Net charge at pH 7.4: Aspartate (D) and Glutamate (E) carry -1 net charge; Lysine (K) and Arginine (R) carry +1 net charge.',
          'Catalytic efficiency: kcat / Km (with kcat = Vmax / [E]_total) compares how effectively two enzymes turn over substrate at low [S].',
        ],
        nonExamples: [
          'Averaging all three pKa values of lysine or glutamate instead of strictly the two flanking the zero-net-charge species.',
          'Confusing uncompetitive inhibition (parallel double-reciprocal lines, both Km and Vmax drop) with competitive inhibition (intersecting on y-axis).',
        ],
        misconception: 'Thinking a lower Km indicates weaker substrate binding gets affinity backward: lower Km means HALF-MAXIMAL velocity is reached at LOWER [S], signaling HIGHER apparent affinity.',
        dataRows: [
          ['Competitive inhibitor', 'Binds free E active site -> Km UP, Vmax unchanged', 'Lines cross on y-axis (1/Vmax fixed)'],
          ['Noncompetitive (pure)', 'Binds E or ES equally -> Km unchanged, Vmax DOWN', 'Lines cross on x-axis (-1/Km fixed)'],
          ['Uncompetitive inhibitor', 'Binds ES complex only -> BOTH Km & Vmax DOWN', 'Parallel lines on Lineweaver-Burk plot'],
        ],
        retrieval: [
          'Explain why pI of lysine averages pKa2 and pKaR rather than pKa1 and pKa2.',
          'How do Km, Vmax, and the Lineweaver-Burk intercepts shift under competitive versus uncompetitive inhibition?',
        ],
        transfer: 'Check net charge of a peptide at pH 7.4 rapidly: count (K + R) positive minus (D + E) negative (N-terminus +1 and C-terminus -1 cancel!).',
        check: {
          prompt: 'When an uncompetitive inhibitor binds exclusively to the enzyme-substrate (ES) complex, how do apparent Km and Vmax change?',
          choices: [
            'Both apparent values decrease proportionally.',
            'Apparent Km rises sharply while maximum velocity Vmax stays strictly constant.',
            'Apparent Km remains unchanged while maximum velocity Vmax decreases cleanly.',
            'Both apparent Km and maximum velocity Vmax increase at high substrate levels.',
          ],
          answerIndex: 0,
          rationale: 'Binding only the ES complex pulls equilibrium toward ES (lowering apparent Km) while trapping active complexes out of catalysis (lowering Vmax equally, yielding parallel double-reciprocal lines).',
        },
      },
      {
        heading: 'Bioenergetics, Central Carbon Metabolism, and Hormonal Regulation',
        keyTerms: ['PFK-1 Rate-Limiting Step', 'Pyruvate Dehydrogenase', 'Oxidative Phosphorylation', 'Gluconeogenesis Bypass', 'Insulin vs. Glucagon'],
        content: 'Metabolic flux tracks where pathways run (cytosol: glycolysis, pentose phosphate pathway, fatty-acid synthesis; mitochondrial matrix: pyruvate dehydrogenase, citric acid cycle, beta-oxidation; inner mitochondrial membrane: electron transport chain). Master the irreversible rate-limiting checkpoints: PFK-1 in glycolysis (activated by AMP and fructose-2,6-bisphosphate, inhibited by ATP and citrate), isocitrate dehydrogenase in the citric acid cycle, and fructose-1,6-bisphosphatase in gluconeogenesis. In the fed state, insulin triggers dephosphorylation to activate glycogen synthase and PFK-2 (raising F-2,6-BP); in fasting, glucagon activates PKA phosphorylation to stimulate glycogenolysis, gluconeogenesis, and ketogenesis. Proton-gradient uncouplers (like thermogenin/DNP) let H+ leak back into the matrix as heat, accelerating O2 consumption while halting ATP synthase!',
        examples: [
          'Anaerobic glycolysis: Regenerating NAD+ via lactate dehydrogenase (pyruvate -> lactate) keeps GAPDH running when O2 is absent, netting 2 ATP/glucose.',
          'Uncoupler signature: Adding DNP raises ETC oxygen consumption and heat output while collapsing the proton motive force and ATP synthesis.',
        ],
        nonExamples: [
          'Claiming acetyl-CoA carbons from even-chain fatty acids can produce net glucose in humans (PDH is irreversible and two CO2 exit in the TCA cycle).',
          'Placing fatty-acid synthesis inside the mitochondrial matrix instead of the cytosol (where acetyl-CoA is shuttled via citrate).',
        ],
        misconception: 'Assuming mitochondrial uncouplers stop electron transport confuses ETC inhibitors (like cyanide, which block O2 uptake) with uncouplers (which accelerate O2 uptake without ATP).',
        dataRows: [
          ['Fed (Insulin)', 'Dephosphorylation -> glycolysis, glycogenesis, FA synthesis', 'Raises F-2,6-BP -> activates PFK-1 strongly'],
          ['Fasting (Glucagon)', 'cAMP/PKA phosphorylation -> glycogenolysis, gluconeogenesis', 'Activates hormone-sensitive lipase & ketogenesis'],
          ['ETC Blocker vs. Uncoupler', 'Cyanide stops O2 + ATP; Uncoupler boosts O2 + heat, cuts ATP', 'Distinguish Complex IV block from H+ leak'],
        ],
        retrieval: [
          'Why does cyanide halt O2 consumption whereas an inner-membrane proton uncoupler increases O2 consumption?',
          'Why can odd-chain fatty acids yield small net glucose via propionyl-CoA while even-chain fatty acids cannot?',
        ],
        transfer: 'Link energy charge directly to regulation: high ATP/citrate/NADH brakes catabolism; high AMP/ADP/NAD+ accelerates it.',
        check: {
          prompt: 'How does adding a protonophore uncoupler to respiring mitochondria affect inner-membrane oxygen consumption and ATP synthesis?',
          choices: [
            'Oxygen uptake rises while ATP falls.',
            'Both oxygen consumption and ATP generation drop steeply toward resting baseline.',
            'Oxygen consumption halts swiftly while ATP synthase accelerates under high NADH.',
            'Both oxygen consumption and proton-gradient ATP generation double in tandem.',
          ],
          answerIndex: 0,
          rationale: 'Uncouplers dissipate the H+ gradient as heat, removing back-pressure on the electron transport chain (accelerating O2 uptake) while starving ATP synthase of proton motive force.',
        },
      },
      {
        heading: 'Molecular Biology, Gene Expression, Operons, and Biotechnology',
        keyTerms: ['5-Prime to 3-Prime Synthesis', 'Post-Transcriptional Processing', 'lac & trp Operons', 'Epigenetic Acetylation', 'PCR, Blots & CRISPR'],
        content: 'Every nucleic-acid polymerase (DNA pol, RNA pol, reverse transcriptase) reads template 3\' -> 5\' and synthesizes new strands strictly 5\' -> 3\'. Eukaryotic mRNA receives a 5\' 7-methylguanosine cap, a 3\' poly-A tail, and spliceosome intron removal (enabling alternative splicing) before nuclear export; prokaryotic mRNA is polycistronic and translated co-transcriptionally. Histone acetylation neutralizes positive lysine tails, loosening chromatin into transcriptionally active euchromatin, whereas DNA CpG methylation typically silences transcription. In bacterial genetics, the lac operon reaches peak expression ONLY when lactose is present (inactivating LacI repressor) AND glucose is absent (high cAMP-CAP activation). Master molecular assays via SNOW DROP: Southern = DNA, Northern = RNA, Western = Protein; SDS-PAGE separates strictly by molecular weight (reducing SDS-PAGE also cleaves disulfide bridges!).',
        examples: [
          'Reducing vs. non-reducing SDS-PAGE: A 100 kDa homodimer linked by a disulfide bond runs as one 100 kDa band non-reducing and one 50 kDa band under beta-mercaptoethanol reducing conditions.',
          'qRT-PCR: Reverse-transcribes cellular mRNA into cDNA first to quantify active gene transcript expression levels.',
        ],
        nonExamples: [
          'Using native PAGE when trying to determine monomer molecular weight purely by size without charge/shape confounding.',
          'Assuming histone acetylation compacts heterochromatin rather than neutralizing positive lysine charges to open euchromatin.',
        ],
        misconception: 'Confusing Southern (DNA), Northern (RNA), and Western (protein) blots leads to picking the wrong assay when measuring transcription vs. translation.',
        dataRows: [
          ['Chromatin state', 'Histone acetylation -> open euchromatin (active)', 'DNA methylation -> condensed silencing'],
          ['lac Operon peak', 'Lactose present (repressor off) + Glucose absent (cAMP high)', 'High glucose keeps cAMP low -> weak expression'],
          ['Gel electrophoresis', 'SDS-PAGE: size only; Native: charge + shape + size', 'Add DTT/BME strictly to break disulfide bonds'],
        ],
        retrieval: [
          'Why does a disulfide-linked heterodimer (30 kDa + 50 kDa) yield one band on non-reducing SDS-PAGE and two bands on reducing SDS-PAGE?',
          'What cellular conditions maximize transcription of the E. coli lac operon?',
        ],
        transfer: 'Verify blot targets instantly: DNA mutation/copy -> Southern; mRNA transcript level -> Northern or RT-PCR; protein abundance -> Western.',
        check: {
          prompt: 'If a 90 kDa protein consists of two identical 45 kDa subunits linked by an interchain disulfide bond, what band pattern appears on reducing SDS-PAGE with beta-mercaptoethanol?',
          choices: [
            'One single band at 45 kDa.',
            'One intact dimeric band remaining strictly at 90 kDa.',
            'Two distinct bands migrating separately at 90 kDa and 45 kDa.',
            'No visible protein band because SDS destroys peptide amide bonds.',
          ],
          answerIndex: 0,
          rationale: 'Beta-mercaptoethanol reduces the interchain disulfide bond into two identical 45 kDa monomers, which co-migrate as a single band at 45 kDa under denaturing SDS-PAGE.',
        },
      },
      {
        heading: 'Cell Biology, Microbiology, Immunology, and Membrane Transport',
        keyTerms: ['Endomembrane Secretion', 'Active vs. Passive Transport', 'Gram-Positive vs. Negative', 'MHC I vs. MHC II', 'Humoral vs. Cell-Mediated'],
        content: 'Secretory and membrane proteins enter the rough ER via signal peptides, receive glycosylation and sorting in the Golgi apparatus, and exit via secretory vesicles; lysosomes digest worn organelles using acidic hydrolases (pH ~ 5). Membrane transport divides into passive diffusion/facilitated channels (down gradient, zero ATP), primary active pumps (Na+/K+-ATPase exports 3 Na+ and imports 2 K+ per ATP, electrogenic), and secondary active cotransport (SGLT1 harnesses the inward Na+ gradient to pull glucose uphill). In microbiology, positive-sense ssRNA viruses can be translated immediately by host ribosomes, whereas negative-sense ssRNA viruses must package RNA-dependent RNA polymerase. In adaptive immunity, remember the Rule of 8: MHC I (on all nucleated cells, endogenous peptides) pairs with CD8+ cytotoxic T cells (1 x 8 = 8); MHC II (on professional APCs: dendritic cells, macrophages, B cells, exogenous peptides) pairs with CD4+ helper T cells (2 x 4 = 8).',
        examples: [
          'Na+/K+-ATPase: Pumping 3 Na+ out and 2 K+ in maintains high intracellular K+, negative resting membrane potential, and osmotic cell-volume stability.',
          'Secondary immune response: Memory B cells mount a far faster, higher-titer IgG response upon second antigen exposure than the slower IgM-first primary response.',
        ],
        nonExamples: [
          'Claiming mature human erythrocytes express MHC Class I molecules (mature RBCs lack nuclei and therefore lack MHC I).',
          'Treating bacterial conjugation via F-pilus plasmids as bacteriophage-mediated transduction.',
        ],
        misconception: 'Assuming MHC Class I is restricted to immune cells misses that EVERY nucleated somatic cell displays endogenous self/viral peptides on MHC I to alert CD8+ T cells.',
        dataRows: [
          ['MHC I vs. MHC II', 'MHC I (all nucleated) -> CD8+; MHC II (APCs) -> CD4+', 'Rule of 8: 1x8 = 8 and 2x4 = 8'],
          ['Bacterial gene transfer', 'Transformation (naked DNA), Transduction (phage), Conjugation (pilus)', 'Match exact vector to transfer mechanism'],
          ['RNA viruses', '+ssRNA translates directly; -ssRNA brings RdRp; retrovirus brings RT', 'Only retroviruses integrate DNA into host genome'],
        ],
        retrieval: [
          'Why must a negative-sense single-stranded RNA virus package its own RNA-dependent RNA polymerase inside the virion?',
          'Contrast the cells that express MHC I versus MHC II and the T-cell co-receptor that binds each.',
        ],
        transfer: 'Use the Rule of 8 (MHC I -> CD8+, MHC II -> CD4+) and endogenous-vs-exogenous antigen origin to solve immunity passages immediately.',
        check: {
          prompt: 'Which cell-surface complex presents endogenous viral peptides synthesized inside an infected hepatocyte directly to CD8+ cytotoxic T lymphocytes?',
          choices: [
            'MHC Class I molecules.',
            'MHC Class II complexes restricted exclusively to dendritic cells and B cells.',
            'Secreted IgE antibodies bound along circulating mast-cell plasma membranes.',
            'Surface complement C3b fragments coating extracellular Gram-positive capsules.',
          ],
          answerIndex: 0,
          rationale: 'Every nucleated somatic cell (including hepatocytes) processes intracellular viral proteins via proteasomes and loads them onto MHC Class I for recognition by CD8+ cytotoxic T cells.',
        },
      },
      {
        heading: 'Organ Systems Physiology, Endocrinology, and Population Genetics',
        keyTerms: ['Action Potential Phases', 'Nephron Countercurrent', 'Peptide vs. Steroid Hormones', 'Oxygen-Hemoglobin Bohr Shift', 'Hardy-Weinberg Equilibrium'],
        content: 'Systems physiology integrates homeostasis across nervous, endocrine, cardiovascular, respiratory, and renal loops. In neurons, voltage-gated Na+ influx drives depolarization, voltage-gated K+ efflux drives repolarization, and inactivated Na+ channels enforce the absolute refractory period (ensuring unidirectional propagation). In the nephron, the descending loop of Henle is strictly water-permeable (concentrating filtrate) while the thick ascending limb actively pumps Na+/K+/2Cl- out while staying water-impermeable (diluting filtrate); ADH inserts aquaporin-2 channels in the collecting duct, and aldosterone upregulates distal Na+ reabsorption and K+ secretion. In hemoglobin physiology, right-shifting the O2 dissociation curve (CADET face right: elevated CO2, Acid/low pH, 2,3-BPG, Exercise, Temperature) lowers O2 affinity to unload oxygen into active tissues. In population genetics, apply p + q = 1 and p^2 + 2pq + q^2 = 1 cleanly under random mating and zero selection/drift/migration.',
        examples: [
          'Hormone signaling: Water-soluble peptide hormones bind surface GPCRs for fast second-messenger cascades (cAMP/IP3); lipid-soluble steroids cross membranes to regulate nuclear gene transcription slowly.',
          'Hemoglobin Bohr effect: Exercising skeletal muscle produces lactic acid and CO2, lowering pH and shifting the Hb-O2 curve right to release O2 locally.',
        ],
        nonExamples: [
          'Claiming aldosterone directly inserts aquaporin channels (ADH controls water-only aquaporins; aldosterone controls Na+/K+ pumps and ENaC channels, pulling water osmotically).',
          'Assuming a right shift of the hemoglobin curve means HIGHER oxygen affinity rather than LOWER affinity (higher P50, easier unloading).',
        ],
        misconception: 'Thinking a higher P50 on an oxygen-hemoglobin binding curve means tighter oxygen binding gets the axis backward: higher P50 requires MORE O2 pressure for 50% saturation, meaning LOWER affinity.',
        dataRows: [
          ['Peptide vs. Steroid', 'Peptide: surface receptor, fast; Steroid: intracellular, transcriptional', 'Thyroid hormones act intracellularly despite amino-acid origin'],
          ['Nephron regulation', 'ADH -> collecting-duct aquaporins (osmolarity down); Aldosterone -> Na+ in / K+ out', 'Aldosterone raises BP without changing plasma osmolarity'],
          ['Hardy-Weinberg', 'p + q = 1; p^2 (dom), 2pq (carrier), q^2 (recessive)', 'Always start by taking q = sqrt(recessive frequency)'],
        ],
        retrieval: [
          'How do ADH and aldosterone differ in their direct effects on plasma osmolarity and extracellular fluid volume?',
          'If an autosomal recessive trait affects 1 in 10,000 newborns, what fraction of the population are heterozygous carriers?',
        ],
        transfer: 'Remember "CADET, face right" (CO2, Acid, 2,3-BPG, Exercise, Temp -> right shift = lower affinity = greater O2 delivery to tissues).',
        check: {
          prompt: 'How does elevated plasma carbon dioxide and lower blood pH inside active skeletal muscle alter hemoglobin oxygen binding?',
          choices: [
            'Right-shifts the curve, lowering affinity.',
            'Left-shifts the dissociation curve so hemoglobin grips oxygen tightly.',
            'Eliminates cooperative sigmoidal binding into a flat horizontal plateau.',
            'Lowers the P50 value so tissues receive strictly less dissolved oxygen.',
          ],
          answerIndex: 0,
          rationale: 'Under the Bohr effect, elevated CO2 and H+ stabilize the tense (T) deoxyhemoglobin state, shifting the binding curve right (higher P50, lower affinity) to unload O2 into working muscle.',
        },
      },
    ],
  },

  // ---- Section 4: Psychological, Social, and Biological Foundations of Behavior (5 sections) ----
  {
    unit: 4,
    summary: 'Master sensation, neuroscience, conditioning, memory, developmental/clinical psychology, social influence, sociological paradigms, and health-disparity research methods.',
    objective: 'Distinguish overlapping behavioral theories, identify experimental confounders, and link social determinants directly to health outcomes.',
    sections: [
      {
        heading: 'Sensation, Perception, Neuroscience, and Sleep Architecture',
        keyTerms: ['Signal Detection Theory', 'Weber-Fechner Law', 'Bottom-Up vs. Top-Down', 'Limbic System & Broca/Wernicke', 'Sleep Waves (BAT-D)'],
        content: 'MCAT Psych/Soc pairs sensory psychophysics with clinical neuroanatomy. Signal detection theory separates true sensory sensitivity (d-prime) from decision response bias across four outcomes (hit, miss, false alarm, correct rejection). Weber law states the just-noticeable difference (JND) is a constant proportion of baseline stimulus intensity (dI / I = k). In visual processing, rods mediate dim-light scotopic peripheral vision while cones mediate sharp color photopic vision concentrated in the fovea. Memorize cortical language aphasia pairs: Broca area (left frontal) governs speech production (nonfluent, intact comprehension); Wernicke area (left temporal) governs language comprehension (fluent "word salad", poor comprehension). Track sleep EEG progression via BAT-D: Beta (awake alert) -> Alpha (relaxed eyes closed) -> Theta (N1/N2 with sleep spindles & K-complexes) -> Delta (N3 deep slow-wave sleep) -> REM (paradoxical beta-like EEG with skeletal muscle atonia).',
        examples: [
          'Signal detection bias: A radiologist using a liberal criterion catches more tumors (more hits) at the cost of more false alarms.',
          'Parallel visual streams: Parvocellular pathway resolves fine color/form detail slowly; magnocellular pathway tracks rapid motion with lower spatial resolution.',
        ],
        nonExamples: [
          'Confusing Broca expressive aphasia (halting, effortful speech with preserved comprehension) with Wernicke receptive aphasia (fluent nonsensical speech).',
          'Placing sleepwalking and night terrors in REM sleep instead of N3 slow-wave delta sleep (REM features muscular paralysis/atonia).',
        ],
        misconception: 'Assuming REM sleep exhibits slow delta waves overlooks why REM is called "paradoxical sleep"—brain EEG looks awake (sawtooth/beta-like) while the body stays paralyzed.',
        dataRows: [
          ['Aphasia distinction', 'Broca (frontal) = broken output; Wernicke (temporal) = fluent nonsense', 'Arcuate fasciculus lesion -> conduction aphasia'],
          ['Sleep stages', 'N1/N2 = theta (spindles/K); N3 = delta (sleepwalking); REM = dreams + atonia', 'REM periods lengthen across the night'],
          ['Psychophysics', 'Absolute threshold = 50% detection; Weber dI/I = k', 'Signal detection separates sensitivity from bias'],
        ],
        retrieval: [
          'Why do sleepwalking and night terrors happen during N3 slow-wave sleep rather than during vivid REM dreaming?',
          'Contrast bottom-up data-driven feature detection with top-down expectation-guided perception.',
        ],
        transfer: 'Check comprehension vs. fluency immediately on any aphasia vignette: intact comprehension + broken speech = Broca; impaired comprehension + fluent speech = Wernicke.',
        check: {
          prompt: 'During which stage of normal human sleep architecture do sleep spindles and K-complexes distinctively appear on an electroencephalogram?',
          choices: [
            'Non-REM Stage 2 (N2) sleep.',
            'Deep slow-wave Stage 3 (N3) delta sleep where night terrors arise.',
            'Paradoxical REM sleep accompanied by rapid eye movements and atonia.',
            'Quiet relaxed wakefulness dominated exclusively by synchronous alpha waves.',
          ],
          answerIndex: 0,
          rationale: 'N2 sleep is classically identified on EEG by background theta waves punctuated by brief bursts of sleep spindles and high-amplitude K-complexes.',
        },
      },
      {
        heading: 'Learning, Memory Systems, Cognition, and Stress Physiology',
        keyTerms: ['Operant Schedules', 'Classical Conditioning', 'Working vs. Episodic Memory', 'Cognitive Biases & Heuristics', 'James-Lange vs. Schachter-Singer'],
        content: 'Distinguish classical conditioning (involuntary stimulus-stimulus association: UCS -> UCR, CS -> CR) from operant conditioning (voluntary behavior shaped by consequences: reinforcement ALWAYS increases behavior, punishment ALWAYS decreases behavior; positive ADDS a stimulus, negative REMOVES an aversive stimulus!). Variable-ratio schedules (slot machines) generate the highest response rates and strongest extinction resistance. In memory, distinguish explicit/declarative memory (hippocampus-dependent episodic events and semantic facts) from implicit/procedural memory (basal ganglia/cerebellum motor skills), and separate proactive interference (old blocks new) from retroactive interference (new overwrites old). Compare the three classic emotion theories cleanly: James-Lange (arousal -> emotion), Cannon-Bard (arousal and emotion simultaneously), and Schachter-Singer two-factor (arousal + cognitive appraisal label -> emotion).',
        examples: [
          'Negative reinforcement: Buckling a seatbelt to STOP an annoying car chime removes an aversive stimulus and INCREASES future buckling.',
          'Availability heuristic: Overestimating airplane crash risk right after seeing vivid news footage because dramatic examples come easily to mind.',
        ],
        nonExamples: [
          'Labeling negative reinforcement as punishment—removing a headache via aspirin reinforces (increases) taking aspirin.',
          'Confusing proactive interference ("pro" = old forward blocking new password) with retroactive interference ("retro" = new backward erasing old phone number).',
        ],
        misconception: 'Calling negative reinforcement "punishment" is the single most common Psych/Soc error—always check behavior direction (up = reinforcement, down = punishment) first!',
        dataRows: [
          ['Operant matrix', 'Reinf = freq UP; Punish = freq DOWN | Pos = add; Neg = remove', 'Variable-ratio resists extinction strongest'],
          ['Emotion theories', 'JL: body -> feeling; CB: simultaneous; SS: body + label -> feeling', 'Lazarus puts cognitive appraisal FIRST'],
          ['Interference', 'Proactive = OLD blocks new; Retroactive = NEW blocks old', 'Check WHICH memory (old or new) is forgotten'],
        ],
        retrieval: [
          'Give a real clinical example distinguishing negative reinforcement from positive punishment.',
          'How does the Schachter-Singer two-factor theory differ from the Cannon-Bard theory of emotion?',
        ],
        transfer: 'On interference items, circle which item the person FORGOT: forgot the NEW item = proactive; forgot the OLD item = retroactive.',
        check: {
          prompt: 'When a patient takes ibuprofen to stop a throbbing migraine and consequently reaches for ibuprofen faster next month, what operant process is operating?',
          choices: [
            'Negative reinforcement.',
            'Positive punishment adding an unpleasant consequence after behavior.',
            'Negative punishment taking away a valued pleasant reward permanently.',
            'Classical extinction pairing a neutral chime with zero biological outcome.',
          ],
          answerIndex: 0,
          rationale: 'Removing an aversive stimulus (pain relief) that increases the future frequency of a voluntary behavior (taking ibuprofen) defines negative reinforcement.',
        },
      },
      {
        heading: 'Identity Development, Personality Perspectives, and Clinical Disorders',
        keyTerms: ['Erikson Psychosocial Stages', 'Kohlberg Moral Reasoning', 'Freud/Humanistic/Trait Models', 'Schizophrenia & Mood Disorders', 'Neurotransmitter Hypotheses'],
        content: 'Developmental and clinical psychology on the MCAT tests stage transitions, personality frameworks, and diagnostic criteria. Track Erikson\'s lifespan crises (trust vs. mistrust in infancy; identity vs. role confusion in adolescence; intimacy vs. isolation in young adulthood; generativity vs. stagnation in midlife; integrity vs. despair in late life) alongside Kohlberg\'s moral stages (preconventional reward/punishment, conventional social approval/law-and-order, postconventional universal ethical principles). Contrast personality frameworks: Big Five traits (OCEAN: Openness, Conscientiousness, Extraversion, Agreeableness, Neuroticism), Bandura reciprocal determinism (behavior, cognition, environment interact mutually), and Rogers humanistic unconditional positive regard. In psychopathology, separate Bipolar I (at least one full manic episode—depression not strictly required) from Bipolar II (hypomania + major depressive episode), and separate positive symptoms of schizophrenia (added distortions: hallucinations, delusions) from negative symptoms (absent normal functions: flat affect, avolition).',
        examples: [
          'Postconventional morality: Protesting an unjust statute peacefully because universal human dignity supersedes statutory conformity.',
          'Schizophrenia symptoms: Auditory hallucinations are positive symptoms (excess/added); blunted emotional expression and social withdrawal are negative symptoms (diminished).',
        ],
        nonExamples: [
          'Diagnosing Bipolar I when a patient exhibits only mild hypomania without functional impairment or hospitalization (that pattern fits Bipolar II when paired with depression).',
          'Treating "negative symptoms" of schizophrenia as "bad/hostile behavior" rather than deficits in normal emotional or motivational functioning.',
        ],
        misconception: 'Assuming "positive" and "negative" symptoms in schizophrenia mean "good" versus "bad" reverses clinical terminology: positive = present excess, negative = absent normal trait.',
        dataRows: [
          ['Bipolar I vs. II', 'Bipolar I: >= 1 full mania; Bipolar II: hypomania + major depression', 'Cyclothymia: chronic milder highs & lows (>= 2 yr)'],
          ['Schizophrenia', 'Positive: delusions/hallucinations; Negative: flat affect/avolition', 'Linked to mesolimbic dopamine hyperactivity'],
          ['Identity & Self', 'Self-efficacy = belief in task capability; Locus = internal vs. external', 'Role conflict = 2 roles clash; Role strain = 1 role pulls 2 ways'],
        ],
        retrieval: [
          'Contrast role conflict with role strain using a medical student example.',
          'Why does a patient with one full manic episode meet Bipolar I criteria even without a prior depressive episode?',
        ],
        transfer: 'Always check whether stress stems from TWO distinct statuses (role conflict: physician vs. parent) or conflicting demands within ONE status (role strain: student balancing lab vs. exam).',
        check: {
          prompt: 'In clinical psychiatry, how do negative symptoms of schizophrenia differ conceptually from positive symptoms?',
          choices: [
            'They reflect diminished normal functions.',
            'They represent dangerous aggressive outbursts directed toward family members.',
            'They consist exclusively of vivid visual hallucinations and paranoid beliefs.',
            'They denote beneficial protective coping habits that speed full recovery.',
          ],
          answerIndex: 0,
          rationale: 'Negative symptoms denote the reduction or absence of normal behavioral/emotional capacities (such as flat affect, avolition, or alogia), whereas positive symptoms add abnormal experiences.',
        },
      },
      {
        heading: 'Social Processes, Attitudes, Conformity, and Group Dynamics',
        keyTerms: ['Fundamental Attribution Error', 'Cognitive Dissonance', 'Social Facilitation vs. Loafing', 'Groupthink & Polarization', 'Dramaturgy (Goffman)'],
        content: 'Social psychology explores how situational forces reshape individual judgment and performance. Attribution theory highlights the Fundamental Attribution Error (over-attributing others\' mistakes to dispositional personality while excusing our own via situational pressures—actor-observer bias) and self-serving bias (claiming personal credit for wins, blaming bad luck for losses). In group dynamics, social facilitation boosts performance on SIMPLE or well-learned tasks in front of an audience (Yerkes-Dodson arousal) while impairing complex novel tasks; social loafing occurs when individual effort is pooled invisibly without personal accountability. Separate groupthink (suppressing dissent to preserve harmony) from group polarization (discussion pushing members toward a more extreme version of their initial leaning). In symbolic interactionism, Goffman\'s dramaturgical approach contrasts front-stage impression management with relaxed back-stage behavior.',
        examples: [
          'Cognitive dissonance: A smoker who knows tobacco causes cancer reduces mental tension by downplaying risk statistics or quitting.',
          'Conformity vs. Obedience: Asch line trials demonstrate peer conformity; Milgram shock trials demonstrate obedience to an authority figure.',
        ],
        nonExamples: [
          'Labeling group polarization as a group splitting into two opposing camps—polarization actually shifts the WHOLE like-minded group further toward one extreme pole.',
          'Confusing social facilitation (individual evaluated in public) with social loafing (individual hidden inside unmonitored group output).',
        ],
        misconception: 'Thinking "group polarization" means a group splits apart into opposing factions misses its true psychological meaning: homogeneous discussion intensifies the group\'s shared initial direction.',
        dataRows: [
          ['Attribution biases', 'FAE = dispositional bias for others; Self-serving = win=me, loss=luck', 'Actor-observer compares self vs. other directly'],
          ['Group effects', 'Facilitation = solo observed; Loafing = pooled anonymous', 'Groupthink = consensus pressure; Polarization = extreme shift'],
          ['Persuasion (ELM)', 'Central route = logic/data (lasting); Peripheral = celebrity/cues (brief)', 'Motivated audiences process via central route'],
        ],
        retrieval: [
          'Why does an audience improve an expert violinist\'s recital yet worsen a beginner\'s performance under social facilitation?',
          'Distinguish the central route from the peripheral route in the Elaboration Likelihood Model.',
        ],
        transfer: 'Verify accountability on group-performance vignettes: individually visible -> social facilitation; pooled anonymously -> social loafing.',
        check: {
          prompt: 'When a jury whose members already lean mildly toward a strict verdict discusses the case together and emerges unanimously favoring the maximum penalty, which phenomenon occurred?',
          choices: [
            'Group polarization.',
            'Social loafing driven by reduced individual accountability in committee.',
            'Bystander diffusion of responsibility preventing decisive collective action.',
            'Deindividuation causing anonymous panic inside an unorganized street crowd.',
          ],
          answerIndex: 0,
          rationale: 'Group polarization occurs when deliberation among like-minded individuals intensifies their pre-existing average inclination toward a more extreme shared position.',
        },
      },
      {
        heading: 'Sociological Paradigms, Stratification, Health Disparities, and Research Design',
        keyTerms: ['Functionalism vs. Conflict', 'Symbolic Interactionism', 'Cultural vs. Social Capital', 'Demographic Transition', 'Confounding & Validity'],
        content: 'Sociology and research design anchor the macro-level side of Psych/Soc. Contrast the three grand sociological paradigms: Structural Functionalism (macro: institutions maintain social stability via manifest intended functions and latent unintended functions), Conflict Theory (macro: power struggles over scarce wealth/status reproduce inequality), and Symbolic Interactionism (micro: shared meanings constructed through face-to-face symbols). Separate social capital (value of trusted interpersonal networks) from cultural capital (non-financial credentials, tastes, language fluency facilitating upward mobility). In epidemiology and research design, distinguish incidence (NEW cases per time period) from prevalence (TOTAL existing cases at a point in time), cross-sectional (one snapshot, no temporal causation) from longitudinal cohorts, and internal validity (free of confounders -> causal claim) from external validity (generalizable to broader populations).',
        examples: [
          'Manifest vs. latent function: A university\'s manifest function is academic credentialing; a latent function is forming lifelong professional and romantic networks.',
          'Incidence vs. prevalence: A life-extending chronic-disease drug keeps patients alive longer, INCREASING prevalence even if annual incidence stays constant.',
        ],
        nonExamples: [
          'Claiming a cross-sectional survey establishes temporal causation between neighborhood walkability and lower blood pressure.',
          'Equating social capital (network connections) with economic capital (liquid income and real-estate assets).',
        ],
        misconception: 'Assuming a treatment that prevents death from a chronic disease decreases disease prevalence forgets that longer survival keeps individuals inside the active-case pool, raising prevalence.',
        dataRows: [
          ['Macro vs. Micro', 'Functionalism & Conflict = Macro; Symbolic Interactionism = Micro', 'Check whether prompt focuses on power vs. stability'],
          ['Capital types', 'Social = networks/ties; Cultural = tastes/degrees; Economic = assets', 'Social reproduction passes privilege across generations'],
          ['Research validity', 'Internal = causal accuracy (controls); External = generalizability', 'Reliability = consistency (can be reliable yet invalid!)'],
        ],
        retrieval: [
          'Why can a survey instrument display high test-retest reliability while possessing poor construct validity?',
          'Explain why Stage 2 of the Demographic Transition Model experiences rapid population growth.',
        ],
        transfer: 'Spot macro power/inequality -> Conflict Theory; macro cohesion/manifest-latent -> Functionalism; micro face-to-face labels/meanings -> Symbolic Interactionism.',
        check: {
          prompt: 'Which sociological paradigm focuses primarily on how unequal access to wealth and institutional power perpetuates healthcare disparities across socioeconomic classes?',
          choices: [
            'Conflict theory.',
            'Structural functionalism emphasizing harmonious interdependence of institutions.',
            'Symbolic interactionism examining micro-level bedside gestures and greetings.',
            'Social constructionism analyzing shifting linguistic labels for everyday habits.',
          ],
          answerIndex: 0,
          rationale: 'Conflict theory analyzes society at the macro level as a competition over scarce resources and power, directly explaining how structural inequality sustains class disparities.',
        },
      },
    ],
  },
];

function buildMcatDiagrams(chapters) {
  const specs = [
    {
      id: 'mcat-diag-01',
      chapterIdx: 0,
      title: 'MCAT Chem/Phys Quantitative Problem-Solving Pipeline',
      altText: 'Five-stage flowchart showing how to solve MCAT Chem/Phys problems: unit conversion, equation selection, scaling ratio check, thermodynamic/kinetic boundary audit, and physiological sanity check.',
      caption: 'Use dimensional analysis and scaling ratios before full arithmetic on Chem/Phys items.',
      nodes: [
        { id: 'n1', label: '1. Parse Units & Target' },
        { id: 'n2', label: '2. Select Governing Law' },
        { id: 'n3', label: '3. Apply Scaling Ratio (r^4, 10^n)' },
        { id: 'n4', label: '4. Audit Signs & Boundary Conditions' },
        { id: 'n5', label: '5. Verify Physiological Sanity' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'SI alignment' },
        { from: 'n2', to: 'n3', label: 'proportional shortcut' },
        { from: 'n3', to: 'n4', label: 'kJ vs J / pH vs pKa' },
        { from: 'n4', to: 'n5', label: 'eliminate extremes' },
      ],
    },
    {
      id: 'mcat-diag-02',
      chapterIdx: 1,
      title: 'CARS Passage-Only Evidence & Transfer Decision Flow',
      altText: 'Five-stage flowchart illustrating CARS comprehension: separate author from cited critics, distill main thesis and tone, map paragraph function, test assumptions, and transfer abstract principles.',
      caption: 'Anchor every CARS choice strictly in the author\'s stated thesis and tone rather than outside trivia.',
      nodes: [
        { id: 'n1', label: '1. Tag Author vs. Cited Critics' },
        { id: 'n2', label: '2. Distill 1-Sentence Thesis & Tone' },
        { id: 'n3', label: '3. Map Rhetorical Function & Support' },
        { id: 'n4', label: '4. Abstract Topic-Neutral Principle' },
        { id: 'n5', label: '5. Match Novel Transfer / New Evidence' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'spot contrast pivots' },
        { from: 'n2', to: 'n3', label: 'within-text audit' },
        { from: 'n3', to: 'n4', label: 'strip surface nouns' },
        { from: 'n4', to: 'n5', label: 'beyond-text test' },
      ],
    },
    {
      id: 'mcat-diag-03',
      chapterIdx: 2,
      title: 'Bio/Biochem Experimental Pathway & Regulation Loop',
      altText: 'Five-stage flowchart connecting biochemical structure to experimental readout: identify gene/protein target, trace enzymatic/metabolic checkpoint, read gel or kinetic plot, check controls, and predict physiological output.',
      caption: 'Trace perturbations step-by-step from molecular mutation or inhibitor to cellular and organ-system output.',
      nodes: [
        { id: 'n1', label: '1. Identify Biomolecule & Compartment' },
        { id: 'n2', label: '2. Locate Rate-Limiting Checkpoint' },
        { id: 'n3', label: '3. Interpret Kinetics / Gel / Blot Data' },
        { id: 'n4', label: '4. Verify Positive & Negative Controls' },
        { id: 'n5', label: '5. Predict Homeostatic Feedback Shift' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'cytosol vs mito' },
        { from: 'n2', to: 'n3', label: 'Km/Vmax or kDa' },
        { from: 'n3', to: 'n4', label: 'rule out artifacts' },
        { from: 'n4', to: 'n5', label: 'organ compensation' },
      ],
    },
    {
      id: 'mcat-diag-04',
      chapterIdx: 3,
      title: 'Psych/Soc Behavioral Paradigm & Research Audit Flow',
      altText: 'Five-stage flowchart separating micro vs macro behavioral frameworks, diagnosing experimental study design, flagging confounders, distinguishing look-alike terms, and linking social determinants to health.',
      caption: 'Classify level of analysis (biological, individual, social, or structural) before selecting among closely related terms.',
      nodes: [
        { id: 'n1', label: '1. Classify Level (Bio/Micro/Macro)' },
        { id: 'n2', label: '2. Distinguish Look-Alike Constructs' },
        { id: 'n3', label: '3. Audit Study Design & Temporal Order' },
        { id: 'n4', label: '4. Screen Confounders & Validity Scope' },
        { id: 'n5', label: '5. Link Determinant to Health Outcome' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'paradigm match' },
        { from: 'n2', to: 'n3', label: 'exact definition' },
        { from: 'n3', to: 'n4', label: 'internal vs external' },
        { from: 'n4', to: 'n5', label: 'evidence-based conclusion' },
      ],
    },
  ];

  const diagrams = specs.map((s) => {
    const ch = chapters[s.chapterIdx];
    const unit = MCAT_UNITS[s.chapterIdx];
    return {
      id: s.id,
      type: 'concept-flow',
      domainId: unit.id,
      chapterId: ch.id,
      title: s.title,
      caption: s.caption,
      altText: s.altText,
      textAlternative: s.nodes.map((n) => n.label).join(' -> '),
      nodes: s.nodes,
      edges: s.edges,
      references: unitReferences(unit.unitNumber),
    };
  });

  const diagramPlacements = diagrams.map((d, idx) => ({
    id: `mcat-diag-place-${String(idx + 1).padStart(2, '0')}`,
    diagramId: d.id,
    chapterId: d.chapterId,
    sectionId: chapters[idx].sections[0].id,
    placement: 'after-overview',
  }));

  return { diagrams, diagramPlacements };
}

module.exports = { MCAT_CHAPTER_SPECS, buildMcatDiagrams };
