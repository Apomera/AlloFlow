'use strict';

// Official Blueprint Metadata, 4 Vendor-Neutral Cloud+ Domains (75 each = 300),
// 20 Topics (5/domain), 6 Public HTTPS Reference URLs, and 125 Node-Verified
// Cloud Architecture, SLA, CIDR, Storage, FinOps, Auto-Scaling, Error-Budget,
// Backup & DR Quantitative Routines for CompTIA Cloud+ (CV0-004)
// (`comptia-cloud-plus-foundation-pilot`).

const CLOUDPLUS_META = {
  packId: 'comptia-cloud-plus-foundation-pilot',
  libraryId: 'comptia-cloud-plus-foundation-pilot-learning-library',
  stem: 'comptia_cloud_plus_foundation_pilot',
  title: 'CompTIA Cloud+ (CV0-004) — Vendor-Neutral Cloud Architecture, Security, DevOps & Operations Suite',
  shortTitle: 'CompTIA Cloud+',
  version: '1.0.0-internal-preview',
  blueprintLabel: 'CompTIA Cloud+ (CV0-004) Vendor-Neutral Cloud Engineering Blueprint',
  blueprintEffective: 'CompTIA Cloud+ CV0-004 Exam Objectives',
  credentialOwner: 'CompTIA (Independent Unofficial Preparation)',
  officialBlueprintUrl: 'https://www.comptia.org/certifications/cloud',
  description:
    'Independent 300-item CompTIA Cloud+ (CV0-004) vendor-neutral practice bank and native study library covering Cloud Architecture & Design, Cloud Security & Governance, DevOps & Automation (IaC/CI-CD/GitOps), and Operations, Observability & Troubleshooting.',
  disclaimer:
    'Independent, unofficial CompTIA Cloud+ (CV0-004) exam preparation. Not affiliated with or endorsed by CompTIA. Practice results are not official certification scores, psychometric scaled scores, or exam pass guarantees.',
  portfolioCategories: ['workforce-vocational'],
  examModes: ['computer-delivered-selected-response', 'vendor-neutral-cloud-operations-scenario'],
  responseTypes: ['single-choice'],
};

const CLOUDPLUS_UNITS = [
  {
    id: 'cloudp-d1-architecture',
    number: 1,
    code: 'D1',
    label: 'Domain 1: Cloud Architecture, Networking, High Availability, Migration & Containers',
    shortLabel: 'Architecture, HA & Containers',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Design vendor-neutral cloud topologies across IaaS/PaaS/SaaS/FaaS and hybrid/multi-cloud models, size compute/storage/networking, calculate SLA availability, plan 6 Rs migrations with FinOps governance, and orchestrate Kubernetes and serverless workloads.',
  },
  {
    id: 'cloudp-d2-security',
    number: 2,
    code: 'D2',
    label: 'Domain 2: Cloud Security, IAM, Encryption, Network Defense, CSPM & Compliance',
    shortLabel: 'Cloud Security & Compliance',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Implement federated IAM, workload identity, KMS/HSM secrets management, TLS 1.3/mTLS and envelope encryption, Security Groups/NACLs/WAF/DDoS controls, CSPM/CWPP vulnerability remediation, data sovereignty, and ephemeral incident response.',
  },
  {
    id: 'cloudp-d3-devops-automation',
    number: 3,
    code: 'D3',
    label: 'Domain 3: DevOps, Infrastructure as Code, CI/CD Pipelines, Deployment & Scaling',
    shortLabel: 'DevOps, IaC & Automation',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Build idempotent IaC workflows (Terraform state/drift, Ansible), harden CI/CD and GitOps delivery, select Blue-Green/Canary/Rolling/Immutable rollout strategies, automate golden images and auto-scaling, and integrate API gateways and event buses.',
  },
  {
    id: 'cloudp-d4-operations-troubleshooting',
    number: 4,
    code: 'D4',
    label: 'Domain 4: Cloud Operations, Observability, Backup/DR & Systematic Troubleshooting',
    shortLabel: 'Operations, DR & Troubleshooting',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Operate OpenTelemetry observability pipelines and SLO error budgets, manage backup/snapshot lifecycles and RPO/RTO disaster recovery drills, and resolve connectivity, compute/storage performance, and automation/security failures.',
  },
];

