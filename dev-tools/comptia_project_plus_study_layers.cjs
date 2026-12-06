'use strict';

// Study Layers for CompTIA Project+ (PK0-005) (`comptia-project-plus-foundation-pilot`):
// 4 quickReference, 30 glossary, 6 playbooks, 4 unique unscored IT Project Governance workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { PROJECTPLUS_UNITS, PROJECTPLUS_TOPICS } = require('./comptia_project_plus_blueprint.cjs');

function buildProjectPlusStudyLayers({ items, chapters }) {
  const byTopic = (tid) => items.filter((it) => it.topicId === tid).map((it) => it.id);

  const quickReference = [
    {
      id: 'projp-qr-01',
      unitId: PROJECTPLUS_UNITS[0].id,
      title: 'D1 Quick Reference: Lifecycles, Methodologies, Org Structures & Business Case Math',
      formulas: [
        'ROI (%) = ((Total Benefits - Total Cost) / Total Cost) x 100 | BCR = Benefits / Cost (> 1.0)',
        'Simple Payback Period = Initial Investment / Periodic Net Savings (shorter = lower risk)',
        'NPV = Present Value of Cash Inflows - Initial Cost (select highest positive NPV)',
        'Make-vs-Buy Breakeven (months) = (Build_Setup - Buy_Setup) / (Buy_Monthly - Build_Monthly)',
        'TCO = Acquisition + Migration + Licensing + Support/Operations + Decommissioning',
      ],
      decisionRules: [
        'Temporary + unique -> Project | Repetitive sustainment -> Operations | Related projects -> Program | Strategic mix -> Portfolio.',
        'Stable fixed scope -> Waterfall | Evolving software -> Scrum | Continuous ticket stream -> Kanban WIP | Mixed HW+SW -> Hybrid.',
        'PM authority scales: Functional < Weak Matrix < Balanced Matrix < Strong Matrix < Projectized; PMO: Supportive < Controlling < Directive.',
      ],
      cautions: [
        'Exclude past Sunk Costs from mid-project Go/Kill phase-gate decisions—evaluate only forward incremental value.',
        'Even cancelled or terminated projects MUST pass through formal Closure for contract closeout, archiving, and lessons learned.',
      ],
    },
    {
      id: 'projp-qr-02',
      unitId: PROJECTPLUS_UNITS[1].id,
      title: 'D2 Quick Reference: Constraints, Risk EMV, RCA Tools, Comms Channels & RACI/Tuckman',
      formulas: [
        'Communication Channels = n(n - 1) / 2 (include PM! 6->15, 8->28, 10->45, 12->66, 15->105)',
        'Added Channels = [n_new(n_new - 1) / 2] - [n_old(n_old - 1) / 2]',
        'Expected Monetary Value (EMV) = Probability x Monetary Impact (-Threats / +Opportunities)',
        'Qualitative Risk Score = Probability Rating x Impact Rating (mapped on P-I Matrix)',
        'Pareto Principle = ~80% of defects stem from ~20% of root causes (vital few)',
      ],
      decisionRules: [
        'Threats: Avoid / Transfer / Mitigate / Escalate / Accept | Opportunities: Exploit / Share / Enhance / Escalate / Accept.',
        'Scope Creep = unapproved stakeholder additions | Gold Plating = team unilaterally adds unrequested extras.',
        'RACI rule: Every deliverable row MUST have strictly ONE Accountable (A) owner and at least one Responsible (R).',
      ],
      cautions: [
        'Risk Transfer shifts financial responsibility to an insurer or vendor—it does NOT eliminate the underlying risk.',
        'Adding or losing team members can temporarily regress a Performing squad back toward Forming or Storming.',
      ],
    },
    {
      id: 'projp-qr-03',
      unitId: PROJECTPLUS_UNITS[2].id,
      title: 'D3 Quick Reference: WBS 100% Rule, CPM/PERT, Compression, EVM & Procurement Risk',
      formulas: [
        'PERT Expected Duration E = (O + 4M + P) / 6 | PERT Std Dev SD = (P - O) / 6',
        'CPM Total Float = LS - ES = LF - EF (Critical Path = 0) | Free Float = min(Succ ES) - EF',
        'EVM (EV FIRST!): CV = EV - AC | SV = EV - PV | CPI = EV / AC | SPI = EV / PV (< 1.0 = Bad)',
        'EVM Forecasts: EAC = BAC / CPI | ETC = EAC - AC | VAC = BAC - EAC (< 0 = Overrun)',
        'Agile Forecast: Sprints Needed = ceil(Remaining Story Points / Avg Velocity) | Budget = Cost Baseline + Mgmt Reserve',
      ],
      decisionRules: [
        'Compress ONLY Critical Path tasks: Crashing adds cost/staff (pick lowest $/day first); Fast-Tracking overlaps in parallel (adds rework risk).',
        'Resource Leveling may extend the Critical Path end date; Resource Smoothing stays strictly inside available float.',
        'Contract cost-risk ladder: FFP (highest Seller risk) <-> T&M (shared; cap with NTE) <-> Cost-Plus (highest Buyer risk).',
      ],
      cautions: [
        'Never include Management Reserve inside the PM-controlled Cost Baseline (BAC); Management Reserve requires Sponsor/CCB approval.',
        'Never compare raw Agile story-point velocities across two separate Scrum teams.',
      ],
    },
    {
      id: 'projp-qr-04',
      unitId: PROJECTPLUS_UNITS[3].id,
      title: 'D4 Quick Reference: Environments, CCB/CAB Change Control, Privacy, QA/QC & Handover',
      formulas: [
        'Change Workflow: Log CR -> Integrated Impact Assessment -> CCB/CAB Vote -> Update Baselines -> Execute -> Verify',
        'Defect Density = Total Confirmed Defects / Size Unit (e.g., KLOC or Functional Modules)',
        'Control Chart Stability: Within ±3σ Control Limits AND no Rule of 7 (7 consecutive points on one side of mean)',
        'Cost of Quality (CoQ) = Cost of Conformance (Prevention + Appraisal) + Cost of Nonconformance (Internal + External Failure)',
        'Transition Pipeline: ORR + Runbooks/Training -> Go-Live -> Time-Boxed Hypercare -> Operational Sign-Off -> PIR Benefit Audit',
      ],
      decisionRules: [
        'Cutover risk ladder: Direct/Big-Bang (lowest cost, highest risk) | Pilot (1 cohort) | Phased (by region/module) | Parallel (2x cost, safest).',
        'QA = Proactive process audits (prevent defects) | QC = Reactive deliverable testing (Smoke, Regression, Load, UAT).',
        'Emergency Changes use expedited e-CAB authorization to halt active outages/breaches AND require mandatory post-implementation documentation.',
      ],
      cautions: [
        'Never copy unmasked production PII, PHI, or cardholder tables into Development or QA testing environments.',
        'Always verify a tested Rollback Plan and explicit abort cutoff timer before opening a Production Maintenance Window.',
      ],
    },
  ];

  const glossary = [
    { term: 'Project Charter', definition: 'Sponsor-signed initiation document formally authorizing a project’s existence, assigning the Project Manager, defining measurable success criteria, and granting budget and resource authority.', unitId: PROJECTPLUS_UNITS[0].id },
    { term: 'Phase Gate (Stage Gate)', definition: 'Structured governance review checkpoint between project phases where leadership verifies exit criteria and issues a Go, Hold, Rework, or Kill/No-Go funding decision.', unitId: PROJECTPLUS_UNITS[0].id },
    { term: 'Program vs. Portfolio', definition: 'A program coordinates interrelated projects for combined benefits unavailable individually, whereas a portfolio prioritizes related and unrelated investments to fulfill enterprise strategy.', unitId: PROJECTPLUS_UNITS[0].id },
    { term: 'Progressive Elaboration', definition: 'Iterative refinement of high-level project plans, WBS components, and estimates into detailed work packages as discovery yields clearer technical information.', unitId: PROJECTPLUS_UNITS[0].id },
    { term: 'Hybrid Methodology', definition: 'Tailored delivery approach combining predictive Waterfall phase gates (e.g., hardware procurement or regulatory compliance) with iterative Agile/Scrum sprints for evolving software.', unitId: PROJECTPLUS_UNITS[0].id },
    { term: 'Kanban WIP Limit', definition: 'Explicit cap on the maximum number of concurrent tasks allowed inside a Kanban workflow column to expose bottlenecks, curb multitasking, and accelerate cycle time.', unitId: PROJECTPLUS_UNITS[0].id },
    { term: 'Strong Matrix Organization', definition: 'Hybrid organizational structure employing full-time Project Managers who hold primary authority over project budgets and schedules while borrowing specialists from functional departments.', unitId: PROJECTPLUS_UNITS[0].id },
    { term: 'Total Cost of Ownership (TCO)', definition: 'Comprehensive financial analysis summing acquisition, migration, integration, licensing, operations, training, cloud egress, and decommissioning costs across an IT asset’s full lifecycle.', unitId: PROJECTPLUS_UNITS[0].id },
    { term: 'Iron Triangle (Triple Constraint)', definition: 'Interdependent constraint model linking Scope, Schedule, and Cost around Quality (expanded with Resources and Risk), where altering any dimension requires balancing trade-offs.', unitId: PROJECTPLUS_UNITS[1].id },
    { term: 'Scope Creep vs. Gold Plating', definition: 'Scope Creep is unapproved feature expansion pushed by stakeholders without change control, whereas Gold Plating is the unauthorized addition of unrequested extras by the project team.', unitId: PROJECTPLUS_UNITS[1].id },
    { term: 'Expected Monetary Value (EMV)', definition: 'Quantitative risk calculation multiplying event probability by monetary impact (negative for threats, positive for opportunities) to size contingency reserves and decision trees.', unitId: PROJECTPLUS_UNITS[1].id },
    { term: 'Residual & Secondary Risk', definition: 'Residual risk is exposure remaining after executing a risk response; secondary risk is a new threat directly created by implementing that response strategy.', unitId: PROJECTPLUS_UNITS[1].id },
    { term: 'Ishikawa (Fishbone) Diagram', definition: 'Structured root-cause brainstorming chart categorizing contributing factors (People, Process, Technology, Environment, Materials, Measurement) leading to an observed problem statement.', unitId: PROJECTPLUS_UNITS[1].id },
    { term: 'Pareto Chart (80/20 Rule)', definition: 'Descending frequency bar chart paired with a cumulative percentage line isolating the vital few defect categories responsible for roughly 80% of operational failures.', unitId: PROJECTPLUS_UNITS[1].id },
    { term: 'RACI Matrix', definition: 'Responsibility Assignment Matrix mapping Responsible, Accountable (strictly one per row), Consulted (two-way SME input), and Informed (one-way updates) roles across deliverables.', unitId: PROJECTPLUS_UNITS[1].id },
    { term: 'Tuckman Team Stages', definition: 'Five-stage group development model spanning Forming, Storming, Norming, Performing, and Adjourning, where turnover or major pivots can trigger temporary stage regression.', unitId: PROJECTPLUS_UNITS[1].id },
    { term: 'WBS 100% Rule', definition: 'Core Work Breakdown Structure standard mandating that deliverable child nodes capture 100% of authorized project scope (including PM and QA work) and zero out-of-scope additions.', unitId: PROJECTPLUS_UNITS[2].id },
    { term: 'Requirements Traceability Matrix (RTM)', definition: 'Bi-directional tracking grid connecting business objectives to approved requirements, WBS work packages, and UAT test cases so every requirement is delivered and validated.', unitId: PROJECTPLUS_UNITS[2].id },
    { term: 'Critical Path & Total Float', definition: 'The longest duration sequence of dependent activities defining minimum project duration with zero Total Float (LS - ES = 0); any slip delays project completion day-for-day.', unitId: PROJECTPLUS_UNITS[2].id },
    { term: 'PERT Three-Point Estimate', definition: 'Beta-weighted estimating formula E = (O + 4M + P) / 6 with standard deviation SD = (P - O) / 6 used to quantify duration or cost uncertainty across optimistic, likely, and pessimistic bounds.', unitId: PROJECTPLUS_UNITS[2].id },
    { term: 'Crashing vs. Fast-Tracking', definition: 'Critical-path compression techniques where Crashing adds labor/cost to shorten tasks while Fast-Tracking overlaps normally sequential tasks in parallel at higher rework risk.', unitId: PROJECTPLUS_UNITS[2].id },
    { term: 'Earned Value Management (EVM)', definition: 'Integrated scope-schedule-cost tracking system comparing Planned Value (PV), Earned Value (EV), and Actual Cost (AC) via CPI, SPI, EAC, ETC, and VAC.', unitId: PROJECTPLUS_UNITS[2].id },
    { term: 'Contingency vs. Management Reserve', definition: 'Contingency Reserve sits inside the Cost Baseline under PM control for identified known-unknown risks; Management Reserve sits outside the baseline under Sponsor control for unknown-unknowns.', unitId: PROJECTPLUS_UNITS[2].id },
    { term: 'MSA, SOW & SLA', definition: 'Procurement hierarchy where the Master Services Agreement sets overarching legal terms, the Statement of Work defines exact project deliverables, and the Service Level Agreement enforces measurable uptime.', unitId: PROJECTPLUS_UNITS[2].id },
    { term: 'Staging / UAT Environment', definition: 'Pre-production infrastructure closely mirroring Production hardware, network security, and configuration settings for final deployment dry runs, load tests, and business user acceptance.', unitId: PROJECTPLUS_UNITS[3].id },
    { term: 'Change Control Board (CCB)', definition: 'Authorized governance body that reviews impact-assessed Change Requests and issues formal Approve, Reject, or Defer decisions before project baselines may change.', unitId: PROJECTPLUS_UNITS[3].id },
    { term: 'Configuration Management Database (CMDB)', definition: 'Centralized IT inventory tracking Configuration Items (servers, apps, schemas), version baselines, and upstream/downstream dependency links to assess change blast radius.', unitId: PROJECTPLUS_UNITS[3].id },
    { term: 'Separation of Duties (SoD)', definition: 'Internal security control dividing critical privileges (such as code authoring, change approval, and production deployment) across distinct roles to prevent fraud and unreviewed errors.', unitId: PROJECTPLUS_UNITS[3].id },
    { term: 'Quality Assurance vs. Quality Control', definition: 'QA proactively audits and improves processes to prevent defects from occurring, whereas QC reactively inspects and tests completed deliverables to detect and correct defects.', unitId: PROJECTPLUS_UNITS[3].id },
    { term: 'Hypercare Period', definition: 'Time-boxed elevated stabilization window immediately after IT go-live during which project builders partner with operations to resolve early defects prior to formal operational handover.', unitId: PROJECTPLUS_UNITS[3].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'projp-pb-01',
      unitId: PROJECTPLUS_UNITS[0].id,
      title: 'Separating Programs vs. Portfolios, Scrum Roles & Financial Selection Traps (NPV vs. Sunk Cost)',
      misconception: 'Assuming portfolio initiatives must share dependencies, letting a Scrum Master prioritize backlogs, or factoring sunk costs into Go/Kill phase-gate reviews.',
      remediationSteps: [
        'Distinguish governance scope cleanly: Program = interdependent projects managed together; Portfolio = strategic mix of related and unrelated initiatives.',
        'Protect Scrum boundaries: Product Owner maximizes value and orders the Product Backlog; Scrum Master coaches empiricism and removes blockers without line authority.',
        'Ignore already-spent Sunk Costs at phase gates—choose investments by positive NPV (highest wins), full lifecycle TCO, and verified ROI/Payback.',
      ],
      practiceItemIds: [...byTopic('1.1').slice(0, 2), ...byTopic('1.4').slice(0, 2), ...byTopic('1.5').slice(0, 2)],
    },
    {
      id: 'projp-pb-02',
      unitId: PROJECTPLUS_UNITS[1].id,
      title: 'Eliminating Scope Creep vs. Gold Plating, Risk vs. Issue, and Risk Transfer Confusions',
      misconception: 'Labeling developer-added extras as scope creep, logging active production outages as future risks, or assuming Risk Transfer eliminates underlying hazards.',
      remediationSteps: [
        'Trace origin immediately: Unapproved client/stakeholder feature push = Scope Creep; Unrequested team/developer extra feature = Gold Plating.',
        'Separate temporal status: Risk = future uncertain event (Risk Register + EMV); Issue = active problem happening right now (Issue Log + single owner + escalation path).',
        'Remember Threat/Opportunity pairs: Avoid<->Exploit, Transfer<->Share (shifts financial impact, does not erase event), Mitigate<->Enhance, Active vs. Passive Accept.',
      ],
      practiceItemIds: [...byTopic('2.1').slice(0, 2), ...byTopic('2.2').slice(0, 2), ...byTopic('2.3').slice(0, 2)],
    },
    {
      id: 'projp-pb-03',
      unitId: PROJECTPLUS_UNITS[1].id,
      title: 'Mastering n(n-1)/2 Communication Math, RACI Single-Accountable Rules & Tuckman Regression',
      misconception: 'Forgetting to include the PM in n, reporting total channels instead of added channels, putting two A entries in RACI, or treating Tuckman stages as strictly one-way.',
      remediationSteps: [
        'Verify whether the PM is included in n before applying n(n-1)/2, and subtract old channels from new channels whenever the prompt asks for *additional* channels.',
        'Audit every RACI row for strictly ONE Accountable (A) owner and at least one Responsible (R) executor; map High-Power/Low-Interest stakeholders to Keep Satisfied.',
        'Expect team turnover or major reorganizations to temporarily regress a Performing squad back toward Forming or Storming until norms stabilize.',
      ],
      practiceItemIds: [...byTopic('2.4').slice(0, 3), ...byTopic('2.5').slice(0, 3)],
    },
    {
      id: 'projp-pb-04',
      unitId: PROJECTPLUS_UNITS[2].id,
      title: 'Fixing CPM Float, PERT Weighting, Leveling vs. Smoothing & Crashing vs. Fast-Tracking',
      misconception: 'Compressing non-critical tasks, using simple /3 averages instead of PERT /6, swapping Leveling with Smoothing, or confusing Crashing cost with Fast-Tracking rework risk.',
      remediationSteps: [
        'Always locate the Critical Path (longest path, TF = LS - ES = 0) before applying compression—shortening a non-critical task with float never moves the finish date.',
        'Use beta-weighted PERT E = (O + 4M + P) / 6 and SD = (P - O) / 6; remember Lead overlaps (-) while Lag inserts mandatory wait time (+).',
        'Lock exact trade-offs: Crashing = adds cost/staff; Fast-Tracking = parallel overlap adds rework risk; Leveling = may extend end date; Smoothing = stays strictly inside float.',
      ],
      practiceItemIds: [...byTopic('3.2').slice(0, 3), ...byTopic('3.3').slice(0, 3)],
    },
    {
      id: 'projp-pb-05',
      unitId: PROJECTPLUS_UNITS[2].id,
      title: 'Stopping Earned Value Formula Inversions, Reserve Authority Mix-Ups & Procurement Confusion',
      misconception: 'Inverting CPI as AC/EV, placing Management Reserve inside PM-controlled BAC, or confusing RFP/RFQ and FFP/Cost-Plus risk allocation.',
      remediationSteps: [
        'Enforce the EV-FIRST rule: CV = EV - AC, SV = EV - PV, CPI = EV / AC, SPI = EV / PV (any variance < 0 or index < 1.0 is unfavorable!), EAC = BAC / CPI, ETC = EAC - AC.',
        'Keep Contingency Reserve inside Cost Baseline (PM authority for known-unknowns) and Management Reserve outside Cost Baseline (Sponsor/CCB authority for unknown-unknowns).',
        'Map procurement cleanly: RFI (info), RFP (solution+price), RFQ (commodity price); FFP puts maximum cost risk on Seller while Cost-Plus puts it on Buyer.',
      ],
      practiceItemIds: [...byTopic('3.4').slice(0, 3), ...byTopic('3.5').slice(0, 3)],
    },
    {
      id: 'projp-pb-06',
      unitId: PROJECTPLUS_UNITS[3].id,
      title: 'Enforcing Change Control Impact Analysis, QA vs. QC Boundaries & Operational Handover Gates',
      misconception: 'Sending unanalyzed Change Requests straight to CCB, equating software testing with Quality Assurance, or ending project governance on Go-Live day.',
      remediationSteps: [
        'Follow the exact change workflow: Log CR -> Perform Integrated Impact Assessment -> Present to CCB/CAB -> Update Baselines -> Execute & Verify (back-document e-CAB emergencies!).',
        'Separate QA (proactive process audits preventing defects) from QC (reactive Smoke, Regression, Load, and UAT product testing); flag 7 consecutive control-chart points on one side of the mean.',
        'Require Operational Readiness Reviews, Runbooks, tested Rollback Plans, time-boxed Hypercare exit criteria, and Post-Implementation Benefit Audits.',
      ],
      practiceItemIds: [...byTopic('4.1').slice(0, 2), ...byTopic('4.2').slice(0, 2), ...byTopic('4.4').slice(0, 2)],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'projp-ws-01-methodology-business-case',
      title: 'Workshop 1: Hybrid Methodology Tailoring, Org Structure Authority & Business Case Financial Selection',
      chapterId: 'projp-ch-01',
      unitId: PROJECTPLUS_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A regional hospital network plans a 12-month modernization combining two workstreams: (1) replacing 90 wired clinic switches on locked weekend maintenance windows under a fixed vendor hardware contract; and (2) building an evolving clinician telehealth portal whose workflows change every two weeks based on doctor feedback. Finance evaluates two competing portal options: Option A costs $180,000 upfront, saves $15,000/month, and yields +$85,000 NPV; Option B costs $160,000 upfront and yields +$42,000 NPV, though $95,000 was already spent last year prototyping Option B’s legacy mockups. Draft a charter initiation brief.',
      stimulus: '90 wired switches (locked specs) + evolving clinician portal | Option A: $180k, $15k/mo savings, +$85k NPV | Option B: +$42k NPV ($95k prior sunk spend).',
      taskParts: [
        'Select and justify the optimal overall delivery methodology (Waterfall, Agile/Scrum, or Hybrid) across both workstreams, and specify which organizational structure gives the PM primary budget authority while sharing clinic IT specialists.',
        'Compute Option A’s simple payback period, recommend Option A vs. Option B using NPV discipline, and explain explicitly how to treat Option B’s $95,000 prior expenditure.',
        'Identify the core authority artifact needed to launch execution and define what happens at Gate 1 if pilot latency fails SLA criteria.',
      ],
      planningFrame: [
        { step: '1. Methodology & Org', guidance: 'Select Hybrid: Waterfall phase gates for locked 90-switch hardware procurement/cutover + Agile/Scrum 2-week sprints for evolving clinician portal. Use a Strong Matrix so a full-time PM holds budget/schedule authority while borrowing functional clinic engineers.' },
        { step: '2. Financial Math', guidance: 'Option A Payback = $180,000 / $15,000 = 12 months. Choose Option A (+$85,000 NPV > +$42,000 NPV). Treat Option B’s $95,000 prior prototype spend strictly as an unrecoverable Sunk Cost—exclude it from the forward investment decision!' },
        { step: '3. Charter & Gate', guidance: 'Require a Sponsor-signed Project Charter authorizing PM budget/resource power and measurable success criteria. At Phase Gate 1, steering leadership issues a Hold/Rework or Kill/No-Go decision—and even if Killed, execute formal Closure archiving and lessons learned.' },
      ],
      sampleOutline: [
        'Hybrid Delivery & Strong Matrix Authority: Adopt a Hybrid methodology governing the 90 fixed-spec clinic switches via predictive Waterfall milestones and vendor phase gates, while building the evolving clinician telehealth portal in iterative two-week Scrum sprints led by a Product Owner and Scrum Master. Operate under a Strong Matrix structure so a dedicated full-time Project Manager controls project budget and schedules while borrowing specialized clinic network engineers from functional departments.',
        'Business Case Financial Selection: Option A achieves a simple payback period of exactly 12 months (`$180,000 / $15,000/mo`) and generates the highest positive Net Present Value (`+$85,000` vs. `+$42,000`), making Option A the clear financial winner. Exclude the `$95,000` previously spent on Option B mockups entirely as a Sunk Cost so past unrecoverable spend does not bias capital allocation.',
        'Charter Authorization & Phase-Gate Governance: Secure a Sponsor-signed Project Charter establishing measurable success criteria, TCO boundaries, and formal PM authority before procurement begins. Enforce a Gate 1 review after clinic pilot testing: if latency fails SLA targets, issue a Rework or Kill/No-Go decision—and complete formal Closure documentation, contract settlement, and lessons learned even if terminated early.',
      ],
      commonPitfalls: [
        'Forcing pure Waterfall onto the evolving telehealth portal or pure Scrum onto locked fixed-price hardware cabling.',
        'Selecting Option B to "avoid wasting" the $95,000 sunk cost instead of picking Option A’s higher positive NPV.',
      ],
      successCriteria: [
        'Hybrid methodology (Waterfall hardware + Scrum portal) and Strong Matrix authority are clearly justified.',
        '12-month payback period, highest positive NPV (Option A), and Sunk Cost exclusion are exact.',
        'Sponsor-signed Project Charter and Gate 1 Go/Kill + formal Closure rule are specified.',
      ],
    },
    {
      id: 'projp-ws-02-risk-comms-raci-rca',
      title: 'Workshop 2: Quantitative EMV Risk Sizing, Communication Channel Scaling, RACI & Pareto RCA',
      chapterId: 'projp-ch-02',
      unitId: PROJECTPLUS_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'An enterprise CRM migration currently has 8 stakeholders including the PM (`n = 8`) and must onboard 2 external privacy auditors (`n = 10`). During planning, the team flags two quantified risks: a 25% probability of a $80,000 data-connector delay and a 30% probability of a $100,000 early-adoption vendor rebate. Meanwhile, a developer added an unrequested chat widget without approval, the RACI chart lists two `A` owners for "Data Cutover," and 82 of 100 staging defects come from just two ETL mapping scripts. Draft a risk, communication, and quality triage plan.',
      stimulus: 'Team n=8 -> n=10 | Risk 1: 25% x -$80k; Risk 2: 30% x +$100k | Unrequested dev widget | Two `A`s in RACI | 82/100 defects in 2 ETL scripts.',
      taskParts: [
        'Compute the exact net EMV across both risks, size the threat contingency reserve, and prescribe one threat response and one opportunity response.',
        'Calculate the exact number of newly added communication channels when scaling from 8 to 10 stakeholders and specify how to tailor governance for High-Power/Low-Interest auditors.',
        'Diagnose the unrequested widget, repair the RACI defect, and select the exact RCA chart to prioritize the 100 staging defects.',
      ],
      planningFrame: [
        { step: '1. EMV & Responses', guidance: 'Threat EMV = 0.25 x (-$80,000) = -$20,000 (size $20k contingency reserve; Mitigate via early API sandbox tests or Transfer via SLA penalty). Opportunity EMV = 0.30 x (+$100,000) = +$30,000 (Exploit or Enhance via dedicated onboarding sprint). Net EMV = +$10,000!' },
        { step: '2. Channels & Grid', guidance: 'At n=8: 8(7)/2 = 28 channels. At n=10: 10(9)/2 = 45 channels. Newly added = 45 - 28 = 17 channels! Map High-Power/Low-Interest privacy auditors to Keep Satisfied via concise compliance gate packs (Pull repo + scheduled checkpoint).' },
        { step: '3. Scope, RACI & RCA', guidance: 'Unrequested developer widget = Gold Plating (remove or route through formal CR/CCB). Collapse RACI "Data Cutover" to strictly ONE Accountable (A) owner. Plot the 100 staging defects on a Pareto Chart (80/20 rule) + 5 Whys on the top 2 ETL scripts.' },
      ],
      sampleOutline: [
        'EMV Risk Quantification & Response Playbook: The connector threat carries EMV = `0.25 × (-$80,000) = -$20,000`, warranting $20,000 in PM-controlled Contingency Reserve paired with Mitigation (early connector load prototypes). The early-adoption opportunity carries EMV = `0.30 × (+$100,000) = +$30,000`, yielding a net portfolio EMV of `+$10,000`—pursue via Exploit or Enhance by dedicating QA readiness resources early.',
        'Communication Channel Growth & Stakeholder Tailoring: Expanding from `n = 8` (`28` channels) to `n = 10` (`45` channels) adds exactly `17` new communication pathways (`45 - 28 = 17`). Place the High-Power/Low-Interest privacy auditors in the Keep Satisfied quadrant, using Pull documentation portals and structured milestone compliance briefings rather than noisy daily standups.',
        'Gold Plating, RACI Repair & Pareto RCA: Classify the unrequested developer chat widget as Gold Plating and strip it unless approved via formal Change Control. Fix the RACI matrix immediately so "Data Cutover" has strictly ONE Accountable (`A`) sign-off owner (moving the second leader to Consulted or Responsible). Visualize the 100 staging defects on a Pareto Chart to prove the top two ETL mapping scripts drive 82% of failures, then run 5 Whys to fix their underlying schema validation root cause.',
      ],
      commonPitfalls: [
        'Reporting 45 total channels instead of the 17 *newly added* channels, or omitting the PM from `n`.',
        'Calling the developer-added chat widget Scope Creep instead of Gold Plating, or leaving two `A` entries in RACI.',
      ],
      successCriteria: [
        'Threat EMV (-$20k), Opportunity EMV (+$30k), and Net EMV (+$10k) are exact with tailored responses.',
        '17 newly added channels (45 - 28) and Keep Satisfied auditor strategy are verified.',
        'Gold Plating, single-A RACI correction, and Pareto Chart (82% vital few) + 5 Whys are accurate.',
      ],
    },
    {
      id: 'projp-ws-03-cpm-evm-procurement',
      title: 'Workshop 3: CPM Critical Path & PERT Math, Earned Value Recovery & Procurement Structuring',
      chapterId: 'projp-ch-03',
      unitId: PROJECTPLUS_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'Midway through a `$400,000` (`BAC`) identity modernization, a PM audits schedule, budget, and vendor health: (1) A network has Start(2d) -> parallel API(8d), UI(5d), DB(6d) -> Int(4d) -> UAT(3d), and a risky SSO module has PERT estimates `O = 4d, M = 7d, P = 16d`; (2) Current Earned Value reports `PV = $100,000`, `EV = $80,000`, and `AC = $100,000`, plus a separate `$60,000` Management Reserve; and (3) Leadership wants to purchase 200 identical hardware security keys AND hire an external firm for undefined R&D biometric prototyping. Draft a recovery and procurement memo.',
      stimulus: 'Network: Start(2)->[API(8),UI(5),DB(6)]->Int(4)->UAT(3) | PERT 4/7/16 | BAC $400k, PV $100k, EV $80k, AC $100k + $60k Mgmt Res | 200 keys + R&D biometrics.',
      taskParts: [
        'Determine the Critical Path, total duration, Total Float of UI and DB, and compute the SSO module’s PERT expected duration and standard deviation.',
        'Calculate `CV`, `SV`, `CPI`, `SPI`, `EAC`, `ETC`, and `VAC`, state total project budget including Management Reserve, and clarify reserve approval authority.',
        'Select the exact solicitation document (RFI/RFP/RFQ) and contract type (FFP/T&M/Cost-Plus) for both procurements, plus a Critical Path schedule compression strategy.',
      ],
      planningFrame: [
        { step: '1. CPM & PERT Math', guidance: 'Critical Path = Start(2) -> API(8) -> Int(4) -> UAT(3) = 17 days (TF=0). UI Total Float = 8 - 5 = 3 days; DB Total Float = 8 - 6 = 2 days. PERT E = (4 + 28 + 16)/6 = 8.0 days; SD = (16 - 4)/6 = 2.0 days!' },
        { step: '2. EVM & Reserves', guidance: 'CV = $80k - $100k = -$20k (over budget); SV = $80k - $100k = -$20k (behind). CPI = 0.80, SPI = 0.80. EAC = $400k / 0.80 = $500k; ETC = $500k - $100k = $400k; VAC = $400k - $500k = -$100k! Total Budget = $400k + $60k = $460k (Mgmt Reserve requires Sponsor/CCB approval).' },
        { step: '3. Procurement & Compress', guidance: '200 commodity hardware keys -> RFQ + Firm Fixed Price (FFP, seller risk). Undefined R&D biometrics -> RFP + Cost-Plus (or capped T&M NTE). Compress ONLY Critical Path (API/Int/UAT) via lowest-cost Crashing or risk-managed Fast-Tracking (never compress UI/DB!).' },
      ],
      sampleOutline: [
        'CPM Network & PERT Analysis: The Critical Path runs `Start (2) -> API (8) -> Int (4) -> UAT (3)` for a minimum duration of `17 days` (`TF = 0`). Non-critical `UI` holds `3 days` of Total Float (`8 - 5`) and `DB` holds `2 days` (`8 - 6`). The SSO module’s beta-weighted PERT expected duration is `(4 + 4×7 + 16) / 6 = 8.0 days` with standard deviation `(16 - 4) / 6 = 2.0 days` (68% range: 6–10 days).',
        'Earned Value Forecast & Reserve Governance: With `EV = $80,000`, `PV = $100,000`, and `AC = $100,000`, the project is both over budget (`CV = -$20,000`, `CPI = 0.80`) and behind schedule (`SV = -$20,000`, `SPI = 0.80`). Projected `EAC = $400,000 / 0.80 = $500,000`, `ETC = $400,000` still needed, and `VAC = -$100,000` overrun. Total Project Budget equals `$460,000` (`$400k` Cost Baseline + `$60k` Management Reserve), and tapping Management Reserve strictly requires formal Sponsor/CCB authorization.',
        'Procurement Strategy & Compression: Issue an `RFQ` with a `Firm Fixed Price (FFP)` contract for the 200 commodity hardware keys (shifting pricing risk to the seller), and an `RFP` paired with a `Cost-Plus` (or NTE-capped `T&M`) contract for the uncertain R&D biometric prototype. To recover schedule, apply Crashing (lowest $/day first) or Fast-Tracking strictly to Critical Path activities (`API`, `Int`, `UAT`)—never wasting spend on `UI` or `DB`.',
      ],
      commonPitfalls: [
        'Inverting `CPI` or `SPI`, or letting the PM spend the `$60,000` Management Reserve without Sponsor approval.',
        'Crashing non-critical `UI` or `DB` tasks, or assigning `FFP` to undefined R&D biometric discovery.',
      ],
      successCriteria: [
        '17-day Critical Path, UI (3d) & DB (2d) float, and PERT E=8.0d / SD=2.0d are exact.',
        'CPI=0.80, SPI=0.80, EAC=$500k, ETC=$400k, VAC=-$100k, and $460k Total Budget with Sponsor reserve control are verified.',
        'RFQ+FFP (keys), RFP+Cost-Plus/NTE T&M (R&D), and Critical-Path-only compression are accurate.',
      ],
    },
    {
      id: 'projp-ws-04-change-compliance-handover',
      title: 'Workshop 4: IT Change Control Governance, HIPAA/GDPR Safeguards, Cutover & Hypercare Handover',
      chapterId: 'projp-ch-04',
      unitId: PROJECTPLUS_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'Two weeks before launching a patient billing cloud portal across 6 clinics, an IT PM confronts four governance risks: (1) A developer copied live unmasked patient PHI into the shared QA environment to debug a claim script; (2) A clinic VP verbally asked for an unapproved SMS reminder feature before go-live, while a zero-day TLS vulnerability requires an urgent tonight firewall patch; (3) QA control charts show 7 consecutive batch-export times above the mean (still below UCL); and (4) Operations has no support runbooks and wants zero billing discrepancies during cutover. Draft an IT governance and handover plan.',
      stimulus: 'Live PHI in QA | Verbal SMS add + Zero-day TLS emergency patch | 7 points above Control Chart mean | No runbooks + zero billing error requirement.',
      taskParts: [
        'Remediate the QA PHI exposure under HIPAA/privacy governance and enforce Separation of Duties and environment security controls.',
        'Route BOTH the verbal SMS feature request and the urgent zero-day TLS patch through the exact IT Change Control workflows (CCB vs. e-CAB).',
        'Interpret the Control Chart Rule of 7, select the safest cutover strategy for zero billing discrepancies, and define ORR, Runbooks, Hypercare, and Post-Implementation Audit exit gates.',
      ],
      planningFrame: [
        { step: '1. Privacy & Security', guidance: 'Purge live PHI from QA immediately, log a HIPAA security incident/audit, replace QA data with masked/synthetic test sets, verify vendor BAA, and enforce Least Privilege + Separation of Duties so developers cannot pull Prod PHI directly.' },
        { step: '2. CCB vs. e-CAB', guidance: 'Verbal SMS feature -> DO NOT code! Log formal Change Request -> Impact Assessment (scope/cost/schedule/HIPAA consent) -> CCB vote -> Update Baselines if approved. Zero-day TLS patch -> Trigger Emergency Change via e-CAB tonight + tested rollback + mandatory post-implementation documentation tomorrow!' },
        { step: '3. QC, Cutover & Handover', guidance: '7 consecutive points above mean = Rule of Seven assignable non-random drift (investigate root cause + run Regression/UAT!). Choose Parallel cutover (or Phased clinic pilot with parallel billing cross-check) for zero discrepancy. Block launch until ORR passes with Runbooks + Tier-1/2 training -> 30-day time-boxed Hypercare -> Operational Sign-Off -> 90-day PIR Benefit Audit.' },
      ],
      sampleOutline: [
        'HIPAA/PHI Containment & Access Controls: Immediately purge raw production PHI from QA, open a formal privacy incident review, and mandate anonymized or synthetic datasets across Dev and QA environments. Enforce Least Privilege, RBAC, Separation of Duties (splitting coding, approval, and production data access), and verified HIPAA Business Associate Agreements.',
        'Dual-Track Change Control (CCB vs. e-CAB): Reject verbal scope changes—log the clinic VP’s SMS reminder request as a formal Change Request, execute a full Impact Assessment (including HIPAA messaging consent, schedule, and cost), and route to the CCB before any coding or baseline updates occur. Handle the zero-day TLS flaw through an Emergency Change authorized by the Emergency CAB (`e-CAB`) with a pre-tested rollback snapshot and mandatory retrospective documentation and CMDB update.',
        'Quality Drift, Cutover & Operational Handover: Flag the 7 consecutive batch-export points above the mean under the Control Chart Rule of Seven as non-random process drift requiring root-cause tuning and Regression + business-user UAT sign-off. Select Parallel billing operation (paired with a Phased clinic rollout) to guarantee zero invoice discrepancies, hold Go-Live until an Operational Readiness Review confirms Tier-1/2 training and Support Runbooks, execute a 30-day time-boxed Hypercare window with explicit exit criteria, and schedule a 90-day Post-Implementation Review to audit realized business benefits.',
      ],
      commonPitfalls: [
        'Ignoring the 7 points above the mean because none crossed the Upper Control Limit.',
        'Treating the Emergency TLS patch as exempt from e-CAB approval or post-implementation documentation.',
      ],
      successCriteria: [
        'PHI purge, synthetic QA data, BAA, and Separation of Duties controls are thorough.',
        'Formal CR -> Impact Assessment -> CCB (SMS) vs. e-CAB + retro documentation (TLS) are cleanly differentiated.',
        'Rule of Seven, Parallel cutover safety, ORR/Runbooks, time-boxed Hypercare, and PIR Benefit Audit are complete.',
      ],
    },
  ];

  const flashcards = [
    { id: 'projp-fc-01', unitId: PROJECTPLUS_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast a Project, ongoing Operations, a Program, and a Portfolio in IT governance.', back: 'A project is temporary and unique; operations are repetitive ongoing sustainment; a program coordinates interrelated projects for shared benefits; a portfolio aligns related and unrelated investments to enterprise strategy.' },
    { id: 'projp-fc-02', unitId: PROJECTPLUS_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'What occurs at a Phase Gate (Stage Gate), and what must happen if a project receives a Kill decision?', back: 'Leadership evaluates exit criteria and issues a Go, Hold, Rework, or Kill/No-Go funding decision; even a cancelled project must pass through formal Closure to settle contracts, archive records, and document lessons learned.' },
    { id: 'projp-fc-03', unitId: PROJECTPLUS_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'When should a team choose Waterfall, Scrum, Kanban, or Hybrid delivery?', back: 'Waterfall fits locked fixed-scope hardware/compliance; Scrum fits evolving software in 1–4 week Sprints; Kanban fits continuous support tickets via WIP limits; Hybrid blends predictive gates with Agile sprints.' },
    { id: 'projp-fc-04', unitId: PROJECTPLUS_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare PM authority across Functional, Matrix, and Projectized structures, plus the 3 PMO types.', back: 'PM authority rises from Functional -> Weak Matrix -> Balanced Matrix -> Strong Matrix -> Projectized; PMO control rises from Supportive (templates) -> Controlling (compliance frameworks) -> Directive (directly managing projects).' },
    { id: 'projp-fc-05', unitId: PROJECTPLUS_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the ROI, Simple Payback, NPV, TCO, and Sunk Cost rules for IT business cases.', back: 'ROI = (Net Benefit / Cost) x 100%; Payback = Cost / Periodic Savings; choose the highest positive NPV; TCO captures full build-run-retire lifecycle cost; always exclude unrecoverable prior Sunk Costs.' },
    { id: 'projp-fc-06', unitId: PROJECTPLUS_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How do Scope Creep and Gold Plating differ, and how do both threaten the Iron Triangle?', back: 'Scope Creep is unapproved feature growth pushed by stakeholders without change control, whereas Gold Plating is unrequested extra features added unilaterally by the team—both inflate cost, delay schedules, and raise defect risk.' },
    { id: 'projp-fc-07', unitId: PROJECTPLUS_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'List the negative Threat responses and their mirror positive Opportunity responses, plus EMV.', back: 'Threats: Avoid, Transfer, Mitigate, Escalate, Accept; Opportunities: Exploit, Share, Enhance, Escalate, Accept. Quantify exposure via EMV = Probability x Impact (negative for threats, positive for opportunities).' },
    { id: 'projp-fc-08', unitId: PROJECTPLUS_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast Ishikawa (Fishbone), 5 Whys, and Pareto Charts for IT Root Cause Analysis.', back: 'Ishikawa diagrams categorize contributing factors across branches; 5 Whys drills sequentially from symptom to systemic root cause; Pareto Charts rank frequencies to isolate the vital few (~20%) causes driving ~80% of defects.' },
    { id: 'projp-fc-09', unitId: PROJECTPLUS_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the Communication Channels formula and contrast Interactive, Push, and Pull delivery.', back: 'Channels = n(n - 1) / 2 (always include the PM in n!). Interactive is live synchronous two-way dialogue; Push broadcasts updates asynchronously (email/alerts); Pull provides self-service portals/wikis on demand.' },
    { id: 'projp-fc-10', unitId: PROJECTPLUS_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'What is the strict RACI Accountable rule, the preferred conflict mode, and Tuckman’s 5 stages?', back: 'Every RACI row must have strictly ONE Accountable (A) sign-off owner; Collaborating/Problem-Solving yields durable win-win consensus; Tuckman stages progress Forming -> Storming -> Norming -> Performing -> Adjourning (turnover can regress stages).' },
    { id: 'projp-fc-11', unitId: PROJECTPLUS_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain the WBS 100% Rule, WBS Dictionary, and Requirements Traceability Matrix (RTM).', back: 'The WBS decomposes 100% of authorized deliverables (nouns, zero extras) into Work Packages; the WBS Dictionary specifies each box’s acceptance criteria and owner; the RTM links business needs to WBS items and UAT tests.' },
    { id: 'projp-fc-12', unitId: PROJECTPLUS_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the PERT expected duration/SD formulas and distinguish Total Float from Free Float.', back: 'PERT E = (O + 4M + P) / 6 and SD = (P - O) / 6. Total Float (LS - ES) is slip allowed without delaying project finish (0 on Critical Path); Free Float is slip allowed without delaying any immediate successor.' },
    { id: 'projp-fc-13', unitId: PROJECTPLUS_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare Resource Leveling vs. Smoothing and Crashing vs. Fast-Tracking on a schedule.', back: 'Leveling honors hard limits even if the Critical Path extends, whereas Smoothing stays strictly inside float. Crashing adds cost/staff to critical tasks, whereas Fast-Tracking overlaps sequential critical tasks at higher rework risk.' },
    { id: 'projp-fc-14', unitId: PROJECTPLUS_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'List the core EVM formulas (CV, SV, CPI, SPI, EAC, ETC, VAC) and reserve approval boundaries.', back: 'EV always comes first: CV=EV-AC, SV=EV-PV, CPI=EV/AC, SPI=EV/PV (<1.0 bad), EAC=BAC/CPI, ETC=EAC-AC, VAC=BAC-EAC. Contingency Reserve sits inside Cost Baseline (PM); Management Reserve sits outside (Sponsor/CCB).' },
    { id: 'projp-fc-15', unitId: PROJECTPLUS_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast RFI/RFP/RFQ and rank FFP, T&M, and Cost-Plus contracts by buyer vs. seller risk.', back: 'RFI gathers market info, RFP solicits technical solutions + price, RFQ compares commodity quotes. FFP places maximum cost risk on the Seller, T&M shares risk (use an NTE cap), and Cost-Plus places maximum cost risk on the Buyer.' },
    { id: 'projp-fc-16', unitId: PROJECTPLUS_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Distinguish Sandbox, Dev, QA, Staging/UAT, and Prod environments plus the 4 cutover strategies.', back: 'Sandbox experiments -> Dev codes -> QA runs automated tests -> Staging mirrors Prod for UAT -> Prod serves live users. Cutovers trade risk vs. cost: Direct (fastest/riskiest), Pilot (1 cohort), Phased (staged), Parallel (2x cost/safest).' },
    { id: 'projp-fc-17', unitId: PROJECTPLUS_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Sequence the IT Change Control workflow and distinguish Standard, Normal, and Emergency changes.', back: 'Log CR -> Perform Integrated Impact Assessment -> CCB/CAB Vote -> Update Baselines -> Execute & Verify. Standard = pre-approved low risk; Normal = full CAB; Emergency = rapid e-CAB authorization + mandatory retro documentation.' },
    { id: 'projp-fc-18', unitId: PROJECTPLUS_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Map HIPAA/PHI, PCI-DSS, GDPR, Separation of Duties, and ESG requirements in IT projects.', back: 'HIPAA protects PHI (requires vendor BAAs), PCI-DSS governs card data, GDPR enforces EU privacy/72h reporting/erasure, Separation of Duties splits code/approve/deploy rights, and ESG enforces certified e-waste disposal and energy efficiency.' },
    { id: 'projp-fc-19', unitId: PROJECTPLUS_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast Quality Assurance (QA) vs. Quality Control (QC), Smoke vs. Regression tests, and Rule of 7.', back: 'QA proactively audits processes to prevent bugs; QC reactively tests deliverables to detect bugs. Smoke runs fast post-build sanity checks; Regression confirms fixes did not break old features; Rule of 7 flags non-random control-chart drift.' },
    { id: 'projp-fc-20', unitId: PROJECTPLUS_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Sequence Operational Readiness Review (ORR), Runbooks, Hypercare, and Post-Implementation Audit.', back: 'Verify monitoring, backups, Tier-1/2 training, and Support Runbooks at ORR pre-cutover -> launch into a time-boxed Hypercare stabilization window -> execute operational handover sign-off -> audit realized business ROI at PIR.' },
  ];

  const memoryAids = [
    {
      id: 'projp-aid-01',
      unitId: PROJECTPLUS_UNITS[0].id,
      title: 'D1 Memory Anchor: "Init-Plan-Exec-Close Gates · W/S/K/H · Func<Matrix<Proj · Highest +NPV"',
      content: 'Project = temporary + unique; Program = related; Portfolio = strategic mix. Gate outcomes = Go/Hold/Kill (still Close!). Waterfall (fixed), Scrum (sprints), Kanban (WIP), Hybrid (mix). PMO: Supportive/Controlling/Directive. ROI = Net/Cost; Payback = Cost/Savings; Ignore Sunk Costs!',
    },
    {
      id: 'projp-aid-02',
      unitId: PROJECTPLUS_UNITS[1].id,
      title: 'D2 Memory Anchor: "Creep(Client)/Gold(Team) · ATMA/ESEA · n(n-1)/2 · 1-A RACI · FSNPA"',
      content: 'Threats: Avoid/Transfer/Mitigate/Accept; Opps: Exploit/Share/Enhance/Accept; EMV = P x I. RCA: Fishbone (categories), 5 Whys (depth), Pareto (80/20). Channels = n(n-1)/2 (include PM!). RACI = strictly ONE A per row. Tuckman: Forming-Storming-Norming-Performing-Adjourning.',
    },
    {
      id: 'projp-aid-03',
      unitId: PROJECTPLUS_UNITS[2].id,
      title: 'D3 Memory Anchor: "WBS 100% Nouns · PERT (O+4M+P)/6 · EV FIRST! · FFP(Seller) / Cost+(Buyer)"',
      content: 'CPM = longest path (TF=0). Compress CP only: Crash=Cost+, Fast-Track=Risk+. Smooth=in float; Level=end may slip. EVM: EV FIRST (CV=EV-AC, SV=EV-PV, CPI=EV/AC, SPI=EV/PV, EAC=BAC/CPI). Contingency=PM (in BAC), Mgmt Reserve=Sponsor (outside BAC). RFI/RFP/RFQ.',
    },
    {
      id: 'projp-aid-04',
      unitId: PROJECTPLUS_UNITS[3].id,
      title: 'D4 Memory Anchor: "CR->Impact->CCB->Base · QA=Process/QC=Test · Rule of 7 · ORR->Hypercare->PIR"',
      content: 'Dev->QA->Staging->Prod (no raw PII/PHI in Dev/QA!). Cutover: Parallel(safest), Phased, Pilot, Direct. Change: Log->Impact->CCB/CAB->Update Baselines (e-CAB retro-doc!). QA prevents; QC detects (Smoke/Regression/Load/UAT). ORR + Runbooks -> Time-Boxed Hypercare -> PIR Audit.',
    },
  ];

  const topicDiagnosticRoutes = PROJECTPLUS_TOPICS.map((t) => {
    const unit = PROJECTPLUS_UNITS.find((u) => u.id === t.unitId);
    return {
      topicId: t.id,
      topicLabel: t.label,
      unitId: t.unitId,
      chapterId: `projp-ch-0${unit.number}`,
      itemIds: byTopic(t.id),
      recommendedThreshold: 0.75,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const uIdx = Math.floor(idx / 2.5);
    const ch = chapters[Math.min(uIdx, chapters.length - 1)];
    const startSec = (idx % 2) * 2;
    const secSlice = ch.sections.slice(startSec, startSec + 3);
    const topicIds = PROJECTPLUS_TOPICS.filter((t) => t.unitId === ch.unitId).slice(startSec, startSec + 3).map((t) => t.id);
    const targetItems = items.filter((it) => topicIds.includes(it.topicId)).slice(0, 15);
    return {
      id: `projp-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${ch.title.replace(/^Chapter \d+: /, '')} — Block ${(idx % 2) + 1}`,
      unitId: ch.unitId,
      chapterId: ch.id,
      estimatedMinutes: 30,
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Complete ${secSlice.map((s) => s.heading).join(' & ')} and score >= 75% on 15 targeted Project+ items.`,
    };
  });

  const spacedReviewPlans = PROJECTPLUS_UNITS.map((u, idx) => ({
    id: `projp-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = PROJECTPLUS_UNITS.map((u, idx) => ({
    id: `projp-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `projp-diag-0${idx + 1}-${['lifecycle-methodologies-org', 'constraints-risk-comms', 'wbs-cpm-evm-procurement', 'it-env-change-qa-handover'][idx]}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 'projp-ladder-foundation',
      title: 'Ladder 1: Lifecycles, Constraints, WBS Basics & IT Environments (50 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 50).map((it) => it.id),
    },
    {
      id: 'projp-ladder-applied',
      title: 'Ladder 2: Business Cases, EMV/Comms Math, CPM/PERT & Change Control (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 'projp-ladder-mastery',
      title: 'Ladder 3: Earned Value Recovery, Complex Governance, Compliance & Handover Mastery (45 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard' || it.difficulty === 'medium').slice(0, 45).map((it) => it.id),
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    for (const u of PROJECTPLUS_UNITS) {
      const uItems = items.filter((it) => it.domainId === u.id);
      formItems.push(...uItems.slice(fIdx * 22, fIdx * 22 + 22));
    }
    return {
      id: `projp-form-${fIdx + 1}`,
      title: `CompTIA Project+ (PK0-005) Timed Practice Form ${fIdx + 1} (88 Items · 90 Min)`,
      timeLimitMinutes: 90,
      itemCount: formItems.length,
      itemIds: formItems.map((it) => it.id),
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

module.exports = { buildProjectPlusStudyLayers };
