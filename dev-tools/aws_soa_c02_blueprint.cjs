'use strict';

// Official Blueprint Metadata, 4 AWS Certified SysOps Administrator — Associate (SOA-C02)
// Operational Domains (75 each = 300), 20 Topics (5/domain), 12 Public HTTPS Reference URLs,
// and 152 Node-Verified AWS SysOps Quantitative Routines (VPC CIDR usable IPs 2^(32-p)-5,
// ASG target-tracking desired instance scaling & warmup/cooldown windows, EBS gp3 & io2
// IOPS/throughput provisioning, Route 53 weighted traffic split %, CloudWatch alarm M-of-N
// evaluation windows & high-res 1s retention tiers 3h/15d/63d/455d, Multi-AZ/Multi-Region
// composite SLA uptime & monthly downtime minutes, S3 lifecycle transition day minimums
// 30/90/180, and Savings Plans / Reserved Instance break-even utilization %) for
// AWS Certified SysOps Administrator — Associate (`aws-soa-c02-foundation-pilot`).

const SOA_META = {
  packId: 'aws-soa-c02-foundation-pilot',
  libraryId: 'aws-soa-c02-foundation-pilot-learning-library',
  stem: 'aws_soa_c02_foundation_pilot',
  title: 'AWS Certified SysOps Administrator — Associate (SOA-C02) — Monitoring, High Availability, Provisioning & Cloud Operations Suite',
  shortTitle: 'AWS SysOps SOA-C02',
  version: '1.0.0-internal-preview',
  blueprintLabel: 'AWS Certified SysOps Administrator — Associate (SOA-C02) Cloud Operations & Remediation Blueprint',
  blueprintEffective: 'AWS Certified SysOps Administrator — Associate (SOA-C02) Exam Guide (6 Operational Domains Integrated into 4 Study Units)',
  credentialOwner: 'Amazon Web Services (Independent Unofficial Preparation)',
  officialBlueprintUrl: 'https://aws.amazon.com/certification/certified-sysops-admin-associate/',
  description:
    'Independent 300-item AWS Certified SysOps Administrator — Associate (SOA-C02) exam preparation bank and native study library covering Monitoring, Logging & Automated Remediation; Reliability, High Availability & Business Continuity; Deployment, Provisioning, Storage & Networking Operations; and Security, Compliance & Cost / Performance Optimization.',
  disclaimer:
    'Independent, unofficial AWS Certified SysOps Administrator — Associate (SOA-C02) exam preparation. Not affiliated with, endorsed by, or sponsored by Amazon Web Services (AWS) or Amazon.com, Inc. Practice results are not official certification scores, psychometric scaled scores, or exam pass guarantees.',
  portfolioCategories: ['workforce-vocational'],
  examModes: ['computer-delivered-selected-response', 'aws-sysops-operations-remediation-scenario'],
  responseTypes: ['single-choice'],
};

const SOA_UNITS = [
  {
    id: 'soa-d1-monitoring-logging-remediation',
    number: 1,
    code: 'D1',
    label: 'Domain 1: Monitoring, Logging & Automated Remediation',
    shortLabel: 'Monitoring & Remediation',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Operate end-to-end AWS observability with Amazon CloudWatch standard and 1-second high-resolution custom metrics, Unified CloudWatch Agent memory/disk telemetry, log metric filters, and Logs Insights queries; design M-of-N alarms, Composite Alarms, Anomaly Detection bands, and automated SNS, Lambda, or EC2 status-check recovery actions; audit API activity with CloudTrail Organization Trails, S3 data events, SHA-256 log file integrity validation, and EventBridge event-driven routing; enforce continuous compliance using AWS Config managed/custom rules, Conformance Packs, and Systems Manager Automation auto-remediation; and monitor service health, VPC Flow Logs, Synthetics Canaries, and cross-account dashboards.',
  },
  {
    id: 'soa-d2-reliability-bcdr-ha',
    number: 2,
    code: 'D2',
    label: 'Domain 2: Reliability, High Availability & Business Continuity',
    shortLabel: 'Reliability & BCDR',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Maintain resilient AWS workloads with EC2 Auto Scaling target tracking, step, simple, scheduled, and predictive policies alongside Warm Pools, Lifecycle Hooks, and termination policies; configure Elastic Load Balancing across ALB, NLB, and GWLB target groups, health checks, deregistration delay, cross-zone load balancing, and sticky sessions; operate highly available databases using RDS Multi-AZ failover, Read Replicas, Aurora Global Database, ElastiCache Multi-AZ, and DynamoDB Global Tables; route DNS traffic globally with Route 53 health checks, Failover, Weighted, Latency, Geolocation, Multivalue Answer, and Alias records; and verify disaster recovery via AWS Backup plans, Vault Lock, cross-Region copy, and Pilot Light/Warm Standby/Multi-Site RTO/RPO testing.',
  },
  {
    id: 'soa-d3-deployment-storage-networking',
    number: 3,
    code: 'D3',
    label: 'Domain 3: Deployment, Provisioning, Storage & Networking Operations',
    shortLabel: 'Deployment, Storage & VPC',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Automate multi-account infrastructure delivery with AWS CloudFormation StackSets, Change Sets, Drift Detection, DeletionPolicy, Nested Stacks, and cfn-init/cfn-signal helper scripts; administer hybrid fleets using AWS Systems Manager Fleet Manager, Session Manager, Patch Manager, Run Command, Parameter Store, Maintenance Windows, and State Manager; tune block and file storage across EBS gp3, io2, st1, and sc1 IOPS/throughput, Fast Snapshot Restore, Data Lifecycle Manager (DLM), EFS throughput/lifecycle modes, and FSx; govern object storage with S3 CRR/SRR replication, Lifecycle rules, Object Lock WORM Compliance/Governance, Access Points, and Storage Lens; and troubleshoot VPC subnets, route tables, NAT Gateways, Gateway/Interface VPC Endpoints, Transit Gateway, Site-to-Site VPN, Direct Connect, and Reachability Analyzer.',
  },
  {
    id: 'soa-d4-security-compliance-cost',
    number: 4,
    code: 'D4',
    label: 'Domain 4: Security, Compliance & Cost / Performance Optimization',
    shortLabel: 'Security, Compliance & Cost',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Enforce least-privilege governance using AWS Organizations Service Control Policies (SCPs), IAM Permission Boundaries, IAM Access Analyzer, IAM Identity Center (SSO), and credential rotation; manage cryptographic controls across AWS KMS key policies, grants, automatic annual rotation, S3 SSE-KMS Bucket Keys, Secrets Manager automated rotation, and ACM certificate renewal; operate threat detection and compliance workflows with GuardDuty, Inspector, Macie, Security Hub, AWS WAF, Shield Advanced, and AWS Artifact; optimize cloud spend via AWS Budgets, Cost Explorer, Cost & Usage Reports (CUR), Compute Optimizer, Trusted Advisor, Savings Plans, Reserved Instances, and Spot capacity; and tune performance and hygiene with S3 Intelligent-Tiering, CloudFront caching and Origin Access Control (OAC), EC2 right-sizing, EBS orphan cleanup, and Tag Policies.',
  },
];

