'use strict';

// Study Layers for ISC2 Certified Cloud Security Professional (CCSP) (`isc2-ccsp-foundation-pilot`):
// 4 quickReference, 30 glossary, 6 playbooks, 4 unique unscored ISC2 CCSP workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { CCSP_UNITS, CCSP_TOPICS } = require('./isc2_ccsp_blueprint.cjs');

function buildCcspStudyLayers({ items, chapters }) {
  const byTopic = (tid) => items.filter((it) => it.topicId === tid).map((it) => it.id);

  const quickReference = [
    {
      id: 'ccsp-qr-01',
      unitId: CCSP_UNITS[0].id,
      title: 'D1 Quick Reference: NIST 800-145, ISO 17789, Data Lifecycle, Crypto/KMS & DLP/IRM',
      formulas: [
        'NIST SP 800-145: 5 Traits (On-Demand, Broad Network, Resource Pooling, Rapid Elasticity, Measured Service) | 3 Models (IaaS/PaaS/SaaS) | 4 Deployments (Public/Private/Community/Hybrid)',
        'Cloud Data Lifecycle: Create (Classify/Tag) -> Store (Encrypt/ACL) -> Use (RAM/Mask) -> Share (DLP/IRM) -> Archive (Keys/WORM) -> Destroy (Crypto-Shred)',
        'M-of-N Bit-Splitting / Shamir Thresholds: Tolerates (N - K) lost shards | Resists up to (K - 1) compromised shards with zero plaintext leakage',
        'Erasure Coding Overhead: (Data + Parity) / Data (e.g., 8+4 = 1.5x storage vs. 3.0x triple mirroring -> 50% storage reduction)',
        'DLP Detection Metrics: Precision = TP/(TP+FP) | Recall = TP/(TP+FN) | False Positive Rate = FP/(FP+TN)',
      ],
      decisionRules: [
        'Always anchor Shared Responsibility by service model: customer owns guest OS+ in IaaS, app/code in PaaS, and data governance, classification, IAM provisioning, and endpoints in ALL models including SaaS.',
        'Use Tokenization (vault lookup) to shrink PCI-DSS scope, Static Masking for dev/test clones, Dynamic Masking for live role views, Crypto-Shredding for multi-tenant destruction, and HYOK only when sovereignty outweighs SaaS indexing.',
        'Deploy DLP to stop unauthorized data exfiltration across rest/motion/use; deploy IRM/DRM to enforce persistent print/copy/expiration controls inside files shared with external partners; override scheduled deletion immediately on Legal Hold.',
      ],
      cautions: [
        'Pseudonymization is reversible and remains regulated personal data under GDPR—only irreversible Anonymization exits GDPR scope.',
        'Do not confuse Vendor Lock-In (high switching cost from proprietary APIs) with Vendor Lock-Out (CSP bankruptcy or failure blocking data retrieval).',
      ],
    },
    {
      id: 'ccsp-qr-02',
      unitId: CCSP_UNITS[1].id,
      title: 'D2 Quick Reference: Tier I-IV Redundancy, SDN/Zero Trust, Storage Hygiene, Threat Models & Cloud BCDR',
      formulas: [
        'Uptime Institute Tiers: Tier I = 99.671% (28.8h) | Tier II = 99.741% (22.7h) | Tier III = 99.982% (1.6h, Concurrent Maint.) | Tier IV = 99.995% (26.3m, 2N Fault Tolerant)',
        'Composite Availability: Serial = A1 x A2 (lowers uptime) | Parallel Active-Active = 1 - (1 - A1)(1 - A2) (raises uptime)',
        'BCDR Recovery Invariant: RTO + WRT <= MTD | RPO Data Loss Ceiling = RPO_minutes x Transactions_per_minute',
        'Quantitative Cloud Risk: SLE = AssetValue x ExposureFactor | ALE = SLE x ARO | ROSI = ((ALE_before - ALE_after - ControlCost) / ControlCost) x 100%',
        'DREAD Average Severity: (Damage + Reproducibility + Exploitability + AffectedUsers + Discoverability) / 5',
      ],
      decisionRules: [
        'Protect the Cloud Management Plane APIs with phishing-resistant MFA and strict IAM first, isolate east-west workload traffic with microsegmentation, and enforce NIST SP 800-207 Zero Trust (PE/PA/PEP).',
        'Match cloud storage properly: Object (REST metadata blobs, block public access), Block/Volume (OS/DB disks), File (shared POSIX NFS/SMB); never write durable records onto ephemeral local scratch disks.',
        'Audit fourth-party (subprocessor) concentration when SaaS vendors share an underlying IaaS provider, store ransomware-resistant backups in an isolated WORM account, and use Parallel Testing for safe full failover validation.',
      ],
      cautions: [
        'Deleting records from a live database NEVER removes them from older volume snapshots—encrypt, restrict sharing, and prune snapshots continuously.',
        'Never set RTO equal to MTD without reserving Work Recovery Time (WRT) for transaction verification and business cutover.',
      ],
    },
    {
      id: 'ccsp-qr-03',
      unitId: CCSP_UNITS[2].id,
      title: 'D3 Quick Reference: DevSecOps SSDLC, SAST/DAST/IAST/SCA, OWASP/SSRF, Federation IAM & Runtime Shields',
      formulas: [
        'SSDLC Shift-Left: Catch architectural flaws in Requirements/Design (Threat Modeling) -> Lowest remediation cost',
        'AppSec Testing Stack: SAST (Static White-Box) + DAST (Dynamic Black-Box) + IAST (Instrumented Hybrid) + SCA (Open-Source CVEs & SPDX/CycloneDX SBOM) + Fuzzing',
        'Cloud SSRF Target: 169.254.169.254 (Instance Metadata Service) -> Mitigate with IMDSv2 session PUT token + hop limit + egress allowlist',
        'Federation Protocol Stack: SAML 2.0 (XML Enterprise SSO) | OAuth 2.0 (Delegated AuthZ Scopes) | OpenID Connect (AuthN JWT ID Token atop OAuth 2.0)',
        'CASB Modes: API Mode (Out-of-Band SaaS) | Forward Proxy (Managed Endpoints) | Reverse Proxy (Unmanaged BYOD via IdP Redirect)',
      ],
      decisionRules: [
        'Block cloud misconfigurations before provisioning using CI/CD IaC Policy-as-Code gates, enforce separation of duties in pipelines, and obtain written CSP authorization strictly within tenant scope prior to penetration tests.',
        'Defeat BOLA/IDOR with server-side object-level tenant ownership checks on every API call, defeat SQL/NoSQL injection with parameterized queries, and strip hardcoded credentials via dynamic Secrets Management + JIT PAM.',
        'Pair edge WAF (Layer 7 HTTP filtering) with internal RASP (execution-context self-defense), enforce container image signing via Admission Controllers, and assign per-function least-privilege IAM roles in Serverless.',
      ],
      cautions: [
        'OAuth 2.0 by itself handles delegated authorization, NOT user authentication—pair with OpenID Connect (OIDC) for identity authentication.',
        'Standard Linux containers share the host OS kernel (weaker isolation than Type 1 hypervisor VMs) unless wrapped in microVM sandboxes like Firecracker or gVisor.',
      ],
    },
    {
      id: 'ccsp-qr-04',
      unitId: CCSP_UNITS[3].id,
      title: 'D4 Quick Reference: Cloud SecOps/SOAR, ISO 27037 Forensics, GDPR/HIPAA/PCI & SOC/ISO/STAR Assurance',
      formulas: [
        'GDPR Notification & Fines: 72-hour supervisory authority notice | Tier 2 Max Fine = max(EUR 20M, 4% Global Turnover) | Tier 1 = max(EUR 10M, 2%)',
        'ISO/IEC 27037 Evidence Chain: Identify -> Collect -> Acquire -> Preserve | Order of Volatility: RAM/Sockets FIRST before terminating VM',
        'AICPA SOC Matrix: SOC 1 (Financial ICFR) | SOC 2 (5 TSC, Restricted Detail) | SOC 3 (Public Badge) | Type I (1 Date) vs Type II (6-12 Months Ops)',
        'ISO Cloud & Privacy Standards: ISO/IEC 27017 (Cloud Security Controls) | ISO/IEC 27018 (PII in Public Clouds) | ISO/IEC 27050 (eDiscovery)',
        'CSA STAR Levels: Level 1 (CAIQ Self-Assessment) -> Level 2 (Third-Party CCM Audit/Cert) -> Level 3 (Continuous Monitoring/Auditing)',
      ],
      decisionRules: [
        'Harden golden images to CIS Benchmarks and enforce Immutable Infrastructure (rebuild & replace via CI/CD) instead of manual SSH patching; pair SIEM correlation with SOAR automated containment playbooks.',
        'During cloud incidents, isolate compromised instances via quarantine security groups and dump RAM/snapshots with SHA-256 hashes and Chain of Custody BEFORE terminating workloads; never request physical seizure of shared multi-tenant SANs.',
        'Execute a HIPAA BAA before storing ePHI, use SCCs (third-party) or BCRs (intra-group) for EEA cross-border transfers, and demand SOC 2 Type II + ISO 27017/27018 + Right-to-Audit SLA terms during CSP due diligence.',
      ],
      cautions: [
        'Under GDPR, the cloud customer deciding purpose and means is the Data Controller (primary legal liability), while the CSP is the Data Processor.',
        'Hosting a payment application on a PCI-DSS certified IaaS provider does NOT automatically certify the customer application or cardholder data environment.',
      ],
    },
  ];

  const glossary = [
    { term: 'NIST SP 800-145 Five Essential Characteristics', definition: 'On-Demand Self-Service, Broad Network Access, Resource Pooling, Rapid Elasticity, and Measured Service defining true cloud computing.', unitId: CCSP_UNITS[0].id },
    { term: 'Shared Responsibility Matrix', definition: 'Operational division across IaaS, PaaS, and SaaS shifting infrastructure tasks to the CSP while the customer permanently retains data governance, classification, IAM, and legal accountability.', unitId: CCSP_UNITS[0].id },
    { term: 'Portability vs. Interoperability', definition: 'Portability is migrating workloads and data between clouds with minimal rework (OCI/OVF); Interoperability is distinct systems communicating seamlessly via open APIs and standards.', unitId: CCSP_UNITS[0].id },
    { term: 'Vendor Lock-In vs. Vendor Lock-Out', definition: 'Lock-In is prohibitive switching cost from proprietary APIs or egress fees; Lock-Out is inability to recover data due to CSP bankruptcy, outage, or sudden termination.', unitId: CCSP_UNITS[0].id },
    { term: 'Cloud Data Lifecycle (C-S-U-S-A-D)', definition: 'Six continuous phases—Create, Store, Use, Share, Archive, and Destroy—where classification starts at Create and multi-tenant sanitization finishes via Crypto-Shredding at Destroy.', unitId: CCSP_UNITS[0].id },
    { term: 'Data Dispersion (Bit-Splitting / Shamir M-of-N)', definition: 'Splitting encrypted data into N shards across independent nodes so K shards reconstruct plaintext (tolerating N-K outages) while fewer than K stolen shards leak zero information.', unitId: CCSP_UNITS[0].id },
    { term: 'BYOK vs. HYOK vs. CMEK', definition: 'CMEK manages keys in cloud KMS; BYOK imports customer-generated keys into CSP KMS/HSM; HYOK keeps root keys inside a customer external HSM for maximum sovereignty.', unitId: CCSP_UNITS[0].id },
    { term: 'Tokenization vs. Format-Preserving Encryption', definition: 'Tokenization maps sensitive fields (e.g., PANs) to random non-mathematical values in an isolated vault (cutting PCI scope), whereas FPE transforms plaintext mathematically with a key.', unitId: CCSP_UNITS[0].id },
    { term: 'Anonymization vs. Pseudonymization', definition: 'Anonymization irreversibly destroys re-identification links (exiting GDPR scope), whereas Pseudonymization uses reversible aliases that remain regulated personal data.', unitId: CCSP_UNITS[0].id },
    { term: 'Information Rights Management (IRM / E-DRM)', definition: 'File-centric protection embedding persistent print, copy, forward, expiration, and remote revocation controls inside documents even after authorized external partners download them.', unitId: CCSP_UNITS[0].id },
    { term: 'Uptime Institute Tier III vs. Tier IV', definition: 'Tier III (99.982%, ~1.6h/yr) is Concurrently Maintainable for planned work without outage; Tier IV (99.995%, ~26.3m/yr) adds 2N Fault Tolerance surviving unplanned failures.', unitId: CCSP_UNITS[1].id },
    { term: 'Type 1 Bare-Metal Hypervisor & VM Escape', definition: 'Hypervisor running directly on physical datacenter hardware isolating multi-tenant VMs; VM Escape is a critical exploit breaking guest isolation to compromise the host hypervisor.', unitId: CCSP_UNITS[1].id },
    { term: 'Software-Defined Networking (SDN) & Microsegmentation', definition: 'Decoupling centralized Control/Management planes from Data Plane forwarding to enforce granular workload-level firewall and mTLS policies blocking east-west lateral movement.', unitId: CCSP_UNITS[1].id },
    { term: 'Zero Trust Architecture (NIST SP 800-207)', definition: 'Security paradigm eliminating implicit network trust by continuously verifying identity, device posture, and least privilege via Policy Engine, Policy Administrator, and Policy Enforcement Point.', unitId: CCSP_UNITS[1].id },
    { term: 'Cloud Management Plane Security', definition: 'Protecting high-impact provider consoles, CLI, and orchestration REST APIs with phishing-resistant MFA, short-lived tokens, and strict IAM because compromise controls the entire tenant.', unitId: CCSP_UNITS[1].id },
    { term: 'Snapshot Hygiene & WORM Object Lock', definition: 'Encrypting, blocking public sharing, and pruning stale point-in-time volume snapshots that retain shadow PII, while using Write-Once-Read-Many locks to stop ransomware backup deletion.', unitId: CCSP_UNITS[1].id },
    { term: 'STRIDE, PASTA & DREAD Threat Modeling', definition: 'STRIDE classifies six threat classes; PASTA runs a seven-stage risk-centric attack simulation aligned to business objectives; DREAD averages five severity factors.', unitId: CCSP_UNITS[1].id },
    { term: 'BCDR Invariant (RTO + WRT <= MTD) & RPO', definition: 'Infrastructure recovery (RTO) plus business validation (WRT) must not exceed Maximum Tolerable Downtime (MTD); RPO defines the maximum tolerable data-loss window.', unitId: CCSP_UNITS[1].id },
    { term: 'Shift-Left DevSecOps & Policy-as-Code', definition: 'Embedding design-phase threat modeling and automated CI/CD IaC policy checks (e.g., OPA/Checkov) to block insecure cloud templates before provisioning.', unitId: CCSP_UNITS[2].id },
    { term: 'SAST, DAST, IAST & SCA/SBOM', definition: 'SAST inspects source statically; DAST probes live apps externally; IAST instruments running code; SCA audits third-party open-source CVEs and builds SPDX/CycloneDX SBOMs.', unitId: CCSP_UNITS[2].id },
    { term: 'SSRF & Instance Metadata Service (IMDSv2)', definition: 'Server-Side Request Forgery tricks cloud apps into querying 169.254.169.254 to steal VM IAM role credentials—mitigated by requiring IMDSv2 session PUT tokens and egress blocks.', unitId: CCSP_UNITS[2].id },
    { term: 'BOLA / IDOR (Broken Object Level Authorization)', definition: 'Top cloud API flaw where an authenticated caller modifies an object or tenant identifier to read or alter another tenant record due to missing server-side ownership checks.', unitId: CCSP_UNITS[2].id },
    { term: 'SAML 2.0, OAuth 2.0 & OpenID Connect (OIDC)', definition: 'SAML 2.0 delivers XML enterprise SSO assertions; OAuth 2.0 handles delegated API authorization scopes; OIDC adds JWT-based user authentication directly atop OAuth 2.0.', unitId: CCSP_UNITS[2].id },
    { term: 'Cloud Access Security Broker (CASB)', definition: 'Policy enforcement point providing SaaS visibility, compliance, DLP, and threat protection via API mode, Forward Proxy (managed devices), or Reverse Proxy (unmanaged BYOD).', unitId: CCSP_UNITS[2].id },
    { term: 'WAF vs. RASP & Container Image Signing', definition: 'WAF filters external Layer 7 HTTP traffic; RASP defends inside the live runtime with execution context; cryptographic image signing verified by Admission Controllers prevents untrusted containers.', unitId: CCSP_UNITS[2].id },
    { term: 'Immutable Infrastructure & CIS Benchmarks', definition: 'Operational model banning in-place SSH edits on production servers and instead redeploying fresh CI/CD golden images hardened against CIS Benchmarks to eliminate configuration drift.', unitId: CCSP_UNITS[3].id },
    { term: 'SIEM vs. SOAR', definition: 'SIEM aggregates, normalizes, and correlates time-synced cloud logs into alerts; SOAR orchestrates automated incident-response playbooks to contain threats via cloud APIs.', unitId: CCSP_UNITS[3].id },
    { term: 'ISO/IEC 27037, Order of Volatility & Chain of Custody', definition: 'Digital forensics standard (Identify, Collect, Acquire, Preserve) requiring RAM/network capture before VM shutdown, SHA-256 hashing, and unbroken custody documentation.', unitId: CCSP_UNITS[3].id },
    { term: 'GDPR Controller/Processor, 72-Hr Notice & SCCs', definition: 'Cloud customer is Data Controller (primary liability, 72h breach notice, up to max EUR 20M or 4% turnover), CSP is Processor, and SCCs/BCRs legalize non-EEA data transfers.', unitId: CCSP_UNITS[3].id },
    { term: 'SOC 1/2 Type I & II, ISO 27017/27018 & CSA STAR', definition: 'SOC 1 covers financial controls; SOC 2 Type II validates 6-12 months of Trust Services operating effectiveness; ISO 27017/27018 govern cloud controls and PII; CSA STAR tiers assurance L1-L3.', unitId: CCSP_UNITS[3].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'ccsp-pb-01',
      unitId: CCSP_UNITS[0].id,
      title: 'Separating Shared Responsibility, Portability vs. Interoperability & Lock-In vs. Lock-Out',
      misconception: 'Assuming SaaS transfers data accountability to the CSP, reversing portability and interoperability, or confusing vendor lock-in with CSP bankruptcy lock-out.',
      remediationSteps: [
        'Anchor every Shared Responsibility question on the service model (IaaS/PaaS/SaaS) and remember the customer permanently owns data governance, classification, IAM provisioning, and regulatory liability.',
        'Use root words cleanly: Portability = transporting workloads/data cleanly between clouds (OCI/OVF); Interoperability = systems communicating seamlessly across clouds via open standards (REST, SAML, OIDC).',
        'Mitigate Vendor Lock-In with open APIs and portable containers, and mitigate Vendor Lock-Out (CSP insolvency/outage) with contractual exit SLAs, escrow, and independent secondary-cloud backups.',
      ],
      practiceItemIds: [...byTopic('1.1').slice(0, 3), ...byTopic('1.2').slice(0, 3)],
    },
    {
      id: 'ccsp-pb-02',
      unitId: CCSP_UNITS[0].id,
      title: 'Mastering Cloud Cryptography, Masking vs. Tokenization, Anonymization & DLP vs. IRM',
      misconception: 'Treating pseudonymization as GDPR-exempt, confusing tokenization with encryption, choosing DLP for post-download file rights, or asking for physical disk destruction in multi-tenant clouds.',
      remediationSteps: [
        'Apply the Cloud Data Lifecycle in sequence: classify at Create, protect RAM at Use, govern Share with DLP (block leaks) + IRM/DRM (persistent file print/copy/expiry rights), and sanitize via Crypto-Shredding at Destroy.',
        'Separate obfuscation precisely: Static Masking = dev/test database clones; Dynamic Masking = live role-based redaction; Tokenization = random vault lookup slashing PCI scope; Pseudonymization = reversible (still GDPR PII).',
        'Verify M-of-N Shamir dispersion math (`N - K` lost tolerated, `K - 1` compromised resisted) and remember Legal Hold immediately overrides automated lifecycle retention deletion.',
      ],
      practiceItemIds: [...byTopic('1.3').slice(0, 2), ...byTopic('1.4').slice(0, 2), ...byTopic('1.5').slice(0, 2)],
    },
    {
      id: 'ccsp-pb-03',
      unitId: CCSP_UNITS[1].id,
      title: 'Fixing Tier III vs. Tier IV Confusion, Snapshot Shadow PII & Zero Trust Management Plane Gaps',
      misconception: 'Thinking Tier III guarantees unplanned fault tolerance, assuming live database deletions purge older volume snapshots, or relying solely on north-south firewalls inside a VPC.',
      remediationSteps: [
        'Distinguish Uptime Institute Tier III (`99.982%`, `~1.6h/yr`, Concurrently Maintainable for planned work) from Tier IV (`99.995%`, `~26.3m/yr`, 2N Fault Tolerant for unplanned failures).',
        'Protect the Cloud Management Plane APIs with phishing-resistant MFA and short-lived credentials, isolate east-west traffic via Microsegmentation, and enforce NIST SP 800-207 Zero Trust (PE/PA/PEP).',
        'Enforce Snapshot Hygiene (encrypt all snapshots, block public sharing, prune stale copies) and never write durable records to ephemeral local instance storage.',
      ],
      practiceItemIds: [...byTopic('2.1').slice(0, 2), ...byTopic('2.2').slice(0, 2), ...byTopic('2.3').slice(0, 2)],
    },
    {
      id: 'ccsp-pb-04',
      unitId: CCSP_UNITS[1].id,
      title: 'Solving Quantitative SLE/ALE/ROSI, Multi-Region Composite SLA & BCDR RTO+WRT<=MTD Math',
      misconception: 'Setting RTO equal to MTD without reserving WRT, multiplying availabilities for active-active parallel regions, or deploying controls with negative ROSI.',
      remediationSteps: [
        'Verify `SLE = AV * EF`, `ALE = SLE * ARO`, and `ROSI = (ALE_before - ALE_after - Cost) / Cost`; never approve a safeguard whose annual cost exceeds annual risk reduction unless legally mandated.',
        'Compute Serial availability as `A1 * A2` (reduces uptime) versus Parallel multi-region availability as `1 - (1 - A1)(1 - A2)` (dramatically improves uptime).',
        'Enforce `RTO + WRT <= MTD`, calculate RPO data-loss ceilings (`RPO * tx/min`), protect backups in a separate WORM-locked account against ransomware, and validate with Parallel Testing.',
      ],
      practiceItemIds: [...byTopic('2.4').slice(0, 3), ...byTopic('2.5').slice(0, 3)],
    },
    {
      id: 'ccsp-pb-05',
      unitId: CCSP_UNITS[2].id,
      title: 'Untangling SAST/DAST/IAST/SCA, SSRF Metadata Defense & OAuth 2.0 vs. OIDC vs. SAML',
      misconception: 'Claiming OAuth 2.0 authenticates users, expecting SAST to detect live runtime flaws or third-party library CVEs, or thinking JWTs automatically stop BOLA/IDOR.',
      remediationSteps: [
        'Map testing cleanly: SAST = static first-party source; DAST = live external black-box; IAST = live instrumented hybrid; SCA = third-party open-source CVEs & SBOMs; Fuzzing = malformed inputs.',
        'Block cloud SSRF metadata theft (`169.254.169.254`) with IMDSv2 + egress allowlists, stop BOLA/IDOR via server-side tenant object ownership checks, and use parameterized queries for injection.',
        'Distinguish SAML 2.0 (XML enterprise SSO), OAuth 2.0 (delegated authorization), and OIDC (JWT authentication over OAuth 2.0); use Reverse Proxy CASB for unmanaged BYOD and RASP inside runtime.',
      ],
      practiceItemIds: [...byTopic('3.1').slice(0, 1), ...byTopic('3.2').slice(0, 1), ...byTopic('3.3').slice(0, 2), ...byTopic('3.4').slice(0, 1), ...byTopic('3.5').slice(0, 1)],
    },
    {
      id: 'ccsp-pb-06',
      unitId: CCSP_UNITS[3].id,
      title: 'Preventing Cloud Forensics Volatility Loss, GDPR Role Reversals & SOC Type I vs. Type II Traps',
      misconception: 'Terminating a compromised VM before dumping RAM, labeling the CSP as GDPR Data Controller, or accepting SOC 1 / SOC 2 Type I / SOC 3 as year-round security operating proof.',
      remediationSteps: [
        'During cloud incidents, isolate via quarantine security groups first, capture RAM/network state per Order of Volatility and ISO/IEC 27037, snapshot volumes into a forensic account, and record SHA-256 hashes for Chain of Custody.',
        'Under GDPR, the cloud customer is the Data Controller (72-hour breach reporting, Tier-2 fine cap `max(EUR 20M, 4%)`), the CSP is the Data Processor, and SCCs/BCRs govern non-EEA transfers; sign a HIPAA BAA before uploading ePHI.',
        'Demand SOC 2 Type II (6–12 months operating effectiveness across Trust Services Criteria), verify ISO/IEC 27017 (cloud controls) & ISO/IEC 27018 (cloud PII), and enforce CIS-hardened Immutable Infrastructure + SOAR.',
      ],
      practiceItemIds: [...byTopic('4.1').slice(0, 1), ...byTopic('4.2').slice(0, 1), ...byTopic('4.3').slice(0, 1), ...byTopic('4.4').slice(0, 1), ...byTopic('4.5').slice(0, 2)],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'ccsp-ws-01-cloud-data-lifecycle-sovereignty-design',
      title: 'Workshop 1: Multi-Cloud Data Sovereignty, KMS/HYOK Architecture, Bit-Splitting & DLP/IRM Governance',
      chapterId: 'ccsp-ch-01',
      unitId: CCSP_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A multinational wealth-management firm is migrating regulated client portfolios and payment analytics into a multi-cloud architecture (IaaS + SaaS): (1) delineate the exact Shared Responsibility boundaries for the SaaS CRM vs. IaaS analytics cluster and design contractual/technical mitigations against both Vendor Lock-In and Vendor Lock-Out; (2) map concrete controls across all six phases of the Cloud Data Lifecycle, including a 4-of-7 Shamir data dispersion design (stating exact lost-node tolerance and compromised-shard confidentiality limit); (3) recommend when to apply Tokenization, Static vs. Dynamic Masking, HYOK vs. BYOK, and Crypto-Shredding; and (4) distinguish DLP from IRM/DRM for files shared with external auditors while handling an active regulatory subpoena.',
      stimulus: 'IaaS vs SaaS SRM + Lock-In vs Lock-Out | C-S-U-S-A-D + 4-of-7 Shamir (3 lost / 3 compromised) | HYOK/BYOK + Tokenization + Masking + Crypto-Shredding | DLP vs IRM + Legal Hold.',
      taskParts: [
        'Contrast IaaS vs. SaaS customer obligations (highlighting permanent customer data accountability) and specify distinct engineering/contractual defenses for Vendor Lock-In vs. Vendor Lock-Out.',
        'Assign controls to Create, Store, Use, Share, Archive, and Destroy, and verify the exact resilience and confidentiality thresholds of a 4-of-7 Shamir bit-splitting scheme.',
        'Select between Tokenization, Static/Dynamic Masking, BYOK/HYOK, DLP, IRM/DRM, and Legal Hold for each business workflow.',
      ],
      planningFrame: [
        { step: '1. SRM & Lock-In/Lock-Out', guidance: 'In **IaaS**, the firm secures guest OS, runtime, apps, IAM, and data; in **SaaS**, the CSP runs the stack, yet the firm permanently owns **data classification, customer data security, IAM lifecycle, and regulatory accountability**. Mitigate **Vendor Lock-In** via OCI containers, open APIs, and standard SQL exports (portability); mitigate **Vendor Lock-Out** (CSP bankruptcy/shutdown) via contractual data-return SLAs, escrowed schemas, and automated encrypted backups in an independent secondary cloud.' },
        { step: '2. Lifecycle & 4-of-7 Shamir', guidance: 'Classify and label portfolios immediately at **Create**; encrypt at rest with KMS envelope keys at **Store**; protect active RAM with confidential compute/dynamic masking at **Use**; govern **Share** via DLP & IRM; retain archival keys/open formats at **Archive**; and execute **Crypto-Shredding** at **Destroy**. In **4-of-7** bit-splitting, `7 - 4 = 3` simultaneous storage node failures are tolerated without data loss, and up to `4 - 1 = 3` stolen shards disclose zero plaintext.' },
        { step: '3. Obfuscation, HYOK & IRM/Hold', guidance: 'Use **Tokenization** (isolated random vault) to cut PCI-DSS scope on payment numbers, **Static Masking** for QA database clones, and **Dynamic Masking** for live advisor screens. Use **BYOK** (imported HSM keys) for broad cloud compatibility and **HYOK** (external customer HSM) only for top-tier sovereign data (accepting loss of SaaS server-side search). Enforce **DLP** to stop unauthorized leaks, **IRM/DRM** to lock print/copy/expiry inside auditor-downloaded PDFs, and an immediate **Legal Hold** suspending automated lifecycle purge during the subpoena.' },
      ],
      sampleOutline: [
        'Shared Responsibility & Exit Resilience: Document that customer data governance, classification, IAM provisioning, and legal accountability stay with the firm across both IaaS and SaaS (with IaaS adding guest OS/network/application patching). Defeat Vendor Lock-In using portable OCI containers and standard open APIs, and defeat Vendor Lock-Out using exit-assistance contract clauses and independent encrypted cross-cloud backups.',
        'Six-Phase Lifecycle & 4-of-7 Bit-Splitting: Enforce automated tagging at Create, AES-256-GCM envelope encryption at Store, dynamic redaction at Use, DLP/IRM at Share, key preservation at Archive, and Crypto-Shredding at Destroy. Configure 4-of-7 Shamir dispersion across independent zones so the system survives up to 3 lost nodes (`7 - 4`) while leaking zero intelligible data even if 3 shards (`4 - 1`) are compromised.',
        'Targeted Data Controls & Legal Hold: Shrink PCI-DSS scope via vault Tokenization, sanitize staging clones with Static Masking, redact live support views with Dynamic Masking, apply HYOK strictly to highest-sovereignty assets (noting search trade-offs), wrap external auditor files in persistent IRM/DRM alongside network/API DLP, and trigger Legal Hold immediately upon subpoena receipt to override scheduled deletions.',
      ],
      commonPitfalls: [
        'Conflating Vendor Lock-In with Vendor Lock-Out or claiming pseudonymized client data is exempt from privacy regulations.',
        'Selecting network DLP instead of file-embedded IRM/DRM to restrict printing and expiration on files already downloaded by external auditors.',
      ],
      successCriteria: [
        'IaaS vs. SaaS Shared Responsibility and Lock-In vs. Lock-Out distinctions are technically and contractually accurate.',
        'All six Cloud Data Lifecycle phases and 4-of-7 Shamir math (3 lost tolerated, 3 compromised resisted) are exact.',
        'Tokenization, Static/Dynamic Masking, BYOK vs. HYOK trade-off, Crypto-Shredding, DLP vs. IRM, and Legal Hold override are complete.',
      ],
    },
    {
      id: 'ccsp-ws-02-infra-zero-trust-risk-bcdr-architecture',
      title: 'Workshop 2: Tier IV Infrastructure, SDN Zero Trust, Quantitative Risk (ROSI) & Multi-Region Cloud BCDR',
      chapterId: 'ccsp-ch-02',
      unitId: CCSP_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A cloud security architect is designing a mission-critical payment platform: (1) justify Uptime Institute Tier IV over Tier III for physical hosting and design SDN microsegmentation, NIST SP 800-207 Zero Trust (PE/PA/PEP), and Management Plane hardening while eliminating snapshot data-remanence leaks; (2) evaluate a risk scenario where a `$2,000,000` cloud ledger faces a `30%` Exposure Factor at `ARO = 0.50`, and compute SLE, ALE, and ROSI for an `$80,000/yr` cloud security platform that lowers ALE to `$60,000/yr` while noting fourth-party SaaS concentration risks; and (3) verify whether an architecture with `RTO = 4h` and `WRT = 2h` meets `MTD = 6h`, calculate composite availability for two parallel `99.5%` active-active regions vs. two serial `99.9%` services, and specify ransomware-resistant backups and BCDR testing.',
      stimulus: 'Tier IV (99.995%, 26.3m) vs Tier III | SDN Microseg + Zero Trust + Snapshot Hygiene | SLE=$600k, ALE=$300k, ROSI=200% | RTO 4h + WRT 2h <= MTD 6h + Parallel 99.9975% vs Serial 99.8001% + WORM + Parallel Test.',
      taskParts: [
        'Compare Tier III vs. Tier IV availability/downtime and specify SDN microsegmentation, Zero Trust PE/PA/PEP, Management Plane hardening, and Snapshot Hygiene controls.',
        'Calculate exact SLE, ALE, and ROSI values from the ledger metrics, map STRIDE/PASTA usage, and address fourth-party subprocessor concentration risk.',
        'Validate `RTO + WRT <= MTD`, compute both parallel (`99.5% || 99.5%`) and serial (`99.9% x 99.9%`) composite SLAs, and design WORM backups plus Parallel Testing.',
      ],
      planningFrame: [
        { step: '1. Tier IV, SDN/ZTA & Snapshots', guidance: 'Select **Tier IV** (`99.995%`, `26.28 min/yr`, 2N fault tolerant against *unplanned* failures) over Tier III (`99.982%`, `94.61 min/yr`, planned maintenance only). Enforce **SDN microsegmentation** for east-west containment, **NIST SP 800-207 Zero Trust** (`Policy Engine -> Policy Administrator -> Policy Enforcement Point`), phishing-resistant MFA on the **Management Plane**, and **Snapshot Hygiene** (default KMS encryption, org-wide block on public snapshot sharing, automated stale pruning).' },
        { step: '2. SLE/ALE/ROSI & 4th-Party Risk', guidance: 'Compute `SLE = $2,000,000 x 0.30 = $600,000`; `ALE = $600,000 x 0.50 = $300,000/yr`. With the `$80,000/yr` safeguard lowering ALE to `$60,000/yr`, net risk reduction is `$240,000`, giving `ROSI = ((300,000 - 60,000 - 80,000) / 80,000) x 100% = 200%` (strongly positive). Pair STRIDE/PASTA threat modeling with **fourth-party supply-chain due diligence** (CAIQ/subprocessor disclosure) so multiple SaaS dependencies do not silently share one single-region IaaS failure point.' },
        { step: '3. BCDR Math, SLA & WORM Tests', guidance: 'Verify `RTO (4h) + WRT (2h) = 6h <= MTD (6h)`—meets the threshold with zero slack, so target shorter RTO operationally. Composite SLAs: two **parallel** `99.5%` active-active regions achieve `1 - (0.005 * 0.005) = 99.9975%`, whereas two **serial** `99.9%` services degrade to `0.999 * 0.999 = 99.8001%`. Protect backups in a dedicated recovery account with **WORM Object Lock**, and validate failover end-to-end using a **Parallel Test** (zero live production disruption).' },
      ],
      sampleOutline: [
        'Physical & Virtual Infrastructure Hardening: Require Uptime Institute Tier IV (99.995%, ~26.3 min/yr, 2N fault tolerance) for unplanned resilience over Tier III (99.982%, ~1.6 hr/yr). Pair Management Plane MFA/IAM hardening with SDN east-west microsegmentation, NIST SP 800-207 Zero Trust (PE/PA/PEP), and strict Snapshot Hygiene blocking public copies and pruning stale encrypted snapshots.',
        'Quantitative Risk Valuation & Supply-Chain Governance: Compute SLE = $600,000 ($2M x 0.30), ALE = $300,000 ($600k x 0.50), and ROSI = 200% (($300k - $60k - $80k) / $80k), justifying the $80,000/yr safeguard. Apply PASTA/STRIDE during architecture review and audit fourth-party subprocessor concentration across SaaS vendors.',
        'Multi-Region BCDR & Safe Failover Testing: Confirm RTO (4h) + WRT (2h) = 6h satisfies MTD (6h), contrast parallel active-active availability (99.9975% for two 99.5% regions) against serial degradation (99.8001% for two 99.9% dependencies), enforce cross-account WORM immutable backups, and execute Parallel Testing to prove recovery without interrupting live payments.',
      ],
      commonPitfalls: [
        'Ignoring WRT when comparing RTO against MTD, or multiplying parallel region availabilities instead of failure probabilities.',
        'Forgetting to subtract the annual control cost in the numerator when calculating ROSI (`(ALE_before - ALE_after - Cost) / Cost`).',
      ],
      successCriteria: [
        'Tier IV (`99.995%`) vs. Tier III (`99.982%`), SDN microsegmentation, Zero Trust PE/PA/PEP, and Snapshot Hygiene are exact.',
        'SLE (`$600,000`), ALE (`$300,000`), and ROSI (`200%`) arithmetic plus fourth-party subprocessor risk are verified.',
        '`4h + 2h <= 6h`, parallel `99.9975%` vs. serial `99.8001%`, WORM backup isolation, and Parallel Testing are accurate.',
      ],
    },
    {
      id: 'ccsp-ws-03-devsecops-owasp-federation-runtime-defense',
      title: 'Workshop 3: DevSecOps Testing Pipeline, SSRF/BOLA Remediation, Federation/CASB & Runtime Protection',
      chapterId: 'ccsp-ch-03',
      unitId: CCSP_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A cloud SaaS engineering group experienced two staging security incidents: a PDF export microservice leaked temporary VM IAM credentials by fetching `169.254.169.254`, and an authenticated customer read another tenant invoice by incrementing a URL ID. Simultaneously, the firm must onboard unmanaged contractor BYOD laptops to SaaS apps, modernize mobile login, and enforce container/serverless runtime security: (1) design the Shift-Left DevSecOps CI/CD pipeline integrating Threat Modeling, IaC Policy-as-Code, SAST, DAST, IAST, SCA/SBOM, and authorized CSP penetration testing; (2) remediate both staging flaws (SSRF + BOLA) plus SQL injection root causes; (3) select exact federation protocols (SAML 2.0, OAuth 2.0, OIDC), CASB mode for BYOD, Secrets Management, and JIT PAM; and (4) layer WAF, RASP, API Gateway, container image signing, and serverless isolation.',
      stimulus: 'Shift-Left Design + IaC Gate + SAST/DAST/IAST/SCA+SBOM | IMDSv2 (SSRF) + Server-Side Object AuthZ (BOLA) + Parameterized SQL | OIDC/OAuth/SAML + Reverse Proxy CASB + JIT PAM | WAF+RASP+Cosign+MicroVM.',
      taskParts: [
        'Assemble the Shift-Left SSDLC and CI/CD security gate stack combining Design-phase threat modeling, IaC Policy-as-Code, SAST, DAST, IAST, SCA/SBOM, and tenant-scoped CSP penetration testing.',
        'Diagnose and remediate the SSRF metadata credential leak, cross-tenant BOLA/IDOR flaw, and injection risks with architectural root-cause fixes.',
        'Assign SAML 2.0 vs. OAuth 2.0 vs. OIDC, choose the right CASB mode for unmanaged BYOD laptops, and layer WAF, RASP, API Gateway, container signing, and serverless sandboxing.',
      ],
      planningFrame: [
        { step: '1. DevSecOps & Testing Gates', guidance: 'Embed architectural **Threat Modeling** in the **Design phase** (cheapest fix). Gate every CI/CD commit with pre-commit secret scanning, **IaC Policy-as-Code** (OPA/Checkov), **SAST** (first-party source), **SCA** (open-source CVEs + CycloneDX/SPDX **SBOM**), **IAST** (instrumented integration tests), and **DAST** (staging runtime black-box). Obtain written **CSP penetration testing authorization** strictly within tenant-owned scope (never provider hypervisors or DDoS).' },
        { step: '2. SSRF, BOLA & Injection Fixes', guidance: 'Remediate the metadata leak (**SSRF**) by mandating **IMDSv2** (session-bound `PUT` token + hop limit 1), strict outbound URL allowlists, and stripping unnecessary VM role rights. Remediate the cross-tenant invoice leak (**BOLA / IDOR**) by enforcing **server-side object-level tenant ownership authorization** against the signed JWT `tenant_id` on every API call. Eliminate SQL/NoSQL injection via **parameterized queries**.' },
        { step: '3. Federation, CASB & Runtime', guidance: 'Use **OpenID Connect (OIDC)** (JWT ID token over **OAuth 2.0** authorization scopes) for modern mobile login and **SAML 2.0** for legacy XML enterprise SSO. Control unmanaged BYOD contractor sessions via **Reverse Proxy CASB** (via IdP redirect, zero endpoint agent needed). Replace static keys with **Secrets Management** and **JIT PAM**. Layer edge **WAF** + **API Gateway** (throttling/schema) + in-app **RASP** + **cryptographic container image signing** (Admission Controller) + per-function **Serverless IAM & microVM sandboxing**.' },
      ],
      sampleOutline: [
        'Shift-Left DevSecOps & Multi-Modal Testing: Perform Threat Modeling during Design and automate CI/CD gates spanning pre-commit secret scans, IaC Policy-as-Code, SAST (proprietary code), SCA with SPDX/CycloneDX SBOMs (third-party libraries), IAST (runtime-instrumented tests), and DAST (staging black-box probes), supplemented by CSP-authorized tenant-scoped penetration testing.',
        'Cloud Vulnerability Remediation: Eliminate the SSRF `169.254.169.254` credential exposure by enforcing IMDSv2 session headers, egress allowlists, and least-privilege instance profiles; close the BOLA/IDOR flaw with mandatory server-side tenant ownership validation on every resource query; and mandate parameterized queries to block injection.',
        'Federation, BYOD CASB & Runtime Defense-in-Depth: Authenticate mobile users via OIDC (JWT identity atop OAuth 2.0 delegated scopes) alongside SAML 2.0 for enterprise web SSO, protect unmanaged contractor BYOD via Reverse Proxy CASB, enforce dynamic Secrets Management and JIT PAM, and pair edge WAF/API Gateway with internal RASP, signed container Admission Control, and least-privilege microVM-sandboxed Serverless functions.',
      ],
      commonPitfalls: [
        'Selecting OAuth 2.0 alone for user authentication instead of OpenID Connect (OIDC), or picking Forward Proxy CASB for unmanaged BYOD laptops.',
        'Relying on client-side checks or valid JWTs alone to stop BOLA/IDOR without server-side object-level tenant authorization.',
      ],
      successCriteria: [
        'Design-phase threat modeling, IaC Policy-as-Code, SAST/DAST/IAST/SCA+SBOM, and CSP pen-test authorization are integrated.',
        'SSRF (`169.254.169.254` -> IMDSv2), BOLA/IDOR (server-side object ownership), and parameterized queries are exact.',
        'OIDC vs. OAuth 2.0 vs. SAML 2.0, Reverse Proxy CASB for BYOD, JIT PAM, WAF vs. RASP, container signing, and serverless isolation are complete.',
      ],
    },
    {
      id: 'ccsp-ws-04-secops-forensics-gdpr-assurance-response',
      title: 'Workshop 4: Immutable Cloud SecOps, ISO 27037 Forensics, GDPR Breach Math & SOC/ISO/STAR Assurance',
      chapterId: 'ccsp-ch-04',
      unitId: CCSP_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A European SaaS healthcare analytics firm (`EUR 800,000,000` global annual turnover) operating across EU and U.S. cloud regions detects anomalous IAM activity and suspicious outbound traffic from an IaaS worker node storing both EU patient PII and U.S. HIPAA ePHI: (1) design the steady-state Cloud SecOps model (CIS Benchmark golden images, Immutable Infrastructure, automated CMDB, ITIL Change Management, and SIEM + SOAR); (2) execute the immediate incident response and ISO/IEC 27037 forensic sequence respecting Order of Volatility, multi-tenant boundaries, SHA-256 Chain of Custody, and eDiscovery Legal Hold; (3) determine GDPR Controller vs. Processor roles, the exact 72-hour notification deadline (if 18 hours have already elapsed), the maximum GDPR Tier-2 fine exposure in EUR, EEA cross-border transfer controls (SCCs), and the mandatory U.S. HIPAA contract; and (4) specify the exact third-party assurance reports (SOC 2 Type II, ISO/IEC 27017/27018, CSA STAR) required before onboarding a replacement CSP.',
      stimulus: 'CIS Golden Images + Immutable Infra + SIEM->SOAR | Quarantine SG + RAM Dump First + SHA-256 Chain of Custody (ISO 27037) | GDPR Controller 54h left / EUR 32M cap / SCCs + HIPAA BAA | SOC 2 Type II + ISO 27017/27018 + STAR L2.',
      taskParts: [
        'Specify the hardened Cloud SecOps foundation using CIS Benchmarks, Immutable Infrastructure, automated CMDB, risk-based patching, and SIEM-to-SOAR automation.',
        'Detail the step-by-step cloud forensic procedure under ISO/IEC 27037 without destroying volatile evidence or violating multi-tenant boundaries.',
        'Calculate remaining GDPR notification hours (`72 - 18`) and Tier-2 fine cap (`max(20M, 4% * 800M)`), specify SCCs and HIPAA BAA obligations, and select SOC 2 Type II, ISO 27017/27018, and CSA STAR assurance artifacts.',
      ],
      planningFrame: [
        { step: '1. Immutable SecOps & SOAR', guidance: 'Eliminate configuration drift with **CIS Benchmark hardened golden images** deployed as **Immutable Infrastructure** through CI/CD (never SSH-patching live nodes). Maintain an **automated cloud CMDB**, govern changes via ITIL **CAB / eCAB**, prioritize patches by exploitability + exposure, sync logs via NTP into a **SIEM**, and wire **SOAR playbooks** for rapid automated IAM key revocation and bucket lockdown.' },
        { step: '2. ISO 27037 Cloud Forensics', guidance: 'Do **NOT** terminate or reboot the compromised IaaS VM first! Attach an **isolating quarantine security group** (blocking C2 egress while permitting forensic tooling), capture **volatile RAM and active network sockets first** (Order of Volatility), snapshot persistent volumes into an isolated clean forensic account, pull tenant-scoped CSP API logs (never seizing shared physical SANs), compute **SHA-256 hashes** immediately, maintain an unbroken **Chain of Custody**, and place a **Legal Hold** for ISO/IEC 27050 eDiscovery.' },
        { step: '3. GDPR/HIPAA & Assurance', guidance: 'Under **GDPR**, the firm is the **Data Controller** and the CSP is the **Data Processor**. With 18 hours elapsed since awareness, exactly **`72 - 18 = 54` hours** remain to notify the EU supervisory authority; Tier-2 maximum fine exposure is `max(EUR 20,000,000, 4% x 800,000,000) = EUR 32,000,000`. Use **Standard Contractual Clauses (SCCs)** + supplementary encryption for non-EEA transfers and verify a signed **HIPAA BAA** covers U.S. ePHI. For CSP due diligence, require a **SOC 2 Type II** report (6–12 months operating effectiveness), **ISO/IEC 27017** (cloud controls), **ISO/IEC 27018** (public-cloud PII), **CSA STAR Level 2** independent audit, and contractual **Right-to-Audit** + SLA terms.' },
      ],
      sampleOutline: [
        'Hardened Immutable Cloud SecOps: Standardize on CIS Benchmark golden images deployed through CI/CD as Immutable Infrastructure, maintain an automated ephemeral CMDB, enforce ITIL Change Management and risk-based vulnerability patching, and pair NTP-synchronized SIEM correlation with SOAR automated containment playbooks.',
        'ISO/IEC 27037 Multi-Tenant Forensics: Quarantine the suspicious VM via security groups without rebooting or terminating it; acquire volatile RAM and active sockets first per Order of Volatility; snapshot volumes into a dedicated forensic account alongside tenant-scoped API logs; verify SHA-256 digests into WORM storage with full Chain of Custody; and apply Legal Hold for eDiscovery.',
        'Regulatory Math & Third-Party Assurance: Recognize the firm as GDPR Data Controller (CSP as Processor) with `54` hours left (`72 - 18`) for supervisory notification and a `EUR 32,000,000` Tier-2 cap (`4% x EUR 800M > EUR 20M`), back cross-border transfers with SCCs, and mandate a signed HIPAA BAA for U.S. ePHI. Vet replacement CSPs using SOC 2 Type II, ISO/IEC 27017 and 27018, CSA STAR Level 2 independent certification, and explicit SLA Right-to-Audit clauses.',
      ],
      commonPitfalls: [
        'Terminating the compromised IaaS instance immediately—permanently wiping volatile memory and active forensic state.',
        'Accepting a SOC 2 Type I snapshot or SOC 3 public badge instead of a SOC 2 Type II operating-effectiveness report, or picking EUR 20M instead of 4% x 800M = EUR 32M.',
      ],
      successCriteria: [
        'CIS golden images, Immutable Infrastructure, automated CMDB, ITIL change control, and SIEM vs. SOAR are accurate.',
        'Quarantine-before-terminate, RAM capture first (Order of Volatility), ISO/IEC 27037, SHA-256 Chain of Custody, and tenant-scoped evidence are exact.',
        'GDPR Controller role, `54` hours left, `EUR 32,000,000` cap, SCCs, HIPAA BAA, SOC 2 Type II, ISO 27017/27018, and CSA STAR Level 2 are verified.',
      ],
    },
  ];

  const flashcards = [
    { id: 'ccsp-fc-01', unitId: CCSP_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'List the 5 NIST SP 800-145 essential cloud characteristics and summarize the IaaS/PaaS/SaaS Shared Responsibility boundary.', back: 'On-Demand Self-Service, Broad Network Access, Resource Pooling, Rapid Elasticity, and Measured Service. Customer secures guest OS+ in IaaS, app/code in PaaS, and ALWAYS retains data governance, classification, IAM, endpoints, and legal accountability across all models including SaaS.' },
    { id: 'ccsp-fc-02', unitId: CCSP_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast ISO/IEC 17789 roles, Portability vs. Interoperability, and Vendor Lock-In vs. Vendor Lock-Out.', back: 'ISO/IEC 17789 defines CSC (Customer), CSP (Provider), and CSN (Partner: auditors/brokers). Portability moves workloads/data between clouds (OCI/OVF); Interoperability connects systems via open APIs. Lock-In is proprietary switching cost; Lock-Out is losing data access from CSP bankruptcy or failure.' },
    { id: 'ccsp-fc-03', unitId: CCSP_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recite the 6 Cloud Data Lifecycle phases in order and explain M-of-N Shamir bit-splitting resilience.', back: 'Create (classify/tag immediately) -> Store (encrypt/ACL) -> Use (RAM/masking) -> Share (DLP/IRM) -> Archive (keys/WORM) -> Destroy (Crypto-Shredding). In M-of-N bit-splitting, the system tolerates (N - K) lost shards and resists up to (K - 1) compromised shards with zero plaintext disclosure.' },
    { id: 'ccsp-fc-04', unitId: CCSP_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Differentiate BYOK, HYOK, Tokenization, Static vs. Dynamic Masking, Anonymization, and Pseudonymization.', back: 'BYOK imports customer keys to CSP KMS/HSM; HYOK keeps keys in external customer HSMs (sovereignty vs. SaaS search). Tokenization replaces values via an isolated random vault (cuts PCI scope). Static Masking alters dev clones; Dynamic Masking redacts live queries. Anonymization is irreversible (outside GDPR); Pseudonymization is reversible (still GDPR PII).' },
    { id: 'ccsp-fc-05', unitId: CCSP_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare DLP, Information Rights Management (IRM/DRM), Legal Hold, and SIEM auditability.', back: 'DLP detects and blocks unauthorized data movement across rest, motion, and use (tuned via Precision, Recall, FPR). IRM/DRM embeds persistent print, copy, expiry, and revocation controls directly inside shared files. Legal Hold overrides scheduled retention deletion immediately during litigation; SIEM correlates immutable NTP-synced logs.' },
    { id: 'ccsp-fc-06', unitId: CCSP_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State Uptime Institute Tier I-IV availability targets, annual downtime, and Type 1 hypervisor threats.', back: 'Tier I 99.671% (~28.8h); Tier II 99.741% (~22.7h); Tier III 99.982% (~1.6h, Concurrently Maintainable); Tier IV 99.995% (~26.3m, 2N Fault Tolerant). Public clouds run Type 1 bare-metal hypervisors guarding against VM Escape, CPU cache side-channels (use Dedicated Hosts), noisy neighbors, and VM Sprawl.' },
    { id: 'ccsp-fc-07', unitId: CCSP_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain SDN planes, Microsegmentation, NIST SP 800-207 Zero Trust components, and Management Plane priority.', back: 'SDN separates Management, Control, and Data planes. Microsegmentation isolates east-west workload traffic inside VPCs. Zero Trust verifies every request continuously via Policy Engine (PE), Policy Administrator (PA), and Policy Enforcement Point (PEP). Management Plane APIs carry the highest blast radius and require phishing-resistant MFA.' },
    { id: 'ccsp-fc-08', unitId: CCSP_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare Object, Block/Volume, and File storage, Ephemeral vs. Persistent disks, and Snapshot Hygiene.', back: 'Object stores REST/HTTPS blobs with metadata (guard against public buckets); Block provides raw OS/DB volumes; File mounts shared NFS/SMB. Ephemeral local disks wipe on VM stop (scratch only); Persistent disks survive. Snapshot Hygiene encrypts snapshots, blocks public sharing, prunes stale shadow PII, and pairs with WORM Object Lock.' },
    { id: 'ccsp-fc-09', unitId: CCSP_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recite SLE, ALE, and ROSI formulas, compare STRIDE/PASTA/DREAD, and define Fourth-Party Risk.', back: 'SLE = AV x EF; ALE = SLE x ARO; ROSI = ((ALE_before - ALE_after - Cost) / Cost) x 100%. STRIDE classifies 6 threat classes; PASTA runs a 7-stage risk-centric attack simulation; DREAD averages 5 severity factors. Fourth-Party Risk arises when direct SaaS vendors silently depend on an underlying IaaS subprocessor.' },
    { id: 'ccsp-fc-10', unitId: CCSP_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the BCDR RTO/WRT/MTD invariant, serial vs. parallel composite SLA math, and preferred safe BCDR test.', back: 'Enforce RTO + WRT <= MTD, where RPO sets max data loss (sync replication = RPO 0). Serial availability multiplies (A1 x A2, lower uptime); Parallel multi-region availability computes 1 - (1-A1)(1-A2) (higher uptime). Protect ransomware backups in an isolated WORM account and validate via Parallel Testing without production outage.' },
    { id: 'ccsp-fc-11', unitId: CCSP_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain Shift-Left SSDLC, DevSecOps CI/CD security gates, Policy-as-Code IaC scanning, and pipeline Separation of Duties.', back: 'Shifting security left places Threat Modeling in the Design phase for lowest remediation cost. DevSecOps CI/CD gates enforce pre-commit secret scans, IaC Policy-as-Code (OPA/Checkov blocking open buckets/ports before deploy), CVE build gates, ephemeral runners, and Separation of Duties banning direct developer pushes to production.' },
    { id: 'ccsp-fc-12', unitId: CCSP_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Distinguish SAST, DAST, IAST, SCA/SBOM, Fuzzing, and cloud Penetration Testing authorization rules.', back: 'SAST statically analyzes proprietary source code; DAST probes live apps externally (black-box); IAST instruments running code (hybrid); SCA audits open-source CVEs and generates SPDX/CycloneDX SBOMs; Fuzzing injects malformed inputs. Cloud pen-tests require CSP authorization/AUP compliance and stay strictly inside tenant scope.' },
    { id: 'ccsp-fc-13', unitId: CCSP_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain cloud SSRF metadata attacks, BOLA/IDOR, Mass Assignment, and primary SQL/NoSQL injection defenses.', back: 'SSRF tricks cloud apps into fetching 169.254.169.254 to steal VM IAM tokens—mitigate via IMDSv2 session headers and egress allowlists. BOLA/IDOR lets authenticated users access another tenant object—fix with server-side tenant ownership checks. Stop SQL injection via parameterized queries and Mass Assignment via explicit DTO allowlists.' },
    { id: 'ccsp-fc-14', unitId: CCSP_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare SAML 2.0, OAuth 2.0, OpenID Connect (OIDC), CASB deployment modes, Secrets Management, and JIT PAM.', back: 'SAML 2.0 = XML enterprise SSO; OAuth 2.0 = delegated authorization (NOT authentication alone); OIDC = JWT authentication layered over OAuth 2.0. CASB runs in API mode (SaaS), Forward Proxy (managed devices), or Reverse Proxy (unmanaged BYOD). Replace static secrets with dynamic Secrets Vaults and standing admin with JIT PAM.' },
    { id: 'ccsp-fc-15', unitId: CCSP_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast WAF, RASP, API Gateways, Container Image Signing, and Serverless isolation controls.', back: 'WAF filters external L7 HTTP traffic; RASP executes inside the app runtime with full context for low-FP blocking; API Gateways enforce TLS, JWTs, OpenAPI schemas, and throttling. Containers share the host OS kernel—require distroless images, cryptographic signing + Admission Control, and microVM sandboxes (Firecracker/gVisor) plus per-function IAM in Serverless.' },
    { id: 'ccsp-fc-16', unitId: CCSP_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Define Immutable Infrastructure, CIS Benchmark golden images, Configuration Drift, and Cloud SOC NTP synchronization.', back: 'Immutable Infrastructure forbids SSHing into live production VMs to edit or patch in-place; instead CI/CD rebuilds CIS Benchmark hardened golden images and replaces instances cleanly, eliminating Configuration Drift. Cloud SOCs correlate CSPM and multi-account logs using NTP/PTP time synchronization.' },
    { id: 'ccsp-fc-17', unitId: CCSP_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Differentiate ITIL Change Management, Automated Cloud CMDB, Risk-Based Vulnerability Patching, Capacity Quotas, and SOAR.', back: 'Change Management enforces CAB/eCAB approvals and rollbacks; ephemeral clouds need automated CMDB discovery; Vulnerability Management prioritizes by exploitability (KEV) and asset exposure; Capacity Management tracks API quotas and denial-of-wallet ceilings; SOAR executes automated containment playbooks triggered by SIEM alerts.' },
    { id: 'ccsp-fc-18', unitId: CCSP_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize ISO/IEC 27037, Order of Volatility in cloud VMs, Chain of Custody, and multi-tenant eDiscovery (ISO 27050).', back: 'ISO/IEC 27037 governs Identification, Collection, Acquisition, and Preservation. Isolate compromised VMs via quarantine security groups and dump RAM/sockets BEFORE terminating (Order of Volatility), snapshot volumes into a forensic account with SHA-256 hashes and unbroken Chain of Custody, and never seize shared multi-tenant SAN hardware.' },
    { id: 'ccsp-fc-19', unitId: CCSP_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State GDPR Controller vs. Processor, 72-hour reporting, fine caps, SCCs/BCRs, HIPAA BAA, PCI-DSS, and SOX.', back: 'GDPR: Customer = Data Controller (72h breach notice, Tier-2 max fine EUR 20M or 4% global turnover); CSP = Processor; SCCs (external) or BCRs (intra-group) cover non-EEA transfers. HIPAA requires a signed BAA before uploading ePHI; PCI-DSS shared CDE compliance never transfers automatically; SOX governs public company financial IT controls.' },
    { id: 'ccsp-fc-20', unitId: CCSP_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Distinguish SOC 1, SOC 2 Type I vs. Type II, SOC 3, ISO/IEC 27017 & 27018, CSA STAR Levels, and Right-to-Audit.', back: 'SOC 1 = financial (ICFR); SOC 2 = restricted 5 Trust Services Criteria (Type I = 1 date design, Type II = 6-12m operating effectiveness); SOC 3 = public summary seal. ISO/IEC 27017 = cloud controls; ISO/IEC 27018 = public-cloud PII. CSA STAR: L1 CAIQ self-assessment, L2 independent CCM audit, L3 continuous monitoring; back SLAs with Right-to-Audit.' },
  ];

  const memoryAids = [
    {
      id: 'ccsp-aid-01',
      unitId: CCSP_UNITS[0].id,
      title: 'D1 Memory Anchor: "5 NIST Traits · Customer Always Owns Data · C-S-U-S-A-D · M-of-N (N-K Lost / K-1 Leak) · DLP vs IRM"',
      content: 'Portability = move; Interoperability = connect; Lock-In = proprietary; Lock-Out = CSP fails. Classify at Create, Crypto-Shred at Destroy. Tokenization = vault (cuts PCI); Pseudonymization = still GDPR PII. Legal Hold overrides retention.',
    },
    {
      id: 'ccsp-aid-02',
      unitId: CCSP_UNITS[1].id,
      title: 'D2 Memory Anchor: "Tier III 1.6h Maint / Tier IV 26.3m 2N · PE/PA/PEP · SLE/ALE/ROSI · RTO+WRT<=MTD · Parallel 1-(1-A1)(1-A2)"',
      content: 'Management Plane = top blast radius; Microseg = east-west; Ephemeral = scratch wiped on stop; Prune/encrypt snapshots. STRIDE (6) · PASTA (7-stage risk) · 4th-Party = SaaS on hidden IaaS. Isolated WORM backups + Parallel Test.',
    },
    {
      id: 'ccsp-aid-03',
      unitId: CCSP_UNITS[2].id,
      title: 'D3 Memory Anchor: "Design Threat Model · SAST/DAST/IAST/SCA+SBOM · 169.254->IMDSv2 · SAML=XML / OAuth=AuthZ / OIDC=AuthN"',
      content: 'BOLA = server-side object tenant authz; SQLi = parameterized queries; Unmanaged BYOD = Reverse Proxy CASB; Zero standing admin = JIT PAM; WAF = outside L7 vs RASP = inside runtime; Cosign + Admission Control; Serverless = microVM + per-fn IAM.',
    },
    {
      id: 'ccsp-aid-04',
      unitId: CCSP_UNITS[3].id,
      title: 'D4 Memory Anchor: "CIS Immutable · SIEM->SOAR · Isolate+RAM First (27037) · GDPR 72h / 20M or 4% · SOC 2 Type II · 27017/27018"',
      content: 'Never stop VM before RAM/snapshot; SHA-256 Chain of Custody; never seize multi-tenant SAN. Customer = GDPR Controller; SCCs (3rd-party) vs BCRs (intra-group); HIPAA needs BAA; SOC 1 = Financial; STAR L1(CAIQ)/L2(Audit)/L3(Cont).',
    },
  ];

  const topicDiagnosticRoutes = CCSP_TOPICS.map((t) => {
    const unit = CCSP_UNITS.find((u) => u.id === t.unitId);
    return {
      topicId: t.id,
      topicLabel: t.label,
      unitId: t.unitId,
      chapterId: `ccsp-ch-0${unit.number}`,
      itemIds: byTopic(t.id),
      recommendedThreshold: 0.75,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const uIdx = Math.floor(idx / 2.5);
    const ch = chapters[Math.min(uIdx, chapters.length - 1)];
    const startSec = (idx % 2) * 2;
    const secSlice = ch.sections.slice(startSec, startSec + 3);
    const topicIds = CCSP_TOPICS.filter((t) => t.unitId === ch.unitId).slice(startSec, startSec + 3).map((t) => t.id);
    const targetItems = items.filter((it) => topicIds.includes(it.topicId)).slice(0, 15);
    return {
      id: `ccsp-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${ch.title.replace(/^Chapter \d+: /, '')} — Block ${(idx % 2) + 1}`,
      unitId: ch.unitId,
      chapterId: ch.id,
      estimatedMinutes: 30,
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Complete ${secSlice.map((s) => s.heading).join(' & ')} and score >= 75% on 15 targeted ISC2 CCSP items.`,
    };
  });

  const spacedReviewPlans = CCSP_UNITS.map((u, idx) => ({
    id: `ccsp-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = CCSP_UNITS.map((u, idx) => ({
    id: `ccsp-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `ccsp-diag-0${idx + 1}-${['architecture-data-security', 'platform-infra-security', 'application-security', 'operations-legal-compliance'][idx]}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 'ccsp-ladder-foundation',
      title: 'Ladder 1: Cloud Models, Data Lifecycle, Datacenter Tiers, OWASP Core & Regulatory Foundations (50 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 50).map((it) => it.id),
    },
    {
      id: 'ccsp-ladder-applied',
      title: 'Ladder 2: KMS/HYOK, SDN Zero Trust, BCDR Math, Federation/CASB & Cloud Forensics (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 'ccsp-ladder-mastery',
      title: 'Ladder 3: Multi-Tenant Threat Modeling, ROSI/SLA Trade-Offs, SSRF/Runtime Defense & Audit Governance (45 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard' || it.difficulty === 'medium').slice(0, 45).map((it) => it.id),
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    const perDomain = [13, 13, 12, 12]; // 50 items per timed ISC2 CCSP practice form (120 min pace)
    CCSP_UNITS.forEach((u, uIdx) => {
      const uItems = items.filter((it) => it.domainId === u.id);
      const take = perDomain[uIdx];
      const start = fIdx * 20;
      formItems.push(...uItems.slice(start, start + take));
    });
    return {
      id: `ccsp-form-${fIdx + 1}`,
      title: `ISC2 CCSP Timed Practice Form ${fIdx + 1} (50 Items · 120 Min)`,
      timeLimitMinutes: 120,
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

module.exports = { buildCcspStudyLayers };
