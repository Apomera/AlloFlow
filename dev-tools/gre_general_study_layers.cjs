#!/usr/bin/env node
'use strict';

// GRE General Test Foundation Pilot Native Study Layers:
// 24 flashcards (back >= 80c), 6 memory aids, 6 quick-reference cards, 30 glossary terms,
// 6 misconception playbooks, 4 unscored GRE Analytical Writing & Strategy workshops,
// 24 topic diagnostic routes, 10 study sessions, 6 spaced review plans, 6 unit review routes,
// 3 review ladders, and 3 timed practice forms.

const { GRE_UNITS, unitReferences, sourceDetailsForUnit } = require('./gre_general_blueprint.cjs');

function buildQuickReferenceCards() {
  const specs = [
    {
      title: 'Text Completion: Pivots, Charge & Anchor Blanks',
      formulas: [
        'Predict before peeking: supply a plain-English word + polarity (+ / - / 0) from sentence logic.',
        'Double reversal rule: "Although ... anything but ___" flips twice, restoring the anchor charge.',
        'Multi-blank rule: solve the most tightly anchored blank first, then propagate meaning across clauses.',
      ],
      decisionRules: [
        'Check colons and semicolons for direct restatement or concrete definitions of the blank.',
        'Track backward-pointing demonstratives ("this oversight", "such candor") in Sentence 2 to solve Blank (i).',
        'Verify speaker attribution when a passage contrasts critics\' opinions with the author\'s stance.',
        'Eliminate melodramatic words when the prose maintains a measured scholarly register.',
        'Re-read the entire completed paragraph once to confirm seamless global cohesion.',
      ],
      cautions: [
        'Do not pick the rarest-looking vocabulary word if a simpler option fits sentence logic cleanly.',
        'Do not miss subtle negators ("hardly", "scarcely", "far from") adjacent to the blank.',
        'Never treat a three-blank paragraph as three independent single-sentence drills.',
      ],
      checklist: [
        'Mark every contrast or continuation signal before evaluating options.',
        'Start with the most constrained blank on double- and triple-blank items.',
        'Verify full-paragraph consistency before locking your final answer.',
      ],
    },
    {
      title: 'Sentence Equivalence: Exact Meaning, Register & Secondary Senses',
      formulas: [
        'Valid equivalence = Fits the sentence\'s logical clue AND yields two identically meaningful sentences.',
        'Same polarity != equivalence: two negative words on different traits ("stingy" vs "hostile") fail.',
        'Secondary sense check: test scholarly meanings ("qualify" = limit, "pedestrian" = dull, "check" = curb).',
      ],
      decisionRules: [
        'Predict the target meaning and intensity (mild vs extreme) from sentence qualifiers first.',
        'Test whether a near-synonym sneaks in an unsupported motive (e.g., deceit vs honest error).',
        'Distinguish "skeptical" (evidence-based doubt) from "cynical" (distrust of motives).',
        'Distinguish "conspicuous" (noticeable) from "ubiquitous" (present everywhere).',
        'Read the sentence with the chosen meaning to ensure formal register and syntax match.',
      ],
      cautions: [
        'Never pair two synonyms from the choices without verifying that they fit the sentence\'s clue.',
        'Do not eliminate a familiar word before checking its formal academic secondary definition.',
        'Avoid extreme tone choices when qualifiers like "mildly" or "partially" moderate the claim.',
      ],
      checklist: [
        'Verify both meaning axis and intensity level against sentence qualifiers.',
        'Audit near-synonyms for hidden assumptions about intent or scope.',
        'Check secondary academic senses whenever an everyday word appears in formal prose.',
      ],
    },
    {
      title: 'Reading Comprehension & Critical-Reasoning Arguments',
      formulas: [
        'Passage map = 4-word role label per paragraph (Conventional View -> Counter-Evidence -> Revision).',
        'Inference standard = Must follow strictly from passage text with zero outside real-world leaps.',
        'Argument map = Premise(s) -> Logical Gap -> Conclusion (Weaken breaks gap; Assumption bridges gap).',
      ],
      decisionRules: [
        'For "in order to" function items, inspect the claim immediately BEFORE the cited example.',
        'Verify the action verb in Primary Purpose choices ("qualify" != "refute", "compare" != "endorse").',
        'Use the negation test on Necessary Assumption items: negating the right answer breaks the argument.',
        'Weaken causal conclusions via alternative causes, reversed causation, or unrepresentative samples.',
        'Resolve paradoxes only with an option that accounts for BOTH conflicting facts simultaneously.',
      ],
      cautions: [
        'True details from one paragraph are classic traps on Primary Purpose questions.',
        'Extreme emotional attitudes ("outraged", "ecstatic") rarely reflect GRE scholarly tone.',
        'Never weaken an argument by contradicting an explicitly stated premise.',
      ],
      checklist: [
        'Label paragraph architecture before opening the first passage question.',
        'Anchor every detail and function choice back to the exact sentence in the text.',
        'Check scope qualifiers ("some", "most", "solely") on every inference choice.',
      ],
    },
    {
      title: 'Arithmetic & Algebra: Primes, Percents, Rates & Exponents',
      formulas: [
        'Divisor count of p^a * q^b = (a + 1)(b + 1); combined work rate: 1/t_total = 1/a + 1/b.',
        'Round-trip equal-distance speed = 2*r1*r2 / (r1 + r2); successive percents: (1 + a)(1 - b).',
        'Principal root: sqrt(x^2) = |x| >= 0; difference of squares: a^2 - b^2 = (a - b)(a + b).',
      ],
      decisionRules: [
        'Factor integers into primes for divisibility, GCD, LCM, and trailing-zero problems.',
        'Remember 0 is even, 2 is the only even prime, and 1 is neither prime nor composite.',
        'Reverse inequality direction whenever multiplying or dividing by a negative number.',
        'Convert mixed exponential bases (4, 8, 16 or 9, 27) to common prime bases immediately.',
        'To bound x - y, compute (max x - min y) for upper bound and (min x - max y) for lower bound.',
      ],
      cautions: [
        'Never multiply an inequality by a variable whose sign is unknown.',
        'Do not average speeds linearly across equal distances or add successive percents linearly.',
        'Distinguish sqrt(16) = 4 from x^2 = 16 (x = 4 or -4).',
      ],
      checklist: [
        'Check integer/positive constraints in the problem stem before solving.',
        'Verify percent reference base ("percent of" vs "percent greater than").',
        'Substitute final algebraic solutions back into the original equation.',
      ],
    },
    {
      title: 'Geometry & Coordinates: Triangles, Circles & 3D Scaling',
      formulas: [
        'Triangle inequality: |a - b| < c < a + b; n-gon interior angle sum = (n - 2) * 180 degrees.',
        'Special triangles: 30-60-90 -> 1 : sqrt(3) : 2; 45-45-90 -> 1 : 1 : sqrt(2).',
        'Circle sector = (theta/360) * pi * r^2; box space diagonal = sqrt(l^2 + w^2 + h^2); perp m1*m2 = -1.',
      ],
      decisionRules: [
        'Never trust visual scale—use only marked right angles, parallel lines, and stated measures.',
        'Halve any given diameter immediately before computing circle, cylinder, or sphere formulas.',
        'Inscribed angle = half intercepted arc; any triangle inscribed on a diameter is a right triangle.',
        'Scale similar solids by k (length), k^2 (surface area), and k^3 (volume).',
        'Check coordinate reflections: x-axis -> (a,-b), y-axis -> (-a,b), y = x -> (b,a).',
      ],
      cautions: [
        'Do not omit the two circular bases in closed-cylinder total surface area (2*pi*r^2 + 2*pi*r*h).',
        'Do not confuse inscribed square (diagonal = 2r, area = 2r^2) with circumscribed square (area = 4r^2).',
        'Never use -m instead of -1/m for perpendicular line slopes.',
      ],
      checklist: [
        'Verify radius vs diameter on every circle or cylinder prompt.',
        'Confirm strict inequality (<, not <=) on triangle-side bounds.',
        'Check slope sign and intercept coordinates against quadrant geometry.',
      ],
    },
    {
      title: 'Data Analysis, Probability & Quantitative Comparison (ZONEF)',
      formulas: [
        'Add constant c to all data -> SD unchanged; multiply all data by k -> SD scales by |k|.',
        'P(A or B) = P(A) + P(B) - P(A and B); P(at least one) = 1 - P(none).',
        'Two sets: Total = A + B - Both + Neither; Normal curve: ~68% (+/-1 SD), ~95% (+/-2 SD).',
      ],
      decisionRules: [
        'Use permutations P(n, k) when roles/order matter and combinations C(n, k) when order does not.',
        'Decrement both numerator and denominator for sequential draws without replacement.',
        'Simplify Quantitative Comparison columns by adding/subtracting the same expression from both sides.',
        'Run ZONEF (Zero, One, Negatives, Extremes, Fractions in (0, 1)) to try to break any QC ordering.',
        'As soon as two valid inputs produce different QC orderings, select "Cannot be determined" immediately.',
      ],
      cautions: [
        'Never confuse mutually exclusive (disjoint) events with independent events.',
        'Do not average two group means unweighted when their sample sizes differ.',
        'Never stop QC testing after checking only positive integers like 2 and 3.',
      ],
      checklist: [
        'Verify whether selection order matters before choosing P(n, k) or C(n, k).',
        'Check whether draws occur with or without replacement.',
        'Test at least one fraction (1/2), zero, and one negative on unrestricted QC variables.',
      ],
    },
  ];

  return specs.map((spec, idx) => {
    const unit = GRE_UNITS[idx];
    return {
      id: `gre-qr-${String(idx + 1).padStart(2, '0')}`,
      domainId: unit.id,
      domainLabel: unit.label,
      title: spec.title,
      purpose: `Rapid pre-practice retrieval card for ${unit.shortLabel} covering core rules, decision heuristics, and trap checks.`,
      formulas: spec.formulas,
      decisionRules: spec.decisionRules,
      cautions: spec.cautions,
      checklist: spec.checklist,
      references: unitReferences(unit.number),
      unscored: true,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });
}

function buildGlossary(chapters) {
  const entries = [
    // Ch 1 (5)
    ['Appositive Clue', 'A noun phrase set off by commas, dashes, or a colon that restates or defines the target meaning of a Text Completion blank.', 0],
    ['Concessive Pivot', 'A transition such as "although", "notwithstanding", or "yet" that signals an expectation reversal between two clauses.', 0],
    ['Double Negation Pivot', 'Two consecutive reversal signals (such as "despite" paired with "anything but") that cancel out and restore the anchor polarity.', 0],
    ['Anchor Blank', 'The blank in a two- or three-blank Text Completion sentence with the tightest syntactic or semantic clue, solved first to unlock partner blanks.', 0],
    ['Demonstrative Cue', 'A backward-pointing phrase like "this oversight" or "such candor" in a later sentence that reveals the exact tone of an earlier blank.', 0],
    // Ch 2 (5)
    ['Sentence Equivalence', 'GRE Verbal task requiring words that fit a sentence\'s logic and produce two sentences carrying the same overall meaning and register.', 1],
    ['Semantic Axis', 'The specific conceptual dimension (such as duration, candor, or thrift) tested by a blank, separating true synonyms from unrelated words of similar charge.', 1],
    ['Academic Polysemy', 'The formal scholarly meaning of a familiar word—such as "qualify" (limit), "pedestrian" (unimaginative), or "wanting" (lacking).', 1],
    ['Intensity Calibration', 'Matching the strength of a vocabulary choice (mild, moderate, or extreme) to degree modifiers like "scarcely", "tempered", or "wholly."', 1],
    ['Near-Synonym Trap', 'A distractor close in topic to the answer that introduces an unsupported nuance such as deliberate deceit, motive, or universal frequency.', 1],
    // Ch 3 (5)
    ['Passage Architecture', 'The paragraph-by-paragraph functional blueprint of a reading passage (e.g., established theory -> conflicting data -> revised synthesis).', 2],
    ['Rhetorical Function', 'The strategic reason an author includes a specific sentence, example, or citation relative to the neighboring claim.', 2],
    ['Deductive Inference', 'A conclusion that must follow logically from explicit passage statements without importing external real-world assumptions.', 2],
    ['Necessary Assumption', 'An unstated premise required for a short argument\'s conclusion to hold; negating it causes the argument to collapse.', 2],
    ['Paradox Resolution', 'An explanation that reconciles two seemingly contradictory facts in a short-argument stimulus without denying either fact.', 2],
    // Ch 4 (5)
    ['Prime Factorization', 'Expressing an integer greater than 1 as a unique product of prime powers p^a * q^b, used for divisor counts, GCD, and LCM.', 3],
    ['Modular Remainder', 'The nonnegative integer r (0 <= r < d) left after dividing integer n by positive divisor d, written n = d*q + r.', 3],
    ['Harmonic Mean Speed', 'The average speed 2*r1*r2 / (r1 + r2) over two equal distances traveled at speeds r1 and r2, derived from total distance divided by total time.', 3],
    ['Combined Work Rate', 'Adding individual fractional job rates (1/a + 1/b = 1/t_total) when multiple machines or workers operate simultaneously.', 3],
    ['Principal Square Root', 'The unique nonnegative root denoted by sqrt(x) for x >= 0, so sqrt(a^2) = |a| rather than +/-a.', 3],
    // Ch 5 (5)
    ['Triangle Inequality', 'Strict bound requiring any side c of a non-degenerate triangle with sides a and b to satisfy |a - b| < c < a + b.', 4],
    ['Inscribed Angle Theorem', 'Rule that an angle with its vertex on a circle measures half its intercepted arc, guaranteeing a 90-degree angle across any diameter.', 4],
    ['Space Diagonal', 'The longest internal segment connecting opposite vertices of an l x w x h rectangular solid, measuring sqrt(l^2 + w^2 + h^2).', 4],
    ['Dimensional Scaling Law', 'Property of similar 3D solids: scaling every linear dimension by factor k multiplies surface area by k^2 and volume by k^3.', 4],
    ['Negative Reciprocal Slope', 'Relationship m1 * m2 = -1 characterizing two non-vertical perpendicular lines in the coordinate plane.', 4],
    // Ch 6 (5)
    ['Shift Invariance of SD', 'Statistical property that adding a constant c to every observation leaves range and standard deviation completely unchanged.', 5],
    ['Inclusion-Exclusion Principle', 'Set-counting identity Total = |A| + |B| - |A and B| + Neither preventing double-counting of overlapping elements.', 5],
    ['Complementary Probability', 'Rule P(at least one) = 1 - P(none), turning multi-case probability sums into a single rapid calculation.', 5],
    ['Empirical Normal Benchmarks', 'Approximate proportions in a normal distribution: ~68% within +/-1 SD, ~95% within +/-2 SD, symmetric about the mean.', 5],
    ['ZONEF Boundary Testing', 'Quantitative Comparison stress-test checking Zero, One, Negatives, Extremes, and Fractions in (0, 1) to uncover variable-dependent orderings.', 5],
  ];

  return entries.map(([term, definition, unitIdx], idx) => {
    const unit = GRE_UNITS[unitIdx];
    const chapter = chapters[unitIdx];
    return {
      id: `gre-gloss-${String(idx + 1).padStart(2, '0')}`,
      term,
      definition,
      domainId: unit.id,
      domain: unit.shortLabel,
      chapterId: chapter.id,
      references: unitReferences(unit.number),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });
}

function buildMisconceptions(items) {
  const specs = [
    {
      id: 'gre-mc-01',
      domainId: 'verbal-text-completion',
      title: 'Overlooking Double Reversals & Backward Cues in Text Completion',
      pattern: 'Solving left-to-right on a single pivot while missing a second negator ("anything but", "hardly") or a demonstrative phrase in Sentence 2.',
      diagnosis: 'Students grab the opposite of an opening clue without checking whether a second negator flips polarity back or whether Sentence 2 explicitly labels Blank (i).',
      repairSteps: [
        'Read the entire sentence or paragraph completely before testing any blank.',
        'Bracket every contrast and negation marker and count reversals (+1 per flip) to lock final polarity.',
        'Start with whichever blank has the clearest syntactic anchor, then verify full-paragraph cohesion.',
      ],
      unitNumber: 1,
    },
    {
      id: 'gre-mc-02',
      domainId: 'verbal-sentence-equivalence',
      title: 'Pairing Same-Polarity Near-Synonyms or Ignoring Secondary Meanings',
      pattern: 'Matching two negative words from unrelated traits (e.g., "frugal" vs "irascible") or rejecting everyday words used in scholarly secondary senses.',
      diagnosis: 'Test-takers sort choices by broad good/bad charge rather than exact semantic axis, or test only conversational meanings of words like "qualify" or "pedestrian."',
      repairSteps: [
        'Name the exact semantic axis required by the clue (duration, candor, motive, scope) before looking at options.',
        'Verify whether any near-synonym sneaks in an unsupported assumption about intent or degree.',
        'Pause before crossing out a familiar word and test its formal academic secondary definition.',
      ],
      unitNumber: 2,
    },
    {
      id: 'gre-mc-03',
      domainId: 'verbal-reading-comprehension',
      title: 'Importing Outside Plausibility or Missing the Premise-Conclusion Gap',
      pattern: 'Choosing a real-world plausible statement unsupported by the passage, or disputing a stated premise on a short-argument Weaken item.',
      diagnosis: 'Readers evaluate answer choices by personal background knowledge instead of strict textual deduction and logical gap analysis.',
      repairSteps: [
        'Verify every inference against explicit passage premises using the negation check.',
        'For "in order to" function items, check the claim immediately preceding the cited detail.',
        'On short arguments, write Premise -> Conclusion in ten words and target the link between them—never deny a stated premise.',
      ],
      unitNumber: 3,
    },
    {
      id: 'gre-mc-04',
      domainId: 'quant-arithmetic-algebra',
      title: 'Linear Percent/Speed Averaging & Unsigned Inequality Multiplication',
      pattern: 'Averaging round-trip speeds linearly, assuming +25% and -25% cancel, or multiplying an inequality by an unsigned variable x.',
      diagnosis: 'Students apply additive intuition to multiplicative percent/rate relationships and drop negative cases on algebraic inequalities and even roots.',
      repairSteps: [
        'Model percent chains as products (1 + r1)(1 - r2) and round-trip speed as total distance / total time.',
        'Add work rates as reciprocals (1/a + 1/b = 1/t_total) rather than averaging times.',
        'Keep sqrt(x^2) = |x|, retain +/- roots for x^2 = k, and never multiply inequalities by unsigned variables.',
      ],
      unitNumber: 4,
    },
    {
      id: 'gre-mc-05',
      domainId: 'quant-geometry',
      title: 'Trusting Visual Scale, Swapping Radius/Diameter & Linear Volume Scaling',
      pattern: 'Assuming unmarked triangles are right/isosceles, squaring diameter in circle formulas, or doubling volume when radius doubles.',
      diagnosis: 'Visual intuition overrides GRE geometric invariants, and linear intuition overrides quadratic (k^2) and cubic (k^3) dimensional scaling.',
      repairSteps: [
        'List only explicitly stated angle and length constraints before writing any geometry equation.',
        'Halve every given diameter immediately and verify whether a square is inscribed (d = 2r) or circumscribed (s = 2r).',
        'Apply k^2 to area ratios and k^3 to volume ratios, and check perpendicular slopes via m1 * m2 = -1.',
      ],
      unitNumber: 5,
    },
    {
      id: 'gre-mc-06',
      domainId: 'quant-data-analysis',
      title: 'Positive-Integer-Only QC Testing & Confusing Disjoint vs Independent Events',
      pattern: 'Testing only x = 2 and x = 3 on Quantitative Comparison, adding SD under constant shifts, or conflating mutually exclusive with independent events.',
      diagnosis: 'Incomplete test cases hide fraction/negative reversals in QC, and verbal confusion mixes additive and multiplicative probability rules.',
      repairSteps: [
        'Always test ZONEF (Zero, One, Negatives, Extremes, Fractions in (0, 1)) on unrestricted QC variables.',
        'Verify shift invariance (adding c leaves SD unchanged) versus scale multiplication (multiplying by k scales SD by |k|).',
        'Use P(at least one) = 1 - P(none) and verify whether draws occur with or without replacement.',
      ],
      unitNumber: 6,
    },
  ];

  const misconceptionFamilies = specs.map((s) => ({
    id: s.id,
    domainId: s.domainId,
    title: s.title,
    pattern: s.pattern,
    diagnosis: s.diagnosis,
    itemIds: items.filter((it) => it.domainId === s.domainId).slice(0, 8).map((it) => it.id),
    references: unitReferences(s.unitNumber),
  }));

  const misconceptionRemediationPlaybooks = specs.map((s) => ({
    id: `${s.id}-playbook`,
    familyId: s.id,
    domainId: s.domainId,
    title: `Repair Playbook: ${s.title}`,
    trigger: s.pattern,
    diagnosis: s.diagnosis,
    repairSteps: s.repairSteps,
    practiceItemIds: items.filter((it) => it.domainId === s.domainId).slice(0, 8).map((it) => it.id),
    references: unitReferences(s.unitNumber),
    unscored: true,
    releaseEligible: false,
    reviewStatus: 'source-reviewed-editorial-pass',
  }));

  return { misconceptionFamilies, misconceptionRemediationPlaybooks };
}

function buildGreWorkshops() {
  return [
    {
      id: 'gre-ws-01',
      title: 'Workshop 1: AWA Issue Essay 30-Minute Blueprint',
      taskType: 'GRE Analytical Writing Strategy Workshop',
      domainId: 'verbal-reading-comprehension',
      topicIds: ['V3.1', 'V3.4'],
      estimatedMinutes: 30,
      calculatorUse: 'GRE Analytical Writing section (one 30-minute Analyze an Issue essay; plain-text word processor without spell-check)',
      prompt: 'Construct a repeatable 30-minute execution blueprint for the GRE Analytical Writing "Analyze an Issue" task that balances a clear nuanced thesis, two concrete supporting reasons, an addressed counterargument with qualification, and a 3-minute structural proofread.',
      stimulus: 'On the shorter GRE General Test, Analytical Writing consists of a single 30-minute "Analyze an Issue" task asking test-takers to evaluate a broad claim on education, technology, governance, or society, follow specific framing instructions, and build a reasoned, well-supported position with concrete examples and thoughtful concessions.',
      taskParts: [
        'Part A (5-Minute Outline): Design a 4-box prewriting template (Thesis + Qualification, Reason 1 + Specific Example, Reason 2 + Specific Example, Counterargument + Rebuttal/Boundary).',
        'Part B (22-Minute Drafting Rhythm): Specify paragraph-by-paragraph time caps and transition structures that keep every paragraph anchored to the prompt\'s exact instruction.',
        'Part C (3-Minute Audit): Build a final pass checking prompt-instruction fidelity, logical cohesion, sentence variety, and glaring typos without rewriting whole paragraphs.',
      ],
      planningFrame: [
        { label: 'Nuanced Thesis Lock (Min 0-5)', guidance: 'Take a clear side while naming the specific boundary condition where the opposing view has merit ("Largely agree, provided that...").' },
        { label: 'Body Paragraphs 1 & 2 (Min 5-19)', guidance: 'Open each body paragraph with a causal claim, develop one concrete historical, scientific, or institutional example, and explicitly tie it back to the thesis.' },
        { label: 'Concession & Qualification (Min 19-25)', guidance: 'Present the strongest realistic objection to your thesis, concede its narrow validity, and explain why your framework still holds overall.' },
        { label: 'Synthesis & Proofread (Min 25-30)', guidance: 'Close with a concise 2-3 sentence synthesis (not a mechanical repetition) and spend 3 full minutes fixing clarity, agreement, and spelling slips.' },
      ],
      successCriteria: [
        'Blueprint allocates explicit minute budgets totaling 30 minutes across planning, drafting, and proofreading.',
        'Thesis adopts a decisive yet qualified stance aligned to the prompt\'s specific framing instructions.',
        'Each body paragraph pairs a distinct analytical reason with a concrete, developed example rather than vague generalities.',
        'Counterargument paragraph engages the strongest objection honestly before establishing clear scope boundaries.',
      ],
      commonPitfalls: [
        'Starting to type immediately without outlining, resulting in a rambling essay that drifts away from the prompt instruction.',
        'Sitting on the fence with "both sides have pros and cons" instead of articulating a clear, defensible position.',
        'Listing three superficial examples in one paragraph instead of analyzing one concrete example in depth.',
        'Leaving zero minutes at the end to catch repeated words, missing verbs, or unclosed clauses in the spell-check-free editor.',
      ],
      sampleOutline: [
        '1. Min 0-5 (Outline): Parse prompt instruction -> Draft qualified thesis -> Jot 2 concrete examples (e.g., public health, urban policy) + 1 real counterexample.',
        '2. Min 5-25 (Draft): Intro (3-4 sentences ending in thesis) -> Body 1 (Reason + deep example + causal link) -> Body 2 (Second dimension + example) -> Body 3 (Strong objection + boundary rebuttal) -> Brief synthesis conclusion.',
        '3. Min 25-30 (Proofread): Verify prompt-instruction match, tighten topic sentences, and scan backwards sentence-by-sentence for mechanical typos.',
      ],
      references: unitReferences(3),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'gre-ws-02',
      title: 'Workshop 2: Verbal Contrast-Signal & Precision Audit',
      taskType: 'GRE Verbal Reasoning Strategy Workshop',
      domainId: 'verbal-text-completion',
      topicIds: ['V1.1', 'V1.2', 'V1.3', 'V2.1', 'V2.3'],
      estimatedMinutes: 20,
      calculatorUse: 'GRE Verbal Reasoning (12 Qs in 18 min + 15 Qs in 23 min across two section-level adaptive sections)',
      prompt: 'Develop a systematic contrast-signal and lexical-precision audit for GRE Text Completion and Sentence Equivalence that prevents left-to-right guessing, double-negation errors, and near-synonym traps.',
      stimulus: 'GRE Verbal Reasoning tests graduate-level syntactic decoding rather than raw flashcard recall. High-difficulty Text Completion and Sentence Equivalence items combine concessive transitions ("notwithstanding", "paradoxically"), subtle degree modifiers ("scarcely", "anything but"), backward demonstrative cues, and secondary academic word senses.',
      taskParts: [
        'Part A (Signal Inventory): Categorize continuation signals, single-pivot reversals, double-negation flips, and backward demonstrative cues with concrete triggers.',
        'Part B (Blank-First Protocol): Define the decision rule for choosing the anchor blank in double- and triple-blank completions and generating a plain-English prediction.',
        'Part C (Equivalence Precision Screen): Build a three-question check eliminating same-polarity distractors that fail on semantic axis, intensity, or secondary definition.',
      ],
      planningFrame: [
        { label: 'Full-Sentence Structural Scan', guidance: 'Read from period to period first; bracket every pivot ("yet", "despite", "far from") and degree modifier ("hardly", "merely").' },
        { label: 'Anchor Blank & Polarity Lock', guidance: 'Solve the most constrained blank first, assign + / - / 0 charge, and verify whether two negators cancel each other.' },
        { label: 'Semantic Axis & Register Check', guidance: 'Compare choices against your predicted concept axis (duration vs importance, error vs deceit) rather than vague negative/positive feel.' },
        { label: 'Secondary Sense Verification', guidance: 'Before crossing out a familiar word ("qualify", "check", "pedestrian", "plastic"), test its formal scholarly meaning.' },
      ],
      successCriteria: [
        'Audit explicitly distinguishes single reversals from double negations that restore original polarity.',
        'Protocol selects the most anchored blank first rather than forcing strict left-to-right solving.',
        'Equivalence screen filters out near-synonyms that differ in motive, scope, or intensity.',
        'Includes an explicit secondary-meaning check for everyday words in academic prose.',
      ],
      commonPitfalls: [
        'Scanning answer choices before reading the whole sentence, allowing impressive-sounding distractors to bias interpretation.',
        'Missing a second reversal word ("anything but", "not without") right before the blank.',
        'Pairing two dictionary synonyms in Sentence Equivalence without checking whether they fit the sentence\'s actual clue.',
        'Eliminating the correct choice because its common conversational meaning does not match an academic passage.',
      ],
      sampleOutline: [
        '1. Signal Pass: Bracket pivots and backward cues ("this oversight"); tally reversals to confirm exact blank charge.',
        '2. Prediction Pass: Pick the tightest blank first -> write a 1-2 word plain-English target -> match exact semantic axis and intensity.',
        '3. Precision Pass: On equivalence items, confirm both chosen meanings yield identical propositions and check secondary academic definitions before eliminating.',
      ],
      references: unitReferences(1),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'gre-ws-03',
      title: 'Workshop 3: Quantitative Comparison & Trap-Avoidance Protocol',
      taskType: 'GRE Quantitative Reasoning Strategy Workshop',
      domainId: 'quant-data-analysis',
      topicIds: ['Q1.1', 'Q1.3', 'Q2.1', 'Q3.4'],
      estimatedMinutes: 25,
      calculatorUse: 'GRE Quantitative Reasoning (basic on-screen four-function calculator with square root permitted throughout)',
      prompt: 'Design an error-proof Quantitative Comparison (QC) protocol uniting reversible column simplification, ZONEF boundary-case testing, and geometry "not drawn to scale" discipline.',
      stimulus: 'Quantitative Comparison items make up roughly a third of GRE Quantitative Reasoning and reward relational reasoning over brute calculation. Most QC errors stem from two habits: testing only convenient positive integers (like 2 and 3) or applying non-reversible operations (such as squaring or multiplying by unsigned variables) across columns.',
      taskParts: [
        'Part A (Reversible Simplification): List operations guaranteed to preserve column ordering versus operations that silently break inequality direction.',
        'Part B (ZONEF Adversarial Testing): Structure an adversarial test loop (Zero, One, Negatives, Extremes, Fractions in (0, 1)) designed to prove "Cannot be determined" quickly.',
        'Part C (Geometry & Calculator Guardrails): Specify when to redraw a GRE figure at extreme angles and when mental estimation beats the basic on-screen calculator.',
      ],
      planningFrame: [
        { label: 'Constraint Extraction', guidance: 'Record every restriction in the centered info (integer? positive? nonzero? distinct? real?) before touching Quantity A or B.' },
        { label: 'Reversible Column Cleanup', guidance: 'Add/subtract identical terms or divide by strictly POSITIVE constants on both sides; never multiply by unsigned variables or square negative sides.' },
        { label: 'Adversarial ZONEF Loop', guidance: 'After one test case gives A > B, actively try to make B >= A using 0, 1, -2, 1/2, or extreme valid values.' },
        { label: 'Geometric Extremes & Fast Check', guidance: 'Stretch unmarked geometry angles/lengths to legal limits; use the basic calculator only for messy multi-digit arithmetic.' },
      ],
      successCriteria: [
        'Protocol clearly separates safe reversible column moves from sign-breaking algebraic operations.',
        'Explicitly operationalizes all five ZONEF boundary categories with concrete trigger patterns.',
        'Explains why finding two valid cases with conflicting orderings immediately proves choice D.',
        'Guards against assuming unmarked geometric diagrams are drawn to scale.',
      ],
      commonPitfalls: [
        'Plugging in x = 2 and x = 3, observing A > B both times, and missing that x = 1/2 or x = -1 reverses the inequality.',
        'Multiplying both columns by x when x could be negative or zero.',
        'Forgetting that 0 is even and 1 is not prime on integer-property QC prompts.',
        'Wasting 45 seconds typing simple fractions into the basic four-function calculator when factoring cancels terms in 5 seconds.',
      ],
      sampleOutline: [
        '1. Read centered constraints first -> strip common terms via reversible addition/subtraction or division by positive numbers.',
        '2. Try to break the first test case using ZONEF: Zero, One, Negatives (-1, -2, -1/2), Extremes (100, -100), and Fractions (1/2).',
        '3. On geometry QC, flex unmarked angles/sides toward limits; select D immediately on the first genuine conflict, or lock A/B/C only after algebraic proof.',
      ],
      references: unitReferences(6),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'gre-ws-04',
      title: 'Workshop 4: Adaptive Section-Level Pacing Plan',
      taskType: 'GRE Section-Level Adaptive Pacing Workshop',
      domainId: 'quant-arithmetic-algebra',
      topicIds: ['V1.4', 'V3.1', 'Q1.2', 'Q3.4'],
      estimatedMinutes: 20,
      calculatorUse: 'Shorter GRE General Test timing: Verbal 12 Qs/18 min + 15 Qs/23 min; Quant 12 Qs/21 min + 15 Qs/26 min',
      prompt: 'Create a section-level adaptive pacing and Mark-and-Review execution plan for the shorter GRE General Test (~1 hr 58 min total), protecting Section 1 accuracy while preventing time traps in Section 2.',
      stimulus: 'The shorter GRE General Test is section-level adaptive: performance on Section 1 of Verbal (12 Qs / 18 min) and Section 1 of Quant (12 Qs / 21 min) routes you into an easier, medium, or harder Section 2 (15 Qs in 23 min Verbal / 26 min Quant). Within every section, all questions carry equal raw weight and you may skip, mark, and revisit any item freely.',
      taskParts: [
        'Part A (Section 1 Routing Budget): Allocate exact target time budgets per question type in Verbal Section 1 (18 min) and Quant Section 1 (21 min) with a built-in 2-minute review buffer.',
        'Part B (Mark-and-Skip Threshold): Define an objective 90-second bailout trigger so one stubborn triple-blank or dense word problem never costs three easy questions later.',
        'Part C (Section 2 Stamina & Verification): Plan a two-pass loop for the 15-question Section 2 modules plus an end-of-section unanswered-item sweep (zero blank penalties).',
      ],
      planningFrame: [
        { label: 'Section 1 Priority (Accuracy First)', guidance: 'Target ~1.2 min/Q on Verbal S1 (18 min) and ~1.5 min/Q on Quant S1 (21 min), reserving 2-3 minutes to revisit marked items.' },
        { label: 'Two-Pass Mark-and-Review Rule', guidance: 'Pass 1 banks every clean, high-confidence question; enter a best-guess placeholder and Mark any problem stalling past 90 seconds.' },
        { label: 'Question-Type Pacing Caps', guidance: 'Spend ~45-60s on single-blank TC/SE and QC, ~90s on triple-blank TC and multi-step Quant, and ~2-3 min on full RC passage mapping.' },
        { label: 'Zero-Blank Final 60 Seconds', guidance: 'Open the Review screen with 1 minute left to confirm zero unanswered questions and audit units/target expressions on flagged Quant items.' },
      ],
      successCriteria: [
        'Plan accurately reflects shorter GRE section counts and timings (Verbal 12/18m + 15/23m; Quant 12/21m + 15/26m).',
        'Establishes a clear two-pass Mark-and-Review workflow with an explicit bailout time threshold.',
        'Recognizes equal within-section question weighting and zero penalty for educated guessing.',
        'Includes a dedicated final-minute Review-screen sweep to eliminate accidental blanks and misread targets.',
      ],
      commonPitfalls: [
        'Spending four minutes fighting one hard triple-blank or combinatorics problem while leaving three accessible questions unanswered at the end.',
        'Forgetting to enter a placeholder answer before marking and skipping a question, risking an accidental blank if time expires.',
        'Panicking when Section 2 feels noticeably harder—forgetting that harder Section 2 routing signals strong Section 1 performance.',
        'Rushing carelessly through Section 1 easy items and sacrificing high-tier Section 2 routing.',
      ],
      sampleOutline: [
        '1. Verbal Budgets: S1 (12 Qs / 18 min -> ~60s SE/1-blank TC, ~90s multi-blank, ~2 min RC map + 2 min review); S2 (15 Qs / 23 min -> same two-pass cap).',
        '2. Quant Budgets: S1 (12 Qs / 21 min -> ~75s QC, ~105s problem solving, 3 min review); S2 (15 Qs / 26 min -> bail at 90s if stuck on setup).',
        '3. Mark-and-Review Discipline: Always click a best-elimination placeholder before moving on, stay calm if S2 increases in difficulty, and sweep the Review grid at T-60s.',
      ],
      references: unitReferences(4),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
  ];
}

function buildFlashcards(chapters) {
  const cards = [];
  chapters.forEach((chapter, unitIdx) => {
    const unit = GRE_UNITS[unitIdx];
    chapter.sections.forEach((section, secIdx) => {
      const idx = unitIdx * 4 + secIdx + 1;
      const front = `GRE ${unit.shortLabel} (${section.heading}): What core rule and trap check govern this topic?`;
      const back = `${section.content} Key trap to watch: ${section.commonMisconceptions[0]}`;
      cards.push({
        id: `gre-fc-${String(idx).padStart(2, '0')}`,
        chapterId: chapter.id,
        sectionId: section.id,
        domainId: unit.id,
        domain: unit.shortLabel,
        front,
        back,
        tags: section.keyTerms.slice(0, 3),
        references: unitReferences(unit.number),
        reviewStatus: 'source-reviewed-editorial-pass',
        releaseEligible: false,
      });
    });
  });
  return cards;
}

function buildMemoryAids(chapters) {
  const specs = [
    {
      title: 'P-A-C-E for Text Completion',
      mnemonic: 'P-A-C-E',
      content: 'P = Pivot scan (bracket every contrast and double negator); A = Anchor blank first (tightest clue, not always Blank i); C = Charge prediction (+/-/0 plain-English target); E = Entire-paragraph cohesion audit.',
      tags: ['text-completion', 'pivots', 'double-negation'],
    },
    {
      title: 'A-R-S-E for Sentence Equivalence',
      mnemonic: 'A-R-S-E',
      content: 'A = Axis check (exact trait, not just negative/positive); R = Register & intensity match (mild vs extreme qualifiers); S = Secondary academic sense test (qualify, pedestrian, check); E = Equivalent full-sentence meaning.',
      tags: ['sentence-equivalence', 'secondary-meanings', 'register'],
    },
    {
      title: 'M-A-G-S for Reading & Arguments',
      mnemonic: 'M-A-G-S',
      content: 'M = Map paragraph roles in 4 words each; A = Anchor function items to the preceding claim; G = Gap between Premise and Conclusion (target for Strengthen/Weaken/Assumption); S = Scope & extreme-tone filter.',
      tags: ['reading-comprehension', 'arguments', 'inferences'],
    },
    {
      title: 'P-M-R-S for Arithmetic & Algebra',
      mnemonic: 'P-M-R-S',
      content: 'P = Prime factor for divisors (a+1)(b+1), GCD, LCM; M = Multiply percent chains (1+r1)(1-r2); R = Reciprocals for combined work (1/a + 1/b); S = Sign discipline (flip negatives, sqrt(x^2)=|x|, never multiply by unsigned x).',
      tags: ['number-properties', 'percents', 'algebra'],
    },
    {
      title: 'R-I-S-P for Geometry & Coordinates',
      mnemonic: 'R-I-S-P',
      content: 'R = Radius first (halve diameters immediately); I = Invariants over visual scale (triangle inequality, 30-60-90, inscribed 90 deg on diameter); S = Scale by k / k^2 / k^3; P = Perpendicular slope m1 * m2 = -1.',
      tags: ['geometry', 'circles', 'coordinates'],
    },
    {
      title: 'Z-O-N-E-F for Quantitative Comparison & Data',
      mnemonic: 'Z-O-N-E-F',
      content: 'Z = Zero; O = One; N = Negatives (-1, -2, -1/2); E = Extremes (100, -100); F = Fractions between 0 and 1 (1/2). Pair ZONEF with shift-invariant SD, P(at least one) = 1 - P(none), and ordered P vs unordered C.',
      tags: ['quantitative-comparison', 'statistics', 'probability'],
    },
  ];

  return specs.map((spec, idx) => {
    const unit = GRE_UNITS[idx];
    const chapter = chapters[idx];
    return {
      id: `gre-aid-${String(idx + 1).padStart(2, '0')}`,
      chapterId: chapter.id,
      domainId: unit.id,
      domain: unit.shortLabel,
      title: spec.title,
      mnemonic: spec.mnemonic,
      content: spec.content,
      tags: spec.tags,
      references: unitReferences(unit.number),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });
}

function buildRoutingAndStudyPlans(chapters, items, flashcards, memoryAids, quickReference, diagrams, playbooks) {
  const topicDiagnosticRoutes = [];
  chapters.forEach((chapter, unitIdx) => {
    const unit = GRE_UNITS[unitIdx];
    chapter.sections.forEach((section, secIdx) => {
      const secItems = items.filter((item) => item.learningSectionId === section.id);
      const topicLabel = unit.topics[secIdx];
      const topicId = topicLabel.split(' ')[0];
      topicDiagnosticRoutes.push({
        id: `gre-route-${topicId.toLowerCase().replace('.', '-')}`,
        topicId,
        domainId: unit.id,
        chapterId: chapter.id,
        sectionId: section.id,
        title: `${topicId}: ${section.heading}`,
        itemIds: secItems.map((it) => it.id),
        flashcardId: flashcards[unitIdx * 4 + secIdx]?.id || '',
        memoryAidId: memoryAids[unitIdx]?.id || '',
        quickReferenceId: quickReference[unitIdx]?.id || '',
        diagramId: diagrams[unitIdx]?.id || '',
        playbookId: playbooks[unitIdx]?.id || '',
        unscored: true,
        releaseEligible: false,
        reviewStatus: 'source-reviewed-editorial-pass',
      });
    });
  });

  const studySessionPlans = [
    ...GRE_UNITS.map((unit, idx) => {
      const unitItems = items.filter((it) => it.domainId === unit.id).slice(0, 12).map((it) => it.id);
      return {
        id: `gre-session-${String(idx + 1).padStart(2, '0')}`,
        title: `Domain ${unit.number} Focus Session: ${unit.shortLabel}`,
        sessionType: 'Domain deep-dive block',
        durationMinutes: 40,
        domainId: unit.id,
        purpose: `Build speed and graduate-level precision across ${unit.label} using four structured lessons, retrieval cards, and ${unitItems.length} targeted items.`,
        itemIds: unitItems,
        steps: [
          { order: 1, id: 'lesson', label: 'Review chapter lessons', durationMinutes: 12, action: `Read the four sections of "${unit.label}" and audit the trap matrices.` },
          { order: 2, id: 'retrieval', label: 'Active flashcard recall', durationMinutes: 6, action: 'Recall the 4 domain flashcards aloud before flipping to inspect the backs.' },
          { order: 3, id: 'checks', label: 'Inline knowledge checks', durationMinutes: 6, action: 'Complete all 4 inline chapter checks and verify every rationale.' },
          { order: 4, id: 'drill', label: 'Targeted practice drill', durationMinutes: 16, action: `Work through ${unitItems.length} linked ${unit.shortLabel} items under steady pacing.` },
        ],
        unscored: true,
        releaseEligible: false,
      };
    }),
    {
      id: 'gre-session-07',
      title: 'Verbal Reasoning Adaptive Section 1 & 2 Pacing Lab',
      sessionType: 'Cross-domain Verbal synthesis block',
      durationMinutes: 45,
      domainId: 'verbal-text-completion',
      purpose: 'Blend Text Completion, Sentence Equivalence, and Reading Comprehension under shorter GRE Verbal pacing (~1.5 min/Q).',
      itemIds: items.filter((it) => it.unitNumber <= 3).filter((_, i) => i % 4 === 0).slice(0, 27).map((it) => it.id),
      steps: [
        { order: 1, id: 'audit', label: 'Review Verbal signal protocol', durationMinutes: 5, action: 'Review Workshop 2 contrast-signal and equivalence rules.' },
        { order: 2, id: 'mixed-verbal', label: '27-item Verbal mixed set', durationMinutes: 30, action: 'Complete 27 mixed Verbal items spanning TC, SE, RC, and short arguments.' },
        { order: 3, id: 'repair', label: 'Misconception playbook log', durationMinutes: 10, action: 'Classify missed items against Playbooks 1-3 and restate the repair rule.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'gre-session-08',
      title: 'Quantitative Reasoning Adaptive Section 1 & 2 Pacing Lab',
      sessionType: 'Cross-domain Quant synthesis block',
      durationMinutes: 50,
      domainId: 'quant-arithmetic-algebra',
      purpose: 'Combine Arithmetic/Algebra, Geometry, Data Analysis, and Quantitative Comparison under shorter GRE Quant pacing (~1.7 min/Q).',
      itemIds: items.filter((it) => it.unitNumber >= 4).filter((_, i) => i % 4 === 0).slice(0, 27).map((it) => it.id),
      steps: [
        { order: 1, id: 'qc-check', label: 'Review ZONEF QC protocol', durationMinutes: 5, action: 'Skim Workshop 3 reversible column cleanup and ZONEF triggers.' },
        { order: 2, id: 'mixed-quant', label: '27-item Quant mixed set', durationMinutes: 35, action: 'Solve 27 mixed Quant items across Arithmetic, Algebra, Geometry, Data, and QC.' },
        { order: 3, id: 'repair', label: 'Error log & formula audit', durationMinutes: 10, action: 'Review Playbooks 4-6 for missed questions and re-solve cleanly without peeking.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'gre-session-09',
      title: 'AWA Issue Essay & Critical Argument Integration Lab',
      sessionType: 'Writing and argument synthesis block',
      durationMinutes: 45,
      domainId: 'verbal-reading-comprehension',
      purpose: 'Pair a timed 30-minute Issue essay outline/drafting pass with 10 GRE critical-reasoning argument items.',
      itemIds: items.filter((it) => it.topicIds.includes('V3.4')).map((it) => it.id),
      steps: [
        { order: 1, id: 'awa-plan', label: 'AWA 30-minute blueprint', durationMinutes: 30, action: 'Execute Workshop 1 (5-min outline, 22-min draft, 3-min proofread) on a practice policy claim.' },
        { order: 2, id: 'cr-drill', label: 'Short-argument drill', durationMinutes: 15, action: 'Complete 10 GRE assumption, strengthen, weaken, and paradox items.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'gre-session-10',
      title: 'Full Shorter-GRE Mixed Stamina & Mark-and-Review Rehearsal',
      sessionType: 'Full-exam pacing rehearsal',
      durationMinutes: 60,
      domainId: 'quant-data-analysis',
      purpose: 'Practice switching cleanly between dense Verbal prose and Quant/QC calculations using the two-pass Mark-and-Review workflow.',
      itemIds: items.filter((_, i) => i % 7 === 0).slice(0, 30).map((it) => it.id),
      steps: [
        { order: 1, id: 'pacing-setup', label: 'Set bailout rules', durationMinutes: 5, action: 'Review Workshop 4 90-second bailout trigger and placeholder habit.' },
        { order: 2, id: 'mixed-30', label: '30-item Verbal + Quant block', durationMinutes: 45, action: 'Work 15 Verbal + 15 Quant items with explicit Review-screen checks.' },
        { order: 3, id: 'debrief', label: 'Stamina & accuracy debrief', durationMinutes: 10, action: 'Audit every flagged item to confirm whether skipping saved net time.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
  ];

  const spacedReviewPlans = GRE_UNITS.map((unit, idx) => ({
    id: `gre-spaced-${String(idx + 1).padStart(2, '0')}`,
    domainId: unit.id,
    title: `${unit.shortLabel} Spaced Retrieval Schedule`,
    diagnosticRouteId: topicDiagnosticRoutes[idx * 4]?.id || '',
    intervals: [
      { step: 1, hoursAfterInitial: 0, label: 'Day 0: Chapter lessons + 5-item diagnostic bank' },
      { step: 2, hoursAfterInitial: 24, label: 'Day 1: Domain flashcards + 5-item targeted retry' },
      { step: 3, hoursAfterInitial: 72, label: 'Day 3: Mixed-section transfer drill' },
      { step: 4, hoursAfterInitial: 168, label: 'Day 7: Quick-reference recall + cumulative timed check' },
    ],
    unscored: true,
    releaseEligible: false,
  }));

  const unitReviewRoutes = GRE_UNITS.map((unit, idx) => {
    const unitItemIds = items.filter((i) => i.domainId === unit.id).map((i) => i.id);
    return {
      id: `gre-unit-route-${String(idx + 1).padStart(2, '0')}`,
      unitNumber: unit.number,
      domainId: unit.id,
      chapterId: chapters[idx].id,
      title: `Domain ${unit.number} Consolidation: ${unit.shortLabel}`,
      purpose: `Consolidate "${unit.label}" across 4 lessons, 4 inline checks, and ${unitItemIds.length} linked practice items.`,
      itemIds: unitItemIds,
      unscored: true,
      releaseEligible: false,
    };
  });

  const foundationalIds = items.filter((i) => i.difficulty === 'foundational').slice(0, 60).map((i) => i.id);
  const moderateIds = items.filter((i) => i.difficulty === 'moderate').slice(0, 60).map((i) => i.id);
  const challengingIds = items.filter((i) => i.difficulty === 'challenging').slice(0, 60).map((i) => i.id);

  const reviewLadders = [
    {
      id: 'gre-ladder-foundation',
      stage: 'foundation',
      title: 'Ladder 1: Core Context Clues, Number Properties & Plane Geometry',
      description: 'Establish reliable Section 1 accuracy on single-blank vocabulary, explicit reading details, divisibility, linear algebra, and basic geometry.',
      itemIds: foundationalIds.length >= 20 ? foundationalIds : items.slice(0, 60).map((i) => i.id),
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'gre-ladder-depth',
      stage: 'depth',
      title: 'Ladder 2: Multi-Blank Pivots, Arguments, Circles & Probability',
      description: 'Connect double-blank interdependence, secondary meanings, critical-reasoning gaps, solid mensuration, combinatorics, and weighted averages.',
      itemIds: moderateIds.length >= 20 ? moderateIds : items.slice(60, 120).map((i) => i.id),
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'gre-ladder-transfer',
      stage: 'transfer',
      title: 'Ladder 3: Hard Section-2 Synthesis, Triple Blanks & Adversarial QC',
      description: 'Master upper-tier triple-blank discourse cohesion, subtle inferences, paradox resolution, normal-curve bounds, and ZONEF Quantitative Comparisons.',
      itemIds: challengingIds.length >= 20 ? challengingIds : items.slice(-60).map((i) => i.id),
      unscored: true,
      releaseEligible: false,
    },
  ];

  // 3 balanced timed practice forms (73-74 items each covering all 6 domains = 220 total across 3 forms)
  const practiceForms = [0, 1, 2].map((formIdx) => {
    const formItems = [];
    for (let i = formIdx; i < items.length; i += 3) formItems.push(items[i].id);
    return {
      id: `gre-form-${formIdx + 1}`,
      title: `GRE General Independent Practice Form ${formIdx + 1}`,
      description: `Unofficial ${formItems.length}-question balanced Verbal + Quant sampler spanning all 6 GRE General content areas for timed pacing practice only; does not generate official 130-170 ETS scaled scores.`,
      estimatedMinutes: 115,
      itemIds: formItems,
      unscored: true,
      officialItem: false,
      scorePrediction: false,
      releaseEligible: false,
    };
  });

  return {
    topicDiagnosticRoutes,
    studySessionPlans,
    spacedReviewPlans,
    unitReviewRoutes,
    reviewLadders,
    practiceForms,
  };
}

module.exports = {
  buildQuickReferenceCards,
  buildGlossary,
  buildMisconceptions,
  buildGreWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
};