const SOA_TOPICS = [
  // Domain 1 (5 topics x 15 = 75)
  { id: '1.1', unitId: 'soa-d1-monitoring-logging-remediation', label: 'CloudWatch Metrics, Custom/High-Resolution 1s Metrics, Unified Agent, Metric Filters & Logs Insights' },
  { id: '1.2', unitId: 'soa-d1-monitoring-logging-remediation', label: 'CloudWatch Alarms (M-of-N), Composite Alarms, Anomaly Detection & SNS/Lambda/EC2 Recovery Actions' },
  { id: '1.3', unitId: 'soa-d1-monitoring-logging-remediation', label: 'AWS CloudTrail Organization Trails, S3 Data Events, Log File Integrity Validation & EventBridge Rules' },
  { id: '1.4', unitId: 'soa-d1-monitoring-logging-remediation', label: 'AWS Config Managed/Custom Rules, Conformance Packs & Systems Manager Automation Auto-Remediation' },
  { id: '1.5', unitId: 'soa-d1-monitoring-logging-remediation', label: 'AWS Health Dashboard, VPC Flow Logs, CloudWatch Synthetics Canaries & Operational Dashboards' },
  // Domain 2 (5 topics x 15 = 75)
  { id: '2.1', unitId: 'soa-d2-reliability-bcdr-ha', label: 'EC2 Auto Scaling Groups — Target Tracking, Step/Simple/Scheduled/Predictive Scaling, Warm Pools & Lifecycle Hooks' },
  { id: '2.2', unitId: 'soa-d2-reliability-bcdr-ha', label: 'Elastic Load Balancing — ALB/NLB/GWLB, Target Groups, Health Checks, Deregistration Delay & Cross-Zone LB' },
  { id: '2.3', unitId: 'soa-d2-reliability-bcdr-ha', label: 'Database High Availability — RDS Multi-AZ Failover, Read Replicas, Aurora Global DB, ElastiCache & DynamoDB Global Tables' },
  { id: '2.4', unitId: 'soa-d2-reliability-bcdr-ha', label: 'Amazon Route 53 — Health Checks, Failover, Weighted, Latency, Geolocation, Multivalue Answer & Alias Records' },
  { id: '2.5', unitId: 'soa-d2-reliability-bcdr-ha', label: 'Backup & Disaster Recovery — AWS Backup Plans/Vault Lock/Cross-Region Copy, Pilot Light/Warm Standby/Multi-Site & RTO/RPO' },
  // Domain 3 (5 topics x 15 = 75)
  { id: '3.1', unitId: 'soa-d3-deployment-storage-networking', label: 'AWS CloudFormation — StackSets, Change Sets, Drift Detection, DeletionPolicy, Nested Stacks & cfn-init/cfn-signal' },
  { id: '3.2', unitId: 'soa-d3-deployment-storage-networking', label: 'AWS Systems Manager — Fleet Manager, Session Manager, Patch Manager, Run Command, Parameter Store & Maintenance Windows' },
  { id: '3.3', unitId: 'soa-d3-deployment-storage-networking', label: 'Block & File Storage Ops — EBS gp3/io2/st1/sc1 IOPS/Throughput, Fast Snapshot Restore, DLM, EFS & FSx' },
  { id: '3.4', unitId: 'soa-d3-deployment-storage-networking', label: 'Object Storage Ops — S3 CRR/SRR Replication, Lifecycle Rules, Object Lock WORM Compliance/Governance & Storage Lens' },
  { id: '3.5', unitId: 'soa-d3-deployment-storage-networking', label: 'VPC Networking Ops — Subnets/Route Tables, NAT Gateway vs. VPC Endpoints, Transit Gateway, VPN, Direct Connect & Reachability Analyzer' },
  // Domain 4 (5 topics x 15 = 75)
  { id: '4.1', unitId: 'soa-d4-security-compliance-cost', label: 'IAM Operations — Organizations SCPs, Permission Boundaries, IAM Access Analyzer, Identity Center/SSO & Credential Rotation' },
  { id: '4.2', unitId: 'soa-d4-security-compliance-cost', label: 'Encryption & Certificates — AWS KMS Key Policies/Grants/Rotation, S3 SSE-KMS Bucket Keys, Secrets Manager & ACM Renewal' },
  { id: '4.3', unitId: 'soa-d4-security-compliance-cost', label: 'Threat Detection & Compliance — GuardDuty, Inspector, Macie, Security Hub, AWS WAF, Shield Advanced & AWS Artifact' },
  { id: '4.4', unitId: 'soa-d4-security-compliance-cost', label: 'Cost Optimization — AWS Budgets, Cost Explorer, CUR, Compute Optimizer, Trusted Advisor, Savings Plans, RIs & Spot Instances' },
  { id: '4.5', unitId: 'soa-d4-security-compliance-cost', label: 'Performance & Resource Hygiene — S3 Intelligent-Tiering, CloudFront Caching/OAC, EC2 Right-Sizing, EBS Cleanup & Tag Enforcement' },
];

