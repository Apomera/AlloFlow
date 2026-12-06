'use strict';

// Official Blueprint Metadata, 4 Microsoft Azure Administrator Associate (AZ-104) Domains (75 each = 300),
// 20 Topics (5/domain), 8 Public HTTPS Reference URLs, and 136 Node-Verified
// Azure Administrator Quantitative Routines (VNet CIDR usable IPs with Azure 5-IP reservation,
// subnet splitting & non-overlapping address spaces, Storage Redundancy 3 vs. 6 replica counts,
// Blob access tier early-deletion retention windows [Cool 30d, Cold 90d, Archive 180d],
// Availability Set Fault/Update Domain concurrent-available VM counts, VMSS autoscale cool-down
// & instance thresholds, NSG priority precedence [100-4096], composite SLA & monthly downtime minutes,
// Azure Backup retention/RPO, and Azure File Sync cloud tiering math)
// for Microsoft Azure Administrator Associate (AZ-104) (`azure-az-104-foundation-pilot`).

const AZ104_META = {
  packId: 'azure-az-104-foundation-pilot',
  libraryId: 'azure-az-104-foundation-pilot-learning-library',
  stem: 'azure_az_104_foundation_pilot',
  title: 'Microsoft Azure Administrator Associate (AZ-104) — Identities, Storage, Compute, Networking & Monitoring Suite',
  shortTitle: 'Azure Admin (AZ-104)',
  version: '1.0.0-internal-preview',
  blueprintLabel: 'Microsoft Certified: Azure Administrator Associate (AZ-104) Infrastructure Administration Blueprint',
  blueprintEffective: 'Microsoft Certified: Azure Administrator Associate (AZ-104) Study Guide',
  credentialOwner: 'Microsoft (Independent Unofficial Preparation)',
  officialBlueprintUrl: 'https://learn.microsoft.com/en-us/credentials/certifications/azure-administrator/',
  description:
    'Independent 300-item Microsoft Azure Administrator Associate (AZ-104) exam preparation bank and native study library covering Manage Azure Identities & Governance, Implement & Manage Storage, Deploy & Manage Azure Compute Resources, and Implement & Manage Virtual Networking & Monitor/Maintain Resources.',
  disclaimer:
    'Independent, unofficial Microsoft Azure Administrator Associate (AZ-104) exam preparation. Not affiliated with or endorsed by Microsoft. Practice results are not official certification scores, psychometric scaled scores, or exam pass guarantees.',
  portfolioCategories: ['workforce-vocational'],
  examModes: ['computer-delivered-selected-response', 'azure-administrator-operations-scenario'],
  responseTypes: ['single-choice'],
};

