'use strict';

// Native Learning Library Chapters (4 chapters x 4 sections = 16 sections, 16 inline KCs)
// and 4 text-accessible architecture/governance diagrams for Microsoft Azure Fundamentals (AZ-900).

const { unitReferences } = require('./azure_fundamentals_blueprint.cjs');

const AZURE_CHAPTER_SPECS = [
  {
    unit: 1,
    summary: 'Covers AZ-900 Domain 1 (Describe Cloud Concepts): Shared Responsibility Matrix, Public/Private/Hybrid/Azure Arc models, CapEx vs. OpEx consumption economics, serverless computing, cloud benefits, and IaaS/PaaS/SaaS service types.',
    objective: 'Evaluate cloud deployment models, CapEx/OpEx economics, shared responsibility boundaries, and IaaS/PaaS/SaaS workloads on Microsoft Azure.',
    sections: [
      {
        heading: '1.1 Shared Responsibility Model & Cloud Deployment Models',
        keyTerms: ['Shared Responsibility Model', 'Public Cloud', 'Private Cloud', 'Hybrid Cloud', 'Multi-Cloud', 'Azure Arc'],
        content: 'In Microsoft Azure, operational and security ownership is split between Microsoft and the customer according to the service model. Across every cloud deployment—IaaS, PaaS, and SaaS—the customer ALWAYS retains accountability for Information and Data, Devices (mobile and PCs), and Accounts and Identities, while Microsoft ALWAYS owns Physical Datacenter, Physical Network, and Physical Hosts. Deployment models span Public Cloud (shared Azure multitenant infrastructure with zero hardware CapEx), Private Cloud (dedicated single-organization datacenter with maximum hardware control), Hybrid Cloud (linking on-premises infrastructure with Azure for compliance or cloud bursting), and Multi-Cloud (spanning Azure plus external clouds), unified via Azure Arc.',
        examples: [
          'A healthcare provider stores regulated patient records in its private on-premises datacenter while bursting analytics workloads into Microsoft Azure, illustrating a Hybrid Cloud architecture.',
          'Even when adopting Microsoft 365 (SaaS), the enterprise remains responsible for classifying sensitive documents and enforcing Entra ID access controls on user accounts.',
        ],
        nonExamples: [
          'Assuming Microsoft is responsible for cleaning up misconfigured public permissions on a customer-owned Azure Storage Blob container violates the Shared Responsibility Model.',
          'Describing a single-tenant private datacenter owned exclusively by one corporation as a Public Cloud confuses Private and Public deployment models.',
        ],
        misconception: 'Believing that moving to SaaS transfers data ownership and user account governance to Microsoft, when the customer always owns data, devices, and accounts across every model.',
        dataRows: [
          ['Always Customer Owned', 'Data & information, endpoints/devices, accounts & identities', 'Expecting Microsoft to classify or govern customer business data'],
          ['Always Microsoft Owned', 'Physical datacenter, physical network, physical host servers', 'Attempting to patch hypervisor firmware inside Azure VMs'],
          ['Hybrid + Azure Arc', 'Combine on-premises compliance with Azure elastic capacity', 'Treating Hybrid Cloud as unable to extend Azure Policy governance'],
        ],
        retrieval: [
          'Which three layers remain strictly the customer\'s responsibility across IaaS, PaaS, and SaaS?',
          'How does Azure Arc extend Azure management across hybrid and multi-cloud servers?',
        ],
        transfer: 'On AZ-900 responsibility questions, remember the two constants: Data/Devices/Accounts = always Customer; Physical Datacenter/Network/Host = always Microsoft.',
        check: {
          prompt: 'An organization migrates its email workload to Microsoft 365 (SaaS) and deploys a web application on Azure App Service (PaaS). Which layer remains exclusively the customer\'s responsibility in both environments?',
          choices: [
            'Information and data',
            'Physical datacenter facility cooling, badge security, and host server racks',
            'Underlying hypervisor patching, host networking switches, and physical cabling',
            'Operating system kernel updates on managed PaaS and SaaS host infrastructure',
          ],
          answerIndex: 0,
          rationale: 'Across IaaS, PaaS, and SaaS, the customer always owns information and data, client devices, and user accounts/identities, whereas Microsoft manages physical datacenters, networks, and hosts.',
        },
      },
      {
        heading: '1.2 Consumption-Based Model, CapEx vs. OpEx & Serverless',
        keyTerms: ['Capital Expenditure (CapEx)', 'Operational Expenditure (OpEx)', 'Consumption-Based Model', 'Pay-As-You-Go', 'Serverless Computing'],
        content: 'Traditional on-premises IT relies on Capital Expenditure (CapEx)—large upfront purchases of physical servers, cooling, and racks amortized over years—requiring organizations to guess peak capacity ahead of time. Microsoft Azure shifts infrastructure into Operational Expenditure (OpEx) using a Consumption-Based Model where organizations pay only for the compute, storage, and bandwidth actually consumed with zero upfront hardware investment. Serverless computing (such as Azure Functions and Azure Logic Apps) pushes consumption billing to the granular execution level, automatically scaling to zero when idle and billing strictly per trigger execution and resource duration.',
        examples: [
          'Replacing a $250,000 upfront server hardware purchase with monthly pay-as-you-go Azure VM and App Service charges converts CapEx into flexible OpEx.',
          'Running an Azure Function to process uploaded invoice PDFs charges solely for execution milliseconds rather than keeping a virtual machine running 24/7.',
        ],
        nonExamples: [
          'Classifying monthly Azure consumption invoices as Capital Expenditure (CapEx) confuses ongoing service usage with upfront physical asset acquisition.',
          'Expecting a permanently running IaaS Virtual Machine to auto-scale to zero billing when idle confuses VM hosting with Serverless Functions.',
        ],
        misconception: 'Thinking serverless computing means no physical servers exist anywhere, when servers still execute the code while Microsoft fully abstracts provisioning, scaling, and OS patching.',
        dataRows: [
          ['CapEx (On-Premises)', 'Upfront physical hardware purchase, fixed peak capacity', 'Treating monthly Azure pay-as-you-go bills as CapEx'],
          ['OpEx (Consumption)', 'Pay only for resources consumed; scale down to cut spend', 'Forgetting idle running Azure VMs still accrue compute charges'],
          ['Serverless (Functions)', 'Event-driven code execution with automatic scale-to-zero', 'Choosing full IaaS VMs for brief sporadic event triggers'],
        ],
        retrieval: [
          'Why does a consumption-based model eliminate the risk of over-provisioning for seasonal traffic spikes?',
          'How does OpEx billing differ from CapEx accounting when spinning up a temporary two-week test lab?',
        ],
        transfer: 'Map "upfront hardware/fixed depreciation" to CapEx, "pay for what you use/monthly subscription" to OpEx, and "event-driven scale-to-zero code" to Serverless.',
        check: {
          prompt: 'A retail company avoids buying $180,000 of physical servers for a six-week holiday sale and instead rents Azure compute capacity billed strictly by hourly usage. Which economic model is the company adopting?',
          choices: [
            'Consumption-based OpEx model',
            'Upfront Capital Expenditure model with five-year physical asset depreciation',
            'Dedicated single-tenant private datacenter hardware ownership and colocation',
            'Fixed-capacity perpetual software licensing independent of active utilization',
          ],
          answerIndex: 0,
          rationale: 'Paying strictly for temporary cloud resources consumed without upfront hardware investment exemplifies Operational Expenditure (OpEx) under Azure\'s consumption-based model.',
        },
      },
      {
        heading: '1.3 Cloud Benefits: High Availability, Scalability, Elasticity & Reliability',
        keyTerms: ['High Availability', 'Vertical Scaling', 'Horizontal Scaling', 'Elasticity', 'Reliability', 'Predictability', 'Agility', 'Disaster Recovery'],
        content: 'Microsoft Azure delivers distinct architectural benefits that AZ-900 exams test carefully. High Availability keeps applications continuously operational with minimal downtime backed by Service Level Agreements (SLAs). Scalability adjusts capacity to match demand—either Vertical Scaling (scaling up/down by adding CPU or RAM to one VM) or Horizontal Scaling (scaling out/in by adding or removing VM instances). Elasticity automates scaling up and down dynamically as load spikes or subsides. Reliability guarantees recovery from failures, Disaster Recovery restores operations after regional catastrophes, Predictability ensures consistent performance and transparent cost forecasting, and Agility enables rapid provisioning of global services in minutes.',
        examples: [
          'Configuring Azure Virtual Machine Scale Sets to automatically launch five extra instances when CPU exceeds 75% and terminate them overnight demonstrates Horizontal Scaling and Elasticity.',
          'Upgrading a single database server from 4 vCPUs to 16 vCPUs to handle heavier queries demonstrates Vertical Scaling (scaling up).',
        ],
        nonExamples: [
          'Calling a manual hardware upgrade to add RAM to one server "horizontal elasticity" confuses Vertical Scaling with automated Horizontal Elasticity.',
          'Confusing High Availability (staying online during routine component failures) with Agility (deploying new environments rapidly) mixes unrelated cloud benefits.',
        ],
        misconception: 'Using Scalability and Elasticity interchangeably—Scalability is the architectural capability to adjust capacity, whereas Elasticity specifically denotes automatic dynamic expansion and contraction.',
        dataRows: [
          ['Vertical vs. Horizontal', 'Vertical = bigger VM (CPU/RAM); Horizontal = more VM instances', 'Adding RAM to a single VM and calling it Horizontal Scale-Out'],
          ['Elasticity', 'Automatic scale-out during spikes and scale-in when idle', 'Assuming manual ticket-driven capacity expansion is Elastic'],
          ['High Availability vs. DR', 'HA = continuous uptime (SLAs/AZs); DR = cross-region recovery', 'Relying on a single VM in one zone for regional disaster recovery'],
        ],
        retrieval: [
          'What distinguishes Vertical Scaling (scale up) from Horizontal Scaling (scale out) in Azure compute?',
          'How do Performance Predictability and Cost Predictability work together in cloud architecture?',
        ],
        transfer: 'Look for keywords: "add CPU/RAM" = Vertical, "add instances" = Horizontal, "automatically adjusts up/down" = Elasticity, "uptime SLA" = High Availability.',
        check: {
          prompt: 'An online ticketing platform hosted on Azure automatically adds twelve extra web server instances during a concert launch and removes them automatically two hours later when traffic drops. Which cloud benefit best describes this automatic behavior?',
          choices: [
            'Elasticity',
            'Vertical scaling by upgrading physical memory sticks inside one server',
            'Capital expenditure amortization across multi-year datacenter equipment leases',
            'Manual disaster recovery failover initiated after a regional power outage',
          ],
          answerIndex: 0,
          rationale: 'Elasticity specifically describes a cloud system\'s ability to automatically expand resources to handle traffic surges and shrink automatically when demand recedes.',
        },
      },
      {
        heading: '1.4 Cloud Service Types: IaaS, PaaS & SaaS',
        keyTerms: ['Infrastructure as a Service (IaaS)', 'Platform as a Service (PaaS)', 'Software as a Service (SaaS)', 'Lift-and-Shift', 'Azure App Service', 'Microsoft 365'],
        content: 'Cloud services sit along a control-versus-convenience spectrum. Infrastructure as a Service (IaaS)—such as Azure Virtual Machines and Virtual Networks—gives the customer maximum flexibility and control over the guest operating system, middleware, runtime, and applications, making it ideal for lift-and-shift migrations and custom OS configurations. Platform as a Service (PaaS)—such as Azure App Service, Azure SQL Database, and Azure Functions—eliminates OS patching and middleware management so developers focus purely on code and application data. Software as a Service (SaaS)—such as Microsoft 365, Dynamics 365, and Microsoft Teams—delivers finished turnkey applications over the browser with minimal administrative overhead.',
        examples: [
          'Migrating a legacy Windows Server ERP system that requires custom registry edits and OS-level drivers onto Azure Virtual Machines is a classic IaaS lift-and-shift scenario.',
          'Deploying a Node.js web API straight to Azure App Service so Microsoft handles OS security updates and web server runtime patching exemplifies PaaS.',
        ],
        nonExamples: [
          'Selecting Azure Virtual Machines (IaaS) when developers explicitly want zero operating system patching overhead contradicts PaaS best practices.',
          'Expecting to install custom kernel-level drivers inside Microsoft 365 (SaaS) confuses SaaS turnkey software with IaaS infrastructure control.',
        ],
        misconception: 'Assuming PaaS provides more OS-level control than IaaS, when IaaS gives the highest control (and highest maintenance burden) while SaaS gives the least control and lowest operational overhead.',
        dataRows: [
          ['IaaS (Azure VMs)', 'Highest control; customer patches guest OS & runtime', 'Choosing IaaS when team wants zero OS maintenance'],
          ['PaaS (App Service / SQL DB)', 'Microsoft patches OS & middleware; team deploys code', 'Attempting RDP login to patch OS kernel on Azure SQL DB'],
          ['SaaS (Microsoft 365)', 'Turnkey finished software; customer configures users/data', 'Building custom low-level virtual networks inside a SaaS app'],
        ],
        retrieval: [
          'Which cloud service model leaves guest operating system patching to the customer?',
          'Why is PaaS preferred over IaaS for rapid web application development with small operations teams?',
        ],
        transfer: 'Control order: IaaS (most control, OS patching = customer) -> PaaS (code focus, OS patching = Microsoft) -> SaaS (ready-to-use app, Microsoft 365).',
        check: {
          prompt: 'A software team wants to deploy a REST API and relational database quickly without patching operating systems, configuring web servers, or managing underlying VM hardware. Which Azure service model best fits this goal?',
          choices: [
            'Platform as a Service (PaaS)',
            'Infrastructure as a Service with custom guest operating system maintenance',
            'Software as a Service offering a prebuilt email and calendar suite',
            'Private on-premises datacenter virtualization with manual physical server racking',
          ],
          answerIndex: 0,
          rationale: 'PaaS offerings such as Azure App Service and Azure SQL Database offload OS patching, middleware, and infrastructure management to Microsoft so developers deploy code directly.',
        },
      },
    ],
  },
  {
    unit: 2,
    summary: 'Covers AZ-900 Domain 2 Part I: Azure Regions, Region Pairs, Availability Zones, Management Groups/Subscriptions/Resource Groups hierarchy, Azure Compute options, and Azure Virtual Networking.',
    objective: 'Select Azure architectural boundaries, compute services, and virtual networking components that satisfy SLA, isolation, and connectivity goals.',
    sections: [
      {
        heading: '2.1 Azure Regions, Region Pairs, Availability Zones & Sovereign Regions',
        keyTerms: ['Azure Region', 'Availability Zone (AZ)', 'Region Pair', 'Geography', 'Sovereign Regions', 'Azure Government'],
        content: 'Azure organizes physical datacenters into Geographies (preserving data-residency and compliance boundaries) containing Azure Regions. Inside supported regions, Availability Zones (AZs) are physically separate datacenters—at least three per enabled region—each with independent power, cooling, and networking, protecting workloads against single-datacenter outages and boosting VM SLA from 99.95% (Availability Set) to 99.99%. Most Azure Regions also belong to a Region Pair at least 300 miles apart within the same Geography, enabling geo-redundant replication (GRS), sequential platform updates, and prioritized regional recovery. Sovereign Regions such as Azure Government and Azure China 21Vianet provide physically and logically isolated compliance environments.',
        examples: [
          'Deploying web and database replicas across Zones 1, 2, and 3 in East US protects an application if a fire disables one entire datacenter building.',
          'Pairing East US with West US over 300 miles apart ensures a regional hurricane cannot simultaneously knock out both primary and secondary geo-replicated storage.',
        ],
        nonExamples: [
          'Assuming every single Azure region globally supports Availability Zones ignores that only AZ-enabled regions provide three physically separated zones.',
          'Relying on Availability Zones alone to survive a region-wide natural disaster confuses intra-region AZ resilience with geo-paired regional disaster recovery.',
        ],
        misconception: 'Thinking Availability Zones span multiple countries or continents, when Availability Zones are physically separate datacenters located within a single Azure Region connected by low-latency fiber.',
        dataRows: [
          ['Availability Zones (AZ)', '3+ separate datacenters in 1 region (independent power/cool)', 'Confusing AZs with cross-region geo-redundancy'],
          ['Region Pairs', '2 regions 300+ miles apart in same geography; sequential updates', 'Expecting Region Pairs to violate sovereign data residency'],
          ['Sovereign Regions', 'Isolated Azure Government / China clouds for strict compliance', 'Deploying regulated federal workloads into standard public regions'],
        ],
        retrieval: [
          'What SLA difference separates an Availability Set (99.95%) from VMs spanning Availability Zones (99.99%)?',
          'Why does Microsoft stagger platform updates sequentially across paired regions?',
        ],
        transfer: 'Single rack failure = Availability Set (99.95%); single datacenter failure = Availability Zones (99.99%); full regional catastrophe = Region Pair.',
        check: {
          prompt: 'An architect must guarantee a 99.99% Azure VM uptime SLA that survives a complete power and cooling failure inside one datacenter building within the East US region. Which architectural feature fulfills this requirement?',
          choices: [
            'Availability Zones',
            'Single standalone virtual machine running on standard local disk storage',
            'Single datacenter rack configured with manual nightly tape archival backups',
            'Logical resource tags applied across development and production billing groups',
          ],
          answerIndex: 0,
          rationale: 'Deploying VMs across physically separated Availability Zones inside an Azure Region protects against a whole datacenter failure and provides Microsoft\'s 99.99% VM availability SLA.',
        },
      },
      {
        heading: '2.2 Azure Resource Hierarchy: Management Groups, Subscriptions & Resource Groups',
        keyTerms: ['Management Group', 'Azure Subscription', 'Resource Group', 'Azure Resource', 'Scope Inheritance', 'Tenant Root Group'],
        content: 'Azure manages resources through a strict four-level scope hierarchy from broadest to narrowest: Management Groups -> Subscriptions -> Resource Groups -> Individual Resources. Access controls (RBAC), Azure Policies, and Resource Locks applied at a higher scope inherit automatically downward to child scopes. Management Groups support up to six levels of depth beneath the Tenant Root Group to govern multiple subscriptions uniformly. Subscriptions act as logical billing, access, and quota boundaries. Resource Groups are logical lifecycle containers where every Azure resource must reside in exactly ONE Resource Group at a time—though resources inside one Resource Group may live in different Azure Regions, and Resource Groups CANNOT be nested.',
        examples: [
          'Assigning an Azure Policy restricting allowed VM SKUs at a Management Group enforces that rule automatically across all twelve child subscriptions.',
          'Placing a temporary training lab\'s VM, VNet, and storage account in one Resource Group allows deleting the entire lab cleanly in a single operation.',
        ],
        nonExamples: [
          'Attempting to nest a sub-Resource Group inside a parent Resource Group fails because Azure prohibits nesting Resource Groups.',
          'Assuming a Resource Group forces all contained resources to reside in the exact same Azure Region confuses Resource Group metadata location with resource region.',
        ],
        misconception: 'Believing that deleting a Resource Group leaves its child resources intact, when deleting a Resource Group permanently deletes every resource contained inside it.',
        dataRows: [
          ['Hierarchy Order', 'Management Group -> Subscription -> Resource Group -> Resource', 'Reversing Subscription above Management Group'],
          ['Resource Group Rules', '1 RG per resource; NO nesting; can span multiple regions', 'Trying to put one VM into two Resource Groups simultaneously'],
          ['Management Groups', 'Up to 6 levels deep below Tenant Root; policies inherit down', 'Thinking Management Groups generate separate billing invoices'],
        ],
        retrieval: [
          'Can resources located in East US and West Europe live inside the exact same Azure Resource Group?',
          'How many levels of Management Groups can exist below the Tenant Root Group?',
        ],
        transfer: 'Remember three strict Resource Group rules: (1) every resource belongs to ONE RG, (2) NO nesting RGs, (3) RGs CAN contain resources from multiple regions.',
        check: {
          prompt: 'A cloud governance team must apply identical compliance policies and RBAC assignments uniformly across fifteen separate department Azure subscriptions in one action. Which scope level sits directly above Subscriptions for this purpose?',
          choices: [
            'Management Groups',
            'Nested child resource groups placed inside a single production billing account',
            'Individual network security groups bound to regional virtual machine subnets',
            'Local storage account containers organized by department cost-center labels',
          ],
          answerIndex: 0,
          rationale: 'Management Groups sit above Subscriptions in Azure\'s four-tier hierarchy (up to 6 levels deep), enabling unified inheritance of Azure Policies and RBAC across multiple subscriptions.',
        },
      },
      {
        heading: '2.3 Azure Compute Services: VMs, VMSS, App Service, Containers & AVD',
        keyTerms: ['Azure Virtual Machines', 'VM Scale Sets (VMSS)', 'Availability Sets', 'Azure App Service', 'Azure Functions', 'ACI', 'AKS', 'Azure Virtual Desktop (AVD)'],
        content: 'Azure provides a spectrum of compute choices matching workload abstraction needs. Azure Virtual Machines deliver full IaaS OS control; Availability Sets protect VMs against hardware rack failures using Fault Domains (separate power/network) and Update Domains (staggered reboots), while Virtual Machine Scale Sets (VMSS) automatically deploy and autoscale identical load-balanced VM fleets. For lightweight microservice isolation sharing a host OS kernel, Azure Container Instances (ACI) offers fast serverless PaaS container runs, whereas Azure Kubernetes Service (AKS) provides full enterprise container orchestration. Azure App Service hosts managed PaaS web apps and APIs, Azure Functions runs short event-driven serverless code, and Azure Virtual Desktop (AVD) delivers multisession Windows 11 cloud desktops.',
        examples: [
          'Running a stateless nightly PDF-conversion container for 90 seconds without managing Kubernetes clusters fits Azure Container Instances (ACI).',
          'Providing remote contractors with secure, browser-accessible multi-session Windows 11 desktops hosted in Azure fits Azure Virtual Desktop (AVD).',
        ],
        nonExamples: [
          'Deploying a full Azure Kubernetes Service (AKS) cluster just to run a single short-lived container batch job adds unnecessary orchestration overhead compared to ACI.',
          'Confusing Fault Domains (physical hardware rack power isolation) with Update Domains (rolling reboot groups during planned maintenance) reverses Availability Set mechanics.',
        ],
        misconception: 'Assuming containers each run a full separate guest operating system like VMs, when containers share the host OS kernel for near-instant startup and higher density.',
        dataRows: [
          ['VMs / VMSS / AvSet', 'Full OS control (IaaS); VMSS autoscales; AvSet = FD + UD', 'Using single VM for auto-scaling identical stateless web fleets'],
          ['ACI vs. AKS', 'ACI = simple serverless container; AKS = Kubernetes orchestration', 'Deploying AKS when no cluster orchestration is required'],
          ['App Service / Functions / AVD', 'App Service = web PaaS; Functions = serverless; AVD = cloud VDI', 'Running full VMs for event-triggered 2-second scripts'],
        ],
        retrieval: [
          'How do Fault Domains and Update Domains protect workloads inside an Azure Availability Set?',
          'When should an organization select Azure Container Instances (ACI) over Azure Kubernetes Service (AKS)?',
        ],
        transfer: 'Match keywords: "full OS control" = VM, "autoscale identical VMs" = VMSS, "simple container" = ACI, "orchestrate microservices" = AKS, "Windows remote desktops" = AVD.',
        check: {
          prompt: 'A financial firm needs to deploy and orchestrate hundreds of containerized microservices with automated rolling upgrades, service discovery, and self-healing pod scheduling in Microsoft\'s cloud. Which compute offering is purpose-built for this?',
          choices: [
            'AKS managed orchestration',
            'Azure Virtual Desktop delivering remote multi-session Windows client workspaces',
            'Single standalone Azure Virtual Machine hosting manual shell startup scripts',
            'Azure Static Web Apps serving precompiled client-side HTML and stylesheets',
          ],
          answerIndex: 0,
          rationale: 'Azure Kubernetes Service (AKS) provides managed Kubernetes container orchestration for automated scaling, rolling deployments, service discovery, and self-healing across large microservice fleets.',
        },
      },
      {
        heading: '2.4 Azure Networking: VNets, Subnets, Peering, VPN Gateway, ExpressRoute & NSGs',
        keyTerms: ['Azure Virtual Network (VNet)', 'Subnet (5 Reserved IPs)', 'VNet Peering', 'Azure VPN Gateway', 'Azure ExpressRoute', 'Network Security Group (NSG)', 'Azure DNS'],
        content: 'Azure Virtual Networks (VNets) provide isolated private IPv4/IPv6 network boundaries segmented into Subnets—remembering that Azure reserves 5 IP addresses in every subnet (network address, default gateway, two Azure DNS addresses, and broadcast), so a /24 subnet provides 251 usable IPs and a /28 provides 11. VNet Peering links two VNets privately over Microsoft\'s global backbone (both regional and global) with low latency and zero public internet hops. Hybrid on-premises connectivity uses either Azure VPN Gateway (encrypted IPSec/IKE tunnel traversing the public internet) or Azure ExpressRoute (dedicated private fiber connection via a connectivity provider bypassing the public internet for predictable latency and higher bandwidth). Network Security Groups (NSGs) filter inbound/outbound subnet or NIC traffic by 5-tuple rules, and Azure DNS hosts authoritative DNS domains.',
        examples: [
          'A healthcare network connecting its on-premises datacenter to Azure over a dedicated private 10 Gbps link that never touches the public internet uses Azure ExpressRoute.',
          'Calculating usable hosts in a 10.0.1.0/26 Azure subnet yields 64 - 5 = 59 usable IP addresses.',
        ],
        nonExamples: [
          'Assuming Azure reserves only 2 IP addresses per subnet (like standard on-premises networking) miscalculates Azure\'s 5-IP reservation rule.',
          'Describing Azure VPN Gateway as bypassing the public internet confuses VPN Gateway (encrypted over public internet) with ExpressRoute (private dedicated fiber).',
        ],
        misconception: 'Thinking Azure DNS acts as a domain registrar where you buy new domain names, when Azure DNS hosts DNS records for domains registered elsewhere.',
        dataRows: [
          ['Subnet Usable IPs', '2^(32 - prefix) - 5 Azure reserved IPs (/24=251, /26=59, /28=11)', 'Subtracting only 2 IPs instead of Azure\'s 5 reserved IPs'],
          ['VPN Gateway vs. ExpressRoute', 'VPN = encrypted over public internet; ExpressRoute = private link', 'Claiming ExpressRoute traffic routes over the public internet'],
          ['VNet Peering & NSG', 'Peering links VNets on MS backbone; NSG filters IP/port rules', 'Using Azure DNS to block unauthorized inbound TCP ports'],
        ],
        retrieval: [
          'How many usable IP addresses remain in an Azure /27 subnet after Azure\'s reserved addresses?',
          'What is the core architectural difference between Azure VPN Gateway and Azure ExpressRoute?',
        ],
        transfer: 'Private fiber bypassing public internet = ExpressRoute; encrypted tunnel over public internet = VPN Gateway; link two Azure VNets = VNet Peering; usable subnet IPs = 2^(32-p) - 5.',
        check: {
          prompt: 'A banking institution requires a deterministic, high-bandwidth private connection from its corporate datacenter to Microsoft Azure that completely bypasses the public internet. Which Azure networking service meets this requirement?',
          choices: [
            'Azure ExpressRoute',
            'Azure VPN Gateway routing encrypted tunnels across public internet ISPs',
            'Azure DNS resolving external public domain queries to web endpoints',
            'Azure Bastion providing browser-based RDP administration over TLS ports',
          ],
          answerIndex: 0,
          rationale: 'Azure ExpressRoute establishes a dedicated private physical fiber circuit through a connectivity provider directly into Microsoft\'s network, bypassing the public internet entirely.',
        },
      },
    ],
  },
  {
    unit: 3,
    summary: 'Covers AZ-900 Domain 2 Part II: Azure Storage Services & Access Tiers, Redundancy (LRS/ZRS/GRS/RA-GRS/GZRS), Migration Tools, Microsoft Entra ID Identity, Conditional Access, Zero Trust, Defender for Cloud, and Microsoft Sentinel.',
    objective: 'Select Azure storage tiers, redundancy options, migration utilities, Microsoft Entra ID controls, and cloud security services.',
    sections: [
      {
        heading: '3.1 Azure Storage Services & Blob Access Tiers',
        keyTerms: ['Azure Blob Storage', 'Azure Files', 'Azure Managed Disks', 'Azure Queue Storage', 'Azure Table Storage', 'Hot / Cool / Cold / Archive Tiers'],
        content: 'An Azure Storage Account provides globally unique naming and houses four core data services alongside Managed Disks for VMs: Azure Blob Storage stores massive unstructured object data (images, videos, backups, data lakes); Azure Files delivers fully managed SMB and NFS network file shares mountable simultaneously by Windows, Linux, and macOS clients; Azure Queue Storage buffers asynchronous application messages (up to 64 KB each); and Azure Table Storage stores NoSQL key-attribute datasets. Blob Storage optimizes cost across four Access Tiers: Hot (frequent access, highest storage cost, lowest access cost, 0-day minimum), Cool (infrequent access, 30-day minimum), Cold (rarely accessed online, 90-day minimum), and Archive (offline lowest storage cost, 180-day minimum, requires hours-long rehydration before reading).',
        examples: [
          'Mounting a shared departmental HR folder concurrently across fifty Windows and Linux workstations via SMB 3.0 requires Azure Files.',
          'Retaining seven-year regulatory audit logs that are rarely read and can tolerate multi-hour retrieval uses the Blob Archive tier.',
        ],
        nonExamples: [
          'Attempting to read a Blob in the Archive tier instantaneously without first rehydrating it to Hot or Cool fails because Archive is an offline tier.',
          'Using Azure Blob Storage when legacy apps strictly require native SMB file-share mounting confuses object storage with Azure Files.',
        ],
        misconception: 'Assuming moving frequently queried files into Cool or Cold tiers always lowers total bills, when high per-GB access/transaction fees and early-deletion penalties can exceed Hot tier costs.',
        dataRows: [
          ['Blob / Files / Queue / Table', 'Blob=objects; Files=SMB/NFS shares; Queue=messages; Table=NoSQL', 'Choosing Blob Storage for native Windows SMB drive mounting'],
          ['Online Tiers (Hot/Cool/Cold)', 'Hot (0d) -> Cool (30d) -> Cold (90d) lower storage, higher access', 'Deleting Cool blobs after 5 days without expecting early-deletion fee'],
          ['Archive Tier (Offline)', 'Lowest storage cost; 180-day minimum; requires rehydration', 'Expecting millisecond online reads directly from Archive blobs'],
        ],
        retrieval: [
          'What are the minimum early-deletion retention windows for Cool, Cold, and Archive Blob tiers?',
          'Which Azure storage service supports native SMB and NFS file-share mounting across multiple OS platforms?',
        ],
        transfer: 'Unstructured objects = Blob; SMB/NFS shared drive = Azure Files; async decoupling = Queue; offline 180-day low-cost = Archive (must rehydrate).',
        check: {
          prompt: 'An enterprise must store 50 TB of seven-year financial compliance records at the absolute lowest monthly storage cost and can tolerate up to 15 hours of retrieval latency during audits. Which Blob access tier is optimal?',
          choices: [
            'Archive tier',
            'Hot tier designed for frequent real-time operational reads and writes',
            'Cool tier engineered for immediate online access with 30-day retention',
            'Premium SSD Managed Disk attached directly to a running virtual machine',
          ],
          answerIndex: 0,
          rationale: 'The Archive tier offers the lowest storage price per gigabyte for long-term compliance data (180-day minimum) where offline storage and hours-long rehydration latency are acceptable.',
        },
      },
      {
        heading: '3.2 Storage Redundancy (LRS, ZRS, GRS, RA-GRS, GZRS) & Migration Tools',
        keyTerms: ['LRS (3 Copies)', 'ZRS (3 AZs)', 'GRS / RA-GRS (6 Copies)', 'GZRS / RA-GZRS', 'AzCopy', 'Azure Storage Explorer', 'Azure File Sync', 'Azure Migrate', 'Azure Data Box'],
        content: 'Azure Storage protects durability through configurable replication: Locally Redundant Storage (LRS) stores 3 synchronous copies inside one datacenter (lowest cost, survives rack failures); Zone-Redundant Storage (ZRS) stores 3 synchronous copies across three Availability Zones in one region (survives datacenter failure); Geo-Redundant Storage (GRS) stores 6 copies total (3 LRS primary + 3 asynchronous LRS in paired region); RA-GRS adds read-only access to the secondary region; and GZRS/RA-GZRS combine 3 AZs in primary plus 3 LRS copies in the paired region for maximum 16-nines durability. For data movement and migration, AzCopy provides high-speed CLI transfers, Azure Storage Explorer provides a cross-platform GUI, Azure File Sync caches Azure Files on local Windows servers, Azure Migrate assesses and migrates on-premises VMs/databases, and Azure Data Box ships rugged physical appliances (up to 80 TB usable per standard unit) for offline petabyte transfers.',
        examples: [
          'Selecting RA-GRS keeps 6 replicas across paired regions and lets reporting apps read from the secondary endpoint even if the primary region goes offline.',
          'Shipping an encrypted Azure Data Box appliance transfers 60 TB of video archives over slow rural WAN links far faster than online AzCopy uploads.',
        ],
        nonExamples: [
          'Claiming LRS protects data against a full region-wide hurricane ignores that all 3 LRS copies sit inside a single datacenter.',
          'Using Azure File Sync to migrate a VMware SQL Server VM confuses Windows file-share caching with Azure Migrate.',
        ],
        misconception: 'Believing GRS allows immediate read queries against the secondary region before failover, when secondary reads require explicitly enabling RA-GRS or RA-GZRS.',
        dataRows: [
          ['LRS vs. ZRS (3 Copies)', 'LRS = 1 datacenter (11 9s); ZRS = 3 AZs (12 9s)', 'Expecting LRS to survive a complete datacenter outage'],
          ['GRS / RA-GRS / GZRS (6 Copies)', 'Cross-region pair (16 9s); RA-* enables secondary read access', 'Assuming standard GRS exposes readable secondary endpoints'],
          ['Migration Utilities', 'AzCopy=CLI; Explorer=GUI; File Sync=Win cache; Data Box=offline', 'Uploading 80 TB over a 10 Mbps link instead of Azure Data Box'],
        ],
        retrieval: [
          'How many total data copies are maintained by LRS/ZRS versus GRS/RA-GRS/GZRS?',
          'Which Azure tool transfers 75 TB offline when WAN bandwidth is severely constrained?',
        ],
        transfer: '3 copies in 1 DC = LRS; 3 copies across 3 AZs = ZRS; 6 copies across Region Pair = GRS (+secondary read = RA-GRS); offline physical box = Azure Data Box.',
        check: {
          prompt: 'A logistics company needs its Azure Storage data to survive an entire regional disaster AND allow analytics workloads to read directly from the paired secondary region before any failover occurs. Which redundancy option satisfies both requirements?',
          choices: [
            'Read-Access Geo-Redundant Storage (RA-GRS)',
            'Locally Redundant Storage keeping three synchronous replicas in one datacenter',
            'Zone-Redundant Storage distributing three synchronous copies inside one region',
            'Standard Geo-Redundant Storage blocking all secondary endpoint read requests',
          ],
          answerIndex: 0,
          rationale: 'RA-GRS replicates 6 total copies across a primary and paired secondary region while explicitly exposing a read-only secondary endpoint without waiting for regional failover.',
        },
      },
      {
        heading: '3.3 Microsoft Entra ID, MFA, SSO, Entra External ID & Domain Services',
        keyTerms: ['Microsoft Entra ID (Azure AD)', 'Authentication vs. Authorization', 'Single Sign-On (SSO)', 'Multi-Factor Authentication (MFA)', 'Microsoft Entra External ID', 'Microsoft Entra Domain Services'],
        content: 'Microsoft Entra ID (formerly Azure Active Directory) is Azure\'s cloud-based identity and access management (IAM) service providing modern OAuth/SAML/OpenID authentication for cloud apps and Microsoft 365. Distinguish Authentication (verifying WHO a user is via credentials) from Authorization (determining WHAT resources an authenticated identity may access via RBAC). Single Sign-On (SSO) allows signing in once to access multiple connected apps securely; Multi-Factor Authentication (MFA) requires two or more independent proofs (something you know, have, or are) blocking over 99% of credential-stuffing attacks. Microsoft Entra External ID securely manages external B2B partners and B2C consumer identities, while Microsoft Entra Domain Services provides managed legacy Windows Active Directory domain join, Group Policy, LDAP, and Kerberos without deploying Domain Controller VMs.',
        examples: [
          'Enabling MFA via the Microsoft Authenticator app plus password enforces two independent factors (something you have + something you know).',
          'Lift-and-shifting legacy apps requiring Kerberos authentication and Group Policy without managing Windows Domain Controllers uses Microsoft Entra Domain Services.',
        ],
        nonExamples: [
          'Calling RBAC permission evaluation "Authentication" confuses Authentication (identity proof) with Authorization (resource permissions).',
          'Deploying standard Microsoft Entra ID alone expecting native Windows Group Policy Objects (GPOs) and NTLM/LDAP ignores Microsoft Entra Domain Services.',
        ],
        misconception: 'Thinking Microsoft Entra ID is identical to on-premises Windows Server Active Directory with native GPOs and LDAP, when Entra ID is an HTTP/REST cloud identity platform and Entra Domain Services bridges legacy AD protocols.',
        dataRows: [
          ['AuthN vs. AuthZ', 'Authentication = verify identity; Authorization = grant access', 'Swapping Authentication and Authorization definitions'],
          ['SSO & MFA', 'SSO = one sign-in for many apps; MFA = 2+ independent factors', 'Treating a password plus a security question as true MFA'],
          ['External ID vs. Domain Services', 'External ID = B2B/B2C guests; Domain Services = managed LDAP/GPO', 'Trying to apply Windows GPOs directly in standard Entra ID'],
        ],
        retrieval: [
          'Why do two passwords NOT qualify as true Multi-Factor Authentication (MFA)?',
          'Which Microsoft Entra service provides managed domain join, LDAP, and Group Policy for lifted legacy VMs?',
        ],
        transfer: 'Who are you = Authentication; What can you do = Authorization; 2+ distinct factor types = MFA; B2B/B2C partners = Entra External ID; legacy LDAP/GPO = Entra Domain Services.',
        check: {
          prompt: 'A company migrates legacy Windows applications to Azure VMs that require Kerberos authentication, LDAP directory lookups, and Group Policy without running self-managed Active Directory controller VMs. Which identity offering solves this?',
          choices: [
            'Microsoft Entra Domain Services',
            'Microsoft Entra External ID built for external business partners and customers',
            'Azure Resource Locks preventing accidental deletion of cloud infrastructure',
            'Azure Key Vault storing TLS certificates and application connection strings',
          ],
          answerIndex: 0,
          rationale: 'Microsoft Entra Domain Services delivers managed domain join, Group Policy, LDAP, and Kerberos/NTLM authentication in Azure without the overhead of managing Domain Controller VMs.',
        },
      },
      {
        heading: '3.4 Conditional Access, Zero Trust, Defense-in-Depth, Defender & Sentinel',
        keyTerms: ['Conditional Access', 'Zero Trust Model', 'Defense-in-Depth', 'Microsoft Defender for Cloud', 'Secure Score', 'Microsoft Sentinel (SIEM/SOAR)'],
        content: 'Azure security architecture combines two complementary frameworks: Zero Trust ("Never trust, always verify" — anchored on Verify Explicitly, Use Least Privilege Access, and Assume Breach) and Defense-in-Depth (seven concentric security layers: Physical, Identity & Access, Perimeter, Network, Compute, Application, and Data). Microsoft Entra Conditional Access enforces automated if-then access policies evaluating live signals (user risk, IP location, device compliance) to allow, demand MFA, or block sign-in. Microsoft Defender for Cloud continuously monitors cloud security posture (CSPM) across Azure, hybrid, and multi-cloud workloads via a unified Secure Score and workload threat protection. Microsoft Sentinel is Azure\'s cloud-native SIEM and SOAR platform that ingests enterprise security logs, detects threats with AI analytics, and automates incident response playbooks.',
        examples: [
          'Creating a Conditional Access rule that requires compliant Intune devices and MFA whenever a finance user logs in from outside the corporate IP range implements Zero Trust.',
          'Reviewing Microsoft Defender for Cloud\'s Secure Score highlights unencrypted storage accounts and recommends immediate remediation actions.',
        ],
        nonExamples: [
          'Assuming corporate VPN IP addresses should automatically bypass authentication checks violates the Zero Trust principle of Verify Explicitly.',
          'Confusing Microsoft Defender for Cloud (posture management/Secure Score) with Microsoft Sentinel (enterprise SIEM/SOAR log correlation) mixes distinct Azure security platforms.',
        ],
        misconception: 'Thinking Zero Trust relies primarily on a strong network perimeter firewall, when Zero Trust assumes the perimeter is already breached and verifies every identity, device, and request explicitly.',
        dataRows: [
          ['Zero Trust 3 Principles', 'Verify Explicitly; Least Privilege Access; Assume Breach', 'Granting implicit trust to users on the office Wi-Fi network'],
          ['Defense-in-Depth Layers', 'Physical -> Identity -> Perimeter -> Network -> Compute -> App -> Data', 'Relying solely on a firewall without encrypting sensitive data'],
          ['Defender vs. Sentinel', 'Defender for Cloud = CSPM/Secure Score; Sentinel = SIEM/SOAR', 'Using Defender for Cloud as a full multi-vendor SIEM platform'],
        ],
        retrieval: [
          'What are the three foundational guiding principles of the Microsoft Zero Trust security model?',
          'How do Microsoft Defender for Cloud and Microsoft Sentinel complement each other in a SOC?',
        ],
        transfer: 'If-then sign-in policy = Conditional Access; 3 pillars (verify/least-priv/assume breach) = Zero Trust; Secure Score = Defender for Cloud; SIEM + SOAR playbooks = Sentinel.',
        check: {
          prompt: 'A security operations team wants a cloud-native SIEM and SOAR platform to correlate security logs across Azure, AWS, and on-premises firewalls while running automated threat-response playbooks. Which Azure service is designed for this role?',
          choices: [
            'Microsoft Sentinel',
            'Azure Policy auditing resource naming standards and allowed geographic regions',
            'Azure DDoS Protection scrubbing volumetric network floods at public endpoints',
            'Azure Bastion establishing private browser-based SSH access to virtual machines',
          ],
          answerIndex: 0,
          rationale: 'Microsoft Sentinel is Microsoft\'s cloud-native SIEM (Security Information and Event Management) and SOAR (Security Orchestration Automated Response) solution for multi-source log analytics and automated playbooks.',
        },
      },
    ],
  },
  {
    unit: 4,
    summary: 'Covers AZ-900 Domain 3 (Describe Azure Management and Governance): Cost Factors, Pricing/TCO Calculators, Reservations & Hybrid Benefit, Azure Policy/RBAC/Resource Locks/Purview, Portal/CLI/PowerShell/ARM/Bicep/Arc, and Advisor/Service Health/Monitor.',
    objective: 'Control Azure cloud spend, enforce governance and compliance guardrails, automate infrastructure deployment, and monitor service health.',
    sections: [
      {
        heading: '4.1 Cost Factors, Pricing/TCO Calculators, Tags, Reservations & Hybrid Benefit',
        keyTerms: ['Pricing Calculator', 'TCO Calculator', 'Azure Cost Management & Budgets', 'Resource Tags', 'Azure Reservations', 'Azure Hybrid Benefit'],
        content: 'Azure billing depends on resource type, consumption volume, billing zone/location, subscription/service tier, and network egress (inbound data transfer into Azure is generally free, while outbound egress incurs bandwidth charges). Before deploying, engineers use the Azure Pricing Calculator to estimate monthly bills for planned Azure services, whereas executives use the Total Cost of Ownership (TCO) Calculator to compare current on-premises hardware, power, and labor costs against migrating to Azure. Once live, Microsoft Cost Management tracks spend, sets automated budget alerts, and groups costs using key-value Resource Tags (note: tags do NOT inherit automatically from Resource Groups unless enforced via Azure Policy). Organizations slash predictable compute spend up to 72% using 1-year or 3-year Azure Reservations and up to 80–85% by combining Reservations with Azure Hybrid Benefit (reusing eligible Windows Server/SQL Server Software Assurance licenses).',
        examples: [
          'Building a three-year financial business case comparing existing datacenter electricity, racks, and IT staffing against Azure uses the TCO Calculator.',
          'Applying CostCenter:Marketing tags across virtual machines enables departmental chargeback filtering inside Microsoft Cost Management.',
        ],
        nonExamples: [
          'Expecting a tag placed on a Resource Group to automatically appear on every VM inside it without an Azure Policy modify rule overlooks non-inheritance of tags.',
          'Using the Pricing Calculator to model existing on-premises datacenter electricity and cooling costs confuses the Pricing Calculator with the TCO Calculator.',
        ],
        misconception: 'Thinking Azure charges equally for inbound and outbound internet data transfers, when inbound data ingress is generally free while outbound egress traffic is metered.',
        dataRows: [
          ['Pricing vs. TCO Calculator', 'Pricing = estimate new Azure bill; TCO = on-prem vs. Azure savings', 'Using Pricing Calculator to estimate on-prem power/cooling costs'],
          ['Reservations & Hybrid Benefit', 'RI = up to 72% off (1/3-yr); + Hybrid Benefit = up to 80-85% off', 'Using Spot VMs for mission-critical uninterruptible databases'],
          ['Tags & Budgets', 'Key-value metadata for chargeback; tags do NOT auto-inherit', 'Assuming Resource Group tags cascade automatically to child VMs'],
        ],
        retrieval: [
          'What distinguishes the Azure Pricing Calculator from the Azure Total Cost of Ownership (TCO) Calculator?',
          'Do Resource Tags applied to a Resource Group automatically inherit down to child resources?',
        ],
        transfer: 'Compare on-prem vs Azure = TCO Calculator; estimate new Azure architecture = Pricing Calculator; bring Windows/SQL licenses = Hybrid Benefit; 1/3-yr commit = Reservations.',
        check: {
          prompt: 'A CFO wants a formal five-year financial comparison weighing the company\'s current on-premises server hardware, datacenter electricity, and cooling overhead against migrating those workloads to Microsoft Azure. Which tool generates this comparison?',
          choices: [
            'Total Cost of Ownership (TCO) Calculator',
            'Azure Advisor analyzing underutilized running virtual machine CPU metrics',
            'Azure Service Health reporting regional network maintenance notifications',
            'Azure Resource Locks blocking unauthorized modifications to production groups',
          ],
          answerIndex: 0,
          rationale: 'The Total Cost of Ownership (TCO) Calculator models existing on-premises datacenter hardware, power, cooling, and labor expenses against projected Azure operating costs to show migration savings.',
        },
      },
      {
        heading: '4.2 Governance & Compliance: Azure Policy, RBAC, Resource Locks, Purview & Service Trust Portal',
        keyTerms: ['Azure Policy', 'Role-Based Access Control (RBAC)', 'Resource Locks (CanNotDelete, ReadOnly)', 'Microsoft Purview', 'Service Trust Portal'],
        content: 'Azure separates three distinct governance guardrails that work together: RBAC governs WHO can perform WHAT actions on WHICH resource scope (Least Privilege: Owner, Contributor, Reader); Azure Policy enforces resource properties and compliance standards across scopes (such as restricting deployments to specific regions, requiring cost-center tags, or grouping rules into Policy Initiatives); and Resource Locks protect critical infrastructure against accidental human changes—CanNotDelete permits reading and modifying while blocking deletion, whereas ReadOnly blocks both modification and deletion. Crucially, Resource Locks override even Owner RBAC rights until explicitly removed, and Azure Policy Deny overrides RBAC Allow. For data governance and compliance evidence, Microsoft Purview catalogs and classifies data across hybrid estates, while the Microsoft Service Trust Portal publishes independent SOC/ISO/GDPR audit reports.',
        examples: [
          'Preventing even a Subscription Owner from accidentally deleting a production SQL database requires placing a CanNotDelete Resource Lock on the database or its Resource Group.',
          'Blocking developers from provisioning expensive GPU virtual machines outside West Europe requires assigning an Azure Policy allowed-SKUs and allowed-locations Initiative.',
        ],
        nonExamples: [
          'Attempting to restrict allowed Azure deployment regions using RBAC Contributor roles confuses user permissions (RBAC) with resource configuration rules (Azure Policy).',
          'Assuming a Subscription Owner can delete a resource protected by a CanNotDelete lock without first removing the lock reverses Azure Lock precedence.',
        ],
        misconception: 'Conflating RBAC with Azure Policy—RBAC controls user actions ("Can Alex create VMs?"), whereas Azure Policy controls resource state and properties ("Can ANY VM be created outside EU regions?").',
        dataRows: [
          ['RBAC vs. Azure Policy', 'RBAC = user actions (who); Policy = resource properties (what state)', 'Using RBAC to enforce mandatory CostCenter tags on deployments'],
          ['Resource Locks', 'CanNotDelete = read/edit OK, no delete; ReadOnly = read-only; beats Owner', 'Thinking Owner RBAC bypasses a CanNotDelete Resource Lock'],
          ['Purview & Service Trust Portal', 'Purview = data catalog/governance; Service Trust = SOC/ISO audits', 'Downloading Microsoft ISO 27001 audit reports from Azure Monitor'],
        ],
        retrieval: [
          'If a user has the Owner RBAC role on a Resource Group carrying a CanNotDelete lock, can they immediately delete a VM inside it?',
          'Where do auditors download Microsoft\'s official ISO 27001, SOC 2, and HIPAA compliance reports?',
        ],
        transfer: 'Who can act = RBAC; resource rules/regions/SKUs = Azure Policy; block accidental delete/edit (beats Owner!) = Resource Locks; data map = Purview; audit docs = Service Trust Portal.',
        check: {
          prompt: 'A governance architect must guarantee that NO user—including Subscription Owners—can accidentally delete the primary production networking Resource Group while still allowing engineers to add new subnet rules. Which control enforces this?',
          choices: [
            'CanNotDelete Resource Lock',
            'ReadOnly Resource Lock blocking every configuration update and rule edit',
            'Reader RBAC role assigned globally across every administrator account',
            'Microsoft Purview automated sensitivity labeling across blob containers',
          ],
          answerIndex: 0,
          rationale: 'A CanNotDelete Resource Lock permits authorized users to read and modify resources (such as adding subnet rules) while blocking deletion even by Subscription Owners until the lock is removed.',
        },
      },
      {
        heading: '4.3 Management & IaC Tools: Portal, CLI, PowerShell, Cloud Shell, ARM, Bicep & Azure Arc',
        keyTerms: ['Azure Portal', 'Azure CLI', 'Azure PowerShell', 'Azure Cloud Shell', 'ARM Templates (JSON)', 'Bicep', 'Azure Arc'],
        content: 'Engineers interact with the unified Azure Resource Manager (ARM) control plane through multiple tools: the Azure Portal offers a rich visual web GUI ideal for one-off exploration and dashboards; Azure CLI (az commands, Bash-friendly, cross-platform) and Azure PowerShell (Az module cmdlets, cross-platform) automate repeatable scripting; and Azure Cloud Shell provides a free browser-hosted, pre-authenticated Bash or PowerShell terminal with persistent cloud file storage. For repeatable, idempotent Infrastructure as Code (IaC), engineers author declarative templates using either JSON-based ARM Templates or Bicep—a cleaner, concise declarative domain-specific language that compiles seamlessly into ARM JSON. Finally, Azure Arc projects on-premises servers, Kubernetes clusters, and AWS/GCP machines into ARM so teams govern hybrid/multi-cloud resources from one Azure pane.',
        examples: [
          'Defining production VNets, App Services, and SQL databases in a concise, human-readable declarative IaC file that compiles to ARM JSON uses Bicep.',
          'Running quick az group create commands straight from a locked-down tablet browser without installing local SDKs uses Azure Cloud Shell.',
        ],
        nonExamples: [
          'Describing ARM Templates or Bicep as imperative step-by-step scripts confuses declarative desired-state IaC with imperative procedural commands.',
          'Assuming Azure PowerShell runs exclusively on Windows ignores that PowerShell 7 and the Az module are fully cross-platform on Windows, macOS, and Linux.',
        ],
        misconception: 'Believing Bicep replaces Azure Resource Manager (ARM), when Bicep is a declarative abstraction layer that transpiles directly into standard ARM JSON templates during deployment.',
        dataRows: [
          ['Portal / CLI / PowerShell', 'Portal=GUI; CLI=az cross-platform; PowerShell=Az cmdlets; Cloud Shell=browser', 'Claiming Azure CLI only runs on Linux or PowerShell only on Windows'],
          ['ARM Templates vs. Bicep', 'Declarative idempotent IaC; ARM = verbose JSON; Bicep = concise DSL', 'Treating ARM/Bicep templates as imperative step-by-step Bash scripts'],
          ['Azure Arc', 'Brings on-prem & multi-cloud servers/K8s into Azure ARM governance', 'Using Azure Portal alone without Arc to apply Azure Policy on AWS VMs'],
        ],
        retrieval: [
          'Why is declarative Infrastructure as Code (ARM/Bicep) idempotent across repeated deployments?',
          'How does Azure Cloud Shell simplify running Azure CLI or PowerShell from any browser?',
        ],
        transfer: 'Browser shell with pre-auth = Cloud Shell; declarative JSON IaC = ARM Template; concise modern IaC compiling to ARM = Bicep; govern non-Azure servers = Azure Arc.',
        check: {
          prompt: 'A DevOps team wants to replace verbose JSON deployment files with a cleaner, concise declarative Infrastructure as Code language native to Azure that compiles directly into Azure Resource Manager templates. Which tool fits best?',
          choices: [
            'Bicep',
            'Azure Portal interactive web wizard configured manually per environment',
            'Azure Service Health console displaying planned regional maintenance alerts',
            'Azure Storage Explorer desktop utility for browsing unstructured blob files',
          ],
          answerIndex: 0,
          rationale: 'Bicep is Microsoft\'s concise declarative Infrastructure as Code (IaC) language that offers cleaner syntax and automatic dependency management while compiling seamlessly into ARM JSON templates.',
        },
      },
      {
        heading: '4.4 Monitoring & Reliability: Azure Advisor, Service Health, Azure Monitor & App Insights',
        keyTerms: ['Azure Advisor', 'Azure Service Health', 'Azure Status', 'Resource Health', 'Azure Monitor', 'Log Analytics', 'Application Insights'],
        content: 'AZ-900 requires crisp distinction among Azure\'s observability tools. Azure Advisor is a free personalized best-practices consultant analyzing live telemetry to generate actionable recommendations across five pillars: Reliability, Security, Performance, Operational Excellence, and Cost (e.g., resizing idle VMs or purchasing Reservations). Azure Service Health combines three health views: Azure Status (global public outage map), Service Health (personalized dashboard/alerts for outages, planned maintenance, and advisories impacting YOUR subscribed regions/services), and Resource Health (diagnostic state of ONE individual VM or database). Azure Monitor is the overarching telemetry platform collecting numerical Metrics and structured Logs (queried via KQL in Log Analytics), firing automated Alerts, and delivering deep APM code-level tracing and request latency telemetry through Application Insights.',
        examples: [
          'Receiving a personalized recommendation to shut down three underutilized D4s_v3 VMs to save $420/month comes from Azure Advisor (Cost pillar).',
          'Checking whether a regional East US networking incident affects your specific Azure SQL subscriptions uses Azure Service Health.',
        ],
        nonExamples: [
          'Using Azure Status (global public page) expecting targeted alerts customized strictly to your company\'s subscriptions confuses Azure Status with Azure Service Health.',
          'Using Azure Advisor to trace slow HTTP API calls and unhandled Java exceptions inside web code confuses Advisor with Application Insights.',
        ],
        misconception: 'Confusing Azure Advisor (proactive best-practice optimization across 5 pillars) with Azure Monitor (real-time metrics, KQL logs, alerts, and Application Insights APM).',
        dataRows: [
          ['Azure Advisor (5 Pillars)', 'Free best-practice advice: Cost, Security, Reliability, Perf, OpEx', 'Using Advisor to query raw VM syslog entries with KQL'],
          ['Status / Service / Resource Health', 'Status=global; Service Health=your subs; Resource Health=1 VM', 'Checking global Azure Status to diagnose one stopped VM'],
          ['Azure Monitor & App Insights', 'Metrics + Log Analytics (KQL) + Alerts + App Insights (APM)', 'Using Service Health to detect slow SQL queries in app code'],
        ],
        retrieval: [
          'What are the five recommendation pillars evaluated by Azure Advisor?',
          'How do Azure Status, Azure Service Health, and Azure Resource Health differ in scope?',
        ],
        transfer: '5-pillar free recommendations = Azure Advisor; outages affecting MY subs = Service Health; 1 resource status = Resource Health; metrics/logs/alerts = Azure Monitor; code APM = App Insights.',
        check: {
          prompt: 'An operations lead wants a free Azure service that analyzes live subscription usage and recommends right-sizing idle VMs, enabling Backup for Reliability, and applying Security improvements. Which Azure service provides these five-pillar recommendations?',
          choices: [
            'Azure Advisor',
            'Azure Status displaying a global public view of broad cloud outages',
            'Azure Resource Locks preventing accidental deletion of production disks',
            'Azure ExpressRoute provisioning private dedicated fiber network circuits',
          ],
          answerIndex: 0,
          rationale: 'Azure Advisor evaluates live Azure configurations and telemetry to provide free, actionable recommendations across Cost, Security, Reliability, Performance, and Operational Excellence.',
        },
      },
    ],
  },
];

