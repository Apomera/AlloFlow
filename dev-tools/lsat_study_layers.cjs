'use strict';

// Study layers for LSAT Post-August 2024 Native Learning Library (lsat-foundation-pilot-learning-library):
// 4 quickReference, 28 glossary, 6 misconceptionRemediationPlaybooks,
// 4 unscored LSAT Writing & Strategy workshops, 16 flashcards (back >= 85c),
// 4 memoryAids, 16 topicDiagnosticRoutes, 8 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 timed practiceForms.

const {
  LSAT_OVERVIEW_URL,
  LSAT_ABOUT_URL,
  LSAT_LR_URL,
  LSAT_RC_URL,
  LSAT_WRITING_URL,
  LSAT_UNITS,
  TOPIC_SPECS,
  unitReferences,
} = require('./lsat_blueprint.cjs');

function chId(unitNum) {
  return `lsat-ch-${String(unitNum).padStart(2, '0')}`;
}

function unitId(unitNum) {
  return LSAT_UNITS[unitNum - 1].id;
}

function buildLsatStudyLayers(chapters, items) {
  // 1. Quick Reference Cards (4 — 1 per section)
  const quickReference = [
    {
      id: 'lsat-qr-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Section 1 Quick Reference: LR Structure, Flaw & Formal Inference',
      formulas: [
        'Conditional Equivalences: A -> B === ~B -> ~A | "A unless B" === ~B -> A | Not(A & B) === ~A or ~B.',
        'Quantifier Negations: Not(All) = Some Not; Not(Some) = None; Most X->Y + Most X->Z => Some Y are Z.',
      ],
      decisionRules: [
        'Run the Why Test to separate main conclusions from intermediate subsidiary conclusions—never rely on sentence order.',
        'On Point at Issue, confirm one speaker clearly affirms (YES) and the other clearly denies (NO); silence eliminates a choice.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'lsat-qr-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Section 2 Quick Reference: LR Assumptions, Causal Eval & Parallel',
      formulas: [
        'Sufficient Assumption: Premises + Choice => 100% valid conclusion | Necessary Assumption: Negated Choice destroys argument.',
        'Causal Attack/Defense: Alternative Cause | Reverse Causation | X without Y / Y without X | Sample Control.',
      ],
      decisionRules: [
        'Read stem verbs twice: "allows conclusion to be properly drawn" = Sufficient; "depends on / requires" = Necessary.',
        'Filter lengthy Parallel Reasoning options by conclusion type and certainty FIRST before mapping premise letters.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'lsat-qr-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Section 3 Quick Reference: RC Single-Passage Structural Analysis',
      formulas: [
        'Passage Compass: 4-Paragraph Arc + Main Point + Calibrated Academic Tone + Tagged Camps ([Author] vs. [Critics]).',
        'Detail & Inference Rule: Verify exact line quantifiers ("some/most/only")—never rely on hazy recall.',
      ],
      decisionRules: [
        'Reject extreme emotional tone choices ("outraged", "apathetic") in favor of nuanced scholarly qualifiers.',
        'On "most closely analogous" items, strip surface nouns and match strictly the abstract structural mechanism.',
      ],
      references: unitReferences(3),
    },
    {
      id: 'lsat-qr-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Section 4 Quick Reference: RC Comparative Passages (A & B)',
      formulas: [
        'Two-Column Scorecard: Agreement requires [A: YES, B: YES]; Disagreement requires [A: YES, B: NO] or [A: NO, B: YES].',
        'Pairing Typology: Theory + Case Illustration | Complementary Lenses | Policy Qualification | Direct Philosophical Clash.',
      ],
      decisionRules: [
        'Never treat Passage B\'s silence on a Passage A topic as either agreement or disagreement.',
        'Circle speaker direction ("Author A responding to B" vs. "B responding to A") before scanning cross-text choices.',
      ],
      references: unitReferences(4),
    },
  ];

  // 2. Glossary (28 terms — 7 per section)
  const glossarySpecs = [
    [1, 'Why Test', 'Diagnostic check inserting "because" between two statements to prove which claim receives support (conclusion) and which gives it (premise).'],
    [1, 'Intermediate Conclusion', 'Subsidiary claim supported by an earlier premise that in turn serves as evidence for a broader overarching main conclusion.'],
    [1, 'Contrapositive (~B -> ~A)', 'Sole logically equivalent conditional reversal obtained by flipping and negating both terms of A -> B.'],
    [1, 'Affirming the Consequent', 'Classic formal fallacy inferring sufficient condition A merely because necessary condition B occurred (A -> B, B => A).'],
    [1, 'Denying the Antecedent', 'Classic formal fallacy inferring necessary condition B is absent merely because sufficient condition A failed (A -> B, ~A => ~B).'],
    [1, 'Equivocation Flaw', 'Illicitly shifting the meaning of a key ambiguous word between premise and conclusion to create an illusion of validity.'],
    [1, 'Point at Issue', 'Specific proposition that Speaker A explicitly affirms (YES) and Speaker B explicitly denies (NO) inside a two-person dialogue.'],
    [2, 'Sufficient Assumption', 'Strong premise bridge that, when added to the stimulus premises, mathematically guarantees the conclusion 100 percent.'],
    [2, 'Necessary Assumption', 'Indispensable baseline requirement whose logical negation collapses the argument\'s premise-to-conclusion inference.'],
    [2, 'Negation Test', 'Procedure logically negating a candidate Necessary Assumption to confirm whether its falsehood destroys the argument.'],
    [2, 'Variance Test (Evaluate)', 'Criterion identifying the winning Evaluate question whose YES answer strengthens and NO answer weakens (or vice versa).'],
    [2, 'Alternative-Cause Weakener', 'New causal factor explaining an observed outcome independently of the author\'s proposed cause.'],
    [2, 'Paradox Reconciliation', 'New piece of information explaining how two seemingly contradictory true facts naturally occur together.'],
    [2, 'Abstract Parallel Skeleton', 'Topic-neutral variable mapping (A, B, C) matching conclusion certainty and formal inference form across Parallel questions.'],
    [3, 'Global Passage Roadmap', 'Concise paragraph-by-paragraph summary of rhetorical functions built during the first read to anchor structure and detail lookup.'],
    [3, 'Scholarly Tone Calibration', 'Matching an author\'s measured evaluative stance (e.g., "qualified admiration") while rejecting extreme unsupported diction.'],
    [3, 'Viewpoint Attribution Tag', 'Explicit mental label separating the passage author\'s stance from cited critics, jurists, or historical camps.'],
    [3, 'Scope Distortion Distractor', 'RC wrong answer inflating a cautious localized passage claim into an unsupported universal or narrowing the whole thesis to one detail.'],
    [3, 'Text-Forced RC Inference', 'Conclusion proven strictly by combining explicit passage statements without smuggling in outside knowledge.'],
    [3, 'Rhetorical Function Role', 'Argumentative job performed by a specific example, quote, or caveat relative to its surrounding paragraph claim.'],
    [3, 'Structural Analogy Transfer', 'Matching an abstract mechanism from a passage onto an unfamiliar domain while ignoring misleading surface keyword overlap.'],
    [4, 'Comparative Pairing Type', 'Macro relationship linking Passage A and Passage B (theory-plus-case, complementary lenses, qualification, or direct clash).'],
    [4, 'Silent-Author Trap', 'Comparative Reading distractor citing an issue discussed in one passage that the second passage never addresses at all.'],
    [4, 'Two-Column A/B Scorecard', 'Verification grid checking explicit textual YES/NO stances in both Passage A and Passage B before selecting Agreement or Disagreement.'],
    [4, 'Shared-Premise Divergence', 'Pattern where Passages A and B agree on diagnosing an underlying problem while disagreeing on the best legal or social remedy.'],
    [4, 'Directional Cross-Text Critique', 'Evaluating how Author A specifically would critique Passage B\'s proposal using Author A\'s stated criteria without swapping speakers.'],
    [4, 'Methodological Lens Contrast', 'Distinguishing paired passages by evidence type (e.g., statistical policy study vs. historical narrative or normative legal theory).'],
    [4, 'Argumentative Writing Synthesis', 'Post-July 2024 LSAT writing skill integrating multiple provided perspectives into a clear, nuanced, thesis-driven position essay.'],
  ];
  const glossary = glossarySpecs.map(([u, term, definition], idx) => ({
    id: `lsat-gl-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(u),
    chapterId: chId(u),
    term,
    definition,
    references: unitReferences(u),
  }));

  // 3. Misconception Remediation Playbooks (6)
  const misconceptionRemediationPlaybooks = [
    {
      id: 'lsat-pb-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Fixing Only-If & Unless Conditional Reversals',
      misconception: 'Translating "A only if B" as B -> A or forgetting to negate one side when translating "unless".',
      diagnosticSignal: 'Picking converse/inverse fallacies on Formal Logic or Parallel Flaw questions.',
      steps: [
        'Anchor "only if", "requires", and "must" strictly on the NECESSARY right side of the arrow (A -> B).',
        'Translate "A unless B" by negating the unless-clause to form the sufficient trigger: ~B -> A (contrapositive ~A -> B).',
        'Verify every multi-step chain by confirming arrows connect tip-to-tail (A -> B -> C) rather than colliding head-to-head.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'lsat-pb-02',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Stopping Flaw-Label Hallucination & Quantifier Over-Negation',
      misconception: 'Picking sophisticated-sounding flaw descriptions that never happened in the stimulus, or negating "All" into "None".',
      diagnosticSignal: 'Missing abstract Flaw descriptions or misapplying Negation Test on quantifiers.',
      steps: [
        'Pre-phrase the stimulus error in plain words BEFORE looking at abstract LSAT flaw descriptions.',
        'Audit EVERY phrase of a candidate Flaw answer—reject it immediately if any single clause misdescribes the stimulus.',
        'Memorize exact logical negations: Not(All) = Some Not; Not(Some) = None; Not(Most) = Half or Fewer.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'lsat-pb-03',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Separating Necessary Assumptions from Sufficient Assumptions',
      misconception: 'Picking overly extreme bridges on Necessary Assumption stems or weak helpers on Sufficient Assumption stems.',
      diagnosticSignal: 'Choosing answers that strengthen slightly on Sufficient stems or fail the Negation Test on Necessary stems.',
      steps: [
        'Check stem wording first: "justifies / follows logically if assumed" = Sufficient; "depends on / requires" = Necessary.',
        'For Sufficient: hunt for the orphan concept appearing in the conclusion but absent from premises and lock an airtight arrow bridge.',
        'For Necessary: prefer modest protective phrasing and confirm its logical negation ruins the conclusion.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'lsat-pb-04',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Mastering Causal Weaken/Strengthen & Paradox Reconciliation',
      misconception: 'Attacking an already-conceded premise on Weaken stems or contradicting a stated fact on Paradox stems.',
      diagnosticSignal: 'Missing causal confounders or picking one-sided Paradox choices.',
      steps: [
        'Isolate the exact causal arrow (X -> Y) and test four levers: alternate cause Z, reverse Y -> X, X without Y, and sample bias.',
        'On Evaluate stems, run the Variance Test: confirm YES strengthens while NO weakens (or vice versa).',
        'On Paradox stems, verify the choice keeps BOTH Fact 1 and Fact 2 simultaneously true.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'lsat-pb-05',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Eliminating Viewpoint Confusion & Detail Modifier Traps in Single RC',
      misconception: 'Confusing a cited critic\'s view with the author\'s thesis or skipping line-checks on quantifier swaps.',
      diagnosticSignal: 'Missing "According to the passage" details or Author Attitude questions.',
      steps: [
        'Tag distinct camps mentally ([Author], [Traditionalists], [Reformers]) during your initial structural read.',
        'Jump directly back to the exact paragraph on every Explicit Detail item to verify "some" vs. "most" vs. "only".',
        'Reject extreme emotional tone words unless explicit strongly charged diction backs them in the text.',
      ],
      references: unitReferences(3),
    },
    {
      id: 'lsat-pb-06',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Defeating Silent-Author & Reversed-Speaker Traps in Comparative RC',
      misconception: 'Treating silence in Passage B as disagreement with Passage A, or swapping who critiques whom.',
      diagnosticSignal: 'Missing Comparative Agreement/Disagreement or "Author A on Passage B" questions.',
      steps: [
        'Run a strict [A: Y/N | B: Y/N] scorecard on every Agreement ([Y/Y]) and Disagreement ([Y/N] or [N/Y]) option.',
        'Immediately eliminate any choice whose core subject is never mentioned in one of the two passages.',
        'Underline speaker direction ("A evaluating B" vs. "B evaluating A") before checking cross-text response choices.',
      ],
      references: unitReferences(4),
    },
  ];

  // 4. Four Unscored LSAT Writing & Strategy Workshops (100% unique frames/criteria/outlines)
  const constructedResponseWorkshops = [
    {
      id: 'lsat-ws-01',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Workshop 1 (LSAT Argumentative Writing Perspective Synthesis): Post-July 2024 Essay Protocol',
      frqType: 'LSAT Argumentative Writing Workshop (Unscored)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'The revised post-July 2024 LSAT Argumentative Writing prompt presents a complex contemporary policy issue (such as algorithmic courtroom risk scoring, urban congestion pricing, or mandatory open-access scientific publishing) accompanied by 3 to 4 distinct stakeholder perspectives, giving 15 minutes for structured prewriting analysis plus 35 minutes to draft a persuasive, nuanced essay. Build an end-to-end 50-minute essay blueprint that takes a clear thesis, synthesizes at least two provided perspectives thoughtfully, and rebuts the strongest opposing viewpoint fairly.',
      taskParts: [
        '(a) Use the 15-minute prewriting phase to map values, tensions, and assumptions across all provided perspectives',
        '(b) Draft a decisive yet nuanced thesis establishing clear evaluative criteria rather than a vague fence-sitting summary',
        '(c) Engage directly with the strongest opposing perspective via strategic concession and principled rebuttal',
      ],
      planningFrame: [
        '15-Min Prewriting Audit: Summarize each provided perspective in 10 words, identify shared underlying goals vs. core value trade-offs, and choose the clearest defensible thesis.',
        '4-Paragraph Essay Architecture: Intro (issue tension + clear thesis + criteria) -> Body 1 (primary argument synthesizing compatible perspectives) -> Body 2 (fair engagement & rebuttal of strongest opposing perspective) -> Conclusion (qualified policy guardrail).',
        'Final 4-Minute Legal Edit: Tighten passive phrasing, verify explicit engagement with multiple provided perspectives, and eliminate logical fallacies or straw-man caricatures.',
      ],
      successCriteria: [
        'Commits to a clear, reasoned position supported by explicit evaluative criteria rather than summarizing perspectives neutrally.',
        'Integrates and interrogates multiple provided stakeholder perspectives accurately without misquoting or caricaturing opponents.',
        'Demonstrates formal legal-writing clarity: disciplined transitions, nuanced concessions, and concrete safeguard recommendations.',
      ],
      sampleOutline: [
        'Thesis Model: "Municipalities should adopt congestion pricing only when paired with dedicated transit expansion and low-income commuter rebates, balancing Perspective 1\'s emissions urgency with Perspective 3\'s equity concerns."',
        'Rebuttal Move: Concede Perspective 2\'s small-business delivery worry, then show off-peak commercial windows and faster curb turnover actually reduce net delivery delays.',
        'Prewriting Pacing: Min 0–6 dissect perspectives; Min 6–12 outline criteria & rebuttal; Min 12–15 draft opening thesis sentence; Min 15–46 write; Min 46–50 proofread.',
      ],
      commonPitfalls: [
        'Summarizing Perspectives 1, 2, 3, and 4 mechanically one by one without advancing an integrated thesis of your own.',
        'Attacking a weak straw-man caricature of an opposing perspective instead of addressing its strongest underlying value.',
        'Skipping the 15-minute structured prewriting phase and rambling off-topic during the 35-minute writing window.',
      ],
      references: [LSAT_OVERVIEW_URL, LSAT_WRITING_URL],
    },
    {
      id: 'lsat-ws-02',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Workshop 2 (LR Conditional Logic & Flaw Checklist): Eliminating Formal Traps Under 35-Min Pacing',
      frqType: 'LSAT Logical Reasoning Formal Drill Workshop (Unscored)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'Under the post-August 2024 LSAT format, Logical Reasoning accounts for TWO-THIRDS of your scored 120–180 exam (two 35-minute scored LR sections of ~25–26 items each, ~82 seconds/item). Formal conditional errors and abstract Flaw misreads account for the largest cluster of avoidable mid-to-late-section misses. Design a rapid scratch-paper notation and Flaw pre-phrasing drill that locks 100% accuracy on conditional chains, quantifier negations, and abstract flaw matching.',
      taskParts: [
        '(a) Standardize clean 2-letter conditional shorthand (A -> B, ~B -> ~A, "unless" -> negate other) for rapid chain diagramming',
        '(b) Practice translating 10 concrete stimuli into plain-English flaw pre-phrases BEFORE looking at LSAT abstract answer jargon',
        '(c) Build a 35-minute LR pacing split (first 12 items in 13 min -> items 13–25 in 22 min) protecting hard late-section formal items',
      ],
      planningFrame: [
        'Instant Indicator Trigger: Circle "only if", "unless", "none", "all", and "most" on sight to decide in 3 seconds whether to diagram arrows.',
        'Plain-English Flaw First: State the author\'s exact leap out loud ("treats necessary condition as sufficient" or "confuses % with raw count") before uncovering choices.',
        'Two-Pass Pacing Guard: Bank items 1–12 swiftly (~65 sec/item) with high precision so items 13–25 get ~100 sec/item for complex Parallel and Flaw stems.',
      ],
      successCriteria: [
        'Accurately forms contrapositives, "unless" translations, and quantifier negations with zero converse/inverse reversals.',
        'Audits every clause of an abstract Flaw description against the actual stimulus to reject partially true trap choices.',
        'Maintains disciplined 35-minute pacing across 25–26 LR items without rushing the final five high-difficulty questions.',
      ],
      sampleOutline: [
        'Chain Drill: "No grant is funded unless peer-reviewed" (~PR -> ~GF; contrapositive GF -> PR) + "All peer-reviewed grants publish data" (PR -> PD) => Valid: GF -> PD and ~PD -> ~GF!',
        'Abstract Translation Table: "Treats a condition that is necessary for X as sufficient for X" = Affirming the Consequent (A->B, B => A).',
        'Error Log Categories: Tag missed LR items as Missed Conclusion, Conditional Reversal, Unverified Flaw Clause, or Quantifier Leap.',
      ],
      commonPitfalls: [
        'Diagramming casual everyday causal arguments that do NOT contain strict conditional indicators, wasting precious seconds.',
        'Selecting an abstract Flaw answer that describes a classic fallacy cleanly even though that fallacy never occurred in the stimulus.',
        'Leaving formal Parallel Flaw items un-diagrammed and trying to match four 90-word choices purely by gut feeling.',
      ],
      references: [LSAT_ABOUT_URL, LSAT_LR_URL],
    },
    {
      id: 'lsat-ws-03',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Workshop 3 (LR Necessary-vs-Sufficient Assumption Drill): Mastering the Negation & Bridge Tests',
      frqType: 'LSAT Assumption Precision Workshop (Unscored)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'Necessary Assumption and Sufficient Assumption questions appear on virtually every scored LSAT LR section and test opposite ends of the logical-strength spectrum. Students who confuse them routinely pick strong extreme answers on Necessary stems or weak helper answers on Sufficient stems. Build a focused side-by-side surgical drill comparing exact stem phrasing, orphan-term bridging, and the Negation Test across both question families.',
      taskParts: [
        '(a) Categorize 10 classic LSAT stem phrasings cleanly into Sufficient ("justifies", "enables") versus Necessary ("requires", "depends on")',
        '(b) Practice spotting orphan terms (new concept in conclusion absent from premises) to construct 100% airtight Sufficient bridges',
        '(c) Run formal logical negations ("all" -> "not all", "some" -> "none", "only if" -> "can without") to verify Necessary Assumptions decisively',
      ],
      planningFrame: [
        'Stem Sorting Reflex: Classify every assumption stem immediately into SUFFICIENT (need 100% guarantee bridge) vs. NECESSARY (need indispensable baseline floor).',
        'Sufficient Orphan-Term Formula: Match new conclusion term directly to dangling premise term (Premise A -> B; Conclusion A -> C => Missing Bridge B -> C).',
        'Necessary Negation Verification: Narrow to final 2 contenders, logically negate each one precisely, and select the ONLY choice whose negation destroys the conclusion.',
      ],
      successCriteria: [
        'Zero confusion between Sufficient Assumption and Necessary Assumption stem wording across timed drills.',
        'Negates quantifiers accurately ("some" <-> "none", "all" <-> "not all") rather than over-negating into false extremes.',
        'Distinguishes a true Necessary Assumption from a mere Strengthener that helps the argument yet is NOT strictly required.',
      ],
      sampleOutline: [
        'Sufficient Example: "All biodegradable cups compost in 60 days; thus PlantCup is eco-certified." -> Orphan link: "Anything composting in 60 days is eco-certified" + "PlantCup is biodegradable".',
        'Necessary Example: "Raising bus fares will raise transit revenue." -> Necessary assumption: "Ridership won\'t fall so sharply that total farebox revenue drops." Negate it -> conclusion collapses!',
        'Trap Alert: On Necessary stems, beware choices that merely Strengthen—when negated ("does not help"), a mere strengthener leaves the conclusion wounded rather than logically destroyed.',
      ],
      commonPitfalls: [
        'Negating "Some cats sleep indoors" into "Some cats do not sleep indoors" instead of the exact logical opposite "No cats sleep indoors".',
        'Applying the Negation Test to a Sufficient Assumption question instead of checking whether Premises + Choice 100% guarantee the conclusion.',
        'Rejecting a modest Necessary Assumption ("at least some", "not impossible") because it looks too weak compared with flashier extreme distractors.',
      ],
      references: [LSAT_ABOUT_URL, LSAT_LR_URL],
    },
    {
      id: 'lsat-ws-04',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Workshop 4 (RC Comparative-Passage Structural Mapping): 35-Minute Four-Passage Strategy',
      frqType: 'LSAT Reading Comprehension Strategy Workshop (Unscored)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'The scored LSAT Reading Comprehension section gives 35 minutes for 4 dense passages (3 single passages + 1 comparative A/B pair, ~27 questions total — averaging ~8 minutes 45 seconds per passage). Mastering Comparative Reading without losing time on dense law and science single passages requires clean structural mapping, viewpoint tagging, and strict two-column A/B verification. Build a 35-minute RC timing and mapping blueprint.',
      taskParts: [
        '(a) Allocate exact 35-minute passage checkpoints (3.5 min structural read + 5 min verified question audit per passage)',
        '(b) Practice building 5-word paragraph-function tags and camp attribution lists on dense law and science passages',
        '(c) Execute the Comparative A/B Two-Column Scorecard to resolve Agreement, Disagreement, and Cross-Text Critique items cleanly',
      ],
      planningFrame: [
        'Single-Passage First Pass (3.5 min): Read actively for transitions ("however", "yet", "crucially"), tag paragraph jobs and viewpoints, and summarize Main Point + Tone in 12 words.',
        'Comparative A/B Pass (4 min): Lock Passage A thesis & evidence type -> read Passage B comparing live against A -> classify pairing (Clash / Case / Complementary Lens / Qualification).',
        'Question Audit (5 min/passage): Line-verify every Explicit Detail qualifier; run [A: Y/N | B: Y/N] on comparative stems; circle speaker direction on cross-text responses.',
      ],
      successCriteria: [
        'Completes all four RC passages within 35 minutes with consistent line verification on detail and inference stems.',
        'Separates authorial voice cleanly from cited scholars, jurists, and rival schools of thought across all four genres.',
        'Eliminates Silent-Author traps immediately on Comparative Agreement and Disagreement questions.',
      ],
      sampleOutline: [
        'Timing Benchmarks: Passage 1 done at 26:30 remaining; Passage 2 done at 17:45; Passage 3 done at 9:00; Passage 4 (Comparative or final) finishes cleanly with 30-sec check.',
        'Law Passage Strategy: Distinguish statutory text, historical court precedent, dissenting critics, and the passage author\'s own doctrinal verdict.',
        'Comparative Scorecard: Agreement = [A: YES, B: YES]; Disagreement = [A: YES, B: NO] or [A: NO, B: YES]; Silent = instant cut.',
      ],
      commonPitfalls: [
        'Over-highlighting entire sentences passively instead of mentally tagging paragraph pivots and viewpoint shifts.',
        'Answering Explicit Detail questions from memory without spending 8 seconds checking exact quantifiers ("some/most/only") in the text.',
        'Assuming Comparative Passages A and B must flatly disagree when Passage B actually serves as a case illustration or complementary lens.',
      ],
      references: [LSAT_ABOUT_URL, LSAT_RC_URL],
    },
  ];

  // 5. Flashcards (16 unique — 1 per section, back >= 85c)
  const flashcardSpecs = [
    [1, 'Why Test for separating main conclusions from intermediate claims', 'Insert "because" between two statements: whichever claim is supported BY the other is the conclusion; an intermediate conclusion supports a higher final claim.'],
    [1, 'Distinguishing Composition/Division, Equivocation, and Ad Hominem flaws', 'Composition leaps from parts to whole; Equivocation shifts a word\'s definition mid-argument; Ad Hominem rejects factual truth by attacking the speaker\'s character.'],
    [1, 'Conditional arrow rules: "Only if", "Unless", and Contrapositive', '"A only if B" maps to A -> B (never B -> A); "A unless B" maps to ~B -> A; the sole valid equivalent of A -> B is contrapositive ~B -> ~A.'],
    [1, 'Quantifier negations and the Point-at-Issue two-speaker test', 'Not(All) = Some Not and Not(Some) = None; a valid Point at Issue requires Speaker A clearly affirming (YES) and Speaker B clearly denying (NO).'],
    [2, 'Sufficient Assumption vs. Necessary Assumption (Negation Test)', 'Sufficient Assumption bridges premises to guarantee the conclusion 100%; Necessary Assumption is an indispensable requirement whose negation collapses the argument.'],
    [2, 'Four causal attack/defense levers plus Evaluate Variance Test', 'Test alternative cause Z, reverse causation (Y -> X), absence of link (X without Y), and sample bias; on Evaluate, confirm YES and NO swing strength in opposite directions.'],
    [2, 'Core rule for Resolve-the-Paradox and Principle Application items', 'Paradox resolution introduces a hidden factor showing how BOTH stated true facts coexist; Principle Application verifies EVERY trigger condition and exception strictly.'],
    [2, 'Three-pass Parallel Reasoning filter (ignoring surface topics)', 'Filter by conclusion type and certainty FIRST, confirm exact formal validity/flaw match second (converse != inverse), and ignore printed sentence order or surface topic.'],
    [3, 'Single-passage RC global reading strategy (Main Point & Purpose)', 'Map each paragraph\'s 5-word structural job and lock the overarching thesis and purpose verb, rejecting true single-paragraph details that are too narrow.'],
    [3, 'Calibrating scholarly tone and auditing Explicit Detail modifiers', 'Favor nuanced qualifiers ("qualified admiration", "measured critique") over extreme emotions, and jump back to the exact line to verify "some", "most", or "only".'],
    [3, 'RC Function, strict Inference, and Viewpoint Attribution rules', 'Read surrounding topic sentences for example function, demand text-forced logic on inferences, and underline WHOSE camp (author vs. critic) an attribution stem targets.'],
    [3, 'Matching structural analogies on single-passage RC items', 'Strip surface nouns from the passage mechanism into an abstract topic-neutral relationship, ignoring tempting distractors that share surface keywords with flipped logic.'],
    [4, 'Four common LSAT Comparative Reading pairing structures', 'Paired Passages A and B may form Theory + Case Illustration, Complementary Lenses, Broad Policy + Qualification, or Direct Philosophical Clash—never assume clash automatically.'],
    [4, 'Defeating the Silent-Author trap on Comparative Agreement/Disagreement', 'Require explicit textual evidence from BOTH Passage A and Passage B ([Y/Y] for Agreement, [Y/N] for Disagreement); silence in either passage eliminates the option immediately.'],
    [4, 'Directional discipline on "Author A responding to Passage B" stems', 'Circle WHO is responding to WHICH specific claim in the other passage, then apply the speaking author\'s explicit stated criteria strictly without swapping voices.'],
    [4, 'Synthesizing methodological contrasts across Comparative Passages', 'Compare evidence types (empirical statistics vs. appellate cases vs. normative ethics) and prose registers alongside thesis overlap to capture complementary insights.'],
  ];
  const flashcards = flashcardSpecs.map(([u, front, back], idx) => ({
    id: `lsat-fc-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(u),
    chapterId: chId(u),
    front,
    back,
    references: unitReferences(u),
  }));

  // 6. Memory Aids (4 — 1 per section)
  const memoryAids = [
    {
      id: 'lsat-ma-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'LR Formal Logic Anchor: SUF -> NEC & Flip-Negate Contrapositive',
      mnemonic: 'IF = Left | ONLY IF = Right | UNLESS = Negate-Left | Flip & Negate = Valid',
      content: 'Keep "If/All/Every" on the sufficient left and "Only If/Must/Requires" on the necessary right; only the flip-and-negate contrapositive (~B -> ~A) is logically equivalent.',
      references: unitReferences(1),
    },
    {
      id: 'lsat-ma-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'LR Assumption Anchor: S = Seal 100% | N = Negate to Nuke',
      mnemonic: 'S = Seal (Sufficient guarantees) | N = Nuke via Negation (Necessary)',
      content: 'Sufficient Assumptions seal the argument 100% airtight by bridging orphan terms; Necessary Assumptions are tested by negating them to confirm the argument collapses.',
      references: unitReferences(2),
    },
    {
      id: 'lsat-ma-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'RC Single-Passage Anchor: M-A-C-L Structural Compass',
      mnemonic: 'M-A-C-L (Main Point, Attitude, Camps, Line-Verify)',
      content: 'Lock the Main Point and calibrated academic Attitude after reading, tag competing Camps clearly, and Line-Verify every Explicit Detail quantifier directly in the text.',
      references: unitReferences(3),
    },
    {
      id: 'lsat-ma-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'RC Comparative Anchor: A/B Scorecard (Y/Y Agree | Y/N Clash | Silent = Cut)',
      mnemonic: 'Y/Y = Agree | Y/N = Disagree | Silence = Out',
      content: 'Verify explicit textual commitment in BOTH Passage A and Passage B on every comparative stem; silence in either passage disqualifies the option from both agreement and disagreement.',
      references: unitReferences(4),
    },
  ];

  // 7. Topic Diagnostic Routes (16 — 1 per topic)
  const topicDiagnosticRoutes = TOPIC_SPECS.map((t, idx) => {
    const u = t.unit;
    const ch = chapters[u - 1];
    const sec = ch.sections[t.sec];
    const topicItems = items.filter((it) => (it.topicIds || []).includes(t.id));
    return {
      id: `lsat-route-${String(idx + 1).padStart(2, '0')}`,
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

  // 8. Study Session Plans (8)
  const studySessionPlans = [
    { id: 'lsat-sess-01', title: 'Session 1: LR Argument Structure & Classic Logical Flaws', domainIds: [unitId(1)], chapterIds: [chId(1)], durationMinutes: 45, itemIds: items.slice(0, 30).map((i) => i.id) },
    { id: 'lsat-sess-02', title: 'Session 2: LR Formal Conditional Chains & Must-Be-True Inferences', domainIds: [unitId(1)], chapterIds: [chId(1)], durationMinutes: 45, itemIds: items.slice(30, 60).map((i) => i.id) },
    { id: 'lsat-sess-03', title: 'Session 3: LR Necessary vs. Sufficient Assumptions & Causal Eval', domainIds: [unitId(2)], chapterIds: [chId(2)], durationMinutes: 45, itemIds: items.slice(60, 90).map((i) => i.id) },
    { id: 'lsat-sess-04', title: 'Session 4: LR Paradox Resolution, Principles & Parallel Reasoning', domainIds: [unitId(2)], chapterIds: [chId(2)], durationMinutes: 45, itemIds: items.slice(90, 120).map((i) => i.id) },
    { id: 'lsat-sess-05', title: 'Session 5: RC Single-Passage Main Point, Tone & Detail Audit', domainIds: [unitId(3)], chapterIds: [chId(3)], durationMinutes: 40, itemIds: items.slice(120, 146).map((i) => i.id) },
    { id: 'lsat-sess-06', title: 'Session 6: RC Function, Inference & Analogical Principle Transfer', domainIds: [unitId(3)], chapterIds: [chId(3)], durationMinutes: 40, itemIds: items.slice(146, 170).map((i) => i.id) },
    { id: 'lsat-sess-07', title: 'Session 7: RC Comparative Passages (A + B) Synthesis Intensive', domainIds: [unitId(4)], chapterIds: [chId(4)], durationMinutes: 45, itemIds: items.slice(170, 200).map((i) => i.id) },
    { id: 'lsat-sess-08', title: 'Session 8: Post-August 2024 Full Mixed LR + RC Capstone Sprint', domainIds: LSAT_UNITS.map((u) => u.id), chapterIds: chapters.map((c) => c.id), durationMinutes: 60, itemIds: [...items.slice(20, 35), ...items.slice(80, 95), ...items.slice(135, 145), ...items.slice(185, 195)].map((i) => i.id) },
  ];

  // 9. Spaced Review Plans (4 — 1 per section)
  const spacedReviewPlans = LSAT_UNITS.map((u, idx) => ({
    id: `lsat-spaced-0${idx + 1}`,
    domainId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review: ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.domainId === u.id).map((f) => f.id),
    checkIds: chapters[idx].knowledgeChecks.map((k) => k.id),
  }));

  // 10. Unit Review Routes (4 — 1 per section)
  const unitReviewRoutes = LSAT_UNITS.map((u, idx) => ({
    id: `lsat-unit-route-0${idx + 1}`,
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
      id: 'lsat-ladder-01',
      title: 'Tier 1 — Core Argument Structure & Direct Passage Comprehension',
      difficultyFilter: 'foundational',
      itemIds: items.filter((i) => i.difficulty === 'foundational').map((i) => i.id),
    },
    {
      id: 'lsat-ladder-02',
      title: 'Tier 2 — Conditional Logic, Assumptions & Comparative Alignment',
      difficultyFilter: 'intermediate',
      itemIds: items.filter((i) => i.difficulty === 'intermediate').map((i) => i.id),
    },
    {
      id: 'lsat-ladder-03',
      title: 'Tier 3 — High-Difficulty Parallel Flaw, Negation & Cross-Text Synthesis',
      difficultyFilter: 'advanced',
      itemIds: items.filter((i) => i.difficulty === 'advanced').map((i) => i.id),
    },
  ];

  // 12. Timed Practice Forms (3 — post-August 2024 LR + LR + RC balance)
  const practiceForms = [
    {
      id: 'lsat-form-01',
      title: 'Timed Logical Reasoning Section A (25 Items — 35 min)',
      timedMinutes: 35,
      officialExam: false,
      itemIds: [...items.slice(0, 13), ...items.slice(60, 72)].map((i) => i.id),
    },
    {
      id: 'lsat-form-02',
      title: 'Timed Logical Reasoning Section B (25 Items — 35 min)',
      timedMinutes: 35,
      officialExam: false,
      itemIds: [...items.slice(30, 42), ...items.slice(90, 103)].map((i) => i.id),
    },
    {
      id: 'lsat-form-03',
      title: 'Timed Reading Comprehension Section C (25 Single + Comparative Items — 35 min)',
      timedMinutes: 35,
      officialExam: false,
      itemIds: [...items.slice(120, 137), ...items.slice(170, 178)].map((i) => i.id),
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

module.exports = { buildLsatStudyLayers };
