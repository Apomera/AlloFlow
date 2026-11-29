#!/usr/bin/env node
'use strict';

// Study layers for the AP Research Native Learning Library (5 QUEST Big Ideas / Units, 20 topics 1.1-5.4):
// 5 quickReference cards, 25 glossary terms, 6 misconceptionRemediationPlaybooks,
// 5 unscored Academic Paper & POD workshops (Inquiry Proposal & Gap Justification, Literature Review Synthesis,
// Method Design & Ethics/IRB Check, Academic Paper Findings & Limitations, Presentation & Oral Defense Prep),
// 15 unique flashcards (all back >= 80c), 5 memoryAids, 15 topicDiagnosticRoutes,
// 8 studySessionPlans, 5 spacedReviewPlans, 5 unitReviewRoutes, 3 reviewLadders, 3 40-MCQ practiceForms.

const { RESEARCH_UNITS, unitReferences } = require('./ap_research_blueprint.cjs');

function chId(unitNum) {
  return `ap-res-ch-${String(unitNum).padStart(2, '0')}`;
}

function unitId(unitNum) {
  return RESEARCH_UNITS[unitNum - 1].id;
}

function buildResearchStudyLayers(chapters, items) {
  // 1. Quick Reference Cards (5 — 1 per QUEST Big Idea)
  const quickReference = [
    {
      id: 'ap-res-qr-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Unit 1 Quick Reference (QUE): Research Gap, Feasibility, PREP & Inquiry Proposal Form',
      formulas: [
        'AP Research Assessment Split: Academic Paper = 75% (4,000-5,000 words) + Presentation & Oral Defense (POD) = 25% (15-20 minutes before 3-member panel).',
        'Authentic Research Gap Types: Understudied population/setting, unexamined variable interaction, methodological/instrument upgrade, or unresolved empirical contradiction.',
        'IPF Launch Checklist: Focused Research Question + Verified Gap + Step-by-Step Method + Equipment/Access Plan + Timeline + IRB Ethics Approval.',
        'PREP Entry Formula: Date -> Decision or Obstacle -> Evidence/Feedback Considered -> Resulting Revision -> Impact on Research Rigor.',
      ],
      decisionRules: [
        'Reject pure secondary summary questions ("What causes X?") and policy opinion polls ("Should X be banned?"); AP Research demands original data or creative/archival inquiry.',
        'NEVER collect human-subject data or begin hazardous lab trials before formal IPF and IRB sign-off.',
        'Keep Expert Advisor roles strictly consultative (literature guidance, disciplinary norms, lab safety)—all analysis and writing must be 100% student-authored.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'ap-res-qr-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Unit 2 Quick Reference (UAA): Systematic Database Search & Funnel Literature Review',
      formulas: [
        'Exhaustive Search Loop: Disciplinary Subject Headings + Boolean Matrix (AND/OR/NOT) + Backward Citation Chaining + Forward Citation Chaining ("Cited By").',
        'Synthesis Matrix Columns: Citation | Theoretical Framework | Sample & Setting | Method & Instrument | Key Findings | Unresolved Limitation/Tension.',
        'Funnel Literature Architecture: Broad Disciplinary Context -> Core Theories & Definitions -> Competing Empirical Debates -> Methodological Audit -> Explicit Gap Statement.',
        'Saturation Criterion: Expand searches until new database queries repeatedly surface the same seminal authors and core studies.',
      ],
      decisionRules: [
        'Eliminate annotated-bibliography paragraphs ("Author A found... Author B found..."); group paragraphs around conceptual themes and put scholars into direct dialogue.',
        'When two published studies disagree, audit their sample size, demographic scope, measurement instrument, and controls to explain the tension.',
        'Close the Literature Review with a crisp Gap Statement that bridges directly into your Research Question and chosen Methodology.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'ap-res-qr-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Unit 3 Quick Reference (EMP): Method Alignment, Sampling, Belmont/IRB & Validity Control',
      formulas: [
        'Belmont Report 3 Principles: Respect for Persons (informed consent + minor assent + penalty-free withdrawal), Beneficence (minimize risk + protect privacy), Justice (fair participant selection).',
        'Anonymity vs. Confidentiality: Anonymous = zero identity links even to the researcher; Confidential = protected identity key stored securely separate from data.',
        'Validity & Reliability Matrix: Internal Validity (confounds controlled), External Validity (generalizability bounds), Reliability (consistency/inter-rater kappa), Trustworthiness (reflexivity/member checking).',
        'Replicability Gate: Explicit sampling frame + operationalized variables + piloted/validated instrument (full copy in Appendix) + step-by-step protocol.',
      ],
      decisionRules: [
        'Justify BOTH why your chosen method fits the question AND why plausible alternative designs were rejected.',
        'Pilot-test every original survey, interview script, or experimental apparatus before full collection to eliminate double-barreled items and calibration drift.',
        'Never treat convenience or purposive sampling as a random population sample; bound claims honestly to your actual sampling frame.',
      ],
      references: unitReferences(3),
    },
    {
      id: 'ap-res-qr-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Unit 4 Quick Reference (SYN): Quantitative/Qualitative Analysis, New Understanding & Limitations',
      formulas: [
        'Quantitative Reporting Standard: Descriptive stats (mean/SD or median/IQR) + assumption-checked inferential test + exact p-value + effect size / confidence interval.',
        'Qualitative Rigor Chain: Raw Corpus/Transcripts -> Open Codes -> Axial Categories -> Emergent Themes + Inter-Rater Check + Negative/Disconfirming Cases.',
        'Delimitation vs. Limitation: Delimitation = intentional researcher scope boundary; Limitation = methodological or execution constraint affecting interpretation.',
        'New Understanding Anchor: Empirical Finding + Direct Callback to Literature Review Scholars + Calibrated Claim Verb ("suggests", "qualifies", "indicates").',
      ],
      decisionRules: [
        'Never p-hack (running dozens of unplanned tests) or HARK (rewriting hypotheses after seeing results); non-significant null findings are valid scholarly contributions.',
        'Keep Results objective and descriptive; move interpretation, scholarly comparison, and implications cleanly into the Discussion.',
        'Explain the specific DIRECTIONAL impact of every limitation (e.g., volunteer bias inflating scores upward) and link it to a concrete future study.',
      ],
      references: unitReferences(4),
    },
    {
      id: 'ap-res-qr-05',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Unit 5 Quick Reference (TTT): 4,000-5,000-Word Academic Paper & 15-20-Min Oral Defense',
      formulas: [
        'Academic Paper Word Window: 4,000-5,000 body words (EXCLUDING title page, abstract, tables/figures, appendices, and bibliography).',
        'Balanced Empirical Budget (~4,500w): Intro/Lit Review ~1,300w | Method ~900w | Results ~900w | Discussion/Limitations/Conclusion ~1,400w.',
        'POD Timing Budget (15-20 min total): 11-13 min prepared visual presentation + 5-7 min Oral Defense (3-4 unscripted questions from 3-member panel).',
        'Oral Defense 3-Step Rhythm: Direct Answer -> Concrete Study/PREP Evidence -> Reflective Impact on Method or New Understanding.',
      ],
      decisionRules: [
        'Apply ONE consistent discipline-appropriate citation style (APA, MLA, Chicago, or CSE/IEEE) with strict 1-to-1 parity between in-text citations and bibliography.',
        'Number, title, unit-label, and explicitly interpret every table and figure in body prose—never drop unedited spreadsheet charts.',
        'Design POD slides with clean visual hierarchy and zero script paragraphs; rehearse unscripted answers across Process, Depth of Understanding, and Reflection.',
      ],
      references: unitReferences(5),
    },
  ];

  // 2. Glossary (25 terms — 5 per QUEST unit)
  const glossarySpecs = [
    [1, 'Body of Knowledge', 'The cumulative peer-reviewed scholarship, theories, datasets, and methodologies established within an academic discipline prior to a student\'s original inquiry.'],
    [1, 'Scholarly Research Gap', 'A documented absence, understudied context, methodological weakness, or unresolved contradiction within peer-reviewed literature that justifies an original investigation.'],
    [1, 'Process and Reflection Portfolio (PREP)', 'A chronological working journal capturing search logs, discarded drafts, pilot revisions, advisor notes, and analytical reflections that anchor Oral Defense evidence.'],
    [1, 'Inquiry Proposal Form (IPF)', 'The formal pre-research blueprint specifying research question, gap justification, aligned method, timeline, and ethical safeguards required before data collection begins.'],
    [1, 'Expert Advisor', 'An optional discipline specialist who provides domain feedback, literature pointers, or lab safety supervision without designing, analyzing, or writing the student\'s work.'],
    [2, 'Backward & Forward Citation Chaining', 'Mining bibliographies of seminal works for foundational predecessors (backward) and tracking newer citing studies via "Cited By" indexes (forward) to map a field thoroughly.'],
    [2, 'Thematic Saturation', 'The search benchmark reached when additional database queries consistently return already-identified core studies and no new major conceptual debates emerge.'],
    [2, 'Literature Synthesis Matrix', 'A structured grid mapping each source\'s theoretical frame, sample, method, findings, and limitations so the researcher organizes the review by themes rather than authors.'],
    [2, 'Operational Definition', 'The precise, observable rule translating an abstract concept (such as academic resilience or water turbidity) into a measurable variable or coding criterion.'],
    [2, 'Funnel Literature Architecture', 'Structuring a literature review from broad disciplinary context through competing empirical studies down to a sharp Gap Statement leading directly into the research question.'],
    [3, 'Methodological Alignment', 'Ensuring the selected inquiry design (experimental, correlational, qualitative, mixed-methods, archival, or engineering) logically matches the exact verb and goal of the research question.'],
    [3, 'Institutional Review Board (IRB)', 'An ethics committee that reviews human-subjects protocols prior to recruitment to verify minimal risk, voluntary informed consent, privacy protection, and Belmont compliance.'],
    [3, 'Belmont Report Principles', 'The three foundational U.S. human-subjects research ethics standards: Respect for Persons (autonomy/consent), Beneficence (do no harm/maximize benefit), and Justice (fair selection).'],
    [3, 'Anonymity vs. Confidentiality', 'Anonymity collects zero identifying links even for the researcher; confidentiality stores a protected identity key separately so participants are never identified publicly.'],
    [3, 'Inter-Rater Reliability', 'The measured degree of agreement (e.g., percent agreement or Cohen\'s kappa) between independent coders applying the same qualitative rubric or scoring criteria.'],
    [4, 'Effect Size (Practical Significance)', 'A standardized metric (such as Cohen\'s d, r-squared, or odds ratio) quantifying the real-world magnitude of a relationship or difference independent of sample size.'],
    [4, 'p-Hacking & HARKing', 'Questionable analytical practices involving running unplanned tests until p < 0.05 appears (p-hacking) or rewriting hypotheses after viewing results (HARKing), both violating scientific integrity.'],
    [4, 'Qualitative Triangulation', 'Cross-verifying emergent qualitative themes across multiple independent data types, stakeholder cohorts, or archival sources to strengthen interpretive trustworthiness.'],
    [4, 'New Understanding', 'The original, evidence-calibrated insight contributed by an AP Research investigation—whether extending theory, refining a method, qualifying prior claims, or documenting a null finding.'],
    [4, 'Delimitation vs. Limitation', 'A delimitation is a deliberate scope boundary chosen by the investigator, whereas a limitation is an inherent methodological or execution constraint affecting interpretation.'],
    [5, 'IMRaD Manuscript Structure', 'Standard empirical scientific paper architecture organizing scholarship into Introduction (with Literature Review), Methods, Results, and Discussion/Conclusion sections.'],
    [5, 'Academic Paper Word Window', 'The official 4,000-5,000 body-word target for AP Research (75% of exam score), excluding title page, abstract, tables/figures, appendices, and bibliography.'],
    [5, 'Citation Parity', 'Exact one-to-one correspondence between every in-text citation and every entry in the References/Works Cited list formatted in one consistent disciplinary style.'],
    [5, 'Presentation and Oral Defense (POD)', 'The 15-20-minute capstone performance (25% of exam score) combining a visual research presentation with 3-4 unscripted defense questions from a three-member panel.'],
    [5, 'Researcher Reflexivity', 'Transparent self-examination of how an investigator\'s background, assumptions, or institutional position may shape qualitative data collection and interpretation.'],
  ];

  const glossary = glossarySpecs.map(([unit, term, definition], idx) => ({
    id: `ap-res-gloss-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    term,
    definition,
    references: unitReferences(unit),
  }));

  // 3. Misconception Remediation Playbooks (6)
  const misconceptionRemediationPlaybooks = [
    {
      id: 'ap-res-pb-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Upgrading Broad AP Seminar Topics into Authentic, Gap-Driven AP Research Questions',
      targetMisconception: 'Writing secondary-summary or opinion-debate prompts ("Should schools start later?") instead of an original, gap-anchored empirical or creative inquiry.',
      stages: [
        { stage: 1, title: 'Run a Disciplinary Keyword Scan', instruction: 'Search two academic databases using controlled disciplinary vocabulary plus forward citation chaining to locate current peer-reviewed boundaries.' },
        { stage: 2, title: 'Name the Exact Understudied Nexus', instruction: 'Specify what remains unmeasured—an understudied population, local context, unexamined variable interaction, or methodological contradiction.' },
        { stage: 3, title: 'Pass the 6-Month Feasibility & Ethics Gate', instruction: 'Confirm participant access, equipment availability, IRB timeline, and measurable operational definitions before locking the question.' },
      ],
      references: unitReferences(1),
    },
    {
      id: 'ap-res-pb-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Transforming Author-by-Author Summaries into a Funnel Literature Synthesis',
      targetMisconception: 'Writing consecutive single-source summary paragraphs ("Smith found X; Jones found Y") that never expose methodological tensions or justify the gap.',
      stages: [
        { stage: 1, title: 'Populate a Cross-Study Synthesis Matrix', instruction: 'Log each article\'s theory, sample, instrument, findings, and limitations side by side before drafting a single sentence.' },
        { stage: 2, title: 'Draft Theme-First Dialogue Paragraphs', instruction: 'Open each subsection with a conceptual debate and compare at least two scholars\' designs to explain why findings align or conflict.' },
        { stage: 3, title: 'Write a Precision Gap Bridge', instruction: 'End the review with a clear Gap Statement naming exactly what prior work proved and why your question and method fill the remaining void.' },
      ],
      references: unitReferences(2),
    },
    {
      id: 'ap-res-pb-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Building Replicable, IRB-Compliant Methods Without Overclaiming Causation',
      targetMisconception: 'Launching unpiloted surveys before IRB sign-off, confusing anonymity with confidentiality, or pairing observational designs with causal claims.',
      stages: [
        { stage: 1, title: 'Verify Belmont & IRB Prerequisites', instruction: 'Prepare consent/assent forms, penalty-free withdrawal language, and encrypted data-separation protocols before contacting a single participant.' },
        { stage: 2, title: 'Pilot and Lock Operational Instruments', instruction: 'Pilot-test surveys, interview scripts, or lab setups on non-study volunteers to eliminate double-barreled items and attach final tools in Appendices.' },
        { stage: 3, title: 'Calibrate Method Justification & Alternatives', instruction: 'Document why your chosen design fits the question better than rejected alternatives and specify every validity or reliability check.' },
      ],
      references: unitReferences(3),
    },
    {
      id: 'ap-res-pb-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Reporting Statistical & Qualitative Findings Honestly—Including Null Results',
      targetMisconception: 'Treating non-significant p-values (p > 0.05) as project failure, hiding outliers, or relying on p-values alone without effect sizes or systematic coding.',
      stages: [
        { stage: 1, title: 'Check Assumptions & Pair p with Effect Size', instruction: 'Verify normality/sample prerequisites before selecting parametric vs. non-parametric tests, and report exact p-values alongside effect sizes.' },
        { stage: 2, title: 'Document Qualitative Codebooks & Negative Cases', instruction: 'Display raw excerpt -> code -> theme mappings, inter-rater agreement, and disconfirming outliers transparently.' },
        { stage: 3, title: 'Reframe Null or Mixed Outcomes Analytically', instruction: 'Explain how unexpected or non-significant results qualify prior theories, expose boundary conditions, or guide future instrumentation.' },
      ],
      references: unitReferences(4),
    },
    {
      id: 'ap-res-pb-05',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Turning Generic Limitations into High-Scoring Scholarly Reflection',
      targetMisconception: 'Writing cliché limitations ("small sample size and limited time") without explaining how constraints actually shaped interpretation or future work.',
      stages: [
        { stage: 1, title: 'Separate Delimitations from Limitations', instruction: 'Identify intentional scope choices separately from unforeseen sampling, measurement, or contextual execution constraints.' },
        { stage: 2, title: 'Diagnose Directional Bias Impact', instruction: 'State explicitly whether a flaw (e.g., voluntary self-selection or social desirability) likely inflated, attenuated, or narrowed generalizability.' },
        { stage: 3, title: 'Propose Grounded Implications & Next Studies', instruction: 'Link real-world implications tightly to measured variables and design one concrete follow-up study overcoming the primary limitation.' },
      ],
      references: unitReferences(4),
    },
    {
      id: 'ap-res-pb-06',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Mastering Academic Paper Pacing & Evidence-Anchored Oral Defense (POD)',
      targetMisconception: 'Bloating the literature review beyond 2,500 words, cramming dense text onto POD slides, or giving vague unreflective answers during panel questioning.',
      stages: [
        { stage: 1, title: 'Enforce Balanced 4,000-5,000-Word Budgets', instruction: 'Audit word proportions across Intro/Lit Review, Method, Results, and Discussion while excluding abstracts, tables, appendices, and references.' },
        { stage: 2, title: 'Strip Slide Text & Rehearse the 11-13 Minute Arc', instruction: 'Replace slide paragraphs with labeled charts, diagrams, and brief cues so 5-7 minutes remain comfortably inside the 15-20 minute POD cap.' },
        { stage: 3, title: 'Drill Answer -> Anchor -> Reflect Defense Prompts', instruction: 'Pre-select three concrete PREP turning points so every panel answer cites specific evidence and explains how it sharpened new understanding.' },
      ],
      references: unitReferences(5),
    },
  ];

  // 4. Five Unscored Academic Paper & POD Workshops (100% unique planningFrame/successCriteria/sampleOutline/commonPitfalls/taskParts)
  const constructedResponseWorkshops = [
    {
      id: 'ap-res-ws-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Workshop 1: Inquiry Proposal Form (IPF) & Gap Justification Blueprint',
      taskType: 'Inquiry Proposal & Gap Justification',
      estimatedMinutes: 35,
      unscored: true,
      prompt: 'Draft an AP Research Inquiry Proposal blueprint transforming a broad area of curiosity (e.g., teenage sleep habits, local creek microplastics, or regional newspaper rhetoric) into a feasible, ethically sound, gap-driven research question ready for teacher and IRB review.',
      taskParts: [
        'Part A (Gap Proof): Cite three disciplinary search terms and summarize what existing peer-reviewed studies already establish versus the exact contextual or methodological gap remaining.',
        'Part B (Focused Question & Feasibility): Formulate one operationalized, non-leading AP Research question achievable within six months and specify access to participants, lab gear, or archives.',
        'Part C (PREP Milestone Plan): Outline three planned PREP reflection checkpoints (pre-pilot, post-pilot, mid-analysis) documenting how you will track iterative pivots.',
      ],
      planningFrame: [
        'Broad Topic -> Disciplinary Keywords -> Verified Peer-Reviewed Gap (Population / Context / Method / Tension).',
        'Research Question Audit: Open-ended? Original data/analysis? Ethical? Completable by March?',
        'Resource & Access Gate: Exact site permission, advisor boundary, equipment list, and IRB review buffer.',
      ],
      successCriteria: [
        'Pinpoints a realistic, verifiable scholarly gap rather than claiming nobody has ever studied the broad topic.',
        'Operationalizes key variables cleanly so the question connects directly to a disciplinary research method.',
        'Establishes a realistic pre-data approval timeline honoring teacher and IRB sign-off gates.',
      ],
      sampleOutline: [
        '1. Scholarly Context & Gap Statement (120w): Map two peer-reviewed clusters and isolate the unstudied setting or variable interaction.',
        '2. Final Operationalized Research Question (1 sentence): Clear population, variables/corpus, and non-leading analytical stem.',
        '3. Feasibility, Access & PREP Audit Plan (150w): Participant/archive access verification, material checklist, and three scheduled PREP reflection logs.',
      ],
      commonPitfalls: [
        'Proposing an AP Seminar secondary-synthesis or normative policy prompt instead of an original data-generating inquiry.',
        'Beginning participant recruitment or pilot surveys before formal IPF and IRB sign-off.',
        'Writing an unfeasible multi-year or clinical-hospital protocol unreachable within high-school timelines.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'ap-res-ws-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Workshop 2: Thematic Literature Review Synthesis & Methodological Audit',
      taskType: 'Literature Review Synthesis',
      estimatedMinutes: 45,
      unscored: true,
      prompt: 'Synthesize six peer-reviewed studies from your chosen discipline into a cohesive funnel-structured Literature Review segment that compares competing theories, audits prior methodological limits, and culminates in an unmistakable Gap Statement.',
      taskParts: [
        'Part A (Synthesis Matrix): Map all six studies across Theoretical Lens, Sample/Corpus, Method/Instrument, Key Findings, and Methodological Limitation.',
        'Part B (Two Thematic Dialogue Paragraphs): Group sources by conceptual debate—putting at least two scholars into explicit conversation per paragraph and explaining why conflicting results occurred.',
        'Part C (Funnel Gap Bridge): Draft the 150-word closing transition demonstrating how prior methodological limits necessitate your exact research question and chosen instrument.',
      ],
      planningFrame: [
        'Search Documentation: Two academic databases + backward/forward citation chaining + inclusion rules.',
        'Theme Clustering: Identify two shared conceptual threads (e.g., Measurement Discrepancies; Contextual Moderators).',
        'Closing Funnel Hinge: What is known -> Where scholars diverge -> Exact unexplored space -> Your study\'s purpose.',
      ],
      successCriteria: [
        'Zero single-author annotated-bibliography paragraphs; every paragraph synthesizes multiple peer-reviewed studies around an analytical idea.',
        'Evaluates prior researchers\' instruments, sample compositions, and controls rather than quoting conclusions uncritically.',
        'Closes with a precise Gap Statement whose terminology mirrors the upcoming Research Question and Method.',
      ],
      sampleOutline: [
        '1. Synthesis Matrix Table: 6 scholarly sources organized by Framework, Sample, Instrument, Finding, and Gap.',
        '2. Thematic Subsection 1 (200w): Theoretical consensus and core operational definitions across three foundational papers.',
        '3. Thematic Subsection 2 (200w): Methodological critique explaining contradictory outcomes across three recent empirical studies.',
        '4. Gap Statement & Method Bridge (150w): Explicit articulation of the verified gap motivating the student\'s protocol.',
      ],
      commonPitfalls: [
        'Listing sources sequentially ("Author 1 states... Author 2 states...") without cross-study comparison.',
        'Relying on news articles, encyclopedias, or blog posts instead of primary peer-reviewed scholarship.',
        'Failing to define central disciplinary constructs consistently across the review.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'ap-res-ws-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Workshop 3: Method Design, Replicability Protocol & Belmont/IRB Ethics Audit',
      taskType: 'Methodology & IRB Ethics Protocol',
      estimatedMinutes: 45,
      unscored: true,
      prompt: 'Construct a replicable Method section blueprint and IRB human-subjects ethics checklist justifying why your chosen design outperforms alternatives, detailing sampling and piloted instruments, and documenting Belmont Report safeguards.',
      taskParts: [
        'Part A (Design Alignment & Alternatives): Justify your primary design (quantitative, qualitative, mixed-methods, archival, or engineering) and explain why two alternative designs were rejected.',
        'Part B (Replicability & Instrument Spec): Detail sampling criteria, operationalized variables, pilot-test revisions, and step-by-step data-collection procedures ready for independent replication.',
        'Part C (Belmont & Validity Safeguards): Map concrete protocols to Respect for Persons, Beneficence, and Justice alongside internal/external validity or qualitative trustworthiness controls.',
      ],
      planningFrame: [
        'Alignment Check: Question verb <-> Design family <-> Analytical procedure <-> Rejected alternatives.',
        'Ethics Matrix: Parental consent + minor assent + opt-out right + anonymity vs. confidentiality + encrypted storage.',
        'Rigor Guardrails: Confound control, calibration/pilot check, inter-rater kappa or member checking, researcher reflexivity.',
      ],
      successCriteria: [
        'Passes the Stranger Replication Test—every sampling, instrument, and procedural parameter is transparent and reproducible.',
        'Applies all three Belmont Report principles accurately and distinguishes confidentiality from true anonymity.',
        'Proactively addresses specific threats to validity, reliability, or researcher bias before data collection starts.',
      ],
      sampleOutline: [
        '1. Research Design & Justification (180w): Primary method rationale plus explicit rejection of two less-aligned alternatives.',
        '2. Participants/Corpus, Instruments & Pilot Calibration (220w): Sampling bounds, validated/piloted tool specs, and Appendix reference.',
        '3. Step-by-Step Procedure & IRB Ethics Protocol (200w): Recruitment, consent/assent, data security, and validity/reliability checks.',
      ],
      commonPitfalls: [
        'Claiming a non-random convenience sample generalizes statistically to an entire state or nation.',
        'Promising "complete anonymity" while capturing participant names, voices, or school email addresses.',
        'Deploying unpiloted double-barreled or leading survey questions without recording pilot adjustments.',
      ],
      references: unitReferences(3),
    },
    {
      id: 'ap-res-ws-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Workshop 4: Findings Analysis, Literature Callback & Limitations Synthesis',
      taskType: 'Academic Paper Findings & Discussion',
      estimatedMinutes: 45,
      unscored: true,
      prompt: 'Draft an integrated Results-to-Discussion blueprint demonstrating transparent data reporting (including effect sizes or qualitative coding chains), literature-connected New Understanding, and directional analysis of methodological limitations.',
      taskParts: [
        'Part A (Objective Results Display): Plan one publication-ready table or figure (numbered, titled, unit-labeled, n-specified) paired with strictly objective narrative reporting—including null or outlier patterns.',
        'Part B (Literature Callback & New Understanding): Connect two observed findings explicitly back to prior Literature Review scholars, calibrating verb strength to your design rigor.',
        'Part C (Delimitations, Limitations & Next Study): Separate intentional delimitations from execution limitations, diagnose directional bias impact, and propose one concrete follow-up study.',
      ],
      planningFrame: [
        'Results Discipline: Descriptive stats + assumption-checked test + p-value + effect size (OR coding table + negative case).',
        'Discussion Dialogue: Finding 1 -> Corroborates/Qualifies Scholar A -> Explains Contextual Mechanism -> New Understanding.',
        'Closing Rigor: Delimitation vs. Limitation -> Directional Impact on Interpretation -> Grounded Implication -> Concrete Next Study.',
      ],
      successCriteria: [
        'Maintains clean separation between objective Results presentation and interpretive Discussion synthesis.',
        'Calibrates causal versus associative claim verbs faithfully to actual design strength and sample boundaries.',
        'Diagnoses specific directional impacts of limitations rather than offering generic time/sample clichés.',
      ],
      sampleOutline: [
        '1. Objective Results & Visual Callout (200w): Summary table/figure spec, exact test/coding outputs, and honest reporting of null/outlier data.',
        '2. Discussion & Literature Integration (250w): Explicit comparison against 3+ Section 2 scholars articulating calibrated New Understanding.',
        '3. Limitations, Grounded Implications & Future Agenda (200w): Delimitations vs. directional limitations, realistic implications, and follow-up design.',
      ],
      commonPitfalls: [
        'Using causal verbs ("proves", "causes") for correlational surveys or small qualitative case studies.',
        'Omitting prior Literature Review citations from the Discussion section, leaving findings disconnected from scholarship.',
        'Writing generic filler limitations ("I needed more time") without explaining how constraints biased observed outcomes.',
      ],
      references: unitReferences(4),
    },
    {
      id: 'ap-res-ws-05',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Workshop 5: Presentation Deck Architecture & Oral Defense (POD) Rehearsal',
      taskType: 'Presentation & Oral Defense (POD)',
      estimatedMinutes: 40,
      unscored: true,
      prompt: 'Design a 10-slide visual presentation storyboard (11-13 minutes spoken) and prepare evidence-anchored Oral Defense responses across Process, Depth of Understanding, and Reflection for the 15-20-minute three-member panel assessment.',
      taskParts: [
        'Part A (10-Slide Visual Storyboard): Allocate exact minute budgets across Hook/Gap, Research Question, Method/Ethics, Key Visual Findings, New Understanding, and Limitations using clean visual anchors instead of text walls.',
        'Part B (Three PREP Defense Anchors): Select three timestamped PREP artifacts (an abandoned approach, an instrument/analysis fix, and an unexpected finding) ready to cite verbatim under questioning.',
        'Part C (Three Unscripted Defense Rehearsals): Draft Answer -> Anchor -> Reflect outlines for one Research Process question, one Depth of Understanding question, and one Reflection on Inquiry question.',
      ],
      planningFrame: [
        'POD Time Box (15-20 min): Slides 1-10 spoken cleanly in 11-13 min -> 5-7 min reserved for 3-4 panelist Q&A prompts.',
        'Visual Ergonomics: Max 15-25 concise words per slide, high-contrast labeled figures, inline citations under every graphic.',
        'Oral Defense Triad: Direct 1-sentence answer -> Specific study/PREP/scholar citation -> Reflective takeaway on validity or implications.',
      ],
      successCriteria: [
        'Fits spoken delivery comfortably within 11-13 minutes so panel questioning never gets compressed past the 20-minute ceiling.',
        'Translates dense Academic Paper evidence into accessible, audience-calibrated visuals without reading scripts off slides.',
        'Demonstrates authentic intellectual ownership during Oral Defense through candid, PREP-anchored methodological reflection.',
      ],
      sampleOutline: [
        '1. Paced 10-Slide Storyboard (min 0-12): Context/Gap (2m) -> Question & Lit Tension (2m) -> Method & Ethics (2.5m) -> Key Visual Results (3m) -> New Understanding & Limitations (2.5m).',
        '2. PREP Evidence Bank (3 Cards): Pilot revision log, coding/statistical decision memo, and limitation-impact reflection.',
        '3. Oral Defense Q&A Blueprint (min 12-18): Structured Answer-Anchor-Reflect responses for Process, Depth, and Reflection prompts.',
      ],
      commonPitfalls: [
        'Pasting full Academic Paper paragraphs onto slides and reading aloud monotonously past the 16-minute mark.',
        'Giving defensive or generic Oral Defense answers that ignore specific PREP milestones or scholarly sources.',
        'Forgetting to place inline source attributions beneath borrowed diagrams, maps, or photographs on slides.',
      ],
      references: unitReferences(5),
    },
  ];

  // 5. Flashcards (15 — 3 per QUEST unit, all unique fronts/backs, every back >= 80 chars)
  const flashcardSpecs = [
    [1, 'How does an authentic AP Research scholarly gap differ from simply lacking familiarity with a topic?', 'A verified gap emerges after exhaustive peer-reviewed searching reveals an understudied population, context, method, or unresolved contradiction—not merely missing articles from one casual search.'],
    [1, 'What role does the Process and Reflection Portfolio (PREP) play throughout AP Research?', 'The PREP is a chronological working journal logging search strategies, discarded questions, pilot glitches, advisor notes, and analytical pivots that directly provide evidence for Oral Defense answers.'],
    [1, 'What must happen before collecting a single human-subjects data point in AP Research?', 'The investigator must submit a complete Inquiry Proposal Form (IPF) and obtain formal teacher and Institutional Review Board (IRB) approval confirming ethical safeguards and feasibility.'],
    [2, 'How do backward and forward citation chaining complement keyword database searches?', 'Backward chaining mines bibliographies of seminal articles for foundational theories, while forward chaining tracks newer "Cited By" replications to confirm whether a suspected gap still remains open.'],
    [2, 'Why must an AP Research Literature Review avoid single-author annotated-bibliography paragraphs?', 'Grouping studies thematically puts scholars into direct analytical dialogue—comparing theories, instruments, and conflicting findings to build a logical funnel toward your research gap.'],
    [2, 'What dual job does the closing Gap Statement perform at the end of a Literature Review?', 'It synthesizes what existing peer-reviewed scholarship has established alongside what remains unanswered, justifying BOTH your exact research question and your chosen methodology.'],
    [3, 'What are the three Belmont Report ethical principles governing human-subjects research?', 'Respect for Persons (voluntary informed consent and minor assent), Beneficence (minimizing risk and safeguarding privacy), and Justice (fair, non-exploitative participant selection).'],
    [3, 'What is the exact ethical difference between participant anonymity and confidentiality?', 'Anonymity means zero identifying links exist even for the researcher, whereas confidentiality retains a securely separated, encrypted identity key so participants are never identified publicly.'],
    [3, 'What makes an AP Research Method section genuinely replicable for an independent scholar?', 'Transparent sampling criteria, operationalized variables, validated or pilot-tested instruments (attached in appendices), and step-by-step collection and analysis protocols with zero hidden steps.'],
    [4, 'Why should quantitative AP Research Findings report effect sizes alongside p-values?', 'A p-value only indicates compatibility with a null hypothesis and shrinks easily in large samples, whereas an effect size (such as Cohen\'s d or r-squared) quantifies real-world practical magnitude.'],
    [4, 'How do qualitative and archival researchers establish analytical trustworthiness?', 'Through explicit systematic coding tables, inter-rater reliability checks, triangulation across independent sources, candid researcher reflexivity, and honest analysis of disconfirming outlier cases.'],
    [4, 'How do research delimitations differ from research limitations in the Discussion section?', 'Delimitations are intentional scope boundaries chosen by the researcher for focus and feasibility, whereas limitations are inherent methodological or execution constraints that bound interpretation.'],
    [5, 'What are the official AP Research score weights, Academic Paper word range, and POD time cap?', 'The Academic Paper counts for 75% (4,000-5,000 body words excluding title, abstract, tables, appendices, and bibliography) and the Presentation & Oral Defense counts for 25% (15-20 minutes total).'],
    [5, 'What makes an Academic Paper table or figure publication-ready rather than raw output?', 'Sequential numbering, a descriptive title, labeled axes with measurement units and sample size (n), truthful scale proportions, inline source attribution if adapted, and explicit interpretation in prose.'],
    [5, 'What three-step structure produces top-band answers during the AP Research Oral Defense?', 'Deliver a direct answer to the panelist\'s exact prompt, anchor it with a specific PREP milestone, source, or data finding, and reflect candidly on how that choice strengthened your new understanding.'],
  ];

  const flashcards = flashcardSpecs.map(([unit, front, back], idx) => ({
    id: `ap-res-fc-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    front,
    back,
    references: unitReferences(unit),
  }));

  // 6. Memory Aids (5 — 1 per QUEST unit)
  const memoryAidSpecs = [
    [1, 'GAP -> FEASIBLE -> PREP -> IPF/IRB (QUE)', 'Verify a peer-reviewed gap, confirm 6-month feasibility, log every pivot in the PREP, and secure signed IPF/IRB approval before touching data.'],
    [2, 'SEARCH -> CHAIN -> SYNTHESIZE -> FUNNEL GAP (UAA)', 'Combine disciplinary databases with backward/forward chaining, group scholars thematically while auditing methods, and funnel cleanly to the Gap Statement.'],
    [3, 'ALIGN -> PILOT -> BELMONT/IRB -> REPLICATE (EMP)', 'Match method to question, pilot-test instruments, uphold Respect/Beneficence/Justice, and pass the Stranger Replication Test.'],
    [4, 'TEST/CODE -> CALLBACK -> CALIBRATE -> LIMIT (SYN)', 'Report exact stats + effect sizes (or transparent codes + outliers), connect findings back to Section 2 scholars, calibrate verbs, and diagnose directional limitations.'],
    [5, '4-5K BALANCED -> ONE STYLE -> CLEAN SLIDES -> ANSWER-ANCHOR-REFLECT (TTT)', 'Pace the 4,000-5,000-word paper evenly, enforce 1-to-1 citation parity, deliver visuals in 11-13 min, and defend with specific PREP evidence.'],
  ];

  const memoryAids = memoryAidSpecs.map(([unit, title, mnemonic], idx) => ({
    id: `ap-res-aid-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    title,
    mnemonic,
    applicationTip: `Apply this QUEST anchor before drafting or auditing ${RESEARCH_UNITS[unit - 1].shortLabel} deliverables.`,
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
        id: `ap-res-route-${String(routeIdx).padStart(2, '0')}`,
        domainId: ch.domainId,
        chapterId: ch.id,
        sectionId: sec.id,
        title: sec.heading,
        targetItemIds: matchingItems.map((it) => it.id),
        recommendedAction: `Study ${sec.heading}, review the worked AP Research matrices, and complete ${matchingItems.length} aligned items.`,
      });
    }
  }

  // 8. Study Session Plans (8 — 5 QUEST unit sprints + 3 Academic Paper / POD sprints)
  const studySessionPlans = [
    ...RESEARCH_UNITS.map((u, idx) => ({
      id: `ap-res-session-${String(idx + 1).padStart(2, '0')}`,
      domainId: u.id,
      chapterId: chId(u.unitNumber),
      title: `Session ${idx + 1}: Unit ${u.unitNumber} — ${u.shortLabel} Mastery Sprint`,
      durationMinutes: 50,
      focus: `Master ${u.label} across all 3 QUEST sections and 40 aligned AP Research design, ethics, and analysis MCQs.`,
      steps: [
        `Read all 3 sections of ${chapters[idx].title} and review the 4-node QUEST workflow diagram.`,
        'Complete all 3 inline AP Research knowledge checks without peeking at rationales.',
        `Drill ${u.targetItems} unit-aligned research methodology, literature synthesis, and defense items.`,
        'Close with the unit quick-reference card and QUEST memory aid.',
      ],
      sectionIds: chapters[idx].sections.map((s) => s.id),
    })),
    {
      id: 'ap-res-session-06',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Session 6: Fall Launch Sprint — Inquiry Proposal & Funnel Literature Review (Workshops 1-2)',
      durationMinutes: 60,
      focus: 'Translate a broad curiosity into a verified scholarly gap, approved IPF blueprint, and thematic synthesis matrix.',
      steps: [
        'Complete Workshop 1 (Inquiry Proposal & Gap Justification) checking 6-month feasibility and advisor boundaries.',
        'Complete Workshop 2 (Literature Review Synthesis) building a 6-source synthesis matrix and funnel Gap Statement.',
        'Review Playbooks 1 and 2 plus flashcards 1-6.',
      ],
      sectionIds: [chapters[0].sections[0].id, chapters[0].sections[2].id, chapters[1].sections[1].id],
    },
    {
      id: 'ap-res-session-07',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Session 7: Winter Rigor Sprint — Method Design, IRB Ethics & Findings Synthesis (Workshops 3-4)',
      durationMinutes: 60,
      focus: 'Lock replicable sampling and piloted instruments, pass Belmont/IRB audits, and calibrate Results-to-Discussion claims.',
      steps: [
        'Complete Workshop 3 (Method Design & Ethics/IRB Check) verifying consent/assent and validity safeguards.',
        'Complete Workshop 4 (Academic Paper Findings & Limitations) connecting data back to literature with directional limitations.',
        'Review Playbooks 3, 4, and 5 plus flashcards 7-12.',
      ],
      sectionIds: [chapters[2].sections[0].id, chapters[2].sections[2].id, chapters[3].sections[1].id],
    },
    {
      id: 'ap-res-session-08',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Session 8: Spring Capstone Sprint — 4,000-5,000w Paper Polish, POD Slides & Full 40-MCQ Readiness (Workshop 5)',
      durationMinutes: 60,
      focus: 'Finalize balanced Academic Paper pacing, citation parity, 11-13 min slide delivery, Oral Defense rehearsals, and Practice Form A.',
      steps: [
        'Complete Workshop 5 (Presentation & Oral Defense Prep) building a 10-slide visual storyboard and three PREP defense cards.',
        'Complete timed 40-question Practice Form A spanning all 5 QUEST Big Ideas and 20 topics.',
        'Review Playbook 6 and all 15 flashcards before final submission.',
      ],
      sectionIds: [chapters[4].sections[0].id, chapters[4].sections[1].id, chapters[4].sections[2].id],
    },
  ];

  // 9. Spaced Review Plans (5 — 1 per QUEST unit)
  const spacedReviewPlans = RESEARCH_UNITS.map((u, idx) => ({
    id: `ap-res-spaced-${String(idx + 1).padStart(2, '0')}`,
    domainId: u.id,
    chapterId: chId(u.unitNumber),
    title: `Spaced Retention Cadence: Unit ${u.unitNumber} (${u.questCode})`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((fc) => fc.domainId === u.id).map((fc) => fc.id),
    checkpointNote: `Re-test ${u.shortLabel} methodological criteria, ethics standards, and revision checklists at expanding intervals.`,
  }));

  // 10. Unit Review Routes (5 — 1 per QUEST unit)
  const unitReviewRoutes = RESEARCH_UNITS.map((u, idx) => ({
    id: `ap-res-unit-route-${String(idx + 1).padStart(2, '0')}`,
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
      id: 'ap-res-ladder-01',
      title: 'Tier 1: Gap Discovery, Proposal & Literature Synthesis (Units 1-2: QUE + UAA)',
      description: 'Lock in verified scholarly gaps, feasible questions, PREP/IPF rigor, citation chaining, and funnel literature synthesis.',
      chapterIds: [chId(1), chId(2)],
      workshopIds: [constructedResponseWorkshops[0].id, constructedResponseWorkshops[1].id],
    },
    {
      id: 'ap-res-ladder-02',
      title: 'Tier 2: Methodology, IRB Ethics & Evidence Analysis (Units 3-4: EMP + SYN)',
      description: 'Master aligned research designs, Belmont/IRB compliance, statistical & qualitative rigor, and calibrated New Understanding.',
      chapterIds: [chId(3), chId(4)],
      workshopIds: [constructedResponseWorkshops[2].id, constructedResponseWorkshops[3].id],
    },
    {
      id: 'ap-res-ladder-03',
      title: 'Tier 3: Academic Paper Craftsmanship & Oral Defense Mastery (Unit 5: TTT)',
      description: 'Finalize 4,000-5,000-word manuscript structure, disciplinary citation parity, uncluttered slides, and PREP-anchored Oral Defense.',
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
      id: 'ap-res-form-a',
      title: 'Practice Form A: Balanced QUEST 5-Unit AP Research 40-MCQ Simulation',
      description: '40 original AP Research items spanning all 5 QUEST Big Ideas and all 20 official topics (1.1-5.4).',
      estimatedMinutes: 50,
      itemIds: pickBalancedForm(0),
    },
    {
      id: 'ap-res-form-b',
      title: 'Practice Form B: Literature Gap, Method Alignment & IRB Ethics Audit 40-MCQ',
      description: '40 original analytical items emphasizing scholarly gap validation, replicability protocols, Belmont/IRB compliance, and validity threats.',
      estimatedMinutes: 50,
      itemIds: pickBalancedForm(1),
    },
    {
      id: 'ap-res-form-c',
      title: 'Practice Form C: Data Analysis, Limitations, Academic Paper & Oral Defense 40-MCQ',
      description: '40 original items emphasizing quantitative/qualitative synthesis, calibrated New Understanding, IMRaD/humanities pacing, and POD mastery.',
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

module.exports = { buildResearchStudyLayers };
