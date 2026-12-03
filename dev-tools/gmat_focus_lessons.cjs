'use strict';

// Native Learning Library Chapters (3), Sections (18), Inline Knowledge Checks (18,
// exact [5,5,4,4] balance, 0.0% tied-or-longer, 0 warningCodes), and Diagrams (6) + Placements (6)
// for GMAT Focus Edition Foundation Pilot (gmat-focus-foundation-pilot-learning-library).

const { GMAT_UNITS, unitReferences } = require('./gmat_focus_blueprint.cjs');

const GMAT_CHAPTER_SPECS = [
  {
    unit: 1,
    summary: 'Master all 6 Quantitative Reasoning domains on the GMAT Focus Edition (21 Problem Solving questions in 45 minutes, no calculator, no pure geometry): number properties, ratios and percents, algebraic equations and exponents, inequalities and absolute value, rates and mixtures, and sets, combinatorics, and probability.',
    objective: 'Translate business word problems into clean algebraic models, eliminate calculation bloat through prime factoring and number sense, and execute 2-minute Problem Solving workflows accurately.',
    sections: [
      {
        heading: 'Number Properties, Primes, Divisibility & Remainders',
        keyTerms: ['Prime Factorization', 'Divisor Count Formula', 'Greatest Common Factor', 'Modular Remainder', 'Units-Digit Cyclicity'],
        content: 'GMAT Focus Quantitative Reasoning heavily tests structural integer relationships rather than tedious long division. Breaking any positive integer into its unique prime factorization exposes every factor, multiple, trailing zero, and perfect-square requirement instantly. The number of positive divisors equals the product of each prime exponent plus one, while GCF takes minimum shared exponents and LCM takes maximum exponents across primes. Remainder problems follow the linear form n = qd + r where 0 <= r < d, allowing quick enumeration of overlapping remainder sequences without brute-force guessing. Units-digit powers cycle cleanly with periods of 1, 2, or 4, letting you determine the last digit of huge exponents in seconds.',
        examples: [
          'Counting positive factors of 360 = 2^3 * 3^2 * 5^1 directly gives (3+1)(2+1)(1+1) = 24 divisors.',
          'Finding the smallest positive integer leaving remainder 3 when divided by 5 and remainder 1 when divided by 4 yields 13 (5*2 + 3 = 4*3 + 1).',
          'Determining the units digit of 7^43 uses the cycle [7, 9, 3, 1]: 43 = 4*10 + 3, giving 3.',
        ],
        nonExamples: [
          'Treating 1 as a prime number or forgetting that 2 is the only even prime number.',
          'Assuming zero is positive or non-even (zero is an even integer that is neither positive nor negative).',
          'Adding exponents directly when summing 2^10 + 2^10 instead of factoring out 2^10(1 + 1) = 2^11.',
        ],
        misconception: 'Assuming an integer divisible by both 6 and 4 must be divisible by 24; shared prime factors require taking the LCM(6, 4) = 12 instead of the raw product.',
        dataRows: [
          ['Divisibility by Two Numbers', 'Must be divisible by LCM(a, b)', 'Multiplying a*b when GCF(a, b) > 1'],
          ['Trailing Zeros in n!', 'Count factors of 5: floor(n/5) + floor(n/25)...', 'Counting only multiples of 10 and missing 25 or 50'],
          ['Parity of Products', 'Even if at least one integer factor is even', 'Assuming non-integer fractions obey even/odd rules'],
        ],
        retrieval: [
          'Why does a perfect square always have strictly even exponents in its prime factorization?',
          'How do you compute the number of trailing zeros in 40! without multiplying out 40!?',
          'What is the difference between a decimal remainder (0.25) and an integer remainder when dividing by 12?',
        ],
        transfer: 'Whenever a Quant stem mentions divisibility, factors, trailing zeros, or perfect powers, write the prime factorization first before reading the answer choices.',
        check: {
          prompt: 'If positive integer k is divisible by both 12 and 18, which positive integer MUST always divide k?',
          choices: [
            '36, the least common multiple of 12 and 18',
            '216, the full arithmetic product of 12 and 18 together',
            '72, the doubled value of the combined common multiples',
            '54, the triple of the larger given divisor alone',
          ],
          answerIndex: 0,
          rationale: 'Because 12 = 2^2 * 3 and 18 = 2 * 3^2, any common multiple must contain at least 2^2 * 3^2 = 36; k = 36 itself disproves 54, 72, and 216.',
        },
      },
      {
        heading: 'Ratios, Proportions, Fractions & Successive Percent Change',
        keyTerms: ['Ratio Multiplier', 'Percent Change Formula', 'Successive Multiplier', 'Percent Points vs. Percent', 'Benchmark Fractions'],
        content: 'Business quantitative problems depend on distinguishing absolute counts from relative ratios and percentages. When two ratios share a common term—such as A:B = 2:3 and B:C = 4:5—scaling the bridge variable B to its LCM (12) immediately merges them into A:B:C = 8:12:15. Every percent change anchors strictly to the original starting value: (New - Old) / Old. Successive percent changes multiply rather than add, so a 25% markup followed by a 20% markdown yields 1.25 * 0.80 = 1.00 (0% net change), not +5%. Finally, distinguish percentage points (an additive difference between two rates, e.g., 12% to 15% = +3 percentage points) from relative percent increase (+3/12 = +25%).',
        examples: [
          'A software license rises 20% to $180, meaning original price was $180 / 1.20 = $150 rather than $180 * 0.80 = $144.',
          'Revenue drops 20% in Q1 and rises 25% in Q2: 0.80 * 1.25 = 1.00, restoring exact baseline revenue.',
          'Gross margin rises from 40% to 50%: an increase of 10 percentage points and a 25% relative increase.',
        ],
        nonExamples: [
          'Taking 20% off the new price to reverse a 20% price increase.',
          'Adding 15% and 10% linearly to claim two consecutive raises total 25% instead of 26.5%.',
          'Adding numerator and denominator constants to preserve a ratio (2/3 != 4/5).',
        ],
        misconception: 'Reversing a +20% increase by subtracting 20% from the inflated total; percent increases and decreases operate on different bases and must be inverted by dividing by (1 + r).',
        dataRows: [
          ['Reverse Percent Increase', 'Original = Final / (1 + r)', 'Multiplying Final by (1 - r)'],
          ['Successive Changes', 'Multiply factors: (1 + r1)(1 + r2)', 'Adding r1 + r2 linearly'],
          ['Merged 3-Part Ratio', 'Scale shared bridge term to LCM', 'Adding unmatched ratio parts directly'],
        ],
        retrieval: [
          'Why does a 50% decrease require a 100% increase to recover the original value?',
          'How do you convert a ratio of 3:5 into exact counts when the difference between groups is 14?',
          'What distinguishes a 4-percentage-point margin gain from a 4% margin gain?',
        ],
        transfer: 'Convert every percent phrase into decimal multipliers immediately (e.g., "30% less than x" = 0.70x) and label the denominator base before dividing.',
        check: {
          prompt: 'A retail store discounts a jacket by 20% and then raises the discounted price by 25%. What is the net change from the original price?',
          choices: [
            '0% net shift back to exact baseline',
            '5% net markup above the starting sticker tag',
            '4% net markdown below the starting sticker tag',
            '2.5% net markup above the starting sticker tag',
          ],
          answerIndex: 0,
          rationale: 'Multiplying the two successive factors gives 0.80 * 1.25 = 1.00, proving the jacket returns to 100% of its starting price with zero net change.',
        },
      },
      {
        heading: 'Linear & Quadratic Equations, Systems, Exponents & Roots',
        keyTerms: ['Difference of Squares', 'Quadratic Factoring', 'Negative Exponents', 'Fractional Powers', 'Extraneous Roots'],
        content: 'GMAT Focus algebra rewards structural recognition over mechanical expansion. Three algebraic identities appear constantly: (x + y)^2 = x^2 + 2xy + y^2, (x - y)^2 = x^2 - 2xy + y^2, and x^2 - y^2 = (x + y)(x - y). Whenever a problem gives x + y and xy, square the sum instead of solving ugly radicals for x and y individually. Exponent questions hinge on rewriting bases into primes, factoring out the smallest power when adding or subtracting like bases (e.g., 3^12 - 3^10 = 3^10 * 8), and remembering that the principal square root symbol sqrt(x) is strictly nonnegative even though x^2 = 16 has two roots (+4 and -4).',
        examples: [
          'If x + y = 9 and xy = 14, then x^2 + y^2 = (x + y)^2 - 2xy = 81 - 28 = 53 without solving for x or y.',
          'Simplifying (5^14 - 5^12) / 24 factors out 5^12(25 - 1)/24 = 5^12 immediately.',
          'Solving x^2 - 7x + 12 = 0 factors into (x - 3)(x - 4) = 0, giving x = 3 or x = 4.',
        ],
        nonExamples: [
          'Dividing both sides of x^2 = 5x by x and losing the valid solution x = 0.',
          'Distributing an exponent across addition: (a + b)^2 is NOT equal to a^2 + b^2.',
          'Claiming sqrt(25) equals +/-5 instead of strictly +5.',
        ],
        misconception: 'Dividing an equation by a variable expression like x without checking whether x = 0 is a valid root; always subtract to one side and factor instead.',
        dataRows: [
          ['Dividing by Variable x', 'Move terms to one side and factor', 'Canceling x and silently dropping x = 0'],
          ['Sum of Like Powers', 'Factor out lowest exponent: b^k(b^m + 1)', 'Adding exponents as if multiplying'],
          ['Principal Root sqrt(x^2)', 'Equals |x|, always nonnegative', 'Writing sqrt(x^2) = x when x < 0'],
        ],
        retrieval: [
          'Why must you substitute solutions back into radical or rational equations to catch extraneous roots?',
          'How does factoring x^2 - y^2 simplify computing 103^2 - 97^2 mentally?',
          'When is a system of two linear equations dependent (infinitely many solutions) versus inconsistent?',
        ],
        transfer: 'Before expanding quadratics or solving for single variables, check whether factoring a common power or applying (x + y)(x - y) delivers the target expression directly.',
        check: {
          prompt: 'If a + b = 10 and ab = 21, what is the value of a^2 + b^2?',
          choices: [
            '58',
            '79 from subtracting a single product term',
            '100 from squaring each term independently',
            '142 from adding double the product term',
          ],
          answerIndex: 0,
          rationale: 'Using (a + b)^2 = a^2 + 2ab + b^2, we get a^2 + b^2 = 10^2 - 2(21) = 100 - 42 = 58 cleanly without solving for a and b separately.',
        },
      },
      {
        heading: 'Inequalities, Absolute Value & Algebraic Functions',
        keyTerms: ['Inequality Sign Flip', 'Critical-Point Sign Chart', 'Absolute Value Distance', 'Compound Inequality', 'Composite Functions'],
        content: 'Inequalities behave like equations except for one decisive trap: multiplying or dividing by a negative number reverses the inequality sign, which means you must NEVER multiply across an inequality by a variable whose sign is unknown. Quadratic and rational inequalities are solved cleanly via critical-point sign charts—factor to zero, plot roots on a number line, and test each interval. Geometrically, |x - c| < r means x lies strictly within distance r of center c, so c - r < x < c + r, while |x - c| > r captures the two outer tails. Special number zones matter enormously: between 0 and 1, squaring shrinks a number (x^2 < x), whereas for negative fractions (-1 < x < 0), x^3 > x.',
        examples: [
          'Solving |2x - 6| <= 10 gives -10 <= 2x - 6 <= 10, so -4 <= 2x <= 16 and -2 <= x <= 8.',
          'For x^2 - 5x + 6 < 0, factoring (x - 2)(x - 3) < 0 yields 2 < x < 3 on the sign chart.',
          'Testing x = 1/2 shows x^2 = 1/4 < x = 1/2 < sqrt(x) ~ 0.707.',
        ],
        nonExamples: [
          'Multiplying both sides of 1/x > 2 by x without knowing whether x is positive or negative.',
          'Subtracting two inequalities pointing the same way (you can ADD aligned inequalities, never subtract them).',
          'Forgetting that |x| >= 0 makes |x - 3| = -2 immediately impossible with zero real solutions.',
        ],
        misconception: 'Assuming x^2 > x holds for all positive numbers; for any proper fraction 0 < x < 1, squaring makes the number strictly smaller (x^2 < x).',
        dataRows: [
          ['Variable Denominator', 'Subtract to zero and use sign chart', 'Cross-multiplying by unknown-sign x'],
          ['Adding Inequalities', 'Add aligned (< with <) directly', 'Subtracting aligned inequalities'],
          ['Proper Fractions (0 < x < 1)', 'x^3 < x^2 < x < sqrt(x)', 'Assuming higher powers are always larger'],
        ],
        retrieval: [
          'What four test zones should you check on GMAT inequality and exponent questions?',
          'How do you translate "y is at most 5 units from -2" into an absolute value inequality?',
          'Why does x^2 < 9 mean -3 < x < 3 rather than x < 3 alone?',
        ],
        transfer: 'Always test the four GMAT boundary zones—negative integers, negative fractions (-1/2), positive fractions (+1/2), and integers > 1—whenever a problem omits "positive integer."',
        check: {
          prompt: 'Which interval contains all real values of x satisfying x^2 < 4x?',
          choices: [
            '0 < x < 4',
            'x < 4 for all positive and negative values',
            'x < 0 or x > 4 along the outer tails',
            '-4 < x < 4 symmetric around zero',
          ],
          answerIndex: 0,
          rationale: 'Rewriting as x^2 - 4x < 0 gives x(x - 4) < 0, which holds strictly between the two roots 0 and 4; testing x = -1 gives 1 < -4 (false).',
        },
      },
      {
        heading: 'Rates, Combined Work, Mixtures & Weighted Averages',
        keyTerms: ['Rate-Time-Distance Grid', 'Relative Speed', 'Combined Work Rate', 'Weighted Average Balance', 'Alligation Ratio'],
        content: 'Rates, work, and mixtures all obey one unifying formula: Output = Rate * Time (or Substance = Concentration * Total Volume). For round trips over equal distances at different speeds r1 and r2, average speed is the harmonic mean 2*r1*r2 / (r1 + r2)—always strictly closer to the slower speed because more time is spent traveling slowly. In combined work problems, individual rates add directly (1/T_total = 1/t_A + 1/t_B), never individual times. Weighted averages and mixtures follow the seesaw balance principle: the ratio of weights equals the inverse ratio of distances from the blended average, letting you solve concentration and portfolio-return blends in two lines.',
        examples: [
          'Driving 60 miles at 30 mph (2 hr) and returning 60 miles at 60 mph (1 hr) gives 120 / 3 = 40 mph, not 45 mph.',
          'Pipe A fills a tank in 4 hours and Pipe B drains it in 12 hours: net rate = 1/4 - 1/12 = 1/6 tank/hr (6 hours to fill).',
          'Blending 10% and 30% acid to reach 18% uses distances 8 and 12, requiring a 12:8 = 3:2 ratio of 10% to 30% solution.',
        ],
        nonExamples: [
          'Averaging two speeds with (r1 + r2)/2 when distances rather than times are equal.',
          'Averaging two workers\' completion times instead of adding their hourly rates.',
          'Adding pure water to a salt mixture and forgetting that pure water adds 0% salt to the numerator while increasing the total volume.',
        ],
        misconception: 'Computing average speed for a round trip as the simple midpoint (r1 + r2)/2; because the slower leg consumes more time, average speed is always weighted toward the slower rate.',
        dataRows: [
          ['Equal-Distance Avg Speed', '2*r1*r2 / (r1 + r2) (Harmonic Mean)', 'Using arithmetic average (r1 + r2)/2'],
          ['Two-Agent Combined Work', 'Add rates: 1/A + 1/B = 1/Total', 'Averaging or adding completion times'],
          ['Mixture Balance (Alligation)', 'Weight ratio = inverse distance from target', 'Putting larger volume on farther concentration'],
        ],
        retrieval: [
          'When two trains approach each other from 300 miles apart at 55 mph and 65 mph, why do their speeds add?',
          'How does evaporation of pure solvent change the solute mass versus total solution volume?',
          'If Class A averages 80 and Class B averages 92, what must be true if the combined average is 89?',
        ],
        transfer: 'Draw a 3-column R-T-D or Concentration-Volume-Solute table immediately so rates add cleanly and hidden time or volume shifts never slip past.',
        check: {
          prompt: 'Printer A completes a batch in 3 hours and Printer B completes the same batch in 6 hours. Working together at constant rates, how long do they take for one batch?',
          choices: [
            '2 hours',
            '4.5 hours from averaging the two completion times',
            '9 hours from summing the two individual durations',
            '3 hours because the faster machine sets the limit',
          ],
          answerIndex: 0,
          rationale: 'Adding hourly rates gives 1/3 + 1/6 = 3/6 = 1/2 batch per hour, so together both printers finish one complete batch in 2 hours.',
        },
      },
      {
        heading: 'Overlapping Sets, Combinatorics & Discrete Probability',
        keyTerms: ['2x2 Contingency Matrix', 'Inclusion-Exclusion', 'Permutations vs. Combinations', 'Complementary Probability', 'Conditional Independence'],
        content: 'GMAT Focus counting and probability problems reward clean organization over memorized formulas. For two overlapping categories (e.g., MBA applicants with finance experience and CFA certification), a 2x2 matrix with row and column totals exposes every missing cell instantaneously; for three sets, Total = A + B + C - (exactly 2) - 2*(all 3) + Neither. In combinatorics, ask whether order matters: use permutations P(n, r) when roles or seats are distinct, and combinations C(n, r) = n! / [r!(n-r)!] when choosing an unordered committee. For "at least one" probability prompts, always compute 1 - P(none) to avoid enumerating multiple mutually exclusive cases.',
        examples: [
          'Out of 100 consultants, 65 speak Spanish, 48 speak French, and 15 speak neither -> both = 65 + 48 - 85 = 28.',
          'Selecting 3 finalists from 8 candidates without ranked roles gives C(8, 3) = (8*7*6)/6 = 56 teams.',
          'Probability of drawing at least one defective chip in 2 draws from 10 chips (2 defective) = 1 - (8/10)*(7/9) = 1 - 28/45 = 17/45.',
        ],
        nonExamples: [
          'Using P(A or B) = P(A) + P(B) when events A and B overlap without subtracting P(A and B).',
          'Forgetting to reduce the denominator on successive draws WITHOUT replacement.',
          'Double-counting identical letters when arranging anagrams like "DATA" (4!/2! = 12, not 24).',
        ],
        misconception: 'Computing "at least one success" by summing individual trial probabilities (e.g., 1/4 + 1/4 + 1/4 = 3/4), which double-counts multi-success outcomes and can even exceed 1.',
        dataRows: [
          ['At-Least-One Probability', '1 - P(zero successes across all trials)', 'Adding trial probabilities linearly'],
          ['Committee vs. Slate', 'Unordered = nCr; Distinct roles = nPr', 'Dividing by r! when roles are distinct'],
          ['Three-Set Exact Formula', 'A + B + C - (exact 2) - 2*(all 3) + None', 'Subtracting (all 3) only once instead of twice'],
        ],
        retrieval: [
          'How do you compute the number of distinct arrangements of the letters in "LEVEL"?',
          'Why does a 2x2 table outperform a Venn diagram when percentages of subgroups are given?',
          'When are two events A and B independent versus mutually exclusive?',
        ],
        transfer: 'Spot the exact trigger phrase—"at least one" triggers 1 - P(none), two binary traits trigger a 2x2 grid, and unordered group selection triggers nCr.',
        check: {
          prompt: 'In a survey of 90 firms, 54 use cloud ERP, 46 use AI forecasting, and 12 use neither. How many firms use BOTH tools?',
          choices: [
            '22 firms',
            '10 firms from subtracting the total from the sum',
            '34 firms from adding the neither group directly',
            '14 firms from taking half the remaining difference',
          ],
          answerIndex: 0,
          rationale: 'Firms using at least one tool equal 90 - 12 = 78, so the overlap using both tools is 54 + 46 - 78 = 22 firms.',
        },
      },
    ],
  },
  {
    unit: 2,
    summary: 'Master all 6 Verbal Reasoning domains on the GMAT Focus Edition (23 questions in 45 minutes — Critical Reasoning and Reading Comprehension exclusively, with zero Sentence Correction): assumptions, strengthen/weaken/evaluate, paradoxes/flaws/boldface, inferences, and business/academic reading comprehension.',
    objective: 'Deconstruct executive arguments into premise-conclusion gaps, test causal alternatives rigorously, and extract structural author intent from dense multi-paragraph prose.',
    sections: [
      {
        heading: 'Critical Reasoning: Necessary & Sufficient Assumptions',
        keyTerms: ['Premise-Conclusion Gap', 'Negation Test', 'Unstated Link', 'Causal Alternative Ruling-Out', 'Scope Shift'],
        content: 'Critical Reasoning Assumption questions sit at the core of GMAT Focus Verbal Reasoning. Every argument moves from cited evidence (premises) to a main claim (conclusion) across an unstated logical bridge. A necessary assumption is a condition the argument MUST rely on to remain viable—verify it using the Negation Test: logically negate the candidate choice ("some" <-> "none", "will" <-> "will not") and check whether the negated statement shatters the author\'s conclusion. If the conclusion collapses, that choice is the necessary assumption. Strong GMAT assumption choices often look modest and defensive (ruling out one lethal alternative cause or bridging a term shift between premise and conclusion) rather than sweeping.',
        examples: [
          'Premise: Stores that adopted self-checkout saw 12% lower staffing costs. Conclusion: Self-checkout increased store profits. Necessary assumption: Theft or maintenance costs did not rise enough to offset the 12% payroll savings.',
          'Applying the Negation Test to "Customers did not abandon the store due to self-checkout queues": if customers DID abandon the store in droves, profits would collapse—confirming the assumption.',
        ],
        nonExamples: [
          'Selecting a choice that merely restates a premise already printed explicitly in the stimulus.',
          'Choosing an extreme "helper" statement that guarantees the conclusion via brand-new benefits not needed for validity.',
          'Negating "all managers" into "no managers" instead of the proper logical negation "not all managers (at least one does not)."',
        ],
        misconception: 'Looking for an assumption that sounds dramatic or completely proves the conclusion; GMAT necessary assumptions are often quiet "defender" statements that simply rule out one fatal counter-scenario.',
        dataRows: [
          ['Term Shift Gap', 'Connects premise noun to conclusion noun', 'Repeating the premise in slightly different words'],
          ['Negation Test', 'Logical opposite destroys the conclusion', 'Opposite merely leaves the conclusion unaffected'],
          ['Plan-to-Goal Assumption', 'No side effect cancels out the intended gain', 'Claiming the plan is the ONLY possible solution'],
        ],
        retrieval: [
          'What is the exact logical negation of "At least some electric fleets cut operating costs"?',
          'Why does a plan-based conclusion ("We should adopt policy X to boost margin") always assume no offsetting hidden cost?',
          'How do you separate the main conclusion from an intermediate sub-conclusion?',
        ],
        transfer: 'Identify the exact conclusion first, spot the new concept that appears in the conclusion but not the premises, and run the Negation Test on your final two contenders.',
        check: {
          prompt: 'Which diagnostic test confirms that a candidate statement is a NECESSARY assumption of a Critical Reasoning argument?',
          choices: [
            'Negating the statement logically destroys the conclusion',
            'The statement repeats an explicit figure already stated in the stimulus',
            'The statement introduces an unrelated industry benchmark comparison',
            'Negating the statement mildly weakens a minor background example',
          ],
          answerIndex: 0,
          rationale: 'A necessary assumption is logically required for the argument to hold, so replacing it with its logical negation causes the author\'s conclusion to collapse.',
        },
      },
      {
        heading: 'Critical Reasoning: Strengthen, Weaken & Evaluate Plans',
        keyTerms: ['Alternative Cause', 'Reverse Causality', 'Plan Feasibility', 'Variance Test', 'Control-Group Benchmark'],
        content: 'Strengthen, Weaken, and Evaluate the Argument questions all target the exact same premise-conclusion vulnerability, differing only in how the correct answer acts on that link. To weaken a causal claim ("Training caused higher sales"), introduce an alternative cause (a simultaneous price cut), reverse causality (higher-performing teams got selected for training), or a case where the cause occurred without the effect. To strengthen, eliminate a rival cause, supply a matched control group, or verify the proposed mechanism. For Evaluate questions ("Which information would be most useful to determine whether the plan will succeed?"), apply the Variance Test: a "yes" answer must clearly strengthen the conclusion while a "no" answer clearly weakens it.',
        examples: [
          'Weakening a claim that remote work reduced regional office rent by showing lease expirations actually fell during a recessionary downturn.',
          'Evaluating a city\'s plan to curb traffic by raising downtown bridge tolls: "Whether commuters have viable rail alternatives or will simply pay the higher toll."',
        ],
        nonExamples: [
          'Attacking the truth of a stated premise fact (GMAT instructs you to accept stimulus facts as true and target the inference link).',
          'Picking an Evaluate question whose "yes" and "no" answers leave the argument\'s viability unchanged.',
          'Falling for an out-of-scope ethical opinion when the conclusion purely predicts financial revenue.',
        ],
        misconception: 'Attempting to weaken an argument by contradicting a stated fact in the stimulus; always accept the premises as given and attack the logical jump to the conclusion.',
        dataRows: [
          ['Weaken Causal Claim', 'Supply confounder, reverse cause, or counterexample', 'Disputing an explicitly stated survey figure'],
          ['Strengthen Plan', 'Rule out offsetting cost or confirm uptake', 'Adding praise for an unrelated company division'],
          ['Evaluate (Variance Test)', 'Yes -> strengthens; No -> weakens sharply', 'Both Yes and No leave conclusion unaffected'],
        ],
        retrieval: [
          'How do you spot reverse causality inside a business correlation stimulus?',
          'Why do Evaluate stems typically begin with "Whether..." or "What proportion of..."?',
          'What separates a direct weakener from a mild background remark?',
        ],
        transfer: 'Pre-phrase the core vulnerability (missing baseline, rival cause, or plan backfire) before scanning choices, and run the two-way Variance Test on every Evaluate stem.',
        check: {
          prompt: 'A café chain concludes that adding cold-brew taps boosted afternoon revenue because revenue rose 18% after installation. Which finding MOST weakens this conclusion?',
          choices: [
            'A nearby competitor closed permanently the same week',
            'Cold-brew coffee equipment requires quarterly refrigeration maintenance',
            'Morning pastry sales grew by a modest 2% during that same calendar month',
            'Several patrons noted in surveys that they also purchase iced green tea',
          ],
          answerIndex: 0,
          rationale: 'A nearby competitor closing at the exact same time provides a strong alternative cause for the 18% revenue jump, directly undermining the causal credit given to cold-brew taps.',
        },
      },
      {
        heading: 'Critical Reasoning: Paradoxes, Logical Flaws & Boldface Roles',
        keyTerms: ['Discrepancy Resolution', 'Sampling Bias Flaw', 'Part-to-Whole Fallacy', 'Boldface Structural Role', 'Intermediate Conclusion'],
        content: 'Paradox (Resolve the Discrepancy) stems contain NO conclusion—instead they present two seemingly contradictory facts (e.g., unit sales rose 25% while total profit fell 10%) and ask for one new fact that lets BOTH truths coexist (e.g., aggressive discounting cut unit margin by half). Logical Flaw stems ask you to name the reasoning error in abstract language: confusing percentages with raw numbers, generalizing from a self-selected sample, treating a necessary condition as sufficient, or shifting between group averages and individual members. Boldface questions test pure structural mapping—ignore whether you agree with the topic and tag each bolded sentence strictly as Evidence, Rival Claim, Intermediate Conclusion, or Main Conclusion.',
        examples: [
          'Paradox: Airline fuel efficiency rose 15%, yet total fleet fuel consumption grew 8%. Resolution: Lower fares expanded total passenger flight miles by 28%.',
          'Boldface role: First boldface states a widely held industry claim the author challenges; second boldface states empirical data the author cites to refute that claim.',
        ],
        nonExamples: [
          'Solving a paradox by denying one of the two stated facts instead of reconciling both.',
          'Confusing a rival view that the author intends to refute with the author\'s own main conclusion on a Boldface question.',
          'Picking a Flaw description that names a real fallacy (e.g., circular reasoning) that does not actually occur in the stimulus.',
        ],
        misconception: 'Reading Boldface stems for content persuasion rather than structural labels; map who owns each claim (author vs. critic) and which sentence supports which.',
        dataRows: [
          ['Paradox Resolution', 'Explains how BOTH facts hold simultaneously', 'Explains only one fact or contradicts the other'],
          ['Percent vs. Raw Count Flaw', 'Higher share of a smaller pie can be fewer units', 'Assuming higher percentage always means higher count'],
          ['Boldface Ownership', 'Tag Author vs. Critic + Evidence vs. Conclusion', 'Matching attractive buzzwords in wrong order'],
        ],
        retrieval: [
          'Why can a company increase its market share while its total revenue shrinks?',
          'How do pivot words like "Yet", "However", and "Nevertheless" anchor Boldface mapping?',
          'What is the difference between a necessary-vs-sufficient flaw and a sampling-bias flaw?',
        ],
        transfer: 'On Boldface stems, verify both halves independently—if the description of the first boldface fails, eliminate immediately without wrestling over the second.',
        check: {
          prompt: 'When an airline reports 15% higher fuel efficiency per passenger-mile yet 10% higher total fleet fuel use, what MUST a valid paradox resolution explain?',
          choices: [
            'How both reported metrics occurred simultaneously',
            'Why the fuel-efficiency engineering report contained arithmetic mistakes',
            'Why rival airlines achieved higher quarterly stock valuations',
            'How jet-fuel spot prices fluctuated across international markets',
          ],
          answerIndex: 0,
          rationale: 'A GMAT Paradox answer must accept both stated facts as true and supply a mechanism (such as a sharp jump in total passenger-miles flown) showing how both coexist.',
        },
      },
      {
        heading: 'Critical Reasoning: Must-Be-True Inferences & Method of Reasoning',
        keyTerms: ['Deductive Deduction', 'Quantifier Discipline', 'No Outside Assumptions', 'Complete-the-Passage', 'Parallel Reasoning'],
        content: 'Must-Be-True (Inference) stems reverse the direction of Strengthen/Weaken: you treat the stimulus as 100% airtight evidence and find the ONE answer choice logically forced by those facts without importing outside assumptions. Extreme quantifiers ("all", "never", "only", "most") are prime elimination targets unless backed explicitly by matching scope in the text, whereas calibrated deductions ("at least some", "not all", "fewer than") frequently reflect valid combinations of two stimulus sentences. Complete-the-Passage stems ask you to fill the logical conclusion or missing premise at the blank based strictly on the preceding pivot word ("therefore", "since", "however").',
        examples: [
          'Premise 1: Every certified vendor passed Audit A. Premise 2: Some regional suppliers failed Audit A. Valid deduction: At least some regional suppliers are not certified vendors.',
          'Combining two numeric facts: Firm X holds > 50% of domestic shipments and 0% of export shipments; if domestic equals 60% of total volume, Firm X holds > 30% of total volume.',
        ],
        nonExamples: [
          'Inferring "If not P, then not Q" from "If P, then Q" (invalid inverse error).',
          'Treating "Some managers approved" as implying "Some managers disapproved" (logically, "some" means at least one and allows all).',
          'Adding a value judgment ("the firm should fire the vendor") to a purely factual stimulus.',
        ],
        misconception: 'Assuming "most A are B" implies "most B are A"; when group B is much larger than group A, most A can be B while only a tiny fraction of B are A.',
        dataRows: [
          ['Valid Contrapositive', 'If P -> Q, then Not Q -> Not P', 'Assuming Q -> P or Not P -> Not Q'],
          ['Quantifier Discipline', 'Prefer modest, stimulus-bound deductions', 'Selecting sweeping "only/always/must" leaps'],
          ['Blank-Completion Pivot', '"Since" = premise; "Therefore" = conclusion', 'Ignoring the connector directly preceding the blank'],
        ],
        retrieval: [
          'Why is "Some X are Y" logically equivalent to "Some Y are X", whereas "All X are Y" is NOT equivalent to "All Y are X"?',
          'How does checking the last two words before a blank tell you whether to supply a premise or conclusion?',
          'Why are prescriptive "should" choices almost never valid on factual Must-Be-True stems?',
        ],
        transfer: 'Synthesize two overlapping sentences in the stimulus and reject any choice that adds a new comparison, time frame, or extreme quantifier absent from the text.',
        check: {
          prompt: 'Every finalist in the logistics tender holds ISO certification, and no domestic startup in the tender holds ISO certification. Which statement MUST be true?',
          choices: [
            'Zero domestic startups advance to the finalist pool',
            'Every ISO-certified vendor in the tender became a finalist',
            'Most international applicants in the tender failed ISO auditing',
            'Domestic startups should apply for ISO certification next fiscal year',
          ],
          answerIndex: 0,
          rationale: 'By the contrapositive of "Finalist -> ISO certified," lacking ISO certification guarantees not being a finalist, so zero domestic startups in the tender can be finalists.',
        },
      },
      {
        heading: 'Reading Comprehension: Main Idea, Structure & Authorial Attitude',
        keyTerms: ['Passage Roadmap', 'Structural Pivot', 'Synthesis Thesis', 'Attitude Calibration', 'Paragraph Function'],
        content: 'GMAT Focus Reading Comprehension passages span business strategy, economics, natural science, and social history, typically running 200 to 380 words. Effective reading builds a 1-line mental map of each paragraph\'s structural job (e.g., P1 introduces conventional management consensus; P2 presents conflicting empirical field data; P3 proposes a moderated synthesis model) rather than memorizing every embedded date or jargon term. Primary Purpose answers must cover the WHOLE passage without being too narrow (only P2) or too broad (outside scope), and Author Attitude choices must match the exact temperate academic tone—GMAT authors are commonly "qualifiedly supportive" or "analytically skeptical", rarely "outraged" or "unconditionally enthusiastic."',
        examples: [
          'Passage opens with classical inventory theory, notes two empirical failures in P2, and evaluates a hybrid supply-chain framework in P3 -> Primary Purpose: "Evaluate a revised explanation for an operational limitation of a traditional model."',
          'Function question asking why P2 cites a 2019 telecom case study -> Read the sentence immediately before the citation to capture the principle it illustrates.',
        ],
        nonExamples: [
          'Picking a Main Idea choice that accurately summarizes Paragraph 1 while omitting the author\'s main rebuttal in Paragraphs 2–3.',
          'Confusing a cited economist\'s strong critique with the passage author\'s own neutral synthesis.',
          'Selecting an extreme tone word like "scathing ridicule" when the author writes "warrants cautious reconsideration."',
        ],
        misconception: 'Reading every technical detail at equal speed and losing the macro narrative; track structural pivot markers ("Yet", "By contrast", "More recently") to lock in thesis and organization.',
        dataRows: [
          ['Primary Purpose', 'Captures thesis + full multi-paragraph arc', 'Describes only one supporting example or paragraph'],
          ['Paragraph Function', 'Matches verb ("qualify", "illustrate", "rebut")', 'Restates detail without explaining WHY it appears'],
          ['Author Attitude', 'Matches exact moderated academic register', 'Imports extreme emotions absent from prose'],
        ],
        retrieval: [
          'Where in a 3-paragraph GMAT science or business passage does the author\'s real thesis usually crystallize?',
          'How do you check whether a verb like "refute" vs. "qualify" accurately describes an author\'s treatment of an earlier study?',
          'Why should you read the topic sentence around a cited example before answering a Function question?',
        ],
        transfer: 'Jot a 5-word tag per paragraph (View -> Flaw -> New Model) on your scratchpad and verify the lead verb of every Primary Purpose and Function choice.',
        check: {
          prompt: 'When a GMAT passage summarizes a long-standing pricing theory in Paragraph 1, highlights two empirical exceptions in Paragraph 2, and outlines a refined model in Paragraph 3, which primary purpose fits best?',
          choices: [
            'To present an updated analytical approach addressing earlier limits',
            'To catalog historical biography details of early pricing theorists broadly',
            'To argue that empirical pricing studies replace economic modeling',
            'To prove that the traditional theory remains unchallenged in practice',
          ],
          answerIndex: 0,
          rationale: 'A strong primary purpose captures the full three-paragraph arc—moving from an older theory and its empirical limits to a refined explanatory framework—without extreme exaggeration.',
        },
      },
      {
        heading: 'Reading Comprehension: Detail, Inference & Policy Application',
        keyTerms: ['Direct Textual Anchor', 'Paraphrase Verification', 'Unwarranted Comparison', 'Analogical Application', 'Out-of-Scope Trap'],
        content: 'Specific Detail and Inference questions reward disciplined verification over memory recall. Always return to the exact line in the passage anchored by the question\'s keyword, read one sentence above and one sentence below for qualifiers ("only when", "primarily", "except"), and confirm that every clause in the answer choice matches the text. Wrong GMAT RC choices frequently recycle authentic vocabulary from the passage into a distorted causal direction, an unsupported comparison ("more profitable than"), or a detail pulled from the wrong subgroup. Application questions ask which novel business or policy case mirrors a principle from the passage—strip the passage rule into abstract variables before comparing choices.',
        examples: [
          'Passage states Firm A outperformed Firm B strictly in rural depots due to shorter replenishment routes -> Reject "Firm A was more efficient across all regions" (scope distortion).',
          'Application stem: Passage explains that decentralized pricing succeeds only when local managers bear inventory risk -> Match a new franchise scenario pairing local pricing authority with local spoilage accountability.',
        ],
        nonExamples: [
          'Relying on vague memory of passage buzzwords without re-reading the exact qualifier sentence.',
          'Accepting a comparison ("faster than", "the primary cause") when the passage merely mentions two factors without ranking them.',
          'Answering a science or economics RC question using outside MBA coursework rather than passage evidence.',
        ],
        misconception: 'Trusting answer choices packed with verbatim words from the passage; GMAT distractors routinely stitch genuine passage nouns into false relationships or inverted cause-and-effect.',
        dataRows: [
          ['Detail Verification', 'Confirm exact line + surrounding qualifiers', 'Selecting buzzword-rich choice from wrong paragraph'],
          ['Unsupported Comparison', 'Verify passage actually ranks X vs. Y', 'Assuming two listed traits have a stated ranking'],
          ['Passage Inference', 'Small, airtight logical step from text', 'Speculative prediction requiring outside knowledge'],
        ],
        retrieval: [
          'Why do "EXCEPT" detail questions require verifying three true textual statements before picking the unsupported one?',
          'How do you catch a cause-and-effect reversal hidden inside a paraphrase choice?',
          'Why must you ignore real-world business knowledge that contradicts or goes beyond the passage?',
        ],
        transfer: 'Re-read the exact anchor sentence plus its neighbors, check every comparison or extreme modifier, and verify the entire choice rather than only its opening phrase.',
        check: {
          prompt: 'If a passage states that two factors—port congestion and container shortages—contributed to 2022 freight delays without ranking them, why is "Port congestion caused more delays than container shortages" incorrect?',
          choices: [
            'It introduces an unsupported comparison absent from the passage',
            'It contradicts the passage by denying that freight delays happened',
            'It misidentifies the calendar year in which the disruption occurred',
            'It omits mention of maritime insurance regulations entirely',
          ],
          answerIndex: 0,
          rationale: 'GMAT RC treats unstated rankings ("more than", "primarily") as classic unsupported-comparison distractors whenever the text lists factors without comparing their magnitudes.',
        },
      },
    ],
  },
  {
    unit: 3,
    summary: 'Master all 6 Data Insights domains on the GMAT Focus Edition (20 questions in 45 minutes with an on-screen basic calculator): Data Sufficiency (Value & Yes/No), Multi-Source Reasoning, Table Analysis, Two-Part Analysis, and text-accessible Graphics Interpretation.',
    objective: 'Execute crisp AD/BCE sufficiency trees without solving unnecessarily, audit multi-document business datasets accurately, and reconcile joint quantitative and operational constraints.',
    sections: [
      {
        heading: 'Data Sufficiency: Value Questions & Unique-Solution Boundaries',
        keyTerms: ['AD/BCE Decision Grid', 'Unique Single Value', 'Hidden Integer Constraint', 'Equation-to-Unknown Trap', 'Statement Independence'],
        content: 'On the GMAT Focus Edition, Data Sufficiency resides exclusively inside the Data Insights section and tests logical sufficiency rather than full computation. A Value question asks "What is the value of X?" and a statement is sufficient ONLY if it locks X to one single unique value—getting two possible values (such as x = 4 or x = -4 from x^2 = 16) is NOT sufficient. Always evaluate Statement (1) alone first: if sufficient, eliminate B, C, E (leaving A or D); if insufficient, eliminate A and D (leaving B, C, E). Crucially, wipe Statement (1) from your mind when testing Statement (2) alone, and watch for hidden business constraints—counts of employees, tickets, or whole units must be nonnegative integers, which can make a single linear equation like 7x + 11y = 50 uniquely solvable!',
        examples: [
          'Question: What is the price of one monitor? (1) 2 monitors + 3 keyboards = $900 (insufficient). (2) 4 monitors + 6 keyboards = $1,800 (exact multiple of (1), so combined (1)+(2) STILL insufficient -> E!).',
          'Question: How many $7 notebooks and $11 binders were bought if total cost was $50 and at least one of each was bought? Only x = 4, y = 2 works in positive integers -> 1 equation IS sufficient!',
        ],
        nonExamples: [
          'Carrying facts from Statement (1) over into your test of Statement (2) alone.',
          'Assuming two linear equations always give a unique solution without checking whether one is a scalar multiple of the other.',
          'Solving for exact decimals when simply confirming a unique solution exists saves 60 seconds.',
        ],
        misconception: 'Assuming "1 equation with 2 variables is never sufficient" or "2 equations with 2 variables is always sufficient"; integer word-problem constraints can make 1 equation sufficient while dependent multiples make 2 equations insufficient.',
        dataRows: [
          ['Value Sufficiency Rule', 'Exactly ONE unique numeric value', 'Two or more candidate values (e.g., +/-4)'],
          ['Dependent Linear Pair', 'Check if Eq 2 = k * Eq 1 -> Insufficient (E)', 'Assuming 2 equations automatically yield C'],
          ['Integer Word Constraint', 'Test positive-integer pairs before rejecting', 'Declaring ax + by = c insufficient blindly'],
        ],
        retrieval: [
          'What does the AD/BCE grid eliminate immediately after evaluating Statement (1)?',
          'Why is finding 2x + 3y = 18 sufficient if the question asks for 6x + 9y?',
          'How can a quadratic equation (x - 5)(x + 2) = 0 become sufficient when x represents a count of items?',
        ],
        transfer: 'Simplify the question stem BEFORE touching Statements (1) and (2), write AD/BCE on your scratchpad, and test for scalar multiples or hidden integer limits.',
        check: {
          prompt: 'To find the value of integer n, Statement (1) gives n^2 = 25 and Statement (2) gives n > 0. Which Data Sufficiency verdict is correct?',
          choices: [
            'Both statements together suffice, neither alone (C)',
            'Statement (1) alone suffices because squaring pins n directly to positive 5 (A)',
            'Statement (2) alone suffices because positive integers stay strictly bounded (B)',
            'Statements (1) and (2) combined remain insufficient to lock a single value (E)',
          ],
          answerIndex: 0,
          rationale: 'Statement (1) allows two values (n = 5 or n = -5), and Statement (2) allows infinitely many positive integers; combined, only n = 5 survives, giving C.',
        },
      },
      {
        heading: 'Data Sufficiency: Yes/No Logic & Counterexample Testing',
        keyTerms: ['Definite Yes or Definite No', 'YES + NO = Insufficient', 'Boundary Case Testing', 'Sign & Zero Checks', 'Reframing Inequality Stems'],
        content: 'Yes/No Data Sufficiency questions cause the highest error rates when test-takers confuse a "Definite No" with "Insufficient." If a statement proves the answer is ALWAYS "No" for every valid case, that statement IS 100% SUFFICIENT—just as sufficient as an "Always Yes"! A statement is insufficient ONLY when you can construct at least one valid case giving "Yes" AND at least one valid case giving "No." When testing inequalities or signs (e.g., "Is xy > 0?"), systematically probe negative numbers, zero, proper fractions, and positive integers to hunt for a split (one Yes, one No) quickly.',
        examples: [
          'Stem: Is integer k even? Statement (1): k = 2m + 1 for integer m. This forces k to be ALWAYS odd -> Definite NO -> SUFFICIENT!',
          'Stem: Is x > x^2? (1) x < 1. Test x = 1/2 (1/2 > 1/4 -> YES) and x = -2 (-2 > 4 -> NO). Both YES and NO occur -> INSUFFICIENT.',
        ],
        nonExamples: [
          'Marking a statement insufficient because it proves the answer to the stem is "No."',
          'Testing only positive integers (2, 3, 4) when the stem says "number x" instead of "positive integer x."',
          'Stopping after two "Yes" examples without actively trying to break the pattern with zero, negatives, or fractions.',
        ],
        misconception: 'Treating a Definite NO answer as "not sufficient"; in GMAT Data Sufficiency, Always YES and Always NO are equally sufficient—only a mixed YES/NO split is insufficient.',
        dataRows: [
          ['Always YES', 'Sufficient', 'No contradiction across any valid value'],
          ['Always NO', 'Sufficient', 'Confusing "No" with "Insufficient"'],
          ['Sometimes YES, Sometimes NO', 'Insufficient', 'Stopping after testing only positive integers'],
        ],
        retrieval: [
          'Why is "Is p > 10?" answered sufficiently by "p = 4"?',
          'Which specific test values break "Is x^3 > x?" when Statement (1) only says x > -2?',
          'How do you simplify "Is a/b > 1?" safely when you do not know whether b is positive or negative?',
        ],
        transfer: 'Actively play devil\'s advocate on every Yes/No statement: once you find a YES case, immediately try zero, negatives, and fractions to see if a NO case exists.',
        check: {
          prompt: 'Question: Is real number x greater than 0? Statement (1) says x^3 < 0. What is the sufficiency verdict for Statement (1) alone?',
          choices: [
            'Sufficient, because it proves the answer is definitely No',
            'Insufficient, because the statement gives a negative answer rather than Yes',
            'Insufficient, because x could be a negative fraction or negative integer',
            'Sufficient only if Statement (2) also specifies that x is an integer',
          ],
          answerIndex: 0,
          rationale: 'Because x^3 < 0 holds if and only if x < 0, the answer to "Is x > 0?" is ALWAYS No—and a definite No is fully sufficient in GMAT Data Sufficiency.',
        },
      },
      {
        heading: 'Multi-Source Reasoning: Cross-Document Audit & Policy Synthesis',
        keyTerms: ['Tab-Role Indexing', 'Cross-Tab Reconciliation', 'Exception Clauses', 'Cost-Benefit Tradeoff', 'Contradiction Detection'],
        content: 'Multi-Source Reasoning (MSR) simulates real executive analysis by splitting information across two or three short tabs—typically an email thread, a policy memo with threshold rules, and a financial or operational data table. Do not attempt to memorize every figure on first pass; instead build a rapid Tab Index noting WHAT kind of data lives in each tab (Tab 1: executive goal & deadline; Tab 2: eligibility thresholds & penalty clauses; Tab 3: regional cost table). Almost every MSR question requires pulling a constraint from one tab and testing it against a number in another tab—and high-difficulty items hinge on footnotes, exception clauses ("unless volume exceeds 500 units"), or conflicting assumptions between two managers.',
        examples: [
          'Tab 1 memo requires supplier lead time <= 10 days and defect rate < 1.5%; Tab 2 email waives the defect threshold for prototypes; Tab 3 table lists 4 vendors -> check BOTH the base rule and prototype waiver.',
          'Reconciling a CFO email claiming 15% savings with a Tab 3 table showing a hidden $40,000 switching fee that wipes out Year-1 net savings.',
        ],
        nonExamples: [
          'Reading only the data table and missing a crucial eligibility exception buried in the second email.',
          'Confusing one manager\'s optimistic projection with an agreed corporate policy rule.',
          'Doing lengthy full-table arithmetic before checking which rows are already disqualified by Tab 1 constraints.',
        ],
        misconception: 'Spending four minutes reading every single number in all three tabs before looking at Question 1; map tab roles in 60 seconds and pull exact numbers on demand.',
        dataRows: [
          ['First 60 Seconds', 'Index each tab\'s role & footnote rules', 'Memorizing raw cells before seeing the stem'],
          ['Cross-Tab Constraint', 'Filter rows using Tab 1/2 rules first', 'Calculating metrics for disqualified options'],
          ['Manager Disagreement', 'Tag who believes what + cited metric', 'Treating one email opinion as universal fact'],
        ],
        retrieval: [
          'Why should you check footnotes and parenthetical exceptions before computing MSR totals?',
          'How do you tell when two managers disagree on goals versus disagreeing on underlying facts?',
          'What order of filtering saves the most time when evaluating 5 proposals against 3 constraints?',
        ],
        transfer: 'Map each tab\'s title and constraint rules in 60 seconds, filter out rule-violating rows first, and verify every "Yes/No" assertion against ALL relevant tabs.',
        check: {
          prompt: 'Tab 1 caps vendor bids at $120,000 and mandates delivery within 14 days; Tab 2 grants a $15,000 cap extension strictly for recycled materials. Which vendor bid is eligible?',
          choices: [
            '$132,000 recycled bid arriving in 12 days',
            '$130,000 standard-material bid delivering in 10 days',
            '$118,000 recycled-material bid delivering in 17 days',
            '$140,000 recycled-material bid delivering in 11 days',
          ],
          answerIndex: 0,
          rationale: 'Recycled materials raise the cost cap to $135,000 without relaxing the 14-day delivery limit; only $132,000 with 12-day delivery satisfies both tabs.',
        },
      },
      {
        heading: 'Table Analysis: Sorting, Medians, Margin Ratios & Thresholds',
        keyTerms: ['Column-Sort Strategy', 'Median Position Index', 'Ratio vs. Raw Total', 'Compound Filter', 'On-Screen Calculator Discipline'],
        content: 'Table Analysis presents a multi-column business dataset with sortable columns and asks you to verify quantitative claims (typically True/False or Yes/No). Because sorting is instant on the GMAT Focus interface, choose the SINGLE sort column that directly resolves each statement: sort by the target metric to locate the median cleanly (position (N+1)/2 for odd N, average of N/2 and N/2+1 for even N), sort by a categorical column to isolate one region or product tier, or sort by a threshold column to count qualifying rows instantly. Watch carefully for column units (thousands vs. millions, percent vs. absolute dollars) and never assume the row with the largest revenue also has the highest profit margin (Profit / Revenue).',
        examples: [
          'For an 11-row table sorted by Operating Cost, Row 6 is the exact median—no calculator needed.',
          'Checking whether every store with > $4M sales also exceeds 15% margin: sort by Sales descending and scan ONLY the rows above $4M for a single counterexample below 15%.',
        ],
        nonExamples: [
          'Computing the arithmetic mean of 15 rows when the statement asks strictly for the median.',
          'Ignoring header units like "(in $ thousands)" when comparing against a $1.2 million threshold.',
          'Checking all 15 rows manually when sorting puts all qualifying candidates cleanly at the top.',
        ],
        misconception: 'Equating the highest raw dollar profit with the highest profit margin percentage; always check whether the stem asks for raw difference or ratio (Profit / Revenue).',
        dataRows: [
          ['Median of N Rows', 'Sort column -> pick (N+1)/2 or avg middle two', 'Averaging all N values when median is asked'],
          ['Universal Claim ("All X...")', 'Sort by X -> hunt for ONE counterexample', 'Verifying every row in unsorted order'],
          ['Unit Header Trap', 'Read "(in $000s)" or "(%)" before comparing', 'Comparing raw digits across mixed scales'],
        ],
        retrieval: [
          'In a 14-row sorted table, which two row positions determine the median?',
          'How can sorting by a single column disprove "Every region with > 20 stores achieved > 12% growth" in 5 seconds?',
          'Why can a row rank #1 in revenue growth percentage yet rank #5 in dollar revenue growth?',
        ],
        transfer: 'Read column headers and units first, pick the single sharpest sort key for the claim, and use estimation before touching the on-screen calculator.',
        check: {
          prompt: 'A 9-branch table lists quarterly net profits (in $ thousands): 42, 55, 61, 68, 74, 80, 95, 110, 290. What is the median quarterly profit?',
          choices: [
            '$74,000',
            '$97,222 from averaging all nine branch figures including the outlier',
            '$77,000 from averaging the fifth and sixth sorted branch values',
            '$68,000 from selecting the fourth sorted position instead of fifth',
          ],
          answerIndex: 0,
          rationale: 'For 9 sorted observations, the median sits at position (9 + 1)/2 = 5, which is 74 in $ thousands = $74,000, unaffected by the $290,000 outlier.',
        },
      },
      {
        heading: 'Two-Part Analysis: Joint Equations & Paired Resource Decisions',
        keyTerms: ['Simultaneous Target Pair', 'Linked Decision Tradeoff', 'Substitution Back-Solve', 'Constraint Matrix', 'Quantitative-Verbal Hybrid'],
        content: 'Two-Part Analysis (TPA) presents a short quantitative or logical business problem whose solution requires selecting TWO interdependent values—such as Investment A and Investment B, Speed 1 and Speed 2, or a Policy Action and its Guaranteed Consequence—from a shared list of options. Quantitative TPA items often reduce to a single linear or ratio equation in two unknowns (e.g., 0.06x + 0.10y = 840) where you test the discrete answer choices rather than chasing infinitely many continuous solutions! Verbal/logical TPA items often require pairing a stated goal with a mechanism and verifying that BOTH parts satisfy every constraint simultaneously without contradicting each other.',
        examples: [
          'A portfolio blends Bond X (5% yield) and Bond Y (8% yield) for $10,000 total to earn exactly $680: 0.05x + 0.08(10000 - x) = 680 -> 0.03x = 120 -> x = $4,000, y = $6,000.',
          'Paired logic: Selecting ONE assumption that strengthens Plan A AND ONE assumption that weakens Plan B from the same 5 statements.',
        ],
        nonExamples: [
          'Swapping Column 1 and Column 2 values (e.g., putting Bond Y\'s amount under Bond X).',
          'Solving for continuous variables without checking which exact pair exists inside the provided option list.',
          'Evaluating Part 1 and Part 2 independently when the prompt links them via a fixed total or shared budget.',
        ],
        misconception: 'Assuming a single equation with two unknowns in Two-Part Analysis is unsolvable; because both answers must come from the 5–6 listed choices, testing the ratio constraint pins down the unique valid pair.',
        dataRows: [
          ['1 Equation, 2 Columns', 'Express y in terms of x and match listed pair', 'Stalling because a second equation is absent'],
          ['Column Swap Protection', 'Double-check label of Col 1 vs. Col 2 last', 'Reversing x and y when entering answers'],
          ['Logical Paired Criteria', 'Verify each column\'s exact directional verb', 'Picking two statements with the same direction'],
        ],
        retrieval: [
          'Why is substituting each candidate x from the table into y = Total - x often faster than full algebraic manipulation?',
          'How do you verify a weighted-average TPA pair mentally using alligation distances?',
          'What is the most common careless error on Two-Part Analysis once the math is done?',
        ],
        transfer: 'Write the single linking equation between Column 1 and Column 2, solve or back-solve against the discrete option set, and verify column labels before locking in.',
        check: {
          prompt: 'A fund splits $20,000 between Treasury bills paying 4% and corporate bonds paying 9% to earn exactly $1,300 in annual interest. What exact allocation achieves $1,300?',
          choices: [
            '$10,000 each in bills and bonds',
            '$12,000 allocated to Treasury bills and $8,000 to corporate bonds',
            '$8,000 allocated to Treasury bills and $12,000 to corporate bonds',
            '$14,000 allocated to Treasury bills and $6,000 to corporate bonds',
          ],
          answerIndex: 0,
          rationale: 'Setting 0.04x + 0.09(20000 - x) = 1300 gives 1800 - 0.05x = 1300, so 0.05x = 500 and x = $10,000 in each asset ($400 + $900 = $1,300).',
        },
      },
      {
        heading: 'Text-Accessible Graphics Interpretation: Trends, Correlation & Spread',
        keyTerms: ['Dual-Axis Scale Trap', 'Slope vs. Level', 'Correlation vs. Causation', 'Outlier Leverage', 'Distribution Skewness'],
        content: 'Graphics Interpretation tests your ability to read quantitative relationships from structured summaries of scatterplots, trend lines, stacked bars, and distributions—all fully accessible through precise coordinate and summary tables. Always inspect axis labels, starting baselines (a truncated y-axis exaggerates visual slope), and units before computing slopes or percent changes. Remember core statistical diagnostics: positive linear correlation (r > 0) does NOT prove causation; a right-skewed distribution (long upper tail, such as executive incomes) pulls the mean strictly ABOVE the median; and adding a constant to every data point shifts the mean and median by that constant while leaving standard deviation completely unchanged.',
        examples: [
          'Quarterly revenue grows from $40M in Q1 to $52M in Q4 -> linear slope = +$4M per quarter across 3 intervals, and total percent growth = (52 - 40)/40 = +30%.',
          'A scatterplot of ad spend vs. conversions shows r = +0.86 with one outlier doubling spend for minimal gain -> removing that outlier strengthens the linear fit among typical campaigns.',
        ],
        nonExamples: [
          'Reading a stacked bar segment\'s top edge as its standalone value instead of subtracting the lower segment\'s height.',
          'Confusing a slowing growth rate (positive but flatter slope) with an actual decline in total level.',
          'Claiming a steep trend on a graph whose y-axis starts at 90 represents a massive percentage jump.',
        ],
        misconception: 'Assuming a downward-sloping line on a "Quarterly Growth Rate (%)" chart means total revenue is falling; as long as the growth rate remains positive (e.g., +8% slowing to +4%), total revenue is still rising.',
        dataRows: [
          ['Growth Rate vs. Total Level', 'Positive slowing rate still increases total level', 'Confusing falling % growth with falling revenue'],
          ['Mean vs. Median Skew', 'Right-skew -> Mean > Median; Left -> Mean < Median', 'Assuming mean always equals median'],
          ['Constant Shift (+c)', 'Mean & median +c; SD unchanged', 'Scaling SD when a flat bonus is added to all'],
        ],
        retrieval: [
          'How does multiplying every data value by 1.10 change both the mean and the standard deviation?',
          'Why must you subtract the bottom layer height when reading a middle segment of a stacked bar chart?',
          'What is the difference between a steep slope (dollars/year) and a high percentage growth rate?',
        ],
        transfer: 'Verify axis units, baseline zero, and whether the metric is a raw level or a rate of change before computing any slope, ratio, or distribution comparison.',
        check: {
          prompt: 'If a firm gives every employee a flat $2,000 salary raise, how do the company\'s mean salary and salary standard deviation change?',
          choices: [
            'Mean increases by $2,000; standard deviation stays unchanged',
            'Both mean and standard deviation increase by $2,000 equally',
            'Mean stays unchanged; standard deviation increases by $2,000',
            'Both mean and standard deviation scale upward by 10% together',
          ],
          answerIndex: 0,
          rationale: 'Adding a uniform constant shifts every observation and the mean upward by $2,000 while preserving all pairwise distances from the mean, leaving standard deviation unchanged.',
        },
      },
    ],
  },
];

