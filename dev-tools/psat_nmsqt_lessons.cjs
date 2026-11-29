'use strict';

// Native Learning Library lessons for PSAT/NMSQT (psat-nmsqt-foundation-pilot-learning-library):
// 8 chapters x 2 rich sections = 16 sections, 16 balanced 4-choice KCs ([4,4,4,4], 0.0% tied, 0 warningCodes),
// plus 8 concept-flow diagrams & placements.

const { PSAT_UNITS, unitReferences } = require('./psat_nmsqt_blueprint.cjs');

const PSAT_CHAPTER_SPECS = [
  // ---- Domain 1: Craft and Structure (2 sections) ----
  {
    unit: 1,
    summary: 'Master academic vocabulary in context, rhetorical text structure, authorial purpose, and concise cross-text comparisons across adaptive Reading & Writing modules.',
    objective: 'Select exact context-driven word choices and evaluate structural moves across single and paired short passages.',
    sections: [
      {
        heading: 'Words in Context and Precision in Short Academic Passages',
        keyTerms: ['Contextual Precision', 'Contrast Clue', 'Restatement Clue', 'Connotation Match', 'Root-Prefix Cross-Check'],
        content: 'Digital PSAT/NMSQT Words in Context questions embed one blank inside a tightly crafted 50-to-90-word passage where every clause acts as a logical clue. Look immediately for structural markers: a colon or "in other words" signals a restatement synonym, while "although", "rather than", or "however" signals an exact antonym to a nearby descriptor. Predict a plain English word in your own voice BEFORE scanning the four academic choices, then eliminate options that clash in polarity, intensity, or grammatical collocation ("mitigate a hazard" vs. "placate a person").',
        examples: [
          'Restatement clue: "Far from being ephemeral, the kiln-fired stoneware proved remarkably ___: intact bowls still surface after two millennia." -> "durable" or "enduring".',
          'Contrast clue: "Although reviewers praised the novelist\'s lyrical prose, they found the plot\'s pacing ___." -> "sluggish" or "halting".',
        ],
        nonExamples: [
          'Picking the most intimidating rare word ("obsequious") when the context simply calls for "practical" or "concise".',
          'Ignoring a contrast pivot like "nevertheless" and choosing a synonym instead of an opposite.',
        ],
        misconception: 'Assuming the hardest-sounding vocabulary word is the right answer backfires on PSAT/NMSQT—precision in context beats rarity every time.',
        dataRows: [
          ['Restatement clue', 'Colon, dash, or "similarly" -> synonym', 'Match exact degree of intensity'],
          ['Contrast clue', '"Although", "yet", "unlike" -> antonym', 'Flip polarity before reading choices'],
          ['Collocation check', 'Verify verb-object natural pairing', 'Reject words used for people when modifying objects'],
        ],
        retrieval: [
          'Explain why predicting your own plain word before viewing options defeats attractive-sounding vocabulary traps.',
          'Contrast how a colon cue differs from an "albeit" cue inside a 60-word passage.',
        ],
        transfer: 'Underline the single anchor phrase in the passage that defines the blank before testing any of the four answer words.',
        check: {
          prompt: 'When a short passage opens with "Although" before praising speed and leaves a blank in the next clause, what logical relationship guides the word choice?',
          choices: [
            'An opposing contrast pivot.',
            'A direct synonym restatement repeating the opening idea verbatim.',
            'An alphabetical rarity rule favoring four-syllable academic words.',
            'A numerical footnote linking the blank directly to a separate science table.',
          ],
          answerIndex: 0,
          rationale: 'Subordinating conjunction "Although" establishes a direct contrast between clauses, signaling that the blank requires an idea opposing the opening praise of speed.',
        },
      },
      {
        heading: 'Text Structure, Purpose, and Cross-Text Connections',
        keyTerms: ['Main Purpose', 'Underlined Sentence Function', 'Cross-Text Agreement', 'Qualification vs. Refutation', 'Structural Pivot'],
        content: 'Craft and Structure items test how a single underlined sentence works inside a short passage and how two researchers (Text 1 and Text 2) engage on a shared question. On function items, ask what role the underlined clause plays relative to the sentence right before and after it—does it state a hypothesis, cite supporting evidence, offer a counterexample, or qualify a limit? On Cross-Text Connections, summarize Text 1 claim in six words and Text 2 claim in six words first; most PSAT pairs do NOT show total disagreement—often Text 2 refines, qualifies, or supplies an alternative mechanism for the same observed phenomenon.',
        examples: [
          'Qualification: Text 1 claims shade trees cut summer cooling bills broadly; Text 2 notes deciduous trees work best because winter sunlight still warms roofs.',
          'Underlined function: A middle sentence citing 1998 glacier cores serves to supply empirical evidence supporting the opening claim.',
        ],
        nonExamples: [
          'Selecting "completely refutes Text 1" when Text 2 merely adds a regional exception or refinement.',
          'Summarizing the literal nouns of an underlined sentence without matching its rhetorical verb ("illustrates", "challenges").',
        ],
        misconception: 'Assuming Text 2 always attacks Text 1 completely causes students to miss nuanced "qualifies" or "extends" answers.',
        dataRows: [
          ['Sentence function', 'Match opening verb (illustrates/qualifies/rebuts)', 'Link directly to prior and following clauses'],
          ['Cross-text response', 'Anchor reply strictly in Text 2 stated claim', 'Distinguish refinement from outright rejection'],
          ['Shared observation', 'Check phenomenon both authors treat as fact', 'Do not invent unstated disagreements'],
        ],
        retrieval: [
          'How does "qualifying" a claim differ from "refuting" a claim in a Cross-Text Connections question?',
          'Why should you audit the opening verb of each option first on sentence-function items?',
        ],
        transfer: 'Jot "T1: [claim] | T2: [response]" mentally in 10 seconds before evaluating Cross-Text options.',
        check: {
          prompt: 'How do two short researchers\' excerpts on a PSAT Cross-Text item most often relate when Text 2 accepts Text 1 data yet proposes a narrower scope?',
          choices: [
            'Text 2 qualifies the first claim.',
            'Text 2 rejects every numerical measurement gathered in the opening study.',
            'Text 2 changes the subject completely to an unrelated historical century.',
            'Text 2 repeats the opening conclusion identically with zero modification.',
          ],
          answerIndex: 0,
          rationale: 'Accepting underlying data while narrowing the conditions under which a claim applies is the classic rhetorical move of qualifying—rather than refuting—another researcher.',
        },
      },
    ],
  },

  // ---- Domain 2: Information and Ideas (2 sections) ----
  {
    unit: 2,
    summary: 'Master central-idea precision, logical conclusion completions, textual quotation evidence, and data-table verification under adaptive PSAT/NMSQT timing.',
    objective: 'Verify claims strictly against passage premises, literary/scientific quotes, and quantitative tables without unsupported leaps.',
    sections: [
      {
        heading: 'Central Ideas, Key Details, and Logical Inferences',
        keyTerms: ['Controlling Main Idea', 'Logically Completes the Text', 'Premise-to-Conclusion Bridge', 'Extreme Qualifier Trap', 'Direct Paraphrase'],
        content: 'Information and Ideas passages pack a complete mini-argument into one concise paragraph. On "Which choice most logically completes the text?" inference questions, treat the final blank as the direct logical conclusion of the preceding premises—trace every cause, contrast ("however"), and comparison carefully so your completion follows necessarily without smuggling in external facts. On Central Idea and Detail items, reject options that distort a cautious verb ("may contribute") into a sweeping absolute ("solely causes") or reverse the direction of comparison between two groups.',
        examples: [
          'Premise chain: Premise 1: Species A thrives only in acidic bogs. Premise 2: Draining raised bog pH to neutral. Logical completion -> Species A populations likely declined in drained sites.',
          'Detail precision: Distinguish "oldest surviving specimen" from "first specimen ever built".',
        ],
        nonExamples: [
          'Adding an unmentioned policy recommendation ("governments should ban...") to complete an objective scientific explanation.',
          'Reversing "Group X outpaced Group Y" into "Group Y outpaced Group X".',
        ],
        misconception: 'Treating "most logically completes the text" as an open-ended essay prompt leads to picking plausible real-world ideas unsupported by the paragraph premises.',
        dataRows: [
          ['Logical completion', 'Chain stated premises directly into final blank', 'Zero outside facts or unmentioned variables'],
          ['Main idea audit', 'Cover full paragraph arc without narrowing', 'Match author certainty level strictly'],
          ['Comparison check', 'Verify direction of more/less/faster/earlier', 'Catch swapped A-vs-B distractor traps'],
        ],
        retrieval: [
          'Why must a "logically completes the text" choice avoid introducing brand-new causal factors absent from earlier sentences?',
          'Give an example of how swapping a single modifier ("first" vs. "oldest surviving") invalidates a detail choice.',
        ],
        transfer: 'Treat logical-completion items like brief syllogisms: link Premise A + Premise B -> Forced Conclusion C before reading the choices.',
        check: {
          prompt: 'What criterion separates the strongest answer on a PSAT "most logically completes the text" question from plausible distractors?',
          choices: [
            'It follows necessarily from stated premises.',
            'It introduces helpful outside scientific trivia absent from the short paragraph.',
            'It replaces cautious passage wording with dramatic absolute generalizations.',
            'It pivots to an unrelated policy recommendation for future decades.',
          ],
          answerIndex: 0,
          rationale: 'Valid PSAT/NMSQT inference completions flow strictly from the logical bridge created by the paragraph own premises without importing unstated external assumptions.',
        },
      },
      {
        heading: 'Command of Textual and Quantitative Evidence',
        keyTerms: ['Claim-Quotation Match', 'Support vs. Weaken', 'Table-Claim Verification', 'Numerical Accuracy Check', 'Relevant Subset'],
        content: 'Command of Evidence questions come in two high-value flavors: Textual Evidence (picking a quotation or finding that directly supports or weakens a stated hypothesis) and Quantitative Evidence (selecting the statement that both accurately reflects an embedded data table AND logically completes the researcher claim). For Quantitative Evidence, run a strict TWO-GATE filter: Gate 1 eliminates any option whose numbers contradict the table; Gate 2 eliminates any factually accurate table readout that fails to actually support the specific claim in the prompt!',
        examples: [
          'Two-gate quantitative win: Claim says treatment B cut spoilage most -> reject a factually true option stating only the baseline weight of control samples.',
          'Textual weaken: Claim says poet rejected urban life completely -> weaken with a quote celebrating the rhythm of city streetcars.',
        ],
        nonExamples: [
          'Picking a choice that quotes accurate numbers from row 1 of the table even though row 1 does not test the researcher claim.',
          'Confusing a quotation that merely mentions the same topic with one that actually proves the specific claim.',
        ],
        misconception: 'Stopping after Gate 1 ("these numbers are true in the table!") falls into the classic PSAT trap of choosing a true-but-irrelevant data statement.',
        dataRows: [
          ['Textual support', 'Quote must prove every part of the stated claim', 'Reject quotes merely sharing topic keywords'],
          ['Quantitative Gate 1', 'Verify every number, comparison, and unit in table', 'Eliminate distorted ratios or swapped rows'],
          ['Quantitative Gate 2', 'Confirm the verified fact supports the exact claim', 'Reject true numbers that ignore the prompt goal'],
        ],
        retrieval: [
          'Explain the two-gate filter for Command of Quantitative Evidence items.',
          'Why is a true number from a data table still wrong if it fails to support the specific claim in the passage?',
        ],
        transfer: 'Underline the exact claim to be supported or weakened first, then audit every choice against BOTH factual accuracy and claim relevance.',
        check: {
          prompt: 'Why might a choice stating completely accurate figures from a PSAT data table still be incorrect on a Quantitative Evidence item?',
          choices: [
            'It fails to address the prompt\'s specific claim.',
            'Data tables on digital exams omit comparable baseline figures across rows.',
            'Quantitative choices typically round each decimal to the nearest hundred.',
            'Qualitative quotations without numerical figures carry greater rhetorical weight.',
          ],
          answerIndex: 0,
          rationale: 'Command of Quantitative Evidence demands both factual accuracy against the table AND direct logical relevance to the specific argument or claim being completed.',
        },
      },
    ],
  },

  // ---- Domain 3: Standard English Conventions (2 sections) ----
  {
    unit: 3,
    summary: 'Achieve near-perfect speed and accuracy on Boundaries (clauses, punctuation) and Form, Structure, and Sense (verbs, pronouns, modifiers, possessives).',
    objective: 'Diagnose sentence boundaries and grammatical agreement rapidly in high-frequency PSAT/NMSQT conventions items.',
    sections: [
      {
        heading: 'Clause Boundaries, Semicolons, Colons, and Nonessential Elements',
        keyTerms: ['Complete Clause Test', 'Period vs. Semicolon', 'Colon Explanation', 'Nonessential Interrupter', 'No-Punctuation Flow'],
        content: 'Boundaries questions test whether you can identify independent versus dependent clauses instantly. Two independent clauses require a period, a semicolon, a comma plus FANBOYS, or a colon (when the second explains the first); never join them with a bare comma. When two choices offer a period and a semicolon in identical positions with identical capitalization/wording, both do the same job—look for a third option that connects a dependent clause properly! Never drop a lone comma between a subject and verb, between a preposition and object, or around an essential restrictive title/name ("physicist Chien-Shiung Wu discovered...").',
        examples: [
          'Essential name (zero commas): "Marine chemist Sylvia Earle led the deep-ocean team." (Title + name flows with zero commas.)',
          'Nonessential clause (paired commas): "The telescope, which took nine years to polish, launched in May."',
        ],
        nonExamples: [
          'Placing commas around an essential profession+name pairing ("Marine chemist, Sylvia Earle, led...").',
          'Using a semicolon before a participial phrase ("The train arrived early; surprising waiting commuters.").',
        ],
        misconception: 'Assuming every proper name needs commas around it fails whenever a short descriptive title precedes the name ("biologist Rachel Carson").',
        dataRows: [
          ['IC + IC', 'Period, semicolon, colon, or comma + FANBOYS', 'Never bare comma (comma splice)'],
          ['IC + DC / Participial', 'Comma (or none if restrictive), NEVER semicolon', 'Check whether second half has subject + finite verb'],
          ['Title + Name', 'Zero commas ("architect Maya Lin designed")', 'Use paired commas only when noun already uniquely fixed'],
        ],
        retrieval: [
          'Why does "astronomer Vera Rubin measured galaxy rotation" require zero commas around the name?',
          'Explain why a semicolon cannot precede a phrase beginning with "-ing" lacking its own subject and finite verb.',
        ],
        transfer: 'Read ONLY the words flanking the blank to check whether left and right sides are complete sentences before choosing punctuation.',
        check: {
          prompt: 'When a short occupational title immediately precedes a person\'s full name as the sentence subject, what punctuation belongs around it?',
          choices: [
            'Zero separating commas.',
            'A pair of em-dashes separating the title from the surname and verb.',
            'A single semicolon directly before the surname to mark a formal pause.',
            'Paired commas enclosing the surname while leaving the given name outside.',
          ],
          answerIndex: 0,
          rationale: 'A short occupational descriptor directly preceding a name ("geologist Marie Tharp") is restrictive and essential, requiring zero separating commas.',
        },
      },
      {
        heading: 'Verb Forms, Subject-Verb Agreement, Pronouns, and Modifiers',
        keyTerms: ['Finite Verb vs. Participle', 'Singular-Plural Odd-One-Out', 'Pronoun Number Match', 'Dangling Modifier Rule', 'Possessive vs. Plural'],
        content: 'Form, Structure, and Sense items offer huge time savings when you spot grammatical patterns immediately. On verb items, check two things in order: (1) Does the clause already have a finite main verb, or does the blank need a finite verb versus a participle (-ing/-ed)? (2) If finite, find the true head subject (stripping prepositional phrases) and verify number and tense! Often three verb choices are plural and ONE is singular (or vice versa)—confirm the subject matches that odd-one-out. On modifiers, verify the exact noun right after an opening comma performs the opening participial phrase.',
        examples: [
          'Finite verb needed: "The newly restored frescoes, painted in 1480, ___ vivid blues." -> finite plural "retain" (not participle "retaining").',
          'Possessive check: "the planets\' orbits" (plural planets owning plural orbits) vs. "the planet\'s orbit" (one planet).',
        ],
        nonExamples: [
          'Choosing an -ing participle ("retaining") when the main clause lacks any finite verb, leaving a sentence fragment.',
          'Matching singular "the museum" with plural pronoun "their" instead of singular "its".',
        ],
        misconception: 'Picking an -ing verb form because it sounds descriptive creates a sentence fragment whenever no other main verb exists in the clause.',
        dataRows: [
          ['Finite vs. Participle', 'Every independent clause needs >= 1 finite verb', 'Participles (-ing, to + verb) cannot serve as sole verb'],
          ['Subject-Verb strip', 'Ignore "of/with/among" phrases to find head noun', 'Match singular-to-singular, plural-to-plural'],
          ['Pronoun / Possessive', 'Singular collective ("team", "city") -> "its"', 'Check plural s\' vs. singular \'s by context clue'],
        ],
        retrieval: [
          'How can checking singular vs. plural verb endings across the four answer choices speed up PSAT Conventions questions?',
          'Explain why "Running along the ridge, the valley stretched below" contains a dangling modifier.',
        ],
        transfer: 'Verify whether the sentence already has a main verb BEFORE choosing between finite verbs and -ing/to-verb forms.',
        check: {
          prompt: 'If a single-clause sentence has a clear subject followed by a comma-enclosed modifier and a blank with no other predicate, what verb form must fill the blank?',
          choices: [
            'A finite main verb.',
            'A bare present participle ending in -ing without any helping verb.',
            'An infinitive phrase beginning with "to" that leaves the clause unfinished.',
            'A possessive noun replacing the predicate action with an ownership marker.',
          ],
          answerIndex: 0,
          rationale: 'Without a finite main verb agreeing with the subject, a standalone participle or infinitive creates a sentence fragment rather than a complete clause.',
        },
      },
    ],
  },

  // ---- Domain 4: Expression of Ideas (2 sections) ----
  {
    unit: 4,
    summary: 'Master concise logical transitions and Rhetorical Synthesis questions built from bulleted student research notes.',
    objective: 'Connect adjacent claims with exact transitional logic and select sentences fulfilling specific multi-constraint synthesis goals.',
    sections: [
      {
        heading: 'Logical Transitions in Concise Academic Prose',
        keyTerms: ['Continuers vs. Contradictors', 'Cause-Effect Bridge', 'Exemplification', 'Chronological Marker', 'Eliminating Twin Synonyms'],
        content: 'Digital PSAT/NMSQT Transition items test exact logical relationships between two short sentences. Sort transitions rapidly into four families: Continuation/Addition ("moreover", "furthermore", "similarly"), Contrast/Concession ("however", "nevertheless", "conversely", "still"), Cause/Effect ("therefore", "consequently", "accordingly"), and Example/Specification ("for instance", "specifically"). Remember the Golden Synonym Shortcut: if two options in the same question carry the exact same transitional function (e.g., "Moreover," and "Furthermore,"), neither can be uniquely correct, letting you eliminate both immediately!',
        examples: [
          'Specificity pivot: "Several amphibians absorb oxygen directly through moist skin. Specifically, lungless salamanders rely entirely on cutaneous respiration."',
          'Contrast pivot: "Conventional concrete releases substantial CO2 during kiln firing. Conversely, magnesium-based cements absorb CO2 as they cure."',
        ],
        nonExamples: [
          'Selecting "Accordingly," when the second sentence gives an exception to the first rather than a consequence.',
          'Reading only the second sentence without checking how it builds upon or opposes the first sentence.',
        ],
        misconception: 'Choosing "Indeed," or "In fact," randomly as generic smoothers fails when the two sentences stand in sharp contrast.',
        dataRows: [
          ['Continuation', 'Furthermore, moreover, additionally, similarly', 'Extends or parallels the preceding point'],
          ['Contrast', 'However, nevertheless, yet, conversely, still', 'Opposes, limits, or reverses the first claim'],
          ['Cause / Specification', 'Therefore, thus / For instance, specifically', 'Outcome of prior fact vs. concrete illustration'],
        ],
        retrieval: [
          'Why does spotting two functionally identical transitions (like "Therefore," and "Consequently,") immediately eliminate both?',
          'Distinguish when "Specifically," fits better than "Similarly," between two sentences.',
        ],
        transfer: 'Read Sentence 1 -> pause -> read Sentence 2 -> name the relationship ("but", "so", "example", "also") before uncovering options.',
        check: {
          prompt: 'When "Furthermore," and "Moreover," appear together among the four options on a PSAT transition item, what immediate deduction narrows the field?',
          choices: [
            'Cross out the twin synonyms.',
            'Pick "Furthermore," because it contains more letters than "Moreover," in print.',
            'Choose whichever additive transition sits earlier in alphabetical sequence.',
            'Expect the blank to take an additive word whenever two synonyms appear.',
          ],
          answerIndex: 0,
          rationale: 'Because a single-best-answer question cannot have two interchangeable correct synonyms, functionally identical transitions cancel each other out immediately.',
        },
      },
      {
        heading: 'Rhetorical Synthesis from Student Research Notes',
        keyTerms: ['Goal-First Reading', 'Multi-Constraint Audit', 'Emphasis vs. Comparison', 'Unfamiliar Audience Cue', 'Factual Note Fidelity'],
        content: 'Rhetorical Synthesis items present 4 to 6 bulleted research notes followed by a specific writing goal—such as "emphasize a similarity between two species", "introduce a physicist to an audience unfamiliar with her work", or "highlight the chronological gap between discovery and adoption". ALWAYS read the QUESTION GOAL FIRST before skimming the bullet notes! Often three choices are completely true to the notes yet fail the specific goal (for instance, stating a difference when asked for a similarity, or assuming familiarity when asked to introduce a person). Verify every requirement of the prompt goal as a checklist.',
        examples: [
          'Unfamiliar audience goal: Must explicitly state who the person is ("Kenyan environmentalist Wangari Maathai...") rather than merely naming "Maathai".',
          'Difference goal: Must include explicit contrast between BOTH subjects rather than describing only Subject A.',
        ],
        nonExamples: [
          'Reading all six bullet points twice slowly before noticing the goal simply asks to compare two dates.',
          'Picking a choice that accurately quotes three bullet notes while ignoring the stated prompt goal ("emphasize a contrast").',
        ],
        misconception: 'Treating Rhetorical Synthesis as a fact-checking quiz misses the point—almost every choice is factually true, so the exact prompt GOAL decides the winner.',
        dataRows: [
          ['Step 1: Read Goal', 'Underline exact action verb (compare/introduce/contrast)', 'Saves 15-20 seconds per synthesis question'],
          ['Step 2: Filter Options', 'Keep only choices hitting EVERY prompt requirement', 'Check both subjects on comparison goals'],
          ['Step 3: Verify Facts', 'Confirm winning option matches bullet numbers cleanly', 'Catch subtle date or attribution swaps'],
        ],
        retrieval: [
          'Why should you read the Rhetorical Synthesis question prompt BEFORE reading the bulleted research notes?',
          'What must an option include when the goal asks to introduce a scientist to an unfamiliar audience?',
        ],
        transfer: 'Turn the synthesis prompt into a 2-item checklist (e.g., "[1] names role + [2] contrasts costs") and eliminate any choice missing either box.',
        check: {
          prompt: 'What is the fastest opening move when tackling a PSAT Rhetorical Synthesis item with six bulleted student notes?',
          choices: [
            'Inspect the stated writing objective.',
            'Memorize every numerical date in the notes before viewing the prompt.',
            'Pick the longest option that copies all six bullets verbatim into one clause.',
            'Eliminate any option that paraphrases the student notes concisely.',
          ],
          answerIndex: 0,
          rationale: 'Reading the prompt writing goal first lets you filter options directly against the exact rhetorical task (contrast, introduce, emphasize) before checking note accuracy.',
        },
      },
    ],
  },

  // ---- Domain 5: Algebra (2 sections) ----
  {
    unit: 5,
    summary: 'Master linear functions, slope-intercept interpretation in context, systems of equations, no-solution/infinite-solution constants, and inequality models.',
    objective: 'Translate real-world rate problems into linear models and solve systems rapidly using elimination and algebraic invariants.',
    sections: [
      {
        heading: 'Linear Equations, Functions, and Real-World Rate Interpretation',
        keyTerms: ['Rate of Change (Slope)', 'Initial Value (y-Intercept)', 'Linear Function Evaluation', 'Literal Equation Rearrangement', 'Perpendicular Slope'],
        content: 'Algebra is the largest Math domain on the PSAT/NMSQT (roughly 35% of Math items). In real-world models C(t) = mt + b, the slope m ALWAYS represents the change in output per 1-unit increase in input (e.g., dollars per additional hour), and the y-intercept b represents the baseline starting value when input t = 0 (e.g., flat setup fee). Watch units closely when slope is given per 5 minutes or per 100 items. On literal-equation items ("express w in terms of P and L"), isolate the target symbol cleanly using inverse operations without plugging random decimals unless checking choices.',
        examples: [
          'Context model: Total rental fee F(h) = 18h + 45 means $45 flat base deposit plus $18 for each hour rented.',
          'Slope from table: Points (2, 11) and (6, 23) give m = (23 - 11)/(6 - 2) = 3 and b = 11 - 6 = 5 -> y = 3x + 5.',
        ],
        nonExamples: [
          'Interpreting y-intercept 45 as the hourly rate and 18 as the flat setup fee (swapped m and b).',
          'Computing slope as run / rise = (x2 - x1)/(y2 - y1) instead of rise / run.',
        ],
        misconception: 'Assuming the constant b in y = mx + b represents the total cost after 1 hour confuses t = 0 (initial baseline) with t = 1.',
        dataRows: [
          ['Slope m in context', 'Change in y per +1 unit of x', 'Check if prompt asks per 10 units instead of 1'],
          ['Intercept b in context', 'Starting value of y when x = 0', 'Verify whether x = 0 represents year 2020 or start'],
          ['Parallel vs. Perp', 'Parallel m1 = m2; Perp m1 * m2 = -1', 'Solve for y first from Ax + By = C'],
        ],
        retrieval: [
          'In tank volume V(t) = 600 - 15t (liters after t minutes), interpret both 600 and -15 in context.',
          'Rearrange P = 2L + 2W to express W explicitly in terms of P and L.',
        ],
        transfer: 'Label the units of BOTH slope ("y-units per x-unit") and intercept ("y-units at x = 0") before reading interpretation choices.',
        check: {
          prompt: 'In the linear battery model B(h) = 100 - 12h giving remaining percent charge after h hours of streaming, what real-world quantity does the constant 12 describe?',
          choices: [
            'Hourly depletion rate of power.',
            'Total hours the battery stays charged from full to completely empty.',
            'Initial percentage of battery power stored before streaming begins.',
            'Remaining percentage left on the screen after twelve hours of use.',
          ],
          answerIndex: 0,
          rationale: 'The coefficient of h (-12) represents the rate of change in battery percentage for each 1-hour increase in streaming time—a loss of 12 percentage points per hour.',
        },
      },
      {
        heading: 'Linear Systems and Two-Variable Inequality Constraints',
        keyTerms: ['Elimination Shortcut', 'No Solution (Parallel)', 'Infinitely Many Solutions', 'Constraint Inequality System', 'Linear Combination Target'],
        content: 'PSAT/NMSQT linear systems frequently reward algebraic shortcuts over brute-force solving. Before finding x and y individually, check if adding or subtracting the two equations yields the asked-for expression (like 5x + 5y or x - y) in one step! For parameter items: ax + by = c and dx + ey = f have INFINITELY MANY solutions when a/d = b/e = c/f (identical lines), ZERO solutions when a/d = b/e != c/f (parallel lines), and ONE solution when a/d != b/e. On word-problem inequality systems, keep quantity constraints (x + y >= 20) strictly separate from cost/budget constraints (4x + 7y <= 120).',
        examples: [
          'Infinite solutions: 3x + 6y = 12 and kx + 18y = 36 match when multiplied by 3 -> k = 9.',
          'Combination shortcut: 4x + y = 17 and x + 4y = 13 -> add directly: 5x + 5y = 30 -> x + y = 6.',
        ],
        nonExamples: [
          'Mixing item counts and dollar costs inside the same inequality (e.g., writing 4x + y <= 120).',
          'Solving for x alone when the question explicitly asks for the value of y or 2x + 1.',
        ],
        misconception: 'Assuming "no solution" means x = 0 confuses having zero valid intersection points with intersecting at the origin.',
        dataRows: [
          ['1 / 0 / Inf solutions', 'a/d != b/e (1); a/d = b/e != c/f (0); all equal (inf)', 'Compare x, y, and constant ratios directly'],
          ['Target combo shortcut', 'Add/subtract equations to build requested ax + by', 'Saves full substitution arithmetic'],
          ['Word inequalities', 'One inequality for counts, one for budget/capacity', 'Match "at least" (>=) and "at most" (<=)'],
        ],
        retrieval: [
          'Determine constants a and b so 2x + 5y = 9 and ax + 15y = b have infinitely many solutions.',
          'Translate "at most 40 hours total" and "at least $500 earned at $15/hr and $20/hr" into two inequalities.',
        ],
        transfer: 'Circle the exact target expression requested ("find y", "find x + y", "find k") at the end of the stem before solving.',
        check: {
          prompt: 'When does a pair of two-variable linear equations have infinitely many ordered-pair solutions?',
          choices: [
            'Both graphs coincide as one line.',
            'Their graphed lines cross orthogonally at the single coordinate origin.',
            'Their slopes match cleanly while their vertical intercepts differ by three.',
            'Every numerical coefficient in the first equation equals zero strictly.',
          ],
          answerIndex: 0,
          rationale: 'When one linear equation is a nonzero scalar multiple of the other, every point on the line satisfies both equations, producing infinitely many solutions.',
        },
      },
    ],
  },

  // ---- Domain 6: Advanced Math (2 sections) ----
  {
    unit: 6,
    summary: 'Master quadratics, factoring, equivalent rational/polynomial expressions, exponential growth/decay models, radicals, and nonlinear graph features.',
    objective: 'Extract vertex, intercept, and growth-factor parameters directly from algebraic forms and solve nonlinear equations cleanly.',
    sections: [
      {
        heading: 'Quadratics, Factoring, and Equivalent Polynomial/Rational Forms',
        keyTerms: ['Factored vs. Vertex Form', 'Difference of Squares', 'Discriminant b^2 - 4ac', 'Extraneous Radical Root', 'Polynomial Matching'],
        content: 'Each form of a quadratic reveals one key graph feature as a visible constant: standard form ax^2 + bx + c displays the y-intercept c; factored form a(x - r)(x - s) displays the x-intercepts r and s; vertex form a(x - h)^2 + k displays the exact minimum or maximum (h, k). Memorize difference of squares a^2 - b^2 = (a - b)(a + b) and perfect squares (a +/- b)^2 = a^2 +/- 2ab + b^2 for rapid simplification. Whenever squaring both sides to solve a radical equation (sqrt(x + 6) = x), ALWAYS plug candidate roots back into the original equation to reject extraneous negative-side solutions.',
        examples: [
          'Form matching: If a prompt asks for the form displaying minimum value as a constant, immediately pick vertex form y = a(x - h)^2 + k.',
          'Extraneous check: sqrt(x + 6) = x -> x^2 - x - 6 = 0 -> x = 3 or x = -2; plugging -2 gives +2 = -2 (FALSE), leaving only x = 3.',
        ],
        nonExamples: [
          'Accepting x = -2 from squaring sqrt(x + 6) = x without checking that principal square roots are always >= 0.',
          'Factoring x^2 + 16 as (x + 4)(x - 4) (sum of squares does not factor over real numbers).',
        ],
        misconception: 'Forgetting to test solutions back in the original radical or rational equation lets extraneous roots slip past.',
        dataRows: [
          ['Quadratic forms', 'Standard -> y-int; Factored -> zeros; Vertex -> min/max', 'Match prompt "appears as a constant" cue'],
          ['Special factoring', 'a^2 - b^2 = (a-b)(a+b); (a+b)^2 = a^2 + 2ab + b^2', 'Never drop the middle 2ab cross term'],
          ['Radical / Rational', 'Check denominator != 0 and sqrt(...) >= 0', 'Reject every extraneous root explicitly'],
        ],
        retrieval: [
          'Explain why vertex form y = 3(x - 2)^2 - 7 directly displays the parabola minimum without expanding.',
          'Check why x = -1 is extraneous in sqrt(x + 2) = x.',
        ],
        transfer: 'On "displays the minimum/maximum as a constant" questions, skip factoring and go straight to completed-square vertex form.',
        check: {
          prompt: 'Which quadratic form directly displays the exact coordinates of a parabola\'s minimum or maximum value as visible constants?',
          choices: [
            'Vertex form a(x - h)^2 + k.',
            'Standard expanded polynomial form ax^2 + bx + c without completing squares.',
            'Factored intercept form a(x - r)(x - s) highlighting horizontal roots.',
            'Reciprocal rational form placing the entire quadratic under one.',
          ],
          answerIndex: 0,
          rationale: 'Vertex form a(x - h)^2 + k directly reveals vertex (h, k)—where k is the exact minimum (if a > 0) or maximum (if a < 0)—as explicit constants.',
        },
      },
      {
        heading: 'Exponential Growth/Decay Models, Fractional Exponents, and Graph Shifts',
        keyTerms: ['Growth/Decay Factor b', 'Compound Period Exponent', 'Horizontal vs. Vertical Shift', 'Rational Exponents', 'Asymptote Behavior'],
        content: 'Exponential functions y = a(b)^((t)/k) dominate PSAT/NMSQT Advanced Math modeling. Here a is the initial quantity at t = 0, b = 1 + r (growth) or 1 - r (decay) is the multiplicative factor per period of length k! For example, P(t) = 500(1.06)^(t/4) starts at 500 and increases by 6% every 4 years (NOT every year), while M(t) = 80(0.85)^t loses 15% per period (because 1 - 0.85 = 0.15, NOT 85% loss!). Master fractional exponents x^(m/n) = (nth root of x)^m and remember y = a(b)^x + c has horizontal asymptote y = c.',
        examples: [
          'Decay percent trap: V(t) = 24,000(0.88)^t loses 12% per year (1 - 0.88 = 0.12), retaining 88% each year.',
          'Period conversion: Doubling every 6 hours writes cleanly as N(t) = N_0 (2)^(t/6).',
        ],
        nonExamples: [
          'Reading 0.88 as an "88 percent annual decrease" instead of a 12 percent decrease.',
          'Writing 2^(6t) instead of 2^(t/6) when a population doubles once every 6 hours.',
        ],
        misconception: 'Confusing the remaining retention factor (0.85) with the percentage decrease (15%) is the #1 PSAT exponential trap.',
        dataRows: [
          ['Decay factor b < 1', 'Percent decrease = (1 - b) x 100%', '0.82 means 18% decrease, NOT 82% decrease'],
          ['Period exponent t/k', 'Factor b applies once every k time units', 'Verify t = k gives exponent 1 -> a * b'],
          ['Linear vs. Exponential', 'Equal differences -> linear; equal ratios -> exp', 'Divide consecutive y-values to spot constant b'],
        ],
        retrieval: [
          'Interpret every number in A(t) = 320(0.75)^(t/5) where t is measured in days.',
          'Convert the fourth root of x^3 into rational exponent form.',
        ],
        transfer: 'Plug t = 0 and t = k into any exponential model choice to verify both initial value and one-period change instantly.',
        check: {
          prompt: 'A lab isotope model reads M(t) = 400(0.82)^t grams after t hours. What percentage of the mass decays each hour?',
          choices: [
            '18 percent decays each hour.',
            '82 percent decays each hour while 18 percent stays intact.',
            '400 percent decays during the opening sixty-minute observation window.',
            '0.82 percent decays linearly at a constant subtraction rate hourly.',
          ],
          answerIndex: 0,
          rationale: 'A retention factor of 0.82 means 82 percent remains each hour, so 1 - 0.82 = 0.18 (18 percent) decays per hour.',
        },
      },
    ],
  },

  // ---- Domain 7: Problem-Solving and Data Analysis (2 sections) ----
  {
    unit: 7,
    summary: 'Master proportional reasoning, compound unit conversions, center/spread comparisons, scatterplots, two-way tables, and statistical survey inference.',
    objective: 'Compute multi-step rates and percentages accurately and evaluate statistical design, margin of error, and data summaries.',
    sections: [
      {
        heading: 'Ratios, Rates, Multi-Step Unit Conversions, and Percent Modeling',
        keyTerms: ['Dimensional Analysis', 'Squared Unit Conversion', 'Original-Base Percent', 'Density Ratio', 'Proportional Scaling'],
        content: 'Problem-Solving items test careful tracking of units and percent bases. Use dimensional analysis to chain conversion fractions so unwanted units cancel diagonally—and NEVER forget that converting AREA (sq ft to sq yd) squares the linear factor (1 yd^2 = 9 ft^2) while converting VOLUME cubes it (1 m^3 = 1,000,000 cm^3). On reverse-percent problems ("after a 20% discount, the sale price is $96—find original price"), divide by the decimal multiplier ($96 / 0.80 = $120) instead of adding 20% of $96 ($115.20)!',
        examples: [
          'Reverse discount: Sale price $96 = 0.80 x Original -> Original = 96 / 0.80 = $120.',
          'Area unit trap: A 180 sq ft patio equals 180 / 3^2 = 180 / 9 = 20 sq yd (not 60 sq yd).',
        ],
        nonExamples: [
          'Dividing 180 sq ft by 3 instead of 9 when converting square feet to square yards.',
          'Adding 20% of the sale price ($96 x 1.20 = $115.20) to recover a pre-discount price.',
        ],
        misconception: 'Undoing a 20% discount by adding 20% back fails because 0.80 x 1.20 = 0.96 != 1.00—always divide by 0.80.',
        dataRows: [
          ['Reverse percent', 'Original = Final / (1 +/- p/100)', 'Never apply inverse percent to the new base'],
          ['Area / Volume units', 'Square linear factor for area; cube for volume', '1 yd^2 = 9 ft^2; 1 ft^3 = 1,728 in^3'],
          ['Density / Speed', 'D = m / V; Avg Speed = Total Dist / Total Time', 'Never average two speeds unweighted over equal distances'],
        ],
        retrieval: [
          'A store price after 8% sales tax is $54.00. Compute the pre-tax price cleanly.',
          'Explain why average round-trip speed driving 30 mph out and 60 mph back over the same route is 40 mph, not 45 mph.',
        ],
        transfer: 'Write explicit fraction bars with unit labels on every rate conversion and cancel units visibly before multiplying.',
        check: {
          prompt: 'After a 25 percent discount, a textbook costs $60. How do you compute the original pre-discount price accurately?',
          choices: [
            'Divide $60 by 0.75 to get $80.',
            'Multiply $60 by 1.25 to add twenty-five percent back onto the sale price.',
            'Add twenty-five dollars directly onto $60 to reach eighty-five dollars.',
            'Multiply $60 by 0.75 to scale the discounted price down to forty-five.',
          ],
          answerIndex: 0,
          rationale: 'A 25 percent discount leaves 75 percent (0.75) of the original price, so solving 0.75 P = 60 requires dividing $60 by 0.75 to recover $80.',
        },
      },
      {
        heading: 'Distributions, Scatterplots, Probability, and Survey Inference',
        keyTerms: ['Mean vs. Median Skew', 'Standard Deviation Spread', 'Line of Best Fit Residual', 'Two-Way Conditional Probability', 'Margin of Error & Random Sampling'],
        content: 'Data Analysis items emphasize interpreting distributions and statistical claims conceptually as well as numerically. Standard deviation measures typical distance of data points from the mean—datasets clustered tightly near their center have SMALLER standard deviation than datasets spread out toward the extremes, regardless of whether their means are higher or lower! On surveys, random sampling justifies generalizing to the sampled population (not beyond it), larger sample size shrinks margin of error, and plausible population values span [estimate - MOE, estimate + MOE]. On scatterplots, residual = actual y minus predicted line y-hat.',
        examples: [
          'Spread comparison: {40, 41, 41, 42} has far smaller SD than {1, 2, 9, 10} even though its mean (41) is much larger.',
          'Plausible range: 62% +/- 3% margin of error makes any true population value between 59% and 65% plausible.',
        ],
        nonExamples: [
          'Claiming a survey of 200 biology majors generalizes validly to all 15,000 students at the university.',
          'Saying a dataset with a larger mean automatically has a larger standard deviation.',
        ],
        misconception: 'Equating a higher average value with larger standard deviation ignores that spread depends solely on dispersion around the mean, not on how big the numbers are.',
        dataRows: [
          ['Standard deviation', 'Measures clustering vs. spread around the mean', 'Adding a constant shifts mean, leaves SD unchanged'],
          ['Survey scope', 'Random sample -> generalize ONLY to sampled frame', 'Larger random sample -> smaller margin of error'],
          ['Scatterplot model', 'Residual = Actual - Predicted; check x-units', 'Do not confuse slope with y-intercept'],
        ],
        retrieval: [
          'Explain why adding 100 to every observation in a dotplot leaves its standard deviation unchanged.',
          'If a poll estimates 54% with margin of error 4%, why is 57% plausible while 62% is not?',
        ],
        transfer: 'Compare data clustering visually around the center on dotplot/histogram SD questions—never calculate full variance manually unless asked.',
        check: {
          prompt: 'How does increasing a simple random survey\'s sample size from 400 adults to 1,600 adults affect its margin of error?',
          choices: [
            'It cuts the margin of error roughly in half.',
            'It doubles the margin of error because four times more responses add noise.',
            'It leaves the margin of error fixed unless population size also quadruples.',
            'It reduces the margin of error completely to zero across every demographic.',
          ],
          answerIndex: 0,
          rationale: 'Margin of error scales inversely with the square root of sample size (1 / sqrt(n)); quadrupling n from 400 to 1,600 doubles sqrt(n) and cuts margin of error roughly in half.',
        },
      },
    ],
  },

  // ---- Domain 8: Geometry and Trigonometry (2 sections) ----
  {
    unit: 8,
    summary: 'Master parallel-line angles, similar triangles, solid volume/surface area, right-triangle trigonometry, complementary co-functions, radians, and circle equations.',
    objective: 'Apply spatial invariants, trigonometric identities, and completing-the-square circle forms cleanly under PSAT/NMSQT timing.',
    sections: [
      {
        heading: 'Lines, Angles, Similar Triangles, Polygons, and Solid Area/Volume',
        keyTerms: ['Parallel Transversal Angles', 'AA Triangle Similarity', 'Exterior Angle Theorem', 'Prism/Cylinder/Cone Volume', 'Area vs. Volume Scaling'],
        content: 'Geometry items blend classical angle chasing with 3D mensuration. When parallel lines are cut by a transversal, every acute angle equals every other acute angle, every obtuse angle equals every other obtuse angle, and any acute + obtuse pair sums to 180 degrees. Two triangles sharing two equal angles are similar (AA), so corresponding sides share a constant ratio k, areas scale by k^2, and volumes of similar solids scale by k^3. Remember that a cone (1/3 pi r^2 h) holds exactly one-third the volume of a matching cylinder (pi r^2 h) with the same radius and height!',
        examples: [
          'Exterior angle: An exterior angle of a triangle equals the exact sum of the two remote interior angles.',
          'Cone vs. cylinder: A cone and cylinder with equal base radius and height have volume ratio 1 : 3.',
        ],
        nonExamples: [
          'Assuming corresponding angles of similar triangles are scaled by factor k (angles remain strictly EQUAL!).',
          'Forgetting the 1/3 factor in cone and pyramid volume formulas.',
        ],
        misconception: 'Scaling angles of a similar triangle by the side ratio k violates similarity—similar shapes preserve identical angles while scaling lengths by k.',
        dataRows: [
          ['Parallel lines', 'Alternate interior & corresponding equal; co-interior = 180', 'Label acute vs. obtuse angles right away'],
          ['Similar triangles', 'Sides ratio k; Perimeters k; Areas k^2; Angles EQUAL', 'Match vertices in exact corresponding angle order'],
          ['Solid volumes', 'Cylinder pi r^2 h; Cone (1/3) pi r^2 h; Sphere (4/3) pi r^3', 'Use radius r (half diameter), never raw diameter'],
        ],
        retrieval: [
          'If two similar cones have heights 4 cm and 12 cm, what is the ratio of their volumes?',
          'Explain why an exterior angle of a triangle always equals the sum of the two non-adjacent interior angles.',
        ],
        transfer: 'Whenever two triangles share parallel bases or vertical angles, check AA similarity first to set up one fast side-proportion equation.',
        check: {
          prompt: 'When two triangles are geometrically similar with corresponding side lengths in the ratio 2 : 5, how do their corresponding interior angles compare?',
          choices: [
            'They remain strictly equal.',
            'They scale proportionally in the exact same 2 : 5 ratio as the sides.',
            'They scale quadratically in the 4 : 25 ratio matching triangle areas.',
            'They sum to 450 degrees inside the larger triangle instead of 180.',
          ],
          answerIndex: 0,
          rationale: 'Similarity enlarges or shrinks side lengths proportionally while preserving identical interior angle measures (always summing to 180 degrees).',
        },
      },
      {
        heading: 'Right-Triangle Trigonometry, Co-Functions, Radians, and Circle Equations',
        keyTerms: ['Complementary Co-Function sin(x) = cos(90-x)', 'SOH-CAH-TOA Invariance', 'Completing the Square for Circles', 'Central vs. Inscribed Angle', 'Arc-Fraction Radians'],
        content: 'Two signature Digital PSAT/NMSQT favorites appear repeatedly in Geometry & Trigonometry: (1) Complementary co-function identity—for any two acute complementary angles A + B = 90 degrees, sin(A) = cos(B) and cos(A) = sin(B) automatically! And because trigonometric ratios depend ONLY on angle measure, similar right triangles share IDENTICAL sine, cosine, and tangent values! (2) Circle equations in general form x^2 + Dx + y^2 + Ey = F—complete the square on both x and y by adding (D/2)^2 and (E/2)^2 to both sides to recover center (-D/2, -E/2) and radius r = sqrt(RHS). Also remember an inscribed angle measures exactly HALF its intercepted arc (and half the central angle).',
        examples: [
          'Co-function shortcut: In right triangle ABC (right angle at C), if sin(A) = 7/25, then cos(B) = 7/25 instantly with zero computation!',
          'Complete square: x^2 - 6x + y^2 + 8y = 11 -> (x - 3)^2 + (y + 4)^2 = 11 + 9 + 16 = 36 -> center (3, -4), r = 6.',
        ],
        nonExamples: [
          'Halving radius when completing the square without adding (D/2)^2 + (E/2)^2 to the right-hand side.',
          'Doubling sin(A) when every side of a right triangle is doubled (ratios cancel the scale factor!).',
        ],
        misconception: 'Thinking larger similar right triangles have larger sine or cosine values forgets that opposite / hypotenuse cancels any common scale factor.',
        dataRows: [
          ['Co-function rule', 'If A + B = 90 deg, sin(A) = cos(B) and cos(A) = sin(B)', 'Zero Pythagorean work needed when switching acute corners'],
          ['Circle complete square', 'Add (D/2)^2 + (E/2)^2 to BOTH sides -> r = sqrt(RHS)', 'Check signs carefully: (x + 4)^2 -> k = -4'],
          ['Angles & Arcs', 'Central = arc; Inscribed = (1/2) arc; pi rad = 180 deg', 'Arc length = r * theta (in radians)'],
        ],
        retrieval: [
          'In a right triangle with acute angles A and B, explain geometrically why sin(A) must always equal cos(B).',
          'Complete the square on x^2 + 4x + y^2 - 10y = 7 to find the circle center and radius.',
        ],
        transfer: 'On any right-triangle item naming both acute angles A and B, check immediately whether sin(A) = cos(B) solves it in two seconds.',
        check: {
          prompt: 'In right triangle XYZ with a ninety-degree angle at Z, if sin(X) = 5/13, what is the exact value of cos(Y)?',
          choices: [
            '5/13 identically.',
            '12/13 found by taking the adjacent leg over the hypotenuse.',
            '13/5 found by inverting the given trigonometric ratio completely.',
            '5/12 found by dividing the shorter leg directly by the longer leg.',
          ],
          answerIndex: 0,
          rationale: 'Because acute angles X and Y are complementary (X + Y = 90 deg), the side opposite X is the exact side adjacent to Y, making cos(Y) = sin(X) = 5/13 immediately.',
        },
      },
    ],
  },
];

