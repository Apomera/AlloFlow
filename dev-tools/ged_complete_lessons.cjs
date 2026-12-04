#!/usr/bin/env node
'use strict';

// GED Complete Native Lessons (4 chapters x 5 sections = 20 sections, 20 inline KCs)
// and 4 Original Non-Essential SVGs with Ordered Text Equivalents.

const { chapterReferences } = require('./ged_complete_blueprint.cjs');

const GED_CHAPTER_SPECS = [
  {
    summary: 'Master GED Reasoning Through Language Arts (75% nonfiction workplace/civic/science texts, 25% literary fiction, Standard English conventions, and the 45-minute Extended Response source-evidence essay).',
    objective: 'Analyze informational and literary texts, evaluate argument evidence, edit Standard English conventions, and plan dual-passage extended responses.',
    sections: [
      {
        heading: 'Informational Text Central Ideas, Inferences, and Organizational Structure',
        content: 'Informational passages make up roughly three-quarters of GED RLA reading items, spanning workplace memos, public-health briefs, scientific summaries, and civic essays. A valid **central idea** synthesizes the entire passage rather than echoing an isolated paragraph detail or importing outside opinion. **Grounded inferences** follow directly from explicit textual evidence without overreaching into unsupported extremes (`always`, `never`, `proves beyond doubt`). Recognizing **text structures**—chronological sequence, cause-and-effect, compare-and-contrast, and problem-and-solution—reveals why an author placed a specific paragraph or transition where it appears.',
        keyTerms: ['Central Idea vs Supporting Detail', 'Evidence-Bound Inference', 'Problem-Solution & Cause-Effect Structure', 'Author Purpose & Objective Tone'],
        examples: [
          'In a workplace memo introducing staggered shift start times after winter transit delays, the central claim links schedule flexibility to on-time operations.',
          'A transitional sentence beginning "Despite initial installation costs, five-year utility audits..." pivots from a concession to empirical support.',
        ],
        nonExamples: [
          'Selecting a choice that cites one vivid statistic from paragraph 1 while ignoring paragraphs 2–4.',
          'Choosing an inference that uses absolute language ("eliminates all workplace absences") unsupported by the author qualified data.',
        ],
        misconception: 'Mistaking the first topic mentioned in an opening hook for the overarching central claim of the entire article.',
        dataRows: [
          ['Chronological / Process', 'Dates, stages, first, subsequently', 'Tracks historical or procedural development step by step'],
          ['Cause and Effect', 'Consequently, triggered by, resulted in', 'Links underlying mechanisms to measurable outcomes'],
          ['Compare and Contrast', 'Whereas, conversely, similarly', 'Weighs two policies, technologies, or viewpoints side by side'],
          ['Problem and Solution', 'Bottleneck, remedy, proposed reform', 'Defines an operational challenge and evaluates corrective options'],
        ],
        retrieval: [
          'How do you distinguish a passage-wide central idea from a true but narrow supporting detail?',
          'Which signal words distinguish a cause-and-effect paragraph from a compare-and-contrast paragraph?',
        ],
        transfer: 'Eliminate any RLA reading option that introduces an unstated comparison or exaggerates qualified words (`may`, `often`) into absolutes.',
        check: {
          prompt: 'While reviewing a municipal water-conservation report on the GED RLA exam, how do you identify the valid central claim?',
          choices: [
            'Select the statement uniting all major sections without exceeding the data',
            'Pick the earliest numerical statistic quoted inside the introductory paragraph',
            'Choose the broadest opinion about global climate policy even if unmentioned',
            'Favor the most emotional phrasing containing absolute words like guaranteed',
          ],
          answerIndex: 0,
          rationale: 'A valid GED central claim synthesizes the entire passage scope while staying strictly within the evidence presented across all sections.',
        },
      },
      {
        heading: 'Literary Fiction Characterization, Plot Tension, Point of View, and Figurative Language',
        content: 'Literary fiction excerpts on GED RLA (25% of reading) test how **indirect characterization** (dialogue, hesitations, physical actions, and internal thoughts), **setting**, and **narrative point of view** (first-person participant vs third-person limited vs omniscient) drive character motivation and **theme**. Figurative language—metaphor, simile, personification, and irony—is tested in context: ask what emotional or psychological shift the image conveys at that exact turning point rather than taking idioms literally.',
        keyTerms: ['Indirect Characterization', 'First-Person vs Third-Person Limited POV', 'Contextual Metaphor & Situational Irony', 'Implied Literary Theme'],
        examples: [
          'Describing a shopkeeper meticulously polishing an already spotless counter before opening an eviction letter reveals anxious restraint without stating "he felt nervous."',
          'Third-person limited narration filters events through one character perceptions, leaving other characters unspoken motives to be inferred from behavior.',
        ],
        nonExamples: [
          'Interpreting "a wall of silence stood between the sisters" as an actual architectural partition in the room.',
          'Reducing a nuanced theme about intergenerational compromise to a one-word topic label like "Family."',
        ],
        misconception: 'Confusing a single-word subject ("ambition") with a complete thematic statement ("unchecked ambition isolates individuals from trusted allies").',
        dataRows: [
          ['First-Person ("I")', 'Intimate immediacy; potentially subjective bias', 'Reader sees only what the narrator observes or admits'],
          ['Third-Person Limited', 'Follows one protagonist internal thoughts', 'Builds suspense around other characters true intentions'],
          ['Third-Person Omniscient', 'Accesses multiple characters inner perspectives', 'Highlights dramatic irony across contrasting viewpoints'],
          ['Figurative Shift', 'Metaphor/simile tied to mood or conflict', 'Signals an emotional turning point in character resolve'],
        ],
        retrieval: [
          'What four behavioral cues reveal indirect characterization when a narrator never labels an emotion directly?',
          'How does third-person limited narration differ from third-person omniscient narration?',
        ],
        transfer: 'Re-read two sentences above and below any highlighted figurative phrase to anchor its tone in the character immediate conflict.',
        check: {
          prompt: 'In a fiction excerpt, a mechanic stares at an untouched toolbox before quietly declining a promotion. What literary technique conveys reluctance?',
          choices: [
            'Indirect revelation through physical action and unspoken hesitation',
            'Explicit omniscient lecturing summarizing every coworker biography',
            'Chronological technical instruction explaining wrench calibration steps',
            'Literal architectural description of steel drawers inside a garage',
          ],
          answerIndex: 0,
          rationale: 'Showing a character inner conflict through concrete gestures, silence, and choices—rather than stating the emotion outright—is indirect characterization.',
        },
      },
      {
        heading: 'Argument Analysis: Claim Validity, Sufficiency of Evidence, and Logical Fallacies',
        content: 'GED RLA places top weight on **evaluating arguments**: separating an author **main claim** from **reasons** and **empirical evidence** (controlled studies, audited records, representative surveys) versus unsupported assertions, anecdotes, or emotional appeals. You must also spot **unstated assumptions** bridging premise to conclusion, identify **counterarguments**, and diagnose classic **logical fallacies**—including *ad hominem* (attacking the speaker), *straw man* (distorting an opponent position), *false dilemma* (forcing only two extremes), *hasty generalization* (tiny unrepresentative sample), and *post hoc* (assuming sequence proves causation).',
        keyTerms: ['Empirical Evidence vs Anecdote', 'Unstated Bridging Assumption', 'Post Hoc & Correlation-Causation Trap', 'Straw Man & False Dilemma Fallacies'],
        examples: [
          'Citing a three-year multi-city transit ridership audit provides stronger warrant than quoting two commuters interviewed at one bus stop.',
          'Claiming "City library hours expanded in May, and bicycle thefts fell in June; therefore libraries prevent bike theft" commits a post hoc fallacy.',
        ],
        nonExamples: [
          'Treating a celebrity endorsement or vivid personal story as statistically representative proof.',
          'Accepting an either-or ultimatum ("either ban all delivery trucks downtown or accept gridlock forever") when off-peak scheduling exists.',
        ],
        misconception: 'Assuming an argument with passionate vocabulary and personal stories is better supported than a measured passage citing verifiable data.',
        dataRows: [
          ['Empirical Data', 'Peer-reviewed trials, census records, audits', 'Strongest objective support on GED argument evaluations'],
          ['Hasty Generalization', 'Broad rule drawn from 2–3 isolated anecdotes', 'Fails sample-size and representativeness checks'],
          ['Post Hoc Fallacy', 'Event B followed Event A -> A caused B', 'Ignores confounding variables and coincidence'],
          ['Straw Man', 'Exaggerates rival view to make it easy to attack', 'Evades the opponent actual qualified proposal'],
        ],
        retrieval: [
          'Why does a five-year municipal audit outweigh three vivid customer testimonials when evaluating argument strength?',
          'What distinguishes a straw man fallacy from an ad hominem attack?',
        ],
        transfer: 'When two RLA authors debate a policy, verify which author addresses counterarguments with cited data rather than personal anecdotes.',
        check: {
          prompt: 'An editorial argues that because two surveyed teenagers disliked a new park curfew, all city residents oppose it. What flaw weakens this reasoning?',
          choices: [
            'Hasty generalization from an unrepresentative micro-sample',
            'Circular definition repeating the statutory curfew ordinance verbatim',
            'Excessive reliance on longitudinal municipal census statistics',
            'Personal character attack targeting the parks commissioner background',
          ],
          answerIndex: 0,
          rationale: 'Drawing a sweeping city-wide conclusion from just two individuals in one age group commits a classic hasty generalization.',
        },
      },
      {
        heading: 'Standard English Conventions: Sentence Boundaries, Agreement, Modifiers, and Punctuation',
        content: 'Drop-down and multiple-choice editing items on GED RLA test workplace clarity and **Standard English conventions**: fixing **comma splices** and **fused run-ons** (join two independent clauses with `, + FANBOYS`, a `;`, or a period—never a bare comma!), **subject-verb agreement** across interrupting prepositional phrases (`The box of spare bolts IS`), **pronoun-antecedent clarity** (`each employee ... his or her / their` vs vague `they`), **parallel structure** in lists/comparisons, **dangling/misplaced modifiers** (the noun immediately after an introductory participial phrase MUST perform that action!), and **possessive vs contraction apostrophes** (`its` vs `it\'s`, `whose` vs `who\'s`).',
        keyTerms: ['Comma Splice & Semicolon Repair', 'Subject-Verb Agreement Across Prepositions', 'Dangling Modifier Attachment Rule', 'Parallel Grammatical Structure'],
        examples: [
          'Correcting dangling modifier: "Walking into the lab, *the technician* noticed the cracked beaker" (not "*the cracked beaker* caught the eye").',
          'Joining two independent clauses cleanly: "The shipment arrived on Tuesday; however, three pallets required cold storage."',
        ],
        nonExamples: [
          'Comma splice: "The budget was approved on Friday, implementation begins Monday" (two independent clauses separated only by a comma).',
          'Matching verb number to the object of a preposition: "A schedule of safety inspections *were* posted" (singular subject *schedule* requires *was*).',
        ],
        misconception: 'Placing a comma before `however` instead of a semicolon when `however` links two complete independent clauses.',
        dataRows: [
          ['Indep + `;` + Indep', 'Semicolon (or `, + FANBOYS`)', 'Fixes comma splices; use `; however,` for conjunctive adverbs'],
          ['Intro Phrase + `, Subject`', 'Subject right after comma does the action', 'Eliminates dangling modifiers instantly'],
          ['`Subject + [Prep Phrase] + Verb`', 'Cross out `of/in/along with ...` first', 'Matches singular/plural verb strictly to the true subject'],
          ['Parallel Series `A, B, and C`', 'All gerunds, all infinitives, or all nouns', 'Repairs mismatched list and `not only ... but also` syntax'],
        ],
        retrieval: [
          'What three punctuation patterns legally join two complete independent clauses in Standard English?',
          'How do you check whether an introductory `-ing` modifier phrase is dangling?',
        ],
        transfer: 'Mentally cross out prepositional phrases (`of...`, `between...`, `along with...`) before choosing singular vs plural verbs.',
        check: {
          prompt: 'Which revision eliminates the comma splice in: "Training concludes at noon, technicians will calibrate the sensors afterward"?',
          choices: [
            'Training concludes at noon; technicians will calibrate the sensors afterward.',
            'Training concludes at noon, however technicians will calibrate the sensors afterward.',
            'Training concludes at noon technicians, will calibrate the sensors afterward.',
            'Training concluding at noon, and technicians calibrating the sensors afterward.',
          ],
          answerIndex: 0,
          rationale: 'A semicolon cleanly links two closely related independent clauses, whereas `, however` without a semicolon preserves the comma splice and Option D creates a fragment.',
        },
      },
      {
        heading: 'GED Extended Response (45 Minutes): Weighing Two Passages & Crafting Source-Based Essays',
        content: 'Unlike open-opinion essays, the **45-minute GED RLA Extended Response** presents two opposing arguments on a civic or workplace issue and asks you to determine **which position is better supported by evidence**—NOT which side you personally agree with! High-scoring responses (scored `0–2` across **Trait 1: Creation of Arguments & Use of Evidence**, **Trait 2: Development of Ideas & Organizational Structure**, and **Trait 3: Clarity & Command of Standard English Conventions**) open with an objective **comparative thesis**, analyze specific empirical strengths of the stronger passage, expose logical gaps/fallacies in the weaker passage, and use clear paragraph transitions without copying long strings verbatim.',
        keyTerms: ['Evidence-Superiority Thesis (Not Personal Opinion)', 'GED 3 Scoring Traits (Argument, Organization, Conventions)', 'Paraphrased & Quoted Textual Warrant', 'Counterclaim & Fallacy Rebuttal'],
        examples: [
          'Strong comparative thesis: "While both authors address municipal recycling, Passage B builds the better-supported case by citing five-year tonnage audits, whereas Passage A relies on unverified anecdotes."',
          'Dedicating Body Paragraph 2 to explaining *why* the weaker author hasty generalization fails strengthens Trait 1 evaluation.',
        ],
        nonExamples: [
          'Writing "I personally agree with Passage A because my neighborhood loves plastic bags" while ignoring both passages evidence.',
          'Summarizing Passage A and Passage B neutrally without ever declaring and defending which argument is better supported.',
        ],
        misconception: 'Writing a personal-experience opinion essay instead of an objective audit proving which of the two provided passages has stronger evidence.',
        dataRows: [
          ['Trait 1 (0–2 pts)', 'Argument & Evidence Analysis', 'Clear thesis naming stronger passage + specific cited strengths & rival flaws'],
          ['Trait 2 (0–2 pts)', 'Development & Organization', 'Logical 4–5 paragraph progression, focused topic sentences, smooth transitions'],
          ['Trait 3 (0–2 pts)', 'Standard English Conventions', 'Varied sentence boundaries, accurate agreement, precise formal diction'],
          ['45-Min Pacing', '10m Read/Plan -> 28m Draft -> 7m Proofread', 'Leaves dedicated minutes to fix comma splices and vague pronouns'],
        ],
        retrieval: [
          'What is the critical difference between a personal-opinion thesis and a GED Extended Response thesis?',
          'How should you allocate your 45 minutes across planning, drafting, and proofreading on the GED Extended Response?',
        ],
        transfer: 'Use the 4-paragraph blueprint: (1) Comparative Thesis, (2) Stronger Passage Empirical Support, (3) Weaker Passage Evidentiary Flaws, (4) Synthesizing Conclusion.',
        check: {
          prompt: 'On the 45-minute GED RLA Extended Response comparing two opposing articles, what task earns full credit under Trait 1?',
          choices: [
            'Proving which author presents stronger evidence',
            'Narrating a personal childhood story explaining your own political preference',
            'Summarizing both articles neutrally without judging either author reasoning',
            'Copying three full paragraphs word-for-word from both source texts',
          ],
          answerIndex: 0,
          rationale: 'GED Extended Response Trait 1 evaluates how effectively you judge evidentiary strength and logical flaws across the two source texts rather than sharing personal anecdotes.',
        },
      },
    ],
  },
  {
    summary: 'Conquer GED Mathematical Reasoning across both the initial no-calculator items and the TI-30XS calculator/formula-sheet section (45% quantitative arithmetic/statistics, 55% algebra/functions/geometry).',
    objective: 'Solve multi-step ratio, percent, statistical, probability, linear, quadratic, function, and 2D/3D geometric problems accurately.',
    sections: [
      {
        heading: 'Fractions, Ratios, Proportions, Percents, Unit Rates, and Scientific Notation',
        content: 'The first 5–7 items on GED Math are **no-calculator** questions testing number sense: ordering fractions/decimals/negatives, absolute value distance (`|a - b|`), integer exponent laws (`x^a * x^b = x^(a+b)`, `x^a / x^b = x^(a-b)`, `x^0 = 1`), square/cube roots, and **scientific notation** (`c * 10^n` where `1 <= |c| < 10`). Across the full exam, **unit rates**, **proportions** (`a/b = c/d -> ad = bc`), **percent change** (`(New - Old) / Old * 100%`), successive markups/discounts (`Price * (1 - d) * (1 + tax)`), and **simple interest** (`I = P * r * t`, total `A = P + I`) drive real-world consumer and workplace problems.',
        keyTerms: ['No-Calculator Number Sense & Exponents', 'Percent Change `(New - Old) / Old`', 'Successive Discount & Tax Multipliers', 'Simple Interest `I = Prt` & Scientific Notation'],
        examples: [
          'A $200 coat discounted 20% (`$160`) plus 8% sales tax costs `$160 * 1.08 = $172.80` (never subtract 20% + 8% = 12%!).',
          'Dividing `(8.4 * 10^7) / (2.1 * 10^3)` yields `4.0 * 10^(7 - 3) = 4.0 * 10^4 = 40,000`.',
        ],
        nonExamples: [
          'Dividing `(New - Old)` by `New` instead of the original baseline `Old` when calculating percent increase or decrease.',
          'Writing `42 * 10^5` as final scientific notation instead of normalizing the coefficient into `[1, 10)` as `4.2 * 10^6`.',
        ],
        misconception: 'Thinking a 25% markup followed by a 25% discount returns to the original price (`1.25 * 0.75 = 0.9375`, a net 6.25% decrease!).',
        dataRows: [
          ['Percent Change', '`(New - Original) / Original * 100%`', 'Always divide by the starting baseline value'],
          ['Simple Interest', '`I = P * r * t` (`r` as decimal, `t` in years)', 'Convert months to `m / 12` years before multiplying!'],
          ['Exponent Rules', '`a^m * a^n = a^(m+n)`; `(a^m)^n = a^(mn)`', 'Negative exponent `a^(-n) = 1 / a^n` flips reciprocal, not sign'],
          ['Scientific Notation', '`c * 10^n` with `1 <= |c| < 10`', 'Shifting decimal left 1 place increases exponent `n` by `+1`'],
        ],
        retrieval: [
          'Why must 9 months be entered as `0.75` rather than `9` inside the GED simple interest formula `I = Prt`?',
          'What net multiplier results from a 20% markdown followed by a 10% clearance coupon?',
        ],
        transfer: 'Convert every percent increase/decrease into a single decimal multiplier (`1 + r` or `1 - r`) to chain multi-step price changes error-free.',
        check: {
          prompt: 'A warehouse pallet increases from 80 cartons to 100 cartons. What is the percent increase?',
          choices: [
            '25%',
            '20% calculated by dividing the 20-carton gain by 100',
            '80% calculated from the ratio of initial to final count',
            '125% calculated by dividing the new total directly by 80',
          ],
          answerIndex: 0,
          rationale: 'Percent increase divides the change (`100 - 80 = 20`) by the original baseline (`80`), giving `20 / 80 = 0.25 = 25%` (`125%` is the new total relative to old, not the increase).',
        },
      },
      {
        heading: 'Descriptive Statistics, Weighted Averages, Counting, and Compound Probability',
        content: 'GED statistics and probability items frequently give you the **target mean** and ask you to solve backward for a **missing data value** (`Sum = Mean * Count`). Know all four summary measures: **mean** (arithmetic average), **median** (middle value AFTER sorting ascending; average of two middle numbers if `n` is even!), **mode** (most frequent), and **range** (`Max - Min`). In counting and probability: apply the **Fundamental Counting Principle** (`n1 * n2 * ...`), permutations (`order matters: n! / (n-r)!`), combinations (`order does not matter: n! / (r!(n-r)!)`), and **independent vs dependent (without replacement)** compound probability (`P(A and B) = P(A) * P(B|A)`).',
        keyTerms: ['Missing-Score Mean Formula (`Sum = Mean * n`)', 'Sorted Median & Outlier Resistance', 'Permutations (Ordered) vs Combinations (Unordered)', 'Dependent Probability Without Replacement'],
        examples: [
          'To average `85` across 4 quizzes after scoring `78, 82, and 88` (`sum = 248`), you need `4 * 85 - 248 = 340 - 248 = 92` on Quiz 4.',
          'Drawing 2 defective bulbs in a row **without replacement** from 3 defective out of 10 total gives `(3/10) * (2/9) = 6/90 = 1/15`.',
        ],
        nonExamples: [
          'Picking the middle number of an unsorted list `[14, 3, 29, 8, 11]` (`29`) without sorting first (`[3, 8, 11, 14, 29]` -> median `11`)!',
          'Using `(3/10) * (3/10)` when items are drawn **without replacement**, forgetting to reduce both numerator and denominator on Draw 2.',
        ],
        misconception: 'Confusing permutations (assigning Gold/Silver/Bronze medals—order matters!) with combinations (choosing a 3-person committee—order does not matter!).',
        dataRows: [
          ['Target Mean Solve', '`Missing Value = (Target Mean * n) - Known Sum`', 'Fastest 2-step method for GED missing-score problems'],
          ['Median vs Mean', 'Median resists extreme outliers; Mean shifts toward skew', 'Preferred for skewed home-price or wage distributions'],
          ['Combination `nCr`', '`n! / (r!(n - r)!)`', 'Committees, pizza toppings, handshakes (order irrelevant)'],
          ['Without Replacement', 'Update remaining pool `n - 1` on second draw', '`P(A and B) = P(A) * P(B given A)`'],
        ],
        retrieval: [
          'Why is the median more representative than the mean when one CEO salary sits alongside nine entry-level wages?',
          'How does the denominator change on the second draw of a without-replacement probability question?',
        ],
        transfer: 'Sort any raw number list from least to greatest as your very first scratchpad step whenever median, range, or quartiles appear.',
        check: {
          prompt: 'A bag holds 4 red and 6 blue marbles. If two are drawn without replacement, what is the probability both are red?',
          choices: [
            '2/15',
            '4/25 computed by keeping the denominator at 10 on both draws',
            '8/10 computed by adding the two individual draw fractions together',
            '1/5 computed by dividing the 2 chosen marbles into 10 total',
          ],
          answerIndex: 0,
          rationale: 'First draw `P(R1) = 4/10`; without replacement, 3 red remain among 9 total marbles (`P(R2|R1) = 3/9`), so `(4/10) * (3/9) = 12/90 = 2/15`.',
        },
      },
      {
        heading: 'Algebraic Expressions, Linear Equations, Multi-Step Inequalities, and Systems',
        content: 'Algebraic reasoning anchors over half of GED Math: translating word problems into expressions (`"5 less than triple a number" = 3x - 5`), distributing negatives (`-(2x - 7) = -2x + 7`), solving multi-step linear equations, and solving **linear inequalities**—where **multiplying or dividing both sides by a NEGATIVE number flips the inequality sign** (`-3x > 12 -> x < -4`)! Two-variable **linear systems** (`ax + by = c`, `dx + ey = f`) model break-even points, ticket mixes, and rate mixtures via **substitution** or **elimination**.',
        keyTerms: ['Word-to-Algebra Translation (`"less than"` Order)', 'Distributing Negatives & Combining Like Terms', 'Inequality Sign-Flip Rule on Negative Divide/Multiply', 'Linear Systems via Substitution & Elimination'],
        examples: [
          'Solving `4 - 2(x - 3) >= 16`: `4 - 2x + 6 >= 16 -> -2x >= 6 -> divide by -2 (FLIP!) -> x <= -3`.',
          'Adult tickets ($12) + student tickets ($7) = 50 sold for $475: `a + s = 50` and `12a + 7(50 - a) = 475 -> 5a = 125 -> a = 25`.',
        ],
        nonExamples: [
          'Translating "8 less than twice `n`" backward as `8 - 2n` instead of `2n - 8`.',
          'Flipping an inequality sign when *adding* or *subtracting* a negative number, or forgetting to flip when *dividing* by `-4`!',
        ],
        misconception: 'Distributing `-3(x - 5)` as `-3x - 15` instead of `-3x + 15`—sign errors on the second term inside parentheses are the #1 GED algebra miss.',
        dataRows: [
          ['"A less than B"', 'Writes as `B - A` (NOT `A - B`)', '"A is less than B" with verb *is* writes `A < B`'],
          ['Inequality Flip', 'Flip `<, >, <=, >=` ONLY on `*` or `/` by negative', 'Open circle for `<, >`; closed solid dot for `<=, >=`'],
          ['System: 1 Solution', 'Different slopes (`m1 != m2`)', 'Lines intersect at exact ordered pair `(x, y)`'],
          ['No vs Infinite Solutions', 'Same slope + diff `b` = None; same line = Infinite', 'Check slope/intercept ratio before grinding elimination'],
        ],
        retrieval: [
          'Under what exact algebraic operation must you reverse the direction of an inequality symbol?',
          'How does the phrase "6 less than `4x`" differ algebraically from "`6` is less than `4x`"?',
        ],
        transfer: 'Plug your solved `(x, y)` pair back into BOTH original system equations for a 5-second arithmetic verification.',
        check: {
          prompt: 'Solve the linear inequality `-4x + 9 <= 25` for `x`.',
          choices: [
            'x >= -4',
            'x <= -4 without reversing the inequality direction',
            'x >= -8.5 after adding 9 instead of subtracting 9',
            'x <= 4 after dropping the negative sign on -4x',
          ],
          answerIndex: 0,
          rationale: 'Subtracting `9` gives `-4x <= 16`; dividing both sides by `-4` reverses `<=` to `>=`, yielding `x >= -4`.',
        },
      },
      {
        heading: 'Slope, Coordinate Linear Modeling, Function Evaluation, and Quadratic Equations',
        content: 'On the GED formula sheet, **slope** `m = (y2 - y1) / (x2 - x1)` represents the **unit rate of change** (`rise / run`), while **slope-intercept form** `y = mx + b` pairs `m` (rate per unit) with `b` (starting initial value at `x = 0`), and **point-slope form** is `y - y1 = m(x - x1)`. Parallel lines share equal slopes (`m1 = m2`); **perpendicular lines** have **negative reciprocal slopes** (`m1 * m2 = -1`, e.g., `2/3` and `-3/2`). A relation is a **function** iff every input `x` maps to **exactly one** output `y` (Vertical Line Test). Solve **quadratics** (`ax^2 + bx + c = 0`) by factoring (`(x - r1)(x - r2) = 0`) or the **quadratic formula** `x = (-b +/- sqrt(b^2 - 4ac)) / (2a)`.',
        keyTerms: ['Slope `m = (y2 - y1)/(x2 - x1)` as Unit Rate', 'Parallel (`m1 = m2`) vs Perpendicular (`-1/m`)', 'Function Uniqueness (`1 Output per Input x`)', 'Factoring & Quadratic Formula (`b^2 - 4ac`)'],
        examples: [
          'A plumber charging a $65 dispatch fee plus $45 per hour follows `C(h) = 45h + 65` (`slope = 45`, `y-intercept = 65`).',
          'For `f(x) = 2x^2 - 3x + 1`, evaluating `f(-2)` gives `2(-2)^2 - 3(-2) + 1 = 2(4) + 6 + 1 = 15`.',
        ],
        nonExamples: [
          'Putting `(x2 - x1)` in the numerator over `(y2 - y1)` when calculating slope!',
          'Calling `{(2, 5), (3, 7), (2, 9)}` a function when input `x = 2` maps to two different outputs (`5` and `9`).',
        ],
        misconception: 'Squaring `-2` without parentheses on a calculator (`-2^2 = -4` instead of `(-2)^2 = +4`) when evaluating quadratic functions or `b^2 - 4ac`!',
        dataRows: [
          ['Slope-Intercept `y = mx + b`', '`m` = rate per unit; `b` = value when `x = 0`', 'Horizontal line `y = k` has `m = 0`; vertical `x = k` is undefined'],
          ['Perpendicular Slope', '`m_perp = -1 / m` (flip fraction AND sign)', 'Perpendicular to `y = -4x + 1` has slope `+1/4`'],
          ['Function Check', 'No repeated `x` with different `y` values', 'Repeated `y` outputs (`(1,4), (2,4)`) ARE valid functions!'],
          ['Quadratic Roots', '`x^2 - 5x + 6 = 0 -> (x - 2)(x - 3) = 0`', 'Set factors to zero -> flip signs (`x = 2` or `x = 3`)'],
        ],
        retrieval: [
          'What is the slope of any line perpendicular to `y = (3/5)x - 7`?',
          'Why can two different inputs share the same output in a valid function, whereas one input cannot have two outputs?',
        ],
        transfer: 'Always wrap negative `b` and negative `x` values inside parentheses `(-b)^2` before squaring!',
        check: {
          prompt: 'Line L has equation `y = -(2/5)x + 8`. What is the slope of a line perpendicular to Line L?',
          choices: [
            '5/2',
            '-5/2 after inverting the fraction without flipping the sign',
            '2/5 after flipping the sign without inverting the fraction',
            '-2/5 matching a parallel line rather than perpendicular',
          ],
          answerIndex: 0,
          rationale: 'Perpendicular lines have negative reciprocal slopes (`m1 * m2 = -1`), so flipping `-(2/5)` and reversing its negative sign gives `+5/2`.',
        },
      },
      {
        heading: 'Geometry: Perimeter, Composite Area, 3D Surface Area & Volume, and Pythagorean Theorem',
        content: 'GED provides an on-screen **Formula Sheet** for polygons, circles (`C = 2*pi*r = pi*d`, `A = pi*r^2`), **right prisms & cylinders** (`V = B*h`, cylinder `V = pi*r^2*h`, `SA = 2*pi*r*h + 2*pi*r^2`), **pyramids & cones** (`V = (1/3)*B*h`, cone `V = (1/3)*pi*r^2*h`), **spheres** (`V = (4/3)*pi*r^3`, `SA = 4*pi*r^2`), and the **Pythagorean theorem** (`a^2 + b^2 = c^2`, where `c` is ALWAYS the hypotenuse opposite the `90 deg` angle; memorize triples `3-4-5`, `5-12-13`, `8-15-17`!). Watch for **diameter vs radius** traps (`r = d / 2`!) and **unit conversions** (e.g., inches to feet before computing cubic feet).',
        keyTerms: ['Diameter-to-Radius Halving (`r = d/2`)', 'Prism/Cylinder `V = Bh` vs Cone/Pyramid `(1/3)Bh`', 'Sphere Volume `(4/3)*pi*r^3`', 'Pythagorean Triples (`3-4-5`, `5-12-13`, `8-15-17`)'],
        examples: [
          'A cylindrical tank with **diameter** `10 ft` (`r = 5 ft`!) and height `12 ft` holds `V = pi * 5^2 * 12 = 300*pi ~= 942.48 ft^3`.',
          'A ladder whose base sits `9 ft` from a wall reaching `12 ft` high has length `c = sqrt(9^2 + 12^2) = sqrt(81 + 144) = sqrt(225) = 15 ft` (`3-4-5` scaled `x3`).',
        ],
        nonExamples: [
          'Plugging diameter `d = 10` directly into `pi * r^2 * h`, overstating cylinder or cone volume by a factor of `4x`!',
          'Solving for a missing *leg* by adding `c^2 + a^2` instead of subtracting `b = sqrt(c^2 - a^2)`.',
        ],
        misconception: 'Confusing circumference (`2*pi*r`, linear fencing around a circular garden) with area (`pi*r^2`, square feet of mulch covering the garden).',
        dataRows: [
          ['Circle (`r = d/2`)', '`C = 2*pi*r`; `A = pi*r^2`', 'Halve any given diameter immediately before squaring!'],
          ['Cylinder vs Cone', 'Cyl `V = pi*r^2*h`; Cone `V = (1/3)*pi*r^2*h`', 'A cone holds exactly `1/3` of a matching cylinder'],
          ['Rectangular Prism', '`V = l*w*h`; `SA = 2lw + 2lh + 2wh`', 'Open-top box omits one `lw` lid from surface area'],
          ['Right Triangle', '`a^2 + b^2 = c^2` (`c` = longest hypotenuse)', 'Missing leg `a = sqrt(c^2 - b^2)`'],
        ],
        retrieval: [
          'By what factor does volume overestimate if you accidentally substitute diameter `d` instead of radius `r` into `V = pi*r^2*h`?',
          'How are the volumes of a cylinder and a cone with identical radius and height related?',
        ],
        transfer: 'Underline the word **diameter** on every GED geometry problem and write `r = ...` right first before touching the calculator.',
        check: {
          prompt: 'A right triangle has hypotenuse `13 cm` and one leg `5 cm`. What is the length of the other leg?',
          choices: [
            '12 cm',
            '13.9 cm computed by adding 169 and 25 under the radical',
            '8 cm computed by subtracting 5 directly from 13 without squaring',
            '18 cm computed by summing the two given side lengths',
          ],
          answerIndex: 0,
          rationale: 'Using `a^2 + b^2 = c^2` (`5^2 + b^2 = 13^2`), `b^2 = 169 - 25 = 144`, so `b = sqrt(144) = 12 cm` (a `5-12-13` Pythagorean triple).',
        },
      },
    ],
  },
  {
    summary: 'Excel on GED Science across Life Science (40%), Physical Science (40%), and Earth & Space Science (20%), integrating experimental design, variables, genetics, energetics, and equations.',
    objective: 'Interpret scientific experiments, models, and quantitative equations across biology, chemistry, physics, and Earth/space systems.',
    sections: [
      {
        heading: 'Cellular Biology, Photosynthesis vs Cellular Respiration, and Human Homeostasis',
        content: 'Life science starts at the cell: **prokaryotes** (bacteria) lack a membrane-bound nucleus, whereas **eukaryotes** house DNA in a nucleus alongside specialized organelles—**mitochondria** (aerobic ATP synthesis), **chloroplasts** (photosynthesis in plants/algae), **ribosomes** (protein translation), and the selectively permeable **cell membrane** (osmosis/diffusion). **Photosynthesis** (`6CO2 + 6H2O + light -> C6H12O6 + 6O2`) and **aerobic cellular respiration** (`C6H12O6 + 6O2 -> 6CO2 + 6H2O + ATP`) form complementary matter-and-energy cycles! At the organism scale, organ systems coordinate **homeostasis** predominantly through **negative feedback loops** (e.g., insulin/glucagon regulating blood glucose, sweating/shivering regulating core temperature).',
        keyTerms: ['Complementary Photosynthesis & Respiration Equations', 'Mitochondria (ATP) vs Chloroplasts vs Ribosomes', 'Osmosis Across Semi-Permeable Membranes', 'Negative Feedback Homeostasis (Insulin/Glucagon)'],
        examples: [
          'When blood glucose rises after a meal, pancreatic beta cells secrete **insulin**, prompting liver/muscle cells to absorb glucose and restore baseline.',
          'Placing a red blood cell into a hypertonic salt solution draws water *out* by osmosis, causing the cell to shrivel.',
        ],
        nonExamples: [
          'Claiming plant cells have chloroplasts *instead of* mitochondria—plants have BOTH chloroplasts (to make glucose) and mitochondria (to burn glucose into ATP)!',
          'Calling blood clotting or childbirth contractions negative feedback—amplifying a stimulus until completion is *positive* feedback.',
        ],
        misconception: 'Thinking plants only photosynthesize and never respire—plant cells perform cellular respiration 24 hours a day to power cellular work.',
        dataRows: [
          ['Photosynthesis', '`6CO2 + 6H2O + Light -> C6H12O6 + 6O2`', 'Stores solar energy into chemical glucose bonds (chloroplast)'],
          ['Aerobic Respiration', '`C6H12O6 + 6O2 -> 6CO2 + 6H2O + ATP`', 'Releases chemical energy as usable ATP (mitochondria)'],
          ['Negative Feedback', 'Response counteracts stimulus back to setpoint', 'Thermoregulation, blood glucose, blood CO2/pH'],
          ['Circulatory + Respiratory', 'Alveoli diffuse `O2` into capillaries and `CO2` out', 'Delivers oxygen for mitochondrial cellular respiration'],
        ],
        retrieval: [
          'How do the reactants of aerobic cellular respiration relate to the products of photosynthesis?',
          'Why does a negative feedback loop stabilize homeostasis whereas a positive feedback loop accelerates change?',
        ],
        transfer: 'Trace any GED human-body scenario by pairing the sensing organ, signaling hormone/nerve, and counteracting effector response.',
        check: {
          prompt: 'Which cellular organelle converts chemical energy stored in glucose and oxygen into usable ATP in both plant and animal cells?',
          choices: [
            'Mitochondrion',
            'Chloroplast capturing solar photons strictly inside leaf tissue',
            'Golgi apparatus packaging secretory vesicles for exocytosis',
            'Cellulose cell wall providing rigid exterior osmotic support',
          ],
          answerIndex: 0,
          rationale: 'Mitochondria carry out aerobic cellular respiration in both plant and animal eukaryotic cells, oxidizing glucose with `O2` to generate `ATP`.',
        },
      },
      {
        heading: 'Genetics, DNA->RNA->Protein, Punnett Squares, Natural Selection, and Ecology',
        content: 'Genetic information flows `DNA -> (transcription) -> mRNA -> (translation at ribosome) -> Protein`, with complementary base pairing (`A-T` and `C-G` in DNA; `A-U` in RNA). **Mitosis** yields `2` genetically identical diploid (`2n`) somatic cells for growth/repair; **meiosis** yields `4` genetically unique haploid (`n`) gametes via crossing-over. On **Mendelian Punnett squares**, distinguish **genotype** (`AA, Aa, aa`) from **phenotype** (`Aa x Aa` -> `1:2:1` genotype, `75%` dominant / `25%` recessive phenotype). In **natural selection**, heritable traits conferring higher survival/reproduction increase in *population allele frequency* over generations (individuals do NOT evolve their own DNA on demand!). In **ecosystems**, roughly **10% of energy** transfers up each trophic level (`Producers -> Primary -> Secondary -> Tertiary consumers`), losing ~90% as metabolic heat.',
        keyTerms: ['Mitosis (`2` Diploid) vs Meiosis (`4` Haploid)', 'Heterozygous Cross `Aa x Aa` (`75% : 25%`)', 'Natural Selection on Heritable Variation', '10% Trophic Energy Rule & Carrying Capacity'],
        examples: [
          'Crossing heterozygous `Bb x bb` produces `50% Bb` (dominant phenotype) and `50% bb` (recessive phenotype).',
          'If producers capture `10,000 kJ` of solar energy, primary consumers receive `~1,000 kJ`, secondary `~100 kJ`, and tertiary apex predators `~10 kJ`.',
        ],
        nonExamples: [
          'Lamarckian trap: saying individual bacteria "chose to mutate" after touching an antibiotic—pre-existing resistant mutants survived and reproduced!',
          'Drawing food-web arrows from predator to prey—arrows point in the direction of **energy flow** (`eaten -> eater`)!',
        ],
        misconception: 'Thinking dominant alleles are always the most common in a population—dominance describes masking in `Aa` heterozygotes, not population frequency!',
        dataRows: [
          ['`Aa x Aa` Monohybrid', '`25% AA`, `50% Aa`, `25% aa`', '`3:1` (`75%` dominant : `25%` recessive) phenotype'],
          ['`Aa x aa` Testcross', '`50% Aa`, `50% aa`', '`1:1` (`50%` dominant : `50%` recessive) phenotype'],
          ['Mitosis vs Meiosis', 'Mitosis = `2` identical `2n`; Meiosis = `4` unique `n`', 'Meiosis generates gamete genetic diversity'],
          ['10% Energy Pyramid', 'Multiply by `0.10` per trophic step upward', '90% dissipated as cellular respiration heat'],
        ],
        retrieval: [
          'What offspring genotype and phenotype percentages result from crossing two heterozygous `Tt x Tt` pea plants?',
          'If grass stores `50,000 kcal`, approximately how much energy reaches secondary consumers (snakes eating mice)?',
        ],
        transfer: 'Always draw a quick 2x2 Punnett grid on scratch paper before answering any GED inheritance probability question.',
        check: {
          prompt: 'In an ecosystem where primary producers store `20,000 kJ` of energy, roughly how much energy reaches secondary consumers under the 10% rule?',
          choices: [
            '200 kJ',
            '2,000 kJ available one step lower at primary herbivores',
            '20 kJ remaining one step higher at tertiary apex predators',
            '18,000 kJ lost as metabolic heat at the first transfer',
          ],
          answerIndex: 0,
          rationale: 'Applying the 10% trophic transfer rule twice (`20,000 kJ` producers -> `2,000 kJ` primary consumers -> `200 kJ` secondary consumers) yields `200 kJ`.',
        },
      },
      {
        heading: 'Physical Science: Kinematics, Newton Laws, Work, Energy, Waves, and Circuits',
        content: 'GED Physics blends conceptual reasoning with plug-in formulas: **average speed/velocity** (`v = d / t`), **acceleration** (`a = (vf - vi) / t`), **Newton Second Law** (`F_net = m * a`), **Newton Third Law** (equal and opposite action-reaction forces on *two different objects*), **momentum** (`p = m * v`, conserved in collisions), **mechanical work** (`W = F * d` in joules—zero distance moved = ZERO work!), **kinetic energy** (`KE = 0.5 * m * v^2`—doubling speed **quadruples** `KE`!), and **gravitational potential energy** (`PE = m * g * h`, total mechanical `KE + PE` conserved without friction). Know **wave speed** (`v = f * lambda`; inverse frequency-wavelength at constant speed; electromagnetic spectrum gamma -> radio) and **Ohm Law** (`V = I * R`).',
        keyTerms: ['Newton Laws (`F = ma` & Equal-Opposite Pairs)', 'Work `W = Fd` & Energy Conservation', 'Quadratic Kinetic Energy (`KE = 0.5mv^2`)', 'Wave Relation `v = f * lambda` & Ohm Law'],
        examples: [
          'Net force `30 N` acting on a `6 kg` cart produces acceleration `a = F / m = 30 / 6 = 5 m/s^2`.',
          'Doubling a car speed from `15 m/s` to `30 m/s` multiplies its kinetic energy—and braking distance—by `2^2 = 4` times!',
        ],
        nonExamples: [
          'Saying a weightlifter holding a `1000 N` barbell motionless overhead for 10 seconds does mechanical work (`d = 0 -> W = 1000 * 0 = 0 J`).',
          'Claiming a heavy truck exerts a larger collision force on a compact car than the car exerts on the truck—Newton 3rd Law forces are **strictly equal** (the lighter car accelerates more via `a = F/m`)!',
        ],
        misconception: 'Thinking heavier objects exert larger forces during collisions—impact forces are identical (`F_AB = -F_BA`), while smaller mass suffers greater acceleration.',
        dataRows: [
          ['Newton 2nd & Momentum', '`F_net = m * a`; `p = m * v`', 'Net force = `0` means constant velocity (at rest OR steady motion)'],
          ['Work & Power', '`W = F * d` (Joules); `P = W / t` (Watts)', 'Force must act along displacement `d > 0`'],
          ['KE vs PE', '`KE = 0.5*m*v^2`; `PE = m*g*h`', 'At bottom of frictionless ramp, `PE_top` converts fully to `KE_bottom`'],
          ['Waves', '`v = f * lambda`', 'Higher frequency = shorter wavelength & higher photon energy'],
        ],
        retrieval: [
          'If velocity triples while mass stays constant, by what factor does kinetic energy `0.5 * m * v^2` increase?',
          'Why is net force equal to `0 N` on a skydiver falling at steady terminal velocity of `55 m/s`?',
        ],
        transfer: 'Spot "constant velocity" in any GED physics stem and immediately set `acceleration = 0` and `F_net = 0` (`driving force = friction/drag`).',
        check: {
          prompt: 'A `4 kg` cart accelerates across a lab track at `3 m/s^2`. What net force acts on the cart, and how does doubling its speed affect kinetic energy?',
          choices: [
            '12 N net force; kinetic energy quadruples',
            '1.33 N net force; kinetic energy doubles linearly',
            '7 N net force; kinetic energy stays unchanged',
            '12 N net force; kinetic energy halves',
          ],
          answerIndex: 0,
          rationale: 'By `F = m * a`, net force is `4 kg * 3 m/s^2 = 12 N`, and because `KE = 0.5 * m * v^2` scales with `v^2`, doubling velocity multiplies `KE` by `2^2 = 4`.',
        },
      },
      {
        heading: 'Chemistry: Atomic Structure, Bonding, Conservation of Mass, Reactions, and pH',
        content: 'An element identity is fixed strictly by its **atomic number** (= **protons**); **isotopes** of an element have identical protons/atomic number but different **neutrons** (`Mass Number = Protons + Neutrons`), while **ions** gain/lose **electrons**. **Ionic bonds** transfer valence electrons from metals to nonmetals (`NaCl`); **covalent bonds** share electron pairs between nonmetals (`H2O`, `CO2`). Under **Conservation of Mass**, balanced chemical equations contain equal atom counts of each element on reactant and product sides (adjust **coefficients**, NEVER subscripts!). Distinguish **exothermic** (releases heat, surroundings warm) from **endothermic** (absorbs heat), **solute** (dissolved) from **solvent** (water), and the logarithmic **pH scale** (`0–14`: `< 7` acidic `[H+]`, `7` neutral, `> 7` basic `[OH-]`).',
        keyTerms: ['Protons (Identity) vs Neutrons (Isotopes) vs Electrons (Ions)', 'Ionic Transfer vs Covalent Sharing', 'Balanced Equation Coefficients (Conservation of Mass)', 'Exothermic/Endothermic & pH Scale (`0–14`)'],
        examples: [
          'Combustion of methane balances as `CH4 + 2O2 -> CO2 + 2H2O` (`1 C, 4 H, 4 O` on both sides).',
          'Carbon-14 (`mass 14, atomic # 6`) contains `6` protons and `14 - 6 = 8` neutrons.',
        ],
        nonExamples: [
          'Balancing `H2 + O2 -> H2O` by changing water subscript to `H2O2` (hydrogen peroxide, a totally different molecule!) instead of `2H2 + O2 -> 2H2O`.',
          'Thinking phase changes (melting ice, boiling water, dissolving salt) are chemical reactions—they are **physical changes** that preserve molecular identity!',
        ],
        misconception: 'Assuming mass disappears when wood burns or baking soda fizzes in an open beaker—escaping `CO2` and `H2O` gas carried the missing grams into the air!',
        dataRows: [
          ['Subatomic Particles', 'Protons (`+1`, identity), Neutrons (`0`, mass), Electrons (`-1`, charge)', 'Neutral atom has `Electrons = Protons`'],
          ['Ionic vs Covalent', 'Metal + Nonmetal (transfer) vs Nonmetal + Nonmetal (share)', 'Valence electrons in outer shell drive reactivity'],
          ['Reaction Rates', 'Higher temp, concentration, surface area, or catalyst', 'Catalysts/enzymes lower activation energy without being consumed'],
          ['pH Scale (`0–14`)', '`pH < 7` Acid; `pH 7` Neutral; `pH > 7` Base', 'Each 1-unit pH drop = `10x` higher `[H+]` acidity'],
        ],
        retrieval: [
          'How many protons and neutrons are inside a neutral atom of Chlorine-37 (atomic number 17)?',
          'Why does crushing a solid reactant into fine powder speed up a chemical reaction?',
        ],
        transfer: 'Count oxygen and hydrogen atoms LAST when verifying balanced chemical coefficients on GED Science items.',
        check: {
          prompt: 'Which coefficient on `O2` balances the complete combustion equation `C3H8 + _O2 -> 3CO2 + 4H2O`?',
          choices: [
            '5',
            '3 matching only the carbon dioxide coefficient on the right',
            '7 overlooking that each O2 molecule supplies two oxygen atoms',
            '10 doubling the total product oxygen atom count unnecessarily',
          ],
          answerIndex: 0,
          rationale: 'Products contain `(3 * 2) + (4 * 1) = 6 + 4 = 10` oxygen atoms, so `5` molecules of diatomic `O2` (`5 * 2 = 10` oxygen atoms) balance mass.',
        },
      },
      {
        heading: 'Earth & Space Systems, Climate Cycles, and Scientific Experimental Design',
        content: 'Earth and Space Science (~20%) covers **plate tectonics** (divergent mid-ocean ridges creating crust, convergent subduction trenches/volcanoes/mountains, transform fault earthquakes), the **rock cycle** & **water/carbon/nitrogen cycles** (fossil-fuel combustion + deforestation elevating atmospheric greenhouse `CO2`), **weather** (short-term atmospheric state) vs **climate** (30+ year regional patterns), and Earth `23.5 deg` axial tilt driving seasons. Across ALL GED Science passages, **experimental design** is tested relentlessly: **independent variable** (deliberately manipulated by researcher, x-axis), **dependent variable** (measured outcome, y-axis), **constants/controlled variables** (kept identical across all groups), **control group** (untreated baseline for comparison), repeatability via large sample sizes, and **refining/rejecting a hypothesis** when data contradict it.',
        keyTerms: ['Independent (Manipulated) vs Dependent (Measured) Variable', 'Control Group vs Controlled Constants', 'Plate Boundaries & Carbon Greenhouse Cycle', 'Earth 23.5 deg Axial Tilt (Seasons) vs Distance Trap'],
        examples: [
          'Testing 4 fertilizer concentrations (`0, 5, 10, 15 g/L`) on 200 tomato seedlings with identical sunlight/water: fertilizer dose = **independent**, stem height = **dependent**, `0 g/L` = **control group**, sunlight/water = **constants**.',
          'Changing TWO variables at once (both fertilizer dose AND pot sunlight) introduces a **confounding variable** that invalidates causal conclusions!',
        ],
        nonExamples: [
          'Saying summer is warmer because Earth is closer to the Sun in July—Earth is actually farthest in July; Northern Hemisphere summer comes from `23.5 deg` axial tilt toward direct solar rays!',
          'Calling water temperature and soil type "control groups"—factors held equal across every group are **constants**, whereas the unexposed baseline group is the **control group**.',
        ],
        misconception: 'Confusing the **control group** (the baseline group receiving zero treatment/placebo) with **controlled variables / constants** (conditions kept identical across all groups).',
        dataRows: [
          ['Independent Variable', 'Factor intentionally varied by experimenter (x-axis)', 'Change strictly ONE independent variable per valid trial'],
          ['Dependent Variable', 'Outcome measured in response (y-axis)', 'Quantifies whether the hypothesis holds'],
          ['Control Group', 'Baseline group receiving no experimental treatment', 'Isolates the effect of the independent variable'],
          ['Plate Tectonics', 'Divergent (ridge), Convergent (trench/arc), Transform (fault)', 'Driven by mantle convection currents'],
        ],
        retrieval: [
          'In a drug trial comparing 0 mg placebo against 50 mg and 100 mg doses with identical diet, identify the independent variable, dependent variable, control group, and constant.',
          'What astronomical feature causes Earth four seasons rather than orbital distance variations?',
        ],
        transfer: 'Before reading an experimental data table, label the column changed by the scientist `IV` and the measured result column `DV`.',
        check: {
          prompt: 'An agronomist tests three watering schedules across matched plots over ninety days. Which quantity represents the dependent variable?',
          choices: [
            'Total crop mass collected at autumn harvest',
            'Watering schedule assigned to each plot by the researcher',
            'Soil mineral composition held identical across every test plot',
            'Unwatered baseline plot used as the experimental comparison group',
          ],
          answerIndex: 0,
          rationale: 'The dependent variable is the measured outcome responding to the treatment—here, total harvested crop mass (`watering schedule` is independent; `soil` is a constant; `unwatered plot` is the control group).',
        },
      },
    ],
  },
  {
    summary: 'Command GED Social Studies across Civics & Government (50%), U.S. History primary sources (20%), Economics (15%), and Geography & Civic Data Analysis (15%).',
    objective: 'Apply constitutional principles, evaluate historical primary sources, analyze economic markets and policy, and interpret demographic/geographic data.',
    sections: [
      {
        heading: 'U.S. Constitution, Separation of Powers, Checks & Balances, Federalism, and Bill of Rights',
        content: 'Civics and Government makes up **half of GED Social Studies**! Anchor the six constitutional pillars: **popular sovereignty** ("We the People"), **limited government / rule of law**, **separation of powers** across three branches (**Article I Legislative** Congress makes laws/budgets/declares war; **Article II Executive** President enforces laws/commands military/negotiates treaties; **Article III Judicial** Supreme Court interprets laws), **checks and balances** (presidential veto vs `2/3` congressional override; Senate confirmation of judges/treaties; judicial review), and **federalism** dividing **enumerated federal powers** (coin money, interstate commerce, foreign treaties), **reserved state powers** (10th Amendment: public schools, state licenses, intrastate elections), and **concurrent powers** (taxation, courts, roads). Know the **Bill of Rights** (Amendments `1–10`) plus **13th/14th/15th** Reconstruction and **19th/24th/26th** voting amendments.',
        keyTerms: ['Articles I, II & III Branch Powers', 'Checks & Balances (Veto, Override, Senate Confirm, Judicial Review)', 'Federalism: Enumerated vs Reserved (10th) vs Concurrent', 'Bill of Rights (`1–10`) & 14th Due Process / Equal Protection'],
        examples: [
          'When the President vetoes a bill and both the House and Senate re-pass it by a **`2/3` supermajority**, Congress checks the Executive branch.',
          'Both Congress and state legislatures levy income taxes—making taxation a **concurrent** power—whereas only the federal government coins currency.',
        ],
        nonExamples: [
          'Saying the President declares war or ratifies treaties unilaterally—Congress declares war (Article I), and the Senate ratifies treaties by `2/3` vote!',
          'Claiming the 1st Amendment restricts private employers directly—constitutional Bill of Rights protections constrain **government** action.',
        ],
        misconception: 'Thinking the Supreme Court writes new statutes when it strikes down a law—judicial review invalidates unconstitutional statutes without drafting replacement legislation.',
        dataRows: [
          ['Legislative (Art. I)', 'Bicameral Congress (House 435 by pop; Senate 100 = 2/state)', 'Passes bills, taxes/appropriates, declares war, impeaches/tries'],
          ['Executive (Art. II)', 'President, Vice President, Cabinet agencies', 'Enforces laws, Commander-in-Chief, vetoes bills, appoints judges'],
          ['Judicial (Art. III)', 'Supreme Court & federal courts (life tenure)', 'Judicial review of laws and executive actions (`Marbury`)'],
          ['Key Amendments', '1st Speech/Religion, 4th Search, 5th/6th Trial, 10th States, 14th Equal', '13th Abolition, 15th/19th/24th/26th Suffrage'],
        ],
        retrieval: [
          'Which branch nominates federal Supreme Court justices, and which exact chamber confirms them?',
          'Give two examples each of enumerated federal powers, reserved state powers, and concurrent shared powers.',
        ],
        transfer: 'On every GED Civics check-and-balance question, identify **Actor Branch -> Target Branch** (`Senate rejecting a Cabinet nominee = Legislative checking Executive`).',
        check: {
          prompt: 'When the U.S. Senate votes to reject a presidential treaty or federal judicial nominee, which constitutional mechanism operates?',
          choices: [
            'Legislative check on the Executive branch',
            'Judicial review overturning an unconstitutional state statute',
            'Tenth Amendment reservation of intrastate licensing authority',
            'Executive veto blocking a bicameral congressional appropriation',
          ],
          answerIndex: 0,
          rationale: 'Under Article II Advice and Consent, Senate confirmation or rejection of presidential treaties and appointments is a Legislative check on Executive power.',
        },
      },
      {
        heading: 'Elections, Legislative/Judicial Processes, Landmark Supreme Court Cases, and Civic Life',
        content: 'Master how federal policy and constitutional rights operate in practice: a bill passes both chambers in identical form before reaching the President; the **Electoral College** allocates `538` electors (`435` House + `100` Senate + `3` D.C. via 23rd Amendment -> **`270` majority** to win). Know foundational **Supreme Court precedents** frequently contextualized on GED passages: *Marbury v. Madison* (established **judicial review**), *McCulloch v. Maryland* (upheld implied federal powers under the Necessary and Proper Clause + federal supremacy), *Plessy v. Ferguson* ("separate but equal") overturned by *Brown v. Board of Education* (14th Amendment Equal Protection ended school segregation), *Gideon v. Wainwright* (6th Amendment right to counsel), and *Miranda v. Arizona* (5th/6th custodial rights). Distinguish mandatory **civic duties** (obeying laws, paying taxes, jury service) from voluntary **civic responsibilities** (voting, campaigning, petitioning).',
        keyTerms: ['Electoral College (`270` of `538` Majority)', 'Marbury (Judicial Review) & McCulloch (Supremacy)', 'Brown v. Board (14th Equal Protection) & Gideon/Miranda', 'Mandatory Civic Duties vs Voluntary Responsibilities'],
        examples: [
          'A state carries `14` U.S. Representatives plus `2` Senators, giving it `14 + 2 = 16` Electoral College votes.',
          '*Brown v. Board of Education (1954)* ruled that state-segregated public schools are inherently unequal under the **14th Amendment Equal Protection Clause**.',
        ],
        nonExamples: [
          'Confusing jury duty (legally required when summoned) with voting in primaries (vital democratic responsibility, but legally voluntary in the U.S.).',
          'Thinking constitutional amendments are ratified by presidential signature—amendments require `2/3` of Congress (or convention) PLUS **`3/4` (`38` of `50`) of the states**!',
        ],
        misconception: 'Believing the President signs constitutional amendments—the President has zero formal role in Article V amendment ratification (`2/3` proposal + `3/4` states)!',
        dataRows: [
          ['Electoral College', '`House Reps + 2 Senators` per state (`538` total; `270` wins)', 'Candidate can win national popular vote yet lose `270` electoral threshold'],
          ['Article V Amendment', '`2/3` House & Senate proposal -> `3/4` (`38`) state ratification', 'Deliberately supermajoritarian to protect constitutional stability'],
          ['*Marbury* & *McCulloch*', 'Judicial review (1803); Implied powers + Supremacy (1819)', 'Define federal judicial and legislative reach'],
          ['*Brown*, *Gideon*, *Miranda*', '14th Equal Protection; 6th Counsel; 5th Self-Incrimination', 'Incorporated Bill of Rights protections against states via 14th'],
        ],
        retrieval: [
          'How many total electors sit in the Electoral College, and what minimum number wins the presidency?',
          'What two supermajority fractions are required to propose and ratify an amendment to the U.S. Constitution?',
        ],
        transfer: 'Calculate any state Electoral College votes instantly as `U.S. House seats + 2 Senators`.',
        check: {
          prompt: 'Under Article V of the U.S. Constitution, what two thresholds typically propose and ratify a new constitutional amendment?',
          choices: [
            'Two-thirds of both congressional chambers and three-fourths of state legislatures',
            'Simple majority of Congress followed by the President signature in the Oval Office',
            'Unanimous approval of all nine Supreme Court justices and fifty state governors',
            'National popular referendum winning fifty-one percent of registered voters',
          ],
          answerIndex: 0,
          rationale: 'Article V requires a two-thirds supermajority in both the House and Senate (or national convention) to propose an amendment and three-fourths (`38/50`) of the states to ratify it.',
        },
      },
      {
        heading: 'U.S. History Primary Sources, Founding Era, Reconstruction, Industrialization, and Civil Rights',
        content: 'GED Social Studies does NOT reward memorizing obscure dates—instead, it tests **historical sourcing and contextualization**: distinguishing **primary sources** (firsthand speeches, letters, treaties, diaries, photographs, contemporaneous political cartoons created *at the time*) from **secondary sources** (later textbooks/histories analyzing past events), identifying **author point of view / bias** (who wrote it, for what audience, and why?), and separating **fact** (verifiable record) from **opinion/value judgment**. Key historical eras frame source excerpts: Declaration of Independence (natural rights & consent of the governed) -> Articles of Confederation weaknesses -> Constitutional Convention, Civil War & Reconstruction (`13th–15th` Amendments vs Jim Crow), Gilded Age Industrialization/Progressive Era, Great Depression/New Deal, World Wars & Cold War containment, and the Civil Rights Movement.',
        keyTerms: ['Primary vs Secondary Historical Sources', 'Sourcing: Author, Audience, Historical Context & Bias', 'Fact (Verifiable) vs Opinion (Value Judgment)', 'Articles of Confederation -> Constitution & Reconstruction -> Civil Rights'],
        examples: [
          'A 1935 letter written by an Oklahoma Dust Bowl tenant farmer is a **primary source** for Depression migration; a 2022 historian monograph analyzing Dust Bowl migration is a **secondary source**.',
          'Under the weak **Articles of Confederation**, Congress lacked power to levy taxes or regulate interstate commerce—defects fixed directly in Article I of the 1787 Constitution.',
        ],
        nonExamples: [
          'Dismissing a biased 1890 factory-owner editorial as "useless"—bias itself is direct historical evidence of employer ideology during Gilded Age labor strikes!',
          'Calling "The Voting Rights Act was signed on August 6, 1965" an opinion (it is a verifiable historical fact) or calling "It was the noblest law ever written" a fact (value judgment).',
        ],
        misconception: 'Assuming an older document is always unbiased—primary sources often carry strong partisan persuasion, requiring readers to inspect date, author role, and intended audience first!',
        dataRows: [
          ['Primary Source', 'Contemporaneous diary, speech, statute, census, cartoon', 'Direct window into period perspective; check author motive'],
          ['Secondary Source', 'Modern scholarly book, encyclopedia, retrospective synthesis', 'Weighs multiple primary sources with hindsight'],
          ['Articles of Confederation', 'No federal taxing power, no executive, no national courts', 'Prompted 1787 Constitutional Convention stronger federal union'],
          ['Civil Rights Milestones', '*Brown* (1954), Civil Rights Act (1964), Voting Rights Act (1965)', 'Enforced 14th & 15th Amendment guarantees federally'],
        ],
        retrieval: [
          'Why should you read the attribution line (author, role, year, venue) BEFORE reading a GED historical excerpt?',
          'What two critical powers lacked by Congress under the Articles of Confederation were added to Article I of the Constitution?',
        ],
        transfer: 'Read the **citation credit line** first on every GED primary-source excerpt—knowing the year and speaker eliminates half the wrong answers immediately.',
        check: {
          prompt: 'Which item is a primary source for studying working conditions during 1911 New York garment-factory safety reforms?',
          choices: [
            'Sworn eyewitness testimony recorded from a seamstress that same year',
            'A 2018 university textbook chapter summarizing Progressive Era labor laws',
            'A modern documentary script written a century after the Triangle fire',
            'An encyclopedia entry comparing nineteenth- and twenty-first-century unions',
          ],
          answerIndex: 0,
          rationale: 'Eyewitness testimony recorded in 1911 during the investigation is a firsthand contemporaneous primary source; modern textbooks, scripts, and encyclopedias are secondary sources.',
        },
      },
      {
        heading: 'Economics: Scarcity, Opportunity Cost, Supply & Demand, Fiscal/Monetary Policy, and CPI',
        content: 'Economics (~15%) tests core decision-making and market mechanics: **scarcity** forces choices, and **opportunity cost** is strictly the **single highest-valued next-best alternative foregone** (NOT the sum of every rejected option!). On **supply and demand** graphs: price changes move *along* a curve, while non-price shifters (income, input costs, technology, substitutes/complements) shift the entire curve—if **demand shifts right** (`increases`) with constant supply, both equilibrium **price AND quantity rise**; if **supply shifts right** (`increases`), equilibrium **price falls and quantity rises**. Contrast **market**, **command**, and **mixed** economies; **monopoly** vs **competitive** markets; **Congressional fiscal policy** (taxes & government spending) vs **Federal Reserve monetary policy** (interest rates, reserve requirements, open-market operations); and **GDP**, **unemployment**, and **CPI inflation** (`(CPI_new - CPI_old) / CPI_old * 100%`).',
        keyTerms: ['Opportunity Cost (Next-Best Single Foregone Choice)', 'Supply & Demand Equilibrium Shifts vs Price Surpluses/Shortages', 'Fiscal Policy (Congress Taxes/Spending) vs Monetary Policy (Fed Rates)', 'Real GDP, Inflation (CPI), and Comparative Advantage'],
        examples: [
          'If a Frost-damaged harvest cuts orange **supply** (supply shifts left) while consumer demand stays unchanged, equilibrium orange **price rises** and **quantity sold falls**.',
          'When CPI rises from `250` to `260`, annual inflation is `(260 - 250) / 250 = 10 / 250 = 4.0%`; if your nominal wage rose only `2%`, your **real purchasing power** fell!',
        ],
        nonExamples: [
          'Adding all three unchosen options together when asked for opportunity cost—opportunity cost is ONLY the single runner-up alternative!',
          'Saying Congress sets the federal funds interest rate—**monetary policy** belongs to the independent **Federal Reserve**, while Congress/President control **fiscal policy** (taxes/spending).',
        ],
        misconception: 'Confusing **fiscal policy** (Congress changing tax rates and infrastructure spending) with **monetary policy** (the Federal Reserve raising or lowering interest rates).',
        dataRows: [
          ['Demand Right (`+D`)', 'Equilibrium Price UP, Quantity UP', 'Triggered by higher consumer income, population, or substitute price'],
          ['Supply Right (`+S`)', 'Equilibrium Price DOWN, Quantity UP', 'Triggered by cheaper inputs, better tech, or more producers'],
          ['Price Ceiling < P_eq', 'Quantity Demanded > Quantity Supplied -> **Shortage**', 'Binding rent cap below market equilibrium'],
          ['Fiscal vs Monetary', 'Fiscal = Taxes & Gov Spending; Monetary = Fed Interest/Money', 'Expansionary fights recession; Contractionary cools inflation'],
        ],
        retrieval: [
          'What happens to equilibrium price and quantity of electric vehicles if battery manufacturing costs drop sharply (supply increases)?',
          'Which institution conducts U.S. monetary policy to combat high inflation, and what happens to borrowing when it raises interest rates?',
        ],
        transfer: 'Sketch a quick `X` supply-demand cross on scratch paper and shift one line left or right rather than guessing equilibrium changes in your head.',
        check: {
          prompt: 'A severe drought reduces wheat harvests while consumer bread preferences stay unchanged. How does the wheat market equilibrium shift?',
          choices: [
            'Equilibrium price rises and equilibrium quantity falls',
            'Equilibrium price falls and equilibrium quantity rises',
            'Both equilibrium price and equilibrium quantity fall together',
            'Equilibrium price stays fixed while a permanent surplus forms',
          ],
          answerIndex: 0,
          rationale: 'A drought decreases wheat supply (shifting the supply curve leftward along an unchanged downward-sloping demand curve), raising equilibrium price and lowering equilibrium quantity.',
        },
      },
      {
        heading: 'Geography, Demographics, Resource Sustainability, and Civic Statistical Charts',
        content: 'The final domain combines human/physical geography with quantitative chart literacy: how **river valleys, coastlines, climate zones, and natural resources** shape settlement, trade corridors, and urbanization; **push factors** (famine, war, unemployment driving emigration *out*) vs **pull factors** (jobs, civic freedom, education drawing immigration *in*); **demographic transition / population pyramids** (wide base = high birth rate/rapid youth growth; rectangular/top-heavy = aging low-fertility society); **renewable vs nonrenewable resources**; and reading **choropleth maps, scatterplots, dual-axis line graphs, and per-capita vs raw-total tables** (where a populous state has more total voters, yet a smaller state may have a higher *per-capita* turnout rate!).',
        keyTerms: ['Migration Push Factors vs Pull Factors', 'Population Pyramid Age-Structure Shapes', 'Per-Capita Rate vs Raw Total Trap', 'Correlation vs Causation in Civic Data Charts'],
        examples: [
          'State A has `2,000,000` solar households out of `20,000,000` (`10%`), while State B has `300,000` out of `1,500,000` (`20%`): State A leads in **raw total**, while State B leads **per capita**!',
          'Prolonged agricultural drought is a **push factor** prompting rural out-migration, whereas expanding port manufacturing wages act as an urban **pull factor**.',
        ],
        nonExamples: [
          'Concluding from a chart of total state highway miles that Texas has more road miles *per resident* than Wyoming without dividing by population.',
          'Mistaking correlation on a civic scatterplot (cities with more museums have more coffee shops—both driven by population size!) for direct causation.',
        ],
        misconception: 'Reading raw count columns when a GED question asks for **rate, percentage, or per-capita** comparisons across unequal-sized states or decades.',
        dataRows: [
          ['Push vs Pull Migration', 'Push = local hardship driving exit; Pull = destination opportunity', 'Economic industrial booms historically drove rural-to-urban shifts'],
          ['Population Pyramid', 'Wide base = rapid young growth; Narrow base = aging/slowing', 'Forecasts school-funding vs pension/healthcare demands'],
          ['Per-Capita Metric', '`Total Quantity / Total Population`', 'Normalizes fair comparisons between large and small states'],
          ['Dual-Axis Graph Check', 'Read left y-axis units vs right y-axis units separately', 'Prevents misreading millions on left as percentages on right'],
        ],
        retrieval: [
          'Why can a country total carbon emissions rise over a decade while its per-capita emissions simultaneously fall?',
          'What age-structure shape on a population pyramid signals a rapidly growing young population?',
        ],
        transfer: 'Circle the axis labels and units (`%`, `per 100,000`, `in billions`) BEFORE looking at the answer choices on any GED Social Studies table or graph.',
        check: {
          prompt: 'County X (`500,000` residents) logged `5,000` library sign-ups, while County Y (`50,000` residents) logged `1,500`. Which comparison is accurate?',
          choices: [
            'County X led in raw count, while County Y had triple the per-capita rate',
            'County X recorded both the larger raw total and the higher per-capita sign-up rate',
            'County Y had more total sign-ups because three percent exceeds one percent',
            'Both counties recorded identical per-capita sign-up rates of ten percent',
          ],
          answerIndex: 0,
          rationale: 'County X leads in raw count (`5,000 > 1,500`), whereas County Y per-capita rate (`1,500 / 50,000 = 3%`) is triple County X rate (`5,000 / 500,000 = 1%`).',
        },
      },
    ],
  },
];

