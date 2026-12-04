'use strict';

// Study layers for gcp-cdl-foundation-pilot:
// 5 quickReference, 30 glossary, 6 misconceptionRemediationPlaybooks,
// 4 unique unscored GCP CDL business-case workshops, 20 source-reviewed flashcards, 5 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 5 spacedReviewPlans,
// 5 unitReviewRoutes, 3 reviewLadders, and 3 timed 60-item practiceForms.

const { GCP_CDL_UNITS, TOPIC_SPECS, unitReferences } = require('./gcp_cdl_blueprint.cjs');

function buildGcpCdlStudyLayers(chapters, items) {
  const quickReference = [
    {
      id: 'gcp-cdl-qr-01',
      domainId: GCP_CDL_UNITS[0].id,
      chapterId: chapters[0].id,
      title: 'Domain 1: Digital Transformation, FinOps & Adoption Quick Sheet',
      summary: 'CapEx vs. OpEx TCO, IaaS/PaaS/SaaS responsibility boundaries, CUDs, and Cloud Adoption themes.',
      entries: [
        'TCO & FinOps: compare full 3-yr hardware/power/staff costs; use 1-yr (~37%) or 3-yr (~55%) CUDs only on steady baseline.',
        'Service models: IaaS (Compute Engine — you patch OS), PaaS (Cloud Run/App Engine — Google patches OS), SaaS (Workspace).',
        'Customer ALWAYS owns data classification, IAM user permissions, and application-layer configuration.',
        'Adoption Framework: 4 themes (Learn, Lead, Scale, Secure) across 3 phases (Tactical, Strategic, Transformational).',
      ],
    },
    {
      id: 'gcp-cdl-qr-02',
      domainId: GCP_CDL_UNITS[1].id,
      chapterId: chapters[1].id,
      title: 'Domain 2: Data Transformation, Storage & Analytics Matrix',
      summary: 'Cloud Storage classes, operational database selection, BigQuery partitioning, and streaming ETL.',
      entries: [
        'Cloud Storage (all instant ms access): Standard (hot, 0d), Nearline (<1/mo, 30d), Coldline (<1/qtr, 90d), Archive (<1/yr, 365d).',
        'OLTP Databases: Cloud SQL (regional SQL), Cloud Spanner (global horizontal SQL, 99.999%), Firestore (mobile/web docs), Bigtable (petabyte IoT <10ms), Memorystore (sub-ms cache).',
        'Analytics pipeline: Pub/Sub (ingest) -> Dataflow (serverless Apache Beam ETL) -> BigQuery (petabyte SQL OLAP) -> Looker (governed BI).',
        'Governance: Dataplex unifies cataloging/lineage; partitioning & clustering prune BigQuery bytes scanned.',
      ],
    },
    {
      id: 'gcp-cdl-qr-03',
      domainId: GCP_CDL_UNITS[2].id,
      chapterId: chapters[2].id,
      title: 'Domain 3: Google Cloud AI Build-vs-Buy & Responsible AI Guide',
      summary: 'Choosing Pre-Trained APIs, BigQuery ML, Vertex AI RAG/Grounding, and AI governance guardrails.',
      entries: [
        'AI Selection Ladder: Pre-Trained APIs (Vision, Document AI, Translation, Speech) -> BigQuery ML (SQL) -> Vertex AI AutoML / Custom.',
        'GenAI Adaptation: Prompting -> Grounding/RAG (fresh internal docs + citations) -> Fine-Tuning (specialized tone/format).',
        'Enterprise Privacy: Vertex AI customer prompts and outputs are NEVER used to train Google\'s shared foundation models.',
        'Responsible AI: fairness/subgroup audits, Vertex Explainable AI, human-in-the-loop for high-stakes decisions, model routing for token FinOps.',
      ],
    },
    {
      id: 'gcp-cdl-qr-04',
      domainId: GCP_CDL_UNITS[3].id,
      chapterId: chapters[3].id,
      title: 'Domain 4: Infrastructure, Containers, Serverless & APIs Guide',
      summary: 'Migration paths, Compute Engine Live Migration/Spot, GKE Autopilot, Cloud Run, and Apigee.',
      entries: [
        'Migration paths: Lift-and-Shift (urgent lease exit -> GCE), Improve-and-Move (modernize DB/containers), Rip-and-Replace (rebuild/SaaS).',
        'Compute runtimes: GCE (full OS control, Live Migration, Spot VMs 60-91% off), GKE Autopilot (managed K8s pods), Cloud Run (serverless any-language containers, scale to zero).',
        'Event-driven snippets: Cloud Functions reacts automatically to Cloud Storage, Pub/Sub, or Firestore triggers.',
        'Hybrid & APIs: Apigee (rate limits, OAuth, monetization facade), GKE Enterprise (hybrid/multicloud), Cloud CDN (edge cache), Cloud Interconnect (private link).',
      ],
    },
    {
      id: 'gcp-cdl-qr-05',
      domainId: GCP_CDL_UNITS[4].id,
      chapterId: chapters[4].id,
      title: 'Domain 5: Trust, Security, Compliance & SRE Reliability Sheet',
      summary: 'IAM hierarchy, BeyondCorp Zero Trust, KMS/Secret Manager/Armor/SCC, Assured Workloads, and SRE error budgets.',
      entries: [
        'Identity & Edge: IAM predefined roles on Google Groups (least privilege), BeyondCorp Zero Trust (no VPN needed), Cloud Armor (edge DDoS/WAF).',
        'Data Protection: default AES-256 at rest + TLS in transit; Cloud KMS CMEK (customer key control), Secret Manager (app passwords), Confidential VMs (encrypted in RAM).',
        'Compliance & ESG: Security Command Center (CSPM), Assured Workloads (residency/FedRAMP), Carbon Footprint + CFE% region choice.',
        'SRE Math: SLI -> SLO -> SLA; Error Budget = 100% - SLO (99.9% = 43.2 min/mo; 99.99% = 52.56 min/yr; 99.999% = 5.26 min/yr).',
      ],
    },
  ];

  const glossaryRaw = [
    ['Digital Transformation', 'Reinventing business models, workflows, and customer experiences using cloud, real-time data, and AI capabilities.', 0],
    ['Elasticity', 'Cloud capacity to scale compute resources up rapidly during peaks and shrink automatically during lulls.', 0],
    ['CapEx vs. OpEx', 'Capital upfront hardware purchase with multi-year depreciation versus variable pay-as-you-go operational cloud spend.', 0],
    ['Cloud FinOps', 'Cross-functional discipline uniting finance, engineering, and business owners to maximize cloud unit economics and accountability.', 0],
    ['Committed Use Discount (CUD)', '1-year or 3-year Google Cloud commitment providing steep discounts on predictable baseline compute or analytics usage.', 0],
    ['Cloud Adoption Framework', 'Google Cloud readiness model spanning four themes (Learn, Lead, Scale, Secure) and three maturity phases.', 0],
    ['Data Silo', 'Isolated departmental data store inaccessible to other business units, preventing unified enterprise analytics.', 1],
    ['Dataplex', 'Intelligent Google Cloud data fabric providing centralized cataloging, lineage, quality checks, and unified governance.', 1],
    ['Cloud Storage Autoclass', 'Automated bucket feature that moves objects across Standard, Nearline, Coldline, and Archive based on actual reads.', 1],
    ['Cloud Spanner', 'Globally distributed, horizontally scalable relational SQL database offering strong external consistency and 99.999% SLA.', 1],
    ['Cloud Bigtable', 'Petabyte-scale, sub-10ms wide-column NoSQL database optimized for high-throughput IoT, AdTech, and financial time-series.', 1],
    ['BigQuery', 'Serverless, petabyte-scale Google Cloud enterprise data warehouse supporting standard SQL, partitioning, and BigQuery ML.', 1],
    ['Pub/Sub', 'Asynchronous, globally scalable event-ingestion messaging bus that decouples streaming producers from consumers.', 1],
    ['Dataflow', 'Fully managed serverless Apache Beam service executing unified batch and real-time streaming ETL pipelines.', 1],
    ['Looker', 'Enterprise business intelligence platform featuring a governed semantic modeling layer for consistent metrics across teams.', 1],
    ['BigQuery ML', 'Built-in BigQuery capability letting SQL analysts train and deploy tabular ML models directly inside the warehouse.', 2],
    ['Document AI', 'Pre-trained Google Cloud AI platform extracting structured key-value fields and tables from invoices, forms, and PDFs.', 2],
    ['Vertex AI', 'Unified Google Cloud platform for Model Garden generative AI, AutoML, custom training, pipelines, and drift monitoring.', 2],
    ['Grounding / RAG', 'Retrieval-Augmented Generation anchoring LLM outputs in fresh, verified enterprise documents to reduce hallucinations.', 2],
    ['Explainable AI', 'Vertex AI feature-attribution tooling clarifying why a model produced a specific prediction for audit transparency.', 2],
    ['Live Migration', 'Compute Engine technology transparently moving running VMs off hosts during maintenance with zero planned downtime.', 3],
    ['Spot VMs', 'Excess Google Cloud compute capacity priced 60-91% below standard VMs for fault-tolerant batch workloads.', 3],
    ['GKE Autopilot', 'Managed Kubernetes mode where Google provisions, secures, and scales worker nodes so customers pay strictly for pods.', 3],
    ['Cloud Run', 'Serverless container platform running stateless applications in any language with automatic scaling down to zero.', 3],
    ['Apigee', 'Full-lifecycle API management platform delivering rate limiting, OAuth security, analytics, portals, and monetization.', 3],
    ['GKE Enterprise', 'Hybrid and multicloud application platform unifying Kubernetes policy and fleet governance across GCP, on-prem, and other clouds.', 3],
    ['Shared Fate', 'Google Cloud security partnership providing secure-by-default blueprints and proactive risk guidance alongside Shared Responsibility.', 4],
    ['BeyondCorp Zero Trust', 'Identity- and device-aware access architecture verifying every request instead of trusting corporate VPN perimeters.', 4],
    ['Confidential Computing', 'Hardware-backed memory encryption protecting sensitive workloads while actively processed in system RAM.', 4],
    ['Error Budget', 'Difference between 100% and an internal SLO (e.g., 0.1% for 99.9%) governing feature release pace vs. stability work.', 4],
  ];

  const glossary = glossaryRaw.map(([term, definition, uIdx], idx) => ({
    id: `gcp-cdl-gloss-${String(idx + 1).padStart(2, '0')}`,
    term,
    definition,
    domainId: GCP_CDL_UNITS[uIdx].id,
    chapterId: chapters[uIdx].id,
  }));

  const misconceptionRemediationPlaybooks = [
    {
      id: 'gcp-cdl-play-01',
      domainId: GCP_CDL_UNITS[0].id,
      chapterId: chapters[0].id,
      title: 'Separating CapEx/OpEx FinOps Discipline from Automatic Cloud Savings',
      misconception: 'Assuming lift-and-shift to cloud OpEx cuts bills automatically without rightsizing, idle schedules, or CUD planning.',
      diagnosticSignal: 'Missed Domain 1 items selecting 3-year CUDs for bursty experiments or ignoring idle dev VMs.',
      remediationSteps: [
        'Quantify full 3-year on-premises TCO (hardware, power, cooling, refresh, labor) before comparing to cloud OpEx.',
        'Match pricing models cleanly: CUDs only for 24/7 steady baselines, Spot VMs for interruptible batch, autoscale for spikes.',
        'Attach cost-center labels and 50%/90%/100% Cloud Billing alerts before scaling team adoption.',
      ],
    },
    {
      id: 'gcp-cdl-play-02',
      domainId: GCP_CDL_UNITS[1].id,
      chapterId: chapters[1].id,
      title: 'Distinguishing Cloud Storage Classes & Early-Deletion Traps',
      misconception: 'Assuming Archive has slow tape-like latency or placing frequently read files in Coldline/Archive for lower storage rates.',
      diagnosticSignal: 'Errors on Topic 2.2 calculating storage vs. retrieval break-even or 30/90/365-day minimums.',
      remediationSteps: [
        'Remember all four GCP storage classes deliver instant millisecond API access; only storage rate, min days, and retrieval fee differ.',
        'Calculate total monthly cost = (stored GB x class rate) + (retrieved GB x retrieval rate) + any early-deletion days.',
        'Choose Autoclass whenever object access frequency is unpredictable across teams.',
      ],
    },
    {
      id: 'gcp-cdl-play-03',
      domainId: GCP_CDL_UNITS[1].id,
      chapterId: chapters[1].id,
      title: 'Choosing Between Cloud SQL, Spanner, Bigtable, Firestore & BigQuery',
      misconception: 'Confusing Cloud Bigtable (operational petabyte IoT) with BigQuery (serverless SQL BI analytics) or buying Spanner for tiny regional apps.',
      diagnosticSignal: 'Missed Topic 2.3 and 2.4 items mapping workload traits to Google Cloud database products.',
      remediationSteps: [
        'Separate OLTP transactions (Cloud SQL, Spanner, Firestore, Bigtable) from OLAP analytics (BigQuery).',
        'Reserve Cloud Spanner for global horizontal SQL scale + strong consistency; use Cloud SQL for regional MySQL/PostgreSQL.',
        'Pick Bigtable for sub-10ms petabyte sensor/time-series streams and Firestore for mobile/web real-time document sync.',
      ],
    },
    {
      id: 'gcp-cdl-play-04',
      domainId: GCP_CDL_UNITS[2].id,
      chapterId: chapters[2].id,
      title: 'Applying the Google Cloud AI Build-vs-Buy & Grounding Ladder',
      misconception: 'Defaulting to custom model fine-tuning when a pre-trained API, BigQuery ML, or Vertex AI RAG grounding fits better.',
      diagnosticSignal: 'Errors on Topics 3.2 and 3.3 recommending custom training for standard OCR/translation or daily inventory facts.',
      remediationSteps: [
        'Test Pre-Trained APIs (Document AI, Vision, Translation, Speech) first whenever no custom training data is needed.',
        'Use BigQuery ML when SQL analysts need tabular forecasts directly on BigQuery data.',
        'Use Vertex AI Grounding / RAG (not daily fine-tuning) to keep GenAI responses fresh, cited, and hallucination-resistant.',
      ],
    },
    {
      id: 'gcp-cdl-play-05',
      domainId: GCP_CDL_UNITS[3].id,
      chapterId: chapters[3].id,
      title: 'Matching Compute Workloads Across GCE, GKE Autopilot & Cloud Run',
      misconception: 'Provisioning full VMs or complex GKE clusters for simple stateless HTTP containers that scale to zero on Cloud Run.',
      diagnosticSignal: 'Missed Domain 4 items confusing IaaS VMs, GKE Autopilot, Cloud Run, and Apigee API proxies.',
      remediationSteps: [
        'Use Compute Engine for urgent lift-and-shift VMs, custom OS/kernel needs, or Spot VM batch runs.',
        'Use Cloud Run for stateless HTTP containers in any language that benefit from scale-to-zero economics.',
        'Use GKE Autopilot for complex multi-service Kubernetes workloads and Apigee to expose/monetize legacy APIs safely.',
      ],
    },
    {
      id: 'gcp-cdl-play-06',
      domainId: GCP_CDL_UNITS[4].id,
      chapterId: chapters[4].id,
      title: 'Separating Secret Manager, Cloud KMS, Cloud Armor, SCC & SRE Error Budgets',
      misconception: 'Confusing application secrets with encryption keys, or setting external SLAs stricter than internal SLOs.',
      diagnosticSignal: 'Missed Domain 5 questions on security tooling boundaries, Confidential Computing, or downtime minutes.',
      remediationSteps: [
        'Anchor security tools: Cloud Armor (edge DDoS/WAF), Secret Manager (app passwords), Cloud KMS (CMEK keys), Confidential VMs (RAM in-use), SCC (org posture).',
        'Keep the SRE hierarchy strict: SLI (measured) -> SLO (tighter internal goal) -> SLA (looser external legal contract).',
        'Verify downtime budgets numerically: 99.9% = 43.2 min/30-day mo; 99.99% = 52.56 min/yr; 99.999% = 5.26 min/yr.',
      ],
    },
  ];

  // 4 Unique Unscored GCP CDL Business-Case Workshops
  const constructedResponseWorkshops = [
    {
      id: 'gcp-cdl-ws-01',
      domainId: GCP_CDL_UNITS[0].id,
      chapterId: chapters[0].id,
      title: 'Executive Cloud Migration Business Case & FinOps TCO Brief',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 30,
      prompt: 'A national retailer faces a $600,000 on-premises data-center hardware refresh due in 4 months, with $150,000/year in facilities/power upkeep and severe Black Friday checkout slowdowns. Draft a 1-page executive cloud business case recommending a phased migration strategy (Phase 1 Lift-and-Shift vs. Phase 2 Modernization), a 3-year CapEx-vs-OpEx TCO comparison, and a FinOps governance plan using CUDs, labels, and billing alerts.',
      taskParts: [
        'Recommend a phased migration roadmap that beats the 4-month hardware deadline without taking on risky Day-1 rewrite delays.',
        'Compute a 3-year TCO comparison showing CapEx hardware + upkeep vs. variable cloud OpEx with 1-yr/3-yr CUDs on steady baseline.',
        'Define three FinOps guardrails (project labels, Cloud Billing budgets, idle dev/test scheduling) to prevent post-migration bill shock.',
        'Align executive sponsorship, staff upskilling, and automation with the four Cloud Adoption Framework themes (Learn, Lead, Scale, Secure).',
      ],
      planningFrame: [
        'Executive Summary (5 min): state 4-month deadline risk and two-phase Lift-then-Modernize recommendation.',
        'Financial TCO Model (10 min): compare 3-yr on-prem ($600k + 3x$150k = $1.05M) vs. cloud OpEx + 37-55% baseline CUDs.',
        'FinOps & Adoption Governance (10 min): map labels, budgets, rightsizing, and CCoE ownership.',
        'Risk & Executive Sign-Off (5 min): address peak holiday elasticity and rollback checkpoints.',
      ],
      successCriteria: [
        'Explicitly separates urgent Phase 1 Lift-and-Shift (Compute Engine) from Phase 2 serverless/managed modernization.',
        'Applies CUDs strictly to predictable 24/7 baseline capacity while leaving holiday spikes on elastic autoscale.',
        'Includes hidden on-premises TCO items (cooling, power, refresh, outage risk) alongside cloud FinOps controls.',
        'Maps organizational readiness clearly across Learn, Lead, Scale, and Secure.',
      ],
      sampleOutline: [
        'Phase 1 (Months 1-3): Rehost existing VMs to Compute Engine with Migrate to VMs to avoid the $600k hardware refresh.',
        'Phase 2 (Months 4-12): Refactor checkout to Cloud Run/GKE Autopilot and managed Cloud SQL/Spanner for elastic holiday surges.',
        'FinOps Controls: Enforce mandatory cost-center labels, 50%/80%/100% Cloud Billing alerts, 3-yr CUD on 60% steady baseline, and weekend shutdown of non-prod VMs.',
        'Adoption Alignment: Sponsor a cross-functional CCoE (Lead), train engineers with partners (Learn), automate Terraform (Scale), and lock IAM org policies (Secure).',
      ],
      commonPitfalls: [
        'Recommending a full microservices rewrite inside a 4-month hardware-refresh deadline.',
        'Buying 3-year CUDs for peak Black Friday capacity that sits idle 11 months of the year.',
        'Omitting FinOps labels and idle-VM governance, allowing cloud OpEx to drift above budget.',
      ],
    },
    {
      id: 'gcp-cdl-ws-02',
      domainId: GCP_CDL_UNITS[1].id,
      chapterId: chapters[1].id,
      title: 'Enterprise Data & Streaming Analytics Architecture Blueprint',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 30,
      prompt: 'A logistics company collects 3 million GPS truck pings per minute, stores 40 TB of signed PDF delivery receipts kept 7 years for audits, runs regional MySQL dispatch apps, and wants live executive dashboards showing delayed routes. Design an end-to-end Google Cloud data architecture mapping each workload to its optimal storage/database/analytics service and justifying cost and governance controls.',
      taskParts: [
        'Select the right storage class and lifecycle policy for the 40 TB of 7-year regulatory PDF receipts, avoiding early-deletion traps.',
        'Map real-time GPS ingestion, stream enrichment, SQL warehousing, and executive BI across Pub/Sub, Dataflow, BigQuery, and Looker.',
        'Distinguish operational dispatch storage (Cloud SQL vs. Cloud Bigtable) from analytical BigQuery tables cleanly.',
        'Design BigQuery partitioning/clustering and Dataplex + Sensitive Data Protection PII governance rules.',
      ],
      planningFrame: [
        'Workload Inventory (6 min): classify each stream by format (structured/semi-structured/unstructured) and OLTP vs. OLAP.',
        'Service Selection (10 min): GCS Archive (PDFs), Cloud SQL (dispatch), Pub/Sub + Dataflow + BigQuery (GPS), Looker (BI).',
        'Cost Optimization (8 min): quantify Archive savings vs. Standard and date-partition pruning in BigQuery.',
        'Governance Check (6 min): outline Dataplex cataloging, lineage, and column-level PII masking.',
      ],
      successCriteria: [
        'Correctly places 7-year PDFs in Cloud Storage Archive (365-day min, instant API access) with automated lifecycle rules.',
        'Routes streaming GPS telemetry via Pub/Sub -> Dataflow -> BigQuery (and Bigtable if sub-10ms live fleet lookups are needed).',
        'Explains how date partitioning and column selection cut BigQuery on-demand scan costs by >80%.',
        'Assigns Looker for governed semantic KPIs and Dataplex for unified cross-lake governance.',
      ],
      sampleOutline: [
        'Unstructured Archive: 40 TB PDFs in Cloud Storage Standard for 30 days (active disputes), then Lifecycle transition to Archive for 7-year audit retention.',
        'Operational Dispatch: Regional MySQL migrated cleanly to managed Cloud SQL with HA failover replicas.',
        'Streaming Analytics: Truck telemetry -> Pub/Sub -> serverless Dataflow enrichment -> partitioned/clustered BigQuery -> Looker live delay dashboards.',
        'Governance: Dataplex catalogs all zones while Sensitive Data Protection masks driver license PII automatically.',
      ],
      commonPitfalls: [
        'Storing binary PDF receipts inside Cloud SQL rows or paying Standard storage rates for 7 years.',
        'Confusing Cloud Bigtable (sub-10ms NoSQL) with BigQuery (serverless SQL analytics warehouse).',
        'Leaving BigQuery tables unpartitioned and allowing unconstrained SELECT * ad-hoc queries.',
      ],
    },
    {
      id: 'gcp-cdl-ws-03',
      domainId: GCP_CDL_UNITS[2].id,
      chapterId: chapters[2].id,
      title: 'Responsible Generative AI & Build-vs-Buy Evaluation Proposal',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 35,
      prompt: 'A regional insurance carrier wants to accelerate three initiatives: (1) extracting structured claim fields from 80,000 scanned PDF forms monthly, (2) predicting policy renewal churn using existing BigQuery tables with a SQL-only analyst team, and (3) launching an internal claims-adjuster assistant that answers questions over 5,000 changing state policy manuals without hallucinating or leaking policyholder PII. Build a Google Cloud AI proposal matching each use case to the optimal build-vs-buy tier plus Responsible AI and GenAI FinOps guardrails.',
      taskParts: [
        'Match each of the three initiatives cleanly along the Google Cloud AI ladder (Document AI, BigQuery ML, Vertex AI + RAG Grounding).',
        'Explain why Grounding / RAG via Vertex AI Search beats daily foundation-model fine-tuning for rapidly changing state manuals.',
        'Specify Responsible AI controls: enterprise Vertex AI data privacy, Explainable AI, subgroup bias audits, and human-in-the-loop claim decisions.',
        'Propose three GenAI FinOps controls (model routing to lightweight Flash tiers, context caching, and token quotas).',
      ],
      planningFrame: [
        'Use-Case Mapping (8 min): Doc AI (PDF extraction), BigQuery ML (SQL churn), Vertex AI Gemini + RAG (policy assistant).',
        'Hallucination & Privacy Architecture (10 min): RAG citations, PII redaction via DLP, zero shared-model training guarantee.',
        'Responsible AI Governance (10 min): Explainable AI feature attributions, fairness testing, mandatory adjuster sign-off.',
        'GenAI FinOps Plan (7 min): context caching for long manuals (~75% input savings) and tiered model routing.',
      ],
      successCriteria: [
        'Avoids over-engineering Use Cases 1 and 2 by selecting turnkey Document AI and SQL-native BigQuery ML.',
        'Justifies RAG grounding cleanly for dynamic policy accuracy and verifiable section citations.',
        'Clearly states Google Cloud enterprise data isolation (customer prompts never train shared public models) and HITL oversight.',
        'Quantifies token FinOps controls (context caching, model routing, per-team token budgets).',
      ],
      sampleOutline: [
        'Use Case 1 (Forms): Document AI pre-trained invoice/form parsers extract structured JSON fields with zero custom ML training.',
        'Use Case 2 (Churn): Analysts train logistic/boosted-tree models directly inside BigQuery ML via SQL without exporting customer PII.',
        'Use Case 3 (Assistant): Vertex AI Gemini grounded via Vertex AI Search RAG over updated state PDFs with clickable citations and Sensitive Data Protection PII masking.',
        'Governance & Cost: Mandatory human adjuster approval on all claim determinations, Explainable AI bias checks, context caching on shared manuals, and Flash-model routing.',
      ],
      commonPitfalls: [
        'Proposing a custom PyTorch OCR model from scratch instead of Document AI.',
        'Recommending weekly fine-tuning to update policy wording instead of RAG grounding.',
        'Allowing fully autonomous AI claim denials with no human-in-the-loop review or explainability.',
      ],
    },
    {
      id: 'gcp-cdl-ws-04',
      domainId: GCP_CDL_UNITS[4].id,
      chapterId: chapters[4].id,
      title: 'Zero-Trust Security, Compliance & SRE Reliability Operations Plan',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 35,
      prompt: 'A European fintech launching a public payment API on Google Cloud must keep EU customer records strictly inside EU regions, defend against DDoS and SQL injection, eliminate corporate VPNs for remote developers, control its own encryption key revocation, and guarantee a 99.9% external customer SLA. Author an integrated Security, Compliance, and SRE Operations Plan covering controls, SRE math, and Cloud Observability.',
      taskParts: [
        'Design the defense-in-depth stack: Cloud Armor (edge DDoS/WAF), BeyondCorp Zero Trust (VPN-less access), IAM least privilege, Cloud KMS CMEK, Secret Manager, and SCC.',
        'Specify EU data-residency enforcement via Assured Workloads and Organization Policy resource-location constraints, plus Confidential VMs for sensitive memory processing.',
        'Define internal SLI, stricter internal SLO (e.g., 99.95% = 21.6 min/mo) ahead of the 99.9% external SLA (43.2 min/mo), and error-budget release rules.',
        'Detail Cloud Monitoring, Cloud Logging, Cloud Trace, and Carbon Footprint region selection for EU ESG reporting.',
      ],
      planningFrame: [
        'Identity & Edge Security (10 min): Cloud Armor WAF + BeyondCorp + IAM Google Groups + Secret Manager.',
        'Encryption & EU Sovereignty (10 min): KMS CMEK revocation + Assured Workloads EU residency + Confidential VMs.',
        'SRE SLO & Error Budget Math (10 min): 99.95% internal SLO (21.6 min) protecting 99.9% external SLA (43.2 min).',
        'Observability & ESG (5 min): Monitoring burn-rate alerts, Trace latency hotspots, and low-carbon EU CFE% regions.',
      ],
      successCriteria: [
        'Separates Secret Manager (app credentials) cleanly from Cloud KMS CMEK (customer-controlled encryption keys).',
        'Sets the internal SLO strictly tighter than the external 99.9% SLA with accurate 30-day downtime minute math.',
        'Enforces EU data residency systematically via Organization Policies / Assured Workloads rather than manual checklists.',
        'Integrates Security Command Center for continuous org-wide posture monitoring and threat detection.',
      ],
      sampleOutline: [
        'Perimeter & Identity: Cloud Armor blocks Layer-3/4 DDoS and Layer-7 OWASP attacks; BeyondCorp authenticates remote staff by identity + device health without VPNs; IAM grants predefined roles via Groups.',
        'Data & Sovereignty: Assured Workloads pins resources strictly to EU regions; Cloud KMS CMEK grants instant key revocation; Confidential VMs encrypt payment processing in RAM; Secret Manager rotates API tokens.',
        'SRE Error Budget: Measure HTTP 2xx latency/availability (SLI); enforce 99.95% internal SLO (21.6 min/mo budget) so burn alerts trigger well before breaching the 99.9% customer SLA (43.2 min/mo).',
        'Observability & ESG: Cloud Monitoring SLO burn alerts, Cloud Trace for microservice latency, SCC for posture drift, and high-CFE% EU regions tracked in Carbon Footprint.',
      ],
      commonPitfalls: [
        'Setting the internal SLO equal to or looser than the external customer SLA.',
        'Storing API keys in Cloud KMS or trying to encrypt disk volumes using Secret Manager.',
        'Relying solely on manual developer discipline instead of Assured Workloads / Org Policies for EU residency.',
      ],
    },
  ];

  // 20 Source-Reviewed Flashcards (4 per domain, backs >= 80 chars)
  const flashcardRaw = [
    [0, 'How does CapEx on-premises IT spending differ fundamentally from OpEx cloud spending?', 'CapEx requires large upfront hardware outlays depreciated over years regardless of load, whereas OpEx converts infrastructure into variable monthly fees aligned to consumption.'],
    [0, 'When should a FinOps team buy 1-year or 3-year Committed Use Discounts (CUDs) vs. on-demand or Spot VMs?', 'Apply 1-year (~37%) or 3-year (~55%) CUDs only to steady predictable 24/7 baseline capacity; use autoscale on-demand for bursts and Spot VMs (60-91% off) for fault-tolerant batch.'],
    [0, 'Which security and governance duties ALWAYS remain with the customer across IaaS, PaaS, and SaaS?', 'Regardless of service model, the customer always owns data classification, end-user IAM access permissions, client devices, and regulatory compliance of its business workflows.'],
    [0, 'Name the four themes and three maturity phases of the Google Cloud Adoption Framework.', 'The four themes are Learn, Lead, Scale, and Secure, progressing organizational readiness across Tactical (ad-hoc), Strategic (repeatable), and Transformational (cloud-native) phases.'],
    [1, 'Compare the four Google Cloud Storage classes by access frequency and minimum storage duration.', 'All four deliver instant millisecond access: Standard (hot, 0-day min), Nearline (<1/mo, 30-day min), Coldline (<1/quarter, 90-day min), and Archive (<1/yr, 365-day min).'],
    [1, 'When should an enterprise choose Cloud Spanner over Cloud SQL for a relational workload?', 'Choose Cloud Spanner for globally distributed workloads needing horizontal write scaling, strong external ACID consistency, and 99.999% SLA; use Cloud SQL for regional MySQL/PostgreSQL/SQL Server.'],
    [1, 'What is the core architectural difference between Cloud Bigtable and BigQuery?', 'Cloud Bigtable is a sub-10ms operational wide-column NoSQL engine for petabyte IoT/AdTech streams; BigQuery is a serverless SQL enterprise data warehouse for analytical BI queries.'],
    [1, 'Trace a canonical real-time Google Cloud streaming analytics pipeline from ingestion to BI.', 'Events enter via Pub/Sub (decoupled messaging), transform in serverless Dataflow (Apache Beam), land in partitioned/clustered BigQuery tables, and drive governed Looker dashboards.'],
    [2, 'What is the recommended Google Cloud AI build-vs-buy progression from fastest ROI to highest customization?', 'Start with turnkey Pre-Trained AI APIs (Document AI, Vision, Translation), then SQL-native BigQuery ML for tabular warehouse data, then Vertex AI AutoML or custom training.'],
    [2, 'Why is Grounding / RAG preferred over frequent fine-tuning for enterprise generative AI knowledge assistants?', 'Retrieval-Augmented Generation retrieves fresh proprietary documents at query time, lowers hallucinations, provides verifiable source citations, and avoids costly model retraining.'],
    [2, 'What is Google Cloud\'s enterprise privacy guarantee for customer data sent to Vertex AI foundation models?', 'Under enterprise Google Cloud terms, customer prompts, grounding documents, and model outputs remain tenant-isolated and are never used to train Google\'s shared foundation models.'],
    [2, 'Which three Responsible AI guardrails protect high-stakes lending, hiring, or medical AI deployments?', 'Pair subgroup fairness/bias auditing, Vertex Explainable AI feature attributions, and mandatory human-in-the-loop review before finalizing consequential individual decisions.'],
    [3, 'Contrast Lift-and-Shift, Improve-and-Move, and Rip-and-Replace cloud migration strategies.', 'Lift-and-Shift rehosts VMs fast to beat deadlines, Improve-and-Move modernizes DBs or containers during transit, and Rip-and-Replace rebuilds cloud-native microservices or adopts SaaS.'],
    [3, 'How does Compute Engine Live Migration protect running virtual machines during host maintenance?', 'Live Migration transparently moves running VM instances to healthy physical hosts during Google hardware or firmware updates without rebooting the guest OS or interrupting workloads.'],
    [3, 'Contrast GKE Autopilot and Cloud Run for containerized enterprise workloads.', 'GKE Autopilot runs full managed Kubernetes clusters billing per pod for complex multi-service architectures; Cloud Run executes stateless containers serverlessly and scales to zero when idle.'],
    [3, 'What business value does Apigee provide when modernizing legacy backend enterprise applications?', 'Apigee sits as a managed API facade providing OAuth security, partner rate limits, analytics, developer portals, and monetization without rewriting legacy backend code immediately.'],
    [4, 'How does BeyondCorp Enterprise Zero Trust differ from legacy VPN perimeter security?', 'BeyondCorp eliminates implicit network-location trust by verifying user identity, device health posture, and request context on every application connection without requiring a VPN.'],
    [4, 'Distinguish Secret Manager, Cloud KMS (CMEK), Cloud Armor, and Security Command Center.', 'Secret Manager stores app passwords/tokens, Cloud KMS manages customer encryption keys (CMEK), Cloud Armor stops edge DDoS/WAF attacks, and SCC monitors org-wide security posture.'],
    [4, 'How do Assured Workloads and Confidential Computing strengthen regulated enterprise compliance?', 'Assured Workloads enforces automated data-residency and sovereign/FedRAMP folder guardrails, while Confidential Computing encrypts sensitive workloads in use inside CPU memory.'],
    [4, 'State the SRE SLI/SLO/SLA hierarchy and the 30-day error budget for a 99.9% SLO.', 'SLI is the measured metric, SLO is the stricter internal target, and SLA is the external legal promise; a 99.9% SLO permits 0.1% unreliability, or 43.2 minutes per 30-day month.'],
  ];

  const flashcards = flashcardRaw.map(([uIdx, front, back], idx) => ({
    id: `gcp-cdl-fc-${String(idx + 1).padStart(2, '0')}`,
    domainId: GCP_CDL_UNITS[uIdx].id,
    chapterId: chapters[uIdx].id,
    sectionId: chapters[uIdx].sections[idx % 4].id,
    front,
    back,
    reviewStatus: 'source-reviewed-editorial-pass',
    references: unitReferences(uIdx + 1),
  }));

  const memoryAids = [
    {
      id: 'gcp-cdl-mem-01',
      domainId: GCP_CDL_UNITS[0].id,
      chapterId: chapters[0].id,
      title: 'L-L-S-S Cloud Adoption Framework Anchor',
      mnemonic: 'Learn, Lead, Scale, Secure -> Tactical, Strategic, Transformational',
      explanation: 'Remember the four adoption themes (Learn upskilling, Lead executive sponsorship, Scale automation, Secure zero-trust) driving maturity from Tactical to Transformational.',
    },
    {
      id: 'gcp-cdl-mem-02',
      domainId: GCP_CDL_UNITS[1].id,
      chapterId: chapters[1].id,
      title: 'S-N-C-A Cloud Storage Minimums & P-D-B-L Streaming Chain',
      mnemonic: 'Standard (0d) -> Nearline (30d) -> Coldline (90d) -> Archive (365d) | Pub/Sub -> Dataflow -> BigQuery -> Looker',
      explanation: 'All four storage classes offer instant millisecond access; pair minimum days cleanly and trace streaming pipelines from Pub/Sub through Dataflow and BigQuery to Looker.',
    },
    {
      id: 'gcp-cdl-mem-03',
      domainId: GCP_CDL_UNITS[2].id,
      chapterId: chapters[2].id,
      title: 'P-B-V-C Google Cloud AI Selection Ladder',
      mnemonic: 'Pre-Trained APIs -> BigQuery ML -> Vertex AI RAG/Grounding -> Custom MLOps',
      explanation: 'Start at the fastest turnkey tier first (Pre-Trained APIs or SQL BigQuery ML) and ground GenAI with RAG before investing in custom fine-tuning.',
    },
    {
      id: 'gcp-cdl-mem-04',
      domainId: GCP_CDL_UNITS[3].id,
      chapterId: chapters[3].id,
      title: 'V-K-R-F Compute Abstraction Ladder',
      mnemonic: 'VMs (GCE) -> Kubernetes (GKE Autopilot) -> Run (Cloud Run 0-N) -> Functions (Events)',
      explanation: 'Move right along V-K-R-F to trade OS-level control for progressively lower operational management and automatic scale-to-zero serverless economics.',
    },
    {
      id: 'gcp-cdl-mem-05',
      domainId: GCP_CDL_UNITS[4].id,
      chapterId: chapters[4].id,
      title: 'I-O-A SRE Reliability & 43-Minute Rule',
      mnemonic: 'SLI (Indicator measured) -> SLO (Objective internal) -> SLA (Agreement external) | 99.9% = 43.2 min/mo',
      explanation: 'Keep internal SLOs tighter than external SLAs and anchor downtime math on 30 days = 43,200 minutes (so 0.1% = 43.2 min; 0.05% = 21.6 min).',
    },
  ];

  // 20 Topic Diagnostic Routes
  const topicDiagnosticRoutes = TOPIC_SPECS.map((t) => {
    const unit = GCP_CDL_UNITS[t.unit - 1];
    const ch = chapters[t.unit - 1];
    const sec = ch.sections[t.sec];
    const topicItems = items.filter((it) => (it.topicIds || []).includes(t.id));
    return {
      id: `gcp-cdl-route-${t.id.replace('.', '-')}`,
      topicId: t.id,
      domainId: unit.id,
      chapterId: ch.id,
      sectionId: sec.id,
      title: `Topic ${t.id}: ${t.label}`,
      recommendedAction: `Review ${sec.heading}, pass its inline knowledge check, then complete ${topicItems.length} aligned GCP CDL scenario items.`,
      itemIds: topicItems.map((it) => it.id),
    };
  });

  // 10 Study Session Plans (30 items each)
  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const start = idx * 30;
    const slice = items.slice(start, start + 30);
    const primaryDomainId = slice[0].domainId;
    const ch = chapters.find((c) => c.domainId === primaryDomainId) || chapters[0];
    return {
      id: `gcp-cdl-session-${String(idx + 1).padStart(2, '0')}`,
      title: `GCP CDL Study Session ${idx + 1}: ${ch.shortTitle} (${idx % 2 === 0 ? 'Core Architecture' : 'FinOps & Case Mastery'})`,
      domainId: primaryDomainId,
      chapterId: ch.id,
      estimatedMinutes: 35,
      itemIds: slice.map((it) => it.id),
      goal: `Complete 30 ${ch.shortTitle} scenarios with full rationale and FinOps verification review.`,
    };
  });

  // 5 Spaced Review Plans
  const spacedReviewPlans = GCP_CDL_UNITS.map((u, idx) => ({
    id: `gcp-cdl-spaced-${String(idx + 1).padStart(2, '0')}`,
    domainId: u.id,
    chapterId: chapters[idx].id,
    title: `${u.shortLabel} 1-3-7-14 Spaced Retention Plan`,
    intervalsDays: [1, 3, 7, 14],
    flashcardIds: flashcards.filter((f) => f.domainId === u.id).map((f) => f.id),
    checkIds: chapters[idx].knowledgeChecks.map((k) => k.id),
  }));

  // 5 Unit Review Routes
  const unitReviewRoutes = GCP_CDL_UNITS.map((u, idx) => {
    const domainItems = items.filter((it) => it.domainId === u.id);
    return {
      id: `gcp-cdl-unit-route-${String(idx + 1).padStart(2, '0')}`,
      domainId: u.id,
      chapterId: chapters[idx].id,
      title: `Domain ${u.unitNumber} Complete Review: ${u.shortLabel}`,
      sectionIds: chapters[idx].sections.map((s) => s.id),
      workshopId: constructedResponseWorkshops[Math.min(idx, constructedResponseWorkshops.length - 1)].id,
      itemCount: domainItems.length,
      sampleItemIds: domainItems.slice(0, 12).map((it) => it.id),
    };
  });

  // 3 Review Ladders
  const reviewLadders = [
    {
      id: 'gcp-cdl-ladder-01',
      title: 'Tier 1: Core Google Cloud Services & Cloud Value Foundations',
      level: 'foundational',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 60).map((it) => it.id),
      targetAccuracyPct: 80,
    },
    {
      id: 'gcp-cdl-ladder-02',
      title: 'Tier 2: Multi-Service Data, AI & Modernization Scenarios',
      level: 'intermediate',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 80).map((it) => it.id),
      targetAccuracyPct: 78,
    },
    {
      id: 'gcp-cdl-ladder-03',
      title: 'Tier 3: Executive FinOps, SRE Error Budgets & Zero-Trust Challenge',
      level: 'advanced',
      itemIds: items.filter((it) => it.difficulty === 'hard').slice(0, 60).map((it) => it.id),
      targetAccuracyPct: 75,
    },
  ];

  // 3 Timed Practice Forms (60 balanced items each: 12 per domain, mirroring official CDL 50-60 Q / 90 min)
  const byDomain = GCP_CDL_UNITS.map((u) => items.filter((it) => it.domainId === u.id));
  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    for (let d = 0; d < 5; d += 1) {
      formItems.push(...byDomain[d].slice(fIdx * 12, (fIdx + 1) * 12));
    }
    return {
      id: `gcp-cdl-form-${String(fIdx + 1).padStart(2, '0')}`,
      title: `Google Cloud Digital Leader Timed Practice Form ${String.fromCharCode(65 + fIdx)} (60 Items)`,
      timeLimitMinutes: 90,
      itemCount: formItems.length,
      itemIds: formItems.map((it) => it.id),
      disclaimer: 'Unofficial practice simulation; scores are not official Google Cloud certification exam decisions.',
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

module.exports = { buildGcpCdlStudyLayers };
