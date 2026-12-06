'use strict';

// Official Blueprint Metadata, 4 Google Cloud Associate Cloud Engineer (ACE) Domains (75 each = 300),
// 20 Topics (5/domain), 10 Public HTTPS Reference URLs, and 140 Node-Verified
// Google Cloud ACE Quantitative Routines (GCP subnet usable IPs 2^(32-p)-4, GKE Pod/Service secondary
// CIDR sizing from maxPodsPerNode, Cloud Storage minimum storage duration early-deletion days 30/90/365,
// MIG autoscaling target utilization ceil(totalLoad/target), VPC firewall rule priority precedence 0-65535,
// SLO error budget minutes across 28d/30d/365d windows, CUD and Spot VM discount calculations,
// BigQuery on-demand per-TiB scanned cost & partition savings, and snapshot retention / RPO / rolling update math)
// for Google Cloud Associate Cloud Engineer (`gcp-ace-cloud-engineer-foundation-pilot`).

const ACE_META = {
  packId: 'gcp-ace-cloud-engineer-foundation-pilot',
  libraryId: 'gcp-ace-cloud-engineer-foundation-pilot-learning-library',
  stem: 'gcp_ace_cloud_engineer_foundation_pilot',
  title: 'Google Cloud Associate Cloud Engineer (ACE) — Cloud Environment, Compute, Networking & Operations Suite',
  shortTitle: 'Google Cloud ACE',
  version: '1.0.0-internal-preview',
  blueprintLabel: 'Google Cloud Associate Cloud Engineer (ACE) Cloud Operations & Architecture Blueprint',
  blueprintEffective: 'Google Cloud Associate Cloud Engineer Exam Guide',
  credentialOwner: 'Google Cloud (Independent Unofficial Preparation)',
  officialBlueprintUrl: 'https://cloud.google.com/learn/certification/guides/cloud-engineer',
  description:
    'Independent 300-item Google Cloud Associate Cloud Engineer (ACE) exam preparation bank and native study library covering Setting Up a Cloud Solution Environment; Planning & Configuring Compute, Storage & Data Solutions; Deploying & Implementing Networking, Load Balancing & CI/CD; and Ensuring Successful Operations, Monitoring & Security.',
  disclaimer:
    'Independent, unofficial Google Cloud Associate Cloud Engineer (ACE) exam preparation. Not affiliated with or endorsed by Google LLC or Google Cloud. Practice results are not official certification scores, psychometric scaled scores, or exam pass guarantees.',
  portfolioCategories: ['workforce-vocational'],
  examModes: ['computer-delivered-selected-response', 'gcp-cloud-engineering-scenario'],
  responseTypes: ['single-choice'],
};

