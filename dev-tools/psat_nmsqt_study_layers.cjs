'use strict';

// Study layers for PSAT/NMSQT Native Learning Library (psat-nmsqt-foundation-pilot-learning-library):
// 8 quickReference, 28 glossary, 6 misconceptionRemediationPlaybooks,
// 4 unscored PSAT/NMSQT workshops (NMSC Selection Index Planner, RW Evidence & Vocab Audit,
// Math Algebra & Data Strategy, Adaptive Module Pacing Drill), 16 flashcards (back >= 85c),
// 8 memoryAids, 16 topicDiagnosticRoutes, 8 studySessionPlans, 8 spacedReviewPlans,
// 8 unitReviewRoutes, 3 reviewLadders, 3 timed practiceForms.

const {
  PSAT_OVERVIEW_URL,
  PSAT_INSIDE_URL,
  PSAT_SCORING_URL,
  PSAT_NMSC_URL,
  OPENSTAX_ALGEBRA_URL,
  OPENSTAX_WRITING_URL,
  PSAT_UNITS,
  unitReferences,
} = require('./psat_nmsqt_blueprint.cjs');

function chId(unitNum) {
  return `psat-ch-${String(unitNum).padStart(2, '0')}`;
}

function unitId(unitNum) {
  return PSAT_UNITS[unitNum - 1].id;
}

