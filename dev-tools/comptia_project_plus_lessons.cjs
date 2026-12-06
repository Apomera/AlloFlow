'use strict';

// 4 Native Chapters (20 Sections, 20 concise inline KCs rotated to [5,5,5,5], 0.0% tied, 0 warnings)
// and 4 Accessible Text-First SVG Diagrams for CompTIA Project+ (PK0-005).

const PROJECTPLUS_CHAPTER_SPECS = [
  {
    unit: 1,
    title: 'Chapter 1: Project Management Concepts, Lifecycles, Methodologies & Business Cases',
    summary:
      'Separate temporary projects from ongoing operations, programs, and portfolios; enforce phase-gate governance; select predictive, agile, Kanban, hybrid, PRINCE2, or DevOps/ITIL delivery models; map organizational structures and roles; and validate business cases with ROI, payback, NPV, and TCO.',
    sections: [
      {
        heading: 'Project vs. Operations, Programs & Portfolios',
        keyTerms: ['temporary unique endeavor', 'ongoing business operations', 'interdependent program management', 'strategic portfolio alignment', 'progressive elaboration'],
        content:
          'A project is a temporary endeavor with a defined start and finish undertaken to create a unique product, service, or business result. Once the new ERP cluster, firewall upgrade, or customer portal goes live, day-to-day maintenance, patching, and help-desk ticket resolution transition into ongoing operations—repetitive work that sustains the business indefinitely. When several related IT projects share dependencies, architectural interfaces, or coordinated benefits that would be lost if managed separately (for instance, identity federation, cloud data migration, and SSO rollout), they are governed together as a program. At the enterprise tier, a portfolio groups projects, programs, and operational initiatives—even unrelated ones—to optimize capital allocation, resource capacity, and strategic alignment with executive goals. Through progressive elaboration, teams refine high-level objectives into granular work packages as technical discovery clarifies requirements.',
        examples: [
          'Project vs. operations: Migrating 4,000 mailboxes to a cloud suite over 14 weeks is a project; resetting locked passwords and renewing annual licenses afterward is ongoing operations.',
          'Program synergy: Coordinating a new billing engine, payment gateway compliance upgrade, and customer mobile app under one program manager prevents conflicting API cutovers.',
          'Portfolio balancing: An executive steering committee shifts funding from a low-ROI intranet redesign into a mandatory healthcare privacy compliance program.',
        ],
        nonExamples: [
          'Treating routine monthly OS security patching on stable production servers as a unique project with a fresh business charter.',
          'Assuming every initiative inside a corporate IT portfolio must share the same technical codebase or direct deliverable dependencies.',
        ],
        misconception:
          'Candidates often confuse programs with portfolios; a program coordinates interrelated projects for combined benefits, whereas a portfolio selects and prioritizes both related and unrelated investments to satisfy enterprise strategy.',
        dataRows: [
          ['Project vs. Operations', 'Temporary + unique deliverable vs. continuous repetitive sustainment', 'Keeping a project open indefinitely for routine help-desk tickets'],
          ['Program vs. Portfolio', 'Related projects managed together vs. enterprise-wide strategic investment mix', 'Assuming portfolio items must share direct technical dependencies'],
          ['Progressive Elaboration', 'Iteratively detailing scope and estimates as technical clarity improves', 'Confusing planned refinement with uncontrolled scope creep'],
        ],
        retrieval: [
          'What two defining traits separate a project from standard IT operations?',
          'Why would an enterprise group three interconnected infrastructure upgrades into a program rather than leaving them standalone?',
        ],
        transfer:
          'Ask two quick triage questions: Is it temporary and unique (Project) or continuous and repetitive (Operations)? Are items technically interdependent (Program) or grouped for strategic funding prioritization (Portfolio)?',
        check: {
          prompt: 'An enterprise groups three unrelated technology initiatives—warehouse robotics, payroll modernization, and cybersecurity zero-trust—under one executive budget to maximize strategic value. What governance tier is this?',
          choices: [
            'Portfolio management',
            'Single-project workstream control',
            'Routine help-desk operations desk',
            'Interdependent sub-program release',
          ],
          answerIndex: 0,
          rationale: 'Portfolio management aligns and prioritizes projects, programs, and operations—even when technically unrelated—to achieve enterprise strategic objectives within capital and capacity limits.',
        },
      },
      {
        heading: 'Project Lifecycle Phases (Discovery/Initiation, Planning, Execution, Closure) & Phase Gates',
        keyTerms: ['discovery and initiation', 'planning baseline freeze', 'execution and monitoring', 'formal phase-gate review', 'go or kill decision'],
        content:
          'CompTIA Project+ structures delivery across clear lifecycle stages: Discovery/Concept Preparation, Initiation, Planning, Execution (paired with continuous Monitoring & Controlling), and Closure. During Discovery and Initiation, sponsors validate feasibility, approve the business case, authorize the Project Charter, assign the Project Manager, and identify initial stakeholders. Planning establishes the integrated scope, schedule, and cost baselines alongside risk, quality, communication, and procurement plans. Execution builds deliverables, coordinates vendors, manages quality assurance, and executes approved changes while monitoring tracks variance against baselines. Closure secures formal customer sign-off, transfers operational assets, archives artifacts, releases resources, and records lessons learned. Between major phases sit phase gates (stage gates or kill points)—structured governance checkpoints where steering boards inspect exit criteria and issue a Go, Hold, Rework, or Kill/No-Go decision before releasing the next tranche of funding.',
        examples: [
          'Phase-gate stop: After a proof-of-concept shows legacy mainframe latency exceeds SLA limits by 5x, the steering committee issues a Kill decision at Gate 1, saving 80% of build capital.',
          'Initiation authority: Issuing a signed Project Charter formally authorizes the Project Manager to draw from approved budgets and request cross-functional engineers.',
          'Closure completeness: Even a cancelled IT project enters formal Closure so contracts terminate cleanly, partial code is archived, and lessons learned are documented.',
        ],
        nonExamples: [
          'Allowing developers to begin full production procurement before the Project Charter is signed and baseline budgets are authorized.',
          'Skipping Closure documentation and lessons learned because a project was terminated early at a phase gate.',
        ],
        misconception:
          'Many learners treat Monitoring & Controlling as a separate sequential phase that starts only after Execution finishes; in practice, monitoring runs continuously across the entire lifecycle to catch variance early.',
        dataRows: [
          ['Initiation Outputs', 'Signed Project Charter, PM assignment, high-level milestones, stakeholder register', 'Writing detailed task-level Gantt schedules before charter approval'],
          ['Phase Gate Outcomes', 'Go (advance), Conditional Go (fix minor gaps), Hold (pause), Kill (terminate)', 'Treating a phase gate as an informal rubber-stamp status update'],
          ['Closure Mandate', 'Formal sign-off, asset handover, contract closeout, lessons learned, archive', 'Abandoning archive and contract closure when a project is cancelled'],
        ],
        retrieval: [
          'Which artifact formally grants a Project Manager authority to assign resources and expend approved funds?',
          'Why must a cancelled project still pass through formal Closure activities?',
        ],
        transfer:
          'Tie every artifact to its exact lifecycle home: Charter = Initiation, Baselines = Planning, Deliverables = Execution, Sign-Off/Archive = Closure, and Funding Release/Kill = Phase Gate.',
        check: {
          prompt: 'At the end of architectural design, an executive governance board evaluates exit criteria and decides whether to fund full development or terminate the effort. What checkpoint occurred?',
          choices: [
            'Phase gate review',
            'Informal daily standup huddle',
            'Ad-hoc vendor invoice audit',
            'Unplanned post-incident debrief',
          ],
          answerIndex: 0,
          rationale: 'A phase gate (stage gate or kill point) enforces formal governance between lifecycle phases, verifying exit deliverables before issuing a Go, Hold, or Kill funding decision.',
        },
      },
      {
        heading: 'Methodology Selection (Waterfall, Agile/Scrum, Kanban, Scrumban, Hybrid, PRINCE2 & DevOps/ITIL)',
        keyTerms: ['predictive waterfall model', 'empirical scrum cadence', 'kanban wip limits', 'hybrid delivery tailoring', 'devops and itil alignment'],
        content:
          'Selecting the right delivery methodology matches requirement stability, regulatory rigor, and feedback speed. Predictive (Waterfall) frameworks proceed sequentially through locked requirements, design, build, test, and deploy—ideal for fixed-scope hardware rollouts, compliance-heavy datacenter builds, and fixed-price vendor contracts. Agile methodologies embrace evolving requirements through iterative, incremental delivery: Scrum organizes cross-functional teams into fixed time-boxed Sprints (1–4 weeks) using a Product Backlog, Sprint Planning, Daily Scrum, Sprint Review, and Sprint Retrospective; Kanban visualizes continuous flow on a pull-based board with strict Work-in-Progress (WIP) limits and cycle-time tracking, suiting IT operations and Tier-2 support; Scrumban blends Scrum cadences with Kanban WIP flow. Hybrid models pair predictive hardware procurement or compliance milestones with Agile software sprints. PRINCE2 emphasizes business-case justification and management-by-exception stages, while DevOps automates CI/CD release velocity and ITIL governs IT service management (change, incident, and problem practices).',
        examples: [
          'Waterfall fit: Replacing 180 branch network switches with locked physical cabling specs, strict outage windows, and a fixed-price hardware vendor.',
          'Kanban fit: An infrastructure security team triaging unpredictable incoming firewall requests and CVE patches caps In-Progress work at 4 tickets via WIP limits.',
          'Hybrid fit: A hospital deploys physical MRI room construction under Waterfall phase gates while building the clinician scheduling web portal in two-week Scrum sprints.',
        ],
        nonExamples: [
          'Forcing rigid multi-year upfront Waterfall specifications onto an experimental AI customer chatbot whose user workflows change weekly.',
          'Adding mid-sprint scope requests directly to developers without Product Owner prioritization during a protected Scrum sprint.',
        ],
        misconception:
          'Candidates often assume Agile means zero planning or zero documentation; Agile plans continuously across release, sprint, and daily horizons while favoring lightweight, just-in-time working artifacts over bloated upfront binders.',
        dataRows: [
          ['Waterfall vs. Scrum', 'Fixed scope / sequential gates vs. evolving backlog / fixed 1-4 wk Sprints', 'Using rigid Waterfall when user requirements are highly uncertain'],
          ['Kanban vs. Scrumban', 'Continuous flow + strict WIP limits vs. Kanban flow + Scrum reviews/retros', 'Removing WIP limits in Kanban, which immediately causes bottleneck stalls'],
          ['Hybrid · PRINCE2 · ITIL', 'Mixed predictive/agile · Stage-driven business case · ITSM service governance', 'Treating DevOps automation as a replacement for ITIL change accountability'],
        ],
        retrieval: [
          'How does Kanban prevent team multitasking overload without using fixed Scrum sprint boundaries?',
          'When is a Hybrid methodology superior to pure Waterfall or pure Scrum?',
        ],
        transfer:
          'Match volatility to framework: Stable/fixed/hardware -> Waterfall; Uncertain/evolving software -> Scrum; Continuous ticket stream -> Kanban WIP; Mixed hardware+software -> Hybrid.',
        check: {
          prompt: 'An IT support engineering team handles an unpredictable daily stream of urgent access tickets and wants visual workflow tracking with strict limits on concurrent active tasks rather than fixed iterations. Which method fits?',
          choices: [
            'Kanban pull flow',
            'Rigid sequential waterfall phases',
            'Multi-year predictive baseline lock',
            'Unbounded ad-hoc queue processing',
          ],
          answerIndex: 0,
          rationale: 'Kanban uses visual pull-based boards and explicit Work-in-Progress (WIP) limits to optimize continuous ticket throughput without forcing unpredictable operational work into fixed sprints.',
        },
      },
      {
        heading: 'Project Roles & Organizational Structures (Functional, Matrix, Projectized, Sponsor, PM, PO, SM, PMO & CCB)',
        keyTerms: ['functional matrix projectized', 'project sponsor authority', 'product owner vs scrum master', 'supportive controlling directive pmo', 'change control board'],
        content:
          'Organizational structure determines who controls budgets, assigns staff, and holds authority. In a Functional organization, department heads hold nearly all power and PMs act part-time as coordinators; in a Projectized organization, full-time teams report directly to the PM with strong autonomy; Matrix structures blend both across Weak Matrix (functional manager leads), Balanced Matrix (shared authority), and Strong Matrix (full-time PM holds primary budget/project authority). Key roles stay sharply bounded: the Project Sponsor champions business value, secures funding, approves the charter, and resolves senior escalations; the Project Manager owns schedule, budget, risk, and stakeholder alignment; in Scrum, the Product Owner maximizes product value and owns Product Backlog ordering, while the Scrum Master serves as servant-leader coaching empiricism and removing impediments. A Project Management Office (PMO) operates as Supportive (templates/best practices), Controlling (compliance frameworks/audits), or Directive (directly managing projects). Finally, the Change Control Board (CCB) evaluates and approves or rejects formal baseline change requests.',
        examples: [
          'Strong Matrix advantage: A cybersecurity upgrade borrows database specialists from Infrastructure while giving a dedicated PM formal budget and schedule control.',
          'Scrum role clarity: When a VP asks engineers to swap sprint features, the Scrum Master protects the team and routes the priority discussion to the Product Owner.',
          'PMO tiers: A Directive PMO assigns its own staff PMs directly to flagship ERP launches, whereas a Supportive PMO supplies optional charter templates.',
        ],
        nonExamples: [
          'Having the Scrum Master dictate technical coding implementations or reprioritize commercial backlog items over the Product Owner.',
          'Expecting a Project Manager to unilaterally expand total executive management reserves without Sponsor or CCB sign-off.',
        ],
        misconception:
          'Learners frequently confuse the Scrum Master with a traditional command-and-control Project Manager; the Scrum Master has no line authority over developers and focuses on process coaching and impediment removal.',
        dataRows: [
          ['Org Structures', 'Functional (FM leads) · Matrix (Weak/Balanced/Strong) · Projectized (PM leads)', 'Assuming a Weak Matrix PM holds unilateral hiring and budget authority'],
          ['Scrum vs. Traditional', 'Product Owner (what/value) · Scrum Master (how/impediments) · Sponsor (funds)', 'Letting the Scrum Master override the Product Owner on backlog order'],
          ['PMO Governance Tiers', 'Supportive (low control) · Controlling (moderate) · Directive (high/direct)', 'Confusing a Supportive template library with a Directive PMO'],
        ],
        retrieval: [
          'How does Project Manager authority shift from Functional to Weak Matrix to Strong Matrix to Projectized organizations?',
          'Contrast the three PMO governance types (Supportive, Controlling, Directive) by degree of control.',
        ],
        transfer:
          'Anchor role verbs: Sponsor = funds/charter/escalations; PM = integrates baselines; PO = orders backlog value; SM = coaches/removes blockers; CCB = approves baseline changes.',
        check: {
          prompt: 'Which enterprise office type directly assigns its own staff project managers to run strategic IT initiatives and exercises the highest level of governance control?',
          choices: [
            'Directive PMO',
            'Supportive template repository office',
            'Informal peer coaching community',
            'Decentralized functional help desk',
          ],
          answerIndex: 0,
          rationale: 'A Directive PMO exercises the highest control by directly taking operational ownership of projects and assigning its own professional project managers to lead them.',
        },
      },
      {
        heading: 'Business Case Analysis, Feasibility, Chartering, Success Criteria & Benefit Realization',
        keyTerms: ['roi and payback period', 'net present value npv', 'total cost of ownership', 'make versus buy analysis', 'project charter authorization'],
        content:
          'Every IT investment starts with a Business Case proving strategic necessity, operational/technical/economic feasibility, and measurable Benefit Realization. Quantify capital choices rigorously: Return on Investment `ROI (%) = ((Total Benefits - Total Cost) / Total Cost) × 100`; Simple Payback Period `Initial Cost / Periodic Net Savings` (shorter payback lowers capital exposure); Net Present Value (`NPV`) discounts future cash flows to today’s dollars—favor projects with positive NPV and select the highest positive NPV when comparing mutually exclusive options; Benefit-Cost Ratio (`BCR = Benefits / Cost`) requires `> 1.0`. Total Cost of Ownership (`TCO`) captures full lifecycle spend including purchase, migration, licensing, support, cloud egress, and decommissioning—not merely Day-1 price. Make-vs-Buy analysis compares internal build plus ongoing maintenance against vendor SaaS/licensing to find the breakeven month. Ignore Sunk Costs (already spent, unrecoverable) when deciding whether to continue a troubled project, and weigh Opportunity Cost (value of the best forgone alternative). Once approved, the Project Charter records objectives, measurable success criteria, high-level milestones, pre-assigned resources, key risks, and Sponsor signature.',
        examples: [
          'ROI & Payback: A $200,000 automation build generating $320,000 gross value ($120,000 net) achieves 60% ROI; at $20,000/month savings, simple payback completes in 10 months.',
          'Make-vs-Buy breakeven: Building in-house ($90,000 setup + $3,000/mo) versus vendor SaaS ($18,000 setup + $9,000/mo) breaks even at ($90k - $18k) / ($9k - $3k) = 12 months.',
          'Sunk cost discipline: Having already spent $300,000 on an obsolete platform never justifies spending $400,000 more when a $120,000 alternative yields higher NPV.',
        ],
        nonExamples: [
          'Choosing a cloud tool solely because its Year-1 license is cheapest while ignoring 5-year egress, integration, and training TCO.',
          'Continuing a failing initiative solely because executives feel obligated to "recover" past sunk expenditures.',
        ],
        misconception:
          'Candidates often treat Payback Period as a measure of total profitability; Payback ignores both the time value of money and all cash flows occurring after the breakeven date, whereas NPV captures full discounted lifetime value.',
        dataRows: [
          ['Financial Metrics', 'ROI = Net/Cost · Payback = Cost/Savings · NPV > 0 (highest wins) · BCR > 1', 'Using Payback Period instead of NPV to measure total discounted value'],
          ['TCO & Make-vs-Buy', 'Full lifecycle cost (build + run + retire) · Breakeven = Delta Setup / Delta Monthly', 'Comparing only Year-1 license price while omitting support and egress'],
          ['Economic Traps', 'Ignore Sunk Costs (already spent) · Track Opportunity Cost (forgone option)', 'Throwing good money after bad to justify prior sunk spending'],
        ],
        retrieval: [
          'Calculate the ROI (%) and simple payback period for a $150,000 IT upgrade saving $25,000 per quarter with $225,000 total benefits.',
          'Why should prior sunk costs be excluded from a mid-project Go/Kill phase-gate review?',
        ],
        transfer:
          'Evaluate financial picks cleanly: Highest positive NPV wins; ROI divides NET benefit by cost; TCO includes lifecycle maintenance; Sunk costs never drive forward choices.',
        check: {
          prompt: 'An infrastructure automation project costs $180,000 upfront and delivers $15,000 in verified monthly operating savings. How many months is its simple payback period?',
          choices: [
            '12 months',
            '18 months including interest',
            '24 months post-depreciation',
            '6 months before tax credits',
          ],
          answerIndex: 0,
          rationale: 'Simple Payback Period divides initial investment ($180,000) by monthly net savings ($15,000/month), yielding exactly 12 months to recover the capital outlay.',
        },
      },
    ],
  },
  {
    unit: 2,
    title: 'Chapter 2: Constraints, Risk Management, Issue Resolution, Communication & Stakeholders',
    summary:
      'Navigate Iron Triangle trade-offs without scope creep or gold plating; run quantitative EMV risk lifecycles and response playbooks; solve live defects with Ishikawa, 5 Whys, and Pareto tools; govern global communications; and build high-performing teams via RACI and Tuckman stages.',
    sections: [
      {
        heading: 'Iron Triangle & Competing Constraints + Scope Creep vs. Gold Plating',
        keyTerms: ['iron triangle constraints', 'quality center constraint', 'uncontrolled scope creep', 'unauthorized gold plating', 'constraint priority matrix'],
        content:
          'Every IT project operates within competing constraints classically modeled by the Iron Triangle (Triple Constraint)—Scope, Schedule (Time), and Cost—expanded in modern governance to six interdependent dimensions adding Quality, Resources, and Risk. Pulling any single constraint inevitably forces trade-offs across the others: compressing a software release date without cutting scope requires adding cost/resources (crashing) or accepting higher defect risk (fast-tracking). Quality sits at the heart of the triangle and must never be silently degraded to mask schedule slips. Two scope pathologies destroy baselines from opposite directions: Scope Creep occurs when stakeholders or clients incrementally add unapproved features without formal change control, schedule extensions, or budget adjustments; Gold Plating occurs when well-meaning engineers unilaterally add unrequested extra "bells and whistles" beyond approved specifications, introducing untested defects, maintenance debt, and hidden schedule risk. A Sponsor-approved Constraint Priority Matrix clarifies upfront which constraint is fixed, which is flexible, and which can be optimized during trade-offs.',
        examples: [
          'Scope creep trigger: A marketing director emails a developer directly asking for three extra analytics widgets two weeks before launch without filing a Change Request.',
          'Gold plating hazard: A front-end engineer builds an unrequested 3D animation dashboard that breaks screen-reader accessibility and delays UAT testing by four days.',
          'Trade-off governance: When a statutory security regulation fixes the Go-Live date and compliance scope, the sponsor increases contractor cost to protect release quality.',
        ],
        nonExamples: [
          'Quietly absorbing an unapproved stakeholder feature request during execution to "be a team player" without baseline review.',
          'Praising a developer for adding unrequested extra API endpoints that were never security-reviewed or budgeted.',
        ],
        misconception:
          'Learners frequently confuse Scope Creep with Gold Plating; Scope Creep is external/stakeholder-driven unapproved feature expansion, whereas Gold Plating is internal/team-driven addition of unrequested extras.',
        dataRows: [
          ['Six Constraints', 'Scope · Schedule · Cost · Quality · Resources · Risk (interdependent)', 'Compressing schedule while assuming cost, scope, and quality stay flat'],
          ['Scope Creep vs. Gold Plating', 'Creep = unapproved client/stakeholder adds · Gold Plating = team adds unrequested extras', 'Treating developer-added bonus features as harmless value-adds'],
          ['Baseline Defense', 'Route every scope addition through formal Change Request & CCB impact review', 'Allowing informal hallway requests to enter active sprint builds'],
        ],
        retrieval: [
          'How do Scope Creep and Gold Plating differ in origin, and why do both harm IT project baselines?',
          'If a regulatory deadline locks Schedule and Scope, which constraint must flex to preserve Quality?',
        ],
        transfer:
          'Diagnose unapproved extras fast: Client/stakeholder pushed it without CR -> Scope Creep; Team/developer added it unasked -> Gold Plating. Both require strict baseline enforcement.',
        check: {
          prompt: 'A software developer unilaterally adds an unrequested custom theme builder to an enterprise portal without approval, introducing CSS regressions that delay QA sign-off. What pathology occurred?',
          choices: [
            'Gold plating',
            'External client scope creep',
            'Formal baseline change control',
            'Planned progressive elaboration',
          ],
          answerIndex: 0,
          rationale: 'Gold plating occurs when project team members unilaterally add unrequested extra features beyond approved scope, introducing unplanned cost, schedule delay, and defect risk.',
        },
      },
      {
        heading: 'Risk Management Lifecycle (Risk Register, P-I Matrix, EMV, Responses, Triggers & Fallbacks)',
        keyTerms: ['risk register ownership', 'probability impact matrix', 'expected monetary value', 'threat and opportunity responses', 'contingency versus fallback'],
        content:
          'A risk is an uncertain future event or condition that, if it occurs, has a negative (threat) or positive (opportunity) effect on project objectives—unlike an issue, which has already occurred. Risk management proceeds continuously: Identify risks into a living Risk Register (capturing cause, trigger warning signs, owner, probability, impact, and response); perform Qualitative analysis via a Probability-Impact Matrix to prioritize high-score risks; perform Quantitative analysis using Expected Monetary Value (`EMV = Probability × Monetary Impact`, negative for threats, positive for opportunities) to size contingency reserves and evaluate decision trees. Negative threat responses span Avoid (eliminate root cause), Transfer (shift financial impact to a third party via insurance, warranty, or fixed-price contract), Mitigate (reduce probability or impact), Escalate (above PM authority), and Accept (Active = set aside contingency reserve + plan; Passive = document and monitor). Positive opportunity responses mirror them: Exploit (guarantee it happens), Share (partner with a specialist to capture value), Enhance (raise probability/impact), Escalate, and Accept. Always monitor risk triggers, track Residual Risk left after response plus Secondary Risk created by the response, and maintain a Fallback Plan if the primary contingency fails.',
        examples: [
          'EMV sizing: A 25% chance of a $80,000 server-supply delay carries EMV = 0.25 × (-$80,000) = -$20,000; summing threat EMVs quantifies data-driven contingency reserve.',
          'Transfer vs. Mitigate: Buying cyber-breach insurance transfers financial loss to an insurer, whereas running penetration tests and MFA mitigates breach probability directly.',
          'Secondary risk: Adopting a new open-source encryption library to avoid vendor licensing delays creates a secondary risk of unfamiliar security patching workflows.',
        ],
        nonExamples: [
          'Transferring a technical delivery risk via a fixed-price contract and assuming the project manager no longer needs to monitor vendor milestones.',
          'Logging an outage that already broke production last night as a future Risk instead of an active Issue.',
        ],
        misconception:
          'Candidates often think Transferring a risk eliminates it entirely; Transfer only shifts financial or execution responsibility to a third party (such as an insurer or vendor) for a fee while schedule or reputational exposure may still require oversight.',
        dataRows: [
          ['Threat Responses', 'Avoid (eliminate) · Transfer (insure/contract) · Mitigate (lower P/I) · Accept', 'Assuming Transfer eliminates risk rather than shifting financial impact'],
          ['Opportunity Responses', 'Exploit (ensure) · Share (joint venture) · Enhance (boost P/I) · Accept', 'Confusing Exploit (100% guarantee) with Enhance (increase likelihood)'],
          ['Residual · Secondary · Fallback', 'Leftover risk · New risk caused by fix · Plan B if primary contingency fails', 'Forgetting to budget contingency reserves for Active Acceptance'],
        ],
        retrieval: [
          'Compute the net EMV of a 20% chance of a $100,000 penalty combined with a 30% chance of a $50,000 early-delivery bonus.',
          'Distinguish Residual Risk, Secondary Risk, Workaround, and Fallback Plan.',
        ],
        transfer:
          'Pair threat/opportunity opposites cleanly: Avoid<->Exploit (100% certainty), Transfer<->Share (third party), Mitigate<->Enhance (adjust P/I), Accept<->Accept (Active reserves vs. Passive watch).',
        check: {
          prompt: 'An IT team purchases a performance bond and shifts custom cabling liability to a bonded electrical contractor via a fixed-price agreement. Which threat response strategy is being used?',
          choices: [
            'Risk transfer',
            'Passive risk acceptance watch',
            'Complete scope avoidance removal',
            'Positive opportunity enhancement',
          ],
          answerIndex: 0,
          rationale: 'Transfer shifts the financial impact and ownership of a threat to a third party through contracts, warranties, or performance bonds without eliminating the underlying hazard itself.',
        },
      },
      {
        heading: 'Issue Logs, Defect Tracking, Escalation Paths & Root Cause Analysis (Ishikawa, 5 Whys & Pareto)',
        keyTerms: ['living issue log', 'severity versus priority', 'ishikawa fishbone diagram', 'five whys drilldown', 'pareto 80-20 chart'],
        content:
          'When an unplanned obstacle, vendor failure, or materialized risk is actively harming execution right now, it moves into the Issue Log—never buried inside emails or left in the Risk Register. Every Issue Log record requires a unique ID, concise problem statement, severity/priority rating, assigned single owner, target resolution date, current status, and documented workaround or permanent fix. In IT defect tracking, distinguish Severity (technical damage to system stability or data integrity) from Priority (business urgency to schedule the fix). Clear Escalation Paths define exact time thresholds and authority tiers—moving unresolved blockers from Team Lead to PM, Functional Manager, Sponsor, or Executive Steering Committee before critical-path milestones slip. To eradicate recurring failures instead of applying endless band-aids, apply structured Root Cause Analysis (RCA): the Ishikawa (Fishbone/Cause-and-Effect) diagram brainstorms contributing factors grouped into categories (People, Process, Technology, Environment, Materials, Measurement); the 5 Whys iteratively drills downward from symptom to systemic root cause; and the Pareto Chart applies the 80/20 rule to rank defect frequencies so teams fix the vital few causes driving ~80% of incidents first.',
        examples: [
          'Pareto focus: Out of 100 deployment failures, 52 stem from missing environment variables and 30 from expired TLS certs—fixing just those top 2 categories eliminates 82% of outages.',
          'Severity vs. Priority: A misspelled company name on the public investor login header is Low technical severity (zero crash) yet High business priority before an earnings call.',
          '5 Whys depth: "Checkout timed out -> DB pool saturated -> Unindexed reporting query -> Missing CI query-plan lint gate -> Add automated SQL plan check in CI."',
        ],
        nonExamples: [
          'Assigning a critical issue to "the networking group" instead of a single accountable named owner with a due date.',
          'Treating a temporary manual restart workaround as permanent root-cause closure on a recurring production defect.',
        ],
        misconception:
          'Teams often blur Risk Registers with Issue Logs; Risks are probabilistic future uncertainties ("might happen"), whereas Issues are current, realized problems ("happening now") requiring immediate action and escalation.',
        dataRows: [
          ['Risk vs. Issue Log', 'Uncertain future event (probability < 100%) vs. active present blocker', 'Leaving a realized vendor outage inside the future Risk Register'],
          ['RCA Toolkit', 'Ishikawa (categorized causes) · 5 Whys (causal chain) · Pareto (vital few 80/20)', 'Closing recurring defects with a restart workaround instead of RCA'],
          ['Severity vs. Priority', 'Technical system damage vs. business schedule urgency for remediation', 'Assuming a cosmetic branding bug on a launch page is automatically low priority'],
        ],
        retrieval: [
          'Why does a Pareto chart plot both individual defect counts and a cumulative percentage curve?',
          'Give an IT example where a defect has Low technical severity but High business priority.',
        ],
        transfer:
          'Pick the exact RCA diagram: Brainstorming categorized causal branches -> Ishikawa Fishbone; Drilling step-by-step to systemic failure -> 5 Whys; Ranking vital few 80/20 causes -> Pareto Chart.',
        check: {
          prompt: 'A QA lead charts 120 software defects by category in descending bar order with a cumulative percentage line to isolate the top two causes producing 80% of failures. Which quality tool is this?',
          choices: [
            'Pareto chart',
            'RACI responsibility assignment grid',
            'Critical path network precedence diagram',
            'Probability and impact risk matrix',
          ],
          answerIndex: 0,
          rationale: 'A Pareto chart ranks defect categories from highest to lowest frequency alongside a cumulative percentage curve to highlight the vital few root causes driving roughly 80% of problems.',
        },
      },
      {
        heading: 'Communication Plans (Audience/Cadence/Channel, n(n-1)/2 Formula, Sync vs. Async & Global Teams)',
        keyTerms: ['communication management plan', 'channels formula n(n-1)/2', 'push pull interactive media', 'synchronous versus asynchronous', 'virtual global team cadence'],
        content:
          'Project managers spend the majority of their time communicating, making a deliberate Communication Management Plan essential to prevent alignment failures. The plan tailors What information is shared, to Which audience, at What cadence, via Which channel/medium, by Whom, and with what escalation trigger—for instance, concise executive dashboards monthly for sponsors versus granular daily standup boards for developers. Quantify communication complexity using `Channels = n(n - 1) / 2`, where `n` includes EVERY stakeholder (never forget to include the Project Manager!). Growing a team from 8 to 10 people adds `45 - 28 = 17` new communication pathways—explaining why unmanaged team growth slows coordination. Match delivery mode to message urgency: Interactive (live video/calls, synchronous) resolves complex conflict fast; Push (status emails, memos, alerts) broadcasts updates asynchronously; Pull (wikis, intranet dashboards, artifact repositories) lets large stakeholder groups retrieve deep archives on demand. For virtual and global distributed teams, accommodate time zones with rotating meeting windows, explicit written asynchronous summaries, clear linguistic precision without idioms, and documented cultural/holiday calendars.',
        examples: [
          'Channel math: A PM plus 9 engineers totals `n = 10` stakeholders -> `10 × 9 / 2 = 45` channels; adding 2 compliance auditors (`n = 12`) raises channels to `12 × 11 / 2 = 66` (+21 new lines).',
          'Medium matching: Sending a 200-page compliance archive via Pull portal (Confluence/SharePoint) avoids clogging executive inboxes while keeping version history auditable.',
          'Global fairness: Rotating a biweekly architecture sync between 08:00 EST and 17:00 EST prevents Singapore engineers from enduring 02:00 AM calls every week.',
        ],
        nonExamples: [
          'Forgetting to add the Project Manager into `n` when a prompt says "a PM leads a team of 7 developers" (`n = 8`, not 7 -> 28 channels).',
          'Debating a tense architectural trade-off over a 40-reply email chain instead of switching to a synchronous interactive call.',
        ],
        misconception:
          'Test-takers frequently forget to check whether the Project Manager is already counted in `n`—and often compute total channels when the question asks for the *net increase* (additional channels) after adding stakeholders.',
        dataRows: [
          ['Channels Formula', 'C = n(n - 1) / 2 (6->15, 8->28, 10->45, 12->66, 15->105)', 'Omitting the PM from n or reporting total instead of newly added channels'],
          ['Delivery Modes', 'Interactive (sync 2-way) · Push (async broadcast) · Pull (self-serve repo)', 'Using async email threads to resolve heated interpersonal conflict'],
          ['Global Virtual Teams', 'Rotating time-zone slots · Written async recaps · Cultural/holiday awareness', 'Scheduling every recurring sync strictly at headquarters midday hours'],
        ],
        retrieval: [
          'If a 6-person project team (including the PM) adds 2 external security auditors, how many *additional* communication channels are created?',
          'Contrast Interactive, Push, and Pull communication methods with one concrete IT project example each.',
        ],
        transfer:
          'Check `n` twice (include PM!), compute `n(n-1)/2`, subtract old from new if asked for *added* channels, and switch to Interactive synchronous channels whenever conflict or ambiguity rises.',
        check: {
          prompt: 'A project manager leads a team of 7 engineers (`n = 8` total). Two external compliance reviewers join the team, bringing the group to 10 people. How many additional communication pathways are added?',
          choices: [
            '17 new channels',
            '45 total combined pathways',
            '28 baseline project links',
            '20 incremental peer routes',
          ],
          answerIndex: 0,
          rationale: 'At n = 8 there are 8(7)/2 = 28 channels; at n = 10 there are 10(9)/2 = 45 channels. Subtracting 45 - 28 yields exactly 17 newly added communication pathways.',
        },
      },
      {
        heading: 'Stakeholder Analysis, RACI Matrix, Conflict Resolution & Tuckman Team Development',
        keyTerms: ['power interest grid', 'raci single accountable rule', 'collaborating problem solving', 'tuckman team stages', 'servant leadership coaching'],
        content:
          'Effective stakeholder governance begins by cataloging internal and external parties in a Stakeholder Register and mapping them on a Power/Interest Grid: Manage Closely (High Power, High Interest), Keep Satisfied (High Power, Low Interest), Keep Informed (Low Power, High Interest), and Monitor (Low Power, Low Interest). Eliminate role ambiguity using a RACI Responsibility Assignment Matrix—Responsible (executes the work), Accountable (final sign-off owner—strictly ONE `A` per deliverable/row!), Consulted (two-way SME input before action), and Informed (one-way progress updates). When team friction surfaces, apply Thomas-Kilmann conflict modes deliberately: Collaborating/Problem-Solving creates durable win-win consensus (preferred long-term); Compromising splits concessions for lose-lose/partial wins; Smoothing/Accommodating de-escalates tempers temporarily; Forcing/Directing enforces fast emergency safety or compliance mandates; and Withdrawing/Avoiding cools off trivial disputes. Guide teams deliberately through Bruce Tuckman’s five stages—Forming (polite orientation), Storming (role/approach friction), Norming (shared norms and trust), Performing (high-autonomy synergy), and Adjourning (recognition and transition)—noting that adding or losing key members can temporarily reset a team back toward Forming or Storming.',
        examples: [
          'Power/Interest action: A regulatory auditor with High Power and Low daily Interest belongs in Keep Satisfied (concise compliance gates without daily sprint noise).',
          'RACI audit: Finding two `A` entries on "Production Cutover Sign-Off" splits accountability—collapse to one Accountable leader and mark the second as Consulted or Responsible.',
          'Tuckman shift: When three senior architects depart mid-project and four new contractors onboard, the Performing squad briefly regresses to Storming while re-establishing coding norms.',
        ],
        nonExamples: [
          'Assigning zero `A` or multiple `A` owners to a single critical deliverable row in a RACI matrix.',
          'Using Forcing/Directing on every technical design disagreement instead of facilitating Collaborating/Problem-Solving.',
        ],
        misconception:
          'Candidates often assume a team progresses strictly forward through Tuckman’s stages once and stays in Performing forever; major scope pivots, leadership changes, or onboarding new members routinely trigger temporary regression to Forming or Storming.',
        dataRows: [
          ['Power/Interest Grid', 'Hi/Hi Manage Closely · Hi/Lo Keep Satisfied · Lo/Hi Keep Informed · Lo/Lo Monitor', 'Flooding High-Power/Low-Interest executives with granular daily tickets'],
          ['RACI Governance', 'R (does) · A (1 final owner!) · C (2-way input) · I (1-way updates)', 'Placing two Accountable (A) letters on the same deliverable row'],
          ['Conflict & Tuckman', 'Collaborate (win-win) · Force (emergency) | Form->Storm->Norm->Perform->Adjourn', 'Expecting a squad to stay in Performing unchanged after major turnover'],
        ],
        retrieval: [
          'What strict structural rule governs the letter `A` (Accountable) in every row of a valid RACI chart?',
          'Which conflict resolution mode produces durable win-win agreement, and when is Forcing legitimately warranted?',
        ],
        transfer:
          'Check RACI rows for exactly ONE `A` and at least one `R`; map High-Power/Low-Interest to Keep Satisfied; pick Collaborating for lasting consensus and Forcing only for urgent safety/compliance emergencies.',
        check: {
          prompt: 'During a RACI matrix audit, a project manager notices that both the IT Director and the Security Lead are marked Accountable (`A`) for the firewall cutover deliverable. What governance principle is violated?',
          choices: [
            'Single accountability rule',
            'Mandatory two-way consulted limit',
            'Minimum three-responsible quota',
            'Executive informed-only restriction',
          ],
          answerIndex: 0,
          rationale: 'Every task or deliverable row in a valid RACI matrix must have exactly one Accountable (A) person with final sign-off ownership so decision authority is never diluted.',
        },
      },
    ],
  },
  {
    unit: 3,
    title: 'Chapter 3: Project Tools, WBS, Network Schedules, Earned Value, Procurement & Closure',
    summary:
      'Decompose deliverables with the WBS 100% rule and RTM; build CPM schedules with dependencies, float, and PERT three-point math; optimize resources and Agile velocity; track cost/schedule health via Earned Value; and manage procurement contracts through formal closure.',
    sections: [
      {
        heading: 'Scope Definition & Work Breakdown Structure (WBS, WBS Dictionary, 100% Rule & RTM)',
        keyTerms: ['work breakdown structure', 'deliverable 100 percent rule', 'work package decomposition', 'wbs dictionary definitions', 'requirements traceability matrix'],
        content:
          'Clear scope definition prevents costly rework and baseline disputes. Start by writing a Scope Statement capturing in-scope deliverables, explicit exclusions (out-of-scope boundaries), acceptance criteria, constraints, and assumptions. Decompose the total deliverable scope hierarchically into a Work Breakdown Structure (WBS)—a noun-based, deliverable-oriented tree (never a chronological verb list of tasks!) terminating at Work Packages sized for reliable cost/duration estimation and single-owner control. Follow the 100% Rule strictly: the WBS must encompass 100% of authorized project work (including project management and testing deliverables) and ZERO out-of-scope work, with child nodes summing to 100% of their parent. Pair the visual tree with a WBS Dictionary documenting each WBS code’s exact work description, acceptance criteria, assigned owner, resources, and cost account. Finally, maintain a Requirements Traceability Matrix (RTM) linking every business need forward to functional specifications, WBS deliverables, and UAT test cases so nothing disappears before go-live and gold plating cannot sneak in.',
        examples: [
          '100% Rule audit: Every child node under "2.0 Cloud Network" (`2.1 VPCs`, `2.2 VPN Tunnels`, `2.3 Firewall Rules`) sums cleanly to 100% of network scope with no overlap.',
          'RTM value: When a compliance auditor asks where GDPR data-erasure requirement REQ-042 was verified, the RTM traces REQ-042 -> WBS 3.4 -> Test Case UAT-118 -> Pass.',
          'Scope exclusions: Explicitly listing "Legacy archive records older than 7 years will NOT be migrated" inside the Scope Statement stops mid-project assumption disputes.',
        ],
        nonExamples: [
          'Building a WBS around chronological verbs ("Step 1: Meet, Step 2: Code, Step 3: Deploy") instead of tangible deliverables.',
          'Leaving acceptance criteria vague and omitting a WBS Dictionary because the tree diagram labels look self-explanatory.',
        ],
        misconception:
          'Learners frequently mistake a WBS for a Gantt schedule or activity list; the WBS defines *what* deliverables constitute 100% of scope (nouns), whereas schedule activities and dependencies are derived *afterward* from WBS work packages.',
        dataRows: [
          ['WBS & 100% Rule', 'Deliverable-oriented hierarchy; children sum to 100% of parent, 0% extras', 'Writing verb-based chronological tasks instead of deliverable nouns'],
          ['WBS Dictionary', 'Detailed spec per WBS ID: description, owner, cost account, acceptance', 'Skipping dictionary definitions and relying only on 3-word box labels'],
          ['Traceability (RTM)', 'Maps Business Goal -> Requirement -> WBS Deliverable -> UAT Test Case', 'Launching UAT without verifying every signed requirement has a test'],
        ],
        retrieval: [
          'Why must WBS nodes represent deliverables (nouns) rather than chronological work actions, and what does the 100% Rule prohibit?',
          'How does a Requirements Traceability Matrix (RTM) guard against both missed requirements and gold plating?',
        ],
        transfer:
          'Connect scope documents cleanly: Exclusions -> Scope Statement; 100% Deliverable Tree -> WBS; Granular Box Specs -> WBS Dictionary; Requirement-to-Test Linkage -> RTM.',
        check: {
          prompt: 'Which governance artifact links each approved business requirement forward to its exact WBS deliverable and user acceptance test case to verify complete delivery?',
          choices: [
            'Requirements traceability matrix',
            'Informal daily standup parking lot',
            'Organizational functional staffing chart',
            'Vendor nondisclosure confidentiality agreement',
          ],
          answerIndex: 0,
          rationale: 'A Requirements Traceability Matrix (RTM) maps every requirement from business origin through design, WBS work packages, and test validation so zero approved requirements are omitted.',
        },
      },
      {
        heading: 'Schedule Development & Network Diagrams (Dependencies, Leads/Lags, CPM, Float, PERT & Milestones)',
        keyTerms: ['fs ss ff sf dependencies', 'leads and lags', 'critical path zero float', 'total versus free float', 'pert three-point formula'],
        content:
          'Once work packages are broken into activities, sequence them in a Precedence Network Diagram using four logical relationships: Finish-to-Start (`FS`, most common—build completes before testing starts), Start-to-Start (`SS`—documentation begins once coding starts), Finish-to-Finish (`FF`—testing finishes only when bug-fixing finishes), and Start-to-Finish (`SF`, rare—new security shift starts before old shift finishes). Refine timing with Leads (accelerating a successor before predecessor finishes, e.g., `FS - 3 days`) and Lags (mandatory waiting delay, e.g., `FS + 2 days` for DNS propagation or concrete curing). Run the Critical Path Method (CPM) via Forward Pass (Early Start/Finish) and Backward Pass (Late Start/Finish) to locate the Critical Path—the longest path through the network determining minimum total project duration, carrying zero Total Float (`TF = LS - ES = LF - EF = 0`). Distinguish Total Float (slip allowed without delaying the project end date) from Free Float (slip allowed without delaying any immediate successor’s Early Start). Under uncertainty, calculate weighted PERT expected duration `E = (O + 4M + P) / 6` and standard deviation `SD = (P - O) / 6`, then visualize progress via Gantt charts and zero-duration Milestones (diamonds).',
        examples: [
          'CPM float math: If Path A-B-D-F totals 17 days and parallel Path A-C-E-F totals 13 days, A-B-D-F is Critical (TF = 0) while C and E share 4 days of Total Float.',
          'PERT calculation: For `O = 4d, M = 7d, P = 16d`, expected duration is `(4 + 28 + 16) / 6 = 8.0 days` with `SD = (16 - 4) / 6 = 2.0 days` (68% range: 6–10 days).',
          'Milestone nature: "Production Cutover Approved" has zero duration (`0 days`) and marks a major governance achievement on the Gantt timeline.',
        ],
        nonExamples: [
          'Assuming the Critical Path is the path with the most tasks or the shortest duration rather than the longest total duration.',
          'Adding a Lag (`FS + 2d`) when the team actually wants to overlap tasks earlier using a Lead (`FS - 2d`).',
        ],
        misconception:
          'Candidates often confuse Total Float with Free Float; an early task on a non-critical branch may have 4 days of Total Float yet 0 days of Free Float if any 1-day slip immediately pushes its direct successor’s Early Start.',
        dataRows: [
          ['Dependencies & Modifiers', 'FS · SS · FF · SF | Lead = overlap (-days) · Lag = wait (+days)', 'Confusing Lead (acceleration) with Lag (mandatory waiting gap)'],
          ['CPM & Float', 'Longest path = Critical (TF=0) · TF = LS-ES · FF = min(Succ ES)-EF', 'Shortening a non-critical task expecting the project end date to move'],
          ['PERT & Milestones', 'E = (O + 4M + P) / 6 · SD = (P - O) / 6 · Milestone = 0 duration', 'Averaging (O+M+P)/3 (triangular) instead of beta-weighted PERT /6'],
        ],
        retrieval: [
          'Compute the PERT expected duration and standard deviation when Optimistic = 6 days, Most Likely = 9 days, and Pessimistic = 18 days.',
          'Why does shortening an activity with 4 days of Total Float fail to shorten the overall project completion date?',
        ],
        transfer:
          'Check Critical Path first before compressing schedules; memorize `PERT = (O+4M+P)/6` and `SD = (P-O)/6`; remember Lead overlaps (`-`) while Lag waits (`+`), and Milestones always have `0` duration.',
        check: {
          prompt: 'A cloud migration task has an Optimistic estimate of 6 days, Most Likely of 9 days, and Pessimistic of 18 days. What is its beta-weighted PERT expected duration?',
          choices: [
            '10 days',
            '11 days simple average',
            '12 days conservative buffer',
            '9 days modal duration',
          ],
          answerIndex: 0,
          rationale: 'PERT beta-weighted expected duration is (O + 4M + P) / 6 = (6 + 4×9 + 18) / 6 = 60 / 6 = 10 days, with standard deviation (18 - 6) / 6 = 2 days.',
        },
      },
      {
        heading: 'Resource Optimization & Schedule Compression (Leveling, Smoothing, Crashing, Fast-Tracking & Velocity)',
        keyTerms: ['resource leveling vs smoothing', 'crashing adds cost', 'fast-tracking adds rework risk', 'burndown versus burnup charts', 'agile sprint velocity forecast'],
        content:
          'Real-world schedules collide with finite specialist availability and urgent executive deadlines. Resolve resource overallocation with two distinct techniques: Resource Leveling adjusts start/finish dates to honor strict resource limits—which CAN extend the Critical Path and project end date; Resource Smoothing redistributes workloads strictly within available Total/Free Float—so it NEVER extends the critical path or end date (and may not resolve every peak). When a deadline must be pulled earlier, compress ONLY Critical Path tasks using Crashing (adding budget/overtime/staff to lowest-crash-cost-per-day critical tasks—raises cost without changing logic) or Fast-Tracking (overlapping normally sequential critical activities in parallel—adds rework and quality risk without directly adding upfront labor cost). In Agile environments, track iteration progress with Sprint Burndown charts (remaining work sloping down toward zero) and Release Burnup charts (explicitly plotting both completed work AND total scope line so mid-release scope increases stay visible!). Forecast remaining delivery horizons from empirical Velocity (`Sprints Remaining = ceil(Remaining Story Points / Average Velocity)`), remembering never to compare raw story-point velocities across different teams.',
        examples: [
          'Crashing economics: Task X saves 3 days for $3,000 ($1,000/day) while critical Task Y saves 3 days for $6,000 ($2,000/day)—crash Task X first for lowest marginal cost.',
          'Velocity forecast: With 145 backlog story points left and a stable 4-sprint velocity averaging 30 points/sprint, the release needs `ceil(145 / 30) = 5` two-week sprints (10 weeks).',
          'Burnup transparency: When stakeholders add 40 new story points mid-release, a Burnup chart’s upper scope line jumps upward cleanly, whereas a Burndown chart looks like the team stalled.',
        ],
        nonExamples: [
          'Crashing a non-critical activity with 5 days of float—spending extra money while leaving the project launch date unchanged.',
          'Comparing Team Alpha’s 45-point velocity against Team Beta’s 28-point velocity to evaluate developer productivity.',
        ],
        misconception:
          'Learners frequently swap Resource Leveling and Resource Smoothing; remember Smoothing *stays smooth inside float* (end date fixed), whereas Leveling *levels hard limits even if the Critical Path grows*.',
        dataRows: [
          ['Leveling vs. Smoothing', 'Leveling: enforces hard limits (may extend end) · Smoothing: stays inside float', 'Assuming Resource Smoothing can push out the critical path finish date'],
          ['Crashing vs. Fast-Tracking', 'Crashing: adds cost/staff on CP · Fast-Tracking: runs sequential CP tasks in parallel', 'Applying Crashing or Fast-Tracking to non-critical tasks with float'],
          ['Burndown · Burnup · Velocity', 'Burndown (remaining) · Burnup (done + scope line) · ceil(Remaining / Avg Vel)', 'Using relative story-point velocity to rank two different Scrum teams'],
        ],
        retrieval: [
          'Compare the primary trade-off penalty of Crashing versus Fast-Tracking on a Critical Path.',
          'Why is a Release Burnup chart superior to a Burndown chart when product scope changes frequently?',
        ],
        transfer:
          'Memorize exact trade-offs: Crashing = Cost+; Fast-Tracking = Risk/Rework+; Leveling = may extend end date; Smoothing = stays inside float; Burnup = reveals scope creep cleanly.',
        check: {
          prompt: 'A project manager must eliminate a senior DBA’s 160% overallocation without extending the project’s fixed Critical Path completion date, adjusting only tasks that possess float. Which technique applies?',
          choices: [
            'Resource smoothing',
            'Unconstrained resource leveling shift',
            'Parallel critical-path fast-tracking',
            'Overtime critical-path budget crashing',
          ],
          answerIndex: 0,
          rationale: 'Resource smoothing optimizes resource allocation strictly within existing activity float so the Critical Path and overall project completion date never move.',
        },
      },
      {
        heading: 'Cost Estimation, Budgeting & Earned Value Management (Estimating, Reserves, CPI/SPI & EAC/ETC/VAC)',
        keyTerms: ['analogous parametric bottom-up', 'contingency versus management reserve', 'earned value pv ev ac', 'cpi and spi indices', 'eac etc vac forecasting'],
        content:
          'Cost estimation matures from rough top-down guesses into rigorous bottom-up budgets: Analogous estimating scales historical similar projects (fast, rough order of magnitude `-25% to +75%`); Parametric estimating multiplies statistical unit rates (e.g., `18 microservices × $4,500 = $81,000`); Bottom-Up estimating rolls up every WBS work package for peak accuracy (`-5% to +10%`) at higher effort. Build the authorized budget in two reserve layers: `Cost Baseline = Work Packages + Contingency Reserve` (known-unknown identified risks—controlled by the PM), while `Total Project Budget = Cost Baseline + Management Reserve` (unknown-unknowns—requires Sponsor/CCB release!). Track integrated scope-schedule-cost health via Earned Value Management (EVM) anchored on Planned Value (`PV`), Earned Value (`EV = % Complete × BAC`), and Actual Cost (`AC`): `CV = EV - AC` and `CPI = EV / AC` (`< 1.0` = over budget; `> 1.0` = under budget); `SV = EV - PV` and `SPI = EV / PV` (`< 1.0` = behind schedule; `> 1.0` = ahead). Forecast final spend cleanly: `EAC = BAC / CPI` (assuming current cost efficiency continues), `ETC = EAC - AC` (funds still needed), and `VAC = BAC - EAC` (negative = projected budget overrun).',
        examples: [
          'Full EVM drill: Given `BAC = $400k, PV = $100k, EV = $80k, AC = $100k`: `CV = -$20k`, `SV = -$20k`, `CPI = 0.80` (over budget), `SPI = 0.80` (behind schedule), `EAC = $400k / 0.80 = $500k`, `ETC = $400k`, `VAC = -$100k`.',
          'Reserve authority: A PM draws $12,000 from Contingency Reserve when a logged vendor risk triggers, but submits a formal Change Request to tap Management Reserve after an unpredicted hurricane.',
          'Bottom-up accuracy: Summing 5 decomposed WBS work packages ($14k + $22k + $18.5k + $31.5k + $14k = $100k) eliminates coarse analogous guessing before baseline lock.',
        ],
        nonExamples: [
          'Computing `CPI = AC / EV` inverted (which mistakenly makes an over-budget project look favorable above 1.0).',
          'Including Management Reserve inside the Cost Baseline (`BAC`) so the PM spends executive reserves without authorization.',
        ],
        misconception:
          'Students regularly invert `CPI` and `SPI` or forget `EV` goes FIRST in every formula; remember the golden EVM mnemonic: **EV ALWAYS COMES FIRST** (`CV = EV - AC`, `SV = EV - PV`, `CPI = EV / AC`, `SPI = EV / PV`), and values `< 1.0` or `< 0` are ALWAYS bad!',
        dataRows: [
          ['Estimating Tiers', 'Analogous (fast/rough) · Parametric (unit×rate) · Bottom-Up (slow/exact)', 'Using rough Analogous estimates to lock a fixed-price execution baseline'],
          ['Reserve Layers', 'Cost Baseline (+Contingency, PM) + Management Reserve (Sponsor) = Budget', 'Treating Management Reserve as part of PM-controlled Cost Baseline'],
          ['EVM Core Formulas', 'CV=EV-AC · SV=EV-PV · CPI=EV/AC · SPI=EV/PV · EAC=BAC/CPI · ETC=EAC-AC', 'Inverting AC/EV or PV/EV and misreading < 1.0 as favorable'],
        ],
        retrieval: [
          'For `BAC = $300,000`, `EV = $60,000`, `PV = $75,000`, and `AC = $80,000`, compute `CPI`, `SPI`, `EAC`, and `VAC`.',
          'Who holds approval authority over Contingency Reserve versus Management Reserve?',
        ],
        transfer:
          'Put `EV` first in every variance and index (`EV-AC`, `EV-PV`, `EV/AC`, `EV/PV`), remember `< 1.0` is unfavorable, `EAC = BAC/CPI`, `ETC = EAC-AC`, and `VAC = BAC-EAC`.',
        check: {
          prompt: 'An IT rollout with `BAC = $400,000` reports `EV = $80,000` and `AC = $100,000` (`CPI = 0.80`). Assuming current cost efficiency continues, what is the Estimate at Completion (`EAC`)?',
          choices: [
            '$500,000',
            '$420,000 linear overrun',
            '$320,000 deflated forecast',
            '$480,000 baseline reserve',
          ],
          answerIndex: 0,
          rationale: 'When current cost performance continues, EAC = BAC / CPI = $400,000 / 0.80 = $500,000, indicating a projected $100,000 overrun (VAC = BAC - EAC = -$100,000).',
        },
      },
      {
        heading: 'Vendor Selection, Procurement Documents & Closure Documentation',
        keyTerms: ['rfi rfp rfq sequence', 'sow sla nda mou msa po', 'ffp tm cost-plus contracts', 'formal customer sign-off', 'lessons learned archive'],
        content:
          'IT projects routinely procure cloud SaaS, hardware, and external integrators using standardized solicitation and legal documents. During discovery and bidding: an RFI (Request for Information) surveys market capabilities; an RFP (Request for Proposal) requests detailed technical solutions and pricing when approach matters; an RFQ (Request for Quotation) solicits price bids for well-defined commodity items. Governing agreements lock expectations cleanly: NDA (Non-Disclosure Agreement) protects confidential data; MOU (Memorandum of Understanding) records non-binding mutual intent; MSA (Master Services Agreement) sets overarching legal terms across future engagements; SOW (Statement of Work) defines exact project deliverables, milestones, and acceptance criteria; SLA (Service Level Agreement) enforces measurable uptime and response targets; and a PO (Purchase Order) authorizes billing. Contract risk allocation shifts across three families: Fixed-Price (`FFP`) puts maximum cost risk on the SELLER (best for locked scope); Cost-Plus (`CPFF`/`CPIF`) puts cost risk on the BUYER (used for uncertain R&D); Time & Materials (`T&M`) shares risk for staff augmentation (cap with a Not-to-Exceed ceiling!). At Closure, secure formal Customer Sign-Off, hand over operational assets, close vendor contracts, release team members, conduct a Lessons Learned retrospective, and archive final records.',
        examples: [
          'Solicitation fit: Purchasing 250 identical PoE network switches uses an RFQ (price-driven), whereas selecting a custom zero-trust IAM integrator uses an RFP (solution-driven).',
          'Contract risk: Under Firm Fixed Price (`FFP`), if software customization takes 40% longer than estimated due to seller inefficiency, the vendor absorbs the cost overrun.',
          'Closure audit: Even after production go-live succeeds, a project is NOT formally closed until customer acceptance sign-off, final vendor invoice settlement, lessons learned, and record archiving finish.',
        ],
        nonExamples: [
          'Issuing a non-binding MOU as a legally enforceable payment contract instead of executing an MSA, SOW, and Purchase Order.',
          'Signing an uncapped Time & Materials consulting contract without a Not-to-Exceed (NTE) budget ceiling.',
        ],
        misconception:
          'Candidates often confuse RFP with RFQ and MOU with MSA; RFP compares holistic technical proposals while RFQ compares unit price quotes, and an MOU is typically non-binding intent whereas an MSA/SOW creates binding legal obligations.',
        dataRows: [
          ['RFI · RFP · RFQ', 'RFI (market info) · RFP (technical solution + price) · RFQ (commodity price)', 'Sending an RFQ when complex architectural design approaches must be evaluated'],
          ['Contracts & Risk', 'FFP (seller risk) · T&M (hybrid; use NTE cap) · Cost-Plus (buyer risk)', 'Using FFP when requirements are undefined or Cost-Plus for simple hardware'],
          ['Legal & Closure Docs', 'NDA · MOU · MSA · SOW · SLA · PO | Sign-Off · Handover · Lessons · Archive', 'Skipping formal contract closeout and lessons learned after go-live'],
        ],
        retrieval: [
          'Rank Firm Fixed Price (FFP), Time & Materials (T&M), and Cost-Plus contracts from highest seller cost risk to highest buyer cost risk.',
          'Distinguish the role of an MSA, an SOW, and an SLA when engaging a managed IT cloud vendor.',
        ],
        transfer:
          'Match procurement cleanly: Info -> RFI, Proposal -> RFP, Price Quote -> RFQ; Overarching legal -> MSA, Exact deliverables -> SOW, Uptime metrics -> SLA; Seller risk -> FFP, Buyer risk -> Cost-Plus.',
        check: {
          prompt: 'Which vendor contract structure places the highest financial risk of labor cost overruns onto the seller when project scope is completely defined upfront?',
          choices: [
            'Firm fixed price',
            'Cost plus fixed fee',
            'Uncapped time and materials',
            'Cost plus percentage of cost',
          ],
          answerIndex: 0,
          rationale: 'Under a Firm Fixed Price (FFP) contract, the total price is locked upfront for well-defined deliverables, requiring the seller to absorb cost overruns if execution exceeds estimates.',
        },
      },
    ],
  },
  {
    unit: 4,
    title: 'Chapter 4: IT Environments, Change Control, Compliance, Quality & Operational Handover',
    summary:
      'Govern isolated Dev/QA/Staging/Prod environments, CI/CD release gates, and migration cutovers; execute CCB/CAB change control and configuration baselines; uphold privacy, security, and ESG mandates; enforce QA vs. QC testing; and deliver seamless operational readiness and hypercare.',
    sections: [
      {
        heading: 'IT Infrastructure & Environments (Dev, QA, Staging, Prod, CI/CD, Windows, Rollback & Migration)',
        keyTerms: ['dev qa staging prod sandbox', 'cicd promotion pipeline', 'maintenance window and rollback', 'parallel phased direct cutover', 'pilot migration validation'],
        content:
          'Reliable IT delivery depends on strict environment segregation and controlled release promotion. Five environments serve distinct missions: Sandbox isolates early unverified experiments; Development (`Dev`) hosts active coding and unit tests; Test/`QA` runs automated integration, regression, and security scans; Staging/`UAT` mirrors Production hardware, configs, and topologies closely for final user acceptance and load validation; and Production (`Prod`) serves live customers under strict change locks—never test unverified code or copy unmasked live PII into Dev/QA! Modern CI/CD pipelines automate build, static analysis, container signing, and gated promotion across environments. Schedule disruptive updates inside approved Maintenance Windows paired with pre-tested Rollback Plans (snapshots, DB scripts, or instant blue-green switchback) and explicit Go/No-Go abort timers. Select system migration cutover models by risk tolerance: Direct (Big Bang) cutover switches instantly (cheapest, highest outage risk); Parallel runs old and new systems concurrently to cross-check outputs (safest, 2× cost/effort); Phased rolls out by department, region, or module (balanced risk); and Pilot validates end-to-end with one representative user group before enterprise rollout.',
        examples: [
          'Parallel safety: A payroll modernization runs legacy and new payroll engines side-by-side for two pay cycles to verify zero penny discrepancies before retiring the legacy system.',
          'Phased rollout: Migrating 12 regional retail branches two stores per weekend limits blast radius and lets engineers apply lessons learned before Tier-1 flagship cutover.',
          'Rollback discipline: Before upgrading a core ERP schema during a Sunday 02:00 AM maintenance window, DBAs verify snapshot restoration in Staging and define a 04:00 AM abort cutoff.',
        ],
        nonExamples: [
          'Copying raw production customer credit-card and SSN tables into a shared Development server to reproduce a UI bug.',
          'Executing a Direct/Big-Bang cutover on a mission-critical hospital EHR system with zero tested rollback snapshot.',
        ],
        misconception:
          'Teams often confuse Staging with QA; QA validates functional code against test suites, whereas Staging replicates exact Production infrastructure, network policies, and release scripts to catch deployment and load faults before cutover.',
        dataRows: [
          ['Environment Tiers', 'Sandbox (play) · Dev (code) · QA (test) · Staging (Prod mirror/UAT) · Prod', 'Testing unapproved patches in Prod or loading raw PII into Dev/QA'],
          ['Migration Cutovers', 'Direct (fast/high risk) · Parallel (2x cost/safest) · Phased · Pilot', 'Using Direct Big Bang when zero-error financial reconciliation is required'],
          ['Release Safeguards', 'CI/CD gates · Maintenance window · Tested rollback plan · Abort timer', 'Assuming a backup exists without testing full rollback restoration first'],
        ],
        retrieval: [
          'Compare Direct, Parallel, Phased, and Pilot cutover strategies across cost, duration, and operational risk.',
          'Why must production datasets be anonymized or synthetic before loading into Dev or Staging environments?',
        ],
        transfer:
          'Match cutover risk to strategy: Zero-discrepancy payroll -> Parallel; Regional blast-radius limit -> Phased; Single test cohort -> Pilot; Low-cost instant swap -> Direct. Always verify rollback before maintenance windows.',
        check: {
          prompt: 'A finance department operates its legacy billing engine and new cloud billing platform simultaneously for two billing cycles to verify identical invoice outputs before retiring the old system. Which migration strategy is this?',
          choices: [
            'Parallel operation',
            'Direct big-bang single switchover',
            'Unplanned emergency hotfix cutover',
            'Isolated sandbox prototype trial',
          ],
          answerIndex: 0,
          rationale: 'Parallel migration runs legacy and target systems concurrently to compare real-world outputs and guarantee instant fallback, trading higher operating cost for minimal cutover risk.',
        },
      },
      {
        heading: 'IT Change Control Process (Change Request, Impact Assessment, CCB/CAB, Emergency & Config Mgmt)',
        keyTerms: ['formal change request workflow', 'integrated impact assessment', 'ccb versus itil cab', 'emergency change e-cab', 'configuration management baseline'],
        content:
          'Disciplined Integrated Change Control prevents unauthorized drift while allowing legitimate business adaptations cleanly. Every baseline modification follows an auditable workflow: (1) Submit a documented Change Request (CR) in the Change Log; (2) Perform an integrated Impact Assessment analyzing scope, schedule, cost, quality, security, and risk ripple effects plus rollback feasibility; (3) Present the evaluated CR to the Change Control Board (CCB)—or in IT operations/ITIL, the Change Advisory Board (CAB)—for Approve, Reject, or Defer governance; (4) If approved, update affected baselines, schedules, and budgets immediately, communicate to stakeholders, and execute; (5) Verify implementation and record closure. Distinguish IT change classes cleanly: Standard Changes are low-risk, pre-approved, repeatable procedures (e.g., standard password resets or routine RAM adds); Normal Changes follow full CAB review; Emergency Changes bypass full scheduling queues via an Emergency CAB (`e-CAB`) to halt active security breaches or P1 outages, with mandatory retrospective documentation right afterward. Pair change control with Version Control (Git branching, semantic tagging) and a Configuration Management Database (`CMDB`) tracking Configuration Items (`CIs`) and approved baselines.',
        examples: [
          'Impact first: Before presenting a client’s request for SSO federation to the CCB, the PM quantifies its +2 week schedule impact, +$18,000 cost, and security audit dependencies.',
          'Emergency change: When a zero-day remote execution flaw hits an external web proxy, `e-CAB` authorizes an emergency patch within 30 minutes and audits the formal post-implementation record the next morning.',
          'CMDB visibility: Checking CI dependency maps in the CMDB reveals that rebooting Database Node 2 also interrupts the overnight warehouse shipping API.',
        ],
        nonExamples: [
          'Immediately coding an executive’s verbal scope addition and promising to "file the Change Request later if anyone asks."',
          'Approving a Change Request in the CCB while forgetting to update the Cost Baseline and Schedule Baseline.',
        ],
        misconception:
          'Candidates frequently skip Step 2 (Impact Assessment) and jump straight from Change Request to CCB voting—or forget that an Emergency Change still requires rapid `e-CAB` authorization and mandatory post-change documentation.',
        dataRows: [
          ['Change Control Sequence', 'Log CR -> Impact Assessment -> CCB/CAB Decision -> Update Baselines -> Execute', 'Sending an unanalyzed CR to CCB or coding changes before approval'],
          ['ITIL Change Classes', 'Standard (pre-approved/low risk) · Normal (CAB) · Emergency (e-CAB + retro doc)', 'Treating Emergency Changes as exempt from post-implementation logging'],
          ['Config & Version Control', 'CMDB (CI relationships) · Configuration Baselines · Git version branches/tags', 'Allowing unversioned manual server edits outside configuration baselines'],
        ],
        retrieval: [
          'What exact step must a Project Manager execute immediately after logging a stakeholder Change Request and before asking the CCB to vote?',
          'How do Standard, Normal, and Emergency IT changes differ in approval workflow?',
        ],
        transfer:
          'Lock the 5-step change chain: Log -> Impact Analysis -> CCB/CAB Vote -> Update Baselines -> Execute & Verify. Never skip Impact Analysis, and always back-document Emergency Changes.',
        check: {
          prompt: 'A stakeholder submits a formal request to add multi-factor hardware tokens to an active portal project. What must the project manager do immediately before presenting the request to the CCB?',
          choices: [
            'Conduct impact assessment',
            'Deploy hardware tokens to staging',
            'Rewrite the signed project charter',
            'Close the active project risk register',
          ],
          answerIndex: 0,
          rationale: 'Before the Change Control Board can approve, defer, or reject a Change Request, the PM and team must analyze its full impact across scope, schedule, cost, quality, and risk.',
        },
      },
      {
        heading: 'Data Privacy, Security & ESG/Compliance Constraints (PII/PHI/PCI-DSS, GDPR/HIPAA, Access & Sustainability)',
        keyTerms: ['pii phi pci-dss compliance', 'gdpr and hipaa governance', 'least privilege and separation', 'physical and logical security', 'esg brand and reputational risk'],
        content:
          'IT projects operate inside binding legal, security, privacy, and Environmental, Social, and Governance (ESG) constraints that override convenience. Classify regulated data early: Personally Identifiable Information (`PII`—names, SSNs, addresses), Protected Health Information (`PHI` governed by `HIPAA` with mandatory Business Associate Agreements for vendors), Payment Card data (`PCI-DSS` requiring network segmentation, tokenization, and encryption), and EU/UK resident data (`GDPR` enforcing lawful basis, data minimization, data residency, 72-hour breach reporting, and right to erasure). Enforce security by design across both Logical controls (RBAC, Least Privilege, Separation of Duties so no single admin both writes and deploys prod code, MFA, TLS in transit, AES-256 at rest) and Physical controls (badge access, mantraps, CCTV, clean-desk policies, locked server racks, environmental HVAC/fire suppression). Modern IT governance also tracks Brand/Reputational risk (public trust fallout from breaches or biased automation) and Environmental/ESG compliance—including data-center Power Usage Effectiveness (`PUE`), e-waste recycling certifications (WEEE/R2) during hardware decommissioning, and accessible inclusive design.',
        examples: [
          'HIPAA vendor gate: Before sharing patient telemetry with an analytics SaaS startup, legal and PM teams execute a signed Business Associate Agreement (BAA) and verify encryption.',
          'Separation of Duties: Requiring a second engineer to peer-review pull requests and a separate release operator to deploy production prevents insider fraud and unreviewed errors.',
          'ESG hardware disposal: Decommissioning 120 legacy servers includes cryptographic NIST SP 800-88 media sanitization plus certified R2/e-Stewards e-waste recycling manifests.',
        ],
        nonExamples: [
          'Granting every project contractor standing production root privileges to avoid filing access tickets.',
          'Discarding decommissioned datacenter hard drives into municipal trash without cryptographic wiping or certified e-waste disposal.',
        ],
        misconception:
          'Project managers sometimes treat security, privacy, and ESG recycling as post-launch operational afterthoughts; under security-by-design (NIST SP 800-160), compliance controls must enter the WBS, schedule, and budget during Initiation and Planning.',
        dataRows: [
          ['Data & Privacy Regimes', 'PII · PHI (HIPAA/BAA) · Cardholder (PCI-DSS) · EU Data (GDPR 72h/erasure)', 'Discovering GDPR residency or HIPAA BAA gaps one week before UAT'],
          ['Security Controls', 'Logical (RBAC, Least Privilege, SoD, MFA, Crypto) · Physical (badges, racks)', 'Allowing one developer to code, approve, and push directly to Production'],
          ['ESG & Brand Risk', 'Certified e-waste disposal · Energy/PUE efficiency · Reputational/trust impact', 'Ignoring hardware e-waste disposal and media wiping during closure'],
        ],
        retrieval: [
          'How does Separation of Duties strengthen IT project change and release integrity?',
          'Which regulatory constraints apply to EU customer records (GDPR), hospital clinical data (HIPAA), and credit-card processing (PCI-DSS)?',
        ],
        transfer:
          'Map data classes instantly: Health -> HIPAA/PHI/BAA; Cards -> PCI-DSS; EU Privacy -> GDPR (72h + erasure); Insider risk -> Separation of Duties + Least Privilege; Old servers -> Wipe + Certified e-waste.',
        check: {
          prompt: 'Which access control principle ensures that no single engineer can independently author code, approve the change request, and deploy it straight into production without oversight?',
          choices: [
            'Separation of duties',
            'Open default guest federation',
            'Unrestricted shared root logins',
            'Ad-hoc informal verbal approval',
          ],
          answerIndex: 0,
          rationale: 'Separation of Duties splits critical workflow permissions across multiple individuals so no single person can introduce unauthorized changes or conceal errors or fraud.',
        },
      },
      {
        heading: 'Quality Assurance vs. Quality Control (UAT, Testing Types, Defect Density, Control Charts & Cost of Quality)',
        keyTerms: ['qa process vs qc product', 'smoke regression uat load', 'defect density metric', 'statistical control charts', 'cost of conformance quality'],
        content:
          'Distinguishing Quality Assurance (QA) from Quality Control (QC) is a cornerstone of CompTIA Project+. Quality Assurance is proactive and process-oriented—auditing workflows, coding standards, CI checklists, and peer reviews to *prevent* defects from being built in the first place. Quality Control is reactive and deliverable-oriented—inspecting and testing completed artifacts to *detect* and fix defects before customers encounter them. IT projects execute layered QC testing: Unit tests check individual functions; Integration tests verify module/API handoffs; Smoke tests run fast sanity checks right after a build to confirm basic stability; Regression tests verify new fixes did not break existing features; Performance/Load/Stress tests measure throughput and breaking points; and User Acceptance Testing (`UAT`) validates business fitness with real end users prior to sign-off. Track quality quantitatively via Defect Density (`Defects / KLOC` or per module) and Statistical Control Charts—applying upper/lower control limits (`±3σ`) and the Rule of Seven (7 consecutive points on one side of the mean signals an assignable non-random process drift requiring investigation!). Balance Cost of Quality (`CoQ`): investing in Cost of Conformance (prevention + appraisal/testing) sharply lowers expensive Cost of Nonconformance (internal rework + external warranties, outages, and brand loss).',
        examples: [
          'QA vs. QC: Establishing mandatory code-review checklists and automated CI linting is QA (process prevention); running UAT scripts and logging UI bugs is QC (product inspection).',
          'Rule of Seven: Even though seven straight batch-job latencies remain inside the upper control limit, seven consecutive points above the mean signal a non-random drift requiring root-cause inspection.',
          'CoQ payoff: Spending $30,000 on automated regression suites and developer training (Conformance) avoids $180,000 in emergency weekend outage hotfixes and SLA credits (Nonconformance).',
        ],
        nonExamples: [
          'Running only new-feature tests after a hotfix without Regression testing to confirm core checkout flows stayed intact.',
          'Treating UAT as an internal developer code review instead of validation performed by business end users.',
        ],
        misconception:
          'Candidates frequently equate QA with software testing; testing finished code is actually Quality Control (product detection), whereas Quality Assurance audits and improves the underlying *process* to prevent bugs proactively.',
        dataRows: [
          ['QA vs. QC', 'QA = Proactive process audits (prevent bugs) · QC = Deliverable testing (detect)', 'Labeling end-of-sprint defect inspection as proactive Quality Assurance'],
          ['IT Testing Layers', 'Unit -> Integration -> Smoke -> Regression -> Load/Stress -> UAT (business)', 'Skipping Regression testing after patching an existing production module'],
          ['Control Charts & CoQ', '±3σ Control Limits · Rule of 7 (non-random) · Conformance < Nonconformance', 'Ignoring 7 consecutive points above the mean because none breached UCL'],
        ],
        retrieval: [
          'Contrast Quality Assurance and Quality Control using one concrete IT project activity for each.',
          'Why does the Rule of Seven trigger process investigation on a Control Chart even when no point crosses the upper or lower control limits?',
        ],
        transfer:
          'Anchor exact distinctions: QA = Process/Prevent; QC = Product/Inspect; Smoke = fast post-build sanity; Regression = didn’t break old features; UAT = real business users; Rule of 7 = non-random shift.',
        check: {
          prompt: 'After patching a payment calculation bug, a QA team re-executes automated validation suites across checkout, refunds, and invoicing to confirm existing capabilities still work properly. What quality check is this?',
          choices: [
            'Regression testing',
            'Initial post-build smoke sanity',
            'Peak concurrent stress benchmarking',
            'Proactive process quality auditing',
          ],
          answerIndex: 0,
          rationale: 'Regression testing re-runs established test cases after code changes or defect fixes to verify that previously working application functionality has not been unintentionally broken.',
        },
      },
      {
        heading: 'Operational Readiness, Knowledge Transfer, Support Runbooks, Hypercare & Post-Implementation Audits',
        keyTerms: ['operational readiness review', 'structured knowledge transfer', 'support runbooks and sops', 'post-launch hypercare window', 'post-implementation benefit audit'],
        content:
          'A technically successful IT build fails if operations teams cannot sustain it Day 2. Prior to production cutover, conduct a formal Operational Readiness Review (ORR) verifying monitoring alerts, backup/DR restores, licensing, security sign-off, SLA escalation matrices, and Tier-1/Tier-2 staffing readiness. Execute structured Knowledge Transfer well before project engineers disperse—delivering role-based end-user training, hands-on administrator shadowing, architectural diagrams, and actionable Support Runbooks/SOPs documenting startup/shutdown sequences, common alert triage, and patch steps. Immediately following go-live, enter a time-boxed Hypercare (Warranty/Stabilization) window (typically 2–6 weeks) where core project builders remain on rapid-response standby alongside operations to resolve early incidents, tune performance thresholds, and clear punch-list items before formal operational handover sign-off. After stabilization—often 3 to 6 months post-closure—conduct a Post-Implementation Review (PIR) / Benefit Realization Audit comparing actual operational ROI, uptime, adoption rates, and TCO against the original Business Case so the enterprise captures objective governance lessons for future portfolios.',
        examples: [
          'ORR gate: Halting a Friday cutover because Tier-1 help-desk staff have not received runbooks or ticket-routing access prevents a chaotic Monday morning outage.',
          'Hypercare boundary: Defining a 30-day Hypercare exit criterion ("zero open P1/P2 defects for 7 consecutive days") prevents project teams from staying trapped in indefinite operations.',
          'Benefit audit: Six months after ERP launch, finance measures actual invoice processing cost per unit to verify the business case’s projected $15,000/month savings materialized.',
        ],
        nonExamples: [
          'Releasing all contract developers on Go-Live day with zero Hypercare stabilization period or operations runbooks.',
          'Declaring full Benefit Realization achieved on Day 1 of launch before real-world operational metrics and user adoption are measured.',
        ],
        misconception:
          'Project teams often treat Go-Live as the finish line; real IT governance requires Operational Readiness before cutover, time-boxed Hypercare stabilization after cutover, formal operational handover, and a post-implementation benefit audit.',
        dataRows: [
          ['Pre-Cutover ORR', 'Verify monitoring, backups, runbooks, Tier-1/2 training, SLA handoffs', 'Launching into Production without runbooks or trained support personnel'],
          ['Hypercare Window', 'Time-boxed elevated stabilization support with explicit exit criteria', 'Letting Hypercare drag indefinitely into permanent BAU operations'],
          ['PIR / Benefit Audit', 'Post-launch measurement of actual ROI, adoption, SLA & business value', 'Measuring only "on time/on budget" while ignoring business benefit realization'],
        ],
        retrieval: [
          'Why must a Hypercare stabilization phase define explicit exit criteria and duration upfront?',
          'How does a Post-Implementation Review (PIR) differ from a Closure Lessons Learned meeting?',
        ],
        transfer:
          'Sequence transition cleanly: ORR + Runbooks/Training (pre-cutover) -> Go-Live -> Time-Boxed Hypercare (stabilize) -> Operational Handover Sign-Off -> Post-Implementation Benefit Audit.',
        check: {
          prompt: 'Immediately after a major ERP go-live, the project build engineers stay on elevated rapid-response standby for three weeks alongside IT operations to resolve early defects before full handover. What phase is this?',
          choices: [
            'Hypercare period',
            'Initial feasibility business case',
            'Pre-project vendor RFI discovery',
            'Annual strategic portfolio rebalance',
          ],
          answerIndex: 0,
          rationale: 'Hypercare is a time-boxed post-launch stabilization period during which project builders provide heightened support alongside operations to resolve early defects prior to full steady-state handover.',
        },
      },
    ],
  },
];

