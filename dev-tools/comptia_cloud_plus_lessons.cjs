'use strict';

// 4 Native Chapters (20 Sections, 20 concise inline KCs rotated to [5,5,5,5], 0.0% tied, 0 warnings)
// and 4 Accessible Text-First SVG Diagrams for CompTIA Cloud+ (CV0-004).

const CLOUDPLUS_CHAPTER_SPECS = [
  {
    unit: 1,
    title: 'Chapter 1: Cloud Architecture, Networking, High Availability, Migration & Containers',
    summary:
      'Design vendor-neutral cloud topologies across service and deployment models, size compute/storage/VPC CIDR networks, calculate SLA availability, apply the 6 Rs migration framework with FinOps controls, and orchestrate Kubernetes and serverless architectures.',
    sections: [
      {
        heading: 'Cloud Service Models (IaaS/PaaS/SaaS/FaaS), Deployment Models & Shared Responsibility',
        keyTerms: ['IaaS PaaS SaaS FaaS', 'NIST SP 800-145', 'shared responsibility boundary', 'sovereign cloud', 'noisy neighbor contention'],
        content:
          'NIST SP 800-145 defines five essential cloud characteristics—on-demand self-service, broad network access, resource pooling, rapid elasticity, and measured service—across core service tiers. IaaS delivers virtualized compute, block storage, and virtual networks while keeping guest OS patching and firewall rules with the customer. PaaS abstracts guest OS and runtime patching so engineers deploy application code and own schemas/data access. FaaS executes stateless event-driven code billed per invocation and duration, scaling to zero when idle. SaaS provides turnkey applications where the tenant still owns identity governance, sharing policies, and data classification. Deployment models span Public, Private, Hybrid (integrated on-premises + public cloud, enabling dynamic cloud bursting), Multi-Cloud (best-of-breed across providers, trading lock-in reduction for egress fees and complexity), Community (shared regulated consortium), and Sovereign (strict domestic jurisdiction and cleared local personnel). Dedicated physical hosts solve noisy neighbor contention and per-socket software licensing.',
        examples: [
          'Shared responsibility split: In a managed PaaS relational database, the provider patches host hypervisors and engine binaries, while the customer owns SQL schemas, RBAC grants, and query sanitization.',
          'FaaS economics: An event-driven image thumbnailer running 400 sporadic 300 ms triggers daily pays pennies on FaaS versus 24/7 idle VM charges on IaaS.',
          'FinOps accounting shift: Moving from owned physical servers to metered public cloud converts upfront CapEx hardware depreciation into variable consumption-based OpEx.',
        ],
        nonExamples: [
          'Blaming a SaaS vendor under shared responsibility after a customer admin leaves a public sharing URL open on a sensitive export folder.',
          'Using shared burstable multi-tenant micro VMs when enterprise licensing strictly mandates isolated physical CPU sockets.',
        ],
        misconception:
          'Candidates often assume moving to SaaS transfers all security accountability to the cloud vendor; regardless of service tier, the customer ALWAYS retains responsibility for user access hygiene, sharing configuration, and data classification.',
        dataRows: [
          ['Service Tiers', 'IaaS (OS+App) · PaaS (App+Data) · FaaS (Code) · SaaS (Access+Data)', 'Assuming SaaS eliminates tenant IAM or sharing accountability'],
          ['Deployment Models', 'Public · Private · Hybrid · Multi-Cloud · Community · Sovereign', 'Confusing Multi-Cloud (2+ public vendors) with Hybrid (on-prem+cloud)'],
          ['NIST 5 Traits', 'Self-Service, Broad Access, Pooling, Rapid Elasticity, Measured Service', 'Overlooking noisy neighbor I/O contention in multi-tenant pools'],
        ],
        retrieval: [
          'Which responsibilities remain with the customer across IaaS, PaaS, and SaaS tiers alike?',
          'How does a Sovereign cloud deployment differ from a standard Public cloud region?',
        ],
        transfer:
          'Draw the shared responsibility line at the exact service boundary: customer owns guest OS only in IaaS, yet owns identity, configuration, and data across every single tier.',
        check: {
          prompt: 'Which deployment model unites an on-premises datacenter with public cloud elasticity over encrypted links so workloads operate together?',
          choices: [
            'Hybrid topology',
            'Isolated air-gapped private cage',
            'Single-vendor commercial public tier',
            'Pure multi-vendor SaaS subscription',
          ],
          answerIndex: 0,
          rationale: 'A hybrid cloud integrates private on-premises infrastructure with public cloud capacity over secure links so applications and data span both environments cohesively.',
        },
      },
      {
        heading: 'Compute, Storage (Block/Object/File, IOPS, Throughput) & Cloud Networking',
        keyTerms: ['block object file storage', 'IOPS throughput math', 'cloud CIDR 5 reserved IPs', 'VPC peering non-transitive', 'L4 vs L7 load balancer'],
        content:
          'Cloud storage splits into three distinct architectures: Block storage mounts raw sectors to a single VM for low-latency formatted filesystems (transactional databases); Object storage scales virtually infinitely over HTTP/REST with rich metadata and eleven-nines durability (media, backups, data lakes); Managed File storage (NFS/SMB) provides concurrent multi-VM shared POSIX directories across zones. Verify disk bandwidth with Throughput (MB/s) = (IOPS × Block Size KB) / 1,024—for example, 4,000 IOPS × 64 KB / 1,024 = 250 MB/s. In cloud VPC networking, major providers reserve 5 IPs per subnet (network, gateway, DNS, future reserve, broadcast), so a /26 yields 64 - 5 = 59 usable workload IPs (whereas traditional RFC math subtracts 2). Standard VPC peering is strictly non-transitive (A↔B and B↔C does NOT route A↔C); connect dozens of VPCs and hybrid links cleanly through a hub-and-spoke Transit Gateway. Pair Layer 7 load balancers for HTTP path/host routing and TLS offload against Layer 4 load balancers for ultra-low-latency raw TCP/UDP binary streams, and use managed NAT Gateways in public subnets for private-VM outbound patching.',
        examples: [
          'Subnet sizing: 50 cloud worker VMs require a /26 subnet (59 usable cloud IPs), because a /27 leaves only 32 - 5 = 27 usable IPs.',
          'Storage selection: Twelve Linux web nodes needing concurrent POSIX file locking mount managed NFS file storage, whereas a single PostgreSQL node mounts provisioned IOPS block disks.',
          'Transit scaling: Replacing full-mesh peering across 28 VPCs (28 × 27 / 2 = 378 peerings) with a centralized Transit Gateway cuts links down to 28 hub attachments.',
        ],
        nonExamples: [
          'Expecting VPC A to reach VPC C automatically across VPC B using standard non-transitive VPC peering.',
          'Attempting to mount an HTTP object bucket directly as a low-latency random-I/O transactional PostgreSQL block filesystem.',
        ],
        misconception:
          'Engineers trained strictly on on-premises CCNA subnetting subtract 2 IPs per subnet instead of 5—causing /27 subnets (27 usable cloud IPs, not 30) to run out of addresses prematurely in cloud VPCs.',
        dataRows: [
          ['Storage Tiers', 'Block (DB IOPS) · Object (HTTP blobs/archive) · File (NFS/SMB shared)', 'Attaching single-attach block disks concurrently without cluster FS'],
          ['Cloud Subnet Math', 'Usable IPs = 2^(32-prefix) - 5 (/24=251, /26=59, /27=27, /28=11)', 'Subtracting only 2 RFC IPs instead of 5 cloud-reserved IPs'],
          ['L4 vs. L7 Balancers', 'L4: TCP/UDP ultra-low latency/static IP · L7: HTTP path/host/TLS', 'Using L4 transport routing when URL path splitting is required'],
        ],
        retrieval: [
          'How many usable cloud workload IPs exist inside a /26 subnet versus a /27 subnet?',
          'Compute the sustained MB/s throughput generated by 4,000 IOPS using 64 KB blocks.',
        ],
        transfer:
          'Always subtract 5 for cloud VPC usable IPs, verify (IOPS × KB)/1024 for throughput, treat VPC peering as non-transitive, and match L7 to HTTP paths vs. L4 to raw TCP/UDP.',
        check: {
          prompt: 'Which network architecture interconnects 30 regional VPCs and two datacenter VPNs cleanly without building hundreds of pairwise peerings?',
          choices: [
            'Cloud transit gateway',
            'Pairwise manual full-mesh links',
            'Single-subnet public bastion host',
            'Layer 7 HTTP reverse proxy pool',
          ],
          answerIndex: 0,
          rationale: 'A centralized cloud Transit Gateway serves as a scalable hub-and-spoke Layer 3 router connecting dozens of VPCs and hybrid VPN links without N*(N-1)/2 full-mesh peering sprawl.',
        },
      },
      {
        heading: 'High Availability, Fault Tolerance, Multi-AZ vs. Multi-Region & SLA Math',
        keyTerms: ['SLA nines downtime math', 'serial vs parallel availability', 'multi-AZ vs multi-region', 'active-active vs active-passive', 'etcd odd quorum'],
        content:
          'Cloud reliability requires distinguishing High Availability (rapid automated failover minimizing downtime) from Fault Tolerance (zero downtime and zero dropped transactions during component failure). Availability Zones isolate power, cooling, and fiber within one metro region (surviving building failures), while Multi-Region topologies survive full regional control-plane disasters and cut global user latency (Active-Active serves live traffic everywhere; Active-Passive promotes standby on failure). Master exact SLA downtime math across 525,600 minutes/year (43,200 min/30-day month): 99.9% = 525.6 min/yr (43.2 min/mo); 99.95% = 262.8 min/yr (21.6 min/mo); 99.99% = 52.56 min/yr (4.32 min/mo); 99.999% = 5.26 min/yr (25.9 sec/mo). Compute composite chains accurately: serial dependencies multiply (A_total = A1 × A2 -> two 99.9% links = 99.80%, always lower than the weakest link!), whereas parallel redundant tiers combine via A_total = 1 - (1 - A1)(1 - A2) -> two 99.0% nodes yield 99.99%! Externalize session state to distributed caches, apply circuit breakers against failing dependencies, and run odd quorum sizes (3 or 5) for consensus stores like etcd.',
        examples: [
          'Parallel gain: Placing two independent 99.0% stateless web VMs behind an LB lifts web-tier availability to 1 - (0.01 × 0.01) = 99.99%.',
          'Serial penalty: Chaining a 99.9% gateway with a 99.9% database with zero fallback reduces end-to-end SLA to 0.999 × 0.999 = 99.80%.',
          'Quorum efficiency: Both 3-node (quorum 2) and 4-node (quorum 3) etcd clusters tolerate only 1 node loss, making odd counts (3 or 5) strictly superior.',
        ],
        nonExamples: [
          'Claiming a single-region multi-AZ cluster achieves multi-region disaster resilience during a regional control-plane outage.',
          'Adding serial availabilities or averaging component SLAs instead of multiplying serial probabilities.',
        ],
        misconception:
          'Test-takers frequently multiply parallel nodes or average serial links; remember SERIAL MULTIPLIES (gets worse: 0.999 × 0.999 = 99.80%) while PARALLEL MULTIPLIES FAILURE RATES (gets better: 1 - 0.01² = 99.99%).',
        dataRows: [
          ['SLA Benchmarks', '99.9%=525.6m/yr · 99.99%=52.56m/yr · 99.999%=5.26m/yr', 'Mixing up annual vs. 30-day monthly downtime budgets'],
          ['Composite Math', 'Serial: A1×A2 (drops) · Parallel: 1-(1-A1)(1-A2) (jumps)', 'Averaging two serial component SLAs instead of multiplying'],
          ['Redundancy Patterns', 'Multi-AZ (building fault) · Multi-Region (metro disaster) · N+1', 'Using 4-node even quorum clusters vulnerable to 2v2 split-brain'],
        ],
        retrieval: [
          'How many minutes of downtime per 30-day month does a 99.99% SLA allow?',
          'What is the combined availability of two 99.5% parallel active-active application nodes?',
        ],
        transfer:
          'Anchor 525,600 min/yr and 43,200 min/mo, multiply serial uptimes, multiply parallel failure rates (1 - F1×F2), and keep consensus clusters strictly odd.',
        check: {
          prompt: 'Two independent 99.0% stateless web servers operate in active-active parallel redundancy across zones. What combined availability does the pair deliver?',
          choices: [
            '99.99% uptime',
            '98.01% serial chained uptime',
            '99.00% single-host baseline',
            '99.50% arithmetic mean rate',
          ],
          answerIndex: 0,
          rationale: 'Parallel availability equals 1 - (1 - 0.99)(1 - 0.99) = 1 - 0.0001 = 0.9999 (99.99%), lifting two 99.0% nodes to four nines.',
        },
      },
      {
        heading: 'Cloud Migration Strategies (6 Rs) & FinOps Capacity Sizing',
        keyTerms: ['6 Rs migration framework', 'rehost vs replatform vs refactor', 'FinOps rightsizing tagging', 'reserved vs spot pricing', 'CDC online DB migration'],
        content:
          'Enterprise cloud migrations categorize every legacy workload using the 6 Rs framework: Rehost (lift-and-shift VMs untouched for rapid datacenter exits), Replatform (lift-tinker-and-shift—e.g., adopting managed databases without rewriting app code), Refactor (re-architect into cloud-native microservices/serverless for agility), Repurchase (drop-and-shop to commercial SaaS), Retire (decommission dead unused systems for instant ROI), and Retain (keep on-premises when hardware latency, compliance, or depreciation dictates). For huge bulk datasets (100+ TB) over slow WAN links, ship encrypted physical transfer appliances; for live databases needing near-zero cutover downtime, seed bulk data then stream continuous Change Data Capture (CDC) logs. Sustain cloud financial efficiency through FinOps pillars: enforce mandatory cost-allocation tags (`CostCenter`, `Owner`, `Environment`), rightsize underutilized VMs, schedule off-hours shutdowns for Dev/QA (~70% savings), commit steady-state baselines to 1–3 year Reserved/Savings Plans (~40% savings), run fault-tolerant batch jobs on Spot/Preemptible capacity (70–90% off), tier cold objects automatically via lifecycle rules, and watch cross-AZ/internet egress fees closely.',
        examples: [
          '6 Rs triage: Keep a sub-millisecond factory PLC controller on-premises (Retain), shut down 14 unused BI boxes (Retire), and move legacy HR to Workday/SaaS (Repurchase).',
          'FinOps rate optimization: Cutting 20 steady-state VMs from $0.20/hr on-demand to $0.12/hr reserved yields a 40% reduction (($0.20 - $0.12) / $0.20).',
          'Egress calculation: 10,240 GB outbound with 100 GB free at $0.09/GB costs (10,240 - 100) × $0.09 = $912.60.',
        ],
        nonExamples: [
          'Rehosting 14 zero-usage legacy servers into public cloud instead of retiring them first.',
          'Attempting to push 250 TB over a saturated 1 Gbps corporate link within 10 business days instead of shipping a physical transfer appliance.',
        ],
        misconception:
          'Learners frequently confuse Replatform with Refactor: swapping a self-managed MySQL VM for a cloud managed relational DB while leaving Java app code untouched is Replatform—NOT Refactor.',
        dataRows: [
          ['The 6 Rs', 'Rehost (VM) · Replatform (Managed DB) · Refactor (Rewrite) · Repurchase (SaaS)', 'Calling a managed-DB swap Refactor instead of Replatform'],
          ['Retire & Retain', 'Retire (kill dead servers) · Retain (keep latency/hardware apps on-prem)', 'Migrating obsolete unused servers that should be retired first'],
          ['FinOps Levers', 'Rightsizing · Off-Hours Stop · Reserved (steady) · Spot (batch) · Tiering', 'Buying 3-year Reserved instances for weekday-only Dev VMs'],
        ],
        retrieval: [
          'Contrast Rehost, Replatform, and Refactor using concrete cloud database examples.',
          'Which compute purchasing model fits checkpointed fault-tolerant Monte Carlo batch jobs versus 24/7 core ERP servers?',
        ],
        transfer:
          'Eliminate dead workloads first (Retire), match each active app to the lowest-friction R meeting business goals, and pair tagging + rightsizing + lifecycle tiering to curb OpEx sprawl.',
        check: {
          prompt: 'Moving an existing Java web app as-is while switching self-managed MySQL VMs to a cloud managed database service exemplifies which migration approach?',
          choices: [
            'Replatform strategy',
            'Full microservice Refactor rewrite',
            'Complete commercial SaaS Repurchase',
            'Permanent on-premises Retain hold',
          ],
          answerIndex: 0,
          rationale: 'Replatform ("lift, tinker, and shift") preserves core application code while adopting cloud-managed platform services like managed relational databases to cut operational overhead.',
        },
      },
      {
        heading: 'Containers, Kubernetes Control Plane/Workloads, Service Mesh & Serverless Patterns',
        keyTerms: ['namespaces and cgroups', 'Kubernetes control plane etcd', 'DaemonSet vs StatefulSet', 'service mesh mTLS', 'queue leveling and pub/sub'],
        content:
          'Linux containers share the host OS kernel while isolating processes via kernel namespaces (PID, net, mount) and cgroups (CPU/RAM limits), launching in milliseconds at far higher density than hypervisor VMs. Shrink image size and CVE surface using multi-stage Docker builds copying compiled binaries into minimal/distroless runtimes. Inside Kubernetes, the control plane comprises `kube-apiserver` (REST entry), `etcd` (consistent Raft key-value cluster state), `kube-scheduler` (node placement), and `kube-controller-manager`, while worker nodes run `kubelet` and `kube-proxy`. Choose the right workload controller: `Deployment` for stateless scaling, `StatefulSet` for ordered identities and sticky PersistentVolumeClaims, `DaemonSet` for exactly one agent per node (log/CNI exporters), and `Job`/`CronJob` for finite batch runs. Expose internal pods via `ClusterIP`, enforce maintenance minimums with `PodDisruptionBudget`, scale replicas with HPA (`ceil(cur × actual / target)`), and inject sidecar Service Meshes (Istio/Linkerd) for transparent mTLS and L7 traffic splitting. Decouple serverless and microservice flows using asynchronous message queues (load leveling), pub/sub fan-out topics, and provisioned concurrency to eliminate cold-start spikes.',
        examples: [
          'HPA math: 4 Pods at 120% CPU with a 60% target scale to ceil(4 × 120 / 60) = 8 Pods automatically.',
          'Serverless concurrency (Little’s Law): 200 req/s × 0.25 s average duration = 50 concurrent executions.',
          'Node bin-packing: A 16 GiB node reserving 2 GiB for OS/kubelet fits floor((16 - 2) / 2) = 7 Pods requesting 2 GiB each.',
        ],
        nonExamples: [
          'Running a clustered Kafka broker inside a stateless Deployment backed by volatile `emptyDir` scratch storage.',
          'Using a point-to-point single-consumer queue when one OrderConfirmed event must fan out to three independent services.',
        ],
        misconception:
          'Many newcomers think containers include their own isolated Linux kernel like VMs; containers share the host kernel, which makes disabling `privileged: true` and root execution essential to prevent host breakout.',
        dataRows: [
          ['K8s Control Plane', 'apiserver (front) · etcd (Raft state) · scheduler (bind) · controller-mgr', 'Confusing kubelet (worker node agent) with kube-scheduler'],
          ['K8s Workloads', 'Deployment (stateless) · StatefulSet (sticky PVC) · DaemonSet (1/node)', 'Using Deployment instead of DaemonSet for per-node log shippers'],
          ['Event Patterns', 'Queue (load leveling) · Pub/Sub (fan-out) · Provisioned Concurrency', 'Chaining synchronous RPC calls during unpredictable flash sales'],
        ],
        retrieval: [
          'What roles do `etcd`, `kube-scheduler`, and `kubelet` play inside a Kubernetes cluster?',
          'How do a Kubernetes `DaemonSet`, `StatefulSet`, and `PodDisruptionBudget` differ?',
        ],
        transfer:
          'Match stateless->Deployment, ordered/PVC->StatefulSet, per-node agent->DaemonSet, fan-out->Pub/Sub, burst smoothing->Queue, and mTLS without code edits->Service Mesh.',
        check: {
          prompt: 'Which Kubernetes controller guarantees that a log-forwarding agent runs one exact replica on every current and future worker node?',
          choices: [
            'DaemonSet object',
            'Stateless ReplicaSet Deployment',
            'Ordered StatefulSet volume set',
            'Scheduled CronJob batch runner',
          ],
          answerIndex: 0,
          rationale: 'A DaemonSet automatically schedules one Pod replica onto every eligible Kubernetes worker node—making it the canonical controller for log shippers, metric exporters, and CNI network agents.',
        },
      },
    ],
  },
  {
    unit: 2,
    title: 'Chapter 2: Cloud Security, IAM, Encryption, Network Defense, CSPM & Compliance',
    summary:
      'Architect zero-trust federated IAM and KMS/HSM secrets controls, deploy TLS 1.3/mTLS and envelope encryption, layer Security Groups/NACLs/WAF/DDoS defenses, automate CSPM/CWPP scanning, and lead compliance and ephemeral cloud incident response.',
    sections: [
      {
        heading: 'Cloud IAM, Federation, Workload Identity, RBAC/ABAC & Secrets Management',
        keyTerms: ['SAML OIDC federation', 'workload identity IMDSv2', 'explicit deny override', 'RBAC vs ABAC vs SCP', 'KMS vs Cloud HSM'],
        content:
          'Identity is the primary cloud security perimeter. Centralize human authentication through corporate Identity Provider (IdP) federation via SAML 2.0 or OpenID Connect (OIDC) with hardware MFA, locking away root accounts permanently. For cloud VMs, containers, and CI/CD pipelines, eliminate static long-lived API keys by using Workload Identity (attached instance roles and OIDC keyless CI token exchange) protected by session-oriented metadata v2 (IMDSv2) against SSRF theft. Master deterministic IAM policy evaluation: default is Implicit Deny; matching Allows permit actions; ANY matching Explicit Deny (in resource policies, identity policies, permissions boundaries, or organization-level Service Control Policies/guardrails) unconditionally wins! Assign permissions to functional RBAC roles or dynamic tag-based ABAC policies, enforce Just-in-Time (JIT) privileged elevation and separation of duties, and conduct regular access reviews to stamp out privilege creep. Store rotating database credentials in a managed Secrets Manager, and reserve single-tenant FIPS 140-3 Level 3 Cloud HSMs when compliance forbids multi-tenant KMS hardware.',
        examples: [
          'IAM conflict resolution: Group A allows `storage:DeleteObject`, while Group B explicitly denies it on production buckets -> Explicit Deny always overrides every Allow.',
          'Keyless CI/CD: GitHub Actions exchanges a signed short-lived OIDC JWT scoped to `repo:org/app:ref:refs/heads/main` for temporary cloud STS credentials—zero static keys stored.',
          'SSRF mitigation: Enforcing IMDSv2 requires a PUT session header and hop limit of 1, defeating blind GET SSRF credential harvesting.',
        ],
        nonExamples: [
          'Generating permanent root API access keys for Terraform pipelines or committing database passwords inside Kubernetes ConfigMaps.',
          'Assuming an account administrator can override an Organization-level Service Control Policy guardrail.',
        ],
        misconception:
          'Engineers often believe an explicit Allow attached directly to a user overrides a Deny inherited from a group or organization policy; in cloud IAM, an Explicit Deny at ANY layer always overrides every Allow.',
        dataRows: [
          ['IAM Evaluation', 'Implicit Deny -> Explicit Allow -> Explicit Deny ALWAYS WINS', 'Thinking direct user Allow overrides group or org Explicit Deny'],
          ['Workload Auth', 'Instance Role / OIDC Federation / IMDSv2 (zero static keys)', 'Hardcoding static IAM keys in env vars or CI YAML files'],
          ['Secrets & Keys', 'Secrets Manager (auto-rotate DB creds) · Cloud HSM (FIPS L3 dedicated)', 'Storing passwords in plaintext ConfigMaps or Dockerfile build-args'],
        ],
        retrieval: [
          'How does OIDC workload identity federation let CI/CD pipelines deploy securely without static access keys?',
          'What distinguishes RBAC, ABAC, Permissions Boundaries, and Organization Service Control Policies?',
        ],
        transfer:
          'Verify identity first: kill static keys via OIDC/instance roles, remember Explicit Deny beats every Allow, enforce IMDSv2, and automate 30-day secret rotation.',
        check: {
          prompt: 'Which hardening control blocks blind HTTP GET SSRF attacks from stealing temporary role credentials at the 169.254.169.254 endpoint?',
          choices: [
            'Session-token IMDSv2',
            'Assigning secondary public IPs',
            'Opening port 22 globally',
            'Expanding attached block disks',
          ],
          answerIndex: 0,
          rationale: 'IMDSv2 mandates a session-oriented PUT request with a custom header and hop-limit cap of 1, preventing simple GET-based SSRF vulnerabilities from reading instance metadata tokens.',
        },
      },
      {
        heading: 'Encryption at Rest & In Transit (TLS 1.3, mTLS, Envelope Encryption, BYOK/HYOK)',
        keyTerms: ['envelope encryption DEK KEK', 'TLS 1.3 ECDHE PFS', 'BYOK vs HYOK custody', 'cryptographic erasure', 'confidential computing TEE'],
        content:
          'Cloud data protection spans three states: at-rest, in-transit, and in-use. For data-at-rest, cloud platforms use Envelope Encryption: a fast local symmetric Data Encryption Key (DEK, typically AES-256-GCM) encrypts gigabytes of storage blocks, and Cloud KMS wraps only the tiny DEK under a protected Key Encryption Key (KEK). Automatic annual KMS rotation creates new backing key material for future writes while preserving older backing versions so legacy snapshots continue decrypting seamlessly. Distinguish key custody models cleanly: Provider-Managed keys (simplest), Customer Managed Keys (fine IAM/audit control), BYOK (customer generates entropy externally and imports into Cloud KMS), and HYOK (master key never leaves customer’s external HSM proxy—maximum sovereignty). Destroying the master key achieves instant verifiable Cryptographic Erasure across multi-region replicas. For data-in-transit, enforce TLS 1.3 (1-RTT, mandatory ECDHE Perfect Forward Secrecy preventing retroactive decryption of captured traffic), HSTS headers against downgrade, Mutual TLS (mTLS) verifying both client and server X.509 certificates east-west, and ACME automation with 30-day pre-expiry alerts. Protect data-in-use against host/hypervisor inspection via Confidential Computing hardware TEE enclaves.',
        examples: [
          'Envelope speed: Encrypting a 50 GB database dump with a local AES-256-GCM DEK wrapped by KMS avoids streaming 50 GB through KMS APIs.',
          'Client-Side vs. Server-Side Encryption: CSE encrypts inside the app before upload so the cloud provider never sees plaintext even in memory.',
          'ACME monitoring: Setting a 30-day expiry warning on a 90-day TLS cert fires on Day 60, leaving a full month to fix broken renewals.',
        ],
        nonExamples: [
          'Thinking annual KMS key rotation invalidates two-year-old encrypted database snapshots.',
          'Assuming standard Server-Side Encryption protects active plaintext data inside VM RAM (that requires Confidential Computing TEEs).',
        ],
        misconception:
          'Candidates often confuse BYOK with HYOK: BYOK imports customer-generated key bytes into Cloud KMS, whereas HYOK keeps master keys strictly outside the cloud provider in an external customer HSM.',
        dataRows: [
          ['Envelope Crypto', 'DEK encrypts bulk data locally · KMS KEK wraps tiny DEK', 'Sending multi-GB payloads directly through asymmetric KMS APIs'],
          ['Key Custody', 'BYOK (import to Cloud KMS) · HYOK (external customer HSM only)', 'Confusing imported BYOK with external-only HYOK sovereignty'],
          ['Transport & Use', 'TLS 1.3 (PFS) · mTLS (2-way certs) · TEE Enclaves (data-in-use)', 'Assuming disk encryption protects active plaintext RAM memory'],
        ],
        retrieval: [
          'Explain how Envelope Encryption combines a DEK and a KEK, and what happens to legacy snapshots after annual KMS key rotation.',
          'Why does Perfect Forward Secrecy (ECDHE) protect recorded HTTPS traffic even if a server private key leaks next year?',
        ],
        transfer:
          'Map encryption across all three states (At-Rest=Envelope/KMS/BYOK/HYOK, In-Transit=TLS 1.3/mTLS/HSTS, In-Use=Confidential TEE) and automate ACME renewals.',
        check: {
          prompt: 'Which key custody model keeps master encryption keys strictly inside a customer-owned external HSM so the cloud provider never caches key bytes?',
          choices: [
            'Hold Your Own Key (HYOK)',
            'Provider-managed default encryption',
            'Imported Cloud KMS BYOK tier',
            'Plaintext environment key storage',
          ],
          answerIndex: 0,
          rationale: 'HYOK (External Key Management) keeps master keys strictly outside the cloud provider in customer-controlled HSM hardware, requiring live external authorization for cryptographic calls.',
        },
      },
      {
        heading: 'Cloud Network Security (Security Groups, NACLs, WAF, DDoS, Private Endpoints & Microsegmentation)',
        keyTerms: ['stateful SG vs stateless NACL', 'WAF OWASP Layer 7', 'anycast DDoS scrubbing', 'private service endpoint', 'Kubernetes NetworkPolicy'],
        content:
          'Defense-in-depth cloud networking layers perimeter, subnet, instance, and workload controls. Security Groups attach to virtual NICs, evaluate allow rules statefully (auto-permitting return flows), and should reference upstream tier SG IDs (e.g., Database SG allows TCP 5432 strictly from App SG ID). Subnet NACLs evaluate numbered Allow/Deny rules statelessly in ascending order—ideal for explicit IP CIDR blocks, yet requiring outbound ephemeral ports (1024–65535) so return packets are not dropped! At Layer 7, attach a Cloud WAF to load balancers/CDNs to block SQLi, XSS, and bot floods, restrict origin SGs strictly to CDN edge IPs plus a shared secret header to stop direct-to-origin WAF bypass, and rely on Anycast edge DDoS scrubbing for volumetric UDP/SYN floods. Keep cloud API traffic off the public internet via VPC Private Endpoints, centralize deep-packet IDS/IPS egress inspection inside a hub Inspection VPC, capture 5-tuple metadata passively via VPC Flow Logs and DNS Firewall filtering, enforce Zero Trust ("never trust internal IPs"), eliminate public SSH 22 via session brokers, and apply Kubernetes NetworkPolicies for east-west microsegmentation.',
        examples: [
          'Stateless NACL trap: Allowing inbound TCP 443 and outbound TCP 443 alone drops HTTPS responses because client browsers expect replies on ephemeral ports 1024–65535.',
          'Private fiber caveat: Dedicated Direct Connect / ExpressRoute circuits bypass the public internet but are NOT encrypted by default—add MACsec, IPsec overlay, or end-to-end TLS.',
          'Explicit block: Dropping hostile scanner `198.51.100.0/24` requires a low-numbered explicit Deny rule in a subnet NACL because Security Groups support allow rules only.',
        ],
        nonExamples: [
          'Opening TCP port 22 SSH to `0.0.0.0/0` instead of using a session-broker agent or VPN-protected bastion.',
          'Assuming a Layer 4 firewall inspecting port 443 can detect SQL injection inside encrypted HTTPS requests.',
        ],
        misconception:
          'Many examinees try to put an explicit IP block rule inside a Security Group or forget ephemeral outbound ports in a stateless NACL—remember SG = stateful allow-only, NACL = stateless allow/deny + ephemeral ports!',
        dataRows: [
          ['SG vs. NACL', 'SG: Stateful, allow-only, ENI/VM · NACL: Stateless, allow/deny, subnet', 'Forgetting outbound 1024–65535 ephemeral ports in stateless NACLs'],
          ['L7 & Volumetric', 'WAF (SQLi/XSS/bots) · Anycast Shield (UDP/SYN DDoS) · Origin lock', 'Leaving origin public IP open to bypass CDN/WAF inspection'],
          ['Zero Trust East-West', 'Private Endpoints · K8s NetworkPolicy · Flow Logs · DNS Firewall', 'Trusting corporate VPN subnets automatically without IAM/mTLS'],
        ],
        retrieval: [
          'Why do HTTPS browsers time out when a subnet NACL allows inbound and outbound TCP 443 without ephemeral ports?',
          'How do you prevent attackers from bypassing a CDN + WAF by hitting an origin load balancer’s public IP directly?',
        ],
        transfer:
          'Layer WAF/DDoS at edge, NACL for explicit IP denies, SG-to-SG chaining between tiers, Private Endpoints for cloud APIs, and NetworkPolicy + mTLS inside clusters.',
        check: {
          prompt: 'Which native VPC firewall layer supports explicit numbered IP Deny statements to drop packets from a hostile scanner CIDR at the subnet edge?',
          choices: [
            'Stateless Network ACL',
            'Stateful instance Security Group',
            'Internal CoreDNS zone record',
            'Cloud auto-scaling target rule',
          ],
          answerIndex: 0,
          rationale: 'Subnet Network ACLs support explicit numbered Deny rules evaluated in ascending order, whereas standard cloud Security Groups evaluate allow-only rules.',
        },
      },
      {
        heading: 'CSPM, CWPP, Container Image Scanning & Vulnerability Remediation',
        keyTerms: ['CSPM control-plane drift', 'CWPP runtime eBPF', 'SBOM image signing', 'shift-left IaC scanning', 'Pod Security Admission'],
        content:
          'Modern Cloud-Native Application Protection Platforms (CNAPP) unify Cloud Security Posture Management (CSPM) and Cloud Workload Protection Platforms (CWPP). CSPM continuously audits cloud control-plane configurations across accounts against CIS/NIST benchmarks—flagging public buckets, unencrypted disks, and overly permissive IAM—and pairs with event-driven serverless auto-remediation to fix drift in seconds. CWPP secures inside VMs, containers, and serverless functions via agentless disk snapshot scans (zero CPU overhead, 100% shadow-VM reach) plus lightweight eBPF runtime sensors that catch unexpected shell spawns or cryptomining sockets. Enforce "shift-left" security by running Policy-as-Code scanners on Terraform/IaC pull requests and scanning container images in CI AND at Kubernetes admission controllers! Generate Software Bills of Materials (SBOMs), sign images cryptographically, pin immutable SHA-256 digests in private registries (never `:latest`), apply Kubernetes Pod Security Admission `restricted` namespace labels (blocking `privileged: true` and root), revoke leaked Git secrets immediately, and prioritize CVEs by internet exposure + CISA KEV active exploitation.',
        examples: [
          'Two-gate container defense: CI scanning catches vulnerable packages before registry push; Kubernetes admission control blocks already-pushed images if a new zero-day CVE drops tomorrow.',
          'Leaked secret triage: When secret scanning flags a pushed API key in a public Git repo, revoke and rotate the credential FIRST—history cleanup alone cannot erase bot scrapes.',
          'Risk prioritization: Patch internet-facing production servers with actively exploited CISA KEV CVEs ahead of isolated low-severity dev findings.',
        ],
        nonExamples: [
          'Deploying containers with `:latest` tags from public registries and `privileged: true` flags in production.',
          'Simply editing a leaked key out in a second Git commit while leaving the original credential active.',
        ],
        misconception:
          'Teams often confuse CSPM with CWPP: CSPM audits cloud APIs and account misconfigurations (buckets, IAM, SGs), whereas CWPP inspects inside OS packages, container layers, and live runtime syscalls.',
        dataRows: [
          ['CSPM vs. CWPP', 'CSPM: Cloud APIs/configs/drift · CWPP: Inside VMs/containers/eBPF', 'Treating bucket-config CSPM as a substitute for runtime CWPP'],
          ['Container Supply Chain', 'Multi-stage slim image · SBOM · Cosign digest · CI + Admission scan', 'Pulling mutable :latest tags or enabling privileged root Pods'],
          ['Patch & Remediation', 'Immutable golden images · Event auto-remediation · KEV priority', 'Ignoring leaked public Git keys after making the repo private'],
        ],
        retrieval: [
          'Why must container image CVE scanning run at BOTH CI build time and Kubernetes admission time?',
          'What is the first mandatory remediation step when an automated scanner detects a cloud API key committed to a public repo?',
        ],
        transfer:
          'Combine CSPM (control plane) + CWPP (workload runtime) + shift-left IaC/CI scanning + immutable signed SHA-256 artifacts + KEV risk prioritization.',
        check: {
          prompt: 'Which machine-readable artifact inventories every OS package and open-source library embedded inside a signed container image?',
          choices: [
            'Software Bill of Materials',
            'BGP autonomous prefix route table',
            'Stateless subnet firewall ruleset',
            'DNS reverse lookup zone file',
          ],
          answerIndex: 0,
          rationale: 'A Software Bill of Materials (SBOM in SPDX or CycloneDX format) catalogs every package and transitive dependency inside an artifact so teams locate zero-day exposure within minutes.',
        },
      },
      {
        heading: 'Compliance, Data Residency/Sovereignty, Audit Logging & Ephemeral Incident Response',
        keyTerms: ['data residency vs sovereignty', 'control-plane audit trail WORM', 'SOC 2 Type II vs Type I', 'HIPAA BAA and PCI CDE', 'quarantine SG memory snapshot'],
        content:
          'Cloud compliance demands distinguishing Data Residency (physical geography of storage) from Data Sovereignty (governing national privacy and legal jurisdiction laws). Match regulatory assurance artifacts precisely: HIPAA requires a signed Business Associate Agreement (BAA) before processing PHI; PCI-DSS scope shrinks dramatically via network segmentation plus hosted payment tokenization; GDPR Right to Erasure requires complete data lineage across primary stores, lakes, and backups; and SOC 2 Type II independently attests to continuous operational effectiveness across 6–12 months (versus Type I point-in-time design). Anchor forensic visibility in multi-region Control-Plane API Audit Trails streamed into an isolated Security Log Archive account protected by immutable WORM Object Lock and SIEM/SOAR automation, plus cloud DLP scanning for unclassified PII. Because ephemeral containers and FaaS sandboxes vanish quickly, never immediately terminate a compromised VM! Instead, detach it from autoscaling, apply a deny-all quarantine Security Group, capture volatile RAM and read-only SHA-256-hashed disk snapshots to preserve chain of custody, revoke compromised IAM sessions/keys, follow provider pen-test policies, and feed post-incident lessons back into Policy-as-Code.',
        examples: [
          'Ephemeral IR sequence: Isolate compromised VM via quarantine SG -> detach from ASG -> snapshot RAM + disk -> hash copy (SHA-256) -> analyze read-only clone -> revoke leaked keys.',
          'Immutable logs: Streaming API audit trails to a separate Security Archive account with Compliance Object Lock stops even a compromised production admin from erasing tracks.',
          'SOC 2 audit distinction: Enterprise customers ask for SOC 2 Type II to verify controls worked continuously all year, not just on a single Type I design date.',
        ],
        nonExamples: [
          'Terminating a cryptomining cloud VM immediately before capturing volatile memory or disk snapshots (destroys forensic evidence!).',
          'Running unannounced DDoS load tests or probing neighboring tenants in violation of provider penetration-testing Rules of Engagement.',
        ],
        misconception:
          'Operators accustomed to auto-healing often kill compromised cloud instances right away; terminating an ephemeral VM erases volatile memory, active network sockets, and root cause evidence—quarantine and snapshot FIRST!',
        dataRows: [
          ['Compliance Frameworks', 'HIPAA (BAA) · PCI (Tokenize/Segment) · GDPR (Erasure) · SOC 2 Type II', 'Confusing SOC 2 Type I (1 day) with Type II (6–12 mo tested)'],
          ['Forensic Audit Trail', 'Separate Security Account + WORM Object Lock + SIEM/SOAR + DLP', 'Storing audit logs writable inside the same workload account'],
          ['Ephemeral IR Flow', 'Quarantine SG -> Detach ASG -> Snapshot RAM/Disk -> Revoke Keys', 'Terminating or rebooting a compromised VM before snapshotting'],
        ],
        retrieval: [
          'Why must responders apply a quarantine Security Group and snapshot RAM/disk BEFORE terminating a compromised cloud VM?',
          'How does a SOC 2 Type II report differ from a SOC 2 Type I report?',
        ],
        transfer:
          'Separate residency from legal sovereignty, lock audit trails in a separate WORM account, quarantine+snapshot before terminating compromised ephemeral compute, and verify provider pen-test rules.',
        check: {
          prompt: 'Which independent compliance report verifies that a SaaS vendor’s cloud security controls operated effectively over a 12-month period?',
          choices: [
            'SOC 2 Type II audit',
            'SOC 2 Type I point-in-time check',
            'Self-authored vendor marketing sheet',
            'Single-day external port scan summary',
          ],
          answerIndex: 0,
          rationale: 'SOC 2 Type II tests and attests to continuous operational effectiveness across an observation window (typically 6–12 months), whereas Type I checks design on a single date.',
        },
      },
    ],
  },
  {
    unit: 3,
    title: 'Chapter 3: DevOps, Infrastructure as Code, CI/CD Pipelines, Deployment & Auto-Scaling',
    summary:
      'Engineer idempotent Terraform/Ansible IaC workflows, secure CI/CD and pull-based GitOps pipelines, orchestrate Blue-Green/Canary/Rolling/Immutable releases, automate Packer golden images and auto-scaling math, and integrate API gateways and event buses.',
    sections: [
      {
        heading: 'Infrastructure as Code (Terraform State/Drift, CloudFormation, Ansible & Idempotency)',
        keyTerms: ['declarative IaC DAG', 'idempotency convergence', 'encrypted remote state lock', 'configuration drift', 'Ansible agentless SSH handlers'],
        content:
          'Declarative Infrastructure as Code (Terraform/OpenTofu, CloudFormation) specifies target cloud state so the engine builds a Directed Acyclic Graph (DAG) resolving dependencies automatically, whereas imperative scripts spell out brittle manual command sequences. Idempotency ensures applying the same template or Ansible playbook repeatedly yields the identical state with zero duplicate resources. Protect collaborative Terraform teams by storing state inside an encrypted, versioned remote backend with atomic state locking—NEVER commit `.tfstate` or plaintext passwords into Git—and isolate state files per environment (Dev, Staging, Prod) to limit blast radius. Always run `terraform plan` in CI before `apply`, protect stateful databases with `prevent_destroy` / `DeletionPolicy: Retain`, adopt manually created legacy resources cleanly via `import`, encapsulate compliance baselines inside versioned reusable modules, and detect manual console edits (configuration drift) automatically. For OS/host automation, Ansible executes agentless YAML playbooks over SSH/WinRM using `handlers` (`notify`) to coalesce service restarts cleanly at play end.',
        examples: [
          'DAG ordering: Referencing `vpc_id = cloud_vpc.main.id` forces the engine to finish VPC creation before launching subnets while creating parallel independent subnets concurrently.',
          'Legacy adoption: Running `terraform import` brings a console-built production VPC under IaC management with zero downtime.',
          'Multi-cloud IaC: Terraform/OpenTofu unifies AWS, Azure, GCP, and Kubernetes workflows under one HCL syntax and state model.',
        ],
        nonExamples: [
          'Storing `terraform.tfstate` in a shared Git repository or keeping Dev, Staging, and Prod inside one monolithic state file.',
          'Running `terraform destroy` on a live production VPC just to move it under IaC management.',
        ],
        misconception:
          'New IaC users often commit `terraform.tfstate` to Git alongside `.tf` source files; state files contain sensitive resource attributes in plaintext and lack atomic write locks—always use an encrypted remote backend with locking.',
        dataRows: [
          ['Declarative IaC', 'Target state + DAG + Idempotency + Remote Encrypted Locked State', 'Committing terraform.tfstate or plaintext DB passwords to Git'],
          ['Drift & Safety', 'Plan before Apply · Separate Env States · prevent_destroy · Import', 'Sharing one monolithic state file across Dev, Staging, and Prod'],
          ['Ansible Automation', 'Agentless SSH/WinRM push · Idempotent YAML · Coalesced handlers', 'Assuming Ansible requires installing heavy polling agents on VMs'],
        ],
        retrieval: [
          'Why must collaborative Terraform teams store state in an encrypted remote backend with locking instead of Git?',
          'How do Ansible `handlers` prevent unnecessary repeated NGINX restarts during a single playbook run?',
        ],
        transfer:
          'Keep IaC declarative, idempotent, modular, state-isolated per environment, locked remotely, plan-reviewed in CI, and protected by `prevent_destroy` on stateful data tiers.',
        check: {
          prompt: 'Which automation property ensures applying the same IaC template or Ansible playbook repeatedly produces identical state without creating duplicate resources?',
          choices: [
            'Idempotency',
            'Polymorphic runtime mutation',
            'Non-deterministic random drift',
            'Manual click-driven provisioning',
          ],
          answerIndex: 0,
          rationale: 'Idempotency guarantees that executing an IaC template or configuration playbook multiple times converges cleanly to the exact desired end state without unintended side effects or duplicates.',
        },
      },
      {
        heading: 'CI/CD Pipelines, Artifact Signing, GitOps & Version Control Branching',
        keyTerms: ['Continuous Delivery vs Deployment', 'GitOps pull reconciliation', 'build once deploy many', 'trunk-based development', 'SAST SCA DAST Cosign'],
        content:
          'Modern cloud software delivery relies on Pipeline-as-Code stored alongside application source in Git, guarded by branch protection rules (peer reviews, signed commits, passing CI gates) and ephemeral single-use build runners that eliminate cross-job credential leakage. Run fast fail-fast linters and unit tests first, followed by SAST (static source analysis), SCA (third-party dependency CVEs), immutable artifact compilation ("build once, deploy many" promoting one exact SHA-256 digest through Dev->Staging->Prod with externalized per-env config), cryptographic Cosign/SLSA signing into a private caching Artifact Registry, and DAST against live staging endpoints. Distinguish Continuous Delivery (automated up to a human production release approval) from Continuous Deployment (fully automated push to production on passing tests). Adopt Trunk-Based Development (small daily commits behind feature flags) to eliminate merge hell, track DORA metrics (Lead Time, Deployment Frequency, CFR, MTTR), enforce TTL cleanup on ephemeral PR preview environments, and embrace pull-based GitOps (Argo CD/Flux) where an in-cluster controller continuously reconciles Git state—rolling back cleanly via `git revert`.',
        examples: [
          'Pull-based GitOps security: Because Argo CD pulls manifests from inside Kubernetes, external CI runners never need stored `cluster-admin` kubeconfig secrets.',
          'GitOps rollback: Reverting a bad production rollout via `git revert` preserves complete audit history and prevents the reconciliation loop from fighting manual `kubectl` edits.',
          'Supply-chain resilience: Pinning dependency lockfiles against a private mirroring Artifact Registry keeps emergency hotfix builds running even if public npm/PyPI goes down.',
        ],
        nonExamples: [
          'Rebuilding fresh container images from source separately for Staging and Production (introduces unverified dependency drift).',
          'Running manual `kubectl edit` on a GitOps-managed production cluster (immediately reverted as drift!).',
        ],
        misconception:
          'Many engineers confuse Continuous Delivery with Continuous Deployment; Continuous Delivery keeps an explicit human approval gate before production, whereas Continuous Deployment releases every passing build automatically.',
        dataRows: [
          ['Delivery vs. Deploy', 'Delivery: Manual prod approval · Deployment: Auto-release to prod', 'Treating Continuous Delivery and Continuous Deployment as identical'],
          ['Pipeline Security', 'Ephemeral runners · SAST/SCA/DAST · Cosign SHA-256 · Private Mirror', 'Storing cluster-admin keys in CI or rebuilding artifacts per stage'],
          ['GitOps & DORA', 'Pull reconciliation · `git revert` rollback · Trunk-Based · 4 DORA KPIs', 'Applying ad-hoc manual `kubectl` fixes inside a GitOps cluster'],
        ],
        retrieval: [
          'Why is "build once, deploy many" using immutable SHA-256 digests superior to rebuilding images per environment?',
          'How does pull-based GitOps improve both Kubernetes security and rollback auditing?',
        ],
        transfer:
          'Keep pipelines in Git, runners ephemeral, artifacts signed and promoted byte-identical across environments, dependencies mirrored, and Kubernetes state reconciled via pull-based GitOps.',
        check: {
          prompt: 'Inside a pure pull-based GitOps Kubernetes workflow, what is the audit-compliant way to roll back a degraded production deployment?',
          choices: [
            'Git revert commit',
            'Manual kubectl edit on live pods',
            'Disabling the cluster sync agent',
            'Deleting the production namespace',
          ],
          answerIndex: 0,
          rationale: 'Executing `git revert` creates a new audited commit restoring the prior known-good manifests, which the in-cluster GitOps controller reconciles deterministically without drift.',
        },
      },
      {
        heading: 'Deployment Strategies (Blue-Green, Canary, Rolling, Recreate, Immutable & Feature Flags)',
        keyTerms: ['Blue-Green instant cutover', 'Canary progressive metrics', 'Rolling maxUnavailable maxSurge', 'Immutable Infrastructure', 'Feature Flags and Expand-Contract'],
        content:
          'Selecting the right cloud deployment strategy balances risk, cost, and backward compatibility. Blue-Green runs a full duplicate Green stack (2× peak compute cost) alongside Blue, enabling instant switchover and instant rollback via load balancer flip. Canary routes a small progressive slice (e.g., 5%->25%->100%) to the candidate build, auto-aborting back to stable if p99 latency or 5xx error rates spike (distinct from A/B testing, which evaluates business conversion KPIs, and Traffic Shadowing, which mirrors live requests silently with zero user visibility). Rolling Updates swap incremental batches constrained by `maxUnavailable` and `maxSurge` (for 8 replicas at 25%/25%: minimum 6 healthy, maximum 10 total)—requiring backward-compatible APIs and Expand-and-Contract database schema migrations so vN and vN+1 coexist cleanly. Use Recreate (stop all, start new) strictly when exclusive locks forbid dual versions. Pair Immutable Infrastructure (replacing hosts instead of SSH-patching), Connection Draining (finishing in-flight requests cleanly), Kubernetes `readinessProbe` (gates traffic) + `livenessProbe` (restarts deadlocks), and Runtime Feature Flags to decouple deployment from marketing release.',
        examples: [
          'Rolling math: 8 Pods with `maxUnavailable: 25%` and `maxSurge: 25%` guarantee >= 6 healthy Pods and <= 10 concurrent Pods throughout the upgrade.',
          'Canary volume: A 10% Canary on a 5,000 req/s API routes exactly 500 req/s to the candidate fleet while shielding 4,500 req/s on stable.',
          'Database safety: Rename a live column via Expand-and-Contract (add new -> dual-write -> switch reads -> drop old later) so Blue-Green rollback never breaks queries.',
        ],
        nonExamples: [
          'Dropping an old database column before Green takes 100% traffic (instantly crashes live Blue v1 queries!).',
          'Using a Canary rollout on a legacy daemon holding an exclusive single-process filesystem lock.',
        ],
        misconception:
          'Candidates often mix up `readinessProbe` and `livenessProbe`: failing readiness merely pulls the Pod from Service load balancing without killing it, whereas failing liveness restarts a genuinely hung container.',
        dataRows: [
          ['Release Patterns', 'Blue-Green (2× cost, instant back) · Canary (% + SLO) · Rolling · Recreate', 'Dropping DB columns before Blue-Green cutover finishes'],
          ['Decoupling Tools', 'Feature Flags (toggle) · Shadowing (zero user impact) · A/B (KPIs)', 'Confusing technical Canary validation with business A/B tests'],
          ['Zero-Drop Guards', 'Immutable images · Connection Draining · Readiness + Liveness probes', 'Killing active TCP checkouts without LB deregistration delay'],
        ],
        retrieval: [
          'How do Blue-Green, Canary, Rolling, and Recreate differ in compute cost, blast radius, and rollback speed?',
          'Explain why Expand-and-Contract schema steps are necessary for zero-downtime database deployments.',
        ],
        transfer:
          'Match fast rollback -> Blue-Green, tiny blast radius -> Canary, exclusive lock -> Recreate, zero-impact live test -> Shadowing, and decoupled launch -> Feature Flags.',
        check: {
          prompt: 'Which release technique mirrors a live copy of production HTTP requests to a candidate cluster while discarding its outputs so zero customers see candidate errors?',
          choices: [
            'Traffic shadowing',
            'Full 100% Recreate replacement',
            'Visible 50/50 user A/B UI split',
            'Manual production SSH file copy',
          ],
          answerIndex: 0,
          rationale: 'Traffic shadowing (dark mirroring) forks real production requests asynchronously to the new build to test real latency and bugs while shielding 100% of users from candidate responses.',
        },
      },
      {
        heading: 'Configuration Management, Cloud-Init, Golden Images (Packer) & Auto-Scaling Policies',
        keyTerms: ['Packer golden images', 'cloud-init user-data', 'Target Tracking scaling math', 'Scheduled vs Step scaling', 'HPA plus Cluster Autoscaler'],
        content:
          'Fast, predictable cloud scaling combines pre-baked golden images with lightweight boot hooks and calibrated scaling policies. HashiCorp Packer automates building hardened, multi-cloud golden VM images (AMI/VHD/GCP Image) offline so autoscaled nodes skip slow 6-minute package compiles and boot in under 45 seconds. On first boot, `cloud-init` executes lightweight metadata/user-data YAML for host registration, keys, and secrets binding, referenced via versioned Launch Templates. Size reactive fleets cleanly using Target Tracking math: `desired = ceil(current × (actual / target))`, strictly clamped between `[min, max]`—for example, 4 instances at 80% CPU targeting 50% scale to `ceil(4 × 1.6) = 7` instances! Always configure a Cooldown/Stabilization window to stop rapid scaling oscillation ("flapping"), use Scheduled/Predictive scaling ahead of known flash-sale spikes (e.g., 10:00 AM ticket drops), use Step scaling for tiered emergency ramps, scale async workers on queue depth instead of CPU, rebalance AZs during scale-in, pair Kubernetes HPA (Pending Pods) with Cluster Autoscaler/Karpenter (VM nodes), and never point both VPA and HPA at CPU on the same Deployment.',
        examples: [
          'Scale-out clamp: 8 instances at 95% CPU targeting 50% compute ceil(8 × 1.9) = 16, clamped strictly at `maxSize = 10` to protect FinOps budgets.',
          'Scale-in savings: 10 instances dropping to 35% CPU targeting 70% scale smoothly down to ceil(10 × 0.5) = 5 instances.',
          'Queue worker scaling: Scaling order workers on queue backlog per instance outperforms CPU scaling when workers spend 85% of time waiting on downstream HTTP APIs.',
        ],
        nonExamples: [
          'Running 1.2 GB of source compilation inside `cloud-init` during every auto-scale boot instead of baking a Packer golden image.',
          'Pointing both Kubernetes Vertical Pod Autoscaler and Horizontal Pod Autoscaler at CPU utilization on the exact same Deployment.',
        ],
        misconception:
          'Engineers often forget to clamp Target Tracking math against configured `[min, max]` limits or omit cooldown windows—leading either to budget-busting assumptions or continuous scale-out/scale-in thrashing.',
        dataRows: [
          ['Image & Boot', 'Packer (pre-baked golden image) + Launch Template + slim cloud-init', 'Compiling heavy packages inside boot user-data during traffic spikes'],
          ['Scaling Policies', 'Target Tracking (ratio) · Step (tiered) · Scheduled (known peaks)', 'Relying solely on slow reactive CPU alarms for 10:00 AM flash sales'],
          ['K8s Scaling Pair', 'HPA (adds Pods) + Cluster Autoscaler (adds Nodes) · Avoid VPA+HPA CPU', 'Allowing scale-in to empty one AZ instead of rebalancing evenly'],
        ],
        retrieval: [
          'An auto-scaling fleet of 4 VMs hits 80% CPU under a 50% Target Tracking policy (min 2, max 10). How many VMs will run?',
          'How do Packer golden images and `cloud-init` divide responsibilities during rapid auto-scaling?',
        ],
        transfer:
          'Bake heavy layers offline in Packer, keep `cloud-init` tiny, apply `ceil(cur × actual / target)` clamped to `[min, max]`, pre-warm known peaks via Scheduled scaling, and scale workers on queue depth.',
        check: {
          prompt: 'Which vendor-neutral tool automates baking pre-hardened golden VM images identically across AWS, Azure, and GCP from one template?',
          choices: [
            'HashiCorp Packer',
            'Prometheus metric time-series DB',
            'CoreDNS cluster name resolver',
            'WireGuard Layer 3 VPN tunnel',
          ],
          answerIndex: 0,
          rationale: 'HashiCorp Packer builds reproducible, pre-patched golden machine images across multiple cloud platforms simultaneously from a single declarative HCL template.',
        },
      },
      {
        heading: 'API Gateways, Webhooks, Event Buses & Integration Testing in Multi-Cloud Workflows',
        keyTerms: ['API Gateway JWT rate-limit', 'HMAC webhook verification', 'Dead-Letter Queue DLQ', 'Idempotency-Key and Saga', 'Consumer-Driven Contract Testing'],
        content:
          'Connecting distributed multi-cloud services cleanly requires standardized edge proxies, event contracts, and fault-tolerant integration patterns. A Cloud API Gateway centralizes OAuth2/JWT validation, Token Bucket throttling (returning HTTP `429 Too Many Requests` + `Retry-After`), OpenAPI schema enforcement, and versioned routing (`/v1/`, `/v2/` with Sunset headers). Replace wasteful 5-second REST polling with event-driven Webhooks validated via HMAC-SHA256 signatures and timestamp windows against forgery/replay. Scale cross-cloud fan-out with a centralized Event Bus (schema registry, routing rules, durable retries) routing poison-pill messages to a Dead-Letter Queue (DLQ) so healthy traffic never stalls. Protect financial APIs against mobile retries using client `Idempotency-Key` deduplication, tame transient 503 blips via Exponential Backoff with Jitter, orchestrate multi-hour or multi-service flows via durable Serverless State Machines and Saga compensating transactions (instead of brittle cross-cloud 2PC locks), use compact binary gRPC over HTTP/2 for high-throughput internal RPCs, and catch cross-cloud schema breaks fast in CI using Consumer-Driven Contract Testing and wire-compatible stubs.',
        examples: [
          'Retry hygiene: Exponential backoff + randomized jitter prevents 5,000 mobile clients from synchronizing into a thundering-herd wave after a 1-second outage.',
          'Multi-hour workflow: A serverless durable state machine pauses 24 hours waiting for human compliance sign-off with zero idle compute charges (unlike a 15-min FaaS timeout).',
          'Poison message isolation: Moving malformed JSON to a DLQ after 5 failed retries keeps the checkout queue draining while alerting engineers.',
        ],
        nonExamples: [
          'Trusting incoming payment webhooks solely because the JSON contains `"status": "paid"` without verifying HMAC signatures.',
          'Running 500 live rate-limited external payment sandbox API calls on every CI pull request.',
        ],
        misconception:
          'Developers often implement fixed 1-second retries without jitter or omit Idempotency-Keys on POST endpoints—causing both synchronized thundering-herd outages and accidental duplicate customer charges.',
        dataRows: [
          ['API Edge & Safety', 'API Gateway (JWT/429/OpenAPI/v1-v2) · Idempotency-Key · HMAC Webhook', 'Returning HTTP 200 or 500 instead of 429 when rate-limiting clients'],
          ['Async Integration', 'Event Bus · DLQ (poison msgs) · Backoff+Jitter · Saga · State Machine', 'Sleeping 24 hours inside a single synchronous serverless function'],
          ['Multi-Cloud Testing', 'gRPC/HTTP2 internal · Consumer Contract Tests · Stubs + Nightly Live', 'Skipping schema contract checks between multi-cloud microservices'],
        ],
        retrieval: [
          'Why must cloud webhook receivers validate both an HMAC-SHA256 signature and a timestamp window?',
          'How does the Saga pattern handle distributed rollback across three separate cloud microservice databases?',
        ],
        transfer:
          'Enforce JWT/429/versioning at the API Gateway, sign webhooks with HMAC, protect retries with Idempotency-Key + Backoff/Jitter + DLQ, orchestrate long flows via State Machines/Sagas, and verify APIs via Contract Tests.',
        check: {
          prompt: 'Which HTTP status code should a cloud API Gateway return alongside a `Retry-After` header when a client exceeds its Token Bucket rate limit?',
          choices: [
            'HTTP 429 Too Many Requests',
            'HTTP 200 OK with empty response body',
            'HTTP 404 Not Found masking the endpoint',
            'HTTP 500 Internal Server Error crash',
          ],
          answerIndex: 0,
          rationale: 'HTTP 429 Too Many Requests paired with `Retry-After` tells API callers explicitly that they hit a throttling quota and instructs them when to back off safely.',
        },
      },
    ],
  },
  {
    unit: 4,
    title: 'Chapter 4: Cloud Operations, Observability, Backup/DR & Systematic Troubleshooting',
    summary:
      'Operate vendor-neutral OpenTelemetry observability and SLO error budgets, verify RPO/RTO backup and failover drills, and troubleshoot cloud networking, compute/storage saturation, and IaC/IAM/certificate failures systematically.',
    sections: [
      {
        heading: 'Observability (Metrics, Logs, Traces, OpenTelemetry, SLIs/SLOs & Error Budgets)',
        keyTerms: ['OpenTelemetry three pillars', 'Four Golden Signals', 'SLI SLO SLA error budget', 'burn rate alerting', 'tail-based sampling cardinality'],
        content:
          'Cloud observability rests on three OpenTelemetry-unified pillars: Metrics (time-series numbers tracking the Four Golden Signals—Latency, Traffic, Errors, Saturation), Structured JSON Logs (`INFO` level with `trace_id`, PII scrubbing), and Distributed Traces (propagating W3C `traceparent` spans to pinpoint exact microservice bottlenecks). Adopting vendor-neutral OpenTelemetry SDKs and Collectors avoids proprietary APM lock-in. Align engineering and product priorities through SRE reliability math: SLIs measure live quality, SLOs set internal goals (e.g., 99.95% over 30 days), and SLAs establish binding customer contracts. Calculate error budgets precisely: 99.95% across 10M requests permits 5,000 failed requests; 3,500 failures consume 70% of the budget; a 1.0% error rate against a 0.1% allowance equals a 10× Burn Rate (exhausting a 30-day budget in 3 days!). When error budgets hit zero, freeze risky features and prioritize stability fixes. Eliminate alert fatigue by paging on user-impacting SLO burn and p95/p99 tail latency (never misleading averages alone), run global synthetic canary probes 24/7, use Tail-Based Sampling in the OTel Collector to retain 100% of error/slow traces, and ban unbounded labels (`user_id`, `uuid`) in Prometheus metrics to prevent cardinality OOM crashes.',
        examples: [
          'Burn-rate math: 1.0% live error rate / 0.1% SLO allowance = 10× burn rate -> 30 days / 10 = 3 days until full budget exhaustion.',
          'Monthly log FinOps: 500 GB/day × 30 days = 15,000 GB = 15 TB/month of raw ingestion—why structured INFO filtering matters.',
          'Tail-based tracing: Buffering full traces in the OTel Collector keeps 100% of HTTP 5xx and >1s slow traces while sampling routine fast 200s at 2%.',
        ],
        nonExamples: [
          'Adding `user_id` or `request_uuid` as Prometheus metric labels (triggers instant cardinality OOM explosion!).',
          'Paging on-call engineers at 3:00 AM for harmless 65% CPU blips while p99 latency and error rates stay completely green.',
        ],
        misconception:
          'Teams frequently monitor average (mean) API latency and miss severe tail-latency outages affecting 2–5% of high-value checkouts; always track p95/p99 percentiles alongside HTTP 5xx error rates.',
        dataRows: [
          ['OTel 3 Pillars', 'Metrics (Golden Signals) · Structured JSON Logs · Distributed Traces', 'Putting unbounded UUIDs into Prometheus metric labels'],
          ['SRE Reliability', 'SLI (actual) · SLO (goal) · SLA (contract) · Burn Rate = Err / Allowed', 'Shipping risky features when 30-day error budget is 0%'],
          ['Smart Monitoring', 'p95/p99 tail · Synthetic global probes · Tail-based trace sampling', 'Alerting on raw CPU noise instead of SLO symptom burn'],
        ],
        retrieval: [
          'Calculate the error budget burn rate and days to exhaustion if a 99.9% 30-day SLO suffers a 1.0% error rate.',
          'Why is Tail-Based Sampling in the OpenTelemetry Collector better than random 1% Head-Based Sampling for catching rare errors?',
        ],
        transfer:
          'Instrument once with OpenTelemetry, alert on Golden Signals + p99 + SLO burn rates, freeze features at 0% budget, sample traces at the tail, and keep metric label cardinality bounded.',
        check: {
          prompt: 'Which OpenTelemetry collector strategy buffers finished traces briefly so 100% of HTTP 5xx error traces are retained while routine fast 200s are sampled?',
          choices: [
            'Tail-based sampling',
            'Random 1% head-based dropping',
            'Unbounded metric label indexing',
            'Disabling traceparent propagation',
          ],
          answerIndex: 0,
          rationale: 'Tail-based sampling evaluates complete traces inside the OpenTelemetry Collector after completion, letting rules retain 100% of errors and slow outliers while cutting routine trace storage dramatically.',
        },
      },
      {
        heading: 'Backup/Snapshot Lifecycles, Cross-Region Replication, DR Drills (RPO/RTO) & Patching',
        keyTerms: ['RPO vs RTO verification', 'Incremental vs Differential math', '3-2-1-1-0 WORM vault', 'Pilot Light vs Warm Standby', 'rolling AZ patch waves'],
        content:
          'Disaster recovery planning translates business risk into two hard timelines: RPO (maximum tolerable age of lost data—driving backup/replication cadence) and RTO (maximum tolerable downtime—driving standby architecture and restore speed). Audit both quantitatively: a 1 TB restore at 250 MB/s takes 4,000 seconds (~66.7 min) for raw data copy alone—already breaking a 60-minute RTO! Compare backup chains: a 500 GB Full + six 25 GB daily deltas uses 650 GB Incremental (7 files to restore) vs. 1,025 GB Differential (2 files to restore), while Grandfather-Father-Son (7d + 4w + 12m = 23 points) balances retention. Enforce the 3-2-1-1-0 rule with cross-account immutable Compliance WORM vaults to defeat ransomware admins, quiesce databases for application-consistent snapshots (avoiding torn writes), and choose asynchronous replication across distant oceans to avoid 80 ms write stalls. Rank DR tiers cleanly from cheapest/slowest to fastest/costliest: Backup & Restore -> Pilot Light (replicated DB, compute off) -> Warm Standby (scaled-down live) -> Multi-Site Active-Active. Validate plans via live cross-region failover/failback Game Days and Chaos Engineering (bounded blast radius), and patch stateful VMs in rolling AZ waves after pre-patch snapshots.',
        examples: [
          'RPO/RTO gap audit: 24-hour snapshots + 55-min restore passes a 60-min RTO yet fails a 15-min RPO badly—add continuous WAL/binlog shipping every 5 minutes.',
          'Incremental block snapshots: A 2,000 GB volume with 5% (100 GB) daily churn over 30 days consumes 2,000 + (30 × 100) = 5,000 GB total.',
          'Ransomware defense: Copying backups to an isolated Backup Account with Compliance-mode Object Lock prevents even a compromised production root admin from wiping recovery points.',
        ],
        nonExamples: [
          'Relying solely on paper Tabletop DR checklists without testing real cross-region vCPU quotas, KMS permissions, and failback.',
          'Rebooting all 300 stateful production VMs simultaneously at 2:00 AM during monthly kernel patching.',
        ],
        misconception:
          'Examinees often confuse Incremental and Differential backup size/restore tradeoffs: Incremental is smaller/faster to write (Full + N chains to restore), while Differential grows larger each day yet restores in just 2 steps (Full + latest Differential).',
        dataRows: [
          ['DR Cost/Speed Ladder', 'Backup/Restore -> Pilot Light -> Warm Standby -> Active-Active', 'Keeping Region B compute running full-scale inside Pilot Light'],
          ['Backup & Ransomware', '3-2-1-1-0 · Cross-Account WORM Lock · Quiesced App-Consistent', 'Storing writable backups inside the primary compromised account'],
          ['Math & Validation', 'RPO (loss) vs. RTO (time) · GFS 7+4+12=23 · Live Game Days', 'Assuming crash-consistent DB snapshots never contain torn buffers'],
        ],
        retrieval: [
          'Compare total weekly storage and restore file count for Incremental vs. Differential backups on a 500 GB Full + 25 GB/day (6 days) schedule.',
          'Why do live cross-region DR Game Days uncover failures that annual Tabletop reviews miss?',
        ],
        transfer:
          'Verify RPO against backup/replication lag, verify RTO against (provision + data-copy + verification) minutes, lock backups cross-account with WORM, and test failover live.',
        check: {
          prompt: 'Which disaster recovery tier continuously replicates core databases into a secondary region while keeping stateless application servers powered off until failover?',
          choices: [
            'Pilot Light architecture',
            'Multi-Site Active-Active live mesh',
            'Offline cold tape archive storage',
            'Single-zone unbacked ephemeral pool',
          ],
          answerIndex: 0,
          rationale: 'Pilot Light keeps critical core databases synchronized continuously in the standby region while saving compute spend by launching stateless web/app tiers via IaC only during failover.',
        },
      },
      {
        heading: 'Troubleshooting Cloud Connectivity (DNS, BGP/VPN/Direct Connect, MTU, Asymmetric Routing & SG/NACL)',
        keyTerms: ['IGW default route missing', 'MTU PMTUD blackhole', 'asymmetric routing BGP', 'VPC Flow Log NACL reject', 'NAT SNAT port exhaustion'],
        content:
          'Systematically isolate cloud network faults across Layers 3–7 using VPC Flow Logs, route tables, DNS resolvers, and packet captures. If a public-IP VM times out despite open SG/NACL, check for a missing `0.0.0.0/0 -> Internet Gateway` route or a NAT Gateway mistakenly placed inside a private subnet! If Flow Logs show inbound `ACCEPT` followed by outbound `REJECT`, inspect stateless subnet NACLs for blocked ephemeral return ports (1024–65535). When small SSH commands succeed over IPsec VPN or VXLAN overlays (1,500 - 50 = 1,450 byte inner MTU) while large HTTPS transfers hang, diagnose an MTU mismatch + blocked ICMP Path MTU Discovery blackhole. For hybrid WAN links, fix `NO_PROPOSAL_CHOSEN` by matching IKEv2 cipher/DH proposals, fix BGP 100-prefix drops via CIDR route summarization, prevent stateful firewall drops from Asymmetric Routing using aligned BGP Local Preference/AS-Path Prepending, and avoid overlapping CIDR conflicts during peering. Resolve hybrid DNS gaps with outbound forwarding rules, enable Private DNS on Interface Endpoints so traffic stops routing via NAT, lower failover DNS TTLs to 30–60s, add NAT IPs when `ErrorPortAllocation` signals SNAT port exhaustion, verify LB health paths/SGs on HTTP 503s, and inspect Kubernetes NetworkPolicies when healthy Pods fail cross-namespace TCP connects.',
        examples: [
          'Flow-log smoking gun: Inbound `ACCEPT` + outbound `REJECT` immediately fingers a stateless NACL—because stateful Security Groups auto-allow return traffic.',
          'MTU math: VXLAN adds 50 bytes of encapsulation overhead, capping inner container MTU at 1,500 - 50 = 1,450 bytes on standard Ethernet underlays.',
          'Failover lag: A forgotten 14,400-second (4-hour) DNS TTL keeps 30% of clients stuck hitting a dead region hours after failover.',
        ],
        nonExamples: [
          'Blaming a stateful Security Group when VPC Flow Logs show inbound `ACCEPT` and return-packet `REJECT`.',
          'Converting `/24` BGP routes into `/32` host routes when hitting a cloud gateway’s 100-prefix session limit.',
        ],
        misconception:
          'When hybrid ping works by IP yet fails by hostname, engineers often waste hours auditing firewalls; raw IP reachability proves Layer 3/4 works and narrows the fault straight to DNS forwarding or Private DNS settings.',
        dataRows: [
          ['VPC Routing & ACL', 'Public VM needs IGW 0/0 · NAT sits in public · NACL needs ephemeral', 'Placing a NAT Gateway inside a private subnet with no IGW route'],
          ['Hybrid WAN & MTU', 'VPN NO_PROPOSAL (IKEv2) · BGP summarize · Symmetric paths · MTU 1450', 'Dropping ICMP Frag-Needed and causing silent PMTUD blackholes'],
          ['DNS, LB & K8s Net', 'Short 60s failover TTL · Endpoint Private DNS · LB SG/Path · NetPol', 'Forgetting Private DNS on Interface Endpoints (burns NAT fees)'],
        ],
        retrieval: [
          'What single VPC Flow Log pattern distinguishes a stateless NACL block from a stateful Security Group block?',
          'Why do tiny SSH commands pass across an IPsec VPN while large HTTPS downloads hang silently?',
        ],
        transfer:
          'Trace bottom-up: CIDR overlap/Route table -> IGW/NAT placement -> NACL ephemeral/SG -> BGP symmetry/MTU 1450 -> DNS forwarding/TTL -> LB health/K8s NetworkPolicy.',
        check: {
          prompt: 'Small SSH commands work over an IPsec VPN tunnel, yet large HTTPS downloads hang mid-transfer. Which Layer 3 network issue causes this symptom?',
          choices: [
            'MTU PMTUD blackhole',
            'IAM bucket delete policy deny',
            'Short 60-second public DNS TTL',
            'Expired local shell history file',
          ],
          answerIndex: 0,
          rationale: 'VPN encapsulation lowers effective path MTU; when firewalls drop ICMP Fragmentation Needed packets, Path MTU Discovery breaks so small packets pass while full-size HTTPS frames stall silently.',
        },
      },
      {
        heading: 'Troubleshooting Compute, Storage & Performance (CPU Throttling, OOMKill, IOPS, Burst Credits & Quotas)',
        keyTerms: ['OOMKilled Exit Code 137', 'CPU burst credit exhaustion', 'CFS throttling and CPU steal', 'iowait and inode exhaustion', 'serverless connection pooler'],
        content:
          'Diagnose cloud performance degradation by reading exact kernel, hypervisor, and platform error signatures. In Kubernetes, `CrashLoopBackOff` with `OOMKilled (Exit Code 137)` means a container breached its cgroups `limits.memory` (fix leaks, tune JVM heap, raise limit); `Pending` with `Insufficient cpu` means node pools need Cluster Autoscaler capacity or rightsized requests; `ImagePullBackOff` with `unauthorized` signals missing `imagePullSecret` or node registry IAM permissions; and high `cfs_throttled_periods` with low average CPU exposes overly tight 100 ms CFS CPU limits on multi-threaded apps. On cloud VMs, afternoon performance cliffs after 8 hours point to burstable vCPU credit depletion (144 credits / (30 - 12 net drain) = 8h); high `%st` (CPU Steal >18%) signals noisy-neighbor hypervisor contention; high `%wa` (iowait) + deep disk queues signal saturated block IOPS/throughput; `No space left on device` with 45% free GB (`df -h`) points to 100% inode exhaustion (`df -i`); and single-core NIC bottlenecks unlock via SR-IOV + RSS multi-queue. At platform scale, alert on regional vCPU quotas at 80–85% before `VcpuLimitExceeded`, offload hot DB reads to Redis, front serverless SQL storms with managed connection poolers (PgBouncer/RDS Proxy), and boost FaaS RAM for CPU-bound jobs because vCPU scales linearly with RAM.',
        examples: [
          'Burst credit math: Starting with 144 credits, earning 12/hr, burning 30/hr drains 18/hr net -> throttles hard after exactly 144 / 18 = 8 hours.',
          'Linux disk trap: `df -h` shows 45% free space while writes fail -> `df -i` reveals 100% inode exhaustion from millions of tiny temp files.',
          'FaaS CPU boost: Raising a CPU-bound Python PDF parser from 128 MB to 1,024 MB grants 8× vCPU, slashing duration ~8× at near-identical GB-second cost.',
        ],
        nonExamples: [
          'Adding larger block disk capacity without raising IOPS/throughput or checking `df -i` inode exhaustion.',
          'Extending serverless function timeouts to 15 minutes to "fix" PostgreSQL `too many connections` storms.',
        ],
        misconception:
          'Engineers often mistake `%st` (CPU Steal) for `%wa` (iowait): `%wa` means the VM is waiting on saturated storage I/O, whereas `%st` means the underlying multi-tenant hypervisor is starving the VM of physical CPU cycles.',
        dataRows: [
          ['K8s Compute Faults', 'OOMKilled (137) · CFS Throttle · Pending (Insufficient CPU) · ImagePull', 'Treating OOMKilled Exit 137 as a network load-balancer timeout'],
          ['VM & Disk Metrics', '%st (noisy neighbor) · %wa (disk IOPS) · df -i (inodes) · Burst credits', 'Confusing hypervisor CPU steal (%st) with storage iowait (%wa)'],
          ['Scale Ceilings', 'VcpuLimitExceeded (85% quota alert) · DB Proxy · Redis · FaaS RAM->CPU', 'Opening raw SQL sockets from 1,200 concurrent serverless functions'],
        ],
        retrieval: [
          'Distinguish `OOMKilled (Exit 137)`, `container_cpu_cfs_throttled`, `CPU Steal (%st)`, and `iowait (%wa)`.',
          'Why does placing a managed database proxy/pooler between serverless functions and PostgreSQL prevent `too many connections` outages?',
        ],
        transfer:
          'Map symptom directly to root cause: Exit 137->RAM limit, CFS->CPU limit, %st->noisy host, %wa->disk IOPS, df -i->inodes, 0 credits->burstable VM, too many conns->DB pooler.',
        check: {
          prompt: 'A Kubernetes Pod restarts repeatedly with `CrashLoopBackOff` and `Exit Code 137 (OOMKilled)`. What container threshold was breached?',
          choices: [
            'Cgroups memory limit',
            'Subnet CIDR usable IP limit',
            'BGP router prefix table limit',
            'Public DNS record TTL ceiling',
          ],
          answerIndex: 0,
          rationale: 'Exit Code 137 (SIGKILL) with `OOMKilled` indicates the Linux kernel terminated the container process because resident memory exceeded its Kubernetes cgroups `limits.memory` specification.',
        },
      },
      {
        heading: 'Troubleshooting Automation, CI/CD & Security Failures (IaC Locks, IAM, Certs & Secret Rotation)',
        keyTerms: ['terraform force-unlock lock', 'KMS Decrypt plus GetObject', 'ACME and intermediate CA chain', 'dual-user secret rotation', 'chrony RequestTimeTooSkewed'],
        content:
          'Automation and security failures return explicit error signals that resolve rapidly under CompTIA’s structured troubleshooting methodology (Identify -> Hypothesize -> Test -> Plan/Fix -> Verify -> Document). When a crashed CI runner leaves `Error acquiring the state lock`, confirm zero active applies first, then run `terraform force-unlock <LOCK_ID>` (never delete `.tfstate`!). Prevent surprise provider upgrades by pinning `required_providers` and committing `.terraform.lock.hcl`; clear `DependencyViolation` on VPC destroy by removing out-of-band ENIs/LBs; fix Argo CD `OutOfSync` flapping by removing hardcoded `spec.replicas` when HPA owns scaling; and beat Docker Hub `429` pull limits with an authenticated private pull-through cache. For IAM & identity faults: `403 AccessDenied` on an encrypted object with `GetObject` usually means missing `kms:Decrypt`; `explicit deny in a service control policy` points to an Organization OU guardrail; OIDC `AssumeRoleWithWebIdentity` breaks after renaming `master`->`main` when the `sub` claim filter mismatches; and `RequestTimeTooSkewed` signals stalled `chronyd`/NTP clock sync! Fix TLS `unable to verify the first certificate` by uploading the missing Intermediate CA chain, investigate stalled ACME renewals in WAF/DNS IAM logs, fix `Permission denied (publickey)` in Ansible via user/key/`cloud-init` readiness, and eliminate 3:00 AM secret-rotation outages using alternating dual-user rotation plus dynamic cache refresh.',
        examples: [
          'Dual-permission read: Reading a CMK-encrypted object needs BOTH `storage:GetObject` AND `kms:Decrypt` on the KMS key policy.',
          'Zero-downtime rotation: Alternating User A / User B credentials lets existing Pods keep working smoothly while new Pods pick up the rotated password.',
          'Clock-skew signature failure: If a VM’s `chronyd` stalls past 5–15 minutes, cloud SigV4/OAuth requests reject immediately with `RequestTimeTooSkewed`.',
        ],
        nonExamples: [
          'Deleting remote `terraform.tfstate` to clear a stuck state lock (orphans every live cloud resource!).',
          'Hardcoding `spec.replicas: 4` in GitOps YAML while an active HPA scales the Deployment dynamically.',
        ],
        misconception:
          'When an API client fails TLS validation with `unable to verify the first certificate` while browsers appear fine, engineers often re-buy a new leaf certificate—the real culprit is almost always a missing Intermediate CA chain bundle on the load balancer.',
        dataRows: [
          ['IaC & GitOps Faults', 'State Lock (force-unlock) · Lockfile pin · DepViolation · HPA vs GitOps', 'Deleting terraform.tfstate instead of running force-unlock safely'],
          ['IAM & Auth Errors', '403 Encrypted (kms:Decrypt) · SCP Deny · OIDC sub claim · NTP skew', 'Auditing only bucket policy while forgetting KMS CMK key policy'],
          ['TLS & Secrets Faults', 'Intermediate CA chain · ACME WAF/DNS · Dual-user rotation · Env map', 'Caching static DB passwords forever without dual-user rotation'],
        ],
        retrieval: [
          'Why does a role with `storage:GetObject` still receive `403 AccessDenied` on a CMK-encrypted object?',
          'How do you resolve an Argo CD `OutOfSync` loop caused by a live Kubernetes HorizontalPodAutoscaler?',
        ],
        transfer:
          'Read the exact API error string: Lock->verify+force-unlock, 403 encrypted->kms:Decrypt, SCP->Org OU, Skewed->NTP/chrony, Verify first cert->Intermediate chain, Rotation fail->dual-user refresh.',
        check: {
          prompt: 'A microservice has `storage:GetObject` on a bucket yet gets `403 AccessDenied` reading a CMK-encrypted file. What second permission is missing?',
          choices: [
            'KMS Decrypt grant',
            'Inbound SSH TCP port 22',
            'Public DNS MX mail record',
            'Local root chmod 777 flag',
          ],
          answerIndex: 0,
          rationale: 'Reading objects encrypted with a Customer Managed Key requires BOTH `storage:GetObject` on the bucket and `kms:Decrypt` permission granted in the IAM role and KMS key policy.',
        },
      },
    ],
  },
];