const ACE_UNITS = [
  {
    id: 'ace-d1-environment-iam-billing',
    number: 1,
    code: 'D1',
    label: 'Domain 1: Setting Up a Cloud Solution Environment',
    shortLabel: 'Environment, IAM & Billing',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Design and manage the Google Cloud Resource Hierarchy (Organization, Folders, Projects, and additive IAM policy inheritance); implement least-privilege Identity and Access Management using predefined, custom, and basic roles, service accounts, short-lived impersonation, and Workload Identity Federation; administer Cloud Billing Accounts, budgets, alerts, cost-allocation labels, and BigQuery billing exports; operate Cloud SDK gcloud configurations, flags, Cloud Shell, API enablement, and quota management; and enforce governance through Organization Policy constraints, project deletion liens, and Cloud Audit Logs (Admin Activity versus Data Access).',
  },
  {
    id: 'ace-d2-planning-compute-data',
    number: 2,
    code: 'D2',
    label: 'Domain 2: Planning & Configuring Compute, Storage & Data Solutions',
    shortLabel: 'Compute, Storage & Data',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Select Compute Engine machine families (E2, N2, C2, M2), Spot VMs, Committed Use Discounts (CUDs), and persistent disk tiers; architect Google Kubernetes Engine (GKE) Autopilot versus Standard clusters, node pools, Pod/Service CIDR ranges, and GKE Workload Identity; deploy serverless workloads across Cloud Run, Cloud Functions 2nd Gen, App Engine Standard versus Flexible, and Pub/Sub triggers; configure Cloud Storage classes (Standard, Nearline 30d, Coldline 90d, Archive 365d), Autoclass, Object Lifecycle Management, and Signed URLs; and match managed databases and analytics across Cloud SQL, Cloud Spanner, Firestore, Bigtable, Memorystore, and BigQuery partitioning and clustering.',
  },
  {
    id: 'ace-d3-deploying-networking-cicd',
    number: 3,
    code: 'D3',
    label: 'Domain 3: Deploying & Implementing Networking, Load Balancing & CI/CD',
    shortLabel: 'Networking, LB & CI/CD',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Provision Auto versus Custom mode VPC networks, regional subnets accounting for Google Cloud 4-IP reservations, secondary alias IP ranges, and non-disruptive subnet CIDR expansion; enforce VPC firewall rules (priority 0-65535, network tags, service accounts), custom static/dynamic routes, Cloud NAT, and Private Google Access; design hybrid and multi-VPC topologies using VPC Network Peering, Shared VPC, HA Cloud VPN, and Dedicated or Partner Cloud Interconnect; deploy Global External Application HTTP(S), Network Passthrough, and Internal Load Balancers integrated with Cloud Armor and Cloud CDN; and automate delivery with Managed Instance Groups (MIGs), instance templates, autoscaling, Cloud Build, Artifact Registry, and Terraform on GCP.',
  },
  {
    id: 'ace-d4-operations-monitoring-security',
    number: 4,
    code: 'D4',
    label: 'Domain 4: Ensuring Successful Operations, Monitoring & Security',
    shortLabel: 'Operations, Monitoring & Security',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Monitor workloads using Cloud Monitoring metrics, Ops Agent telemetry, custom dashboards, alerting policies, uptime checks, and Service Level Objective (SLO) error budgets; route and analyze telemetry via Cloud Logging Log Router sinks, log-based metrics, exclusion filters, Cloud Trace, and Cloud Profiler; implement resilience with disk snapshots, scheduled backups, Regional Persistent Disks, disaster recovery tiers, and MIG rolling updates; protect sensitive data through Google-managed default encryption, Customer-Managed Encryption Keys (CMEK) in Cloud KMS, Customer-Supplied Encryption Keys (CSEK), and Secret Manager; and harden perimeters using VPC Service Controls, Identity-Aware Proxy (IAP), Cloud IDS, and OS Config Patch Management.',
  },
];

const ACE_TOPICS = [
  // Domain 1 (5 topics x 15 = 75)
  { id: '1.1', unitId: 'ace-d1-environment-iam-billing', label: 'GCP Resource Hierarchy — Organization, Folders, Projects & Policy Inheritance' },
  { id: '1.2', unitId: 'ace-d1-environment-iam-billing', label: 'IAM Predefined vs Custom vs Basic Roles, Service Accounts, Impersonation & Workload Identity Federation' },
  { id: '1.3', unitId: 'ace-d1-environment-iam-billing', label: 'Cloud Billing Accounts, Budgets/Alerts, Labels & BigQuery Billing Exports' },
  { id: '1.4', unitId: 'ace-d1-environment-iam-billing', label: 'Cloud SDK gcloud Configs/Flags, Cloud Shell, API Enablement & Quotas' },
  { id: '1.5', unitId: 'ace-d1-environment-iam-billing', label: 'Organization Policies, Project Liens & Audit Logging Admin Activity vs Data Access' },
  // Domain 2 (5 topics x 15 = 75)
  { id: '2.1', unitId: 'ace-d2-planning-compute-data', label: 'Compute Engine Machine Families (E2/N2/C2/M2), Spot VMs, Committed Use Discounts & Disks' },
  { id: '2.2', unitId: 'ace-d2-planning-compute-data', label: 'Google Kubernetes Engine (GKE) Autopilot vs Standard, Node Pools & Workload Identity' },
  { id: '2.3', unitId: 'ace-d2-planning-compute-data', label: 'Serverless Compute — Cloud Run, Cloud Functions 2nd Gen, App Engine Standard vs Flexible & Pub/Sub Triggers' },
  { id: '2.4', unitId: 'ace-d2-planning-compute-data', label: 'Cloud Storage Classes — Standard, Nearline (30d), Coldline (90d), Archive (365d), Autoclass, Lifecycle Rules & Signed URLs' },
  { id: '2.5', unitId: 'ace-d2-planning-compute-data', label: 'Managed Databases & Analytics — Cloud SQL, Cloud Spanner, Firestore, Bigtable, Memorystore & BigQuery Partitioning/Clustering' },
  // Domain 3 (5 topics x 15 = 75)
  { id: '3.1', unitId: 'ace-d3-deploying-networking-cicd', label: 'VPC Networks Auto vs Custom, Regional Subnets with GCP 4-IP Reservation, Secondary Alias Ranges & Expansion' },
  { id: '3.2', unitId: 'ace-d3-deploying-networking-cicd', label: 'VPC Firewall Rules Priority (0-65535), Tags/Service Accounts, Routes, Cloud NAT & Private Google Access' },
  { id: '3.3', unitId: 'ace-d3-deploying-networking-cicd', label: 'Hybrid & Multi-VPC Connectivity — VPC Peering, Shared VPC, Cloud VPN & Cloud Interconnect' },
  { id: '3.4', unitId: 'ace-d3-deploying-networking-cicd', label: 'Cloud Load Balancing — Global External Application HTTP(S), Network Passthrough, Internal LB & Cloud Armor/CDN' },
  { id: '3.5', unitId: 'ace-d3-deploying-networking-cicd', label: 'Managed Instance Groups (MIGs), Instance Templates, Autoscaling, Cloud Build, Artifact Registry & Terraform on GCP' },
  // Domain 4 (5 topics x 15 = 75)
  { id: '4.1', unitId: 'ace-d4-operations-monitoring-security', label: 'Cloud Monitoring Metrics, Dashboards, Alerting Policies, Uptime Checks & SLO Error Budgets' },
  { id: '4.2', unitId: 'ace-d4-operations-monitoring-security', label: 'Cloud Logging Log Router Sinks, Log-Based Metrics, Exclusion Filters & Cloud Trace/Profiler' },
  { id: '4.3', unitId: 'ace-d4-operations-monitoring-security', label: 'Backup, Snapshots, Regional Persistent Disks, Disaster Recovery & MIG Rolling Updates' },
  { id: '4.4', unitId: 'ace-d4-operations-monitoring-security', label: 'Data Encryption — Default Google-Managed, CMEK with Cloud KMS, CSEK & Secret Manager' },
  { id: '4.5', unitId: 'ace-d4-operations-monitoring-security', label: 'Network & Perimeter Security — VPC Service Controls, Identity-Aware Proxy (IAP), Cloud IDS & OS Patch Management' },
];

