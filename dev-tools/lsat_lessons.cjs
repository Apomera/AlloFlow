'use strict';

// Native Learning Library lessons for LSAT Post-August 2024 Pilot (lsat-foundation-pilot-learning-library):
// 4 chapters x 4 sections = 16 sections, 16 balanced 4-choice KCs ([4,4,4,4], 0.0% tied, 0 warningCodes),
// plus 4 concept-flow diagrams & 4 placements. Zero deprecated Logic Games content.

const { LSAT_UNITS, unitReferences } = require('./lsat_blueprint.cjs');

const LSAT_CHAPTER_SPECS = [
  // ---- Section 1: LR — Argument Structure, Flaw & Inference (4 sections) ----
  {
    unit: 1,
    summary: 'Master argument decomposition, main conclusion detection, classic logical flaws, formal conditional chains, quantifier negations, and strict deductive inference.',
    objective: 'Dissect Logical Reasoning stimuli into exact structural roles, diagnose reasoning errors precisely, and prove valid formal inferences.',
    sections: [
      {
        heading: 'Main Conclusion, Premise Role, and Method of Reasoning',
        keyTerms: ['Why Test', 'Intermediate Subsidiary Conclusion', 'Background Context', 'Opposing Viewpoint', 'Method Abstraction'],
        content: 'Every Logical Reasoning question begins with structural anatomy: separating premises (evidence giving support) from the main conclusion (the claim receiving support without supporting any further claim). Apply the "Why Test" relentlessly: place "because" between two candidate sentences—whichever claim is supported BY the other is the conclusion. Watch closely for intermediate (subsidiary) conclusions that are backed by an earlier premise yet serve to prove a final overarching main conclusion. On Role-of-a-Statement and Method-of-Reasoning items, translate concrete nouns ("city ferries", "ozone") into abstract structural labels ("a counterexample offered to refute an opponent\'s generalization") before scanning options.',
        examples: [
          'Why Test: "Rent caps curb short-term evictions, so cities should pass rent caps." -> Why pass caps? Because they curb evictions -> "cities should pass rent caps" is the main conclusion.',
          'Subsidiary conclusion: Premise A -> Intermediate Claim B -> Final Policy C; B plays BOTH roles (conclusion of A, premise for C) yet is NOT the main conclusion.',
        ],
        nonExamples: [
          'Assuming the final sentence of a stimulus is automatically the main conclusion when the main conclusion actually opened Sentence 1 followed by "for" or "since".',
          'Confusing a background concession ("Some economists note...") with the author\'s own main thesis.',
        ],
        misconception: 'Relying on position ("always pick the last sentence") fails on nearly half of LSAT Main Conclusion items where conclusions open the stimulus or sit mid-paragraph.',
        dataRows: [
          ['Conclusion indicators', 'Therefore, thus, hence, consequently, must be, should', 'Always confirm with Why Test—never position alone'],
          ['Premise indicators', 'Because, since, for, given that, as shown by', 'A premise can appear AFTER the main conclusion'],
          ['Intermediate conclusion', 'Supported by evidence AND supports a higher claim', 'Wrong answer on Main Conclusion stems'],
        ],
        retrieval: [
          'How does the Why Test distinguish an intermediate conclusion from the main conclusion?',
          'Why should you translate concrete stimulus nouns into abstract structural roles on Method-of-Reasoning questions?',
        ],
        transfer: 'Bracket the main conclusion first on every argument stimulus—even before reading the question stem—to anchor every downstream question.',
        check: {
          prompt: 'When Statement X is supported by empirical data in sentence one and then used to prove Policy Y in sentence three, what structural role does Statement X play?',
          choices: [
            'An intermediate subsidiary conclusion.',
            'The sole overarching main conclusion of the entire argument.',
            'An uncontested background historical fact offering zero logical support.',
            'A rival opponent\'s thesis introduced exclusively for immediate rebuttal.',
          ],
          answerIndex: 0,
          rationale: 'A claim that receives evidentiary support from an earlier premise and in turn supports a broader final claim is an intermediate (subsidiary) conclusion rather than the main conclusion.',
        },
      },
      {
        heading: 'Logical Flaws: Causal, Equivocation, Sampling, and Scope Shifts',
        keyTerms: ['Correlation vs. Causation', 'Equivocation Shift', 'Unrepresentative Sample', 'Whole-to-Part Fallacy', 'Ad Hominem Attack'],
        content: 'LSAT Flaw questions ask you to describe the EXACT logical gap between premises and conclusion in abstract terms—never merely to disagree with the author\'s politics. Master the big recurring flaw families: (1) Causal flaws (treating correlation or chronological sequence as causation, ignoring reverse causation or third-variable confounders); (2) Conditional flaws (mistaking a necessary condition for a sufficient one, or vice versa); (3) Equivocation (quietly shifting a key word\'s definition between premise and conclusion, such as "law" in physics vs. statutes); (4) Sampling/Scope flaws (generalizing from biased self-selected surveys, or leaping from properties of individual parts to the whole—composition/division); and (5) Source/Ad hominem flaws (dismissing an argument\'s truth purely by attacking the speaker\'s motive).',
        examples: [
          'Composition fallacy: "Every brick in this warehouse weighs under five pounds, so the entire warehouse weighs under five pounds." (Part property wrongly transferred to the whole.)',
          'Equivocation: Premise uses "fair" to mean "average quality"; conclusion uses "fair" to mean "morally equitable".',
        ],
        nonExamples: [
          'Describing a causal correlation flaw as "circular reasoning" when the premise and conclusion are distinct statements rather than restatements of each other.',
          'Picking a real-sounding flaw description ("attacks the speaker\'s character") that NEVER actually occurred inside the stimulus!',
        ],
        misconception: 'Choosing a polished-sounding abstract flaw answer without verifying that EVERY clause of that description actually happened in the stimulus is the #1 Flaw trap.',
        dataRows: [
          ['Causal flaw', 'Correlation / sequence -> assumes cause without ruling out confounder', 'Check for reverse causation or third variable'],
          ['Composition / Division', 'Assumes part trait holds for whole (or whole trait holds for each part)', 'Distinguish individual members from aggregate group'],
          ['Ad hominem / Tu quoque', 'Rejects claim\'s truth based on speaker hypocrisy or bias', 'Hypocrisy never disproves factual truth'],
        ],
        retrieval: [
          'Distinguish the fallacy of composition from the fallacy of division with one concrete example each.',
          'Why is attacking a speaker\'s financial bias a flaw when trying to prove their factual claim is false?',
        ],
        transfer: 'Pre-phrase the exact mistake in plain English ("author jumped from a biased online poll to all voters") BEFORE matching abstract LSAT flaw jargon.',
        check: {
          prompt: 'An editorial dismisses a city councilor\'s transit budget study as factually inaccurate solely because the councilor commutes by private sedan. Which logical flaw occurs?',
          choices: [
            'An ad hominem source attack.',
            'A statistical sampling bias drawn from too few municipal bus routes.',
            'An illicit composition leap from individual vehicles to total transit riders.',
            'A formal circular argument assuming the budget study\'s conclusion upfront.',
          ],
          answerIndex: 0,
          rationale: 'Rejecting the factual accuracy of a study purely by pointing out the author\'s personal hypocrisy or behavior commits the ad hominem (specifically tu quoque) fallacy.',
        },
      },
      {
        heading: 'Formal Conditional Logic, Contrapositives, and Quantifier Negation',
        keyTerms: ['Sufficient -> Necessary', 'Contrapositive (~B -> ~A)', 'Unless Rule', 'Quantifier Negation', 'Some/Most Inferences'],
        content: 'Conditional logic on the LSAT is 100% mathematically deterministic—verified by truth tables! Translate sufficient triggers ("if", "all", "every", "whenever") to the left of the arrow (A -> B) and necessary triggers ("only if", "requires", "must") to the right. The ONLY valid logical equivalent of A -> B is its contrapositive (~B -> ~A); reversing (B -> A, affirming the consequent) and negating without reversing (~A -> ~B, denying the antecedent) are classic formal fallacies! For "Unless" / "Without" / "Except", negate the other clause to make it sufficient: "A unless B" translates cleanly to ~B -> A (contrapositive: ~A -> B). For quantifiers, master exact logical negations: negation of "All X are Y" is "Not all X are Y" (= Some X are NOT Y, NEVER "None"!); negation of "Some X are Y" is "No X are Y". And remember: "Most X are Y" + "Most X are Z" ALWAYS guarantees "Some Y are Z"!',
        examples: [
          'Only-if trap: "You graduate ONLY IF you pass ethics" means Graduate -> Pass Ethics (passing ethics is necessary, NOT sufficient to guarantee graduation!).',
          'Most + Most overlap: If >50% of jurors are teachers and >50% of jurors are homeowners, at least one juror MUST be both a teacher and a homeowner.',
        ],
        nonExamples: [
          'Translating "All birds fly" negated into "No birds fly" instead of the exact logical negation "At least one bird does not fly".',
          'Inferring from "Some A are B" and "Some B are C" that "Some A are C" (two "some" chains NEVER validly link!).',
        ],
        misconception: 'Translating "A only if B" as B -> A reverses sufficient and necessary conditions completely—always put "only if" on the NECESSARY right side (A -> B).',
        dataRows: [
          ['A -> B valid', 'Contrapositive ~B -> ~A; Modus Ponens (A => B); Tollens (~B => ~A)', 'NEVER infer B -> A or ~A -> ~B'],
          ['Unless / Without', 'Negate one term -> other term ("A unless B" = ~B -> A)', 'Check contrapositive ~A -> B matches meaning'],
          ['Quantifiers', 'Not(All) = Some Not; Not(Some) = None; Most X->Y + Most X->Z => Some Y&Z', 'Some A->B + Some B->C yields ZERO link'],
        ],
        retrieval: [
          'Translate "No ordinance passes unless the mayor signs it or two-thirds override" into conditional notation and form its contrapositive.',
          'Why does "Most attorneys read Latin" + "All Latin readers study rhetoric" validly entail "Some attorneys study rhetoric"?',
        ],
        transfer: 'Write arrow chains explicitly on scratch paper whenever you spot "only if", "unless", "none", or "every"—never hold three-step contrapositives in your head.',
        check: {
          prompt: 'Which formal statement is the exact logical negation of "Every appellate brief submitted this term cites precedent"?',
          choices: [
            'At least one brief omits precedent.',
            'Zero appellate briefs submitted this term cite any legal precedent.',
            'Most appellate briefs submitted this term reject prior court precedent.',
            'Every appellate brief submitted last term ignored written precedent.',
          ],
          answerIndex: 0,
          rationale: 'The logical negation of a universal "All X are Y" statement is simply "Not all X are Y" (i.e., at least one X is not Y), never the overly extreme "No X are Y".',
        },
      },
      {
        heading: 'Must Be True, Most Strongly Supported, and Point at Issue',
        keyTerms: ['Strict Deduction', 'Quantifier Restraint', 'Numerical/Percent Trap', 'Point at Issue Two-Check', 'Overlap Inference'],
        content: 'Inference questions ("Must Be True" and "Most Strongly Supported") flip direction compared with Strengthen/Weaken: you treat the stimulus sentences as 100% TRUE facts and pick the ONLY answer choice forced (or tightly supported) by those facts without adding outside assumptions! Prefer modest, defensible quantifiers ("some", "at least one", "not all") over sweeping absolutes ("always", "only", "most") unless the stimulus explicitly proves universality. Beware the Numbers-vs-Percentages trap: a higher percentage of a smaller base can easily be a smaller raw count! On Point-at-Issue dialogue questions (Speaker A vs. Speaker B), run the strict YES/NO test: the correct statement must be one Speaker A clearly affirms (YES) and Speaker B clearly denies (NO)—reject any claim on which either speaker stays silent!',
        examples: [
          'Numbers vs. percents: District X raised library spending 20% while District Y raised it 5%—we CANNOT infer District X spent more total dollars without knowing starting budgets.',
          'Point at Issue test: A says "Policy P is too costly"; B says "Policy P is affordable and unfair." They AGREE P shouldn\'t pass (maybe), yet explicitly DISAGREE on whether P is affordable!',
        ],
        nonExamples: [
          'Selecting a Point-at-Issue option that Speaker A explicitly defends while Speaker B never expresses any opinion on it.',
          'Picking a real-world true statement on a Must Be True question that cannot be proved solely from the stimulus facts.',
        ],
        misconception: 'Picking a claim that Speaker A asserts and Speaker B merely ignores fails the Point-at-Issue test—BOTH speakers must take verifiable opposite stances (one Yes, one No).',
        dataRows: [
          ['Must Be True', '100% provable strictly from stimulus premises alone', 'Eliminate outside leaps & extreme modifiers'],
          ['Numbers vs. Percents', 'Percent change != raw count without base totals', 'Check denominators before comparing magnitudes'],
          ['Point at Issue', 'Speaker A = YES and Speaker B = NO (or vice versa)', 'Reject topics where either speaker is silent'],
        ],
        retrieval: [
          'Explain why a 50% rise in bicycle thefts in Town A does not prove Town A had more total thefts than Town B (10% rise).',
          'Describe the two-column YES/NO verification test for Point-at-Issue dialogue items.',
        ],
        transfer: 'On Must Be True stems, treat every extra word in an answer choice as a liability—one unsupported modifier disqualifies the entire choice.',
        check: {
          prompt: 'To qualify as the correct Point at Issue between Speaker A and Speaker B, what condition must an answer statement strictly satisfy?',
          choices: [
            'One speaker affirms it; the other denies it.',
            'Both speakers endorse the statement using slightly different legal examples.',
            'Speaker A states the claim forcefully while Speaker B changes the topic.',
            'Neither speaker mentions the statement directly anywhere in the dialogue.',
          ],
          answerIndex: 0,
          rationale: 'A genuine Point at Issue requires explicit opposing commitments: one speaker must clearly say YES to the proposition while the other speaker clearly says NO.',
        },
      },
    ],
  },

  // ---- Section 2: LR — Assumptions, Strengthen, Weaken & Parallel (4 sections) ----
  {
    unit: 2,
    summary: 'Master the surgical distinction between Necessary and Sufficient Assumptions, causal Strengthen/Weaken strategies, Paradox resolution, and Parallel Reasoning.',
    objective: 'Bridge logical gaps with exact assumption strength, evaluate causal evidence rigorously, and map parallel deductive structures.',
    sections: [
      {
        heading: 'Necessary versus Sufficient Assumptions and the Negation Test',
        keyTerms: ['Necessary Assumption (Required)', 'Sufficient Assumption (Guarantees)', 'Negation Test', 'Gap-Bridging Rule', 'Strength Calibration'],
        content: 'Distinguishing Necessary Assumption ("depends on", "requires", "assumes") from Sufficient Assumption ("follows logically if assumed", "justifies the conclusion") is the single highest-leverage skill on LSAT Logical Reasoning! A SUFFICIENT assumption is a strong bridge that, added to the premises, mathematically GUARANTEES the conclusion 100% (often linking a stray premise term directly to a new conclusion term: Premise A -> B, Conclusion A -> C => Sufficient Assumption B -> C!). A NECESSARY assumption is a minimum required floor—usually modest and defensive—without which the argument collapses. Verify Necessary Assumptions using the Negation Test: logically negate the candidate choice ("some" -> "none"; "can" -> "cannot") and plug it into the stimulus; if the negated choice DESTROYS the conclusion, you have proven it is necessary!',
        examples: [
          'Sufficient bridge: Premise: "All licensed pilots pass vision tests." Conclusion: "All licensed pilots are cautious." -> Sufficient assumption: "Anyone who passes vision tests is cautious." (Guarantees conclusion 100%.)',
          'Necessary negation test: Conclusion: "Solar roofs will cut our town\'s carbon footprint." Necessary assumption: "Manufacturing the panels won\'t emit more carbon than they save." Negate it ("will emit more") -> argument collapses!',
        ],
        nonExamples: [
          'Picking an overly broad, extreme answer on a NECESSARY Assumption question when the argument does not require anything that sweeping.',
          'Picking a modest weak helper ("might sometimes help") on a SUFFICIENT Assumption question where you need a 100% airtight logical guarantee.',
        ],
        misconception: 'Using the same strategy for Necessary and Sufficient Assumption stems wrecks accuracy: Sufficient rewards strong exact bridges; Necessary rewards modest indispensable requirements.',
        dataRows: [
          ['Sufficient ("justifies")', 'Premises + Choice => 100% valid conclusion', 'Spot unmatched terms in premise vs. conclusion'],
          ['Necessary ("depends on")', 'Argument FAILS if choice is false (minimum floor)', 'Run Negation Test: negated choice kills argument'],
          ['Strength check', 'Sufficient can be stronger; Necessary must NEVER be too strong', 'Match stem phrasing ("follows" vs. "requires")'],
        ],
        retrieval: [
          'Why can a modest statement ("at least one") be the right answer on Necessary Assumption yet wrong on Sufficient Assumption?',
          'Demonstrate how negating a candidate Necessary Assumption proves whether the argument depends on it.',
        ],
        transfer: 'Read the stem verb twice before scanning choices: "allows conclusion to be properly drawn" = Sufficient (100% guarantee); "assumption required by" = Necessary (Negation Test).',
        check: {
          prompt: 'When you apply the Negation Test to the correct answer choice on an LSAT Necessary Assumption question, what happens to the stimulus argument?',
          choices: [
            'The argument collapses logically.',
            'The argument becomes deductively airtight and guarantees its conclusion.',
            'The argument remains largely unaffected in its underlying evidentiary force.',
            'The stimulus premises begin contradicting outside legal textbook principles.',
          ],
          answerIndex: 0,
          rationale: 'Because a necessary assumption is strictly required for the reasoning to hold, negating it destroys the logical link between the premises and conclusion.',
        },
      },
      {
        heading: 'Strengthen, Weaken, and Evaluate the Argument',
        keyTerms: ['Causal Alternative', 'No-Cause-With-Effect', 'Control Baseline', 'Variance Test (Evaluate)', 'Conclusion-Focused Impact'],
        content: 'Strengthen, Weaken, and Evaluate stems accept that the stimulus argument currently has a logical gap and ask you to bring in a NEW piece of outside evidence (accepting each answer choice as true!). On causal arguments ("X caused Y"), there are four classic attack/defense moves: (1) Alternative cause (Weaken: introduce Z causing Y; Strengthen: rule out Z); (2) Reverse causation (Weaken: Y actually caused X); (3) Absence-of-link counterexample (Weaken: show X occurred WITHOUT Y, or Y occurred WITHOUT X; Strengthen: show removing X stops Y); and (4) Data/sampling quality (Weaken: biased sample; Strengthen: controlled comparison). On Evaluate questions ("most useful to know"), apply the Variance Test: if answering YES strongly strengthens the argument and answering NO strongly weakens it, that question is decisive!',
        examples: [
          'Evaluate Variance Test: Argument: "City X cut litter 30% after adding blue recycling bins, so blue color encourages tidiness." Crucial evaluation question: "Did City X also double total bin count when installing the blue bins?" (YES weakens; NO strengthens!)',
          'Causal strengthener: Showing that when the claimed cause X was absent in a matched control town, effect Y did NOT occur bolsters X -> Y.',
        ],
        nonExamples: [
          'Weakening a side premise that the author already conceded rather than attacking the central premise-to-conclusion bridge.',
          'Picking an Evaluate question whose YES and NO answers leave the argument equally unaffected.',
        ],
        misconception: 'Thinking a Strengthen choice must prove the conclusion 100% airtight (like Sufficient Assumption) causes students to reject valid causal helpers that eliminate one major rival explanation.',
        dataRows: [
          ['Weaken causal X -> Y', 'Add alternate cause Z, reverse Y -> X, or show X without Y', 'Target the conclusion link, not conceded background'],
          ['Strengthen causal X -> Y', 'Rule out alternate Z, confirm no X -> no Y, validate control', 'Need only help—not 100% prove'],
          ['Evaluate ("useful to know")', 'YES pushes one way; NO pushes opposite way (Variance Test)', 'Reject neutral trivia with zero directional swing'],
        ],
        retrieval: [
          'Name three distinct ways new evidence can weaken a claim that "Herb X cured insomnia".',
          'How does the Variance Test identify the winning choice on an Evaluate-the-Argument question?',
        ],
        transfer: 'Verify whether the stimulus makes a CAUSAL claim first—if so, predict "rule out rival cause" (Strengthen) or "introduce rival cause / reverse order" (Weaken).',
        check: {
          prompt: 'How do you confirm that a candidate question is the right answer on an LSAT Evaluate-the-Argument item?',
          choices: [
            'Opposing replies flip evidentiary force.',
            'Both yes and no replies leave the conclusion\'s validity unchanged.',
            'The inquiry asks primarily about a distant unrelated historical century.',
            'The inquiry repeats the author\'s exact premise verbatim without testing gaps.',
          ],
          answerIndex: 0,
          rationale: 'Under the Variance Test, a decisive evaluation question yields opposite impacts depending on its answer—one response clearly strengthens the argument while the opposite weakens it.',
        },
      },
      {
        heading: 'Resolve the Paradox and Principle Application',
        keyTerms: ['Reconciling Two Facts', 'Hidden Differentiator', 'Principle-to-Case Match', 'Every-Condition Checklist', 'Ethical/Legal Rule'],
        content: 'Resolve-the-Paradox stimuli contain NO argument and NO conclusion—instead they present two seemingly contradictory facts that are BOTH true ("Fuel efficiency doubled since 2000, yet total highway gasoline burned rose 15%"). Your job is to pick the one new fact that lets BOTH facts sit comfortably together (e.g., total annual vehicle miles driven more than doubled!). Reject choices that only explain ONE side of the paradox or widen the contradiction further. On Principle Application stems (either matching a stimulus rule to a new scenario or extracting a general rule justifying a specific judgment), treat the principle like a legal statute: check EVERY required condition ("only if", "unless", "whenever")—if an option misses even one required element, eliminate it cleanly.',
        examples: [
          'Paradox resolved: "Hospital A has higher surgical mortality than Hospital B despite employing top-ranked surgeons." Resolution: Hospital A is a Level-1 trauma center receiving the highest-risk emergency transfers.',
          'Principle checklist: Rule says "A contract is voidable if BOTH duress occurred AND the party objects within 30 days." Any scenario lacking either condition cannot invoke the rule.',
        ],
        nonExamples: [
          'Picking a paradox choice that proves Fact 1 is actually false instead of reconciling BOTH Fact 1 and Fact 2 simultaneously.',
          'Ignoring a negative exception clause ("except when public safety is endangered") inside a legal principle.',
        ],
        misconception: 'Trying to argue against one of the two stated facts on a Resolve-the-Paradox item violates the core rule: BOTH stimulus facts are accepted as 100% true.',
        dataRows: [
          ['Resolve Paradox', 'Explains how BOTH Fact 1 AND Fact 2 happen simultaneously', 'Never contradict either stated fact'],
          ['Principle Apply', 'Verify EVERY trigger condition & exception in the rule', 'Check direction: sufficient vs. necessary rule'],
          ['Principle Justify', 'General rule linking stimulus specific facts -> value verdict', 'Must justify the exact prescriptive verdict ("should")'],
        ],
        retrieval: [
          'Why must a valid Resolve-the-Paradox answer leave BOTH seemingly opposing facts intact as true?',
          'How should you verify multi-clause legal principles on LSAT Principle Application items?',
        ],
        transfer: 'On Paradox stems, summarize "Fact 1 (high X) YET Fact 2 (unexpected Y)" in six words and hunt for the hidden third variable reconciling both.',
        check: {
          prompt: 'When tackling an LSAT Resolve-the-Paradox question presenting two surprising facts, what must the winning answer accomplish?',
          choices: [
            'Show how both outcomes coexist.',
            'Demonstrate that the first stated datum resulted from a survey misprint.',
            'Prove that the second stated datum is logically impossible in reality.',
            'Introduce a brand-new discrepancy that deepens the original puzzle.',
          ],
          answerIndex: 0,
          rationale: 'Both facts in a paradox stimulus are stipulated as true; the correct resolution introduces a reconciling factor showing how both outcomes naturally coexist.',
        },
      },
      {
        heading: 'Parallel Reasoning and Parallel Flaw Analysis',
        keyTerms: ['Abstract Skeleton Map', 'Conclusion Certainty Match', 'Quantifier Structure', 'Validity vs. Invalidity Match', 'Topic-Blind Verification'],
        content: 'Parallel Reasoning and Parallel Flaw questions look long yet solve rapidly once you abstract the structural skeleton and filter by fast elimination tiers! Never match surface topics (lawyers, nutrition, astronomy)—match pure logical architecture in three fast passes: Pass 1 = Conclusion Type & Certainty (does the conclusion say "must", "probably", "should", "some", or "never"? Eliminate mismatches instantly!). Pass 2 = Validity / Exact Flaw Match (on Parallel Flaw, confirm the choice commits the EXACT SAME mistake—e.g., affirming the consequent A->B, B => A—not a different flaw like denying the antecedent!). Pass 3 = Premise Relationship (verify conditional arrows, quantifiers, or disjunctive "either/or" eliminations match 1-to-1).',
        examples: [
          'Parallel Flaw match: Stimulus: "If rain falls, streets get wet. Streets are wet; therefore rain fell." (A->B, B => A). Exact match: "All violinists read treble clef. Maya reads treble clef; therefore Maya is a violinist."',
          'Fast Pass 1 cut: Stimulus concludes "X is PROBABLY true" -> immediately cut choices concluding "X MUST be true" or "X should be banned".',
        ],
        nonExamples: [
          'Matching an affirming-the-consequent stimulus (A->B, B => A) with a denying-the-antecedent choice (A->B, ~A => ~B)—both are conditional errors, yet they are DIFFERENT formal flaws!',
          'Eliminating a choice because it puts the conclusion in Sentence 1 instead of Sentence 3 (order of sentences does NOT matter; logical structure does!).',
        ],
        misconception: 'Assuming parallel arguments must present premises and conclusion in the exact same sentence order wastes time—LSAT routinely swaps sentence order while preserving identical logical form.',
        dataRows: [
          ['Pass 1: Conclusion', 'Match certainty ("must" vs. "probably" vs. "should") & polarity', 'Cuts 2-3 options in 15 seconds'],
          ['Pass 2: Exact Logic', 'Map letters (A->B, ~B => ~A) and confirm exact match', 'Distinguish converse vs. inverse fallacies'],
          ['Sentence order', 'Logical dependency matters; printed sentence order does NOT', 'Ignore surface topic resemblance completely'],
        ],
        retrieval: [
          'Why does matching the conclusion\'s certainty and type first speed up Parallel Reasoning dramatically?',
          'Explain why affirming the consequent (A->B, B => A) is NOT parallel to denying the antecedent (A->B, ~A => ~B).',
        ],
        transfer: 'Diagram stimulus logic in abstract variables (A, B, C) BEFORE reading choice (A), then filter by conclusion type first.',
        check: {
          prompt: 'Which fast first filter eliminates most wrong choices immediately on lengthy LSAT Parallel Reasoning questions?',
          choices: [
            'Matching conclusion type and certainty.',
            'Counting whether each choice shares the exact same word count.',
            'Checking whether the choice discusses the same academic discipline.',
            'Verifying that the conclusion appears strictly in the final sentence.',
          ],
          answerIndex: 0,
          rationale: 'Because parallel arguments must share matching logical force and conclusion type (e.g., conditional necessity vs. probability vs. policy recommendation), checking conclusions first rapidly filters out structural mismatches.',
        },
      },
    ],
  },

  // ---- Section 3: RC — Single-Passage Analysis (4 sections) ----
  {
    unit: 3,
    summary: 'Master dense single-passage legal, scientific, humanities, and social-science reading across global structure, viewpoint tracking, rhetorical function, and principle transfer.',
    objective: 'Read complex law-school-level passages structurally to locate main points, subtle authorial tone, and rigorous text-grounded inferences.',
    sections: [
      {
        heading: 'Main Point, Primary Purpose, and Global Passage Organization',
        keyTerms: ['Structural Roadmap', 'Descriptive vs. Argumentative', 'Scale of Thesis', 'Paragraph Pivot Map', 'Purpose Verb Precision'],
        content: 'LSAT Reading Comprehension passages (~450 words across law, natural science, social science, and humanities) reward reading for STRUCTURE over memorizing technical minutiae. Distinguish upfront whether a passage is primarily argumentative (author advances and defends a specific thesis) or explanatory/evaluative (author compares competing hypotheses or traces a legal doctrine\'s evolution). Map each paragraph\'s macro job in 5 words ("P1: traditional rule | P2: historical flaw | P3: court reform | P4: remaining limit"). On Main Point and Primary Purpose items, reject choices that summarize ONLY Paragraph 2 (too narrow), overclaim beyond the text (too broad), or misstate the opening verb ("refute" when the author merely "qualified" or "examined").',
        examples: [
          'Purpose verb precision: When an author evaluates two competing judicial doctrines without crowning either perfect, "assess the strengths and limitations of two interpretive approaches" beats "advocate repealing common-law precedent".',
          'Organization map: "Introduce a legal paradox -> critique an early statutory remedy -> propose a narrower evidentiary safeguard."',
        ],
        nonExamples: [
          'Selecting a factually true detail from Paragraph 3 as the Main Point when it served merely as one piece of evidence for Paragraph 1\'s thesis.',
          'Spending 6 minutes highlighting every Latin legal term while missing the author\'s overarching structural arc.',
        ],
        misconception: 'Trying to memorize every technical detail on the first read slows pacing and obscures the macro thesis—treat dense details as searchable reference tables while locking structural roles.',
        dataRows: [
          ['Main Point', 'Encompasses full passage thesis + author stance cleanly', 'Reject single-paragraph details or overclaims'],
          ['Primary Purpose', 'Audit opening verb (critique / compare / trace / defend)', 'Match descriptive vs. prescriptive tone'],
          ['Organization', 'Track paragraph transitions ("however", "by contrast", "moreover")', 'Confirm exact sequence of structural moves'],
        ],
        retrieval: [
          'How do you distinguish an explanatory passage from a strongly argumentative passage during Paragraph 1?',
          'Why can a 100% factually true sentence from the passage still be a wrong answer on a Main Point question?',
        ],
        transfer: 'Pause 10 seconds at the end of every passage to state: "Main Point + Author Attitude + 4-Paragraph Arc" before answering Question 1.',
        check: {
          prompt: 'Why is a choice summarizing one accurate, heavily detailed paragraph often a classic distractor on an LSAT Main Point question?',
          choices: [
            'It is too narrow to cover the whole passage.',
            'Detailed paragraphs inside LSAT passages contain false statements.',
            'Main Point choices typically introduce outside legal statutes instead.',
            'LSAT Main Point answers rarely mention concepts from paragraph two.',
          ],
          answerIndex: 0,
          rationale: 'A valid Main Point captures the overarching controlling thesis across the entire passage, whereas a single-paragraph summary misses the broader structural argument.',
        },
      },
      {
        heading: 'Author Attitude, Judicial/Academic Tone, and Explicit Detail',
        keyTerms: ['Nuanced Academic Tone', 'Viewpoint Tagging', 'Direct Textual Proof', 'Modifier Distortion', 'Line-Anchor Verification'],
        content: 'LSAT authors almost always write in measured, scholarly prose—avoiding melodrama. Consequently, correct Author Attitude answers lean toward calibrated qualifiers ("qualified admiration", "measured skepticism", "critical concern") rather than extreme caricatures ("bitter outrage", "unbridled enthusiasm"). On Explicit Detail ("According to the passage...") items, NEVER answer from hazy memory—jump straight back to the exact structural paragraph where that detail lives and verify every modifier ("some" vs. "most", "necessary" vs. "sufficient", "caused" vs. "correlated with"). A single swapped quantifier turns a near-quote into a fatal trap.',
        examples: [
          'Nuanced tone: Praising a judge\'s lucid prose while noting her ruling overlooked statutory history maps to "respectful critique", not "scornful dismissal".',
          'Modifier audit: Passage says "some maritime insurers adopted clause X" -> reject choice saying "most maritime insurers mandated clause X".',
        ],
        nonExamples: [
          'Choosing "indifferent" when the author writes four engaged paragraphs analyzing a constitutional reform.',
          'Answering a detail question purely from memory without verifying the exact sentence qualifier in the passage.',
        ],
        misconception: 'Equating "measured" or "neutral scholarly tone" with "indifferent/apathetic" misses that LSAT authors care deeply about intellectual clarity even when avoiding emotional adjectives.',
        dataRows: [
          ['Tone calibration', 'Match subtle evaluative cues ("compelling yet incomplete")', 'Eliminate extreme melodrama & apathy traps'],
          ['Explicit detail', 'Locate exact line; check quantifiers, dates & causal verbs', 'Never trust hazy recall on swapped modifiers'],
          ['Viewpoint boundary', 'Tag [Author], [Traditionalists], [Critics] separately', 'Do not assign a cited critic\'s view to author'],
        ],
        retrieval: [
          'Why are "indifferent" and "outraged" both frequent distractor tones on LSAT Reading Comprehension?',
          'What specific kinds of small words should you double-check on "According to the passage" detail questions?',
        ],
        transfer: 'Verify every Explicit Detail answer directly against the exact sentence in the passage—10 seconds of re-checking prevents careless modifier traps.',
        check: {
          prompt: 'When an LSAT passage praises a legal doctrine\'s elegance while documenting two practical enforcement gaps, which tone label fits best?',
          choices: [
            'Qualified appreciation with critical reservations.',
            'Complete emotional apathy toward judicial outcomes.',
            'Unconditional praise ignoring any administrative limitations.',
            'Bitter contempt demanding immediate abolition of all courts.',
          ],
          answerIndex: 0,
          rationale: 'Balanced academic praise paired with concrete practical caveats reflects qualified appreciation with measured reservations, matching classic LSAT scholarly tone.',
        },
      },
      {
        heading: 'Structural Function, Inference, and Implicit Viewpoint Attribution',
        keyTerms: ['Sentence/Paragraph Function', 'Text-Forced Inference', 'Implicit Agreement', 'Attribution Separation', 'Evidence-to-Claim Link'],
        content: 'Function and Inference questions test deep comprehension of how ideas interlock inside a passage. For Function items ("The author mentions X primarily in order to..."), read the topic sentence above X and the conclusion right below X to verify what argumentative job X performs (e.g., illustrating a theoretical obstacle, anticipating an objection, or contrasting two eras). For Inference items ("It can be inferred from the passage that..."), apply the exact same discipline as LR Must Be True: pick the choice tightly forced by combining stated passage premises, rejecting plausible outside leaps. On Viewpoint Attribution ("Which claim would Critic Y most likely endorse?"), double-check which specific scholar or camp the stem asks about—NOT the author if the stem asks about Critic Y!',
        examples: [
          'Viewpoint swap trap: Passage contrasts Formalists (Camp 1), Pragmatists (Camp 2), and the Author (Camp 3). Stem asks what FORMALISTS would agree with -> ignore Author\'s critique and answer strictly as a Formalist!',
          'Combination inference: Sentence A states "Only ratified treaties bind domestic courts." Sentence B states "Protocol Z was never ratified." Forced inference -> Protocol Z does not bind domestic courts.',
        ],
        nonExamples: [
          'Explaining what an example literally describes rather than WHY the author put it in that paragraph.',
          'Answering a "Critics cited in paragraph 2 would agree..." stem using the Author\'s viewpoint from paragraph 4.',
        ],
        misconception: 'Reading "inferred" as "speculate freely beyond the text" leads to picking tempting real-world guesses instead of strict text-entailed consequences.',
        dataRows: [
          ['Function stem', 'Read surrounding claim -> identify logical role of mention', 'Verify opening verb ("illustrate/qualify/rebut")'],
          ['Inference stem', 'Combine 1-2 passage statements strictly (like LR Must Be True)', 'Zero outside trivia; watch quantifier restraint'],
          ['Attribution stem', 'Underline WHOSE view the stem targets before checking choices', 'Never confuse Author with a cited camp'],
        ],
        retrieval: [
          'How does reading the sentence immediately BEFORE a cited example clarify a Function question?',
          'Why is LSAT RC "inferred" far stricter than everyday conversational guessing?',
        ],
        transfer: 'Underline the exact named perspective in every attribution stem ("author", "legal realists", "early economists") so you never answer from the wrong camp.',
        check: {
          prompt: 'When an LSAT RC stem asks what "can be inferred from the passage," what standard separates the correct answer from tempting distractors?',
          choices: [
            'It is logically forced by stated facts.',
            'It speculates creatively about future decades beyond passage scope.',
            'It quotes a widely accepted real-world fact absent from the text.',
            'It reverses a cautious passage qualifier into a sweeping universal.',
          ],
          answerIndex: 0,
          rationale: 'LSAT RC inference questions follow deductive Must-Be-True discipline: the winning answer must be firmly substantiated by combining statements explicitly present in the passage.',
        },
      },
      {
        heading: 'Strengthen, Weaken, Principle Application, and Analogous Situations',
        keyTerms: ['New-Evidence Impact', 'Legal/Scientific Principle', 'Analogous Scenario Match', 'Mechanism Fidelity', 'Scope Verification'],
        content: 'The hardest single-passage RC questions import LR reasoning directly into a 450-word text: asking which new discovery would MOST weaken a passage hypothesis, which hypothetical scenario best parallels a relationship in Paragraph 3, or how a legal principle in the text applies to a brand-new dispute. Use the exact LR toolkit: pinpoint the targeted claim inside the passage first (don\'t attack the wrong camp!), extract its causal mechanism or legal elements cleanly, and match that abstract logic onto the novel choices without getting seduced by surface keyword traps.',
        examples: [
          'Analogy match: Passage explains how invasive mussels clear lake water superficially while starving native fish of plankton -> Parallel: A sleek highway bypass eases town traffic briefly while draining downtown small shops of foot traffic.',
          'Scientific weakener: Passage claims coral bleaching stems solely from ocean warming -> Weakened if cool-water reefs exposed strictly to agricultural runoff bleach at identical rates.',
        ],
        nonExamples: [
          'Choosing an analogy that mentions "lakes" or "fish" while reversing the underlying trade-off mechanism.',
          'Picking new evidence that weakens a background hypothesis the author ALREADY rejected in Paragraph 1.',
        ],
        misconception: 'Getting lured by shared surface nouns on "most closely analogous" RC questions instead of matching the exact abstract causal or structural relationship.',
        dataRows: [
          ['RC Weaken/Strengthen', 'Locate exact target claim in text -> break or bolster link', 'Confirm target belongs to author vs. rival'],
          ['RC Analogy', 'Abstract passage relation into topic-neutral X -> Y pattern', 'Ignore surface noun overlap completely'],
          ['RC Principle Apply', 'Checklist every legal/ethical prerequisite named in passage', 'Reject novel cases missing any key element'],
        ],
        retrieval: [
          'Why do surface-topic keyword matches often act as traps on RC "most closely analogous" questions?',
          'How do you make sure a Strengthen/Weaken choice targets the right claim inside a multi-viewpoint passage?',
        ],
        transfer: 'Write a 6-word abstract formula for the passage mechanism ("short-term cosmetic fix causes hidden collapse") before inspecting analogy options.',
        check: {
          prompt: 'When selecting the hypothetical scenario "most closely analogous" to a dynamic described in an LSAT passage, what feature decides the winner?',
          choices: [
            'Matching the underlying abstract relationship.',
            'Sharing the same academic field and geographical region as the text.',
            'Repeating identical proper nouns cited inside the opening paragraph.',
            'Presenting the longest and most detailed narrative among the choices.',
          ],
          answerIndex: 0,
          rationale: 'Valid analogies preserve the exact underlying structural or causal relationship across completely different surface domains, rather than mimicking surface nouns.',
        },
      },
    ],
  },

  // ---- Section 4: RC — Comparative Passages & Synthesis (4 sections) ----
  {
    unit: 4,
    summary: 'Master Comparative Reading Comprehension (Passage A + Passage B): mapping shared issues, subtle overlaps, mutual critiques, and cross-passage principle synthesis.',
    objective: 'Synthesize paired Passages A and B efficiently to pinpoint exact relationships, shared premises, disagreements, and cross-text applications.',
    sections: [
      {
        heading: 'Shared Issues and Structural Relationship Between Passages A and B',
        keyTerms: ['Shared Central Question', 'Macro Relationship Label', 'Theory vs. Case Study', 'Broad vs. Narrow Focus', 'Independent vs. Responsive'],
        content: 'Every scored LSAT Reading Comprehension section includes ONE Comparative Reading set consisting of two shorter passages (~200–250 words each: Passage A and Passage B) linked by a shared theme. Read Passage A completely, pause 5 seconds to lock its thesis and method, then read Passage B actively comparing it against A! Crucially, Passage A and Passage B do NOT always flatly disagree: common LSAT comparative pairings include (1) General theoretical framework (A) + Specific historical/legal case illustration (B), (2) Two distinct causes/lenses explaining the same phenomenon, (3) Broad policy advocacy (A) + Practical implementation caveat (B), or (4) Direct philosophical clash on a core principle.',
        examples: [
          'Theory + Case pairing: Passage A outlines the general doctrine of fiduciary duty in corporate law; Passage B analyzes a landmark 1928 court ruling applying that duty to a real-estate joint venture.',
          'Complementary lenses: Passage A examines economic drivers of urban transit decline; Passage B examines zoning statutes shaping the same decline.',
        ],
        nonExamples: [
          'Assuming Passage B must attack Passage A just because they appear side by side in Comparative Reading.',
          'Picking a "shared issue" choice that appears prominently in Passage A while being completely absent from Passage B.',
        ],
        misconception: 'Assuming Comparative Passages always represent an "Author A says Yes, Author B says No" debate causes students to mislabel complementary theory-plus-example pairs as contradictions.',
        dataRows: [
          ['Both-Passages Filter', 'Verify the topic/claim appears explicitly in A AND in B', 'Eliminate A-only or B-only traps immediately'],
          ['Relationship types', 'Theory/Example | Complementary lenses | Qualification | Direct clash', 'Check exact relation before reading options'],
          ['Reading workflow', 'Read A -> 5-sec thesis -> Read B comparing live against A', 'Avoid flipping back and forth mid-sentence'],
        ],
        retrieval: [
          'Name three common relationships between Comparative Passages A and B besides outright disagreement.',
          'Why does a strict "Must appear in BOTH A and B" check cut wrong choices rapidly?',
        ],
        transfer: 'Tag the pair immediately after finishing Passage B: "Clash", "Theory + Example", "Scope Refinement", or "Parallel Lenses".',
        check: {
          prompt: 'When Passage A presents an abstract economic theory of copyright incentives and Passage B chronicles one nineteenth-century composer\'s publishing contracts, how do the passages relate?',
          choices: [
            'Passage B illustrates Passage A\'s framework.',
            'Passage B refutes every statistical assumption inside Passage A.',
            'Both passages address completely unrelated artistic centuries.',
            'Passage A summarizes Passage B\'s biographical diary entries verbatim.',
          ],
          answerIndex: 0,
          rationale: 'Pairing a general theoretical framework with a concrete historical instance is a classic LSAT Comparative structure where Passage B supplies a case illustration of Passage A\'s concepts.',
        },
      },
      {
        heading: 'Points of Agreement, Disagreement, and Mutual Critique',
        keyTerms: ['Shared Premise Overlap', 'Exact Point of Divergence', 'Two-Column Verification', 'Silent-Author Trap', 'Qualified Alignment'],
        content: 'Agreement and Disagreement questions in Comparative Reading follow the exact same strict two-column verification rule as LR Point-at-Issue! For "Both authors would agree that...", confirm explicit evidence in Passage A (YES) AND explicit evidence in Passage B (YES)—beware choices that one author strongly emphasizes while the other author never addresses at all! For "The authors disagree most sharply over...", verify explicit opposite stances (A = YES, B = NO or A = NO, B = YES). Often two authors who disagree on a final POLICY recommendation still AGREE on an underlying factual problem—read stems carefully so you do not pick an agreement when asked for disagreement or vice versa.',
        examples: [
          'Shared premise despite policy split: Author A wants stricter AI copyright registration and Author B favors open training safe harbors—yet BOTH agree existing 1976 statutes fail to address generative models clearly.',
          'Silent-author trap: Author A discusses European patent courts in depth; Author B focuses solely on U.S. trade secrets -> European patent courts CANNOT be a valid point of agreement OR disagreement!',
        ],
        nonExamples: [
          'Assuming Author B disagrees with Author A\'s footnote topic simply because Author B never mentioned it.',
          'Assuming two authors who agree on a problem\'s severity must also agree on the remedy.',
        ],
        misconception: 'Treating Author B\'s silence on a topic discussed by Author A as disagreement (or silent assent) is the single most frequent Comparative Reading trap.',
        dataRows: [
          ['Both Agree', 'Textual YES in Passage A + Textual YES in Passage B', 'Cut any claim absent from either passage'],
          ['Authors Disagree', 'Textual YES in one + Textual NO in the other', 'Silence is NEVER disagreement'],
          ['Shared Problem / Split Fix', 'Check whether agreement lies in diagnosis vs. prescription', 'Audit exact scope of shared premise'],
        ],
        retrieval: [
          'Why can a topic discussed extensively in Passage A never be a valid point of disagreement if Passage B ignores it?',
          'Give an example of how two opposing legal authors can share an important underlying premise.',
        ],
        transfer: 'Draw a quick "A: Y/N | B: Y/N" mental scorecard on every comparative agreement/disagreement choice—only keep [Y/Y] for Agree or [Y/N] for Disagree.',
        check: {
          prompt: 'If Passage A explicitly endorses mandatory judicial term limits while Passage B focuses strictly on jury selection without mentioning term limits, how should you evaluate "mandatory judicial term limits" on a Disagreement stem?',
          choices: [
            'Eliminate it because B takes no stance.',
            'Select it because B\'s silence proves B opposes term limits.',
            'Select it because both passages discuss courtroom procedures broadly.',
            'Keep it as a shared premise supported implicitly by both authors.',
          ],
          answerIndex: 0,
          rationale: 'Both agreement and disagreement require verifiable commitments from BOTH passages; silence in Passage B eliminates the topic from both Agreement and Disagreement answers.',
        },
      },
      {
        heading: 'Cross-Passage Principle Application and Author A on Author B',
        keyTerms: ['Cross-Text Response', 'Applying A\'s Rule to B\'s Case', 'Counter-Response Prediction', 'Term Translation', 'Scope Boundary Check'],
        content: 'Cross-passage synthesis stems ask "How would the author of Passage A most likely respond to the closing recommendation of Passage B?" or "Which concept from Passage A best characterizes the phenomenon described in Passage B?" Treat this as a two-step bridge: Step 1 = Isolate the EXACT claim or example in Passage B cited by the stem. Step 2 = Carry that case over to Passage A\'s explicit framework/criteria and evaluate it strictly through Author A\'s stated principles (never your own opinion!). Watch for nuanced responses: Author A may endorse Author B\'s underlying goal while warning that Author B\'s proposed mechanism overlooks a critical constraint emphasized in Passage A.',
        examples: [
          'Cross-text critique: Passage A argues top-down regulations fail unless paired with local inspection funding; Passage B proposes a bold new federal rule with zero inspection budget -> Author A would caution that B\'s rule risks weak enforcement without local funding.',
          'Term mapping: Passage A defines "regulatory capture"; Passage B describes former telecom executives drafting lenient broadband rules -> Passage A would classify B\'s case as regulatory capture.',
        ],
        nonExamples: [
          'Having Author A reject Author B\'s entire factual history when Passage A\'s principle only critiques Author B\'s proposed remedy.',
          'Reversing the direction of the stem—answering what Author B thinks of A when the stem asked what Author A thinks of B.',
        ],
        misconception: 'Reversing who is speaking to whom ("Author A responding to B" vs. "Author B responding to A") flips the entire polarity of cross-passage questions.',
        dataRows: [
          ['Direction check', 'Circle WHO is responding and TO WHICH specific claim in the other text', 'Never swap Author A and Author B'],
          ['Nuanced critique', 'Author A often qualifies or warns rather than flatly calling B absurd', 'Match Passage A\'s actual tone & criteria'],
          ['Concept labeling', 'Match Passage B\'s concrete case to Passage A\'s exact technical definition', 'Verify every criterion of the definition'],
        ],
        retrieval: [
          'Outline the two-step bridge for answering "How would the author of Passage A respond to Passage B\'s proposal?"',
          'Why is circling the direction ("A on B" vs. "B on A") essential before scanning choices?',
        ],
        transfer: 'Anchor on the speaking author\'s core rule ("Author A always asks: Is X enforceable locally?"), then plug Passage B\'s proposal directly into that rule.',
        check: {
          prompt: 'When a comparative stem asks how Author A would evaluate a specific legal reform proposed in Passage B, what determines the valid response?',
          choices: [
            'Applying Author A\'s stated criteria strictly.',
            'Judging Passage B\'s reform using outside Supreme Court opinions.',
            'Assuming Author A automatically rejects every sentence inside Passage B.',
            'Predicting what Author B would argue against Passage A\'s opening line.',
          ],
          answerIndex: 0,
          rationale: 'Predicting Author A\'s response requires applying Author A\'s explicit criteria and tone directly to Passage B\'s specific proposal without flipping speakers or importing outside opinions.',
        },
      },
      {
        heading: 'Synthesizing Legal, Scientific, and Humanities Comparative Frameworks',
        keyTerms: ['Cross-Disciplinary Lens', 'Methodological Contrast', 'Evidence Type Comparison', 'Audience & Tone Shift', 'Integrative Synthesis'],
        content: 'Many high-difficulty Comparative sets pair two different disciplines or methodologies examining one shared subject—for instance, Passage A taking an empirical quantitative/economic lens while Passage B takes an ethical, historical, or narrative-jurisprudence lens! Track not only WHAT each author argues, but HOW they argue: compare evidence types (statistical regression vs. primary memoirs vs. appellate opinions), prose registers (detached technical survey vs. urgent advocacy), and scope (macro institutional policy vs. individual lived experience). Synthesizing both lenses reveals complementary blind spots—exactly what LSAT comparative synthesis items test.',
        examples: [
          'Methodological contrast: Passage A evaluates urban tree planting via heat-island temperature sensors and utility savings; Passage B evaluates the same trees via neighborhood oral histories and sense of belonging.',
          'Register comparison: Passage A writes a formal statutory overview for legal scholars; Passage B writes a vivid reflective essay aimed at general civic readers.',
        ],
        nonExamples: [
          'Claiming Passage A and Passage B use identical empirical data when A cites clinical trials and B analyzes philosophical essays.',
          'Treating a difference in methodological focus (economic vs. ethical) as proof that the two authors contradict each other\'s facts.',
        ],
        misconception: 'Assuming two passages using different methodologies must disagree factually overlooks that quantitative and ethical lenses frequently complement rather than contradict each other.',
        dataRows: [
          ['Evidence audit', 'Tag A\'s proof type vs. B\'s proof type (stats, cases, history, philosophy)', 'Spot methodological contrast items cleanly'],
          ['Audience & Tone', 'Technical scholarly vs. accessible narrative vs. formal judicial', 'Match register labels to actual diction'],
          ['Integrative gain', 'Combining A + B yields fuller picture than either lens alone', 'Watch for complementary synthesis questions'],
        ],
        retrieval: [
          'Contrast how a quantitative policy passage and a humanities narrative passage differ in evidence type and tone when examining the same civic issue.',
          'Why does differing methodological focus not automatically imply factual disagreement?',
        ],
        transfer: 'Add a 2-word tag for EVIDENCE TYPE ("A: stats | B: court cases") beside your thesis note to ace comparative methodology items effortlessly.',
        check: {
          prompt: 'When Passage A analyzes hospital triage using statistical wait-time data and Passage B examines triage through bioethical essays on patient dignity, what core contrast separates them?',
          choices: [
            'Quantitative empirical metrics versus normative ethics.',
            'Direct factual disagreement over whether emergency rooms exist.',
            'Identical methodological reliance on randomized clinical drug trials.',
            'Shared rejection of any role for medical ethics in public hospitals.',
          ],
          answerIndex: 0,
          rationale: 'Pairing statistical wait-time metrics with bioethical dignity essays illustrates a classic comparative contrast between empirical quantitative analysis and normative philosophical inquiry.',
        },
      },
    ],
  },
];