function buildCloudPlusDiagrams() {
  return [
    {
      id: 'cloudp-diag-01-architecture-sla-containers',
      title: 'Cloud Architecture, Shared Responsibility, SLA Nines Math & Kubernetes Control Plane',
      chapterId: 'cloudp-ch-01',
      unitId: 'cloudp-d1-architecture',
      caption: 'Visual reference comparing IaaS/PaaS/SaaS shared responsibility boundaries, SLA downtime and composite serial/parallel math, 6 Rs migration choices, and Kubernetes control plane architecture.',
      altText: 'Diagram displaying cloud service tier boundaries from IaaS to SaaS alongside SLA nines annual and monthly downtime budgets, serial versus parallel availability formulas, cloud /26 CIDR math, and Kubernetes control plane components.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Cloud Architecture, SLA Math and Kubernetes Control Plane"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Cloud Architecture, SLA Math &amp; Kubernetes Control Plane</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">SLA Nines &amp; Composite Availability</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">99.9% = 525.6m/yr (43.2m/mo)</text><text x="187" y="120" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">99.99% = 52.56m/yr (4.32m/mo)</text><text x="187" y="142" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">99.999% = 5.26m/yr (25.9s/mo)</text><text x="187" y="168" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Serial: A1 x A2 (0.999^2 = 99.80%)</text><text x="187" y="190" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Parallel: 1 - (1-A1)(1-A2) (0.99 -&gt; 99.99%)</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">Cloud Subnet Usable = 2^(32-p) - 5 · Throughput = (IOPS x KB)/1024</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">6 Rs Migration &amp; Kubernetes Stack</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Rehost · Replatform · Refactor · Repurchase</text><text x="533" y="120" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Retire (cut waste) · Retain (keep on-prem)</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">Control Plane: apiserver · etcd · scheduler · ctrl-mgr</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Workloads: Deployment · StatefulSet · DaemonSet</text><text x="533" y="196" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Decouple: Queue (level) · Pub/Sub (fan-out)</text><text x="533" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Customer ALWAYS owns IAM, Config &amp; Data across IaaS/PaaS/SaaS</text></svg>',
    },
    {
      id: 'cloudp-diag-02-security-iam-zero-trust',
      title: 'Zero-Trust Cloud Security: IAM Policy Precedence, Envelope Crypto & Defense-in-Depth',
      chapterId: 'cloudp-ch-02',
      unitId: 'cloudp-d2-security',
      caption: 'Visual security reference mapping Explicit Deny precedence, envelope encryption (DEK/KEK, BYOK/HYOK), stateful SGs vs. stateless NACLs, CSPM/CWPP, and ephemeral IR containment.',
      altText: 'Diagram outlining cloud IAM Explicit Deny precedence, OIDC workload identity, envelope encryption wrapping DEK with KMS KEK, stateful Security Group versus stateless NACL rules, CSPM versus CWPP coverage, and ephemeral VM quarantine steps.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Cloud Zero Trust IAM, Encryption and Defense in Depth"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Cloud Security: IAM Precedence, Encryption &amp; Network Defense</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">IAM Identity &amp; Cryptography</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">Implicit Deny -&gt; Allow -&gt; EXPLICIT DENY WINS</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Keyless Auth: SAML/OIDC · Instance Roles · IMDSv2</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Envelope: DEK (bulk AES-256-GCM) + KEK (KMS)</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">BYOK (import KMS) vs. HYOK (external HSM)</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">TLS 1.3 (PFS) · mTLS (2-way) · TEE (in-use)</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">KMS Rotation keeps prior versions for legacy snapshots</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#4c1d95">Network Layers, CNAPP &amp; Ephemeral IR</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">SG: Stateful Allow (VM) · NACL: Stateless Allow/Deny</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Edge: WAF (L7 OWASP) + Anycast DDoS Scrubbing</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">CSPM (cloud APIs/drift) + CWPP (OS/eBPF/images)</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5b21b6">Audit Logs: Separate Security Acct + WORM Lock</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Ephemeral IR: Quarantine SG -&gt; Snapshot RAM/Disk</text><text x="533" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">Never terminate a compromised VM before forensic capture</text></svg>',
    },
    {
      id: 'cloudp-diag-03-iac-cicd-deployments',
      title: 'DevOps Automation: IaC State, GitOps CI/CD, Release Patterns & Auto-Scaling Math',
      chapterId: 'cloudp-ch-03',
      unitId: 'cloudp-d3-devops-automation',
      caption: 'Visual DevOps pipeline illustrating declarative IaC remote state locking, pull-based GitOps CI/CD gates, Blue-Green/Canary/Rolling tradeoffs, and Target Tracking scaling formulas.',
      altText: 'Diagram detailing declarative IaC DAG and encrypted remote state locking, CI/CD security gates with SBOM and Cosign signing, GitOps pull reconciliation, Blue-Green and Canary deployment tradeoffs, and Target Tracking auto-scaling formulas.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="IaC, CI/CD GitOps, Deployments and Auto-Scaling"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">DevOps Pipeline: IaC, GitOps CI/CD, Rollouts &amp; Scaling</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">IaC, CI/CD &amp; Pull-Based GitOps</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">IaC: Declarative DAG · Idempotent · Remote State Lock</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Ansible: Agentless SSH/WinRM · Coalesced Handlers</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#9a3412">CI: Lint -&gt; SAST/SCA -&gt; Build Once -&gt; Cosign -&gt; DAST</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">GitOps: In-Cluster Pull Agent · Rollback via git revert</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">API Edge: Gateway (JWT/429) · HMAC Webhook · DLQ</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">Delivery = Human prod gate · Deployment = Auto-release</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#eef2ff" stroke="#4338ca" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#312e81">Deployment Strategies &amp; Auto-Scaling</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Blue-Green: 2x peak, instant cutover &amp; rollback</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Canary: 5%-&gt;25%-&gt;100% SLO gated · Shadow: 0% impact</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Rolling: maxUnavailable/maxSurge + Expand-Contract</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#4338ca">Target Track: ceil(Current x Actual / Target)</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Packer Golden Image + Slim cloud-init + Cooldown</text><text x="533" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">Feature Flags decouple code deploy from user launch</text></svg>',
    },
    {
      id: 'cloudp-diag-04-observability-dr-triage',
      title: 'Cloud Operations: OpenTelemetry SLOs, DR Ladder (RPO/RTO) & Troubleshooting Matrix',
      chapterId: 'cloudp-ch-04',
      unitId: 'cloudp-d4-operations-troubleshooting',
      caption: 'Visual SRE operations guide integrating OpenTelemetry pillars and burn-rate error budgets with the DR cost/speed ladder and root-cause troubleshooting signatures.',
      altText: 'Diagram pairing OpenTelemetry metrics, logs, traces, Golden Signals, and SLO burn rates with the Backup-to-Active-Active DR ladder, RPO/RTO checks, and network/compute/IAM troubleshooting signatures.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Observability, DR Ladder and Cloud Troubleshooting Matrix"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Operations: OpenTelemetry SLOs, DR Tiers &amp; Triage Matrix</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Observability &amp; Disaster Recovery</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">OTel: Metrics · JSON Logs · Traces (Tail-Sampling)</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Golden Signals: Latency · Traffic · Errors · Saturation</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">Burn Rate = Observed Err / Allowed Err (Freeze @ 0%)</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">DR: Backup -&gt; Pilot Light -&gt; Warm -&gt; Active-Active</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">RPO (data loss) · RTO (downtime) · 3-2-1-1-0 WORM</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Inc (smaller, N+1 restore) vs. Diff (larger, 2-step restore)</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fefce8" stroke="#a16207" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">Rapid Cloud Troubleshooting Signatures</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Flow ACCEPT+REJECT -&gt; Stateless NACL Ephemeral</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">SSH OK / HTTPS Hang -&gt; MTU 1450 / PMTUD Drop</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Exit 137 (OOM) · %st (Noisy Host) · df -i (Inodes)</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#854d0e">403 Encrypted -&gt; kms:Decrypt · Skew -&gt; chrony NTP</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">State Lock -&gt; Verify + force-unlock · Cert -&gt; Chain</text><text x="533" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">Identify -&gt; Hypothesize -&gt; Test -&gt; Plan/Fix -&gt; Verify -&gt; Doc</text></svg>',
    },
  ];
}

module.exports = { CLOUDPLUS_CHAPTER_SPECS, buildCloudPlusDiagrams };
