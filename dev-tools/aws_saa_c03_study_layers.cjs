#!/usr/bin/env node
'use strict';

// AWS SAA-C03 Native Study Layers:
// 20 flashcards (back >= 80c, source-reviewed-editorial-pass), 4 memory aids, 4 quick-reference cards,
// 30 glossary terms, 6 misconception playbooks, 4 unscored AWS SAA-C03 Architecture Workshops,
// 20 topic diagnostic routes, 10 study sessions, 4 spaced review plans, 4 unit review routes,
// 3 review ladders, and 3 timed practice forms.

const { SAA_DOMAINS, chapterReferences } = require('./aws_saa_c03_blueprint.cjs');

function buildQuickReferenceCards() {
  const specs = [
    {
      title: 'Domain 1: Design Secure Architectures — IAM, VPC Controls, KMS & Private S3',
      formulas: [
        'IAM Evaluation: `Explicit Deny > Organizations SCP > Resource/Boundary > Identity Allow > Implicit Deny`.',
        'Effective Member-Account Access = `SCP Allow ∩ Permission Boundary ∩ Identity Policy` (Management Account is exempt from SCPs!).',
        'KMS Direct Encrypt Ceiling = `4 KB` (`> 4 KB` uses `GenerateDataKey` envelope encryption); S3 Bucket Keys cut KMS API calls by `~99%`.',
      ],
      decisionRules: [
        'Never store static IAM access keys on EC2/ECS/Lambda—attach IAM Roles (or IAM Roles Anywhere with X.509 for on-premises servers).',
        'Security Groups = ENI, **Stateful**, Allow rules ONLY; Network ACLs = Subnet, **Stateless** (needs ephemeral return ports), Allow + Deny.',
        'Attach **AWS WAF** to CloudFront, ALB, API Gateway, or AppSync (never directly to NLB); use **Network Firewall** for VPC outbound FQDN filtering.',
        'Use **Customer-Managed KMS Keys** (never default `aws/rds` or `aws/ebs`) whenever sharing encrypted snapshots/AMIs across AWS accounts.',
        'Pair **CloudFront Origin Access Control (OAC)** + S3 Block Public Access ON to serve private SSE-KMS S3 content globally.',
      ],
      cautions: [
        'Public ACM TLS certificates for CloudFront MUST be requested in **`us-east-1`**, and public ACM private keys cannot be exported to EC2.',
        'S3 Object Lock **Compliance Mode** prevents deletion even by the AWS Root user; **Governance Mode** allows `s3:BypassGovernanceRetention`.',
      ],
      checklist: [
        'Map security telemetry cleanly: API audit = `CloudTrail`, config drift = `AWS Config`, S3 PII = `Macie`, threat logs = `GuardDuty`, CVEs = `Inspector`.',
        'Remember Pre-Signed URLs expire early if the signing STS role session expires first!',
      ],
    },
    {
      title: 'Domain 2: Design Resilient Architectures — Networking, Decoupling, HA Databases & DR',
      formulas: [
        'Usable IPv4 Hosts per AWS Subnet = `2^(32 - prefix) - 5` (`.0` net, `.1` router, `.2` DNS, `.3` future, broadcast -> `/24 = 251`, `/26 = 59`, `/28 = 11`).',
        'Serial SLA = `A1 * A2` (`0.999 * 0.999 = 99.80%`); Redundant Parallel Multi-AZ SLA = `1 - (1 - A)^k` (`two 99% AZs = 99.99%`).',
        'SQS Visibility Timeout Rule: set `VisibilityTimeout >= 6 * Lambda Function Timeout` + attach a Dead-Letter Queue (`maxReceiveCount`).',
      ],
      decisionRules: [
        'Replace `N*(N-1)/2` non-transitive VPC Peering meshes with **AWS Transit Gateway**; back up **Direct Connect** with encrypted **Site-to-Site VPN**.',
        'Decouple microservices asynchronously: **SQS** (1-to-1 durable pull queue), **SNS + SQS Fanout** (1-to-many push-to-queues), **Step Functions** (stateful saga).',
        'Enable **ELB Health Checks** on EC2 Auto Scaling Groups and store user sessions in **ElastiCache / DynamoDB** so compute stays stateless.',
        '**RDS Multi-AZ** = synchronous HA failover (`RPO = 0`, standby not queryable); **Read Replicas** = asynchronous `SELECT` read scaling.',
        'DR Tiers: `Backup & Restore` (hrs) -> `Pilot Light` (DB live, compute OFF) -> `Warm Standby` (minimal stack ON 24/7) -> `Active/Active` (~0s).',
      ],
      cautions: [
        'AWS Direct Connect fiber is **not encrypted by default**—layer Site-to-Site VPN over DX (or MACsec) when encryption in transit is required!',
        'Place **Amazon RDS Proxy** between bursty AWS Lambda functions and RDS/Aurora to prevent `Too many connections` exhaustion.',
      ],
      checklist: [
        'Verify static IP needs: ALB has dynamic IPs; use **NLB** (Elastic IP per AZ) or **AWS Global Accelerator** (2 Anycast IPs) when whitelisting.',
        'Match RPO and RTO strictly to the lowest-cost DR tier that satisfies both targets.',
      ],
    },
    {
      title: 'Domain 3: Design High-Performing Architectures — Storage, Compute, Caching & Edge',
      formulas: [
        'S3 Prefix Throughput = `3,500 PUT/s` & `5,500 GET/s` per prefix; Multipart Upload recommended `> 100 MB`, mandatory `> 5 GB` (max object `5 TB`).',
        'DynamoDB Capacity: `1 WCU = 1 KB/s` write; `1 RCU = 4 KB/s` Strong Read (or **two** `4 KB/s` Eventual Reads; Transactional = `2x`). Round KB UP first!',
        'Kinesis Provisioned Shard = `1 MB/s` OR `1,000 records/s` Write (`2 MB/s` Read; Enhanced Fan-Out = dedicated `2 MB/s` per consumer).',
      ],
      decisionRules: [
        'File Storage: **EFS** = Multi-AZ Linux NFS; **FSx Windows** = native SMB + Active Directory; **FSx Lustre** = 100s GB/s HPC/ML synced to S3.',
        'Block Storage: **`gp3`** = independent up to `16k IOPS / 1,000 MiB/s`; **`io2 Block Express`** = up to `256k IOPS` + Multi-Attach; **Instance Store NVMe** = millions ephemeral IOPS.',
        'Placement Groups: **Cluster** = 1 AZ low-latency HPC; **Spread** = max `7` critical instances/AZ; **Partition** = hundreds of rack-aware HDFS/Kafka nodes.',
        'Caching: **DynamoDB DAX** = microsecond DynamoDB `GetItem/Query`; **ElastiCache Redis/Valkey** = RDS cache, Multi-AZ HA, and Sorted-Set leaderboards.',
        'Edge: **CloudFront** caches HTTP/S globally; **Global Accelerator** routes live TCP/UDP over AWS backbone via 2 static Anycast IPs (no caching).',
      ],
      cautions: [
        '`st1` and `sc1` HDD volumes **cannot** be EC2 boot volumes, and **EC2 Instance Store** data is wiped on `Stop/Terminate` (survives `Reboot`).',
        'Avoid **Lambda@Edge** when lightweight **CloudFront Functions** can rewrite URLs/headers in `< 1 ms` at scale.',
      ],
      checklist: [
        'Check **both** `MB/s` and `records/s` ceilings (`max(ceil(MB/1), ceil(rec/1000))`) when sizing Kinesis Data Stream shards.',
        'Convert S3 CSV/JSON to partitioned **Parquet/ORC** to cut Amazon Athena query runtime and TB scanned by `80–90%`.',
      ],
    },
    {
      title: 'Domain 4: Design Cost-Optimized Architectures — Tiering, Commitments & Transfer FinOps',
      formulas: [
        'S3 Minimum Storage Durations: `Standard-IA / One Zone-IA = 30 days`; `Glacier Instant / Flexible = 90 days`; `Glacier Deep Archive = 180 days`.',
        'NAT Gateway Processing = `~$0.045/GB + $0.045/hr` vs **Gateway VPC Endpoint (`S3` & `DynamoDB`) = `$0.00/GB` and `$0.00/hr`**!',
        'Aurora I/O-Optimized Rule: switch from Aurora Standard when **I/O charges exceed ~`25%` of total Aurora database spend**.',
      ],
      decisionRules: [
        'Unknown/shifting S3 access -> **S3 Intelligent-Tiering** (`$0` retrieval fee!); recreatable thumbnails -> **One Zone-IA** (`-20%`); quarterly ms reads -> **Glacier Instant**.',
        '**Compute Savings Plans** (`up to 66% off`) span EC2 (any family/Region/OS), Fargate, and Lambda; **Spot** (`up to 90% off`) fits stateless fault-tolerant batch.',
        'Run **AWS Compute Optimizer** + migrate eligible Linux/managed engines to **AWS Graviton** *before* locking in 1–3 year Savings Plans.',
        'Use **DynamoDB On-Demand** for spiky/idle-heavy tables, **Provisioned + Auto Scaling** for steady high load, and **DynamoDB TTL** (`$0` WCU item expiry).',
        'Enforce proactive spend caps with **AWS Budgets (+ Budgets Actions)** and catch abnormal hourly surges via **AWS Cost Anomaly Detection**.',
      ],
      cautions: [
        'Manually stopped **Amazon RDS** dev instances automatically restart after **`7 days`**—automate weekly stop schedules via EventBridge Scheduler!',
        'Always communicate between same-AZ EC2 instances using **Private IPv4/IPv6** (`$0/GB`), never Public/Elastic IPs (`billed DTO`).',
      ],
      checklist: [
        'Add an S3 Lifecycle rule to **Abort Incomplete Multipart Uploads** after `7 days`.',
        'Enable **Organizations Consolidated Billing** to pool volume discounts and share unused RI/Savings Plan hours across member accounts.',
      ],
    },
  ];

  return specs.map((spec, idx) => {
    const dom = SAA_DOMAINS[idx];
    return {
      id: `saa-qr-${String(idx + 1).padStart(2, '0')}`,
      domainId: dom.id,
      domain: dom.shortLabel,
      title: spec.title,
      formulas: spec.formulas,
      decisionRules: spec.decisionRules,
      cautions: spec.cautions,
      checklist: spec.checklist,
      references: chapterReferences(dom.number),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });
}

function buildGlossary(chapters) {
  const entries = [
    ['Service Control Policy (SCP)', 'AWS Organizations guardrail defining the maximum allowable actions for principals in member accounts without granting permissions itself (Management Account exempt).', 1],
    ['IAM Permission Boundary', 'Managed policy attached to an IAM user or role establishing its maximum effective permissions (`Boundary ∩ Identity Policy`) to prevent privilege escalation.', 1],
    ['IAM Roles Anywhere', 'AWS STS capability allowing external on-premises workloads authenticated by X.509 PKI certificates to obtain temporary IAM role credentials without static keys.', 1],
    ['Envelope Encryption', 'Cryptographic pattern encrypting payloads larger than 4 KB locally with a unique KMS-generated Data Encryption Key (DEK) and storing the KMS-encrypted DEK beside the data.', 1],
    ['Origin Access Control (OAC)', 'Modern CloudFront security feature authenticating edge requests privately to S3 origins (supporting SSE-KMS and PUT/POST) while S3 Block Public Access stays enabled.', 1],
    ['Gateway VPC Endpoint', 'Free (`$0/hr, $0/GB`) VPC route-table target keeping private traffic to same-Region **Amazon S3 and DynamoDB** inside the AWS network without a NAT Gateway.', 1],
    ['AWS PrivateLink (Interface Endpoint)', 'ENI-based private connectivity backed by security groups enabling VPCs and Direct Connect/VPN networks to reach AWS or SaaS services privately.', 1],
    ['S3 Object Lock (Compliance Mode)', 'Write-Once-Read-Many (WORM) retention control on versioned S3 buckets preventing object deletion or retention shortening by anyone, including the root user.', 1],
    ['AWS Transit Gateway', 'Regional hub-and-spoke network transit router interconnecting thousands of VPCs and on-premises VPN/Direct Connect links transitively.', 2],
    ['SQS Visibility Timeout', 'Window during which a message polled by one SQS consumer remains hidden from other consumers (`set >= 6x Lambda timeout`) to prevent duplicate processing.', 2],
    ['Dead-Letter Queue (DLQ)', 'Dedicated target queue isolating messages that exceed `maxReceiveCount` processing failures so engineers can inspect poison pills without blocking healthy traffic.', 2],
    ['Gateway Load Balancer (GWLB)', 'Layer 3 GENEVE (`UDP 6081`) load balancer deploying transparent, horizontally scaled third-party firewall and intrusion-prevention virtual appliances.', 2],
    ['Amazon RDS Multi-AZ', 'High-availability configuration maintaining a synchronously replicated standby in a second AZ (`RPO = 0`) with automatic DNS failover (`standby is not queryable`).', 2],
    ['Amazon RDS Proxy', 'Fully managed, highly available database connection pooler sitting between serverless/app fleets and RDS/Aurora to prevent connection exhaustion and speed failover.', 2],
    ['Pilot Light DR', 'Disaster recovery pattern continuously replicating data into a secondary Region while keeping application compute stopped (`ASG desired = 0`) until failover.', 2],
    ['Warm Standby DR', 'Disaster recovery pattern running a scaled-down but fully functional copy of the entire application stack 24/7 in a secondary Region for rapid minute-level RTO.', 2],
    ['Amazon FSx for Lustre', 'High-performance parallel POSIX file system delivering hundreds of GB/s and sub-ms latency for HPC/ML workloads with native bidirectional S3 synchronization.', 3],
    ['EBS Multi-Attach', 'Capability on `io1/io2` Provisioned IOPS volumes attaching one block volume concurrently to up to 16 Nitro instances in the same AZ (requires a cluster-aware FS).', 3],
    ['EC2 Instance Store', 'Physically attached host NVMe block storage delivering millions of ephemeral IOPS for temporary caches/buffers (`persists across reboot; lost on Stop/Terminate`).', 3],
    ['Partition Placement Group', 'EC2 placement strategy dividing each AZ into up to 7 hardware-isolated rack partitions for large distributed clusters (`HDFS, HBase, Cassandra, Kafka`).', 3],
    ['Lambda Provisioned Concurrency', 'Feature keeping a specified count of AWS Lambda execution environments initialized and warm to eliminate cold-start latency on interactive workloads.', 3],
    ['DynamoDB Accelerator (DAX)', 'Fully managed, API-compatible in-memory write-through cache specifically for DynamoDB that lowers point/query read latency from milliseconds to microseconds.', 3],
    ['AWS Global Accelerator', 'Networking service providing two static Anycast IPv4 addresses that onboard global TCP/UDP client traffic onto the low-jitter AWS private backbone (does not cache).', 3],
    ['Amazon Data Firehose', 'Fully managed serverless ingestion pipeline buffering (`>= 60s`) and transforming streaming data (e.g., JSON -> Parquet) directly into S3, Redshift, or OpenSearch.', 3],
    ['S3 Intelligent-Tiering', 'S3 storage class automatically moving objects (>= 128 KB) between frequent, infrequent (30d), and archive-instant (90d) access tiers with **zero retrieval fees**.', 4],
    ['Compute Savings Plans', 'Flexible 1- or 3-year hourly spend commitment discounting up to 66% automatically across EC2 (any family/OS/Region), AWS Fargate, and AWS Lambda.', 4],
    ['Aurora I/O-Optimized', 'Aurora cluster configuration charging zero per-operation read/write I/O fees—cost-optimal whenever I/O charges exceed ~25% of total Aurora database spend.', 4],
    ['DynamoDB Time to Live (TTL)', 'Zero-cost background mechanism automatically expiring and deleting DynamoDB items after an epoch-timestamp attribute passes without consuming WCUs.', 4],
    ['S3 Bucket Keys', 'SSE-KMS optimization generating short-lived bucket-level keys to derive object data keys locally within S3, cutting KMS request volume and cost by up to 99%.', 4],
    ['AWS Budgets Actions', 'Automated governance response triggered when actual or forecasted spend crosses an AWS Budget threshold, applying IAM/SCP restrictions or stopping dev EC2/RDS.', 4],
  ];

  return entries.map(([term, definition, chNum], idx) => {
    const ch = chapters[chNum - 1];
    return {
      id: `saa-gloss-${String(idx + 1).padStart(2, '0')}`,
      term,
      definition,
      aliases: [],
      domainId: ch.domainId,
      chapterIds: [ch.id],
      occurrenceRecords: [{ chapterId: ch.id, occurrences: 1 }],
      references: chapterReferences(chNum),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });
}

function buildMisconceptions(items) {
  const specs = [
    {
      id: 'saa-mc-01',
      domainId: 'saa-d1-secure',
      title: 'Confusing Stateful Security Groups vs Stateless NACLs, SCP Ceilings & AWS-Managed KMS Keys',
      pattern: 'Attempting IP Deny rules in Security Groups, expecting SCPs to grant permissions, or trying to share `aws/rds`-encrypted snapshots cross-account.',
      diagnosis: 'Blurring ENI vs subnet perimeter mechanics, guardrail ceilings vs identity grants, and AWS-managed vs customer-managed KMS policies.',
      repairSteps: [
        'Use **NACLs** or **AWS WAF** for explicit IP Denies; keep **Security Groups** chained tier-to-tier (`sg-alb -> sg-app -> sg-db`) for stateful Allows.',
        'Verify **both** an SCP Allow AND an IAM Identity/Resource Allow exist (with zero Explicit Denies) for member-account access.',
        'Re-encrypt snapshots/AMIs with a **Customer-Managed KMS Key** before sharing across AWS accounts, and request CloudFront ACM certs in **`us-east-1`**.',
      ],
      chapterNumber: 1,
    },
    {
      id: 'saa-mc-02',
      domainId: 'saa-d2-resilient',
      title: 'Mixing Up RDS Multi-AZ Failover with Read Replicas & Subtracting 2 Instead of 5 Subnet IPs',
      pattern: 'Deploying Read Replicas for automatic `RPO = 0` AZ failover, pointing BI reports at a Multi-AZ standby, or calculating `/28` usable IPs as `14` instead of `11`.',
      diagnosis: 'Conflating synchronous HA standby with asynchronous read scaling and applying on-premises `-2` subnet math inside AWS VPCs.',
      repairSteps: [
        'Always subtract **5 reserved AWS IPs** per VPC subnet: `Usable IPs = 2^(32 - prefix) - 5` (`/28 = 11`, `/27 = 27`, `/26 = 59`, `/24 = 251`).',
        'Pick **RDS Multi-AZ** for synchronous `RPO = 0` automatic failover; pick **Read Replicas** (or Aurora Replicas) to scale `SELECT` read queries.',
        'Insert **Amazon RDS Proxy** in front of RDS/Aurora whenever ephemeral AWS Lambda bursts cause connection exhaustion.',
      ],
      chapterNumber: 2,
    },
    {
      id: 'saa-mc-03',
      domainId: 'saa-d2-resilient',
      title: 'Swapping Pilot Light vs Warm Standby DR & Forgetting ASG ELB Health Checks',
      pattern: 'Calling a 24/7 running minimal DR stack "Pilot Light," or leaving ASGs on default `EC2` status checks when HTTP app processes hang.',
      diagnosis: 'Missing whether DR compute runs 24/7 vs sits at `0`, and overlooking OS-healthy vs HTTP-healthy divergence.',
      repairSteps: [
        'Anchor DR compute state: **Pilot Light = DB live + Compute OFF (`0`)** (`10s of min RTO`); **Warm Standby = Small Full Stack ON 24/7** (`minutes RTO`).',
        'Enable **`ELB` health checks** on Auto Scaling Groups and externalize sessions to **ElastiCache / DynamoDB** instead of relying on sticky cookies.',
        'Set SQS `VisibilityTimeout >= 6x` consumer Lambda timeout plus a **DLQ** to prevent duplicate runs and poison-pill loops.',
      ],
      chapterNumber: 2,
    },
    {
      id: 'saa-mc-04',
      domainId: 'saa-d3-performance',
      title: 'Mismatched Storage/Cache Protocols (EFS vs FSx, gp3 vs io2, DAX vs ElastiCache)',
      pattern: 'Picking EFS for Windows SMB or 100 GB/s HPC, over-sizing `gp2` disks for IOPS, or deploying DAX in front of RDS PostgreSQL.',
      diagnosis: 'Ignoring OS file-protocol affinities, independent `gp3` IOPS provisioning, and DynamoDB-specific vs general-purpose caching.',
      repairSteps: [
        'Match file storage: **EFS** = Linux NFS; **FSx for Windows** = SMB + AD; **FSx for Lustre** = S3-linked HPC/ML parallel POSIX.',
        'Use **`gp3`** up to `16,000 IOPS` (scaling IOPS independently of GiB), **`io2 Block Express`** up to `256,000 IOPS` / Multi-Attach, and **Instance Store NVMe** for ephemeral millions of IOPS.',
        'Use **DAX** strictly for microsecond DynamoDB reads; use **ElastiCache for Redis/Valkey** for RDS caching, sessions, and sorted-set leaderboards.',
      ],
      chapterNumber: 3,
    },
    {
      id: 'saa-mc-05',
      domainId: 'saa-d3-performance',
      title: 'Confusing CloudFront vs Global Accelerator & Kinesis Data Streams vs Data Firehose',
      pattern: 'Using CloudFront for non-HTTP UDP gaming or static IP whitelisting, or picking Firehose when sub-second replayable stream processing is required.',
      diagnosis: 'Blurring HTTP edge caching with Anycast backbone routing, and real-time shard streams with buffered serverless delivery.',
      repairSteps: [
        'Choose **CloudFront** to cache HTTP/HTTPS edge content (`CloudFront Functions` for `<1ms` header/URL rewrites); choose **Global Accelerator** for `2` static Anycast IPs + TCP/UDP routing.',
        'Choose **Kinesis Data Streams** (`1 MB/s` or `1,000 rec/s` write/shard) for `<200ms` real-time consumers and stream replay; choose **Data Firehose** for `60s+` zero-admin Parquet delivery to S3/Redshift.',
        'Round DynamoDB item sizes **UP** to the next `4 KB` (`RCU`) or `1 KB` (`WCU`) before multiplying by requests/sec.',
      ],
      chapterNumber: 3,
    },
    {
      id: 'saa-mc-06',
      domainId: 'saa-d4-cost',
      title: 'Paying NAT Gateway Fees for Same-Region S3/DynamoDB & Violating S3 Minimum Durations',
      pattern: 'Routing terabytes of same-Region S3 traffic through `$0.045/GB` NAT Gateways, archiving 10-day temp files into 90-day Glacier, or running scan-and-delete jobs on DynamoDB.',
      diagnosis: 'Overlooking free Gateway VPC Endpoints, minimum storage duration billing penalties, and zero-cost native TTL/Bucket Key features.',
      repairSteps: [
        'Attach a **free Gateway VPC Endpoint** (`$0/hr, $0/GB`) whenever private subnets access same-Region **Amazon S3 or DynamoDB**!',
        'Use **S3 Intelligent-Tiering** (`$0` retrieval, no min duration penalty) for unknown access, and respect `30d` (IA), `90d` (Glacier Instant/Flex), and `180d` (Deep Archive) minimums.',
        'Turn on **DynamoDB TTL** (`$0` WCU expiry), **S3 Bucket Keys** (`-99%` KMS fees), **Aurora I/O-Optimized** (`when I/O > 25%` of DB bill), and **Compute Savings Plans** (`EC2 + Fargate + Lambda`).',
      ],
      chapterNumber: 4,
    },
  ];

  const misconceptionFamilies = specs.map((s) => ({
    id: s.id,
    domainId: s.domainId,
    title: s.title,
    pattern: s.pattern,
    diagnosis: s.diagnosis,
    itemIds: items.filter((it) => it.domainId === s.domainId).slice(0, 8).map((it) => it.id),
    references: chapterReferences(s.chapterNumber),
  }));

  const misconceptionRemediationPlaybooks = specs.map((s) => ({
    id: `${s.id}-playbook`,
    familyId: s.id,
    domainId: s.domainId,
    title: `Repair Playbook: ${s.title}`,
    trigger: s.pattern,
    diagnosis: s.diagnosis,
    repairSteps: s.repairSteps,
    practiceItemIds: items.filter((it) => it.domainId === s.domainId).slice(0, 8).map((it) => it.id),
    references: chapterReferences(s.chapterNumber),
    unscored: true,
    releaseEligible: false,
    reviewStatus: 'source-reviewed-editorial-pass',
  }));

  return { misconceptionFamilies, misconceptionRemediationPlaybooks };
}

function buildSaaWorkshops() {
  return [
    {
      id: 'saa-ws-01',
      title: 'Zero-Trust Multi-Account Security, KMS Cross-Account & Private Edge Blueprint',
      taskType: 'AWS SAA-C03 Security Architecture Design Workshop',
      domainId: 'saa-d1-secure',
      topicIds: ['SAA1.1', 'SAA1.3', 'SAA1.4', 'SAA1.5'],
      estimatedMinutes: 30,
      calculatorUse: 'Unscored security architecture review & KMS/IAM policy evaluation audit',
      prompt: 'Redesign a legacy single-account fintech web application (currently using hardcoded IAM user keys on EC2, a public S3 document bucket, default `aws/rds` snapshots, and unmonitored logs) into a defense-in-depth multi-account AWS Organizations architecture.',
      stimulus: 'Current Audit Findings:\n1. Production EC2 instances read customer PDFs from S3 using `AKIA...` static IAM keys stored in `/etc/environment`, and static PDFs are served via public S3 URLs.\n2. Security must share nightly encrypted RDS PostgreSQL snapshots from `Prod-Account` to `DR-Audit-Account`, and compliance mandates 7-year SEC WORM retention on audit logs where not even root can delete objects.\n3. S3 SSE-KMS costs spiked to `$1,800/month` on `450 million` monthly object uploads/downloads.',
      taskParts: [
        'Part A (Zero Static Keys & Multi-Account Guardrails): Replace hardcoded EC2 keys and human IAM users using IAM Roles, IAM Identity Center, and AWS Organizations SCPs, stating how Explicit Deny vs SCP intersection works.',
        'Part B (Private Edge, Cross-Account KMS & WORM Logs): Lock down S3 behind CloudFront OAC + WAF, solve the cross-account encrypted RDS snapshot transfer, and configure root-proof 7-year log retention.',
        'Part C (KMS FinOps Optimization): Cut the `$1,800/month` S3 KMS API bill by ~99% without weakening SSE-KMS encryption.',
      ],
      planningFrame: [
        { label: 'Step 1: Identity & SCP Replacement', guidance: 'Attach an **EC2 Instance Profile (IAM Role)** delivering short-lived STS tokens; onboard staff via **IAM Identity Center**; enforce OU guardrails with **SCPs** (remembering `Explicit Deny` wins and Management Account is exempt).' },
        { label: 'Step 2: Private S3 + CloudFront OAC', guidance: 'Enable **S3 Block Public Access** at account level, attach **CloudFront OAC** + **AWS WAF** (with ACM cert in `us-east-1`), and scope the S3 Bucket Policy + KMS Key Policy to `cloudfront.amazonaws.com` via `AWS:SourceArn`.' },
        { label: 'Step 3: Cross-Account CMK & WORM Lock', guidance: 'Copy/encrypt RDS snapshots using a **Customer-Managed KMS Key** (default `aws/rds` cannot cross accounts!) shared with `DR-Audit-Account`; store Organization CloudTrail logs (with **Log File Integrity Validation**) in S3 Versioning + **S3 Object Lock Compliance Mode (`7 years`)**.' },
        { label: 'Step 4: S3 Bucket Keys Optimization', guidance: 'Enable **S3 Bucket Keys** so S3 derives short-lived bucket-level KMS keys locally, slashing KMS API spend from `$1,800/mo` to `~$18/mo` (`-99%`).' },
      ],
      successCriteria: [
        'Eliminates all long-lived `AKIA` keys via EC2 Instance Profiles and centralizes human access in IAM Identity Center.',
        'Correctly replaces default `aws/rds` encryption with a **Customer-Managed KMS Key** granting `DR-Audit-Account` decrypt/copy rights.',
        'Specifies **S3 Versioning + S3 Object Lock Compliance Mode** (not Governance Mode!) plus CloudTrail SHA-256 digest validation for root-proof 7-year WORM retention.',
        'Enables **S3 Bucket Keys** + a free **S3 Gateway VPC Endpoint** to cut KMS API and NAT transfer charges simultaneously.',
      ],
      commonPitfalls: [
        'Attempting to share snapshots encrypted with the default AWS-managed `aws/rds` key across AWS accounts.',
        'Selecting legacy CloudFront OAI instead of **OAC** when the S3 origin uses SSE-KMS encryption.',
        'Choosing S3 Object Lock **Governance Mode**, which privileged principals with `s3:BypassGovernanceRetention` or root can override.',
      ],
      sampleOutline: [
        '1. Identity & Multi-Account Governance: Replace static keys with EC2 IAM Instance Profiles + IAM Identity Center; attach OU SCPs denying unencrypted uploads and disabling CloudTrail tampering.',
        '2. Edge, Snapshot & WORM Controls: Enable Account-wide S3 Block Public Access + CloudFront OAC (`us-east-1` ACM + WAF); re-encrypt RDS snapshots with a shared Customer-Managed KMS Key; lock Organization CloudTrail archive bucket in S3 Object Lock Compliance Mode (`7 yr`).',
        '3. KMS & Private Network Optimization: Turn on S3 Bucket Keys (`-99%` KMS request cost) and add an S3 Gateway VPC Endpoint (`$0/GB` private VPC-to-S3 routing).',
      ],
      references: chapterReferences(1),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'saa-ws-02',
      title: 'Multi-Region Disaster Recovery, Subnet CIDR & Event-Driven Decoupling Lab',
      taskType: 'AWS SAA-C03 Resilient Architecture & Quantitative SLA Workshop',
      domainId: 'saa-d2-resilient',
      topicIds: ['SAA2.1', 'SAA2.2', 'SAA2.4', 'SAA2.5'],
      estimatedMinutes: 30,
      calculatorUse: 'Subnet IPv4 (`2^(32-n)-5`), composite Multi-AZ SLA, and RTO/RPO sizing calculations',
      prompt: 'Size Multi-AZ VPC subnets, decouple a brittle synchronous order pipeline, solve Lambda-to-RDS connection storms, and select the lowest-cost Disaster Recovery architecture meeting strict RPO/RTO targets.',
      stimulus: 'Architecture Inputs:\n• Networking: Each of `3` Availability Zones needs one private app subnet hosting up to `115` container ENIs simultaneously.\n• Order Pipeline: Synchronous REST calls from `Checkout` -> `Invoice PDF (takes 75s in Lambda)` -> `Warehouse` drop orders whenever traffic bursts `15x`; Lambda bursts (`2,500` concurrent) trigger `Too many connections` on Aurora PostgreSQL.\n• DR Target: Business mandates **`RPO <= 5 seconds`** and **`RTO <= 15 minutes`** during a full regional outage while avoiding paying 24/7 for full duplicate production EC2 capacity.',
      taskParts: [
        'Part A (VPC CIDR Math): Compare `/25` vs `/26` subnet prefixes under AWS 5-IP reservation rules and calculate exact usable host IPs.',
        'Part B (Asynchronous Fanout & DB Pooling): Decouple `Checkout` into `Invoice` and `Warehouse` safely (including SQS Visibility Timeout math for a `75s` Lambda + DLQ) and eliminate Aurora connection exhaustion.',
        'Part C (DR Tier Selection & Parallel SLA): Choose between Pilot Light, Warm Standby, and Active/Active for `RPO <= 5s / RTO <= 15m`, and compute combined availability of 2 parallel `99.5%` AZ app tiers.',
      ],
      planningFrame: [
        { label: 'Step 1: Subnet Usable IP Check', guidance: '`/26` gives `64 - 5 = 59` usable IPs (`too small for 115!`); **`/25`** gives `128 - 5 = 123` usable IPs (`meets 115`, or `/24 = 251` for rolling-deploy headroom).' },
        { label: 'Step 2: SNS + SQS Fanout & Visibility', guidance: 'Publish `OrderCreated` to **SNS** fanning out to `Invoice-SQS` and `Warehouse-SQS` (each with a **DLQ**); for a `75s` Lambda, set `VisibilityTimeout >= 6 * 75s = 450 seconds` + `20s` Long Polling.' },
        { label: 'Step 3: RDS Proxy Connection Pool', guidance: 'Place **Amazon RDS Proxy** (with Secrets Manager + IAM auth) between the `2,500` concurrent Lambdas and Aurora PostgreSQL.' },
        { label: 'Step 4: DR Tier & Parallel SLA Math', guidance: 'Use **Aurora Global Database (`RPO < 1s`, failover `< 1 min`)** paired with **Pilot Light** (pre-baked AMIs at `ASG = 0`, booting in `~8–12 min <= 15m RTO`) or **Warm Standby** (minimal 24/7 fleet for `< 5 min RTO`). Parallel 2-AZ availability `= 1 - (1 - 0.995)^2 = 1 - 0.000025 = 99.9975%`.' },
      ],
      successCriteria: [
        'Subtracts all **5 AWS-reserved IPs** (`/26 = 59` insufficient; `/25 = 123` minimum; `/24 = 251` recommended with deployment buffer).',
        'Designs **SNS -> dual SQS queues + DLQs** with `VisibilityTimeout >= 450s` (`6x` of `75s` Lambda) and `WaitTimeSeconds = 20s`.',
        'Inserts **Amazon RDS Proxy** to pool ephemeral Lambda database connections cleanly.',
        'Pairs **Aurora Global Database** (`< 1s RPO`) with **Pilot Light / minimal Warm Standby** to hit `<= 15m RTO` without full Active/Active compute cost, and computes `99.9975%` parallel SLA.',
      ],
      commonPitfalls: [
        'Computing `/26` usable IPs as `62` or `/25` as `126` by forgetting AWS `.1`, `.2`, and `.3` subnet reservations.',
        'Leaving SQS default `VisibilityTimeout = 30s` on a `75s` Lambda, causing every single invoice to execute two or three times!',
        'Selecting full Multi-Site Active/Active when `RTO <= 15 minutes` is comfortably met at far lower cost by Aurora Global DB + Pilot Light / Warm Standby.',
      ],
      sampleOutline: [
        '1. VPC CIDR Sizing: `/26` yields only `64 - 5 = 59` IPs; allocate at least `/25` (`123` usable IPs) or `/24` (`251` usable IPs) per AZ across 3 AZs.',
        '2. Event-Driven Decoupling & RDS Proxy: Route Checkout -> SNS Topic -> two independent SQS queues (`VisibilityTimeout = 450s`, `WaitTime = 20s`, DLQ `maxReceiveCount = 3`) -> Lambda -> RDS Proxy -> Aurora.',
        '3. Regional DR & SLA Math: Deploy Aurora Global Database (`RPO ~1s`) + Pilot Light / minimal Warm Standby ASG + Route 53 Failover (`RTO < 15 min`); 2-AZ parallel compute SLA `= 99.9975%`.',
      ],
      references: chapterReferences(2),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'saa-ws-03',
      title: 'High-Throughput Storage, DynamoDB/Kinesis Capacity & Global Edge Tuning',
      taskType: 'AWS SAA-C03 Performance Sizing & Acceleration Workshop',
      domainId: 'saa-d3-performance',
      topicIds: ['SAA3.1', 'SAA3.2', 'SAA3.4', 'SAA3.5'],
      estimatedMinutes: 30,
      calculatorUse: 'DynamoDB RCU/WCU rounding math, Kinesis shard ceiling math, and EBS IOPS selection',
      prompt: 'Calculate exact DynamoDB Provisioned RCU/WCU and Kinesis Data Stream shard counts for a global telemetry platform, select storage tiers for HPC + clustered databases, and optimize global UDP + HTTP ingress.',
      stimulus: 'Workload Metrics:\n• DynamoDB Table: `150` writes/sec of `2.2 KB` items + `400` **Eventually Consistent** reads/sec of `6.5 KB` items (`95%` read-hot keys needing `< 500 microsecond` latency).\n• Kinesis Stream: `7,400` telemetry events/sec at `1.2 KB` per event (`8.88 MB/s` aggregate ingress), consumed simultaneously by 3 real-time analytics apps AND archived as Parquet into S3.\n• Storage & Global Edge: (1) `120` Linux ML nodes reading `50 TB` in S3 at `80 GB/s`; (2) `2` clustered Nitro DB nodes in `us-west-2a` sharing one `40,000 IOPS` block disk; (3) Global UDP telemetry from field sensors requiring `2` fixed whitelisted IPs.',
      taskParts: [
        'Part A (DynamoDB Capacity & Microsecond Cache): Compute exact Provisioned `WCUs` and `RCUs` (showing item-size rounding!), then pick the zero-rewrite microsecond cache.',
        'Part B (Kinesis Shard Sizing & S3 Parquet Delivery): Calculate required Provisioned Kinesis shards across both `MB/s` and `records/s` limits, avoid read contention across 3 real-time consumers, and land Parquet in S3.',
        'Part C (Storage & Global UDP Selection): Pick the exact AWS services for (1) `80 GB/s` S3-linked ML POSIX storage, (2) `40,000 IOPS` shared block disk, and (3) `2` static Anycast UDP IPs.',
      ],
      planningFrame: [
        { label: 'Step 1: DynamoDB RCU/WCU Math + DAX', guidance: 'Writes: `ceil(2.2 / 1) = 3 KB -> 150 * 3 = 450 WCUs`. Eventual Reads: `ceil(6.5 / 4) = 2` units of `4 KB` * `0.5` (eventual) `= 1 RCU` per read -> `400 * 1 = 400 RCUs`! Add **DynamoDB DAX** for microsecond hot-key reads.' },
        { label: 'Step 2: Kinesis Shards + Fan-Out + Firehose', guidance: 'Ingress `8.88 MB/s -> ceil(8.88 / 1) = 9` shards; `7,400 rec/s -> ceil(7,400 / 1,000) = 8` shards -> **`max(9, 8) = 9 shards`**! Enable **Enhanced Fan-Out** (`dedicated 2 MB/s/shard` per consumer) + **Amazon Data Firehose** converting JSON -> Parquet into S3.' },
        { label: 'Step 3: Storage Tier Mapping', guidance: '(1) ML S3-linked parallel POSIX = **Amazon FSx for Lustre**; (2) `40,000 IOPS` shared block across 2 Nitro nodes in one AZ = **EBS `io2` with Multi-Attach** + cluster-aware file system.' },
        { label: 'Step 4: Global UDP Ingress', guidance: 'Use **AWS Global Accelerator** (`2` static Anycast IPv4s onboarding UDP onto AWS backbone -> regional NLBs; CloudFront does not proxy raw UDP!).' },
      ],
      successCriteria: [
        'Rounds `2.2 KB -> 3 KB` (`450 WCUs`) and `6.5 KB -> 8 KB` (`400` eventual `RCUs`) accurately and selects **DynamoDB DAX**.',
        'Computes `max(ceil(8.88), ceil(7.4)) = 9` Kinesis shards, enables **Enhanced Fan-Out**, and attaches **Data Firehose (Parquet)** to S3.',
        'Selects **FSx for Lustre** for S3-backed ML training and **EBS `io2` Multi-Attach** (with cluster-aware FS) for `40,000 IOPS` shared block.',
        'Selects **AWS Global Accelerator** + regional **NLBs** for static-IP global UDP ingestion.',
      ],
      commonPitfalls: [
        'Dividing `2.2 * 150 = 330 WCUs` without rounding each individual item write UP to a whole `1 KB` multiple (`3 KB * 150 = 450 WCUs`)!',
        'Sizing Kinesis shards purely from `7,400 / 1,000 = 8` shards while overlooking `8.88 MB/s > 8 MB/s` (`needs 9 shards`)!',
        'Picking CloudFront for raw UDP sensor packets (CloudFront supports HTTP/HTTPS/WebSocket/gRPC, whereas **Global Accelerator** handles TCP & UDP).',
      ],
      sampleOutline: [
        '1. DynamoDB & Caching: `150 * ceil(2.2) = 450 WCUs`; `400 * ceil(6.5/4) * 0.5 = 400 RCUs`; deploy DynamoDB DAX cluster for microsecond hot-key reads.',
        '2. Streaming Pipeline: Provision `9` Kinesis Data Stream shards (`8.88 MB/s` ceiling > `7,400 rec/s`), enable Enhanced Fan-Out for the 3 real-time apps, and attach Amazon Data Firehose with Glue Parquet conversion to S3.',
        '3. Storage & Edge: FSx for Lustre hydrated from S3; EBS `io2` Multi-Attach (`40,000 IOPS`) with clustered FS; AWS Global Accelerator (`2` Anycast IPs) -> Regional NLBs for UDP.',
      ],
      references: chapterReferences(3),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'saa-ws-04',
      title: 'Cloud FinOps Audit: NAT Transfer, Aurora I/O-Optimized, S3 Tiering & Savings Plans',
      taskType: 'AWS SAA-C03 Cost Optimization & TCO Break-Even Workshop',
      domainId: 'saa-d4-cost',
      topicIds: ['SAA4.1', 'SAA4.2', 'SAA4.3', 'SAA4.4'],
      estimatedMinutes: 30,
      calculatorUse: 'Monthly AWS TCO savings math across NAT Gateways, Aurora I/O, S3 tiers & Savings Plans',
      prompt: 'Conduct a four-lever FinOps architecture review on an `$18,500/month` AWS account and compute exact monthly savings without degrading availability or compliance.',
      stimulus: 'Monthly Bill Breakdown:\n1. **NAT Gateway Processing (`$2,700/mo`)**: Private EC2 ETL workers transfer `60,000 GB/month` (`60 TB`) at `$0.045/GB` to a same-Region Amazon S3 data lake.\n2. **Aurora PostgreSQL (`$6,000/mo`)**: Compute `= $2,800`, Storage `= $800`, Read/Write I/O `= $2,400` (`40%` of Aurora bill). Switching to **Aurora I/O-Optimized** raises compute `+30%` (`+$840`) and storage `+125%` (`+$1,000`) while setting I/O `= $0`.\n3. **S3 Storage (`$4,600/mo`)**: `200,000 GB` (`200 TB`) of 5-year regulatory archives touched once a year (`12-hour retrieval allowed`) sit in S3 Standard (`$0.023/GB-mo`) instead of S3 Glacier Deep Archive (`~$0.001/GB-mo`).\n4. **Compute (`$5,200/mo`)**: Steady baseline spend (`$3,000/mo` On-Demand across EC2 + Fargate + Lambda) plus `$2,200/mo` stateless overnight batch jobs on On-Demand EC2.',
      taskParts: [
        'Part A (NAT Gateway Elimination): Identify the `$0/hr, $0/GB` VPC architecture change and compute exact monthly transfer savings on `60,000 GB`.',
        'Part B (Aurora I/O-Optimized Break-Even): Calculate the new monthly Aurora bill under **Aurora I/O-Optimized** and verify net dollar savings.',
        'Part C (S3 Deep Archive + Compute Blending): Compute monthly S3 storage savings moving `200,000 GB` (`$0.023 -> $0.001/GB`) and design the optimal Savings Plan + Spot compute mix.',
      ],
      planningFrame: [
        { label: 'Step 1: Free S3 Gateway Endpoint', guidance: 'Add a route-table **S3 Gateway VPC Endpoint** (`$0/hr, $0/GB`), eliminating `60,000 * $0.045 = $2,700/month` in NAT Gateway data processing!' },
        { label: 'Step 2: Aurora I/O-Optimized Math', guidance: 'Because I/O is `40% > 25%` threshold: new compute `$2,800 + $840 = $3,640`, new storage `$800 + $1,000 = $1,800`, I/O `= $0` -> **New total `= $5,440/mo` (`saves $560/month`)**!' },
        { label: 'Step 3: S3 Glacier Deep Archive', guidance: 'Transitioning `200,000 GB` from `$0.023/GB` (`$4,600`) to `~$0.001/GB` (`$200`) with `12-hr` Standard retrieval **saves `$4,400/month`** (`180-day` min satisfied by 5-year retention).' },
        { label: 'Step 4: Compute SP + Spot Batch', guidance: 'Cover the steady `$3,000` cross-service baseline (EC2 + Fargate + Lambda) with a **Compute Savings Plan** (`~50–66%` savings) and move stateless overnight batch jobs onto **EC2 Spot Fleet (`price-capacity-optimized`, up to `70–90%` off)**.' },
      ],
      successCriteria: [
        'Calculates exact **`$2,700/month` savings** by routing `60,000 GB` of same-Region S3 traffic through a free **S3 Gateway VPC Endpoint**.',
        'Computes exact **Aurora I/O-Optimized** spend (`$3,640 + $1,800 + $0 = $5,440/mo`, net **`$560/month` savings**) and cites the `> 25%` I/O rule.',
        'Calculates **`$4,400/month` storage savings** moving `200,000 GB` of 5-year `12-hr` SLA archives into **S3 Glacier Deep Archive**.',
        'Pairs **Compute Savings Plans** (covering EC2, Fargate, and Lambda together) with **EC2 Spot** for fault-tolerant batch.',
      ],
      commonPitfalls: [
        'Provisioning a paid **Interface Endpoint (`$0.01/GB`)** instead of the **free S3 Gateway Endpoint (`$0.00/GB`)** for in-VPC S3 access.',
        'Buying an **EC2 Instance Savings Plan** when the steady baseline spans **AWS Fargate and AWS Lambda** (`only Compute Savings Plans cover all three`!).',
        'Moving stateful single-node databases onto EC2 Spot Instances where a 2-minute reclamation interrupts transactions.',
      ],
      sampleOutline: [
        '1. Network Lever (`-$2,700/mo`): Attach an S3 Gateway VPC Endpoint to private subnet route tables (`60,000 GB * $0.045 = $2,700` saved).',
        '2. Database Lever (`-$560/mo`): Switch Aurora cluster (40% I/O share) to Aurora I/O-Optimized (`$6,000 -> $5,440/mo`).',
        '3. Storage & Compute Levers (`-$4,400/mo + ~65% compute`): Lifecycle `200 TB` compliance archives into S3 Glacier Deep Archive (`$4,600 -> $200/mo`); cover `$3,000` baseline with Compute Savings Plans and run `$2,200` stateless batch on Spot Fleet.',
      ],
      references: chapterReferences(4),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
  ];
}

function buildFlashcards(chapters) {
  const specs = [
    ['IAM Policy Evaluation & Organizations SCPs', 'An **Explicit Deny** anywhere always wins! Service Control Policies (SCPs) and Permission Boundaries set maximum ceilings without granting access (`SCP ∩ Boundary ∩ Identity Policy`; Organizations Management Account is exempt from SCPs).', 1],
    ['Stateful Security Groups vs Stateless Subnet NACLs', 'Security Groups sit on ENIs, are **stateful** (return traffic auto-allowed), and support **Allow rules ONLY**. Network ACLs sit on subnets, are **stateless** (need ephemeral ports `1024–65535`), evaluate lowest rule # first, and allow **explicit IP Deny**.', 1],
    ['KMS Customer-Managed Keys, Secrets Manager & ACM', 'Default AWS-managed keys (`aws/rds`, `aws/ebs`) CANNOT be shared cross-account—use **Customer-Managed KMS Keys**! **Secrets Manager** automates native RDS/Aurora credential rotation. CloudFront ACM TLS certs must live in **`us-east-1`**.', 1],
    ['CloudFront OAC, Pre-Signed URLs & Free Gateway Endpoints', '**CloudFront OAC** secures private SSE-KMS S3 origins. Use **S3 Pre-Signed URLs** for 1 object vs **CloudFront Signed Cookies** for many streaming/protected files. **Gateway VPC Endpoints** are **100% free** for **S3 and DynamoDB**!', 1],
    ['CloudTrail, AWS Config, Macie, GuardDuty & Object Lock', 'API calls = `CloudTrail` (+ SHA-256 digest); resource config drift = `AWS Config`; S3 PII ML = `Macie`; log threat ML = `GuardDuty`; CVEs = `Inspector`. **S3 Object Lock Compliance Mode** blocks deletion even by the AWS Root user!', 1],
    ['VPC Subnet `-5` IP Math, Transit Gateway & Direct Connect', 'AWS reserves **5 IPs per subnet** (`2^(32 - prefix) - 5`: `/24 = 251`, `/26 = 59`, `/28 = 11`). **Transit Gateway** provides transitive hub-and-spoke routing. **Direct Connect** is unencrypted fiber—add **Site-to-Site VPN** for encryption & HA failover!', 2],
    ['SQS Standard vs FIFO, Visibility Timeout & SNS Fanout', '**SQS FIFO** guarantees strict order (`MessageGroupId`) and dedup; enable `20s` Long Polling, `VisibilityTimeout >= 6x Lambda timeout`, and a **DLQ**. **SNS -> multiple SQS queues** fans out one event to independent resilient consumers.', 2],
    ['ALB vs NLB vs GWLB & Auto Scaling ELB Health Checks', '**ALB** = Layer 7 path/host/WAF (dynamic IPs); **NLB** = Layer 4 TCP/UDP + **static Elastic IP per AZ**; **GWLB** = Layer 3 GENEVE (`6081`) inline virtual firewalls. Enable **ELB Health Checks** on ASGs and store sessions in ElastiCache/DynamoDB.', 2],
    ['RDS Multi-AZ vs Read Replicas, Aurora Global & RDS Proxy', '**RDS Multi-AZ** = synchronous `RPO = 0` automatic failover (standby NOT queryable); **Read Replicas** = async read scaling. **Aurora Global DB** recovers cross-Region in `< 1 min` (`RPO ~1s`). **RDS Proxy** pools bursty Lambda DB connections.', 2],
    ['Four AWS Disaster Recovery Tiers (RPO / RTO / Spend)', '**Backup & Restore** (hrs/hrs, `$`) -> **Pilot Light** (DB live, compute OFF/`0`, 10–30m, `$$`) -> **Warm Standby** (scaled-down full stack ON 24/7, min, `$$$`) -> **Multi-Site Active/Active** (Route 53 + Global Tables, ~0s, `$$$$`).', 2],
    ['S3 Prefix Scaling, EFS, FSx Lustre & FSx Windows', 'S3 scales `3,500 PUT / 5,500 GET` per prefix (`Multipart > 100 MB`, mandatory `> 5 GB`). **EFS** = Multi-AZ Linux NFS; **FSx Windows** = native SMB + AD; **FSx for Lustre** = 100s GB/s sub-ms HPC/ML linked directly to S3.', 3],
    ['EBS `gp3` vs `io2 Block Express` vs Instance Store NVMe', '**`gp3`** scales independently (`3k–16k IOPS`, `125–1,000 MiB/s`); **`io2 Block Express`** hits `256k IOPS` + `99.999%` durability + same-AZ **Multi-Attach** (with clustered FS); **Instance Store NVMe** delivers millions of ephemeral IOPS (lost on `Stop`).', 3],
    ['EC2 Placement Groups, Graviton & Lambda Cold Starts', '**Cluster** = 1 AZ low-latency HPC; **Spread** = distinct racks (`max 7/AZ`!); **Partition** = up to 7 rack groups/AZ for large HDFS/Kafka clusters. **Lambda Provisioned Concurrency** eliminates cold starts; **Graviton** boosts price-perf up to 40%.', 3],
    ['DynamoDB RCU/WCU Math, DAX vs ElastiCache & Athena Parquet', 'Round item KB UP first: `1 WCU = 1 KB`; `1 RCU = 4 KB Strong` or `two 4 KB Eventual`. **DAX** = microsecond DynamoDB cache; **ElastiCache Redis/Valkey** = RDS cache, Multi-AZ HA & sorted-set leaderboards. Convert S3 CSV->**Parquet** to cut **Athena** scan 90%.', 3],
    ['CloudFront vs Global Accelerator & Kinesis vs Firehose', '**CloudFront** caches HTTP/S at edge (`CF Functions` `<1ms` header/URL); **Global Accelerator** routes live TCP/UDP over AWS backbone via `2` static Anycast IPs. **Kinesis Data Streams** (`1 MB/s` or `1k rec/s`/shard) replays; **Data Firehose** (`60s+`) auto-loads S3.', 3],
    ['S3 Intelligent-Tiering, One Zone-IA & Glacier Minimums', '**S3 Intelligent-Tiering** auto-tiers unknown access with **`$0` retrieval fees**. **One Zone-IA** saves 20% for recreatable data (`30d` min). **Glacier Instant** = ms reads (`90d`); **Flexible** = min–12h (`90d`); **Deep Archive** = 12–48h lowest cost (`180d` min).', 4],
    ['Compute Savings Plans vs Instance SP vs Spot & Dedicated Hosts', '**Compute Savings Plans** (`up to 66% off`) span EC2 (any family/Region/OS), **Fargate, AND Lambda**! **Spot** (`up to 90% off`, `price-capacity-optimized`) fits stateless batch. **Dedicated Hosts** expose physical sockets/cores for BYOL licenses.', 4],
    ['DynamoDB On-Demand/TTL, Aurora I/O-Optimized & S3 Bucket Keys', 'Pick **DynamoDB On-Demand** for spiky/idle tables and **DynamoDB TTL** for `$0` WCU item expiry. Switch to **Aurora I/O-Optimized** when I/O exceeds `~25%` of DB spend. Enable **S3 Bucket Keys** to slash SSE-KMS API costs by **99%**.', 4],
    ['Network Data-Transfer Savings: Gateway EP vs NAT GW & CloudFront', 'Replace `$0.045/GB` NAT Gateway traffic to same-Region **S3/DynamoDB** with a **free Gateway VPC Endpoint (`$0/GB`)** (use `$0.01/GB` Interface EP for ECR/Logs). S3-to-CloudFront origin fetch is `$0/GB`; always use **Private IPs** within the same AZ (`$0/GB`).', 4],
    ['Consolidated Billing, AWS Budgets Actions & Cost Anomaly ML', '**Consolidated Billing** pools volume tiers and shares unused RIs/Savings Plans across member accounts. **AWS Budgets Actions** auto-enforce SCP/IAM/stop caps at threshold; **Cost Anomaly Detection** catches unexpected hourly ML spend spikes.', 4],
  ];

  return specs.map(([front, back, chNum], idx) => {
    const ch = chapters[chNum - 1];
    return {
      id: `saa-fc-${String(idx + 1).padStart(2, '0')}`,
      front,
      back,
      domainId: ch.domainId,
      domain: ch.domain,
      chapterId: ch.id,
      references: chapterReferences(chNum),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });
}

function buildMemoryAids(chapters) {
  const specs = [
    {
      title: 'Domain 1 Security Anchor: DENY-WINS / CMK-SHARE / OAC-KMS / FREE-GW-EP',
      mnemonic: 'DENY > SCP ∩ BOUNDARY / CMK / OAC',
      content: 'Explicit Deny ALWAYS wins; SCPs & Boundaries cap without granting (Mgmt Account exempt). Cross-account snapshots MUST use Customer-Managed KMS Keys (`us-east-1` for CloudFront ACM). CloudFront OAC + S3 Block Public Access ON; S3 Object Lock Compliance = root-proof WORM!',
      tags: ['iam-evaluation', 'kms-cmk', 'cloudfront-oac', 'object-lock'],
    },
    {
      title: 'Domain 2 Resilience Anchor: SUBNET-MINUS-5 / MULTI-AZ=HA / PILOT-OFF-WARM-ON',
      mnemonic: '2^(32-n)-5 / PROXY / PILOT=0',
      content: 'AWS reserves 5 IPs/subnet (`/24=251`, `/26=59`, `/28=11`). Direct Connect needs VPN for encryption + HA. SQS `Visibility >= 6x Lambda` + DLQ. RDS Multi-AZ = sync failover (`RPO=0`, no reads) + RDS Proxy for Lambda. Pilot Light = DB live + compute OFF (`0`); Warm Standby = small stack ON 24/7!',
      tags: ['cidr-subnet-math', 'rds-multi-az', 'rds-proxy', 'dr-tiers'],
    },
    {
      title: 'Domain 3 Performance Anchor: EFS-WIN-LUSTRE / GP3-16K-IO2-256K / DAX-REDIS / GA-UDP',
      mnemonic: 'LUSTRE-HPC / ROUND-UP-DDB / SHARD-MAX',
      content: 'EFS = Linux NFS, FSx Win = SMB/AD, FSx Lustre = S3 HPC. `gp3` <= 16k IOPS, `io2` <= 256k + Multi-Attach, Instance Store = ephemeral NVMe. Spread = max 7/AZ, Partition = HDFS/Kafka. Round DDB KB UP (`4KB RCU`, `1KB WCU`); Kinesis shards = `max(MB/s, rec/1000)`; Global Accelerator = 2 Anycast TCP/UDP IPs!',
      tags: ['fsx-lustre', 'ebs-sizing', 'dynamodb-rcu-wcu', 'global-accelerator'],
    },
    {
      title: 'Domain 4 FinOps Anchor: INT-TIER-$0 / COMPUTE-SP-ALL3 / IO>25% / GW-EP-$0',
      mnemonic: '30-90-180d / COMPUTE-SP / NAT->$0-EP',
      content: 'S3 Intelligent-Tiering = `$0` retrieval on unknown access; respect `30d` (IA), `90d` (Glacier Instant/Flex), `180d` (Deep Archive) minimums. Compute SP covers EC2 + Fargate + Lambda (`-66%`); Spot `-90%` batch. DynamoDB TTL = `$0` expiry; Bucket Keys = `-99%` KMS; Aurora I/O-Optimized > `25%` I/O; S3/DDB Gateway EP = `$0/GB`!',
      tags: ['s3-tiering', 'compute-savings-plans', 'aurora-io-optimized', 'gateway-endpoint'],
    },
  ];

  return specs.map((spec, idx) => {
    const dom = SAA_DOMAINS[idx];
    const chapter = chapters[idx];
    return {
      id: `saa-aid-${String(idx + 1).padStart(2, '0')}`,
      chapterId: chapter.id,
      domainId: dom.id,
      domain: dom.shortLabel,
      title: spec.title,
      mnemonic: spec.mnemonic,
      content: spec.content,
      tags: spec.tags,
      references: chapterReferences(dom.number),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });
}

function buildRoutingAndStudyPlans(chapters, items, flashcards, memoryAids, quickReference, diagrams, playbooks) {
  const topicDiagnosticRoutes = [];
  chapters.forEach((chapter, chIdx) => {
    const dom = SAA_DOMAINS[chIdx];
    chapter.sections.forEach((section, secIdx) => {
      const secItems = items.filter((item) => item.learningSectionId === section.id);
      const topicLabel = dom.topics[secIdx];
      const topicId = topicLabel.split(' ')[0];
      topicDiagnosticRoutes.push({
        id: `saa-route-${topicId.toLowerCase().replace('.', '-')}`,
        topicId,
        domainId: dom.id,
        chapterId: chapter.id,
        sectionId: section.id,
        title: `${topicId}: ${section.heading}`,
        itemIds: secItems.map((it) => it.id),
        flashcardId: flashcards[chIdx * 5 + secIdx]?.id || '',
        memoryAidId: memoryAids[chIdx]?.id || '',
        quickReferenceId: quickReference[chIdx]?.id || '',
        diagramId: diagrams[chIdx]?.id || '',
        playbookId: playbooks[Math.min(playbooks.length - 1, chIdx)]?.id || '',
        unscored: true,
        releaseEligible: false,
        reviewStatus: 'source-reviewed-editorial-pass',
      });
    });
  });

  const studySessionPlans = [
    ...SAA_DOMAINS.map((dom, idx) => {
      const chId = chapters[idx].id;
      const chItems = items.filter((it) => (it.chapterIds || []).includes(chId)).slice(0, 20).map((it) => it.id);
      return {
        id: `saa-session-${String(idx + 1).padStart(2, '0')}`,
        title: `Domain ${dom.number} Mastery Block: ${dom.shortLabel}`,
        sessionType: 'AWS SAA-C03 domain mastery block',
        durationMinutes: 55,
        domainId: dom.id,
        purpose: `Master ${dom.label} across 5 architecture lessons, 5 active-recall flashcards, 5 inline checks, and ${chItems.length} scenario-based SAA-C03 items.`,
        itemIds: chItems,
        steps: [
          { order: 1, id: 'lesson', label: 'Study domain architecture lessons', durationMinutes: 15, action: `Read all five sections of "${dom.label}" and inspect the service comparison matrices.` },
          { order: 2, id: 'retrieval', label: 'Flashcard recall', durationMinutes: 8, action: 'Recall all 5 domain flashcards aloud before checking the backs.' },
          { order: 3, id: 'checks', label: 'Inline knowledge checks', durationMinutes: 7, action: 'Complete all 5 domain knowledge checks and audit every distractor trap.' },
          { order: 4, id: 'drill', label: 'Targeted 20-item architecture drill', durationMinutes: 25, action: `Complete ${chItems.length} linked ${dom.shortLabel} scenario items.` },
        ],
        unscored: true,
        releaseEligible: false,
      };
    }),
    {
      id: 'saa-session-05',
      title: 'Zero-Trust IAM, KMS Cross-Account & CloudFront OAC Security Lab',
      sessionType: 'Security architecture lab',
      durationMinutes: 50,
      domainId: 'saa-d1-secure',
      purpose: 'Pair IAM/SCP policy evaluation, KMS customer-managed keys, and CloudFront OAC with Workshop 1.',
      itemIds: items.filter((it) => ['SAA1.1', 'SAA1.3', 'SAA1.4'].includes(it.topicIds[0])).slice(0, 18).map((it) => it.id),
      steps: [
        { order: 1, id: 'drill', label: '18-item IAM, KMS & S3 security sprint', durationMinutes: 25, action: 'Solve 18 multi-account IAM, KMS encryption, and private S3 scenarios.' },
        { order: 2, id: 'ws', label: 'Zero-Trust Security Blueprint Workshop', durationMinutes: 25, action: 'Complete Workshop 1 eliminating static keys, sharing encrypted snapshots, and slashing KMS costs 99%.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'saa-session-06',
      title: 'Hybrid VPC Networking, Event-Driven SQS/SNS & Multi-Region DR Lab',
      sessionType: 'Resilience & SLA calculation lab',
      durationMinutes: 50,
      domainId: 'saa-d2-resilient',
      purpose: 'Practice `-5` subnet CIDR sizing, SQS/SNS/RDS Proxy decoupling, and Pilot Light vs Warm Standby DR selection.',
      itemIds: items.filter((it) => ['SAA2.1', 'SAA2.2', 'SAA2.4', 'SAA2.5'].includes(it.topicIds[0])).slice(0, 20).map((it) => it.id),
      steps: [
        { order: 1, id: 'ws', label: 'Multi-Region DR & Decoupling Workshop', durationMinutes: 20, action: 'Complete Workshop 2 calculating usable subnet IPs, `6x` visibility timeouts, and parallel SLAs.' },
        { order: 2, id: 'drill', label: '20-item resilience & failover drill', durationMinutes: 30, action: 'Solve 20 hybrid networking, decoupling, HA database, and DR trade-off items.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'saa-session-07',
      title: 'Storage IOPS/Throughput (`gp3`, `io2`, `FSx`) & Elastic Compute Placement Sprint',
      sessionType: 'Storage & compute performance sprint',
      durationMinutes: 45,
      domainId: 'saa-d3-performance',
      purpose: 'Differentiate S3/EFS/FSx Lustre/FSx Windows, `gp3` vs `io2 Block Express` vs Instance Store, and Cluster/Spread/Partition placement.',
      itemIds: items.filter((it) => ['SAA3.1', 'SAA3.2', 'SAA3.3'].includes(it.topicIds[0])).slice(0, 20).map((it) => it.id),
      steps: [
        { order: 1, id: 'qr', label: 'Storage & compute matrix review', durationMinutes: 12, action: 'Review Quick Reference 3 and Playbook 4 protocol/IOPS decision rules.' },
        { order: 2, id: 'drill', label: '20-item storage & compute sizing set', durationMinutes: 33, action: 'Complete 20 storage throughput, EBS Multi-Attach, Placement Group, and Lambda concurrency scenarios.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'saa-session-08',
      title: 'DynamoDB RCU/WCU, DAX vs ElastiCache, Global Accelerator & Kinesis Lab',
      sessionType: 'Caching, edge & streaming lab',
      durationMinutes: 50,
      domainId: 'saa-d3-performance',
      purpose: 'Master DynamoDB capacity math, DAX vs Redis/Valkey, Athena Parquet optimization, Global Accelerator vs CloudFront, and Kinesis shard math.',
      itemIds: items.filter((it) => ['SAA3.4', 'SAA3.5'].includes(it.topicIds[0])).slice(0, 18).map((it) => it.id),
      steps: [
        { order: 1, id: 'ws', label: 'Performance Sizing & Edge Workshop', durationMinutes: 20, action: 'Complete Workshop 3 computing exact DynamoDB RCUs/WCUs and Kinesis shards.' },
        { order: 2, id: 'drill', label: '18-item caching, analytics & edge drill', durationMinutes: 30, action: 'Solve 18 DAX/ElastiCache, Athena/Redshift, CloudFront/Global Accelerator, and Kinesis/Firehose scenarios.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'saa-session-09',
      title: 'Cloud FinOps TCO Lab: S3 Tiering, Savings Plans, Aurora I/O & Free Endpoints',
      sessionType: 'Cost optimization & FinOps lab',
      durationMinutes: 45,
      domainId: 'saa-d4-cost',
      purpose: 'Eliminate NAT Gateway transfer waste, optimize S3 storage classes, blend Compute Savings Plans + Spot, and govern multi-account budgets.',
      itemIds: items.filter((it) => ['SAA4.1', 'SAA4.2', 'SAA4.3', 'SAA4.4', 'SAA4.5'].includes(it.topicIds[0])).slice(0, 20).map((it) => it.id),
      steps: [
        { order: 1, id: 'ws', label: 'Cloud FinOps TCO Audit Workshop', durationMinutes: 18, action: 'Complete Workshop 4 quantifying `$7,660+/month` in endpoint, Aurora I/O, and Glacier Deep Archive savings.' },
        { order: 2, id: 'drill', label: '20-item FinOps & governance drill', durationMinutes: 27, action: 'Solve 20 storage lifecycle, Savings Plan/Spot, DynamoDB TTL, VPC Endpoint, and AWS Budgets scenarios.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'saa-session-10',
      title: 'Full 65-Item Timed SAA-C03 Architecture Simulation (130 Minutes)',
      sessionType: 'Full exam-length pacing rehearsal',
      durationMinutes: 130,
      domainId: 'saa-d1-secure',
      purpose: 'Rehearse official 65-question / 130-minute SAA-C03 pacing (~2 minutes per scenario) proportionally weighted across Secure (30%), Resilient (26%), High-Performing (24%), and Cost-Optimized (20%).',
      itemIds: items.filter((_, i) => i % 4 === 0).slice(0, 65).map((it) => it.id),
      steps: [
        { order: 1, id: 'sim', label: '65-item mixed SAA-C03 architecture block', durationMinutes: 110, action: 'Complete 65 scenario items across all 4 SAA-C03 domains at ~1.7 min/item.' },
        { order: 2, id: 'debrief', label: 'Trade-off & playbook debrief', durationMinutes: 20, action: 'Map any missed items to Playbooks 1–6 and verify why rival AWS services were ruled out.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
  ];

  const spacedReviewPlans = SAA_DOMAINS.map((dom, idx) => ({
    id: `saa-spaced-${String(idx + 1).padStart(2, '0')}`,
    domainId: dom.id,
    title: `${dom.shortLabel} Spaced Retrieval Schedule`,
    diagnosticRouteId: topicDiagnosticRoutes[idx * 5]?.id || '',
    intervals: [
      { step: 1, hoursAfterInitial: 0, label: 'Day 0: Domain architecture lessons + 5-item diagnostic bank' },
      { step: 2, hoursAfterInitial: 24, label: 'Day 1: Domain flashcards + missed-service trade-off retry' },
      { step: 3, hoursAfterInitial: 72, label: 'Day 3: Domain architecture workshop + 15-item scenario drill' },
      { step: 4, hoursAfterInitial: 168, label: 'Day 7: Quick-reference formulas + timed 2-min/item pacing check' },
    ],
    unscored: true,
    releaseEligible: false,
  }));

  const unitReviewRoutes = SAA_DOMAINS.map((dom, idx) => {
    const chId = chapters[idx].id;
    const chItemIds = items.filter((i) => (i.chapterIds || []).includes(chId)).map((i) => i.id);
    return {
      id: `saa-unit-route-${String(idx + 1).padStart(2, '0')}`,
      unitNumber: dom.number,
      domainId: dom.id,
      chapterId: chId,
      title: `Domain ${dom.number} Consolidation: ${dom.shortLabel}`,
      purpose: `Consolidate "${dom.label}" across 5 lessons, 5 inline knowledge checks, and ${chItemIds.length} linked SAA-C03 scenarios.`,
      itemIds: chItemIds,
      unscored: true,
      releaseEligible: false,
    };
  });

  const foundationalIds = items.filter((i) => i.difficulty === 'foundational').slice(0, 60).map((i) => i.id);
  const moderateIds = items.filter((i) => i.difficulty === 'moderate').slice(0, 60).map((i) => i.id);
  const challengingIds = items.filter((i) => i.difficulty === 'challenging').slice(0, 60).map((i) => i.id);

  const reviewLadders = [
    {
      id: 'saa-ladder-foundation',
      stage: 'foundation',
      title: 'Ladder 1: Core IAM/VPC Security, Subnet Math, Multi-AZ Basics & Storage Classes',
      description: 'Build rock-solid accuracy on IAM Roles vs keys, SG vs NACL, `-5` subnet CIDR math, RDS Multi-AZ vs Read Replicas, S3/EBS fundamentals, and Gateway Endpoints.',
      itemIds: foundationalIds.length >= 20 ? foundationalIds : items.slice(0, 60).map((i) => i.id),
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'saa-ladder-depth',
      stage: 'depth',
      title: 'Ladder 2: Multi-Account SCP/KMS, Event Decoupling, Caching/FSx & Savings Plans',
      description: 'Connect Organizations SCP/Permission Boundary intersections, CloudFront OAC, SNS/SQS/Step Functions, FSx Lustre/Windows, DAX/ElastiCache, and Compute Savings Plans.',
      itemIds: moderateIds.length >= 20 ? moderateIds : items.slice(60, 120).map((i) => i.id),
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'saa-ladder-transfer',
      stage: 'transfer',
      title: 'Ladder 3: Multi-Constraint Hybrid DR, Capacity Sizing Math & FinOps Break-Evens',
      description: 'Solve 720+ Associate-level multi-constraint trade-offs combining Direct Connect/TGW encryption, RPO/RTO DR selection, DynamoDB/Kinesis/EBS sizing math, and Aurora I/O-Optimized TCO.',
      itemIds: challengingIds.length >= 20 ? challengingIds : items.slice(-60).map((i) => i.id),
      unscored: true,
      releaseEligible: false,
    },
  ];

  // 3 balanced timed practice forms (100 items each covering all 4 SAA-C03 domains = 300 total)
  const practiceForms = [0, 1, 2].map((formIdx) => {
    const formItems = [];
    for (let i = formIdx; i < items.length; i += 3) formItems.push(items[i].id);
    return {
      id: `saa-form-${formIdx + 1}`,
      title: `AWS SAA-C03 Solutions Architect Independent Practice Form ${formIdx + 1}`,
      description: `Unofficial ${formItems.length}-question balanced four-domain SAA-C03 architecture sampler (30% Secure, 26% Resilient, 24% High-Performing, 20% Cost-Optimized) for timed pacing practice only; does not predict official 100–1000 AWS scaled scores (720 passing standard).`,
      estimatedMinutes: 130,
      itemIds: formItems,
      unscored: true,
      officialItem: false,
      scorePrediction: false,
      releaseEligible: false,
    };
  });

  return {
    topicDiagnosticRoutes,
    studySessionPlans,
    spacedReviewPlans,
    unitReviewRoutes,
    reviewLadders,
    practiceForms,
  };
}

module.exports = {
  buildQuickReferenceCards,
  buildGlossary,
  buildMisconceptions,
  buildSaaWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
};