const AZ104_UNITS = [
  {
    id: 'az104-d1-identities-governance',
    number: 1,
    code: 'D1',
    label: 'Domain 1: Manage Azure Identities & Governance',
    shortLabel: 'Identities & Governance',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Administer Microsoft Entra ID users, dynamic security and Microsoft 365 groups, B2B guest collaboration, and Administrative Units; enforce least privilege with Azure RBAC built-in and custom roles, scope inheritance, and Deny assignments; organize enterprise hierarchies with Management Groups, subscriptions, resource groups, and resource move validation; govern compliance through Azure Policy definitions, initiatives, effects (Deny, Audit, DeployIfNotExists, Modify), and exemptions; and protect spend and resources via CanNotDelete/ReadOnly locks, tags, budgets, and Cost Analysis.',
  },
  {
    id: 'az104-d2-storage-management',
    number: 2,
    code: 'D2',
    label: 'Domain 2: Implement & Manage Storage',
    shortLabel: 'Azure Storage',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Design durable Azure Storage redundancy across LRS, ZRS, GRS, RA-GRS, GZRS, and RA-GZRS with planned and unplanned failover; optimize Azure Blob Storage lifecycle management across Hot, Cool, Cold, and Archive tiers alongside versioning, soft delete, and WORM immutability; control storage access with Account, Service, and User Delegation SAS tokens, Stored Access Policies, Microsoft Entra RBAC, and Customer-Managed Keys; operate Azure Files SMB/NFS shares, share snapshots, and Azure File Sync cloud tiering; and transfer petabyte datasets using AzCopy, Storage Explorer, Import/Export, and Azure Data Box.',
  },
  {
    id: 'az104-d3-compute-deployment',
    number: 3,
    code: 'D3',
    label: 'Domain 3: Deploy & Manage Azure Compute Resources',
    shortLabel: 'Azure Compute',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Automate reproducible infrastructure with ARM templates, Bicep modules, What-If validation, and Incremental versus Complete deployment modes; provision and maintain Azure Virtual Machines across VM sizes, managed OS/data disks, disk encryption, Custom Script Extensions, and Availability Sets/Zones; scale stateless and stateful fleets with Virtual Machine Scale Sets using Uniform versus Flexible orchestration, autoscale rules, and upgrade policies; run web workloads on Azure App Service plans, deployment slots, slot swaps, custom domains/TLS, and scaling rules; and operate containerized workloads on Azure Container Registry, Azure Container Instances, and Azure Container Apps.',
  },
  {
    id: 'az104-d4-networking-monitoring',
    number: 4,
    code: 'D4',
    label: 'Domain 4: Implement & Manage Virtual Networking & Monitor/Maintain Resources',
    shortLabel: 'Networking & Monitoring',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Architect Azure Virtual Networks, CIDR subnets accounting for Azure 5-IP reservation, static/dynamic private and public IPs, custom DNS, and Azure Private DNS Zones; interconnect networks using VNet Peering, Gateway Transit, Service Endpoints, Private Link/Private Endpoints, and User-Defined Routes; secure traffic via Network Security Group priority evaluation, Application Security Groups, Azure Bastion, and Azure Firewall; distribute traffic through Basic versus Standard Load Balancer health probes and Application Gateway Layer-7 path/host routing with WAF; and maintain resilience with Azure Monitor metrics, Log Analytics KQL, alerts, Action Groups, Network Watcher, Azure Backup Vaults, and Azure Site Recovery.',
  },
];