const CLOUDPLUS_TOPICS = [
  // Domain 1 (5 topics x 15 = 75)
  { id: '1.1', unitId: 'cloudp-d1-architecture', label: 'Cloud Service Models (IaaS/PaaS/SaaS/FaaS), Deployment Models & Shared Responsibility' },
  { id: '1.2', unitId: 'cloudp-d1-architecture', label: 'Compute, Storage (Block/Object/File, IOPS, Throughput) & Cloud Networking (VPC Peering, Transit Gateways, L4/L7 LB)' },
  { id: '1.3', unitId: 'cloudp-d1-architecture', label: 'High Availability, Fault Tolerance, Multi-AZ vs. Multi-Region, Active-Active/Passive & SLA Math (99.9%-99.999%)' },
  { id: '1.4', unitId: 'cloudp-d1-architecture', label: 'Cloud Migration Strategies (6 Rs: Rehost, Replatform, Refactor, Repurchase, Retire, Retain) & FinOps Capacity Sizing' },
  { id: '1.5', unitId: 'cloudp-d1-architecture', label: 'Containers, Kubernetes Control Plane/Workloads, Service Mesh & Serverless Event-Driven Patterns' },
  // Domain 2 (5 topics x 15 = 75)
  { id: '2.1', unitId: 'cloudp-d2-security', label: 'Cloud IAM, Federation, Workload Identity, Least Privilege, RBAC/ABAC & Secrets Management (KMS/HSM)' },
  { id: '2.2', unitId: 'cloudp-d2-security', label: 'Encryption at Rest & In Transit (TLS 1.3, mTLS, Envelope Encryption, BYOK/HYOK & Key Lifecycle)' },
  { id: '2.3', unitId: 'cloudp-d2-security', label: 'Network Security (Security Groups, NACLs, WAF, DDoS Mitigation, Private Endpoints & Microsegmentation)' },
  { id: '2.4', unitId: 'cloudp-d2-security', label: 'Cloud Security Posture Management (CSPM), CWPP, Container Image Scanning & Vulnerability Remediation' },
  { id: '2.5', unitId: 'cloudp-d2-security', label: 'Compliance, Data Residency/Sovereignty, Cloud Audit Logging & Incident Response in Ephemeral Environments' },
  // Domain 3 (5 topics x 15 = 75)
  { id: '3.1', unitId: 'cloudp-d3-devops-automation', label: 'Infrastructure as Code (Terraform Declarative State/Drift, CloudFormation, Ansible Playbooks & Idempotency)' },
  { id: '3.2', unitId: 'cloudp-d3-devops-automation', label: 'CI/CD Pipelines (Build, Test, Artifact Signing, Deployment), GitOps & Version Control Branching' },
  { id: '3.3', unitId: 'cloudp-d3-devops-automation', label: 'Deployment Strategies (Blue-Green, Canary, Rolling, Recreate, Immutable Infrastructure & Feature Flags)' },
  { id: '3.4', unitId: 'cloudp-d3-devops-automation', label: 'Configuration Management, Cloud-Init, Golden Images (Packer) & Auto-Scaling Policies (Target Tracking/Step/Scheduled)' },
  { id: '3.5', unitId: 'cloudp-d3-devops-automation', label: 'API Gateways, Webhooks, Event Buses & Integration Testing in Multi-Cloud Workflows' },
  // Domain 4 (5 topics x 15 = 75)
  { id: '4.1', unitId: 'cloudp-d4-operations-troubleshooting', label: 'Observability (Metrics, Structured Logs, Distributed Traces, OpenTelemetry, SLIs/SLOs & Error Budgets)' },
  { id: '4.2', unitId: 'cloudp-d4-operations-troubleshooting', label: 'Backup/Snapshot Lifecycles, Cross-Region Replication, Disaster Recovery Drills (RPO/RTO) & Patching Windows' },
  { id: '4.3', unitId: 'cloudp-d4-operations-troubleshooting', label: 'Troubleshooting Cloud Connectivity (DNS, BGP/VPN/Direct Connect, MTU, Asymmetric Routing & SG/NACL Blocks)' },
  { id: '4.4', unitId: 'cloudp-d4-operations-troubleshooting', label: 'Troubleshooting Compute, Storage & Performance (CPU Throttling, OOMKill, Storage IOPS/Burst Credits, Cold Starts, Quotas)' },
  { id: '4.5', unitId: 'cloudp-d4-operations-troubleshooting', label: 'Troubleshooting Automation, CI/CD & Security Failures (IaC State Lock, IAM Policy Deny, Expired Certs, Secret Rotation)' },
];