function buildAzureDiagrams(chapters) {
  const specs = [
    {
      id: 'az900-diag-01',
      unit: 1,
      secIdx: 0,
      title: 'Azure Shared Responsibility Matrix (On-Prem -> IaaS -> PaaS -> SaaS)',
      caption: 'Visualizes how security and operational duties shift between Customer and Microsoft across deployment models.',
      asciiDiagram: [
        'Layer                           | On-Prem | IaaS (VM) | PaaS (App) | SaaS (M365)',
        '--------------------------------+---------+-----------+------------+------------',
        'Information & Data              |  CUST   |   CUST    |    CUST    |    CUST',
        'Devices (Mobile & PCs)          |  CUST   |   CUST    |    CUST    |    CUST',
        'Accounts & Identities           |  CUST   |   CUST    |    CUST    |    CUST',
        'Identity & Directory Infra      |  CUST   |   SHARED  |   SHARED   |   SHARED',
        'Applications                    |  CUST   |   CUST    |   SHARED   |    MSFT',
        'Network Controls                |  CUST   |   CUST    |   SHARED   |    MSFT',
        'Operating System                |  CUST   |   CUST    |    MSFT    |    MSFT',
        'Physical Hosts / Network / DC   |  CUST   |   MSFT    |    MSFT    |    MSFT',
      ].join('\n'),
      altText: 'Matrix showing Customer always owns Data, Devices, and Accounts across IaaS, PaaS, and SaaS; Microsoft always owns Physical Hosts, Network, and Datacenter; Operating System moves from Customer in IaaS to Microsoft in PaaS and SaaS.',
      keyTakeaways: [
        'Customer NEVER transfers accountability for Data, Devices, or Accounts across any cloud model.',
        'Guest OS patching shifts from Customer in IaaS (VMs) to Microsoft in PaaS (App Service/SQL) and SaaS.',
      ],
    },
    {
      id: 'az900-diag-02',
      unit: 2,
      secIdx: 1,
      title: 'Azure Governance Scope Hierarchy & VNet Subnet IP Reservation',
      caption: 'Maps the 4-level Azure scope inheritance tree alongside the Azure 5-reserved-IP subnet formula.',
      asciiDiagram: [
        'AZURE SCOPE INHERITANCE (RBAC, Policy & Locks inherit DOWN; Tags do NOT)',
        '  [Tenant Root Group]',
        '     +-- [Management Groups]  (up to 6 levels deep)',
        '            +-- [Subscriptions]  (billing + quota boundary)',
        '                   +-- [Resource Groups]  (NO nesting; multi-region OK)',
        '                          +-- [Resources]  (each in exactly 1 RG)',
        '',
        'AZURE VNET SUBNET RULE: Usable IPs = 2^(32 - prefix) - 5',
        '  Reserved 5: .0 Network | .1 Gateway | .2 & .3 Azure DNS | .last Broadcast',
        '  Examples:   /24 -> 251 | /26 -> 59  | /27 -> 27 | /28 -> 11 | /29 -> 3',
      ].join('\n'),
      altText: 'Four-level Azure hierarchy diagram from Tenant Root Group through Management Groups (max 6 levels), Subscriptions, non-nestable Resource Groups, to individual Resources, plus the VNet usable IP formula subtracting 5 Azure-reserved addresses.',
      keyTakeaways: [
        'Policies, RBAC, and Locks inherit top-down through all 4 scopes, while Resource Tags do NOT auto-inherit.',
        'Every Azure VNet subnet reserves 5 IP addresses (.0, .1, .2, .3, broadcast).',
      ],
    },
    {
      id: 'az900-diag-03',
      unit: 3,
      secIdx: 1,
      title: 'Azure Storage Redundancy Replicas & Blob Access Tier Ladder',
      caption: 'Compares LRS/ZRS/GRS/RA-GRS/GZRS replica counts and Hot/Cool/Cold/Archive retention trade-offs.',
      asciiDiagram: [
        'REDUNDANCY    | COPIES | FAULT PROTECTION             | SECONDARY READ',
        '--------------+--------+------------------------------+---------------',
        'LRS           |   3    | Single datacenter racks      | No',
        'ZRS           |   3    | 3 Availability Zones (1 reg) | No',
        'GRS / RA-GRS  | 3 + 3  | Region Pair (300+ mi apart)  | GRS=No, RA=Yes',
        'GZRS/RA-GZRS  | 3 + 3  | 3 AZs + Paired Region        | GZRS=No,RA=Yes',
        '',
        'BLOB TIERS:  Hot (0d) -> Cool (30d) -> Cold (90d) -> Archive (180d, Offline)',
        '             [Lower Storage $/GB  --->  Higher Access $/GB & Rehydration]',
      ].join('\n'),
      altText: 'Comparison table of Azure Storage redundancy options (LRS 3 copies, ZRS 3 AZs, GRS/RA-GRS/GZRS 6 copies across paired regions) and the four Blob access tiers from Hot (0-day) to offline Archive (180-day minimum).',
      keyTakeaways: [
        'LRS/ZRS keep 3 copies in one region; GRS/GZRS keep 6 copies across paired regions; add RA-* for secondary reads.',
        'Archive is an offline Blob tier (180-day minimum) requiring hours-long rehydration before reads.',
      ],
    },
    {
      id: 'az900-diag-04',
      unit: 4,
      secIdx: 1,
      title: 'Azure Governance Guardrails & Observability Decision Map',
      caption: 'Separates RBAC, Azure Policy, and Resource Locks alongside Advisor, Service Health, and Azure Monitor.',
      asciiDiagram: [
        'GOVERNANCE GUARDRAILS (Precedence: Lock > Policy Deny > RBAC Allow)',
        '  RBAC           -> WHO can act (Owner / Contributor / Reader)',
        '  Azure Policy   -> WHAT resource properties are allowed (regions/SKUs/tags)',
        '  Resource Locks -> BLOCK accidental delete (CanNotDelete) or edits (ReadOnly)',
        '',
        'OBSERVABILITY DECISION MAP',
        '  Free 5-pillar optimization advice?       --> Azure Advisor',
        '  Global Azure outage map?                 --> Azure Status',
        '  Outages/maintenance affecting MY subs?   --> Azure Service Health',
        '  Status of ONE specific VM or database?   --> Azure Resource Health',
        '  Metrics, KQL Logs, Alerts, Code APM?     --> Azure Monitor + App Insights',
      ].join('\n'),
      altText: 'Decision map comparing Azure governance controls (Resource Locks override Owner RBAC; Policy Deny overrides RBAC Allow) and mapping monitoring needs across Azure Advisor, Azure Status, Service Health, Resource Health, and Azure Monitor with Application Insights.',
      keyTakeaways: [
        'Resource Locks override even Subscription Owner RBAC rights until explicitly removed.',
        'Match Advisor to 5-pillar advice, Service Health to subscription incidents, and Monitor/App Insights to telemetry and APM.',
      ],
    },
  ];

  const diagrams = specs.map((d) => ({
    id: d.id,
    domainId: chapters[d.unit - 1].domainId,
    chapterId: chapters[d.unit - 1].id,
    sectionId: chapters[d.unit - 1].sections[d.secIdx].id,
    title: d.title,
    caption: d.caption,
    format: 'text-diagram',
    asciiDiagram: d.asciiDiagram,
    altText: d.altText,
    requiredForComprehension: false,
    keyTakeaways: d.keyTakeaways,
    references: unitReferences(d.unit),
  }));

  const diagramPlacements = diagrams.map((d) => ({
    diagramId: d.id,
    chapterId: d.chapterId,
    sectionId: d.sectionId,
    position: 'after-table',
    optionalVisual: true,
  }));

  return { diagrams, diagramPlacements };
}

module.exports = {
  AZURE_CHAPTER_SPECS,
  buildAzureDiagrams,
};