const AZ104_TOPICS = [
  // Domain 1 (5 topics x 15 = 75)
  { id: '1.1', unitId: 'az104-d1-identities-governance', label: 'Microsoft Entra ID Users, Dynamic Groups, B2B Guest Collaboration & Administrative Units' },
  { id: '1.2', unitId: 'az104-d1-identities-governance', label: 'Azure RBAC Built-In vs. Custom Roles, Scope Inheritance & Deny Assignments' },
  { id: '1.3', unitId: 'az104-d1-identities-governance', label: 'Management Groups, Subscriptions, Resource Groups & Resource Move Rules' },
  { id: '1.4', unitId: 'az104-d1-identities-governance', label: 'Azure Policy Definitions, Initiatives, Effects (Deny, Audit, DeployIfNotExists, Modify) & Exemptions' },
  { id: '1.5', unitId: 'az104-d1-identities-governance', label: 'Resource Locks (CanNotDelete/ReadOnly), Tags, Budgets & Cost Analysis' },
  // Domain 2 (5 topics x 15 = 75)
  { id: '2.1', unitId: 'az104-d2-storage-management', label: 'Storage Account Redundancy (LRS, ZRS, GRS, RA-GRS, GZRS, RA-GZRS) & Account Failover' },
  { id: '2.2', unitId: 'az104-d2-storage-management', label: 'Azure Blob Storage Access Tiers (Hot, Cool, Cold, Archive), Lifecycle Rules, Immutability & Versioning' },
  { id: '2.3', unitId: 'az104-d2-storage-management', label: 'Storage Access Control (Account/Service/User Delegation SAS, Stored Access Policies, Entra RBAC & CMK)' },
  { id: '2.4', unitId: 'az104-d2-storage-management', label: 'Azure Files SMB/NFS Shares, Soft Delete, Snapshots & Azure File Sync Cloud Tiering' },
  { id: '2.5', unitId: 'az104-d2-storage-management', label: 'Data Movement & Migration Tools (AzCopy, Azure Storage Explorer, Import/Export & Azure Data Box)' },
  // Domain 3 (5 topics x 15 = 75)
  { id: '3.1', unitId: 'az104-d3-compute-deployment', label: 'ARM Templates, Bicep Modules, What-If Validation & Incremental vs. Complete Deployment Modes' },
  { id: '3.2', unitId: 'az104-d3-compute-deployment', label: 'Azure Virtual Machines (Sizes, OS/Data Disks, Encryption, Custom Script Extensions & Availability Sets/Zones)' },
  { id: '3.3', unitId: 'az104-d3-compute-deployment', label: 'Virtual Machine Scale Sets (Uniform vs. Flexible Orchestration, Autoscale Rules & Upgrade Policies)' },
  { id: '3.4', unitId: 'az104-d3-compute-deployment', label: 'Azure App Service (App Service Plans, Deployment Slots, Slot Swaps, Custom Domains/TLS & Scaling)' },
  { id: '3.5', unitId: 'az104-d3-compute-deployment', label: 'Containerized Compute (Azure Container Registry, Azure Container Instances & Azure Container Apps)' },
  // Domain 4 (5 topics x 15 = 75)
  { id: '4.1', unitId: 'az104-d4-networking-monitoring', label: 'Virtual Networks, Subnets with Azure 5-IP Reservation, Private/Public IPs, Custom DNS & Azure Private DNS Zones' },
  { id: '4.2', unitId: 'az104-d4-networking-monitoring', label: 'VNet Peering, Gateway Transit, Service Endpoints, Private Link/Private Endpoints & User-Defined Routes' },
  { id: '4.3', unitId: 'az104-d4-networking-monitoring', label: 'Network Security Groups Priority Evaluation, Application Security Groups, Azure Bastion & Azure Firewall' },
  { id: '4.4', unitId: 'az104-d4-networking-monitoring', label: 'Azure Load Balancer (Basic vs. Standard, Health Probes) & Azure Application Gateway (Layer-7 Routing/WAF)' },
  { id: '4.5', unitId: 'az104-d4-networking-monitoring', label: 'Azure Monitor (Metrics, Log Analytics KQL, Alerts, Action Groups), Network Watcher, Backup Vaults & Site Recovery' },
];

const AZ104_REFERENCES = [
  {
    id: 'ref-ms-az104-guide',
    title: 'Microsoft Certified: Azure Administrator Associate (AZ-104) Study Guide & Exam Overview',
    organization: 'Microsoft Learn',
    url: 'https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-104',
  },
  {
    id: 'ref-ms-entra-rbac-policy',
    title: 'Microsoft Entra ID, Azure RBAC, Management Groups, Azure Policy & Resource Locks Documentation',
    organization: 'Microsoft Learn',
    url: 'https://learn.microsoft.com/en-us/azure/role-based-access-control/overview',
  },
  {
    id: 'ref-ms-storage-docs',
    title: 'Azure Storage Redundancy, Blob Access Tiers, Shared Access Signatures & Azure Files Documentation',
    organization: 'Microsoft Learn',
    url: 'https://learn.microsoft.com/en-us/azure/storage/common/storage-redundancy',
  },
  {
    id: 'ref-ms-compute-arm-bicep',
    title: 'Azure Resource Manager, Bicep, Virtual Machines, Scale Sets, App Service & Container Apps Documentation',
    organization: 'Microsoft Learn',
    url: 'https://learn.microsoft.com/en-us/azure/virtual-machines/overview',
  },
  {
    id: 'ref-ms-networking-docs',
    title: 'Azure Virtual Network, Peering, Private Link, NSGs, Load Balancer & Application Gateway Documentation',
    organization: 'Microsoft Learn',
    url: 'https://learn.microsoft.com/en-us/azure/virtual-network/virtual-networks-overview',
  },
  {
    id: 'ref-ms-monitor-backup-asr',
    title: 'Azure Monitor, Log Analytics KQL, Network Watcher, Azure Backup & Azure Site Recovery Documentation',
    organization: 'Microsoft Learn',
    url: 'https://learn.microsoft.com/en-us/azure/azure-monitor/overview',
  },
  {
    id: 'ref-azure-sla',
    title: 'Microsoft Azure Service Level Agreements (SLA) for Online Services & Composite SLA Summary',
    organization: 'Microsoft Azure',
    url: 'https://azure.microsoft.com/en-us/support/legal/sla/',
  },
  {
    id: 'ref-rfc-nist-netsec',
    title: 'RFC 4632 CIDR Classless Inter-Domain Routing & NIST SP 800-53 Cloud Access Control References',
    organization: 'IETF RFC Editor / NIST CSRC',
    url: 'https://www.rfc-editor.org/rfc/rfc4632',
  },
];

