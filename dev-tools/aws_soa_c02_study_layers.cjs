'use strict';

// Study Layers for AWS Certified SysOps Administrator — Associate (SOA-C02)
// (`aws-soa-c02-foundation-pilot`):
// 4 quickReference, 30 glossary, 6 playbooks, 4 unique unscored AWS SOA-C02 workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { SOA_UNITS, SOA_TOPICS } = require('./aws_soa_c02_blueprint.cjs');

function buildSoaStudyLayers({ items, chapters }) {
  const byTopic = (tid) => items.filter((it) => it.topicId === tid).map((it) => it.id);

  const quickReference = [
    {
      id: 'soa-qr-01',
      unitId: SOA_UNITS[0].id,
      title: 'D1 Quick Reference: CloudWatch Retention/Alarms, CloudTrail Integrity, AWS Config & Synthetics',
      formulas: [
        'CloudWatch Retention Tiers: <60s (1s High-Res) = 3 hours  |  60s (1m) = 15 days  |  300s (5m) = 63 days  |  3600s (1h) = 455 days',
        'CloudWatch Alarm Window: Total Evaluation Window = EvaluationPeriods (N) x PeriodSeconds  |  Fires when Breaches >= DatapointsToAlarm (M <= N)',
        'EC2 Status Check Recovery: StatusCheckFailed_System (AWS Host) -> EC2 Recover  |  StatusCheckFailed_Instance (Guest OS) -> EC2 Reboot',
        'High-Resolution Volume: 1-second custom metric emits 3,600 datapoints/hour  |  Detailed Monitoring = 1m (5x frequency of 5m Basic)',
      ],
      decisionRules: [
        'Install the Unified CloudWatch Agent with an IAM instance profile to capture guest OS memory, swap, disk free space, and application logs (Detailed Monitoring only shortens hypervisor intervals).',
        'Enable CloudTrail Organization Trails with Log File Integrity Validation (SHA-256 digests) and explicit S3 Data Events when object-level GetObject/PutObject auditing is required; route instant reactions via EventBridge.',
        'Use AWS Config + Conformance Packs + SSM Automation documents for continuous state compliance and auto-remediation; use VPC Flow Logs for L3/L4 ACCEPT/REJECT tracing and Synthetics Canaries for external probes.',
      ],
      cautions: [
        'Never leave sparse error-count CloudWatch alarms with TreatMissingData=breaching—use notBreaching to stop overnight false alarms.',
        'VPC Flow Logs never capture packet payloads, Route 53 Amazon DNS (169.254.169.253), or EC2 Instance Metadata (169.254.169.254) traffic.',
      ],
    },
    {
      id: 'soa-qr-02',
      unitId: SOA_UNITS[1].id,
      title: 'D2 Quick Reference: Auto Scaling Math, ELB Health/Draining, Database HA, Route 53 & AWS Backup DR',
      formulas: [
        'ASG Target-Tracking Capacity: Desired = clamp(ceil(CurrentInstances x ObservedMetric / TargetMetric), Min, Max)',
        'Route 53 Weighted Traffic Split: Share_i % = (Weight_i / Sum(AllWeights)) x 100%  (Setting Weight = 0 stops traffic cleanly)',
        'Composite SLA Availability: Parallel = (1 - (1 - a)^k) x 100%  |  Series = (a1 x a2 x ... x an) x 100%',
        'Monthly Downtime Budget (30-day month = 43,200 min): 99.9% = 43.2 min  |  99.95% = 21.6 min  |  99.99% = 4.32 min',
      ],
      decisionRules: [
        'Switch ASG HealthCheckType to ELB for web/app tiers, use Warm Pools to speed up slow-booting AMIs, and attach Terminating Lifecycle Hooks to archive logs before scale-in.',
        'Use ALB for L7/WAF/X-Forwarded-For, NLB for L4 Static IP/PrivateLink (enable Cross-Zone LB explicitly if AZ targets are uneven), GWLB for inline virtual firewalls, and Deregistration Delay for zero-drop drains.',
        'Separate RDS Multi-AZ (synchronous HA + auto DNS flip) from Read Replicas (async read offload); monitor private VPC endpoints in Route 53 via CloudWatch Alarm health checks; protect backups with AWS Backup Vault Lock Compliance Mode.',
      ],
      cautions: [
        'Intermittent ALB HTTP 502 errors frequently stem from a backend HTTP keep-alive timeout set lower than the ALB idle timeout (default 60s).',
        'DNS RFC rules prohibit CNAME records at the zone apex (example.com)—always use a Route 53 Alias record instead.',
      ],
    },
    {
      id: 'soa-qr-03',
      unitId: SOA_UNITS[2].id,
      title: 'D3 Quick Reference: CloudFormation, Systems Manager, EBS gp3/io2, S3 Lifecycle & VPC Networking',
      formulas: [
        'AWS VPC Usable Subnet IPs: Usable = 2^(32 - prefix) - 5  (/24 = 251  |  /25 = 123  |  /26 = 59  |  /27 = 27  |  /28 = 11)',
        'EBS gp3 Baseline & Caps: 3,000 IOPS / 125 MB/s included at any size  |  Max 16,000 IOPS (500 IOPS/GiB) & 1,000 MB/s (0.25 MB/s per IOPS)',
        'EBS io2 Scaling: Standard io2 = 500 IOPS/GiB up to 64,000 IOPS  |  io2 Block Express = 1,000 IOPS/GiB up to 256,000 IOPS',
        'S3 Lifecycle Minimum Billing Floors: Standard-IA / OneZone-IA = 30 days (128 KB min)  |  Glacier IR/Flex = 90 days  |  Deep Archive = 180 days',
      ],
      decisionRules: [
        'Preview destructive CloudFormation updates with Change Sets, catch console edits with Drift Detection, preserve databases with DeletionPolicy Retain/Snapshot, and synchronize EC2 bootstrap with cfn-init + cfn-signal + CreationPolicy.',
        'Replace SSH bastions with SSM Session Manager (Agent + AmazonSSMManagedInstanceCore + 3 Interface Endpoints: ssm, ssmmessages, ec2messages in isolated subnets); run OS updates via Patch Manager Maintenance Windows.',
        'Divert private-subnet S3/DynamoDB traffic off paid NAT Gateways with free Gateway VPC Endpoints; use Transit Gateway for transitive multi-VPC routing and VPC Reachability Analyzer for static hop-by-hop diagnostics.',
      ],
      cautions: [
        'After enlarging an EBS volume with Elastic Volumes, you MUST extend the OS partition and filesystem (growpart + xfs_growfs / resize2fs) before the OS sees the extra capacity.',
        'Enabling S3 CRR/SRR only replicates newly uploaded objects going forward—run S3 Batch Replication to backfill existing objects, and always configure AbortIncompleteMultipartUpload.',
      ],
    },
    {
      id: 'soa-qr-04',
      unitId: SOA_UNITS[3].id,
      title: 'D4 Quick Reference: IAM/SCP, KMS/Bucket Keys/ACM, GuardDuty/WAF, FinOps Break-Even & CloudFront OAC',
      formulas: [
        'Savings Plans / RI Break-Even Utilization %: BreakEven % = (DiscountedHourly / OnDemandHourly) x 100%  (Monthly hours = 730 x Utilization)',
        'S3 SSE-KMS Bucket Keys Reduction: Cuts direct S3 -> KMS cryptographic API calls and request fees by up to 99%',
        'IAM Effective Permissions (Member Account): Effective = (SCP ∩ PermissionBoundary ∩ IdentityPolicy) minus ANY Explicit Deny',
        'Spot Interruption & ACM Lead Times: Spot Interruption Warning = 2 minutes  |  ACM Managed Auto-Renewal Window = 60 days before expiry',
      ],
      decisionRules: [
        'Remember SCPs cap member accounts ONLY (never the management account, never grant permissions alone); enforce safe developer role creation via IAM Permission Boundaries and human SSO via IAM Identity Center.',
        'Require KMS Key Policy delegation for IAM access and Customer Managed Keys for cross-account encrypted shares; use Secrets Manager for native RDS auto-rotation and ACM DNS Validation for automatic TLS renewal.',
        'Match security tools cleanly: GuardDuty (threats), Inspector (CVEs), Macie (S3 PII), Security Hub (ASFF dashboard), WAF (L7 HTTP), Shield Advanced (24/7 SRT + DDoS cost credit), Artifact (AWS SOC/ISO reports); use Budgets Actions for spend enforcement and CloudFront OAC for private SSE-KMS S3 origins.',
      ],
      cautions: [
        'AWS Organizations Tag Policies standardize tag keys and values when applied, but do NOT block untagged launches unless paired with an SCP or IAM condition (aws:RequestTag).',
        'Forwarding all HTTP headers or cookies in a CloudFront Cache Policy destroys Cache Hit Ratio and floods the origin with cache misses.',
      ],
    },
  ];

  const glossary = [
    { term: 'Unified CloudWatch Agent', definition: 'Installable host agent collecting guest OS memory, swap, disk free space, and application logs from EC2 and on-premises servers into Amazon CloudWatch.', unitId: SOA_UNITS[0].id },
    { term: 'High-Resolution Custom Metrics (1s)', definition: 'CloudWatch custom metrics stored at sub-minute granularity down to 1 second, retained at raw resolution for 3 hours before rolling up to 1m, 5m, and 1h tiers.', unitId: SOA_UNITS[0].id },
    { term: 'CloudWatch Composite Alarm', definition: 'Parent alarm evaluating Boolean AND/OR/NOT logic across multiple child alarms to suppress alert storms and notify only on correlated multi-signal failures.', unitId: SOA_UNITS[0].id },
    { term: 'EC2 Status Check Recovery vs. Reboot', definition: 'Automated alarm actions migrating an instance onto healthy AWS host hardware on StatusCheckFailed_System (Recover) versus restarting a frozen OS on StatusCheckFailed_Instance (Reboot).', unitId: SOA_UNITS[0].id },
    { term: 'CloudTrail Log File Integrity Validation', definition: 'Tamper-detection feature publishing RSA-signed hourly SHA-256 digest files to verify delivered CloudTrail API logs were never modified or deleted.', unitId: SOA_UNITS[0].id },
    { term: 'CloudTrail Data Events (S3 / Lambda)', definition: 'Opt-in high-volume object-level S3 API logs (GetObject/PutObject/DeleteObject) and Lambda Invoke logs not captured by default Management Event trails.', unitId: SOA_UNITS[0].id },
    { term: 'AWS Config Conformance Pack & Auto-Remediation', definition: 'Deployable multi-account compliance template bundling AWS Config rules with SSM Automation runbooks to detect and automatically fix configuration drift.', unitId: SOA_UNITS[0].id },
    { term: 'VPC Flow Logs & CloudWatch Synthetics Canaries', definition: 'Flow Logs record L3/L4 ACCEPT/REJECT network metadata without packet payloads; Synthetics Canaries run scheduled headless probes testing external URLs and APIs.', unitId: SOA_UNITS[0].id },
    { term: 'EC2 Auto Scaling Warm Pool', definition: 'Pool of pre-initialized EC2 instances held in Stopped or Hibernated state so slow-booting workloads scale out into service within seconds.', unitId: SOA_UNITS[1].id },
    { term: 'Auto Scaling Lifecycle Hooks', definition: 'Event-driven pauses during instance launch (Pending:Wait) or termination (Terminating:Wait) enabling custom bootstrap setup or log archival before state completion.', unitId: SOA_UNITS[1].id },
    { term: 'ELB Deregistration Delay (Connection Draining)', definition: 'Target group timer (default 300s) halting new requests to a draining target while permitting active in-flight requests to complete gracefully.', unitId: SOA_UNITS[1].id },
    { term: 'Cross-Zone Load Balancing', definition: 'ELB setting distributing requests evenly across all registered targets in enabled AZs; ON by default for ALB, OFF by default for NLB and GWLB.', unitId: SOA_UNITS[1].id },
    { term: 'RDS Multi-AZ vs. Read Replicas', definition: 'Multi-AZ uses synchronous replication and automatic DNS failover for high availability; Read Replicas use asynchronous replication to offload read-heavy queries.', unitId: SOA_UNITS[1].id },
    { term: 'Aurora Global Database & DynamoDB Global Tables', definition: 'Aurora Global DB delivers sub-second cross-Region relational storage replication; DynamoDB Global Tables provide multi-Region active-active NoSQL writes.', unitId: SOA_UNITS[1].id },
    { term: 'Route 53 Alias Record', definition: 'AWS-native DNS record mapping a zone apex (example.com) or subdomain directly to AWS targets like ALB or CloudFront with zero query charges.', unitId: SOA_UNITS[1].id },
    { term: 'AWS Backup Vault Lock (Compliance Mode)', definition: 'WORM immutability control locking backup recovery points after a grace period so not even the AWS account root user can delete or shorten retention.', unitId: SOA_UNITS[1].id },
    { term: 'Pilot Light vs. Warm Standby DR', definition: 'Pilot Light replicates core data continuously while keeping app servers off until failover; Warm Standby runs a scaled-down live stack ready to scale up rapidly.', unitId: SOA_UNITS[1].id },
    { term: 'CloudFormation StackSets, Change Sets & Drift', definition: 'StackSets deploy across accounts/Regions, Change Sets preview updates/replacements before execution, and Drift Detection flags manual out-of-band console edits.', unitId: SOA_UNITS[2].id },
    { term: 'CloudFormation DeletionPolicy & cfn-signal', definition: 'DeletionPolicy Retain/Snapshot protects stateful data on stack delete; cfn-signal paired with CreationPolicy verifies EC2 bootstrap completion.', unitId: SOA_UNITS[2].id },
    { term: 'SSM Session Manager & Patch Manager', definition: 'Session Manager grants audited port-443 shells with zero SSH bastions; Patch Manager automates OS compliance baselines inside Maintenance Windows.', unitId: SOA_UNITS[2].id },
    { term: 'EBS gp3, io2 Block Express & Fast Snapshot Restore', definition: 'gp3 decouples IOPS/throughput above 3,000/125 baseline; io2 Block Express scales to 256,000 IOPS; FSR pre-warms snapshots for instant full performance.', unitId: SOA_UNITS[2].id },
    { term: 'S3 Batch Replication & Object Lock Compliance', definition: 'Batch Replication backfills pre-existing objects not copied by CRR; Object Lock Compliance Mode enforces unbreakable WORM retention against all principals including root.', unitId: SOA_UNITS[2].id },
    { term: 'Gateway vs. Interface VPC Endpoints', definition: 'Free route-table Gateway Endpoints serve S3 and DynamoDB privately; PrivateLink Interface Endpoints provision subnet ENIs for SSM, KMS, CloudWatch, and other services.', unitId: SOA_UNITS[2].id },
    { term: 'AWS Transit Gateway & VPC Reachability Analyzer', definition: 'Transit Gateway acts as a transitive regional hub replacing peering meshes; Reachability Analyzer statically diagnoses SG, NACL, and route-table path blocks.', unitId: SOA_UNITS[2].id },
    { term: 'Organizations SCP vs. IAM Permission Boundary', definition: 'SCPs enforce account-level guardrails on member accounts only (never granting access); Permission Boundaries cap maximum permissions on individual delegated IAM entities.', unitId: SOA_UNITS[3].id },
    { term: 'AWS KMS Key Policy & S3 Bucket Keys', definition: 'KMS Key Policies govern CMK access and IAM delegation; S3 Bucket Keys derive short-lived bucket keys cutting SSE-KMS API calls and costs by up to 99%.', unitId: SOA_UNITS[3].id },
    { term: 'AWS Secrets Manager vs. ACM DNS Validation', definition: 'Secrets Manager natively auto-rotates RDS/database credentials via Lambda; ACM auto-renews public TLS certificates validated via Route 53 CNAME records.', unitId: SOA_UNITS[3].id },
    { term: 'GuardDuty, Inspector, Macie & Security Hub', definition: 'GuardDuty detects threats, Inspector scans CVEs/reachability, Macie discovers S3 PII, and Security Hub aggregates findings in ASFF across an Organization.', unitId: SOA_UNITS[3].id },
    { term: 'AWS Budgets Actions & Cost and Usage Reports (CUR)', definition: 'Budgets Actions trigger automated IAM/EC2 responses on spend thresholds; CUR writes hourly line-item billing datasets to S3 for Athena/QuickSight analysis.', unitId: SOA_UNITS[3].id },
    { term: 'S3 Intelligent-Tiering & CloudFront OAC', definition: 'Intelligent-Tiering auto-optimizes unpredictable S3 access with zero retrieval fees; CloudFront OAC secures private S3 origins with SigV4 and SSE-KMS support.', unitId: SOA_UNITS[3].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'soa-pb-01',
      unitId: SOA_UNITS[0].id,
      title: 'Separating Detailed Monitoring from Unified Agent, EC2 Recover vs. Reboot & CloudTrail Data Events',
      misconception: 'Enabling Detailed Monitoring to capture OS RAM, using EC2 Recover on guest OS hangs, or assuming default CloudTrail logs S3 GetObject calls.',
      remediationSteps: [
        'Deploy the Unified CloudWatch Agent with an IAM role for guest OS memory, swap, and disk space; remember high-res 1s custom metrics retain raw precision for exactly 3 hours.',
        'Bind EC2 Recover to StatusCheckFailed_System (AWS host hardware fault) and EC2 Reboot to StatusCheckFailed_Instance (guest OS freeze); set TreatMissingData=notBreaching on sparse error alarms.',
        'Enable CloudTrail Organization Trails with Log File Integrity Validation (SHA-256) plus opt-in S3 Data Events for object audits, and pair AWS Config rules with SSM Automation for zero-touch drift remediation.',
      ],
      practiceItemIds: [...byTopic('1.1').slice(0, 2), ...byTopic('1.2').slice(0, 2), ...byTopic('1.3').slice(0, 1), ...byTopic('1.4').slice(0, 1)],
    },
    {
      id: 'soa-pb-02',
      unitId: SOA_UNITS[1].id,
      title: 'Fixing ASG ELB Health Checks, NLB Cross-Zone Defaults & ALB 502/504 Root Causes',
      misconception: 'Leaving ASGs on EC2-only health checks, assuming NLB enables Cross-Zone Load Balancing by default, or confusing ALB 502 keep-alive resets with 504 backend timeouts.',
      remediationSteps: [
        'Switch web-tier ASGs to ELB health checks with an appropriate HealthCheckGracePeriod, calculate Target Tracking capacity with ceil(Current * Observed / Target), and use Terminating Lifecycle Hooks for log archival.',
        'Keep backend web-server HTTP keep-alive timeouts strictly HIGHER than the ALB idle timeout (default 60s) to stop intermittent 502 errors, and enable Cross-Zone Load Balancing explicitly on NLB when AZ target counts differ.',
        'Use Deregistration Delay to drain active requests gracefully during deployments and reserve AWS WAF attachments strictly for Layer 7 resources (ALB, CloudFront, API Gateway)—never NLB.',
      ],
      practiceItemIds: [...byTopic('2.1').slice(0, 3), ...byTopic('2.2').slice(0, 3)],
    },
    {
      id: 'soa-pb-03',
      unitId: SOA_UNITS[1].id,
      title: 'Untangling RDS Multi-AZ vs. Read Replicas, Route 53 Private Checks & Pilot Light vs. Warm Standby',
      misconception: 'Routing read queries to a standard RDS Multi-AZ standby, pointing Route 53 HTTP checks at private RFC 1918 IPs, or blurring Pilot Light with Warm Standby.',
      remediationSteps: [
        'Match relational patterns precisely: RDS Multi-AZ delivers synchronous HA + auto DNS flip (non-readable DB Instance standby), whereas Read Replicas deliver async read scaling and Aurora Global DB provides <1s cross-Region replication.',
        'Always use Route 53 Alias records at the zone apex (never CNAME), monitor private VPC targets through a Route 53 Health Check watching a CloudWatch Alarm, and distinguish Latency (lowest RTT) from Geolocation (compliance).',
        'Lock ransomware-proof backups with AWS Backup Vault Lock in Compliance Mode, separate Pilot Light (compute off) from Warm Standby (scaled-down live stack), and recall 99.9% = 43.2m vs. 99.99% = 4.32m monthly downtime.',
      ],
      practiceItemIds: [...byTopic('2.3').slice(0, 2), ...byTopic('2.4').slice(0, 2), ...byTopic('2.5').slice(0, 2)],
    },
    {
      id: 'soa-pb-04',
      unitId: SOA_UNITS[2].id,
      title: 'Mastering CloudFormation Drift/DeletionPolicy, Air-Gapped SSM Endpoints & EBS Elastic Volume Resizing',
      misconception: 'Expecting Drift Detection to auto-revert manual edits, opening SSH port 22 for Session Manager, or forgetting OS filesystem expansion after EBS Elastic Volumes resize.',
      remediationSteps: [
        'Use Change Sets before stack updates, protect stateful RDS/S3 resources with DeletionPolicy Retain/Snapshot plus Termination Protection, and remember Drift Detection reports drift without auto-reverting it.',
        'Verify all three SSM prerequisites in isolated private subnets: SSM Agent, AmazonSSMManagedInstanceCore IAM role, and the three Interface Endpoints (ssm, ssmmessages, ec2messages) over outbound port 443.',
        'Scale EBS gp3 IOPS (up to 16,000) and throughput (up to 1,000 MB/s) independently of GiB, run OS growpart/xfs_growfs after online volume expansion, and use Fast Snapshot Restore to eliminate snapshot cold-read lag.',
      ],
      practiceItemIds: [...byTopic('3.1').slice(0, 2), ...byTopic('3.2').slice(0, 2), ...byTopic('3.3').slice(0, 2)],
    },
    {
      id: 'soa-pb-05',
      unitId: SOA_UNITS[2].id,
      title: 'Eliminating S3 CRR Backfill Gaps, Lifecycle Early-Delete Penalties & VPC Subnet/Endpoint Errors',
      misconception: 'Expecting S3 CRR to copy existing objects retroactively, moving tiny files into Standard-IA, subtracting only 2 IPs per AWS subnet, or using Gateway Endpoints for SSM/KMS.',
      remediationSteps: [
        'Pair S3 CRR with S3 Batch Replication to backfill pre-existing objects, enforce 30/90/180-day storage floors (and 128 KB minimum for IA), configure AbortIncompleteMultipartUpload, and use Object Lock Compliance Mode for WORM.',
        'Calculate AWS VPC usable IPs as 2^(32 - prefix) - 5 (/24 = 251, /26 = 59, /28 = 11), add stateless NACL ephemeral return rules (1024-65535), and use VPC Reachability Analyzer for static path tracing.',
        'Use free Gateway VPC Endpoints strictly for S3 and DynamoDB (bypassing NAT Gateway GB charges), Interface Endpoints (PrivateLink) for SSM/KMS/CloudWatch, and Transit Gateway for transitive multi-VPC hubs.',
      ],
      practiceItemIds: [...byTopic('3.4').slice(0, 3), ...byTopic('3.5').slice(0, 3)],
    },
    {
      id: 'soa-pb-06',
      unitId: SOA_UNITS[3].id,
      title: 'Closing SCP/KMS Policy Traps, Security Service Mix-Ups, Break-Even SP Math & CloudFront OAC/Tag Rules',
      misconception: 'Assuming SCPs restrict the management account, sharing default aws/ebs keys cross-account, buying 24/7 RIs below break-even utilization, or expecting Tag Policies alone to block untagged launches.',
      remediationSteps: [
        'Keep IAM evaluation sharp: Explicit Deny always wins; SCPs cap member accounts only (never grant alone); use Permission Boundaries for safe role delegation and KMS Key Policies + Customer Managed Keys for cross-account shares.',
        'Enable S3 Bucket Keys to cut SSE-KMS API costs up to 99%, use ACM DNS Validation for auto-renewal, and map GuardDuty (threats), Inspector (CVEs), Macie (S3 PII), Security Hub (ASFF), WAF (L7), and Shield Advanced (SRT).',
        'Verify Savings Plans break-even utilization (Discounted/On-Demand x 100%) before committing, enforce spend limits with AWS Budgets Actions, protect SSE-KMS S3 behind CloudFront OAC, and pair Tag Policies with SCP aws:RequestTag conditions.',
      ],
      practiceItemIds: [...byTopic('4.1').slice(0, 1), ...byTopic('4.2').slice(0, 2), ...byTopic('4.3').slice(0, 1), ...byTopic('4.4').slice(0, 1), ...byTopic('4.5').slice(0, 1)],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'soa-ws-01-observability-cloudtrail-config-remediation',
      title: 'Workshop 1: Unified CloudWatch Telemetry, M-of-N Alarms, CloudTrail Data Integrity & AWS Config Auto-Remediation',
      chapterId: 'soa-ch-01',
      unitId: SOA_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'You operate a 40-instance Linux e-commerce tier in AWS: (1) Detailed Monitoring (1-minute) is enabled, yet operations received no alert before three instances crashed from RAM exhaustion and wants `1-second` checkout-latency telemetry retained for 15 days—diagnose both gaps and state exact CloudWatch retention tiers; (2) configure an alarm firing on `3 of 5` one-minute breaches (`total window?`), eliminate false overnight alerts on a sparse HTTP-500 metric, suppress duplicate CPU+Latency pages, and specify the exact EC2 automated action for `StatusCheckFailed_System` vs. `StatusCheckFailed_Instance`; (3) security needs cryptographic proof that Organization CloudTrail logs were never tampered with AND needs to see who downloaded a sensitive S3 CSV last week; and (4) automate removal of any `0.0.0.0/0` TCP/22 rule added via the console plus external 24/7 checkout probing.',
      stimulus: 'Unified CW Agent (RAM) + 1s retention=3h (1m=15d, 5m=63d, 1h=455d) | 3-of-5x60s=300s + notBreaching + Composite + Recover/Reboot | Org Trail + Integrity Validation + S3 Data Events | Config restricted-ssh + SSM Automation + Synthetics Canary.',
      taskParts: [
        'Explain why Detailed Monitoring missed OS RAM exhaustion, specify Unified CloudWatch Agent prerequisites, and state all four CloudWatch metric retention tiers.',
        'Calculate the `3-of-5` 60-second alarm evaluation window, fix sparse-metric false paging, combine correlated alarms, and contrast EC2 `Recover` vs. `Reboot` status-check actions.',
        'Specify CloudTrail Organization Trail tamper verification and S3 object auditing, then design AWS Config + SSM Automation auto-remediation and external Synthetics Canary monitoring.',
      ],
      planningFrame: [
        { step: '1. Agent & Retention Tiers', guidance: 'Explain that EC2 hypervisor Detailed Monitoring only shrinks CPU/Network/DiskIO polling to 1 minute and NEVER sees guest OS memory. Deploy the **Unified CloudWatch Agent** with an IAM role (`CloudWatchAgentServerPolicy`) to collect `mem_used_percent` and stream logs. Clarify CloudWatch retention: **`1s` high-res = `3 hours`**, **`1m` = `15 days`**, **`5m` = `63 days`**, **`1h` = `455 days`**—so `1s` raw data cannot stay at 1s precision for 15 days.' },
        { step: '2. Alarm Hygiene & EC2 Actions', guidance: 'A `3 of 5` alarm at `60s` evaluates a **`300-second` (5-minute)** rolling window and triggers on 3 breaching minutes. Set `TreatMissingData = notBreaching` on the sparse HTTP-500 alarm to stop false overnight pages, and wrap CPU + Latency alarms inside a **CloudWatch Composite Alarm** (`AND` logic). Attach **EC2 `Recover`** to `StatusCheckFailed_System` (migrates off failed AWS hardware keeping instance ID/IPs/EBS) and **EC2 `Reboot`** to `StatusCheckFailed_Instance` (restarts frozen guest OS).' },
        { step: '3. CloudTrail, Config & Canaries', guidance: 'Enable an **Organization Trail** with **Log File Integrity Validation** (RSA-signed hourly **SHA-256 digest files** verified via `aws cloudtrail validate-logs`) AND explicitly enable **CloudTrail S3 Data Events** to log `s3:GetObject` calls. Attach the **AWS Config** managed rule `restricted-ssh` with **Auto-Remediation** invoking `AWS-DisablePublicAccessForSecurityGroup` (SSM Automation) to strip `0.0.0.0/0:22` automatically, and deploy a **CloudWatch Synthetics Canary** to test external login/checkout URLs and TLS expiry every 5 minutes.' },
      ],
      sampleOutline: [
        'CloudWatch Telemetry & Retention Architecture: Install the Unified CloudWatch Agent with an IAM instance profile to expose OS memory/disk metrics, and plan around CloudWatch retention tiers (`<60s`: 3 hours, `1m`: 15 days, `5m`: 63 days, `1h`: 455 days).',
        'Precision Alerting & Automated Host Recovery: Configure a `3-of-5` 60-second (`300s` window) alarm, apply `TreatMissingData: notBreaching` on sparse error filters, consolidate child alerts via a Composite Alarm, and bind `Recover` to `StatusCheckFailed_System` versus `Reboot` to `StatusCheckFailed_Instance`.',
        'Tamper-Proof Auditing, Auto-Remediation & External Probing: Enforce an Organization CloudTrail with Log File Integrity Validation and explicit S3 Data Events, remediate open SSH automatically using AWS Config `restricted-ssh` + SSM Automation, and run CloudWatch Synthetics Canaries for continuous external endpoint validation.',
      ],
      commonPitfalls: [
        'Claiming Detailed Monitoring provides OS memory metrics or that 1-second custom metrics remain stored at 1-second granularity for 15 days.',
        'Binding EC2 Recover to `StatusCheckFailed_Instance` instead of `StatusCheckFailed_System`, or assuming default CloudTrail captures S3 `GetObject` downloads.',
      ],
      successCriteria: [
        'Unified CloudWatch Agent requirement and all four retention tiers (`3h / 15d / 63d / 455d`) are exact.',
        'Alarm window (`300s`), `notBreaching`, Composite Alarm, and `System -> Recover` vs. `Instance -> Reboot` are accurately specified.',
        'CloudTrail SHA-256 Log File Integrity Validation, S3 Data Events, AWS Config + SSM Automation remediation, and Synthetics Canaries are complete.',
      ],
    },
    {
      id: 'soa-ws-02-asg-elb-database-route53-dr',
      title: 'Workshop 2: ASG Scaling Math, ELB/NLB Troubleshooting, RDS HA vs. Replicas, Route 53 & AWS Backup DR',
      chapterId: 'soa-ch-02',
      unitId: SOA_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A SaaS payments tier experiences four reliability gaps during peak load: (1) an Auto Scaling Group (`Min=2`, `Max=12`, currently `4` instances) targeting `50%` CPU hits `80%` CPU—compute exact desired capacity, fix why crashed web daemons are not replaced, cut 8-minute boot latency, and archive logs before scale-in; (2) an ALB throws sporadic `HTTP 502` errors while an NLB serving 2 instances in AZ-a and 6 in AZ-b overloads AZ-a; (3) the primary RDS PostgreSQL database hits `95%` CPU from analytics queries even though Multi-AZ is enabled, while operations needs `99.99%` composite SLA (`monthly downtime?`) and `10%` canary routing via Route 53 (`weights 90 / 10`) plus health-checking a private subnet service; and (4) leadership requires ransomware-proof WORM backups and a 5-minute RTO / <1-minute RPO DR architecture.',
      stimulus: 'ASG ceil(4*80/50)=7 + ELB Health Checks + Warm Pool + Terminating Lifecycle Hook | ALB Keep-Alive > 60s + NLB Cross-Zone ON | RDS Read Replica + 99.99%=4.32m + Route 53 Weighted 10% + CW Alarm Health Check | AWS Backup Vault Lock Compliance + Warm Standby + Aurora Global.',
      taskParts: [
        'Compute exact ASG target-tracking desired capacity (`7`), enable ELB health checks, speed scale-out with Warm Pools, and preserve pre-termination logs via Lifecycle Hooks.',
        'Resolve ALB `HTTP 502` keep-alive mismatches, fix NLB cross-AZ load skew, and relieve RDS read CPU without conflating Multi-AZ with Read Replicas.',
        'Verify Route 53 weighted canary split (`10%`) and private-subnet CloudWatch Alarm health checks, compute `99.99%` monthly downtime (`4.32 min`), and select WORM backup and DR tier controls.',
      ],
      planningFrame: [
        { step: '1. ASG Math & Lifecycle Ops', guidance: 'Compute `ceil(4 × 80 / 50) = ceil(6.4) = 7` desired instances (within `Min=2`, `Max=12`). Switch ASG `HealthCheckType` from `EC2` to **`ELB`** so crashed app processes trigger automatic replacement. Add an **ASG Warm Pool** (`Stopped` pre-hydrated nodes) to slash 8-minute boot times, and attach an `EC2_INSTANCE_TERMINATING` **Lifecycle Hook** (`Terminating:Wait`) to upload logs to S3 before scale-in.' },
        { step: '2. ELB/NLB & RDS Scaling', guidance: 'Fix sporadic ALB `HTTP 502` errors by setting backend web-server HTTP keep-alive timeouts **higher than the ALB idle timeout (`60s` default)** and configuring **Deregistration Delay** for clean draining. Fix NLB AZ-a overload by explicitly enabling **Cross-Zone Load Balancing** (disabled by default on NLB). Because standard RDS **Multi-AZ** standbys do not serve reads, create an **RDS Read Replica** to offload BI analytics queries immediately.' },
        { step: '3. Route 53, SLA & WORM DR', guidance: 'Route 53 weights `90` and `10` send exactly `10 / 100 = 10%` to the canary (use an **Alias** record at the zone apex). Monitor the private subnet service by pointing a **Route 53 Health Check to a CloudWatch Alarm**. Over a 30-day (`43,200 min`) month, `99.99%` SLA allows **`4.32 minutes`** of downtime (`99.9%` = `43.2 min`). Protect backups with **AWS Backup Vault Lock in Compliance Mode** + Cross-Account Copy, and meet 5-min RTO / <1-min RPO via **Warm Standby** backed by **Aurora Global Database**.' },
      ],
      sampleOutline: [
        'Auto Scaling Capacity & Lifecycle Resilience: Scale from 4 to `7` instances (`ceil(4 * 80 / 50)`), switch `HealthCheckType` to `ELB`, deploy a Stopped Warm Pool to remove boot lag, and archive logs via a `Terminating:Wait` Lifecycle Hook.',
        'Load Balancer & Database Remediation: Raise backend keep-alive above the ALB 60s idle timeout to halt 502 resets, enable Cross-Zone Load Balancing on the NLB to balance asymmetric AZ targets, and deploy an RDS Read Replica to offload reporting reads from the Multi-AZ primary.',
        'DNS Canary Routing, SLA Budget & Ransomware-Proof DR: Split `10%` canary traffic with Route 53 Weighted records (`90/10`) and Alias apex mapping, evaluate private targets via CloudWatch Alarm Health Checks, budget `4.32 minutes/month` for `99.99%` SLA, enforce AWS Backup Vault Lock Compliance Mode, and operate Warm Standby with Aurora Global Database.',
      ],
      commonPitfalls: [
        'Flooring `6.4` to `6` instances instead of applying ceiling rounding (`7`), or assuming Multi-AZ standbys handle read-replica queries.',
        'Attempting to point a direct HTTP Route 53 Health Check at a private RFC 1918 subnet IP instead of monitoring a CloudWatch Alarm.',
      ],
      successCriteria: [
        'ASG desired capacity (`7`), ELB health checks, Warm Pools, and Terminating Lifecycle Hooks are exact.',
        'ALB keep-alive > idle timeout (`502` fix), NLB Cross-Zone Load Balancing, and RDS Read Replica distinction are verified.',
        'Route 53 `10%` split, CloudWatch Alarm private health check, `4.32 min` SLA downtime, Backup Vault Lock Compliance Mode, and Warm Standby are complete.',
      ],
    },
    {
      id: 'soa-ws-03-iac-ssm-ebs-s3-vpc-ops',
      title: 'Workshop 3: CloudFormation Safeguards, Air-Gapped SSM, EBS gp3 Math, S3 Lifecycle/WORM & VPC Networking',
      chapterId: 'soa-ch-03',
      unitId: SOA_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'You are standardizing cloud provisioning, storage, and networking across 30 AWS accounts: (1) a CloudFormation update unexpectedly replaced a production RDS database after someone edited a parameter manually—specify Change Sets, Drift Detection, DeletionPolicy, and `cfn-signal` controls; (2) 150 private-subnet Linux servers without internet access must drop SSH bastions and run automated Sunday patching via Systems Manager—list exact prerequisites and SSM services; (3) tune a `200 GiB` EBS `gp3` volume needing `10,000 IOPS` and `500 MB/s` (`billable extra IOPS/throughput?`), explain why `df -h` did not change after Elastic Volumes resize, and remove cold-read snapshot lag; and (4) calculate usable IPs in a `/26` subnet (`50 hosts?`), backfill 1M pre-existing objects under S3 CRR, compute the early-deletion penalty for deleting a Glacier Deep Archive object on day `60`, and eliminate `$4,000/month` in NAT Gateway S3 data transfer fees.',
      stimulus: 'Change Sets + Drift + DeletionPolicy Retain/Snapshot + cfn-signal | SSM Agent + Role + 3 Interface Endpoints + Session/Patch Mgr | gp3 extra 7000 IOPS & 375 MB/s + growpart/xfs_growfs + FSR | /26=59 usable + S3 Batch Repl + 120d penalty + Free S3 Gateway Endpoint.',
      taskParts: [
        'Prevent accidental CloudFormation replacements and manual drift surprises using Change Sets, Drift Detection, DeletionPolicy, StackSets, and `cfn-signal`.',
        'Architect air-gapped Systems Manager Session Manager and Patch Manager connectivity with exact IAM and Interface VPC Endpoint prerequisites.',
        'Compute exact EBS `gp3` billable extra IOPS (`7,000`) and throughput (`375 MB/s`), post-resize OS steps, Fast Snapshot Restore, `/26` usable IPs (`59`), S3 Batch Replication, Deep Archive day-60 penalty (`120 days`), and free S3 Gateway VPC Endpoint routing.',
      ],
      planningFrame: [
        { step: '1. CloudFormation & Air-Gapped SSM', guidance: 'Mandate **Change Sets** before updates (flags `Replacement: True`), run **Drift Detection** to catch manual edits, protect RDS with **`DeletionPolicy: Snapshot`/`Retain`** plus **Termination Protection**, deploy multi-account templates via **StackSets**, and gate EC2 boot with **`cfn-init` + `cfn-signal` + `CreationPolicy`**. For air-gapped SSM, verify **SSM Agent**, **`AmazonSSMManagedInstanceCore`** instance profile, and three **Interface VPC Endpoints** (`ssm`, `ssmmessages`, `ec2messages`); replace SSH with **Session Manager** and patch via **Patch Manager + Maintenance Windows**.' },
        { step: '2. EBS gp3 Provisioning & FSR', guidance: 'Every `gp3` volume includes **`3,000 IOPS`** and **`125 MB/s`** free baseline. Requesting `10,000 IOPS` and `500 MB/s` on `200 GiB` is valid (`200 × 500 = 100,000 >= 10,000` and `10,000 × 0.25 = 2,500 >= 500`) and bills **`7,000` extra IOPS** (`10,000 - 3,000`) plus **`375 MB/s` extra throughput** (`500 - 125`). After online **Elastic Volumes** growth, run **`growpart` + `xfs_growfs`/`resize2fs`** so the OS sees the space; enable **Fast Snapshot Restore (FSR)** to remove lazy-load latency.' },
        { step: '3. S3 Lifecycle & VPC Networking', guidance: 'A `/26` AWS subnet holds **`2^6 - 5 = 59` usable IPs** (sufficient for 50 hosts; `/27` yields only 27). Backfill the 1M pre-existing objects using **S3 Batch Replication** (CRR copies only new uploads), add **AbortIncompleteMultipartUpload** + **Object Lock Compliance Mode** for WORM, and note deleting a Glacier Deep Archive object on day `60` triggers **`180 - 60 = 120` penalty days**. Eliminate the `$4,000/month` NAT Gateway S3 bill by attaching a **free Gateway VPC Endpoint for S3** to private route tables, and diagnose route/NACL blocks with **VPC Reachability Analyzer**.' },
      ],
      sampleOutline: [
        'IaC & Hybrid Fleet Automation: Require CloudFormation Change Sets, Drift Detection, `DeletionPolicy: Snapshot/Retain`, StackSets, and `cfn-signal`; eliminate SSH bastions via SSM Session Manager and Patch Manager Maintenance Windows backed by `AmazonSSMManagedInstanceCore` and the `ssm`/`ssmmessages`/`ec2messages` Interface VPC Endpoints.',
        'Block Storage Performance Engineering: Provision `200 GiB gp3` independently (`7,000` billable extra IOPS, `375 MB/s` billable extra throughput), run OS `growpart` and `xfs_growfs`/`resize2fs` after Elastic Volumes expansion, and enable Fast Snapshot Restore to avoid cold-read degradation.',
        'Object Lifecycle & VPC Cost/Routing Controls: Size `/26` subnets for `59` usable IPs (`2^6 - 5`), run S3 Batch Replication for historical backfill, account for `120` early-deletion penalty days on day-60 Glacier Deep Archive deletion, and deploy a free Gateway VPC Endpoint for S3 alongside VPC Reachability Analyzer.',
      ],
      commonPitfalls: [
        'Calculating `/26` AWS subnet capacity as 62 usable IPs (forgetting AWS reserves 5 addresses per subnet) or creating an Interface Endpoint for S3 when a free Gateway Endpoint eliminates per-GB charges.',
        'Forgetting that `gp3` includes `3,000 IOPS` and `125 MB/s` baseline before calculating billable extras, or assuming SSM needs only one Interface Endpoint instead of all three.',
      ],
      successCriteria: [
        'CloudFormation Change Sets/Drift/DeletionPolicy and all three air-gapped SSM Interface Endpoints are exact.',
        'EBS `gp3` extras (`7,000 IOPS`, `375 MB/s`), OS filesystem extension, and Fast Snapshot Restore are verified.',
        '`/26` usable IPs (`59`), S3 Batch Replication, `120`-day Deep Archive penalty, and free S3 Gateway Endpoint are complete.',
      ],
    },
    {
      id: 'soa-ws-04-iam-kms-security-finops-cloudfront',
      title: 'Workshop 4: IAM/SCP Guardrails, KMS Bucket Keys, Threat Triage, Savings Plans Break-Even & CloudFront OAC',
      chapterId: 'soa-ch-04',
      unitId: SOA_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'As lead SysOps administrator for a regulated enterprise, resolve four security and FinOps issues: (1) developers need to create Lambda execution roles without escalating to `AdministratorAccess`, while security wants an Organizations SCP blocking launches outside `us-east-1`—clarify whether that SCP blocks the management account; (2) an SSE-KMS S3 analytics bucket processing 40M requests/day is hitting KMS throttling and cross-account sharing of an `aws/ebs`-encrypted snapshot fails, while an imported ACM certificate expired unexpectedly; (3) map the exact AWS security services to detect crypto-mining behavior, scan EC2/ECR CVEs, discover S3 PII, block L7 SQLi, aggregate Org findings, and fetch AWS SOC 2 PDFs; and (4) evaluate a `$0.12/hr` Savings Plan vs. `$0.20/hr` On-Demand (`break-even %?`) for a dev fleet running `220 hrs/month` (`30.14%`), lock private SSE-KMS S3 behind CloudFront while raising a 32% Cache Hit Ratio, and stop untagged EC2 launches.',
      stimulus: 'Permission Boundary + SCP (member accts only) | S3 Bucket Keys (-99% KMS) + CMK Key Policy + EventBridge ACM alert (or DNS-validated ACM cert) | GuardDuty/Inspector/Macie/WAF/Security Hub/Artifact | Break-Even 60% > 30.14% (Stay On-Demand + Budgets Actions) + CloudFront OAC + Trim Headers + Tag Policy + SCP aws:RequestTag.',
      taskParts: [
        'Design IAM Permission Boundaries for safe role delegation and clarify Organizations SCP scope across member accounts versus the management account.',
        'Resolve SSE-KMS throttling via S3 Bucket Keys, fix cross-account EBS encryption with a Customer Managed Key, address ACM certificate renewal, and assign the six AWS threat/compliance services accurately.',
        'Compute exact Savings Plans break-even utilization (`60%` vs. `30.14%` dev usage), specify Budgets Actions, configure CloudFront OAC + Cache Policy tuning, and enforce mandatory EC2 tagging preventively.',
      ],
      planningFrame: [
        { step: '1. IAM Boundaries, SCPs & KMS/ACM', guidance: 'Require developers to attach an **IAM Permission Boundary** on every newly created Lambda role so no role can exceed approved bounds. Deploy the Region-locking **Organizations SCP** to member OUs—explicitly noting **SCPs NEVER restrict the management account** and never grant permissions alone. Enable **S3 Bucket Keys** to cut SSE-KMS API calls/cost by up to **99%**, re-encrypt the EBS snapshot with a **Customer Managed Key** (updating its Key Policy) for cross-account sharing, and switch to **ACM-issued DNS-validated certificates** for automatic 60-day renewal (or monitor imported certs via EventBridge).' },
        { step: '2. Security Service Mapping', guidance: 'Assign each control precisely: **Amazon GuardDuty** (crypto-mining/runtime threat detection -> EventBridge auto-quarantine), **Amazon Inspector** (automated EC2/ECR CVE scanning), **Amazon Macie** (S3 PII discovery), **AWS WAF** (Layer 7 SQLi/XSS/rate blocking), **AWS Security Hub** (centralized Org ASFF findings), and **AWS Artifact** (on-demand AWS SOC 2 / ISO / PCI reports).' },
        { step: '3. FinOps Break-Even & Edge Hygiene', guidance: 'Compute break-even utilization: `$0.12 / $0.20 = 60%` (`438 hrs/month`). Because the dev fleet runs only `220 hrs/month` (`30.14% < 60%`), **reject** the 24/7 Savings Plan and instead keep **On-Demand + AWS Instance Scheduler** (reserving Compute Savings Plans for >60% steady-state tiers), backed by **AWS Budgets Actions** and **Compute Optimizer**. Lock the private SSE-KMS S3 origin behind **CloudFront Origin Access Control (OAC)**, trim unnecessary forwarded headers/cookies in the **Cache Policy** to raise Cache Hit Ratio, adopt **S3 Intelligent-Tiering** for unpredictable data, and pair **Organizations Tag Policies** with an **SCP denying `ec2:RunInstances`** if mandatory `aws:RequestTag` keys are missing.' },
      ],
      sampleOutline: [
        'IAM Governance & Cryptographic Operations: Enforce Permission Boundaries on developer-created roles, apply Region-restricting SCPs to member accounts (recognizing management-account exemption), activate S3 Bucket Keys to cut KMS calls 99%, copy snapshots to a Customer Managed Key for cross-account access, and adopt DNS-validated ACM certificates for auto-renewal.',
        'Integrated Threat & Compliance Stack: Deploy GuardDuty (threats), Inspector (CVEs), Macie (S3 PII), AWS WAF (L7 HTTP filtering), Security Hub (Org ASFF aggregation), and AWS Artifact (compliance reports).',
        'FinOps Break-Even & Edge/Tag Hygiene: Calculate `60%` Savings Plans break-even (`$0.12 / $0.20`), keep the `30.14%`-utilized dev fleet on scheduled On-Demand with AWS Budgets Actions, secure SSE-KMS S3 using CloudFront OAC while trimming Cache Policy headers/cookies, and enforce tagging preventively via SCP `aws:RequestTag` plus Organizations Tag Policies.',
      ],
      commonPitfalls: [
        'Recommending a 24/7 Savings Plan for a part-time dev fleet running at 30.14% utilization when break-even is 60%.',
        'Using legacy CloudFront OAI with SSE-KMS instead of OAC, or expecting Organizations Tag Policies alone to deny untagged EC2 launches.',
      ],
      successCriteria: [
        'Permission Boundaries, SCP management-account exemption, S3 Bucket Keys (-99%), CMK cross-account rule, and ACM DNS auto-renewal are exact.',
        'All six security/compliance services (GuardDuty, Inspector, Macie, WAF, Security Hub, Artifact) are mapped accurately.',
        'Break-even math (`60%` vs. `30.14%`), AWS Budgets Actions, CloudFront OAC + Cache Policy optimization, and SCP + Tag Policy enforcement are complete.',
      ],
    },
  ];

  const flashcards = [
    { id: 'soa-fc-01', unitId: SOA_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast EC2 Detailed Monitoring vs. Unified CloudWatch Agent, and state all four CloudWatch metric retention tiers.', back: 'Detailed Monitoring only shortens default hypervisor metrics (CPU, DiskIO, Network, StatusCheck) from 5 minutes to 1 minute; guest OS memory, swap, disk free space, and logs require the Unified CloudWatch Agent with an IAM role. Retention tiers: <60s (1s high-res) = 3 hours, 1m = 15 days, 5m = 63 days, 1h = 455 days.' },
    { id: 'soa-fc-02', unitId: SOA_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Distinguish EC2 StatusCheckFailed_System vs. StatusCheckFailed_Instance actions, M-of-N alarms, and Composite Alarms.', back: 'StatusCheckFailed_System flags AWS host hardware failure and is fixed via an EC2 Recover alarm action (preserving instance ID, IPs, and EBS volumes); StatusCheckFailed_Instance flags guest OS freezes and uses Reboot. M-of-N alarms fire on M breaches across N periods; Composite Alarms combine child alarms with Boolean AND/OR to cut alert noise.' },
    { id: 'soa-fc-03', unitId: SOA_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain CloudTrail Organization Trails, S3 Data Events, Log File Integrity Validation, and EventBridge API triggers.', back: 'An Organization Trail logs all member accounts centrally into a locked S3 bucket. S3 object-level GetObject/PutObject calls and Lambda Invokes are Data Events (opt-in, off by default). Log File Integrity Validation signs hourly SHA-256 digest files to prove zero tampering, while EventBridge triggers real-time Lambda/SSM remediation on matching API calls.' },
    { id: 'soa-fc-04', unitId: SOA_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast AWS Config vs. CloudTrail, Conformance Packs, and SSM Automation Auto-Remediation.', back: 'CloudTrail records who called which API, whereas AWS Config records point-in-time resource state timelines and evaluates continuous policy compliance via Managed or Custom (Lambda/Guard) rules. Conformance Packs deploy multi-account rule bundles, and attached SSM Automation documents automatically fix non-compliant resources like open SSH ports.' },
    { id: 'soa-fc-05', unitId: SOA_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize AWS Health Dashboard events, VPC Flow Logs limitations, and CloudWatch Synthetics Canaries.', back: 'AWS Health delivers account-specific hardware retirement and outage notices routable via EventBridge. VPC Flow Logs log L3/L4 ACCEPT/REJECT metadata (no packet payloads, no 169.254.169.254 metadata, no Amazon DNS) to CW Logs, S3, or Firehose. Synthetics Canaries run scheduled headless scripts to monitor external URLs, APIs, and TLS expiry.' },
    { id: 'soa-fc-06', unitId: SOA_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State ASG Target-Tracking math, ELB Health Checks, Warm Pools, and Lifecycle Hooks.', back: 'Target Tracking calculates ceil(CurrentInstances * ObservedMetric / TargetMetric) clamped between Min and Max. Enable HealthCheckType=ELB so crashed web daemons get replaced; add Warm Pools (Stopped/Hibernated pre-booted instances) to eliminate slow boot lag; use Lifecycle Hooks (Pending:Wait / Terminating:Wait) to run scripts or archive logs before scale-in.' },
    { id: 'soa-fc-07', unitId: SOA_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare ALB, NLB, and GWLB capabilities, Cross-Zone Load Balancing defaults, Deregistration Delay, and HTTP 502 vs. 504.', back: 'ALB handles L7 HTTP/WAF/X-Forwarded-For (Cross-Zone ON by default); NLB handles L4 ultra-low-latency Static IPs/PrivateLink (Cross-Zone OFF by default, no WAF); GWLB handles L3 GENEVE inline appliances. Deregistration Delay drains active requests cleanly; ALB 502 stems from premature backend keep-alive resets, whereas 504 indicates backend idle timeout.' },
    { id: 'soa-fc-08', unitId: SOA_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Distinguish RDS Multi-AZ vs. Read Replicas, Aurora Global Database, ElastiCache Multi-AZ, and DynamoDB Global Tables.', back: 'RDS Multi-AZ uses synchronous replication and automatic DNS failover for HA (standard DB Instance standby is non-readable); Read Replicas use async replication to offload read load. Aurora Global DB offers <1s cross-Region storage replication; ElastiCache Redis/Valkey supports Multi-AZ auto-failover (unlike Memcached); DynamoDB Global Tables provide active-active multi-Region NoSQL.' },
    { id: 'soa-fc-09', unitId: SOA_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast Route 53 Alias vs. CNAME, Weighted/Latency/Geolocation/Failover policies, and private VPC health checks.', back: 'Alias records work at the zone apex (example.com) with zero AWS query fees, unlike CNAME. Weighted splits canary percentages (weight_i / sum); Latency picks lowest RTT; Geolocation enforces legal/country localization; Failover manages Active-Passive DR. Because Route 53 checkers are public, monitor private VPC endpoints by watching a CloudWatch Alarm.' },
    { id: 'soa-fc-10', unitId: SOA_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize AWS Backup Vault Lock Compliance Mode, Pilot Light vs. Warm Standby, and 99.9% vs. 99.99% monthly downtime.', back: 'AWS Backup Vault Lock in Compliance Mode enforces unbreakable WORM protection so not even the root user can delete recovery points early. Pilot Light replicates data live with app compute OFF; Warm Standby keeps a scaled-down full stack RUNNING live. Over a 30-day month (43,200 min), 99.9% allows 43.2 min downtime while 99.99% allows 4.32 min.' },
    { id: 'soa-fc-11', unitId: SOA_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain CloudFormation StackSets, Change Sets, Drift Detection, DeletionPolicy, and cfn-init/cfn-signal.', back: 'StackSets deploy templates across Organizations accounts and Regions; Change Sets preview in-place vs. destructive replacements before execution; Drift Detection identifies manual console edits without auto-reverting them. DeletionPolicy Retain/Snapshot preserves databases/buckets on stack delete, while cfn-init + cfn-signal + CreationPolicy synchronizes EC2 bootstrap validation.' },
    { id: 'soa-fc-12', unitId: SOA_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'List private-subnet Systems Manager prerequisites and contrast Session Manager, Patch Manager, Run Command, and State Manager.', back: 'Air-gapped SSM nodes require the SSM Agent, IAM role with AmazonSSMManagedInstanceCore, and three Interface VPC Endpoints (ssm, ssmmessages, ec2messages) over port 443. Session Manager gives audited zero-SSH shells; Patch Manager applies OS baselines inside Maintenance Windows; Run Command executes ad-hoc fleet scripts; State Manager enforces recurring OS configuration.' },
    { id: 'soa-fc-13', unitId: SOA_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recite EBS gp3/io2 limits, Elastic Volumes post-resize steps, Fast Snapshot Restore, and EFS vs. FSx use cases.', back: 'EBS gp3 includes 3,000 IOPS and 125 MB/s baseline (scaling independently to 16,000 IOPS / 1,000 MB/s); io2 scales up to 64,000 IOPS (256,000 on Block Express); st1/sc1 HDDs cannot boot. After online Elastic Volumes resize, extend OS partitions/filesystems (growpart/xfs_growfs); FSR eliminates snapshot cold-read lag. Use EFS for Linux NFS and FSx for Windows SMB/AD or Lustre HPC.' },
    { id: 'soa-fc-14', unitId: SOA_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain S3 CRR + Batch Replication, 30/90/180-day Lifecycle minimums, Abort Multipart Uploads, and Object Lock Compliance Mode.', back: 'S3 CRR/SRR requires Versioning on both buckets and copies only new uploads—run S3 Batch Replication to backfill existing objects. Lifecycle minimum storage durations are 30 days (128 KB min) for Standard-IA, 90 days for Glacier IR/Flexible, and 180 days for Deep Archive, plus AbortIncompleteMultipartUpload. Object Lock Compliance Mode enforces unbreakable WORM even against root.' },
    { id: 'soa-fc-15', unitId: SOA_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State AWS VPC usable IP math, SG vs. NACL, Gateway vs. Interface Endpoints, Transit Gateway, and Reachability Analyzer.', back: 'AWS reserves 5 IPs per subnet, leaving 2^(32 - prefix) - 5 usable IPs (/24 = 251, /26 = 59, /28 = 11). Security Groups are stateful allow-only; NACLs are stateless with explicit deny and require ephemeral port return rules. Gateway Endpoints are free for S3/DynamoDB only; Interface Endpoints (PrivateLink) serve SSM/KMS/etc.; Transit Gateway provides transitive routing; Reachability Analyzer statically traces blocks.' },
    { id: 'soa-fc-16', unitId: SOA_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize IAM Policy Evaluation, Organizations SCP limits, Permission Boundaries, IAM Access Analyzer, and Identity Center.', back: 'Explicit Deny always overrides any Allow. Organizations SCPs cap maximum permissions on member accounts ONLY (never granting access alone and never restricting the management account). Permission Boundaries safely cap delegated role creation; IAM Access Analyzer mathematically detects external/unused access; IAM Identity Center provides federated multi-account SSO.' },
    { id: 'soa-fc-17', unitId: SOA_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain AWS KMS Key Policies, S3 SSE-KMS Bucket Keys, Secrets Manager Rotation, and ACM DNS Validation Auto-Renewal.', back: 'KMS Key Policies must explicitly permit access or delegate to IAM; cross-account sharing requires a Customer Managed Key (not default aws/ebs). S3 Bucket Keys cut SSE-KMS API calls/cost by up to 99%. Secrets Manager natively auto-rotates RDS credentials via Lambda; ACM auto-renews DNS-validated public certs 60 days prior (imported certs never auto-renew).' },
    { id: 'soa-fc-18', unitId: SOA_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Differentiate GuardDuty, Inspector, Macie, Security Hub, AWS WAF, Shield Advanced, and AWS Artifact.', back: 'GuardDuty detects active runtime/API threats; Inspector continuously scans EC2/ECR/Lambda for CVEs and network reachability; Macie discovers S3 PII; Security Hub centralizes Org findings in ASFF. AWS WAF blocks L7 SQLi/XSS/rate floods; Shield Advanced adds 24/7 SRT and DDoS cost protection; AWS Artifact serves AWS SOC 2/ISO/PCI compliance reports.' },
    { id: 'soa-fc-19', unitId: SOA_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare AWS Budgets Actions, Cost Explorer, CUR, Compute Optimizer, and Savings Plans Break-Even Utilization math.', back: 'AWS Budgets sends proactive alerts and executes automated IAM/EC2 Budgets Actions; Cost Explorer graphs spend/forecasts; CUR exports hourly line-item data to S3 for Athena; Compute Optimizer uses ML (plus CW Agent RAM) for right-sizing. Break-Even % = (Discounted / On-Demand) x 100%; part-time servers running below break-even stay cheaper on scheduled On-Demand.' },
    { id: 'soa-fc-20', unitId: SOA_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize S3 Intelligent-Tiering, CloudFront OAC & Cache Hit Ratio, EBS/EIP Cleanup, and Tag Policies vs. SCPs.', back: 'S3 Intelligent-Tiering auto-optimizes unpredictable access patterns with zero retrieval fees. CloudFront Origin Access Control (OAC) locks private S3 origins with SSE-KMS and SigV4 support; minimize forwarded headers/cookies to maximize Cache Hit Ratio. Clean unattached EBS volumes and EIPs, and pair Organizations Tag Policies with SCP aws:RequestTag rules to block untagged launches.' },
  ];

  const memoryAids = [
    {
      id: 'soa-aid-01',
      unitId: SOA_UNITS[0].id,
      title: 'D1 Memory Anchor: "Unified Agent=RAM · 3h/15d/63d/455d · System=Recover / Instance=Reboot · Trail Data Events + SHA-256 · Config+SSM"',
      content: 'Detailed Monitoring never sees RAM -> Unified Agent. Sparse error alarm -> notBreaching. Alert storm -> Composite Alarm. S3 GetObject audit -> CloudTrail Data Events. State compliance + auto-fix -> AWS Config + SSM Automation. External checks -> Synthetics Canaries.',
    },
    {
      id: 'soa-aid-02',
      unitId: SOA_UNITS[1].id,
      title: 'D2 Memory Anchor: "ASG=ELB Check + Warm Pool · NLB Cross-Zone OFF · Multi-AZ(HA) vs Replica(Read) · Alias Apex · Vault Lock Compliance"',
      content: 'Target Tracking = ceil(Curr * Obs / Target). ALB 502 = backend keep-alive < ALB idle timeout. Route 53 private health -> CloudWatch Alarm. 99.9% = 43.2m, 99.99% = 4.32m. Pilot Light = app OFF; Warm Standby = scaled-down app LIVE.',
    },
    {
      id: 'soa-aid-03',
      unitId: SOA_UNITS[2].id,
      title: 'D3 Memory Anchor: "Change Set/Drift/Retain · SSM 3 Endpoints · gp3 3k/125 + OS Grow · S3 30/90/180 + Batch Repl · VPC 2^(32-p)-5"',
      content: 'Drift reports only; cfn-signal gates boot. Air-gapped SSM = Agent + Role + ssm/ssmmessages/ec2messages. FSR stops snapshot cold reads. Free Gateway EP = S3 & DynamoDB ONLY; Interface EP = PrivateLink; TGW = transitive hub; Reachability Analyzer = static trace.',
    },
    {
      id: 'soa-aid-04',
      unitId: SOA_UNITS[3].id,
      title: 'D4 Memory Anchor: "SCP Skips Mgmt Acct · S3 Bucket Keys -99% · GuardDuty/Inspector/Macie · SP Break-Even=Disc/OD · CloudFront OAC"',
      content: 'Explicit Deny always wins; Permission Boundary stops role escalation. Cross-acct EBS needs CMK Key Policy. ACM DNS Validation auto-renews (imported never). Budgets Actions auto-enforce spend. Tag Policy standardizes syntax; SCP aws:RequestTag blocks untagged launches.',
    },
  ];

  const topicDiagnosticRoutes = SOA_TOPICS.map((t) => {
    const unit = SOA_UNITS.find((u) => u.id === t.unitId);
    return {
      topicId: t.id,
      topicLabel: t.label,
      unitId: t.unitId,
      chapterId: `soa-ch-0${unit.number}`,
      itemIds: byTopic(t.id),
      recommendedThreshold: 0.75,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const uIdx = Math.floor(idx / 2.5);
    const ch = chapters[Math.min(uIdx, chapters.length - 1)];
    const startSec = (idx % 2) * 2;
    const secSlice = ch.sections.slice(startSec, startSec + 3);
    const topicIds = SOA_TOPICS.filter((t) => t.unitId === ch.unitId).slice(startSec, startSec + 3).map((t) => t.id);
    const targetItems = items.filter((it) => topicIds.includes(it.topicId)).slice(0, 15);
    return {
      id: `soa-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${ch.title.replace(/^Chapter \d+: /, '')} — Block ${(idx % 2) + 1}`,
      unitId: ch.unitId,
      chapterId: ch.id,
      estimatedMinutes: 30,
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Complete ${secSlice.map((s) => s.heading).join(' & ')} and score >= 75% on 15 targeted AWS SOA-C02 items.`,
    };
  });

  const spacedReviewPlans = SOA_UNITS.map((u, idx) => ({
    id: `soa-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = SOA_UNITS.map((u, idx) => ({
    id: `soa-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `soa-diag-0${idx + 1}-${['monitoring-logging-remediation', 'reliability-bcdr-ha', 'deployment-storage-networking', 'security-compliance-cost'][idx]}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 'soa-ladder-foundation',
      title: 'Ladder 1: CloudWatch, Auto Scaling, CloudFormation/SSM & IAM/KMS Operational Foundations (50 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 50).map((it) => it.id),
    },
    {
      id: 'soa-ladder-applied',
      title: 'Ladder 2: Alarm Math, ELB/Route 53 Routing, EBS/S3 Lifecycle, VPC CIDR & FinOps Optimization (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 'soa-ladder-mastery',
      title: 'Ladder 3: Multi-Account Remediation, Hybrid Networking, WORM DR & Complex Cloud Operations (45 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard' || it.difficulty === 'medium').slice(0, 45).map((it) => it.id),
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    const perDomain = [13, 13, 12, 12]; // 50 items per timed AWS SOA-C02 practice form (100 min pace)
    SOA_UNITS.forEach((u, uIdx) => {
      const uItems = items.filter((it) => it.domainId === u.id);
      const take = perDomain[uIdx];
      const start = fIdx * 20;
      formItems.push(...uItems.slice(start, start + take));
    });
    return {
      id: `soa-form-${fIdx + 1}`,
      title: `AWS SysOps SOA-C02 Timed Practice Form ${fIdx + 1} (50 Items · 100 Min)`,
      timeLimitMinutes: 100,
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

module.exports = { buildSoaStudyLayers };