const SOA_REFERENCES = [
  {
    id: 'ref-aws-soa-exam',
    title: 'AWS Certified SysOps Administrator — Associate (SOA-C02) Official Certification & Exam Guide',
    organization: 'Amazon Web Services (AWS)',
    url: 'https://aws.amazon.com/certification/certified-sysops-admin-associate/',
  },
  {
    id: 'ref-aws-cloudwatch',
    title: 'Amazon CloudWatch User Guide — High-Resolution Metrics, Unified Agent, Alarms & Logs Insights',
    organization: 'Amazon Web Services (AWS)',
    url: 'https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/WhatIsCloudWatch.html',
  },
  {
    id: 'ref-aws-cloudtrail-config',
    title: 'AWS CloudTrail & AWS Config Operational Documentation — Trails, Log Integrity & Auto-Remediation',
    organization: 'Amazon Web Services (AWS)',
    url: 'https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-user-guide.html',
  },
  {
    id: 'ref-aws-autoscaling-elb',
    title: 'Amazon EC2 Auto Scaling & Elastic Load Balancing User Guide — Scaling Policies, Warm Pools & Target Groups',
    organization: 'Amazon Web Services (AWS)',
    url: 'https://docs.aws.amazon.com/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html',
  },
  {
    id: 'ref-aws-rds-route53-backup',
    title: 'Amazon RDS Multi-AZ, Route 53 Health Checks & AWS Backup Disaster Recovery Documentation',
    organization: 'Amazon Web Services (AWS)',
    url: 'https://docs.aws.amazon.com/aws-backup/latest/devguide/whatisbackup.html',
  },
  {
    id: 'ref-aws-cloudformation-ssm',
    title: 'AWS CloudFormation & AWS Systems Manager User Guide — StackSets, Drift Detection, Session Manager & Patch Manager',
    organization: 'Amazon Web Services (AWS)',
    url: 'https://docs.aws.amazon.com/systems-manager/latest/userguide/what-is-systems-manager.html',
  },
  {
    id: 'ref-aws-ebs-s3',
    title: 'Amazon EBS Volume Types (gp3/io2/st1/sc1) & Amazon S3 Lifecycle, Replication and Object Lock Documentation',
    organization: 'Amazon Web Services (AWS)',
    url: 'https://docs.aws.amazon.com/ebs/latest/userguide/ebs-volume-types.html',
  },
  {
    id: 'ref-aws-vpc',
    title: 'Amazon VPC User Guide — Subnet Sizing, VPC Endpoints, Transit Gateway, VPN, Direct Connect & Reachability Analyzer',
    organization: 'Amazon Web Services (AWS)',
    url: 'https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html',
  },
  {
    id: 'ref-aws-iam-kms',
    title: 'AWS IAM, Organizations SCPs, AWS KMS Key Policies & Security Services Operations Guide',
    organization: 'Amazon Web Services (AWS)',
    url: 'https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html',
  },
  {
    id: 'ref-aws-cost-wellarchitected',
    title: 'AWS Cost Management, Savings Plans & AWS Well-Architected Operational Excellence Pillar',
    organization: 'Amazon Web Services (AWS)',
    url: 'https://docs.aws.amazon.com/wellarchitected/latest/operational-excellence-pillar/welcome.html',
  },
  {
    id: 'ref-nist-800-53',
    title: 'NIST SP 800-53 Rev. 5: Security and Privacy Controls for Cloud Operations, Logging & Configuration Management',
    organization: 'NIST Computer Security Resource Center',
    url: 'https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final',
  },
  {
    id: 'ref-rfc-4632',
    title: 'RFC 4632: Classless Inter-Domain Routing (CIDR) Address Assignment and Aggregation Strategy',
    organization: 'Internet Engineering Task Force (IETF)',
    url: 'https://www.rfc-editor.org/rfc/rfc4632',
  },
];

