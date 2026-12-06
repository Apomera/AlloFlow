'use strict';

// Study Layers for CompTIA Cloud+ (CV0-004) (`comptia-cloud-plus-foundation-pilot`):
// 4 quickReference, 30 glossary, 6 playbooks, 4 unique unscored Cloud Engineering workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { CLOUDPLUS_UNITS, CLOUDPLUS_TOPICS } = require('./comptia_cloud_plus_blueprint.cjs');

function buildCloudPlusStudyLayers({ items, chapters }) {
  const byTopic = (tid) => items.filter((it) => it.topicId === tid).map((it) => it.id);

  const quickReference = [
    {
      id: 'cloudp-qr-01',
      unitId: CLOUDPLUS_UNITS[0].id,
      title: 'D1 Quick Reference: Shared Responsibility, Cloud CIDR/IOPS, SLA Nines & Containers',
      formulas: [
        'SLA Downtime (525,600m/yr; 43,200m/30d): 99.9%=525.6m/yr · 99.99%=52.56m/yr · 99.999%=5.26m/yr',
        'Composite Availability: Serial = A1 x A2 (drops) | Parallel = 1 - (1-A1)(1-A2) (jumps)',
        'Cloud Subnet Usable IPs = 2^(32 - prefix) - 5 (/24=251, /25=123, /26=59, /27=27, /28=11)',
        'Disk Throughput (MB/s) = (IOPS x Block_KB) / 1,024 | FaaS Concurrency = RPS x Duration_Sec',
        'K8s HPA = ceil(Cur x Actual / Target) | Node Pack = floor((TotalRAM - Reserved) / PodRAM)',
      ],
      decisionRules: [
        'VPC Peering is strictly non-transitive -> use a Transit Gateway for hub-and-spoke multi-VPC routing.',
        'Use Block storage for DB IOPS, Object for HTTP/REST scale, and Managed NFS/SMB for multi-node POSIX files.',
        '6 Rs: Retire dead boxes first; Replatform = managed DB swap without code rewrite; Refactor = cloud-native rewrite.',
      ],
      cautions: [
        'Always subtract 5 reserved IPs (not 2) when sizing major public-cloud VPC subnets.',
        'Odd cluster counts (3 or 5) prevent split-brain ties in Raft/etcd quorum stores.',
      ],
    },
    {
      id: 'cloudp-qr-02',
      unitId: CLOUDPLUS_UNITS[1].id,
      title: 'D2 Quick Reference: IAM Precedence, Envelope Crypto, SG/NACL & Ephemeral IR',
      formulas: [
        'IAM Evaluation: Implicit Deny -> Explicit Allow -> Explicit Deny ALWAYS WINS (including Org SCPs)',
        'Envelope Encryption: Fast local DEK (AES-256-GCM) encrypts data; KMS KEK wraps tiny DEK',
        'Key Custody: Provider-Managed < CMK < BYOK (import KMS) < HYOK (external customer HSM proxy)',
        'Cert Alert Lead Time: 90-day ACME cert - 30-day alert lead = Alert fires on Day 60',
        'SG = Stateful Allow-Only (VM/ENI) | NACL = Stateless Allow/Deny (Subnet + outbound 1024-65535)',
      ],
      decisionRules: [
        'Eliminate static API keys with SAML/OIDC federation, instance roles, IMDSv2, and OIDC CI token exchange.',
        'Use CSPM for cloud API/config drift and CWPP (agentless snapshot + eBPF runtime) inside workloads.',
        'Compromised ephemeral VM -> Quarantine SG -> Detach ASG -> Snapshot RAM & Disk -> Hash SHA-256 -> Revoke keys.',
      ],
      cautions: [
        'Dedicated private fiber (Direct Connect/ExpressRoute) is NOT encrypted unless MACsec/IPsec/TLS is added.',
        'Never immediately terminate or reboot a compromised cloud VM before capturing forensic memory and disk snapshots.',
      ],
    },
    {
      id: 'cloudp-qr-03',
      unitId: CLOUDPLUS_UNITS[2].id,
      title: 'D3 Quick Reference: Declarative IaC, GitOps CI/CD, Rollout Math & Auto-Scaling',
      formulas: [
        'Target Tracking Desired = clamp(ceil(Current x Actual / Target), Min, Max)',
        'Rolling Update (N replicas): MinHealthy = N - floor(N x maxUnavailable) | MaxTotal = N + ceil(N x maxSurge)',
        'Blue-Green Peak Capacity = 2 x Steady-State VMs | Canary Traffic = Total_RPS x Canary_Pct',
        'CI/CD Chain: Lint/Unit -> SAST/SCA -> Build Once (SHA-256) -> SBOM + Cosign -> Staging DAST -> Deploy',
        'API Resilience: HTTP 429 + Retry-After | Idempotency-Key | Exponential Backoff + Jitter | DLQ',
      ],
      decisionRules: [
        'Store Terraform state in an encrypted, versioned remote backend with locking—isolate state per environment.',
        'Use Pull-based GitOps (Argo CD/Flux) and roll back strictly via `git revert`, never manual `kubectl edit`.',
        'Bake heavy packages offline with Packer golden images and keep `cloud-init` slim for <45s scale-out.',
      ],
      cautions: [
        'Never point both Kubernetes VPA and HPA at CPU on the same Deployment (causes oscillating scale thrash).',
        'Use Expand-and-Contract schema migrations so Blue-Green and Rolling rollbacks never break database queries.',
      ],
    },
    {
      id: 'cloudp-qr-04',
      unitId: CLOUDPLUS_UNITS[3].id,
      title: 'D4 Quick Reference: OpenTelemetry SLOs, Backup/DR Math & Troubleshooting Signatures',
      formulas: [
        'Error Budget Burn Rate = Observed_Error_Rate / Allowed_Error_Rate | Exhaustion = Window / Burn_Rate',
        'Incremental Chain = Full + (Days x Delta) | Differential Chain = Full + Delta x (Days x (Days+1) / 2)',
        'Restore Time (sec) = (Size_GB x 1,000) / Throughput_MBps | VXLAN Inner MTU = 1,500 - 50 = 1,450 B',
        'Burst Credit Runway (hr) = Starting_Credits / (Burn_Rate - Earn_Rate) | GFS = 7d + 4w + 12m = 23',
        'Triage Order: Identify -> Hypothesize -> Test -> Plan/Fix -> Verify -> Document',
      ],
      decisionRules: [
        'Flow Log inbound ACCEPT + return REJECT -> Stateless NACL blocking outbound ephemeral ports (1024-65535).',
        'SSH works but HTTPS hangs over VPN -> MTU mismatch + dropped ICMP Fragmentation Needed (PMTUD blackhole).',
        '403 AccessDenied on encrypted bucket object -> Check BOTH `storage:GetObject` AND `kms:Decrypt` policy.',
      ],
      cautions: [
        'Never delete `terraform.tfstate` to clear a lock—confirm zero active applies first, then run `force-unlock`.',
        'Never put unbounded high-cardinality labels (`user_id`, `uuid`) into Prometheus metrics (triggers OOM).',
      ],
    },
  ];

  const glossary = [
    { term: 'Shared Responsibility Model', definition: 'Cloud security framework dividing operational controls between provider and customer across IaaS, PaaS, FaaS, and SaaS—with identity, configuration, and data always remaining customer-owned.', unitId: CLOUDPLUS_UNITS[0].id },
    { term: 'Sovereign Cloud', definition: 'Cloud deployment enforcing strict national jurisdictional boundaries over physical data storage, cleared domestic operational staff, encryption key custody, and legal access governance.', unitId: CLOUDPLUS_UNITS[0].id },
    { term: 'Noisy Neighbor Effect', definition: 'Multi-tenant resource contention in which one tenant saturates shared hypervisor CPU cache, disk I/O queues, or NIC bandwidth, degrading co-located workloads.', unitId: CLOUDPLUS_UNITS[0].id },
    { term: 'Cloud Transit Gateway', definition: 'Centralized Layer 3 virtual router hub interconnecting dozens of regional VPCs and on-premises VPN or dedicated fiber circuits without N*(N-1)/2 full-mesh peering.', unitId: CLOUDPLUS_UNITS[0].id },
    { term: 'Composite Availability', definition: 'End-to-end reliability math where serial dependencies multiply (A1 x A2, reducing uptime) and parallel redundant nodes combine via 1 - (1 - A1)(1 - A2), sharply raising uptime.', unitId: CLOUDPLUS_UNITS[0].id },
    { term: '6 Rs Migration Framework', definition: 'Portfolio classification model categorizing workloads for cloud adoption: Rehost, Replatform, Refactor, Repurchase, Retire, and Retain.', unitId: CLOUDPLUS_UNITS[0].id },
    { term: 'FinOps', definition: 'Cloud financial management discipline uniting engineering and finance via mandatory resource tagging, rightsizing, off-hours scheduling, reserved/spot commitments, and storage lifecycle tiering.', unitId: CLOUDPLUS_UNITS[0].id },
    { term: 'etcd', definition: 'Consistent, Raft-based distributed key-value datastore inside the Kubernetes control plane holding authoritative desired cluster state; requires odd quorum node counts (3 or 5).', unitId: CLOUDPLUS_UNITS[0].id },
    { term: 'Service Mesh', definition: 'Dedicated cloud-native infrastructure layer (e.g., Istio, Linkerd) injecting L7 proxies alongside microservices to provide transparent mutual TLS, canary routing, retries, and distributed tracing.', unitId: CLOUDPLUS_UNITS[0].id },
    { term: 'Workload Identity Federation', definition: 'Keyless authentication mechanism (instance profiles or OIDC JWT exchange) issuing short-lived scoped cloud STS tokens to VMs, Pods, and CI runners without static secrets.', unitId: CLOUDPLUS_UNITS[1].id },
    { term: 'IMDSv2', definition: 'Session-oriented cloud Instance Metadata Service requiring an initial PUT token header and hop-limit 1 to block blind GET Server-Side Request Forgery (SSRF) credential theft.', unitId: CLOUDPLUS_UNITS[1].id },
    { term: 'Envelope Encryption', definition: 'Two-tier cryptographic pattern encrypting bulk data locally with a fast symmetric Data Encryption Key (DEK) and wrapping only the DEK under a KMS Key Encryption Key (KEK).', unitId: CLOUDPLUS_UNITS[1].id },
    { term: 'BYOK vs. HYOK', definition: 'Key custody models where Bring Your Own Key imports customer-generated key material into Cloud KMS, whereas Hold Your Own Key keeps master keys strictly inside an external customer HSM.', unitId: CLOUDPLUS_UNITS[1].id },
    { term: 'Confidential Computing (TEE)', definition: 'Hardware-enforced Trusted Execution Environment (e.g., AMD SEV-SNP, Intel TDX) encrypting active VM memory and providing remote attestation to protect data-in-use.', unitId: CLOUDPLUS_UNITS[1].id },
    { term: 'CSPM vs. CWPP', definition: 'Cloud Security Posture Management audits cloud API configurations and compliance drift, while Cloud Workload Protection Platforms secure inside VMs, container images, and runtime syscalls.', unitId: CLOUDPLUS_UNITS[1].id },
    { term: 'Software Bill of Materials (SBOM)', definition: 'Machine-readable dependency inventory (SPDX/CycloneDX) attached to signed container or binary artifacts enabling rapid zero-day CVE impact lookup.', unitId: CLOUDPLUS_UNITS[1].id },
    { term: 'Data Sovereignty', definition: 'Legal principle that stored electronic records fall under the privacy statutes, regulatory enforcement, and government-access laws of the nation in which they reside.', unitId: CLOUDPLUS_UNITS[1].id },
    { term: 'Idempotency', definition: 'Automation guarantee that running an IaC template, Ansible playbook, or keyed API request multiple times produces the identical target state without duplicate resources or charges.', unitId: CLOUDPLUS_UNITS[2].id },
    { term: 'Configuration Drift', definition: 'Divergence between live cloud infrastructure settings and Git-tracked Infrastructure as Code templates caused by out-of-band manual console or SSH modifications.', unitId: CLOUDPLUS_UNITS[2].id },
    { term: 'GitOps', definition: 'Operational paradigm treating Git as the single source of truth where an in-cluster controller continuously pulls and reconciles live Kubernetes state, rolling back via `git revert`.', unitId: CLOUDPLUS_UNITS[2].id },
    { term: 'Blue-Green Deployment', definition: 'Release strategy provisioning a full duplicate Green stack alongside live Blue for atomic load-balancer cutover and sub-second rollback at 2x peak compute footprint.', unitId: CLOUDPLUS_UNITS[2].id },
    { term: 'Canary Deployment', definition: 'Progressive release pattern routing a small live traffic slice (e.g., 5%-10%) to a candidate build and auto-aborting back to stable if SLO latency or error metrics degrade.', unitId: CLOUDPLUS_UNITS[2].id },
    { term: 'Immutable Infrastructure', definition: 'Cloud operations model prohibiting in-place SSH edits on live servers—replacing running nodes cleanly with freshly baked, scanned golden images on every patch or release.', unitId: CLOUDPLUS_UNITS[2].id },
    { term: 'Dead-Letter Queue (DLQ)', definition: 'Isolated overflow queue capturing poison-pill messages that fail bounded consumer retries so healthy pipeline events stay unblocked while engineers inspect and replay faults.', unitId: CLOUDPLUS_UNITS[2].id },
    { term: 'OpenTelemetry (OTel)', definition: 'Vendor-neutral CNCF observability standard providing unified SDKs, W3C trace propagation, and Collector pipelines for metrics, structured logs, and distributed traces.', unitId: CLOUDPLUS_UNITS[3].id },
    { term: 'Error Budget & Burn Rate', definition: 'Reliability allowance derived from an SLO (100% - SLO); Burn Rate measures how fast live errors consume that allowance relative to steady-state pace.', unitId: CLOUDPLUS_UNITS[3].id },
    { term: 'RPO vs. RTO', definition: 'Recovery Point Objective caps maximum tolerable age of lost transactions (backup cadence), whereas Recovery Time Objective caps maximum tolerable outage duration until restoration.', unitId: CLOUDPLUS_UNITS[3].id },
    { term: 'Pilot Light DR', definition: 'Cross-region disaster recovery strategy keeping core databases continuously replicated into a standby region while stateless application servers stay switched off until failover.', unitId: CLOUDPLUS_UNITS[3].id },
    { term: 'Path MTU Discovery (PMTUD) Blackhole', definition: 'Tunnel connectivity fault over IPsec/VXLAN overlays where dropped ICMP Fragmentation Needed packets let tiny SSH frames pass while full-size HTTPS transfers hang silently.', unitId: CLOUDPLUS_UNITS[3].id },
    { term: 'OOMKilled (Exit Code 137)', definition: 'Linux kernel SIGKILL termination triggered when a container’s memory consumption breaches its cgroups `limits.memory` ceiling, commonly causing Kubernetes `CrashLoopBackOff`.', unitId: CLOUDPLUS_UNITS[3].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'cloudp-pb-01',
      unitId: CLOUDPLUS_UNITS[0].id,
      title: 'Mastering Cloud Subnet Math (-5), Non-Transitive Peering & Serial vs. Parallel SLA Formulas',
      misconception: 'Subtracting only 2 IPs in cloud VPCs, assuming VPC peering routes transitively A->B->C, or averaging serial SLAs instead of multiplying them.',
      remediationSteps: [
        'Subtract 5 provider-reserved IPs in cloud VPC subnets: /26 yields 59 usable IPs and /27 yields 27 usable IPs (so 50 hosts strictly need /26).',
        'Treat standard VPC peering as strictly non-transitive; deploy a hub-and-spoke Cloud Transit Gateway once multi-VPC mesh counts grow.',
        'Compute Serial availability by multiplying uptimes (0.999 x 0.999 = 99.80%, worse) and Parallel by multiplying failure rates (1 - 0.01^2 = 99.99%, better).',
      ],
      practiceItemIds: [...byTopic('1.2').slice(0, 3), ...byTopic('1.3').slice(0, 3)],
    },
    {
      id: 'cloudp-pb-02',
      unitId: CLOUDPLUS_UNITS[0].id,
      title: 'Separating Replatform vs. Refactor & Selecting Kubernetes Workload Controllers',
      misconception: 'Labeling a managed database swap as Refactor instead of Replatform, or deploying per-node agents and stateful brokers as generic Deployments.',
      remediationSteps: [
        'Distinguish 6 Rs cleanly: Rehost (unchanged VM), Replatform (swap to managed DB, keep app code), Refactor (rewrite into microservices/FaaS), Repurchase (SaaS), Retire, Retain.',
        'Map Kubernetes controllers precisely: Stateless apps -> Deployment; Sticky ordered PVC identities -> StatefulSet; Exactly 1 agent per node -> DaemonSet.',
        'Use asynchronous message queues for burst load leveling and Pub/Sub topics for multi-consumer fan-out.',
      ],
      practiceItemIds: [...byTopic('1.4').slice(0, 3), ...byTopic('1.5').slice(0, 3)],
    },
    {
      id: 'cloudp-pb-03',
      unitId: CLOUDPLUS_UNITS[1].id,
      title: 'Eliminating IAM Explicit Deny, BYOK vs. HYOK, and Stateless NACL Ephemeral Port Errors',
      misconception: 'Believing a direct Allow overrides an Org SCP Deny, confusing BYOK with HYOK, or opening only port 443 outbound on a stateless NACL.',
      remediationSteps: [
        'Enforce IAM precedence unconditionally: Implicit Deny -> Allow -> Explicit Deny (including Organization SCPs) ALWAYS overrides every Allow.',
        'Separate BYOK (customer key imported into Cloud KMS) from HYOK (master key never leaves customer’s external HSM proxy).',
        'Remember Security Groups are stateful allow-only, while subnet NACLs are stateless allow/deny and MUST permit outbound ephemeral TCP ports (1024-65535).',
      ],
      practiceItemIds: [...byTopic('2.1').slice(0, 2), ...byTopic('2.2').slice(0, 2), ...byTopic('2.3').slice(0, 2)],
    },
    {
      id: 'cloudp-pb-04',
      unitId: CLOUDPLUS_UNITS[1].id,
      title: 'Distinguishing CSPM vs. CWPP & Preserving Ephemeral Cloud Forensic Evidence',
      misconception: 'Terminating a cryptomining cloud VM immediately to auto-heal it, or assuming CSPM scans live container runtime syscalls.',
      remediationSteps: [
        'Pair CSPM (cloud API/bucket/IAM drift) with CWPP (OS packages, container image CVEs, eBPF runtime detection) and two-gate CI + Admission scanning.',
        'When a cloud VM is compromised, NEVER terminate or reboot first: apply a deny-all quarantine SG, detach from autoscaling, capture RAM + disk snapshots, hash SHA-256, and revoke IAM sessions.',
        'Stream multi-region API audit logs into an isolated Security Log Archive account protected by Compliance-mode WORM Object Lock.',
      ],
      practiceItemIds: [...byTopic('2.4').slice(0, 3), ...byTopic('2.5').slice(0, 3)],
    },
    {
      id: 'cloudp-pb-05',
      unitId: CLOUDPLUS_UNITS[2].id,
      title: 'Preventing Terraform State Corruption, GitOps Drift Loops & Auto-Scaling Flaps',
      misconception: 'Committing terraform.tfstate to Git, editing live GitOps Pods manually, or forgetting max-cap clamping and cooldown windows in Target Tracking.',
      remediationSteps: [
        'Store Terraform state in an encrypted remote backend with atomic locking, isolate state per environment, and roll back GitOps strictly via `git revert`.',
        'Apply Target Tracking math `ceil(current x actual / target)` clamped strictly between `[min, max]` and pair with Packer golden images + cooldown windows.',
        'Protect distributed APIs with HTTP 429 rate limits, HMAC webhook verification, Idempotency-Keys, Exponential Backoff + Jitter, and Dead-Letter Queues.',
      ],
      practiceItemIds: [...byTopic('3.1').slice(0, 2), ...byTopic('3.2').slice(0, 2), ...byTopic('3.4').slice(0, 2)],
    },
    {
      id: 'cloudp-pb-06',
      unitId: CLOUDPLUS_UNITS[3].id,
      title: 'Reading Exact Cloud Triage Signatures Across Network, Compute, Storage & IAM Faults',
      misconception: 'Confusing CPU Steal (%st) with storage iowait (%wa), deleting state files on lock errors, or missing KMS Decrypt on 403 encrypted bucket reads.',
      remediationSteps: [
        'Match exact triage clues: Flow ACCEPT+REJECT -> stateless NACL; SSH OK/HTTPS hang -> MTU 1450 PMTUD; Exit 137 -> OOMKilled RAM limit; %st -> noisy host; df -i -> inodes.',
        'Verify RPO against backup/replication lag and RTO against (provision + restore_transfer + verification) minutes; test live failover Game Days.',
        'For automation/security faults: verify zero active runs before `terraform force-unlock`, check `kms:Decrypt` on 403 encrypted reads, upload Intermediate CA chains, and use dual-user secret rotation.',
      ],
      practiceItemIds: [...byTopic('4.3').slice(0, 2), ...byTopic('4.4').slice(0, 2), ...byTopic('4.5').slice(0, 2)],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'cloudp-ws-01-ha-migration-finops',
      title: 'Workshop 1: Multi-AZ SLA Design, VPC CIDR Sizing & 6 Rs FinOps Migration Blueprint',
      chapterId: 'cloudp-ch-01',
      unitId: CLOUDPLUS_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A retail enterprise is exiting a colocation facility in 90 days and moving three workloads to a public cloud: (1) 50 stateless web VMs behind an L7 load balancer requiring 99.99% web-tier availability (each single VM is 99.0% reliable) in a dedicated cloud subnet (5 provider-reserved IPs); (2) an on-premises Java order app using self-managed MySQL that must reduce database patching overhead without rewriting Java code; and (3) 14 decommissioned BI servers with zero logins in 18 months plus 40 Dev VMs used strictly weekdays 8 AM–6 PM. Draft an architectural and FinOps migration brief.',
      stimulus: '50 Web VMs (99.0% each -> 99.99% target; cloud subnet -5 IPs) | Java + MySQL (no code rewrite) | 14 unused BI servers + 40 weekday-only Dev VMs.',
      taskParts: [
        'Calculate the smallest fitting IPv4 cloud CIDR block for the 50 web VMs and verify mathematically how two parallel 99.0% nodes achieve 99.99% availability (stating monthly 30-day downtime budget).',
        'Assign the exact 6 Rs migration strategy to the Java+MySQL workload and the 14 idle BI servers, justifying each choice.',
        'Specify FinOps automation controls for the 40 weekday Dev VMs and mandatory cost-allocation governance.',
      ],
      planningFrame: [
        { step: '1. CIDR & SLA Math', guidance: '50 hosts needs /26 (64 - 5 = 59 usable cloud IPs; /27 gives only 27). Two parallel 99.0% nodes = 1 - (0.01 x 0.01) = 99.99% = 4.32 min/30-day month!' },
        { step: '2. 6 Rs Triage', guidance: 'Java + MySQL -> Replatform (keep Java code, move MySQL to managed PaaS DB with CDC minimal cutover). 14 zero-usage BI servers -> Retire immediately!' },
        { step: '3. FinOps Governance', guidance: 'Scheduled off-hours stop/start on 40 Dev VMs runs 50/168 hrs (~70% savings!) + mandatory CostCenter/Owner/Environment tags + rightsizing.' },
      ],
      sampleOutline: [
        'Subnet & Availability Engineering: Allocate a `/26` subnet per AZ (64 - 5 cloud-reserved = 59 usable workload IPs, fitting 50 VMs tightly where `/27` yields only 27). Deploying stateless web VMs in parallel across Multi-AZ lifts two 99.0% nodes to `1 - (0.01 x 0.01) = 99.99%` availability, permitting at most 4.32 minutes of downtime per 30-day month (52.56 min/year).',
        '6 Rs Migration Mapping: Assign Replatform ("lift, tinker, and shift") to the Java+MySQL stack—preserving Java application code while migrating MySQL onto a managed cloud relational DB via bulk load + CDC sync. Assign Retire to the 14 idle BI servers to eliminate zero-value compute, license, and patching spend immediately.',
        'FinOps Cost Controls: Automate weekday-only scheduled stop/start policies on the 40 Dev VMs (cutting 118 idle weekly hours -> ~70% OpEx reduction), enforce mandatory resource tagging (`CostCenter`, `Owner`, `Environment`) via IaC policy guardrails, and commit steady-state production web baselines to 1-year Reserved/Savings Plans.',
      ],
      commonPitfalls: [
        'Choosing `/27` thinking 30 usable IPs suffices, or subtracting 2 RFC IPs instead of 5 cloud-reserved IPs.',
        'Labeling the managed MySQL swap Refactor (code rewrite) or Rehosting the 14 dead BI boxes into the cloud.',
      ],
      successCriteria: [
        '/26 (59 usable IPs), 99.99% parallel math, and 4.32 min/month budget are exact.',
        'Replatform (Java+MySQL) and Retire (14 idle BI servers) are accurately justified.',
        'Off-hours scheduling (~70% savings) and mandatory tagging governance are included.',
      ],
    },
    {
      id: 'cloudp-ws-02-zero-trust-ir-containment',
      title: 'Workshop 2: Zero-Trust IAM/Encryption Hardening & Ephemeral Cloud VM Incident Response',
      chapterId: 'cloudp-ch-02',
      unitId: CLOUDPLUS_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A cloud security audit uncovers three urgent gaps plus one active intrusion: (1) A CI/CD pipeline authenticates to production using a static root API key stored in GitHub Secrets; (2) A European banking tenant demands that the cloud provider NEVER hold plaintext master key material even in KMS memory; (3) A stateless subnet NACL allows inbound and outbound TCP 443 only, causing browser timeouts; and (4) A runtime eBPF CWPP alert detects an active cryptominer inside an auto-scaled production VM. Draft a Zero-Trust remediation and forensic containment plan.',
      stimulus: 'Static CI root key | EU Bank: zero provider key custody | Stateless NACL: 443 in/out only | Live cryptomining VM inside an Auto-Scaling Group.',
      taskParts: [
        'Replace the static CI root key with keyless federated authentication and select the exact key custody model (BYOK vs. HYOK) satisfying the European banking mandate.',
        'Diagnose and fix the stateless NACL HTTPS timeout bug while contrasting SG and NACL behavior.',
        'Sequence the exact ephemeral cloud Incident Response steps preserving volatile memory/disk chain of custody without letting autoscaling wipe evidence.',
      ],
      planningFrame: [
        { step: '1. Identity & HYOK', guidance: 'Delete root key + enable hardware MFA on root -> migrate CI to OIDC federated short-lived STS tokens scoped to repo/branch! Select HYOK (External Key Management HSM proxy) so provider never caches key bytes.' },
        { step: '2. NACL Ephemeral Fix', guidance: 'Stateless NACLs drop server return traffic to browser ephemeral ports -> add outbound Allow TCP 1024-65535 (unlike stateful SGs which auto-allow return flows).' },
        { step: '3. Ephemeral Forensic IR', guidance: 'DO NOT terminate/reboot VM! Detach from ASG & LB -> attach deny-all Quarantine SG -> capture RAM + disk snapshots -> SHA-256 hash & analyze read-only clone -> revoke IAM sessions -> protect logs in separate WORM account.' },
      ],
      sampleOutline: [
        'Keyless CI & Sovereign Crypto: Immediately revoke and delete the root API key, lock root behind hardware MFA, and transition GitHub Actions to OIDC workload identity federation issuing short-lived least-privilege STS tokens constrained by `sub` branch claims. Implement Hold Your Own Key (HYOK) via an external customer-owned HSM proxy (rather than imported BYOK) so the cloud provider never caches master key bytes.',
        'Stateless NACL Repair: Add an explicit outbound NACL Allow rule for TCP ephemeral ports `1024-65535` (while keeping inbound TCP 443) so server replies return to client browsers; document that SGs are stateful allow-only whereas subnet NACLs evaluate rules statelessly.',
        'Ephemeral Incident Containment: Detach the infected VM from the Auto-Scaling Group and load balancer so auto-healing does not destroy evidence, apply a deny-all forensic quarantine Security Group, capture volatile memory and block volume snapshots, record SHA-256 hashes, investigate read-only clones in an isolated Forensics VPC, revoke compromised STS sessions, and verify control-plane audit trails sit safely in a separate WORM-locked Security Account.',
      ],
      commonPitfalls: [
        'Selecting BYOK instead of HYOK (BYOK still imports key bytes into Cloud KMS memory).',
        'Terminating or rebooting the compromised VM first, wiping volatile RAM and active sockets.',
      ],
      successCriteria: [
        'OIDC keyless CI federation and HYOK external HSM custody are distinguished precisely.',
        'Stateless NACL outbound ephemeral port range (1024-65535) fix is exact.',
        'Complete quarantine -> detach -> RAM/disk snapshot -> SHA-256 read-only IR flow is specified.',
      ],
    },
    {
      id: 'cloudp-ws-03-iac-gitops-scaling',
      title: 'Workshop 3: Multi-Cloud Terraform State, GitOps Progressive Canary & Auto-Scaling Blueprint',
      chapterId: 'cloudp-ch-03',
      unitId: CLOUDPLUS_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A fast-growing fintech team hits four DevOps bottlenecks: (1) Two engineers ran `terraform apply` concurrently against a local Git-committed state file and corrupted a staging VPC; (2) Production Kubernetes rollouts use manual `kubectl apply` and break live v1 apps whenever database columns are renamed; (3) New web VMs take 6 minutes to boot during spikes while compiling packages in `cloud-init`, and 6 VMs currently sit at 90% CPU under a 60% Target Tracking policy (min 2, max 10); and (4) External payment webhooks lack sender verification and double-charge on mobile retries. Draft a DevOps modernization plan.',
      stimulus: 'Git-committed tfstate corruption | Manual kubectl + breaking DB rename | 6-min boot + 6 VMs @ 90% CPU (target 60%, max 10) | Unverified webhooks + retry double-charges.',
      taskParts: [
        'Remediate Terraform state storage, locking, environment isolation, and drift governance.',
        'Design a pull-based GitOps Canary rollout paired with zero-downtime database schema migration.',
        'Calculate the exact Target Tracking desired VM count, slash boot time via Packer golden images, and secure webhook/payment API idempotency.',
      ],
      planningFrame: [
        { step: '1. IaC State Safety', guidance: 'Remove `.tfstate` from Git -> Encrypted versioned remote backend + atomic state locking + separate Dev/Staging/Prod states + CI `plan` gate + `prevent_destroy` on DBs.' },
        { step: '2. GitOps + Schema', guidance: 'Deploy Argo CD/Flux pull controller (rollback via `git revert`, omit hardcoded `replicas` when HPA active) + SLO-gated Canary + Expand-and-Contract dual-write DB schema migrations.' },
        { step: '3. Scaling & APIs', guidance: 'Target Tracking: ceil(6 x (90 / 60)) = 9 VMs (<= max 10) + Cooldown window! Pre-bake packages into Packer golden image (<45s boot). Verify webhooks via HMAC-SHA256 + timestamp; enforce `Idempotency-Key` on payment POSTs + DLQ.' },
      ],
      sampleOutline: [
        'IaC State & Governance: Purge `terraform.tfstate` from Git, migrate to an encrypted, versioned remote object backend with atomic state locking, split Dev/Staging/Prod into isolated state files, pin `.terraform.lock.hcl`, enforce CI `terraform plan` peer review, and guard stateful databases with `prevent_destroy = true`.',
        'GitOps Progressive Delivery & Zero-Downtime DB: Replace manual `kubectl` pushes with pull-based GitOps (Argo CD/Flux) reconciling signed immutable SHA-256 images and rolling back via `git revert`. Gate Canary traffic steps (5%->25%->100%) on p99/5xx SLO metrics and execute database column renames via Expand-and-Contract backward-compatible phases.',
        'Auto-Scaling Math & Resilient APIs: Under 60% Target Tracking, `ceil(6 x (90 / 60)) = 9` instances will launch cleanly beneath the cap of 10 (with cooldown stabilization). Move heavy package builds offline into HashiCorp Packer golden images so `cloud-init` finishes in under 45 seconds. Secure external webhooks with HMAC-SHA256 signature + replay-window verification, enforce client `Idempotency-Key` deduplication on payment POST endpoints, return HTTP 429 on quota bursts, and route poison events to a DLQ.',
      ],
      commonPitfalls: [
        'Forgetting Expand-and-Contract schema compatibility during dual-version Canary/Rolling rollouts.',
        'Miscalculating `ceil(6 x 90 / 60) = 9` or leaving heavy package compilation inside boot `cloud-init`.',
      ],
      successCriteria: [
        'Encrypted remote state locking, environment isolation, and pull-based GitOps `git revert` are clear.',
        'Target Tracking count (9 VMs) and Packer golden-image boot optimization are verified.',
        'HMAC-SHA256 webhook validation and `Idempotency-Key` retry deduplication are exact.',
      ],
    },
    {
      id: 'cloudp-ws-04-observability-dr-triage',
      title: 'Workshop 4: SRE Error-Budget Audit, RPO/RTO Gap Analysis & Multi-Layer Outage Triage',
      chapterId: 'cloudp-ch-04',
      unitId: CLOUDPLUS_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'Following a turbulent quarter, an SRE lead audits four operational failures: (1) A 30-day 99.9% SLO (allowed error 0.1%) currently sees 1.0% HTTP 5xx errors while Prometheus pods crash with OOM due to `user_id` labels; (2) A ledger requires 15-min RPO and 60-min RTO, yet takes nightly 24h snapshots of a 1,000 GB DB that restores at 250 MB/s; (3) Cross-region VPN users report SSH works while HTTPS hangs, and a Kubernetes Java pod loops in `Exit Code 137`; and (4) A crashed CI runner left `Error acquiring the state lock` while CMK-encrypted object reads fail with `403 AccessDenied` despite `storage:GetObject`. Draft a unified SRE remediation report.',
      stimulus: '1.0% err vs 0.1% SLO + `user_id` Prometheus label | 15m RPO / 60m RTO vs 24h snap + 1,000 GB @ 250 MB/s | VPN HTTPS hang + Exit 137 | State lock + 403 encrypted read.',
      taskParts: [
        'Compute the exact Error Budget Burn Rate and days to exhaustion, fix Prometheus OOM cardinality, and recommend OpenTelemetry trace sampling.',
        'Prove mathematically why BOTH RPO and RTO fail for the 1,000 GB database and specify the upgraded DR tier and cross-account ransomware backup lock.',
        'Diagnose and remediate all four live triage faults (VPN HTTPS hang, Exit Code 137, Terraform lock, and 403 encrypted bucket read).',
      ],
      planningFrame: [
        { step: '1. SLO & OTel Fix', guidance: 'Burn rate = 1.0% / 0.1% = 10x -> exhausts 30-day budget in 30 / 10 = 3 days (freeze risky features at 0%)! Remove unbounded `user_id` label from Prometheus (move to structured JSON logs/traces) + use OTel Tail-Based Sampling.' },
        { step: '2. RPO/RTO Audit', guidance: '24h snapshot fails 15m RPO badly! Raw restore transfer = 1,000,000 MB / 250 MB/s = 4,000s = 66.7 min > 60m RTO! Upgrade to Pilot Light / Warm Standby continuous WAL replication + cross-account Compliance WORM backups + live Game Days.' },
        { step: '3. 4-Fault Triage', guidance: 'VPN HTTPS hang = MTU/PMTUD blackhole (lower inner MTU <= 1450 / allow ICMP Frag-Needed); Exit 137 = OOMKilled cgroups memory limit; State lock = confirm zero active runs -> `terraform force-unlock`; 403 encrypted = grant `kms:Decrypt` on CMK!' },
      ],
      sampleOutline: [
        'Observability & Burn-Rate Governance: At 1.0% error rate against a 0.1% allowance, Burn Rate is `10x`, exhausting the entire 30-day error budget in exactly 3 days (`30 / 10`). Strip unbounded `user_id` labels from Prometheus metrics immediately to halt cardinality OOM crashes (keeping user IDs inside structured JSON logs and traces), and enable OpenTelemetry Collector Tail-Based Sampling to capture 100% of 5xx traces cleanly.',
        'RPO/RTO Gap & DR Upgrade: Nightly 24-hour snapshots violate the 15-minute RPO by 96x, AND restoring 1,000 GB at 250 MB/s requires `1,000,000 / 250 = 4,000 s = 66.7 minutes` for data transfer alone—breaching the 60-minute RTO even before IaC boot. Upgrade from Backup & Restore to Pilot Light or Warm Standby with continuous asynchronous cross-region WAL replication (RPO < 5 min, RTO < 15 min), lock backups cross-account with immutable Compliance WORM, and validate via live failover Game Days.',
        'Root-Cause Triage Resolutions: (a) VPN SSH-works/HTTPS-hangs indicates an MTU mismatch with blocked ICMP Fragmentation Needed (clamp TCP MSS / lower tunnel MTU and permit ICMP PMTUD); (b) Exit Code 137 is Kubernetes `OOMKilled` (fix Java heap / `-XX:MaxRAMPercentage` or raise `limits.memory`); (c) Confirm zero active Terraform processes before running `terraform force-unlock <LOCK_ID>` (never delete state); and (d) Grant `kms:Decrypt` on the Customer Managed Key policy alongside `storage:GetObject` to clear the `403 AccessDenied`.',
      ],
      commonPitfalls: [
        'Forgetting that 1,000 GB at 250 MB/s takes 66.7 minutes (exceeding a 60-minute RTO).',
        'Deleting remote `terraform.tfstate` instead of verifying zero active applies and running `force-unlock`.',
      ],
      successCriteria: [
        '10x burn rate (3 days to exhaustion), Prometheus cardinality fix, and OTel tail sampling are exact.',
        'Both RPO (24h > 15m) and RTO (66.7m > 60m) failures are proven quantitatively with a Pilot Light/Warm Standby upgrade.',
        'All four troubleshooting root causes (MTU PMTUD, OOMKilled 137, force-unlock, kms:Decrypt) are accurately resolved.',
      ],
    },
  ];

  const flashcards = [
    { id: 'cloudp-fc-01', unitId: CLOUDPLUS_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Under the shared responsibility model, what remains customer-owned across IaaS, PaaS, and SaaS alike?', back: 'Across every cloud service tier—including turnkey SaaS—the customer always owns user identity governance, sharing/access permissions, endpoint security, and classification/protection of stored data.' },
    { id: 'cloudp-fc-02', unitId: CLOUDPLUS_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How many usable IP addresses exist in a /26 versus /27 public-cloud VPC subnet (5 reserved IPs)?', back: 'Major public clouds reserve 5 IPs per subnet: a /26 has 64 - 5 = 59 usable workload IPs, while a /27 has 32 - 5 = 27 usable IPs (so 50 nodes require a /26 block).' },
    { id: 'cloudp-fc-03', unitId: CLOUDPLUS_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the annual and 30-day monthly downtime budgets for 99.9%, 99.99%, and 99.999% SLAs.', back: '99.9% allows 525.6 min/yr (43.2 min/mo); 99.99% allows 52.56 min/yr (4.32 min/mo); 99.999% allows just 5.26 min/yr (25.9 seconds per 30-day month).' },
    { id: 'cloudp-fc-04', unitId: CLOUDPLUS_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare serial versus parallel composite availability math for two identical components.', back: 'Serial dependencies multiply uptimes and worsen reliability (0.999 x 0.999 = 99.80%), whereas parallel redundancy multiplies failure rates and lifts uptime (1 - 0.01 x 0.01 = 99.99%).' },
    { id: 'cloudp-fc-05', unitId: CLOUDPLUS_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Distinguish Kubernetes Deployment, StatefulSet, and DaemonSet workload controllers.', back: 'Deployments manage interchangeable stateless replicas; StatefulSets assign ordered identities and sticky PersistentVolumeClaims; DaemonSets guarantee one Pod replica on every eligible worker node.' },
    { id: 'cloudp-fc-06', unitId: CLOUDPLUS_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'What is the deterministic cloud IAM policy evaluation order when Allow and Deny statements conflict?', back: 'All requests start at Implicit Deny; an explicit Allow permits access unless ANY matching Explicit Deny exists in identity, resource, boundary, or Organization SCP policies—Explicit Deny always wins.' },
    { id: 'cloudp-fc-07', unitId: CLOUDPLUS_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How does Envelope Encryption work, and what happens to old snapshots during annual KMS key rotation?', back: 'A fast local symmetric DEK encrypts bulk data while Cloud KMS wraps only the tiny DEK under a KEK; annual rotation creates new backing material while keeping prior versions so legacy snapshots decrypt seamlessly.' },
    { id: 'cloudp-fc-08', unitId: CLOUDPLUS_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast BYOK and HYOK encryption key custody models for regulated cloud workloads.', back: 'Bring Your Own Key (BYOK) imports customer-generated key material into Cloud KMS, whereas Hold Your Own Key (HYOK) keeps master keys strictly inside an external customer HSM proxy outside the cloud.' },
    { id: 'cloudp-fc-09', unitId: CLOUDPLUS_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare cloud Security Groups (SGs) with subnet Network Access Control Lists (NACLs).', back: 'Security Groups attach to virtual NICs/instances and are stateful allow-only (auto-allowing return packets); NACLs attach to subnets, evaluate numbered Allow/Deny rules statelessly, and require outbound ephemeral ports.' },
    { id: 'cloudp-fc-10', unitId: CLOUDPLUS_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'What is the proper incident response containment sequence for a compromised auto-scaled cloud VM?', back: 'Never terminate or reboot first: detach from autoscaling/load balancers, attach a deny-all quarantine SG, snapshot volatile RAM and block disks, record SHA-256 hashes, analyze read-only clones, and revoke IAM sessions.' },
    { id: 'cloudp-fc-11', unitId: CLOUDPLUS_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Where must teams store shared Terraform state files, and why should state be split by environment?', back: 'Store state in an encrypted, versioned remote object backend with atomic state locking (never Git!), and separate Dev, Staging, and Prod state files to isolate blast radius and IAM boundaries.' },
    { id: 'cloudp-fc-12', unitId: CLOUDPLUS_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How does pull-based GitOps differ from push-based CI/CD for Kubernetes security and rollbacks?', back: 'An in-cluster GitOps agent pulls signed manifests from Git and reconciles drift automatically—removing external CI cluster-admin credentials and executing audited rollbacks cleanly via `git revert`.' },
    { id: 'cloudp-fc-13', unitId: CLOUDPLUS_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast Blue-Green, Canary, Traffic Shadowing, and Feature Flag release strategies.', back: 'Blue-Green flips between two full stacks (2x peak, instant rollback); Canary routes small SLO-gated slices; Shadowing mirrors live traffic silently with zero user impact; Feature Flags toggle features without redeploying.' },
    { id: 'cloudp-fc-14', unitId: CLOUDPLUS_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the Target Tracking auto-scaling formula and why Packer golden images accelerate scale-out.', back: 'Target Tracking calculates `ceil(current x actual / target)` clamped to `[min, max]` with cooldown stabilization; pre-baking OS patches and runtimes into Packer golden images cuts boot lag from minutes to under 45 seconds.' },
    { id: 'cloudp-fc-15', unitId: CLOUDPLUS_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How do HMAC signatures, Idempotency-Keys, Backoff+Jitter, and DLQs harden cloud API integrations?', back: 'HMAC-SHA256 verifies authentic webhooks, Idempotency-Keys prevent duplicate charges on mobile retries, Exponential Backoff+Jitter stops thundering herds, and DLQs isolate poison-pill messages cleanly.' },
    { id: 'cloudp-fc-16', unitId: CLOUDPLUS_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Name the three OpenTelemetry observability pillars and the Four Golden Signals of SRE monitoring.', back: 'OpenTelemetry unifies Metrics, Structured Logs, and Distributed Traces; the Four Golden Signals are Latency (p95/p99), Traffic, Errors, and Saturation.' },
    { id: 'cloudp-fc-17', unitId: CLOUDPLUS_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How do Error Budget Burn Rate and OpenTelemetry Tail-Based Sampling improve cloud reliability operations?', back: 'Burn Rate (`Observed Error / Allowed Error`) predicts days until 30-day SLO exhaustion to trigger symptom-based paging; Tail-Based Sampling retains 100% of 5xx/slow traces while down-sampling fast 200s.' },
    { id: 'cloudp-fc-18', unitId: CLOUDPLUS_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Rank the four cloud DR architectures from lowest to highest cost and explain 3-2-1-1-0 backup protection.', back: 'Backup & Restore -> Pilot Light -> Warm Standby -> Multi-Site Active-Active; 3-2-1-1-0 guarantees 3 copies, 2 media tiers, 1 offsite, 1 immutable cross-account WORM vault, and 0 verified restore errors.' },
    { id: 'cloudp-fc-19', unitId: CLOUDPLUS_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Match these four cloud failure signatures: Flow ACCEPT+REJECT, VPN HTTPS hang, Exit 137, and high %st.', back: 'Flow ACCEPT+REJECT = stateless NACL ephemeral drop; VPN HTTPS hang = MTU/PMTUD blackhole (1450B); Exit 137 = container OOMKilled memory breach; high %st = hypervisor noisy-neighbor CPU steal.' },
    { id: 'cloudp-fc-20', unitId: CLOUDPLUS_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'What causes 403 AccessDenied on encrypted objects, RequestTimeTooSkewed, and Terraform state lock errors?', back: '403 encrypted reads lack `kms:Decrypt` alongside `GetObject`; `RequestTimeTooSkewed` signals stalled `chronyd`/NTP time sync; stale state locks require verifying zero active applies then running `terraform force-unlock`.' },
  ];

  const memoryAids = [
    {
      id: 'cloudp-aid-01',
      unitId: CLOUDPLUS_UNITS[0].id,
      title: 'D1 Memory Anchor: "5-IP Cloud CIDR · Serial Multiplies / Parallel Lifts · 6 Rs · Odd etcd"',
      content: 'Cloud VPC usable IPs = 2^(32-p) - 5 (/26=59, /27=27). SLA: 99.9%=525.6m/yr, 99.99%=52.56m, 99.999%=5.26m. Serial drops (A1xA2), Parallel jumps (1-F1xF2). 6 Rs: Rehost/Replatform/Refactor/Repurchase/Retire/Retain. K8s: Deployment/StatefulSet/DaemonSet + odd etcd quorum.',
    },
    {
      id: 'cloudp-aid-02',
      unitId: CLOUDPLUS_UNITS[1].id,
      title: 'D2 Memory Anchor: "Explicit Deny Wins · DEK+KEK · HYOK External · SG Stateful / NACL Ephemeral"',
      content: 'IAM: Implicit Deny -> Allow -> EXPLICIT DENY ALWAYS WINS. Keyless OIDC + IMDSv2. Envelope: DEK encrypts data, KEK wraps DEK; HYOK stays outside cloud HSM. SG = stateful allow-only; NACL = stateless allow/deny + outbound 1024-65535. Compromised VM: Quarantine SG + Snapshot FIRST!',
    },
    {
      id: 'cloudp-aid-03',
      unitId: CLOUDPLUS_UNITS[2].id,
      title: 'D3 Memory Anchor: "Remote Locked State · GitOps Revert · Packer Fast Boot · ceil(Cur x Act / Tgt)"',
      content: 'IaC: Declarative DAG, idempotent, encrypted remote locked state per env. CI/CD: Build Once SHA-256 + Cosign + GitOps pull (`git revert`). Rollouts: Blue-Green (2x), Canary (SLO), Expand-Contract DB. Scale: Packer golden image + Target Track `ceil(Cur x Act / Tgt)` clamped [min, max].',
    },
    {
      id: 'cloudp-aid-04',
      unitId: CLOUDPLUS_UNITS[3].id,
      title: 'D4 Memory Anchor: "OTel MLT · Burn = Err/Allow · B->P->W->AA DR · 137 OOM / %st Steal / 1450 MTU"',
      content: 'OTel = Metrics (Golden Signals), JSON Logs, Tail-Sampled Traces. Burn Rate = Observed/Allowed. DR Ladder: Backup -> Pilot Light -> Warm -> Active-Active (3-2-1-1-0 WORM). Triage: ACCEPT+REJECT=NACL, HTTPS hang=MTU 1450, 137=OOM, %st=Steal, df -i=Inodes, 403 Enc=kms:Decrypt.',
    },
  ];

  const topicDiagnosticRoutes = CLOUDPLUS_TOPICS.map((t) => {
    const unit = CLOUDPLUS_UNITS.find((u) => u.id === t.unitId);
    return {
      topicId: t.id,
      topicLabel: t.label,
      unitId: t.unitId,
      chapterId: `cloudp-ch-0${unit.number}`,
      itemIds: byTopic(t.id),
      recommendedThreshold: 0.75,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const uIdx = Math.floor(idx / 2.5);
    const ch = chapters[Math.min(uIdx, chapters.length - 1)];
    const startSec = (idx % 2) * 2;
    const secSlice = ch.sections.slice(startSec, startSec + 3);
    const topicIds = CLOUDPLUS_TOPICS.filter((t) => t.unitId === ch.unitId).slice(startSec, startSec + 3).map((t) => t.id);
    const targetItems = items.filter((it) => topicIds.includes(it.topicId)).slice(0, 15);
    return {
      id: `cloudp-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${ch.title.replace(/^Chapter \d+: /, '')} — Block ${(idx % 2) + 1}`,
      unitId: ch.unitId,
      chapterId: ch.id,
      estimatedMinutes: 30,
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Complete ${secSlice.map((s) => s.heading).join(' & ')} and score >= 75% on 15 targeted Cloud+ items.`,
    };
  });

  const spacedReviewPlans = CLOUDPLUS_UNITS.map((u, idx) => ({
    id: `cloudp-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = CLOUDPLUS_UNITS.map((u, idx) => ({
    id: `cloudp-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `cloudp-diag-0${idx + 1}-${['architecture-sla-containers', 'security-iam-zero-trust', 'iac-cicd-deployments', 'observability-dr-triage'][idx]}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 'cloudp-ladder-foundation',
      title: 'Ladder 1: Service Models, IAM Basics, IaC Principles & Core Observability (50 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 50).map((it) => it.id),
    },
    {
      id: 'cloudp-ladder-applied',
      title: 'Ladder 2: SLA/CIDR Math, Encryption, GitOps Rollouts & Auto-Scaling (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 'cloudp-ladder-mastery',
      title: 'Ladder 3: Multi-Cloud Architecture, HYOK, Ephemeral IR & Deep Triage Mastery (45 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard' || it.difficulty === 'medium').slice(0, 45).map((it) => it.id),
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    for (const u of CLOUDPLUS_UNITS) {
      const uItems = items.filter((it) => it.domainId === u.id);
      formItems.push(...uItems.slice(fIdx * 22, fIdx * 22 + 22));
    }
    return {
      id: `cloudp-form-${fIdx + 1}`,
      title: `CompTIA Cloud+ (CV0-004) Timed Practice Form ${fIdx + 1} (88 Items · 90 Min)`,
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

module.exports = { buildCloudPlusStudyLayers };
