'use strict';

// 4 Native Chapters (20 Sections, 20 concise inline KCs rotated to [5,5,5,5], 0.0% tied, 0 warnings)
// and 4 Accessible Text-First SVG Diagrams for ISACA Certified Information Systems Auditor (CISA).

const CISA_CHAPTER_SPECS = [
  {
    unit: 1,
    title: 'Chapter 1: Information Systems Auditing Process & IT Governance',
    summary:
      'Apply ISACA ITAF Standards and Guidelines, preserve audit charter authority, independence, objectivity, and materiality; execute risk-based audit planning with the Audit Risk Model and compliance versus substantive testing; choose statistical and non-statistical audit sampling methods including attribute, stop-or-go, discovery, and Monetary Unit Sampling (MUS); evaluate evidence reliability, CAATs/GAS, continuous auditing, CSA, and audit reporting; and audit IT governance through COBIT, steering committees, Enterprise Architecture, IT Balanced Scorecard, Segregation of Duties (SoD), and third-party oversight.',
    sections: [
      {
        heading: 'ISACA Audit Standards & Guidelines (ITAF), Audit Charter, Independence, Objectivity & Materiality',
        keyTerms: ['isaca itaf standards guidelines', 'audit charter board approval', 'organizational independence mental objectivity', 'audit materiality quantitative qualitative', 'mandatory versus advisory guidance'],
        content:
          'ISACA’s **IT Audit Framework (ITAF)** structures professional assurance into three distinct tiers: **Standards** (mandatory minimum requirements—non-compliance must be disclosed), **Guidelines** (advisory guidance supporting standard implementation—departures require documented justification), and **Tools and Techniques** (practical checklists, whitepapers, and audit programs). Every internal IT audit function derives formal authority, scope, unrestricted access to records, and accountability from an **Audit Charter** approved by the **Board of Directors or Audit Committee** (not by the CIO or IT management). To safeguard credibility, IS auditors must uphold both **Organizational Independence** (reporting functionally to the Audit Committee rather than operational IT) and **Professional Objectivity** (unbiased mental attitude free of self-review conflict). Auditing a security architecture the auditor personally designed or implemented within the past year impairs objectivity and requires recusal or full disclosure. Finally, **Materiality** defines the threshold at which an error, omission, or control weakness would alter executive or regulatory decisions—encompassing both quantitative dollar thresholds and qualitative significance such as statutory privacy violations or executive fraud.',
        examples: [
          'Charter approval hierarchy: When the CIO asks to remove cloud billing scripts from the IT audit scope, the Chief Audit Executive cites the Audit Committee-approved Audit Charter confirming unrestricted access to enterprise systems.',
          'Self-review objectivity threat: An IS auditor who configured ERP role permissions six months earlier discloses the prior operational role and steps off the ERP access audit so an independent peer can perform testing.',
          'Qualitative materiality: A $150 miscalculation on a payroll clearing account is quantitatively immaterial, whereas unauthorized modification of executive payroll bank routing numbers is qualitatively material because it indicates control override.',
        ],
        nonExamples: [
          'Treating ISACA Guidelines as legally binding rules identical to mandatory ITAF Standards while ignoring documented professional judgment.',
          'Allowing an internal IS auditor who reports directly to the CIO to issue an unrestricted independence attestation over IT general controls.',
        ],
        misconception:
          'Candidates often treat **ISACA Guidelines** as optional suggestions that can be ignored casually, or forget that **Standards** are mandatory whereas **Guidelines** explain how to comply and require justification when departed from.',
        dataRows: [
          ['ISACA ITAF Hierarchy', 'Standards = Mandatory · Guidelines = Advisory implementation · Tools/Techniques = Practical aids', 'Confusing advisory Guidelines with mandatory Standards'],
          ['Charter & Reporting Line', 'Approved by Board/Audit Committee · Functional reporting to Audit Committee preserves independence', 'Seeking Audit Charter approval from the CIO or COO'],
          ['Independence vs. Objectivity', 'Independence = Structural freedom from management · Objectivity = Unbiased mental attitude', 'Auditing a control or firewall rule the auditor built months ago'],
        ],
        retrieval: [
          'Who must approve the IT Audit Charter to establish unrestricted organizational authority and independence?',
          'Why can a small dollar error still qualify as material during an IT general controls audit?',
        ],
        transfer:
          'On CISA governance stems, check the reporting line first: **Board/Audit Committee** owns the charter and functional oversight; **CIO** is the auditee, never the final arbiter of scope or independence.',
        check: {
          prompt: 'Which oversight body must formally approve the internal IT assurance charter to preserve organizational independence and unrestricted access across enterprise systems?',
          choices: [
            'Audit Committee',
            'Chief Information Officer executive steering group',
            'Enterprise Change Advisory Board leadership team',
            'Corporate Information Technology operations directorate',
          ],
          answerIndex: 0,
          rationale: 'The Board of Directors or Audit Committee approves the Audit Charter so internal IT audit maintains structural independence and unrestricted access independent of operational IT management.',
        },
      },
      {
        heading: 'Risk-Based Audit Planning, Audit Risk Model (Inherent/Control/Detection Risk) & Compliance vs. Substantive Testing',
        keyTerms: ['risk based audit planning approach', 'inherent control detection risk formula', 'compliance testing control effectiveness', 'substantive testing account balances', 'dual purpose audit testing efficiency'],
        content:
          '**Risk-Based Audit Planning** directs finite audit hours toward business processes and IT assets presenting the highest combined business impact and control vulnerability rather than auditing low-risk systems on a blind calendar rotation. Auditors calibrate fieldwork using the **Audit Risk Model**: `AR = IR × CR × DR`, where **Inherent Risk (IR)** is the natural susceptibility of a process or system to material misstatement assuming zero controls exist, **Control Risk (CR)** is the probability that internal controls fail to prevent or detect an error on a timely basis, and **Detection Risk (DR)** is the probability that the auditor’s own procedures fail to uncover a material misstatement. Because `DR = AR / (IR × CR)`, **Detection Risk is the ONLY component the auditor directly controls**—when Inherent Risk or Control Risk rises, the auditor must lower Detection Risk by expanding substantive sample sizes, shifting testing closer to year-end, and assigning senior specialists. Two complementary testing modes drive fieldwork: **Compliance Testing** (Tests of Controls) verifies whether a control exists and operates consistently over time (e.g., checking whether 60 sampled changes received CAB approval), whereas **Substantive Testing** validates the accuracy, completeness, and dollar integrity of transaction balances and output data (e.g., recalculating interest accruals across 100% of loans).',
        examples: [
          'Solving for Detection Risk: To cap Audit Risk at `0.05` when `IR = 0.80` and `CR = 0.50`, the auditor must hold Detection Risk to `0.05 / (0.80 × 0.50) = 0.125` (12.5%).',
          'Compliance vs. Substantive distinction: Inspecting user provisioning tickets to confirm manager sign-off is **compliance testing**; independently recomputing quarterly commission payouts from raw sales logs is **substantive testing**.',
          'Dual-purpose efficiency: Selecting a sample of wire transfers to simultaneously verify dual-custody approval signatures (compliance) and confirm exact monetary settlement amounts against bank statements (substantive).',
        ],
        nonExamples: [
          'Reducing substantive testing sample sizes after discovering that automated change-control checks failed throughout the audit period (higher CR demands LOWER DR and MORE substantive testing).',
          'Claiming an auditor can directly alter a client’s Inherent Risk by performing additional analytical procedures during fieldwork.',
        ],
        misconception:
          'Candidates often invert the relationship between Control Risk and Detection Risk; when **Control Risk increases**, allowable **Detection Risk MUST decrease**, forcing the auditor to perform *more* substantive testing.',
        dataRows: [
          ['Audit Risk Formula', 'AR = IR × CR × DR  |  DR = AR / (IR × CR)  |  Auditor controls DR directly', 'Claiming higher Control Risk permits higher Detection Risk and smaller samples'],
          ['Compliance Testing', 'Tests whether controls exist and operate effectively (attribute sampling, tickets, logs)', 'Calling transaction balance recalculation a compliance test'],
          ['Substantive Testing', 'Substantiates dollar accuracy and completeness of account balances/data (variable/MUS)', 'Stopping at compliance testing when internal controls are weak or absent'],
        ],
        retrieval: [
          'If target Audit Risk is 5%, Inherent Risk is 100%, and Control Risk is 50%, what is the maximum allowable Detection Risk?',
          'How do Compliance Testing and Substantive Testing differ in objective and sampling method?',
        ],
        transfer:
          'Remember the inverse seesaw: **High IR/CR -> Low DR -> More Substantive Testing**. Check control operation = **Compliance**; verify data/dollar accuracy = **Substantive**.',
        check: {
          prompt: 'If an engagement sets target Audit Risk at 5%, assesses Inherent Risk at 80%, and evaluates Control Risk at 50%, what maximum Detection Risk may the team accept?',
          choices: [
            '12.5%',
            '20.0% based on linear control scaling',
            '40.0% using combined inherent variance',
            '62.5% after applying substantive adjustments',
          ],
          answerIndex: 0,
          rationale: 'Under the Audit Risk Model DR = AR / (IR * CR), dividing 0.05 by (0.80 * 0.50 = 0.40) produces a maximum allowable Detection Risk of 0.125, or 12.5%.',
        },
      },
      {
        heading: 'Audit Sampling — Statistical vs. Non-Statistical, Attribute, Stop-or-Go, Discovery & Variable/MUS Sampling',
        keyTerms: ['statistical versus judgmental sampling', 'attribute sampling compliance rate', 'stop or go low error', 'discovery sampling fraud detection', 'monetary unit sampling mus tainting'],
        content:
          'When testing 100% of records is impractical, auditors choose between **Statistical Sampling** (uses probability theory to select random samples and mathematically quantify sampling risk) and **Non-Statistical / Judgmental Sampling** (relies on auditor experience without quantifiable mathematical precision). For **Compliance Testing** (binary pass/fail attributes), auditors apply three specialized methods: **Fixed-Sample-Size Attribute Sampling** estimates the percentage of control deviations in a population against a Tolerable Deviation Rate; **Stop-or-Go (Sequential) Sampling** minimizes sample size when very few errors are expected by allowing the auditor to halt early if initial samples are clean; and **Discovery Sampling** targets rare, high-impact irregularities such as fraud or severe regulatory breaches where finding even **one** occurrence triggers immediate escalation. For **Substantive Testing** of dollar values, auditors use **Classical Variable Sampling** (estimates mean or difference dollar totals) or **Monetary Unit Sampling (MUS / Probability-Proportional-to-Size)**, where every individual dollar has an equal selection probability so larger balances are automatically more likely to be selected—making MUS ideal for detecting **overstatements** using `n = (Book Value × Reliability Factor) / Tolerable Misstatement` and projecting errors via `Tainting % × Sampling Interval`.',
        examples: [
          'Discovery sampling trigger: Suspecting ghost-employee payroll fraud, an auditor draws a discovery sample calculated to give 95% confidence of uncovering at least one fraudulent record if fraud exceeds 1% of payroll.',
          'MUS sample sizing & projection: Auditing `$4,000,000` in cloud vendor invoices with `RF = 3.0` and `TM = $80,000` yields `n = (4,000,000 × 3.0) / 80,000 = 150` items (`Interval = $26,667`); a `$10,000` invoice audited at `$8,000` has `20%` tainting.',
          'Stop-or-Go efficiency: Testing automated firewall change logs expected to have near-zero exceptions—when the first 40 sampled records show zero errors, the auditor stops testing cleanly without pulling 120 records.',
        ],
        nonExamples: [
          'Applying Monetary Unit Sampling (MUS) to test accounts payable for **understatement** or omitted zero-dollar liabilities—MUS systematically under-selects small or zero balances.',
          'Using judgmental (non-statistical) sampling and then claiming a mathematically proven 95% statistical confidence interval in the audit report.',
        ],
        misconception:
          'Candidates frequently confuse **Stop-or-Go Sampling** (stops early when *very few* errors are expected) with **Discovery Sampling** (aims to find *at least one* critical fraud/compliance failure), or forget that **MUS** excels at **overstatements**, not understatements.',
        dataRows: [
          ['Attribute · Stop-or-Go · Discovery', 'Attribute = Deviation % · Stop-or-Go = Few errors/stop early · Discovery = Find >=1 fraud', 'Selecting Variable Sampling for binary compliance control checks'],
          ['Variable vs. MUS Sampling', 'Variable = Dollar totals (under & overstatements) · MUS = Dollar-weighted (best for overstatements)', 'Using MUS to search for understated or unrecorded zero-balance liabilities'],
          ['MUS Core Formulas', 'n = (BV × RF) / TM  |  Interval = BV / n  |  Projected = Tainting % × Interval (if BV < Interval)', 'Projecting tainting on an item whose Book Value already exceeds the sampling interval'],
        ],
        retrieval: [
          'Why is Monetary Unit Sampling poorly suited for detecting understated liabilities or zero-balance accounts?',
          'When should an IS auditor choose Discovery Sampling instead of Stop-or-Go Sampling?',
        ],
        transfer:
          'Match the audit goal instantly: binary control rate -> **Attribute**; near-zero errors expected -> **Stop-or-Go**; hunt for >=1 fraud -> **Discovery**; test big dollar overstatements -> **MUS**; test understatements -> **Variable**.',
        check: {
          prompt: 'Which statistical method weights selection probability by dollar balance, making it well suited for detecting overstated asset values during substantive testing?',
          choices: [
            'Monetary Unit Sampling',
            'Sequential Stop-or-Go compliance sampling',
            'Fraud-focused Discovery attribute sampling',
            'Judgmental non-statistical block sampling',
          ],
          answerIndex: 0,
          rationale: 'Monetary Unit Sampling (probability-proportional-to-size) gives each dollar an equal chance of selection, naturally concentrating testing on high-value accounts to uncover overstatements.',
        },
      },
      {
        heading: 'Audit Evidence Reliability, CAATs/Generalized Audit Software, Continuous Auditing, CSA & Audit Reporting/Follow-Up',
        keyTerms: ['audit evidence sufficiency reliability hierarchy', 'generalized audit software gas caats', 'continuous auditing scarf cis itf', 'control self assessment csa workshop', 'audit closing conference remediation follow up'],
        content:
          'ISACA standards require audit conclusions to rest on **sufficient** (adequate quantity) and **appropriate/competent** (relevant and reliable quality) **Audit Evidence**. Reliability follows a strict hierarchy: **independent external third-party evidence** (e.g., direct bank confirmations, external SOC 2 Type II reports) and **direct auditor observation or reperformance** rank highest, followed by **system-generated immutable logs from strong controls**, while **oral auditee interviews** rank lowest and must be corroborated. To analyze 100% of large populations quickly without relying on IT staff to write custom scripts, auditors use **Computer-Assisted Audit Techniques (CAATs)**—most commonly **Generalized Audit Software (GAS)** (e.g., ACL/IDEA) to independently run duplicate payment checks, gap/sequence tests, Benford’s Law fraud analytics, and join HR termination files against enabled Active Directory accounts. High-velocity environments deploy **Continuous Auditing** modules embedded in production—such as **Integrated Test Facility (ITF)** (injects dummy test transactions alongside live data, requiring later purge), **System Control Audit Review File (SCARF)**, and **Snapshot/Audit Hooks**. Complementing formal audits, **Control Self-Assessment (CSA)** engages business process owners in facilitated workshops to identify control gaps early—boosting awareness without replacing independent audit assurance. Finally, auditors validate factual accuracy with management at the **Exit/Closing Conference**, issue formal reports with risk-rated recommendations and management action dates, and perform mandatory **Follow-Up** to verify corrective actions were actually implemented.',
        examples: [
          'CAATs/GAS 100% population test: An auditor imports full ERP vendor master files and HR payroll addresses into Generalized Audit Software to flag every vendor sharing a bank routing number or home address with an employee.',
          'Evidence hierarchy decision: An IT manager verbally asserts quarterly firewall reviews occurred; the auditor rates oral representation as weakest evidence and demands independent signed review tickets and timestamped SIEM diffs.',
          'ITF production safeguard: When running test payroll transactions through an Integrated Test Facility in live production, the auditor ensures dummy entity entries are strictly excluded from general ledger postings and tax filings.',
        ],
        nonExamples: [
          'Accepting a Control Self-Assessment (CSA) questionnaire completed by system administrators as a full substitute for an independent IT audit.',
          'Closing an audit engagement permanently upon receiving management’s written promise to fix a high-risk finding without scheduling remediation follow-up verification.',
        ],
        misconception:
          'Candidates often think **Control Self-Assessment (CSA)** eliminates the need for independent internal audits; CSA shifts ownership and speeds risk discovery, but **independent auditors must still verify high-risk controls**.',
        dataRows: [
          ['Evidence Reliability Rank', '1. External 3rd-party & Direct reperformance -> 2. Strong system logs -> 3. Internal docs -> 4. Oral', 'Relying solely on auditee oral assertions without documentary corroboration'],
          ['CAATs & Continuous Audit', 'GAS = Independent 100% data analysis · ITF = Dummy live data · SCARF = Embedded exception log', 'Forgetting to strip ITF dummy test entries from live financial totals'],
          ['CSA & Audit Follow-Up', 'CSA = Facilitated owner workshops (complements audit) · Follow-up verifies real remediation', 'Closing high-risk findings based solely on management commitment dates'],
        ],
        retrieval: [
          'Why does Generalized Audit Software (GAS) strengthen auditor independence when analyzing ERP transaction tables?',
          'What critical operational risk must an auditor manage when deploying an Integrated Test Facility (ITF) in production?',
        ],
        transfer:
          'Rank evidence strictly: **Independent external / auditor reperformance > internal system logs > oral interviews**. Remember **GAS** tests 100% of files independently, **ITF** injects dummy records in live runs, and **Follow-Up** verifies actual remediation.',
        check: {
          prompt: 'Which type of corroborating audit evidence provides the highest inherent reliability when evaluating whether a cloud treasury balance is accurately stated?',
          choices: [
            'Direct third-party confirmation',
            'Oral assurances recorded during management interviews',
            'Unreviewed spreadsheet summaries prepared by accounting clerks',
            'Self-reported questionnaire responses from system administrators',
          ],
          answerIndex: 0,
          rationale: 'Written confirmation obtained directly from an independent external third party (such as a depository bank) is insulated from internal manipulation and ranks at the top of the reliability hierarchy.',
        },
      },
      {
        heading: 'IT Governance — COBIT, IT Steering Committee, Enterprise Architecture, IT Balanced Scorecard, SoD & Third-Party Governance',
        keyTerms: ['cobit 2019 governance management separation', 'it steering committee executive alignment', 'enterprise architecture togaf zachman', 'it balanced scorecard four perspectives', 'segregation of duties compensating controls'],
        content:
          '**Enterprise Governance of IT (EGIT)** ensures technology investments deliver stakeholder value while controlling risk and optimizing resources. **COBIT 2019** separates **Governance** (Board/executive **EDM — Evaluate, Direct, and Monitor**) from **Management** (**APO, BAI, DSS, MEA — Align/Plan/Organize, Build/Acquire/Implement, Deliver/Service/Support, Monitor/Evaluate/Assess**). An executive **IT Steering Committee**—chaired by senior business leadership alongside the CIO, CFO, and business unit heads—translates corporate strategy into prioritized IT portfolios, approves major budgets, and resolves cross-departmental conflicts. **Enterprise Architecture (EA)** (such as TOGAF or Zachman) maps business, data, application, and technology layers to eliminate redundant silos, while the **IT Balanced Scorecard (IT BSC)** tracks balanced performance across four dimensions: **Corporate Contribution, User Orientation, Operational Excellence, and Future Orientation** (preventing over-fixation on short-term cost alone). A cornerstone internal control audited by every CISA is **Segregation of Duties (SoD)**—splitting **Custody, Authorization, Recording, and Verification** (and separating developers, database administrators, change migrators, and security administrators) so no single person can commit and conceal fraud (`n` functions yield `n(n-1)/2` potential conflict pairs). Where small IT shops cannot separate duties fully, auditors verify **Compensating Controls** such as independent supervisory log review, dual control, and automated reconciliation. Finally, **Third-Party Governance** enforces due diligence, measurable SLAs, right-to-audit clauses, and **SOC 1 / SOC 2 Type II** review over outsourced IT vendors.',
        examples: [
          'SoD violation & compensating control: In a 4-person IT department where one lead administrator must hold both database admin and system operator rights, the auditor requires immutable privileged logs reviewed weekly by an independent security manager.',
          'IT Steering Committee mission: Reviewing three competing $2M ERP proposals against corporate expansion goals and deferring a lower-ROI project so capital aligns with strategic priorities.',
          'COBIT separation check: Board directors set risk appetite and monitor portfolio outcomes (EDM governance), whereas the CIO executes daily service delivery and incident workflows (DSS management).',
        ],
        nonExamples: [
          'Allowing application programmers to promote their own unreviewed source code directly into live production servers without an independent change migrator.',
          'Assuming that outsourcing payroll processing to a third-party SaaS provider transfers governance accountability away from executive management.',
        ],
        misconception:
          'Candidates often think a small organization with an unavoidable **Segregation of Duties** conflict automatically fails an audit with no remedy; the CISA standard answer is implementing strong **Compensating Controls** (independent log monitoring, supervisory review, and transaction reconciliations).',
        dataRows: [
          ['COBIT Governance vs. Mgmt', 'Governance = EDM (Board: Evaluate, Direct, Monitor) · Management = APO, BAI, DSS, MEA', 'Assigning daily operational patching (DSS) to the Board Governance domain'],
          ['IT Steering Committee & BSC', 'Steering Committee aligns IT portfolio with business · IT BSC balances 4 perspectives', 'Measuring IT governance success exclusively by lowest annual infrastructure spend'],
          ['SoD & Compensating Controls', 'Split Dev / Prod Migration / Ops / Security · Small shop -> Independent log review + audit trails', 'Allowing programmers direct write access to production data or libraries'],
        ],
        retrieval: [
          'Which compensating controls should an IS auditor recommend when headcount prevents full Segregation of Duties in a small IT team?',
          'How does COBIT distinguish Governance (EDM) responsibilities from Management responsibilities?',
        ],
        transfer:
          'Anchor three governance checks: **IT Steering Committee** = strategic alignment; **COBIT EDM** = Board governance vs. APO/BAI/DSS/MEA management; **SoD conflict in small team** -> **Compensating Controls** (independent log/supervisory review).',
        check: {
          prompt: 'When a small enterprise cannot fully separate developer and production operator duties due to limited staffing, what safeguard should the IS auditor recommend first?',
          choices: [
            'Compensating controls',
            'Eliminating formal change management approvals',
            'Granting universal shared administrator credentials',
            'Suspending periodic independent security audits',
          ],
          answerIndex: 0,
          rationale: 'When headcount prevents strict Segregation of Duties, compensating controls—such as independent review of immutable audit logs, dual-custody sign-offs, and automated transaction reconciliations—mitigate override risk.',
        },
      },
    ],
  },
  {
    unit: 2,
    title: 'Chapter 2: Information Systems Acquisition, Development & Implementation',
    summary:
      'Audit IT business cases, feasibility studies, benefit realization, portfolio governance, and Earned Value Management (CPI, SPI, EAC); evaluate Waterfall, Agile/Scrum, DevSecOps, Prototyping, and vendor RFP/escrow selections; verify automated application controls across input, processing, and output stages; assess unit, integration, system, regression, performance, UAT, parallel, and sociability testing; and audit direct, parallel, pilot, and phased implementations alongside data migration validation and Post-Implementation Reviews (PIR).',
    sections: [
      {
        heading: 'Business Case, Feasibility Study, Benefit Realization, Portfolio Management & Project Risk/EVM',
        keyTerms: ['business case feasibility study', 'benefit realization post project value', 'earned value management cpi spi eac', 'critical path method float slack', 'project governance scope creep control'],
        content:
          'Effective IT acquisition begins before a single line of code is written. A rigorous **Feasibility Study** evaluates technical, economic (ROI, NPV, payback), operational, schedule, and legal viability, feeding a formal **Business Case** that justifies capital allocation to the IT Steering Committee. Because projects frequently deliver software on time yet fail to produce promised financial gains, **Benefit Realization Management** tracks whether projected cost savings, cycle-time reductions, or revenue targets actually materialize after go-live. Across the project portfolio, auditors inspect formal **Scope Change Control** (preventing unapproved scope creep), **Critical Path Method (CPM)** schedules (identifying zero-float bottleneck tasks where any delay shifts the final launch date), and **Earned Value Management (EVM)** metrics for objective cost and schedule health: **CPI = EV / AC** (`< 1.0` means over budget), **SPI = EV / PV** (`< 1.0` means behind schedule), **CV = EV − AC**, **SV = EV − PV**, and **EAC = BAC / CPI** (projected total cost at current spending efficiency). When auditing troubled IT programs, IS auditors verify that management intervenes early whenever CPI or SPI trends below 1.0 rather than relying on optimistic verbal status updates.',
        examples: [
          'EVM overrun calculation: On a `$1,000,000` ERP upgrade (`BAC`), the team completes `$400,000` of earned work (`EV`) while spending `$500,000` (`AC`) against `$450,000` planned (`PV`), yielding `CPI = 0.80` (over budget), `SPI = 0.89` (behind schedule), and `EAC = $1,000,000 / 0.80 = $1,250,000`.',
          'Feasibility vs. Benefit Realization: The feasibility study validates whether a cloud billing migration is technically and financially sound upfront, whereas benefit realization verifies 9 months post-launch whether invoice cycle times actually dropped by 30%.',
          'Critical path auditing: Confirming that a 2-week delay on a non-critical training guide (4 weeks float) does not delay go-live, whereas a 3-day slip in core database schema migration (zero float) threatens the release date.',
        ],
        nonExamples: [
          'Treating a project with `EV = $300k` and `AC = $400k` (`CPI = 0.75`) as healthy simply because total spend is still below the `$900k` total budget.',
          'Allowing project managers to approve major scope expansions informally via email without updating the business case, cost baseline, or Steering Committee sign-off.',
        ],
        misconception:
          'Candidates often invert the EVM numerators and denominators; **Earned Value (EV)** ALWAYS sits in the numerator for both **CPI (`EV / AC`)** and **SPI (`EV / PV`)**, and values **below 1.0** signal unfavorable overruns or delays.',
        dataRows: [
          ['EVM Core Ratios', 'CPI = EV/AC (<1 over budget) · SPI = EV/PV (<1 behind schedule) · EAC = BAC/CPI', 'Putting AC or PV in the numerator or misreading CPI < 1.0 as under budget'],
          ['Feasibility & Business Case', 'Evaluate Technical, Economic, Operational, Schedule & Legal feasibility before funding', 'Skipping economic ROI/TCO validation and jumping directly into vendor contracting'],
          ['Benefit Realization & CPM', 'Track actual post-launch business value · Zero-float Critical Path tasks control end date', 'Equating on-time software delivery with confirmed business benefit realization'],
        ],
        retrieval: [
          'If an IT project has `BAC = $800,000`, `EV = $200,000`, and `AC = $250,000`, what are its CPI and forecasted EAC?',
          'Why must an IS auditor review Benefit Realization months after a project completes on time and on budget?',
        ],
        transfer:
          'EVM quick check: **EV is always on top** (`CPI = EV/AC`, `SPI = EV/PV`); `< 1.0` = Bad, `> 1.0` = Good; `EAC = BAC / CPI`. Zero-float tasks = **Critical Path**.',
        check: {
          prompt: 'An ERP implementation has a Budget at Completion of $1,000,000, Earned Value of $400,000, and Actual Cost of $500,000. Assuming current cost efficiency continues, what is the Estimate at Completion?',
          choices: [
            '$1,250,000',
            '$1,100,000 after adding current variance',
            '$1,400,000 using linear burn projection',
            '$1,500,000 assuming zero remaining efficiency',
          ],
          answerIndex: 0,
          rationale: 'First compute CPI = EV / AC = $400,000 / $500,000 = 0.80; then compute EAC = BAC / CPI = $1,000,000 / 0.80 = $1,250,000.',
        },
      },
      {
        heading: 'SDLC Methodologies — Waterfall, Agile/Scrum, DevSecOps, Prototyping & Vendor RFP/Escrow Selection',
        keyTerms: ['waterfall versus agile scrum governance', 'devsecops automated pipeline security gates', 'prototyping requirements risk control', 'vendor rfp weighted evaluation scoring', 'software source code escrow agreement'],
        content:
          'IS auditors adapt control checks to the chosen **Software Development Lifecycle (SDLC)**. Traditional **Waterfall** enforces sequential phase gates (Requirements -> Design -> Build -> Test -> Deploy -> Maintain) with heavy upfront documentation, suited to stable regulatory requirements but slow to absorb change. **Agile / Scrum** delivers working increments in short time-boxed sprints (Product Backlog, Sprint Planning, Daily Stand-up, Sprint Review, Retrospective), accelerating feedback while requiring auditors to watch for weak documentation, skipped security sign-offs, and informal scope drift. **DevSecOps** embeds automated security testing, Infrastructure-as-Code policy checks, and separation of duties directly into CI/CD pipelines so developers cannot push unreviewed code into production. **Prototyping / Rapid Application Development (RAD)** validates ambiguous user interfaces early, yet carries a classic CISA audit hazard: management rushing an insecure, unhardened prototype directly into production without full security testing or documentation. When buying third-party software instead of building in-house, auditors verify a transparent **Request for Proposal (RFP)** evaluated via pre-weighted objective criteria, independent vendor financial viability checks, contractual SLAs, and a **Software Source-Code Escrow Agreement** (with periodic verification that escrowed code actually compiles) protecting the buyer if a critical proprietary vendor goes bankrupt or abandons support.',
        examples: [
          'Prototyping audit red flag: Discovering that a quick loan-origination UI prototype built for executive demos was connected directly to live customer databases without input validation, logging, or security architecture review.',
          'Source-code escrow verification: Confirming not only that a signed escrow contract exists with a neutral third-party agent, but that updated source code and build scripts are deposited and compilation-tested after every major vendor release.',
          'DevSecOps segregation control: Enforcing branch protection rules requiring independent peer code review, passing SAST/SCA gates, and automated deployment via service accounts rather than developer production SSH keys.',
        ],
        nonExamples: [
          'Allowing a single vendor’s sales representative to draft the enterprise RFP evaluation weights before issuing bids to competing suppliers.',
          'Treating Agile’s preference for working software over comprehensive documentation as justification for omitting audit trails, security requirements, and change approvals.',
        ],
        misconception:
          'Candidates often assume signing a **Source-Code Escrow Agreement** guarantees continuity by itself; auditors must verify that the escrow deposit is **regularly updated** with current release versions, documentation, and verified build dependencies.',
        dataRows: [
          ['Waterfall vs. Agile/DevSecOps', 'Waterfall = Rigid phase gates · Agile = Iterative sprints · DevSecOps = Automated CI/CD gates', 'Assuming Agile eliminates change approvals, traceability, or security testing'],
          ['Prototyping Audit Hazard', 'Great for clarifying UI requirements · High risk of pushing unhardened prototype into production', 'Deploying an untested demonstration prototype directly into live operations'],
          ['Vendor RFP & Code Escrow', 'Weighted RFP criteria set BEFORE bids · Escrow protects against vendor bankruptcy/abandonment', 'Signing an escrow contract without verifying periodic code updates and compilability'],
        ],
        retrieval: [
          'What is the biggest internal control hazard an IS auditor looks for when an organization adopts Rapid Prototyping?',
          'Why is an outdated Source-Code Escrow deposit almost as risky as having no escrow agreement at all?',
        ],
        transfer:
          'SDLC audit triggers: **Prototyping** -> risk of promoting unhardened prototype to prod; **Agile** -> watch documentation & security backlog gates; **Custom vendor buyout/bankruptcy risk** -> **Verified Source-Code Escrow**.',
        check: {
          prompt: 'Which contractual safeguard best protects an enterprise purchasing mission-critical proprietary software from a small vendor against the risk of vendor insolvency or discontinued support?',
          choices: [
            'Source-code escrow',
            'Informal vendor verbal support commitments',
            'Accelerated single-bid purchasing waivers',
            'Shared administrative root credential vaults',
          ],
          answerIndex: 0,
          rationale: 'A software source-code escrow agreement places verified source code, documentation, and build artifacts with a neutral third party for release to the buyer if the vendor goes bankrupt or ceases support.',
        },
      },
      {
        heading: 'Application Controls — Input Validation/Check Digits/Batch Totals, Processing Controls & Output Reconciliation',
        keyTerms: ['input validation edit checks', 'check digit transposition detection', 'batch control hash record totals', 'run to run processing controls', 'output reconciliation distribution security'],
        content:
          'Unlike IT General Controls (ITGCs) that span entire platforms, **Application Controls** are embedded inside specific business software to guarantee transaction **completeness, accuracy, validity, and authorization** across three stages: **Input**, **Processing**, and **Output**. **Input Controls** stop bad data at entry via field **Edit Checks**: **Format/Alphanumeric Check** (dates, ZIP codes), **Range/Limit Check** (rejecting an hourly wage above `$250` or age `< 18`), **Reasonableness Check** (comparing payroll hours against department norms), **Existence/Table Lookup** (verifying a vendor ID exists in the master file), **Completeness Check** (blocking blank mandatory fields), **Sequence Check** (catching skipped check numbers), and **Check Digit** (an appended mathematical digit such as Mod-10/Luhn that catches single-digit transcription and adjacent transposition errors). For batch files, three **Batch Control Totals** verify completeness: **Financial/Control Total** (sum of dollar amounts), **Record Count** (number of items), and **Hash Total** (sum of a non-monetary identifier like account numbers—meaningless financially, yet catches dropped or altered records!). **Processing Controls** preserve integrity mid-stream using **Run-to-Run Totals** (matching output totals from Job A to input totals of Job B), automated file header/trailer label checks, and **Exception Reports** requiring timely follow-up. **Output Controls** reconcile final totals back to input control logs, secure sensitive print/export reports, and enforce formal retention and disposal.',
        examples: [
          'Hash Total vs. Financial Total: Summing three vendor IDs (`1045 + 2030 + 3015 = 6090`) creates a **Hash Total** verifying no vendor ID was altered or omitted in transmission, whereas summing invoice amounts creates a **Financial Control Total**.',
          'Check Digit error catch: A clerk accidentally transposes customer ID `4782-5` into `4872-5`; the application’s automated Mod-10 check-digit routine immediately rejects the input before database posting.',
          'Run-to-run processing check: Confirming that the closing balance of `1,000` records (`$500,000`) exiting the overnight billing interface equals the exact opening total entering the general ledger posting batch.',
        ],
        nonExamples: [
          'Using a Limit Check to detect whether a clerk swapped two adjacent digits in a valid 10-digit account number—a Check Digit or Table Lookup is required.',
          'Generating nightly exception reports of rejected payment records without assigning an independent reviewer to investigate and clear every exception.',
        ],
        misconception:
          'Candidates frequently confuse a **Limit Check** (tests against a single upper *or* lower bound, e.g., `<= $10,000`) with a **Range Check** (tests between *both* a lower and upper bound, e.g., `1 to 12`), or confuse a **Hash Total** (non-monetary ID sum) with a cryptographic hash.',
        dataRows: [
          ['Input Edit Checks', 'Range (min–max) · Limit (one bound) · Check Digit (transposition) · Existence (master lookup)', 'Picking a Range Check to catch transposed account digits instead of a Check Digit'],
          ['Batch Control Totals', 'Financial Total (dollars) · Record Count (rows) · Hash Total (sum of non-financial IDs)', 'Confusing an application batch Hash Total with SHA-256 cryptographic hashing'],
          ['Processing & Output Controls', 'Run-to-Run Totals · File Header/Trailer checks · Exception clearance · Output reconciliation', 'Ignoring uncleared suspense/exception queues after batch processing completes'],
        ],
        retrieval: [
          'How does a Hash Total differ from a Financial Control Total during batch data transmission?',
          'Which automated input edit check specifically detects accidental transposition of digits inside an account number?',
        ],
        transfer:
          'Application control map: single bound -> **Limit**; min & max -> **Range**; transposed ID digits -> **Check Digit**; sum of account numbers -> **Hash Total**; step-to-step batch matching -> **Run-to-Run Totals**.',
        check: {
          prompt: 'During batch payroll transmission, an application sums all employee identification numbers prior to transfer and compares that sum upon receipt to detect dropped or altered records. Which control is operating?',
          choices: [
            'Hash total',
            'Financial monetary control total',
            'Automated limit threshold check',
            'Table existence lookup validation',
          ],
          answerIndex: 0,
          rationale: 'A hash total sums a non-monetary numeric field such as employee or account IDs; while financially meaningless, any mismatch between sender and receiver immediately flags missing or altered records.',
        },
      },
      {
        heading: 'Testing & Quality Assurance — Unit, Integration, System, Regression, Performance, UAT & Parallel/Sociability Testing',
        keyTerms: ['unit integration system regression testing', 'user acceptance testing uat sign off', 'parallel sociability interface testing', 'alpha beta stress load testing', 'test data sanitization segregation'],
        content:
          'IS auditors review testing artifacts to confirm defects are eliminated before business operations depend on new software. Testing progresses systematically from micro to macro: **Unit Testing** (white-box verification of individual code modules by developers), **Integration/Interface Testing** (verifying data handoffs across connected modules), **System Testing** (end-to-end black-box testing of functional and security requirements), **Regression Testing** (re-running prior test suites after patches or upgrades to prove unchanged features were not broken), **Performance / Load / Stress Testing** (measuring throughput under normal peaks vs. breaking-point extremes), **Sociability Testing** (confirming a new or modified system coexists peacefully with existing applications on shared infrastructure without degrading them), **Parallel Testing** (processing identical real inputs through both legacy and new systems to confirm matching outputs), and **User Acceptance Testing (UAT)**—the crucial gate where **business end users** (NOT developers or IT auditors) verify business requirements and provide formal sign-off prior to production release. Crucially, auditors forbid copying live, unmasked **Production PII/PHI data** into unsecured test environments—requiring synthetic or statically masked test datasets and strict segregation between development, QA/test, and production libraries.',
        examples: [
          'Regression testing audit check: After applying a tax-table hotfix to an ERP module, the auditor verifies automated regression test logs proving unrelated accounts-payable and inventory calculations still pass.',
          'Sociability testing scenario: Before installing a high-memory analytics service onto a shared production Linux host, engineers run sociability tests ensuring neighboring payment daemons suffer zero latency or port conflicts.',
          'UAT independence rule: An IS auditor flags a governance finding when IT developers signed the UAT completion certificate themselves instead of obtaining documented approval from the Accounts Receivable business owner.',
        ],
        nonExamples: [
          'Allowing developers to sign off on User Acceptance Testing (UAT) on behalf of busy business users to hit a quarterly launch deadline.',
          'Cloning live unmasked customer Social Security numbers into a shared developer sandbox to make integration testing easier.',
        ],
        misconception:
          'Candidates frequently mix up **Regression Testing** (verifying a patch did not break *existing* features in the same app) with **Sociability Testing** (verifying a new system does not disrupt *other* co-resident applications on shared infrastructure).',
        dataRows: [
          ['Unit -> Integration -> System', 'Unit (module, white-box) · Integration (interfaces) · System (full end-to-end black-box)', 'Expecting Unit Testing alone to catch cross-system API schema mismatches'],
          ['Regression vs. Sociability', 'Regression = Patch broke no old features · Sociability = Coexists cleanly with neighboring apps', 'Swapping Regression Testing for Sociability Testing after a code fix'],
          ['UAT & Test Data Hygiene', 'Business end users MUST execute & sign UAT · Never place unmasked prod PII in test tiers', 'Permitting programmers to sign UAT or copy live unmasked customer data to dev'],
        ],
        retrieval: [
          'Who must execute and formally sign off on User Acceptance Testing (UAT) before go-live, and why?',
          'How does Sociability Testing differ from Regression Testing and Parallel Testing?',
        ],
        transfer:
          'Test picker: code patch broke old logic? -> **Regression**; new app disrupts neighbor apps? -> **Sociability**; compare legacy vs. new outputs? -> **Parallel**; business approves go-live? -> **UAT** (never developers!).',
        check: {
          prompt: 'Which assurance test specifically verifies that a newly updated application does not degrade performance or disrupt other applications sharing the same production platform?',
          choices: [
            'Sociability testing',
            'White-box module unit testing',
            'Business user acceptance testing',
            'Static source code analysis testing',
          ],
          answerIndex: 0,
          rationale: 'Sociability testing confirms that a new or modified system operates harmoniously alongside other existing applications sharing the same infrastructure without causing conflicts or resource degradation.',
        },
      },
      {
        heading: 'System Implementation — Direct Cutover, Parallel, Pilot, Phased Rollout, Data Conversion Validation & PIR',
        keyTerms: ['direct cutover parallel pilot phased', 'data conversion reconciliation sign off', 'fallback rollback contingency plan', 'post implementation review pir', 'certification versus accreditation sign off'],
        content:
          'Selecting a go-live **Changeover Strategy** balances risk against cost: **Direct Cutover (Abrupt/Plunge)** switches off the legacy system and activates the new system overnight—lowest operating cost, yet highest catastrophic risk because no immediate fallback exists; **Parallel Operation** runs both legacy and new systems simultaneously on live data until outputs reconcile—safest rollback option, yet most expensive in compute and double staff effort; **Pilot Implementation** launches the full new system at a single branch or business unit first to contain blast radius before enterprise rollout; and **Phased Implementation** deploys modular components sequentially (e.g., General Ledger first, then Payroll). Before go-live, auditors require a tested **Fallback/Rollback Plan**, formal **Certification** (technical verification of security controls) and **Accreditation** (senior management’s formal acceptance of residual risk to operate), and 100% **Data Conversion Reconciliation** (comparing record counts, control totals, and hash totals between legacy exports and newly loaded target tables—with business owner sign-off). Finally, once the system stabilizes in production (typically 3–6 months post-launch), an independent **Post-Implementation Review (PIR)** evaluates whether business case benefits were realized, user requirements were met, controls operate effectively, and project lessons learned are captured.',
        examples: [
          'Parallel vs. Direct cutover choice: A regional bank replacing its core demand-deposit ledger selects **Parallel Operation** for two full monthly statement cycles so every customer balance reconciles before retiring the mainframe.',
          'Data conversion audit check: Comparing legacy ERP open-invoice count (`42,850` rows, `$18,420,500.00`) against the newly migrated cloud ERP table and requiring written Finance Controller sign-off on zero variance before cutover.',
          'PIR timing and scope: Conducting a Post-Implementation Review four months after go-live—long enough for real operational transaction data to prove whether ROI targets and application controls succeeded.',
        ],
        nonExamples: [
          'Conducting a Post-Implementation Review (PIR) on day one before any real production cycles have completed to evaluate benefit realization.',
          'Using Direct Cutover for a mission-critical hospital EHR migration without a tested rollback plan or prior parallel validation.',
        ],
        misconception:
          'Candidates often confuse **Certification** (objective technical evaluation of how well a system meets security specs) with **Accreditation** (management’s formal executive authorization accepting residual risk and approving production operation).',
        dataRows: [
          ['Four Changeover Modes', 'Parallel (safest/costliest) · Direct (cheapest/riskiest) · Pilot (1 site) · Phased (by module)', 'Choosing Direct Cutover for high-risk core financial ledgers without rollback'],
          ['Data Migration Validation', 'Reconcile 100% record counts, dollar totals & hash totals + obtain business owner sign-off', 'Spot-checking only 5 migrated records before shutting down the legacy database'],
          ['Cert/Accreditation & PIR', 'Certification = Technical eval · Accreditation = Mgmt approval · PIR = 3-6m value & control check', 'Running a PIR immediately on launch day before operational benefits materialize'],
        ],
        retrieval: [
          'Why is a Post-Implementation Review (PIR) scheduled months after system stabilization rather than on the day of go-live?',
          'How do Pilot Implementation and Phased Implementation reduce risk differently compared to Direct Cutover?',
        ],
        transfer:
          'Go-live cheat-sheet: Safest -> **Parallel**; Riskiest -> **Direct Cutover**; One branch first -> **Pilot**; Module-by-module -> **Phased**; Technical check -> **Certification**; Executive sign-off -> **Accreditation**; Post-stabilization value check -> **PIR**.',
        check: {
          prompt: 'Which formal go-live governance step represents executive management officially accepting residual operational risk and authorizing a newly certified system to enter production?',
          choices: [
            'Accreditation',
            'Technical vulnerability certification',
            'Automated regression verification',
            'Legacy data conversion balancing',
          ],
          answerIndex: 0,
          rationale: 'Accreditation is senior management formal authorization permitting an information system to operate in production based on explicit acceptance of residual risk following technical certification.',
        },
      },
    ],
  },
  {
    unit: 3,
    title: 'Chapter 3: Information Systems Operations & Business Resilience',
    summary:
      'Audit ITIL service management across incident, problem, change, emergency change, release, CMDB, and SLA governance; examine hardware, OS, database normalization, ACID/concurrency, virtualization, and cloud operations; verify capacity, performance, job scheduling, log monitoring, and automated patching; validate full, incremental, and differential backup schedules, 3-2-1 vaulting, and restore tests; and audit BCDR readiness from BIA and MTD/RTO/RPO/WRT to site selection and testing.',
    sections: [
      {
        heading: 'IT Service Management (ITIL) — Incident, Problem, Change, Emergency Change, Release & CMDB + SLAs',
        keyTerms: ['incident versus problem root cause', 'normal standard emergency change cab', 'emergency change retroactive approval', 'configuration management database cmdb', 'service level agreement sla auditing'],
        content:
          'Sound **IT Service Management (ITIL)** keeps production stable and auditable. Auditors strictly separate **Incident Management** (restoring normal service as fast as possible via workarounds to minimize business outage) from **Problem Management** (investigating underlying **root causes** of recurring incidents to deploy permanent fixes and prevent recurrence). **Change Management** is one of the highest-impact IT General Controls: **Standard Changes** are pre-authorized, low-risk routine tasks; **Normal Changes** require documented testing, rollback plans, and **Change Advisory Board (CAB)** approval before deployment; and **Emergency Changes** bypass normal scheduling to stop critical outages or active attacks via an **Emergency CAB (eCAB)**—yet CISA auditors MUST verify strict **retroactive documentation, formal post-implementation approval, and audit-log reconciliation** so emergency channels are never abused to smuggle unauthorized code into production! **Release Management** packages tested builds into production while preserving separation between developers and deployment migrators. Underpinning all workflows, the **Configuration Management Database (CMDB)** tracks every hardware, software, and cloud **Configuration Item (CI)** and its dependency map, while **Service Level Agreements (SLAs)** define measurable uptime, response, and remediation metrics audited against independent telemetry rather than vendor self-reports.',
        examples: [
          'Incident vs. Problem audit check: Restarting a hung payment gateway within 8 minutes satisfies **Incident Management**, while performing a forensic memory-leak investigation to eliminate weekly crashes satisfies **Problem Management**.',
          'Emergency Change audit test: Pulling 100% of emergency production pushes from system logs over the past quarter and verifying every single one has an eCAB ticket, documented business justification, and post-change peer review.',
          'CMDB accuracy check: Reconciling automated network discovery scans against CMDB entries to uncover rogue shadow servers running unpatched services outside change control.',
        ],
        nonExamples: [
          'Closing an emergency firewall modification permanently without post-implementation approval, testing verification, or documentation because the crisis was already resolved.',
          'Allowing the Service Desk to classify recurring weekly database outages solely as isolated incidents without opening a root-cause Problem ticket.',
        ],
        misconception:
          'Candidates often think **Emergency Changes** are exempt from formal approval and audit trails; in reality, emergency changes only defer *pre-implementation* CAB scheduling—they ALWAYS require **prompt retroactive documentation, testing validation, and post-facto approval**.',
        dataRows: [
          ['Incident vs. Problem Mgmt', 'Incident = Restore service quickly (workaround) · Problem = Eliminate underlying root cause', 'Treating Incident Management as permanent root-cause elimination'],
          ['Change & Emergency Change', 'Normal = Pre-CAB + test + rollback · Emergency = Expedited eCAB + mandatory retroactive audit', 'Skipping post-implementation review and approval after an emergency change'],
          ['CMDB & SLA Assurance', 'CMDB maps assets & dependencies · Audit SLAs using independent metrics, not vendor claims', 'Accepting vendor self-reported SLA uptime charts without independent verification'],
        ],
        retrieval: [
          'What is the auditor’s primary concern when reviewing Emergency Changes deployed over the past year?',
          'How do Incident Management and Problem Management differ in primary objective?',
        ],
        transfer:
          'ITIL audit decoder: Fast restore -> **Incident**; Root cause -> **Problem**; Expedited crisis fix -> **Emergency Change** (MUST verify retroactive approval & logs!); Dependency inventory -> **CMDB**.',
        check: {
          prompt: 'When auditing expedited modifications deployed during a midnight production outage, which control verification is most critical to prevent unauthorized code bypasses?',
          choices: [
            'Retroactive approval review',
            'Canceling formal incident response logging',
            'Granting developers permanent root privileges',
            'Disabling automated configuration database scans',
          ],
          answerIndex: 0,
          rationale: 'Because emergency changes bypass standard pre-change scheduling, verifying prompt retroactive documentation, independent review, and formal approval prevents abuse of the emergency channel.',
        },
      },
      {
        heading: 'Hardware, OS, Database Normalization/ACID/Concurrency, Virtualization & Cloud Operations Auditing',
        keyTerms: ['database normalization 1nf 2nf 3nf', 'acid atomicity consistency isolation durability', 'database concurrency locking deadlock', 'os hardening least functionality', 'virtualization hypervisor cloud ops audit'],
        content:
          'Technical infrastructure audits confirm that hardware, operating systems, databases, and virtual/cloud stacks uphold confidentiality, integrity, and availability. At the **OS and Hardware** layer, auditors check **CIS Benchmark hardening**, removal of default accounts and unused ports (**least functionality**), BIOS/UEFI secure boot, RAID storage redundancy, and restricted root/SYSTEM privileges. At the **Relational Database** layer, auditors evaluate **Normalization** (1NF eliminates repeating groups; 2NF removes partial dependencies; **3NF** eliminates transitive dependencies—reducing redundancy and update/delete anomalies, while recognizing intentional **Denormalization** is sometimes used in read-heavy analytics warehouses for speed). Every financial database must enforce **ACID** transaction properties: **Atomicity** (all-or-nothing rollback on failure), **Consistency** (preserves integrity rules/foreign keys), **Isolation** (concurrent transactions do not corrupt each other via record/row locking and **Deadlock** detection), and **Durability** (committed transactions survive power crashes via write-ahead redo logs). In **Virtualization and Cloud Operations**, auditors inspect Type 1 hypervisor patching, strict virtual switch/VLAN isolation, prevention of **VM Sprawl** (untracked zombie VMs missing patches), encrypted snapshots, and **Shared Responsibility** alignment with cloud providers.',
        examples: [
          'ACID Atomicity failure check: During a wire transfer debiting Account A and crediting Account B, a power loss halfway through triggers an automatic rollback so money is neither duplicated nor vanished.',
          '3NF vs. Denormalization judgment: Confirming an online banking OLTP ledger is normalized to 3NF to prevent update anomalies, while accepting controlled denormalization in a read-only BI reporting mart for query speed.',
          'VM Sprawl audit finding: Discovering 38 dormant virtual machines cloned from an unpatched OS template 14 months earlier that were absent from both the CMDB and vulnerability scanner inventory.',
        ],
        nonExamples: [
          'Assuming database normalization speeds up complex analytical reporting queries—normalization optimizes write integrity and cuts redundancy, whereas denormalization speeds read-heavy analytics.',
          'Permitting database administrators (DBAs) to alter or delete their own audit-trail logs without forwarding logs to an independent immutable SIEM.',
        ],
        misconception:
          'Candidates often think **Normalization** always improves query read performance; in fact, normalization **reduces data redundancy and update anomalies** (requiring more table joins on reads), whereas controlled **Denormalization** improves read speed.',
        dataRows: [
          ['Normalization vs. Denorm', '3NF = Cuts redundancy & update/delete anomalies (OLTP) · Denorm = Faster reads (Data Warehouse)', 'Claiming 3NF eliminates SQL joins or speeds up large analytical read queries'],
          ['ACID & Concurrency', 'Atomicity (all/none) · Consistency · Isolation (locks prevent dirty reads) · Durability (commit logs)', 'Confusing Atomicity (all-or-nothing) with Isolation (concurrent lock separation)'],
          ['OS & Virtualization Audit', 'CIS hardening · Least functionality · Patch Type 1 hypervisor · Curb VM Sprawl via CMDB', 'Leaving default vendor credentials or untracked dormant VM templates online'],
        ],
        retrieval: [
          'Which ACID property guarantees that a partially completed multi-step financial transfer rolls back cleanly after a mid-transaction server crash?',
          'Why does uncontrolled VM Sprawl create a major audit vulnerability in virtualized datacenters?',
        ],
        transfer:
          'Tech stack anchors: **3NF** = integrity & no redundancy; **Atomicity** = all-or-nothing; **Isolation** = concurrency locks; **Durability** = survives crash; **VM Sprawl** = unpatched zombie hosts.',
        check: {
          prompt: 'Which database transaction guarantee ensures that a two-step funds transfer either completes both the debit and credit fully or rolls back completely if a server crashes mid-process?',
          choices: [
            'Atomicity',
            'Third normal form schema reduction',
            'Concurrent read-lock isolation control',
            'Controlled analytical denormalization',
          ],
          answerIndex: 0,
          rationale: 'Atomicity enforces an all-or-nothing transaction boundary so that any failure mid-execution triggers an automatic rollback, leaving the database untouched rather than partially updated.',
        },
      },
      {
        heading: 'Capacity, Performance, Job Scheduling, Log Monitoring & Automated Patch/Endpoint Management',
        keyTerms: ['capacity planning threshold forecasting', 'mtbf mttr availability formula', 'automated batch job scheduling controls', 'immutable centralized siem logging', 'risk based patch endpoint management'],
        content:
          'Proactive operational controls prevent outages before users feel them. **Capacity Management** monitors CPU, memory, disk I/O, network bandwidth, and cloud API quotas against growth forecasts so infrastructure scales smoothly before hitting saturation thresholds. Hardware and service reliability is quantified using **Availability = MTBF / (MTBF + MTTR)**, where **MTBF** (Mean Time Between Failures) measures reliability and **MTTR** (Mean Time To Repair) measures recovery speed—demonstrating why cutting repair time raises uptime rapidly. High-volume enterprises rely on **Automated Job Scheduling Software** to run overnight billing, payroll, and ETL batches in strict dependency order; CISA auditors inspect access controls over job schedules (preventing operators from altering job parameters or rerunning payroll batches secretly), automated abend/failure alerts, and **Job Accounting Logs** reconciling every run. For **Log Monitoring**, auditors verify **NTP time synchronization**, centralized forwarding to write-once **SIEM** storage (so compromised admins cannot scrub local logs), and active alert triage. Finally, **Patch and Endpoint Management** follows a risk-based cadence: inventorying assets, testing patches in staging before production rollout, applying emergency out-of-band fixes for actively exploited critical vulnerabilities, and verifying endpoint EDR/disk-encryption compliance.',
        examples: [
          'Availability calculation: A core payment router with `MTBF = 495 hours` and `MTTR = 5 hours` yields `495 / (495 + 5) = 99.0%` availability; halving MTTR to `2.5 hours` via automated failover raises availability to `99.5%`.',
          'Job scheduling audit finding: Flagging that computer operators can directly edit production JCL/cron batch parameters without change tickets, creating a risk of unauthorized duplicate payment runs.',
          'Tamper-resistant logging check: Verifying that Domain Controllers stream Security Event Logs in real time to an isolated SIEM owned by Security Operations where Domain Admins lack delete privileges.',
        ],
        nonExamples: [
          'Deploying unverified operating-system patches directly onto production financial databases without staging tests or rollback snapshots.',
          'Storing critical root-access audit logs exclusively on the local server where the administrator being monitored holds root deletion rights.',
        ],
        misconception:
          'Candidates often think the primary goal of **Automated Job Scheduling** is convenience; from a CISA audit standpoint, its biggest value is enforcing **consistent execution sequence, preventing manual operator tampering, and creating immutable audit trails**.',
        dataRows: [
          ['Availability & Capacity', 'Availability = MTBF / (MTBF + MTTR) · Forecast peak CPU/disk/quotas ahead of saturation', 'Confusing MTBF (uptime between failures) with MTTR (average repair duration)'],
          ['Batch Job Scheduling', 'Enforces sequence dependencies · Restrict operator parameter edits · Review abend logs', 'Allowing operators unrestricted edit access to batch scripts or manual reruns'],
          ['Logging & Patch Hygiene', 'NTP sync + immutable remote SIEM (SoD) · Test patches in staging before prod rollout', 'Letting system admins delete local audit logs or pushing untested patches live'],
        ],
        retrieval: [
          'If a database cluster has MTBF = 990 hours and MTTR = 10 hours, what is its operational availability percentage?',
          'Why must system audit logs be forwarded off-host to an isolated SIEM administered outside the server admin team?',
        ],
        transfer:
          'Ops math & controls: `Availability = MTBF / (MTBF + MTTR)`; **Job Scheduler** locks batch integrity; **Logs** need **NTP + Off-host WORM SIEM**; **Patches** must be **tested before prod**.',
        check: {
          prompt: 'A production billing server records a Mean Time Between Failures of 990 hours and a Mean Time To Repair of 10 hours. What is its calculated operational availability?',
          choices: [
            '99.0%',
            '98.0% after deducting maintenance windows',
            '99.5% using average incident recovery',
            '99.9% under redundant failover assumptions',
          ],
          answerIndex: 0,
          rationale: 'Operational availability equals MTBF / (MTBF + MTTR) = 990 / (990 + 10) = 990 / 1000 = 0.99, or 99.0%.',
        },
      },
      {
        heading: 'Backup & Recovery Controls — Full, Incremental, Differential Backups, 3-2-1 Strategy, Offsite Vaulting & Restore Verification',
        keyTerms: ['full incremental differential backup tradeoffs', 'archive bit reset backup behavior', '3 2 1 immutable backup rule', 'offsite vaulting encryption rotation', 'periodic backup restoration verification testing'],
        content:
          'Backups are worthless until proven restorable. Auditors evaluate the speed-vs-recovery trade-off across three backup modes: **Full Backup** copies 100% of files and resets the archive bit (slowest backup, largest storage, fastest 1-set restore); **Incremental Backup** copies only files changed since the *last backup of any type* and resets the archive bit (fastest nightly backup, smallest storage, **slowest and most fragile restore** because restoring on Friday after a Sunday Full requires `1 + 5 = 6` consecutive sets—and a single corrupted Wednesday tape breaks the entire chain); and **Differential Backup** copies all files changed since the *last Full backup* without resetting the archive bit (moderate nightly backup size that grows daily, yet **fast 2-set restore** requiring only the Sunday Full plus the latest Differential). Modern resilience enforces the **3-2-1-1 Backup Rule**: at least **3 copies** of data across **2 different media types**, **1 copy stored offsite** (geographically separated beyond regional disaster radius, encrypted in transit and at rest), plus **1 air-gapped or immutable (WORM) copy** immune to ransomware deletion. Above all, CISA auditors verify **periodic, documented restoration tests** to an isolated environment—confirming unreadable media, missing KMS decryption keys, or corrupted databases are detected long before a real disaster.',
        examples: [
          'Incremental vs. Differential restore count: With a Sunday Full backup and a server crash on Thursday evening, an **Incremental** scheme requires restoring `5` sets (Sun Full + Mon + Tue + Wed + Thu), whereas a **Differential** scheme requires only `2` sets (Sun Full + Thu Diff).',
          'Immutable ransomware defense: Storing daily encrypted database snapshots inside a separate cloud recovery account protected by WORM Object Lock so compromised production admins cannot wipe backups.',
          'Audit red flag on unverified backups: Finding 100% green nightly backup completion logs with zero documented restore tests over 18 months—the auditor immediately cites an audit finding because backup logs do not prove data recoverability.',
        ],
        nonExamples: [
          'Storing encrypted backup tapes in an offsite vault while keeping the sole decryption key only on the primary production server that could burn down in the same fire.',
          'Assuming successful nightly backup completion emails prove the enterprise can meet its 4-hour database Recovery Time Objective.',
        ],
        misconception:
          'Candidates frequently reverse **Incremental** and **Differential** restore behavior: **Incremental** is fastest to *back up* but slowest to *restore* (`1 + k` sets, clears archive bit), whereas **Differential** is slower to *back up* but always restores in **2 sets** (Full + latest Diff, leaves archive bit set).',
        dataRows: [
          ['Full · Incremental · Differential', 'Full = 1 set restore · Incremental = Fastest backup, 1+k restore · Differential = 2-set restore', 'Claiming Incremental backups restore faster than Differential backups'],
          ['Archive Bit Mechanics', 'Full & Incremental CLEAR archive bit · Differential LEAVES archive bit SET', 'Mixing Incremental and Differential runs mid-week without resetting chains cleanly'],
          ['3-2-1 Vaulting & Restore Test', '3 copies · 2 media · 1 offsite encrypted (+1 immutable) · Mandatory periodic restore testing', 'Equating green nightly backup job logs with verified recoverability'],
        ],
        retrieval: [
          'If a Sunday Full backup is followed by nightly backups and a failure strikes on Friday night, how many backup sets must be restored under Incremental versus Differential?',
          'Why is periodic restoration testing the most decisive audit check of a backup program?',
        ],
        transfer:
          'Backup speed rule: **Incremental** = fast **in**, slow **out** (`1 + days` sets); **Differential** = slower **in**, fast **out** (always **2 sets**). Always verify **offsite encryption + immutable copy + tested restores**.',
        check: {
          prompt: 'An enterprise runs a Full backup every Sunday night followed by nightly Differential backups Monday through Saturday. If a storage array fails Friday evening, how many backup sets are needed to restore?',
          choices: [
            'Two backup sets',
            'Five sequential backup sets in order',
            'Six cumulative backup sets in order',
            'One standalone Friday backup image',
          ],
          answerIndex: 0,
          rationale: 'Because Differential backups capture every change since the last Full backup without clearing the archive bit, restoring on Friday requires only two sets: Sunday’s Full plus Friday’s Differential.',
        },
      },
      {
        heading: 'Business Continuity & Disaster Recovery Audits — BIA, MTD/RTO/RPO/WRT, Recovery Sites & Continuity Testing',
        keyTerms: ['business impact analysis bia criticality', 'mtd rto rpo wrt invariant', 'hot warm cold mobile cloud sites', 'reciprocal agreement audit limitations', 'tabletop structured walkthrough parallel full'],
        content:
          '**Business Continuity Planning (BCP)** keeps critical business functions operating during disruption, while **Disaster Recovery Planning (DRP)** restores IT systems and data. Every BCDR program starts with a **Business Impact Analysis (BIA)**—identifying critical business processes, quantifying financial/operational downtime costs, and establishing four recovery thresholds: **MTD / MTPD** (Maximum Tolerable Downtime before irreversible business harm), **RTO** (Recovery Time Objective—time to restore IT infrastructure), **WRT** (Work Recovery Time—time to validate data, reconcile backlog, and resume business), obeying the strict invariant **`RTO + WRT <= MTD`**, and **RPO** (Recovery Point Objective—maximum tolerable data loss window dictating backup/replication frequency, where `RPO = 0` demands synchronous mirroring). Recovery site options trade cost against speed: **Hot Site** (fully equipped, live/near-live data, fastest activation, costliest), **Warm Site** (hardware/power/comms ready, data loaded from backups, moderate cost/speed), **Cold Site** (empty conditioned shell, cheapest, slowest weeks-long setup), **Mobile Site** (trailer-based), **Cloud/DRaaS** (elastic pay-per-failover), and **Reciprocal Agreements** (mutual aid with a peer firm—flagged by auditors as unreliable due to capacity constraints and unenforceability). Finally, CISA auditors verify progressive **BCDR Testing** from **Checklist/Desk Review -> Structured Walkthrough -> Tabletop Simulation -> Parallel Test** (safest live validation—runs recovery site while primary stays online!) -> **Full-Interruption Test** (shuts down production; highest realism, highest business risk—never recommended without prior parallel success) and require updating plans after every major IT change.',
        examples: [
          'RTO + WRT <= MTD check: A claims system has `MTD = 8 hours`, `RTO = 6 hours`, and `WRT = 2 hours` (`6 + 2 = 8 <= 8` -> compliant with zero margin), whereas `RTO = 7 hours` and `WRT = 2 hours` (`9 > 8`) breaches MTD and fails audit.',
          'Reciprocal agreement audit finding: Flagging a bank’s mutual-aid recovery pact with a local competitor because both firms share the same flood plain, lack compatible hardware baselines, and cannot enforce capacity legally.',
          'Safest comprehensive DR test: Selecting a **Parallel Test** to prove alternate-site application processing and transaction balancing without risking an unscheduled outage of live customer operations.',
        ],
        nonExamples: [
          'Recommending an unannounced Full-Interruption failover test as the organization’s very first disaster recovery exercise.',
          'Selecting a Cold Site (weeks to procure servers) for an e-commerce payment engine with a 2-hour RTO.',
        ],
        misconception:
          'Candidates often treat **RTO** as equal to **MTD** and forget **Work Recovery Time (WRT)**; because business users still need time after servers boot to validate records and catch up backlog, **`RTO + WRT` MUST stay within `MTD`**.',
        dataRows: [
          ['BIA & Recovery Metrics', 'BIA sets criticality -> RTO + WRT <= MTD · RPO = Max data loss (0 = synchronous mirroring)', 'Setting RTO equal to MTD without reserving WRT for business reconciliation'],
          ['Recovery Site Spectrum', 'Hot (fastest/costliest) · Warm (HW ready, restore data) · Cold (empty shell) · Cloud/DRaaS', 'Relying on Reciprocal Agreements for mission-critical regulated systems'],
          ['Five BCDR Test Tiers', 'Checklist -> Walkthrough -> Tabletop -> Parallel (safest full proof) -> Full-Interruption (riskiest)', 'Running Full-Interruption as an initial test before proving Parallel failover'],
        ],
        retrieval: [
          'Why do IS auditors routinely flag Reciprocal Agreements as weak recovery strategies for mission-critical systems?',
          'Which BCDR test validates actual alternate-site system processing without interrupting live production operations?',
        ],
        transfer:
          'BCDR gold rules: Always start with **BIA**; check **`RTO + WRT <= MTD`**; **RPO** governs backup frequency; **Hot = fastest**, **Cold = empty shell**; safest real-processing test = **Parallel Test**.',
        check: {
          prompt: 'Which disaster recovery exercise validates live application processing at the alternate recovery facility without shutting down or disrupting primary production operations?',
          choices: [
            'Parallel test',
            'Full-interruption failover shutdown test',
            'Conference-room tabletop scenario review',
            'Static paper checklist desk inspection',
          ],
          answerIndex: 0,
          rationale: 'A parallel test runs transactions at the alternate recovery site and compares outputs while primary production continues running normally, proving operational readiness without risking a live outage.',
        },
      },
    ],
  },
  {
    unit: 4,
    title: 'Chapter 4: Protection of Information Assets',
    summary:
      'Audit information asset classification, data owner versus custodian duties, GDPR/HIPAA/PCI-DSS privacy compliance, and record retention; verify IAM, RBAC/ABAC, least privilege, MFA, PAM, access recertification, and biometric FAR/FRR/CER metrics; examine firewalls, IDS/IPS, DMZ, segmentation, VPN, wireless, and PKI/TLS cryptography; audit physical and environmental controls including mantraps, UPS/generators, HVAC, clean-agent/pre-action fire suppression, and water sensors; and evaluate vulnerability scanning, penetration testing, social engineering, digital forensics, and evidence chain of custody.',
    sections: [
      {
        heading: 'Information Asset Classification, Data Ownership, Privacy Principles (GDPR/HIPAA/PCI-DSS) & Record Retention',
        keyTerms: ['data owner versus data custodian', 'information classification sensitivity tiers', 'gdpr privacy by design minimization', 'hipaa pci dss compliance audit', 'record retention legal hold disposal'],
        content:
          'Protecting information begins with knowing what assets exist and who is accountable for them. **Information Classification** groups records by business sensitivity (e.g., Public, Internal, Confidential, Restricted) so security spend aligns proportionally with value. ISACA draws a sharp governance boundary between **Data Owner** (senior business executive who classifies data, defines access rules, approves entitlements, and accepts residual risk) and **Data Custodian** (IT operations/DBA/security administrator who implements technical encryption, backups, and ACLs strictly per the Owner’s instructions—never deciding business access policy unilaterally). Across **Privacy Auditing**, auditors verify core fair-information principles—**Data Minimization, Purpose Limitation, Consent/Lawful Basis, Accuracy, Storage Limitation, and Data Subject Rights**—under **GDPR** (Controller vs. Processor, 72-hour breach reporting, DPIAs for high-risk processing), **HIPAA** (protecting U.S. ePHI with signed Business Associate Agreements), and **PCI-DSS** (isolating the Cardholder Data Environment, encrypting PANs, and forbidding post-authorization storage of CVV/sensitive authentication data). Finally, **Record Retention & Disposal** policies purge expired records securely (cryptographic erasure, degaussing, or cross-cut shredding) to minimize breach exposure, while **Legal Hold** immediately freezes scheduled destruction during litigation or regulatory investigation.',
        examples: [
          'Owner vs. Custodian separation: When a sales director asks a DBA to grant analyst access to customer credit tables, the DBA (Custodian) refuses until the VP of Credit Risk (Data Owner) submits formal written approval.',
          'PCI-DSS audit violation: Discovering that an e-commerce checkout log inadvertently stores 3-digit CVV security codes alongside encrypted card numbers—a strict violation of PCI-DSS prohibiting post-authorization sensitive authentication data storage.',
          'Retention vs. Legal Hold: Enforcing an automated 5-year disposal schedule on closed support tickets, yet suspending purge scripts immediately on records covered by an active subpoena.',
        ],
        nonExamples: [
          'Allowing the IT Security Administrator or Database Administrator to serve as the Data Owner for corporate payroll and HR compensation records.',
          'Retaining customer PII indefinitely "just in case" after its legal and business purpose has expired, inflating breach liability and violating GDPR Storage Limitation.',
        ],
        misconception:
          'Candidates frequently assign **Data Owner** duties to the CISO or DBA; the **Data Owner** is ALWAYS a senior **business unit manager**, while IT and security personnel act as **Data Custodians** executing technical safeguards.',
        dataRows: [
          ['Data Owner vs. Custodian', 'Owner = Business exec (classifies, approves access) · Custodian = IT/DBA (backups, ACLs, crypto)', 'Naming the DBA or CISO as Data Owner for business customer or HR records'],
          ['Privacy & Sectoral Audits', 'GDPR (minimization, 72h notice, DPIA) · HIPAA (ePHI + BAA) · PCI-DSS (no post-auth CVV)', 'Storing CVV codes after payment authorization even if encrypted'],
          ['Retention & Disposal', 'Purge expired data securely (crypto-shred/wipe) · Legal Hold overrides auto-deletion immediately', 'Keeping obsolete PII forever or letting purge jobs delete subpoenaed evidence'],
        ],
        retrieval: [
          'Why must a senior business executive—rather than the Database Administrator—serve as the Data Owner?',
          'How does a Legal Hold interact with an enterprise’s automated record retention and disposal policy?',
        ],
        transfer:
          'Asset governance shortcuts: Classifies & approves access -> **Data Owner (Business)**; Implements backups & ACLs -> **Data Custodian (IT)**; Suspends purge during lawsuit -> **Legal Hold**; Never store post-auth CVV -> **PCI-DSS**.',
        check: {
          prompt: 'Within an enterprise information governance program, which role holds primary accountability for assigning sensitivity classification labels and authorizing user access to payroll records?',
          choices: [
            'Data owner',
            'Database administrator custodian',
            'Network infrastructure operator',
            'Independent external auditor',
          ],
          answerIndex: 0,
          rationale: 'The Data Owner is a senior business manager responsible for classifying information assets, defining business access policies, and approving user entitlement requests; IT custodians implement those technical controls.',
        },
      },
      {
        heading: 'Logical Access Controls — IAM, RBAC/ABAC, Least Privilege, MFA, PAM, Access Recertification & Biometrics (FAR/FRR/CER)',
        keyTerms: ['iam provisioning deprovisioning lifecycle', 'rbac abac least privilege controls', 'privileged access management pam jit', 'periodic user access recertification', 'biometrics far frr cer crossover'],
        content:
          '**Logical Access Controls** enforce identification, authentication, authorization, and accountability across enterprise systems. Auditors test the complete **IAM Lifecycle**—especially **timely deprovisioning** upon termination or role transfer (**privilege creep**), verifying HR separation dates against Active Directory disable timestamps. **Role-Based Access Control (RBAC)** maps permissions to job roles (enforcing **Least Privilege** and **Need-to-Know**), while **Attribute-Based Access Control (ABAC)** evaluates dynamic user, resource, device, and location attributes. High-risk authentication requires **Multi-Factor Authentication (MFA)** combining at least two independent factor categories (**Something You Know**—password/PIN; **Something You Have**—FIDO2 hardware token/smart card; **Something You Are**—biometric). Administrative accounts demand **Privileged Access Management (PAM)** featuring vaulted credentials, **Just-in-Time (JIT)** ephemeral elevation, session recording, and strict prohibition of shared generic admin logins. Periodic **User Access Recertification** requires managers/Data Owners to review and re-approve entitlements regularly. When auditing **Biometrics**, auditors evaluate three exact metrics: **FAR (False Acceptance Rate / Type II Error)**—impostor wrongly admitted (primary security risk!); **FRR (False Rejection Rate / Type I Error)**—legitimate user wrongly blocked (usability/availability friction); and **CER / EER (Crossover Error Rate)**—the point where `FAR = FRR`, where a **LOWER CER** indicates a more accurate biometric system.',
        examples: [
          'Biometric accuracy comparison: System X (`CER = 0.4%`) is inherently more accurate than System Y (`CER = 1.2%`); tightening a vault scanner’s sensitivity threshold lowers **FAR** (stopping impostors) while raising **FRR** (more retries for valid staff).',
          'Termination deprovisioning audit: Using Generalized Audit Software to join the HR termination roster against active VPN and ERP accounts, flagging any account active more than 24 hours post-departure.',
          'PAM & shared-account finding: Citing a high-risk finding where six sysadmins log in directly as shared `root` without PAM checkout—eliminating individual non-repudiation and accountability.',
        ],
        nonExamples: [
          'Accepting a password plus a security question ("mother’s maiden name") as Multi-Factor Authentication—both belong to the same Knowledge factor.',
          'Choosing a biometric scanner with a higher Crossover Error Rate (CER) over one with a lower CER as the more accurate device.',
        ],
        misconception:
          'Candidates frequently reverse **Type I (FRR)** and **Type II (FAR)** biometric errors: **Type I = False Rejection (FRR)** locks out a valid user; **Type II = False Acceptance (FAR)** lets an impostor inside—the far more dangerous **security failure**.',
        dataRows: [
          ['IAM & PAM Controls', 'Prompt HR-linked offboarding · RBAC/ABAC least privilege · PAM JIT + vaulted session recording', 'Permitting shared generic root/admin accounts with zero individual attribution'],
          ['MFA & Recertification', 'MFA = >=2 DISTINCT factor classes · Periodic manager access reviews eliminate privilege creep', 'Counting password + PIN (two knowledge factors) as true Multi-Factor Auth'],
          ['Biometric FAR / FRR / CER', 'FRR (Type I) = Valid rejected · FAR (Type II) = Impostor admitted (security risk) · Lower CER = Better', 'Selecting the biometric system with the HIGHEST CER or confusing FAR with Type I'],
        ],
        retrieval: [
          'In biometric authentication audits, why is False Acceptance Rate (Type II error) considered a greater security risk than False Rejection Rate (Type I error)?',
          'What audit procedure best detects "privilege creep" and orphaned accounts belonging to terminated employees?',
        ],
        transfer:
          'Biometrics anchor: **Type I = FRR** (convenience); **Type II = FAR** (security breach!); **Lower CER = Higher Accuracy**. Always test **HR-to-IAM termination sync**, **PAM (no shared root)**, and **Access Recertification**.',
        check: {
          prompt: 'When evaluating two candidate biometric scanners for a restricted server room, which performance indicator identifies the device with superior overall matching accuracy?',
          choices: [
            'Lowest crossover error rate',
            'Highest false acceptance rate under load',
            'Highest false rejection rate for staff',
            'Longest enrollment template capture time',
          ],
          answerIndex: 0,
          rationale: 'The Crossover Error Rate (CER / Equal Error Rate) is the point where FAR equals FRR; a lower CER directly demonstrates greater overall biometric sensor accuracy.',
        },
      },
      {
        heading: 'Network & Infrastructure Security — Firewalls, IDS/IPS, DMZ, Segmentation, VPN, Wireless & PKI/TLS Cryptographic Audits',
        keyTerms: ['firewall dmz network segmentation', 'ids passive versus ips inline', 'ipsec tls vpn wireless wpa3', 'symmetric asymmetric digital signature pki', 'certificate authority crl ocsp revocation'],
        content:
          'Auditing network and cryptographic controls verifies defense-in-depth across perimeter and internal traffic. **Firewalls** enforce least-privilege routing—auditors review rulebases for overly broad `ANY-ANY` allow rules, shadowed/obsolete rules, and confirm a **default-deny (`implicit deny`)** cleanup rule at the bottom. Public-facing web servers sit inside a **Demilitarized Zone (DMZ)** isolated from internal database tiers via dual firewalls and **VLAN/Microsegmentation** to block lateral movement. **IDS (Intrusion Detection System)** monitors mirrored traffic passively to alert analysts (zero inline latency, cannot block directly), whereas **IPS (Intrusion Prevention System)** sits inline to drop malicious packets actively (watch for false-positive outages). Remote access relies on **IPsec** (Layer 3 site-to-site/client tunnels) or **TLS 1.3** (Layer 4/7 encrypted web/VPN sessions), while enterprise Wi-Fi requires **WPA3-Enterprise (802.1X/RADIUS)** rather than weak WEP or shared-passphrase PSK. In **Cryptographic & PKI Audits**, auditors confirm proper pairing: fast **Symmetric encryption (AES-256)** protects bulk data confidentiality, while **Asymmetric cryptography (RSA/ECC)** handles secure key exchange and **Digital Signatures**—signing a SHA-256 **hash** with the sender’s **private key** provides **Integrity, Authentication, and Non-Repudiation** (verified with the sender’s public key). Finally, **PKI governance** requires safeguarding the **Certificate Authority (CA)** root private key inside an offline FIPS 140-3 HSM and verifying active revocation checking via **CRL** or real-time **OCSP**.',
        examples: [
          'Digital signature mechanics: Hashing an electronic contract with SHA-256 and encrypting the digest with the CFO’s **private key** lets counterparties verify both integrity and non-repudiation using the CFO’s **public key**.',
          'Firewall rulebase audit: Discovering an undocumented temporary `Permit Any -> Database_Subnet Port 1433` rule left open after a migration six months earlier, violating defense-in-depth and DMZ isolation.',
          'PKI revocation audit check: Confirming that TLS clients validate certificate revocation status via OCSP stapling so a compromised web server certificate is rejected immediately rather than trusted until expiration.',
        ],
        nonExamples: [
          'Claiming that encrypting a message hash with the recipient’s public key creates a valid digital signature providing sender non-repudiation (signing MUST use the sender’s private key).',
          'Deploying an enterprise wireless network using a single shared WPA2-PSK passphrase distributed to 400 employees instead of individual 802.1X/WPA3-Enterprise credentials.',
        ],
        misconception:
          'Candidates often invert asymmetric keys: **Confidentiality** encrypts with the **recipient’s public key** (decrypted by recipient’s private key), whereas a **Digital Signature** encrypts the message hash with the **sender’s private key** (verified by sender’s public key).',
        dataRows: [
          ['Perimeter & Monitoring', 'Default-deny firewalls · DMZ isolates public web from internal DB · IDS (passive) vs IPS (inline)', 'Leaving broad ANY-ANY firewall rules or placing production DBs inside the DMZ'],
          ['Symmetric vs. Asymmetric', 'Symmetric (AES) = Bulk speed · Asymmetric (RSA/ECC) = Key exchange & Digital Signatures', 'Using Asymmetric RSA directly to encrypt multi-terabyte backup archives'],
          ['Digital Signature & PKI', 'Hash + Sender Private Key = Integrity, AuthN & Non-Repudiation · CA Root HSM + CRL/OCSP', 'Signing with recipient public key or skipping certificate revocation checks'],
        ],
        retrieval: [
          'Which exact cryptographic keys are used to create versus verify a Digital Signature, and what three security properties does it provide?',
          'How do an Intrusion Detection System (IDS) and an Intrusion Prevention System (IPS) differ in network placement and operational risk?',
        ],
        transfer:
          'Crypto & network anchors: **Confidentiality** = Recipient Public Key; **Signature/Non-Repudiation** = Sender Private Key on Hash; **IDS** = passive alert, **IPS** = inline block; **Wi-Fi** = WPA3-Enterprise (802.1X).',
        check: {
          prompt: 'To provide message integrity, originator authentication, and non-repudiation for an electronic wire instruction, which key encrypts the message digest to form a valid digital signature?',
          choices: [
            'Sender private key',
            'Recipient public encryption key',
            'Shared symmetric session cipher key',
            'Certificate authority public root key',
          ],
          answerIndex: 0,
          rationale: 'A digital signature encrypts the cryptographic hash digest using the sender’s private key; anyone can verify it with the sender’s public key, proving integrity, authenticity, and non-repudiation.',
        },
      },
      {
        heading: 'Physical & Environmental Security — Biometric/Mantrap Entry, CCTV, UPS/Generators, HVAC, Fire Suppression & Water Detection',
        keyTerms: ['mantrap piggybacking tailgating prevention', 'ups battery backup diesel generator', 'hvac humidity esd corrosion control', 'clean agent pre action fire suppression', 'water detection raised floor placement'],
        content:
          'Strong logical security collapses if an intruder walks into the server room or an environmental failure melts hardware. **Physical Access Audits** verify layered perimeter controls—fencing, bollards, badge/biometric readers, **CCTV with retention**, visitor escorts/sign-in logs, and **Mantraps** (double-door interlocking vestibules engineered specifically to defeat **tailgating / piggybacking**). **Power Continuity Controls** pair **Uninterruptible Power Supplies (UPS)** (short-term battery bridge eliminating brownouts, sags, surges, and spikes while permitting graceful shutdown or switchover) with **Backup Diesel Generators** (sustained multi-day power—requiring auditors to inspect periodic load-test logs and safe offsite/isolated fuel reserves). **Environmental HVAC Controls** maintain positive air pressure and ASHRAE temperature/humidity envelopes (~40–55% relative humidity): air that is **too dry** triggers hardware-destroying **Electrostatic Discharge (ESD)**, while air that is **too humid** causes **condensation and circuit corrosion**. For **Fire Suppression**, auditors reject standard **Wet-Pipe** sprinklers over energized racks due to accidental water-damage risk and instead verify **Pre-Action Dry-Pipe** systems (requiring two independent smoke/heat triggers before filling pipes) or **Clean-Agent Gaseous Systems** (FM-200 / Novec 1230—human-safe replacements for ozone-depleting Halon that extinguish Class C electrical fires cleanly without damaging electronics), backed by **Water Detection Sensors** placed strategically **beneath raised floors** and near HVAC condensation drains.',
        examples: [
          'Power defense pairing: A datacenter uses an online double-conversion **UPS** to absorb a sudden utility grid drop for 12 minutes while the **backup diesel generator** spins up and synchronizes to carry the load for 72 hours.',
          'Fire suppression audit check: Confirming that a server room uses a **Pre-Action Dry-Pipe** or **Clean-Agent (FM-200/Novec 1230)** system with an emergency manual abort switch, rather than pressurized wet-pipe water heads.',
          'Water sensor placement audit: Verifying moisture detectors are mounted underneath the raised floor tiles directly beside chilled-water HVAC pipes where leaks accumulate invisibly before shorting power conduits.',
        ],
        nonExamples: [
          'Relying on an unmonitored badge swipe door alone to stop tailgating into a Tier III datacenter floor when a Mantrap is required.',
          'Running datacenter relative humidity down to 15% to prevent rust—extremely dry air creates severe electrostatic discharge (ESD) hazards that destroy server boards.',
        ],
        misconception:
          'Candidates often confuse **UPS** (immediate short-term bridge for power conditioning and generator cutover) with **Backup Generators** (long-duration power that takes seconds to minutes to start), or forget that **low humidity causes ESD** while **high humidity causes corrosion**.',
        dataRows: [
          ['Physical Entry Defenses', 'Mantraps stop tailgating · Biometrics/Badges + CCTV + Escorted Visitor Logs + Locked Racks', 'Assuming a standard badge door without a mantrap or guard stops piggybacking'],
          ['Power & HVAC Balance', 'UPS = Immediate bridge/surge conditioning · Generator = Long outage · 40–55% RH stops ESD & rust', 'Setting very low humidity (<25%) without accounting for Electrostatic Discharge (ESD)'],
          ['Fire & Water Controls', 'Clean-Agent (FM-200/Novec) or Pre-Action Dry-Pipe for Class C IT · Water sensors under raised floor', 'Installing Wet-Pipe sprinklers over live racks or using banned Halon in new builds'],
        ],
        retrieval: [
          'Why do datacenter auditors prefer Pre-Action Dry-Pipe or Clean-Agent fire suppression over Wet-Pipe sprinklers?',
          'What distinct hardware damage risks occur when datacenter relative humidity drops too low versus climbs too high?',
        ],
        transfer:
          'Physical & environmental map: Tailgating -> **Mantrap**; Short power bridge -> **UPS**; Multi-day power -> **Generator**; Low humidity -> **ESD**; High humidity -> **Corrosion**; IT Fire -> **Clean-Agent / Pre-Action**; Leaks -> **Sensors under raised floor**.',
        check: {
          prompt: 'Which physical access control mechanism is specifically engineered with interlocking dual doors to prevent unauthorized tailgating or piggybacking into a restricted datacenter?',
          choices: [
            'Mantrap vestibule',
            'Passive corridor motion camera',
            'Perimeter exterior parking bollard',
            'Uninterruptible battery power unit',
          ],
          answerIndex: 0,
          rationale: 'A mantrap requires the outer door to lock completely before the inner door unlocks after verifying a single authorized entrant, effectively blocking tailgating and piggybacking.',
        },
      },
      {
        heading: 'Security Testing & Incident Response Audits — Vulnerability Scanning, Pen-Testing, Social Engineering, Forensics & Chain of Custody',
        keyTerms: ['vulnerability scan versus penetration test', 'black gray white box testing', 'social engineering phishing audit', 'nist incident response lifecycle', 'digital forensics chain of custody'],
        content:
          'Auditors validate defensive resilience through structured technical testing and incident-response readiness reviews. **Vulnerability Scanning** runs automated tools to identify known missing patches, CVEs, and misconfigurations broadly and safely, whereas **Penetration Testing** simulates real adversaries actively exploiting weaknesses to measure true blast radius—scoped across **Black-Box** (zero prior knowledge, mimics external attacker), **White-Box** (full architecture/source visibility, deepest coverage), and **Gray-Box** (partial authenticated context, realistic insider/compromised-user balance). Before any penetration test or **Social Engineering Audit** (phishing, vishing, pretexting, physical tailgating), auditors MUST verify explicit **written executive authorization and Rules of Engagement (RoE)** defining targets, windows, and emergency stop contacts. Auditing **Incident Response** (aligned to NIST SP 800-61) confirms tested playbooks spanning **Preparation, Detection & Analysis, Containment, Eradication, Recovery, and Post-Incident Lessons Learned**, prioritizing **Containment** (isolating compromised hosts/accounts) before eradication so attackers cannot spread further. Finally, **Digital Forensics Audits** enforce **Order of Volatility** (capturing CPU/RAM and active network connections *before* powering down a compromised host), **Bit-Stream Forensic Imaging** onto write-blocked media, cryptographic **SHA-256 hashing** to prove evidence integrity, and an unbroken **Chain of Custody** recording who collected, handled, transferred, and stored every artifact so evidence remains admissible in court.',
        examples: [
          'Forensic Order of Volatility: When an intrusion hits a live financial server, responders capture RAM and active TCP sockets BEFORE pulling the power plug, create a bit-stream disk image via a hardware write-blocker, and log SHA-256 hashes.',
          'Pen-test governance check: Halting an external consultant’s proposed active exploitation of a shared third-party SaaS portal until written authorization is obtained from both executive management and the hosting vendor.',
          'Containment vs. Eradication order: Immediately quarantining an infected workstation VLAN and revoking compromised Kerberos tickets (Containment) before reimaging machines (Eradication) and restoring clean backups (Recovery).',
        ],
        nonExamples: [
          'Unplugging or rebooting a compromised server immediately during an active forensic investigation—destroying volatile memory, encryption keys, and live malware processes.',
          'Launching an unannounced penetration test against production trading servers without written management authorization or defined Rules of Engagement.',
        ],
        misconception:
          'Candidates often confuse **Vulnerability Scanning** (automated passive/active identification of potential flaws without exploitation) with **Penetration Testing** (authorized active exploitation proving actual business impact), or jump straight to **Eradication** before **Containment**.',
        dataRows: [
          ['Vuln Scan vs. Pen-Test', 'Scan = Automated flaw inventory · Pen-Test = Active exploitation (needs written RoE/auth first!)', 'Running active penetration tests without signed executive Rules of Engagement'],
          ['Incident Response Order', 'Prepare -> Detect/Analyze -> CONTAIN -> Eradicate -> Recover -> Post-Incident Lessons', 'Reimaging hosts before containing spread or skipping post-incident lessons learned'],
          ['Forensics & Chain of Custody', 'Order of Volatility (RAM before shutdown) · Write-blocker bit-stream image · SHA-256 · Custody log', 'Analyzing live original hard drives directly without write-blocked forensic copies'],
        ],
        retrieval: [
          'What mandatory governance document must be signed before executing any penetration test or phishing simulation?',
          'Why must digital forensic responders acquire volatile RAM before powering off a compromised system and use a write-blocker during disk imaging?',
        ],
        transfer:
          'Security testing & IR checklist: Find flaws broadly -> **Vulnerability Scan**; Prove exploitability -> **Pen-Test** (written RoE FIRST!); Stop spread -> **Contain** before Eradicate; Preserve court evidence -> **RAM first + Write-Blocker + SHA-256 + Chain of Custody**.',
        check: {
          prompt: 'During a digital forensic acquisition of a compromised database host, which control establishes legal admissibility by documenting every custodian, timestamp, and transfer of the evidence?',
          choices: [
            'Chain of custody',
            'Automated vulnerability scan report',
            'External black-box penetration scope',
            'Standard quarterly user access review',
          ],
          answerIndex: 0,
          rationale: 'An unbroken Chain of Custody records exactly who collected, accessed, transferred, and stored forensic media alongside cryptographic hashes, proving evidence integrity and admissibility in legal proceedings.',
        },
      },
    ],
  },
];

