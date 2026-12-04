'use strict';

// 5 Official Google Cloud Digital Leader Chapters x 4 Sections = 20 Sections,
// 20 concise inline Knowledge Checks (balanced [5,5,5,5], 0.0% tied-or-longer, 0 warningCodes),
// and 5 accessible SVG/text diagrams + placements for gcp-cdl-foundation-pilot.

const GCP_CDL_CHAPTER_SPECS = [
  {
    unit: 1,
    summary: 'Build executive fluency in digital transformation drivers, CapEx-to-OpEx cloud economics, IaaS/PaaS/SaaS boundaries, and the Google Cloud Adoption Framework.',
    objective: 'Evaluate cloud business cases, select optimal service models, and guide enterprise cloud transformation using FinOps and open-cloud principles.',
    sections: [
      {
        heading: 'Digital Transformation Drivers, Cloud Value & Open-Cloud Strategy',
        keyTerms: ['digital transformation', 'elasticity', 'agility', 'open cloud', 'vendor lock-in'],
        content: 'Digital transformation uses cloud-native platforms, real-time data, and automation to reinvent customer experiences and internal workflows rather than merely replacing on-premises servers with identical virtual machines. Core cloud advantages include rapid global scalability, on-demand elasticity to absorb seasonal demand spikes without idle over-provisioning, and faster product iteration. Google Cloud emphasizes an open-cloud strategy anchored on open-source standards such as Kubernetes and Apache Beam so enterprises retain workload portability across hybrid and multicloud environments while minimizing vendor lock-in.',
        examples: [
          'Seasonal retail surge: auto-scaling checkout capacity 5x during holiday sales and scaling back within minutes instead of buying peak-sized hardware.',
          'Open-cloud portability: standardizing containerized services on Kubernetes so workloads move cleanly between on-premises data centers and Google Cloud.',
          'Global reach: deploying web frontends across multiple Google Cloud regions using a private fiber backbone to cut international latency.',
        ],
        nonExamples: [
          'Treating digital transformation as buying faster on-premises racks while leaving manual deployment processes unchanged.',
          'Assuming open-cloud portability means zero architectural planning when migrating proprietary mainframe code.',
        ],
        misconception: 'Business leaders often conflate cloud migration (moving existing VMs) with true digital transformation (modernizing business models, data pipelines, and customer delivery).',
        dataRows: [
          ['Elasticity', 'Scales compute up and down automatically with demand', 'Over-provisioning permanent hardware for rare peaks'],
          ['Open-Cloud Portability', 'Relies on open standards like Kubernetes and APIs', 'Hard-coding proprietary single-vendor lock-in layers'],
          ['Business Agility', 'Launches pilot products in days with low upfront risk', 'Waiting six months for data-center hardware procurement'],
        ],
        retrieval: [
          'How does elasticity differ from simple one-way capacity expansion during seasonal retail spikes?',
          'Why do regulated enterprises prioritize open-cloud standards when evaluating multicloud risk?',
        ],
        transfer: 'Link every technical cloud feature back to a concrete executive outcome: faster time-to-market, resilient customer experience, or lower capital risk.',
        check: {
          prompt: 'Which capability allows an online retailer to absorb a 10x holiday surge and shrink capacity back down automatically?',
          choices: [
            'Cloud elasticity',
            'Fixed data-center rack leasing',
            'Manual quarterly server procurement',
            'Static single-zone hardware allocation',
          ],
          answerIndex: 0,
          rationale: 'Elasticity automatically expands resources during demand spikes and releases idle capacity afterward so businesses pay only for active usage.',
        },
      },
      {
        heading: 'CapEx vs. OpEx Economics, TCO Modeling & Cloud FinOps Foundations',
        keyTerms: ['CapEx', 'OpEx', 'Total Cost of Ownership', 'FinOps', 'Committed Use Discount'],
        content: 'On-premises data centers rely heavily on Capital Expenditure (CapEx): large upfront outlays for servers, storage arrays, cooling, and real estate depreciated over 3-5 years regardless of utilization. Cloud computing shifts infrastructure toward Operational Expenditure (OpEx), paying variable monthly fees aligned with actual consumption. Total Cost of Ownership (TCO) compares full 3-to-5-year costs—including power, cooling, refresh cycles, staff patching, and downtime risk—not just server sticker prices. Cloud FinOps unites finance, engineering, and business owners through budgets, labels, rightsizing, and 1-year or 3-year Committed Use Discounts (CUDs) for predictable steady baselines.',
        examples: [
          'TCO comparison: avoiding a $450,000 upfront hardware refresh plus $120,000/yr facilities upkeep by moving to $220,000/yr variable cloud spend saves $150,000 over 3 years.',
          'Committed Use Discount: locking predictable 24/7 production baseline at a 3-year CUD (~55% off) cuts $20,000/mo on-demand spend by $132,000/yr.',
          'FinOps accountability: tagging every GCP project with cost-center labels and setting 50%/90%/100% Cloud Billing budget alerts.',
        ],
        nonExamples: [
          'Assuming "lift-and-shift" into the cloud automatically reduces monthly bills without rightsizing oversized VMs or shutting down idle dev servers.',
          'Buying a 3-year CUD for an unpredictable short-lived 2-month marketing experiment.',
        ],
        misconception: 'Executives sometimes assume OpEx cloud spend is unconditionally cheaper than CapEx; unmonitored cloud sprawl with idle resources can exceed on-premises budgets without active FinOps governance.',
        dataRows: [
          ['CapEx (On-Premises)', 'High upfront hardware purchase, fixed depreciation', 'Ignoring power, cooling, and staff refresh in TCO'],
          ['OpEx (Cloud Variable)', 'Pay-as-you-go aligned with business demand', 'Leaving dev/test VMs running 24/7 unmonitored'],
          ['Committed Use Discounts', '1-yr (~37%) or 3-yr (~55%) savings on steady base', 'Over-committing above minimum predictable usage'],
        ],
        retrieval: [
          'Why should FinOps teams reserve Committed Use Discounts for steady baseline load rather than spiky bursts?',
          'Which hidden on-premises expenses must be included for an honest 3-year TCO comparison?',
        ],
        transfer: 'Match pricing models to workload predictability: CUDs for steady 24/7 baselines, Spot VMs for fault-tolerant batch jobs, and autoscale/scale-to-zero for bursts.',
        check: {
          prompt: 'Which spending model shifts large upfront server purchases into variable monthly consumption fees?',
          choices: [
            'OpEx billing',
            'Fixed capital depreciation',
            'Multi-year colocation leasing',
            'Upfront hardware amortization',
          ],
          answerIndex: 0,
          rationale: 'Operational Expenditure (OpEx) replaces large upfront capital purchases with pay-as-you-go monthly cloud fees aligned to actual usage.',
        },
      },
      {
        heading: 'Cloud Service Models (IaaS, PaaS, SaaS) & Responsibility Boundaries',
        keyTerms: ['IaaS', 'PaaS', 'SaaS', 'managed service', 'undifferentiated heavy lifting'],
        content: 'Cloud service models trade granular control for lower operational overhead. Infrastructure as a Service (IaaS, such as Compute Engine) gives virtualized compute, networking, and storage while leaving OS patching, middleware, and runtime maintenance to the customer. Platform as a Service (PaaS, such as App Engine and Cloud Run) abstracts servers and OS patching so developers deploy code directly. Software as a Service (SaaS, such as Google Workspace) delivers complete ready-to-use applications where the customer focuses solely on user access and data configuration.',
        examples: [
          'IaaS (Compute Engine): migrating a legacy ERP requiring custom Linux kernel modules and full OS control.',
          'PaaS (App Engine / Cloud Run): launching a customer-facing web API rapidly without maintaining virtual machines or OS security patches.',
          'SaaS (Google Workspace): equipping 2,000 employees with email, docs, and video conferencing with zero software installation.',
        ],
        nonExamples: [
          'Choosing IaaS virtual machines when a small startup wants zero OS patching overhead for a standard HTTP microservice.',
          'Expecting Google Cloud to patch a custom application\'s SQL injection bug inside an IaaS VM.',
        ],
        misconception: 'Teams sometimes assume moving to PaaS or SaaS transfers ownership of customer data governance and user access permissions to Google—customers ALWAYS own their data and IAM permissions.',
        dataRows: [
          ['IaaS (Compute Engine)', 'Max OS/network control; customer patches OS', 'Picking IaaS when team lacks Linux ops staff'],
          ['PaaS (Cloud Run / App Engine)', 'Google manages OS & runtime; team ships code', 'Assuming PaaS allows custom kernel drivers'],
          ['SaaS (Google Workspace)', 'Turnkey app; customer manages users & data', 'Assuming Google classifies your confidential files'],
        ],
        retrieval: [
          'Across on-premises, IaaS, PaaS, and SaaS, which security responsibilities ALWAYS stay with the customer?',
          'When does Compute Engine (IaaS) beat Cloud Run (PaaS) despite higher operational maintenance?',
        ],
        transfer: 'Move as high up the managed-service stack (SaaS > PaaS > IaaS) as workload customization requirements permit.',
        check: {
          prompt: 'Which service model lets developers deploy code directly without managing underlying operating-system patches?',
          choices: [
            'PaaS',
            'Bare-metal colocation racks',
            'Self-hosted on-premises hardware',
            'Custom virtual-machine IaaS',
          ],
          answerIndex: 0,
          rationale: 'Platform as a Service (PaaS) handles server provisioning, OS patching, and runtime scaling automatically so teams focus on application code.',
        },
      },
      {
        heading: 'Google Cloud Adoption Framework (Learn, Lead, Scale, Secure)',
        keyTerms: ['Cloud Adoption Framework', 'Tactical maturity', 'Strategic maturity', 'Transformational maturity', 'executive sponsorship'],
        content: 'The Google Cloud Adoption Framework assesses organizational readiness across four themes—Learn (upskilling and partner leverage), Lead (executive sponsorship and cross-functional teams), Scale (cloud-native automation and SRE practices), and Secure (identity-centric zero-trust controls)—and three maturity phases: Tactical (isolated cost-cutting projects), Strategic (broader enterprise workloads with repeatable templates), and Transformational (cloud-native innovation driving core business growth). Technical migrations stall most often from cultural silos and lack of executive alignment rather than cloud infrastructure limits.',
        examples: [
          'Learn theme: pairing internal engineers with certified cloud partners and structured training before migrating mission-critical systems.',
          'Lead theme: creating a cross-functional Cloud Center of Excellence (CCoE) with Finance, Security, and Engineering leaders.',
          'Scale theme: replacing manual ticket-based server provisioning with repeatable Infrastructure-as-Code (Terraform) pipelines.',
        ],
        nonExamples: [
          'Moving 500 applications overnight in a single "big bang" cutover before training operations and security teams.',
          'Treating cloud adoption purely as an IT infrastructure purchase with zero business-unit sponsorship.',
        ],
        misconception: 'Organizations often mistake early "Tactical" cost-saving lifts for "Transformational" maturity; transformational maturity embeds cloud-native data, AI, and automated resilience across business lines.',
        dataRows: [
          ['Learn & Lead Themes', 'Upskill staff, executive sponsor, cross-team CCoE', 'Running cloud pilots inside an isolated IT silo'],
          ['Scale & Secure Themes', 'Automate IaC/CI-CD and enforce identity controls', 'Copy-pasting manual perimeter firewall tickets'],
          ['Tactical -> Transformational', 'Progress from ad-hoc lifts to business innovation', 'Expecting instant transformation on Day 1'],
        ],
        retrieval: [
          'What are the four themes of the Google Cloud Adoption Framework?',
          'Why does executive sponsorship under the Lead theme prevent cross-departmental bottlenecks?',
        ],
        transfer: 'When a CDL scenario describes stalled migration due to skills gaps, turf wars, or manual tickets, map the root cause to Learn, Lead, Scale, or Secure.',
        check: {
          prompt: 'In the Cloud Adoption Framework, which maturity phase reflects isolated ad-hoc workloads aimed mainly at short-term cost cuts?',
          choices: [
            'Tactical',
            'Transformational cloud-native',
            'Enterprise-wide Strategic',
            'Autonomous AI-first maturity',
          ],
          answerIndex: 0,
          rationale: 'Tactical maturity characterizes early, isolated cloud workloads with minimal automation focused primarily on near-term cost or quick-win goals.',
        },
      },
    ],
  },
  {
    unit: 2,
    summary: 'Master Google Cloud\'s data value chain: object storage classes, operational relational/NoSQL databases, serverless analytics in BigQuery, and real-time streaming pipelines.',
    objective: 'Select the optimal Google Cloud storage, database, and analytics architecture based on data structure, access frequency, consistency, and cost economics.',
    sections: [
      {
        heading: 'Data Value Chain, Structured vs. Unstructured Data & Governance',
        keyTerms: ['structured data', 'semi-structured data', 'unstructured data', 'data lake', 'Dataplex'],
        content: 'Modern organizations turn raw operational events into competitive decisions along the data value chain: ingest, store, process, analyze, and activate. Structured data conforms to strict tabular rows and columns (sales ledgers, SQL schemas); semi-structured data uses self-describing tags (JSON, XML, IoT telemetry); unstructured data has no fixed schema (medical images, PDFs, call recordings, video). Data silos trap records inside isolated departmental systems, blocking cross-enterprise insight. Unified governance via Dataplex centralizes data cataloging, lineage, quality checks, and fine-grained access policies across lakes and warehouses.',
        examples: [
          'Structured vs. unstructured: storing transaction rows in Cloud SQL/BigQuery while storing scanned PDF invoices and videos in Cloud Storage.',
          'Breaking data silos: unifying e-commerce clicks, store POS logs, and inventory feeds into one governed analytics layer.',
          'Data governance: using Dataplex and Sensitive Data Protection (Cloud DLP) to auto-tag PII columns before analysts query datasets.',
        ],
        nonExamples: [
          'Storing 50 TB of raw MP4 security videos directly inside relational rows of a Cloud SQL database.',
          'Granting every analyst blanket admin access to raw unmasked customer SSN tables.',
        ],
        misconception: 'Leaders sometimes treat a data lake and a data warehouse as mutually exclusive; a modern lakehouse pairs low-cost Cloud Storage for raw files with BigQuery for governed SQL analytics.',
        dataRows: [
          ['Structured Data', 'Fixed tabular schema -> Cloud SQL, Spanner, BigQuery', 'Dumping raw binary videos into SQL tables'],
          ['Semi-Structured (JSON)', 'Flexible attributes -> Firestore, BigQuery JSON', 'Rewriting rigid schemas for every app update'],
          ['Unstructured (Media/PDF)', 'Binary objects -> Cloud Storage (+ Document/Vision AI)', 'Attempting direct SQL joins on raw JPEGs'],
        ],
        retrieval: [
          'How do structured, semi-structured, and unstructured data map to different Google Cloud storage services?',
          'Why does central data governance (lineage and PII masking) accelerate rather than slow analytics adoption?',
        ],
        transfer: 'First classify the data format (tabular vs. JSON/key-value vs. media files) and workload pattern (OLTP transactions vs. OLAP analytics) before naming a GCP service.',
        check: {
          prompt: 'Which Google Cloud service unifies data discovery, lineage, quality checks, and centralized governance across lakes and warehouses?',
          choices: [
            'Dataplex',
            'Cloud Memorystore cache',
            'Compute Engine MIGs',
            'Cloud Load Balancing',
          ],
          answerIndex: 0,
          rationale: 'Dataplex provides an intelligent data fabric that centralizes metadata cataloging, data quality, lineage, and unified governance across Cloud Storage and BigQuery.',
        },
      },
      {
        heading: 'Cloud Storage Classes & Lifecycle Cost Economics',
        keyTerms: ['Standard storage', 'Nearline storage', 'Coldline storage', 'Archive storage', 'Autoclass'],
        content: 'Google Cloud Storage stores virtually unlimited unstructured objects with 11 nines (99.999999999%) annual durability across four classes offering identical low-millisecond latency and APIs, differing ONLY in monthly storage rates, minimum storage durations, and retrieval fees. Standard suits hot frequently accessed data (no minimum duration); Nearline suits backups read less than once per 30 days (30-day minimum); Coldline suits quarterly disaster recovery (90-day minimum); Archive suits multi-year regulatory retention read less than once a year (365-day minimum). Object Lifecycle Management and Autoclass automate transitions to lower-cost tiers as objects age.',
        examples: [
          'Minimum-duration rule: deleting an Archive object after 65 days still incurs an early-deletion charge covering the remaining 300 days of the 365-day minimum.',
          'Cost savings: moving 50 TB of quarterly audit backups from Standard ($0.020/GB) to Coldline ($0.004/GB) cuts base storage spend by $800/month.',
          'Autoclass: automatically migrating buckets with unpredictable access patterns across classes without writing brittle manual age rules.',
        ],
        nonExamples: [
          'Placing a hot website\'s daily product images in Archive storage (high per-GB retrieval fees quickly exceed storage savings).',
          'Assuming Archive objects take hours to thaw like legacy tape silos—GCP Archive still offers instant millisecond API access.',
        ],
        misconception: 'Candidates coming from other clouds often assume Google Cloud Archive requires multi-hour manual restore waits, when all four GCP storage classes deliver instant millisecond retrieval (with higher per-GB retrieval fees on colder tiers).',
        dataRows: [
          ['Standard (Hot)', 'Frequent reads; 0-day min; $0 retrieval fee', 'Storing 7-year regulatory archives here forever'],
          ['Nearline / Coldline', '30-day / 90-day min; lower storage + retrieval fee', 'Deleting objects after 5 days (early-deletion fee)'],
          ['Archive (Compliance)', '365-day min; lowest storage rate; instant API read', 'Assuming multi-hour tape thaw latency on GCP'],
        ],
        retrieval: [
          'What are the minimum storage durations for Standard, Nearline, Coldline, and Archive in Cloud Storage?',
          'When is Cloud Storage Autoclass superior to hand-crafted age-based lifecycle rules?',
        ],
        transfer: 'Match access frequency first (hot -> Standard, <1/mo -> Nearline, <1/quarter -> Coldline, <1/yr -> Archive) and watch out for early-deletion traps.',
        check: {
          prompt: 'Which Cloud Storage class offers the lowest storage rate for regulatory backups retained for 7 years and accessed less than once annually?',
          choices: [
            'Archive',
            'Standard regional tier',
            'Nearline 30-day tier',
            'Cloud Memorystore RAM',
          ],
          answerIndex: 0,
          rationale: 'Archive storage provides the lowest at-rest storage rate (365-day minimum duration) for multi-year compliance archives accessed less than once a year.',
        },
      },
      {
        heading: 'Operational Databases: Cloud SQL, Spanner, Firestore, Bigtable & Memorystore',
        keyTerms: ['Cloud SQL', 'Cloud Spanner', 'Firestore', 'Cloud Bigtable', 'Memorystore'],
        content: 'Choosing the right managed operational database hinges on data model, scale, and geographic consistency. Cloud SQL runs fully managed MySQL, PostgreSQL, and SQL Server for regional relational workloads up to tens of terabytes. Cloud Spanner delivers globally distributed relational SQL with horizontal scaling, strong external consistency, and up to 99.999% availability (~5.26 min/yr downtime). Firestore is a serverless NoSQL document database ideal for mobile/web apps needing real-time sync and offline support. Cloud Bigtable is a wide-column NoSQL engine built for petabyte-scale, sub-10ms IoT, financial tick, and AdTech time-series workloads. Memorystore delivers managed Redis/Memcached in-memory caching for sub-millisecond reads.',
        examples: [
          'Cloud Spanner: a global payment ledger requiring ACID SQL transactions across North America, Europe, and Asia simultaneously.',
          'Cloud Bigtable: ingesting 5 million IoT factory sensor metrics per second at single-digit millisecond latency.',
          'Firestore: syncing live shopping carts and chat states across iOS, Android, and web clients with offline support.',
        ],
        nonExamples: [
          'Deploying Cloud Spanner for a tiny 20 GB single-region departmental WordPress site (Cloud SQL is far more cost-effective).',
          'Using Cloud SQL for multi-petabyte high-throughput IoT sensor streams instead of Cloud Bigtable.',
        ],
        misconception: 'Candidates frequently confuse Cloud Bigtable (low-latency operational wide-column NoSQL for streaming IoT/AdTech) with BigQuery (serverless SQL analytics data warehouse for petabyte BI queries).',
        dataRows: [
          ['Cloud SQL vs. Spanner', 'Regional SQL (SQL) vs. Global horizontal SQL (Spanner)', 'Buying Spanner for tiny regional apps'],
          ['Firestore (Document)', 'Mobile/web apps, real-time client sync, offline mode', 'Using Firestore for heavy multi-table SQL analytics'],
          ['Bigtable vs. Memorystore', 'Petabyte wide-column IoT vs. sub-ms in-memory cache', 'Confusing Bigtable (OLTP) with BigQuery (OLAP)'],
        ],
        retrieval: [
          'Which single requirement (global horizontal write scaling + strong SQL consistency) uniquely points to Cloud Spanner over Cloud SQL?',
          'How do Cloud Bigtable and BigQuery complement each other in an IoT telemetry architecture?',
        ],
        transfer: 'Scan the prompt for anchor keywords: "MySQL/PostgreSQL lift" -> Cloud SQL; "global ACID + 99.999%" -> Spanner; "mobile offline sync" -> Firestore; "petabyte IoT <10ms" -> Bigtable; "sub-ms cache" -> Memorystore.',
        check: {
          prompt: 'Which fully managed relational database provides global horizontal scaling, strong consistency, and 99.999% availability?',
          choices: [
            'Cloud Spanner',
            'Cloud SQL single-zone',
            'Firestore Native mode',
            'Memorystore for Redis',
          ],
          answerIndex: 0,
          rationale: 'Cloud Spanner uniquely combines relational SQL semantics, global horizontal scaling, strong external consistency, and a 99.999% multi-region SLA.',
        },
      },
      {
        heading: 'Analytics & Streaming Pipelines: BigQuery, Pub/Sub, Dataflow, Dataproc & Looker',
        keyTerms: ['BigQuery', 'Pub/Sub', 'Dataflow', 'Dataproc', 'Looker'],
        content: 'Google Cloud separates storage from serverless compute to scale analytics effortlessly. BigQuery is a fully managed, serverless enterprise data warehouse supporting standard SQL across petabytes with pay-per-TB on-demand or slot-based capacity pricing; partitioning and clustering prune scanned bytes dramatically. Pub/Sub provides asynchronous, globally scalable event ingestion decoupling producers from consumers. Dataflow executes unified batch and streaming ETL/ELT pipelines based on open-source Apache Beam with serverless autoscaling. Dataproc runs managed Apache Hadoop and Spark clusters for migrating existing on-premises Spark jobs rapidly. Looker delivers governed enterprise business intelligence dashboards and a shared semantic metrics layer.',
        examples: [
          'Real-time fraud pipeline: POS events -> Pub/Sub -> Dataflow streaming enrichment -> BigQuery -> Looker live dashboard.',
          'BigQuery cost control: partitioning a 120 TB daily table by date so a 30-day query scans only ~10 TB instead of all 120 TB, saving over 91% of query cost.',
          'Hadoop migration: moving legacy on-premises Apache Spark jobs to ephemeral Dataproc clusters backed by Cloud Storage.',
        ],
        nonExamples: [
          'Running "SELECT *" on an unpartitioned multi-terabyte BigQuery table when only 3 columns and 7 days are needed.',
          'Using Dataproc to build a brand-new serverless streaming pipeline when Dataflow avoids all cluster sizing.',
        ],
        misconception: 'Teams often think BigQuery is strictly for static historical batch reports, overlooking its built-in streaming inserts, BigQuery ML SQL modeling, and BI Engine acceleration.',
        dataRows: [
          ['BigQuery (Data Warehouse)', 'Serverless petabyte SQL; partition/cluster saves cost', 'Running SELECT * across full unpartitioned tables'],
          ['Pub/Sub + Dataflow', 'Decoupled event ingestion + serverless Beam ETL', 'Building custom VM queues instead of Pub/Sub'],
          ['Dataproc vs. Looker', 'Managed Hadoop/Spark lift vs. governed BI semantic layer', 'Using Looker as a raw ETL transformation engine'],
        ],
        retrieval: [
          'Why does selecting only needed columns and partitioning by date reduce BigQuery on-demand query bills so sharply?',
          'When is Dataproc preferred over Dataflow during an enterprise analytics migration?',
        ],
        transfer: 'Trace the streaming chain cleanly: Ingest (Pub/Sub) -> Transform (Dataflow / Dataproc) -> Warehouse (BigQuery) -> Governed BI (Looker).',
        check: {
          prompt: 'Which serverless Google Cloud service runs unified batch and real-time streaming data pipelines built on Apache Beam?',
          choices: [
            'Dataflow',
            'Looker semantic layer',
            'Cloud SQL read replica',
            'Cloud Armor WAF policy',
          ],
          answerIndex: 0,
          rationale: 'Dataflow provides fully managed, serverless autoscaling execution for both batch and streaming Apache Beam ETL pipelines.',
        },
      },
    ],
  },
  {
    unit: 3,
    summary: 'Master Google Cloud AI business framing, build-vs-buy choices across pre-trained APIs, BigQuery ML, and Vertex AI generative models, plus Responsible AI governance.',
    objective: 'Select the fastest, most cost-effective, and ethically governed Google Cloud AI solution for enterprise use cases.',
    sections: [
      {
        heading: 'AI/ML Fundamentals, Data Quality & Business Problem Framing',
        keyTerms: ['supervised learning', 'unsupervised learning', 'generative AI', 'feature quality', 'overfitting'],
        content: 'Artificial intelligence encompasses rule-based systems, machine learning (algorithms that learn patterns from historical data rather than explicit if/else rules), deep learning (multi-layer neural networks excelling on images, audio, and language), and generative AI (foundation models creating new text, code, images, or summaries). Supervised learning trains on labeled examples for classification or regression; unsupervised learning discovers hidden clusters without labels. The number-one determinant of production ML success is clean, representative, timely training data—not merely picking the most complex model architecture.',
        examples: [
          'Supervised classification: training a churn model on labeled past customer records (renewed vs. canceled) to flag at-risk accounts.',
          'Unsupervised clustering: segmenting anonymous web shoppers into behavioral personas without predefined labels.',
          'Overfitting check: a model scoring 99% on training data but 62% on new customers memorized noise rather than generalizable patterns.',
        ],
        nonExamples: [
          'Building a deep neural network for a fixed deterministic tax-bracket lookup that simple business rules solve with 100% accuracy.',
          'Launching a predictive model trained on 5-year-old uncleaned records filled with missing fields and duplicates.',
        ],
        misconception: 'Business leaders sometimes treat ML as a magic fix for messy data, when poor training data quality guarantees biased or unreliable predictions ("garbage in, garbage out").',
        dataRows: [
          ['Supervised ML', 'Labeled history -> predict churn, fraud, demand', 'Applying ML where exact deterministic rules suffice'],
          ['Unsupervised ML', 'Unlabeled data -> customer clustering, anomaly detection', 'Expecting exact labeled class accuracy without labels'],
          ['Data Readiness First', 'Clean, representative, balanced, fresh features', 'Tuning algorithms while ignoring missing/biased data'],
        ],
        retrieval: [
          'When should an executive choose deterministic software rules instead of machine learning?',
          'How does overfitting appear when comparing training accuracy against unseen validation accuracy?',
        ],
        transfer: 'Verify three prerequisites before greenlighting any AI project: clear business KPI, high-quality representative data, and measurable human fallback.',
        check: {
          prompt: 'Which ML paradigm trains on historical examples containing known target labels such as "fraud" or "legitimate"?',
          choices: [
            'Supervised learning',
            'Unsupervised k-means clustering',
            'Unlabeled anomaly grouping',
            'Rule-only static scripting',
          ],
          answerIndex: 0,
          rationale: 'Supervised learning uses labeled input-output pairs (e.g., past transactions tagged fraud or legitimate) to train models that predict outcomes on new records.',
        },
      },
      {
        heading: 'Pre-Trained AI APIs & BigQuery ML (Fastest Time-to-Value)',
        keyTerms: ['Vision AI', 'Document AI', 'Translation API', 'Speech-to-Text', 'BigQuery ML'],
        content: 'Google Cloud follows a practical build-vs-buy spectrum: always prefer pre-trained AI APIs when a standard perception or language capability already solves the business need with zero ML engineering or training dataset required. Pre-trained APIs include Cloud Vision AI (image labels/OCR), Document AI (structured invoice/form extraction), Speech-to-Text and Text-to-Speech, Cloud Translation, and Natural Language API (sentiment/entities). When business analysts already store structured tabular data in BigQuery and want custom forecasting or churn models without exporting data or writing Python, BigQuery ML trains models directly using standard SQL statements.',
        examples: [
          'Document AI: extracting vendor name, line items, and totals from 50,000 scanned PDF invoices per month via API calls.',
          'BigQuery ML: a SQL analyst running CREATE MODEL inside BigQuery to predict quarterly customer churn directly on warehouse tables.',
          'Speech-to-Text + Natural Language API: transcribing call-center recordings and scoring customer sentiment without hiring a deep-learning team.',
        ],
        nonExamples: [
          'Spending six months training a custom neural network from scratch just to translate product descriptions from English to Spanish.',
          'Exporting 10 TB out of BigQuery to laptop CSVs to train a simple linear regression model.',
        ],
        misconception: 'Teams often jump straight to custom Vertex AI pipelines when a turnkey pre-trained API (like Document AI or Translation API) or SQL-native BigQuery ML delivers production results in days at a fraction of the cost.',
        dataRows: [
          ['Pre-Trained AI APIs', 'Zero ML expertise/training data; Vision, DocAI, Speech', 'Building custom OCR from scratch for standard invoices'],
          ['BigQuery ML', 'SQL analysts train tabular models right inside BigQuery', 'Exporting terabytes out of BigQuery for basic regression'],
          ['Contact Center AI', 'Turnkey virtual agents + live agent assist', 'Hand-coding IVR trees from raw audio libraries'],
        ],
        retrieval: [
          'What two organizational constraints make BigQuery ML the ideal choice over custom Python ML training?',
          'Which pre-trained Google Cloud API specializes in extracting structured fields from messy PDF forms and receipts?',
        ],
        transfer: 'Follow Google Cloud\'s AI ladder bottom-up for fastest ROI: Pre-trained API -> BigQuery ML (SQL tabular) -> AutoML -> Custom Vertex AI.',
        check: {
          prompt: 'Which capability lets SQL data analysts train churn-prediction models directly on warehouse tables without moving data or writing Python?',
          choices: [
            'BigQuery ML',
            'Custom GPU training clusters',
            'Cloud Armor security rules',
            'Apigee API proxy gateways',
          ],
          answerIndex: 0,
          rationale: 'BigQuery ML empowers SQL analysts to create and execute machine learning models directly inside BigQuery using standard SQL syntax.',
        },
      },
      {
        heading: 'Vertex AI, Foundation Models, Grounding (RAG) & Custom MLOps',
        keyTerms: ['Vertex AI', 'Model Garden', 'Retrieval-Augmented Generation', 'prompt engineering', 'MLOps'],
        content: 'Vertex AI is Google Cloud\'s unified platform for both custom machine learning (AutoML and custom TensorFlow/PyTorch training, Feature Store, Model Registry, continuous drift monitoring) and enterprise generative AI. Through Vertex AI Model Garden, organizations access Gemini multimodal models alongside open and partner models. To adapt generative models to proprietary company knowledge, start with prompt engineering, then add Grounding / Retrieval-Augmented Generation (RAG) via Vertex AI Search so responses cite verifiable internal documents and cut hallucinations—reserving fine-tuning for specialized domain tone or structured output formats.',
        examples: [
          'RAG / Grounding: connecting Gemini to internal HR policy PDFs via Vertex AI Search so employee answers cite exact current handbook sections.',
          'Context caching: caching a shared 100,000-token technical manual across thousands of daily queries to slash repeated input-token costs by ~75%.',
          'Vertex AI Model Monitoring: automatically alerting MLOps teams when live customer feature distributions drift away from training baselines.',
        ],
        nonExamples: [
          'Fine-tuning a massive foundation model daily just to reflect changing product inventory prices (RAG handles dynamic facts cleanly).',
          'Deploying a custom model once without monitoring data drift or accuracy degradation over time.',
        ],
        misconception: 'Executives often assume fine-tuning is the primary way to teach a foundation model new company facts, when Grounding / RAG is far cheaper, fresher, auditable with citations, and less prone to hallucination.',
        dataRows: [
          ['Prompt Engineering', 'Fastest, zero training cost; guides format and tone', 'Fine-tuning before testing clear system instructions'],
          ['Grounding / RAG', 'Retrieves fresh internal docs; cuts hallucinations', 'Expecting static training weights to know today\'s prices'],
          ['Vertex AI MLOps', 'Pipelines, Model Registry, drift alerts, endpoints', 'Treating ML deployment as a one-time laptop script'],
        ],
        retrieval: [
          'Why is Grounding with Retrieval-Augmented Generation (RAG) preferred over fine-tuning for rapidly changing company knowledge?',
          'How does Vertex AI unify both traditional custom ML and enterprise generative AI workloads?',
        ],
        transfer: 'For GenAI adaptation questions, follow the cost-and-freshness ladder: Prompting -> Grounding/RAG -> Parameter-Efficient Fine-Tuning.',
        check: {
          prompt: 'Which technique connects a generative AI model to live internal company documents to improve factual accuracy and add citations?',
          choices: [
            'Grounding with RAG',
            'Zero-shot temperature raising',
            'Coldline archive compression',
            'Unmanaged static fine-tuning',
          ],
          answerIndex: 0,
          rationale: 'Retrieval-Augmented Generation (RAG) grounds model responses in verified, up-to-date enterprise documents, reducing hallucinations and enabling source citations.',
        },
      },
      {
        heading: 'Responsible AI Governance, Bias Auditing & AI Cost Controls',
        keyTerms: ['Responsible AI', 'algorithmic bias', 'explainable AI', 'human-in-the-loop', 'data privacy'],
        content: 'Google\'s Responsible AI Principles emphasize building AI that is socially beneficial, avoids creating or reinforcing unfair bias, is built and tested for safety, remains accountable to people, and incorporates privacy design principles. Enterprise AI deployments mitigate risks using Vertex Explainable AI (feature attributions showing why a loan or claim was flagged), human-in-the-loop review for high-stakes decisions, safety filters, and contractual enterprise data-governance guarantees (Google Cloud does NOT use customer Vertex AI prompts or outputs to train shared foundation models). FinOps controls for GenAI include model routing (using lightweight Flash models for simple tasks), prompt brevity, context caching, and token quotas.',
        examples: [
          'Enterprise privacy: confirming Vertex AI customer prompts stay isolated within the customer\'s tenant and never train Google\'s public models.',
          'Explainable AI: showing credit underwriters which specific financial features drove an automated risk score for regulatory transparency.',
          'Model routing FinOps: sending routine ticket classification to a fast low-cost model while reserving larger reasoning models for complex escalations.',
        ],
        nonExamples: [
          'Allowing an unreviewed GenAI model to deny healthcare claims or terminate employees automatically with zero human oversight.',
          'Evaluating a hiring model solely on overall accuracy while ignoring disparate rejection rates across demographic groups.',
        ],
        misconception: 'Stakeholders frequently worry that calling enterprise Vertex AI APIs leaks proprietary trade secrets into Google\'s public model training pool; enterprise Google Cloud contracts explicitly prohibit training shared models on customer data.',
        dataRows: [
          ['Fairness & Bias Audits', 'Test performance across demographic subgroups', 'Checking aggregate accuracy only on skewed history'],
          ['Explainability & HITL', 'Feature attributions + human review on high stakes', 'Deploying opaque black-box denials in regulated domains'],
          ['Enterprise Data Privacy', 'Customer Vertex AI prompts never train shared models', 'Pasting confidential PII into consumer free chatbots'],
        ],
        retrieval: [
          'How does Vertex Explainable AI help regulated industries meet transparency expectations?',
          'Name three FinOps levers that reduce enterprise generative AI token spend without hurting quality.',
        ],
        transfer: 'In high-stakes CDL scenarios (medical, legal, credit, hiring), always pair Explainable AI, subgroup bias audits, and human-in-the-loop oversight.',
        check: {
          prompt: 'Which safeguard is essential when deploying an AI risk-scoring model for high-stakes medical or lending decisions?',
          choices: [
            'Human-in-the-loop oversight',
            'Removing all audit trails',
            'Training on public social feeds',
            'Disabling explainability metrics',
          ],
          answerIndex: 0,
          rationale: 'High-stakes regulated decisions require human-in-the-loop review alongside explainability and fairness audits to ensure accountability and safety.',
        },
      },
    ],
  },
  {
    unit: 4,
    summary: 'Master infrastructure and application modernization: migration paths, Compute Engine, GKE containers, serverless Cloud Run, Apigee APIs, and hybrid/multicloud networking.',
    objective: 'Select optimal compute, container, serverless, hybrid, and API architectures to modernize legacy estates without unnecessary operational toil.',
    sections: [
      {
        heading: 'Migration Strategies (Lift-and-Shift vs. Modernize) & Compute Engine',
        keyTerms: ['lift and shift', 'improve and move', 'rip and replace', 'Compute Engine', 'Spot VMs'],
        content: 'Organizations modernize legacy estates along three primary paths: Lift-and-Shift (rehosting VMs directly onto Compute Engine for rapid data-center exit with minimal code changes), Improve-and-Move (modernizing parts of an app—such as moving to managed Cloud SQL or containers—during migration), and Rip-and-Replace (rebuilding from scratch as cloud-native microservices or adopting SaaS). Compute Engine provides customizable IaaS virtual machines with Live Migration (patching hosts without rebooting VMs), custom machine shapes, Autoscaling Managed Instance Groups, and Spot VMs offering 60-91% discounts for fault-tolerant batch workloads.',
        examples: [
          'Urgent data-center lease exit in 90 days: Lift-and-Shift existing VMs onto Compute Engine using Migrate to Virtual Machines, then optimize post-migration.',
          'Spot VMs: running overnight 3D video rendering or Monte Carlo simulations at ~80% off standard compute pricing because interrupted tasks can restart cleanly.',
          'Live Migration: Google Cloud transparently moves running VMs off hosts undergoing maintenance, preventing planned host-patching downtime.',
        ],
        nonExamples: [
          'Running a single-instance stateful payment database on preemptible Spot VMs (Spot VMs can be reclaimed with 30 seconds notice).',
          'Rewriting a stable 15-year-old legacy billing app from scratch when a data-center lease expires in 8 weeks.',
        ],
        misconception: 'Teams sometimes view Lift-and-Shift as a failure of modernization, when rapid rehosting is often the smartest Phase 1 step to exit an expiring data-center lease before refactoring safely in the cloud.',
        dataRows: [
          ['Lift-and-Shift (Rehost)', 'Fastest exit; minimal code change -> Compute Engine', 'Expecting full serverless savings without later tuning'],
          ['Improve-and-Move', 'Containerize or adopt Cloud SQL during migration', 'Attempting full rewrite under a 60-day lease deadline'],
          ['Spot VMs (60-91% off)', 'Fault-tolerant batch, CI builds, stateless rendering', 'Hosting stateful live checkout databases on Spot VMs'],
        ],
        retrieval: [
          'Why is Live Migration a distinct operational advantage for Compute Engine IaaS workloads?',
          'Under what business deadline does Lift-and-Shift clearly beat Rip-and-Replace?',
        ],
        transfer: 'Match migration path to timeline and ROI: urgent lease exit -> Lift-and-Shift; moderate time + high ops pain -> Improve-and-Move; obsolete legacy core -> Rip-and-Replace/SaaS.',
        check: {
          prompt: 'Which migration strategy moves existing virtual machines to Compute Engine rapidly with minimal code changes to beat an expiring lease?',
          choices: [
            'Lift and shift',
            'Full microservices rewrite',
            'Custom ASIC hardware rebuild',
            'Manual bare-metal re-coding',
          ],
          answerIndex: 0,
          rationale: 'Lift-and-shift (rehosting) migrates existing virtual machines directly onto Compute Engine with minimal refactoring for the fastest data-center exit.',
        },
      },
      {
        heading: 'Containers, Microservices & Google Kubernetes Engine (GKE)',
        keyTerms: ['containers', 'microservices', 'Google Kubernetes Engine', 'GKE Autopilot', 'Artifact Registry'],
        content: 'Containers package application code together with its exact libraries and dependencies into lightweight, portable images stored in Artifact Registry, eliminating "works on my machine" drift while booting in seconds rather than minutes like full VMs. Pairing containers with a microservices architecture lets independent teams deploy, scale, and update individual business capabilities without redeploying a fragile monolith. Google Kubernetes Engine (GKE) automates container orchestration, self-healing, rolling updates, and autoscaling; GKE Autopilot goes further by managing node provisioning, security hardening, and bin-packing automatically so teams pay strictly for running pods.',
        examples: [
          'Microservices agility: scaling only the Checkout container service 8x during a flash sale while keeping the Reviews service at 2 replicas.',
          'GKE Autopilot: letting Google manage Kubernetes worker nodes, upgrades, and security posture automatically to shrink DevOps toil.',
          'Self-healing: Kubernetes automatically restarts crashed containers and reschedules pods onto healthy nodes within seconds.',
        ],
        nonExamples: [
          'Packaging an entire tightly coupled 20-GB monolith into one giant container and expecting independent microservice release velocity.',
          'Managing raw Kubernetes control planes manually on Compute Engine VMs when GKE automates upgrades and multi-zone HA.',
        ],
        misconception: 'Unlike virtual machines that virtualize full guest operating systems, containers share the host OS kernel, making them far lighter, faster to start, and denser per server.',
        dataRows: [
          ['Containers vs. VMs', 'Share host OS kernel; fast start, high bin-pack density', 'Confusing container images with full guest-OS VMs'],
          ['GKE Standard vs. Autopilot', 'Node control (Standard) vs. pod-only managed (Autopilot)', 'Paying for idle unscheduled worker nodes on Standard'],
          ['Microservices', 'Independent deploy/scale per business domain', 'Over-splitting tiny 2-developer apps unnecessarily'],
        ],
        retrieval: [
          'What is the core operational difference between GKE Standard mode and GKE Autopilot mode?',
          'Why do containers achieve much higher workload density on physical hosts than traditional virtual machines?',
        ],
        transfer: 'Pick GKE when prompts emphasize portable multi-service Kubernetes orchestration, complex networking, or hybrid cluster consistency.',
        check: {
          prompt: 'Which GKE operational mode lets Google manage worker nodes automatically so teams pay only for running pods?',
          choices: [
            'GKE Autopilot',
            'Self-managed VM cluster',
            'Bare-metal Kubernetes host',
            'Manual static node pools',
          ],
          answerIndex: 0,
          rationale: 'GKE Autopilot provisions, secures, scales, and manages the underlying cluster nodes automatically, billing customers strictly for requested pod resources.',
        },
      },
      {
        heading: 'Serverless Compute: Cloud Run, Cloud Functions & App Engine',
        keyTerms: ['serverless', 'Cloud Run', 'Cloud Functions', 'scale to zero', 'event-driven architecture'],
        content: 'Serverless compute eliminates server provisioning, cluster upgrades, and idle baseline bills by scaling automatically from zero to thousands of instances in response to HTTP requests or cloud events. Cloud Run is Google Cloud\'s flagship serverless container platform—running any stateless containerized web app, API, or batch job in any programming language while scaling to zero when idle. Cloud Run functions (Cloud Functions) runs lightweight single-purpose event-driven snippets triggered by Cloud Storage uploads, Pub/Sub messages, or Firestore changes. App Engine provides a structured PaaS runtime with built-in traffic splitting and versioning.',
        examples: [
          'Scale-to-zero FinOps: an internal expense-approval web app used only 4 hours/day saves ~83% of compute cost on Cloud Run compared to an always-on VM.',
          'Event-driven automation: a Cloud Storage image upload automatically triggers a Cloud Function to generate thumbnails and update Firestore.',
          'Zero-ops container hosting: deploying a Python or Go Docker container straight to Cloud Run with HTTPS, autoscaling, and traffic rollbacks included.',
        ],
        nonExamples: [
          'Choosing an always-on 24/7 Compute Engine cluster for an unpredictable webhook that fires only 300 times per day.',
          'Assuming "serverless" means there are physically no servers—Google still runs the underlying servers transparently.',
        ],
        misconception: 'Many candidates think Cloud Run only supports one or two languages; because Cloud Run executes standard OCI/Docker containers, it runs virtually ANY language, runtime, or binary.',
        dataRows: [
          ['Cloud Run', 'Serverless containers; any language; scales to zero', 'Managing a whole GKE cluster for one simple HTTP API'],
          ['Cloud Functions', 'Lightweight single-purpose event triggers (GCS/PubSub)', 'Running long complex multi-route monoliths in one function'],
          ['App Engine', 'Opinionated PaaS with built-in versioning & splits', 'Expecting root OS/kernel customization on App Engine'],
        ],
        retrieval: [
          'How does Cloud Run combine the portability of containers with the zero-ops economics of serverless?',
          'When is Cloud Functions a cleaner fit than Cloud Run?',
        ],
        transfer: 'If a scenario asks for "any language container + scale to zero + minimal ops," pick Cloud Run immediately.',
        check: {
          prompt: 'Which serverless Google Cloud platform runs stateless containers in any programming language and scales to zero when idle?',
          choices: [
            'Cloud Run',
            'Compute Engine MIG',
            'Cloud Spanner cluster',
            'Persistent Disk SSD',
          ],
          answerIndex: 0,
          rationale: 'Cloud Run is a fully managed serverless platform that executes standard containers written in any language and scales automatically down to zero.',
        },
      },
      {
        heading: 'API Management (Apigee), Hybrid/Multicloud & Global Networking',
        keyTerms: ['Apigee', 'GKE Enterprise', 'Cloud Interconnect', 'Cloud CDN', 'Global VPC'],
        content: 'Modern enterprises expose legacy systems safely to partners and mobile apps through APIs. Apigee is Google Cloud\'s full-lifecycle API management platform providing rate limiting, OAuth/API-key security, developer portals, analytics, and monetization without rewriting backend legacy code. For regulated firms keeping some workloads on-premises or in AWS/Azure, GKE Enterprise (formerly Anthos) delivers a unified Kubernetes control plane, policy enforcement, and service mesh across hybrid and multicloud estates. Underneath sits Google\'s Global VPC and private fiber network, paired with Cloud CDN (caching static assets at global edge points), Cloud Load Balancing (single global anycast IP), and Dedicated/Partner Cloud Interconnect for private high-bandwidth links.',
        examples: [
          'Apigee facade: placing an Apigee API gateway in front of a legacy banking mainframe to enforce 100 RPS partner quotas, OAuth security, and usage billing.',
          'Cloud CDN offload: caching 85% of product photos at Google edge POPs cuts origin server load from 1,000,000 to 150,000 requests/hour and lowers latency.',
          'Cloud Interconnect: transferring 10 TB/night privately from a hospital data center over a 10 Gbps dedicated link in ~2.2 hours without traversing the public internet.',
        ],
        nonExamples: [
          'Exposing raw internal database ports directly to mobile apps instead of placing an Apigee API proxy in front.',
          'Sending sensitive terabyte nightly backups over congested consumer broadband when Cloud Interconnect provides predictable private bandwidth.',
        ],
        misconception: 'Unlike providers whose VPCs are isolated to a single region, a Google Cloud VPC is natively GLOBAL across all regions, simplifying multi-region private routing.',
        dataRows: [
          ['Apigee API Management', 'Rate limits, security, portal, monetization facade', 'Rewriting legacy backends just to add API quotas'],
          ['GKE Enterprise (Hybrid)', 'Consistent K8s policy across GCP, on-prem, AWS/Azure', 'Running separate bespoke tooling per cloud vendor'],
          ['Cloud CDN / Interconnect', 'Edge caching (CDN) & private high-speed links (Interconnect)', 'Confusing Cloud VPN (internet) with Dedicated Interconnect'],
        ],
        retrieval: [
          'How does Apigee unlock business value from legacy systems without requiring an immediate backend rewrite?',
          'When does an enterprise choose Dedicated Cloud Interconnect over standard Cloud VPN?',
        ],
        transfer: 'Anchor keywords: "API monetization/quotas/portal" -> Apigee; "manage on-prem + AWS + GCP uniformly" -> GKE Enterprise; "cache static edge assets" -> Cloud CDN.',
        check: {
          prompt: 'Which Google Cloud platform manages API security, partner rate limits, developer portals, and API monetization?',
          choices: [
            'Apigee',
            'Cloud Memorystore',
            'Cloud Scheduler cron',
            'Cloud Trace profiler',
          ],
          answerIndex: 0,
          rationale: 'Apigee delivers full-lifecycle API management including rate limiting, OAuth security, analytics, developer portals, and monetization.',
        },
      },
    ],
  },
  {
    unit: 5,
    summary: 'Master Google Cloud security governance, Shared Fate, Zero Trust, encryption/KMS, compliance/sovereignty, sustainability, SRE SLO error budgets, and FinOps optimization.',
    objective: 'Design trustworthy, compliant, resilient, carbon-aware, and cost-governed cloud operations at enterprise scale.',
    sections: [
      {
        heading: 'Shared Responsibility vs. Shared Fate, IAM & BeyondCorp Zero Trust',
        keyTerms: ['Shared Responsibility', 'Shared Fate', 'principle of least privilege', 'IAM', 'BeyondCorp Zero Trust'],
        content: 'Cloud security begins with clear boundaries: under Shared Responsibility, Google secures physical data centers, hardware, and managed infrastructure while customers secure identities, data classification, application code, and IAM permissions. Google Cloud advances this into "Shared Fate"—proactively providing secure-by-default blueprints, Risk Protection Program insights, and automated guardrails so customers succeed safely. Identity and Access Management (IAM) enforces the Principle of Least Privilege using predefined or custom roles bound cleanly to groups and service accounts across the resource hierarchy (Organization -> Folders -> Projects -> Resources). BeyondCorp Enterprise applies Zero Trust: never trusting a request merely because it came from an office VPN, instead verifying user identity, device posture, and context on every request.',
        examples: [
          'Least privilege IAM: assigning the predefined "BigQuery Data Viewer" role to an analytics Google Group instead of granting broad "Project Editor" rights.',
          'Resource hierarchy inheritance: setting an Organization Policy at the Folder level to block public Cloud Storage buckets across all 40 finance projects automatically.',
          'BeyondCorp Zero Trust: letting remote contractors access internal web tools securely via identity and device-health checks without deploying legacy corporate VPNs.',
        ],
        nonExamples: [
          'Granting basic Owner/Editor roles to every developer or downloading long-lived static service-account JSON keys onto laptops.',
          'Assuming a corporate office firewall perimeter guarantees internal network traffic is trustworthy.',
        ],
        misconception: 'Students often think IAM policies at a lower Project level can override a stricter Organization Policy "Deny" set at the Organization root; Organization-level constraints and Deny rules always take precedence.',
        dataRows: [
          ['Shared Responsibility / Fate', 'Google secures cloud + guardrails; you own data & IAM', 'Assuming Google auto-fixes overly broad IAM roles'],
          ['IAM Hierarchy', 'Org -> Folders -> Projects -> Resources (least privilege)', 'Granting basic Owner/Editor instead of predefined roles'],
          ['BeyondCorp Zero Trust', 'Verify identity + device posture on every access', 'Relying solely on castle-and-moat VPN perimeters'],
        ],
        retrieval: [
          'How does Google Cloud\'s "Shared Fate" model build upon traditional Shared Responsibility?',
          'Why should IAM roles be assigned to Google Groups rather than individual user email addresses?',
        ],
        transfer: 'Whenever an exam question mentions "minimum permissions," "avoid basic roles," or "secure remote access without VPN," choose IAM predefined roles and BeyondCorp Zero Trust.',
        check: {
          prompt: 'Which security model verifies user identity and device posture on every request instead of trusting corporate office network perimeters?',
          choices: [
            'BeyondCorp Zero Trust',
            'Open public subnet routing',
            'Shared basic Owner credentials',
            'Unauthenticated castle firewall',
          ],
          answerIndex: 0,
          rationale: 'BeyondCorp Zero Trust eliminates implicit trust in corporate network locations by authenticating user identity and device health on every application request.',
        },
      },
      {
        heading: 'Encryption, Cloud KMS, Secret Manager, Cloud Armor & Security Command Center',
        keyTerms: ['encryption at rest', 'CMEK', 'Secret Manager', 'Cloud Armor', 'Security Command Center'],
        content: 'Google Cloud encrypts all customer data at rest (AES-256) and in transit (TLS/ALTS) automatically by default using Google-managed keys. Regulated organizations requiring direct control over key rotation and revocation use Customer-Managed Encryption Keys (CMEK) inside Cloud Key Management Service (Cloud KMS). Application credentials, API tokens, and database passwords belong in Secret Manager—never hard-coded in Git repositories. At the network edge, Cloud Armor defends public apps against volumetric DDoS floods and OWASP web attacks (SQLi, XSS) via WAF rules. Security Command Center (SCC) provides centralized Cloud Security Posture Management (CSPM) and threat detection across the entire Google Cloud organization.',
        examples: [
          'CMEK via Cloud KMS: a bank retaining instant cryptographic revocation control over BigQuery and Cloud Storage data using keys it manages and rotates.',
          'Cloud Armor WAF: blocking a 50 Gbps volumetric DDoS flood and SQL-injection probes at Google\'s global edge before traffic hits backend services.',
          'Security Command Center: surfacing misconfigured public buckets, exposed service-account keys, and cryptomining alerts in one executive dashboard.',
        ],
        nonExamples: [
          'Checking database passwords into source code or environment variables in plain text instead of calling Secret Manager.',
          'Assuming you must manually turn on at-rest encryption in Cloud Storage (it is always enabled by default on GCP).',
        ],
        misconception: 'Candidates sometimes confuse Secret Manager (storing application passwords, API keys, and TLS certs) with Cloud KMS (managing cryptographic encryption keys used to encrypt/decrypt data).',
        dataRows: [
          ['Default Encryption vs. CMEK', 'Auto-encrypted always; CMEK gives customer key control', 'Believing GCP leaves storage unencrypted by default'],
          ['Secret Manager vs. KMS', 'App passwords/tokens (Secret Mgr) vs. crypto keys (KMS)', 'Hard-coding DB passwords in container Dockerfiles'],
          ['Cloud Armor vs. SCC', 'Edge DDoS/WAF defense (Armor) vs. org CSPM/threats (SCC)', 'Using IAM alone to stop volumetric Layer-7 DDoS floods'],
        ],
        retrieval: [
          'What exact business need justifies upgrading from Google-managed default encryption to CMEK in Cloud KMS?',
          'How do Cloud Armor and Security Command Center play complementary roles in defense-in-depth?',
        ],
        transfer: 'Map security tools cleanly: DDoS/WAF -> Cloud Armor; org-wide posture/misconfigs -> Security Command Center; passwords -> Secret Manager; key lifecycle -> Cloud KMS.',
        check: {
          prompt: 'Which Google Cloud service protects public web applications at the network edge against DDoS floods and OWASP SQL-injection attacks?',
          choices: [
            'Cloud Armor',
            'Secret Manager vault',
            'Cloud Billing budgets',
            'Looker Studio reports',
          ],
          answerIndex: 0,
          rationale: 'Cloud Armor integrates with Cloud Load Balancing at Google\'s global edge to block volumetric DDoS attacks and filter Layer-7 WAF exploits.',
        },
      },
      {
        heading: 'Compliance, Data Residency, Sovereignty & Cloud Sustainability',
        keyTerms: ['data residency', 'Assured Workloads', 'Confidential Computing', 'Carbon Footprint', 'region selection'],
        content: 'Global organizations face strict regulatory mandates—GDPR (EU personal data rights), HIPAA (U.S. protected health information), PCI DSS (payment cards), and ISO 27001/SOC 2. Compliance is a shared effort: Google publishes third-party audit reports in Compliance Reports Manager while customers configure compliant architectures. Assured Workloads enforces automated data-residency boundaries, personnel-access restrictions, and FedRAMP/sovereign controls cleanly inside dedicated folders. Confidential VMs keep sensitive data encrypted even IN USE inside CPU memory. For ESG reporting, Google Cloud\'s Carbon Footprint tool quantifies gross Scope 1/2/3 cloud emissions, and Carbon-Free Energy (CFE%) region selectors let workloads run in low-carbon regions.',
        examples: [
          'Data residency: pinning European citizen records exclusively to EU regions (e.g., europe-west4) using Organization Policy resource-location constraints.',
          'Confidential Computing: processing sensitive medical genomics data while encrypted inside hardware-protected memory enclaves.',
          'Sustainability optimization: shifting non-latency-sensitive nightly batch jobs to a region with >90% Carbon-Free Energy using Carbon Footprint metrics.',
        ],
        nonExamples: [
          'Assuming that merely deploying an application onto HIPAA-eligible GCP services automatically makes the customer\'s software HIPAA-compliant without signing a BAA and securing IAM.',
          'Ignoring data-in-use protection when strict regulations require memory-level encryption during computation.',
        ],
        misconception: 'Deploying inside a PCI-certified or HIPAA-eligible cloud data center does NOT automatically certify the customer\'s application; the customer must sign required agreements (such as a BAA) and configure access/logging properly.',
        dataRows: [
          ['Assured Workloads', 'Automated residency + sovereign/FedRAMP guardrails', 'Assuming default global deployment obeys local laws'],
          ['Confidential Computing', 'Encrypts sensitive workloads IN USE inside RAM', 'Confusing at-rest disk encryption with in-use protection'],
          ['Carbon Footprint / CFE%', 'Measures cloud emissions; pick low-carbon regions', 'Assuming all cloud regions share identical grid carbon'],
        ],
        retrieval: [
          'What are the three encryption states—at rest, in transit, and in use—and which Google Cloud feature protects data in use?',
          'How can a company reduce its Scope 2/3 cloud emissions using Google Cloud\'s sustainability tools?',
        ],
        transfer: 'Spot "data must never leave country/EU" -> Resource Location Constraint / Assured Workloads; "encrypted in memory" -> Confidential Computing; "ESG/emissions" -> Carbon Footprint.',
        check: {
          prompt: 'Which Google Cloud capability keeps sensitive data encrypted even IN USE inside system memory during processing?',
          choices: [
            'Confidential Computing',
            'Nearline storage tier',
            'Cloud CDN edge cache',
            'Billing export to BigQuery',
          ],
          answerIndex: 0,
          rationale: 'Confidential Computing uses hardware-backed trusted execution environments to encrypt data while actively processed in RAM, closing the in-use gap.',
        },
      },
      {
        heading: 'SRE Reliability (SLI/SLO/SLA, Error Budgets), Observability & FinOps',
        keyTerms: ['SLI', 'SLO', 'SLA', 'error budget', 'Cloud Monitoring'],
        content: 'Google Site Reliability Engineering (SRE) balances rapid product innovation against operational stability using three nested metrics: Service Level Indicator (SLI — the actual measured ratio, such as % of HTTP requests < 200 ms), Service Level Objective (SLO — the internal reliability target, e.g., 99.9%), and Service Level Agreement (SLA — the external customer contract carrying financial credits if breached, typically looser than the SLO). The Error Budget equals 100% minus the SLO (e.g., 0.1% of a 30-day month = 43.2 minutes of permitted unreliability): while error budget remains, teams ship new features rapidly; once exhausted, teams freeze releases and focus on reliability fixes. Google Cloud Observability (Cloud Monitoring, Cloud Logging, Cloud Trace) and Cloud Billing tools (budgets, labels, Recommender, CUDs) keep operations reliable and cost-efficient.',
        examples: [
          'Error budget math: a 99.9% SLO across 5,000,000 monthly API requests permits 5,000 failed requests before triggering a release freeze.',
          'Reliability design: deploying across multiple zones (HA against single-zone outage) and multiple regions (disaster recovery against regional failure).',
          'FinOps Recommender: applying Active Assist idle-VM and rightsizing recommendations alongside Billing export to BigQuery dashboards.',
        ],
        nonExamples: [
          'Targeting 100% reliability for every internal non-critical tool (diminishing returns waste massive engineering budget and halt all innovation).',
          'Setting the external customer SLA strictly tighter than the internal engineering SLO (triggers breach penalties before internal alerts fire).',
        ],
        misconception: 'Executives often demand "100% uptime," whereas SRE demonstrates that 100% is the wrong target for almost every system—error budgets provide an objective, data-driven governor between velocity and stability.',
        dataRows: [
          ['SLI -> SLO -> SLA', 'Measured metric -> Internal target -> External contract', 'Setting external SLA stricter than internal SLO'],
          ['Error Budget (100% - SLO)', '99.9% = 43.2 min/mo; governs feature vs. stability work', 'Chasing 100% uptime at infinite cost'],
          ['Cloud Observability', 'Monitoring (metrics), Logging (events), Trace (latency)', 'Deploying blindly without alerts or SLO burn tracking'],
        ],
        retrieval: [
          'Why should an internal SLO always be slightly stricter than the external customer-facing SLA?',
          'How does an exhausted monthly error budget resolve disputes between Product Managers (speed) and SREs (stability)?',
        ],
        transfer: 'Remember the SRE hierarchy cleanly: SLI = what we measure, SLO = internal goal (drives error budget), SLA = external legal promise.',
        check: {
          prompt: 'In Google SRE practice, what equals 100% minus the Service Level Objective (SLO) and governs feature release velocity?',
          choices: [
            'Error budget',
            'Committed Use Discount',
            'Hardware CapEx reserve',
            'Storage lifecycle window',
          ],
          answerIndex: 0,
          rationale: 'The error budget (100% minus the SLO) quantifies allowable unreliability so teams balance fast feature shipping with reliability work objectively.',
        },
      },
    ],
  },
];