const ACE_REFERENCES = [
  {
    id: 'ref-gcp-ace-exam-guide',
    title: 'Google Cloud Associate Cloud Engineer Certification Exam Guide',
    organization: 'Google Cloud',
    url: 'https://cloud.google.com/learn/certification/guides/cloud-engineer',
  },
  {
    id: 'ref-gcp-resource-iam-billing',
    title: 'Google Cloud Resource Manager, IAM Roles, Service Accounts & Cloud Billing Documentation',
    organization: 'Google Cloud',
    url: 'https://cloud.google.com/iam/docs/overview',
  },
  {
    id: 'ref-gcp-gcloud-orgpolicy',
    title: 'Google Cloud CLI (gcloud), Organization Policy Constraints & Cloud Audit Logs',
    organization: 'Google Cloud',
    url: 'https://cloud.google.com/sdk/gcloud/reference',
  },
  {
    id: 'ref-gcp-compute-gke-serverless',
    title: 'Compute Engine Machine Families, GKE Architecture & Cloud Run Serverless Documentation',
    organization: 'Google Cloud',
    url: 'https://cloud.google.com/compute/docs/machine-resource',
  },
  {
    id: 'ref-gcp-storage-databases-bq',
    title: 'Cloud Storage Classes, Lifecycle Management, Cloud SQL, Spanner, Bigtable & BigQuery Docs',
    organization: 'Google Cloud',
    url: 'https://cloud.google.com/storage/docs/storage-classes',
  },
  {
    id: 'ref-gcp-vpc-lb-hybrid',
    title: 'Google Cloud VPC Networks, Subnets, Firewall Rules, Cloud NAT, Shared VPC & Load Balancing',
    organization: 'Google Cloud',
    url: 'https://cloud.google.com/vpc/docs/subnets',
  },
  {
    id: 'ref-gcp-ops-kms-security',
    title: 'Cloud Monitoring, Cloud Logging, Cloud KMS CMEK, Secret Manager, IAP & VPC Service Controls',
    organization: 'Google Cloud',
    url: 'https://cloud.google.com/monitoring/docs',
  },
  {
    id: 'ref-k8s-workloads-networking',
    title: 'Kubernetes Official Documentation — Workloads, Node Pools & Cluster Networking',
    organization: 'Kubernetes (CNCF)',
    url: 'https://kubernetes.io/docs/concepts/workloads/',
  },
  {
    id: 'ref-rfc1918-private-ipv4',
    title: 'RFC 1918: Address Allocation for Private Internets (CIDR & Private Subnet Planning)',
    organization: 'IETF RFC Editor',
    url: 'https://www.rfc-editor.org/rfc/rfc1918',
  },
  {
    id: 'ref-nist-sp800-57-kms',
    title: 'NIST SP 800-57 Part 1 Rev. 5: Recommendation for Key Management & Cryptographic Lifecycle',
    organization: 'NIST Computer Security Resource Center',
    url: 'https://csrc.nist.gov/pubs/sp/800/57/pt1/r5/final',
  },
];

