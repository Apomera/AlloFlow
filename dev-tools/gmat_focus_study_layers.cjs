'use strict';

// Study layers for GMAT Focus Edition Native Learning Library (gmat-focus-foundation-pilot-learning-library):
// 6 quickReference, 30 glossary, 6 misconceptionRemediationPlaybooks,
// 4 unscored GMAT Focus Strategy workshops, 18 flashcards (back >= 80c),
// 6 memoryAids, 18 topicDiagnosticRoutes, 9 studySessionPlans, 6 spacedReviewPlans,
// 3 unitReviewRoutes, 3 reviewLadders, 3 timed practiceForms.

const {
  GMAT_STRUCTURE_URL,
  GMAT_QUANT_URL,
  GMAT_VERBAL_URL,
  GMAT_DI_URL,
  GMAT_SCORES_URL,
  GMAT_UNITS,
  TOPIC_SPECS,
  unitReferences,
} = require('./gmat_focus_blueprint.cjs');

function chId(unitNum) {
  return `gmat-ch-${String(unitNum).padStart(2, '0')}`;
}

function unitId(unitNum) {
  return GMAT_UNITS[unitNum - 1].id;
}

function buildGmatStudyLayers(chapters, items) {
  // 1. Quick Reference Cards (6 — 2 per GMAT Focus section)
  const quickReference = [
    {
      id: 'gmat-qr-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Quant Quick Reference A: Number Properties, Percents & Algebra',
      formulas: [
        'Divisors: if n = p1^a * p2^b, count = (a+1)(b+1); GCF*LCM = a*b; Remainder: n = qd + r (0 <= r < d).',
        'Successive Percent: Final = Start*(1 + r1)*(1 + r2); Identities: (x+y)^2 = x^2 + 2xy + y^2; x^2 - y^2 = (x+y)(x-y).',
      ],
      decisionRules: [
        'Never divide an equation by variable x without checking x = 0; never cross-multiply an inequality by an unknown-sign variable.',
        'Test all 4 GMAT number zones (negatives, -1/2, +1/2, integers > 1) whenever "positive integer" is omitted.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'gmat-qr-02',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Quant Quick Reference B: Rates, Mixtures, Sets & Probability',
      formulas: [
        'Equal-Distance Avg Speed = 2*r1*r2/(r1 + r2); Combined Work: 1/T = 1/A + 1/B; Weighted Avg ratio = inverse distances.',
        '2-Set Total = A + B - Both + Neither; At-Least-One Probability = 1 - P(none); C(n, r) = n! / [r!(n-r)!].',
      ],
      decisionRules: [
        'Build a 2x2 table whenever two binary attributes intersect, and apply 1 - P(none) for every "at least one" probability prompt.',
        'Check whether roles are distinct (permutations) or unordered (combinations) before computing arrangements.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'gmat-qr-03',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Verbal Quick Reference A: Critical Reasoning Blueprint',
      formulas: [
        'Assumption: Logical Negation of answer destroys Conclusion | Evaluate: Yes -> Strengthens, No -> Weakens (Variance Test).',
        'Causal Weaken: Rival cause, Reverse causality, or Cause without Effect | Paradox: One new fact reconciles BOTH truths.',
      ],
      decisionRules: [
        'Always accept stated stimulus facts as true; attack or defend the logical bridge between premise and conclusion.',
        'On Boldface questions, tag ownership (Author vs. Critic) and role (Evidence vs. Conclusion) independently for each boldface.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'gmat-qr-04',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Verbal Quick Reference B: Reading Comprehension & Inference',
      formulas: [
        'Passage Map: P1 Old View/Context -> Contrast Pivot ("Yet"/"However") -> Author Thesis -> Evidence -> Synthesis.',
        'Inference Rule: Combine 2 stimulus facts strictly within stated quantifiers ("some" = at least 1, never implies "not all").',
      ],
      decisionRules: [
        'Return to the exact anchor line + neighboring qualifiers for every Detail stem; reject unsupported rankings ("more than").',
        'Match Primary Purpose across ALL paragraphs and calibrate Author Attitude to temperate academic language.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'gmat-qr-05',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Data Insights Quick Reference A: Data Sufficiency (AD/BCE)',
      formulas: [
        'Value DS: Exactly 1 unique number = Sufficient (2 roots = Insufficient) | Yes/No DS: Always YES or Always NO = Sufficient.',
        'AD/BCE Tree: Stmt (1) Suff -> {A, D}; Stmt (1) Insuff -> {B, C, E}; NEVER leak Stmt (1) into testing Stmt (2) alone.',
      ],
      decisionRules: [
        'Check for dependent linear multiples (2x + 4y = 10 and x + 2y = 5 give E, not C) and positive-integer count constraints.',
        'On Yes/No stems, actively try to build one YES case and one NO case using zero, negatives, and fractions.',
      ],
      references: unitReferences(3),
    },
    {
      id: 'gmat-qr-06',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Data Insights Quick Reference B: MSR, Tables, TPA & Graphics',
      formulas: [
        'Sorted Table Median: Pos (N+1)/2 (odd N) or avg of N/2 and N/2+1 (even N); Shift +c -> Mean +c, SD unchanged.',
        'Right-Skewed Distribution (high outlier) -> Mean > Median; Growth Rate > 0 (even slowing) -> Total Level still rising.',
      ],
      decisionRules: [
        'Index MSR tab roles and footnote exceptions in 60 seconds; filter disqualified rows before running calculator arithmetic.',
        'Verify column labels on Two-Part Analysis and read unit headers ("in $000s") on every Table and Graphics prompt.',
      ],
      references: unitReferences(3),
    },
  ];

  // 2. Glossary (30 terms — 10 per section)
  const glossarySpecs = [
    [1, 'Prime Factorization', 'Unique decomposition of any integer > 1 into prime powers, revealing divisor counts, GCF, LCM, and squareness.'],
    [1, 'Divisor Count Formula', 'Product of (exponent + 1) across all prime factors of an integer, counting every positive divisor including 1 and itself.'],
    [1, 'Modular Remainder', 'Nonnegative integer r in n = qd + r (0 <= r < d) left after dividing integer n by positive divisor d.'],
    [1, 'Successive Percent Multiplier', 'Product (1 + r1)(1 + r2) computing exact cumulative change across sequential markups, discounts, or growth periods.'],
    [1, 'Difference of Squares', 'Algebraic identity x^2 - y^2 = (x + y)(x - y) enabling rapid factoring and mental arithmetic without expansion.'],
    [1, 'Critical-Point Sign Chart', 'Number-line interval test locating where factored quadratic or rational expressions switch between positive and negative.'],
    [1, 'Harmonic Mean Speed', 'Equal-distance round-trip average speed 2*r1*r2 / (r1 + r2), always strictly below the simple arithmetic midpoint.'],
    [1, 'Alligation Seesaw Rule', 'Weighted-average shortcut setting component quantities inversely proportional to their distances from the blended target.'],
    [1, '2x2 Contingency Matrix', 'Four-cell grid with row and column totals organizing two overlapping binary categories without Venn-diagram ambiguity.'],
    [1, 'Complementary Probability', 'Identity P(at least one) = 1 - P(none) eliminating multi-case enumeration on compound probability problems.'],
    [2, 'Necessary Assumption', 'Unstated premise logically required for an argument to stand; confirmed when its logical negation collapses the conclusion.'],
    [2, 'Negation Test', 'Logical diagnostic reversing a candidate assumption to verify whether the author\'s conclusion breaks down without it.'],
    [2, 'Reverse Causality', 'Causal flaw in which observed correlation results from the purported effect actually driving the purported cause.'],
    [2, 'Variance Test (Evaluate)', 'Two-way check confirming a valid Evaluate question strengthens the plan on one answer and weakens it on the opposite answer.'],
    [2, 'Discrepancy Resolution', 'New factual premise demonstrating how two seemingly contradictory stimulus facts coexist simultaneously without error.'],
    [2, 'Boldface Structural Role', 'Classification of highlighted sentences strictly by argumentative function (evidence, rival claim, sub-conclusion, main conclusion).'],
    [2, 'Contrapositive Inference', 'Logically equivalent reversal of "If P then Q" into "If not Q then not P", valid on Must-Be-True questions.'],
    [2, 'Structural Pivot Marker', 'Contrast transition ("Yet", "However", "Nevertheless") separating background consensus from the passage author\'s actual thesis.'],
    [2, 'Unsupported Comparison Trap', 'Reading Comprehension distractor asserting a ranking ("more than", "primary") when the passage lists factors without ranking them.'],
    [2, 'Scope Distortion', 'Verbal distractor stretching a bounded local or conditional claim into an unsupported universal absolute.'],
    [3, 'AD/BCE Decision Grid', 'Systematic Data Sufficiency elimination framework isolating {A, D} or {B, C, E} immediately after testing Statement (1).'],
    [3, 'Definite-No Sufficiency', 'Rule that proving a Yes/No Data Sufficiency stem is ALWAYS No is 100% sufficient—identical in sufficiency to Always Yes.'],
    [3, 'Dependent Linear Pair', 'Two equations where one is a scalar multiple of the other, adding zero new algebraic information (typically yielding E).'],
    [3, 'Integer Constraint Sufficiency', 'Word-problem restriction requiring nonnegative whole counts, occasionally making a single two-variable linear equation uniquely solvable.'],
    [3, 'Tab-Role Indexing', 'First-minute Multi-Source Reasoning map recording each tab\'s scope and exception clauses before solving individual questions.'],
    [3, 'Single-Sort Threshold Audit', 'Table Analysis technique sorting by one decisive column to expose medians or single counterexamples immediately.'],
    [3, 'Margin vs. Raw Profit', 'Distinction between percentage profitability (Profit / Revenue) and raw dollar surplus when ranking business units.'],
    [3, 'Discrete-Pair Back-Solving', 'Two-Part Analysis method substituting listed option pairs into a single linking equation to pin down the unique match.'],
    [3, 'Rate-of-Change vs. Level', 'Graphical distinction recognizing that a declining positive growth rate still raises the underlying total level.'],
    [3, 'Shift vs. Scale Variance', 'Statistical rule that adding a flat constant leaves standard deviation unchanged while multiplying scales SD proportionally.'],
  ];
  const glossary = glossarySpecs.map(([u, term, definition], idx) => ({
    id: `gmat-gl-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(u),
    chapterId: chId(u),
    term,
    definition,
    references: unitReferences(u),
  }));

  // 3. Misconception Remediation Playbooks (6)
  const misconceptionRemediationPlaybooks = [
    {
      id: 'gmat-pb-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Fixing Four-Zone Number Traps & Inequality Sign Flips',
      misconception: 'Testing only positive integers (2, 3, 4) on algebra/inequality stems and cross-multiplying inequalities by unknown-sign variables.',
      diagnosticSignal: 'Missing fraction reversals (x^2 < x for 0 < x < 1) or dropping x = 0 roots.',
      steps: [
        'Check whether the stem explicitly says "positive integer"; if not, test -2, -1/2, 0, +1/2, and +2.',
        'Never multiply or divide an inequality by variable x unless x\'s sign is strictly proven.',
        'Move all terms to one side, factor, and build a critical-point sign chart.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'gmat-pb-02',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Eliminating Percent-Base, Average-Speed & Probability Double-Count Errors',
      misconception: 'Reversing +20% with -20%, averaging round-trip speeds linearly, or adding probabilities on "at least one" stems.',
      diagnosticSignal: 'Consistent near-miss distractor traps on business word problems.',
      steps: [
        'Write exact decimal multipliers (1.20x, 0.80x) and divide by (1 + r) to recover an original base.',
        'Compute Average Speed strictly as Total Distance / Total Time (harmonic mean for equal legs).',
        'Translate every "at least one" probability into 1 - P(none) before multiplying.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'gmat-pb-03',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Separating Necessary Assumptions from Extreme "Helper" Distractors',
      misconception: 'Picking sweeping choices that guarantee the conclusion instead of quiet necessary bridges verified by negation.',
      diagnosticSignal: 'Narrowing CR Assumption items to two finalists and picking the bolder, less defensible statement.',
      steps: [
        'Underline the exact main conclusion and spot the new term or causal leap not stated in premises.',
        'Logically negate both finalists ("all" <-> "not all", "will" <-> "will not").',
        'Select strictly the choice whose negation shatters the conclusion.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'gmat-pb-04',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Neutralizing RC Buzzword Paraphrase & Unsupported Comparison Traps',
      misconception: 'Selecting Reading Comprehension choices packed with familiar passage vocabulary that subtly invent rankings or flip causation.',
      diagnosticSignal: 'Missing Detail/Inference stems despite recalling the passage topic accurately.',
      steps: [
        'Return to the exact anchor sentence plus one sentence before and after before judging choices.',
        'Audit every comparative word ("more", "only", "primarily") for explicit textual proof.',
        'Match Primary Purpose verbs to ALL paragraphs rather than a single vivid example.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'gmat-pb-05',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Preventing Data Sufficiency Statement-Leakage & Definite-No Errors',
      misconception: 'Carrying Statement (1) mentally into Statement (2) alone, or marking an "Always No" statement insufficient.',
      diagnosticSignal: 'Choosing C when B is already sufficient, or choosing E when a Yes/No statement proves Always No.',
      steps: [
        'Write AD/BCE on scratchpad and simplify the stem algebraically before touching Statement (1).',
        'Physically cover Statement (1) when testing Statement (2) alone.',
        'Confirm whether a Yes/No statement allows BOTH a YES and a NO case; Always No = Sufficient.',
      ],
      references: unitReferences(3),
    },
    {
      id: 'gmat-pb-06',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Defeating Data Insights Unit Headers, Rate-vs-Level & Column Swaps',
      misconception: 'Skipping "(in $ thousands)" headers, confusing slowing positive growth with falling revenue, or swapping Two-Part columns.',
      diagnosticSignal: 'Correct calculation method ruined by 10x unit mismatch or inverted column entry.',
      steps: [
        'Circle axis/table units and footnote exceptions before performing a single calculation.',
        'Sort Table Analysis by ONE decisive column to locate exact medians or counterexamples.',
        'Double-check Column 1 vs. Column 2 headings right before clicking submit on Two-Part Analysis.',
      ],
      references: unitReferences(3),
    },
  ];

  // 4. Four Unscored GMAT Focus Strategy Workshops (unique planningFrame/successCriteria/sampleOutline)
  const constructedResponseWorkshops = [
    {
      id: 'gmat-ws-01',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Workshop 1: Data Sufficiency AD/BCE Decision Tree',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 25,
      prompt: 'Design and apply a zero-leakage AD/BCE sufficiency protocol across three contrasting business DS cases (one Value quadratic, one Integer-Constraint word problem, and one Yes/No inequality) without performing unnecessary full arithmetic.',
      taskParts: [
        '(a) Simplify each question stem into its minimal algebraic or logical target before reading Statement (1)',
        '(b) Execute the AD/BCE branch split cleanly while isolating Statement (2) from Statement (1) memory leakage',
        '(c) Document explicit counterexample pairs (YES case + NO case, or two distinct values) for every insufficient verdict',
      ],
      planningFrame: [
        'Pre-Statement Rephrase: Strip narrative wording into a crisp target ("Need value of x + y" or "Is p > 0?").',
        'Branch Discipline: Mark AD if (1) alone suffices, or BCE if (1) alone fails; cover (1) completely before evaluating (2).',
        'Hidden Constraint Audit: Check integer-count bounds, nonzero denominators, and scalar-multiple equations before finalizing C vs. E.',
      ],
      successCriteria: [
        'Separates Value sufficiency (unique single number) cleanly from Yes/No sufficiency (Always Yes OR Always No).',
        'Produces explicit counterexamples (using zero, negatives, or fractions) to prove every insufficient judgment.',
        'Avoids full decimal computation whenever structural uniqueness is already established.',
      ],
      sampleOutline: [
        'Case 1 (Value Quadratic): Stem "What is x?" | (1) x^2 = 36 -> {6, -6} -> BCE | (2) x > 0 -> alone insuff; (1)+(2) -> x = 6 -> C.',
        'Case 2 (Integer Constraint): Stem "How many $5 pens?" | 5p + 8n = 39 with p, n >= 1 -> Only (3, 3) works -> Sufficient alone!',
        'Case 3 (Yes/No Definite No): Stem "Is k > 5?" | (1) k^2 < 16 -> -4 < k < 4 -> ALWAYS No -> Sufficient (AD)!',
      ],
      commonPitfalls: [
        'Treating a Definite No verdict on a Yes/No prompt as insufficient instead of fully sufficient.',
        'Forgetting to test Statement (2) independently after realizing Statement (1) + (2) work together.',
        'Assuming two linear equations automatically yield C without noticing Equation 2 is twice Equation 1.',
      ],
      references: [GMAT_STRUCTURE_URL, GMAT_DI_URL],
    },
    {
      id: 'gmat-ws-02',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Workshop 2: Multi-Source Reasoning Synthesis Protocol',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 30,
      prompt: 'Build a reusable 60-second Tab-Indexing and Cross-Document Audit template for a 3-tab corporate expansion case (Executive Memo, Compliance Policy & Exception Rules, and Regional Cost Table).',
      taskParts: [
        '(a) Draft a 3-line Tab Index summarizing each tab\'s scope, numerical units, and conditional exception clauses',
        '(b) Sequence hard disqualifying constraints ahead of arithmetic to eliminate non-compliant regions in seconds',
        '(c) Reconcile conflicting executive claims by citing exact numeric cells alongside policy footnotes',
      ],
      planningFrame: [
        '60-Second Tab Index: Tab 1 = strategic goal & deadline; Tab 2 = threshold rules + waivers; Tab 3 = quantitative metrics & units.',
        'Filter-Before-Compute: Eliminate rows violating hard binary thresholds (deadline, compliance cap) before calculating ROI or ratios.',
        'Cross-Tab Audit Loop: Verify every True/False claim against BOTH the base rule AND any email amendment or footnote.',
      ],
      successCriteria: [
        'Locates exact cross-tab dependencies in under 15 seconds per sub-question without re-reading full paragraphs.',
        'Catches conditional exceptions ("waived if volume > 500") and header scale units ("in $ thousands") consistently.',
        'Distinguishes verifiable table facts from subjective manager projections cleanly.',
      ],
      sampleOutline: [
        'Tab Map: T1 Email (Q4 launch goal, $200K cap) | T2 Policy (<= 2% defect rate; +$25K green bonus) | T3 Table (5 vendors, $000s).',
        'Disqualification Pass: Drop Vendors B (defect 2.8%) and E (lead time 21d > 14d limit) immediately.',
        'Final Verification: Compare remaining Vendors A, C, D strictly on net post-bonus cost and SLA compliance.',
      ],
      commonPitfalls: [
        'Computing profit margins for every row in Tab 3 before checking Tab 2 eligibility disqualifiers.',
        'Missing a one-sentence email revision in Tab 2 that overrides an earlier Tab 1 cost cap.',
        'Treating an unverified manager forecast as confirmed financial fact.',
      ],
      references: [GMAT_STRUCTURE_URL, GMAT_DI_URL],
    },
    {
      id: 'gmat-ws-03',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Workshop 3: Critical Reasoning Assumption & Boldface Audit',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 25,
      prompt: 'Deconstruct two executive Critical Reasoning arguments—one causal business plan (Assumption/Evaluate) and one two-boldface policy debate—using explicit Premise-Gap mapping, Negation Testing, and Ownership Tagging.',
      taskParts: [
        '(a) Isolate the Main Conclusion, explicit Premises, and exact Term/Causal Gap in the business plan',
        '(b) Run the Negation Test on two competing assumption finalists and draft a Variance-Test Evaluate question',
        '(c) Tag both boldfaced portions in the policy debate by Ownership (Author vs. Critic) and Function (Evidence vs. Conclusion)',
      ],
      planningFrame: [
        'Conclusion-First Anchor: Find the claim supported by "because/since" rather than assuming the last sentence is always the conclusion.',
        'Defender Negation Check: Flip each assumption candidate cleanly ("all" <-> "not all") and test whether the conclusion collapses.',
        'Two-Axis Boldface Matrix: Label Boldface 1 and Boldface 2 independently on Owner (Author/Opposing) x Role (Fact/Intermediate/Main).',
      ],
      successCriteria: [
        'Identifies the exact premise-conclusion gap without attacking given stimulus facts.',
        'Applies proper logical negation (never falsely flipping "some" into "all") to confirm necessary assumptions.',
        'Eliminates Boldface distractors immediately on mismatched first-half ownership or structural role.',
      ],
      sampleOutline: [
        'Causal Plan Map: Premise (app redesign cut checkout time 30%) -> Gap (did conversions or basket size drop?) -> Conclusion (higher net sales).',
        'Negation Check: "Shorter checkout did not prompt impulse-item omissions" -> Negated: customers skipped impulse items -> sales collapse -> Confirmed!',
        'Boldface Map: BF1 = Rival explanation cited by critics (Author opposes) | BF2 = Empirical counter-evidence supporting Author\'s main conclusion.',
      ],
      commonPitfalls: [
        'Selecting an extreme "helper" statement that proves more than needed instead of the necessary minimum bridge.',
        'Confusing an intermediate sub-conclusion (supported by evidence AND supporting the main claim) with raw background fact.',
        'Evaluating Boldface choices on topic persuasiveness instead of structural architecture.',
      ],
      references: [GMAT_STRUCTURE_URL, GMAT_VERBAL_URL],
    },
    {
      id: 'gmat-ws-04',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Workshop 4: Question-Bookmark & Review-3-Edits Pacing Strategy',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 20,
      prompt: 'Construct a section-by-section 45-minute pacing and Question Review & Edit plan tailored to the GMAT Focus Edition (21 Quant, 23 Verbal, 20 Data Insights) with up to 3 answer edits per section.',
      taskParts: [
        '(a) Set exact midpoint time checkpoints across all three 45-minute GMAT Focus sections',
        '(b) Define objective 2-minute bailout triggers to bookmark hard time-sinks with an educated placeholder answer',
        '(c) Build a disciplined final 4-minute Review-and-Edit triage rule targeting your 3 highest-leverage bookmarked items',
      ],
      planningFrame: [
        'Section Cadence Targets: Quant (~2:08/Q for 21 Qs), Verbal (~1:57/Q for 23 Qs), Data Insights (~2:15/Q for 20 Qs).',
        'Never Leave Blanks Penalty Guard: GMAT Focus penalizes unanswered questions steeply; always submit a placeholder before moving on.',
        '3-Edit Triage Rule: Reserve your 3 allowed edits strictly for bookmarked items where a clear arithmetic slip or missed constraint is verified—never second-guess solid instincts.',
      ],
      successCriteria: [
        'Maintains strict checkpoint budgets so every section finishes all questions with 3–4 minutes reserved for Review & Edit.',
        'Uses Bookmark tags selectively (max 3–4 per section) on time-sinks or 50/50 finalists rather than flagging half the section.',
        'Selects optimal section order (out of 6 GMAC choices) matching personal mental-fatigue profile.',
      ],
      sampleOutline: [
        'Quant 45-Min Checkpoints: Q7 at 30:00 left | Q14 at 15:00 left | Q21 at 03:00 left -> 3 min for <= 3 targeted edits.',
        'Verbal 45-Min Checkpoints: Q8 at 30:00 left | Q16 at 14:00 left | Q23 at 02:30 left -> verify 50/50 CR/RC bookmarks.',
        'Data Insights 45-Min Checkpoints: Q7 at 30:00 left | Q14 at 14:00 left | Q20 at 03:00 left -> re-audit MSR/Table unit traps.',
      ],
      commonPitfalls: [
        'Sinking 5 minutes into Question 6 and rushing or leaving the final 3 questions unanswered.',
        'Over-editing confident answers during review and burning all 3 edits on low-certainty guesses.',
        'Attempting to edit more than 3 answers (GMAT Focus locks changes strictly at 3 edits per section).',
      ],
      references: [GMAT_STRUCTURE_URL, GMAT_SCORES_URL],
    },
  ];

  // 5. Flashcards (18 unique — 1 per section, back >= 80c)
  const flashcardSpecs = [
    [1, 'Divisor count formula & shared-divisibility rule (LCM vs. product)', 'Write n = p1^a * p2^b... -> positive divisors = (a+1)(b+1)...; an integer divisible by both a and b must be divisible by LCM(a, b), never blindly a*b when they share factors.'],
    [1, 'Reversing a percent increase & successive percent multipliers', 'Reverse a +r increase by dividing by (1 + r), never subtracting r%; multiply sequential changes as (1 + r1)(1 + r2) because each change acts on a new base.'],
    [1, 'Preventing lost roots when dividing by a variable', 'Never divide an equation like x^2 = 6x by x because you silently discard x = 0; subtract to one side, factor x(x - 6) = 0, and capture every valid solution.'],
    [1, 'Four GMAT number zones for inequalities & exponents', 'Whenever "positive integer" is omitted, test negative integers (-2), negative fractions (-1/2), proper fractions (+1/2 where x^2 < x), and integers > 1 before concluding.'],
    [1, 'Equal-distance round-trip average speed vs. combined work rate', 'Equal-distance round trips obey the harmonic mean 2*r1*r2/(r1 + r2) (weighted toward the slower leg); combined work adds hourly rates 1/A + 1/B = 1/Total, never raw times.'],
    [1, 'At-least-one probability shortcut & 2x2 overlapping-sets grid', 'Compute P(at least one) as 1 - P(none) to avoid overlapping multi-case sums; map two intersecting binary categories inside a 2x2 matrix with row and column totals.'],
    [2, 'Negation Test for Critical Reasoning Necessary Assumptions', 'Logically negate a finalist choice ("all" <-> "not all", "will" <-> "will not"); if the negated statement shatters the author\'s conclusion, that choice is the necessary assumption.'],
    [2, 'Variance Test for Critical Reasoning Evaluate-the-Argument stems', 'A valid Evaluate question splits cleanly in both directions: answering "Yes" strengthens the conclusion/plan while answering "No" sharply weakens it.'],
    [2, 'Resolving a Paradox vs. mapping Boldface structural roles', 'Paradox answers supply one new fact letting BOTH stated truths coexist simultaneously; Boldface answers classify Ownership (Author vs. Critic) and Function (Evidence vs. Conclusion).'],
    [2, 'Valid contrapositive & quantifier discipline on Must-Be-True stems', '"If P then Q" guarantees "If not Q then not P" (never Q -> P); "some" means at least one (allowing all), and extreme quantifiers require explicit matching text scope.'],
    [2, 'Building a 3-paragraph Reading Comprehension structural map', 'Track P1 background/consensus, contrast pivots ("Yet"/"However") signaling the author\'s thesis, P2 evidence function, and P3 synthesis; verify Primary Purpose spans the whole passage.'],
    [2, 'Spotting RC unsupported-comparison & buzzword-reversal distractors', 'Return to the exact anchor line plus surrounding qualifiers; reject choices inventing unstated rankings ("more than", "primarily") or stitching passage nouns into flipped causation.'],
    [3, 'Data Sufficiency Value rule & AD/BCE leakage prevention', 'Value DS requires ONE unique numeric answer (two roots = insufficient); lock {A, D} or {B, C, E} after Statement (1) and mentally erase (1) before evaluating Statement (2) alone.'],
    [3, 'Definite-No sufficiency rule on Yes/No Data Sufficiency', 'Proving a Yes/No stem is ALWAYS No is 100% sufficient—just as sufficient as Always Yes; a statement is insufficient ONLY when valid cases yield both a YES and a NO.'],
    [3, '60-second Tab-Role Index & filter-first workflow for MSR', 'Index each tab\'s scope, units, and exception footnotes in 60 seconds, then eliminate options violating hard policy rules BEFORE running multi-step calculator arithmetic.'],
    [3, 'Single-column sorting for Table Analysis medians & universal claims', 'Sort by the target column to read the median at position (N+1)/2 (odd) or avg of N/2 and N/2+1 (even), and sort universal claims to hunt for a single counterexample immediately.'],
    [3, 'Solving 1-equation Two-Part Analysis via discrete option pairs', 'Write the single linking constraint between Column 1 and Column 2, match the unique pair available in the discrete option list, and verify column headers before submitting.'],
    [3, 'Growth-rate vs. level & constant-shift variance in Graphics Interpretation', 'A slowing but still positive growth rate continues increasing the underlying total level; adding a flat constant shifts the mean and median equally while leaving standard deviation unchanged.'],
  ];
  const flashcards = flashcardSpecs.map(([u, front, back], idx) => ({
    id: `gmat-fc-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(u),
    chapterId: chId(u),
    front,
    back,
    references: unitReferences(u),
  }));

  // 6. Memory Aids (6 — 2 per section)
  const memoryAids = [
    {
      id: 'gmat-ma-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Quant Anchor A: F-Z-I-N Four-Zone Tester',
      mnemonic: 'F-Z-I-N (Fractions, Zero, Integers > 1, Negatives)',
      content: 'Before trusting any algebraic or inequality conclusion, plug in Fractions (+/-1/2), Zero, Integers > 1, and Negatives (-2) to catch squaring shrinks and sign flips instantly.',
      references: unitReferences(1),
    },
    {
      id: 'gmat-ma-02',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Quant Anchor B: H-A-C Word-Problem Triad',
      mnemonic: 'H-A-C (Harmonic Speed, Additive Work, Complementary 1-None)',
      content: 'Equal-distance speeds use Harmonic 2ab/(a+b); combined work uses Additive rates 1/A + 1/B; "at least one" probability uses Complementary 1 - P(none).',
      references: unitReferences(1),
    },
    {
      id: 'gmat-ma-03',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Verbal Anchor A: C-G-N Critical Reasoning Loop',
      mnemonic: 'C-G-N (Conclusion, Gap, Negation/Variance)',
      content: 'Pin down the exact Conclusion first, name the Premise-to-Conclusion Gap (term shift or rival cause), and apply Negation (Assumption) or Variance (Evaluate) to eliminate finalists.',
      references: unitReferences(2),
    },
    {
      id: 'gmat-ma-04',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Verbal Anchor B: P-V-Q Reading Comprehension Filter',
      mnemonic: 'P-V-Q (Pivots, Verbs, Qualifiers)',
      content: 'Follow contrast Pivots to locate the author\'s thesis, audit lead Verbs on Primary Purpose/Function choices, and check surrounding Qualifiers to defeat unsupported comparisons.',
      references: unitReferences(2),
    },
    {
      id: 'gmat-ma-05',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Data Insights Anchor A: AD/BCE & YES-or-NO Symmetry',
      mnemonic: '1-Suff -> AD | 1-Insuff -> BCE | Always NO = Suff',
      content: 'Use Statement (1) to cut immediately to AD or BCE, erase (1) completely before testing (2), and remember Always YES and Always NO are equally sufficient on Yes/No stems.',
      references: unitReferences(3),
    },
    {
      id: 'gmat-ma-06',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Data Insights Anchor B: U-F-S-C Data Execution Checklist',
      mnemonic: 'U-F-S-C (Units, Filter Rules, Sort 1 Column, Column Labels)',
      content: 'Read Units headers first, Filter out rule-violating rows before computing, Sort by 1 decisive column for medians/counterexamples, and verify Column labels on Two-Part Analysis.',
      references: unitReferences(3),
    },
  ];

  // 7. Topic Diagnostic Routes (18 — 1 per topic)
  const topicDiagnosticRoutes = TOPIC_SPECS.map((t, idx) => {
    const u = t.unit;
    const ch = chapters[u - 1];
    const sec = ch.sections[t.sec];
    const topicItems = items.filter((it) => (it.topicIds || []).includes(t.id));
    return {
      id: `gmat-route-${String(idx + 1).padStart(2, '0')}`,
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

  // 8. Study Session Plans (9)
  const studySessionPlans = [
    { id: 'gmat-sess-01', title: 'Session 1: Number Properties, Percents & Ratios Core', domainIds: [unitId(1)], chapterIds: [chId(1)], durationMinutes: 50, itemIds: items.slice(0, 26).map((i) => i.id) },
    { id: 'gmat-sess-02', title: 'Session 2: Algebra, Exponents, Inequalities & Functions', domainIds: [unitId(1)], chapterIds: [chId(1)], durationMinutes: 50, itemIds: items.slice(26, 51).map((i) => i.id) },
    { id: 'gmat-sess-03', title: 'Session 3: Rates, Work, Mixtures, Sets & Probability', domainIds: [unitId(1)], chapterIds: [chId(1)], durationMinutes: 50, itemIds: items.slice(51, 75).map((i) => i.id) },
    { id: 'gmat-sess-04', title: 'Session 4: Critical Reasoning — Assumptions, Strengthen & Weaken', domainIds: [unitId(2)], chapterIds: [chId(2)], durationMinutes: 50, itemIds: items.slice(75, 99).map((i) => i.id) },
    { id: 'gmat-sess-05', title: 'Session 5: Critical Reasoning — Paradox, Flaws, Boldface & Inference', domainIds: [unitId(2)], chapterIds: [chId(2)], durationMinutes: 45, itemIds: items.slice(99, 122).map((i) => i.id) },
    { id: 'gmat-sess-06', title: 'Session 6: Reading Comprehension — Structure, Attitude & Application', domainIds: [unitId(2)], chapterIds: [chId(2)], durationMinutes: 45, itemIds: items.slice(122, 145).map((i) => i.id) },
    { id: 'gmat-sess-07', title: 'Session 7: Data Sufficiency Mastery (Value & Yes/No AD/BCE)', domainIds: [unitId(3)], chapterIds: [chId(3)], durationMinutes: 55, itemIds: items.slice(145, 173).map((i) => i.id) },
    { id: 'gmat-sess-08', title: 'Session 8: Multi-Source Reasoning & Table Analysis Audit', domainIds: [unitId(3)], chapterIds: [chId(3)], durationMinutes: 50, itemIds: items.slice(173, 197).map((i) => i.id) },
    { id: 'gmat-sess-09', title: 'Session 9: Two-Part Analysis, Graphics & Full Focus Sprint', domainIds: [unitId(3), unitId(1), unitId(2)], chapterIds: chapters.map((c) => c.id), durationMinutes: 60, itemIds: [...items.slice(197, 220), ...items.slice(0, 5), ...items.slice(75, 80)].map((i) => i.id) },
  ];

  // 9. Spaced Review Plans (6 — 2 per section)
  const spacedReviewPlans = [
    { id: 'gmat-spaced-01', domainId: unitId(1), chapterId: chId(1), title: 'Spaced Review: Quant Arithmetic, Percents & Algebra', intervalsDays: [1, 3, 7, 14, 30], flashcardIds: flashcards.slice(0, 3).map((f) => f.id), checkIds: chapters[0].knowledgeChecks.slice(0, 3).map((k) => k.id) },
    { id: 'gmat-spaced-02', domainId: unitId(1), chapterId: chId(1), title: 'Spaced Review: Quant Inequalities, Rates & Probability', intervalsDays: [1, 3, 7, 14, 30], flashcardIds: flashcards.slice(3, 6).map((f) => f.id), checkIds: chapters[0].knowledgeChecks.slice(3, 6).map((k) => k.id) },
    { id: 'gmat-spaced-03', domainId: unitId(2), chapterId: chId(2), title: 'Spaced Review: Critical Reasoning Core Logic', intervalsDays: [1, 3, 7, 14, 30], flashcardIds: flashcards.slice(6, 9).map((f) => f.id), checkIds: chapters[1].knowledgeChecks.slice(0, 3).map((k) => k.id) },
    { id: 'gmat-spaced-04', domainId: unitId(2), chapterId: chId(2), title: 'Spaced Review: Verbal Inferences & Reading Comprehension', intervalsDays: [1, 3, 7, 14, 30], flashcardIds: flashcards.slice(9, 12).map((f) => f.id), checkIds: chapters[1].knowledgeChecks.slice(3, 6).map((k) => k.id) },
    { id: 'gmat-spaced-05', domainId: unitId(3), chapterId: chId(3), title: 'Spaced Review: Data Sufficiency & Multi-Source Reasoning', intervalsDays: [1, 3, 7, 14, 30], flashcardIds: flashcards.slice(12, 15).map((f) => f.id), checkIds: chapters[2].knowledgeChecks.slice(0, 3).map((k) => k.id) },
    { id: 'gmat-spaced-06', domainId: unitId(3), chapterId: chId(3), title: 'Spaced Review: Table Analysis, Two-Part & Graphics', intervalsDays: [1, 3, 7, 14, 30], flashcardIds: flashcards.slice(15, 18).map((f) => f.id), checkIds: chapters[2].knowledgeChecks.slice(3, 6).map((k) => k.id) },
  ];

  // 10. Unit Review Routes (3 — 1 per section)
  const unitReviewRoutes = GMAT_UNITS.map((u, idx) => ({
    id: `gmat-unit-route-0${idx + 1}`,
    domainId: u.id,
    chapterId: chapters[idx].id,
    title: `Complete ${u.shortLabel} Mastery Route`,
    sectionIds: chapters[idx].sections.map((s) => s.id),
    quickReferenceId: quickReference[idx * 2].id,
    memoryAidId: memoryAids[idx * 2].id,
    workshopId: constructedResponseWorkshops[idx === 0 ? 3 : idx === 1 ? 2 : 0].id,
    itemIds: items.filter((i) => i.domainId === u.id).map((i) => i.id),
  }));

  // 11. Review Ladders (3)
  const reviewLadders = [
    {
      id: 'gmat-ladder-01',
      title: 'Tier 1 — Foundational Focus Mechanics & Core Logic',
      difficultyFilter: 'foundational',
      itemIds: items.filter((i) => i.difficulty === 'foundational').map((i) => i.id),
    },
    {
      id: 'gmat-ladder-02',
      title: 'Tier 2 — Multi-Step Quantitative, CR & Table Synthesis',
      difficultyFilter: 'intermediate',
      itemIds: items.filter((i) => i.difficulty === 'intermediate').map((i) => i.id),
    },
    {
      id: 'gmat-ladder-03',
      title: 'Tier 3 — 705+ Executive Reasoning, DS Traps & MSR Mastery',
      difficultyFilter: 'advanced',
      itemIds: items.filter((i) => i.difficulty === 'advanced').map((i) => i.id),
    },
  ];

  // 12. Timed Practice Forms (3 — mirroring official GMAT Focus 45-min section budgets)
  const practiceForms = [
    {
      id: 'gmat-form-01',
      title: 'Timed Quantitative Reasoning Focus Block (21 Items — 45 min)',
      timedMinutes: 45,
      officialExam: false,
      itemIds: items.slice(0, 21).map((i) => i.id),
    },
    {
      id: 'gmat-form-02',
      title: 'Timed Verbal Reasoning Focus Block (23 Items — 45 min)',
      timedMinutes: 45,
      officialExam: false,
      itemIds: items.slice(75, 98).map((i) => i.id),
    },
    {
      id: 'gmat-form-03',
      title: 'Timed Data Insights Focus Block (20 Items — 45 min)',
      timedMinutes: 45,
      officialExam: false,
      itemIds: items.slice(145, 165).map((i) => i.id),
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

module.exports = { buildGmatStudyLayers };