function buildPsatStudyLayers(chapters, items) {
  // 1. Quick Reference Cards (8 — 1 per domain)
  const quickReference = [
    { id: 'psat-qr-01', domainId: unitId(1), chapterId: chId(1), title: 'Domain 1 Quick Reference: Craft & Structure', formulas: ['Vocab Loop: Spot restatement/contrast cue -> predict plain synonym -> match connotation.', 'Cross-Text: Tag Text 1 (6 words) and Text 2 (6 words); separate qualification from refutation.'], decisionRules: ['Never pick a rare academic word over a precise plain word matching the sentence clue.', 'Audit opening verbs ("illustrates", "qualifies", "challenges") on sentence-function items.'], references: unitReferences(1) },
    { id: 'psat-qr-02', domainId: unitId(2), chapterId: chId(2), title: 'Domain 2 Quick Reference: Information & Ideas', formulas: ['Logical Completion: Premise A + Premise B -> forced conclusion (zero outside assumptions).', 'Quantitative Evidence Two-Gate Check: Gate 1 = exact table numbers; Gate 2 = proves prompt claim.'], decisionRules: ['Reject accurate table statements that ignore the specific hypothesis in the question stem.', 'Verify comparative direction (more/less, higher/lower) on every detail choice.'], references: unitReferences(2) },
    { id: 'psat-qr-03', domainId: unitId(3), chapterId: chId(3), title: 'Domain 3 Quick Reference: Standard English Conventions', formulas: ['Boundaries: IC. IC | IC; IC | IC, FANBOYS IC | IC: explanation (NEVER IC, IC).', 'Form & Sense: Every independent clause needs >= 1 finite verb agreeing with its head subject.'], decisionRules: ['Use zero commas around short title + name pairs ("chemist Rosalind Franklin analyzed").', 'Check singular vs. plural odd-one-out verb endings to solve agreement items rapidly.'], references: unitReferences(3) },
    { id: 'psat-qr-04', domainId: unitId(4), chapterId: chId(4), title: 'Domain 4 Quick Reference: Expression of Ideas', formulas: ['Transitions: Continuation (moreover), Contrast (however), Cause (therefore), Spec (specifically).', 'Rhetorical Synthesis: Read GOAL first -> checklist every constraint -> verify note fidelity.'], decisionRules: ['Eliminate twin synonymous transitions immediately ("Moreover" and "Furthermore" cancel out).', 'Verify unfamiliar-audience synthesis goals explicitly name the person role or field.'], references: unitReferences(4) },
    { id: 'psat-qr-05', domainId: unitId(5), chapterId: chId(5), title: 'Domain 5 Quick Reference: Algebra', formulas: ['Linear Model: y = mx + b (m = change in y per +1 x; b = starting value at x = 0).', 'System Counts: a/d != b/e (1); a/d = b/e != c/f (0); a/d = b/e = c/f (infinitely many).'], decisionRules: ['Check if adding/subtracting equations gives the requested target (e.g., x + y) directly.', 'Separate quantity constraints from dollar/budget constraints in inequality word problems.'], references: unitReferences(5) },
    { id: 'psat-qr-06', domainId: unitId(6), chapterId: chId(6), title: 'Domain 6 Quick Reference: Advanced Math', formulas: ['Quadratic Forms: Vertex a(x-h)^2 + k (min/max); Factored a(x-r)(x-s) (zeros); Discriminant b^2 - 4ac.', 'Exponentials: y = a(b)^(t/k) -> decay percent = (1 - b) x 100%; growth period = k units.'], decisionRules: ['Plug candidate roots back into radical and rational equations to catch extraneous roots.', 'Never read decay factor 0.85 as an 85 percent drop—it represents a 15 percent decrease.'], references: unitReferences(6) },
    { id: 'psat-qr-07', domainId: unitId(7), chapterId: chId(7), title: 'Domain 7 Quick Reference: Problem-Solving & Data', formulas: ['Reverse Percent: Original = Final / (1 +/- p/100); Area scale k^2, Volume scale k^3.', 'NMSC Selection Index = (2 x RW + Math) / 10 (range 48-228; R&W carries 2x weight!).'], decisionRules: ['Compare data clustering around the mean—never assume larger mean implies larger SD.', 'Quadrupling random survey sample size n cuts margin of error roughly in half (1/sqrt(n)).'], references: unitReferences(7) },
    { id: 'psat-qr-08', domainId: unitId(8), chapterId: chId(8), title: 'Domain 8 Quick Reference: Geometry & Trigonometry', formulas: ['Co-Function Rule: A + B = 90 deg -> sin(A) = cos(B); Inscribed angle = (1/2) central angle.', 'Circle Complete Square: x^2 + Dx + y^2 + Ey = F -> add (D/2)^2 + (E/2)^2 to both sides; r = sqrt(RHS).'], decisionRules: ['Similar right triangles share IDENTICAL trig ratios regardless of side scaling.', 'Use radius r (half diameter) in pi r^2 h, (1/3) pi r^2 h, and (4/3) pi r^3.'], references: unitReferences(8) },
  ];

  // 2. Glossary (28 terms across all 8 domains)
  const glossarySpecs = [
    [1, 'Restatement Clue', 'Punctuation or phrasing cue (colon, dash, "that is") signaling a context synonym for a blank.'],
    [1, 'Cross-Text Qualification', 'Rhetorical move where Text 2 accepts Text 1 core observation while narrowing its scope or conditions.'],
    [1, 'Connotation Fit', 'Emotional and register alignment ensuring a chosen vocabulary word suits academic tone cleanly.'],
    [2, 'Syllogistic Completion', 'Logical conclusion forced directly by stated passage premises without adding outside assumptions.'],
    [2, 'Two-Gate Data Filter', 'Verification method checking both table accuracy (Gate 1) and direct claim support (Gate 2).'],
    [2, 'Textual Weakener', 'Quotation or empirical finding that directly contradicts a key premise of a researcher claim.'],
    [3, 'Independent Clause Boundary', 'Syntactic separation between two complete sentences requiring period, semicolon, colon, or comma+FANBOYS.'],
    [3, 'Finite Main Verb', 'Tense-carrying verb anchored to a grammatical subject, required to prevent sentence fragments.'],
    [3, 'Restrictive Title-Name Pair', 'Essential short role descriptor plus full name taking zero separating commas ("biologist Mae Jemison").'],
    [3, 'Nonessential Interrupter', 'Removable clause or appositive enclosed by matching commas, dashes, or parentheses on both ends.'],
    [4, 'Twin-Synonym Elimination', 'Strategy eliminating two functionally identical transition options (e.g., However and Nevertheless) at once.'],
    [4, 'Goal-First Synthesis', 'Reading the Rhetorical Synthesis target prompt before scanning bulleted student research notes.'],
    [4, 'Unfamiliar-Audience Cue', 'Synthesis constraint requiring explicit identification of a person role, title, or discipline.'],
    [5, 'Linear Rate Interpretation', 'Reading slope m as output change per single unit increase in input within a real-world formula.'],
    [5, 'Parallel No-Solution Ratio', 'Condition a/d = b/e != c/f guaranteeing two linear equations never intersect in the coordinate plane.'],
    [5, 'Constraint System', 'Pair of linear inequalities modeling simultaneous quantity limits and budget or resource caps.'],
    [6, 'Vertex Form Constant', 'Algebraic form a(x - h)^2 + k displaying exact minimum or maximum value k as a visible constant.'],
    [6, 'Extraneous Root', 'Algebraic candidate generated by squaring both sides that fails when substituted into the original radical.'],
    [6, 'Exponential Retention Factor', 'Base b between 0 and 1 representing the fraction remaining per period, where decay rate is 1 - b.'],
    [6, 'Period Exponent (t / k)', 'Fractional exponent showing an exponential multiplier applies once every k time units.'],
    [7, 'NMSC Selection Index', 'National Merit qualification index (2 x RW + Math) / 10 weighting Reading & Writing twice Math.'],
    [7, 'Reverse-Percent Division', 'Recovering an original pre-discount or pre-tax price via Final / (1 +/- p/100).'],
    [7, 'Squared Unit Conversion', 'Multiplying or dividing by k^2 when converting two-dimensional area measurements across units.'],
    [7, 'Margin of Error Scaling', 'Inverse square-root relationship (1 / sqrt(n)) where quadrupling random sample size halves survey MOE.'],
    [8, 'Complementary Co-Function', 'Right-triangle identity sin(A) = cos(B) whenever acute angles A and B sum to 90 degrees.'],
    [8, 'AA Similarity Invariance', 'Rule that matching two angles guarantees equal trig ratios and proportional sides with k^2 area scaling.'],
    [8, 'Completing the Circle Square', 'Adding (D/2)^2 and (E/2)^2 to both sides of x^2 + Dx + y^2 + Ey = F to expose center and radius.'],
    [8, 'Inscribed Angle Theorem', 'Circle invariant stating any inscribed angle equals half its intercepted arc and half the central angle.'],
  ];

  const glossary = glossarySpecs.map(([unit, term, definition], idx) => ({
    id: `psat-gloss-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    term,
    definition,
    references: unitReferences(unit),
  }));

  // 3. Misconception Remediation Playbooks (6)
  const misconceptionRemediationPlaybooks = [
    {
      id: 'psat-pb-01', domainId: unitId(1), chapterId: chId(1),
      title: 'Beating Vocabulary Rarity Bias and Cross-Text Overstatement',
      targetMisconception: 'Picking rare academic words over context-exact synonyms and assuming Text 2 always completely refutes Text 1.',
      stages: [
        { stage: 1, title: 'Anchor Clue First', instruction: 'Identify whether the passage uses a restatement cue (colon) or contrast cue (although) and predict a plain word.' },
        { stage: 2, title: 'Tag Both Texts', instruction: 'Summarize Text 1 and Text 2 in 6 words each to pinpoint exact nuance (qualify vs. extend vs. rebut).' },
        { stage: 3, title: 'Audit Opening Verbs', instruction: 'Verify that rhetorical function verbs match the sentence actual logical role.' },
      ],
      references: unitReferences(1),
    },
    {
      id: 'psat-pb-02', domainId: unitId(2), chapterId: chId(2),
      title: 'Enforcing the Two-Gate Quantitative Evidence Filter',
      targetMisconception: 'Picking factually true table statements that fail to support the specific researcher hypothesis in the prompt.',
      stages: [
        { stage: 1, title: 'Underline Prompt Claim', instruction: 'State the exact hypothesis or comparison the passage needs evidence to support.' },
        { stage: 2, title: 'Gate 1 Accuracy Check', instruction: 'Eliminate every choice whose numbers, units, or row attributions contradict the table.' },
        { stage: 3, title: 'Gate 2 Relevance Check', instruction: 'Select the unique accurate choice that directly advances the underlined prompt claim.' },
      ],
      references: unitReferences(2),
    },
    {
      id: 'psat-pb-03', domainId: unitId(3), chapterId: chId(3),
      title: 'Rapid Conventions Triage: Clauses, Finite Verbs & Synthesis Goals',
      targetMisconception: 'Inserting commas around title+name subjects, choosing bare participles as main verbs, or reading synthesis notes before the goal.',
      stages: [
        { stage: 1, title: 'Test Clause Completeness', instruction: 'Classify left and right of the blank as IC or DC before touching commas, semicolons, or colons.' },
        { stage: 2, title: 'Verify Finite Main Verb', instruction: 'Confirm every independent clause has a tense-carrying verb agreeing with the true head subject.' },
        { stage: 3, title: 'Checklist Synthesis Goal', instruction: 'Read the Rhetorical Synthesis target goal FIRST and eliminate any choice missing one constraint.' },
      ],
      references: unitReferences(3),
    },
    {
      id: 'psat-pb-04', domainId: unitId(5), chapterId: chId(5),
      title: 'Linear Combination Shortcuts and Parameter Ratios in Systems',
      targetMisconception: 'Grinding out x and y separately when an instant sum works or confusing zero solutions with x = 0.',
      stages: [
        { stage: 1, title: 'Circle Target Expression', instruction: 'Check whether adding or subtracting the equations yields 2x + 2y or x - y directly.' },
        { stage: 2, title: 'Compare Ratio Triples', instruction: 'Use a/d = b/e != c/f for zero solutions and a/d = b/e = c/f for infinitely many solutions.' },
        { stage: 3, title: 'Verify Context Units', instruction: 'Confirm slope m is change per 1 unit and intercept b is baseline at x = 0.' },
      ],
      references: unitReferences(5),
    },
    {
      id: 'psat-pb-05', domainId: unitId(6), chapterId: chId(6),
      title: 'Exponential Retention Rates, Extraneous Roots & Reverse Percents',
      targetMisconception: 'Reading 0.85 as an 85% drop, forgetting extraneous radical checks, or adding 25% back onto a discounted price.',
      stages: [
        { stage: 1, title: 'Subtract Decay Base from 1', instruction: 'Always compute (1 - b) x 100% for decay percentage and test t = 0 and t = k.' },
        { stage: 2, title: 'Plug Back Radical Roots', instruction: 'Substitute every candidate root back into the original radical/rational equation.' },
        { stage: 3, title: 'Divide to Undo Percents', instruction: 'Compute Original = Sale / (1 - d) rather than multiplying the discounted price by (1 + d).' },
      ],
      references: unitReferences(6),
    },
    {
      id: 'psat-pb-06', domainId: unitId(8), chapterId: chId(8),
      title: 'Co-Function Shortcuts, Circle Square Completion & Spread Intuition',
      targetMisconception: 'Scaling trig ratios on similar triangles, forgetting (D/2)^2 on RHS of circle equations, or equating high mean with high SD.',
      stages: [
        { stage: 1, title: 'Deploy sin(A) = cos(B)', instruction: 'In any right triangle, switch complementary acute angles immediately without recomputing sides.' },
        { stage: 2, title: 'Balance Both Circle Sides', instruction: 'Add (D/2)^2 + (E/2)^2 to the right-hand side before taking sqrt for radius r.' },
        { stage: 3, title: 'Judge Spread Visually', instruction: 'Measure SD by clustering around the center—never by whether data values sit higher on the number line.' },
      ],
      references: unitReferences(8),
    },
  ];

  // 4. Four Unscored PSAT/NMSQT Workshops (100% unique frames/criteria/outlines/pitfalls)
  const constructedResponseWorkshops = [
    {
      id: 'psat-ws-01',
      domainId: unitId(7),
      chapterId: chId(7),
      title: 'Workshop 1 (National Merit Selection Index Planner): Optimizing the 2:1 R&W Weighting',
      frqType: 'PSAT/NMSQT Selection Index & Score-Target Planning Workshop (Unscored)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'The National Merit Scholarship Program calculates a student\'s Selection Index (range 48 to 228) by doubling Reading and Writing (160-760) plus Math (160-760) and dividing by 10: SI = (2 * RW + Math) / 10. A junior currently scores 680 RW and 720 Math (Total 1400, SI = 208) and aims for a state Semifinalist cutoff near SI = 220. Build a structured quantitative study-allocation plan comparing how +40 RW points versus +40 Math points moves the Selection Index, and allocate weekly study hours across the 8 PSAT/NMSQT domains.',
      taskParts: [
        '(a) Compute exact Selection Index gains from +40 RW versus +40 Math starting from 680 RW / 720 Math',
        '(b) Determine two concrete (RW, Math) score pairs within the 160-760 cap that reach SI = 220',
        '(c) Allocate an 8-week domain schedule prioritizing high-ROI Reading & Writing domains alongside Math accuracy',
      ],
      planningFrame: [
        'Index Math Audit: Starting SI = (2*680 + 720)/10 = 208; every +10 RW adds +2.0 SI points whereas every +10 Math adds +1.0 SI point (exact 2:1 leverage!).',
        'Feasible Targets for SI = 220: Pair 1 = 730 RW + 740 Math -> (1460 + 740)/10 = 220 (total 1470); Pair 2 = 740 RW + 720 Math -> (1480 + 720)/10 = 220 (total 1460).',
        'ROI Study Split: Dedicate ~60% of prep to highest-leverage R&W gains (Conventions + Transitions + Quantitative Evidence) and ~40% to locking near-perfect Algebra & Advanced Math.',
      ],
      successCriteria: [
        'Calculates SI = (2 * RW + Math) / 10 cleanly and demonstrates why +40 RW yields +8 SI points while +40 Math yields only +4 SI points.',
        'Respects the strict 760 per-section ceiling when designing achievable Semifinalist target pairs.',
        'Maps weekly practice directly onto the 8 official PSAT/NMSQT domains rather than unfocused generic test cramming.',
      ],
      sampleOutline: [
        'Leverage Calculation: From (680, 720) SI = 208, raising RW by +40 to 720 reaches SI = (1440 + 720)/10 = 216 (+8 SI); raising Math by +40 to 760 reaches SI = (1360 + 760)/10 = 212 (+4 SI).',
        'Target Pathways: Reaching SI = 220 requires +12 SI points—achievable via (740 RW, 720 Math) [pure +60 RW gain] or balanced (730 RW, 740 Math) [+50 RW and +20 Math].',
        '8-Week Cadence: Weeks 1-3 lock zero-error Standard English Conventions & Expression of Ideas; Weeks 4-6 sharpen Craft/Evidence and Algebra/Advanced Math Module 2 depth; Weeks 7-8 run timed adaptive simulations.',
      ],
      commonPitfalls: [
        'Assuming a 1460 total always produces the same Selection Index regardless of R&W vs. Math split (740/720 gives 220, while 700/760 gives only 216!).',
        'Forgetting the PSAT/NMSQT per-section cap is 760 (total 1520), NOT the SAT 800/1600 ceiling.',
        'Spending 80 percent of prep chasing the final 20 Math points while leaving 60 high-leverage R&W points untouched.',
      ],
      references: [PSAT_OVERVIEW_URL, PSAT_SCORING_URL, PSAT_NMSC_URL],
    },
    {
      id: 'psat-ws-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Workshop 2 (R&W Evidence & Vocabulary Audit): Eliminating Trap Patterns in 27-Item Modules',
      frqType: 'PSAT/NMSQT Reading & Writing Diagnostic Audit (Unscored Workshop)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'Each Digital PSAT/NMSQT Reading & Writing module contains 27 concise single-passage questions across 32 minutes (~71 seconds per item), grouped predictably by domain: Words in Context -> Structure/Cross-Text -> Information & Ideas -> Standard Conventions -> Transitions & Rhetorical Synthesis. Design a disciplined 3-zone module execution audit that banks fast points in Conventions/Synthesis (~40 sec/item) so you preserve extra time (~90 sec/item) for dense Quantitative Evidence and Logical Completion questions.',
      taskParts: [
        '(a) Order the 27-item module by time-efficiency zones without losing accuracy on Conventions or Synthesis',
        '(b) Apply the Plain-Word Prediction rule on Words in Context and Two-Gate Check on Quantitative Evidence',
        '(c) Build a post-module error taxonomy distinguishing Clue Misread, Gate-2 Irrelevance, and Clause-Boundary errors',
      ],
      planningFrame: [
        'Fast Zone (Items ~15-27, Conventions + Transitions + Synthesis): Jump cleanly to fast grammar rules (IC/DC boundaries, finite verbs, goal-first synthesis) to bank ~12 items in 9 minutes.',
        'Precision Zone (Items ~1-6, Words in Context): Predict plain word from restatement/contrast cue first; spend ~55 seconds each.',
        'Deep Zone (Items ~7-14, Structure + Evidence + Inferences): Reinvest saved 8 minutes into two-gate quantitative tables, Cross-Text 6-word tags, and premise-chain completions.',
      ],
      successCriteria: [
        'Demonstrates explicit time reallocation from fast rule-based Conventions/Synthesis items into dense Evidence/Inference items.',
        'Applies both Gate 1 (data fidelity) and Gate 2 (claim relevance) on Quantitative Evidence rather than stopping at true numbers.',
        'Categorizes missed items by root error type (lexical clue, scope trap, clause boundary, synthesis constraint) for targeted re-drilling.',
      ],
      sampleOutline: [
        'Pacing Split: Conventions/Transitions/Synthesis (~45 s each = ~9.5 min) + Vocab (~55 s each = ~5.5 min) leaves a full 17 minutes for ~10 dense Evidence/Inference/Cross-Text items (~100 s each!).',
        'Accuracy Guardrails: On Transitions, cancel twin synonyms first; on Synthesis, read goal BEFORE bullets; on Inferences, chain premises with zero outside trivia.',
        'Error Audit Log: Track every missed R&W item by domain (1-4) and trap label ("half-right", "true-but-irrelevant table fact", "comma splice") so review sessions target exact habits.',
      ],
      commonPitfalls: [
        'Spending 3 minutes wrestling with an early Inference item and rushing blindly through easy late-module Rhetorical Synthesis items.',
        'Picking an impressive-sounding vocabulary choice that contradicts a contrast pivot like "albeit" or "nevertheless".',
        'Skimming Conventions options by "what sounds right aloud" instead of checking IC/DC boundaries and finite verbs.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'psat-ws-03',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Workshop 3 (Math Algebra & Data Strategy): Structural Shortcuts & Graphical Verification',
      frqType: 'PSAT/NMSQT Math Strategic Problem-Solving Workshop (Unscored)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'With built-in graphing calculators available across BOTH 22-question Math modules (35 minutes each, ~95 seconds/item), high PSAT/NMSQT Math scores depend on pairing rapid algebraic recognition (Vieta, linear combinations, no-solution ratios, sin(A) = cos(B)) with disciplined verification on student-produced responses (SPR grid-ins) where no multiple-choice options guard against sign or target-quantity slips. Build a systematic 3-step Math execution and SPR double-check protocol.',
      taskParts: [
        '(a) Pair 6 high-frequency PSAT algebraic structures with their fastest direct solution method',
        '(b) Define a strict 4-point Student-Produced Response (SPR) verification checklist before submitting free-response values',
        '(c) Design a graphical sanity-check routine for linear systems, parabola vertices, and circle radius/center items',
      ],
      planningFrame: [
        'Pattern Recognition: Spot linear combo shortcuts (add equations for x + y), ratio triples (a/d = b/e != c/f), vertex form (h, k), decay (1 - b), and co-functions sin(A) = cos(B) immediately.',
        'Graph/Table Verification: Plot intersections for noisy systems and verify candidate roots on radical/rational equations so extraneous solutions never pass.',
        'SPR 4-Point Audit: Before entering a free-response number, check (1) exact requested quantity (x vs. 2x + 1 vs. radius vs. diameter), (2) sign (+/-), (3) unit/percent scale (0.15 vs. 15), and (4) rounding rule.',
      ],
      successCriteria: [
        'Selects direct algebraic structure over slow brute-force graphing on clean 15-second shortcuts (e.g., Vieta sum -b/a or sin(A) = cos(B)).',
        'Uses graphing/substitution verification deliberately on complex nonlinear intersections and multi-step word constraints.',
        'Catches classic SPR target-slip errors (entering x instead of 3x - 2, or entering diameter instead of radius) via an explicit final check.',
      ],
      sampleOutline: [
        'Algebraic Speedups: Linear systems -> add/subtract for combo; No-solution -> equate x/y ratios; Quadratic minimum -> read vertex k; Right triangle -> test sin(A) = cos(B).',
        'SPR Protection: Circle the final bold/italic question phrase ("what is the value of 4n?", "to the nearest tenth", "percent without % sign") and verify plausibility via back-substitution.',
        'Data & Geometry Check: Confirm squared/cubed unit factors on area/volume conversions and divide by (1 - d) on reverse-discount items.',
      ],
      commonPitfalls: [
        'Solving accurately for x on a free-response SPR item when the stem asked for y, x + y, or the positive difference.',
        'Typing a decimal approximation when the stem requests an exact fraction or omitting the negative sign on a decreasing slope.',
        'Using raw diameter inside pi r^2 h or reading r^2 instead of r = sqrt(RHS) from a completed circle equation.',
      ],
      references: unitReferences(5),
    },
    {
      id: 'psat-ws-04',
      domainId: unitId(8),
      chapterId: chId(8),
      title: 'Workshop 4 (Adaptive Module Pacing Drill): Maximizing Module 1 Accuracy to Unlock Hard Module 2',
      frqType: 'Digital PSAT/NMSQT Two-Stage Adaptive Pacing Protocol (Unscored Workshop)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'The Digital PSAT/NMSQT uses section-level two-stage adaptive testing: performance on Module 1 (27 R&W items in 32 min; 22 Math items in 35 min) routes you into either the higher-difficulty Module 2 (unlocking full 160-760 score ceiling) or the lower-difficulty Module 2 (which caps maximum achievable section score well below National Merit Semifinalist ranges). Design a concrete Module 1 accuracy-lock and Module 2 hard-item triage strategy.',
      taskParts: [
        '(a) Contrast optimal pacing and review-checking priorities in Module 1 versus harder Module 2',
        '(b) Establish explicit flag-and-return thresholds (60 sec R&W / 90 sec Math) preventing late-module logjams',
        '(c) Create a 5-minute end-of-module verification protocol eliminating careless slips on Module 1 baseline items',
      ],
      planningFrame: [
        'Module 1 Mandate (Zero Careless Drops): Treat Module 1 as the gateway to the upper score band—aim for >= 90% accuracy by banking fast items cleanly and reserving 4-5 minutes to re-audit flagged and SPR items.',
        'Module 2 Mandate (Hard-Item Triage): Expect denser final 6-8 items in harder Module 2; NEVER stall 4 minutes on item 18 while leaving accessible items 20-22 unread—flag, eliminate 2 options, mark a best provisional answer, and return.',
        'Final 2-Minute Sweep: Confirm zero blank items (no guessing penalty on PSAT/NMSQT!), double-check SPR target quantities, and verify sign/unit labels.',
      ],
      successCriteria: [
        'Explains clearly why Module 1 accuracy is decisive for unlocking the upper adaptive Module 2 ceiling required for National Merit contention.',
        'Separates Module 1 accuracy-audit pacing from Module 2 hard-cluster triage without leaving any question unanswered.',
        'Incorporates explicit zero-penalty guessing and provisional-flag habits so time expiration never leaves blanks.',
      ],
      sampleOutline: [
        'Module 1 Blueprint: Hit 27 R&W in 27 min (5 min audit) and 22 Math in 29 min (6 min audit), eliminating careless drops on early/middle items to guarantee routing into upper Module 2.',
        'Module 2 Blueprint: Bank items 1-14 smoothly in R&W and items 1-14 in Math; use strict 90-second bailout flags on brutal items 15-22, enter provisional best guesses immediately, then solve flagged items from easiest to hardest.',
        'Endgame Check: Zero blank bubbles (PSAT has no wrong-answer penalty), confirm SPR units/targets, and re-verify any item where two choices initially tied.',
      ],
      commonPitfalls: [
        'Treating Module 1 casually to "save energy for Module 2", causing careless slips that route you into the capped lower Module 2.',
        'Leaving flagged hard questions completely blank when intending to return, then running out of time with unanswered items.',
        'Refusing to skip past a single brutal Module 2 advanced-math problem until three minutes vanish.',
      ],
      references: [PSAT_OVERVIEW_URL, PSAT_INSIDE_URL, PSAT_SCORING_URL],
    },
  ];

  // 5. Flashcards (16 — 2 per domain, every back >= 85 chars and 100% unique)
  const flashcardSpecs = [
    [1, 'What two-step prediction routine beats primary-definition traps on PSAT Words in Context?', 'Identify the passage restatement or contrast clue first, predict a plain synonym in your own voice before uncovering choices, and match both meaning and register.'],
    [1, 'How does "qualifying" a claim differ from "refuting" a claim on Cross-Text Connections?', 'Qualifying accepts the core observation of Text 1 while narrowing its scope, conditions, or mechanism, whereas refuting directly argues Text 1 central claim is wrong.'],
    [2, 'What strict rule separates a valid "logically completes the text" choice from plausible distractors?', 'The correct completion must follow necessarily from the paragraph stated premises alone—reject any option introducing outside trivia, policy leaps, or unsupported factors.'],
    [2, 'What is the Two-Gate Filter for PSAT Command of Quantitative Evidence items?', 'Gate 1 eliminates any option whose numbers or comparisons contradict the data table; Gate 2 eliminates true table readouts that fail to prove the prompt specific claim.'],
    [3, 'When should you place ZERO commas around a person name in a PSAT Boundaries question?', 'Use zero commas whenever a concise occupational title or descriptor immediately precedes the name as an essential restrictive identifier ("physicist Lisa Meitner").'],
    [3, 'How do you spot a sentence-fragment trap on PSAT Form, Structure, and Sense verb questions?', 'Check whether the main clause already contains a finite tense-carrying verb; choosing a bare -ing participle or "to" infinitive with no main verb creates a fragment.'],
    [4, 'How does the Twin-Synonym Shortcut accelerate PSAT Logical Transition questions?', 'Whenever two choices perform the exact same transitional role (such as "Moreover," and "Furthermore,"), neither can be uniquely right, eliminating both immediately.'],
    [4, 'Why should you read the Rhetorical Synthesis prompt GOAL before reading the bulleted student notes?', 'Because most answer choices are factually accurate to the notes; reading the exact goal first lets you filter options immediately by constraint (contrast, introduce, emphasize).'],
    [5, 'How do you interpret slope m and intercept b in any PSAT real-world linear equation y = mx + b?', 'Slope m is the rate of change in y per single +1 increase in x, and y-intercept b is the baseline initial value of y when x equals zero.'],
    [5, 'What exact coefficient ratio condition gives a 2x2 linear system ZERO solutions versus INFINITELY MANY solutions?', 'Zero solutions (parallel distinct lines) requires a/d = b/e != c/f, whereas infinitely many solutions (one identical line) requires all three ratios equal: a/d = b/e = c/f.'],
    [6, 'Which form of a quadratic equation displays the minimum or maximum value directly as a constant?', 'Vertex form y = a(x - h)^2 + k displays the vertex (h, k) directly, where k is the exact minimum (if a > 0) or maximum (if a < 0) without any further algebra.'],
    [6, 'In an exponential decay equation y = 500(0.84)^(t/3), what do 500, 0.84, and t/3 mean?', 'The starting quantity at t = 0 is 500, the retention factor 0.84 means a 16 percent decrease (1 - 0.84 = 0.16), and that 16 percent drop occurs once every 3 time units.'],
    [7, 'How is the National Merit (NMSC) Selection Index computed from PSAT/NMSQT section scores?', 'Double the Reading & Writing score (160-760), add the Math score (160-760), and divide by 10: SI = (2 * RW + Math) / 10 (range 48-228; R&W carries twice Math weight).'],
    [7, 'How do you recover an original pre-discount price when an item costs $72 after a 20 percent discount?', 'Divide the final sale price by the retention multiplier (1 - 0.20 = 0.80): $72 / 0.80 = $90—never multiply $72 by 1.20, which understates the original price at $86.40.'],
    [8, 'What instant trigonometric co-function identity connects the two acute angles A and B of any right triangle?', 'Because A + B = 90 degrees, the leg opposite A is the leg adjacent to B, making sin(A) = cos(B) and cos(A) = sin(B) immediately—and identical across all similar triangles.'],
    [8, 'How do you extract the center and radius from general circle form x^2 + Dx + y^2 + Ey = F?', 'Complete the square by adding (D/2)^2 and (E/2)^2 to BOTH sides to get (x + D/2)^2 + (y + E/2)^2 = F + (D/2)^2 + (E/2)^2, giving center (-D/2, -E/2) and r = sqrt(RHS).'],
  ];

  const flashcards = flashcardSpecs.map(([unit, front, back], idx) => ({
    id: `psat-fc-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    front,
    back,
    references: unitReferences(unit),
  }));

  // 6. Memory Aids (8 — 1 per domain)
  const memoryAidSpecs = [
    [1, 'CLUE -> PREDICT -> QUALIFY NOT REFUTE', 'Classify restatement vs. contrast clues before looking at vocab choices, and map Cross-Text nuance cleanly.'],
    [2, 'GATE 1 TRUE TABLE -> GATE 2 PROVES CLAIM', 'Never pick a factually accurate data choice unless it directly supports the prompt specific hypothesis.'],
    [3, 'IC/DC BOUNDARY + FINITE VERB + ZERO TITLE COMMA', 'Check complete clauses on both sides, require a finite verb, and drop commas on short title + name pairs.'],
    [4, 'CANCEL TWIN SYNONYMS | GOAL BEFORE BULLETS', 'Cross out identical transition pairs instantly and check synthesis prompt constraints before reading notes.'],
    [5, 'COMBO SHORTCUT + RATIO TRIPLE (1 / 0 / INF)', 'Add/subtract systems for target combinations directly and compare a/d, b/e, c/f for solution counts.'],
    [6, 'VERTEX = MIN/MAX | DECAY = 1 - b | CHECK ROOTS', 'Read min/max from vertex form, subtract decay base from 1, and plug back radical roots to reject extraneous values.'],
    [7, 'SI = (2*RW + M)/10 | DIVIDE TO UNDO DISCOUNT', 'R&W holds 2:1 National Merit leverage; divide by (1 - d) for reverse percents and check clustering for SD.'],
    [8, 'sin(A) = cos(B) | BALANCE (D/2)^2 BOTH SIDES', 'Swap complementary right-triangle angles in 2 seconds and add half-coefficient squares to both sides of circle equations.'],
  ];

  const memoryAids = memoryAidSpecs.map(([unit, title, mnemonic], idx) => ({
    id: `psat-aid-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    title,
    mnemonic,
    applicationTip: `Recall this PSAT/NMSQT ${PSAT_UNITS[unit - 1].shortLabel} anchor before starting timed adaptive practice blocks.`,
    references: unitReferences(unit),
  }));

  // 7. Topic Diagnostic Routes (16 — 1 per section across all 8 chapters)
  const topicDiagnosticRoutes = [];
  let routeIdx = 0;
  for (const ch of chapters) {
    for (const sec of ch.sections) {
      routeIdx += 1;
      const matchingItems = items.filter((it) => it.learningSectionId === sec.id);
      topicDiagnosticRoutes.push({
        id: `psat-route-${String(routeIdx).padStart(2, '0')}`,
        domainId: ch.domainId,
        chapterId: ch.id,
        sectionId: sec.id,
        title: sec.heading,
        targetItemIds: matchingItems.map((it) => it.id),
        recommendedAction: `Study ${sec.heading}, verify the inline check, and complete ${matchingItems.length} aligned PSAT/NMSQT practice items.`,
      });
    }
  }

  // 8. Study Session Plans (8 — 1 per domain, integrating all 4 workshops)
  const workshopMap = { 2: constructedResponseWorkshops[1].id, 5: constructedResponseWorkshops[2].id, 7: constructedResponseWorkshops[0].id, 8: constructedResponseWorkshops[3].id };
  const studySessionPlans = PSAT_UNITS.map((u, idx) => ({
    id: `psat-session-${String(idx + 1).padStart(2, '0')}`,
    domainId: u.id,
    chapterId: chId(u.unitNumber),
    title: `Session ${idx + 1}: ${u.label} Adaptive Mastery Sprint`,
    durationMinutes: 50,
    focus: `Build speed and accuracy across ${u.shortLabel} (${u.targetItems} original items) under digital adaptive timing.`,
    steps: [
      `Study both sections of ${chapters[idx].title} and review the 4-node workflow diagram.`,
      'Complete both inline section knowledge checks without peeking at rationales.',
      `Drill ${u.targetItems} domain-aligned items logging any misread clues or target-quantity slips.`,
      workshopMap[u.unitNumber]
        ? `Finish with integrated planning workshop (${workshopMap[u.unitNumber]}) and domain flashcards.`
        : 'Close with the domain quick-reference card, 2 flashcards, and memory aid.',
    ],
    sectionIds: chapters[idx].sections.map((s) => s.id),
  }));

  // 9. Spaced Review Plans (8 — 1 per domain)
  const spacedReviewPlans = PSAT_UNITS.map((u, idx) => ({
    id: `psat-spaced-${String(idx + 1).padStart(2, '0')}`,
    domainId: u.id,
    chapterId: chId(u.unitNumber),
    title: `Spaced Retention Cadence: ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((fc) => fc.domainId === u.id).map((fc) => fc.id),
    checkpointNote: `Re-test core ${u.shortLabel} heuristics and trap checks at expanding review intervals.`,
  }));

  // 10. Unit Review Routes (8 — 1 per domain)
  const unitReviewRoutes = PSAT_UNITS.map((u, idx) => ({
    id: `psat-unit-route-${String(idx + 1).padStart(2, '0')}`,
    domainId: u.id,
    chapterId: chId(u.unitNumber),
    title: `Domain ${u.unitNumber} Complete Review: ${u.shortLabel}`,
    sectionIds: chapters[idx].sections.map((s) => s.id),
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
    officialWeightRange: `${u.officialWeightMin}%-${u.officialWeightMax}%`,
  }));

  // 11. Review Ladders (3 progressive tiers)
  const reviewLadders = [
    {
      id: 'psat-ladder-01',
      title: 'Tier 1: High-Leverage Reading & Writing Mastery (2:1 Selection Index Core)',
      description: 'Lock down Craft & Structure, Two-Gate Evidence, Standard English Conventions, and Goal-First Rhetorical Synthesis.',
      chapterIds: [chId(1), chId(2), chId(3), chId(4)],
      workshopIds: [constructedResponseWorkshops[1].id],
    },
    {
      id: 'psat-ladder-02',
      title: 'Tier 2: Algebra, Advanced Math, Data & Geometry Fluency (Domains 5-8)',
      description: 'Master linear systems, quadratic forms, exponential decay, reverse percents, spread intuition, co-functions, and circles.',
      chapterIds: [chId(5), chId(6), chId(7), chId(8)],
      workshopIds: [constructedResponseWorkshops[2].id],
    },
    {
      id: 'psat-ladder-03',
      title: 'Tier 3: National Merit Selection Index & Full Adaptive Module Readiness',
      description: 'Combine Module 1 zero-drop accuracy, Module 2 hard-cluster triage, and Selection Index target allocation across all 8 domains.',
      chapterIds: [chId(1), chId(2), chId(3), chId(4), chId(5), chId(6), chId(7), chId(8)],
      workshopIds: [constructedResponseWorkshops[0].id, constructedResponseWorkshops[3].id],
    },
  ];

  // 12. Practice Forms (3 timed 49-item digital PSAT/NMSQT module samplers: 27 R&W + 22 Math)
  const rwItems = items.filter((it) => it.domainId.startsWith('psat-rw-'));
  const mathItems = items.filter((it) => it.domainId.startsWith('psat-math-'));
  const pickModuleForm = (offset) => {
    const picked = [];
    const seen = new Set();
    for (let i = 0; picked.length < 27; i += 1) {
      const id = rwItems[(offset + i * 3) % rwItems.length].id;
      if (!seen.has(id)) { seen.add(id); picked.push(id); }
    }
    for (let i = 0; picked.length < 49; i += 1) {
      const id = mathItems[(offset + i * 4) % mathItems.length].id;
      if (!seen.has(id)) { seen.add(id); picked.push(id); }
    }
    return picked;
  };

  const practiceForms = [
    {
      id: 'psat-form-a',
      title: 'Practice Form A: Digital PSAT/NMSQT Module 1 Simulation (27 R&W + 22 Math = 49 Items)',
      description: '49 original items mirroring one full R&W module (32 min) plus one full Math module (35 min) across all 8 domains.',
      estimatedMinutes: 67,
      itemIds: pickModuleForm(0),
    },
    {
      id: 'psat-form-b',
      title: 'Practice Form B: Upper-Adaptive Module 2 Challenge (27 R&W + 22 Math = 49 Items)',
      description: '49 original items emphasizing Cross-Text synthesis, Quantitative Evidence, nonlinear quadratics, and geometry shortcuts.',
      estimatedMinutes: 67,
      itemIds: pickModuleForm(1),
    },
    {
      id: 'psat-form-c',
      title: 'Practice Form C: National Merit Readiness Comprehensive Check (49 Items)',
      description: '49 original items spanning all 16 topic routes for final pre-test pacing and Selection Index calibration.',
      estimatedMinutes: 67,
      itemIds: pickModuleForm(2),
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

module.exports = { buildPsatStudyLayers };
