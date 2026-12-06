'use strict';

// 150 Original ISC2 Certified Cloud Security Professional (CCSP) Items — Domains 1 & 2 (75 each = 150)
// D1: Cloud Concepts, Architecture & Data Security (Topics 1.1-1.5 x 15 = 75)
// D2: Cloud Platform & Infrastructure Security (Topics 2.1-2.5 x 15 = 75)

const {
  annualDowntimeMinutes,
  serialCompositeAvailability,
  parallelCompositeAvailability,
  bcdrMeetsMtd,
  rpoMaxTransactionsLost,
  shamirTolerance,
  dlpMetrics,
  quantitativeRiskAle,
  rosiPercent,
  sharedResponsibilityCounts,
} = require('./isc2_ccsp_blueprint.cjs');

const CCSP_ITEMS_D1_D2 = [
  // ==================== DOMAIN 1: TOPIC 1.1 — NIST SP 800-145, Service & Deployment Models, SRM (15 items) ====================
  {
    unit: 1, topicId: '1.1', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'A cloud architect reviews NIST SP 800-145 to verify whether an internal virtualization cluster qualifies as genuine cloud computing. Which attribute lets tenants provision compute capacity via an API portal without filing a ticket for human operators?',
    answer: 'On-demand self-service provisioning',
    distractors: [
      'Broad multi-client network reachability',
      'Dynamic multi-tenant resource pooling',
      'Automated metered usage accounting',
    ],
    rationale: 'NIST SP 800-145 defines on-demand self-service as the capability for a consumer to unilaterally provision server time and network storage automatically without requiring human interaction with each provider.',
    wrongReasons: [
      'Broad network access refers to exposing services over standard network protocols for heterogeneous thin or thick clients rather than eliminating manual ticket workflows.',
      'Resource pooling describes dynamically assigning shared physical and virtual infrastructure across multiple tenants with location independence rather than automated ordering.',
      'Measured service focuses on metering and reporting resource consumption transparently for chargeback and optimization rather than automated consumer provisioning.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'During an annual holiday retail surge, a storefront cluster expands from 8 virtual machines to 96 virtual machines within three minutes and shrinks back to 10 nodes after midnight. Which NIST SP 800-145 property best describes this behavior?',
    answer: 'Rapid elasticity of compute capacity',
    distractors: [
      'Measured consumption billing telemetry',
      'Location-independent multi-tenant pooling',
      'Heterogeneous thin-client broad access',
    ],
    rationale: 'Rapid elasticity allows capabilities to be provisioned and released elastically—often automatically—to scale rapidly outward and inward commensurate with changing business demand.',
    wrongReasons: [
      'Measured service records and reports utilization metrics for billing visibility but does not itself scale workload instances outward and inward during traffic spikes.',
      'Resource pooling shares underlying physical hardware among multiple consumers across abstraction layers rather than describing automated horizontal scaling velocity.',
      'Broad network access ensures applications are reachable from browsers, laptops, and mobile devices rather than adjusting server counts dynamically.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A financial enterprise migrates its custom Python underwriting service onto a managed Platform-as-a-Service (PaaS) environment. Which operational security duty transfers to the provider while leaving custom logic and records with the tenant?',
    answer: 'Patching the underlying host OS and language runtime',
    distractors: [
      'Classifying regulated customer loan records for sensitivity',
      'Enforcing least-privilege OAuth scopes inside custom code',
      'Auditing business user role assignments and offboarding',
    ],
    rationale: 'In a PaaS deployment, the cloud service provider manages physical infrastructure, virtualization, underlying operating systems, middleware, and runtime engines, while the tenant secures its code, identities, and data.',
    wrongReasons: [
      'Data classification and sensitivity tagging remain permanent cloud customer obligations across IaaS, PaaS, and SaaS because the provider lacks business context.',
      'Securing custom application code, API authorization checks, and input validation remains the tenant engineering team responsibility in a PaaS deployment.',
      'Identity lifecycle governance, user onboarding, and prompt deprovisioning for enterprise employees belong to the cloud customer rather than the platform provider.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'An insurance carrier signs a five-year enterprise subscription for a fully managed SaaS claims suite. Which security obligation remains strictly with the carrier despite delegating the entire application stack?',
    answer: 'Data governance, classification, and user access control',
    distractors: [
      'Physical datacenter biometric mantraps and power feeds',
      'Bare-metal hypervisor kernel hardening and firmware updates',
      'Underlying web application server TLS library patching',
    ],
    rationale: 'Across every cloud service model—including fully managed SaaS—the cloud customer retains enduring ownership and governance responsibility for its data, classification labels, user access entitlements, and endpoints.',
    wrongReasons: [
      'Physical facility safeguards, mantraps, perimeter cameras, and backup utility generators fall completely under the cloud service provider operational remit in SaaS.',
      'Maintaining bare-metal hypervisors, microcode patches, and multi-tenant virtualization isolation is performed exclusively by the cloud service provider.',
      'Patching the SaaS platform web servers, middleware frameworks, and TLS libraries is part of the managed software stack operated by the vendor.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Five municipal hospital networks with identical healthcare compliance mandates jointly fund a dedicated cloud infrastructure hosted off-premises exclusively for their shared clinical research workloads. Which cloud tenancy model matches this arrangement?',
    answer: 'Community cloud deployment model',
    distractors: [
      'Public multi-tenant cloud model',
      'Hybrid interconnected cloud model',
      'Dedicated single-tenant private model',
    ],
    rationale: 'NIST SP 800-145 defines a community cloud as infrastructure provisioned for exclusive use by a specific community of consumers from organizations that share regulatory, security, or mission concerns.',
    wrongReasons: [
      'A public cloud is provisioned for open use by the general public and unrelated commercial tenants rather than a closed consortium sharing regulatory objectives.',
      'A hybrid cloud binds two or more distinct deployment models (such as private plus public) via standardized orchestration rather than uniting peer organizations.',
      'A private cloud is provisioned exclusively for a single enterprise comprising multiple internal business units rather than five separate hospital networks.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Using a 9-layer shared responsibility model (Physical, Hypervisor, Virtual Network, Guest OS, Middleware, App, IAM, Endpoint, Data), how many layers shift from the customer to the provider when moving a workload from IaaS (6 customer layers) to PaaS (3 customer layers)?',
    answer: '3 additional infrastructure layers shift to the provider',
    distractors: [
      '1 additional infrastructure layer shifts to the provider',
      '5 additional infrastructure layers shift to the provider',
      '6 additional infrastructure layers shift to the provider',
    ],
    rationale: 'Moving from IaaS (6 customer-managed layers) to PaaS (3 customer-managed layers) delegates 3 additional operational layers—Virtual Network controls, Guest OS, and Middleware/Runtime—from the customer to the provider.',
    wrongReasons: [
      'Shifting only 1 layer describes the narrower transition from PaaS (3 customer layers) to SaaS (2 customer layers) rather than the larger IaaS-to-PaaS jump.',
      'Delegating 5 layers would exceed the 3-layer difference between IaaS and PaaS and would improperly imply transferring application or identity layers to the provider.',
      'Transferring 6 layers would remove every customer obligation including customer data governance and user IAM, which remain with the tenant across all service models.',
    ],
    mathCheck: () => {
      if (sharedResponsibilityCounts('iaas').customer - sharedResponsibilityCounts('paas').customer !== 3) {
        throw new Error('SRM IaaS-to-PaaS delta mismatch');
      }
    },
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'A board director argues that shifting customer payroll records to a certified SaaS vendor transfers full legal liability for privacy breaches away from the corporation. How should the CCSP advise the board?',
    answer: 'Operational duties can be delegated, yet legal accountability stays with the tenant',
    distractors: [
      'Certified SaaS agreements transfer all statutory regulatory liability to the vendor',
      'Legal accountability splits evenly once the provider signs an uptime SLA',
      'Only IaaS customers retain legal liability while SaaS tenants hold none',
    ],
    rationale: 'A fundamental CCSP governance principle is that operational execution can be outsourced to a cloud service provider, but ultimate regulatory accountability and data stewardship remain with the cloud customer.',
    wrongReasons: [
      'Commercial certifications and subscription agreements demonstrate provider control maturity but do not relieve the data-owning enterprise of statutory privacy accountability.',
      'Service level agreements govern uptime remedies and financial service credits rather than dividing statutory breach accountability evenly between parties.',
      'Data protection laws hold the data-owning organization accountable regardless of whether workloads run on IaaS virtual machines, PaaS runtimes, or SaaS suites.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A manufacturer keeps regulated intellectual property on an on-premises OpenStack cluster while bursting stateless rendering jobs into a public cloud over an encrypted orchestration plane. Which NIST SP 800-145 deployment model is implemented?',
    answer: 'Hybrid cloud architecture',
    distractors: [
      'Community consortium cloud',
      'Pure public multi-cloud',
      'Hosted private single-tenant cloud',
    ],
    rationale: 'A hybrid cloud composes two or more distinct cloud infrastructures (here private and public) that remain unique entities yet are bound together by standardized technology enabling data and workload portability.',
    wrongReasons: [
      'A community cloud pools dedicated infrastructure across multiple peer organizations with shared compliance goals rather than linking one firm private and public tiers.',
      'Multi-cloud consumes services from multiple independent public providers without necessarily coupling an on-premises private cluster via cloud bursting.',
      'A hosted private cloud runs dedicated single-tenant hardware inside an external facility without orchestrating elastic bursting into a multi-tenant public cloud.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'When an enterprise deploys Linux virtual machines in an IaaS environment, who holds primary responsibility for applying security patches to the guest operating system kernel and installed database binaries?',
    answer: 'The cloud service customer engineering team',
    distractors: [
      'The cloud service provider datacenter staff',
      'The external third-party SOC 2 audit firm',
      'The underlying bare-metal server hardware OEM',
    ],
    rationale: 'In Infrastructure-as-a-Service (IaaS), the provider secures everything up to the hypervisor layer, whereas the cloud customer owns and patches the guest operating system, middleware, and applications.',
    wrongReasons: [
      'The cloud provider maintains physical servers, storage arrays, and the bare-metal hypervisor but lacks administrative access or mandate to patch tenant guest OS kernels.',
      'External audit firms independently assess control design and operating effectiveness rather than performing operational software patching inside tenant virtual machines.',
      'Hardware equipment manufacturers supply firmware and physical servers to the cloud provider rather than managing customer guest operating system packages.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A startup evaluates migrating from on-premises servers to IaaS versus SaaS. How does the balance of customer control and provider operational burden change along that spectrum?',
    answer: 'Moving toward SaaS decreases tenant control while lowering tenant infrastructure upkeep',
    distractors: [
      'Moving toward SaaS increases tenant hypervisor control and kernel tuning duties',
      'Moving toward IaaS eliminates tenant guest OS patching and firewall work',
      'Both models preserve identical customer operational duties across every stack layer',
    ],
    rationale: 'Progressing from On-Premises to IaaS, PaaS, and SaaS trades away granular tenant infrastructure control in exchange for offloading lower-stack operational maintenance to the cloud provider.',
    wrongReasons: [
      'SaaS abstracts away servers, operating systems, and hypervisors entirely, removing tenant visibility into kernel tuning rather than expanding infrastructure control.',
      'IaaS leaves guest operating system hardening, patching, and virtual host firewall rules directly with the tenant rather than offloading them to the provider.',
      'Each cloud service model redraws the shared responsibility line at a distinct stack boundary rather than keeping tenant operational duties identical.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A SaaS provider charges customers strictly per active API request and gigabyte stored while exposing real-time consumption dashboards to both tenant and provider. Which NIST SP 800-145 characteristic does this fulfill?',
    answer: 'Measured service metering and transparency',
    distractors: [
      'Rapid outward elastic auto-scaling',
      'On-demand unattended resource ordering',
      'Broad heterogeneous network accessibility',
    ],
    rationale: 'Measured service enables cloud systems to control and optimize resource use automatically through metering capabilities, providing transparent utilization reporting for both provider and consumer.',
    wrongReasons: [
      'Rapid elasticity describes scaling compute or storage capacity up and down rapidly to match load spikes rather than metering consumption for billing transparency.',
      'On-demand self-service lets users spin up resources without human ticket approvals rather than measuring per-request and per-gigabyte utilization.',
      'Broad network access ensures services are reachable over standard network links across diverse endpoints rather than tracking metered resource consumption.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An organization operating a cloud-hosted Virtual Desktop Infrastructure (VDI) complains that one tenant batch analytics job degrades neighboring virtual machines sharing the same physical compute blade. Which NIST SP 800-145 characteristic creates this underlying multi-tenant risk?',
    answer: 'Resource pooling across shared host hardware',
    distractors: [
      'Measured service utility billing dashboards',
      'Broad network access over TLS endpoints',
      'On-demand self-service web provisioning',
    ],
    rationale: 'Resource pooling aggregates provider compute, memory, and storage to serve multiple consumers dynamically on shared physical hardware, introducing noisy-neighbor contention unless strict quotas and isolation are enforced.',
    wrongReasons: [
      'Measured service tracks resource consumption metrics for chargeback and capacity visibility without causing physical CPU or memory contention across tenants.',
      'Broad network access governs client connectivity over standard network protocols rather than co-locating multiple tenant virtual machines on the same compute blade.',
      'On-demand self-service automates tenant portal ordering workflows rather than creating shared-hardware CPU or memory contention among neighboring workloads.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Which security trade-off most accurately explains why a defense contractor might select a dedicated Private Cloud over a standard Public Cloud despite higher capital expenditure?',
    answer: 'Full physical isolation and direct control of regulatory governance',
    distractors: [
      'Lower upfront hardware capital investment and elastic global pooling',
      'Elimination of all internal security staffing and OS patching duties',
      'Automatic transfer of classified data stewardship to external vendors',
    ],
    rationale: 'A private cloud provides dedicated single-tenant infrastructure, giving highly regulated organizations maximum control over physical isolation, custom compliance baselines, and hardware residency.',
    wrongReasons: [
      'Public clouds—not private clouds—deliver lower upfront capital expenditure and massive globally pooled elasticity through shared hyperscale economics.',
      'Operating a private cloud typically increases internal engineering, patching, and security staffing responsibilities compared to consuming managed public services.',
      'Classified data stewardship and legal accountability remain with the contracting enterprise rather than transferring to an external vendor.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A software team deploys a containerized REST service using a serverless Function-as-a-Service (FaaS) model. Which task remains squarely inside the tenant security responsibility boundary?',
    answer: 'Enforcing narrow workload IAM least privilege and validating event payloads',
    distractors: [
      'Updating host Linux kernel drivers on underlying physical servers',
      'Managing datacenter rack wiring and dual diesel backup generators',
      'Patching the provider managed execution runtime container engine',
    ],
    rationale: 'Even in highly abstracted FaaS deployments, the cloud customer remains responsible for application logic, event input sanitization, third-party package dependencies, data protection, and narrow per-function IAM roles.',
    wrongReasons: [
      'Host operating system kernels and physical hardware drivers underneath a serverless platform are fully managed and patched by the cloud provider.',
      'Physical facility power redundancy, rack cabling, and environmental cooling belong strictly to the cloud provider datacenter operations team.',
      'Maintaining and patching the managed serverless runtime engine and microVM host layer is performed by the cloud service provider.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'During an enterprise architecture review, a CISO evaluates an organization that consumes CRM from Cloud Provider A and ERP analytics from Cloud Provider B with no private datacenter integration. How should this topology be classified?',
    answer: 'Multi-cloud strategy rather than a hybrid cloud',
    distractors: [
      'Community cloud shared across regulated peers',
      'Hybrid cloud combining private and public tiers',
      'Hosted private cloud using dedicated colocation',
    ],
    rationale: 'Consuming services from two or more independent public cloud providers without integrating a private cloud represents a multi-cloud architecture rather than a NIST hybrid cloud.',
    wrongReasons: [
      'A community cloud serves a closed group of peer organizations sharing regulatory or mission objectives rather than one company using two commercial public providers.',
      'A hybrid cloud explicitly integrates distinct deployment models—such as an on-premises private cloud coupled with a public cloud—rather than two standalone public clouds.',
      'A hosted private cloud dedicates isolated single-tenant hardware to one enterprise inside a third-party facility rather than using multiple public SaaS vendors.',
    ],
  },

  // ==================== DOMAIN 1: TOPIC 1.2 — ISO/IEC 17789, Building Blocks, Portability & Lock-In (15 items) ====================
  {
    unit: 1, topicId: '1.2', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Under the ISO/IEC 17789 Cloud Computing Reference Architecture, which overarching party role encompasses cloud auditors, cloud service brokers, and cloud service developers?',
    answer: 'Cloud Service Partner (CSN)',
    distractors: [
      'Cloud Service Customer (CSC)',
      'Cloud Service Provider (CSP)',
      'Cloud Physical Carrier (CPC)',
    ],
    rationale: 'ISO/IEC 17789 organizes cloud ecosystem participants into three primary roles: Cloud Service Customer (CSC), Cloud Service Provider (CSP), and Cloud Service Partner (CSN), which includes auditors, brokers, and developers.',
    wrongReasons: [
      'The Cloud Service Customer role covers business users, tenant administrators, and application owners consuming cloud capabilities rather than independent third-party auditors.',
      'The Cloud Service Provider role represents the entity operating and delivering cloud infrastructure, platforms, or software rather than independent external brokers or assessors.',
      'Cloud Physical Carrier is not one of the three foundational party roles defined by the ISO/IEC 17789 reference architecture taxonomy.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'An enterprise packages its order-processing microservices as Open Container Initiative (OCI) images with standard PostgreSQL schemas so it can relocate workloads from Cloud A to Cloud B with minimal refactoring. Which architectural quality is being engineered?',
    answer: 'Workload and data portability',
    distractors: [
      'Cross-cloud runtime interoperability',
      'Physical datacenter fault tolerance',
      'Hardware-level multi-tenant isolation',
    ],
    rationale: 'Portability measures the ease with which applications, virtual images, and datasets can be migrated from one cloud environment to another with minimal rewriting or data transformation.',
    wrongReasons: [
      'Interoperability measures the ability of distinct cloud or on-premises systems to communicate and exchange data seamlessly in real time rather than relocating workloads.',
      'Physical fault tolerance addresses datacenter power and cooling continuity under component failures rather than migrating software containers across providers.',
      'Multi-tenant isolation separates competing tenant workloads on shared host hardware rather than enabling low-friction workload migration between clouds.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A global logistics enterprise integrates its on-premises identity directory with three separate SaaS applications using open SAML 2.0 and SCIM 2.0 interfaces so user attributes synchronize smoothly across vendors. Which design quality does this exemplify?',
    answer: 'System interoperability via vendor-neutral standards',
    distractors: [
      'Workload image portability across hypervisors',
      'Cryptographic data dispersion bit-splitting',
      'Physical storage media degaussing compliance',
    ],
    rationale: 'Interoperability is the capacity of heterogeneous cloud and on-premises components to interact, exchange information, and use exchanged data reliably through open, standardized protocols.',
    wrongReasons: [
      'Portability refers to moving entire applications or datasets out of one cloud platform and redeploying them on another rather than live cross-system protocol integration.',
      'Data dispersion slices encrypted payloads into distributed shards for confidentiality and durability rather than synchronizing identity attributes between applications.',
      'Physical media degaussing is an on-premises magnetic sanitization method unrelated to real-time enterprise protocol integration across SaaS applications.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A fintech firm discovers that migrating 400 TB of customer data away from its current cloud provider would require rewriting proprietary NoSQL queries and paying steep outbound bandwidth fees. Which strategic cloud risk has occurred?',
    answer: 'Vendor lock-in driven by closed-API dependencies',
    distractors: [
      'Vendor lock-out triggered by provider insolvency',
      'Multi-tenant hypervisor side-channel leakage',
      'Cross-border jurisdictional subpoena conflict',
    ],
    rationale: 'Vendor lock-in arises when proprietary APIs, non-standard data schemas, or prohibitive egress pricing make switching to an alternative provider technically or financially impractical.',
    wrongReasons: [
      'Vendor lock-out occurs when a provider abruptly shuts down, goes bankrupt, or suffers catastrophic failure preventing the customer from accessing its own data.',
      'Hypervisor side-channel leakage involves cross-tenant memory or CPU cache inference rather than commercial and technical migration barriers.',
      'Jurisdictional conflict stems from competing national privacy or lawful-access statutes rather than proprietary database queries and high egress charges.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A mid-size SaaS bookkeeping vendor suddenly ceases operations after bankruptcy, cutting off network access before tenants can export seven years of tax ledgers. Which cloud risk has materialized?',
    answer: 'Vendor lock-out preventing customer data recovery',
    distractors: [
      'Vendor lock-in caused by proprietary query syntax',
      'Configuration drift across autoscaling instances',
      'Shadow IT proliferation by unauthorized departments',
    ],
    rationale: 'Vendor lock-out occurs when a customer loses access to or cannot retrieve its own records because the cloud provider suffers insolvency, business termination, or catastrophic unrecoverable failure.',
    wrongReasons: [
      'Vendor lock-in refers to high switching costs while a provider remains operational rather than complete loss of data access caused by vendor bankruptcy.',
      'Configuration drift happens when live infrastructure diverges from approved baselines due to manual edits rather than provider financial collapse.',
      'Shadow IT describes unsanctioned cloud services adopted by employees outside security oversight rather than an approved vendor ceasing operations.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'Which combination of contractual and architectural controls most effectively mitigates Vendor Lock-Out risk for a regulated enterprise relying on a specialized niche SaaS provider?',
    answer: 'Data-return exit clauses, code/schema escrow, and independent encrypted backups',
    distractors: [
      'Purchasing higher-tier single-vendor compute reservations with long terms',
      'Disabling outbound API exports to keep all records inside one portal',
      'Migrating solely from standard SQL databases into proprietary vendor engines',
    ],
    rationale: 'Mitigating vendor lock-out requires explicit contractual exit/data-return obligations, escrow protections for critical schemas or software, and automated encrypted backups stored outside the primary vendor environment.',
    wrongReasons: [
      'Committing to longer multi-year reservations with a single vendor increases financial exposure without giving the enterprise independent recovery access if the vendor fails.',
      'Disabling outbound API exports removes the customer ability to pull periodic independent backups, making vendor insolvency even more catastrophic.',
      'Adopting proprietary vendor database engines deepens dependency and increases both switching cost and recovery complexity if the vendor collapses.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'In the ISO/IEC 17789 architectural stack, which layer hosts physical compute servers, storage arrays, network switches, and hypervisor virtualization abstractions?',
    answer: 'Resource Layer',
    distractors: [
      'User Presentation Layer',
      'External Access Layer',
      'Business Service Layer',
    ],
    rationale: 'The ISO/IEC 17789 Resource Layer comprises the physical hardware assets (servers, storage, networking) along with the virtualization and abstraction technologies that expose them as virtual resources.',
    wrongReasons: [
      'The User Layer encompasses client interfaces, portals, and administrative endpoints used by consumers rather than physical datacenter hardware and hypervisors.',
      'The Access Layer handles secure network connectivity, API gateways, and protocol mediation between users and cloud services rather than bare-metal compute pools.',
      'The Service Layer hosts cloud service orchestration and IaaS/PaaS/SaaS service implementations sitting above the underlying physical and virtualized Resource Layer.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What primary value does a Cloud Service Broker (CSB) deliver to an enterprise operating workloads across three distinct public cloud providers?',
    answer: 'Intermediation, aggregation, and arbitrage across multiple provider services',
    distractors: [
      'Replacing all customer data-protection statutory compliance obligations',
      'Operating bare-metal hypervisors inside customer headquarters closets',
      'Eliminating the need for TLS encryption across public internet links',
    ],
    rationale: 'A Cloud Service Broker acts as an intermediary delivering three core functions: intermediation (adding identity/security/billing value), aggregation (combining multiple services), and arbitrage (dynamically selecting the best provider).',
    wrongReasons: [
      'Using a broker adds management and integration capabilities but never transfers legal privacy or regulatory stewardship away from the cloud customer.',
      'Brokers sit logically between consumers and external cloud providers rather than installing bare-metal hypervisor racks inside corporate office closets.',
      'Brokering multi-cloud services relies heavily on encrypted transport channels and never removes the requirement for TLS protection across public networks.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'To maximize virtual machine image portability across diverse IaaS hypervisors without triggering lock-in, which portable packaging standard should a cloud engineering team adopt?',
    answer: 'Open Virtualization Format (OVF)',
    distractors: [
      'Proprietary hypervisor-specific snapshot chains',
      'Hardware-bound bare-metal BIOS firmware blobs',
      'Single-vendor closed serverless workflow schemas',
    ],
    rationale: 'Open Virtualization Format (OVF) is a DMTF open standard for packaging and distributing virtual appliances across heterogeneous hypervisors and cloud platforms cleanly.',
    wrongReasons: [
      'Proprietary snapshot chains depend on vendor-specific storage block layouts and cannot be imported natively into competing cloud hypervisors without conversion.',
      'Hardware-bound BIOS firmware images tie configurations directly to specific physical motherboards rather than abstracting portable virtual appliances.',
      'Closed serverless workflow schemas bind execution triggers and state handling to one vendor control plane, increasing rather than lowering lock-in.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Which foundational cloud architectural building block abstracts physical storage disks, compute CPUs, and network interfaces into programmable software-defined pools controlled via APIs?',
    answer: 'Virtualization and orchestration abstraction layer',
    distractors: [
      'Manual copper patch-panel cabling closets',
      'Static air-gapped magnetic tape libraries',
      'Standalone client-side desktop spreadsheets',
    ],
    rationale: 'Virtualization abstracts physical hardware into flexible virtual resources while the orchestration layer automates provisioning, scaling, and lifecycle control through programmable APIs.',
    wrongReasons: [
      'Manual copper patch panels require physical technician intervention for connectivity changes rather than programmable API-driven resource abstraction.',
      'Air-gapped magnetic tape libraries provide offline archival retention rather than dynamic software-defined compute and network orchestration.',
      'Desktop spreadsheets are client productivity tools that cannot abstract datacenter compute, storage, or virtual switching fabrics.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'A cloud architect compares adopting a managed proprietary serverless database against running standard PostgreSQL on managed Kubernetes. Which factor represents the central architectural trade-off?',
    answer: 'Balancing reduced operational overhead versus higher vendor lock-in risk',
    distractors: [
      'Trading away encryption at rest to gain relational SQL query syntax',
      'Exchanging physical datacenter Tier IV status for Tier I hosting',
      'Surrendering GDPR Data Controller status to the Kubernetes cluster',
    ],
    rationale: 'Higher-abstraction proprietary cloud services dramatically reduce operational maintenance effort, yet they simultaneously increase switching friction and vendor lock-in compared to portable open-source stacks.',
    wrongReasons: [
      'Both proprietary cloud databases and managed PostgreSQL support strong AES-256 encryption at rest, so encryption is not surrendered in either option.',
      'Selecting a proprietary database versus Kubernetes does not downgrade the underlying cloud provider physical datacenter redundancy tier.',
      'The enterprise remains the GDPR Data Controller regardless of whether customer records reside in a proprietary serverless store or PostgreSQL.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Within ISO/IEC 17789, which multi-layer cross-cutting function spans the User, Access, Service, and Resource layers to maintain confidentiality, integrity, and availability end to end?',
    answer: 'Security, privacy, and operational governance',
    distractors: [
      'Single-layer physical rack power distribution',
      'Client-only web browser cookie rendering',
      'End-user desktop printer spooler queuing',
    ],
    rationale: 'ISO/IEC 17789 explicitly models security, privacy, interoperability, portability, and operational management as cross-cutting functions spanning every architectural layer rather than isolated siloes.',
    wrongReasons: [
      'Physical rack power distribution operates strictly inside the physical facility substrate of the Resource Layer rather than spanning user and service layers.',
      'Browser cookie rendering occurs solely inside client presentation endpoints rather than serving as a cross-cutting architectural governance function.',
      'Local printer spooling is an endpoint peripheral function completely outside cloud reference architecture cross-cutting security controls.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An organization wants its external Hardware Security Module (HSM) to interoperate seamlessly with encryption key stores across three different cloud providers. Which vendor-neutral cryptographic key protocol supports this goal?',
    answer: 'Key Management Interoperability Protocol (KMIP)',
    distractors: [
      'Simple Mail Transfer Protocol (SMTP)',
      'Border Gateway Routing Protocol (BGP)',
      'Dynamic Host Configuration Protocol (DHCP)',
    ],
    rationale: 'KMIP is an OASIS open standard defining uniform wire communications between enterprise key management servers, HSMs, and heterogeneous cloud cryptographic clients.',
    wrongReasons: [
      'SMTP governs electronic mail transmission between mail relays and provides no cryptographic key lifecycle or HSM interoperability primitives.',
      'BGP exchanges autonomous network routing prefixes across internet and hybrid WAN links rather than managing cryptographic key objects.',
      'DHCP leases temporary IPv4/IPv6 network addresses to local hosts rather than brokering enterprise cryptographic key operations.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Why do high cloud data egress fees pose an indirect security and resilience risk in addition to a financial budget concern?',
    answer: 'They deter cross-provider backups and slow emergency migration during outages',
    distractors: [
      'They disable TLS 1.3 cipher negotiation on outbound HTTPS sockets',
      'They prevent customers from enabling MFA on management accounts',
      'They strip AES-256 encryption keys from stored object volumes',
    ],
    rationale: 'Steep outbound data transfer fees discourage enterprises from replicating backups to secondary clouds or executing timely exit plans, reinforcing vendor lock-in and amplifying lock-out exposure.',
    wrongReasons: [
      'Egress billing charges operate at the financial metering layer and do not alter transport-layer TLS 1.3 handshake negotiation or cipher selection.',
      'Outbound bandwidth pricing has no technical effect on enforcing phishing-resistant multi-factor authentication on administrative consoles.',
      'Billing models for network egress never remove or weaken AES-256 encryption applied to objects at rest inside cloud storage buckets.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'Before committing a regulated banking core to a single hyperscaler, which migration-readiness deliverable should the CCSP require during initial architecture approval?',
    answer: 'A tested exit plan covering data export formats, key portability, and target sizing',
    distractors: [
      'A verbal assurance from account sales staff that prices will remain flat',
      'A policy forbidding any use of open-source container orchestration tools',
      'A waiver eliminating all off-cloud disaster recovery replication copies',
    ],
    rationale: 'Proactive exit planning verified before migration ensures open export schemas, portable cryptographic keys (BYOK/KMIP), realistic egress timelines, and tested recovery paths onto an alternate platform.',
    wrongReasons: [
      'Informal verbal assurances from sales representatives carry no contractual enforceability and provide zero technical path for migrating regulated workloads.',
      'Banning open-source container orchestration removes one of the strongest workload portability controls and deepens proprietary dependency.',
      'Eliminating independent off-cloud backup copies magnifies vendor lock-out risk if the primary cloud provider experiences a prolonged outage or termination.',
    ],
  },

  // ==================== DOMAIN 1: TOPIC 1.3 — Cloud Data Lifecycle & Bit-Splitting / Dispersion (15 items) ====================
  {
    unit: 1, topicId: '1.3', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which ordered sequence accurately represents all six phases of the standard Cloud Data Lifecycle?',
    answer: 'Create, Store, Use, Share, Archive, and Destroy',
    distractors: [
      'Store, Classify, Encrypt, Backup, Audit, and Purge',
      'Ingest, Index, Query, Replicate, Compress, and Delete',
      'Create, Share, Destroy, Store, Archive, and Recover',
    ],
    rationale: 'The ISC2 CCSP Cloud Data Lifecycle progresses across six canonical phases—Create, Store, Use, Share, Archive, and Destroy—with iterative loops among Store, Use, and Share.',
    wrongReasons: [
      'Classify, Encrypt, Backup, and Audit describe specific security controls applied across lifecycle stages rather than the six canonical lifecycle phases themselves.',
      'Ingest, Index, Query, and Compress reflect database ETL pipeline operations rather than the overarching six-phase cloud information security lifecycle.',
      'Placing Destroy before Store and Archive violates logical data flow because sanitization concludes the lifecycle after archival retention ends.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'At which point in the Cloud Data Lifecycle should an organization apply automated data classification tags and ownership metadata to newly uploaded clinical files?',
    answer: 'Immediately upon creation or initial platform ingestion',
    distractors: [
      'Right before moving stale records into cold archive tiers',
      'During final cryptographic sanitization and disposal',
      'Only after external research partners request shared copies',
    ],
    rationale: 'Assigning classification labels and ownership metadata at the Create phase allows automated Store encryption, Use access policies, Share DLP rules, and Archive retention controls to engage consistently.',
    wrongReasons: [
      'Waiting until the Archive phase leaves sensitive clinical records unprotected by classification-driven encryption and DLP rules throughout active processing.',
      'Classifying records only during the Destroy phase provides zero confidentiality or access governance during storage, active use, and external sharing.',
      'Deferring classification until external sharing requests arrive misses unauthorized internal exposure and violates proactive lifecycle security design.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'In which phase of the Cloud Data Lifecycle is sensitive information typically most exposed to memory-scraping attacks because ciphertext must be decrypted for active computation?',
    answer: 'The Use phase during live CPU execution',
    distractors: [
      'The Archive phase inside immutable offline vaults',
      'The Store phase wrapped in AES-256 volume encryption',
      'The Destroy phase after cryptographic key erasure',
    ],
    rationale: 'During the Use phase, applications generally decrypt data into volatile RAM for processing, creating heightened exposure unless mitigated by confidential computing enclaves, least privilege, or masking.',
    wrongReasons: [
      'Data in the Archive phase remains encrypted at rest inside low-access immutable repositories rather than sitting decrypted in active CPU memory.',
      'Data in the Store phase is protected on disk by strong volume or object encryption keys and is not actively exposed as plaintext inside runtime memory.',
      'During the Destroy phase, crypto-shredding permanently eliminates decryption keys so residual storage blocks contain only unrecoverable ciphertext.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A cloud architect deploys a 5-of-8 Shamir bit-splitting data dispersion scheme across eight independent storage zones. What is the maximum number of storage zones that can fail simultaneously while still reconstructing the full dataset?',
    answer: '3 simultaneous storage zones',
    distractors: [
      '2 simultaneous storage zones',
      '4 simultaneous storage zones',
      '5 simultaneous storage zones',
    ],
    rationale: 'In a K-of-N (5-of-8) Shamir dispersion architecture, any 5 shards suffice to reconstruct the original data, meaning the storage cluster tolerates up to N - K = 8 - 5 = 3 simultaneous zone failures.',
    wrongReasons: [
      'Tolerating only 2 lost zones underestimates the fault tolerance of a 5-of-8 threshold scheme and corresponds instead to a 3-of-5 configuration.',
      'Losing 4 zones out of 8 leaves only 4 surviving shards, which falls strictly below the required reconstruction quorum of 5 shards.',
      'Losing 5 zones leaves only 3 surviving shards, making reconstruction mathematically impossible because 5 shards are required.',
    ],
    mathCheck: () => {
      if (shamirTolerance(8, 5).maxLostShares !== 3) throw new Error('Shamir 5-of-8 lost tolerance mismatch');
    },
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'In a 4-of-7 cryptographic bit-splitting (Shamir) dispersion deployment, how many shards can an adversary compromise and steal while still gaining zero intelligible plaintext information?',
    answer: 'Up to 3 compromised shards',
    distractors: [
      'Up to 4 compromised shards',
      'Up to 5 compromised shards',
      'Up to 1 compromised shard only',
    ],
    rationale: 'Shamir secret sharing provides information-theoretic security up to K - 1 shares; in a 4-of-7 scheme, compromising up to 4 - 1 = 3 shards yields zero recoverable plaintext.',
    wrongReasons: [
      'Compromising 4 shards meets the exact reconstruction threshold K = 4, allowing the adversary to reassemble the protected secret immediately.',
      'Compromising 5 shards exceeds the reconstruction threshold of 4, giving the attacker more than enough shares to reconstruct the data.',
      'Limiting confidentiality resistance to 1 shard understates a 4-of-7 threshold and matches a 2-of-3 quorum instead.',
    ],
    mathCheck: () => {
      if (shamirTolerance(7, 4).maxCompromisedWithoutLeak !== 3) throw new Error('Shamir 4-of-7 leak resistance mismatch');
    },
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An enterprise stores 100 TB of sensitive medical imagery using 8+4 erasure coding (8 data shards plus 4 parity shards) instead of standard 3x full mirroring. How much raw storage capacity does 8+4 erasure coding consume?',
    answer: '150 TB of raw storage (50% savings vs. 3x mirroring)',
    distractors: [
      '200 TB of raw storage (33% savings vs. 3x mirroring)',
      '300 TB of raw storage (identical to 3x mirroring)',
      '120 TB of raw storage (60% savings vs. 3x mirroring)',
    ],
    rationale: 'An 8+4 erasure coding layout carries a storage overhead multiplier of (8 + 4) / 8 = 1.5x, requiring 100 TB x 1.5 = 150 TB of raw capacity—half the 300 TB required by 3x mirroring while surviving 4 shard failures.',
    wrongReasons: [
      '200 TB corresponds to a 2.0x storage overhead multiplier (such as 2x mirroring or 4+4 coding) rather than the 1.5x ratio of 8+4 erasure coding.',
      '300 TB equals full triple replication (3.0x overhead), missing the core storage-efficiency benefit of Reed-Solomon erasure coding.',
      '120 TB reflects a 1.2x overhead ratio (such as 10+2 coding) rather than 12 total shards divided by 8 data shards.',
    ],
    mathCheck: () => {
      if (100 * (12 / 8) !== 150 || (300 - 150) / 300 !== 0.5) throw new Error('Erasure 8+4 math mismatch');
    },
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Why is physical degaussing or physical drive shredding impractical for fulfilling the Destroy phase of the Cloud Data Lifecycle inside a public multi-tenant IaaS environment?',
    answer: 'Underlying drives are shared across tenants and never physically accessible to customers',
    distractors: [
      'Modern solid-state drives do not support AES-256 encryption keys',
      'Public cloud providers prohibit deleting tenant objects before ten years',
      'Multi-tenant hypervisors automatically wipe all disks every midnight',
    ],
    rationale: 'In shared public clouds, customer blocks are striped across multi-tenant physical arrays owned by the provider; tenants cannot physically destroy drives and instead rely on cryptographic erasure (crypto-shredding).',
    wrongReasons: [
      'Enterprise solid-state drives fully support AES-256 hardware and software encryption, which is precisely what makes cryptographic erasure viable.',
      'Public cloud providers allow tenants to delete objects and destroy KMS keys according to customer retention schedules rather than enforcing a ten-year lock.',
      'Hypervisors preserve persistent tenant volumes across days and years rather than wiping storage arrays automatically every midnight.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A financial institution archives encrypted audit logs for seven years to meet statutory rules. Which operational oversight during the Archive phase most commonly renders seven-year backups unreadable during a later audit?',
    answer: 'Destroying archival encryption keys or relying on deprecated proprietary file formats',
    distractors: [
      'Enabling Write-Once-Read-Many (WORM) retention locks on archival buckets',
      'Replicating encrypted archive copies across two distinct geographic regions',
      'Storing cryptographic SHA-256 integrity hashes alongside archived bundles',
    ],
    rationale: 'Long-term cloud archiving requires preserving archival KMS decryption keys safely and storing records in durable open formats so regulators can decrypt and inspect files years later.',
    wrongReasons: [
      'WORM retention locks protect archived records from premature tampering or deletion rather than making properly keyed records unreadable.',
      'Geographic cross-region replication enhances long-term durability against catastrophic regional disasters without degrading archival file decryption or readability.',
      'Storing SHA-256 hashes enables future auditors to prove archive integrity rather than preventing file decryption or parsing.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'How does Cloud Data Dispersion (bit-splitting) simultaneously enhance both Confidentiality and Availability across distributed storage nodes?',
    answer: 'Shards reveal no plaintext individually while erasure parity survives node outages',
    distractors: [
      'Plaintext copies are broadcast unencrypted to every public edge POP',
      'Single centralized storage controllers hold all blocks without parity',
      'Dispersed files bypass authentication checks for faster read throughput',
    ],
    rationale: 'Bit-splitting encrypts and divides payloads into distributed erasure-coded shards so losing a subset of nodes preserves availability while stealing fewer than K shards preserves confidentiality.',
    wrongReasons: [
      'Broadcasting unencrypted plaintext copies across public edge nodes destroys data confidentiality completely rather than strengthening multi-node cloud data protection.',
      'Concentrating all blocks on a single controller without parity creates a single point of failure that harms availability.',
      'Data dispersion requires strict authentication and threshold cryptographic reconstruction of shards rather than bypassing enterprise access controls for speed.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'A cloud security auditor notes that customer PII loops repeatedly between analytics lakes, BI dashboards, and partner APIs before eventually retiring. What does this imply for Cloud Data Lifecycle control placement?',
    answer: 'Controls must enforce continuous policy across Store, Use, and Share cycles',
    distractors: [
      'Data moves strictly once in a single linear path from Create to Destroy',
      'Encryption is needed solely during Store and removed permanently during Share',
      'Classification tags expire automatically once data enters the Use phase',
    ],
    rationale: 'The Cloud Data Lifecycle is non-linear in daily operations: records continuously cycle among Store, Use, and Share, requiring persistent metadata labels, TLS/DLP/IRM enforcement, and access checks across every transition.',
    wrongReasons: [
      'Treating the lifecycle as a one-way waterfall overlooks repeated read, transformation, export, and re-storage cycles where shadow copies proliferate.',
      'External sharing requires strict transport encryption, API authorization, DLP, and IRM rather than stripping cryptographic protections.',
      'Classification metadata must persist throughout the entire lifecycle until final Destroy rather than expiring when processing begins.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An engineering lead proposes deleting a sensitive cloud object bucket via standard API `DELETE` calls without rotating or destroying the wrapping KMS key. What residual risk persists during the Destroy phase?',
    answer: 'Snapshots, replicas, or underlying storage blocks may still remain decryptable',
    distractors: [
      'The cloud provider physical datacenter loses utility power during deletion',
      'Standard API deletion also erases every offline archival tape copy',
      'All remaining buckets in the tenant account become publicly readable',
    ],
    rationale: 'Simple logical deletion unlinks object pointers but can leave decryptable copies inside snapshots, multi-region replicas, or unallocated blocks; crypto-shredding the dedicated wrapping key makes all copies irrecoverable.',
    wrongReasons: [
      'Issuing object deletion API commands operates logically in the storage control plane and has zero effect on datacenter power.',
      'Standard API deletion of a live bucket does not automatically purge independent volume snapshots or cross-account backup archives.',
      'Deleting objects inside one bucket does not alter IAM policies or public-access settings on unrelated tenant buckets.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which phase of the Cloud Data Lifecycle specifically introduces risks from third-party APIs, partner collaboration portals, and unauthorized external file forwarding?',
    answer: 'The Share phase',
    distractors: [
      'The Create phase',
      'The Archive phase',
      'The Destroy phase',
    ],
    rationale: 'The Share phase governs internal and external exchange of cloud records across users, partners, and APIs, requiring DLP inspection, IRM/DRM controls, and federated access boundaries.',
    wrongReasons: [
      'The Create phase covers initial data generation, import, and sensitivity labeling prior to external exchange with partners.',
      'The Archive phase focuses on long-term low-frequency retention, format longevity, and legal-hold preservation rather than active partner collaboration.',
      'The Destroy phase addresses permanent media sanitization and cryptographic key erasure once statutory business retention schedules expire.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A defense research consortium uses a 6-of-10 Shamir dispersion scheme for top-secret telemetry across ten geographically separated cloud vaults. How many vaults can be destroyed by regional disasters without losing data, and how many stolen shards still protect confidentiality?',
    answer: 'Tolerates 4 lost vaults and resists up to 5 stolen shards',
    distractors: [
      'Tolerates 6 lost vaults and resists up to 4 stolen shards',
      'Tolerates 5 lost vaults and resists up to 5 stolen shards',
      'Tolerates 3 lost vaults and resists up to 6 stolen shards',
    ],
    rationale: 'With N = 10 total shards and threshold K = 6, the deployment survives N - K = 4 simultaneous vault losses and leaks zero plaintext even if an attacker compromises K - 1 = 5 shards.',
    wrongReasons: [
      'Losing 6 vaults leaves only 4 surviving shards, which is insufficient to meet the 6-shard reconstruction quorum.',
      'Losing 5 vaults leaves only 5 surviving shards, falling one shard short of the 6-shard threshold needed to recover data.',
      'Stealing 6 shards satisfies the threshold K = 6 and allows full reconstruction, violating the confidentiality boundary.',
    ],
    mathCheck: () => {
      const r = shamirTolerance(10, 6);
      if (r.maxLostShares !== 4 || r.maxCompromisedWithoutLeak !== 5) throw new Error('Shamir 6-of-10 mismatch');
    },
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'What emerging hardware-backed technology specifically protects sensitive cloud workloads during the Use phase by encrypting CPU memory pages even against a compromised host hypervisor?',
    answer: 'Confidential computing via silicon Trusted Execution Environments (TEEs)',
    distractors: [
      'Perimeter Layer 4 stateless packet-filtering routers',
      'Offline cold archival object storage lifecycle policies',
      'Standard unencrypted swap partitions on local ephemeral disks',
    ],
    rationale: 'Confidential computing uses hardware-enforced Trusted Execution Environments (such as AMD SEV or Intel TDX/SGX) to isolate and encrypt data in RAM during active Use, shielding plaintext from hypervisor or host-admin inspection.',
    wrongReasons: [
      'Stateless Layer 4 routers filter IP addresses and TCP/UDP ports on the wire and cannot encrypt active CPU memory pages inside compute hosts.',
      'Cold archival lifecycle policies optimize storage tiers for inactive data at rest rather than protecting active RAM computation.',
      'Unencrypted swap partitions spill volatile memory pages onto local disks in plaintext, worsening rather than mitigating Use-phase exposure.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Why is data remanence a heightened concern in public cloud environments compared to dedicated single-tenant on-premises storage?',
    answer: 'Storage blocks and memory pages are dynamically reallocated to other tenants after release',
    distractors: [
      'Public cloud storage controllers refuse to support block-level encryption',
      'Tenant virtual disks remain permanently pinned to one physical sector forever',
      'Cloud providers publish raw unallocated drive sectors in public API logs',
    ],
    rationale: 'Because resource pooling reallocates freed RAM pages and disk blocks to subsequent tenants, robust zeroization by the hypervisor plus tenant-controlled encryption and crypto-shredding are essential to stop data remanence.',
    wrongReasons: [
      'Public cloud storage platforms natively support strong AES-256 block and object encryption across virtually all storage services.',
      'Dynamic multi-tenant pooling continuously migrates and reallocates storage blocks across tenants rather than pinning sectors permanently.',
      'Cloud providers do not publish raw storage sectors in API logs; remanence risk arises from unzeroized memory or block reallocation.',
    ],
  },

  // ==================== DOMAIN 1: TOPIC 1.4 — Encryption, KMS/HSM/BYOK/HYOK, Masking, Tokenization, Crypto-Shredding (15 items) ====================
  {
    unit: 1, topicId: '1.4', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'In cloud envelope encryption, how do a Data Encryption Key (DEK) and a Key Encryption Key (KEK) work together?',
    answer: 'The DEK encrypts bulk payloads while a KMS-protected KEK wraps the DEK',
    distractors: [
      'The KEK encrypts multi-terabyte files directly while the DEK signs TLS handshakes',
      'Both keys are stored unencrypted inside the same public object bucket header',
      'The DEK replaces TLS in transit while the KEK manages user SSO passwords',
    ],
    rationale: 'Envelope encryption achieves high throughput and centralized governance by encrypting bulk objects with fast symmetric DEKs and wrapping those DEKs under a KMS or HSM-resident KEK.',
    wrongReasons: [
      'Encrypting multi-terabyte files directly inside a remote KMS/HSM KEK creates severe network latency bottlenecks rather than local DEK performance.',
      'Storing raw keys unencrypted alongside ciphertext inside the same bucket violates cryptographic separation of duties and nullifies encryption.',
      'DEKs and KEKs govern data-at-rest envelope encryption rather than replacing transport-layer TLS or storing human single-sign-on passwords.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A sovereign European ministry requires that root encryption keys remain physically inside an on-premises FIPS 140-3 Level 3 HSM and never enter the cloud provider memory, accepting that native SaaS full-text search will stop working. Which key model fits?',
    answer: 'Hold Your Own Key (HYOK) with external HSM',
    distractors: [
      'Provider-managed default transparent encryption',
      'Bring Your Own Key (BYOK) imported into cloud KMS',
      'Unencrypted client-side plaintext storage buckets',
    ],
    rationale: 'Hold Your Own Key (HYOK) retains exclusive key custody inside an external customer-operated HSM outside the cloud provider boundary, maximizing legal sovereignty at the cost of reduced native SaaS indexing and analytics.',
    wrongReasons: [
      'Provider-managed default encryption generates and stores all keys inside the cloud provider infrastructure, failing strict external key custody rules.',
      'BYOK generates key material on-premises but still imports a copy into the cloud provider KMS/HSM for server-side cryptographic operations.',
      'Plaintext storage buckets provide zero cryptographic confidentiality protection and directly violate fundamental sovereign regulatory encryption mandates.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'How does Bring Your Own Key (BYOK) differ from default CSP-managed encryption in cloud key management?',
    answer: 'The customer generates key material externally and imports it into the cloud KMS/HSM',
    distractors: [
      'The customer disables server-side encryption across all cloud storage tiers',
      'The cloud provider ships physical HSM racks directly to employee homes',
      'Keys remain solely in browser cookies and never interact with cloud APIs',
    ],
    rationale: 'Under BYOK, the tenant creates high-entropy key material using its own trusted HSM, controls the key lifecycle and revocation, and securely imports the key into the cloud KMS/HSM for cloud-native service compatibility.',
    wrongReasons: [
      'BYOK strengthens customer control over server-side cloud encryption rather than disabling encryption across storage tiers.',
      'Cloud providers operate multi-tenant or dedicated HSMs inside secured datacenters rather than shipping hardware appliances to residential homes.',
      'Browser cookies cannot protect cloud storage encryption keys and play no role in BYOK key import workflows.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An e-commerce merchant wants to remove its cloud analytics warehouse and customer support portal from PCI-DSS cardholder data scope while still correlating repeat transactions across customers. Which control is best suited?',
    answer: 'Tokenization backed by an isolated payment vault',
    distractors: [
      'Reversible Base64 encoding of credit card digits',
      'Storing raw PAN strings inside TLS-encrypted logs',
      'Static XOR obfuscation with a hardcoded app string',
    ],
    rationale: 'Tokenization substitutes sensitive 16-digit PANs with random, non-mathematical tokens mapped inside a strictly segmented token vault, removing downstream analytics systems from PCI-DSS Cardholder Data Environment scope.',
    wrongReasons: [
      'Base64 is a trivial reversible encoding scheme rather than a security control and leaves raw cardholder numbers fully inside PCI-DSS scope.',
      'Writing raw PANs into cloud logs expands the PCI-DSS audit boundary into logging and SIEM infrastructure regardless of TLS transport.',
      'Hardcoded XOR obfuscation is trivially broken and does not meet PCI-DSS strong cryptography or scope-reduction standards.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A software QA team needs a realistic copy of the production SQL database inside a lower-trust staging cloud account to test quarterly billing code without exposing real customer SSNs. Which obfuscation technique should be applied during the database export?',
    answer: 'Static data masking overwriting sensitive fields in the clone',
    distractors: [
      'Dynamic data masking while copying live plaintext rows to staging',
      'Transport-layer TLS 1.3 encryption on staging HTTP endpoints',
      'Increasing KMS automatic key rotation frequency to weekly intervals',
    ],
    rationale: 'Static data masking permanently transforms and replaces sensitive values before writing the cloned database into non-production staging environments, ensuring real SSNs never exist inside lower-trust accounts.',
    wrongReasons: [
      'Dynamic masking leaves real plaintext SSNs stored inside the underlying staging database, exposing them to anyone with staging DBA or snapshot privileges.',
      'TLS 1.3 secures network transit between clients and staging servers but does not scrub real customer SSNs residing inside the staging database.',
      'Rotating encryption keys changes key versions without removing authentic customer SSNs from the non-production QA database clone.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Tier-1 call center agents query a live production cloud CRM screen and must view only the last four digits of each caller national ID, while fraud investigators viewing the exact same live table must see the full value. Which control accomplishes this?',
    answer: 'Dynamic data masking enforced by user role during retrieval',
    distractors: [
      'Static data masking permanently altering the production primary table',
      'Irreversible statistical anonymization of the production customer database',
      'Cryptographic erasure of the production database encryption key',
    ],
    rationale: 'Dynamic data masking evaluates the caller identity and role in real time, redacting sensitive characters in query output for Tier-1 agents while returning intact records to authorized fraud investigators without duplicating data.',
    wrongReasons: [
      'Static masking permanently destroys original values inside the target table, which would prevent authorized fraud investigators from seeing authentic records.',
      'Irreversible statistical anonymization permanently destroys original identifying attributes, breaking operational CRM customer lookups and authorized fraud verification workflows.',
      'Cryptographic erasure destroys decryption keys to sanitize retired datasets rather than delivering role-based live field redaction.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A European marketing analytics team replaces customer emails with HMAC-SHA256 pseudonyms while retaining the secret salt in a separate IAM-restricted vault so records can be linked back for opt-out requests. How does GDPR treat this dataset?',
    answer: 'Pseudonymized data that remains regulated personal data under GDPR',
    distractors: [
      'Fully anonymized data completely outside GDPR legal jurisdiction',
      'Public domain metadata exempt from breach notification mandates',
      'Cryptographically shredded data incapable of legal re-identification',
    ],
    rationale: 'Because the organization retains the key or mapping needed to re-identify individuals, the dataset is pseudonymized—not anonymized—and remains subject to GDPR breach reporting and data subject rights.',
    wrongReasons: [
      'True anonymization must irreversibly prevent re-identification by any party using reasonable means, which fails when a mapping table or secret salt is retained.',
      'Retaining re-identification capability keeps the dataset within regulated personal data scope rather than turning it into unregulated public metadata.',
      'Crypto-shredding requires permanently destroying the cryptographic keys so recovery is impossible, whereas here the salt is deliberately preserved.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which architectural rule prevents a single storage-bucket compromise from exposing both encrypted cloud objects and the cryptographic material required to decrypt them?',
    answer: 'Separating KMS key custody from protected object storage',
    distractors: [
      'Co-locating AES keys inside a hidden folder within the same bucket',
      'Using shorter 56-bit symmetric keys to minimize storage metadata',
      'Embedding decryption passphrases inside public GitHub README files',
    ],
    rationale: 'Separation of duties requires storing encryption keys inside an isolated KMS or HSM security boundary distinct from the cloud storage buckets, volumes, or databases holding the ciphertext.',
    wrongReasons: [
      'Placing keys inside a hidden folder within the same bucket lets any attacker who compromises bucket read permissions decrypt all data immediately.',
      '56-bit keys (such as legacy DES) are trivially brute-forced and catastrophically weaken cryptographic confidentiality rather than separating trust boundaries.',
      'Publishing decryption passphrases inside public GitHub repositories exposes sensitive credentials globally to automated internet credential harvesters within seconds.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A compliance policy mandates rotating symmetric Cloud KMS Key Encryption Keys (KEKs) every 90 days across a 360-day fiscal calendar. How many scheduled rotations occur per fiscal year, and how does rotation affect previously encrypted storage objects by default?',
    answer: '4 rotations per year; older objects remain under prior key versions until rewritten',
    distractors: [
      '12 rotations per year; older objects re-encrypt inline without rewriting',
      '2 rotations per year; older key versions purge right upon rotation',
      '4 rotations per year; older encrypted objects become permanently unreadable',
    ],
    rationale: 'Rotating every 90 days produces 360 / 90 = 4 rotations per year; KMS creates a new primary key version for newly encrypted data while keeping previous versions enabled to decrypt existing objects unless explicitly re-encrypted.',
    wrongReasons: [
      '12 rotations per year corresponds to a 30-day rotation cadence, and KMS key rotation does not instantaneously rewrite terabytes of existing cloud objects.',
      '2 rotations per year matches a 180-day cycle, and deleting previous key versions automatically upon rotation would cause immediate production data loss.',
      'Retaining prior key versions inside KMS keeps existing objects safely decryptable rather than rendering historical production records unreadable.',
    ],
    mathCheck: () => {
      if (360 / 90 !== 4) throw new Error('KMS 90d rotation cadence mismatch');
    },
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Which cryptographic property distinguishes FIPS 140-3 Level 3 Hardware Security Modules from Level 2 modules when securing cloud root keys?',
    answer: 'Physical tamper detection and active automatic key zeroization on intrusion',
    distractors: [
      'Simple role-based software login without tamper-evident coatings',
      'Plaintext export of private master keys over unencrypted HTTP APIs',
      'Software-only key storage inside shared general-purpose guest RAM',
    ],
    rationale: 'FIPS 140-3 Level 3 adds physical tamper detection and response circuitry that automatically zeroizes critical security parameters (keys) if the HSM enclosure is breached, exceeding Level 2 tamper-evident seals.',
    wrongReasons: [
      'Basic software authentication without tamper response falls below Level 3 physical security assurances and cannot protect against physical module probing.',
      'FIPS-validated HSMs strictly prohibit exporting raw private master keys in plaintext over unencrypted network channels.',
      'Software-only key storage inside general-purpose RAM corresponds to Level 1 assurance and lacks dedicated hardware tamper-zeroization shields.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A cloud architect compares symmetric AES-256-GCM against asymmetric RSA-3072 and ECC-256 for encrypting high-throughput storage volumes versus negotiating TLS keys. Which cryptographic mapping follows NIST SP 800-57 guidance?',
    answer: 'Use AES-256-GCM (32-byte key) for bulk data and ECC-256/RSA-3072 for key exchange',
    distractors: [
      'Use RSA-3072 directly to encrypt multi-terabyte object backups at wire speed',
      'Use SHA-256 one-way hashing to reversibly encrypt and decrypt database rows',
      'Use ECC-256 as a 256-bit symmetric block cipher for volume disk sectors',
    ],
    rationale: 'NIST SP 800-57 pairs fast symmetric authenticated encryption (AES-256-GCM, 32-byte key, 12-byte IV, 16-byte tag) for bulk payloads with asymmetric algorithms (ECC-256 offering 128-bit strength equivalent to RSA-3072) for key establishment and signatures.',
    wrongReasons: [
      'Asymmetric RSA operations are orders of magnitude slower than symmetric AES and are designed for key wrapping and digital signatures rather than bulk volume encryption.',
      'SHA-256 is a one-way cryptographic hash function for integrity verification and cannot be reversed to decrypt stored database rows.',
      'Elliptic Curve Cryptography is an asymmetric key-exchange and signature family rather than a symmetric block cipher for raw disk sectors.',
    ],
    mathCheck: () => {
      if (256 / 8 !== 32 || 256 / 2 !== 128) throw new Error('AES/ECC bit-strength mismatch');
    },
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which encryption mode ensures both confidentiality and built-in cryptographic authenticity/integrity for cloud data at rest and TLS 1.3 traffic?',
    answer: 'Authenticated AEAD cipher mode (AES-GCM)',
    distractors: [
      'Electronic Codebook mode (AES-ECB)',
      'Unauthenticated MD5 message checksum padding',
      'Plaintext Base64 MIME wire encoding',
    ],
    rationale: 'AES-GCM (Galois/Counter Mode) is an AEAD cipher mode delivering high-speed parallel encryption alongside a 128-bit authentication tag that detects ciphertext tampering.',
    wrongReasons: [
      'AES-ECB encrypts identical plaintext blocks into identical ciphertext blocks, leaking structural patterns and providing zero integrity protection.',
      'MD5 is a cryptographically broken hash algorithm vulnerable to practical collisions and provides neither encryption nor modern integrity assurance.',
      'Base64 MIME encoding formats binary bytes as printable ASCII characters without offering confidentiality or cryptographic authenticity.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'A SaaS customer needs to honor a GDPR Right-to-Erasure request for a former tenant whose records are spread across live clusters, automated multi-region snapshots, and cold backup archives. Which architecture makes deletion fast and verifiable?',
    answer: 'Per-tenant KMS wrapping keys enabling targeted crypto-shredding',
    distractors: [
      'Sharing one global static encryption key across all 5,000 SaaS tenants',
      'Manually mounting every offline snapshot to run disk overwrite utilities',
      'Converting all historical tenant backups into unencrypted CSV exports',
    ],
    rationale: 'Isolating each tenant data encryption keys beneath a dedicated per-tenant KEK lets the provider crypto-shred that single tenant wrapping key, instantaneously rendering all live and archived copies unrecoverable without disturbing other tenants.',
    wrongReasons: [
      'Sharing a single global encryption key across all tenants makes destroying one tenant key impossible without simultaneously destroying every other customer data.',
      'Mounting immutable historical archives and snapshots to overwrite individual rows breaks backup integrity, violates WORM locks, and does not scale.',
      'Exporting backups into unencrypted CSV files expands sensitive PII sprawl rather than executing verifiable erasure.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'How does Format-Preserving Encryption (FPE) differ technically from Tokenization when protecting 16-digit payment account numbers in legacy fixed-width cloud databases?',
    answer: 'FPE transforms digits mathematically via a secret key; tokenization uses a random lookup vault',
    distractors: [
      'FPE stores mappings in an unencrypted table; tokenization uses AES-ECB blocks',
      'FPE permanently destroys original values; tokenization is strictly irreversible',
      'Both approaches eliminate cryptographic key management and vault controls completely',
    ],
    rationale: 'Format-Preserving Encryption encrypts plaintext into ciphertext of identical length and character set using a cryptographic algorithm and key, whereas tokenization substitutes arbitrary non-mathematical random tokens mapped in a separate vault.',
    wrongReasons: [
      'Tokenization—not FPE—relies on a secured lookup vault mapping tokens to real values, while FPE uses vetted modes like FF1 rather than insecure ECB.',
      'Both FPE (with the decryption key) and tokenization (with vault authorization) are reversible for authorized payment settlement workflows.',
      'FPE demands rigorous KMS/HSM key lifecycle management, while tokenization requires hardening and isolating the central token vault.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Why does enforcing TLS 1.3 across cloud APIs improve both security posture and connection latency compared to legacy TLS 1.2?',
    answer: 'It mandates Perfect Forward Secrecy (ECDHE) and cuts full handshakes from 2-RTT to 1-RTT',
    distractors: [
      'It restores RC4 and SHA-1 legacy ciphers for older client compatibility',
      'It disables server X.509 certificate validation to speed up API gateways',
      'It encrypts data at rest on cloud block volumes without needing KMS',
    ],
    rationale: 'TLS 1.3 eliminates weak legacy ciphers (RSA static key exchange, RC4, CBC, SHA-1), mandates ephemeral forward-secret key exchange, and reduces full handshake latency by 50% from 2-RTT to 1-RTT.',
    wrongReasons: [
      'TLS 1.3 explicitly strips deprecated RC4, 3DES, and SHA-1 algorithms rather than preserving them for backward compatibility.',
      'Server X.509 certificate verification remains strictly mandatory in TLS 1.3 handshakes to prevent active adversary-in-the-middle server impersonation attacks.',
      'TLS 1.3 secures data in transit across network links and does not provide encryption at rest for persistent cloud storage volumes.',
    ],
    mathCheck: () => {
      if ((2 - 1) / 2 !== 0.5) throw new Error('TLS 1.3 RTT reduction mismatch');
    },
  },

  // ==================== DOMAIN 1: TOPIC 1.5 — Data Discovery, Classification, DLP, IRM/DRM, Retention & SIEM (15 items) ====================
  {
    unit: 1, topicId: '1.5', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which three primary technical methods do cloud Data Discovery engines use to locate sensitive records across structured databases and unstructured object storage?',
    answer: 'Label-based, metadata-based, and content-based inspection',
    distractors: [
      'BGP routing, DNS zone transfers, and ARP broadcast snooping',
      'Physical degaussing, drive pulverization, and incineration',
      'Load balancing, CDN edge caching, and TCP window scaling',
    ],
    rationale: 'Cloud data discovery identifies sensitive assets by reading explicit classification labels, inspecting file/schema metadata attributes, and scanning raw payloads via content-based regex, exact data match, or ML classifiers.',
    wrongReasons: [
      'BGP, DNS, and ARP are network routing and address-resolution protocols that cannot inventory or classify sensitive application data inside repositories.',
      'Degaussing, pulverization, and incineration are physical media destruction techniques applied at hardware retirement rather than data discovery methods.',
      'Load balancing, CDN caching, and TCP scaling optimize network performance and availability rather than locating regulated PII in storage.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A private-equity firm shares confidential acquisition spreadsheets with external legal counsel and must prevent printing, clipboard copying, and forwarding—and revoke access remotely if negotiations stall. Which control fulfills these requirements?',
    answer: 'Information Rights Management (IRM / E-DRM) embedded in the files',
    distractors: [
      'Perimeter network DLP blocking outbound SMTP email attachments',
      'Standard cloud object lifecycle transitions to archive tiers',
      'Perimeter Layer 4 stateful firewall ingress rules',
    ],
    rationale: 'Information Rights Management (IRM/E-DRM) binds persistent cryptographic usage policies, expiration timers, and remote revocation directly to the document so protection travels with the file after download.',
    wrongReasons: [
      'Perimeter network DLP only inspects traffic crossing corporate gateways and loses visibility once an authorized external partner downloads the file.',
      'Storage lifecycle rules optimize cold archival cost inside the firm cloud bucket and cannot govern print or copy rights on external counsel laptops.',
      'Layer 4 network firewalls filter IP addresses and ports at the network perimeter without enforcing document-level printing or forwarding restrictions.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'During a monthly audit of an API-integrated cloud DLP policy, analysts observe 180 True Positives, 20 False Positives, 20 False Negatives, and 1,980 True Negatives. What are the exact Precision, Recall, and False Positive Rate?',
    answer: 'Precision 90%, Recall 90%, and False Positive Rate 1%',
    distractors: [
      'Precision 80%, Recall 90%, and False Positive Rate 5%',
      'Precision 90%, Recall 75%, and False Positive Rate 2%',
      'Precision 95%, Recall 85%, and False Positive Rate 0.5%',
    ],
    rationale: 'Precision = TP / (TP + FP) = 180 / 200 = 90%; Recall = TP / (TP + FN) = 180 / 200 = 90%; and False Positive Rate = FP / (FP + TN) = 20 / 2,000 = 1%.',
    wrongReasons: [
      '80% precision and 5% FPR would require 45 false positives out of 225 alerts and roughly 100 false positives out of 2,000 benign events, contradicting the counts.',
      '75% recall would mean 60 missed leaks (FN = 60) rather than 20, and 2% FPR would correspond to 40 false positives out of 2,000 benign records.',
      '95% precision and 0.5% FPR would correspond to only 10 false positives rather than the 20 false positives recorded during the audit.',
    ],
    mathCheck: () => {
      const m = dlpMetrics(180, 20, 20, 1980);
      if (m.precisionPct !== 90 || m.recallPct !== 90 || m.fprPct !== 1) throw new Error('DLP metrics mismatch');
    },
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'An enterprise enforces a 90-day automated lifecycle deletion schedule on collaboration chat logs to minimize breach exposure, but receives a federal civil litigation subpoena covering the last 60 days. What action takes immediate precedence?',
    answer: 'Place a Legal Hold suspending automated deletion on covered records',
    distractors: [
      'Accelerate automated deletion to purge all logs before counsel reviews them',
      'Allow the 90-day lifecycle schedule to keep deleting logs as normally planned',
      'Convert all covered logs into anonymized aggregate counts before subpoena review',
    ],
    rationale: 'A formal Legal Hold immediately overrides routine data retention and automated disposal schedules to preserve responsive electronic evidence and prevent court sanctions for spoliation.',
    wrongReasons: [
      'Accelerating deletion after receiving a subpoena constitutes intentional spoliation of evidence and triggers severe civil and criminal court penalties.',
      'Letting routine automated purge jobs erase responsive records after notice of litigation still incurs spoliation liability for failing to suspend disposal.',
      'Altering or anonymizing responsive records destroys original evidentiary fidelity and violates preservation duties under civil discovery rules.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Why is strict Network Time Protocol (NTP) or Precision Time Protocol (PTP) synchronization mandatory across multi-region cloud workloads feeding a centralized SIEM?',
    answer: 'To maintain accurate event correlation and forensic timeline integrity',
    distractors: [
      'To increase symmetric AES-256 disk encryption block throughput',
      'To replace OAuth 2.0 bearer tokens during API authentication',
      'To compress raw VPC flow logs before archiving to object storage',
    ],
    rationale: 'Without synchronized UTC timestamps across regions and services, SIEM correlation rules misfire and forensic investigators cannot reconstruct accurate, court-admissible attack timelines.',
    wrongReasons: [
      'Symmetric block cipher speed depends on CPU AES-NI hardware acceleration rather than network clock synchronization.',
      'NTP synchronizes system clocks (which also assists token expiry validation) but never replaces OAuth 2.0 authorization tokens.',
      'Log compression reduces storage footprint using algorithms like gzip or zstd rather than adjusting timestamp synchronization.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A DLP deployment configured in network-only gateway mode fails to stop an insider from copying sensitive source code from an encrypted browser tab onto a personal USB flash drive. Which DLP component closes this blind spot?',
    answer: 'Endpoint DLP agent monitoring local clipboard, print, and USB use',
    distractors: [
      'Cloud storage-at-rest bucket scanning scheduled weekly',
      'DNS sinkhole filtering on outbound recursive resolvers',
      'Perimeter load balancer TLS offloading certificate updates',
    ],
    rationale: 'Endpoint DLP protects data in Use directly on the workstation, enforcing real-time blocks on clipboard copy, screen capture, local printing, and removable USB writes invisible to network gateways.',
    wrongReasons: [
      'Weekly cloud storage scanners inspect data at rest inside buckets and cannot intercept local workstation USB transfers happening in real time.',
      'DNS sinkholes block malicious domain resolution over the network rather than monitoring local physical USB storage ports.',
      'Load balancer certificate updates protect inbound HTTPS transit without inspecting user actions on local corporate laptops.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Why does retaining regulated customer records indefinitely ("keep everything forever") violate cloud data governance best practices?',
    answer: 'Over-retention expands breach blast radius, eDiscovery costs, and privacy liability',
    distractors: [
      'Cloud object storage buckets stop serving reads after 365 days of uptime',
      'Encryption algorithms quietly revert to plaintext after three calendar years',
      'Keeping records longer lowers regulatory fines during data breaches',
    ],
    rationale: 'Data minimization and defined retention schedules limit breach exposure, shrink expensive litigation eDiscovery scopes, and satisfy statutory privacy rules prohibiting retention beyond legitimate business purpose.',
    wrongReasons: [
      'Cloud object stores are engineered for multi-decade durability and do not fail automatically after one year of storage.',
      'Strong AES-256 ciphertext remains encrypted indefinitely unless keys are compromised; the problem is unnecessary legal and breach liability.',
      'Exposing stale, unnecessary customer records during a breach increases affected-subject counts and magnifies regulatory fines.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A security team tunes a cloud DLP detector to flag unauthorized credit card uploads. If overly broad 16-digit regex rules cause 40 False Positives alongside 60 True Positives (with 20 False Negatives and 360 True Negatives), what is the resulting Precision and operational consequence?',
    answer: '60% Precision causing alert fatigue and disrupted legitimate workflows',
    distractors: [
      '90% Precision with minimal operational disruption to staff',
      '75% Precision indicating zero missed sensitive file uploads',
      '10% Precision meaning every single upload is automatically deleted',
    ],
    rationale: 'Precision = TP / (TP + FP) = 60 / (60 + 40) = 60%, meaning 40% of triggered blocks are false alarms that create SOC alert fatigue and frustrate legitimate users unless refined with Luhn validation or exact data matching.',
    wrongReasons: [
      '90% precision would require only about 7 false positives alongside 60 true positives rather than the 40 false positives observed.',
      '75% equals Recall (60 / (60 + 20)) rather than Precision, and 20 false negatives explicitly show that 25% of actual leaks were missed.',
      '10% equals the False Positive Rate (40 / (40 + 360)) rather than Precision, and alerting does not imply deleting every uploaded file.',
    ],
    mathCheck: () => {
      const m = dlpMetrics(60, 40, 20, 360);
      if (m.precisionPct !== 60 || m.recallPct !== 75 || m.fprPct !== 10) throw new Error('DLP 60/40 mismatch');
    },
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'Why must centralized cloud SIEM log archives be streamed into a dedicated, separate security logging account protected with immutable Write-Once-Read-Many (WORM) retention?',
    answer: 'To stop attackers with compromised workload admin rights from tampering with logs',
    distractors: [
      'To enable application developers to edit historical log entries freely',
      'To eliminate the need for TLS encryption on log-forwarding pipelines',
      'To automatically patch guest operating system kernel CVEs nightly',
    ],
    rationale: 'Segregating SIEM logs into an independent security account with WORM immutability preserves non-repudiation and forensic auditability even if an adversary gains full administrative privileges in a production workload account.',
    wrongReasons: [
      'Audit logs must remain strictly append-only and tamper-evident; allowing developers to edit historical entries destroys forensic integrity.',
      'Cross-account log streaming still requires strong TLS encryption in transit to prevent interception or spoofing of telemetry.',
      'Immutable SIEM log storage preserves security evidence and provides visibility rather than applying OS kernel patches.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Which data classification benefit directly helps cloud security teams avoid both under-protecting regulated records and overspending on unnecessary controls for public marketing brochures?',
    answer: 'Aligning control strength and budget proportionally to asset sensitivity',
    distractors: [
      'Applying expensive HYOK external HSM hardware to every public web image',
      'Eliminating access control lists on internal confidential HR databases',
      'Replacing SIEM correlation rules with manual quarterly paper checklists',
    ],
    rationale: 'Effective data classification maps each dataset to proportionate technical and contractual controls, focusing high-cost protections (HYOK, IRM, strict DLP) on restricted assets while keeping public assets lightweight.',
    wrongReasons: [
      'Wrapping public marketing brochures in costly external HSM HYOK encryption wastes budget and degrades CDN caching unnecessarily.',
      'Data classification guides administrators to tighten least-privilege access control lists on confidential HR repositories rather than removing restrictions.',
      'Automated SIEM correlation leverages classification tags to prioritize high-severity alerts rather than reverting to paper checklists.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A hospital scans millions of unstructured clinical PDFs stored in cloud object buckets where users rarely add manual sensitivity tags. Which data discovery method is essential to detect unlabeled patient records?',
    answer: 'Content-based discovery using OCR, regex, and ML entity classifiers',
    distractors: [
      'Label-based discovery reading only user-applied bucket tags',
      'Basic filename extension checks filtering solely for `.txt` files',
      'Network port scanning across cloud VPC CIDR ranges',
    ],
    rationale: 'When files lack reliable user tags, content-based discovery (including optical character recognition for scanned PDFs, pattern matching, and ML entity recognition) inspects inside payloads to uncover hidden ePHI.',
    wrongReasons: [
      'Label-based discovery relies on existing metadata tags and completely misses unlabeled documents uploaded by clinical staff.',
      'Checking only `.txt` extensions ignores PDFs, DOCX files, and scanned images where unstructured clinical notes predominantly reside.',
      'Network port scanning discovers listening TCP/UDP services on virtual machines rather than sensitive text inside object storage PDFs.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What is a key operational challenge organizations must plan for when rolling out Information Rights Management (IRM) across heterogeneous mobile, partner, and multi-cloud environments?',
    answer: 'Cross-platform viewer compatibility, offline access handling, and automated key availability',
    distractors: [
      'Complete inability of IRM to enforce expiration dates on protected documents',
      'Elimination of TLS encryption requirements for all enterprise SaaS APIs',
      'Automatic physical destruction of external partner laptops upon file expiry',
    ],
    rationale: 'IRM adoption often encounters friction with non-standard third-party viewers, mobile/offline authentication handshakes, and enterprise rights-server availability, requiring careful interoperability planning.',
    wrongReasons: [
      'Time-based document expiration and remote revocation are core native capabilities of Information Rights Management platforms.',
      'IRM protects document usage rights at the file layer and never removes the need for TLS transport encryption on SaaS APIs.',
      'IRM revokes cryptographic decryption rights for expired files rather than physically damaging external recipient hardware.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'Why does a CCSP recommend capturing both Cloud Control-Plane (management API) logs and Cloud Data-Plane (object read/query) logs selectively in a SIEM?',
    answer: 'Control-plane logs catch IAM edits while selective data-plane logs track sensitive access',
    distractors: [
      'Control-plane logs already record every individual SQL row read by default',
      'Data-plane logging carries zero ingestion cost across petabyte analytics lakes',
      'SIEM platforms reject control-plane JSON events unless converted to Syslog UDP',
    ],
    rationale: 'Always-on control-plane logs reveal administrative changes (IAM edits, bucket policy exposure), while selective data-plane logs on high-classification buckets prove who read regulated PII without blowing up SIEM ingestion budgets.',
    wrongReasons: [
      'Control-plane audit logs track administrative API mutations (such as creating buckets or changing roles) rather than every individual object or SQL row read.',
      'Enabling high-volume data-plane logging across every non-sensitive petabyte bucket incurs substantial storage and SIEM ingestion costs.',
      'Modern cloud SIEMs natively ingest structured JSON API telemetry over TLS rather than requiring unencrypted legacy UDP Syslog.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'In an enterprise data governance program, who holds primary authority to assign the sensitivity classification level and approve business access rules for a specific cloud dataset?',
    answer: 'The designated Asset Owner',
    distractors: [
      'The Cloud Service Provider help desk',
      'The external network cabling contractor',
      'The database backup storage custodian alone',
    ],
    rationale: 'The Data Owner (typically a senior business leader) holds accountability for determining data classification, retention policies, and access authorization, while Data Custodians implement those technical controls.',
    wrongReasons: [
      'Cloud provider support staff operate underlying infrastructure and lack business authority to classify customer intellectual property or approve user access.',
      'External physical cabling contractors hold zero governance visibility into enterprise dataset classification or application-level business access authorization.',
      'A Data Custodian implements technical backups, encryption, and ACLs as directed by the Data Owner rather than unilaterally defining business classification.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'ccsp-p1-architecture-data-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Which DLP inspection technique significantly lowers false positives compared to generic regular expressions when detecting leaked customer records from a known HR database?',
    answer: 'Exact Data Match (EDM) fingerprinting against salted record hashes',
    distractors: [
      'Blocking every outbound file exceeding 100 kilobytes regardless of content',
      'Disabling TLS inspection on corporate egress web proxies',
      'Matching any 9-digit sequence without context or checksum validation',
    ],
    rationale: 'Exact Data Match (EDM) hashes authentic database columns (names paired with SSNs or account numbers) so DLP triggers strictly on genuine enterprise records rather than random numeric coincidences.',
    wrongReasons: [
      'Blocking files purely by size disrupts normal engineering and finance workflows while failing to stop small text exfiltrations.',
      'Disabling TLS proxy inspection blinds network DLP to encrypted HTTPS uploads rather than reducing false positives.',
      'Unvalidated 9-digit regex rules match phone numbers, order IDs, and timestamps constantly, dramatically inflating false positive rates.',
    ],
  },
  // ==================== DOMAIN 2: TOPIC 2.1 — Physical/Environmental Datacenter Security, Tiers I-IV & Hypervisors (15 items) ====================
  {
    unit: 2, topicId: '2.1', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'A cloud architect compares Uptime Institute datacenter tiers before hosting a global clearing platform. Which tier guarantees Concurrently Maintainable N+1 distribution paths (99.982% uptime) so scheduled maintenance runs without workload outages?',
    answer: 'Tier III rated facility',
    distractors: [
      'Tier I basic site infrastructure',
      'Tier II redundant component capacity',
      'Tier IV 2N fault-tolerant facility',
    ],
    rationale: 'Uptime Institute Tier III delivers Concurrently Maintainable infrastructure with dual active/passive power and cooling paths (99.982% availability, ~94.6 minutes or ~1.6 hours annual downtime), letting operators service components without shutdown.',
    wrongReasons: [
      'Tier I provides basic single-path non-redundant capacity (99.671%, ~28.8 hours annual downtime) requiring complete shutdown for routine facility maintenance.',
      'Tier II adds redundant N+1 capacity components (99.741%, ~22.7 hours annual downtime) yet still relies on a single power/cooling distribution path.',
      'Tier IV goes beyond planned concurrent maintainability to deliver 2N/2N+1 automatic fault tolerance (99.995%, ~26.3 minutes/year) against unplanned failures.',
    ],
    mathCheck: () => {
      if (annualDowntimeMinutes(99.982) !== 94.61) throw new Error('Tier III annual downtime mismatch');
    },
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Approximately how many minutes of annual downtime correspond to an Uptime Institute Tier IV datacenter (99.995% availability) compared to a Tier III facility (99.982% availability) over a 365-day year?',
    answer: '26.28 minutes for Tier IV versus 94.61 minutes for Tier III',
    distractors: [
      '52.56 minutes for Tier IV versus 525.60 minutes for Tier III',
      '5.26 minutes for Tier IV versus 262.80 minutes for Tier III',
      '94.61 minutes for Tier IV versus 1,361.30 minutes for Tier III',
    ],
    rationale: 'Across 525,600 minutes per year, Tier IV (0.005% unavail) permits 26.28 minutes (~0.4 hours) annually, whereas Tier III (0.018% unavail) permits 94.61 minutes (~1.6 hours)—a reduction of 68.33 minutes per year.',
    wrongReasons: [
      '52.56 minutes and 525.60 minutes correspond to generic 99.99% (four nines) and 99.9% (three nines) SLA figures rather than Uptime Tier IV and Tier III ratings.',
      '5.26 minutes and 262.80 minutes match 99.999% (five nines) and 99.95% availability levels rather than Uptime Institute Tier IV and Tier III benchmarks.',
      '94.61 minutes belongs to Tier III and 1,361.30 minutes belongs to Tier II (99.741%), shifting both tiers downward by one level.',
    ],
    mathCheck: () => {
      if (annualDowntimeMinutes(99.995) !== 26.28 || annualDowntimeMinutes(99.982) !== 94.61) {
        throw new Error('Tier IV vs Tier III downtime mismatch');
      }
    },
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Why do hyperscale public cloud providers standardize on Type 1 (bare-metal) hypervisors rather than Type 2 (hosted) hypervisors across multi-tenant compute clusters?',
    answer: 'Direct hardware execution shrinks attack surface and strengthens guest isolation',
    distractors: [
      'Type 1 hypervisors run inside desktop browsers without physical servers',
      'Type 2 hypervisors prohibit running Linux or Windows guest images',
      'Type 1 hypervisors eliminate all need for microcode or firmware patching',
    ],
    rationale: 'A Type 1 hypervisor executes directly atop physical server hardware without an underlying general-purpose host OS, reducing latency, minimizing vulnerabilities, and hardening multi-tenant isolation.',
    wrongReasons: [
      'Type 1 bare-metal hypervisors execute directly on physical datacenter servers rather than inside client desktop web browsers.',
      'Type 2 hosted hypervisors support Linux and Windows guests well for workstation labs, but their extra host OS layer adds overhead and attack surface unsuitable for public clouds.',
      'Even hardened Type 1 hypervisors still require disciplined firmware, CPU microcode, and hypervisor security patching against virtualization flaws.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A malicious tenant exploits a flaw in an emulated virtual NIC driver inside a guest virtual machine to execute arbitrary code inside the underlying hypervisor host and inspect neighboring tenant memory. What is this attack called?',
    answer: 'VM escape (isolation breakout)',
    distractors: [
      'VM sprawl from unapproved cloning',
      'Noisy neighbor bandwidth contention',
      'DNS cache poisoning at edge resolvers',
    ],
    rationale: 'VM escape occurs when an attacker breaks out of guest virtual machine isolation to compromise the underlying hypervisor, threatening confidentiality and integrity across every co-resident tenant.',
    wrongReasons: [
      'VM sprawl describes uncontrolled creation of unmanaged, unpatched virtual machines across an estate rather than an active breakout from guest to hypervisor.',
      'Noisy neighbor contention degrades availability through shared CPU or I/O exhaustion rather than granting arbitrary code execution inside the host hypervisor.',
      'DNS cache poisoning corrupts domain-name resolution records on resolvers rather than exploiting virtualized device drivers on a compute host.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A national healthcare regulator mandates that sensitive cryptographic workloads must never share physical CPU cores or L1/L2 caches with unrelated commercial cloud tenants due to speculative-execution side-channel concerns. Which cloud compute option meets this mandate?',
    answer: 'Single-tenant dedicated bare-metal hosts',
    distractors: [
      'Shared multi-tenant burstable micro instances',
      'Spot preemptible shared-host batch pools',
      'Public multi-tenant serverless function workers',
    ],
    rationale: 'Dedicated physical hosts reserve an entire bare-metal server exclusively for one customer account, eliminating co-resident cross-tenant CPU cache side-channel exposure while preserving cloud APIs.',
    wrongReasons: [
      'Shared burstable instances co-locate many unrelated tenants on identical physical CPU sockets, leaving speculative cache side-channel exposure unaddressed.',
      'Spot batch pools run on spare shared multi-tenant capacity and do not provide physical hardware isolation from other cloud customers.',
      'Standard public serverless workers multiplex short-lived functions across shared multi-tenant host fleets rather than dedicating physical servers.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Why must cloud datacenter HVAC engineers keep server-room relative humidity strictly inside ASHRAE recommended limits rather than letting air grow excessively dry or overly humid?',
    answer: 'Too dry triggers electrostatic discharge while excess moisture causes condensation corrosion',
    distractors: [
      'Dry air increases fiber-optic TLS latency while damp air speeds CPU clocks',
      'Low humidity disables biometric mantraps while high humidity improves cooling',
      'Humidity levels affect only office lobby comfort and never impact server racks',
    ],
    rationale: 'Maintaining balanced relative humidity (typically ~40–55% RH) prevents destructive electrostatic discharge (ESD) in overly dry air and prevents moisture condensation, electrical shorts, and circuit corrosion in damp air.',
    wrongReasons: [
      'Air humidity does not govern fiber-optic TLS protocol handshakes or safely overclock physical server processors.',
      'Biometric door access controls rely on power and sensors rather than air dryness, and excessive humidity risks damaging energized server electronics.',
      'Environmental HVAC humidity control directly protects datacenter hardware reliability and uptime rather than merely office comfort.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Which fire suppression architecture is preferred for energized cloud server halls to avoid catastrophic accidental water discharge while still protecting against electrical fires?',
    answer: 'Clean-agent gaseous or double-interlock pre-action dry-pipe systems',
    distractors: [
      'Pressurized wet-pipe overhead sprinkler mains above every rack',
      'Manual buckets of pressurized water staged beside power panels',
      'Halon 1301 ozone-depleting systems installed in new greenfield builds',
    ],
    rationale: 'Clean-agent gaseous suppression (such as FM-200/Novec 1230) or double-interlock pre-action dry-pipe systems extinguish Class C electrical fires safely without flooding live racks from accidental sprinkler bumps.',
    wrongReasons: [
      'Standard wet-pipe sprinklers hold pressurized water continuously overhead, creating high risk of catastrophic equipment destruction from accidental leaks or pipe breaks.',
      'Water conducts electricity and is unsafe for energized Class C datacenter electrical fires while failing automated 24/7 detection requirements.',
      'Halon 1301 production has been banned under the Montreal Protocol due to severe ozone depletion and is replaced by modern clean agents in new facilities.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'How does a hot-aisle/cold-aisle physical rack layout optimize environmental resilience inside hyperscale cloud datacenters?',
    answer: 'Servers draw chilled intake air from cold aisles and exhaust heat into contained hot aisles',
    distractors: [
      'Racks alternate front-to-back so each server inhales its neighbor hot exhaust',
      'Cold aisles house diesel generators while hot aisles house biometric mantraps',
      'Aisles isolate high-security tenants from low-security tenants logically on VLANs',
    ],
    rationale: 'Facing server fronts toward shared cold aisles and server rears toward contained hot aisles prevents hot exhaust air from recirculating into intakes, improving cooling efficiency and preventing thermal shutdowns.',
    wrongReasons: [
      'Arranging servers front-to-back feeds superheated exhaust directly into adjacent server intakes, causing overheating and premature hardware failure.',
      'Diesel generators and biometric mantraps sit in dedicated mechanical and perimeter entry zones rather than alternating server-hall aisles.',
      'Hot-aisle/cold-aisle containment is a physical thermal airflow design rather than a logical VLAN network segmentation control.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What physical entry control prevents tailgating or piggybacking by requiring one outer door to lock completely before an inner server-hall door unlocks after biometric verification?',
    answer: 'Interlocking airlock mantrap vestibule',
    distractors: [
      'Perimeter decorative chain-link fencing',
      'Unmonitored exterior magnetic stripe keypad',
      'Open-lobby visitor sign-in clipboard desk',
    ],
    rationale: 'A mantrap enforces single-person occupancy and dual-door interlocking combined with badge/biometric verification so an unauthorized individual cannot slip behind an authorized datacenter technician.',
    wrongReasons: [
      'Chain-link fencing marks outer property boundaries and deters casual trespassers but cannot enforce single-person biometric airlock entry into server halls.',
      'A standalone unmonitored keypad allows multiple people to walk through a held-open door behind a single PIN entry.',
      'A paper clipboard at an open lobby relies on honor-system logging and provides no physical barrier against tailgating.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Why does a cloud datacenter pair short-duration Uninterruptible Power Supplies (UPS) with on-site diesel generators fed by dual utility substations?',
    answer: 'UPS bridges immediate millisecond transfer gaps until diesel generators stabilize load',
    distractors: [
      'UPS batteries alone power hyperscale server halls continuously for 30 days',
      'Diesel generators spin up instantaneously in zero milliseconds without batteries',
      'Dual substations eliminate the need for any local backup power equipment',
    ],
    rationale: 'Online UPS battery banks absorb voltage sags and sustain clean power instantaneously during utility transfer while diesel generators start, synchronize frequency, and carry multi-day outage loads.',
    wrongReasons: [
      'Battery UPS arrays typically sustain full datacenter load for minutes rather than weeks, requiring fuel-supplied generators for extended outages.',
      'Mechanical diesel generators require several seconds to crank, reach rated RPM, and transfer load safely, which would drop servers without UPS bridging.',
      'Even dual utility substations can experience regional grid blackouts or storms, making local UPS plus generator reserves mandatory for Tier III/IV uptime.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'Why should hyperscale cloud datacenters avoid conspicuous corporate branding signs on exterior buildings and select locations away from major flight paths, floodplains, and active fault lines?',
    answer: 'To reduce targeted physical attack visibility and natural-disaster single points of failure',
    distractors: [
      'To hide facility addresses from external SOC 2 Type II independent auditors',
      'To prevent local fire departments from locating the building during emergencies',
      'To reduce fiber-optic BGP peering latency across submarine cable routes',
    ],
    rationale: 'Unmarked, low-profile siting combined with geological and floodplain risk screening minimizes both targeted physical intrusion/sabotage interest and catastrophic natural-disaster outages.',
    wrongReasons: [
      'Independent SOC 2 and ISO 27001 auditors receive full authorized site access under NDA to inspect physical controls directly.',
      'Datacenters coordinate closely with municipal emergency responders under confidential site plans rather than obstructing fire rescue.',
      'Unmarked exterior signage governs physical security obscurity and site resilience rather than modifying optical fiber propagation speed.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Over two years, an enterprise cloud account accumulates 420 untracked developer virtual machines—many stopped for months with obsolete OS kernels that periodically spin back up for ad-hoc testing. What risk is occurring?',
    answer: 'VM sprawl expanding unpatched attack surface and dormant drift',
    distractors: [
      'Hypervisor VM escape breaching neighboring commercial tenants',
      'Physical datacenter Tier I power path degradation',
      'Cryptographic bit-splitting threshold exhaustion',
    ],
    rationale: 'VM sprawl occurs when rapid self-service provisioning creates orphaned, untracked, and unpatched virtual machines that bypass vulnerability management and reintroduce old CVEs whenever powered on.',
    wrongReasons: [
      'VM escape is an active virtualization breakout exploit rather than operational accumulation of forgotten, unpatched customer instances.',
      'Dormant customer virtual machines do not alter the physical Uptime Institute power tier of the provider datacenter.',
      'Bit-splitting threshold exhaustion pertains to distributed erasure-coded storage shards rather than untracked virtual machine proliferation.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'How many minutes of annual downtime does a Tier I facility (99.671%) allow compared to a Tier II facility (99.741%) over a 365-day year?',
    answer: '1,729.22 minutes (~28.8 hours) vs. 1,361.30 minutes (~22.7 hours)',
    distractors: [
      '94.61 minutes (~1.6 hours) vs. 26.28 minutes (~0.4 hours)',
      '5,256.00 minutes (~87.6 hours) vs. 2,628.00 minutes (~43.8 hours)',
      '525.60 minutes (~8.8 hours) vs. 262.80 minutes (~4.4 hours)',
    ],
    rationale: 'Over 525,600 minutes/year, Tier I (0.329% unavail) yields 1,729.22 minutes (~28.8 hours), while Tier II (0.259% unavail) yields 1,361.30 minutes (~22.7 hours).',
    wrongReasons: [
      '94.61 minutes and 26.28 minutes correspond to Tier III (99.982%) and Tier IV (99.995%) rather than Tier I and Tier II facilities.',
      '5,256 minutes and 2,628 minutes match generic 99.0% and 99.5% uptime figures rather than Uptime Institute Tier I and Tier II benchmarks.',
      '525.60 minutes and 262.80 minutes represent 99.9% and 99.95% availability targets rather than Tier I and Tier II specifications.',
    ],
    mathCheck: () => {
      if (annualDowntimeMinutes(99.671) !== 1729.22 || annualDowntimeMinutes(99.741) !== 1361.3) {
        throw new Error('Tier I/II downtime mismatch');
      }
    },
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'How do modern public cloud providers defend against guest-to-guest speculative-execution CPU cache side-channel attacks (such as Spectre/Meltdown variants) on multi-tenant IaaS nodes?',
    answer: 'Hypervisor CPU microcode patches, core-scheduling isolation, and optional dedicated hosts',
    distractors: [
      'Disabling TLS 1.3 encryption across customer external load balancers',
      'Replacing all Type 1 bare-metal hypervisors with desktop Type 2 software',
      'Granting tenants direct physical USB access to flush server caches manually',
    ],
    rationale: 'Cloud providers mitigate cross-tenant CPU side channels via rapid silicon microcode updates, hypervisor core-scheduling/SMT isolation (preventing competing tenants on sibling hyperthreads), and single-tenant dedicated hosts.',
    wrongReasons: [
      'Disabling TLS 1.3 on external load balancers weakens transit security and has zero impact on physical CPU speculative-execution cache side channels.',
      'Replacing bare-metal Type 1 hypervisors with hosted Type 2 software weakens isolation and degrades multi-tenant cloud security.',
      'Physical datacenter hardware is strictly off-limits to public cloud tenants, and manual USB access would violate physical security boundaries.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'When a public cloud provider retires a failed physical enterprise SSD from a multi-tenant storage rack, which physical media disposal procedure is expected prior to hardware leaving the secured facility?',
    answer: 'Certified NIST SP 800-88 drive shredding or disintegration with audit logs',
    distractors: [
      'Selling wiped drives directly on public consumer auction websites',
      'Handing failed drives to visiting tenant executives during lobby tours',
      'Quick-formatting the partition header while leaving flash blocks intact',
    ],
    rationale: 'Hyperscalers destroy retired multi-tenant drives inside secured facilities using NIST SP 800-88 verified physical shredding, crushing, or disintegration documented in serialized chain-of-custody logs before recycling.',
    wrongReasons: [
      'Reselling retired multi-tenant storage drives on public auctions creates severe data remanence exposure across previous customer workloads.',
      'Failed multi-tenant arrays contain encrypted stripes from dozens of customers and cannot be handed to any single tenant.',
      'Quick-formatting a partition table leaves underlying flash NAND blocks recoverable and fails enterprise media sanitization standards.',
    ],
  },

  // ==================== DOMAIN 2: TOPIC 2.2 — Virtual Networking, SDN, Microsegmentation, Zero Trust & Mgmt Plane (15 items) ====================
  {
    unit: 2, topicId: '2.2', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'In Software-Defined Networking (SDN), which logical architectural separation allows cloud providers to program virtual routing, firewalls, and tenant isolation dynamically via APIs?',
    answer: 'Decoupling the centralized Control Plane from the distributed Data Plane',
    distractors: [
      'Merging physical switch ASICs permanently with guest browser cookies',
      'Replacing all Layer 3 IP routing tables with static flat ARP broadcasts',
      'Eliminating encrypted control links between SDN controllers and switches',
    ],
    rationale: 'SDN separates routing/policy decision intelligence (Control Plane) from high-speed packet forwarding (Data Plane), enabling programmable multi-tenant virtual networks managed through the Management Plane.',
    wrongReasons: [
      'Browser cookies execute in client web sessions and play no role in datacenter switch forwarding or SDN architecture.',
      'Flat broadcast ARP domains collapse scalability and break multi-tenant isolation rather than enabling software-defined virtual cloud networking.',
      'Securing SDN controller-to-switch control channels with strong mutual TLS is critical to stop attackers from injecting rogue flow rules.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Why is securing the Cloud Management Plane (web console, CLI, and orchestration REST APIs) typically considered even more critical than hardening an individual guest VM OS firewall?',
    answer: 'Management plane compromise lets an attacker reconfigure every VPC, IAM policy, and storage bucket',
    distractors: [
      'Management plane APIs carry customer bulk video streams directly in plaintext',
      'Guest VM operating systems automatically inherit zero-trust microsegmentation',
      'Cloud providers forbid applying multi-factor authentication on management consoles',
    ],
    rationale: 'Because the Management Plane orchestrates the entire cloud estate, compromised admin API credentials bypass guest-level host firewalls by directly altering security groups, exfiltrating snapshots, or deleting backups.',
    wrongReasons: [
      'Bulk application traffic travels across the Data Plane rather than the Management Plane, which handles infrastructure control calls over HTTPS.',
      'Guest operating systems do not automatically create microsegmentation unless architects explicitly configure network and workload policies.',
      'Cloud providers strongly recommend and support phishing-resistant FIDO2 MFA across all management-plane accounts and root logins.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Which foundational tenet defines NIST SP 800-207 Zero Trust Architecture for cloud and hybrid networks?',
    answer: 'Never grant implicit trust based on network location; verify every request explicitly',
    distractors: [
      'Trust all traffic automatically once a packet enters the corporate private VPC',
      'Replace encryption in transit with a single fortified perimeter firewall appliance',
      'Allow permanent standing root sessions for every internal engineering laptop',
    ],
    rationale: 'NIST SP 800-207 eliminates implicit trust zones—evaluating user identity, device health, workload credentials, and least-privilege context continuously before granting per-session resource access.',
    wrongReasons: [
      'Assuming hosts inside a private VPC or VPN are inherently trustworthy is the legacy castle-and-moat perimeter model that Zero Trust explicitly replaces.',
      'Zero Trust requires pervasive encryption in transit (such as mTLS) and granular workload verification rather than relying on one perimeter firewall.',
      'Permanent standing root sessions violate least privilege and Just-In-Time access principles central to Zero Trust.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'remember',
    prompt: 'In NIST SP 800-207 Zero Trust Architecture, which three logical components evaluate access decisions, establish session paths, and intercept actual traffic flows?',
    answer: 'Policy Engine, Policy Administrator, and Policy Enforcement Point',
    distractors: [
      'Data Owner, Data Custodian, and External Statutory Auditor',
      'Primary DNS Resolver, Edge CDN Node, and BGP Border Router',
      'Static Scanner, Dynamic Crawler, and Software Bill of Materials',
    ],
    rationale: 'Zero Trust separates the Control Plane—Policy Engine (makes grant/deny decisions) and Policy Administrator (signals path setup/teardown)—from the Data Plane Policy Enforcement Point (enforces connections).',
    wrongReasons: [
      'Data Owner, Data Custodian, and Auditor represent enterprise data governance roles rather than NIST SP 800-207 Zero Trust runtime architecture components.',
      'DNS resolvers, CDN caches, and BGP routers are general internet transport components rather than the Zero Trust PE/PA/PEP decision triad.',
      'Static scanners, dynamic crawlers, and SBOMs belong to DevSecOps application security testing rather than Zero Trust network enforcement.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An attacker breaches a public-facing web container inside a cloud VPC and attempts to scan and connect laterally to adjacent payroll microservices on the same subnet. Which control best neutralizes this east-west traversal?',
    answer: 'Workload microsegmentation with default-deny security groups and service-mesh mTLS',
    distractors: [
      'Adding a larger north-south perimeter NAT gateway at the VPC internet edge',
      'Expanding the subnet CIDR block from /24 to /20 for extra IP addresses',
      'Enabling public IPv4 addresses on all internal payroll backend databases',
    ],
    rationale: 'Microsegmentation wraps individual workloads in default-deny software-defined firewall rules and mutual TLS service-mesh policies, blocking unauthorized east-west lateral movement even inside the same subnet.',
    wrongReasons: [
      'North-south perimeter NAT gateways inspect traffic entering or leaving the internet edge and have zero visibility into east-west traffic between workloads inside the VPC.',
      'Expanding the CIDR range supplies additional IP addresses without restricting lateral network communication between compromised and sensitive containers.',
      'Assigning public IPv4 addresses to internal payroll databases drastically expands external exposure rather than containing lateral movement.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'A cloud operations team must eliminate direct public internet SSH (TCP/22) and RDP (TCP/3389) access to 80 private IaaS backend servers. Which traditional or modern pattern mediates administrative sessions securely?',
    answer: 'Hardened bastion host (jump box) or identity-aware zero-public-IP session proxy',
    distractors: [
      'Allowing TCP/22 from 0.0.0.0/0 paired with simple 8-character static passwords',
      'Forwarding RDP ports directly through an unauthenticated public load balancer',
      'Disabling host authentication so engineers connect faster during outages',
    ],
    rationale: 'Routing administrative access strictly through a hardened, MFA-protected, heavily logged bastion host—or an identity-aware session manager requiring zero public IPs—dramatically reduces exposed management ports.',
    wrongReasons: [
      'Exposing TCP/22 globally across the open internet with short static passwords invites automated brute-force server compromise within minutes.',
      'Exposing RDP directly via a public load balancer removes network isolation and exposes Windows authentication services to internet-wide exploitation.',
      'Disabling authentication during outages creates an open administrative backdoor rather than a controlled emergency access path.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'How do stateful cloud Security Groups differ from stateless Network Access Control Lists (NACLs) when configuring virtual cloud networks?',
    answer: 'Security groups track connection state for return traffic; NACLs check each direction separately',
    distractors: [
      'Security groups operate strictly on physical switches; NACLs run inside web browsers',
      'NACLs inspect encrypted Layer 7 HTTP payloads; security groups filter Layer 2 MACs',
      'Security groups support explicit DENY priority rules while NACLs permit allow rules',
    ],
    rationale: 'Stateful security groups attach to instances/ENIs and automatically allow return packets for permitted flows, whereas stateless subnet NACLs require explicit numbered inbound and outbound rules (including ephemeral return ports).',
    wrongReasons: [
      'Both cloud security groups and subnet NACLs are software-defined virtual network controls enforced inside the cloud SDN fabric rather than browsers.',
      'Both security groups and NACLs operate primarily at Layers 3 and 4 (IP, protocol, port) rather than deep Layer 7 HTTP WAF inspection.',
      'Standard AWS-style NACLs support explicit numbered ALLOW and DENY rules, whereas classic security groups are allow-only with an implicit deny.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'Why is virtual network VLAN hopping or VXLAN encapsulation tampering a critical concern inside multi-tenant SDN overlays, and how do cloud providers contain it?',
    answer: 'Guest VMs cannot forge overlay headers; the hypervisor switch tags packets securely',
    distractors: [
      'Tenants share one unsegmented Layer 2 broadcast domain for faster throughput',
      'Overlay headers are signed using plaintext customer email addresses',
      'Guest operating systems directly program the datacenter core BGP routers',
    ],
    rationale: 'In cloud SDN overlays (VXLAN/GENEVE), the trusted hypervisor virtual switch or smartNIC applies and strips tenant VNI encapsulation strictly outside the guest OS so compromised VMs cannot spoof another tenant virtual network.',
    wrongReasons: [
      'Public clouds strictly isolate each tenant virtual private cloud rather than placing competing customers onto one shared Layer 2 broadcast domain.',
      'SDN overlay separation enforces numeric virtual network identifiers and cryptographic host-to-host tunnels rather than plaintext email strings.',
      'Guest VMs are strictly isolated from core datacenter BGP routing tables to preserve multi-tenant network integrity.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A cloud engineering team connects an on-premises datacenter to a public cloud VPC over a dedicated private carrier fiber circuit (Direct Connect / ExpressRoute / Interconnect) and requires end-to-end cryptographic confidentiality over the wire. What must they verify?',
    answer: 'Layer IPSec VPN or MACsec encryption over the circuit because private fiber is not encrypted by default',
    distractors: [
      'Assume dedicated private fiber automatically applies IPSec tunnel encryption',
      'Route sensitive traffic unencrypted over public HTTP since fiber bypasses internet',
      'Disable TLS on internal databases because the carrier circuit is physically isolated',
    ],
    rationale: 'Dedicated private cloud interconnect circuits bypass the public internet for predictable latency and throughput, yet do NOT provide native end-to-end encryption unless MACsec, IPSec VPN over the circuit, or TLS is layered on top.',
    wrongReasons: [
      'Dedicated carrier circuits carry raw unencrypted frames across telecom facilities unless explicit MACsec or IPSec encryption is enabled.',
      'Bypassing the public internet does not protect against telecom facility interception, misrouted peering, or regulatory transit-encryption mandates.',
      'Zero Trust architecture and defense-in-depth require maintaining strong TLS transit encryption even across dedicated private telecom interconnect links.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Which telemetry stream provides Layer 3/4 visibility into accepted and rejected network flows (source/destination IP, ports, protocol, bytes) inside a software-defined cloud VPC without deploying guest agents?',
    answer: 'VPC Flow Logs',
    distractors: [
      'Application source code SAST reports',
      'Offline physical rack power meter charts',
      'SaaS marketing click-through analytics',
    ],
    rationale: 'VPC Flow Logs capture metadata for network traffic traversing virtual interfaces and subnets at the SDN layer, enabling SOC teams to spot port scans, C2 beaconing, and firewall misconfigurations without guest agents.',
    wrongReasons: [
      'SAST reports analyze first-party source code statically before deployment and provide zero visibility into live VPC network flows.',
      'Datacenter power meters monitor electrical load in kilowatts rather than capturing Layer 3/4 IP packet flow metadata.',
      'Marketing analytics track user web funnel clicks rather than accepted and rejected VPC network connections.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An enterprise wants private cloud compute instances with no public IP addresses to access managed cloud object storage and KMS APIs without traversing the public internet. Which virtual networking feature achieves this?',
    answer: 'Internal backbone service endpoints (PrivateLink / PGA)',
    distractors: [
      'Assigning static public IPv4 addresses to every database instance',
      'Opening outbound TCP/80 HTTP access across the open internet',
      'Disabling DNS resolution across all internal VPC subnets',
    ],
    rationale: 'Private service endpoints route API calls from private subnets directly onto the cloud provider internal backbone using private IP space, eliminating public internet exposure and reducing data exfiltration paths.',
    wrongReasons: [
      'Assigning public IPv4 addresses to private database instances increases external attack surface instead of keeping API traffic strictly private.',
      'Routing cloud API calls over unencrypted public HTTP violates transit security and traverses the open internet.',
      'Disabling internal DNS resolution breaks private endpoint service discovery rather than securing private API access.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'A security architect reviews a cloud network where VPC A is peered with VPC B, and VPC B is peered with VPC C. Developers in VPC A expect packets to reach databases in VPC C automatically through VPC B. Why does this fail?',
    answer: 'Standard cloud VPC peering is strictly non-transitive across chained hops',
    distractors: [
      'VPC peering forbids private RFC 1918 IPv4 address spaces',
      'Cloud SDN limits each account to a single VPC per region',
      'VPC peering encrypts packets only when traversing the public internet',
    ],
    rationale: 'Cloud VPC peering does not support transitive routing (A-to-B plus B-to-C does not connect A-to-C); connecting A to C requires either direct peering or a centralized transit hub / Transit Gateway.',
    wrongReasons: [
      'VPC peering specifically links non-overlapping private RFC 1918 CIDR blocks across VPCs rather than forbidding private IPv4 ranges.',
      'Cloud accounts routinely host dozens of VPCs across multiple regions connected via hub-and-spoke transit architectures.',
      'VPC peering routes privately over the cloud provider internal backbone rather than traversing the public internet.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Which defense primarily protects public-facing cloud web services against massive volumetric UDP floods and SYN floods before traffic saturates tenant virtual networks?',
    answer: 'Distributed edge DDoS absorption and scrubbing',
    distractors: [
      'Guest OS local host password complexity policies',
      'Encrypting block storage volumes with AES-256-GCM',
      'Increasing virtual machine swap file disk size',
    ],
    rationale: 'Edge DDoS protection absorbs and scrubs volumetric Layer 3/4 floods across globally distributed Anycast PoPs before malicious packets can exhaust tenant VPC links or backend compute.',
    wrongReasons: [
      'Guest password policies mitigate credential guessing and have zero effect on volumetric Layer 3/4 network floods.',
      'Disk encryption protects data at rest confidentiality and does not filter high-bandwidth SYN or UDP network floods.',
      'Increasing guest swap disk space cannot prevent network bandwidth saturation caused by distributed volumetric floods.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'How does deploying a service mesh (such as Istio or Linkerd) reinforce Zero Trust principles among dozens of Kubernetes microservices inside a cloud VPC?',
    answer: 'Sidecar proxies enforce automated mutual TLS (mTLS) identity and L7 authorization between pods',
    distractors: [
      'It disables TLS certificates between internal pods to lower CPU usage',
      'It grants every pod cluster-admin permissions inside the API server',
      'It routes all internal microservice calls out through public internet NAT gateways',
    ],
    rationale: 'A service mesh injects transparent sidecar proxies that issue short-lived workload X.509 identities (SPIFFE), encrypt all east-west calls with mutual TLS, and enforce granular Layer 7 service authorization policies.',
    wrongReasons: [
      'Service meshes strengthen internal encryption by automating mTLS everywhere rather than stripping TLS between microservices.',
      'Zero Trust enforces strict least-privilege identity per service rather than granting broad cluster-admin permissions to pods.',
      'Internal service-mesh traffic stays inside the private cluster network rather than detouring across public internet NAT gateways.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An enterprise exposes its cloud management plane to administrators globally. Which combination of controls best protects the management API against credential stuffing and hijacked admin tokens?',
    answer: 'Phishing-resistant FIDO2 MFA, conditional access, ephemeral credentials, and immutable API logs',
    distractors: [
      'Static non-expiring root API keys shared across the operations team email alias',
      'SMS-only one-time passcodes paired with unlimited anonymous API rate limits',
      'Allowing management console access over unencrypted HTTP from public airport Wi-Fi',
    ],
    rationale: 'Protecting the Tier-0 cloud management plane demands FIDO2/WebAuthn MFA, device/network conditional access, ephemeral role assumption (no static root keys), API throttling, and real-time SIEM alerting.',
    wrongReasons: [
      'Shared static root API keys destroy individual accountability and grant persistent full-estate takeover if leaked once.',
      'SMS passcodes remain vulnerable to SIM-swapping and phishing, and unlimited API rates invite automated brute-force abuse.',
      'Transmitting management logins over plaintext HTTP exposes administrative session credentials to passive interception on untrusted public Wi-Fi networks.',
    ],
  },

  // ==================== DOMAIN 2: TOPIC 2.3 — Cloud Storage Types, Ephemeral vs Persistent & Snapshot Hygiene (15 items) ====================
  {
    unit: 2, topicId: '2.3', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which cloud storage architecture exposes raw virtual disk volumes attached directly to an IaaS virtual machine to host the operating system boot partition and low-latency relational database files?',
    answer: 'Block (volume) storage',
    distractors: [
      'Flat REST-driven object storage',
      'Immutable edge CDN web cache',
      'Browser local session storage',
    ],
    rationale: 'Block/volume storage provides raw, low-latency, randomly addressable disk sectors formatted with a guest OS filesystem (ext4/NTFS), making it essential for VM boot disks and transactional databases.',
    wrongReasons: [
      'Object storage manages flat unstructured blobs via HTTPS REST APIs and cannot directly serve raw OS boot sectors or low-latency relational block I/O.',
      'CDN edge caches store static HTTP assets near end users to reduce latency rather than attaching as writable OS boot volumes.',
      'Browser session storage resides locally on end-user devices for web UI state rather than cloud virtual machine block storage.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Twenty Linux application servers running a legacy document-processing suite must concurrently mount and lock shared files inside a standard hierarchical POSIX directory tree. Which cloud storage type fits best?',
    answer: 'Managed network file system (NFS/SMB)',
    distractors: [
      'Single-attach raw block boot volume',
      'Flat key-value REST object bucket',
      'Local ephemeral instance NVMe scratch disk',
    ],
    rationale: 'Cloud file storage exposes shared POSIX (NFS) or Windows (SMB) network filesystems supporting concurrent multi-node mounts, directory hierarchies, and standard file locking.',
    wrongReasons: [
      'Standard block volumes typically attach to a single virtual machine at a time and lack native multi-host POSIX filesystem locking without specialized cluster filesystems.',
      'Object storage uses flat key-value namespaces accessed over HTTP APIs rather than native mountable POSIX directory locking.',
      'Local ephemeral NVMe disks reside physically inside one host server and cannot be mounted concurrently across twenty separate VMs.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A developer stores uncommitted customer order queues on a fast local NVMe instance-store disk attached to a cloud VM, and all queue records vanish permanently after a routine VM stop/start maintenance cycle. Why did this happen?',
    answer: 'Host-bound scratch media is ephemeral storage cleared on shutdown or termination',
    distractors: [
      'Persistent network block storage deletes all sectors on every OS reboot',
      'Enabling AES-256 encryption automatically wipes persistent disks weekly',
      'Object storage lifecycle rules purged the local VM RAM during reboot',
    ],
    rationale: 'Ephemeral storage (physically attached host NVMe/SSD) offers ultra-low latency for temporary scratch caches and swap files, yet its contents are lost permanently whenever the VM stops, terminates, or migrates hosts.',
    wrongReasons: [
      'Persistent network-attached block volumes survive VM stop/start cycles and host migrations cleanly without erasing stored files.',
      'Volume encryption secures data confidentiality at rest and never schedules automatic weekly deletion of persistent customer disks.',
      'Object storage lifecycle policies operate on cloud storage buckets and have no ability to wipe local VM instance-store scratch drives.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'After a privacy audit discovers unmasked customer SSNs on a production database volume, engineers delete the table immediately from the live database. Why might those SSNs still be exposed months later?',
    answer: 'Older point-in-time disk snapshots retain shadow copies of deleted records until purged',
    distractors: [
      'Deleting SQL rows copies those records directly into public DNS TXT records',
      'Live database deletions retroactively scrub every historical backup snapshot',
      'Cloud block storage converts deleted SQL tables into public web pages',
    ],
    rationale: 'Volume snapshots are immutable point-in-time copies; deleting records on the live disk never alters historical snapshots, creating shadow PII remanence unless snapshots are encrypted, restricted, and pruned on schedule.',
    wrongReasons: [
      'Database row deletions operate within the storage engine and never publish deleted fields into public DNS records.',
      'Snapshots are point-in-time backup copies specifically engineered not to change when live production disks are modified or deleted.',
      'Block storage volumes do not expose database tables as web pages simply because a SQL delete statement was executed.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'What remains the single most frequent cloud object-storage security failure responsible for massive public enterprise data leaks?',
    answer: 'Misconfigured public bucket policies or overly permissive access control lists',
    distractors: [
      'Brute-forcing 256-bit AES-GCM ciphertext directly over public HTTPS',
      'Physical theft of unmarked hyperscale datacenter storage blades',
      'Exhaustion of IPv6 address space inside provider backbone switches',
    ],
    rationale: 'Accidental public read/write bucket policies, legacy permissive ACLs, and missing account-wide Block Public Access guardrails drive the vast majority of cloud object-storage breaches.',
    wrongReasons: [
      'AES-256-GCM encryption is computationally infeasible to brute-force; attackers exploit exposed IAM and bucket permissions instead.',
      'Hyperscale datacenters maintain strict physical mantraps, guards, and encrypted arrays, making physical blade theft extremely rare compared to misconfigurations.',
      'Global IPv6 routing space availability has no technical relationship whatsoever to misconfigured public cloud object-storage data leaks.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Which organization-wide preventive guardrail stops developers from accidentally exposing sensitive cloud object buckets to anonymous internet users even if a misconfigured Terraform script tries to attach a public policy?',
    answer: 'Tenant-level Block Anonymous Access control',
    distractors: [
      'Relying on developers to inspect bucket URLs manually once per quarter',
      'Disabling server-side encryption so buckets scan faster',
      'Enabling anonymous write access so monitoring scripts can test reachability',
    ],
    rationale: 'Organization-level Block Public Access guardrails override bucket-level ACLs and resource policies preemptively, blocking public exposure before misconfigured IaC deployments can leak data.',
    wrongReasons: [
      'Quarterly manual URL checks leave newly exposed buckets open to automated internet scanners within seconds of deployment.',
      'Disabling encryption weakens data protection at rest and does nothing to prevent anonymous public bucket permissions.',
      'Enabling anonymous internet write permissions creates severe data tampering, ransomware overwrite, and unauthorized content hosting vulnerabilities inside enterprise buckets.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'How does Write-Once-Read-Many (WORM) Object Lock in Compliance Mode protect cloud backup buckets against ransomware adversaries who compromise tenant administrator credentials?',
    answer: 'Neither root users nor admins can delete or alter locked objects until retention expires',
    distractors: [
      'It prevents authorized auditors from reading archived backup files during retention',
      'It removes encryption from locked objects for public internet download',
      'It allows any IAM administrator to shorten compliance retention windows',
    ],
    rationale: 'WORM Object Lock in Compliance Mode enforces strict immutability at the provider storage layer—blocking overwrite or deletion by every principal, including the tenant root account, until the retention clock expires.',
    wrongReasons: [
      'WORM locks permit authorized read access for audits and disaster recovery while blocking modification or premature deletion.',
      'Object Lock governs immutability and retention rather than stripping encryption or making private buckets publicly readable.',
      'Compliance Mode explicitly forbids shortening retention periods or bypassing locks—unlike Governance Mode where privileged overrides may exist.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An engineer builds a custom VM machine image (AMI / golden image) from a staging server and shares it across business-unit cloud accounts. Which pre-packaging hygiene step is critical before capturing the image?',
    answer: 'Scrubbing SSH host keys, command histories, API tokens, and cached tenant data',
    distractors: [
      'Leaving production database credentials in `/etc/environment` for easy setup',
      'Sharing the unencrypted machine image globally with all public cloud users',
      'Disabling host OS firewall services permanently inside the base image',
    ],
    rationale: 'Golden images inherit every file present on the build volume; scrubbing temporary credentials, SSH private keys, shell histories, and test PII prevents spreading embedded secrets across every downstream VM.',
    wrongReasons: [
      'Baking static database credentials into shared VM images distributes high-privilege secrets to every user and account able to launch the image.',
      'Making internal custom machine images public lets external attackers launch clones and harvest proprietary code or embedded secrets.',
      'Disabling host firewalls violates CIS Benchmark hardening standards and weakens defense-in-depth on newly launched instances.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'Why does enabling Object Versioning on a cloud storage bucket—without pairing it with MFA Delete or WORM Object Lock—provide incomplete protection against a sophisticated ransomware actor?',
    answer: 'A compromised admin can still issue permanent version-ID deletions unless MFA or immutability locks block them',
    distractors: [
      'Object versioning disables AES-256 server-side encryption on previous versions',
      'Object versioning retains only one historical copy for a maximum of 24 hours',
      'Object versioning prevents authorized disaster recovery restores from reading older copies',
    ],
    rationale: 'Standard versioning stops accidental overwrites and simple deletes (which insert delete markers), yet an attacker with elevated storage IAM permissions can explicitly delete specific version IDs unless MFA Delete or WORM Object Lock blocks permanent erasure.',
    wrongReasons: [
      'Every stored version in a versioned bucket retains full KMS/AES-256 encryption at rest rather than dropping encryption on historical copies.',
      'Cloud object versioning preserves unlimited historical versions indefinitely until lifecycle rules or explicit version deletions prune them.',
      'Authorized recovery teams can cleanly restore prior object versions by version ID or remove delete markers during incident recovery.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Which storage access mechanism lets a cloud application grant an external business partner temporary, time-limited HTTPS download access to one specific private object without creating a permanent IAM user account?',
    answer: 'Pre-signed short-lived access URL',
    distractors: [
      'Making the entire private storage bucket publicly readable',
      'Emailing the enterprise root IAM secret access key to the partner',
      'Attaching a shared raw block volume over public internet iSCSI',
    ],
    rationale: 'Pre-signed URLs embed a cryptographic signature scoped to a single object, HTTP method, and short expiration window, enabling secure temporary partner downloads while keeping the bucket private.',
    wrongReasons: [
      'Making the entire bucket public exposes every confidential file stored inside it to anonymous internet crawlers.',
      'Sharing root IAM keys violates least privilege and hands full account takeover authority to an external recipient.',
      'Exposing raw iSCSI block volumes over the public internet breaks network isolation and exposes block sectors to interception.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A cloud platform uses incremental block volume snapshots where a 500 GB baseline snapshot is followed by four daily incremental delta snapshots of 25 GB each. How much total snapshot storage is billed, and what happens if the earliest baseline snapshot is deleted?',
    answer: '600 GB billed; cloud storage consolidates referenced blocks so later snapshots stay intact',
    distractors: [
      '2,500 GB billed; deleting the baseline corrupts all four later incremental snapshots',
      '500 GB billed; incremental delta blocks consume zero additional cloud storage',
      '100 GB billed; only the four daily deltas are ever retained by cloud providers',
    ],
    rationale: 'Incremental cloud snapshots store only changed blocks (500 + 4 x 25 = 600 GB), and deleting an older snapshot transparently transfers any still-referenced blocks to the next surviving snapshot so restores never break.',
    wrongReasons: [
      '2,500 GB assumes 5 full un-deduplicated 500 GB copies, and modern cloud snapshot chains preserve referenced blocks automatically when older snapshots expire.',
      '500 GB ignores the 100 GB of unique daily delta changes written across the four incremental snapshots.',
      '100 GB omits the 500 GB baseline blocks required to reconstruct unmodified portions of the volume.',
    ],
    mathCheck: () => {
      if (500 + (4 * 25) !== 600) throw new Error('Incremental snapshot storage mismatch');
    },
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Why should cloud architects enforce uniform bucket-level IAM access policies rather than mixing legacy per-object Access Control Lists (ACLs) on enterprise object stores?',
    answer: 'Uniform IAM streamlines auditing and eliminates conflicting per-file public ACL grants',
    distractors: [
      'Uniform IAM disables KMS customer-managed encryption keys across buckets',
      'Legacy per-object ACLs are mandatory to enable TLS 1.3 downloads',
      'Uniform IAM allows anonymous unauthenticated uploads by default',
    ],
    rationale: 'Disabling granular legacy ACLs in favor of uniform bucket-level IAM ensures a single authoritative policy model, preventing subtle object-level public grants from bypassing central security governance.',
    wrongReasons: [
      'Uniform bucket-level IAM integrates cleanly with Cloud KMS customer-managed encryption keys without weakening data-at-rest cryptographic protection.',
      'TLS transport encryption operates independently of whether authorization uses uniform IAM or legacy object ACLs.',
      'Uniform bucket-level IAM enforces explicit least-privilege role authorization and blocks anonymous uploads unless an administrator deliberately permits them.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'A compliance team discovers that an unencrypted legacy block volume snapshot must be encrypted before moving into a regulated production account. How is encryption applied to an existing unencrypted cloud snapshot?',
    answer: 'Copy the unencrypted snapshot to a new encrypted snapshot under a KMS key and delete the original',
    distractors: [
      'Flip an in-place boolean flag on the existing raw snapshot without copying blocks',
      'Rename the snapshot metadata tag to include the word Encrypted',
      'Attach the unencrypted snapshot directly to a public object bucket',
    ],
    rationale: 'Because cloud snapshots are immutable once created, encrypting an existing unencrypted snapshot requires creating an encrypted copy using a designated KMS key, verifying it, and deleting the original unencrypted snapshot.',
    wrongReasons: [
      'Immutable snapshots cannot be cryptographically re-encoded in-place simply by toggling a metadata flag; blocks must be copied through the KMS encryption pipeline.',
      'Changing a display tag or description does not encrypt underlying disk sectors and leaves raw data exposed.',
      'Moving an unencrypted snapshot to a public bucket compounds exposure rather than encrypting the volume image.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'What security risk arises if a cloud tenant relies solely on default storage-layer encryption for an object bucket containing highly regulated customer records without enforcing TLS in transit?',
    answer: 'Data remains vulnerable to passive sniffing or tampering across network links before reaching disk',
    distractors: [
      'Storage-layer encryption automatically fails if HTTP port 80 is ever used',
      'Encryption at rest protects network packets in transit across all WAN hops',
      'Object storage buckets refuse to store files larger than 1 megabyte without TLS',
    ],
    rationale: 'Encryption at rest protects stored media only after bytes arrive at the storage service; enforcing HTTPS/TLS 1.3 via bucket policies (rejecting plaintext HTTP) is essential to protect data in motion.',
    wrongReasons: [
      'Server-side encryption still encrypts bytes written to disk even if uploaded insecurely over HTTP, leaving the transit segment exposed.',
      'Encryption at rest does not wrap network packets traveling between clients and cloud API gateways.',
      'Enforcing mandatory HTTPS and TLS 1.3 in transit protects wire confidentiality and integrity rather than restricting maximum object upload sizes.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which enterprise storage security capability continuously monitors object buckets, block volumes, and snapshots across multi-account estates to flag public exposure, missing KMS encryption, or stale unattached volumes?',
    answer: 'Cloud Security Posture Management (CSPM)',
    distractors: [
      'Static Application Security Testing (SAST)',
      'Border Gateway Routing Protocol (BGP)',
      'Uninterruptible Power Supply (UPS)',
    ],
    rationale: 'CSPM continuously inspects cloud control-plane configurations against security benchmarks (CIS, NIST, PCI), detecting exposed buckets, unencrypted snapshots, and overly permissive storage IAM policies automatically.',
    wrongReasons: [
      'SAST inspects proprietary application source code before compilation rather than auditing live cloud storage and snapshot configurations.',
      'Border Gateway Protocol exchanges IP routing tables between autonomous internet systems rather than auditing cloud storage security posture.',
      'UPS systems supply backup datacenter battery power rather than scanning cloud accounts for storage misconfigurations.',
    ],
  },

  // ==================== DOMAIN 2: TOPIC 2.4 — Risk Assessment, Threat Modeling (STRIDE/PASTA/DREAD) & Supply-Chain (15 items) ====================
  {
    unit: 2, topicId: '2.4', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A cloud SaaS database is valued at $1,000,000, faces a 25% Exposure Factor (EF) from a ransomware event, and has an Annualized Rate of Occurrence (ARO) of 0.20 (once every 5 years). What are the exact SLE and ALE?',
    answer: 'SLE = $250,000 and ALE = $50,000 per year',
    distractors: [
      'SLE = $200,000 and ALE = $100,000 per year',
      'SLE = $500,000 and ALE = $125,000 per year',
      'SLE = $250,000 and ALE = $250,000 per year',
    ],
    rationale: 'Single Loss Expectancy (SLE) = Asset Value x Exposure Factor = $1,000,000 x 0.25 = $250,000; Annualized Loss Expectancy (ALE) = SLE x ARO = $250,000 x 0.20 = $50,000 per year.',
    wrongReasons: [
      'SLE = $200,000 multiplies by ARO (0.20) instead of EF (0.25), and ALE = $100,000 doubles the true annualized loss figure.',
      'Computing SLE = $500,000 incorrectly applies a 50% Exposure Factor against the $1M database instead of the stated 25% Exposure Factor.',
      'Setting ALE equal to SLE ($250,000) assumes the event happens once every single year (ARO = 1.0) rather than once every 5 years (ARO = 0.20).',
    ],
    mathCheck: () => {
      const r = quantitativeRiskAle(1000000, 0.25, 0.2);
      if (r.sle !== 250000 || r.ale !== 50000) throw new Error('SLE/ALE 1M mismatch');
    },
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An organization experiences an Annualized Loss Expectancy (ALE) of $300,000 on an exposed cloud API. Deploying a $80,000/year cloud security control reduces ALE to $60,000/year. What is the exact Return on Security Investment (ROSI)?',
    answer: '200% positive ROSI ($160,000 net annual benefit)',
    distractors: [
      '300% positive ROSI ($240,000 net annual benefit)',
      '50% positive ROSI ($40,000 net annual benefit)',
      '-20% negative ROSI ($16,000 net annual loss)',
    ],
    rationale: 'Risk reduction = $300,000 - $60,000 = $240,000; subtracting the $80,000 annual control cost leaves $160,000 net benefit, yielding ROSI = ($160,000 / $80,000) x 100% = 200%.',
    wrongReasons: [
      '300% forgets to subtract the $80,000 annual cost of the control from the numerator before dividing by control cost.',
      '50% understates the true risk reduction ($240,000) and corresponds to a much smaller ALE drop of $120,000.',
      'A negative ROSI occurs only when annual control cost exceeds annual risk reduction, whereas here $80,000 saves $240,000.',
    ],
    mathCheck: () => {
      if (rosiPercent(300000, 60000, 80000) !== 200) throw new Error('ROSI 200% mismatch');
    },
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'A vendor pitches a $100,000/year add-on cloud tool that reduces an existing $120,000 ALE down to $40,000/year, with no statutory compliance mandate requiring the tool. Based strictly on ROSI, what should the CCSP advise?',
    answer: 'Reject the tool because ROSI is -20% (cost exceeds risk reduction)',
    distractors: [
      'Approve the tool because ROSI is +80% net annual savings',
      'Approve the tool because any non-zero reduction in ALE justifies unlimited spend',
      'Reject the tool because ROSI is 0% break-even with zero risk drop',
    ],
    rationale: 'Annual risk reduction is $120,000 - $40,000 = $80,000, which is $20,000 LESS than the $100,000 annual control cost, producing ROSI = ((80,000 - 100,000) / 100,000) = -20%—violating cost-effective security economics.',
    wrongReasons: [
      '+80% confuses gross risk reduction ($80,000 / $100,000) with net Return on Security Investment after deducting the $100,000 control expense.',
      'Prudent security governance requires safeguards to be cost-effective relative to asset value and risk reduction unless mandated by law or life safety.',
      'The control reduces ALE by $80,000 rather than zero, and the resulting ROSI is -20% rather than 0% break-even.',
    ],
    mathCheck: () => {
      if (rosiPercent(120000, 40000, 100000) !== -20) throw new Error('ROSI -20% mismatch');
    },
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'In the STRIDE threat modeling mnemonic, which security property is directly undermined by a Tampering threat against a cloud configuration bucket?',
    answer: 'Integrity of stored data or settings',
    distractors: [
      'Availability of network bandwidth',
      'Authentication of user credentials',
      'Authorization of administrative roles',
    ],
    rationale: 'Each STRIDE threat maps to a core security property: Spoofing -> Authentication, Tampering -> Integrity, Repudiation -> Non-repudiation, Information Disclosure -> Confidentiality, Denial of Service -> Availability, Elevation of Privilege -> Authorization.',
    wrongReasons: [
      'Availability is targeted by Denial of Service (D) threats rather than unauthorized modification under Tampering.',
      'Authentication is targeted by Spoofing (S) threats where an attacker impersonates a legitimate user or service.',
      'Authorization is targeted by Elevation of Privilege (E) threats rather than data modification under Tampering.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'How does the PASTA (Process for Attack Simulation and Threat Analysis) threat modeling methodology differ from a quick developer-led STRIDE brainstorming session?',
    answer: 'PASTA runs a structured seven-stage risk-centric workflow tied to business objectives',
    distractors: [
      'PASTA replaces business impact analysis with a simple two-factor binary checklist',
      'PASTA focuses strictly on physical datacenter cooling without examining attack trees',
      'PASTA skips vulnerability correlation and applies solely after a confirmed breach',
    ],
    rationale: 'PASTA is an attacker-focused, risk-centric seven-stage framework starting with business objectives and compliance scope, decomposing technical architectures, analyzing threats/vulnerabilities, modeling attacks, and prioritizing business-aligned countermeasures.',
    wrongReasons: [
      'PASTA delivers a comprehensive seven-stage risk-centric threat methodology rather than reducing analysis to a lightweight two-factor binary checklist.',
      'PASTA actively constructs attack trees and exploit simulations against application and cloud architectures rather than focusing purely on HVAC.',
      'PASTA is performed proactively during design and architecture risk reviews rather than waiting until after an incident.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A cloud threat modeling team scores an unauthenticated API endpoint using DREAD: Damage = 8, Reproducibility = 7, Exploitability = 9, Affected Users = 6, Discoverability = 5. What is the composite DREAD average score?',
    answer: '7.0 out of 10',
    distractors: [
      '6.0 out of 10',
      '8.0 out of 10',
      '9.0 out of 10',
    ],
    rationale: 'DREAD computes the arithmetic mean of its five risk factors: (8 + 7 + 9 + 6 + 5) / 5 = 35 / 5 = 7.0 out of 10.',
    wrongReasons: [
      'An average score of 6.0 would require all five DREAD factor scores to sum to 30 rather than the observed total of 35.',
      'An average score of 8.0 would require a combined sum of 40 across all five DREAD factors rather than the observed total of 35.',
      '9.0 represents only the single Exploitability score rather than the mean of all five DREAD dimensions.',
    ],
    mathCheck: () => {
      if ((8 + 7 + 9 + 6 + 5) / 5 !== 7) throw new Error('DREAD average mismatch');
    },
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'An enterprise contracts with three separate SaaS vendors for HR, payroll, and expense management to diversify vendor risk—only to discover during an outage that all three SaaS vendors host their production stacks inside the exact same single public cloud region. What risk materialized?',
    answer: 'Fourth-party (subprocessor) concentration exposure',
    distractors: [
      'First-party internal developer configuration drift',
      'Endpoint USB physical data exfiltration',
      'Local workstation DNS cache poisoning',
    ],
    rationale: 'Fourth-party (Nth-party) concentration risk arises when multiple direct third-party SaaS suppliers silently depend on the same upstream IaaS/PaaS subprocessor, creating hidden correlated failure points.',
    wrongReasons: [
      'Internal configuration drift occurs inside customer-managed environments rather than hidden upstream IaaS dependencies behind SaaS vendors.',
      'Endpoint USB exfiltration is an insider or local workstation leakage vector unrelated to multi-SaaS hosting concentration.',
      'Local DNS poisoning affects individual host name resolution rather than systemic regional outages across three SaaS providers.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'When an enterprise purchases a cyber-liability insurance policy to offset financial losses from a potential cloud data breach, which of the four formal risk-treatment options is being exercised?',
    answer: 'Risk transference (risk sharing)',
    distractors: [
      'Risk avoidance by exiting cloud hosting',
      'Technical risk mitigation via encryption',
      'Unfunded risk acceptance with no coverage',
    ],
    rationale: 'Purchasing cyber insurance transfers a portion of the financial impact of a security incident to an insurer (noting that reputational damage and statutory legal accountability cannot be transferred).',
    wrongReasons: [
      'Risk avoidance eliminates exposure entirely by deciding not to pursue the cloud workload or business process.',
      'Risk mitigation implements technical or administrative preventive, detective, and corrective safeguards to reduce threat likelihood or business impact.',
      'Risk acceptance documents executive willingness to absorb potential incident losses internally without purchasing external cyber-liability insurance coverage.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What is Residual Risk in a cloud security risk assessment after an organization deploys MFA, microsegmentation, and KMS encryption across a workload?',
    answer: 'The remaining exposure that persists once planned controls are applied',
    distractors: [
      'The raw initial risk before any security controls exist',
      'Zero risk achieved once SOC 2 Type II certification is signed',
      'Only the financial cost of purchasing cloud firewall licenses',
    ],
    rationale: 'Inherent risk exists prior to controls; after safeguards are implemented, Residual Risk is the remaining exposure that management must formally accept (if within risk appetite) or further treat.',
    wrongReasons: [
      'The raw baseline risk prior to implementing controls is defined as Inherent Risk rather than Residual Risk.',
      'No operational cloud system ever reaches absolute zero risk, even after obtaining independent SOC 2 certification.',
      'Firewall licensing spend represents control cost (used in ROSI calculations) rather than remaining post-control exposure.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Which Cloud Security Alliance (CSA) assessment matrix lets cloud customers systematically evaluate a prospective SaaS vendor third-party and fourth-party controls against the Cloud Controls Matrix during procurement due diligence?',
    answer: 'Consensus Assessments Initiative Questionnaire (CAIQ)',
    distractors: [
      'Open Virtualization Format (OVF) image manifest',
      'Payment Card Industry PIN Transaction Standard',
      'Border Gateway Routing Prefix Filter Table',
    ],
    rationale: 'The CSA CAIQ provides standardized yes/no security assessment questions mapped directly to the Cloud Controls Matrix (CCM), allowing customers to benchmark CSP security transparency and subprocessor governance.',
    wrongReasons: [
      'OVF is a virtual machine packaging standard for workload portability rather than a cloud vendor risk-assessment questionnaire.',
      'PCI PIN standards govern physical payment terminal keypad hardware rather than general cloud provider procurement questionnaires.',
      'Border Gateway Protocol prefix filters control autonomous internet routing advertisements rather than evaluating cloud vendor security due diligence.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'In the STRIDE taxonomy, an attacker hijacks an overly broad cloud IAM role attached to a web server to read secret KMS keys and spin up unauthorized admin accounts. Which STRIDE threat category best classifies this action?',
    answer: 'Elevation of Privilege',
    distractors: [
      'Denial of Service',
      'Transaction Repudiation',
      'Physical Facility Tampering',
    ],
    rationale: 'Exploiting weak authorization boundaries or excessive IAM permissions to gain higher administrative capabilities directly exemplifies Elevation of Privilege within STRIDE.',
    wrongReasons: [
      'Denial of Service targets service availability through resource exhaustion rather than acquiring unauthorized administrative IAM rights.',
      'Repudiation involves denying responsibility for past actions due to missing audit trails rather than escalating privileges.',
      'Physical facility tampering refers to unauthorized alteration of physical hardware rather than logical cloud IAM privilege escalation.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Why must cloud vendor contracts include flow-down security and subprocessor notification clauses to control supply-chain risk?',
    answer: 'To ensure upstream fourth-party subprocessors uphold equivalent safeguard and breach-notice terms',
    distractors: [
      'To permit the primary SaaS vendor to swap hosting providers secretly without notice',
      'To waive the customer right to review annual independent audit reports',
      'To exempt subprocessors from encrypting regulated customer personal data',
    ],
    rationale: 'Flow-down clauses legally bind downstream subprocessors to the same confidentiality, encryption, audit, and timely breach-notification obligations agreed to by the direct cloud provider.',
    wrongReasons: [
      'Subprocessor notification clauses specifically require advance notice and objection rights before a vendor introduces new upstream hosting providers.',
      'Mature cloud supply-chain contracts reinforce rather than waive the customer contractual right to inspect annual independent assurance reports covering subprocessors.',
      'Flow-down obligations mandate equivalent encryption and privacy safeguards across every subprocessor rather than granting exemptions.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'When does a cloud risk management team typically prefer Qualitative risk analysis over full Quantitative (SLE/ALE) valuation?',
    answer: 'When rapid triage is needed or exact dollar values and ARO rates are unavailable',
    distractors: [
      'When exact monetary ROSI percentages are mandated for a capital budget board',
      'When zero human judgment or domain expertise is permitted in risk scoring',
      'When every threat already has precise actuarial loss-history spreadsheets',
    ],
    rationale: 'Qualitative analysis uses ordinal scales (High/Medium/Low) and expert workshops to prioritize emerging cloud threats quickly when precise historical ARO frequencies or exact intangible brand-damage dollars do not exist.',
    wrongReasons: [
      'Computing exact monetary ROSI percentages for financial approval requires quantitative dollar inputs (AV, EF, ARO, Control Cost).',
      'Qualitative risk assessment explicitly relies on structured domain-expert judgment and stakeholder workshops rather than eliminating human evaluation.',
      'When reliable historical actuarial loss data already exists, quantitative SLE and ALE financial calculations provide superior objective precision.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A software supply-chain compromise injects malicious code into a widely used third-party monitoring agent installed across cloud VMs. Which control minimizes blast radius if a vendor agent is trojanized?',
    answer: 'Least-privilege agent IAM scoping, outbound egress allowlisting, and cryptographic package verification',
    distractors: [
      'Granting every third-party monitoring agent permanent organization-wide root rights',
      'Allowing monitoring agents unrestricted outbound connectivity to arbitrary internet IPs',
      'Disabling integrity hash checks on automated agent updates to speed deployment',
    ],
    rationale: 'Constraining vendor agents to read-only least-privilege telemetry IAM roles, restricting outbound egress to verified vendor endpoints, and verifying signed package hashes contains third-party supply-chain compromises.',
    wrongReasons: [
      'Granting organization-wide root rights turns a single compromised monitoring vendor into an instant full-cloud estate takeover.',
      'Unrestricted outbound egress allows trojanized agents to exfiltrate stolen data and establish arbitrary C2 channels freely.',
      'Disabling cryptographic hash and signature checks permits trojanized vendor binary updates to deploy silently across the entire cloud VM fleet.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'A risk owner decides NOT to migrate a highly sensitive weapons-telemetry workload to a public multi-tenant cloud after determining that no available control lowers residual risk within executive risk appetite. Which risk treatment decision was taken?',
    answer: 'Risk avoidance',
    distractors: [
      'Risk transference',
      'Risk acceptance',
      'Risk mitigation',
    ],
    rationale: 'Risk avoidance eliminates exposure entirely by choosing not to engage in or proceed with the risky activity (here declining public cloud migration for that workload).',
    wrongReasons: [
      'Risk transference shifts financial loss impact to a third party such as an insurer while still proceeding with the activity.',
      'Risk acceptance proceeds with the activity and absorbs the residual risk internally rather than declining the migration.',
      'Risk mitigation deploys additional safeguards to reduce risk to an acceptable level while still executing the migration.',
    ],
  },

  // ==================== DOMAIN 2: TOPIC 2.5 — Cloud BCDR, Multi-Region Failover, RTO/RPO, Immutability & Testing (15 items) ====================
  {
    unit: 2, topicId: '2.5', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A cloud banking application has a Maximum Tolerable Downtime (MTD) of 6 hours, and business transaction reconciliation requires a Work Recovery Time (WRT) of 2 hours. What is the maximum allowable Recovery Time Objective (RTO) for IT infrastructure restoration?',
    answer: '4 hours maximum (RTO + WRT <= MTD)',
    distractors: [
      '6 hours maximum (RTO equals full MTD)',
      '8 hours maximum (RTO equals MTD plus WRT)',
      '2 hours maximum (RTO must always equal WRT)',
    ],
    rationale: 'Because business operations cannot resume until both IT systems recover (RTO) and data/business workflows verify (WRT), the strict BCDR invariant RTO + WRT <= MTD limits RTO to 6 - 2 = 4 hours maximum.',
    wrongReasons: [
      'Setting RTO equal to the full 6-hour MTD leaves zero time for the 2-hour Work Recovery Time, pushing total outage to 8 hours and breaching MTD.',
      'Adding MTD + WRT = 8 hours exceeds the 6-hour maximum survival threshold by 2 full hours.',
      'RTO does not have to equal WRT; RTO can be any duration up to MTD minus WRT (4 hours in this scenario).',
    ],
    mathCheck: () => {
      if (!bcdrMeetsMtd(4, 2, 6) || bcdrMeetsMtd(5, 2, 6)) throw new Error('BCDR RTO+WRT<=MTD mismatch');
    },
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A high-volume payment microservice commits 250 transactions per minute and relies on asynchronous cross-region database replication carrying a 5-minute Recovery Point Objective (RPO). What is the maximum number of committed transactions that could be lost during a sudden primary-region outage?',
    answer: 'Up to 1,250 committed transactions',
    distractors: [
      'Up to 250 committed transactions',
      'Up to 50 committed transactions',
      'Zero transactions because asynchronous replication guarantees RPO=0',
    ],
    rationale: 'RPO quantifies the maximum acceptable data-loss window; at 250 transactions per minute across a 5-minute asynchronous replication lag, up to 250 x 5 = 1,250 transactions may be lost.',
    wrongReasons: [
      '250 transactions equals only 1 minute of transaction throughput rather than the full 5-minute RPO window.',
      '50 transactions divides throughput by RPO (250 / 5) instead of multiplying transactions per minute by minutes of data-loss window.',
      'Only synchronous replication guarantees RPO = 0; asynchronous cross-region replication inherently carries a non-zero replication lag.',
    ],
    mathCheck: () => {
      if (rpoMaxTransactionsLost(5, 250) !== 1250) throw new Error('RPO tx loss mismatch');
    },
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An active-active stateless cloud API runs in parallel across two completely independent cloud regions, each offering a 99.5% availability SLA. What is the composite parallel availability across both regions?',
    answer: '99.9975% composite availability',
    distractors: [
      '99.0025% composite availability',
      '99.5000% unchanged availability',
      '99.9900% composite availability',
    ],
    rationale: 'Parallel independent regions fail simultaneously only when BOTH fail: A_parallel = 1 - (1 - 0.995)(1 - 0.995) = 1 - (0.005 x 0.005) = 1 - 0.000025 = 99.9975%.',
    wrongReasons: [
      '99.0025% multiplies the two availabilities in series (0.995 x 0.995), which describes a serial chain rather than parallel active-active failover.',
      'Claiming 99.5000% completely ignores the substantial mathematical availability gain delivered by running parallel failover across two independent regions.',
      '99.9900% corresponds to two parallel 99.0% regions (1 - 0.01 x 0.01) rather than two parallel 99.5% regions.',
    ],
    mathCheck: () => {
      if (parallelCompositeAvailability([99.5, 99.5]) !== 99.9975) throw new Error('Parallel 99.5 SLA mismatch');
    },
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A cloud checkout workflow depends serially on two mandatory single-region services—an API Gateway (99.9% SLA) and a payment database (99.9% SLA)—with no failover fallback. What is the composite serial availability of the checkout workflow?',
    answer: '99.8001% composite availability',
    distractors: [
      '99.9999% composite availability',
      '99.9000% composite availability',
      '99.9500% composite availability',
    ],
    rationale: 'Serial dependencies reduce overall reliability because both must succeed simultaneously: A_serial = 0.999 x 0.999 = 0.998001 = 99.8001%.',
    wrongReasons: [
      '99.9999% applies the parallel redundancy formula (1 - 0.001 x 0.001) instead of multiplying serial single-point-of-failure dependencies.',
      'Claiming 99.9000% mistakenly assumes that chaining a second 99.9% single-point dependency introduces zero additional cumulative outage probability.',
      'Claiming 99.9500% improperly averages instead of multiplying dependent serial probabilities, materially overstating true end-to-end checkout workflow availability.',
    ],
    mathCheck: () => {
      if (serialCompositeAvailability([99.9, 99.9]) !== 99.8001) throw new Error('Serial 99.9 SLA mismatch');
    },
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which foundational planning exercise precedes BCDR architecture selection by identifying critical enterprise processes, financial outage impacts, and target MTD, RTO, and RPO values?',
    answer: 'Business Impact Analysis (BIA)',
    distractors: [
      'Penetration testing fuzzing report',
      'Static code lint review checklist',
      'Weekly vulnerability patch log',
    ],
    rationale: 'A Business Impact Analysis (BIA) evaluates operational and financial disruption consequences across business functions to establish authoritative MTD, RTO, WRT, and RPO recovery targets.',
    wrongReasons: [
      'Fuzzing reports discover application input-handling crashes rather than quantifying executive MTD, RTO, and RPO business priorities.',
      'Static code lint checklists enforce developer syntax quality rather than identifying mission-critical business continuity timelines.',
      'Weekly patch tracking logs monitor operating-system remediation progress rather than establishing executive maximum tolerable downtime and data-loss targets.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Compare cloud Disaster Recovery strategies: Pilot Light versus Warm Standby. What is the key operational and cost difference between the two?',
    answer: 'Pilot Light keeps core data replicated with compute off; Warm Standby runs a scaled-down live stack',
    distractors: [
      'Pilot Light runs full 100% production load continuously; Warm Standby uses offline tapes',
      'Warm Standby has slower RTO than Backup and Restore while costing ten times more',
      'Both strategies eliminate all database replication across disaster recovery regions',
    ],
    rationale: 'Pilot Light continuously replicates databases and stores IaC templates while keeping application servers powered off (lower cost, moderate RTO), whereas Warm Standby keeps a scaled-down active copy of the entire stack running ready to scale up rapidly (faster RTO, moderate cost).',
    wrongReasons: [
      'Running 100% full production traffic simultaneously describes Multi-Region Active-Active rather than Pilot Light, and Warm Standby runs live scaled-down cloud services rather than tapes.',
      'Warm Standby achieves substantially faster RTO than Backup and Restore because core compute and databases are already running and pre-warmed.',
      'Both Pilot Light and Warm Standby rely heavily on continuous cross-region database replication to maintain low RPO.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An enterprise wants to execute the most thorough BCDR technical validation possible—verifying real database failover, application scaling, and transaction processing in the secondary cloud region—WITHOUT disrupting live revenue-generating production users. Which test type should be scheduled?',
    answer: 'Parallel test operating the recovery stack alongside active production',
    distractors: [
      'Full interruption test shutting down primary production mid-day',
      'Paper checklist review reading runbooks silently at desks',
      'Tabletop verbal walkthrough without touching cloud infrastructure',
    ],
    rationale: 'A Parallel Test activates and validates the alternate recovery cloud stack with realistic workloads concurrently while primary production continues serving customers uninterrupted, balancing high assurance against low outage risk.',
    wrongReasons: [
      'A Full Interruption test deliberately powers down primary production, creating direct customer outage risk if failover fails.',
      'A Checklist review verifies contact sheets and runbook text on paper without testing actual cloud failover automation.',
      'A Tabletop exercise builds team role awareness through verbal discussion without verifying real technical cloud recovery.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'How should a cloud architect design backup storage to survive a catastrophic ransomware attack in which the adversary compromises full IAM Administrator privileges inside the production cloud account?',
    answer: 'Replicate encrypted backups to a separate isolated recovery account with WORM Object Lock',
    distractors: [
      'Store daily snapshots in the same production account under the same IAM admin role',
      'Keep unencrypted backups inside a publicly accessible storage bucket for fast recovery',
      'Rely solely on local ephemeral NVMe copies inside production application VMs',
    ],
    rationale: 'Cross-account replication into a dedicated, logically air-gapped recovery account governed by separate root/MFA credentials and WORM Object Lock prevents a compromised production admin from encrypting or deleting backups.',
    wrongReasons: [
      'Storing backups in the same account under the compromised admin role allows ransomware operators to delete every snapshot before triggering encryption.',
      'Public unencrypted backup buckets leak sensitive corporate data to the open internet and allow unauthorized tampering.',
      'Local ephemeral NVMe volumes wipe on VM stop and are immediately encrypted alongside live OS files during ransomware attacks.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A SaaS service must meet a 15-minute RPO via automated scheduled volume snapshots. How many snapshots per 24-hour day are required to sustain a 15-minute RPO cadence?',
    answer: '96 snapshots per day',
    distractors: [
      '24 snapshots per day',
      '48 snapshots per day',
      '15 snapshots per day',
    ],
    rationale: 'A 24-hour day contains 24 x 60 = 1,440 minutes; taking a snapshot every 15 minutes requires 1,440 / 15 = 96 snapshots per day.',
    wrongReasons: [
      '24 snapshots per day yields an hourly (60-minute) RPO, four times looser than the required 15-minute target.',
      'Capturing 48 snapshots per day establishes a 30-minute recovery point objective, doubling the permissible customer data-loss window.',
      '15 snapshots per day creates a 96-minute gap between recovery points, confusing the interval minutes with daily count.',
    ],
    mathCheck: () => {
      if ((24 * 60) / 15 !== 96) throw new Error('15-min RPO snapshot count mismatch');
    },
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Why is deploying a workload across multiple Availability Zones (AZs) within one cloud region insufficient by itself to satisfy a true multi-region Disaster Recovery requirement?',
    answer: 'A regional control-plane outage, seismic event, or regional fiber failure can impact all AZs together',
    distractors: [
      'Availability Zones inside a region share zero fiber connectivity and cannot replicate data',
      'Cloud providers prohibit running load balancers across more than one Availability Zone',
      'Multi-AZ deployments double RPO compared to single-AZ cold tape backups',
    ],
    rationale: 'Multi-AZ protects against single datacenter failures (High Availability), yet all AZs in one region share regional control planes, regional DNS/IAM services, and metropolitan disaster corridors—requiring multi-region DR for full geographic resilience.',
    wrongReasons: [
      'Availability Zones within a region are linked by ultra-low-latency private fiber specifically engineered for synchronous data replication.',
      'Regional cloud load balancers natively distribute traffic seamlessly across all Availability Zones within a region.',
      'Multi-AZ synchronous database replication achieves zero data loss (RPO = 0), dramatically tighter than periodic offline cold tape backups.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'What does the 3-2-1 backup resilience principle prescribe for protecting critical enterprise data?',
    answer: 'At least 3 copies across 2 media tiers with at least 1 copy stored offsite',
    distractors: [
      '3 daily passwords rotated across 2 datacenters by 1 shared root administrator',
      '3 firewalls protecting 2 unencrypted servers with 1 annual paper checklist',
      '3 local copies stored inside the exact same physical server rack for speed',
    ],
    rationale: 'The 3-2-1 rule (often extended to 3-2-1-1-0 with 1 immutable/air-gapped copy and 0 verified restore errors) ensures no single hardware failure, account breach, or regional catastrophe destroys all copies.',
    wrongReasons: [
      'Shared root administrators and daily password swaps do not represent backup media diversity or offsite geographic resilience.',
      'Perimeter firewalls and paper checklists do not provide redundant offsite immutable data copies for disaster recovery.',
      'Keeping all three copies in the same physical rack leaves every backup vulnerable to a single fire, power failure, or ransomware sweep.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'During a cloud region failover drill, engineers restore application VMs in the secondary region within 20 minutes (meeting RTO), yet the application fails to start because it cannot decrypt its restored database. What critical BCDR dependency was overlooked?',
    answer: 'Cross-region KMS encryption key replication or multi-region key availability',
    distractors: [
      'Assigning a public IPv4 address to the primary region failed database',
      'Removing TLS 1.3 certificates from the secondary region load balancer',
      'Lowering DNS TTL values below 30 seconds on internal printers',
    ],
    rationale: 'Cloud KMS keys are typically regional by default; if encrypted snapshots are replicated to a DR region without replicating or provisioning matching multi-region KMS keys and IAM key policies, restored volumes cannot decrypt.',
    wrongReasons: [
      'Assigning a public IP to the already-failed primary region database cannot help the secondary region decrypt restored storage.',
      'Stripping TLS certificates degrades transit security and does not resolve missing KMS decryption keys on the database volume.',
      'Internal printer DNS records are completely unrelated to cryptographic database volume decryption in the failover cloud region.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A cloud platform component has a Mean Time Between Failures (MTBF) of 1,000 hours and a Mean Time To Repair (MTTR) of 2 hours. What is its steady-state availability percentage?',
    answer: '99.80% availability',
    distractors: [
      '98.00% availability',
      '99.98% availability',
      '99.50% availability',
    ],
    rationale: 'Steady-state availability equals MTBF divided by (MTBF + MTTR): 1,000 / (1,000 + 2) = 1,000 / 1,002 = 0.998004, which rounds cleanly to 99.80%.',
    wrongReasons: [
      '98.00% corresponds to a much longer repair time of roughly 20 hours per 1,000-hour cycle rather than 2 hours.',
      '99.98% would require an MTTR of only 0.2 hours (12 minutes) per 1,000 hours rather than 2 full hours.',
      '99.50% corresponds to an MTTR of approximately 5 hours per 1,000 hours rather than 2 hours.',
    ],
    mathCheck: () => {
      if (Number(((1000 / (1000 + 2)) * 100).toFixed(2)) !== 99.8) throw new Error('MTBF/MTTR availability mismatch');
    },
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Why does automating Disaster Recovery infrastructure provisioning with Infrastructure-as-Code (Terraform/CloudFormation) dramatically improve cloud RTO reliability compared to manual console runbooks?',
    answer: 'IaC provisions identical DR VPCs, IAM roles, and compute rapidly without human click errors',
    distractors: [
      'IaC eliminates the need to test backups or replicate customer database records',
      'IaC forces all disaster recovery workloads to run on single-AZ Tier I hardware',
      'IaC stores raw customer credit card records inside public Git commit messages',
    ],
    rationale: 'Declarative IaC templates version-control every subnet, firewall rule, and scaling policy so recovery environments spin up consistently in minutes during high-stress emergencies with zero manual configuration drift.',
    wrongReasons: [
      'IaC recreates stateless infrastructure quickly, yet organizations must still replicate data continuously and test end-to-end restores regularly.',
      'IaC deploys effortlessly across multi-AZ Tier III/IV regions rather than restricting recovery to Tier I facilities.',
      'IaC defines infrastructure topology cleanly and should never contain raw customer PII or hardcoded secrets in Git.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'ccsp-p2-platform-infra-security', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'Why must cloud BCDR plans explicitly budget for cloud provider capacity quotas in the secondary DR region BEFORE a major regional outage strikes?',
    answer: 'During a sudden failure, competing tenants surge into the failover zone and exhaust unreserved quotas',
    distractors: [
      'Secondary cloud regions grant unlimited GPU and CPU capacity quotas to every tenant',
      'Quota limits apply strictly to development accounts rather than production DR failovers',
      'Reserve capacity commitments disable automated multi-region DNS health checks',
    ],
    rationale: 'When a major cloud region degrades, thousands of customers fail over simultaneously; pre-raising secondary-region vCPU/IP quotas and reserving critical capacity prevents failover starvation during an actual disaster.',
    wrongReasons: [
      'Cloud regions enforce strict per-account allocation quotas and finite physical hardware capacity rather than unlimited instantaneous pools.',
      'Production accounts face regional service quotas just like non-production accounts unless proactively increased and reserved.',
      'Pre-purchased regional capacity reservations assure physical compute availability during failover surges without interfering with automated DNS health checks.',
    ],
  },
];

module.exports = { CCSP_ITEMS_D1_D2 };
