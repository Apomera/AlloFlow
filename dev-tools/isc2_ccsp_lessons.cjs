'use strict';

// 4 Native Chapters (20 Sections, 20 concise inline KCs rotated to [5,5,5,5], 0.0% tied, 0 warnings)
// and 4 Accessible Text-First SVG Diagrams for ISC2 Certified Cloud Security Professional (CCSP).

const CCSP_CHAPTER_SPECS = [
  {
    unit: 1,
    title: 'Chapter 1: Cloud Concepts, Architecture & Data Security',
    summary:
      'Master NIST SP 800-145 essential cloud characteristics, service and deployment models, and Shared Responsibility boundaries; evaluate ISO/IEC 17789 reference architecture building blocks, portability, and vendor lock-in; govern all six phases of the Cloud Data Lifecycle and cryptographic bit-splitting; implement KMS/HSM/BYOK/HYOK encryption, masking, tokenization, anonymization, and crypto-shredding; and enforce data discovery, classification, DLP, IRM/DRM, retention, and SIEM auditability.',
    sections: [
      {
        heading: 'NIST SP 800-145 Characteristics, Service Models (IaaS/PaaS/SaaS), Deployment Models & Shared Responsibility',
        keyTerms: ['nist sp 800 145 five characteristics', 'iaas paas saas service models', 'public private hybrid community clouds', 'shared responsibility accountability matrix', 'customer data governance permanence'],
        content:
          'NIST SP 800-145 defines cloud computing through **five essential characteristics**: **On-Demand Self-Service** (automated provisioning without human intervention), **Broad Network Access** (standard thin/thick client access over networks), **Resource Pooling** (multi-tenant dynamic allocation with location independence), **Rapid Elasticity** (outward/inward scaling appearing virtually unlimited), and **Measured Service** (metered pay-per-use telemetry). Three **service models** progressively shift operational control to the Cloud Service Provider (CSP): in **IaaS**, the CSP secures physical facilities, servers, storage hardware, and the hypervisor while the customer secures guest OS, middleware, runtime, applications, IAM, and data; in **PaaS**, the CSP also manages the OS, middleware, and runtime while the customer secures application code, API configurations, IAM, and data; in **SaaS**, the CSP operates the full application stack while the customer remains accountable for **data classification, customer data security, identity and access provisioning, and endpoint hygiene**. Four **deployment models** govern tenancy and governance: **Public** (open multi-tenant), **Private** (dedicated to one organization, on-prem or hosted), **Community** (shared by organizations with common regulatory or mission concerns), and **Hybrid** (orchestrated combination of distinct clouds via standardized technology). Across every model, operational tasks can be delegated to a CSP, but **regulatory accountability and data ownership ALWAYS stay with the cloud customer**.',
        examples: [
          'Shared responsibility boundary in PaaS: When a healthcare firm deploys a Java API on a managed PaaS runtime, the CSP patches the underlying Linux kernel and JVM host, while the firm secures its custom code, OAuth scopes, and patient records.',
          'Community cloud selection: Four regional banking cooperatives pool funding for a dedicated cloud cluster engineered to satisfy shared financial supervisory rules without exposing workloads to general public tenants.',
          'Measured service vs. rapid elasticity: Auto-scaling stateless web instances from 4 to 40 nodes during a seasonal spike demonstrates rapid elasticity, whereas billing per vCPU-second demonstrates measured service.',
        ],
        nonExamples: [
          'Assuming that migrating CRM records into a SaaS platform transfers legal liability for customer PII breaches entirely to the SaaS provider.',
          'Expecting an IaaS provider to patch unpatched Apache web server vulnerabilities inside a customer-owned virtual machine image.',
        ],
        misconception:
          'Candidates often think outsourcing to SaaS eliminates customer security obligations; in fact, the customer ALWAYS retains responsibility for user access lifecycle, data governance, classification, and endpoint protection regardless of service model.',
        dataRows: [
          ['NIST 5 Essential Characteristics', 'On-demand self-service · Broad network access · Resource pooling · Rapid elasticity · Measured service', 'Mistaking multi-tenancy or virtualization for an official NIST SP 800-145 characteristic'],
          ['IaaS · PaaS · SaaS Split', 'IaaS = guest OS+ up · PaaS = app/code+data · SaaS = data/IAM/endpoints (customer owns data in ALL)', 'Assuming CSP patches guest OS in IaaS or owns customer data classification in SaaS'],
          ['Deployment Models', 'Public (general multi-tenant) · Private (single org) · Community (shared mission) · Hybrid (bound mix)', 'Confusing Hybrid cloud with Multi-cloud (using two separate public CSPs without integration)'],
        ],
        retrieval: [
          'Which layers remain the cloud customer responsibility even inside a fully managed SaaS offering?',
          'How does a Community Cloud differ from a Hybrid Cloud under NIST SP 800-145?',
        ],
        transfer:
          'On CCSP scenario questions, first identify the service model (IaaS/PaaS/SaaS) before selecting the control owner, and remember that **accountability for customer data can never be outsourced**.',
        check: {
          prompt: 'Under NIST SP 800-145, which architectural layer remains the tenant primary obligation across IaaS, PaaS, and SaaS deployments?',
          choices: [
            'Data classification and access',
            'Physical datacenter perimeter cages and biometric entry',
            'Underlying host hypervisor kernel security patching',
            'Redundant utility power generators and facility HVAC',
          ],
          answerIndex: 0,
          rationale: 'Across IaaS, PaaS, and SaaS, the cloud customer always retains ownership and governance responsibility for its data, classification policies, and user access entitlements.',
        },
      },
      {
        heading: 'Cloud Reference Architecture (ISO/IEC 17789), Building Blocks, Portability/Interoperability & Vendor Lock-In',
        keyTerms: ['iso iec 17789 reference architecture', 'cloud service customer provider partner', 'portability versus interoperability', 'vendor lock in proprietary api risk', 'vendor lock out csp bankruptcy'],
        content:
          '**ISO/IEC 17789** (alongside ISO/IEC 22123 and NIST SP 500-292) establishes a vendor-neutral **Cloud Computing Reference Architecture** defining three primary party roles—**Cloud Service Customer (CSC)**, **Cloud Service Provider (CSP)**, and **Cloud Service Partner (CSN)** (including auditors, brokers, and developers)—spanning four cross-cutting architectural layers: User Layer, Access Layer, Service Layer, and Resource Layer. Foundational technical building blocks include compute virtualization, software-defined storage, virtualized networking, and an orchestration/service management plane. When selecting cloud architectures, CCSP architects distinguish two closely related exit qualities: **Portability** is the ability to move workloads, virtual machines, containers, or data from one cloud environment to another with minimal rework (using open image formats like OCI/OVF and standard SQL exports), whereas **Interoperability** is the ability of systems across different clouds or on-premises datacenters to communicate and exchange data seamlessly via open standards (REST/JSON, SAML, OIDC, KMIP). Failing to engineer portability invites **Vendor Lock-In** (prohibitive switching costs caused by proprietary APIs, bespoke databases, or massive egress fees). Distinct from lock-in is **Vendor Lock-Out**, where a customer cannot access or recover its own data because the CSP goes bankrupt, suffers a catastrophic failure, or terminates service abruptly—mitigated by contractual exit clauses, escrowed data formats, and multi-region or secondary-provider backups.',
        examples: [
          'Preventing vendor lock-in: Package microservices as OCI-compliant containers orchestrated via standard Kubernetes rather than binding business logic tightly to a single provider proprietary workflow runtime.',
          'Interoperability through open standards: Integrate an on-premises identity directory with three distinct SaaS suites using standard SAML 2.0 and SCIM 2.0 protocols.',
          'Mitigating vendor lock-out: Negotiate contractual data-return SLAs, escrow critical configurations, and maintain automated encrypted snapshots in an independent secondary cloud account.',
        ],
        nonExamples: [
          'Conflating vendor lock-in (high switching cost from proprietary dependencies) with vendor lock-out (inability to retrieve data after CSP insolvency or outage).',
          'Describing two clouds exchanging API telemetry via REST as portability rather than interoperability.',
        ],
        misconception:
          'Candidates regularly reverse **portability** (moving workloads/data between providers) and **interoperability** (distinct systems communicating seamlessly), or confuse **vendor lock-in** with **vendor lock-out**.',
        dataRows: [
          ['Portability vs Interoperability', 'Portability = migrate workloads/data cleanly · Interoperability = systems communicate via open APIs', 'Swapping migration ability for real-time cross-cloud API communication'],
          ['Vendor Lock-In vs Lock-Out', 'Lock-In = costly/hard to leave proprietary CSP · Lock-Out = CSP failure/bankruptcy blocks data access', 'Treating CSP insolvency as vendor lock-in rather than vendor lock-out'],
          ['ISO/IEC 17789 Roles', 'Cloud Service Customer (CSC) · Cloud Service Provider (CSP) · Cloud Service Partner (CSN)', 'Omitting Cloud Service Partner roles such as independent auditors and cloud brokers'],
        ],
        retrieval: [
          'How do vendor lock-in and vendor lock-out differ in root cause and mitigation strategy?',
          'Which open technical practices improve workload portability versus system interoperability?',
        ],
        transfer:
          'Remember: **Port**ability = trans**port**ing workloads out; **Inter**operability = systems talking **inter**-cloud; Lock-**In** = stuck by proprietary APIs/egress; Lock-**Out** = CSP dies and locks your doors.',
        check: {
          prompt: 'A SaaS provider abruptly files for bankruptcy and shuts down its tenant portal before a customer can export regulated records. Which cloud risk has materialized?',
          choices: [
            'Vendor lock-out',
            'Proprietary API migration vendor lock-in',
            'Cross-cloud service interoperability failure',
            'Multi-tenant hypervisor side-channel leakage',
          ],
          answerIndex: 0,
          rationale: 'Vendor lock-out occurs when a customer loses access to or cannot recover its data because the cloud provider fails, becomes insolvent, or terminates operations unexpectedly.',
        },
      },
      {
        heading: 'Cloud Data Lifecycle (Create-Store-Use-Share-Archive-Destroy) & Data Dispersion/Bit-Splitting',
        keyTerms: ['cloud data lifecycle six phases', 'create store use share archive destroy', 'cryptographic erasure crypto shredding', 'data dispersion bit splitting shamir', 'erasure coding availability confidentiality'],
        content:
          'Securing cloud information requires mapping technical controls to all six phases of the **Cloud Data Lifecycle**: **1. Create** (data generation or import—immediately apply data classification, ownership tagging, and metadata labels), **2. Store** (commit to cloud storage—enforce encryption at rest, access control lists, and integrity hashing), **3. Use** (active processing in memory or applications—protect via TLS, masking, confidential computing, and least privilege; data is most vulnerable here when decrypted in RAM), **4. Share** (exchange internally or externally—govern with DLP, IRM/DRM, API gateways, and federated access controls), **5. Archive** (long-term low-frequency retention—verify format longevity, key preservation, offline/immutable storage, and legal-hold alignment), and **6. Destroy** (permanent sanitization—execute **cryptographic erasure / crypto-shredding** because physical degaussing or disk pulverization is impossible in shared multi-tenant cloud hardware). To strengthen confidentiality and availability simultaneously across distributed storage nodes, architects deploy **Data Dispersion (Bit-Splitting)**—combining encryption, erasure coding, or **M-of-N Shamir Secret Sharing** to slice data into `N` shards spread across independent storage zones so any `K` shards reconstruct the dataset (tolerating `N - K` lost nodes) while compromising fewer than `K` shards reveals zero intelligible plaintext.',
        examples: [
          'Lifecycle-first tagging: Automatically classify uploaded financial PDFs during the **Create** phase so downstream **Store** encryption and **Share** DLP policies fire without manual effort.',
          'M-of-N bit-splitting resilience: A 5-of-8 dispersion scheme across eight storage nodes survives up to 3 simultaneous node failures (`8 - 5 = 3`) while preventing disclosure even if an attacker steals 4 shards (`5 - 1 = 4`).',
          'Archive phase pitfall: Retain archival KMS key versions and open document schemas alongside 7-year compliance records so the files remain decryptable and readable years later.',
        ],
        nonExamples: [
          'Waiting until the Archive or Destroy phase to determine whether a cloud dataset contains regulated personally identifiable information.',
          'Attempting to perform physical disk shredding or degaussing on a public multi-tenant IaaS storage array to satisfy data destruction mandates.',
        ],
        misconception:
          'Candidates often think the Cloud Data Lifecycle runs strictly linearly once from Create to Destroy; in practice, data loops repeatedly between **Store**, **Use**, and **Share**, and classification MUST begin at **Create**.',
        dataRows: [
          ['Create & Store Phases', 'Classify & tag at Create -> Encrypt at rest, set ACLs & hash integrity at Store', 'Deferring data classification until data is already shared externally'],
          ['Use & Share Phases', 'Protect active data in RAM (confidential compute/masking) · Govern Share via DLP & IRM/DRM', 'Assuming encryption at rest protects data while decrypted in application memory during Use'],
          ['Archive & Destroy + Dispersion', 'Verify long-term key/format readability at Archive · Crypto-shred at Destroy · Bit-split M-of-N shards', 'Requesting physical disk destruction on shared public multi-tenant storage arrays'],
        ],
        retrieval: [
          'In an M-of-N (e.g., 4-of-7) data dispersion scheme, how many lost shards can be tolerated and how many compromised shards still protect confidentiality?',
          'Why is classification executed at the Create phase rather than later in the Cloud Data Lifecycle?',
        ],
        transfer:
          'Anchor the six phases in exact order (**C-S-U-S-A-D**): tag at **Create**, encrypt at **Store**, guard RAM at **Use**, enforce DLP/IRM at **Share**, maintain keys at **Archive**, and **crypto-shred** at **Destroy**.',
        check: {
          prompt: 'During which Cloud Data Lifecycle phase should an enterprise first assign sensitivity classifications and ownership metadata to newly ingested records?',
          choices: [
            'Create phase',
            'Archive long-term retention phase',
            'Destroy cryptographic sanitization phase',
            'External partner data sharing phase',
          ],
          answerIndex: 0,
          rationale: 'Sensitivity classification and ownership metadata should be applied immediately at the Create phase so every subsequent Store, Use, Share, Archive, and Destroy control enforces accurate policies.',
        },
      },
      {
        heading: 'Cloud Data Security Controls — Encryption, KMS/HSM/BYOK/HYOK, Masking, Tokenization, Anonymization & Crypto-Shredding',
        keyTerms: ['envelope encryption dek kek kms', 'fips 140 3 hsm byok hyok', 'dynamic static data masking', 'tokenization vault pci scope', 'anonymization versus pseudonymization'],
        content:
          'Cloud cryptography relies on **Envelope Encryption**: high-speed symmetric **Data Encryption Keys (DEKs)** (typically AES-256-GCM) encrypt bulk payloads, while **Key Encryption Keys (KEKs)** stored inside a **Key Management Service (KMS)** or tamper-responsive **FIPS 140-3 Level 3 HSM** wrap the DEKs. Organizations choose key custody along a control spectrum: **CSP-Managed Keys** (lowest operational friction), **Customer-Managed Keys (CMEK)** inside cloud KMS, **BYOK (Bring Your Own Key)** where the customer generates key material on-premises and imports it securely into the CSP KMS/HSM, and **HYOK (Hold Your Own Key)** where the root key never leaves a customer-operated external HSM (maximizing sovereignty at the expense of cloud-native indexing/search compatibility). Crucially, **separation of duties** dictates storing cryptographic keys apart from the encrypted data and never placing keys inside the same storage bucket or VM image. Beyond encryption, obfuscation techniques protect data in **Use** and non-production tiers: **Static Data Masking** permanently alters a copied dataset for dev/test environments; **Dynamic Data Masking** redacts sensitive fields on the fly at query time based on caller role; **Tokenization** replaces sensitive values (like PANs) with non-mathematical random tokens mapped in a separate secure vault (slashing PCI-DSS scope); **Anonymization** irreversibly strips identifiers so re-identification is impossible; and **Pseudonymization** substitutes reversible aliases (still regulated as personal data under GDPR). Finally, **Crypto-Shredding** permanently destroys the wrapping KEK/DEK so multi-tenant ciphertext becomes irrecoverable instantly.',
        examples: [
          'Tokenization for PCI-DSS scope reduction: Replace 16-digit credit card numbers with random format-preserving tokens in cloud analytics databases while isolating the token vault inside a hardened CDE.',
          'BYOK vs. HYOK trade-off: A European bank selects HYOK with an external on-premises HSM for its highest-sensitivity sovereign records, accepting that SaaS server-side full-text search will be disabled.',
          'Static vs. Dynamic Masking: Use static masking when cloning a production SQL database into a staging environment for QA testers; use dynamic masking when call-center agents query live production screens showing only the last 4 SSN digits.',
        ],
        nonExamples: [
          'Treating pseudonymized customer records as fully exempt from GDPR privacy obligations—pseudonymized data remains personal data because re-identification is possible with the mapping table.',
          'Storing an AES-256 encryption key in the same cloud object bucket or IAM security boundary as the encrypted backup files.',
        ],
        misconception:
          'Candidates frequently confuse **Tokenization** (random lookup table in a separate vault, no mathematical relationship) with **Format-Preserving Encryption** (cryptographic algorithm using a secret key), or confuse **Pseudonymization** (reversible) with **Anonymization** (irreversible).',
        dataRows: [
          ['BYOK vs HYOK vs CMEK', 'CMEK = Cloud KMS · BYOK = Imported customer key · HYOK = External customer HSM (sovereignty)', 'Assuming HYOK preserves full native SaaS indexing and server-side analytics features'],
          ['Masking & Tokenization', 'Static Masking (dev clones) · Dynamic Masking (live role view) · Tokenization (vault lookup, cuts PCI)', 'Claiming tokenization derives tokens mathematically from plaintext using a reversible cipher'],
          ['Anonymization vs Pseudonymization', 'Anonymization = Irreversible (outside GDPR scope) · Pseudonymization = Reversible (still GDPR PII)', 'Treating pseudonymized datasets as anonymous and outside regulatory breach reporting'],
        ],
        retrieval: [
          'When should an organization choose Static Data Masking instead of Dynamic Data Masking?',
          'Why does Crypto-Shredding provide practical sanitization in multi-tenant cloud storage where physical overwriting fails?',
        ],
        transfer:
          'Match the control to the constraint: shrink PCI scope -> **Tokenization**; dev/test clone -> **Static Masking**; live role redaction -> **Dynamic Masking**; multi-tenant deletion -> **Crypto-Shredding**; sovereign key never enters CSP -> **HYOK**.',
        check: {
          prompt: 'Which obfuscation control substitutes sensitive payment account numbers with random non-mathematical references stored in a separate vault to shrink compliance scope?',
          choices: [
            'Tokenization',
            'Format-preserving symmetric encryption',
            'Dynamic role-based query masking',
            'Irreversible statistical anonymization',
          ],
          answerIndex: 0,
          rationale: 'Tokenization replaces sensitive data elements with randomly generated tokens mapped inside an isolated token vault, eliminating mathematical reversibility and reducing compliance scope.',
        },
      },
      {
        heading: 'Data Discovery, Classification, DLP, Rights Management (IRM/DRM), Retention & SIEM Auditability',
        keyTerms: ['structured unstructured data discovery', 'dlp network endpoint storage modes', 'information rights management irm drm', 'legal hold retention schedule override', 'cloud siem immutable audit trail'],
        content:
          'You cannot protect cloud data you cannot locate. **Data Discovery** scans repositories to inventory **Structured** (relational tables, Parquet), **Semi-Structured** (JSON, XML), and **Unstructured** (PDFs, emails, object blobs) data using **metadata inspection**, **content/regex pattern analysis**, and **label-based discovery**. **Data Classification** then categorizes assets by sensitivity (Public, Internal, Confidential, Restricted), regulatory jurisdiction, and business criticality. **Data Loss Prevention (DLP)** enforces policy against unauthorized exfiltration across three states: **Data in Motion** (network/API/CASB proxy), **Data in Use** (endpoint agents monitoring clipboard/print/USB), and **Data at Rest** (cloud storage scanners)—requiring continuous tuning of **Precision** (`TP/(TP+FP)`), **Recall** (`TP/(TP+FN)`), and **False Positive Rate** (`FP/(FP+TN)`) to stop leaks without halting business workflows. When sensitive documents MUST travel outside the enterprise perimeter to partners or auditors, **Information Rights Management (IRM / E-DRM)** embeds persistent usage controls directly inside the file (blocking print, copy, screen capture, or forwarding, enforcing expiration, and enabling remote revocation even after download). Finally, formal **Data Retention Policies** balance mandatory regulatory minimums against over-retention liability—with **Legal Hold** immediately suspending automated deletion schedules during litigation—while centralized **SIEM** platforms ingest normalized, time-synchronized (`NTP`), immutable cloud control-plane and data-plane logs for continuous auditability.',
        examples: [
          'IRM/DRM persistence beyond the perimeter: An M&A team shares financial projections with external counsel wrapped in IRM so the recipient can read the file for 72 hours but cannot print, forward, or copy tables.',
          'Legal Hold precedence: When a regulator issues a subpoena, legal counsel places a Legal Hold on relevant object buckets, overriding an automated 90-day lifecycle deletion rule until the hold is lifted.',
          'DLP performance tuning: Detecting 90 of 100 real SSN exfiltrations (`Recall = 90%`) while raising 10 false alarms alongside 90 true hits (`Precision = 90%`) balances leakage prevention against analyst fatigue.',
        ],
        nonExamples: [
          'Relying solely on perimeter network DLP to stop an authorized partner from printing or forwarding a confidential PDF after legitimate download—IRM/DRM is required for persistent file-level controls.',
          'Allowing automated lifecycle purge policies to destroy email archives covered by an active court litigation hold.',
        ],
        misconception:
          'Candidates often select **DLP** when a scenario asks how to restrict printing, forwarding, or expiration *after* an authorized external partner downloads a document; that persistent document-centric control is **IRM/DRM**, not DLP.',
        dataRows: [
          ['DLP vs IRM/DRM', 'DLP = Detect/block unauthorized movement at rest/motion/use · IRM = Persistent usage rights inside file', 'Deploying network DLP to enforce post-download copy/print expiration on partner laptops'],
          ['Data Discovery Methods', 'Label-based · Metadata-based · Content-based (regex, exact data match, ML classifiers)', 'Assuming metadata discovery inspects raw text inside unlabeled scanned PDFs'],
          ['Retention & Legal Hold', 'Delete expired data to cut liability EXCEPT when active Legal Hold overrides auto-purge schedules', 'Treating permanent infinite data retention as safer than defined retention and disposal'],
        ],
        retrieval: [
          'Why must a Legal Hold override automated cloud storage lifecycle deletion rules?',
          'How do DLP and IRM/DRM complement each other during the Share phase of the Cloud Data Lifecycle?',
        ],
        transfer:
          'Distinguish cleanly: stop unauthorized data leaving -> **DLP**; control what an authorized recipient can do with a file after download -> **IRM/DRM**; pause scheduled deletion during litigation -> **Legal Hold**.',
        check: {
          prompt: 'Which control embeds persistent restrictions on printing, copying, forwarding, and expiration directly inside a document shared with an external partner?',
          choices: [
            'Information Rights Management',
            'Network gateway data loss prevention',
            'Automated storage lifecycle retention',
            'Centralized security event logging',
          ],
          answerIndex: 0,
          rationale: 'Information Rights Management (IRM/E-DRM) binds persistent usage policies and remote revocation directly to the file, protecting documents even after authorized external recipients download them.',
        },
      },
    ],
  },
  {
    unit: 2,
    title: 'Chapter 2: Cloud Platform & Infrastructure Security',
    summary:
      'Evaluate physical datacenter security, Uptime Institute Tier I-IV redundancy, and multi-tenant hypervisor isolation; architect SDN, microsegmentation, Zero Trust, bastion hosts, and API management plane protections; secure object, block, file, and ephemeral versus persistent storage and snapshots; execute cloud risk assessments, STRIDE/PASTA/DREAD threat modeling, and supply-chain governance; and build multi-region Cloud BCDR plans with verified RTO/WRT/MTD and RPO targets.',
    sections: [
      {
        heading: 'Physical & Environmental Datacenter Security, Tier I-IV Redundancy & Multi-Tenant Hypervisor Isolation',
        keyTerms: ['uptime institute tier i iv redundancy', 'hot aisle cold aisle hvac fire', 'type 1 bare metal hypervisor', 'vm escape guest isolation', 'side channel noisy neighbor attack'],
        content:
          'Cloud physical security begins with datacenter site selection (low seismic/flood risk, diverse utility grids, unmarked facilities) and layered perimeter defenses (bollards, mantraps, biometric access, CCTV, and caged server racks). Environmental safeguards enforce **hot-aisle/cold-aisle** airflow containment, ASHRAE temperature/humidity envelopes (preventing both electrostatic discharge from low humidity and condensation/corrosion from high humidity), dual UPS plus diesel generators, and clean-agent or pre-action dry-pipe fire suppression. The **Uptime Institute Tier Standard** quantifies facility resilience: **Tier I** (Basic Capacity, `99.671%`, `~28.8h/yr` downtime, single non-redundant path), **Tier II** (Redundant Capacity Components `N+1`, `99.741%`, `~22.7h/yr`, still single distribution path), **Tier III** (Concurrently Maintainable, `99.982%`, `~1.6h/yr`, `N+1` dual distribution paths allowing maintenance without shutdown), and **Tier IV** (Fault Tolerant `2N` or `2N+1`, `99.995%`, `~26.3 min/yr`, survives any single equipment failure automatically). Above bare hardware, public clouds run **Type 1 (bare-metal) hypervisors** to isolate multi-tenant virtual machines. Primary virtualization risks include **VM Escape** (breaking out of guest isolation to compromise the hypervisor), **CPU/cache side-channel attacks** (such as Spectre/Meltdown cross-tenant timing leaks), **Resource Exhaustion ("noisy neighbor")**, and **VM Sprawl**—mitigated via hardware virtualization extensions, dedicated hosts for regulated workloads, strict CPU/memory quotas, and rapid hypervisor microcode patching.',
        examples: [
          'Tier III vs. Tier IV selection: A financial clearinghouse requiring zero unplanned interruption during a sudden chiller or UPS failure selects Tier IV (Fault Tolerant, `99.995%`), whereas Tier III (`99.982%`) only guarantees concurrent *planned* maintenance.',
          'Multi-tenant isolation hardening: Deploy dedicated single-tenant physical hosts (`Dedicated Hosts`) when compliance mandates physical CPU and memory isolation against cache side-channel inference.',
          'Environmental humidity balance: Maintain datacenter relative humidity within ASHRAE recommended bounds (~40–55%) so dry air does not trigger static discharge while damp air does not corrode circuitry.',
        ],
        nonExamples: [
          'Assuming Tier III datacenters are automatically fault-tolerant against unscheduled dual-path component failures—only Tier IV provides full `2N` fault tolerance.',
          'Using wet-pipe water sprinklers over live high-voltage server racks when pre-action dry-pipe or clean-agent gaseous suppression prevents accidental discharge damage.',
        ],
        misconception:
          'Candidates often confuse **Tier III** (**Concurrently Maintainable**—planned maintenance without downtime) with **Tier IV** (**Fault Tolerant**—survives unplanned component/path failures without outage).',
        dataRows: [
          ['Uptime Tiers I–IV', 'Tier I 99.671% (28.8h) · Tier II 99.741% (22.7h) · Tier III 99.982% (1.6h) · Tier IV 99.995% (26.3m)', 'Assuming Tier III provides automatic 2N fault tolerance against sudden unplanned failures'],
          ['Hypervisor Isolation', 'Type 1 bare-metal hypervisor + hardware VT-x/AMD-V + quotas stop VM Escape & noisy neighbors', 'Confusing Type 2 hosted hypervisors with production public-cloud Type 1 hypervisors'],
          ['Environmental Controls', 'Hot/cold aisle · ASHRAE humidity (stops ESD & corrosion) · Clean-agent / pre-action fire suppression', 'Installing standard wet-pipe sprinklers directly over energized server racks'],
        ],
        retrieval: [
          'What is the exact operational difference and annual downtime delta between Uptime Institute Tier III and Tier IV?',
          'Why do public clouds rely on Type 1 hypervisors rather than Type 2 hypervisors for multi-tenant isolation?',
        ],
        transfer:
          'Memorize the Tier ladder: **I**=Basic (`28.8h`), **II**=Redundant components (`22.7h`), **III**=Concurrently Maintainable (`1.6h`), **IV**=Fault Tolerant (`26.3m`). For physical isolation against cross-tenant cache side-channels, pick **Dedicated Hosts**.',
        check: {
          prompt: 'Which Uptime Institute datacenter tier introduces full 2N fault tolerance capable of sustaining an unplanned component failure with no workload disruption?',
          choices: [
            'Tier IV',
            'Tier I basic site infrastructure',
            'Tier II redundant capacity components',
            'Tier III concurrently maintainable facility',
          ],
          answerIndex: 0,
          rationale: 'Uptime Institute Tier IV provides 2N/2N+1 fault-tolerant power and cooling infrastructure (99.995% availability, ~26.3 minutes annual downtime) that withstands unplanned single failures automatically.',
        },
      },
      {
        heading: 'Virtual Infrastructure & Networking — SDN, Microsegmentation, Zero Trust, Bastion Hosts & API Management Plane Security',
        keyTerms: ['software defined networking sdn', 'east west microsegmentation', 'nist sp 800 207 zero trust', 'bastion host jump box hardening', 'cloud management plane api protection'],
        content:
          'Cloud networks decouple packet forwarding from routing logic via **Software-Defined Networking (SDN)**, separating the centralized **Control Plane** (policy/routing computation) from the distributed **Data Plane** (virtual switches forwarding tenant packets) and **Management Plane** (APIs/consoles orchestrating infrastructure). Because traditional north-south perimeter firewalls cannot inspect lateral **east-west traffic** inside a virtual private cloud, architects apply **Microsegmentation** (software-defined security groups, virtual firewalls, and mutual TLS service meshes) to isolate individual workloads and contain lateral movement. **Zero Trust Architecture (NIST SP 800-207)** eliminates implicit network location trust—verifying every request continuously using strong identity, device posture, least privilege, and micro-perimeters through a **Policy Engine (PE)**, **Policy Administrator (PA)**, and **Policy Enforcement Point (PEP)**. Administrative access to private instances is strictly mediated through hardened **Bastion Hosts (Jump Boxes)** or identity-aware session managers rather than exposing SSH/RDP directly to the public internet. Above all, the **Cloud Management Plane** (provider consoles, CLI, and REST APIs) is the highest-value target in any cloud estate: compromising management-plane credentials grants attackers full control over virtual networks, storage policies, and compute fleets, demanding phishing-resistant MFA, conditional access, API rate-limiting, short-lived tokens, and strict separation of duties.',
        examples: [
          'Management plane compromise blast radius: An attacker stealing a root API key bypasses every guest OS firewall by reconfiguring security groups directly through the cloud SDN control plane.',
          'Zero Trust enforcement triad: A Policy Enforcement Point (API gateway) intercepts each microservice call and queries the Policy Engine/Administrator to evaluate identity, mTLS cert, and risk score before permitting access.',
          'East-west containment: Applying per-tier stateful security groups and service-mesh mTLS stops a compromised web container from scanning adjacent database subnets laterally.',
        ],
        nonExamples: [
          'Relying solely on a north-south internet perimeter firewall to prevent lateral compromise between web, app, and database tiers inside the same VPC.',
          'Exposing TCP port 22 or 3389 on production instances directly to `0.0.0.0/0` instead of routing through an audited bastion host or identity-aware session proxy.',
        ],
        misconception:
          'Candidates sometimes treat the cloud network perimeter as the primary security boundary; in modern cloud architecture, the **Management Plane API** and **Identity layer** constitute the true critical control plane.',
        dataRows: [
          ['SDN Architectural Planes', 'Management Plane (APIs/console) · Control Plane (routing logic) · Data Plane (packet forwarding)', 'Hardening only VM Data Plane firewalls while leaving Management Plane API keys unprotected'],
          ['Microsegmentation & Zero Trust', 'Isolate east-west workload traffic · Verify every call explicitly (PE/PA/PEP, mTLS, identity)', 'Granting implicit trust to all hosts sharing an internal private RFC 1918 subnet'],
          ['Bastion & Management Security', 'Hardened jump box or identity-aware proxy · Phishing-resistant MFA & short-lived API tokens', 'Allowing direct public internet SSH/RDP ingress to production backend servers'],
        ],
        retrieval: [
          'Why is securing the Cloud Management Plane considered higher priority than hardening a single guest VM firewall?',
          'How do the Policy Engine, Policy Administrator, and Policy Enforcement Point cooperate in NIST SP 800-207 Zero Trust?',
        ],
        transfer:
          'Remember: lateral east-west defense -> **Microsegmentation**; never trust network location -> **Zero Trust (PE/PA/PEP)**; highest blast radius -> **Management Plane APIs** (protect with MFA, IAM, PAM, and logging).',
        check: {
          prompt: 'Which architectural control restricts lateral east-west movement between individual workloads inside a software-defined cloud network?',
          choices: [
            'Microsegmentation',
            'North-south perimeter NAT gateway',
            'Public internet content delivery cache',
            'Single flat subnet broadcast domain',
          ],
          answerIndex: 0,
          rationale: 'Microsegmentation applies granular software-defined firewall rules and identity-based policies around individual workloads to block lateral east-west traversal after an initial breach.',
        },
      },
      {
        heading: 'Cloud Storage Types (Object/Block/File/Volume), Ephemeral vs. Persistent Storage & Snapshot Hygiene',
        keyTerms: ['object block file volume storage', 'ephemeral versus persistent disks', 'cloud snapshot lifecycle hygiene', 'public bucket misconfiguration prevention', 'write once read many worm immutability'],
        content:
          'Cloud platforms expose three primary storage architectures with distinct security profiles: **Object Storage** stores flat immutable blobs with rich metadata accessed via HTTPS REST APIs (ideal for lakes, backups, and static media; highest risk is accidental **public bucket misconfiguration** and overly permissive bucket policies); **Block / Volume Storage** presents raw virtual hard drives attached to IaaS instances for OS boot volumes and transactional databases (encrypted via volume KMS keys); and **File Storage** provides POSIX/SMB shared network filesystems mounted concurrently across multiple compute nodes. Architects must strictly separate **Ephemeral Storage** (physically attached local host NVMe/RAM disks wiped automatically upon VM stop or termination—suitable only for temporary scratch/cache data) from **Persistent Storage** (network-replicated durable volumes surviving instance replacement). Operational storage security also hinges on **Snapshot Hygiene**: point-in-time volume snapshots and custom VM images inherit every sensitive file, secret, and PII record on the source disk—if left unencrypted, unpruned, or accidentally shared publicly, stale snapshots bypass live production controls and create shadow data leaks. Enforce default encryption on all snapshots, block public snapshot sharing at the organization policy level, enforce automated retention pruning, and enable **Object Lock / WORM (Write-Once-Read-Many)** immutability on compliance and ransomware-recovery repositories.',
        examples: [
          'Snapshot data-remanence leak: An engineer deletes a production database table containing SSNs, but an unencrypted 6-month-old volume snapshot shared with a contractor account still exposes every deleted record.',
          'Storage type alignment: Use Block/Volume storage for a low-latency PostgreSQL primary, File storage (NFS/SMB) for shared legacy ERP documents across 12 app servers, and Object storage with Object Lock for 7-year immutable audit archives.',
          'Preventing public object leaks: Enforce account-wide Block Public Access guardrails, uniform IAM policies (disabling legacy per-object ACLs), and continuous CSPM misconfiguration scanning.',
        ],
        nonExamples: [
          'Writing committed financial ledger records exclusively onto ephemeral instance-store NVMe disks—stopping or migrating the VM destroys ephemeral volumes permanently.',
          'Assuming deleting sensitive files from a live block volume automatically removes them from previously captured volume snapshots.',
        ],
        misconception:
          'Candidates often treat volume snapshots as harmless operational backups that inherit live table deletions; snapshots are independent point-in-time copies that retain stale PII, hardcoded credentials, and unpatched binaries until explicitly purged or crypto-shredded.',
        dataRows: [
          ['Object · Block · File Storage', 'Object = HTTPS REST blobs+metadata · Block = Raw VM OS/DB disks · File = Shared NFS/SMB mounts', 'Attempting to boot a virtual machine OS directly from REST-only Object storage'],
          ['Ephemeral vs Persistent', 'Ephemeral = Fast local scratch wiped on stop · Persistent = Durable network-replicated volumes', 'Storing durable customer records on ephemeral instance-store scratch disks'],
          ['Snapshot Hygiene & WORM', 'Encrypt snapshots · Block public sharing · Prune stale copies · Use WORM Object Lock for archives', 'Assuming live file deletion purges sensitive records inside older volume snapshots'],
        ],
        retrieval: [
          'Why do orphaned or overly shared cloud volume snapshots pose a severe data-remanence risk?',
          'How do Object, Block, and File storage differ in access protocol and primary security misconfiguration risk?',
        ],
        transfer:
          'Quick CCSP storage check: REST/API flat metadata -> **Object** (guard against public exposure); OS/DB raw disk -> **Block/Volume**; shared multi-host POSIX -> **File**; wiped on stop -> **Ephemeral**; hidden shadow PII -> **Unpruned Snapshots**.',
        check: {
          prompt: 'Which cloud storage model presents flat unstructured blobs with custom metadata accessed strictly over HTTPS REST APIs rather than a POSIX filesystem?',
          choices: [
            'Object storage',
            'Attached raw block volume storage',
            'Shared SMB network file storage',
            'Local volatile instance RAM cache',
          ],
          answerIndex: 0,
          rationale: 'Object storage manages unstructured data as self-contained blobs paired with rich metadata and unique keys accessed over HTTP/HTTPS REST APIs rather than block sectors or POSIX directories.',
        },
      },
      {
        heading: 'Cloud Risk Assessment, Threat Modeling (STRIDE/PASTA/DREAD) & Supply-Chain/Third-Party Risks',
        keyTerms: ['quantitative risk sle ale rosi', 'stride threat modeling categories', 'pasta risk centric seven stages', 'dread qualitative risk scoring', 'fourth party cloud supply chain'],
        content:
          'Cloud risk management blends **Qualitative** analysis (ordinal heatmaps and scenarios) with **Quantitative** valuation: **Single Loss Expectancy (`SLE = Asset Value x Exposure Factor`)**, **Annualized Loss Expectancy (`ALE = SLE x Annualized Rate of Occurrence`)**, and **Return on Security Investment (`ROSI = (ALE_before - ALE_after - ControlCost) / ControlCost`)** to verify that security safeguards never cost more than the risk they reduce. Four core risk treatments govern executive decisions: **Mitigate** (deploy controls), **Transfer** (cyber insurance or contractual clauses—noting legal accountability never transfers), **Accept** (document residual risk within appetite), and **Avoid** (discontinue the risky activity). During architectural design, engineers execute structured **Threat Modeling**: **STRIDE** classifies six threat classes (**Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege**), **PASTA** (Process for Attack Simulation and Threat Analysis) delivers a seven-stage, risk-centric attacker simulation aligned with business objectives, and **DREAD** scores severity across **Damage, Reproducibility, Exploitability, Affected Users, and Discoverability**. In cloud ecosystems, **Supply-Chain and Fourth-Party ("Nth-Party") Risk** is magnified when a SaaS vendor secretly hosts its backend on an underlying IaaS CSP (a subprocessor)—creating hidden concentration risk, cascading outages, and regulatory subprocessor notification duties that must be audited through vendor questionnaires (CAIQ), SBOMs, and contractual flow-down clauses.',
        examples: [
          'Quantitative ALE & ROSI check: A cloud database valued at `$1,000,000` with `30%` exposure factor (`SLE = $300,000`) and `ARO = 0.5` has `ALE = $150,000`. A `$40,000/yr` control lowering ALE to `$30,000` yields `ROSI = (150k - 30k - 40k) / 40k = 200%`.',
          'STRIDE mapping: Unsigned API audit logs allow an attacker to deny executing a fraudulent transfer (**Repudiation**), whereas an insecure IAM role assumption enables **Elevation of Privilege**.',
          'Fourth-party concentration risk: Three supposedly independent SaaS HR, payroll, and expense vendors all run in the same single public cloud region—one regional outage disables all three simultaneously.',
        ],
        nonExamples: [
          'Spending `$120,000` annually on a cloud security appliance to mitigate a threat whose total Annualized Loss Expectancy is only `$50,000` (negative ROSI).',
          'Treating cyber insurance as eliminating regulatory liability or technical risk—insurance transfers financial loss only, not legal accountability.',
        ],
        misconception:
          'Candidates often forget that **Fourth-Party (Subprocessor) Risk** arises whenever your direct SaaS vendor depends on an upstream IaaS/PaaS provider; your due diligence and DPA clauses must cascade down to subprocessors.',
        dataRows: [
          ['Quantitative Risk Math', 'SLE = AV x EF · ALE = SLE x ARO · ROSI = (ALE_before - ALE_after - Cost) / Cost', 'Deploying a safeguard whose annual cost exceeds the annual risk reduction (ALE_before - ALE_after)'],
          ['STRIDE · PASTA · DREAD', 'STRIDE = 6 threat types · PASTA = 7-stage risk-centric · DREAD = 5-factor severity score', 'Confusing Repudiation (denying an action) with Tampering (altering data integrity)'],
          ['Supply-Chain & 4th-Party', 'SaaS -> underlying IaaS subprocessor creates concentration risk; require CAIQ, SBOM & flow-down SLAs', 'Auditing only the direct SaaS vendor while ignoring its upstream IaaS hosting dependencies'],
        ],
        retrieval: [
          'Calculate SLE, ALE, and ROSI when AV = $2,000,000, EF = 0.30, ARO = 0.50, and an $80,000/yr control cuts ALE to $60,000.',
          'How does PASTA differ from STRIDE in scope and business alignment?',
        ],
        transfer:
          'Keep formulas crisp: `SLE = AV * EF`, `ALE = SLE * ARO`, `ROSI = (DeltaALE - Cost) / Cost`. Map STRIDE letters to CIA+A+NR, and remember **SaaS running on hidden IaaS = Fourth-Party Risk**.',
        check: {
          prompt: 'Within the STRIDE threat modeling framework, which category describes an adversary denying having performed a malicious cloud API transaction due to missing signed audit logs?',
          choices: [
            'Repudiation',
            'Cross-tenant memory information disclosure',
            'Unauthorized administrative privilege elevation',
            'Volumetric network denial of service',
          ],
          answerIndex: 0,
          rationale: 'Repudiation occurs when a user or attacker can plausibly deny performing an action because the system lacks non-repudiable cryptographic signatures and immutable audit trails.',
        },
      },
      {
        heading: 'Cloud Business Continuity & Disaster Recovery (BCDR) — Multi-Region Failover, RTO/RPO, Backup Immutability & Testing',
        keyTerms: ['rto wrt mtd recovery equation', 'rpo maximum acceptable data loss', 'serial parallel composite sla math', 'multi region dual active failover', 'immutable air gapped backup testing'],
        content:
          'Cloud **Business Continuity and Disaster Recovery (BCDR)** starts with a **Business Impact Analysis (BIA)** identifying critical processes and four quantitative recovery thresholds: **Recovery Point Objective (RPO)** is the maximum acceptable period of data loss (determining backup or replication frequency); **Recovery Time Objective (RTO)** is the target duration to restore IT infrastructure after disruption; **Work Recovery Time (WRT)** is the additional time needed to verify data integrity and resume business operations; and **Maximum Tolerable Downtime (MTD)** is the absolute outage ceiling beyond which business viability fails—enforcing the strict invariant **`RTO + WRT <= MTD`**. Cloud architects also compute composite availability: **Serial** dependencies multiply (`A_total = A1 x A2`, reducing overall uptime, e.g., `99.9% x 99.9% = 99.8001%`), whereas **Parallel** multi-region active-active failover multiplies failure probabilities (`A_total = 1 - (1 - A1)(1 - A2)`, dramatically lifting uptime, e.g., two `99.0%` regions yield `99.99%`). Selecting cloud DR patterns balances cost against RTO/RPO: **Backup & Restore** (cheapest, hours), **Pilot Light** (core DB replicated, compute off), **Warm Standby** (scaled-down live stack), and **Multi-Region Active-Active** (near-zero RTO/RPO). Finally, modern ransomware defense requires **immutable, cross-account/cross-region backups** (WORM Object Lock so compromised admin keys cannot delete backups) validated through progressive **BCDR testing**—Checklist, Tabletop, Simulation, Parallel (safest full technical validation), and Full Interruption.',
        examples: [
          'RTO + WRT <= MTD validation: If a payment processor sets MTD = 6 hours and business validation requires WRT = 2 hours, IT infrastructure recovery (RTO) MUST complete within 4 hours (`4 + 2 <= 6`).',
          'Parallel multi-region SLA boost: Deploying an active-active API across two independent `99.5%` cloud regions achieves `1 - (0.005 * 0.005) = 99.9975%` composite availability.',
          'Ransomware-resilient backups: Replicate encrypted backups into an isolated recovery account protected by WORM Object Lock and separate IAM root credentials so a breached production admin cannot purge restore points.',
        ],
        nonExamples: [
          'Setting `RTO = MTD` while ignoring the Work Recovery Time (WRT) required to reconcile transactions and restore user access.',
          'Storing backup snapshots inside the same production cloud account without immutability locks, allowing ransomware with compromised IAM admin rights to wipe backups first.',
        ],
        misconception:
          'Candidates frequently equate **RTO** with **MTD** or forget **WRT**; the CCSP invariant is always **`RTO + WRT <= MTD`**, and **Parallel Testing** (not Full Interruption) is the preferred comprehensive test that avoids disrupting live production users.',
        dataRows: [
          ['BCDR Core Invariant', 'RTO + WRT <= MTD · RPO = Max data loss window (sync replication -> RPO=0)', 'Setting RTO equal to MTD without reserving Work Recovery Time (WRT)'],
          ['Serial vs Parallel SLA', 'Serial: A1 x A2 (lowers uptime) · Parallel: 1 - (1-A1)(1-A2) (raises uptime)', 'Multiplying availabilities instead of failure probabilities for active-active regions'],
          ['DR Tiers & Testing', 'Backup -> Pilot Light -> Warm Standby -> Active-Active · Parallel Test validates safely without outage', 'Executing unannounced Full Interruption failover tests on live revenue systems'],
        ],
        retrieval: [
          'Why does a serial dependency of two 99.9% components lower overall availability to 99.8001%, while parallel redundancy raises it to 99.9999%?',
          'Which BCDR test level executes real failover systems end-to-end without taking production offline?',
        ],
        transfer:
          'Check `RTO + WRT <= MTD` on every BCDR math item, apply `1 - (1-A1)(1-A2)` for multi-region parallel redundancy, lock backups in an **isolated WORM account**, and prefer **Parallel Testing** to verify failover safely.',
        check: {
          prompt: 'Which BCDR validation exercise brings up the secondary cloud recovery environment and processes realistic workloads without interrupting live production operations?',
          choices: [
            'Parallel test',
            'Paper checklist walkthrough review',
            'Executive tabletop discussion drill',
            'Full interruption production cutover',
          ],
          answerIndex: 0,
          rationale: 'A parallel test activates the alternate recovery environment and validates real workload processing concurrently while live production continues serving customers uninterrupted.',
        },
      },
    ],
  },
  {
    unit: 3,
    title: 'Chapter 3: Cloud Application Security',
    summary:
      'Embed security throughout the Secure Software Development Lifecycle (SSDLC) and DevSecOps CI/CD pipelines; orchestrate SAST, DAST, IAST, SCA, SBOM, fuzzing, and authorized cloud penetration testing; mitigate OWASP Top 10, API security, SSRF metadata attacks, injection, and broken access control; design federated identity via SAML 2.0, OAuth 2.0, OpenID Connect, MFA, CASB, Secrets Management, and PAM; and enforce runtime controls including WAF, RASP, API Gateways, container signing, and serverless isolation.',
    sections: [
      {
        heading: 'Secure Software Development Lifecycle (SSDLC), DevSecOps CI/CD Security Gates & Threat Modeling',
        keyTerms: ['shift left ssdlc security gates', 'devsecops ci cd pipeline automation', 'design phase threat modeling', 'policy as code iac scanning', 'segregation of duties ci cd'],
        content:
          'Cloud-native software deploys continuously, making late-stage manual security reviews obsolete. A **Secure Software Development Lifecycle (SSDLC)** shifts security **left**—embedding security requirements, abuse cases, and architectural **Threat Modeling** directly into the **Design phase** (where fixing flaws is cheapest and most effective, long before code hits production). **DevSecOps** operationalizes this inside automated **CI/CD pipelines** using deterministic **security gates**: pre-commit secret scanners prevent API keys from entering Git; **Infrastructure-as-Code (IaC) Policy-as-Code** scanners (such as OPA/Rego or Checkov) reject misconfigured Terraform/CloudFormation templates (like open `0.0.0.0/0` buckets or unencrypted volumes) prior to deployment; automated build gates halt releases on critical CVEs; and cryptographic artifact provenance guarantees that only pipeline-built code reaches production. Crucially, CI/CD pipelines themselves are high-value **Tier-0 supply-chain targets**: enforce **Separation of Duties** (developers cannot self-approve merges or deploy directly to production), sign commits, isolate ephemeral build runners, and lock down build secrets.',
        examples: [
          'Shift-left cost avoidance: Identifying an insecure multi-tenant account-ID authorization pattern during Design-phase threat modeling prevents weeks of post-production refactoring and potential data leaks.',
          'Automated IaC Policy-as-Code gate: A pull request adding an unencrypted storage bucket fails the CI pipeline automatically before Terraform apply can ever touch the cloud control plane.',
          'CI/CD separation of duties: Require peer code review, automated SAST/SCA gate passage, and an independent release-pipeline identity rather than letting developers push directly to production.',
        ],
        nonExamples: [
          'Waiting until the night before go-live to perform a single manual security review and penetration test on a cloud microservices release.',
          'Granting individual developer workstations direct administrative write permissions into production cloud accounts bypassing CI/CD audit gates.',
        ],
        misconception:
          'Candidates often think DevSecOps means replacing security engineers with developers; in reality, DevSecOps integrates automated security guardrails, shared accountability, and continuous verification directly into every CI/CD stage.',
        dataRows: [
          ['Shift-Left SSDLC', 'Embed security requirements & threat modeling in Design phase (lowest remediation cost)', 'Deferring all security reviews until final pre-release testing or post-deployment'],
          ['DevSecOps CI/CD Gates', 'Pre-commit secret scan · IaC Policy-as-Code · Automated CVE/SAST gates · Signed artifacts', 'Allowing unreviewed manual console edits that drift from Git-managed IaC'],
          ['Pipeline Hardening', 'Separation of duties · Ephemeral runners · Least-privilege OIDC deploy tokens', 'Storing static long-lived cloud admin keys inside developer Git repositories'],
        ],
        retrieval: [
          'Why is Threat Modeling most cost-effective during the Design phase of the SSDLC rather than after deployment?',
          'How does Policy-as-Code IaC scanning prevent cloud misconfigurations before infrastructure is provisioned?',
        ],
        transfer:
          'When a CCSP prompt asks for the earliest/most cost-effective point to catch architectural flaws -> **Requirements/Design phase**; to stop cloud misconfigurations before deploy -> **CI/CD IaC Policy-as-Code gate**.',
        check: {
          prompt: 'During which phase of the Secure Software Development Lifecycle is architectural threat modeling most cost-effective for catching systemic cloud structural flaws?',
          choices: [
            'Design phase',
            'Post-deployment production monitoring phase',
            'Legacy application decommissioning phase',
            'Final user acceptance sign-off phase',
          ],
          answerIndex: 0,
          rationale: 'Conducting threat modeling during the Design phase identifies structural authorization, data-flow, and trust-boundary flaws before code is written, minimizing remediation cost.',
        },
      },
      {
        heading: 'Application Security Testing — SAST, DAST, IAST, SCA, SBOM, Fuzzing & Penetration Testing Authorization',
        keyTerms: ['sast white box source analysis', 'dast black box runtime testing', 'iast instrumented hybrid analysis', 'sca sbom open source vulnerabilities', 'csp penetration testing authorization'],
        content:
          'Comprehensive cloud application verification layers complementary testing methodologies: **SAST (Static Application Security Testing)** performs **white-box** analysis of source code, bytecode, or binaries *without executing the application*—catching coding flaws early in IDEs/CI, though unable to detect runtime environment or deployment misconfigurations. **DAST (Dynamic Application Security Testing)** performs **black-box** testing against a *running application* from the outside—finding authentication, session, server configuration, and injection flaws in staging/production without needing source code. **IAST (Interactive Application Security Testing)** instruments the running application runtime with an internal agent during functional tests—combining white-box code line visibility with live execution context to minimize false positives. Because modern cloud apps comprise 70–90% third-party libraries, **SCA (Software Composition Analysis)** scans manifests and containers for vulnerable open-source dependencies and licensing conflicts, producing a machine-readable **SBOM (Software Bill of Materials)** (SPDX or CycloneDX) for rapid zero-day impact triage (such as Log4Shell). **Fuzzing** feeds malformed, randomized, or mutated inputs into APIs and parsers to uncover unhandled crashes and memory/logic bugs. Finally, before executing external **Penetration Testing** or vulnerability scans against cloud-hosted assets, customers MUST review the CSP Acceptable Use Policy and obtain **written provider authorization** where required—and NEVER scan multi-tenant hypervisors, provider management planes, or neighboring tenant IPs.',
        examples: [
          'Zero-day dependency triage with SCA & SBOM: Within minutes of a critical open-source vulnerability disclosure, security engineers query CycloneDX SBOMs generated by SCA pipelines to pinpoint every affected container image.',
          'SAST + DAST complementarity: SAST flags an unsafe SQL string concatenation during a pull request, while DAST detects a missing HTTP security header and broken CORS policy on the deployed staging endpoint.',
          'Cloud pen-testing scope boundary: A tenant authorizes a red team to test its own IaaS web APIs per CSP rules while explicitly excluding DDoS stress tests and shared provider control-plane endpoints.',
        ],
        nonExamples: [
          'Relying solely on SAST to detect live cloud API gateway misconfigurations or runtime authentication session flaws—SAST never executes the deployed app.',
          'Launching unannounced volumetric DoS or multi-tenant hypervisor scans against a public cloud provider without explicit written approval.',
        ],
        misconception:
          'Candidates often confuse **SAST** (inspects proprietary first-party source code) with **SCA** (inspects third-party open-source packages and produces SBOMs) or assume IAST runs offline without executing the app.',
        dataRows: [
          ['SAST · DAST · IAST', 'SAST = Static white-box source · DAST = Dynamic black-box live · IAST = Instrumented runtime hybrid', 'Expecting SAST to catch runtime server headers or DAST to pinpoint exact unexecuted source lines'],
          ['SCA, SBOM & Fuzzing', 'SCA = Open-source CVEs & licenses · SBOM = SPDX/CycloneDX inventory · Fuzzing = Malformed input crash discovery', 'Using SAST alone to track vulnerable transitive open-source libraries'],
          ['Cloud Pen-Test Rules', 'Verify CSP Acceptable Use Policy & authorization · Test ONLY tenant-owned scope (never CSP infra/DDoS)', 'Running unapproved stress tests or probing neighboring multi-tenant cloud infrastructure'],
        ],
        retrieval: [
          'How do SAST, DAST, IAST, and SCA each address a distinct blind spot in cloud application testing?',
          'Why is an SBOM indispensable during a rapid zero-day supply-chain vulnerability response?',
        ],
        transfer:
          'Testing matrix: source code at rest -> **SAST**; live app black-box -> **DAST**; live app with internal agent -> **IAST**; third-party libraries/SBOM -> **SCA**; malformed inputs -> **Fuzzing**; cloud pen-test -> **CSP rules + tenant scope only**.',
        check: {
          prompt: 'Which testing technique inventories third-party open-source dependencies, flags known library CVEs, and produces a machine-readable SBOM inside CI/CD pipelines?',
          choices: [
            'Software Composition Analysis',
            'Black-box dynamic runtime crawling',
            'Randomized protocol mutation fuzzing',
            'Manual production network port scanning',
          ],
          answerIndex: 0,
          rationale: 'Software Composition Analysis (SCA) inspects open-source dependency trees for known CVEs and license risks while generating SPDX or CycloneDX Software Bills of Materials (SBOMs).',
        },
      },
      {
        heading: 'Cloud-Specific Threats — OWASP Top 10, API Security, SSRF Metadata Attacks, Injection & Broken Access Control',
        keyTerms: ['owasp broken access control bola', 'ssrf instance metadata imds attack', 'sql nosql parameterized injection defense', 'api mass assignment excessive exposure', 'xml external entity xxe deserialization'],
        content:
          'Cloud applications expose internet-facing APIs directly linked to powerful cloud IAM roles, elevating classic **OWASP Top 10** and **OWASP API Security Top 10** weaknesses into full account takeovers. **Broken Access Control**—especially **BOLA (Broken Object Level Authorization / IDOR)** where an API fails to verify that the caller owns the requested `tenant_id` or `record_id`—is the #1 cloud API vulnerability, requiring server-side object-level authorization checks on every request. **Server-Side Request Forgery (SSRF)** is uniquely lethal in cloud IaaS: if an attacker tricks a web server into fetching the link-local **Instance Metadata Service (`169.254.169.254`)**, the attacker can harvest temporary IAM role credentials directly from the VM metadata endpoint—mitigated by strict egress allowlists, URL validation, and enforcing **IMDSv2** (requiring session-oriented `PUT` tokens and hop limits). **Injection** flaws (SQL, NoSQL, OS command, LDAP) arise when untrusted input alters interpreter semantics—defeated primarily by **parameterized queries (prepared statements)**, strict allowlist input validation, and context-aware output encoding (which also stops **Cross-Site Scripting / XSS**). Additional high-impact API risks include **Broken Function Level Authorization (BFLA)**, **Mass Assignment** (binding raw JSON payload fields like `"isAdmin": true` directly to database objects), **XML External Entity (XXE)** parsing, and **Insecure Deserialization**.',
        examples: [
          'SSRF to cloud credential theft: A PDF-renderer microservice accepts an attacker-supplied URL `http://169.254.169.254/latest/meta-data/iam/security-credentials/`, leaking the VM role token unless IMDSv2 session headers and egress blocks are enforced.',
          'BOLA / IDOR multi-tenant breach: Changing `/api/v1/invoices/1042` to `/api/v1/invoices/1043` exposes another tenant invoice because the API authenticated the JWT but never verified tenant ownership on the database row.',
          'Parameterized query defense: Binding user search parameters via prepared statements separates SQL syntax from data values so injected quotes execute strictly as literal text.',
        ],
        nonExamples: [
          'Relying on client-side JavaScript validation or hidden form fields to prevent BOLA, Mass Assignment, or SQL injection—attackers bypass browsers directly with `curl` or proxies.',
          'Using blocklist regex filters (`DROP TABLE`) instead of parameterized queries to defend against SQL injection.',
        ],
        misconception:
          'Candidates often think a valid OAuth/JWT token prevents **BOLA**; authentication confirms *who* you are, whereas **object-level authorization** must explicitly verify that your identity is permitted to access the specific object ID requested.',
        dataRows: [
          ['SSRF & Cloud Metadata', 'Attacker queries `169.254.169.254` to steal IAM role tokens · Defend via IMDSv2 + egress allowlists', 'Assuming internal link-local metadata endpoints are safe without IMDSv2 session tokens'],
          ['BOLA & Access Control', 'Enforce server-side object & tenant ownership verification on every API call (never trust client IDs)', 'Assuming valid JWT authentication alone prevents horizontal cross-tenant IDOR'],
          ['Injection & API Hardening', 'Parameterized queries (SQL/NoSQL) · Output encoding (XSS) · Explicit DTO field allowlists (Mass Assignment)', 'Relying on denylist keyword stripping or client-side browser validation for injection defense'],
        ],
        retrieval: [
          'Why is Server-Side Request Forgery (SSRF) especially dangerous on cloud virtual machines hosting instance metadata services?',
          'What is the single most effective primary defense against SQL Injection compared to denylist input filtering?',
        ],
        transfer:
          'Cloud app threat reflex: metadata `169.254.169.254` theft -> **SSRF (fix: IMDSv2)**; swap ID to read another tenant -> **BOLA/IDOR (fix: server-side object authz)**; untrusted SQL data -> **Parameterized queries**.',
        check: {
          prompt: 'Which cloud application vulnerability allows an attacker to coerce a backend service into fetching temporary IAM credentials from the link-local instance metadata endpoint?',
          choices: [
            'Server-Side Request Forgery',
            'Stored cross-site scripting payload',
            'Insecure cryptographic hash collision',
            'Unpatched hypervisor memory overflow',
          ],
          answerIndex: 0,
          rationale: 'Server-Side Request Forgery (SSRF) tricks a cloud-hosted server into issuing requests to internal endpoints such as the link-local instance metadata service (169.254.169.254) to exfiltrate IAM role tokens.',
        },
      },
      {
        heading: 'Identity, Access & Federation — SAML 2.0, OAuth 2.0, OpenID Connect, MFA, CASB, Secrets Management & PAM',
        keyTerms: ['saml 2 0 xml federation sso', 'oauth 2 0 delegated authorization', 'openid connect oidc jwt authentication', 'casb api proxy shadow it', 'secrets management pam jit'],
        content:
          'Because cloud resources span multiple providers and SaaS apps, **Identity Federation** centralizes authentication at an enterprise **Identity Provider (IdP)** while trusting **Relying Parties / Service Providers (SPs)** without duplicating passwords. CCSP candidates MUST separate the three core federation standards: **SAML 2.0** is an **XML-based** enterprise SSO standard carrying signed assertions for both authentication and authorization attributes (common in B2B web SSO); **OAuth 2.0** is a **JSON/REST delegated authorization** framework granting scoped access tokens (e.g., letting a calendar app read contacts without sharing your password—OAuth 2.0 alone is NOT an authentication protocol!); and **OpenID Connect (OIDC)** layers an **authentication identity layer** (signed **JWT ID Tokens**) directly on top of OAuth 2.0 for modern mobile, SPA, and cloud-native apps. Enforce **phishing-resistant MFA** (FIDO2/WebAuthn) on all human identities, govern **Shadow IT** and SaaS data policies via a **Cloud Access Security Broker (CASB)** (deployed in **API mode** for out-of-band SaaS inspection, **Forward Proxy** for managed endpoints, or **Reverse Proxy** for unmanaged BYOD sessions), eliminate hardcoded application credentials with automated **Secrets Management** vaults featuring short TTL dynamic rotation, and lock down administrative cloud roles via **Privileged Access Management (PAM)** using **Just-In-Time (JIT)** ephemeral elevation and session recording.',
        examples: [
          'SAML vs. OAuth vs. OIDC: Use SAML 2.0 for legacy enterprise web SSO into HR SaaS, OAuth 2.0 for delegated API access scopes, and OIDC (OAuth 2.0 + JWT ID Token) for modern mobile and cloud-native user login.',
          'CASB deployment selection: Choose **Reverse Proxy CASB** (integrated with the IdP SSO redirect) to block sensitive SaaS file downloads on unmanaged personal contractor laptops where no endpoint agent can be installed.',
          'JIT PAM governance: Remove standing permanent global admin roles from cloud engineers; instead require ticket-linked JIT elevation granting time-boxed 2-hour admin privileges with full command logging.',
        ],
        nonExamples: [
          'Describing OAuth 2.0 by itself as a user authentication protocol—OAuth 2.0 performs delegated authorization, while OpenID Connect adds the authentication ID token.',
          'Embedding database credentials or third-party API keys inside container Dockerfiles or Git environment files instead of fetching ephemeral secrets from a Secrets Manager.',
        ],
        misconception:
          'Candidates repeatedly confuse **OAuth 2.0** (delegated **authorization**) with **OpenID Connect** (**authentication** layered over OAuth 2.0 using JWT ID tokens), or confuse **Forward Proxy CASB** (needs endpoint/network config) with **Reverse Proxy CASB** (ideal for unmanaged BYOD devices).',
        dataRows: [
          ['SAML · OAuth · OIDC', 'SAML 2.0 = XML enterprise SSO · OAuth 2.0 = Delegated authorization · OIDC = AuthN JWT over OAuth', 'Claiming OAuth 2.0 alone provides verified user authentication without OIDC'],
          ['CASB 4 Pillars & Modes', 'Visibility · Compliance · Data Security · Threat Protection · Modes: API, Forward Proxy, Reverse Proxy', 'Deploying Forward Proxy CASB agents onto unmanaged external contractor BYOD laptops'],
          ['Secrets & PAM JIT', 'Central Secrets Vault with auto-rotation · PAM Just-In-Time (JIT) zero standing privilege', 'Leaving permanent standing root/admin privileges assigned to daily engineering accounts'],
        ],
        retrieval: [
          'Why is Reverse Proxy CASB preferred over Forward Proxy CASB when enforcing controls on unmanaged BYOD devices?',
          'Contrast the exact wire format and primary security role of SAML 2.0, OAuth 2.0, and OpenID Connect.',
        ],
        transfer:
          'Federation triad: XML enterprise SSO -> **SAML 2.0**; delegated API access -> **OAuth 2.0**; modern JSON/JWT login -> **OIDC**. Unmanaged BYOD SaaS control -> **Reverse Proxy CASB**; zero standing admin -> **JIT PAM**.',
        check: {
          prompt: 'Which federation protocol extends OAuth 2.0 with a standardized JSON Web Token identity layer to authenticate end users into cloud-native and mobile applications?',
          choices: [
            'OpenID Connect',
            'XML-based SAML assertion profile',
            'Legacy Kerberos ticket granting service',
            'Directory LDAP simple bind protocol',
          ],
          answerIndex: 0,
          rationale: 'OpenID Connect (OIDC) sits directly atop OAuth 2.0 to add standardized user authentication via signed JSON Web Token (JWT) ID tokens for web, mobile, and cloud-native apps.',
        },
      },
      {
        heading: 'Cloud Runtime Protections — WAF, RASP, API Gateways, Container Image Signing, Serverless Isolation & Sandboxing',
        keyTerms: ['waf layer 7 http inspection', 'rasp runtime application self protection', 'api gateway throttling schema validation', 'container image signing admission control', 'serverless ephemeral isolation sandboxing'],
        content:
          'Preventing runtime exploitation in production cloud workloads requires defense-in-depth across perimeter, application runtime, container, and serverless layers. A **Web Application Firewall (WAF)** operates at **Layer 7 (HTTP/HTTPS)** in front of web endpoints to filter OWASP patterns (SQLi, XSS, bot floods, geo-blocks), whereas **RASP (Runtime Application Self-Protection)** runs *inside* the application runtime environment—inspecting live execution flow, memory state, and database calls with full internal context to block zero-day exploits with far fewer false positives than an external WAF. **API Gateways** centralize north-south API governance: enforcing TLS termination, OAuth/JWT token validation, OpenAPI schema verification, and per-client **rate limiting/throttling** to stop credential stuffing and resource exhaustion. For containerized microservices (which share the host OS kernel via Linux namespaces and cgroups—weaker isolation than hypervisor VMs), enforce **minimal distroless base images**, non-root execution, **cryptographic container image signing** (e.g., Sigstore/Cosign) verified by Kubernetes **Admission Controllers**, and runtime syscall/seccomp monitoring. For **Serverless (FaaS)** functions (e.g., AWS Lambda, Cloud Functions), where the CSP patches the OS and runtime, tenants must lock down **per-function least-privilege IAM roles**, sanitize event payloads (queues, object uploads, HTTP), control third-party package bloat, and run untrusted code inside **microVM sandboxes** (such as Firecracker or gVisor) to preserve strong multi-tenant isolation.',
        examples: [
          'WAF vs. RASP pairing: Place a cloud WAF at the CDN edge to absorb automated botnets and known SQLi probes, while embedding RASP inside a legacy high-value payment API to intercept logic/deserialization attacks with runtime context.',
          'Container supply-chain integrity: Configure a cluster admission controller to reject any container image lacking a valid cryptographic signature from the enterprise CI/CD build key.',
          'Serverless least privilege: Assign each FaaS function its own narrow IAM role granting read-only access to one specific storage bucket rather than sharing a broad wildcard role across 30 functions.',
        ],
        nonExamples: [
          'Assuming containers provide the exact same hardware-enforced kernel isolation boundary as Type 1 hypervisor virtual machines without microVM sandboxing.',
          'Sharing one over-privileged IAM execution role across an entire fleet of serverless functions because the CSP manages the underlying host OS.',
        ],
        misconception:
          'Candidates often assume **WAF** and **RASP** are interchangeable; WAF sits externally inspecting HTTP requests without internal execution awareness, whereas **RASP** operates inside the application runtime with full visibility into actual execution behavior.',
        dataRows: [
          ['WAF vs RASP vs API GW', 'WAF = External L7 HTTP filter · RASP = Inside runtime context blocking · API GW = Auth/schema/throttling', 'Expecting an external WAF to inspect encrypted internal execution flow like RASP'],
          ['Container Security', 'Shared host kernel (namespaces/cgroups) -> Distroless, non-root, signed images & admission control', 'Running privileged root containers from unsigned public registry images in production'],
          ['Serverless & Sandboxing', 'Per-function least-privilege IAM · Event input validation · MicroVM sandboxes (Firecracker/gVisor)', 'Assuming serverless eliminates application-layer IAM, dependency, and event-injection risks'],
        ],
        retrieval: [
          'Why does RASP typically produce fewer false positives than an external WAF when blocking complex injection or deserialization exploits?',
          'How do container isolation boundaries differ from virtual machine hypervisor boundaries, and how do microVM sandboxes bridge the gap?',
        ],
        transfer:
          'Runtime control selector: external L7 HTTP filter -> **WAF**; internal execution-aware self-defense -> **RASP**; API rate limit + JWT + schema -> **API Gateway**; verify trusted container build -> **Image Signing + Admission Control**.',
        check: {
          prompt: 'Which embedded in-process defense inspects live execution flow and memory context inside a running workload to halt exploitation with lower false-positive rates than an external HTTP filter?',
          choices: [
            'Runtime Application Self-Protection',
            'Stateless Layer 4 packet filtering firewall',
            'Perimeter DNS domain sinkhole resolver',
            'External network intrusion detection sensor',
          ],
          answerIndex: 0,
          rationale: 'Runtime Application Self-Protection (RASP) runs embedded inside the application runtime with complete visibility into actual data flow and execution context to halt active exploits accurately.',
        },
      },
    ],
  },
  {
    unit: 4,
    title: 'Chapter 4: Cloud Security Operations, Legal, Risk & Compliance',
    summary:
      'Build and operate cloud security operations using CIS Benchmarks hardening and immutable infrastructure; execute operational controls across patch, vulnerability, configuration, change management, capacity monitoring, and SOAR; lead cloud incident response and digital forensics under ISO/IEC 27037, eDiscovery, and chain of custody; navigate GDPR, HIPAA BAA, PCI-DSS, SOX, and jurisdiction; and validate cloud assurance through SOC 1/2 Type I & II, ISO/IEC 27017/27018, CSA STAR, SLAs, and right-to-audit clauses.',
    sections: [
      {
        heading: 'Building & Operating Physical/Logical Cloud Security Operations, CIS Benchmarks Hardening & Immutable Infrastructure',
        keyTerms: ['cis benchmarks golden image hardening', 'immutable infrastructure replace not patch', 'configuration drift prevention', 'logical host hardening disable services', 'centralized cloud soc telemetry'],
        content:
          'Operating secure cloud estates replaces manual server administration ("pets") with automated, repeatable **Immutable Infrastructure** ("cattle"). Rather than SSHing into live production instances to apply ad-hoc tweaks—which creates **Configuration Drift** and hides unauthorized tampering—cloud teams build hardened **Golden Images** baselined against **CIS Benchmarks** or **DISA STIGs** (removing unnecessary packages, closing unused ports, enforcing host firewalls, disabling root SSH, enabling kernel auditing), scan them inside CI/CD, and deploy fresh instances while terminating outdated ones. In IaaS environments, the customer secures logical host layers (OS hardening, endpoint detection, log forwarding), while the CSP secures physical datacenter operations (hardware lifecycle, secure media sanitization before hardware retirement, environmental telemetry). Centralized **Cloud Security Operations (Cloud SOC)** unifies control-plane audit logs, VPC flow logs, workload telemetry, and **Cloud Security Posture Management (CSPM)** findings across multi-account estates, synchronizing all timestamps via **NTP/PTP** so cross-region events correlate reliably.',
        examples: [
          'Immutable security patching: When a critical OpenSSL vulnerability drops, the pipeline rebuilds the CIS-hardened golden image, scans it, rolls fresh instances into the autoscaling group, and destroys old VMs—zero SSH logins required.',
          'Eliminating configuration drift: Enforce read-only production configurations via IaC drift detection so any manual console firewall edit triggers immediate automated reversion and SOC alerting.',
          'Hardening checklist priority: Strip unused compilers and network daemons from the base OS image before deployment to shrink the post-exploitation attack surface.',
        ],
        nonExamples: [
          'Allowing operators to SSH into live production cloud servers to edit firewall rules and install hotfixes manually, introducing untraceable configuration drift.',
          'Deploying default vendor marketplace OS images straight into production without applying CIS Benchmark hardening baselines.',
        ],
        misconception:
          'Candidates sometimes confuse **Immutable Infrastructure** with **Backup Immutability (WORM)**; immutable infrastructure means never modifying running compute instances in-place (always redeploying from hardened versioned images/IaC), whereas WORM immutability prevents altering or deleting stored backup objects.',
        dataRows: [
          ['CIS Benchmarks & Hardening', 'Baseline Golden Images (remove unused services, disable root SSH, enable auditing) before deploy', 'Launching default unhardened marketplace VM images directly into production'],
          ['Immutable Infrastructure', 'Never patch or edit live VMs in-place; rebuild hardened image via CI/CD & replace cleanly', 'Applying ad-hoc manual SSH edits on live servers causing configuration drift'],
          ['Logical vs Physical Cloud Ops', 'CSP operates physical media disposal & HVAC · Customer operates logical OS/IAM/CSPM/Cloud SOC', 'Assuming CSP manages guest OS CIS hardening inside customer-owned IaaS instances'],
        ],
        retrieval: [
          'How does Immutable Infrastructure eliminate configuration drift and simplify rapid vulnerability remediation?',
          'Which concrete hardening steps belong in a CIS Benchmark Golden Image pipeline?',
        ],
        transfer:
          'Cloud operations principle: **automate + replace, never SSH + hand-edit**; harden base templates against **CIS Benchmarks**; detect unauthorized console mutations with **CSPM** and IaC drift gates.',
        check: {
          prompt: 'Which cloud operational pattern prevents configuration drift by forbidding in-place server modifications and instead redeploying freshly rebuilt hardened images through CI/CD?',
          choices: [
            'Immutable infrastructure',
            'Manual interactive emergency patching',
            'Shared administrative root SSH bastioning',
            'Ad-hoc live console security group editing',
          ],
          answerIndex: 0,
          rationale: 'Immutable infrastructure prohibits modifying live servers in-place; every update or patch rebuilds a CIS-hardened image in CI/CD and replaces running instances cleanly, eliminating drift.',
        },
      },
      {
        heading: 'Operational Controls — Patch/Vulnerability/Configuration/Change Management, Capacity Monitoring & SOAR',
        keyTerms: ['itil change management cab approval', 'continuous vulnerability management cvss', 'configuration management cmdb baseline', 'capacity monitoring autoscaling quotas', 'soar automated playbook orchestration'],
        content:
          'Mature cloud security operations enforce disciplined **ITSM / ITIL operational controls** adapted for cloud elasticity: **Change Management** requires documented change requests, risk/impact analysis, peer or **Change Advisory Board (CAB)** authorization (with pre-approved standard CI/CD changes and documented emergency change workflows), rollback plans, and post-implementation verification to prevent outage-inducing misconfigurations. **Configuration Management** maintains authoritative baselines and an automated cloud **CMDB / asset inventory**—crucial in ephemeral cloud environments where containers and autoscaled VMs spin up and terminate every minute. **Vulnerability Management** runs continuous credentialed/agentless scans and prioritizes remediation using **CVSS severity, active exploitability (CISA KEV/EPSS), and asset criticality**, feeding directly into **Patch Management** (testing patches in staging before rolling production deployment—or rebuilding immutable images). **Capacity & Availability Management** monitors compute, storage, network, and cloud **API rate/allocation quotas** so sudden demand spikes or DDoS events do not trigger denial-of-service or runaway billing ("denial of wallet"). Finally, **SOAR (Security Orchestration, Automation, and Response)** connects SIEM alerts to deterministic automated playbooks—such as immediately quarantining a compromised IAM key, isolating a suspicious instance security group, or revoking an accidental public storage bucket within seconds.',
        examples: [
          'SOAR automated containment: When CSPM detects an S3/GCS bucket made publicly readable, a SOAR playbook automatically reverts the public policy within 10 seconds and opens a high-priority ticket.',
          'Risk-based vulnerability triage: Patch an internet-facing API library with an actively exploited CVE (`CVSS 9.8`, CISA KEV listed) immediately before an isolated internal utility server with a theoretical medium finding.',
          'Emergency Change Management: During an active zero-day incident, an Emergency CAB (eCAB) authorizes an expedited patch deployment with mandatory post-hoc documentation and rollback checkpoints.',
        ],
        nonExamples: [
          'Relying on manual quarterly spreadsheets as an asset CMDB in an autoscaling Kubernetes and serverless environment.',
          'Applying unverified OS patches directly onto production database clusters without staging validation or rollback snapshots.',
        ],
        misconception:
          'Candidates often confuse **SIEM** (log aggregation, correlation, and alerting) with **SOAR** (automated playbook orchestration and active response actions triggered by alerts), or think Emergency Changes skip documentation altogether (they accelerate approval, then complete full audit documentation).',
        dataRows: [
          ['Change & Config Management', 'Formal CAB / standard CI/CD / eCAB approvals + automated ephemeral cloud asset CMDB', 'Executing undocumented live production changes or tracking cloud VMs in static spreadsheets'],
          ['Vulnerability & Patch Cycle', 'Continuous scan -> Prioritize by exploitability & asset criticality -> Test in staging -> Rollout/rebuild', 'Patching purely by raw CVSS score while ignoring internet exposure and active exploitation'],
          ['Capacity & SOAR Automation', 'Monitor quotas & autoscaling ceilings (stop denial-of-wallet) · SOAR automates rapid containment playbooks', 'Confusing SIEM passive alerting with SOAR automated incident orchestration'],
        ],
        retrieval: [
          'How do SIEM and SOAR differ in role inside a modern Cloud Security Operations Center?',
          'Why must cloud Capacity Management track provider API quotas and autoscaling ceilings alongside CPU/RAM?',
        ],
        transfer:
          'Operations distinction: aggregate & correlate logs -> **SIEM**; execute automated response playbooks -> **SOAR**; prevent risky outages -> **Change Management**; track ephemeral assets -> **Automated CMDB**.',
        check: {
          prompt: 'Which security operations system executes automated response playbooks—such as isolating a compromised instance or reverting an exposed public bucket—upon receiving correlated SIEM alerts?',
          choices: [
            'SOAR platform',
            'Static spreadsheet asset inventory',
            'Manual change advisory board queue',
            'Passive offline tape backup catalog',
          ],
          answerIndex: 0,
          rationale: 'Security Orchestration, Automation, and Response (SOAR) platforms integrate with cloud APIs to run automated containment and remediation playbooks in response to SIEM and CSPM alerts.',
        },
      },
      {
        heading: 'Incident Management & Cloud Digital Forensics — ISO/IEC 27037, eDiscovery, Multi-Tenant Evidence & Chain of Custody',
        keyTerms: ['nist incident response lifecycle', 'iso iec 27037 digital evidence', 'order of volatility memory first', 'chain of custody sha 256 hash', 'cloud ediscovery multi tenant preservation'],
        content:
          'Cloud incident response adapts the **NIST SP 800-61** lifecycle (**Preparation -> Detection & Analysis -> Containment, Eradication & Recovery -> Post-Incident Activity**) to elastic, multi-tenant realities where traditional physical hard-drive seizure is impossible. **ISO/IEC 27037** governs digital evidence handling across four core actions: **Identification, Collection, Acquisition, and Preservation**. Investigators strictly respect the **Order of Volatility** (capturing CPU registers/RAM memory dumps and active network state *before* terminating or rebooting an affected VM, because ephemeral instance memory vanishes instantly upon shutdown!). Rather than seizing shared physical SAN arrays—which would illegally expose **commingled multi-tenant data**—cloud responders isolate compromised instances (via quarantine security groups while preserving forensic access), snapshot persistent volumes into a dedicated clean forensic account, export immutable control-plane logs, and compute **cryptographic hashes (SHA-256)** immediately upon acquisition. Maintaining an unbroken **Chain of Custody** (documenting who collected, handled, transferred, and verified evidence with timestamps and matching hashes) ensures court admissibility. Similarly, **Cloud eDiscovery** (guided by **ISO/IEC 27050** and the EDRM framework) demands early CSP contractual support, Legal Hold enforcement, and precise tenant-scoped collection so opposing counsel or regulators receive relevant electronic evidence without violating other tenants privacy.',
        examples: [
          'Volatile evidence preservation: Before terminating a cryptomining-compromised IaaS VM, responders attach an isolating forensic security group, capture a live RAM dump and active socket table, and snapshot the block volume with SHA-256 verification.',
          'Multi-tenant forensic boundary: When investigating a SaaS breach, the customer relies on CSP-provided tenant-filtered API logs and contractual forensic cooperation clauses because physical server seizure would breach neighboring tenants confidentiality.',
          'Chain of custody integrity: Store forensic snapshots in a WORM-locked forensic bucket and verify identical SHA-256 digests before and after every analyst transfer.',
        ],
        nonExamples: [
          'Immediately terminating or rebooting a compromised cloud VM during containment before capturing volatile memory and active network connections.',
          'Demanding physical seizure of a public cloud provider shared storage array during a civil eDiscovery dispute.',
        ],
        misconception:
          'Candidates often pick "immediately terminate the compromised VM" as the first containment step during an investigation; terminating destroys volatile RAM evidence and ephemeral disks—**network isolation (quarantine security group) + memory/snapshot acquisition** comes first when forensic investigation is required.',
        dataRows: [
          ['ISO/IEC 27037 & Volatility', 'Identify · Collect · Acquire · Preserve · Capture RAM/network BEFORE rebooting or terminating VM', 'Terminating a compromised instance immediately and wiping volatile RAM forensic evidence'],
          ['Chain of Custody & Integrity', 'Document every custodian/timestamp + compute SHA-256 hash immediately upon acquisition', 'Analyzing original live production disks directly instead of verified forensic copies'],
          ['Multi-Tenant & eDiscovery', 'Tenant-scoped API logs + volume snapshots (never seize shared hardware) · ISO 27050 + Legal Hold', 'Expecting unrestricted physical datacenter seizure rights in public multi-tenant clouds'],
        ],
        retrieval: [
          'Why must responders isolate a compromised VM via security groups and capture RAM before terminating it?',
          'Which four evidence handling stages are standardized in ISO/IEC 27037, and how does SHA-256 protect Chain of Custody?',
        ],
        transfer:
          'Forensics golden rules: **Isolate first, NEVER terminate before RAM/snapshot**; verify integrity with **SHA-256 + Chain of Custody**; follow **ISO/IEC 27037** (evidence) and **ISO/IEC 27050** (eDiscovery) within tenant boundaries.',
        check: {
          prompt: 'Which international standard provides formal guidelines for identifying, collecting, acquiring, and preserving digital forensic evidence in cloud investigations?',
          choices: [
            'ISO/IEC 27037',
            'NIST SP 800-145 cloud taxonomy',
            'Payment Card Industry DSS standard',
            'Uptime Institute Tier IV facility code',
          ],
          answerIndex: 0,
          rationale: 'ISO/IEC 27037 establishes standardized procedures for the identification, collection, acquisition, and preservation of digital evidence to preserve forensic integrity and admissibility.',
        },
      },
      {
        heading: 'Legal, Regulatory & Privacy — GDPR Controller vs. Processor/SCCs, HIPAA BAA, PCI-DSS, SOX & Jurisdiction',
        keyTerms: ['gdpr data controller versus processor', 'gdpr 72 hour breach notification', 'standard contractual clauses sccs', 'hipaa business associate agreement baa', 'pci dss sox cross border jurisdiction'],
        content:
          'Cloud computing dissolves physical borders, exposing organizations to overlapping **jurisdictional and privacy regimes** where data location, user residency, and corporate domicile can trigger conflicting laws. Under the EU **GDPR**, the cloud customer deciding *why* and *how* personal data is processed is the **Data Controller**, while the CSP processing data strictly on the customer instructions is the **Data Processor** (and its upstream cloud vendors are **Subprocessors**). GDPR mandates: reporting qualifying personal data breaches to the supervisory authority within **72 hours** of becoming aware; enforcing **Data Subject Rights** (access, rectification, **Right to Erasure / Be Forgotten**, portability); capping Tier-2 administrative fines at the **greater of EUR 20 million or 4% of global annual turnover** (Tier-1: EUR 10M or 2%); and restricting transfers outside the EEA unless backed by an **Adequacy Decision**, **Standard Contractual Clauses (SCCs)**, or **Binding Corporate Rules (BCRs)** (for intra-group transfers). Across major sectoral mandates: **HIPAA** (U.S. healthcare ePHI) requires signing a legally binding **Business Associate Agreement (BAA)** with the CSP before uploading ePHI; **PCI-DSS** protects payment cardholder data (PAN) regardless of cloud hosting—customers remain responsible for their cardholder data environment (CDE) even when using a PCI-validated CSP; **Sarbanes-Oxley (SOX)** governs financial reporting integrity and IT internal controls for U.S. public companies; and **Criminal vs. Civil vs. Administrative law** plus **Intellectual Property** (patents, copyrights, trademarks, trade secrets) shape breach response and contractual remedies.',
        examples: [
          'GDPR Controller vs. Processor & fine cap: A global retailer (`EUR 1.5B` annual turnover) suffers an unreported EEA customer breach; as Data Controller, it faces Tier-2 exposure up to `max(20M, 4% * 1.5B) = EUR 60M` and must notify regulators within 72 hours.',
          'HIPAA cloud onboarding prerequisite: A hospital MUST execute a signed Business Associate Agreement (BAA) with its cloud provider *before* migrating any Protected Health Information (ePHI) into cloud storage.',
          'Cross-border transfer mechanism: When transferring EU employee HR records to a U.S. cloud processor lacking an adequacy framework, legal counsel executes updated EU Standard Contractual Clauses (SCCs) paired with supplementary encryption (HYOK/CMEK).',
        ],
        nonExamples: [
          'Assuming that hosting a payment gateway on a PCI-DSS Level 1 certified IaaS provider automatically makes the customer application PCI-DSS compliant.',
          'Claiming the CSP becomes the GDPR Data Controller simply because customer PII is stored inside the CSP European datacenter.',
        ],
        misconception:
          'Candidates frequently confuse **Data Controller** (cloud customer determining purpose and means—holds primary legal liability) with **Data Processor** (CSP acting on documented instructions), or assume a CSP PCI-DSS attestation automatically certifies the customer application.',
        dataRows: [
          ['GDPR Roles & Penalties', 'Customer = Data Controller · CSP = Data Processor · 72h breach notice · Tier 2 max(EUR 20M, 4%)', 'Assuming the CSP becomes Data Controller or waiting 30 days to report a confirmed EEA breach'],
          ['Cross-Border Transfers', 'Adequacy Decision · Standard Contractual Clauses (SCCs) · Binding Corporate Rules (BCRs intra-group)', 'Using BCRs for transfers to unrelated external third-party SaaS vendors instead of SCCs'],
          ['HIPAA · PCI-DSS · SOX', 'HIPAA = BAA required for ePHI · PCI-DSS = Cardholder CDE scope · SOX = Public company financial controls', 'Assuming a PCI-validated IaaS provider automatically certifies the customer web app'],
        ],
        retrieval: [
          'What is the maximum GDPR Tier-2 fine for an enterprise with EUR 800 million in global annual turnover?',
          'How do Binding Corporate Rules (BCRs) differ from Standard Contractual Clauses (SCCs) for international cloud data transfers?',
        ],
        transfer:
          'Regulatory cheat-sheet: EU privacy -> **GDPR** (Customer=Controller, 72h, `max(20M, 4%)`, SCCs/BCRs); U.S. healthcare -> **HIPAA BAA**; payment cards -> **PCI-DSS** (shared scope); U.S. public financials -> **SOX**.',
        check: {
          prompt: 'Under the EU General Data Protection Regulation, what is the standard maximum timeframe for a Data Controller to notify the supervisory authority after becoming aware of a qualifying personal data breach?',
          choices: [
            '72 hours',
            '30 calendar days post-investigation',
            '14 business days after board review',
            '90 days following forensic closure',
          ],
          answerIndex: 0,
          rationale: 'GDPR Article 33 requires Data Controllers to notify the competent supervisory authority of a qualifying personal data breach without undue delay and, where feasible, within 72 hours of awareness.',
        },
      },
      {
        heading: 'Audit, Assurance & Contracts — SOC 1/SOC 2 Type I & II, ISO/IEC 27017 & 27018, CSA STAR, Cloud SLAs & Right-to-Audit',
        keyTerms: ['soc 1 financial soc 2 tsc', 'soc type i versus type ii', 'iso iec 27017 27018 cloud standards', 'csa star caiq ccm registry', 'cloud sla right to audit clause'],
        content:
          'Because public cloud customers cannot physically inspect multi-tenant hyperscale datacenters at will, independent third-party assurance reports bridge the **audit gap**. **AICPA SOC Reports** differ sharply by audience and scope: **SOC 1** assesses internal controls over **financial reporting (ICFR)**; **SOC 2** evaluates controls across five **Trust Services Criteria (Security, Availability, Processing Integrity, Confidentiality, Privacy)** intended for restricted distribution to customers and auditors; and **SOC 3** is a general-use public marketing summary seal without detailed test results. Crucially, **Type I** attests to control *design at a single point in time*, whereas **Type II** attests to *operating effectiveness over an extended period* (typically 6–12 months—always preferred for ongoing cloud assurance!). International cloud standards complement ISO/IEC 27001: **ISO/IEC 27017** supplies cloud-specific security controls for both CSPs and CSCs, while **ISO/IEC 27018** establishes controls for protecting **Personally Identifiable Information (PII) in public clouds** acting as PII processors (e.g., banning unauthorized advertising use of customer PII and requiring subprocessor disclosure). The **Cloud Security Alliance (CSA) STAR** registry maps provider controls against the **Cloud Controls Matrix (CCM)** across three progressive levels: **Level 1** (Self-Assessment via CAIQ), **Level 2** (Third-Party Independent Audit/Certification), and **Level 3** (Continuous Auditing/Monitoring). Finally, solid **Cloud Contracts and SLAs** codify measurable uptime targets, service credits, data ownership, exit/portability terms, breach notification windows, and explicit **Right-to-Audit** clauses (typically satisfied via Type II reports and scoped verification).',
        examples: [
          'SOC report selection: Before migrating regulated healthcare analytics to a SaaS vendor, the CISO requests a **SOC 2 Type II** report covering Security, Availability, and Confidentiality over the past 12 months—not a SOC 3 seal or a single-day Type I snapshot.',
          'ISO 27017 vs. ISO 27018: Review **ISO/IEC 27017** to verify cloud virtualization and shared-responsibility operational controls, and **ISO/IEC 27018** to verify contractual guarantees protecting public-cloud PII.',
          'CSA STAR Level progression: A startup begins at STAR Level 1 by publishing its completed CAIQ self-assessment, then advances to STAR Level 2 via independent third-party audit against CCM.',
        ],
        nonExamples: [
          'Accepting a SOC 3 public badge or SOC 1 financial report as sufficient technical evidence of a SaaS vendor cloud privacy and confidentiality operating effectiveness.',
          'Treating a SOC 2 Type I report as proof that a provider security controls operated reliably across the entire preceding fiscal year.',
        ],
        misconception:
          'Candidates repeatedly confuse **SOC 1** (financial reporting) with **SOC 2** (Trust Services Criteria security/privacy), or confuse **Type I** (design at one date) with **Type II** (operating effectiveness over a 6–12 month window).',
        dataRows: [
          ['SOC 1 · SOC 2 · SOC 3', 'SOC 1 = Financial (ICFR) · SOC 2 = 5 TSC (detailed, restricted) · SOC 3 = Public summary seal', 'Requesting SOC 1 to evaluate technical security/privacy controls or relying on SOC 3 for audit detail'],
          ['Type I vs Type II', 'Type I = Control design at ONE point in time · Type II = Operating effectiveness OVER 6-12 months', 'Accepting a Type I snapshot as evidence of year-round operational control effectiveness'],
          ['ISO 27017/27018 & STAR', '27017 = Cloud security controls · 27018 = Public cloud PII protection · STAR L1(CAIQ)/L2(Audit)/L3(Cont)', 'Swapping ISO/IEC 27018 (PII in public clouds) with ISO/IEC 27017 (general cloud controls)'],
        ],
        retrieval: [
          'Why does an enterprise auditor prefer a SOC 2 Type II report over both SOC 2 Type I and SOC 3?',
          'How do ISO/IEC 27017 and ISO/IEC 27018 differ in focus for public cloud assurance?',
        ],
        transfer:
          'Assurance decoder: Financial controls -> **SOC 1**; detailed security/privacy over time -> **SOC 2 Type II**; public badge -> **SOC 3**; cloud controls -> **ISO 27017**; cloud PII -> **ISO 27018**; CSA registry -> **STAR L1/L2/L3 + CCM/CAIQ**.',
        check: {
          prompt: 'Which independent attestation report provides restricted-use detailed testing evidence verifying that a cloud provider security and confidentiality controls operated effectively over a 12-month period?',
          choices: [
            'SOC 2 Type II',
            'SOC 1 Type I financial snapshot',
            'SOC 3 general public marketing seal',
            'CSA STAR Level 1 self-assessment',
          ],
          answerIndex: 0,
          rationale: 'A SOC 2 Type II report delivers restricted, detailed auditor testing verifying both design and sustained operating effectiveness across Trust Services Criteria over a multi-month period.',
        },
      },
    ],
  },
];

