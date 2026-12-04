'use strict';

// Study layers for clep-foundations-foundation-pilot:
// 4 quickReference, 30 glossary, 6 misconceptionRemediationPlaybooks,
// 4 unique unscored CLEP workshops, 20 source-reviewed flashcards, 4 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, and 3 timed 75-item practiceForms.

const { CLEP_UNITS, TOPIC_SPECS, unitReferences } = require('./clep_foundations_blueprint.cjs');

function buildClepStudyLayers(chapters, items) {
  const quickReference = [
    {
      id: 'clep-qr-01',
      domainId: CLEP_UNITS[0].id,
      chapterId: chapters[0].id,
      title: 'College Composition: Conventions & Editing Rapid Sheet',
      summary: 'High-yield clause boundary, agreement, modifier, parallelism, and academic usage anchors.',
      entries: [
        'Comma splice repair: period, semicolon, comma + FANBOYS, or subordination (never bare comma + "however").',
        'Agreement: strip prepositional phrases; each/every/neither/everyone take singular verbs; "neither A nor B" agrees with B.',
        'Dangling modifiers: the person/thing performing an opening -ing phrase must appear immediately after the comma.',
        'Parallelism & Usage: match forms across lists/correlatives; fewer (count) vs. less (mass); disinterested (impartial) vs. uninterested (bored).',
      ],
    },
    {
      id: 'clep-qr-02',
      domainId: CLEP_UNITS[1].id,
      chapterId: chapters[1].id,
      title: 'College Composition: Rhetoric, Synthesis & MLA/APA Guide',
      summary: 'Argument appeals, fallacy checks, source synthesis framing, and exact MLA vs. APA citation formats.',
      entries: [
        'Rhetorical appeals: Logos (data/logic), Ethos (credibility & fair concession), Pathos (values/audience stakes).',
        'Source synthesis: put 2+ sources in conversation around YOUR claim; paraphrases STILL require in-text citations.',
        'MLA 9th Ed.: (Author Page) — no comma, no "p.", period after parenthesis; bibliography titled "Works Cited."',
        'APA 7th Ed.: (Author, Year) or (Author, Year, p. #) for direct quotes; bibliography titled "References."',
      ],
    },
    {
      id: 'clep-qr-03',
      domainId: CLEP_UNITS[2].id,
      chapterId: chapters[2].id,
      title: 'College Mathematics: Sets, Logic, Counting & Probability Sheet',
      summary: 'Exact formulas for set cardinality, logic equivalences, nPr/nCr, binomial probability, and normal z-scores.',
      entries: [
        'Sets: |A U B| = |A| + |B| - |A ∩ B|; total subsets = 2^n; proper subsets = 2^n - 1.',
        'Logic: (p -> q) <=> (~q -> ~p) contrapositive; ~(p -> q) <=> p ^ ~q; De Morgan flips ^ and v.',
        'Counting: order matters -> nPr = n!/(n-r)!; order irrelevant -> nCr = n!/(r!(n-r)!); complement P(>=1) = 1 - P(0).',
        'Stats: z = (x - mu)/sigma; Normal Empirical Rule = 68% (+/-1 SD), 95% (+/-2 SD), 99.7% (+/-3 SD).',
      ],
    },
    {
      id: 'clep-qr-04',
      domainId: CLEP_UNITS[3].id,
      chapterId: chapters[3].id,
      title: 'College Mathematics: Algebra, Functions & Financial Math Sheet',
      summary: 'Core equations for quadratics, inverses, logarithms, compound/continuous interest, APY, and annuities.',
      entries: [
        'Quadratics: D = b^2 - 4ac (>0 two real, =0 one repeated, <0 two complex conjugates); f(x-h)+k shifts right h, up k.',
        'Logs: log_b(x) = y <=> b^y = x (x > 0); log(ab) = log a + log b; log(a^k) = k log a.',
        'Compound & Continuous: A = P(1 + r/n)^(nt); continuous A = Pe^(rt); Effective APY = (1 + r/n)^n - 1.',
        'Loans & PV: PV = FV/(1 + r/n)^(nt); Loan PMT = Pi/(1 - (1+i)^(-N)); Total Interest = PMT*N - P.',
      ],
    },
  ];

  const glossaryRaw = [
    ['Comma Splice', 'Punctuation error that joins two independent clauses with a comma alone and no coordinating conjunction.', 0],
    ['Conjunctive Adverb', 'Transitional adverb (however, therefore, nevertheless) requiring a semicolon or period before it between two clauses.', 0],
    ['Dangling Modifier', 'Introductory descriptive phrase whose implied actor is missing from the start of the main clause.', 0],
    ['Parallelism', 'Matching grammatical structures across items in a series, comparison, or correlative conjunction pair.', 0],
    ['Subordination', 'Placing a secondary idea in a dependent clause (although, because, while) to emphasize the main independent clause.', 0],
    ['Nominalization', 'Turning a strong action verb into a bulky noun phrase ("conducted an analysis of" instead of "analyzed").', 0],
    ['Restrictive Clause', 'Essential modifier that defines a noun specifically and is never set off by surrounding commas.', 0],
    ['Disinterested', 'Impartial, neutral, and free from personal bias (distinct from "uninterested," meaning bored).', 0],
    ['Ethos', 'Rhetorical appeal to speaker credibility, expertise, fair-mindedness, and trustworthy evidence.', 1],
    ['Logos', 'Rhetorical appeal grounded in logical structure, empirical data, and verifiable reasoning.', 1],
    ['Straw Man Fallacy', 'Distorting or exaggerating an opponent\'s position to make it artificially easier to attack.', 1],
    ['Post Hoc Fallacy', 'Assuming that because Event B followed Event A in time, Event A must have caused Event B.', 1],
    ['False Dichotomy', 'Presenting only two extreme alternatives when viable middle-ground options exist.', 1],
    ['Patchwriting', 'Plagiarism caused by copying a source\'s sentence structure while swapping only isolated synonyms.', 1],
    ['Signal Phrase', 'Introductory attribution ("According to Patel...") that frames a quotation or paraphrase smoothly.', 1],
    ['Works Cited', 'Alphabetical MLA bibliography listing every source referenced in an essay\'s parenthetical citations.', 1],
    ['Inclusion-Exclusion', 'Counting formula |A U B| = |A| + |B| - |A ∩ B| that prevents double-counting overlapping set elements.', 2],
    ['Power Set', 'Set of all 2^n possible subsets of an n-element set, including the empty set and the set itself.', 2],
    ['Contrapositive', 'Conditional ~q -> ~p formed by negating and swapping p -> q; always logically equivalent to p -> q.', 2],
    ['De Morgan\'s Laws', 'Equivalences ~(p ^ q) <=> ~p v ~q and ~(p v q) <=> ~p ^ ~q for negating compound statements or sets.', 2],
    ['Permutation (nPr)', 'Ordered arrangement of r distinct items chosen from n items without replacement, equal to n! / (n - r)! in combinatorics.', 2],
    ['Combination (nCr)', 'Unordered selection of r items from n items without replacement, equal to n! / (r!(n - r)!) in combinatorics.', 2],
    ['Expected Value', 'Probability-weighted long-run average outcome of a random variable: E(X) = sum of x_i P(x_i).', 2],
    ['Z-Score', 'Standardized distance (x - mu) / sigma measuring how many standard deviations a value sits from the mean.', 2],
    ['Discriminant', 'Expression b^2 - 4ac inside the quadratic formula that determines whether roots are real, repeated, or complex.', 3],
    ['Inverse Function', 'Function f^-1 that reverses f\'s input-output mapping, symmetric to f across the line y = x.', 3],
    ['Horizontal Asymptote', 'Horizontal line y = L approached by a rational or exponential function as x approaches +infinity or -infinity.', 3],
    ['Compound Interest', 'Interest calculated on both original principal and accumulated prior interest: A = P(1 + r/n)^(nt).', 3],
    ['Effective Annual Yield (APY)', 'True annualized return (1 + r/n)^n - 1 accounting for intra-year compounding frequency.', 3],
    ['Amortization', 'Retiring a fixed-rate loan through equal periodic payments covering declining interest and rising principal.', 3],
  ];

  const glossary = glossaryRaw.map(([term, definition, uIdx], idx) => ({
    id: `clep-gloss-${String(idx + 1).padStart(2, '0')}`,
    term,
    definition,
    domainId: CLEP_UNITS[uIdx].id,
    chapterId: chapters[uIdx].id,
  }));

  const misconceptionRemediationPlaybooks = [
    {
      id: 'clep-play-01',
      domainId: CLEP_UNITS[0].id,
      chapterId: chapters[0].id,
      title: 'Eliminating Conjunctive-Adverb Comma Splices',
      misconception: 'Using ", however," or ", therefore," to link two full independent clauses as if they were FANBOYS conjunctions.',
      diagnosticSignal: 'Wrong answers on Topic 1.2 punctuation items selecting a bare comma before transitional adverbs.',
      remediationSteps: [
        'Test both sides of the transitional word independently to confirm whether each side is a complete sentence.',
        'Insert a semicolon before "however/therefore/moreover" and a comma directly after it when both sides are independent clauses.',
        'Verify that commas on both sides (", however,") appear only when the word interrupts a single clause mid-sentence.',
      ],
    },
    {
      id: 'clep-play-02',
      domainId: CLEP_UNITS[0].id,
      chapterId: chapters[0].id,
      title: 'Anchoring Modifiers & Prepositional Agreement Traps',
      misconception: 'Matching verb number to the nearest noun inside a prepositional phrase or pairing an opening participle with an inanimate noun.',
      diagnosticSignal: 'Errors on Topics 1.1 and 1.3 involving "each of the..." subjects and introductory "-ing" modifiers.',
      remediationSteps: [
        'Bracket and mentally ignore every prepositional phrase between subject and verb before selecting singular or plural.',
        'Ask "Who performs the action in the opening phrase?" and place that exact actor immediately after the comma.',
        'Verify pronoun case in compound objects ("between you and me") by testing the pronoun alone.',
      ],
    },
    {
      id: 'clep-play-03',
      domainId: CLEP_UNITS[1].id,
      chapterId: chapters[1].id,
      title: 'Separating MLA Author-Page from APA Author-Year Citations',
      misconception: 'Mixing commas, years, and "p." abbreviations across MLA and APA citations or omitting citations for paraphrases.',
      diagnosticSignal: 'Missed items on Topics 2.4 and 2.5 involving parenthetical syntax, bibliography labels, or paraphrased facts.',
      remediationSteps: [
        'Memorize the clean contrast: MLA = (Author Page) + Works Cited; APA = (Author, Year) or (Author, Year, p. #) + References.',
        'Confirm that every borrowed statistic, claim, or paraphrased study carries an in-text citation even with zero direct quotes.',
        'Place the sentence-ending period outside the closing parenthesis on standard short quotations.',
      ],
    },
    {
      id: 'clep-play-04',
      domainId: CLEP_UNITS[2].id,
      chapterId: chapters[2].id,
      title: 'Preventing Converse/Inverse Logic & Double-Counting Errors',
      misconception: 'Treating the converse (q -> p) as equivalent to p -> q, or summing set sizes without subtracting intersection overlap.',
      diagnosticSignal: 'Errors on Topics 3.1 and 3.2 involving Venn totals, contrapositives, and quantifier negation.',
      remediationSteps: [
        'Verify conditional equivalence by negating AND reversing both clauses to form the contrapositive (~q -> ~p).',
        'Negate "All A are B" with the single counterexample "Some A are not B," never "No A are B."',
        'Fill Venn diagrams from the innermost intersection outward and apply |A U B| = |A| + |B| - |A ∩ B|.',
      ],
    },
    {
      id: 'clep-play-05',
      domainId: CLEP_UNITS[2].id,
      chapterId: chapters[2].id,
      title: 'Distinguishing Permutations, Combinations & Mutually Exclusive Events',
      misconception: 'Using nPr for unordered committees or confusing mutually exclusive events with independent events.',
      diagnosticSignal: 'Errors on Topics 3.3 and 3.4 overcounting groups by r! or multiplying dependent probabilities.',
      remediationSteps: [
        'Swap two selected items mentally: if the swap creates a distinct arrangement (rank/title/PIN), use nPr; if identical, use nCr.',
        'For "at least one" probability prompts, switch immediately to 1 - P(none).',
        'Test independence strictly via P(A ∩ B) = P(A) x P(B), never by checking whether events are disjoint.',
      ],
    },
    {
      id: 'clep-play-06',
      domainId: CLEP_UNITS[3].id,
      chapterId: chapters[3].id,
      title: 'Mastering Compound Interest, APY & Log/Function Traps',
      misconception: 'Distributing log across addition, shifting f(x - h) leftward, or omitting "- 1" and "- P" in APY and interest-earned prompts.',
      diagnosticSignal: 'Calculation misses on Topics 4.2, 4.3, 4.4, and 4.5 involving exponents, shifts, and financial balances.',
      remediationSteps: [
        'Write down r (decimal), n (periods/year), and t (years) explicitly before evaluating A = P(1 + r/n)^(nt) or Pe^(rt).',
        'Re-read the final question stem: if it asks for interest earned, compute A - P; if APY, compute (1 + r/n)^n - 1.',
        'Check horizontal shifts by asking what x-value makes the parentheses zero: (x - 4) zeros at x = +4 (shift right).',
      ],
    },
  ];

  // 4 Unique Unscored CLEP Workshops (exact titles from #396)
  const constructedResponseWorkshops = [
    {
      id: 'clep-ws-01',
      domainId: CLEP_UNITS[0].id,
      chapterId: chapters[0].id,
      title: 'CLEP Essay 1: Timed Argumentative Thesis & Evidence Outline',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 30,
      prompt: 'Draft a 30-minute argumentative essay plan responding to a contemporary higher-education policy question: "Should public universities require every undergraduate—regardless of major—to complete a quantitative literacy and civic writing core?" Build a qualified thesis, two concrete evidence paragraphs, one counterargument-and-rebuttal block, and an editing checklist targeting sentence craft.',
      taskParts: [
        'Formulate a specific, qualified thesis statement that avoids sweeping absolutes and stakes out a clear evaluative stance.',
        'Outline two distinct supporting body paragraphs with concrete civic, workforce, or academic evidence and explicit commentary.',
        'Draft a fair counterargument representing the strongest case for major-only specialization, followed by a warranted rebuttal.',
        'Run a 4-minute final editing pass checking clause boundaries, subject-verb agreement, dangling modifiers, and active voice.',
      ],
      planningFrame: [
        'Opening (4 min): contextual hook -> narrow policy stakes -> arguable, scoped thesis.',
        'Body 1 & 2 (14 min): topic claim -> specific real-world example -> warrant connecting back to thesis.',
        'Counterargument & Rebuttal (6 min): fair concession ("Proponents of early specialization reasonably note...") -> pivot -> rebuttal.',
        'Conclusion & Polish (6 min): synthesize broader implications; scan for comma splices, agreement errors, and wordy fillers.',
      ],
      successCriteria: [
        'Thesis advances a debatable claim with clear qualifying scope rather than summarizing the prompt.',
        'Every body paragraph opens with an analytical topic sentence and uses logical transitions (consequently, nevertheless).',
        'Counterargument treats opposing reasoning fairly (no straw man) before explaining why the thesis still holds.',
        'Prose maintains consistent academic register with varied sentence structures and clean punctuation.',
      ],
      sampleOutline: [
        'Thesis: Public universities should retain a compact two-course quantitative and civic writing core because modern professions demand cross-disciplinary data judgment and persuasive clarity that narrow technical tracks rarely teach alone.',
        'Body 1 (Quantitative Transfer): Cite how healthcare, journalism, and public policy graduates regularly interpret statistical risk and budget tradeoffs.',
        'Body 2 (Civic & Workplace Communication): Contrast technical mastery with the ability to write clear executive memos and evaluate competing evidence.',
        'Counterargument/Rebuttal: Concede credit-hour cost and graduation-time concerns; rebut by proposing competency exemptions (such as CLEP credit) and modular 6-credit core design.',
      ],
      commonPitfalls: [
        'Spending 12 minutes perfecting the first paragraph and leaving the counterargument unfinished.',
        'Relying on vague generalizations ("everyone needs math") instead of concrete workplace or civic scenarios.',
        'Dismissing opposing views with a straw man instead of conceding legitimate tuition and scheduling tradeoffs.',
      ],
    },
    {
      id: 'clep-ws-02',
      domainId: CLEP_UNITS[1].id,
      chapterId: chapters[1].id,
      title: 'CLEP Essay 2: Source Synthesis & Citation Integration Lab',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 40,
      prompt: 'Practice the CLEP College Composition 40-minute synthesis task using two contrasting short policy excerpts: Source A (Dr. Elena Ortiz, 2023, arguing remote hybrid internships expand rural student access) and Source B (Prof. Marcus Bell, 2024, warning fully remote placements weaken informal mentorship and workplace networking). Construct a synthesis outline integrating both sources with proper signal phrases, paraphrase attribution, and parallel MLA and APA citations.',
      taskParts: [
        'Write a synthesis thesis that negotiates the tension between Ortiz (2023) and Bell (2024) rather than merely summarizing each author separately.',
        'Draft one integrated body paragraph that places both authors in direct conversation using accurate signal phrases and analytical commentary.',
        'Convert one verbatim claim from Ortiz into a genuine zero-patchwriting paraphrase paired with both an MLA 9th-edition and an APA 7th-edition in-text citation.',
        'Format corresponding Works Cited (MLA) and References (APA) sample entries cleanly.',
      ],
      planningFrame: [
        'Read & Map Sources (6 min): tag each author\'s core claim, key data point, and unstated limitation.',
        'Synthesis Thesis (4 min): stake out a nuanced claim (e.g., structured hybrid mentoring solves access without sacrificing coaching).',
        'Dialogue Paragraphs (22 min): organize by thematic issue (access vs. mentorship), citing BOTH sources inside paragraphs.',
        'Citation Audit (8 min): check signal phrases, quotation accuracy, period placement after parentheses, and MLA/APA consistency.',
      ],
      successCriteria: [
        'Organizes paragraphs around ideas/criteria rather than writing "Paragraph 1 = Source A, Paragraph 2 = Source B."',
        'Every quote and paraphrase is framed with a signal phrase, accurate parenthetical citation, and original analysis.',
        'Demonstrates clean separation between MLA (Ortiz 14) and APA (Ortiz, 2023, p. 14) without hybrid formatting errors.',
        'Paraphrased prose alters both sentence syntax and vocabulary completely to avoid patchwriting.',
      ],
      sampleOutline: [
        'Synthesis Thesis: Rather than choosing between rural access and workplace coaching, universities should pair remote project work with structured biweekly mentoring checkpoints to capture Ortiz\'s equity gains while addressing Bell\'s mentorship warning.',
        'Dialogue Paragraph: Introduce Ortiz\'s finding that remote placements cut relocation barriers by 45% (Ortiz, 2023), then pivot via "However" to Bell\'s observation that unguided remote interns receive fewer informal feedback loops (Bell, 2024).',
        'Citation Contrast Check: MLA in-text = (Ortiz 14) with Works Cited; APA in-text = (Ortiz, 2023, p. 14) with References.',
        'Plagiarism Gate: Verify zero copied 4-word strings appear outside quotation marks.',
      ],
      commonPitfalls: [
        'Summarizing Source A in full and Source B in full without ever making the two authors interact.',
        'Dropping standalone quotes with no signal phrase or follow-up explanation of how the quote advances the thesis.',
        'Mixing MLA and APA punctuation inside the same essay (e.g., adding commas or "p." to MLA cites).',
      ],
    },
    {
      id: 'clep-ws-03',
      domainId: CLEP_UNITS[2].id,
      chapterId: chapters[2].id,
      title: 'Symbolic Logic, Sets & Counting Proof Worksheet',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 35,
      prompt: 'Work through a structured four-part CLEP College Mathematics finite-math drill covering: (1) a three-club campus Venn diagram requiring inclusion-exclusion, (2) a 4-row truth-table verification proving De Morgan\'s law ~(p v q) <=> ~p ^ ~q and contrapositive equivalence, (3) an ordered vs. unordered student-council selection comparing nPr and nCr, and (4) a binomial plus normal z-score probability verification.',
      taskParts: [
        'Populate all eight disjoint regions of a 3-set Venn diagram (Math, Debate, Robotics) from the innermost triple intersection outward and compute the "none" complement.',
        'Construct a complete 4-row truth table comparing p -> q, its contrapositive ~q -> ~p, and its negation p ^ ~q.',
        'Contrast choosing 3 titled officers (P(10,3) = 720) against choosing a 3-member committee (C(10,3) = 120) and explain the 3! = 6 ratio.',
        'Compute exact binomial probability P(X = 4) for 5 trials at p = 0.60 and standardize an exam score x = 88 (mu = 76, sigma = 6) using the Empirical Rule.',
      ],
      planningFrame: [
        'Step 1 (Venn): Place triple overlap first -> subtract to get pairwise-only -> subtract to get single-club-only -> subtract sum from U.',
        'Step 2 (Logic): List TT, TF, FT, FF -> fill negations ~p, ~q -> verify column-by-column equivalence.',
        'Step 3 (Counting): Identify whether role swapping creates a new outcome; write factorial cancellations cleanly.',
        'Step 4 (Prob/Stats): Check binomial conditions (fixed n, independent, constant p); draw +/-1, +/-2 SD bell ticks.',
      ],
      successCriteria: [
        'All eight disjoint Venn regions are nonnegative and sum exactly to the universal sample size.',
        'Truth table explicitly confirms p -> q is false ONLY on row TF and matches ~q -> ~p across all four rows.',
        'Counting solutions cancel factorials cleanly before multiplying and state why order does or does not apply.',
        'Normal-curve tail percentages split symmetric areas correctly (e.g., 2.5% above z = +2.0).',
      ],
      sampleOutline: [
        'Venn Verification: |M U D U R| = |M| + |D| + |R| - |M∩D| - |M∩R| - |D∩R| + |M∩D∩R|; Outside = U - |M U D U R|.',
        'Logic Check: On (p=T, q=F), p -> q = F, ~q -> ~p (T -> F) = F, and p ^ ~q = T (confirming negation).',
        'Counting Ratio: P(10,3) = 10x9x8 = 720; C(10,3) = 720 / 6 = 120 (each unordered trio rearranges in 3! = 6 ways).',
        'Binomial & Z-Score: P(X=4) = C(5,4)(0.6)^4(0.4)^1 = 5(0.1296)(0.4) = 0.2592; z = (88-76)/6 = +2.0 -> top 2.5%.',
      ],
      commonPitfalls: [
        'Entering total club membership into the single-club-only Venn crescent without subtracting overlaps.',
        'Mistaking the inverse (~p -> ~q) or converse (q -> p) for the contrapositive.',
        'Forgetting the C(n, k) binomial coefficient in front of p^k (1 - p)^(n - k).',
      ],
    },
    {
      id: 'clep-ws-04',
      domainId: CLEP_UNITS[3].id,
      chapterId: chapters[3].id,
      title: 'Compound Interest, APY & Functions Problem-Solving Guide',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 35,
      prompt: 'Execute an end-to-end CLEP College Mathematics modeling lab comparing: (1) discrete vs. continuous compound growth on an $8,000 college savings deposit, (2) Effective Annual Yield (APY) ranking across two competing bank certificates, (3) logarithmic doubling-time solving, and (4) fixed-rate auto-loan amortization plus function inverse/transformation verification.',
      taskParts: [
        'Compute ending balances and net interest earned on $8,000 at 6% APR over 5 years under quarterly compounding versus continuous compounding.',
        'Compare Bank X (5.90% APR compounded monthly) against Bank Y (6.00% APR compounded annually) using exact Effective Annual Yield (APY).',
        'Use natural logarithms to solve for the exact number of years required for an account at 6% compounded continuously to double.',
        'Compute total payments and total interest on a 4-year $15,000 auto loan at 6% APR (monthly payment approx $352.28), then derive and verify the inverse of f(x) = 3x - 7.',
      ],
      planningFrame: [
        'Inventory Variables: list P, r (decimal), n, t clearly and highlight whether the goal is A, A - P, PV, or t.',
        'Compound & APY Pass: evaluate (1 + r/n)^(nt), Pe^(rt), and (1 + r/n)^n - 1 to 4 decimal places before rounding cents.',
        'Log Isolation Pass: divide both sides by P first (e^(0.06t) = 2), then apply ln to both sides -> t = ln(2) / 0.06.',
        'Amortization & Inverse Check: compute PMT x 48 - 15000; verify f(f^-1(x)) = x with a test value like x = 11.',
      ],
      successCriteria: [
        'All nominal APRs are converted cleanly to decimals (0.06, 0.059) before dividing by compounding frequency n.',
        'APY comparison correctly identifies the higher effective yield without relying on nominal APR alone.',
        'Logarithmic doubling-time step isolates the exponential term cleanly before taking ln.',
        'Loan interest equals (PMT x total months) - principal, and inverse check confirms f(f^-1(11)) = 11.',
      ],
      sampleOutline: [
        'Growth Comparison: Quarterly = 8000(1.015)^20 = $10,774.84 (interest $2,774.84); Continuous = 8000 e^0.30 = $10,798.87 (interest $2,798.87).',
        'APY Decision: Bank X APY = (1 + 0.059/12)^12 - 1 = 6.062% > Bank Y 6.000%, so Bank X earns slightly more.',
        'Doubling Time: e^(0.06t) = 2 -> t = ln(2) / 0.06 = 0.6931 / 0.06 = 11.55 years.',
        'Loan & Inverse: 48 x $352.28 = $16,909.44 -> total interest = $1,909.44; f^-1(x) = (x + 7) / 3 -> f^-1(11) = 6 and f(6) = 11.',
      ],
      commonPitfalls: [
        'Leaving r as a whole percentage (6 instead of 0.06) inside (1 + r/n)^(nt).',
        'Taking ln(2P) instead of dividing both sides by P before applying the natural logarithm.',
        'Reporting final ending balance A when the question explicitly asks for compound interest earned (A - P).',
      ],
    },
  ];

  // 20 Source-Reviewed Flashcards (5 per domain, backs >= 80 chars)
  const flashcardRaw = [
    [0, 'How do you fix a comma splice containing a conjunctive adverb like "however" or "therefore"?', 'Place a semicolon or period before the conjunctive adverb and a comma immediately after it whenever both sides are complete independent clauses.'],
    [0, 'What verb agreement rule applies to "neither A nor B" and singular indefinite pronouns like "each"?', 'With "neither A nor B," the verb agrees with the closer noun B; singular indefinites (each, every, neither, everyone) always take singular verbs.'],
    [0, 'How do you spot and repair a dangling modifier at the start of a sentence?', 'Ask who performs the action in the opening participial or infinitive phrase, and ensure that exact human or logical actor appears immediately after the comma.'],
    [0, 'What is the grammatical difference between "fewer" and "less" in Standard Written English?', 'Use "fewer" with countable plural nouns (fewer revisions, fewer citations) and "less" with uncountable mass quantities (less time, less funding).'],
    [0, 'What distinguishes "disinterested" from "uninterested" in formal academic diction?', '"Disinterested" means impartial, neutral, and free from personal bias, whereas "uninterested" means bored, apathetic, or lacking curiosity.'],
    [1, 'How does conceding a strong counterargument enhance an academic writer\'s ethos?', 'Fairly acknowledging a credible opposing point before rebutting it demonstrates intellectual honesty and thoroughness, strengthening reader trust in the writer.'],
    [1, 'What is the difference between a straw man fallacy and a post hoc fallacy?', 'A straw man distorts an opponent\'s view to knock it down easily; post hoc falsely assumes that because Event B followed Event A in time, A caused B.'],
    [1, 'Why does a completely rewritten paraphrase still require an in-text source citation?', 'Academic citation credits borrowed ideas, data, and arguments—not merely copied words—so omitting a citation on a paraphrase constitutes plagiarism.'],
    [1, 'Compare standard MLA 9th-edition and APA 7th-edition parenthetical in-text citations.', 'MLA uses author and page with no comma—(Lee 42)—and a "Works Cited" list; APA uses author, comma, and year—(Lee, 2023, p. 42)—and a "References" list.'],
    [1, 'What distinguishes true multi-source synthesis from two back-to-back source summaries?', 'Synthesis organizes paragraphs around the writer\'s analytical claims and places multiple authors in direct conversation where they agree, qualify, or diverge.'],
    [2, 'State the two-set Principle of Inclusion-Exclusion and the subset count formula for an n-element set.', 'Union size equals |A U B| = |A| + |B| - |A ∩ B| to remove double-counted overlap; an n-element set has 2^n total subsets and 2^n - 1 proper subsets.'],
    [2, 'Which statement is logically equivalent to p -> q, and what is the logical negation ~(p -> q)?', 'The contrapositive (~q -> ~p) is always equivalent to p -> q, whereas the negation ~(p -> q) is the conjunction p ^ ~q (hypothesis true, conclusion false).'],
    [2, 'How do you negate universal ("All A are B") and existential ("Some A are B") quantifiers?', 'The negation of "All A are B" is "Some A are not B" (not "No A are B"), and the negation of "Some A are B" is "No A are B."'],
    [2, 'When should you use Permutations (nPr) versus Combinations (nCr) in CLEP counting problems?', 'Use nPr = n!/(n-r)! when order or distinct positions matter (ranks, officer titles, codes); use nCr = n!/(r!(n-r)!) for unordered groups or committees.'],
    [2, 'State the z-score formula and the symmetric normal Empirical Rule percentages.', 'Standardized z = (x - mu) / sigma; in a normal distribution roughly 68% fall within +/-1 SD, 95% within +/-2 SD (2.5% per tail), and 99.7% within +/-3 SD.'],
    [3, 'How does the quadratic discriminant D = b^2 - 4ac classify solutions of ax^2 + bx + c = 0?', 'D > 0 produces two distinct real roots, D = 0 produces one repeated real root touching the x-axis, and D < 0 produces two nonreal complex conjugate roots.'],
    [3, 'How do graph transformations shift y = f(x - h) + k and how do you obtain an inverse function f^-1(x)?', 'Subtracting h inside parentheses shifts right by h and adding k outside shifts up by k; swap x and y and solve for y to obtain f^-1 (reflected over y = x).'],
    [3, 'State the three core logarithm laws and the domain restriction on log_b(x).', 'For positive inputs x > 0: log(ab) = log a + log b, log(a/b) = log a - log b, and log(a^k) = k log a; logarithms of zero or negative numbers are undefined in reals.'],
    [3, 'Contrast discrete compound interest, continuous compounding, and Effective Annual Yield (APY).', 'Discrete compounding uses A = P(1 + r/n)^(nt), continuous uses A = Pe^(rt), and effective yield APY = (1 + r/n)^n - 1 compares true annual returns across periods.'],
    [3, 'How do you compute present value PV of a future lump sum and total interest paid on an installment loan?', 'Discount future value via PV = FV / (1 + r/n)^(nt); compute total installment loan interest by multiplying monthly payment times total months and subtracting principal P.'],
  ];

  const flashcards = flashcardRaw.map(([uIdx, front, back], idx) => ({
    id: `clep-fc-${String(idx + 1).padStart(2, '0')}`,
    domainId: CLEP_UNITS[uIdx].id,
    chapterId: chapters[uIdx].id,
    sectionId: chapters[uIdx].sections[idx % 5].id,
    front,
    back,
    reviewStatus: 'source-reviewed-editorial-pass',
    references: unitReferences(uIdx + 1),
  }));

  const memoryAids = [
    {
      id: 'clep-mem-01',
      domainId: CLEP_UNITS[0].id,
      chapterId: chapters[0].id,
      title: 'FANBOYS + S-M-P Editing Check (Composition Conventions)',
      mnemonic: 'FANBOYS (For, And, Nor, But, Or, Yet, So) + Strip-Match-Place',
      explanation: 'Only FANBOYS can follow a comma between two independent clauses; Strip prepositional phrases for agreement, Match parallel forms, and Place modifiers right beside their actor.',
    },
    {
      id: 'clep-mem-02',
      domainId: CLEP_UNITS[1].id,
      chapterId: chapters[1].id,
      title: 'MLA-Page vs. APA-Year Synthesis Anchor',
      mnemonic: 'MLA = "Mighty Literary Author-Page (Works Cited)" | APA = "Annual Psychology Author, Year (References)"',
      explanation: 'Humanities MLA foregrounds exact page numbers with zero comma (Author Page); social sciences APA foregrounds publication currency with comma + year (Author, Year).',
    },
    {
      id: 'clep-mem-03',
      domainId: CLEP_UNITS[2].id,
      chapterId: chapters[2].id,
      title: 'P-C-C Finite Math Memory Hook',
      mnemonic: 'Permutations = Positions Matter | Combinations = Committees | Contrapositive = Negate & Flip',
      explanation: 'Connect P with Position (order matters), C with Committee (order irrelevant), and Contrapositive (~q -> ~p) as the sole conditional twin guaranteed equivalent to p -> q.',
    },
    {
      id: 'clep-mem-04',
      domainId: CLEP_UNITS[3].id,
      chapterId: chapters[3].id,
      title: 'PERT & APY Financial Math Check',
      mnemonic: 'A = Pe^(rt) for Continuous | APY = (1 + r/n)^n - 1 | "Inside Opposite, Outside Honest"',
      explanation: 'Remember continuous compounding via PERT, subtract 1 for APY (and P for interest earned), and shift graphs opposite the inside sign (x - h moves right) and honest to the outside sign (+k moves up).',
    },
  ];

  // 20 Topic Diagnostic Routes (one per topic)
  const topicDiagnosticRoutes = TOPIC_SPECS.map((t) => {
    const unit = CLEP_UNITS[t.unit - 1];
    const ch = chapters[t.unit - 1];
    const sec = ch.sections[t.sec];
    const topicItems = items.filter((it) => (it.topicIds || []).includes(t.id));
    return {
      id: `clep-route-${t.id.replace('.', '-')}`,
      topicId: t.id,
      domainId: unit.id,
      chapterId: ch.id,
      sectionId: sec.id,
      title: `Topic ${t.id}: ${t.label}`,
      recommendedAction: `Study ${sec.heading}, complete its inline knowledge check, then drill ${topicItems.length} aligned CLEP practice items.`,
      itemIds: topicItems.map((it) => it.id),
    };
  });

  // 10 Study Session Plans (5-bank / 25-to-30 item progressive plans)
  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const start = idx * 30;
    const slice = items.slice(start, start + 30);
    const primaryDomainId = slice[0].domainId;
    const ch = chapters.find((c) => c.domainId === primaryDomainId) || chapters[0];
    return {
      id: `clep-session-${String(idx + 1).padStart(2, '0')}`,
      title: `CLEP Study Session ${idx + 1}: ${ch.shortTitle} (${idx % 2 === 0 ? 'Core Drill' : 'Timed Mixed Mastery'})`,
      domainId: primaryDomainId,
      chapterId: ch.id,
      estimatedMinutes: 35,
      itemIds: slice.map((it) => it.id),
      goal: `Complete 30 targeted ${ch.shortTitle} items with full rationale review and error-log tagging.`,
    };
  });

  // 4 Spaced Review Plans (one per domain)
  const spacedReviewPlans = CLEP_UNITS.map((u, idx) => ({
    id: `clep-spaced-${String(idx + 1).padStart(2, '0')}`,
    domainId: u.id,
    chapterId: chapters[idx].id,
    title: `${u.shortLabel} 1-3-7-14 Spaced Retention Cycle`,
    intervalsDays: [1, 3, 7, 14],
    flashcardIds: flashcards.filter((f) => f.domainId === u.id).map((f) => f.id),
    checkIds: chapters[idx].knowledgeChecks.map((k) => k.id),
  }));

  // 4 Unit Review Routes (one per domain)
  const unitReviewRoutes = CLEP_UNITS.map((u, idx) => {
    const domainItems = items.filter((it) => it.domainId === u.id);
    return {
      id: `clep-unit-route-${String(idx + 1).padStart(2, '0')}`,
      domainId: u.id,
      chapterId: chapters[idx].id,
      title: `Domain ${u.unitNumber} Complete Review: ${u.shortLabel}`,
      sectionIds: chapters[idx].sections.map((s) => s.id),
      workshopId: constructedResponseWorkshops[idx].id,
      itemCount: domainItems.length,
      sampleItemIds: domainItems.slice(0, 15).map((it) => it.id),
    };
  });

  // 3 Review Ladders (Foundational -> Applied -> Dual-Exam Mastery)
  const reviewLadders = [
    {
      id: 'clep-ladder-01',
      title: 'Tier 1: Conventions, Rhetoric & Finite Math Foundations',
      level: 'foundational',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 60).map((it) => it.id),
      targetAccuracyPct: 80,
    },
    {
      id: 'clep-ladder-02',
      title: 'Tier 2: Source Synthesis, Probability & Financial Modeling',
      level: 'intermediate',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 80).map((it) => it.id),
      targetAccuracyPct: 78,
    },
    {
      id: 'clep-ladder-03',
      title: 'Tier 3: High-Rigor CLEP Credit-Readiness Challenge',
      level: 'advanced',
      itemIds: items.filter((it) => it.difficulty === 'hard').slice(0, 60).map((it) => it.id),
      targetAccuracyPct: 75,
    },
  ];

  // 3 Timed Practice Forms (75 balanced items each: 19/19/19/18 or 18/19/19/19 across 4 domains)
  const byDomain = CLEP_UNITS.map((u) => items.filter((it) => it.domainId === u.id));
  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    for (let d = 0; d < 4; d += 1) {
      const take = d < 3 ? 19 : 18;
      const offset = fIdx * take;
      formItems.push(...byDomain[d].slice(offset, offset + take));
    }
    return {
      id: `clep-form-${String(fIdx + 1).padStart(2, '0')}`,
      title: `CLEP Foundations Timed Practice Form ${String.fromCharCode(65 + fIdx)} (75 Items)`,
      timeLimitMinutes: 90,
      itemCount: formItems.length,
      itemIds: formItems.map((it) => it.id),
      disclaimer: 'Unofficial practice simulation; scores are not official College Board CLEP scaled scores (20-80) or college credit awards.',
    };
  });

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

module.exports = { buildClepStudyLayers };
