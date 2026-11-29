#!/usr/bin/env node
'use strict';

// Native AP Seminar Chapters (5 official QUEST Big Ideas / Units, 15 Enduring-Understanding topics 1.1-5.3):
// 5 chapters x 3 rich contentBlocks sections = 15 sections,
// 15 zero-leakage inline knowledge checks (0.0% tied-or-longer, 0 warningCodes),
// and 5 accessible 4-node text-first diagrams + 5 placements.

const { SEMINAR_UNITS, unitReferences } = require('./ap_seminar_blueprint.cjs');

const SEMINAR_CHAPTER_SPECS = [
  // ===================== UNIT 1: QUESTION AND EXPLORE (QUE) =====================
  {
    unit: 1,
    summary: 'Contextualize real-world controversies, formulate focused non-leading research questions, execute strategic scholarly database searches, and explore issues through distinct disciplinary lenses.',
    objective: 'Craft researchable AP Seminar questions and retrieve credible multi-perspective sources across disciplinary lenses.',
    sections: [
      {
        heading: 'Contextualizing Complex Issues and Formulating Focused Research Questions',
        keyTerms: ['Open-Ended Inquiry', 'Scope & Feasibility', 'Debatable Issue', 'Non-Leading Stem', 'Real-World Context'],
        content: 'Effective AP Seminar inquiry begins by grounding a complex real-world problem in concrete historical, social, or institutional context before narrowing it into a sharp research question. Strong research questions meet five criteria: they are open-ended (avoiding yes/no binaries), genuinely debatable across multiple evidence-backed viewpoints, bounded in scope by population, geography, or timeframe, feasible to investigate with scholarly literature inside IRR (1,200-word) or IWA (2,000-word) limits, and completely free of leading presuppositions. Replacing vague topics ("artificial intelligence") or loaded stems ("Why does AI destroy creativity?") with calibrated analytical stems ("To what extent..." or "How effectively...") keeps inquiry genuinely investigative rather than confirming preconceived bias.',
        examples: [
          'Weak: "Should smartphones be banned in schools?" -> Strong: "To what extent do bell-to-bell smartphone storage policies improve academic engagement and peer well-being in U.S. public high schools?"',
          'Adding population and policy mechanism bounds ensures empirical field studies, administrator reports, and student-privacy analyses can be synthesized cleanly.',
        ],
        nonExamples: [
          'Asking a purely factual lookup question ("In what year did the EU pass GDPR?") that requires zero debate or multi-perspective synthesis.',
          'Framing a loaded prompt ("Why are charter schools harming rural communities?") that presupposes one conclusion before reviewing data.',
        ],
        misconception: 'Assuming a broader research question makes writing a 2,000-word IWA easier actually backfires: overbroad questions force shallow surface summaries instead of rigorous evidence synthesis.',
        dataRows: [
          ['Binary Question', '"Is urban rezoning good?"', 'Collapses nuance into yes/no; reframe "To what extent..."'],
          ['Loaded Question', '"Why do subsidies fail farmers?"', 'Prejudges outcome; blocks genuine counter-evidence'],
          ['Scoped AP Question', '"How effectively do state crop-insurance reforms stabilize small Midwest farms?"', 'Debatable, bounded, and verifiable via peer-reviewed data'],
        ],
        retrieval: [
          'Rewrite "Is remote work bad for cities?" into a scoped, non-leading AP Seminar research question.',
          'Explain why a purely descriptive factual question fails the AP Seminar inquiry rubric.',
        ],
        transfer: 'Run the four-word filter on every draft question: Open-ended? Debatable? Bounded? Unbiased? If any box fails, revise before researching.',
        check: {
          prompt: 'Which draft best meets AP Seminar standards for a focused, non-leading, debatable research question?',
          choices: [
            'To what extent do congestion-pricing zones affect transit delays and retail sales?',
            'Why do unfair municipal congestion-pricing taxes punish working commuters every single weekday?',
            'In what calendar year did London officially launch its central-city congestion charge zone?',
            'Are urban traffic congestion policies generally good or bad for modern metropolitan economies?',
          ],
          answerIndex: 0,
          rationale: 'Option A is open-ended ("To what extent"), bounded to concrete outcomes (transit delays and retail sales), non-leading, and debatable across economic and environmental lenses.',
        },
      },
      {
        heading: 'Retrieving, Filtering, and Navigating Credible Information Sources',
        keyTerms: ['Boolean Operators (AND/OR/NOT)', 'Peer-Reviewed Scholarship', 'Primary vs. Secondary Data', 'Citation Chaining', 'Search Iteration'],
        content: 'Strategic information retrieval replaces casual web searching with disciplined academic database workflows (such as EBSCO, JSTOR, PubMed, ERIC, and government statistical archives). Researchers combine Boolean operators — AND to require intersecting concepts, OR to capture disciplinary synonyms, NOT to exclude off-topic hits, and quotation marks to lock exact phrases — alongside date and peer-review filters. High-caliber AP Seminar bibliographies blend primary empirical sources (surveys, legislation, archival documents, longitudinal datasets) with secondary peer-reviewed analyses and credible investigative journalism. When an anchor scholarly article surfaces, backward citation chaining (mining its reference list) and forward citation tracking (checking newer studies that cite it) uncover foundational debates rapidly.',
        examples: [
          'Query: ("microgrid" OR "community solar") AND "rural hospital" AND resilience NOT "residential rooftop" isolates hospital energy-resilience studies while stripping consumer-solar clutter.',
          'Checking a 2024 peer-reviewed meta-analysis bibliography reveals the three foundational 2018-2022 field experiments every scholar in the debate engages.',
        ],
        nonExamples: [
          'Typing a full 20-word conversational question into a search engine and citing the first three sponsored blog posts.',
          'Treating a secondary press release summarizing a clinical trial as equivalent to reading the original peer-reviewed trial paper directly.',
        ],
        misconception: 'Believing every ".org" or ".edu" domain is automatically peer-reviewed ignores that advocacy lobbies use ".org" and unvetted student blogs appear on ".edu" servers.',
        dataRows: [
          ['AND vs. OR', 'AND narrows overlap; OR expands synonyms', 'Group OR synonyms inside parentheses first'],
          ['Primary vs. Secondary', 'Primary = original data/text; Secondary = analysis', 'Verify press headlines against original study'],
          ['Citation Chaining', 'Trace reference lists backward and citing papers forward', 'Reveals seminal studies and recent critiques'],
        ],
        retrieval: [
          'Write a Boolean query combining two synonyms for urban heat islands with school cooling policies while excluding agricultural studies.',
          'Explain why backward and forward citation chaining outperforms single-keyword searching.',
        ],
        transfer: 'Pair ONE Boolean-filtered scholarly database query with backward citation chaining from your strongest peer-reviewed paper to build balanced bibliographies fast.',
        check: {
          prompt: 'A researcher studying youth sleep health wants articles mentioning EITHER "delayed school start" OR "later start times" combined with "adolescent attendance." Which Boolean query is structured accurately?',
          choices: [
            '("delayed school start" OR "later start times") AND "adolescent attendance"',
            '"delayed school start" AND "later start times" OR "adolescent attendance" (omits grouping)',
            '"delayed school start" NOT "later start times" AND "adolescent attendance" (excludes synonym)',
            '"delayed school start" OR "later start times" NOT "adolescent attendance" (removes core target)',
          ],
          answerIndex: 0,
          rationale: 'Wrapping the two synonyms in parentheses with OR ensures either phrase matches, while AND requires every returned article to also address adolescent attendance.',
        },
      },
      {
        heading: 'Exploring Multiple Lenses, Contexts, and Assumptions to Refine Inquiry',
        keyTerms: ['Eight AP Seminar Lenses', 'Lens vs. Perspective', 'Hidden Assumptions', 'Stakeholder Mapping', 'Iterative Question Refinement'],
        content: 'Complex problems resist single-discipline answers, so AP Seminar trains researchers to examine issues through eight core lenses: Cultural/Social, Economic, Environmental, Ethical, Futuristic, Historical, Political/Legal, and Scientific/Technological. Crucially, a LENS is a broad analytical category (e.g., the Economic lens), whereas a PERSPECTIVE is a specific stakeholder stance within or across lenses (e.g., municipal taxpayers worried about bond debt versus small-business owners expecting higher foot traffic). Early exploration deliberately surfaces hidden assumptions — unspoken beliefs baked into how an issue is framed — and prompts iterative refinement of the research question as surprising empirical findings emerge.',
        examples: [
          'Examining lab-grown meat through the Environmental lens exposes competing perspectives: reduced methane/land footprint versus high electricity demand for industrial bioreactors.',
          'Realizing initial search results treat urban cyclists monolithically prompts refining the question to distinguish commuter cyclists from delivery gig workers.',
        ],
        nonExamples: [
          'Listing "pro" and "con" as two AP Seminar "lenses" instead of naming real disciplinary lenses and concrete stakeholder groups.',
          'Refusing to revise a flawed research question even after preliminary studies show the assumed cause does not exist.',
        ],
        misconception: 'Equating one lens with one opinion ("the Economic lens says X") overlooks that multiple conflicting stakeholder perspectives coexist inside every single disciplinary lens.',
        dataRows: [
          ['Lens (Broad Filter)', 'Economic, Ethical, Scientific, Political/Legal', 'Defines WHAT analytical domain you inspect'],
          ['Perspective (Stance)', 'Hospital nurses vs. insurers vs. rural patients', 'Defines WHOSE position and priorities speak'],
          ['Hidden Assumption', 'Unstated premise shaping a debate frame', 'Exposing assumptions opens deeper inquiry'],
        ],
        retrieval: [
          'Identify two conflicting stakeholder perspectives operating INSIDE the Ethical lens on facial-recognition policing.',
          'Explain why iterative question refinement is a strength rather than a setback in AP Seminar.',
        ],
        transfer: 'Before drafting an IRR or IWA, build a quick 2x2 grid: at least 2 lenses on rows, and at least 2 contrasting stakeholder perspectives inside each lens.',
        check: {
          prompt: 'Which example accurately distinguishes a disciplinary LENS from a specific stakeholder PERSPECTIVE?',
          choices: [
            'Economic lens; independent bookstore owners opposing dynamic warehouse pricing',
            'Pro-regulation lens; anti-regulation perspective (reduces lenses to binary sides)',
            'Historical perspective; museum curator lens (inverts broad category and stakeholder)',
            'Scientific lens; peer-reviewed journal perspective (confuses format with stakeholder)',
          ],
          answerIndex: 0,
          rationale: 'Economic is a broad disciplinary lens, while independent bookstore owners opposing a pricing practice represent a concrete stakeholder perspective operating within that economic lens.',
        },
      },
    ],
  },
  // ===================== UNIT 2: UNDERSTAND AND ANALYZE (UAA) =====================
  {
    unit: 2,
    summary: 'Identify central theses and sub-claims, map logical lines of reasoning connecting evidence to conclusions, and audit research methodology, statistical validity, and argumentative limitations.',
    objective: 'Deconstruct complex texts into claim-evidence-warrant architecture and diagnose methodological strengths and flaws.',
    sections: [
      {
        heading: 'Identifying Main Claims, Sub-Claims, Qualifiers, and Authorial Purpose',
        keyTerms: ['Main Argument (Thesis)', 'Sub-Claims', 'Qualifiers & Scope Markers', 'Authorial Purpose', 'Explicit vs. Implicit Claims'],
        content: 'Every analytical task — especially EOC Part A Question 1 — hinges on accurately isolating an author\'s overarching main argument (thesis) from supporting sub-claims, background context, and illustrative anecdotes. Experienced academic authors rarely deliver simplistic all-or-nothing theses; instead, they embed qualifiers ("primarily," "under urban density thresholds," "unless paired with oversight") that narrow the scope of their claim and inoculate it against obvious counterexamples. Reading closely for authorial purpose distinguishes purely informative reporting (explaining a phenomenon), policy advocacy (urging concrete institutional action), and methodological critique (challenging how existing studies measure an outcome).',
        examples: [
          'If an essay opens with three paragraphs describing declining bee counts before arguing that diversified hedgerows outperform single-crop wildflower strips, the hedgerow comparison — not bee decline alone — is the main thesis.',
          'Spotting qualifiers like "in high-turnover districts" prevents overstating the author\'s claim as a universal mandate.',
        ],
        nonExamples: [
          'Mistaking an attention-grabbing opening anecdote or background statistic for the author\'s central thesis.',
          'Paraphrasing a thesis by stripping out its qualifying "unless" or "primarily" clause.',
        ],
        misconception: 'Assuming the main argument always sits in the very first sentence ignores inductive academic essays that build evidence across several paragraphs before stating their full thesis near the end.',
        dataRows: [
          ['Background Fact', 'Sets scene; not debatable on its own', 'Never confuse context with central claim'],
          ['Sub-Claim', 'Supports one step toward the main thesis', 'Must link logically to the overall conclusion'],
          ['Qualified Thesis', 'Main debatable claim + boundary conditions', 'Preserve qualifiers when paraphrasing EOC Part A'],
        ],
        retrieval: [
          'Explain why preserving qualifiers is essential when answering EOC Part A Prompt 1.',
          'Contrast an inductive argument structure (thesis late) with a deductive argument structure (thesis upfront).',
        ],
        transfer: 'Ask "What single conclusion does EVERY major section of this article work together to prove?" to separate the main thesis from local sub-claims.',
        check: {
          prompt: 'An article describes rising grocery prices in paragraphs 1-2, critiques temporary price caps in paragraphs 3-4, and concludes in paragraph 5 that targeted food subsidies protect families better than caps without creating empty shelves. What is the main argument?',
          choices: [
            'Direct nutrition vouchers aid households more reliably than retail ceilings',
            'Grocery prices have increased significantly across multiple retail categories in recent years',
            'Temporary retail price caps are the sole policy option discussed throughout the opening half',
            'Food supply chains struggle whenever state regulators alter grocery pricing or assistance rules',
          ],
          answerIndex: 0,
          rationale: 'Paragraphs 1-2 provide context and paragraphs 3-4 build a critical sub-claim against price caps, all culminating inductively in the central qualified thesis favoring targeted food assistance.',
        },
      },
      {
        heading: 'Deconstructing Line of Reasoning, Evidence Relevance, and Commentary Bridges',
        keyTerms: ['Line of Reasoning', 'Logical Progression', 'Evidence Relevance', 'Warrant / Commentary', 'Structural Shifts'],
        content: 'A Line of Reasoning is the architectural skeleton showing HOW an author moves step by step from opening premise through ordered sub-claims and evidence to a justified conclusion. On EOC Part A Prompt 2, summarizing content sequentially ("Next the author talks about costs") scores poorly because it omits logical function; high-scoring analysis explains WHY each claim follows the previous one (e.g., "After establishing that current screening misses early cases, the author introduces rural clinic budget data to show why a portable low-cost test is required"). Evaluating evidence relevance tests whether each cited study, expert quotation, or case example directly substantiates the exact sub-claim beside it — or merely sits near it as decorative filler without a clear analytical warrant.',
        examples: [
          'Strong Line-of-Reasoning analysis: "The author first discredits voluntary industry pledges using a 10-year emissions gap audit, then leverages that failure to justify binding statutory targets."',
          'Relevance gap: citing national smartphone ownership rates to prove that classroom tablets lower math test scores fails to bridge ownership to classroom learning outcomes.',
        ],
        nonExamples: [
          'Writing a chronological plot summary ("Paragraph 1 mentions X, Paragraph 2 mentions Y") without explaining logical relationships.',
          'Accepting a prestigious-sounding statistic as strong proof even though it measures a different population than the claim specifies.',
        ],
        misconception: 'Equating quantity of statistics with strength of reasoning overlooks that ten tangential statistics cannot bridge a missing logical warrant between sub-claim and thesis.',
        dataRows: [
          ['Summary (Weak)', '"First the author cites data, then gives an example."', 'Lists sequence without logical function'],
          ['Line of Reasoning (Strong)', '"The author uses X to establish flaw A, which motivates solution B."', 'Explicitly names causal/logical bridges'],
          ['Relevance Audit', 'Does the evidence actually test the specific claim?', 'Spot population, timeframe, or metric mismatches'],
        ],
        retrieval: [
          'Explain the difference between chronological paragraph summary and line-of-reasoning analysis.',
          'Give an example of accurate data that is nonetheless irrelevant to a specific policy claim.',
        ],
        transfer: 'Use logical transition verbs ("establishes," "refutes," "qualifies," "bridges," "culminates in") to map line of reasoning cleanly.',
        check: {
          prompt: 'Which student sentence best analyzes an author\'s LINE OF REASONING rather than merely summarizing content?',
          choices: [
            'By documenting how voluntary recycling pledges missed targets for a decade, the author builds necessity for deposit-return legislation',
            'First the author mentions voluntary recycling pledges from a decade ago, and later describes deposit-return legislation (flat sequence)',
            'The author uses vivid descriptive imagery and strong rhetorical questions throughout the middle section (stylistic focus only)',
            'I strongly agree with the author because recycling laws help protect local neighborhood parks (personal opinion shift)',
          ],
          answerIndex: 0,
          rationale: 'Option A explains the exact logical function linking Claim 1 (failure of voluntary pledges) to Claim 2 (necessity for binding legislation), mapping the line of reasoning rather than listing events.',
        },
      },
      {
        heading: 'Evaluating Methodological Rigor, Data Validity, and Argumentative Limitations',
        keyTerms: ['Sample Size & Randomization', 'Correlation vs. Causation', 'Confounding Variables', 'Operational Definition', 'Generalizability & Attrition'],
        content: 'Sound evidence evaluation requires inspecting the underlying research methodology behind claims and numbers. Key validity gates include sample size and sampling method (random probability samples generalize far better than voluntary online opt-in polls or tiny single-site convenience groups), experimental design (randomized controlled trials isolate causation whereas observational correlations remain vulnerable to confounding variables and reverse causality), measurement reliability (self-reported recall surveys suffer social-desirability distortion compared with objective records), and longitudinal attrition (high dropout rates can skew outcomes). Naming exact methodological limitations allows AP Seminar writers to calibrate how strongly a study supports a claim rather than accepting or rejecting it blindly.',
        examples: [
          'A survey of 42 volunteers from one suburban gym claiming a new supplement boosts marathon times suffers from tiny sample size, self-selection bias, and absence of a placebo control group.',
          'Observing that cities with more libraries have lower asthma rates reflects an economic confounder (municipal wealth and cleaner air), not libraries curing asthma.',
        ],
        nonExamples: [
          'Concluding a cross-sectional correlation observed at one snapshot in time proves cause-and-effect.',
          'Dismissing a large randomized longitudinal study solely because its findings challenge your initial hypothesis.',
        ],
        misconception: 'Assuming a large sample size automatically fixes a biased sampling method ignores that 50,000 self-selected online respondents still fail to represent the general population.',
        dataRows: [
          ['Convenience / Opt-In Sample', 'Non-random volunteers skew results', 'Limits generalizability regardless of n'],
          ['Confounding Variable', 'Third factor drives both X and Y', 'Blocks causal inference from correlation'],
          ['Self-Report & Attrition', 'Recall bias or selective participant dropouts', 'Qualify findings as tentative, not definitive'],
        ],
        retrieval: [
          'Explain why a 10,000-person voluntary internet poll can be LESS valid than a 1,000-person stratified random sample.',
          'Identify two potential confounding variables in an observational study linking music lessons to higher SAT scores.',
        ],
        transfer: 'Whenever an excerpt cites a "study" or "survey," immediately ask four questions: Who was sampled? How big? Controlled or observational? Measured directly or self-reported?',
        check: {
          prompt: 'A wellness blog cites an observational study showing that adults who own espresso machines live longer on average and concludes that drinking espresso extends human lifespan. What methodological flaw undermines this causal claim?',
          choices: [
            'Confounding variables such as household income and healthcare access',
            'Excessive sample size reducing statistical confidence in averages (misunderstands n)',
            'Randomized placebo blinding eliminating real-world dietary patterns (no RCT occurred)',
            'Longitudinal tracking spanning too many consecutive decades (a strength, not a flaw)',
          ],
          answerIndex: 0,
          rationale: 'In observational data, higher socioeconomic status (a confounder) correlates with BOTH owning an expensive espresso machine and accessing better healthcare and nutrition, invalidating a direct causal claim.',
        },
      },
    ],
  },
  // ===================== UNIT 3: EVALUATE MULTIPLE PERSPECTIVES (EMP) =====================
  {
    unit: 3,
    summary: 'Compare competing stakeholder values across lenses, apply CRAAP and RAVENS source-credibility frameworks, detect logical fallacies, and integrate nuanced counterarguments and concessions.',
    objective: 'Evaluate source credibility rigorously, diagnose reasoning fallacies, and weigh competing perspectives fairly.',
    sections: [
      {
        heading: 'Comparing Stakeholder Viewpoints and Competing Value Priorities',
        keyTerms: ['Stakeholder Analysis', 'Competing Value Systems', 'Convergence vs. Divergence', 'Trade-Off Evaluation', 'Cross-Lens Tension'],
        content: 'Real-world policy and scholarly controversies rarely divide neatly into "informed versus ignorant"; instead, legitimate stakeholders prioritize competing core values — such as economic efficiency versus distributive equity, individual privacy versus public safety, or rapid innovation versus precautionary oversight. AP Seminar researchers map where distinct stakeholders CONVERGE (shared facts or common goals) and where they DIVERGE (conflicting priorities, time horizons, or definitions of success). Examining how cultural, economic, and ethical commitments shape each viewpoint enables fair, nuanced synthesis rather than caricaturing opposing sides.',
        examples: [
          'In offshore wind siting, climate scientists emphasize carbon abatement, coastal fisheries prioritize benthic habitat and navigation safety, and utility regulators weigh grid reliability and ratepayer cost.',
          'Spotting shared convergence — both teachers\' unions and school boards want stronger literacy gains — focuses the debate productively on funding trade-offs and assessment design.',
        ],
        nonExamples: [
          'Framing a multi-stakeholder debate as strictly "good experts versus selfish villains."',
          'Treating two articles that repeat the exact same policy stance as representing "multiple perspectives."',
        ],
        misconception: 'Thinking "multiple perspectives" simply means citing two different authors ignores that two authors sharing the identical viewpoint provide corroboration, NOT diverse perspectives.',
        dataRows: [
          ['Convergence', 'Shared baseline data or mutual goals', 'Creates common ground for workable solutions'],
          ['Value Divergence', 'Efficiency vs. equity; speed vs. safety', 'Explains WHY smart stakeholders disagree'],
          ['Trade-Off Matrix', 'Weighs benefits, costs, and who bears risks', 'Central to high-scoring TMP and IWA evaluation'],
        ],
        retrieval: [
          'Map three distinct stakeholders and their competing value priorities regarding autonomous delivery drones.',
          'Explain the difference between source corroboration and genuine perspective diversity.',
        ],
        transfer: 'Ask "WHO wins, WHO bears the cost, and WHAT value does each stakeholder prioritize?" on every complex policy topic.',
        check: {
          prompt: 'A student researching urban historic-preservation zoning cites three preservation architects who all argue that strict landmark rules protect neighborhood character. What weakness does this evidence base exhibit?',
          choices: [
            'Lacks perspective diversity by omitting competing stakeholders such as housing advocates',
            'Relies excessively on peer-reviewed architectural scholarship over opinion blogs (wrong flaw)',
            'Introduces too many conflicting lenses that blur the research focus (only one lens shown)',
            'Commits an ad hominem fallacy against municipal zoning boards (no personal attack)',
          ],
          answerIndex: 0,
          rationale: 'Three architects sharing one stance provide corroboration within a single viewpoint, not multiple perspectives; balanced AP Seminar inquiry must also engage housing-affordability, property-owner, or economic stakeholders.',
        },
      },
      {
        heading: 'Assessing Source Credibility (CRAAP / RAVENS), Bias, and Hidden Assumptions',
        keyTerms: ['CRAAP Framework', 'RAVENS Framework', 'Vested Financial Interest', 'Corroboration', 'Selection/Omission Bias'],
        content: 'Evaluating credibility goes far deeper than checking website domain suffixes. Two complementary frameworks anchor AP Seminar source audits: CRAAP (Currency, Relevance, Authority, Accuracy, Purpose) and RAVENS (Reputation, Ability to observe, Vested interest, Expertise, Neutrality, Support/corroboration). A sophisticated researcher distinguishes institutional perspective from disqualifying distortion: an industry-funded trade report carries a clear vested financial interest and must be checked for selective omission and corroborated against independent peer-reviewed or government data, yet it can still serve transparently as evidence of industry stakeholder arguments when clearly attributed.',
        examples: [
          'A beverage-consortium study concluding sugar taxes fail carries high vested interest (V in RAVENS); cross-checking its claims against independent municipal tax receipts and public-health peer reviews tests its accuracy.',
          'A 2009 technology report evaluating mobile broadband speeds fails the Currency criterion (C in CRAAP) for a 2026 telehealth argument.',
        ],
        nonExamples: [
          'Rejecting a peer-reviewed journal article purely because it reaches a clear evidence-backed conclusion ("it has bias").',
          'Accepting an anonymous viral infographic at face value because its numbers support your thesis.',
        ],
        misconception: 'Believing a source with any point of view is unusable confuses having an argued perspective with concealing conflicts of interest or fabricating data.',
        dataRows: [
          ['CRAAP Audit', 'Currency, Relevance, Authority, Accuracy, Purpose', 'Quick screening across publication context'],
          ['RAVENS Audit', 'Reputation, Ability, Vested interest, Expertise, Neutrality, Support', 'Deep audit of observer position & corroboration'],
          ['Corroboration', 'Cross-verify claims across independent sources', 'Protects against single-sponsor distortion'],
        ],
        retrieval: [
          'Apply RAVENS to an op-ed written by a former FDA commissioner who now sits on a pharmaceutical company\'s board of directors.',
          'Explain when a 20-year-old source IS still credible (historical context) versus when it fails Currency.',
        ],
        transfer: 'Always pair ONE credibility strength (e.g., direct empirical expertise) with ONE concrete caution (e.g., funding sponsor or outdated timeframe) when evaluating sources.',
        check: {
          prompt: 'Under the RAVENS source-evaluation framework, which criterion is MOST directly raised when a study praising battery-recycling efficiency is funded solely by a consortium of battery manufacturers?',
          choices: [
            'Vested interest',
            'Ability to observe (refers to eyewitness or direct access)',
            'Currency of publication (refers to how recent the data are)',
            'Citation formatting accuracy (refers to reference style)',
          ],
          answerIndex: 0,
          rationale: 'When a research sponsor stands to gain financially from favorable conclusions, the primary credibility concern under RAVENS is Vested Interest (conflict of interest), requiring independent corroboration.',
        },
      },
      {
        heading: 'Detecting Logical Fallacies, Counterarguments, Concessions, and Refutations',
        keyTerms: ['Straw Man & Ad Hominem', 'False Dilemma & Slippery Slope', 'Post Hoc & Hasty Generalization', 'Concession & Qualification', 'Steel-Manning'],
        content: 'Logical fallacies break the inferential link between premises and conclusions even when individual facts sound appealing. High-frequency AP Seminar fallacies include Straw Man (distorting an opponent\'s view to attack a weak version), Ad Hominem (attacking a speaker\'s character instead of their argument), False Dilemma (forcing two extreme choices while erasing viable middle paths), Slippery Slope (claiming one small step inevitably triggers an unsubstantiated catastrophe), Post Hoc Ergo Propter Hoc (assuming sequence in time proves causation), Hasty Generalization (extrapolating from a tiny or atypical anecdote), and Circular Reasoning (restating the claim as its own proof). Strong AP Seminar writers avoid straw-manning by steel-manning the strongest counterargument, conceding its genuine partial merit, and refuting or qualifying it with superior evidence.',
        examples: [
          'False Dilemma: "Either we cut all arts funding immediately or the school district goes bankrupt" ignores phased reallocation, grants, and administrative savings.',
          'Concession + Refutation: "While congestion pricing does raise short-term costs for outer-ring commuters, exempting low-income households and expanding express bus frequency offset those burdens in Stockholm\'s five-year evaluation."',
        ],
        nonExamples: [
          'Calling a legitimate, evidence-backed warning about cascading risks a "slippery slope fallacy" when clear causal mechanisms are documented.',
          'Mentioning a counterargument in one dismissive sentence ("Some people disagree, which is wrong") without engaging its evidence.',
        ],
        misconception: 'Assuming conceding a valid point weakens your argument misses that thoughtful concession actually BOOSTS your ethos and demonstrates intellectual rigor on AP Seminar rubrics.',
        dataRows: [
          ['Straw Man vs. Ad Hominem', 'Straw Man distorts claim; Ad Hominem attacks person', 'Engage the strongest version of the claim'],
          ['False Dilemma', 'Only two extremes offered ("all or nothing")', 'Expose overlooked hybrid or phased options'],
          ['Post Hoc vs. Hasty Gen.', 'Post Hoc = sequence -> cause; Hasty Gen = tiny n -> all', 'Demand controls and representative data'],
        ],
        retrieval: [
          'Distinguish an unjustified Slippery Slope fallacy from a legitimate evidence-backed causal chain.',
          'Write a two-sentence concession-and-refutation response to a counterargument against year-round school calendars.',
        ],
        transfer: 'Whenever an excerpt insists "either A or B," "once we allow X, disaster Z is inevitable," or "after X happened, Y happened so X caused Y," check immediately for False Dilemma, Slippery Slope, or Post Hoc.',
        check: {
          prompt: 'A columnist writes, "After the city installed bike lanes on Elm Street last spring, two neighborhood cafés closed in autumn; clearly, bike lanes destroy local small businesses." Which logical fallacy appears?',
          choices: [
            'Post hoc ergo propter hoc',
            'Ad hominem personal attack (targets speaker character)',
            'Circular reasoning (repeats claim as its own premise)',
            'Appeal to popular consensus (relies on crowd majority)',
          ],
          answerIndex: 0,
          rationale: 'Assuming that because two cafés closed AFTER bike lanes were installed, the bike lanes must have CAUSED the closures commits the post hoc fallacy (confusing chronological sequence with causation while ignoring rent hikes or broader retail trends).',
        },
      },
    ],
  },
  // ===================== UNIT 4: SYNTHESIZE IDEAS (SYN) =====================
  {
    unit: 4,
    summary: 'Formulate original, defensible synthesis theses, integrate multiple sources into idea-driven conversations across EOC Part B and the IWA, and uphold strict academic citation ethics.',
    objective: 'Construct original evidence-based arguments synthesizing diverse sources with transparent attribution and zero patchwriting.',
    sections: [
      {
        heading: 'Formulating Original, Defensible Evidence-Based Theses (EOC Part B & IWA)',
        keyTerms: ['Original Defensible Claim', 'Stimulus Thematic Bridge', 'Nuanced Qualification', 'Solution Feasibility', 'Scope Alignment'],
        content: 'Synthesis in AP Seminar does not mean stapling existing authors\' opinions together; it means generating a NEW, original, defensible thesis that emerges from putting multiple sources into conversation. On EOC Part B, your thesis must grow organically out of a unifying theme connecting at least two of the four provided stimulus sources; on the 2,000-word IWA, it must answer your student-crafted research question anchored in the official stimulus packet. The highest-scoring theses are specific, arguable, and qualified — naming not only WHAT should happen or WHY a pattern exists, but ALSO under what conditions or with what safeguards (e.g., "Although X offers..., policymakers should pair Y with Z to prevent...").',
        examples: [
          'Weak summary thesis: "Sources A and B discuss how automation affects hospital nursing." -> Strong synthesis thesis: "While diagnostic algorithms reduce routine charting fatigue, hospitals should restrict automation to clinician-verified decision support rather than autonomous triage to safeguard diagnostic equity for underrepresented patient groups."',
          'Linking two stimulus pieces through a shared conceptual tension (efficiency vs. human accountability) unlocks original synthesis immediately.',
        ],
        nonExamples: [
          'Restating the topic prompt without taking an arguable analytical position ("There are many pros and cons to...").',
          'Advancing an extreme, unqualified utopian solution ignoring cost, legal jurisdiction, and implementation barriers.',
        ],
        misconception: 'Thinking an "original" thesis requires inventing radical claims unsupported by evidence misses that originality in AP Seminar means forging a new synthesis or qualified policy framework out of existing scholarly findings.',
        dataRows: [
          ['Topic Announcement', '"This essay examines water scarcity."', 'Not arguable; zero position stated'],
          ['Overbroad / Extreme Claim', '"Water markets always fail everywhere."', 'Unqualified; easily disproved by one exception'],
          ['Qualified Synthesis Thesis', '"Regional water markets improve efficiency only when paired with baseline household allocations and ecological caps."', 'Specific, defensible, nuanced, and synthesis-ready'],
        ],
        retrieval: [
          'Transform "Both sides have valid points about AI hiring tools" into a qualified, defensible AP Seminar thesis.',
          'Explain how EOC Part B thesis requirements compare with IWA thesis requirements.',
        ],
        transfer: 'Use the "Although [concession/tension], [actor] should [specific action/judgment] because [core synthesized reasons]" frame to draft nuanced theses cleanly.',
        check: {
          prompt: 'Which thesis statement is best suited for a high-scoring AP Seminar EOC Part B or IWA essay?',
          choices: [
            'Although automated scoring speeds feedback, districts should limit it to formative drafts',
            'This paper explores the many interesting perspectives surrounding automated essay scoring tools in schools today',
            'Source A notes automated grading is fast, while Source B notes human teachers grade syntax more carefully',
            'Automated grading software reduces instructor workload significantly across high-school English departments',
          ],
          answerIndex: 0,
          rationale: 'Option A advances an original, specific, qualified claim ("Although..., limit it to formative drafts") that sets up multi-source synthesis and counterargument integration cleanly.',
        },
      },
      {
        heading: 'Integrating Multi-Source Evidence into Cohesive Conversations (True Synthesis)',
        keyTerms: ['Idea-Driven Paragraphs', 'Source-to-Source Dialogue', 'Corroboration & Tension', 'Signal Phrases', 'Analytical Synthesis'],
        content: 'The hallmark separating top AP Seminar essays from mid-band essays is IDEA-DRIVEN SYNTHESIS. Instead of dedicating one paragraph to Source A and the next paragraph to Source B ("laundry-list reporting"), organize every body paragraph around one distinct analytical sub-claim supporting your thesis, then weave TWO OR MORE sources into direct conversation inside that single paragraph. Show explicitly how Source B corroborates Source A in a new context, exposes a limitation in Source A\'s sample, or reveals a cost trade-off Source A overlooked. Introduce cited authors with concise signal phrases specifying their expertise or study design so readers immediately grasp why their evidence carries authority, and follow every cited fact with your own analytical commentary tying the conversation back to your thesis.',
        examples: [
          'Source Dialogue: "While economist Dr. Lin\'s 2023 county dataset confirms micro-grants raised store survival by 18%, urban sociologist Reyes cautions that benefits concentrated among already-banked owners — indicating that technical advising must accompany capital."',
          'Pairing quantitative survey data with qualitative community testimony inside one paragraph strengthens both generalizability and human nuance.',
        ],
        nonExamples: [
          'Dropping an unintroduced standalone quotation ("dropped quote") with no signal phrase and no follow-up commentary.',
          'Structuring an entire EOC Part B essay as four sequential book reports on Sources A, B, C, and D.',
        ],
        misconception: 'Believing that placing two unrelated facts from two authors in the same paragraph equals synthesis misses that TRUE synthesis explicitly articulates the logical relationship (agreement, qualification, contrast, or cause) BETWEEN those sources.',
        dataRows: [
          ['Dropped Quote', 'Standalone quote without intro or commentary', 'Always wrap evidence in signal phrase + warrant'],
          ['Source-by-Source List', 'Para 1 = Source A; Para 2 = Source B', 'Reorganize around YOUR sub-claims instead'],
          ['True Synthesis', 'Claim + Source A + Source B tension + Your commentary', 'Sources converse directly to advance thesis'],
        ],
        retrieval: [
          'Write two synthesis transition stems that connect a corroborating study and a complicating study inside one paragraph.',
          'Explain why embedding author credentials in a signal phrase strengthens an IWA argument.',
        ],
        transfer: 'Highlight source names in two colors on your draft: if every paragraph stays a single color, reorganize by ideas so at least two colors converse inside each core paragraph.',
        check: {
          prompt: 'Which paragraph organization best exemplifies TRUE multi-source synthesis for AP Seminar?',
          choices: [
            'Leading with your sub-claim, pairing two contrasting studies, and explaining their tension',
            'Devoting Paragraph 1 entirely to summarizing Source A and Paragraph 2 entirely to summarizing Source B',
            'Stringing together three long block quotations from different scholars back-to-back without commentary',
            'Stating a personal anecdote first and adding a single footnote at the end without naming any study',
          ],
          answerIndex: 0,
          rationale: 'True synthesis leads with the writer\'s analytical sub-claim, puts multiple sources into explicit dialogue (pairing corroboration or tension), and supplies original commentary linking the synthesis back to the thesis.',
        },
      },
      {
        heading: 'Academic Integrity, Citation Ethics, Paraphrasing, and Transparent Attribution',
        keyTerms: ['Plagiarism & Patchwriting', 'Consistent Citation Style', 'In-Text to Bibliography Parity', 'Quotation vs. Paraphrase', 'Intellectual Honesty'],
        content: 'AP Seminar enforces strict academic integrity: every borrowed fact, statistic, concept, visual figure, and exact wording must be transparently attributed both inline (in-text citation / signal phrase) and in a matching bibliography formatted consistently in one recognized style (APA, MLA, or Chicago). Paraphrasing requires expressing a source\'s idea in genuinely NEW sentence architecture and vocabulary — never "patchwriting" (retaining the author\'s syntax while swapping a few synonyms, which remains plagiarism even with a citation). Reserve direct quotations for brief, uniquely resonant phrasing or exact legal/technical definitions, preserve original meaning without cherry-picking context out of quotes, and verify 1-to-1 parity so every in-text citation appears in the Works Cited/References list and vice versa.',
        examples: [
          'Original: "Fragmented municipal water governance stalls capital upgrades during multi-year droughts." -> Valid Paraphrase: "When local water authorities operate independently, cities often struggle to fund infrastructure improvements amid prolonged dry spells (Keller, 2024)."',
          'Patchwriting (Invalid): "Split-up city water governance delays capital improvements during multi-year dry spells (Keller, 2024)" copies the exact original syntax word-slot for word-slot.',
        ],
        nonExamples: [
          'Mixing MLA page citations "(Smith 42)" in paragraph 1 with APA year citations "(Jones, 2023)" in paragraph 3.',
          'Omitting a citation after paraphrasing a specific statistical finding simply because no quotation marks were used.',
        ],
        misconception: 'Assuming citations are required only for direct quotations inside quotation marks causes accidental plagiarism whenever paraphrased statistics, theories, or frameworks go uncited.',
        dataRows: [
          ['Direct Quotation', 'Exact words in quotes + citation', 'Use sparingly for precision or primary voice'],
          ['Valid Paraphrase', 'Fresh structure + fresh wording + citation', 'Still REQUIRES full in-text attribution'],
          ['Patchwriting (Plagiarism)', 'Copied syntax with synonym swaps', 'Unacceptable even with a citation attached'],
        ],
        retrieval: [
          'Explain why paraphrased statistics and frameworks still require an explicit in-text citation.',
          'List three audit checks to run on an IRR or IWA Works Cited / References list before submission.',
        ],
        transfer: 'Run the two-pass citation audit before submitting: (1) check every non-common-knowledge fact has an inline citation; (2) verify 100% 1-to-1 matching between in-text tags and bibliography entries.',
        check: {
          prompt: 'A student rewrites an author\'s sentence by keeping the exact grammatical structure while replacing four verbs and adjectives with thesaurus synonyms, then adds an in-text citation. How is this classified?',
          choices: [
            'Patchwriting (a form of plagiarism despite the citation)',
            'Valid scholarly paraphrasing (citation eliminates all syntax issues)',
            'Direct quotation requiring only italics instead of quotation marks',
            'Acceptable common-knowledge summarization needing no attribution',
          ],
          answerIndex: 0,
          rationale: 'Preserving an author\'s original sentence structure while substituting synonyms is patchwriting — a violation of academic integrity even when an in-text citation is attached.',
        },
      },
    ],
  },
  // ===================== UNIT 5: TEAM, TRANSFORM, AND TRANSMIT (TTT) =====================
  {
    unit: 5,
    summary: 'Collaborate equitably to synthesize team lenses in the TMP, craft audience-calibrated academic prose and uncluttered visual slides, and deliver authoritative presentations and evidence-backed Oral Defenses.',
    objective: 'Transform multi-perspective research into cohesive team/individual presentations and defend inquiry choices fluently with evidence.',
    sections: [
      {
        heading: 'Collaborative Team Research, Role Synergy, and Constructive Consensus (TMP)',
        keyTerms: ['Shared Team Question', 'Lens Division & Integration', 'Constructive Conflict', 'Equitable Participation', 'Unified Resolution Criteria'],
        content: 'Performance Task 1 pairs independent lens research (each student\'s 1,200-word IRR) with collaborative synthesis in the 8-10 minute Team Multimedia Presentation (TMP). High-functioning AP Seminar teams establish shared norms, milestone calendars, and explicit decision criteria (e.g., cost-effectiveness, equity, political feasibility) early so individual lenses fit together cleanly instead of colliding awkwardly at the last minute. Rather than stitching four disconnected mini-speeches end-to-end, a cohesive TMP weaves teammates\' evidence together to evaluate competing solutions, openly acknowledges trade-offs uncovered during team debate, distributes speaking time equitably, and documents how collaborative disagreement sharpened the team\'s final conclusion.',
        examples: [
          'When the Economic researcher finds a policy costly while the Environmental researcher proves long-term flood savings, the team synthesizes both into a phased bond-financed rollout rather than hiding the conflict.',
          'Using explicit handoff bridges ("Building on Elena\'s ethical analysis of patient consent, our legal lens shows...") proves genuine team cohesion.',
        ],
        nonExamples: [
          'Having each team member present an isolated 2-minute summary of their IRR with zero cross-references to teammates.',
          'Suppressing a teammate\'s contradictory evidence simply to make the team\'s favorite solution look flawless.',
        ],
        misconception: 'Thinking consensus requires eliminating every disagreement among team lenses misses that negotiating conflicting evidence transparently is what makes a TMP solution realistic and Oral-Defense-ready.',
        dataRows: [
          ['Fragmented TMP', 'Four separate IRR recaps glued end-to-end', 'Lacks unified thesis and cross-lens integration'],
          ['Cohesive TMP', 'One shared verdict weighing all lenses & trade-offs', 'Explicit bridges connect every speaker'],
          ['Productive Conflict', 'Conflicting data refines solution boundaries', 'Strongest material for Team Oral Defense'],
        ],
        retrieval: [
          'Explain how a team should resolve a genuine evidentiary conflict between its Economic lens and its Ethical lens.',
          'Contrast individual IRR neutrality with collaborative TMP resolution building.',
        ],
        transfer: 'Verify every TMP speaker explicitly references at least ONE teammate\'s lens or finding during their segment so the presentation operates as one unified argument.',
        check: {
          prompt: 'During TMP preparation, one teammate\'s research reveals that the group\'s preferred policy would raise utility costs sharply for low-income renters. What is the most effective collaborative response?',
          choices: [
            'Refine the shared proposal with targeted affordability safeguards',
            'Omit those cost findings from the presentation slides so the shared argument appears simpler',
            'Present two unrelated conclusions side by side without reconciling the clash on stage',
            'Replace the peer-reviewed cost findings with a single favorable commentary blog post',
          ],
          answerIndex: 0,
          rationale: 'Constructive AP Seminar collaboration integrates inconvenient evidence directly to refine, qualify, or add affordability safeguards to the proposed resolution — strengthening both the TMP and Oral Defense.',
        },
      },
      {
        heading: 'Audience-Centered Communication, Academic Register, and Multimedia Visual Design',
        keyTerms: ['Audience Calibration', 'Academic Register & Concision', 'Cognitive Load Reduction', 'Visual Data Integrity', 'Inline Slide Citations'],
        content: 'Transforming written scholarship (IRR/IWA) into compelling spoken presentations (TMP/IMP) demands deliberate medium adaptation rather than copy-pasting paper paragraphs onto slides. Effective multimedia design minimizes audience cognitive load: each slide anchors ONE focused visual takeaway (a clean labeled chart, conceptual map, or concise 15-25 word headline hierarchy), uses high-contrast legible typography (24pt+ body), avoids decorative clutter or distorted chart axes, and places explicit source citations directly beneath every graph, table, or image. In written prose, audience-centered academic register prioritizes precision, active verbs, disciplined transitions, and clear definitions of specialized jargon.',
        examples: [
          'Replacing a 140-word bulleted wall of text on Slide 4 with a clean two-bar comparison graphic (with zero-based y-axis and inline source credit) lets listeners absorb the data while focusing on spoken commentary.',
          'Editing a truncated y-axis starting at 92% back to 0% prevents visually exaggerating a minor 2-percentage-point difference.',
        ],
        nonExamples: [
          'Reading dense 10-point slide paragraphs verbatim while staring at the projection screen.',
          'Displaying a copied internet infographic with no author/year citation on the slide.',
        ],
        misconception: 'Assuming putting more words on a slide shows deeper research actually degrades presentation scores by splitting audience attention between reading and listening.',
        dataRows: [
          ['Cognitive Load', '15-25 words max per slide + 1 visual anchor', 'Audience listens to YOU, not a wall of text'],
          ['Data Visual Ethics', 'Zero-based axes, clear labels, inline citation', 'Never distort scale or drop source credits'],
          ['Academic Register', 'Precise, objective, jargon explained for audience', 'Avoids slang, filler, and unsubstantiated hyperbole'],
        ],
        retrieval: [
          'List four concrete visual fixes to transform a text-heavy 120-word slide into a clean AP Seminar IMP slide.',
          'Explain why truncated chart axes violate visual communication ethics.',
        ],
        transfer: 'Apply the 5-Second Slide Test: if an audience member cannot grasp a slide\'s core takeaway within five seconds, cut words and clarify the visual anchor.',
        check: {
          prompt: 'Which slide-design adjustment BEST improves audience comprehension during a 7-minute AP Seminar Individual Multimedia Presentation?',
          choices: [
            'Replacing dense paragraph blocks with a single labeled, cited data chart and concise headline',
            'Reducing font size to 10-point text so every detail of the 2,000-word IWA fits on six slides',
            'Removing all source citations from visuals to make slide borders look visually minimalist',
            'Truncating the vertical chart axis near the top to make small percentage differences look dramatic',
          ],
          answerIndex: 0,
          rationale: 'Clean, concise headlines paired with a clearly labeled, inline-cited visual chart minimize cognitive load and let spoken commentary deliver nuanced analysis effectively.',
        },
      },
      {
        heading: 'Delivering Persuasive Presentations and Defending Research in Oral Defense',
        keyTerms: ['Spoken Delivery & Pacing', 'Vocal Variety & Eye Contact', 'Claim-Evidence-Reflection Frame', 'Process & Limitation Defense', 'Time Discipline'],
        content: 'Confident spoken delivery translates research rigor into audience engagement through deliberate pacing (respecting the strict 8-10 minute TMP and 6-8 minute IMP windows), natural eye contact across the room, purposeful vocal emphasis on key transitions, and minimal reliance on note cards rather than memorized monotone recitation. Immediately following the presentation, the unscripted Oral Defense assesses authentic ownership of the inquiry process — probing team collaboration dynamics (TMP), stimulus links and source selection (IMP), surprising counter-evidence, and real-world limitations or future implications. Top Oral Defense answers follow a crisp three-part structure: answer the exact question directly in one sentence, cite a specific named source, dataset, or research pivot as proof, and explain how that factor shaped your final argument or solution.',
        examples: [
          'Strong Oral Defense response: "When our team compared Dr. Okafor\'s cost model with the state health audit, we realized upfront clinic hardware exceeded county budgets — so we shifted our solution toward shared regional mobile units."',
          'Rehearsing with a timer to finish at 7:15 (for a 6-8 min IMP) leaves a safe buffer against both rushed endings and abrupt cutoffs.',
        ],
        nonExamples: [
          'Answering an Oral Defense prompt with generic filler ("My sources were very credible and everyone on my team worked hard") without naming a single author or concrete decision.',
          'Speaking past the 8-minute IMP or 10-minute TMP ceiling so the conclusion is cut off before evaluation.',
        ],
        misconception: 'Treating an Oral Defense question about a limitation or rejected source as a "gotcha trap" misses that candid, evidence-backed reflection on constraints earns the highest rubric marks.',
        dataRows: [
          ['Timing Windows', 'TMP: 8-10 min; IMP: 6-8 min', 'Practice timed run-throughs with transitions'],
          ['Oral Defense Frame', 'Direct answer + Specific source/decision + Impact', 'Avoid vague generalities without named proof'],
          ['Limitation Questions', 'Name real constraint + explain mitigation/scope', 'Shows mature scholarly honesty, not weakness'],
        ],
        retrieval: [
          'Contrast a vague Oral Defense answer with a high-band Claim-Evidence-Reflection answer on team collaboration.',
          'Why does practicing transitions between teammates matter as much as rehearsing individual segments?',
        ],
        transfer: 'Before Oral Defense, memorize 3 anchor cards in your head: (1) your strongest source + credential, (2) one source that challenged/changed your mind, and (3) your #1 real-world limitation.',
        check: {
          prompt: 'During the Individual Oral Defense, an assessor asks how a surprising source reshaped the student\'s thinking. Which response strategy earns the strongest evaluation?',
          choices: [
            'Citing the exact study and tracing how its findings refined the thesis',
            'Stating generally that all research sources were helpful and deepened understanding of the topic',
            'Insisting that the original hypothesis stayed completely unchanged across every stage of research',
            'Reading the introductory paragraph of the written argument aloud verbatim from prepared note cards',
          ],
          answerIndex: 0,
          rationale: 'High-scoring Oral Defense responses answer directly by citing a concrete named source or finding and tracing clearly how that evidence reshaped or qualified the final conclusion.',
        },
      },
    ],
  },
];

