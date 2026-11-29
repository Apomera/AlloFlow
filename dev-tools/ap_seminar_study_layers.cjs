#!/usr/bin/env node
'use strict';

// Study layers for the AP Seminar Native Learning Library (5 QUEST Big Ideas / Units, 15 topics 1.1-5.3):
// 5 quickReference cards, 25 glossary terms, 6 misconceptionRemediationPlaybooks,
// 5 unscored EOC & Performance Task workshops (EOC Part A, EOC Part B, IRR, IWA, Oral Defense & Multimedia),
// 15 unique flashcards (all back >= 80c), 5 memoryAids, 15 topicDiagnosticRoutes,
// 8 studySessionPlans, 5 spacedReviewPlans, 5 unitReviewRoutes, 3 reviewLadders, 3 40-MCQ practiceForms.

const { SEMINAR_UNITS, unitReferences } = require('./ap_seminar_blueprint.cjs');

function chId(unitNum) {
  return `ap-sem-ch-${String(unitNum).padStart(2, '0')}`;
}

function unitId(unitNum) {
  return SEMINAR_UNITS[unitNum - 1].id;
}

function buildSeminarStudyLayers(chapters, items) {
  // 1. Quick Reference Cards (5 — 1 per QUEST Big Idea)
  const quickReference = [
    {
      id: 'ap-sem-qr-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Unit 1 Quick Reference (QUE): Research Questions, Search Strategy & Eight Lenses',
      formulas: [
        'Focused Research Question Criteria: Open-ended (not yes/no), debatable, researchable with scholarly sources, scoped to context/population/time, and non-leading.',
        'Eight Core AP Seminar Lenses: Cultural/Social, Economic, Environmental, Ethical, Futuristic, Historical, Political/Legal, Scientific/Technological.',
        'Boolean Search Operators: AND narrows (requires both terms), OR broadens (synonyms), NOT excludes noise, "quotes" lock exact phrases.',
        'Source Tier Hierarchy: Peer-reviewed journals & government/archival primary data > investigative journalism & think tanks > general web commentary.',
      ],
      decisionRules: [
        'Reject binary "Is X good or bad?" or loaded "Why does X always fail?" questions; reframe as "To what extent..." or "How effectively..."',
        'Distinguish a broad LENS (e.g., Economic lens) from a specific PERSPECTIVE (e.g., small-farm owners versus municipal bondholders inside that economic lens).',
        'Verify that your inquiry connects meaningfully to a thematic thread across at least two stimulus materials when building an IWA.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'ap-sem-qr-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Unit 2 Quick Reference (UAA): Line of Reasoning, Evidence & Methodological Rigor',
      formulas: [
        'EOC Part A 3-Prompt Spine: (1) Main argument/thesis, (2) Line of reasoning (ordered claim-to-claim architecture), (3) Effectiveness/credibility of evidence.',
        'Argument Anatomy: Claim (debatable assertion) + Evidence (data, cases, testimony) + Commentary/Warrant (logical bridge showing HOW evidence proves claim).',
        'Methodological Audit: Sample size (n), random vs. convenience sampling, control group, longitudinal vs. cross-sectional scope, operational definitions, attrition.',
        'Causation Gate: Correlation alone NEVER proves causation; check confounding variables, reverse causality, and controlled experimental design.',
      ],
      decisionRules: [
        'When mapping a line of reasoning, trace HOW each section builds logically upon the prior claim rather than simply summarizing paragraphs in order.',
        'Evaluate evidence on BOTH relevance (does it actually address the claim?) and sufficiency/credibility (sample size, peer review, recency, limitations).',
        'Name explicit limitations (e.g., self-reported survey bias, small single-city sample, short follow-up window) to qualify generalizability accurately.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'ap-sem-qr-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Unit 3 Quick Reference (EMP): Perspectives, CRAAP/RAVENS & Logical Fallacies',
      formulas: [
        'CRAAP Source Test: Currency, Relevance, Authority, Accuracy, Purpose.',
        'RAVENS Source Test: Reputation, Ability to observe, Vested interest, Expertise, Neutrality, Support/corroboration.',
        'High-Frequency Fallacies: Straw man, Ad hominem, False dilemma, Slippery slope, Hasty generalization, Post hoc, Appeal to popularity/authority, Circular reasoning.',
        'Counterargument Cycle: Acknowledge strongest opposing viewpoint fairly -> Concede valid partial truth -> Refute or qualify with stronger evidence.',
      ],
      decisionRules: [
        'Never dismiss a source solely because it has a point of view; evaluate whether vested financial/ideological interest distorts its methodology or omissions.',
        'Choose the strongest real counterargument ("steel-manning") rather than attacking an exaggerated straw man.',
        'Distinguish a valid limitation/qualification from a fatal logical fallacy that invalidates the entire inference.',
      ],
      references: unitReferences(3),
    },
    {
      id: 'ap-sem-qr-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Unit 4 Quick Reference (SYN): Synthesis Theses, Source Conversation & Citation Ethics',
      formulas: [
        'AP Seminar Exam Weights: PT1 = 20% (IRR 10% + TMP/OD 10%), PT2 = 35% (IWA 24.5% + IMP 7% + OD 3.5%), EOC = 45% (Part A 13.5% + Part B 31.5%).',
        'True Synthesis Formula: Your Claim + Source A corroboration + Source B tension/qualification + Your analytical commentary linking both to thesis.',
        'Anti-Patchwriting Rule: Paraphrasing requires BOTH fresh sentence structure AND original wording plus an explicit in-text citation.',
        'EOC Part B Synthesis Floor: Synthesize at least 2 of the 4 provided stimulus sources around a unified theme into a NEW, original argument.',
      ],
      decisionRules: [
        'Avoid "source-by-source" laundry-list paragraphs (Paragraph 1 = Source A, Paragraph 2 = Source B); organize paragraphs by IDEAS and converse across sources.',
        'Keep one consistent citation style (APA, MLA, or Chicago) throughout the IRR or IWA, matching every in-text citation cleanly to the bibliography.',
        'Use signal phrases stating author credentials/context (e.g., "Epidemiologist Dr. Patel\'s 2024 longitudinal study demonstrates...") to establish credibility inline.',
      ],
      references: unitReferences(4),
    },
    {
      id: 'ap-sem-qr-05',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Unit 5 Quick Reference (TTT): Team Synergy, Slide Design & Oral Defense',
      formulas: [
        'TMP Structure (8-10 min): Unified team thesis + integrated individual lenses + evaluated solutions/trade-offs + equitable speaker transitions.',
        'IMP Structure (6-8 min): Hook/context + research question + stimulus connection + multi-perspective evidence + limitations & nuanced conclusion.',
        'Visual Slide Design: Minimal concise text, high contrast, labeled charts/data graphics, cited figures, zero dense script walls.',
        'Oral Defense Strategy: Answer directly first -> cite a specific source, lens, or methodological step -> explain WHY that choice strengthened the research.',
      ],
      decisionRules: [
        'In the Team Multimedia Presentation (TMP), do NOT glue four unrelated mini-presentations together; connect lenses into one shared solution or evaluation.',
        'Treat every Oral Defense question as an invitation to demonstrate reflective inquiry (how team debate, a surprising source, or a limitation reshaped your claim).',
        'Cite every visual chart, statistic, and image directly on the slide where it appears.',
      ],
      references: unitReferences(5),
    },
  ];

  // 2. Glossary (25 terms — 5 per QUEST unit)
  const glossarySpecs = [
    [1, 'QUEST Framework', 'The five recursive AP Seminar inquiry pillars: Question and Explore, Understand and Analyze, Evaluate Multiple Perspectives, Synthesize Ideas, and Team, Transform, and Transmit.'],
    [1, 'Research Lens vs. Perspective', 'A lens is a broad disciplinary filter (such as Economic or Ethical), whereas a perspective is a specific stakeholder viewpoint or argument operating within that lens.'],
    [1, 'Boolean Search Logic', 'Structured database query operators (AND, OR, NOT, quotation marks, truncation) used to narrow, broaden, or filter scholarly search results systematically.'],
    [1, 'Scope and Feasibility', 'Bounding a research question by geography, timeframe, population, and available peer-reviewed evidence so the inquiry can be answered rigorously within word limits.'],
    [1, 'Leading Question', 'A flawed research prompt that embeds an unexamined presupposition or preferred conclusion (such as "Why should X be banned?"), biasing evidence selection from the start.'],
    [2, 'Line of Reasoning', 'The logical chain connecting an overarching thesis through ordered sub-claims, supporting evidence, and explanatory commentary so each step justifies the next.'],
    [2, 'Warrant / Analytical Commentary', 'The explicit reasoning explaining HOW and WHY a cited piece of evidence supports a specific claim rather than letting a quotation stand unexplained.'],
    [2, 'Confounding Variable', 'An unmeasured outside factor correlated with both the supposed cause and the observed outcome, invalidating naive causal claims from observational data.'],
    [2, 'Selection / Sampling Bias', 'Systematic distortion occurring when study participants are non-randomly recruited (e.g., voluntary online polls), preventing valid generalization to a broader population.'],
    [2, 'Argumentative Limitation', 'A boundary condition, methodological constraint, or counter-case restricting where, when, or for whom a claim or solution holds true.'],
    [3, 'CRAAP / RAVENS Evaluation', 'Structured credibility checklists assessing source Currency, Relevance, Authority, Accuracy, Purpose (CRAAP) and Reputation, Ability to observe, Vested interest, Expertise, Neutrality, Support (RAVENS).'],
    [3, 'Vested Interest / Conflict of Interest', 'A financial, institutional, or political stake that may incentivize a source or sponsor to emphasize favorable findings and minimize adverse evidence.'],
    [3, 'Straw Man Fallacy', 'Misrepresenting or oversimplifying an opponent\'s argument into an easily attacked caricature instead of engaging its strongest evidence-backed formulation.'],
    [3, 'False Dilemma (False Dichotomy)', 'Presenting only two extreme options as mutually exclusive when nuanced middle-ground, hybrid, or alternative solutions actually exist.'],
    [3, 'Concession and Refutation', 'Acknowledging the valid partial merit of an opposing perspective (concession) before explaining with stronger evidence why your qualified position remains more compelling (refutation).'],
    [4, 'True Evidence Synthesis', 'Weaving multiple sources into direct dialogue within idea-driven paragraphs — comparing agreements, tensions, and gaps — to build a new, original claim.'],
    [4, 'Individual Research Report (IRR)', 'A 1,200-word Performance Task 1 individual paper examining a single lens of a team research question objectively across multiple perspectives without arguing a single solution.'],
    [4, 'Individual Written Argument (IWA)', 'A 2,000-word Performance Task 2 original, evidence-based argument driven by a student-crafted research question connected thematically to official stimulus materials.'],
    [4, 'Patchwriting', 'Improper paraphrasing that keeps an original author\'s sentence structure while swapping a few synonyms — a form of plagiarism even when accompanied by a citation.'],
    [4, 'Signal Phrase Attribution', 'Introducing cited material inline with the author\'s name, relevant credentials, and institutional context so readers immediately see why the source merits weight.'],
    [5, 'Team Multimedia Presentation (TMP)', 'An 8-10 minute collaborative Performance Task 1 presentation synthesizing team members\' individual lenses into a unified evidence-based resolution or evaluation.'],
    [5, 'Individual Multimedia Presentation (IMP)', 'A 6-8 minute Performance Task 2 presentation translating the IWA\'s research question, multi-perspective evidence, and qualified conclusions for a live audience.'],
    [5, 'Oral Defense (OD)', 'Unscripted post-presentation questioning requiring students to justify research choices, source credibility, team collaboration dynamics, or real-world implications with specific evidence.'],
    [5, 'Cognitive Load in Slide Design', 'Overwhelming audience working memory with dense text paragraphs on slides instead of concise visual anchors that complement spoken delivery.'],
    [5, 'Constructive Team Consensus', 'Collaborative decision-making that reconciles conflicting evidence across individual team lenses into a coherent shared claim while transparently documenting trade-offs.'],
  ];

  const glossary = glossarySpecs.map(([unit, term, definition], idx) => ({
    id: `ap-sem-gloss-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    term,
    definition,
    references: unitReferences(unit),
  }));

  // 3. Misconception Remediation Playbooks (6)
  const misconceptionRemediationPlaybooks = [
    {
      id: 'ap-sem-pb-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Refining Broad Topics and Binary Questions into Researchable AP Seminar Inquiries',
      targetMisconception: 'Writing yes/no questions ("Is social media harmful?") or unresearchable broad topics ("Climate change") instead of scoped, multi-perspective inquiries.',
      stages: [
        { stage: 1, title: 'Eliminate Binary and Leading Stems', instruction: 'Replace "Is/Should/Why is X bad?" with open analytical stems like "To what extent..." or "How effectively can..."' },
        { stage: 2, title: 'Bound Scope by Context and Population', instruction: 'Add specific geography, institution, age cohort, or policy mechanism so credible peer-reviewed studies directly apply.' },
        { stage: 3, title: 'Stress-Test Multiple Lenses', instruction: 'Confirm at least three distinct stakeholder perspectives and two competing lenses exist before locking the question.' },
      ],
      references: unitReferences(1),
    },
    {
      id: 'ap-sem-pb-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Mapping Line of Reasoning Instead of Paragraph-by-Paragraph Summary (EOC Part A)',
      targetMisconception: 'Listing "First the author says X, then says Y" without explaining the logical links connecting sub-claims to the main thesis.',
      stages: [
        { stage: 1, title: 'Isolate the Central Claim First', instruction: 'State the author\'s overarching thesis in your own precise words before touching body paragraphs.' },
        { stage: 2, title: 'Trace Logical Connectors Between Sub-Claims', instruction: 'Explain HOW Claim 1 establishes a problem or premise that logically requires Claim 2, leading step-by-step to the conclusion.' },
        { stage: 3, title: 'Audit Evidence Relevance and Gaps', instruction: 'Assess whether each cited statistic, case study, or expert quote genuinely substantiates its specific sub-claim — and note omissions.' },
      ],
      references: unitReferences(2),
    },
    {
      id: 'ap-sem-pb-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Evaluating Source Credibility Nuancedly Beyond "Biased = Bad"',
      targetMisconception: 'Dismissing every opinionated source automatically or assuming any ".org" or ".edu" webpage is automatically peer-reviewed.',
      stages: [
        { stage: 1, title: 'Inspect Credentials, Publisher & Funding', instruction: 'Apply RAVENS/CRAAP to verify author expertise, peer-review rigor, primary data transparency, and financial or institutional sponsors.' },
        { stage: 2, title: 'Distinguish Perspective from Distortion', instruction: 'Recognize that advocacy reports can still contribute primary stakeholder perspectives when corroborated against neutral empirical data.' },
        { stage: 3, title: 'Spot Specific Methodological or Logical Flaws', instruction: 'Name concrete issues (small convenience sample, cherry-picked timeframe, false dilemma) rather than vague labels like "biased."' },
      ],
      references: unitReferences(3),
    },
    {
      id: 'ap-sem-pb-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Moving from Source-by-Source Summaries to True Multi-Source Synthesis',
      targetMisconception: 'Organizing EOC Part B or IWA body paragraphs around individual sources ("Paragraph 1 = Source A; Paragraph 2 = Source B") instead of unified ideas.',
      stages: [
        { stage: 1, title: 'Lead Every Paragraph with YOUR Analytical Claim', instruction: 'Write a debatable topic sentence stating a distinct reason supporting your original thesis, never a source author\'s name.' },
        { stage: 2, title: 'Put At Least Two Sources in Direct Conversation', instruction: 'Pair sources that corroborate, complicate, or expose trade-offs in one another inside the SAME paragraph.' },
        { stage: 3, title: 'Anchor Commentary Back to Thesis and Limitations', instruction: 'Close each synthesis block by explaining what the combined evidence proves and where its boundaries lie.' },
      ],
      references: unitReferences(4),
    },
    {
      id: 'ap-sem-pb-05',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Preventing Patchwriting and Citation Drift in IRR and IWA Drafts',
      targetMisconception: 'Assuming swapping a few words with synonyms plus adding a parenthetical citation qualifies as legitimate paraphrasing.',
      stages: [
        { stage: 1, title: 'Close the Source Before Paraphrasing', instruction: 'Read the passage for meaning, look away, write the core idea in your own syntax, then verify no distinctive phrasing was copied.' },
        { stage: 2, title: 'Pair Signal Phrases with Consistent Citations', instruction: 'Introduce author credentials inline and format every in-text citation and reference entry in one uniform style (APA, MLA, or Chicago).' },
        { stage: 3, title: 'Quote Sparingly for Precision Only', instruction: 'Reserve direct quotations for vivid primary phrasing or exact definitions; integrate them smoothly into your own grammar.' },
      ],
      references: unitReferences(4),
    },
    {
      id: 'ap-sem-pb-06',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Unifying Team Lenses in the TMP and Answering Oral Defense Questions with Evidence',
      targetMisconception: 'Delivering disconnected individual IRR reports back-to-back in the TMP or giving vague personal opinions during Oral Defense.',
      stages: [
        { stage: 1, title: 'Build One Shared Team Thesis and Solution Criteria', instruction: 'Agree on shared evaluation criteria (cost, equity, feasibility) so every teammate\'s lens feeds the same verdict.' },
        { stage: 2, title: 'Script Explicit Cross-Lens Bridges', instruction: 'Link speaker transitions directly ("While Priya\'s economic data shows..., Marcus\'s ethical analysis reveals...").' },
        { stage: 3, title: 'Use the Claim-Evidence-Reflection Defense Frame', instruction: 'Answer Oral Defense prompts directly, name a concrete source or team decision, and explain how it refined your final conclusion.' },
      ],
      references: unitReferences(5),
    },
  ];

  // 4. Five Unscored AP Seminar EOC & Performance Task Workshops
  const constructedResponseWorkshops = [
    {
      id: 'ap-sem-ws-01',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Workshop 1 (EOC Part A Argument Analysis): Deconstructing Claim, Line of Reasoning & Evidence Effectiveness',
      frqType: 'End-of-Course Exam Part A (30 Minutes Suggested — Unscored Practice)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'Read the following original mini-excerpt adapted for AP Seminar practice: "Municipal transit agencies increasingly promote fare-free bus networks as an immediate cure for urban traffic congestion. Yet a 2023 regional audit of three mid-sized European cities found that while total bus ridership rose 24% after fares dropped to zero, 78% of new rides replaced walking and cycling trips rather than private car commutes. Meanwhile, eliminating farebox revenue forced two of those cities to defer electric-bus purchases and trim evening route frequency by 12%, disproportionately hurting late-shift hospital and warehouse workers who prioritize reliability over ticket cost. Therefore, cities seeking meaningful emissions and congestion reductions should retain modest income-tiered fares and reinvest all proceeds into high-frequency bus-rapid-transit lanes." (a) Identify the author\'s main argument cleanly in your own words. (b) Explain the author\'s line of reasoning by tracing how each sub-claim connects logically to the thesis. (c) Evaluate the effectiveness and limitations of the author\'s evidence.',
      taskParts: [
        '(a) State the author\'s main thesis precisely without copying verbatim',
        '(b) Map the exact claim-to-claim line of reasoning (counter-premise -> ridership substitution -> fiscal trade-off -> policy recommendation)',
        '(c) Evaluate both strengths (specific quantitative breakdown, stakeholder impact) and limitations (three European cities generalizability, unnamed audit publisher)',
      ],
      planningFrame: [
        'Part (a) Main Argument: Cities aiming to cut traffic congestion and emissions should keep modest income-tiered bus fares to fund reliable, high-frequency transit infrastructure rather than adopting blanket fare-free policies.',
        'Part (b) Line of Reasoning Chain: (1) Introduces prevailing pro-fare-free claim -> (2) Undermines congestion premise via 78% walk/bike substitution data -> (3) Introduces unintended equity/fiscal consequence (lost revenue cuts night-shift service & green fleet upgrades) -> (4) Synthesizes both flaws to justify targeted income-tiered fares funding BRT frequency.',
        'Part (c) Evidence Evaluation: Effective because quantitative substitution ratio (78%) and concrete worker impact align tightly with the thesis; limited because the "2023 regional audit" lacks named authors/peer review, covers only three mid-sized European cities (limiting transfer to sprawling car-dependent metros), and omits direct empirical evidence proving income-tiered fares outperform general-tax funding.',
      ],
      successCriteria: [
        'Captures the full qualified thesis (BOTH rejecting blanket fare-free policy AND advocating income-tiered fares reinvested in frequency).',
        'Traces causal/logical transitions between all three sub-claims rather than listing isolated facts.',
        'Balances strengths (direct relevance to congestion/equity) with concrete methodological gaps (missing citation authority, narrow geographic sample, unverified counter-solution).',
      ],
      sampleOutline: [
        '1. Main Argument: Rather than eliminating bus fares entirely, cities should preserve modest income-tiered fares and direct that revenue into faster, more reliable bus service to achieve real congestion and emissions reductions.',
        '2. Line of Reasoning: The author opens by challenging the popular assumption that zero fares cut car traffic. First, the author shows that fare elimination mainly shifts walkers and cyclists onto buses (78% of new rides), failing to remove cars. Second, the author links lost farebox revenue to deferred electric buses and 12% evening service cuts harming late-shift workers. Together, these twin failures logically support the concluding proposal to retain tiered fares for reliability investments.',
        '3. Evidence Effectiveness: The statistical breakdown (24% ridership gain vs. 78% active-transit shift) strongly supports the congestion sub-claim, and the 12% evening cut concretely illustrates equity harm. However, credibility is weakened because the "2023 regional audit" cites no independent agency, relies on only three European cities whose urban density may not match North American cities, and supplies zero comparative evidence showing that income-tiered fares actually reduce car commuting.',
      ],
      commonPitfalls: [
        'Summarizing only half the thesis (saying "fare-free buses are bad" while omitting the income-tiered reinvestment recommendation).',
        'Giving a flat bullet list of facts in Part (b) without explaining HOW each claim builds logically toward the final policy conclusion.',
        'Praising or attacking the author\'s personal opinion in Part (c) instead of evaluating evidence relevance, source credibility, and methodological gaps.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'ap-sem-ws-02',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Workshop 2 (EOC Part B Evidence-Based Argument): Synthesizing 4 Original Stimulus Mini-Texts',
      frqType: 'End-of-Course Exam Part B (90 Minutes Suggested — Unscored Practice)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'Synthesize at least TWO of these four original stimulus briefs into a cohesive, evidence-based argument with a clear original thesis: [Source A — Urban Hydrology Report] Permeable concrete pavements cut storm runoff by 45% in pilot neighborhoods but cost 28% more upfront and require semi-annual vacuum maintenance to avoid clogging. [Source B — Municipal Finance Essay] Cash-strapped cities defer maintenance on specialized green infrastructure within five years unless dedicated stormwater fees ring-fence upkeep budgets. [Source C — Neighborhood Equity Survey] Low-income coastal districts suffer 3x higher flood-insurance claims yet receive under 20% of municipal green-infrastructure grants because grant scoring rewards matching neighborhood funds. [Source D — Historical Canal Case Study] Nineteenth-century European cities overcame fragmented flood control only when regional water boards combined shared taxation with binding maintenance audits. (a) Identify the unifying theme across the sources. (b) Draft a nuanced, defensible thesis advancing YOUR own argument. (c) Outline two idea-driven synthesis body paragraphs plus a counterargument/limitation block citing at least 3 sources in conversation.',
      taskParts: [
        '(a) Articulate the unifying thematic thread (long-term governance, funding, and equity in urban flood resilience)',
        '(b) Formulate an original, qualified thesis going beyond mere summary',
        '(c) Structure idea-driven synthesis paragraphs placing Sources A-D into direct conversation with concessions and limitations',
      ],
      planningFrame: [
        'Thematic Thread: Physical flood-resilience technologies fail without equitable allocation and durable institutional maintenance funding.',
        'Original Thesis: While permeable infrastructure offers proven technical flood mitigation (Source A), cities will fail to realize sustained resilience unless they replace matching-grant models with regional stormwater authorities that pair equity-weighted funding with legally ring-fenced maintenance budgets (Sources B, C, D).',
        'Paragraph Architecture: Body 1 (Technical Promise vs. Maintenance Failure: A + B -> D institutional remedy); Body 2 (Correcting Funding Inequity: C + D); Counterargument & Limitation (Upfront political resistance to dedicated stormwater fees + concession on phased rollouts).',
      ],
      successCriteria: [
        'Synthesizes at least 2 (ideally 3-4) stimulus sources around ONE unified original thesis rather than summarizing each source sequentially.',
        'Places multiple sources inside the same paragraph to expose tensions (Source A technical gains vs. Source B deferred maintenance) and historical precedent (Source D).',
        'Integrates an explicit counterargument or implementation limitation with evidence-backed qualification.',
      ],
      sampleOutline: [
        'Introduction & Thesis: Open with rising urban flood losses; argue that engineering fixes like permeable pavement succeed long-term only when anchored in equity-first regional funding and binding maintenance governance.',
        'Body Paragraph 1 (Sustaining Performance Over Time): Pair Source A (45% runoff cut contingent on semi-annual vacuuming) with Source B (cities defer maintenance within 5 years without ring-fenced fees), then synthesize Source D (19th-century regional water boards enforcing maintenance audits) to prove governance determines durability.',
        'Body Paragraph 2 (Reforming Inequitable Grant Allocation): Connect Source C (low-income districts face 3x flood claims yet <20% of grants due to matching-fund rules) with Source D\'s shared regional tax base to show why need-based formulas outperform matching grants.',
        'Counterargument & Conclusion: Acknowledge fiscal pushback against new stormwater fees (concession), propose progressive commercial-impervious-surface fee tiers to protect low-income residents, and note the limitation that regional boards require multi-municipality legal coordination.',
      ],
      commonPitfalls: [
        'Writing four separate summary paragraphs ("Source A says...", "Source B says...") without ever building an original argument.',
        'Citing only one stimulus source (violating the minimum 2-source EOC Part B synthesis floor).',
        'Ignoring the practical trade-offs (28% higher upfront cost, political resistance to fees) that make an argument nuanced and credible.',
      ],
      references: unitReferences(4),
    },
    {
      id: 'ap-sem-ws-03',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Workshop 3 (Performance Task 1 — IRR): 1,200-Word Single-Lens Objective Research Report Blueprint',
      frqType: 'Performance Task 1: Individual Research Report (1,200 Words — Unscored Practice)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'Your team is investigating: "How effectively can public high schools balance instructional use of digital learning platforms with student cognitive well-being?" You own the SCIENTIFIC/PSYCHOLOGICAL LENS for your 1,200-word Individual Research Report (IRR). (a) Write a focused sub-question tailored specifically to your scientific/psychological lens. (b) Plan an objective, non-argumentative IRR outline comparing at least three contrasting peer-reviewed perspectives (e.g., cognitive offloading/distraction, adaptive scaffolding benefits, adolescent sleep/attention ergonomics) without advocating a single team policy solution. (c) Specify how you will establish source credibility inline and stay cleanly under the 1,200-word target (1,320 absolute ceiling).',
      taskParts: [
        '(a) Frame a focused, non-leading single-lens sub-question aligned with the team question',
        '(b) Organize balanced multi-perspective synthesis objectively (zero personal solution advocacy)',
        '(c) Embed inline source-credibility cues, peer-reviewed attribution, and disciplined word-count budgeting',
      ],
      planningFrame: [
        'Single-Lens Sub-Question: "To what extent do school-issued digital learning platforms affect adolescent working memory, sustained attention, and metacognitive retention compared with print-based instruction?"',
        'Word Budget (~1,150 words): Context & Sub-Question (150w) -> Perspective 1: Cognitive Load & Screen-Reading Deficits (320w) -> Perspective 2: Adaptive Mastery & Multimodal Accessibility Gains (320w) -> Perspective 3: Mediating Factors — Task Design, Notification Hygiene & Teacher Scaffolding (260w) -> Objective Synthesis of Gaps & Limitations (100w).',
        'IRR Guardrail: Report and weigh multiple scholarly perspectives neutrally; save policy recommendations for the collaborative TMP!',
      ],
      successCriteria: [
        'Maintains strictly objective, analytical third-person tone without arguing for one preferred school ban or mandate.',
        'Synthesizes peer-reviewed studies in conversation within sections rather than dumping isolated article summaries.',
        'Attributes author credentials, research methods, and sample limitations inline using one consistent citation style.',
      ],
      sampleOutline: [
        'Section 1 (Context & Lens Focus): Define the rapid shift to 1:1 school devices and introduce the cognitive-psychology lens linking attention, screen inferiority, and adaptive instructional design.',
        'Section 2 (Evidence of Attention Fragmentation & Screen Inferiority): Put meta-analyses of print vs. screen comprehension in dialogue with classroom multitasking studies, noting controlled-lab vs. authentic-classroom limitations.',
        'Section 3 (Evidence of Adaptive Scaffolding & UDL Gains): Contrast findings showing immediate-feedback mastery platforms and text-to-speech tools boost retention for struggling and neurodivergent readers.',
        'Section 4 (Mediating Conditions & Research Gaps): Synthesize why device outcomes hinge on instructional structure and notification controls, closing with open longitudinal research gaps for the team TMP.',
      ],
      commonPitfalls: [
        'Turning the IRR into a persuasive essay ("Therefore, schools must ban laptops") — advocacy belongs in the TMP and IWA, NOT the IRR.',
        'Relying on news blogs or opinion pieces instead of peer-reviewed empirical studies and academic syntheses.',
        'Exceeding 1,320 words (1,200 + 10% grace), causing text beyond the ceiling to go unread by scorers.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'ap-sem-ws-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Workshop 4 (Performance Task 2 — IWA): 2,000-Word Stimulus-Anchored Original Written Argument Blueprint',
      frqType: 'Performance Task 2: Individual Written Argument (2,000 Words — Unscored Practice)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'Suppose a thematic stimulus packet explores "Memory, Cultural Heritage, and Institutional Stewardship" (including an archival essay on museum repatriation and a psychology study on collective memory). Design a complete 2,000-word Individual Written Argument (IWA) blueprint that: (a) Formulates an original, debatable research question inspired by a clear thematic link to at least one stimulus source; (b) Integrates at least one stimulus source naturally into your argument alongside 6+ independent scholarly sources across Ethical, Legal, and Cultural lenses; (c) Builds a qualified thesis, counterargument/concession section, realistic resolution with concrete trade-offs, and ethical citation plan.',
      taskParts: [
        '(a) Craft a focused, non-leading IWA research question tied organically to the stimulus theme',
        '(b) Plan a 2,000-word argument spine integrating stimulus evidence + independent peer-reviewed research',
        '(c) Evaluate competing solutions/perspectives with explicit limitations, implications, and transparent citations',
      ],
      planningFrame: [
        'IWA Research Question: "To what extent should national museums adopt shared-stewardship and digital-twin co-curation agreements alongside physical repatriation to resolve disputed colonial-era cultural heritage claims?"',
        'Word Budget (~1,900 words): Context & Stimulus Bridge (250w) -> Thesis & Ethical/Historical Foundation (350w) -> Legal & Diplomatic Limits of Pure Retention vs. Blanket Transfer (450w) -> Evidence-Based Shared-Stewardship Framework (450w) -> Counterarguments, Concessions & Feasibility Limits (250w) -> Implications & Conclusion (150w).',
        'Stimulus Integration Rule: Cite the stimulus source analytically as substantive evidence or conceptual framing — NEVER as a throwaway one-sentence mention.',
      ],
      successCriteria: [
        'Establishes an organic thematic bridge to stimulus materials while independently researching a focused, specific real-world debate.',
        'Advances a nuanced, defensible claim supported by cross-source synthesis across multiple perspectives and lenses.',
        'Evaluates concrete trade-offs (conservation funding, legal treaties, community sovereignty) and stays within the 2,000-word target (2,200 ceiling).',
      ],
      sampleOutline: [
        '1. Introduction & Stimulus Framing: Anchor the debate in the stimulus study\'s findings on how tangible artifacts sustain intergenerational identity, leading to the focused question and qualified thesis.',
        '2. Ethical & Historical Context: Synthesize legal-history scholarship with Indigenous and descendant-community perspectives on provenance gaps and moral ownership.',
        '3. Evaluating Extremes (Universal Museum Retention vs. Unfunded Rapid Transfer): Compare conservation-access claims against empirical cases where joint bilateral accords succeeded.',
        '4. Qualified Solution & Counterargument: Propose tiered co-stewardship (mandatory provenance audits, community-directed physical return for sacred/looted works, funded joint conservation/loans where requested), conceding jurisdictional bottlenecks and bilateral funding constraints.',
      ],
      commonPitfalls: [
        'Forcing an artificial, surface-level one-line reference to a stimulus source just to "check a box" instead of weaving its core idea into the argument.',
        'Presenting a simplistic one-sided claim without evaluating feasible alternatives, counterarguments, or practical constraints.',
        'Failing to distinguish your own analytical voice from cited scholars or mixing APA and MLA formats.',
      ],
      references: unitReferences(4),
    },
    {
      id: 'ap-sem-ws-05',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Workshop 5 (Oral Defense & Multimedia Presentation): TMP/IMP Slide Architecture & Evidence-Backed Defense',
      frqType: 'Performance Task 1/2: Multimedia Presentation & Oral Defense (Unscored Practice)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'Prepare a 7-minute Individual Multimedia Presentation (IMP) slide storyboard and Oral Defense response plan based on an IWA investigating rural broadband co-ops as a solution to telehealth access gaps. (a) Map a clean 7-slide visual architecture obeying low-cognitive-load design principles (zero dense text walls, cited visuals, clear transitions). (b) Outline vocal pacing, eye contact, and gesture habits that elevate spoken authority without reading slides verbatim. (c) Draft concise, evidence-grounded model responses to two high-frequency Oral Defense questions: (1) "Which piece of evidence most challenged your initial assumption and how did it reshape your conclusion?" and (2) "What is the greatest real-world limitation or unintended consequence of your proposed resolution?"',
      taskParts: [
        '(a) Design a clean 7-slide storyboard pairing concise headlines with cited visual data',
        '(b) Specify audience-centered spoken delivery techniques independent of slide scripts',
        '(c) Formulate structured Claim-Evidence-Reflection Oral Defense responses citing concrete sources and trade-offs',
      ],
      planningFrame: [
        '7-Slide Arc (6-8 min): Slide 1 Title & Hook Image -> Slide 2 Research Question & Stimulus Link -> Slide 3 Scope of Rural Telehealth Gap (cited map/chart) -> Slide 4 Competing Perspectives (ISP profit limits vs. municipal hurdles) -> Slide 5 Proposed Hybrid Co-Op Resolution -> Slide 6 Limitations & Trade-Offs Table -> Slide 7 Synthesis Takeaway & Cited Works.',
        'Slide Discipline: Max 15-25 words per slide; 24pt+ body typography; high-contrast palette; inline citation under every graph/photo.',
        'Oral Defense 3-Step Formula: (1) Direct 1-sentence answer -> (2) Specific named source/data point or team decision -> (3) Concrete explanation of how it refined your thesis or solution.',
      ],
      successCriteria: [
        'Every slide visually reinforces spoken argument through clean data charts or minimal anchor phrases rather than duplicating a spoken script.',
        'Delivery plan aligns timing (6-8 min IMP / 8-10 min TMP) with steady pacing and deliberate transitions.',
        'Oral Defense answers cite specific authors, data, or research pivots instead of giving generic platitudes ("we worked well together").',
      ],
      sampleOutline: [
        'Storyboard Highlights: Slide 3 displays a single high-contrast bar chart comparing broadband latency in rural vs. urban clinics (cited FCC 2024 data); Slide 5 uses a 3-column comparison graphic contrasting commercial subsidies, municipal networks, and electric-co-op fiber.',
        'Oral Defense Q1 (Challenging Evidence): "Initially I assumed federal subsidy grants alone closed rural gaps. However, Dr. Alvarez\'s 2023 rural infrastructure audit showed 31% of subsidized last-mile builds stalled due to low subscriber density. That finding led me to pivot my thesis toward leveraging existing rural electric co-ops, which already own utility poles and billing networks."',
        'Oral Defense Q2 (Primary Limitation): "The main real-world constraint is upfront capital debt in sparsely populated counties under 5 households per square mile, as documented in the USDA Broadband Report. To mitigate this, my resolution pairs co-op builds with state-backed low-interest revolving loans while acknowledging satellite fallback remains necessary for extreme remote pockets."',
      ],
      commonPitfalls: [
        'Pasting full paragraphs onto slides and turning your back to read them word for word.',
        'Forgetting to put source citations directly beneath charts, maps, or photographs on the slides.',
        'Answering Oral Defense prompts with vague generalities ("I learned to research better") instead of naming a specific source, finding, or methodological choice.',
      ],
      references: unitReferences(5),
    },
  ];

  // 5. Flashcards (15 — 3 per QUEST unit, all unique fronts/backs, every back >= 80 chars)
  const flashcardSpecs = [
    [1, 'What distinguishes a broad AP Seminar LENS from a specific PERSPECTIVE?', 'A lens is a broad disciplinary filter (such as Economic, Ethical, or Environmental), whereas a perspective is a specific stakeholder viewpoint or position operating inside that lens.'],
    [1, 'What four traits turn a broad topic into a strong AP Seminar research question?', 'A strong question is open-ended (non-binary), debatable across multiple perspectives, bounded in scope (population/context/time), and researchable through credible scholarly evidence.'],
    [1, 'How do the Boolean operators AND, OR, NOT, and quotation marks refine database searches?', 'AND narrows results to sources containing both terms, OR broadens to include synonyms, NOT excludes unwanted terms, and quotation marks lock an exact multi-word phrase.'],
    [2, 'How does mapping a LINE OF REASONING differ from summarizing an article paragraph by paragraph?', 'Mapping a line of reasoning traces the logical causal chain showing how each sub-claim builds on the prior claim to justify the central thesis, rather than merely listing facts in order.'],
    [2, 'Why is analytical commentary (warrant) indispensable right after citing statistical or textual evidence?', 'Commentary explicitly bridges evidence to claim by explaining HOW and WHY the data or quotation substantiates your point, rather than forcing the reader to guess the logical link.'],
    [2, 'What methodological flaws prevent an observational study from proving causation or generalizing widely?', 'Confounding variables and reverse causality block causal claims without randomized controls, while small convenience or self-selected samples limit generalization to broader populations.'],
    [3, 'What do the letters in the RAVENS source-evaluation framework stand for?', 'Reputation, Ability to observe, Vested interest, Expertise, Neutrality, and Support (corroboration across independent reliable sources).'],
    [3, 'How do a Straw Man fallacy and a False Dilemma fallacy each distort complex public debates?', 'Straw Man distorts an opponent\'s claim into an exaggerated weak caricature to attack easily, whereas False Dilemma forces only two extreme choices while ignoring viable hybrid options.'],
    [3, 'What is the three-step rhythm of an effective counterargument paragraph in AP Seminar?', 'Acknowledge the strongest real opposing viewpoint fairly, concede any partial merit it holds, and refute or qualify it using more rigorous, better-corroborated evidence.'],
    [4, 'What separates TRUE multi-source synthesis from source-by-source summary in EOC Part B and the IWA?', 'True synthesis organizes body paragraphs around original analytical claims and puts multiple sources into direct conversation (agreement, tension, trade-offs) within the same paragraph.'],
    [4, 'How do the core purposes and word targets of the IRR (PT1) and IWA (PT2) differ?', 'The 1,200-word IRR explores one team lens objectively across multiple perspectives without arguing a single solution, whereas the 2,000-word IWA advances an original stimulus-linked argument.'],
    [4, 'What is patchwriting, and why does adding an in-text citation NOT cure it?', 'Patchwriting copies an author\'s sentence structure while swapping a few synonyms; because the original phrasing structure is appropriated without quotation marks, it still counts as plagiarism.'],
    [5, 'How should a Team Multimedia Presentation (TMP) differ from four students reading their IRRs sequentially?', 'A strong TMP synthesizes all teammates\' lenses into one unified team claim, shared evaluation criteria, explicit cross-lens transitions, and a cohesive evaluated resolution.'],
    [5, 'What visual design principles minimize audience cognitive load during the TMP and IMP?', 'Use concise headlines (not full paragraphs), high-contrast typography, purposeful labeled charts or visuals with inline citations, and spoken commentary that expands beyond the slide text.'],
    [5, 'What three elements make an AP Seminar Oral Defense response score in the highest rubric band?', 'Deliver a direct answer to the exact prompt, anchor it with a specific named source, data point, or team decision, and reflect clearly on how that evidence shaped your final conclusion.'],
  ];

  const flashcards = flashcardSpecs.map(([unit, front, back], idx) => ({
    id: `ap-sem-fc-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    front,
    back,
    references: unitReferences(unit),
  }));

  // 6. Memory Aids (5 — 1 per QUEST unit)
  const memoryAidSpecs = [
    [1, 'OPEN - SCOPED - DEBATABLE - LENSED (QUE)', 'Test every inquiry stem: open-ended (no yes/no), scoped to context/population, debatable across stakeholders, and mapped to distinct disciplinary lenses.'],
    [2, 'CLAIM -> WARRANT -> EVIDENCE -> LIMITATION (UAA)', 'Trace how each sub-claim builds the line of reasoning, verify sample size/controls/confounders, and never confuse correlation with causation.'],
    [3, 'RAVENS / CRAAP + STEEL-MAN NOT STRAW-MAN (EMP)', 'Audit Reputation, Ability to observe, Vested interest, Expertise, Neutrality, and Support; concede partial truth before refuting the strongest counter-case.'],
    [4, 'IDEA-FIRST PARAGRAPHS + 2+ SOURCES IN DIALOGUE (SYN)', 'Lead every body paragraph with YOUR analytical claim, converse across multiple sources inside one paragraph, and paraphrase in fresh syntax with consistent citations.'],
    [5, 'ONE TEAM VERDICT + CLEAN VISUALS + EVIDENCE DEFENSE (TTT)', 'Unite TMP lenses around shared evaluation criteria, keep slides uncluttered with inline visual citations, and answer Oral Defense prompts with specific sources.'],
  ];

  const memoryAids = memoryAidSpecs.map(([unit, title, mnemonic], idx) => ({
    id: `ap-sem-aid-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    title,
    mnemonic,
    applicationTip: `Apply this QUEST anchor before drafting or evaluating ${SEMINAR_UNITS[unit - 1].shortLabel} tasks.`,
    references: unitReferences(unit),
  }));

  // 7. Topic Diagnostic Routes (15 — 1 per section across all 5 chapters)
  const topicDiagnosticRoutes = [];
  let routeIdx = 0;
  for (const ch of chapters) {
    for (const sec of ch.sections) {
      routeIdx += 1;
      const matchingItems = items.filter((it) => it.learningSectionId === sec.id);
      topicDiagnosticRoutes.push({
        id: `ap-sem-route-${String(routeIdx).padStart(2, '0')}`,
        domainId: ch.domainId,
        chapterId: ch.id,
        sectionId: sec.id,
        title: sec.heading,
        targetItemIds: matchingItems.map((it) => it.id),
        recommendedAction: `Study ${sec.heading}, review the worked research matrices, and complete ${matchingItems.length} aligned AP Seminar items.`,
      });
    }
  }

  // 8. Study Session Plans (8 — 5 QUEST unit sprints + 3 EOC / Performance Task sprints)
  const studySessionPlans = [
    ...SEMINAR_UNITS.map((u, idx) => ({
      id: `ap-sem-session-${String(idx + 1).padStart(2, '0')}`,
      domainId: u.id,
      chapterId: chId(u.unitNumber),
      title: `Session ${idx + 1}: Unit ${u.unitNumber} — ${u.shortLabel} Mastery Sprint`,
      durationMinutes: 50,
      focus: `Master ${u.label} across all 3 QUEST Enduring-Understanding sections and 40 aligned analytical MCQs.`,
      steps: [
        `Read all 3 sections of ${chapters[idx].title} and review the 4-node QUEST concept flow diagram.`,
        'Complete all 3 inline AP Seminar knowledge checks without peeking at rationales.',
        `Drill ${u.targetItems} unit-aligned argument, credibility, and synthesis items.`,
        'Close with the unit quick-reference card and QUEST memory aid.',
      ],
      sectionIds: chapters[idx].sections.map((s) => s.id),
    })),
    {
      id: 'ap-sem-session-06',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Session 6: End-of-Course Exam Sprint — EOC Part A & Part B Synthesis (Workshops 1-2)',
      durationMinutes: 60,
      focus: 'Practice 30-minute EOC Part A line-of-reasoning audits and 90-minute EOC Part B 4-source synthesis outlines.',
      steps: [
        'Complete Workshop 1 (EOC Part A) mapping claim, line of reasoning, and methodological gaps.',
        'Complete Workshop 2 (EOC Part B) uniting Sources A-D into an original thesis with idea-driven synthesis paragraphs.',
        'Review Playbooks 2 and 4 plus flashcards 4-12.',
      ],
      sectionIds: [chapters[1].sections[1].id, chapters[3].sections[0].id, chapters[3].sections[1].id],
    },
    {
      id: 'ap-sem-session-07',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Session 7: Performance Tasks Written Sprint — IRR & IWA Craftsmanship (Workshops 3-4)',
      durationMinutes: 60,
      focus: 'Contrast objective single-lens IRR synthesis (1,200w) with persuasive stimulus-linked IWA argumentation (2,000w) and anti-patchwriting checks.',
      steps: [
        'Complete Workshop 3 (IRR) and Workshop 4 (IWA) checking word budgets and stimulus bridges.',
        'Audit citation consistency and paraphrasing integrity using Playbook 5.',
        'Drill mixed Unit 1 and Unit 4 items.',
      ],
      sectionIds: [chapters[0].sections[0].id, chapters[0].sections[2].id, chapters[3].sections[2].id],
    },
    {
      id: 'ap-sem-session-08',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Session 8: TMP/IMP Visual Design, Oral Defense & Full 40-MCQ Readiness (Workshop 5)',
      durationMinutes: 60,
      focus: 'Refine team collaboration consensus, uncluttered visual slide decks, evidence-backed Oral Defense answers, and Practice Form A.',
      steps: [
        'Complete Workshop 5 (Oral Defense & Multimedia Presentation) rehearsing Claim-Evidence-Reflection answers.',
        'Complete timed 40-question Practice Form A sampling all 5 QUEST Big Ideas.',
        'Review Playbooks 1, 3, and 6 plus all 15 flashcards.',
      ],
      sectionIds: [chapters[4].sections[0].id, chapters[4].sections[1].id, chapters[4].sections[2].id],
    },
  ];

  // 9. Spaced Review Plans (5 — 1 per QUEST unit)
  const spacedReviewPlans = SEMINAR_UNITS.map((u, idx) => ({
    id: `ap-sem-spaced-${String(idx + 1).padStart(2, '0')}`,
    domainId: u.id,
    chapterId: chId(u.unitNumber),
    title: `Spaced Retention Cadence: Unit ${u.unitNumber} (${u.questCode})`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((fc) => fc.domainId === u.id).map((fc) => fc.id),
    checkpointNote: `Re-practice ${u.shortLabel} evaluation criteria, fallacy checks, and synthesis habits at expanding intervals.`,
  }));

  // 10. Unit Review Routes (5 — 1 per QUEST unit)
  const unitReviewRoutes = SEMINAR_UNITS.map((u, idx) => ({
    id: `ap-sem-unit-route-${String(idx + 1).padStart(2, '0')}`,
    domainId: u.id,
    chapterId: chId(u.unitNumber),
    title: `Unit ${u.unitNumber} Complete Review: ${u.shortLabel}`,
    sectionIds: chapters[idx].sections.map((s) => s.id),
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
    officialWeightRange: `${u.officialWeightMin}%-${u.officialWeightMax}%`,
  }));

  // 11. Review Ladders (3 progressive tiers)
  const reviewLadders = [
    {
      id: 'ap-sem-ladder-01',
      title: 'Tier 1: Inquiry Framing & Argument Deconstruction (Units 1-2: QUE + UAA)',
      description: 'Lock in focused research questions, Boolean/scholarly retrieval, line-of-reasoning mapping, and methodological rigor.',
      chapterIds: [chId(1), chId(2)],
      workshopIds: [constructedResponseWorkshops[0].id, constructedResponseWorkshops[2].id],
    },
    {
      id: 'ap-sem-ladder-02',
      title: 'Tier 2: Multi-Perspective Evaluation & Evidence Synthesis (Units 3-4: EMP + SYN)',
      description: 'Master CRAAP/RAVENS credibility checks, logical fallacies, idea-driven synthesis paragraphs, and ethical attribution.',
      chapterIds: [chId(3), chId(4)],
      workshopIds: [constructedResponseWorkshops[1].id, constructedResponseWorkshops[3].id],
    },
    {
      id: 'ap-sem-ladder-03',
      title: 'Tier 3: Collaborative Transformation, Multimedia & Oral Defense (Unit 5: TTT)',
      description: 'Integrate team consensus building, low-cognitive-load visual slides, audience-calibrated delivery, and evidence-backed Oral Defense.',
      chapterIds: [chId(5)],
      workshopIds: [constructedResponseWorkshops[4].id],
    },
  ];

  // 12. Practice Forms (3 full-length 40-MCQ simulations)
  const pickBalancedForm = (offset) => {
    const picked = [];
    const seen = new Set();
    for (let i = 0; picked.length < 40 && i < items.length * 2; i += 1) {
      const id = items[(offset + i * 5) % items.length].id;
      if (!seen.has(id)) {
        seen.add(id);
        picked.push(id);
      }
    }
    return picked;
  };

  const practiceForms = [
    {
      id: 'ap-sem-form-a',
      title: 'Practice Form A: Balanced QUEST 5-Unit AP Seminar 40-MCQ Simulation',
      description: '40 original AP Seminar items spanning all 5 QUEST Big Ideas and 15 Enduring-Understanding topics.',
      estimatedMinutes: 50,
      itemIds: pickBalancedForm(0),
    },
    {
      id: 'ap-sem-form-b',
      title: 'Practice Form B: Line of Reasoning, Research Validity & Fallacy Audit 40-MCQ',
      description: '40 original analytical items emphasizing mini-excerpt argument mapping, methodology flaws, CRAAP/RAVENS, and counterarguments.',
      estimatedMinutes: 50,
      itemIds: pickBalancedForm(1),
    },
    {
      id: 'ap-sem-form-c',
      title: 'Practice Form C: Synthesis, Citation Ethics, Collaboration & Oral Defense 40-MCQ',
      description: '40 original items emphasizing stimulus synthesis, IRR/IWA design, academic integrity, TMP cohesion, and Oral Defense.',
      estimatedMinutes: 50,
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

module.exports = { buildSeminarStudyLayers };
