'use strict';

// Study layers for ASVAB Armed Services Vocational Aptitude Battery Native Learning Library
// (canonical ap-native schema):
// 5 quickReference sheets, 30 glossary terms, 6 misconceptionRemediationPlaybooks,
// 4 unique unscored ASVAB AFQT & Technical Career-Line Workshops, 20 source-reviewed flashcards,
// 5 memoryAids, 20 topicDiagnosticRoutes, 10 studySessionPlans, 5 spacedReviewPlans,
// 5 unitReviewRoutes, 3 reviewLadders, and 3 timed 75-item practiceForms.

const { ASVAB_UNITS, TOPIC_SPECS, unitReferences } = require('./asvab_blueprint.cjs');

function buildAsvabStudyLayers(chapters, items) {
  const quickReference = [
    {
      id: 'asvab-qr-1',
      domainId: ASVAB_UNITS[0].id,
      unitId: ASVAB_UNITS[0].id,
      title: 'Domain 1 Quick Reference: AFQT Arithmetic Reasoning (AR)',
      formulas: [
        'AFQT Composite = 2 × VE (WK + PC) + AR + MK (NO calculator permitted on the ASVAB!)',
        'Distance = Rate × Time | Round-Trip Average Speed (equal legs) = 2AB / (A + B)',
        'Two-Worker Combined Time = (A × B) / (A + B) | Simple Interest I = P × r × t (t in years)',
        'Unit Areas & Volumes: 1 yd = 3 ft -> 1 yd² = 9 ft² -> 1 yd³ = 27 ft³ | 1 gal = 4 qt = 8 pt = 16 cups',
      ],
      decisionRules: [
        'Opposite directions ADD speeds (R1 + R2); same-direction chase SUBTRACTS speeds (R_fast − R_slow).',
        'Percent change ALWAYS divides by the ORIGINAL (Old) baseline; sequential discounts MULTIPLY (1−d1)(1−d2).',
        'Mixture problems track PURE solute: C1·V1 + C2·V2 = C_final·(V1 + V2).',
      ],
      references: unitReferences(1),
    },
    {
      id: 'asvab-qr-2',
      domainId: ASVAB_UNITS[1].id,
      unitId: ASVAB_UNITS[1].id,
      title: 'Domain 2 Quick Reference: AFQT Mathematics Knowledge (MK)',
      formulas: [
        'Exponents & Factorials: aᵐ·aⁿ=aᵐ⁺ⁿ | a⁰=1 | a⁻ⁿ=1/aⁿ | n!/(n−2)!=n(n−1) | 0!=1',
        'Coordinate Geometry: m=(y2−y1)/(x2−x1) | Perp m2=−1/m1 | Dist=√((x2−x1)²+(y2−y1)²)',
        'Geometry: n-gon sum=(n−2)×180° | Circle C=2πr, A=πr² | Cylinder V=πr²h | Cone V=(1/3)πr²h',
        'Probability: P(E)=Favorable/Total | Independent P(A and B)=P(A)·P(B) | Disjoint P(A or B)=P(A)+P(B)',
      ],
      decisionRules: [
        'Multiplying or dividing an inequality by a NEGATIVE number immediately FLIPS the inequality sign.',
        'Never drop the middle term when squaring a binomial: (a + b)² = a² + 2ab + b²; a² − b² = (a − b)(a + b).',
        'ALWAYS cut diameter in half to get radius r BEFORE substituting into A = πr² or V = πr²h!',
      ],
      references: unitReferences(2),
    },
    {
      id: 'asvab-qr-3',
      domainId: ASVAB_UNITS[2].id,
      unitId: ASVAB_UNITS[2].id,
      title: 'Domain 3 Quick Reference: AFQT Verbal Expression (WK + PC)',
      formulas: [
        'Verbal Expression (VE = WK + PC) carries DOUBLE weight in AFQT = 2×VE + AR + MK!',
        'Morphology Decoder: Prefix (polarity/direction) + Root (core meaning) + Suffix (part of speech)',
        'High-Yield Pairs: bene-(good)/mal-(bad) | ante-(before)/anti-(against) | hyper-(over)/hypo-(under)',
        'PC Scope Filter: Main Idea = All Sentences (reject 1-detail Too-Narrow & sweeping Too-Broad traps)',
      ],
      decisionRules: [
        'On sentence-context WK, spot contrast cues (although, yet, despite, whereas) and predict your own word first.',
        'Watch classic WK false friends: inflammable = flammable; enervate = weaken; discrete = separate vs. discreet = tactful.',
        'Valid PC inferences MUST follow directly from printed facts; reject extreme absolutes ("always/never/only") unless stated.',
      ],
      references: unitReferences(3),
    },
    {
      id: 'asvab-qr-4',
      domainId: ASVAB_UNITS[3].id,
      unitId: ASVAB_UNITS[3].id,
      title: 'Domain 4 Quick Reference: General Science & Electronics (GS + EI)',
      formulas: [
        'Ohm\'s Law: V = I × R | Watt\'s Law: P = V × I = I²R = V²/R (1 kWh = 1,000 W × 1 hr)',
        'Series Resistors: R_eq = R1 + R2 (Same I) | Parallel: 1/R_eq = 1/R1 + 1/R2 -> R1·R2/(R1+R2) (Same V)',
        'AC Transformer: V_sec / V_pri = N_sec / N_pri (AC ONLY; ideal power V1·I1 = V2·I2 conserved)',
        '4-Band Resistor Color Code (0–9): Black(0) Brown(1) Red(2) Orange(3) Yellow(4) Green(5) Blue(6) Violet(7) Gray(8) White(9)',
      ],
      decisionRules: [
        'Ammeter connects in SERIES; Voltmeter connects in PARALLEL; Ohmmeter ONLY with circuit power OFF!',
        'Capacitors (Farads) store electric-field charge and block steady DC; Inductors (Henries) store magnetic energy; Diodes rectify AC -> DC.',
        'Arteries carry blood AWAY from heart; Atomic # = Protons; Isotopes differ in Neutrons; pH < 7 Acid (10×/unit); Weather = Troposphere.',
      ],
      references: unitReferences(4),
    },
    {
      id: 'asvab-qr-5',
      domainId: ASVAB_UNITS[4].id,
      unitId: ASVAB_UNITS[4].id,
      title: 'Domain 5 Quick Reference: Auto, Shop & Mechanical Comprehension (AS + MC)',
      formulas: [
        'Mechanical Advantage MA = Output Load / Input Effort | Lever MA = Effort Arm / Load Arm',
        'Inclined Plane MA = Ramp Length / Vertical Height | Pulley Ideal MA = Load-Supporting Rope Strands',
        'Meshing Gears: Driver Teeth × Driver RPM = Driven Teeth × Driven RPM (adjacent meshing gears REVERSE direction!)',
        'Torque τ = r × F | Pascal Hydraulics: F2 = F1 × (A2 / A1) (2× piston diameter = 4× area = 4× force!)',
      ],
      decisionRules: [
        'Lever Classes 1-2-3 = F-L-E (middle element): 1=Fulcrum (crowbar), 2=Load (wheelbarrow, MA>1), 3=Effort (tweezers, MA<1).',
        '4-Stroke Engine: Intake -> Compression (both valves shut) -> Power -> Exhaust; Battery starts, Alternator runs & recharges.',
        'Shopcraft: Tap = INTERNAL hole threads, Die = EXTERNAL shaft threads; Rip = with grain, Crosscut = across; Welding melts base metal.',
      ],
      references: unitReferences(5),
    },
  ];

  const glossary = [
    { term: 'AFQT (Armed Forces Qualification Test)', domainId: ASVAB_UNITS[0].id, definition: 'Enlistment-eligibility percentile derived from 2×VE (WK+PC) + AR + MK; determines baseline military branch qualification.' },
    { term: 'Harmonic Average Speed', domainId: ASVAB_UNITS[0].id, definition: 'Exact round-trip average speed over equal-distance legs at speeds A and B: 2AB / (A + B), always lower than (A+B)/2.' },
    { term: 'Combined Work-Rate Formula', domainId: ASVAB_UNITS[0].id, definition: 'For two workers finishing a job in A and B hours individually, combined time T = (A×B)/(A+B), always faster than min(A,B).' },
    { term: 'Sequential Percent Discount', domainId: ASVAB_UNITS[0].id, definition: 'Chained markdowns multiplying remaining factors (1−d1)(1−d2) rather than adding d1 + d2 linearly.' },
    { term: 'Cubic Yard Conversion', domainId: ASVAB_UNITS[0].id, definition: 'Three-dimensional volume identity 1 yd³ = 3³ = 27 ft³ (and 1 yd² = 3² = 9 ft²), critical for concrete and carpet AR problems.' },
    { term: 'Inequality Sign Reversal', domainId: ASVAB_UNITS[1].id, definition: 'Algebraic rule requiring the inequality direction (< or >) to flip whenever both sides are multiplied or divided by a negative number.' },
    { term: 'Difference of Squares', domainId: ASVAB_UNITS[1].id, definition: 'Factoring identity a² − b² = (a − b)(a + b) enabling instant quadratic factoring on calculator-free MK items.' },
    { term: 'Negative Exponent Rule', domainId: ASVAB_UNITS[1].id, definition: 'Identity a⁻ⁿ = 1 / aⁿ producing a positive reciprocal fraction (never a negative sign) for positive base a.' },
    { term: 'Perpendicular Slope', domainId: ASVAB_UNITS[1].id, definition: 'Slope of a line intersecting another at 90°, equal to the negative reciprocal m2 = −1 / m1 (product m1·m2 = −1).' },
    { term: 'Complementary vs. Supplementary Angles', domainId: ASVAB_UNITS[1].id, definition: 'Complementary angles sum to 90° (right corner); supplementary angles sum to 180° (straight line).' },
    { term: 'Pythagorean Triple', domainId: ASVAB_UNITS[1].id, definition: 'Exact integer right-triangle side sets satisfying a²+b²=c², notably 3-4-5, 5-12-13, 8-15-17, and 7-24-25.' },
    { term: 'Contrast Context Clue', domainId: ASVAB_UNITS[2].id, definition: 'Sentence hinge words (although, despite, yet, whereas) signaling that an unfamiliar WK word carries the opposite polarity.' },
    { term: 'Morphology (Prefix + Root + Suffix)', domainId: ASVAB_UNITS[2].id, definition: 'Structural word-decoding method combining Latin/Greek prefixes, roots, and suffixes to deduce standalone WK meanings.' },
    { term: 'False Friend Vocabulary Trap', domainId: ASVAB_UNITS[2].id, definition: 'Deceptive word whose spelling invites the opposite meaning (e.g., enervate = weaken, inflammable = easily ignited).' },
    { term: 'Too-Narrow Scope Distractor', domainId: ASVAB_UNITS[2].id, definition: 'Paragraph Comprehension main-idea trap quoting a single accurate detail while missing the overarching thesis of the whole passage.' },
    { term: 'Text-Bound Inference', domainId: ASVAB_UNITS[2].id, definition: 'A logical conclusion directly forced by combining stated passage facts without importing outside assumptions.' },
    { term: 'Mitochondria vs. Ribosomes', domainId: ASVAB_UNITS[3].id, definition: 'Mitochondria generate cellular ATP energy via respiration, whereas ribosomes assemble amino acids into proteins.' },
    { term: 'Mitosis vs. Meiosis', domainId: ASVAB_UNITS[3].id, definition: 'Mitosis produces two genetically identical diploid (2n) body cells; meiosis produces four unique haploid (n) reproductive gametes.' },
    { term: 'Isotope', domainId: ASVAB_UNITS[3].id, definition: 'Atoms of the same chemical element having identical proton counts (atomic number) but different neutron counts (mass number).' },
    { term: 'Ohm\'s Law & Watt\'s Law', domainId: ASVAB_UNITS[3].id, definition: 'Core electrical equations linking voltage, current, resistance, and power: V = I·R and P = V·I = I²R = V²/R.' },
    { term: 'Parallel Equivalent Resistance', domainId: ASVAB_UNITS[3].id, definition: 'Reciprocal resistance rule 1/R_eq = 1/R1 + 1/R2 (always smaller than the smallest branch resistor) with equal voltage across branches.' },
    { term: 'Transformer Turns Ratio', domainId: ASVAB_UNITS[3].id, definition: 'AC electromagnetic voltage scaling V_sec / V_pri = N_sec / N_pri conserving ideal power (V1·I1 = V2·I2); does not work on steady DC.' },
    { term: 'Diode Rectifier', domainId: ASVAB_UNITS[3].id, definition: 'Semiconductor junction conducting electrical current in one direction only (anode to cathode), converting AC into pulsating DC.' },
    { term: '4-Band Resistor Color Code', domainId: ASVAB_UNITS[3].id, definition: 'Standardized digit/multiplier encoding BBROYGBVGW (Black=0 through White=9; Gold=±5%, Silver=±10%).' },
    { term: 'Four-Stroke Engine Cycle', domainId: ASVAB_UNITS[4].id, definition: 'Sequential internal-combustion cycle: Intake -> Compression -> Power -> Exhaust, with camshaft rotating at half crankshaft speed.' },
    { term: 'Alternator', domainId: ASVAB_UNITS[4].id, definition: 'Belt-driven automotive AC generator with internal diodes supplying vehicle electrical power and recharging the 12V battery while running.' },
    { term: 'Tap vs. Die', domainId: ASVAB_UNITS[4].id, definition: 'Machinist threading tools: a tap cuts internal female threads inside a drilled hole; a die cuts external male threads on a rod.' },
    { term: 'Lever Classes (F-L-E 1-2-3)', domainId: ASVAB_UNITS[4].id, definition: 'Classification by middle component: Class 1 = Fulcrum (crowbar), Class 2 = Load (wheelbarrow, MA>1), Class 3 = Effort (tweezers, MA<1).' },
    { term: 'Gear Ratio & RPM Conservation', domainId: ASVAB_UNITS[4].id, definition: 'Meshing gears spin in opposite directions obeying T1·RPM1 = T2·RPM2 (smaller gear spins faster; larger gear delivers higher torque).' },
    { term: 'Pascal\'s Principle (Hydraulics)', domainId: ASVAB_UNITS[4].id, definition: 'Fluid-power law transmitting pressure P = F/A uniformly in an enclosed liquid so F2 = F1·(A2/A1) (2× diameter yields 4× force).' },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'asvab-play-1',
      domainId: ASVAB_UNITS[0].id,
      title: 'Eliminating Average-Speed, Chained-Discount & Cubic-Yard Traps (AR)',
      misconception: 'Averaging round-trip speeds linearly ((A+B)/2), adding chained discounts (20%+10%=30%), or dividing cubic feet by 3 to get cubic yards.',
      correction: 'Always compute Average Speed = Total Distance / Total Time = 2AB/(A+B), multiply discount retention factors (0.80×0.90=0.72 -> 28% off), and divide sq ft by 9 (3²) and cu ft by 27 (3³).',
      practiceDrill: 'Run 6 calculator-free drills pairing round-trip motion, two-pipe fill times, successive markdowns, and concrete-slab cubic yards.',
      references: unitReferences(1),
    },
    {
      id: 'asvab-play-2',
      domainId: ASVAB_UNITS[1].id,
      title: 'Fixing Inequality Sign Flips, Negative Exponents & Circle Diameters (MK)',
      misconception: 'Keeping inequality signs unchanged when dividing by negatives, treating 2⁻³ as −8, or squaring full circle diameter inside A = πr².',
      correction: 'Flip < / > every time you multiply or divide by a negative, convert a⁻ⁿ strictly to +1/aⁿ, and ALWAYS divide diameter by 2 before squaring in πr² or πr²h.',
      practiceDrill: 'Drill 8 rapid MK algebra/geometry conversions checking sign flips, factorial cancellations (8!/6!), perpendicular slopes (−1/m), and radius halving.',
      references: unitReferences(2),
    },
    {
      id: 'asvab-play-3',
      domainId: ASVAB_UNITS[2].id,
      title: 'Neutralizing WK False Friends & PC Scope/Outside-Knowledge Traps (VE)',
      misconception: 'Guessing "enervate" means energize or selecting true real-world facts on PC that were never stated in the paragraph.',
      correction: 'Use contrast hinges and Latin/Greek morphology on WK (memorizing false friends like enervate=weaken, inflammable=flammable), and anchor every PC choice strictly to printed passage evidence and scope.',
      practiceDrill: 'Complete 6 contrast-clue WK decodes and 4 PC paragraphs auditing Too-Narrow, Too-Broad, and Extreme-Quantifier distractors.',
      references: unitReferences(3),
    },
    {
      id: 'asvab-play-4',
      domainId: ASVAB_UNITS[3].id,
      title: 'Fixing Parallel Resistance, Transformer DC & Ammeter Wiring Mistakes (EI)',
      misconception: 'Adding parallel resistors directly, wiring an ammeter in parallel across a battery, or claiming a transformer steps up steady DC voltage.',
      correction: 'Parallel resistance ALWAYS shrinks via R1·R2/(R1+R2); ammeters wire in SERIES (voltmeters in PARALLEL, ohmmeters power OFF); transformers require AC changing flux and conserve power V1·I1 = V2·I2.',
      practiceDrill: 'Solve 6 DC series/parallel circuit reductions, 4 four-band resistor color decodes, and 3 AC transformer voltage/current problems.',
      references: unitReferences(4),
    },
    {
      id: 'asvab-play-5',
      domainId: ASVAB_UNITS[4].id,
      title: 'Mastering 4-Stroke Valves, Alternator vs. Battery & Tap vs. Die (AS)',
      misconception: 'Claiming the battery powers driving loads, diesel engines use spark plugs, or a die cuts internal threads inside a hole.',
      correction: 'Battery cranks the starter while the alternator powers vehicle loads and recharges; diesels use high-compression ignition; Tap = internal hole threads, Die = external shaft threads.',
      practiceDrill: 'Map all 4 strokes with piston direction and valve states, then match 10 automotive/shop components to exact mechanical functions.',
      references: unitReferences(5),
    },
    {
      id: 'asvab-play-6',
      domainId: ASVAB_UNITS[4].id,
      title: 'Correcting Fixed-Pulley MA, Gear Direction & Hydraulic Diameter Math (MC)',
      misconception: 'Claiming a single fixed pulley halves effort, meshing gears spin the same way, or doubling hydraulic piston diameter only doubles output force.',
      correction: 'A single fixed pulley has MA = 1 (changes direction only); direct meshing gears ALWAYS reverse spin (T1·RPM1=T2·RPM2); doubling piston diameter quadruples circular area (πr²) and QUADRUPLES hydraulic force!',
      practiceDrill: 'Calculate lever efforts across Classes 1–3, count load-supporting pulley strands, solve 3 gear trains, and compute 3 Pascal hydraulic lifts.',
      references: unitReferences(5),
    },
  ];

  // Exact 4 unscored ASVAB AFQT & Technical Career-Line Workshops specified in #396 (all unique arrays!)
  const constructedResponseWorkshops = [
    {
      id: 'asvab-ws-1',
      domainId: ASVAB_UNITS[0].id,
      title: 'AFQT Pacing & Word-Problem Translation Plan',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 25,
      prompt: 'You are preparing for the computer-adaptive CAT-ASVAB (no calculator permitted) where the four AFQT subtests — Arithmetic Reasoning (AR), Mathematics Knowledge (MK), Word Knowledge (WK), and Paragraph Comprehension (PC) — determine enlistment eligibility via AFQT = 2×VE + AR + MK. Design a complete pacing and translation workflow for four high-miss AFQT problems: a round-trip speed leg, a 2-pipe fill-plus-drain tank, a chained 20% + 15% discount, and a 12 ft × 15 ft × 6 in concrete pour in cubic yards.',
      taskParts: [
        'Write the exact calculator-free setup equation and mental reasonableness check for each of the four AR word problems.',
        'Build a CAT-ASVAB pacing strategy balancing early-item accuracy (which shapes adaptive difficulty) against finishing every subtest without random last-minute guessing penalties.',
        'Design a 10-minute daily Verbal Expression (WK + PC) routine capitalizing on VE\'s double weight in AFQT = 2×VE + AR + MK.',
      ],
      planningFrame: [
        'List known variables, units, and exact target quantity before writing any arithmetic step.',
        'Check classic traps: 2AB/(A+B) for equal-distance speed, 1/A − 1/B for open drains, (1−d1)(1−d2) for chained discounts, and /27 for cubic yards.',
        'Allocate strict per-item checkpoints (e.g., ~2.5 min/item on AR, ~1.3 min/item on MK, ~0.7 min/item on WK).',
      ],
      successCriteria: [
        'Produces exact error-free arithmetic setups for all four AR templates without a calculator.',
        'Explains how CAT-ASVAB adapts item difficulty and why pacing prevents end-of-subtest penalty cliffs.',
        'Quantifies why double-weighted Verbal Expression (2×VE) offers high AFQT score return alongside AR and MK.',
      ],
      sampleOutline: [
        'Part 1 (AR Translations): Speed -> 2AB/(A+B); Pipe+Drain -> 1/T_fill − 1/T_drain; Discount -> P×0.80×0.85 = 0.68P (32% net off); Concrete -> (12×15×0.5)/27 = 90/27 = 3.33 yd³.',
        'Part 2 (CAT Pacing): Protect the first 5–8 adaptive questions with careful unit checks; flag/narrow to 2 choices if stuck >2.5 min on AR so the final 5 items are never left blank.',
        'Part 3 (Double-Weight VE Plan): Daily 10 Latin/Greek roots + 3 timed PC paragraphs enforcing text-only evidence and rejecting extreme-quantifier distractors.',
      ],
      commonPitfalls: [
        'Averaging round-trip speeds linearly or adding sequential discounts (20% + 15% = 35% instead of 32%).',
        'Forgetting to convert 6 inches to 0.5 feet or dividing cubic feet by 9 instead of 27.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'asvab-ws-2',
      domainId: ASVAB_UNITS[3].id,
      title: 'Electronics Circuit & Ohm\'s/Watt\'s Law Diagnostic Sheet',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 25,
      prompt: 'A field communications rack runs on a 24V DC power bus feeding two parallel branches (12 Ω and 4 Ω) wired in series with a 5 Ω current-limiting resistor, alongside an AC 120V-to-24V step-down power supply using a 4-diode bridge rectifier and filter capacitor. Construct an Electronics Information (EI) diagnostic worksheet solving every electrical quantity and troubleshooting procedure.',
      taskParts: [
        'Reduce the mixed DC network step-by-step to find parallel branch R_p, total R_total, source current I_total, voltage drops across the 5 Ω resistor and parallel bank, individual branch currents, and total power P_total.',
        'Specify exact transformer turns ratio (N_pri : N_sec) for 120V AC -> 24V AC, explain why transformers fail on DC, and trace how the bridge rectifier and capacitor convert AC into smooth DC.',
        'Decode two chassis resistors (Yellow-Violet-Red-Gold and Brown-Black-Orange-Silver) and state safe meter placement for an ammeter, voltmeter, and ohmmeter.',
      ],
      planningFrame: [
        'Step 1: Collapse parallel 12 Ω || 4 Ω -> (12×4)/(12+4) = 3 Ω; add series 5 Ω -> R_total = 8 Ω.',
        'Step 2: Apply Ohm\'s Law I_total = 24 / 8 = 3 A; V_5Ω = 15 V; V_parallel = 9 V; I_12Ω = 0.75 A, I_4Ω = 2.25 A; P = 24 × 3 = 72 W.',
        'Step 3: Check 5:1 transformer ratio (120/24 = 5:1), BBROYGBVGW resistor bands, and series-ammeter / parallel-voltmeter / power-off-ohmmeter safety rules.',
      ],
      successCriteria: [
        'Accurately solves R_p = 3 Ω, R_total = 8 Ω, I_total = 3 A, V_5Ω = 15 V, V_par = 9 V, branch currents 0.75 A & 2.25 A (sum = 3 A), and P = 72 W.',
        'Correctly calculates 5:1 step-down turns ratio, explains electromagnetic induction requiring AC, and identifies diode rectification + capacitor filtering.',
        'Decodes 4.7 kΩ ±5% and 10 kΩ ±10% accurately and prohibits parallel ammeter wiring or live ohmmeter testing.',
      ],
      sampleOutline: [
        'DC Circuit Audit: R_p = 48/16 = 3 Ω -> R_tot = 3 + 5 = 8 Ω -> I_tot = 24/8 = 3 A -> V_5 = 15 V, V_p = 9 V (I_12 = 0.75 A, I_4 = 2.25 A) -> P_tot = 72 W.',
        'AC Power Supply: 120V -> 24V requires a 5:1 primary-to-secondary turns ratio (AC only; steady DC produces zero changing flux); 4 diodes perform full-wave rectification and the capacitor smooths DC ripple.',
        'Bench Safety & Color Codes: Yellow-Violet-Red-Gold = 4,700 Ω ±5%; Brown-Black-Orange-Silver = 10,000 Ω ±10%; connect Ammeter in SERIES, Voltmeter in PARALLEL, and Ohmmeter strictly with POWER OFF.',
      ],
      commonPitfalls: [
        'Adding the 12 Ω and 4 Ω parallel branches as 16 Ω instead of 3 Ω.',
        'Wiring an ammeter in parallel across the 24V bus or starting the resistor color code at Black = 1 instead of 0.',
      ],
      references: unitReferences(4),
    },
    {
      id: 'asvab-ws-3',
      domainId: ASVAB_UNITS[4].id,
      title: 'Mechanical Advantage, Gears & Hydraulics Engineering Drill',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 25,
      prompt: 'A motor-pool maintenance bay must lift a 1,200-lb diesel engine block using three candidate mechanical setups: (A) a 4-supporting-strand block-and-tackle hoist, (B) a Class 1 pry lever with a 6-ft effort arm and 1.5-ft load arm, and (C) a hydraulic jack with a 1-inch diameter input piston and a 4-inch diameter output piston, plus a 20-tooth input gear turning clockwise at 600 RPM meshing with a 60-tooth winch gear. Complete the full Mechanical Comprehension engineering audit.',
      taskParts: [
        'Calculate ideal Mechanical Advantage and required input effort force for Setup A (4-strand pulley), Setup B (Class 1 lever), and Setup C (1-in to 4-in diameter hydraulic press).',
        'Determine the output RPM, rotation direction, and torque multiplication factor of the 20-tooth -> 60-tooth meshing gear pair.',
        'Explain why every ideal machine conserves total mechanical Work (F × d), calculating the input rope/piston distance needed to raise the engine 1 foot in Setup A and Setup C.',
      ],
      planningFrame: [
        'Setup A: MA = 4 -> Effort = 1,200 / 4 = 300 lbs (pull 4 ft of rope per 1 ft lift).',
        'Setup B: MA = 6 / 1.5 = 4 -> Effort = 1,200 / 4 = 300 lbs.',
        'Setup C: Area scales with DIAMETER SQUARED! (4 / 1)² = 16 -> MA = 16 -> Effort = 1,200 / 16 = 75 lbs (pump 16 ft of stroke per 1 ft lift!).',
      ],
      successCriteria: [
        'Correctly computes MA = 4 (300 lbs) for pulley and lever, AND MA = 16 (75 lbs) for the hydraulic jack using squared diameter ratio (4² = 16, NOT 4!).',
        'Computes 60-tooth gear speed = (20 × 600) / 60 = 200 RPM spinning COUNTERCLOCKWISE with 3× torque gain.',
        'Verifies work conservation: 300 lb × 4 ft = 75 lb × 16 ft = 1,200 ft-lb.',
      ],
      sampleOutline: [
        'Effort Audit: Pulley (4 supporting strands) = 300 lbs; Lever (6/1.5 = 4) = 300 lbs; Hydraulic Press (A2/A1 = (4/1)² = 16) = 1,200/16 = 75 lbs.',
        'Gear Train: RPM2 = (20 × 600) / 60 = 200 RPM; adjacent meshing reverses clockwise input to COUNTERCLOCKWISE output while tripling torque (60/20 = 3×).',
        'Work Conservation: No machine creates free energy — Setup A trades 4 ft of rope pull per 1 ft rise (1,200 ft-lb), while Setup C trades 16 ft of small-piston stroke for 1 ft of heavy lift (1,200 ft-lb).',
      ],
      commonPitfalls: [
        'Using the linear diameter ratio (4:1 -> 300 lbs) instead of the circular area ratio (4²:1² = 16:1 -> 75 lbs) in Pascal hydraulic calculations.',
        'Claiming two directly meshing spur gears turn in the same clockwise direction.',
      ],
      references: unitReferences(5),
    },
    {
      id: 'asvab-ws-4',
      domainId: ASVAB_UNITS[2].id,
      title: 'Military Career Line-Score (GT/EL/MM/CL) Study Roadmap',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 20,
      prompt: 'An enlisted applicant aims to qualify for high-demand technical MOS/rating tracks across Army/Marine Corps/Air Force/Navy career fields requiring strong General Technical (GT = VE + AR), Electronics (EL = GS + AR + MK + EI), Mechanical Maintenance (MM = Auto/Shop + MC + EI), and Clerical/Admin (CL = VE + AR + MK) line scores. Build a targeted 4-week ASVAB study roadmap.',
      taskParts: [
        'Map each of the 5 pack domains (AR, MK, WK+PC, GS+EI, AS+MC) directly onto the AFQT baseline and the GT, EL, MM, and CL military career composites.',
        'Prioritize subtest study hours for an applicant who currently scores strong in Auto/Shop and Mechanical (80%+) but weak in Algebra (MK) and Electronics (EI) (~55%).',
        'Define concrete weekly timed-practice milestones (using the pack\'s 3 timed 75-item forms and 20 diagnostic topic routes) to verify readiness before scheduling the official DoD MEPS test.',
      ],
      planningFrame: [
        'Highlight overlap multipliers: AR feeds AFQT, GT, EL, and CL simultaneously; VE feeds AFQT (×2), GT, and CL; MK feeds AFQT, EL, and CL.',
        'Target highest-leverage gaps first: MK algebra/geometry + EI Ohm/Watt/parallel circuits directly unlock both AFQT and Electronics (EL) career fields.',
        'Schedule weekly diagnostic reviews, flashcard spacing, and no-calculator timed drills.',
      ],
      successCriteria: [
        'Accurately maps AFQT (2VE+AR+MK) and career composites (GT, EL, MM, CL) to their underlying ASVAB subtests.',
        'Reallocates study time toward MK and EI weak zones while maintaining AS/MC strength via light spaced review.',
        'Establishes measurable no-calculator accuracy (>=80% per domain) and pacing benchmarks across all 3 timed practice forms.',
      ],
      sampleOutline: [
        'Composite Leverage Map: AR + VE + MK drive AFQT + GT + CL; adding GS + EI unlocks EL (avionics/cyber/radar); adding AS + MC unlocks MM (aviation/diesel mechanics).',
        '4-Week Allocation: Weeks 1–2 focus 60% on MK algebra/geometry & EI circuits/color codes, 25% on AFQT AR/VE daily drills, 15% on AS/MC maintenance; Weeks 3–4 shift to full timed 75-item forms and weak-topic route remediation.',
        'Readiness Gate: Achieve >=80% accuracy without a calculator on Forms 1–3, zero repeated circuit/percent traps, and steady pacing before booking official MEPS testing.',
      ],
      commonPitfalls: [
        'Over-studying already strong AS/MC topics while neglecting double-weighted VE or weak MK/EI gates that block EL/GT career eligibility.',
        'Practicing with a calculator at home when the official ASVAB strictly prohibits calculators.',
      ],
      references: unitReferences(3),
    },
  ];

  // 20 source-reviewed flashcards (1 per topic, back >= 80 chars, unique fronts & backs)
  const flashcardSpecs = [
    ['Round-Trip Average Speed & Relative Motion (AR)', 'Opposite-direction speeds ADD (R1+R2); same-direction chase SUBTRACTS (R1−R2). Equal-distance round-trip average speed = 2AB / (A + B), always lower than (A+B)/2.'],
    ['Combined Work-Rate & Mixture Conservation (AR)', 'Two workers finishing in A and B hours together take T = (A×B)/(A+B) (subtract an open drain rate). Mixtures conserve pure solute: C1·V1 + C2·V2 = C_final·(V1 + V2).'],
    ['Percent Change, Chained Discounts & Simple Interest (AR)', 'Percent change ALWAYS divides by Old: (New−Old)/Old. Chained discounts multiply retention factors (1−d1)(1−d2). Simple Interest I = P×r×t with time t strictly in YEARS.'],
    ['Linear, Square & Cubic Yard Conversions (AR)', 'Because 1 yd = 3 ft, squaring gives 1 yd² = 9 ft² (carpet/paint) and cubing gives 1 yd³ = 27 ft³ (concrete/soil). Also 1 mi = 5,280 ft and 1 gal = 4 qt = 8 pt = 16 cups.'],
    ['Inequality Sign Flip & Special Quadratics (MK)', 'Multiplying or dividing an inequality by a NEGATIVE number flips the < or > sign. Never drop 2ab in (a+b)² = a²+2ab+b²; factor a²−b² = (a−b)(a+b).'],
    ['Exponents, Negative Powers, Factorials & Primes (MK)', 'For a≠0, a⁰ = 1 and a⁻ⁿ = 1/aⁿ (reciprocal, never negative!). Cancel factorials before multiplying (8!/6! = 56; 0!=1). Two is the smallest and only even prime (1 is NOT prime).'],
    ['Coordinate Slope, Parallel/Perpendicular & Distance (MK)', 'Slope m = (y2−y1)/(x2−x1); horizontal m=0, vertical m=undefined. Parallel lines share m; perpendicular slopes satisfy m2 = −1/m1. Distance d = √(Δx² + Δy²).'],
    ['Angles, Polygons, Circles, Solids & Probability (MK)', 'Complementary = 90°, Supplementary = 180°, n-gon sum = (n−2)×180°. Halve diameter to r BEFORE computing A=πr² or Cyl V=πr²h. Independent AND multiplies; disjoint OR adds.'],
    ['WK Context Clues & Double-Weighted VE Leverage', 'Verbal Expression (VE = WK+PC) counts DOUBLE in AFQT = 2×VE + AR + MK. Spot contrast cues (although, despite, yet, whereas) and predict your own word before reading options.'],
    ['WK Greek/Latin Morphology & Classic False Friends', 'Combine prefixes (bene/mal, ante/anti, circum/sub) with roots (spect, cred, tract, ver) to decode standalone words. Remember: enervate = weaken and inflammable = easily ignited!'],
    ['PC Main Idea Scope & Quantifier Fidelity', 'Main Idea covers the ENTIRE paragraph — reject single-sentence Too-Narrow traps and sweeping Too-Broad claims. Match qualifiers ("some/often") strictly against extreme absolutes.'],
    ['PC Text-Bound Logical Inference & Author Tone', 'A valid inference is the smallest airtight step forced by printed passage facts with zero outside guessing. Calibrate tone to exact emotional intensity (usually objective/analytical).'],
    ['GS Cell Organelles, Mitosis/Meiosis & Blood Vessels', 'Mitochondria make ATP; ribosomes build proteins. Mitosis yields 2 identical 2n body cells; meiosis yields 4 unique n gametes. Arteries ALWAYS carry blood AWAY from the heart.'],
    ['GS Atomic Structure, pH Scale & Atmosphere Layers', 'Atomic # = protons; isotopes differ ONLY in neutrons. pH <7 acid, 7 neutral, >7 base (10× per unit). Weather occurs in the Troposphere; protective ozone sits in the Stratosphere.'],
    ['EI Ohm\'s/Watt\'s Laws, Series/Parallel & Meters', 'V = I·R and P = V·I = I²R. Series keeps current equal (R adds); parallel keeps voltage equal (R_eq = R1·R2/(R1+R2)). Wire Ammeter in SERIES, Voltmeter in PARALLEL, Ohmmeter power OFF.'],
    ['EI Capacitors, Transformers, Diodes & Color Codes', 'Capacitors (Farads) block steady DC; Inductors (Henries) oppose current changes; AC Transformers obey V2/V1 = N2/N1; Diodes rectify AC->DC. Color codes 0–9 = BBROYGBVGW.'],
    ['AS Four-Stroke Engine, Alternator & Cooling System', '4-Stroke order: Intake -> Compression (both valves closed) -> Power -> Exhaust. Battery cranks starter; Alternator runs loads & recharges; Water pump circulates coolant to radiator.'],
    ['AS Shop Threading (Tap/Die), Saws & Metal Joining', 'Tap cuts INTERNAL threads inside a hole; Die cuts EXTERNAL threads on a rod. Rip saw cuts WITH grain; Crosscut cuts ACROSS. Soldering/brazing melt filler only; Welding melts base metal.'],
    ['MC Lever Classes (F-L-E), Pulleys & Inclined Planes', 'Middle element defines Lever Class 1-2-3 = F-L-E (Fulcrum=crowbar, Load=wheelbarrow MA>1, Effort=tweezers MA<1). Single fixed pulley MA = 1; Ramp MA = Length/Height.'],
    ['MC Gear Ratios, Torque & Pascal Hydraulic Force', 'Meshing gears reverse spin and obey T1·RPM1 = T2·RPM2 (smaller gear spins faster). Torque τ = r·F. Pascal Hydraulics: F2 = F1·(A2/A1) — doubling piston diameter QUADRUPLES output force!'],
  ];

  const flashcards = flashcardSpecs.map(([front, back], idx) => {
    const t = TOPIC_SPECS[idx];
    const unit = ASVAB_UNITS[t.unit - 1];
    return {
      id: `asvab-fc-${String(idx + 1).padStart(2, '0')}`,
      domainId: unit.id,
      unitId: unit.id,
      topicId: t.id,
      front,
      back,
      reviewStatus: 'source-reviewed-editorial-pass',
      references: unitReferences(t.unit),
    };
  });

  const memoryAids = [
    {
      id: 'asvab-aid-1',
      domainId: ASVAB_UNITS[0].id,
      title: 'AFQT "2-VE + AR + MK" & Yard Powers "3 - 9 - 27"',
      mnemonic: 'AFQT = 2×VE + AR + MK; 1 yd = 3 ft -> 1 yd² = 9 ft² -> 1 yd³ = 27 ft³; Avg Speed = 2AB/(A+B); Work = (AB)/(A+B)!',
      explanation: 'Locks in the AFQT weighting and the four most frequently missed calculator-free AR formulas.',
      references: unitReferences(1),
    },
    {
      id: 'asvab-aid-2',
      domainId: ASVAB_UNITS[1].id,
      title: 'MK Geometry & Algebra "Corner-90 / Straight-180 / Flip-Neg"',
      mnemonic: 'Complementary=90° (Corner), Supplementary=180° (Straight); Divide by Negative -> FLIP Sign; Halve Diameter BEFORE πr²!',
      explanation: 'Prevents the top three fast-paced MK slips on angles, linear inequalities, and circle/cylinder areas.',
      references: unitReferences(2),
    },
    {
      id: 'asvab-aid-3',
      domainId: ASVAB_UNITS[2].id,
      title: 'WK Morphology "Bene-Good / Mal-Bad" & PC "1-Millimeter Rule"',
      mnemonic: 'Predict BEFORE choices; Enervate=Weaken, Inflammable=Burns!; PC Inference = stay 1 mm from printed text!',
      explanation: 'Eliminates false-friend vocabulary guesses and out-of-scope speculation on double-weighted Verbal Expression.',
      references: unitReferences(3),
    },
    {
      id: 'asvab-aid-4',
      domainId: ASVAB_UNITS[3].id,
      title: 'Electronics "BBROYGBVGW (0–9)" & "S-I / P-V" Circuit Rule',
      mnemonic: '0-Blk, 1-Brn, 2-Red, 3-Org, 4-Yel, 5-Grn, 6-Blu, 7-Vio, 8-Gry, 9-Wht; Series=Same I (Ammeter Series), Parallel=Same V (Voltmeter Parallel)!',
      explanation: 'Guarantees instant resistor color-code decoding and error-free series/parallel circuit and meter wiring.',
      references: unitReferences(4),
    },
    {
      id: 'asvab-aid-5',
      domainId: ASVAB_UNITS[4].id,
      title: 'Auto/Mech "Suck-Squeeze-Bang-Blow", "Tap-IN / Die-OUT" & "F-L-E 1-2-3"',
      mnemonic: '4-Stroke = I-C-P-E; Tap IN / Die OUT; Levers 1-2-3 = F-L-E (middle); Gears T1·RPM1 = T2·RPM2; Hydraulic 2× Diam = 4× Force!',
      explanation: 'Integrates automotive engine cycles, shop threading, lever classes, gear ratios, and Pascal hydraulic scaling.',
      references: unitReferences(5),
    },
  ];

  // 20 Topic Diagnostic Routes
  const topicDiagnosticRoutes = TOPIC_SPECS.map((t) => {
    const unit = ASVAB_UNITS[t.unit - 1];
    const ch = chapters[t.unit - 1];
    const sec = ch.sections[t.sec];
    const matchingItems = items.filter((it) => it.topicIds.includes(t.id));
    return {
      id: `asvab-route-${t.id.replace('.', '-')}`,
      topicId: t.id,
      domainId: unit.id,
      unitId: unit.id,
      chapterId: ch.id,
      sectionId: sec.id,
      label: `Topic ${t.id}: ${t.label}`,
      itemIds: matchingItems.map((it) => it.id),
      recommendedMinutes: 15,
    };
  });

  // 10 Study Session Plans
  const studySessionPlans = [];
  for (let i = 0; i < 10; i += 1) {
    const uIdx = Math.floor(i / 2);
    const ch = chapters[uIdx];
    const secStart = (i % 2) * 2;
    const targetSecs = ch.sections.slice(secStart, secStart + 2);
    const secIds = new Set(targetSecs.map((s) => s.id));
    const sessItems = items.filter((it) => secIds.has(it.learningSectionId)).slice(0, 15);
    studySessionPlans.push({
      id: `asvab-session-${String(i + 1).padStart(2, '0')}`,
      title: `Session ${i + 1}: ${ch.shortTitle} — ${targetSecs.map((s) => s.heading.split(' ')[0]).join(' & ')}`,
      domainId: ch.domainId,
      chapterIds: [ch.id],
      sectionIds: targetSecs.map((s) => s.id),
      itemIds: sessItems.map((it) => it.id),
      estimatedMinutes: 35,
    });
  }

  // 5 Spaced Review Plans (1 per domain)
  const spacedReviewPlans = ASVAB_UNITS.map((u, idx) => ({
    id: `asvab-spaced-d${u.unitNumber}`,
    domainId: u.id,
    unitId: u.id,
    title: `Domain ${u.unitNumber} Spaced ASVAB Mastery: ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    chapterIds: [chapters[idx].id],
    flashcardIds: flashcards.filter((f) => f.domainId === u.id).map((f) => f.id),
    itemIds: items.filter((it) => it.domainId === u.id).slice(0, 20).map((it) => it.id),
  }));

  // 5 Unit Review Routes
  const unitReviewRoutes = ASVAB_UNITS.map((u, idx) => ({
    id: `asvab-unit-route-${u.unitNumber}`,
    domainId: u.id,
    unitId: u.id,
    title: `Domain ${u.unitNumber} Comprehensive Review: ${u.shortLabel}`,
    chapterId: chapters[idx].id,
    sectionIds: chapters[idx].sections.map((s) => s.id),
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  // 3 Review Ladders
  const reviewLadders = [
    {
      id: 'asvab-ladder-afqt-core',
      title: 'Ladder 1: Core AFQT Foundations (AR, MK & Verbal Expression)',
      difficultyFilter: 'foundational',
      itemIds: items.filter((it) => it.difficulty === 'foundational').slice(0, 45).map((it) => it.id),
      estimatedMinutes: 45,
    },
    {
      id: 'asvab-ladder-tech-math',
      title: 'Ladder 2: Quantitative & Technical Engineering Math (AR, MK, EI & MC)',
      difficultyFilter: 'moderate',
      itemIds: items.filter((it) => it.difficulty === 'moderate').slice(0, 60).map((it) => it.id),
      estimatedMinutes: 65,
    },
    {
      id: 'asvab-ladder-full-composite',
      title: 'Ladder 3: Full Military Career-Line Composite Mastery (GT/EL/MM/CL)',
      difficultyFilter: 'all',
      itemIds: items.filter((_, idx) => idx % 4 === 0).slice(0, 75).map((it) => it.id),
      estimatedMinutes: 90,
    },
  ];

  // 3 Timed Practice Forms (75 items each, proportional to 65/65/60/55/55)
  const byDomain = ASVAB_UNITS.map((u) => items.filter((it) => it.domainId === u.id));
  const formQuotas = [16, 16, 15, 14, 14]; // 16+16+15+14+14 = 75 items per form
  const practiceForms = [0, 1, 2].map((formIdx) => {
    const formItemIds = [];
    byDomain.forEach((dItems, dIdx) => {
      const q = formQuotas[dIdx];
      const start = (formIdx * q) % dItems.length;
      for (let k = 0; k < q; k += 1) {
        formItemIds.push(dItems[(start + k) % dItems.length].id);
      }
    });
    return {
      id: `asvab-form-${formIdx + 1}`,
      title: `Timed ASVAB Practice Exam Form ${formIdx + 1} (75 Items — No Calculator)`,
      officialExam: false,
      itemCount: formItemIds.length,
      timeLimitMinutes: 90,
      itemIds: formItemIds,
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

module.exports = { buildAsvabStudyLayers };
