'use strict';

// Study layers for the ACT Enhanced Native Learning Library (act-foundation-pilot-learning-library):
// 4 quickReference, 28 glossary, 6 misconceptionRemediationPlaybooks,
// 4 unscored ACT Strategy & Writing workshops, 20 flashcards (back >= 85c),
// 4 memoryAids, 20 topicDiagnosticRoutes, 8 studySessionPlans,
// 4 spacedReviewPlans, 4 unitReviewRoutes, 3 reviewLadders, 3 timed practiceForms.

const { ACT_UNITS, unitReferences } = require('./act_blueprint.cjs');

function chId(unitNum) {
  return `act-ch-${String(unitNum).padStart(2, '0')}`;
}

function unitId(unitNum) {
  return ACT_UNITS[unitNum - 1].id;
}

function buildActStudyLayers(chapters, items) {
  // 1. Quick Reference Cards (4 — 1 per ACT section)
  const quickReference = [
    {
      id: 'act-qr-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Section 1 Quick Reference: ACT English Punctuation, Syntax & Rhetoric',
      formulas: [
        'Clause Joiners: IC. IC | IC; IC | IC, FANBOYS IC | DC, IC (NEVER IC, IC).',
        'Colon Rule: Complete independent clause BEFORE colon -> list, example, or explanation.',
        'Nonrestrictive Pairs: Match comma-comma, dash-dash, or parens-parens; zero commas on essential nouns.',
        'Pronoun & Possessive: who = he/they, whom = him/them; its/whose/their = possessive (no apostrophe).',
        'Concision Rule: Eliminate redundant pairs and test the shortest grammatically valid wording first.',
      ],
      decisionRules: [
        'Bracket subject and verb on both sides of any punctuation mark before evaluating comma, semicolon, or colon choices.',
        'Circle the noun immediately after an introductory participial phrase to catch dangling modifiers instantly.',
        'Cover answer choices on transition items, state the logical bridge ("but", "so", "also"), then match the exact transition.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'act-qr-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Section 2 Quick Reference: ACT Mathematics Formulas (No Reference Sheet Provided)',
      formulas: [
        'Quadratics: x = [-b +/- sqrt(b^2 - 4ac)] / (2a); vertex x = -b/(2a); sum = -b/a; product = c/a.',
        'Coordinate & Circle: d = sqrt((x2-x1)^2 + (y2-y1)^2); midpoint ((x1+x2)/2, (y1+y2)/2); (x-h)^2 + (y-k)^2 = r^2.',
        'Geometry & Scaling: Polygon sum 180(n-2); Cylinder pi r^2 h; Cone (1/3) pi r^2 h; Sphere (4/3) pi r^3; Area ~ k^2, Vol ~ k^3.',
        'Trig & Logs: SOH-CAH-TOA; sin^2 + cos^2 = 1; Law of Cosines c^2 = a^2 + b^2 - 2ab cos C; log_b(x) = y <-> b^y = x.',
        'Stats & Counting: Sum = Mean x n; nPr = n!/(n-r)!; nCr = n!/(r!(n-r)!); P(A or B) = P(A) + P(B) - P(A and B).',
      ],
      decisionRules: [
        'Memorize 3-4-5, 5-12-13, 8-15-17, 30-60-90, and 45-45-90 triangles—the ACT supplies zero geometry formulas on test day.',
        'Convert successive percent changes to decimal multipliers immediately (never add raw discounts or markups).',
        'When algebra stalls on a single-variable item, back-solve starting from choice B or C or plug clean test numbers.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'act-qr-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Section 3 Quick Reference: ACT Reading Evidence & Paired-Passage Strategy',
      formulas: [
        'Passage Map: 5-word margin tag per paragraph capturing thesis, pivot, and concluding takeaway.',
        'Elimination Filter: Reject choices that are Too Narrow, Too Extreme, Reversed, or Half-Right.',
        'Vocabulary Loop: Blank word -> read full sentence -> predict plain synonym -> match exact connotation.',
        'Paired Workflow: Read A -> Answer A-only -> Read B -> Answer B-only -> Synthesize Both.',
        'Pacing Target: ~8-9 minutes per passage (3 min active mapping + 5-6 min evidence-anchored answering).',
      ],
      decisionRules: [
        'Point to the exact anchor sentence in the passage before confirming any detail or inference choice.',
        'On function items ("mainly serves to"), audit the opening verb ("illustrate", "qualify", "refute") against paragraph role.',
        'Never import outside knowledge or accept a choice whose second clause adds an unstated detail.',
      ],
      references: unitReferences(3),
    },
    {
      id: 'act-qr-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Section 4 Quick Reference: ACT Science Reasoning Tables, Controls & Viewpoints',
      formulas: [
        'Linear Rate & Interpolation: Slope = (y2 - y1)/(x2 - x1); midpoint at halfway x = (y1 + y2)/2.',
        'Log & Decay Scales: Each -1 pH unit = 10x [H+]; k half-lives leaves (1/2)^k of initial sample.',
        'Physical Scaling: Dilution C1 V1 = C2 V2; Gas P1 V1 / T1 = P2 V2 / T2 (T in Kelvin = C + 273).',
        'Control Isolation: Compare TWO trials where ONLY the tested independent variable changes.',
        'Conflicting Viewpoints: 5-word causal summary per scientist + underline exact point of divergence.',
      ],
      decisionRules: [
        'Inspect table column headers, units, and constant conditions first—skip dense apparatus prose until a question demands it.',
        'On 2x2 "Yes/No, because..." items, lock the factual Yes/No polarity first, then verify the exact number in the because clause.',
        'Treat every competing viewpoint as a self-contained text model; never override passage models with outside memory.',
      ],
      references: unitReferences(4),
    },
  ];

  // 2. Glossary (28 terms — 7 per section)
  const glossarySpecs = [
    [1, 'Comma Splice', 'Grammatical error joining two complete independent clauses with only a comma and no coordinating conjunction.'],
    [1, 'Nonrestrictive Appositive', 'Removable renaming phrase set off by matched commas, dashes, or parentheses without altering core sentence identity.'],
    [1, 'Dangling Modifier', 'Introductory descriptive phrase whose logical actor fails to appear immediately after the opening comma.'],
    [1, 'Parallel Structure', 'Consistent grammatical form across coordinated items in a list, comparison, or correlative pair.'],
    [1, 'Subordinating Conjunction', 'Word such as although, because, or while that converts an independent clause into a dependent clause.'],
    [1, 'Rhetorical Concision', 'Expressing an exact meaning cleanly without redundant words, filler phrases, or padded passive constructions.'],
    [1, 'Logical Transition', 'Connecting word or phrase (however, consequently, moreover) signaling the exact relationship between adjacent ideas.'],
    [2, 'Quadratic Discriminant', 'Expression b^2 - 4ac determining whether ax^2 + bx + c = 0 has two, one, or zero real solutions.'],
    [2, 'Vieta Formulas', 'Coefficient shortcuts giving sum of quadratic roots as -b/a and product of roots as c/a directly.'],
    [2, 'Successive Percent Multiplier', 'Decimal factor (1 +/- p/100) chained multiplicatively to compute exact compound percentage changes.'],
    [2, 'Complex Conjugate', 'Pair a + bi and a - bi whose product equals the real value a^2 + b^2, used to rationalize denominators.'],
    [2, 'Matrix Determinant (2x2)', 'Scalar quantity ad - bc for [[a, b], [c, d]] governing invertibility and area scaling.'],
    [2, 'Law of Cosines', 'General triangle identity c^2 = a^2 + b^2 - 2ab cos(C) solving non-right SAS and SSS triangles.'],
    [2, 'Combinations vs. Permutations', 'Unordered selections nCr = n!/(r!(n-r)!) versus ordered arrangements nPr = n!/(n-r)! for choosing r items.'],
    [3, 'Scope Trap', 'Main-idea distractor that is either too narrow (one paragraph) or too sweeping beyond passage bounds.'],
    [3, 'Disciplined Inference', 'Conclusion logically required by explicit passage clues without introducing outside speculation.'],
    [3, 'Secondary Word Meaning', 'Context-specific definition of a common word (e.g., checked = restrained) tested on vocabulary-in-context items.'],
    [3, 'Rhetorical Function', 'Strategic role a sentence, anecdote, or quotation performs in advancing an author central argument.'],
    [3, 'Half-Right Distractor', 'Answer choice matching textual facts in its opening clause while smuggling an unsupported claim into its second half.'],
    [3, 'Narrative Distance', 'Gap in perspective or hindsight between a retrospective narrator and the younger experiencing character.'],
    [3, 'Cross-Passage Synthesis', 'Evaluating exact agreement, divergence, or likely rebuttal between two paired passages on a shared issue.'],
    [4, 'Direct vs. Inverse Trend', 'Covariation where dependent y rises with independent x (direct) versus falls as x increases (inverse).'],
    [4, 'Linear Interpolation', 'Estimating an unmeasured intermediate value proportionally between two flanking data rows.'],
    [4, 'Saturation Plateau', 'Physical upper ceiling where a dependent response levels off despite further increases in input.'],
    [4, 'Independent Variable', 'Experimental factor deliberately manipulated by investigators across trials to test its causal effect.'],
    [4, 'Negative Control Group', 'Baseline trial omitting the active treatment to isolate genuine treatment effects from background drift.'],
    [4, 'Confounding Variable', 'Uncontrolled secondary factor varying alongside the tested variable, preventing clean causal attribution.'],
    [4, 'Discriminating Evidence', 'New experimental observation matching one scientist model prediction while directly contradicting a rival model.'],
  ];

  const glossary = glossarySpecs.map(([unit, term, definition], idx) => ({
    id: `act-gloss-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    term,
    definition,
    references: unitReferences(unit),
  }));

  // 3. Misconception Remediation Playbooks (6)
  const misconceptionRemediationPlaybooks = [
    {
      id: 'act-pb-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Eliminating Comma Splices, Colon Misuse, and Dangling Modifiers',
      targetMisconception: 'Punctuating by spoken pauses instead of clause structure and failing to verify the subject noun right after introductory participles.',
      stages: [
        { stage: 1, title: 'Classify Both Sides', instruction: 'Test whether the words before and after the punctuation mark can each stand alone as a full sentence.' },
        { stage: 2, title: 'Enforce Colon & Pair Rules', instruction: 'Allow a colon ONLY after a complete clause, and ensure nonrestrictive elements use identical opening/closing punctuation.' },
        { stage: 3, title: 'Audit Introductory Actors', instruction: 'Check that the first noun following an opening -ing/-ed phrase is the exact person or object doing that action.' },
      ],
      references: unitReferences(1),
    },
    {
      id: 'act-pb-02',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Defeating Wordiness, Prepositional Agreement Traps, and Off-Topic Additions',
      targetMisconception: 'Choosing wordy "formal-sounding" options, matching verbs to prepositional nouns, or keeping interesting but off-focus sentences.',
      stages: [
        { stage: 1, title: 'Cross Out Prepositions', instruction: 'Strike through every "of/in/with/along with" phrase to expose the true singular or plural subject before choosing a verb.' },
        { stage: 2, title: 'Test Shortest Valid Choice', instruction: 'Eliminate redundant doublets ("past history", "repeat again") and confirm the briefest sound wording preserves meaning.' },
        { stage: 3, title: 'Check Paragraph Focus', instruction: 'On add/delete items, accept a sentence ONLY when it advances the exact topic of that specific paragraph.' },
      ],
      references: unitReferences(1),
    },
    {
      id: 'act-pb-03',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Mastering Percent Multipliers, Quadratic Shortcuts, and Function Shifts',
      targetMisconception: 'Adding successive percentage changes linearly, dropping middle terms in (a+b)^2, or reversing horizontal shift direction f(x-h).',
      stages: [
        { stage: 1, title: 'Multiply Percent Factors', instruction: 'Convert every p% change into (1 + p/100) or (1 - p/100) and multiply sequentially rather than adding percents.' },
        { stage: 2, title: 'Deploy Vieta & Discriminant', instruction: 'Read root count from b^2 - 4ac, vertex x from -b/(2a), sum from -b/a, and product from c/a.' },
        { stage: 3, title: 'Anchor Inside-Outside Shifts', instruction: 'Remember inside-parenthesis changes act horizontally and inverted (x - h moves right), while outside +k moves up.' },
      ],
      references: unitReferences(2),
    },
    {
      id: 'act-pb-04',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Zero-Formula-Sheet Geometry, Trigonometry, and Mean-Sum Pivots',
      targetMisconception: 'Forgetting sqrt(r^2) in circle equations, scaling volume linearly instead of by k^3, or averaging subgroup means unweighted.',
      stages: [
        { stage: 1, title: 'Spot Triples & Scaling', instruction: 'Check 3-4-5, 5-12-13, 30-60-90, and 45-45-90 immediately; apply k^2 for area and k^3 for volume scaling.' },
        { stage: 2, title: 'Read Circles & Trig Cleanly', instruction: 'Take sqrt of the RHS for circle radius and verify radian/degree mode plus Law of Cosines for non-right triangles.' },
        { stage: 3, title: 'Convert Means to Sums', instruction: 'Write Total = Mean x n on line 1 for every missing-score or weighted-average problem.' },
      ],
      references: unitReferences(2),
    },
    {
      id: 'act-pb-05',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Preventing Half-Right Reading Traps, Extreme Scope, and Paired Bleed',
      targetMisconception: 'Picking choices true of one paragraph for whole-passage main idea or relying on primary dictionary meanings on context vocabulary items.',
      stages: [
        { stage: 1, title: 'Map Paragraph Arcs', instruction: 'Note a 5-word tag per paragraph so whole-passage claims are checked across intro, shifts, and conclusion.' },
        { stage: 2, title: 'Audit Every Clause', instruction: 'Verify both halves of detail/inference choices directly against anchor lines; reject any unsupported modifier.' },
        { stage: 3, title: 'Isolate Paired Passages', instruction: 'Complete A-only items right after reading Passage A before touching Passage B or cross-passage synthesis.' },
      ],
      references: unitReferences(3),
    },
    {
      id: 'act-pb-06',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Surgical Science Table Reading, Single-Variable Isolation, and Viewpoint Mapping',
      targetMisconception: 'Reading full apparatus prose before checking questions, comparing confounded trials, or applying outside memory to Conflicting Viewpoints.',
      stages: [
        { stage: 1, title: 'Lock Headers & Units First', instruction: 'Read the question variable and constant conditions first, then locate the exact row/column and check unit prefixes.' },
        { stage: 2, title: 'Pair Identical-Constant Trials', instruction: 'Select two trials differing solely in the target independent variable when auditing experimental causality.' },
        { stage: 3, title: 'Tag Competing Mechanisms', instruction: 'Summarize each scientist cause in 5 words and match new evidence strictly where their predictions diverge.' },
      ],
      references: unitReferences(4),
    },
  ];

  // 4. Four Unscored ACT Strategy & Writing Workshops (100% unique frames/criteria/outlines/pitfalls)
  const constructedResponseWorkshops = [
    {
      id: 'act-ws-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Workshop 1 (Optional ACT Writing): Three-Perspective Synthesis Essay on Automated Transit',
      frqType: 'ACT Writing 3-Perspective Synthesis (Unscored Planning Workshop)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'Cities increasingly debate replacing human-driven municipal buses with autonomous electric shuttles. Perspective 1 argues automation lowers operating costs and expands late-night access for shift workers. Perspective 2 warns rapid deployment displaces union transit drivers and risks safety failures in severe weather. Perspective 3 contends automation succeeds only when phased in slowly with driver-retraining guarantees and human safety monitors. Plan a unified 40-minute ACT Writing essay that establishes your own clear thesis and evaluates its relationship to all three perspectives with concrete civic reasoning.',
      taskParts: [
        '(a) Craft a nuanced thesis positioning your stance relative to Perspectives 1, 2, and 3',
        '(b) Analyze strengths and limits of Perspective 1 (cost/access) and Perspective 2 (labor/safety)',
        '(c) Synthesize Perspective 3 (phased retraining) into concrete policy trade-offs and a counterargument rebuttal',
      ],
      planningFrame: [
        'Introduction (5 min): Frame the municipal transit dilemma, summarize the core tension between service expansion and workforce/safety risks, and state an explicit conditional thesis.',
        'Body 1 & 2 (20 min): Evaluate Perspective 1 economic gains against Perspective 2 labor-displacement and bad-weather safety hazards using specific municipal analogies (e.g., rail automation pilots).',
        'Body 3 & Conclusion (15 min): Engage Perspective 3 phased safeguards, anticipate a fiscal counterargument ("retraining slows savings"), and conclude on democratic accountability.',
      ],
      successCriteria: [
        'Explicitly engages and evaluates ALL THREE perspectives by substance rather than merely listing them in separate isolated summaries.',
        'Advances a distinct, unified personal thesis that reconciles access equity, worker transition, and measurable safety benchmarks.',
        'Uses concrete, non-cliched civic examples, clear topic sentences, and varied sentence structure with strong transition logic.',
      ],
      sampleOutline: [
        'Thesis: Cities should adopt autonomous shuttles only along low-complexity fixed corridors paired with funded operator retraining—capturing Perspective 1 off-peak access while honoring Perspective 2 safety and workforce obligations through Perspective 3 phased governance.',
        'Perspective 1 vs. 2 Analysis: Lower per-mile labor costs can restore cut midnight bus routes for hospital and warehouse workers (P1), yet unverified snow-sensor performance and sudden layoffs would erode public trust and household stability (P2).',
        'Synthesis & Rebuttal: Although critics note retraining and onboard safety monitors trim short-term savings (rebutting P1 pure-efficiency view), phased deployment prevents costly accidents and preserves municipal coalitions needed to scale transit long-term (elevating P3).',
      ],
      commonPitfalls: [
        'Summarizing Perspectives 1, 2, and 3 sequentially without ever articulating your own unifying argument.',
        'Ignoring one of the three perspectives, which caps Ideas & Analysis depth on ACT Writing rubrics.',
        'Using vague hypothetical assertions ("technology always helps everyone") instead of concrete civic trade-offs.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'act-ws-02',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Workshop 2 (English Rhetoric & Concision Audit): Diagnosing 10-Error Passage Revision',
      frqType: 'ACT English Passage-Editing & Concision Audit (Unscored Workshop)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'A draft 250-word profile of marine acoustics researcher Dr. Priya Nair contains embedded ACT English traps: two comma splices, one dangling participial modifier, one subject-verb agreement trap across a long prepositional phrase, two redundant wordy phrases, one tone-breaking slang verb, one mismatched nonrestrictive dash-comma pair, one illogical "Therefore" contrast transition, and one off-topic biographical sentence inside a technical hydrophone paragraph. Walk through a disciplined 4-pass editing audit to identify, classify, and cleanly revise all ten issues under an 8-minute passage budget.',
      taskParts: [
        '(a) Pass 1 (Clause & Modifier Scan): Locate and repair comma splices, mismatched nonrestrictive pairs, and dangling participles',
        '(b) Pass 2 (Agreement & Concision): Strip prepositional phrases for verb agreement, cut redundancies, and align register',
        '(c) Pass 3 (Rhetorical Flow): Replace illogical transitions and justify deleting off-topic detail based on paragraph unity',
      ],
      planningFrame: [
        'Grammar Pass (3 min): Bracket every subject-verb pair across commas/semicolons/dashes and test introductory -ing/-ed modifiers against the immediate post-comma noun.',
        'Language Pass (2.5 min): Strike out duplicate meanings ("collaborated together", "annual yearly") and swap informal slang for neutral scientific register.',
        'Rhetoric Pass (2.5 min): Label the exact before/after logic of every transition word and evaluate whether each candidate sentence advances the hydrophone paragraph goal.',
      ],
      successCriteria: [
        'Distinguishes mechanical convention errors (clause boundaries, agreement) from stylistic language errors (concision, register) without over-editing valid prose.',
        'Corrects every punctuation boundary using matched pairs or valid independent-clause joiners (semicolon, period, comma + FANBOYS).',
        'Justifies transition swaps and sentence deletions strictly by surrounding paragraph cohesion rather than isolated factual interest.',
      ],
      sampleOutline: [
        'Clause & Modifier Repairs: Replace comma splices with semicolons or subordination; match opening dashes with closing dashes; move "Dr. Nair" immediately after "Listening through underwater microphones,".',
        'Agreement & Concision Repairs: Match singular "array" in "An array of deep-sea sensors records..." to singular "records"; condense "at the current point in time" to "now" and replace "totally crushed" with "surpassed".',
        'Rhetoric Repairs: Swap "Therefore" to "However" where storm noise obstructed recordings, and delete the sentence about her childhood piano lessons because the paragraph focuses exclusively on hydrophone calibration.',
      ],
      commonPitfalls: [
        'Assuming "NO CHANGE" is rarely correct when statistically it is the right answer roughly one-quarter of the time.',
        'Fixing a comma splice by inserting a lone coordinating conjunction without keeping the required comma.',
        'Selecting an overly ornate verbose replacement when a tight, direct phrasing preserves full meaning.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'act-ws-03',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Workshop 3 (Mathematics Pacing & Formula Drill): Two-Pass Strategy for ACT Enhanced Math',
      frqType: 'ACT Mathematics Pacing, Back-Solving & Formula Audit (Unscored Workshop)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'Under ACT Enhanced Mathematics, questions escalate from foundational algebra/geometry toward dense multi-step modeling, matrices, trigonometry, and probability with zero provided formula sheet. Design a reproducible two-pass pacing and error-prevention protocol covering: (1) a 90-second pre-test formula dump from memory, (2) a First-Pass 45-second triage rule separating instant algebraic solves from flag-and-return items, and (3) a Second-Pass toolkit combining choice back-solving, strategic number plugging, and unit/magnitude sanity checks.',
      taskParts: [
        '(a) Compile a 12-formula zero-reference-sheet memory card spanning quadratics, circles, solids, trig, and counting',
        '(b) Establish explicit triage checkpoints and 45-second bailout criteria for Pass 1 vs. Pass 2',
        '(c) Apply back-solving and test-value substitution cleanly to two representative multi-step word problems',
      ],
      planningFrame: [
        'Memory Dump (2 min): Write quadratic vertex/discriminant, circle equation, 30-60-90/45-45-90 ratios, Law of Cosines, volume formulas, and nCr/nPr cleanly before starting.',
        'Pass 1 Triage (30 min): Bank all straightforward algebra, geometry, and stats items cleanly; flag dense multi-step setups after 45 seconds without losing momentum.',
        'Pass 2 Recovery (18 min): Attack flagged items with middle-value back-solving (test B/C first), clean test numbers (n = 2 or 100 for percents), and final bubble-check verification.',
      ],
      successCriteria: [
        'Recalls all core geometry, circle, quadratic, logarithm, trigonometry, and combinatorics formulas accurately without external lookup.',
        'Prevents time-sink traps on hard mid-test items so easy late-section questions are never left rushed or blank.',
        'Verifies final target quantity (e.g., answering 2x + 1 rather than x, or radius rather than diameter) before marking each answer.',
      ],
      sampleOutline: [
        'Formula Core: Vertex -b/(2a), circle (x-h)^2+(y-k)^2=r^2, sphere (4/3)pi r^3, cone (1/3)pi r^2 h, polygon 180(n-2), Law of Cosines, log_b(x)=y <-> b^y=x, Sum = Mean x n.',
        'Two-Pass Rhythm: Solve crisp items at ~45-60 seconds each during Pass 1; flag any word problem lacking a clear equation after 45 seconds and circle back with fresh eyes.',
        'Strategic Back-Solve: When choices are numeric values sorted ascending, test the middle choice first to eliminate 2-3 options in one arithmetic pass; always re-read the final question phrase ("find the perimeter, not side length").',
      ],
      commonPitfalls: [
        'Solving accurately for x and picking that value when the question actually asked for 3x - 2 or the larger angle.',
        'Burning four minutes stubbornly on one complex matrix or trig item while leaving three accessible probability items unread.',
        'Leaving your calculator in radians when evaluating degrees (or vice versa) on right-triangle trigonometry problems.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'act-ws-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Workshop 4 (Science Data & Conflicting Viewpoints): Rapid Evidence Arbitration Protocol',
      frqType: 'ACT Science Data & Conflicting Viewpoints Protocol (Unscored Workshop)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'ACT Science mixes quick Data Representation tables, multi-experiment Research Summaries, and text-dense Conflicting Viewpoints passages under strict pacing. Construct a repeatable passage-triage protocol that distinguishes your reading strategy for Data/Experiment passages (table-first lookup, single-variable trial pairing, linear/log rate checks) from Conflicting Viewpoints passages (intro shared premise + 5-word causal summary per scientist + discriminating evidence matching), and test it on a multi-trial enzyme kinetics and two-model glacial retreat comparison.',
      taskParts: [
        '(a) Contrast the table-first Data/Experiment workflow against the viewpoint-mapping Conflicting Viewpoints workflow',
        '(b) Practice single-variable trial isolation and linear vs. logarithmic rate verification across a two-table dataset',
        '(c) Build a 2x2 Yes/No-because verification checklist and a discriminating-evidence test for competing hypotheses',
      ],
      planningFrame: [
        'Passage Classification (15 sec): Identify immediately whether the passage is Data/Research (go straight to column headers, units, and item 1) or Conflicting Viewpoints (read intro + first/last sentences of each scientist first).',
        'Quantitative Verification (3 min): Check whether rows change by equal steps (linear interpolation) or multiplicative steps (pH 10x, half-life 1/2), and lock constant conditions before reading values.',
        'Viewpoint Arbitration (3 min): Write a 5-word cause tag per scientist, separate shared premises from mechanisms, and verify that any "strengthens A / weakens B" choice predicts opposite outcomes under A vs. B.',
      ],
      successCriteria: [
        'Avoids reading dense apparatus paragraphs upfront on Data Representation sets, cutting lookup time while preserving 100% unit accuracy.',
        'Isolates exactly one varying independent variable across paired trials when answering experimental-design items.',
        'Separates shared background observations from divergent causal mechanisms cleanly across Conflicting Viewpoints.',
      ],
      sampleOutline: [
        'Data & Research Flow: Scan Table 1/2 column labels, units, and fixed parameters -> answer direct lookup and interpolation items -> pair identical-control trials for variable-isolation items -> audit Yes/No polarity before verifying because-clause numbers.',
        'Conflicting Viewpoints Flow: Read opening phenomenon (shared facts) -> tag S1 ("basal meltwater lubricates ice") vs. S2 ("warm ocean currents undercut ice shelves") -> answer single-scientist items first -> solve cross-scientist agreement and discriminating-test items.',
        'Verification Check: Confirm Celsius-to-Kelvin conversion on gas ratios, check 10^delta_pH scaling on acidity tables, and reject any evidence that both competing scientists predict identically.',
      ],
      commonPitfalls: [
        'Reading an entire 3-paragraph lab apparatus description word-for-word before discovering four of five questions are simple table lookups.',
        'Forgetting to check which constant parameter (such as pH 5 vs. pH 8) differentiates Table 1 from Table 2.',
        'Picking a true real-world scientific fact that contradicts the specific model assigned to Scientist 1 in the passage.',
      ],
      references: unitReferences(4),
    },
  ];

  // 5. Flashcards (20 — 5 per ACT section, every back >= 85 chars and 100% unique)
  const flashcardSpecs = [
    [1, 'What are the four standard ways to repair a comma splice joining two independent clauses on ACT English?', 'Replace the comma with a period, insert a semicolon, keep the comma and add a FANBOYS coordinating conjunction, or subordinate one clause into a dependent clause.'],
    [1, 'What strict structural rule governs placing a colon in Standard Written English?', 'Everything preceding the colon must form a complete independent clause; never insert a colon directly after a verb like "are" or after phrases such as "such as" or "including".'],
    [1, 'How do you spot and repair a dangling participial modifier opening a sentence?', 'Check the exact noun standing immediately after the opening comma—that noun MUST be the person or object performing the introductory -ing or -ed action.'],
    [1, 'How do you distinguish "who" vs. "whom" and "its" vs. "it\'s" rapidly under ACT pacing?', 'Substitute he/they for "who" (subject) and him/them for "whom" (object); expand "it\'s" to "it is" every time—possessive "its" never takes an apostrophe.'],
    [1, 'What single rule governs "Should the writer add or delete this sentence?" questions?', 'Decide YES or NO strictly by whether the sentence advances the exact focus of that specific paragraph—never keep an off-topic tangent merely because it is factually true.'],
    [2, 'Why does a 25% markup followed by a 25% discount NOT return an item to its original price?', 'Successive percent changes multiply: 1.25 x 0.75 = 0.9375, leaving the final price 6.25% lower because the 25% reduction is taken off the larger marked-up price.'],
    [2, 'What are the Vieta shortcuts and vertex x-coordinate for ax^2 + bx + c = 0?', 'The vertex lies at x = -b / (2a), the sum of the two roots equals -b / a, the product of the two roots equals c / a, and b^2 - 4ac counts real roots directly.'],
    [2, 'How do you read the center and radius from (x - h)^2 + (y - k)^2 = r^2 without falling into the two classic ACT traps?', 'Flip the signs inside both parentheses to read center (h, k), and always take the positive square root of the right-hand constant to get radius r.'],
    [2, 'How do perimeter, surface area, and volume respond when every linear dimension of a similar 3D solid is scaled by factor k?', 'Every linear length scales by k, every surface or cross-sectional area scales by k^2, and total 3D volume scales by k^3 (tripling edges multiplies volume by 27).'],
    [2, 'What is the fastest way to solve any ACT Math problem asking for a missing test score to achieve a target average?', 'Convert averages immediately into total sums using Sum = Mean x Count, then subtract the existing partial sum from the target total sum.'],
    [3, 'What are the three classic scope traps that invalidate wrong answers on ACT Reading main-idea questions?', 'Watch for choices that are too narrow (true of only one paragraph), too broad/extreme (absolutes absent from text), or reversed (stating a rival view the author refuted).'],
    [3, 'Why is a "half-right" detail choice one of the deadliest distractors in ACT Reading?', 'Because test writers pair an accurate opening clause from the passage with a subtle unsupported adjective or fabricated second clause that disqualifies the entire option.'],
    [3, 'What four-step strategy defeats secondary-meaning traps on ACT Reading vocabulary-in-context items?', 'Cover the choices, blank out the target word in its full sentence, predict your own plain synonym from context clues, and pick the choice matching exact meaning and tone.'],
    [3, 'How should you sequence your workflow on an ACT Reading paired-passage set (Passage A & Passage B)?', 'Read Passage A and answer A-only questions immediately, then read Passage B and answer B-only questions, saving cross-passage synthesis items for last to prevent bleed.'],
    [3, 'What is the difference between describing WHAT a paragraph says versus its rhetorical function ("mainly serves to")?', 'Rhetorical function asks what strategic job the paragraph performs for the overall argument—such as illustrating a principle, conceding a limit, or refuting an older claim.'],
    [4, 'What should you inspect first before reading dense lab prose on an ACT Science Data Representation passage?', 'Inspect table column headers, units, axis scales, and constant controlled parameters first, then jump straight to the question variables for surgical lookup.'],
    [4, 'How do you select the right pair of experimental trials to isolate the causal effect of a single independent variable?', 'Choose two trials in which the target independent variable changes while every other experimental parameter remains strictly identical across both rows.'],
    [4, 'How do logarithmic pH units and radioactive half-life intervals scale quantitatively on ACT Science tables?', 'Each 1-unit drop in pH multiplies hydrogen ion concentration [H+] by 10x (a 2-unit drop = 100x), and each elapsed half-life cuts remaining isotope mass by 1/2.'],
    [4, 'What two-step check guarantees accuracy on 2x2 "Yes/No, because..." ACT Science questions?', 'First determine the factual Yes/No direction straight from the data table to eliminate two choices, then verify every number and trend inside the remaining "because" clauses.'],
    [4, 'What kind of new experimental observation cleanly arbitrates between two hypotheses in an ACT Conflicting Viewpoints passage?', 'An observation that directly matches the specific prediction of one scientist model while contradicting the rival model—ignoring facts both viewpoints accept equally.'],
  ];

  const flashcards = flashcardSpecs.map(([unit, front, back], idx) => ({
    id: `act-fc-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    front,
    back,
    references: unitReferences(unit),
  }));

  // 6. Memory Aids (4 — 1 per ACT section)
  const memoryAidSpecs = [
    [1, 'CLAUSE -> MODIFIER -> CONCISION -> BRIDGE', 'Classify independent clauses first, anchor opening participles to the next noun, cut redundant padding, and verify transition logic across both sentences.'],
    [2, 'MULTIPLY PERCENTS | SUM = MEAN x N | SCALE k / k^2 / k^3', 'Chain decimal multipliers, pivot averages into totals, check Pythagorean triples and sqrt(r^2), and cube linear factors for 3D volume.'],
    [3, 'MAP -> ANCHOR -> PREDICT -> ISOLATE A THEN B', 'Tag each paragraph in 5 words, verify every half of detail choices in text, predict vocab from context, and finish Passage A items before reading B.'],
    [4, 'HEADERS FIRST | VARY ONE | POLARITY THEN NUMBER', 'Scan table units and constants first, isolate one independent variable per trial pair, and lock Yes/No before checking numbers or scientist divergence.'],
  ];

  const memoryAids = memoryAidSpecs.map(([unit, title, mnemonic], idx) => ({
    id: `act-aid-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    title,
    mnemonic,
    applicationTip: `Trigger this ACT ${ACT_UNITS[unit - 1].shortLabel} anchor at the start of every timed passage or problem block.`,
    references: unitReferences(unit),
  }));

  // 7. Topic Diagnostic Routes (20 — 1 per section across all 4 chapters)
  const topicDiagnosticRoutes = [];
  let routeIdx = 0;
  for (const ch of chapters) {
    for (const sec of ch.sections) {
      routeIdx += 1;
      const matchingItems = items.filter((it) => it.learningSectionId === sec.id);
      topicDiagnosticRoutes.push({
        id: `act-route-${String(routeIdx).padStart(2, '0')}`,
        domainId: ch.domainId,
        chapterId: ch.id,
        sectionId: sec.id,
        title: sec.heading,
        targetItemIds: matchingItems.map((it) => it.id),
        recommendedAction: `Study ${sec.heading}, verify the worked matrix and inline check, and complete ${matchingItems.length} aligned ACT practice items.`,
      });
    }
  }

  // 8. Study Session Plans (8 — 4 section foundations + 4 timed synthesis sprints)
  const studySessionPlans = [
    ...ACT_UNITS.map((u, idx) => ({
      id: `act-session-${String(idx + 1).padStart(2, '0')}`,
      domainId: u.id,
      chapterId: chId(u.unitNumber),
      title: `Session ${idx + 1}: ACT ${u.shortLabel} Core Foundations (${u.targetItems} Items)`,
      durationMinutes: 55,
      focus: `Master all 5 ${u.shortLabel} chapter sections, inline checks, quick-reference rules, and targeted practice items.`,
      steps: [
        `Read all 5 sections of ${chapters[idx].title} and review the 4-node workflow diagram.`,
        'Complete all 5 inline section knowledge checks cleanly before inspecting rationales.',
        `Drill 25 ${u.shortLabel} items focusing on error classification and pacing discipline.`,
        'Close with the section quick-reference card, 5 flashcards, and memory aid.',
      ],
      sectionIds: chapters[idx].sections.map((s) => s.id),
    })),
    {
      id: 'act-session-05',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Session 5: English Rhetoric Audit & Optional ACT Writing Synthesis (Workshops 1 & 2)',
      durationMinutes: 60,
      focus: 'Combine 4-pass English editing precision with structured 3-perspective ACT Writing essay outlining.',
      steps: [
        'Complete Workshop 2 (10-Error English Concision & Rhetoric Audit) under an 8-minute timer.',
        'Complete Workshop 1 (ACT Writing 3-Perspective Synthesis) drafting a thesis and balanced 3-perspective outline.',
        'Audit Playbooks 1 and 2 plus all 5 English flashcards.',
      ],
      sectionIds: [chapters[0].sections[0].id, chapters[0].sections[3].id, chapters[0].sections[4].id],
    },
    {
      id: 'act-session-06',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Session 6: Zero-Formula-Sheet Mathematics Sprint & Two-Pass Triage (Workshop 3)',
      durationMinutes: 60,
      focus: 'Drill quadratics, circles, trig, scaling, and probability under ACT Enhanced two-pass timing.',
      steps: [
        'Complete Workshop 3 (90-second memory formula dump + two-pass triage protocol).',
        'Solve 30 mixed Mathematics items practicing middle-value back-solving and Sum = Mean x n pivots.',
        'Review Playbooks 3 and 4 plus all 5 Mathematics flashcards.',
      ],
      sectionIds: [chapters[1].sections[1].id, chapters[1].sections[2].id, chapters[1].sections[3].id],
    },
    {
      id: 'act-session-07',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Session 7: Evidence-First Reading & Science Viewpoint Arbitration (Workshop 4)',
      durationMinutes: 60,
      focus: 'Pair active Reading paragraph mapping with table-first Science Reasoning and Conflicting Viewpoints.',
      steps: [
        'Complete Workshop 4 (Science Data & Conflicting Viewpoints Protocol).',
        'Complete a mixed 25-item Reading + Science block verifying exact line anchors and single-variable trial pairs.',
        'Audit Playbooks 5 and 6 plus Reading/Science flashcards.',
      ],
      sectionIds: [chapters[2].sections[1].id, chapters[2].sections[4].id, chapters[3].sections[2].id, chapters[3].sections[4].id],
    },
    {
      id: 'act-session-08',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Session 8: Full Four-Section ACT Enhanced Timed Readiness Simulation',
      durationMinutes: 75,
      focus: 'Run Practice Form A across English, Mathematics, Reading, and Science Reasoning and conduct an error-log audit.',
      steps: [
        'Complete timed Practice Form A (60 balanced items spanning all 4 sections and 20 skill topics).',
        'Tag every missed item as concept gap, misread target, or pacing rush.',
        'Re-drill the lowest two topic diagnostic routes and all 4 memory aids.',
      ],
      sectionIds: [chapters[0].sections[4].id, chapters[1].sections[4].id, chapters[2].sections[4].id, chapters[3].sections[4].id],
    },
  ];

  // 9. Spaced Review Plans (4 — 1 per ACT section)
  const spacedReviewPlans = ACT_UNITS.map((u, idx) => ({
    id: `act-spaced-${String(idx + 1).padStart(2, '0')}`,
    domainId: u.id,
    chapterId: chId(u.unitNumber),
    title: `Spaced Retention Cadence: ACT ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((fc) => fc.domainId === u.id).map((fc) => fc.id),
    checkpointNote: `Re-test core ${u.shortLabel} rules, formulas, and trap-avoidance heuristics at expanding intervals.`,
  }));

  // 10. Unit Review Routes (4 — 1 per ACT section)
  const unitReviewRoutes = ACT_UNITS.map((u, idx) => ({
    id: `act-unit-route-${String(idx + 1).padStart(2, '0')}`,
    domainId: u.id,
    chapterId: chId(u.unitNumber),
    title: `Section ${u.unitNumber} Complete Review: ${u.shortLabel}`,
    sectionIds: chapters[idx].sections.map((s) => s.id),
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
    officialWeightRange: `${u.officialWeightMin}%-${u.officialWeightMax}%`,
  }));

  // 11. Review Ladders (3 progressive tiers)
  const reviewLadders = [
    {
      id: 'act-ladder-01',
      title: 'Tier 1: Core Conventions & Quantitative Foundations (English + Essential Math)',
      description: 'Lock down clause boundaries, verb/modifier accuracy, percent multipliers, linear systems, and geometric triples.',
      chapterIds: [chId(1), chId(2)],
      workshopIds: [constructedResponseWorkshops[1].id, constructedResponseWorkshops[2].id],
    },
    {
      id: 'act-ladder-02',
      title: 'Tier 2: Analytical Reading & Quantitative Data Reasoning (Reading + Science)',
      description: 'Build speed on line-anchored inferences, paired passages, linear/log table scaling, and controlled trial isolation.',
      chapterIds: [chId(3), chId(4)],
      workshopIds: [constructedResponseWorkshops[3].id],
    },
    {
      id: 'act-ladder-03',
      title: 'Tier 3: Full-Composite Mastery & Optional Writing Synthesis (All 4 Sections)',
      description: 'Integrate all 20 skill routes under timed multi-section pacing plus 3-perspective ACT Writing argumentation.',
      chapterIds: [chId(1), chId(2), chId(3), chId(4)],
      workshopIds: [constructedResponseWorkshops[0].id],
    },
  ];

  // 12. Practice Forms (3 timed 60-item multi-section ACT Enhanced forms)
  const pickBalancedForm = (offset) => {
    const picked = [];
    const seen = new Set();
    for (let i = 0; picked.length < 60 && i < items.length * 2; i += 1) {
      const id = items[(offset + i * 3) % items.length].id;
      if (!seen.has(id)) {
        seen.add(id);
        picked.push(id);
      }
    }
    return picked;
  };

  const practiceForms = [
    {
      id: 'act-form-a',
      title: 'Practice Form A: Balanced ACT Enhanced Four-Section Timed Sampler (60 Items)',
      description: '60 original single-choice items sampling English, Mathematics, Reading, and Science Reasoning under timed composite pacing.',
      estimatedMinutes: 60,
      itemIds: pickBalancedForm(0),
    },
    {
      id: 'act-form-b',
      title: 'Practice Form B: Rhetoric, Higher Math & Experimental Inquiry Drill (60 Items)',
      description: '60 original items emphasizing concise editing, quadratics/trigonometry, paired reading, and controlled science experiments.',
      estimatedMinutes: 60,
      itemIds: pickBalancedForm(1),
    },
    {
      id: 'act-form-c',
      title: 'Practice Form C: Comprehensive Four-Section Readiness Check (60 Items)',
      description: '60 original items covering all 20 ACT Enhanced topic routes for final pacing and composite review.',
      estimatedMinutes: 60,
      itemIds: pickBalancedForm(2),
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

module.exports = { buildActStudyLayers };