function buildGcpCdlDiagrams(chapters) {
  const specs = [
    {
      id: 'gcp-cdl-diag-01',
      unit: 1,
      title: 'Cloud Service Models (IaaS / PaaS / SaaS) & CapEx-to-OpEx Spectrum',
      altText: 'Comparison chart showing control versus operational management across On-Premises (CapEx), Compute Engine IaaS, Cloud Run/App Engine PaaS, and Google Workspace SaaS, with customer data and IAM remaining customer-owned across all tiers.',
      caption: 'Move higher on the managed-service stack to reduce operational toil while always retaining data and IAM ownership.',
      svg: '<svg viewBox="0 0 640 200" xmlns="http://www.w3.org/2000/svg"><rect width="640" height="200" fill="#f8fafc"/><rect x="16" y="32" width="142" height="136" rx="8" fill="#fee2e2" stroke="#b91c1c"/><text x="87" y="58" text-anchor="middle" font-size="12" font-weight="bold" fill="#7f1d1d">On-Prem (CapEx)</text><text x="87" y="88" text-anchor="middle" font-size="11" fill="#1e293b">You manage all</text><text x="87" y="112" text-anchor="middle" font-size="11" fill="#1e293b">Hardware + OS</text><text x="87" y="136" text-anchor="middle" font-size="11" fill="#1e293b">High upfront cost</text><rect x="172" y="32" width="142" height="136" rx="8" fill="#fef3c7" stroke="#b45309"/><text x="243" y="58" text-anchor="middle" font-size="12" font-weight="bold" fill="#78350f">IaaS (GCE)</text><text x="243" y="88" text-anchor="middle" font-size="11" fill="#1e293b">Google: Hardware</text><text x="243" y="112" text-anchor="middle" font-size="11" fill="#1e293b">You: OS + App</text><text x="243" y="136" text-anchor="middle" font-size="11" fill="#1e293b">Fast Lift-and-Shift</text><rect x="328" y="32" width="142" height="136" rx="8" fill="#dbeafe" stroke="#1d4ed8"/><text x="399" y="58" text-anchor="middle" font-size="12" font-weight="bold" fill="#1e3a8a">PaaS (Cloud Run)</text><text x="399" y="88" text-anchor="middle" font-size="11" fill="#1e293b">Google: OS/Scale</text><text x="399" y="112" text-anchor="middle" font-size="11" fill="#1e293b">You: Code + Data</text><text x="399" y="136" text-anchor="middle" font-size="11" fill="#1e293b">Scale to zero</text><rect x="484" y="32" width="140" height="136" rx="8" fill="#dcfce7" stroke="#15803d"/><text x="554" y="58" text-anchor="middle" font-size="12" font-weight="bold" fill="#14532d">SaaS (Workspace)</text><text x="554" y="88" text-anchor="middle" font-size="11" fill="#1e293b">Google: Full App</text><text x="554" y="112" text-anchor="middle" font-size="11" fill="#1e293b">You: Users + Data</text><text x="554" y="136" text-anchor="middle" font-size="11" fill="#1e293b">Lowest ops toil</text></svg>',
    },
    {
      id: 'gcp-cdl-diag-02',
      unit: 2,
      title: 'Google Cloud Data & Analytics Architecture Pipeline',
      altText: 'End-to-end streaming and analytics flow showing Pub/Sub ingestion into Dataflow ETL, Cloud Storage object tiers (Standard/Nearline/Coldline/Archive), operational databases (Cloud SQL, Spanner, Bigtable, Firestore), BigQuery warehouse, and Looker BI.',
      caption: 'Map operational OLTP workloads separately from serverless OLAP streaming analytics and tiered Cloud Storage.',
      svg: '<svg viewBox="0 0 640 200" xmlns="http://www.w3.org/2000/svg"><rect width="640" height="200" fill="#f8fafc"/><rect x="16" y="36" width="136" height="128" rx="8" fill="#ede9fe" stroke="#6d28d9"/><text x="84" y="64" text-anchor="middle" font-size="12" font-weight="bold" fill="#4c1d95">1. Ingest</text><text x="84" y="94" text-anchor="middle" font-size="11" fill="#1e293b">Pub/Sub Events</text><text x="84" y="118" text-anchor="middle" font-size="11" fill="#1e293b">Storage Transfer</text><rect x="172" y="36" width="136" height="128" rx="8" fill="#dbeafe" stroke="#1d4ed8"/><text x="240" y="64" text-anchor="middle" font-size="12" font-weight="bold" fill="#1e3a8a">2. Process</text><text x="240" y="94" text-anchor="middle" font-size="11" fill="#1e293b">Dataflow (Beam)</text><text x="240" y="118" text-anchor="middle" font-size="11" fill="#1e293b">Dataproc (Spark)</text><rect x="328" y="36" width="144" height="128" rx="8" fill="#dcfce7" stroke="#15803d"/><text x="400" y="64" text-anchor="middle" font-size="12" font-weight="bold" fill="#14532d">3. Store &amp; Query</text><text x="400" y="94" text-anchor="middle" font-size="11" fill="#1e293b">BigQuery (OLAP)</text><text x="400" y="118" text-anchor="middle" font-size="11" fill="#1e293b">GCS / Spanner / BT</text><rect x="492" y="36" width="132" height="128" rx="8" fill="#fef3c7" stroke="#b45309"/><text x="558" y="64" text-anchor="middle" font-size="12" font-weight="bold" fill="#78350f">4. Govern &amp; BI</text><text x="558" y="94" text-anchor="middle" font-size="11" fill="#1e293b">Looker Dashboards</text><text x="558" y="118" text-anchor="middle" font-size="11" fill="#1e293b">Dataplex Catalog</text></svg>',
    },
    {
      id: 'gcp-cdl-diag-03',
      unit: 3,
      title: 'Google Cloud AI Build-vs-Buy Ladder & Responsible GenAI Stack',
      altText: 'Four-tier AI selection ladder moving from lowest effort (Pre-Trained APIs: Vision, Document AI, Translation) to BigQuery ML (SQL), Vertex AI Grounding/RAG with Gemini, and Custom Vertex AI MLOps.',
      caption: 'Climb only as high up the AI customization ladder as business differentiation requires, always wrapped in Responsible AI guardrails.',
      svg: '<svg viewBox="0 0 640 200" xmlns="http://www.w3.org/2000/svg"><rect width="640" height="200" fill="#f8fafc"/><rect x="18" y="32" width="142" height="136" rx="8" fill="#dcfce7" stroke="#15803d"/><text x="89" y="58" text-anchor="middle" font-size="12" font-weight="bold" fill="#14532d">1. Pre-Trained APIs</text><text x="89" y="88" text-anchor="middle" font-size="11" fill="#1e293b">Vision, Doc AI</text><text x="89" y="112" text-anchor="middle" font-size="11" fill="#1e293b">Speech, Translate</text><text x="89" y="136" text-anchor="middle" font-size="11" fill="#1e293b">Fastest ROI</text><rect x="174" y="32" width="142" height="136" rx="8" fill="#dbeafe" stroke="#1d4ed8"/><text x="245" y="58" text-anchor="middle" font-size="12" font-weight="bold" fill="#1e3a8a">2. BigQuery ML</text><text x="245" y="88" text-anchor="middle" font-size="11" fill="#1e293b">SQL analysts</text><text x="245" y="112" text-anchor="middle" font-size="11" fill="#1e293b">Tabular churn</text><text x="245" y="136" text-anchor="middle" font-size="11" fill="#1e293b">Zero data export</text><rect x="330" y="32" width="142" height="136" rx="8" fill="#ede9fe" stroke="#6d28d9"/><text x="401" y="58" text-anchor="middle" font-size="12" font-weight="bold" fill="#4c1d95">3. Vertex GenAI</text><text x="401" y="88" text-anchor="middle" font-size="11" fill="#1e293b">Gemini + RAG</text><text x="401" y="112" text-anchor="middle" font-size="11" fill="#1e293b">Grounding/Citations</text><text x="401" y="136" text-anchor="middle" font-size="11" fill="#1e293b">Enterprise privacy</text><rect x="486" y="32" width="136" height="136" rx="8" fill="#fef3c7" stroke="#b45309"/><text x="554" y="58" text-anchor="middle" font-size="12" font-weight="bold" fill="#78350f">4. Custom MLOps</text><text x="554" y="88" text-anchor="middle" font-size="11" fill="#1e293b">PyTorch / AutoML</text><text x="554" y="112" text-anchor="middle" font-size="11" fill="#1e293b">Explainable AI</text><text x="554" y="136" text-anchor="middle" font-size="11" fill="#1e293b">Drift monitoring</text></svg>',
    },
    {
      id: 'gcp-cdl-diag-04',
      unit: 4,
      title: 'Compute Modernization Decision Map (GCE -> GKE -> Cloud Run + Apigee)',
      altText: 'Decision map comparing Compute Engine IaaS VMs for lift-and-shift, GKE Autopilot for orchestrated microservices and hybrid GKE Enterprise, Cloud Run for serverless scale-to-zero containers, and Apigee API gateway.',
      caption: 'Select compute runtime by operational abstraction needed and front legacy backends with Apigee APIs.',
      svg: '<svg viewBox="0 0 640 200" xmlns="http://www.w3.org/2000/svg"><rect width="640" height="200" fill="#f8fafc"/><rect x="18" y="32" width="188" height="136" rx="8" fill="#fef3c7" stroke="#b45309"/><text x="112" y="58" text-anchor="middle" font-size="12" font-weight="bold" fill="#78350f">Compute Engine (VMs)</text><text x="112" y="88" text-anchor="middle" font-size="11" fill="#1e293b">Lift-and-Shift / OS control</text><text x="112" y="112" text-anchor="middle" font-size="11" fill="#1e293b">Live Migration + Spot VMs</text><text x="112" y="136" text-anchor="middle" font-size="11" fill="#1e293b">1-yr / 3-yr CUDs</text><rect x="226" y="32" width="188" height="136" rx="8" fill="#dbeafe" stroke="#1d4ed8"/><text x="320" y="58" text-anchor="middle" font-size="12" font-weight="bold" fill="#1e3a8a">GKE / GKE Enterprise</text><text x="320" y="88" text-anchor="middle" font-size="11" fill="#1e293b">Orchestrated microservices</text><text x="320" y="112" text-anchor="middle" font-size="11" fill="#1e293b">Autopilot: pay per pod</text><text x="320" y="136" text-anchor="middle" font-size="11" fill="#1e293b">Hybrid + Multicloud fleet</text><rect x="434" y="32" width="188" height="136" rx="8" fill="#dcfce7" stroke="#15803d"/><text x="528" y="58" text-anchor="middle" font-size="12" font-weight="bold" fill="#14532d">Cloud Run + Apigee</text><text x="528" y="88" text-anchor="middle" font-size="11" fill="#1e293b">Serverless containers (0-N)</text><text x="528" y="112" text-anchor="middle" font-size="11" fill="#1e293b">Cloud Functions events</text><text x="528" y="136" text-anchor="middle" font-size="11" fill="#1e293b">Apigee API facade &amp; quotas</text></svg>',
    },
    {
      id: 'gcp-cdl-diag-05',
      unit: 5,
      title: 'Defense-in-Depth Security & SRE Error Budget Control Loop',
      altText: 'Two-panel visual linking edge Cloud Armor, BeyondCorp IAM, Cloud KMS/Confidential VMs, and Security Command Center alongside the SRE SLI-SLO-SLA error budget loop (99.9% = 43.2 min/mo).',
      caption: 'Combine identity-first defense-in-depth with SRE error budgets to scale operations securely and reliably.',
      svg: '<svg viewBox="0 0 640 200" xmlns="http://www.w3.org/2000/svg"><rect width="640" height="200" fill="#f8fafc"/><rect x="20" y="26" width="286" height="148" rx="8" fill="#fee2e2" stroke="#b91c1c"/><text x="163" y="54" text-anchor="middle" font-size="13" font-weight="bold" fill="#7f1d1d">Defense-in-Depth &amp; Compliance</text><text x="163" y="84" text-anchor="middle" font-size="11" fill="#1e293b">Edge: Cloud Armor DDoS + WAF</text><text x="163" y="108" text-anchor="middle" font-size="11" fill="#1e293b">Identity: IAM Least Priv + BeyondCorp</text><text x="163" y="132" text-anchor="middle" font-size="11" fill="#1e293b">Data: KMS CMEK + Secret Mgr + Conf VM</text><text x="163" y="156" text-anchor="middle" font-size="11" fill="#1e293b">Posture: SCC + Assured Workloads</text><rect x="334" y="26" width="286" height="148" rx="8" fill="#e0f2fe" stroke="#0369a1"/><text x="477" y="54" text-anchor="middle" font-size="13" font-weight="bold" fill="#0c4a6e">SRE Reliability &amp; FinOps Loop</text><text x="477" y="84" text-anchor="middle" font-size="11" fill="#1e293b">SLI (metric) -&gt; SLO (goal) -&gt; SLA (contract)</text><text x="477" y="108" text-anchor="middle" font-size="11" fill="#1e293b">Error Budget = 100% - SLO (99.9% = 43.2m)</text><text x="477" y="132" text-anchor="middle" font-size="11" fill="#1e293b">Cloud Monitoring + Logging + Trace</text><text x="477" y="156" text-anchor="middle" font-size="11" fill="#1e293b">Budgets + Labels + CUDs + Carbon CFE%</text></svg>',
    },
  ];

  const diagrams = specs.map((s) => ({
    id: s.id,
    chapterId: chapters[s.unit - 1].id,
    domainId: chapters[s.unit - 1].domainId,
    title: s.title,
    altText: s.altText,
    caption: s.caption,
    svg: s.svg,
    decorative: false,
    requiredForComprehension: false,
    textAlternativeComplete: true,
  }));

  const diagramPlacements = specs.map((s, idx) => ({
    id: `gcp-cdl-place-${String(idx + 1).padStart(2, '0')}`,
    diagramId: s.id,
    chapterId: chapters[s.unit - 1].id,
    sectionId: chapters[s.unit - 1].sections[0].id,
    position: 'after-intro',
  }));

  return { diagrams, diagramPlacements };
}

module.exports = { GCP_CDL_CHAPTER_SPECS, buildGcpCdlDiagrams };