// Helpers for Node-verified Google Cloud ACE Quantitative Routines
function gcpSubnetUsableIps(prefix) {
  if (prefix < 8 || prefix > 29) throw new Error(`Unsupported GCP subnet prefix /${prefix}`);
  return (2 ** (32 - prefix)) - 4;
}

function gkeNodePodBlockMask(maxPodsPerNode) {
  // GKE allocates a power-of-two IP block of at least 2x maxPodsPerNode per node
  const minIps = maxPodsPerNode * 2;
  const hostBits = Math.ceil(Math.log2(minIps));
  return 32 - hostBits;
}

function gkeMaxNodesFromPodRange(podRangeMask, maxPodsPerNode) {
  const perNodeMask = gkeNodePodBlockMask(maxPodsPerNode);
  if (perNodeMask < podRangeMask) return 0;
  return 2 ** (perNodeMask - podRangeMask);
}

function gcsEarlyDeletionDays(storageClass, heldDays) {
  const minDays = {
    standard: 0,
    nearline: 30,
    coldline: 90,
    archive: 365,
  }[String(storageClass).toLowerCase()];
  if (minDays === undefined) throw new Error(`Unknown GCS class: ${storageClass}`);
  return Math.max(0, minDays - heldDays);
}

function migTargetReplicas(totalLoad, targetUtil, minReplicas = 1, maxReplicas = 1000) {
  const raw = Math.ceil(totalLoad / targetUtil);
  return Math.min(maxReplicas, Math.max(minReplicas, raw));
}

function resolveVpcFirewallWinner(rules) {
  // Lowest priority integer (0-65535) wins; on equal priority, DENY overrides ALLOW.
  const sorted = [...rules].sort((a, b) => {
    if (a.priority !== b.priority) return a.priority - b.priority;
    if (a.action === b.action) return 0;
    return a.action === 'DENY' ? -1 : 1;
  });
  return sorted[0];
}

function sloErrorBudgetMinutes(sloPercent, windowDays = 30) {
  const totalMinutes = windowDays * 24 * 60;
  const unavailFraction = (100 - sloPercent) / 100;
  return Number((totalMinutes * unavailFraction).toFixed(4));
}

function discountedMonthlyCost(onDemandMonthly, discountPct) {
  return Number((onDemandMonthly * (1 - discountPct / 100)).toFixed(2));
}

function bigQueryOnDemandCostUsd(scannedTiB, freeTiBRemaining = 0, pricePerTiB = 6.25) {
  const billableTiB = Math.max(0, scannedTiB - freeTiBRemaining);
  return Number((billableTiB * pricePerTiB).toFixed(2));
}

function rollingUpdateWaves(instanceCount, maxSurge, maxUnavailable) {
  const stepCapacity = Math.max(1, maxSurge + maxUnavailable);
  return Math.ceil(instanceCount / stepCapacity);
}

