'use strict';

// Study layers for Microsoft Azure Fundamentals (AZ-900) Native Learning Library:
// 4 quickReference, 30 glossary, 6 misconceptionRemediationPlaybooks,
// 4 unscored Azure Architecture & Governance workshops, 16 flashcards (back >= 80c),
// 4 memoryAids, 16 topicDiagnosticRoutes, 8 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 timed practiceForms.

const { AZURE_UNITS, TOPIC_SPECS, unitReferences } = require('./azure_fundamentals_blueprint.cjs');

function chId(unitNum) {
  return `az900-ch-${String(unitNum).padStart(2, '0')}`;
}

function unitId(unitNum) {
  return AZURE_UNITS[unitNum - 1].id;
}

function buildAzureStudyLayers(chapters, items) {
  // 1. Quick Reference Cards (4 — 1 per domain)
  const quickReference = [
    {
      id: 'az900-qr-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Cloud Concepts Quick Reference: Shared Responsibility, CapEx/OpEx & IaaS/PaaS/SaaS',
      formulas: [
        'Always Customer Owned (All Models): Information & Data + Devices + Accounts & Identities.',
        'Always Microsoft Owned (All Models): Physical Datacenter + Physical Network + Physical Hosts.',
      ],
      decisionRules: [
        'CapEx = upfront hardware asset purchase; OpEx = pay-as-you-go consumption billing; Serverless = event-driven scale-to-zero.',
        'Control ladder: IaaS (VMs, customer patches OS) -> PaaS (App Service/SQL DB, MS patches OS) -> SaaS (M365, turnkey app).',
      ],
      references: unitReferences(1),
    },
    {
      id: 'az900-qr-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Core Architecture Quick Reference: SLAs, Hierarchy, Compute & VNet Subnets',
      formulas: [
        'Composite SLA = SLA_1 x SLA_2 (e.g., 99.95% x 99.99% = 99.94%); Downtime = 525,600 x (1 - SLA).',
        'Azure VNet Usable IPs = 2^(32 - prefix) - 5 reserved IPs (/24=251, /26=59, /27=27, /28=11, /29=3).',
      ],
      decisionRules: [
        'Scope order: Management Group (<= 6 deep) -> Subscription -> Resource Group (no nesting, multi-region OK) -> Resource.',
        'VPN Gateway = encrypted over public internet; ExpressRoute = private dedicated fiber; ACI = simple container; AKS = K8s.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'az900-qr-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Storage & Entra ID Quick Reference: Redundancy Copies, Blob Tiers & Zero Trust',
      formulas: [
        'Replica Counts: LRS = 3 (1 DC) | ZRS = 3 (3 AZs) | GRS/RA-GRS/GZRS = 6 (3 Primary + 3 Paired Region).',
        'Blob Minimum Retention: Hot = 0d | Cool = 30d | Cold = 90d | Archive = 180d (Offline, requires rehydration).',
      ],
      decisionRules: [
        'Azure Files = SMB/NFS shares; Data Box = 80 TB offline transfer; Entra Domain Services = managed LDAP/Kerberos/GPO.',
        'Zero Trust = Verify Explicitly, Least Privilege, Assume Breach; Defender for Cloud = CSPM/Secure Score; Sentinel = SIEM/SOAR.',
      ],
      references: unitReferences(3),
    },
    {
      id: 'az900-qr-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Governance & Observability Quick Reference: Cost, Locks, IaC & Monitoring',
      formulas: [
        'Savings Benchmarks: 1/3-yr Reservations = up to 72% off PAYG; RI + Azure Hybrid Benefit = up to 80-85% off.',
        'Governance Precedence: Resource Lock (CanNotDelete / ReadOnly) > Azure Policy Deny > RBAC Allow (even Owner!).',
      ],
      decisionRules: [
        'Pricing Calculator = new Azure bill estimate; TCO Calculator = on-prem vs. Azure savings; Tags do NOT auto-inherit.',
        'Advisor = 5-pillar free advice; Service Health = your sub outages; Monitor = Metrics/KQL Logs/Alerts; App Insights = APM.',
      ],
      references: unitReferences(4),
    },
  ];

  // 2. Glossary (30 terms — distributed across all 4 domains)
  const glossarySpecs = [
    [1, 'Shared Responsibility Model', 'Security division defining which cloud layers Microsoft manages versus which layers (Data, Devices, Accounts) always stay with the customer.'],
    [1, 'Capital vs. Operational Expenditure', 'CapEx purchases upfront physical hardware depreciated over years, whereas OpEx pays consumption-based monthly cloud bills.'],
    [1, 'Elasticity', 'Cloud capability that automatically scales compute resources out during traffic spikes and scales back in automatically when demand falls.'],
    [1, 'Vertical vs. Horizontal Scaling', 'Vertical scaling adds CPU or RAM to a single VM (scale up), while horizontal scaling adds parallel VM instances (scale out).'],
    [1, 'Infrastructure as a Service (IaaS)', 'Cloud model renting virtual machines and virtual networks where the customer retains full guest OS and software patching duties.'],
    [1, 'Platform as a Service (PaaS)', 'Cloud model such as Azure App Service or Azure SQL Database where Microsoft manages OS patching and middleware so teams focus on code.'],
    [1, 'Software as a Service (SaaS)', 'Turnkey cloud application such as Microsoft 365 delivered over the internet where customers configure users and own data.'],
    [1, 'Serverless Computing', 'Event-driven execution model (Azure Functions, Logic Apps) that abstracts servers completely and bills strictly per execution.'],
    [2, 'Availability Zone (AZ)', 'Physically separate datacenter within an Azure Region with independent power, cooling, and networking supporting 99.99% VM SLA.'],
    [2, 'Azure Region Pair', 'Two Azure Regions at least 300 miles apart inside the same Geography enabling geo-redundant replication and sequential updates.'],
    [2, 'Management Group', 'Governance container above Azure Subscriptions (up to 6 levels deep) applying inherited Azure Policies and RBAC uniformly.'],
    [2, 'Resource Group', 'Logical lifecycle container where every Azure resource resides in exactly one group; cannot be nested but can hold multi-region resources.'],
    [2, 'Virtual Machine Scale Sets (VMSS)', 'Azure compute service automatically deploying, load balancing, and autoscaling fleets of identical virtual machines.'],
    [2, 'Azure Container Instances (ACI)', 'Serverless PaaS compute launching isolated containers on demand in seconds without managing Kubernetes clusters or VM hosts.'],
    [2, 'Azure ExpressRoute', 'Dedicated private physical fiber link connecting on-premises datacenters into Microsoft Azure while bypassing the public internet.'],
    [2, 'Network Security Group (NSG)', 'Stateful Layer 4 packet filter enforcing inbound and outbound allow/deny rules on Azure VNet subnets or VM network interfaces.'],
    [3, 'Azure Blob Storage', 'Massively scalable object store for unstructured data offering Hot (0d), Cool (30d), Cold (90d), and offline Archive (180d) access tiers.'],
    [3, 'Azure Files', 'Fully managed cloud file share service supporting industry-standard SMB and NFS protocols mountable concurrently across OS platforms.'],
    [3, 'RA-GRS (Read-Access Geo-Redundant)', 'Storage redundancy maintaining 6 copies across paired regions while granting read-only access to the secondary region before failover.'],
    [3, 'Azure Data Box', 'Tamper-resistant physical storage appliance (80 TB usable standard) shipped by Microsoft for offline bulk data migration into Azure.'],
    [3, 'Microsoft Entra ID', 'Cloud-based identity and access management service (formerly Azure AD) providing SSO, MFA, OAuth/SAML auth, and directory governance.'],
    [3, 'Microsoft Entra Domain Services', 'Managed cloud service providing legacy Windows AD domain join, Group Policy, LDAP, and Kerberos/NTLM without self-managed DC VMs.'],
    [3, 'Conditional Access', 'Automated Entra ID if-then policy engine evaluating user risk, location, and device compliance to allow, require MFA, or block access.'],
    [3, 'Microsoft Defender for Cloud', 'Cloud Security Posture Management (CSPM) and workload protection service calculating an organization\'s unified Secure Score.'],
    [3, 'Microsoft Sentinel', 'Cloud-native SIEM and SOAR security analytics platform aggregating multi-cloud logs and automating incident response playbooks.'],
    [4, 'Total Cost of Ownership (TCO) Calculator', 'Financial modeling tool comparing existing on-premises datacenter hardware, power, cooling, and staffing costs against migrating to Azure.'],
    [4, 'Azure Hybrid Benefit', 'Licensing discount letting customers reuse eligible Windows Server and SQL Server Software Assurance licenses in Azure for major savings.'],
    [4, 'Azure Policy', 'Governance service enforcing resource configuration compliance (allowed regions, VM SKUs, mandatory tags) via Audit, Modify, or Deny effects.'],
    [4, 'Resource Locks (CanNotDelete / ReadOnly)', 'Protection guardrails overriding even Subscription Owner RBAC permissions to block accidental deletion or modification of critical resources.'],
    [4, 'Bicep', 'Concise declarative Infrastructure as Code domain-specific language native to Azure that compiles cleanly into standard ARM JSON templates.'],
  ];
  const glossary = glossarySpecs.map(([u, term, definition], idx) => ({
    id: `az900-gl-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(u),
    chapterId: chId(u),
    term,
    definition,
    references: unitReferences(u),
  }));

  // 3. Misconception Remediation Playbooks (6)
  const misconceptionRemediationPlaybooks = [
    {
      id: 'az900-play-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Separating Shared Responsibility Layers & Service Models (IaaS/PaaS/SaaS)',
      misconception: 'Assuming SaaS transfers data governance to Microsoft or that PaaS allows full guest OS kernel patching.',
      diagnosticSignal: 'Missed items in topics 1.1 or 1.4 confusing customer-owned data/identities with Microsoft-managed infrastructure.',
      remediationSteps: [
        'Anchor the two invariant layers: Customer ALWAYS owns Data, Devices, and Accounts; Microsoft ALWAYS owns Physical Datacenter, Network, and Hosts.',
        'Use guest OS patching as the crisp IaaS-vs-PaaS boundary: customer patches OS in IaaS (VMs), Microsoft patches OS in PaaS (App Service/SQL DB).',
        'Verify SaaS scenarios (Microsoft 365) still leave customer responsible for data classification, user provisioning, and MFA enforcement.',
      ],
      targetItemIds: items.filter((i) => i.topicIds.includes('1.1') || i.topicIds.includes('1.4')).slice(0, 6).map((i) => i.id),
      references: unitReferences(1),
    },
    {
      id: 'az900-play-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Mastering Composite SLAs, Availability Zones vs. Sets & VNet 5-IP Math',
      misconception: 'Averaging service SLAs instead of multiplying them, or subtracting 2 instead of 5 Azure reserved IPs in a VNet subnet.',
      diagnosticSignal: 'Errors on topics 2.1, 2.3, or 2.4 involving Composite SLA math, AZ vs. AvSet SLA tiers, or CIDR usable host counts.',
      remediationSteps: [
        'Multiply dependent serial SLAs (SLA_total = SLA_1 x SLA_2) and note that adding serial dependencies always LOWERS composite SLA.',
        'Memorize VM SLA tiers: Single Premium SSD VM = 99.9% (525.6m/yr), Availability Set = 99.95% (262.8m/yr), Availability Zones = 99.99% (52.56m/yr).',
        'Compute Azure VNet subnet usable IPs as 2^(32 - prefix) - 5 (.0 network, .1 gateway, .2/.3 Azure DNS, last broadcast).',
      ],
      targetItemIds: items.filter((i) => i.topicIds.includes('2.1') || i.topicIds.includes('2.4')).slice(0, 6).map((i) => i.id),
      references: unitReferences(2),
    },
    {
      id: 'az900-play-03',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Untangling Azure Resource Hierarchy, Non-Nesting & Hybrid Networking',
      misconception: 'Attempting to nest Resource Groups, restricting Resource Groups to one region, or mixing VPN Gateway with ExpressRoute.',
      diagnosticSignal: 'Missed items in topics 2.2 or 2.4 reversing hierarchy scope order or public-vs-private connectivity.',
      remediationSteps: [
        'Recite the strict 4-tier hierarchy: Management Groups (max 6 deep) -> Subscriptions -> Resource Groups -> Resources.',
        'Check Resource Group invariants: 1 RG per resource, NO nested RGs, multi-region resources ARE allowed inside one RG.',
        'Separate hybrid links: VPN Gateway = encrypted over public internet; ExpressRoute = dedicated private fiber bypassing public internet.',
      ],
      targetItemIds: items.filter((i) => i.topicIds.includes('2.2') || i.topicIds.includes('2.3')).slice(0, 6).map((i) => i.id),
      references: unitReferences(2),
    },
    {
      id: 'az900-play-04',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Distinguishing Storage Redundancy Replicas & Offline Archive Rehydration',
      misconception: 'Assuming GRS allows secondary-region reads without RA-GRS, or expecting instant online reads from Archive tier blobs.',
      diagnosticSignal: 'Missed items in topics 3.1 or 3.2 confusing replica counts, early-deletion days, or offline rehydration delays.',
      remediationSteps: [
        'Group redundancy counts: 3 copies in 1 region (LRS=1 DC, ZRS=3 AZs) vs. 6 copies across paired regions (GRS, RA-GRS, GZRS, RA-GZRS).',
        'Remember only RA-* options expose a readable secondary endpoint prior to regional failover.',
        'Match Blob retention windows: Hot (0d), Cool (30d), Cold (90d), Archive (180d, offline—requires hours-long rehydration to Hot/Cool before reads).',
      ],
      targetItemIds: items.filter((i) => i.topicIds.includes('3.1') || i.topicIds.includes('3.2')).slice(0, 6).map((i) => i.id),
      references: unitReferences(3),
    },
    {
      id: 'az900-play-05',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Clarifying Microsoft Entra ID, Zero Trust, Defender for Cloud & Sentinel',
      misconception: 'Confusing Authentication with Authorization, Entra ID with Domain Services, or Defender for Cloud with Microsoft Sentinel.',
      diagnosticSignal: 'Missed items in topics 3.3 or 3.4 mixing identity roles or cloud security platforms.',
      remediationSteps: [
        'Anchor AuthN ("Who are you?") vs. AuthZ ("What permissions do you hold?"); require 2+ distinct factor types for valid MFA.',
        'Use Entra Domain Services for legacy LDAP/Kerberos/GPOs, Entra External ID for B2B/B2C guests, and Conditional Access for live if-then sign-in rules.',
        'Distinguish Defender for Cloud (CSPM/Secure Score posture) from Microsoft Sentinel (enterprise SIEM + automated SOAR playbooks).',
      ],
      targetItemIds: items.filter((i) => i.topicIds.includes('3.3') || i.topicIds.includes('3.4')).slice(0, 6).map((i) => i.id),
      references: unitReferences(3),
    },
    {
      id: 'az900-play-06',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Separating Pricing vs. TCO, RBAC vs. Policy vs. Locks & Advisor vs. Monitor',
      misconception: 'Assuming tags inherit from Resource Groups, Owner RBAC bypasses Resource Locks, or Advisor queries KQL logs.',
      diagnosticSignal: 'Missed items across Domain 4 confusing cost calculators, governance precedence, or observability tools.',
      remediationSteps: [
        'Pricing Calculator estimates NEW Azure builds; TCO Calculator compares existing ON-PREMISES datacenter spend vs. Azure; tags do NOT auto-inherit.',
        'Lock precedence: CanNotDelete/ReadOnly Resource Locks block even Subscription Owners; Azure Policy Deny overrides RBAC Allow.',
        'Observability map: Advisor = 5-pillar advice; Service Health = your subscription outages; Monitor = Metrics/KQL Logs/Alerts; App Insights = code APM.',
      ],
      targetItemIds: items.filter((i) => i.domainId === unitId(4)).slice(0, 6).map((i) => i.id),
      references: unitReferences(4),
    },
  ];

  // 4. Unscored Azure Architecture & Governance Workshops (4 — 100% unique frames/criteria/outlines)
  const constructedResponseWorkshops = [
    {
      id: 'az900-ws-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Workshop 1: Shared Responsibility & Entra ID Zero-Trust Audit',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 25,
      prompt: 'A mid-size financial services firm runs a hybrid environment combining Microsoft 365 (SaaS), an Azure App Service client portal (PaaS), three lifted Windows Server Virtual Machines (IaaS), and an on-premises compliance archive. Recent audit findings cited unpatched IaaS guest OS images, weak password-only logins from unmanaged contractor laptops, and unclear accountability for encrypting customer documents.',
      taskParts: [
        '(a) Partition exact Microsoft versus Customer responsibilities across the firm\'s IaaS VMs, PaaS App Service, and SaaS Microsoft 365 layers',
        '(b) Design a Zero Trust remediation plan leveraging Microsoft Entra ID, MFA, Conditional Access, and Defender for Cloud Secure Score',
        '(c) Map Defense-in-Depth controls across Identity, Network (NSG/ExpressRoute), Compute, and Data encryption layers',
      ],
      planningFrame: [
        'Responsibility Audit: Customer owns Data, Devices, and Accounts everywhere; Customer patches IaaS VM OS while Microsoft patches PaaS App Service & SaaS M365 OS/hosts',
        'Zero Trust Controls: Enforce Entra ID MFA + Conditional Access requiring Intune-compliant devices for contractors; track posture improvements via Defender for Cloud Secure Score',
        'Defense-in-Depth Stack: Entra ID + Least Privilege RBAC (Identity) -> NSGs + ExpressRoute private link (Network) -> VM patch automation (Compute) -> Storage/SQL encryption (Data)',
      ],
      successCriteria: [
        'Correctly places Information/Data, Devices, and Accounts under Customer ownership across IaaS, PaaS, and SaaS',
        'Explicitly applies all three Zero Trust pillars (Verify Explicitly, Least Privilege Access, Assume Breach) with Conditional Access signals',
        'Assigns guest OS patching strictly to the Customer for IaaS VMs and to Microsoft for PaaS App Service and SaaS M365',
      ],
      sampleOutline: [
        '1. Shared Responsibility Partition: Assign Data classification, endpoint security, and Entra ID governance to the firm across all three clouds; transfer OS patching to Microsoft for App Service and M365 while automating OS updates on the three IaaS VMs.',
        '2. Entra ID Zero-Trust Hardening: Mandate phishing-resistant MFA and Conditional Access rules blocking unmanaged contractor laptops; enable Microsoft Defender for Cloud to raise Secure Score.',
        '3. Layered Defense-in-Depth: Protect hybrid traffic over private ExpressRoute + NSGs, harden VM endpoints, encrypt data at rest/in transit, and stream security telemetry into Microsoft Sentinel.',
      ],
      commonPitfalls: [
        'Claiming Microsoft is responsible for encrypting or classifying sensitive customer files stored inside Microsoft 365',
        'Treating corporate office VPN IP addresses as implicitly trusted without MFA under a Zero Trust model',
        'Assigning OS kernel patching on Azure App Service (PaaS) to the customer\'s operations team',
      ],
      references: unitReferences(1),
    },
    {
      id: 'az900-ws-02',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Workshop 2: Azure Governance Hierarchy: Policy, RBAC & Resource Locks Plan',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 25,
      prompt: 'An enterprise expanding to 14 Azure subscriptions across Engineering, Finance, and Marketing experienced two costly incidents: a junior engineer deployed four GPU VMs in an unapproved non-EU region, and a Subscription Owner accidentally deleted a shared production Virtual Network Resource Group during cleanup.',
      taskParts: [
        '(a) Architect a Management Group -> Subscription -> Resource Group hierarchy enforcing clean scope inheritance within Azure\'s 6-level limit',
        '(b) Separate RBAC role assignments from Azure Policy Initiatives to prevent unauthorized regions, unapproved VM SKUs, and missing CostCenter tags',
        '(c) Deploy CanNotDelete versus ReadOnly Resource Locks and document exact Lock > Policy Deny > RBAC Allow precedence rules',
      ],
      planningFrame: [
        'Scope Tree: Tenant Root -> Enterprise MG -> Production MG / Non-Prod MG -> 14 department Subscriptions -> single-lifecycle non-nested Resource Groups',
        'Guardrail Split: RBAC assigns Least Privilege Contributor/Reader roles to users; Azure Policy Initiative enforces EU Allowed Locations, Allowed VM SKUs, and Inherit-Tag Modify rules',
        'Lock Protection: Apply CanNotDelete Lock on shared networking RG (allows subnet edits, blocks accidental deletion even by Subscription Owners) and ReadOnly Lock on immutable audit archives',
      ],
      successCriteria: [
        'Places Management Groups above Subscriptions and respects non-nesting and multi-region Resource Group rules',
        'Cleanly distinguishes RBAC (who can act) from Azure Policy (what resource configurations are allowed) and remembers tags do not auto-inherit without Policy',
        'Demonstrates that Resource Locks override Owner RBAC permissions until explicitly removed by an authorized administrator',
      ],
      sampleOutline: [
        '1. Management Group Design: Group the 14 subscriptions under Production and Sandbox Management Groups beneath the Tenant Root Group so policies inherit automatically.',
        '2. Policy vs. RBAC Enforcement: Replace broad Owner rights with Least Privilege Contributor/Reader RBAC; assign an Azure Policy Initiative denying non-EU deployments and unapproved GPU SKUs while enforcing CostCenter tags.',
        '3. Resource Lock Guardrails: Attach a CanNotDelete lock to the shared production VNet Resource Group so engineers can add subnets while blocking accidental deletion even by Owners.',
      ],
      commonPitfalls: [
        'Attempting to nest sub-Resource Groups inside a parent Production Resource Group',
        'Trying to restrict allowed geographic deployment regions solely via RBAC Contributor permissions instead of Azure Policy',
        'Assuming a Subscription Owner can delete a CanNotDelete-locked networking Resource Group without first removing the lock',
      ],
      references: unitReferences(4),
    },
    {
      id: 'az900-ws-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Workshop 3: Storage Redundancy & Tier Cost Optimization Estimator',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 25,
      prompt: 'A biotech startup stores 100 TB of genomic data across Azure: 20 TB of active lab uploads accessed daily, 30 TB of quarterly review reports kept 120+ days with instant online reads required, and 50 TB of seven-year regulatory archives rarely accessed. Leadership also wants to cut $3,000/month in steady-state Windows Server VM bills and protect critical genomic storage against a regional hurricane with read access in the paired region.',
      taskParts: [
        '(a) Map each dataset (20 TB, 30 TB, 50 TB) to the optimal Azure Blob Access Tier respecting 0/30/90/180-day early-deletion minimums and rehydration trade-offs',
        '(b) Select the exact Azure Storage redundancy model (LRS, ZRS, GRS, RA-GRS, or RA-GZRS) for active genomic data versus reproducible scratch workloads',
        '(c) Estimate compute savings combining 3-year Azure Reservations (up to 72%) and Azure Hybrid Benefit (up to 80-85%) plus Pricing vs. TCO Calculator usage',
      ],
      planningFrame: [
        'Blob Tiering: 20 TB active -> Hot (0d min); 30 TB quarterly 120d+ online -> Cold (90d min, instant online read) or Cool (30d); 50 TB 7-yr audit -> Archive (180d min, offline rehydration OK)',
        'Redundancy Selection: Critical genomic records -> RA-GRS or RA-GZRS (6 replicas across paired region + secondary read endpoint); disposable dev scratch -> LRS (3 local copies, lowest cost)',
        'Compute Discount Math: $3,000/mo PAYG Windows VMs -> ~$840/mo with 72% 3-yr RI ($25,920/yr saved) or ~$600/mo at 80% combined RI + Azure Hybrid Benefit ($28,800/yr saved)',
      ],
      successCriteria: [
        'Assigns Hot, Cool/Cold, and Archive tiers accurately while accounting for early-deletion proration windows and Archive offline rehydration latency',
        'Chooses RA-GRS or RA-GZRS specifically because secondary-region reads are required prior to failover (unlike standard GRS)',
        'Separates Pricing Calculator (estimating new Azure architecture) from TCO Calculator (on-prem vs. Azure comparison) and verifies RI/AHB discount math',
      ],
      sampleOutline: [
        '1. Storage Tiering Plan: Keep 20 TB active files in Hot, move 30 TB quarterly 120-day reports to Cold (90-day minimum, instant online access), and transition 50 TB 7-year archives to Archive (180-day minimum, rehydrate on audit).',
        '2. Redundancy Strategy: Protect critical genomic data with RA-GZRS (3 AZs primary + 3 paired secondary with read access) and downgrade non-critical test data to LRS to save costs.',
        '3. Compute Savings Forecast: Model the optimized architecture in the Azure Pricing Calculator and apply 3-year Reservations plus Azure Hybrid Benefit to cut $3,000/month Windows VM spend by up to 80% (~$28,800/year saved).',
      ],
      commonPitfalls: [
        'Placing 30 TB of quarterly online reports into Archive tier when immediate online read access is required',
        'Selecting standard GRS instead of RA-GRS when analytics teams must read from the paired secondary region before failover',
        'Using the Azure Pricing Calculator instead of the TCO Calculator to model on-premises electricity and datacenter cooling savings',
      ],
      references: unitReferences(3),
    },
    {
      id: 'az900-ws-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Workshop 4: Azure Monitor, Advisor & Service Health Incident Runbook',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 25,
      prompt: 'An e-commerce team runs a two-tier Azure App Service (99.95% SLA) + Azure SQL Database (99.99% SLA) storefront in East US backed by Bicep IaC templates. Customers suddenly report 8-second checkout timeouts while finance flags rising idle VM costs in an adjacent analytics subscription.',
      taskParts: [
        '(a) Compute the storefront\'s Composite SLA and annual downtime budget, and design a triage workflow separating Azure Status, Service Health, Resource Health, and Application Insights',
        '(b) Configure Azure Monitor Metrics, Log Analytics KQL queries, and automated Action Group Alerts to isolate the 8-second checkout bottleneck',
        '(c) Establish a weekly FinOps & reliability review using Azure Advisor\'s five pillars and repeatable Bicep IaC + Azure Cloud Shell deployments',
      ],
      planningFrame: [
        'Composite SLA & Health Triage: 99.95% x 99.99% = 99.94% (~315.4 min/yr); check Service Health for East US subscription incidents -> Resource Health for specific SQL/App instance -> App Insights for 8s code/SQL trace',
        'Monitor Telemetry Pipeline: Collect App Service CPU/HTTP 5xx Metrics + Log Analytics KQL slow-query logs -> trigger Azure Monitor Alert Action Groups (SMS/Webhook/Runbook) when p95 latency > 2s',
        'Proactive Advisor & IaC Loop: Review Azure Advisor Cost/Performance/Reliability/Security/OpEx recommendations weekly to rightsize idle analytics VMs; commit config updates via idempotent Bicep templates',
      ],
      successCriteria: [
        'Correctly calculates 0.9995 x 0.9999 = 99.94% composite SLA rather than averaging the two SLAs',
        'Routes regional outages to Service Health, single-instance checks to Resource Health, and 8-second code/query tracing to Application Insights inside Azure Monitor',
        'Uses Azure Advisor for proactive five-pillar right-sizing and declarative Bicep templates (compiled to ARM JSON) for repeatable remediations',
      ],
      sampleOutline: [
        '1. SLA & Rapid Triage: Confirm 99.94% composite SLA; inspect Azure Service Health for East US platform advisories, verify Resource Health on the SQL DB, and open Application Insights to trace the exact slow checkout dependency.',
        '2. Alerting & KQL Diagnostics: Query Log Analytics with KQL for failing checkout transactions and configure Azure Monitor metric alerts wired to an on-call Action Group.',
        '3. Continuous Optimization & IaC: Use Azure Advisor\'s Cost and Performance pillars to shut down idle analytics VMs and deploy tuned autoscaling rules idempotently via Bicep in Azure Cloud Shell.',
      ],
      commonPitfalls: [
        'Checking only the global Azure Status web page instead of subscription-scoped Azure Service Health and Resource Health',
        'Using Azure Advisor to trace real-time HTTP checkout timeouts instead of Application Insights',
        'Averaging 99.95% and 99.99% to claim a 99.97% composite SLA instead of multiplying dependent serial SLAs',
      ],
      references: unitReferences(4),
    },
  ];

  // 5. Flashcards (16 — 1 per topic, every back >= 80c)
  const flashcardSpecs = [
    [1, 'Which layers remain Customer-owned versus Microsoft-owned across EVERY cloud model (IaaS, PaaS, SaaS)?', 'Customer ALWAYS owns Information & Data, Devices (mobile/PCs), and Accounts & Identities; Microsoft ALWAYS owns Physical Datacenters, Physical Network, and Physical Hosts.'],
    [1, 'Contrast Capital Expenditure (CapEx) with Operational Expenditure (OpEx) and explain Serverless billing.', 'CapEx buys upfront physical hardware depreciated over years, whereas OpEx pays consumption-based monthly cloud bills; Serverless (Azure Functions) scales to zero and bills strictly per execution.'],
    [1, 'Distinguish Vertical Scaling, Horizontal Scaling, and Elasticity in Microsoft Azure.', 'Vertical Scaling adds CPU/RAM to one VM (scale up), Horizontal Scaling adds parallel VM instances (scale out), and Elasticity automates scaling out and back in dynamically with load.'],
    [1, 'Give an Azure service example for IaaS, PaaS, and SaaS and state who patches the OS in each.', 'IaaS = Azure Virtual Machines (Customer patches guest OS); PaaS = Azure App Service & Azure SQL DB (Microsoft patches OS); SaaS = Microsoft 365 (Microsoft manages full app stack).'],
    [2, 'How do Availability Zones differ from Region Pairs, and what VM SLA does each availability tier deliver?', 'Availability Zones are 3+ separate datacenters inside one region (99.99% VM SLA vs. 99.95% Availability Set, 99.9% single Premium VM), while Region Pairs span 300+ miles for cross-region disaster recovery.'],
    [2, 'List Azure\'s four-tier resource hierarchy and state three strict rules governing Resource Groups.', 'Management Groups (max 6 deep) -> Subscriptions -> Resource Groups -> Resources. Every resource lives in exactly ONE Resource Group, Resource Groups CANNOT be nested, and one RG can hold multi-region resources.'],
    [2, 'When should an architect choose Azure Virtual Machines, VM Scale Sets, ACI, AKS, or Azure Virtual Desktop?', 'Use VMs for custom OS control, VMSS for autoscaling identical VM fleets, ACI for simple serverless containers, AKS for full Kubernetes orchestration, and AVD for multi-session cloud Windows desktops.'],
    [2, 'How many IP addresses does Azure reserve in every VNet subnet, and how does VPN Gateway differ from ExpressRoute?', 'Azure reserves 5 IPs per subnet (.0, .1, .2, .3, broadcast), leaving 251 usable in /24 and 11 in /28. VPN Gateway encrypts over public internet, while ExpressRoute uses private dedicated fiber bypassing public internet.'],
    [3, 'List the four Azure Blob Access Tiers with minimum retention days and explain the Archive tier caveat.', 'Hot (0 days), Cool (30 days), Cold (90 days), and Archive (180 days, lowest $/GB). Archive is an offline tier requiring hours-long rehydration to Hot or Cool before data can be read.'],
    [3, 'Compare LRS, ZRS, GRS, and RA-GRS replica counts, and match AzCopy vs. Azure Data Box.', 'LRS keeps 3 copies in 1 datacenter, ZRS keeps 3 copies across 3 AZs, and GRS/RA-GRS keep 6 copies across paired regions (only RA-GRS allows secondary reads). AzCopy = online CLI; Data Box = 80 TB offline appliance.'],
    [3, 'Contrast Authentication vs. Authorization, and explain Microsoft Entra Domain Services vs. Entra External ID.', 'Authentication verifies WHO a user is (e.g., MFA) while Authorization governs WHAT resources they access (RBAC). Entra Domain Services supplies legacy LDAP/Kerberos/GPOs, whereas External ID manages B2B/B2C guests.'],
    [3, 'State the three Zero Trust principles and contrast Microsoft Defender for Cloud with Microsoft Sentinel.', 'Zero Trust rests on Verify Explicitly, Use Least Privilege Access, and Assume Breach. Defender for Cloud provides CSPM and Secure Score posture checks, whereas Microsoft Sentinel is a cloud-native SIEM + SOAR platform.'],
    [4, 'Contrast the Azure Pricing Calculator vs. TCO Calculator, and explain Tag inheritance plus RI + Hybrid Benefit savings.', 'Pricing Calculator estimates new Azure deployments while TCO Calculator compares on-premises datacenter costs against Azure. Resource Tags do NOT auto-inherit; 1/3-yr Reservations save up to 72% and + Hybrid Benefit up to 80-85%.'],
    [4, 'Compare RBAC, Azure Policy, and Resource Locks, and state what happens if an Owner deletes a locked resource.', 'RBAC controls user actions, Azure Policy enforces resource configuration rules, and Resource Locks (CanNotDelete/ReadOnly) block accidental deletion/edits—overriding even Subscription Owners until removed.'],
    [4, 'Compare Azure Cloud Shell, ARM Templates, Bicep, and Azure Arc.', 'Cloud Shell is a browser-hosted pre-auth CLI/PowerShell terminal; ARM Templates (JSON) and Bicep (concise DSL compiling to ARM) deliver declarative idempotent IaC; Azure Arc extends ARM governance to hybrid/multi-cloud servers.'],
    [4, 'Differentiate Azure Advisor, Azure Status, Service Health, Resource Health, Azure Monitor, and Application Insights.', 'Advisor gives free 5-pillar advice; Status is global outage status; Service Health tracks outages affecting YOUR subscriptions; Resource Health checks 1 instance; Monitor collects Metrics/KQL Logs/Alerts; App Insights traces app code (APM).'],
  ];
  const flashcards = flashcardSpecs.map(([u, front, back], idx) => ({
    id: `az900-fc-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(u),
    chapterId: chId(u),
    topicId: TOPIC_SPECS[idx].id,
    front,
    back,
    references: unitReferences(u),
  }));

  // 6. Memory Aids (4 — 1 per domain)
  const memoryAids = [
    {
      id: 'az900-ma-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Shared Responsibility & Scaling Direction Mnemonic',
      mnemonic: 'DDA Stays Customer; Vertical Grows Up, Horizontal Scales Out, Elasticity Automates',
      explanation: 'Data, Devices, and Accounts ALWAYS stay with the Customer across IaaS/PaaS/SaaS; Vertical = bigger VM (CPU/RAM), Horizontal = more VMs, Elasticity = automatic scale-out and scale-in.',
      references: unitReferences(1),
    },
    {
      id: 'az900-ma-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Azure Scope Hierarchy, VM SLAs & 5-IP Subnet Cue',
      mnemonic: 'M-S-R-R Flows Down; Subtract 5 IPs Per Subnet; Multiply Serial SLAs',
      explanation: 'Management Groups -> Subscriptions -> Resource Groups (no nesting) -> Resources; Azure reserves 5 IPs per subnet (/24=251, /28=11); single VM 99.9% < AvSet 99.95% < AZ 99.99%.',
      references: unitReferences(2),
    },
    {
      id: 'az900-ma-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Blob Retention Windows & Zero Trust Pillar Cue',
      mnemonic: '0-30-90-180 Cools Blobs Offline; Verify, Least-Privilege, Assume Breach',
      explanation: 'Hot (0d), Cool (30d), Cold (90d), Archive (180d, offline rehydration); LRS/ZRS = 3 copies vs. GRS/RA-GRS/GZRS = 6 copies; Zero Trust never trusts a network perimeter implicitly.',
      references: unitReferences(3),
    },
    {
      id: 'az900-ma-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Governance Precedence & Observability Selector Cue',
      mnemonic: 'Locks Beat Owners; Advisor Advises, Service Health Alerts Subs, Monitor Collects',
      explanation: 'CanNotDelete/ReadOnly Resource Locks override even Subscription Owners and Policy Deny overrides RBAC Allow; Advisor = 5-pillar advice, Service Health = sub outages, Monitor/App Insights = logs/metrics/APM.',
      references: unitReferences(4),
    },
  ];

  // 7. Topic Diagnostic Routes (16 — 1 per topic)
  const topicDiagnosticRoutes = TOPIC_SPECS.map((t) => {
    const u = t.unit;
    const ch = chapters[u - 1];
    const sec = ch.sections[t.sec];
    const relatedItems = items.filter((it) => it.topicIds.includes(t.id)).map((it) => it.id);
    return {
      id: `az900-route-${t.id.replace('.', '-')}`,
      topicId: t.id,
      domainId: unitId(u),
      chapterId: ch.id,
      sectionId: sec.id,
      title: `Topic ${t.id}: ${t.label}`,
      itemIds: relatedItems,
      recommendedCheckId: ch.knowledgeChecks[t.sec].id,
      references: unitReferences(u),
    };
  });

  // 8. Study Session Plans (8 — 2 per domain)
  const studySessionPlans = [
    { id: 'az900-sess-01', title: 'Session 1: Shared Responsibility, Cloud Models & CapEx/OpEx', domainIds: [unitId(1)], chapterIds: [chId(1)], durationMinutes: 35, itemIds: items.slice(0, 30).map((i) => i.id) },
    { id: 'az900-sess-02', title: 'Session 2: Cloud Benefits, Elasticity & IaaS/PaaS/SaaS', domainIds: [unitId(1)], chapterIds: [chId(1)], durationMinutes: 35, itemIds: items.slice(30, 60).map((i) => i.id) },
    { id: 'az900-sess-03', title: 'Session 3: Regions, AZs, Region Pairs & Resource Hierarchy', domainIds: [unitId(2)], chapterIds: [chId(2)], durationMinutes: 35, itemIds: items.slice(60, 84).map((i) => i.id) },
    { id: 'az900-sess-04', title: 'Session 4: Azure Compute (VMs/VMSS/ACI/AKS/AVD) & Networking', domainIds: [unitId(2)], chapterIds: [chId(2)], durationMinutes: 35, itemIds: items.slice(84, 105).map((i) => i.id) },
    { id: 'az900-sess-05', title: 'Session 5: Azure Storage Services, Tiers, Redundancy & Migration', domainIds: [unitId(3)], chapterIds: [chId(3)], durationMinutes: 35, itemIds: items.slice(105, 128).map((i) => i.id) },
    { id: 'az900-sess-06', title: 'Session 6: Microsoft Entra ID, Zero Trust, Defender & Sentinel', domainIds: [unitId(3)], chapterIds: [chId(3)], durationMinutes: 35, itemIds: items.slice(128, 150).map((i) => i.id) },
    { id: 'az900-sess-07', title: 'Session 7: Cost Management, Calculators, Policy, RBAC & Locks', domainIds: [unitId(4)], chapterIds: [chId(4)], durationMinutes: 40, itemIds: items.slice(150, 186).map((i) => i.id) },
    { id: 'az900-sess-08', title: 'Session 8: ARM/Bicep IaC, Azure Arc, Advisor, Service Health & Monitor', domainIds: [unitId(4)], chapterIds: [chId(4)], durationMinutes: 40, itemIds: items.slice(186, 220).map((i) => i.id) },
  ];

  // 9. Spaced Review Plans (4 — 1 per domain)
  const spacedReviewPlans = AZURE_UNITS.map((u, idx) => ({
    id: `az900-spaced-0${idx + 1}`,
    domainId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review: ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.domainId === u.id).map((f) => f.id),
    checkIds: chapters[idx].knowledgeChecks.map((k) => k.id),
  }));

  // 10. Unit Review Routes (4 — 1 per domain)
  const unitReviewRoutes = AZURE_UNITS.map((u, idx) => ({
    id: `az900-unit-route-0${idx + 1}`,
    domainId: u.id,
    chapterId: chapters[idx].id,
    title: `Complete ${u.shortLabel} Mastery Route`,
    sectionIds: chapters[idx].sections.map((s) => s.id),
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    workshopId: constructedResponseWorkshops[idx === 0 ? 0 : idx === 1 ? 1 : idx === 2 ? 2 : 3].id,
    itemIds: items.filter((i) => i.domainId === u.id).map((i) => i.id),
  }));

  // 11. Review Ladders (3)
  const reviewLadders = [
    {
      id: 'az900-ladder-01',
      title: 'Tier 1 — Core Cloud Concepts, Service Types & Azure Terminology Recall',
      difficultyFilter: 'foundational',
      itemIds: items.filter((i) => i.difficulty === 'foundational').map((i) => i.id),
    },
    {
      id: 'az900-ladder-02',
      title: 'Tier 2 — Applied Composite SLA, VNet CIDR, Storage Redundancy & Entra ID Controls',
      difficultyFilter: 'intermediate',
      itemIds: items.filter((i) => i.difficulty === 'intermediate').map((i) => i.id),
    },
    {
      id: 'az900-ladder-03',
      title: 'Tier 3 — Enterprise Governance Precedence, Multi-Tier FinOps & Hybrid Architecture Synthesis',
      difficultyFilter: 'advanced',
      itemIds: items.filter((i) => i.difficulty === 'advanced').map((i) => i.id),
    },
  ];

  // 12. Timed Practice Forms (3 — mirroring AZ-900 45-min / ~50-60 item exam format)
  const practiceForms = [
    {
      id: 'az900-form-01',
      title: 'Timed AZ-900 Practice Form A (60 Domain-Weighted Items — 45 min)',
      timedMinutes: 45,
      officialExam: false,
      itemIds: [
        ...items.slice(0, 16),
        ...items.slice(60, 72),
        ...items.slice(105, 117),
        ...items.slice(150, 170),
      ].map((i) => i.id),
    },
    {
      id: 'az900-form-02',
      title: 'Timed AZ-900 Practice Form B (60 Domain-Weighted Items — 45 min)',
      timedMinutes: 45,
      officialExam: false,
      itemIds: [
        ...items.slice(16, 32),
        ...items.slice(72, 84),
        ...items.slice(117, 129),
        ...items.slice(170, 190),
      ].map((i) => i.id),
    },
    {
      id: 'az900-form-03',
      title: 'Timed AZ-900 Comprehensive Mixed Capstone (100 Items — 75 min)',
      timedMinutes: 75,
      officialExam: false,
      itemIds: [
        ...items.slice(32, 60),
        ...items.slice(84, 105),
        ...items.slice(129, 150),
        ...items.slice(190, 220),
      ].map((i) => i.id),
    },
  ];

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

module.exports = { buildAzureStudyLayers };