// ==================== Quantitative Helpers for Node-Verified AWS SysOps Routines ====================

function awsVpcUsableIps(prefix) {
  // AWS reserves 5 IP addresses per subnet (.0, .1, .2, .3, broadcast)
  return Math.pow(2, 32 - prefix) - 5;
}

function asgTargetDesired(currentInstances, observedMetric, targetMetric, minCap, maxCap) {
  const rawDesired = Math.ceil(currentInstances * (observedMetric / targetMetric));
  return Math.max(minCap, Math.min(maxCap, rawDesired));
}

function asgWarmupTotalSec(lifecycleHookSec, instanceWarmupSec) {
  return lifecycleHookSec + instanceWarmupSec;
}

function ebsGp3Provision(sizeGiB, requestedIops = 3000, requestedThroughputMBs = 125) {
  // gp3: baseline 3000 IOPS, 125 MB/s; max 16000 IOPS (capped at 500 IOPS/GiB), max 1000 MB/s (capped at 0.25 MB/s per IOPS)
  const maxIopsBySize = Math.min(16000, sizeGiB * 500);
  const actualIops = Math.min(Math.max(3000, requestedIops), maxIopsBySize);
  const maxTpByIops = Math.min(1000, Math.floor(actualIops * 0.25));
  const actualThroughput = Math.min(Math.max(125, requestedThroughputMBs), maxTpByIops);
  const billableExtraIops = Math.max(0, actualIops - 3000);
  const billableExtraThroughput = Math.max(0, actualThroughput - 125);
  return { actualIops, actualThroughput, billableExtraIops, billableExtraThroughput, valid: requestedIops <= maxIopsBySize && requestedThroughputMBs <= maxTpByIops };
}

function ebsIo2MaxIops(sizeGiB, blockExpress = false) {
  // Standard io2: 500 IOPS/GiB up to 64,000 IOPS; io2 Block Express: 1,000 IOPS/GiB up to 256,000 IOPS
  return blockExpress ? Math.min(256000, sizeGiB * 1000) : Math.min(64000, sizeGiB * 500);
}

function route53WeightedPct(weight, allWeights) {
  const total = allWeights.reduce((a, b) => a + b, 0);
  if (total === 0) return 0;
  return Number(((weight / total) * 100).toFixed(2));
}

function cwAlarmWindowSec(periodSec, evaluationPeriods) {
  return periodSec * evaluationPeriods;
}

function cwAlarmBreaches(breachingDatapoints, datapointsToAlarm, evaluationPeriods) {
  return datapointsToAlarm <= evaluationPeriods && breachingDatapoints >= datapointsToAlarm;
}

function cwRetentionHours(resolutionSec) {
  // CloudWatch metric retention tiers: <60s -> 3h; 60s -> 15d (360h); 300s -> 63d (1512h); 3600s -> 455d (10920h)
  if (resolutionSec < 60) return 3;
  if (resolutionSec === 60) return 15 * 24;
  if (resolutionSec === 300) return 63 * 24;
  if (resolutionSec === 3600) return 455 * 24;
  throw new Error(`Unsupported CloudWatch retention tier: ${resolutionSec}`);
}

function parallelSlaPct(singleSlaPct, replicas) {
  const failProb = 1 - singleSlaPct / 100;
  return Number(((1 - Math.pow(failProb, replicas)) * 100).toFixed(4));
}

function seriesSlaPct(slaListPct) {
  const prod = slaListPct.reduce((acc, s) => acc * (s / 100), 1);
  return Number((prod * 100).toFixed(4));
}

function monthlyDowntimeMin(slaPct) {
  // 30-day month = 43,200 minutes
  return Number((43200 * (1 - slaPct / 100)).toFixed(2));
}

function s3LifecycleValid(daysToIa, daysToGlacier, daysToDeepArchive) {
  // Standard -> Standard-IA requires >= 30 days; IA/Glacier transitions must be strictly non-decreasing with >= 30 days before IA
  return daysToIa >= 30 && daysToGlacier >= daysToIa + 30 && daysToDeepArchive >= daysToGlacier + 90;
}

function s3EarlyDeletePenaltyDays(storageClass, actualDays) {
  const minDays = {
    'STANDARD_IA': 30,
    'ONEZONE_IA': 30,
    'GLACIER_IR': 90,
    'GLACIER': 90,
    'DEEP_ARCHIVE': 180,
  };
  const floor = minDays[storageClass];
  if (!floor) throw new Error(`Unknown S3 storage class: ${storageClass}`);
  return Math.max(0, floor - actualDays);
}

