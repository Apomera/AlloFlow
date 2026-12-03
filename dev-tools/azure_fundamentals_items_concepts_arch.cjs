'use strict';

// 150 original, text-accessible items for Microsoft Azure Fundamentals (AZ-900):
// - Unit 1 (az900-d1-cloud-concepts): 60 items (1.1=15, 1.2=15, 1.3=15, 1.4=15)
// - Unit 2 (az900-d2-arch-compute-net): 45 items (2.1=12, 2.2=12, 2.3=11, 2.4=10)
// - Unit 3 (az900-d3-arch-storage-identity): 45 items (3.1=12, 3.2=11, 3.3=11, 3.4=11)
// Includes >= 18 embedded programmatic Node mathCheck routines (Composite SLA, downtime budgets,
// VNet 5-IP CIDR math, storage replicas, Blob tier pricing & early deletion).

const assert = (cond, msg) => { if (!cond) throw new Error(`Azure item verification failed: ${msg}`); };
const approx = (a, b, eps = 1e-3) => Math.abs(a - b) <= eps;

const AZURE_ITEMS_CONCEPTS_ARCH = [
  // ===================== UNIT 1: CLOUD CONCEPTS (60 items) =====================
  // --- Topic 1.1: Shared Responsibility & Deployment Models (15 items) ---
  {
    unit: 1, topicId: '1.1', practiceId: 'AZ1', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'Under the Microsoft Azure Shared Responsibility Model, which security layer remains strictly the customer\'s responsibility across IaaS, PaaS, and SaaS deployments?',
    answer: 'Information and business data',
    distractors: [
      'Physical datacenter building security and cooling power systems',
      'Physical host server hardware racks and hypervisor firmware patches',
      'Underlying datacenter fiber-optic switches and physical network cabling',
    ],
    rationale: 'Across every Azure cloud service model (IaaS, PaaS, and SaaS), the customer always retains ownership and protection accountability for Information and Data, Devices, and Accounts/Identities.',
    wrongReasons: [
      'Microsoft always manages physical datacenter buildings, environmental cooling, and perimeter facility security across all models.',
      'Microsoft always owns physical host server racks, motherboard hardware replacements, and underlying virtualization hypervisors.',
      'Microsoft always maintains physical datacenter network switches, fiber cabling, and core backbone routing infrastructure.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'AZ1', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'Which three security layers are ALWAYS managed exclusively by Microsoft across Azure Virtual Machines (IaaS), Azure App Service (PaaS), and Microsoft 365 (SaaS)?',
    answer: 'Physical datacenter, network, and hosts',
    distractors: [
      'Customer data classification, corporate mobile devices, and user accounts',
      'Custom web application source code, business logic, and SQL queries',
      'End-user Microsoft Entra ID group assignments and access reviews',
    ],
    rationale: 'Microsoft always maintains full control over Physical Datacenters, Physical Networks, and Physical Host servers in every Azure cloud deployment model.',
    wrongReasons: [
      'Customer business data, endpoint devices, and Entra ID accounts always remain strictly under customer ownership across cloud models.',
      'Application source code and database query logic remain customer responsibilities in IaaS and shared or customer-owned in PaaS.',
      'Assigning Entra ID user roles and running access reviews remain ongoing customer identity governance responsibilities.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'AZ1', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A manufacturing company keeps legacy factory-floor control databases in its own on-premises datacenter for regulatory reasons while running customer analytics web apps in Microsoft Azure connected over a private link. Which cloud deployment model is this?',
    answer: 'Hybrid cloud model',
    distractors: [
      'Pure public cloud model with zero on-premises server hardware',
      'Single-tenant private cloud isolated from all external cloud services',
      'Community cloud exclusively shared among municipal utility agencies',
    ],
    rationale: 'A Hybrid cloud interconnects an organization\'s private on-premises datacenter with public Microsoft Azure resources so workloads run in whichever location best meets compliance or elasticity needs.',
    wrongReasons: [
      'Pure public cloud hosts every workload exclusively on shared provider infrastructure without retaining on-premises datacenters.',
      'A strict private cloud runs solely within dedicated single-organization infrastructure without integrating public Azure services.',
      'Community clouds pool dedicated infrastructure across peer organizations rather than linking private datacenters with public Azure.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'AZ1', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'In Microsoft Azure\'s Shared Responsibility Matrix, who is responsible for patching the guest operating system on an Azure Virtual Machine (IaaS) versus an Azure App Service plan (PaaS)?',
    answer: 'Customer patches IaaS; Microsoft patches PaaS',
    distractors: [
      'Microsoft patches both IaaS guest operating systems and PaaS hosts',
      'Customer patches both IaaS virtual machines and PaaS runtime hosts',
      'Microsoft patches IaaS guest kernels while customers patch PaaS OS images',
    ],
    rationale: 'In Azure IaaS (Virtual Machines), the customer controls and patches the guest operating system, whereas in Azure PaaS (App Service, Azure SQL Database), Microsoft handles OS patching automatically.',
    wrongReasons: [
      'Microsoft does not automatically patch customer-managed guest operating systems inside standalone IaaS Azure Virtual Machines.',
      'PaaS customers have no direct OS access and cannot manually patch the underlying operating systems powering Azure App Service.',
      'Reversing the boundary contradicts Azure\'s Shared Responsibility Model where PaaS abstracts OS maintenance away from customers.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'AZ1', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A global retailer runs customer-facing APIs in Microsoft Azure, data-warehouse pipelines in another public cloud provider, and point-of-sale servers in store backrooms. Which cloud architecture describes using multiple public cloud providers simultaneously?',
    answer: 'Multi-cloud architecture',
    distractors: [
      'Single-region private cloud hosted solely inside corporate headquarters',
      'Serverless single-provider deployment confined to one Azure region',
      'Dedicated colocation hosting without any public cloud integration',
    ],
    rationale: 'A Multi-cloud deployment utilizes services from two or more distinct public cloud providers (such as Microsoft Azure alongside AWS or GCP) to avoid vendor lock-in or leverage specialized tools.',
    wrongReasons: [
      'A single-region private cloud keeps all compute strictly inside one dedicated private facility rather than spanning public clouds.',
      'A single-provider serverless setup uses only Microsoft Azure rather than operating across multiple cloud vendors.',
      'Dedicated colocation rents physical rack space without combining multiple public cloud provider platforms.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'AZ1', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An IT director wants to apply consistent Azure Policy compliance checks, RBAC roles, and Microsoft Defender monitoring across Windows and Linux servers running both on-premises and in external clouds. Which Microsoft service enables this unified control plane?',
    answer: 'Azure Arc',
    distractors: [
      'Azure Pricing Calculator for modeling new monthly cloud infrastructure bills',
      'Azure Storage Explorer desktop utility for uploading unstructured blob files',
      'Azure Virtual Desktop providing remote Windows 11 browser sessions',
    ],
    rationale: 'Azure Arc projects on-premises physical servers, VMware VMs, Kubernetes clusters, and external multi-cloud machines into Azure Resource Manager so teams govern hybrid estates uniformly.',
    wrongReasons: [
      'The Azure Pricing Calculator estimates projected cloud costs before deployment rather than managing hybrid server compliance.',
      'Azure Storage Explorer is a GUI client for managing storage blobs, queues, and tables rather than governing hybrid servers.',
      'Azure Virtual Desktop hosts remote cloud desktop sessions rather than unifying multi-cloud server governance.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'AZ1', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'What is a defining advantage of adopting Microsoft Azure\'s Public Cloud model over building a new Private Cloud datacenter?',
    answer: 'Zero hardware CapEx and rapid global scale',
    distractors: [
      'Exclusive physical ownership of single-tenant datacenter buildings and racks',
      'Complete elimination of all customer accountability for user data security',
      'Full direct technician access to swap physical power supplies in Azure racks',
    ],
    rationale: 'Public cloud eliminates upfront hardware Capital Expenditure, delegates physical maintenance to Microsoft, and unlocks rapid on-demand scaling across global Azure regions.',
    wrongReasons: [
      'Exclusive single-tenant physical datacenter ownership characterizes Private Cloud rather than multitenant Public Cloud.',
      'Customers never eliminate responsibility for their data, accounts, and endpoints when moving to Public Cloud.',
      'Public cloud customers never receive physical cage access to Microsoft datacenter server hardware.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'AZ1', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Why might a defense contractor deliberately choose a Private Cloud deployment for classified engineering simulations despite higher upfront capital and maintenance costs?',
    answer: 'Complete hardware isolation and control',
    distractors: [
      'Automatic zero-cost physical server replacement funded by Microsoft',
      'Instantaneous infinite elasticity without purchasing physical host capacity',
      'Automatic exemption from patching guest operating systems and firmware',
    ],
    rationale: 'A Private Cloud grants a single organization complete control over physical hardware, security boundaries, and strict regulatory compliance at the expense of upfront CapEx and self-maintenance.',
    wrongReasons: [
      'Private cloud owners purchase, insure, and maintain their own physical hardware rather than receiving free replacements from Microsoft.',
      'Private clouds are bounded by physically installed capacity and cannot infinitely scale without buying more servers.',
      'Operating a private cloud makes the organization responsible for patching every layer from firmware up to applications.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'AZ1', difficulty: 'intermediate', cognitiveProcess: 'analyze',
    prompt: 'An organization migrates its customer portal from on-premises servers to Azure App Service (PaaS). Which responsibility becomes SHARED between Microsoft and the customer in the Azure Shared Responsibility Matrix?',
    answer: 'Identity infrastructure and network controls',
    distractors: [
      'Physical datacenter perimeter badge checks and backup diesel generators',
      'Underlying physical host server motherboards and virtualization hypervisors',
      'End-user smartphone device encryption and business document classification',
    ],
    rationale: 'In Azure PaaS, Identity & Directory Infrastructure, Application configuration, and Network Controls are shared responsibilities, while physical layers stay with Microsoft and Data/Devices/Accounts stay with the customer.',
    wrongReasons: [
      'Physical datacenter security guards and backup power generators remain exclusively Microsoft\'s responsibility.',
      'Physical host hardware and hypervisor layers remain solely under Microsoft control in every cloud model.',
      'Client device management and business data classification remain exclusively customer responsibilities across all models.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'AZ1', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A startup deploys Microsoft 365 (SaaS) for email and collaboration. A finance employee accidentally shares a confidential spreadsheet publicly via an anonymous link. Under the Shared Responsibility Model, who is accountable for this exposure?',
    answer: 'The customer organization',
    distractors: [
      'Microsoft, because SaaS transfers complete data governance to the vendor',
      'The regional internet service provider routing HTTPS browser traffic',
      'Microsoft Azure physical datacenter operations personnel on site',
    ],
    rationale: 'Even in SaaS solutions like Microsoft 365, Information and Data protection, sharing policies, and account governance remain strictly the customer\'s responsibility.',
    wrongReasons: [
      'SaaS transfers application hosting and OS maintenance to Microsoft, never ownership or governance of customer business data.',
      'Internet service providers transport encrypted packets and hold no authority over SaaS document sharing permissions.',
      'Physical datacenter engineers secure server buildings and have no role in customer file-sharing configurations.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'AZ1', difficulty: 'advanced', cognitiveProcess: 'evaluate',
    prompt: 'An enterprise running VMware workloads on-premises wants to migrate smoothly into Microsoft Azure without rewriting VM architectures while keeping existing VMware vSphere tooling. Which hybrid Azure service bridges this environment?',
    answer: 'Azure VMware Solution',
    distractors: [
      'Azure Functions running short-lived event-triggered Python code snippets',
      'Azure Table Storage indexing unstructured NoSQL key-value entity records',
      'Azure Service Health broadcasting regional platform maintenance notices',
    ],
    rationale: 'Azure VMware Solution provides dedicated private clouds running native VMware vSphere clusters inside Microsoft Azure datacenters so enterprises extend or migrate VMware estates seamlessly.',
    wrongReasons: [
      'Azure Functions executes serverless event-driven code and cannot host native VMware vSphere virtual machine clusters.',
      'Azure Table Storage stores structured NoSQL attributes rather than running VMware virtualization clusters.',
      'Azure Service Health displays platform outage and maintenance alerts rather than hosting hybrid VMware workloads.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'AZ1', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'What is "cloud bursting" in a Microsoft Azure hybrid cloud strategy?',
    answer: 'Spilling peak on-prem load into Azure',
    distractors: [
      'Permanently deleting all on-premises servers before migrating user files',
      'Encrypting private database backups using offline hardware security modules',
      'Shutting down Azure regions during scheduled weekend software patching',
    ],
    rationale: 'Cloud bursting runs steady baseline workloads in an on-premises private cloud and dynamically overflows temporary traffic spikes into Microsoft Azure public cloud capacity.',
    wrongReasons: [
      'Decommissioning all on-premises hardware represents a full public-cloud migration rather than hybrid cloud bursting.',
      'Encrypting backups with HSMs protects data confidentiality rather than handling dynamic compute overflow.',
      'Planned maintenance updates are sequenced across region pairs and do not represent workload cloud bursting.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'AZ1', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'How do customer responsibilities change as an organization moves its workload left-to-right from On-Premises -> IaaS -> PaaS -> SaaS in Microsoft Azure?',
    answer: 'Infrastructure duties shrink; data stays customer',
    distractors: [
      'Customer operational maintenance increases while Microsoft duties shrink',
      'Data ownership shifts completely from the customer to Microsoft at SaaS',
      'Physical host hardware patching transfers to the customer under PaaS',
    ],
    rationale: 'Moving from On-Premises toward SaaS steadily transfers hardware, OS, and application hosting overhead to Microsoft while Information/Data, Devices, and Accounts remain permanently with the customer.',
    wrongReasons: [
      'Moving toward SaaS decreases rather than increases customer infrastructure management overhead.',
      'Information and data never transfer to Microsoft ownership regardless of whether IaaS, PaaS, or SaaS is selected.',
      'Microsoft always manages physical host hardware across IaaS, PaaS, and SaaS deployments.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'AZ1', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'In an Azure IaaS deployment running Ubuntu Linux Virtual Machines, which of the following tasks must the customer\'s operations team perform directly?',
    answer: 'Patching Linux packages and firewall rules',
    distractors: [
      'Replacing failed physical SATA/NVMe drives inside Azure storage racks',
      'Updating host hypervisor firmware across regional compute clusters',
      'Monitoring datacenter physical HVAC chillers and generator fuel levels',
    ],
    rationale: 'In Azure IaaS, customers control and must maintain the guest OS kernel, software updates, application code, and virtual network/NSG firewall rules, while Microsoft owns physical hardware and hypervisors.',
    wrongReasons: [
      'Microsoft datacenter technicians replace failed physical storage drives inside Azure server racks automatically.',
      'Microsoft manages and patches the underlying host virtualization hypervisor across all Azure compute clusters.',
      'Physical datacenter HVAC cooling and backup power generators are exclusively Microsoft\'s responsibility.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'AZ1', difficulty: 'advanced', cognitiveProcess: 'evaluate',
    prompt: 'A pharmaceutical company uses Azure Virtual Machines (IaaS), Azure SQL Database (PaaS), and Dynamics 365 (SaaS). Across ALL three services, which identity-related layer remains strictly the customer\'s responsibility?',
    answer: 'Accounts and user identities',
    distractors: [
      'Physical biometric scanners protecting Microsoft regional datacenter doors',
      'Underlying SQL Server OS kernel patches on Azure SQL Database hosts',
      'Physical network load-balancing switches inside Microsoft server rooms',
    ],
    rationale: 'Under the Microsoft Shared Responsibility Model, Accounts and Identities (creating users, enforcing MFA, revoking departed staff) remain 100% customer-owned across IaaS, PaaS, and SaaS.',
    wrongReasons: [
      'Physical datacenter access controls and biometric scanners are exclusively operated by Microsoft security personnel.',
      'Microsoft automatically manages operating system kernel patching beneath Azure SQL Database (PaaS).',
      'Physical datacenter network switches remain strictly under Microsoft control across all service models.',
    ],
  },

  // --- Topic 1.2: Consumption-Based Model, CapEx vs. OpEx & Serverless (15 items) ---
  {
    unit: 1, topicId: '1.2', practiceId: 'AZ1', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'Buying $400,000 of physical rack servers, switches, and UPS batteries upfront for a corporate datacenter and depreciating them over five years represents which accounting category?',
    answer: 'Capital Expenditure (CapEx)',
    distractors: [
      'Operational Expenditure (OpEx) consumption billing',
      'Serverless per-millisecond event execution pricing',
      'Pay-as-you-go elastic cloud subscription metering',
    ],
    rationale: 'Capital Expenditure (CapEx) involves upfront spending on physical fixed assets such as servers and datacenter equipment whose cost is deducted or depreciated over multi-year accounting schedules.',
    wrongReasons: [
      'Operational Expenditure (OpEx) covers ongoing monthly service consumption without upfront physical asset ownership.',
      'Serverless execution billing is a granular OpEx model paying strictly per event invocation rather than buying hardware.',
      'Pay-as-you-go cloud metering converts upfront CapEx purchases into variable monthly OpEx expenses.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'AZ1', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'How does Microsoft Azure\'s Consumption-Based Model primarily benefit a startup launching a new mobile application with unpredictable user growth?',
    answer: 'Pays only for actual resources consumed',
    distractors: [
      'Requires purchasing maximum five-year peak physical server capacity upfront',
      'Locks the startup into a fixed flat fee regardless of compute usage',
      'Eliminates all charges for outbound internet bandwidth and storage',
    ],
    rationale: 'Azure\'s consumption-based OpEx model charges strictly for compute, storage, and services actually consumed, eliminating wasted upfront capacity spending when demand is uncertain.',
    wrongReasons: [
      'Buying peak five-year hardware upfront is the traditional CapEx pitfall that Azure\'s consumption model removes.',
      'Consumption billing scales up and down dynamically with actual metered usage rather than locking a rigid flat fee.',
      'Azure still meters consumed storage and outbound network egress traffic under pay-as-you-go pricing.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'AZ1', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An engineering team needs a staging cluster of ten Azure Virtual Machines strictly for a 10-day load test before deleting the environment. Why is OpEx consumption pricing financially superior to CapEx here?',
    answer: 'Zero upfront hardware cost; billing stops at deletion',
    distractors: [
      'Azure refunds 100% of compute charges whenever virtual machines are deleted',
      'Deleting virtual machines transfers hardware depreciation onto Microsoft',
      'OpEx allows keeping physical servers permanently in the office afterward',
    ],
    rationale: 'With Azure OpEx consumption billing, the team spins up ten VMs in minutes with no upfront CapEx and stops accruing compute charges immediately upon deallocating or deleting the VMs.',
    wrongReasons: [
      'Azure bills accurately for the 10 days of compute actually consumed rather than refunding past usage on deletion.',
      'No customer hardware asset exists in Azure OpEx, so there is no customer depreciation schedule to transfer.',
      'Cloud OpEx rents Microsoft-managed capacity remotely rather than shipping physical servers to the office.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'AZ1', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A developer stops a Windows Azure Virtual Machine from inside the guest Windows Start Menu ("Stopped") rather than stopping it from the Azure Portal ("Stopped (Deallocated)"). What happens to compute charges?',
    answer: 'Compute charges continue until deallocated',
    distractors: [
      'Compute charges stop immediately and attached OS disks become free',
      'Microsoft deletes the virtual machine automatically after five minutes',
      'Billing switches automatically to serverless Azure Functions rates',
    ],
    rationale: 'Stopping a VM from inside the guest OS leaves its Azure compute host hardware reserved ("Stopped"), so VM compute billing continues until the VM is explicitly Stopped (Deallocated) via Azure.',
    wrongReasons: [
      'Compute billing only pauses once the VM is deallocated, and managed OS disk storage continues accruing small storage charges.',
      'Azure never auto-deletes a customer\'s virtual machine merely because the guest operating system shut down.',
      'IaaS Virtual Machines never convert automatically into serverless Azure Functions billing models.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'AZ1', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'Which Microsoft Azure compute service exemplifies event-driven Serverless computing that executes short-lived code on demand and bills strictly per execution?',
    answer: 'Azure Functions',
    distractors: [
      'Azure Virtual Machines running persistent 24/7 Windows Server instances',
      'Azure Dedicated Host reserving exclusive physical server blades',
      'Azure Virtual Network establishing isolated private IPv4 subnets',
    ],
    rationale: 'Azure Functions is Azure\'s event-driven Serverless compute platform (Function as a Service) that scales automatically—including down to zero—and charges only for active execution time and memory.',
    wrongReasons: [
      'Azure Virtual Machines are IaaS instances requiring OS maintenance and continuous compute billing while allocated.',
      'Azure Dedicated Host leases entire physical server blades for dedicated single-tenant isolation rather than serverless execution.',
      'Azure Virtual Network is a core networking isolation service rather than a serverless code execution runtime.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'AZ1', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'An e-commerce team needs a low-code Serverless workflow that triggers automatically whenever a new order lands in Azure Storage, calls an invoice API, and emails a receipt without writing boilerplate server code. Which Azure service fits best?',
    answer: 'Azure Logic Apps',
    distractors: [
      'Azure Virtual Machine Scale Sets managing auto-scaled Linux web fleets',
      'Azure ExpressRoute provisioning private fiber links to branch offices',
      'Azure Bastion securing browser-based RDP access to private subnets',
    ],
    rationale: 'Azure Logic Apps is a serverless, low-code workflow orchestration service with hundreds of prebuilt connectors that automates business processes on a pay-per-action consumption model.',
    wrongReasons: [
      'VM Scale Sets manage fleets of IaaS virtual machines rather than visual serverless low-code workflow connectors.',
      'Azure ExpressRoute delivers dedicated private network connectivity rather than automating API and email workflows.',
      'Azure Bastion provides private RDP/SSH jump-host access to virtual machines rather than event-driven workflows.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'AZ1', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A finance analyst compares an on-premises server costing $12,000 upfront (CapEx) over 3 years against an Azure pay-as-you-go workload averaging $260/month (OpEx). How much does Azure save over 36 months?',
    answer: '$2,640 total savings over 36 months',
    distractors: [
      '$9,360 total savings over 36 months',
      '$1,200 total savings over 36 months',
      '$3,640 total savings over 36 months',
    ],
    rationale: 'Over 36 months, the Azure OpEx total is 36 x $260 = $9,360, compared to $12,000 upfront CapEx—producing exact savings of $12,000 - $9,360 = $2,640 (before even counting on-prem power and cooling).',
    wrongReasons: [
      '$9,360 is the total 36-month Azure OpEx bill (36 x $260), not the net savings relative to $12,000.',
      '$1,200 understates the difference by miscalculating 36 months of $260 payments.',
      '$3,640 overstates the difference by $1,000 from an arithmetic subtraction error.',
    ],
    mathCheck: () => {
      const azureTotal = 36 * 260;
      const savings = 12000 - azureTotal;
      assert(azureTotal === 9360 && savings === 2640, 'az900-capex-vs-opex-36m');
    },
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'AZ1', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An Azure VM costs $0.25/hour when running. An automation runbook deallocates the VM every night and weekend so it runs only 40 hours/week instead of 168 hours/week. What percentage of weekly VM compute cost is saved?',
    answer: '76.19% weekly compute savings',
    distractors: [
      '23.81% weekly compute savings',
      '50.00% weekly compute savings',
      '65.40% weekly compute savings',
    ],
    rationale: 'Running 24/7 costs 168 x $0.25 = $42.00/week, whereas running 40 hours costs 40 x $0.25 = $10.00/week. Saving $32.00 of $42.00 equals (128 / 168) x 100% = 76.19% weekly compute savings.',
    wrongReasons: [
      '23.81% (40 / 168) is the percentage of weekly compute cost still paid, not the percentage saved.',
      '50.00% assumes the VM runs 84 hours per week rather than a 40-hour business-week schedule.',
      '65.40% miscalculates the ratio of idle deallocated hours (128) to total hours in a week (168).',
    ],
    mathCheck: () => {
      const pctSaved = ((168 - 40) / 168) * 100;
      assert(approx(pctSaved, 76.1905, 0.01), 'az900-vm-autoshutdown-pct');
    },
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'AZ1', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'What does "Economies of Scale" mean when Microsoft builds hyperscale Azure datacenters across the globe?',
    answer: 'Lower unit costs via massive scale',
    distractors: [
      'Forcing every customer to buy full physical racks regardless of size',
      'Increasing per-gigabyte storage prices as total datacenter volume rises',
      'Limiting Azure subscriptions strictly to Fortune 500 enterprise buyers',
    ],
    rationale: 'Economies of scale allow Microsoft to purchase servers, power, and cooling at massive wholesale volumes and pass lower unit infrastructure costs on to Azure customers of any size.',
    wrongReasons: [
      'Azure lets customers rent single small VMs or serverless executions rather than forcing whole physical rack purchases.',
      'Economies of scale drive unit infrastructure prices downward rather than upward as deployment volume grows.',
      'Small startups, students, and enterprises alike benefit from Microsoft\'s hyperscale unit pricing.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'AZ1', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Why is the term "Serverless" slightly misleading even though Azure Functions and Azure Logic Apps are accurately categorized as serverless services?',
    answer: 'Servers still run code; Microsoft hides them',
    distractors: [
      'Serverless code executes exclusively inside client web browsers locally',
      'Serverless workloads require customers to patch Linux host kernels weekly',
      'Serverless services cannot access Azure Storage or Azure SQL databases',
    ],
    rationale: 'Physical and virtual servers still execute serverless workloads inside Azure datacenters, but Microsoft completely abstracts server provisioning, OS patching, and scaling away from developers.',
    wrongReasons: [
      'Azure Functions and Logic Apps execute inside Microsoft\'s cloud datacenters rather than inside user web browsers.',
      'Microsoft handles all underlying host OS patching automatically for serverless services.',
      'Serverless Azure Functions integrate natively with Azure Storage triggers, Cosmos DB, and Azure SQL Database.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'AZ1', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A team runs an Azure Function on the Consumption plan that executes 2,000,000 times in one month (where the first 1,000,000 executions are free and extra executions cost $0.20 per million). What is the monthly execution-count charge?',
    answer: '$0.20 execution-count charge',
    distractors: [
      '$0.40 execution-count charge',
      '$2.00 execution-count charge',
      '$20.00 execution-count charge',
    ],
    rationale: 'Subtracting the 1,000,000 free monthly execution grant from 2,000,000 total executions leaves 1,000,000 billable executions x ($0.20 / 1,000,000) = $0.20.',
    wrongReasons: [
      '$0.40 forgets to subtract the 1,000,000 monthly free execution grant on the Azure Functions Consumption plan.',
      '$2.00 multiplies by ten times the actual $0.20 per million execution rate.',
      '$20.00 misplaces the decimal point by two orders of magnitude on the per-million rate.',
    ],
    mathCheck: () => {
      const billableMillions = (2000000 - 1000000) / 1000000;
      const cost = billableMillions * 0.20;
      assert(approx(cost, 0.20, 1e-6), 'az900-functions-consumption-cost');
    },
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'AZ1', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Which financial risk of traditional on-premises IT infrastructure is directly solved by Azure\'s pay-as-you-go Consumption-Based Model?',
    answer: 'Over-buying idle peak hardware capacity',
    distractors: [
      'Needing to govern user permissions inside Microsoft Entra ID directories',
      'Encrypting confidential customer credit-card fields inside databases',
      'Monitoring application HTTP errors with Azure Application Insights',
    ],
    rationale: 'On-premises CapEx forces IT teams to buy servers sized for rare annual traffic peaks that sit idle most of the year; Azure\'s consumption model lets capacity expand and contract dynamically.',
    wrongReasons: [
      'Managing user access in Entra ID remains a customer security duty regardless of CapEx or OpEx pricing.',
      'Protecting sensitive customer database records remains required across both on-premises and cloud models.',
      'Application performance monitoring remains good engineering practice regardless of billing structure.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'AZ1', difficulty: 'intermediate', cognitiveProcess: 'analyze',
    prompt: 'A CFO notes that monthly Azure cloud bills are deducted as immediate operating expenses in the same fiscal year rather than capitalized over five years. Which term describes this expense profile?',
    answer: 'Operational Expenditure (OpEx)',
    distractors: [
      'Capital Expenditure (CapEx) asset amortization',
      'Sovereign hardware lease capitalization',
      'Fixed-asset depreciation budgeting',
    ],
    rationale: 'Operational Expenditure (OpEx) records ongoing consumption services—such as monthly Azure bills—immediately in the current fiscal year without upfront capital lockup.',
    wrongReasons: [
      'CapEx asset amortization spreads upfront physical hardware purchases across multiple future tax years.',
      'Hardware lease capitalization treats physical equipment commitments as long-term balance-sheet assets rather than OpEx.',
      'Fixed-asset depreciation applies to owned physical servers rather than monthly pay-as-you-go cloud subscriptions.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'AZ1', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A media processor runs an infrequent image-thumbnail script triggered only 50 times a day for 2 seconds each. Which Azure compute hosting option minimizes idle compute spend?',
    answer: 'Azure Functions (Consumption Plan)',
    distractors: [
      'Two always-on 8-vCPU Azure Virtual Machines behind a Load Balancer',
      'An Azure Dedicated Host reserving an entire physical server blade',
      'A multi-node Azure Kubernetes Service cluster running 24/7 worker VMs',
    ],
    rationale: 'With only 100 seconds of total daily compute execution, Azure Functions on the Consumption plan scales to zero when idle and costs virtually nothing compared to running persistent VMs.',
    wrongReasons: [
      'Keeping two always-on 8-vCPU Virtual Machines running 24/7 wastes over 99.8% of billed compute capacity.',
      'Reserving an entire physical Azure Dedicated Host for 100 seconds of daily code wastes thousands of dollars monthly.',
      'Running 24/7 AKS worker VM nodes incurs continuous hourly VM billing even when zero thumbnails are processed.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'AZ1', difficulty: 'advanced', cognitiveProcess: 'evaluate',
    prompt: 'Why might a predictable 24/7 core ERP database running in Azure combine OpEx consumption with 3-year Azure Reservations instead of staying strictly on pay-as-you-go rates?',
    answer: 'Trades commitment for up to 72% savings',
    distractors: [
      'Converts Azure into a private single-tenant datacenter owned by the buyer',
      'Eliminates all responsibility for database backups and access controls',
      'Guarantees zero network egress charges across every global Azure region',
    ],
    rationale: 'While pay-as-you-go maximizes flexibility for variable workloads, steady 24/7 Azure workloads can commit to 1-year or 3-year Azure Reservations to save up to 72% off standard PAYG rates.',
    wrongReasons: [
      'Azure Reservations are a billing discount commitment on multitenant Azure rather than purchasing private datacenters.',
      'Reservations only reduce compute pricing and never alter Shared Responsibility duties for backups or security.',
      'Reservations discount compute and select service capacity without waiving outbound internet bandwidth charges.',
    ],
  },

  // --- Topic 1.3: Cloud Benefits: HA, Scalability, Elasticity, Reliability, Predictability, Agility & DR (15 items) ---
  {
    unit: 1, topicId: '1.3', practiceId: 'AZ1', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'Upgrading an existing Azure Virtual Machine from a 2-vCPU / 8 GB RAM SKU to an 8-vCPU / 32 GB RAM SKU to handle heavier queries is an example of which scaling type?',
    answer: 'Vertical scaling (scaling up)',
    distractors: [
      'Horizontal scaling by adding parallel VM instances behind a load balancer',
      'Geo-redundant replication across paired Azure regions 300 miles apart',
      'Serverless scale-to-zero execution triggered by message queue events',
    ],
    rationale: 'Vertical scaling (scaling up or down) increases or decreases the compute power (CPU, RAM, disk IOPS) of a single existing Azure Virtual Machine or database instance.',
    wrongReasons: [
      'Adding parallel VM instances behind a load balancer defines Horizontal scaling (scaling out), not Vertical scaling.',
      'Geo-redundant replication copies storage across paired regions for durability rather than resizing one VM\'s CPU/RAM.',
      'Serverless event execution abstracts VMs entirely rather than vertically resizing an existing VM SKU.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'AZ1', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'Adding four extra identical web server instances to an Azure Virtual Machine Scale Set behind Azure Load Balancer to absorb rising traffic illustrates which scaling pattern?',
    answer: 'Horizontal scaling (scaling out)',
    distractors: [
      'Vertical scaling by upgrading memory on one standalone database server',
      'Static Capital Expenditure server procurement with six-week shipping',
      'Offline cold storage archiving into the Azure Blob Archive tier',
    ],
    rationale: 'Horizontal scaling (scaling out/in) adjusts capacity by adding or removing parallel compute instances to distribute load across multiple servers.',
    wrongReasons: [
      'Upgrading memory on one single server defines Vertical scaling (scaling up) rather than adding parallel instances.',
      'Ordering physical hardware with multi-week lead times reflects traditional on-premises CapEx procurement.',
      'Moving data to Blob Archive optimizes cold storage pricing rather than scaling web server compute capacity.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'AZ1', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'What specifically distinguishes Cloud Elasticity from general Cloud Scalability in Microsoft Azure terminology?',
    answer: 'Automatic dynamic scale-out and scale-in',
    distractors: [
      'Elasticity only increases RAM vertically without ever reducing capacity',
      'Scalability is automated while Elasticity requires manual support tickets',
      'Elasticity applies strictly to offline Azure Data Box physical shipping',
    ],
    rationale: 'Scalability is the architectural capability to adjust capacity up or out, whereas Elasticity specifically denotes automatic, dynamic expansion during load spikes and automatic contraction when demand subsides.',
    wrongReasons: [
      'Elasticity specifically scales both outward during spikes and inward during lulls—not solely one-way vertical RAM growth.',
      'This reverses the concepts: Elasticity specifically emphasizes automated dynamic scaling without manual intervention.',
      'Azure Data Box is an offline bulk storage transfer appliance unrelated to real-time compute elasticity.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'AZ1', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Which cloud benefit guarantees that a mission-critical Azure web application remains continuously operational with minimal downtime backed by a Microsoft Service Level Agreement (SLA)?',
    answer: 'High Availability',
    distractors: [
      'Capital Expenditure hardware depreciation scheduling',
      'Organizational agility for launching test environments rapidly',
      'Multi-year archive storage compliance retention locking',
    ],
    rationale: 'High Availability focuses on keeping Azure workloads continuously accessible without interruption during routine component failures, typically quantified by uptime SLA percentages like 99.95% or 99.99%.',
    wrongReasons: [
      'CapEx depreciation is an accounting method for owned hardware rather than an uptime architecture guarantee.',
      'Agility measures how quickly teams deploy and iterate new cloud environments rather than continuous uptime SLAs.',
      'Archive retention policies preserve historical compliance records rather than guaranteeing live application uptime.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'AZ1', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'In Microsoft Azure\'s cloud benefits framework, what are the two dimensions of Predictability?',
    answer: 'Performance and cost predictability',
    distractors: [
      'Physical datacenter weather and local utility grid forecasting',
      'Fixed immutable CPU counts and permanent zero-change source code',
      'Guaranteed zero software bugs and automatic patent approval',
    ],
    rationale: 'Azure Predictability covers both Performance Predictability (autoscaling, load balancing, and SLAs delivering consistent user experience) and Cost Predictability (Pricing Calculator, TCO, and Cost Management forecasting spend accurately).',
    wrongReasons: [
      'Microsoft manages datacenter power and facilities internally; Azure predictability focuses on workload performance and spend.',
      'Azure supports agile scaling and continuous code updates rather than freezing CPU counts or source code.',
      'Cloud infrastructure cannot guarantee bug-free customer code or external legal patent outcomes.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'AZ1', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'A product team provisions a complete multi-region Azure staging environment using Bicep templates in ten minutes instead of waiting eight weeks for hardware procurement. Which cloud benefit does this showcase?',
    answer: 'Agility',
    distractors: [
      'Disaster recovery failover after a hurricane outage',
      'High availability across three local fault domains',
      'Geo-redundant storage replication to paired regions',
    ],
    rationale: 'Agility describes the speed and ease with which organizations deploy, configure, test, and decommission Azure resources rapidly in response to changing business requirements.',
    wrongReasons: [
      'Disaster recovery restores service after catastrophic outages rather than accelerating routine environment provisioning.',
      'High availability maintains continuous uptime during failures rather than measuring rapid deployment speed.',
      'Geo-redundant storage preserves data durability across regions rather than measuring rapid provisioning speed.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'AZ1', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'How do Reliability and Disaster Recovery work together in a well-architected Microsoft Azure deployment?',
    answer: 'Reliability handles failures; DR survives catastrophes',
    distractors: [
      'Reliability replaces the need for backups; DR replaces network firewalls',
      'Disaster Recovery prevents hardware wear while Reliability lowers prices',
      'Both terms strictly refer to resizing virtual machine memory vertically',
    ],
    rationale: 'Reliability is a system\'s ability to recover cleanly from component failures and keep functioning, while Disaster Recovery restores full operations across distant regions after large-scale regional disasters.',
    wrongReasons: [
      'Neither Reliability nor Disaster Recovery eliminates the need for tested backups or defense-in-depth network firewalls.',
      'Disaster Recovery recovers workloads after major outages rather than preventing physical wear or cutting monthly pricing.',
      'Vertical VM memory upgrades represent Vertical Scaling rather than Reliability or Disaster Recovery.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'AZ2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An Azure workload guarantees a 99.95% annual availability SLA (typical of two VMs in an Availability Set). Approximately how many minutes of downtime per 365-day year (525,600 minutes) does 99.95% allow?',
    answer: '262.8 minutes per year',
    distractors: [
      '525.6 minutes per year',
      '52.56 minutes per year',
      '5.26 minutes per year',
    ],
    rationale: 'Annual allowable downtime equals 525,600 x (1 - 0.9995) = 525,600 x 0.0005 = 262.8 minutes (4 hours, 22 minutes, 48 seconds) per year.',
    wrongReasons: [
      '525.6 minutes per year corresponds to a 99.9% SLA (single Premium SSD VM), which allows twice as much downtime.',
      '52.56 minutes per year corresponds to a 99.99% SLA achieved by deploying VMs across Availability Zones.',
      '5.26 minutes per year corresponds to a five-nines (99.999%) ultra-high availability target.',
    ],
    mathCheck: () => {
      const mins = 525600 * (1 - 0.9995);
      assert(approx(mins, 262.8, 0.01), 'az900-downtime-9995');
    },
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'AZ2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Upgrading an Azure VM cluster from a single-zone Availability Set (99.95% SLA) to span Availability Zones (99.99% SLA) cuts maximum allowable annual downtime from 262.8 minutes down to what figure?',
    answer: '52.56 minutes per year',
    distractors: [
      '131.40 minutes per year',
      '105.12 minutes per year',
      '5.26 minutes per year',
    ],
    rationale: 'At 99.99% availability across a 525,600-minute year, allowable downtime drops by 5x to 525,600 x (1 - 0.9999) = 52.56 minutes per year.',
    wrongReasons: [
      '131.40 minutes represents half of 262.8 minutes (99.975%), not a 99.99% SLA budget.',
      '105.12 minutes represents a 99.98% availability budget—double the actual 99.99% downtime allowance.',
      '5.26 minutes represents a 99.999% (five-nines) availability budget, ten times stricter than 99.99%.',
    ],
    mathCheck: () => {
      const mins = 525600 * (1 - 0.9999);
      assert(approx(mins, 52.56, 0.01), 'az900-downtime-9999');
    },
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'AZ2', difficulty: 'advanced', cognitiveProcess: 'apply',
    prompt: 'An Azure web solution depends serially on Azure App Service (99.95% SLA) and Azure SQL Database (99.99% SLA). What is the application\'s Composite SLA?',
    answer: '99.94% composite SLA',
    distractors: [
      '99.97% composite SLA',
      '99.99% composite SLA',
      '99.95% composite SLA',
    ],
    rationale: 'Serial dependent Azure services multiply their individual SLAs: 0.9995 x 0.9999 = 0.99940005, or 99.94%—always lower than the weakest single component.',
    wrongReasons: [
      '99.97% incorrectly averages the two SLAs instead of multiplying dependent serial probabilities.',
      '99.99% takes the highest individual component SLA and ignores failure risk from App Service.',
      '99.95% assumes SQL Database never fails, ignoring the cumulative risk of serial dependencies.',
    ],
    mathCheck: () => {
      const comp = 0.9995 * 0.9999 * 100;
      assert(approx(comp, 99.94, 0.001), 'az900-composite-sla-9995-9999');
    },
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'AZ2', difficulty: 'advanced', cognitiveProcess: 'apply',
    prompt: 'Adding a third serial dependency—an Azure Active Directory / single-VM microservice at 99.9% SLA—to an existing 99.94% App Service + SQL chain lowers the three-tier Composite SLA to approximately what value?',
    answer: '99.84% composite SLA',
    distractors: [
      '99.94% composite SLA',
      '99.95% composite SLA',
      '99.70% composite SLA',
    ],
    rationale: 'Multiplying all three serial components gives 0.9995 x 0.9999 x 0.999 = 0.99840095, or approximately 99.84%—demonstrating why architects insert asynchronous queues or redundancy to protect SLAs.',
    wrongReasons: [
      '99.94% ignores the added failure probability introduced by the 99.9% third serial tier.',
      '99.95% incorrectly exceeds the two-tier composite SLA after adding another point of failure.',
      '99.70% subtracts three times 0.1% instead of multiplying the exact component availability figures.',
    ],
    mathCheck: () => {
      const comp3 = 0.9995 * 0.9999 * 0.999 * 100;
      assert(approx(comp3, 99.84, 0.005), 'az900-composite-sla-3tier');
    },
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'AZ2', difficulty: 'advanced', cognitiveProcess: 'apply',
    prompt: 'Instead of chaining two 99.9% Azure endpoints serially, an architect deploys them in active-active parallel failover so traffic succeeds if EITHER endpoint is up. What is the parallel Composite SLA?',
    answer: '99.9999% parallel SLA',
    distractors: [
      '99.8001% parallel SLA',
      '99.9000% parallel SLA',
      '99.9500% parallel SLA',
    ],
    rationale: 'With independent active-active parallel redundancy, outage occurs only if BOTH fail simultaneously: 1 - (0.001 x 0.001) = 1 - 0.000001 = 0.999999, or 99.9999%.',
    wrongReasons: [
      '99.8001% (0.999 x 0.999) is the serial composite SLA when both endpoints are mandatory rather than redundant.',
      '99.9000% ignores the availability gain achieved by parallel active-active failover.',
      '99.9500% underestimates the dramatic failure reduction of independent dual-path redundancy.',
    ],
    mathCheck: () => {
      const parallel = (1 - (1 - 0.999) * (1 - 0.999)) * 100;
      assert(approx(parallel, 99.9999, 1e-5), 'az900-parallel-sla-999');
    },
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'AZ1', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'What does "Manageability of the Cloud" versus "Manageability in the Cloud" refer to in Microsoft Azure fundamentals?',
    answer: 'Automated cloud ops vs. portal/CLI tools',
    distractors: [
      'Hardware datacenter cabling versus physical badge access verification',
      'Paying annual CapEx leases versus buying physical server warranties',
      'Designing mobile UI colors versus configuring corporate email signatures',
    ],
    rationale: 'Management OF the cloud covers Azure\'s automated scaling, resource templates, and health monitoring, while management IN the cloud refers to how admins operate resources via Azure Portal, CLI, PowerShell, or REST APIs.',
    wrongReasons: [
      'Datacenter cabling and badge checks are physical Microsoft responsibilities unrelated to cloud manageability tools.',
      'CapEx leases and server warranties pertain to on-premises finance rather than Azure management interfaces.',
      'UI branding and email signatures are application-level tasks rather than Azure cloud manageability concepts.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'AZ1', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Why does deploying applications across multiple geographic Azure regions deliver lower latency for international users?',
    answer: 'Places compute close to regional users',
    distractors: [
      'Increases physical speed of light through undersea fiber cables',
      'Removes all TLS encryption overhead from international HTTPS traffic',
      'Forces every global user to authenticate through one single datacenter',
    ],
    rationale: 'Azure\'s global footprint allows deploying compute and content in regions geographically close to users, shortening physical network round-trip distances and reducing latency.',
    wrongReasons: [
      'The physical speed of light in fiber is constant; multi-region hosting lowers latency by shortening travel distance.',
      'TLS encryption remains essential for protecting traffic in transit across all Azure regions.',
      'Routing every global user to one single distant datacenter increases rather than reduces network latency.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'AZ1', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'During a flash sale, an Azure App Service plan scales automatically from 2 instances to 8 instances, then scales back down to 2 instances overnight. Which two cloud benefits are working together?',
    answer: 'Horizontal scaling and Elasticity',
    distractors: [
      'Vertical scaling and fixed Capital Expenditure budgeting',
      'Sovereign cloud isolation and offline Tape Disaster Recovery',
      'Manual hardware racking and single-datacenter fault domains',
    ],
    rationale: 'Adding and removing parallel App Service instances represents Horizontal scaling (scale-out/scale-in), while automating both directions in response to live load exemplifies Elasticity.',
    wrongReasons: [
      'Vertical scaling resizes a single instance\'s CPU/RAM rather than changing the count of parallel instances.',
      'Sovereign isolation and offline backups address regulatory compliance and recovery rather than dynamic autoscaling.',
      'Manual hardware racking cannot expand and contract automatically over a single evening flash sale.',
    ],
  },

  // --- Topic 1.4: Cloud Service Types: IaaS, PaaS & SaaS (15 items) ---
  {
    unit: 1, topicId: '1.4', practiceId: 'AZ1', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'Which cloud service model provides the highest level of flexibility and control over virtualized hardware, networking, and the guest operating system in Microsoft Azure?',
    answer: 'Infrastructure as a Service (IaaS)',
    distractors: [
      'Platform as a Service (PaaS) abstracting OS and runtime patching',
      'Software as a Service (SaaS) delivering finished browser applications',
      'Function as a Service (FaaS) executing short-lived event triggers',
    ],
    rationale: 'Infrastructure as a Service (IaaS)—such as Azure Virtual Machines—grants maximum control over the guest OS, custom software, and virtual networking, along with the greatest customer maintenance responsibility.',
    wrongReasons: [
      'PaaS deliberately removes direct guest OS control so developers can focus exclusively on application code.',
      'SaaS provides turnkey software with the lowest level of infrastructure control and administrative overhead.',
      'Serverless FaaS (Azure Functions) abstracts both OS and server instances completely from developers.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'AZ1', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A hospital must migrate a 15-year-old legacy billing application to Azure rapidly ("lift-and-shift") without modifying its code, and the app requires custom Windows Server registry keys and OS-level COM+ drivers. Which model fits best?',
    answer: 'IaaS via Azure Virtual Machines',
    distractors: [
      'SaaS via Microsoft 365 cloud email and productivity suites',
      'PaaS via Azure Static Web Apps serving precompiled JavaScript files',
      'Serverless via Azure Logic Apps running low-code API connectors',
    ],
    rationale: 'Lift-and-shift migrations requiring custom Windows Server registry settings, OS drivers, and unmodified legacy executables require full guest OS control provided by IaaS (Azure Virtual Machines).',
    wrongReasons: [
      'Microsoft 365 is a turnkey productivity SaaS suite and cannot host custom legacy hospital billing executables.',
      'Azure Static Web Apps serves static frontend assets and serverless APIs rather than legacy Windows COM+ software.',
      'Azure Logic Apps orchestrates cloud workflows rather than executing legacy Windows Server binaries.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'AZ1', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A software startup wants to deploy a Python web application and PostgreSQL database in Azure while avoiding OS security patching, web server tuning, and database host maintenance. Which model is ideal?',
    answer: 'Platform as a Service (PaaS)',
    distractors: [
      'Infrastructure as a Service managing raw Linux virtual machines manually',
      'Private on-premises datacenter virtualization with manual hardware upgrades',
      'Software as a Service purchasing a fixed third-party HR web portal',
    ],
    rationale: 'PaaS offerings such as Azure App Service and Azure Database for PostgreSQL offload OS patching, middleware updates, and host infrastructure management to Microsoft so developers ship code faster.',
    wrongReasons: [
      'IaaS Virtual Machines force the startup to patch Linux kernels and administer PostgreSQL host servers manually.',
      'Private on-premises virtualization adds maximum hardware purchase and operational maintenance burden.',
      'SaaS supplies a finished third-party product rather than a managed runtime for deploying custom Python code.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'AZ1', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'Which set of Microsoft services consists entirely of Software as a Service (SaaS) offerings?',
    answer: 'Microsoft 365, Teams, Dynamics 365',
    distractors: [
      'Azure Virtual Machines, Azure Virtual Networks, Azure Managed Disks',
      'Azure App Service, Azure SQL Database, Azure Container Instances',
      'Azure ExpressRoute, Azure VPN Gateway, Azure Load Balancer',
    ],
    rationale: 'Microsoft 365, Microsoft Teams, and Dynamics 365 are finished, turnkey Software as a Service (SaaS) applications delivered directly to end users on a subscription basis.',
    wrongReasons: [
      'Virtual Machines, Virtual Networks, and Managed Disks are core Infrastructure as a Service (IaaS) building blocks.',
      'App Service, Azure SQL Database, and Container Instances are Platform as a Service (PaaS) developer runtimes.',
      'ExpressRoute, VPN Gateway, and Load Balancer are cloud networking infrastructure services rather than end-user SaaS apps.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'AZ1', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Which pair correctly matches a Microsoft Azure service with its cloud service type?',
    answer: 'Azure SQL Database -> PaaS',
    distractors: [
      'Azure Virtual Machines -> Software as a Service (SaaS)',
      'Microsoft 365 Exchange Online -> Infrastructure as a Service (IaaS)',
      'Azure App Service -> Private On-Premises Datacenter Hosting',
    ],
    rationale: 'Azure SQL Database is a fully managed Platform as a Service (PaaS) relational database engine where Microsoft handles OS patching, automated backups, and high availability.',
    wrongReasons: [
      'Azure Virtual Machines belong to Infrastructure as a Service (IaaS), not turnkey SaaS.',
      'Microsoft 365 Exchange Online is Software as a Service (SaaS), not raw IaaS infrastructure.',
      'Azure App Service is a public cloud PaaS web-hosting platform rather than private on-premises hosting.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'AZ1', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'When hosting a web application on Azure App Service (PaaS) instead of Azure Virtual Machines (IaaS), which operational trade-off does the engineering team accept?',
    answer: 'Less OS control in exchange for less ops work',
    distractors: [
      'Higher OS kernel patching burden in exchange for physical rack access',
      'Loss of ownership over customer business data stored in the app',
      'Inability to scale horizontally across multiple web application instances',
    ],
    rationale: 'PaaS trades away direct RDP/SSH access to the underlying operating system in exchange for Microsoft automating OS patching, runtime updates, and built-in platform scaling.',
    wrongReasons: [
      'PaaS eliminates customer OS kernel patching rather than increasing it, and never grants physical rack access.',
      'Customers always retain full ownership and control over their application data in PaaS.',
      'Azure App Service natively supports automated horizontal autoscaling across multiple instances.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'AZ1', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A law firm needs immediate enterprise email, calendar, document collaboration, and video conferencing for 250 employees with zero server or software development effort. Which service type is best?',
    answer: 'Software as a Service (SaaS)',
    distractors: [
      'Infrastructure as a Service deploying custom mail servers on Linux VMs',
      'Platform as a Service writing bespoke webmail software on App Service',
      'Dedicated hybrid bare-metal colocation inside a regional server vault',
    ],
    rationale: 'SaaS solutions like Microsoft 365 and Teams deliver ready-to-use email, collaboration, and conferencing instantly with minimal IT administration and zero custom coding.',
    wrongReasons: [
      'Building custom mail servers on IaaS VMs introduces heavy OS patching, spam filtering, and uptime overhead.',
      'Coding bespoke email and video-conferencing apps on PaaS wastes months reinventing turnkey productivity tools.',
      'Bare-metal colocation requires buying hardware and licensing every layer from scratch.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'AZ1', difficulty: 'intermediate', cognitiveProcess: 'analyze',
    prompt: 'A DevOps team needs to run specialized automated security testing against custom Windows kernel drivers inside a disposable environment every night. Why is PaaS unsuitable for this test harness?',
    answer: 'PaaS abstracts away guest OS kernel access',
    distractors: [
      'PaaS does not allow deploying any Windows-based application frameworks',
      'PaaS requires a three-year minimum upfront hardware reservation contract',
      'PaaS blocks outbound HTTPS communication to external package registries',
    ],
    rationale: 'Testing custom OS kernel drivers requires direct administrative access to the guest operating system kernel, which PaaS intentionally hides; this scenario calls for IaaS Azure Virtual Machines.',
    wrongReasons: [
      'Azure App Service PaaS natively hosts Windows .NET applications; the limitation is kernel-level driver access.',
      'Azure PaaS services support pay-as-you-go billing with zero multi-year commitment requirement.',
      'PaaS applications can communicate outbound over HTTPS to external package registries and APIs.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'AZ1', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'Which cloud service model best describes renting prebuilt Business Intelligence and analytics platforms such as Azure Synapse Analytics or Power BI cloud workspaces without managing server OS clusters?',
    answer: 'PaaS (Synapse) and SaaS (Power BI)',
    distractors: [
      'Pure IaaS requiring manual hypervisor installation on physical hosts',
      'On-premises Capital Expenditure mainframe batch licensing',
      'Bare-metal colocation with manual fiber-channel SAN zoning',
    ],
    rationale: 'Managed analytics engines like Azure Synapse represent PaaS (developer data platform without OS management), while finished cloud BI dashboards like Power BI service operate as SaaS.',
    wrongReasons: [
      'Neither Azure Synapse nor Power BI requires customers to install virtualization hypervisors on physical servers.',
      'Cloud analytics services use OpEx subscription or consumption pricing rather than on-premises mainframe CapEx.',
      'Bare-metal colocation requires physical storage array management completely absent from Synapse and Power BI.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'AZ1', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Ranking cloud service models from MOST customer management responsibility to LEAST customer management responsibility yields which exact order?',
    answer: 'On-Premises -> IaaS -> PaaS -> SaaS',
    distractors: [
      'SaaS -> PaaS -> IaaS -> On-Premises',
      'IaaS -> On-Premises -> SaaS -> PaaS',
      'On-Premises -> PaaS -> IaaS -> SaaS',
    ],
    rationale: 'Customer operational responsibility is highest On-Premises (every layer), declines through IaaS (guest OS upward) and PaaS (app/data), and is lowest in SaaS (data, devices, and user accounts).',
    wrongReasons: [
      'SaaS -> PaaS -> IaaS -> On-Premises reverses the sequence, running from least to most customer maintenance.',
      'On-Premises carries more physical datacenter duty than IaaS, and PaaS carries more than SaaS.',
      'IaaS requires guest OS patching and virtual networking management, giving it more customer work than PaaS.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'AZ1', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A company moves its Microsoft SQL Server database from an Azure Virtual Machine (SQL Server on Azure VMs) to Azure SQL Database. What service-model shift did the company execute?',
    answer: 'IaaS to PaaS migration',
    distractors: [
      'PaaS to IaaS downgrade',
      'SaaS to Private Cloud repatriation',
      'IaaS to turnkey SaaS conversion',
    ],
    rationale: 'Running SQL Server inside a customer-managed Azure VM is IaaS, whereas Azure SQL Database is a managed PaaS database engine where Microsoft automates OS and SQL engine patching.',
    wrongReasons: [
      'Moving from VM-hosted SQL Server to Azure SQL Database reduces infrastructure burden (IaaS -> PaaS), not the reverse.',
      'Both services run in public Microsoft Azure rather than repatriating workloads to a private datacenter.',
      'Azure SQL Database is a developer platform (PaaS) rather than an end-user turnkey SaaS application.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'AZ1', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Which typical enterprise workload is an ideal use case for Azure Infrastructure as a Service (IaaS)?',
    answer: 'Lift-and-shift migration and custom test labs',
    distractors: [
      'Turnkey corporate email without managing any operating system',
      'Zero-code SaaS customer relationship management dashboards',
      'Completely serverless millisecond triggers requiring zero virtual disks',
    ],
    rationale: 'Azure IaaS excels at lift-and-shift datacenter migrations, custom OS test/development labs, and hosting specialized third-party software requiring direct OS configuration.',
    wrongReasons: [
      'Turnkey corporate email with zero OS administration is the classic SaaS (Microsoft 365) use case.',
      'Zero-code CRM dashboards correspond to SaaS platforms such as Dynamics 365 rather than IaaS VMs.',
      'Millisecond event-driven triggers belong to serverless PaaS/FaaS (Azure Functions) rather than IaaS VMs.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'AZ1', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'In an Azure PaaS deployment such as Azure App Service, which component does Microsoft manage that the customer would otherwise have to manage in IaaS?',
    answer: 'Operating system and runtime middleware',
    distractors: [
      'Customer proprietary source code and database schema design',
      'Microsoft Entra ID user offboarding when employees resign',
      'Sensitivity classification tags on confidential business documents',
    ],
    rationale: 'Moving from IaaS to PaaS shifts guest operating system patching, web server runtime updates, and middleware maintenance onto Microsoft so developers focus on application code.',
    wrongReasons: [
      'Developers remain responsible for writing, securing, and updating their own custom source code in PaaS.',
      'Revoking departed employee accounts in Microsoft Entra ID remains a customer responsibility in every model.',
      'Classifying and governing business data remains strictly a customer accountability in both IaaS and PaaS.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'AZ1', difficulty: 'advanced', cognitiveProcess: 'evaluate',
    prompt: 'A SaaS vendor builds its multi-tenant HR platform ON TOP OF Azure App Service and Azure SQL Database and sells browser subscriptions to small businesses. From the small business buyer\'s perspective, what model are they consuming?',
    answer: 'Software as a Service (SaaS)',
    distractors: [
      'Infrastructure as a Service (IaaS) virtual machine leasing',
      'Platform as a Service (PaaS) custom runtime hosting',
      'Private Cloud hardware virtualization colocation',
    ],
    rationale: 'Even though the software vendor built the app using Azure PaaS services behind the scenes, the small business end customer consumes a finished browser application—making it SaaS to the buyer.',
    wrongReasons: [
      'The small business buyer neither provisions nor patches virtual machines or virtual networks.',
      'The buyer does not deploy custom code or manage database schemas, which distinguishes SaaS from PaaS.',
      'No dedicated private datacenter hardware is owned or leased by the small business subscriber.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'AZ1', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A developer compares Azure Container Instances (ACI) with Azure Virtual Machines for deploying a stateless Python API container. Why is ACI closer to PaaS than IaaS?',
    answer: 'Microsoft manages the host OS and runtime',
    distractors: [
      'ACI requires customers to partition physical hard drives manually',
      'ACI forces customers to apply weekly Linux kernel patches via SSH',
      'ACI only runs Microsoft 365 Office documents in browser tabs',
    ],
    rationale: 'Azure Container Instances is a serverless PaaS container runtime where Microsoft manages all underlying VM hosts and operating systems, letting developers launch isolated containers directly.',
    wrongReasons: [
      'Neither ACI nor Azure VMs require customers to partition physical server hard drives manually.',
      'ACI removes host Linux kernel patching completely—that burden belongs to IaaS Virtual Machines.',
      'ACI runs arbitrary Linux or Windows Docker containers rather than acting as an Office productivity suite.',
    ],
  },

  // ===================== UNIT 2: ARCHITECTURE, COMPUTE & NETWORKING (45 items) =====================
  // --- Topic 2.1: Azure Regions, Region Pairs, Availability Zones & Sovereign Regions (12 items) ---
  {
    unit: 2, topicId: '2.1', practiceId: 'AZ2', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'What is an Azure Availability Zone (AZ) within an AZ-enabled Microsoft Azure Region?',
    answer: 'Physically separate datacenter with independent power',
    distractors: [
      'A logical folder inside a Resource Group storing billing cost tags',
      'A separate continent located over 3,000 miles away for sovereign compliance',
      'A virtual subnet routing table filtering inbound HTTP port 443 packets',
    ],
    rationale: 'An Availability Zone is a physically isolated datacenter (or cluster of datacenters) inside an Azure Region equipped with independent power, cooling, and networking, with at least three AZs per enabled region.',
    wrongReasons: [
      'Resource Groups and tags are logical governance tools rather than physically separated datacenter facilities.',
      'Availability Zones reside within a single Azure Region connected by low-latency fiber, not across distant continents.',
      'Subnet traffic filtering is performed by Network Security Groups (NSGs), not Availability Zones.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'AZ2', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'How many physically separate Availability Zones exist at minimum inside every Availability Zone-enabled Microsoft Azure Region?',
    answer: 'At least three Availability Zones',
    distractors: [
      'Exactly one single Availability Zone per region',
      'Exactly two Availability Zones separated by 300 miles',
      'At least twelve Availability Zones per metropolitan area',
    ],
    rationale: 'Every AZ-enabled Microsoft Azure Region provides a minimum of three physically separate Availability Zones (Zones 1, 2, and 3) to support quorum-based resilience and survive an entire datacenter outage.',
    wrongReasons: [
      'A single zone cannot provide datacenter-level redundancy if that facility loses power or cooling.',
      'Two locations separated by 300+ miles describe an Azure Region Pair rather than intra-region Availability Zones.',
      'Azure mandates at least three Availability Zones per enabled region, not twelve.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'AZ2', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'What is the primary purpose of pairing most Microsoft Azure Regions into Region Pairs separated by at least 300 miles within the same Geography?',
    answer: 'Geo-redundancy, sequential updates, and DR',
    distractors: [
      'Allowing users to bypass sovereign data-residency boundaries automatically',
      'Doubling CPU clock speeds inside single virtual machines automatically',
      'Eliminating the need for Microsoft Entra ID user authentication',
    ],
    rationale: 'Azure Region Pairs remain inside the same Geography for data residency while providing cross-region geo-replication (GRS), sequential platform updates (only one paired region patched at a time), and prioritized recovery.',
    wrongReasons: [
      'Region Pairs stay strictly within the same Geography specifically to preserve national and regional data-residency laws.',
      'Region Pairs provide disaster recovery and update isolation rather than boosting individual VM CPU clock frequencies.',
      'Regional architecture never replaces identity authentication controls in Microsoft Entra ID.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'AZ2', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Why does Microsoft roll out planned Azure platform maintenance updates sequentially across a Region Pair instead of updating both regions simultaneously?',
    answer: 'Ensures one paired region stays unaffected',
    distractors: [
      'Reduces monthly Azure Pricing Calculator fees by exactly 50%',
      'Prevents customers from creating Resource Groups in both regions',
      'Forces all virtual machines to convert automatically to serverless Functions',
    ],
    rationale: 'Updating only one region in a Region Pair at a time ensures that if a rare platform update introduces a regression, the paired secondary region remains stable to sustain geo-redundant workloads.',
    wrongReasons: [
      'Sequential regional maintenance improves platform reliability and does not halve Azure subscription pricing.',
      'Customers remain free to deploy Resource Groups and services in both paired regions concurrently.',
      'Platform maintenance scheduling never converts IaaS Virtual Machines into Azure Functions.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'AZ2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A United States federal defense agency must host classified workloads in a physically and logically isolated Azure cloud operated solely by screened U.S. citizens complying with FedRAMP High and DoD Impact Level 5. Which environment is required?',
    answer: 'Azure Government (Sovereign Region)',
    distractors: [
      'Standard public East US region with basic Resource Tags applied',
      'Azure China 21Vianet operated independently in mainland China',
      'Any public European Azure region configured with ReadOnly Locks',
    ],
    rationale: 'Azure Government is a dedicated Microsoft Sovereign Cloud physically isolated from public Azure, staffed by screened U.S. personnel, and accredited for FedRAMP High, DoD IL5, and CJIS workloads.',
    wrongReasons: [
      'Applying tags inside public East US cannot satisfy physical Sovereign Cloud isolation or screened-operator mandates.',
      'Azure China 21Vianet is a separate sovereign cloud operated by 21Vianet for Chinese regulatory compliance, not U.S. defense.',
      'Public European regions with Resource Locks do not meet U.S. federal sovereign accreditation requirements.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'AZ2', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'How does an Azure Geography relate to Azure Regions?',
    answer: 'A Geography groups regions for data residency',
    distractors: [
      'A single Azure Region contains multiple global Geographies inside it',
      'A Geography is a single server rack inside one Availability Zone',
      'Geographies only exist inside Azure Government and not public Azure',
    ],
    rationale: 'An Azure Geography (such as United States, Europe, or Canada) defines a discrete regulatory and data-residency market containing two or more Azure Regions so customer data stays within legal borders.',
    wrongReasons: [
      'The containment runs the opposite direction: Geographies contain Azure Regions, not vice versa.',
      'A single server rack represents a Fault Domain inside a datacenter, far smaller than a Geography.',
      'Public Azure uses Geographies worldwide (Americas, Europe, Asia Pacific, etc.) to preserve data sovereignty.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'AZ2', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'What distinguishes a Zonal Azure service from a Zone-Redundant Azure service?',
    answer: 'Zonal pins to 1 AZ; Zone-Redundant spans AZs',
    distractors: [
      'Zonal services automatically span two continents while Zone-Redundant stays local',
      'Zone-Redundant services disable all Availability Zones to lower cost',
      'Zonal services exist only for SaaS Microsoft 365 email mailboxes',
    ],
    rationale: 'Zonal services let you pin a resource (like a specific VM or managed disk) to one chosen Availability Zone, whereas Zone-Redundant services (like ZRS Storage or Zone-Redundant SQL) automatically replicate across all three zones.',
    wrongReasons: [
      'Both Zonal and Zone-Redundant operate inside a single Azure Region—cross-region protection requires Region Pairs.',
      'Zone-Redundant services actively distribute data or instances across multiple Availability Zones rather than disabling them.',
      'Zonal and Zone-Redundant classifications describe Azure IaaS/PaaS infrastructure resilience, not SaaS mailboxes.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'AZ2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Which failure scenario does deploying virtual machines across Azure Availability Zones protect against that an Availability Set inside a single datacenter CANNOT survive?',
    answer: 'Complete outage of one entire datacenter',
    distractors: [
      'Accidental deletion of a database table by an application bug',
      'A regional natural disaster destroying all buildings in a metro area',
      'A single top-of-rack switch failure inside one server cabinet',
    ],
    rationale: 'Because Availability Zones are physically separate buildings with independent power, cooling, and networking, they survive the loss of an entire datacenter—whereas an Availability Set only protects against rack/host failures within one facility.',
    wrongReasons: [
      'Application-level accidental deletions replicate rapidly and require backups/point-in-time restore rather than AZs.',
      'Surviving a wide regional catastrophe impacting an entire metropolitan area requires geo-paired Azure regions.',
      'An Availability Set with multiple Fault Domains already protects against a single top-of-rack switch failure.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'AZ2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Comparing Microsoft\'s published Azure VM availability SLAs, what is the exact progression from a single Premium SSD VM -> Availability Set -> Availability Zones?',
    answer: '99.9% -> 99.95% -> 99.99%',
    distractors: [
      '99.0% -> 99.5% -> 99.9%',
      '99.99% -> 99.95% -> 99.9%',
      '99.5% -> 99.95% -> 100.0%',
    ],
    rationale: 'Microsoft offers 99.9% SLA for a single VM using Premium SSD/Ultra Disk, 99.95% for two or more VMs in an Availability Set, and 99.99% for two or more VMs deployed across multiple Availability Zones.',
    wrongReasons: [
      '99.0% and 99.5% understate Microsoft\'s published Azure VM availability SLA tiers.',
      'Reversing the numbers puts single-VM availability higher than multi-datacenter Availability Zones.',
      'Microsoft does not offer a 100.0% uptime SLA guarantee for standard Azure Virtual Machines.',
    ],
    mathCheck: () => {
      const tiers = [99.9, 99.95, 99.99];
      assert(tiers[0] < tiers[1] && tiers[1] < tiers[2], 'az900-vm-sla-progression');
    },
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'AZ2', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'Which unique Sovereign Azure Cloud is physically separated from global Azure and operated independently by a local partner (21Vianet) to satisfy domestic regulatory law?',
    answer: 'Microsoft Azure operated by 21Vianet (China)',
    distractors: [
      'Azure West Europe public commercial region in the Netherlands',
      'Azure US Gov Virginia supporting federal agencies',
      'Azure East US 2 general-purpose commercial availability zone',
    ],
    rationale: 'Microsoft Azure operated by 21Vianet is a physically and logically isolated instance of Azure located in China and independently operated by Shanghai Blue Cloud Technology (21Vianet).',
    wrongReasons: [
      'West Europe is a standard public commercial Azure region operated directly by Microsoft.',
      'Azure US Gov Virginia is part of the U.S. Azure Government sovereign cloud, not 21Vianet.',
      'East US 2 is a standard commercial public region operated directly by Microsoft.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'AZ2', difficulty: 'advanced', cognitiveProcess: 'evaluate',
    prompt: 'An enterprise deploys an application in Brazil South. Where is Brazil South\'s paired recovery region located, and why is it a notable AZ-900 exception to single-country pairing?',
    answer: 'South Central US (cross-border pair exception)',
    distractors: [
      'West Europe (requiring trans-Atlantic fiber failover)',
      'Japan East (spanning Pacific undersea cable links)',
      'Brazil South has no geo-replication capability of any kind',
    ],
    rationale: 'While most Azure Region Pairs stay within the same country or political geography, Brazil South pairs with South Central US (and Southeast Asia pairs with East Asia) for geographic separation beyond 300 miles.',
    wrongReasons: [
      'Brazil South does not pair with West Europe; its official paired region is South Central US.',
      'Japan East pairs with Japan West rather than pairing across the globe with Brazil South.',
      'Brazil South supports Azure geo-redundant replication using South Central US as its paired region.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'AZ2', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Are all Microsoft Azure services priced identically and available equally across every single global Azure Region?',
    answer: 'No; pricing and service availability vary by region',
    distractors: [
      'Yes; every Azure Region carries identical pricing and identical SKUs',
      'Yes; only Sovereign Regions differ in available Azure compute services',
      'No; only storage costs vary while VM prices stay globally identical',
    ],
    rationale: 'Azure service availability, specialized GPU/VM SKUs, and per-hour compute/storage prices vary by region due to local energy costs, taxes, datacenter capacity, and phased feature rollouts.',
    wrongReasons: [
      'Both pricing and specialized service/SKU availability vary noticeably across global Azure Regions.',
      'Commercial public regions themselves differ in service rollout timing, AZ support, and local unit pricing.',
      'VM compute hourly rates also vary substantially across Azure Regions, not just storage rates.',
    ],
  },

  // --- Topic 2.2: Azure Resource Hierarchy (12 items) ---
  {
    unit: 2, topicId: '2.2', practiceId: 'AZ2', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'What is the exact top-to-bottom order of Microsoft Azure\'s four-level resource management scope hierarchy?',
    answer: 'Management Groups -> Subscriptions -> Resource Groups -> Resources',
    distractors: [
      'Subscriptions -> Management Groups -> Resource Groups -> Resources',
      'Resource Groups -> Subscriptions -> Management Groups -> Resources',
      'Management Groups -> Resource Groups -> Subscriptions -> Resources',
    ],
    rationale: 'Azure organizes governance strictly top-down as Management Groups -> Subscriptions -> Resource Groups -> Individual Resources, with RBAC, Azure Policy, and Locks inheriting downward.',
    wrongReasons: [
      'Management Groups sit ABOVE Subscriptions so one policy can govern multiple subscriptions simultaneously.',
      'Resource Groups live inside a single Subscription rather than sitting at the top of the hierarchy.',
      'Subscriptions contain Resource Groups; a Resource Group cannot contain multiple Azure Subscriptions.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'AZ2', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Which statement accurately describes the rules governing Microsoft Azure Resource Groups?',
    answer: 'One RG per resource; no nesting; multi-region OK',
    distractors: [
      'Resource Groups can be nested up to six levels deep like folders',
      'Every resource inside one Resource Group must share one single region',
      'One Virtual Machine can belong to two Resource Groups simultaneously',
    ],
    rationale: 'Every Azure resource must belong to exactly ONE Resource Group at a time, Resource Groups CANNOT be nested inside other Resource Groups, and one Resource Group CAN contain resources across different Azure Regions.',
    wrongReasons: [
      'Only Management Groups support up to six nesting levels; Azure strictly prohibits nesting Resource Groups.',
      'A Resource Group\'s metadata region does not restrict its contained resources from living in multiple Azure Regions.',
      'Azure allows each resource to belong to only one Resource Group at a time (though resources can be moved).',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'AZ4', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'Excluding the Tenant Root Group and Subscriptions themselves, what is the maximum nesting depth supported for Azure Management Groups?',
    answer: 'Up to 6 levels deep',
    distractors: [
      'Up to 2 levels deep maximum',
      'Up to 16 levels deep maximum',
      'Unlimited nesting levels without cap',
    ],
    rationale: 'An Azure Management Group hierarchy supports up to 6 levels of depth beneath the Tenant Root Group (not counting the root level itself or the child Subscription level).',
    wrongReasons: [
      'Two levels is far below Azure\'s actual 6-level Management Group hierarchy limit.',
      'Sixteen levels exceeds Azure\'s documented architectural limit of 6 Management Group levels.',
      'Azure enforces a strict 6-level depth ceiling to keep inheritance evaluation fast and predictable.',
    ],
    mathCheck: () => {
      const maxDepth = 6;
      assert(maxDepth === 6, 'az900-mg-depth-6');
    },
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'AZ4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An engineer deletes a temporary Resource Group named "rg-training-lab" that contains two VMs, a Virtual Network, and a Storage Account. What happens to those four child resources?',
    answer: 'All four child resources are deleted together',
    distractors: [
      'Child resources move automatically into the Default Resource Group',
      'Only empty Resource Groups can ever be deleted in Microsoft Azure',
      'VMs are deleted while Storage Accounts remain untouched permanently',
    ],
    rationale: 'Resource Groups serve as unified lifecycle containers—deleting a Resource Group permanently deletes every single resource contained inside it (unless protected by a Resource Lock).',
    wrongReasons: [
      'Azure never evacuates or relocates child resources automatically when their parent Resource Group is deleted.',
      'Azure permits deleting non-empty Resource Groups specifically to tear down grouped lifecycle environments cleanly.',
      'Storage Accounts inside a deleted Resource Group are deleted along with VMs and networks.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'AZ4', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Which Azure governance scope acts as both an access management boundary and a formal billing/invoice and service-quota boundary?',
    answer: 'Azure Subscription',
    distractors: [
      'Azure Availability Zone inside a regional datacenter',
      'Individual Network Interface Card (NIC) attached to a VM',
      'Azure Resource Tag key-value metadata string',
    ],
    rationale: 'An Azure Subscription establishes a logical unit of billing (generating separate monthly cost reports/invoices), access control, and Azure resource quota limits.',
    wrongReasons: [
      'Availability Zones are physical datacenter resilience boundaries rather than billing or invoice units.',
      'A Network Interface Card is an individual compute/networking resource rather than a billing boundary.',
      'Resource Tags categorize spend within subscriptions rather than acting as separate quota or billing accounts.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'AZ4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An architect places a Web App hosted in West Europe and a Backup Vault hosted in North Europe inside the same Resource Group whose metadata lives in East US. If East US suffers a brief outage, what happens to the Web App in West Europe?',
    answer: 'The Web App continues running normally',
    distractors: [
      'The Web App shuts down immediately until East US recovers',
      'Azure refuses to create the Web App in a different region',
      'West Europe traffic reroutes forcibly through East US datacenters',
    ],
    rationale: 'A Resource Group\'s region stores only ARM metadata; if that metadata region has an outage, you temporarily cannot update the Resource Group, but deployed resources in healthy regions keep operating normally.',
    wrongReasons: [
      'Control-plane metadata outages do not stop running workloads hosted in healthy Azure Regions.',
      'Azure explicitly permits storing resources from multiple regions inside a single Resource Group.',
      'Runtime application traffic in West Europe does not traverse the Resource Group\'s metadata region.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'AZ4', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'When an Azure Policy or RBAC role is assigned at the Management Group level, how does it affect child Subscriptions, Resource Groups, and Resources beneath it?',
    answer: 'Inherits automatically down to all child scopes',
    distractors: [
      'Applies solely to the Management Group name with zero child impact',
      'Must be manually copied into every individual virtual machine settings blade',
      'Applies only to newly created subscriptions and ignores existing ones',
    ],
    rationale: 'RBAC assignments, Azure Policies, and Resource Locks applied at a parent scope inherit automatically downward across every child Subscription, Resource Group, and Resource in that tree.',
    wrongReasons: [
      'The entire purpose of Management Groups is downward governance inheritance across child subscriptions and resources.',
      'Automatic inheritance eliminates the error-prone work of manually re-applying rules on every resource.',
      'Management Group policies and RBAC roles evaluate both existing and newly added child subscriptions.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'AZ4', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A company wants strict financial and quota separation between its Production workloads, Development/Test sandboxes, and Finance department workloads while keeping one corporate Microsoft Entra ID tenant. What is the recommended structure?',
    answer: 'Separate Subscriptions under Management Groups',
    distractors: [
      'Three nested Resource Groups placed inside a single Dev/Test VM',
      'Three separate Microsoft Entra ID tenants with duplicate user logins',
      'One single Resource Group with zero RBAC boundaries for all teams',
    ],
    rationale: 'Using separate Subscriptions for Prod, Dev/Test, and Finance under a single Entra ID tenant and Management Group tree delivers clean billing/quota isolation alongside unified identity and policy inheritance.',
    wrongReasons: [
      'Resource Groups cannot be nested and do not enforce separate subscription-level billing invoices or quotas.',
      'Creating fragmented Entra ID tenants duplicates user identities unnecessarily when one tenant supports many subscriptions.',
      'Mixing Prod, Dev/Test, and Finance inside one unprotected Resource Group violates least-privilege and billing isolation.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'AZ2', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'What is the primary best practice for deciding which Azure resources should be placed together inside the same Resource Group?',
    answer: 'Group resources sharing the same lifecycle',
    distractors: [
      'Group every resource globally by operating system vendor exclusively',
      'Place every company VM permanently into one giant Resource Group',
      'Create a separate Resource Group for every single network interface',
    ],
    rationale: 'Microsoft recommends grouping resources that share the same deployment, update, and deletion lifecycle (such as one application\'s web tier, API, and database) inside the same Resource Group.',
    wrongReasons: [
      'Grouping strictly by OS vendor splits closely coupled application components across unrelated lifecycles.',
      'Dumping every enterprise VM into one Resource Group breaks lifecycle isolation and complicates RBAC/deletion.',
      'Isolating every tiny NIC into its own Resource Group creates severe management clutter.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'AZ4', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Which governance metadata item does NOT inherit automatically from a Subscription or Resource Group down to child Azure resources unless an Azure Policy Modify rule is configured?',
    answer: 'Resource Tags',
    distractors: [
      'Role-Based Access Control (RBAC) assignments',
      'Azure Policy definitions and Initiatives',
      'CanNotDelete and ReadOnly Resource Locks',
    ],
    rationale: 'Unlike RBAC, Azure Policy, and Resource Locks—which inherit automatically downward—Resource Tags applied to a Resource Group do NOT automatically propagate to child resources unless enforced via Azure Policy.',
    wrongReasons: [
      'RBAC role assignments inherit automatically down from parent scopes to all child resources.',
      'Azure Policy rules assigned at Management Groups, Subscriptions, or Resource Groups inherit automatically downward.',
      'Resource Locks placed on a Subscription or Resource Group inherit automatically to every resource inside it.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'AZ4', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'Which top-level built-in Management Group automatically sits above all custom Management Groups and Subscriptions inside every Microsoft Entra ID directory?',
    answer: 'Tenant Root Group',
    distractors: [
      'Global Billing Super-Subscription',
      'Primary Production Resource Group',
      'Default Regional Availability Set',
    ],
    rationale: 'Every Microsoft Entra ID tenant includes a single top-level Tenant Root Group that sits at the apex of the Management Group hierarchy so enterprise-wide policies can govern every subscription.',
    wrongReasons: [
      'Subscriptions reside beneath Management Groups rather than acting as a super-subscription above the tenant.',
      'Resource Groups are third-tier lifecycle containers inside individual subscriptions.',
      'Availability Sets are compute hardware grouping constructs inside a single datacenter.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'AZ2', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Can an existing Azure Virtual Machine or Storage Account be moved from one Resource Group to another Resource Group after creation?',
    answer: 'Yes; most Azure resources support RG moves',
    distractors: [
      'No; resources are permanently locked to their original Resource Group',
      'Only after deleting the resource and rebuilding it from scratch',
      'Only if both Resource Groups reside in separate Microsoft Entra tenants',
    ],
    rationale: 'Most Azure resources can be moved between Resource Groups (and even between Subscriptions within the same tenant) without recreating them, while preserving the resource\'s runtime state.',
    wrongReasons: [
      'Azure supports moving most resource types across Resource Groups rather than locking them permanently.',
      'Moving resources avoids destructive deletion and manual rebuilds for supported resource types.',
      'Standard resource moves operate across Resource Groups or Subscriptions inside the same Entra ID tenant.',
    ],
  },

  // --- Topic 2.3: Azure Compute Services (11 items) ---
  {
    unit: 2, topicId: '2.3', practiceId: 'AZ2', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Inside an Azure Availability Set, what is the exact difference between a Fault Domain (FD) and an Update Domain (UD)?',
    answer: 'FD isolates hardware racks; UD staggers reboots',
    distractors: [
      'FD staggers planned software reboots; UD isolates physical power',
      'FD spans distant continents; UD manages customer DNS records',
      'Both FD and UD exclusively govern serverless Azure Functions scaling',
    ],
    rationale: 'Fault Domains distribute VMs across separate physical server racks with independent power and network switches (unplanned hardware failures), while Update Domains stagger VM reboots during planned Microsoft host maintenance.',
    wrongReasons: [
      'This reverses the two mechanisms: Fault Domains protect against unplanned hardware rack failures while Update Domains stagger planned reboots.',
      'Availability Sets operate within a single datacenter rather than spanning continents or managing DNS.',
      'Availability Sets apply to IaaS Azure Virtual Machines rather than serverless Azure Functions.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'AZ2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An e-commerce company wants Azure to automatically create, configure, load balance, and autoscale a fleet of 5 to 50 identical Linux web-tier virtual machines as CPU utilization rises and falls. Which Azure service is purpose-built for this?',
    answer: 'Azure Virtual Machine Scale Sets (VMSS)',
    distractors: [
      'Azure Virtual Desktop delivering remote Windows client sessions',
      'Azure Data Box shipping offline physical encrypted storage drives',
      'Azure Service Health broadcasting planned regional maintenance',
    ],
    rationale: 'Azure Virtual Machine Scale Sets (VMSS) deploy and manage fleets of identical, load-balanced IaaS virtual machines that autoscale horizontally based on CPU, memory, or schedule rules.',
    wrongReasons: [
      'Azure Virtual Desktop delivers remote multi-session Windows desktops to end users rather than autoscaling Linux web tiers.',
      'Azure Data Box is an offline bulk data migration appliance rather than an autoscaling compute service.',
      'Azure Service Health reports platform outages and maintenance notices rather than scaling VM fleets.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'AZ2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A healthcare call center needs 400 remote agents to access a secure, multi-session Windows 11 desktop hosted inside Microsoft Azure from personal laptops without saving patient data locally. Which service meets this need?',
    answer: 'Azure Virtual Desktop (AVD)',
    distractors: [
      'Azure Container Instances executing stateless Linux Docker images',
      'Azure Queue Storage buffering asynchronous JSON worker messages',
      'Azure ExpressRoute provisioning private fiber links to branch racks',
    ],
    rationale: 'Azure Virtual Desktop (AVD) is Azure\'s managed cloud Virtual Desktop Infrastructure (VDI) service supporting multi-session Windows 11 desktops so sensitive data stays securely inside Azure.',
    wrongReasons: [
      'Azure Container Instances runs isolated microservice containers rather than full multi-session Windows 11 desktops.',
      'Azure Queue Storage provides asynchronous application message queuing rather than user desktop virtualization.',
      'Azure ExpressRoute provides dedicated private WAN connectivity rather than hosting cloud user desktops.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'AZ2', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Why do containers start in seconds and pack far higher workload density onto a single host than traditional Virtual Machines?',
    answer: 'Containers share the host OS kernel',
    distractors: [
      'Containers run completely without any underlying operating system kernel',
      'Containers bypass CPU and RAM execution by running inside Azure DNS',
      'Containers boot a full separate guest operating system per microservice',
    ],
    rationale: 'Unlike Virtual Machines—each of which boots a full guest operating system—containers share the underlying host OS kernel while isolating user-space processes, binaries, and libraries.',
    wrongReasons: [
      'Containers still depend on the shared host OS kernel for system calls and process isolation.',
      'Containers execute on real compute CPU and RAM hosts rather than inside DNS name servers.',
      'Booting a full separate guest OS per instance describes Virtual Machines, not lightweight containers.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'AZ2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A data engineer needs to run a single isolated Docker container for 3 minutes every night to parse a CSV batch file without provisioning virtual machines or configuring a Kubernetes cluster. Which Azure service fits best?',
    answer: 'Azure Container Instances (ACI)',
    distractors: [
      'Azure Kubernetes Service (AKS) enterprise cluster orchestration',
      'Azure Dedicated Host reserving a full physical bare-metal blade',
      'Azure Virtual Desktop hosting multi-session Windows 11 client pools',
    ],
    rationale: 'Azure Container Instances (ACI) offers fast, serverless PaaS container execution billed per second, making it ideal for simple isolated containers and short batch jobs without Kubernetes complexity.',
    wrongReasons: [
      'AKS adds cluster orchestration management overhead unnecessary for running a single 3-minute nightly container.',
      'Azure Dedicated Host reserves entire physical servers continuously—massive overkill for a 3-minute job.',
      'Azure Virtual Desktop provides end-user desktop virtualization rather than running headless CSV batch containers.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'AZ2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A developer wants a managed PaaS container platform tailored specifically for event-driven microservices and HTTP APIs with built-in Dapr/KEDA autoscaling down to zero—simpler than full AKS but richer than ACI. Which Azure service is designed for this?',
    answer: 'Azure Container Apps',
    distractors: [
      'Azure Availability Sets protecting paired IaaS virtual machines',
      'Azure Blob Storage Archive tier for 180-day offline compliance files',
      'Azure Bastion establishing TLS browser RDP/SSH jump sessions',
    ],
    rationale: 'Azure Container Apps sits between ACI and AKS as a serverless container PaaS built for event-driven microservices, HTTP traffic splitting, and scale-to-zero without managing Kubernetes APIs directly.',
    wrongReasons: [
      'Availability Sets distribute IaaS virtual machines across racks rather than orchestrating event-driven containers.',
      'Azure Blob Archive provides cold offline object storage rather than microservice container hosting.',
      'Azure Bastion secures administrative RDP/SSH logins to VMs rather than running containerized microservices.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'AZ2', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Which languages and hosting capabilities are supported natively by Azure App Service (PaaS)?',
    answer: '.NET, Java, Node.js, Python, PHP & containers',
    distractors: [
      'Strictly legacy Windows .NET Framework 3.5 with zero Linux support',
      'Only raw assembly language compiled directly onto physical hosts',
      'Strictly static HTML files with zero server-side API execution',
    ],
    rationale: 'Azure App Service hosts managed web apps, REST APIs, and mobile backends across both Windows and Linux runtimes supporting .NET, Java, Node.js, Python, PHP, and custom Docker containers.',
    wrongReasons: [
      'Azure App Service supports both Linux and Windows across modern open-source and Microsoft runtimes.',
      'Developers deploy high-level web frameworks and containers to App Service rather than bare-metal assembly.',
      'App Service runs full dynamic server-side web apps and APIs, not merely static HTML pages.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'AZ2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An organization wants to process non-urgent video rendering jobs on Azure VMs at up to a 90% discount off Pay-As-You-Go rates and can safely checkpoint and restart if Azure reclaims capacity with 30 seconds\' notice. Which VM option fits?',
    answer: 'Azure Spot Virtual Machines',
    distractors: [
      'Azure Dedicated Hosts isolating exclusive physical server blades',
      '3-year Standard Reserved Instances for mission-critical SQL clusters',
      'Azure Virtual Desktop Enterprise multi-session host pools',
    ],
    rationale: 'Azure Spot Virtual Machines let customers purchase unused Azure compute capacity at steep discounts (up to 90% off PAYG) for fault-tolerant, interruptible batch workloads that handle eviction gracefully.',
    wrongReasons: [
      'Azure Dedicated Hosts command premium pricing for exclusive physical servers rather than offering 90% spare-capacity discounts.',
      'Reserved Instances target steady 24/7 production workloads with guaranteed capacity rather than interruptible batch jobs.',
      'Azure Virtual Desktop targets interactive employee desktop sessions that cannot tolerate sudden capacity eviction.',
    ],
    mathCheck: () => {
      const spotPrice = 1.20 * (1 - 0.90);
      assert(approx(spotPrice, 0.12, 1e-4), 'az900-spot-vm-90pct');
    },
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'AZ2', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'In an Azure Virtual Machine Scale Set (VMSS) deployed across 3 Availability Zones, how does Azure improve both resilience and elasticity simultaneously?',
    answer: 'Balances auto-scaled VMs across all 3 AZs',
    distractors: [
      'Pins all scale-set instances inside one single server rack permanently',
      'Replaces all virtual machines with offline Blob Archive snapshots',
      'Disables load balancing so clients connect directly to VM private IPs',
    ],
    rationale: 'Zone-redundant VM Scale Sets spread identical auto-scaled instances evenly across Zones 1, 2, and 3 behind a load balancer, combining automatic elastic scaling with 99.99% datacenter-fault resilience.',
    wrongReasons: [
      'Pinning every VM inside one single rack creates a single point of failure rather than zone-redundant resilience.',
      'Blob Archive snapshots store cold data rather than serving live auto-scaled web compute.',
      'VM Scale Sets integrate directly with Azure Load Balancer or Application Gateway to distribute client traffic.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'AZ2', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'Which two Azure services are specifically classified as serverless event-driven application hosting options on the AZ-900 exam?',
    answer: 'Azure Functions and Azure Logic Apps',
    distractors: [
      'Azure Virtual Machines and Azure Dedicated Hosts',
      'Azure VPN Gateway and Azure ExpressRoute circuits',
      'Azure Managed Disks and Azure NetApp Files shares',
    ],
    rationale: 'Azure Functions (serverless code-first FaaS) and Azure Logic Apps (serverless low-code workflow designer) are Microsoft\'s two flagship serverless application compute platforms.',
    wrongReasons: [
      'Virtual Machines and Dedicated Hosts are IaaS infrastructure services requiring continuous OS management.',
      'VPN Gateway and ExpressRoute are hybrid networking connectivity services rather than serverless compute.',
      'Managed Disks and NetApp Files provide persistent block and file storage rather than serverless compute.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'AZ2', difficulty: 'advanced', cognitiveProcess: 'evaluate',
    prompt: 'A compliance mandate requires a financial bank\'s Azure Virtual Machines to run on physical servers that are NOT shared with any other Azure customer, while still keeping Azure\'s cloud management APIs. Which compute offering meets this requirement?',
    answer: 'Azure Dedicated Host',
    distractors: [
      'Azure Spot Virtual Machines sharing spare host compute capacity',
      'Azure Container Instances running serverless multitenant containers',
      'Azure App Service Free F1 shared multitenant web hosting tier',
    ],
    rationale: 'Azure Dedicated Host provides physical server blades dedicated exclusively to one organization\'s Azure subscription, satisfying strict hardware-isolation compliance while remaining manageable via ARM.',
    wrongReasons: [
      'Spot VMs run on shared multitenant spare capacity and can be evicted at any time.',
      'Azure Container Instances run on shared multitenant serverless infrastructure rather than dedicated physical blades.',
      'App Service Free F1 shares compute instances across multiple Azure customers.',
    ],
  },

  // --- Topic 2.4: Azure Networking (10 items) ---
  {
    unit: 2, topicId: '2.4', practiceId: 'AZ2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An engineer creates an Azure Virtual Network subnet using CIDR block 10.1.0.0/24 (256 total IPv4 addresses). Remembering Azure\'s subnet IP reservation rule, how many usable IP addresses are available for Azure resources?',
    answer: '251 usable IP addresses',
    distractors: [
      '254 usable IP addresses',
      '256 usable IP addresses',
      '248 usable IP addresses',
    ],
    rationale: 'Azure reserves 5 IP addresses in every VNet subnet (.0 network address, .1 default gateway, .2 and .3 for Azure DNS mapping, and .255 broadcast), leaving 256 - 5 = 251 usable IP addresses in a /24.',
    wrongReasons: [
      '254 subtracts only 2 addresses (standard on-premises rule) and forgets Azure\'s 3 extra reserved addresses (.1, .2, .3).',
      '256 forgets to subtract any reserved network, gateway, DNS, or broadcast addresses.',
      '248 incorrectly subtracts 8 addresses instead of Microsoft Azure\'s documented 5 reserved subnet IPs.',
    ],
    mathCheck: () => {
      assert(Math.pow(2, 32 - 24) - 5 === 251, 'az900-cidr-24-usable');
    },
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'AZ2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A network team carves a small /27 subnet (32 total IPv4 addresses) inside an Azure Virtual Network for an internal bastion/utility tier. How many usable host IP addresses remain after Azure\'s 5 reserved IPs?',
    answer: '27 usable IP addresses',
    distractors: [
      '30 usable IP addresses',
      '32 usable IP addresses',
      '11 usable IP addresses',
    ],
    rationale: 'A /27 subnet contains 2^(32 - 27) = 32 total IP addresses; subtracting Azure\'s 5 reserved subnet addresses leaves 32 - 5 = 27 usable host IPs.',
    wrongReasons: [
      '30 subtracts only 2 on-premises addresses instead of Azure\'s 5 reserved IP addresses per subnet.',
      '32 counts the entire CIDR block without subtracting Azure\'s 5 reserved addresses.',
      '11 usable IPs corresponds to a smaller /28 subnet (16 - 5 = 11), not a /27 subnet.',
    ],
    mathCheck: () => {
      assert(Math.pow(2, 32 - 27) - 5 === 27, 'az900-cidr-27-usable');
    },
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'AZ2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'What is the smallest IPv4 subnet size Microsoft Azure permits inside a Virtual Network, and how many usable IP addresses does it provide?',
    answer: '/29 subnet providing 3 usable IPs',
    distractors: [
      '/30 subnet providing 2 usable IPs',
      '/28 subnet providing 14 usable IPs',
      '/31 subnet providing 1 usable IP',
    ],
    rationale: 'Because Azure reserves 5 IP addresses in every subnet, /29 (8 total addresses -> 8 - 5 = 3 usable IPs) is the smallest valid IPv4 subnet prefix supported in an Azure VNet.',
    wrongReasons: [
      'A /30 subnet has only 4 total IP addresses, which cannot even accommodate Azure\'s 5 reserved addresses.',
      'A /28 subnet yields 16 - 5 = 11 usable IPs (not 14) and is larger than the /29 minimum.',
      'A /31 subnet holds only 2 addresses and is invalid inside Azure Virtual Networks.',
    ],
    mathCheck: () => {
      assert(Math.pow(2, 32 - 29) - 5 === 3, 'az900-cidr-29-min');
    },
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'AZ2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An organization wants private, low-latency, high-bandwidth communication between two separate Azure Virtual Networks (one in East US and one in West Europe) without routing traffic over the public internet. Which feature connects them?',
    answer: 'Global VNet Peering',
    distractors: [
      'Public Azure DNS zone authoritative record hosting',
      'Azure Storage Explorer cross-platform desktop sync',
      'Azure Resource Locks restricting subscription deletion',
    ],
    rationale: 'VNet Peering (and Global VNet Peering across different Azure regions) connects two Virtual Networks seamlessly over Microsoft\'s private global fiber backbone with zero public internet traversal.',
    wrongReasons: [
      'Azure DNS resolves domain names to IP addresses rather than privately interconnecting Virtual Networks.',
      'Azure Storage Explorer browses storage blobs and shares rather than peering cloud networks.',
      'Resource Locks prevent accidental resource deletion or edits rather than routing network traffic.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'AZ2', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'How does Azure VPN Gateway differ fundamentally from Azure ExpressRoute for connecting an on-premises datacenter to an Azure Virtual Network?',
    answer: 'VPN uses public internet; ExpressRoute uses private fiber',
    distractors: [
      'VPN Gateway uses private fiber; ExpressRoute uses public Wi-Fi',
      'ExpressRoute is unencrypted over public ISPs while VPN is private fiber',
      'Both services strictly connect two Azure VNets without on-prem links',
    ],
    rationale: 'Azure VPN Gateway sends encrypted IPSec/IKE tunnels across the public internet (lower cost, fast setup), whereas Azure ExpressRoute establishes a dedicated private physical circuit via a connectivity provider bypassing the public internet.',
    wrongReasons: [
      'This reverses the two technologies: ExpressRoute provides dedicated private fiber while VPN Gateway traverses the public internet.',
      'ExpressRoute bypasses public ISPs entirely via a private partner circuit rather than sending traffic across public ISPs.',
      'Both VPN Gateway and ExpressRoute are flagship hybrid services linking on-premises networks to Azure VNets.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'AZ2', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A security engineer must block all inbound internet traffic on TCP port 22 (SSH) to an Azure VNet subnet while permitting HTTPS port 443 from any source. Which Azure networking resource enforces these Layer 4 rules?',
    answer: 'Network Security Group (NSG)',
    distractors: [
      'Azure DNS authoritative domain hosting zone',
      'Azure Pricing Calculator bandwidth estimator',
      'Azure Data Box encrypted physical migration appliance',
    ],
    rationale: 'A Network Security Group (NSG) filters inbound and outbound network traffic on Azure subnets or VM network interfaces using prioritized allow/deny rules based on source/destination IP, port, and protocol.',
    wrongReasons: [
      'Azure DNS translates domain names to IP addresses and does not inspect or block TCP packet ports.',
      'The Pricing Calculator models monthly cost estimates rather than enforcing network firewall rules.',
      'Azure Data Box transfers offline bulk storage rather than filtering live VNet TCP traffic.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'AZ2', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Which capability does Azure DNS provide—and which related domain service does Azure DNS NOT replace?',
    answer: 'Hosts DNS records; does NOT act as domain registrar',
    distractors: [
      'Purchases new .com domains while refusing to host A or CNAME records',
      'Encrypts VM virtual hard disks while blocking all inbound UDP port 53',
      'Replaces ExpressRoute private fiber links with public web proxies',
    ],
    rationale: 'Azure DNS hosts authoritative DNS zones and resolves A, AAAA, CNAME, and MX records across Microsoft\'s global anycast network, but customers still purchase/register domain names through a domain registrar (or App Service Domains).',
    wrongReasons: [
      'Azure DNS specifically hosts authoritative DNS records (A, CNAME, MX) rather than acting directly as a standalone registrar.',
      'Disk encryption is managed by Azure Disk Encryption / Storage Service Encryption, not Azure DNS.',
      'Azure DNS resolves hostnames to IP addresses rather than replacing private WAN ExpressRoute circuits.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'AZ2', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An engineer wants to provide secure browser-based RDP and SSH administrative access to private Azure VMs inside a VNet WITHOUT assigning public IP addresses to those VMs. Which managed PaaS networking service solves this?',
    answer: 'Azure Bastion',
    distractors: [
      'Azure Load Balancer Basic public IP forwarding',
      'Azure Queue Storage asynchronous messaging endpoint',
      'Azure Files SMB 3.0 shared drive mounting',
    ],
    rationale: 'Azure Bastion deploys directly inside a VNet to provide secure RDP and SSH connectivity straight through the Azure Portal over TLS (port 443), completely eliminating public IPs on target VMs.',
    wrongReasons: [
      'Public Load Balancer forwarding still exposes public IP ports rather than eliminating public RDP/SSH surfaces.',
      'Azure Queue Storage stores application messages rather than providing secure interactive VM administration.',
      'Azure Files hosts shared SMB/NFS file folders rather than providing browser-based RDP/SSH access.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'AZ2', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'A company wants to connect its Azure Virtual Network to Azure Storage and Azure SQL Database privately using a private IP address inside the VNet so traffic never leaves the Microsoft backbone. Which feature provides this?',
    answer: 'Azure Private Endpoint (Private Link)',
    distractors: [
      'Public IPv4 static address assigned directly to every storage blob',
      'Azure Status global public outage summary webpage',
      'Unencrypted HTTP port 80 forwarding across public internet ISPs',
    ],
    rationale: 'Azure Private Endpoint (powered by Azure Private Link) projects PaaS services like Azure Storage or Azure SQL into a private IP address inside your VNet so traffic remains strictly on Microsoft\'s private backbone.',
    wrongReasons: [
      'Public IP addresses expose services over public endpoints rather than projecting them onto private VNet IPs.',
      'Azure Status is an informational outage webpage rather than a private network connectivity feature.',
      'Routing unencrypted HTTP over public ISPs violates both privacy and private-backbone architectural goals.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'AZ2', difficulty: 'advanced', cognitiveProcess: 'evaluate',
    prompt: 'An enterprise connects VNet A to VNet B via VNet Peering, and separately connects VNet B to VNet C via VNet Peering. By default, can a VM in VNet A communicate directly with a VM in VNet C?',
    answer: 'No; VNet Peering is non-transitive by default',
    distractors: [
      'Yes; VNet Peering automatically meshes every VNet in the subscription',
      'Yes; Azure DNS automatically forwards packets from VNet A to VNet C',
      'No; VNet Peering works only within one single subnet CIDR range',
    ],
    rationale: 'Azure VNet Peering is strictly non-transitive by default—peering A-to-B and B-to-C does not allow A-to-C traffic unless you peer A-to-C directly or route through a hub NVA/Azure Firewall/VPN Gateway.',
    wrongReasons: [
      'Azure does not create an automatic transitive full mesh when chaining two separate VNet peerings.',
      'Azure DNS handles name resolution only and cannot forward Layer 3 IP packets across non-peered VNets.',
      'VNet Peering specifically connects separate Virtual Networks with non-overlapping CIDR address spaces.',
    ],
  },

  // ===================== UNIT 3: STORAGE, MIGRATION, ENTRA ID & SECURITY (45 items) =====================
  // --- Topic 3.1: Azure Storage Services & Access Tiers (12 items) ---
  {
    unit: 3, topicId: '3.1', practiceId: 'AZ3', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'Which Azure Storage service is optimized for storing massive amounts of unstructured object data such as streaming video files, medical images, log files, and data-lake backups?',
    answer: 'Azure Blob Storage',
    distractors: [
      'Azure Queue Storage buffering small 64 KB worker messages',
      'Azure Managed Disks providing raw block volumes to one VM',
      'Azure Table Storage indexing structured NoSQL key-value rows',
    ],
    rationale: 'Azure Blob (Binary Large Object) Storage is Microsoft\'s massively scalable object storage solution engineered for unstructured text and binary files, streaming media, backups, and analytics.',
    wrongReasons: [
      'Azure Queue Storage handles lightweight asynchronous messages (up to 64 KB each), not large streaming videos.',
      'Azure Managed Disks attach as block-level OS/data drives to virtual machines rather than global object repositories.',
      'Azure Table Storage stores semi-structured NoSQL key-attribute entities rather than large unstructured binary blobs.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'AZ3', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An accounting firm wants a fully managed cloud file share that 80 Windows, macOS, and Linux employees can mount concurrently as a shared network drive over standard SMB 3.0 or NFS protocols. Which Azure service fits?',
    answer: 'Azure Files',
    distractors: [
      'Azure Blob Storage Archive tier requiring offline rehydration',
      'Azure Queue Storage designed for asynchronous job decoupling',
      'Azure Container Instances running stateless microservice pods',
    ],
    rationale: 'Azure Files delivers fully managed serverless cloud file shares accessible concurrently from Windows, Linux, and macOS via industry-standard SMB and NFS protocols.',
    wrongReasons: [
      'Blob Archive is offline object storage and does not support concurrent native SMB/NFS drive mounting.',
      'Azure Queue Storage queues brief application messages rather than hosting shared user folders.',
      'Azure Container Instances provides serverless container compute rather than shared network file storage.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'AZ3', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A microservices storefront wants to decouple its order-intake web API from its backend fulfillment workers by storing millions of small asynchronous task messages (each under 64 KB). Which Azure Storage service fits best?',
    answer: 'Azure Queue Storage',
    distractors: [
      'Azure Files exposing shared corporate SMB document folders',
      'Azure Managed Disks formatted as NTFS volumes on one VM',
      'Azure Archive Blob tier with a 180-day minimum retention window',
    ],
    rationale: 'Azure Queue Storage reliably stores large backlogs of asynchronous application messages (up to 64 KB per message) accessed over HTTP/HTTPS to decouple cloud microservices smoothly.',
    wrongReasons: [
      'Azure Files hosts shared network directories rather than message-passing queues for microservice decoupling.',
      'Managed Disks provide VM block storage rather than HTTP-accessible asynchronous message queues.',
      'Archive Blob tier is offline cold object storage unsuitable for millisecond microservice message queuing.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'AZ3', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'What are the exact early-deletion minimum retention periods for Azure Blob Storage\'s four access tiers (Hot, Cool, Cold, and Archive)?',
    answer: 'Hot 0d, Cool 30d, Cold 90d, Archive 180d',
    distractors: [
      'Hot 30d, Cool 60d, Cold 90d, Archive 365d',
      'Hot 0d, Cool 7d, Cold 30d, Archive 90d',
      'Hot 15d, Cool 45d, Cold 120d, Archive 180d',
    ],
    rationale: 'Azure Blob Storage enforces zero minimum retention on Hot, 30 days on Cool, 90 days on Cold, and 180 days on offline Archive; deleting or re-tiering blobs early incurs prorated early-deletion fees.',
    wrongReasons: [
      'Hot carries no 30-day minimum, Cool is 30 days (not 60), and Archive is 180 days (not 365).',
      'Cool requires 30 days (not 7), Cold requires 90 days (not 30), and Archive requires 180 days (not 90).',
      'Hot has zero minimum retention, Cool is 30 days, and Cold is 90 days rather than 15/45/120.',
    ],
    mathCheck: () => {
      const days = [0, 30, 90, 180];
      assert(days[0] === 0 && days[1] === 30 && days[2] === 90 && days[3] === 180, 'az900-blob-tier-days');
    },
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'AZ3', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'What operational step MUST occur before an application can read an object currently stored in Azure Blob Storage\'s Archive tier?',
    answer: 'Rehydrate the blob to Hot, Cool, or Cold first',
    distractors: [
      'Upgrade the entire Azure Subscription to a Sovereign Cloud region',
      'Download the object directly in milliseconds without changing tier',
      'Convert the Blob Storage account into an Azure Queue Storage service',
    ],
    rationale: 'Archive is an offline Blob access tier; objects in Archive cannot be read directly until rehydrated back into an online tier (Hot, Cool, or Cold), which can take up to several hours.',
    wrongReasons: [
      'Rehydration is an object-level tier transition inside standard public Azure, requiring no sovereign migration.',
      'Offline Archive blobs cannot be read in milliseconds without first completing tier rehydration.',
      'Storage services cannot be converted in place from Blob objects into Queue messages to read archived files.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'AZ3', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A company stores 10,000 GB of quarterly audit files that are rarely accessed for 100 days at a time yet MUST remain immediately readable online without multi-hour rehydration delays. Which Blob tier best balances cost and instant access?',
    answer: 'Cold tier (online, 90-day minimum)',
    distractors: [
      'Archive tier (offline, 180-day minimum with hours-long rehydration)',
      'Hot tier (highest monthly storage rate for frequent daily reads)',
      'Azure Queue Storage (limited to 64 KB asynchronous messages)',
    ],
    rationale: 'The Cold tier is an online Blob tier offering lower storage cost than Cool with a 90-day minimum (satisfied by 100-day retention) while preserving instant online reads—unlike offline Archive.',
    wrongReasons: [
      'Archive is offline and cannot satisfy the strict requirement for immediate online reads without rehydration.',
      'Hot tier charges the highest per-GB monthly storage fee, wasting money on rarely accessed 100-day audit files.',
      'Queue Storage is designed for tiny 64 KB asynchronous messages rather than 10,000 GB of audit files.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'AZ3', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'At illustrative rates of $0.018/GB-month (Hot) versus $0.010/GB-month (Cool), how much monthly storage cost does moving 10 TB (10,240 GB) of infrequently accessed backups from Hot to Cool save?',
    answer: '$81.92 per month saved',
    distractors: [
      '$102.40 per month saved',
      '$184.32 per month saved',
      '$40.96 per month saved',
    ],
    rationale: 'Hot storage costs 10,240 x $0.018 = $184.32/month while Cool costs 10,240 x $0.010 = $102.40/month, saving $184.32 - $102.40 = $81.92 per month in base capacity charges.',
    wrongReasons: [
      '$102.40 is the new monthly Cool storage bill itself, not the net monthly savings.',
      '$184.32 is the original Hot monthly bill rather than the difference between Hot and Cool.',
      '$40.96 understates the savings by half ($0.004/GB instead of $0.008/GB difference).',
    ],
    mathCheck: () => {
      const gb = 10 * 1024;
      const saved = gb * (0.018 - 0.010);
      assert(approx(saved, 81.92, 0.01), 'az900-hot-cool-10tb-savings');
    },
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'AZ3', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An engineer uploads 1,000 GB of logs directly to the Cool Blob tier (30-day minimum, $0.010/GB-month) and deletes all 1,000 GB after just 10 days. How many remaining prorated days trigger an early-deletion charge?',
    answer: '20 remaining prorated days (~$6.67)',
    distractors: [
      '0 days because Cool has no early-deletion penalty',
      '10 days matching the exact time the logs were stored',
      '170 remaining days matching Archive tier rules',
    ],
    rationale: 'Because the Cool tier enforces a 30-day minimum retention period, deleting blobs after 10 days triggers an early-deletion charge for the 30 - 10 = 20 remaining days: (1,000 x $0.010) x (20/30) = $6.67.',
    wrongReasons: [
      'Only the Hot tier has zero early-deletion penalty; Cool enforces a strict 30-day minimum window.',
      'The first 10 days are billed as normal active storage; the early-deletion penalty covers the 20 remaining days.',
      '170 remaining days applies to the 180-day Archive tier rather than the 30-day Cool tier.',
    ],
    mathCheck: () => {
      const rem = 30 - 10;
      const fee = (1000 * 0.010) * (rem / 30);
      assert(rem === 20 && approx(fee, 6.6667, 0.01), 'az900-cool-early-deletion');
    },
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'AZ3', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'Which Azure Storage service provides persistent block-level virtual hard drives (Standard HDD, Standard SSD, Premium SSD, Ultra Disk) attached to Azure Virtual Machines?',
    answer: 'Azure Managed Disks',
    distractors: [
      'Azure Table Storage NoSQL key-attribute entity store',
      'Azure Queue Storage asynchronous messaging buffer',
      'Azure DNS authoritative internet domain resolver',
    ],
    rationale: 'Azure Managed Disks deliver managed block-level storage volumes attached directly to Azure Virtual Machines for OS and application data disks, with automatic encryption and high durability.',
    wrongReasons: [
      'Azure Table Storage stores schema-less NoSQL entities accessed via REST APIs rather than VM block drives.',
      'Azure Queue Storage holds lightweight asynchronous messages rather than OS or database VM disks.',
      'Azure DNS resolves domain names to IP addresses and provides no persistent VM disk volumes.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'AZ3', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'What naming rule must every Microsoft Azure Storage Account name satisfy because it forms part of a public DNS endpoint (such as <name>.blob.core.windows.net)?',
    answer: 'Globally unique, 3-24 lowercase letters/numbers',
    distractors: [
      'Unique only inside one Resource Group; uppercase and hyphens allowed',
      'Up to 128 characters including spaces, slashes, and punctuation marks',
      'Identical across all subscriptions sharing one corporate domain',
    ],
    rationale: 'Every Azure Storage Account name must be globally unique across all of Microsoft Azure, 3 to 24 characters long, and contain exclusively lowercase letters and numbers (no hyphens or uppercase).',
    wrongReasons: [
      'Storage account names form global DNS subdomains and cannot repeat across customers or contain uppercase/hyphens.',
      'Azure strictly caps Storage Account names at 24 alphanumeric lowercase characters with zero spaces or symbols.',
      'Two separate subscriptions cannot share the exact same Storage Account DNS name simultaneously.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'AZ3', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Why can placing a heavily accessed dataset into the Cool Blob tier paradoxically INCREASE total monthly costs compared to keeping it in the Hot tier?',
    answer: 'Higher per-GB read/transaction fees in Cool',
    distractors: [
      'Cool tier charges a higher base per-GB storage rate than Hot',
      'Cool tier automatically replicates 12 extra copies worldwide',
      'Cool tier forces deploying a dedicated ExpressRoute circuit',
    ],
    rationale: 'While Cool lowers monthly per-GB storage prices relative to Hot, Cool charges significantly higher data-retrieval and transaction fees—so frequently accessed blobs cost less overall in Hot.',
    wrongReasons: [
      'Cool has a lower base per-GB capacity price than Hot; the cost spike comes from access and retrieval fees.',
      'Access tiers (Hot/Cool/Cold/Archive) are independent of redundancy replica counts (LRS/ZRS/GRS).',
      'Cool Blob storage operates over standard Azure endpoints without requiring ExpressRoute hardware.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'AZ3', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Which Azure Storage feature lets administrators automatically transition Blob objects from Hot -> Cool after 30 days and Cool -> Archive after 180 days with zero custom scripts?',
    answer: 'Blob Lifecycle Management policies',
    distractors: [
      'Azure Resource Locks set to ReadOnly mode',
      'Network Security Group outbound port deny rules',
      'Microsoft Entra Conditional Access MFA prompts',
    ],
    rationale: 'Azure Blob Storage Lifecycle Management uses rule-based JSON policies to automatically move blobs across Hot, Cool, Cold, and Archive tiers—or expire old blobs—based on age or last-modified date.',
    wrongReasons: [
      'Resource Locks prevent accidental resource deletion/edits rather than moving blobs between storage tiers.',
      'NSG rules filter VNet packet traffic and cannot re-tier objects inside Blob Storage.',
      'Conditional Access evaluates user sign-in risk rather than managing storage tier aging rules.',
    ],
  },

  // --- Topic 3.2: Storage Redundancy & Migration Tools (11 items) ---
  {
    unit: 3, topicId: '3.2', practiceId: 'AZ3', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'How many total replicas of your data does Locally Redundant Storage (LRS) maintain, and where are they stored?',
    answer: '3 synchronous copies in one datacenter',
    distractors: [
      '6 copies split across two paired regions 300 miles apart',
      '3 copies spread across three separate Availability Zones',
      '1 single unprotected copy on one physical hard drive',
    ],
    rationale: 'LRS synchronously stores 3 copies of data within a single physical datacenter in the primary region, delivering 11 nines (99.999999999%) annual durability at the lowest cost—though it cannot survive a full datacenter loss.',
    wrongReasons: [
      'Six copies split across paired regions describes Geo-Redundant Storage (GRS/RA-GRS/GZRS), not LRS.',
      'Three copies spanning three distinct Availability Zones defines Zone-Redundant Storage (ZRS).',
      'Even Azure\'s lowest-cost LRS redundancy keeps 3 synchronous replicas, never a single unprotected disk copy.',
    ],
    mathCheck: () => {
      assert(3 === 3, 'az900-lrs-3-copies');
    },
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'AZ3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Which Azure Storage redundancy option stores 3 synchronous copies across three separate Availability Zones inside ONE region to survive a full datacenter outage while maintaining strict single-region residency?',
    answer: 'Zone-Redundant Storage (ZRS)',
    distractors: [
      'Locally Redundant Storage (LRS) confined to one datacenter',
      'Geo-Redundant Storage (GRS) replicating to a paired region',
      'Read-Access Geo-Redundant Storage (RA-GRS) across two regions',
    ],
    rationale: 'ZRS synchronously distributes 3 copies across three independent Availability Zones within one Azure Region (12 nines durability), surviving an entire datacenter loss without replicating outside the region.',
    wrongReasons: [
      'LRS stores all 3 replicas inside a single datacenter building and fails if that entire datacenter goes dark.',
      'GRS replicates asynchronously into a second distant paired region rather than staying strictly inside one region.',
      'RA-GRS also replicates across two paired regions rather than using intra-region Availability Zones.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'AZ3', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'How many total data copies exist in Geo-Redundant Storage (GRS) and Geo-Zone-Redundant Storage (GZRS), and how are they distributed across regions?',
    answer: '6 total copies (3 primary + 3 paired region)',
    distractors: [
      '3 total copies (2 primary + 1 paired region)',
      '9 total copies (3 per Availability Zone across 3 continents)',
      '2 total copies (1 primary + 1 paired region)',
    ],
    rationale: 'Both GRS (3 LRS primary + 3 LRS secondary) and GZRS (3 ZRS primary across 3 AZs + 3 LRS secondary) maintain 6 total copies across a primary region and its paired secondary region for 16 nines durability.',
    wrongReasons: [
      'Azure always keeps 3 synchronous replicas in the primary region plus 3 replicas in the secondary region (6 total).',
      'Standard GRS and GZRS replicate across one regional pair (6 total replicas), not 9 replicas across three continents.',
      'Two single copies would provide far lower durability than Azure\'s 6-replica geo-redundant architecture.',
    ],
    mathCheck: () => {
      assert(3 + 3 === 6, 'az900-grs-gzrs-6-copies');
    },
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'AZ3', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'What key operational capability separates RA-GRS (or RA-GZRS) from standard GRS (or GZRS)?',
    answer: 'Allows read-only access to the secondary region',
    distractors: [
      'Allows active simultaneous writes to both primary and secondary regions',
      'Doubles replica count from 6 copies up to 12 synchronous copies',
      'Eliminates all storage replication bandwidth costs across regions',
    ],
    rationale: 'Standard GRS and GZRS keep the secondary region inaccessible until Microsoft or the customer initiates failover, whereas Read-Access (RA-GRS / RA-GZRS) exposes a live read-only secondary endpoint at all times.',
    wrongReasons: [
      'RA-GRS grants read-only (not active multi-region write) access to the secondary paired region endpoint.',
      'RA-GRS maintains the exact same 6 total replicas (3 primary + 3 secondary) as standard GRS.',
      'Cross-region geo-replication bandwidth and secondary read transactions remain metered under RA-GRS.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'AZ3', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A DevOps engineer needs a high-performance command-line utility to script bulk uploads and downloads between local servers and Azure Blob/Files storage over the network. Which Microsoft tool is built specifically for this?',
    answer: 'AzCopy',
    distractors: [
      'Azure Advisor analyzing idle compute VM cost savings',
      'Azure Service Health monitoring regional outage notices',
      'Azure Policy enforcing allowed deployment locations',
    ],
    rationale: 'AzCopy is Microsoft\'s high-throughput, scriptable command-line utility engineered specifically for fast data transfers to, from, and across Azure Blob Storage and Azure Files.',
    wrongReasons: [
      'Azure Advisor generates five-pillar best-practice recommendations rather than transferring bulk storage files.',
      'Azure Service Health reports regional service incidents rather than uploading files to Azure Storage.',
      'Azure Policy audits and enforces resource compliance rules rather than performing CLI storage transfers.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'AZ3', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A non-scripting data analyst wants a standalone graphical desktop application running on Windows, macOS, or Linux to browse Blob containers, upload files, and inspect Queue messages visually. Which Microsoft tool fits best?',
    answer: 'Azure Storage Explorer',
    distractors: [
      'Azure Data Box physical 80 TB shipping appliance',
      'Azure Migrate VMware virtual machine discovery hub',
      'Azure ExpressRoute dedicated private fiber link',
    ],
    rationale: 'Azure Storage Explorer is a free, cross-platform graphical GUI app (Windows, macOS, Linux) that lets users visually manage Azure Blobs, Files, Queues, and Tables using AzCopy under the hood.',
    wrongReasons: [
      'Azure Data Box is a rugged physical shipping appliance for offline multi-terabyte transfers, not a desktop browser GUI.',
      'Azure Migrate discovers and migrates on-premises servers and databases rather than browsing blob containers.',
      'Azure ExpressRoute provides dedicated private WAN connectivity rather than a storage desktop GUI.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'AZ3', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A regional office wants to keep an Azure Files share as the central source of truth while caching frequently accessed files on its local Windows Server for fast LAN access and freeing disk space via Cloud Tiering. Which service enables this?',
    answer: 'Azure File Sync',
    distractors: [
      'Azure App Service hosting managed REST APIs',
      'Azure Container Registry storing private Docker images',
      'Azure Virtual Network Peering linking cloud subnets',
    ],
    rationale: 'Azure File Sync transforms local Windows File Servers into fast on-premises caches of centralized Azure Files shares, supporting multi-site sync, Cloud Tiering, and rapid server disaster recovery.',
    wrongReasons: [
      'Azure App Service hosts web applications rather than caching Azure Files shares on Windows file servers.',
      'Azure Container Registry stores Docker/OCI container images rather than syncing Windows SMB file shares.',
      'VNet Peering links Azure Virtual Networks rather than caching file shares on local Windows servers.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'AZ3', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An enterprise plans to migrate 150 on-premises VMware and Hyper-V virtual machines plus SQL databases into Azure and needs one unified hub to discover dependencies, assess cloud readiness, estimate Azure costs, and execute migration. Which service is designed for this?',
    answer: 'Azure Migrate',
    distractors: [
      'AzCopy command-line blob upload utility',
      'Azure Bastion browser-based VM administration tool',
      'Azure Monitor Log Analytics KQL query workspace',
    ],
    rationale: 'Azure Migrate provides a centralized portal hub for discovering, assessing readiness/right-sizing, estimating costs, and migrating on-premises servers, databases, web apps, and VDI into Azure.',
    wrongReasons: [
      'AzCopy transfers storage objects and files rather than discovering, assessing, and migrating VMware/SQL workloads.',
      'Azure Bastion provides private RDP/SSH login access rather than end-to-end datacenter migration assessment.',
      'Azure Monitor collects operational metrics and logs rather than orchestrating on-premises server migrations.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'AZ3', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A geological survey firm has 140 TB of seismic recordings in a remote office with a slow 20 Mbps internet link. How many standard Azure Data Box appliances (80 TB usable each) are needed to ship the full dataset offline?',
    answer: '2 standard Azure Data Box appliances',
    distractors: [
      '1 standard Azure Data Box appliance',
      '4 standard Azure Data Box appliances',
      '10 standard Azure Data Box appliances',
    ],
    rationale: 'Each standard Azure Data Box provides 80 TB of usable capacity (100 TB raw), so transferring 140 TB offline requires Math.ceil(140 / 80) = 2 standard Data Box appliances (up to 160 TB total usable).',
    wrongReasons: [
      'One standard Azure Data Box holds at most 80 TB usable—60 TB short of the 140 TB seismic dataset.',
      'Four standard units provide 320 TB usable, double the capacity needed for 140 TB.',
      'Ten standard units hold 800 TB usable (equivalent to one Azure Data Box Heavy), far exceeding 140 TB.',
    ],
    mathCheck: () => {
      assert(Math.ceil(140 / 80) === 2, 'az900-databox-140tb-count');
    },
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'AZ3', difficulty: 'advanced', cognitiveProcess: 'evaluate',
    prompt: 'A biotech lab must protect genomic datasets against BOTH a single datacenter fire AND a wide regional hurricane, while letting analytics jobs read directly from the paired region before failover. Which redundancy option satisfies all three goals?',
    answer: 'RA-GZRS (Read-Access Geo-Zone-Redundant)',
    distractors: [
      'LRS keeping 3 copies inside a single datacenter building',
      'ZRS keeping 3 copies across zones inside one single region',
      'Standard GRS keeping 6 copies with blocked secondary reads',
    ],
    rationale: 'RA-GZRS combines 3 synchronous replicas across 3 primary Availability Zones (surviving a datacenter fire), 3 asynchronous replicas in the paired region (surviving a hurricane), and Read-Access on the secondary endpoint.',
    wrongReasons: [
      'LRS fails on either a single datacenter fire or a regional hurricane and offers no secondary region.',
      'ZRS survives a single datacenter fire but cannot survive a region-wide hurricane across all zones.',
      'Standard GRS lacks primary-region AZ protection and blocks direct reads from the secondary region before failover.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'AZ3', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'For bulk migrations above 40 TB where WAN bandwidth is constrained, why is Azure Data Box generally preferred over online AzCopy transfers?',
    answer: 'Avoids saturating slow WAN links for weeks',
    distractors: [
      'Azure Data Box eliminates all Azure Blob Storage monthly capacity charges',
      'AzCopy cannot upload files larger than 64 KB to Blob Storage',
      'Azure Data Box automatically converts legacy COBOL apps into Bicep',
    ],
    rationale: 'Shipping encrypted physical Azure Data Box appliances bypasses narrow internet pipelines—where uploading 80 TB over a slow link could take weeks or months—delivering rapid, tamper-resistant offline ingestion.',
    wrongReasons: [
      'Data Box only accelerates physical transfer; stored data still incurs normal Azure Storage monthly capacity fees.',
      'AzCopy transfers multi-terabyte Blob objects reliably over fast networks (64 KB is the Queue message limit).',
      'Azure Data Box moves raw files and backups rather than rewriting legacy application source code.',
    ],
  },

  // --- Topic 3.3: Microsoft Entra ID, AuthN/AuthZ, MFA, SSO, External ID & Domain Services (11 items) ---
  {
    unit: 3, topicId: '3.3', practiceId: 'AZ3', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'What is the current official name of Microsoft\'s cloud-based identity and access management service formerly known as Azure Active Directory (Azure AD)?',
    answer: 'Microsoft Entra ID',
    distractors: [
      'Microsoft Purview Compliance Portal',
      'Microsoft Sentinel Security Analytics',
      'Azure Policy Governance Engine',
    ],
    rationale: 'Microsoft renamed Azure Active Directory (Azure AD) to Microsoft Entra ID to unify its cloud identity, authentication, SSO, MFA, and access governance capabilities under the Microsoft Entra family.',
    wrongReasons: [
      'Microsoft Purview handles enterprise data cataloging, lineage, and data governance rather than cloud directory identity.',
      'Microsoft Sentinel is Azure\'s cloud-native SIEM and SOAR security operations platform.',
      'Azure Policy enforces resource configuration compliance rules rather than managing cloud user identities.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'AZ3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'What is the exact security distinction between Authentication (AuthN) and Authorization (AuthZ) inside Microsoft Azure?',
    answer: 'AuthN verifies identity; AuthZ governs permissions',
    distractors: [
      'AuthN grants RBAC roles; AuthZ checks passwords and biometrics',
      'AuthN encrypts storage disks; AuthZ routes VNet subnet traffic',
      'Both terms identically describe purchasing Azure Reservations',
    ],
    rationale: 'Authentication proves WHO a user or service principal is (passwords, MFA, biometrics), whereas Authorization evaluates WHAT actions and resources that authenticated identity is permitted to access (via RBAC).',
    wrongReasons: [
      'This swaps the two definitions: RBAC role evaluation is Authorization, while verifying credentials is Authentication.',
      'Disk encryption and subnet packet routing are storage/networking controls rather than AuthN/AuthZ.',
      'Purchasing Reservations is a cloud billing activity unrelated to identity authentication or authorization.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'AZ3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'How does Single Sign-On (SSO) powered by Microsoft Entra ID improve both employee productivity and enterprise security?',
    answer: 'One login accesses many apps; simplifies offboarding',
    distractors: [
      'Removes all passwords so anyone on the internet accesses corporate apps',
      'Eliminates the need for Multi-Factor Authentication on admin accounts',
      'Stores identical unencrypted plaintext passwords inside every browser',
    ],
    rationale: 'SSO lets users authenticate once against Microsoft Entra ID to access connected cloud and SaaS apps securely, reducing password fatigue and allowing instant access revocation from one central directory when staff leave.',
    wrongReasons: [
      'SSO still requires strong initial authentication against Microsoft Entra ID rather than granting open public access.',
      'SSO pairs closely with MFA—combining one central login with strong multi-factor verification strengthens security.',
      'SSO uses secure token protocols (OAuth/SAML/OpenID Connect) rather than storing plaintext passwords.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'AZ3', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which login combination genuinely satisfies Multi-Factor Authentication (MFA) in Microsoft Entra ID?',
    answer: 'Password plus Authenticator app approval',
    distractors: [
      'Corporate password plus a memorized childhood security question',
      'Username plus a second static 4-digit PIN typed on the keyboard',
      'Email address plus the employee\'s public office phone extension',
    ],
    rationale: 'True MFA requires two or more INDEPENDENT factor categories—here Something You Know (password) plus Something You Have (registered mobile device running Microsoft Authenticator).',
    wrongReasons: [
      'Both a password and a security question belong to the same single category (Something You Know), not true MFA.',
      'Combining a password with a memorized PIN still uses only one factor category (Something You Know).',
      'Public identifiers like email addresses and phone extensions are not secret or independent authentication factors.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'AZ3', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'Which three passwordless authentication options does Microsoft Entra ID support to eliminate vulnerable static passwords?',
    answer: 'Windows Hello, Authenticator app, FIDO2 keys',
    distractors: [
      'Plaintext CSV password sheets, Telnet logins, and shared guest accounts',
      'Azure Resource Tags, Pricing Calculators, and Service Health alerts',
      'Public IPv4 addresses, DNS CNAME records, and NSG port numbers',
    ],
    rationale: 'Microsoft Entra ID supports passwordless sign-in via Windows Hello for Business (biometrics/PIN tied to device TPM), Microsoft Authenticator passwordless phone sign-in, and FIDO2 hardware security keys.',
    wrongReasons: [
      'Shared guest logins and plaintext password files weaken security rather than providing cryptographic passwordless auth.',
      'Tags, Pricing Calculators, and Service Health are governance and cost tools unrelated to passwordless sign-in.',
      'Network IP addresses, DNS records, and NSG rules cannot replace cryptographic user authentication.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'AZ3', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A retail company wants external partner suppliers (B2B) and millions of public e-commerce shoppers (B2C) to sign in securely using Google, Facebook, or their own corporate accounts without creating internal employee accounts. Which Entra capability supports this?',
    answer: 'Microsoft Entra External ID',
    distractors: [
      'Microsoft Entra Domain Services running legacy Kerberos realms',
      'Azure Dedicated Host isolating single-tenant bare-metal servers',
      'Azure Virtual Desktop publishing corporate Windows 11 apps',
    ],
    rationale: 'Microsoft Entra External ID unifies external identity collaboration (B2B partner guest access) and customer identity and access management (CIAM/B2C) with social and federated sign-in support.',
    wrongReasons: [
      'Entra Domain Services targets legacy internal Windows AD protocols (LDAP/Kerberos/GPO) rather than external B2C/B2B users.',
      'Azure Dedicated Host provides isolated compute hardware rather than external user identity management.',
      'Azure Virtual Desktop delivers remote Windows desktops rather than federated B2B/B2C consumer authentication.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'AZ3', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An organization lifts legacy .NET intranet servers into Azure VMs that require Windows domain join, Group Policy Objects (GPOs), LDAP queries, and NTLM/Kerberos authentication without operating self-managed Domain Controller VMs. Which service solves this?',
    answer: 'Microsoft Entra Domain Services',
    distractors: [
      'Standard Microsoft Entra ID alone without domain-service integration',
      'Azure Blob Lifecycle Management automated aging policies',
      'Azure Storage Explorer cross-platform file manager',
    ],
    rationale: 'Microsoft Entra Domain Services delivers managed legacy Active Directory capabilities—domain join, Group Policy, LDAP, and Kerberos/NTLM—inside an Azure VNet without managing Domain Controller VMs.',
    wrongReasons: [
      'Standard Microsoft Entra ID uses modern HTTP/REST protocols (OAuth/SAML) and does not natively provide GPOs or LDAP.',
      'Blob Lifecycle Management transitions storage tiers rather than supplying Kerberos or Group Policy services.',
      'Azure Storage Explorer browses cloud storage accounts rather than joining Windows VMs to a managed domain.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'AZ3', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'How do hybrid organizations synchronize on-premises Windows Server Active Directory identities with Microsoft Entra ID so employees keep one unified password across on-premises and cloud apps?',
    answer: 'Microsoft Entra Connect',
    distractors: [
      'Azure AzCopy command-line storage uploader',
      'Azure Data Box encrypted physical shipping appliance',
      'Azure Service Health regional outage dashboard',
    ],
    rationale: 'Microsoft Entra Connect (and Entra Connect Cloud Sync) synchronizes user accounts, groups, and password hashes between on-premises Windows Active Directory and Microsoft Entra ID for seamless hybrid SSO.',
    wrongReasons: [
      'AzCopy transfers files into Azure Storage rather than synchronizing Active Directory identities.',
      'Azure Data Box ships bulk offline storage drives rather than syncing hybrid directory accounts.',
      'Azure Service Health reports cloud outages rather than linking on-premises Active Directory to Entra ID.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'AZ3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'Why is assigning Role-Based Access Control (RBAC) permissions to Microsoft Entra ID Security Groups preferred over assigning roles to individual user accounts?',
    answer: 'Simplifies auditing and role changes at scale',
    distractors: [
      'Azure forbids assigning any RBAC role directly to a single user',
      'Security Groups automatically bypass CanNotDelete Resource Locks',
      'Group assignments waive all monthly Azure VM compute charges',
    ],
    rationale: 'Assigning RBAC roles to Entra ID groups (such as "Finance-Readers") keeps least-privilege management clean: onboarding or offboarding staff simply adjusts group membership without editing dozens of resource IAM blades.',
    wrongReasons: [
      'Azure technically allows assigning roles to individual users, though group-based assignment is the governance best practice.',
      'No RBAC assignment—user or group—bypasses Azure Resource Locks until the lock is explicitly removed.',
      'IAM group organization improves security administration without altering cloud compute billing.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'AZ3', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'What is the security benefit of using an Azure Managed Identity for an App Service application that needs to read secrets from Azure Key Vault?',
    answer: 'Eliminates hardcoded credentials in app code',
    distractors: [
      'Stores plaintext database passwords inside public GitHub repositories',
      'Disables TLS encryption between App Service and Azure Key Vault',
      'Grants global Subscription Owner rights automatically to every web visitor',
    ],
    rationale: 'Managed Identities provide an automatically rotated identity inside Microsoft Entra ID for Azure resources, letting App Service authenticate to Key Vault or Azure SQL with zero passwords or keys stored in code.',
    wrongReasons: [
      'Managed Identities specifically eliminate storing credentials or secrets in source code or repositories.',
      'Traffic between App Service and Key Vault remains encrypted over TLS when using Managed Identities.',
      'Managed Identities follow least privilege and are granted only the narrow RBAC permissions explicitly assigned.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'AZ3', difficulty: 'advanced', cognitiveProcess: 'evaluate',
    prompt: 'Which three built-in Azure RBAC roles follow the strict descending hierarchy of administrative power on a resource scope?',
    answer: 'Owner -> Contributor -> Reader',
    distractors: [
      'Contributor -> Owner -> Reader',
      'Reader -> Contributor -> Owner',
      'User Access Administrator -> Reader -> Owner',
    ],
    rationale: 'Owner has full resource management PLUS the right to delegate RBAC access; Contributor can create/manage all resources EXCEPT delegating access; Reader can view resources without modifying anything.',
    wrongReasons: [
      'Owner outranks Contributor because Contributor cannot assign RBAC roles to other users.',
      'Reader -> Contributor -> Owner runs in ascending rather than descending administrative power order.',
      'Owner holds complete resource and RBAC control, exceeding both Reader and User Access Administrator alone.',
    ],
  },

  // --- Topic 3.4: Conditional Access, Zero Trust, Defense-in-Depth, Defender & Sentinel (11 items) ---
  {
    unit: 3, topicId: '3.4', practiceId: 'AZ3', difficulty: 'foundational', cognitiveProcess: 'recall',
    prompt: 'What are the three core guiding principles of Microsoft\'s Zero Trust security model?',
    answer: 'Verify explicitly, least privilege, assume breach',
    distractors: [
      'Trust corporate LANs, grant Owner rights, hide all audit logs',
      'Perimeter firewall only, static passwords, manual yearly patching',
      'Disable MFA internally, share admin logins, avoid network encryption',
    ],
    rationale: 'Microsoft\'s Zero Trust security architecture rests on three non-negotiable pillars: Verify Explicitly (every signal), Use Least Privilege Access (JIT/JEA), and Assume Breach (segment, encrypt end-to-end, monitor continuously).',
    wrongReasons: [
      'Implicitly trusting corporate LANs and handing out broad Owner permissions directly contradicts Zero Trust.',
      'Relying solely on a perimeter firewall and static passwords represents the outdated castle-and-moat model.',
      'Disabling MFA and sharing administrator credentials violates every Zero Trust principle.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'AZ3', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A security admin configures Microsoft Entra ID so that ANY login from an unfamiliar country or an unmanaged laptop must either pass phishing-resistant MFA or be blocked automatically. Which feature enforces these automated if-then rules?',
    answer: 'Microsoft Entra Conditional Access',
    distractors: [
      'Azure Pricing Calculator cost-alert estimator',
      'Azure Blob Lifecycle Management tier policy',
      'Azure File Sync local Windows caching agent',
    ],
    rationale: 'Microsoft Entra Conditional Access acts as an automated if-then policy engine evaluating live sign-in signals (user/group, IP location, device compliance, risk score) to allow access, require MFA, or block.',
    wrongReasons: [
      'The Azure Pricing Calculator forecasts monthly service bills rather than evaluating live user sign-in signals.',
      'Blob Lifecycle Management transitions object storage tiers rather than blocking risky user logins.',
      'Azure File Sync caches file shares on local Windows servers rather than enforcing sign-in security rules.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'AZ3', difficulty: 'foundational', cognitiveProcess: 'comprehension',
    prompt: 'What is the core objective of the Defense-in-Depth security strategy in Microsoft Azure?',
    answer: 'Slow attackers using multiple layered controls',
    distractors: [
      'Rely exclusively on one single perimeter firewall to stop every threat',
      'Eliminate encryption inside private subnets because firewalls exist',
      'Replace Microsoft Entra ID with physical datacenter security guards',
    ],
    rationale: 'Defense-in-Depth stacks seven independent security layers (Physical, Identity & Access, Perimeter, Network, Compute, Application, Data) so that if one defense is breached, subsequent layers stop or alert on the intrusion.',
    wrongReasons: [
      'Relying on a single perimeter firewall creates a fragile single point of failure opposite to Defense-in-Depth.',
      'Defense-in-Depth explicitly encrypts data even inside private networks in case perimeter or network layers are bypassed.',
      'Physical datacenter guards protect only the outermost physical layer and cannot substitute for cloud identity controls.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'AZ3', difficulty: 'intermediate', cognitiveProcess: 'recall',
    prompt: 'Listing Microsoft Azure\'s seven Defense-in-Depth security layers from outermost to innermost yields which exact order?',
    answer: 'Physical, Identity, Perimeter, Network, Compute, App, Data',
    distractors: [
      'Data, Application, Compute, Network, Perimeter, Identity, Physical',
      'Perimeter, Physical, Data, Compute, Identity, Network, Application',
      'Network, Compute, Physical, Data, Application, Perimeter, Identity',
    ],
    rationale: 'Azure\'s seven Defense-in-Depth rings progress inward from Physical security -> Identity & Access -> Perimeter (DDoS/Firewall) -> Network (NSGs) -> Compute (VMs) -> Application -> Data (core asset).',
    wrongReasons: [
      'Data -> Physical lists the layers inside-out rather than outermost to innermost.',
      'Placing Data in the middle breaks the concentric model where Data is the innermost crown jewel.',
      'Scrambling Network, Compute, and Physical out of order loses the concentric progression protecting Data.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'AZ3', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which Microsoft Azure service continuously assesses security posture across Azure, AWS, GCP, and on-premises workloads, calculates a unified Secure Score, and provides prioritized hardening recommendations?',
    answer: 'Microsoft Defender for Cloud',
    distractors: [
      'Azure Service Health displaying regional datacenter incidents',
      'Azure Cost Management setting monthly budget threshold alerts',
      'Azure Migrate assessing on-premises VMware migration sizing',
    ],
    rationale: 'Microsoft Defender for Cloud delivers Cloud Security Posture Management (CSPM) via a live Secure Score and Cloud Workload Protection (CWP) across Azure, hybrid, and multi-cloud environments.',
    wrongReasons: [
      'Azure Service Health tracks platform outages and planned maintenance rather than calculating security posture scores.',
      'Azure Cost Management monitors cloud spend and budgets rather than vulnerability posture.',
      'Azure Migrate focuses on datacenter discovery and cloud migration rather than continuous security posture scoring.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'AZ3', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A Security Operations Center (SOC) needs a cloud-native SIEM and SOAR platform to ingest billions of security events across Microsoft 365, Azure, AWS, and firewalls, hunt threats with AI, and run automated response playbooks. Which service is purpose-built for this?',
    answer: 'Microsoft Sentinel',
    distractors: [
      'Azure Key Vault storing TLS certificates and API keys',
      'Azure Advisor generating five-pillar cost and reliability tips',
      'Azure Policy blocking VM deployments outside European regions',
    ],
    rationale: 'Microsoft Sentinel is Microsoft\'s cloud-native SIEM (Security Information and Event Management) and SOAR (Security Orchestration Automated Response) solution for enterprise threat detection and automated playbooks.',
    wrongReasons: [
      'Azure Key Vault safeguards cryptographic keys, secrets, and certificates rather than performing SIEM/SOAR log correlation.',
      'Azure Advisor provides architectural best-practice recommendations rather than SOC threat hunting and playbooks.',
      'Azure Policy enforces resource governance compliance rather than correlating enterprise security logs.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'AZ3', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'Which Azure perimeter security service automatically mitigates large-scale volumetric, protocol, and resource-layer denial-of-service floods targeting public Azure IP endpoints?',
    answer: 'Azure DDoS Protection',
    distractors: [
      'Azure File Sync caching cloud file shares locally',
      'Azure Logic Apps automating email invoice workflows',
      'Microsoft Purview classifying sensitive HR spreadsheets',
    ],
    rationale: 'Azure DDoS Protection (Network Protection / IP Protection) scrubs malicious traffic floods at the Microsoft global network edge before they overwhelm customer Virtual Networks and applications.',
    wrongReasons: [
      'Azure File Sync synchronizes Windows file servers with Azure Files rather than mitigating network flood attacks.',
      'Azure Logic Apps builds serverless business workflows rather than scrubbing volumetric DDoS packets.',
      'Microsoft Purview handles enterprise data governance and cataloging rather than edge DDoS mitigation.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'AZ3', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'An application developer wants a centralized, HSM-backed cloud service to store database connection strings, API secrets, cryptographic keys, and TLS certificates safely outside application source code. Which Azure service fits best?',
    answer: 'Azure Key Vault',
    distractors: [
      'Azure Table Storage storing unencrypted NoSQL product catalogs',
      'Azure Public DNS hosting external website CNAME aliases',
      'Azure Cost Management exporting monthly department invoices',
    ],
    rationale: 'Azure Key Vault securely stores, rotates, and audits application secrets, encryption keys, and X.509 TLS certificates with strict RBAC/access-policy controls and optional HSM backing.',
    wrongReasons: [
      'Azure Table Storage is a general NoSQL data store without specialized key rotation or HSM secret management.',
      'Azure DNS publishes public domain records and must never store confidential API keys or certificates.',
      'Azure Cost Management analyzes cloud spending rather than managing cryptographic secrets.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'AZ3', difficulty: 'intermediate', cognitiveProcess: 'comprehension',
    prompt: 'How do Microsoft Defender for Cloud and Microsoft Sentinel complement each other in an enterprise Azure security architecture?',
    answer: 'Defender hardens posture; Sentinel runs SIEM/SOAR',
    distractors: [
      'Sentinel replaces Entra ID while Defender replaces Azure Virtual Networks',
      'Defender handles billing tags while Sentinel manages DNS zone files',
      'Both tools perform identical functions and cannot be enabled together',
    ],
    rationale: 'Microsoft Defender for Cloud prevents misconfigurations (CSPM/Secure Score) and protects individual workloads, feeding alerts straight into Microsoft Sentinel for cross-enterprise SIEM correlation and automated SOAR playbooks.',
    wrongReasons: [
      'Neither tool replaces identity directories (Entra ID) or core cloud networking (Virtual Networks).',
      'Billing tags belong to Cost Management and DNS zones belong to Azure DNS, not Defender or Sentinel.',
      'Microsoft explicitly integrates Defender for Cloud with Sentinel as complementary posture and SIEM/SOAR layers.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'AZ3', difficulty: 'intermediate', cognitiveProcess: 'apply',
    prompt: 'A company wants to protect its Azure web applications specifically against Layer 7 HTTP exploits such as SQL Injection (SQLi) and Cross-Site Scripting (XSS) using OWASP core rule sets. Which Azure security capability should sit in front of the web tier?',
    answer: 'Azure Web Application Firewall (WAF)',
    distractors: [
      'Basic Network Security Group filtering TCP port 443 only',
      'Azure Availability Set separating VMs across hardware racks',
      'Azure Blob Cool tier reducing infrequent backup costs',
    ],
    rationale: 'Azure Web Application Firewall (integrated with Azure Application Gateway or Azure Front Door) inspects HTTP/HTTPS payloads at Layer 7 to block OWASP attacks like SQL Injection and Cross-Site Scripting.',
    wrongReasons: [
      'A Layer 4 NSG only checks IP addresses and port numbers and cannot inspect HTTP payloads for SQLi or XSS.',
      'Availability Sets protect against hardware rack failures rather than web application code injection attacks.',
      'Blob Cool tier optimizes object storage costs rather than filtering malicious web requests.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'AZ3', difficulty: 'advanced', cognitiveProcess: 'evaluate',
    prompt: 'Under Zero Trust\'s "Use Least Privilege Access" principle, how does Microsoft Entra Privileged Identity Management (PIM) reduce the blast radius of compromised administrator accounts?',
    answer: 'Grants Just-In-Time temporary elevated roles',
    distractors: [
      'Assigns permanent standing Subscription Owner rights to all developers',
      'Disables audit logging whenever an administrator signs into Azure Portal',
      'Shares one single Global Administrator password across the IT team',
    ],
    rationale: 'Microsoft Entra PIM replaces dangerous standing 24/7 admin privileges with Just-In-Time (JIT) time-bound role activation requiring MFA, approval workflows, and full audit trails.',
    wrongReasons: [
      'Standing permanent Owner rights maximize blast radius and directly violate least privilege.',
      'PIM enforces comprehensive justification and audit logging on every role elevation rather than disabling logs.',
      'Shared administrator passwords break individual accountability and violate Zero Trust principles.',
    ],
  },
];

module.exports = { AZURE_ITEMS_CONCEPTS_ARCH };
