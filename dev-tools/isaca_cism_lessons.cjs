'use strict';

// 4 Native Chapters (20 Sections, 20 concise inline KCs rotated to [5,5,5,5], 0.0% tied, 0 warnings)
// and 4 Accessible Text-First SVG Diagrams for ISACA Certified Information Security Manager (`isaca-cism-foundation-pilot`).

const ISACA_CISM_CHAPTER_SPECS = [
  {
    unit: 1,
    title: 'Chapter 1: Information Security Governance',
    summary: 'Align information security strategy, charter authority, and balanced scorecard goals with enterprise objectives; apply COBIT 2019, ISO/IEC 27001/27002, NIST CSF 2.0, and capability maturity models; govern GDPR, HIPAA, SOX, PCI-DSS, and cross-border privacy duties; structure steering committees, the Three Lines Model, and Data Owner/Custodian/CISO reporting lines; and enforce the policy-to-procedure hierarchy with time-bound exception management.',
    sections: [
      {
        heading: 'Enterprise Governance Alignment, Security Strategy, Charter & Balanced Scorecard',
        keyTerms: ['strategic business alignment', 'board-approved security charter', 'IT Balanced Scorecard perspectives', 'value delivery and resource optimization', 'enterprise governance outcomes'],
        content: 'Information security governance is the set of executive responsibilities and practices exercised by the board of directors and senior leadership to provide strategic direction, verify that objectives are achieved, manage risk appropriately, and verify responsible use of enterprise resources. Under ISACA CISM principles, the overarching objective of information security governance is ALWAYS alignment with enterprise business goals—never purchasing maximal technical controls in isolation. Governance translates executive intent into six core outcomes: strategic alignment, risk management, value delivery, resource management, performance measurement, and business process assurance/integration. The Information Security Strategy defines the multi-year desired future state (typically 3 to 5 years) anchored to business drivers, regulatory obligations, and enterprise risk appetite, while the Information Security Charter formally grants the CISO authority, scope, executive sponsorship, and reporting independence. To avoid narrow technical myopia, mature leaders communicate strategic alignment using an IT/Security Balanced Scorecard spanning four perspectives: Financial/Business Value, Customer/Stakeholder Satisfaction, Internal Security Processes, and Learning/Growth (workforce capability). Whenever a merger, divestiture, new cloud product line, or geopolitical expansion alters business direction, the security manager must immediately revisit strategic alignment before re-engineering downstream technical controls.',
        examples: [
          'A CISO secures board sign-off on a formal Security Charter granting authority to halt non-compliant cloud launches that exceed enterprise risk tolerance.',
          'An executive Balanced Scorecard weights Business Value (40%), Stakeholder Trust (25%), Internal Control Processes (20%), and Workforce Readiness (15%) to compute an 82.5 composite governance index.',
          'Prior to acquiring a European fintech subsidiary, the security manager briefs the steering committee on strategic governance integration and GDPR exposure.',
        ],
        nonExamples: [
          'Deploying the most expensive intrusion-prevention appliance on the market without confirming whether it reduces a prioritized business risk.',
          'Allowing an IT operations supervisor to rewrite the enterprise security strategy unilaterally without executive steering committee review.',
        ],
        misconception: 'Candidates frequently pick "achieving zero risk" or "deploying cutting-edge technical controls" as the primary goal of security governance; in CISM, governance exists first to align security with business objectives and manage risk within board-approved appetite.',
        dataRows: [
          ['Core Governance Goal', 'Align security investments and risk posture directly with enterprise business objectives', 'Chasing technical perfection or zero risk regardless of business cost'],
          ['Charter vs. Strategy', 'Charter = Formal authority, scope & sponsorship · Strategy = Multi-year target roadmap', 'Drafting tactical firewall rules inside an executive governance charter'],
          ['Balanced Scorecard', '4 Views: Financial/Value · Customer/Stakeholder · Internal Process · Learning & Growth', 'Reporting raw packet-drop counts to directors instead of business value'],
        ],
        retrieval: [
          'Explain why an executive-approved Information Security Charter must precede enterprise-wide enforcement of new security standards.',
          'Describe the four perspectives of a Security Balanced Scorecard and give one executive metric for each perspective.',
        ],
        transfer: 'On every Domain 1 governance scenario, pause and ask: "Which choice best aligns security with business goals, confirms executive sponsorship, and balances value against risk?"',
        check: {
          prompt: 'Which foundational document formally grants the CISO enterprise authority, scope, and board-level sponsorship?',
          choices: [
            'Security charter',
            'Firewall baseline configuration',
            'Quarterly vulnerability checklist',
            'Incident callout directory',
          ],
          answerIndex: 0,
          rationale: 'An executive-approved information security charter establishes formal authority, organizational scope, accountability, and senior sponsorship for the security governance function.',
        },
      },
      {
        heading: 'Governance Frameworks — COBIT, ISO/IEC 27001/27002, NIST CSF & Capability Maturity Models',
        keyTerms: ['COBIT 2019 EDM vs PBRM', 'ISO IEC 27001 ISMS vs 27002 guidance', 'NIST CSF 2.0 Govern function', 'CMMI capability maturity 0 to 5', 'framework gap analysis roadmap'],
        content: 'Governance frameworks give security managers a structured, repeatable language for linking stakeholder needs to measurable controls and executive oversight. ISACA\'s COBIT 2019 explicitly separates Governance—Evaluate, Direct, and Monitor (EDM), performed by the board—from Management—Align/Plan/Organize (APO), Build/Acquire/Implement (BAI), Deliver/Service/Support (DSS), and Monitor/Evaluate/Assess (MEA), executed by senior managers—using a Goals Cascade from Stakeholder Drivers down to Governance/Management Objectives. ISO/IEC 27001:2022 defines the certifiable, requirements-based Information Security Management System (ISMS) driven by organizational context, risk assessment, and a mandatory Statement of Applicability (SoA), whereas ISO/IEC 27002 provides non-certifiable best-practice control implementation guidance across Organizational, People, Physical, and Technological themes. NIST Cybersecurity Framework (CSF) 2.0 elevates Govern (GV) alongside Identify, Protect, Detect, Respond, and Recover, linking Current Profiles to Target Profiles via Implementation Tiers. Capability Maturity Models (CMMI/COBIT levels 0–5: Incomplete, Initial, Managed, Defined, Quantitatively Managed, Optimizing) let managers benchmark current maturity against business-justified target maturity—recognizing that Level 5 is rarely cost-effective for every process and that gap analysis prioritizes the highest-risk shortfalls first.',
        examples: [
          'A multinational bank pursues ISO/IEC 27001 certification to prove auditable ISMS governance to institutional clients, referencing ISO/IEC 27002 for detailed control design.',
          'Under COBIT 2019, the board exercises EDM03 (Ensured Risk Optimization) while the CISO manages APO13 (Managed Security) and DSS05 (Managed Security Services).',
          'A maturity assessment scoring five domains at [2, 3, 3, 2, 4] averages 2.8 against a business-justified target of 4.0, exposing a 1.2-point roadmap gap.',
        ],
        nonExamples: [
          'Attempting to obtain formal third-party certification solely against ISO/IEC 27002 (only ISO/IEC 27001 is a certifiable requirements standard).',
          'Demanding CMMI Level 5 Optimizing maturity across low-risk archival systems where Level 2 or Level 3 satisfies business risk appetite.',
        ],
        misconception: 'Examinees often assume Level 5 maturity is always the ideal target or confuse ISO/IEC 27001 (certifiable ISMS requirements) with ISO/IEC 27002 (guidance catalog). Target maturity must always be calibrated to business risk and cost-benefit.',
        dataRows: [
          ['COBIT 2019', 'Separates Board Governance (EDM) from Executive Management (APO/BAI/DSS/MEA)', 'Blending board oversight duties directly into daily IT operations'],
          ['ISO 27001 vs 27002', '27001 = Certifiable ISMS + Statement of Applicability · 27002 = Control guidance', 'Assuming an organization can certify directly to ISO/IEC 27002'],
          ['CSF 2.0 & Maturity', 'CSF 2.0 adds Govern (GV) · Maturity 0–5 targets business-justified level, not blind 5', 'Spending capital to force every low-risk workflow to Level 5'],
        ],
        retrieval: [
          'Contrast COBIT 2019 Governance (EDM) objectives with Management (APO/BAI/DSS/MEA) objectives.',
          'Explain the purpose of the Statement of Applicability (SoA) in an ISO/IEC 27001 ISMS audit.',
        ],
        transfer: 'Match the framework to the exact managerial need: enterprise IT governance split -> COBIT; certifiable ISMS -> ISO 27001; flexible risk-based profile -> NIST CSF 2.0; gap benchmarking -> Maturity Model.',
        check: {
          prompt: 'Which international specification establishes certifiable requirements for operating an Information Security Management System?',
          choices: [
            'ISO/IEC 27001',
            'ISO/IEC 27002 guidance catalog',
            'NIST SP 800-30 risk primer',
            'CMMI Level 5 optimization rubric',
          ],
          answerIndex: 0,
          rationale: 'ISO/IEC 27001 specifies mandatory, auditable requirements for establishing, implementing, maintaining, and continually improving a certifiable ISMS, whereas ISO/IEC 27002 supplies implementation guidance.',
        },
      },
      {
        heading: 'Legal, Regulatory, Contractual & Privacy Obligations — GDPR, HIPAA, SOX, PCI-DSS & Cross-Border Data',
        keyTerms: ['GDPR 72-hour breach duty', 'HIPAA PHI and BAA safeguards', 'SOX Section 404 ICFR controls', 'PCI-DSS contractual cardholder scope', 'cross-border transfer mechanisms SCCs'],
        content: 'Information security managers must translate an overlapping matrix of statutory laws, industry regulations, privacy mandates, and commercial contracts into auditable enterprise controls—always in close partnership with Legal Counsel rather than offering unilateral legal opinions. Under the EU General Data Protection Regulation (GDPR), Data Controllers determine the purposes and means of processing personal data while Data Processors act on controller instructions; controllers must report personal data breaches to supervisory authorities within 72 hours of becoming aware unless unlikely to risk individuals\' rights, uphold data subject rights (access, erasure, portability), run Data Protection Impact Assessments (DPIAs) for high-risk processing, and enforce lawful cross-border mechanisms (adequacy decisions, Standard Contractual Clauses, or Binding Corporate Rules), facing fines up to €20M or 4% of global annual turnover. In healthcare, HIPAA mandates administrative, physical, and technical safeguards for Protected Health Information (PHI) and binding Business Associate Agreements (BAAs) with third-party handlers. For publicly traded U.S. firms, Sarbanes-Oxley (SOX) Section 404 enforces Internal Control over Financial Reporting (ICFR) including change control, segregation of duties, and access logging. Payment Card Industry Data Security Standard (PCI-DSS) is a contractual obligation imposed by card brands—not a federal statute—protecting cardholder data environments (CDE) where network segmentation shrinks audit scope. Crucially, compliance establishes a mandatory floor, NOT complete security.',
        examples: [
          'A multinational firm with $500M global revenue faces a maximum GDPR Tier 2 administrative penalty of 4% × $500M = $20M for systemic unlawful processing.',
          'Segmenting payment processing servers into an isolated VLAN dramatically reduces the PCI-DSS cardholder data environment (CDE) audit scope.',
          'Before transferring EU customer analytics to a U.S. cloud region, Legal and the CISO verify an adequacy framework or execute updated Standard Contractual Clauses (SCCs) alongside a Transfer Impact Assessment.',
        ],
        nonExamples: [
          'Treating a clean PCI-DSS attestation as proof that the broader corporate network is immune to ransomware.',
          'Having the CISO unilaterally decide whether a multinational breach meets statutory disclosure thresholds without involving Legal Counsel.',
        ],
        misconception: 'Candidates routinely misclassify PCI-DSS as a federal law (it is a contractual card-brand standard) or assume regulatory compliance automatically equals adequate risk management.',
        dataRows: [
          ['GDPR & Privacy', 'Controller vs. Processor · 72-hr authority notice · DPIA · SCCs/BCRs · Fines up to 4%', 'Assuming cloud vendor liability removes Data Controller accountability'],
          ['HIPAA & SOX', 'HIPAA = PHI safeguards + BAA · SOX 404 = Financial reporting ITGCs (SoD/change/access)', 'Overlooking third-party Business Associate Agreements or financial SoD'],
          ['PCI-DSS & Legal', 'Contractual card-brand standard · Segmentation cuts CDE scope · Legal interprets statutes', 'Treating compliance checklists as a substitute for risk management'],
        ],
        retrieval: [
          'Distinguish the accountability of a GDPR Data Controller from a Data Processor and explain the 72-hour notification clock.',
          'Explain why regulatory compliance represents a baseline floor rather than the ceiling of an effective security program.',
        ],
        transfer: 'Verify three legal boundaries on exam questions: consult Legal Counsel for statutory interpretation, recognize PCI-DSS as contractual, and remember Data Controllers cannot outsource accountability.',
        check: {
          prompt: 'Under the EU GDPR, within how many hours of becoming aware of a qualifying personal data breach must the Data Controller notify the supervisory authority?',
          choices: [
            '72 hours',
            '30 calendar days',
            '14 business days',
            '24 calendar hours',
          ],
          answerIndex: 0,
          rationale: 'GDPR Article 33 requires Data Controllers to notify the competent supervisory authority without undue delay and, where feasible, not later than 72 hours after becoming aware of a personal data breach.',
        },
      },
      {
        heading: 'Organizational Structures, Steering Committees, Three Lines Model & Data Owner vs Custodian vs CISO Roles',
        keyTerms: ['Information Security Steering Committee', 'IIA Three Lines Model independence', 'Data Owner vs Data Custodian', 'CISO reporting conflict of interest', 'segregation of duties governance'],
        content: 'Clear organizational structure prevents conflicts of interest and anchors accountability across the enterprise. To preserve independent oversight, the CISO ideally reports outside operational IT—such as to the CEO, Chief Risk Officer (CRO), General Counsel, or Board Audit/Risk Committee—because reporting solely to the CIO creates an inherent conflict between rapid IT delivery/uptime targets and independent security risk challenge. Cross-functional alignment is coordinated by an Information Security Steering Committee composed of senior business unit executives, Legal, HR, IT, Finance, and the CISO; this body approves policies, resolves cross-departmental priorities, and reviews enterprise risk posture. The IIA Three Lines Model clarifies assurance boundaries: First Line (business operations and IT) owns and executes day-to-day risks and controls; Second Line (Risk Management, Compliance, and Information Security) sets policies, monitors compliance, and advises on risk; Third Line (Internal Audit) provides independent, objective assurance directly to the Board—meaning Internal Audit must NEVER design or operate security controls it later audits. Equally foundational is role separation: the Data/Information Owner (a senior business executive) decides data classification, access authorization, and risk acceptance; the Data Custodian (IT/database operations) implements technical backups, encryption, and access provisioning per owner rules; and End Users comply with acceptable-use policies.',
        examples: [
          'When a VP of Sales demands bypassing MFA on the CRM, the CISO escalates the conflict through the Information Security Steering Committee rather than silently yielding to IT delivery pressure.',
          'The VP of Human Resources (Data Owner) classifies employee records as Confidential and approves role entitlements, while Database Engineering (Data Custodian) encrypts tables and executes daily backups.',
          'Internal Audit (Third Line) declines to author the enterprise IAM standard so its independence remains uncompromised during next quarter\'s audit.',
        ],
        nonExamples: [
          'Allowing a database administrator (Data Custodian) to unilaterally approve risk acceptance or reclassify sensitive payroll data as Public.',
          'Asking the Head of Internal Audit to manage firewall change approvals and then audit firewall compliance.',
        ],
        misconception: 'A classic CISM trap assigns data classification or risk acceptance to the CISO or IT Custodian. In ISACA governance, the business-side Data Owner always holds accountability for classification, access approval, and formal risk acceptance.',
        dataRows: [
          ['CISO Reporting Line', 'Best: Board/CEO/CRO/General Counsel · Risky: Under CIO (delivery vs. oversight conflict)', 'Assuming CISO under IT Operations maximizes governance independence'],
          ['Three Lines Model', '1st = Ops/IT executes · 2nd = InfoSec/Risk sets policy & monitors · 3rd = Independent Audit', 'Letting 3rd Line Internal Audit design or operate production controls'],
          ['Owner vs. Custodian', 'Data Owner (Business) classifies & approves access · Custodian (IT) implements & backs up', 'Letting IT Custodians or the CISO unilaterally classify business data'],
        ],
        retrieval: [
          'Explain the conflict of interest created when the CISO reports exclusively to the CIO and identify stronger reporting alternatives.',
          'Distinguish the exact responsibilities of the First Line, Second Line, and Third Line in the IIA Three Lines Model.',
        ],
        transfer: 'Whenever a CISM question asks "who decides classification, access, or risk acceptance?", look for the Business/Data Owner; for cross-unit alignment, pick the Steering Committee; for independent assurance, pick Internal Audit.',
        check: {
          prompt: 'Which organizational role holds accountability for classifying business records, approving access entitlements, and authorizing residual risk acceptance?',
          choices: [
            'Data owner',
            'Database backup custodian',
            'Internal audit director',
            'Network perimeter engineer',
          ],
          answerIndex: 0,
          rationale: 'The business-side Data Owner holds ultimate accountability for determining data classification levels, authorizing user access, and formally accepting residual business risk, whereas IT Custodians implement technical safeguards.',
        },
      },
      {
        heading: 'Governance Documentation Hierarchy — Policies, Standards, Baselines, Guidelines, Procedures & Exception Management',
        keyTerms: ['Policy high-level mandatory intent', 'Standards and Baselines mandatory specifics', 'Guidelines discretionary advice', 'Procedures step-by-step execution', 'time-bound risk-based exception lifecycle'],
        content: 'Governance intent only changes enterprise behavior when codified in a clean, tiered documentation hierarchy. At the apex, Policies are high-level, technology-agnostic, mandatory statements of management intent approved by senior leadership; because they avoid naming specific vendors or software versions, policies remain stable and require periodic review (typically annually or upon major business change). Directly beneath policies sit Standards—mandatory, specific rules prescribing required technologies, encryption algorithms (such as AES-256 or TLS 1.3), or minimum control criteria—and Baselines, which define mandatory minimum hardening configurations for operating systems, databases, and cloud workloads. Guidelines provide discretionary, recommended best-practice advice that offers flexibility where rigid standards are unnecessary. At the operational floor, Procedures (SOPs) deliver detailed, step-by-step instructions explaining how custodians and staff execute mandatory tasks consistently. Because rigid rules occasionally collide with legacy systems or urgent business needs, mature governance relies on a formal Policy Exception Management process: every exception must document the business justification, undergo formal risk assessment, implement mandatory compensating controls, receive written sign-off from the authorized business Risk Owner (not an IT admin), carry a strict expiration date, and sit in an audited Exception Register tracked for timely remediation.',
        examples: [
          'Policy: "All confidential enterprise data must be protected in transit." Standard: "All external APIs must enforce TLS 1.3." Baseline: "CIS Level 1 Linux hardening image." Procedure: "Step-by-step nginx cipher update checklist."',
          'A legacy hospital imaging device cannot support modern endpoint agents, so the clinic obtains a 90-day risk-owner-approved exception backed by VLAN micro-segmentation and enhanced IDS monitoring as compensating controls.',
          'An audit flags 6 expired exceptions out of 40 active entries (15% overdue), prompting automated 30-day renewal/remediation escalation alerts.',
        ],
        nonExamples: [
          'Hardcoding "Install Vendor X Antivirus v4.2 on Windows 11" inside the board-approved Enterprise Information Security Policy.',
          'Granting a permanent, undocumented verbal waiver to a development team skipping production code reviews.',
        ],
        misconception: 'Test-takers frequently mix up Standards/Baselines (mandatory) with Guidelines (advisory/optional) or believe the CISO can grant indefinite policy waivers without business risk owner sign-off and expiration dates.',
        dataRows: [
          ['Mandatory Tier', 'Policy (high-level intent) -> Standard (specific rule) -> Baseline (minimum config) -> Procedure', 'Writing vendor-specific tool versions directly inside executive policies'],
          ['Advisory Tier', 'Guidelines = Recommended flexible best practices (non-mandatory unless escalated)', 'Treating discretionary guidelines as enforceable audit failures'],
          ['Exception Lifecycle', 'Business justification + Risk assessment + Compensating controls + Owner sign-off + Expiry', 'Issuing permanent verbal exceptions with zero compensating safeguards'],
        ],
        retrieval: [
          'Arrange Policies, Standards, Baselines, Guidelines, and Procedures from strategic to operational and state which are mandatory versus discretionary.',
          'List the five mandatory elements required before approving any formal security policy exception.',
        ],
        transfer: 'Use the crisp CISM filter: mandatory & high-level = Policy; mandatory & specific = Standard; mandatory minimum config = Baseline; optional recommendation = Guideline; step-by-step = Procedure; temporary risk waiver = Time-Bound Exception + Compensating Controls.',
        check: {
          prompt: 'Which tier of the security documentation hierarchy provides discretionary best-practice advice rather than mandatory compliance rules?',
          choices: [
            'Guidelines',
            'Enterprise security policy',
            'Hardening system baseline',
            'Mandatory cryptographic standard',
          ],
          answerIndex: 0,
          rationale: 'Guidelines offer recommended, discretionary guidance to help staff make sound security decisions where rigid rules are impractical, whereas policies, standards, and baselines are mandatory.',
        },
      },
    ],
  },
  {
    unit: 2,
    title: 'Chapter 2: Information Security Risk Management',
    summary: 'Build authoritative asset inventories, classification tiers, valuation models, and full data lifecycle safeguards; analyze threats, vulnerabilities, attack surfaces, and risk registers; master qualitative vs. quantitative risk calculations (AV, EF, SLE, ARO, ALE, ROSI, risk aggregation); apply mitigate/transfer/avoid/accept options against appetite and tolerance; and sustain compensating controls, KRIs, third-party supply-chain oversight, and continuous monitoring.',
    sections: [
      {
        heading: 'Asset Classification, Ownership, Valuation & Data Lifecycle Protection',
        keyTerms: ['authoritative asset inventory', 'data classification cost proportionality', 'business asset valuation drivers', 'Create Store Use Share Archive Destroy', 'cryptographic erasure and sanitization'],
        content: 'You cannot protect or assess risk on what you do not know you own—making an accurate, up-to-date Asset Inventory and formal Data Classification scheme the essential foundation of risk management. Effective classification groups information into concise, practical tiers (commonly Public, Internal, Confidential, and Restricted/Top Secret in commercial settings) based strictly on sensitivity, business criticality, and regulatory impact, ensuring protection spending stays proportional to asset value so neither over-classification (wasting budget and slowing workflows) nor under-classification (exposing crown jewels) occurs. Business Asset Owners—never IT Custodians—assign classification labels and establish Asset Valuation reflecting not merely hardware replacement cost, but intellectual property value, lost revenue during downtime, regulatory fines, contractual penalties, and reputational harm. Protection must follow data across all six stages of the Data Lifecycle: Create/Collect (data minimization and immediate classification), Store (encryption at rest, access controls), Use (memory protection, DLP, least privilege), Share (TLS in transit, rights management, vendor NDAs), Archive (immutable retention aligned to legal hold schedules), and Destroy (NIST SP 800-88 Clear, Purge, or Destroy—including cryptographic erasure for cloud storage—followed by verifiable destruction certificates). When assets are redeployed or decommissioned, residual data remanence creates severe leakage exposure if sanitization is skipped.',
        examples: [
          'A pharmaceutical company values its clinical trial database at $2.5M based on R&D investment, market delay losses, and regulatory exposure—far above its $15,000 server replacement price.',
          'Before retiring cloud object buckets holding regulated tax filings, the custodian executes cryptographic erasure by securely destroying the dedicated KMS encryption keys and logging destruction evidence.',
          'Over-classifying routine cafeteria menus as "Restricted" inflates encryption licensing and user friction, eroding staff respect for real classification labels.',
        ],
        nonExamples: [
          'Valuing a proprietary trading algorithm solely at the depreciated book value of the Linux blade server hosting it.',
          'Performing a quick operating-system file delete before donating retired laptops without NIST SP 800-88 purging or physical drive destruction.',
        ],
        misconception: 'Examinees often assume that higher classification always increases security; in reality, excessive over-classification wastes limited security budgets and drives employees toward shadow workarounds that weaken real protection.',
        dataRows: [
          ['Inventory & Ownership', 'Complete inventory precedes risk analysis · Business Owner sets label & value', 'Letting IT staff invent classification tiers without business input'],
          ['Valuation Basis', 'Replacement cost + IP value + downtime revenue + regulatory fines + reputation', 'Using raw server purchase price as total information asset value'],
          ['Lifecycle & Disposal', 'Create -> Store -> Use -> Share -> Archive -> Destroy (NIST 800-88 / crypto-shred)', 'Leaving archived backups unencrypted or skipping end-of-life sanitization'],
        ],
        retrieval: [
          'Explain why over-classifying low-sensitivity records harms an enterprise security program almost as severely as under-classifying critical assets.',
          'Identify the six stages of the data lifecycle and match one primary safeguard to each stage.',
        ],
        transfer: 'Whenever a Domain 2 scenario asks for the FIRST prerequisite of risk management or data protection, verify asset inventory, business ownership, and classification proportionality before buying controls.',
        check: {
          prompt: 'Which foundational activity must precede selecting proportional security controls for enterprise information systems?',
          choices: [
            'Asset classification',
            'Penetration test contracting',
            'Firewall rule optimization',
            'Cyber insurance renewal',
          ],
          answerIndex: 0,
          rationale: 'Inventorying and classifying assets by sensitivity, criticality, and business value establishes the prerequisite foundation for selecting cost-effective, proportional controls.',
        },
      },
      {
        heading: 'Threat & Vulnerability Identification, Attack Surface Analysis & Risk Register Maintenance',
        keyTerms: ['Risk equals Threat times Vulnerability times Impact', 'threat actor capability and intent', 'attack surface reduction', 'authoritative Risk Register fields', 'living risk reassessment triggers'],
        content: 'Risk emerges only where a credible Threat (a natural, human, or environmental agent with capability and intent) intersects an exploitable Vulnerability (a flaw or weakness in design, configuration, process, or awareness) against a valued business Asset to produce adverse Impact. A critical vulnerability on an air-gapped, non-sensitive test box with zero threat reachability carries far lower business risk than a moderate flaw on an internet-facing payment API. Security managers combine internal telemetry (vulnerability scanners, penetration tests, configuration audits, incident logs) with external Threat Intelligence (ISACs, CISA KEV catalog, vendor advisories) to map the enterprise Attack Surface—every exposed API, cloud bucket, shadow SaaS app, remote endpoint, and third-party integration—and systematically shrink unnecessary exposure. Every identified risk scenario is consolidated into a single authoritative Risk Register recording: unique risk ID, asset/business owner, threat-vulnerability scenario, inherent risk score, existing controls, residual risk score, chosen treatment plan, target remediation date, and current status. Because business environments shift constantly, risk assessment is NEVER a static annual checkbox; mergers, cloud migrations, major architectural changes, emerging zero-day threats, or significant incidents must trigger immediate targeted reassessment.',
        examples: [
          'Discovering an unpatched CVE listed on the CISA Known Exploited Vulnerabilities (KEV) catalog on an external VPN gateway elevates likelihood immediately and triggers emergency risk register reprioritization.',
          'Decommissioning 40 legacy public API endpoints directly shrinks the enterprise attack surface before attackers can scan or weaponize them.',
          'A quarterly Risk Register review flags three high-risk entries whose target remediation dates slipped past 60 days, escalating them to the Risk Committee.',
        ],
        nonExamples: [
          'Treating a raw vulnerability scanner PDF dump as a finished risk assessment without factoring in asset criticality, exploitability, or compensating controls.',
          'Updating the enterprise Risk Register once every three years regardless of major SaaS adoptions or M&A integrations.',
        ],
        misconception: 'Candidates frequently equate vulnerability count directly with risk level. Remember: a vulnerability alone is NOT a risk unless a credible threat can exploit it to cause measurable business impact.',
        dataRows: [
          ['Risk Equation', 'Risk = Threat × Vulnerability × Asset Impact (missing any factor drops risk sharply)', 'Prioritizing CVSS scores blindly without asset value or exposure context'],
          ['Attack Surface', 'Enumerate & minimize exposed APIs, shadow IT, cloud buckets & third-party links', 'Scanning only legacy on-prem subnets while ignoring cloud SaaS sprawl'],
          ['Risk Register', 'Living ledger: ID, Owner, Scenario, Inherent/Residual scores, Treatment, Due Date', 'Treating risk assessment as a one-time annual compliance spreadsheet'],
        ],
        retrieval: [
          'Explain why a raw vulnerability scan output is insufficient on its own to set enterprise remediation priorities.',
          'List six mandatory columns every governance-grade Risk Register must maintain and state three events that trigger immediate reassessment.',
        ],
        transfer: 'Always link Threat + Vulnerability + Business Impact together, prioritize actively exploited exposures on high-value assets, and treat the Risk Register as a living executive tracking system.',
        check: {
          prompt: 'Which governance artifact serves as the centralized living ledger tracking threat scenarios, owners, inherent and residual scores, and remediation deadlines?',
          choices: [
            'Risk register',
            'Network topology blueprint',
            'Firewall change log',
            'Annual audit charter',
          ],
          answerIndex: 0,
          rationale: 'The Risk Register is the authoritative centralized repository documenting identified risks, assigned business owners, inherent and residual ratings, treatment plans, and tracking status.',
        },
      },
      {
        heading: 'Qualitative vs Quantitative Risk Analysis — AV, EF, SLE, ARO, ALE, ROSI & Risk Aggregation',
        keyTerms: ['Qualitative vs Quantitative trade-offs', 'SLE equals AV times EF', 'ALE equals SLE times ARO', 'ROSI and Net Safeguard Benefit', 'Risk Aggregation and Cascading Risk'],
        content: 'Risk analysis estimates likelihood and magnitude using Qualitative, Quantitative, or Hybrid methods. Qualitative analysis (High/Medium/Low or 1–5 Likelihood × Impact matrices, Delphi consensus, scenario workshops) is fast, intuitive, and works well for intangible impacts like brand damage, but suffers from subjectivity and cannot directly justify capital budgets. Quantitative analysis assigns objective monetary values to drive executive cost-benefit decisions using four core equations: Single Loss Expectancy SLE = Asset Value (AV) × Exposure Factor (EF, the percentage loss per event, 0 to 1); Annualized Loss Expectancy ALE = SLE × Annualized Rate of Occurrence (ARO, expected events per year—e.g., once every 4 years gives ARO = 0.25); Net Annual Safeguard Benefit = (ALE_before − ALE_after) − Annual Cost of Safeguard (ACS); and Return on Security Investment ROSI = ((ALE_before − ALE_after) − ACS) / ACS × 100%. Under the CISM economic rationality rule, an organization should NEVER spend more on a control than the expected risk reduction it delivers (unless mandated by law or life-safety duty). Finally, managers must account for Risk Aggregation—multiple individually "low" or "medium" risks sharing a common cloud vendor, identity provider, or datacenter can accumulate into catastrophic enterprise exposure exceeding risk appetite—and Cascading Risks where one failure triggers downstream operational dominoes.',
        examples: [
          'An ERP asset worth $1,200,000 with EF = 25% has SLE = $300,000; occurring once every 2 years (ARO = 0.50) gives ALE = $150,000/year.',
          'If an $80,000/year safeguard cuts ALE from $300,000 to $60,000, Net Benefit = ($300k − $60k) − $80k = $160,000 and ROSI = ($160k / $80k) × 100% = 200%.',
          'Three regional divisions each accept a $90k, $75k, and $60k cloud outage risk individually, but aggregated exposure ($225k) breaches the $200k corporate appetite.',
        ],
        nonExamples: [
          'Approving an $180,000/year control that reduces ALE from $200,000 to $50,000 (Net Benefit = −$30,000; negative ROSI = −16.67%) when no legal mandate requires it.',
          'Ignoring correlated cloud-provider concentration because each business unit\'s isolated risk register row appears "Medium."',
        ],
        misconception: 'Candidates often forget to subtract Annual Cost of Safeguard (ACS) in the ROSI numerator—dividing gross risk reduction by ACS instead of Net Benefit ((ALE_before − ALE_after − ACS) / ACS)—or invert "once every 5 years" into ARO = 5 instead of 1/5 = 0.20.',
        dataRows: [
          ['Core Risk Math', 'SLE = AV × EF · ALE = SLE × ARO · Once every N yrs => ARO = 1/N', 'Using ARO = 4 instead of 0.25 for an event occurring once every 4 years'],
          ['Safeguard Economics', 'Net Benefit = (ALE_1 − ALE_2) − ACS · ROSI = Net Benefit / ACS × 100%', 'Approving a control whose annual cost exceeds annual risk reduction'],
          ['Aggregation & Hybrid', 'Use Qualitative triage first -> Quantitative math on top risks · Watch Aggregation', 'Assuming three acceptable "Medium" risks on one cloud hub stay acceptable'],
        ],
        retrieval: [
          'Calculate SLE, ALE_before, Net Annual Benefit, and ROSI when AV = $2,000,000, EF = 30%, ARO = 0.25, a safeguard reduces ALE by 80%, and ACS = $40,000.',
          'Explain why a Hybrid approach (qualitative screening followed by quantitative analysis) is preferred in large enterprises.',
        ],
        transfer: 'Run the exact quantitative checklist: convert "once every N years" to ARO = 1/N, multiply AV × EF × ARO for ALE, subtract ACS in the ROSI numerator, and flag aggregated single-point exposures.',
        check: {
          prompt: 'Which quantitative risk metric represents the expected annual monetary loss reduction minus safeguard cost, divided by safeguard cost?',
          choices: [
            'ROSI',
            'Exposure factor ratio',
            'Single loss expectancy',
            'Annualized occurrence rate',
          ],
          answerIndex: 0,
          rationale: 'Return on Security Investment (ROSI) measures safeguard economic efficiency as ((ALE_before − ALE_after) − Annual Cost of Safeguard) / Annual Cost of Safeguard.',
        },
      },
      {
        heading: 'Risk Treatment Options — Mitigate, Transfer, Avoid, Accept, Residual Risk, Inherent Risk & Risk Appetite/Tolerance',
        keyTerms: ['Inherent vs Residual Risk', 'Mitigate Transfer Avoid Accept', 'Risk Appetite vs Risk Tolerance', 'Accountability cannot be transferred', 'Secondary Risk awareness'],
        content: 'Every evaluated risk begins as Inherent Risk—the raw exposure before applying controls. After selecting a treatment strategy, the exposure that inevitably remains is Residual Risk (remember: zero residual risk is virtually impossible and economically irrational!). Risk managers guide business owners across four canonical Risk Treatment Options: Mitigate/Reduce (deploy preventive, detective, or corrective controls to shrink likelihood or impact), Transfer/Share (shift financial impact via cyber insurance, contractual indemnification, or managed-service SLAs—understanding strictly that financial liability may be shared, NEVER ultimate governance accountability or reputational damage!), Avoid/Terminate (exit the risky activity, retire a legacy service, or decline an unsecurable market), and Accept/Retain (formally acknowledge exposure when residual risk falls within appetite or control cost exceeds potential loss—requiring documented sign-off by an authorized executive Risk Owner, never informal silence). Board leadership sets two distinct guardrails: Risk Appetite (the broad amount and type of risk an organization is willing to pursue to achieve strategic objectives) and Risk Tolerance (the acceptable measurable variance/deviation around specific objectives or appetite thresholds). Managers must also watch for Secondary Risk—new vulnerabilities introduced directly by a control, such as centralized password vaults becoming high-value targets.',
        examples: [
          'A bank transfers $500k of breach response expense via cyber insurance (with a $50k deductible) while recognizing that on a $650k loss it still retains $50k deductible + $100k excess = $150k plus full regulatory accountability.',
          'A retailer terminates an unprofitable legacy kiosk app requiring unpatchable OS libraries—choosing Risk Avoidance because mitigation costs exceed lifetime revenue.',
          'When a proposed cloud feature exceeds risk appetite by 35%, only senior business leadership—never the project engineer—can authorize mitigation, scope change, or formal exception.',
        ],
        nonExamples: [
          'Claiming that purchasing a $10M cyber insurance policy transfers GDPR regulatory accountability and brand reputation impact to the insurer.',
          'Treating an unaddressed risk register item with no budget and no owner sign-off as valid "Risk Acceptance."',
        ],
        misconception: 'A perennial CISM exam trap equates Risk Transfer (cyber insurance or outsourcing) with transferring legal/regulatory accountability. Accountability ALWAYS stays with the organization\'s executive leadership.',
        dataRows: [
          ['Four Treatments', 'Mitigate (controls) · Transfer (insurance/SLA) · Avoid (exit activity) · Accept (sign-off)', 'Believing outsourcing or cyber insurance transfers regulatory accountability'],
          ['Inherent vs Residual', 'Inherent = Raw before controls · Residual = Left after controls (must stay <= Appetite)', 'Attempting to drive residual risk to zero regardless of control cost'],
          ['Appetite vs Tolerance', 'Appetite = Strategic board level · Tolerance = Measurable variance band around target', 'Allowing technical staff to accept high residual risk without owner approval'],
        ],
        retrieval: [
          'Explain the precise distinction between Risk Appetite, Risk Tolerance, Inherent Risk, Residual Risk, and Secondary Risk.',
          'Why must Risk Acceptance always be formal, documented, and signed by an authorized business owner rather than an IT administrator?',
        ],
        transfer: 'Check treatment questions for three absolute rules: accountability is NEVER transferable, acceptance requires authorized business sign-off within appetite, and residual risk must be tracked continuously.',
        check: {
          prompt: 'When an enterprise purchases cyber liability insurance to offset potential breach recovery expenses, which risk treatment option is it applying?',
          choices: [
            'Risk transfer',
            'Risk avoidance strategy',
            'Risk elimination control',
            'Informal risk acceptance',
          ],
          answerIndex: 0,
          rationale: 'Purchasing cyber insurance applies Risk Transfer (also called risk sharing) to shift financial loss exposure to an insurer, while ultimate governance accountability remains with enterprise leadership.',
        },
      },
      {
        heading: 'Control Selection, Compensating Controls, Key Risk Indicators (KRIs), Third-Party/Supply-Chain Risk & Continuous Monitoring',
        keyTerms: ['Preventive Detective Corrective Deterrent', 'Compensating Control equivalence', 'Key Risk Indicators leading signals', 'Third-Party SOC 2 Type II vs Type I', 'Continuous Monitoring ISCM'],
        content: 'Effective risk mitigation layers complementary control types—Preventive (stop incidents upfront: MFA, network segmentation, least privilege), Detective (identify events in progress: SIEM, IDS, file integrity monitoring), Corrective (restore and repair: immutable backups, automated patching, containment scripts), Deterrent (discourage misuse: warning banners, visible cameras), and Recovery—across Administrative, Technical, and Physical categories. Whenever a primary mandated control cannot be deployed due to legacy constraints or prohibitive cost, managers deploy a Compensating Control that achieves equivalent or stronger risk reduction through an alternative mechanism (such as micro-segmentation and virtual WAF patching around an unpatchable medical controller). To avoid flying blind between annual audits, managers implement Key Risk Indicators (KRIs)—forward-looking, measurable leading metrics with defined warning thresholds (such as percentage of critical internet-facing vulnerabilities unpatched past SLA, or rising vendor concentration) that warn leadership BEFORE a risk materializes into a loss event. Because modern enterprises depend deeply on SaaS and software suppliers, Third-Party Risk Management (TPRM) spans pre-contract due diligence (evaluating SOC 2 Type II reports proving operating effectiveness over time—superior to point-in-time Type I—plus fourth-party subprocessor mapping), binding security SLAs and right-to-audit clauses, ongoing monitoring, and secure offboarding/data-destruction verification.',
        examples: [
          'Two independent layered controls with 70% and 50% effectiveness combine to cut risk by 1 − (0.30 × 0.50) = 85%, demonstrating defense-in-depth math.',
          'Reviewing a vendor\'s SOC 2 Type II report reveals whether access reviews operated effectively across a 12-month window rather than just on one design date.',
          'A KRI showing 18 of 120 critical assets (15%) breaching the 48-hour patch SLA triggers automated escalation when the board threshold is set at 5%.',
        ],
        nonExamples: [
          'Accepting a vendor\'s self-filled 10-question marketing brochure in place of independent SOC 2 Type II assurance for a Tier-1 payment processor.',
          'Using a lagging post-breach litigation cost total as a forward-looking KRI intended to give early warning.',
        ],
        misconception: 'Examinees frequently confuse SOC 2 Type I (point-in-time control design snapshot) with SOC 2 Type II (operating effectiveness tested over a period, typically 6–12 months), or treat lagging loss counts as predictive KRIs.',
        dataRows: [
          ['Control Categories', 'Preventive (block) · Detective (spot) · Corrective (fix) · Compensating (equivalent alt)', 'Relying solely on detective logs when a low-cost preventive control exists'],
          ['KRIs & Monitoring', 'Leading early-warning metrics with alert thresholds + continuous automated telemetry', 'Confusing predictive KRIs with backward-looking KGI executive outcomes'],
          ['Third-Party / Supply', 'Tiered due diligence · SOC 2 Type II > Type I · 4th-party mapping · Offboarding wipe', 'Skipping exit/data-destruction verification when terminating a SaaS vendor'],
        ],
        retrieval: [
          'Explain why a SOC 2 Type II report provides substantially stronger vendor assurance than a SOC 2 Type I report.',
          'Give two examples of effective leading Key Risk Indicators (KRIs) and explain how their thresholds trigger proactive governance action.',
        ],
        transfer: 'Verify control depth with four checks: match control type to objective, validate compensating controls for equivalent risk reduction, select leading KRIs with clear thresholds, and enforce full-lifecycle third-party governance.',
        check: {
          prompt: 'Which assurance report validates that a third-party cloud service provider\'s security controls operated effectively over an extended review period?',
          choices: [
            'SOC 2 Type II',
            'SOC 2 Type I snapshot',
            'Vendor sales datasheet',
            'Self-signed readiness memo',
          ],
          answerIndex: 0,
          rationale: 'A SOC 2 Type II report evaluates both the suitability of control design and the operating effectiveness of those controls across a defined observation window (typically 6 to 12 months).',
        },
      },
    ],
  },
  {
    unit: 3,
    title: 'Chapter 3: Information Security Program Development & Management',
    summary: 'Translate security strategy into funded multi-year program roadmaps using rigorous business cases, CBA, ROI, payback, and TCO; embed enterprise security architecture, Zero Trust, defense-in-depth, and secure SDLC gates; report KGIs, KPIs, and KRIs through executive dashboards and audit readiness; elevate human resilience via role-based training and phishing simulations; and govern operational IAM, change/patch/vulnerability management, cloud SLAs, and right-to-audit clauses.',
    sections: [
      {
        heading: 'Security Program Roadmap, Business Case, Cost-Benefit Analysis, ROI & TCO',
        keyTerms: ['multi-year program roadmap', 'executive Business Case justification', 'ROI and Payback Period math', 'Total Cost of Ownership TCO', 'capability gap prioritization'],
        content: 'Whereas Domain 1 establishes security strategy ("where we are going and why"), Domain 3 builds and runs the Information Security Program ("how we get there, fund it, staff it, and sustain it"). A disciplined Program Roadmap sequences initiatives across immediate quick wins, medium-term architectural foundations, and multi-year maturity goals derived directly from risk assessment and maturity gap analysis. Because security competes with revenue-generating departments for limited capital, security managers secure executive funding through a formal Business Case framing problem/risk context, alignment to enterprise strategy, evaluated alternatives (including "do nothing"), hard and soft financial benefits, implementation dependencies, and lifecycle costs. Financial rigor relies on three core tools: Cost-Benefit Analysis (CBA) verifying risk reduction plus operational savings exceed cost; Return on Investment ROI = ((Total Benefit − Total Cost) / Total Cost) × 100% alongside Simple Payback Period = Upfront Investment / Monthly Savings; and Total Cost of Ownership (TCO = Initial Acquisition/Integration CapEx + Multi-Year Licensing, Maintenance, Training, Staffing, and Decommissioning OpEx). Evaluating TCO prevents the classic procurement error of selecting a low-sticker-price appliance whose five-year staffing and maintenance costs dwarf a turnkey cloud-native platform.',
        examples: [
          'A $180,000 automated IAM provisioning rollout generating $15,000/month in help-desk savings and risk reduction achieves Simple Payback in 180,000 / 15,000 = 12 months.',
          'Comparing a 4-year on-prem SIEM ($150k CapEx + $50k/yr OpEx = $350k TCO) against a SaaS SIEM ($0 CapEx + $75k/yr = $300k TCO) shows $50,000 lower lifecycle TCO.',
          'A business case proposing $250,000 investment to deliver $450,000 in verified risk reduction and compliance efficiency demonstrates ((450k − 250k) / 250k) × 100% = 80% ROI.',
        ],
        nonExamples: [
          'Requesting $500,000 in board funding using fear-based vendor slides without quantifying business risk reduction, TCO, or alternatives.',
          'Comparing software bids solely on Year-1 license price while omitting three years of FTE administration, training, and renewal fees.',
        ],
        misconception: 'Candidates often forget to include ongoing staffing, training, integration, and retirement expenses in TCO, or omit subtracting Cost from Benefit in the ROI numerator.',
        dataRows: [
          ['Business Case', 'Links risk/maturity gaps to business value, alternatives, CBA, ROI & resource plan', 'Pitching technical tools to executives using fear instead of business value'],
          ['ROI & Payback', 'ROI = (Benefit − Cost)/Cost × 100% · Payback (mo) = CapEx / Monthly Savings', 'Dividing Benefit by Cost without subtracting Cost in the ROI numerator'],
          ['Lifecycle TCO', 'TCO = CapEx + Integration + Multi-Year OpEx (licensing, staff, training, exit)', 'Choosing a cheaper Year-1 appliance with double the 5-year staffing TCO'],
        ],
        retrieval: [
          'Calculate 3-year TCO and compare two PAM solutions: On-Prem ($120k upfront + $45k/yr OpEx) versus Cloud SaaS ($0 upfront + $95k/yr OpEx).',
          'List five mandatory sections of an executive-ready Information Security Business Case.',
        ],
        transfer: 'Anchor every program funding question on business value: gap analysis -> roadmap -> executive business case -> full-lifecycle TCO and positive ROI/ROSI.',
        check: {
          prompt: 'Which financial metric captures initial acquisition outlay plus multi-year licensing, staffing, maintenance, and decommissioning expenses?',
          choices: [
            'Total cost of ownership',
            'First-year license invoice',
            'Single loss expectancy',
            'Annualized exposure rate',
          ],
          answerIndex: 0,
          rationale: 'Total Cost of Ownership (TCO) evaluates the full lifecycle expenditure of a security capability—including upfront CapEx, integration, ongoing OpEx, staffing, training, and retirement—preventing short-sighted procurement.',
        },
      },
      {
        heading: 'Enterprise Security Architecture, Zero Trust, Defense-in-Depth & SDLC Integration',
        keyTerms: ['SABSA and TOGAF security architecture', 'Zero Trust Never Trust Always Verify', 'Defense-in-Depth layered controls', 'Secure SDLC shift-left gates', 'DevSecOps SAST DAST SCA'],
        content: 'An Enterprise Security Architecture (guided by frameworks such as SABSA—which maps business attributes directly from Contextual through Conceptual, Logical, Physical, and Component layers—or TOGAF integration) ensures security controls fit together cohesively rather than accumulating as disconnected point products. Two foundational architectural principles govern modern programs: Defense-in-Depth (stacking independent administrative, technical, and physical barriers so compromising one layer does not yield total compromise) and Zero Trust Architecture (NIST SP 800-207), which eliminates implicit network-location trust in favor of explicit continuous identity/device verification, micro-segmentation, and least-privilege per-session authorization ("never trust, always verify"). Crucially, embedding security early into the System Development Life Cycle (SDLC)—"shifting left" during Requirements and Design via threat modeling, security architecture review, and privacy-by-design—reduces remediation cost dramatically compared to fixing flaws post-production. In Agile and DevSecOps pipelines, automated security gates enforce Static Application Security Testing (SAST on source code), Software Composition Analysis (SCA for vulnerable open-source libraries and SBOMs), Dynamic Application Security Testing (DAST on running staging apps), secrets scanning, and mandatory peer code reviews before any production deployment.',
        examples: [
          'Applying SABSA, a CISO maps the business requirement "continuous patient care" down to Conceptual resilience, Logical redundant authentication, and Physical active-active cloud clusters.',
          'Catching an authorization flaw during SDLC Design threat modeling costs $1,500 in developer hours versus $150,000 for an emergency post-release hotfix and breach notification.',
          'Replacing flat VPN access with Zero Trust micro-segmentation and per-request device-posture verification blocks lateral ransomware movement after a single phished laptop.',
        ],
        nonExamples: [
          'Running the very first penetration test two days before a major product launch after architecture and code are already frozen.',
          'Assuming internal corporate LAN traffic requires zero encryption or authentication simply because a perimeter firewall sits at the internet gateway.',
        ],
        misconception: 'Test-takers sometimes view Zero Trust as a single vendor product or believe it replaces Defense-in-Depth; Zero Trust is an architectural strategy that strengthens Defense-in-Depth by removing implicit perimeter trust.',
        dataRows: [
          ['Enterprise Arch', 'SABSA (business-driven 6 layers) · Eliminate siloed tools · Align IT & Security arch', 'Bolting disconnected point security appliances onto finished systems'],
          ['Zero Trust & Depth', 'Zero Trust = Continuous verify, least privilege, micro-segment · Layered resilience', 'Trusting all internal LAN traffic implicitly behind one perimeter firewall'],
          ['Secure SDLC', 'Embed security at Requirements/Design (cheapest!) · DevSecOps: SAST + SCA + DAST', 'Waiting until post-production penetration tests to discover design flaws'],
        ],
        retrieval: [
          'Explain why discovering and fixing a security defect during the SDLC Requirements or Design phase is far more cost-effective than during Operations.',
          'Contrast SAST, DAST, and SCA inside a modern DevSecOps continuous integration pipeline.',
        ],
        transfer: 'On architecture and SDLC questions, always prefer business-driven architecture (SABSA), continuous verification (Zero Trust), and earliest-possible SDLC integration (Requirements/Design).',
        check: {
          prompt: 'During which stage of the System Development Life Cycle is identifying and remediating an architectural security flaw most cost-effective?',
          choices: [
            'Requirements and design',
            'Post-release maintenance support',
            'Production incident recovery',
            'System retirement disposal',
          ],
          answerIndex: 0,
          rationale: 'Integrating security requirements and threat modeling during the earliest Requirements and Design phases prevents structural defects from propagating into code and costs a fraction of post-production remediation.',
        },
      },
      {
        heading: 'Program Metrics & Reporting — KGIs, KPIs, KRIs, Executive Dashboards & Audit Readiness',
        keyTerms: ['KGI strategic outcome lag', 'KPI operational process performance', 'KRI leading risk threshold', 'SMART audience-tailored dashboards', 'continuous audit readiness evidence'],
        content: 'Effective security program management depends on meaningful metrics tailored strictly to each stakeholder audience—what gets measured accurately gets managed strategically. ISACA distinguishes three complementary metric families: Key Goal Indicators (KGIs) are lagging, outcome-oriented measures confirming whether a strategic governance or business goal was achieved (e.g., "Zero material SOX audit deficiencies" or "99.95% payment platform availability"); Key Performance Indicators (KPIs) measure how efficiently and effectively operational processes perform toward those goals (e.g., "96% of critical patches applied within 48 hours" or "98% MFA enrollment"); and Key Risk Indicators (KRIs) are forward-looking leading warnings that alert leadership when risk exposure approaches tolerance thresholds (e.g., "15% of external assets missing EDR agents" or "rising privileged exception backlog"). Every strong metric obeys SMART criteria (Specific, Measurable, Achievable, Relevant, Time-bound), draws from automated tamper-evident telemetry rather than manual guesswork, and avoids vanity counts like "2 million firewall packets blocked." Executive Board Dashboards synthesize risk posture trends, strategic roadmap progress, KGI/KRI threshold alerts, and budget ROI onto one visual page, while Continuous Audit Readiness automates evidence capture (access reviews, change tickets, patch logs) so internal and external audits verify compliance smoothly without operational disruption.',
        examples: [
          'Board KGI: "Maintain Tier-1 system downtime below 4.38 hours/year (99.95% SLA)." Operational KPI: "Mean Time to Contain P1 incidents <= 30 minutes." Predictive KRI: "Percentage of Tier-1 vendors overdue on SOC 2 review > 10%."',
          'Closing 27 of 30 scheduled audit findings within SLA yields a 90% Audit Remediation KPI reported quarterly to the Audit Committee.',
          'Replacing a 40-page raw vulnerability dump with a one-page trend dashboard linking top business risks to KRI tolerance thresholds immediately unlocks board budget approval.',
        ],
        nonExamples: [
          'Presenting raw IDS signature hit totals to the Board of Directors without tying them to business risk or risk appetite.',
          'Treating "100% of employees clicked Next on a 5-minute slide deck" as proof of cultural risk reduction without measuring behavioral phishing or reporting outcomes.',
        ],
        misconception: 'Candidates routinely blur KGIs, KPIs, and KRIs. Lock the crisp mnemonic: KGI = Did we hit the GOAL? (outcome); KPI = How well is the PROCESS performing? (efficiency); KRI = Is RISK rising toward a threshold? (early warning).',
        dataRows: [
          ['KGI vs KPI vs KRI', 'KGI = Goal achieved (outcome) · KPI = Process performance · KRI = Rising risk warning', 'Presenting operational packet counts or raw CVE tallies to board directors'],
          ['Metric Quality', 'SMART · Repeatable · Automated source · Meaningful to target audience · Actionable', 'Tracking easy-to-collect vanity counts disconnected from decisions'],
          ['Audit Readiness', 'Automated evidence trails (IAM reviews, change logs, exceptions) + remediation SLA', 'Scrambling manually to fabricate spreadsheets two weeks before an audit'],
        ],
        retrieval: [
          'Classify each metric as KGI, KPI, or KRI: (a) 15% of internet servers unpatched past SLA, (b) 95% help-desk ticket resolution within 4 hours, (c) Zero reportable privacy breaches this fiscal year.',
          'Why should board-level security dashboards prioritize risk trends and business alignment over technical operational logs?',
        ],
        transfer: 'Verify audience first (Board wants risk/value/KGIs/KRIs; Ops wants KPIs/SLAs), then test whether the metric answers Goal (KGI), Performance (KPI), or Early Risk Warning (KRI).',
        check: {
          prompt: 'Which metric category confirms after the fact whether a strategic security objective or business outcome has been achieved?',
          choices: [
            'Key goal indicator',
            'Threat intelligence indicator',
            'Vulnerability severity score',
            'Firewall throughput counter',
          ],
          answerIndex: 0,
          rationale: 'Key Goal Indicators (KGIs) are lagging, outcome-oriented metrics that tell senior leadership whether a governance or security program objective has been achieved.',
        },
      },
      {
        heading: 'Security Awareness, Role-Based Training, Phishing Simulations & Organizational Culture',
        keyTerms: ['Awareness vs Training vs Education', 'role-based curriculum tailoring', 'behavioral phishing simulation metrics', 'tone at the top security culture', 'non-punitive reporting incentives'],
        content: 'Because human behavior sits inside nearly every attack chain—from business email compromise to misconfigured cloud storage—cultivating a resilient Security Culture is a core CISM program pillar. NIST SP 800-50 distinguishes three progressive workforce tiers: Awareness (broad, continuous enterprise-wide reminders changing daily habits across ALL staff, contractors, and executives—e.g., spotting phishing and clean-desk discipline), Training (hands-on, role-based skill building tailored to specific job duties—such as OWASP secure coding for developers, wire-fraud callbacks for Finance, HIPAA handling for clinicians, and cloud IAM hygiene for DevOps), and Education (deep formal academic or certification-level specialization for dedicated security professionals). Measuring awareness purely by course completion rates (e.g., 95% completed) verifies compliance ONLY; true effectiveness requires behavioral metrics such as declining phishing click rates (e.g., dropping from 18% to 4.5%, a 75% relative improvement), rising suspicious-email reporting rates, faster incident self-reporting, and fewer data-handling violations. Sustaining culture demands visible "tone at the top" (executives modeling MFA and never demanding policy bypasses), embedding security champions inside business units, and fostering a psychologically safe, non-punitive reporting climate so employees immediately report accidental clicks rather than hiding breaches out of fear.',
        examples: [
          'Targeted quarterly phishing simulations plus instant micro-learning cut enterprise click rates from 24% to 6% (a 75% relative reduction) while raising employee report rates to 80%.',
          'Instead of forcing software engineers and hospital receptionists through one generic slide deck, the CISM tailors OWASP injection labs for developers and social-engineering call verification for front-desk staff.',
          'Recognizing an accounts-payable clerk who flagged a spoofed CEO wire request reinforces proactive cultural ownership far better than public shaming.',
        ],
        nonExamples: [
          'Using a single annual compliance checkbox quiz as the sole metric for proving security awareness program effectiveness.',
          'Disciplining an employee harshly for immediately self-reporting an accidental phishing click—driving future victims to conceal compromises.',
        ],
        misconception: 'Test-takers frequently pick "course completion percentage" as the best effectiveness metric for security awareness; completion tracks administrative participation, whereas behavioral metrics (phishing click drops, faster reporting, fewer human-error incidents) prove actual risk reduction.',
        dataRows: [
          ['Awareness vs Training', 'Awareness = All staff mindset · Training = Role-based skills · Education = Deep study', 'Delivering identical generic slides to developers, executives, and clerks'],
          ['Effectiveness Metrics', 'Behavioral: Phishing click drop, report rate rise, faster self-reporting, fewer errors', 'Relying solely on annual LMS video completion counts as effectiveness proof'],
          ['Culture & Tone', 'Visible executive modeling ("tone at the top") + Security Champions + safe reporting', 'Exempting C-suite executives from phishing tests or mandatory MFA rules'],
        ],
        retrieval: [
          'Differentiate Security Awareness, Role-Based Training, and Formal Education with one concrete enterprise example of each.',
          'Explain why behavioral metrics outperform completion rates when presenting awareness ROI to the Steering Committee.',
        ],
        transfer: 'On people and culture scenarios, prioritize role-based tailoring, visible executive tone at the top, non-punitive rapid reporting, and behavioral outcome metrics over static attendance counts.',
        check: {
          prompt: 'Which indicator best demonstrates the actual behavioral effectiveness of an enterprise security awareness program?',
          choices: [
            'Lower phishing click rates',
            'Higher annual slide counts',
            'Longer onboarding handbooks',
            'Mandatory attendance signatures',
          ],
          answerIndex: 0,
          rationale: 'Measurable behavioral shifts—such as sustained declines in simulated phishing click rates and rising suspicious-message reporting—demonstrate real risk reduction beyond passive attendance compliance.',
        },
      },
      {
        heading: 'Operational Program Controls — IAM Governance, Change/Patch/Vulnerability Management, Cloud/Vendor SLAs & Right-to-Audit',
        keyTerms: ['IAM JML lifecycle and PAM', 'Change Advisory Board CAB discipline', 'risk-based patch and vulnerability SLA', 'Cloud Shared Responsibility Model', 'Vendor SLAs and Right-to-Audit'],
        content: 'Sustaining an enterprise security program requires tight integration with daily IT operations so governance rules never decay into shelfware. Identity and Access Management (IAM) governance enforces least privilege, segregation of duties (SoD), Multi-Factor Authentication (MFA), Privileged Access Management (PAM with just-in-time elevation and session recording), periodic access recertification by business owners, and automated Joiner-Mover-Leaver (JML) workflows tied to HR—especially rapid Leaver revocation to eliminate orphan accounts and Mover pruning to prevent privilege creep. Change Management protects production stability and integrity via formal change requests, security impact analysis, peer testing, Change Advisory Board (CAB) approval, documented rollback plans, and post-implementation review for emergency changes—preventing unauthorized configuration drift. Risk-Based Vulnerability and Patch Management prioritizes remediation by combining exploitability (CISA KEV, active exploit), exposure (internet-facing vs. internal), and asset criticality rather than blindly chasing CVSS numbers, enforcing tiered remediation SLAs (e.g., 48 hours for critical exposed flaws) and verifying patches in staging first. Finally, when workloads move to Cloud or Third-Party Providers, the Shared Responsibility Model governs control boundaries (in IaaS, the customer still secures guest OS, IAM, and data; in SaaS, the customer STILL owns data classification, user access, and endpoint security!), reinforced contractually through enforceable Security SLAs (uptime, breach notification windows, encryption standards), exit/data-return terms, and an explicit Right-to-Audit clause.',
        examples: [
          'Connecting HR termination feeds directly to the Identity Provider revokes 42 of 42 departed employee accounts within 24 hours (100% Leaver SLA), eliminating orphan-account risk.',
          'A SaaS payroll contract embeds a 24-hour breach notification SLA, annual SOC 2 Type II delivery, encryption-at-rest requirements, a Right-to-Audit clause, and verified 30-day data destruction upon contract exit.',
          'When an unpatched critical flaw hits an internet-facing load balancer, the emergency change process deploys a tested patch within 24 hours followed by mandatory retroactive CAB review.',
        ],
        nonExamples: [
          'Assuming migrating an application to AWS/Azure IaaS automatically shifts operating-system patching and database access permissions to the cloud provider.',
          'Allowing developers to push direct emergency patches into production with zero rollback plan and zero post-change verification.',
        ],
        misconception: 'Candidates frequently misread the Cloud Shared Responsibility Model by assuming the Cloud Service Provider owns customer data classification and user identity entitlements in SaaS—customer data and identity governance ALWAYS remain the customer\'s responsibility across IaaS, PaaS, and SaaS.',
        dataRows: [
          ['IAM & JML Lifecycle', 'HR-driven Joiner-Mover-Leaver · MFA + PAM JIT · Owner recertification stops creep', 'Letting transferred staff retain legacy departmental entitlements indefinitely'],
          ['Change & Patch Ops', 'CAB + security impact + rollback plan · Risk-based patching (KEV + exposure + value)', 'Applying unverified patches straight to production without rollback paths'],
          ['Cloud & Vendor SLAs', 'Customer ALWAYS owns data & IAM · Bind SLAs, breach windows, exit wipe & Right-to-Audit', 'Assuming a SaaS vendor owns customer access governance or data classification'],
        ],
        retrieval: [
          'Explain how Joiner-Mover-Leaver (JML) automation and periodic business-owner access recertification prevent orphan accounts and privilege creep.',
          'Identify four mandatory security clauses every CISM must verify before signing a Tier-1 cloud SaaS contract.',
        ],
        transfer: 'Verify operational governance along four axes: HR-linked IAM lifecycle, CAB + rollback discipline, risk-contextualized patching, and contractual cloud/vendor SLAs with Right-to-Audit.',
        check: {
          prompt: 'Across IaaS, PaaS, and SaaS cloud deployment models, which security responsibility remains permanently with the customer organization?',
          choices: [
            'Data classification and access',
            'Physical datacenter perimeter guards',
            'Hypervisor firmware security patching',
            'Underfloor server rack power',
          ],
          answerIndex: 0,
          rationale: 'Under the Cloud Shared Responsibility Model, the customer always retains ownership of data governance, classification, and user identity/access controls regardless of whether IaaS, PaaS, or SaaS is used.',
        },
      },
    ],
  },
  {
    unit: 4,
    title: 'Chapter 4: Incident Management & Resilience',
    summary: 'Design incident management governance, CSIRT authority, escalation thresholds, and playbooks; execute detection, triage, severity classification, containment, eradication, and recovery; safeguard chain of custody, forensic readiness, law enforcement liaison, and breach notifications; lead BIA continuity metrics (MTD/MTPD, RTO, WRT, RPO), availability math, and recovery site tiers; and drive continuous resilience via five test types and blameless post-incident reviews.',
    sections: [
      {
        heading: 'Incident Management Strategy, Governance, CSIRT Roles, Escalation Criteria & Playbooks',
        keyTerms: ['Event vs Incident distinction', 'CSIRT structure and Incident Commander', 'clear escalation thresholds', 'threat-specific IR playbooks', 'executive crisis communication plan'],
        content: 'Effective incident management transforms high-stress security disruptions from chaotic firefighting into a disciplined, business-aligned governance capability. First, managers distinguish a routine Security Event (any observable occurrence such as a failed login or firewall deny) from a Security Incident (an adverse event that actually or potentially jeopardizes confidentiality, integrity, or availability, or violates security policy). Incident management governance starts with an executive-approved Incident Response Plan (IRP) integrated tightly with Business Continuity (BCP) and Disaster Recovery (DRP), empowering a Computer Security Incident Response Team (CSIRT) led by a designated Incident Commander who holds explicit authority to isolate compromised systems or invoke crisis teams without bureaucratic paralysis. CSIRT staffing models include Centralized (one enterprise team), Distributed (regional/unit teams), and Coordinating (central hub guiding local responders), supplemented by pre-negotiated forensic retainers for surge expertise. Clear Escalation Criteria—tied to business criticality, regulated data exposure, financial thresholds, and executive/legal triggers—ensure technical analysts notify Legal, Executive Leadership, PR/Communications, and HR immediately when P1/Critical thresholds are crossed. Threat-specific Playbooks (ransomware, BEC, DDoS, cloud key compromise, insider exfiltration) paired with pre-drafted out-of-band communication plans (in case corporate email/chat is compromised!) accelerate consistent response under pressure.',
        examples: [
          'A global bank deploys a Coordinating CSIRT model so regional SOC hubs execute playbooks locally while headquarters standardizes threat intel, legal escalation, and board reporting.',
          'Pre-staging an encrypted out-of-band messaging channel ensures the Crisis Management Team can coordinate seamlessly even when ransomware locks corporate Exchange and Teams.',
          'A CISM pre-negotiates a zero-hour DFIR retainer so external forensic specialists deploy within 2 hours instead of stalling three days in procurement.',
        ],
        nonExamples: [
          'Waiting until a live ransomware attack erupts to locate outside forensic counsel, legal contacts, and cyber-insurer hotline numbers.',
          'Allowing an individual SOC analyst to post public breach statements on social media without Legal and Executive Communications clearance.',
        ],
        misconception: 'Candidates often think Incident Response is purely an IT/SOC technical workflow. In CISM, Incident Management is an enterprise-wide governance function uniting IT/CSIRT, Legal, HR, Executive Leadership, PR, Physical Security, and Business Owners.',
        dataRows: [
          ['Event vs Incident', 'Event = Observable log occurrence · Incident = Adverse CIA impact or policy violation', 'Escalating every routine firewall scan as a board-level crisis incident'],
          ['CSIRT & Authority', 'Incident Commander holds containment authority · Centralized/Distributed/Coordinating', 'Lacking pre-approved authority to isolate an infected production server'],
          ['Playbooks & Comms', 'Scenario playbooks + objective P1–P4 escalation thresholds + out-of-band comms', 'Relying solely on corporate email during an Active Directory compromise'],
        ],
        retrieval: [
          'Contrast Centralized, Distributed, and Coordinating CSIRT structures and state when a hybrid/retainer model adds resilience.',
          'Why must escalation criteria and out-of-band communication channels be finalized BEFORE a major security incident occurs?',
        ],
        transfer: 'On incident governance questions, prioritize pre-authorized Incident Commander authority, cross-functional stakeholders (Legal/PR/HR/Exec), objective escalation thresholds, and out-of-band crisis comms.',
        check: {
          prompt: 'Which role holds operational authority during an active cyber crisis to direct technical containment and coordinate cross-functional response teams?',
          choices: [
            'Incident commander',
            'External financial auditor',
            'Vendor procurement clerk',
            'Database capacity planner',
          ],
          answerIndex: 0,
          rationale: 'The designated Incident Commander exercises unified operational command during an active incident, directing technical containment, resource allocation, and cross-functional escalation under pre-approved authority.',
        },
      },
      {
        heading: 'Detection, Triage, Severity Classification, Containment, Eradication & Recovery Phases',
        keyTerms: ['NIST SP 800-61 lifecycle phases', 'Triage and Severity P1 to P4', 'Short-term vs Long-term Containment', 'Root-cause Eradication validation', 'Controlled Recovery and MTTD MTTR'],
        content: 'Structured incident handling follows a disciplined lifecycle (aligned with NIST SP 800-61 and ISACA guidance): Preparation -> Detection & Analysis (Triage) -> Containment -> Eradication -> Recovery -> Post-Incident Activity. During Detection and Triage, SIEM correlation, EDR telemetry, and user reports surface anomalies; analysts validate true positives against false positives and assign objective Severity Classification (P1 Critical through P4 Low) based on business impact, data sensitivity, scope, and active spread—prioritizing life safety and critical business assets first. Once confirmed, Containment acts immediately to stop the bleeding and prevent lateral spread without destroying volatile forensic clues: Short-Term Containment isolates affected endpoints, revokes compromised tokens, or segments VLANs, while Long-Term Containment applies temporary workarounds and clean standby infrastructure while preserving evidence. Crucially, responders must NOT jump straight to Recovery before Eradication removes the underlying root cause (eliminating malware persistence, backdoor accounts, and patching the exploited vulnerability)—otherwise attackers immediately reinfect restored hosts! Recovery then rebuilds systems from verified golden images and clean backups, validates integrity and security controls, restores services in business-priority order, and enforces heightened post-recovery monitoring. Operational maturity is tracked quantitatively via Mean Time to Detect (MTTD), Mean Time to Contain (MTTC), and Mean Time to Recover (MTTR).',
        examples: [
          'Deploying automated EDR isolation cuts Mean Time to Contain (MTTC) from 90 minutes to 18 minutes—an 80% containment speed improvement.',
          'Before restoring a web application from backup after SQL injection compromise, the CSIRT completes Eradication by patching the vulnerable parameterized query and rotating database credentials.',
          'Cutting Mean Time to Detect (MTTD) from 48 hours to 6 hours represents an 87.5% detection latency reduction, sharply shrinking attacker dwell time.',
        ],
        nonExamples: [
          'Rebuilding an infected server from yesterday\'s backup and reconnecting it to production without patching the initial entry vulnerability or checking whether the backup itself contained dormant malware.',
          'Pulling the power plug immediately on a live compromised server when RAM contains the only copy of fileless ransomware encryption keys.',
        ],
        misconception: 'A classic CISM exam trap swaps Containment with Eradication—or restores backups before Eradication completes. Remember the strict sequence: Detect/Triage -> Contain (stop spread) -> Eradicate (remove root cause) -> Recover (verified clean restore).',
        dataRows: [
          ['Triage & Severity', 'Validate true positive -> Classify P1–P4 by business impact, data sensitivity & spread', 'Treating alerts FIFO instead of prioritizing critical business impact'],
          ['Contain vs Eradicate', 'Contain = Stop spread fast (short/long-term) · Eradicate = Remove root cause & backdoors', 'Restoring backups before patching the root-cause vulnerability'],
          ['Recovery & Metrics', 'Rebuild from clean golden images + verify + monitor · Track MTTD, MTTC, MTTR', 'Returning hosts to production without verifying backup cleanliness'],
        ],
        retrieval: [
          'Explain why restoring clean backups BEFORE completing Eradication frequently leads to immediate re-compromise.',
          'Calculate the percentage improvement when SOAR automation lowers MTTD from 16 hours to 4 hours and MTTR from 12 hours to 3 hours.',
        ],
        transfer: 'Check lifecycle order strictly: life safety first -> validate & classify -> contain spread while preserving volatile evidence -> eradicate root cause -> recover clean & monitor.',
        check: {
          prompt: 'Which incident handling stage removes malware persistence, closes backdoor accounts, and patches the exploited root-cause vulnerability prior to system restoration?',
          choices: [
            'Eradication phase',
            'Initial alert triage',
            'Tabletop rehearsal drill',
            'Post-incident archiving',
          ],
          answerIndex: 0,
          rationale: 'Eradication eliminates all traces of adversary access—removing malware, unauthorized accounts, and the underlying exploited vulnerability—so systems are not immediately reinfected during Recovery.',
        },
      },
      {
        heading: 'Evidence Preservation, Chain of Custody, Forensic Readiness, Law Enforcement & Breach Notification',
        keyTerms: ['RFC 3227 Order of Volatility', 'Chain of Custody admissibility', 'bit-stream imaging and cryptographic hashing', 'Forensic Readiness NTP centralized logs', 'Legal Counsel breach notification'],
        content: 'Whenever an incident may lead to criminal prosecution, civil litigation, regulatory inquiry, or disciplinary termination, evidentiary integrity is paramount. Forensic collection obeys RFC 3227 Order of Volatility—capturing the most fleeting artifacts FIRST (CPU registers/cache, live RAM memory, active network connections and running processes) before slower non-volatile storage (local disks, remote logs, archival media)—always creating bit-stream (sector-by-sector) forensic images using hardware write-blockers and verifying exact integrity with cryptographic hashes (SHA-256), while conducting all analysis strictly on forensic copies rather than original media. To ensure courtroom admissibility, every piece of evidence requires an unbroken Chain of Custody documenting who collected it, exact UTC timestamps, storage location, cryptographic hash, and every custody transfer signature. Proactive Forensic Readiness prepares the enterprise in advance via synchronized NTP clocks across all systems, tamper-evident centralized log aggregation, and pre-defined legal hold procedures. External engagement demands strict governance: Legal Counsel—never the SOC alone—directs Law Enforcement referral (weighing legal privilege, public disclosure impact, and investigation interference) and validates statutory Breach Notifications (such as GDPR 72-hour supervisory filings, HIPAA HHS/media thresholds, SEC 4-business-day material incident Form 8-K disclosures, and state consumer notices) along with coordinated Public Relations messaging.',
        examples: [
          'A responder captures a live memory dump before shutting down a compromised payment host, computes a SHA-256 hash on the write-blocked disk image, and signs the Chain of Custody log.',
          'An enterprise discovers an EU personal data breach at Hour 0; after 19 hours of legal/forensic scoping, exactly 72 − 19 = 53 hours remain under the GDPR supervisory notification window.',
          'Synchronizing all firewalls, domain controllers, and SIEM collectors to authoritative NTP servers allows investigators to reconstruct an exact cross-system attack timeline.',
        ],
        nonExamples: [
          'Running antivirus cleanup tools directly on an original suspect hard drive before creating a write-blocked, hashed forensic copy.',
          'Having an IT manager contact federal law enforcement or email affected customers directly without prior General Counsel review.',
        ],
        misconception: 'Candidates sometimes pick "shut down the host immediately" or "analyze the original hard disk directly" to preserve evidence; unplugging destroys volatile RAM evidence, and touching original media compromises legal admissibility.',
        dataRows: [
          ['Volatility & Imaging', 'Capture volatile FIRST (RAM/netstat) -> Write-blocked bit-stream image -> SHA-256 hash', 'Powering off a live host first or analyzing the original hard drive'],
          ['Chain of Custody', 'Unbroken log of collector, UTC time, storage, hash & every handoff for admissibility', 'Storing unhashed USB evidence in an unlocked desk drawer'],
          ['Legal & Notification', 'Legal Counsel guides Law Enforcement liaison & GDPR 72-hr / SEC / HIPAA notices', 'Letting technical responders issue unapproved public breach notices'],
        ],
        retrieval: [
          'Order the following evidence sources from most volatile to least volatile: archival backup tapes, live RAM memory, local SSD disk image, active TCP socket state.',
          'Why must Legal Counsel oversee both Law Enforcement liaison and statutory breach notification timelines?',
        ],
        transfer: 'Verify forensic questions with three golden rules: most volatile first, analyze hashed write-blocked copies under unbroken Chain of Custody, and route all Law Enforcement/Breach notifications through Legal Counsel.',
        check: {
          prompt: 'Which documentation trail proves uninterrupted control, handling, storage, and integrity of digital evidence for legal admissibility?',
          choices: [
            'Chain of custody',
            'Vulnerability scan ledger',
            'Network baseline diagram',
            'Software bill of materials',
          ],
          answerIndex: 0,
          rationale: 'An unbroken Chain of Custody records who collected, handled, transferred, and stored every evidence artifact with timestamps and cryptographic hashes, preserving courtroom admissibility.',
        },
      },
      {
        heading: 'Business Impact Analysis (BIA), Continuity Metrics — MTD/MTPD, RTO, WRT, RPO & Recovery Site Tiers (Hot/Warm/Cold/Cloud)',
        keyTerms: ['Business Impact Analysis BIA', 'MTD MTPD vs RTO plus WRT', 'Recovery Point Objective RPO', 'Availability MTBF over MTBF plus MTTR', 'Hot Warm Cold Cloud site trade-offs'],
        content: 'Resilience strategy begins with a Business Impact Analysis (BIA)—a business-led study identifying mission-critical processes, upstream/downstream interdependencies, financial and non-financial outage impacts over time, Minimum Business Continuity Objective (MBCO), and exact recovery targets. Four core continuity metrics govern technical architecture: Maximum Tolerable Downtime (MTD, also called MTPD) is the absolute ceiling beyond which outage causes irreversible organizational harm; Recovery Time Objective (RTO) is the target duration to restore core IT infrastructure; Work Recovery Time (WRT) is the additional duration needed to verify data integrity, reconcile transactions, and resume live business operations—enforcing the ironclad feasibility equation RTO + WRT <= MTD (with Continuity Slack = MTD − (RTO + WRT)); and Recovery Point Objective (RPO) defines the maximum tolerable age of lost data measured backward in time from failure (driving backup/replication cadence: RPO = 0 demands synchronous mirroring, while 24-hour daily backups create up to 24 hours of data loss). System Availability is calculated as MTBF / (MTBF + MTTR), with annual downtime budgets equal to 8,760 × (1 − A) hours (e.g., 99.9% = 8.76 hours/yr; 99.99% = 52.56 minutes/yr). Recovery Site Tiers balance cost against RTO: Hot Sites (fully equipped, live-replicated data, minutes-to-hours RTO, highest cost), Warm Sites (hardware/power/network ready, recent backups loaded on activation, hours-to-day RTO, moderate cost), Cold Sites (empty shell with power/HVAC only, days-to-weeks RTO, lowest standby cost), and Cloud Pilot-Light/Warm-Standby/Active-Active architectures offering elastic pay-as-you-scale resilience.',
        examples: [
          'With MTD = 8 hours, RTO = 4 hours, and WRT = 2 hours, total restoration takes 4 + 2 = 6 hours <= 8 hours, leaving 2 hours of healthy continuity slack.',
          'If a claims engine processes 250 orders/hour and relies on 4-hour snapshots (RPO = 4 h), a sudden crash risks losing up to 4 × 250 = 1,000 unbacked orders.',
          'A firewall with MTBF = 999 hours and MTTR = 1 hour delivers Availability = 999 / (999 + 1) = 99.9%, allowing 8.76 hours (525.6 minutes) of annual downtime.',
        ],
        nonExamples: [
          'Selecting a Cold Site with a 5-day activation window for a Tier-1 trading desk whose BIA specifies an 8-hour MTD.',
          'Approving a recovery architecture with RTO = 6 hours and WRT = 3 hours (total 9 hours) against an 8-hour MTD (infeasible by −1 hour!).',
        ],
        misconception: 'Examinees routinely forget Work Recovery Time (WRT) and verify only RTO <= MTD, or confuse RPO (maximum acceptable DATA LOSS measured backward in time) with RTO (maximum acceptable DOWNTIME to restore systems).',
        dataRows: [
          ['BIA Feasibility', 'RTO + WRT <= MTD (MTPD) · Slack = MTD − (RTO + WRT) · RPO = Max data loss window', 'Verifying only RTO <= MTD while ignoring Work Recovery Time (WRT)'],
          ['Availability Math', 'A = MTBF / (MTBF + MTTR) · 99.9% = 8.76 h/yr · 99.99% = 52.56 min/yr · Parallel boosts A', 'Multiplying two parallel redundant nodes instead of 1 − (1−A1)(1−A2)'],
          ['Site Tier Trade-Off', 'Hot (min/hrs, $$$) · Warm (hrs/1d, $$) · Cold (days/wks, $) · Cloud (elastic scale)', 'Choosing a cheaper Cold Site whose activation blows the BIA MTD ceiling'],
        ],
        retrieval: [
          'Verify feasibility and slack when MTD = 24 h, RTO = 12 h, and WRT = 4 h; then explain why RTO = 18 h and WRT = 8 h fails.',
          'Compare Hot, Warm, Cold, and Cloud Active-Active recovery sites across RTO, data freshness (RPO), and standby cost.',
        ],
        transfer: 'Run the BIA equation first (RTO + WRT <= MTD; RPO -> replication cadence), check availability math (MTBF/(MTBF+MTTR)), and match recovery site cost strictly to the business outage cost per hour.',
        check: {
          prompt: 'Which continuity metric defines the maximum tolerable period of data loss measured backward from the moment of a disruptive outage?',
          choices: [
            'Recovery point objective',
            'Mean time between failures',
            'Work recovery verification window',
            'Maximum tolerable system downtime',
          ],
          answerIndex: 0,
          rationale: 'Recovery Point Objective (RPO) specifies the maximum age of data an organization can afford to lose during a disruption, directly governing backup frequency and replication design.',
        },
      },
      {
        heading: 'Testing & Continuous Improvement — Checklist, Walkthrough, Tabletop, Parallel & Full-Interruption Tests + Post-Incident Review',
        keyTerms: ['five BCP DRP test tiers', 'Parallel vs Full-Interruption risk', 'blameless Post-Incident Review PIR', 'Root Cause Analysis lessons learned', 'continuous plan maintenance triggers'],
        content: 'An untested incident response or disaster recovery plan is merely an unproven assumption—often failing at the worst moment due to stale contact trees, untested backup encryption keys, or expired vendor credentials. Continuity and IR validation progresses across five escalating Test Tiers balancing realism against operational disruption risk: (1) Checklist Review (individuals verify contact lists, equipment inventories, and procedures independently—zero disruption), (2) Structured Walkthrough (team members step through the written plan together in a conference room to uncover omissions and handoff gaps), (3) Tabletop / Simulation Exercise (facilitated scenario role-play testing cross-functional decision-making, Legal/PR escalation, and playbook clarity under timed injects without touching live systems), (4) Parallel Test (activating the recovery site and processing mirrored or sample production transactions simultaneously while the primary site continues serving live customers—high technical validation with minimal outage risk!), and (5) Full-Interruption Test (shutting down the live primary production site and shifting real operations entirely to the recovery facility—maximum realism yet highest disruption risk, requiring strict executive approval and mature prior Parallel test success!). Following EVERY real incident or major exercise, the security manager convenes a timely, blameless Post-Incident Review (PIR / Lessons Learned) focusing on systemic root causes rather than individual scapegoating, tracking corrective actions to verified closure, updating playbooks/risk registers/training, and scheduling plan updates whenever major IT, staffing, or business changes occur.',
        examples: [
          'A hospital conducts a Parallel DR test verifying its cloud standby EMR system processes mirrored clinical feeds within its 4-hour RTO while live hospital operations continue uninterrupted.',
          'During a Tabletop ransomware drill, executives discover Legal and PR hold conflicting breach-communication templates—fixing the governance clash safely before a real attack.',
          'A blameless Post-Incident Review tracks 18 of 20 corrective actions closed within 60 days (90% closure rate) and feeds newly discovered cloud IAM gaps back into the enterprise Risk Register.',
        ],
        nonExamples: [
          'Jumping directly to a Full-Interruption shutdown of a live stock-trading platform without ever running Tabletop or Parallel tests first.',
          'Using a Post-Incident Review to publicly reprimand a junior analyst while failing to fix the missing automated guardrail that allowed the mistake.',
        ],
        misconception: 'Examinees frequently assume Full-Interruption testing is always the best first test because it is most realistic; in CISM, Parallel testing delivers the highest technical proof without risking catastrophic live production downtime, and Full-Interruption should only follow executive sign-off after lower tiers succeed.',
        dataRows: [
          ['Non-Disruptive Tiers', '1. Checklist (individual) -> 2. Walkthrough (group read) -> 3. Tabletop (role-play injects)', 'Skipping basic Tabletop role-plays before executing high-risk cutovers'],
          ['Technical Proof Tiers', '4. Parallel (run standby alongside live primary) -> 5. Full-Interruption (cutover live!)', 'Running Full-Interruption without executive sign-off or prior Parallel success'],
          ['PIR & Sustainment', 'Blameless Root Cause Analysis -> Tracked corrective actions -> Update IRP/BCP & Risk Reg', 'Filing PIR reports on a shelf without verifying action closure or updating plans'],
        ],
        retrieval: [
          'Rank all five continuity test types from lowest to highest operational risk and explain why Parallel testing is often the sweet spot for critical production systems.',
          'List four concrete artifacts that must be updated following a blameless Post-Incident Review.',
        ],
        transfer: 'Match test type strictly to risk tolerance (role clarity -> Tabletop; safe technical proof -> Parallel; maximum proof with exec approval -> Full-Interruption) and close every incident with a blameless PIR feeding continuous improvement.',
        check: {
          prompt: 'Which continuity testing method activates recovery systems to process mirrored workloads simultaneously while the primary production environment continues running safely?',
          choices: [
            'Parallel test',
            'Checklist document review',
            'Full-interruption cutover drill',
            'Conference tabletop walkthrough',
          ],
          answerIndex: 0,
          rationale: 'A Parallel test validates real recovery infrastructure and data processing at the alternate site alongside active primary operations, delivering high technical assurance without interrupting live business services.',
        },
      },
    ],
  },
];