function buildPsatDiagrams(chapters) {
  const specs = [
    { unit: 1, id: 'psat-diag-d1-craft', title: 'Domain 1 Workflow: Context Precision & Cross-Text Links', caption: 'Guides rapid clue classification for vocabulary blanks and two-text synthesis.', nodes: [{ id: 'n1', label: '1. Clue Type', detail: 'Spot restatement (colon) vs. contrast (although) cues.' }, { id: 'n2', label: '2. Plain Predict', detail: 'Supply your own word before reading choices.' }, { id: 'n3', label: '3. Function Verb', detail: 'Match rhetorical job (qualify, illustrate, rebut).' }, { id: 'n4', label: '4. Cross-Text Map', detail: 'Summarize Text 1 and Text 2 claims in 6 words each.' }] },
    { unit: 2, id: 'psat-diag-d2-info', title: 'Domain 2 Workflow: Premise Inferences & Two-Gate Evidence', caption: 'Enforces premise-anchored conclusions and dual accuracy/relevance table checks.', nodes: [{ id: 'n1', label: '1. Chain Premises', detail: 'Link explicit text clauses into forced conclusion.' }, { id: 'n2', label: '2. Scope Audit', detail: 'Eliminate extreme absolutes and reversed comparisons.' }, { id: 'n3', label: '3. Gate 1: True Data', detail: 'Reject any choice whose numbers contradict the table.' }, { id: 'n4', label: '4. Gate 2: Supports Claim', detail: 'Keep only true numbers that prove the prompt claim.' }] },
    { unit: 3, id: 'psat-diag-d3-conv', title: 'Domain 3 Workflow: Clause Boundaries & Form-Sense Checks', caption: 'Separates punctuation boundary decisions from verb, pronoun, and modifier agreement.', nodes: [{ id: 'n1', label: '1. Left/Right Clause', detail: 'Test whether each side stands alone as an IC.' }, { id: 'n2', label: '2. Boundary Mark', detail: 'Use period/semicolon for IC+IC, comma for IC+DC.' }, { id: 'n3', label: '3. Finite Verb Check', detail: 'Confirm clause has a finite verb matching head subject.' }, { id: 'n4', label: '4. Modifier & Possessive', detail: 'Anchor post-comma actor and check plural s\' vs. \'s.' }] },
    { unit: 4, id: 'psat-diag-d4-expr', title: 'Domain 4 Workflow: Transitions & Goal-First Rhetorical Synthesis', caption: 'Applies twin-synonym elimination on transitions and goal-first filtering on research notes.', nodes: [{ id: 'n1', label: '1. Read Goal First', detail: 'Underline exact synthesis task before reading bullets.' }, { id: 'n2', label: '2. Transition Family', detail: 'Classify addition, contrast, cause, or specification.' }, { id: 'n3', label: '3. Cut Twin Synonyms', detail: 'Eliminate interchangeable pairs like Moreover/Furthermore.' }, { id: 'n4', label: '4. Verify Note Facts', detail: 'Check every date, name, and comparison in winner.' }] },
    { unit: 5, id: 'psat-diag-d5-alg', title: 'Domain 5 Workflow: Linear Models, Systems & Inequalities', caption: 'Connects contextual slope/intercept rules to elimination shortcuts and solution-count ratios.', nodes: [{ id: 'n1', label: '1. Unit-Label m & b', detail: 'Slope = y per +1 x; intercept = starting value at x = 0.' }, { id: 'n2', label: '2. Combo Shortcut', detail: 'Add or subtract equations directly for target ax + by.' }, { id: 'n3', label: '3. Ratio Check', detail: 'Compare a/d, b/e, c/f for 1, 0, or infinite solutions.' }, { id: 'n4', label: '4. Separate Constraints', detail: 'Keep count inequalities distinct from cost inequalities.' }] },
    { unit: 6, id: 'psat-diag-d6-adv', title: 'Domain 6 Workflow: Quadratic Forms & Exponential Models', caption: 'Matches quadratic form to requested feature and prevents decay-factor misreads.', nodes: [{ id: 'n1', label: '1. Pick Target Form', detail: 'Vertex -> min/max; factored -> zeros; standard -> y-int.' }, { id: 'n2', label: '2. Discriminant & Check', detail: 'Use b^2 - 4ac for roots; reject extraneous radical roots.' }, { id: 'n3', label: '3. Decay Rate 1 - b', detail: '0.85 retention means 15% decrease, never 85% loss.' }, { id: 'n4', label: '4. Period Exponent t/k', detail: 'Test t = 0 and t = k to verify growth period.' }] },
    { unit: 7, id: 'psat-diag-d7-data', title: 'Domain 7 Workflow: Multipliers, Spread & Survey Inference', caption: 'Links dimensional analysis and reverse percents to spread comparisons and MOE.', nodes: [{ id: 'n1', label: '1. Cancel Units', detail: 'Square linear factor for area; cube for 3D volume.' }, { id: 'n2', label: '2. Reverse Percent', detail: 'Divide final price by (1 +/- p) to recover original.' }, { id: 'n3', label: '3. Spread vs. Mean', detail: 'SD measures clustering around center, not mean height.' }, { id: 'n4', label: '4. Survey Scope & MOE', detail: 'Random sample -> sampled group only; 4x n halves MOE.' }] },
    { unit: 8, id: 'psat-diag-d8-geo', title: 'Domain 8 Workflow: Similarity, Co-Functions & Circles', caption: 'Unifies AA similarity scaling, sin(A) = cos(B) shortcuts, and circle completing-the-square.', nodes: [{ id: 'n1', label: '1. Angle & AA Match', detail: 'Similar triangles preserve angles; scale sides k, area k^2.' }, { id: 'n2', label: '2. 3D Volume Ratio', detail: 'Cone = (1/3) cylinder; similar solids scale by k^3.' }, { id: 'n3', label: '3. Co-Function Shortcut', detail: 'Complementary A + B = 90 deg gives sin(A) = cos(B).' }, { id: 'n4', label: '4. Complete Circle Square', detail: 'Add (D/2)^2 + (E/2)^2 to both sides; r = sqrt(RHS).' }] },
  ];

  const diagrams = [];
  const diagramPlacements = [];
  for (const s of specs) {
    const idx = s.unit - 1;
    const ch = chapters[idx];
    const sec = ch.sections[0];
    const edges = [
      { from: 'n1', to: 'n2', label: 'next step' },
      { from: 'n2', to: 'n3', label: 'verify rule' },
      { from: 'n3', to: 'n4', label: 'lock final answer' },
    ];
    diagrams.push({
      id: s.id,
      domainId: PSAT_UNITS[idx].id,
      chapterId: ch.id,
      sectionId: sec.id,
      type: 'concept-flow',
      title: s.title,
      caption: s.caption,
      altText: `Four-node PSAT/NMSQT workflow diagram for ${PSAT_UNITS[idx].label}: ${s.nodes.map((n) => n.label).join(', ')}.`,
      textAlternative: `${s.title}: ${s.nodes.map((n) => `${n.label} — ${n.detail}`).join(' ')}`,
      nodes: s.nodes,
      edges,
      essentialForComprehension: false,
      references: unitReferences(s.unit),
    });
    diagramPlacements.push({
      id: `${s.id}-placement`,
      diagramId: s.id,
      chapterId: ch.id,
      sectionId: sec.id,
      position: 'after-content',
    });
  }
  return { diagrams, diagramPlacements };
}

module.exports = { PSAT_CHAPTER_SPECS, buildPsatDiagrams };