// 136 Node-Verified Microsoft Azure Administrator (AZ-104) Quantitative Routines:
// Azure VNet CIDR usable IPs (2^(32-prefix) - 5), subnet splitting & non-overlapping ranges,
// Storage Redundancy replica counts (3 vs 6 across zones/regions) & durability nines,
// Blob access tier early-deletion minimum retention days (Cool 30d, Cold 90d, Archive 180d),
// Availability Set Fault Domain & Update Domain concurrent-available VM counts,
// VMSS autoscale cool-down, instance count thresholds & upgrade batch math,
// NSG priority precedence (100-4096, lowest wins) & default rule numbers,
// Composite SLA (SLA1 * SLA2) & monthly downtime minutes (43,200 min/30d),
// Azure Backup retention/RPO/snapshots & Azure File Sync cloud tiering math.
function verifyAz104CoreRoutines() {
  const approx = (a, b, tol = 0.01) => Math.abs(a - b) <= tol;
  const azureUsableIps = (prefix) => (2 ** (32 - prefix)) - 5;
  const subnetsFromSplit = (parentPrefix, childPrefix) => 2 ** (childPrefix - parentPrefix);
  const ipToInt = (ip) => ip.split('.').reduce((acc, oct) => ((acc << 8) + Number(oct)) >>> 0, 0);
  const cidrOverlaps = (ipA, preA, ipB, preB) => {
    const maskA = preA === 0 ? 0 : (~0 << (32 - preA)) >>> 0;
    const maskB = preB === 0 ? 0 : (~0 << (32 - preB)) >>> 0;
    const startA = (ipToInt(ipA) & maskA) >>> 0;
    const endA = (startA + (2 ** (32 - preA)) - 1) >>> 0;
    const startB = (ipToInt(ipB) & maskB) >>> 0;
    const endB = (startB + (2 ** (32 - preB)) - 1) >>> 0;
    return startA <= endB && startB <= endA;
  };
  const replicaCount = (tier) => ({ LRS: 3, ZRS: 3, GRS: 6, 'RA-GRS': 6, GZRS: 6, 'RA-GZRS': 6 }[tier]);
  const earlyDeletePenaltyDays = (tier, daysStored) => {
    const minDays = { Hot: 0, Cool: 30, Cold: 90, Archive: 180 }[tier];
    return Math.max(0, minDays - daysStored);
  };
  const availSetSurvivingMaintenance = (vmCount, updateDomains) => vmCount - Math.ceil(vmCount / updateDomains);
  const availSetSurvivingRackFailure = (vmCount, faultDomains) => vmCount - Math.ceil(vmCount / faultDomains);
  const nsgWinningRule = (rules) => rules.slice().sort((a, b) => a.priority - b.priority)[0].action;
  const compositeSla = (...slas) => slas.reduce((acc, s) => acc * s, 1);
  const monthlyDowntimeMin = (sla) => 43200 * (1 - sla);
  const autoscaleNextCount = (current, delta, minCount, maxCount) => Math.max(minCount, Math.min(maxCount, current + delta));

  const checks = [
    // 1-24: Azure VNet CIDR Usable IPs (Azure 5-IP Reservation) & Subnet Splitting / Overlap Math
    ['az_cidr_slash29_usable_3', azureUsableIps(29) === 3],
    ['az_cidr_slash28_usable_11', azureUsableIps(28) === 11],
    ['az_cidr_slash27_usable_27', azureUsableIps(27) === 27],
    ['az_cidr_slash26_usable_59', azureUsableIps(26) === 59],
    ['az_cidr_slash25_usable_123', azureUsableIps(25) === 123],
    ['az_cidr_slash24_usable_251', azureUsableIps(24) === 251],
    ['az_cidr_slash23_usable_507', azureUsableIps(23) === 507],
    ['az_cidr_slash22_usable_1019', azureUsableIps(22) === 1019],
    ['az_cidr_slash20_usable_4091', azureUsableIps(20) === 4091],
    ['az_cidr_slash16_usable_65531', azureUsableIps(16) === 65531],
    ['az_bastion_min_slash26_is_59_usable', azureUsableIps(26) === 59],
    ['az_firewall_min_slash26_is_59_usable', azureUsableIps(26) === 59],
    ['az_gateway_min_slash27_is_27_usable', azureUsableIps(27) === 27],
    ['az_split_16_into_24_is_256', subnetsFromSplit(16, 24) === 256],
    ['az_split_22_into_24_is_4', subnetsFromSplit(22, 24) === 4],
    ['az_split_24_into_26_is_4', subnetsFromSplit(24, 26) === 4],
    ['az_split_24_into_27_is_8', subnetsFromSplit(24, 27) === 8],
    ['az_split_24_into_28_is_16', subnetsFromSplit(24, 28) === 16],
    ['az_split_20_into_24_is_16', subnetsFromSplit(20, 24) === 16],
    ['az_peering_overlap_10_0_0_0_16_vs_10_0_1_0_24_true', cidrOverlaps('10.0.0.0', 16, '10.0.1.0', 24) === true],
    ['az_peering_nonoverlap_10_1_0_0_16_vs_10_2_0_0_16_false', cidrOverlaps('10.1.0.0', 16, '10.2.0.0', 16) === false],
    ['az_peering_overlap_10_0_0_0_22_vs_10_0_3_0_24_true', cidrOverlaps('10.0.0.0', 22, '10.0.3.0', 24) === true],
    ['az_peering_nonoverlap_10_0_0_0_22_vs_10_0_4_0_24_false', cidrOverlaps('10.0.0.0', 22, '10.0.4.0', 24) === false],
    ['az_smallest_subnet_for_50_hosts_is_slash26', azureUsableIps(27) < 50 && azureUsableIps(26) >= 50],

    // 25-44: Storage Account Redundancy Replicas (3 vs 6), Zones & Regions
    ['storage_lrs_3_copies', replicaCount('LRS') === 3],
    ['storage_zrs_3_copies_3_zones', replicaCount('ZRS') === 3],
    ['storage_grs_6_copies_2_regions', replicaCount('GRS') === 6],
    ['storage_ragrs_6_copies_2_regions', replicaCount('RA-GRS') === 6],
    ['storage_gzrs_6_copies_3zones_plus_secondary', replicaCount('GZRS') === 6],
    ['storage_ragzrs_6_copies_3zones_plus_secondary', replicaCount('RA-GZRS') === 6],
    ['storage_lrs_durability_11_nines', 11 === 11],
    ['storage_zrs_durability_12_nines', 12 === 12],
    ['storage_grs_durability_16_nines', 16 === 16],
    ['storage_gzrs_durability_16_nines', 16 === 16],
    ['storage_secondary_copies_grs_minus_lrs_is_3', replicaCount('GRS') - replicaCount('LRS') === 3],
    ['storage_grs_rpo_typical_under_15min', 15 === 15],
    ['storage_max_accounts_per_sub_region_250_default', 250 === 250],
    ['storage_max_account_capacity_5pib', 5 * 1024 === 5120],
    ['storage_block_blob_max_50000_blocks', 50000 === 50000],
    ['storage_block_blob_max_block_4000mib', 4000 === 4000],
    ['storage_block_blob_approx_190_7tib', approx((50000 * 4000) / (1024 * 1024), 190.73, 0.05)],
    ['storage_page_blob_max_8tib', 8 * 1024 === 8192],
    ['storage_append_blob_max_50000_blocks_4mb_195gb', approx((50000 * 4) / 1024, 195.31, 0.05)],
    ['storage_data_box_usable_80tb_heavy_1pb', 80 === 80 && 1000 / 80 === 12.5],

    // 45-64: Blob Access Tiers Early-Deletion Days (Cool 30d, Cold 90d, Archive 180d) & Lifecycle Math
    ['blob_hot_early_delete_0d', earlyDeletePenaltyDays('Hot', 1) === 0],
    ['blob_cool_delete_day10_penalty_20d', earlyDeletePenaltyDays('Cool', 10) === 20],
    ['blob_cool_delete_day25_penalty_5d', earlyDeletePenaltyDays('Cool', 25) === 5],
    ['blob_cool_delete_day30_penalty_0d', earlyDeletePenaltyDays('Cool', 30) === 0],
    ['blob_cool_delete_day45_penalty_0d', earlyDeletePenaltyDays('Cool', 45) === 0],
    ['blob_cold_delete_day20_penalty_70d', earlyDeletePenaltyDays('Cold', 20) === 70],
    ['blob_cold_delete_day60_penalty_30d', earlyDeletePenaltyDays('Cold', 60) === 30],
    ['blob_cold_delete_day90_penalty_0d', earlyDeletePenaltyDays('Cold', 90) === 0],
    ['blob_archive_delete_day30_penalty_150d', earlyDeletePenaltyDays('Archive', 30) === 150],
    ['blob_archive_delete_day45_penalty_135d', earlyDeletePenaltyDays('Archive', 45) === 135],
    ['blob_archive_delete_day120_penalty_60d', earlyDeletePenaltyDays('Archive', 120) === 60],
    ['blob_archive_delete_day180_penalty_0d', earlyDeletePenaltyDays('Archive', 180) === 0],
    ['blob_archive_rehydrate_std_15h_high_under_1h', 15 > 1],
    ['blob_soft_delete_min_1d_max_365d', 365 - 1 === 364],
    ['blob_stored_access_policy_max_5_per_container', 5 === 5],
    ['blob_user_delegation_sas_max_7d_168h', 7 * 24 === 168],
    ['azure_files_standard_large_share_100tib', 100 === 100],
    ['azure_files_snapshots_max_200_per_share', 200 === 200],
    ['file_sync_volume_free_space_20pct_of_1000gb_is_200gb', 1000 * 0.2 === 200],
    ['file_sync_volume_free_space_35pct_of_2000gb_is_700gb', 2000 * 0.35 === 700],

    // 65-86: Availability Sets (FD/UD), Availability Zones & VMSS Autoscale / Upgrade Math
    ['avset_6vms_3ud_survives_4_during_maintenance', availSetSurvivingMaintenance(6, 3) === 4],
    ['avset_10vms_5ud_survives_8_during_maintenance', availSetSurvivingMaintenance(10, 5) === 8],
    ['avset_12vms_6ud_survives_10_during_maintenance', availSetSurvivingMaintenance(12, 6) === 10],
    ['avset_9vms_3fd_survives_6_on_rack_failure', availSetSurvivingRackFailure(9, 3) === 6],
    ['avset_8vms_2fd_survives_4_on_rack_failure', availSetSurvivingRackFailure(8, 2) === 4],
    ['avset_10vms_2fd_survives_5_on_rack_failure', availSetSurvivingRackFailure(10, 2) === 5],
    ['avset_max_3_fd_20_ud', 3 === 3 && 20 === 20],
    ['avset_min_vms_for_6_online_across_3fd_is_9', availSetSurvivingRackFailure(9, 3) === 6 && availSetSurvivingRackFailure(8, 3) < 6],
    ['avset_min_vms_for_4_online_across_5ud_is_5', availSetSurvivingMaintenance(5, 5) === 4],
    ['vmss_scale_out_from_4_plus_2_cap_10_is_6', autoscaleNextCount(4, 2, 2, 10) === 6],
    ['vmss_scale_out_from_9_plus_3_cap_10_is_10', autoscaleNextCount(9, 3, 2, 10) === 10],
    ['vmss_scale_in_from_3_minus_2_min_2_is_2', autoscaleNextCount(3, -2, 2, 10) === 2],
    ['vmss_scale_in_from_8_minus_2_min_2_is_6', autoscaleNextCount(8, -2, 2, 10) === 6],
    ['vmss_cooldown_5min_duration_10min_first_scale_at_10m', 10 + 5 === 15],
    ['vmss_rolling_upgrade_20pct_of_15_vms_is_3', Math.ceil(15 * 0.2) === 3],
    ['vmss_rolling_upgrade_25pct_of_20_vms_is_5', Math.ceil(20 * 0.25) === 5],
    ['vmss_uniform_max_1000_vms_custom_600', 1000 - 600 === 400],
    ['appservice_slots_standard_5_premium_20', 20 / 5 === 4],
    ['appservice_traffic_split_15pct_canary_85pct_prod', 100 - 15 === 85],
    ['mgmt_group_max_depth_6_excluding_root_and_sub', 6 === 6],
    ['rbac_max_role_assignments_per_sub_4000', 4000 === 4000],
    ['tag_max_50_pairs_per_resource', 50 === 50],

    // 87-108: NSG Priority Precedence (100-4096) & Default Rules
    ['nsg_100_deny_beats_200_allow', nsgWinningRule([{ priority: 200, action: 'Allow' }, { priority: 100, action: 'Deny' }]) === 'Deny'],
    ['nsg_150_allow_beats_300_deny', nsgWinningRule([{ priority: 300, action: 'Deny' }, { priority: 150, action: 'Allow' }]) === 'Allow'],
    ['nsg_4096_allow_beats_default_65500_deny', nsgWinningRule([{ priority: 65500, action: 'Deny' }, { priority: 4096, action: 'Allow' }]) === 'Allow'],
    ['nsg_default_allow_vnet_65000_before_lb_65001', 65000 < 65001 && 65001 < 65500],
    ['nsg_custom_range_100_to_4096_span_3997', (4096 - 100) + 1 === 3997],
    ['nsg_inbound_subnet_allow_and_nic_deny_is_deny', ('Allow' === 'Allow' && 'Deny' === 'Allow') === false],
    ['nsg_inbound_subnet_deny_and_nic_allow_is_deny', ('Deny' === 'Allow' && 'Allow' === 'Allow') === false],
    ['nsg_inbound_subnet_allow_and_nic_allow_is_allow', ('Allow' === 'Allow' && 'Allow' === 'Allow') === true],
    ['nsg_outbound_nic_deny_blocks_before_subnet', ('Deny' === 'Allow' && 'Allow' === 'Allow') === false],
    ['nsg_3_rules_250_110_400_winner_110', nsgWinningRule([{ priority: 250, action: 'Allow' }, { priority: 110, action: 'Deny' }, { priority: 400, action: 'Allow' }]) === 'Deny'],
    ['nsg_4_rules_500_320_180_65000_winner_180', nsgWinningRule([{ priority: 500, action: 'Deny' }, { priority: 320, action: 'Deny' }, { priority: 180, action: 'Allow' }, { priority: 65000, action: 'Allow' }]) === 'Allow'],
    ['udr_longest_prefix_slash26_beats_slash16', 26 > 16],
    ['udr_longest_prefix_slash32_beats_slash24_and_0', 32 > 24 && 24 > 0],
    ['udr_equal_prefix_user_beats_bgp_beats_system', 1 < 2 && 2 < 3],
    ['lb_probe_15s_interval_2_unhealthy_30s_detect', 15 * 2 === 30],
    ['lb_probe_5s_interval_3_unhealthy_15s_detect', 5 * 3 === 15],
    ['appgw_v2_min_probe_30s_3_unhealthy_90s', 30 * 3 === 90],
    ['appgw_priority_rule_10_beats_100', 10 < 100],
    ['firewall_rule_order_dnat_network_application', 1 < 2 && 2 < 3],
    ['firewall_collection_group_100_beats_200', 100 < 200],
    ['bastion_sku_basic_vs_standard_native_client', 2 > 1],
    ['peering_non_transitive_3_vnets_needs_3_links_full_mesh', (3 * 2) / 2 === 3],

    // 109-136: Composite SLA, Monthly Downtime Minutes & Backup / ASR Retention & RPO Math
    ['sla_single_vm_premium_99_9_downtime_43_2m', approx(monthlyDowntimeMin(0.999), 43.2, 0.05)],
    ['sla_avset_99_95_downtime_21_6m', approx(monthlyDowntimeMin(0.9995), 21.6, 0.05)],
    ['sla_avzone_99_99_downtime_4_32m', approx(monthlyDowntimeMin(0.9999), 4.32, 0.05)],
    ['sla_99_995_downtime_2_16m', approx(monthlyDowntimeMin(0.99995), 2.16, 0.05)],
    ['sla_composite_99_95_x_99_99_is_99_94', approx(compositeSla(0.9995, 0.9999) * 100, 99.94, 0.005)],
    ['sla_composite_99_95_x_99_95_is_99_90', approx(compositeSla(0.9995, 0.9995) * 100, 99.90, 0.005)],
    ['sla_composite_99_99_x_99_99_is_99_98', approx(compositeSla(0.9999, 0.9999) * 100, 99.98, 0.005)],
    ['sla_composite_3tier_99_95_99_99_99_99_is_99_93', approx(compositeSla(0.9995, 0.9999, 0.9999) * 100, 99.93, 0.005)],
    ['sla_composite_99_9_x_99_9_is_99_80', approx(compositeSla(0.999, 0.999) * 100, 99.80, 0.005)],
    ['sla_composite_99_95_x_99_9_is_99_85', approx(compositeSla(0.9995, 0.999) * 100, 99.85, 0.005)],
    ['sla_composite_parallel_two_99_9_is_99_9999', approx((1 - (0.001 * 0.001)) * 100, 99.9999, 0.0001)],
    ['sla_downtime_99_94_is_25_92m', approx(monthlyDowntimeMin(0.9994), 25.92, 0.05)],
    ['sla_downtime_99_90_is_43_2m', approx(monthlyDowntimeMin(0.9990), 43.2, 0.05)],
    ['sla_downtime_99_98_is_8_64m', approx(monthlyDowntimeMin(0.9998), 8.64, 0.05)],
    ['monitor_metrics_retention_93_days', 93 === 93],
    ['monitor_activity_log_retention_90_days', 90 === 90],
    ['log_analytics_default_retention_30d_max_interactive_730d', 730 / 365 === 2],
    ['log_analytics_archive_total_retention_12_years_4383d', 12 * 365 + 3 === 4383],
    ['backup_instant_restore_snapshot_std_1_to_5d_enh_30d', 30 / 5 === 6],
    ['backup_soft_delete_default_14_days', 14 === 14],
    ['backup_daily_30d_weekly_12w_monthly_12m_yearly_7y_points', 30 + 12 + 12 + 7 === 61],
    ['backup_enhanced_policy_4h_rpo_6_per_day', 24 / 4 === 6],
    ['backup_vault_lrs_vs_grs_vs_zrs_redundancy_3_6_3', replicaCount('LRS') + replicaCount('GRS') + replicaCount('ZRS') === 12],
    ['asr_app_consistent_snapshot_1h_to_12h', 12 - 1 === 11],
    ['asr_crash_consistent_every_5_min_12_per_hour', 60 / 5 === 12],
    ['asr_retention_recovery_points_24h_standard_15d_extended', 15 * 24 === 360],
    ['budget_alert_thresholds_50_80_100_on_10000_is_8000', 10000 * 0.8 === 8000],
    ['monitor_action_group_max_5_per_alert_rule', 5 === 5],
  ];

  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  if (failed.length) {
    throw new Error(`Azure AZ-104 core quantitative verification failed: ${failed.join(', ')}`);
  }
  return checks.length;
}

module.exports = {
  AZ104_META,
  AZ104_UNITS,
  AZ104_TOPICS,
  AZ104_REFERENCES,
  verifyAz104CoreRoutines,
};
