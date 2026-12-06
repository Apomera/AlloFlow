'use strict';

// Study Layers for ISACA Certified Information Security Manager (`isaca-cism-foundation-pilot`):
// 4 quickReference, 30 glossary, 6 playbooks, 4 unique unscored executive governance/risk workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { ISACA_CISM_UNITS, ISACA_CISM_TOPICS } = require('./isaca_cism_blueprint.cjs');

function buildIsacaCismStudyLayers({ items, chapters }) {
  const byTopic = (tid) => items.filter((it) => it.topicId === tid).map((it) => it.id);

  const quickReference = [
    {
      id: 'cism-qr-01',
      unitId: ISACA_CISM_UNITS[0].id,
      title: 'D1 Quick Reference: Governance Alignment, COBIT/ISO/CSF, Regulations, Three Lines & Policy Hierarchy',
      formulas: [
        'Balanced Scorecard Composite = Σ (Perspective Weight × Perspective Score) across Financial, Customer, Process, Learning',
        'Maturity Gap = Business-Justified Target Maturity (0–5) − Current Assessed Maturity Average',
        'GDPR Maximum Statutory Fine Ceiling: Tier 1 = max(€10M, 2% global turnover) · Tier 2 = max(€20M, 4% global turnover)',
        'GDPR Supervisory Breach Clock: Remaining Hours = 72 − Hours Elapsed Since Controller Awareness',
        'Exception Overdue Rate = (Expired Open Policy Exceptions / Total Active Exceptions) × 100%',
      ],
      decisionRules: [
        'Primary governance objective is ALWAYS alignment with enterprise business objectives—never technical perfection or zero risk.',
        'COBIT separates Board Governance (EDM) from Management (APO/BAI/DSS/MEA); ISO/IEC 27001 is certifiable (with SoA), while 27002 is guidance.',
        'Data Owner (business executive) classifies data, authorizes access, and signs risk acceptance; IT Custodian implements technical controls; Internal Audit (3rd Line) remains strictly independent.',
      ],
      cautions: [
        'Policies, Standards, Baselines, and Procedures are mandatory; ONLY Guidelines are discretionary recommendations.',
        'Compliance (GDPR, HIPAA, SOX, contractual PCI-DSS) sets a minimum legal/contractual floor—not complete security—and Legal Counsel must guide statutory interpretation.',
      ],
    },
    {
      id: 'cism-qr-02',
      unitId: ISACA_CISM_UNITS[1].id,
      title: 'D2 Quick Reference: Asset Valuation, Quantitative Risk Math (SLE/ALE/ROSI), Treatments & TPRM',
      formulas: [
        'Single Loss Expectancy: SLE = Asset Value (AV) × Exposure Factor (EF, 0.0 to 1.0)',
        'Annualized Loss Expectancy: ALE = SLE × Annualized Rate of Occurrence (ARO; once every N years => ARO = 1 / N)',
        'Net Annual Safeguard Benefit = (ALE_before − ALE_after) − Annual Cost of Safeguard (ACS)',
        'Return on Security Investment: ROSI = (((ALE_before − ALE_after) − ACS) / ACS) × 100%',
        'Layered Independent Controls Combined Reduction = 1 − (1 − E_1) × (1 − E_2) · Residual Drop % = ((Inherent − Residual) / Inherent) × 100%',
      ],
      decisionRules: [
        'Complete asset inventory and business-owner classification BEFORE selecting controls; avoid both under-classification and wasteful over-classification.',
        'Economic rationality rule: never spend more on a safeguard than the expected annual loss reduction unless required by law or life safety.',
        'Choose SOC 2 Type II (operating effectiveness over 6–12 months) over Type I (point-in-time design snapshot) for Tier-1 third-party assurance.',
      ],
      cautions: [
        'Cyber insurance and vendor outsourcing transfer financial impact ONLY—governance accountability and brand reputation can NEVER be transferred.',
        'Watch Risk Aggregation: multiple individually "Medium" risks sharing one cloud hub or identity provider can exceed enterprise Risk Appetite.',
      ],
    },
    {
      id: 'cism-qr-03',
      unitId: ISACA_CISM_UNITS[2].id,
      title: 'D3 Quick Reference: Program Business Case (ROI/TCO), Architecture/SDLC, KGI/KPI/KRI & Cloud Ops',
      formulas: [
        'Program ROI = ((Total Verified Benefit − Total Program Cost) / Total Program Cost) × 100%',
        'Simple Payback Period (Months) = Upfront Capital Investment / Monthly Verified Savings',
        'Total Cost of Ownership: TCO = Initial CapEx + Integration + (Annual Licensing + Maintenance + Staffing OpEx × Years) + Exit',
        'Phishing Relative Reduction % = ((Baseline Click % − Post-Training Click %) / Baseline Click %) × 100%',
        'Operational SLA Compliance % = (Completed Within SLA / Total Applicable Items) × 100%',
      ],
      decisionRules: [
        'Embed security at SDLC Requirements and Design ("shift left") for lowest remediation cost; enforce automated DevSecOps gates (SAST, SCA/SBOM, DAST).',
        'Distinguish metric purpose cleanly: KGI = Did we achieve the Goal (outcome)? · KPI = How efficiently does the Process run? · KRI = Is Risk rising toward tolerance (early warning)?',
        'Evaluate security awareness via behavioral metrics (falling phishing clicks, rising rapid reporting)—not passive LMS attendance counts.',
      ],
      cautions: [
        'Under the Cloud Shared Responsibility Model, the customer ALWAYS retains ownership of data classification and user identity/access across IaaS, PaaS, and SaaS.',
        'Never sign a Tier-1 SaaS/cloud agreement without enforceable security SLAs, breach notification windows, exit data-destruction proof, and a Right-to-Audit clause.',
      ],
    },
    {
      id: 'cism-qr-04',
      unitId: ISACA_CISM_UNITS[3].id,
      title: 'D4 Quick Reference: CSIRT Lifecycle, Forensics, BIA Continuity (MTD/RTO/WRT/RPO), Availability & Tests',
      formulas: [
        'BIA Feasibility Rule: RTO + WRT <= MTD (MTPD) · Continuity Slack = MTD − (RTO + WRT)',
        'RPO Maximum Data Loss = RPO Duration × Transaction Rate (or Dollar Throughput per Unit Time)',
        'System Availability: A = MTBF / (MTBF + MTTR) · Parallel Redundancy: A_parallel = 1 − (1 − A_1)(1 − A_2)',
        'Annual Downtime Budget: Hours/Year = 8,760 × (1 − A) · Minutes/Year = 525,600 × (1 − A) [99.9% = 8.76h; 99.99% = 52.56m]',
        'Response Latency Improvement % = ((Baseline MTTD/MTTC/MTTR − Improved Latency) / Baseline) × 100%',
      ],
      decisionRules: [
        'Follow strict lifecycle order: Detect/Triage -> Contain (stop spread, keep volatile evidence) -> Eradicate (remove root cause & backdoors) -> Recover (clean rebuild + monitor) -> Blameless PIR.',
        'Collect evidence by RFC 3227 Order of Volatility (RAM/network state before disk), work ONLY on write-blocked SHA-256 hashed copies, and maintain unbroken Chain of Custody.',
        'Progress continuity tests safely: Checklist -> Walkthrough -> Tabletop -> Parallel (highest safe technical proof) -> Full-Interruption (requires executive approval).',
      ],
      cautions: [
        'NEVER restore backups into production before Eradication closes the initial vulnerability, and NEVER unplug a live host before capturing volatile RAM if forensics is required.',
        'Verify BOTH RTO AND WRT against MTD—passing RTO alone still breaches business survival if WRT pushes total restoration past MTD.',
      ],
    },
  ];

  const glossary = [
    { term: 'Information Security Governance', definition: 'Executive and board-level oversight establishing strategic alignment, risk optimization, value delivery, resource stewardship, and accountability across enterprise information assets.', unitId: ISACA_CISM_UNITS[0].id },
    { term: 'Information Security Charter', definition: 'Board- or senior-management-approved founding document formally defining the CISO\'s authority, organizational scope, mission, executive sponsorship, and reporting lines.', unitId: ISACA_CISM_UNITS[0].id },
    { term: 'COBIT 2019 (EDM vs. PBRM)', definition: 'ISACA enterprise IT governance framework explicitly separating Board Governance (Evaluate, Direct, Monitor) from Executive Management (APO, BAI, DSS, MEA) via a Goals Cascade.', unitId: ISACA_CISM_UNITS[0].id },
    { term: 'ISO/IEC 27001 vs. 27002', definition: 'ISO/IEC 27001 specifies certifiable requirements for an Information Security Management System (ISMS) including a Statement of Applicability, while ISO/IEC 27002 provides non-certifiable control guidance.', unitId: ISACA_CISM_UNITS[0].id },
    { term: 'NIST CSF 2.0 (Govern Function)', definition: 'Voluntary risk-based cybersecurity framework organized into Govern (GV), Identify, Protect, Detect, Respond, and Recover, mapping Current Profiles to Target Profiles.', unitId: ISACA_CISM_UNITS[0].id },
    { term: 'GDPR Data Controller vs. Processor', definition: 'Under EU GDPR, the Controller determines processing purposes/means and bears the 72-hour supervisory breach notice duty, while the Processor handles data strictly on controller instructions.', unitId: ISACA_CISM_UNITS[0].id },
    { term: 'IIA Three Lines Model', definition: 'Enterprise assurance structure separating 1st Line (business/IT executing controls), 2nd Line (InfoSec/Risk setting policy & monitoring), and 3rd Line (independent Internal Audit reporting to the Board).', unitId: ISACA_CISM_UNITS[0].id },
    { term: 'Data Owner vs. Data Custodian', definition: 'The business-side Data Owner classifies information, authorizes access, and accepts residual risk; the IT Data Custodian implements encryption, backups, and technical access provisioning.', unitId: ISACA_CISM_UNITS[0].id },
    { term: 'Policy Exception Management', definition: 'Formal governance workflow requiring business justification, risk assessment, compensating controls, authorized Risk Owner sign-off, strict expiration date, and register tracking for temporary deviations.', unitId: ISACA_CISM_UNITS[0].id },
    { term: 'Data Lifecycle & Sanitization', definition: 'End-to-end protection across Create, Store, Use, Share, Archive, and Destroy—enforcing NIST SP 800-88 Clear/Purge/Destroy or cryptographic erasure to prevent data remanence.', unitId: ISACA_CISM_UNITS[1].id },
    { term: 'Risk Register', definition: 'Authoritative living repository consolidating identified risk scenarios, assigned business owners, inherent/residual ratings, control status, treatment plans, and remediation deadlines.', unitId: ISACA_CISM_UNITS[1].id },
    { term: 'SLE, ARO & ALE', definition: 'Core quantitative risk metrics: Single Loss Expectancy (AV × EF), Annualized Rate of Occurrence (expected events/year), and Annualized Loss Expectancy (SLE × ARO).', unitId: ISACA_CISM_UNITS[1].id },
    { term: 'Return on Security Investment (ROSI)', definition: 'Economic safeguard metric calculated as ((ALE_before − ALE_after) − Annual Cost of Safeguard) / Annual Cost of Safeguard × 100%, verifying net risk reduction justifies cost.', unitId: ISACA_CISM_UNITS[1].id },
    { term: 'Risk Aggregation & Cascading Risk', definition: 'Accumulation of individually moderate risks sharing a common dependency (cloud hub, IdP, vendor) into catastrophic enterprise exposure exceeding risk appetite, or domino-effect failures.', unitId: ISACA_CISM_UNITS[1].id },
    { term: 'Risk Appetite vs. Risk Tolerance', definition: 'Risk Appetite is the broad strategic amount of risk leadership accepts to pursue goals; Risk Tolerance is the measurable acceptable variance band around specific risk objectives.', unitId: ISACA_CISM_UNITS[1].id },
    { term: 'Inherent, Residual & Secondary Risk', definition: 'Inherent Risk exists before controls; Residual Risk remains after treatment (must stay within appetite); Secondary Risk is new exposure introduced directly by implementing a control.', unitId: ISACA_CISM_UNITS[1].id },
    { term: 'Compensating Control', definition: 'Alternative administrative, technical, or physical safeguard deployed when a mandated primary control is infeasible, delivering equivalent or stronger risk reduction.', unitId: ISACA_CISM_UNITS[1].id },
    { term: 'SOC 2 Type II Report', definition: 'Independent CPA attestation validating both the design suitability and operating effectiveness of a service organization\'s Trust Services Criteria controls over a 6-to-12-month window.', unitId: ISACA_CISM_UNITS[1].id },
    { term: 'Total Cost of Ownership (TCO)', definition: 'Complete lifecycle financial cost of a security solution covering upfront CapEx, integration, multi-year licensing, staffing, training, maintenance OpEx, and decommissioning.', unitId: ISACA_CISM_UNITS[2].id },
    { term: 'SABSA & Zero Trust Architecture', definition: 'SABSA aligns six enterprise security layers directly to business attributes, while Zero Trust eliminates implicit network trust via continuous identity/device verification and micro-segmentation.', unitId: ISACA_CISM_UNITS[2].id },
    { term: 'DevSecOps Gates (SAST / SCA / DAST)', definition: 'Automated shift-left pipeline checks scanning proprietary source code (SAST), third-party open-source dependencies and SBOMs (SCA), and running staging applications (DAST).', unitId: ISACA_CISM_UNITS[2].id },
    { term: 'KGI, KPI & KRI Triad', definition: 'Strategic governance metrics: Key Goal Indicators measure lagging goal achievement, Key Performance Indicators track operational process efficiency, and Key Risk Indicators give leading early risk warnings.', unitId: ISACA_CISM_UNITS[2].id },
    { term: 'Joiner-Mover-Leaver (JML) IAM', definition: 'HR-integrated identity lifecycle governance automating least-privilege onboarding, role-transfer privilege pruning to prevent creep, and immediate termination revocation to block orphan accounts.', unitId: ISACA_CISM_UNITS[2].id },
    { term: 'Cloud Shared Responsibility & Right-to-Audit', definition: 'Cloud governance division where customers permanently own data classification and user access across IaaS/PaaS/SaaS, backed by contractual SLAs and independent Right-to-Audit clauses.', unitId: ISACA_CISM_UNITS[2].id },
    { term: 'Incident Commander & CSIRT Models', definition: 'Pre-authorized leader commanding crisis containment and cross-functional escalation across Centralized, Distributed, or Coordinating Computer Security Incident Response Team structures.', unitId: ISACA_CISM_UNITS[3].id },
    { term: 'Containment vs. Eradication', definition: 'Containment rapidly limits active incident spread while preserving evidence; Eradication eliminates root-cause vulnerabilities, malware persistence, and backdoors before Recovery begins.', unitId: ISACA_CISM_UNITS[3].id },
    { term: 'RFC 3227 Volatility & Chain of Custody', definition: 'Forensic standard capturing fleeting RAM and live sockets before disks onto write-blocked SHA-256 hashed copies tracked via an unbroken custody log for courtroom admissibility.', unitId: ISACA_CISM_UNITS[3].id },
    { term: 'MTD/MTPD, RTO, WRT & RPO', definition: 'BIA resilience metrics where IT recovery (RTO) plus business reconciliation (WRT) must never exceed Maximum Tolerable Downtime (MTD), while RPO caps acceptable backward data loss.', unitId: ISACA_CISM_UNITS[3].id },
    { term: 'Recovery Site Tiers (Hot/Warm/Cold/Cloud)', definition: 'Alternate facility options balancing standby cost against RTO/RPO: Hot (live data, minutes/hours), Warm (hardware ready, hours/day), Cold (empty shell, days/weeks), and elastic Cloud failover.', unitId: ISACA_CISM_UNITS[3].id },
    { term: 'Parallel Test & Blameless PIR', definition: 'Parallel testing proves standby infrastructure alongside live primary operations without outage risk; blameless Post-Incident Reviews fix systemic root causes and update playbooks and risk registers.', unitId: ISACA_CISM_UNITS[3].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'cism-pb-01',
      unitId: ISACA_CISM_UNITS[0].id,
      title: 'Separating Business Alignment, Owner vs. Custodian Authority & Policy vs. Guideline Rules',
      misconception: 'Choosing technical perfection over business alignment, assigning data classification or risk acceptance to IT Custodians/CISO, confusing ISO 27001 with 27002, or treating Guidelines as mandatory.',
      remediationSteps: [
        'Anchor every governance choice on enterprise alignment: board-approved Charter sets authority, Steering Committee coordinates business units, and CISO reports independently of operational IT where feasible.',
        'Lock role boundaries permanently: Business Data Owner classifies data, approves access, and signs risk acceptance/exceptions; IT Custodian implements backups/encryption; 3rd Line Internal Audit stays independent.',
        'Memorize the documentation gate: Policies (high-level), Standards (specific), Baselines (minimum config), and Procedures (steps) are mandatory; ONLY Guidelines are discretionary; exceptions require risk review, compensating controls, owner sign-off, and expiry.',
      ],
      practiceItemIds: [...byTopic('1.1').slice(0, 2), ...byTopic('1.2').slice(1, 3), ...byTopic('1.4').slice(0, 3), ...byTopic('1.5').slice(0, 3)],
    },
    {
      id: 'cism-pb-02',
      unitId: ISACA_CISM_UNITS[1].id,
      title: 'Eliminating SLE/ALE/ROSI Formula Errors & Risk Transfer Accountability Traps',
      misconception: 'Using ARO = 5 instead of 0.20 for once-every-5-years events, omitting ACS subtraction in the ROSI numerator, approving negative-ROSI controls, or claiming cyber insurance transfers accountability.',
      remediationSteps: [
        'Drill the exact four-line quantitative chain: SLE = AV × EF -> ARO = events/year (1/N for every N years) -> ALE = SLE × ARO -> Net Benefit = (ALE_1 − ALE_2) − ACS -> ROSI = Net Benefit / ACS × 100%.',
        'Enforce economic rationality: reject controls whose ACS exceeds annual risk reduction unless a statute or life-safety mandate applies, and check Risk Aggregation across shared vendors/cloud hubs.',
        'Never confuse financial transfer with governance transfer: cyber insurance and SaaS SLAs share financial impact only—regulatory accountability and reputational harm stay permanently with leadership.',
      ],
      practiceItemIds: [...byTopic('2.3').slice(0, 5), ...byTopic('2.4').slice(0, 3), ...byTopic('2.4').slice(6, 8)],
    },
    {
      id: 'cism-pb-03',
      unitId: ISACA_CISM_UNITS[1].id,
      title: 'Mastering Asset Classification Proportionality, KRI Design & SOC 2 Type II Vendor Assurance',
      misconception: 'Treating raw vulnerability counts as risk, over-classifying every asset as Restricted, using lagging loss totals as KRIs, or accepting SOC 2 Type I snapshots for Tier-1 vendors.',
      remediationSteps: [
        'Complete asset inventory and business valuation (IP + downtime + fines + reputation) first, matching control rigor strictly to classification tier.',
        'Evaluate risk as Threat × Vulnerability × Impact inside a living Risk Register refreshed upon mergers, cloud changes, or CISA KEV alerts.',
        'Demand SOC 2 Type II (operating effectiveness over time) for critical suppliers, pair primary gaps with equivalent Compensating Controls, and track leading KRIs with automated thresholds.',
      ],
      practiceItemIds: [...byTopic('2.1').slice(0, 3), ...byTopic('2.2').slice(0, 3), ...byTopic('2.5').slice(0, 4)],
    },
    {
      id: 'cism-pb-04',
      unitId: ISACA_CISM_UNITS[2].id,
      title: 'Fixing TCO/ROI Omissions, Shift-Left SDLC Gates & KGI/KPI/KRI Metric Confusion',
      misconception: 'Comparing tools on Year-1 license price instead of multi-year TCO, running security tests only right before launch, or presenting raw technical firewall counts to the Board.',
      remediationSteps: [
        'Build executive Business Cases with full-lifecycle TCO (CapEx + multi-year OpEx/staffing/exit), ROI = (Benefit − Cost)/Cost × 100%, and Simple Payback = CapEx / Monthly Savings.',
        'Integrate security at SDLC Requirements and Design (lowest cost to fix) backed by SABSA business architecture, Zero Trust continuous verification, and DevSecOps SAST/SCA/DAST gates.',
        'Route every metric cleanly: KGI = lagging goal achieved; KPI = operational process efficiency; KRI = leading early risk warning—and evaluate awareness via behavioral phishing/reporting improvements.',
      ],
      practiceItemIds: [...byTopic('3.1').slice(0, 3), ...byTopic('3.2').slice(0, 3), ...byTopic('3.3').slice(0, 3), ...byTopic('3.4').slice(0, 2)],
    },
    {
      id: 'cism-pb-05',
      unitId: ISACA_CISM_UNITS[2].id,
      title: 'Locking In Cloud Shared Responsibility, HR-Driven IAM JML & Vendor Right-to-Audit',
      misconception: 'Assuming SaaS providers own customer data classification and user permissions, overlooking privilege creep on internal transfers, or pushing emergency patches without rollback/CAB review.',
      remediationSteps: [
        'Enforce the Cloud Shared Responsibility boundary: customers ALWAYS own data classification, encryption governance, and IAM entitlements across IaaS, PaaS, and SaaS.',
        'Tie IAM Joiner-Mover-Leaver workflows to HR feeds so terminated accounts disable immediately, transferred staff lose stale entitlements, and business owners recertify access periodically.',
        'Embed enforceable SLAs, breach notification windows, exit data-sanitization proofs, and explicit Right-to-Audit clauses in every critical cloud/vendor agreement.',
      ],
      practiceItemIds: [...byTopic('3.5').slice(0, 10)],
    },
    {
      id: 'cism-pb-06',
      unitId: ISACA_CISM_UNITS[3].id,
      title: 'Mastering Containment vs. Eradication, Forensic Volatility, RTO+WRT<=MTD & Safe Continuity Tests',
      misconception: 'Restoring backups before Eradication, unplugging live hosts before RAM capture, verifying only RTO <= MTD while ignoring WRT, or running Full-Interruption tests without prior Parallel proof.',
      remediationSteps: [
        'Respect exact IR order: Detect/Triage -> Contain (isolate without destroying RAM) -> Eradicate (remove backdoors & patch root cause) -> Recover (verified clean backups + monitoring) -> Blameless PIR.',
        'Preserve admissibility: capture volatile RAM/sockets first, analyze write-blocked SHA-256 hashed copies under unbroken Chain of Custody, and let Legal Counsel lead Law Enforcement & GDPR 72-hour notices.',
        'Verify BIA feasibility strictly as RTO + WRT <= MTD, compute Availability = MTBF / (MTBF + MTTR) and RPO data loss, match recovery sites to hourly outage cost, and prefer Parallel testing for safe technical proof.',
      ],
      practiceItemIds: [...byTopic('4.2').slice(0, 3), ...byTopic('4.3').slice(0, 3), ...byTopic('4.4').slice(0, 4), ...byTopic('4.5').slice(0, 2)],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'cism-ws-01-governance-charter-gdpr-hierarchy',
      title: 'Workshop 1: Information Security Governance — Reporting Independence, GDPR Exposure, Three Lines & Exception Controls',
      chapterId: 'cism-ch-01',
      unitId: ISACA_CISM_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A publicly traded multinational financial services firm ($500M annual global revenue) currently has its CISO reporting to the Infrastructure Director under the CIO. An internal assessment scores five COBIT/NIST governance domains at [2, 3, 3, 2, 4] against a board-approved target maturity of 4.0, while an exception audit finds 6 of 40 active policy waivers are expired—including a verbal, indefinite waiver granted by a database administrator allowing an unencrypted legacy reporting server to hold EU customer personal data. Meanwhile, the Head of Internal Audit volunteers to author the new enterprise IAM Standard to save consulting fees. Produce an executive CISM governance remediation brief.',
      stimulus: 'Revenue: $500M (GDPR 4% ceiling) | CISO under Infra Director/CIO | Maturity: [2,3,3,2,4] vs 4.0 target | Exceptions: 6/40 expired + DBA verbal waiver on EU PII | Internal Audit offers to write IAM Standard.',
      taskParts: [
        'Diagnose the governance structural conflicts (CISO reporting line, Three Lines violation by Internal Audit, and DBA overstepping Data Owner authority) and recommend the target ISACA governance model.',
        'Calculate current average maturity, maturity gap to target, expired exception percentage, and maximum GDPR Tier 2 statutory penalty exposure.',
        'Specify the exact documentation tier (Policy vs. Standard vs. Baseline vs. Guideline) for mandatory encryption rules and list the five mandatory controls to bring the legacy EU server exception into compliance.',
      ],
      planningFrame: [
        { step: '1. Structural & Three Lines Fixes', guidance: 'CISO under Infrastructure/CIO creates delivery-vs-oversight conflict -> realign CISO to CRO, CEO, General Counsel, or Board Audit/Risk Committee with a board-approved Security Charter and cross-functional Steering Committee. Reject Internal Audit writing the IAM Standard because 3rd Line independence prohibits designing/operating controls it later audits! Only the business Data Owner (not the IT DBA Custodian) may classify data or approve risk acceptance.' },
        { step: '2. Governance Quantitative Audit', guidance: 'Current maturity average = (2 + 3 + 3 + 2 + 4) / 5 = 2.8; gap to 4.0 target = 4.0 − 2.8 = 1.2 points. Overdue exception rate = 6 / 40 = 15.0%. Maximum GDPR Tier 2 statutory fine ceiling = 4% × $500M = $20,000,000 (plus 72-hour supervisory breach reporting duty via Legal Counsel).' },
        { step: '3. Documentation & Exception Remediation', guidance: 'Mandatory encryption algorithms (e.g., AES-256 / TLS 1.3) belong in a mandatory Standard beneath a technology-agnostic Policy (never an optional Guideline). Replace the invalid verbal waiver immediately with a formal, time-bound Exception: written business justification, quantitative/qualitative risk assessment, compensating controls (VLAN isolation, DLP, enhanced SIEM alerting), written business Risk Owner sign-off, and hard expiration/migration date tracked in the Exception Register.' },
      ],
      sampleOutline: [
        'Governance Realignment & Independence: Reporting the CISO under Infrastructure/CIO compromises independent risk challenge; the board should adopt a formal Information Security Charter elevating CISO reporting to the CRO, CEO, or Audit/Risk Committee alongside an executive Security Steering Committee. Internal Audit (Third Line) must decline authoring the IAM Standard to preserve audit independence, leaving Second Line InfoSec to draft standards and First Line IT Custodians to implement them.',
        'Quantitative Governance Metrics: The five assessed domains average (2 + 3 + 3 + 2 + 4) / 5 = 2.8 against the 4.0 target, exposing a 1.2-point roadmap gap. Six expired waivers out of 40 active exceptions represent a 15.0% overdue rate. Holding unencrypted EU customer data exposes the firm to a GDPR Tier 2 statutory ceiling of 4% × $500M = $20,000,000 and mandatory 72-hour supervisory breach notification coordinated through Legal Counsel.',
        'Documentation Hierarchy & Exception Lifecycle: High-level encryption mandates sit in the technology-agnostic Policy, while specific cryptographic rules belong in a mandatory Standard (distinct from discretionary Guidelines). The DBA\'s unauthorized verbal waiver must be revoked and replaced with a formal exception requiring business justification, risk analysis, compensating controls (network micro-segmentation and enhanced monitoring), written Data Owner acceptance, and a strict remediation expiration date.',
      ],
      commonPitfalls: [
        'Allowing Internal Audit to author operational standards in the name of cost efficiency, destroying Third Line independence.',
        'Letting an IT Custodian (DBA) or CISO sign risk acceptance instead of the accountable business Data Owner, or classifying mandatory encryption rules as Guidelines.',
      ],
      successCriteria: [
        'CISO reporting independence, Steering Committee charter, Three Lines audit boundary, and Data Owner vs. Custodian authority are explicitly corrected.',
        'Exact 2.8 maturity average, 1.2 gap, 15.0% overdue exception rate, and $20M GDPR ceiling are mathematically verified.',
        'Policy vs. Standard vs. Guideline placement and all five mandatory formal exception controls are completely specified.',
      ],
    },
    {
      id: 'cism-ws-02-risk-sle-ale-rosi-aggregation-tprm',
      title: 'Workshop 2: Risk Management — Quantitative SLE/ALE/ROSI Evaluation, Layered Controls, Aggregation & Vendor Assurance',
      chapterId: 'cism-ch-02',
      unitId: ISACA_CISM_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A healthcare payment processor values its core claims platform at AV = $2,000,000 with an Exposure Factor of EF = 30% for a credential-stuffing breach expected once every 4 years (ARO = 0.25). Two candidate safeguards are proposed: Control Option A costs ACS = $40,000/year and lowers ALE by 80% (leaving residual ALE at 20% of baseline), whereas Control Option B costs ACS = $180,000/year and reduces ALE from $200,000 on an adjacent billing portal to $50,000. Separately, three regional business units each accept independent cloud outage risks of $90,000, $75,000, and $60,000 hosted on the same Tier-1 cloud provider (whose corporate Risk Appetite ceiling is $200,000) and the vendor offers only a SOC 2 Type I report. Deliver a complete CISM quantitative risk and third-party decision brief.',
      stimulus: 'Platform: AV=$2M, EF=0.30, ARO=0.25 | Opt A: 80% ALE cut, ACS=$40k | Opt B: ALE $200k->$50k, ACS=$180k | Agg: $90k+$75k+$60k vs $200k appetite | Vendor: SOC 2 Type I only.',
      taskParts: [
        'Compute SLE, baseline ALE, post-control residual ALE, Net Annual Safeguard Benefit, and ROSI (%) for Option A, and evaluate Option B\'s Net Benefit and ROSI against the CISM economic rationality rule.',
        'Diagnose the Risk Aggregation breach across the three business units, explain how cyber insurance affects financial loss vs. accountability, and calculate combined risk reduction if two independent layered controls provide 70% and 50% mitigation.',
        'Specify why SOC 2 Type I is insufficient for a Tier-1 cloud processor, identify the required assurance report, and propose two leading KRIs for continuous third-party monitoring.',
      ],
      planningFrame: [
        { step: '1. SLE, ALE & ROSI Math', guidance: 'Option A: SLE = $2,000,000 × 0.30 = $600,000; ALE_before = $600,000 × 0.25 = $150,000/yr; ALE_after = $150,000 × 0.20 = $30,000/yr; Risk Reduction = $120,000/yr; Net Benefit = $120,000 − $40,000 = $80,000/yr; ROSI = ($80,000 / $40,000) × 100% = +200.0% (Strong Approve!). Option B: Risk Reduction = $200,000 − $50,000 = $150,000; Net Benefit = $150,000 − $180,000 = −$30,000; ROSI = (−$30,000 / $180,000) = −16.67% (Reject under economic rationality unless legally mandated!).' },
        { step: '2. Aggregation, Transfer & Depth', guidance: 'Aggregated shared-provider risk = $90k + $75k + $60k = $225,000, breaching the $200,000 corporate appetite by $25,000! Even if cyber insurance transfers part of financial payout, HIPAA/regulatory accountability and brand trust NEVER transfer. Layered independent controls (70% and 50%) combine to 1 − (0.30 × 0.50) = 85.0% total risk reduction.' },
        { step: '3. Third-Party Assurance & KRIs', guidance: 'SOC 2 Type I verifies point-in-time design ONLY; require an independent SOC 2 Type II report proving operating effectiveness across 6–12 months plus a signed HIPAA BAA and Right-to-Audit. Leading KRIs: (1) % of Tier-1 critical vulnerabilities unpatched past 48h SLA, (2) % of revenue/workloads concentrated in a single cloud region or overdue SOC 2 Type II reviews.' },
      ],
      sampleOutline: [
        'Quantitative Safeguard Valuation: For the core claims platform, SLE = $2,000,000 × 0.30 = $600,000 and baseline ALE = $600,000 × 0.25 = $150,000/year. Control Option A lowers ALE by 80% to $30,000/year ($120,000 gross reduction), generating a Net Annual Benefit of $120,000 − $40,000 = $80,000 and an exceptional +200.0% ROSI—clearly justifying approval. Conversely, Control Option B yields $150,000 gross reduction against $180,000 ACS, resulting in a −$30,000 Net Benefit (−16.67% ROSI) and must be rejected unless a statutory mandate requires it.',
        'Risk Aggregation, Accountability & Defense-in-Depth: Although each regional unit\'s standalone cloud outage risk appears manageable, aggregating $90,000 + $75,000 + $60,000 = $225,000 on one shared provider breaches the $200,000 board risk appetite by $25,000—requiring executive Risk Committee escalation. Purchasing cyber insurance shifts financial reimbursement only, never regulatory accountability. Stacking two independent layered controls (70% and 50%) delivers 1 − (0.30 × 0.50) = 85.0% combined mitigation.',
        'Third-Party Assurance & Leading KRIs: Because SOC 2 Type I attests solely to control design on a single date, the processor must require a SOC 2 Type II report proving sustained operating effectiveness alongside a HIPAA Business Associate Agreement and verified offboarding sanitization. Continuous monitoring should track leading KRIs such as Tier-1 vendor critical-patch SLA breaches and single-provider concentration thresholds.',
      ],
      commonPitfalls: [
        'Computing Option A ROSI as $120,000 / $40,000 = 300% by forgetting to subtract ACS ($40,000) in the numerator.',
        'Approving Option B simply because it reduces ALE by $150,000 while ignoring that ACS ($180,000) exceeds the benefit, or accepting SOC 2 Type I as proof of ongoing operating effectiveness.',
      ],
      successCriteria: [
        'Exact SLE ($600k), baseline ALE ($150k), Option A Net Benefit ($80k) / ROSI (+200%), and Option B rejection (−$30k / −16.67%) are verified.',
        'Exact $225,000 aggregated breach of $200,000 appetite, non-transferability of accountability, and 85.0% layered control math are complete.',
        'SOC 2 Type II vs. Type I rationale, HIPAA BAA, and two concrete leading KRIs are explicitly specified.',
      ],
    },
    {
      id: 'cism-ws-03-program-tco-sdlc-metrics-cloud',
      title: 'Workshop 3: Security Program Management — Multi-Year TCO/Payback, Shift-Left SDLC, KGI/KPI/KRI Dashboard & Cloud Ops',
      chapterId: 'cism-ch-03',
      unitId: ISACA_CISM_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A CISO prepares a 4-year Business Case comparing an On-Premises SIEM ($150,000 CapEx + $50,000/year OpEx) against a Cloud SaaS SIEM ($0 CapEx + $71,250/year OpEx) alongside a $180,000 HR-linked IAM Joiner-Mover-Leaver automation project saving $15,000/month in help-desk labor and orphan-account risk. Meanwhile, a DevOps team plans to skip SDLC Design threat modeling and run a single penetration test two days before launching a new SaaS customer portal; quarterly phishing tests improved from an 18% baseline click rate down to 4.5% (with 1,140 of 1,200 staff completing LMS modules); and a vendor claims the SaaS provider now owns customer data classification and user permissions. Deliver an executive CISM program roadmap and governance review.',
      stimulus: 'SIEM 4yr: On-Prem $150k+$50k/yr vs SaaS $0+$71.25k/yr | IAM: $180k CapEx, $15k/mo savings | DevOps skips Design review | Phishing: 18%->4.5%, LMS 1,140/1,200 | Vendor claims SaaS owns IAM/data.',
      taskParts: [
        'Calculate 4-year TCO for both SIEM options, compute net lifecycle savings, and determine Simple Payback (months) for the $180,000 IAM automation business case.',
        'Critique the DevOps late-stage testing plan using Shift-Left Secure SDLC / DevSecOps gates (SAST, SCA, DAST) and separate LMS completion (95%) from the behavioral phishing improvement (%) across KGI/KPI/KRI categories.',
        'Refute the vendor\'s Cloud Shared Responsibility claim and specify four mandatory operational and contractual clauses required before SaaS go-live.',
      ],
      planningFrame: [
        { step: '1. Lifecycle TCO & Payback Math', guidance: 'On-Prem 4-yr TCO = $150,000 + ($50,000 × 4) = $350,000. Cloud SaaS 4-yr TCO = $0 + ($71,250 × 4) = $285,000 -> SaaS saves $65,000 over 4 years! IAM Simple Payback = $180,000 / $15,000 = 12.0 months (1 year) while closing orphan-account and Mover privilege-creep risk.' },
        { step: '2. SDLC & Metric Governance', guidance: 'Running the first pen test 2 days pre-launch invites costly rework or delayed launch -> shift left into Requirements/Design threat modeling + SABSA alignment + automated CI/CD SAST (source), SCA/SBOM (dependencies), and DAST (staging). LMS completion (1,140/1,200 = 95.0%) is an administrative KPI only; phishing click reduction from 18% to 4.5% ((18−4.5)/18 = 75.0% relative drop!) proves true behavioral effectiveness.' },
        { step: '3. Cloud Shared Responsibility & Clauses', guidance: 'Refute vendor immediately: across IaaS, PaaS, and SaaS, the customer ALWAYS retains responsibility for data classification, user IAM/recertification, and endpoint governance! Mandate: (1) enforceable Security/Availability SLAs & breach notice window, (2) annual SOC 2 Type II attestation, (3) Right-to-Audit clause, and (4) verified exit data return & cryptographic sanitization.' },
      ],
      sampleOutline: [
        'Financial Business Case Verification: Evaluating full 4-year Total Cost of Ownership reveals On-Premises SIEM costs $150,000 + (4 × $50,000) = $350,000 versus Cloud SaaS SIEM at 4 × $71,250 = $285,000—yielding $65,000 in verified lifecycle savings. The $180,000 HR-linked IAM JML automation initiative achieves Simple Payback in $180,000 / $15,000 = 12.0 months while eliminating orphan accounts and privilege creep.',
        'Shift-Left SDLC & Audience-Aligned Metrics: Postponing security validation until two days before production makes architectural defects prohibitively expensive; embed security at Requirements and Design via threat modeling and enforce automated DevSecOps CI/CD gates (SAST, SCA/SBOM, DAST) plus CAB change control. On the executive dashboard, report 95.0% LMS completion (1,140/1,200) strictly as a compliance KPI while highlighting the 75.0% relative phishing click-rate drop (18% down to 4.5%) as true behavioral risk reduction alongside leading KRIs and strategic KGIs.',
        'Cloud Shared Responsibility & Vendor Governance: Under the Cloud Shared Responsibility Model, the customer permanently owns data classification, user access provisioning, and periodic recertification even in SaaS. Prior to contract signature, enforce security SLAs with strict breach notification timelines, annual SOC 2 Type II delivery, an explicit Right-to-Audit clause, and contractual data-destruction verification upon termination.',
      ],
      commonPitfalls: [
        'Comparing only Year-1 spend ($200k vs. $71.25k) instead of multi-year 4-year TCO ($350k vs. $285k).',
        'Reporting the phishing drop as 13.5 percentage points without computing the 75.0% relative improvement, or accepting the vendor\'s false claim that SaaS transfers IAM/data ownership.',
      ],
      successCriteria: [
        'Exact 4-year TCO ($350k vs. $285k, $65k savings) and 12.0-month IAM Payback are mathematically verified.',
        'Shift-left SDLC Design/DevSecOps gates, 95% LMS KPI vs. 75% behavioral phishing improvement, and KGI/KPI/KRI roles are precise.',
        'Cloud Shared Responsibility correction and all four binding vendor/SLA/Right-to-Audit clauses are explicitly detailed.',
      ],
    },
    {
      id: 'cism-ws-04-incident-bia-availability-forensics-tests',
      title: 'Workshop 4: Incident Management & Resilience — Forensics, GDPR Clock, BIA Feasibility (RTO+WRT<=MTD), Availability & Testing',
      chapterId: 'cism-ch-04',
      unitId: ISACA_CISM_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'At 08:00 UTC, SOC telemetry detects active ransomware encrypting an EU customer order platform (processing 250 orders/hour, costing $30,000/hour in downtime, with BIA MTD = 8 hours). A junior admin urges unplugging the infected server immediately and restoring last night\'s backup straight into production before patching. Architecture Option 1 (Warm Site) has RTO = 6 h and WRT = 3 h, whereas Architecture Option 2 (Hot Cloud Standby) has RTO = 4 h and WRT = 2 h with 4-hour snapshots (RPO = 4 h). The core payment cluster exhibits MTBF = 999 hours and MTTR = 1 hour (with two independent parallel 99%-available firewalls in front). By Hour 19, Legal confirms EU personal data exposure. Leadership also asks whether to jump straight into a live Full-Interruption DR drill next month. Deliver a complete CISM incident and resilience directive.',
      stimulus: 'EU Orders: 250/hr, $30k/hr, MTD=8h | Opt 1: RTO 6h + WRT 3h | Opt 2: RTO 4h + WRT 2h, RPO 4h | Cluster: MTBF 999h, MTTR 1h + 2 parallel 99% FWs | GDPR: 19h elapsed | Live Full-Interruption requested.',
      taskParts: [
        'Correct BOTH mistakes in the junior admin\'s response (RFC 3227 volatility/forensic imaging and Containment -> Eradication -> Recovery order) and calculate exact remaining GDPR supervisory notification hours.',
        'Test BIA feasibility (RTO + WRT <= MTD) and continuity slack for Option 1 vs. Option 2, compute maximum RPO data loss (orders), and evaluate cluster availability, annual downtime (hours & minutes), and parallel firewall availability.',
        'Advise leadership on the requested Full-Interruption test using the five-tier continuity testing progression and define the blameless Post-Incident Review (PIR) closure requirements.',
      ],
      planningFrame: [
        { step: '1. Forensics, Lifecycle & GDPR Clock', guidance: 'NEVER unplug first—capture volatile RAM and active network sockets FIRST (RFC 3227 Order of Volatility), create write-blocked SHA-256 hashed bit-stream images, and preserve Chain of Custody! NEVER restore backups before Eradication removes persistence and patches the entry flaw (prevents immediate reinfection). GDPR 72-hour window: 72 − 19 = 53 hours remaining for Legal Counsel to file supervisory authority notice.' },
        { step: '2. BIA Math & Availability', guidance: 'Option 1 (Warm): RTO 6 + WRT 3 = 9 h > 8 h MTD -> INFEASIBLE by −1 hour! Option 2 (Hot Cloud): RTO 4 + WRT 2 = 6 h <= 8 h MTD -> FEASIBLE with +2 hours slack! RPO 4 h × 250 orders/hr = 1,000 maximum lost orders. Cluster Availability = 999 / (999 + 1) = 99.9% -> annual downtime budget = 8,760 × 0.001 = 8.76 hours (525.6 minutes). Two parallel 99% firewalls = 1 − (0.01 × 0.01) = 99.99% combined availability!' },
        { step: '3. Safe Testing & Blameless PIR', guidance: 'Advise AGAINST jumping directly to Full-Interruption (highest live outage risk!) until Checklist, Walkthrough, Tabletop, and Parallel tests succeed—recommend a Parallel Test first to verify technical standby recovery alongside live production safely. Conclude the live incident with a blameless Post-Incident Review conducting root cause analysis, tracking corrective actions to closure, and updating IRP playbooks, BIA, and the Risk Register.' },
      ],
      sampleOutline: [
        'Incident Lifecycle, Forensics & Regulatory Clock: Reject unplugging the host immediately because power-off destroys volatile RAM keys and active network connections required under RFC 3227 Order of Volatility; isolate the network segment (Short-Term Containment), acquire RAM and write-blocked SHA-256 disk images under unbroken Chain of Custody, and complete full Eradication (patching the initial vector and purging backdoors) BEFORE restoring clean backups during Recovery. With 19 hours elapsed since awareness, Legal Counsel has exactly 72 − 19 = 53 hours remaining to submit the GDPR Article 33 supervisory notification.',
        'BIA Feasibility & Availability Verification: Option 1 fails the BIA survival gate because RTO (6 h) + WRT (3 h) = 9 hours exceeds the 8-hour MTD by 1 hour. Option 2 satisfies RTO (4 h) + WRT (2 h) = 6 hours <= 8 hours, providing 2 hours of continuity slack; its 4-hour RPO exposes up to 4 × 250 = 1,000 orders to potential loss. The payment cluster achieves Availability = 999 / (999 + 1) = 99.9%, equating to an annual downtime budget of 8.76 hours (525.6 minutes), while dual parallel 99% firewalls deliver 1 − (0.01 × 0.01) = 99.99% availability.',
        'Continuity Testing Progression & Blameless PIR: Decline an unsequenced live Full-Interruption shutdown due to severe operational disruption risk; progress through Tabletop and execute a Parallel Test to prove standby failover safely while primary operations remain online. Close the event with a blameless Post-Incident Review documenting systemic root causes, assigning tracked remediation deadlines, and updating IRP playbooks, training, and the Risk Register.',
      ],
      commonPitfalls: [
        'Approving Option 1 because RTO (6 h) alone is under MTD (8 h) while forgetting to add WRT (3 h = 9 h total).',
        'Multiplying two parallel 99% firewalls (98.01%, which is series availability!) instead of computing parallel redundancy 1 − (0.01 × 0.01) = 99.99%.',
      ],
      successCriteria: [
        'RFC 3227 volatility order, Eradication-before-Recovery rule, Chain of Custody, and exact 53-hour GDPR remainder are verified.',
        'Option 1 rejection (9h > 8h), Option 2 acceptance (6h <= 8h, +2h slack), 1,000-order RPO loss, 99.9% / 8.76h / 525.6m cluster math, and 99.99% parallel availability are exact.',
        'Five-tier test progression favoring Parallel testing prior to Full-Interruption and blameless PIR closure actions are explicit.',
      ],
    },
  ];

  const flashcards = [
    { id: 'cism-fc-01', unitId: ISACA_CISM_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the primary goal of security governance, the purpose of the Charter vs. Strategy, and the 4 Balanced Scorecard views.', back: 'Primary goal = Aligning security with enterprise business objectives (not zero risk). Security Charter grants formal CISO authority, scope, and board sponsorship; Strategy sets the 3–5 yr roadmap. Balanced Scorecard spans Financial/Value, Customer/Stakeholder, Internal Processes, and Learning/Growth.' },
    { id: 'cism-fc-02', unitId: ISACA_CISM_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast COBIT 2019 EDM vs. Management, ISO/IEC 27001 vs. 27002, NIST CSF 2.0, and Maturity targeting.', back: 'COBIT separates Board Governance (EDM) from Management (APO/BAI/DSS/MEA). ISO/IEC 27001 is a certifiable ISMS requirements standard requiring a Statement of Applicability; 27002 is control guidance. NIST CSF 2.0 adds Govern (GV). Target CMMI maturity (0–5) is business-justified—never blindly Level 5.' },
    { id: 'cism-fc-03', unitId: ISACA_CISM_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize GDPR (72h/4%/Controller), HIPAA (PHI/BAA), SOX 404, PCI-DSS status, and compliance vs. security.', back: 'GDPR requires Controllers to report breaches within 72h (fines up to 4%/€20M) and govern cross-border transfers via adequacy/SCCs/BCRs. HIPAA protects PHI with BAAs; SOX 404 enforces financial ITGCs; PCI-DSS is a contractual card-brand standard (segmentation shrinks CDE). Compliance is a floor, not complete security.' },
    { id: 'cism-fc-04', unitId: ISACA_CISM_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain CISO reporting independence, the Steering Committee, the Three Lines Model, and Data Owner vs. Custodian.', back: 'CISO should report outside operational IT (CEO/CRO/General Counsel/Board) to avoid CIO delivery conflicts; Steering Committee aligns business units. Three Lines: 1st Ops/IT executes, 2nd InfoSec/Risk monitors, 3rd Internal Audit gives independent assurance. Data Owner classifies & accepts risk; Custodian implements controls.' },
    { id: 'cism-fc-05', unitId: ISACA_CISM_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Order the security documentation hierarchy (mandatory vs. advisory) and list the 5 mandatory Policy Exception elements.', back: 'Mandatory: Policy (high-level intent) -> Standard (specific rules) -> Baseline (minimum hardening) -> Procedure (step-by-step). Advisory ONLY: Guidelines. Formal Exceptions require: business justification, risk assessment, compensating controls, authorized Risk Owner sign-off, and an audited expiration date.' },
    { id: 'cism-fc-06', unitId: ISACA_CISM_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'List asset valuation drivers, classification proportionality risks, and all 6 Data Lifecycle stages including disposal.', back: 'Inventory precedes risk analysis. Asset value includes IP, downtime revenue, fines, and reputation—not just hardware cost. Over-classification wastes budget and causes workarounds. Lifecycle: Create, Store, Use, Share, Archive, Destroy (NIST SP 800-88 Clear/Purge/Destroy or cryptographic erasure to stop remanence).' },
    { id: 'cism-fc-07', unitId: ISACA_CISM_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Define Risk = Threat × Vulnerability × Impact, Attack Surface reduction, Risk Register fields, and reassessment triggers.', back: 'A vulnerability is NOT risk without a credible threat and valued asset impact. Attack surface reduction trims unused APIs, cloud exposure, and shadow SaaS. The living Risk Register tracks ID, Owner, Scenario, Inherent/Residual scores, Treatment, and Due Date—refreshed on M&A, cloud shifts, or CISA KEV threats.' },
    { id: 'cism-fc-08', unitId: ISACA_CISM_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recite SLE, ARO, ALE, Net Safeguard Benefit, ROSI, economic rationality, and Risk Aggregation rules.', back: 'SLE = AV × EF; ARO = 1/N (for once every N years); ALE = SLE × ARO; Net Benefit = (ALE_1 − ALE_2) − ACS; ROSI = Net Benefit / ACS × 100%. Never spend more on a safeguard than expected risk reduction (absent law/safety). Risk Aggregation warns when shared dependencies push combined moderate risks past appetite.' },
    { id: 'cism-fc-09', unitId: ISACA_CISM_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast Mitigate, Transfer, Avoid, Accept, Inherent/Residual/Secondary Risk, and Risk Appetite vs. Tolerance.', back: 'Treatments: Mitigate (controls), Transfer (insurance/SLA—financial only, accountability NEVER transfers!), Avoid (exit activity), Accept (written Risk Owner sign-off). Inherent (raw) -> Residual (remaining <= Appetite); Secondary Risk stems from a control itself. Appetite = strategic level; Tolerance = measurable variance.' },
    { id: 'cism-fc-10', unitId: ISACA_CISM_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Differentiate control types, Compensating Controls, leading KRIs, layered control math, and SOC 2 Type II vs. Type I.', back: 'Preventive blocks, Detective spots, Corrective restores, Deterrent discourages; Compensating Controls deliver equivalent protection when primary controls fail feasibility. Combined layered reduction = 1 − (1−E1)(1−E2). KRIs give leading early warnings. SOC 2 Type II proves operating effectiveness over time (superior to Type I).' },
    { id: 'cism-fc-11', unitId: ISACA_CISM_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State Security Program Roadmap inputs, Business Case pillars, ROI, Simple Payback, and full-lifecycle TCO.', back: 'Roadmaps sequence risk and maturity gap closures into quick wins and multi-year milestones. Business Cases justify budget via strategic fit, alternatives, CBA, ROI = (Benefit−Cost)/Cost × 100%, Payback = CapEx/Monthly Savings, and multi-year TCO (CapEx + licensing + staffing + training + decommissioning).' },
    { id: 'cism-fc-12', unitId: ISACA_CISM_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain SABSA architecture, Zero Trust vs. Defense-in-Depth, Shift-Left SDLC economics, and SAST/SCA/DAST.', back: 'SABSA aligns six security architecture layers directly to business attributes. Zero Trust eliminates implicit network trust via continuous verification and micro-segmentation, strengthening Defense-in-Depth. Fixing defects in SDLC Requirements/Design is cheapest; DevSecOps automates SAST (code), SCA/SBOM (libraries), and DAST (running apps).' },
    { id: 'cism-fc-13', unitId: ISACA_CISM_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Distinguish KGI, KPI, and KRI with concrete examples, plus executive dashboard and Continuous Audit Readiness rules.', back: 'KGI = Lagging goal outcome (e.g., 99.95% SLA met, zero SOX material findings); KPI = Operational process efficiency (96% critical patches in 48h); KRI = Leading risk warning (15% external assets unpatched past SLA). Board dashboards focus on risk/value trends (not firewall counts); continuous readiness automates audit evidence.' },
    { id: 'cism-fc-14', unitId: ISACA_CISM_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast Awareness, Role-Based Training, and Education, behavioral effectiveness metrics, and security culture drivers.', back: 'Awareness reaches ALL staff continuously; Training builds role-specific skills (OWASP devs, Finance wire callbacks); Education builds deep specialist mastery. Prove effectiveness via behavioral metrics (declining phishing click rates, faster reporting)—NOT LMS attendance alone—backed by executive tone at the top and safe reporting.' },
    { id: 'cism-fc-15', unitId: ISACA_CISM_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize IAM JML/PAM, CAB change control, risk-based patching, Cloud Shared Responsibility, and vendor SLAs.', back: 'HR-linked JML eliminates orphan accounts (Leavers) and privilege creep (Movers), paired with MFA, PAM JIT, and owner recertification. CAB enforces impact review, rollback plans, and retroactive emergency checks. Patching weighs CISA KEV + exposure + criticality. Cloud customers ALWAYS own data & IAM; enforce SLAs, exit wipe & Right-to-Audit.' },
    { id: 'cism-fc-16', unitId: ISACA_CISM_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Distinguish Security Event vs. Incident, CSIRT staffing models, Incident Commander authority, and out-of-band comms.', back: 'An Event is any observable log occurrence; an Incident adversely threatens CIA or breaches policy. CSIRT models include Centralized, Distributed, and Coordinating (plus pre-negotiated DFIR retainers). The Incident Commander holds pre-approved containment authority, supported by objective P1–P4 escalation rules and out-of-band crisis comms.' },
    { id: 'cism-fc-17', unitId: ISACA_CISM_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Order the NIST SP 800-61 incident lifecycle phases and distinguish Short/Long-Term Containment, Eradication, and Recovery.', back: 'Preparation -> Detection/Triage (validate & prioritize by business impact) -> Containment (Short-Term isolation + Long-Term workarounds without wiping RAM) -> Eradication (remove root cause, backdoors & patch BEFORE restoring!) -> Recovery (clean golden images + heightened monitoring) -> PIR. Track MTTD, MTTC, MTTR.' },
    { id: 'cism-fc-18', unitId: ISACA_CISM_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recite RFC 3227 Order of Volatility, forensic imaging rules, Chain of Custody, Forensic Readiness, and Legal Counsel duties.', back: 'Capture most volatile FIRST (registers -> RAM -> live sockets -> local disks -> remote logs -> archives). Use hardware write-blockers, bit-stream images, SHA-256 hashes, and analyze copies ONLY under unbroken Chain of Custody. Readiness requires NTP clock sync & centralized logs; Legal Counsel leads Law Enforcement & GDPR 72h/SEC notices.' },
    { id: 'cism-fc-19', unitId: ISACA_CISM_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State BIA feasibility (MTD/RTO/WRT/RPO), Availability & annual downtime budgets, and Hot/Warm/Cold/Cloud site tiers.', back: 'BIA Feasibility: RTO + WRT <= MTD (Slack = MTD − (RTO + WRT)); RPO = max backward data loss. Availability = MTBF/(MTBF+MTTR); Parallel A = 1 − (1−A1)(1−A2); 99.9% = 8.76h/yr (525.6m); 99.99% = 52.56m/yr. Sites: Hot (live, min/hrs, $$$), Warm (ready HW, hrs/day, $$), Cold (shell, days/wks, $), Cloud (elastic).' },
    { id: 'cism-fc-20', unitId: ISACA_CISM_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Rank all 5 continuity test tiers by risk/realism and list the core objectives of a blameless Post-Incident Review (PIR).', back: 'Escalating test tiers: 1. Checklist -> 2. Walkthrough -> 3. Tabletop (role-play) -> 4. Parallel (standby runs alongside live primary—highest safe technical proof!) -> 5. Full-Interruption (live shutdown, requires exec sign-off). Blameless PIR fixes systemic root causes, tracks action closure, and updates IRP/BCP, training & Risk Register.' },
  ];

  const memoryAids = [
    {
      id: 'cism-aid-01',
      unitId: ISACA_CISM_UNITS[0].id,
      title: 'D1 Memory Anchor: "Business Alignment First · COBIT EDM/Mgmt · 27001 Cert vs 27002 Guide · Owner Classifies · Guidelines Optional"',
      content: 'Governance = Business alignment (Charter = authority; Strategy = 3–5 yr roadmap; Balanced Scorecard = 4 views). COBIT splits Board EDM from Mgmt APO/BAI/DSS/MEA. ISO 27001 = certifiable ISMS + SoA; 27002 = guidance; CSF 2.0 adds Govern (GV). GDPR = 72h / 4% / Controller; PCI-DSS = contractual. CISO outside IT; 3rd Line Audit never designs controls; Data Owner classifies & accepts risk. Mandatory: Policy->Standard->Baseline->Procedure; Advisory: Guideline; Exceptions = Risk + Compensating + Owner + Expiry.',
    },
    {
      id: 'cism-aid-02',
      unitId: ISACA_CISM_UNITS[1].id,
      title: 'D2 Memory Anchor: "Inventory First · SLE=AV×EF · ALE=SLE×ARO · ROSI=(ΔALE−ACS)/ACS · Accountability Never Transfers · SOC 2 Type II"',
      content: 'Inventory & Owner classification precede controls (avoid over-classifying). Risk = Threat × Vuln × Impact in a living Risk Register. Once every N yrs => ARO = 1/N; reject ACS > ΔALE unless legal/safety; watch Risk Aggregation across shared cloud hubs. Mitigate/Transfer/Avoid/Accept: financial risk transfers, accountability NEVER transfers! Inherent -> Residual <= Appetite (Tolerance = variance). Layered reduction = 1−(1−E1)(1−E2); leading KRIs warn early; SOC 2 Type II > Type I.',
    },
    {
      id: 'cism-aid-03',
      unitId: ISACA_CISM_UNITS[2].id,
      title: 'D3 Memory Anchor: "Full TCO + Payback · Shift-Left Design · KGI=Goal / KPI=Process / KRI=Risk · Behavioral Phishing · Cloud Customer Owns Data/IAM"',
      content: 'Business Case wins budget via multi-year TCO (CapEx + OpEx), ROI = (Ben−Cost)/Cost, and Payback = CapEx/Monthly Savings. SABSA = business architecture; Zero Trust = continuous verify; Shift-Left SDLC (Requirements/Design cheapest) + SAST/SCA/DAST. KGI = lagging Goal, KPI = Process efficiency, KRI = leading Risk warning. Awareness effectiveness = lower phishing clicks & higher reporting (not LMS attendance). HR-linked IAM JML stops orphans/creep; Cloud customer ALWAYS owns Data & IAM + Right-to-Audit.',
    },
    {
      id: 'cism-aid-04',
      unitId: ISACA_CISM_UNITS[3].id,
      title: 'D4 Memory Anchor: "Contain->Eradicate->Recover · Volatility First (RAM->Disk) · RTO+WRT<=MTD · MTBF/(MTBF+MTTR) · Parallel Before Full · Blameless PIR"',
      content: 'Incident Commander holds containment authority + out-of-band comms. Detect/Triage -> Contain (keep RAM!) -> Eradicate (fix root cause BEFORE restoring!) -> Recover -> Blameless PIR. Forensics: RFC 3227 Volatility -> Write-block -> SHA-256 copy -> Chain of Custody; Legal leads Law Enforcement & GDPR 72h. BIA: RTO + WRT <= MTD; RPO = max data loss; A = MTBF/(MTBF+MTTR); 99.9% = 8.76h/yr; Parallel = 1−(1−A1)(1−A2). Sites: Hot/Warm/Cold/Cloud. Tests: Checklist->Walkthrough->Tabletop->Parallel->Full-Interruption.',
    },
  ];

  const topicDiagnosticRoutes = ISACA_CISM_TOPICS.map((t) => {
    const unit = ISACA_CISM_UNITS.find((u) => u.id === t.unitId);
    return {
      topicId: t.id,
      topicLabel: t.label,
      unitId: t.unitId,
      chapterId: `cism-ch-0${unit.number}`,
      itemIds: byTopic(t.id),
      recommendedThreshold: 0.70,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const uIdx = Math.floor(idx / 2.5);
    const ch = chapters[Math.min(uIdx, chapters.length - 1)];
    const startSec = (idx % 2) * 2;
    const secSlice = ch.sections.slice(startSec, startSec + 3);
    const topicIds = ISACA_CISM_TOPICS.filter((t) => t.unitId === ch.unitId).slice(startSec, startSec + 3).map((t) => t.id);
    const targetItems = items.filter((it) => topicIds.includes(it.topicId)).slice(0, 15);
    return {
      id: `cism-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${ch.title.replace(/^Chapter \d+: /, '')} — Block ${(idx % 2) + 1}`,
      unitId: ch.unitId,
      chapterId: ch.id,
      estimatedMinutes: 35,
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Complete ${secSlice.map((s) => s.heading).join(' & ')} and score >= 70% on 15 targeted ISACA CISM items.`,
    };
  });

  const spacedReviewPlans = ISACA_CISM_UNITS.map((u, idx) => ({
    id: `cism-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = ISACA_CISM_UNITS.map((u, idx) => ({
    id: `cism-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `cism-diag-0${idx + 1}-${['security-governance', 'risk-management', 'program-development', 'incident-management'][idx]}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 'cism-ladder-foundation',
      title: 'Ladder 1: Governance Roles, Policy Hierarchy, Risk Terminology, KGI/KPI/KRI & IR Phases (50 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 50).map((it) => it.id),
    },
    {
      id: 'cism-ladder-applied',
      title: 'Ladder 2: SLE/ALE/ROSI Math, Program TCO/ROI, Cloud Governance & BIA Continuity Sizing (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 'cism-ladder-mastery',
      title: 'Ladder 3: Executive Governance Trade-Offs, Risk Aggregation, Forensics & Crisis Leadership (45 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard' || it.difficulty === 'medium').slice(0, 45).map((it) => it.id),
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    for (const u of ISACA_CISM_UNITS) {
      const uItems = items.filter((it) => it.domainId === u.id);
      formItems.push(...uItems.slice(fIdx * 25, fIdx * 25 + 25));
    }
    return {
      id: `cism-form-${fIdx + 1}`,
      title: `ISACA CISM Timed Practice Form ${fIdx + 1} (100 Items · 160 Min)`,
      timeLimitMinutes: 160,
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

module.exports = { buildIsacaCismStudyLayers };
