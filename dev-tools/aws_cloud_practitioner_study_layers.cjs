'use strict';

// Study layers for AWS Certified Cloud Practitioner (CLF-C02) Native Learning Library:
// 4 quickReference, 30 glossary, 6 misconceptionRemediationPlaybooks,
// 4 unscored AWS Cloud Architecture & Pricing workshops, 16 flashcards (back >= 80c),
// 4 memoryAids, 16 topicDiagnosticRoutes, 8 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 timed practiceForms.

const { AWS_UNITS, TOPIC_SPECS, unitReferences } = require('./aws_cloud_practitioner_blueprint.cjs');

function chId(unitNum) {
  return `aws-ch-${String(unitNum).padStart(2, '0')}`;
}

function unitId(unitNum) {
  return AWS_UNITS[unitNum - 1].id;
}

function buildAwsStudyLayers(chapters, items) {
  // 1. Quick Reference Cards (4 — 1 per official CLF-C02 domain)
  const quickReference = [
    {
      id: 'aws-qr-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Domain 1 Quick Reference: Cloud Value, CAF 6 Perspectives, Well-Architected & 7 Rs',
      formulas: [
        'CAF 6 Perspectives: Business Trio (Business, People, Governance) + Technical Trio (Platform, Security, Operations).',
        'Well-Architected 6 Pillars: Operational Excellence, Security, Reliability, Performance Efficiency, Cost Optimization, Sustainability.',
      ],
      decisionRules: [
        '7 Rs Cues: As-is = Rehost; VMware move = Relocate; Managed RDS tweak = Replatform; Cloud-native rewrite = Refactor; SaaS = Repurchase; Off = Retire; Keep = Retain.',
        'Six Cloud Advantages: Variable OpEx, Economies of Scale, Stop Guessing Capacity, Speed/Agility, No Data Center Spend, Go Global in Minutes.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'aws-qr-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Domain 2 Quick Reference: Shared Responsibility, IAM, KMS/Shield/WAF & Detective Tools',
      formulas: [
        'IAM Evaluation: Implicit Deny -> Explicit Allow -> Explicit Deny ALWAYS Wins (SCPs set guardrails; never grant access alone).',
        'Shared Responsibility: AWS = Physical/HW/Hypervisor/RDS OS; Customer = Data/IAM/S3 Policy/SG/NACL/EC2 Guest OS.',
      ],
      decisionRules: [
        'Edge & Crypto: L3/L4 DDoS = Shield (Standard free); L7 SQLi/XSS = WAF; Keys = KMS; Auto-rotating DB secrets = Secrets Manager; TLS certs = ACM.',
        'Detective 5: API Who/When = CloudTrail; Threat Detection = GuardDuty; EC2/ECR CVEs = Inspector; S3 PII = Macie; Audit PDFs = Artifact.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'aws-qr-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Domain 3 Quick Reference: Global Infra, VPC Math, Storage, Databases & AI/ML',
      formulas: [
        'AWS VPC Usable Subnet IPs = 2^(32 - CIDR) - 5 (/24 = 251, /26 = 59, /28 = 11); Multi-AZ Parallel Avail = 1 - (1 - A)^2.',
        'Annual Downtime (525,600 min/yr): 99.9% = 525.6 min, 99.95% = 262.8 min, 99.99% = 52.56 min.',
      ],
      decisionRules: [
        'SG = Instance, Stateful, Allow-only; NACL = Subnet, Stateless, Allow+Deny; S3 = Object (11 9s); EBS = Block (1 AZ); EFS = Multi-AZ Linux NFS.',
        'DBs: RDS/Aurora (SQL), DynamoDB (ms NoSQL), ElastiCache (In-Memory), Redshift (OLAP); Decouple: SQS (Queue) vs. SNS (Pub/Sub).',
      ],
      references: unitReferences(3),
    },
    {
      id: 'aws-qr-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Domain 4 Quick Reference: Pricing Models, Data Transfer, Cost Tools & Support SLAs',
      formulas: [
        'Data Transfer: Internet -> AWS (Ingress) = $0; AWS -> Internet (Egress) = Billed/GB; Spot savings up to 90% (2-min warning).',
        'Support SLAs: Basic ($0, billing), Dev (<12h email), Business (<1h, 24/7, Full TA), On-Ramp (<30m shared TAM), Enterprise (<15m dedicated TAM).',
      ],
      decisionRules: [
        'Pricing Tools: Pre-build estimate = Pricing Calculator; Historical/forecast charts = Cost Explorer; Threshold alerts = Budgets; Granular CSV = CUR.',
        'BYOL per-socket/core = Dedicated Host (NOT Dedicated Instance); Unknown S3 access = S3 Intelligent-Tiering; Consolidated Billing pools volume discounts.',
      ],
      references: unitReferences(4),
    },
  ];

  // 2. Glossary (30 terms — balanced across all 4 CLF-C02 domains)
  const glossarySpecs = [
    [1, 'Cloud Adoption Framework (CAF)', 'AWS transformation methodology organizing readiness into three Business (Business, People, Governance) and three Technical (Platform, Security, Operations) perspectives.'],
    [1, 'Well-Architected Framework', 'Six-pillar AWS design standard spanning Operational Excellence, Security, Reliability, Performance Efficiency, Cost Optimization, and Sustainability.'],
    [1, 'Replatform vs. Refactor', 'Targeted cloud optimization like adopting RDS without rewriting core code (Replatform) versus full cloud-native microservices/serverless re-architecture (Refactor).'],
    [1, 'Undifferentiated Heavy Lifting', 'Non-core IT chores such as racking hardware, cooling data centers, and patching hypervisors offloaded to AWS so teams focus on customer value.'],
    [1, 'Sustainability Pillar', 'Sixth Well-Architected pillar minimizing cloud energy and carbon footprint through high utilization, serverless design, and ARM Graviton processors.'],
    [1, 'Repurchase (Drop and Shop)', 'Cloud migration strategy replacing a custom legacy on-premises application with a commercial cloud SaaS subscription.'],
    [2, 'Shared Responsibility Model', 'Foundational AWS security split assigning Security OF the Cloud (physical/hardware/hypervisor) to AWS and Security IN the Cloud (data/IAM/EC2 OS) to the customer.'],
    [2, 'IAM Role (STS Temporary Creds)', 'AWS identity granting short-lived, automatically rotated credentials to EC2 instances, Lambda functions, or federated users without hardcoded static keys.'],
    [2, 'Service Control Policy (SCP)', 'AWS Organizations guardrail capping the maximum permissions allowed across child accounts; SCPs restrict access and never grant permissions alone.'],
    [2, 'AWS KMS vs. Secrets Manager', 'Cryptographic encryption key lifecycle service (KMS) versus secure vault that stores and automatically rotates database passwords and API keys (Secrets Manager).'],
    [2, 'AWS Shield vs. AWS WAF', 'Layer 3/4 DDoS mitigation service (Shield Standard free for all accounts) versus Layer 7 HTTP/HTTPS rule firewall blocking SQLi, XSS, and bots (WAF).'],
    [2, 'AWS CloudTrail', 'Governance auditing service recording every AWS console login and API call (who, what, when, source IP) across an account or Organization.'],
    [2, 'Amazon GuardDuty', 'Continuous ML-powered threat detection service analyzing CloudTrail, VPC Flow Logs, and DNS logs to flag compromised credentials or crypto-mining.'],
    [2, 'Amazon Inspector', 'Automated vulnerability management service scanning EC2 instances, ECR container images, and Lambda functions for CVEs and unintended network exposure.'],
    [2, 'Amazon Macie', 'Machine-learning data security service automatically discovering sensitive PII such as credit card and Social Security numbers inside Amazon S3 buckets.'],
    [2, 'AWS Artifact', 'Self-service compliance portal providing on-demand downloads of AWS SOC, PCI-DSS, and ISO 27001 audit reports and legal compliance agreements (BAA).'],
    [3, 'Availability Zone (AZ)', 'One or more discrete, physically separated data centers inside an AWS Region with independent power, cooling, and low-latency fiber interconnects.'],
    [3, 'AWS Lambda', 'Event-driven serverless compute service executing code in response to triggers with automatic scaling, millisecond billing, and a 15-minute maximum runtime.'],
    [3, 'AWS Fargate', 'Serverless compute engine for Amazon ECS and EKS containers eliminating the need to provision, patch, or scale underlying EC2 cluster nodes.'],
    [3, 'VPC 5 Reserved IP Addresses', 'AWS networking rule reserving .0 (network), .1 (VPC router), .2 (DNS), .3 (future), and broadcast in every subnet—leaving 251 usable IPs in a /24.'],
    [3, 'Security Group vs. Network ACL', 'Instance-level stateful Allow-only firewall (Security Group) versus subnet-level stateless Allow+Deny firewall evaluated in numbered order (Network ACL).'],
    [3, 'Amazon S3 (11 Nines Durability)', 'Object storage engineered for 99.999999999% annual durability across multiple AZs with lifecycle tiers from Standard to Glacier Deep Archive.'],
    [3, 'Amazon EFS vs. Amazon EBS', 'Multi-AZ shared POSIX NFS file storage for Linux fleets (EFS) versus single-AZ high-performance block storage attached to EC2 (EBS).'],
    [3, 'Amazon Aurora & DynamoDB', 'Cloud-native high-throughput MySQL/PostgreSQL relational database (Aurora) versus single-digit millisecond serverless NoSQL database (DynamoDB).'],
    [3, 'Amazon SQS vs. Amazon SNS', 'Pull-based message queue decoupling bursty traffic safely (SQS) versus push-based pub/sub fan-out notification topic (SNS).'],
    [3, 'Amazon SageMaker & Bedrock', 'Full-lifecycle platform to build, train, and deploy custom ML models (SageMaker) versus serverless API access to managed generative AI foundation models (Bedrock).'],
    [4, 'Compute Savings Plans', 'Flexible 1- or 3-year hourly spend commitment delivering up to 66% discounts automatically across EC2 families, Regions, Fargate, and Lambda.'],
    [4, 'Dedicated Host vs. Instance', 'Physical EC2 server exposing CPU sockets/cores for strict BYOL licensing (Dedicated Host) versus single-tenant hardware isolation without socket visibility (Dedicated Instance).'],
    [4, 'AWS Pricing Calculator vs. Budgets', 'Pre-deployment monthly cost estimator (Pricing Calculator) versus live/forecasted spend threshold alerting and action enforcement tool (Budgets).'],
    [4, 'AWS Trusted Advisor', 'Live account optimization advisor evaluating Cost, Performance, Security, Fault Tolerance, and Service Quotas (full check suite starts at Business Support).'],
  ];
  const glossary = glossarySpecs.map(([u, term, definition], idx) => ({
    id: `aws-gl-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(u),
    chapterId: chId(u),
    term,
    definition,
    references: unitReferences(u),
  }));

  // 3. Misconception Remediation Playbooks (6)
  const misconceptionRemediationPlaybooks = [
    {
      id: 'aws-pb-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Separating CAF Perspectives, Well-Architected Pillars & the 7 Rs',
      misconception: 'Mixing up People vs. Platform in CAF, Operational Excellence vs. Reliability in Well-Architected, or Replatform vs. Refactor in the 7 Rs.',
      diagnosticSignal: 'Picking Refactor for a simple EC2-to-RDS swap or picking Reliability for Infrastructure as Code runbooks.',
      steps: [
        'CAF split: Business/People/Governance (org & FinOps) vs. Platform/Security/Operations (tech & runbooks).',
        'Well-Architected split: IaC/game days = Operational Excellence; Multi-AZ auto-recovery = Reliability; Graviton/carbon = Sustainability.',
        '7 Rs split: Lift-and-shift = Rehost; Managed RDS swap = Replatform; Cloud-native rewrite = Refactor; Commercial SaaS = Repurchase.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'aws-pb-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Drawing the Exact Shared Responsibility Line Across EC2, RDS & S3',
      misconception: 'Assuming AWS patches guest operating systems on Amazon EC2 or configures customer S3 bucket policies.',
      diagnosticSignal: 'Assigning EC2 Linux kernel patching to AWS or physical AZ disk destruction to the customer.',
      steps: [
        'AWS ALWAYS owns physical facilities, hardware decommissioning, virtualization host, and underlying managed-service OS (RDS/S3/Lambda).',
        'Customer ALWAYS owns customer data, encryption choices, IAM/MFA, S3 bucket policies, and Security Groups/NACLs.',
        'Guest OS patching is Customer on EC2 (IaaS), shifting to AWS only on managed/abstract services like RDS, DynamoDB, and S3.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'aws-pb-03',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Distinguishing CloudTrail, CloudWatch, Config, GuardDuty, Inspector & Macie',
      misconception: 'Confusing API auditing, performance metrics, threat detection, CVE scanning, and S3 PII discovery.',
      diagnosticSignal: 'Selecting CloudWatch to audit who deleted an IAM role or Macie to scan EC2 OS vulnerabilities.',
      steps: [
        'Who called an AWS API? -> CloudTrail. Resource CPU/latency alarms? -> CloudWatch. Historical config compliance? -> AWS Config.',
        'Continuous threat detection from logs? -> GuardDuty. EC2/ECR/Lambda CVE scanning? -> Inspector.',
        'Sensitive PII inside S3 buckets? -> Macie. Downloading AWS SOC 2/ISO/PCI PDFs? -> AWS Artifact.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'aws-pb-04',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Applying AWS VPC 5-Reserved-IP Math & Security Group vs. NACL Rules',
      misconception: 'Using standard -2 subnet math in AWS VPCs or adding explicit Deny rules to Security Groups.',
      diagnosticSignal: 'Calculating 254 hosts in an AWS /24 subnet or picking a Security Group to block one hostile external IP.',
      steps: [
        'Always subtract 5 reserved IPs in every AWS VPC subnet: /24 = 251, /26 = 59, /28 = 11.',
        'Security Groups = Instance level, STATEFUL, ALLOW rules ONLY.',
        'Network ACLs = Subnet level, STATELESS (need inbound + outbound rules), ALLOW and explicit DENY in rule-number order.',
      ],
      references: unitReferences(3),
    },
    {
      id: 'aws-pb-05',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Choosing the Exact AWS Storage, Database & Decoupling Service',
      misconception: 'Confusing EBS vs. EFS vs. S3, DynamoDB vs. Redshift, or SQS vs. SNS.',
      diagnosticSignal: 'Picking EBS for Multi-AZ concurrent Linux mounts or Redshift for millisecond shopping-cart lookups.',
      steps: [
        'Storage: Object (HTTP, 11 9s) = S3; Single-AZ Block = EBS; Multi-AZ Shared Linux NFS = EFS.',
        'Databases: SQL = RDS/Aurora; Millisecond NoSQL = DynamoDB; In-Memory Cache = ElastiCache; Petabyte Analytics = Redshift.',
        'Integration: Pull-based spike buffering queue = SQS; Push-based pub/sub fan-out = SNS.',
      ],
      references: unitReferences(3),
    },
    {
      id: 'aws-pb-06',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Preventing Pricing Tool, Dedicated Host & Support Plan Tier Traps',
      misconception: 'Confusing Dedicated Instances with Dedicated Hosts, Cost Explorer with Budgets, or Developer with Business Support.',
      diagnosticSignal: 'Picking Dedicated Instances for per-socket BYOL or Developer Support for full Trusted Advisor checks.',
      steps: [
        'Per-socket/core BYOL requires Dedicated Hosts (NOT Dedicated Instances).',
        'Pre-deploy estimate = Pricing Calculator; Historical/forecast charts = Cost Explorer; Threshold alerts = Budgets; Raw line items = CUR.',
        'Lowest tier with 24/7 phone/chat + full Trusted Advisor = Business (<1h); Dedicated TAM + <15m critical SLA = Enterprise.',
      ],
      references: unitReferences(4),
    },
  ];

  // 4. Four Unscored AWS Cloud Architecture & Pricing Workshops (100% unique fields)
  const constructedResponseWorkshops = [
    {
      id: 'aws-ws-01',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Workshop 1: Shared Responsibility & IAM Least-Privilege Audit',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 25,
      prompt: 'Audit a startup\'s multi-account AWS setup where developers share root credentials, EC2 instances store hardcoded S3 access keys, and nobody knows who modified a production security group last weekend.',
      taskParts: [
        '(a) Partition the startup\'s EC2, RDS, and S3 security obligations accurately between AWS (Security OF the Cloud) and Customer (Security IN the Cloud)',
        '(b) Remediate root-account misuse and hardcoded EC2 keys using root MFA, IAM Identity Center, IAM Roles, and AWS Organizations SCP guardrails',
        '(c) Enable detective visibility using AWS CloudTrail, AWS Config, GuardDuty, and Macie to trace API edits and protect S3 PII',
      ],
      planningFrame: [
        'Boundary Split: Map physical/hypervisor/RDS OS to AWS; map EC2 guest OS patching, IAM, S3 policies, and encryption to Customer',
        'IAM Lockdown: Delete root access keys, enable root MFA, migrate EC2 apps to IAM Roles (STS), enforce Organization SCP Region/root guardrails',
        'Detective Stack: Enable multi-Region CloudTrail -> AWS Config rules -> GuardDuty threat alerts -> Macie S3 PII scans -> Security Hub rollup',
      ],
      successCriteria: [
        'Correctly places EC2 guest OS patching under Customer and managed RDS underlying OS patching under AWS',
        'Replaces every long-lived static access key on EC2 with temporary IAM Role credentials and eliminates daily root usage',
        'Selects CloudTrail for API "who/when" attribution and AWS Config for historical Security Group configuration drift',
      ],
      sampleOutline: [
        '1. Shared Responsibility Map: Assign physical AZs and RDS OS patching to AWS; assign EC2 OS patching, data encryption (KMS), and bucket policies to Customer.',
        '2. Identity Overhaul: Enable root hardware MFA, delete root keys, onboard staff via IAM Identity Center SSO, attach least-privilege IAM Roles to EC2, apply OU SCPs.',
        '3. Continuous Auditing: Turn on organization-wide CloudTrail, AWS Config SG compliance rules, GuardDuty, and Macie for S3 customer PII.',
      ],
      commonPitfalls: [
        'Expecting an AWS Organizations SCP to grant IAM permissions without an accompanying identity policy',
        'Using Amazon CloudWatch metrics instead of AWS CloudTrail to identify which IAM principal edited a Security Group',
        'Leaving static IAM user access keys inside EC2 environment variables instead of assigning an IAM Role',
      ],
      references: unitReferences(2),
    },
    {
      id: 'aws-ws-02',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Workshop 2: Well-Architected 6-Pillar Workload Review',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 25,
      prompt: 'Conduct an AWS Well-Architected Framework review for a single-AZ e-commerce monolith deployed via manual console clicks on oversized x86 instances that suffered a 4-hour outage during a holiday flash sale.',
      taskParts: [
        '(a) Redesign compute and database resilience across multiple Availability Zones with SQS decoupling to satisfy Reliability and Performance Efficiency',
        '(b) Replace manual console configuration with Infrastructure as Code, automated runbooks, and quarterly game days for Operational Excellence',
        '(c) Integrate right-sizing, Compute Savings Plans, and ARM-based AWS Graviton processors to elevate both Cost Optimization and Sustainability',
      ],
      planningFrame: [
        'Reliability & Perf: Deploy Auto Scaling across 2+ AZs behind ALB + Multi-AZ Aurora + ElastiCache + CloudFront + SQS order queue',
        'OpEx & Security: Codify stack in CloudFormation, run small reversible CI/CD releases, enforce KMS/WAF/Shield, test failover game days',
        'Cost & Sustainability: Right-size via Compute Optimizer, migrate to energy-efficient Graviton instances, apply 1-yr Compute Savings Plan',
      ],
      successCriteria: [
        'Addresses all six Well-Architected pillars explicitly without conflating Reliability (Multi-AZ failover) with Operational Excellence (IaC)',
        'Eliminates single-AZ single points of failure and decouples bursty checkout orders via Amazon SQS',
        'Pairs Graviton ARM migration and high utilization directly to the sixth Sustainability pillar alongside Cost Optimization',
      ],
      sampleOutline: [
        '1. Reliability & Performance: Place stateless EC2 Auto Scaling groups across 2 AZs behind ALB, add Multi-AZ Aurora + ElastiCache + CloudFront + SQS buffering.',
        '2. Operational Excellence & Security: Deploy via CloudFormation templates, rehearse AZ-failover game days, place WAF + Shield on CloudFront, rotate DB credentials via Secrets Manager.',
        '3. Cost & Sustainability: Adopt right-sized Graviton instances to cut watts/request and bill, lock baseline usage with a Compute Savings Plan, scale off-peak instances down.',
      ],
      commonPitfalls: [
        'Omitting the sixth Sustainability pillar or leaving oversized x86 instances running 24/7 at 8% utilization',
        'Keeping the database in a single Availability Zone while only scaling the web tier across two AZs',
        'Confusing CloudFront edge caching with Multi-AZ origin database fault tolerance',
      ],
      references: unitReferences(1),
    },
    {
      id: 'aws-ws-03',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Workshop 3: S3/EC2/RDS Cost Optimization Estimator',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 30,
      prompt: 'Build an actionable AWS Cloud Financial Management optimization plan for a 3-account company running steady 24/7 production EC2 fleets, nightly interruptible batch rendering, 15 TB of 7-year compliance archives in S3 Standard, and zero budget alerting.',
      taskParts: [
        '(a) Quantify monthly savings from shifting steady EC2 baseline to a 1-year Compute Savings Plan (~40% off) and moving nightly batch jobs to EC2 Spot (up to 90% off)',
        '(b) Calculate exact monthly storage savings from transitioning 15 TB of 7-year audit archives from S3 Standard ($0.023/GB) to S3 Glacier Deep Archive ($0.00099/GB)',
        '(c) Configure AWS Organizations Consolidated Billing, Cost Allocation Tags, AWS Budgets alerts, Cost Explorer forecasts, and right-sized Business Support',
      ],
      planningFrame: [
        'Compute Savings: Steady prod -> 1-yr Compute Savings Plan (flexible across EC2/Fargate/Lambda); interruptible batch -> EC2 Spot; verify zero BYOL socket limits',
        'S3 Lifecycle Math: 15,000 GB x ($0.023 - $0.00099) = $345.00 - $14.85 = $330.15/month saved ($3,961.80/year); unknown-access bucket -> S3 Intelligent-Tiering',
        'FinOps Governance: Enable Organizations Consolidated Billing + Cost Allocation Tags + AWS Budgets 80%/100% forecasted SNS alerts + Business Support full Trusted Advisor',
      ],
      successCriteria: [
        'Computes accurate S3 lifecycle savings ($345.00 -> $14.85 = $330.15/mo) and respects Spot 2-minute interruption boundaries strictly for fault-tolerant batch jobs',
        'Matches each financial tool correctly: Pricing Calculator (pre-build), Cost Explorer (trends), Budgets (alerts), CUR (raw line items)',
        'Uses Consolidated Billing volume pooling and selects Business Support to unlock full Trusted Advisor cost checks',
      ],
      sampleOutline: [
        '1. Compute Mix: Cover steady 24/7 baseline with Compute Savings Plans, move checkpointed overnight renders to EC2 Spot Instances, leave short bursts On-Demand.',
        '2. Storage Lifecycle: Apply S3 Lifecycle rules moving 15 TB audit logs to Glacier Deep Archive (saving $330.15/mo) and enable Intelligent-Tiering on variable buckets.',
        '3. Financial Controls: Enable AWS Organizations Consolidated Billing, enforce project Cost Allocation Tags, create forecasted AWS Budgets alerts, review Trusted Advisor idle checks.',
      ],
      commonPitfalls: [
        'Placing non-interruptible production databases on EC2 Spot Instances just to capture 90% discounts',
        'Using AWS Cost Explorer instead of AWS Budgets when automated threshold alert notifications are required',
        'Forgetting that internet data ingress into S3 is free while public internet data egress is billed per GB',
      ],
      references: unitReferences(4),
    },
    {
      id: 'aws-ws-04',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Workshop 4: Cloud Migration 7 Rs Decision Matrix',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 25,
      prompt: 'Classify six legacy enterprise workloads into the optimal AWS 7 Rs migration strategy and target AWS services ahead of a mandatory 9-month data-center lease exit.',
      taskParts: [
        '(a) Assign exact 7 Rs strategies for (1) an unused 2014 wiki, (2) a VMware cluster needing rapid zero-refactor exit, (3) an in-house HR portal replaceable by commercial SaaS, and (4) a mainframe awaiting hardware contract expiry',
        '(b) Contrast Replatforming a Java/PostgreSQL order portal (EC2 + Amazon RDS) against Refactoring a high-growth mobile API (API Gateway + Lambda + DynamoDB)',
        '(c) Specify network migration connectivity (Site-to-Site VPN for rapid cutover vs. AWS Direct Connect for sustained private bandwidth) and CAF readiness steps',
      ],
      planningFrame: [
        'Portfolio Triage: Unused wiki -> Retire; Mainframe locked 18m -> Retain; Custom HR -> Repurchase (SaaS); VMware cluster -> Relocate (VMware Cloud on AWS)',
        'App Modernization: Order portal under 9m deadline -> Replatform (EC2 + Managed RDS); Growth mobile API -> Refactor (Lambda + DynamoDB + SQS)',
        'Connectivity & CAF: Start immediate encrypted sync via Site-to-Site VPN while provisioning Direct Connect; execute CAF People training and Operations runbooks',
      ],
      successCriteria: [
        'Maps all six workloads uniquely and accurately across Retire, Retain, Repurchase, Relocate, Replatform, and Refactor',
        'Matches each modernized tier to idiomatic AWS services (RDS, Lambda, DynamoDB, SQS) and explains timeline trade-offs',
        'Distinguishes rapid IPsec Site-to-Site VPN setup from dedicated private fiber AWS Direct Connect lead times',
      ],
      sampleOutline: [
        '1. Quick Wins (Retire/Retain/Repurchase/Relocate): Decommission 2014 wiki (Retire), defer contracted mainframe (Retain), adopt HR SaaS (Repurchase), move VMware hypervisors (Relocate).',
        '2. Core App Paths: Replatform the Java portal onto EC2 + Multi-AZ RDS to hit the 9-month exit cleanly; Refactor the mobile API into serverless Lambda + DynamoDB.',
        '3. Cutover & Governance: Establish AWS Site-to-Site VPN immediately for DMS/MGN replication, order Direct Connect for steady hybrid latency, align CAF People & Governance teams.',
      ],
      commonPitfalls: [
        'Attempting to Refactor every legacy monolith before a strict 9-month data-center exit deadline',
        'Confusing Relocate (VMware hypervisor-level migration) with Repurchase (switching to SaaS)',
        'Paying to migrate an obsolete unused application instead of Retiring it first',
      ],
      references: unitReferences(3),
    },
  ];

  // 5. Flashcards (16 — 1 per official CLF-C02 topic, every back >= 80c)
  const flashcardSpecs = [
    [1, 'What are the six official AWS advantages of cloud computing?', 'Trade fixed CapEx for variable OpEx, benefit from massive economies of scale, stop guessing capacity, increase speed and agility, stop maintaining data centers, and go global in minutes.'],
    [1, 'How are the six perspectives of the AWS Cloud Adoption Framework (CAF) grouped?', 'Three Business-focused perspectives (Business, People, Governance) and three Technical-focused perspectives (Platform, Security, Operations) guiding end-to-end cloud readiness.'],
    [1, 'List all six pillars of the AWS Well-Architected Framework.', 'Operational Excellence, Security, Reliability, Performance Efficiency, Cost Optimization, and Sustainability—each backed by concrete cloud design principles.'],
    [1, 'How do Rehost, Replatform, Refactor, and Repurchase differ in the AWS 7 Rs?', 'Rehost lifts-and-shifts as-is, Replatform swaps to managed services like RDS without rewriting code, Refactor rebuilds cloud-native, and Repurchase replaces an app with SaaS.'],
    [2, 'Under the AWS Shared Responsibility Model, how does patching differ between Amazon EC2 and Amazon RDS?', 'On Amazon EC2 (IaaS), the customer patches the guest operating system and applications; on managed Amazon RDS, AWS patches the underlying OS and database engine while the customer manages data and IAM.'],
    [2, 'Why do AWS Organizations Service Control Policies (SCPs) never grant access on their own?', 'SCPs define the maximum available permission guardrails for member accounts; an action succeeds only when allowed by BOTH the account\'s SCP boundary and an IAM identity policy (with zero explicit Deny).'],
    [2, 'How do AWS Shield, AWS WAF, AWS KMS, and AWS Secrets Manager divide security duties?', 'Shield defends Layer 3/4 DDoS (Standard is free), WAF filters Layer 7 HTTP SQLi/XSS attacks, KMS manages cryptographic encryption keys, and Secrets Manager stores and auto-rotates DB passwords.'],
    [2, 'Distinguish AWS CloudTrail, GuardDuty, Inspector, Macie, and Artifact in one sentence each.', 'CloudTrail logs API who/when audits, GuardDuty detects live threats via ML, Inspector scans EC2/ECR/Lambda for CVEs, Macie finds S3 PII, and Artifact downloads AWS SOC/ISO/PCI reports.'],
    [3, 'When should an architect choose AWS Lambda versus AWS Fargate versus Amazon EC2?', 'Choose Lambda for event-driven serverless code under 15 minutes, Fargate for serverless ECS/EKS containers without managing nodes, and EC2 when full OS/kernel control or custom hardware is needed.'],
    [3, 'How many usable IPv4 addresses exist in an AWS VPC /24 subnet, and how do Security Groups differ from NACLs?', 'AWS reserves 5 IPs per subnet leaving 251 usable IPs in a /24; Security Groups are instance-level stateful Allow-only firewalls, whereas NACLs are subnet-level stateless Allow+Deny firewalls.'],
    [3, 'Match Amazon S3, EBS, EFS, Aurora, DynamoDB, ElastiCache, and Redshift to their primary roles.', 'S3 is 11-nines object storage, EBS is single-AZ block storage, EFS is multi-AZ Linux NFS, Aurora is managed SQL, DynamoDB is ms NoSQL, ElastiCache is in-memory cache, and Redshift is OLAP warehousing.'],
    [3, 'When should you deploy Amazon SQS versus Amazon SNS versus AWS Systems Manager Session Manager?', 'Use SQS to decouple and buffer spikes in pull queues, SNS for push fan-out pub/sub alerts, and Systems Manager Session Manager for audited shell access on EC2 without opening SSH/RDP ports.'],
    [4, 'Compare Compute Savings Plans, EC2 Spot Instances, and Dedicated Hosts.', 'Compute Savings Plans discount flexible EC2/Fargate/Lambda spend for 1-3 yr commitments, Spot cuts interruptible batch costs up to 90% (2-min warning), and Dedicated Hosts expose physical sockets for BYOL.'],
    [4, 'How does AWS bill internet data transfer, and when is S3 Intelligent-Tiering selected?', 'Inbound internet data transfer into AWS (ingress) is free while outbound internet egress is billed per GB; S3 Intelligent-Tiering automatically optimizes storage tiers when access patterns are unknown.'],
    [4, 'Distinguish AWS Pricing Calculator, Cost Explorer, AWS Budgets, and Cost & Usage Reports (CUR).', 'Pricing Calculator estimates pre-deployment monthly bills, Cost Explorer graphs historical/forecasted spend, AWS Budgets triggers cost/usage threshold alerts, and CUR exports granular line-item CSV/Parquet data.'],
    [4, 'Which AWS Support plan is the lowest tier with full Trusted Advisor checks, and which provides a dedicated TAM?', 'AWS Business Support (<1 hr prod-down SLA, 24/7 phone/chat) is the lowest tier with full Trusted Advisor checks; AWS Enterprise Support (<15 min critical SLA) uniquely includes a dedicated TAM.'],
  ];
  const flashcards = flashcardSpecs.map(([u, front, back], idx) => ({
    id: `aws-fc-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(u),
    chapterId: chId(u),
    topicId: TOPIC_SPECS[idx].id,
    front,
    back,
    references: unitReferences(u),
  }));

  // 6. Memory Aids (4 — 1 per official CLF-C02 domain)
  const memoryAids = [
    {
      id: 'aws-ma-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Well-Architected 6 Pillars & CAF Split Mnemonic',
      mnemonic: 'OPS-RCS Keeps Clouds Clean; BPG Leads, PSO Builds',
      explanation: 'Operational Excellence, Performance Efficiency, Security, Reliability, Cost Optimization, Sustainability (6 pillars); CAF Business trio (Business, People, Governance) leads while Technical trio (Platform, Security, Operations) builds.',
      references: unitReferences(1),
    },
    {
      id: 'aws-ma-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Five AWS Detective & Compliance Services Mnemonic',
      mnemonic: 'Trail Tracks Who, Guard Watches Threats, Inspector Scans CVEs, Macie Finds S3 PII, Artifact Hands PDFs',
      explanation: 'Separates the five most frequently confused CLF-C02 Domain 2 services instantly: CloudTrail (API audit), GuardDuty (ML threat detection), Inspector (software CVEs), Macie (S3 PII), and Artifact (compliance reports).',
      references: unitReferences(2),
    },
    {
      id: 'aws-ma-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'AWS VPC Firewall & Minus-5 Subnet Rule',
      mnemonic: 'VPC Subtracts Five; SGs Stay Stateful & Allow, NACLs Deny Stateless at the Subnet',
      explanation: 'Always compute 2^(32-CIDR) - 5 in AWS VPC subnets (/24=251, /26=59, /28=11), and lock SG (Instance/Stateful/Allow) vs. NACL (Subnet/Stateless/Allow+Deny).',
      references: unitReferences(3),
    },
    {
      id: 'aws-ma-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'AWS Support Escalation Ladder & Cost Tools Rule',
      mnemonic: 'Basic Free, Dev 12h, Biz 1h Full-TA, On-Ramp 30m Pool, Enterprise 15m Dedicated TAM',
      explanation: 'Maps all five AWS Support tiers alongside Pricing Calculator (before), Cost Explorer (history/forecast), Budgets (alerts), and CUR (deepest line items).',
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
      id: `aws-route-${t.id.replace('.', '-')}`,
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
    { id: 'aws-sess-01', title: 'Session 1: Cloud Value Proposition & AWS CAF 6 Perspectives', domainIds: [unitId(1)], chapterIds: [chId(1)], durationMinutes: 45, itemIds: items.slice(0, 26).map((i) => i.id) },
    { id: 'aws-sess-02', title: 'Session 2: Well-Architected 6 Pillars & Migration 7 Rs', domainIds: [unitId(1)], chapterIds: [chId(1)], durationMinutes: 45, itemIds: items.slice(26, 52).map((i) => i.id) },
    { id: 'aws-sess-03', title: 'Session 3: Shared Responsibility Model, IAM Roles & SCPs', domainIds: [unitId(2)], chapterIds: [chId(2)], durationMinutes: 50, itemIds: items.slice(52, 86).map((i) => i.id) },
    { id: 'aws-sess-04', title: 'Session 4: KMS, Shield/WAF, GuardDuty, Inspector, Macie & Artifact', domainIds: [unitId(2)], chapterIds: [chId(2)], durationMinutes: 50, itemIds: items.slice(86, 118).map((i) => i.id) },
    { id: 'aws-sess-05', title: 'Session 5: Global Infra, EC2/Lambda/Fargate & VPC Networking', domainIds: [unitId(3)], chapterIds: [chId(3)], durationMinutes: 55, itemIds: items.slice(118, 156).map((i) => i.id) },
    { id: 'aws-sess-06', title: 'Session 6: S3/EBS/EFS, Databases, SQS/SNS, CloudWatch & AI/ML', domainIds: [unitId(3)], chapterIds: [chId(3)], durationMinutes: 55, itemIds: items.slice(156, 192).map((i) => i.id) },
    { id: 'aws-sess-07', title: 'Session 7: Compute Pricing Models, S3 Tiers & Data Transfer', domainIds: [unitId(4)], chapterIds: [chId(4)], durationMinutes: 35, itemIds: items.slice(192, 206).map((i) => i.id) },
    { id: 'aws-sess-08', title: 'Session 8: Cost Management Tools, Consolidated Billing & Support Plans', domainIds: [unitId(4)], chapterIds: [chId(4)], durationMinutes: 35, itemIds: items.slice(206, 220).map((i) => i.id) },
  ];

  // 9. Spaced Review Plans (4 — 1 per domain)
  const spacedReviewPlans = AWS_UNITS.map((u, idx) => ({
    id: `aws-spaced-0${idx + 1}`,
    domainId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review: ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.domainId === u.id).map((f) => f.id),
    checkIds: chapters[idx].knowledgeChecks.map((k) => k.id),
  }));

  // 10. Unit Review Routes (4 — 1 per domain)
  const unitReviewRoutes = AWS_UNITS.map((u, idx) => ({
    id: `aws-unit-route-0${idx + 1}`,
    domainId: u.id,
    chapterId: chapters[idx].id,
    title: `Complete ${u.shortLabel} Mastery Route`,
    sectionIds: chapters[idx].sections.map((s) => s.id),
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    workshopId: constructedResponseWorkshops[idx === 0 ? 1 : idx === 1 ? 0 : idx === 2 ? 3 : 2].id,
    itemIds: items.filter((i) => i.domainId === u.id).map((i) => i.id),
  }));

  // 11. Review Ladders (3)
  const reviewLadders = [
    {
      id: 'aws-ladder-01',
      title: 'Tier 1 — Core AWS Services, Shared Responsibility & Billing Basics',
      difficultyFilter: 'foundational',
      itemIds: items.filter((i) => i.difficulty === 'foundational').map((i) => i.id),
    },
    {
      id: 'aws-ladder-02',
      title: 'Tier 2 — Applied Architecture Selection, VPC/SLA Math & Cost Trade-Offs',
      difficultyFilter: 'intermediate',
      itemIds: items.filter((i) => i.difficulty === 'intermediate').map((i) => i.id),
    },
    {
      id: 'aws-ladder-03',
      title: 'Tier 3 — Multi-Account Governance, Hybrid Design & FinOps Synthesis',
      difficultyFilter: 'advanced',
      itemIds: items.filter((i) => i.difficulty === 'advanced').map((i) => i.id),
    },
  ];

  // 12. Timed Practice Forms (3 — mirroring official 65-item / 90-minute CLF-C02 exam)
  const practiceForms = [
    {
      id: 'aws-form-01',
      title: 'Timed CLF-C02 Practice Exam A (65 Blueprint-Weighted Items — 90 min)',
      timedMinutes: 90,
      officialExam: false,
      itemIds: [
        ...items.slice(0, 16),
        ...items.slice(52, 71),
        ...items.slice(118, 140),
        ...items.slice(192, 200),
      ].map((i) => i.id),
    },
    {
      id: 'aws-form-02',
      title: 'Timed CLF-C02 Practice Exam B (65 Blueprint-Weighted Items — 90 min)',
      timedMinutes: 90,
      officialExam: false,
      itemIds: [
        ...items.slice(16, 32),
        ...items.slice(71, 90),
        ...items.slice(140, 162),
        ...items.slice(200, 208),
      ].map((i) => i.id),
    },
    {
      id: 'aws-form-03',
      title: 'Timed CLF-C02 Deep Review Block (90 Items — 110 min)',
      timedMinutes: 110,
      officialExam: false,
      itemIds: [
        ...items.slice(32, 52),
        ...items.slice(90, 118),
        ...items.slice(162, 192),
        ...items.slice(208, 220),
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

module.exports = { buildAwsStudyLayers };
