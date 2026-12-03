#!/usr/bin/env node
'use strict';

// 100 Original Deepening Items for AP Seminar (ap-seminar-foundation-pilot: 200 -> 300).
// Appended after existing 200 items (IDs ap-sem-u1-201 .. ap-sem-u5-300; banks 41-60).
// Exact per-unit split: 20 per QUEST Big Idea (6/7/7 across each unit's 3 topics -> exact 20/topic across all 15 topics).
// Emphasizes EOC Part A line-of-reasoning mapping, EOC Part B thematic synthesis across divergent perspectives,
// CRAAP/RAVENS credibility & stakeholder lens evaluation, logical fallacy diagnosis, and IRR/TMP/IWA/IMP rubric execution.
// Zero overlaps with AP Research & AP English Language; >=120c unique rationales; >=11w unique choiceRationales; <1.15x choice length.

const SEMINAR_ITEMS_DEEPENING = [
  // ===================== UNIT 1: QUESTION AND EXPLORE (QUE — +20 items: 1.1=6, 1.2=7, 1.3=7) =====================
  // Topic 1.1 (+6 items)
  {
    unit: 1, topicId: '1.1', practiceId: 'quest-1', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'A student drafting an Individual Written Argument (IWA) inspired by stimulus texts on urban heat and civic belonging proposes: "Is tree planting good for cities?" Why does this question fail AP Seminar inquiry rigor?',
    answer: 'It invites a binary yes-or-no verdict instead of a scoped, debatable evaluation',
    distractors: [
      'It focuses on environmental policy, which College Board forbids in AP Seminar essays',
      'It is too narrow in geographic scope to find any peer-reviewed urban forestry articles',
      'It quotes an entire stimulus passage verbatim inside the wording of the inquiry prompt',
    ],
    rationale: 'Strong AP Seminar questions are open-ended, debatable, and bounded by context ("To what extent can municipal urban-canopy mandates reduce heat-island mortality in low-income U.S. neighborhoods?") rather than binary yes/no prompts.',
    wrongReasons: [
      'Environmental and urban-policy topics are completely welcome whenever framed through scholarly lenses and sources.',
      'Asking whether tree planting is good for all cities is vastly too broad, not overly narrow.',
      'The flawed prompt contains no verbatim stimulus quotation; its defect is binary, unfocused phrasing.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'quest-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'When narrowing an Individual Research Report (IRR) question on coastal flood insurance for a 1,200-word limit, which revision adds the MOST productive scope boundary without turning the inquiry into a trivial fact lookup?',
    answer: 'Bounding to post-2018 federal flood-map revisions for Gulf Coast working-class homeowners',
    distractors: [
      'Expanding the inquiry to cover every coastal city on Earth since the year 1500',
      'Reducing the question to "What year was the National Flood Insurance Program passed?"',
      'Framing the prompt as "Why do greedy insurance executives always ignore storm victims?"',
    ],
    rationale: 'Specifying a clear timeframe (post-2018), geographic region (Gulf Coast), and stakeholder group (working-class homeowners) keeps the 1,200-word IRR deep, evidence-rich, and genuinely debatable.',
    wrongReasons: [
      'Five centuries of global coastlines makes rigorous multi-perspective analysis impossible within 1,200 words.',
      'Asking for a single enactment year turns complex policy inquiry into a closed factual lookup.',
      'Calling executives greedy embeds an inflammatory presupposition that sabotages objective IRR investigation.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'quest-1', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'Two AP Seminar stimulus sources examine (1) medieval guild apprenticeships and (2) modern AI coding assistants automating entry-level software roles. Which IWA research question MOST authentically connects a thematic thread across both sources?',
    answer: 'To what extent should U.S. tech firms adopt structured mentorship models to preserve junior skill mastery?',
    distractors: [
      'Which medieval European city operated the largest stonemason guild hall during the fourteenth century?',
      'How many lines of Python code can commercial generative models compile per second on cloud GPUs?',
      'Should teenagers stop using smartphones completely during weekend family dinners across North America?',
    ],
    rationale: 'An authentic IWA thematic thread abstracts the deeper conceptual link—how institutions cultivate novice expertise when work structures shift—and generates a focused, arguable contemporary inquiry.',
    wrongReasons: [
      'Asking for the largest fourteenth-century guild hall is a closed historical trivia lookup disconnected from modern work.',
      'Benchmarking GPU code speed is a purely technical specification with no thematic link to apprenticeship mastery.',
      'Weekend smartphone etiquette ignores both stimulus texts entirely and lacks a stimulus-derived thematic bridge.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'quest-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student notices her draft question—"How does social media ruin adolescent attention spans?"—already assumes the verdict before consulting any peer-reviewed evidence. Which revision restores neutral, defensible inquiry?',
    answer: 'To what extent do short-form video platforms alter sustained reading stamina among U.S. high schoolers?',
    distractors: [
      'Why have short-form video platforms permanently destroyed every teenager\'s capacity for deep focus?',
      'Which social media company reported the highest quarterly advertising revenue during the past fiscal year?',
      'Do high school students enjoy watching short educational clips more than reading printed textbooks?',
    ],
    rationale: 'Replacing the loaded verb "ruin" with "To what extent... alter" lets the student weigh conflicting cognitive-science studies, protective factors, and usage thresholds fairly before forming an argument.',
    wrongReasons: [
      'Saying platforms permanently destroyed every teenager\'s focus amplifies the original biased presupposition even further.',
      'Quarterly advertising revenue is a closed corporate fact that fails to investigate adolescent cognitive attention.',
      'A yes-or-no preference poll about enjoyment lacks the analytical depth required for scholarly AP Seminar inquiry.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'quest-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'How does the PURPOSE of a research question in Performance Task 1 (Individual Research Report) differ from a research question in Performance Task 2 (Individual Written Argument)?',
    answer: 'IRR explores one lens to inform team consensus; IWA drives an independent evidence-based argument',
    distractors: [
      'IRR requires an emotional personal memoir; IWA forbids citing any peer-reviewed academic journals',
      'IRR must stay under 300 words total; IWA must exceed 6,000 words with original lab trials',
      'IRR requires zero citations; IWA relies solely on copying the four College Board stimulus texts',
    ],
    rationale: 'In PT1, each student\'s 1,200-word IRR investigates a distinct lens objectively to feed the team\'s shared TMP solution; in PT2, the 2,000-word IWA advances the individual student\'s own stimulus-linked argument.',
    wrongReasons: [
      'Both the IRR and the IWA are formal academic papers grounded in credible peer-reviewed and authoritative sources.',
      'IRR targets 1,200 words and IWA targets 2,000 words; original primary data collection belongs to AP Research.',
      'Both papers demand thorough, consistent attribution and independent scholarly research beyond stimulus materials.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'quest-1', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'During Week 2 of research on municipal broadband, a student discovers peer-reviewed studies showing affordability—not physical fiber cables—blocks most low-income adoption. How should a skilled QUEST inquirer respond?',
    answer: 'Refine the research question to incorporate subsidy and digital-literacy barriers alongside infrastructure',
    distractors: [
      'Discard the affordability studies immediately so the original cable-only hypothesis stays completely untouched',
      'Keep the original narrow question untouched and never mention affordability anywhere in the final report',
      'Abandon the entire broadband project on day ten and copy a classmate\'s unrelated energy question',
    ],
    rationale: 'QUEST inquiry is explicitly recursive: when authoritative evidence reveals a richer causal driver (affordability plus access), refining the question deepens nuance and prevents cherry-picking.',
    wrongReasons: [
      'Suppressing credible contradictory evidence introduces severe confirmation bias and weakens source rigor.',
      'Ignoring a central empirical driver leaves the report outdated and vulnerable to obvious counterarguments.',
      'Iterative refinement strengthens your original inquiry; copying a classmate\'s question violates academic integrity.',
    ],
  },

  // Topic 1.2 (+7 items)
  {
    unit: 1, topicId: '1.2', practiceId: 'quest-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student researching school start times retrieves 140,000 noisy hits by searching `sleep teens school` in an academic database. Which Boolean query MOST effectively sharpens precision while keeping relevant synonyms?',
    answer: '("school start times" OR "delayed school start") AND (adolescents OR "high school") AND sleep NOT elementary',
    distractors: [
      'sleep OR teens OR school OR homework OR coffee OR sports OR buses OR graduation',
      '"school start times" NOT adolescents NOT sleep NOT high school NOT academic performance',
      'Why do tired teenagers fall asleep during first-period math classes in American public schools?',
    ],
    rationale: 'Grouping synonyms with OR inside parentheses, locking exact phrases in quotation marks, linking core concepts with AND, and excluding irrelevant elementary-school studies with NOT maximizes recall and precision.',
    wrongReasons: [
      'Chaining eight unrelated terms with OR explodes result counts with irrelevant articles on coffee and buses.',
      'Applying NOT to adolescents and sleep strips out the exact target population and outcome variable.',
      'Typing a long conversational question into a scholarly database matches filler words rather than controlled descriptors.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'quest-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why is "lateral reading" (opening new browser tabs to investigate a website\'s funders, editorial board, and independent reputation) more reliable than inspecting a site\'s own "About Us" page alone?',
    answer: 'Self-descriptions can mask partisan funding, whereas external records verify track record and bias',
    distractors: [
      'External search engines automatically guarantee that every first-page blog post is peer-reviewed science',
      'Checking a site\'s own "About Us" page is prohibited by APA and MLA citation style manuals',
      'Lateral reading replaces the need to read the actual article\'s data tables or cited methodology',
    ],
    rationale: 'Advocacy groups and commercial front sites often craft polished, neutral-sounding "About Us" pages; lateral reading checks independent watchdogs, IRS/funding filings, and scholarly reception to uncover hidden agendas.',
    wrongReasons: [
      'Search ranking reflects web popularity or paid placement, never peer-reviewed scientific verification.',
      'Citation manuals encourage evaluating source authority and never ban inspecting publisher metadata.',
      'Lateral reading complements—rather than replaces—close critical evaluation of an article\'s methodology and claims.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'quest-3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In an academic database record, what specific value does a peer-reviewed **systematic review or meta-analysis** provide compared with a single small observational study?',
    answer: 'Synthesizes effect patterns across dozens of studies to reveal consensus and outliers',
    distractors: [
      'Guarantees that every primary experiment ever published on the topic was 100% error-free',
      'Replaces the need for citing any author names or publication years in an IRR bibliography',
      'Reports strictly one researcher\'s personal diary reflections without any statistical criteria',
    ],
    rationale: 'Systematic reviews and meta-analyses pool transparent inclusion criteria across many independent studies, helping AP Seminar writers identify broader consensus, conflicting findings, and sample-size limits.',
    wrongReasons: [
      'Meta-analyses explicitly flag heterogeneity, publication bias, and low-quality studies rather than claiming perfection.',
      'Every systematic review cited in an IRR or IWA still requires full, accurate in-text and bibliographic attribution.',
      'Meta-analyses rely on structured screening protocols and quantitative pooling rather than informal personal diaries.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'quest-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'While reading a 2024 peer-reviewed article on rural hospital closures, a student spots three foundational 2019–2023 studies cited in its reference list and uses Google Scholar\'s "Cited by" link to locate 2025 follow-ups. What retrieval strategy is she executing?',
    answer: 'Backward and forward citation chaining across an active scholarly conversation',
    distractors: [
      'Automated patchwriting by copying paragraphs straight from an older bibliography entry',
      'Random convenience browsing without verifying publication venues or academic peer review',
      'Truncating search scope so only articles published prior to the year 2000 appear',
    ],
    rationale: 'Mining an anchor paper\'s bibliography (backward chaining) and tracing newer papers citing it (forward chaining) maps how scholars build upon, challenge, and update evidence over time.',
    wrongReasons: [
      'Citation chaining locates legitimate primary studies to read independently rather than copying text improperly.',
      'Following citations from a peer-reviewed anchor article is targeted scholarly retrieval, not random browsing.',
      'Forward citation chaining via "Cited by" explicitly retrieves newer 2025 updates rather than archaic pre-2000 files.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'quest-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A student researching youth vaping finds a press release on a medical news aggregator claiming "New study proves flavor bans cut teen use by half." What is the MOST rigorous next retrieval step?',
    answer: 'Locate and audit the original peer-reviewed journal article for sample, controls, and caveats',
    distractors: [
      'Cite the short news aggregator headline verbatim as definitive proof of nationwide causation',
      'Quote the headline while inventing a plausible university name to strengthen academic tone',
      'Skip reading the underlying paper because press releases always report every statistical limitation',
    ],
    rationale: 'Press releases routinely sensationalize correlational findings or omit sample limitations; tracing back to the original peer-reviewed journal lets the writer verify methodology, scope, and exact statistics firsthand.',
    wrongReasons: [
      'Treating a secondary headline as definitive causal proof risks amplifying journalism distortion or misquoted numbers.',
      'Fabricating institutional affiliations is serious academic dishonesty that violates AP Capstone integrity rules.',
      'Press releases frequently drop confidence intervals, attrition rates, and confounders noted in the full journal paper.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'quest-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'When searching an academic library catalog for studies on `"rehabilitat*"`, what does the asterisk (`*`) truncation operator instruct the database to retrieve?',
    answer: 'All word endings sharing that root, such as rehabilitate, rehabilitated, and rehabilitation',
    distractors: [
      'Strictly articles published inside peer-reviewed journals ranked in the top ten percent',
      'Only exact single-word titles containing zero additional prefixes or grammatical suffixes',
      'Excluded results that must be removed from the query before displaying matching records',
    ],
    rationale: 'Truncation (`*`) expands recall across morphological variations of a stem word (`rehabilitat*` captures rehabilitate, rehabilitation, rehabilitative) without manually listing every form with OR.',
    wrongReasons: [
      'Journal impact tier requires database limiters or peer-review filters rather than a stem truncation symbol.',
      'Quotation marks lock exact phrasing, whereas an asterisk intentionally broadens matching across word endings.',
      'The Boolean NOT operator excludes unwanted terms; truncation widens matching on a target root.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'quest-3', difficulty: 'foundation', cognitiveProcess: 'evaluate',
    prompt: 'Which combination of sources gives an AP Seminar IRR on urban transit equity the strongest foundation of primary data and authoritative analysis?',
    answer: 'Federal census commuting datasets paired with peer-reviewed urban-planning studies and city budget reports',
    distractors: [
      'Four anonymous social-media threads complaining about late buses paired with one personal blog',
      'Two undated marketing brochures printed by a private ride-share corporation seeking deregulation',
      'A single general-encyclopedia stub entry copied across every paragraph of the report',
    ],
    rationale: 'Triangulating primary government datasets, peer-reviewed disciplinary research, and official municipal budgets delivers verifiable numbers, expert methodology, and diverse institutional perspectives.',
    wrongReasons: [
      'Anonymous posts and personal blogs lack editorial verification, transparent sampling, and scholarly accountability.',
      'Undated corporate marketing brochures carry clear commercial bias and omit independent cost-benefit evaluation.',
      'General encyclopedia stubs are tertiary overviews unsuitable as primary evidentiary anchors in an IRR.',
    ],
  },

  // Topic 1.3 (+7 items)
  {
    unit: 1, topicId: '1.3', practiceId: 'quest-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In AP Seminar terminology, what cleanly distinguishes a disciplinary **LENS** from a stakeholder **PERSPECTIVE** on autonomous delivery trucks?',
    answer: 'Economic is a broad lens; unionized freight drivers versus e-commerce startups are competing perspectives',
    distractors: [
      'A lens is a student\'s personal opinion; a perspective is strictly a numerical chart or graph',
      'Lenses apply only to the IRR paper; perspectives are forbidden until the Oral Defense round',
      'Economic and Environmental are identical lenses whenever they examine the same transportation topic',
    ],
    rationale: 'A lens is a wide thematic frame (Economic, Ethical, Environmental, Political/Legal), whereas perspectives are specific, often conflicting stakeholder viewpoints operating within or across those lenses.',
    wrongReasons: [
      'A lens is a disciplinary analytical category, not an opinion, and perspectives are articulated viewpoints rather than charts.',
      'Both lenses and multiple stakeholder perspectives are essential across the IRR, TMP, IWA, and EOC Part B.',
      'Economic (costs, wages, productivity) and Environmental (emissions, land use) examine distinct analytical dimensions.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A four-person team investigating lithium mining for electric-vehicle batteries assigns lenses: Environmental, Economic, Political/Legal, and Cultural/Social. Which unstated assumption should the team surface early to deepen inquiry?',
    answer: 'That lowering tailpipe emissions globally automatically benefits local mining communities equally',
    distractors: [
      'That lithium is a metallic element listed on the modern periodic table of elements',
      'That electric vehicles utilize rechargeable battery packs rather than diesel fuel tanks',
      'That team members must each write an IRR of roughly 1,200 words before presenting',
    ],
    rationale: 'Interrogating the hidden assumption that global climate gains distribute burdens fairly immediately opens rich tension across indigenous water rights (Cultural/Social), local jobs (Economic), and emissions (Environmental).',
    wrongReasons: [
      'Lithium\'s chemical classification is an uncontested scientific fact rather than an arguable normative assumption.',
      'Battery propulsion is a basic definitional feature of electric vehicles rather than a hidden value premise.',
      'IRR length is a course procedural rule rather than a conceptual assumption inside the research issue.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'quest-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'An AP Seminar student examines gene-editing therapies through ONLY the Scientific/Technological lens (CRISPR accuracy rates). Adding which second lens MOST powerfully exposes unresolved equity and governance trade-offs?',
    answer: 'Ethical and Economic lenses examining $2-million therapy pricing and equitable clinical access',
    distractors: [
      'Repeating identical laboratory enzyme-cutting percentages from three nearly identical biology abstracts',
      'Adding a humorous personal anecdote about watching a science-fiction movie on television',
      'Removing all scientific safety data so the paper relies entirely on abstract speculation',
    ],
    rationale: 'Pairing Scientific/Technological capability with Ethical/Economic access questions exposes the central real-world dilemma: a medically effective therapy still fails public health if pricing excludes most patients.',
    wrongReasons: [
      'Stacking redundant laboratory metrics keeps the inquiry trapped inside one single technical lens.',
      'Unrelated entertainment anecdotes add fluff without introducing a credible stakeholder perspective.',
      'Discarding scientific evidence strips away the empirical foundation needed for ethical and economic evaluation.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'quest-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'When examining congestion pricing in Manhattan through the Political/Legal lens, why is comparing ONLY two articles written by commuter-advocacy lobbyists insufficient?',
    answer: 'Both articles share one stakeholder perspective, omitting transit agencies, local residents, and air-quality advocates',
    distractors: [
      'Political and legal analyses require at least fifty separate articles before citing any single stakeholder',
      'Lobbyist publications are banned from being analyzed even as examples of stakeholder viewpoints',
      'Congestion pricing is strictly a historical issue with zero active municipal or legal stakeholders',
    ],
    rationale: 'True multi-perspective inquiry requires putting genuinely divergent stakeholders into conversation—balancing suburban commuters against transit-dependent riders, environmental regulators, and municipal planners.',
    wrongReasons: [
      'Quality depends on diversity and credibility of viewpoints rather than an arbitrary fifty-article quota.',
      'Advocacy viewpoints can be analyzed transparently when contextualized alongside independent data and opposing stakeholders.',
      'Congestion pricing involves active state statutes, federal environmental reviews, and competing urban constituencies.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'quest-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'How does the **Historical lens** strengthen an AP Seminar investigation of contemporary facial-recognition policing beyond merely listing past dates?',
    answer: 'Reveals recurring legal precedents and civil-liberties trade-offs from earlier surveillance technologies',
    distractors: [
      'Allows the writer to skip all post-2015 computer-vision accuracy audits completely',
      'Proves that every past technology automatically produces identical outcomes regardless of modern law',
      'Converts the paper into a chronological biography of nineteenth-century portrait photographers',
    ],
    rationale: 'A rigorous Historical lens connects past regulatory responses (such as wiretapping jurisprudence or fingerprinting standards) analytically to modern dilemmas, illuminating what changed and what ethical risks persist.',
    wrongReasons: [
      'Historical context complements contemporary algorithmic accuracy studies rather than replacing current evidence.',
      'Assuming history repeats deterministically commits an oversimplification and ignores modern statutory differences.',
      'Biographical trivia unrelated to surveillance governance fails to answer the contemporary research question.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Why does the AP Seminar **Futuristic lens** still require grounding in current peer-reviewed projections, demographic models, or pilot data rather than pure sci-fi speculation?',
    answer: 'Credible foresight extrapolates measurable trends and bounded scenarios rather than unverified guesses',
    distractors: [
      'Because the Futuristic lens is legally restricted to predicting weather patterns within 24 hours',
      'Because College Board readers accept only science-fiction novels as authoritative empirical sources',
      'Because long-term policy trends never interact with current economic or environmental constraints',
    ],
    rationale: 'Academic foresight (such as IPCC climate pathways, Bureau of Labor Statistics workforce forecasts, or pilot-study scaling models) anchors futuristic claims in verifiable assumptions and sensitivity bounds.',
    wrongReasons: [
      'The Futuristic lens addresses multi-decade technological, demographic, and ecological trajectories far beyond daily weather.',
      'Fictional narratives may illustrate cultural anxieties, but policy claims require empirical models and scholarly projections.',
      'Future scenarios are shaped directly by today\'s economic budgets, legal structures, and ecological thresholds.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'quest-1', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A student studying bilingual immersion schools realizes rural districts lack certified bilingual teachers while urban districts debate waitlist lotteries. How does noticing this contextual divergence improve her inquiry?',
    answer: 'Prevents one-size-fits-all recommendations by distinguishing resource-scarcity versus demand-allocation contexts',
    distractors: [
      'Forces her to delete rural schools entirely so her thesis sounds simpler and more sweeping',
      'Demonstrates that qualitative and quantitative evidence can never coexist inside one paper',
      'Proves that bilingual education produces zero measurable outcomes in either geographic setting',
    ],
    rationale: 'Recognizing contextual variation lets the writer qualify her thesis with precision—proposing pipeline fellowships for rural staffing gaps while addressing lottery equity in oversubscribed urban programs.',
    wrongReasons: [
      'Hiding inconvenient regional variation weakens nuance and invites immediate critique about overgeneralization.',
      'Combining enrollment data with rural staffing interviews is an effective mixed-evidence strategy.',
      'Differing operational bottlenecks reflect implementation context, not an absence of educational outcomes.',
    ],
  },

  // ===================== UNIT 2: UNDERSTAND AND ANALYZE (UAA — +20 items: 2.1=6, 2.2=7, 2.3=7) =====================
  // Topic 2.1 (+6 items)
  {
    unit: 2, topicId: '2.1', practiceId: 'quest-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Read this EOC Part A mini-excerpt: "Although algorithmic hiring screens cut initial resume review time by 40%, audits show they penalize non-traditional career gaps—requiring human-in-the-loop oversight rather than outright bans." What is the author\'s MAIN ARGUMENT?',
    answer: 'Automated hiring tools need mandatory human oversight to curb bias while retaining efficiency',
    distractors: [
      'Companies should outlaw every form of digital recruitment software immediately without exception',
      'Algorithmic resume screening eliminates all hiring bias because it cuts review time by 40%',
      'Job applicants with career gaps should never apply to corporations using online portals',
    ],
    rationale: 'Notice the qualified thesis structure: the author concedes efficiency gains ("cut review time by 40%"), identifies a specific harm ("penalize career gaps"), and argues for a middle-path remedy (human-in-the-loop oversight, NOT outright bans).',
    wrongReasons: [
      'The excerpt explicitly rejects "outright bans" in favor of regulated human-in-the-loop oversight.',
      'The excerpt directly warns that automated screens penalize non-traditional gaps rather than removing bias.',
      'The author places reform responsibility on employers\' oversight systems, not on restricting job applicants.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'quest-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'On EOC Part A Question 1 ("Identify the author\'s argument, main idea, or thesis"), which common student error caps scores at the lower rubric band?',
    answer: 'Naming only the general topic ("this essay is about water") without stating the author\'s central claim',
    distractors: [
      'Stating the author\'s complete thesis concisely in two clear, accurate sentences of original prose',
      'Capturing both the author\'s core claim and its key qualifying condition accurately',
      'Distinguishing the overarching thesis from a minor illustrative anecdote in paragraph one',
    ],
    rationale: 'Topic identification ("about water conservation") misses the author\'s arguable position; high-scoring EOC Part A Q1 responses state the complete claim plus its nuance or qualification accurately.',
    wrongReasons: [
      'Concise, accurate paraphrase of the complete central claim is exactly what earns full Q1 credit.',
      'Preserving the author\'s qualifying nuance demonstrates close, high-rigor comprehension of the argument.',
      'Separating an opening hook anecdote from the governing thesis prevents mistaking detail for main claim.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'quest-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'An article opens with two vivid paragraphs describing a single coastal bakery flooded during a king tide, then spends six paragraphs arguing that state zoning reform—not seawalls—protects regional tax bases. What role does the bakery anecdote serve?',
    answer: 'An illustrative framing hook introducing the broader policy claim rather than the main thesis itself',
    distractors: [
      'The author\'s central thesis proving that only bakeries suffer damage from rising sea levels',
      'A statistically representative national dataset measuring every small business in America',
      'An unrelated digression that contradicts the author\'s endorsement of regional zoning reform',
    ],
    rationale: 'Writers frequently open with a concrete human vignette to establish urgency before pivoting to their broader thesis; EOC Part A readers must distinguish illustrative entry hooks from governing claims.',
    wrongReasons: [
      'The bakery illustrates local impact; the governing claim targets statewide zoning reform over seawalls.',
      'A single business vignette is narrative illustration, never a statistically representative national sample.',
      'The flooded bakery motivates—rather than contradicts—the call for proactive coastal zoning reform.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'quest-2', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'In a policy essay arguing for four-day public transit passes for teenagers, a middle paragraph states: "Critics warn fare-free youth programs strain operating budgets by 3%, yet higher lifelong ridership offsets that gap within six years." How does this sub-claim function?',
    answer: 'Anticipates and neutralizes a fiscal counterargument to fortify the overarching transit thesis',
    distractors: [
      'Abandons the author\'s original proposal in favor of raising teenage bus fares permanently',
      'Introduces an irrelevant emotional appeal unrelated to municipal transportation finances',
      'Proves mathematically that every city transit agency runs an immediate first-year surplus',
    ],
    rationale: 'Strategic sub-claims often concede an immediate short-term cost (3% budget pressure) before reframing the time horizon (6-year ridership payback), pre-empting skeptical readers while preserving logical momentum.',
    wrongReasons: [
      'The author answers the fiscal objection to defend—not abandon—youth transit passes.',
      'Addressing operating budgets and six-year ridership returns is directly fiscal rather than irrelevant emotion.',
      'The paragraph explicitly acknowledges a short-term 3% budget strain rather than claiming instant surpluses.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'quest-2', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'Read this thesis: "While remote work widens regional hiring pools for software engineers, municipal downtowns must convert vacant offices into mixed-income housing to prevent transit fiscal collapse." Which feature makes this thesis analytically sophisticated?',
    answer: 'Pairs a clear concession about remote-work benefits with a specific causal policy imperative',
    distractors: [
      'Avoids taking any arguable stance by merely listing definitions of remote work and transit',
      'Relies on absolute claims that remote work offers zero advantages to any worker or firm',
      'Omits any causal link between office vacancy rates and municipal public-transit budgets',
    ],
    rationale: 'A qualified complex thesis ("While X..., Y must happen to prevent Z") signals awareness of competing trade-offs and establishes a clear roadmap for sub-claims linking remote work, vacant offices, and transit funding.',
    wrongReasons: [
      'Calling for mixed-income office conversions advances a concrete, debatable municipal policy claim.',
      'The opening clause explicitly concedes that remote work widens regional hiring pools.',
      'The thesis directly connects vacant offices to preventing transit fiscal collapse.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'quest-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'When an essay uses subtle hedging verbs ("suggests," "tends to correlate with," "under high-density conditions"), what does that diction reveal about the author\'s purpose and claim scope?',
    answer: 'Calibrates conclusions cautiously to match empirical limits rather than asserting universal certainty',
    distractors: [
      'Proves the author lacks any credible evidence and is guessing without consulting data',
      'Signals that the essay is pure satire meant to mock academic researchers',
      'Indicates the author secretly opposes the exact hypothesis stated in the title',
    ],
    rationale: 'Academic hedging calibrates claim strength to match methodological bounds (such as observational data or contextual limits), reflecting scholarly precision rather than weakness.',
    wrongReasons: [
      'Appropriate hedging shows disciplined fidelity to data limits, not an absence of empirical evidence.',
      'Measured qualifying language is standard academic register rather than satirical mockery.',
      'Qualifying scope defines where a claim holds; it does not invert or reject the author\'s thesis.',
    ],
  },

  // Topic 2.2 (+7 items)
  {
    unit: 2, topicId: '2.2', practiceId: 'quest-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'On EOC Part A Question 2 ("Explain the author\'s line of reasoning by identifying the claims used to build the argument and the connections between them"), what distinguishes a high-scoring response from a weak summary?',
    answer: 'Explains HOW each sub-claim logically leads to, builds upon, or qualifies the next claim',
    distractors: [
      'Copies the first sentence of every paragraph in order without explaining logical transitions',
      'Ignores the middle paragraphs and evaluates only whether the author\'s bibliography uses MLA',
      'Replaces the author\'s reasoning with the student\'s own personal opinion on the topic',
    ],
    rationale: 'Line of reasoning is architecture, not a laundry list: high-scoring Q2 responses trace logical bridges (problem -> causal mechanism -> dismissed alternative -> evidence-backed remedy) connecting claims to the thesis.',
    wrongReasons: [
      'Listing topic sentences mechanically describes sequence without analyzing the logical connections between claims.',
      'EOC Part A Q2 assesses internal claim-to-claim logical progression, not bibliographic citation style.',
      'EOC Part A requires objective analysis of the author\'s argument rather than arguing the student\'s own stance.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'quest-2', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'An essay follows this sequence: (1) Documents rising ER visits during wildfire smoke weeks; (2) Shows standard classroom HVAC filters trap < 30% of PM2.5 particles; (3) Calculates MERV-13 upgrades cost $18/student annually; (4) Refutes claims that portable HEPA units suffice alone; (5) Urges state filtration grants. Which logical bridge connects Claim 2 directly to Claim 3?',
    answer: 'Establishing the filtration gap in Claim 2 sets up the feasibility-and-cost test for MERV-13 fixes in Claim 3',
    distractors: [
      'Claim 3 contradicts Claim 2 by proving standard HVAC filters already block 99% of wildfire smoke',
      'Claim 2 and Claim 3 are unrelated topics joined solely by sharing the same page margin',
      'Claim 3 replaces empirical health data with an emotional plea to close public schools permanently',
    ],
    rationale: 'Tracing the functional bridge—diagnosing a concrete engineering deficit (Claim 2) and immediately proving the targeted upgrade is financially feasible (Claim 3)—demonstrates true line-of-reasoning analysis.',
    wrongReasons: [
      'Claim 3 builds directly on the < 30% PM2.5 deficit by pricing the upgraded MERV-13 filter remedy.',
      'Both claims sit tightly inside a problem-mechanism-feasibility-rebuttal-recommendation causal spine.',
      'Calculating an $18/student annual upgrade cost is quantitative feasibility analysis, not a call to close schools.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'quest-2', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'A writer argues "Libraries strengthen civic trust" and drops in a single statistic—"Public library Wi-Fi logins rose 19% last year"—before immediately switching topics without explanation. What structural component is missing?',
    answer: 'Analytical warrant/commentary explaining HOW rising Wi-Fi access builds measurable civic trust',
    distractors: [
      'A decorative stock photograph of bookshelves placed above the statistic',
      'Three additional unrelated percentages about municipal swimming-pool attendance',
      'Changing the verb tense of "rose" into future conditional phrasing',
    ],
    rationale: 'Evidence never speaks for itself: a warrant (commentary) must logically connect Wi-Fi logins (digital access/shared public space) to civic trust, or the reasoning exhibits an unbridged inferential leap.',
    wrongReasons: [
      'Decorative visuals cannot repair a missing logical bridge between data and an abstract claim.',
      'Adding unrelated swimming-pool numbers compounds irrelevance instead of supplying analytical commentary.',
      'Altering verb tense changes grammar without explaining how Wi-Fi logins substantiate civic trust.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'quest-2', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'In an editorial advocating mandatory financial-literacy courses, Paragraph 4 cites a study of college finance majors to claim high-school freshmen will stop accumulating credit-card debt. Which line-of-reasoning weakness is MOST acute?',
    answer: 'Evidence-to-claim mismatch: self-selected college finance majors differ sharply from general ninth graders',
    distractors: [
      'The editorial includes a fourth paragraph instead of stopping after exactly three paragraphs',
      'The author fails to include a full dictionary definition of the noun "credit"',
      'College finance majors never take quantitative economics exams during undergraduate study',
    ],
    rationale: 'Evaluating relevance on EOC Part A Q3 demands checking whether the cited population matches the target claim; extrapolating from self-selected college finance majors to mandatory ninth-grade classes creates a severe generalizability gap.',
    wrongReasons: [
      'Paragraph count has no bearing on whether cited empirical evidence supports a target claim.',
      'Defining basic everyday nouns like "credit" would not fix a flawed population extrapolation.',
      'The issue is selection bias and developmental mismatch, not whether college finance majors take exams.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'quest-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why might an author deliberately place a counterargument concession in Paragraph 3 BEFORE presenting her strongest empirical evidence in Paragraphs 4–5?',
    answer: 'Disarms skeptical readers early so the subsequent evidence resolves the exact objection raised',
    distractors: [
      'Confuses the audience into forgetting which side of the debate the author actually supports',
      'Fills extra word count when the author cannot locate any primary research studies',
      'Proves that every counterargument is automatically stronger than the author\'s own thesis',
    ],
    rationale: 'Strategic sequencing of concessions builds ethos and lets the author pivot seamlessly from "what skeptics reasonably fear" straight into targeted data showing how the proposed solution addresses those fears.',
    wrongReasons: [
      'Skillful concession-then-refutation clarifies rather than obscures the author\'s governing argument.',
      'Addressing objections early prepares for stronger empirical proof in paragraphs 4–5, not empty padding.',
      'Conceding a partial constraint qualifies the claim while keeping the central thesis stronger overall.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'quest-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'An EOC Part A passage claims "Expanding night-shift childcare subsidies lowers hospital nurse turnover," then offers only (a) one clinic director\'s admiring quote and (b) a 2008 survey from an unrelated manufacturing plant. How should Q3 evaluate this evidence?',
    answer: 'Weak sufficiency and relevance: anecdotal testimony plus dated, cross-sector data cannot prove hospital retention',
    distractors: [
      'Completely conclusive because combining one quote with any historical survey guarantees causal proof',
      'Invalid solely because qualitative quotes can never appear alongside quantitative surveys in essays',
      'Fully sufficient provided the 2008 manufacturing survey used clean alphabetical bibliography entries',
    ],
    rationale: 'EOC Part A Q3 rewards concrete evaluation across relevance (manufacturing != hospital nursing), currency (2008 is outdated for post-2020 nurse staffing), and sufficiency (one director\'s quote is anecdotal).',
    wrongReasons: [
      'Neither a single anecdote nor an outdated cross-industry survey establishes rigorous hospital-retention causation.',
      'Qualitative quotes can enrich quantitative findings when both are current, representative, and domain-relevant.',
      'Clean bibliography citation formatting cannot salvage outdated, cross-sector, non-comparable empirical evidence.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'quest-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In an argument map, what is a **logical gap (non sequitur)** between a premise and a conclusion?',
    answer: 'An unstated leap where the conclusion does not follow necessarily from the evidence offered',
    distractors: [
      'A blank vertical line inserted between paragraphs to improve visual page readability',
      'An explicit concession acknowledging a real limitation in a study\'s geographic sample',
      'A transition word such as "consequently" connecting a proven cause to its documented effect',
    ],
    rationale: 'A logical gap occurs whenever a writer jumps from a narrow observation (e.g., "students check phones frequently") straight to an unbridged verdict ("therefore school libraries are obsolete") without justifying the connection.',
    wrongReasons: [
      'Visual whitespace between paragraphs is formatting layout, not a flaw in inferential reasoning.',
      'Acknowledging geographic sample limitations strengthens rigor rather than introducing a non sequitur.',
      'Connecting a verified cause to its documented effect represents sound reasoning rather than a logical gap.',
    ],
  },

  // Topic 2.3 (+7 items)
  {
    unit: 2, topicId: '2.3', practiceId: 'quest-2', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'A wellness blog cites an online poll of 1,200 voluntary newsletter subscribers reporting that 88% feel "more energized" after buying cold-plunge tubs. Which two methodological flaws MOST undermine generalizing this result to all adults?',
    answer: 'Self-selection volunteer bias and subjective self-report with no blinded control group',
    distractors: [
      'The sample exceeded 1,000 respondents, which automatically invalidates every statistical percentage',
      'Reporting a percentage above 50% violates standard mathematical rules for survey analysis',
      'Cold-plunge tubs cannot be studied unless every participant lives in the Arctic Circle',
    ],
    rationale: 'Newsletter readers who already bought tubs are highly self-selected enthusiasts (volunteer/confirmation bias), and asking for subjective energy feelings without a control group invites strong placebo and expectation effects.',
    wrongReasons: [
      'Larger sample size reduces random sampling error; the fatal flaw here is non-random biased selection, not n = 1,200.',
      'Survey proportions validly range anywhere from 0% to 100% depending on respondent answers.',
      'Controlled clinical trials on cold-water immersion can be conducted cleanly in any temperate research facility.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'quest-2', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'A longitudinal study tracking a new tutoring app starts with 400 struggling readers in September, but 190 of the lowest-scoring students drop out before May; the remaining 210 show a 15-point jump. What methodological threat inflates the apparent gain?',
    answer: 'Differential attrition (survivorship bias) removing the lowest-performing students from the final average',
    distractors: [
      'Excessive blinding because students knew neither their own names nor which school they attended',
      'Over-randomization caused by assigning every student to identical textbook editions',
      'Peer-review delay occurring between manuscript submission and final journal printing',
    ],
    rationale: 'When 47.5% of participants—concentrated among the lowest scorers—drop out before post-testing, the surviving cohort\'s mean rises artificially even if the app had modest or zero true impact.',
    wrongReasons: [
      'The distortion arises from selective dropout of struggling students, not participant anonymization.',
      'Using uniform textbooks across cohorts reduces confounding rather than inflating post-test gains.',
      'Journal publication timelines affect currency, not internal cohort dropout distortion.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'An article reports that neighborhoods with more private music academies also have higher SAT math scores and concludes "Piano lessons directly raise math scores by 90 points." What methodological flaw undermines that conclusion?',
    answer: 'Confounding socioeconomic variables (household income, school funding) explain the correlation without proving causation',
    distractors: [
      'Music academies are nonprofit arts spaces and therefore cannot appear in quantitative correlation tables',
      'SAT math scores cannot be compared statistically across two different U.S. ZIP codes',
      'Correlation coefficients are strictly valid only inside chemistry and physics experiments',
    ],
    rationale: 'Observational correlation between neighborhood music academies and test scores is heavily confounded by family wealth, tutoring access, and school resources; causal claims require controlling confounds or randomized assignment.',
    wrongReasons: [
      'Any measurable community count can be correlated quantitatively; the error is leaping from correlation to causation.',
      'Neighborhood-level test averages can be compared statistically when socioeconomic confounds are modeled carefully.',
      'Correlation analysis is widely used across education, economics, and sociology—just never as standalone causal proof.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'quest-2', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'A nutrition paper sponsored by a bottled-juice consortium reports "100% fruit juice raises antioxidant markers over 4 hours" but omits blood-glucose spikes and long-term weight data. How should an AP Seminar analyst critique this limitation?',
    answer: 'Short-term biomarker scope and industry funding narrow what conclusions can be drawn about overall health',
    distractors: [
      'Dismiss the lab\'s antioxidant measurement as fabricated solely because a company paid for the study',
      'Conclude that bottled fruit juice cures chronic cardiovascular disease permanently',
      'Ignore the 4-hour measurement window because short lab windows always predict 20-year health outcomes',
    ],
    rationale: 'Sophisticated evaluation avoids simplistic dismissal: it acknowledges the narrow 4-hour biomarker finding while exposing how commercial framing and omitted metabolic outcomes limit broader health claims.',
    wrongReasons: [
      'Funding signals potential bias and selective endpoint choice, not automatic proof of data fabrication.',
      'A 4-hour antioxidant uptick cannot support sweeping claims about curing chronic cardiovascular disease.',
      'Short acute biomarker windows frequently diverge sharply from multi-year clinical health outcomes.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'quest-2', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'Two studies measure "workplace burnout": Study A uses a validated 22-item clinical inventory across 1,800 nurses, while Study B asks 35 interns one yes/no question ("Did you feel tired Friday?"). Why do their sharply different burnout rates fail to compare directly?',
    answer: 'Divergent operational definitions and measurement validity mean the two studies quantify different constructs',
    distractors: [
      'Nurses and interns belong to different alphabetical letters, preventing cross-group statistical tables',
      'Study A used too many survey questions, guaranteeing that every nurse answered randomly',
      'Burnout can only be measured qualitatively and never through validated numeric scales',
    ],
    rationale: 'Operationalization governs what data actually mean: a validated multi-dimensional clinical burnout scale measures chronic exhaustion/depersonalization, whereas a single Friday-fatigue question captures ordinary tiredness.',
    wrongReasons: [
      'The barrier is inconsistent construct measurement and tiny sample size, not alphabetical job labels.',
      'Validated multi-item psychometric instruments (like Maslach Burnout Inventory) increase reliability rather than causing randomness.',
      'Psychometrically validated quantitative inventories are standard tools in occupational health research.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A municipal report displays a bar chart of bicycle thefts where the Y-axis starts at 480 and stops at 510, making a 4% annual uptick look like a 500% crime explosion. What data-presentation critique applies?',
    answer: 'Truncated vertical axis exaggerates a modest 4% fluctuation visually into an alarming spike',
    distractors: [
      'Bicycle theft counts cannot be plotted on vertical bar charts under municipal transparency laws',
      'A 4% increase is mathematically identical to a 500% increase whenever counts exceed 400',
      'Starting a Y-axis at zero is discouraged because it hides tiny routine fluctuations from readers',
    ],
    rationale: 'Bar charts encode quantity via bar length from a zero baseline; truncating the Y-axis at 480 visually distorts proportionality and manipulates reader alarm far beyond the true 4% change.',
    wrongReasons: [
      'Bar charts are perfectly appropriate for count comparisons when anchored honestly at a zero baseline.',
      'A 4% rise (~20 thefts out of 480) is vastly smaller than a 500% surge regardless of base magnitude.',
      'Zero baselines prevent deceptive visual inflation and preserve honest proportional comparison in bar charts.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'quest-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'When an author explicitly acknowledges a study\'s **limitations** (such as a single-state sample or short six-month follow-up) inside the paper, how does that affect argumentative credibility?',
    answer: 'Strengthens credibility by calibrating claims transparently to real evidence bounds',
    distractors: [
      'Destroys the entire argument immediately and proves the paper should be retracted',
      'Violates AP Seminar rubric rules by admitting the evidence is not 100% universal',
      'Exempts the author from citing any sources for claims made in earlier paragraphs',
    ],
    rationale: 'Transparent limitation disclosure signals scholarly integrity and prevents overclaiming—letting readers trust that the author understands exactly how far the data generalize.',
    wrongReasons: [
      'Every empirical study carries real-world constraints; naming them honestly strengthens rather than invalidates rigor.',
      'AP Seminar rubrics explicitly reward identifying limitations and implications of arguments and evidence.',
      'Disclosing methodological boundaries never relaxes standard attribution requirements for cited material.',
    ],
  },

  // ===================== UNIT 3: EVALUATE MULTIPLE PERSPECTIVES (EMP — +20 items: 3.1=6, 3.2=7, 3.3=7) =====================
  // Topic 3.1 (+6 items)
  {
    unit: 3, topicId: '3.1', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In a debate over offshore wind farms, (A) climate scientists highlight carbon-reduction gigawatts, (B) commercial fishers warn about trawl-lane disruptions, and (C) utility regulators emphasize grid transmission costs. What is the BEST synthesis of these stakeholder perspectives?',
    answer: 'Each group prioritizes a distinct metric—emissions, livelihoods, or rate stability—creating real policy trade-offs',
    distractors: [
      'Only climate scientists hold valid concerns while fishers and utility regulators act in bad faith',
      'All three stakeholders agree completely on immediate construction with zero compensation or routing changes',
      'Offshore wind energy cannot be evaluated until all three groups merge into one corporate entity',
    ],
    rationale: 'Stakeholder clashes rarely reduce to "good vs. evil"; mapping their competing priority metrics (decarbonization, maritime livelihoods, ratepayer costs) explains WHY consensus requires siting compromise and grid planning.',
    wrongReasons: [
      'Dismissing economic livelihood and ratepayer constraints as bad faith oversimplifies legitimate policy trade-offs.',
      'The three stakeholders explicitly emphasize competing priorities that require negotiated mitigation rather than blind agreement.',
      'Policy analysts reconcile distinct institutional priorities through transparent siting and compensation frameworks, not corporate mergers.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'quest-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'Two economists study raising minimum wages in mid-sized cities: Economist A finds modest teen-hours reductions in fast food, whereas Economist B finds zero job loss and sharp declines in employee turnover. How should an AP Seminar writer handle this tension?',
    answer: 'Compare their methodologies, regional labor markets, and wage-hike sizes to explain why findings diverge',
    distractors: [
      'Cite whichever economist matches the student\'s pre-existing belief and hide the opposing study completely',
      'Declare that economics is unscientific because two peer-reviewed studies reached nuanced differing results',
      'Average both papers blindly and state that minimum wages both destroy and double employment simultaneously',
    ],
    rationale: 'High-scoring perspective evaluation interrogates WHY credible experts diverge (e.g., subsector focus, local cost of living, phased vs. sudden increases), turning apparent contradiction into sophisticated synthesis.',
    wrongReasons: [
      'Hiding an opposing peer-reviewed study commits confirmation bias and strips away multi-perspective rigor.',
      'Empirical divergence across contexts reflects labor-market complexity, not an invalid discipline.',
      'Blending opposite claims uncritically produces an incoherent contradiction instead of analytical qualification.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'A student argues that schools should ban personal smartphones all day. Which opposing stakeholder perspective provides the strongest "steel-man" counterargument to address fairly in her IWA?',
    answer: 'Working parents and students with medical-monitoring apps citing emergency coordination and health alerts',
    distractors: [
      'An exaggerated claim that opponents simply want teenagers to fail every exam on purpose',
      'A fictional quote from a student saying smartphones are more important than breathing oxygen',
      'A minor typographical error found in a rival high school\'s student handbook',
    ],
    rationale: 'Steel-manning engages the most credible, principled objection (medical-device connectivity like CGM insulin monitors and family safety coordination), enabling a practical carve-out solution that makes the argument far stronger.',
    wrongReasons: [
      'Inventing a malicious motive creates a weak straw man that undercuts the writer\'s credibility.',
      'Absurd hyperbole mocks opponents instead of engaging genuine stakeholder needs seriously.',
      'Pointing out an unrelated handbook typo avoids the actual substantive policy debate completely.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why is examining **cross-cultural or international perspectives** (such as comparing U.S. incarceration policies with Norwegian rehabilitative prisons) analytically risky if the writer ignores structural context?',
    answer: 'Differences in population size, social safety nets, and legal systems limit direct one-to-one policy transfer',
    distractors: [
      'International peer-reviewed studies are prohibited across every AP Seminar Performance Task',
      'Other countries never publish verifiable government recidivism or budget statistics',
      'Cross-national comparisons automatically prove every domestic policy is superior to foreign models',
    ],
    rationale: 'International benchmarks yield powerful insights ONLY when the writer accounts for structural moderators (welfare support, scale, prosecutorial systems) rather than assuming policies transplant frictionlessly.',
    wrongReasons: [
      'Global and comparative sources are strongly encouraged in AP Seminar whenever contextualized thoughtfully.',
      'Many national justice ministries and OECD databases publish rigorous longitudinal recidivism metrics.',
      'Contextual nuance qualifies policy transferability rather than presuming domestic superiority.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'quest-3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'What is the danger of "false balance" (giving equal weight to a fringe, debunked claim alongside overwhelming scientific consensus) when evaluating multiple perspectives?',
    answer: 'Misleads readers by equating unverified claims with heavily corroborated peer-reviewed evidence',
    distractors: [
      'Ensures that every AP Seminar paper automatically earns full points on the perspective rubric',
      'Prevents writers from ever citing more than one authoritative scientist in a paragraph',
      'Eliminates the need to evaluate source authority, methodology, or empirical replication',
    ],
    rationale: 'Evaluating multiple perspectives does NOT mean treating all claims as equally valid; rigorous writers weigh competing credible policy or disciplinary viewpoints rather than manufacturing parity for disproven claims.',
    wrongReasons: [
      'Rubrics reward weighing credible, nuanced perspectives—not elevating debunked fringe claims to false parity.',
      'Multiple authoritative experts frequently disagree on policy mechanisms and implementation without false balance.',
      'Source evaluation exists specifically to separate corroborated evidence from unverified fringe assertions.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'quest-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'When evaluating municipal rent-stabilization laws, a writer contrasts (1) a tenant-union survey documenting eviction trauma with (2) an econometric study tracking new housing-permit declines. What complementary value does placing BOTH perspectives together create?',
    answer: 'Balances immediate human displacement harms against long-term housing-supply elasticity trade-offs',
    distractors: [
      'Proves qualitative tenant testimony is worthless compared with any numerical permit chart',
      'Shows both sources measure the exact same housing-construction variable using identical surveys',
      'Demonstrates that cities can ignore both eviction stability and housing supply simultaneously',
    ],
    rationale: 'Integrating lived human impact (qualitative/social lens) with market supply dynamics (quantitative/economic lens) reveals the core policy tension—pointing toward paired solutions like stabilization plus zoning reform.',
    wrongReasons: [
      'Human eviction trauma captures real social costs that aggregate permit numbers alone cannot represent.',
      'The two sources measure distinct phenomena—tenant displacement versus new construction permits.',
      'Juxtaposing both trade-offs clarifies why sustainable policy must address both affordability and supply.',
    ],
  },

  // Topic 3.2 (+7 items)
  {
    unit: 3, topicId: '3.2', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Using the **RAVENS** credibility framework (Reputation, Ability to observe, Vested interest, Expertise, Neutrality, Support), which dimension is MOST directly compromised when an undisclosed lithium-battery lobbyist authors an op-ed attacking hydrogen transit?',
    answer: 'Vested interest (financial conflict of interest) and Neutrality',
    distractors: [
      'Publication date alone, regardless of who financed or authored the commentary',
      'Ability to observe, because lobbyists are legally barred from ever riding public buses',
      'Alphabetical formatting of the author\'s surname inside the newspaper byline',
    ],
    rationale: 'Undisclosed commercial sponsorship directly compromises Vested Interest and Neutrality under RAVENS—requiring the reader to cross-check claims against independent, non-conflicted engineering studies.',
    wrongReasons: [
      'Even a brand-new op-ed carries serious conflict-of-interest distortion when funded by a rival industry lobby.',
      'Ability to observe refers to eyewitness/primary access to events, not whether someone rode a bus.',
      'Author surname formatting has zero connection to source bias or financial conflicts of interest.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'Applying the **CRAAP** test (Currency, Relevance, Authority, Accuracy, Purpose), when can a 1962 primary source (such as Rachel Carson\'s *Silent Spring*) STILL score high on Currency/Relevance in an AP Seminar paper?',
    answer: 'When analyzing historical origins of modern environmental regulation rather than citing 2026 pesticide stats',
    distractors: [
      'Whenever a student wants to avoid searching databases for any post-2000 scientific research',
      'Only if the student changes the publication year to 2025 inside the Works Cited entry',
      'Never—every document older than five years automatically fails CRAAP across all disciplines',
    ],
    rationale: 'Currency is purpose-dependent: foundational primary texts remain authoritative for historical, literary, or legal origin analysis, whereas contemporary epidemiology or technology claims demand recent studies.',
    wrongReasons: [
      'Using a 1962 text to duck current data on modern chemical regulations violates Currency standards.',
      'Altering a publication date falsifies bibliographic metadata and breaches academic integrity.',
      'Historical, constitutional, and classic literary primary sources retain enduring authority when used in context.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'quest-2', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'A prominent astrophysics professor posts a viral blog post declaring that neighborhood zoning laws cause inflation, citing zero housing economists or rent datasets. Under CRAAP/RAVENS, what specific credibility flaw appears?',
    answer: 'Misplaced Authority/Expertise: eminence in astrophysics does not confer domain expertise in urban economics',
    distractors: [
      'Lack of Reputation, because astrophysics professors are banned from owning personal computers',
      'Excessive Support, because citing zero economists makes the argument cleaner and faster to read',
      'Historical obsolescence, because viral blog posts cannot be dated by calendar year',
    ],
    rationale: 'True Authority is domain-specific: impressive credentials in one field (astrophysics) do not validate unsupported empirical claims in an unrelated field (housing macroeconomics) lacking peer-reviewed support.',
    wrongReasons: [
      'The flaw is stepping outside one\'s scholarly domain without evidence, not owning technology.',
      'Omitting disciplinary evidence weakens Support dramatically rather than improving scholarly rigor.',
      'Blog posts carry timestamps; the critical failure here is off-domain authority and missing corroboration.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why should an AP Seminar writer distinguish **tone bias (loaded diction)** from **selection bias (omitted counterevidence)** when critiquing a policy think-tank brief?',
    answer: 'Even a calm, scholarly-sounding brief can exhibit deep selection bias by cherry-picking favorable studies',
    distractors: [
      'Because calm neutral tone guarantees a think-tank brief is completely free of ideological agenda',
      'Because loaded emotional adjectives automatically prove every underlying number is mathematically false',
      'Because think tanks never publish quantitative tables or footnotes inside policy briefs',
    ],
    rationale: 'Sophisticated bias detection looks past surface polish: some partisan briefs adopt sober academic prose while systematically omitting contradictory studies, making selection-bias auditing essential.',
    wrongReasons: [
      'Polished neutral tone frequently masks selective citation and ideological framing in policy publications.',
      'Emotional diction signals rhetorical slant, but numbers must still be verified independently for accuracy.',
      'Many think tanks publish extensive tables and footnotes; bias often lies in which studies and assumptions they choose.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'quest-3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In CRAAP evaluation, what does inspecting a source\'s **Purpose** specifically ask the researcher to identify?',
    answer: 'Whether the text aims primarily to inform, persuade, sell a product, entertain, or mobilize advocacy',
    distractors: [
      'How many total pages or printed chapters appear inside the physical library binding',
      'Whether the publisher uses serif or sans-serif typography on its website header',
      'How quickly the webpage finishes downloading over a school Wi-Fi router',
    ],
    rationale: 'Clarifying Purpose distinguishes objective scholarly reporting from commercial marketing, political advocacy, or satire—guiding whether a source serves as empirical evidence or as an object of stakeholder analysis.',
    wrongReasons: [
      'Physical page length reflects scope or format rather than authorial intent or commercial/advocacy purpose.',
      'Website font choices are aesthetic design decisions unrelated to rhetorical purpose or credibility.',
      'Network download speed reflects infrastructure performance, not the intent behind a publication.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'quest-2', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A student finds an eye-catching statistic cited across five popular news articles—"70% of Gen Z workers quit within 90 days"—yet tracing the links reveals all five copied one unverified 50-person LinkedIn poll. What RAVENS safeguard catches this trap?',
    answer: 'Checking Support/Corroboration back to the primary origin exposes circular echo-chamber citing',
    distractors: [
      'Counting five matching news articles as five independent peer-reviewed replications automatically',
      'Trusting any statistic whenever a round multiple of ten appears in a national headline',
      'Citing all five news links together so the bibliography appears longer and more impressive',
    ],
    rationale: 'Five articles repeating one flawed 50-person poll represent ONE weak source, not five independent confirmations; tracing citations to the primary origin catches circular reporting immediately.',
    wrongReasons: [
      'Secondary repetition of a single poll creates zero independent statistical replication.',
      'Round percentages in headlines are often approximations or clickbait rather than markers of reliability.',
      'Padding a bibliography with five copies of one flawed poll undermines source accuracy and integrity.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Read this passage sentence: "Because economic growth is the sole measure of national well-being, any environmental rule slowing factory output is self-defeating." What unstated **hidden assumption** underpins this claim?',
    answer: 'That GDP output outweighs non-market health, ecological stability, and long-term climate resilience',
    distractors: [
      'That factories employ workers and consume electrical energy during industrial production',
      'That environmental regulations are drafted by legislative bodies or public agencies',
      'That nations collect annual macroeconomic data through statistical bureaus',
    ],
    rationale: 'Uncovering the hidden value premise—equating human flourishing exclusively with short-term factory output—lets the analyst challenge the argument at its foundation using health-cost and ecological metrics.',
    wrongReasons: [
      'Industrial electricity use is a routine physical fact rather than a contested normative assumption.',
      'Legislative drafting of regulations is a procedural reality, not the hidden value judgment here.',
      'National statistical accounting does not assume GDP is the sole measure of human well-being.',
    ],
  },

  // Topic 3.3 (+7 items)
  {
    unit: 3, topicId: '3.3', practiceId: 'quest-3', difficulty: 'foundation', cognitiveProcess: 'analyze',
    prompt: 'A city councilor argues: "Either we cut library budgets by 40% tonight, or the city will declare bankruptcy by Friday morning." Which logical fallacy does this statement commit?',
    answer: 'False dilemma (false dichotomy), artificially restricting complex budget choices to two extremes',
    distractors: [
      'Ad hominem, attacking a librarian\'s personal wardrobe rather than municipal revenues',
      'Post hoc ergo propter hoc, blaming Friday\'s weather on library book circulation',
      'Appeal to tradition, arguing libraries must stay open strictly because ancient Rome had scrolls',
    ],
    rationale: 'A false dilemma erases viable middle-ground options (phased bond refinancing, modest cross-department adjustments, grant funding) to pressure an audience into one extreme choice.',
    wrongReasons: [
      'The statement attacks no individual\'s character; it artificially narrows fiscal options to two extremes.',
      'No chronological after-the-fact causal confusion appears in this either-or ultimatum.',
      'The councilor invokes impending bankruptcy urgency rather than ancient historical precedent.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'During a debate on municipal bike lanes, a speaker replies: "My opponent wants to rip up every road in town and force ambulances to pedal bicycles!" Which fallacy is being deployed?',
    answer: 'Straw man, distorting the opponent\'s modest bike-lane proposal into an absurd caricature',
    distractors: [
      'Circular reasoning, restating the exact premise about bike lanes as its own conclusion',
      'Tu quoque, accusing the opponent of secretly driving a large pickup truck to work',
      'Hasty generalization, surveying two cyclists and claiming all residents love winter riding',
    ],
    rationale: 'A straw man substitutes a wildly exaggerated, easy-to-mock caricature ("rip up every road / ambulance bicycles") in place of the opponent\'s actual nuanced policy proposal.',
    wrongReasons: [
      'Circular reasoning loops a premise back onto itself rather than distorting an opponent\'s position.',
      'Tu quoque points out personal hypocrisy ("you do it too") rather than inventing an absurd policy exaggeration.',
      'Hasty generalization over-extrapolates from a tiny sample rather than caricaturing an opponent\'s claim.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'quest-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'A school board member declares: "Two months after we installed solar panels on the gym roof, algebra scores dropped 3%; clearly solar panels harm math learning." Which fallacy invalidates this claim?',
    answer: 'Post hoc ergo propter hoc, assuming mere chronological sequence proves direct causation',
    distractors: [
      'Equivocation, shifting the dictionary meaning of the word "roof" mid-sentence',
      'Appeal to ignorance, claiming solar panels work because nobody proved they fail',
      'Bandwagon appeal, urging panel installation strictly because neighboring towns bought them',
    ],
    rationale: 'Post hoc ergo propter hoc ("after this, therefore because of this") treats a coincidence in timing between roof construction and test scores as causal proof while ignoring curriculum or staffing changes.',
    wrongReasons: [
      'No ambiguous double-meaning word shift occurs in this causal leap.',
      'The speaker asserts a positive causal link from timing rather than arguing from lack of disproof.',
      'The speaker criticizes solar panels rather than urging conformity with popular trends.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'quest-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'Read this rebuttal: "Why should we listen to Dr. Morales\'s peer-reviewed carbon-tax model when she flew on a commercial jet to two climate conferences last year?" Which specific subtype of ad hominem fallacy is used?',
    answer: 'Tu quoque ("you too"), dismissing empirical evidence by pointing to alleged personal hypocrisy',
    distractors: [
      'Slippery slope, predicting a chain reaction of inevitable catastrophes from one minor tax',
      'Red herring, shifting the topic to municipal parking-meter colors inside downtown garages',
      'Composition fallacy, assuming what is true of one carbon molecule holds for global budgets',
    ],
    rationale: 'Tu quoque evades evaluating Dr. Morales\'s economic model on its mathematical and empirical merits by attacking her personal travel consistency instead.',
    wrongReasons: [
      'No escalating chain of predicted future disasters appears in this personal-consistency attack.',
      'While distracting, this specifically targets personal hypocrisy ("you do it too"), which defines tu quoque.',
      'The claim attacks the author\'s conduct rather than conflating parts with a whole.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'quest-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'An editorial argues: "If schools allow students to use grammar-checkers on rough drafts today, tomorrow teachers will abandon reading altogether, and within a decade adult literacy will collapse completely." Which fallacy drives this warning?',
    answer: 'Slippery slope, chaining unproven extreme dominoes without demonstrating inevitable causal links',
    distractors: [
      'Circular reasoning, defining grammar-checkers solely as tools that check grammar',
      'Appeal to authority, quoting an acclaimed linguistics professor on syntax pedagogy',
      'No true Scotsman, redefining "literacy" after encountering a counterexample student',
    ],
    rationale: 'A slippery slope leaps from a modest, bounded policy (draft grammar-checkers) through dramatic, unsupported domino steps straight to societal literacy collapse without evidence that each step must follow.',
    wrongReasons: [
      'The claim projects escalating future catastrophes rather than looping a premise back onto itself.',
      'No expert authority is cited anywhere inside this speculative domino sequence.',
      'The argument never redefines a category retroactively to exclude counterexamples.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In an IWA advocating expanded community-college apprenticeships, which sequence models the strongest **concession-and-refutation** move?',
    answer: 'Concede upfront employer training costs, then cite longitudinal data showing lower turnover repays costs in 18 months',
    distractors: [
      'Deny that employers spend a single dollar training apprentices and call skeptics dishonest',
      'Agree completely that employer training costs make apprenticeships impossible, then end the essay',
      'Mention employer costs in one footnote without ever answering the concern in body prose',
    ],
    rationale: 'Effective concession-refutation acknowledges the valid kernel of an opposing concern (upfront training expense), then pivots with stronger empirical evidence (18-month retention payback) to uphold the thesis.',
    wrongReasons: [
      'Denying real training expenses and insulting skeptics destroys ethos and ignores documented business realities.',
      'Surrendering the thesis entirely turns a strategic concession into self-contradiction.',
      'Burying a major counterargument unanswered in a footnote leaves the central objection unresolved.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'quest-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'A commentator claims: "Fair grading means giving every student the exact same rubric; therefore, because extended time for dyslexic readers alters testing conditions, it cannot be fair." What subtle logical flaw weakens this syllogism?',
    answer: 'Equivocation on "fair," collapsing equitable access to construct measurement into rigid procedural sameness',
    distractors: [
      'Post hoc fallacy, confusing test-day morning schedules with final semester letter grades',
      'Hasty generalization, interviewing strictly one dyslexic student before writing the editorial',
      'Bandwagon fallacy, arguing against accommodations strictly because a poll was unpopular',
    ],
    rationale: 'Equivocation quietly locks a contested term ("fair") to one narrow meaning ("identical procedures") while ignoring psychometric fairness (removing construct-irrelevant barriers so the exam accurately measures mastery).',
    wrongReasons: [
      'The flaw stems from a narrow definitional shift on "fairness," not chronological causation.',
      'No tiny-sample generalization appears; the argument is purely definitional/deductive.',
      'The speaker appeals to a rigid definition of sameness rather than public popularity polls.',
    ],
  },

  // ===================== UNIT 4: SYNTHESIZE IDEAS (SYN — +20 items: 4.1=6, 4.2=7, 4.3=7) =====================
  // Topic 4.1 (+6 items)
  {
    unit: 4, topicId: '4.1', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'On EOC Part B, four stimulus sources cover: (A) coral-reef restoration volunteers, (B) burnout among unpaid hospital family caregivers, (C) civic-service stipends in Germany, and (D) a poem praising quiet neighborly kindness. Which thesis BEST synthesizes a unified original argument?',
    answer: 'While voluntary civic care sustains communities, structured public stipends are essential to prevent caregiver burnout',
    distractors: [
      'Source A discusses coral reefs, Source B covers hospital caregivers, and Source C explains German stipends',
      'Coral reefs are vibrant underwater ecosystems found mainly across tropical ocean coastlines',
      'All four sources are well-written pieces that make interesting points about modern society',
    ],
    rationale: 'High-scoring EOC Part B theses extract an overarching theme (sustaining civic/care labor) across divergent genres, take a nuanced defensible stance, and set up direct cross-source dialogue.',
    wrongReasons: [
      'Listing what each source covers one by one is a descriptive table of contents, not an arguable thesis.',
      'Summarizing one single ecosystem fact ignores the other sources and advances zero debatable argument.',
      'Generic praise ("well-written / interesting") offers no original claim or thematic synthesis.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'What is the official minimum number of stimulus sources a student MUST synthesize on EOC Part B, and why do top-scoring essays typically integrate 3 or 4?',
    answer: 'Minimum 2 of 4 sources; integrating 3–4 deepens thematic tension, nuance, and counterperspective control',
    distractors: [
      'Minimum 1 source; referencing a second source triggers an automatic rubric penalty for distraction',
      'Minimum 4 sources plus 10 memorized outside journal articles not provided in the exam booklet',
      'Zero sources required as long as the student writes a passionate 500-word personal narrative',
    ],
    rationale: 'EOC Part B requires integrating at least 2 of the 4 provided stimulus materials around an overarching theme, and weaving 3–4 sources into genuine conversation typically unlocks deeper complexity and line of reasoning.',
    wrongReasons: [
      'Using only 1 source fails the explicit multi-source synthesis requirement of EOC Part B.',
      'EOC Part B is a closed-book 90-minute synthesis exam built from the provided stimulus packet, not memorized outside articles.',
      'An unsupported personal narrative lacking stimulus synthesis cannot score on the EOC Part B evidence rubric.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'quest-4', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A student writing an IWA on antibiotic resistance proposes this solution thesis: "Hospitals should immediately ban all antibiotics in agriculture and medicine nationwide." Why does this resolution score poorly on the IWA rubric?',
    answer: 'Ignores medical lethality and feasibility trade-offs, omitting nuanced limitation analysis',
    distractors: [
      'Proposes a concrete action, which College Board forbids in Individual Written Arguments',
      'Addresses public health, a field excluded from AP Seminar disciplinary lenses',
      'Uses fewer than forty words inside the opening thesis sentence',
    ],
    rationale: 'High-scoring IWA resolutions evaluate practical feasibility, unintended consequences, and trade-offs (e.g., phased livestock stewardship mandates plus rapid clinical diagnostics) rather than impossible absolutist bans.',
    wrongReasons: [
      'Evaluating actionable solutions or policy conclusions is a core strength of strong IWAs when carefully qualified.',
      'Public health and bioethics are classic interdisciplinary topics well-suited to AP Seminar inquiry.',
      'Concise, focused thesis statements under forty words are clear and effective when analytically nuanced.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'How should a student use the College Board **stimulus packet** inside the Performance Task 2 Individual Written Argument (IWA)?',
    answer: 'Derive a meaningful thematic link from at least one stimulus source, then integrate it with independent research',
    distractors: [
      'Mention one stimulus title briefly in the opening sentence and never connect it to the argument again',
      'Base 100% of the 2,000-word IWA exclusively on the stimulus packet without any outside sources',
      'Exclude every stimulus source from the bibliography so the essay looks entirely self-generated',
    ],
    rationale: 'A "drop-in" mention fails the IWA stimulus-connection row; the stimulus material must meaningfully anchor or converse with the student\'s independently researched scholarly sources and thesis.',
    wrongReasons: [
      'A decorative one-sentence name-drop without substantive integration fails the stimulus-connection standard.',
      'Unlike EOC Part B, the IWA requires extensive independent peer-reviewed research beyond the stimulus packet.',
      'Every stimulus material referenced or quoted in the IWA must be cited accurately in-text and in the bibliography.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Compare Thesis X ("Artificial intelligence has both pros and cons in radiology") with Thesis Y ("Because diagnostic AI lowers false negatives in rural clinics yet risks deskilling junior radiologists, hospitals should mandate dual-read audit protocols"). Why is Thesis Y vastly stronger?',
    answer: 'Thesis Y advances a specific, defensible claim with causal reasoning and a nuanced operational resolution',
    distractors: [
      'Thesis Y avoids mentioning any drawbacks of artificial intelligence so the essay stays one-sided',
      'Thesis Y is strictly shorter and omits all specific domain nouns like radiology or clinics',
      'Thesis Y relies on rhetorical questions rather than making an explicit declarative statement',
    ],
    rationale: 'Saying a topic has "pros and cons" states an obvious truism rather than an argument; Thesis Y articulates exact competing mechanisms and synthesizes them into a concrete, evaluable policy proposal.',
    wrongReasons: [
      'Thesis Y explicitly incorporates the major drawback (deskilling junior radiologists) inside its argument.',
      'Thesis Y is more concrete and domain-specific precisely because it names rural clinics and dual-read audits.',
      'Thesis Y is a clear declarative claim, not an unanswered rhetorical question.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'quest-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Why should an EOC Part B essay spend 10–12 minutes upfront mapping thematic intersections across the four stimulus sources before writing Paragraph 1?',
    answer: 'Prevents source-by-source summary and locks in an original thesis uniting shared tensions',
    distractors: [
      'Allows the writer to copy all four stimulus passages word-for-word onto lined exam pages',
      'Ensures the writer can skip writing a conclusion paragraph before the 90-minute timer ends',
      'Eliminates the need to include any direct textual evidence or attribution in body paragraphs',
    ],
    rationale: 'Brief upfront thematic mapping (identifying where Sources A, B, C, and D corroborate, complicate, or challenge each other) produces idea-driven paragraphs instead of mechanical source-by-source summaries.',
    wrongReasons: [
      'Copying passages verbatim wastes time and shows zero original synthesis or commentary.',
      'Planning saves time during drafting so the essay finishes cleanly with a resonant conclusion.',
      'Every body paragraph still requires specific, attributed evidence drawn from the mapped stimulus sources.',
    ],
  },

  // Topic 4.2 (+7 items)
  {
    unit: 4, topicId: '4.2', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Look at this paragraph outline: "Body 1 summarizes Source A; Body 2 summarizes Source B; Body 3 summarizes Source C." How should the student reorganize these body paragraphs to achieve **true synthesis**?',
    answer: 'Organize each paragraph around a distinct analytical sub-claim and put multiple sources into direct dialogue',
    distractors: [
      'Keep one source per paragraph but double the length of every block quotation inside each section',
      'Alphabetize the three summary paragraphs by author surname from A to Z without adding transitions',
      'Delete Sources B and C so the entire essay relies exclusively on summarizing Source A',
    ],
    rationale: 'True synthesis is concept-driven rather than source-driven: each paragraph advances a clear sub-claim and weaves two or more sources together (corroborating, extending, or qualifying one another) through original commentary.',
    wrongReasons: [
      'Longer block quotes worsen summary-collage structure and crowd out the student\'s own analytical voice.',
      'Alphabetizing isolated source summaries still prevents sources from conversing around shared ideas.',
      'Dropping two sources destroys multi-perspective synthesis and fails EOC Part B / IWA source breadth.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'quest-4', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'Which transition sentence MOST effectively places two contrasting sources into active analytical conversation inside an IWA body paragraph?',
    answer: 'While Chen\'s 2024 trial confirms faster math gains, Okafor\'s rural audit reveals broadband gaps block equity',
    distractors: [
      'Chen wrote an article about math software. Another author named Okafor wrote about rural schools.',
      'Here is a long quote from Chen, followed immediately by an unrelated statistic from Okafor.',
      'Chen is completely right about everything, whereas Okafor\'s rural audit is totally boring.',
    ],
    rationale: 'Explicit relational framing ("While Chen confirms..., Okafor\'s audit reveals...") articulates the exact logical tension—efficacy under ideal conditions versus access barriers in underserved regions.',
    wrongReasons: [
      'Two disconnected biographical sentences merely announce authors exist without linking their claims.',
      'Stacking quotes back-to-back without commentary ("quote-dumping") forces readers to guess the connection.',
      'Dismissive informal opinion ("totally boring") replaces scholarly synthesis with bias.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'quest-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why is **contextual attribution** ("Urban hydrologist Dr. Nadia Malik\'s 2024 municipal audit demonstrates...") stronger than bare name-dropping ("Malik says...") in an IRR or IWA?',
    answer: 'Establishes the source\'s disciplinary authority, currency, and evidence type directly inside the prose',
    distractors: [
      'Eliminates the requirement to include Malik\'s publication inside the end-of-paper bibliography',
      'Inflates the body word count artificially without adding meaningful information for the reader',
      'Proves that readers never need to check Malik\'s underlying sample size or methodology',
    ],
    rationale: 'Inline credentialing signals WHY a source deserves trust (discipline, recency, study type) and lets readers immediately distinguish a peer-reviewed audit from a partisan opinion column.',
    wrongReasons: [
      'Full bibliographic entries remain mandatory regardless of how thoroughly an author is introduced in-text.',
      'Naming credentials and study type is concise credibility signaling—not empty word-count padding.',
      'Inline authority invites—rather than replaces—evaluating the study\'s scope and limitations.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'A student weaves a 19th-century historical letter (Stimulus A) with a 2024 neuroscience report (Stimulus C) on EOC Part B. How can she bridge two vastly different genres smoothly without sounding forced?',
    answer: 'Frame Stimulus A as historical testimony of lived human experience and Stimulus C as biological mechanism',
    distractors: [
      'Pretend the 19th-century letter author conducted modern fMRI brain scans in 1848',
      'Treat the historical letter as statistically superior to modern clinical neuroscience data',
      'Separate them into two sealed halves of the essay that never reference each other once',
    ],
    rationale: 'Cross-genre synthesis thrives when each genre plays its authentic evidentiary role: historical/literary sources illuminate enduring human stakes, while contemporary empirical data reveal underlying mechanisms or policy scale.',
    wrongReasons: [
      'Anachronistically attributing modern neuroimaging to a 19th-century writer misrepresents the source text.',
      'Qualitative personal letters and quantitative clinical studies answer different questions rather than competing identically.',
      'Isolating genres into separate halves prevents genuine cross-source thematic synthesis.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'quest-4', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'While revising her 2,000-word IWA, a student notices 45% of her body text consists of multi-sentence direct block quotations. What revision strategy BEST restores authoritative synthesis?',
    answer: 'Paraphrase factual data concisely in her own voice and reserve short quotations for uniquely vivid phrasing',
    distractors: [
      'Remove the quotation marks while leaving every copied sentence word-for-word identical',
      'Replace all quotations with three oversized decorative clip-art graphics to fill the pages',
      'Delete every in-text citation alongside the quotes so her paper reads smoothly without interruptions',
    ],
    rationale: 'Heavy block-quoting surrenders control of the argument to source authors; disciplined paraphrasing (with citations) keeps the student\'s line of reasoning front and center while quoting selectively for precision.',
    wrongReasons: [
      'Stripping quotation marks from verbatim text turns over-quoting into blatant plagiarism.',
      'Clip-art graphics cannot substitute for evidence-backed synthesis prose in an academic argument.',
      'Removing citations for paraphrased research ideas commits serious academic plagiarism.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'quest-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In an IRR covering the Environmental lens of fast fashion, how does **corroboration** differ from **qualification** when synthesizing two scholarly sources?',
    answer: 'Corroboration confirms a shared pattern across independent data; qualification narrows where a claim holds',
    distractors: [
      'Corroboration deletes older citations; qualification translates English articles into Latin',
      'Corroboration applies strictly to quotes under five words; qualification applies to block quotes',
      'Corroboration and qualification both mean proving that every cited author committed plagiarism',
    ],
    rationale: 'Showing how Source B corroborates Source A strengthens empirical reliability, while showing how Source C qualifies their scope (e.g., synthetic versus cotton fibers) demonstrates sophisticated analytical nuance.',
    wrongReasons: [
      'Neither synthesis move involves deleting valid sources or translating academic prose into Latin.',
      'Both moves describe conceptual relationships between claims, not word-count formatting rules for quotations.',
      'Neither concept relates to accusing authors of plagiarism; both build multi-source analytical depth.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Which closing strategy gives an AP Seminar IWA or EOC Part B essay the strongest **implications and limitations** ending?',
    answer: 'Weigh practical constraints of the proposed solution and identify who benefits or bears transition costs next',
    distractors: [
      'Repeat the opening thesis word-for-word and introduce three brand-new uncited statistics',
      'End abruptly after the final quote from Source D with zero concluding synthesis paragraph',
      'Claim the student\'s 2,000-word essay has solved a global crisis permanently with zero drawbacks',
    ],
    rationale: 'High-scoring conclusions look outward: they synthesize what the resolution achieves, candidly address implementation hurdles or stakeholder trade-offs, and explain broader real-world implications.',
    wrongReasons: [
      'Verbatim repetition adds zero insight, and dropping new uncited statistics in a conclusion breaks argument unity.',
      'Stopping immediately after an unanalyzed quote leaves the essay unfinished and undercuts synthesis.',
      'Overstating a proposal as flawless ignores complexity and violates AP Seminar\'s limitation-evaluation standard.',
    ],
  },

  // Topic 4.3 (+7 items)
  {
    unit: 4, topicId: '4.3', practiceId: 'quest-4', difficulty: 'foundation', cognitiveProcess: 'evaluate',
    prompt: 'Original source: "Municipal composting mandates cut landfill methane emissions by 22% within four years." Student draft (with citation): "City composting mandates reduced landfill methane emissions by 22% inside four years (Rivera, 2024)." What integrity flaw remains despite the citation?',
    answer: 'Patchwriting (mosaic plagiarism): swapping only three synonyms while keeping original syntax verbatim',
    distractors: [
      'Zero flaw—changing three words automatically counts as an original academic paraphrase',
      'Over-citation, because public environmental statistics never require an author-year citation',
      'Fabrication, because the student cited Rivera instead of inventing a fictional researcher',
    ],
    rationale: 'Even with an in-text citation, keeping the source\'s sentence architecture while swapping a few synonyms ("Municipal -> City," "cut -> reduced") constitutes patchwriting; either quote directly or synthesize in fresh syntax.',
    wrongReasons: [
      'True paraphrasing requires substantially new sentence structure and original phrasing, not minor synonym swaps.',
      'Specific empirical statistics like a 22% four-year methane decline always require explicit attribution.',
      'Citing Rivera accurately is honest attribution; the defect is insufficient syntactic transformation.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'An AP Seminar student writes an IRR using APA 7th edition in-text citations `(Patel, 2023)` in Paragraphs 1–3, switches to MLA `(Patel 42)` in Paragraph 4, and pastes bare raw URLs in the bibliography. What rubric criterion does this violate?',
    answer: 'Consistent adherence to a single recognized academic citation style across text and bibliography',
    distractors: [
      'Prohibition against citing any authors published after the year 2022 in Performance Task 1',
      'Requirement that every AP Seminar paper must use Chicago footnotes exclusively',
      'Rule forbidding any scholarly articles accessed through online university library databases',
    ],
    rationale: 'AP Seminar permits APA, MLA, or Chicago style—but demands ONE consistent system throughout the paper with complete, matching bibliographic entries rather than mixed formats and bare URLs.',
    wrongReasons: [
      'Recent 2023–2026 peer-reviewed studies are strongly welcomed and encouraged for currency.',
      'College Board accepts APA, MLA, or Chicago cleanly as long as one chosen style is applied consistently.',
      'Online peer-reviewed journal databases are primary tools in AP Seminar; they simply require formatted citations.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'When does a factual statement qualify as **common knowledge** (requiring no citation) versus **specialized research** (requiring explicit attribution) in an AP Seminar paper?',
    answer: 'Uncontested general facts ("Water boils at 100°C at sea level") need none; specific study numbers or theories always do',
    distractors: [
      'Anything found on the first page of a web search automatically qualifies as common knowledge',
      'Only direct verbatim quotations need citations; paraphrased study findings never require attribution',
      'Every single noun in an English sentence must carry a parenthetical author-year citation',
    ],
    rationale: 'Common knowledge covers widely known, undisputed baseline facts found across general references; any specific empirical statistic, original conceptual model, or expert interpretation MUST be cited—quoted or paraphrased.',
    wrongReasons: [
      'Web search visibility never turns copyrighted journalism or empirical study findings into uncited common knowledge.',
      'Paraphrased ideas, theories, and data require full in-text and bibliographic attribution just like direct quotes.',
      'Over-citing ordinary language is unnecessary; attribution targets non-common facts, data, and authored ideas.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'quest-5', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'A student wants to cite a landmark 2018 experiment by Dr. Alvarez that she read ONLY as a brief two-sentence summary inside Dr. Brooks\'s 2024 review article. What is the most ethically transparent action?',
    answer: 'Read Alvarez (2018) firsthand, or cite indirectly ("Alvarez, 2018, as cited in Brooks, 2024")',
    distractors: [
      'Cite Alvarez (2018) directly as if she read the full original paper to look more thorough',
      'Attribute Alvarez\'s 2018 experiment entirely to Brooks (2024) as Brooks\'s own original trial',
      'Omit both Alvarez and Brooks and present the 2018 findings as her own classroom observation',
    ],
    rationale: 'Never pretend to have read an unread primary study; either track down Alvarez (2018) firsthand (best practice) or transparently signal indirect citation ("as cited in Brooks, 2024") per APA/MLA rules.',
    wrongReasons: [
      'Citing an unread paper directly risks inheriting Brooks\'s misinterpretation and misrepresents your source trail.',
      'Crediting Alvarez\'s original experiment to Brooks distorts intellectual ownership and misleads readers.',
      'Presenting published research as personal classroom observation commits direct academic plagiarism.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'quest-4', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'What is the strict **1-to-1 bibliographic parity rule** when conducting a final pre-submission audit of an IRR or IWA?',
    answer: 'Every in-text citation appears in the bibliography, and every bibliography entry is actually cited in-text',
    distractors: [
      'The bibliography must contain exactly one source per 1,000 words of essay body text',
      'Every paragraph must end with two identical parenthetical citations to the exact same website',
      'Authors who agree with the thesis go in the bibliography, while counterargument sources are omitted',
    ],
    rationale: 'Strict 1-to-1 parity prevents "ghost citations" (in-text sources missing from the reference list) and "padded bibliographies" (unread/uncited sources listed solely to inflate perceived research breadth).',
    wrongReasons: [
      'Source count depends on inquiry complexity, not a rigid one-source-per-thousand-words quota.',
      'Repeating identical citations mechanically in every paragraph neither reflects parity nor good synthesis.',
      'Every cited source—including counterarguments and stimulus texts—must appear accurately in the bibliography.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'quest-4', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'Under College Board AP Capstone policy on generative AI tools during Performance Tasks (IRR, TMP, IWA, IMP), which boundary MUST students strictly uphold?',
    answer: 'All drafting, analysis, synthesis, and writing must remain authentically student-authored with full process verification',
    distractors: [
      'Students may have generative AI draft the entire 2,000-word IWA provided they swap ten adjectives afterward',
      'Students may invent fake peer-reviewed journal DOIs generated by a chatbot to strengthen their Works Cited',
      'Students are barred from using school library databases, spellcheckers, or librarian consultations',
    ],
    rationale: 'AP Capstone strictly prohibits passing off AI-generated drafting, analysis, or fabricated citations as student work; teachers verify authentic student authorship through iterative checkpoints and drafts.',
    wrongReasons: [
      'Submitting AI-drafted prose with minor adjective edits violates AP Capstone originality rules and risks score cancellation.',
      'Hallucinated or fabricated citations violate academic honesty and collapse credibility instantly upon verification.',
      'Scholarly library databases, basic spelling tools, and librarian research guidance remain fully legitimate supports.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'When inserting an edited short quotation into an IWA sentence, how should a student indicate (a) an omitted middle clause and (b) a clarifying noun added inside the quote?',
    answer: 'Use an ellipsis (`...`) for omitted words and square brackets (`[city planners]`) for editorial insertions',
    distractors: [
      'Omit words silently without punctuation and place editorial additions inside bold exclamation points',
      'Place omitted sections inside parentheses and italicize every third word of the original author\'s quote',
      'Rewrite the quote freely without brackets because quotation marks allow casual wording changes',
    ],
    rationale: 'Ellipses (`...`) mark omissions (without distorting original meaning!) and square brackets (`[...]`) mark grammatical or clarifying insertions cleanly, preserving complete textual fidelity.',
    wrongReasons: [
      'Silently dropping words or altering text without brackets misrepresents the author\'s exact quoted language.',
      'Parentheses belong to the original author or citations; brackets specifically distinguish editor clarifications.',
      'Quotation marks strictly promise verbatim accuracy except where marked transparently by brackets or ellipses.',
    ],
  },

  // ===================== UNIT 5: TEAM, TRANSFORM, AND TRANSMIT (TTT — +20 items: 5.1=6, 5.2=7, 5.3=7) =====================
  // Topic 5.1 (+6 items)
  {
    unit: 5, topicId: '5.1', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'During TMP preparation, a 4-member team discovers that Member 3\'s Ethical lens and Member 4\'s Political lens found nearly identical case studies. What is the BEST team pivot before finalizing slides?',
    answer: 'Re-scope Member 4 to statutory enforcement and funding mechanisms so each lens adds unique analytical value',
    distractors: [
      'Have both members present the exact same case studies back-to-back to stretch time to ten minutes',
      'Drop Member 4 from speaking during the TMP while keeping her name on the opening title slide',
      'Combine all four students into one single Economic lens and erase Ethical and Political views',
    ],
    rationale: 'High-performing teams eliminate redundancy proactively by sharpening each lens\'s distinct contribution—turning overlap into complementary depth (ethical principles vs. statutory enforcement and funding).',
    wrongReasons: [
      'Repeating identical case studies back-to-back signals poor team coordination and wastes limited TMP minutes.',
      'Silencing a teammate violates equitable TMP participation standards and weakens collaborative scoring.',
      'Collapsing four lenses into one eliminates the multi-perspective breadth central to Performance Task 1.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'What is the official timing window for the **Team Multimedia Presentation (TMP)**, and why does rehearsing with a strict timer matter on rubric scoring?',
    answer: '8–10 minutes total (plus 1 Oral Defense question per teammate); overtime or rushed endings erode cohesion',
    distractors: [
      '25–30 minutes total so every team member can read their full 1,200-word IRR aloud verbatim',
      '2–3 minutes total using strictly a single static title slide with zero spoken transitions',
      'Unlimited time as long as every speaker finishes reading every bibliography citation aloud',
    ],
    rationale: 'The TMP must synthesize all lenses and evaluate solutions crisply within 8–10 minutes; timed dry runs balance speaker airtime evenly and prevent cutting off conclusions or limitations at the buzzer.',
    wrongReasons: [
      'Reading IRRs verbatim exceeds the 8–10 minute window by more than triple and destroys audience engagement.',
      'A 2-minute single-slide summary cannot synthesize multiple lenses, evidence, and evaluated solutions.',
      'Strict 8–10 minute boundaries apply, and references are cited visually on slides rather than read aloud.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'quest-5', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'A TMP team proposes three competing solutions to urban food deserts—mobile produce vans, grocery tax credits, and community co-ops—and must recommend ONE prioritized plan. Which evaluation move earns top TMP rubric marks?',
    answer: 'Weigh all three options against shared criteria (cost, reach, timeline) before recommending',
    distractors: [
      'Pick whichever teammate spoke first and dismiss the other two options without citing any data',
      'Present all three options neutrally and refuse to evaluate feasibility, limitations, or trade-offs',
      'Invent imaginary city budget numbers to make the team\'s favorite option look 100% free of cost',
    ],
    rationale: 'Evaluating competing resolutions against explicit, evidence-backed criteria (equity reach, fiscal sustainability, implementation hurdles) showcases mature collaborative judgment rather than arbitrary preference.',
    wrongReasons: [
      'Choosing by speaking order without comparative evidence signals weak reasoning and shallow collaboration.',
      'Stopping at neutral listing misses the TMP\'s core mandate to evaluate resolutions and justify a conclusion.',
      'Fabricating municipal cost figures violates academic integrity and collapses under Oral Defense scrutiny.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Why does the AP Seminar **Team Oral Defense** ask each student an individual question about *team collaboration and decision-making* rather than only asking about that student\'s own IRR?',
    answer: 'Assesses whether every member actively shaped shared research synthesis, trade-offs, and final conclusions',
    distractors: [
      'Tests whether students memorized their teammates\' home addresses and birth dates',
      'Allows one strong speaker to interrupt and answer every question on behalf of quieter teammates',
      'Replaces the requirement for teams to submit visual slides alongside their spoken presentation',
    ],
    rationale: 'Individual Team Oral Defense questions verify genuine intellectual interdependence—probing how a teammate\'s opposing source reshaped the solution, how conflicts were resolved, and why rejected paths were dropped.',
    wrongReasons: [
      'Oral Defense probes collaborative research judgment and evidence synthesis, never personal biographical trivia.',
      'Each student must answer their own assigned defense question independently without teammates stepping in.',
      'Visual multimedia slides remain an integral scored element of the TMP alongside Oral Defense.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Midway through PT1, Teammate C misses two agreed draft deadlines, risking the team\'s shared synthesis timeline. What is the most constructive, rubric-aligned collaborative response?',
    answer: 'Hold a brief check-in to surface obstacles, adjust shared milestones transparently, and document workflow norms',
    distractors: [
      'Secretly write Teammate C\'s entire Individual Research Report yourself and submit it under her name',
      'Refuse to share the team slide deck with Teammate C until five minutes before live grading',
      'Quit speaking to the teacher or teammates and delete all shared research folders permanently',
    ],
    rationale: 'Healthy collaboration diagnoses workload or search roadblocks early, recalibrates realistic checkpoints, and notifies the teacher if sustained non-participation threatens equitable team function—while NEVER ghostwriting another student\'s IRR.',
    wrongReasons: [
      'Ghostwriting a teammate\'s IRR is serious academic misconduct that jeopardizes both students\' AP scores.',
      'Withholding the shared deck guarantees a disjointed TMP that hurts the entire group\'s collaborative score.',
      'Deleting shared files sabotages team deliverables rather than resolving scheduling friction constructively.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'quest-5', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'How do the **IRR** (PT1) and **TMP** (PT1) complement each other cleanly inside Performance Task 1?',
    answer: 'Individual IRRs supply objective lens depth; the TMP synthesizes those lenses into one team-evaluated argument',
    distractors: [
      'The IRR argues a personal solution loudly, while the TMP avoids stating any conclusion at all',
      'Both the IRR and the TMP must be written collaboratively by all four students inside one shared file',
      'The TMP happens first in September, and students never reference their IRR findings during slides',
    ],
    rationale: 'PT1 moves cleanly from individual depth (objective 1,200-word IRRs examining separate lenses) to collective transformation (an 8–10 minute TMP weaving every lens into one unified, trade-off-aware solution).',
    wrongReasons: [
      'That reverses PT1 roles: IRRs report lens perspectives objectively, while the TMP evaluates and defends a team resolution.',
      'Each student writes and submits their own independent IRR; only the TMP slides and delivery are team-produced.',
      'IRRs supply the scholarly foundation that feeds directly into TMP synthesis and Oral Defense.',
    ],
  },

  // Topic 5.2 (+7 items)
  {
    unit: 5, topicId: '5.2', practiceId: 'quest-5', difficulty: 'foundation', cognitiveProcess: 'evaluate',
    prompt: 'A student fills Slide 4 of her Individual Multimedia Presentation (IMP) with a 180-word paragraph in 11-point gray font on a pale yellow background and reads it word-for-word. Which TWO presentation-design principles fail most severely?',
    answer: 'Cognitive-load overload (dense script wall) and low visual color contrast hurting legibility',
    distractors: [
      'Overuse of high-contrast visual data charts and concise 5-word headline takeaways',
      'Excessive eye contact with the audience caused by reading directly from dense slide text',
      'Including an inline source citation at the bottom edge of an original data graphic',
    ],
    rationale: 'Audience comprehension drops sharply when listeners must read 180-word text walls while listening simultaneously; low gray-on-yellow contrast compounds strain. Strong slides pair high-contrast headlines with clean visuals and spoken elaboration.',
    wrongReasons: [
      'Concise headlines and high-contrast data charts exemplify effective slide design rather than defects.',
      'Reading dense paragraphs off a screen breaks eye contact rather than producing excessive engagement.',
      'Citing data graphics directly on the slide where they appear is a core academic-integrity best practice.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'During an IMP on pediatric lead-pipe replacement, a student wants to show how replacement costs compare across four cities. Which slide visual communicates this comparison MOST effectively?',
    answer: 'A clean zero-baseline bar chart with labeled city bars, clear dollar units, and an inline source citation',
    distractors: [
      'A dense 9-column raw spreadsheet screenshot shrunk to 8-point font with zero axis labels',
      'Four decorative stock photos of copper plumbing wrenches with no numerical data displayed',
      'A 3-D exploded pie chart displaying unrounded 6-decimal percentages across twenty unlabeled slices',
    ],
    rationale: 'A clean zero-baseline bar chart with crisp labels, exact units, and an inline source citation enables instant audience comparison in three seconds while reinforcing quantitative credibility.',
    wrongReasons: [
      'Tiny unedited spreadsheet screenshots are unreadable from across a room and obscure the central takeaway.',
      'Decorative wrench clip art adds zero quantitative evidence to a cross-city cost comparison.',
      '3-D pie charts distort visual proportions and are poorly suited to comparing absolute city dollar figures.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'What is the official time window for the **Individual Multimedia Presentation (IMP)** in Performance Task 2 (excluding Oral Defense questions), and how should pacing allocate those minutes?',
    answer: '6–8 minutes total: brief context/stimulus link -> thesis & multi-perspective evidence -> limitations & conclusion',
    distractors: [
      '15–20 minutes total, matching the length of an AP Research Presentation and Oral Defense',
      '60–90 seconds total, functioning strictly as an elevator pitch without citing specific evidence',
      '12–15 minutes spent summarizing every stimulus text before stating the thesis in the final ten seconds',
    ],
    rationale: 'The IMP runs 6–8 minutes (followed by 2 Oral Defense questions); disciplined pacing devotes ~1 min to context/stimulus link, ~4–5 min to synthesized multi-perspective evidence, and ~1–2 min to counterarguments, limitations, and implications.',
    wrongReasons: [
      '15–20 minutes is the official AP Research POD window, not AP Seminar\'s 6–8 minute IMP window.',
      'A 90-second pitch cannot substantiate an evidence-based multi-perspective IWA argument.',
      'Delaying the thesis until the final ten seconds exceeds the 8-minute cap and buries the student\'s own argument.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'How should a presenter calibrate **academic register and jargon** when presenting a biomedical IWA (such as mRNA vaccine cold-chain logistics) to a general AP Seminar panel?',
    answer: 'Define specialized terms briefly in plain language while maintaining formal, precise, objective academic tone',
    distractors: [
      'Pack every sentence with undefined biochemical acronyms to prove scholarly superiority over listeners',
      'Switch to casual text-message slang ("super chill vibes") so the topic feels relaxed and informal',
      'Avoid mentioning any scientific mechanisms at all and talk strictly about personal feelings',
    ],
    rationale: 'Audience-centered academic communication translates essential domain terminology cleanly (e.g., briefly defining "ultra-cold chain") without sacrificing analytical precision or formal register.',
    wrongReasons: [
      'Undefined jargon alienates an interdisciplinary audience and undermines persuasive clarity.',
      'Informal slang weakens academic ethos and mismatches the AP Seminar presentation rubric.',
      'Dropping core scientific evidence removes the empirical backbone needed to support the thesis.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'quest-5', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'A student adapts her 2,000-word IWA into a 7-minute IMP by reading Sections 1 through 3 aloud until time runs out, cutting off her counterargument and resolution. What transformation error occurred?',
    answer: 'Treated the IMP as an oral reading of the paper instead of re-engineering key claims for spoken pacing',
    distractors: [
      'Included too many concise visual diagrams that sped up her delivery past the 6-minute floor',
      'Spoke directly to the audience with brief cue cards rather than staring down at printed pages',
      'Highlighted her limitations and counterargument too early during the opening context slide',
    ],
    rationale: '"Transform and Transmit" means re-architecting written prose into a spoken multimedia experience (~950–1,050 spoken words at ~140 wpm) so thesis, key evidence, counterargument, and limitations ALL land cleanly inside 6–8 minutes.',
    wrongReasons: [
      'Her presentation ran over time from reading raw paper prose, not under time from concise visuals.',
      'Using brief cue cards with strong eye contact improves pacing rather than causing mid-paper cutoff.',
      'Her counterargument and resolution were cut off at the end rather than placed prematurely.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Which slide-accessibility practice supports BOTH visual clarity for room audiences and UDL readability for learners with low vision?',
    answer: 'Generous sans-serif font size (>= 24 pt), high foreground-background contrast, and clean focal hierarchy',
    distractors: [
      'Spinning 3-D word-art animations over busy full-bleed patterned photographs on every slide',
      'Color-coding chart bars solely in pale red and pale green with zero direct data labels',
      'Filling every square inch of the slide with 10-point italicized footnotes in neon cyan',
    ],
    rationale: 'Large clean typography, strong contrast, direct chart labels (not color alone!), and purposeful whitespace make multimedia slides immediately readable for every audience member.',
    wrongReasons: [
      'Motion clutter and busy backgrounds distract listeners and severely reduce text legibility.',
      'Relying on red/green color alone excludes color-vision-deficient viewers when direct labels are omitted.',
      'Tiny italicized neon text strains eyes and destroys visual hierarchy across a presentation room.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Why must every statistic, photograph, or chart displayed on a TMP or IMP slide include a concise **on-slide attribution** (e.g., "Source: U.S. Census Bureau, 2024") in addition to a final Works Cited slide?',
    answer: 'Lets listeners verify the authority and recency of each claim at the exact moment it appears',
    distractors: [
      'Eliminates the need for the speaker to mention any evidence orally during the presentation',
      'Allows teams to omit the full bibliography slide from their submitted presentation deck',
      'Guarantees that every chart automatically satisfies statistical significance at p < 0.01',
    ],
    rationale: 'On-slide attribution connects data visually to its credible publisher in real time (just like in-text citations in a paper), while the final reference slide supplies complete bibliographic details.',
    wrongReasons: [
      'Speakers still interpret and synthesize visual evidence orally rather than letting slides stand silent.',
      'On-slide source tags pair with—rather than replace—a complete closing bibliography slide.',
      'Citing a chart documents provenance transparently; it does not alter underlying statistical p-values.',
    ],
  },

  // Topic 5.3 (+7 items)
  {
    unit: 5, topicId: '5.3', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'During IMP Oral Defense, the teacher asks: "Which source most challenged your initial assumptions, and how did it reshape your argument?" Which response structure earns the highest defense score?',
    answer: 'Name the specific source/finding directly -> explain the initial assumption it disrupted -> show the exact thesis revision',
    distractors: [
      'Say "None of my sources challenged me because my original opinion was 100% right from day one"',
      'Summarize the entire 7-minute slide deck over again from Slide 1 without answering the question',
      'Name a random author without recalling what the source actually found or how it affected the paper',
    ],
    rationale: 'Top Oral Defense answers are direct, specific, and reflective: anchoring the reply in one concrete source and tracing how its tension sharpened the student\'s final claim proves authentic mastery.',
    wrongReasons: [
      'Claiming zero assumptions shifted signals rigid confirmation bias and misses reflective inquiry growth.',
      'Re-reciting the prepared presentation evades the defense prompt and wastes limited response time.',
      'Dropping an author\'s name without concrete findings or impact shows superficial source command.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'During TMP Oral Defense, a grader asks: "How did your team decide to exclude one proposed solution that a teammate researched?" What makes an answer stand out as genuinely collaborative?',
    answer: 'Cite the shared evaluation criterion and concrete evidence that led the whole team to prioritize a stronger option',
    distractors: [
      'Blame that teammate publicly for doing poor research while praising your own slides exclusively',
      'Claim the team never disagreed once and simply skipped discussing any alternative solutions',
      'Say "We ran out of slide space on Tuesday night, so we deleted it randomly without reading it"',
    ],
    rationale: 'Demonstrating evidence-based collective triage (e.g., "Our shared feasibility matrix showed Option B exceeded city bond caps by 3x, so we integrated its equity safeguard into Option A") highlights mature team reasoning.',
    wrongReasons: [
      'Publicly blaming a teammate undermines collaborative professionalism and team accountability.',
      'Pretending zero trade-offs occurred misses the chance to showcase constructive multi-lens deliberation.',
      'Admitting arbitrary deletion without reading reveals weak teamwork and unexamined decision-making.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'quest-5', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Which set of **vocal and nonverbal delivery habits** most strongly reinforces audience trust during a live TMP or IMP?',
    answer: 'Measured vocal pace, deliberate pauses on key data, natural gestures, and steady room-wide eye contact',
    distractors: [
      'Rapid monotone speed-reading while hiding behind a laptop screen for the entire eight minutes',
      'Turning your back completely to the panel to point continuously at wall-to-wall bullet text',
      'Pacing erratically across the room while apologizing repeatedly before every single slide change',
    ],
    rationale: 'Confident, audience-facing delivery—varying vocal emphasis, pausing briefly after crucial statistics, and scanning eye contact across the panel—enhances clarity and communicates genuine command of the research.',
    wrongReasons: [
      'Monotone speed-reading behind a laptop disconnects the speaker from the panel and blurs key claims.',
      'Facing away from listeners muffles vocal projection and turns slides into a crutch.',
      'Restless pacing and repeated self-apologies distract listeners and undercut scholarly ethos.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'quest-4', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'In IMP Oral Defense, a grader asks a tough question about a real limitation the student did NOT fully solve ("How would rural counties without local broadband fund your telehealth proposal?"). What is the strongest response?',
    answer: 'Acknowledge the limit honestly, cite relevant grant evidence, and note open research needs',
    distractors: [
      'Invent a fictional $50-billion federal law passed yesterday to sound completely infallible',
      'Snap back that rural counties are outside the grader\'s right to ask about during defense',
      'Freeze silently and declare that the entire telehealth argument is now completely invalid',
    ],
    rationale: 'Scholarly defense rewards poised honesty under pressure: validating the boundary, bridging to evidence-based funding mechanisms (such as FCC/USDA broadband grants), and candidly framing open implementation questions builds high ethos.',
    wrongReasons: [
      'Fabricating legislation violates integrity and immediately destroys credibility with informed panelists.',
      'Defensive hostility signals poor academic professionalism and avoids engaging a legitimate limitation.',
      'A real implementation boundary calls for thoughtful qualification—not abandoning a well-researched argument.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'During an IMP, a speaker finishes her stimulus-connection slide and pivots into her counterargument slide. Which spoken **signpost transition** keeps listeners oriented most cleanly?',
    answer: '"While urban transit data backs fare caps, suburban critics raise a tax-base objection..."',
    distractors: [
      '"Okay, uh, next slide—this slide has some stuff about suburbs and taxes."',
      '"I am skipping three slides because I talked too long on the introduction."',
      '"Now read the bottom paragraph on the screen silently for forty-five seconds."',
    ],
    rationale: 'Strong oral signposting summarizes the completed point briefly and names the logical relationship ("While X..., critics raise Y...") to the upcoming slide, making spoken line of reasoning effortless to follow.',
    wrongReasons: [
      'Vague filler ("some stuff") hides the logical relationship between evidence and counterargument.',
      'Announcing frantic slide skipping signals poor rehearsal and breaks argumentative coherence.',
      'Forcing listeners into silent screen-reading stalls oral momentum and exposes text-heavy slide design.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'quest-5', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'How many Oral Defense questions does each student answer after the **TMP** versus after the **IMP** in official AP Seminar assessments?',
    answer: '1 individual question per teammate after the TMP; 2 individual questions after the IMP',
    distractors: [
      '10 rapid-fire multiple-choice trivia questions after both the TMP and the IMP',
      'Zero oral questions after the TMP; 6 questions lasting 45 minutes after the IMP',
      '1 collective group answer read in unison after the IMP; zero questions after the TMP',
    ],
    rationale: 'In PT1, each team member answers 1 Oral Defense question (focusing on collaboration and shared synthesis); in PT2, the individual presenter answers 2 Oral Defense questions (probing reflection, evidence, and extensions).',
    wrongReasons: [
      'AP Seminar Oral Defense uses open-ended reflective prompts, never 10 multiple-choice trivia drills.',
      'Both TMP (1/student) and IMP (2/student) include scored Oral Defense components.',
      'IMP is strictly an individual task with 2 individual defense questions, and TMP always includes 1 per member.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'quest-5', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'Why is rehearsing **impromptu defense answers** aloud with classmates—rather than memorizing scripted word-for-word speeches—the smartest preparation for Oral Defense?',
    answer: 'Builds agile evidence recall so students answer the exact prompt asked instead of reciting stiff canned prose',
    distractors: [
      'Ensures students never have to know which authors or data points appear in their own paper',
      'Guarantees the teacher will reveal the exact Oral Defense questions three weeks in advance',
      'Replaces the requirement to time the prepared 6–8 minute multimedia presentation',
    ],
    rationale: 'Memorized scripts collapse when a panelist asks an unexpected follow-up; practicing unscripted aloud builds fluency in retrieving specific sources, lenses, and limitations tailored to the exact question asked.',
    wrongReasons: [
      'Agile defense relies on deep familiarity with your own sources and data rather than ignoring them.',
      'Official College Board Oral Defense prompts are selected from the rubric bank without advance disclosure of exact choices.',
      'Both timed presentation rehearsal and unscripted Oral Defense practice are essential.',
    ],
  },
];

module.exports = { SEMINAR_ITEMS_DEEPENING };