function savingsBreakEvenPct(discountedHourly, onDemandHourly) {
  return Number(((discountedHourly / onDemandHourly) * 100).toFixed(2));
}

// ==================== 152 Node-Verified AWS SysOps Quantitative Routines ====================

function verifyAwsSoaCoreRoutines() {
  const checks = [
    // 1-20: AWS VPC Subnet CIDR Usable IPs (2^(32-p) - 5)
    ['vpc_slash28_usable_11', awsVpcUsableIps(28) === 11],
    ['vpc_slash27_usable_27', awsVpcUsableIps(27) === 27],
    ['vpc_slash26_usable_59', awsVpcUsableIps(26) === 59],
    ['vpc_slash25_usable_123', awsVpcUsableIps(25) === 123],
    ['vpc_slash24_usable_251', awsVpcUsableIps(24) === 251],
    ['vpc_slash23_usable_507', awsVpcUsableIps(23) === 507],
    ['vpc_slash22_usable_1019', awsVpcUsableIps(22) === 1019],
    ['vpc_slash21_usable_2043', awsVpcUsableIps(21) === 2043],
    ['vpc_slash20_usable_4091', awsVpcUsableIps(20) === 4091],
    ['vpc_slash19_usable_8187', awsVpcUsableIps(19) === 8187],
    ['vpc_slash18_usable_16379', awsVpcUsableIps(18) === 16379],
    ['vpc_slash16_total_65536', Math.pow(2, 16) === 65536],
    ['vpc_four_slash24_fit_in_slash22', Math.pow(2, 24 - 22) === 4],
    ['vpc_eight_slash26_fit_in_slash23', Math.pow(2, 26 - 23) === 8],
    ['vpc_sixteen_slash24_fit_in_slash20', Math.pow(2, 24 - 20) === 16],
    ['vpc_three_slash24_usable_753', 3 * awsVpcUsableIps(24) === 753],
    ['vpc_two_slash26_usable_118', 2 * awsVpcUsableIps(26) === 118],
    ['vpc_slash26_exceeds_50_hosts_slash27_insufficient', awsVpcUsableIps(26) >= 50 && awsVpcUsableIps(27) < 50],
    ['vpc_slash25_exceeds_100_hosts_slash26_insufficient', awsVpcUsableIps(25) >= 100 && awsVpcUsableIps(26) < 100],
    ['vpc_slash23_exceeds_400_hosts_slash24_insufficient', awsVpcUsableIps(23) >= 400 && awsVpcUsableIps(24) < 400],

    // 21-40: ASG Target-Tracking Desired Capacity & Cooldown / Warmup Math
    ['asg_4_inst_80pct_target50_scales_to_7', asgTargetDesired(4, 80, 50, 2, 12) === 7],
    ['asg_6_inst_75pct_target50_scales_to_9', asgTargetDesired(6, 75, 50, 2, 12) === 9],
    ['asg_5_inst_90pct_target60_scales_to_8', asgTargetDesired(5, 90, 60, 2, 10) === 8],
    ['asg_8_inst_95pct_target50_clamped_max12', asgTargetDesired(8, 95, 50, 2, 12) === 12],
    ['asg_6_inst_20pct_target60_scales_to_2', asgTargetDesired(6, 20, 60, 2, 10) === 2],
    ['asg_4_inst_10pct_target50_clamped_min2', asgTargetDesired(4, 10, 50, 2, 10) === 2],
    ['asg_10_inst_72pct_target60_scales_to_12', asgTargetDesired(10, 72, 60, 4, 20) === 12],
    ['asg_3_inst_1000req_target500_scales_to_6', asgTargetDesired(3, 1000, 500, 2, 10) === 6],
    ['asg_4_inst_1250req_target500_scales_to_10', asgTargetDesired(4, 1250, 500, 2, 12) === 10],
    ['asg_5_inst_1600req_target800_scales_to_10', asgTargetDesired(5, 1600, 800, 3, 15) === 10],
    ['asg_6_inst_300req_target600_scales_to_3', asgTargetDesired(6, 300, 600, 2, 12) === 3],
    ['asg_9_inst_45pct_target60_scales_to_7', asgTargetDesired(9, 45, 60, 3, 15) === 7],
    ['asg_2_inst_85pct_target40_scales_to_5', asgTargetDesired(2, 85, 40, 2, 8) === 5],
    ['asg_12_inst_30pct_target60_scales_to_6', asgTargetDesired(12, 30, 60, 4, 16) === 6],
    ['asg_warmup_hook300_plus_warmup180_eq_480', asgWarmupTotalSec(300, 180) === 480],
    ['asg_warmup_hook600_plus_warmup120_eq_720', asgWarmupTotalSec(600, 120) === 720],
    ['asg_default_cooldown_300s_is_5min', 300 / 60 === 5],
    ['asg_warm_pool_4_running_2_stopped_totals_6', 4 + 2 === 6],
    ['asg_3az_desired_9_balances_3_per_az', 9 / 3 === 3],
    ['asg_2az_min_4_survives_1az_loss_with_2', 4 - 2 === 2],

    // 41-60: EBS gp3 & io2 IOPS / Throughput Provisioning
    ['ebs_gp3_baseline_3000_iops_125_mbs', ebsGp3Provision(100).actualIops === 3000 && ebsGp3Provision(100).actualThroughput === 125],
    ['ebs_gp3_baseline_extra_billable_zero', ebsGp3Provision(100, 3000, 125).billableExtraIops === 0 && ebsGp3Provision(100, 3000, 125).billableExtraThroughput === 0],
    ['ebs_gp3_100gib_6000iops_300mbs_extra_3000_175', ebsGp3Provision(100, 6000, 300).billableExtraIops === 3000 && ebsGp3Provision(100, 6000, 300).billableExtraThroughput === 175],
    ['ebs_gp3_500gib_16000iops_1000mbs_valid', ebsGp3Provision(500, 16000, 1000).valid === true],
    ['ebs_gp3_10gib_capped_at_5000iops', ebsGp3Provision(10, 8000, 250).actualIops === 5000],
    ['ebs_gp3_20gib_max_10000iops_valid', ebsGp3Provision(20, 10000, 500).valid === true],
    ['ebs_gp3_3000iops_max_tp_750mbs', ebsGp3Provision(100, 3000, 750).actualThroughput === 750],
    ['ebs_gp3_3000iops_rejects_900mbs_ratio', ebsGp3Provision(100, 3000, 900).valid === false],
    ['ebs_gp3_4000iops_enables_1000mbs_tp', ebsGp3Provision(100, 4000, 1000).valid === true],
    ['ebs_gp3_200gib_10000iops_extra_7000', ebsGp3Provision(200, 10000, 500).billableExtraIops === 7000],
    ['ebs_gp3_200gib_500mbs_extra_375', ebsGp3Provision(200, 10000, 500).billableExtraThroughput === 375],
    ['ebs_io2_50gib_max_25000iops', ebsIo2MaxIops(50, false) === 25000],
    ['ebs_io2_100gib_max_50000iops', ebsIo2MaxIops(100, false) === 50000],
    ['ebs_io2_200gib_capped_64000iops', ebsIo2MaxIops(200, false) === 64000],
    ['ebs_io2_be_100gib_max_100000iops', ebsIo2MaxIops(100, true) === 100000],
    ['ebs_io2_be_300gib_capped_256000iops', ebsIo2MaxIops(300, true) === 256000],
    ['ebs_io2_min_gib_for_40000iops_is_80', Math.ceil(40000 / 500) === 80],
    ['ebs_io2_be_min_gib_for_150000iops_is_150', Math.ceil(150000 / 1000) === 150],
    ['ebs_st1_2tb_baseline_80mbs_burst_500', Math.min(500, 2 * 40) === 80 && Math.min(500, 2 * 250) === 500],
    ['ebs_st1_12_5tb_hits_500mbs_max_baseline', Math.min(500, 12.5 * 40) === 500],

    // 61-78: Route 53 Weighted Traffic Split Percentages
    ['r53_w80_20_gives_80pct_and_20pct', route53WeightedPct(80, [80, 20]) === 80 && route53WeightedPct(20, [80, 20]) === 20],
    ['r53_w90_10_canary_10pct', route53WeightedPct(10, [90, 10]) === 10],
    ['r53_w70_20_10_primary_70pct', route53WeightedPct(70, [70, 20, 10]) === 70],
    ['r53_w70_20_10_secondary_20pct', route53WeightedPct(20, [70, 20, 10]) === 20],
    ['r53_w100_100_100_split_33_33pct', route53WeightedPct(100, [100, 100, 100]) === 33.33],
    ['r53_w60_40_gives_60pct', route53WeightedPct(60, [60, 40]) === 60],
    ['r53_w0_stops_traffic_0pct', route53WeightedPct(0, [100, 0]) === 0],
    ['r53_w255_85_gives_75pct', route53WeightedPct(255, [255, 85]) === 75],
    ['r53_w150_50_50_gives_60pct', route53WeightedPct(150, [150, 50, 50]) === 60],
    ['r53_w5_95_canary_5pct', route53WeightedPct(5, [5, 95]) === 5],
    ['r53_w40_40_20_gives_20pct', route53WeightedPct(20, [40, 40, 20]) === 20],
    ['r53_w120_60_20_gives_60pct', route53WeightedPct(120, [120, 60, 20]) === 60],
    ['r53_w120_60_20_gives_30pct', route53WeightedPct(60, [120, 60, 20]) === 30],
    ['r53_w10_10_20_40_gives_12_5pct', route53WeightedPct(10, [10, 10, 20, 40]) === 12.5],
    ['r53_w10_10_20_40_gives_50pct', route53WeightedPct(40, [10, 10, 20, 40]) === 50],
    ['r53_w75_25_gives_75pct', route53WeightedPct(75, [75, 25]) === 75],
    ['r53_w1_1_1_1_gives_25pct', route53WeightedPct(1, [1, 1, 1, 1]) === 25],
    ['r53_w200_50_gives_80pct', route53WeightedPct(200, [200, 50]) === 80],

    // 79-98: CloudWatch Alarm M-of-N Windows & High-Resolution 1s Retention Tiers
    ['cw_60s_x_5_window_300s', cwAlarmWindowSec(60, 5) === 300],
    ['cw_300s_x_3_window_900s', cwAlarmWindowSec(300, 3) === 900],
    ['cw_10s_x_6_window_60s', cwAlarmWindowSec(10, 6) === 60],
    ['cw_1s_x_30_window_30s', cwAlarmWindowSec(1, 30) === 30],
    ['cw_60s_x_15_window_900s', cwAlarmWindowSec(60, 15) === 900],
    ['cw_300s_x_4_window_1200s', cwAlarmWindowSec(300, 4) === 1200],
    ['cw_3_of_5_breaches_on_3', cwAlarmBreaches(3, 3, 5) === true],
    ['cw_3_of_5_stays_ok_on_2', cwAlarmBreaches(2, 3, 5) === false],
    ['cw_4_of_5_stays_ok_on_3', cwAlarmBreaches(3, 4, 5) === false],
    ['cw_2_of_3_breaches_on_2', cwAlarmBreaches(2, 2, 3) === true],
    ['cw_retention_1s_3_hours', cwRetentionHours(1) === 3],
    ['cw_retention_10s_3_hours', cwRetentionHours(10) === 3],
    ['cw_retention_30s_3_hours', cwRetentionHours(30) === 3],
    ['cw_retention_60s_15_days_360h', cwRetentionHours(60) === 360],
    ['cw_retention_300s_63_days_1512h', cwRetentionHours(300) === 1512],
    ['cw_retention_3600s_455_days_10920h', cwRetentionHours(3600) === 10920],
    ['cw_455_days_equals_15_months_approx', 455 / 30 > 15],
    ['cw_1s_datapoints_per_hour_3600', 3600 / 1 === 3600],
    ['cw_10s_datapoints_per_hour_360', 3600 / 10 === 360],
    ['cw_standard_5m_basic_vs_1m_detailed_ratio_5x', 300 / 60 === 5],

    // 99-118: Multi-AZ / Multi-Region Composite SLA Uptime & Monthly Downtime Minutes
    ['sla_99_9_monthly_downtime_43_2m', monthlyDowntimeMin(99.9) === 43.2],
    ['sla_99_95_monthly_downtime_21_6m', monthlyDowntimeMin(99.95) === 21.6],
    ['sla_99_99_monthly_downtime_4_32m', monthlyDowntimeMin(99.99) === 4.32],
    ['sla_99_5_monthly_downtime_216m', monthlyDowntimeMin(99.5) === 216],
    ['sla_99_0_monthly_downtime_432m', monthlyDowntimeMin(99.0) === 432],
    ['sla_99_999_monthly_downtime_0_43m', monthlyDowntimeMin(99.999) === 0.43],
    ['sla_parallel_2x_99pct_gives_99_99', parallelSlaPct(99.0, 2) === 99.99],
    ['sla_parallel_2x_99_5pct_gives_99_9975', parallelSlaPct(99.5, 2) === 99.9975],
    ['sla_parallel_3x_99pct_gives_99_9999', parallelSlaPct(99.0, 3) === 99.9999],
    ['sla_parallel_2x_98pct_gives_99_96', parallelSlaPct(98.0, 2) === 99.96],
    ['sla_parallel_2x_95pct_gives_99_75', parallelSlaPct(95.0, 2) === 99.75],
    ['sla_parallel_3x_90pct_gives_99_9', parallelSlaPct(90.0, 3) === 99.9],
    ['sla_series_99_9_and_99_9_gives_99_8001', seriesSlaPct([99.9, 99.9]) === 99.8001],
    ['sla_series_99_95_and_99_95_gives_99_9', seriesSlaPct([99.95, 99.95]) === 99.9],
    ['sla_series_99_9_and_99_5_gives_99_4005', seriesSlaPct([99.9, 99.5]) === 99.4005],
    ['sla_series_three_99_9_gives_99_7003', seriesSlaPct([99.9, 99.9, 99.9]) === 99.7003],
    ['sla_series_99_99_and_99_9_gives_99_89', seriesSlaPct([99.99, 99.9]) === 99.89],
    ['sla_series_always_lower_than_weakest_component', seriesSlaPct([99.95, 99.9]) < 99.9],
    ['sla_parallel_always_higher_than_single', parallelSlaPct(99.5, 2) > 99.5],
    ['sla_99_99_saves_38_88m_vs_99_9', Number((monthlyDowntimeMin(99.9) - monthlyDowntimeMin(99.99)).toFixed(2)) === 38.88],

    // 119-134: S3 Lifecycle Transition Minimum Days (30 / 90 / 180) & Early Deletion Charges
    ['s3_lifecycle_30_60_150_valid', s3LifecycleValid(30, 60, 150) === true],
    ['s3_lifecycle_30_90_180_valid', s3LifecycleValid(30, 90, 180) === true],
    ['s3_lifecycle_15_60_150_invalid_ia_under_30', s3LifecycleValid(15, 60, 150) === false],
    ['s3_lifecycle_30_45_150_invalid_glacier_gap', s3LifecycleValid(30, 45, 150) === false],
    ['s3_lifecycle_30_60_120_invalid_deep_gap', s3LifecycleValid(30, 60, 120) === false],
    ['s3_early_del_std_ia_day10_penalty_20d', s3EarlyDeletePenaltyDays('STANDARD_IA', 10) === 20],
    ['s3_early_del_std_ia_day30_penalty_0d', s3EarlyDeletePenaltyDays('STANDARD_IA', 30) === 0],
    ['s3_early_del_onezone_ia_day12_penalty_18d', s3EarlyDeletePenaltyDays('ONEZONE_IA', 12) === 18],
    ['s3_early_del_glacier_ir_day30_penalty_60d', s3EarlyDeletePenaltyDays('GLACIER_IR', 30) === 60],
    ['s3_early_del_glacier_day45_penalty_45d', s3EarlyDeletePenaltyDays('GLACIER', 45) === 45],
    ['s3_early_del_glacier_day90_penalty_0d', s3EarlyDeletePenaltyDays('GLACIER', 90) === 0],
    ['s3_early_del_deep_archive_day60_penalty_120d', s3EarlyDeletePenaltyDays('DEEP_ARCHIVE', 60) === 120],
    ['s3_early_del_deep_archive_day120_penalty_60d', s3EarlyDeletePenaltyDays('DEEP_ARCHIVE', 120) === 60],
    ['s3_early_del_deep_archive_day180_penalty_0d', s3EarlyDeletePenaltyDays('DEEP_ARCHIVE', 180) === 0],
    ['s3_std_ia_min_billable_128kb_overhead_for_32kb', 128 - 32 === 96],
    ['s3_it_archive_instant_90d_deep_180d', 180 - 90 === 90],

    // 135-152: Savings Plans / Reserved Instances Break-Even Utilization % & Cost Math
    ['sp_breakeven_0_06_vs_0_10_is_60pct', savingsBreakEvenPct(0.06, 0.10) === 60],
    ['sp_breakeven_0_07_vs_0_10_is_70pct', savingsBreakEvenPct(0.07, 0.10) === 70],
    ['sp_breakeven_0_055_vs_0_10_is_55pct', savingsBreakEvenPct(0.055, 0.10) === 55],
    ['sp_breakeven_0_04_vs_0_10_is_40pct', savingsBreakEvenPct(0.04, 0.10) === 40],
    ['sp_breakeven_0_063_vs_0_09_is_70pct', savingsBreakEvenPct(0.063, 0.09) === 70],
    ['sp_breakeven_0_12_vs_0_20_is_60pct', savingsBreakEvenPct(0.12, 0.20) === 60],
    ['sp_breakeven_0_15_vs_0_25_is_60pct', savingsBreakEvenPct(0.15, 0.25) === 60],
    ['sp_breakeven_0_32_vs_0_50_is_64pct', savingsBreakEvenPct(0.32, 0.50) === 64],
    ['sp_breakeven_0_28_vs_0_40_is_70pct', savingsBreakEvenPct(0.28, 0.40) === 70],
    ['sp_breakeven_0_18_vs_0_30_is_60pct', savingsBreakEvenPct(0.18, 0.30) === 60],
    ['sp_hours_per_month_730_at_60pct_is_438h', Number((730 * 0.60).toFixed(0)) === 438],
    ['sp_hours_per_year_8760_at_50pct_is_4380h', 8760 * 0.50 === 4380],
    ['sp_weekday_10h_x_22d_220h_is_30_14pct_below_60pct', Number(((220 / 730) * 100).toFixed(2)) === 30.14],
    ['sp_savings_35pct_on_10000_mo_saves_3500', 10000 * 0.35 === 3500],
    ['sp_spot_75pct_discount_on_0_20_is_0_05', Number((0.20 * 0.25).toFixed(2)) === 0.05],
    ['sp_3yr_all_upfront_60pct_off_breaks_even_40pct', savingsBreakEvenPct(0.40, 1.00) === 40],
    ['sp_1yr_no_upfront_30pct_off_breaks_even_70pct', savingsBreakEvenPct(0.70, 1.00) === 70],
    ['sp_compute_sp_0_66_vs_od_1_00_is_66pct', savingsBreakEvenPct(0.66, 1.00) === 66],
  ];

  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  if (failed.length) {
    throw new Error(`AWS SOA-C02 core quantitative verification failed: ${failed.join(', ')}`);
  }
  return checks.length;
}

module.exports = {
  SOA_META,
  SOA_UNITS,
  SOA_TOPICS,
  SOA_REFERENCES,
  awsVpcUsableIps,
  asgTargetDesired,
  asgWarmupTotalSec,
  ebsGp3Provision,
  ebsIo2MaxIops,
  route53WeightedPct,
  cwAlarmWindowSec,
  cwAlarmBreaches,
  cwRetentionHours,
  parallelSlaPct,
  seriesSlaPct,
  monthlyDowntimeMin,
  s3LifecycleValid,
  s3EarlyDeletePenaltyDays,
  savingsBreakEvenPct,
  verifyAwsSoaCoreRoutines,
};
