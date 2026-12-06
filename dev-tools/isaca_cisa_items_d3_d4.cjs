'use strict';

// 150 Original ISACA Certified Information Systems Auditor (CISA) Items — Domains 3 & 4 (75 each = 150)
// D3: Information Systems Operations & Business Resilience (Topics 3.1-3.5 x 15 = 75)
// D4: Protection of Information Assets (Topics 4.1-4.5 x 15 = 75)

const {
  backupRestoreSets,
  bcdrMeetsMtd,
  rpoDataLoss,
  availabilityPct,
  biometricRates,
} = require('./isaca_cisa_blueprint.cjs');

const CISA_ITEMS_D3_D4 = [
  // ==================== DOMAIN 3: TOPIC 3.1 — IT Service Management (ITIL): Incident, Problem, Change, Emergency Change, Release & CMDB/SLAs (15 items) ====================
  {
    unit: 3, topicId: '3.1', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'During an ITIL service management audit, how should an IS auditor distinguish the primary objective of Incident Management from that of Problem Management?',
    answer: 'Incident restores operations fast via workarounds; problem removes underlying root causes',
    distractors: [
      'Incident writes new application code; problem resets locked employee passwords',
      'Incident approves vendor contracts; problem conducts physical badge audits',
      'Incident permanently eliminates defects; problem ignores recurring system outages',
    ],
    rationale: 'Incident Management focuses on minimizing business disruption by restoring normal service operation as quickly as possible (even with temporary workarounds), whereas Problem Management diagnoses and removes root causes to stop recurrence.',
    wrongReasons: [
      'Writing production code and resetting passwords describe software development and help-desk identity operations rather than the incident-versus-problem distinction.',
      'Vendor contracting and physical badge reviews belong to procurement and physical security audits rather than ITIL service restoration.',
      'Reversing the two disciplines misstates ITIL: Problem Management—not Incident Management—targets permanent root-cause elimination during emergency change verification and independent SLA assurance reviews.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Over the past quarter, network engineers executed 14 Emergency Changes to stop live DDoS attacks and resolve database crashes, bypassing standard weekly CAB schedules. What audit procedure is most critical?',
    answer: 'Verify 100% received prompt retroactive documentation, testing, and post-change eCAB approval',
    distractors: [
      'Cite every emergency change automatically as an unauthorized policy violation',
      'Exempt emergency changes from all audit trails because outages require speed',
      'Allow engineers to close emergency tickets verbally with zero peer review',
    ],
    rationale: 'Legitimate emergency changes defer pre-implementation CAB cycles to protect uptime, yet create a prime channel for unauthorized backdoors unless every change undergoes mandatory retroactive documentation, testing validation, and post-facto approval.',
    wrongReasons: [
      'Well-governed emergency change procedures are essential for business resilience and are valid when properly authorized through eCAB protocols.',
      'Exempting emergency changes from audit logging opens a massive loophole for insiders to push unauthorized code into production undetected.',
      'Verbal closure without independent peer review or log verification cannot confirm whether malicious or untested alterations were introduced.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which ITIL change category covers routine, pre-authorized, low-risk tasks—such as provisioning a baseline laptop image—that follow a documented procedure without waiting for individual CAB approval?',
    answer: 'Standard change',
    distractors: [
      'Normal major change',
      'Emergency crisis change',
      'Unlogged shadow change',
    ],
    rationale: 'A Standard Change is a well-understood, low-risk, repeatable operational task pre-approved by Change Management with a documented runbook so it executes smoothly without repeating CAB meetings.',
    wrongReasons: [
      'Normal changes require case-by-case risk evaluation, testing evidence, rollback planning, and formal CAB approval before rollout.',
      'Emergency changes address urgent unplanned outages or active attacks through expedited eCAB authorization and retroactive review.',
      'Unlogged shadow changes bypass change governance entirely and represent an audit control deficiency rather than an ITIL category.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'To test whether unauthorized changes bypassed the enterprise ticketing system during the fiscal year, which substantive ITGC audit procedure provides the highest assurance?',
    answer: 'Reconcile 100% of production server change logs against approved CAB change tickets',
    distractors: [
      'Sample 20 closed CAB tickets and verify each bears a manager signature',
      'Interview the Change Manager regarding compliance with written SOPs',
      'Read the ITIL Change Policy manual stored on the corporate intranet',
    ],
    rationale: 'Testing from the *system population* (production deployment/commit logs) back to approved tickets tests completeness and catches unlogged rogue changes, whereas sampling only from the ticket list misses changes that never opened a ticket.',
    wrongReasons: [
      'Sampling exclusively from existing tickets verifies approvals on documented requests but is completely blind to unauthorized changes made outside the ticketing tool.',
      'Verbal interviews with management rank lowest in evidentiary reliability and cannot uncover covert bypassing of change controls.',
      'Inspecting written SOP documents confirms policy design on paper rather than actual operational adherence across production servers.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'What is the primary operational and audit value of maintaining an accurate Configuration Management Database (CMDB)?',
    answer: 'Inventories authorized IT assets and maps dependency relationships for impact checks',
    distractors: [
      'Stores plaintext user passwords for rapid help-desk account recovery',
      'Calculates quarterly corporate tax depreciation on office furniture',
      'Replaces encrypted offsite disaster recovery tape vaults completely',
    ],
    rationale: 'A CMDB tracks every authorized Configuration Item (hardware, OS, software versions, cloud resources) and their interdependencies so change impact, incident root cause, patching, and rogue asset detection stay accurate.',
    wrongReasons: [
      'Storing plaintext credentials violates fundamental authentication security and has no place inside a configuration inventory database.',
      'Office furniture tax depreciation is handled by fixed-asset financial accounting modules rather than ITIL configuration dependency maps.',
      'Configuration databases record metadata and asset relationships rather than storing backed-up production customer records under ITIL service management, change control, and CMDB governance audits.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'When auditing a managed network provider’s Service Level Agreement (SLA) requiring 99.9% monthly uptime, the vendor submits its own summary PDF showing 99.95% compliance. What should the IS auditor do next?',
    answer: 'Corroborate vendor reports against independent internal monitoring and outage logs',
    distractors: [
      'Accept the vendor summary PDF immediately without further verification',
      'Cancel the managed network contract before reviewing independent telemetry',
      'Rewrite the SLA contract personally to remove financial credit penalties',
    ],
    rationale: 'Vendor self-reports carry inherent commercial bias (e.g., excluding disputed outages or measuring only partial endpoints); independent internal synthetic probes and incident logs corroborate true SLA attainment.',
    wrongReasons: [
      'Relying uncritically on vendor-prepared uptime summaries fails auditor skepticism and can overlook uncredited SLA breaches.',
      'Terminating a critical network contract without verified evidence of breach creates severe operational disruption under ITIL service management, change control, and CMDB governance audits.',
      'Renegotiating commercial SLA penalties is an executive procurement duty rather than an internal audit action.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Which ITIL practice controls packaging, versioning, staging, and migrating approved software builds from QA into live production while enforcing separation from developers?',
    answer: 'Release Management',
    distractors: [
      'Service Desk Call Triage',
      'Financial Cost Accounting',
      'Physical Facility Guarding',
    ],
    rationale: 'Release Management ensures only tested, signed, CAB-approved software packages move cleanly from staging libraries into production via segregated deployment personnel or automated pipelines.',
    wrongReasons: [
      'Service Desk triage handles initial user incident calls and ticket routing rather than controlling software library promotion.',
      'Financial accounting tracks IT budgets and depreciation rather than governing production binary migration controls when separating fast incident restoration from permanent problem remediation.',
      'Physical guarding protects datacenter entrances rather than managing logical software release packages during emergency change verification and independent SLA assurance reviews.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'An auditor discovers that a company’s Help Desk resolves 45 identical database deadlock tickets every week by rebooting the web tier without escalating further. Which ITIL weakness should be reported?',
    answer: 'Failure to escalate recurring outages to Problem Management for root-cause repair',
    distractors: [
      'Excessive speed in restoring user access during weekly service desk shifts',
      'Over-reliance on formal Change Advisory Board schedules for hardware swaps',
      'Missing physical mantrap badges inside the offshore support call center',
    ],
    rationale: 'Repeatedly applying temporary reboots handles symptoms under Incident Management while letting an underlying software or database defect fester; Problem Management must investigate root cause, log a Known Error, and drive a permanent RFC.',
    wrongReasons: [
      'Restoring service promptly is desirable within Incident Management; the audit flaw is failing to hand recurring patterns over to Problem Management.',
      'Hardware CAB schedules are unrelated to why recurring database deadlocks were never escalated for root-cause engineering.',
      'Physical badges inside a call center address facility access rather than ITIL incident-to-problem escalation workflows.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'During a Change Management audit, which mandatory element inside every Normal Change ticket most directly protects business continuity if the production update fails unexpectedly?',
    answer: 'Documented and tested back-out (rollback) plan',
    distractors: [
      'Marketing department approval for software font choices',
      'List of employee home phone numbers across regional branches',
      'Annual capital depreciation schedule for the host server',
    ],
    rationale: 'A verified back-out/rollback plan defines exact steps and timing to restore the previous known-good state cleanly whenever a production change causes unforeseen outages or data errors.',
    wrongReasons: [
      'Visual branding sign-offs do not provide technical recovery steps when a live infrastructure change breaks production.',
      'Employee home directory rosters belong to HR records rather than technical change rollback instructions under ITIL service management, change control, and CMDB governance audits.',
      'Accounting depreciation tables have no bearing on restoring a failed software release cleanly when separating fast incident restoration from permanent problem remediation.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What is the difference between a Service Level Agreement (SLA), an Operational Level Agreement (OLA), and an Underpinning Contract (UC) in IT service governance?',
    answer: 'SLA binds IT to business customers; OLA binds internal IT teams; UC binds external suppliers',
    distractors: [
      'SLA binds external suppliers; OLA binds external auditors; UC binds retail shoppers',
      'SLA governs physical security; OLA governs encryption keys; UC governs payroll taxes',
      'SLA is informal and optional; OLA is legally enforceable in court; UC is internal',
    ],
    rationale: 'ITIL aligns end-to-end delivery through external/business SLAs, internal cross-team OLAs (e.g., Network team supporting Service Desk), and legally binding Underpinning Contracts (UCs) with third-party vendors.',
    wrongReasons: [
      'External supplier obligations sit inside Underpinning Contracts rather than internal OLAs or business-facing SLAs under ITIL service management, change control, and CMDB governance audits.',
      'All three agreements define measurable service targets and response commitments rather than dividing across physical, crypto, and tax domains.',
      'Underpinning Contracts—not internal OLAs—carry external legal enforceability with outside vendors during emergency change verification and independent SLA assurance reviews.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'While reconciling automated network discovery scans against the enterprise CMDB, an IS auditor finds 62 active Linux servers that do not exist in the CMDB. What major risk does this gap create?',
    answer: 'Unmanaged shadow assets miss security patching, vulnerability scanning, and backup coverage',
    distractors: [
      'Authorized CMDB servers automatically lose network connectivity overnight',
      'Software developers can no longer commit source code to version control',
      'Physical utility generators fail to start during datacenter power drops',
    ],
    rationale: 'Assets missing from the CMDB fall outside automated patch schedules, vulnerability scans, SIEM monitoring, and backup jobs—creating high-risk blind spots routinely exploited by attackers.',
    wrongReasons: [
      'Unrecorded hosts do not cause documented CMDB servers to drop off the network, yet they expand the unmonitored attack surface.',
      'Source-code version control operates independently of whether rogue Linux servers are cataloged in the CMDB.',
      'Datacenter backup generators respond to utility power drops rather than logical CMDB inventory discrepancies under ITIL service management, change control, and CMDB governance audits.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'In an ITIL Service Desk audit, why must incident tickets record accurate priority codes derived from combining business Impact and Urgency?',
    answer: 'Ensures critical operations-halting outages are triaged ahead of minor cosmetic requests',
    distractors: [
      'Guarantees every ticket is resolved strictly in first-come-first-served order',
      'Eliminates the need for escalation tiers to specialized engineering teams',
      'Replaces automated network intrusion detection monitoring sensors',
    ],
    rationale: 'Combining Impact (scope of business harm) and Urgency (time sensitivity) into an objective Priority matrix directs support engineers to resolve enterprise-wide payment outages ahead of single-user minor requests.',
    wrongReasons: [
      'Strict first-come-first-served queuing can leave a company-wide ERP crash waiting behind twenty minor printer toner tickets.',
      'Priority classification routes severe issues faster to Level 2 and Level 3 specialists rather than eliminating tiered escalation.',
      'Help-desk ticketing prioritizes human incident response rather than replacing automated network intrusion monitoring when separating fast incident restoration from permanent problem remediation.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'During an IT audit, the Change Advisory Board (CAB) approves 100% of submitted changes in five minutes every Tuesday with zero rejections or technical questions over an entire year. What should the auditor conclude?',
    answer: 'Change governance is acting as an ineffective rubber stamp rather than genuine risk review',
    distractors: [
      'IT engineering achieved absolute perfection with zero defect risk all year',
      'CAB meetings should be eliminated permanently to save five minutes weekly',
      'Retroactive emergency change reviews are no longer required under ITIL',
    ],
    rationale: 'A 100% five-minute approval rate with zero scrutiny indicates "rubber-stamping"—meaning the CAB is failing to challenge missing rollback plans, untested code, or scheduling collisions.',
    wrongReasons: [
      'Real enterprise environments inevitably experience conflicting windows, incomplete tests, and risky dependencies that rigorous CAB reviews catch.',
      'Weak CAB execution calls for strengthening review criteria and accountability rather than discarding change governance altogether.',
      'Weak routine CAB oversight actually heightens the risk of uncontrolled changes rather than eliminating emergency review needs.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What is the primary goal of conducting a Post-Implementation Review (PIR) on major ITIL Normal Changes after deployment?',
    answer: 'Verify the modification achieved its intended outcome without side effects or drift',
    distractors: [
      'Delete original change tickets to keep database table sizes minimal',
      'Grant permanent domain administrator rights to every change requester',
      'Bypass future CAB meetings for the same engineering team automatically',
    ],
    rationale: 'Post-change reviews confirm the modification solved the targeted requirement cleanly, caused no regressions, updated the CMDB accurately, and captured lessons for future releases.',
    wrongReasons: [
      'Change tickets form mandatory audit evidence that must be retained per policy rather than purged after deployment.',
      'Completing a successful change never justifies granting standing domain admin privileges violating least privilege during emergency change verification and independent SLA assurance reviews.',
      'Future non-standard changes still require independent risk assessment rather than bypassing CAB review under ITIL service management, change control, and CMDB governance audits.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'To audit whether the Service Desk enforces strong identity verification before resetting forgotten corporate passwords over the phone, what control should the IS auditor test?',
    answer: 'Out-of-band multi-attribute caller proofing rather than easily guessed public facts',
    distractors: [
      'Resetting passwords immediately whenever a caller states an employee name',
      'Emailing temporary plaintext passwords to unverified personal webmail addresses',
      'Assigning every locked user the exact same corporate default password',
    ],
    rationale: 'Social engineers routinely target help desks via vishing; verifying caller identity through out-of-band MFA push, manager callback, or strong non-public attributes prevents unauthorized account takeover.',
    wrongReasons: [
      'Relying solely on a caller stating a publicly visible employee name allows trivial social-engineering impersonation.',
      'Sending plaintext credentials to unverified external email addresses exposes accounts to interception and hijacking under ITIL service management, change control, and CMDB governance audits.',
      'Reusing a single predictable default password lets attackers compromise any freshly reset account immediately when separating fast incident restoration from permanent problem remediation.',
    ],
  },

  // ==================== DOMAIN 3: TOPIC 3.2 — Hardware, OS, DB Normalization/ACID/Concurrency, Virtualization & Cloud Ops (15 items) ====================
  {
    unit: 3, topicId: '3.2', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'What is the primary data-integrity purpose of normalizing a relational OLTP financial database up to Third Normal Form (3NF)?',
    answer: 'Eliminate redundant field storage and prevent insert, update, and delete anomalies',
    distractors: [
      'Accelerate massive analytical read queries by removing every SQL table join',
      'Encrypt database backup tapes automatically with hardware security modules',
      'Eliminate the need for primary keys and foreign-key referential integrity',
    ],
    rationale: 'Normalizing to 3NF removes repeating groups (1NF), partial dependencies (2NF), and transitive dependencies (3NF), minimizing duplicate fields and protecting against update, insertion, and deletion anomalies.',
    wrongReasons: [
      'Normalization splits attributes across tables—increasing joins on reads—whereas controlled denormalization accelerates heavy analytical read queries.',
      'Normalization governs logical table schema design rather than cryptographic tape encryption when auditing relational integrity, concurrency locks, and cloud infrastructure.',
      'Relational normalization relies directly on well-defined primary keys and foreign keys to maintain referential integrity across tables.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which ACID relational database property guarantees that concurrent transactions execute without reading uncommitted "dirty" intermediate values or corrupting each other via race conditions?',
    answer: 'Isolation',
    distractors: [
      'Atomicity',
      'Durability',
      'Denormalization',
    ],
    rationale: 'Isolation enforces concurrency controls (such as row-level locks and MVCC) so simultaneous transactions cannot observe partial uncommitted modifications made by other active sessions.',
    wrongReasons: [
      'Atomicity ensures an entire multi-step transaction either commits completely or rolls back completely on failure.',
      'Durability ensures committed transactions persist permanently across power outages or server crashes via redo/write-ahead logs.',
      'Denormalization intentionally duplicates attributes for query read performance and is not an ACID transaction guarantee.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'During an audit of a high-traffic banking database, two simultaneous sessions lock Resource A and Resource B in opposite order, leaving both sessions frozen indefinitely waiting on each other. What concurrency flaw occurred, and how must the DBMS respond?',
    answer: 'Deadlock; the DBMS detects the cycle and rolls back one victim transaction cleanly',
    distractors: [
      'Dirty read; the DBMS commits both partial balances simultaneously',
      'Buffer overflow; the DBMS permanently deletes both customer accounts',
      'Schema normalization; the DBMS drops foreign-key constraints automatically',
    ],
    rationale: 'A Deadlock occurs when competing transactions mutually block each other in a circular wait; enterprise DBMS engines run automated deadlock detection to abort and roll back one transaction cleanly so the other completes.',
    wrongReasons: [
      'A dirty read reads uncommitted data without freezing both sessions, and committing partial balances would violate atomicity and consistency.',
      'Buffer overflows are memory corruption vulnerabilities rather than relational lock-cycle deadlocks, and deleting customer accounts would destroy integrity.',
      'Dropping foreign keys breaks referential integrity and does not resolve circular runtime transaction locks when auditing relational integrity, concurrency locks, and cloud infrastructure.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An auditor reviews a read-only executive business intelligence (BI) data warehouse that intentionally stores pre-joined customer names inside fact tables (breaking 3NF). Should the auditor automatically flag this as a defect?',
    answer: 'No; controlled denormalization is acceptable in reporting analytics warehouses for query speed',
    distractors: [
      'Yes; every database worldwide must strictly enforce Fifth Normal Form',
      'Yes; denormalization disables database user authentication and TLS encryption',
      'No; data warehouses require zero integrity controls or access reviews',
    ],
    rationale: 'While OLTP transaction systems require 3NF to prevent write anomalies, controlled denormalization (e.g., star schemas) is a recognized performance best practice in read-heavy BI data warehouses loaded via controlled ETL.',
    wrongReasons: [
      'Enforcing 5NF across analytical warehouses creates excessive join overhead and degrades executive reporting performance unnecessarily.',
      'Logical table denormalization alters schema structure only and has zero effect on authentication or transport encryption.',
      'Data warehouses still require strict access controls, ETL reconciliation, and privacy protection even when intentionally denormalized.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which ACID property guarantees that once a customer’s loan payment receives a "Committed" confirmation, the record survives an immediate datacenter power loss via write-ahead transaction logs?',
    answer: 'Durability',
    distractors: [
      'Isolation',
      'Atomicity',
      'Virtualization',
    ],
    rationale: 'Durability ensures committed transactions are persisted safely to non-volatile storage (typically via write-ahead redo logs) so power failures or crashes never lose completed commits.',
    wrongReasons: [
      'Isolation separates concurrent in-flight transactions from interfering with one another rather than persisting commits after power crashes.',
      'Atomicity governs all-or-nothing execution before commit rather than post-commit crash persistence to uphold multi-tenant platform isolation and operational baseline integrity.',
      'Virtualization abstracts physical hardware into guest virtual machines and is not an ACID database transaction property.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'When auditing OS hardening on newly provisioned production Linux web servers, which baseline control most effectively shrinks the server’s technical attack surface?',
    answer: 'Remove unnecessary services, disable unused ports, and harden per CIS Benchmarks',
    distractors: [
      'Install full desktop graphics suites and compilers on every web server',
      'Keep vendor default root passwords unchanged for help-desk convenience',
      'Disable host-based firewalls so all internal TCP ports stay open',
    ],
    rationale: 'Applying least functionality—stripping unused daemons, compilers, and ports against authoritative baselines like CIS Benchmarks—minimizes exploitable vulnerabilities and attacker lateral-movement tools.',
    wrongReasons: [
      'Installing extraneous desktop software and compilers expands attack surface and hands intruders ready-made exploit build tools.',
      'Retaining vendor default credentials invites immediate automated compromise across internal and external networks across operating system hardening, database ACID/3NF, and virtualization audits.',
      'Turning off host firewalls exposes internal administrative ports to lateral movement across compromised subnets when auditing relational integrity, concurrency locks, and cloud infrastructure.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'During a virtualization audit, an IS auditor finds that IT operators can clone new virtual machines in 90 seconds without change tickets, leaving 75 forgotten VMs running unpatched OS builds. What phenomenon is occurring?',
    answer: 'Uncontrolled VM Sprawl undermining patch, license, and CMDB governance',
    distractors: [
      'Hypervisor Type 1 hardware acceleration improving server throughput',
      'Database referential integrity enforcement across foreign keys',
      'RAID-5 parity striping protecting physical storage disks',
    ],
    rationale: 'VM Sprawl occurs when self-service cloning outpaces lifecycle governance, creating untracked, unpatched, unlicensed zombie virtual machines that expand attack surface and waste host capacity.',
    wrongReasons: [
      'Hardware virtualization extensions enhance VM execution efficiency rather than explaining 75 unpatched untracked virtual servers.',
      'Referential integrity governs parent-child relational table keys inside databases rather than virtual machine provisioning sprawl.',
      'RAID-5 striping provides physical disk fault tolerance rather than addressing unmanaged virtual machine proliferation to uphold multi-tenant platform isolation and operational baseline integrity.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'In an audit of a multi-tenant virtualization cluster hosting both public web servers and internal PCI-DSS payment databases on the same physical host, what is the auditor’s primary architectural concern?',
    answer: 'VM Escape or hypervisor compromise crossing trust zones between DMZ and cardholder data',
    distractors: [
      'Slightly higher electricity efficiency from consolidating physical servers',
      'Faster virtual switch throughput between co-located guest machines',
      'Reduced physical rack floor space inside the primary server room',
    ],
    rationale: 'Co-locating untrusted internet-facing DMZ workloads and restricted PCI-DSS cardholder databases on the same physical hypervisor introduces severe trust-zone collapse if a hypervisor vulnerability or VM Escape is exploited.',
    wrongReasons: [
      'Improved power efficiency is a legitimate benefit of virtualization rather than a cross-zone security defect.',
      'High virtual switch speed does not explain the regulatory risk of mixing untrusted public servers with cardholder databases on one host.',
      'Saving physical rack footprint is a facility benefit rather than a security flaw; isolation of differing trust zones is the core risk.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Which RAID storage level stripes data with distributed parity across at least three disks so the server continues running smoothly if any single physical disk fails?',
    answer: 'RAID 5 (or RAID 6 for dual-drive fault tolerance)',
    distractors: [
      'RAID 0 (pure striping with zero parity or redundancy)',
      'Single unmirrored desktop SATA hard drive',
      'Offline unverified USB flash drive',
    ],
    rationale: 'RAID 5 uses distributed parity across >= 3 drives to survive one disk failure (and RAID 6 uses dual parity across >= 4 drives to survive two simultaneous disk failures), sustaining hardware availability.',
    wrongReasons: [
      'RAID 0 improves read/write speed via pure striping with zero redundancy—losing any single drive destroys the entire volume.',
      'A single unmirrored drive is a single point of failure with zero hardware fault tolerance.',
      'Offline USB sticks are portable removable media rather than redundant enterprise server storage arrays when auditing relational integrity, concurrency locks, and cloud infrastructure.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'While auditing a cloud IaaS operations team, the auditor discovers database administrators can directly edit or purge database audit logs to clear disk space. What control remediation is mandatory?',
    answer: 'Stream database audit logs in real time to an immutable remote SIEM outside DBA access',
    distractors: [
      'Disable database audit logging across clusters to preserve local disk capacity',
      'Ask DBAs to sign an annual pledge promising not to erase incriminating logs',
      'Keep logs locally inside the same folder where DBAs hold full delete rights',
    ],
    rationale: 'Because DBAs possess supreme database privileges, Segregation of Duties requires shipping audit logs immediately to an isolated, write-once SIEM owned by Security Operations so DBAs cannot hide unauthorized data changes.',
    wrongReasons: [
      'Turning off database audit trails eliminates forensic visibility over privileged data access and violates compliance standards.',
      'Honor pledges provide zero technical prevention or detection against a malicious insider scrubbing local evidence.',
      'Leaving logs inside DBA-writable directories preserves the exact tampering conflict the audit identified to uphold multi-tenant platform isolation and operational baseline integrity.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What is the function of "Referential Integrity" enforced via foreign keys inside a relational customer orders database?',
    answer: 'Blocks orphan child rows and stops deleting active parent records',
    distractors: [
      'Compresses database tables to reduce cloud object storage fees',
      'Encrypts credit card numbers using symmetric AES-256 ciphers',
      'Schedules automatic operating system security patches every Tuesday',
    ],
    rationale: 'Referential integrity ensures every foreign-key value in a child table (e.g., `Orders.customer_id`) matches a valid primary key in the parent table (`Customers.id`), stopping orphan records and broken financial links.',
    wrongReasons: [
      'Storage compression reduces physical bytes on disk rather than enforcing logical parent-child table consistency when auditing relational integrity, concurrency locks, and cloud infrastructure.',
      'Cryptographic confidentiality is provided by TDE or column encryption rather than relational foreign-key constraints to uphold multi-tenant platform isolation and operational baseline integrity.',
      'OS patching belongs to vulnerability and endpoint management rather than database schema integrity rules across operating system hardening, database ACID/3NF, and virtualization audits.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Why do production datacenter virtualization platforms deploy Type 1 (bare-metal) hypervisors rather than Type 2 (hosted) hypervisors?',
    answer: 'Runs directly on physical hardware with smaller attack surface and stronger isolation',
    distractors: [
      'Requires installing a full consumer desktop OS underneath every guest VM',
      'Eliminates the need to patch hypervisor firmware or manage guest permissions',
      'Allows guest VMs to read neighboring tenant RAM without authorization',
    ],
    rationale: 'Type 1 bare-metal hypervisors execute directly atop server hardware without an underlying general-purpose host OS, minimizing attack surface, overhead, and cross-VM isolation risk.',
    wrongReasons: [
      'Running atop a general-purpose desktop host OS describes a Type 2 hosted hypervisor used for local labs rather than production servers.',
      'Type 1 hypervisors still require prompt microcode/firmware patching and strict management-plane hardening across operating system hardening, database ACID/3NF, and virtualization audits.',
      'Strong multi-tenant isolation specifically blocks—never permits—one guest VM from reading another tenant’s memory when auditing relational integrity, concurrency locks, and cloud infrastructure.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'During a cloud operations audit, the team discovers an engineering script stored production database credentials inside a public cloud object bucket with anonymous read permissions enabled. Which control prevents this error proactively?',
    answer: 'Automated CSPM drift detection paired with organization-wide open-access blocks',
    distractors: [
      'Annual manual walkthrough of physical datacenter utility power panels',
      'Increasing backup tape retention schedules from three years to seven years',
      'Adding more RAM to developer desktop laptops across corporate offices',
    ],
    rationale: 'Enforcing organization-level Block Public Access guardrails, continuous CSPM drift detection, and dynamic Secrets Management vaults prevents accidental public storage leaks and eliminates static plaintext credentials.',
    wrongReasons: [
      'Inspecting physical utility power panels protects hardware uptime rather than cloud IAM and object-bucket ACL hygiene.',
      'Extending backup retention increases archived copies rather than stopping public exposure of live cloud object buckets.',
      'Upgrading developer workstation RAM has zero effect on cloud storage misconfigurations or secret hygiene to uphold multi-tenant platform isolation and operational baseline integrity.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'In an operating system security audit, why should the BIOS/UEFI firmware enforce Secure Boot and require a strong administrative password?',
    answer: 'Blocks pre-OS bootkits, unauthorized USB booting, and low-level startup tampering',
    distractors: [
      'Speeds up relational SQL database joins across partitioned tables',
      'Directly validates vendor invoices against approved purchase orders',
      'Replaces enterprise network intrusion prevention appliances across subnets',
    ],
    rationale: 'UEFI Secure Boot cryptographically verifies bootloader signatures before OS startup, while firmware passwords block physical intruders from booting untrusted live USB images to bypass OS controls.',
    wrongReasons: [
      'Database join performance depends on indexing and query planners rather than firmware boot verification when auditing relational integrity, concurrency locks, and cloud infrastructure.',
      'Three-way invoice matching is an ERP application control unrelated to server motherboard firmware to uphold multi-tenant platform isolation and operational baseline integrity.',
      'Boot-level integrity defends host startup rather than replacing perimeter network intrusion prevention across operating system hardening, database ACID/3NF, and virtualization audits.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'While auditing cloud operational governance, an enterprise shifts from manual SSH server maintenance to "Immutable Infrastructure" where updated server images are rebuilt via CI/CD and swapped cleanly. What key audit benefit results?',
    answer: 'Eliminates unauthorized in-place configuration drift and enforces repeatable hardened baselines',
    distractors: [
      'Permits system administrators to edit live production configs without tickets',
      'Eliminates the need for cloud network firewalls or encryption at rest',
      'Prevents automated backup snapshots from copying persistent databases',
    ],
    rationale: 'Immutable Infrastructure bans manual SSH edits on live servers; every update builds a fresh, scanned, CIS-hardened image through audited CI/CD pipelines, preventing silent configuration drift.',
    wrongReasons: [
      'Immutable models prohibit ad-hoc live edits rather than letting admins change production configurations informally to uphold multi-tenant platform isolation and operational baseline integrity.',
      'Hardened server images work alongside network firewalls and encryption at rest as layered defense-in-depth across operating system hardening, database ACID/3NF, and virtualization audits.',
      'Stateless immutable compute nodes connect cleanly to persistent databases whose automated backups continue normally when auditing relational integrity, concurrency locks, and cloud infrastructure.',
    ],
  },

  // ==================== DOMAIN 3: TOPIC 3.3 — Capacity, Performance, Job Scheduling, Log Monitoring & Patch/Endpoint Mgmt (15 items) ====================
  {
    unit: 3, topicId: '3.3', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An IS auditor reviews annual reliability logs for a core settlement switch reporting Mean Time Between Failures (MTBF) of 1,998 hours and Mean Time To Repair (MTTR) of 2 hours. What is the switch’s operational availability?',
    answer: '99.90%',
    distractors: [
      '99.00%',
      '99.50%',
      '99.99%',
    ],
    rationale: 'Operational Availability equals MTBF / (MTBF + MTTR) = 1,998 / (1,998 + 2) = 1,998 / 2,000 = 0.999, or 99.90% uptime.',
    wrongReasons: [
      'An availability of 99.00% would correspond to an MTTR of roughly 20 hours rather than 2 hours across a 2,000-hour cycle.',
      'A 99.50% result reflects 10 hours of repair per 2,000 hours rather than 2 hours when validating NTP-synced immutable logging and risk-based patch governance.',
      'Reaching 99.99% ("four nines") requires roughly 10 times fewer downtime minutes (e.g., MTBF = 9,999 hours with MTTR = 1 hour).',
    ],
    mathCheck: () => {
      if (availabilityPct(1998, 2) !== 99.9) throw new Error('Avail 1998/2000=99.9% mismatch');
    },
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A legacy inventory server exhibits MTBF = 240 hours and MTTR = 10 hours. What is its current operational availability percentage?',
    answer: '96.0%',
    distractors: [
      '95.0%',
      '97.5%',
      '99.0%',
    ],
    rationale: 'Computing MTBF / (MTBF + MTTR) = 240 / (240 + 10) = 240 / 250 = 0.96, yielding exactly 96.0% operational availability.',
    wrongReasons: [
      'Computing 95.0% corresponds to 190 / (190 + 10) rather than 240 / 250 when validating NTP-synced immutable logging and risk-based patch governance.',
      'A 97.5% figure would require cutting repair duration nearly in half down to about 6.15 hours.',
      'Achieving 99.0% availability would allow only roughly 2.4 hours of repair time per 240 hours of uptime.',
    ],
    mathCheck: () => {
      if (availabilityPct(240, 10) !== 96.0) throw new Error('Avail 240/250=96% mismatch');
    },
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Why is strict access control over Automated Job Scheduling Software a high-priority audit focus inside financial batch operations?',
    answer: 'Blocks unauthorized operators from altering job order, skipping runs, or reruns',
    distractors: [
      'Ensures network switches automatically encrypt external Wi-Fi traffic',
      'Eliminates the need for business cases on capital software purchases',
      'Replaces physical biometric doors outside corporate data centers',
    ],
    rationale: 'Automated job schedulers orchestrate critical overnight billing, payroll, and posting sequences; unrestricted operator edits could allow fraudulent duplicate disbursement runs or skipped reconciliation jobs.',
    wrongReasons: [
      'Wireless traffic encryption is governed by WPA3-Enterprise/802.1X rather than mainframe or server batch job schedulers.',
      'Capital project business cases belong to acquisition governance rather than overnight operational batch scheduling under IT capacity planning, availability math, and automated job-scheduling audits.',
      'Physical biometric entry safeguards server rooms rather than protecting logical batch execution parameters when validating NTP-synced immutable logging and risk-based patch governance.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'What is the primary operational purpose of proactive Capacity Management inside an enterprise IT infrastructure team?',
    answer: 'Forecast CPU, memory, storage, and bandwidth trends to scale before bottlenecks cause outages',
    distractors: [
      'Wait until production disks reach 100% full before ordering replacement drives',
      'Restrict all enterprise users from running reports during business hours',
      'Audit employee expense receipts for fraudulent travel claims',
    ],
    rationale: 'Capacity Management continuously monitors resource utilization baselines and business growth projections so upgrades occur proactively ahead of performance degradation or saturation outages.',
    wrongReasons: [
      'Waiting until storage hits 100% saturation causes reactive crashes and database corruption—the exact failure proactive capacity planning prevents.',
      'Blocking legitimate daytime business reporting harms operations rather than provisioning adequate compute headroom when validating NTP-synced immutable logging and risk-based patch governance.',
      'Reviewing travel expense receipts belongs to financial compliance auditing rather than IT resource capacity management.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'While auditing centralized SIEM log correlation across 120 servers spanning three data centers, the auditor discovers server clocks drift by up to 14 minutes. Why is this a critical audit finding?',
    answer: 'Drifting timestamps break cross-system event reconstruction and forensic timelines',
    distractors: [
      'Clock drift automatically deletes encrypted offsite database backups',
      'Unsynchronized clocks double network cable bandwidth consumption',
      'Time drift prevents business users from signing UAT approval documents',
    ],
    rationale: 'Without authoritative Network Time Protocol (NTP) synchronization, security analysts and forensic investigators cannot correlate login, firewall, and database events accurately or defend timelines in court.',
    wrongReasons: [
      'Clock skew corrupts event ordering and Kerberos tokens rather than erasing offsite backup archives when validating NTP-synced immutable logging and risk-based patch governance.',
      'NTP time-sync packets consume trivial bandwidth and clock drift does not double network traffic to maintain proactive infrastructure resilience and endpoint detection coverage.',
      'Business UAT sign-off governance is unrelated to server system-clock synchronization under IT capacity planning, availability math, and automated job-scheduling audits.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'During an overnight batch run, a general ledger posting job terminates abnormally ("abend") halfway through processing. What control procedure must operators follow under audit standards?',
    answer: 'Log the crash, invoke documented recovery/restart checkpoints, and reconcile run totals',
    distractors: [
      'Rerun the entire job from record one immediately without checking partial commits',
      'Ignore the abnormal end error and allow downstream reporting jobs to run',
      'Ask a junior operator to edit live SQL balances manually without tickets',
    ],
    rationale: 'Disciplined abend handling logs the failure, relies on transaction rollback or formal restart/checkpoint controls so rows are neither skipped nor double-posted, and reconciles batch totals before downstream jobs execute.',
    wrongReasons: [
      'Blindly rerunning a partially committed batch from record one risks double-posting thousands of financial transactions.',
      'Allowing downstream interfaces to ingest an incomplete crashed file corrupts financial statements and billing outputs.',
      'Unlogged manual SQL balance edits break audit trails, violate Segregation of Duties, and introduce human error.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'When auditing an enterprise Patch Management program, which sequence reflects sound operational governance for routine monthly OS security updates?',
    answer: 'Prioritize by risk -> validate in staging -> CAB approval -> deploy with rollback',
    distractors: [
      'Push vendor patches directly to production databases minutes after release',
      'Defer all security patching for two years to keep servers completely static',
      'Allow end users to manually compile and install kernel patches on servers',
    ],
    rationale: 'Disciplined patch governance prioritizes vulnerabilities by exploitability and asset criticality, validates patches in a mirrored staging environment to catch regressions, obtains change authorization, and deploys with tested rollback capability.',
    wrongReasons: [
      'Pushing untested patches directly onto live financial databases risks severe outages or broken application dependencies.',
      'Deferring patching for years leaves critical known exploits wide open to ransomware and automated compromise.',
      'End users lack administrative privileges and technical qualification to modify production server kernels to maintain proactive infrastructure resilience and endpoint detection coverage.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Why should an IS auditor review whether an enterprise deploys Endpoint Detection and Response (EDR) alongside Full-Disk Encryption (FDE) on all corporate laptops?',
    answer: 'FDE protects data at rest if lost/stolen; EDR detects and isolates active malware behavior',
    distractors: [
      'FDE stops phishing emails automatically; EDR replaces physical datacenter locks',
      'FDE speeds up spreadsheet macros; EDR eliminates the need for network firewalls',
      'FDE backs up laptops to cloud vaults; EDR verifies financial ledger totals',
    ],
    rationale: 'Full-Disk Encryption protects stored files against offline theft when laptops go missing, while EDR monitors live runtime processes to detect, alert, and quarantine behavioral malware and ransomware.',
    wrongReasons: [
      'Disk encryption protects powered-off storage media rather than filtering inbound phishing emails, and EDR does not guard physical doors.',
      'Encryption protects confidentiality rather than speeding macros, and endpoints operate alongside—not instead of—network firewalls to maintain proactive infrastructure resilience and endpoint detection coverage.',
      'Backups and financial reconciliations are separate operational and application controls rather than FDE or EDR functions.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An auditor finds that IT Operations maintains 99.5% patch compliance across corporate Windows workstations, yet zero vulnerability scans cover 40 internet-facing IoT/HVAC building controllers on the flat corporate LAN. What is the key risk?',
    answer: 'Unpatched unmanaged IoT devices offer an easy pivot point onto the unsegmented internal LAN',
    distractors: [
      'Windows workstations will automatically uninstall their recent security patches',
      'IoT building controllers cannot communicate using standard IP networking',
      'Physical air-conditioning vents will consume double utility electricity',
    ],
    rationale: 'Attackers routinely compromise unpatched, unmanaged IoT or building-automation controllers to establish footholds and pivot laterally into core corporate servers—requiring network VLAN segmentation and asset inventory coverage.',
    wrongReasons: [
      'Unpatched HVAC controllers do not cause corporate Windows desktops to uninstall patches, yet they enable lateral compromise across a flat LAN.',
      'Modern building controllers communicate directly over TCP/IP and Ethernet, making them directly reachable on unsegmented networks.',
      'Security audit exposure here centers on lateral network compromise rather than routine utility energy consumption.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'If a payment API cluster currently averages MTBF = 495 hours and MTTR = 5 hours (99.0% availability), how does cutting MTTR in half to 2.5 hours via automated failover affect operational availability?',
    answer: 'Increases availability to approximately 99.50%',
    distractors: [
      'Decreases availability to approximately 98.50%',
      'Leaves availability unchanged at exactly 99.00%',
      'Increases availability to exactly 99.99%',
    ],
    rationale: 'Recalculating MTBF / (MTBF + MTTR) = 495 / (495 + 2.5) = 495 / 497.5 = 99.4975% (approximately 99.50%), proving why reducing repair time rapidly lifts operational uptime.',
    wrongReasons: [
      'Cutting repair duration always raises—never lowers—operational availability because downtime in the denominator shrinks under IT capacity planning, availability math, and automated job-scheduling audits.',
      'Halving downtime per failure cycle directly increases the ratio of uptime to total elapsed time.',
      'Reaching 99.99% would require reducing MTTR to roughly 0.05 hours (3 minutes) rather than 2.5 hours.',
    ],
    mathCheck: () => {
      if (availabilityPct(495, 5) !== 99.0 || Math.round(availabilityPct(495, 2.5) * 10) / 10 !== 99.5) {
        throw new Error('Avail 495/2.5 ~ 99.5% mismatch');
      }
    },
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What audit insight do "Job Accounting Logs" (Console / System Utilization Logs) provide when reviewing overnight mainframe or enterprise server operations?',
    answer: 'Record job start/stop times, abnormal ends, manual overrides, and operator IDs',
    distractors: [
      'Summarize customer satisfaction survey comments from retail branches',
      'Track annual depreciation expense on corporate office buildings',
      'List marketing campaign click-through rates on external social media',
    ],
    rationale: 'System and job accounting logs provide an objective chronological trail of every scheduled run, manual rerun, parameter override, abend, and operator identity—exposing unauthorized batch manipulation.',
    wrongReasons: [
      'Retail customer feedback surveys belong to marketing and service quality rather than technical job accounting trails.',
      'Building depreciation is recorded in corporate real-estate fixed-asset ledgers rather than IT job logs to maintain proactive infrastructure resilience and endpoint detection coverage.',
      'Social media ad telemetry has no connection to internal overnight batch job accountability under IT capacity planning, availability math, and automated job-scheduling audits.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'An IS auditor notes that a company’s SIEM collects 50 million security log events daily and stores them reliably, yet zero analysts review alerts or tune correlation rules. What audit conclusion follows?',
    answer: 'Passive archiving exists, yet active detective monitoring effectiveness has failed',
    distractors: [
      'Storing raw log volume directly satisfies detective security monitoring goals',
      'SIEM log ingestion should be shut down promptly to reduce monthly storage cost',
      'Compliance testing passes 100% because logs are written to disk daily',
    ],
    rationale: 'Collecting logs without active correlation, alerting, triage, and documented incident follow-up turns a detective control into a passive archive—failing to catch active intrusions in time.',
    wrongReasons: [
      'Merely accumulating unreviewed gigabytes of logs does not detect or stop ongoing cyberattacks to maintain proactive infrastructure resilience and endpoint detection coverage.',
      'Shutting off logging destroys forensic evidence; the proper remedy is tuning high-fidelity alerts and staffing active triage.',
      'Compliance testing checks operating effectiveness of alert review and response, not merely whether disk writes occur.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'When auditing Mobile Device Management (MDM) controls for corporate smartphones accessing company email, which safeguard mitigates data leakage if an executive leaves a phone in an airport taxi?',
    answer: 'Full-disk encryption paired with strong screen lock and remote wipe capability',
    distractors: [
      'Disabling automatic operating system security updates on all phones',
      'Sharing one common four-digit PIN across every corporate executive phone',
      'Allowing unrestricted rooting or jailbreaking for faster app installation',
    ],
    rationale: 'Enforcing hardware encryption, strong biometric/PIN screen lockouts, containerization, and verified remote wipe through MDM prevents lost or stolen mobile devices from exposing corporate email and files.',
    wrongReasons: [
      'Disabling OS security updates leaves stolen or active smartphones vulnerable to known passcode-bypass exploits under IT capacity planning, availability math, and automated job-scheduling audits.',
      'Reusing one universal PIN across executive phones allows anyone knowing the PIN to unlock any misplaced device.',
      'Rooting or jailbreaking strips built-in OS sandboxing and undermines MDM enforcement controls to maintain proactive infrastructure resilience and endpoint detection coverage.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A software vendor releases an out-of-band zero-day security patch for an actively exploited remote code execution flaw on internet-facing VPN appliances. How should the Patch Management process handle it?',
    answer: 'Invoke expedited emergency patching with rapid targeted testing and retroactive CAB sign-off',
    distractors: [
      'Wait 28 days until the next regular monthly patch cycle regardless of active exploits',
      'Ignore the patch completely until the next annual hardware refresh budget',
      'Disable VPN logging so intrusion attempts do not fill disk drives',
    ],
    rationale: 'Risk-based patch management escalates actively exploited internet-facing critical flaws (such as CISA KEV vulnerabilities) through expedited emergency change channels with fast sanity validation and prompt post-change documentation.',
    wrongReasons: [
      'Waiting four weeks while attackers actively exploit internet-facing VPN appliances virtually guarantees rapid network compromise.',
      'Deferring critical zero-day remediation to an annual hardware cycle leaves the perimeter exposed indefinitely to maintain proactive infrastructure resilience and endpoint detection coverage.',
      'Disabling logs blinds incident responders during an active threat window rather than remediating the underlying flaw.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Why should an IS auditor examine "Shadow IT" cloud auto-scaling limits and billing budget alerts during a Cloud Capacity Management review?',
    answer: 'Detects runaway autoscaling or denial-of-wallet attacks before costs exhaust operating budgets',
    distractors: [
      'Ensures cloud workloads can never scale up during legitimate customer traffic',
      'Eliminates the need for IAM least-privilege policies on cloud APIs',
      'Replaces periodic database backup restoration tests across regions',
    ],
    rationale: 'Setting sensible autoscaling maximum ceilings and automated budget anomaly alerts preserves elasticity for real demand while preventing misconfigured infinite loops or denial-of-wallet attacks from creating runaway bills.',
    wrongReasons: [
      'Proper ceilings allow healthy growth for expected peaks while capping runaway malfunction rather than blocking all elasticity.',
      'Cost quotas and capacity alarms operate alongside IAM least-privilege policies rather than replacing identity security.',
      'Billing alerts monitor financial capacity spend rather than proving database backup recoverability when validating NTP-synced immutable logging and risk-based patch governance.',
    ],
  },

  // ==================== DOMAIN 3: TOPIC 3.4 — Backup & Recovery Controls: Full, Incremental, Differential, 3-2-1 & Restore Tests (15 items) ====================
  {
    unit: 3, topicId: '3.4', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A hospital runs a Full backup every Sunday night followed by nightly Incremental backups Monday through Saturday. If its clinical database fails Thursday night after backup completes, how many backup sets must be restored in sequence?',
    answer: '5 backup sets (Sunday Full plus Mon–Thu Incrementals)',
    distractors: [
      '2 backup sets (Sunday Full + Thursday Incremental)',
      '4 backup sets (Monday through Thursday Incrementals alone)',
      '1 backup set (Thursday Incremental standalone image)',
    ],
    rationale: 'Because each Incremental backup captures only changes since the prior night and clears the archive bit, restoring Thursday’s state requires Sunday’s Full backup plus all four daily Incremental sets (`1 + 4 = 5` sets).',
    wrongReasons: [
      'Restoring in only 2 sets (Sunday Full + Thursday) is the fast-restore signature of a Differential strategy, not Incremental.',
      'Omitting Sunday’s Full backup leaves out the vast majority of unchanged baseline database files when evaluating full, incremental, and differential restoration speed and risk.',
      'A single Thursday Incremental contains solely files modified on Thursday and cannot reconstruct the full database.',
    ],
    mathCheck: () => {
      if (backupRestoreSets(4, 'incremental') !== 5) throw new Error('Thu incremental 5 sets mismatch');
    },
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Contrast the same scenario under a Differential schedule: Sunday Full backup followed by nightly Differential backups. If the database fails Saturday evening after backup, how many backup sets are needed to restore?',
    answer: '2 backup sets (Sunday Full + Saturday Differential)',
    distractors: [
      '7 backup sets (Sunday Full + all six daily backups)',
      '6 backup sets (Monday through Saturday Differentials)',
      '1 backup set (Saturday Differential alone)',
    ],
    rationale: 'Because Differential backups do NOT reset the archive bit, Saturday’s Differential contains every change accumulated since Sunday’s Full—allowing complete restoration using strictly 2 sets (Sunday Full + Saturday Differential).',
    wrongReasons: [
      'Requiring 7 sets (Sunday + Mon–Sat) describes an Incremental chain rather than a cumulative Differential backup.',
      'Applying six Differentials without Sunday’s Full wastes time overwriting identical changes while still missing unmodified baseline files.',
      'Saturday’s Differential contains only files modified during the week and still depends on Sunday’s Full baseline.',
    ],
    mathCheck: () => {
      if (backupRestoreSets(6, 'differential') !== 2) throw new Error('Sat differential 2 sets mismatch');
    },
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'How do Incremental backups and Differential backups differ in their handling of the file system Archive Bit?',
    answer: 'Incremental clears (resets) the archive bit; differential leaves the archive bit unchanged',
    distractors: [
      'Incremental leaves the archive bit set; differential clears the archive bit',
      'Both incremental and differential permanently disable the archive bit',
      'Neither incremental nor differential inspects file modification timestamps',
    ],
    rationale: 'Full and Incremental backups clear the archive bit so subsequent Incrementals capture only newly changed files; Differential backups leave the archive bit set so each night re-copies all changes since the last Full.',
    wrongReasons: [
      'Reversing archive-bit behavior swaps the core mechanism distinguishing fast-backup Incremental chains from fast-restore Differentials to verify ransomware-resistant immutability and reliable backup recoverability.',
      'Backup utilities read and manage the archive bit selectively per backup mode rather than disabling it permanently.',
      'Backup software relies directly on archive bits, modification timestamps, or block-level change tracking to identify delta files.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'During an IT operations audit, nightly backup logs show 100% green "Success" messages for the past two years, yet operations has never performed an actual restore test. What is the auditor’s primary finding?',
    answer: 'Unverified backup recoverability; completion logs alone do not prove data can be restored',
    distractors: [
      'Backup controls pass fully because green job logs confirm underlying data integrity',
      'Operations should switch immediately from Differential to Incremental tapes',
      'Backup encryption keys should be removed to accelerate nightly tape writes',
    ],
    rationale: 'A backup that has never been restored is an untested assumption—corrupt media, silent database locking inconsistencies, or missing decryption keys are only uncovered through periodic documented restoration tests.',
    wrongReasons: [
      'Backup completion messages frequently confirm media write exit codes without verifying database consistency, readability, or decryption.',
      'Switching backup modes does not cure the core control failure of never verifying restoration to an isolated target.',
      'Removing encryption exposes sensitive offsite archives to breach and does not prove recoverability to verify ransomware-resistant immutability and reliable backup recoverability.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An organization experiences a Friday-night crash after a Sunday Full backup. If each backup set takes 25 minutes to restore under Incremental (6 sets) versus 35 minutes per set under Differential (2 sets), how much faster is the Differential restore?',
    answer: '80 minutes faster (70 minutes vs. 150 minutes total restore time)',
    distractors: [
      '10 minutes slower (35 minutes vs. 25 minutes per individual tape)',
      '50 minutes faster (100 minutes vs. 150 minutes total restore)',
      'Zero time difference because both strategies restore identical file totals',
    ],
    rationale: 'Friday Incremental requires 6 sets × 25 min = 150 minutes, whereas Friday Differential requires 2 sets × 35 min = 70 minutes—saving 150 − 70 = 80 minutes of critical downtime.',
    wrongReasons: [
      'Comparing single-set duration ignores that Incremental must load 6 sequential sets while Differential loads only 2 sets.',
      'Computing 100 minutes for Differential miscalculates 2 × 35 (which is 70 minutes, not 100).',
      'Even when restoring identical final state, mounting and replaying four extra sequential Incremental sets adds substantial recovery time.',
    ],
    mathCheck: () => {
      const incMin = backupRestoreSets(5, 'incremental') * 25;
      const diffMin = backupRestoreSets(5, 'differential') * 35;
      if (incMin !== 150 || diffMin !== 70 || (incMin - diffMin) !== 80) throw new Error('Restore 150-70=80m mismatch');
    },
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'What does the widely audited "3-2-1" backup resilience rule require for critical enterprise datasets?',
    answer: 'At least 3 copies across 2 different media types with 1 copy stored offsite',
    distractors: [
      '3 daily emails, 2 local hard drives in one rack, and 1 paper printout',
      '3 annual audits, 2 database administrators, and 1 shared admin password',
      '3 encryption algorithms, 2 firewalls, and 1 monthly reboot schedule',
    ],
    rationale: 'The 3-2-1 strategy guards against single-point device, media, and site failures by maintaining >=3 copies across >=2 distinct storage media with >=1 geographically separated offsite copy (plus an immutable/air-gapped copy against ransomware).',
    wrongReasons: [
      'Storing two copies in the same physical rack fails site-level disaster resilience if fire or flood destroys the server room.',
      'Audit counts, DBA headcount, and shared credentials are unrelated to physical and logical backup copy redundancy.',
      'Triple encryption and monthly reboots do not establish multi-media offsite backup redundancy when evaluating full, incremental, and differential restoration speed and risk.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'During a ransomware readiness audit, the auditor observes that production domain administrators hold full delete permissions over the cloud backup storage bucket. What critical control enhancement is needed?',
    answer: 'Isolate backups in a separate account with WORM locks and dual-party approval',
    distractors: [
      'Grant every developer read-write permissions to the backup bucket for speed',
      'Store unencrypted backups on the same local file share as live databases',
      'Switch from daily backups to once-a-year archives to lower cloud spend',
    ],
    rationale: 'Modern ransomware specifically targets online backups using stolen domain admin credentials; separating backup vaults into an isolated security account with Write-Once-Read-Many (WORM) immutability prevents attackers from wiping recovery points.',
    wrongReasons: [
      'Widening write access to developers increases the number of compromised accounts capable of destroying enterprise backups.',
      'Keeping unencrypted copies on live production shares ensures ransomware encrypts both production and backups simultaneously.',
      'Backing up once a year creates catastrophic data-loss exposure violating every realistic Recovery Point Objective.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What major operational vulnerability makes a long weekly Incremental backup chain riskier during disaster recovery than a Differential backup chain?',
    answer: 'One corrupted mid-week tape or file breaks the sequence and blocks restoring later days',
    distractors: [
      'Incremental backups require more nightly storage capacity than full backups',
      'Incremental backups run slower every night than full server image copies',
      'Incremental backups cannot be encrypted before transport to offsite vaults',
    ],
    rationale: 'Because every Incremental depends sequentially on all preceding Incrementals back to the last Full, a single unreadable Wednesday backup breaks the chain and prevents clean restoration of Thursday or Friday changes.',
    wrongReasons: [
      'Incremental backups actually consume the *least* nightly storage capacity of all three modes when evaluating full, incremental, and differential restoration speed and risk.',
      'Incremental backups execute the *fastest* nightly backup window because they copy only single-day deltas to verify ransomware-resistant immutability and reliable backup recoverability.',
      'Incremental files support full AES-256 encryption in transit and at rest just like Full or Differential backups.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'When auditing physical offsite backup tape vaulting for a regional bank, which safeguard is most important to verify regarding the vault’s location and security?',
    answer: 'Outside the primary disaster radius with strong encryption and climate controls',
    distractors: [
      'Located inside the basement directly beneath the primary server room',
      'Kept in the IT manager’s personal car trunk for rapid evening access',
      'Stored completely unencrypted inside an unlocked neighborhood storage shed',
    ],
    rationale: 'Effective offsite vaulting requires physical separation far enough away to avoid regional floods, fires, or grid blackouts, paired with strong AES encryption, climate control, and strict chain-of-custody access logs.',
    wrongReasons: [
      'Placing backup media in the same building basement exposes primary servers and backups to the exact same fire or flood event.',
      'Transporting enterprise backups inside an employee’s personal vehicle creates extreme theft, temperature, and confidentiality exposure.',
      'Unencrypted media in an unlocked facility invites catastrophic data breach and physical media degradation when evaluating full, incremental, and differential restoration speed and risk.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'An IS auditor verifies that all offsite database backups are strongly encrypted with AES-256, yet discovers the sole copy of the KMS master decryption key is stored exclusively inside the primary datacenter HSM. What flaw exists?',
    answer: 'A main-site catastrophe wipes the wrapping key, leaving offsite archives unreadable',
    distractors: [
      'AES-256 encryption is too weak to protect relational database files',
      'Storing decryption keys locally eliminates the need for offsite tape rotation',
      'Offsite backups automatically decrypt themselves during declared disasters',
    ],
    rationale: 'Backup encryption fails recovery if decryption keys are lost alongside the primary site; key material must be securely escrowed, replicated, or split-custody backed up independently at a separate resilient location.',
    wrongReasons: [
      'AES-256 is an authoritative strong symmetric cipher; the audit defect here is single-point-of-failure key availability, not algorithm weakness.',
      'Offsite rotation remains mandatory, and key backup must accompany media resilience rather than replace it.',
      'Cryptographic backups never auto-decrypt without valid key material; losing the key renders backups equivalent to random noise.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Which traditional three-generation backup archive scheme cycles daily, weekly, and monthly tape sets to balance historical retention depth with media efficiency?',
    answer: 'Grandfather-Father-Son (GFS) rotation',
    distractors: [
      'Round-robin DNS load balancing',
      'Mod-10 check-digit transposition',
      'Waterfall sequential phase gating',
    ],
    rationale: 'Grandfather-Father-Son (GFS) rotation systematically retains daily, weekly, and monthly/annual backup generations—limiting media wear while ensuring historical point-in-time recovery.',
    wrongReasons: [
      'Round-robin DNS distributes incoming web requests across IP addresses rather than managing backup retention generations.',
      'Mod-10 check digits validate data-entry account numbers rather than rotating archival backup media to verify ransomware-resistant immutability and reliable backup recoverability.',
      'Waterfall phase gating structures sequential software development rather than operational backup retention schedules under 3-2-1-1 backup architecture, offsite vaulting, and restore-testing audits.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Why should an IS auditor check whether a financial institution uses "Electronic Vaulting" or "Remote Journaling" rather than relying solely on nightly physical tape couriers?',
    answer: 'Streams logs or snapshots offsite in near real time, slashing RPO sharply',
    distractors: [
      'Eliminates the need for network encryption or telecom bandwidth',
      'Replaces every database administrator with automated tape robots',
      'Guarantees zero cloud infrastructure expenses across all regions',
    ],
    rationale: 'Electronic Vaulting (streaming batch backups over WAN) and Remote Journaling (streaming continuous transaction logs offsite) drastically shrink the Recovery Point Objective compared to 24-hour physical courier pickups.',
    wrongReasons: [
      'Electronic replication depends heavily on encrypted high-reliability WAN links rather than eliminating telecom or encryption controls.',
      'Database administrators remain vital for schema governance, tuning, and recovery verification under electronic replication under 3-2-1-1 backup architecture, offsite vaulting, and restore-testing audits.',
      'Continuous remote replication requires dedicated network bandwidth and secondary cloud/storage capacity rather than being free.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A backup administrator switches from Sunday Full + nightly Incrementals to Sunday Full + nightly Differentials to speed up recovery. What operational trade-off should the auditor verify capacity planning accounted for?',
    answer: 'Longer daily copy windows and growing storage consumption later in the week',
    distractors: [
      'Higher risk of broken multi-day sequential restore chains on Friday',
      'Mandatory complete elimination of offsite encryption requirements',
      'Inability to restore files modified earlier in the same week',
    ],
    rationale: 'Because Differential backups repeatedly capture every file modified since Sunday’s Full, each successive night’s backup grows larger and takes longer to write—requiring adequate backup-window time and storage headroom.',
    wrongReasons: [
      'Differential backups actually *eliminate* fragile multi-day restore chains because every restore needs only two sets.',
      'Encryption requirements apply equally across Full, Incremental, and Differential archives when evaluating full, incremental, and differential restoration speed and risk.',
      'Differential backups specifically preserve all modifications since the last Full, making earlier-week files directly restorable.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'When an organization retires old magnetic backup tapes containing historical customer tax records, which disposal control must an IS auditor confirm before recycling or discarding the media?',
    answer: 'Degaussing, physical shredding, or cryptographic erasure with signed destruction certificates',
    distractors: [
      'Quickly relabeling the tape sticker and placing it in regular office trash',
      'Formatting only the file directory header before donating tapes to schools',
      'Leaving retired tapes stacked indefinitely inside an unlocked hallway closet',
    ],
    rationale: 'Backup media retain vast historical PII/financial archives; permanent sanitization (degaussing, shredding, or verified crypto-shredding) documented by formal destruction certificates prevents data-remanence breaches.',
    wrongReasons: [
      'Tossing intact magnetic tapes into ordinary trash enables trivial dumpster-diving recovery of sensitive tax archives.',
      'Quick directory formatting leaves raw data tracks completely intact and recoverable using basic forensic tools.',
      'Accumulating obsolete unguarded media in hallways invites physical theft and violates record disposal policies under 3-2-1-1 backup architecture, offsite vaulting, and restore-testing audits.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'How many fewer backup sets must be mounted on Friday night (after a Sunday Full) under a Differential scheme compared to an Incremental scheme?',
    answer: '4 fewer backup sets (2 sets vs. 6 sets)',
    distractors: [
      '2 fewer backup sets (2 sets vs. 4 sets)',
      '5 fewer backup sets (1 set vs. 6 sets)',
      '3 fewer backup sets (3 sets vs. 6 sets)',
    ],
    rationale: 'On Friday (5 days after Sunday Full), Incremental requires 1 + 5 = 6 sets whereas Differential requires 2 sets (Sunday Full + Friday Diff), saving 6 − 2 = 4 backup sets.',
    wrongReasons: [
      'Counting 4 sets for Friday Incremental overlooks two days of the Monday-through-Friday chain to verify ransomware-resistant immutability and reliable backup recoverability.',
      'Differential still needs Sunday’s Full plus Friday’s Differential (2 sets total), not a single standalone set.',
      'Differential never needs 3 sets on Friday because Friday’s Differential already supersedes Monday through Thursday.',
    ],
    mathCheck: () => {
      if (backupRestoreSets(5, 'incremental') - backupRestoreSets(5, 'differential') !== 4) {
        throw new Error('Fri inc-diff delta 4 mismatch');
      }
    },
  },

  // ==================== DOMAIN 3: TOPIC 3.5 — Business Continuity & Disaster Recovery Audits: BIA, Metrics, Sites & Tests (15 items) ====================
  {
    unit: 3, topicId: '3.5', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'What is the very first foundational activity an enterprise must complete before designing recovery sites, backup schedules, or formal continuity plans?',
    answer: 'Business Impact Analysis (BIA)',
    distractors: [
      'Unannounced full-interruption failover test',
      'Procurement of duplicate hot-site servers',
      'Signing an informal peer reciprocal pact',
    ],
    rationale: 'The Business Impact Analysis identifies mission-critical processes, quantifies financial and regulatory downtime impacts, and establishes authoritative MTD, RTO, WRT, and RPO targets that drive all BCDR investments.',
    wrongReasons: [
      'Executing a full-interruption test without first knowing process priorities and recovery plans invites severe unguided outages.',
      'Buying expensive hot-site infrastructure before establishing RTO/RPO requirements risks massive overspending or misallocated coverage when verifying RTO, WRT, MTD, and RPO alignment across recovery sites.',
      'Reciprocal agreements are unreliable and cannot be evaluated without first knowing exact BIA capacity and downtime thresholds.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A BIA sets Maximum Tolerable Downtime (MTD) at 8 hours for an online claims engine. The proposed disaster recovery plan yields an RTO of 7 hours and a Work Recovery Time (WRT) of 2 hours. What should the IS auditor conclude?',
    answer: 'Plan fails BIA requirements because RTO + WRT (9 hours) exceeds MTD (8 hours)',
    distractors: [
      'Plan passes BIA requirements because RTO (7 hours) stays below MTD (8 hours)',
      'Plan passes BIA requirements because WRT applies only to non-critical systems',
      'Plan passes BIA requirements once RPO is shortened to 30 minutes',
    ],
    rationale: 'Business continuity requires RTO + WRT <= MTD; here 7h (technical restore) + 2h (data validation and backlog catch-up) = 9 hours, breaching the 8-hour MTD by 1 full hour.',
    wrongReasons: [
      'Evaluating RTO alone overlooks Work Recovery Time—the system is not usable by the business until data integrity and backlog verification finish.',
      'WRT is essential precisely for critical transaction engines where post-restore reconciliation is mandatory before resuming live operations.',
      'Shortening RPO reduces maximum data loss but does not solve a 1-hour downtime overshoot above MTD.',
    ],
    mathCheck: () => {
      if (bcdrMeetsMtd(7, 2, 8) !== false) throw new Error('BCDR 7+2>8 breach mismatch');
    },
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A high-volume card gateway processes 200 transactions per minute and specifies a Recovery Point Objective (RPO) of 5 minutes. What is the maximum number of transactions that could be lost in an unexpected crash?',
    answer: '1,000 transactions',
    distractors: [
      '200 transactions',
      '500 transactions',
      '2,000 transactions',
    ],
    rationale: 'Maximum tolerable transaction loss equals RPO duration multiplied by transaction velocity: 5 minutes × 200 transactions/minute = 1,000 transactions.',
    wrongReasons: [
      'Two hundred transactions corresponds only to a 1-minute RPO rather than a 5-minute window during progressive continuity testing and failback readiness audits.',
      'Five hundred transactions understates the exposure by half (representing a 2.5-minute gap) under BIA-driven Business Continuity and Disaster Recovery assurance standards.',
      'Two thousand transactions corresponds to a 10-minute RPO rather than 5 minutes when verifying RTO, WRT, MTD, and RPO alignment across recovery sites.',
    ],
    mathCheck: () => {
      if (rpoDataLoss(5, 200) !== 1000) throw new Error('RPO 5*200=1000 mismatch');
    },
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Which disaster recovery metric defines the maximum age of data an enterprise can afford to lose during a disruption, directly governing backup and replication frequency?',
    answer: 'Recovery Point Objective (RPO)',
    distractors: [
      'Recovery Time Objective (RTO)',
      'Maximum Tolerable Downtime (MTD)',
      'Mean Time Between Failures (MTBF)',
    ],
    rationale: 'Recovery Point Objective (RPO) looks backward in time to establish the maximum tolerable data-loss gap (e.g., 15 minutes or zero via synchronous mirroring), directly dictating backup/replication cadence.',
    wrongReasons: [
      'Recovery Time Objective looks forward to specify how quickly IT infrastructure must be brought back online after disruption.',
      'Maximum Tolerable Downtime sets the ceiling on total outage duration (RTO + WRT) before permanent business damage occurs.',
      'Mean Time Between Failures measures average hardware reliability intervals rather than acceptable transaction data loss.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A financial trading desk sets an RTO of 1 hour and RPO of near-zero minutes. Which alternate recovery site tier satisfies these aggressive objectives?',
    answer: 'Hot site (or active-active multi-region cloud replication)',
    distractors: [
      'Cold site empty conditioned shell',
      'Warm site relying on weekly mailed backup tapes',
      'Informal reciprocal agreement with a local competitor',
    ],
    rationale: 'Only a fully equipped Hot Site (or live active-active Cloud DRaaS) with real-time synchronized data mirroring can achieve near-zero RPO and sub-hour RTO cutover.',
    wrongReasons: [
      'A Cold Site contains only power, HVAC, and raised floors without servers or data, requiring days or weeks to procure and build.',
      'A Warm Site restoring weekly tapes fails both the 1-hour RTO and near-zero RPO targets dramatically.',
      'Reciprocal agreements suffer from capacity conflicts, configuration drift, and unenforceability, making them unsuitable for sub-hour trading recovery.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'During a BCDR audit, management presents a signed Reciprocal Agreement with a neighboring accounting firm five miles away as its sole disaster recovery strategy. What major risks must the auditor report?',
    answer: 'Shared hazard zone, scarce spare capacity, hardware drift, and weak enforceability',
    distractors: [
      'Excessive recurring monthly rental expense exceeding a dedicated hot site',
      'Inability of the peer firm to read public marketing brochures',
      'Violation of database Third Normal Form normalization standards',
    ],
    rationale: 'Reciprocal pacts fail routinely during real crises: a regional flood or power outage hits both firms five miles apart, neither firm keeps spare production capacity idle, software stacks diverge, and legal enforcement is weak.',
    wrongReasons: [
      'Reciprocal agreements are chosen precisely because they appear cheap—not because they cost more than dedicated hot sites.',
      'Marketing brochures have zero connection to technical disaster recovery viability under BIA-driven Business Continuity and Disaster Recovery assurance standards.',
      'Database normalization governs table schema design rather than inter-company continuity facility agreements when verifying RTO, WRT, MTD, and RPO alignment across recovery sites.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'How does a Warm Site differ from a Cold Site when evaluating disaster recovery facility contracts?',
    answer: 'Warm site has power, comms, and pre-installed servers awaiting data restore; cold site is an empty shell',
    distractors: [
      'Warm site maintains live real-time mirrored data; cold site runs active-active clusters',
      'Warm site is an empty warehouse; cold site has pre-loaded live databases',
      'Warm site is located inside the primary server room; cold site sits in another country',
    ],
    rationale: 'A Warm Site provides conditioned space, telecommunications, and partially or fully configured compute hardware requiring backup data restoration (hours to days), whereas a Cold Site supplies only an empty facility needing full hardware delivery and setup (weeks).',
    wrongReasons: [
      'Live real-time mirrored data and active-active clusters describe a Hot Site or mirrored cloud tier rather than Warm or Cold sites.',
      'Reversing Warm and Cold misstates basic site tiers—Cold sites are empty shells lacking servers and live databases.',
      'Neither Warm nor Cold sites should sit inside the primary facility because any recovery site must be outside the primary disaster radius.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'An IS auditor reviews a company’s disaster recovery testing roadmap. Management wants to prove alternate-site systems can actually process real transactions, yet cannot risk disrupting live customer billing. Which test tier should be selected?',
    answer: 'Parallel exercise running standby servers alongside uninterrupted production',
    distractors: [
      'Full-interruption test powering off the primary datacenter mid-day',
      'Desk-based checklist review distributing binders via email',
      'Conference-room tabletop verbal walkthrough without powering on servers',
    ],
    rationale: 'A Parallel Test brings up alternate-site systems and processes real or mirrored historical transactions to verify outputs without shutting down primary operations—delivering high realism with zero live outage risk.',
    wrongReasons: [
      'Full-interruption shuts down primary production and carries extreme outage risk if unexpected failover defects emerge.',
      'Checklist reviews verify binder currency on paper without testing whether recovery servers or backups actually run.',
      'Tabletop exercises test team communication and roles verbally in a room rather than proving live technical transaction processing.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A core ERP module has an MTD of 12 hours and a verified Work Recovery Time (WRT) of 3 hours. What is the maximum allowable Recovery Time Objective (RTO) the IT infrastructure team can commit to?',
    answer: '9 hours',
    distractors: [
      '12 hours',
      '15 hours',
      '3 hours',
    ],
    rationale: 'Since RTO + WRT <= MTD, maximum allowable RTO = MTD − WRT = 12 hours − 3 hours = 9 hours to leave the mandatory 3-hour window for business data validation and cutover.',
    wrongReasons: [
      'Setting RTO equal to the full 12-hour MTD leaves zero hours for Work Recovery Time, pushing actual business resumption to 15 hours.',
      'Adding 12 + 3 = 15 hours exceeds MTD by 3 hours and causes unacceptable business harm under BIA-driven Business Continuity and Disaster Recovery assurance standards.',
      'Restricting RTO to 3 hours confuses Work Recovery Time with the remaining 9-hour technical recovery budget.',
    ],
    mathCheck: () => {
      if ((12 - 3) !== 9 || bcdrMeetsMtd(9, 3, 12) !== true) throw new Error('Max RTO 12-3=9 mismatch');
    },
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Why must a Business Continuity Plan (BCP) be reviewed and updated whenever major application upgrades, cloud migrations, or key personnel changes occur—not merely once every three years?',
    answer: 'Stale call trees, IP routes, and server maps cause failover scripts to break',
    distractors: [
      'BCP paper binders degrade physically if untouched for twelve months',
      'Updating BCP documents eliminates the need to maintain offsite data backups',
      'Regulatory agencies ban updating recovery plans more than once per decade',
    ],
    rationale: 'Integrating BCP/DRP updates directly into Change Management ensures recovery runbooks, vendor contacts, network routes, and system dependencies stay synchronized with live production reality.',
    wrongReasons: [
      'The risk is operational obsolescence of technical configs and call trees rather than physical paper wear.',
      'Current recovery documentation directs how to restore backups cleanly rather than replacing backups themselves when verifying RTO, WRT, MTD, and RPO alignment across recovery sites.',
      'Auditors and regulators mandate frequent, change-triggered BCP updates and annual testing rather than decade-long freezes.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What is the absolute #1 priority in every enterprise Business Continuity and Emergency Response Plan when a severe physical disaster (such as a fire or earthquake) strikes an occupied facility?',
    answer: 'Human life safety and orderly personnel evacuation',
    distractors: [
      'Carrying database servers out of the burning datacenter first',
      'Printing hard-copy general ledger trial balances before exiting',
      'Notifying commercial insurance brokers prior to pulling fire alarms',
    ],
    rationale: 'Protecting human life and ensuring safe evacuation always supersede hardware, data, and financial recovery in every authoritative continuity standard and audit criterion.',
    wrongReasons: [
      'Attempting to rescue physical servers during a fire endangers human lives when offsite backups exist specifically to replace destroyed hardware.',
      'Delaying evacuation to print accounting reports violates emergency life-safety rules during progressive continuity testing and failback readiness audits.',
      'Evacuation and emergency services dispatch always take absolute precedence over administrative insurance notifications under BIA-driven Business Continuity and Disaster Recovery assurance standards.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An organization requires an RPO of 15 minutes across a 24-hour trading day using periodic automated storage snapshots. At minimum, how many snapshots must execute per 24-hour day?',
    answer: '96 snapshots per day',
    distractors: [
      '24 snapshots per day',
      '48 snapshots per day',
      '72 snapshots per day',
    ],
    rationale: 'A 24-hour day contains 1,440 minutes; dividing 1,440 minutes by a 15-minute RPO interval equals 96 snapshots per day (4 per hour × 24 hours).',
    wrongReasons: [
      'Twenty-four snapshots per day runs once per hour, producing a 60-minute RPO four times wider than allowed.',
      'Forty-eight snapshots per day executes every 30 minutes, double the permitted 15-minute data-loss ceiling under BIA-driven Business Continuity and Disaster Recovery assurance standards.',
      'Seventy-two snapshots per day runs every 20 minutes, breaching the 15-minute RPO target when verifying RTO, WRT, MTD, and RPO alignment across recovery sites.',
    ],
    mathCheck: () => {
      if ((24 * 60) / 15 !== 96) throw new Error('RPO 15m -> 96 snapshots mismatch');
    },
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'During a disaster recovery audit, an auditor verifies that a company has stored copies of its Business Continuity Plan exclusively on the corporate intranet server inside headquarters. What critical flaw should be cited?',
    answer: 'A main-site crisis blocks staff from reaching the emergency runbooks required',
    distractors: [
      'Storing electronic plans violates environmental paper-reduction policies',
      'Intranet plans automatically force the company to purchase a Cold Site',
      'Hosting plans internally prevents updating employee phone extensions',
    ],
    rationale: 'BCP/DRP runbooks and emergency call trees must be stored in resilient offsite cloud portals, mobile offline apps, and secured offsite hard copies so teams can reach them even when primary headquarters infrastructure is destroyed.',
    wrongReasons: [
      'The audit flaw is single-point unavailability during an outage rather than paper-reduction sustainability preferences under BIA-driven Business Continuity and Disaster Recovery assurance standards.',
      'Plan storage placement affects crisis accessibility rather than dictating Warm versus Cold recovery site contracts.',
      'Internal intranets are easy to edit during normal days, yet completely unreachable when headquarters loses power or burns down.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'After a disaster forces operations onto a secondary recovery facility for two weeks, which often-overlooked continuity phase must the IS auditor verify is formally planned and tested?',
    answer: 'Failback (orderly return and resync to the primary site)',
    distractors: [
      'Initial feasibility business case ROI estimation',
      'Early user interface alpha prototype sketching',
      'Permanent deletion of all primary facility network diagrams',
    ],
    rationale: 'Moving back from the recovery site to the rebuilt primary datacenter ("Failback") carries high risk of data overwrite, split-brain writes, and downtime unless planned, reconciled, and tested just as rigorously as initial failover.',
    wrongReasons: [
      'Feasibility ROI estimation happens before acquiring software rather than returning from a live disaster site.',
      'Alpha prototyping occurs during software development rather than operational disaster recovery failback during progressive continuity testing and failback readiness audits.',
      'Primary network diagrams are needed to rebuild and reconnect the restored main facility rather than deleted.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'cisa-p3-operations-business-resilience', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What is the primary audit benefit of evaluating a "Supply-Chain / Critical Vendor Continuity" section inside an enterprise Business Continuity Plan?',
    answer: 'Ensures outages at key SaaS, telecom, or logistics partners do not cripple internal recovery',
    distractors: [
      'Eliminates the need to test internal corporate database backup restores',
      'Transfers internal employee evacuation duties onto outside telecom carriers',
      'Guarantees zero price increases from cloud hosting vendors for ten years',
    ],
    rationale: 'Enterprise operations depend heavily on external ISPs, payment processors, and SaaS clouds; auditing vendor resilience, redundant telecom carriers, and alternate suppliers prevents external single points of failure.',
    wrongReasons: [
      'Auditing vendor resilience complements—and never substitutes for—testing internal corporate backup restoration during progressive continuity testing and failback readiness audits.',
      'Employee life-safety evacuation at corporate buildings remains the employer’s direct responsibility under BIA-driven Business Continuity and Disaster Recovery assurance standards.',
      'Continuity planning verifies operational recovery readiness rather than locking decade-long commercial pricing when verifying RTO, WRT, MTD, and RPO alignment across recovery sites.',
    ],
  },

  // ==================== DOMAIN 4: TOPIC 4.1 — Asset Classification, Ownership, Privacy (GDPR/HIPAA/PCI-DSS) & Record Retention (15 items) ====================
  {
    unit: 4, topicId: '4.1', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'In an information governance audit, how should the IS auditor distinguish the responsibilities of a Data Owner from those of a Data Custodian?',
    answer: 'Data Owner is a business executive setting classification and access rules; Custodian is IT implementing controls',
    distractors: [
      'Data Owner is the database administrator writing SQL backups; Custodian is the external auditor',
      'Data Owner installs physical server racks; Custodian decides corporate data privacy strategy',
      'Data Owner manages office badges; Custodian sets legal retention limits across all nations',
    ],
    rationale: 'Senior business leaders act as Data Owners—classifying assets, defining business access policies, approving entitlements, and accepting risk—while IT/DBA staff act as Data Custodians implementing technical backups, encryption, and ACLs.',
    wrongReasons: [
      'Assigning Data Ownership to the DBA reverses governance roles because technical staff lack business authority over policy and risk acceptance.',
      'Physical rack installation is a facility/IT operational duty rather than executive business data ownership when auditing GDPR, HIPAA, PCI-DSS compliance, and Legal Hold precedence.',
      'Badge administration and global legal retention strategy are misaligned with the canonical business-owner versus IT-custodian split.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'What is the primary risk-management objective of formal Information Asset Classification across an enterprise?',
    answer: 'Apply proportionate security safeguards aligned with data sensitivity and business criticality',
    distractors: [
      'Encrypt every public press release with expensive dedicated hardware security modules',
      'Grant every corporate employee uniform unrestricted read access across all databases',
      'Eliminate the need for periodic logical user access recertification reviews',
    ],
    rationale: 'Classification tiers (Public, Internal, Confidential, Restricted) ensure finite security funding protects crown-jewel regulated assets rigorously without over-spending on public marketing pages.',
    wrongReasons: [
      'Applying top-tier HSM encryption to public press releases wastes budget—the exact inefficiency classification prevents when auditing GDPR, HIPAA, PCI-DSS compliance, and Legal Hold precedence.',
      'Uniform unrestricted read access violates need-to-know and least privilege rather than enforcing sensitivity tiers to enforce proportionate asset protection and defensible media disposal.',
      'Classification guides access rules and operates alongside—not in place of—periodic user access recertification under information classification, Data Owner accountability, and privacy audits.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'While auditing a retail merchant’s e-commerce checkout server for PCI-DSS compliance, the auditor finds encrypted 3-digit card verification values (CVV/CVC) logged inside transaction troubleshooting tables. What audit finding applies?',
    answer: 'Strict PCI-DSS violation because post-authorization CVV/CVC storage is barred even scrambled',
    distractors: [
      'Compliant practice because encrypting CVV codes inside debug logs satisfies PCI-DSS',
      'Minor informational note permitted whenever logs are purged annually',
      'Acceptable control provided the merchant hosts servers on a public cloud provider',
    ],
    rationale: 'PCI-DSS strictly forbids storing Sensitive Authentication Data—including full magnetic-stripe track data, PIN blocks, and CVV/CVC codes—after payment authorization, even if encrypted.',
    wrongReasons: [
      'Encryption protects Primary Account Numbers (PANs) at rest, yet never legalizes post-authorization storage of CVV/CVC authentication codes.',
      'Annual log purging leaves prohibited authentication codes exposed for up to twelve months, violating immediate post-authorization prohibition.',
      'Hosting workloads on a certified cloud provider never exempts the merchant’s own checkout software from PCI-DSS data-storage bans.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'During a privacy compliance audit under GDPR, a SaaS HR application collects employees’ personal religious affiliations and blood types "just in case marketing ever wants demographics." Which core privacy principle is violated?',
    answer: 'Data minimization and purpose limitation',
    distractors: [
      'Physical environmental HVAC temperature balancing',
      'Asymmetric key exchange forward secrecy',
      'Batch record count hash reconciliation',
    ],
    rationale: 'GDPR mandates collecting only personal data adequate, relevant, and strictly necessary for a specified, explicit, and legitimate purpose—making speculative collection of sensitive special-category attributes unlawful.',
    wrongReasons: [
      'HVAC humidity and temperature balancing govern physical datacenter hardware rather than lawful personal data collection.',
      'Forward secrecy protects encrypted network sessions rather than curbing unnecessary HR collection of sensitive attributes.',
      'Batch record reconciliation verifies file completeness rather than enforcing legal data-minimization boundaries to enforce proportionate asset protection and defensible media disposal.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An automated storage lifecycle job is scheduled to purge 7-year-old customer claim emails tonight, but corporate legal counsel issues a formal subpoena notice covering those exact accounts. What must occur immediately?',
    answer: 'Enforce a Legal Hold suspending automated deletion until attorneys formally lift the hold',
    distractors: [
      'Allow the automated purge to finish tonight to reduce legal discovery costs',
      'Delete half the emails selectively to keep remaining archives smaller',
      'Ignore the subpoena notice until the next quarterly IT steering meeting',
    ],
    rationale: 'A Legal Hold legally supersedes routine retention and disposal schedules; allowing scheduled deletion after receiving litigation notice constitutes spoliation of evidence carrying severe court sanctions.',
    wrongReasons: [
      'Permitting scheduled deletion during active litigation constitutes unlawful evidence spoliation and triggers adverse court rulings or fines.',
      'Selectively erasing subpoenaed records compounds spoliation into deliberate obstruction of justice to enforce proportionate asset protection and defensible media disposal.',
      'Waiting months until a quarterly steering meeting allows tonight’s automated script to permanently destroy subpoenaed evidence.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Before a U.S. hospital uploads electronic Protected Health Information (ePHI) into a third-party cloud analytics platform, what mandatory HIPAA legal contract must the IS auditor verify is signed?',
    answer: 'Business Associate Agreement (BAA)',
    distractors: [
      'Software Source-Code Escrow Rider',
      'Informal Reciprocal Site Letter',
      'General Marketing Co-Branding Contract',
    ],
    rationale: 'HIPAA mandates executing a binding Business Associate Agreement (BAA) with any third-party vendor creating, receiving, maintaining, or transmitting ePHI on behalf of a covered entity prior to data transfer.',
    wrongReasons: [
      'Source-code escrow protects proprietary software continuity against vendor insolvency rather than fulfilling HIPAA ePHI legal duties.',
      'Reciprocal site letters address mutual disaster recovery facility sharing rather than statutory healthcare privacy obligations.',
      'Marketing co-branding contracts govern promotional partnerships rather than legally binding ePHI safeguard responsibilities when auditing GDPR, HIPAA, PCI-DSS compliance, and Legal Hold precedence.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Why does an IS auditor flag "indefinite retention of all customer records forever" as a serious privacy and risk deficiency rather than a safe best practice?',
    answer: 'Violates storage limitation laws and magnifies breach liability and discovery costs',
    distractors: [
      'Prevents relational databases from executing basic SQL SELECT queries',
      'Forces the company to abandon offsite encrypted backup vaulting',
      'Eliminates the legal right of business owners to classify data assets',
    ],
    rationale: 'Holding obsolete personal records past statutory and business needs breaches GDPR Storage Limitation principles, expands the blast radius of any future data breach, and inflates eDiscovery and storage expenses.',
    wrongReasons: [
      'Relational databases can query large tables using indexes; the core audit flaw is regulatory non-compliance and unnecessary breach exposure.',
      'Retention limits define when expired records must be disposed securely across both live stores and backups rather than ending backup vaulting.',
      'Data Owners retain full classification authority and must pair every classification tier with explicit retention and disposal rules.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'When an enterprise plans to launch a new AI biometric surveillance system profiling EU citizens at scale, which GDPR preventive privacy evaluation must the auditor verify was completed prior to deployment?',
    answer: 'Data Protection Impact Assessment (DPIA)',
    distractors: [
      'Simple payback capital ROI sheet',
      'Database Third Normal Form checklist',
      'Annual UPS battery load test log',
    ],
    rationale: 'GDPR Article 35 requires completing a Data Protection Impact Assessment (DPIA) before initiating high-risk processing—specifically large-scale profiling, automated decision-making, or biometric/special-category monitoring.',
    wrongReasons: [
      'Payback ROI sheets evaluate financial capital recovery rather than safeguarding fundamental rights and freedoms of data subjects.',
      'Database normalization reviews eliminate table redundancy rather than assessing high-risk privacy profiling exposure to enforce proportionate asset protection and defensible media disposal.',
      'UPS battery load tests verify physical power continuity rather than statutory privacy risk assessments under information classification, Data Owner accountability, and privacy audits.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An IS auditor reviews a multinational retailer’s customer database that replaces real names with reversible internal customer tokens (`CUST_8821`), storing the lookup table in an adjacent schema. Management claims the dataset is now "anonymized" and outside GDPR. How should the auditor respond?',
    answer: 'Linked lookup mapping is pseudonymization, which remains regulated personal data under EU law',
    distractors: [
      'Confirm the dataset is fully anonymous and exempt from all breach reporting rules',
      'Recommend deleting the lookup table without consulting legal or business owners',
      'Approve transferring the dataset publicly onto open internet repositories',
    ],
    rationale: 'Because the retailer holds additional mapping information enabling re-identification, the dataset is pseudonymized—a strong security safeguard under GDPR, yet still legally personal data subject to privacy obligations.',
    wrongReasons: [
      'True anonymization must be irreversible so no party can re-identify individuals; reversible tokens do not exit GDPR scope.',
      'Unilaterally deleting business lookup keys could break live customer operations and exceeds independent audit authority.',
      'Publishing pseudonymized personal records openly would trigger a major reportable privacy breach when auditing GDPR, HIPAA, PCI-DSS compliance, and Legal Hold precedence.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Which technical control prevents sensitive internal files labeled "Restricted" from being emailed externally, copied to USB drives, or uploaded to unauthorized personal cloud storage?',
    answer: 'Data Loss Prevention (DLP) across network, endpoint, and disk',
    distractors: [
      'Static check-digit input verification on vendor invoices',
      'Grandfather-Father-Son backup tape rotation schedules',
      'Pre-action dry-pipe datacenter fire suppression valves',
    ],
    rationale: 'DLP inspects content, metadata, and classification labels across data in motion (network/email), data in use (endpoints/USB), and data at rest (storage) to detect and block unauthorized exfiltration.',
    wrongReasons: [
      'Check digits detect numeric entry typos rather than blocking outbound file transfers to personal cloud drives.',
      'Backup tape rotation preserves historical recovery copies rather than preventing outbound employee data leaks when auditing GDPR, HIPAA, PCI-DSS compliance, and Legal Hold precedence.',
      'Fire suppression hardware protects physical facilities rather than controlling electronic document exfiltration to enforce proportionate asset protection and defensible media disposal.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A retired corporate SSD containing confidential HR payroll tables is scheduled for resale. Why does an IS auditor reject simple file deletion or basic quick-formatting as inadequate sanitization?',
    answer: 'Deleted pointers leave flash blocks readable; crypto-shred or physically shred',
    distractors: [
      'Quick formatting physically shatters solid-state drive memory chips',
      'Operating systems automatically send formatted drive contents to regulators',
      'Reselling blank drives violates database ACID Atomicity rules',
    ],
    rationale: 'Standard OS deletion and quick formatting erase only directory indexes—and SSD wear-leveling complicates magnetic overwriting—making verified hardware cryptographic erasure (crypto-shredding) or physical shredding mandatory.',
    wrongReasons: [
      'Quick formatting is purely a logical metadata reset and never physically destroys flash memory chips.',
      'Operating systems do not transmit formatted disk images to external regulators; the risk is forensic data remanence by buyers.',
      'ACID Atomicity governs live database transaction rollbacks rather than end-of-life media disposal sanitization under information classification, Data Owner accountability, and privacy audits.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Under PCI-DSS audits, what is the primary strategic reason merchants isolate payment processing servers inside a tightly segmented Cardholder Data Environment (CDE) and adopt vault Tokenization?',
    answer: 'Minimizes the number of systems in PCI-DSS audit scope and shrinks payment attack surface',
    distractors: [
      'Eliminates the requirement to encrypt card numbers transmitted over the internet',
      'Allows general marketing laptops to connect directly to payment databases',
      'Exempts the merchant permanently from annual security testing',
    ],
    rationale: 'Strict network segmentation and replacing raw PANs with random vault tokens keep general corporate networks out of the CDE, dramatically reducing PCI-DSS audit scope, cost, and breach exposure.',
    wrongReasons: [
      'TLS transport encryption remains mandatory whenever cardholder data traverses public networks regardless of segmentation to enforce proportionate asset protection and defensible media disposal.',
      'Segmentation specifically blocks general corporate workstations from connecting directly into the sensitive CDE under information classification, Data Owner accountability, and privacy audits.',
      'The segmented CDE itself still undergoes rigorous annual PCI-DSS assessment, scanning, and penetration testing when auditing GDPR, HIPAA, PCI-DSS compliance, and Legal Hold precedence.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What is the role of a Data Protection Officer (DPO) audited under GDPR and modern enterprise privacy frameworks?',
    answer: 'Independently monitors compliance, advises on DPIAs, and liaises with regulators',
    distractors: [
      'Writes low-level firewall packet filter scripts for daily network tickets',
      'Serves simultaneously as Chief Marketing Officer running targeted ad tracking',
      'Approves corporate payroll bonuses and vendor hardware pricing bids',
    ],
    rationale: 'The DPO operates independently without conflicting operational mandates, monitoring GDPR compliance, advising on Data Protection Impact Assessments, and acting as primary contact for regulators and data subjects.',
    wrongReasons: [
      'Daily firewall rule scripting is an operational network engineering duty rather than independent statutory privacy oversight.',
      'Combining DPO oversight with Chief Marketing Officer data-monetization targets creates a direct GDPR conflict of interest.',
      'Executive payroll compensation and hardware bid pricing belong to HR and procurement rather than DPO duties.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'During an asset protection audit, the auditor discovers that business units have no formal Data Classification Policy, leaving IT administrators to guess which cloud buckets require encryption and MFA. What root governance risk exists?',
    answer: 'Inconsistent safeguards exposing critical secrets while wasting spend on public files',
    distractors: [
      'IT administrators automatically gain statutory authority as executive Data Owners',
      'Cloud storage buckets refuse to store files lacking classification tags',
      'Audit sampling methods cannot be applied to unclassified file servers',
    ],
    rationale: 'Without clear classification criteria owned by business leadership, custodians cannot prioritize safeguards accurately—resulting in severe misconfigurations on sensitive assets alongside arbitrary over-engineering elsewhere.',
    wrongReasons: [
      'Missing policy never legally converts technical IT custodians into business Data Owners; it merely leaves governance accountability broken.',
      'Cloud storage services happily ingest untagged files, silently amplifying unmonitored security exposure to enforce proportionate asset protection and defensible media disposal.',
      'Auditors can still sample and inspect unclassified buckets—in fact, auditing them quickly exposes unencrypted sensitive data.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'When an organization shares confidential M&A valuation spreadsheets with external investment bankers, which document-centric control persists inside the file to block printing, copying, or viewing after 14 days?',
    answer: 'Information Rights Management (IRM / Enterprise DRM)',
    distractors: [
      'Perimeter router stateless packet filtering',
      'Nightly incremental tape backup compression',
      'Database referential foreign-key indexing',
    ],
    rationale: 'Information Rights Management binds cryptographic usage permissions (no print, no copy, timed expiry, remote revocation) directly to the file so controls stay enforced even after external recipients download it.',
    wrongReasons: [
      'Perimeter routers inspect network packets at corporate boundaries and lose visibility once an authorized recipient downloads a document externally.',
      'Backup tape compression shrinks archival storage size rather than controlling recipient printing or document expiration.',
      'Database foreign keys enforce internal relational table structure rather than external file usage rights when auditing GDPR, HIPAA, PCI-DSS compliance, and Legal Hold precedence.',
    ],
  },

  // ==================== DOMAIN 4: TOPIC 4.2 — Logical Access Controls: IAM, RBAC/ABAC, Least Privilege, MFA, PAM, Recertification & Biometrics (15 items) ====================
  {
    unit: 4, topicId: '4.2', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An IS auditor evaluates a biometric fingerprint scanner tested across 1,500 impostor trials (yielding 3 false accepts) and 500 genuine employee trials (yielding 15 false rejects). What are the scanner’s FAR and FRR?',
    answer: 'FAR = 0.20% and FRR = 3.00%',
    distractors: [
      'FAR = 3.00% and FRR = 0.20%',
      'FAR = 0.60% and FRR = 1.00%',
      'FAR = 2.00% and FRR = 0.30%',
    ],
    rationale: 'FAR = False Accepts / Impostor Attempts = 3 / 1,500 = 0.002 = 0.20%, while FRR = False Rejects / Genuine Attempts = 15 / 500 = 0.03 = 3.00%.',
    wrongReasons: [
      'Reversing 3.00% and 0.20% swaps False Rejection Rate (Type I usability error) with False Acceptance Rate (Type II security error).',
      'Values of 0.60% and 1.00% misdivide the counts against mismatched denominators (dividing 3 by 500 and 15 by 1,500).',
      'Decimal shifts to 2.00% and 0.30% misplace the percentage conversion factor by a power of ten.',
    ],
    mathCheck: () => {
      const r = biometricRates(3, 1500, 15, 500);
      if (r.farPct !== 0.2 || r.frrPct !== 3.0) throw new Error('Bio FAR 0.2 / FRR 3.0 mismatch');
    },
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'In auditing biometric entry to a high-security vault, why is a high False Acceptance Rate (FAR / Type II error) far more dangerous than an elevated False Rejection Rate (FRR / Type I error)?',
    answer: 'FAR admits unauthorized impostors, causing a direct access breach',
    distractors: [
      'FAR merely inconveniences authorized employees with an extra finger scan',
      'FAR reduces electricity usage inside datacenter biometric controllers',
      'FAR prevents enrollment templates from being stored in encrypted memory',
    ],
    rationale: 'False Acceptance (Type II error) permits an unauthorized person to impersonate an authorized user and breach restricted assets, whereas False Rejection (Type I error) creates user friction requiring a retry.',
    wrongReasons: [
      'Inconveniencing legitimate employees with extra retries is the effect of False Rejection Rate (Type I), not False Acceptance Rate.',
      'Biometric error thresholds adjust matching sensitivity rather than reducing facility power consumption to eliminate privilege creep, shared admin accounts, and weak authentication.',
      'FAR measures live matching accuracy against enrolled templates rather than affecting how templates are encrypted at rest.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'When tuning a biometric iris scanner for a nuclear or banking vault, the security engineer tightens the matching sensitivity threshold to cut False Acceptance Rate (FAR) dramatically. What predictable side effect occurs?',
    answer: 'False Rejection Rate (FRR) rises, causing more legitimate staff to retry scans',
    distractors: [
      'Both FAR and FRR drop to zero simultaneously without hardware changes',
      'False Rejection Rate drops proportionally alongside False Acceptance Rate',
      'The device’s inherent Crossover Error Rate (CER) increases automatically',
    ],
    rationale: 'On any given biometric device, FAR and FRR move inversely as sensitivity adjusts: tightening matching rules cuts impostor accepts (lower FAR) at the direct cost of rejecting more valid users (higher FRR).',
    wrongReasons: [
      'Sensitivity tuning shifts along a fixed ROC trade-off curve rather than eliminating both errors simultaneously.',
      'Lowering FAR raises—never lowers—FRR on the same sensor hardware across IAM lifecycle offboarding, PAM, MFA, and biometric accuracy audits.',
      'CER is an intrinsic accuracy characteristic of the biometric hardware/algorithm where the FAR and FRR curves cross, unchanged by threshold tuning.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'An employee transfers from Accounts Receivable to Inventory Control, then two years later moves into IT Operations, retaining all prior system permissions at every stop. What logical access risk has accumulated, and which control fixes it?',
    answer: 'Privilege creep; fixed by periodic entitlement recertification and HR role sync',
    distractors: [
      'Database deadlock; mitigated by adding extra RAID-5 parity hard drives',
      'VM sprawl; mitigated by switching from Differential to Incremental backups',
      'Scope creep; mitigated by lowering audit sampling confidence intervals',
    ],
    rationale: 'Accumulating obsolete entitlements across internal job transfers ("Privilege Creep") violates Least Privilege and creates toxic Segregation of Duties conflicts—caught and removed through HR-driven deprovisioning and periodic manager Access Recertification.',
    wrongReasons: [
      'Database deadlocks are runtime transaction lock cycles unrelated to lingering employee job-transfer entitlements across IAM lifecycle offboarding, PAM, MFA, and biometric accuracy audits.',
      'VM sprawl involves untracked virtual servers rather than accumulated user permissions across role changes when evaluating least privilege, access recertification, and FAR/FRR/CER metrics.',
      'Scope creep refers to unapproved project feature additions rather than excessive employee system privileges to eliminate privilege creep, shared admin accounts, and weak authentication.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which combination constitutes genuine Multi-Factor Authentication (MFA) across two distinct authentication factor categories?',
    answer: 'User password (knowledge) paired with a FIDO2 hardware security key (possession)',
    distractors: [
      'User password paired with a four-digit secret PIN (two knowledge factors)',
      'Mother’s maiden name paired with first pet’s name (two knowledge factors)',
      'Two separate fingerprints scanned from the same hand (two inherence factors)',
    ],
    rationale: 'True MFA combines at least two independent factor categories—Something You Know (password), Something You Have (hardware token/smart card), and Something You Are (biometric)—preventing single-factor compromise.',
    wrongReasons: [
      'A password and a PIN both belong to the Knowledge category, providing two-step single-factor verification rather than true MFA.',
      'Security questions both rely on static Knowledge attributes that are frequently exposed via social media or breaches.',
      'Scanning two fingers relies solely on the Inherence factor category rather than combining two independent authentication classes.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'During an IAM audit, the IS auditor finds eight systems engineers logging into production Linux databases directly using one shared `root` account and shared password. What primary security principle is broken, and what control resolves it?',
    answer: 'Individual accountability; deploy PAM with named checkout and session logs',
    distractors: [
      'Hardware RAID redundancy; deploy additional solid-state storage arrays',
      'Application check-digit integrity; enable Mod-10 edits on login screens',
      'Network bandwidth capacity; double internet fiber lease commitments',
    ],
    rationale: 'Shared generic admin logins eliminate individual attribution when unauthorized changes or breaches happen; PAM enforces named user authentication, vaulted password checkout, Just-in-Time elevation, and full session recording.',
    wrongReasons: [
      'RAID arrays protect against physical disk crashes rather than restoring individual user accountability for root actions.',
      'Check digits catch transposed numeric IDs rather than attributing administrative actions to named engineers across IAM lifecycle offboarding, PAM, MFA, and biometric accuracy audits.',
      'Increasing fiber bandwidth addresses throughput rather than eliminating anonymous shared root access when evaluating least privilege, access recertification, and FAR/FRR/CER metrics.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'How does Attribute-Based Access Control (ABAC) extend beyond standard Role-Based Access Control (RBAC) in modern cloud and Zero Trust environments?',
    answer: 'Evaluates dynamic context—device posture, location, time, and sensitivity—per request',
    distractors: [
      'Replaces all encryption keys with public unauthenticated static URLs',
      'Assigns permanent super-administrator privileges to every corporate job title',
      'Eliminates the need to synchronize HR termination records with Active Directory',
    ],
    rationale: 'While RBAC maps permissions statically to job roles, ABAC enforces fine-grained dynamic policies combining user attributes, resource classification, endpoint health, geolocation, and time-of-day on every access decision.',
    wrongReasons: [
      'ABAC strengthens authenticated policy enforcement rather than exposing public unauthenticated endpoints across IAM lifecycle offboarding, PAM, MFA, and biometric accuracy audits.',
      'ABAC tightens Least Privilege dynamically rather than granting standing super-admin access to job roles when evaluating least privilege, access recertification, and FAR/FRR/CER metrics.',
      'Timely HR-linked offboarding remains mandatory regardless of whether RBAC or ABAC enforces authorization to eliminate privilege creep, shared admin accounts, and weak authentication.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An IS auditor compares two biometric hand-geometry devices for datacenter access: Device Alpha reports a Crossover Error Rate (CER) of 0.35% while Device Beta reports a CER of 1.40%. Which device is more accurate?',
    answer: 'The 0.35% CER unit (lower crossover rate proves superior matching accuracy)',
    distractors: [
      'Device Beta (1.40% CER is higher, proving broader scanning tolerance)',
      'Both devices offer identical accuracy because both use hand geometry',
      'Accuracy cannot be compared using Crossover Error Rate metrics',
    ],
    rationale: 'Crossover Error Rate (CER / Equal Error Rate) marks the point where FAR equals FRR; a LOWER CER directly proves fewer total classification errors and higher biometric sensor accuracy.',
    wrongReasons: [
      'A higher CER (1.40%) means four times as many impostor accepts and genuine rejects at equilibrium—indicating significantly worse accuracy.',
      'Sensors using the same physical trait vary greatly in optics, liveness detection, and matching algorithms, reflected directly in CER.',
      'CER is specifically the industry-standard benchmark metric auditors use to compare accuracy across competing biometric systems.',
    ],
    mathCheck: () => {
      if (!(0.35 < 1.40)) throw new Error('Biometric CER 0.35 < 1.40 mismatch');
    },
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'When auditing enterprise Single Sign-On (SSO) federation linking on-premises Active Directory to twenty external SaaS platforms, what single highest-impact risk must the auditor verify is strongly mitigated?',
    answer: 'Compromising one central IdP credential unlocks all twenty apps unless protected by strong MFA',
    distractors: [
      'Users must memorize twenty distinct unrelated complex passwords daily',
      'Centralized offboarding slows down compared to twenty separate manual portals',
      'SSO prevents managers from reviewing employee access entitlements',
    ],
    rationale: 'SSO dramatically improves usability and enables instant single-point offboarding, yet creates a high-value "keys to the kingdom" target—making phishing-resistant MFA, conditional access, and anomaly alerts on the IdP mandatory.',
    wrongReasons: [
      'Eliminating twenty separate passwords is the primary convenience benefit of SSO rather than its central security risk.',
      'Centralized SSO actually speeds up and strengthens offboarding because disabling the central IdP cuts off all twenty apps at once.',
      'Centralized identity providers simplify governance visibility and manager access recertification rather than blocking reviews when evaluating least privilege, access recertification, and FAR/FRR/CER metrics.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What is the security advantage of "Just-in-Time (JIT)" Privileged Access Management over traditional permanent ("standing") administrator roles?',
    answer: 'Grants temporary elevated privileges strictly for approved tickets and auto-revokes upon expiry',
    distractors: [
      'Allows engineers to hold permanent domain admin rights during personal vacations',
      'Removes session audit logging so administrative commands run invisibly',
      'Eliminates the need for multi-factor authentication on emergency servers',
    ],
    rationale: 'JIT PAM minimizes the exposure window of compromised admin accounts by maintaining zero standing privileges—elevating access strictly for approved ticket durations and automatically revoking rights afterward.',
    wrongReasons: [
      'Keeping permanent admin rights active during vacations is the exact standing-privilege risk JIT eliminates across IAM lifecycle offboarding, PAM, MFA, and biometric accuracy audits.',
      'PAM strengthens visibility via full command and video session recording rather than hiding administrative activity.',
      'Phishing-resistant MFA remains mandatory for every PAM elevation request to eliminate privilege creep, shared admin accounts, and weak authentication.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Which logical authentication control protects an online banking portal against automated online credential-stuffing and brute-force password guessing attacks?',
    answer: 'Account lockout or progressive rate-limiting paired with MFA and anomaly detection',
    distractors: [
      'Storing user passwords in plaintext inside readable web server directories',
      'Setting password minimum length to four lowercase letters without symbols',
      'Disabling failed-login event logging to improve database write speed',
    ],
    rationale: 'Progressive throttling, temporary account lockouts, IP reputation blocking, and MFA stop automated password-spraying and brute-force bots while balancing anti-DoS lockout protections.',
    wrongReasons: [
      'Storing plaintext passwords violates basic cryptography—passwords must be salted and hashed with slow adaptive KDFs like Argon2 or bcrypt.',
      'Short four-character passwords are cracked in milliseconds rather than resisting brute-force guessing to eliminate privilege creep, shared admin accounts, and weak authentication.',
      'Disabling failed-login logging blinds security monitoring to active brute-force campaigns across IAM lifecycle offboarding, PAM, MFA, and biometric accuracy audits.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'During a password database security audit, the IS auditor discovers the application hashes customer passwords using unsalted SHA-1. What specific cryptanalytic attack does missing per-user salt enable?',
    answer: 'Precomputed rainbow table lookups and spotting identical credentials across users',
    distractors: [
      'Physical tailgating through biometric datacenter mantrap entrances',
      'Database deadlock loops inside overnight batch billing interfaces',
      'SQL syntax truncation on numeric invoice check-digit fields',
    ],
    rationale: 'Without unique random per-user salts and a slow memory-hard KDF (Argon2id/bcrypt/PBKDF2), attackers crack millions of unsalted fast SHA-1 digests rapidly using precomputed rainbow tables and spot duplicate passwords instantly.',
    wrongReasons: [
      'Physical mantrap tailgating is a facility entry threat unrelated to cryptographic password storage to eliminate privilege creep, shared admin accounts, and weak authentication.',
      'Database deadlocks result from concurrent transaction locking rather than weak password hashing across IAM lifecycle offboarding, PAM, MFA, and biometric accuracy audits.',
      'Check-digit fields validate account numbers at entry rather than defending password hashes against rainbow tables.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An IS auditor verifies that a biometric scanner logged 25 false accepts out of 5,000 impostor trials and 10 false rejects out of 2,000 genuine trials. What are the exact FAR and FRR values?',
    answer: 'FAR = 0.50% and FRR = 0.50% (operating directly at its Crossover Error Rate)',
    distractors: [
      'FAR = 5.00% and FRR = 0.50% (high impostor acceptance risk)',
      'FAR = 0.25% and FRR = 1.00% (skewed toward high rejection)',
      'FAR = 0.50% and FRR = 2.00% (four times higher rejection rate)',
    ],
    rationale: 'FAR = 25 / 5,000 = 0.005 = 0.50% and FRR = 10 / 2,000 = 0.005 = 0.50%; because FAR equals FRR at 0.50%, this operating point represents the device’s Crossover Error Rate (CER).',
    wrongReasons: [
      'Computing 5.00% misplaces the decimal point on 25 / 5,000 (which equals 0.005, or 0.50%).',
      'Values of 0.25% and 1.00% do not match the stated ratios 25/5,000 and 10/2,000 when evaluating least privilege, access recertification, and FAR/FRR/CER metrics.',
      'Computing 2.00% for FRR miscalculates 10 / 2,000 (which equals 0.50%, not 2.00%) to eliminate privilege creep, shared admin accounts, and weak authentication.',
    ],
    mathCheck: () => {
      const r = biometricRates(25, 5000, 10, 2000);
      if (r.farPct !== 0.5 || r.frrPct !== 0.5) throw new Error('Bio FAR=FRR=0.5% mismatch');
    },
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'In auditing Mandatory Access Control (MAC) versus Discretionary Access Control (DAC), what key governance characteristic distinguishes MAC in classified or high-assurance systems?',
    answer: 'Central security labels govern access; file creators cannot unilaterally share restricted files',
    distractors: [
      'Individual file owners freely grant read-write rights to any colleague they choose',
      'Every user receives identical administrator clearance across all network segments',
      'Access permissions are determined randomly during each morning login',
    ],
    rationale: 'Under MAC, the system enforces mandatory clearance-versus-classification labels centrally (preventing even the document creator from sharing Secret files downward), whereas DAC allows resource owners to grant access at their discretion.',
    wrongReasons: [
      'Allowing file owners to grant access at their own discretion defines Discretionary Access Control (DAC), not MAC.',
      'Universal administrator clearance destroys tiered confidentiality and directly contradicts MAC to eliminate privilege creep, shared admin accounts, and weak authentication.',
      'Mandatory labels apply deterministic lattice rules rather than random login permissions across IAM lifecycle offboarding, PAM, MFA, and biometric accuracy audits.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'During a quarterly User Access Recertification audit, the auditor sees managers clicked "Approve All" on 400 user accounts in under 45 seconds—including six employees terminated two months earlier. What should the auditor conclude?',
    answer: 'Access review operates ineffectively due to rubber-stamping and missing HR termination sync',
    distractors: [
      'Access controls pass completely because every review ticket was closed on schedule',
      'Managers should be relieved from future access reviews so IT approves its own access',
      'Terminated employees pose zero risk once their company email inbox is archived',
    ],
    rationale: 'Bulk approving 400 rows in 45 seconds—missing six terminated staff—proves the detective recertification control failed in operation AND exposes a preventive breakdown in HR-to-IAM offboarding automation.',
    wrongReasons: [
      'Closing tickets quickly while approving six terminated employees proves ineffective operation rather than compliance to eliminate privilege creep, shared admin accounts, and weak authentication.',
      'Shifting entitlement approval from business managers to IT violates Data Owner versus Custodian separation across IAM lifecycle offboarding, PAM, MFA, and biometric accuracy audits.',
      'Active terminated accounts retain VPN, ERP, or SaaS access even if corporate email archives separately.',
    ],
  },

  // ==================== DOMAIN 4: TOPIC 4.3 — Network & Infrastructure Security: Firewalls, IDS/IPS, DMZ, VPN, Wireless & PKI/TLS (15 items) ====================
  {
    unit: 4, topicId: '4.3', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Why should an enterprise place public-facing e-commerce web servers inside a Demilitarized Zone (DMZ) rather than directly on the internal corporate database subnet?',
    answer: 'Isolates internet-exposed hosts so a web compromise cannot freely reach internal core databases',
    distractors: [
      'Eliminates the need for TLS encryption certificates on customer checkout pages',
      'Allows external internet browsers to connect directly to internal SQL ports',
      'Doubles physical server rack cooling airflow inside the main datacenter',
    ],
    rationale: 'A DMZ (screened subnet) buffers untrusted internet traffic from internal LANs using layered firewalls—limiting blast radius and blocking direct external routing to sensitive internal databases.',
    wrongReasons: [
      'Public web checkout pages inside a DMZ still require valid TLS 1.3 encryption certificates to protect customer credentials and payments.',
      'The DMZ explicitly prevents—never allows—direct external browser connections to internal SQL database ports when verifying asymmetric key roles, digital signatures, and certificate revocation.',
      'Network DMZ topology governs logical and routing isolation rather than physical HVAC airflow to enforce defense-in-depth network isolation and strong transport cryptography.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'When auditing perimeter threat monitoring, how does an Intrusion Detection System (IDS) differ from an Intrusion Prevention System (IPS)?',
    answer: 'IDS monitors mirrored traffic passively to alert; IPS sits inline to actively block malicious traffic',
    distractors: [
      'IDS sits inline to block packets; IPS sits passively outside the network solely to alert',
      'IDS encrypts email attachments; IPS manages physical building badge readers',
      'IDS replaces enterprise firewalls completely; IPS runs only on offline backup tapes',
    ],
    rationale: 'An IDS receives copied traffic via a TAP/SPAN port and raises alerts with zero inline latency risk, whereas an IPS inspects packets inline to drop attacks in real time (requiring careful tuning against false-positive outages).',
    wrongReasons: [
      'Reversing inline blocking and passive alerting swaps the exact architectural distinction between IDS and IPS.',
      'Email encryption and physical door badges are separate cryptographic and physical security controls to enforce defense-in-depth network isolation and strong transport cryptography.',
      'Both IDS and IPS complement stateful firewalls as defense-in-depth rather than replacing firewalls or running on offline tapes.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'While auditing a core perimeter firewall rulebase, what final cleanup rule must the IS auditor verify sits at the bottom of the access control list, and what legacy flaw should be flagged?',
    answer: 'Explicit default-deny (implicit deny) catch-all rule; flag broad ANY-ANY allow rules',
    distractors: [
      'Explicit permit-all fallback rule; flag restrictive least-privilege port filters',
      'Static unencrypted Telnet rule; flag TLS 1.3 encrypted web traffic',
      'Open RDP port 3389 to the entire internet; flag VPN authentication rules',
    ],
    rationale: 'Sound firewall governance enforces least privilege via an explicit default-deny (`Deny Any Any Log`) bottom rule while auditing out obsolete, overly permissive `ANY-ANY` allow entries and shadowed dead rules.',
    wrongReasons: [
      'A permit-all bottom rule turns the firewall into an open router and defeats perimeter filtering entirely.',
      'Cleartext Telnet (port 23) exposes admin passwords in transit and should be banned rather than retained over TLS.',
      'Exposing RDP port 3389 directly to the public internet invites immediate ransomware compromise rather than representing sound policy.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'To ensure only the intended recipient can read a confidential merger memo encrypted with asymmetric public-key cryptography, which key does the sender use to encrypt the message?',
    answer: 'Recipient’s public key',
    distractors: [
      'Sender’s private signing key',
      'Sender’s public directory key',
      'Recipient’s private secret key',
    ],
    rationale: 'Asymmetric confidentiality encrypts data with the recipient’s publicly available key so that ONLY the holder of the matching recipient’s private key can decrypt it.',
    wrongReasons: [
      'Encrypting with the sender’s private key produces a digital signature verifiable by anyone holding the sender’s public key—providing zero confidentiality.',
      'Encrypting with the sender’s own public key would allow only the sender to decrypt it, leaving the recipient unable to read the memo.',
      'The sender never possesses the recipient’s private key, which must stay strictly secret with the recipient alone.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Why do TLS 1.3 web sessions and IPsec VPNs combine asymmetric cryptography (RSA/ECDHE) with symmetric cryptography (AES-256) instead of encrypting all bulk traffic asymmetrically?',
    answer: 'Asymmetric safely negotiates session keys; symmetric encrypts large payloads orders of magnitude faster',
    distractors: [
      'Symmetric ciphers cannot encrypt binary files larger than one kilobyte',
      'Asymmetric algorithms are mathematically faster than AES for terabyte video streams',
      'Combining both eliminates the need for digital certificates or Certificate Authorities',
    ],
    rationale: 'Hybrid cryptography gets the best of both worlds: public-key exchange (e.g., ECDHE providing Perfect Forward Secrecy) establishes a shared ephemeral session key safely, and fast symmetric AES-GCM encrypts high-speed bulk payloads.',
    wrongReasons: [
      'Symmetric ciphers like AES-256 are built specifically for high-throughput encryption of massive gigabyte and terabyte data streams.',
      'Asymmetric modular arithmetic is hundreds to thousands of times slower than hardware-accelerated symmetric AES to enforce defense-in-depth network isolation and strong transport cryptography.',
      'Public-key TLS handshakes still depend on trusted X.509 certificates signed by Certificate Authorities to authenticate servers.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'During a Public Key Infrastructure (PKI) audit, a web server’s private key was stolen by an attacker before its scheduled expiration date. Which PKI mechanisms notify browsers and API clients not to trust the compromised credential?',
    answer: 'Certificate Revocation List (CRL) and Online Certificate Status Protocol (OCSP)',
    distractors: [
      'Simple Network Management Protocol (SNMP) and Dynamic Host Configuration (DHCP)',
      'Border Gateway Protocol (BGP) and Address Resolution Protocol (ARP)',
      'File Transfer Protocol (FTP) and Network Time Protocol (NTP)',
    ],
    rationale: 'When a private key is compromised early, the Certificate Authority revokes the certificate and publishes its status via periodic CRLs or real-time OCSP / OCSP stapling so clients reject the stolen certificate immediately.',
    wrongReasons: [
      'SNMP monitors hardware device telemetry and DHCP assigns dynamic IP leases rather than checking PKI certificate revocation.',
      'BGP exchanges autonomous internet routing prefixes and ARP maps local IP-to-MAC frames rather than verifying X.509 trust.',
      'FTP transfers files and NTP synchronizes system clocks rather than publishing revoked cryptographic certificate status.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An IS auditor inspects a corporate office Wi-Fi network supporting 600 employees and discovers it uses WPA2-Personal with a single shared pre-shared key (PSK) written on conference room whiteboards. What remediation should be recommended?',
    answer: 'Upgrade to WPA3-Enterprise (802.1X/RADIUS) issuing unique per-user or certificate credentials',
    distractors: [
      'Downgrade wireless access points to legacy WEP encryption for compatibility',
      'Hide the wireless SSID broadcast name and keep the shared password unchanged',
      'Disable wireless encryption completely and rely solely on MAC address filtering',
    ],
    rationale: 'Enterprise wireless requires 802.1X/EAP authentication (WPA3-Enterprise) tied to unique user identities or device certificates so departing staff can be revoked cleanly without re-keying 600 devices.',
    wrongReasons: [
      'WEP is cryptographically broken and can be cracked in minutes using publicly available tools under perimeter firewall, DMZ segmentation, wireless, and PKI/TLS audits.',
      'Hiding an SSID provides security-through-obscurity easily revealed by passive wireless sniffers and fails to fix shared-key revocation issues.',
      'MAC addresses are transmitted in cleartext and trivially spoofed in seconds, offering zero confidentiality over open Wi-Fi.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What security assurance does an IPSec VPN configured in "Tunnel Mode" using Encapsulating Security Payload (ESP) provide for site-to-site corporate branch traffic?',
    answer: 'Encrypts and authenticates the entire original IP packet including source/destination internal headers',
    distractors: [
      'Leaves packet payloads directly readable in cleartext across public internet routers',
      'Protects local desktop keyboard clicks without securing outbound network packets',
      'Eliminates the need for mutual endpoint authentication before connecting branches',
    ],
    rationale: 'IPsec ESP in Tunnel Mode encapsulates and encrypts the entire original IP header and payload inside a new outer IP header, concealing internal network topology while assuring confidentiality and integrity across untrusted WAN links.',
    wrongReasons: [
      'Authentication Header (AH) provides integrity without confidentiality, whereas ESP explicitly encrypts packet payloads against eavesdropping.',
      'IPsec operates at Network Layer 3 across routers and VPN gateways rather than acting as a local desktop keylogger filter.',
      'IPsec relies on IKEv2 mutual authentication (certificates or strong keys) before establishing encrypted security associations.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'When auditing an enterprise’s internal Root Certificate Authority (Root CA), why do CISA standards require keeping the Root CA offline inside a hardened FIPS 140-3 HSM while issuing day-to-day server certificates from online Intermediate CAs?',
    answer: 'Protects the root trust anchor from network attack and allows revoking a breached intermediate cleanly',
    distractors: [
      'Prevents modern web browsers from trusting any certificates signed by intermediate CAs',
      'Eliminates the need to configure TLS 1.3 cipher suites on public web servers',
      'Allows system administrators to export the Root CA private key into plain text files',
    ],
    rationale: 'Compromising an online Root CA destroys trust across the entire enterprise PKI; keeping the Root CA air-gapped offline inside a tamper-resistant HSM while delegating daily issuance to revocable Intermediate CAs isolates catastrophic risk.',
    wrongReasons: [
      'Browsers validate hierarchical certificate chains seamlessly from leaf server certs through Intermediate CAs up to trusted Root CAs.',
      'Web servers must still enforce strong TLS 1.3 cipher suites regardless of how the internal CA hierarchy is structured.',
      'FIPS 140-3 HSMs strictly prevent plaintext export of private root keys rather than facilitating raw key copying.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What is the main defensive advantage of internal VLAN segmentation and Zero Trust Microsegmentation inside an enterprise datacenter network?',
    answer: 'Contains east-west lateral movement so compromising one web node cannot freely scan core databases',
    distractors: [
      'Eliminates the need to install operating system patches on segmented Linux servers',
      'Replaces automated off-host database backup schedules completely',
      'Makes external perimeter firewalls obsolete across public internet links',
    ],
    rationale: 'Flat internal networks let attackers pivot effortlessly from one phished workstation to domain controllers; microsegmentation enforces least-privilege east-west policies per workload to contain breaches rapidly.',
    wrongReasons: [
      'Microsegmentation shrinks blast radius as defense-in-depth rather than removing the obligation to patch OS vulnerabilities.',
      'Network isolation stops lateral attacker spread rather than backing up or restoring lost database records.',
      'Internal microsegmentation complements perimeter firewalls rather than replacing north-south internet boundary controls to enforce defense-in-depth network isolation and strong transport cryptography.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'During a remote-access VPN audit, an auditor finds that corporate laptops connect using "Split Tunneling," letting users simultaneously route corporate ERP traffic through the VPN and browse public websites directly via hotel Wi-Fi. What risk arises?',
    answer: 'Bypasses corporate web filtering/IDS and creates an unmanaged bridge from hostile public Wi-Fi into the LAN',
    distractors: [
      'Forces 100% of external streaming traffic through headquarters firewalls, slowing links',
      'Disables local full-disk encryption on the employee’s corporate laptop SSD',
      'Prevents the laptop from negotiating TLS 1.3 sessions with public websites',
    ],
    rationale: 'Split tunneling routes internet traffic outside corporate security inspection (web proxies, DLP, IDS), exposing dual-homed laptops on untrusted public Wi-Fi to pivot attacks bridging straight into the internal VPN tunnel.',
    wrongReasons: [
      'Routing 100% of traffic through headquarters firewalls describes *Full* Tunneling (the safer security posture), not Split Tunneling.',
      'VPN routing table policies do not alter local BitLocker or FileVault full-disk encryption state to enforce defense-in-depth network isolation and strong transport cryptography.',
      'Direct internet egress still supports standard browser TLS handshakes—the risk is bypassing enterprise security inspection.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'In auditing a Next-Generation Firewall (NGFW) versus a legacy Stateless Packet Filter, what extra visibility does the NGFW deliver?',
    answer: 'Tracks active session states and performs Layer 7 application-payload inspection',
    distractors: [
      'Examines static source IP and TCP port numbers without tracking session memory',
      'Provides physical biometric mantrap locking across datacenter hallways',
      'Directly validates business case net present value calculations',
    ],
    rationale: 'While legacy stateless filters check isolated packet headers blindly, NGFWs maintain full session state tables and inspect Layer 7 application payloads, user identities, and embedded threat signatures.',
    wrongReasons: [
      'Inspecting solely isolated IP and port headers without session state describes a legacy stateless router ACL rather than an NGFW.',
      'NGFWs operate logically over network traffic rather than locking physical building entry vestibules under perimeter firewall, DMZ segmentation, wireless, and PKI/TLS audits.',
      'Financial NPV analysis belongs to IT acquisition governance rather than perimeter packet inspection when verifying asymmetric key roles, digital signatures, and certificate revocation.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'During a cryptographic audit of an external customer web API, the auditor observes the server still allows legacy TLS 1.0 and weak RC4 ciphers for backward compatibility. What action should the auditor recommend?',
    answer: 'Disable TLS 1.0/1.1 and broken suites promptly, mandating TLS 1.2+ AEAD (preferring TLS 1.3)',
    distractors: [
      'Leave TLS 1.0 active permanently so decade-old unpatched browsers connect smoothly',
      'Switch the public payment API from HTTPS to unencrypted HTTP port 80',
      'Replace TLS entirely with Base64 encoding to accelerate API throughput',
    ],
    rationale: 'TLS 1.0/1.1 and RC4 suffer from known protocol downgrade and cryptanalytic decryption attacks (and fail PCI-DSS); enforcing TLS 1.3 (or hardened TLS 1.2 with ECDHE + AES-GCM) protects transport confidentiality and forward secrecy.',
    wrongReasons: [
      'Retaining deprecated, broken protocols violates regulatory compliance and exposes live session cookies and payment tokens to interception.',
      'Plaintext HTTP strips all confidentiality and integrity, exposing customer credentials openly across every internet hop.',
      'Base64 is a trivial reversible text encoding scheme offering zero cryptographic protection against eavesdroppers to enforce defense-in-depth network isolation and strong transport cryptography.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Which cryptographic property—enabled by Ephemeral Diffie-Hellman (ECDHE) inside TLS 1.3—ensures that even if an attacker later steals a web server’s long-term private certificate key, previously recorded network traffic cannot be decrypted?',
    answer: 'Perfect Forward Secrecy (PFS)',
    distractors: [
      'Symmetric block chaining padding',
      'Digital signature non-repudiation',
      'Biometric crossover error balance',
    ],
    rationale: 'Perfect Forward Secrecy generates unique, short-lived ephemeral session keys per connection that are discarded afterward, so compromising the server’s long-term private key never unlocks historical captured traffic.',
    wrongReasons: [
      'Block chaining padding aligns plaintext chunks to cipher block boundaries rather than protecting past sessions from future key theft.',
      'Non-repudiation proves a sender signed a message rather than protecting recorded historical TLS traffic against retroactive decryption.',
      'Crossover error rate evaluates biometric authentication matching rather than TLS cryptographic key exchange under perimeter firewall, DMZ segmentation, wireless, and PKI/TLS audits.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'What is the primary security risk of deploying a "Rogue Wireless Access Point" plugged secretly by an employee into an active corporate Ethernet wall jack?',
    answer: 'Opens an unmonitored Wi-Fi backdoor bypassing perimeter firewalls and 802.1X NAC',
    distractors: [
      'Automatically upgrades all corporate switches to WPA3-Enterprise encryption',
      'Improves database normalization across internal financial ERP tables',
      'Eliminates the need for physical CCTV monitoring inside server rooms',
    ],
    rationale: 'Unauthorized consumer Wi-Fi routers plugged directly into internal LAN jacks bridge external attackers straight past perimeter defenses—mitigated via 802.1X port-based network access control (NAC) and Wireless IDS (WIDS) rogue-AP detection.',
    wrongReasons: [
      'Consumer rogue access points typically run weak or open configurations rather than upgrading enterprise switch security.',
      'Plugging an unauthorized wireless bridge into a wall jack has no relationship to relational database schema normalization.',
      'Rogue access points weaken perimeter security rather than substituting for physical datacenter video surveillance when verifying asymmetric key roles, digital signatures, and certificate revocation.',
    ],
  },

  // ==================== DOMAIN 4: TOPIC 4.4 — Physical & Environmental Security: Mantraps, CCTV, UPS/Gen, HVAC, Fire & Water (15 items) ====================
  {
    unit: 4, topicId: '4.4', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Why does a datacenter pair an Uninterruptible Power Supply (UPS) with an onsite backup diesel generator instead of relying solely on the diesel generator?',
    answer: 'UPS bridges instant utility drops and surges while standby engines spin up smoothly',
    distractors: [
      'UPS generates unlimited multi-week power without ever requiring fuel delivery',
      'Generators start instantly in zero milliseconds without any transfer gap',
      'UPS units physically extinguish Class C electrical fires inside server cabinets',
    ],
    rationale: 'Diesel generators need several seconds to minutes to crank, reach stable frequency, and transfer load; an online UPS provides continuous zero-millisecond battery bridging and power conditioning during transition or graceful shutdown.',
    wrongReasons: [
      'UPS battery banks sustain datacenter loads only for minutes to an hour—long-duration multi-day outages require fueled backup generators.',
      'Mechanical generators cannot reach operating speed instantaneously, which is why servers crash without a UPS bridge.',
      'UPS devices provide electrical conditioning and battery continuity rather than extinguishing datacenter fires to safeguard datacenter hardware availability and occupant life safety.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'During a datacenter environmental audit, the auditor notes relative humidity has dropped to 15% during winter. What specific hardware threat does excessively dry air introduce?',
    answer: 'Electrostatic discharge (ESD) capable of frying sensitive circuit boards and chips',
    distractors: [
      'Water condensation and metallic corrosion across server chassis components',
      'Instantaneous activation of pre-action dry-pipe overhead fire sprinklers',
      'Automatic corruption of asymmetric RSA digital certificate chains',
    ],
    rationale: 'Maintaining ASHRAE humidity around 40–55% RH prevents twin hazards: excessively dry air (<25–30% RH) builds static charges causing hardware-destroying Electrostatic Discharge (ESD), while high humidity (>65% RH) triggers condensation and corrosion.',
    wrongReasons: [
      'Condensation and metallic corrosion occur when relative humidity climbs *too high*, not when winter air drops to 15%.',
      'Pre-action fire suppression triggers from dual smoke and heat detectors rather than low room humidity.',
      'Cryptographic PKI chains operate mathematically in software and are unaffected by dry room humidity unless hardware fails.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Which fire suppression architecture is preferred by IS auditors over live high-voltage datacenter racks because it prevents accidental water discharge from a single bumped sprinkler head while avoiding banned ozone-depleting gases?',
    answer: 'Clean-agent gaseous agents (FM-200 / Novec 1230) or pre-action dry-pipe systems',
    distractors: [
      'Pressurized wet-pipe overhead water sprinklers directly above open racks',
      'Newly installed Halon 1301 cylinders prohibited under the Montreal Protocol',
      'Manual Class A water hoses stored outside the loading dock',
    ],
    rationale: 'Clean agents (FM-200, Novec 1230, Inergen) extinguish Class C electrical fires cleanly without liquid residue or ozone depletion, while Pre-Action Dry-Pipe systems hold pipes dry until two independent fire sensors trigger.',
    wrongReasons: [
      'Wet-pipe heads hold pressurized water constantly, so one accidental bump or pipe leak floods live electrical racks instantly.',
      'Halon 1301 is banned from new installations internationally under the Montreal Protocol due to severe ozone depletion and safety hazards.',
      'Pressurized Class A water hoses risk fatal electrocution and total electronics destruction when sprayed onto energized server racks.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Where inside a raised-floor enterprise server room must Water Detection Sensors be installed to detect HVAC condensation leaks or broken chilled-water pipes before power conduits short out?',
    answer: 'Underneath elevated tiles adjacent to cooling drains and supply lines',
    distractors: [
      'Mounted exclusively along the ceiling drop-tile grid above racks',
      'Inside the exterior parking lot security guard shack',
      'On top of individual desktop monitors in executive offices',
    ],
    rationale: 'Gravity pools leaking water invisibly beneath raised floor tiles where under-floor power cables and network trunks run—making under-floor moisture sensors and drainage alarms essential.',
    wrongReasons: [
      'Ceiling-mounted sensors miss under-floor chilled-water pipe leaks until inches of standing water have already shorted sub-floor power conduits.',
      'Parking guard shacks monitor exterior vehicle traffic rather than indoor server-room moisture accumulation when verifying mantraps, UPS-generator pairing, humidity bounds, and water sensors.',
      'Executive desktop monitors sit far outside the raised-floor server room cooling infrastructure to safeguard datacenter hardware availability and occupant life safety.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'How does "Hot-Aisle / Cold-Aisle" server cabinet layout improve environmental resilience inside an enterprise datacenter?',
    answer: 'Prevents hot server exhaust air from recirculating into neighboring server cooling intakes',
    distractors: [
      'Eliminates the need for backup utility generators or UPS battery banks',
      'Physically locks exterior loading-dock doors against tailgating intruders',
      'Increases relative humidity above 85% to cool server processors faster',
    ],
    rationale: 'Facing cabinet fronts toward cold supply aisles and exhaust backs toward contained hot return aisles stops thermal mixing, eliminating localized hot spots and improving HVAC cooling efficiency.',
    wrongReasons: [
      'Airflow containment optimizes thermal cooling rather than replacing backup electrical generation or UPS systems when verifying mantraps, UPS-generator pairing, humidity bounds, and water sensors.',
      'Loading-dock tailgating is mitigated by guards, CCTV, and mantraps rather than server rack orientation to safeguard datacenter hardware availability and occupant life safety.',
      'Raising humidity above 85% causes destructive moisture condensation and corrosion rather than safe server cooling.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'During a physical security walkthrough of a financial datacenter, the auditor observes that visitors sign a paper clipboard at reception and then walk unescorted through the server room wearing generic reusable "VISITOR" stickers. What findings apply?',
    answer: 'Missing continuous escort, unverified government ID checks, and non-expiring guest badges',
    distractors: [
      'Acceptable physical controls because a paper clipboard exists at reception',
      'Excessively strict physical security hindering external vendor efficiency',
      'Primary issue is missing database Third Normal Form indexes',
    ],
    rationale: 'High-security datacenters require government ID verification, logged entry/exit timestamps, visually distinct expiring visitor badges, pre-authorized tickets, and continuous escort by authorized personnel at all times.',
    wrongReasons: [
      'An unverified paper clipboard without escorts lets an intruder roam live server racks unobserved and plug in rogue hardware.',
      'Unescorted visitors inside a core financial server room represent a severe physical security gap—not excessive strictness.',
      'Database schema normalization is a logical data-modeling topic unrelated to physical visitor escort controls when verifying mantraps, UPS-generator pairing, humidity bounds, and water sensors.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'When auditing physical datacenter access doors equipped with electronic fail-safe versus fail-secure locks, what critical balance between human life safety and security must the auditor verify during fire alarms?',
    answer: 'Emergency exits release cleanly on fire alarm for evacuation while blocking outside entry',
    distractors: [
      'Exit doors lock permanently shut during fires so hardware stays inside',
      'All exterior vault doors pop wide open during minor routine software patches',
      'Manual fire pull stations are removed to stop accidental evacuations',
    ],
    rationale: 'Fire codes and audit ethics put human life first: emergency egress doors must allow immediate one-motion exit during fire/power loss (crash bars / alarmed fire exits) while exterior perimeter doors remain controlled against unauthorized entry.',
    wrongReasons: [
      'Trapping personnel inside a burning facility violates life-safety law and core ethical priorities across physical entry, power continuity, HVAC, and fire-suppression audits.',
      'Routine software patching occurs logically and must never unlock physical security perimeters when verifying mantraps, UPS-generator pairing, humidity bounds, and water sensors.',
      'Removing fire pull stations violates building fire codes and endangers occupant lives to safeguard datacenter hardware availability and occupant life safety.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'While auditing backup diesel generators supporting a Tier III datacenter, the facilities manager shows a glossy warranty certificate from three years ago but zero recent load-test logs. What must the auditor verify?',
    answer: 'Periodic documented full-capacity generator tests and verified clean fuel reserve contracts',
    distractors: [
      'Accept the three-year-old warranty certificate as proof the generator will start',
      'Verify the generator fuel tank is stored directly next to live open server racks',
      'Disable monthly generator testing to save diesel fuel expenses',
    ],
    rationale: 'Backup generators fail frequently during real outages due to stale fuel, dead starter batteries, or faulty transfer switches—requiring regular scheduled under-load testing and verified fuel replenishment SLAs.',
    wrongReasons: [
      'A warranty paper never proves mechanical readiness, battery health, or automatic transfer switch reliability three years later.',
      'Storing bulk flammable diesel fuel directly beside energized server racks creates an extreme fire hazard violating safety codes.',
      'Skipping periodic load tests hides mechanical defects until a live utility blackout crashes the datacenter.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What physical security risk does placing an unmarked, windowless datacenter away from flood plains, flight paths, and heavy chemical rail lines primarily mitigate?',
    answer: 'Natural disasters, local hazards, and targeted external facility attack',
    distractors: [
      'SQL injection flaws inside public customer web checkout forms',
      'Privilege creep inside enterprise Active Directory security groups',
      'Transposed vendor identification digits during batch invoice entry',
    ],
    rationale: 'Strategic site selection—avoiding flood zones, seismic faults, and industrial hazards while avoiding bold exterior signage—provides foundational preventive physical and environmental resilience.',
    wrongReasons: [
      'SQL injection is an application coding flaw mitigated by parameterized queries rather than building geography.',
      'Active Directory privilege creep is a logical IAM issue addressed by access recertification across physical entry, power continuity, HVAC, and fire-suppression audits.',
      'Transposed invoice digits are caught by application check-digit controls rather than facility location when verifying mantraps, UPS-generator pairing, humidity bounds, and water sensors.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Why must an IS auditor verify that Closed-Circuit Television (CCTV) cameras covering datacenter entrances store encrypted footage offsite or on tamper-resistant NVRs with defined retention?',
    answer: 'Stops intruders erasing local video recordings and preserves forensic audit trails',
    distractors: [
      'Replaces biometric badge readers so entrances can stay unlocked all day',
      'Automatically corrects database deadlocks inside financial ERP servers',
      'Eliminates the need for HVAC humidity monitoring inside server aisles',
    ],
    rationale: 'CCTV acts as both a deterrent and detective forensic control; protecting NVR storage against local tampering and enforcing clear retention periods guarantees footage remains available after physical breaches.',
    wrongReasons: [
      'CCTV is a detective/deterrent control that complements preventive locks and mantraps rather than leaving doors unlocked.',
      'Video surveillance monitors physical premises rather than resolving relational database concurrency locks when verifying mantraps, UPS-generator pairing, humidity bounds, and water sensors.',
      'Cameras cannot measure or control server-room temperature and relative humidity envelopes to safeguard datacenter hardware availability and occupant life safety.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'During a physical audit, the IS auditor notices that portable fire extinguishers mounted inside the server room are labeled "Class A (Pressurized Water)." Why is this a critical safety and asset-protection finding?',
    answer: 'Server rooms require non-conductive Class C (CO2 or clean-agent) electrical extinguishers',
    distractors: [
      'Class A water extinguishers are too expensive compared to Halon systems',
      'Server rooms rarely experience electrical fires so extinguishers are unneeded',
      'Class A water extinguishers should be placed inside high-voltage transformers',
    ],
    rationale: 'Spraying conductive Class A water onto energized IT equipment creates lethal electrocution risk and ruins electronics; datacenters require Class C (non-conductive CO2 or clean-agent) extinguishers.',
    wrongReasons: [
      'The fatal issue with Class A water extinguishers on live racks is electrical conductivity and equipment destruction, not purchase price.',
      'High-density server power supplies and wiring pose real electrical fire risks requiring appropriate Class C suppression.',
      'Spraying water onto high-voltage transformers is exceptionally dangerous—Class C non-conductive agents are mandatory across physical entry, power continuity, HVAC, and fire-suppression audits.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What distinguishes an electrical "Brownout" (Sag) from a "Blackout" (Fault) and a "Spike" during a datacenter power-quality audit?',
    answer: 'Brownout is prolonged low voltage; blackout is total outage; spike is momentary surge',
    distractors: [
      'Brownout is complete loss; blackout is brief voltage dip; spike is zero current',
      'Brownout affects only Wi-Fi routers; blackout affects only backup tapes',
      'All three terms describe identical normal utility grid operating voltage',
    ],
    rationale: 'Power anomalies vary sharply: a Sag/Brownout drops voltage below nominal (damaging power supplies), a Blackout removes power completely, and a Spike/Surge sends destructive high-voltage transients—all conditioned by an online UPS and surge arrestors.',
    wrongReasons: [
      'Reversing complete loss and low-voltage sag misdefines standard electrical power anomalies to safeguard datacenter hardware availability and occupant life safety.',
      'Power anomalies impact all energized datacenter servers, cooling, and network gear rather than isolated Wi-Fi or tape media.',
      'Each anomaly represents a distinct abnormal utility defect requiring active power-conditioning safeguards when verifying mantraps, UPS-generator pairing, humidity bounds, and water sensors.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An organization uses an automated clean-agent gaseous fire suppression system inside an occupied computer operations room. Which human-safety control must the IS auditor confirm is wired into the suppression system?',
    answer: 'Pre-discharge alarms, evacuation countdown delay, and manual abort switches',
    distractors: [
      'Instantaneous zero-delay gas discharge locking all exit doors shut',
      'Complete disconnection of ceiling smoke detectors during daytime shifts',
      'Storage of cardboard shipping boxes directly beneath fire discharge nozzles',
    ],
    rationale: 'Even human-safe clean agents create disorienting discharge pressure, noise, and visibility drops; pre-discharge horns/strobes, a 30-second countdown delay, and accessible manual abort buttons protect personnel and prevent false discharges.',
    wrongReasons: [
      'Instantaneous discharge with locked exits violates life-safety standards and risks injuring trapped staff across physical entry, power continuity, HVAC, and fire-suppression audits.',
      'Disabling smoke detectors during business hours leaves the facility unprotected against real daytime electrical fires.',
      'Stacking flammable cardboard boxes inside a server room violates fire-load hygiene and blocks clean-agent dispersion.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Why should an IS auditor check whether server room HVAC maintains slightly "Positive Air Pressure" relative to surrounding office hallways?',
    answer: 'Pushes clean air outward when doors open, keeping dust and smoke off racks',
    distractors: [
      'Sucks hallway dust inward continuously to cool server power supplies',
      'Eliminates the need for physical badge readers on server room doors',
      'Doubles utility electricity consumption across neighboring floors',
    ],
    rationale: 'Positive pressure causes clean filtered datacenter air to push gently outward whenever doors open, blocking airborne dust, humidity spikes, and exterior contaminants from entering and clogging server fans.',
    wrongReasons: [
      'Drawing hallway dust inward describes negative pressure, which clogs server heat sinks and causes overheating.',
      'HVAC pressure balance controls airborne particulate hygiene rather than physical access authentication to safeguard datacenter hardware availability and occupant life safety.',
      'Positive pressurization uses standard precision HVAC balancing rather than wasting double electrical load across physical entry, power continuity, HVAC, and fire-suppression audits.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'During a physical audit of a regional office housing a network wiring closet, the auditor finds the closet door propped open with a wedge for cooling, exposing core switch ports to an open public lobby. What is the greatest risk?',
    answer: 'Direct plugging of rogue devices, packet sniffers, or malicious switches into LAN jacks',
    distractors: [
      'Improved airflow completely eliminates all logical network security risks',
      'External public visitors can view corporate balance sheet audit opinions',
      'Propping the door open disables offsite cloud database replication',
    ],
    rationale: 'Unlocked, propped-open wiring closets give walk-in intruders direct physical access to core Ethernet switches—enabling rogue AP attachment, hardware network taps, or intentional cable disconnection; fix cooling properly and enforce locked doors plus 802.1X NAC.',
    wrongReasons: [
      'Solving an airflow shortfall by propping open a security door trades thermal comfort for severe physical network compromise.',
      'Wiring closets house physical switch ports and patch panels rather than printed financial audit opinions.',
      'Physical door status does not directly turn off logical cloud replication unless an intruder physically unplugs uplinks.',
    ],
  },

  // ==================== DOMAIN 4: TOPIC 4.5 — Security Testing & Incident Response Audits: Vuln Scan, Pen-Test, Social Eng, Forensics & Chain of Custody (15 items) ====================
  {
    unit: 4, topicId: '4.5', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Before an external consulting firm executes an active Penetration Test or phishing campaign against corporate systems, what mandatory governance artifact must the IS auditor verify is signed first?',
    answer: 'Written executive authorization and formal Rules of Engagement (RoE)',
    distractors: [
      'Informal verbal approval from a junior help-desk technician',
      'Post-test invoice receipt signed after exploitation finishes',
      'Public marketing announcement posted to corporate social media',
    ],
    rationale: 'Active exploitation without explicit written authorization from senior management (and third-party hosting providers where applicable) plus scoped Rules of Engagement exposes testers to criminal liability and uncontained production outages.',
    wrongReasons: [
      'Junior help-desk personnel lack legal or executive authority to authorize active simulated cyberattacks against corporate infrastructure.',
      'Obtaining documentation only after exploitation ends fails preventive governance and leaves unauthorized attacks legally unprotected.',
      'Announcing penetration test details publicly on social media tips off real attackers and invalidates realistic defensive evaluation.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'How does automated Vulnerability Scanning differ fundamentally from a manual Penetration Test during an assurance review?',
    answer: 'Scanning broadly inventories known potential flaws safely; pen-testing actively exploits them to prove impact',
    distractors: [
      'Scanning actively exploits servers to steal data; pen-testing reads policies passively',
      'Scanning requires zero software tools; pen-testing is completely automated with zero humans',
      'Scanning tests physical fire alarms; pen-testing audits annual financial depreciation',
    ],
    rationale: 'Vulnerability scanners run frequent broad automated checks to catalog missing patches and CVEs safely, whereas Penetration Testers chain and actively exploit vulnerabilities to demonstrate realistic business blast radius.',
    wrongReasons: [
      'Reversing active exploitation and passive discovery misstates the core scope boundary between scanning and penetration testing.',
      'Vulnerability scanning relies heavily on automated tools, whereas high-value penetration testing relies on skilled human adversary simulation.',
      'Both vulnerability scanning and penetration testing evaluate technical cyber defenses rather than fire alarms or accounting depreciation.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An IS auditor reviews a compromise of a live Linux treasury server where suspicious memory-resident malware is exfiltrating data. An operator proposes yanking the power cord immediately. Why must the forensic responder stop the operator?',
    answer: 'Hard shutdown wipes volatile RAM, sockets, and keys; isolate network and dump RAM first',
    distractors: [
      'Unplugging the server permanently wipes offsite immutable cloud backups',
      'Forensic guidelines forbid collecting evidence until attackers finish exfiltrating',
      'Powering off a server automatically triggers corporate physical fire alarms',
    ],
    rationale: 'Under the Order of Volatility, volatile data (CPU registers, RAM, live network connections, running processes, and in-memory encryption keys) vanishes upon power loss; contain via network isolation and acquire memory before powering down.',
    wrongReasons: [
      'Offsite immutable backups remain completely separate from the local server’s power cord to preserve volatile artifacts, write-blocked imaging, and courtroom admissibility.',
      'Network containment stops ongoing exfiltration immediately while preserving volatile memory for forensic capture—attackers are never left active.',
      'Removing server power causes an abrupt shutdown and volatile-evidence loss rather than triggering physical fire alarms.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which NIST SP 800-61 incident response phase immediately follows Detection and Analysis to stop malware from spreading laterally across the enterprise network before rebuilding hosts?',
    answer: 'Containment',
    distractors: [
      'Post-incident lessons learned',
      'Initial feasibility planning',
      'Annual budget forecasting',
    ],
    rationale: 'The NIST incident response sequence executes Preparation -> Detection & Analysis -> Containment -> Eradication -> Recovery -> Post-Incident Activity; isolating compromised hosts/accounts (Containment) stops active damage before Eradication begins.',
    wrongReasons: [
      'Post-incident lessons learned occurs at the very end after recovery completes to improve future defenses.',
      'Feasibility planning belongs to IT project acquisition rather than live cybersecurity incident response when verifying signed Rules of Engagement, containment order, and evidence custody.',
      'Annual budget forecasting is a financial governance cycle unrelated to immediate cyberattack triage to preserve volatile artifacts, write-blocked imaging, and courtroom admissibility.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'When creating a forensic copy of a suspect employee’s hard drive for potential criminal litigation, which technical hardware control guarantees the imaging process alters zero bytes on the original disk?',
    answer: 'Dedicated write-blocker paired with bit-stream imaging and SHA-256 hash verification',
    distractors: [
      'Opening the original disk directly inside Windows Explorer to browse folders',
      'Copying visible PDF files manually onto a shared corporate file folder',
      'Running a disk defragmentation tool on the suspect drive before imaging',
    ],
    rationale: 'Using a validated hardware write-blocker prevents the forensic workstation from writing metadata or timestamps to the original drive while capturing an exact bit-stream clone verified by matching SHA-256 cryptographic hashes.',
    wrongReasons: [
      'Mounting and browsing the original evidence drive directly modifies file access timestamps and taints legal admissibility.',
      'Manually copying visible files misses deleted artifacts, unallocated slack space, and OS metadata required in forensic bit-stream clones.',
      'Running disk defragmentation physically rearranges sectors and permanently destroys deleted forensic evidence under authorized security testing, NIST incident response, and forensics audits.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'How do Black-Box, Gray-Box, and White-Box penetration testing scopes differ when an organization designs its annual security testing plan?',
    answer: 'Black-box gives zero info; gray-box gives partial context; white-box gives full code/design',
    distractors: [
      'Black-box tests physical locks; gray-box tests HVAC; white-box tests payroll tax',
      'Black-box runs inside source code; white-box blocks all documentation from testers',
      'All three require zero executive authorization because testers are external',
    ],
    rationale: 'Black-box mirrors a zero-knowledge external attacker, White-box shares full network diagrams, credentials, and source code for maximum depth, and Gray-box models an insider or compromised standard account efficiently.',
    wrongReasons: [
      'The three box colors define tester prior-knowledge levels in security testing rather than physical locks, HVAC, or payroll.',
      'Reversing source-code visibility swaps Black-Box (zero knowledge) with White-Box (full internal transparency) under authorized security testing, NIST incident response, and forensics audits.',
      'Every penetration test scope—black, gray, or white—strictly requires signed executive authorization and Rules of Engagement.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'During a Social Engineering audit, 28% of finance employees click a simulated urgent "CEO wire request" email and type their corporate credentials into a fake login portal. What combination of controls best addresses this finding?',
    answer: 'Role-based phishing training paired with FIDO2 MFA and dual out-of-band callbacks',
    distractors: [
      'Publicly firing all employees who clicked while keeping single-factor passwords',
      'Removing email access permanently from the entire finance department',
      'Canceling all future phishing simulations so click statistics drop to zero',
    ],
    rationale: 'Technical safeguards (phishing-resistant FIDO2/WebAuthn MFA that binds to the real domain + out-of-band wire callbacks) combined with targeted non-punitive awareness training address both human and technical root causes.',
    wrongReasons: [
      'Punitive firing without fixing single-factor password vulnerability leaves the remaining workforce just as susceptible to the next realistic phish.',
      'Shutting off email for the finance department cripples legitimate business operations rather than securing authentication and wire workflows.',
      'Stopping simulations merely hides ongoing human vulnerability rather than strengthening organizational resilience to preserve volatile artifacts, write-blocked imaging, and courtroom admissibility.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Why must a forensic analyst ALWAYS perform investigative searching and malware analysis on a verified *working copy* rather than on the original seized evidence hard drive?',
    answer: 'Preserves the original media intact and unaltered to maintain courtroom admissibility',
    distractors: [
      'Original hard drives automatically erase themselves after one read pass',
      'Working copies run ten times faster than physical network firewalls',
      'Original drives cannot be hashed using SHA-256 cryptographic algorithms',
    ],
    rationale: 'Preserving the original seized media sealed in tamper-evident storage while analyzing verified hash-matched bit-stream copies ensures the original artifact stays pristine and defensible against courtroom tampering challenges.',
    wrongReasons: [
      'Magnetic and flash drives do not self-erase on read, yet accidental OS writes during live inspection can permanently taint evidence integrity.',
      'Forensic copy analysis addresses legal preservation rather than comparing disk speed against network firewalls to preserve volatile artifacts, write-blocked imaging, and courtroom admissibility.',
      'Original drives are hashed immediately through a write-blocker so their digest matches the verified bit-stream copy.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'During an incident response audit, the IS auditor reviews three major security incidents from the past year and finds zero Post-Incident Reviews ("Lessons Learned") were conducted after recovery. What governance benefit is lost?',
    answer: 'Root-cause fixes, playbook updates, and alert tuning never improve future defenses',
    distractors: [
      'Containment actions taken six months earlier are automatically reversed',
      'Backup tapes used during recovery become physically unreadable',
      'External penetration testers lose legal authorization for future tests',
    ],
    rationale: 'Post-Incident Reviews close the continuous-improvement loop—identifying why detection lagged, updating playbooks, patching systemic weaknesses, and preventing identical repeat breaches.',
    wrongReasons: [
      'Skipping post-incident reviews does not undo historical containment, yet it leaves the enterprise vulnerable to repeating the same incident.',
      'Historical backup media readability is governed by media maintenance and restore testing rather than post-incident meetings.',
      'Penetration testing authorization is governed separately by signed engagement letters and Rules of Engagement when verifying signed Rules of Engagement, containment order, and evidence custody.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'An IS auditor examines a company’s Incident Response Plan and finds that technical responders are instructed to call local police or publish press statements directly whenever they suspect a breach. What governance flaw should be corrected?',
    answer: 'External legal, regulatory, authority, and media notices must route via Legal and leadership',
    distractors: [
      'Technical responders should post live forensic RAM dumps publicly on social media',
      'Organizations must never notify regulators even when statutory breach laws apply',
      'Legal counsel should take over keyboard-level malware reverse engineering',
    ],
    rationale: 'Uncoordinated technical disclosures risk waiving legal privilege, violating statutory 72-hour notification rules, or releasing inaccurate statements; clear escalation trees route law-enforcement, regulatory, and media communications through Legal, PR, and Executive Leadership.',
    wrongReasons: [
      'Posting raw memory dumps publicly exposes sensitive customer secrets and active vulnerabilities to global attackers.',
      'Statutory frameworks like GDPR and state breach laws mandate timely regulatory notification managed formally by legal counsel.',
      'Technical CSIRT engineers perform malware triage while Legal manages privilege, regulatory notices, and law-enforcement liaison.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What is the primary distinction between an "Authenticated (Credentialed)" Vulnerability Scan and an "Unauthenticated" Vulnerability Scan during an infrastructure audit?',
    answer: 'Authenticated scans check local patches/configs; unauthenticated scans probe open ports',
    distractors: [
      'Authenticated scans run strictly against public external marketing websites remotely',
      'Unauthenticated scans inspect every local kernel registry key across hosts',
      'Authenticated scans disable network firewalls permanently during execution',
    ],
    rationale: 'Unauthenticated scans see only externally exposed network banners and ports (like an outside attacker), whereas Authenticated scans log in with read-only scan credentials to detect missing local OS/app patches and internal misconfigurations accurately.',
    wrongReasons: [
      'Authenticated scans are primarily executed across internal corporate servers and endpoints using scoped credentials rather than public-only probes.',
      'Without host credentials, unauthenticated scanners cannot inspect local OS patch tables or internal registry configurations.',
      'Credentialed scans communicate over permitted management ports without permanently disabling host firewalls under authorized security testing, NIST incident response, and forensics audits.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A fraudster calls the corporate help desk pretending to be a stressed CFO stranded at an airport and pressures the agent into disabling MFA on the CFO’s account immediately. Which social engineering tactic is being executed?',
    answer: 'Vishing with pretexting and authority pressure',
    distractors: [
      'Automated SQL union-based database injection',
      'Asymmetric RSA private-key mathematical factoring',
      'Physical datacenter HVAC condensation sabotage',
    ],
    rationale: 'Voice phishing (vishing) using an invented scenario (pretexting) and exploiting executive authority plus artificial urgency is a classic social-engineering attack—defeated by strict out-of-band identity verification rules.',
    wrongReasons: [
      'SQL injection manipulates database query strings via web inputs rather than impersonating executives over the telephone.',
      'Mathematical RSA factoring is a cryptanalytic attack against cipher keys rather than human telephone manipulation.',
      'HVAC sabotage targets physical cooling hardware rather than help-desk social engineering when verifying signed Rules of Engagement, containment order, and evidence custody.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'In an audit of a digital forensic evidence locker, what exact metadata must every Chain of Custody log entry capture whenever forensic media changes hands?',
    answer: 'Exhibit ID, SHA-256 hash, timestamp, giver/receiver signatures, and transfer purpose',
    distractors: [
      'Only the first name of the department intern who carried the cardboard box',
      'The estimated retail resale price of the suspect’s laptop hardware',
      'A generic yearly summary stating all drives remained inside the building',
    ],
    rationale: 'Courtroom admissibility demands an unbroken chronological log recording unique exhibit IDs, SHA-256 integrity hashes, timestamps, named signatures of both giver and receiver, and exact purpose for every single transfer or access.',
    wrongReasons: [
      'Informal first-name notes without timestamps, signatures, or hashes leave fatal custody gaps that opposing counsel will exclude in court.',
      'Hardware retail value is irrelevant to proving continuous tamper-free forensic custody when verifying signed Rules of Engagement, containment order, and evidence custody.',
      'Broad annual generalizations cannot prove who accessed or handled specific evidence drives on any given day.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'While auditing a cloud-hosted application’s vulnerability management program, the auditor sees 1,200 open medium/high CVEs sitting unpatched because the remediation SLA treats every CVE identically regardless of exploitability or internet exposure. What prioritization model should be recommended?',
    answer: 'Risk-based triage weighting active exploits (KEV/EPSS), asset criticality, and reachability',
    distractors: [
      'Alphabetical remediation sorting strictly by software vendor company name',
      'Ignoring all high CVEs until every single informational low warning is closed',
      'Turning off vulnerability scanners until backlog numbers fall to zero',
    ],
    rationale: 'Risk-based vulnerability management prioritizes actively exploited internet-facing flaws on crown-jewel assets (using CVSS + CISA KEV + EPSS + business context) ahead of theoretical non-exploited flaws on isolated servers.',
    wrongReasons: [
      'Sorting patches alphabetically by vendor name ignores exploit urgency and leaves internet-facing zero-days exposed when verifying signed Rules of Engagement, containment order, and evidence custody.',
      'Fixing trivial informational items ahead of actively exploited critical CVEs inverts risk management completely to preserve volatile artifacts, write-blocked imaging, and courtroom admissibility.',
      'Disabling scanners conceals mounting cyber risk without remediating a single underlying vulnerability under authorized security testing, NIST incident response, and forensics audits.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'cisa-p4-protection-information-assets', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Why is an independent "Red Team / Blue Team" purple-team exercise valuable during mature enterprise security assurance audits?',
    answer: 'Tests realistic adversary tactics while measuring live SOC detection and containment speed',
    distractors: [
      'Guarantees zero future software defects across all vendor commercial code',
      'Eliminates the need for formal Change Management or backup testing',
      'Allows internal employees to attack competitor company websites legally',
    ],
    rationale: 'Adversary emulation (Red Team) collaborating with defenders (Blue Team) validates real-world detection telemetry, alert escalation, and containment playbooks—strengthening mean time to detect (MTTD) and respond (MTTR).',
    wrongReasons: [
      'Simulated adversary exercises measure defensive readiness rather than guaranteeing defect-free third-party commercial software to preserve volatile artifacts, write-blocked imaging, and courtroom admissibility.',
      'Purple-team drills complement—never replace—disciplined change management and backup restoration controls under authorized security testing, NIST incident response, and forensics audits.',
      'Authorized exercises stay strictly inside the organization’s own scoped assets; attacking external competitors is illegal.',
    ],
  },
];

module.exports = { CISA_ITEMS_D3_D4 };
