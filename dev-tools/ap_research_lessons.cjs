#!/usr/bin/env node
'use strict';

// Native Learning Library Chapters (5 QUEST Big Ideas x 3 Sections = 15 rich sections),
// 15 balanced zero-leakage inline knowledge checks (all keyLen < maxDistLen, 0% tied),
// and 5 text-accessible conceptual diagrams + placements for AP Research.

const { RESEARCH_UNITS, unitReferences } = require('./ap_research_blueprint.cjs');

const RESEARCH_CHAPTER_SPECS = [
  // ===================== UNIT 1: QUE — ORIGINAL INQUIRY & GAP DISCOVERY =====================
  {
    unit: 1,
    summary: 'Discover genuine scholarly gaps, craft feasible year-long AP Research questions, document iterative decisions in the PREP, and secure Inquiry Proposal Form approval.',
    objective: 'Identify an authentic gap in peer-reviewed scholarship and design an ethical, feasible, well-scoped AP Research inquiry proposal.',
    sections: [
      {
        heading: '1.1-1.2 Scholarly Gaps & Original AP Research Questions',
        keyTerms: ['Body of Knowledge', 'Research Gap', 'Feasibility', 'Scope Alignment', 'Operationalized Inquiry'],
        content: 'Unlike AP Seminar—which synthesizes existing secondary arguments—AP Research requires generating original findings that fill a verified gap in a discipline\'s body of knowledge. A genuine gap arises when peer-reviewed literature leaves a specific population, setting, variable interaction, archival corpus, or method unexplored or unresolved. Strong AP Research questions pair intellectual originality with year-long feasibility: they are specific enough to investigate ethically within a school calendar, aligned to a recognized disciplinary method, and open-ended rather than assuming a predetermined verdict.',
        examples: [
          'Gap-driven question: "How does bilingual code-switching in high-school biology labs affect conceptual retention among recent immigrant ninth graders in suburban Midwest schools?"',
          'Engineering/applied gap: "To what extent do biodegradable mycelium acoustic panels match fiberglass sound absorption across mid-range classroom frequencies (500-2,000 Hz)?"',
          'Humanities/archival gap: "How did regional Black-owned newspapers in Ohio frame municipal housing covenants differently from metropolitan dailies between 1945 and 1954?"',
        ],
        nonExamples: [
          'Pure secondary summary: "What are the main causes of climate change?" (no original data or scholarly gap).',
          'Unfeasible scope: "How does nutrition affect cognitive aging over forty years across twelve countries?" (exceeds a single academic year).',
          'Value-judgment opinion: "Should high schools ban smartphones permanently?" (policy debate better suited to AP Seminar than empirical AP Research).',
        ],
        misconception: 'Assuming a "gap" means nobody has ever studied the broad topic before; authentic gaps usually refine an active scholarly conversation by testing an understudied population, context, method, or contradictory finding.',
        dataRows: [
          ['Population / Context Gap', 'Apply validated framework to an understudied demographic or local setting', 'Repeating an exact prior study without explaining what is newly learned'],
          ['Methodological Gap', 'Pair quantitative scores with interviews where prior studies used surveys alone', 'Choosing a trendy method disconnected from the question'],
          ['Feasibility Audit', 'Verify access to participants, lab gear, archives, and time before launch', 'Selecting sensitive clinical populations unreachable without hospital IRB'],
        ],
        retrieval: [
          'Distinguish a genuine scholarly gap from a simple lack of student familiarity with the literature.',
          'List four feasibility constraints an AP Research student must verify before committing to a research question.',
        ],
        transfer: 'Anchor every AP Research question in three checks: (1) Verified peer-reviewed gap, (2) Aligned disciplinary method, and (3) Realistic 6-month execution feasibility.',
        check: {
          prompt: 'A student notices twenty published studies on urban heat islands in coastal megacities, yet zero studies measuring shade-tree cooling across mid-sized Rust Belt industrial towns. What makes this a strong starting point?',
          choices: [
            'It pinpoints a verifiable geographic gap',
            'It proves coastal megacity measurements were fabricated by careless researchers',
            'It removes any obligation to read the twenty existing scientific articles',
            'It guarantees the project will require no fieldwork or temperature sensors',
          ],
          answerIndex: 0,
          rationale: 'Identifying an understudied regional setting within an active literature establishes a genuine contextual gap that builds directly on—rather than ignoring—prior urban climate studies.',
        },
      },
      {
        heading: '1.3 Process and Reflection Portfolio (PREP) Documentation',
        keyTerms: ['PREP Journal', 'Iterative Refinement', 'Audit Trail', 'Dead-End Reflection', 'Oral Defense Evidence'],
        content: 'The Process and Reflection Portfolio (PREP) is an AP Research student\'s living chronological research log, documenting topic pivots, database search strings, mentor consultations, pilot-test glitches, IRB revisions, coding memos, and analytical breakthroughs. Maintaining an honest, timestamped PREP transforms messy year-long inquiry into a transparent audit trail. Crucially, the PREP directly prepares students for the Presentation and Oral Defense (POD), where panelists ask how specific obstacles, surprising findings, or feedback reshaped the investigation.',
        examples: [
          'Logging why a 24-item Likert questionnaire was trimmed to 14 items after a 6-student pilot revealed survey fatigue and ambiguous wording.',
          'Recording weekly expert-advisor check-ins noting which statistical test replaced an initial inappropriate design.',
          'Preserving discarded research questions alongside short reflections explaining why each proved too broad or ethically unfeasible.',
        ],
        nonExamples: [
          'Backfilling ten generic journal entries in April the night before the Oral Defense.',
          'Recording only polished final drafts while deleting failed pilot attempts and methodological revisions.',
          'Using the PREP solely as a bibliography folder without reflective decision notes.',
        ],
        misconception: 'Thinking the PREP should hide mistakes or pivots; AP Research readers and POD panelists value honest documentation of how setbacks improved methodological rigor.',
        dataRows: [
          ['Early Inquiry Stage', 'Save search strings, discarded questions, and gap-narrowing rationale', 'Erasing earlier drafts once the final question settles'],
          ['Design & Pilot Stage', 'Document consent edits, pilot feedback, and instrument calibrations', 'Changing survey items mid-study without logging why'],
          ['Analysis & POD Stage', 'Tag three pivotal turning points to cite during oral defense questions', 'Trying to recall October decisions from memory in April'],
        ],
        retrieval: [
          'Explain how consistent PREP entries directly strengthen responses during the 15-20 minute Presentation and Oral Defense.',
          'Identify three specific artifacts that belong in a high-rigor PREP beyond finished paper drafts.',
        ],
        transfer: 'Write one concrete "Decision -> Evidence -> Impact" memo in the PREP every time your question, sample, or instrument changes.',
        check: {
          prompt: 'Why should an AP Research investigator record failed pilot surveys and discarded hypotheses inside the chronological log?',
          choices: [
            'They build a transparent trail for oral defense',
            'They automatically add five hundred bonus words to the finished academic manuscript',
            'They prove the student refused to listen to teacher or mentor recommendations',
            'They replace the need to write a formal methodology section in the final paper',
          ],
          answerIndex: 0,
          rationale: 'Documenting iterative pivots and pilot adjustments creates an authentic decision audit trail that equips students to answer Presentation and Oral Defense questions with specific evidence.',
        },
      },
      {
        heading: '1.4 Drafting & Securing Approval for the Inquiry Proposal Form (IPF)',
        keyTerms: ['Inquiry Proposal Form (IPF)', 'Problem Statement', 'Alignment Check', 'Expert Advisor', 'Pre-Data Approval'],
        content: 'Before collecting a single data point, every AP Research student submits an Inquiry Proposal Form (IPF) for formal teacher—and, where human subjects or biohazards are involved, Institutional Review Board (IRB)—approval. A complete IPF articulates the focused research question, contextual significance, preliminary scholarly literature proving the gap, explicit step-by-step research method, resource/equipment plan, timeline, and ethical safeguards. Treating the IPF as an engineering blueprint prevents fatal mid-year design flaws.',
        examples: [
          'Specifying exact recruitment channels, parental consent forms for minors, anonymization IDs, and statistical software before distributing any survey.',
          'Consulting a university archivist or discipline-specific Expert Advisor to verify whether primary manuscripts are digitized and legally accessible.',
          'Revising an IPF timeline to build a three-week buffer for IRB review before winter break.',
        ],
        nonExamples: [
          'Launching an anonymous Google Form survey to classmates in October before the IPF or IRB approves the questions.',
          'Writing "I will analyze the data using statistics" without specifying variables, sample size target, or analytical test.',
          'Relying on an Expert Advisor to write code, run analyses, or author sections of the student\'s Academic Paper.',
        ],
        misconception: 'Believing the IPF is mere bureaucratic paperwork; premature data collection without IPF/IRB approval violates AP Research ethics policies and can invalidate an entire project.',
        dataRows: [
          ['Question-Method Fit', 'Match every sub-component of the question to an explicit collection tool', 'Writing a causal question paired only with descriptive polls'],
          ['Ethical Clearance', 'Route human-subject surveys, interviews, or experiments through IRB first', 'Assuming "anonymous" student surveys need no ethical review'],
          ['Advisor Boundary', 'Use Expert Advisors for domain guidance, feedback, and lab safety', 'Allowing mentors to design the whole study or analyze data for you'],
        ],
        retrieval: [
          'Explain the ethical boundary defining what an AP Research Expert Advisor may and may not do.',
          'List the core components required before an Inquiry Proposal Form can receive green-light approval.',
        ],
        transfer: 'Never collect human or lab data before signed IPF (and IRB, if applicable) sign-off—treat approval as your mandatory launch gate.',
        check: {
          prompt: 'Which action violates AP Research policy while a student is preparing an Inquiry Proposal Form with an outside university mentor?',
          choices: [
            'Asking the mentor to author the analysis section',
            'Requesting feedback on whether a proposed survey scale matches disciplinary norms',
            'Scheduling a safety orientation before operating specialized chemistry instrumentation',
            'Asking the mentor to recommend seminal peer-reviewed journals in the subfield',
          ],
          answerIndex: 0,
          rationale: 'Expert Advisors may recommend literature, check disciplinary validity, and supervise lab safety, but all original design choices, analysis, and writing must remain exclusively the student\'s work.',
        },
      },
    ],
  },

  // ===================== UNIT 2: UAA — DISCIPLINE-SPECIFIC LITERATURE REVIEW =====================
  {
    unit: 2,
    summary: 'Conduct exhaustive scholarly searches, synthesize foundational theories and competing findings, audit prior methodologies, and structure a literature review that proves the gap.',
    objective: 'Construct a cohesive, thematically organized literature review that situates an original study inside an active scholarly conversation.',
    sections: [
      {
        heading: '2.1 Exhaustive Database Searching & Mapping Scholarly Conversations',
        keyTerms: ['Citation Chaining', 'Systematic Search Strategy', 'Peer-Reviewed Primary Studies', 'Inclusion Criteria', 'Saturation'],
        content: 'An AP Research literature review moves far beyond gathering five convenient articles; it maps the scholarly conversation systematically across discipline-specific databases (PubMed, PsycINFO, ERIC, JSTOR, IEEE Xplore, ProQuest, Google Scholar). Effective researchers combine Boolean keyword matrices with backward citation chaining (mining bibliographies of seminal papers) and forward citation chaining ("cited by" tracking of newer replications). Documenting inclusion criteria and stopping only at thematic saturation ensures the claimed gap is genuinely absent from the literature rather than merely missed by a narrow search.',
        examples: [
          'Using backward and forward citation chaining from a landmark 2016 meta-analysis to locate both foundational theories and 2024-2025 empirical replications.',
          'Pairing controlled vocabulary terms ("adolescent sleep deprivation" AND "circadian phase delay" AND "school start time") across PubMed and ERIC.',
          'Separating peer-reviewed empirical articles from secondary news summaries so the gap rests on primary scholarship.',
        ],
        nonExamples: [
          'Declaring a "gap" after typing one casual phrase into a general search engine and checking the first page.',
          'Building a literature review primarily from blog posts, encyclopedia summaries, or opinion op-eds.',
          'Ignoring international or adjacent-discipline studies that already answered the exact research question.',
        ],
        misconception: 'Equating "I could not find any articles on my first search" with "a research gap exists"; poor search keywords often hide abundant scholarship under standard disciplinary terminology.',
        dataRows: [
          ['Keyword Architecture', 'Build synonym tables using official disciplinary subject headings', 'Searching only colloquial everyday phrases'],
          ['Citation Chaining', 'Trace both foundational cited works and newer citing replications', 'Reading only disconnected top-ranked search hits'],
          ['Saturation Signal', 'Stop expanding once new searches keep surfacing the same core citations', 'Stopping arbitrarily at ten convenient PDFs'],
        ],
        retrieval: [
          'Contrast backward citation chaining with forward citation chaining and explain why both are essential.',
          'How can a researcher verify that a suspected gap is genuine rather than an artifact of weak search keywords?',
        ],
        transfer: 'Before claiming "no study has examined X," test disciplinary synonyms across at least two specialized academic databases plus forward citation links.',
        check: {
          prompt: 'After locating a landmark 2018 journal article on urban pollinator corridors, a researcher uses "Cited By" tools to inspect forty newer studies building on it. What technique is this?',
          choices: [
            'Forward citation chaining',
            'Random stratified sampling across municipal biology departments',
            'Qualitative open coding of unverified social-media testimonials',
            'Double-blind experimental placebo control in ecological fieldwork',
          ],
          answerIndex: 0,
          rationale: 'Tracking newer scholarship that cites an earlier seminal paper is forward citation chaining, allowing researchers to see how findings were extended, challenged, or left unresolved.',
        },
      },
      {
        heading: '2.2-2.3 Synthesizing Theories & Auditing Prior Methodologies',
        keyTerms: ['Thematic Synthesis Matrix', 'Theoretical Framework', 'Operational Definition', 'Empirical Tension', 'Methodological Critique'],
        content: 'High-scoring AP Research literature reviews never read like an annotated bibliography summarizing one author per paragraph. Instead, they synthesize studies thematically—grouping scholars by theoretical framework, variable relationships, and points of empirical disagreement—while critically auditing HOW prior researchers obtained their results. Comparing sample compositions, measurement instruments, lab protocols, or archival limitations reveals WHY two reputable studies reached conflicting conclusions and exposes the precise methodological space the student\'s own design will address.',
        examples: [
          'Comparing three adolescent screen-time studies to show that self-report diaries yielded weak correlations while objective phone-log tracking revealed clear sleep disruption.',
          'Building a synthesis matrix tracking Author/Year, Theoretical Lens, Sample/Setting, Method/Instrument, Key Finding, and Unresolved Limitation across 25 articles.',
          'Defining a contested construct ("civic efficacy" or "visual complexity") explicitly by contrasting two competing disciplinary frameworks before selecting one.',
        ],
        nonExamples: [
          'Writing ten consecutive paragraphs opening with "Smith (2020) studied...", "Lee (2021) found...", "Patel (2022) argued..." with no cross-study dialogue.',
          'Accepting every published p-value uncritically without examining tiny sample sizes, convenience recruiting, or short follow-up windows.',
          'Using key terms loosely without anchoring them to established scholarly definitions.',
        ],
        misconception: 'Believing a literature review should merely list studies that agree with your hypothesis; rigorous reviews foreground contradictory results and methodological weaknesses across the field.',
        dataRows: [
          ['Thematic Grouping', 'Organize subsections by conceptual debate, mechanism, or variable', 'Listing studies chronologically or alphabetically by author'],
          ['Method Audit', 'Contrast instruments, sample bounds, and controls across conflicting studies', 'Summarizing conclusions while ignoring how data were collected'],
          ['Construct Clarity', 'Adopt or adapt explicit peer-reviewed operational definitions', 'Leaving central variables vague until data collection starts'],
        ],
        retrieval: [
          'Explain why auditing prior studies\' measurement instruments often resolves apparent contradictions in published literature.',
          'Describe the columns of a literature synthesis matrix and how it eliminates annotated-bibliography structure.',
        ],
        transfer: 'In every literature review paragraph, put at least two scholars into explicit analytical dialogue—showing where they converge, diverge, and leave a measurable gap.',
        check: {
          prompt: 'Two peer-reviewed studies reach opposite conclusions about homework load and stress: Study A surveyed 40 honors seniors at one school, while Study B tracked 1,800 diverse students across twelve districts. How should the literature review treat them?',
          choices: [
            'Weigh their samples and scope to explain the tension',
            'Delete the smaller study quietly so the literature appears completely unanimous',
            'Treat both conclusions as equally generalizable to every high-school population',
            'Summarize each paper in isolated paragraphs without noting their design differences',
          ],
          answerIndex: 0,
          rationale: 'A rigorous literature review compares methodological rigor, sample size, and demographic breadth directly to explain why two studies diverged and what remains unresolved.',
        },
      },
      {
        heading: '2.4 Structuring the Literature Review to Justify the Research Gap',
        keyTerms: ['Funnel Architecture', 'Gap Statement', 'Justification of Method', 'Contextual Signposting', 'Conceptual Alignment'],
        content: 'An effective AP Research literature review functions as a funnel argument leading inevitably to the student\'s exact research question and chosen methodology. Opening with broad disciplinary context and foundational theory, it narrows through current empirical debates and methodological shortcomings, culminating in an explicit Gap Statement ("While scholars have documented A and B, little is known about C under condition D"). That closing hinge does double duty: it proves why the student\'s study matters academically and explains why the upcoming Method section adopts its specific design.',
        examples: [
          'Ending the literature review with a dedicated "Identified Gap and Purpose of Study" bridge that directly mirrors the exact variables named in the research question.',
          'Explicitly linking a prior study\'s validated rubric or lab assay in the literature review to justify adapting that same instrument in the Method section.',
          'Including a concise conceptual summary showing how three scholarly strands intersect at the student\'s unique investigative angle.',
        ],
        nonExamples: [
          'Dropping an unrelated research question at the end of a broad background essay that never mentions the study\'s key variables.',
          'Repeating every word of the literature review again inside the Discussion without adding new analytical synthesis.',
          'Claiming a sweeping "first-ever" breakthrough when the study actually tests a targeted local replication or extension.',
        ],
        misconception: 'Viewing the literature review as an isolated background essay detached from the rest of the paper; in AP Research, the literature review actively justifies both the question AND the methodology.',
        dataRows: [
          ['Broad-to-Narrow Funnel', 'Move from foundational theory -> active debate -> exact understudied nexus', 'Wandering through tangential history unrelated to variables'],
          ['Gap Statement Precision', 'State accurately what prior work established AND what remains unanswered', 'Exaggerating that no scholar has ever examined the broad field'],
          ['Method Bridge', 'Cite validated prior tools or designs that directly inform your own protocol', 'Introducing an ungrounded instrument abruptly in the Method section'],
        ],
        retrieval: [
          'How does the final paragraph of a strong literature review set up BOTH the research question and the Method section?',
          'Why is claiming a realistic targeted gap stronger than claiming an exaggerated "first study in history"?',
        ],
        transfer: 'Verify the "Funnel Test": if a reader covers up your research question, could they predict it accurately from the last paragraph of your literature review?',
        check: {
          prompt: 'Which closing transition best concludes a funnel-structured literature review immediately before the Method section?',
          choices: [
            'A gap statement linking unresolved debates to this study',
            'A lengthy biographical timeline of every theorist cited earlier in the paper',
            'An informal personal anecdote explaining why the student likes the topic',
            'A raw spreadsheet dump containing unanalyzed participant survey responses',
          ],
          answerIndex: 0,
          rationale: 'Closing the literature review with a precise gap statement synthesizes unresolved scholarly tensions and logically motivates both the research question and the upcoming research design.',
        },
      },
    ],
  },

  // ===================== UNIT 3: EMP — RESEARCH METHODOLOGY & ETHICS =====================
  {
    unit: 3,
    summary: 'Align research methods to the inquiry question, build replicable sampling and instrument protocols, uphold Belmont/IRB human-subjects ethics, and mitigate threats to validity and bias.',
    objective: 'Design and justify a rigorous, ethical, replicable research methodology aligned precisely to an original AP Research question.',
    sections: [
      {
        heading: '3.1 Aligning Research Design & Method to the Inquiry Question',
        keyTerms: ['Quantitative Design', 'Qualitative Design', 'Mixed Methods', 'Non-Experimental / Correlational', 'Design Alignment'],
        content: 'AP Research spans every academic discipline—STEM experiments, social-science surveys and case studies, historical archival analysis, literary/artistic content analysis, engineering prototyping, and mixed-methods designs. No single method is inherently superior; rigor depends on strict alignment between the research question, disciplinary norms, and chosen inquiry approach. Causal questions require controlled manipulation or quasi-experimental comparisons, lived-experience questions call for phenomenology or grounded interviews, numerical relationship questions demand correlational/inferential designs, and sequential mixed methods combine quantitative breadth with qualitative explanatory depth.',
        examples: [
          'Explanatory sequential mixed methods: administering a validated anxiety scale to 120 band students first, then interviewing 10 high- and low-scoring participants to unpack underlying mechanisms.',
          'True experimental lab design: randomly assigning soil plots across three biochar concentrations while holding watering, light, and seed stock constant.',
          'Qualitative content analysis: applying a disciplined codebook to 60 editorial cartoons across two historical decades to trace shifting visual tropes.',
        ],
        nonExamples: [
          'Using a one-time observational survey to claim "Listening to lo-fi music CAUSES higher math scores" without random assignment or controls.',
          'Designing a 5-person qualitative interview study when the research question asks for statewide prevalence percentages.',
          'Choosing an overly complex design solely to look impressive when a clean, well-controlled simpler method answers the question better.',
        ],
        misconception: 'Assuming quantitative experiments always outscore qualitative, humanities, or engineering studies; AP Research scores method alignment, justification, and replicability equally across all disciplines.',
        dataRows: [
          ['Experimental / Engineering', 'Isolate independent variable, control confounds, run replicate trials', 'Changing two design parameters simultaneously between trials'],
          ['Qualitative / Archival', 'Justify corpus boundaries, coding protocol, and interpretive framework', 'Cherry-picking quotes that match preconceived expectations'],
          ['Mixed Methods', 'Specify how quantitative and qualitative phases integrate analytically', 'Tacking on two token interviews that never inform findings'],
        ],
        retrieval: [
          'Match four distinct question types (causal, correlational, lived-experience, engineering optimization) to their aligned research designs.',
          'Explain the difference between explanatory sequential and convergent parallel mixed-methods designs.',
        ],
        transfer: 'Justify not only WHY you chose your method, but also WHY you rejected at least one plausible alternative method.',
        check: {
          prompt: 'A student wants to understand both how widespread burnout is among 300 youth referees and why veteran referees stay despite verbal abuse. Which design aligns best?',
          choices: [
            'Explanatory sequential mixed methods',
            'A single anonymous yes-or-no poll with no follow-up questions allowed',
            'A laboratory double-blind randomized clinical trial using physiological blood draws',
            'A biographical essay summarizing one famous professional coach from another country',
          ],
          answerIndex: 0,
          rationale: 'Combining a broad quantitative survey (prevalence across 300 referees) with targeted follow-up qualitative interviews (lived reasons veterans stay) aligns precisely with both parts of the question.',
        },
      },
      {
        heading: '3.2 Sampling, Instruments, Operationalization & Replicability',
        keyTerms: ['Sampling Frame', 'Operational Definition', 'Validated Instrument', 'Pilot Testing', 'Replicability'],
        content: 'A hallmark of AP Research Method sections is replicability: an independent scholar reading the paper must be able to reproduce the exact procedure step by step without guessing. Replicability demands transparent sampling strategies (stratified random, purposive, cluster, or convenience—with honest acknowledgment of limits), clear operational definitions turning abstract constructs into measurable indicators, justified instruments (preferring validated published scales or calibrated lab equipment, piloted before full launch), and explicit step-by-step data-collection protocols with appendices containing full survey items, interview scripts, or coding rubrics.',
        examples: [
          'Adapting a published 5-point Likert scale with documented Cronbach\'s alpha reliability and including the full adapted instrument in Appendix A.',
          'Specifying exact spectrophotometry wavelength, calibration blank, temperature, and three replicate readings per sample so another lab can repeat the experiment.',
          'Justifying purposive sampling of 12 veteran ESL teachers with >= 5 years\' experience for a qualitative case study rather than claiming random population representation.',
        ],
        nonExamples: [
          'Describing sampling vaguely as "I asked some students at my school to fill out a form."',
          'Writing unpiloted double-barreled survey questions ("Do you feel teachers assign too much homework and grade unfairly?").',
          'Omitting the interview protocol, codebook, or apparatus specifications needed to reproduce the study.',
        ],
        misconception: 'Thinking convenience or purposive sampling automatically ruins a study; such samples are valid when transparently justified, aligned to the design, and properly bounded in generalizability.',
        dataRows: [
          ['Sampling Transparency', 'State inclusion/exclusion criteria, recruitment path, and final response rate', 'Hiding sample attrition or self-selection volunteer bias'],
          ['Instrument Rigor', 'Use validated scales or pilot-test original items for clarity and neutrality', 'Deploying leading or double-barreled questions unpiloted'],
          ['Replicable Protocol', 'Detail step-by-step timing, materials, and attach instruments in appendices', 'Leaving key procedural steps vague in summary prose'],
        ],
        retrieval: [
          'Why is a double-barreled Likert item a serious threat to measurement validity, and how does pilot testing catch it?',
          'Distinguish probability sampling from purposive non-probability sampling and name when each is appropriate.',
        ],
        transfer: 'Run the "Stranger Replication Test": hand your Method section to a peer—could they repeat every measurement and coding step identically without asking you a single clarifying question?',
        check: {
          prompt: 'Which survey item suffers from a double-barreled wording flaw that undermines measurement validity?',
          choices: [
            'Asking about two distinct issues in one rating',
            'Providing an odd-numbered five-point Likert scale with a clear neutral midpoint',
            'Grouping demographic questions politely at the very end of the questionnaire',
            'Piloting the questionnaire with five non-study peers before launching data collection',
          ],
          answerIndex: 0,
          rationale: 'A double-barreled question bundles two separate constructs into one rating scale, making it impossible to know which issue drove a respondent\'s agreement or disagreement.',
        },
      },
      {
        heading: '3.3-3.4 Human-Subjects Ethics (Belmont/IRB) & Validity / Bias Control',
        keyTerms: ['Belmont Report', 'Institutional Review Board (IRB)', 'Informed Consent & Assent', 'Internal & External Validity', 'Researcher Reflexivity'],
        content: 'Every study involving human participants—including surveys, interviews, classroom observations, or behavioral tasks—must satisfy the three Belmont Report ethical principles: Respect for Persons (voluntary informed consent, parental permission plus minor assent for under-18 participants, right to withdraw without penalty), Beneficence (minimizing psychological/privacy harm and protecting confidentiality/anonymity), and Justice (fair selection without exploiting vulnerable groups). Alongside ethics, rigorous researchers actively guard internal validity (controlling confounders, attrition, maturation), external validity (bounding generalization), measurement reliability (inter-rater agreement, instrument calibration), and qualitative trustworthiness (reflexivity, member checking, triangulation).',
        examples: [
          'Obtaining written parental consent AND student assent before interviewing tenth graders, assigning pseudonym IDs, and storing encrypted transcripts separately from consent forms.',
          'Having a second independent coder score 20% of qualitative transcripts to establish inter-rater reliability (Cohen\'s kappa or percent agreement) and resolve codebook ambiguities.',
          'Writing a brief researcher positionality memo acknowledging prior membership in a community organization and using member checking to verify participant interpretations.',
        ],
        nonExamples: [
          'Collecting identifiable mental-health trauma stories from minors via an unsecured spreadsheet without IRB clearance or counselor referrals.',
          'Promising "anonymity" while recording participants\' school email addresses alongside their survey answers (that is confidentiality at best, never anonymity).',
          'Ignoring researcher confirmation bias while manually scoring ambiguous open-ended responses.',
        ],
        misconception: 'Confusing anonymity with confidentiality: anonymous data contain zero links back to identity even for the researcher, whereas confidential data link identities via protected keys accessible only to authorized investigators.',
        dataRows: [
          ['Belmont: Respect', 'Voluntary informed consent + minor assent + penalty-free withdrawal', 'Offering extra credit without an equal non-research alternative'],
          ['Belmont: Beneficence', 'Minimize risk, encrypt identifiers, avoid triggering sensitive distress', 'Promising anonymity while logging participant emails'],
          ['Validity & Trustworthiness', 'Blind scoring, inter-rater checks, calibration, member checking', 'Unchecked confirmation bias or conflating sample with population'],
        ],
        retrieval: [
          'Explain each of the three Belmont Report principles with one concrete AP Research classroom example.',
          'Contrast anonymity versus confidentiality, and internal validity versus external validity.',
        ],
        transfer: 'Check ethics BEFORE design launch: if humans answer, perform, or are observed, document IRB approval, consent/assent, withdrawal rights, and data security explicitly.',
        check: {
          prompt: 'An investigator assigns numeric codes to interview transcripts and keeps the participant name key in a locked encrypted folder accessible only to the investigator. Which ethical safeguard is being practiced?',
          choices: [
            'Confidentiality rather than anonymity',
            'Complete anonymity since the researcher cannot ever identify participants',
            'Deceptive debriefing because participant names are hidden from readers',
            'External generalizability across every demographic group in the state',
          ],
          answerIndex: 0,
          rationale: 'Because a protected key still links numeric codes to identities for the researcher, the protocol ensures confidentiality rather than true anonymity (where no link to identity exists at all).',
        },
      },
    ],
  },

  // ===================== UNIT 4: SYN — DATA ANALYSIS, FINDINGS & NEW UNDERSTANDING =====================
  {
    unit: 4,
    summary: 'Analyze quantitative and qualitative evidence rigorously, connect empirical findings back to scholarly literature to articulate new understanding, and evaluate limitations and future directions.',
    objective: 'Transform raw collected evidence into defensible, literature-connected new understanding framed by transparent limitations and implications.',
    sections: [
      {
        heading: '4.1-4.2 Quantitative Analysis & Qualitative / Archival Evidence Synthesis',
        keyTerms: ['Descriptive & Inferential Statistics', 'p-Value & Effect Size', 'Thematic Coding', 'Triangulation', 'Disconfirming Evidence'],
        content: 'Analytical rigor means applying discipline-appropriate tools faithfully without cherry-picking. Quantitative studies pair descriptive summaries (means, medians, standard deviations, interquartile ranges, frequencies) with matched inferential tests (t-tests, chi-square, ANOVA, correlation/regression) only when assumptions hold—reporting both statistical significance (p-value) and practical magnitude (effect size or confidence interval) while remembering that non-significant results are still valuable findings. Qualitative, archival, and arts-based inquiries apply transparent iterative coding (deductive a priori codes and inductive emergent themes), triangulate across multiple sources or artifacts, and actively examine negative or disconfirming cases.',
        examples: [
          'Reporting median and IQR alongside a non-parametric Mann-Whitney U test when a small skewed survey dataset violates normality assumptions.',
          'Reporting a statistically significant t-test (p = 0.03) alongside a small Cohen\'s d = 0.18, honestly noting limited practical classroom magnitude.',
          'Presenting a structured qualitative coding table showing Raw Transcript Excerpt -> Open Code -> Axial Category -> Overarching Theme, plus one outlier case.',
        ],
        nonExamples: [
          'Running twenty unhypothesized statistical comparisons until one randomly drops below p = 0.05 (p-hacking) and hiding the other nineteen.',
          'Claiming a study "failed" because p = 0.24 instead of interpreting what the null result reveals for the scholarly conversation.',
          'Quoting three favorable interview sentences without explaining how themes were systematically coded across all transcripts.',
        ],
        misconception: 'Believing a p-value < 0.05 proves a hypothesis with 100% certainty or measures how large an effect is; p-values assess data compatibility with a null model and must be paired with effect sizes and design quality.',
        dataRows: [
          ['Quantitative Rigor', 'Verify test assumptions, report exact p-values, CIs, and effect sizes', 'Reporting only raw percentages or p-hacking multiple comparisons'],
          ['Null / Mixed Findings', 'Interpret non-significant outcomes thoughtfully against prior theories', 'Altering hypotheses post-hoc (HARKing) to manufacture significance'],
          ['Qualitative Coding', 'Document codebook rules, inter-rater checks, and negative cases', 'Anecdotal quote selection without systematic corpus coding'],
        ],
        retrieval: [
          'Why must a quantitative researcher report both statistical significance (p-value) and practical effect size?',
          'Explain how triangulation and negative-case analysis strengthen qualitative trustworthiness.',
        ],
        transfer: 'Report ALL planned analyses transparently—including null findings and outlier cases—because AP Research rewards honest scientific inference over neat confirmatory narratives.',
        check: {
          prompt: 'A two-group experiment with 1,200 participants yields p = 0.02 and a tiny practical difference (Cohen\'s d = 0.11). How should the Findings section interpret this outcome?',
          choices: [
            'Statistically reliable yet practically modest',
            'Guaranteed proof that the intervention produces a dramatic real-world effect',
            'Completely meaningless because large samples always invalidate hypothesis tests',
            'Evidence of ethical misconduct requiring immediate deletion of half the dataset',
          ],
          answerIndex: 0,
          rationale: 'Large samples can detect very small differences as statistically significant (p < 0.05); pairing the p-value with the small effect size (d = 0.11) accurately communicates modest practical impact.',
        },
      },
      {
        heading: '4.3 Connecting Results to Literature & Generating New Understanding',
        keyTerms: ['New Understanding', 'Convergence & Divergence', 'Theoretical Implication', 'Evidence-Claim Calibration', 'Discussion Synthesis'],
        content: 'Raw statistics and coded themes are only Findings; the heart of AP Research\'s Academic Paper is generating a nuanced "New Understanding" in the Discussion section. High-scoring Discussions put the student\'s own empirical results back into direct conversation with the scholars introduced in the Literature Review—explaining which prior theories the data corroborate, which claims they challenge or qualify, and what specific mechanism or contextual factor explains unexpected discrepancies. Crucially, the strength of every claim must stay tightly calibrated to the evidence: correlational designs suggest associations, small case studies illuminate mechanisms, and controlled replications refine boundaries.',
        examples: [
          'Showing that local teen transit ridership responded more strongly to off-peak frequency than fare cuts, qualifying prior European commuter literature focused on price elasticity.',
          'Synthesizing lab gel-electrophoresis bands with earlier environmental microbiology papers to propose a plausible temperature threshold for enzyme degradation.',
          'Separating objective Results (tables, exact counts, coded quotes) cleanly from interpretive Discussion (meaning, scholarly dialogue, theoretical contribution).',
        ],
        nonExamples: [
          'Writing a Discussion that merely restates table percentages without citing a single scholar from the Literature Review.',
          'Overclaiming "This proves nationwide education reform will succeed" from a 28-student single-school pilot study.',
          'Introducing ten brand-new background citations in the Discussion that should have framed the Literature Review.',
        ],
        misconception: 'Thinking "new understanding" requires inventing a grand new law of nature; in AP Research, a well-evidenced nuance, contextual qualification, refined prototype trade-off, or documented null replication is authentic new understanding.',
        dataRows: [
          ['Results vs. Discussion', 'Keep Results strictly objective; reserve interpretation for Discussion', 'Mixing speculative opinions into raw data tables'],
          ['Literature Callback', 'Explicitly map each finding back to specific scholars from Section 2', 'Treating your own findings in isolation from existing scholarship'],
          ['Claim Calibration', 'Match verb strength (indicates, suggests, demonstrates) to design rigor', 'Using causal verbs ("proves") for observational correlations'],
        ],
        retrieval: [
          'Explain the functional boundary separating the Results/Findings section from the Discussion/Analysis section.',
          'Give two examples of authentic "new understanding" that do NOT require statistically significant experimental breakthroughs.',
        ],
        transfer: 'Audit every claim in your Discussion with the "Literature Echo Check": does each major takeaway explicitly tell the reader how it extends, qualifies, or challenges prior cited scholarship?',
        check: {
          prompt: 'Which sentence demonstrates properly calibrated academic claim language for an observational survey of 95 local commuters?',
          choices: [
            'Findings suggest bus reliability links to higher ridership',
            'Data conclusively prove better buses guarantee national car elimination everywhere',
            'Results establish irreversible biological causation across all urban transit users',
            'Statistics confirm every prior transportation economist committed fundamental errors',
          ],
          answerIndex: 0,
          rationale: 'Observational survey data from a localized sample support cautious associative phrasing ("suggest... links to") rather than sweeping causal or nationwide generalizations.',
        },
      },
      {
        heading: '4.4 Methodological Limitations, Implications & Future Research Directions',
        keyTerms: ['Methodological Limitation', 'Delimitation', 'Practical Implication', 'Future Research Agenda', 'Scope Boundary'],
        content: 'Candidly analyzing limitations does not weaken an AP Research paper—it signals mature scholarly judgment. Distinguish deliberate delimitations (boundaries intentionally chosen for scope, such as focusing solely on public title-I middle schools) from emergent limitations (constraints encountered during execution, such as weather disruptions, low survey response rates, self-report bias, or non-random attrition). Strong closing sections explain HOW each limitation specifically affects interpretation (direction and magnitude of potential bias), propose targeted practical or theoretical implications grounded in actual findings, and outline concrete next-step studies future researchers could execute.',
        examples: [
          'Noting that voluntary opt-in recruitment likely overrepresented civically engaged teens, which may inflate baseline volunteerism scores upward.',
          'Linking a concrete finding—that bilingual parent text reminders doubled workshop attendance—to a realistic district communication implication rather than sweeping federal mandates.',
          'Recommending a multi-year longitudinal follow-up across three school districts to test whether observed semester gains persist across grade transitions.',
        ],
        nonExamples: [
          'Writing generic filler limitations ("If I had more time and money, I would survey more people") without explaining how sample constraints shaped actual findings.',
          'Apologizing excessively until the reader doubts whether any part of the study was worth conducting.',
          'Proposing policy recommendations completely unrelated to the variables measured in the study.',
        ],
        misconception: 'Assuming listing limitations lowers your AP Research score; ignoring obvious design constraints is what costs rubric points, whereas diagnosing their exact interpretive impact earns top-band marks.',
        dataRows: [
          ['Delimitation vs. Limitation', 'Separate planned scope boundaries from unforeseen execution constraints', 'Treating every design choice as an accidental flaw'],
          ['Directional Impact', 'Explain HOW a specific bias (e.g., social desirability) could skew results', 'Listing vague clichés like "small sample size" without impact'],
          ['Grounded Implications', 'Tie real-world or scholarly implications tightly to verified findings', 'Recommending sweeping policies untested by your data'],
        ],
        retrieval: [
          'Distinguish a research delimitation from a research limitation with one concrete example of each.',
          'How do you transform a generic limitation ("only 45 respondents") into a high-scoring analytical limitation?',
        ],
        transfer: 'Pair every limitation with a two-part clause: (1) Exactly how it bounds or biases interpretation, and (2) The specific methodological upgrade a future study should implement.',
        check: {
          prompt: 'How does a study delimitation differ from a study limitation in an academic manuscript?',
          choices: [
            'Delimitations are intentional scope choices; limitations are constraints',
            'Delimitations describe statistical math errors while limitations describe bibliography typos',
            'Delimitations apply solely to chemistry labs whereas limitations apply solely to history',
            'Delimitations are hidden in appendices while limitations are omitted from final drafts',
          ],
          answerIndex: 0,
          rationale: 'Delimitations are purposeful boundaries set by the researcher to keep inquiry focused and feasible, whereas limitations are inherent methodological or execution constraints affecting interpretation.',
        },
      },
    ],
  },

  // ===================== UNIT 5: TTT — ACADEMIC PAPER CRAFT & ORAL DEFENSE =====================
  {
    unit: 5,
    summary: 'Structure and revise the 4,000-5,000-word Academic Paper in discipline-appropriate style, build clear visual presentation decks, and defend inquiry choices fluently in the Oral Defense (POD).',
    objective: 'Produce a publication-grade Academic Paper (75% of AP score) and execute a rigorous 15-20-minute Presentation and Oral Defense (25% of AP score).',
    sections: [
      {
        heading: '5.1 Structuring & Revising the 4,000-5,000-Word Academic Paper',
        keyTerms: ['Academic Paper (75%)', 'IMRaD Structure', 'Humanities/Arts Structure', 'Word-Budget Pacing', 'Structural Alignment'],
        content: 'The Academic Paper carries 75% of the AP Research exam score and targets 4,000-5,000 words (excluding title page, abstract, tables/figures, appendices, and bibliography). While STEM and social-science papers typically follow IMRaD (Introduction/Literature Review, Method, Results, Discussion, Conclusion), humanities, historical, and arts-based studies may use thematic narrative headings or creative-process analyses—provided every required scholarly component remains transparent and aligned. Strategic word budgeting prevents bloated 2,500-word literature reviews that starve Methods, Findings, and Discussion of necessary analytical depth.',
        examples: [
          'Allocating a 4,500-word empirical IMRaD budget thoughtfully: Introduction & Lit Review (~1,300w), Method (~900w), Results (~900w), Discussion/Limitations/Conclusion (~1,400w).',
          'Using a cohesive macro-revision pass to verify that the Abstract, Research Question, Method steps, Results tables, and Conclusion all refer to identical variables and sample counts.',
          'Formatting appendices cleanly for full survey instruments, IRB approval letters, coding manuals, or raw calibration logs without inflating body word count.',
        ],
        nonExamples: [
          'Spending 3,200 words summarizing background articles and cramming Findings and Discussion into 500 hurried words.',
          'Counting the 800-word Works Cited list and raw appendix tables inside the 4,000-word body minimum.',
          'Leaving mismatched sample numbers (e.g., n = 64 in Method, n = 58 in Results) unexplained across sections.',
        ],
        misconception: 'Believing every AP Research paper must copy a rigid psychology IMRaD template; structure should reflect the authentic conventions of the chosen discipline while clearly presenting context, gap, method, findings, and implications.',
        dataRows: [
          ['Word-Count Compliance', 'Target 4,000-5,000 body words; exclude title, abstract, bibliography, appendices', 'Padding body text with raw unanalyzed tables or counting references'],
          ['Disciplinary Form', 'Match IMRaD for empirical studies or thematic/process arcs for humanities/arts', 'Forcing historical textual analysis into an artificial lab-report frame'],
          ['Cross-Section Thread', 'Audit alignment across Question -> Gap -> Method -> Findings -> Conclusion', 'Letting early draft variables drift away from final measured variables'],
        ],
        retrieval: [
          'Which elements are excluded from the official 4,000-5,000-word Academic Paper count?',
          'Why is balanced section word-budgeting critical to earning high AP Research rubric scores?',
        ],
        transfer: 'Before final submission, run a "Golden Thread Audit": highlight your Research Question in yellow and verify every major section explicitly advances and answers that exact wording.',
        check: {
          prompt: 'Which section distribution best reflects balanced pacing for a 4,500-word empirical AP Research manuscript?',
          choices: [
            'Proportionate space for review, method, results, and discussion',
            'Three thousand five hundred words of background summary plus two brief pages of results',
            'Four thousand words of pasted raw interview transcripts with a short closing paragraph',
            'Two thousand words of bibliography references counted toward the body word floor',
          ],
          answerIndex: 0,
          rationale: 'Balanced allocation ensures the literature review establishes the gap without starving the Method, Results, and Discussion—where replicability and new understanding are scored heavily.',
        },
      },
      {
        heading: '5.2 Discipline Style, Data Visuals, Citation Integrity & Peer Review',
        keyTerms: ['Disciplinary Citation Style', 'APA / MLA / Chicago / IEEE', 'Table & Figure Design', 'Peer-Review Revision', 'Academic Integrity'],
        content: 'Scholarly credibility depends on precise, consistent disciplinary conventions: APA for behavioral/social sciences, MLA for literary/cultural studies, Chicago notes-bibliography for history, and CSE or IEEE for natural sciences and engineering. Every table and figure must be numbered, clearly titled, self-explanatory with units/sample sizes, and actively interpreted in body prose rather than dropped without commentary. Structured peer review—focused on logical gaps, replicability clarity, and citation parity—elevates drafts dramatically while respecting AP Research policy that all edits and intellectual choices remain solely the student\'s.',
        examples: [
          'Formatting Figure 2 with clear axis labels, unit scales, error bars (95% CI), sample size (n = 84), and narrative prose interpreting the key pattern.',
          'Cross-checking every single in-text citation against the final Reference list so zero orphan citations or uncited bibliography entries remain.',
          'Using peer-review checklists to flag vague passive phrasing ("the data were looked at") and tighten methodological precision.',
        ],
        nonExamples: [
          'Mixing APA author-date citations in Section 1 with Chicago footnotes in Section 3.',
          'Pasting default unedited spreadsheet charts with cut-off labels and never referencing "Figure 1" in the surrounding text.',
          'Letting a parent, tutor, or peer rewrite paragraphs directly rather than providing diagnostic feedback.',
        ],
        misconception: 'Thinking citation formatting is cosmetic trivia; consistent disciplinary style, accurate paraphrasing, and zero orphan references verify intellectual honesty and publication readiness.',
        dataRows: [
          ['Citation Parity', 'Ensure 1-to-1 match between in-text citations and bibliography in one style', 'Switching styles mid-paper or omitting cited authors from Works Cited'],
          ['Data Visual Craft', 'Label axes, units, n-values, and interpret every figure explicitly in text', 'Dropping raw unedited spreadsheet graphics without narrative analysis'],
          ['Ethical Peer Review', 'Accept diagnostic questions and structural critiques; execute all edits yourself', 'Allowing peers or adults to rewrite prose or perform data analysis'],
        ],
        retrieval: [
          'Match APA, MLA, Chicago, and IEEE/CSE to their standard AP Research disciplinary domains.',
          'List four elements required to make an Academic Paper table or figure publication-ready.',
        ],
        transfer: 'Run a dedicated "Reference & Visual Pass" 48 hours before submission: verify one citation style, 1-to-1 reference parity, numbered captions, and explicit body callouts for every figure.',
        check: {
          prompt: 'Which practice represents publication-grade integration of a quantitative chart inside an empirical Academic Paper?',
          choices: [
            'Labeling units clearly and interpreting patterns in prose',
            'Pasting raw unedited spreadsheet output without mentioning the figure in text',
            'Truncating the vertical axis silently to make a tiny difference appear huge',
            'Omitting sample size and measurement units so the slide looks cleaner',
          ],
          answerIndex: 0,
          rationale: 'Clear numbering, labeled axes with units and sample size, truthful scales, and explicit analytical commentary in surrounding prose ensure data visuals clarify rather than mislead.',
        },
      },
      {
        heading: '5.3-5.4 Visual Slide Design & Presentation and Oral Defense (POD)',
        keyTerms: ['Presentation & Oral Defense (25%)', '15-20 Minute Window', 'Three-Member Panel', 'Oral Defense Prompts', 'PREP-Anchored Defense'],
        content: 'The Presentation and Oral Defense (POD) accounts for 25% of the AP Research score and runs 15-20 minutes total before a three-member panel (the AP Research teacher plus two additional adult panelists). The prepared presentation translates a 4,500-word manuscript into a clear, engaging visual narrative—using uncluttered slides, data graphics, or performance/artifact displays—walking the audience cleanly through Context/Gap, Research Question, Method/Ethics, Key Findings, New Understanding, and Limitations. Afterward, the panel asks 3-4 unscripted Oral Defense questions probing inquiry choices, research-process pivots, and broader implications; top responses answer directly, cite specific PREP or study evidence, and reflect thoughtfully.',
        examples: [
          'Budgeting roughly 11-13 minutes for crisp spoken presentation with visual anchors, leaving 5-7 minutes comfortably within the 15-20 minute cap for 3-4 Oral Defense answers.',
          'Answering a panelist\'s question on an unexpected obstacle by citing a specific November PREP log entry explaining how pilot feedback reshaped the coding rubric.',
          'Displaying a clean two-panel visual comparing prior literature assumptions against the student\'s newly observed empirical pattern.',
        ],
        nonExamples: [
          'Reading 300-word paragraphs verbatim off crowded slides for 19 minutes, leaving barely 60 seconds for panel defense questions.',
          'Giving defensive or vague Oral Defense replies ("Everything went smoothly and I would not change anything") instead of candid methodological reflection.',
          'Memorizing a robotic script that collapses whenever a panelist asks an unexpected follow-up about limitations.',
        ],
        misconception: 'Treating Oral Defense questions as gotcha traps trying to catch failures; panelists ask standardized inquiry-process, depth-of-understanding, and reflection questions designed to let you showcase true ownership of your research.',
        dataRows: [
          ['Time Architecture', 'Deliver focused 11-13 min talk + 5-7 min Q&A inside the 15-20 min limit', 'Overrunning 18 minutes and cutting off Oral Defense depth'],
          ['Slide Ergonomics', 'High-contrast visuals, concise takeaways, cited graphics, zero script walls', 'Pasting paragraphs from the Academic Paper directly onto slides'],
          ['Defense Rhythm', 'Direct answer -> Specific study/PREP evidence -> Reflective impact', 'Vague generalities or defensive denial of study limitations'],
        ],
        retrieval: [
          'Explain the official timing, weight, and panel structure of the AP Research Presentation and Oral Defense.',
          'Outline the three-step "Answer -> Anchor -> Reflect" strategy for responding to unscripted Oral Defense questions.',
        ],
        transfer: 'Rehearse with a strict timer AND practice answering unscripted questions across all three POD domains: Research Process, Depth of Understanding, and Reflection on Inquiry.',
        check: {
          prompt: 'During Oral Defense, a panelist asks how an early setback changed your methodology. Which response demonstrates highest mastery?',
          choices: [
            'Citing a specific pilot glitch and resulting design fix',
            'Insisting no setbacks occurred at any point during the entire academic year',
            'Reading the entire Literature Review verbatim from printed note cards',
            'Blaming participants for misunderstanding poorly written survey instructions',
          ],
          answerIndex: 0,
          rationale: 'Top-band Oral Defense answers directly cite a concrete logged obstacle—such as a pilot-test flaw—explain the methodological adjustment made, and reflect on how it strengthened validity.',
        },
      },
    ],
  },
];