function buildCisaDiagrams() {
  return [
    {
      id: 'cisa-diag-01-audit-process-governance',
      title: 'ISACA CISA D1: ITAF Standards, Audit Risk Model, Sampling, CAATs & IT Governance',
      chapterId: 'cisa-ch-01',
      unitId: 'cisa-d1-audit-process-governance',
      caption: 'Visual IT audit process and governance blueprint connecting ISACA ITAF standards and Audit Committee charter independence, Audit Risk Model (AR = IR*CR*DR), statistical sampling (Attribute/Stop-or-Go/Discovery/MUS), evidence hierarchy & CAATs/GAS, and COBIT/SoD governance.',
      altText: 'Diagram summarizing ISACA ITAF mandatory Standards versus advisory Guidelines, Audit Charter approved by the Audit Committee, independence versus objectivity, and Audit Risk Model AR equals IR times CR times DR where Detection Risk is auditor-controlled; paired with Compliance versus Substantive testing, Attribute, Stop-or-Go, Discovery, and Monetary Unit Sampling, audit evidence reliability hierarchy, Generalized Audit Software CAATs, Continuous Auditing ITF and SCARF, CSA, COBIT EDM governance versus management, IT Steering Committee, IT Balanced Scorecard, and Segregation of Duties with compensating controls.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="ISACA CISA Auditing Process and IT Governance"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">D1: IS Auditing Process &amp; IT Governance</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">ITAF · Audit Risk Model · Sampling</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">Standards (Mandatory) · Guidelines (Advisory)</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Audit Charter -&gt; Approved by Audit Committee</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1e3a8a">AR = IR x CR x DR  |  DR = AR / (IR x CR)</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Compliance (Controls) vs Substantive (Balances)</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Attribute · Stop-or-Go · Discovery · MUS (Overstate)</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">High Control Risk -&gt; Lower DR -&gt; More Testing</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Evidence · CAATs · COBIT &amp; SoD Governance</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">Evidence: 3rd-Party &gt; System Logs &gt; Oral</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">GAS (100% Independent) · ITF / SCARF · CSA</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Exit Conference -&gt; Report -&gt; Mandatory Follow-Up</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#064e3b">COBIT: Governance (EDM) vs Mgmt (APO/BAI/DSS/MEA)</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">IT Steering Committee · Enterprise Arch · IT BSC</text><text x="533" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Segregation of Duties -&gt; Compensating Log Review</text></svg>',
    },
    {
      id: 'cisa-diag-02-acquisition-development-impl',
      title: 'ISACA CISA D2: Business Case/EVM, SDLC/Escrow, Application Controls, QA Testing & Go-Live PIR',
      chapterId: 'cisa-ch-02',
      unitId: 'cisa-d2-acquisition-development-impl',
      caption: 'Visual systems acquisition and implementation map spanning Feasibility/Business Case/EVM (CPI/SPI/EAC), Waterfall/Agile/DevSecOps/Prototyping/Escrow, Input/Processing/Output application controls, Unit-to-UAT/Regression/Sociability testing, and Cutover/Migration/PIR.',
      altText: 'Diagram detailing Feasibility Study, Business Case, Benefit Realization, Critical Path, and Earned Value Management CPI equals EV over AC, SPI equals EV over PV, and EAC equals BAC over CPI; Waterfall, Agile Scrum, DevSecOps, Prototyping production risk, weighted RFP scoring, and verified Source-Code Escrow; Application Input edit checks including check digits, range, limit, and batch hash/record/financial totals, run-to-run processing, and output reconciliation; Unit, Integration, System, Regression, Sociability, Parallel, and Business User Acceptance Testing; and Direct, Parallel, Pilot, and Phased cutover, data conversion reconciliation, Certification versus Accreditation, and Post-Implementation Review.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="ISACA CISA Systems Acquisition, Development and Implementation"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">D2: Systems Acquisition, Development &amp; Implementation</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">Business Case · EVM · SDLC · Vendor Escrow</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#9a3412">CPI = EV/AC · SPI = EV/PV · EAC = BAC/CPI</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Feasibility -&gt; Business Case -&gt; Benefit Realization</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Waterfall · Agile/Scrum · DevSecOps CI/CD Gates</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Prototyping Risk: Unhardened Code in Production</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Weighted RFP Criteria · Verified Source-Code Escrow</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">Zero-Float Critical Path Controls Launch Date</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#4c1d95">App Controls · QA Testing · Go-Live &amp; PIR</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5b21b6">Input: Check Digit · Range/Limit · Hash/Batch Totals</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Process: Run-to-Run Totals · Exception Clearance</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Unit -&gt; Integration -&gt; System -&gt; Regression / Sociability</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5b21b6">UAT Signed by Business Users · No Prod PII in Test</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Parallel (Safest) · Direct (Riskiest) · Pilot · Phased</text><text x="533" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">Certification -&gt; Accreditation -&gt; Post-Impl Review (PIR)</text></svg>',
    },
    {
      id: 'cisa-diag-03-operations-business-resilience',
      title: 'ISACA CISA D3: ITIL Change/CMDB, DB ACID/3NF, Capacity/Availability, Backups & BCDR',
      chapterId: 'cisa-ch-03',
      unitId: 'cisa-d3-operations-business-resilience',
      caption: 'Visual operations and resilience blueprint uniting ITIL Incident/Problem/Emergency Change/CMDB, OS hardening and DB 3NF/ACID/concurrency, Availability MTBF/(MTBF+MTTR) and job scheduling, Incremental vs. Differential backups & 3-2-1 vaulting, and BIA/RTO+WRT<=MTD/BCDR testing.',
      altText: 'Diagram covering ITIL Incident restoration versus Problem root cause, Normal versus Emergency Change retroactive approval, CMDB, and independent SLA verification; OS hardening, database 3NF normalization versus denormalization, ACID properties, concurrency locks, and VM sprawl; Capacity planning, Availability MTBF over MTBF plus MTTR, automated job scheduling, NTP-synced immutable SIEM logs, and staged patching; Full, Incremental 1 plus k restore sets, Differential 2 restore sets, 3-2-1 offsite immutable backups, and mandatory restore testing; and BIA, RTO plus WRT less than or equal to MTD, RPO, Hot Warm Cold Cloud sites, and Parallel versus Full-Interruption testing.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="ISACA CISA Operations and Business Resilience"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">D3: IS Operations &amp; Business Resilience</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eef2ff" stroke="#4338ca" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#312e81">ITIL Ops · DB ACID/3NF · Capacity &amp; Logs</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#4338ca">Incident (Restore) vs Problem (Root Cause)</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Emergency Change -&gt; Retroactive CAB &amp; Log Audit</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">CMDB Asset Map · Independent SLA Measurement</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">DB: 3NF Integrity · ACID (Atomicity/Isolation/Locks)</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#312e81">Availability = MTBF / (MTBF + MTTR)</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">Automated Job Scheduling · Off-Host SIEM · Staged Patch</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Backups (3-2-1) · BIA &amp; BCDR Readiness</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">Incremental (1+k sets) vs Differential (2 sets)</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">3-2-1-1: 3 Copies · 2 Media · 1 Offsite · 1 Immutable</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Periodic Restore Verification Tests Are Mandatory</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#064e3b">BIA First -&gt; RTO + WRT &lt;= MTD · RPO = Max Loss</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Sites: Hot · Warm · Cold · Cloud (Avoid Reciprocal)</text><text x="533" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Tests: Checklist -&gt; Tabletop -&gt; Parallel -&gt; Full</text></svg>',
    },
    {
      id: 'cisa-diag-04-protection-information-assets',
      title: 'ISACA CISA D4: Data Ownership/Privacy, IAM/Biometrics, Network/PKI, Physical & Forensics',
      chapterId: 'cisa-ch-04',
      unitId: 'cisa-d4-protection-information-assets',
      caption: 'Visual information asset protection reference covering Data Owner vs. Custodian and GDPR/HIPAA/PCI-DSS, IAM/PAM/MFA and Biometrics FAR/FRR/CER, Firewalls/IDS-IPS/DMZ/PKI digital signatures, Mantraps/UPS/HVAC/Fire/Water sensors, and Pen-Testing/IR/Forensics Chain of Custody.',
      altText: 'Diagram detailing Data Owner business accountability versus Data Custodian technical implementation, GDPR, HIPAA BAA, PCI-DSS no post-auth CVV, and Legal Hold; IAM lifecycle, HR termination sync, RBAC/ABAC, MFA, JIT PAM, access recertification, and Biometric Type I FRR, Type II FAR security risk, and lower CER accuracy; Default-deny Firewalls, DMZ, IDS passive versus IPS inline, WPA3-Enterprise, Symmetric AES versus Asymmetric RSA/ECC, Digital Signature using sender private key, and PKI CRL/OCSP; Mantraps against tailgating, UPS plus Generators, ASHRAE humidity stopping ESD and corrosion, Clean-Agent and Pre-Action fire suppression, and water sensors beneath raised floors; and Vulnerability Scanning versus Authorized Pen-Testing, NIST IR Containment before Eradication, Order of Volatility RAM capture, Write-Blocker imaging, SHA-256 hashes, and Chain of Custody.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="ISACA CISA Protection of Information Assets"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">D4: Protection of Information Assets</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">Ownership · Privacy · IAM &amp; Biometrics</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">Owner (Business) vs Custodian (IT) · Legal Hold</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">GDPR (72h/Minimization) · HIPAA BAA · PCI (No CVV)</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">HR Termination Sync · RBAC/ABAC · MFA · JIT PAM</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#991b1b">Biometrics: Type II FAR (Risk) · Lower CER = Best</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Default-Deny FW · DMZ · IDS (Alert) vs IPS (Block)</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">Digital Sig = Hash + Sender Priv Key · PKI CRL/OCSP</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fefce8" stroke="#a16207" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">Physical · Environmental · Testing &amp; Forensics</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#854d0e">Mantrap (Tailgating) · UPS (Bridge) + Generator</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">HVAC Humidity: Low -&gt; ESD | High -&gt; Corrosion</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Clean-Agent / Pre-Action Fire · Under-Floor Water</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#713f12">Vuln Scan vs Pen-Test (Signed Written RoE First)</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">NIST IR: Detect -&gt; Contain -&gt; Eradicate -&gt; Recover</text><text x="533" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">Forensics: RAM First · Write-Blocker · Chain of Custody</text></svg>',
    },
  ];
}

module.exports = { CISA_CHAPTER_SPECS, buildCisaDiagrams };