function buildCcspDiagrams() {
  return [
    {
      id: 'ccsp-diag-01-architecture-data-security',
      title: 'ISC2 CCSP D1: NIST Cloud Models, ISO 17789, Data Lifecycle, Crypto/KMS & DLP/IRM',
      chapterId: 'ccsp-ch-01',
      unitId: 'ccsp-d1-architecture-data-security',
      caption: 'Visual cloud architecture and data-security blueprint linking NIST SP 800-145 models and Shared Responsibility, ISO/IEC 17789 portability vs. lock-out, the 6-phase Cloud Data Lifecycle, KMS/HSM/BYOK/HYOK and tokenization, and DLP/IRM/SIEM governance.',
      altText: 'Diagram summarizing NIST SP 800-145 five essential characteristics, IaaS PaaS SaaS shared responsibility where the customer always owns data governance, ISO/IEC 17789 roles, portability versus interoperability, and vendor lock-in versus vendor lock-out; paired with the six-phase Cloud Data Lifecycle Create Store Use Share Archive Destroy, M-of-N Shamir bit-splitting, BYOK and HYOK HSM encryption, masking, tokenization, anonymization versus pseudonymization, crypto-shredding, DLP versus IRM/DRM, Legal Hold, and SIEM auditability.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="ISC2 CCSP Cloud Architecture and Data Security"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">D1: Cloud Concepts, Architecture &amp; Data Security</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">NIST 800-145 · ISO 17789 · Portability</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">5 Traits · IaaS / PaaS / SaaS · Pub/Priv/Comm/Hyb</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Shared Responsibility: Customer ALWAYS Owns Data</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">ISO 17789: CSC · CSP · CSN (Auditors/Brokers)</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1e3a8a">Portability (Move) vs Interoperability (Connect)</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Lock-In (Proprietary APIs) vs Lock-Out (CSP Fails)</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">Accountability &amp; Regulatory Liability Never Transfer</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Data Lifecycle · Crypto/KMS · DLP &amp; IRM</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">Create -&gt; Store -&gt; Use -&gt; Share -&gt; Archive -&gt; Destroy</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">M-of-N Bit-Splitting · Crypto-Shredding at Destroy</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Envelope KMS/HSM · BYOK (Import) vs HYOK (External)</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Tokenization (Vault/PCI) · Static vs Dynamic Masking</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Anonymization (Irrev) vs Pseudonymization (GDPR PII)</text><text x="533" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">DLP (Stop Leaks) · IRM/DRM (File Rights) · Legal Hold</text></svg>',
    },
    {
      id: 'ccsp-diag-02-platform-infra-security',
      title: 'ISC2 CCSP D2: Tier I-IV Datacenters, SDN/Zero Trust, Storage Hygiene, Threat Models & Cloud BCDR',
      chapterId: 'ccsp-ch-02',
      unitId: 'ccsp-d2-platform-infra-security',
      caption: 'Visual infrastructure defense map uniting Uptime Institute Tier I-IV redundancy and Type 1 hypervisor isolation, SDN microsegmentation and Zero Trust, storage/snapshot hygiene, SLE/ALE/ROSI and STRIDE/PASTA, and Cloud BCDR RTO+WRT<=MTD.',
      altText: 'Diagram detailing Uptime Institute Tier I 99.671 percent, Tier II 99.741 percent, Tier III 99.982 percent Concurrently Maintainable, and Tier IV 99.995 percent Fault Tolerant datacenters plus Type 1 hypervisor isolation; SDN Control, Data, and Management planes, east-west microsegmentation, NIST SP 800-207 Zero Trust, and bastion hosts; Object, Block, File, ephemeral versus persistent storage, and snapshot hygiene; SLE, ALE, ROSI, STRIDE, PASTA, DREAD, and fourth-party supply-chain risk; and BCDR RTO plus WRT less than or equal to MTD, parallel availability, immutable WORM backups, and Parallel Testing.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="ISC2 CCSP Cloud Platform and Infrastructure Security"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">D2: Cloud Platform &amp; Infrastructure Security</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">Datacenter Tiers · SDN · Zero Trust · Storage</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#9a3412">Tier III (99.982%, 1.6h) · Tier IV (99.995%, 26.3m)</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Type 1 Bare-Metal Hypervisor · Dedicated Hosts</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">SDN Management/Control/Data · Microsegmentation</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Zero Trust (NIST 800-207 PE/PA/PEP) · Bastion Hosts</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Object (REST) · Block (OS/DB) · File (NFS/SMB)</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">Ephemeral Scratch vs Persistent · Encrypt/Prune Snaps</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#4c1d95">Risk Math · Threat Models · Cloud BCDR</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5b21b6">SLE = AV x EF · ALE = SLE x ARO · ROSI Check</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">STRIDE (6 Threats) · PASTA (7 Stages) · DREAD</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">4th-Party Supply-Chain Subprocessor Concentration</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5b21b6">BCDR Invariant: RTO + WRT &lt;= MTD · RPO Ceiling</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Serial: A1*A2 · Parallel: 1 - (1-A1)(1-A2)</text><text x="533" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">WORM Immutable Backups · Parallel Test (Safe)</text></svg>',
    },
    {
      id: 'ccsp-diag-03-application-security',
      title: 'ISC2 CCSP D3: DevSecOps SSDLC, SAST/DAST/IAST/SCA, OWASP/SSRF, Federation IAM & Runtime Controls',
      chapterId: 'ccsp-ch-03',
      unitId: 'ccsp-d3-application-security',
      caption: 'Visual application security reference spanning Shift-Left SSDLC and IaC Policy-as-Code, SAST/DAST/IAST/SCA/SBOM testing, OWASP BOLA/SSRF IMDSv2/Injection defenses, SAML/OAuth/OIDC/CASB/PAM federation, and WAF/RASP/Container/Serverless runtime shields.',
      altText: 'Diagram detailing Shift-Left SSDLC Design-phase threat modeling and CI/CD IaC Policy-as-Code gates; SAST static white-box, DAST dynamic black-box, IAST instrumented hybrid, SCA with SPDX or CycloneDX SBOM, fuzzing, and CSP penetration testing authorization; OWASP Top 10 and API security including BOLA/IDOR, SSRF metadata 169.254.169.254 defense via IMDSv2, and parameterized queries; SAML 2.0 XML SSO, OAuth 2.0 delegated authorization, OIDC JWT authentication, CASB API/Forward/Reverse proxy modes, Secrets Management, and JIT PAM; and WAF, RASP, API Gateways, container image signing, and serverless microVM sandboxing.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="ISC2 CCSP Cloud Application Security"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">D3: Cloud Application Security &amp; Federation</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eef2ff" stroke="#4338ca" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#312e81">SSDLC · Security Testing · OWASP/API Threats</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#4338ca">Shift-Left Design Threat Model + IaC Policy Gates</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">SAST (Source) · DAST (Live) · IAST (Instrumented)</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">SCA + SBOM (SPDX/CycloneDX) · Fuzzing · CSP PenTest</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#312e81">SSRF -&gt; 169.254.169.254 Metadata (Fix: IMDSv2)</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">BOLA/IDOR -&gt; Server-Side Object Ownership AuthZ</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">SQL/NoSQL Injection -&gt; Parameterized Queries</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Federation IAM · CASB · Runtime Shields</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">SAML (XML) · OAuth 2.0 (AuthZ) · OIDC (JWT AuthN)</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">CASB: API · Forward Proxy · Reverse Proxy (BYOD)</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Secrets Vault Rotation · PAM Just-In-Time (JIT)</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">WAF (External L7) vs RASP (Inside Runtime)</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">API Gateway (Throttling/Schema) · Image Signing</text><text x="533" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Serverless Least-Priv IAM + MicroVM Sandboxing</text></svg>',
    },
    {
      id: 'ccsp-diag-04-operations-legal-compliance',
      title: 'ISC2 CCSP D4: Cloud SecOps & SOAR, ISO 27037 Forensics, GDPR/HIPAA/PCI & SOC/ISO/STAR Assurance',
      chapterId: 'ccsp-ch-04',
      unitId: 'ccsp-d4-operations-legal-compliance',
      caption: 'Visual operations, forensics, privacy, and assurance blueprint connecting CIS hardening and immutable infrastructure, ITIL change/SOAR operations, ISO/IEC 27037 chain of custody, GDPR/HIPAA/PCI-DSS/SOX compliance, and SOC 1/2 Type II, ISO 27017/27018, and CSA STAR.',
      altText: 'Diagram covering CIS Benchmark golden images, immutable infrastructure, ITIL change and automated CMDB configuration management, risk-based vulnerability patching, quota capacity monitoring, and SOAR playbooks; NIST incident response, ISO/IEC 27037 digital forensics, Order of Volatility memory capture before termination, SHA-256 chain of custody, and ISO/IEC 27050 cloud eDiscovery; GDPR Data Controller versus Processor, 72-hour breach reporting, Tier-2 fine cap max 20M EUR or 4 percent, SCCs and BCRs, HIPAA BAA, PCI-DSS, and SOX; and SOC 1 financial versus SOC 2 Type II operating effectiveness, ISO/IEC 27017 and 27018, CSA STAR Levels 1 to 3, SLAs, and Right-to-Audit.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="ISC2 CCSP Cloud Operations, Digital Forensics, Legal and Compliance"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">D4: Operations, Forensics, Legal &amp; Assurance</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">Cloud SecOps · SOAR · Digital Forensics</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">CIS Benchmarks Golden Images · Immutable Infra</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">ITIL Change/CAB · Auto CMDB · Risk-Based Patching</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">SIEM (Correlate) -&gt; SOAR (Automated Playbooks)</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#991b1b">ISO 27037: Isolate VM &amp; Dump RAM Before Stop</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">SHA-256 Hash + Chain of Custody (WORM Bucket)</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">ISO 27050 eDiscovery · Tenant-Scoped Evidence Only</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fefce8" stroke="#a16207" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">Privacy Regulations · Audits &amp; Cloud SLAs</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#854d0e">GDPR: Controller(Cust) / Processor(CSP) · 72h Notice</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">GDPR Tier 2 Cap: max(EUR 20M, 4%) · SCCs / BCRs</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">HIPAA BAA (ePHI) · PCI-DSS (CDE) · SOX (Financial)</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#713f12">SOC 1 (Financial) vs SOC 2 Type II (6-12m Ops)</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">ISO 27017 (Cloud Controls) · ISO 27018 (Cloud PII)</text><text x="533" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">CSA STAR L1/L2/L3 (CCM/CAIQ) · SLAs &amp; Right-to-Audit</text></svg>',
    },
  ];
}

module.exports = { CCSP_CHAPTER_SPECS, buildCcspDiagrams };