function buildIsacaCismDiagrams() {
  return [
    {
      id: 'cism-diag-01-security-governance',
      title: 'Domain 1: Information Security Governance — Alignment, Frameworks, Regulations, Roles & Policy Hierarchy',
      chapterId: 'cism-ch-01',
      unitId: 'cism-d1-security-governance',
      caption: 'Visual governance blueprint unifying business alignment, COBIT/ISO 27001/NIST CSF 2.0, GDPR/HIPAA/SOX/PCI-DSS, Three Lines Model, Data Owner vs. Custodian roles, and the Policy-to-Procedure hierarchy.',
      altText: 'Diagram summarizing Information Security Governance business alignment, Security Charter and Strategy, Balanced Scorecard perspectives, COBIT 2019 EDM versus Management split, ISO/IEC 27001 ISMS versus 27002 guidance, NIST CSF 2.0 Govern function, GDPR 72-hour breach rule, HIPAA BAA, SOX 404, contractual PCI-DSS, CISO independent reporting, Steering Committee, Three Lines Model, Data Owner versus Custodian, and mandatory Policies, Standards, Baselines, Procedures versus discretionary Guidelines and time-bound Exceptions.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Information Security Governance Alignment, Frameworks, Regulations, Roles and Policy Hierarchy"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Domain 1: Information Security Governance &amp; Alignment</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">Strategy, Frameworks &amp; Compliance</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">Primary Goal: Business Alignment (Charter + Strategy)</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">COBIT: Board EDM vs Mgmt APO/BAI/DSS/MEA</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">ISO 27001 (Certifiable ISMS) vs 27002 (Guidance)</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">NIST CSF 2.0 (Govern GV) · Maturity 0–5 (Target Fit)</text><text x="187" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">GDPR (72h/4%) · HIPAA (PHI/BAA) · SOX 404 · PCI-DSS</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">Compliance = Floor, Not Ceiling · Legal Guides Law</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Roles, Three Lines &amp; Policy Hierarchy</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">CISO Independent Reporting · Steering Committee</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">3 Lines: 1st Ops · 2nd InfoSec/Risk · 3rd Indep Audit</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Data Owner (Classify/Accept) vs Custodian (Implement)</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Mandatory: Policy -&gt; Standard -&gt; Baseline -&gt; Procedure</text><text x="533" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Advisory: Guidelines (Discretionary Best Practices)</text><text x="533" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Exceptions: Risk Check + Compensating + Owner + Expiry</text></svg>',
    },
    {
      id: 'cism-diag-02-risk-management',
      title: 'Domain 2: Information Security Risk Management — Assets, Quantitative Math, Treatments & Third-Party KRIs',
      chapterId: 'cism-ch-02',
      unitId: 'cism-d2-risk-management',
      caption: 'Visual risk blueprint unifying asset lifecycle, Threat × Vulnerability × Impact, SLE/ALE/ROSI equations, Mitigate/Transfer/Avoid/Accept options, appetite vs. tolerance, and SOC 2 Type II third-party monitoring.',
      altText: 'Diagram detailing asset inventory, proportional classification, data lifecycle disposal, Risk equals Threat times Vulnerability times Impact, living Risk Register, SLE equals AV times EF, ALE equals SLE times ARO, ROSI equals ALE reduction minus ACS divided by ACS, Inherent versus Residual Risk, Risk Appetite versus Tolerance, four Risk Treatments where accountability cannot be transferred, Compensating Controls, leading KRIs, and SOC 2 Type II third-party governance.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Information Security Risk Management Math, Treatments and Third-Party KRIs"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Domain 2: Risk Analysis, Quantitative Math &amp; Treatment</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fefce8" stroke="#a16207" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">Assets, Threats &amp; Quantitative Math</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Inventory -&gt; Classification -&gt; Business Valuation</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Risk = Threat x Vulnerability x Impact (Living Register)</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#854d0e">SLE = AV x EF · ALE = SLE x ARO (1/N Yrs)</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#854d0e">ROSI = ((ALE_1 - ALE_2) - ACS) / ACS x 100%</text><text x="187" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">Control Cost Must Not Exceed Expected Risk Reduction</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">Watch Risk Aggregation &amp; Cascading Dependencies</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">Treatments, Controls, KRIs &amp; TPRM</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">Mitigate · Transfer · Avoid · Accept (Owner Sign-Off)</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Inherent -&gt; Residual Risk &lt;= Board Risk Appetite</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Financial Risk Transfers; Accountability NEVER Does</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Controls: Preventive · Detective · Corrective · Compensating</text><text x="533" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">Leading KRIs Warn Early · SOC 2 Type II &gt; Type I</text><text x="533" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">Continuous Monitoring &amp; Verified Vendor Offboarding</text></svg>',
    },
    {
      id: 'cism-diag-03-program-development',
      title: 'Domain 3: Security Program Development — Business Case, Architecture, Metrics, Culture & Cloud Ops',
      chapterId: 'cism-ch-03',
      unitId: 'cism-d3-program-development',
      caption: 'Visual program blueprint unifying Business Case/ROI/TCO, SABSA/Zero Trust/Secure SDLC, KGI/KPI/KRI dashboards, role-based awareness culture, and IAM/Change/Cloud SLA operations.',
      altText: 'Diagram covering Security Program Roadmap, Business Case, ROI, Payback, and multi-year TCO, SABSA business-driven architecture, Zero Trust and Defense-in-Depth, Secure SDLC shift-left DevSecOps gates SAST, SCA, and DAST, KGI outcome, KPI performance, and KRI leading risk metrics, executive dashboards, Awareness versus role-based Training and phishing behavioral metrics, HR-linked IAM Joiner-Mover-Leaver, CAB change control, risk-based patching, and Cloud Shared Responsibility with Right-to-Audit clauses.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Security Program Roadmap, Architecture, Metrics, Culture and Operational Governance"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Domain 3: Program Development, Architecture &amp; Operations</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eef2ff" stroke="#4338ca" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#312e81">Business Case, Architecture &amp; SDLC</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#4338ca">Roadmap + Business Case: ROI · Payback · Full TCO</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">ROI = (Benefit - Cost) / Cost · TCO = CapEx + Multi-Yr OpEx</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">SABSA Architecture · Defense-in-Depth · Zero Trust</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Shift-Left SDLC: Requirements &amp; Design = Cheapest Fix</text><text x="187" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">DevSecOps Automated Gates: SAST + SCA/SBOM + DAST</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">Continuous Audit Readiness via Automated Evidence</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">Metrics, Culture &amp; Operational Governance</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#c2410c">KGI (Goal) · KPI (Process) · KRI (Early Risk Warning)</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Awareness (All) · Role Training · Phishing Behavior Metrics</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">IAM: HR Joiner-Mover-Leaver · MFA · PAM · Recertification</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">CAB Change Control + Rollback · Risk-Based KEV Patching</text><text x="533" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">Cloud Shared Responsibility: Customer Owns Data &amp; IAM</text><text x="533" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">Enforce Vendor Security SLAs, Exit Wipe &amp; Right-to-Audit</text></svg>',
    },
    {
      id: 'cism-diag-04-incident-management',
      title: 'Domain 4: Incident Management & Resilience — CSIRT Lifecycle, Forensics, BIA Math & Continuity Testing',
      chapterId: 'cism-ch-04',
      unitId: 'cism-d4-incident-management',
      caption: 'Visual resilience blueprint unifying CSIRT command, Detect-Contain-Eradicate-Recover, Order of Volatility & Chain of Custody, RTO+WRT<=MTD & Availability math, recovery sites, and five test tiers.',
      altText: 'Diagram summarizing Event versus Incident, CSIRT Incident Commander authority, out-of-band crisis communication, Detect, Triage, Contain, Eradicate, Recover lifecycle, RFC 3227 Order of Volatility, SHA-256 Chain of Custody, Legal Counsel breach notification including GDPR 72 hours, Business Impact Analysis equation RTO plus WRT less than or equal to MTD, RPO data loss, Availability equals MTBF divided by MTBF plus MTTR, Hot, Warm, Cold, and Cloud sites, five test tiers from Checklist through Parallel and Full-Interruption, and blameless Post-Incident Review.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Incident Management Lifecycle, Forensics, BIA Continuity Metrics and Testing"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Domain 4: Incident Management, Forensics &amp; Resilience</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#4c1d95">CSIRT Lifecycle &amp; Forensic Integrity</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5b21b6">Detect/Triage -&gt; Contain -&gt; Eradicate -&gt; Recover -&gt; PIR</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Incident Commander Authority + Out-of-Band Comms</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Eradicate Root Cause BEFORE Restoring Clean Backups</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Forensics: Volatility First · Write-Block · SHA-256 · CoC</text><text x="187" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">Legal Guides Law Enforcement &amp; GDPR 72h / SEC Notices</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">Track MTTD, MTTC &amp; MTTR Improvements Continuously</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">BIA Math, Recovery Sites &amp; 5 Test Tiers</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">BIA Feasibility: RTO + WRT &lt;= MTD · RPO = Max Data Loss</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Availability = MTBF / (MTBF + MTTR) · 99.9% = 8.76h/yr</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Sites: Hot ($$$/min) · Warm ($$/hrs) · Cold ($/days) · Cloud</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Tests: Checklist -&gt; Walkthrough -&gt; Tabletop -&gt; Parallel -&gt; Full</text><text x="533" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">Parallel = Highest Safe Technical Proof (No Live Outage)</text><text x="533" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">Blameless PIR -&gt; Closed Actions -&gt; Updated Plans &amp; Risk</text></svg>',
    },
  ];
}

module.exports = { ISACA_CISM_CHAPTER_SPECS, buildIsacaCismDiagrams };