function buildResearchDiagrams(chapters) {
  const diagramSpecs = [
    {
      unit: 1,
      title: 'QUEST Unit 1 Flow: From Broad Interest to Approved Inquiry Proposal',
      caption: 'Sequential workflow translating a disciplinary interest into a verified scholarly gap, logged PREP iterations, and signed IPF approval.',
      altText: 'Four-stage linear flow diagram: Broad Interest & Literature Scan -> Verified Scholarly Gap -> Iterative PREP Logging -> Signed IPF & IRB Launch Gate.',
      nodes: [
        { id: 'n1', label: '1. Broad Interest & Initial Scan', detail: 'Explore active scholarly journals and map disciplinary terms.' },
        { id: 'n2', label: '2. Verified Scholarly Gap', detail: 'Pinpoint an understudied population, method, or unresolved tension.' },
        { id: 'n3', label: '3. PREP Iterative Refinement', detail: 'Log question pivots, advisor feedback, and feasibility audits.' },
        { id: 'n4', label: '4. Approved IPF & IRB Gate', detail: 'Secure formal teacher and ethical approval before collecting data.' },
      ],
    },
    {
      unit: 2,
      title: 'QUEST Unit 2 Flow: Funnel Architecture of an AP Research Literature Review',
      caption: 'Conceptual funnel moving from exhaustive database retrieval through thematic synthesis and method critique to a justified gap statement.',
      altText: 'Four-stage funnel flow: Exhaustive Search & Chaining -> Thematic Synthesis Matrix -> Methodological Critique -> Explicit Gap Statement.',
      nodes: [
        { id: 'n1', label: '1. Exhaustive Search & Chaining', detail: 'Mine specialized databases with backward and forward citation chaining.' },
        { id: 'n2', label: '2. Thematic Synthesis Matrix', detail: 'Group scholars by theoretical debates rather than one-author summaries.' },
        { id: 'n3', label: '3. Methodological Audit', detail: 'Compare prior instruments, sample bounds, and empirical tensions.' },
        { id: 'n4', label: '4. Explicit Gap Justification', detail: 'Funnel directly into your exact research question and chosen design.' },
      ],
    },
    {
      unit: 3,
      title: 'QUEST Unit 3 Flow: Ethical & Replicable Research Design Pipeline',
      caption: 'Four-checkpoint design pipeline integrating question-method alignment, piloted instruments, Belmont/IRB clearance, and validity controls.',
      altText: 'Four-stage design pipeline: Question-Method Alignment -> Sampling & Piloted Instruments -> Belmont & IRB Ethics Clearance -> Validity & Bias Mitigation.',
      nodes: [
        { id: 'n1', label: '1. Question-Method Alignment', detail: 'Match empirical, qualitative, mixed, or creative design to the prompt.' },
        { id: 'n2', label: '2. Replicable Protocol & Pilot', detail: 'Define sampling frame, operational variables, and pilot-tested tools.' },
        { id: 'n3', label: '3. Belmont & IRB Safeguards', detail: 'Ensure consent/assent, confidentiality, minimal risk, and fair selection.' },
        { id: 'n4', label: '4. Validity & Reliability Checks', detail: 'Control confounds, verify inter-rater agreement, and log reflexivity.' },
      ],
    },
    {
      unit: 4,
      title: 'QUEST Unit 4 Flow: From Raw Evidence to Calibrated New Understanding',
      caption: 'Analytical progression transforming raw quantitative or qualitative data into literature-connected new understanding and future research.',
      altText: 'Four-stage synthesis flow: Transparent Data Analysis -> Literature Callback -> Calibrated New Understanding -> Limitations & Future Agenda.',
      nodes: [
        { id: 'n1', label: '1. Transparent Data Analysis', detail: 'Run matched statistical tests + effect sizes or systematic thematic coding.' },
        { id: 'n2', label: '2. Literature Callback', detail: 'Compare observed findings directly against Section 2 scholarly debates.' },
        { id: 'n3', label: '3. Calibrated New Understanding', detail: 'Articulate nuanced contributions matched tightly to design strength.' },
        { id: 'n4', label: '4. Limitations & Next Studies', detail: 'Diagnose directional bias impact and specify concrete follow-up work.' },
      ],
    },
    {
      unit: 5,
      title: 'QUEST Unit 5 Flow: Academic Paper Completion & Oral Defense Delivery',
      caption: 'Capstone transmission cycle linking balanced 4,000-5,000-word manuscript revision, citation/visual polish, slide design, and POD defense.',
      altText: 'Four-stage capstone flow: Balanced 4,000-5,000w Paper -> Citation & Data-Visual Polish -> Uncluttered POD Visual Deck -> Evidence-Anchored Oral Defense.',
      nodes: [
        { id: 'n1', label: '1. Balanced Academic Paper (75%)', detail: 'Align 4,000-5,000 body words across gap, method, results, discussion.' },
        { id: 'n2', label: '2. Style, Visuals & Integrity', detail: 'Unify disciplinary citation format and verify labeled, interpreted figures.' },
        { id: 'n3', label: '3. Clean Visual Presentation', detail: 'Build low-cognitive-load slides paced cleanly inside 11-13 minutes.' },
        { id: 'n4', label: '4. Oral Defense Mastery (25%)', detail: 'Answer panelist prompts directly using specific PREP and study evidence.' },
      ],
    },
  ];

  const diagrams = [];
  const diagramPlacements = [];
  for (const spec of diagramSpecs) {
    const ch = chapters[spec.unit - 1];
    const u = RESEARCH_UNITS[spec.unit - 1];
    const diagramId = `ap-res-diag-${String(spec.unit).padStart(2, '0')}`;
    const edges = [
      { from: 'n1', to: 'n2', label: 'narrows / feeds' },
      { from: 'n2', to: 'n3', label: 'informs' },
      { from: 'n3', to: 'n4', label: 'culminates in' },
    ];
    diagrams.push({
      id: diagramId,
      domainId: u.id,
      chapterId: ch.id,
      title: spec.title,
      caption: spec.caption,
      altText: spec.altText,
      textSummary: `${spec.title}: ${spec.nodes.map((n) => `${n.label} (${n.detail})`).join(' -> ')}`,
      nodes: spec.nodes,
      edges,
      references: unitReferences(spec.unit),
    });
    diagramPlacements.push({
      id: `ap-res-diag-place-${String(spec.unit).padStart(2, '0')}`,
      diagramId,
      chapterId: ch.id,
      sectionId: ch.sections[0].id,
      placement: 'after-section-intro',
    });
  }
  return { diagrams, diagramPlacements };
}

module.exports = { RESEARCH_CHAPTER_SPECS, buildResearchDiagrams };