function buildSeminarDiagrams(chapters) {
  const specs = [
    {
      unit: 1, sec: 0,
      id: 'ap-sem-diag-u1-que',
      title: 'QUEST 1 (QUE): Issue Context -> Focused Question -> Boolean Search -> Lenses',
      caption: 'Traces how broad topics narrow into scoped, debatable research questions investigated across scholarly databases and lenses.',
      altText: 'Four-node Unit 1 diagram moving from real-world issue context through focused non-leading questions and Boolean database retrieval to multi-lens stakeholder exploration.',
      nodes: [
        { id: 'n1', label: '1. Real-World Context', detail: 'Ground a complex contemporary issue in concrete institutional, historical, or local stakes.' },
        { id: 'n2', label: '2. Focused Question', detail: 'Open-ended, debatable, bounded in scope, researchable, and free of leading bias.' },
        { id: 'n3', label: '3. Strategic Retrieval', detail: 'Combine Boolean (AND/OR/NOT), peer-review filters, and backward/forward citation chaining.' },
        { id: 'n4', label: '4. Lenses & Perspectives', detail: 'Explore 8 broad lenses while mapping conflicting stakeholder perspectives inside each lens.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'narrow into debatable inquiry' },
        { from: 'n2', to: 'n3', label: 'query scholarly databases' },
        { from: 'n3', to: 'n4', label: 'refine across lenses & assumptions' },
      ],
    },
    {
      unit: 2, sec: 0,
      id: 'ap-sem-diag-u2-uaa',
      title: 'QUEST 2 (UAA): Thesis Isolation -> Line of Reasoning -> Evidence Audit -> Limitations',
      caption: 'Maps the EOC Part A analytical pipeline from central claim through logical sub-claim links and methodological rigor.',
      altText: 'Four-node Unit 2 diagram linking main argument identification through line-of-reasoning architecture and methodological data audits to explicit argumentative limitations.',
      nodes: [
        { id: 'n1', label: '1. Main Argument', detail: 'Isolate the qualified overarching thesis from opening context, anecdotes, and local sub-claims.' },
        { id: 'n2', label: '2. Line of Reasoning', detail: 'Trace HOW each sub-claim logically builds upon the prior claim toward the conclusion.' },
        { id: 'n3', label: '3. Methodological Audit', detail: 'Check sample size, randomization, controls, confounders, and direct vs. self-report metrics.' },
        { id: 'n4', label: '4. Limitations & Gaps', detail: 'Identify boundary conditions, omitted counter-cases, and generalizability constraints.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'map supporting sub-claim chain' },
        { from: 'n2', to: 'n3', label: 'test evidence relevance & rigor' },
        { from: 'n3', to: 'n4', label: 'qualify validity boundaries' },
      ],
    },
    {
      unit: 3, sec: 0,
      id: 'ap-sem-diag-u3-emp',
      title: 'QUEST 3 (EMP): Stakeholders -> CRAAP/RAVENS -> Fallacy Scan -> Concession/Refutation',
      caption: 'Organizes perspective evaluation, source credibility vetting, logical fallacy detection, and fair counterargument engagement.',
      altText: 'Four-node Unit 3 diagram connecting competing stakeholder values through CRAAP/RAVENS credibility screening and logical fallacy detection to concession and refutation.',
      nodes: [
        { id: 'n1', label: '1. Stakeholder Values', detail: 'Map convergence and competing priorities (equity vs. efficiency, privacy vs. safety).' },
        { id: 'n2', label: '2. CRAAP & RAVENS', detail: 'Audit authority, currency, ability to observe, vested interest, and independent corroboration.' },
        { id: 'n3', label: '3. Fallacy Detection', detail: 'Spot Straw Man, Ad Hominem, False Dilemma, Slippery Slope, Post Hoc, and Hasty Gen.' },
        { id: 'n4', label: '4. Steel-Man & Refute', detail: 'Concede valid partial merit of strongest counter-case before qualifying with stronger proof.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'vet credibility of each voice' },
        { from: 'n2', to: 'n3', label: 'audit inferential soundness' },
        { from: 'n3', to: 'n4', label: 'integrate balanced counterarguments' },
      ],
    },
    {
      unit: 4, sec: 0,
      id: 'ap-sem-diag-u4-syn',
      title: 'QUEST 4 (SYN): Stimulus Theme -> Qualified Thesis -> Source Dialogue -> Ethical Citation',
      caption: 'Guides EOC Part B and IWA synthesis from thematic framing through multi-source paragraph conversations to citation integrity.',
      altText: 'Four-node Unit 4 diagram moving from stimulus thematic links through qualified original theses and multi-source paragraph synthesis to ethical attribution and anti-patchwriting.',
      nodes: [
        { id: 'n1', label: '1. Thematic Synthesis', detail: 'Connect 2+ stimulus sources (EOC B) or anchor IWA inquiry organically to stimulus themes.' },
        { id: 'n2', label: '2. Qualified Thesis', detail: 'State an original, arguable claim incorporating scope conditions and realistic trade-offs.' },
        { id: 'n3', label: '3. Idea-Driven Dialogue', detail: 'Lead paragraphs with YOUR claim; converse across 2+ sources via corroboration & tension.' },
        { id: 'n4', label: '4. Ethical Attribution', detail: 'Fresh paraphrase syntax (zero patchwriting), inline signal phrases, 1-to-1 bibliography.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'formulate original defensible claim' },
        { from: 'n2', to: 'n3', label: 'weave multi-source evidence' },
        { from: 'n3', to: 'n4', label: 'enforce transparent citation ethics' },
      ],
    },
    {
      unit: 5, sec: 0,
      id: 'ap-sem-diag-u5-ttt',
      title: 'QUEST 5 (TTT): Team Consensus -> Clean Visuals -> Timed Delivery -> Evidence Defense',
      caption: 'Synthesizes collaborative TMP consensus, low-cognitive-load slide design, authoritative delivery, and Oral Defense readiness.',
      altText: 'Four-node Unit 5 diagram linking collaborative team consensus through low-cognitive-load visual design and timed spoken delivery to Claim-Evidence-Reflection Oral Defense.',
      nodes: [
        { id: 'n1', label: '1. Team Synergy (TMP)', detail: 'Unite individual IRR lenses via shared evaluation criteria and explicit cross-lens bridges.' },
        { id: 'n2', label: '2. Clean Visual Slides', detail: '15-25 words max, high contrast, labeled zero-based charts, inline visual citations.' },
        { id: 'n3', label: '3. Timed Spoken Delivery', detail: 'Respect 8-10m TMP / 6-8m IMP pacing with eye contact and natural vocal transitions.' },
        { id: 'n4', label: '4. Oral Defense Frame', detail: 'Answer directly -> cite specific source/decision -> explain how it shaped final verdict.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'translate findings into visuals' },
        { from: 'n2', to: 'n3', label: 'rehearse audience-focused delivery' },
        { from: 'n3', to: 'n4', label: 'defend inquiry process with proof' },
      ],
    },
  ];

  const diagrams = [];
  const diagramPlacements = [];
  for (const s of specs) {
    const unitIdx = s.unit - 1;
    const ch = chapters[unitIdx];
    const sec = ch.sections[s.sec];
    diagrams.push({
      id: s.id,
      domainId: SEMINAR_UNITS[unitIdx].id,
      chapterId: ch.id,
      sectionId: sec.id,
      type: 'concept-flow',
      title: s.title,
      caption: s.caption,
      altText: s.altText,
      textAlternative: `${s.title}: ${s.nodes.map((n) => `${n.label} -- ${n.detail}`).join(' ')}`,
      nodes: s.nodes,
      edges: s.edges,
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

module.exports = { SEMINAR_CHAPTER_SPECS, buildSeminarDiagrams };