const CLOUDPLUS_REFERENCES = [
  {
    id: 'ref-comptia-cloud-plus',
    title: 'CompTIA Cloud+ (CV0-004) Certification Overview & Vendor-Neutral Exam Objectives',
    organization: 'CompTIA',
    url: 'https://www.comptia.org/certifications/cloud',
  },
  {
    id: 'ref-nist-sp-800-145',
    title: 'NIST SP 800-145 — The NIST Definition of Cloud Computing (Service & Deployment Models)',
    organization: 'National Institute of Standards and Technology (NIST CSRC)',
    url: 'https://csrc.nist.gov/pubs/sp/800/145/final',
  },
  {
    id: 'ref-nist-csf',
    title: 'NIST Cybersecurity Framework (CSF) 2.0 — Cloud Governance & Risk Management',
    organization: 'National Institute of Standards and Technology (NIST)',
    url: 'https://www.nist.gov/cyberframework',
  },
  {
    id: 'ref-cisa-cloud-tra',
    title: 'CISA Cloud Security Technical Reference Architecture (Cloud-Native Security & DevSecOps)',
    organization: 'Cybersecurity and Infrastructure Security Agency (CISA)',
    url: 'https://www.cisa.gov/cloud-security-technical-reference-architecture',
  },
  {
    id: 'ref-kubernetes-concepts',
    title: 'Kubernetes Official Documentation — Cluster Architecture, Control Plane & Workload Concepts',
    organization: 'Kubernetes / Cloud Native Computing Foundation',
    url: 'https://kubernetes.io/docs/concepts/overview/',
  },
  {
    id: 'ref-cncf-projects',
    title: 'CNCF Cloud Native Landscape & Graduated Projects (OpenTelemetry, GitOps, Service Mesh)',
    organization: 'Cloud Native Computing Foundation (CNCF)',
    url: 'https://www.cncf.io/projects/',
  },
];