function buildProjectPlusDiagrams() {
  return [
    {
      id: 'projp-diag-01-lifecycle-methodologies-org',
      title: 'IT Project Lifecycle Gates, Methodology Matrix, Org Structures & Business Case Math',
      chapterId: 'projp-ch-01',
      unitId: 'projp-d1-concepts-methodologies',
      caption: 'Visual governance map pairing lifecycle phase gates and Waterfall/Agile/Kanban/Hybrid selection with organizational authority structures and ROI/Payback/NPV financial formulas.',
      altText: 'Diagram displaying project lifecycle phases with Go or Kill phase gates, Waterfall versus Scrum, Kanban, and Hybrid methodologies, organizational authority from Functional to Projectized, and ROI, Payback, and NPV business case formulas.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="IT Project Lifecycle Gates, Methodologies and Business Case Math"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Lifecycle Phase Gates, Methodologies &amp; Business Case Math</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">Lifecycle Gates &amp; Delivery Frameworks</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">Init -&gt; [Gate] -&gt; Plan -&gt; [Gate] -&gt; Exec -&gt; Close</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Waterfall: Fixed Scope · Sequential Gates</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Scrum: 1-4 wk Sprints · PO + SM + Devs</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Kanban: Continuous Flow + Strict WIP Limits</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Hybrid · PRINCE2 · DevOps CI/CD · ITIL</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">Program = related projects · Portfolio = strategic mix</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Authority Structures &amp; Financial Selection</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">PM Power: Functional &lt; Matrix &lt; Projectized</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">PMO: Supportive &lt; Controlling &lt; Directive</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">ROI = (Net Benefit / Cost) x 100%</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Payback = Cost / Periodic Savings · NPV &gt; 0</text><text x="533" y="196" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">TCO = Build + Run + Retire · Ignore Sunk Cost</text><text x="533" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Sponsor signs Charter and authorizes PM budget power</text></svg>',
    },
    {
      id: 'projp-diag-02-constraints-risk-comms',
      title: 'Iron Triangle, Risk EMV & Response Playbook, RCA Tools, Comms Math & RACI/Tuckman',
      chapterId: 'projp-ch-02',
      unitId: 'projp-d2-constraints-risk-comms',
      caption: 'Visual decision reference integrating Iron Triangle constraints, threat vs. opportunity risk responses, Ishikawa/5 Whys/Pareto RCA, n(n-1)/2 channels math, RACI, and Tuckman stages.',
      altText: 'Diagram covering Iron Triangle constraints and Scope Creep versus Gold Plating, EMV risk formula and threat versus opportunity responses, Ishikawa, 5 Whys, and Pareto root cause tools, n(n-1)/2 communication channels, RACI single accountability, and Tuckman stages.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Constraints, Risk Responses, RCA, Communication Channels and RACI"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Constraints, Risk Lifecycle, RCA &amp; Stakeholder Alignment</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">Constraints, Risk EMV &amp; RCA Tools</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Iron Triangle: Scope · Schedule · Cost · Quality</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Scope Creep (client) vs. Gold Plating (team)</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">EMV = Probability x Impact (+Opp / -Threat)</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Threats: Avoid · Transfer · Mitigate · Accept</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Opps: Exploit · Share · Enhance · Accept</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">RCA: Ishikawa Fishbone · 5 Whys · Pareto 80/20</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#4c1d95">Communications, RACI &amp; Team Dynamics</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5b21b6">Channels = n(n - 1) / 2 (include PM in n!)</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Modes: Interactive (Sync) · Push · Pull (Repo)</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Grid: Manage Closely · Satisfied · Informed</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">RACI: Exactly ONE Accountable (A) per row</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Conflict: Collaborate (best) · Force (urgent)</text><text x="533" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">Tuckman: Form -&gt; Storm -&gt; Norm -&gt; Perform -&gt; Adjourn</text></svg>',
    },
    {
      id: 'projp-diag-03-wbs-cpm-evm-procurement',
      title: 'WBS 100% Rule, CPM/PERT Scheduling, Compression, EVM Formulas & Procurement Risk',
      chapterId: 'projp-ch-03',
      unitId: 'projp-d3-tools-docs-schedules',
      caption: 'Visual quantitative planning map connecting WBS decomposition, CPM critical path and PERT formulas, Crashing/Fast-Tracking trade-offs, Earned Value indices, and contract risk allocation.',
      altText: 'Diagram detailing WBS 100 percent rule and RTM, CPM total float and PERT three-point formulas, Crashing versus Fast-Tracking, Resource Leveling versus Smoothing, Earned Value CPI, SPI, EAC, and ETC equations, and FFP versus T&M and Cost-Plus contract risk.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="WBS, CPM PERT, Schedule Compression, EVM and Procurement"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">WBS, CPM/PERT Schedules, Earned Value &amp; Contracts</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">Scope, CPM Network &amp; Optimization</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">WBS: Deliverable Nouns · 100% Rule · RTM</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#9a3412">PERT E = (O + 4M + P) / 6 · SD = (P - O) / 6</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">CPM: Longest Path (TF = LS - ES = 0)</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Crashing (Cost+) vs. Fast-Tracking (Risk+)</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Leveling (end shifts) vs. Smoothing (in float)</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">Agile Forecast: ceil(Remaining Pts / Avg Velocity)</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#eef2ff" stroke="#4338ca" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#312e81">Earned Value (EVM) &amp; Procurement</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#4338ca">EV FIRST: CV=EV-AC · SV=EV-PV (&lt;0 Bad)</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#4338ca">CPI = EV / AC · SPI = EV / PV (&lt;1.0 Bad)</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">EAC = BAC/CPI · ETC = EAC-AC · VAC = BAC-EAC</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Budget = Baseline (+Contingency) + Mgmt Res</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">RFI (info) · RFP (proposal) · RFQ (price)</text><text x="533" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">Risk: FFP (Seller) &lt;-&gt; T&amp;M (NTE) &lt;-&gt; Cost+ (Buyer)</text></svg>',
    },
    {
      id: 'projp-diag-04-it-env-change-qa-handover',
      title: 'IT Environments, CCB/CAB Change Control, Privacy/Security, QA vs. QC & Operational Handover',
      chapterId: 'projp-ch-04',
      unitId: 'projp-d4-it-governance-change',
      caption: 'Visual IT governance blueprint connecting Dev/QA/Staging/Prod promotion and cutover models with CCB change workflow, GDPR/HIPAA/PCI security, QA vs. QC testing, and Hypercare handover.',
      altText: 'Diagram mapping Dev, QA, Staging, and Production promotion, cutover strategies, five-step CCB/CAB change control workflow, PII, PHI, PCI-DSS, GDPR, and ESG safeguards, QA versus QC testing tiers, and Operational Readiness, Runbooks, Hypercare, and Post-Implementation Audits.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="IT Environments, Change Control, Compliance, Quality and Handover"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">IT Governance: Environments, Change Control, QA &amp; Handover</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Environments &amp; Change Control</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Sandbox -&gt; Dev -&gt; QA -&gt; Staging/UAT -&gt; Prod</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Cutover: Parallel · Phased · Pilot · Direct</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">CR -&gt; Impact Analysis -&gt; CCB/CAB -&gt; Baselines</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Changes: Standard · Normal · Emergency (e-CAB)</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Config: Git Version Control + CMDB Baselines</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Pre-test Rollback Plan before every Maintenance Window</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fefce8" stroke="#a16207" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">Compliance, Quality &amp; Transition</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Privacy: PII · PHI (HIPAA) · PCI-DSS · GDPR</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Security: Least Privilege · SoD · ESG E-Waste</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#854d0e">QA (Process/Prevent) vs. QC (Product/Test)</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Tests: Smoke · Regression · Load · UAT (Users)</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Handover: ORR -&gt; Runbooks -&gt; Hypercare -&gt; PIR</text><text x="533" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">Rule of 7 on Control Chart signals assignable drift</text></svg>',
    },
  ];
}

module.exports = { PROJECTPLUS_CHAPTER_SPECS, buildProjectPlusDiagrams };
