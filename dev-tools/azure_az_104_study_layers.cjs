'use strict';

// Study Layers for Microsoft Azure Administrator Associate (AZ-104) (`azure-az-104-foundation-pilot`):
// 4 quickReference, 30 glossary, 6 playbooks, 4 unique unscored Azure Admin workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { AZ104_UNITS, AZ104_TOPICS } = require('./azure_az_104_blueprint.cjs');

function buildAz104StudyLayers({ items, chapters }) {
  const byTopic = (tid) => items.filter((it) => it.topicId === tid).map((it) => it.id);

  const quickReference = [
    {
      id: 'az104-qr-01',
      unitId: AZ104_UNITS[0].id,
      title: 'D1 Quick Reference: Entra ID Scope, Azure RBAC Precedence, Hierarchy Limits, Policy Effects & Locks',
      formulas: [
        'Management Groups: Max 6 nested levels (excluding Tenant Root & Subscriptions) | Resource Groups: Flat, multi-region',
        'Azure RBAC Limits: Max 4,000 role assignments/subscription | Max 5,000 custom roles/tenant | Soft-deleted Entra user = 30 days',
        'RBAC Evaluation: Additive Allow across MG -> Sub -> RG -> Resource | Deny Assignment overrides ALL (including Owner)',
        'Tags: Max 50 pairs/resource | Do NOT auto-inherit (use Azure Policy Modify + Remediation Task)',
        'Budget Thresholds: Actual or Forecasted % -> Email / Action Group (Logic App/Runbook required for auto-shutdown)',
      ],
      decisionRules: [
        'Directory delegation to one office -> Administrative Unit; attribute-based group -> Dynamic Group (Entra ID P1/P2).',
        'Control plane (`Actions`) vs. Data plane (`DataActions`): Contributor manages resources without delegating RBAC; Owner adds RBAC.',
        'Azure Policy: `Deny` blocks new/update, `Audit` logs, `Modify` stamps tags, `DeployIfNotExists` deploys companion ARM (+ Managed ID).',
      ],
      cautions: [
        'Never treat `NotActions` in an Azure custom role as an explicit Deny—it only subtracts from that single role.',
        'Placing a `ReadOnly` lock on a Storage Account blocks `POST listKeys`; use `CanNotDelete` on active Storage Accounts.',
      ],
    },
    {
      id: 'az104-qr-02',
      unitId: AZ104_UNITS[1].id,
      title: 'D2 Quick Reference: Storage Replicas, Blob Retention Math, SAS Hierarchy, Azure Files & Transfer Tools',
      formulas: [
        'Replicas: LRS = 3 (1 DC, 11 nines) | ZRS = 3 (3 AZs, 12 nines) | GRS/RA-GRS = 6 (2 Regions) | GZRS/RA-GZRS = 6 (3 AZs + 2nd Region, 16 nines)',
        'Blob Early-Deletion Minimum Days: Hot = 0d | Cool = 30d | Cold = 90d | Archive = 180d | Penalty = max(0, MinDays - DaysStored)',
        'Archive Rehydration: Standard Priority <= 15 hours | High Priority < 1 hour (<10 GB) | Blob Soft Delete = 1 to 365 days',
        'SAS & Policy Limits: User Delegation SAS <= 7 days (168h, Blob/ADLS only) | Stored Access Policy <= 5 per container',
        'Azure Files & Sync: Standard Large Share = 100 TiB | Share Snapshots <= 200 | Cloud Tiering Free Space = DiskGB x FreePct',
      ],
      decisionRules: [
        'Storage Auth priority: (1) Entra ID RBAC (`Storage Blob Data *`) -> (2) User Delegation SAS -> (3) Service SAS + Stored Access Policy.',
        'Azure Files: SMB 3.x uses TCP 445 (use VPN/PE if ISP blocks 445); NFS v4.1 requires Premium FileStorage + Private/Service Endpoint.',
        'Data Transfer: CLI/S2S/sync -> AzCopy; GUI -> Storage Explorer; Customer SATA drives -> Import/Export; MS Appliance -> Data Box (80 TB).',
      ],
      cautions: [
        'Unplanned customer-managed GRS failover reverts the storage account to LRS in the new primary region—re-enable GRS manually.',
        'Storage CMK requires Azure Key Vault Soft Delete AND Purge Protection enabled before key assignment succeeds.',
      ],
    },
    {
      id: 'az104-qr-03',
      unitId: AZ104_UNITS[2].id,
      title: 'D3 Quick Reference: ARM/Bicep Modes, VM Availability Math, VMSS Upgrades, App Service Slots & Containers',
      formulas: [
        'VM Availability SLAs: 1 VM (Premium/Ultra Disk) = 99.9% | AvSet (2+ VMs) = 99.95% | Availability Zones (2+ VMs) = 99.99%',
        'Availability Set Survival: Surviving VMs = TotalVMs - ceil(TotalVMs / Domains) | Limits: <= 3 Fault Domains, <= 20 Update Domains',
        'VMSS Rolling Batch: BatchVMs = ceil(TotalVMs x BatchPct) | Autoscale Next = clamp(Current + Delta, Min, Max)',
        'App Service Deployment Slots: Free/Shared/Basic = 0 | Standard = 5 | Premium v2/v3 = 20 | Traffic Split: Canary% + Prod% = 100%',
        'VMSS Scale Limits: Flexible/Uniform platform image = 1,000 VMs | Uniform custom image = 600 VMs',
      ],
      decisionRules: [
        'ARM/Bicep: `Incremental` keeps unlisted RG resources; `Complete` DELETES unlisted RG resources; preview first with `what-if`.',
        'App Service Networking: `VNet Integration` = Outbound to VNet; `Private Endpoint` = Inbound from VNet; pin prod DB via Slot-Sticky setting.',
        'Containers: Private registry -> ACR (`Premium` for Geo-Rep/Private Link, `AcrPull` MI); 1-off batch -> ACI; Serverless KEDA/HTTPS -> ACA.',
      ],
      cautions: [
        'Shutting down inside a VM OS leaves it `Stopped` (still billing compute)—always `Deallocate` to stop compute charges.',
        'A VM can ONLY join an Availability Set at creation time; moving an existing VM requires recreating it while retaining its disks.',
      ],
    },
    {
      id: 'az104-qr-04',
      unitId: AZ104_UNITS[3].id,
      title: 'D4 Quick Reference: Azure 5-IP CIDR Math, Routing & NSG Order, Load Balancers, Monitor & Composite SLA',
      formulas: [
        'Azure Subnet Usable IPs = 2^(32 - prefix) - 5 (/29=3, /28=11, /27=27, /26=59, /25=123, /24=251) | Split Count = 2^(child - parent)',
        'Reserved Subnets: GatewaySubnet >= /27 (27 IPs) | AzureBastionSubnet >= /26 (59 IPs) | AzureFirewallSubnet >= /26 (59 IPs)',
        'NSG Priority: Custom 100-4096 (lowest wins) < 65000/65001/65500 | Inbound = Subnet AND NIC | Outbound = NIC AND Subnet',
        'Composite SLA = SLA1 x SLA2 | Monthly Downtime (30d) = 43,200 x (1 - SLA) [99.9%=43.2m | 99.95%=21.6m | 99.99%=4.32m]',
        'Monitor & Backup: Metrics = 93d | Activity Log = 90d | Backup Soft Delete = 14d | Instant Restore = 1-5d Std (<=30d Enhanced)',
      ],
      decisionRules: [
        'Routing Precedence: (1) Longest Prefix Match first (`/32 > /24 > /0`), (2) Tie-break: `UDR > BGP > System Route`.',
        'Load Balancing: Regional L4 TCP/UDP/HA Ports -> Standard Load Balancer; Regional L7 Path/Host/SSL/WAF -> Application Gateway WAF_v2.',
        'Vault Placement: Azure Backup Recovery Services Vault -> SAME region as VMs; Azure Site Recovery Vault -> TARGET recovery region.',
      ],
      cautions: [
        'VNet Peering is non-transitive and rejects overlapping CIDRs; NVA hub routing requires UDR + Allow Forwarded Traffic + NIC IP Forwarding.',
        'Do not confuse Network Watcher `IP Flow Verify` (NSG rule check) with `Next Hop` (effective UDR/system route check).',
      ],
    },
  ];

  const glossary = [
    { term: 'Microsoft Entra Administrative Unit', definition: 'Scoped directory container restricting delegated Microsoft Entra ID roles (such as Helpdesk or User Administrator) exclusively to users, groups, and devices placed inside that unit.', unitId: AZ104_UNITS[0].id },
    { term: 'Entra ID Dynamic Group', definition: 'Security or Microsoft 365 group (requiring Entra ID P1/P2) whose membership updates automatically based on attribute query rules rather than manual assignment.', unitId: AZ104_UNITS[0].id },
    { term: 'Azure RBAC Deny Assignment', definition: 'System-managed authorization guard created by Azure Blueprints or managed applications that explicitly blocks specified actions and overrides every RBAC Allow, including Owner.', unitId: AZ104_UNITS[0].id },
    { term: 'Azure Management Group', definition: 'Governance container above subscriptions (supporting up to 6 nested levels below Tenant Root) used to enforce uniform RBAC and Azure Policy across multiple subscriptions.', unitId: AZ104_UNITS[0].id },
    { term: 'Azure Policy DeployIfNotExists', definition: 'Policy effect that evaluates resources for missing companion configurations (such as Diagnostic Settings) and deploys an ARM remediation template via a Managed Identity.', unitId: AZ104_UNITS[0].id },
    { term: 'Azure Policy Remediation Task', definition: 'On-demand execution that applies a `Modify` or `DeployIfNotExists` policy’s managed-identity actions to pre-existing non-compliant Azure resources.', unitId: AZ104_UNITS[0].id },
    { term: 'Azure Resource Lock', definition: 'Inheritable governance safeguard (`CanNotDelete` or `ReadOnly`) overriding even Subscription Owners; `ReadOnly` blocks all write and `POST` operations such as Storage `listKeys`.', unitId: AZ104_UNITS[0].id },
    { term: 'Geo-Zone-Redundant Storage (GZRS)', definition: 'Azure Storage redundancy maintaining 6 total copies (16 nines durability): 3 synchronous copies across 3 primary Availability Zones plus 3 asynchronous copies in the paired secondary region.', unitId: AZ104_UNITS[1].id },
    { term: 'Customer-Managed Storage Failover', definition: 'Recovery workflow promoting a GRS/GZRS secondary region to primary during a regional outage; unplanned failover honors `Last Sync Time` and reverts the account to LRS until reconfigured.', unitId: AZ104_UNITS[1].id },
    { term: 'Blob Access Tier Early Deletion', definition: 'Prorated billing penalty charged when a blob is deleted, overwritten, or re-tiered hotter before completing its minimum retention window (Cool 30d, Cold 90d, Archive 180d).', unitId: AZ104_UNITS[1].id },
    { term: 'Archive Blob Rehydration', definition: 'Asynchronous process converting an offline Archive-tier blob back to an online Hot or Cool tier using Standard priority (up to 15 hours) or High priority (under 1 hour for <10 GB).', unitId: AZ104_UNITS[1].id },
    { term: 'User Delegation SAS', definition: 'Microsoft Entra ID-signed Shared Access Signature for Blob Storage and ADLS Gen2 (valid up to 7 days) that eliminates reliance on shared storage account keys.', unitId: AZ104_UNITS[1].id },
    { term: 'Stored Access Policy', definition: 'Container-level policy (up to 5 per container) linked to Service SAS tokens enabling instant expiry modification or revocation without regenerating storage account keys.', unitId: AZ104_UNITS[1].id },
    { term: 'Azure File Sync Cloud Tiering', definition: 'Hybrid storage feature on Windows Server endpoints that converts cold files into reparse stubs to preserve a configured Volume Free Space percentage while caching hot files locally.', unitId: AZ104_UNITS[1].id },
    { term: 'Azure Data Box', definition: 'Microsoft-shipped rugged AES-256 encrypted offline transfer appliance (80 TB usable; 35 TB Disk; ~1 PB Heavy) used when WAN bandwidth cannot transfer multi-terabyte datasets in time.', unitId: AZ104_UNITS[1].id },
    { term: 'ARM Complete Deployment Mode', definition: 'Azure Resource Manager deployment mode that reconciles a Resource Group strictly to the submitted template, deleting any pre-existing resources omitted from the template.', unitId: AZ104_UNITS[2].id },
    { term: 'Azure Bicep', definition: 'Declarative domain-specific IaC language that transpiles cleanly into ARM JSON templates with modular syntax, automatic dependency inference, and zero external state files.', unitId: AZ104_UNITS[2].id },
    { term: 'Availability Set (FD & UD)', definition: 'Logical VM grouping spreading instances across up to 3 Fault Domains (hardware racks) and 20 Update Domains (planned maintenance groups) to achieve a 99.95% compute SLA.', unitId: AZ104_UNITS[2].id },
    { term: 'Encryption at Host', definition: 'Azure VM encryption protecting temporary disks, OS/data disk caches, and data flows end-to-end on the Azure host without consuming guest VM CPU cycles.', unitId: AZ104_UNITS[2].id },
    { term: 'VMSS Flexible Orchestration', definition: 'Recommended Virtual Machine Scale Set mode supporting mixed VM SKUs, Spot plus On-Demand combinations, standard VM APIs, and Fault Domain or Zone spreading.', unitId: AZ104_UNITS[2].id },
    { term: 'App Service Slot-Sticky Setting', definition: 'App setting or connection string marked as a Deployment Slot Setting so it remains pinned to its slot (such as Production) instead of traveling with swapped application code.', unitId: AZ104_UNITS[2].id },
    { term: 'Azure Container Apps (ACA)', definition: 'Serverless Azure container microservice platform offering managed HTTPS ingress, KEDA event-driven scale-to-zero, revision traffic splitting, and optional Dapr sidecars.', unitId: AZ104_UNITS[2].id },
    { term: 'Azure 5-IP Subnet Reservation', definition: 'Azure VNet addressing rule reserving .0 (network), .1 (gateway), .2/.3 (Azure DNS), and broadcast in every subnet, yielding `2^(32 - prefix) - 5` usable host IPs.', unitId: AZ104_UNITS[3].id },
    { term: 'VNet Peering Gateway Transit', definition: 'Hub-and-Spoke peering configuration pairing `Allow Gateway Transit` on the Hub with `Use Remote Gateways` on Spokes so spokes share a single VPN or ExpressRoute Gateway.', unitId: AZ104_UNITS[3].id },
    { term: 'Azure Private Endpoint', definition: 'Network interface projecting an Azure PaaS service (Storage, SQL, Key Vault) onto a private IP address inside your VNet subnet, reachable privately over VPN or ExpressRoute.', unitId: AZ104_UNITS[3].id },
    { term: 'Application Security Group (ASG)', definition: 'Logical NIC grouping construct within a single VNet allowing NSG rules to target application tiers (`ASG-Web -> ASG-App`) instead of brittle individual IP addresses.', unitId: AZ104_UNITS[3].id },
    { term: 'Azure Bastion', definition: 'Fully managed PaaS jump service deployed in `AzureBastionSubnet` (>= `/26`) delivering encrypted TLS 443 RDP and SSH connectivity without assigning public IPs to VMs.', unitId: AZ104_UNITS[3].id },
    { term: 'Azure Application Gateway WAF v2', definition: 'Regional Layer-7 HTTP/HTTPS load balancer providing URL path/host routing, TLS offloading, cookie affinity, autoscaling, and OWASP Web Application Firewall inspection.', unitId: AZ104_UNITS[3].id },
    { term: 'Network Watcher IP Flow Verify', definition: 'Diagnostic packet simulator testing 5-tuple inbound/outbound traffic against effective Subnet and NIC NSGs and reporting the exact Allow or Deny security rule name.', unitId: AZ104_UNITS[3].id },
    { term: 'Azure Site Recovery (ASR)', definition: 'Disaster recovery orchestration service continuously replicating VMs to a target-region Recovery Services Vault with isolated non-disruptive Test Failovers and recovery plans.', unitId: AZ104_UNITS[3].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'az104-pb-01',
      unitId: AZ104_UNITS[0].id,
      title: 'Eliminating RBAC NotActions, Policy Remediation, Lock POST, and Tag Inheritance Traps',
      misconception: 'Treating `NotActions` as an explicit Deny, expecting `Modify`/`DeployIfNotExists` to fix existing resources automatically, putting `ReadOnly` locks on Storage Accounts, or assuming Resource Group tags inherit.',
      remediationSteps: [
        'Remember Azure RBAC is additive across Allows: `NotActions` only subtracts from that single role; only a **Deny assignment** or **Resource Lock** overrides an Owner.',
        'Whenever you assign a `Modify` or `DeployIfNotExists` Azure Policy, attach a **Managed Identity** and trigger a **Remediation Task** to bring pre-existing resources into compliance.',
        'Use `CanNotDelete` (never `ReadOnly`) on active Storage Accounts so `POST listKeys` still works, and assign the `Inherit a tag from the resource group` policy because tags never auto-inherit.',
      ],
      practiceItemIds: [...byTopic('1.2').slice(0, 2), ...byTopic('1.4').slice(0, 2), ...byTopic('1.5').slice(0, 2)],
    },
    {
      id: 'az104-pb-02',
      unitId: AZ104_UNITS[1].id,
      title: 'Mastering Storage Failover LRS Revert, Blob Early-Deletion Math, and SAS Revocation',
      misconception: 'Assuming GRS stays geo-redundant after unplanned failover, reading Archive blobs directly, or rotating account keys to revoke a Service SAS.',
      remediationSteps: [
        'Track replica counts (`LRS/ZRS = 3`, `GRS/GZRS = 6`), verify `Last Sync Time` before unplanned failover, and immediately re-enable GRS afterward because unplanned failover reverts the account to **LRS**.',
        'Apply exact Blob retention minimums (`Hot 0d / Cool 30d / Cold 90d / Archive 180d`) before deleting or re-tiering, and rehydrate offline **Archive** blobs (Std <=15h / High <1h) before reads.',
        'Prefer **Entra ID RBAC** or **User Delegation SAS** (<=7d, Blob only), and bind Service SAS tokens to a **Stored Access Policy** (max 5/container) for instant revocation without key rotation.',
      ],
      practiceItemIds: [...byTopic('2.1').slice(0, 2), ...byTopic('2.2').slice(0, 2), ...byTopic('2.3').slice(0, 2)],
    },
    {
      id: 'az104-pb-03',
      unitId: AZ104_UNITS[1].id,
      title: 'Separating Azure Files SMB/NFS Limits, File Sync Cloud Tiering, and Offline Transfer Services',
      misconception: 'Creating NFS v4.1 on Standard GPv2, installing File Sync on Linux, or confusing Import/Export with Data Box.',
      remediationSteps: [
        'Provision **Premium FileStorage** (with Private/Service Endpoint) for **NFS v4.1**, route blocked TCP **445** SMB traffic over VPN/Private Endpoint, and use Share Snapshots (<=200) for single-file recovery.',
        'Deploy **Azure File Sync** strictly on **Windows Server** with **1 Cloud Endpoint** per Sync Group, and size **Cloud Tiering** using `DiskGB * VolumeFreeSpacePct`.',
        'Pick transfer tools cleanly: `AzCopy` (CLI/S2S/sync), `Storage Explorer` (GUI), `Import/Export` (customer SATA drives; export Blob only), and `Data Box` (Microsoft 80 TB / 35 TB Disk / 1 PB Heavy).',
      ],
      practiceItemIds: [...byTopic('2.4').slice(0, 3), ...byTopic('2.5').slice(0, 3)],
    },
    {
      id: 'az104-pb-04',
      unitId: AZ104_UNITS[2].id,
      title: 'Preventing ARM Complete-Mode Deletions, VM Deallocation Leaks, and Availability Set Errors',
      misconception: 'Running Complete mode blindly, shutting down VMs from inside the OS expecting zero compute billing, or trying to add existing VMs into an Availability Set.',
      remediationSteps: [
        'Always preview ARM/Bicep changes with `what-if` and stick to **Incremental** mode unless you deliberately intend **Complete** mode to delete unlisted Resource Group resources.',
        'Stop Azure VMs via Portal/CLI so status shows **Stopped (deallocated)** (stopping compute billing), store zero durable data on ephemeral temp disks, and use **Encryption at Host** for temp + cache protection.',
        'Place VMs in an **Availability Set** (`<=3 FD / <=20 UD`, 99.95% SLA) at creation time (`Surviving = N - ceil(N / Domains)`), or span **Availability Zones** for 99.99% SLA.',
      ],
      practiceItemIds: [...byTopic('3.1').slice(0, 2), ...byTopic('3.2').slice(0, 2), ...byTopic('3.3').slice(0, 2)],
    },
    {
      id: 'az104-pb-05',
      unitId: AZ104_UNITS[2].id,
      title: 'Fixing App Service Slot-Sticky Swaps, Inbound/Outbound VNet Swaps, and ACI vs. ACA Choices',
      misconception: 'Swapping staging DB strings into production, confusing VNet Integration with Private Endpoints, or expecting ACI to scale to zero.',
      remediationSteps: [
        'Upgrade App Service Plans to **Standard** (5 slots) or **Premium** (20 slots) for slots and autoscale, and check **Deployment slot setting** on production connection strings so they never swap out.',
        'Keep App Service networking straight: **VNet Integration** handles *outbound* calls from the web app into your VNet; **Private Endpoint** handles *inbound* private traffic to the web app.',
        'Use **ACR Premium** for Geo-Replication/Private Link (`AcrPull` MI), **ACI** for simple single-group batch runs (`OnFailure`), and **Azure Container Apps** for HTTPS ingress + KEDA scale-to-zero + revisions.',
      ],
      practiceItemIds: [...byTopic('3.4').slice(0, 3), ...byTopic('3.5').slice(0, 3)],
    },
    {
      id: 'az104-pb-06',
      unitId: AZ104_UNITS[3].id,
      title: 'Solving Azure 5-IP CIDR Exhaustion, Dual-NSG Blocks, Peering Transitivity & Vault Region Swaps',
      misconception: 'Subtracting 2 instead of 5 IPs per subnet, expecting a NIC Allow to override a Subnet Deny, assuming Hub-Spoke peering is transitive, or putting an ASR Vault in the primary region.',
      remediationSteps: [
        'Always calculate Azure subnet hosts as **`2^(32 - prefix) - 5`** (`/29=3, /28=11, /27=27, /26=59, /25=123, /24=251`) and verify non-overlapping CIDRs before VNet Peering.',
        'Evaluate **Subnet NSG** and **NIC NSG** as two independent gates (BOTH must Allow!), use **IP Flow Verify** for NSG triage and **Next Hop** for UDR triage (`Longest Prefix -> UDR > BGP > System`).',
        'Match recovery vault placement carefully: **Azure Backup** Vault = **SAME region** as VMs (14d Soft Delete); **Azure Site Recovery** Vault = **TARGET DR region**; compute serial **Composite SLA** as `SLA1 * SLA2`.',
      ],
      practiceItemIds: [...byTopic('4.1').slice(0, 2), ...byTopic('4.2').slice(0, 1), ...byTopic('4.3').slice(0, 1), ...byTopic('4.5').slice(0, 2)],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'az104-ws-01-enterprise-governance-blueprint',
      title: 'Workshop 1: Multi-Subscription Governance, Entra Administrative Units, Policy Remediation & FinOps Guardrails',
      chapterId: 'az104-ch-01',
      unitId: AZ104_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A global enterprise with 18 Azure subscriptions needs to: (1) delegate password resets for European staff to an EMEA helpdesk without granting tenant-wide rights; (2) enforce allowed regions (`East US`, `West Europe`) and auto-stamp missing `CostCenter` tags from parent Resource Groups onto both new and 140 pre-existing VMs; (3) prevent even Subscription Owners from accidentally deleting production Storage Accounts without breaking portal key access; and (4) trigger an automated dev VM shutdown when a \$10,000 monthly subscription budget reaches 80% forecasted spend. Draft a complete governance implementation plan.',
      stimulus: '18 subscriptions | EMEA helpdesk delegation | Allowed regions + tag inheritance on 140 existing VMs | Prod Storage delete protection | $10,000 budget @ 80% ($8,000) auto-action.',
      taskParts: [
        'Design the Microsoft Entra ID delegation boundary for the EMEA helpdesk and the Azure Management Group hierarchy (respecting Azure’s maximum nesting limit).',
        'Specify the exact Azure Policy effects and Managed Identity remediation workflow needed to block disallowed regions and stamp `CostCenter` tags on both new and existing VMs.',
        'Select the safe Resource Lock level for production Storage Accounts and design the Cost Management Budget automation at the \$8,000 (80%) forecasted threshold.',
      ],
      planningFrame: [
        { step: '1. Entra AU & Hierarchy', guidance: 'Create an `EMEA-Staff` Microsoft Entra Administrative Unit (populated dynamically or via CSV) and assign Helpdesk Administrator strictly at that AU scope. Group the 18 subscriptions beneath Management Groups (staying within the 6-level max depth beneath Tenant Root) so Policy and RBAC apply uniformly.' },
        { step: '2. Policy Effects & Remediation', guidance: 'Assign the `Allowed locations` policy with the `Deny` effect at the Management Group scope. Assign `Inherit a tag from the resource group` (`CostCenter`) with the `Modify` effect and a System-Assigned Managed Identity, then execute a **Remediation Task** to update all 140 pre-existing VMs.' },
        { step: '3. Safe Lock & Budget Action', guidance: 'Apply a `CanNotDelete` lock (NEVER `ReadOnly`, which blocks `POST listKeys`!) on the production Storage Accounts. Configure a \$10,000 monthly Cost Management Budget with an 80% (\$8,000) Forecasted threshold wired to an **Action Group** invoking an Azure Automation Runbook or Logic App to deallocate dev VMs.' },
      ],
      sampleOutline: [
        'Entra ID Delegation & Management Group Hierarchy: Place European employee accounts inside an `EMEA-Staff` **Administrative Unit** and assign the Helpdesk Administrator role strictly to that unit so technicians cannot reset passwords for North America or executive accounts. Organize the 18 subscriptions under logical **Management Groups** (`Production`, `Non-Production`, staying well within Azure’s 6-level nesting ceiling beneath Tenant Root) so governance policies inherit cleanly across every subscription.',
        'Azure Policy Enforcement & Existing-Resource Remediation: Assign the built-in `Allowed locations` definition (`East US`, `West Europe`) with the **`Deny`** effect at the Management Group scope to block non-compliant deployments immediately. Because Resource Group tags never inherit automatically, assign `Inherit a tag from the resource group` (`CostCenter`) using the **`Modify`** effect backed by a Managed Identity, and run an explicit **Remediation Task** to stamp all 140 pre-existing Virtual Machines.',
        'Non-Breaking Resource Locks & Automated Budget Control: Apply a **`CanNotDelete`** Resource Lock on production Storage Accounts (overriding even Subscription Owners while still permitting `POST listKeys` and normal operations, unlike `ReadOnly`). Create a \$10,000 monthly **Azure Cost Management Budget** with an **80% (\$8,000) forecasted** alert linked to an **Action Group** that triggers an Azure Logic App or Automation Runbook to deallocate non-production VMs automatically.',
      ],
      commonPitfalls: [
        'Applying a `ReadOnly` lock to production Storage Accounts, which immediately blocks `POST listKeys` calls and breaks applications.',
        'Forgetting to run a **Remediation Task** after assigning the `Modify` tag-inheritance policy (leaving the 140 existing VMs untagged), or assuming a Budget automatically stops VMs without an Action Group.',
      ],
      successCriteria: [
        'Administrative Unit scoped delegation and Management Group hierarchy (<= 6 levels) are exact.',
        '`Deny` for Allowed locations and `Modify` + Managed Identity + Remediation Task for 140 existing VMs are specified.',
        '`CanNotDelete` (avoiding `ReadOnly` `listKeys` breakage) and 80% (\$8,000) Budget -> Action Group -> Runbook/Logic App are complete.',
      ],
    },
    {
      id: 'az104-ws-02-storage-resilience-migration-plan',
      title: 'Workshop 2: Storage Redundancy, Blob Tier Cost Math, Zero-Key Access & Hybrid File Migration',
      chapterId: 'az104-ch-02',
      unitId: AZ104_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A healthcare analytics team must: (1) protect 40 TB of clinical blobs against BOTH a primary Availability Zone outage and a full regional disaster while allowing analytics jobs to read from the paired region anytime; (2) evaluate early-deletion fees if a 2 TB batch placed in Cold is purged on Day 20 and an Archive batch is purged on Day 45, plus retrieve an urgent 4 GB Archive file in under 1 hour; (3) disable Shared Key access while granting external partners 48-hour upload links and encrypting blobs with tenant-controlled keys; and (4) sync a 2,000 GB Windows branch server keeping 35% disk free and migrate a separate 65 TB offline repository over a saturated 50 Mbps link. Draft the storage architecture.',
      stimulus: 'Survive AZ + Region + Secondary reads | Cold Day 20 & Archive Day 45 early-delete + <1h 4 GB Archive restore | No Shared Key + 48h SAS + CMK | 2 TB Win Server 35% free + 65 TB offline.',
      taskParts: [
        'Select the exact Azure Storage redundancy tier, state total replica count, and explain what redundancy state follows an unplanned customer-managed failover.',
        'Compute exact early-deletion penalty days for the Cold (Day 20) and Archive (Day 45) purges, and specify the rehydration priority for the urgent 4 GB Archive blob.',
        'Design the keyless partner SAS + Key Vault CMK prerequisites, calculate Azure File Sync Cloud Tiering free space for the 2,000 GB server, and choose the exact offline migration appliance for 65 TB.',
      ],
      planningFrame: [
        { step: '1. RA-GZRS & Failover', guidance: 'Select **RA-GZRS** (6 total copies: 3 synchronous across 3 primary Availability Zones + 3 asynchronous in the paired region with `-secondary` read endpoint, 16 nines durability). Note that after an unplanned customer-managed failover, the account reverts to **LRS** and must be re-enabled for geo-redundancy.' },
        { step: '2. Retention & Rehydration', guidance: 'Cold minimum = 90 days -> Day 20 purge incurs `90 - 20 = 70 penalty days`. Archive minimum = 180 days -> Day 45 purge incurs `180 - 45 = 135 penalty days`. Rehydrate the urgent 4 GB Archive blob using **High priority** (< 1 hour for blobs < 10 GB; copy to a new online blob to keep the archived copy untouched).' },
        { step: '3. Keyless Auth, Sync & Box', guidance: 'Set `allowSharedKeyAccess: false` and issue **User Delegation SAS** tokens (signed via Entra ID, <= 7 days, easily covering 48 hours). Enable **Soft Delete** and **Purge Protection** on Azure Key Vault for Storage CMK. On the 2,000 GB Windows Server, configure **Azure File Sync Cloud Tiering** at 35% Volume Free Space (`2000 * 0.35 = 700 GB` kept free). Order one **Azure Data Box** (80 TB usable) for the 65 TB offline transfer.' },
      ],
      sampleOutline: [
        'Redundancy & Failover Governance: Provision a General-Purpose v2 storage account with **RA-GZRS** (6 total replicas: 3 synchronous across 3 primary Availability Zones plus 3 asynchronous in the paired secondary region, delivering 16 nines durability and live read access via the `-secondary` endpoint). Document the DR runbook clearly: check `Last Sync Time` before initiating an unplanned failover, and re-enable geo-redundancy afterward because unplanned failover reverts the account to **LRS**.',
        'Blob Retention Math & Urgent Rehydration: Calculate prorated early-deletion charges accurately: deleting a **Cold** blob (90-day minimum) on Day 20 bills **70 early-deletion days**, while deleting an **Archive** blob (180-day minimum) on Day 45 bills **135 early-deletion days**. To recover the urgent 4 GB Archive blob in under 1 hour, initiate **High-priority rehydration** (or copy the archived blob to a new Hot/Cool blob using High priority) rather than Standard priority (up to 15 hours).',
        'Zero-Key Security, File Sync & Offline Appliance: Disable Shared Key authorization (`allowSharedKeyAccess: false`), grant internal apps Entra ID `Storage Blob Data Contributor`, and issue 48-hour **User Delegation SAS** tokens (Entra-signed, max 7 days) for external uploads. Configure **Customer-Managed Keys (CMK)** backed by an Azure Key Vault with both **Soft Delete** and **Purge Protection** enabled. Register the 2,000 GB Windows Server in **Azure File Sync** with **Cloud Tiering** set to 35% Volume Free Space (`700 GB` local free target), and order a single **Azure Data Box** (80 TB usable) to transfer the 65 TB offline dataset safely.',
      ],
      commonPitfalls: [
        'Selecting GZRS without `RA-` (blocking secondary reads) or forgetting that unplanned failover reverts the account to LRS.',
        'Issuing a Service SAS after disabling Shared Key access (Service SAS requires account keys—use **User Delegation SAS**) or picking Data Box Disk (35 TB max) for 65 TB.',
      ],
      successCriteria: [
        'RA-GZRS (6 replicas) and post-failover LRS revert are accurate.',
        '70 Cold penalty days, 135 Archive penalty days, and High-priority (<1h) rehydration are exact.',
        'User Delegation SAS, Key Vault Soft Delete + Purge Protection CMK, 700 GB File Sync free space, and 80 TB Azure Data Box are complete.',
      ],
    },
    {
      id: 'az104-ws-03-compute-ha-cicd-container-design',
      title: 'Workshop 3: Compute High Availability, VMSS Rolling Autoscale, App Service Swaps & Serverless Containers',
      chapterId: 'az104-ch-03',
      unitId: AZ104_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'An operations team must modernize four workloads: (1) deploy Bicep templates safely into a shared Resource Group without wiping existing VNets while injecting VM admin passwords securely; (2) calculate surviving VMs for a 12-VM Availability Set (3 Fault Domains, 6 Update Domains) during rack failure vs. planned host patching, and scale a 15-VM Flexible VMSS using 20% Rolling upgrades and bounded autoscale; (3) configure zero-downtime App Service swaps with 15% canary testing while pinning the production SQL string and connecting outbound to a private SQL VM; and (4) host an event-driven microservice scaling to zero from Service Bus plus a private geo-replicated image registry. Draft the compute blueprint.',
      stimulus: 'Shared RG Bicep + secrets | 12-VM AvSet (3 FD / 6 UD) + 15-VM VMSS 20% Rolling | App Service swap + 15% canary + private SQL | KEDA scale-to-0 + Geo-Rep ACR.',
      taskParts: [
        'Specify the safe ARM/Bicep deployment mode, pre-flight preview command, and Key Vault secret reference pattern.',
        'Compute exact surviving VM counts for the 12-VM Availability Set (rack failure vs. host update) and exact per-batch VM count for the 15-VM VMSS Rolling upgrade.',
        'Specify App Service minimum tier, slot-sticky configuration, outbound VNet networking, and exact container services + ACR SKU/RBAC role.',
      ],
      planningFrame: [
        { step: '1. Safe Bicep Deploy', guidance: 'Always run `az deployment group what-if` before deploying in **Incremental** mode (never Complete mode in a shared Resource Group, which deletes existing VNets!). Pass `adminPassword` via `@secure()` referencing **Azure Key Vault** in the parameters file.' },
        { step: '2. AvSet & VMSS Math', guidance: '12 VMs across 3 Fault Domains -> single rack failure affects `ceil(12/3) = 4`, leaving **8 VMs** online. Across 6 Update Domains -> planned maintenance reboots `ceil(12/6) = 2`, leaving **10 VMs** online (use Availability Zones for 99.99% SLA). For the 15-VM Flexible VMSS, 20% Rolling upgrades patch `ceil(15 * 0.20) = 3` VMs per batch gated by health probes, paired with autoscale buffer gaps + Cooldown.' },
        { step: '3. App Service & Containers', guidance: 'Use **Standard** (5 slots) or **Premium** (20 slots + VNet Integration/Zones), mark the production SQL connection string as a **Deployment slot setting** (sticky), route `15%` canary / `85%` prod traffic, and attach **Regional VNet Integration** for outbound SQL VM access. Deploy **ACR Premium** (Geo-Replication + `AcrPull` Managed Identity) with **Azure Container Apps** for KEDA scale-to-zero and revisions.' },
      ],
      sampleOutline: [
        'Safe Declarative IaC Workflow: Deploy Bicep modules using **`Incremental` mode** (never `Complete` mode on a shared Resource Group, which would delete pre-existing VNets) and run **`az deployment group what-if`** in CI/CD before applying. Keep passwords out of Git by marking parameters `@secure()` and referencing **Azure Key Vault** dynamically in the deployment parameters file.',
        'Availability Set & VMSS Rolling Math: In a 12-VM Availability Set with 3 Fault Domains and 6 Update Domains, a single rack failure takes at most `4` VMs offline (leaving **8 VMs** active), while planned host maintenance reboots at most `2` VMs at once (leaving **10 VMs** active; migrate to Availability Zones when a 99.99% SLA is required). On the 15-VM Flexible VMSS, a **20% Rolling upgrade policy** updates exactly **`ceil(15 * 0.20) = 3` VMs per batch** validated by Application Health Extension or Load Balancer probes, while autoscale pairs separated scale-out/scale-in thresholds with a Cooldown window.',
        'App Service Slot Safety & Serverless Containers: Provision an App Service Plan on **Standard** (5 slots) or **Premium v3** (20 slots + Zone Redundancy), check **Deployment slot setting** on the production SQL connection string so it remains pinned during swaps, send `15%` canary traffic to `staging` (`85%` to `production`), and enable **Regional VNet Integration** for outbound calls to the private SQL VM. Store container images in **Azure Container Registry (Premium SKU)** for Geo-Replication, grant **`AcrPull`** via Managed Identity, and run the Service Bus microservice on **Azure Container Apps** for native HTTPS ingress and **KEDA scale-to-zero**.',
      ],
      commonPitfalls: [
        'Selecting `Complete` mode on a shared Resource Group or forgetting to compute `12 - ceil(12/3) = 8` and `12 - ceil(12/6) = 10`.',
        'Enabling App Service Private Endpoint instead of VNet Integration for *outbound* SQL calls, or picking Azure Container Instances instead of Azure Container Apps for KEDA scale-to-zero.',
      ],
      successCriteria: [
        'Incremental mode, `what-if` preview, and Key Vault parameter references are exact.',
        '8 surviving VMs (FD), 10 surviving VMs (UD), and 3 VMs/batch (20% of 15) Rolling upgrade with health probes are verified.',
        'Standard/Premium slots, slot-sticky SQL string, Regional VNet Integration, ACR Premium + `AcrPull`, and Azure Container Apps KEDA are complete.',
      ],
    },
    {
      id: 'az104-ws-04-hub-spoke-network-resilience-design',
      title: 'Workshop 4: Hub-and-Spoke CIDR Subnetting, NSG/UDR/AppGW Security & Monitor/Backup/ASR Composite SLA',
      chapterId: 'az104-ch-04',
      unitId: AZ104_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'An enterprise network architect builds a Hub-and-Spoke topology in `East US`: (1) carve `10.10.0.0/22` into non-overlapping subnets including `AzureBastionSubnet`, `AzureFirewallSubnet`, and an app subnet supporting at least 50 VMs while verifying peering compatibility against Spoke-A (`10.10.3.0/24`) vs. Spoke-B (`10.10.4.0/24`); (2) force Spoke-to-Spoke traffic through the Hub Firewall, enforce independent Subnet/NIC NSG checks, and publish HTTPS `/api/*` and `/shop/*` web pools with OWASP WAF; and (3) calculate the Composite SLA and monthly downtime minutes for a 99.95% Availability Set web tier plus a 99.99% Azure SQL Database, place Backup vs. ASR Recovery Services Vaults correctly, and specify Network Watcher diagnostics for a blocked port. Draft the architecture.',
      stimulus: 'Hub 10.10.0.0/22 (Bastion, Firewall, >=50 VMs) | Peer vs 10.10.3.0/24 & 10.10.4.0/24 | Hub Firewall + AppGW WAF | 99.95% x 99.99% SLA + Backup/ASR Vaults.',
      taskParts: [
        'Calculate exact CIDR prefixes and Azure usable IPs (`2^(32-p) - 5`) for `AzureBastionSubnet`, `AzureFirewallSubnet`, and the 50-VM app subnet, and evaluate peering overlap against `10.10.3.0/24` and `10.10.4.0/24`.',
        'Design Spoke-to-Spoke Hub Firewall routing (UDR + peering flags), explain NSG dual-checkpoint evaluation, and select the exact Layer-7 balancer + WAF mode.',
        'Calculate exact Composite SLA and monthly downtime minutes (`43,200 * (1 - SLA)`), specify Recovery Services Vault region placement for Azure Backup vs. ASR, and name the exact Network Watcher tools for NSG and route triage.',
      ],
      planningFrame: [
        { step: '1. CIDR & Peering Math', guidance: 'Using `2^(32-p) - 5`: `AzureBastionSubnet` >= `/26` (59 usable), `AzureFirewallSubnet` >= `/26` (59 usable), and 50-VM app subnet requires at least `/26` (59 usable, since `/27` = 27 usable). `10.10.0.0/22` spans `10.10.0.0–10.10.3.255`, so peering with `10.10.3.0/24` **FAILS (overlap!)**, while `10.10.4.0/24` **SUCCEEDS**!' },
        { step: '2. Hub Routing, NSG & WAF', guidance: 'Because VNet Peering is non-transitive, attach a **User-Defined Route** (`NextHop: VirtualAppliance` -> Azure Firewall IP) to spoke subnets and enable **Allow Forwarded Traffic** on peerings (plus Gateway Transit on Hub / Use Remote Gateways on Spokes for VPN sharing). Ensure BOTH Subnet and NIC NSGs allow required ports (lowest priority 100–4096 wins). Deploy **Azure Application Gateway WAF_v2** (Prevention mode) for `/api/*` and `/shop/*` Layer-7 routing.' },
        { step: '3. Composite SLA & Vaults', guidance: 'Composite SLA = `0.9995 * 0.9999 = 0.99940005` (**99.94%**); monthly downtime = `43,200 * (1 - 0.9994) = 25.92 minutes`. Place the **Azure Backup** Recovery Services Vault in **`East US`** (same region as VMs, 14d Soft Delete), and place the **Azure Site Recovery (ASR)** Vault in the **target DR region** (e.g., `West US`) with isolated Test Failovers. Use Network Watcher **IP Flow Verify** (NSG rule) and **Next Hop** (effective UDR) to diagnose blocked ports.' },
      ],
      sampleOutline: [
        'Azure 5-IP CIDR Sizing & Peering Validation: Applying Azure’s `2^(32 - prefix) - 5` formula, size `AzureBastionSubnet` at `/26` (`59` usable IPs), `AzureFirewallSubnet` at `/26` (`59` usable IPs), and the 50-VM application subnet at `/26` (`59` usable IPs, because `/27` yields only `27` usable IPs). Because `10.10.0.0/22` covers `10.10.0.0` through `10.10.3.255`, VNet Peering with Spoke-A (`10.10.3.0/24`) is **rejected due to CIDR overlap**, whereas Spoke-B (`10.10.4.0/24`) peers cleanly.',
        'Hub-and-Spoke Routing, Dual NSGs & Layer-7 WAF: Because VNet Peering is non-transitive, attach **User-Defined Routes** (`NextHop: VirtualAppliance -> Hub Firewall IP`) to spoke subnets, enable **Allow Forwarded Traffic** on peerings, and pair Hub `Allow Gateway Transit` with Spoke `Use Remote Gateways` for VPN sharing. Configure both Subnet and NIC NSGs (100–4096, lowest wins; BOTH must Allow), and front `/api/*` and `/shop/*` with **Azure Application Gateway WAF_v2** in Prevention mode for Layer-7 URL routing and OWASP protection.',
        'Composite SLA, Vault Region Placement & Diagnostics: Multiply serial SLAs: `99.95% * 99.99% = 99.94%`, equating to `43,200 * 0.0006 = 25.92` minutes of monthly downtime. Place the **Azure Backup** Recovery Services Vault in the **same region (`East US`)** as the VMs (with 14-day Soft Delete), and place the **Azure Site Recovery (ASR)** Vault in the **target recovery region (`West US`)** verified via non-disruptive Test Failovers. When diagnosing blocked ports, run Network Watcher **IP Flow Verify** to reveal the exact blocking NSG rule and **Next Hop** to verify effective UDR precedence (`Longest Prefix -> UDR > BGP > System`).',
      ],
      commonPitfalls: [
        'Overlooking that `10.10.3.0/24` sits inside `10.10.0.0/22`, or sizing a 50-VM subnet as `/27` instead of `/26`.',
        'Placing the ASR Recovery Services Vault in the primary `East US` region alongside the Azure Backup Vault.',
      ],
      successCriteria: [
        '/26 (59 usable IPs) for Bastion, Firewall, and 50-VM subnet plus `10.10.3.0/24` overlap vs. `10.10.4.0/24` non-overlap are exact.',
        'UDR + Allow Forwarded Traffic, dual Subnet/NIC NSG evaluation, and Application Gateway WAF_v2 are specified.',
        '99.94% Composite SLA (~25.92 min), same-region Backup Vault vs. target-region ASR Vault, and IP Flow Verify + Next Hop are verified.',
      ],
    },
  ];

  const flashcards = [
    { id: 'az104-fc-01', unitId: AZ104_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast Microsoft Entra ID Dynamic Groups, B2B Guest Collaboration, and Administrative Units.', back: 'Dynamic Groups (requiring Entra ID P1/P2) populate members via attribute rules; B2B Guest Collaboration invites external partners with scoped directory visibility; Administrative Units restrict delegated Entra roles strictly to regional or departmental containers.' },
    { id: 'az104-fc-02', unitId: AZ104_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize Azure RBAC built-in roles, additive scope inheritance, NotActions, and Deny assignments.', back: 'Owner manages resources + RBAC; Contributor manages resources without RBAC; Reader views; User Access Admin manages RBAC only. RBAC Allows inherit additively (MG->Sub->RG->Res); NotActions only subtracts from one role, whereas Deny assignments override all Allows.' },
    { id: 'az104-fc-03', unitId: AZ104_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State Management Group nesting limits, Resource Group location rules, and Resource Move constraints.', back: 'Management Groups nest up to 6 levels beneath Tenant Root (excluding root and subscriptions). Resource Groups cannot nest and can hold multi-region resources (RG location stores metadata only). Resource Move changes RG/Sub only (never region) and locks both RGs.' },
    { id: 'az104-fc-04', unitId: AZ104_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare Azure Policy Deny, Audit, Modify, and DeployIfNotExists effects plus Remediation Tasks and Exemptions.', back: 'Deny blocks non-compliant creates/updates; Audit logs non-compliance; Modify edits properties like tags and DeployIfNotExists deploys companion ARM templates via a Managed Identity—both need a Remediation Task for existing resources. Exemptions record Waiver or Mitigated exceptions.' },
    { id: 'az104-fc-05', unitId: AZ104_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast CanNotDelete vs. ReadOnly locks, Resource Tag inheritance, and Cost Management Budgets.', back: 'Locks inherit downward and override even Owners (`ReadOnly` blocks POST operations like Storage `listKeys`, so use `CanNotDelete` on active Storage). Tags (max 50/resource) do NOT auto-inherit—use Azure Policy Modify. Budgets alert only unless wired to Action Group automation.' },
    { id: 'az104-fc-06', unitId: AZ104_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare LRS, ZRS, GRS, RA-GRS, GZRS, and RA-GZRS replica counts and post-failover behavior.', back: 'LRS (3 copies, 1 DC, 11 nines) and ZRS (3 copies, 3 AZs, 12 nines) are single-region; GRS/RA-GRS (6 copies, LRS+LRS) and GZRS/RA-GZRS (6 copies, ZRS+LRS, 16 nines) replicate asynchronously to the paired region. Unplanned failover reverts the account to LRS.' },
    { id: 'az104-fc-07', unitId: AZ104_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State Blob access tier early-deletion windows, Archive rehydration priorities, and WORM immutability.', back: 'Minimum retention days: Hot 0d, Cool 30d, Cold 90d, Archive 180d (prorated penalty if deleted/re-tiered early). Archive is offline and blob-level only; rehydrate via Standard (<=15h) or High (<1h for <10 GB). WORM Time-Based Retention and Legal Hold enforce immutable compliance.' },
    { id: 'az104-fc-08', unitId: AZ104_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Differentiate Account SAS, Service SAS, User Delegation SAS, Stored Access Policies, and Storage CMK.', back: 'User Delegation SAS (Entra-signed, <=7d, Blob/ADLS only) is the most secure SAS; Service SAS (1 service) pairs with Stored Access Policies (max 5/container) for instant revocation; Account SAS spans services. Storage CMK requires Key Vault Soft Delete and Purge Protection.' },
    { id: 'az104-fc-09', unitId: AZ104_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare Azure Files SMB vs. NFS shares, Share Snapshots, and Azure File Sync Cloud Tiering.', back: 'SMB 3.x uses TCP 445 (use VPN/PE if ISP blocks 445); NFS v4.1 requires Premium FileStorage + network restriction. Share Soft Delete restores deleted shares while Share Snapshots (<=200) restore files. File Sync (Windows Server, 1 Cloud EP) uses Cloud Tiering to maintain free disk %.' },
    { id: 'az104-fc-10', unitId: AZ104_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Match AzCopy, Storage Explorer, Azure Import/Export, and Azure Data Box tiers to migration scenarios.', back: 'AzCopy is a high-speed CLI supporting incremental `sync` and direct service-to-service transfers; Storage Explorer provides a cross-platform GUI; Import/Export uses customer SATA drives (export Blob only); Data Box ships Microsoft encrypted appliances (35 TB Disk, 80 TB Box, ~1 PB Heavy).' },
    { id: 'az104-fc-11', unitId: AZ104_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast ARM Incremental vs. Complete deployment modes, Bicep advantages, and What-If validation.', back: 'Incremental mode (default) preserves pre-existing Resource Group resources not in the template; Complete mode DELETES any unlisted resource in the Resource Group. Bicep compiles to ARM JSON with modular syntax and zero state files; `what-if` previews changes safely.' },
    { id: 'az104-fc-12', unitId: AZ104_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State Azure VM Availability SLAs, Availability Set FD/UD math, Deallocated billing, and Encryption at Host.', back: 'SLAs: 1 VM w/ Premium/Ultra = 99.9%, Availability Set (2+ VMs, <=3 FD / <=20 UD, created at VM deploy) = 99.95%, Availability Zones = 99.99%. Surviving VMs = N - ceil(N/Domains). Only `Stopped (deallocated)` halts compute billing; Encryption at Host protects temp & cache disks.' },
    { id: 'az104-fc-13', unitId: AZ104_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Differentiate VMSS Flexible vs. Uniform orchestration, Autoscale Cooldown, and Rolling vs. Automatic upgrades.', back: 'Flexible orchestration allows mixed VM SKUs, Spot+Std, and standard VM APIs; Uniform enforces one identical profile. Autoscale pairs Min/Max bounds and Cooldown to prevent flapping. Rolling upgrades update batches (ceil(N*pct)) gated by health probes, unlike immediate Automatic updates.' },
    { id: 'az104-fc-14', unitId: AZ104_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize App Service Plan slot limits, Slot-Sticky settings, and VNet Integration vs. Private Endpoint.', back: 'Deployment Slots & Autoscale require Standard (5 slots) or Premium (20 slots). Marking an app setting as a Deployment Slot Setting keeps it pinned to that slot during zero-downtime swaps. VNet Integration sends outbound app traffic to a VNet; Private Endpoint restricts inbound traffic.' },
    { id: 'az104-fc-15', unitId: AZ104_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast Azure Container Registry SKUs, Azure Container Instances (ACI), and Azure Container Apps (ACA).', back: 'ACR Premium adds Geo-Replication, Private Link, and CMK (authorize pulls via Managed Identity + AcrPull). ACI runs fast single Container Groups with Azure Files mounts (no autoscale). ACA runs serverless microservices with HTTPS ingress, KEDA scale-to-zero, and revision splitting.' },
    { id: 'az104-fc-16', unitId: AZ104_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the Azure 5-IP subnet formula, dedicated subnet minimum prefixes, and Private DNS auto-registration limits.', back: 'Usable host IPs = 2^(32 - prefix) - 5 (/29=3, /28=11, /27=27, /26=59, /25=123, /24=251). Minimum prefixes: GatewaySubnet /27, AzureBastionSubnet /26, AzureFirewallSubnet /26. A VNet links to many Private DNS Zones for resolution but only 1 for Auto-Registration.' },
    { id: 'az104-fc-17', unitId: AZ104_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain VNet Peering rules, Gateway Transit, Service vs. Private Endpoints, and Azure Route Precedence.', back: 'VNet Peering requires non-overlapping CIDRs and is non-transitive; share a Hub gateway via Hub `Allow Gateway Transit` + Spoke `Use Remote Gateways`. Private Endpoints assign a private VNet IP reachable over VPN (unlike Service Endpoints). Routes pick Longest Prefix, then UDR > BGP > System.' },
    { id: 'az104-fc-18', unitId: AZ104_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize NSG priority and dual-checkpoint evaluation, ASGs, Azure Bastion, and Azure Firewall rule order.', back: 'NSG rules run 100-4096 (lowest wins); Subnet and NIC NSGs evaluate independently so BOTH must Allow (Inbound: Subnet->NIC, Outbound: NIC->Subnet). ASGs group NICs inside 1 VNet. Bastion provides TLS 443 RDP/SSH; Azure Firewall evaluates DNAT -> Network -> Application rules.' },
    { id: 'az104-fc-19', unitId: AZ104_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare Azure Standard Load Balancer, Application Gateway WAF v2, Front Door, and Traffic Manager.', back: 'Standard Load Balancer is regional Layer 4 (TCP/UDP, HA Ports, probes, secure-by-default NSG); Application Gateway WAF v2 is regional Layer 7 (HTTP/HTTPS path/host routing, SSL offload, OWASP WAF); Front Door is global L7 HTTP/WAF; Traffic Manager is global DNS routing.' },
    { id: 'az104-fc-20', unitId: AZ104_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State Azure Monitor retention windows, Network Watcher tools, Backup vs. ASR Vault placement, and Composite SLA.', back: 'Metrics retain 93d, Activity Logs 90d, Log Analytics 30-730d (AMA + DCR + KQL). Network Watcher: IP Flow Verify checks NSGs, Next Hop checks UDRs. Backup Vault sits in the SAME region (14d Soft Delete); ASR Vault sits in the TARGET DR region. Serial SLA = SLA1 * SLA2; downtime = 43,200*(1-SLA).' },
  ];

  const memoryAids = [
    {
      id: 'az104-aid-01',
      unitId: AZ104_UNITS[0].id,
      title: 'D1 Memory Anchor: "AU Scopes Office · MG<=6 · RBAC Adds / Deny Beats All · Modify+Remediation · ReadOnly Breaks listKeys"',
      content: 'Entra: Dynamic Groups (P1/P2), B2B Guests, Admin Units (scoped roles), 30d soft delete. RBAC: Owner (+RBAC) vs Contributor; NotActions != Deny. Policy: Deny/Audit/Modify/DINE (+ Managed ID + Remediation Task). Locks inherit & beat Owner; Tags (50) NEVER auto-inherit; Budgets alert only!',
    },
    {
      id: 'az104-aid-02',
      unitId: AZ104_UNITS[1].id,
      title: 'D2 Memory Anchor: "3(LRS/ZRS) vs 6(GRS/GZRS) · 0/30/90/180 · Failover->LRS · Entra/UD-SAS<=7d · SMB 445 / NFS Prem"',
      content: 'Replicas: LRS/ZRS=3, GRS/GZRS=6 (RA=read 2nd; Unplanned Failover reverts to LRS!). Blob Early-Delete: Hot 0, Cool 30, Cold 90, Archive 180 (offline; Std<=15h / High<1h). Auth: Entra RBAC -> User Delegation SAS (<=7d) -> Service SAS + SAP (<=5). CMK = KV Soft Delete + Purge Protection. File Sync = Win Server + 1 Cloud EP.',
    },
    {
      id: 'az104-aid-03',
      unitId: AZ104_UNITS[2].id,
      title: 'D3 Memory Anchor: "Complete Deletes · 99.9/99.95/99.99 · AvSet=N-ceil(N/D) · Std 5 / Prem 20 Slots · ACA=KEDA 0"',
      content: 'ARM/Bicep: What-If + Incremental (Complete wipes unlisted!). VM: Deallocate stops compute bill; AvSet (<=3 FD/<=20 UD) at creation only; Encryption at Host covers temp disk. VMSS: Flexible + Rolling (+Health) + Cooldown. App Service: Slot-Sticky pins prod DB; VNet Int=Out / Private EP=In. ACR Prem + AcrPull -> ACA!',
    },
    {
      id: 'az104-aid-04',
      unitId: AZ104_UNITS[3].id,
      title: 'D4 Memory Anchor: "2^(32-p)-5 · Longest->UDR>BGP>Sys · Subnet&NIC BOTH · DNAT->Net->App · Backup=Same / ASR=Target"',
      content: 'CIDR: /29=3, /28=11, /27=27, /26=59 (Bastion/FW), /24=251. Peering = Non-Overlap & Non-Transitive (Hub GW Transit). NSG 100-4096 lowest wins (BOTH Subnet+NIC). LB=L4 vs AppGW=L7+WAF. Monitor 93d Metrics / 90d Activity; IP Flow=NSG / Next Hop=UDR. Composite SLA = SLA1*SLA2 (43,200m/mo).',
    },
  ];

  const topicDiagnosticRoutes = AZ104_TOPICS.map((t) => {
    const unit = AZ104_UNITS.find((u) => u.id === t.unitId);
    return {
      topicId: t.id,
      topicLabel: t.label,
      unitId: t.unitId,
      chapterId: `az104-ch-0${unit.number}`,
      itemIds: byTopic(t.id),
      recommendedThreshold: 0.75,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const uIdx = Math.floor(idx / 2.5);
    const ch = chapters[Math.min(uIdx, chapters.length - 1)];
    const startSec = (idx % 2) * 2;
    const secSlice = ch.sections.slice(startSec, startSec + 3);
    const topicIds = AZ104_TOPICS.filter((t) => t.unitId === ch.unitId).slice(startSec, startSec + 3).map((t) => t.id);
    const targetItems = items.filter((it) => topicIds.includes(it.topicId)).slice(0, 15);
    return {
      id: `az104-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${ch.title.replace(/^Chapter \d+: /, '')} — Block ${(idx % 2) + 1}`,
      unitId: ch.unitId,
      chapterId: ch.id,
      estimatedMinutes: 30,
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Complete ${secSlice.map((s) => s.heading).join(' & ')} and score >= 75% on 15 targeted Azure AZ-104 items.`,
    };
  });

  const spacedReviewPlans = AZ104_UNITS.map((u, idx) => ({
    id: `az104-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = AZ104_UNITS.map((u, idx) => ({
    id: `az104-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `az104-diag-0${idx + 1}-${['identities-governance', 'storage-management', 'compute-deployment', 'networking-monitoring'][idx]}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 'az104-ladder-foundation',
      title: 'Ladder 1: Entra ID/RBAC Core, Storage Tiers, VM Basics & VNet Subnet Primitives (50 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 50).map((it) => it.id),
    },
    {
      id: 'az104-ladder-applied',
      title: 'Ladder 2: Policy Remediation, SAS/File Sync, AvSet/VMSS Scaling & NSG/UDR Routing (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 'az104-ladder-mastery',
      title: 'Ladder 3: Multi-Region Failover, Complete-Mode/Swap Edge Cases, Hub-Spoke & Composite SLA (45 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard' || it.difficulty === 'medium').slice(0, 45).map((it) => it.id),
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    const perDomain = [15, 15, 15, 15]; // 60 items per timed AZ-104 form (100 min)
    AZ104_UNITS.forEach((u, uIdx) => {
      const uItems = items.filter((it) => it.domainId === u.id);
      const take = perDomain[uIdx];
      const start = fIdx * 20;
      formItems.push(...uItems.slice(start, start + take));
    });
    return {
      id: `az104-form-${fIdx + 1}`,
      title: `Microsoft Azure Administrator (AZ-104) Timed Practice Form ${fIdx + 1} (60 Items · 100 Min)`,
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

module.exports = { buildAz104StudyLayers };