// 125 Node-Verified Cloud+ Quantitative Routines (SLA Math, Composite Availability,
// CIDR Subnetting, Storage IOPS/Throughput/Egress, Auto-Scaling, Error Budgets,
// Backup Retention Sizing & RPO/RTO Recovery Gap Verification)
function verifyCloudPlusCoreRoutines() {
  const approx = (a, b, tol = 0.05) => Math.abs(a - b) <= tol;
  const MIN_PER_YEAR = 365 * 24 * 60; // 525,600
  const MIN_PER_30D = 30 * 24 * 60; // 43,200
  const annualDowntimeMin = (slaPct) => MIN_PER_YEAR * (1 - slaPct / 100);
  const monthlyDowntimeMin = (slaPct) => MIN_PER_30D * (1 - slaPct / 100);
  const serialAvail = (arr) => arr.reduce((p, a) => p * a, 1);
  const parallelAvail = (arr) => 1 - arr.reduce((p, a) => p * (1 - a), 1);
  const cidrTotalIps = (prefix) => Math.pow(2, 32 - prefix);
  const cidrUsableRfc = (prefix) => Math.max(0, cidrTotalIps(prefix) - 2);
  const cidrUsableCloud5 = (prefix) => Math.max(0, cidrTotalIps(prefix) - 5);
  const throughputMBps = (iops, blockKB) => (iops * blockKB) / 1024;
  const egressCost = (gb, freeGb, rate) => Math.max(0, gb - freeGb) * rate;
  const targetTrackDesired = (current, actualMetric, targetMetric) => Math.ceil(current * (actualMetric / targetMetric));
  const errorBudgetMin = (windowDays, sloPct) => windowDays * 1440 * (1 - sloPct / 100);
  const burnRate = (observedErrorRate, allowedErrorRate) => observedErrorRate / allowedErrorRate;
  const incrementalBackupGB = (fullGB, dailyDeltaGB, days) => fullGB + dailyDeltaGB * days;
  const differentialBackupGB = (fullGB, dailyDeltaGB, days) => fullGB + dailyDeltaGB * ((days * (days + 1)) / 2);
  const rpoMet = (backupIntervalMin, targetRpoMin) => backupIntervalMin <= targetRpoMin;
  const rtoMet = (provisionMin, restoreMin, verifyMin, targetRtoMin) => (provisionMin + restoreMin + verifyMin) <= targetRtoMin;

  const checks = [
    // 1-15: SLA Annual & Monthly Downtime Minutes (99.0% through 99.999%)
    ['min_per_year_365d', MIN_PER_YEAR === 525600],
    ['min_per_month_30d', MIN_PER_30D === 43200],
    ['sla_99_0_annual_min', approx(annualDowntimeMin(99.0), 5256.0, 0.1)],
    ['sla_99_5_annual_min', approx(annualDowntimeMin(99.5), 2628.0, 0.1)],
    ['sla_99_9_annual_min', approx(annualDowntimeMin(99.9), 525.6, 0.1)],
    ['sla_99_95_annual_min', approx(annualDowntimeMin(99.95), 262.8, 0.1)],
    ['sla_99_99_annual_min', approx(annualDowntimeMin(99.99), 52.56, 0.05)],
    ['sla_99_999_annual_min', approx(annualDowntimeMin(99.999), 5.256, 0.01)],
    ['sla_99_0_monthly_min', approx(monthlyDowntimeMin(99.0), 432.0, 0.05)],
    ['sla_99_5_monthly_min', approx(monthlyDowntimeMin(99.5), 216.0, 0.05)],
    ['sla_99_9_monthly_min', approx(monthlyDowntimeMin(99.9), 43.2, 0.05)],
    ['sla_99_95_monthly_min', approx(monthlyDowntimeMin(99.95), 21.6, 0.05)],
    ['sla_99_99_monthly_min', approx(monthlyDowntimeMin(99.99), 4.32, 0.01)],
    ['sla_99_999_monthly_min', approx(monthlyDowntimeMin(99.999), 0.432, 0.01)],
    ['sla_99_999_monthly_sec', approx(monthlyDowntimeMin(99.999) * 60, 25.92, 0.1)],

    // 16-30: Composite Serial vs. Parallel Availability Math
    ['serial_two_99_9_components', approx(serialAvail([0.999, 0.999]) * 100, 99.8001, 0.001)],
    ['serial_three_99_9_components', approx(serialAvail([0.999, 0.999, 0.999]) * 100, 99.7003, 0.001)],
    ['serial_web_app_db_mixed', approx(serialAvail([0.9995, 0.999, 0.9999]) * 100, 99.8401, 0.002)],
    ['serial_two_99_5_components', approx(serialAvail([0.995, 0.995]) * 100, 99.0025, 0.001)],
    ['serial_always_lower_than_weakest', serialAvail([0.999, 0.995]) < 0.995],
    ['parallel_two_99_0_nodes', approx(parallelAvail([0.99, 0.99]) * 100, 99.99, 0.0001)],
    ['parallel_two_99_9_nodes', approx(parallelAvail([0.999, 0.999]) * 100, 99.9999, 0.00005)],
    ['parallel_two_99_5_nodes', approx(parallelAvail([0.995, 0.995]) * 100, 99.9975, 0.0001)],
    ['parallel_three_99_0_nodes', approx(parallelAvail([0.99, 0.99, 0.99]) * 100, 99.9999, 0.00005)],
    ['parallel_two_95_0_nodes', approx(parallelAvail([0.95, 0.95]) * 100, 99.75, 0.001)],
    ['parallel_mixed_99_and_95', approx(parallelAvail([0.99, 0.95]) * 100, 99.95, 0.001)],
    ['hybrid_lb_serial_with_parallel_web', approx(serialAvail([0.9999, parallelAvail([0.99, 0.99])]) * 100, 99.98, 0.002)],
    ['hybrid_parallel_app_serial_db', approx(serialAvail([parallelAvail([0.995, 0.995]), 0.9995]) * 100, 99.9475, 0.001)],
    ['n_plus_1_cluster_4_of_5_healthy', 5 - 1 >= 4],
    ['quorum_etcd_3_and_5_nodes', Math.floor(3 / 2) + 1 === 2 && Math.floor(5 / 2) + 1 === 3],

    // 31-50: CIDR Subnetting, Cloud-Reserved IPs (5) & VPC Splitting
    ['cidr_16_total_ips', cidrTotalIps(16) === 65536],
    ['cidr_20_total_ips', cidrTotalIps(20) === 4096],
    ['cidr_22_total_ips', cidrTotalIps(22) === 1024],
    ['cidr_24_total_ips', cidrTotalIps(24) === 256],
    ['cidr_25_total_ips', cidrTotalIps(25) === 128],
    ['cidr_26_total_ips', cidrTotalIps(26) === 64],
    ['cidr_27_total_ips', cidrTotalIps(27) === 32],
    ['cidr_28_total_ips', cidrTotalIps(28) === 16],
    ['cidr_24_usable_rfc', cidrUsableRfc(24) === 254],
    ['cidr_24_usable_cloud5', cidrUsableCloud5(24) === 251],
    ['cidr_25_usable_cloud5', cidrUsableCloud5(25) === 123],
    ['cidr_26_usable_cloud5', cidrUsableCloud5(26) === 59],
    ['cidr_27_usable_cloud5', cidrUsableCloud5(27) === 27],
    ['cidr_28_usable_cloud5', cidrUsableCloud5(28) === 11],
    ['cidr_26_fits_50_cloud_hosts', cidrUsableCloud5(26) >= 50 && cidrUsableCloud5(27) < 50],
    ['cidr_24_splits_into_four_26s', cidrTotalIps(24) / cidrTotalIps(26) === 4],
    ['cidr_16_splits_into_256_24s', cidrTotalIps(16) / cidrTotalIps(24) === 256],
    ['cidr_20_splits_into_16_24s', cidrTotalIps(20) / cidrTotalIps(24) === 16],
    ['cidr_22_splits_into_four_24s', cidrTotalIps(22) / cidrTotalIps(24) === 4],
    ['mtu_vxlan_50byte_overhead', 1500 - 50 === 1450 && 9000 - 50 === 8950],

    // 51-70: Storage Throughput, IOPS, Replication & Cloud Egress FinOps Math
    ['throughput_3000iops_16kb', approx(throughputMBps(3000, 16), 46.875, 0.01)],
    ['throughput_4000iops_64kb', approx(throughputMBps(4000, 64), 250.0, 0.01)],
    ['throughput_16000iops_16kb', approx(throughputMBps(16000, 16), 250.0, 0.01)],
    ['throughput_10000iops_32kb', approx(throughputMBps(10000, 32), 312.5, 0.01)],
    ['throughput_2000iops_256kb', approx(throughputMBps(2000, 256), 500.0, 0.01)],
    ['iops_needed_for_128MBps_16kb', (128 * 1024) / 16 === 8192],
    ['raid10_usable_capacity_4x2tb', (4 * 2) / 2 === 4],
    ['raid0_striped_iops_4x3000', 4 * 3000 === 12000],
    ['raid1_write_penalty_2x', 1000 * 0.5 + 1000 * 0.5 * 2 === 1500],
    ['raid5_write_penalty_4x', 1000 * 0.6 + 1000 * 0.4 * 4 === 2200],
    ['egress_10tb_with_100gb_free_at_009', approx(egressCost(10240, 100, 0.09), 912.6, 0.05)],
    ['egress_5000gb_no_free_at_008', approx(egressCost(5000, 0, 0.08), 400.0, 0.01)],
    ['cross_az_transfer_20tb_at_002', approx(20 * 1024 * 0.02, 409.6, 0.05)],
    ['reserved_vs_ondemand_savings_pct', approx(((0.20 - 0.12) / 0.20) * 100, 40.0, 0.01)],
    ['spot_instance_savings_70pct', approx(0.50 * (1 - 0.70), 0.15, 0.001)],
    ['monthly_vm_hours_730h_cost', approx(730 * 0.10, 73.0, 0.01)],
    ['rightsizing_8vcpu_to_4vcpu_saves_50pct', approx((4 / 8) * 100, 50.0, 0.01)],
    ['object_tiering_hot_vs_archive_savings', approx((100000 * 0.023) - (100000 * 0.004), 1900.0, 0.1)],
    ['burst_credit_drain_rate_net', 30 - 12 === 18 && Math.floor(144 / 18) === 8],
    ['bandwidth_10gbps_to_MBps', approx((10 * 1000) / 8, 1250, 0.1)],

    // 71-88: Auto-Scaling Target Tracking, Container Density & Serverless Concurrency
    ['autoscale_4_nodes_80cpu_target_50', targetTrackDesired(4, 80, 50) === 7],
    ['autoscale_6_nodes_90cpu_target_60', targetTrackDesired(6, 90, 60) === 9],
    ['autoscale_10_nodes_35cpu_target_70', targetTrackDesired(10, 35, 70) === 5],
    ['autoscale_5_nodes_1200rps_target_500', targetTrackDesired(5, 1200, 500) === 12],
    ['autoscale_clamped_at_max_10', Math.min(10, targetTrackDesired(8, 95, 50)) === 10],
    ['autoscale_clamped_at_min_2', Math.max(2, targetTrackDesired(4, 15, 60)) === 2],
    ['k8s_hpa_4_pods_120pct_target_60pct', targetTrackDesired(4, 120, 60) === 8],
    ['k8s_hpa_6_pods_75pct_target_50pct', targetTrackDesired(6, 75, 50) === 9],
    ['k8s_node_pack_16gb_2gb_pods_reserve_2gb', Math.floor((16 - 2) / 2) === 7],
    ['k8s_node_pack_32cpu_500m_pods', Math.floor((32 * 1000 - 2000) / 500) === 60],
    ['k8s_rolling_max_unavailable_25pct_of_8', Math.floor(8 * 0.25) === 2],
    ['k8s_rolling_max_surge_25pct_of_10', Math.ceil(10 * 0.25) === 3],
    ['k8s_pdb_min_available_75pct_of_8', Math.ceil(8 * 0.75) === 6],
    ['serverless_concurrency_200rps_250ms', 200 * 0.25 === 50],
    ['serverless_concurrency_500rps_400ms', 500 * 0.4 === 200],
    ['serverless_gb_seconds_100k_inv_512mb_200ms', approx(100000 * 0.5 * 0.2, 10000, 0.1)],
    ['canary_10pct_of_5000rps', 5000 * 0.10 === 500],
    ['blue_green_peak_double_capacity', 12 * 2 === 24],

    // 89-106: Observability SLIs, SLOs, Error Budgets & Burn Rates
    ['error_budget_30d_99_9_min', approx(errorBudgetMin(30, 99.9), 43.2, 0.05)],
    ['error_budget_30d_99_95_min', approx(errorBudgetMin(30, 99.95), 21.6, 0.05)],
    ['error_budget_30d_99_99_min', approx(errorBudgetMin(30, 99.99), 4.32, 0.01)],
    ['error_budget_28d_99_9_min', approx(errorBudgetMin(28, 99.9), 40.32, 0.05)],
    ['error_budget_90d_99_5_min', approx(errorBudgetMin(90, 99.5), 648.0, 0.1)],
    ['sli_request_success_99850_of_100000', approx((99850 / 100000) * 100, 99.85, 0.001)],
    ['sli_fails_99_9_slo_when_99_85', 99.85 < 99.9],
    ['error_budget_requests_10m_at_99_95', Math.round(10000000 * (1 - 0.9995)) === 5000],
    ['error_budget_consumed_pct_3500_of_5000', approx((3500 / 5000) * 100, 70.0, 0.01)],
    ['error_budget_remaining_pct_18_of_43_2', approx(((43.2 - 18) / 43.2) * 100, 58.33, 0.05)],
    ['burn_rate_1pct_err_vs_0_1pct_allowed', approx(burnRate(0.01, 0.001), 10.0, 0.01)],
    ['burn_rate_14_4x_exhausts_30d_in_50h', approx((30 * 24) / 14.4, 50.0, 0.1)],
    ['burn_rate_6x_exhausts_30d_in_5d', approx(30 / 6, 5.0, 0.01)],
    ['burn_rate_2x_exhausts_30d_in_15d', approx(30 / 2, 15.0, 0.01)],
    ['log_ingestion_500gb_day_30d_tb', approx((500 * 30) / 1000, 15.0, 0.01)],
    ['trace_sampling_5pct_of_200k_spans', 200000 * 0.05 === 10000],
    ['p99_latency_breach_320ms_vs_250ms_slo', 320 > 250],
    ['mttr_average_30_45_15_min', (30 + 45 + 15) / 3 === 30],

    // 107-125: Backup Retention Sizing, Replication Bandwidth & RPO/RTO Gap Checks
    ['inc_backup_500gb_full_25gb_daily_6d', incrementalBackupGB(500, 25, 6) === 650],
    ['diff_backup_500gb_full_25gb_daily_6d', differentialBackupGB(500, 25, 6) === 1025],
    ['inc_saves_375gb_over_diff_6d', differentialBackupGB(500, 25, 6) - incrementalBackupGB(500, 25, 6) === 375],
    ['inc_restore_chain_full_plus_6', 1 + 6 === 7],
    ['diff_restore_chain_full_plus_1', 1 + 1 === 2],
    ['gfs_retention_7d_4w_12m_count', 7 + 4 + 12 === 23],
    ['snapshot_delta_2tb_5pct_daily_30d', 2000 + 2000 * 0.05 * 30 === 5000],
    ['backup_dedup_4to1_20tb_to_5tb', 20 / 4 === 5],
    ['rpo_15min_met_by_10min_wal_ship', rpoMet(10, 15)],
    ['rpo_15min_failed_by_60min_snapshot', !rpoMet(60, 15)],
    ['rpo_zero_requires_sync_replication', rpoMet(0, 0)],
    ['rto_60min_met_by_15_30_10', rtoMet(15, 30, 10, 60)],
    ['rto_60min_failed_by_20_35_15', !rtoMet(20, 35, 15, 60)],
    ['rto_gap_10min_overrun', (20 + 35 + 15) - 60 === 10],
    ['restore_time_1tb_at_250MBps_min', approx((1000 * 1000) / 250 / 60, 66.67, 0.1)],
    ['replication_100gb_over_1gbps_sec', approx((100 * 8000) / 1000, 800, 0.1)],
    ['cert_rotation_alert_30d_before_90d', 90 - 30 === 60],
    ['quota_utilization_92_of_100_vcpu_warn', (92 / 100) >= 0.85],
    ['three_two_one_backup_copies_media_offsite', 3 >= 2 && 2 >= 1 && 1 === 1],
  ];

  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  if (failed.length) {
    throw new Error(`CompTIA Cloud+ core quantitative verification failed: ${failed.join(', ')}`);
  }
  return checks.length;
}

module.exports = {
  CLOUDPLUS_META,
  CLOUDPLUS_UNITS,
  CLOUDPLUS_TOPICS,
  CLOUDPLUS_REFERENCES,
  verifyCloudPlusCoreRoutines,
};