function buildLsatDiagrams(chapters) {
  const specs = [
    {
      id: 'lsat-diag-01',
      chapterIdx: 0,
      title: 'LSAT Logical Reasoning Anatomy & Formal Deduction Pipeline',
      altText: 'Five-stage flowchart showing how to analyze LSAT LR arguments: isolate conclusion via Why Test, tag premises and intermediate claims, diagram conditional arrows and contrapositives, audit flaws, and verify strict inferences.',
      caption: 'Bracket the main conclusion and diagram conditional chains before inspecting LR answer choices.',
      nodes: [
        { id: 'n1', label: '1. Apply Why Test -> Main Conclusion' },
        { id: 'n2', label: '2. Tag Premises & Intermediate Claims' },
        { id: 'n3', label: '3. Diagram Arrows (A->B / ~B->~A)' },
        { id: 'n4', label: '4. Diagnose Gap / Exact Flaw Family' },
        { id: 'n5', label: '5. Verify Must-Be-True / Point-at-Issue' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'structural map' },
        { from: 'n2', to: 'n3', label: 'formal triggers' },
        { from: 'n3', to: 'n4', label: 'pre-phrase error' },
        { from: 'n4', to: 'n5', label: 'text-forced check' },
      ],
    },
    {
      id: 'lsat-diag-02',
      chapterIdx: 1,
      title: 'Necessary vs. Sufficient Assumption & Causal Evaluation Decision Tree',
      altText: 'Five-stage flowchart distinguishing Sufficient Assumption airtight bridges from Necessary Assumption Negation Tests, causal Strengthen/Weaken moves, Paradox reconciliation, and Parallel Reasoning skeleton filters.',
      caption: 'Separate Sufficient (100% guarantee) from Necessary (Negation Test) before evaluating choices.',
      nodes: [
        { id: 'n1', label: '1. Classify Stem (Suff / Nec / Str-Wk)' },
        { id: 'n2', label: '2. Spot Premise-Conclusion Term Gap' },
        { id: 'n3', label: '3. Run Guarantee OR Negation Test' },
        { id: 'n4', label: '4. Test Causal Alternatives / Variance' },
        { id: 'n5', label: '5. Filter Parallel by Conclusion First' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'stem precision' },
        { from: 'n2', to: 'n3', label: 'assumption audit' },
        { from: 'n3', to: 'n4', label: 'causal / paradox' },
        { from: 'n4', to: 'n5', label: 'abstract skeleton' },
      ],
    },
    {
      id: 'lsat-diag-03',
      chapterIdx: 2,
      title: 'Single-Passage RC Structural Reading & Attribution Loop',
      altText: 'Five-stage flowchart for LSAT single-passage Reading Comprehension: tag paragraph roles, lock thesis and scholarly tone, separate author from cited camps, verify exact detail lines, and transfer abstract principles.',
      caption: 'Read for structural architecture and viewpoint boundaries while keeping technical details searchable.',
      nodes: [
        { id: 'n1', label: '1. Map 4-Paragraph Structural Arc' },
        { id: 'n2', label: '2. Lock Main Point & Calibrated Tone' },
        { id: 'n3', label: '3. Separate Author vs. Cited Camps' },
        { id: 'n4', label: '4. Line-Verify Details & Quantifiers' },
        { id: 'n5', label: '5. Abstract Principle for Analogies' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'global compass' },
        { from: 'n2', to: 'n3', label: 'attribution tags' },
        { from: 'n3', to: 'n4', label: 'zero memory guess' },
        { from: 'n4', to: 'n5', label: 'cross-domain match' },
      ],
    },
    {
      id: 'lsat-diag-04',
      chapterIdx: 3,
      title: 'Comparative Passages (A + B) Two-Column Synthesis Matrix',
      altText: 'Five-stage flowchart for LSAT Comparative Reading Comprehension: map Passage A thesis and method, read Passage B comparing live against A, tag macro pairing type, run A/B Yes-No checks, and execute directional cross-text responses.',
      caption: 'Use strict two-column A/B verification so silent-author traps never slip past.',
      nodes: [
        { id: 'n1', label: '1. Lock Passage A Thesis & Evidence' },
        { id: 'n2', label: '2. Read B Live Against A' },
        { id: 'n3', label: '3. Tag Pairing (Clash / Case / Lens)' },
        { id: 'n4', label: '4. Run A/B Yes-No Scorecard' },
        { id: 'n5', label: '5. Apply A Criteria to B (Direction!)' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'active contrast' },
        { from: 'n2', to: 'n3', label: 'macro structure' },
        { from: 'n3', to: 'n4', label: 'cut silent traps' },
        { from: 'n4', to: 'n5', label: 'cross-text transfer' },
      ],
    },
  ];

  const diagrams = specs.map((s) => {
    const ch = chapters[s.chapterIdx];
    const unit = LSAT_UNITS[s.chapterIdx];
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
    id: `lsat-diag-place-${String(idx + 1).padStart(2, '0')}`,
    diagramId: d.id,
    chapterId: d.chapterId,
    sectionId: chapters[idx].sections[0].id,
    placement: 'after-overview',
  }));

  return { diagrams, diagramPlacements };
}

module.exports = { LSAT_CHAPTER_SPECS, buildLsatDiagrams };