function buildGedDiagrams(chapters) {
  const specs = [
    {
      id: 'ged-diag-01',
      title: 'GED RLA Argument Audit & 45-Minute Extended Response Blueprint',
      caption: 'Maps how to weigh empirical evidence vs logical fallacies across two opposing passages and structure a 3-trait GED Extended Response.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 220" role="img" aria-label="GED RLA argument evaluation and extended response workflow"><rect width="640" height="220" rx="12" fill="#f8fafc"/><rect x="20" y="20" width="290" height="180" rx="8" fill="#eef2ff" stroke="#4338ca"/><text x="35" y="45" font-family="sans-serif" font-size="13" font-weight="bold" fill="#312e81">1. Weigh Two Passages (10 min)</text><text x="35" y="75" font-family="sans-serif" font-size="12" fill="#1e1b4b">Stronger: Audits, trials, representative data</text><text x="35" y="103" font-family="sans-serif" font-size="12" fill="#991b1b">Weaker: Anecdotes, hasty gen, post hoc, straw man</text><text x="35" y="131" font-family="sans-serif" font-size="12" fill="#312e81">Rule: Judge EVIDENCE, never personal opinion</text><rect x="330" y="20" width="290" height="180" rx="8" fill="#ecfdf5" stroke="#059669"/><text x="345" y="45" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">2. Draft &amp; Proofread (35 min)</text><text x="345" y="75" font-family="sans-serif" font-size="12" fill="#065f46">P1: Comparative Thesis naming stronger text</text><text x="345" y="103" font-family="sans-serif" font-size="12" fill="#065f46">P2-P3: Cited data strengths + rival logical gaps</text><text x="345" y="131" font-family="sans-serif" font-size="12" fill="#065f46">P4 + 7m Edit: Fix splices, agreement, modifiers</text></svg>',
      textEquivalent: [
        '1. Evidence Audit (10 minutes): Contrast empirical data, controlled studies, and addressed counterclaims in the stronger passage against anecdotes, hasty generalizations, or post hoc fallacies in the weaker passage.',
        '2. Structured 4-Paragraph Draft (28 minutes): Open with an objective comparative thesis naming the better-supported passage, analyze its specific evidence in Paragraph 2, critique the rival flaws in Paragraph 3, and synthesize in Paragraph 4.',
        '3. Conventions Proofread (7 minutes): Check semicolon/comma boundaries, subject-verb agreement across prepositions, parallel lists, and modifier placement.',
      ],
    },
    {
      id: 'ged-diag-02',
      title: 'GED Mathematical Reasoning Formula & Sign-Trap Matrix',
      caption: 'Highlights high-yield linear, quadratic, statistical, and 2D/3D geometric relationships alongside the top radius and inequality sign traps.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 220" role="img" aria-label="GED Math algebra, statistics, and geometry reference"><rect width="640" height="220" rx="12" fill="#f8fafc"/><rect x="20" y="20" width="295" height="180" rx="8" fill="#f0f9ff" stroke="#0369a1"/><text x="35" y="45" font-family="sans-serif" font-size="13" font-weight="bold" fill="#0c4a6e">Algebra &amp; Functions</text><text x="35" y="74" font-family="sans-serif" font-size="12" fill="#0f172a">Slope m = (y2 - y1)/(x2 - x1) | y = mx + b</text><text x="35" y="102" font-family="sans-serif" font-size="12" fill="#0f172a">Perpendicular slope = -1/m | Flip &lt; on neg div</text><text x="35" y="130" font-family="sans-serif" font-size="12" fill="#0f172a">Quadratic: x = (-b +/- sqrt(b^2 - 4ac)) / (2a)</text><rect x="330" y="20" width="290" height="180" rx="8" fill="#fefce8" stroke="#ca8a04"/><text x="345" y="45" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">Geometry &amp; Data</text><text x="345" y="74" font-family="sans-serif" font-size="12" fill="#713f12">Halve diameter first: r = d/2 | a^2 + b^2 = c^2</text><text x="345" y="102" font-family="sans-serif" font-size="12" fill="#713f12">Cyl V = pi*r^2*h | Cone V = (1/3)*pi*r^2*h</text><text x="345" y="130" font-family="sans-serif" font-size="12" fill="#713f12">Missing score = (Target Mean * n) - Known Sum</text></svg>',
      textEquivalent: [
        '1. Linear & Inequality Rules: Slope `m = (y2 - y1)/(x2 - x1)`, perpendicular slope `= -1/m`, and multiplying or dividing an inequality by a negative number reverses the inequality sign.',
        '2. Quadratic & Function Rules: Wrap negative inputs in parentheses `(-x)^2` and solve `ax^2 + bx + c = 0` via factoring or `(-b +/- sqrt(b^2 - 4ac)) / (2a)`.',
        '3. Geometry & Statistics Rules: Always convert diameter to radius (`r = d/2`) before computing circle/cylinder/cone/sphere formulas, use `a^2 + b^2 = c^2` on right triangles, and sort data before finding the median.',
      ],
    },
    {
      id: 'ged-diag-03',
      title: 'GED Science Experimental Variables, Cellular Energetics & Physics Laws',
      caption: 'Connects independent/dependent/control experimental design with complementary photosynthesis-respiration cycles and `F = ma` / `KE` physics.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 220" role="img" aria-label="GED Science experimental design, energetics, and physics"><rect width="640" height="220" rx="12" fill="#f8fafc"/><rect x="20" y="20" width="295" height="180" rx="8" fill="#f0fdf4" stroke="#16a34a"/><text x="35" y="45" font-family="sans-serif" font-size="13" font-weight="bold" fill="#14532d">Inquiry &amp; Life Science</text><text x="35" y="74" font-family="sans-serif" font-size="12" fill="#14532d">IV = Manipulated (x) | DV = Measured (y)</text><text x="35" y="102" font-family="sans-serif" font-size="12" fill="#14532d">Photosynthesis &lt;-&gt; Respiration (CO2/H2O vs O2/Glucose)</text><text x="35" y="130" font-family="sans-serif" font-size="12" fill="#14532d">Aa x Aa -&gt; 75% Dom : 25% Rec | 10% Trophic Rule</text><rect x="330" y="20" width="290" height="180" rx="8" fill="#fff7ed" stroke="#c2410c"/><text x="345" y="45" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">Physical &amp; Chemical Laws</text><text x="345" y="74" font-family="sans-serif" font-size="12" fill="#7c2d12">F_net = m*a | W = F*d | KE = 0.5*m*v^2 (2x v -&gt; 4x KE)</text><text x="345" y="102" font-family="sans-serif" font-size="12" fill="#7c2d12">Conservation of Mass: Balance coefficients only</text><text x="345" y="130" font-family="sans-serif" font-size="12" fill="#7c2d12">pH &lt; 7 Acid | pH 7 Neutral | pH &gt; 7 Base</text></svg>',
      textEquivalent: [
        '1. Experimental Design: Test strictly one Independent Variable (manipulated cause) while measuring the Dependent Variable (outcome), holding Constants equal, and comparing against an untreated Control Group.',
        '2. Life Science Cycles: Chloroplast photosynthesis (`CO2 + H2O + light -> glucose + O2`) and mitochondrial respiration (`glucose + O2 -> CO2 + H2O + ATP`) cycle matter, while ~10% of energy transfers up each trophic level.',
        '3. Physical & Chemical Equations: Apply `F_net = m*a`, `W = F*d`, and `KE = 0.5*m*v^2` (doubling speed quadruples kinetic energy), and balance chemical reaction coefficients to conserve atom counts.',
      ],
    },
    {
      id: 'ged-diag-04',
      title: 'GED Social Studies Constitutional Checks, Economics & Source Analysis',
      caption: 'Summarizes U.S. three-branch checks and balances, federalism tiers, supply-and-demand equilibrium shifts, and primary-source evaluation.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 220" role="img" aria-label="GED Social Studies civics, economics, and source analysis"><rect width="640" height="220" rx="12" fill="#f8fafc"/><rect x="20" y="20" width="295" height="180" rx="8" fill="#fef2f2" stroke="#dc2626"/><text x="35" y="45" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7f1d1d">Civics &amp; Federalism (50%)</text><text x="35" y="74" font-family="sans-serif" font-size="12" fill="#7f1d1d">Art I Congress (Laws/Budget/2-3 Override/Confirm)</text><text x="35" y="102" font-family="sans-serif" font-size="12" fill="#7f1d1d">Art II President (Enforce/Veto) | Art III Courts (Review)</text><text x="35" y="130" font-family="sans-serif" font-size="12" fill="#7f1d1d">Federal (Coin/Treaty) | Concurrent (Tax) | 10th State</text><rect x="330" y="20" width="290" height="180" rx="8" fill="#fdf4ff" stroke="#a21caf"/><text x="345" y="45" font-family="sans-serif" font-size="13" font-weight="bold" fill="#701a75">Sources &amp; Market Shifts</text><text x="345" y="74" font-family="sans-serif" font-size="12" fill="#4a044e">Primary (Firsthand) vs Secondary | Check Date/Bias</text><text x="345" y="102" font-family="sans-serif" font-size="12" fill="#4a044e">+Demand -&gt; P Up, Q Up | +Supply -&gt; P Down, Q Up</text><text x="345" y="130" font-family="sans-serif" font-size="12" fill="#4a044e">Fiscal = Congress Tax/Spend | Monetary = Fed Rates</text></svg>',
      textEquivalent: [
        '1. Separation of Powers & Checks: Congress (Article I) passes laws, appropriates funds, confirms nominees/treaties (Senate), and overrides vetoes (`2/3`); the President (Article II) enforces laws and vetoes bills; Federal Courts (Article III) exercise judicial review.',
        '2. Federalism & Amendments: Enumerated federal powers coexist with concurrent shared powers (taxation) and 10th Amendment reserved state powers; Amendments 1–10, 13–15, 19, 24, and 26 safeguard civil liberties and voting.',
        '3. Sources & Economics: Check primary-source attribution first, define opportunity cost as the single next-best foregone alternative, trace supply/demand shifts on equilibrium price and quantity, and separate Congressional fiscal policy from Federal Reserve monetary policy.',
      ],
    },
  ];

  const diagrams = specs.map((spec, idx) => {
    const ch = chapters[idx];
    return {
      id: spec.id,
      chapterId: ch.id,
      sectionId: ch.sections[0].id,
      domainId: ch.domainId,
      domain: ch.domain,
      title: spec.title,
      caption: spec.caption,
      originalDiagram: true,
      essentialVisual: false,
      svgMarkup: spec.svgMarkup,
      textEquivalent: spec.textEquivalent,
      references: chapterReferences(idx + 1),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  const diagramPlacements = diagrams.map((d) => ({
    id: `${d.id}-placement`,
    diagramId: d.id,
    chapterId: d.chapterId,
    sectionId: d.sectionId,
    placement: 'after-intro',
    essentialVisual: false,
  }));

  return { diagrams, diagramPlacements };
}

module.exports = { GED_CHAPTER_SPECS, buildGedDiagrams };
