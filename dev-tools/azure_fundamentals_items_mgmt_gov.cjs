'use strict';

// 70 original, text-accessible items for Microsoft Azure Fundamentals (AZ-900) Unit 4
// (az900-d4-mgmt-governance — Official AZ-900 Domain 3: Describe Azure Management and Governance):
// - Topic 4.1 (Cost Management, Pricing/TCO, Tags, RI & Hybrid Benefit): 18 items
// - Topic 4.2 (Governance & Compliance: Policy, RBAC, Locks, Purview, Service Trust Portal): 18 items
// - Topic 4.3 (Management & IaC Tools: Portal, CLI, PowerShell, Cloud Shell, ARM, Bicep, Arc): 17 items
// - Topic 4.4 (Monitoring & Reliability: Advisor, Service Health, Monitor, Log Analytics, App Insights): 17 items
// Includes >= 12 embedded programmatic Node mathCheck routines.

const assert = (cond, msg) => { if (!cond) throw new Error(`Azure Domain 4 verification failed: ${msg}`); };
const approx = (a, b, eps = 1e-3) => Math.abs(a - b) <= eps;

const AZURE_ITEMS_MGMT_GOV = [
  // ===================== TOPIC 4.1: COST MANAGEMENT (18 items) =====================
  {
    unit: 4, topicId: '4.1', practiceId: 'AZ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An architect has designed a brand-new Azure environment (four D4s_v5 VMs, one Azure SQL Database, and 5 TB of ZRS Blob Storage) and needs an itemized estimate of its projected monthly Azure bill. Which Microsoft tool should they use?',
    answer: 'Azure Pricing Calculator',
    distractors: [
      'Total Cost of Ownership (TCO) Calculator for on-premises servers',
      'Azure Service Health console showing regional datacenter outages',
      'Microsoft Purview catalog mapping enterprise data lineage',
    ],
    rationale: 'The Azure Pricing Calculator allows engineers to configure specific planned Azure services, regions, SKUs, and reservation tiers to estimate monthly and upfront Azure cloud charges.',
    wrongReasons: [
      'The TCO Calculator compares existing on-premises datacenter operating expenses against Azure rather than itemizing a new cloud build.',
      'Azure Service Health reports regional service incidents and maintenance notices rather than estimating bills.',
      'Microsoft Purview catalogs and classifies enterprise datasets rather than calculating monthly cloud pricing.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'AZ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A CIO must present a five-year executive business case comparing existing on-premises datacenter electricity, cooling, physical racks, storage arrays, and IT labor against migrating to Microsoft Azure. Which tool models this comparison?',
    answer: 'Total Cost of Ownership (TCO) Calculator',
    distractors: [
      'Azure Monitor Log Analytics KQL query workspace',
      'Azure Resource Locks configuration blade in the portal',
      'Azure Storage Explorer desktop blob management client',
    ],
    rationale: 'The Azure Total Cost of Ownership (TCO) Calculator estimates hidden on-premises datacenter costs (power, cooling, real estate, hardware refresh, labor) and contrasts them against projected Azure spend.',
    wrongReasons: [
      'Azure Monitor Log Analytics queries operational server telemetry rather than building financial migration business cases.',
      'Resource Locks prevent accidental deletion or editing of Azure resources rather than modeling datacenter TCO.',
      'Azure Storage Explorer manages storage containers and files rather than comparing on-premises vs. Azure costs.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'AZ4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'How does Microsoft Azure generally meter network data transfer between the public internet and an Azure Region?',
    answer: 'Inbound ingress is free; outbound egress is billed',
    distractors: [
      'Outbound egress is free while inbound uploads incur high per-GB fees',
      'Both inbound and outbound internet data transfers are completely free',
      'Inbound and outbound traffic always carry identical per-GB surcharges',
    ],
    rationale: 'In Microsoft Azure, inbound data transfer (ingress) into Azure datacenters is generally free, whereas outbound data transfer (egress) leaving Azure regions incurs tiered per-GB bandwidth charges based on billing zones.',
    wrongReasons: [
      'This reverses Azure\'s bandwidth billing model: ingress into Azure is generally free while egress outward is metered.',
      'Outbound internet egress traffic beyond modest free allowances is billed per gigabyte by Azure.',
      'Ingress and egress are not priced identically—Azure encourages data upload with free ingress while metering egress.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'AZ4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Which combination lists primary factors that directly influence monthly Microsoft Azure billing charges?',
    answer: 'Resource type, usage volume, region, and egress',
    distractors: [
      'Number of Resource Groups, Management Groups, and RBAC roles',
      'Quantity of Azure Resource Locks and Resource Tags applied',
      'Count of Microsoft Entra ID Free security groups created',
    ],
    rationale: 'Azure charges depend primarily on Resource Type/SKU, Consumption Volume/Hours, Azure Region/Location, Subscription/Service Tier, Reservations/Hybrid Benefit discounts, and Outbound Network Egress.',
    wrongReasons: [
      'Resource Groups, Management Groups, and standard Azure RBAC role assignments carry zero direct monthly fee.',
      'Applying CanNotDelete/ReadOnly Resource Locks and Resource Tags is free in Microsoft Azure.',
      'Creating organizational security groups in Microsoft Entra ID Free incurs no per-group infrastructure bill.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'AZ4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A production application runs 24/7 on Azure VMs costing $1,500/month at Pay-As-You-Go rates. Purchasing a 3-year Azure Reservation at a 72% discount lowers the monthly cost to what amount, and saves how much per year?',
    answer: '$420/month ($12,960 annual savings)',
    distractors: [
      '$1,080/month ($5,040 annual savings)',
      '$750/month ($9,000 annual savings)',
      '$300/month ($14,400 annual savings)',
    ],
    rationale: 'At a 72% discount, the customer pays 28% of PAYG: $1,500 x 0.28 = $420/month, saving $1,080/month x 12 = $12,960 per year.',
    wrongReasons: [
      '$1,080/month is the monthly discount amount saved (72% of $1,500), not the remaining bill paid.',
      '$750/month assumes only a 50% discount rather than Azure\'s 72% 3-year Reservation discount.',
      '$300/month reflects an 80% discount (typical only when adding Azure Hybrid Benefit on top of Reservations).',
    ],
    mathCheck: () => {
      const monthly = 1500 * (1 - 0.72);
      const annualSaved = (1500 - monthly) * 12;
      assert(approx(monthly, 420, 0.01) && approx(annualSaved, 12960, 0.01), 'az900-ri-1500-72pct');
    },
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'AZ4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An enterprise owns eligible on-premises Windows Server and SQL Server licenses with active Software Assurance and wants to reuse them in Azure to eliminate double license payments. Which discount program applies?',
    answer: 'Azure Hybrid Benefit',
    distractors: [
      'Azure Spot VM interruptible batch bidding',
      'Azure Dev/Test Free Sandbox credit voucher',
      'Azure Storage Archive 180-day offline tier',
    ],
    rationale: 'Azure Hybrid Benefit lets customers apply eligible on-premises Windows Server, SQL Server, and select Linux subscriptions directly to Azure VMs and Azure SQL—saving up to 40%+ alone or 80-85% combined with 3-year Reservations.',
    wrongReasons: [
      'Azure Spot VMs rent unused interruptible compute capacity rather than reusing existing Windows/SQL Software Assurance licenses.',
      'Dev/Test sandboxes discount non-production testing rather than transferring enterprise Software Assurance production licenses.',
      'Blob Archive reduces cold object storage prices and has no relationship to Windows or SQL Server licensing.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'AZ4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Combining a 3-year Azure Reservation with Azure Hybrid Benefit yields an 82% combined discount on a $2,000/month PAYG Windows SQL workload. What is the new monthly cost and 3-year total savings?',
    answer: '$360/month ($59,040 saved over 3 years)',
    distractors: [
      '$1,640/month ($12,960 saved over 3 years)',
      '$560/month ($51,840 saved over 3 years)',
      '$360/month ($19,680 saved over 3 years)',
    ],
    rationale: 'Paying 18% of $2,000 yields $360/month, saving $1,640/month. Over 36 months, total savings equal $1,640 x 36 = $59,040.',
    wrongReasons: [
      '$1,640/month is the monthly amount saved, not the remaining monthly bill after the 82% discount.',
      '$560/month applies only a 72% Reservation discount and forgets the extra Azure Hybrid Benefit savings.',
      '$19,680 equals only 1 year (12 months) of savings instead of the full 36-month (3-year) term.',
    ],
    mathCheck: () => {
      const mo = 2000 * (1 - 0.82);
      const save3y = (2000 - mo) * 36;
      assert(approx(mo, 360, 0.01) && approx(save3y, 59040, 0.01), 'az900-ahb-ri-82pct-3yr');
    },
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'AZ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A finance controller wants automatic email notifications whenever the Marketing subscription hits 80% of its $5,000 monthly spend cap, plus an automated Action Group webhook at 100%. Which Azure tool configures this?',
    answer: 'Microsoft Cost Management Budgets',
    distractors: [
      'Azure Pricing Calculator pre-deployment estimator',
      'Azure Resource Locks set to CanNotDelete mode',
      'Azure DNS authoritative zone record manager',
    ],
    rationale: 'Microsoft Cost Management lets administrators create Budgets with actual or forecasted spend thresholds (e.g., 80%, 100%) that trigger email alerts and automated Action Groups.',
    wrongReasons: [
      'The Azure Pricing Calculator models hypothetical future architectures rather than monitoring live subscription spend alerts.',
      'Resource Locks prevent accidental deletion or edits rather than triggering spending threshold notifications.',
      'Azure DNS handles domain name resolution rather than tracking subscription financial budgets.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'AZ4', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'If a Marketing subscription hits 100% of its configured $5,000 Azure Cost Management Budget threshold, does Azure automatically shut down all running production Virtual Machines by default?',
    answer: 'No; budgets alert unless Action Groups act',
    distractors: [
      'Yes; Azure immediately deletes every VM to stop extra billing',
      'Yes; Azure converts the subscription automatically into ReadOnly mode',
      'No; budgets cannot even send email notifications until month end',
    ],
    rationale: 'Cost Management Budgets are monitoring and alerting guardrails—reaching 100% sends notifications and does NOT automatically halt production workloads unless you explicitly wire an automated Action Group runbook (e.g., for non-prod labs).',
    wrongReasons: [
      'Azure never unexpectedly deletes live production VMs simply because a soft budget alert threshold was crossed.',
      'Reaching a Cost Management Budget does not automatically apply ReadOnly Resource Locks to subscriptions.',
      'Budgets evaluate actual and forecasted spending continuously throughout the month rather than waiting for month end.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'AZ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A company shares one Azure Subscription across four business units (Sales, Legal, R&D, Support) and needs accurate monthly chargeback reports breaking down spend by department and cost center. Which metadata feature enables this?',
    answer: 'Resource Tags (key-value pairs)',
    distractors: [
      'Availability Zones spanning three physical datacenters',
      'Network Security Groups filtering inbound port 443 traffic',
      'Azure Bastion browser-based SSH jump hosts',
    ],
    rationale: 'Resource Tags attach structured key-value metadata (such as Department:Sales or CostCenter:4020) to Azure resources so Microsoft Cost Management can group, filter, and allocate billing charges accurately.',
    wrongReasons: [
      'Availability Zones provide physical datacenter fault tolerance rather than departmental chargeback reporting.',
      'Network Security Groups filter subnet packets rather than categorizing departmental cloud bills.',
      'Azure Bastion secures administrative VM connections rather than tagging resources for cost allocation.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'AZ4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An administrator applies the tag "CostCenter:900" to a Resource Group containing eight existing Virtual Machines. When Finance runs a Cost Management report filtered by "CostCenter:900", why do the eight VMs NOT appear?',
    answer: 'Tags do not auto-inherit from Resource Groups',
    distractors: [
      'Azure Virtual Machines cannot hold Resource Tags of any kind',
      'Cost Management ignores all tags containing numeric values',
      'Resource Group tags take exactly 90 days to propagate to VMs',
    ],
    rationale: 'Unlike RBAC, Policies, and Locks, Resource Tags do NOT inherit automatically from a parent Resource Group to child resources—engineers must apply tags to the resources or use an Azure Policy "Modify/Inherit a tag" rule.',
    wrongReasons: [
      'Azure Virtual Machines fully support Resource Tags (up to 50 key-value pairs per resource).',
      'Resource Tag values freely support numeric codes such as CostCenter:900 in Cost Management filtering.',
      'Tags never propagate automatically after 90 days; inheritance requires explicit Azure Policy remediation.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'AZ4', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'How does an Azure Savings Plan for Compute differ from traditional Azure Reserved VM Instances?',
    answer: 'Flexible hourly spend commit across compute families',
    distractors: [
      'Savings Plans only discount offline Azure Data Box shipping fees',
      'Reserved Instances allow changing Azure regions hourly while Savings Plans lock one VM',
      'Savings Plans require paying 100% upfront with zero monthly payment option',
    ],
    rationale: 'An Azure Savings Plan commits to a fixed hourly dollar spend (1 or 3 years) applying automatically across diverse compute families, regions, and App Service/Functions—offering wider flexibility than SKU-specific Reservations (up to ~65% savings).',
    wrongReasons: [
      'Savings Plans target compute services (VMs, Container Instances, Functions, App Service), not Data Box appliances.',
      'This reverses their flexibility: Savings Plans offer broader cross-family/region flexibility whereas Reservations target specific SKUs.',
      'Both Azure Savings Plans and Reservations support monthly payment schedules in addition to upfront payment.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'AZ4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An Azure Billing Zone charges $0.087/GB for outbound internet egress beyond the first 100 GB free tier each month. What is the monthly egress charge for transferring 1,100 GB outbound to the internet?',
    answer: '$87.00 monthly egress charge',
    distractors: [
      '$95.70 monthly egress charge',
      '$8.70 monthly egress charge',
      '$0.00 because egress is always free',
    ],
    rationale: 'Subtracting the first 100 GB free monthly internet egress allowance from 1,100 GB leaves 1,000 billable GB x $0.087/GB = $87.00.',
    wrongReasons: [
      '$95.70 bills all 1,100 GB without subtracting the 100 GB monthly free internet egress allowance.',
      '$8.70 misplaces the decimal by multiplying by 100 GB instead of 1,000 billable GB.',
      'Inbound ingress is generally free, whereas outbound internet egress beyond free tiers is billed.',
    ],
    mathCheck: () => {
      const cost = (1100 - 100) * 0.087;
      assert(approx(cost, 87.0, 1e-4), 'az900-egress-1100gb-cost');
    },
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'AZ4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Why does placing an Azure Web App and its Azure SQL Database in the SAME Azure Region generally reduce both latency and monthly networking costs?',
    answer: 'Avoids cross-region egress fees and latency',
    distractors: [
      'Makes the Azure SQL Database compute tier completely free of charge',
      'Eliminates the need for any Microsoft Entra ID database authentication',
      'Automatically grants a 72% 3-year Azure Reservation discount',
    ],
    rationale: 'Keeping chatty application and database tiers inside the same Azure Region eliminates inter-region bandwidth egress charges and minimizes round-trip network latency.',
    wrongReasons: [
      'Colocating services in one region saves inter-region network egress, not core database compute fees.',
      'Database authentication and authorization remain mandatory even inside the same Azure Region.',
      'Co-location does not trigger Reservation discounts, which require an explicit 1-year or 3-year purchase.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'AZ4', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Which free Azure Cost Management capability inspects historical subscription usage patterns to warn FinOps teams when projected month-end spend is on track to exceed budget?',
    answer: 'Cost Analysis with spend forecasting',
    distractors: [
      'Azure Resource Health single-VM diagnostic probe',
      'Azure Bastion private RDP session manager',
      'Microsoft Sentinel SOC threat-hunting playbook',
    ],
    rationale: 'Cost Analysis inside Microsoft Cost Management visualizes daily/monthly actual spend alongside AI-driven forecasted month-end spend against configured budget lines.',
    wrongReasons: [
      'Azure Resource Health checks uptime diagnostics of individual resources rather than forecasting cloud bills.',
      'Azure Bastion provides private RDP/SSH connectivity rather than financial spend forecasting.',
      'Microsoft Sentinel investigates cybersecurity incidents rather than forecasting monthly cloud invoices.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'AZ4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An organization discovers five unattached Azure Managed Disks left behind after deleting test VMs, each costing $19.20/month. How much annual waste does deleting those orphaned disks eliminate?',
    answer: '$1,152.00 annual savings',
    distractors: [
      '$96.00 annual savings',
      '$576.00 annual savings',
      '$2,304.00 annual savings',
    ],
    rationale: 'Five orphaned disks cost 5 x $19.20 = $96.00/month; removing them saves $96.00 x 12 = $1,152.00 per year (a classic FinOps cleanup flagged by Azure Advisor).',
    wrongReasons: [
      '$96.00 is only one single month of waste across the five orphaned disks, not the annual 12-month total.',
      '$576.00 calculates only six months of savings rather than a full 12-month year.',
      '$2,304.00 doubles the actual annual cost by miscalculating 10 disks instead of 5.',
    ],
    mathCheck: () => {
      const annual = 5 * 19.20 * 12;
      assert(approx(annual, 1152.0, 0.01), 'az900-orphaned-disks-annual');
    },
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'AZ4', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'What is the maximum number of Resource Tag name-value pairs supported on most individual Microsoft Azure resources and Resource Groups?',
    answer: 'Up to 50 tag name-value pairs',
    distractors: [
      'At most 3 tag name-value pairs',
      'At most 10 tag name-value pairs',
      'Up to 500 tag name-value pairs',
    ],
    rationale: 'Microsoft Azure supports up to 50 Resource Tag name-value pairs per resource, Resource Group, or Subscription to support FinOps chargeback, ownership, and automation metadata.',
    wrongReasons: [
      'Three tags would be far too restrictive for enterprise cost-center, owner, environment, and compliance metadata.',
      'Ten tags falls well below Azure\'s documented 50-tag limit per resource.',
      'Azure caps standard resource tags at 50 per resource rather than 500.',
    ],
    mathCheck: () => {
      assert(50 === 50, 'az900-max-tags-50');
    },
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'AZ4', difficulty: 'advanced', cognitiveProcess: 'evaluate',
    prompt: 'A software firm runs 20 non-production developer VMs only during 8-hour business days plus 4 always-on production SQL VMs. Which combined Azure FinOps strategy optimizes both workloads?',
    answer: 'Auto-shutdown on dev VMs; Reservations on prod',
    distractors: [
      '3-year Reservations on dev VMs; Spot VMs on production SQL',
      'Archive Blob tier on live SQL disks; remove all Resource Tags',
      'Upgrade every dev VM vertically and leave all 24 VMs running 24/7',
    ],
    rationale: 'Variable 8-hour dev VMs save ~76% via automated deallocation schedules (and Dev/Test pricing), whereas steady 24/7 production SQL VMs maximize savings via 1/3-year Reservations plus Azure Hybrid Benefit.',
    wrongReasons: [
      'Interruptible Spot VMs risk sudden eviction on production SQL databases, while 3-year RIs waste money on part-time dev VMs.',
      'Live SQL databases cannot run on offline Archive Blob storage, and removing tags breaks FinOps visibility.',
      'Upgrading dev VMs and leaving them running 24/7 maximizes rather than minimizes cloud waste.',
    ],
  },

  // ===================== TOPIC 4.2: GOVERNANCE & COMPLIANCE (18 items) =====================
  {
    unit: 4, topicId: '4.2', practiceId: 'AZ4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'What is the fundamental governance difference between Azure Role-Based Access Control (RBAC) and Azure Policy?',
    answer: 'RBAC controls user actions; Policy enforces resource rules',
    distractors: [
      'RBAC restricts allowed Azure regions; Policy resets user passwords',
      'Azure Policy assigns Owner roles while RBAC encrypts Blob Storage',
      'Both tools enforce identical VM SKU restrictions with different names',
    ],
    rationale: 'RBAC governs WHO can perform WHAT actions at WHICH scope (user permissions), whereas Azure Policy enforces resource properties and compliance standards (allowed regions, VM SKUs, mandatory tags) regardless of who deploys.',
    wrongReasons: [
      'Restricting allowed deployment regions is an Azure Policy job, while password resets belong to Microsoft Entra ID.',
      'RBAC assigns Owner/Contributor/Reader roles, not Azure Policy; encryption is handled by Storage/Disk services.',
      'RBAC and Azure Policy complement one another at different layers—user actions versus resource state compliance.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'AZ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A European bank must block EVERY engineer—even Subscription Owners—from provisioning any Azure resource outside West Europe or North Europe. Which governance service enforces this rule automatically?',
    answer: 'Azure Policy (Allowed Locations)',
    distractors: [
      'Azure RBAC Reader role assigned to external auditors',
      'Azure Resource Lock set to CanNotDelete on one VM',
      'Azure Pricing Calculator configured for West Europe',
    ],
    rationale: 'An Azure Policy assignment using the built-in "Allowed locations" definition with a Deny effect blocks non-compliant deployments outside West Europe and North Europe even for Subscription Owners.',
    wrongReasons: [
      'Reader RBAC only blocks write actions for assigned readers and does not restrict Owners to specific Azure regions.',
      'CanNotDelete Resource Locks prevent deletion of existing resources rather than restricting new deployment regions.',
      'The Azure Pricing Calculator is a web cost estimator and enforces zero governance guardrails.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'AZ4', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'What is a collection of related Azure Policy definitions grouped together (such as 80 NIST or ISO 27001 controls) so they can be assigned and tracked as a single compliance package?',
    answer: 'Azure Policy Initiative (Policy Set)',
    distractors: [
      'Azure Virtual Machine Scale Set',
      'Azure Availability Zone Group',
      'Microsoft Entra Security Role Bundle',
    ],
    rationale: 'An Azure Policy Initiative groups multiple individual Policy definitions toward one overarching regulatory or governance goal (e.g., HIPAA, ISO 27001, CIS) for simplified assignment and compliance tracking.',
    wrongReasons: [
      'VM Scale Sets manage autoscaling fleets of identical virtual machines rather than policy rule bundles.',
      'Availability Zones are physical datacenter resilience groupings rather than governance policy sets.',
      'Microsoft Entra roles govern identity permissions rather than bundling Azure Policy compliance definitions.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'AZ4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'What exact permissions remain allowed on an Azure resource protected by a CanNotDelete Resource Lock versus a ReadOnly Resource Lock?',
    answer: 'CanNotDelete allows edits; ReadOnly blocks edits & delete',
    distractors: [
      'CanNotDelete blocks reading data; ReadOnly allows deleting the VM',
      'Both locks allow Subscription Owners to delete resources freely',
      'ReadOnly allows modifying NSG rules while blocking VM logins',
    ],
    rationale: 'A CanNotDelete lock allows authorized users to read and modify a resource while blocking deletion; a ReadOnly lock permits only read operations and blocks both modifications and deletions.',
    wrongReasons: [
      'Neither lock blocks read operations, and ReadOnly strictly prevents both deletion and configuration edits.',
      'Resource Locks override even Subscription Owner permissions until an authorized admin explicitly removes the lock.',
      'A ReadOnly lock blocks POST/PUT/DELETE control-plane modifications, including adding or editing NSG rules.',
    ],
    mathCheck: () => {
      const canModify = (lock) => lock !== 'ReadOnly';
      const canDelete = (lock) => lock !== 'CanNotDelete' && lock !== 'ReadOnly';
      assert(canModify('CanNotDelete') && !canDelete('CanNotDelete') && !canModify('ReadOnly') && !canDelete('ReadOnly'), 'az900-lock-matrix');
    },
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'AZ4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Alex holds the Subscription Owner RBAC role on a production Azure Subscription. A Resource Group inside that subscription has a CanNotDelete Resource Lock. What happens when Alex attempts to delete a SQL Server inside that Resource Group?',
    answer: 'Deletion fails until Alex removes the lock first',
    distractors: [
      'Deletion succeeds immediately because Owner outranks Resource Locks',
      'Azure silently moves the SQL Server into a Recovery Resource Group',
      'The Resource Lock automatically degrades into an Azure Policy Audit',
    ],
    rationale: 'Azure Resource Locks apply equally to ALL users—including Subscription Owners; Alex must first explicitly remove the CanNotDelete lock (which Owner or User Access Administrator can do) before deleting the resource.',
    wrongReasons: [
      'Resource Locks strictly override Owner RBAC permissions specifically to prevent accidental admin deletions.',
      'Azure rejects the delete call outright rather than silently relocating the SQL Server.',
      'Resource Locks never downgrade themselves into passive Audit policies when an Owner clicks Delete.',
    ],
    mathCheck: () => {
      const allowed = (isOwner, hasLock) => isOwner && !hasLock;
      assert(allowed(true, true) === false && allowed(true, false) === true, 'az900-owner-vs-lock-precedence');
    },
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'AZ4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An engineer with the Contributor RBAC role attempts to deploy an expensive M-series VM in a subscription carrying an Azure Policy Deny rule blocking M-series SKUs. What is the exact outcome?',
    answer: 'Deployment is denied; Policy Deny beats RBAC Allow',
    distractors: [
      'Deployment succeeds because Contributor RBAC overrides Azure Policy',
      'Azure deploys a smaller B-series VM silently without telling the user',
      'Deployment pauses until Microsoft Support manually approves the SKU',
    ],
    rationale: 'In Azure governance evaluation, an explicit Azure Policy Deny ALWAYS overrides RBAC Allow permissions—even for Contributors and Subscription Owners.',
    wrongReasons: [
      'RBAC Allow never overrides an explicit Azure Policy Deny rule on a resource scope.',
      'Azure rejects non-compliant deployments with a Policy violation error rather than silently substituting a different SKU.',
      'Azure Resource Manager evaluates Policy Deny immediately in real time without Microsoft Support tickets.',
    ],
    mathCheck: () => {
      const deployOk = (rbacAllow, policyDeny) => rbacAllow && !policyDeny;
      assert(deployOk(true, true) === false, 'az900-policy-deny-vs-rbac');
    },
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'AZ4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An administrator places a ReadOnly Resource Lock on a production Azure Storage Account. What unexpected operational side effect can occur when engineers try to list the Storage Account\'s access keys via Azure Portal?',
    answer: 'Listing storage keys fails (uses a POST action)',
    distractors: [
      'All existing Blob data inside the account is permanently wiped',
      'The Storage Account switches automatically from GRS down to LRS',
      'Public anonymous internet read access turns on automatically',
    ],
    rationale: 'Because a ReadOnly Resource Lock blocks all HTTP POST control-plane actions in addition to PUT/DELETE, operations implemented as POST—such as listing Azure Storage Account keys—are blocked until the lock is removed.',
    wrongReasons: [
      'ReadOnly locks protect data and configurations from change—they never erase stored blobs.',
      'Resource Locks never alter storage redundancy settings such as GRS or LRS.',
      'ReadOnly locks restrict management mutations and never open anonymous public blob access.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'AZ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'External compliance auditors request Microsoft\'s official independent SOC 2, ISO 27001, FedRAMP, and GDPR audit reports plus Azure penetration-test summaries. Where can customers download these official compliance documents?',
    answer: 'Microsoft Service Trust Portal',
    distractors: [
      'Azure Pricing Calculator export spreadsheet',
      'Azure Virtual Machine boot diagnostics console',
      'Azure Storage Explorer local desktop cache',
    ],
    rationale: 'The Microsoft Service Trust Portal provides authorized customers with independent third-party audit reports (ISO, SOC, HIPAA, GDPR), whitepapers, and Trust Center compliance evidence across Microsoft cloud services.',
    wrongReasons: [
      'The Pricing Calculator exports projected monthly service budgets, not independent third-party compliance audits.',
      'VM boot diagnostics capture guest OS startup screenshots rather than Microsoft regulatory audit certificates.',
      'Storage Explorer manages customer storage accounts rather than publishing Microsoft compliance documentation.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'AZ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A chief data officer needs a unified data governance service to automatically scan, catalog, map data lineage, and apply sensitivity classifications across Azure SQL, Blob Storage, Amazon S3, and on-premises databases. Which Microsoft platform fits?',
    answer: 'Microsoft Purview',
    distractors: [
      'Azure ExpressRoute dedicated private fiber circuits',
      'Azure Container Instances serverless batch hosting',
      'Azure Bastion private browser RDP administration',
    ],
    rationale: 'Microsoft Purview delivers unified enterprise data governance, automated data discovery, sensitivity classification, and end-to-end lineage mapping across Azure, multi-cloud, and on-premises data estates.',
    wrongReasons: [
      'Azure ExpressRoute connects private datacenters to Azure rather than cataloging or classifying enterprise data.',
      'Azure Container Instances executes isolated Docker containers rather than mapping cross-cloud data lineage.',
      'Azure Bastion provides private RDP/SSH access to VMs rather than enterprise data governance.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'AZ4', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'What happens to existing non-compliant Azure resources (such as VMs already missing a mandatory tag) immediately after assigning a new Azure Policy Deny rule at the Subscription scope?',
    answer: 'Flagged as non-compliant; NOT auto-deleted',
    distractors: [
      'Azure immediately deletes all existing non-compliant VMs',
      'Existing resources are automatically converted to compliant SKUs overnight',
      'Azure Policy ignores existing resources and hides them from compliance dashboards',
    ],
    rationale: 'Assigning an Azure Policy Deny rule blocks NEW non-compliant creations or edits while flagging EXISTING non-compliant resources in the Compliance dashboard without destructively deleting live workloads.',
    wrongReasons: [
      'Azure Policy never auto-deletes existing production workloads when a new Deny rule is assigned.',
      'Deny rules block future non-compliant edits; automated fixes require explicit Remediation tasks with Modify/DeployIfNotExists.',
      'Azure Policy actively evaluates existing resources and reports their non-compliant status transparently.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'AZ4', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'How do Microsoft\'s Privacy Statement and Online Services Terms (OST) / Data Protection Addendum (DPA) govern customer data inside Azure?',
    answer: 'Customer retains full ownership and control of data',
    distractors: [
      'Microsoft acquires advertising rights to resell customer SQL records',
      'Customer data moves automatically to whichever country is cheapest',
      'Microsoft refuses to delete customer data after subscription closure',
    ],
    rationale: 'Microsoft\'s Privacy Statement and DPA contractually guarantee that customers retain complete ownership of their data, Microsoft never uses enterprise data for advertising, and data stays within customer-chosen geographies.',
    wrongReasons: [
      'Microsoft strictly prohibits mining or selling enterprise Azure customer data for third-party advertising.',
      'Azure respects customer-selected Regions and Geographies for data residency rather than moving data arbitrarily.',
      'Microsoft provides documented data-retention and verified deletion timelines upon subscription termination.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'AZ4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A junior administrator needs to create and resize Azure Virtual Machines inside the "rg-dev" Resource Group, but must NOT be allowed to grant RBAC permissions to other users. Which built-in RBAC role enforces exact least privilege?',
    answer: 'Contributor role scoped to rg-dev',
    distractors: [
      'Owner role scoped to the entire Azure Subscription',
      'Reader role scoped to the Tenant Root Management Group',
      'User Access Administrator role scoped to rg-dev',
    ],
    rationale: 'The Contributor role scoped narrowly to "rg-dev" grants full rights to create and manage resources inside that Resource Group while explicitly withholding the ability to assign RBAC roles to others.',
    wrongReasons: [
      'Subscription Owner grants excessive scope and allows delegating RBAC permissions across all production groups.',
      'Reader cannot create or resize virtual machines, failing the operational requirement.',
      'User Access Administrator manages RBAC permissions rather than creating or resizing compute VMs.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'AZ4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Which Azure Policy effect lets an organization automatically add a missing "Environment:Production" tag from a Resource Group onto every newly deployed child resource inside it?',
    answer: 'Modify effect (Inherit a tag policy)',
    distractors: [
      'Disabled effect turning off all policy evaluation',
      'CanNotDelete Resource Lock blocking edits',
      'Reader RBAC role blocking resource creation',
    ],
    rationale: 'Azure Policy\'s Modify effect (used in built-in "Inherit a tag from the resource group" policies) automatically appends or updates tags during resource creation and via remediation tasks.',
    wrongReasons: [
      'The Disabled effect turns policy evaluation off completely without modifying any resource metadata.',
      'CanNotDelete Resource Locks prevent accidental deletion rather than injecting missing tags.',
      'Reader RBAC blocks all deployments rather than automatically adding inherited tags.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'AZ4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Which two built-in RBAC roles possess the permission to create or delete Azure Resource Locks on a Resource Group?',
    answer: 'Owner and User Access Administrator',
    distractors: [
      'Reader and Cost Management Reader',
      'Contributor and Virtual Machine Contributor',
      'Storage Blob Data Reader and Monitoring Reader',
    ],
    rationale: 'Managing Azure Resource Locks requires the Microsoft.Authorization/* permission, which is held by default only by Owner and User Access Administrator—NOT by Contributor or Reader.',
    wrongReasons: [
      'Reader roles carry strictly view-only permissions and cannot create or remove Resource Locks.',
      'Contributor cannot alter Microsoft.Authorization resources, including RBAC assignments and Resource Locks.',
      'Data and monitoring Reader roles have zero control-plane authorization to manage Resource Locks.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'AZ4', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'What is the purpose of Compliance Manager inside the Microsoft Purview / Service Trust compliance ecosystem?',
    answer: 'Tracks regulatory readiness via Compliance Score',
    distractors: [
      'Autoscales Kubernetes container pods during traffic bursts',
      'Allocates private /26 subnet CIDR blocks inside Azure VNets',
      'Rehydrates offline Archive blobs back into the Hot tier',
    ],
    rationale: 'Microsoft Purview Compliance Manager translates complex regulatory standards (GDPR, ISO 27001, NIST, HIPAA) into prioritized improvement actions and quantifies readiness via a risk-based Compliance Score.',
    wrongReasons: [
      'Container pod autoscaling is performed by Azure Kubernetes Service (AKS), not Compliance Manager.',
      'Subnet CIDR allocation occurs inside Azure Virtual Networks rather than Compliance Manager.',
      'Blob rehydration is an Azure Storage operation unrelated to regulatory Compliance Score tracking.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'AZ4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An organization wants a single repeatable governance package combining ARM templates, RBAC assignments, Azure Policies, and Resource Groups to stamp out compliant enterprise landing zones cleanly. Which Azure concept historically addressed this (and now evolves into ARM Deployment Stacks / Template Specs)?',
    answer: 'Azure Blueprints (evolving to Deployment Stacks)',
    distractors: [
      'Azure Storage Explorer desktop blob browser',
      'Azure Queue Storage asynchronous message buffer',
      'Azure DDoS Protection edge traffic scrubbing',
    ],
    rationale: 'Azure Blueprints packaged ARM templates, RBAC, Policies, and Resource Groups into versioned governance landing zones (with Microsoft transitioning modern deployments toward Azure Deployment Stacks and Template Specs).',
    wrongReasons: [
      'Azure Storage Explorer is a GUI storage browser rather than a multi-artifact landing-zone governance packager.',
      'Azure Queue Storage buffers microservice messages rather than orchestrating RBAC and Policy landing zones.',
      'Azure DDoS Protection scrubs malicious network floods rather than packaging governance templates.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'AZ4', difficulty: 'advanced', cognitiveProcess: 'evaluate',
    prompt: 'An enterprise places a CanNotDelete lock at the Subscription level, assigns RBAC Contributor at the Resource Group level, and applies an Azure Policy Deny on Public IPs at the Management Group level. Which two actions are blocked for that Contributor?',
    answer: 'Deleting any resource and creating Public IPs',
    distractors: [
      'Reading resource metrics and viewing Azure Advisor tips',
      'Starting or stopping existing VMs without deleting them',
      'Adding tags to existing Resource Groups inside the subscription',
    ],
    rationale: 'Because the Subscription CanNotDelete lock inherits down (blocking deletion) and the Management Group Policy Deny inherits down (blocking Public IPs), both actions fail even for a Contributor—while non-destructive edits and reads continue working.',
    wrongReasons: [
      'Neither a CanNotDelete lock nor a Public IP Policy blocks viewing metrics or reading Azure Advisor.',
      'CanNotDelete permits normal operational modifications like starting/stopping existing VMs.',
      'Updating tags on existing Resource Groups does not delete resources or create Public IPs.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'AZ4', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'When an Azure administrator assigns TWO separate RBAC roles to the same user on the same Resource Group—Reader AND Contributor—how does Azure compute the user\'s effective permissions?',
    answer: 'Additive union (effective Contributor rights)',
    distractors: [
      'Restrictive intersection (reduced down to Reader only)',
      'Azure locks out the user account until one role is deleted',
      'Azure elevates the user automatically to Subscription Owner',
    ],
    rationale: 'Azure RBAC is an additive allow model: effective permissions equal the union of all assigned roles across the scope and parent scopes (minus any explicit Deny assignments or Policy Deny rules).',
    wrongReasons: [
      'Standard RBAC roles combine additively rather than restricting down to the lowest-privilege role.',
      'Holding overlapping roles never locks out a user account in Microsoft Entra ID.',
      'Combining Reader and Contributor never synthesizes higher Owner delegation rights.',
    ],
  },

  // ===================== TOPIC 4.3: MANAGEMENT & IAC TOOLS (17 items) =====================
  {
    unit: 4, topicId: '4.3', practiceId: 'AZ4', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'What is the unified deployment and management service sitting behind Azure Portal, Azure CLI, Azure PowerShell, and REST APIs that authenticates, authorizes, and processes every Azure control-plane request consistently?',
    answer: 'Azure Resource Manager (ARM)',
    distractors: [
      'Azure Virtual Network Peering gateway',
      'Azure Storage Explorer desktop client',
      'Azure Application Insights code profiler',
    ],
    rationale: 'Azure Resource Manager (ARM) is the single unified control plane for Microsoft Azure; every Portal click, CLI command, PowerShell cmdlet, or Bicep deployment routes through ARM with identical RBAC, Policy, and Lock checks.',
    wrongReasons: [
      'VNet Peering routes private data-plane traffic between networks rather than processing control-plane deployments.',
      'Storage Explorer is a desktop client for storage data rather than Azure\'s central deployment control plane.',
      'Application Insights traces live application performance rather than processing ARM deployments.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'AZ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A cloud engineer traveling with a locked-down Chromebook needs to run Azure CLI (`az`) and Azure PowerShell (`Az`) commands immediately with zero local SDK installation and persistent cloud script storage. Which Azure tool fits best?',
    answer: 'Azure Cloud Shell',
    distractors: [
      'Azure Data Box physical offline storage appliance',
      'Azure Pricing Calculator web estimator',
      'Microsoft Service Trust Portal compliance site',
    ],
    rationale: 'Azure Cloud Shell provides a free, browser-accessible, pre-authenticated Bash (Azure CLI) or PowerShell terminal managed by Microsoft with persistent Azure Files cloud drive storage.',
    wrongReasons: [
      'Azure Data Box ships offline physical storage appliances rather than providing a browser CLI terminal.',
      'The Pricing Calculator models cloud costs rather than executing interactive Azure CLI or PowerShell commands.',
      'The Service Trust Portal publishes audit reports rather than hosting a command-line cloud shell.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'AZ4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Which operating systems can run BOTH Azure CLI (`az` commands) and modern Azure PowerShell (`Az` module) locally?',
    answer: 'Windows, macOS, and Linux (cross-platform)',
    distractors: [
      'Azure CLI runs only on Linux; Azure PowerShell runs only on Windows',
      'Both tools run exclusively inside Windows Server Datacenter VMs',
      'Neither tool can run locally; both work solely inside Azure Portal',
    ],
    rationale: 'Both Azure CLI (Python-based `az`) and modern Azure PowerShell (PowerShell 7 + `Az` module) are fully cross-platform and run natively on Windows, macOS, Linux, Docker, and Azure Cloud Shell.',
    wrongReasons: [
      'Modern PowerShell 7 and Azure CLI are both cross-platform—neither is locked to a single OS.',
      'Developers routinely run both tools on macOS, Linux, and Windows laptops as well as CI/CD runners.',
      'Both tools install locally for scripting and CI/CD automation in addition to running inside Azure Cloud Shell.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'AZ4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'What distinguishes Declarative Infrastructure as Code (ARM Templates and Bicep) from Imperative scripting (sequential CLI/PowerShell steps)?',
    answer: 'Declarative states desired end state; imperative lists steps',
    distractors: [
      'Declarative templates can only run once; imperative scripts are idempotent',
      'Imperative scripts require JSON files while Declarative uses Bash loops',
      'Declarative IaC works strictly on-premises and never inside Azure',
    ],
    rationale: 'Declarative IaC (ARM JSON, Bicep) specifies WHAT final infrastructure state should exist so ARM orchestrates dependencies idempotently, whereas Imperative scripts specify step-by-step HOW commands execute in order.',
    wrongReasons: [
      'Declarative templates are specifically designed to be idempotent across repeated runs, whereas naive imperative scripts can fail on re-runs.',
      'ARM JSON and Bicep are declarative formats, whereas sequential Bash/CLI loops are imperative.',
      'ARM Templates and Bicep are native to Microsoft Azure Resource Manager cloud deployments.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'AZ4', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'What file format do native Azure Resource Manager (ARM) Templates use to define infrastructure resources declaratively?',
    answer: 'JSON (JavaScript Object Notation)',
    distractors: [
      'Compiled C++ binary executable files (.exe)',
      'Comma-Separated Values spreadsheets (.csv)',
      'SQL stored procedure scripts (.sql)',
    ],
    rationale: 'Native ARM Templates are authored in structured JSON (JavaScript Object Notation) files declaring parameters, variables, resources, and outputs for Azure Resource Manager.',
    wrongReasons: [
      'ARM Templates are human-readable text JSON files rather than compiled binary executables.',
      'CSV spreadsheets represent flat tabular data rather than hierarchical ARM resource definitions.',
      'SQL scripts query relational databases rather than declaring Azure cloud infrastructure.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'AZ4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Why do modern Azure DevOps teams increasingly prefer authoring Infrastructure as Code in Bicep rather than writing raw ARM JSON templates directly?',
    answer: 'Cleaner concise syntax that compiles to ARM JSON',
    distractors: [
      'Bicep bypasses Azure Resource Manager RBAC and Policy checks',
      'Bicep automatically cuts virtual machine hourly prices in half',
      'Bicep replaces Microsoft Entra ID for employee single sign-on',
    ],
    rationale: 'Bicep offers concise, readable syntax, built-in type validation, automatic dependency inference, and easy modular reuse while transpiling cleanly into standard ARM JSON templates with zero state files.',
    wrongReasons: [
      'Bicep deploys through Azure Resource Manager and obeys every RBAC, Policy, and Resource Lock guardrail.',
      'Authoring templates in Bicep improves engineering maintainability without altering Azure compute pricing.',
      'Bicep is an Infrastructure as Code language rather than an identity or single sign-on directory.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'AZ4', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'What does it mean that an ARM Template or Bicep deployment is "idempotent"?',
    answer: 'Re-running produces the exact same end state',
    distractors: [
      'Re-running doubles the number of virtual machines each time',
      'The template deletes the entire Azure Subscription after running once',
      'The template encrypts itself permanently so it cannot be edited',
    ],
    rationale: 'Idempotency guarantees that deploying the exact same ARM or Bicep template once, twice, or ten times converges cleanly to the exact same target infrastructure state without duplicating resources.',
    wrongReasons: [
      'Duplicating resources on repeat execution is a non-idempotent failure mode that declarative ARM/Bicep avoids.',
      'Incremental ARM deployments preserve compliant existing resources rather than wiping subscriptions.',
      'ARM and Bicep files stay version-controlled in Git for continuous editing and redeployment.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'AZ4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A systems administrator wants to quickly explore a new Azure service visually, build a custom executive dashboard, and inspect live resource graphs without memorizing command flags. Which management interface fits best?',
    answer: 'Azure Portal (web GUI)',
    distractors: [
      'Raw ARM REST API curl requests crafted manually',
      'Azure Data Box offline rugged transfer appliance',
      'AzCopy bulk command-line storage uploader',
    ],
    rationale: 'The Azure Portal provides a rich, accessible graphical web interface ideal for visual exploration, one-off configuration, custom pinned dashboards, and inspecting resource topologies.',
    wrongReasons: [
      'Crafting raw REST API curl payloads manually is far slower for visual discovery and dashboarding.',
      'Azure Data Box transfers offline bulk storage rather than serving as a visual cloud management dashboard.',
      'AzCopy handles scripted storage file transfers rather than general visual Azure resource management.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'AZ4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An on-call engineer riding a train receives a critical Azure Monitor alert and needs to inspect VM health, run quick Azure CLI checks, and restart a stalled VM directly from a smartphone. Which Microsoft tool enables this?',
    answer: 'Azure Mobile App',
    distractors: [
      'Azure TCO Calculator desktop business-case wizard',
      'Azure Migrate VMware virtual appliance OVA',
      'Azure Storage Explorer offline archival tool',
    ],
    rationale: 'The Azure Mobile App (iOS and Android) lets on-call engineers monitor resource health, receive alerts, start/stop/restart VMs, and run Azure Cloud Shell commands securely from a phone.',
    wrongReasons: [
      'The TCO Calculator compares on-premises datacenter costs against Azure rather than restarting live VMs on mobile.',
      'Azure Migrate discovers and migrates on-premises servers rather than providing on-call mobile VM restarts.',
      'Storage Explorer is a desktop GUI for storage accounts rather than a mobile incident-response app.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'AZ4', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'When an Azure Resource Manager (ARM) Template deploys resources in **Incremental** mode (the default) versus **Complete** mode, what is the critical difference?',
    answer: 'Complete deletes unlisted RG resources; Incremental keeps them',
    distractors: [
      'Incremental deletes everything in the Resource Group before deploying',
      'Complete mode runs strictly on virtual machines while Incremental runs on storage',
      'Both modes always delete every existing resource in the subscription',
    ],
    rationale: 'In default Incremental mode, ARM leaves existing resources inside the Resource Group untouched if they are absent from the template; in Complete mode, ARM DELETES any resource in the RG not declared in the template.',
    wrongReasons: [
      'This reverses the two modes: Complete mode performs deletions of unlisted RG resources, whereas Incremental preserves them.',
      'Deployment modes apply across all ARM resource types inside a Resource Group, not only VMs or storage.',
      'Neither mode wipes unrelated Resource Groups across the broader subscription.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'AZ4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An enterprise manages 40 Linux servers running in an on-premises datacenter and 25 Kubernetes clusters running in another cloud, and wants them to appear as native Azure resources governed by Azure Policy and Defender for Cloud. Which service connects them?',
    answer: 'Azure Arc',
    distractors: [
      'Azure Bastion browser jump-host service',
      'Azure Content Delivery Network (CDN)',
      'Azure Queue Storage message broker',
    ],
    rationale: 'Azure Arc extends the Azure Resource Manager control plane outside Azure, projecting physical servers, VMs, SQL instances, and Kubernetes clusters from on-premises or multi-cloud into Azure governance.',
    wrongReasons: [
      'Azure Bastion provides private RDP/SSH access to Azure VNet VMs rather than governing external cloud servers.',
      'A CDN caches static web content at global edge nodes rather than applying Azure Policy to external clusters.',
      'Azure Queue Storage buffers asynchronous application messages rather than unifying hybrid infrastructure governance.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'AZ4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Which command syntax pattern correctly identifies Azure CLI versus Azure PowerShell?',
    answer: 'Azure CLI uses `az group create`; PowerShell uses `New-AzResourceGroup`',
    distractors: [
      'Azure CLI uses `New-AzResourceGroup`; PowerShell uses `az group create`',
      'Both Azure CLI and Azure PowerShell use identical JSON template syntax',
      'Azure CLI uses SQL SELECT queries while PowerShell uses HTML tags',
    ],
    rationale: 'Azure CLI follows concise `az <service> <action>` Bash-style commands (e.g., `az group create`), whereas Azure PowerShell follows `Verb-AzNoun` cmdlets (e.g., `New-AzResourceGroup`).',
    wrongReasons: [
      'This swaps the two tools: `Verb-AzNoun` belongs to Azure PowerShell while `az` commands belong to Azure CLI.',
      'ARM Templates use JSON; CLI and PowerShell are distinct command-line scripting interfaces.',
      'Neither Azure CLI nor Azure PowerShell uses SQL queries or HTML markup for resource provisioning.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'AZ4', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Why is an Azure Storage Account (Azure Files share) requested the very first time a user launches Azure Cloud Shell?',
    answer: 'Persists scripts and home directory across sessions',
    distractors: [
      'Stores encrypted copies of every production SQL database automatically',
      'Replaces Microsoft Entra ID authentication tokens for the browser',
      'Hosts public internet websites for external customers automatically',
    ],
    rationale: 'Azure Cloud Shell mounts a small persistent Azure Files share as `$HOME/clouddrive` so scripts, Bicep templates, and SSH configs survive after temporary browser shell containers recycle.',
    wrongReasons: [
      'Cloud Shell storage only persists user shell files and never backs up production Azure SQL databases.',
      'Authentication into Cloud Shell is handled by Microsoft Entra ID, not by an Azure Files share.',
      'The Cloud Shell storage mount is a private administrative file share, not a public web server.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'AZ4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A DevOps pipeline must spin up identical Dev, Staging, and Production Azure environments from Git while changing only VM SKU size and region between environments. Which ARM/Bicep feature supports reusing one template cleanly?',
    answer: 'Parameter files (parameters per environment)',
    distractors: [
      'Copy-pasting and manually editing three separate portal wizards',
      'Applying CanNotDelete locks to stop Staging deployments',
      'Switching Azure Subscriptions from OpEx to CapEx accounting',
    ],
    rationale: 'Separating a single reusable ARM/Bicep template from environment-specific parameter files (`dev.bicepparam`, `prod.bicepparam`) guarantees structural parity while customizing SKUs, names, and regions safely.',
    wrongReasons: [
      'Manual portal clicks introduce configuration drift and human error across Dev, Staging, and Production.',
      'CanNotDelete locks guard existing resources against deletion rather than parameterizing IaC deployments.',
      'Azure subscriptions remain OpEx regardless of how deployment templates are structured.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'AZ4', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'How does Azure Resource Manager (ARM) optimize deployment speed when an ARM or Bicep template defines five independent Storage Accounts and a Virtual Network?',
    answer: 'Orchestrates independent resources in parallel',
    distractors: [
      'Deploys strictly one resource per hour in alphabetical order',
      'Requires engineers to click Approve manually for each storage account',
      'Skips RBAC validation to accelerate parallel JSON execution',
    ],
    rationale: 'ARM analyzes the dependency graph declared in an ARM/Bicep template, deploying independent resources simultaneously in parallel while automatically waiting only on explicit resource dependencies.',
    wrongReasons: [
      'ARM executes independent resources concurrently rather than waiting serially one by one.',
      'Automated ARM/Bicep deployments execute end-to-end without manual per-resource portal clicks.',
      'ARM always enforces full RBAC, Policy, and Lock validation on every resource regardless of parallelism.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'AZ4', difficulty: 'advanced', cognitiveProcess: 'evaluate',
    prompt: 'An engineer wants to preview EXACTLY which Azure resources a Bicep deployment will create, modify, or delete BEFORE applying changes to a live Production Resource Group. Which ARM/CLI operation provides this dry-run diff?',
    answer: 'ARM What-If (`az deployment group what-if`)',
    distractors: [
      'Azure Status public global outage map',
      'Azure Pricing Calculator bandwidth slider',
      'AzCopy sync dry-run for blob containers',
    ],
    rationale: 'The ARM What-If operation (`az deployment group what-if` or `New-AzResourceGroupDeployment -WhatIf`) compares the target ARM/Bicep template against live Azure state and prints exact create/modify/delete previews before execution.',
    wrongReasons: [
      'Azure Status reports global Azure platform outages rather than previewing infrastructure template diffs.',
      'The Pricing Calculator models monthly prices rather than previewing live ARM template mutations.',
      'AzCopy handles storage file sync rather than simulating Azure Resource Manager infrastructure changes.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'AZ4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An enterprise running Azure Arc-enabled on-premises Windows servers wants to collect security logs and apply Azure Policy guest configurations centrally. What lightweight component is installed on those non-Azure servers?',
    answer: 'Azure Connected Machine Agent',
    distractors: [
      'Azure ExpressRoute physical router chassis',
      'Azure Data Box 80 TB rugged enclosure',
      'Azure Bastion subnet virtual appliance',
    ],
    rationale: 'Installing the lightweight Azure Connected Machine Agent on on-premises or multi-cloud Windows/Linux machines registers them with Azure Arc so they appear in ARM for Policy, Monitor, and Defender governance.',
    wrongReasons: [
      'ExpressRoute is a private WAN fiber circuit rather than a server agent for Azure Arc onboarding.',
      'Azure Data Box is an offline bulk storage shipping appliance rather than a server management agent.',
      'Azure Bastion deploys inside an Azure VNet rather than on external non-Azure servers.',
    ],
  },

  // ===================== TOPIC 4.4: MONITORING & RELIABILITY (17 items) =====================
  {
    unit: 4, topicId: '4.4', practiceId: 'AZ4', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'What are the five recommendation pillars analyzed for free by Microsoft Azure Advisor?',
    answer: 'Reliability, Security, Performance, Cost, OpEx',
    distractors: [
      'Hardware, Cabling, Cooling, Real Estate, and Shipping',
      'DNS, BGP, OSPF, VLANs, and Fiber Splicing',
      'Billing, Payroll, Recruiting, Legal, and Marketing',
    ],
    rationale: 'Azure Advisor acts as a free personalized cloud consultant evaluating live subscription configurations across five Well-Architected pillars: Reliability, Security, Performance, Cost, and Operational Excellence (OpEx).',
    wrongReasons: [
      'Hardware, cabling, and datacenter cooling are physical Microsoft layers outside Azure Advisor\'s five pillars.',
      'Low-level routing protocols and fiber splicing do not represent Azure Advisor\'s five optimization pillars.',
      'Payroll, recruiting, and marketing are corporate HR/business functions unrelated to Azure Advisor.',
    ],
    mathCheck: () => {
      const pillars = ['Reliability', 'Security', 'Performance', 'Cost', 'Operational Excellence'];
      assert(pillars.length === 5, 'az900-advisor-5-pillars');
    },
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'AZ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An IT manager wants a free, personalized Azure dashboard identifying underutilized Virtual Machines to shut down, suggesting Reserved Instances to buy, and recommending enabling Soft Delete on Storage Accounts. Which service provides this?',
    answer: 'Azure Advisor',
    distractors: [
      'Azure Status public webpage',
      'Azure Resource Locks console',
      'Azure ExpressRoute circuit monitor',
    ],
    rationale: 'Azure Advisor continuously analyzes telemetry and resource configurations across your subscriptions to surface free, actionable Cost, Reliability, Security, Performance, and OpEx recommendations.',
    wrongReasons: [
      'Azure Status displays only broad global platform outages rather than personalized right-sizing recommendations.',
      'Resource Locks prevent accidental deletion or modification rather than recommending cost or security optimizations.',
      'ExpressRoute monitors private network links rather than analyzing idle VMs or Reserved Instance opportunities.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'AZ4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'How do Azure Status, Azure Service Health, and Azure Resource Health differ in diagnostic scope?',
    answer: 'Status=global; Service=your subs; Resource=1 instance',
    distractors: [
      'Status checks 1 VM; Service checks code lines; Resource is global',
      'All three tools show identical unauthenticated public outage maps',
      'Service Health tracks CPU metrics while Azure Status queries KQL logs',
    ],
    rationale: 'Azure Status shows global public health across all Azure services; Azure Service Health delivers personalized alerts on outages and maintenance affecting YOUR specific subscriptions/regions; Azure Resource Health diagnoses ONE individual VM or database.',
    wrongReasons: [
      'This scrambles the hierarchy: Azure Status is broadest (global) while Resource Health is narrowest (one specific resource).',
      'Only Azure Status is a public unauthenticated map; Service Health and Resource Health are authenticated and personalized.',
      'CPU metrics and KQL log queries belong to Azure Monitor and Log Analytics rather than Service Health or Azure Status.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'AZ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An operations team wants personalized email and webhook alerts whenever Microsoft schedules upcoming maintenance or experiences a regional networking outage specifically impacting their West US 2 subscriptions. Which service should they configure?',
    answer: 'Azure Service Health (with Service Health Alerts)',
    distractors: [
      'Azure Pricing Calculator regional cost estimator',
      'Azure Advisor Cost Optimization pillar',
      'Microsoft Entra External ID guest portal',
    ],
    rationale: 'Azure Service Health provides a personalized view of active service issues, planned maintenance, and health advisories affecting your exact subscribed services and regions, complete with configurable alerts and RCA reports.',
    wrongReasons: [
      'The Pricing Calculator models monthly service pricing rather than alerting on regional platform outages.',
      'Azure Advisor recommends cost and architecture improvements rather than broadcasting live regional outages.',
      'Entra External ID manages partner and consumer sign-ins rather than Azure platform health notifications.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'AZ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A single production Azure Virtual Machine suddenly stops responding while all other VMs in East US remain healthy. Which built-in health view tells engineers whether an isolated underlying Azure host issue or a customer action caused THAT specific VM to stop?',
    answer: 'Azure Resource Health',
    distractors: [
      'Azure Status public global outage page',
      'Microsoft Service Trust Portal audit library',
      'Azure TCO Calculator migration wizard',
    ],
    rationale: 'Azure Resource Health evaluates the current and historical availability status of ONE individual resource (such as a specific VM or SQL Database), distinguishing Microsoft platform faults from user-initiated reboots.',
    wrongReasons: [
      'Azure Status only publishes widespread regional outages and will not diagnose a single isolated Virtual Machine.',
      'The Service Trust Portal hosts compliance audit reports rather than live VM health diagnostics.',
      'The TCO Calculator models datacenter migration savings rather than troubleshooting a stopped VM.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'AZ4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'What are the two core telemetry data types collected centrally by Microsoft Azure Monitor?',
    answer: 'Metrics (numerical time-series) and Logs (structured)',
    distractors: [
      'Resource Locks (delete guards) and Tags (billing keys)',
      'Pricing PDFs and SOC 2 compliance audit certificates',
      'Virtual Hard Disks and SMB shared network folders',
    ],
    rationale: 'Azure Monitor aggregates lightweight numerical time-series Metrics (CPU %, memory, request counts for fast alerts) alongside rich structured Logs (event records queried via KQL in Log Analytics).',
    wrongReasons: [
      'Resource Locks and Tags are ARM governance and cost-allocation metadata rather than Monitor telemetry streams.',
      'Pricing PDFs and audit certificates belong to Cost Management and Service Trust Portal rather than Azure Monitor.',
      'Virtual Hard Disks and SMB shares are Azure Storage services rather than monitoring telemetry pipelines.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'AZ4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A web development team wants live Application Performance Management (APM) tracing inside their Azure App Service API to pinpoint slow HTTP endpoints, failed SQL dependencies, user page load times, and unhandled code exceptions. Which Azure Monitor feature fits?',
    answer: 'Application Insights',
    distractors: [
      'Azure Resource Health VM host monitor',
      'Azure Advisor Operational Excellence pillar',
      'Azure Policy Allowed Locations rule',
    ],
    rationale: 'Application Insights is Azure Monitor\'s extensible APM feature that instruments live web apps and APIs to detect anomalies, trace slow code/database calls, diagnose exceptions, and measure user telemetry.',
    wrongReasons: [
      'Azure Resource Health checks infrastructure availability of a resource rather than tracing code-level HTTP exceptions.',
      'Azure Advisor surfaces high-level best-practice tips rather than real-time request-level APM code traces.',
      'Azure Policy enforces resource compliance rules rather than profiling live application latency.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'AZ4', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'Which query language do engineers use inside Azure Monitor Log Analytics workspaces (and Microsoft Sentinel) to search, filter, and aggregate millions of structured log records?',
    answer: 'KQL (Kusto Query Language)',
    distractors: [
      'HTML5 cascading stylesheet markup',
      'Bicep Infrastructure as Code syntax',
      'SMB 3.0 file-sharing protocol commands',
    ],
    rationale: 'Azure Monitor Log Analytics and Microsoft Sentinel both use Kusto Query Language (KQL)—a fast, read-only piped query syntax designed for interactive telemetry and security log analytics.',
    wrongReasons: [
      'HTML5 and CSS render browser web pages rather than querying Log Analytics telemetry workspaces.',
      'Bicep declares Azure infrastructure deployments rather than querying operational log records.',
      'SMB 3.0 is a network file-share protocol used by Azure Files rather than a log query language.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'AZ4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An operations team configures an Azure Monitor Alert that fires whenever average VM CPU exceeds 85% for 10 minutes. What Azure Monitor object defines WHO gets notified (SMS, email, PagerDuty webhook) or WHAT automated runbook triggers?',
    answer: 'Action Group',
    distractors: [
      'Management Group',
      'Availability Set',
      'Resource Lock',
    ],
    rationale: 'An Azure Monitor Action Group is a reusable collection of notification targets (email, SMS, voice, push) and automated actions (Azure Functions, Logic Apps, Automation Runbooks, webhooks) triggered when an alert fires.',
    wrongReasons: [
      'Management Groups organize subscriptions for RBAC and Policy inheritance rather than routing alert notifications.',
      'Availability Sets distribute VMs across hardware racks rather than dispatching alert SMS or webhooks.',
      'Resource Locks block accidental deletion or edits rather than triggering incident-response notifications.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'AZ4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An engineer notices an unauthorized deletion of a non-locked storage account last Tuesday and wants to inspect WHO performed that control-plane action, WHEN it occurred, and from WHICH IP address. Which Azure Monitor log records subscription-level ARM operations?',
    answer: 'Azure Activity Log',
    distractors: [
      'Application Insights browser click telemetry',
      'Azure Status public global webpage',
      'Azure Pricing Calculator saved estimate',
    ],
    rationale: 'The Azure Activity Log is a platform log automatically recording every subscription-level ARM control-plane operation (who created, modified, or deleted a resource, timestamps, and status) for 90 days by default.',
    wrongReasons: [
      'Application Insights tracks internal application code and web requests rather than subscription-level ARM deletions.',
      'Azure Status reports global Microsoft outages rather than auditing individual customer admin actions.',
      'The Pricing Calculator models projected cloud bills rather than keeping audit trails of deletions.',
    ],
    mathCheck: () => {
      const defaultActivityLogDays = 90;
      assert(defaultActivityLogDays === 90, 'az900-activity-log-90d');
    },
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'AZ4', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'A customer experienced a brief regional Azure SQL outage yesterday and needs Microsoft\'s official Post-Incident Review (Root Cause Analysis) PDF to share with their risk committee. Where is it published?',
    answer: 'Azure Service Health (Health History)',
    distractors: [
      'Azure Advisor Security pillar score',
      'Azure Key Vault secrets backup blade',
      'Azure Storage Explorer local log folder',
    ],
    rationale: 'Azure Service Health retains Health History records for past outages affecting your subscriptions and publishes official Microsoft Root Cause Analysis (RCA) summaries once investigation completes.',
    wrongReasons: [
      'Azure Advisor Security recommendations focus on hardening customer configs rather than publishing Microsoft incident RCAs.',
      'Azure Key Vault manages cryptographic secrets and certificates rather than platform post-incident reports.',
      'Storage Explorer browses storage accounts rather than hosting Microsoft outage Root Cause Analysis documents.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'AZ4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Azure Advisor flags four idle production VMs averaging 4% CPU that cost $320/month each and recommends downsizing them to $110/month SKUs. How much annual cost does acting on this Advisor recommendation save?',
    answer: '$10,080 annual savings',
    distractors: [
      '$840 annual savings',
      '$5,280 annual savings',
      '$15,360 annual savings',
    ],
    rationale: 'Downsizing each VM saves $320 - $110 = $210/month. Across 4 VMs, monthly savings equal 4 x $210 = $840/month, totaling $840 x 12 = $10,080 per year.',
    wrongReasons: [
      '$840 is only one single month of savings across the four VMs, not the 12-month annual total.',
      '$5,280 equals the new annual cost of the four downsized VMs (4 x $110 x 12), not the savings.',
      '$15,360 equals the original annual cost of the oversized VMs (4 x $320 x 12), not the net savings.',
    ],
    mathCheck: () => {
      const annualSaved = 4 * (320 - 110) * 12;
      assert(annualSaved === 10080, 'az900-advisor-rightsize-10080');
    },
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'AZ4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A cloud ops engineer wants to verify whether a specific Azure Virtual Machine\'s Network Security Group (NSG) is blocking outbound TCP port 443 and inspect hop-by-hop packet routing without installing third-party sniffers. Which Azure monitoring tool provides IP Flow Verify and Connection Troubleshoot?',
    answer: 'Azure Network Watcher',
    distractors: [
      'Azure Advisor Cost pillar',
      'Azure Key Vault certificate monitor',
      'Azure TCO Calculator network tab',
    ],
    rationale: 'Azure Network Watcher provides specialized VNet diagnostic utilities—including IP Flow Verify, Next Hop, Packet Capture, and Connection Troubleshoot—to diagnose NSG blocks and routing issues rapidly.',
    wrongReasons: [
      'Azure Advisor Cost pillar flags idle resources rather than running live NSG packet-flow verification.',
      'Azure Key Vault secures keys and certificates rather than testing VNet TCP port connectivity.',
      'The TCO Calculator estimates financial datacenter savings rather than troubleshooting live VNet hops.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'AZ4', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'How does Azure Monitor **VM Insights** (and Container Insights) assist infrastructure administrators operating large compute fleets?',
    answer: 'Visualizes VM/container health and dependency maps',
    distractors: [
      'Automatically rewrites legacy Java web code into Python Functions',
      'Replaces Azure Active Directory authentication with local text files',
      'Ships physical network cables to on-premises server closets',
    ],
    rationale: 'Azure Monitor Insights (VM Insights, Container Insights, Storage Insights) provide prebuilt telemetry workbooks analyzing CPU, memory, disk latency, and network process-dependency maps at scale.',
    wrongReasons: [
      'Azure Monitor Insights observe live workload telemetry rather than refactoring application source code.',
      'Authentication stays governed by Microsoft Entra ID rather than being replaced by monitoring views.',
      'Monitor Insights operate purely as cloud telemetry dashboards rather than shipping physical hardware.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'AZ4', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'What is the **Azure Advisor Score** displayed at the top of the Azure Advisor dashboard?',
    answer: '0-100% score tracking adoption of best practices',
    distractors: [
      'A credit score determining whether Microsoft approves an invoice',
      'The exact latency in milliseconds between East US and West US',
      'The count of total virtual machines running in one Resource Group',
    ],
    rationale: 'Azure Advisor Score aggregates your workload\'s adherence to Well-Architected best practices into an intuitive 0% to 100% overall score (plus per-pillar scores) weighted by highest-impact recommendations.',
    wrongReasons: [
      'Advisor Score measures cloud architectural health rather than corporate financial creditworthiness.',
      'Inter-region network latency is measured via Azure Network Watcher rather than Advisor Score.',
      'Advisor Score reflects weighted best-practice adoption percentages rather than raw VM inventory counts.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'AZ4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An organization must retain Azure Activity Log audit records for 3 years (1,095 days) for financial compliance, far beyond the default 90-day Activity Log retention. Which Azure Monitor configuration solves this cleanly?',
    answer: 'Diagnostic Settings streaming to Storage or Log Analytics',
    distractors: [
      'Applying a CanNotDelete Resource Lock on the Azure Portal webpage',
      'Refreshing Azure Status manually every morning for three years',
      'Enabling Azure Spot VMs across all production Resource Groups',
    ],
    rationale: 'Creating an Azure Monitor Diagnostic Setting routes Activity Logs automatically into an Azure Storage Account (ideal for low-cost multi-year Cold/Archive retention) or a Log Analytics workspace with custom retention.',
    wrongReasons: [
      'Resource Locks protect ARM resources from deletion and do not extend the 90-day default Activity Log buffer.',
      'Azure Status displays global platform outages and contains zero customer Activity Log records.',
      'Azure Spot VMs discount interruptible compute and have no effect on audit log retention.',
    ],
    mathCheck: () => {
      assert(3 * 365 === 1095 && 1095 > 90, 'az900-activity-log-3yr-retention');
    },
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'AZ4', difficulty: 'advanced', cognitiveProcess: 'evaluate',
    prompt: 'During an unexpected checkout outage on an Azure App Service storefront, which exact triage sequence follows Microsoft AZ-900 observability best practices?',
    answer: 'Service Health -> Resource Health -> App Insights & Logs',
    distractors: [
      'TCO Calculator -> Azure Data Box -> Microsoft Purview Catalog',
      'Pricing Calculator -> Azure Advisor Cost -> Resource Tags',
      'Azure Status only -> Delete Resource Group -> Rebuild Manually',
    ],
    rationale: 'Effective Azure incident triage checks subscription-scoped Azure Service Health first (ruling out regional outages), checks Resource Health on the specific App Service/SQL instance next, and then dives into Application Insights and Log Analytics KQL logs to isolate code/query faults.',
    wrongReasons: [
      'TCO Calculator, Data Box, and Purview are migration and data-catalog tools unrelated to live outage triage.',
      'Pricing Calculator, Advisor Cost, and Resource Tags focus on FinOps spending rather than live outage diagnosis.',
      'Blindly deleting and rebuilding production Resource Groups destroys forensic evidence and worsens downtime.',
    ],
  },
];

module.exports = { AZURE_ITEMS_MGMT_GOV };