function buildGmatDiagrams(chapters) {
  const specs = [
    [1, 0, 'GMAT Quant Number-Properties & Prime-Factor Decision Tree', 'Text-accessible structural decision tree mapping integer divisibility, divisor counts, GCF/LCM, and remainder patterns.', [
      'Factor n into primes (p1^a * p2^b...) -> Divisor count = (a+1)(b+1)... | Perfect square iff all exponents even.',
      'Shared divisibility by a and b -> Must divide by LCM(a, b) (max exponents), NOT raw product a*b.',
      'Remainders: n = qd + r (0 <= r < d) -> List small candidates matching both divisors to find cycle period LCM(d1, d2).',
    ]],
    [1, 4, 'GMAT Quant Rate, Combined-Work & Mixture Alligation Matrix', 'Text-accessible comparison matrix separating equal-distance harmonic averages, additive work rates, and mixture balance ratios.', [
      'Equal-Distance Round Trip -> Average Speed = 2*r1*r2/(r1 + r2), always weighted closer to the slower speed.',
      'Combined Work -> Add hourly rates (1/A + 1/B = 1/Total), subtracting only for opposing drain/undo rates.',
      'Mixture / Weighted Average -> Volume ratio = inverse distance from target blend (|High - Avg| : |Avg - Low|).',
    ]],
    [2, 0, 'GMAT Verbal Critical Reasoning Premise-Gap & Task Router', 'Text-accessible flowchart mapping all 6 GMAT Focus Critical Reasoning task families to their exact verification test.', [
      'Necessary Assumption -> Run Negation Test (logical opposite destroys conclusion).',
      'Strengthen / Weaken / Evaluate -> Target rival cause, reverse causality, or plan backfire; Evaluate uses Yes/No Variance Test.',
      'Paradox / Boldface / Inference -> Reconcile BOTH facts (Paradox) | Tag Author vs. Critic role (Boldface) | Deductive scope discipline (Inference).',
    ]],
    [2, 4, 'GMAT Verbal Reading Comprehension 3-Paragraph Structural Compass', 'Text-accessible passage roadmap isolating thesis pivots, paragraph function verbs, and distractor traps.', [
      'P1 Context / Old Consensus -> Spot contrast pivot ("Yet", "However") signaling Author\'s Controlling Thesis.',
      'P2 Evidence / Empirical Tension -> Read sentence before citations to lock in Function questions.',
      'P3 Synthesis / Implications -> Match Primary Purpose across ALL paragraphs and reject unsupported comparisons.',
    ]],
    [3, 0, 'GMAT Data Insights AD/BCE Sufficiency Tree (Value vs. Yes/No)', 'Text-accessible decision tree illustrating exact AD/BCE elimination for both Value and Yes/No Data Sufficiency items.', [
      'Step 1: Simplify stem -> Test Statement (1) ALONE -> Sufficient => A or D | Insufficient => B, C, or E.',
      'Step 2: Forget Statement (1) -> Test Statement (2) ALONE -> Lock A/D or B/(C,E).',
      'Value = 1 unique number | Yes/No = Always YES OR Always NO are BOTH sufficient; only mixed YES/NO is insufficient.',
    ]],
    [3, 2, 'GMAT Data Insights MSR, Table & Two-Part Execution Workflow', 'Text-accessible workflow connecting cross-tab rule indexing, single-column table sorting, and discrete pair solving.', [
      'Multi-Source Reasoning -> 60-sec Tab Role Index -> Filter disqualified rows by footnote rules BEFORE calculating.',
      'Table Analysis -> Read units header -> Sort by 1 sharpest column -> Median at (N+1)/2 or hunt 1 counterexample.',
      'Two-Part Analysis -> Write 1 linking equation -> Match exact discrete pair from options -> Double-check Col 1 vs. Col 2.',
    ]],
  ];

  const diagrams = [];
  const diagramPlacements = [];
  specs.forEach(([unitNum, secIdx, title, altText, textLines], idx) => {
    const ch = chapters[unitNum - 1];
    const sec = ch.sections[secIdx];
    const id = `gmat-diag-0${idx + 1}`;
    diagrams.push({
      id,
      domainId: GMAT_UNITS[unitNum - 1].id,
      chapterId: ch.id,
      title,
      altText,
      textAlternative: textLines.join(' | '),
      caption: `Text-first GMAT Focus strategy reference for ${ch.shortTitle}.`,
      accessibleTextOnly: true,
      references: unitReferences(unitNum),
    });
    diagramPlacements.push({
      id: `gmat-diag-place-0${idx + 1}`,
      diagramId: id,
      chapterId: ch.id,
      sectionId: sec.id,
      placement: 'after-table',
    });
  });

  return { diagrams, diagramPlacements };
}

module.exports = { GMAT_CHAPTER_SPECS, buildGmatDiagrams };
