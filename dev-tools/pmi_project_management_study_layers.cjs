'use strict';

// Study layers for PMI Project Management (PMP / CAPM Foundations) Native Learning Library:
// 5 quickReference, 30 glossary, 6 misconceptionRemediationPlaybooks,
// 4 unscored PMP/CAPM Case-Study workshops, 20 flashcards (back >= 80c),
// 5 memoryAids, 20 topicDiagnosticRoutes, 10 studySessionPlans, 5 spacedReviewPlans,
// 5 unitReviewRoutes, 3 reviewLadders, 3 timed practiceForms.

const { PMI_UNITS, TOPIC_SPECS, unitReferences } = require('./pmi_project_management_blueprint.cjs');

function chId(unitNum) {
  return `pmi-ch-${String(unitNum).padStart(2, '0')}`;
}

function unitId(unitNum) {
  return PMI_UNITS[unitNum - 1].id;
}

function buildPmiStudyLayers(chapters, items) {
  // 1. Quick Reference Cards (5 — 1 per domain)
  const quickReference = [
    {
      id: 'pmi-qr-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'People I Quick Reference: Conflict Modes, Servant Leadership, Tuckman & Motivation',
      formulas: [
        'Tuckman Ladder: Forming (Direct) -> Storming (Coach) -> Norming (Support) -> Performing (Delegate) -> Adjourning.',
        'Conflict Priority: Collaborate (Win-Win) > Compromise (Lose-Lose) > Smooth / Withdraw; Force ONLY in true emergencies.',
      ],
      decisionRules: [
        'Co-create the Team Charter collaboratively during kickoff; remember adding or losing a team member temporarily resets Performing.',
        'Herzberg: Base pay & conditions = Hygiene Factors; autonomy, growth & recognition = true Motivating Agents.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'pmi-qr-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'People II Quick Reference: Channels Math, Power/Interest Grid & Negotiation',
      formulas: [
        'Bilateral Communication Channels = n(n - 1) / 2 (always confirm whether n includes the Project Manager).',
        'Power/Interest Grid: Hi/Hi = Manage Closely; Hi/Lo = Keep Satisfied; Lo/Hi = Keep Informed; Lo/Lo = Monitor.',
      ],
      decisionRules: [
        'Diagnose skill gaps with targeted training, mentoring, or pairing BEFORE considering reassignment.',
        'Identify stakeholders continuously all lifecycle; negotiate matrix resources using objective schedule data and shared goals.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'pmi-qr-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Process I Quick Reference: Lifecycles, Change Control, CPM/PERT & Scrum/Kanban',
      formulas: [
        'PERT Beta Mean = (O + 4M + P) / 6; SD = (P - O) / 6; Variance = ((P - O) / 6)^2; Triangular = (O + M + P) / 3.',
        'Float = LS - ES = LF - EF (Critical Path = 0 Float); Remaining Sprints = Backlog Story Points / Average Team Velocity.',
      ],
      decisionRules: [
        'Scope Baseline = Scope Statement + WBS + WBS Dictionary; Change Rule: Log CR -> Analyze Impact -> CCB -> Update Baselines -> Inform.',
        'Crashing adds cost on Critical Path; Fast Tracking runs tasks in parallel (adds rework risk); Review = Product, Retro = Process.',
      ],
      references: unitReferences(3),
    },
    {
      id: 'pmi-qr-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Process II Quick Reference: EVM Formulas, Quality Tools, Risk EMV & Contracts',
      formulas: [
        'EV First: CV = EV - AC; SV = EV - PV; CPI = EV / AC; SPI = EV / PV; Typical EAC = BAC / CPI; Atypical EAC = AC + (BAC - EV).',
        'ETC = EAC - AC; VAC = BAC - EAC; TCPI = (BAC - EV) / (BAC - AC); EMV = P * I; PTA = ((Ceiling - TargetPrice) / BuyerShare) + TargetCost.',
      ],
      decisionRules: [
        'Contingency Reserve = Known-Unknowns (PM/Baseline); Management Reserve = Unknown-Unknowns (Sponsor/Outside Baseline).',
        'FFP = Seller max cost risk; Cost-Plus = Buyer max risk; QA = Process audits, QC = Deliverable inspection; always run formal Closure even if cancelled.',
      ],
      references: unitReferences(4),
    },
    {
      id: 'pmi-qr-05',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Business Environment Quick Reference: NPV/ROI, PMOs, Ethics & PMBOK 7',
      formulas: [
        'ROI = (Net Benefit / Investment) * 100%; Payback = Initial Cost / Annual Cash Inflow; BCR = PV(Benefits) / PV(Costs) (> 1.0 good).',
        'PMO Control: Supportive (Low) < Controlling (Moderate) < Directive (High); PMBOK 7 = 12 Principles & 8 Performance Domains.',
      ],
      decisionRules: [
        'Between mutually exclusive projects, ALWAYS prefer higher positive NPV; NEVER let Sunk Costs justify continuing a failing project.',
        'PMI Code of Ethics = Responsibility, Respect, Fairness, Honesty (disclose conflicts immediately; never falsify status reports).',
      ],
      references: unitReferences(5),
    },
  ];

  // 2. Glossary (30 terms — 6 per domain)
  const glossarySpecs = [
    [1, 'Collaborate / Problem Solve', 'Conflict mode addressing root causes openly across multiple perspectives to reach a lasting win-win consensus.'],
    [1, 'Servant Leadership', 'Leadership style empowering teams by removing organizational impediments, shielding focus, and coaching rather than micromanaging.'],
    [1, 'Team Charter', 'Co-created working agreement establishing team values, meeting etiquette, communication norms, and conflict rules at kickoff.'],
    [1, 'Tuckman Ladder', 'Five-stage team development model progressing through Forming, Storming, Norming, Performing, and Adjourning.'],
    [1, 'Herzberg Hygiene vs. Motivators', 'Two-factor motivation model separating baseline Hygiene Factors (pay, safety) from true Motivating Agents (autonomy, growth, recognition).'],
    [1, 'T-Shaped Generalizing Specialist', 'Team member possessing deep mastery in one craft plus broad working capability across adjacent skills to prevent bottlenecks.'],
    [2, 'Osmotic Communication', 'Informal background knowledge absorption occurring naturally when project team members share a colocated workspace.'],
    [2, 'Communication Channels Formula', 'Quadratic formula n(n - 1) / 2 computing total two-way communication paths across n project stakeholders.'],
    [2, 'Power/Interest Grid', 'Stakeholder classification matrix sorting groups into Manage Closely, Keep Satisfied, Keep Informed, and Monitor.'],
    [2, 'Engagement Assessment Matrix', 'Tool comparing each stakeholder\'s Current (C) versus Desired (D) state across Unaware, Resistant, Neutral, Supportive, and Leading.'],
    [2, 'Information Radiator', 'Highly visible physical or digital artifact (Kanban board, burndown chart) sharing live project health transparently.'],
    [2, 'Fist of Five Voting', 'Fast consensus check where team members raise 0-5 fingers to surface hidden objections before committing to a decision.'],
    [3, 'Hybrid Lifecycle', 'Tailored project approach combining predictive milestone control for fixed elements with agile iterative sprints for evolving scope.'],
    [3, 'Work Breakdown Structure (WBS)', 'Deliverable-oriented 100% hierarchical decomposition of total project scope down to manageable Work Packages.'],
    [3, 'Gold Plating', 'Unapproved addition of extra features by the team outside the scope baseline, introducing risk and cost without formal value approval.'],
    [3, 'Critical Path & Total Float', 'Longest network path setting minimum project duration with zero float; Total Float = LS - ES measures slack before delaying end date.'],
    [3, 'Crashing vs. Fast Tracking', 'Schedule compression adding resources/cost to critical-path tasks (Crashing) versus running sequential tasks in parallel with rework risk (Fast Tracking).'],
    [3, 'Definition of Done (DoD)', 'Shared quality checklist an agile Increment must satisfy before being considered complete and potentially releasable.'],
    [4, 'Earned Value (EV)', 'Budgeted value of actual work completed to date, anchoring CV (EV - AC), SV (EV - PV), CPI (EV / AC), and SPI (EV / PV).'],
    [4, 'Estimate at Completion (EAC)', 'Forecasted total final project cost—computed as BAC / CPI for ongoing typical efficiency or AC + (BAC - EV) for one-time atypical variance.'],
    [4, 'To-Complete Performance Index', 'Efficiency ratio TCPI = (BAC - EV) / (BAC - AC) indicating required cost performance on remaining work to finish within budget.'],
    [4, 'Cost of Quality (COQ)', 'Total quality spend split into Cost of Conformance (Prevention + Appraisal) and Cost of Nonconformance (Internal + External Failure).'],
    [4, 'Expected Monetary Value (EMV)', 'Quantitative risk metric multiplying Probability by Financial Impact (P * I) to weight threats, opportunities, and decision trees.'],
    [4, 'Point of Total Assumption (PTA)', 'Seller cost threshold in an FPIF contract ((Ceiling - TargetPrice) / BuyerShare + TargetCost) beyond which seller pays 100% of overruns.'],
    [5, 'Net Present Value (NPV)', 'Time-value-adjusted difference between present value of inflows and outflows; higher positive NPV wins mutually exclusive selections.'],
    [5, 'Sunk Cost Fallacy', 'Cognitive bias allowing irrecoverable past expenditure to justify continuing a financially unviable project.'],
    [5, 'Controlling PMO', 'Project Management Office tier exercising moderate governance by enforcing standard templates and compliance audits without running projects directly.'],
    [5, 'EEFs vs. OPAs', 'External/internal constraints outside team control (EEFs: laws, culture) versus internal reusable tools and history (OPAs: templates, Lessons Learned).'],
    [5, 'Program vs. Portfolio', 'Related interdependent projects managed together for synergy (Program) versus strategic mix of projects/programs aligned to corporate goals (Portfolio).'],
    [5, 'PMI Code of Ethics', 'Professional standard anchored on Responsibility, Respect, Fairness, and Honesty governing conflicts of interest, compliance, and truthful reporting.'],
  ];
  const glossary = glossarySpecs.map(([u, term, definition], idx) => ({
    id: `pmi-gl-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(u),
    chapterId: chId(u),
    term,
    definition,
    references: unitReferences(u),
  }));

  // 3. Misconception Remediation Playbooks (6)
  const misconceptionRemediationPlaybooks = [
    {
      id: 'pmi-pb-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Breaking Command-and-Control & Premature Escalation Habits on People Items',
      misconception: 'Escalating team friction to sponsors immediately, firing struggling staff, or forcing directive orders onto agile teams.',
      diagnosticSignal: 'Choosing Force/Direct or sponsor escalation when private coaching, Collaborate, or impediment removal is available.',
      steps: [
        'Address conflict privately and constructively first using Collaborate/Problem Solve; reserve Force/Direct strictly for emergencies.',
        'Coach skill gaps with targeted training or peer pairing before requesting reassignment.',
        'Act as a Servant Leader: remove external blockers and empower the team to estimate and self-organize.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'pmi-pb-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Preventing Communication Channel & Stakeholder Register Blind Spots',
      misconception: 'Treating channel growth as linear (+2 people = +2 channels) or freezing the Stakeholder Register after Initiation.',
      diagnosticSignal: 'Missing n(n-1)/2 delta calculations or ignoring newly arriving mid-project stakeholders.',
      steps: [
        'Compute exact bilateral channels using n(n - 1) / 2 and verify whether the Project Manager is included in n.',
        'Update the Stakeholder Register immediately whenever leadership, regulatory, or user stakeholders change.',
        'Map High Power/High Interest leaders into Manage Closely and align Current (C) to Desired (D) engagement.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'pmi-pb-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Enforcing Integrated Change Control & Critical-Path Compression Discipline',
      misconception: 'Building informal client tweaks immediately, rejecting requests before analysis, or crashing non-critical tasks.',
      diagnosticSignal: 'Bypassing Change Requests or paying overtime on tasks that already carry positive float.',
      steps: [
        'On predictive baselines: ALWAYS log a Change Request and analyze integrated impact BEFORE presenting to CCB.',
        'Never allow Gold Plating (unrequested extra features); on Agile projects, let the Product Owner reprioritize the backlog.',
        'Apply Crashing (higher cost) or Fast Tracking (parallel rework risk) strictly to zero-float Critical Path tasks.',
      ],
      references: unitReferences(3),
    },
    {
      id: 'pmi-pb-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Stopping Earned Value (EVM) Formula Inversions & Reserve Mix-Ups',
      misconception: 'Computing AC / EV for CPI, mispicking typical vs. atypical EAC, or putting Management Reserve inside the Cost Baseline.',
      diagnosticSignal: 'Flipping over-budget indices above 1.0 or spending Management Reserve without CCB approval.',
      steps: [
        'Lock EV first: CV = EV - AC, SV = EV - PV, CPI = EV / AC, SPI = EV / PV (< 1.0 or negative = bad).',
        'Pick Typical EAC = BAC / CPI when trends continue; pick Atypical EAC = AC + (BAC - EV) for strictly one-time anomalies.',
        'Keep Contingency Reserve (known-unknowns) inside the Cost Baseline and Management Reserve (unknown-unknowns) outside it.',
      ],
      references: unitReferences(4),
    },
    {
      id: 'pmi-pb-05',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Separating QA vs. QC, Threat vs. Opportunity Responses & Early Closure Rules',
      misconception: 'Calling product inspection QA, picking Mitigate for positive Opportunities, or skipping Closure on cancelled projects.',
      diagnosticSignal: 'Confusing process audits with testing or releasing staff before Lessons Learned archival.',
      steps: [
        'QA (Manage Quality) audits processes to prevent defects; QC (Control Quality) inspects finished deliverables.',
        'Map Threats -> Avoid/Transfer/Mitigate/Accept and Opportunities -> Exploit/Share/Enhance/Accept.',
        'Execute formal Closure (written acceptance, close contracts, archive Lessons Learned, release team) even on cancelled projects.',
      ],
      references: unitReferences(4),
    },
    {
      id: 'pmi-pb-06',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Eliminating Sunk-Cost Traps, NPV vs. Payback Errors & PMO Confusions',
      misconception: 'Letting past sunk costs drive go/no-go votes, choosing Payback over higher NPV, or mixing up PMO types.',
      diagnosticSignal: 'Picking a lower-NPV project for shorter payback or calling a Controlling PMO Directive.',
      steps: [
        'Always pick the higher positive NPV among mutually exclusive investments and ignore irrecoverable sunk costs.',
        'Rank PMO governance cleanly: Supportive (optional templates) < Controlling (mandatory compliance) < Directive (direct management).',
        'Measure ultimate project success by sustained Business Outcomes (benefits realized), not merely on-time outputs.',
      ],
      references: unitReferences(5),
    },
  ];

  // 4. Four Unscored PMP/CAPM Case-Study Workshops (100% unique fields)
  const constructedResponseWorkshops = [
    {
      id: 'pmi-ws-01',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Workshop 1: Project Charter & Stakeholder Engagement Matrix',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 25,
      prompt: 'Draft an executive Project Charter summary and Stakeholder Engagement Assessment Matrix for a multi-hospital electronic scheduling upgrade facing a skeptical Chief Nursing Officer (High Power/High Interest) and 12 total stakeholders.',
      taskParts: [
        '(a) Define the sponsor-authorized Project Charter elements: business purpose, measurable success criteria, high-level milestones, key risks, and explicit PM authority',
        '(b) Calculate exact bilateral communication channels for 12 stakeholders (and delta if 3 regional directors join later) and select Push/Pull/Interactive channels',
        '(c) Map four key stakeholders onto the Power/Interest Grid and design a Current (C) to Desired (D) engagement plan moving the Resistant CNO to Supportive',
      ],
      planningFrame: [
        'Charter Authorization: Sponsor-signed purpose, measurable outcome KPI (30% shorter wait times), high-level budget/milestones, named PM authority',
        'Communications Math: 12(11)/2 = 66 channels; adding 3 directors -> 15(14)/2 = 105 (+39 channels); Interactive workshops for CNO, Pull wiki for staff',
        'Stakeholder Alignment: Place CNO in Manage Closely (C=Resistant -> D=Supportive), CFO in Keep Satisfied, clinic super-users in Keep Informed',
      ],
      successCriteria: [
        'Includes sponsor sign-off granting PM formal authority rather than conflating the Charter with a detailed WBS',
        'Computes exact n(n-1)/2 channel math (66 baseline, 105 after +3, +39 delta) and matches media to stakeholder ambiguity',
        'Designs proactive collaborative listening and workflow demos to convert Resistant High-Power stakeholders rather than escalating prematurely',
      ],
      sampleOutline: [
        '1. Charter Summary: Sponsor authorizes $480k upgrade targeting 30% faster check-ins across 3 hospitals; PM granted matrix negotiation authority.',
        '2. Comms Plan: Manage 66 active channels (expanding by +39 if 3 directors join) via biweekly interactive steering reviews, living Pull wiki, and concise Push digests.',
        '3. Engagement Matrix: Move CNO from Resistant to Supportive via early Manage Closely clinical workflow pilots; keep CFO Satisfied via milestone ROI briefs.',
      ],
      commonPitfalls: [
        'Computing linear channel additions (+3 channels instead of +39) when stakeholders join',
        'Ignoring a Resistant High-Power stakeholder or relying solely on one-way Push status emails',
        'Treating the Stakeholder Register as frozen after kickoff instead of progressively elaborating it',
      ],
      references: unitReferences(2),
    },
    {
      id: 'pmi-ws-02',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Workshop 2: Earned Value & Schedule Recovery Action Plan',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 30,
      prompt: 'Analyze a struggling enterprise billing project at Month 4 with BAC = $400,000, PV = $200,000, EV = $160,000, and AC = $200,000, then recommend a realistic schedule-recovery plan using CPM compression without triggering Gold Plating.',
      taskParts: [
        '(a) Compute exact CV, SV, CPI, SPI, Typical EAC, ETC, VAC, and TCPI (to BAC), interpreting cost and schedule status clearly for the steering committee',
        '(b) Evaluate Crashing versus Fast Tracking strictly on zero-float Critical Path activities, quantifying cost vs. rework risk trade-offs',
        '(c) Draft the formal Integrated Change Control submission required to approve recovery funding or baseline adjustment',
      ],
      planningFrame: [
        'EVM Diagnostics: CV = -$40k, SV = -$40k, CPI = 0.80 (over budget), SPI = 0.80 (behind schedule), Typical EAC = $500k, ETC = $300k, VAC = -$100k, TCPI = 240k/200k = 1.20',
        'Recovery Options: Fast Track parallelizable critical-path test prep (adds rework risk, low direct cost) since budget is already strained (CPI = 0.80); avoid crashing non-critical float tasks',
        'Governance Path: Log formal Change Request with EVM forecast & Fast-Tracking risk register updates for CCB authorization before altering baselines',
      ],
      successCriteria: [
        'Computes all eight EVM metrics accurately (CPI = 0.80, SPI = 0.80, EAC = $500k, ETC = $300k, VAC = -$100k, TCPI = 1.20)',
        'Targets compression strictly onto Critical Path tasks and recognizes why expensive Crashing worsens an already poor CPI = 0.80',
        'Routes baseline changes cleanly through Integrated Change Control (CCB) with honest status transparency',
      ],
      sampleOutline: [
        '1. EVM Health: Both CPI (0.80) and SPI (0.80) signal trouble; at current run rate EAC hits $500k ($100k overrun) and hitting BAC requires TCPI = 1.20.',
        '2. Recovery Trade-off: Prioritize targeted Fast Tracking on critical-path integration tasks with extra QA peer checks rather than costly Crashing; preserve float on non-critical paths.',
        '3. Change Governance: Present transparent red dashboard and formal CR to CCB detailing schedule recovery options, residual risks, and revised forecast.',
      ],
      commonPitfalls: [
        'Inverting CPI to AC/EV (1.25) and falsely reporting the project as under budget',
        'Attempting to Crash non-critical activities that already have positive schedule float',
        'Reporting false "green" status to avoid tough steering committee discussions (violating PMI Honesty)',
      ],
      references: unitReferences(4),
    },
    {
      id: 'pmi-ws-03',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Workshop 3: Risk Register & EMV Contingency Strategy',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 25,
      prompt: 'Construct a quantitative Risk Register and Reserve Budget for a cloud ERP launch facing three quantified threats and one positive schedule-acceleration opportunity, plus an FPIF vendor contract PTA audit.',
      taskParts: [
        '(a) Calculate exact Expected Monetary Value (EMV) for Threat A (40% x -$50k), Threat B (25% x -$80k), Threat C (10% x -$60k), and Opportunity D (30% x +$40k) to size the Contingency Reserve',
        '(b) Assign distinct named PMI risk response strategies (Avoid, Transfer, Mitigate, Exploit) with designated risk owners and identify one Secondary Risk',
        '(c) Separate Contingency Reserve from Management Reserve governance and verify Point of Total Assumption (PTA) for an FPIF vendor subcontract',
      ],
      planningFrame: [
        'EMV Math: Threat A = -$20k, Threat B = -$20k, Threat C = -$6k (Total Threats = -$46k); Opportunity D = +$12k -> Net EMV = -$34,000 Contingency Reserve',
        'Response Plan: Mitigate Threat A via early staging drill; Transfer Threat B via FFP/insurance; Avoid Threat C by dropping risky legacy plugin; Exploit Opportunity D with senior lead',
        'Reserves & PTA: Contingency inside Cost Baseline (PM-managed known-unknowns); Management Reserve outside Baseline (sponsor/CCB unknown-unknowns); compute FPIF PTA = ((Ceiling - TargetPrice)/BuyerShare) + TargetCost',
      ],
      successCriteria: [
        'Calculates exact per-risk EMVs (-$20k, -$20k, -$6k, +$12k) and distinguishes net EMV (-$34k) from gross threat exposure ($46k)',
        'Uses exact PMI Threat vs. Opportunity vocabulary (never pairing Mitigate with an Opportunity) and names a realistic Secondary Risk',
        'Draws the exact governance boundary between Contingency Reserve and Management Reserve',
      ],
      sampleOutline: [
        '1. EMV Reserve Sizing: Quantify -$46k threat EMV offset by +$12k opportunity EMV -> -$34k net Contingency Reserve inside Cost Baseline.',
        '2. Actionable Responses: Assign Avoid/Transfer/Mitigate/Exploit owners, trigger conditions, fallback plans, and monitor secondary integration risks.',
        '3. Reserve & Contract Governance: Keep 10% Management Reserve outside baseline for unknown-unknowns; verify FPIF PTA ceiling with procurement.',
      ],
      commonPitfalls: [
        'Using Mitigate or Avoid to describe capturing a positive Opportunity instead of Exploit, Share, or Enhance',
        'Placing Management Reserve inside the EVM Cost Baseline or spending it without CCB approval',
        'Logging already-active problems in the Risk Register instead of moving them to the Issue Log',
      ],
      references: unitReferences(4),
    },
    {
      id: 'pmi-ws-04',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Workshop 4: Predictive-to-Hybrid Tailoring & Sprint Retrospective Plan',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 25,
      prompt: 'Design a Predictive-to-Hybrid tailoring blueprint for a regulated medical-device company combining fixed FDA hardware validation milestones with 2-week agile firmware sprints, plus a structured Sprint Retrospective resolving chronic QA bottlenecks.',
      taskParts: [
        '(a) Justify exactly which deliverables stay Predictive (hardware tooling, FDA compliance gates) versus Agile/Scrum (mobile companion app, firmware UI iterations)',
        '(b) Clarify Product Owner, Scrum Master, and Developer boundaries alongside Definition of Done (DoD) compliance criteria and release velocity forecasting',
        '(c) Facilitate a 60-minute psychologically safe Sprint Retrospective introducing Kanban WIP limits and T-shaped cross-training to cut QA cycle time',
      ],
      planningFrame: [
        'Hybrid Split: Predictive WBS/Phase Gates for hardware/FDA submissions; 2-week Scrum sprints for companion app & analytics UI',
        'Roles & Forecast: PO prioritizes compliance + customer backlog; DoD embeds automated security/FDA traceability checks; 150 pts / 25 velocity = 6 sprints',
        'Retrospective Action: Gather data -> Generate insights -> Commit to 2 experiments (cap QA WIP at 3 items + pair 2 devs with QA for T-shaped test automation)',
      ],
      successCriteria: [
        'Tailors lifecycle explicitly to requirement certainty and regulatory risk rather than forcing pure Waterfall or pure Scrum',
        'Keeps Sprint Review (product feedback) strictly separate from Sprint Retrospective (internal process improvement)',
        'Applies Kanban WIP limits and T-shaped cross-training to resolve recurring QA queuing without blaming individuals',
      ],
      sampleOutline: [
        '1. Hybrid Architecture: Anchor hardware & FDA milestones on a predictive master schedule while iterating companion software in 2-week Scrum sprints.',
        '2. Governance & DoD: Embed compliance traceability right inside the Definition of Done; forecast 6 sprints at 25-point average velocity.',
        '3. Retro & Flow Fixes: Run blameless Retro focusing on QA bottleneck; introduce Kanban WIP limit = 3 and T-shaped automated-test pairing next sprint.',
      ],
      commonPitfalls: [
        'Inviting external clients to critique team members inside a Sprint Retrospective instead of a Sprint Review',
        'Using story-point velocity to compare or punish two separate Scrum teams',
        'Skipping compliance traceability during agile sprints and attempting to bolt regulatory audits on right before launch',
      ],
      references: unitReferences(3),
    },
  ];

  // 5. Flashcards (20 — 1 per topic, every back >= 80c)
  const flashcardSpecs = [
    [1, 'How do Collaborate/Problem Solve, Compromise, Smooth, Force, and Withdraw differ in conflict durability?', 'Collaborate achieves durable win-win consensus via root-cause dialogue, Compromise is lose-lose, Smooth/Withdraw defer root causes, and Force is win-lose for emergencies only.'],
    [1, 'What are the core duties of a Servant Leader on an agile or hybrid project team?', 'Shield the team from distractions, remove organizational impediments, coach skill growth, foster psychological safety, and empower self-organization rather than micromanaging.'],
    [1, 'Name Tuckman\'s five team stages and explain what happens when new members join a Performing team.', 'Forming, Storming, Norming, Performing, and Adjourning; adding or losing members temporarily shifts a Performing team back toward Forming or Storming until norms reset.'],
    [1, 'How do Herzberg Hygiene Factors differ from Motivating Agents?', 'Hygiene Factors (fair pay, safe conditions, policies) prevent dissatisfaction when present, whereas Motivating Agents (autonomy, achievement, growth, recognition) drive high performance.'],
    [2, 'What should a project manager do first when a team member lacks a newly required technical skill?', 'Assess the exact skill gap constructively and arrange targeted training, mentoring, or peer pairing to build capability before considering reassignment or replacement.'],
    [2, 'How do you calculate bilateral communication channels for n stakeholders, and how many exist for 10 people?', 'Use n(n - 1) / 2 (confirming the PM is included in n): for 10 stakeholders, 10 x 9 / 2 = 45 bilateral communication channels.'],
    [2, 'Map all four quadrants of the Stakeholder Power/Interest Grid.', 'High Power/High Interest = Manage Closely; High Power/Low Interest = Keep Satisfied; Low Power/High Interest = Keep Informed; Low Power/Low Interest = Monitor.'],
    [2, 'How should a PM in a balanced matrix negotiate for a scarce specialist controlled by a functional manager?', 'Use interest-based negotiation grounded in objective critical-path dates and shared organizational benefits rather than issuing ultimatums or bypassing the functional lead.'],
    [3, 'When is a Hybrid lifecycle preferred over pure Predictive or pure Agile?', 'Choose Hybrid when stable, fixed-spec elements (hardware, construction, regulatory gates) run alongside rapidly evolving software or exploratory deliverables needing short iterative sprints.'],
    [3, 'What three artifacts comprise the Scope Baseline, and what is the mandatory Change Control sequence?', 'Scope Statement + WBS + WBS Dictionary form the Scope Baseline; always log a Change Request, analyze integrated impact, seek CCB decision, update baselines, and inform stakeholders.'],
    [3, 'State the PERT Beta mean and standard deviation formulas, and contrast Crashing with Fast Tracking.', 'PERT Beta Mean = (O + 4M + P) / 6 and SD = (P - O) / 6; Crashing adds cost on critical-path tasks, whereas Fast Tracking overlaps sequential tasks in parallel (adding rework risk).'],
    [3, 'How do Sprint Review and Sprint Retrospective differ in Scrum?', 'Sprint Review inspects the completed working Product Increment with stakeholders to adapt the Product Backlog, whereas Sprint Retrospective inspects internal team process for improvement.'],
    [4, 'Write the core Earned Value formulas for CV, SV, CPI, SPI, Typical EAC, and TCPI.', 'CV = EV - AC, SV = EV - PV, CPI = EV / AC, SPI = EV / PV, Typical EAC = BAC / CPI, and TCPI = (BAC - EV) / (BAC - AC)—EV always leads!'],
    [4, 'How does Manage Quality (QA) differ from Control Quality (QC), and what is the Rule of Seven?', 'QA audits processes to prevent defects while QC inspects deliverables for defects; the Rule of Seven flags an out-of-control process when 7 consecutive points fall on one side of the Control Chart mean.'],
    [4, 'Contrast Contingency Reserve with Management Reserve, and list the core Threat vs. Opportunity responses.', 'Contingency covers known-unknowns inside the Cost Baseline (PM control) while Management Reserve covers unknown-unknowns outside it (CCB/sponsor); Threats = Avoid/Transfer/Mitigate vs. Opportunities = Exploit/Share/Enhance.'],
    [4, 'Write the FPIF Point of Total Assumption (PTA) formula and list mandatory Formal Closure steps.', 'PTA = ((Ceiling Price - Target Price) / Buyer Share) + Target Cost; Formal Closure (even if cancelled) gets written acceptance, closes procurements, archives Lessons Learned, and releases the team.'],
    [5, 'What are the four core values of the PMI Code of Ethics and Professional Conduct?', 'Responsibility, Respect, Fairness, and Honesty—mandating proactive conflict-of-interest disclosure, legal compliance, zero bribery, and truthful status reporting.'],
    [5, 'When choosing one of two mutually exclusive projects, why does higher positive NPV beat shorter Payback Period?', 'Net Present Value discounts all cash flows across the entire lifecycle using the time value of money, whereas Payback Period ignores cash flows earned after breakeven and ignores discounting.'],
    [5, 'Rank the three PMO governance types and the five organizational structures by PM authority.', 'PMO control: Supportive (low) < Controlling (moderate) < Directive (high); PM authority: Functional < Weak Matrix < Balanced Matrix < Strong Matrix < Projectized.'],
    [5, 'How do Portfolio, Program, Project, and Operations fit inside PMBOK 7 Value Delivery Systems?', 'Portfolios align strategic investments, Programs coordinate related projects for synergy, Projects temporarily create unique outcomes, and Operations sustain ongoing value delivery.'],
  ];
  const flashcards = flashcardSpecs.map(([u, front, back], idx) => ({
    id: `pmi-fc-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(u),
    chapterId: chId(u),
    topicId: TOPIC_SPECS[idx].id,
    front,
    back,
    references: unitReferences(u),
  }));

  // 6. Memory Aids (5 — 1 per domain)
  const memoryAids = [
    {
      id: 'pmi-ma-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Tuckman Stages & PMI Conflict Priority Mnemonic',
      mnemonic: 'Four Smart Nurses Perform Always; Collaborate First, Force Last',
      explanation: 'Forming, Storming, Norming, Performing, Adjourning (remember team changes can reset Performing); always aim for Collaborate/Problem Solve (Win-Win) and save Force/Direct solely for true emergencies.',
      references: unitReferences(1),
    },
    {
      id: 'pmi-ma-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Stakeholder Engagement Ladder & Channel Formula Cue',
      mnemonic: 'UR-NSL Tracks Engagement; Half of n Times (n-1) Counts Every Link',
      explanation: 'Unaware, Resistant, Neutral, Supportive, Leading maps Current (C) to Desired (D) engagement; n(n - 1) / 2 computes exact bilateral channels (verify whether the PM is inside n!).',
      references: unitReferences(2),
    },
    {
      id: 'pmi-ma-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Change Control & Schedule Compression Mnemonic',
      mnemonic: 'Log, Analyze, CCB, Update, Inform; Crash Costs Cash, Fast Track Risks Rework',
      explanation: 'Follow Perform Integrated Change Control in strict order before modifying baselines, and apply Crashing (cash) or Fast Tracking (parallel rework risk) strictly to zero-float Critical Path tasks.',
      references: unitReferences(3),
    },
    {
      id: 'pmi-ma-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Earned Value (EV-First) & Risk Response Mnemonic',
      mnemonic: 'EV Leads Every Ratio (< 1 Hurts); ATMEA Fights Threats, ESEEA Wins Opportunities',
      explanation: 'Earned Value comes first in CV, SV, CPI, SPI; Threats use Avoid/Transfer/Mitigate/Escalate/Accept while Opportunities use Exploit/Share/Enhance/Escalate/Accept.',
      references: unitReferences(4),
    },
    {
      id: 'pmi-ma-05',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'PMI Ethics, PMO Control & Financial Selection Rule',
      mnemonic: 'RRFH Guides Ethics; SCD Ranks PMOs; Higher Positive NPV Rules All',
      explanation: 'Responsibility, Respect, Fairness, Honesty anchor ethics; Supportive < Controlling < Directive ranks PMO control; higher positive NPV beats Payback and Sunk Costs never decide go/no-go.',
      references: unitReferences(5),
    },
  ];

  // 7. Topic Diagnostic Routes (20 — 1 per topic)
  const topicDiagnosticRoutes = TOPIC_SPECS.map((t) => {
    const u = t.unit;
    const ch = chapters[u - 1];
    const sec = ch.sections[t.sec];
    const relatedItems = items.filter((it) => it.topicIds.includes(t.id)).map((it) => it.id);
    return {
      id: `pmi-route-${t.id.replace('.', '-')}`,
      topicId: t.id,
      domainId: unitId(u),
      chapterId: ch.id,
      sectionId: sec.id,
      title: `Topic ${t.id}: ${t.label}`,
      itemIds: relatedItems,
      recommendedCheckId: ch.knowledgeChecks[t.sec].id,
      references: unitReferences(u),
    };
  });

  // 8. Study Session Plans (10 — 2 per domain)
  const studySessionPlans = [
    { id: 'pmi-sess-01', title: 'Session 1: Conflict Resolution & Servant Leadership', domainIds: [unitId(1)], chapterIds: [chId(1)], durationMinutes: 40, itemIds: items.slice(0, 20).map((i) => i.id) },
    { id: 'pmi-sess-02', title: 'Session 2: Tuckman Stages, Team Charters & Motivation', domainIds: [unitId(1)], chapterIds: [chId(1)], durationMinutes: 40, itemIds: items.slice(20, 40).map((i) => i.id) },
    { id: 'pmi-sess-03', title: 'Session 3: Team Empowerment, Virtual Teams & Channels Math', domainIds: [unitId(2)], chapterIds: [chId(2)], durationMinutes: 40, itemIds: items.slice(40, 60).map((i) => i.id) },
    { id: 'pmi-sess-04', title: 'Session 4: Stakeholder Matrices & Matrix Negotiation', domainIds: [unitId(2)], chapterIds: [chId(2)], durationMinutes: 40, itemIds: items.slice(60, 80).map((i) => i.id) },
    { id: 'pmi-sess-05', title: 'Session 5: Lifecycle Selection, Charter, WBS & Change Control', domainIds: [unitId(3)], chapterIds: [chId(3)], durationMinutes: 50, itemIds: items.slice(80, 105).map((i) => i.id) },
    { id: 'pmi-sess-06', title: 'Session 6: CPM/PERT Scheduling, Scrum Events & Kanban WIP', domainIds: [unitId(3)], chapterIds: [chId(3)], durationMinutes: 50, itemIds: items.slice(105, 130).map((i) => i.id) },
    { id: 'pmi-sess-07', title: 'Session 7: Earned Value Management (EVM) & Quality Tools', domainIds: [unitId(4)], chapterIds: [chId(4)], durationMinutes: 50, itemIds: items.slice(130, 156).map((i) => i.id) },
    { id: 'pmi-sess-08', title: 'Session 8: Risk EMV/Reserves, Contracts (FFP/PTA) & Closure', domainIds: [unitId(4)], chapterIds: [chId(4)], durationMinutes: 50, itemIds: items.slice(156, 180).map((i) => i.id) },
    { id: 'pmi-sess-09', title: 'Session 9: Compliance, Ethics & Financial Selection (NPV/ROI)', domainIds: [unitId(5)], chapterIds: [chId(5)], durationMinutes: 40, itemIds: items.slice(180, 200).map((i) => i.id) },
    { id: 'pmi-sess-10', title: 'Session 10: Org Structures, PMOs, Change Mgmt & PMBOK 7', domainIds: [unitId(5)], chapterIds: [chId(5)], durationMinutes: 40, itemIds: items.slice(200, 220).map((i) => i.id) },
  ];

  // 9. Spaced Review Plans (5 — 1 per domain)
  const spacedReviewPlans = PMI_UNITS.map((u, idx) => ({
    id: `pmi-spaced-0${idx + 1}`,
    domainId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review: ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.domainId === u.id).map((f) => f.id),
    checkIds: chapters[idx].knowledgeChecks.map((k) => k.id),
  }));

  // 10. Unit Review Routes (5 — 1 per domain)
  const unitReviewRoutes = PMI_UNITS.map((u, idx) => ({
    id: `pmi-unit-route-0${idx + 1}`,
    domainId: u.id,
    chapterId: chapters[idx].id,
    title: `Complete ${u.shortLabel} Mastery Route`,
    sectionIds: chapters[idx].sections.map((s) => s.id),
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    workshopId: constructedResponseWorkshops[idx === 0 || idx === 1 ? 0 : idx === 2 ? 3 : idx === 3 ? 1 : 2].id,
    itemIds: items.filter((i) => i.domainId === u.id).map((i) => i.id),
  }));

  // 11. Review Ladders (3)
  const reviewLadders = [
    {
      id: 'pmi-ladder-01',
      title: 'Tier 1 — Core PMBOK, Agile Roles, Ethics & Governance Recall',
      difficultyFilter: 'foundational',
      itemIds: items.filter((i) => i.difficulty === 'foundational').map((i) => i.id),
    },
    {
      id: 'pmi-ladder-02',
      title: 'Tier 2 — Applied EVM, PERT/CPM, EMV, PTA & Situational Leadership',
      difficultyFilter: 'intermediate',
      itemIds: items.filter((i) => i.difficulty === 'intermediate').map((i) => i.id),
    },
    {
      id: 'pmi-ladder-03',
      title: 'Tier 3 — Complex Hybrid Tailoring, Multi-Constraint Recovery & Value Synthesis',
      difficultyFilter: 'advanced',
      itemIds: items.filter((i) => i.difficulty === 'advanced').map((i) => i.id),
    },
  ];

  // 12. Timed Practice Forms (3 — mirroring PMP 60-item exam sections)
  const practiceForms = [
    {
      id: 'pmi-form-01',
      title: 'Timed PMP/CAPM Section 1 Simulation (60 ECO-Weighted Items — 75 min)',
      timedMinutes: 75,
      officialExam: false,
      itemIds: [
        ...items.slice(0, 22),
        ...items.slice(80, 108),
        ...items.slice(180, 190),
      ].map((i) => i.id),
    },
    {
      id: 'pmi-form-02',
      title: 'Timed PMP/CAPM Section 2 Simulation (60 ECO-Weighted Items — 75 min)',
      timedMinutes: 75,
      officialExam: false,
      itemIds: [
        ...items.slice(40, 62),
        ...items.slice(130, 158),
        ...items.slice(190, 200),
      ].map((i) => i.id),
    },
    {
      id: 'pmi-form-03',
      title: 'Timed PMP/CAPM Capstone Mixed Block (100 Items — 125 min)',
      timedMinutes: 125,
      officialExam: false,
      itemIds: [
        ...items.slice(22, 40),
        ...items.slice(62, 80),
        ...items.slice(108, 130),
        ...items.slice(158, 180),
        ...items.slice(200, 220),
      ].map((i) => i.id),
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

module.exports = { buildPmiStudyLayers };
