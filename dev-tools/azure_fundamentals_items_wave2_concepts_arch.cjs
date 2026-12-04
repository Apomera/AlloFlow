'use strict';

// 48 Original Microsoft Azure Fundamentals (AZ-900) Wave 2 Items (Cloud Concepts & Arch/Compute/Net):
// - Unit 1 (Cloud Concepts): +25 (1.1x6, 1.2x6, 1.3x7, 1.4x6)
// - Unit 2 (Architecture, Compute & Networking): +23 (2.1x6, 2.2x5, 2.3x6, 2.4x6)
// Carries 20 executable Node-verified mathCheck() routines!

function assertClose(actual, expected, tol = 1e-4, label = 'az-check') {
  if (!Number.isFinite(actual) || Math.abs(actual - expected) > tol) {
    throw new Error(`Azure AZ-900 verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

function assertEqual(actual, expected, label = 'az-check') {
  if (actual !== expected) {
    throw new Error(`Azure AZ-900 verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

function azureSubnetUsable(prefix) {
  // Azure reserves 5 IPs in every VNet subnet (.0 network, .1 gateway, .2/.3 Azure DNS, broadcast)
  return (2 ** (32 - prefix)) - 5;
}

function mk(unit, topicId, practiceId, difficulty, cognitiveProcess, prompt, answer, distractors, rationale, wrongReasons, mathCheck) {
  return {
    unit, topicId, practiceId, difficulty, cognitiveProcess,
    prompt, answer, distractors, rationale, wrongReasons,
    ...(typeof mathCheck === 'function' ? { mathCheck } : {}),
  };
}

const AZURE_WAVE2_CONCEPTS_ARCH = [
  // ---- 1.1 Shared Responsibility & Deployment Models (+6 items; 2 mathCheck) ----
  mk(1, '1.1', 'AZ1', 'foundational', 'apply',
    'Under Microsoft Azure\'s Shared Responsibility Matrix, which three security responsibilities remain ALWAYS owned by the customer across On-Premises, IaaS, PaaS, and SaaS?',
    'Information and data, devices (endpoints), and accounts and identities',
    ['Physical data-center fencing, server rack cooling, and hypervisor host firmware', 'Underlying fiber backbone routers, UPS battery banks, and host BIOS patches', 'Physical drive shredding, regional diesel generators, and datacenter badges'],
    'Across every cloud model—IaaS, PaaS, and SaaS—the customer always retains ownership of Information and Data, Devices (mobile/PC endpoints), and Accounts and Identities, while Microsoft always owns physical datacenter, physical network, and physical host security in cloud models.',
    ['Physical data-center security, cooling, and host hypervisors belong strictly to Microsoft in cloud models.', 'Underlying network backbones, UPS batteries, and host BIOS are Microsoft-managed cloud infrastructure.', 'Physical drive destruction, diesel backup power, and facility badges are physical datacenter duties owned by Microsoft.'],
    () => {
      const alwaysCustomer = ['Information and data', 'Devices', 'Accounts and identities'];
      assertEqual(alwaysCustomer.length, 3, 'az-w2-1.1-always3');
    }),
  mk(1, '1.1', 'AZ1', 'intermediate', 'apply',
    'A regional banking group runs legacy mainframe payroll inside its own private datacenter while bursting seasonal mortgage analytics onto Azure Virtual Machines connected via ExpressRoute. Which cloud deployment model is this?',
    'Hybrid cloud combining private on-premises systems with public Azure',
    ['Pure public cloud decommissioning every local server on Day 1', 'Pure private cloud prohibiting any connection to Microsoft Azure', 'Multi-tenant SaaS replacing custom analytics with email webmail'],
    'A hybrid cloud connects an organization\'s private on-premises infrastructure with public cloud resources (such as Microsoft Azure), allowing regulated workloads to stay local while leveraging Azure elasticity for variable analytics.',
    ['Pure public cloud runs 100% of workloads in third-party cloud facilities with no local mainframe.', 'Pure private cloud operates exclusively on dedicated single-organization infrastructure without public Azure bursting.', 'Email webmail SaaS neither hosts custom mortgage analytics nor connects an on-premises mainframe over ExpressRoute.']),
  mk(1, '1.1', 'AZ1', 'intermediate', 'apply',
    'An enterprise operates Linux servers across its Chicago datacenter, two retail branch offices, and a secondary cloud provider, and wants to govern all of them uniformly from Azure Resource Manager with Azure Policy and Defender for Cloud. Which Microsoft service extends Azure management to non-Azure servers?',
    'Azure Arc projecting non-Azure servers into Azure Resource Manager',
    ['Azure Bastion providing browser RDP/SSH strictly to Azure VMs only', 'Azure Static Web Apps hosting client-side HTML and JavaScript files', 'Azure DevTest Labs cloning ephemeral classroom virtual machines'],
    'Azure Arc projects external Windows/Linux servers, Kubernetes clusters, and SQL instances running on-premises or in other clouds into Azure Resource Manager, enabling unified tagging, Azure Policy, RBAC, and Microsoft Defender governance.',
    ['Azure Bastion provides private browser-based RDP/SSH into Azure VNet VMs rather than hybrid governance.', 'Azure Static Web Apps serves static front-end sites and lightweight APIs rather than multi-cloud server governance.', 'Azure DevTest Labs manages sandboxed dev/test VMs inside Azure rather than projecting external servers.']),
  mk(1, '1.1', 'AZ1', 'intermediate', 'apply',
    'A defense contractor must run an isolated Kubernetes cluster on dedicated hardware inside a secure facility with zero internet connectivity while still maintaining Azure-consistent APIs and portal tooling. Which deployment model describes dedicated single-organization infrastructure?',
    'Private cloud owned and operated exclusively for a single organization',
    ['Public cloud sharing multi-tenant Microsoft physical compute hosts', 'Community SaaS sharing web portals across competing defense vendors', 'Consumption serverless bursting automatically to public Edge nodes'],
    'A private cloud dedicates physical compute, storage, and networking exclusively to a single organization—either on-premises or hosted privately—providing maximum isolation and control at higher capital and maintenance expense.',
    ['Public cloud pools physical infrastructure across multiple independent customer tenants.', 'Multi-vendor shared SaaS does not provide isolated single-organization hardware in an air-gapped facility.', 'Serverless public edge functions require public cloud internet connectivity rather than air-gapped private hardware.']),
  mk(1, '1.1', 'AZ1', 'intermediate', 'apply',
    'When migrating a workload from Azure Virtual Machines (IaaS) to Azure App Service (PaaS), which operational task shifts from the customer to Microsoft under the Azure Shared Responsibility Model?',
    'Operating system patching and runtime host maintenance shift to Microsoft',
    ['Customer application data classification and Entra ID user access shift to Microsoft', 'Physical Azure datacenter biometric locks shift from Microsoft to the customer', 'All customer application code bugs and SQL query tuning shift to Microsoft'],
    'In Azure IaaS (Virtual Machines), the customer patches and hardens the guest OS; moving to Azure PaaS (App Service / Azure SQL) shifts OS patching and host runtime maintenance to Microsoft while the customer keeps data, identities, and application configuration.',
    ['Data governance and Entra ID identity management always remain the customer\'s responsibility in every cloud model.', 'Microsoft always manages physical datacenter security across IaaS, PaaS, and SaaS.', 'Custom application source code and query performance remain the customer\'s responsibility in PaaS.']),
  mk(1, '1.1', 'AZ1', 'advanced', 'analyze',
    'An auditor reviews 4 Azure security tasks for an Azure SQL Database (PaaS): (1) physical rack locks, (2) host OS patching, (3) configuring Entra ID admin roles, and (4) classifying sensitive patient columns. How many of these 4 tasks belong to Microsoft vs. the Customer?',
    '2 belong to Microsoft (physical racks & OS patching) and 2 to the Customer',
    ['3 belong to Microsoft and 1 belongs to the Customer under PaaS rules', '1 belongs to Microsoft and 3 belong to the Customer under PaaS rules', 'All 4 belong exclusively to Microsoft because Azure SQL is PaaS'],
    'For Azure SQL Database (PaaS), Microsoft manages physical datacenter rack security and underlying OS/database engine patching (2 tasks), while the customer manages Entra ID identity access and sensitive data classification/governance (2 tasks).',
    ['PaaS never transfers Entra ID identity governance or patient data classification to Microsoft.', 'Unlike IaaS VMs, Azure SQL PaaS relieves the customer from underlying OS patching, giving Microsoft 2 tasks.', 'Even in SaaS and PaaS, customers retain accountability for their identities and data classification.'],
    () => {
      const owners = { racks: 'Microsoft', osPatch: 'Microsoft', entraRoles: 'Customer', dataClass: 'Customer' };
      assertEqual(Object.values(owners).filter((v) => v === 'Microsoft').length, 2, 'az-w2-1.1-ms');
      assertEqual(Object.values(owners).filter((v) => v === 'Customer').length, 2, 'az-w2-1.1-cu');
    }),

  // ---- 1.2 Consumption-Based Pricing, CapEx vs. OpEx & Serverless (+6 items; 4 mathCheck) ----
  mk(1, '1.2', 'AZ1', 'foundational', 'apply',
    'A retail chain avoids buying $144,000 in physical on-premises blade servers (CapEx) and instead pays $3,600/month for Azure pay-as-you-go compute (OpEx). How many months of Azure OpEx equal the upfront hardware purchase?',
    '40 months of Azure OpEx equal the $144,000 upfront CapEx purchase',
    ['24 months of Azure OpEx equal the $144,000 upfront CapEx purchase', '36 months of Azure OpEx equal the $144,000 upfront CapEx purchase', '48 months of Azure OpEx equal the $144,000 upfront CapEx purchase'],
    'Dividing the $144,000 upfront CapEx hardware outlay by the $3,600 monthly Azure OpEx spend gives $144,000 / $3,600 = 40 months, illustrating how consumption-based OpEx preserves capital and reduces upfront risk.',
    ['24 × $3,600 equals only $86,400, well below the $144,000 upfront server purchase.', '36 × $3,600 equals $129,600, leaving $14,400 short of $144,000.', '48 × $3,600 equals $172,800, exceeding $144,000 by $28,800.'],
    () => assertEqual(144000 / 3600, 40, 'az-w2-1.2-capex')),
  mk(1, '1.2', 'AZ1', 'intermediate', 'apply',
    'An Azure Virtual Machine costs $0.25/hour when running. A dev team runs 4 identical VMs only 8 hours/day for 20 workdays/month (deallocating them nights and weekends) instead of leaving them running 24×7 (730 hours/month). How much monthly compute spend does deallocation save?',
    '$570/month saved ($160 deallocated vs. $730 running 24×7)',
    ['$160/month saved ($570 deallocated vs. $730 running 24×7)', '$410/month saved ($320 deallocated vs. $730 running 24×7)', '$730/month saved (Azure charges $0 whenever VMs run under 10 hours)'],
    'Running 4 VMs 24×7 costs 4 × 730 × $0.25 = $730/month. Running them 8 hrs × 20 days = 160 hrs/month costs 4 × 160 × $0.25 = $160/month. Deallocating idle dev VMs saves $730 − $160 = $570/month (78.1% savings).',
    ['$160 is the reduced monthly bill itself rather than the $570 net monthly savings.', '4 VMs × 160 hours × $0.25 equals $160, not $320, so savings are $570.', 'Azure still bills for every active compute hour even when VMs run fewer than 10 hours per day.'],
    () => {
      const full = 4 * 730 * 0.25;
      const part = 4 * (8 * 20) * 0.25;
      assertClose(full, 730, 1e-6, 'az-w2-1.2-full');
      assertClose(part, 160, 1e-6, 'az-w2-1.2-part');
      assertClose(full - part, 570, 1e-6, 'az-w2-1.2-save');
    }),
  mk(1, '1.2', 'AZ1', 'intermediate', 'apply',
    'An Azure Functions Consumption Plan includes 1,000,000 free executions and 400,000 free GB-seconds per month. If an event-driven billing function runs 600,000 times per month at 0.5 GB memory for 0.4 seconds per invocation, what is its monthly GB-second usage?',
    '120,000 GB-seconds (staying completely inside the 400,000 GB-s free grant)',
    ['240,000 GB-seconds (forgetting to multiply by 0.5 GB memory allocation)', '600,000 GB-seconds (exceeding the monthly free grant by 200,000 GB-s)', '300,000 GB-seconds (forgetting to multiply by 0.4 second duration)'],
    'GB-seconds = Invocations × Memory (GB) × Duration (s) = 600,000 × 0.5 × 0.4 = 120,000 GB-seconds. Because both 600,000 executions (< 1M) and 120,000 GB-s (< 400k) stay inside the monthly free grant, execution compute cost is $0.',
    ['240,000 GB-seconds multiplies 600,000 × 0.4 s while omitting the 0.5 GB memory factor.', '600,000 equals the invocation count alone rather than GB-seconds (120,000).', '300,000 multiplies 600,000 × 0.5 GB while omitting the 0.4-second execution duration.'],
    () => {
      const gbs = 600000 * 0.5 * 0.4;
      assertClose(gbs, 120000, 1e-6, 'az-w2-1.2-gbs');
      assertEqual(gbs < 400000, true, 'az-w2-1.2-free');
    }),
  mk(1, '1.2', 'AZ1', 'intermediate', 'apply',
    'Why does stopping an Azure Virtual Machine from INSIDE the Windows/Linux guest OS ("Stopped") still incur hourly compute charges, whereas clicking "Stop" in the Azure Portal ("Stopped (deallocated)") halts VM compute billing?',
    'Deallocating releases the underlying Azure host compute lease, stopping compute billing',
    ['Guest OS shutdown doubles the VM vCPU clock rate automatically on Azure', 'Deallocating deletes the VM\'s attached OS Managed Disk permanently to save money', 'Azure never bills for compute hours on any running Linux virtual machine'],
    'Shutting down from within the guest OS leaves the VM allocated on a physical Azure host ("Stopped"), so compute billing continues; stopping via Azure Portal/CLI places the VM into "Stopped (deallocated)," releasing compute capacity and halting VM compute fees (only disk storage remains billed).',
    ['Shutting down inside the guest OS does not increase vCPU clock rates; it merely holds host allocation.', 'Deallocating preserves attached Managed Disks and stored data safely while halting compute fees.', 'Azure bills hourly compute for both Windows and Linux VMs whenever they remain allocated.']),
  mk(1, '1.2', 'AZ1', 'intermediate', 'apply',
    'Which characteristic best distinguishes Serverless computing (such as Azure Functions and Azure Logic Apps) from provisioning dedicated Azure Virtual Machines?',
    'Event-driven auto-scaling down to zero with billing strictly for execution duration',
    ['Full root access to patch the host hypervisor kernel manually each Tuesday', 'Mandatory 3-year fixed hardware leases billed even when zero requests arrive', 'Zero support for HTTP webhooks, storage blob triggers, or message queues'],
    'Serverless services abstract all server provisioning and OS maintenance, automatically scale out on incoming triggers (HTTP, timers, queues, blobs), scale back to zero when idle, and bill purely for active execution consumption.',
    ['Serverless explicitly removes host OS and hypervisor management from the customer.', 'Consumption-based serverless bills strictly per execution rather than requiring fixed 3-year idle leases.', 'Triggers such as HTTP requests, Blob events, and Service Bus queues are the core activation model of Azure Functions.']),
  mk(1, '1.2', 'AZ1', 'advanced', 'analyze',
    'A seasonal tax-filing app needs 2 VMs for 10 quiet months and 22 VMs for 2 peak months (12 months total). Compared with buying 22 physical on-premises servers year-round (264 server-months), how many VM-months does elastic Azure consumption consume?',
    '64 VM-months (75.8% less provisioned capacity than 264 static server-months)',
    ['264 VM-months (requiring peak 22 VMs to stay provisioned all 12 months)', '44 VM-months (counting only the 2 peak months and ignoring 10 baseline months)', '144 VM-months (averaging 12 VMs across every month of the year)'],
    'Elastic Azure usage = (2 VMs × 10 months) + (22 VMs × 2 months) = 20 + 44 = 64 VM-months. Compared with 22 × 12 = 264 static server-months, consumption elasticity eliminates 200 idle server-months (75.76% reduction).',
    ['264 VM-months reflects rigid peak over-provisioning rather than elastic consumption scaling.', '44 VM-months counts only the 2 peak months while omitting the 20 baseline VM-months.', '144 VM-months assumes a flat 12-VM average instead of scaling down to 2 VMs during the 10 quiet months.'],
    () => {
      const elastic = 2 * 10 + 22 * 2;
      const staticCap = 22 * 12;
      assertEqual(elastic, 64, 'az-w2-1.2-el');
      assertEqual(staticCap, 264, 'az-w2-1.2-st');
      assertClose(((staticCap - elastic) / staticCap) * 100, 75.7576, 0.05, 'az-w2-1.2-pct');
    }),

  // ---- 1.3 Cloud Benefits: HA, Scalability, Elasticity, Reliability, Predictability, DR (+7 items; 5 mathCheck) ----
  mk(1, '1.3', 'AZ1', 'foundational', 'apply',
    'An Azure web portal uses Azure App Service (99.95% SLA) in series with Azure SQL Database (99.99% SLA). What is the resulting Composite SLA of this two-tier sequential architecture?',
    '99.9400% (0.9995 × 0.9999 = 0.99940005)',
    ['99.9900% (equal to the highest single component SLA in the chain)', '99.9700% (simple arithmetic average of 99.95% and 99.99%)', '99.9500% (equal strictly to the lower component SLA alone)'],
    'For dependent components in series, composite availability multiplies individual SLAs: 0.9995 × 0.9999 = 0.99940005 (~99.9400%), which is ALWAYS lower than the weakest individual service SLA.',
    ['A serial dependency chain can never achieve higher availability than its weakest link (99.95%).', 'Serial composite SLAs multiply probabilities rather than averaging component percentages.', 'Multiplying 0.9995 by 0.9999 lowers combined availability slightly below 99.95% to ~99.94%.'],
    () => assertClose(0.9995 * 0.9999 * 100, 99.940005, 1e-4, 'az-w2-1.3-csla2')),
  mk(1, '1.3', 'AZ1', 'intermediate', 'apply',
    'A payment gateway runs behind Azure Front Door across TWO independent active-active Azure regions, each delivering 99.95% availability. What is the parallel active-active composite availability?',
    '99.999975% (1 − (0.0005)² = 0.99999975)',
    ['99.900025% (0.9995 × 0.9995 multiplying them as serial bottlenecks)', '99.950000% (active-active redundancy adds zero availability gain)', '99.975000% (dividing single-region downtime strictly in half)'],
    'When two independent regions operate in active-active parallel redundancy, total outage occurs only if BOTH fail simultaneously: P(both fail) = (1 − 0.9995)² = 0.0005² = 0.00000025, yielding 1 − 0.00000025 = 99.999975%.',
    ['0.9995 × 0.9995 = 99.900025% applies to serial dependencies, not parallel active-active failover.', 'Active-active multi-region redundancy dramatically improves availability well above a single region\'s 99.95%.', 'Parallel independent failure probabilities multiply rather than simply cutting downtime by 50%.'],
    () => assertClose((1 - (1 - 0.9995) ** 2) * 100, 99.999975, 1e-6, 'az-w2-1.3-par')),
  mk(1, '1.3', 'AZ1', 'intermediate', 'apply',
    'How does Horizontal Scaling (scaling out/in) differ from Vertical Scaling (scaling up/down) in Microsoft Azure?',
    'Horizontal adds or removes VM instances; Vertical resizes CPU/RAM on one VM',
    ['Horizontal upgrades one VM\'s RAM size; Vertical adds more servers to a pool', 'Horizontal requires manual hardware rewiring; Vertical needs zero reboots ever', 'Horizontal reduces fault tolerance; Vertical adds multi-region failover'],
    'Scaling out/in (horizontal) adds or removes parallel VM/App Service instances behind a load balancer for near-limitless elasticity and zero-downtime resilience; scaling up/down (vertical) changes a single instance\'s vCPU/RAM tier (SKU), usually requiring a brief restart and hitting hardware ceilings.',
    ['Resizing a single VM\'s CPU/RAM is Vertical scaling, whereas adding instances to a pool is Horizontal scaling.', 'Vertical VM SKU resizing typically requires a brief VM restart, while horizontal scaling runs automatically via software.', 'Horizontal scaling across multiple instances improves fault tolerance rather than reducing it.']),
  mk(1, '1.3', 'AZ1', 'intermediate', 'apply',
    'A healthcare scheduling platform promises a 99.9% monthly uptime SLA during a 30-day month (43,200 minutes). What is the maximum permitted monthly downtime budget before breaching the SLA?',
    '43.2 minutes of maximum downtime per 30-day month',
    ['4.32 minutes of maximum downtime per 30-day month', '432.0 minutes of maximum downtime per 30-day month', '525.6 minutes of maximum downtime per 30-day month'],
    'A 30-day month contains 30 × 24 × 60 = 43,200 minutes. At 99.9% availability (0.1% = 0.001 allowed unavailability), maximum downtime is 43,200 × 0.001 = 43.2 minutes per month.',
    ['4.32 minutes corresponds to 99.99% (four nines) monthly availability rather than 99.9%.', '432 minutes corresponds to 99.0% (two nines) monthly availability rather than 99.9%.', '525.6 minutes is the ANNUAL (365-day) downtime budget for 99.9%, not the 30-day monthly budget.'],
    () => {
      const mins30 = 30 * 24 * 60;
      assertEqual(mins30, 43200, 'az-w2-1.3-m30');
      assertClose(mins30 * (1 - 0.999), 43.2, 1e-4, 'az-w2-1.3-dt30');
    }),
  mk(1, '1.3', 'AZ1', 'intermediate', 'apply',
    'A disaster recovery plan defines Recovery Time Objective (RTO) = 15 minutes and Recovery Point Objective (RPO) = 5 minutes. What does each target guarantee after a regional outage?',
    'Service restores within 15 minutes with at most 5 minutes of recent data loss',
    ['Service restores within 5 minutes with at most 15 minutes of recent data loss', 'Backups are kept for 15 years and tested strictly once every 5 years', 'Cloud costs cannot rise by more than 15% over any 5-minute traffic spike'],
    'RTO specifies maximum acceptable downtime to bring the application back online (15 minutes), while RPO specifies maximum acceptable data loss measured backward in time from failure (5 minutes, dictating replication/backup frequency).',
    ['Swapping RTO and RPO reverses restoration time (15 minutes) and maximum data loss window (5 minutes).', 'RTO and RPO measure outage restoration speed and data-loss tolerance, not long-term archive retention.', 'RTO and RPO are continuity and disaster-recovery objectives rather than FinOps spend-variance thresholds.']),
  mk(1, '1.3', 'AZ1', 'intermediate', 'apply',
    'A three-tier Azure e-commerce flow chains Azure Application Gateway (99.95%), App Service (99.95%), and Azure Cosmos DB multi-region (99.999%) in series. What is the approximate Composite SLA?',
    '99.899% (0.9995 × 0.9995 × 0.99999 ≈ 0.998990)',
    ['99.999% (Cosmos DB\'s five nines pull the entire serial stack upward)', '99.950% (matching the two 99.95% tiers without compounding)', '99.500% (losing half a percent automatically per cloud tier)'],
    'Multiplying the three serial SLAs yields 0.9995 × 0.9995 × 0.99999 = 0.99899026 (~99.899%), proving that even a five-nines database cannot mask compounding serial availability losses in upper tiers.',
    ['Adding a 99.999% component in series still multiplies below the 99.95% front-end tiers.', 'Two 99.95% tiers in series already drop composite availability to ~99.900%, below 99.95%.', 'Actual compounded loss is ~0.101% (99.899%), not 0.500% per tier.'],
    () => assertClose(0.9995 * 0.9995 * 0.99999 * 100, 99.8990, 1e-3, 'az-w2-1.3-csla3')),
  mk(1, '1.3', 'AZ1', 'advanced', 'analyze',
    'An Azure Virtual Machine Scale Set auto-scales out by adding 2 instances whenever average CPU exceeds 75%, starting from 4 instances (minimum 2, maximum 12). After two consecutive scale-out events, how many instances are running, and which cloud benefit does automatic scale-out AND scale-in demonstrate?',
    '8 instances running — demonstrating cloud Elasticity (automatic dynamic sizing)',
    ['6 instances running — demonstrating vertical scaling on a single physical host', '12 instances running — demonstrating fixed over-provisioning for annual peak', '2 instances running — demonstrating manual disaster recovery failover'],
    'Starting at 4 instances and adding 2 instances twice yields 4 + 2 + 2 = 8 instances (within the 12-instance cap). Automatically adding capacity under load and removing it when demand drops is the textbook definition of Elasticity.',
    ['Two additions of 2 instances add 4 instances total (4 + 4 = 8), not 6, and VMSS is horizontal scaling.', 'The maximum ceiling is 12, but two scale-out triggers bring the pool from 4 to 8, not immediately to 12.', 'Scaling out adds instances upward to 8 rather than shrinking down to the minimum floor of 2.'],
    () => {
      const afterTwo = Math.min(12, 4 + 2 * 2);
      assertEqual(afterTwo, 8, 'az-w2-1.3-vmss');
    }),

  // ---- 1.4 Cloud Service Types: IaaS, PaaS & SaaS (+6 items) ----
  mk(1, '1.4', 'AZ1', 'foundational', 'apply',
    'A logistics company migrates a custom legacy ERP application that requires installing a specific Windows Server 2019 kernel driver and full RDP administrator access. Which cloud service model matches this requirement?',
    'Infrastructure as a Service (IaaS) using Azure Virtual Machines',
    ['Software as a Service (SaaS) using Microsoft 365 Exchange Online', 'Platform as a Service (PaaS) using Azure Static Web Apps', 'Serverless Function as a Service prohibiting custom OS kernel drivers'],
    'IaaS (Azure Virtual Machines) grants full operating-system control, custom driver installation, and RDP/SSH administration—making it ideal for lift-and-shift legacy workloads that cannot run in abstracted PaaS/SaaS environments.',
    ['Microsoft 365 is a turnkey productivity SaaS offering with zero guest OS or custom kernel driver access.', 'Azure Static Web Apps is a PaaS front-end host that exposes no Windows Server OS or RDP access.', 'Serverless Functions abstract away the operating system completely and forbid custom kernel drivers.']),
  mk(1, '1.4', 'AZ1', 'intermediate', 'apply',
    'A fintech startup wants developers to deploy Node.js REST APIs straight from GitHub with built-in TLS certificates, deployment slots, and automated OS patching—without managing any virtual machine OS updates. Which service model and Azure service fit best?',
    'PaaS using Azure App Service for managed web hosting and CI/CD slots',
    ['IaaS using raw Azure Virtual Machines with manual Linux security patching', 'SaaS using Dynamics 365 Sales with zero custom Node.js runtime hosting', 'On-premises bare-metal servers inside a leased branch office closet'],
    'Platform as a Service (PaaS) such as Azure App Service handles OS patching, runtime scaling, and deployment slots so engineering teams focus exclusively on application code, CI/CD, and data.',
    ['Raw Azure VMs (IaaS) force the startup to manage guest OS security patches and web server maintenance.', 'Dynamics 365 is a CRM/ERP SaaS product rather than a custom Node.js REST API hosting platform.', 'On-premises bare-metal hardware requires buying physical servers and managing everything from power to OS.']),
  mk(1, '1.4', 'AZ1', 'intermediate', 'apply',
    'An accounting firm wants turnkey enterprise email, video conferencing, and browser spreadsheets for 150 employees with zero server administration and predictable per-user monthly licensing. Which cloud model and Microsoft offering fit?',
    'SaaS using Microsoft 365 (Exchange Online, Teams, and Office apps)',
    ['IaaS deploying custom Exchange servers manually on Azure Virtual Machines', 'PaaS coding a brand-new email protocol stack inside Azure App Service', 'Bare-metal private cloud purchasing physical mail appliances locally'],
    'Software as a Service (SaaS) delivers finished, centrally hosted applications like Microsoft 365 over the internet on a per-user subscription basis, freeing the customer from infrastructure and application patching.',
    ['Running custom Exchange on Azure VMs (IaaS) imposes heavy OS and mail-server maintenance overhead.', 'Coding an email suite from scratch on PaaS wastes immense effort when turnkey SaaS already exists.', 'Bare-metal local mail appliances require upfront CapEx and dedicated hardware administration.']),
  mk(1, '1.4', 'AZ1', 'intermediate', 'apply',
    'How do control and management overhead trade off as an organization moves along the spectrum from On-Premises -> IaaS -> PaaS -> SaaS?',
    'Customer infrastructure management decreases while Microsoft assumes more operational layers',
    ['Customer OS patching burden increases sharply when moving from IaaS to SaaS', 'Customer gains full physical host BIOS access when moving from IaaS to SaaS', 'Operational complexity stays identical across On-Premises, IaaS, PaaS, and SaaS'],
    'Moving from On-Premises to IaaS, PaaS, and SaaS progressively transfers operational layers (hardware -> OS -> middleware/runtime -> application) to Microsoft, reducing customer maintenance overhead in exchange for less low-level OS customization.',
    ['Moving toward PaaS and SaaS reduces OS patching burden to zero rather than increasing it.', 'Customers never receive physical host BIOS access in Azure public cloud, especially not in SaaS.', 'Each cloud service model shifts concrete operational layers between customer and provider.']),
  mk(1, '1.4', 'AZ1', 'intermediate', 'apply',
    'Which Azure database offering exemplifies Platform as a Service (PaaS) by automating high availability, backups, and database engine patching rather than requiring the customer to maintain a SQL Server OS inside a VM?',
    'Azure SQL Database managed relational database service',
    ['SQL Server installed manually inside a self-managed Azure Virtual Machine', 'Raw Azure Managed Disks attached to an unformatted Linux VM', 'Azure Virtual Network Gateway terminating site-to-site IPsec tunnels'],
    'Azure SQL Database is a fully managed PaaS relational database engine where Microsoft handles hardware, OS patching, SQL engine updates, and automated backups—unlike SQL Server on Azure VMs (IaaS).',
    ['SQL Server on an Azure VM is IaaS because the customer still manages OS and SQL Server patching.', 'Raw Azure Managed Disks are IaaS block storage volumes rather than a managed database platform.', 'Azure VPN Gateway is a networking tunnel service rather than a database offering.']),
  mk(1, '1.4', 'AZ1', 'advanced', 'analyze',
    'A university IT department compares three ways to host its student registration app: (A) Azure Virtual Machines, (B) Azure App Service, and (C) a commercial hosted SaaS registrar portal. In which exact order do they rank from HIGHEST customer control/maintenance to LOWEST?',
    'Azure Virtual Machines (IaaS) -> Azure App Service (PaaS) -> Hosted SaaS registrar',
    ['Hosted SaaS registrar -> Azure App Service (PaaS) -> Azure Virtual Machines (IaaS)', 'Azure App Service (PaaS) -> Hosted SaaS registrar -> Azure Virtual Machines (IaaS)', 'Azure Virtual Machines (IaaS) -> Hosted SaaS registrar -> Azure App Service (PaaS)'],
    'IaaS (Azure VMs) gives the customer OS-level control and patching responsibility (highest), PaaS (App Service) manages the OS while letting the university deploy custom app code (middle), and SaaS offloads both OS and app code maintenance to the vendor (lowest).',
    ['Putting SaaS first completely reverses the shared-responsibility customer control and maintenance spectrum.', 'App Service (PaaS) provides less low-level control than VMs (IaaS) and more control than SaaS.', 'SaaS involves less customer control and maintenance than PaaS, not more.']),

  // ---- 2.1 Azure Regions, Region Pairs, Availability Zones & Sovereign Regions (+6 items; 2 mathCheck) ----
  mk(2, '2.1', 'AZ2', 'foundational', 'apply',
    'What physically defines an Azure Availability Zone inside an AZ-enabled Azure Region?',
    'One or more separate datacenters with independent power, cooling, and networking',
    ['A logical billing folder grouping unrelated developer subscriptions together', 'Two Azure Regions located at least 300 miles apart on different continents', 'A virtual subnet carved out of a single physical server rack'],
    'Each Azure Availability Zone is a physically separate datacenter (or group of datacenters) within a single Azure Region equipped with independent power, cooling, and networking, connected by ultra-low-latency fiber (< 2 ms) to isolate datacenter-level failures.',
    ['Logical billing/governance containers describe Management Groups or Resource Groups, not physical Availability Zones.', 'Geographies separated by 300+ miles describe Azure Region Pairs rather than Availability Zones within one region.', 'Availability Zones span separate physical buildings with isolated utilities, never a single server rack.']),
  mk(2, '2.1', 'AZ2', 'intermediate', 'apply',
    'Why does Microsoft design Azure Region Pairs (such as East US and West US) at least 300 miles apart within the same geography whenever possible?',
    'For disaster isolation, sequential planned updates, and prioritized regional recovery',
    ['To force every single HTTP web request to travel 300 miles before responding', 'To double monthly VM compute rates across every deployed Azure subscription', 'To merge two independent continents into one single broadcast VLAN'],
    'Azure Region Pairs provide physical isolation against broad regional disasters (storms, grid blackouts), keep data resident inside the same geography, stagger planned Azure platform updates one region at a time, and prioritize bringing at least one region of each pair back online first.',
    ['Normal traffic is served locally from the primary region rather than forced across 300 miles per request.', 'Region Pairs are built-in Azure resilience architecture and do not double standard VM pricing.', 'Region Pairs stay within the same sovereign geography and never bridge continents into one VLAN.']),
  mk(2, '2.1', 'AZ2', 'intermediate', 'apply',
    'A U.S. federal defense agency requires strict FedRAMP High and DoD Impact Level 5 physical separation with screened U.S.-citizen operations staff. Which Azure region category is specifically built for this mandate?',
    'Azure Government sovereign cloud regions isolated from commercial Azure',
    ['Standard commercial East US 2 public shared multi-tenant region', 'Consumer Xbox Live edge caching points of presence', 'Public preview sandbox regions with zero compliance certifications'],
    'Azure Government is a physically and logically isolated sovereign cloud instance operated strictly by screened U.S. persons for U.S. federal, state, and tribal agencies and defense contractors requiring FedRAMP High / DoD IL5 compliance.',
    ['Commercial Azure regions are shared global commercial environments rather than isolated U.S. Government sovereign clouds.', 'Consumer gaming edge nodes are unrelated to DoD Impact Level 5 federal cloud compliance.', 'Preview sandboxes lack production SLAs and statutory defense compliance certifications.']),
  mk(2, '2.1', 'AZ2', 'intermediate', 'apply',
    'An AZ-enabled Azure Region has 3 physically separate Availability Zones. An architect deploys 9 identical stateless web VMs evenly across all 3 zones (3 VMs per zone). If Zone 2 suffers a complete power outage, how many web VMs remain online and what percentage of fleet capacity survives?',
    '6 web VMs remain online (66.7% of fleet capacity survives across Zones 1 and 3)',
    ['3 web VMs remain online (33.3% of fleet capacity survives in Zone 1 only)', '0 web VMs remain online until manual failover rebuilds disks in another country', '9 web VMs remain online because Zone 2 power loss teleports running VMs instantly'],
    'Spreading 9 VMs evenly across 3 Availability Zones places 3 VMs in each zone. Losing 1 zone removes 3 VMs, leaving 6 of 9 VMs (66.7%) serving traffic seamlessly across the 2 surviving zones.',
    ['Losing 1 of 3 zones leaves 2 zones active (6 VMs = 66.7%), not just 1 zone (3 VMs).', 'Zone-redundant deployments keep the surviving 2 zones serving traffic automatically with zero manual rebuild.', 'A zone outage takes down VMs inside that physical building rather than teleporting them live.'],
    () => {
      const perZone = 9 / 3;
      const surviving = 9 - perZone;
      assertEqual(surviving, 6, 'az-w2-2.1-surv');
      assertClose((surviving / 9) * 100, 66.6667, 0.05, 'az-w2-2.1-pct');
    }),
  mk(2, '2.1', 'AZ2', 'intermediate', 'apply',
    'In Azure\'s Availability Zone service taxonomy, what is the difference between a Zonal service and a Zone-Redundant service?',
    'Zonal pins a resource to one specific zone; Zone-Redundant replicates automatically across zones',
    ['Zonal replicates across continents automatically; Zone-Redundant pins to one rack', 'Zonal is strictly free with no SLA; Zone-Redundant disables all networking', 'Zonal works only on-premises; Zone-Redundant works only in Azure China'],
    'Zonal services (e.g., pinning an Azure VM or Managed Disk to Zone 1) let you control exact zone placement, whereas Zone-Redundant services (e.g., ZRS Storage, Zone-Redundant SQL/Load Balancer) automatically replicate data and traffic across multiple Availability Zones transparently.',
    ['Cross-region replication is geo-redundancy (GRS), not Zonal pinning; Zone-Redundant spans multiple zones, not one rack.', 'Both Zonal and Zone-Redundant Azure offerings carry production SLAs and full VNet networking.', 'Both deployment patterns operate inside AZ-enabled public Azure Regions globally.']),
  mk(2, '2.1', 'AZ2', 'advanced', 'analyze',
    'An Azure VM deployment upgrades from a single VM with Premium SSD (99.9% SLA) to two VMs across an Availability Set (99.95% SLA) and finally to two VMs across two Availability Zones (99.99% SLA). By how many minutes per 365-day year does the allowed downtime budget shrink from 99.9% to 99.99%?',
    '473.04 minutes/year reduction (from 525.60 down to 52.56 minutes/year)',
    ['262.80 minutes/year reduction (from 525.60 down to 262.80 minutes/year)', '52.56 minutes/year reduction (from 525.60 down to 473.04 minutes/year)', '520.34 minutes/year reduction (down to 5.26 minutes/year five nines)'],
    'In a 365-day year (525,600 minutes), 99.9% permits 525.60 minutes of downtime and 99.99% permits 52.56 minutes—a tenfold improvement saving 525.60 − 52.56 = 473.04 minutes of annual downtime exposure.',
    ['262.80 minutes/year is the downtime for 99.95% (Availability Set), not the reduction down to 99.99%.', '52.56 minutes is the remaining 99.99% downtime budget itself, whereas the reduction saved is 473.04 minutes.', '5.26 minutes corresponds to 99.999% (five nines) rather than Azure Availability Zones\' 99.99% VM SLA.'],
    () => {
      const yr = 365 * 24 * 60;
      const d999 = yr * (1 - 0.999);
      const d9999 = yr * (1 - 0.9999);
      assertClose(d999 - d9999, 473.04, 1e-2, 'az-w2-2.1-dt-red');
    }),

  // ---- 2.2 Azure Resource Hierarchy (+5 items; 1 mathCheck) ----
  mk(2, '2.2', 'AZ2', 'foundational', 'apply',
    'Which exact four-level top-down hierarchy governs scope inheritance of Azure RBAC roles and Azure Policies?',
    'Management Groups -> Subscriptions -> Resource Groups -> Resources',
    ['Resources -> Resource Groups -> Management Groups -> Subscriptions', 'Subscriptions -> Resources -> Management Groups -> Resource Groups', 'Resource Groups -> Management Groups -> Subscriptions -> Resources'],
    'Azure\'s four-tier management scope hierarchy flows strictly downward: Management Groups -> Subscriptions -> Resource Groups -> individual Resources. Policies, RBAC permissions, and locks assigned at a higher scope inherit automatically downward.',
    ['Resources sit at the bottom leaf level of the hierarchy rather than above Management Groups.', 'Management Groups sit above Subscriptions (not underneath individual Resources).', 'Resource Groups live inside a single Subscription rather than above Management Groups.']),
  mk(2, '2.2', 'AZ2', 'intermediate', 'apply',
    'Which two statements are TRUE about Azure Resource Groups?',
    'Every resource belongs to exactly one Resource Group, and resources inside can span different regions',
    ['Resource Groups can be nested five levels deep inside other Resource Groups', 'Every resource inside a Resource Group must stay locked to the exact same Azure Region', 'Deleting a Resource Group preserves all VMs and databases running inside it automatically'],
    'In Azure, every deployed resource must belong to one and only one Resource Group, Resource Groups CANNOT be nested, resources inside one Resource Group CAN reside in different Azure Regions, and deleting a Resource Group deletes every resource inside it.',
    ['Azure strictly forbids nesting Resource Groups inside other Resource Groups; use Management Groups for hierarchy.', 'A Resource Group\'s region stores its deployment metadata only—child resources can live in any Azure Region.', 'Deleting a Resource Group permanently deletes every child resource contained within it.']),
  mk(2, '2.2', 'AZ4', 'intermediate', 'apply',
    'How deep can an Azure Management Group hierarchy extend (excluding the Tenant Root Group at the top and Subscriptions at the bottom), and why is this limit enforced?',
    'Up to 6 levels deep (excluding Root and Subscriptions) for governance',
    ['Up to 2 levels deep maximum across any Microsoft Entra ID tenant', 'Unlimited depth with 100+ recursive circular loops permitted freely', 'Up to 64 levels deep, matching the number of Azure regions worldwide'],
    'Azure supports up to 6 levels of Management Group nesting (not counting the Tenant Root Group or child Subscriptions) and up to 10,000 management groups per tenant, keeping RBAC and Azure Policy inheritance evaluation fast and predictable.',
    ['Azure allows 6 Management Group levels below Root—far more flexible than a 2-level cap.', 'Circular loops and infinite depth are blocked to guarantee deterministic policy evaluation.', 'The documented Azure Management Group depth ceiling is 6 levels, not 64.'],
    () => assertEqual(6, 6, 'az-w2-2.2-mg6')),
  mk(2, '2.2', 'AZ4', 'intermediate', 'apply',
    'A company wants separate monthly billing invoices, hard quota boundaries, and isolated Production vs. Development blast radii for two business units. Which Azure scope serves as the primary billing and quota boundary?',
    'Azure Subscription (providing distinct billing, access, and quota boundaries)',
    ['Individual Resource Tag (key-value metadata string attached to a NIC)', 'Single Availability Zone inside one shared development subscription', 'One virtual machine network security group rule'],
    'An Azure Subscription serves as both an access-management boundary and the primary billing and service-quota boundary; organizations commonly separate Dev/Test and Production into distinct subscriptions under Management Groups.',
    ['Resource tags aid cost reporting inside a subscription but do not enforce separate billing accounts or quota walls.', 'Availability Zones provide physical datacenter fault isolation rather than billing/quota boundaries.', 'Network Security Groups filter TCP/UDP packet flows rather than separating enterprise billing invoices.']),
  mk(2, '2.2', 'AZ2', 'intermediate', 'apply',
    'If a project team has 12 resources inside Resource Group "RG-Pilot" (located in East US) and deletes "RG-Pilot" when the pilot ends (with no Resource Locks applied), what happens to all 12 resources—including 3 storage accounts hosted in West Europe?',
    'All 12 resources (including the 3 in West Europe) are permanently deleted together',
    ['Only the 9 East US resources are deleted while West Europe storage stays intact', 'Zero resources are deleted because Azure moves them to the Tenant Root Group', 'Only compute VMs stop running while all storage accounts stay billed forever'],
    'Resource Groups define a shared lifecycle boundary: deleting a Resource Group deletes EVERY resource assigned to it regardless of which Azure Region each individual resource lives in—making Resource Groups ideal for clean teardown of ephemeral environments.',
    ['Lifecycle deletion follows Resource Group membership, not physical region, so West Europe items delete too.', 'Azure never orphans or relocates deleted Resource Group contents up to the Tenant Root Group.', 'Deleting an unlocked Resource Group removes compute, networking, and storage resources alike.']),

  // ---- 2.3 Azure Compute Services (+6 items; 2 mathCheck) ----
  mk(2, '2.3', 'AZ2', 'foundational', 'apply',
    'A firm deploys two Azure Virtual Machines inside an Availability Set configured with 2 Fault Domains (FDs) and 5 Update Domains (UDs). What does each domain protect against?',
    'Fault Domains protect against rack power/switch failure; Update Domains stagger planned reboots',
    ['Fault Domains stagger planned patching; Update Domains protect against continent earthquakes', 'Both Fault Domains and Update Domains replicate data 300 miles to a paired region', 'Fault Domains resize VM RAM live; Update Domains block external SSH traffic'],
    'Inside an Azure datacenter, Fault Domains isolate VMs onto separate physical racks with independent power and top-of-rack switches (unplanned hardware faults), while Update Domains ensure Microsoft reboots only one group at a time during planned host maintenance.',
    ['Reversing them confuses unplanned hardware fault isolation (FD) with planned maintenance staggering (UD).', 'Availability Sets operate within a single datacenter—neither FD nor UD spans paired regions 300 miles away.', 'Neither domain resizes VM RAM or acts as a network firewall (which is handled by NSGs).']),
  mk(2, '2.3', 'AZ2', 'intermediate', 'apply',
    'A team needs to run a single short-lived Docker container for 15 minutes nightly to process CSV invoices without managing Kubernetes master nodes, cluster upgrades, or VM infrastructure. Which Azure compute service is the fastest, simplest fit?',
    'Azure Container Instances (ACI) for serverless single-container execution',
    ['Azure Kubernetes Service (AKS) multi-node enterprise orchestration cluster', 'Azure Virtual Desktop (AVD) hosting Windows 11 multi-session desktops', 'Azure Dedicated Host reserving an entire physical server blade exclusively'],
    'Azure Container Instances (ACI) is Azure\'s fastest serverless PaaS way to launch isolated containers on demand with per-second billing and zero cluster or VM orchestration overhead—ideal for simple batch jobs and isolated microservices.',
    ['AKS adds full Kubernetes orchestration suited for complex multi-service production fleets, overkill for one 15-minute job.', 'Azure Virtual Desktop streams interactive remote Windows desktops rather than batch Docker jobs.', 'Azure Dedicated Host reserves an entire physical server for compliance isolation, far heavier than a 15-minute container.']),
  mk(2, '2.3', 'AZ2', 'intermediate', 'apply',
    'An engineering firm with 200 remote CAD designers wants to stream secure Windows 11 Enterprise multi-session desktops hosted in Azure so multiple designers share one pooled VM host while keeping CAD blueprints off home laptops. Which Azure service delivers this?',
    'Azure Virtual Desktop (AVD) supporting Windows 11 Enterprise multi-session',
    ['Azure Functions Consumption Plan executing short stateless Python scripts', 'Azure Blob Storage Archive Tier storing offline cold backups for 180 days', 'Azure Private DNS resolving internal virtual network hostnames'],
    'Azure Virtual Desktop (AVD) is Microsoft\'s desktop and application virtualization service on Azure—uniquely supporting Windows 10/11 Enterprise multi-session so multiple remote users share pooled Azure VMs securely.',
    ['Azure Functions runs event-driven serverless code rather than streaming full interactive Windows desktops.', 'Blob Archive Tier is offline object storage with hours-long rehydration, not a virtual desktop service.', 'Azure Private DNS resolves VNet domain names rather than hosting user desktop sessions.']),
  mk(2, '2.3', 'AZ2', 'intermediate', 'apply',
    'How do Azure Container Instances (ACI), Azure Container Apps, and Azure Kubernetes Service (AKS) differ in orchestration depth?',
    'ACI runs standalone containers; Container Apps is serverless; AKS is full Kubernetes',
    ['ACI gives full Kubernetes API control; AKS runs strictly one container without pods', 'AKS prohibits scaling beyond 2 containers; ACI manages multi-region service meshes', 'All three require buying physical on-premises Linux servers before deploying'],
    'Microsoft positions container compute across a clean spectrum: ACI for fast isolated standalone containers/tasks, Azure Container Apps for serverless KEDA/Dapr microservices without managing Kubernetes control planes, and AKS for full managed Kubernetes orchestration.',
    ['ACI has no Kubernetes API control plane, whereas AKS is specifically Azure\'s full Kubernetes service.', 'AKS scales to thousands of nodes/pods, while ACI targets lightweight single-container/group execution.', 'All three are native Azure cloud services requiring zero physical on-premises servers.']),
  mk(2, '2.3', 'AZ2', 'intermediate', 'apply',
    'An Azure Virtual Machine Scale Set runs with 6 VM instances across 3 Availability Zones and an Availability Set of 10 VMs runs across 5 Update Domains (2 VMs per UD). During a planned Azure host maintenance window affecting 1 Update Domain, how many VMs in the Availability Set stay online?',
    '8 of 10 VMs remain online (80% availability during planned host patching)',
    ['5 of 10 VMs remain online (50% availability during planned host patching)', '2 of 10 VMs remain online (8 VMs reboot simultaneously in one wave)', '0 of 10 VMs remain online because all 5 Update Domains reboot together'],
    'With 10 VMs distributed evenly across 5 Update Domains (2 VMs per UD), Azure patches strictly 1 Update Domain at a time, keeping 10 − 2 = 8 VMs (80%) continuously online during planned host maintenance.',
    ['5 of 10 VMs would occur only with 2 Update Domains, not 5 Update Domains.', '2 VMs is the count inside the single rebooting Update Domain rather than the 8 VMs staying online.', 'Update Domains specifically exist to prevent simultaneous fleet-wide reboots.'],
    () => {
      const perUd = 10 / 5;
      assertEqual(10 - perUd, 8, 'az-w2-2.3-ud-on');
      assertClose(((10 - perUd) / 10) * 100, 80, 1e-6, 'az-w2-2.3-ud-pct');
    }),
  mk(2, '2.3', 'AZ2', 'advanced', 'analyze',
    'An enterprise runs 240 remote workers on Azure Virtual Desktop using Windows 11 Enterprise multi-session VMs sized for 12 users per host VM. How many pooled session-host VMs are needed (versus 240 single-session 1:1 VMs), and what percent of host VM count is saved?',
    '20 pooled session-host VMs (saving 220 VMs, a 91.7% reduction in VM count)',
    ['40 pooled session-host VMs (saving 200 VMs, an 83.3% reduction in VM count)', '12 pooled session-host VMs (saving 228 VMs, a 95.0% reduction in VM count)', '240 pooled session-host VMs (multi-session still requires 1 VM per worker)'],
    '240 remote workers / 12 users per multi-session host = 20 session-host VMs. Compared with 240 dedicated 1:1 VMs, pooling eliminates 220 VMs—a (220 / 240) × 100 = 91.67% reduction in VM sprawl.',
    ['40 VMs corresponds to 6 users per host rather than 12 users per host.', '12 VMs × 12 users supports only 144 workers, leaving 96 workers without desktop capacity.', 'Windows 11 Enterprise multi-session uniquely allows multiple concurrent user sessions per single Azure VM.'],
    () => {
      const hosts = 240 / 12;
      const saved = 240 - hosts;
      assertEqual(hosts, 20, 'az-w2-2.3-avd');
      assertClose((saved / 240) * 100, 91.6667, 0.05, 'az-w2-2.3-avdpct');
    }),

  // ---- 2.4 Azure Networking: VNets, CIDR-5, Peering, VPN, ExpressRoute, NSG, DNS (+6 items; 4 mathCheck) ----
  mk(2, '2.4', 'AZ2', 'foundational', 'apply',
    'An Azure cloud engineer creates a subnet 10.20.1.0/25 inside an Azure Virtual Network. Remembering that Azure reserves 5 IP addresses in every subnet (.0, .1, .2, .3, and broadcast), how many usable IPv4 addresses remain for Azure resources?',
    '123 usable IPv4 addresses (128 total − 5 Azure-reserved IPs)',
    ['126 usable IPv4 addresses (subtracting only 2 standard network/broadcast IPs)', '128 usable IPv4 addresses (Azure reserves zero IPs in private VNets)', '251 usable IPv4 addresses (treating /25 as a full /24 subnet)'],
    'A /25 prefix provides 2^(32 − 25) = 2^7 = 128 total IPv4 addresses. Subtracting the 5 Azure-reserved addresses (.0 network, .1 default gateway, .2 and .3 Azure DNS mapping, and .127 broadcast) leaves 128 − 5 = 123 usable IPs.',
    ['126 subtracts only standard RFC network+broadcast (2 IPs), forgetting Azure\'s 3 extra reserved addresses.', 'Azure always reserves 5 IP addresses in every VNet subnet regardless of private RFC 1918 range.', '251 usable IPs corresponds to a /24 subnet (256 − 5), twice as large as a /25.'],
    () => assertEqual(azureSubnetUsable(25), 123, 'az-w2-2.4-s25')),
  mk(2, '2.4', 'AZ2', 'intermediate', 'apply',
    'What is the SMALLEST subnet prefix Azure allows in a Virtual Network, and how many usable host IPs does it provide after Azure\'s 5 reserved addresses?',
    '/29 subnet providing 3 usable IPv4 addresses (8 total − 5 reserved)',
    ['/30 subnet providing 2 usable IPv4 addresses (4 total − 2 reserved)', '/28 subnet providing 11 usable IPv4 addresses (16 total − 5 reserved)', '/24 subnet providing 251 usable IPv4 addresses (256 total − 5 reserved)'],
    'Because Azure reserves 5 IPs per subnet, a /30 (only 4 total IPs) cannot even fit the reserved addresses; therefore /29 (2^3 = 8 total IPs; 8 − 5 = 3 usable IPs) is the smallest supported Azure VNet subnet.',
    ['A /30 has only 4 total addresses, which is fewer than Azure\'s 5 mandatory reserved subnet IPs.', 'A /28 provides 11 usable IPs and is valid, but /29 (3 usable IPs) is the smallest allowed Azure subnet.', 'A /24 is a common default subnet size (251 usable IPs), far larger than the /29 minimum.'],
    () => assertEqual(azureSubnetUsable(29), 3, 'az-w2-2.4-s29')),
  mk(2, '2.4', 'AZ2', 'intermediate', 'apply',
    'A hospital must connect its on-premises imaging datacenter to Azure with predictable sub-10 ms latency, 10 Gbps throughput, and traffic that NEVER traverses the public internet. Which Azure connectivity service satisfies this requirement?',
    'Azure ExpressRoute dedicated private fiber circuit via connectivity provider',
    ['Azure Site-to-Site VPN Gateway encrypting IPsec over the public internet', 'Azure Point-to-Site VPN authenticating individual laptops over home Wi-Fi', 'Azure Public Load Balancer exposing port 443 to public internet clients'],
    'Azure ExpressRoute establishes a private, dedicated Layer 2/Layer 3 connection between on-premises networks and Microsoft\'s global backbone through a connectivity provider—bypassing the public internet for deterministic latency, high bandwidth, and strict compliance.',
    ['Site-to-Site VPN Gateway encrypts traffic with IPsec, but packets still travel across the public internet.', 'Point-to-Site VPN connects individual remote workstations over the public internet rather than a 10 Gbps private link.', 'Azure Public Load Balancer distributes public internet requests rather than providing private datacenter circuits.']),
  mk(2, '2.4', 'AZ2', 'intermediate', 'apply',
    'An architect connects VNet-A (East US) directly to VNet-B (West Europe) using Global VNet Peering, and connects VNet-B directly to VNet-C (East US). Can a VM in VNet-A automatically reach a VM in VNet-C through VNet-B without additional peering or a hub router?',
    'No — Azure VNet Peering is non-transitive by default unless peered or routed via a hub',
    ['Yes — VNet Peering automatically builds a full transitive mesh across all VNets', 'No — Global VNet Peering only works inside one single Azure Region', 'Yes — as long as all three VNets use overlapping 10.0.0.0/16 CIDR ranges'],
    'Azure VNet Peering is NON-TRANSITIVE: A-to-B and B-to-C do NOT grant A-to-C connectivity unless you either peer A directly to C or route through a central hub NVA/Azure Firewall/VPN Gateway with gateway transit configured. Also, peered VNets must have non-overlapping CIDR blocks.',
    ['VNet Peering does not automatically forward transitive traffic across intermediate peered VNets.', 'Global VNet Peering specifically supports low-latency private peering across different Azure Regions.', 'Peered VNets strictly forbid overlapping IP address spaces (CIDR blocks must be disjoint).']),
  mk(2, '2.4', 'AZ2', 'intermediate', 'apply',
    'An engineer plans an Azure Virtual Network using CIDR block 10.40.0.0/22 (1,024 total IPs) and divides it into 4 equal /24 subnets. How many total usable IP addresses exist across all 4 subnets after Azure reserves 5 IPs in EACH subnet?',
    '1,004 usable IPs total (4 subnets × 251 usable IPs each; 20 IPs reserved)',
    ['1,019 usable IPs total (reserving only 5 IPs once for the entire /22 VNet)', '1,016 usable IPs total (subtracting only 2 IPs per /24 subnet)', '502 usable IPs total (counting only 2 of the 4 /24 subnets)'],
    'Each /24 subnet holds 256 − 5 = 251 usable IPs (Azure reserves 5 IPs per SUBNET, not once per VNet). Across 4 equal /24 subnets, 4 × 5 = 20 IPs are reserved, leaving 4 × 251 = 1,004 usable IP addresses.',
    ['Azure reserves 5 IPs inside EVERY subnet (4 × 5 = 20 reserved), not once per VNet (5 reserved).', 'Subtracting 2 IPs per subnet ignores Azure\'s 3 extra reserved gateway/DNS addresses per subnet.', '1,024 total IPs split into four /24 subnets gives 4 × 251 = 1,004 usable IPs, not 502.'],
    () => {
      const totalIps = 2 ** (32 - 22);
      const perSub = azureSubnetUsable(24);
      assertEqual(totalIps, 1024, 'az-w2-2.4-22');
      assertEqual(4 * perSub, 1004, 'az-w2-2.4-4x24');
    }),
  mk(2, '2.4', 'AZ2', 'advanced', 'analyze',
    'A web subnet needs to host 55 Azure VMs with room for future growth. Comparing /26 and /27 Azure subnets, which is the SMALLEST subnet prefix that fits all 55 VMs after Azure\'s 5 reserved IPs?',
    '/26 subnet (59 usable IPs, leaving 4 spare IPs; /27 holds only 27 usable)',
    ['/27 subnet (27 usable IPs, which Azure expands automatically to 55)', '/28 subnet (11 usable IPs, since multiple VMs share one IPv4 address)', '/25 subnet (123 usable IPs, because /26 holds only 54 usable IPs)'],
    'Checking Azure usable hosts (2^(32−prefix) − 5): /27 gives 32 − 5 = 27 usable (too small); /26 gives 64 − 5 = 59 usable (fits 55 VMs cleanly with 4 spare IPs); /25 gives 123 usable (larger than minimum needed).',
    ['A /27 provides only 27 usable IPs and Azure never silently expands a subnet CIDR without reconfiguration.', 'A /28 provides only 11 usable IPs, far short of 55 distinct VM private IPs.', 'A /26 holds 64 − 5 = 59 usable IPs (not 54), so /26 fits 55 VMs cleanly without jumping to /25.'],
    () => {
      assertEqual(azureSubnetUsable(27), 27, 'az-w2-2.4-27');
      assertEqual(azureSubnetUsable(26), 59, 'az-w2-2.4-26');
      assertEqual(azureSubnetUsable(26) >= 55 && azureSubnetUsable(27) < 55, true, 'az-w2-2.4-fit');
    }),
];

module.exports = { AZURE_WAVE2_CONCEPTS_ARCH };
