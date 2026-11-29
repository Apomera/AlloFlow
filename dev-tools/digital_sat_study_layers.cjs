#!/usr/bin/env node
'use strict';

// Digital SAT Foundation Pilot Native Study Layers:
// 24 flashcards (back >= 80c), 8 memory aids, 8 quick-reference cards, 32 glossary terms,
// 6 misconception playbooks, 4 unscored Digital SAT strategy workshops, 24 topic diagnostic
// routes, 10 study sessions, 8 spaced review plans, 8 unit review routes, 3 review ladders,
// and 3 timed practice forms.

const { DSAT_UNITS, DSAT_SKILLS, unitReferences, sourceDetailsForUnit } = require('./digital_sat_blueprint.cjs');

function buildQuickReferenceCards() {
  const specs = [
    {
      title: 'Craft & Structure: Words, Purpose & Paired Texts',
      formulas: [
        'Predict before peeking: cover options, supply a 1-2 word synonym from context clues.',
        'Function verb check: qualifies != refutes; illustrates != contradicts.',
        'Cross-text map: write Text 1 core claim + Text 2 response in <= 10 words each.',
      ],
      decisionRules: [
        'When a contrast word ("yet," "whereas," "however") appears, flip the neighboring trait.',
        'When a colon or dash follows a blank, expect restatement or concrete specification.',
        'For underlined-sentence purpose, read the sentence before and after to verify the pivot.',
        'On paired texts, check whether both authors agree on the observation before differing on cause.',
        'Eliminate choices that sound elevated but clash with the passage\'s neutral academic tone.',
      ],
      cautions: [
        'Avoid topic-association traps that match the subject without fitting sentence logic.',
        'Do not confuse a narrow regional exception with a complete refutation.',
        'Never invent an emotional attitude unsupported by either text.',
      ],
      checklist: [
        'State the logical signal in the sentence before selecting a vocabulary choice.',
        'Verify both halves of any Cross-Text answer against Text 1 and Text 2.',
        'Confirm the verb in a Purpose choice accurately matches the author\'s move.',
      ],
    },
    {
      title: 'Information & Ideas: Claims, Evidence & Inferences',
      formulas: [
        'Evidence test = (1) Factually accurate to text/table AND (2) Directly matches claim variables.',
        'Inference = Premise A + Premise B -> Tight conclusion with zero outside leaps.',
        'Scope check: reject "always," "solely," or "never" unless the text states absolutes.',
      ],
      decisionRules: [
        'Restate the exact hypothesis variables and direction before inspecting table rows.',
        'For literary evidence, translate the prompt\'s claim into plain mood or action cues first.',
        'On weakening items, look for data showing the effect without the proposed cause.',
        'On inference items, link the last two sentences like a two-step syllogism.',
        'Eliminate choices that scramble cause and effect using familiar passage words.',
      ],
      cautions: [
        'True table numbers are traps when they measure the wrong column or group.',
        'A minor illustrative detail is never the passage\'s central idea.',
        'Do not pick speculative policy advice on a deductive inference prompt.',
      ],
      checklist: [
        'Check both factual accuracy and logical relevance on every evidence choice.',
        'Verify extreme qualifiers against the exact wording of the passage.',
        'Confirm your inference requires no outside assumptions.',
      ],
    },
    {
      title: 'Standard English Conventions: Boundaries & Grammar',
      formulas: [
        'IC + IC legal joins: period (.), semicolon (;), comma + FANBOYS, or explanatory colon (:).',
        'IC ; however, IC (semicolon before conjunctive adverb, comma after).',
        'Possessives: its = possessive, it\'s = it is, its\' = never valid.',
      ],
      decisionRules: [
        'Split the sentence at the blank and label each side IC (complete) or DC/phrase.',
        'Cross out prepositional ("of...") and nonessential phrases to find the true subject.',
        'Verify the sentence still has a main finite verb—do not leave only an -ing participle.',
        'Check that the noun immediately after an introductory modifier performs that modifier.',
        'Ensure paired commas or paired dashes match on both sides of a nonessential aside.',
      ],
      cautions: [
        'Never join two complete sentences with a bare comma or ", however," (comma splice).',
        'Never put a colon immediately after a verb or preposition like "includes:" or "such as:".',
        'Do not agree a singular subject with a plural noun tucked inside a prepositional phrase.',
      ],
      checklist: [
        'Verify IC/DC labels on both sides of every punctuation choice.',
        'Match verb number to the stripped-down head subject.',
        'Confirm introductory modifiers directly touch the noun they describe.',
      ],
    },
    {
      title: 'Expression of Ideas: Synthesis, Transitions & Cohesion',
      formulas: [
        'Rhetorical Synthesis = Read the goal sentence FIRST, then audit notes for exact matches.',
        'Transition families: Contrast (However), Cause (Therefore), Addition (Moreover), Example (For instance).',
        'Concision = cut redundant modifiers while preserving every required fact.',
      ],
      decisionRules: [
        'Check off every clause of a two-part synthesis goal (e.g., method AND finding).',
        'If two transition options belong to different families, pick the arrow matching sentence logic.',
        'Distinguish "Moreover" (new supporting point) from "Indeed/In fact" (intensifying same point).',
        'When asked to introduce a topic to an unfamiliar audience, include the basic definition.',
        'Preserve formal academic tone and old-to-new sentence flow.',
      ],
      cautions: [
        'All four synthesis answers are usually factually true; only one meets the exact goal.',
        'Never pick "Therefore" when Sentence 2 merely gives an example or contrast.',
        'Do not choose the shortest option if it drops a required comparison or detail.',
      ],
      checklist: [
        'Underline the action verb and audience in every Rhetorical Synthesis prompt.',
        'Predict the transition arrow (+, !=, ->, e.g.) before reading options.',
        'Verify both subjects appear whenever a goal asks to emphasize a contrast or similarity.',
      ],
    },
    {
      title: 'Algebra: Linear Equations, Models & Systems',
      formulas: [
        'Slope m = (y2 - y1)/(x2 - x1); Ax + By = C has slope -A/B and intercepts (C/A, 0), (0, C/B).',
        'Parallel lines: m1 = m2; Perpendicular lines: m1 * m2 = -1.',
        'No solution in 2x2 system: a1/a2 = b1/b2 != c1/c2; Infinitely many: all three ratios equal.',
      ],
      decisionRules: [
        'Circle whether the prompt asks for x or a target expression like 3x - 4 before solving.',
        'Look for one-step linear combinations (adding/subtracting equations) to get x + y directly.',
        'Translate slope with explicit "[y-units] per [x-unit]" and intercept as starting value at x = 0.',
        'Reverse the inequality symbol whenever multiplying or dividing by a negative number.',
        'Test (0, 0) or a boundary point to verify shaded regions for inequality systems.',
      ],
      cautions: [
        'Do not stop at x when the question asks for 2x + 7 or x - 3.',
        'Watch sign distribution across parentheses: -(3x - 5) = -3x + 5.',
        'Distinguish zero solutions (contradiction 5 = 9) from x = 0 (valid unique solution).',
      ],
      checklist: [
        'Re-read the exact target expression requested by the question.',
        'Verify units on slope and y-intercept in word problems.',
        'Substitute your solution back into both equations of a system.',
      ],
    },
    {
      title: 'Advanced Math: Quadratics, Polynomials & Exponentials',
      formulas: [
        'Quadratic ax^2 + bx + c = 0: Discriminant D = b^2 - 4ac; sum of roots = -b/a; product = c/a.',
        'Vertex form a(x - h)^2 + k: vertex (h, k), axis x = h, min/max value = k.',
        'Exponential a(1 +/- r)^(t/k): initial value a, change of 100r% every k time units.',
      ],
      decisionRules: [
        'Use b^2 - 4ac > 0 (2 real), = 0 (1 repeated real), < 0 (0 real) for root-count problems.',
        'Use -b/a for sum of solutions and c/a for product without solving individual roots.',
        'Factor out GCF and spot difference of squares a^2 - b^2 before expanding.',
        'Rewrite exponential base b as 1 + r or 1 - r before reading the percent rate.',
        'Check every radical or rational equation solution in the original equation for extraneous roots.',
      ],
      cautions: [
        'Never expand (a + b)^2 as a^2 + b^2—always include the cross term 2ab.',
        'In (x - h)^2 + k, the x-coordinate of the vertex is +h, not -h.',
        'A base of 0.85 represents a 15% decrease, not an 85% decrease.',
      ],
      checklist: [
        'Match the requested graph feature to standard, factored, or vertex form.',
        'Check sign of -b/a and divide by leading coefficient a when a != 1.',
        'Verify principal square roots are nonnegative after squaring.',
      ],
    },
    {
      title: 'Problem-Solving & Data: Rates, Percents, Probability & Stats',
      formulas: [
        'Successive percent changes multiply: New = Original * (1 + r1)(1 + r2); undo by dividing.',
        'Unit scaling: length x k, area x k^2, volume x k^3; Average speed = Total Distance / Total Time.',
        'Conditional probability: P(A | B) = Count(A and B) / Total(B); Plausible interval = p +/- MOE.',
      ],
      decisionRules: [
        'Chain conversion fractions with explicit units so unwanted units cancel diagonally.',
        'Divide by (1 - d) to recover original price after a d% discount.',
        'Lock in the exact conditional subgroup total before computing a table probability.',
        'Use median for skewed/outlier distributions; compare spread visually by distance from mean.',
        'Require random sampling for population generalization and random assignment for causation.',
      ],
      cautions: [
        'A +25% increase followed by a -25% decrease is a net -6.25% change, not 0%.',
        'Do not use linear conversion factors once for square or cubic units.',
        'Larger samples reduce margin of error; biased samples are not fixed by larger size.',
      ],
      checklist: [
        'Verify whether area (k^2) or volume (k^3) scaling applies to unit conversions.',
        'Confirm denominator matches the conditional clause in probability tables.',
        'Check population scope and study design on statistical inference items.',
      ],
    },
    {
      title: 'Geometry & Trigonometry: Solids, Triangles, Trig & Circles',
      formulas: [
        'Cylinder V = pi r^2 h; Cone V = (1/3)pi r^2 h; Sphere V = (4/3)pi r^3; Scale k -> Area k^2, Vol k^3.',
        'Right triangles: sin = opp/hyp, cos = adj/hyp, tan = opp/adj; sin(x) = cos(90 deg - x).',
        'Circle (x - h)^2 + (y - k)^2 = r^2; Radians = deg * (pi/180); Arc length s = r*theta (rad).',
      ],
      decisionRules: [
        'Convert diameter to radius (r = d/2) immediately before plugging into any circular formula.',
        'Check Pythagorean triples (3-4-5, 5-12-13, 8-15-17, 7-24-25) and 30-60-90 / 45-45-90 ratios.',
        'Use AA similarity (two equal angles) to set up proportional side ratios rapidly.',
        'Complete the square on x and y terms (adding half-coefficient squared to BOTH sides) for circles.',
        'Convert degrees to radians before using arc length s = r*theta or sector area (1/2)r^2*theta.',
      ],
      cautions: [
        'Do not forget the square root of r^2 when reading radius from circle standard form.',
        'Remember to negate signs when reading circle center (h, k) from (x - h)^2 + (y - k)^2.',
        'Volume of a similar solid scales as k^3, not k or k^2.',
      ],
      checklist: [
        'Verify whether the prompt gave radius or diameter.',
        'Check complementary angles for instant sin(A) = cos(B) shortcuts.',
        'Confirm angle mode (degrees vs. radians) before evaluating trig or arc length.',
      ],
    },
  ];

  return specs.map((spec, idx) => {
    const unit = DSAT_UNITS[idx];
    return {
      id: `dsat-qr-${String(idx + 1).padStart(2, '0')}`,
      domainId: unit.id,
      domain: unit.shortLabel,
      title: spec.title,
      formulas: spec.formulas,
      decisionRules: spec.decisionRules,
      cautions: spec.cautions,
      checklist: spec.checklist,
      references: unitReferences(unit.number),
      sourceDetails: sourceDetailsForUnit(unit.number),
      originalStudyAid: true,
      officialExamReference: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });
}

function buildGlossary(chapters) {
  const entries = [
    ['Context Clue', 1, 'A lexical or structural hint within a short passage—such as contrast, restatement, or cause-effect—that narrows a blank to one precise academic meaning.'],
    ['Connotation', 1, 'The secondary shade of tone or evaluative register carried by a word beyond its bare dictionary definition, essential for matching formal academic passages.'],
    ['Rhetorical Purpose', 1, 'The functional role a sentence or passage plays—such as qualifying a claim, citing evidence, or offering a counterexample—rather than its surface topic.'],
    ['Cross-Text Synthesis', 1, 'Comparing two brief excerpts on a shared subject to pinpoint exact agreement, methodological critique, or difference in explanatory mechanism.'],
    ['Central Idea', 2, 'The overarching claim or primary takeaway unifying a short passage, distinct from isolated examples or extreme overgeneralizations.'],
    ['Command of Evidence', 2, 'Matching a stated claim or hypothesis to the quotation, experimental result, or table comparison that directly strengthens or weakens it.'],
    ['Warranted Inference', 2, 'A tight, text-anchored logical conclusion that follows directly from stated premises without introducing outside assumptions or speculative leaps.'],
    ['Control Baseline', 2, 'The untreated or comparison group in an empirical study against which experimental outcomes are evaluated to support or weaken a causal claim.'],
    ['Independent Clause', 3, 'A grammatically complete unit containing a subject and finite verb that can stand alone as a sentence and governs legal punctuation boundaries.'],
    ['Comma Splice', 3, 'An error created by joining two independent clauses with only a comma (or with ", however,"), fixed via a period, semicolon, or comma plus coordinating conjunction.'],
    ['Conjunctive Adverb', 3, 'A transitional word such as however, therefore, consequently, or moreover that requires a semicolon or period—not a bare comma—between two independent clauses.'],
    ['Dangling Modifier', 3, 'An introductory descriptive phrase whose implied subject does not immediately follow the comma, creating an unintended grammatical pairing.'],
    ['Rhetorical Synthesis', 4, 'Selecting the sentence built from bulleted research notes that fulfills every requirement of a stated communicative goal and audience constraint.'],
    ['Logical Transition', 4, 'A connective word or phrase linking two consecutive ideas by contrast, causation, addition, exemplification, or chronological sequence.'],
    ['Syntactic Concision', 4, 'Eliminating redundant modifiers and filler phrases so academic prose remains clear, formal, and economical without dropping required details.'],
    ['Old-to-New Cohesion', 4, 'Arranging consecutive sentences so familiar information opens the new sentence before introducing fresh claims, creating seamless logical flow.'],
    ['Slope Rate of Change', 5, 'The constant ratio delta-y over delta-x in a linear model, interpreted in context as the change in output units per single-unit increase in input.'],
    ['Standard Linear Form', 5, 'The form Ax + By = C, from which x-intercept (C/A, 0), y-intercept (0, C/B), and slope -A/B can be read rapidly.'],
    ['Inconsistent Linear System', 5, 'A system of parallel distinct lines (a1/a2 = b1/b2 != c1/c2) that share the same slope with different intercepts and therefore have zero solutions.'],
    ['Linear Inequality Half-Plane', 5, 'The coordinate region of ordered pairs satisfying an inequality, bounded by a dashed (<, >) or solid (<=, >=) line and checked with a test point.'],
    ['Discriminant', 6, 'The quadratic expression b^2 - 4ac, whose sign determines whether ax^2 + bx + c = 0 has two (> 0), one repeated (= 0), or zero (< 0) real solutions.'],
    ['Vertex Form', 6, 'The quadratic expression a(x - h)^2 + k, directly displaying the vertex (h, k), axis of symmetry x = h, and extreme value k.'],
    ['Exponential Growth Factor', 6, 'The multiplicative base b = 1 + r (or 1 - r for decay) in y = a(b)^x indicating the fraction of quantity retained or added each unit step.'],
    ['Extraneous Solution', 6, 'An apparent root generated by squaring both sides of a radical equation or clearing denominators that fails when substituted back into the original equation.'],
    ['Dimensional Analysis', 7, 'Multiplying by unit-conversion ratios so unwanted units cancel cleanly, squaring factors for area units and cubing them for volume units.'],
    ['Conditional Probability', 7, 'The probability P(A | B) that event A occurs restricted to the subset where event B holds, computed from two-way tables as Count(A and B) / Total(B).'],
    ['Standard Deviation', 7, 'A measure of typical spread around the mean; larger when data cluster far from the center and zero when all observations are equal.'],
    ['Margin of Error', 7, 'The plus-or-minus uncertainty band around a random-sample estimate that shrinks as sample size increases and defines plausible population values.'],
    ['Similarity Scale Factor', 8, 'The constant ratio k between corresponding linear dimensions of similar figures; perimeter scales by k, area by k^2, and volume by k^3.'],
    ['Pythagorean Triple', 8, 'A set of three positive integers satisfying a^2 + b^2 = c^2—such as 3-4-5, 5-12-13, 8-15-17, and 7-24-25—and their constant multiples.'],
    ['Cofunction Identity', 8, 'The right-triangle relationship sin(A) = cos(90 deg - A), showing that the sine of one acute angle equals the cosine of its complementary angle.'],
    ['Circle Standard Form', 8, 'The coordinate equation (x - h)^2 + (y - k)^2 = r^2 defining a circle with center (h, k) and radius r = sqrt(r^2).'],
  ];

  return entries.map(([term, unitNum, definition], idx) => {
    const unit = DSAT_UNITS[unitNum - 1];
    const chapter = chapters[unitNum - 1];
    return {
      id: `dsat-gloss-${String(idx + 1).padStart(2, '0')}`,
      term,
      definition,
      domainId: unit.id,
      domain: unit.shortLabel,
      chapterId: chapter.id,
      references: unitReferences(unitNum),
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });
}

function buildFlashcards(chapters) {
  const specs = [
    [1, 'How should you approach a Digital SAT Words in Context blank before looking at the four options?', 'Identify the contrast, restatement, or cause-effect signal in the sentences and predict a plain 1-2 word synonym so topic-related distractors cannot mislead you.'],
    [1, 'What distinguishes a claim qualification from a complete refutation in Text Structure and Purpose?', 'A qualification narrows or adds a condition to an earlier claim (such as a regional exception), whereas a refutation directly argues the earlier claim is false.'],
    [1, 'What is the fastest way to compare Text 1 and Text 2 in a Cross-Text Connections item?', 'Summarize each text\'s core claim in under ten words, check whether both agree on the basic observation, and locate their exact difference in cause or method.'],
    [2, 'What makes an answer choice a "scope distortion" trap on Central Ideas and Details questions?', 'It introduces extreme absolutes like always, never, or solely, or elevates a minor illustrative aside into the main thesis of the entire passage.'],
    [2, 'What two independent checks must every quantitative Command of Evidence answer pass?', 'First, the numbers must accurately match the given table or graph; second, those accurate numbers must directly compare the exact variables named in the claim.'],
    [2, 'How does a Digital SAT Logical Inference differ from open-ended speculation?', 'A warranted inference links two explicit premises in the passage like a tight syllogism without inventing outside causes, unmentioned policies, or future predictions.'],
    [3, 'Why is "The fog lifted, however, the ship remained anchored" grammatically incorrect?', 'Both halves are independent clauses, and "however" is a conjunctive adverb rather than a FANBOYS conjunction, so a semicolon or period is required before "however."'],
    [3, 'How do you prevent subject-verb agreement errors when a long phrase separates subject and verb?', 'Bracket and mentally cross out intervening prepositional ("of...") and nonessential phrases so you match the verb directly to the stripped-down core subject.'],
    [3, 'How do you spot a dangling modifier after an introductory participial phrase?', 'Ask who or what performs the opening descriptive phrase, then confirm that exact noun—not a person observing it or a possessive modifier—starts the main clause.'],
    [4, 'Why should you read the stated goal sentence before the bulleted notes on Rhetorical Synthesis?', 'Because all four choices usually cite accurate facts from the notes; only the choice matching every action verb and audience condition in the goal is correct.'],
    [4, 'How do you distinguish "Moreover," "Nevertheless," and "Consequently" in Transitions?', 'Moreover adds another supporting point in the same direction, Nevertheless introduces an unexpected contrast, and Consequently marks a direct logical result.'],
    [4, 'When is the shortest wording option NOT the best choice for concision and cohesion?', 'When cutting words removes an essential qualifier, omits half of a required comparison, breaks parallel grammar, or creates a casual register clash.'],
    [5, 'When does a 2x2 linear system a1x + b1y = c1 and a2x + b2y = c2 have zero solutions?', 'When the variable coefficients share the same ratio (a1/a2 = b1/b2) so the lines are parallel, while the constant ratio c1/c2 differs so their intercepts never meet.'],
    [5, 'How do you interpret slope m and y-intercept b in a contextual linear model y = mx + b?', 'Slope m is the constant rate of change measured in y-units per 1 x-unit, while b is the starting output quantity at x = 0 before any x-change occurs.'],
    [5, 'What single rule causes the most sign mistakes when solving linear inequalities?', 'Multiplying or dividing both sides of an inequality by a negative number reverses the inequality symbol (> becomes < and <= becomes >=).'],
    [6, 'How do you find the sum, product, and real-root count of ax^2 + bx + c = 0 without factoring?', 'Sum of solutions is -b/a, product is c/a, and the discriminant b^2 - 4ac signals 2 real roots (> 0), 1 repeated root (= 0), or 0 real roots (< 0).'],
    [6, 'In an exponential model N(t) = 300(0.84)^(t/5), what does the base 0.84 and exponent t/5 mean?', 'Writing 0.84 as 1 - 0.16 shows the quantity decreases by 16 percent every 5 units of time t, starting from an initial value of 300 at t = 0.'],
    [6, 'Why must you test solutions of a radical equation like sqrt(2x + 3) = x back in the original equation?', 'Squaring both sides can introduce an extraneous root that makes the right-hand side negative, violating the rule that a principal square root is always nonnegative.'],
    [7, 'How do linear, area, and volume unit conversions scale when 1 unit A equals k units B?', 'Lengths multiply by k, areas multiply by k^2 (for example 1 yd^2 = 9 ft^2), and volumes multiply by k^3 (1 yd^3 = 27 ft^3) because each dimension scales by k.'],
    [7, 'Why does a 20% price hike followed by a 20% discount NOT return an item to its original price?', 'Successive percent factors multiply: 1.20 times 0.80 equals 0.96, leaving a net 4 percent decrease because the 20% discount acts on the larger hiked base.'],
    [7, 'What is the difference between random sampling and random assignment in statistical study design?', 'Random sampling allows generalizing estimates to the sampled population, whereas random assignment of treatments to subjects is required to justify cause-and-effect claims.'],
    [8, 'If two similar solids have edge ratio k = 3, how do their surface areas and volumes compare?', 'Corresponding surface areas scale by k^2 = 9 and volumes scale by k^3 = 27, so the larger solid holds 27 times the volume of the smaller solid.'],
    [8, 'How does the complementary cofunction identity simplify right-triangle trigonometry items?', 'Because the two acute angles A and B of a right triangle sum to 90 degrees, sin(A) always equals cos(B) and cos(A) equals sin(B) without needing side lengths.'],
    [8, 'How do you extract the center and radius from (x + 5)^2 + (y - 3)^2 = 49 without sign errors?', 'Rewrite as (x - (-5))^2 + (y - 3)^2 = 7^2 to read center (-5, 3) with opposite signs and radius r = sqrt(49) = 7 rather than 49.'],
  ];

  return specs.map(([unitNum, front, back], idx) => {
    const unit = DSAT_UNITS[unitNum - 1];
    const chapter = chapters[unitNum - 1];
    return {
      id: `dsat-fc-${String(idx + 1).padStart(2, '0')}`,
      domainId: unit.id,
      domain: unit.shortLabel,
      chapterId: chapter.id,
      front,
      back,
      references: unitReferences(unitNum),
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });
}

function buildMemoryAids(chapters) {
  const aids = [
    [1, 'P-R-C Craft & Structure Rule', 'Predict before peeking, verify the Rhetorical verb (qualifies vs. refutes), and Compare both paired texts in ten words each before choosing.'],
    [2, 'T-R-L Evidence & Inference Check', 'Check Truth against text or table, confirm Relevance to the exact claim variables, and ensure Logical tightness with zero outside leaps.'],
    [3, 'IC-FANBOYS-Modifier Sweep', 'Label both sides IC or DC, remember conjunctive adverbs ("however," "therefore") need a semicolon before them, and touch introductory modifiers to their exact noun.'],
    [4, 'G-A-C Expression Framework', 'Read the Goal sentence first on student notes, draw a logical Arrow (+, !=, ->, e.g.) for transitions, and trim redundancy without losing required facts.'],
    [5, 'T-U-R Algebra Anchor', 'Circle the Target expression (3x - 2 vs. x), attach explicit Units to slope m and intercept b, and use coefficient Ratios for zero vs. infinite system solutions.'],
    [6, 'D-V-E Advanced Math Cue', 'Discriminant b^2 - 4ac counts real roots (-b/a sums them), Vertex form flips h and keeps k, and Exponential bases read 1 +/- r over period k.'],
    [7, 'K-P-S Data Analysis Grid', 'Scale units by k/k^2/k^3, multiply Percent factors (divide to invert), and lock in Subgroup denominators and Sample vs. Assignment boundaries.'],
    [8, 'R-T-C Geometry & Trig Mantra', 'Halve diameter to Radius first, spot Triples (3-4-5, 5-12-13) and Cofunctions (sin A = cos B), and Complete the square + take sqrt(r^2) for Circles.'],
  ];

  return aids.map(([unitNum, title, content], idx) => {
    const unit = DSAT_UNITS[unitNum - 1];
    return {
      id: `dsat-aid-${String(idx + 1).padStart(2, '0')}`,
      domainId: unit.id,
      domain: unit.shortLabel,
      chapterId: chapters[unitNum - 1].id,
      type: 'mnemonic',
      title,
      content,
      tags: [unit.id, unit.sectionGroup, 'digital-sat'],
      references: unitReferences(unitNum),
      sourceDetails: sourceDetailsForUnit(unitNum),
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });
}

function buildMisconceptions(items) {
  const families = [
    {
      id: 'dsat-mf-01',
      label: 'Topic-Word & Half-Right Reading Traps',
      domainIds: ['craft-and-structure', 'information-and-ideas'],
      description: 'Selecting choices that echo familiar passage vocabulary or accurately reflect one sentence while contradicting the target logical signal or paired-text claim.',
      recognitionCue: 'You recognize two passage words inside an answer choice and pick it without checking the contrast connector or Text 2.',
      repairQuestion: 'Does this option match the exact logical direction of the blank or claim—not just the passage topic?',
    },
    {
      id: 'dsat-mf-02',
      label: 'Accurate-Data-Wrong-Variable Evidence Errors',
      domainIds: ['information-and-ideas', 'expression-of-ideas'],
      description: 'Confirming a table number or student-note bullet is factually true without verifying that it addresses the prompt\'s specific hypothesis or rhetorical goal.',
      recognitionCue: 'All four options appear accurate against the table or bullet list, making every option look tempting.',
      repairQuestion: 'Which exact two variables or rhetorical requirements did the prompt ask me to match?',
    },
    {
      id: 'dsat-mf-03',
      label: 'Comma Splices, Colon Misuse & Dangling Modifiers',
      domainIds: ['standard-english-conventions', 'expression-of-ideas'],
      description: 'Joining independent clauses with ", however," or placing a colon after a verb, or pairing an introductory participial phrase with the wrong noun.',
      recognitionCue: 'A sentence sounds smooth aloud even though both halves are complete sentences separated only by a comma.',
      repairQuestion: 'Can each side of the blank stand alone as a full sentence, and does the opening modifier touch its true subject?',
    },
    {
      id: 'dsat-mf-04',
      label: 'Target-Expression & System-Ratio Oversights',
      domainIds: ['algebra'],
      description: 'Stopping at x instead of solving for 3x - 2, flipping signs across parentheses, or confusing zero-solution parallel lines with x = 0.',
      recognitionCue: 'You solve for x rapidly and see that number sitting among the distractors.',
      repairQuestion: 'Did I compute the exact expression requested by the final question sentence, and did I check both system ratios?',
    },
    {
      id: 'dsat-mf-05',
      label: 'Quadratic Sign, Discriminant & Exponential Base Confusion',
      domainIds: ['advanced-math'],
      description: 'Dropping 2ab when squaring binomials, forgetting the minus sign in -b/a, misreading vertex sign h, or reading base 0.85 as an 85% drop.',
      recognitionCue: 'A quadratic or exponential problem produces a clean distractor that differs by a sign, a missing cross term, or 1 - b vs. b.',
      repairQuestion: 'Did I include 2ab, check -b/a and vertex signs, rewrite base b as 1 +/- r, and screen for extraneous roots?',
    },
    {
      id: 'dsat-mf-06',
      label: 'Dimensional Scaling, Percent Inversion & Circle Radius Traps',
      domainIds: ['problem-solving-and-data-analysis', 'geometry-and-trigonometry'],
      description: 'Scaling area/volume linearly by k instead of k^2/k^3, subtracting p% from a post-increase price instead of dividing by 1 + p, or using diameter/r^2 as radius.',
      recognitionCue: 'A geometry or percent answer is off by a factor of 2, 3, or 4, or looks slightly lower than expected after reversing a discount.',
      repairQuestion: 'Did I halve diameter to radius, scale area by k^2 and volume by k^3, divide to undo percent change, and take sqrt(r^2)?',
    },
  ];

  const misconceptionRemediationPlaybooks = families.map((fam, idx) => {
    const linkedItems = items.filter((item) => fam.domainIds.includes(item.domainId)).slice(0, 8).map((item) => item.id);
    return {
      id: `dsat-pb-${String(idx + 1).padStart(2, '0')}`,
      familyId: fam.id,
      familyLabel: fam.label,
      title: `Repair Playbook ${idx + 1}: ${fam.label}`,
      description: fam.description,
      recognitionCue: fam.recognitionCue,
      repairQuestion: fam.repairQuestion,
      domainIds: fam.domainIds,
      linkedItemIds: linkedItems,
      steps: [
        { order: 1, id: 'recognize', label: 'Recognize the pattern', instruction: `Spot the trigger before committing: ${fam.recognitionCue}`, requiredOutput: 'Name the specific trap in one brief phrase.' },
        { order: 2, id: 'repair', label: 'Apply the repair question', instruction: `Ask aloud or on scratchpad: ${fam.repairQuestion}`, requiredOutput: 'Write the corrected rule, clause label, or formula setup.' },
        { order: 3, id: 'practice', label: 'Audit two contrasts', instruction: 'Compare the verified answer against the most tempting distractor and pinpoint the exact error.', requiredOutput: 'State why the distractor fails in one concrete sentence.' },
        { order: 4, id: 'retry', label: 'Verify on linked items', instruction: `Complete ${linkedItems.length} linked foundation items and confirm accuracy without rushing.`, requiredOutput: 'Record accuracy and any recurring slip for spaced review.' },
      ],
      unscored: true,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });

  return { misconceptionFamilies: families, misconceptionRemediationPlaybooks };
}

function buildDsatWorkshops() {
  const workshops = [
    {
      id: 'dsat-ws-01',
      title: 'Workshop 1: RW Module 1->2 Pacing & Text-Evidence Audit',
      taskType: 'Digital SAT Reading & Writing Strategy Workshop',
      domainId: 'information-and-ideas',
      topicIds: ['RW1.1', 'RW1.3', 'RW2.2', 'RW2.3'],
      estimatedMinutes: 25,
      calculatorUse: 'Reading & Writing section (32 minutes per 27-question adaptive module)',
      prompt: 'Plan an end-to-end 32-minute pacing and evidence-verification protocol for a 27-question Reading & Writing module, showing how you triage quick grammar/transition items versus denser quantitative-evidence and paired-text items.',
      stimulus: 'On the multistage adaptive Digital SAT, strong performance in Reading & Writing Module 1 routes a test-taker into the higher-difficulty Module 2, where higher score ceilings are accessible. Each module gives 32 minutes for 27 discrete single-passage questions ordered roughly by domain: Craft & Structure -> Information & Ideas -> Standard English Conventions -> Expression of Ideas.',
      taskParts: [
        'Part A (Time-Budget Map): Allocate target seconds per item across the four domains so at least 4 minutes remain to audit flagged Inference and Cross-Text items.',
        'Part B (Two-Check Evidence Protocol): Write a reusable step-by-step check separating factual accuracy from hypothesis relevance on table-based Command of Evidence items.',
        'Part C (Adaptive Reset Routine): Describe how you transition cleanly between Module 1 and Module 2 without dwelling on a single hard item.',
      ],
      planningFrame: [
        { label: 'Domain Time Budget', guidance: 'Assign faster budgets (~45-55s) to Conventions/Transitions to bank buffer minutes for Evidence/Inference (~80-90s).' },
        { label: 'Two-Pass Flagging Rule', guidance: 'Set an explicit 90-second cap before flagging, eliminating two choices, selecting a best placeholder, and moving on.' },
        { label: 'Evidence Alignment Check', guidance: 'Restate the hypothesis variables and direction in <= 8 words before reading any table row or quotation.' },
        { label: 'Final 4-Minute Audit', guidance: 'Return only to flagged items, re-reading the prompt verb and testing the remaining two contenders against exact text.' },
      ],
      successCriteria: [
        'Total budgeted time across all 27 questions plus review buffer adds cleanly to 32 minutes.',
        'Protocol clearly distinguishes factual table accuracy from logical support for the specific claim.',
        'Flagging rule prevents getting stalled on a single hard paired-text or inference item in Module 1.',
        'Plan explicitly accounts for domain ordering within each Reading & Writing module.',
      ],
      commonPitfalls: [
        'Spending three minutes on an early Words-in-Context item and rushing through five easy Conventions points at the end.',
        'Leaving flagged questions blank instead of entering an eliminated placeholder before advancing.',
        'Verifying numbers in a table while forgetting to check whether those numbers support the claim.',
        'Second-guessing clean grammar answers during final review without identifying a concrete rule violation.',
      ],
      sampleOutline: [
        '1. Pacing split: Conventions/Transitions (~12 Qs x 50s = 10 min), Craft/Structure & Info/Ideas (~15 Qs x 72s = 18 min), Flagged Audit = 4 min.',
        '2. Evidence check: Write "[Group A] vs [Group B] on [Metric] -> [Direction]" on scratchpad, eliminate off-variable rows immediately, then verify numbers.',
        '3. Module 1->2 reset: Treat every flagged placeholder as banked progress; enter Module 2 ready for denser syntax while keeping the exact same 90-second flag cap.',
      ],
      references: unitReferences(2),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'dsat-ws-02',
      title: 'Workshop 2: Standard English Conventions Diagnostic Checklist',
      taskType: 'Digital SAT Grammar & Punctuation Audit Workshop',
      domainId: 'standard-english-conventions',
      topicIds: ['RW3.1', 'RW3.2', 'RW3.3'],
      estimatedMinutes: 20,
      calculatorUse: 'Reading & Writing conventions pass (zero calculator; scratchpad clause labeling)',
      prompt: 'Construct a repeatable four-gate Standard English Conventions diagnostic checklist that reliably resolves clause boundaries, stripped-subject verb agreement, dangling modifiers, and possessive apostrophes under exam timing.',
      stimulus: 'Standard English Conventions accounts for roughly a quarter of the Reading & Writing section (11-15 questions across both modules). Because conventions items follow deterministic grammatical rules rather than open interpretation, disciplined rule-checking turns this domain into a high-accuracy scoring anchor.',
      taskParts: [
        'Part A (Clause-Boundary Gate): Detail how to split a sentence at the blank, test both halves as IC or DC/phrase, and eliminate comma splices and illegal colons.',
        'Part B (Subject-Verb & Tense Gate): Show how to strip prepositional and appositive distractions to match singular/plural verbs and surrounding tense anchors.',
        'Part C (Modifier & Apostrophe Gate): Explain how to verify introductory modifiers touch their true subject and audit singular vs. plural possessives and its/it\'s.',
      ],
      planningFrame: [
        { label: 'Scan Choice Differences First', guidance: 'Look at the four options to identify immediately whether the item tests punctuation, verb form, modifier placement, or apostrophes.' },
        { label: 'IC/DC Boundary Matrix', guidance: 'Apply the legal IC + IC joins (period, semicolon, comma + FANBOYS, explanatory colon) and reject bare commas or ", however,".' },
        { label: 'Core-Subject Isolation', guidance: 'Cross out "of..." phrases and comma-bounded asides to confirm subject number and ensure a main finite verb exists.' },
        { label: 'Modifier & Possessive Proof', guidance: 'Match opening participial phrases to the very first noun after the comma and test "it is" before ever selecting "it\'s."' },
      ],
      successCriteria: [
        'Checklist begins by comparing answer choices so the tested grammar rule is spotted in under 5 seconds.',
        'Clause-boundary rules explicitly address conjunctive adverbs (however, therefore) and colon prerequisites.',
        'Agreement gate separates finite main verbs from participial fragments (-ing / having + past participle).',
        'Modifier and apostrophe rules include concrete self-check tests rather than relying on "what sounds right."',
      ],
      commonPitfalls: [
        'Choosing punctuation based on where a speaker pauses to breathe rather than on clause completeness.',
        'Treating two choices with identical grammatical effect (like a period and a semicolon between ICs) as different when both can be eliminated together.',
        'Agreeing a verb with a plural noun inside a prepositional phrase instead of a singular subject like "Each" or "A series."',
        'Selecting "its\'" or placing an apostrophe on a plain plural noun that possesses nothing.',
      ],
      sampleOutline: [
        '1. Choice-diff scan: Punctuation shift -> Boundary Gate; verb shift -> Subject/Tense Gate; reordering clause start -> Modifier Gate.',
        '2. Boundary & Subject pass: Label IC/DC on both sides (reject IC, IC and verb:); bracket "of..." phrases to verify subject-verb number and finite verb.',
        '3. Modifier & Apostrophe pass: Ask "Who did the opening phrase?" and place that noun right after the comma; expand "it\'s -> it is" to verify apostrophes.',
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
      id: 'dsat-ws-03',
      title: 'Workshop 3: Math Algebraic & Desmos Graphing Strategy',
      taskType: 'Digital SAT Math Tool & Strategy Workshop',
      domainId: 'advanced-math',
      topicIds: ['M1.2', 'M1.3', 'M2.2', 'M2.3'],
      estimatedMinutes: 25,
      calculatorUse: 'Digital SAT Math (35 minutes per 22-question module; built-in graphing calculator permitted throughout)',
      prompt: 'Design a balanced algebra-versus-graphing decision framework for Digital SAT Math, specifying when mental/algebraic shortcuts outperform graphing and when a built-in graphing calculator verifies systems, quadratics, sliders, and regressions fastest.',
      stimulus: 'On the Digital SAT, a built-in graphing calculator (Desmos) is available across all 44 Math questions (two 35-minute modules of 22 items each). Top scorers combine swift algebraic recognition (sum of roots -b/a, direct elimination for x + y, exponent laws) with targeted graphing checks (intersection points, vertex extrema, parameter sliders, and table regressions).',
      taskParts: [
        'Part A (Algebra-First Triggers): Identify three question patterns where algebraic shortcuts take under 20 seconds and beat typing equations into a grapher.',
        'Part B (Graphing-First Triggers): Identify three question patterns where graphing intersections, vertex points, or constant sliders dramatically cut algebraic error risk.',
        'Part C (Cross-Check Habit): Explain how plugging a test value or inspecting intercepts prevents sign, domain, and extraneous-root errors.',
      ],
      planningFrame: [
        { label: 'Target-Quantity Lock', guidance: 'Underline whether the item wants x, a composite expression (4x - 3), a vertex value k, or a parameter c.' },
        { label: 'Fast-Algebra Screen', guidance: 'Solve algebraically when 1-2 steps suffice (adding equations for x + y, -b/a root sum, single-step linear isolation).' },
        { label: 'Grapher Deployment', guidance: 'Graph immediately for messy nonlinear intersections, multi-constraint inequality shading, circle centers, or slider-based tangent conditions.' },
        { label: 'Sanity & Domain Audit', guidance: 'Verify sign of slopes, positive-only context constraints, and extraneous roots before locking the final response.' },
      ],
      successCriteria: [
        'Framework clearly contrasts fast-algebra triggers against high-value graphing-calculator triggers.',
        'Includes concrete examples of parameter sliders or intersection checks without over-relying on graphing for trivial arithmetic.',
        'Explicitly guards against stopping at x when an expression like 2x + 5 is requested.',
        'Incorporates a quick numerical sanity check (units, sign, or test-point substitution).',
      ],
      commonPitfalls: [
        'Typing a simple 2-step linear equation into the grapher when mental algebra solves it in 10 seconds.',
        'Attempting lengthy quadratic expansion by hand on a messy system intersection that graphing solves in 15 seconds.',
        'Misreading the x-coordinate of a graphed intersection when the prompt asked for the y-coordinate or x + y.',
        'Forgetting to zoom out when a parabola vertex or intersection lies outside the default [-10, 10] viewing window.',
      ],
      sampleOutline: [
        '1. Algebra-first (<20s): Sum/product of quadratic roots (-b/a, c/a), direct elimination for x + y, and unit-rate/scale-factor ratios.',
        '2. Grapher-first: Linear-quadratic intersection coordinates, inequality half-plane overlap, parameter k sliders for tangency/no-solution, and linear/exponential table regression.',
        '3. Final 5-second audit: Confirm requested coordinate (x vs. y vs. x + y), check viewing window bounds, and test original equation for radical/rational restrictions.',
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
      id: 'dsat-ws-04',
      title: 'Workshop 4: Student-Produced Response (SPR) Accuracy Protocol',
      taskType: 'Digital SAT Math Free-Entry Verification Workshop',
      domainId: 'geometry-and-trigonometry',
      topicIds: ['M1.1', 'M3.1', 'M3.2', 'M4.1', 'M4.3'],
      estimatedMinutes: 20,
      calculatorUse: 'Digital SAT Math Student-Produced Response rules (up to 5 characters for positive, 6 including negative sign)',
      prompt: 'Build a pre-submission accuracy protocol for Digital SAT Math Student-Produced Response (free-entry) items covering exact fractions vs. decimals, negative sign handling, target-unit checks, and independent back-substitution.',
      stimulus: 'Roughly 25% of Digital SAT Math items (~11 of 44 questions) are Student-Produced Responses (SPR) with no multiple-choice options to catch small arithmetic slips. SPR accepts exact reduced/unreduced fractions (like 7/3), exact or truncated/rounded decimals filling available character slots (up to 5 characters positive, 6 with a leading minus sign), and negative numbers—never mixed numbers or symbols like % or $.',
      taskParts: [
        'Part A (Format & Character Rules): Summarize exact entry rules for fractions, repeating decimals, negative values, and prohibited symbols (%, $, mixed numbers).',
        'Part B (Target & Unit Verification): Create a three-item pre-entry audit confirming exact target quantity (radius vs. diameter, percent vs. decimal, k vs. x).',
        'Part C (Independent Back-Check): Outline a fast reverse-calculation step (back-substitution or estimation) to verify answers when no options exist.',
      ],
      planningFrame: [
        { label: 'Format Compliance', guidance: 'Prefer exact improper fractions (e.g., 11/4 or 7/3) over rounded decimals; never type mixed numbers like 2 3/4 (read as 23/4).' },
        { label: 'Sign & Character Limit', guidance: 'Check whether negative answers are permitted by context and verify length fits 5 positive / 6 negative characters.' },
        { label: 'Unit & Target Audit', guidance: 'Re-read the final sentence: did it ask for diameter or radius, percent (18) or decimal (0.18), area or perimeter, x or 3x?' },
        { label: 'Independent Back-Check', guidance: 'Plug the entered value back into the original equation or run a quick magnitude estimate to catch factor-of-10 slips.' },
      ],
      successCriteria: [
        'Protocol explicitly forbids mixed numbers, percent signs, and dollar signs in SPR entries.',
        'Explains why entering exact improper fractions avoids rounding-truncation mistakes on repeating decimals.',
        'Includes concrete unit/target checks (percent vs. decimal, radius vs. diameter, expression vs. variable).',
        'Requires an independent verification step (substitution or reasonableness bound) before submitting.',
      ],
      commonPitfalls: [
        'Typing a mixed number such as "1 1/2", which the scoring parser reads as 11/2 instead of 3/2.',
        'Entering 0.15 when the question asks "what percent" (expecting 15) or vice versa.',
        'Rounding 2/3 prematurely to 0.67 instead of entering the exact fraction 2/3 or filling all decimal places (.6666 or 0.667).',
        'Omitting a negative sign or entering the diameter when the question asked for the radius.',
      ],
      sampleOutline: [
        '1. Entry hygiene: Always convert mixed numbers to improper fractions (7/2), strip $/% symbols, and enter repeating values as exact fractions (2/3).',
        '2. Target audit: Re-read the last 10 words for traps—radius vs. diameter, whole percent vs. rate, x vs. 5x - 1, integer rounding instructions.',
        '3. Reverse check: Substitute the final number into the untransformed equation or verify geometry bounds (e.g., hypotenuse > either leg, probability in [0, 1]).',
      ],
      references: unitReferences(8),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
  ];
  return workshops;
}

function buildRoutingAndStudyPlans(chapters, items, flashcards, memoryAids, quickReference, diagrams, playbooks) {
  const topicDiagnosticRoutes = [];
  chapters.forEach((chapter, unitIdx) => {
    const unit = DSAT_UNITS[unitIdx];
    chapter.sections.forEach((section, secIdx) => {
      const secItems = items.filter((item) => item.learningSectionId === section.id);
      const topicLabel = unit.topics[secIdx];
      const topicId = topicLabel.split(' ')[0];
      topicDiagnosticRoutes.push({
        id: `dsat-route-${topicId.toLowerCase().replace('.', '-')}`,
        topicId,
        domainId: unit.id,
        chapterId: chapter.id,
        sectionId: section.id,
        title: `${topicId}: ${section.heading}`,
        itemIds: secItems.map((it) => it.id),
        flashcardId: flashcards[unitIdx * 3 + secIdx]?.id || '',
        memoryAidId: memoryAids[unitIdx]?.id || '',
        quickReferenceId: quickReference[unitIdx]?.id || '',
        diagramId: diagrams[unitIdx]?.id || '',
        playbookId: playbooks[Math.min(playbooks.length - 1, Math.floor(unitIdx * playbooks.length / 8))]?.id || '',
        unscored: true,
        releaseEligible: false,
        reviewStatus: 'source-reviewed-editorial-pass',
      });
    });
  });

  const studySessionPlans = [
    ...DSAT_UNITS.map((unit, idx) => {
      const unitItems = items.filter((it) => it.domainId === unit.id).slice(0, 12).map((it) => it.id);
      return {
        id: `dsat-session-${String(idx + 1).padStart(2, '0')}`,
        title: `Domain ${unit.number} Focus Session: ${unit.shortLabel}`,
        sessionType: 'Domain deep-dive block',
        durationMinutes: 35,
        domainId: unit.id,
        purpose: `Build speed and accuracy across ${unit.label} using lesson notes, retrieval cards, and ${unitItems.length} targeted items.`,
        itemIds: unitItems,
        steps: [
          { order: 1, id: 'lesson', label: 'Review chapter lessons', durationMinutes: 10, action: `Read the three sections of "${unit.label}" and check the worked trap table.` },
          { order: 2, id: 'retrieval', label: 'Active flashcard recall', durationMinutes: 5, action: 'Recall the 3 domain flashcards aloud before checking the backs.' },
          { order: 3, id: 'checks', label: 'Inline knowledge checks', durationMinutes: 5, action: 'Complete all 3 chapter knowledge checks and verify rationales.' },
          { order: 4, id: 'drill', label: 'Targeted practice drill', durationMinutes: 15, action: `Work through ${unitItems.length} linked ${unit.shortLabel} items under steady pacing.` },
        ],
        unscored: true,
        releaseEligible: false,
      };
    }),
    {
      id: 'dsat-session-09',
      title: 'Reading & Writing Full-Section Adaptive Simulation Prep',
      sessionType: 'Cross-domain RW synthesis block',
      durationMinutes: 40,
      domainId: 'craft-and-structure',
      purpose: 'Combine all four Reading & Writing domains in authentic domain order (Craft -> Info -> Conventions -> Expression).',
      itemIds: items.filter((it) => it.unitNumber <= 4).filter((_, i) => i % 6 === 0).slice(0, 20).map((it) => it.id),
      steps: [
        { order: 1, id: 'pacing', label: 'Set RW pacing plan', durationMinutes: 5, action: 'Review Workshop 1 time budgets and flagging caps.' },
        { order: 2, id: 'mixed-rw', label: 'Mixed RW 20-item set', durationMinutes: 25, action: 'Complete 20 mixed items spanning Craft, Evidence, Conventions, and Synthesis.' },
        { order: 3, id: 'audit', label: 'Misconception playbook review', durationMinutes: 10, action: 'Log missed items against Playbooks 1-3 and restate the repair rule.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'dsat-session-10',
      title: 'Math Full-Section Modeling & SPR Verification Prep',
      sessionType: 'Cross-domain Math synthesis block',
      durationMinutes: 45,
      domainId: 'algebra',
      purpose: 'Combine Algebra, Advanced Math, Data Analysis, and Geometry & Trig with explicit algebra-vs-grapher checks.',
      itemIds: items.filter((it) => it.unitNumber >= 5).filter((_, i) => i % 6 === 0).slice(0, 20).map((it) => it.id),
      steps: [
        { order: 1, id: 'tools', label: 'Review Math & SPR protocol', durationMinutes: 5, action: 'Skim Workshops 3 and 4 for fast-algebra vs. graphing triggers.' },
        { order: 2, id: 'mixed-math', label: 'Mixed Math 20-item set', durationMinutes: 30, action: 'Solve 20 mixed items across all 4 Math domains with explicit target-quantity checks.' },
        { order: 3, id: 'audit', label: 'Error log & formula audit', durationMinutes: 10, action: 'Review Playbooks 4-6 for any missed item and re-solve cleanly.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
  ];

  const spacedReviewPlans = DSAT_UNITS.map((unit, idx) => ({
    id: `dsat-spaced-${String(idx + 1).padStart(2, '0')}`,
    domainId: unit.id,
    title: `${unit.shortLabel} Spaced Retrieval Schedule`,
    diagnosticRouteId: topicDiagnosticRoutes[idx * 3]?.id || '',
    intervals: [
      { step: 1, hoursAfterInitial: 0, label: 'Day 0: Initial lesson + 5-item diagnostic bank' },
      { step: 2, hoursAfterInitial: 24, label: 'Day 1: Flashcards + 5-item targeted retry' },
      { step: 3, hoursAfterInitial: 72, label: 'Day 3: Mixed-domain transfer set' },
      { step: 4, hoursAfterInitial: 168, label: 'Day 7: Quick-reference recall + cumulative check' },
    ],
    unscored: true,
    releaseEligible: false,
  }));

  const unitReviewRoutes = DSAT_UNITS.map((unit, idx) => {
    const unitItemIds = items.filter((i) => i.domainId === unit.id).map((i) => i.id);
    return {
      id: `dsat-unit-route-${String(idx + 1).padStart(2, '0')}`,
      unitNumber: unit.number,
      domainId: unit.id,
      chapterId: chapters[idx].id,
      title: `Domain ${unit.number} Consolidation: ${unit.shortLabel}`,
      purpose: `Consolidate "${unit.label}" across 3 lessons, 3 inline checks, and ${unitItemIds.length} linked practice items.`,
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
      id: 'dsat-ladder-foundation',
      stage: 'foundation',
      title: 'Ladder 1: Core Conventions, Vocabulary & Linear Foundations',
      description: 'Build reliable accuracy on core Reading & Writing rules and foundational linear, percent, and geometry setups.',
      itemIds: foundationalIds.length >= 20 ? foundationalIds : items.slice(0, 60).map((i) => i.id),
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'dsat-ladder-depth',
      stage: 'depth',
      title: 'Ladder 2: Multi-Step Evidence, Quadratics & Data Reasoning',
      description: 'Connect quantitative evidence, rhetorical synthesis, systems, quadratic discriminants, and conditional probability.',
      itemIds: moderateIds.length >= 20 ? moderateIds : items.slice(60, 120).map((i) => i.id),
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'dsat-ladder-transfer',
      stage: 'transfer',
      title: 'Ladder 3: Hard-Module Synthesis, Parameters & Circle/Trig Transfer',
      description: 'Tackle upper-module inferences, paired-text critiques, parameter constraints, exponential scaling, and trig/circle problems.',
      itemIds: challengingIds.length >= 20 ? challengingIds : items.slice(-60).map((i) => i.id),
      unscored: true,
      releaseEligible: false,
    },
  ];

  // 3 balanced timed practice forms (80 items each covering all 8 domains: 40 RW + 40 Math = 240 total across 3 forms)
  const practiceForms = [0, 1, 2].map((formIdx) => {
    const formItems = [];
    for (let i = formIdx; i < items.length; i += 3) formItems.push(items[i].id);
    return {
      id: `dsat-form-${formIdx + 1}`,
      title: `Digital SAT Independent Practice Form ${formIdx + 1}`,
      description: 'Unofficial 80-question balanced sampler (40 Reading & Writing + 40 Math across all 8 official domains) for timed pacing practice only; does not generate official scaled 400-1600 SAT scores.',
      estimatedMinutes: 110,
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
  buildDsatWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
};
