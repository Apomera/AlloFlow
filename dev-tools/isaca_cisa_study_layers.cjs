'use strict';

// Study Layers for ISACA Certified Information Systems Auditor (CISA) (`isaca-cisa-foundation-pilot`):
// 4 quickReference, 30 glossary, 6 playbooks, 4 unique unscored ISACA CISA workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { CISA_UNITS, CISA_TOPICS } = require('./isaca_cisa_blueprint.cjs');

function buildCisaStudyLayers({ items, chapters }) {
  const byTopic = (tid) => items.filter((it) => it.topicId === tid).map((it) => it.id);

  const quickReference = [
    {
      id: 'cisa-qr-01',
      unitId: CISA_UNITS[0].id,
      title: 'D1 Quick Reference: ITAF Standards, Audit Risk Model, Statistical Sampling, CAATs & COBIT/SoD',
      formulas: [
        'Audit Risk Model: AR = IR x CR x DR  |  Required Detection Risk: DR = AR / (IR x CR)  (Higher IR/CR -> Lower DR -> Expand Substantive Testing)',
        'Monetary Unit Sampling (MUS): n = ceil((BookValue x ReliabilityFactor) / TolerableMisstatement)  |  Interval = BookValue / n',
        'MUS Projection (if BV < Interval): Tainting% = (BV - AV) / BV  |  Projected Misstatement = Tainting% x Sampling Interval',
        'Attribute Exception Rate: Sample Deviation % = (Exceptions / SampleSize) x 100%  (Compare Upper Deviation Limit vs. Tolerable Rate)',
        'Segregation of Duties Conflict Pairs: Incompatible Role Pairs = n(n - 1) / 2  (Mitigate unavoidable small-shop conflicts with Compensating Controls)',
      ],
      decisionRules: [
        'Preserve independence by reporting functionally to the Audit Committee (which approves the Audit Charter); recuse from auditing any system you designed or operated.',
        'Match sampling cleanly: Compliance control rate -> Attribute; near-zero errors expected -> Stop-or-Go; hunt for >=1 fraud -> Discovery; big dollar overstatements -> MUS; understatements -> Variable.',
        'Rank audit evidence strictly: Independent external confirmations & direct auditor reperformance > strong system logs > internal documents > oral interviews; verify remediation during mandatory Audit Follow-Up.',
      ],
      cautions: [
        'Control Self-Assessment (CSA) boosts process-owner risk awareness but NEVER replaces an independent IT audit.',
        'ISACA ITAF Standards are mandatory (non-compliance must be disclosed), whereas Guidelines are advisory implementation guidance requiring documented justification if departed from.',
      ],
    },
    {
      id: 'cisa-qr-02',
      unitId: CISA_UNITS[1].id,
      title: 'D2 Quick Reference: Feasibility/EVM, SDLC/Escrow, Application Controls, QA Testing & Go-Live PIR',
      formulas: [
        'Earned Value Management (EVM): CPI = EV / AC (<1 Over Budget)  |  SPI = EV / PV (<1 Behind Schedule)  |  EAC = BAC / CPI',
        'Project Variances: Cost Variance CV = EV - AC  |  Schedule Variance SV = EV - PV  |  Variance at Completion VAC = BAC - EAC',
        'Batch Control Totals: Financial Total (Dollars)  |  Record Count (Rows)  |  Hash Total (Sum of non-monetary IDs such as account numbers)',
        'Check Digit & Transposition: Mod-10 / Mod-11 appended digit catches transcription & adjacent digit swaps (transposition delta divisible by 9)',
        'ROI & Payback: ROI = ((Total Benefits - Total Costs) / Total Costs) x 100%  |  Payback Period = Initial Investment / Annual Net Savings',
      ],
      decisionRules: [
        'Validate Feasibility and Business Case before funding, enforce Critical Path (zero-float) tracking and scope change control during execution, and audit Benefit Realization in the Post-Implementation Review (3-6 months post-launch).',
        'Require pre-weighted RFP scoring before soliciting vendor bids and verify Source-Code Escrow deposits are regularly updated and compilation-tested after every major software release.',
        'Mandate business end-user sign-off for UAT (never developers), forbid unmasked production PII in test tiers, reconcile 100% of migrated records before go-live, and distinguish Technical Certification from Executive Accreditation.',
      ],
      cautions: [
        'In Prototyping/RAD, watch closely for the classic audit failure of rushing an unhardened, undocumented demo prototype straight into live production.',
        'Do not confuse Regression Testing (patch did not break old features in the same app) with Sociability Testing (new app coexists cleanly with neighboring apps on shared hosts).',
      ],
    },
    {
      id: 'cisa-qr-03',
      unitId: CISA_UNITS[2].id,
      title: 'D3 Quick Reference: ITIL Change/CMDB, DB 3NF/ACID, Availability Math, 3-2-1 Backups & BCDR',
      formulas: [
        'Operational Availability: Availability % = (MTBF / (MTBF + MTTR)) x 100%  (Cutting MTTR rapidly increases uptime)',
        'Backup Restore Set Counts (after Sunday Full): Incremental on Day k = 1 + k sets (slowest restore)  |  Differential on Day k = 2 sets (Full + latest Diff)',
        'BCDR Recovery Invariant: RTO + WRT <= MTD  |  RPO Data-Loss Ceiling = RPO_minutes x Transactions_per_minute',
        '3-2-1-1 Backup Standard: >=3 Copies  |  >=2 Distinct Media Types  |  >=1 Encrypted Offsite Copy  |  >=1 Immutable/Air-Gapped Ransomware Copy',
        'Database ACID Guarantees: Atomicity (All-or-Nothing)  |  Consistency (Integrity Rules)  |  Isolation (Locks/No Dirty Reads)  |  Durability (Commit Logs)',
      ],
      decisionRules: [
        'Separate ITIL Incident Management (fast workaround restoration) from Problem Management (permanent root-cause elimination), and audit 100% of Emergency Changes for prompt retroactive eCAB approval and log reconciliation.',
        'Verify 3NF normalization in OLTP financial databases to stop update anomalies, forward OS/DB logs to an off-host immutable SIEM outside server admin control, and restrict operator edits to automated job schedules.',
        'Anchor BCDR in a Business Impact Analysis (BIA), match recovery sites (Hot/Warm/Cold/Cloud) to RTO/RPO budgets, reject unreliable Reciprocal Agreements for critical systems, and use Parallel Testing for safe full-processing validation.',
      ],
      cautions: [
        'Green nightly backup completion logs NEVER prove recoverability—periodic, documented restoration testing to an isolated target is mandatory.',
        'Never set RTO equal to MTD without reserving Work Recovery Time (WRT) for data reconciliation and business resumption.',
      ],
    },
    {
      id: 'cisa-qr-04',
      unitId: CISA_UNITS[3].id,
      title: 'D4 Quick Reference: Ownership/Privacy, IAM/Biometrics, Network/PKI, Physical & Forensics',
      formulas: [
        'Biometric Error Rates: FAR (Type II, Security Risk) = FalseAccepts / ImpostorAttempts  |  FRR (Type I, Usability) = FalseRejects / GenuineAttempts',
        'Biometric Accuracy Metric: CER / EER (Crossover Error Rate where FAR = FRR) -> LOWER CER = More Accurate Biometric System',
        'Asymmetric Cryptography Rules: Confidentiality = Encrypt with Recipient Public Key  |  Digital Signature = Encrypt Hash with Sender Private Key',
        'HVAC Environmental Bounds: ASHRAE ~40-55% Relative Humidity (Too Dry -> Electrostatic Discharge ESD  |  Too Humid -> Condensation/Corrosion)',
        'Incident & Forensics Order: Prepare -> Detect/Analyze -> CONTAIN -> Eradicate -> Recover -> Lessons  |  Order of Volatility: Capture RAM BEFORE Shutdown',
      ],
      decisionRules: [
        'Assign Data Ownership strictly to senior business managers (classify & approve access) and Data Custodian duties to IT/DBAs (backups, encryption, ACLs); trigger Legal Hold immediately during litigation to override auto-deletion.',
        'Test IAM offboarding by joining HR termination logs against active accounts, require true MFA (>=2 distinct factor categories) plus JIT PAM without shared root logins, and audit firewall rulebases for default-deny and DMZ isolation.',
        'Verify Mantraps against tailgating, UPS + tested Generators for power, Clean-Agent or Pre-Action Dry-Pipe fire suppression, under-floor water sensors, written Rules of Engagement before pen-testing, and write-blocked SHA-256 Chain of Custody.',
      ],
      cautions: [
        'PCI-DSS strictly prohibits storing sensitive authentication data (CVV/CVC or full magnetic stripe) after transaction authorization—even if encrypted.',
        'Never unplug or reboot a live compromised server during a forensic investigation before capturing volatile RAM and active network connections.',
      ],
    },
  ];

  const glossary = [
    { term: 'ISACA ITAF (Standards vs. Guidelines)', definition: 'IT Audit Framework distinguishing mandatory Standards (disclose non-compliance) from advisory Guidelines (justify departures) and practical Tools/Techniques.', unitId: CISA_UNITS[0].id },
    { term: 'Audit Charter & Organizational Independence', definition: 'Formal document approved by the Board or Audit Committee granting internal IT audit unrestricted access and functional reporting independent of IT management.', unitId: CISA_UNITS[0].id },
    { term: 'Audit Risk Model (AR = IR x CR x DR)', definition: 'Relationship linking Inherent Risk, Control Risk, and auditor-controlled Detection Risk; higher IR or CR forces lower DR and expanded substantive testing.', unitId: CISA_UNITS[0].id },
    { term: 'Compliance vs. Substantive Testing', definition: 'Compliance tests verify whether controls operate consistently over time (attribute sampling); substantive tests validate dollar accuracy and completeness of balances.', unitId: CISA_UNITS[0].id },
    { term: 'Stop-or-Go vs. Discovery Sampling', definition: 'Stop-or-Go stops early when very few compliance errors are expected; Discovery targets high-impact fraud or irregularities where finding even one error escalates.', unitId: CISA_UNITS[0].id },
    { term: 'Monetary Unit Sampling (MUS)', definition: 'Probability-proportional-to-size substantive sampling giving every dollar equal selection odds, optimizing detection of overstated balances via Tainting % x Interval.', unitId: CISA_UNITS[0].id },
    { term: 'Generalized Audit Software (GAS) & ITF/SCARF', definition: 'CAATs allowing auditors to analyze 100% of data files independently; ITF injects dummy test records in production while SCARF embeds continuous exception monitors.', unitId: CISA_UNITS[0].id },
    { term: 'Control Self-Assessment (CSA)', definition: 'Facilitated workshops engaging business process owners to spot control gaps early, strengthening risk ownership while complementing—never replacing—independent audits.', unitId: CISA_UNITS[0].id },
    { term: 'COBIT Governance (EDM) vs. Management', definition: 'COBIT 2019 separation between Board-level Evaluate/Direct/Monitor (EDM) governance and operational APO, BAI, DSS, and MEA management domains.', unitId: CISA_UNITS[0].id },
    { term: 'Segregation of Duties (SoD) & Compensating Controls', definition: 'Splitting incompatible functions (custody, authorization, recording, verification; Dev vs. Prod Ops) or mitigating small-team conflicts via independent log reviews.', unitId: CISA_UNITS[0].id },
    { term: 'Earned Value Management (CPI, SPI, EAC)', definition: 'Objective project audit metrics measuring cost efficiency (EV/AC), schedule efficiency (EV/PV), and forecasted completion cost (BAC/CPI); values under 1.0 flag trouble.', unitId: CISA_UNITS[1].id },
    { term: 'Benefit Realization & Post-Implementation Review (PIR)', definition: 'Evaluating a deployed system 3–6 months post-stabilization to confirm projected business-case value materialized and application controls operate as designed.', unitId: CISA_UNITS[1].id },
    { term: 'Software Source-Code Escrow', definition: 'Contractual deposit of updated, compilation-verified source code and build documentation with a neutral agent protecting buyers if a proprietary vendor fails.', unitId: CISA_UNITS[1].id },
    { term: 'Input Edit Checks & Check Digits', definition: 'Automated application controls (Range, Limit, Existence, Completeness, and Mod-10/Mod-11 Check Digits catching transposed digits) blocking erroneous input at entry.', unitId: CISA_UNITS[1].id },
    { term: 'Batch Control Totals (Financial, Record, Hash)', definition: 'Reconciliation sums checking completeness across batch runs; Hash Totals sum non-monetary numeric IDs (like account numbers) to catch dropped or altered rows.', unitId: CISA_UNITS[1].id },
    { term: 'Regression vs. Sociability Testing', definition: 'Regression verifies patches did not break existing app functions; Sociability verifies a new or updated app coexists peacefully with other apps on shared infrastructure.', unitId: CISA_UNITS[1].id },
    { term: 'User Acceptance Testing (UAT)', definition: 'Final pre-launch validation performed and signed off strictly by business end users (never developers) using sanitized test data to confirm operational readiness.', unitId: CISA_UNITS[1].id },
    { term: 'Certification vs. Accreditation', definition: 'Certification is the technical evaluation of a system’s security controls; Accreditation is senior management’s formal decision accepting residual risk to run live.', unitId: CISA_UNITS[1].id },
    { term: 'ITIL Incident vs. Problem & Emergency Change', definition: 'Incident restores service quickly; Problem removes underlying root causes; Emergency Change bypasses pre-CAB scheduling but requires mandatory retroactive approval.', unitId: CISA_UNITS[2].id },
    { term: 'Database Normalization (3NF) & ACID', definition: '3NF removes transitive dependencies and update anomalies in OLTP databases; ACID enforces Atomicity, Consistency, Isolation (concurrency locks), and Durability.', unitId: CISA_UNITS[2].id },
    { term: 'Availability (MTBF / (MTBF + MTTR))', definition: 'Reliability metric expressing operational uptime from Mean Time Between Failures and Mean Time To Repair; reducing MTTR accelerates availability gains.', unitId: CISA_UNITS[2].id },
    { term: 'Incremental vs. Differential Backup & 3-2-1-1', definition: 'Incremental clears the archive bit (fast backup, slow 1+k restore); Differential keeps the archive bit set (always 2-set restore); 3-2-1-1 adds offsite and immutable copies.', unitId: CISA_UNITS[2].id },
    { term: 'Business Impact Analysis (BIA) & RTO+WRT<=MTD', definition: 'Criticality assessment quantifying downtime costs and setting MTD, RTO, WRT, and RPO targets so technical plus business recovery never exceeds tolerable outage.', unitId: CISA_UNITS[2].id },
    { term: 'Hot, Warm, Cold Sites & Parallel BCDR Testing', definition: 'Recovery facilities spanning live Hot sites to empty Cold shells (avoiding unreliable Reciprocal pacts); Parallel testing proves alternate-site execution without halting prod.', unitId: CISA_UNITS[2].id },
    { term: 'Data Owner vs. Data Custodian & Legal Hold', definition: 'Business executives act as Data Owners setting classification and access; IT acts as Custodian implementing controls; Legal Hold immediately suspends scheduled purging.', unitId: CISA_UNITS[3].id },
    { term: 'Privileged Access Management (PAM) & Access Recertification', definition: 'Vaulting, Just-in-Time elevation, and session recording for admin roles (banning shared root), paired with periodic manager reviews removing privilege creep.', unitId: CISA_UNITS[3].id },
    { term: 'Biometrics — FAR (Type II), FRR (Type I) & CER', definition: 'FAR admits impostors (critical security risk); FRR rejects valid users (usability friction); Crossover Error Rate (where FAR=FRR) measures accuracy (lower is better).', unitId: CISA_UNITS[3].id },
    { term: 'Digital Signature & PKI Revocation (CRL/OCSP)', definition: 'Encrypting a message hash with the sender’s private key guarantees integrity, authentication, and non-repudiation; CRL and OCSP check revoked certificates.', unitId: CISA_UNITS[3].id },
    { term: 'Mantrap, UPS/Generator, HVAC & Clean-Agent/Pre-Action', definition: 'Physical defenses blocking tailgating (Mantrap), bridging power (UPS + Generator), preventing ESD/corrosion (40-55% RH), and suppressing IT fires safely.', unitId: CISA_UNITS[3].id },
    { term: 'Order of Volatility, Write-Blocker & Chain of Custody', definition: 'Forensic protocols requiring RAM capture before power-off, write-blocked bit-stream imaging, SHA-256 hashing, and unbroken custody logs for legal admissibility.', unitId: CISA_UNITS[3].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'cisa-pb-01',
      unitId: CISA_UNITS[0].id,
      title: 'Fixing Audit Risk Inversion, Sampling Selection & ITAF Standards vs. Guidelines',
      misconception: 'Raising Detection Risk when Control Risk climbs, using MUS to hunt for understated liabilities, or treating advisory ITAF Guidelines identically to mandatory Standards.',
      remediationSteps: [
        'Lock in `DR = AR / (IR * CR)`: whenever Inherent Risk or Control Risk rises, allowable Detection Risk MUST drop—requiring larger substantive samples and senior audit specialists.',
        'Pick the exact sampling technique: binary control pass/fail -> Attribute; near-zero errors expected -> Stop-or-Go; find >=1 fraud -> Discovery; dollar overstatements -> MUS; understatements/zeros -> Variable.',
        'Verify charter authority from the Audit Committee (not CIO), rank external third-party confirmations above oral interviews, and never close findings without mandatory remediation Follow-Up.',
      ],
      practiceItemIds: [...byTopic('1.1').slice(0, 2), ...byTopic('1.2').slice(0, 2), ...byTopic('1.3').slice(0, 2)],
    },
    {
      id: 'cisa-pb-02',
      unitId: CISA_UNITS[0].id,
      title: 'Separating CSA from Independent Audits, COBIT EDM vs. Management & Small-Team SoD',
      misconception: 'Assuming Control Self-Assessment replaces independent audits, blurring Board governance (EDM) with IT operations, or claiming small IT teams have no remedy for SoD conflicts.',
      remediationSteps: [
        'Use Generalized Audit Software (GAS) for 100% population analytics independently of IT staff, purge dummy ITF test entries from live ledgers, and treat CSA as a complement rather than a substitute for audit.',
        'Keep COBIT governance (Board EDM: Evaluate, Direct, Monitor) distinct from management (APO/BAI/DSS/MEA), and rely on the IT Steering Committee for strategic portfolio alignment.',
        'When headcount limits prevent strict Segregation of Duties (`n(n-1)/2` role pairs), require strong Compensating Controls: independent review of immutable privileged logs, dual control, and reconciliation.',
      ],
      practiceItemIds: [...byTopic('1.4').slice(0, 3), ...byTopic('1.5').slice(0, 3)],
    },
    {
      id: 'cisa-pb-03',
      unitId: CISA_UNITS[1].id,
      title: 'Mastering EVM Numerators, Prototyping Risks, Input Edit Checks & Batch Hash Totals',
      misconception: 'Putting Actual Cost in the CPI numerator, deploying demo prototypes straight to production, or confusing Hash Totals with cryptographic hashes or Range vs. Limit checks.',
      remediationSteps: [
        'Keep Earned Value (EV) on top: `CPI = EV / AC`, `SPI = EV / PV`, `EAC = BAC / CPI`; any ratio below `1.0` signals cost overrun or schedule slippage requiring Steering Committee action.',
        'Watch SDLC traps: insist on pre-weighted RFP scoring and updated, compilation-tested Source-Code Escrow; block unhardened prototypes from skipping security testing into production.',
        'Distinguish input/batch controls cleanly: Range (min–max), Limit (one bound), Check Digit (transposed account digits), Financial Total (dollars), Record Count (rows), Hash Total (sum of non-financial IDs).',
      ],
      practiceItemIds: [...byTopic('2.1').slice(0, 2), ...byTopic('2.2').slice(0, 2), ...byTopic('2.3').slice(0, 2)],
    },
    {
      id: 'cisa-pb-04',
      unitId: CISA_UNITS[1].id,
      title: 'Distinguishing Regression vs. Sociability Testing, UAT Ownership & Certification vs. Accreditation',
      misconception: 'Allowing developers to sign UAT, cloning live PII into QA sandboxes, confusing Regression with Sociability testing, or running PIR on launch day.',
      remediationSteps: [
        'Verify strict testing roles: business end users MUST execute and sign UAT using masked/synthetic test data; use Regression Testing after code patches and Sociability Testing for shared-platform coexistence.',
        'Balance go-live changeover risk: Parallel is safest (costliest), Direct Cutover is riskiest (cheapest), Pilot isolates one site, and Phased rolls out module-by-module alongside 100% data conversion reconciliation.',
        'Separate Technical Certification (security verification) from Executive Accreditation (formal risk acceptance to go live), and conduct the Post-Implementation Review (PIR) 3–6 months after stabilization.',
      ],
      practiceItemIds: [...byTopic('2.4').slice(0, 3), ...byTopic('2.5').slice(0, 3)],
    },
    {
      id: 'cisa-pb-05',
      unitId: CISA_UNITS[2].id,
      title: 'Untangling Emergency Changes, Incremental vs. Differential Restores & RTO+WRT<=MTD Math',
      misconception: 'Exempting emergency changes from retroactive approval, claiming Incremental restores faster than Differential, or ignoring WRT when validating MTD.',
      remediationSteps: [
        'Separate ITIL Incident (fast restoration) from Problem (root cause), and audit 100% of Emergency Changes for prompt retroactive eCAB approval, testing evidence, and log reconciliation.',
        'Remember backup set math after a Sunday Full: Thursday Incremental needs `5` sets (Sun+Mon+Tue+Wed+Thu, archive bit cleared), whereas Thursday Differential needs only `2` sets (Sun+Thu, archive bit preserved)—and always test restores.',
        'Enforce `RTO + WRT <= MTD`, compute `Availability = MTBF / (MTBF + MTTR)`, avoid Reciprocal Agreements for mission-critical systems, and favor Parallel Testing over risky Full-Interruption tests.',
      ],
      practiceItemIds: [...byTopic('3.1').slice(0, 1), ...byTopic('3.2').slice(0, 1), ...byTopic('3.3').slice(0, 1), ...byTopic('3.4').slice(0, 2), ...byTopic('3.5').slice(0, 1)],
    },
    {
      id: 'cisa-pb-06',
      unitId: CISA_UNITS[3].id,
      title: 'Eliminating Data Owner Reversals, Biometric FAR/FRR Swaps, Crypto Key Errors & Forensic Destruction',
      misconception: 'Naming the DBA as Data Owner, swapping Type I FRR with Type II FAR, signing hashes with the recipient’s public key, or unplugging compromised servers before dumping RAM.',
      remediationSteps: [
        'Keep governance crisp: Business Executive = Data Owner (classifies & approves access); IT/DBA = Data Custodian; Legal Hold immediately suspends scheduled disposal; never store post-auth CVV under PCI-DSS.',
        'Lock biometric and crypto facts: Type II FAR = impostor accepted (security risk), lower CER = better sensor; Digital Signature = Hash encrypted with SENDER’s private key (integrity + authN + non-repudiation).',
        'Verify Mantraps against tailgating, Clean-Agent/Pre-Action fire suppression, under-floor water sensors, written Rules of Engagement before pen-testing, Containment before Eradication, and RAM capture + write-blocked Chain of Custody.',
      ],
      practiceItemIds: [...byTopic('4.1').slice(0, 1), ...byTopic('4.2').slice(0, 2), ...byTopic('4.3').slice(0, 1), ...byTopic('4.4').slice(0, 1), ...byTopic('4.5').slice(0, 1)],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'cisa-ws-01-risk-based-audit-sampling-governance',
      title: 'Workshop 1: Risk-Based Audit Planning, Audit Risk Math, MUS Tainting Projection & Small-Team SoD Governance',
      chapterId: 'cisa-ch-01',
      unitId: CISA_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'You are leading an internal IT audit of a mid-sized insurer’s automated claims disbursement platform: (1) the CIO asks you to drop a new cloud claims API from scope and requests that an auditor who helped design the API’s role matrix perform the audit—cite the exact ISACA ITAF charter, independence, and objectivity responses; (2) target Audit Risk is `5%` (`0.05`), Inherent Risk is `80%` (`0.80`), and Control Risk is `50%` (`0.50`)—compute the maximum allowable Detection Risk and explain how substantive testing must shift if Control Risk jumps to `80%`; (3) using Monetary Unit Sampling on a `$3,000,000` claims ledger with `RF = 3.0` and `TM = $60,000`, compute the required sample size `n`, sampling interval, and projected misstatement for a sampled `$5,000` claim audited at `$3,500`; and (4) recommend CAATs/GAS tests and compensating controls where a 4-person IT team cannot separate DBA and system operator roles.',
      stimulus: 'ITAF Charter/Audit Committee + Self-Review Recusal | AR=0.05, IR=0.80, CR=0.50 -> DR=0.125 | MUS BV=$3M, RF=3.0, TM=$60k -> n=150, Interval=$20k, Tainting=30%, Proj=$6k | GAS + Compensating Controls.',
      taskParts: [
        'Resolve the CIO scope restriction and auditor self-review conflict using ITAF Standards, Audit Charter authority, and functional reporting to the Audit Committee.',
        'Compute exact allowable Detection Risk (`DR = AR / (IR * CR)`) and explain the operational audit response if Control Risk deteriorates from `0.50` to `0.80`.',
        'Calculate MUS sample size (`n`), sampling interval, tainting %, and projected misstatement, then specify GAS 100% population tests and small-team SoD compensating controls.',
      ],
      planningFrame: [
        { step: '1. Charter & Objectivity', guidance: 'Deny the CIO’s scope removal by citing the **Audit Committee-approved Audit Charter** granting unrestricted access across enterprise IT systems. Recuse the auditor who designed the API role matrix to eliminate **self-review objectivity impairment**, assigning an independent peer instead, and confirm mandatory **ISACA ITAF Standards** govern the engagement.' },
        { step: '2. Audit Risk Model Math', guidance: 'Compute `DR = AR / (IR × CR) = 0.05 / (0.80 × 0.50) = 0.05 / 0.40 = 0.125` (`12.5%`). If Control Risk increases to `0.80`, allowable Detection Risk drops to `0.05 / (0.80 × 0.80) = 0.0781` (`7.81%`), forcing the team to **expand substantive sample sizes**, shift testing closer to period-end, and assign senior IT audit specialists.' },
        { step: '3. MUS, GAS & SoD Mitigation', guidance: 'Compute MUS sample size `n = ($3,000,000 × 3.0) / $60,000 = 150` items and Sampling Interval `= $3,000,000 / 150 = $20,000`. For the `$5,000` claim audited at `$3,500`, `Tainting % = ($5,000 − $3,500) / $5,000 = 30%`, yielding `Projected Misstatement = 30% × $20,000 = $6,000`. Run **Generalized Audit Software (GAS)** to match 100% of claimant bank accounts against employee HR payroll files, and mitigate the 4-person SoD conflict via **compensating controls** (immutable privileged logs reviewed independently each week, dual sign-off on schema changes, and mandatory follow-up).' },
      ],
      sampleOutline: [
        'ITAF Governance & Independence Defense: Enforce the Audit Committee-approved Audit Charter to preserve unrestricted access to the cloud claims API without CIO veto, and recuse the former API designer to protect professional objectivity against self-review bias.',
        'Audit Risk Calibration: Calculate initial maximum Detection Risk as `0.05 / (0.80 x 0.50) = 12.5%`; when Control Risk rises to `80%`, allowable DR falls to `7.81%`, requiring substantially expanded substantive testing and direct third-party confirmations.',
        'MUS Projection, GAS Analytics & Compensating Controls: Derive MUS `n = 150`, `Interval = $20,000`, `30%` tainting (`$1,500 / $5,000`), and `$6,000` projected misstatement. Deploy GAS for 100% duplicate-claim and employee-claimant matching, and apply independent weekly privileged-log review and transaction reconciliations as SoD compensating controls.',
      ],
      commonPitfalls: [
        'Raising Detection Risk when Control Risk increases, or forgetting to multiply Tainting % by the Sampling Interval ($20,000) rather than reporting only the $1,500 actual sample error.',
        'Seeking Audit Charter scope resolution from the CIO instead of the Audit Committee, or claiming a small IT team has no audit-acceptable SoD compensating controls.',
      ],
      successCriteria: [
        'Audit Committee charter authority and self-review recusal are clearly justified under ITAF.',
        'Detection Risk (`12.5%` dropping to `7.81%`) and substantive expansion logic are exact.',
        'MUS (`n = 150`, `Interval = $20,000`, `30%` tainting, `$6,000` projected error), GAS analytics, and SoD compensating controls are complete.',
      ],
    },
    {
      id: 'cisa-ws-02-sdlc-evm-application-controls-pir',
      title: 'Workshop 2: IT Project EVM Audit, Vendor Escrow, Application Controls, QA Testing & Post-Implementation Review',
      chapterId: 'cisa-ch-02',
      unitId: CISA_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'An enterprise is replacing its legacy accounts-payable platform using a boutique proprietary vendor: (1) halfway through the `$1,000,000` (`BAC`) project, `EV = $400,000`, `AC = $500,000`, and `PV = $450,000`—calculate CPI, SPI, CV, SV, and EAC and recommend governance actions; (2) evaluate the vendor procurement risk (single small vendor) and specify RFP scoring and Source-Code Escrow audit requirements; (3) design automated Input, Processing, and Output application controls (including a Hash Total, Check Digit, and Run-to-Run reconciliation) to stop duplicate or transposed vendor payments; and (4) resolve a dispute where IT developers want to use live unmasked vendor tax IDs in QA, sign UAT themselves, launch via Direct Cutover, and run the PIR on Day 1.',
      stimulus: 'BAC=$1M, EV=$400k, AC=$500k, PV=$450k -> CPI=0.80, SPI=0.89, EAC=$1.25M | Weighted RFP + Verified Escrow | Check Digit + Hash Total + Run-to-Run | Masked Test Data + Business UAT + Parallel + 3-6m PIR.',
      taskParts: [
        'Compute exact EVM indicators (`CPI`, `SPI`, `CV`, `SV`, `EAC`) and outline executive Steering Committee intervention steps.',
        'Specify pre-weighted RFP evaluation governance and verified, regularly updated Source-Code Escrow protections for the boutique vendor.',
        'Design end-to-end application edit/batch/run-to-run controls, enforce UAT/test-data separation, select a lower-risk cutover strategy, distinguish Certification vs. Accreditation, and schedule the PIR properly.',
      ],
      planningFrame: [
        { step: '1. EVM & Steering Governance', guidance: 'Compute `CPI = $400k / $500k = 0.80` (`CV = -$100k`, over budget), `SPI = $400k / $450k = 0.89` (`SV = -$50k`, behind schedule), and `EAC = $1,000,000 / 0.80 = $1,250,000` (projected `$250k` overrun). Escalate immediately to the **IT Steering Committee** to freeze unapproved scope creep, audit Critical Path bottlenecks, and re-baseline the business case.' },
        { step: '2. RFP & Verified Code Escrow', guidance: 'Verify RFP scoring weights were finalized **before** vendor bids arrived to prevent bias. Because the vendor is small and proprietary, mandate a third-party **Software Source-Code Escrow Agreement** with trigger clauses (bankruptcy/abandonment) AND audit proof that every major release is deposited and compilation-tested.' },
        { step: '3. App Controls, QA & Go-Live', guidance: 'Embed **Check Digits** (catch transposed vendor IDs), **Table Existence Lookups**, **Range/Limit Checks**, and **Batch Control Totals** (Financial Total, Record Count, and **Hash Total** summing vendor account IDs), plus **Run-to-Run Totals** and exception clearance. Block unmasked production tax IDs in QA (use static masking/synthetic data), mandate **business end-user UAT sign-off** plus **Regression & Sociability testing**, replace risky **Direct Cutover** with **Parallel Operation** plus 100% data migration reconciliation, require Technical **Certification** then Executive **Accreditation**, and schedule the **Post-Implementation Review (PIR)** 3–6 months post-stabilization to audit real Benefit Realization.' },
      ],
      sampleOutline: [
        'EVM Health & Project Governance: Document CPI = 0.80, SPI = 0.89, CV = -$100,000, SV = -$50,000, and EAC = $1,250,000—triggering Steering Committee review of scope creep, Critical Path tasks, and revised ROI.',
        'Vendor Selection & Escrow Assurance: Confirm pre-weighted objective RFP evaluation and a third-party Source-Code Escrow deposit whose buildability and version currency are periodically verified.',
        'Application Controls, Testing & Cutover Governance: Require Check Digits, Existence/Limit edits, Financial/Record/Hash batch totals, and Run-to-Run reconciliation; mandate sanitized test data, business-owned UAT sign-off, Regression and Sociability testing, Parallel cutover with 100% migration balancing, Certification -> Accreditation, and a 3–6 month PIR evaluating Benefit Realization.',
      ],
      commonPitfalls: [
        'Computing CPI as AC/EV (1.25) instead of EV/AC (0.80) and falsely concluding the project is under budget.',
        'Permitting developers to sign UAT or run PIR on Day 1 before real production cycles exist to validate benefit realization.',
      ],
      successCriteria: [
        'CPI (`0.80`), SPI (`0.89`), CV (`-$100k`), SV (`-$50k`), and EAC (`$1.25M`) calculations are exact.',
        'Pre-weighted RFP and updated, compilation-tested Source-Code Escrow controls are specified.',
        'Check Digit, Hash Total, Run-to-Run controls, masked test data, business UAT, Parallel cutover, Certification vs. Accreditation, and 3–6 month PIR are complete.',
      ],
    },
    {
      id: 'cisa-ws-03-itil-operations-backups-bcdr-audit',
      title: 'Workshop 3: ITIL Emergency Changes, DB Integrity, Availability Math, Backup Restore Sets & BCDR Validation',
      chapterId: 'cisa-ch-03',
      unitId: CISA_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'During an IS Operations and Business Resilience audit of a payment processor, you uncover four operational issues: (1) five overnight Emergency Changes were deployed last quarter with zero post-change documentation, while recurring gateway crashes are closed repeatedly as isolated Incidents without root-cause review; (2) the core OLTP gateway records `MTBF = 495 hours` and `MTTR = 5 hours`, and sysadmins store privileged audit logs locally where they hold root delete permissions; (3) the firm runs a Sunday Full backup followed by nightly Incremental backups (never restore-tested in 16 months) and wants to compare Thursday-evening restore set counts against a Differential schedule; and (4) the BIA sets `MTD = 8 hours` and `RPO = 15 minutes` (at `60 transactions/minute`), while the current Warm Site plan estimates `RTO = 7 hours` and `WRT = 2 hours`, backed only by a Reciprocal Agreement and untested Full-Interruption failover.',
      stimulus: 'Retroactive eCAB + Problem Mgmt | Avail=99.0% + Off-Host SIEM | Thu Restore: Inc=5 sets vs Diff=2 sets + Restore Tests | RTO 7h+WRT 2h=9h > MTD 8h (Fail) + RPO=900 tx + Parallel Test.',
      taskParts: [
        'Specify the exact ITIL audit findings and remediation controls for undocumented Emergency Changes and recurring Incident closures without Problem Management.',
        'Calculate exact system availability (`MTBF / (MTBF + MTTR)`), explain how cutting MTTR improves uptime, and remediate the local audit-log tampering exposure.',
        'Compare Thursday Incremental vs. Differential restore set counts (`5` vs. `2`), mandate 3-2-1-1 vaulting and restore tests, evaluate `RTO + WRT <= MTD` and RPO transaction loss (`900`), replace the Reciprocal Agreement, and specify the safest BCDR test tier.',
      ],
      planningFrame: [
        { step: '1. ITIL Change & Problem Audit', guidance: 'Cite a high-risk finding for the five **Emergency Changes** lacking retroactive documentation and formal **eCAB post-implementation approval**—reconcile 100% of production migration logs against approved tickets. Direct operations to open a formal **Problem Management** record to uncover and permanently fix the gateway’s root cause instead of closing repeat restarts solely under **Incident Management**.' },
        { step: '2. Availability & Immutable Logs', guidance: 'Calculate `Availability = 495 / (495 + 5) = 495 / 500 = 99.0%` (halving MTTR to `2.5h` raises availability to `99.5%`). Immediately remediate log tampering risk by forwarding NTP-synchronized OS/DB logs in real time to an **off-host, write-once SIEM** administered outside server-admin privileges (preserving SoD).' },
        { step: '3. Backup Math & BCDR Audit', guidance: 'After a Sunday Full backup, a Thursday crash requires **`5` backup sets** under Incremental (Sun Full + Mon + Tue + Wed + Thu—slow & fragile chain) versus only **`2` backup sets** under Differential (Sun Full + Thu Diff). Enforce **3-2-1-1** (offsite encrypted + immutable WORM copy) and **mandatory periodic restore testing**. In BCDR, `RTO (7h) + WRT (2h) = 9h > MTD (8h)` **BREACHES** tolerable downtime (must cut RTO to `<= 6h` or upgrade to Hot/Cloud DRaaS), and `RPO = 15m × 60 tx/m = 900` max transactions lost. Replace the unenforceable **Reciprocal Agreement**, and prove failover safely via a **Parallel Test** before ever attempting Full-Interruption.' },
      ],
      sampleOutline: [
        'ITIL Change & Problem Remediation: Require retroactive eCAB approval, peer review, and 100% production log reconciliation for all Emergency Changes, and escalate recurring gateway outages to Problem Management for permanent root-cause elimination.',
        'Availability & Log Integrity Controls: Compute `99.0%` baseline availability (`495 / 500`), focus engineering on lowering MTTR, and stream NTP-synced logs to an isolated off-host immutable SIEM outside server administrator control.',
        'Backup Restore Sets & BCDR Compliance: Contrast Thursday restore sets (5 Incremental vs. 2 Differential), enforce 3-2-1-1 immutable vaulting with documented restore tests, flag the `7h + 2h = 9h > 8h` MTD breach and `900`-transaction RPO ceiling, retire the unreliable Reciprocal Agreement in favor of a dedicated Hot/Cloud DR site, and execute Parallel Testing for safe operational proof.',
      ],
      commonPitfalls: [
        'Calculating Thursday Incremental restore as 4 sets (forgetting Sunday’s Full backup) or claiming Differential needs 5 sets.',
        'Approving the DR plan because RTO (7h) alone is less than MTD (8h), forgetting that RTO + WRT (9h) breaches MTD.',
      ],
      successCriteria: [
        'Emergency Change retroactive approval and Incident vs. Problem Management distinctions are precise.',
        'Availability (`99.0%`) and off-host immutable SIEM log separation are verified.',
        'Thursday backup counts (`5` Incremental vs. `2` Differential), mandatory restore testing, `9h > 8h` MTD breach, `900` RPO tx ceiling, Reciprocal rejection, and Parallel Testing are exact.',
      ],
    },
    {
      id: 'cisa-ws-04-asset-protection-iam-crypto-physical-forensics',
      title: 'Workshop 4: Data Ownership & PCI/Privacy, Biometric FAR/FRR/CER, PKI Signatures, Physical Controls & Forensics',
      chapterId: 'cisa-ch-04',
      unitId: CISA_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'You are auditing Information Asset Protection for a retail financial institution: (1) a DBA has been approving analyst access to customer payment tables while checkout debug logs retain encrypted 3-digit CVV codes—identify both governance/compliance violations and explain Legal Hold precedence; (2) the vault team compares Biometric Scanner A (`4` false accepts in `2,000` impostor trials; `20` false rejects in `1,000` genuine trials; `CER = 0.4%`) vs. Scanner B (`CER = 1.2%`)—compute Scanner A’s FAR and FRR, select the more accurate scanner, and specify IAM offboarding and PAM controls; (3) explain exact Digital Signature key usage for wire instructions and audit findings on a flat network lacking a DMZ or OCSP revocation checking; and (4) audit datacenter tailgating, wet-pipe sprinklers over live racks, 15% relative humidity, unauthorized pen-testing, and an operator proposing to unplug a compromised server immediately.',
      stimulus: 'Business Data Owner + PCI No Post-Auth CVV + Legal Hold | FAR=0.2%, FRR=2.0%, Pick Scanner A (0.4% CER) | Sender Private Key Signature + DMZ + OCSP | Mantrap + Clean-Agent/Pre-Action + 40-55% RH + Written RoE + RAM First & Chain of Custody.',
      taskParts: [
        'Correct the Data Owner vs. Custodian governance violation, cite the strict PCI-DSS post-authorization CVV prohibition, and state Legal Hold precedence over retention schedules.',
        'Calculate Scanner A’s FAR (`0.2%`) and FRR (`2.0%`), justify selecting Scanner A (`0.4% CER`), and specify HR-linked IAM termination audits and JIT PAM without shared root accounts.',
        'Detail Digital Signature key roles, DMZ/OCSP remediation, Mantrap/HVAC/Clean-Agent physical upgrades, written pen-test Rules of Engagement, and Order of Volatility forensic acquisition with Chain of Custody.',
      ],
      planningFrame: [
        { step: '1. Ownership, PCI-DSS & Hold', guidance: 'Reassign access approval to the senior business **Data Owner** (the DBA is strictly a technical **Data Custodian**). Purge checkout CVV logs immediately—**PCI-DSS strictly prohibits storing sensitive authentication data (CVV/CVC) after authorization, even if encrypted**. Ensure **Legal Hold** immediately overrides automated disposal policies during litigation.' },
        { step: '2. Biometrics & IAM/PAM', guidance: 'Compute Scanner A `FAR = 4 / 2,000 = 0.20%` (Type II error—impostor admitted, primary security risk) and `FRR = 20 / 1,000 = 2.00%` (Type I error—valid user rejected). Select **Scanner A** because its **lower CER (`0.4% < 1.2%`)** proves higher overall accuracy. Pair with automated **HR-to-IAM termination reconciliation**, periodic manager **Access Recertification**, true **MFA**, and **PAM** banning shared generic root logins.' },
        { step: '3. PKI, Physical & Forensics', guidance: 'Sign wire hashes with the **sender’s private key** (verified by sender’s public key for Integrity, Authentication, and Non-Repudiation), isolate public web servers inside a **DMZ** behind default-deny firewalls, and enable **OCSP/CRL** revocation checks. Replace tailgating-prone doors with a **Mantrap**, replace **wet-pipe** heads with **Clean-Agent (FM-200/Novec) or Pre-Action Dry-Pipe** plus under-floor water sensors, raise humidity from `15%` (severe **ESD** hazard) into **40–55% RH**, demand **written executive Rules of Engagement** before any penetration test, and STOP the operator from unplugging the server—**Contain** via network isolation, capture **volatile RAM first (Order of Volatility)**, create a **write-blocked bit-stream image**, record **SHA-256 hashes**, and maintain an unbroken **Chain of Custody**.' },
      ],
      sampleOutline: [
        'Data Governance & Privacy Compliance: Separate senior business Data Owners from IT Custodians (DBAs), immediately eliminate post-authorization CVV storage violating PCI-DSS, and enforce Legal Hold overrides over scheduled deletion.',
        'Biometric Accuracy & Logical Access Audits: Compute Scanner A FAR = 0.20% and FRR = 2.00%, select Scanner A for its lower CER (0.4% vs. 1.2%), and enforce HR-synced offboarding audits, quarterly access recertification, multi-class MFA, and vaulted JIT PAM.',
        'Cryptography, Physical Controls & Forensic Readiness: Sign message hashes with the sender private key, isolate public tiers in a DMZ with OCSP checking, install Mantraps, Clean-Agent/Pre-Action fire suppression, under-floor water sensors, and 40–55% RH to stop ESD; mandate signed pen-test Rules of Engagement, contain before eradicating, capture RAM before shutdown, and preserve write-blocked SHA-256 Chain of Custody.',
      ],
      commonPitfalls: [
        'Selecting Scanner B because 1.2% is numerically larger than 0.4% (lower CER is always better), or claiming encrypted post-auth CVV storage complies with PCI-DSS.',
        'Permitting responders to unplug a compromised server immediately before acquiring volatile memory and active network connections.',
      ],
      successCriteria: [
        'Data Owner vs. Custodian, PCI-DSS CVV ban, and Legal Hold override are exact.',
        'Scanner A FAR (`0.2%`), FRR (`2.0%`), lower CER (`0.4%`), IAM offboarding, and JIT PAM are verified.',
        'Sender private-key signature, DMZ/OCSP, Mantrap, Clean-Agent/Pre-Action, ESD at 15% RH, signed RoE, and RAM-first write-blocked Chain of Custody are complete.',
      ],
    },
  ];

  const flashcards = [
    { id: 'cisa-fc-01', unitId: CISA_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Distinguish ISACA ITAF Standards vs. Guidelines, Audit Charter approval authority, and Independence vs. Objectivity.', back: 'ITAF Standards are mandatory minimum requirements (non-compliance must be disclosed); Guidelines are advisory implementation guidance (departures require documented justification). The Board or Audit Committee approves the Audit Charter to secure organizational independence, while objectivity requires an unbiased mental attitude free of self-review conflicts.' },
    { id: 'cisa-fc-02', unitId: CISA_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the Audit Risk Model formula, identify the auditor-controlled variable, and contrast Compliance vs. Substantive Testing.', back: 'AR = IR x CR x DR, so DR = AR / (IR x CR). Detection Risk (DR) is the only component directly controlled by the auditor; higher Inherent or Control Risk forces lower DR and expanded substantive testing. Compliance tests verify control operation over time, while substantive tests substantiate monetary accuracy and completeness.' },
    { id: 'cisa-fc-03', unitId: CISA_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare Attribute, Stop-or-Go, Discovery, Classical Variable, and Monetary Unit Sampling (MUS).', back: 'Attribute estimates control deviation rates; Stop-or-Go stops early when near-zero errors are expected; Discovery seeks at least one critical fraud or breach; Variable estimates dollar totals (both under/overstatements); MUS weights selection by dollar balance (n = BV*RF/TM; Projected = Tainting% * Interval), excelling at overstatements.' },
    { id: 'cisa-fc-04', unitId: CISA_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Rank Audit Evidence reliability and explain GAS, ITF, SCARF, Control Self-Assessment (CSA), and Audit Follow-Up.', back: 'Independent external confirmations and direct auditor reperformance rank highest, followed by strong system logs, internal documents, and oral interviews (weakest). GAS independently tests 100% of data; ITF injects dummy live records (purge carefully); SCARF logs continuous exceptions; CSA complements—never replaces—audits; Follow-Up verifies real remediation.' },
    { id: 'cisa-fc-05', unitId: CISA_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast COBIT Governance (EDM) vs. Management, IT Steering Committee, IT BSC, and Segregation of Duties compensating controls.', back: 'COBIT separates Board Governance (EDM: Evaluate, Direct, Monitor) from Management (APO, BAI, DSS, MEA). The IT Steering Committee aligns IT portfolios with enterprise strategy, while the IT Balanced Scorecard tracks four value perspectives. Unavoidable small-team SoD conflicts require compensating controls like independent review of immutable audit logs.' },
    { id: 'cisa-fc-06', unitId: CISA_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recite EVM formulas (CPI, SPI, EAC), Critical Path meaning, and Feasibility Study vs. Benefit Realization.', back: 'CPI = EV / AC (<1 over budget); SPI = EV / PV (<1 behind schedule); EAC = BAC / CPI. The Critical Path contains zero-float bottleneck tasks whose delay pushes launch. Feasibility validates upfront viability before funding, whereas Benefit Realization verifies post-launch business value actually materialized.' },
    { id: 'cisa-fc-07', unitId: CISA_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare Waterfall, Agile/Scrum, DevSecOps, Prototyping audit risks, weighted RFPs, and Source-Code Escrow.', back: 'Waterfall uses sequential gates; Agile iterates in sprints (audit backlog security and approvals); DevSecOps automates CI/CD security gates; Prototyping risks promoting unhardened demos into live production. Vendor selection requires pre-weighted RFP scoring before bids and regularly updated, compilation-verified Source-Code Escrow against vendor insolvency.' },
    { id: 'cisa-fc-08', unitId: CISA_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Differentiate Input Edit Checks (Range, Limit, Check Digit, Existence), Batch Totals (Financial, Record, Hash), and Run-to-Run Totals.', back: 'Range tests min-to-max; Limit tests a single bound; Check Digits catch single-digit and transposition errors; Existence checks master tables. Batch totals compare Financial (dollar sum), Record Count (rows), and Hash Total (sum of non-financial IDs like account numbers). Run-to-Run totals reconcile batch outputs across sequential processing steps.' },
    { id: 'cisa-fc-09', unitId: CISA_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast Unit, Integration, System, Regression, Sociability, Parallel, and User Acceptance Testing (UAT) plus test data rules.', back: 'Unit tests modules; Integration tests interfaces; System tests end-to-end specs; Regression verifies patches broke no old features; Sociability verifies peaceful coexistence with neighboring apps; Parallel compares legacy vs. new outputs; business end users (never developers) sign UAT. Never copy live unmasked PII into test environments.' },
    { id: 'cisa-fc-10', unitId: CISA_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare Direct, Parallel, Pilot, and Phased cutover, Certification vs. Accreditation, and Post-Implementation Review (PIR) timing.', back: 'Parallel is safest yet costliest; Direct Cutover is cheapest yet riskiest; Pilot tests one branch; Phased deploys module-by-module alongside 100% data migration reconciliation. Certification is technical control verification, while Accreditation is management formal risk acceptance to operate. PIR occurs 3-6 months post-stabilization to verify benefits and controls.' },
    { id: 'cisa-fc-11', unitId: CISA_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Distinguish ITIL Incident vs. Problem Management, Emergency Change controls, CMDB purpose, and independent SLA auditing.', back: 'Incident Management restores service rapidly via workarounds; Problem Management eliminates underlying root causes. Emergency Changes bypass pre-CAB scheduling during crises yet ALWAYS require prompt retroactive documentation, testing, and eCAB approval. CMDB maps configuration items and dependencies; audit SLAs against independent metrics rather than vendor self-reports.' },
    { id: 'cisa-fc-12', unitId: CISA_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize Database Normalization (3NF) vs. Denormalization, ACID transaction properties, Concurrency Locks, and VM Sprawl.', back: '3NF eliminates transitive dependencies and update/delete anomalies in OLTP ledgers, whereas controlled denormalization speeds analytical reads. ACID enforces Atomicity (all-or-nothing rollback), Consistency, Isolation (record locks stopping dirty reads/deadlocks), and Durability (commit logs). Uncontrolled VM Sprawl creates unpatched zombie machines missing from CMDB.' },
    { id: 'cisa-fc-13', unitId: CISA_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the Availability formula (MTBF/MTTR), Automated Job Scheduling audit controls, Immutable SIEM logging, and staged patching.', back: 'Availability = MTBF / (MTBF + MTTR); reducing repair time raises uptime rapidly. Automated job schedulers enforce batch order and must block unauthorized operator edits or secret reruns. Forward NTP-synced logs to an off-host immutable SIEM outside server admin control, and always test OS/DB patches in staging before production.' },
    { id: 'cisa-fc-14', unitId: CISA_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare Full, Incremental, and Differential backups (archive bit & restore counts), 3-2-1-1 vaulting, and Restore Verification.', back: 'Full clears archive bit (1-set restore); Incremental clears archive bit (fastest backup, slowest 1+k restore chain); Differential leaves archive bit set (slower backup, always 2-set restore: Full + latest Diff). Enforce 3-2-1-1 (3 copies, 2 media, 1 encrypted offsite, 1 immutable WORM) and mandatory periodic restore testing.' },
    { id: 'cisa-fc-15', unitId: CISA_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain BIA, RTO+WRT<=MTD, RPO, Hot/Warm/Cold/Cloud sites, Reciprocal Agreement flaws, and the 5 BCDR test tiers.', back: 'BIA quantifies downtime impact to set MTD, RTO, WRT (RTO + WRT <= MTD), and RPO (max data loss; 0 requires sync mirroring). Hot sites activate fastest, Warm sites need data restore, Cold sites are empty shells, and Reciprocal pacts are unreliable. Tests progress Checklist -> Walkthrough -> Tabletop -> Parallel (safest full proof) -> Full-Interruption.' },
    { id: 'cisa-fc-16', unitId: CISA_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast Data Owner vs. Data Custodian, GDPR/HIPAA/PCI-DSS audit rules, and Record Retention vs. Legal Hold.', back: 'Business executives act as Data Owners (classify data, set policy, approve access); IT/DBAs act as Data Custodians (implement backups, encryption, ACLs). Audit GDPR minimization and 72h reporting, HIPAA BAAs, and PCI-DSS ban on post-auth CVV storage even if encrypted. Legal Hold immediately suspends scheduled data disposal.' },
    { id: 'cisa-fc-17', unitId: CISA_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain IAM termination audits, RBAC/ABAC, MFA, JIT PAM, Access Recertification, and Biometrics FAR/FRR/CER.', back: 'Join HR termination records against active accounts to catch orphaned access; enforce RBAC/ABAC least privilege, multi-category MFA, vaulted JIT PAM (ban shared root), and periodic manager recertification. In biometrics, FRR is Type I (valid rejected), FAR is Type II (impostor admitted—top security risk), and lower CER means higher sensor accuracy.' },
    { id: 'cisa-fc-18', unitId: CISA_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Distinguish Default-Deny Firewalls, DMZ, IDS vs. IPS, WPA3-Enterprise, Symmetric vs. Asymmetric Crypto, Digital Signatures & PKI.', back: 'Firewalls require default-deny cleanup rules; DMZs isolate public web servers from internal DBs; IDS alerts passively while IPS blocks inline; WPA3-Enterprise uses 802.1X. AES encrypts bulk data; RSA/ECC exchanges keys and signs hashes with the sender’s private key (integrity, authN, non-repudiation); verify revocations via CRL/OCSP.' },
    { id: 'cisa-fc-19', unitId: CISA_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize Physical & Environmental audits: Mantraps, UPS vs. Generators, HVAC Humidity, Clean-Agent/Pre-Action Fire & Water Sensors.', back: 'Mantraps interlock dual doors to stop tailgating/piggybacking. UPS supplies immediate battery conditioning bridging cutover to load-tested diesel Generators. Keep HVAC at ~40-55% RH (low humidity triggers ESD; high causes corrosion). Protect live racks with Clean-Agent (FM-200/Novec) or Pre-Action Dry-Pipe fire suppression and under-floor water sensors.' },
    { id: 'cisa-fc-20', unitId: CISA_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare Vulnerability Scanning vs. Penetration Testing, NIST IR Containment order, Order of Volatility, and Chain of Custody.', back: 'Vulnerability scans inventory flaws safely; penetration tests actively exploit vulnerabilities and require signed executive Rules of Engagement first. NIST IR prioritizes Containment before Eradication and Recovery. Digital forensics captures volatile RAM before power-off, uses write-blocked bit-stream imaging plus SHA-256 hashing, and logs an unbroken Chain of Custody.' },
  ];

  const memoryAids = [
    {
      id: 'cisa-aid-01',
      unitId: CISA_UNITS[0].id,
      title: 'D1 Memory Anchor: "Audit Committee Charter · DR = AR/(IR*CR) · MUS Overstates · 3rd-Party Evidence > Oral · COBIT EDM · SoD Compensating"',
      content: 'ITAF Standards = Mandatory; Guidelines = Advisory. High CR -> Low DR -> More Substantive Tests. Attribute (rate), Stop-or-Go (few errors), Discovery (>=1 fraud), MUS (big dollar overstatements). GAS = 100% independent; CSA never replaces audit.',
    },
    {
      id: 'cisa-aid-02',
      unitId: CISA_UNITS[1].id,
      title: 'D2 Memory Anchor: "EV Always On Top (CPI/SPI) · Verified Escrow · Check Digit/Hash Total · Business UAT · Parallel Safest · 3-6m PIR"',
      content: 'CPI=EV/AC (<1 over budget), SPI=EV/PV, EAC=BAC/CPI. Prototyping hazard = unhardened code in prod. Regression (old features) vs Sociability (neighbor apps). Certification (tech) -> Accreditation (mgmt) -> PIR (benefits after stabilization).',
    },
    {
      id: 'cisa-aid-03',
      unitId: CISA_UNITS[2].id,
      title: 'D3 Memory Anchor: "Incident=Restore / Problem=Root · Retroactive eCAB · 3NF/ACID · MTBF/(MTBF+MTTR) · Inc(1+k) vs Diff(2) · RTO+WRT<=MTD"',
      content: 'Off-host immutable SIEM blocks admin log deletion. Incremental clears archive bit (slow restore); Differential keeps archive bit (2-set restore) + test restores! Start BCDR with BIA; drop Reciprocal pacts; use Parallel Test.',
    },
    {
      id: 'cisa-aid-04',
      unitId: CISA_UNITS[3].id,
      title: 'D4 Memory Anchor: "Owner=Business / Custodian=IT · Type II FAR Risk / Lower CER · Sig=Sender Priv Key · Mantrap/ESD/Clean-Agent · RAM First"',
      content: 'PCI bans post-auth CVV even encrypted; Legal Hold overrides deletion. HR-to-IAM termination sync + JIT PAM. Default-deny FW + DMZ + OCSP. Low RH=ESD, High RH=Corrosion. Signed RoE before Pen-Test; Contain -> Eradicate; Write-Blocker + Chain of Custody.',
    },
  ];

  const topicDiagnosticRoutes = CISA_TOPICS.map((t) => {
    const unit = CISA_UNITS.find((u) => u.id === t.unitId);
    return {
      topicId: t.id,
      topicLabel: t.label,
      unitId: t.unitId,
      chapterId: `cisa-ch-0${unit.number}`,
      itemIds: byTopic(t.id),
      recommendedThreshold: 0.75,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const uIdx = Math.floor(idx / 2.5);
    const ch = chapters[Math.min(uIdx, chapters.length - 1)];
    const startSec = (idx % 2) * 2;
    const secSlice = ch.sections.slice(startSec, startSec + 3);
    const topicIds = CISA_TOPICS.filter((t) => t.unitId === ch.unitId).slice(startSec, startSec + 3).map((t) => t.id);
    const targetItems = items.filter((it) => topicIds.includes(it.topicId)).slice(0, 15);
    return {
      id: `cisa-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${ch.title.replace(/^Chapter \d+: /, '')} — Block ${(idx % 2) + 1}`,
      unitId: ch.unitId,
      chapterId: ch.id,
      estimatedMinutes: 30,
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Complete ${secSlice.map((s) => s.heading).join(' & ')} and score >= 75% on 15 targeted ISACA CISA items.`,
    };
  });

  const spacedReviewPlans = CISA_UNITS.map((u, idx) => ({
    id: `cisa-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = CISA_UNITS.map((u, idx) => ({
    id: `cisa-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `cisa-diag-0${idx + 1}-${['audit-process-governance', 'acquisition-development-impl', 'operations-business-resilience', 'protection-information-assets'][idx]}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 'cisa-ladder-foundation',
      title: 'Ladder 1: ITAF Charter, SDLC Controls, ITIL Operations & Asset Protection Foundations (50 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 50).map((it) => it.id),
    },
    {
      id: 'cisa-ladder-applied',
      title: 'Ladder 2: Audit Risk Math, Sampling, EVM, Application Controls, Backups & IAM/PKI Audits (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 'cisa-ladder-mastery',
      title: 'Ladder 3: Complex Multi-Control Judgment, MUS Projections, BCDR Trade-Offs & Digital Forensics (45 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard' || it.difficulty === 'medium').slice(0, 45).map((it) => it.id),
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    const perDomain = [13, 13, 12, 12]; // 50 items per timed ISACA CISA practice form (80 min pace)
    CISA_UNITS.forEach((u, uIdx) => {
      const uItems = items.filter((it) => it.domainId === u.id);
      const take = perDomain[uIdx];
      const start = fIdx * 20;
      formItems.push(...uItems.slice(start, start + take));
    });
    return {
      id: `cisa-form-${fIdx + 1}`,
      title: `ISACA CISA Timed Practice Form ${fIdx + 1} (50 Items · 80 Min)`,
      timeLimitMinutes: 80,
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

module.exports = { buildCisaStudyLayers };