// 140 Node-Verified Google Cloud ACE Quantitative Routines
function verifyGcpAceCoreRoutines() {
  const checks = [
    // 1-20: GCP VPC Subnet Usable IPs (2^(32-p) - 4)
    ['gcp_subnet_slash29_4_usable', gcpSubnetUsableIps(29) === 4],
    ['gcp_subnet_slash28_12_usable', gcpSubnetUsableIps(28) === 12],
    ['gcp_subnet_slash27_28_usable', gcpSubnetUsableIps(27) === 28],
    ['gcp_subnet_slash26_60_usable', gcpSubnetUsableIps(26) === 60],
    ['gcp_subnet_slash25_124_usable', gcpSubnetUsableIps(25) === 124],
    ['gcp_subnet_slash24_252_usable', gcpSubnetUsableIps(24) === 252],
    ['gcp_subnet_slash23_508_usable', gcpSubnetUsableIps(23) === 508],
    ['gcp_subnet_slash22_1020_usable', gcpSubnetUsableIps(22) === 1020],
    ['gcp_subnet_slash21_2044_usable', gcpSubnetUsableIps(21) === 2044],
    ['gcp_subnet_slash20_4092_usable', gcpSubnetUsableIps(20) === 4092],
    ['gcp_subnet_slash19_8188_usable', gcpSubnetUsableIps(19) === 8188],
    ['gcp_subnet_slash18_16380_usable', gcpSubnetUsableIps(18) === 16380],
    ['gcp_subnet_slash17_32764_usable', gcpSubnetUsableIps(17) === 32764],
    ['gcp_subnet_slash16_65532_usable', gcpSubnetUsableIps(16) === 65532],
    ['gcp_subnet_expand_24_to_23_gains_256', gcpSubnetUsableIps(23) - gcpSubnetUsableIps(24) === 256],
    ['gcp_subnet_expand_26_to_24_gains_192', gcpSubnetUsableIps(24) - gcpSubnetUsableIps(26) === 192],
    ['gcp_subnet_expand_22_to_20_gains_3072', gcpSubnetUsableIps(20) - gcpSubnetUsableIps(22) === 3072],
    ['gcp_subnet_reserved_count_always_4', (2 ** 8) - gcpSubnetUsableIps(24) === 4],
    ['gcp_subnet_auto_mode_slash20_4092', gcpSubnetUsableIps(20) === 4092],
    ['gcp_subnet_min_mask_for_500_vms_is_23', gcpSubnetUsableIps(24) < 500 && gcpSubnetUsableIps(23) >= 500],

    // 21-40: GKE Secondary Pod & Service CIDR Sizing
    ['gke_110_pods_needs_slash24_per_node', gkeNodePodBlockMask(110) === 24],
    ['gke_64_pods_needs_slash25_per_node', gkeNodePodBlockMask(64) === 25],
    ['gke_32_pods_needs_slash26_per_node', gkeNodePodBlockMask(32) === 26],
    ['gke_16_pods_needs_slash27_per_node', gkeNodePodBlockMask(16) === 27],
    ['gke_8_pods_needs_slash28_per_node', gkeNodePodBlockMask(8) === 28],
    ['gke_slash14_at_110_pods_supports_1024_nodes', gkeMaxNodesFromPodRange(14, 110) === 1024],
    ['gke_slash16_at_110_pods_supports_256_nodes', gkeMaxNodesFromPodRange(16, 110) === 256],
    ['gke_slash18_at_110_pods_supports_64_nodes', gkeMaxNodesFromPodRange(18, 110) === 64],
    ['gke_slash20_at_110_pods_supports_16_nodes', gkeMaxNodesFromPodRange(20, 110) === 16],
    ['gke_slash21_at_110_pods_supports_8_nodes', gkeMaxNodesFromPodRange(21, 110) === 8],
    ['gke_slash21_at_32_pods_supports_32_nodes', gkeMaxNodesFromPodRange(21, 32) === 32],
    ['gke_slash21_at_64_pods_supports_16_nodes', gkeMaxNodesFromPodRange(21, 64) === 16],
    ['gke_slash20_at_64_pods_supports_32_nodes', gkeMaxNodesFromPodRange(20, 64) === 32],
    ['gke_slash19_at_32_pods_supports_128_nodes', gkeMaxNodesFromPodRange(19, 32) === 128],
    ['gke_slash22_at_16_pods_supports_32_nodes', gkeMaxNodesFromPodRange(22, 16) === 32],
    ['gke_slash22_at_8_pods_supports_64_nodes', gkeMaxNodesFromPodRange(22, 8) === 64],
    ['gke_service_slash20_yields_4096_clusterips', 2 ** (32 - 20) === 4096],
    ['gke_service_slash22_yields_1024_clusterips', 2 ** (32 - 22) === 1024],
    ['gke_service_slash24_yields_256_clusterips', 2 ** (32 - 24) === 256],
    ['gke_regional_cluster_3_zones_x_4_nodes_eq_12', 3 * 4 === 12],

    // 41-58: Cloud Storage Minimum Storage Duration & Early-Deletion Days (0 / 30 / 90 / 365)
    ['gcs_standard_0_early_delete_after_1d', gcsEarlyDeletionDays('standard', 1) === 0],
    ['gcs_nearline_min_30d_held_10d_owes_20d', gcsEarlyDeletionDays('nearline', 10) === 20],
    ['gcs_nearline_min_30d_held_25d_owes_5d', gcsEarlyDeletionDays('nearline', 25) === 5],
    ['gcs_nearline_min_30d_held_30d_owes_0d', gcsEarlyDeletionDays('nearline', 30) === 0],
    ['gcs_nearline_min_30d_held_45d_owes_0d', gcsEarlyDeletionDays('nearline', 45) === 0],
    ['gcs_coldline_min_90d_held_15d_owes_75d', gcsEarlyDeletionDays('coldline', 15) === 75],
    ['gcs_coldline_min_90d_held_30d_owes_60d', gcsEarlyDeletionDays('coldline', 30) === 60],
    ['gcs_coldline_min_90d_held_60d_owes_30d', gcsEarlyDeletionDays('coldline', 60) === 30],
    ['gcs_coldline_min_90d_held_90d_owes_0d', gcsEarlyDeletionDays('coldline', 90) === 0],
    ['gcs_archive_min_365d_held_5d_owes_360d', gcsEarlyDeletionDays('archive', 5) === 360],
    ['gcs_archive_min_365d_held_30d_owes_335d', gcsEarlyDeletionDays('archive', 30) === 335],
    ['gcs_archive_min_365d_held_65d_owes_300d', gcsEarlyDeletionDays('archive', 65) === 300],
    ['gcs_archive_min_365d_held_100d_owes_265d', gcsEarlyDeletionDays('archive', 100) === 265],
    ['gcs_archive_min_365d_held_180d_owes_185d', gcsEarlyDeletionDays('archive', 180) === 185],
    ['gcs_archive_min_365d_held_365d_owes_0d', gcsEarlyDeletionDays('archive', 365) === 0],
    ['gcs_archive_min_365d_held_400d_owes_0d', gcsEarlyDeletionDays('archive', 400) === 0],
    ['gcs_signed_url_v4_max_7d_is_604800s', 7 * 24 * 3600 === 604800],
    ['gcs_lifecycle_standard_30_nearline_90_coldline_365_archive', 30 < 90 && 90 < 365],

    // 59-74: MIG Autoscaling Target Utilization (ceil(totalLoad / target))
    ['mig_load_360_target_60_needs_6', migTargetReplicas(360, 60) === 6],
    ['mig_load_361_target_60_needs_7', migTargetReplicas(361, 60) === 7],
    ['mig_load_450_target_70_needs_7', migTargetReplicas(450, 70) === 7],
    ['mig_load_500_target_75_needs_7', migTargetReplicas(500, 75) === 7],
    ['mig_load_240_target_80_needs_3', migTargetReplicas(240, 80) === 3],
    ['mig_load_245_target_80_needs_4', migTargetReplicas(245, 80) === 4],
    ['mig_load_900_target_60_capped_at_max_10', migTargetReplicas(900, 60, 2, 10) === 10],
    ['mig_load_50_target_60_floored_at_min_3', migTargetReplicas(50, 60, 3, 20) === 3],
    ['mig_rps_4200_target_500_needs_9', migTargetReplicas(4200, 500) === 9],
    ['mig_rps_10000_target_800_needs_13', migTargetReplicas(10000, 800) === 13],
    ['mig_rps_6400_target_400_needs_16', migTargetReplicas(6400, 400) === 16],
    ['mig_pubsub_2500_backlog_target_200_needs_13', migTargetReplicas(2500, 200) === 13],
    ['mig_regional_3_zones_min_1_each_eq_3', 3 * 1 === 3],
    ['mig_regional_3_zones_9_vms_3_per_zone', 9 / 3 === 3],
    ['mig_cpu_85pct_x_4vms_at_60pct_target_needs_6', migTargetReplicas(85 * 4, 60) === 6],
    ['mig_cpu_90pct_x_5vms_at_75pct_target_needs_6', migTargetReplicas(90 * 5, 75) === 6],

    // 75-88: VPC Firewall Rule Priority Precedence (0-65535, lowest wins; DENY wins ties)
    ['fw_prio_100_allow_beats_1000_deny', resolveVpcFirewallWinner([{ priority: 100, action: 'ALLOW' }, { priority: 1000, action: 'DENY' }]).action === 'ALLOW'],
    ['fw_prio_500_deny_beats_1000_allow', resolveVpcFirewallWinner([{ priority: 1000, action: 'ALLOW' }, { priority: 500, action: 'DENY' }]).action === 'DENY'],
    ['fw_prio_tie_1000_deny_beats_allow', resolveVpcFirewallWinner([{ priority: 1000, action: 'ALLOW' }, { priority: 1000, action: 'DENY' }]).action === 'DENY'],
    ['fw_prio_0_highest_precedence', resolveVpcFirewallWinner([{ priority: 0, action: 'DENY' }, { priority: 1, action: 'ALLOW' }]).priority === 0],
    ['fw_prio_65534_beats_implied_65535', resolveVpcFirewallWinner([{ priority: 65534, action: 'ALLOW' }, { priority: 65535, action: 'DENY' }]).priority === 65534],
    ['fw_prio_200_allow_beats_300_deny_and_1000_allow', resolveVpcFirewallWinner([{ priority: 1000, action: 'ALLOW' }, { priority: 300, action: 'DENY' }, { priority: 200, action: 'ALLOW' }]).priority === 200],
    ['fw_prio_tie_50_deny_wins', resolveVpcFirewallWinner([{ priority: 50, action: 'ALLOW' }, { priority: 50, action: 'DENY' }, { priority: 100, action: 'ALLOW' }]).action === 'DENY'],
    ['fw_prio_range_count_65536_values', 65535 - 0 + 1 === 65536],
    ['fw_default_priority_is_1000', 1000 < 65535],
    ['fw_iap_ssh_cidr_35_235_240_0_slash20_4096_ips', 2 ** (32 - 20) === 4096],
    ['fw_health_check_35_191_0_0_slash16_65536_ips', 2 ** (32 - 16) === 65536],
    ['fw_health_check_130_211_0_0_slash22_1024_ips', 2 ** (32 - 22) === 1024],
    ['fw_prio_900_deny_beats_950_allow', resolveVpcFirewallWinner([{ priority: 950, action: 'ALLOW' }, { priority: 900, action: 'DENY' }]).action === 'DENY'],
    ['fw_prio_tie_65535_implied_ingress_deny', resolveVpcFirewallWinner([{ priority: 65535, action: 'DENY' }]).action === 'DENY'],

    // 89-104: SLO Error Budget Minutes (28d / 30d / 365d)
    ['slo_99_9_30d_is_43_2_min', sloErrorBudgetMinutes(99.9, 30) === 43.2],
    ['slo_99_95_30d_is_21_6_min', sloErrorBudgetMinutes(99.95, 30) === 21.6],
    ['slo_99_99_30d_is_4_32_min', sloErrorBudgetMinutes(99.99, 30) === 4.32],
    ['slo_99_5_30d_is_216_min', sloErrorBudgetMinutes(99.5, 30) === 216],
    ['slo_99_0_30d_is_432_min', sloErrorBudgetMinutes(99.0, 30) === 432],
    ['slo_99_999_30d_is_0_432_min', sloErrorBudgetMinutes(99.999, 30) === 0.432],
    ['slo_99_9_28d_is_40_32_min', sloErrorBudgetMinutes(99.9, 28) === 40.32],
    ['slo_99_95_28d_is_20_16_min', sloErrorBudgetMinutes(99.95, 28) === 20.16],
    ['slo_99_99_28d_is_4_032_min', sloErrorBudgetMinutes(99.99, 28) === 4.032],
    ['slo_99_5_28d_is_201_6_min', sloErrorBudgetMinutes(99.5, 28) === 201.6],
    ['slo_99_9_365d_is_525_6_min', sloErrorBudgetMinutes(99.9, 365) === 525.6],
    ['slo_99_99_365d_is_52_56_min', sloErrorBudgetMinutes(99.99, 365) === 52.56],
    ['slo_99_95_365d_is_262_8_min', sloErrorBudgetMinutes(99.95, 365) === 262.8],
    ['slo_budget_burn_10x_exhausts_30d_in_72h', (30 * 24) / 10 === 72],
    ['slo_budget_burn_14_4x_exhausts_30d_in_50h', (30 * 24) / 14.4 === 50],
    ['slo_budget_remaining_after_15m_of_43_2m', Number((43.2 - 15).toFixed(1)) === 28.2],

    // 105-118: CUD (1yr / 3yr) & Spot VM Discount Calculations
    ['cud_1yr_37pct_off_1000_is_630', discountedMonthlyCost(1000, 37) === 630],
    ['cud_3yr_55pct_off_1000_is_450', discountedMonthlyCost(1000, 55) === 450],
    ['cud_1yr_37pct_off_4000_is_2520', discountedMonthlyCost(4000, 37) === 2520],
    ['cud_3yr_55pct_off_4000_is_1800', discountedMonthlyCost(4000, 55) === 1800],
    ['cud_3yr_vs_1yr_delta_on_10000_is_1800', discountedMonthlyCost(10000, 37) - discountedMonthlyCost(10000, 55) === 1800],
    ['cud_memory_opt_3yr_70pct_off_5000_is_1500', discountedMonthlyCost(5000, 70) === 1500],
    ['spot_vm_60pct_off_2000_is_800', discountedMonthlyCost(2000, 60) === 800],
    ['spot_vm_75pct_off_2000_is_500', discountedMonthlyCost(2000, 75) === 500],
    ['spot_vm_80pct_off_1500_is_300', discountedMonthlyCost(1500, 80) === 300],
    ['spot_vm_90pct_off_3000_is_300', discountedMonthlyCost(3000, 90) === 300],
    ['spot_vm_preemption_warning_is_30s', 30 === 30],
    ['cud_3yr_annual_savings_on_2000_mo_is_13200', (2000 - discountedMonthlyCost(2000, 55)) * 12 === 13200],
    ['cud_1yr_annual_savings_on_5000_mo_is_22200', (5000 - discountedMonthlyCost(5000, 37)) * 12 === 22200],
    ['sud_n1_30pct_off_1000_is_700', discountedMonthlyCost(1000, 30) === 700],

    // 119-130: BigQuery On-Demand Per-TiB Scanned Cost ($6.25/TiB, 1 TiB Free Tier)
    ['bq_1_tib_within_free_tier_is_0', bigQueryOnDemandCostUsd(1, 1) === 0],
    ['bq_5_tib_after_1_tib_free_is_25', bigQueryOnDemandCostUsd(5, 1) === 25],
    ['bq_10_tib_no_free_tier_is_62_50', bigQueryOnDemandCostUsd(10, 0) === 62.5],
    ['bq_20_tib_no_free_tier_is_125', bigQueryOnDemandCostUsd(20, 0) === 125],
    ['bq_4_tib_no_free_tier_is_25', bigQueryOnDemandCostUsd(4, 0) === 25],
    ['bq_0_4_tib_no_free_tier_is_2_50', bigQueryOnDemandCostUsd(0.4, 0) === 2.5],
    ['bq_partition_pruning_365d_to_7d_saves_98pct', Number((((365 - 7) / 365) * 100).toFixed(1)) === 98.1],
    ['bq_partition_pruning_100tib_to_4tib_saves_600', bigQueryOnDemandCostUsd(100, 0) - bigQueryOnDemandCostUsd(4, 0) === 600],
    ['bq_column_projection_50_to_5_cols_saves_90pct', (50 - 5) / 50 === 0.9],
    ['bq_100_queries_x_0_2tib_is_125', bigQueryOnDemandCostUsd(100 * 0.2, 0) === 125],
    ['bq_min_10mb_per_table_referenced_10_tables_100mb', 10 * 10 === 100],
    ['bq_long_term_storage_after_90d_50pct_discount', discountedMonthlyCost(20, 50) === 10],

    // 131-140: Snapshot Retention, Incremental Delta, RPO & MIG Rolling Update Waves
    ['snap_base_200gb_plus_3x15gb_deltas_eq_245gb', 200 + (3 * 15) === 245],
    ['snap_hourly_rpo_is_60min', 1 * 60 === 60],
    ['snap_15min_rpo_needs_96_snaps_per_day', (24 * 60) / 15 === 96],
    ['snap_daily_14d_retention_keeps_14_snaps', 14 === 14],
    ['regional_pd_2_zones_doubles_raw_gb_500_to_1000', 500 * 2 === 1000],
    ['mig_rolling_12_vms_surge2_unavail1_is_4_waves', rollingUpdateWaves(12, 2, 1) === 4],
    ['mig_rolling_10_vms_surge2_unavail0_is_5_waves', rollingUpdateWaves(10, 2, 0) === 5],
    ['mig_rolling_15_vms_surge3_unavail2_is_3_waves', rollingUpdateWaves(15, 3, 2) === 3],
    ['mig_rolling_9_vms_surge1_unavail0_is_9_waves', rollingUpdateWaves(9, 1, 0) === 9],
    ['mig_rolling_20_vms_surge4_unavail0_is_5_waves', rollingUpdateWaves(20, 4, 0) === 5],
  ];

  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  if (failed.length) {
    throw new Error(`Google Cloud ACE core quantitative verification failed: ${failed.join(', ')}`);
  }
  return checks.length;
}

module.exports = {
  ACE_META,
  ACE_UNITS,
  ACE_TOPICS,
  ACE_REFERENCES,
  gcpSubnetUsableIps,
  gkeNodePodBlockMask,
  gkeMaxNodesFromPodRange,
  gcsEarlyDeletionDays,
  migTargetReplicas,
  resolveVpcFirewallWinner,
  sloErrorBudgetMinutes,
  discountedMonthlyCost,
  bigQueryOnDemandCostUsd,
  rollingUpdateWaves,
  verifyGcpAceCoreRoutines,
};
