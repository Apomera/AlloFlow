#!/usr/bin/env node
'use strict';

// 80 Original AP Seminar Items: Unit 1 QUE (40 items: 1.1=14, 1.2=13, 1.3=13) & Unit 2 UAA (40 items: 2.1=14, 2.2=13, 2.3=13).
// 100% original mini-excerpts and research scenarios with concise, balanced choices and zero overlap with AP English Language.

const SEMINAR_ITEMS_U1_U2 = [
  // ===================== UNIT 1: QUESTION AND EXPLORE (40 items) =====================
  // Topic 1.1 (14 items)
  {
    unit: 1, topicId: '1.1', practiceId: 'quest-1', difficulty: 'foundation', cognitiveProcess: 'evaluate',
    prompt: 'A student drafting a 2,000-word IWA proposes: "How does climate change affect agriculture?" Why does this question need revision before full research begins?',
    answer: 'It is too broad in scope to allow deep multi-perspective synthesis',
    distractors: [
      'It is a binary yes/no prompt with only two trivial factual answers',
      'It embeds a hostile personal attack against agricultural economists',
      'It cannot be studied using any peer-reviewed scientific journals',
    ],
    rationale: 'Asking broadly about global climate change and all agriculture spans thousands of crops and regions; scoping by crop, region, and policy mechanism is required for rigorous AP Seminar depth.',
    wrongReasons: [
      'The stem "How does" is open-ended rather than a binary yes-or-no question.',
      'The prompt uses neutral phrasing without attacking any individual or academic group.',
      'Extensive peer-reviewed scholarship exists on climate and farming once properly narrowed.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'quest-1', difficulty: 'foundation', cognitiveProcess: 'evaluate',
    prompt: 'A team writes the inquiry prompt: "Why do standardized admissions tests unfairly ruin opportunities for low-income high school students?" What primary flaw weakens this research question?',
    answer: 'It is a leading question that presupposes one conclusion upfront',
    distractors: [
      'It lacks any identifiable population or educational context',
      'It is purely historical and cannot link to current policy debates',
      'It forces a purely descriptive lookup of a single calendar date',
    ],
    rationale: 'Words like "unfairly ruin" bake the conclusion directly into the prompt, biasing literature searches away from counter-evidence showing when test scores help identify overlooked talent.',
    wrongReasons: [
      'Low-income high school applicants provide a clear population and admissions context.',
      'Test-optional admissions policy is an active contemporary debate across U.S. universities.',
      'The question asks about causal impact rather than a single historical date lookup.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'quest-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Which revision best converts the binary prompt "Should U.S. cities ban short-term vacation rentals?" into an effective AP Seminar inquiry?',
    answer: 'To what extent do municipal short-term rental caps improve long-term housing affordability in U.S. tourist cities?',
    distractors: [
      'In which year did the first peer-to-peer home-sharing platform launch in California?',
      'Why do greedy vacation-rental platforms destroy historic downtown residential neighborhoods?',
      'Are short-term vacation rentals mostly good or mostly bad for homeowners and renters?',
    ],
    rationale: 'Replacing "Should... ban" with "To what extent do municipal caps improve..." creates an open-ended, bounded, non-leading question inviting economic, legal, and community evidence.',
    wrongReasons: [
      'Asking for a single launch year produces a closed factual lookup with zero debate.',
      'Using "greedy" and "destroy" creates a loaded, leading question rather than objective inquiry.',
      'Asking whether rentals are "mostly good or mostly bad" remains an oversimplified binary.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'quest-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A student researching youth mental health narrows their prompt from "social media" to "algorithmic short-form video feeds and sleep latency among U.S. adolescents aged 13-17." What core benefit does this scoping provide?',
    answer: 'It aligns inquiry directly with measurable empirical studies and specific policy levers',
    distractors: [
      'It guarantees every published study will agree on one identical causal conclusion',
      'It eliminates the need to examine competing perspectives or limitations',
      'It removes all requirement to cite peer-reviewed sources in the bibliography',
    ],
    rationale: 'Bounding technology format, health metric (sleep latency), and age group (13-17) lets the researcher synthesize comparable clinical trials, platform audits, and legal proposals cleanly.',
    wrongReasons: [
      'Tight scoping sharpens the debate rather than guaranteeing unanimous agreement among scholars.',
      'Focused AP Seminar questions still require weighing multiple competing stakeholder viewpoints.',
      'Narrowing scope makes peer-reviewed citation MORE targeted rather than optional.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'quest-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'In AP Seminar Performance Task 1, how does an individual student\'s IRR sub-question relate to the team\'s overarching research question?',
    answer: 'It isolates one specific disciplinary lens that feeds directly into the shared team question',
    distractors: [
      'It investigates an unrelated topic chosen solely for personal amusement',
      'It argues for the team\'s final solution before teammates finish researching',
      'It repeats the exact same sources and claims as every other teammate\'s paper',
    ],
    rationale: 'Each teammate\'s 1,200-word IRR explores a distinct lens (e.g., Ethical, Economic, Scientific) tied tightly to the shared team question so the later TMP can synthesize all lenses together.',
    wrongReasons: [
      'Unrelated individual topics break the collaborative foundation of Performance Task 1.',
      'The IRR remains objective and multi-perspective, reserving advocacy for the team TMP.',
      'Duplicating teammates\' lenses and sources wastes coverage and undermines team synergy.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'quest-1', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'Why is the question "Which renewable energy source is the absolute best in human history?" poorly suited for an AP Seminar paper?',
    answer: 'It relies on an undefined subjective superlative without geographic or evaluation criteria',
    distractors: [
      'Renewable energy engineering has no economic or environmental policy trade-offs',
      'AP Seminar prohibits researching scientific or technological topics in Performance Task 2',
      'Historical comparisons are disallowed when discussing modern infrastructure systems',
    ],
    rationale: 'Without defining "best" (cost per MWh, grid reliability, land footprint) or specifying a regional climate/grid context, "absolute best in history" cannot be evaluated rigorously.',
    wrongReasons: [
      'Renewable energy involves rich economic, environmental, and grid-reliability trade-offs.',
      'Scientific and technological topics are central AP Seminar lenses across all tasks.',
      'Historical context frequently enriches modern infrastructure and policy inquiries.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'quest-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student reading stimulus texts on resilience and urban architecture drafts four IWA questions. Which question establishes the strongest thematic link WITHOUT merely summarizing the stimulus?',
    answer: 'How effectively can Charleston zoning balance historic preservation with flood-resilient housing?',
    distractors: [
      'What are the three main points made by the author of Stimulus Source B about bridges?',
      'Which coastal city in the United States currently has the highest annual hotel tourism tax?',
      'Why is modern glass architecture universally uglier than nineteenth-century brick design?',
    ],
    rationale: 'The Charleston zoning question extends the stimulus theme of urban resilience into a fresh, debatable, real-world policy tension rather than summarizing a stimulus text or asking a trivia fact.',
    wrongReasons: [
      'Summarizing one stimulus author\'s points fails to build an original student-driven inquiry.',
      'Looking up a single tax rate is a closed factual question with no multi-perspective debate.',
      'Calling glass "universally uglier" is a subjective, non-researchable aesthetic opinion.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'quest-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'What is the primary role of the "context" paragraph opening an Individual Research Report (IRR) or Individual Written Argument (IWA)?',
    answer: 'Establish why the real-world problem matters now and frame the focused inquiry question',
    distractors: [
      'List every full bibliographic reference alphabetically before introducing the topic',
      'Attack opposing researchers personally to establish dramatic emotional momentum',
      'Summarize the entire body conclusion word for word so later paragraphs are optional',
    ],
    rationale: 'Effective contextualization situates the controversy in concrete current events, data, or institutional stakes so the audience immediately understands the significance of the research question.',
    wrongReasons: [
      'Full bibliographic references belong in the Works Cited or References section at the end.',
      'Academic writing relies on objective credibility rather than personal attacks on scholars.',
      'Context frames the inquiry while body paragraphs develop multi-source analysis and synthesis.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'quest-1', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'During Week 2 of research, a student realizes almost no peer-reviewed studies exist on their hyper-specific hometown ordinance passed two weeks ago. What is the best AP Seminar adjustment?',
    answer: 'Widen the scope slightly to comparable municipal ordinances with published outcome evaluations',
    distractors: [
      'Fabricate hypothetical survey statistics to fill the evidence gap in the literature',
      'Cite only anonymous social-media comments reacting to last week\'s town council meeting',
      'Abandon empirical evidence entirely and write a purely personal reflection essay',
    ],
    rationale: 'When a brand-new local ordinance lacks empirical evaluation yet, broadening scope to comparable cities with 3-5 years of peer-reviewed data restores feasibility while keeping the inquiry grounded.',
    wrongReasons: [
      'Fabricating data violates fundamental academic integrity and invalidates the paper.',
      'Anonymous social-media threads cannot replace rigorous scholarly and institutional evidence.',
      'AP Seminar requires evidence-based multi-perspective research rather than unsupported personal essays.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'quest-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Consider the research question: "How can U.S. rural counties reduce maternal-care deserts without bankrupting small community hospitals?" Why does the "without..." clause strengthen inquiry?',
    answer: 'It embeds an authentic real-world constraint that forces trade-off analysis',
    distractors: [
      'It turns the prompt into a simple factual lookup answered by one hospital budget sheet',
      'It removes all need to examine clinical outcomes or medical staffing shortages',
      'It biases the question against every federal or state healthcare grant program',
    ],
    rationale: 'Naming the fiscal solvency constraint immediately prevents naive "just spend unlimited money" proposals and pushes the student to weigh realistic policy trade-offs.',
    wrongReasons: [
      'Balancing clinical access against hospital solvency requires synthesizing multiple scholarly perspectives.',
      'Clinical outcomes and staffing remain central to evaluating any rural maternal-care policy.',
      'Recognizing budget constraints does not bias against grants; it invites testing grant feasibility.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'quest-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Which inquiry stem is LEAST likely to trap a student in a simplistic descriptive report without genuine debate?',
    answer: 'To what extent should state regulators mandate right-to-repair access for agricultural machinery?',
    distractors: [
      'What are the main mechanical components inside a modern GPS-guided combine harvester?',
      'When did farm equipment manufacturers first introduce onboard diagnostic software?',
      'How many bushels of corn did Iowa farms harvest during the 2022 growing season?',
    ],
    rationale: '"To what extent should..." opens genuine legal, economic, intellectual-property, and safety debates among farmers, manufacturers, and independent mechanics.',
    wrongReasons: [
      'Listing mechanical components yields a purely descriptive technical manual rather than an argument.',
      'Asking for a single historical date produces a one-sentence factual answer.',
      'Asking for annual harvest volume requires a single USDA lookup with zero competing perspectives.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'quest-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student interested in artificial reefs wants a question suitable for a 1,200-word Environmental-lens IRR. Which option fits both lens and word limit best?',
    answer: 'To what extent do vessel artificial reefs restore Gulf fish biomass versus altering marine ecosystems?',
    distractors: [
      'How have oceans shaped human civilization, trade, poetry, and cuisine over five millennia?',
      'Should coastal states build artificial reefs or invest that money in public schools instead?',
      'How many sunken ships currently rest on the floor of the Atlantic Ocean?',
    ],
    rationale: 'Focusing specifically on fish biomass versus ecosystem disruption in Gulf vessel reefs stays squarely inside the Environmental lens and fits a 1,200-word objective synthesis.',
    wrongReasons: [
      'Five millennia of ocean history and cuisine is wildly overbroad for a 1,200-word report.',
      'Pitting reefs against public schools leaves the Environmental lens and creates a false dilemma.',
      'Counting sunken ships is a closed descriptive statistic rather than an analytical inquiry.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'quest-1', difficulty: 'advanced', cognitiveProcess: 'evaluate',
    prompt: 'Why do AP Seminar rubrics evaluate whether a research question reflects "complexity" rather than mere "difficulty"?',
    answer: 'Complex questions involve competing legitimate values and evidence tensions rather than obscure facts',
    distractors: [
      'Complex questions must use specialized graduate jargon incomprehensible to general readers',
      'Complex questions require finding at least fifty obscure foreign-language manuscripts',
      'Complex questions avoid naming any specific population, location, or time frame',
    ],
    rationale: 'Complexity in AP Seminar arises from real-world tensions among stakeholders, trade-offs, and nuanced evidence — not from convoluted wording or trivia hunting.',
    wrongReasons: [
      'Clear, accessible academic prose is prized over opaque or unnecessary jargon.',
      'Quality and diversity of credible sources matter far more than hitting an arbitrary fifty-source quota.',
      'Specific bounding enhances rigor; vague unbounded questions reduce analytical quality.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'quest-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A student notices their draft IWA research question asks BOTH how prison literacy programs lower recidivism AND how European juvenile courts differ from U.S. courts. What revision is needed?',
    answer: 'Split out the unrelated European juvenile-court clause to maintain one unified line of inquiry',
    distractors: [
      'Add a third question about corporate tax law to expand perspective count further',
      'Keep both unrelated questions and write two separate 1,000-word essays back to back',
      'Remove all mention of recidivism data to make the paper shorter and simpler',
    ],
    rationale: 'A double-barreled question splits focus across two distinct inquiries; trimming to one coherent policy question preserves a cohesive 2,000-word line of reasoning.',
    wrongReasons: [
      'Adding a third unrelated topic compounds fragmentation rather than building coherent synthesis.',
      'An IWA must advance one unified argument rather than gluing two separate mini-essays together.',
      'Recidivism data is core empirical evidence for evaluating prison literacy outcomes.',
    ],
  },

  // Topic 1.2 (13 items)
  {
    unit: 1, topicId: '1.2', practiceId: 'quest-1', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'A student searching an academic database gets 18,000 hits for `urban heat` and wants ONLY articles discussing both urban heat AND tree canopy. Which Boolean operator narrows the query cleanly?',
    answer: '"urban heat" AND "tree canopy"',
    distractors: ['"urban heat" OR "tree canopy"', '"urban heat" NOT "tree canopy"', 'urban heat tree canopy (without quotes)'],
    rationale: 'Quotation marks lock exact phrases and AND requires BOTH concepts to appear in every returned record, sharply narrowing 18,000 broad hits to relevant studies.',
    wrongReasons: [
      'OR broadens results by returning articles mentioning either phrase alone, increasing noise.',
      'NOT excludes articles mentioning tree canopy, removing the exact studies the student wants.',
      'Omitting quotes and operators matches scattered individual words like "tree" or "heat" separately.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'quest-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In an EBSCO or JSTOR search on adolescent sleep, what does the truncation operator `adolescen*` accomplish?',
    answer: 'Matches all word endings sharing that root (adolescent, adolescents, adolescence)',
    distractors: [
      'Excludes every article containing the word adolescent from search results',
      'Restricts search results strictly to peer-reviewed articles published after 2020',
      'Forces the database to search only article footnotes rather than titles or abstracts',
    ],
    rationale: 'The asterisk (*) wildcard/truncation retrieves variant word forms sharing the stem `adolescen-`, preventing missed scholarly papers that use "adolescence" instead of "adolescent."',
    wrongReasons: [
      'Excluding terms requires the NOT operator rather than an asterisk wildcard.',
      'Date and peer-review filters are set via sidebar limiters, not word truncation.',
      'Truncation expands word-ending matching across searched fields rather than restricting to footnotes.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'A student finds a viral news summary claiming "New Stanford Study Proves Four-Day Workweeks Double Productivity." What is the most rigorous next research step?',
    answer: 'Locate and read the original peer-reviewed study directly to verify methods and exact findings',
    distractors: [
      'Cite the viral headline directly because Stanford is a prestigious university name',
      'Copy the news summary\'s three bullet points without checking sample size or industry',
      'Discard the topic entirely because news outlets never cover real academic research',
    ],
    rationale: 'Secondary media headlines often exaggerate effect sizes or drop crucial scope caveats; reading the primary study verifies sample size, industry context, and exact statistical outcomes.',
    wrongReasons: [
      'University prestige never substitutes for verifying whether the media summary accurately represented the study.',
      'Copying secondary bullet points risks repeating misquoted metrics and ignores methodological limits.',
      'Media stories can be useful discovery leads once traced back to the original peer-reviewed source.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'quest-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'What is "backward citation chaining" during scholarly literature retrieval?',
    answer: 'Mining a strong article\'s bibliography to locate foundational earlier studies',
    distractors: [
      'Listing reference entries in reverse alphabetical order from Z to A',
      'Deleting older citations from a draft paper after reaching the word limit',
      'Using Google Scholar to find newer articles that quote a classic study',
    ],
    rationale: 'Backward citation chaining follows an anchor article\'s reference list backward in time to uncover the seminal theories, datasets, and debates that shaped the field.',
    wrongReasons: [
      'Standard bibliographies always alphabetize entries from A to Z, never backward.',
      'Deleting references without removing their cited claims creates uncited plagiarism.',
      'Tracking newer articles that cite an anchor study is FORWARD citation tracking, not backward chaining.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'quest-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Which of the following is a PRIMARY source for an AP Seminar investigation of the 1990 Americans with Disabilities Act (ADA) transit provisions?',
    answer: 'The 1990 congressional floor testimony and enacted statutory text of the ADA',
    distractors: [
      'A 2024 university textbook chapter summarizing disability rights history',
      'An encyclopedia overview entry describing key milestones of civil rights law',
      'A 2023 podcast episode interviewing a historian about twentieth-century transit',
    ],
    rationale: 'Original congressional testimony and enacted statutory text are firsthand contemporaneous artifacts created at the time of the event — primary sources.',
    wrongReasons: [
      'A 2024 textbook synthesizes and interprets earlier records, making it a secondary source.',
      'An encyclopedia overview compiles broad summaries from secondary scholarship (tertiary source).',
      'A modern podcast commentary interprets past events retrospectively rather than serving as a 1990 primary record.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'A student assumes a policy white paper hosted on a `.org` website is automatically unbiased and peer-reviewed. Why is this assumption flawed?',
    answer: 'Any advocacy group, lobby, or nonprofit can register a `.org` domain without peer review',
    distractors: [
      'The `.org` domain is reserved strictly for commercial e-commerce retailers',
      'Peer-reviewed academic journals are legally barred from using `.org` domains',
      'Only personal high-school blogs are permitted to purchase `.org` web addresses',
    ],
    rationale: 'Top-level domains like `.org` carry no peer-review gate; researchers must verify publisher identity, funding disclosures, editorial review standards, and cited evidence directly.',
    wrongReasons: [
      'Commercial retailers primarily use `.com`, though `.org` is open to nonprofits and lobbies alike.',
      'Some reputable scholarly societies and public institutions do use `.org`, so domain alone neither proves nor disproves rigor.',
      'Organizations of all types — not just personal blogs — register `.org` websites.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'quest-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A researcher studying "grid-scale battery storage" gets hundreds of irrelevant hits about smartphone batteries. Which Boolean refinement removes that clutter cleanly?',
    answer: '"grid-scale" AND "battery storage" NOT "smartphone"',
    distractors: [
      '"grid-scale" OR "battery storage" OR "smartphone"',
      '"grid-scale" NOT "battery storage" AND "smartphone"',
      'battery storage grid smartphone (unquoted keywords)',
    ],
    rationale: 'Combining exact phrases with AND while excluding grouped mobile synonyms via `NOT ("smartphone" OR "cellphone")` filters out consumer-device noise cleanly.',
    wrongReasons: [
      'Using OR with smartphone actively pulls in MORE smartphone hits instead of excluding them.',
      'Placing NOT before battery storage removes the core research subject while requiring smartphone.',
      'Listing unquoted keywords including smartphone forces results to match smartphone articles.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'quest-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'What essential function does "double-blind peer review" perform before an empirical study is published in a scholarly journal?',
    answer: 'Independent domain experts evaluate methodology and claims anonymously before publication',
    distractors: [
      'Journal editors rewrite the authors\' data to guarantee statistically significant outcomes',
      'Two readers proofread spelling only without checking experimental design or statistics',
      'The authors pay a public vote of general website visitors to approve the paper',
    ],
    rationale: 'In double-blind peer review, neither authors nor expert reviewers know each other\'s identities, reducing prestige bias while subjecting methods, data analysis, and claims to specialist scrutiny.',
    wrongReasons: [
      'Altering data to force significance is scientific misconduct, the exact opposite of peer review.',
      'Peer reviewers scrutinize methodology, controls, literature grounding, and logic — not merely spelling.',
      'Peer review relies on credentialed subject-matter experts, not open public website polling.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'quest-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'When evaluating search results for an inquiry on fast-evolving generative AI watermarking policies (2024-2026), which retrieval filter is MOST crucial alongside peer review?',
    answer: 'Limiting publication date range to recent years while tracking current regulatory drafts',
    distractors: [
      'Restricting results exclusively to books printed before 2010 for historical stability',
      'Excluding all government policy agencies and technical standards bodies',
      'Searching only single-word queries to maximize total hit count above one million',
    ],
    rationale: 'For rapidly changing technical and regulatory issues, Currency is vital; date filters paired with current standards bodies (e.g., NIST) prevent relying on obsolete pre-2022 capabilities.',
    wrongReasons: [
      'Books printed before 2010 predate modern generative watermarking systems entirely.',
      'Government and standards-body reports are primary authorities on emerging regulatory policy.',
      'Maximizing raw hit counts floods the researcher with irrelevant noise instead of targeted evidence.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why is a peer-reviewed systematic review or meta-analysis especially valuable early in AP Seminar research?',
    answer: 'It synthesizes findings across many independent studies and highlights consensus gaps',
    distractors: [
      'It replaces the need to cite any other source throughout an entire 2,000-word IWA',
      'It guarantees that every included individual study had zero methodological flaws',
      'It reports only dramatic personal anecdotes without quantitative measurements',
    ],
    rationale: 'A systematic review or meta-analysis aggregates multiple independent trials, revealing overall trends, heterogeneity across contexts, and unresolved scholarly debates cleanly.',
    wrongReasons: [
      'An IWA still requires synthesizing diverse perspectives and primary/stakeholder sources beyond one review.',
      'Meta-analyses explicitly assess varying study quality and can suffer publication bias if poorly screened.',
      'Meta-analyses specialize in systematic quantitative aggregation rather than isolated anecdotes.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'quest-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'In academic research databases, what is the practical advantage of using controlled subject headings (thesaurus descriptors) instead of free-text keywords alone?',
    answer: 'Captures all articles indexed under a standardized concept regardless of varied author phrasing',
    distractors: [
      'Automatically writes APA reference citations directly inside the student\'s essay body',
      'Eliminates all articles that disagree with the researcher\'s working hypothesis',
      'Guarantees every retrieved PDF is shorter than three pages for quick skimming',
    ],
    rationale: 'Librarians tag articles with uniform subject descriptors (e.g., MeSH in PubMed or ERIC descriptors), unifying synonyms so searches retrieve relevant papers even when titles use different jargon.',
    wrongReasons: [
      'Controlled vocabulary improves retrieval precision rather than drafting essay citations automatically.',
      'Subject descriptors retrieve ALL viewpoints indexed under that concept, not one favored side.',
      'Article length is completely independent of controlled subject indexing.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'A student cites Wikipedia directly in their IRR bibliography for definitions of carbon credits. Why should the student revise this source choice?',
    answer: 'Encyclopedias are tertiary tools; trace their footnotes to primary and scholarly sources instead',
    distractors: [
      'Wikipedia is banned from ever being read even during informal background brainstorming',
      'Tertiary encyclopedias are always 100% factually wrong on every basic concept',
      'Carbon markets have no scholarly economics or environmental policy literature available',
    ],
    rationale: 'Tertiary reference sites help orient early background reading and point toward primary citations, but scholarly AP Seminar bibliographies must cite authoritative primary and peer-reviewed sources directly.',
    wrongReasons: [
      'Reading an encyclopedia briefly to map basic terminology and follow its references is fine as an early step.',
      'The issue is lack of stable peer-reviewed authorship and primary authority, not 100% inaccuracy.',
      'Carbon credit markets have extensive peer-reviewed economics and environmental agency literature.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'quest-1', difficulty: 'advanced', cognitiveProcess: 'apply',
    prompt: 'While researching algorithmic bail assessments, a student finds a widely cited 2016 investigative report. How does "forward citation tracking" strengthen their 2026 IWA?',
    answer: 'Uncovers newer peer-reviewed audits, rebuttals, and rulings updating the 2016 report',
    distractors: [
      'Finds older nineteenth-century legal treatises that inspired the 2016 journalists',
      'Replaces the 2016 report\'s publication year with 2026 to make it appear newer',
      'Removes any later study that critiques the 2016 report\'s statistical metrics',
    ],
    rationale: 'Forward citation tracking ("Cited by" tools in Google Scholar or Web of Science) uncovers the subsequent decade of scholarly replications, statistical critiques, and legal updates.',
    wrongReasons: [
      'Locating older predecessor works is backward citation chaining, not forward tracking.',
      'Falsifying a publication year is an academic integrity violation.',
      'Discovering later critiques is the exact scholarly strength of forward citation tracking.',
    ],
  },

  // Topic 1.3 (13 items)
  {
    unit: 1, topicId: '1.3', practiceId: 'quest-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'A team studies autonomous delivery vehicles across four lenses: Economic, Legal/Political, Environmental, and Ethical. Which teammate owns the ETHICAL lens?',
    answer: 'The student examining moral responsibility, pedestrian safety priorities, and algorithmic liability fairness',
    distractors: [
      'The student modeling warehouse operating cost per delivered parcel in suburban zip codes',
      'The student calculating tailpipe versus lithium-battery lifecycle carbon emissions',
      'The student comparing municipal sidewalk speed ordinances across three state codes',
    ],
    rationale: 'Moral duties, fairness in life-safety trade-offs, and ethical accountability belong squarely inside the Ethical lens.',
    wrongReasons: [
      'Operating cost per delivered parcel belongs to the Economic lens.',
      'Lifecycle battery and tailpipe emissions belong to the Environmental lens.',
      'Comparing municipal statutes across states belongs to the Political/Legal lens.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Read the mini-excerpt: "Expanding high-speed rail will only succeed if commuters abandon personal cars entirely, yet Americans culturally prize highway independence above all else." What hidden assumption underpins this claim?',
    answer: 'High-speed rail requires total car abandonment rather than serving intercity trips alongside cars',
    distractors: [
      'Railroads were invented before automobiles in nineteenth-century Europe',
      'Highway paving budgets are funded partially through federal fuel taxes',
      'Commuter preferences can be measured through regional transit ridership surveys',
    ],
    rationale: 'The author assumes an all-or-nothing premise — that rail succeeds ONLY if drivers give up cars totally — ignoring hybrid travel where drivers use rail for 200-500 mile corridors.',
    wrongReasons: [
      'The chronological invention order of rail and cars is an uncontroversial historical fact.',
      'Fuel tax funding is not mentioned or assumed anywhere in the mini-excerpt.',
      'Survey measurability is a methodological fact, not an unstated ideological assumption here.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'quest-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'How can two researchers investigating public-park user fees BOTH operate inside the Economic lens while representing contrasting PERSPECTIVES?',
    answer: 'One highlights municipal fee revenue while another documents regressive visitor barriers',
    distractors: [
      'One examines park budgets while the other examines native wildflower pollination cycles',
      'Both researchers cite the exact same municipal comptroller memo praising higher fees',
      'One writes in APA citation style while the other formats references in Chicago style',
    ],
    rationale: 'Revenue sustainability and distributive affordability are both squarely Economic questions, yet they represent opposing stakeholder perspectives inside that single lens.',
    wrongReasons: [
      'Wildflower pollination shifts out of the Economic lens into the Environmental/Scientific lens.',
      'Citing the identical memo with identical conclusions offers one perspective, not contrasting ones.',
      'Citation formatting style is a documentation convention, not a stakeholder perspective.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'quest-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why does viewing a contemporary controversy — such as vaccine hesitancy — through the HISTORICAL lens deepen inquiry beyond the Scientific lens alone?',
    answer: 'It shows how past medical abuses and campaigns shaped public institutional trust',
    distractors: [
      'It replaces clinical trial efficacy data with nineteenth-century medical theories',
      'It proves that modern immunology findings are purely cultural opinions',
      'It narrows the paper strictly to memorizing dates of past epidemics without analysis',
    ],
    rationale: 'Historical context illuminates legacy roots of institutional distrust and past communication successes/failures that clinical efficacy numbers alone cannot explain.',
    wrongReasons: [
      'The Historical lens complements clinical science rather than discarding modern efficacy data.',
      'Studying social history of trust does not invalidate empirical immunological evidence.',
      'Analytical historical inquiry connects past patterns to present causes rather than listing dates.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'quest-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student initially asks: "Why do remote workers feel isolated?" After reading three organizational studies showing mixed outcomes depending on caregiving status and housing size, how should the student refine the inquiry?',
    answer: 'Reframe to ask how flexibility and household context shape remote workers\' social well-being',
    distractors: [
      'Delete the three mixed-outcome studies so the original isolation assumption stays untouched',
      'Keep the exact original question and ignore every study finding positive remote-work well-being',
      'Switch topics completely to an unrelated question about commercial elevator safety',
    ],
    rationale: 'Iterative inquiry refinement responds honestly to emerging evidence by removing the presupposition of universal isolation and incorporating key mediating variables.',
    wrongReasons: [
      'Deleting disconfirming studies introduces severe cherry-picking bias and weakens synthesis.',
      'Ignoring positive findings produces a one-sided, flawed argument vulnerable to immediate counter-evidence.',
      'Mixed evidence signals a rich, complex AP Seminar topic rather than a reason to abandon it.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Which AP Seminar lens most directly investigates how emerging technologies — such as brain-computer interfaces — might reshape labor markets and governance twenty years ahead?',
    answer: 'Futuristic lens',
    distractors: ['Historical lens', 'Artistic/Aesthetic lens', 'Linguistic/Philological lens'],
    rationale: 'The Futuristic lens examines trajectory modeling, long-term scenario forecasting, and anticipatory governance for emerging social and technological shifts.',
    wrongReasons: [
      'The Historical lens analyzes past precedents and evolution rather than 20-year projections.',
      'An aesthetic lens focuses on artistic form and expression rather than future labor forecasting.',
      'Linguistic analysis focuses on language structure rather than forward technology governance.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'quest-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'A researcher investigating museum ticket pricing examines how pricing influences working-class attendance and neighborhood cultural identity. Which lens primarily frames this focus?',
    answer: 'Cultural and Social lens',
    distractors: ['Scientific and Technological lens', 'Environmental lens', 'Geological lens'],
    rationale: 'Community belonging, demographic participation, and shared cultural identity sit squarely within the Cultural and Social lens.',
    wrongReasons: [
      'The Scientific/Technological lens examines empirical STEM mechanisms rather than cultural participation.',
      'The Environmental lens evaluates ecological footprints and ecosystems rather than museum demographics.',
      'Geology is not one of the eight AP Seminar disciplinary lenses.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Read the mini-excerpt: "Because public-school coding classes boost tech-sector wages, every high school should replace foreign-language electives with computer science." What unspoken value assumption drives this proposal?',
    answer: 'Tech-sector wage maximization outweighs linguistic, civic, and cultural education goals',
    distractors: [
      'Computer science courses require desktop hardware and trained instructors',
      'Foreign-language departments currently enroll students across grades 9-12',
      'Wage differentials between occupations can be estimated by labor bureaus',
    ],
    rationale: 'Proposing to replace language electives solely on tech-wage grounds assumes utilitarian earnings optimization should override intercultural literacy and cognitive breadth.',
    wrongReasons: [
      'Hardware and staffing needs are practical implementation facts rather than the core value premise.',
      'Current enrollment facts are descriptive baseline conditions rather than hidden value assumptions.',
      'Labor-bureau wage measurement is a neutral methodological fact rather than a value judgment.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'quest-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student exploring desalination plants for coastal California wants to ensure authentic multi-lens breadth. Which pairing brings two genuinely distinct lenses into productive tension?',
    answer: 'Environmental lens (brine marine impacts) paired with Economic lens (water cost per acre-foot)',
    distractors: [
      'Comparing two marine biologists who both oppose coastal brine discharge',
      'Comparing two municipal water engineers who both favor identical reverse-osmosis membranes',
      'Comparing two news headlines reporting the exact same rainfall total in Los Angeles',
    ],
    rationale: 'Pairing ecological brine-toxicity impacts against economic drought-insurance pricing places two distinct disciplinary lenses in direct analytical tension.',
    wrongReasons: [
      'Two marine biologists sharing the exact same opposition represent one lens and one viewpoint.',
      'Two engineers agreeing on membrane design represent technical consensus, not multi-lens tension.',
      'Repeating an identical rainfall figure introduces neither a second lens nor a competing perspective.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why is examining the LOCAL versus GLOBAL context crucial when researching plastic-bag bans?',
    answer: 'Waste infrastructure, climate, and substitute-bag reuse habits vary sharply across regions',
    distractors: [
      'Because peer-reviewed chemistry journals forbid mentioning municipal ordinances',
      'Because plastic polymers change their molecular formula across national borders',
      'Because global averages always predict exact outcomes inside every single small town',
    ],
    rationale: 'Life-cycle analyses show cotton or thick plastic substitutes outperform thin bags only when reuse rates and recycling streams match local behavior and municipal waste systems.',
    wrongReasons: [
      'Environmental journals routinely study municipal ordinances alongside national laws.',
      'Polymer chemistry stays physically invariant; what varies is human usage and waste infrastructure.',
      'Global averages frequently mask dramatic local divergences in infrastructure and consumer habits.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'quest-1', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'A student says, "My two lenses are Pro-Nuclear and Anti-Nuclear." Why will an AP Seminar teacher ask the student to revise this framing?',
    answer: 'Pro and Anti are binary stances, not disciplinary lenses that reveal underlying dimensions of the issue',
    distractors: [
      'Nuclear energy has zero political, environmental, or economic dimensions worth debating',
      'AP Seminar forbids acknowledging that people disagree on energy policy',
      'Students are only permitted to use a single disciplinary lens across the entire course',
    ],
    rationale: 'Disciplinary lenses (Environmental, Economic, Ethical, Political/Legal, Scientific) uncover WHY stakeholders disagree, whereas "pro/anti" flattens complex trade-offs into crude cheerleading.',
    wrongReasons: [
      'Nuclear power is a classic multi-lens AP Seminar topic spanning safety, carbon, waste, and cost.',
      'Exploring disagreement is central to AP Seminar — through structured lenses and perspectives.',
      'Both the IWA and TMP require synthesizing across multiple lenses and perspectives.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'quest-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'When mapping assumptions during early inquiry on wearable workplace fitness trackers, which question best exposes an unexamined ethical assumption?',
    answer: 'Is employee biometric consent truly voluntary when tied to insurance discounts?',
    distractors: [
      'How many grams does a standard Bluetooth wrist step-counter weigh?',
      'Which battery chemistry powers most commercial smartwatches sold this year?',
      'What color watchbands sell fastest during holiday retail promotions?',
    ],
    rationale: 'Testing whether financial insurance penalties undermine genuine employee consent exposes a deep unstated ethical assumption baked into corporate wellness programs.',
    wrongReasons: [
      'Device weight is a minor physical specification unrelated to ethical assumptions.',
      'Battery chemistry is a hardware detail rather than an unexamined ethical premise.',
      'Holiday watchband colors are trivial marketing trivia with zero ethical bearing.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'quest-3', difficulty: 'advanced', cognitiveProcess: 'evaluate',
    prompt: 'How does exploring a problem through the POLITICAL AND LEGAL lens differ most sharply from exploring it through the ETHICAL lens?',
    answer: 'Political/Legal evaluates statutes and jurisdiction; Ethical evaluates moral duties and justice',
    distractors: [
      'Political/Legal ignores all written statutes while Ethical focuses solely on court precedents',
      'Political/Legal applies only to federal treaties while Ethical applies only to personal hobbies',
      'Political/Legal forbids citing scholarly journals while Ethical forbids citing real-world cases',
    ],
    rationale: 'An action can be legally permissible yet ethically contested (or morally desirable yet constitutionally blocked); separating legal jurisdiction from ethical justice clarifies policy trade-offs.',
    wrongReasons: [
      'This reverses both lenses: statutes and court precedents anchor Political/Legal analysis.',
      'Both lenses operate across local, national, and global institutional policies.',
      'Both lenses draw rigorously on peer-reviewed scholarship and real-world case studies.',
    ],
  },

  // ===================== UNIT 2: UNDERSTAND AND ANALYZE (40 items) =====================
  // Topic 2.1 (14 items)
  {
    unit: 2, topicId: '2.1', practiceId: 'quest-2', difficulty: 'foundation', cognitiveProcess: 'analyze',
    prompt: 'Read the mini-excerpt: "Museums have long digitized collections to widen public access. Yet raw online catalogs rarely engage first-time visitors without guided storytelling. Therefore, mid-sized museums should pair open digital archives with interactive audio micro-tours designed alongside local educators." What is the author\'s main claim?',
    answer: 'Mid-sized museums should pair open digital archives with educator-built audio micro-tours',
    distractors: [
      'Museums began photographing and digitizing artifact collections many years ago',
      'All physical museum galleries should close permanently in favor of online catalogs',
      'First-time visitors never enjoy viewing historical artifacts in person',
    ],
    rationale: 'The first two sentences establish context and problem; the concluding "Therefore..." sentence states the author\'s specific, actionable central claim.',
    wrongReasons: [
      'Past digitization history is background context opening the passage, not the main argument.',
      'The author argues for enhancing digital access alongside museums, never closing physical galleries.',
      'The excerpt critiques raw unguided catalogs, not in-person museum visits.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'quest-2', difficulty: 'foundation', cognitiveProcess: 'analyze',
    prompt: 'Read the mini-excerpt: "Although four-day school weeks trim district utility bills by roughly 2%, rural parents often face steeper childcare costs and younger readers show slight math declines unless instructional hours are preserved." Which word signals the author\'s key QUALIFIER?',
    answer: '"Unless" (conditioning outcomes on preserving instructional hours)',
    distractors: [
      '"Utility" (naming one category of district operational spending)',
      '"Roughly" (rounding the estimated percentage utility savings)',
      '"Rural" (identifying the geographic district setting)',
    ],
    rationale: 'The conditional qualifier "unless instructional hours are preserved" specifies the exact boundary condition under which academic declines occur, preventing an unqualified overgeneralization.',
    wrongReasons: [
      '"Utility" is a descriptive noun identifying an expense line rather than a logical qualifier.',
      '"Roughly" approximates a numeric figure rather than qualifying the core causal claim.',
      '"Rural" sets population scope, whereas "unless" establishes the decisive conditional boundary.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'quest-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Read the mini-excerpt: "Critics warn that open-office floor plans reduce deep concentration. Our acoustics lab measured a 19% rise in speech distraction in unzoned offices, yet teams with dedicated quiet pods matched private-office focus while keeping faster mentorship." What is the author\'s central thesis?',
    answer: 'Open offices hurt focus when unzoned, but adding dedicated quiet pods preserves both concentration and mentorship',
    distractors: [
      'Open-office floor plans always destroy productivity and must be demolished immediately',
      'Private walled offices eliminate every form of workplace mentorship and teamwork',
      'Speech distraction rises by 19% inside all commercial office buildings regardless of layout',
    ],
    rationale: 'The author qualifies the critique by contrasting unzoned open offices (19% distraction rise) against hybrid quiet-pod layouts that capture both focus and mentorship.',
    wrongReasons: [
      'The author explicitly shows quiet pods solve the focus deficit rather than demanding demolition.',
      'The excerpt notes faster mentorship in hybrid spaces without claiming private offices eliminate teamwork.',
      'The 19% distraction increase occurred specifically in UNZONED open offices, not all layouts.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'quest-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'In an inductive academic article, where does the author\'s complete main argument typically crystallize?',
    answer: 'Near the conclusion after building evidence and intermediate sub-claims step by step',
    distractors: [
      'Exclusively inside the copyright line at the bottom of the title page',
      'Strictly inside the very first sentence before any context or data appear',
      'Only inside the Works Cited list where sources are alphabetized',
    ],
    rationale: 'Inductive reasoning gathers observations, data, and sub-claims progressively before synthesizing them into the full thesis near the end — a common structure in EOC Part A passages.',
    wrongReasons: [
      'Publication metadata contains bibliographic details, never the author\'s thesis.',
      'Front-loading the full thesis in sentence one describes strict deductive organization, not inductive.',
      'A Works Cited list documents references rather than stating the author\'s argument.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'quest-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Read the mini-excerpt: "Expanding community composting hubs will not single-handedly solve municipal landfill capacity. Even so, diverting food scraps cuts potent methane leaks immediately while producing soil amendment for urban gardens." What is the primary purpose of the opening sentence?',
    answer: 'Qualify the scope of the claim upfront to pre-empt overstated expectations',
    distractors: [
      'Prove that community composting hubs waste public money and should be canceled',
      'Introduce an unrelated anecdote about commercial recycling trucks',
      'Commit a circular reasoning fallacy by repeating the conclusion twice',
    ],
    rationale: 'Conceding that composting alone will not solve total landfill capacity calibrates scope realistically before asserting its immediate methane and soil benefits.',
    wrongReasons: [
      'The second sentence ("Even so...") explicitly defends composting\'s high-value environmental benefits.',
      'No anecdote about commercial trucks appears anywhere in the excerpt.',
      'Setting a realistic boundary condition is thoughtful qualification, not circular reasoning.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'quest-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Which statement represents a DEBATABLE CLAIM rather than a verifiable background fact?',
    answer: 'Public libraries should prioritize evening digital-literacy workshops over expanding DVD collections',
    distractors: [
      'The city library system circulated 1.4 million physical items during fiscal year 2024',
      'Seven of ten branch libraries currently remain open past 7:00 p.m. on Wednesdays',
      'Digital audiobook checkouts rose 14% across county branches between 2022 and 2024',
    ],
    rationale: 'Recommending how libraries SHOULD allocate finite budgets among competing services is an arguable value/policy claim requiring evidence and reasoning.',
    wrongReasons: [
      'Total annual circulation is an empirically verifiable record from library logs.',
      'Evening branch operating hours are directly verifiable institutional facts rather than debatable policy claims.',
      'A recorded 14% checkout increase is an observable historical statistic, not a policy claim.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'quest-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Read the mini-excerpt: "Many transit planners treat speed as the sole metric of rail success. Yet commuter diaries reveal that predictable transfer timing and safe, well-lit station access drive daily adoption far more strongly than shaving four minutes off top track speed." What authorial purpose governs this passage?',
    answer: 'Redefine the core evaluation criterion used by transit planners to prioritize reliability and safety',
    distractors: [
      'Chronicle the biographical life story of nineteenth-century steam-locomotive inventors',
      'Persuade commuters to buy private electric SUVs instead of riding trains',
      'Report raw engineering equations for steel-wheel rail friction without policy comment',
    ],
    rationale: 'The author deliberately challenges an entrenched industry benchmark (top speed) and argues to replace it with rider-centered reliability and station safety.',
    wrongReasons: [
      'No historical biography of locomotive inventors appears anywhere in the passage.',
      'The passage seeks to increase daily rail adoption, not push riders into private SUVs.',
      'The passage advances a clear policy argument rather than presenting neutral friction equations.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'quest-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'How does a SUB-CLAIM function relative to the overarching MAIN ARGUMENT in an academic article?',
    answer: 'Advances one focused supporting claim that proves a piece of the thesis',
    distractors: [
      'Contradicts the author\'s main thesis accidentally without any resolution',
      'Lists raw survey numbers without making any assertion or judgment',
      'Appears strictly in the bibliography after the conclusion ends',
    ],
    rationale: 'Sub-claims break a complex thesis into modular, defensible logical steps — each backed by targeted evidence and linked directly into the overarching line of reasoning.',
    wrongReasons: [
      'A sub-claim supports the author\'s thesis; an opposing stance is a counterargument, not a sub-claim.',
      'Raw numbers are evidence; a sub-claim makes an arguable assertion supported by that evidence.',
      'Sub-claims structure the body sections of the argument, never the reference list.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'quest-2', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'On EOC Part A Prompt 1 ("Identify the author\'s argument, main idea, or thesis"), why does a student lose points if they write "The author argues about urban trees"?',
    answer: 'Naming a general topic fails to state the specific debatable position the author actually defends',
    distractors: [
      'EOC Part A Prompt 1 requires copying a three-sentence quotation verbatim instead of paraphrasing',
      'Urban forestry articles are never permitted as EOC Part A reading passages',
      'Students must write a five-paragraph essay for Prompt 1 alone before answering Prompt 2',
    ],
    rationale: 'Prompt 1 asks for the author\'s specific THESIS (what claim the author makes about urban trees and why), not a vague two-word subject label.',
    wrongReasons: [
      'Accurate paraphrasing in your own words shows comprehension far better than blind copying.',
      'Any real-world multidisciplinary nonfiction topic can appear on EOC Part A.',
      'Prompt 1 should be answered concisely and precisely (typically 1-3 sentences) so time remains for Prompts 2 and 3.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'quest-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Read the mini-excerpt: "When coastal resorts truck in dredged sand every three years, taxpayers subsidize temporary beaches that wash away in the next nor\'easter. Managed retreat grants — buying out flood-prone lots and restoring salt marshes — cost less over twenty years while buffering inland neighborhoods." Which statement best captures the author\'s implicit value priority?',
    answer: 'Long-term fiscal savings and marsh buffering outweigh short-term beach preservation',
    distractors: [
      'Immediate summer tourism revenue outweighs twenty-year taxpayer costs',
      'Coastal storms have ceased causing erosion along Atlantic shorelines',
      'Private resorts should expand concrete seawalls further into ocean marshes',
    ],
    rationale: 'Contrasting recurring 3-year subsidies against 20-year buyout savings and salt-marsh buffering shows the author values durable public cost-effectiveness and ecological protection.',
    wrongReasons: [
      'The excerpt critiques short-term beach replenishment rather than prioritizing summer resort profits.',
      'The passage explicitly notes beaches wash away repeatedly during coastal storms.',
      'The author advocates restoring salt marshes via managed retreat, not expanding concrete seawalls.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'quest-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'An economics essay opens with a vivid two-paragraph profile of a single bakery owner struggling with card-processing fees, then shifts in paragraph 3 to national fee-regulation data. What role does the opening profile serve?',
    answer: 'Humanizing illustrative framing introducing the real-world stakes of the upcoming policy thesis',
    distractors: [
      'Statistically representative proof of national small-business profit margins',
      'An irrelevant digression disconnected from the author\'s economic argument',
      'A formal methodological limitation disqualifying the national dataset in paragraph 3',
    ],
    rationale: 'Opening anecdotes concretize abstract economic policy for readers and frame the problem before systematic macro-level evidence substantiates the thesis.',
    wrongReasons: [
      'A single business profile cannot serve as statistically representative national proof.',
      'Card-processing fees at a bakery connect directly to the essay\'s fee-regulation focus.',
      'An illustrative opening does not invalidate the separate national dataset presented later.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'quest-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'What distinguishes a METHODOLOGICAL CRITIQUE essay from a straight POLICY ADVOCACY essay?',
    answer: 'A methodological critique audits how studies measure or infer findings rather than urging laws',
    distractors: [
      'A methodological critique avoids citing any published research studies altogether',
      'A policy advocacy essay never states a clear thesis or supporting claims',
      'A methodological critique relies solely on personal poetry and fictional stories',
    ],
    rationale: 'Methodological critiques audit sampling, metrics, or statistical inference in prior literature (arguing a widely cited consensus rests on weak measurement) rather than campaigning for a statute.',
    wrongReasons: [
      'Methodological critiques cite prior research intensively in order to audit its design.',
      'Policy advocacy essays center on an explicit thesis recommending institutional action.',
      'Methodological critiques are analytical scholarly texts grounded in research design standards.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'quest-2', difficulty: 'advanced', cognitiveProcess: 'analyze',
    prompt: 'Read the mini-excerpt: "Although AI medical scribes cut physician after-hours charting by 40%, clinics that adopt them without human verification audits risk propagating subtle medication-dosage hallucinations into patient records." How would stripping the opening "Although..." clause distort the author\'s main claim?',
    answer: 'It erases the efficiency concession and misreads a qualified warning as an outright ban',
    distractors: [
      'It would prove that physicians never experience burnout from evening charting',
      'It would increase the percentage of charting reduction from 40% to 80%',
      'It would change the topic from clinical records to hospital cafeteria supply chains',
    ],
    rationale: 'The author is NOT rejecting AI scribes wholesale; the "Although..." concession affirms a 40% efficiency gain while arguing specifically for mandatory human verification audits.',
    wrongReasons: [
      'Omitting the clause hides the 40% gain without disproving physician charting burnout.',
      'Dropping a rhetorical concession clause never alters the underlying empirical charting percentages.',
      'The clinical-record subject stays identical; what breaks is the nuance of the thesis.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'quest-2', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'When an article presents BOTH benefits and drawbacks of congestion pricing before concluding that "net gains justify adoption only if transit alternatives expand first," what type of claim is the conclusion?',
    answer: 'A conditional, qualified evaluative policy claim',
    distractors: [
      'A neutral non-committal refusal to take any position whatsoever',
      'An unqualified absolutist mandate permitting zero exceptions',
      'A purely descriptive historical timeline with no arguable stance',
    ],
    rationale: 'Stating that net gains justify adoption ONLY IF transit expands first takes a clear, defensible, conditionally qualified policy stance.',
    wrongReasons: [
      'The author clearly supports adoption once the transit prerequisite is met, rather than refusing a stance.',
      'The explicit "only if" clause qualifies the policy rather than making it absolutist.',
      'Evaluating whether net gains justify adoption is normative policy argumentation, not a timeline.',
    ],
  },

  // Topic 2.2 (13 items)
  {
    unit: 2, topicId: '2.2', practiceId: 'quest-2', difficulty: 'foundation', cognitiveProcess: 'analyze',
    prompt: 'An essay argues for later high-school start times in four steps: (1) adolescent melatonin shifts biologically later, (2) 7:30 a.m. bells cause chronic sleep loss, (3) sleep loss impairs driving safety and test focus, (4) shifting bells to 8:30 a.m. reduced teen crashes 16% in Seattle. How do Steps 1-4 build a strong line of reasoning?',
    answer: 'Each step builds causally (biology -> deficit -> harm -> remedy) straight to the thesis',
    distractors: [
      'Each paragraph introduces an unrelated anecdote with no logical links between sections',
      'Step 4 contradicts Step 1 by claiming biology has no effect on adolescent sleep',
      'Steps 1-3 merely repeat Step 4 verbatim using different synonyms',
    ],
    rationale: 'The sequence moves deductively and causally from biological mechanism to documented deficit, concrete harm, and real-world intervention outcome — a tight, unbroken line of reasoning.',
    wrongReasons: [
      'Every step directly builds on the preceding link rather than drifting into unrelated anecdotes.',
      'Step 4 confirms Step 1\'s biological mechanism by showing an 8:30 a.m. schedule lowers crashes.',
      'Each step adds distinct causal and empirical information rather than repeating the same point.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'quest-2', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'Read the mini-excerpt: "Public funding for municipal symphony orchestras is essential because classical music enriches civic culture. In fact, 84% of surveyed residents report listening to streaming music during their daily commute." What logical weakness breaks this line of reasoning?',
    answer: 'Irrelevant evidence: commute streaming fails to prove demand for live municipal symphonies',
    distractors: [
      'Circular citation: the excerpt quotes three different peer-reviewed symphony journals',
      'Excessive sample precision: reporting 84% is too exact to appear in academic prose',
      'False dilemma: the author demands abolishing all streaming services immediately',
    ],
    rationale: 'Listening to general streaming music (pop, podcasts, hip-hop) during a commute does not substantiate public funding specifically for live classical symphony orchestras — a classic evidence-relevance gap.',
    wrongReasons: [
      'No peer-reviewed symphony journals are cited in this two-sentence excerpt.',
      'Precise survey percentages are completely normal when relevant and methodologically sound.',
      'The excerpt never poses a binary choice or calls for abolishing music streaming services.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'quest-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In Toulmin and AP Seminar argument analysis, what exact job does the WARRANT (analytical commentary) perform?',
    answer: 'Explains the logical bridge connecting evidence directly to the claim',
    distractors: [
      'Lists the page number and publisher city of the cited scholarly journal',
      'Summarizes the author\'s childhood biography in the opening paragraph',
      'Replaces empirical evidence so writers never need to cite outside data',
    ],
    rationale: 'A warrant articulates HOW and WHY the cited evidence supports the claim, closing inferential leaps that readers might otherwise question.',
    wrongReasons: [
      'Page numbers and publishers belong to citation documentation rather than logical warrants.',
      'Author biography provides context/credentials rather than linking data to claims.',
      'Warrants connect evidence to claims; they never replace the need for credible evidence.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'quest-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A paragraph claims: "Mandatory financial-literacy courses lower young-adult credit-card delinquency." It then inserts a single quote from a bank executive saying "Saving early is smart," followed immediately by the next topic. What is missing?',
    answer: 'Empirical delinquency data and commentary linking classroom mandates to lower defaults',
    distractors: [
      'A second decorative cliché praising personal thrift from a fictional novel',
      'An unrelated paragraph explaining how paper currency is printed at federal mints',
      'A bibliography listing fifty websites never mentioned inside the paragraph',
    ],
    rationale: 'A generic platitude ("Saving early is smart") neither provides empirical proof of lower delinquency nor explains how mandatory coursework changes actual borrowing behavior.',
    wrongReasons: [
      'Adding another cliché still fails to provide empirical delinquency outcomes.',
      'Currency printing mechanics are completely irrelevant to credit-card delinquency claims.',
      'Uncited bibliography entries violate parity and add zero reasoning inside the paragraph.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'quest-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Read the mini-excerpt: "First, our audit shows rural broadband speeds lag urban averages by 65%. Second, telehealth clinics require steady upload bandwidth for video diagnostics. Consequently, federal rural-health grants fail unless paired with last-mile fiber subsidies." How does the transition "Consequently" function?',
    answer: 'Synthesizes the speed gap and bandwidth need into a logical policy conclusion',
    distractors: [
      'Signals a sharp rebuttal rejecting the accuracy of the rural broadband audit',
      'Introduces a humorous personal digression unrelated to telehealth policy',
      'Presents an isolated statistic without connecting it to previous premises',
    ],
    rationale: '"Consequently" marks deductive synthesis: Premise 1 (65% speed gap) + Premise 2 (telehealth requires upload bandwidth) logically compel the policy link between health grants and fiber subsidies.',
    wrongReasons: [
      'The final sentence builds directly ON the audit rather than rebutting it.',
      'The excerpt maintains formal policy reasoning with zero humor or digression.',
      'The final sentence draws a logical policy conclusion from both prior premises rather than dropping raw data.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'quest-2', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'An essay argues that electric ferries cut harbor pollution, spends three paragraphs detailing battery chemistry, and abruptly concludes in the final sentence that the city must raise bridge tolls 50%. What line-of-reasoning defect occurs?',
    answer: 'An unsupported logical leap introducing unargued bridge tolls only in the conclusion',
    distractors: [
      'Excessive counterargument concession weakening the ferry battery chemistry section',
      'Over-reliance on historical maritime treaties from the nineteenth century',
      'Insufficient technical explanation of how lithium-ion ferry batteries store charge',
    ],
    rationale: 'Jumping from environmental battery merits straight to a 50% bridge-toll hike without any economic sub-claim or revenue evidence leaves a massive gap in the line of reasoning.',
    wrongReasons: [
      'No counterargument or concession appears in the described essay structure.',
      'The essay focused on modern battery chemistry rather than historical maritime treaties.',
      'Three paragraphs already covered battery chemistry; the missing link is economic toll justification.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'quest-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In EOC Part A Question 2, why is noting a STRUCTURAL SHIFT (such as moving from problem diagnosis to refuting a popular counter-solution) valuable?',
    answer: 'It reveals how the author organizes sections to anticipate objections and build logic',
    distractors: [
      'It proves the author lost focus and forgot the main thesis midway through',
      'It allows the test-taker to skip analyzing the second half of the passage completely',
      'It focuses solely on counting commas and semicolon usage across paragraphs',
    ],
    rationale: 'Tracking intentional structural pivots (problem -> failed alternative -> viable solution) reveals the strategic architecture of the author\'s line of reasoning.',
    wrongReasons: [
      'Refuting a popular alternative strengthens focus and deepens the logical chain.',
      'A complete line-of-reasoning analysis must trace the argument through its conclusion.',
      'Line-of-reasoning analysis examines logical progression of claims, not punctuation counts.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'quest-2', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'Read the mini-excerpt: "Because apprenticeship graduates earn 18% more at age 24 than peers with only a high-school diploma, state education budgets should triple apprenticeship stipends immediately." What evidentiary gap should an analyst flag?',
    answer: 'Earnings gains alone do not prove tripling stipends is cost-effective or scalable',
    distractors: [
      'Age 24 is never studied by labor economists tracking early-career wages',
      'An 18% wage difference is mathematically impossible to calculate in dollars',
      'High-school graduation rates cannot be measured by state education departments',
    ],
    rationale: 'Even if the 18% wage gain is accurate, jumping straight to "triple stipends immediately" skips budget cost-benefit analysis and employer capacity constraints (sufficiency gap).',
    wrongReasons: [
      'Early-career earnings at age 24 are a standard labor-economics benchmark.',
      'Percentage wage premiums translate straightforwardly into concrete dollar earnings comparisons in labor data.',
      'State education agencies track high-school graduation data routinely every year.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'quest-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'What is the difference between evidence RELEVANCE and evidence SUFFICIENCY?',
    answer: 'Relevance tests direct connection to the claim; sufficiency tests whether proof matches claim scope',
    distractors: [
      'Relevance measures word count while sufficiency measures the font size of footnotes',
      'Relevance applies only to quotes while sufficiency applies only to bar graphs',
      'Relevance means agreeing with the reader while sufficiency means citing one blog post',
    ],
    rationale: 'A single relevant anecdote directly relates to a claim (high relevance) yet fails to substantiate a sweeping nationwide policy claim (low sufficiency).',
    wrongReasons: [
      'Both relevance and sufficiency are logical-evidentiary standards, unrelated to formatting.',
      'Both standards apply equally across statistical datasets, case studies, and textual testimony.',
      'Evidence quality never depends on audience agreement or reliance on a single blog.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'quest-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Read the mini-excerpt: "Supporters say automated speed cameras purely generate city revenue. However, a 5-year study across 40 school zones showed speeding fell 58% within six months — causing annual ticket revenue to drop sharply as drivers complied." How does the evidence function in the author\'s line of reasoning?',
    answer: 'Refutes the revenue-motive objection directly by showing compliance shrinks ticket collections',
    distractors: [
      'Concedes that speed cameras fail to change driver speeds near elementary schools',
      'Shifts the topic away from traffic safety toward municipal property-tax assessments',
      'Relies on an unverified personal rumor to dismiss empirical traffic audits',
    ],
    rationale: 'Showing that a 58% drop in speeding actually REDUCED ticket revenue turns the critics\' revenue accusation against itself and reinforces the safety thesis.',
    wrongReasons: [
      'A 58% speeding drop demonstrates strong safety compliance rather than failure.',
      'The evidence stays laser-focused on speed-camera safety and revenue mechanics.',
      'A 5-year 40-zone study is systematic empirical evidence rather than an unverified rumor.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'quest-2', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'When evaluating an author\'s use of an expert quotation in EOC Part A Question 3, which criterion matters MOST?',
    answer: 'Whether the quoted specialist has domain expertise and gives substantive reasoning',
    distractors: [
      'Whether the quotation is at least ten lines long to fill space on the page',
      'Whether the quoted person is famous in entertainment or professional sports',
      'Whether the quotation uses complicated Latin vocabulary regardless of topic',
    ],
    rationale: 'Credible expert testimony works when the authority\'s credentials match the exact subject and the quote contributes substantive insight or empirical synthesis.',
    wrongReasons: [
      'Long block quotes often bloat prose without adding stronger reasoning than concise attributed findings.',
      'Celebrity fame outside the relevant discipline commits the appeal-to-false-authority fallacy.',
      'Obscure vocabulary never substitutes for domain expertise and logical relevance.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'quest-2', difficulty: 'advanced', cognitiveProcess: 'analyze',
    prompt: 'An environmental historian links three sections: (1) nineteenth-century beaver trapping dried western floodplains, (2) modern wildfire maps show wet beaver-dam meadows resist burning, (3) state wildlife agencies should fund beaver reintroduction near drought-prone forests. What unifying logical thread connects Sections 1-3?',
    answer: 'Historical ecosystem baseline -> contemporary wildfire resilience evidence -> restoration policy',
    distractors: [
      'Personal memoir -> unrelated economic forecast -> critique of modern forestry tools',
      'Circular repetition of beaver trapping statistics without any contemporary application',
      'A chronology of fur-hat fashion trends disconnected from hydrology or fire safety',
    ],
    rationale: 'The line of reasoning moves purposefully from historical ecological cause (wetland loss) to empirical fire-resistance proof to actionable conservation policy.',
    wrongReasons: [
      'The essay is grounded in historical ecology and wildfire maps, not personal memoir.',
      'Section 2 and Section 3 directly extend the history into modern wildfire prevention policy.',
      'The focus is floodplain hydrology and fire resilience, not fashion history.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'quest-2', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'Read the mini-excerpt: "Because our downtown theater sold out all twelve performances of its autumn jazz series, residents clearly prefer jazz over classical symphonies." What logical flaw undermines this inference?',
    answer: 'Missing comparative baseline: jazz sales reveal nothing about symphony attendance',
    distractors: [
      'Twelve performances is an odd number that cannot be averaged cleanly',
      'Ticket sales are strictly qualitative feelings rather than countable numbers',
      'Jazz and symphonies are never performed in downtown municipal theaters',
    ],
    rationale: 'Concluding residents prefer A OVER B requires comparative evidence on B (symphony demand, hall sizes, ticket prices); observing A alone cannot justify a comparative preference claim.',
    wrongReasons: [
      'Twelve is an even count, and event count parity has nothing to do with comparative validity.',
      'Sold-out performance ticket counts represent concrete quantitative attendance records rather than feelings.',
      'Both genres routinely perform in municipal halls; the flaw is lacking comparison data.',
    ],
  },

  // Topic 2.3 (13 items)
  {
    unit: 2, topicId: '2.3', practiceId: 'quest-2', difficulty: 'foundation', cognitiveProcess: 'analyze',
    prompt: 'A software vendor emails a voluntary feedback link to customers and reports "94% of users love our new gradebook." Which methodological limitation most severely weakens generalizability?',
    answer: 'Voluntary-response (self-selection) bias from non-random respondents',
    distractors: [
      'Double-blind placebo masking hiding user reactions from analysts',
      'Excessively strict random stratification across all school districts',
      'Longitudinal multi-year tracking causing historical drift in scores',
    ],
    rationale: 'Opt-in surveys attract highly motivated respondents (often loyal fans or angry critics) and exclude silent majorities, preventing generalization to all users.',
    wrongReasons: [
      'No double-blind clinical masking occurred in an open email customer poll.',
      'Stratified random sampling would FIX selection bias rather than causing it.',
      'A single snapshot feedback email is cross-sectional rather than multi-year longitudinal.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'quest-2', difficulty: 'foundation', cognitiveProcess: 'analyze',
    prompt: 'A study finds that elementary schools with larger libraries also record higher fifth-grade reading scores, and a columnist declares "Buying more library books automatically raises reading scores." What core validity rule does the columnist violate?',
    answer: 'Treating correlation as causation while ignoring confounders like district wealth',
    distractors: [
      'Using randomized controlled trials where observational surveys were required',
      'Failing to convert fifth-grade reading scores into alphabetical letter grades',
      'Assuming larger libraries have fewer physical shelves than smaller libraries',
    ],
    rationale: 'Affluent districts often fund BOTH larger libraries AND smaller class sizes, tutoring, and home-book access; observational correlation alone cannot isolate books as the sole cause.',
    wrongReasons: [
      'An RCT would actually STRENGTHEN causal inference rather than violating validity.',
      'Numeric reading scales are valid research metrics without letter-grade conversion.',
      'The logical error involves causal confounding, not physical shelf geometry.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'A nutrition trial recruits 200 adults to test a strict low-sodium diet over 12 months, but 110 participants drop out before month 6 — mainly those who found the meals unpalatable or saw no blood-pressure drop. What methodological bias distorts the final 12-month results?',
    answer: 'Differential attrition (survivorship) bias among remaining completers',
    distractors: [
      'Instrument calibration drift in digital blood-pressure cuffs',
      'Peer-review publication delay shortening the follow-up window',
      'Simple random assignment imbalance occurring at month zero',
    ],
    rationale: 'When 55% of participants drop out selectively — especially non-responders — analyzing only the 90 remaining completers artificially inflates apparent diet effectiveness (attrition bias).',
    wrongReasons: [
      'The distortion stems from selective participant dropouts, not hardware cuff drift.',
      'Journal publication timing occurs after data collection ends and does not cause participant dropout.',
      'Baseline assignment occurred at month zero, whereas the flaw arose during months 1-6 dropouts.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'quest-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Two researchers report wildly different "urban homelessness" counts for the same county because Study A counts only people in emergency shelters on one winter night, while Study B includes families doubled up in temporary motels across a full year. What methodological factor explains the gap?',
    answer: 'Different operational definitions and measurement timeframes',
    distractors: [
      'Deliberate arithmetic fraud in adding single-column county integers',
      'Failure of Study A to translate English survey questions into Latin',
      'Identical sampling rules applied to two different continents',
    ],
    rationale: 'How a variable is operationally defined (point-in-time sheltered count vs. annual housing-instability count) dramatically shifts reported numbers; comparing studies requires checking definitions first.',
    wrongReasons: [
      'Divergent counts here stem from legitimate definitional differences rather than arithmetic fraud.',
      'Language translation is unrelated to shelter-only versus motel-inclusive counting criteria.',
      'Both studies explicitly measured the exact same county rather than different continents.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'quest-2', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'Why is a randomized controlled trial (RCT) generally stronger for proving a causal intervention effect than an observational cohort comparison?',
    answer: 'Random assignment balances known and unknown confounders across treatment and control groups',
    distractors: [
      'RCTs allow participants to choose whichever treatment group sounds most appealing',
      'RCTs never require ethical consent or control-group comparison benchmarks',
      'RCTs always study entire national populations so sample size is infinite',
    ],
    rationale: 'Randomly assigning subjects distributes unmeasured confounders (motivation, prior health, income) evenly on average, isolating the treatment\'s true causal impact.',
    wrongReasons: [
      'Letting participants self-select destroys randomization and introduces severe selection bias.',
      'RCTs strictly require both ethical informed consent and a comparison control arm.',
      'RCTs typically use finite, bounded samples and still face external-validity questions.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A sleep researcher asks teenagers to estimate from memory how many minutes they spent on phones after 11:00 p.m. over the past month. Which measurement limitation should an AP Seminar analyst highlight?',
    answer: 'Self-report recall and social-desirability bias versus objective device logs',
    distractors: [
      'Hardware overheating errors from laboratory polysomnography sensors',
      'Excessive objectivity eliminating adolescent voices from the study',
      'Statistical over-reliance on double-blind pharmaceutical controls',
    ],
    rationale: 'Retrospective self-reports over a full month are prone to memory inaccuracy and under-reporting socially frowned-upon habits; passive screen-time logs provide far higher measurement validity.',
    wrongReasons: [
      'The study relied on memory questionnaires rather than physical sleep-lab sensors.',
      'Retrospective self-report questionnaires suffer from memory subjectivity rather than excessive objectivity.',
      'No pharmaceutical control group was used in this observational questionnaire.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'quest-2', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'A 6-week pilot of a math-tutoring app in one affluent suburban high school (n = 38) reports a 9-point quiz jump. Which TWO limitations most restrict using this pilot to mandate the app statewide?',
    answer: 'Small non-representative single-school sample and brief 6-week follow-up window',
    distractors: [
      'Excessively long multi-year tracking and overly diverse rural-urban enrollment',
      'Lack of a catchy marketing slogan and absence of colorful app animations',
      'Inclusion of numeric quiz scores instead of anonymous parent opinions',
    ],
    rationale: 'Generalizing from 38 affluent suburban students over 6 weeks to an entire diverse state risks severe external-validity failure and misses whether gains fade after 6 months (novelty effect).',
    wrongReasons: [
      'Six weeks at one suburban school is too SHORT and too HOMOGENEOUS, the opposite of this distractor.',
      'Marketing slogans and animations have zero bearing on empirical educational validity.',
      'Objective quiz scores are more rigorous than informal opinions; the flaw is sample scope and duration.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'quest-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In an observational study, researchers find that patients taking a daily vitamin have lower heart-disease rates, yet also exercise twice as often and smoke far less than non-users. What is the technical term for exercise and smoking here?',
    answer: 'Confounding variables',
    distractors: ['Dependent outcome variables', 'Placebo blinding controls', 'Double-blind peer reviewers'],
    rationale: 'Variables correlated with both the exposure (vitamin use) and outcome (heart disease) confound the relationship, making the vitamin appear protective even if lifestyle drives the benefit.',
    wrongReasons: [
      'Heart-disease rate is the dependent outcome variable, whereas exercise and smoking are confounders.',
      'Observational cohort studies do not assign treatments and therefore lack placebo blinding controls.',
      'Peer reviewers evaluate manuscripts after completion and are not study variables.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'quest-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'What is "external validity" (generalizability) in empirical research evaluation?',
    answer: 'How accurately study findings generalize across different populations and real-world settings',
    distractors: [
      'Whether the journal\'s cover design is printed in full color by an external press',
      'Whether the math calculations inside Table 1 contain zero rounding errors',
      'Whether the researchers worked inside a locked basement laboratory with zero windows',
    ],
    rationale: 'External validity tests whether results from a controlled sample (e.g., college freshmen in a lab) transfer reliably to broader real-world groups and contexts.',
    wrongReasons: [
      'External validity evaluates real-world generalizability of findings rather than journal cover printing aesthetics.',
      'Arithmetic accuracy and experimental control relate to internal rigor, not external transfer.',
      'Tightly isolated lab settings often REDUCE external validity despite raising internal control.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'An advocacy brief states: "Violent crime in District 4 surged 100% this quarter!" Checking the underlying police ledger shows incidents rose from 1 case last quarter to 2 cases this quarter. What statistical distortion occurred?',
    answer: 'Small-base percentage inflation exaggerating a tiny absolute change (+1 incident)',
    distractors: [
      'Longitudinal attrition removing half of District 4\'s residential blocks',
      'Reverse causality proving higher police reports caused lower population growth',
      'Double-blind experimental masking hiding quarterly ledger totals',
    ],
    rationale: 'Reporting relative percentage change ("100% surge") without disclosing the tiny absolute baseline (1 -> 2 cases) misleads audiences about real-world magnitude.',
    wrongReasons: [
      'No residential dropouts or attrition occurred in this quarterly incident count.',
      'The distortion is arithmetic framing of a tiny base, not reverse causality.',
      'Police incident ledgers are public administrative logs, not blinded experiments.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'quest-2', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'Why is a LONGITUDINAL study tracking the same cohort of students from Grade 6 to Grade 12 stronger for testing developmental change than a single CROSS-SECTIONAL snapshot?',
    answer: 'Tracks within-person change over time rather than confusing age with cohort differences',
    distractors: [
      'It finishes in a single afternoon so participants can never drop out early',
      'It requires zero statistical analysis because ages speak for themselves',
      'It eliminates all funding costs and administrative tracking requirements',
    ],
    rationale: 'Cross-sectional snapshots compare DIFFERENT cohorts (today\'s 6th graders vs. today\'s 12th graders) who experienced different curricula; longitudinal tracking isolates genuine change over time.',
    wrongReasons: [
      'Longitudinal designs span years and face higher attrition risk than one-day snapshots.',
      'Longitudinal panels still require careful statistical modeling and attrition checks.',
      'Multi-year cohort tracking is typically MORE expensive and logistically demanding than snapshots.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'quest-2', difficulty: 'advanced', cognitiveProcess: 'analyze',
    prompt: 'A lab finds that rats exposed to extreme doses (500x normal human dietary intake) of a food dye developed liver inflammation, and a headline warns "Popular Drink Dye Proven Toxic to Children." What methodological gap must an analyst note?',
    answer: 'Dose-extrapolation and species limits prevent equating 500x rat tests with child intake',
    distractors: [
      'Animal toxicology studies are banned from ever being published in medical journals',
      'Children consume 500 times more food dye per kilogram than laboratory rats',
      'Liver inflammation cannot be measured accurately in controlled animal pathology',
    ],
    rationale: 'Toxicology depends critically on dose ("the dose makes the poison") and species physiology; extreme-dose rodent findings flag hypotheses for study but do not prove toxicity at typical human exposure.',
    wrongReasons: [
      'Animal studies are standard early toxicology screening tools in peer-reviewed journals.',
      'The headline errs precisely because normal child intake is 500x LOWER than the rat dose.',
      'Pathologists measure rodent liver inflammation reliably; the leap is human dose translation.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'When an author transparently discloses their study\'s limitations (such as regional scope or short follow-up) in the Discussion section, how should an AP Seminar analyst evaluate that disclosure?',
    answer: 'As scholarly rigor that calibrates claim scope without automatically invalidating findings',
    distractors: [
      'As an admission of fraud requiring immediate rejection of every finding in the paper',
      'As proof that the peer reviewers failed to read the Methods section carefully',
      'As an irrelevant footnote that should never be mentioned in an IRR or IWA',
    ],
    rationale: 'Explicit limitation disclosure demonstrates methodological honesty and helps researchers apply findings accurately within their valid scope rather than overclaiming.',
    wrongReasons: [
      'Every empirical study has scope boundaries; disclosing them transparently increases trustworthiness.',
      'Peer reviewers actively require authors to articulate limitations in the Discussion section.',
      'Citing a source\'s scope limitations strengthens analytical nuance in both the IRR and IWA.',
    ],
  },
];

module.exports = { SEMINAR_ITEMS_U1_U2 };
