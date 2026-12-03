'use strict';

// Native Learning Library Chapters (4 chapters x 4 sections = 16 sections, 16 inline KCs)
// and 4 text-accessible AWS architecture diagrams for AWS Certified Cloud Practitioner (CLF-C02).

const { unitReferences } = require('./aws_cloud_practitioner_blueprint.cjs');

const AWS_CHAPTER_SPECS = [
  {
    unit: 1,
    summary: 'Covers the six advantages of AWS cloud computing, the AWS Cloud Adoption Framework (CAF), the six Well-Architected Framework pillars, the 7 Rs of cloud migration, and cloud economics.',
    objective: 'Evaluate cloud business value, organizational readiness, architectural best practices, and migration pathways using AWS frameworks.',
    sections: [
      {
        heading: '1.1 AWS Cloud Value Proposition & Six Advantages of Cloud Computing',
        keyTerms: ['Trade Fixed for Variable', 'Economies of Scale', 'Stop Guessing Capacity', 'Speed & Agility', 'Go Global in Minutes', 'Undifferentiated Heavy Lifting'],
        content: 'AWS defines six foundational advantages of cloud computing: (1) Trade fixed capital expense (CapEx) for variable operational expense (OpEx) by paying strictly for consumed resources; (2) Benefit from massive economies of scale that continually drive down AWS pricing; (3) Stop guessing capacity by scaling compute up or down automatically rather than over-provisioning idle hardware; (4) Increase speed and agility by spinning up test environments in minutes instead of weeks; (5) Stop spending money running and maintaining data centers ("undifferentiated heavy lifting"); and (6) Go global in minutes by deploying workloads across worldwide AWS Regions and Edge Locations.',
        examples: [
          'Replacing a 5-year upfront server purchase with hourly EC2 and Lambda consumption trades fixed CapEx for variable OpEx.',
          'Deploying a consumer mobile backend into Europe and Asia AWS Regions in ten minutes illustrates going global in minutes.',
        ],
        nonExamples: [
          'Buying three extra physical rack servers "just in case" holiday traffic doubles violates the principle of stopping capacity guessing.',
          'Treating on-premises rack cabling and HVAC cooling as business differentiation ignores undifferentiated heavy lifting.',
        ],
        misconception: 'Assuming cloud migration automatically saves money without right-sizing workloads or turning off idle development instances.',
        dataRows: [
          ['CapEx -> OpEx', 'Pay only for resources consumed instead of upfront 5-year hardware', 'Buying fixed peak-capacity servers that sit 85% idle all year'],
          ['Stop Guessing Capacity', 'Auto Scaling expands for spikes and shrinks immediately afterward', 'Over-provisioning 4x compute permanently for one annual sale'],
          ['Speed & Agility', 'Launch full staging stacks via IaC in minutes, cutting experiment cost', 'Waiting 8 weeks for hardware procurement before testing a feature'],
        ],
        retrieval: [
          'What does "undifferentiated heavy lifting" refer to in the AWS Cloud Value Proposition?',
          'How does AWS Auto Scaling eliminate the traditional risk of guessing server capacity?',
        ],
        transfer: 'Map business outcomes directly to the exact AWS advantage phrase: CapEx->OpEx (variable expense), rapid experiments (agility), global reach (Regions/Edge), zero rack maintenance (no data center spend).',
        check: {
          prompt: 'A retail startup replaces an upfront $250,000 hardware purchase with pay-as-you-go EC2 and S3 consumption that scales down during quiet months. Which AWS cloud advantage is illustrated?',
          choices: [
            'Fixed-to-variable expense shift',
            'Installing proprietary bare-metal cooling systems inside private colocation cages',
            'Eliminating all customer responsibility for encrypting application database records',
            'Guaranteeing permanent zero monthly charges across all production AWS accounts',
          ],
          answerIndex: 0,
          rationale: 'Replacing large upfront capital investments (CapEx) with pay-as-you-go operational spending (OpEx) directly exemplifies trading fixed expense for variable expense.',
        },
      },
      {
        heading: '1.2 AWS Cloud Adoption Framework (CAF) Six Perspectives',
        keyTerms: ['Business Perspective', 'People Perspective', 'Governance Perspective', 'Platform Perspective', 'Security Perspective', 'Operations Perspective'],
        content: 'The AWS Cloud Adoption Framework (CAF) organizes cloud transformation readiness into six perspectives split evenly between Business capabilities and Technical capabilities. Business-focused perspectives cover Business (aligning IT investments with strategic business outcomes), People (workforce upskilling, culture, organizational change, and fluency), and Governance (cloud financial management, risk, portfolio prioritization, and benefits realization). Technical perspectives cover Platform (enterprise architecture, data, and modernization), Security (identity, detective controls, data protection, and incident response), and Operations (observability, event management, continuity, and service reliability).',
        examples: [
          'Launching a company-wide cloud engineering upskilling and role-transition program aligns directly with the CAF People perspective.',
          'Establishing FinOps cloud budget guardrails and portfolio prioritization falls squarely under the CAF Governance perspective.',
        ],
        nonExamples: [
          'Placing staff training and organizational culture change inside the Technical Platform perspective confuses People with Platform.',
          'Assigning IAM detective security controls to the Business perspective confuses Security with Business.',
        ],
        misconception: 'Assuming AWS CAF is a software installation tool rather than an organizational transformation guide spanning business and technical stakeholders.',
        dataRows: [
          ['Business / People / Gov', 'Business value, workforce upskilling, and FinOps/risk governance', 'Treating cloud migration purely as a server-copy project'],
          ['Platform / Security / Ops', 'Architecture modernization, security controls, and day-2 observability', 'Skipping Operations runbooks until after production cutover'],
          ['People Perspective Cue', 'Training, organizational design, cloud fluency, change acceleration', 'Assigning employee skill-gap workshops to the Platform perspective'],
        ],
        retrieval: [
          'Which three AWS CAF perspectives focus on business capabilities versus the three focused on technical capabilities?',
          'Which CAF perspective owns workforce cloud training and organizational change management?',
        ],
        transfer: 'Split CAF questions immediately into Business trio (Business, People, Governance) vs. Technical trio (Platform, Security, Operations).',
        check: {
          prompt: 'An enterprise establishes cloud skills training, career-path updates, and organizational change workshops before migrating legacy teams to AWS. Which AWS CAF perspective guides this effort?',
          choices: [
            'The People perspective',
            'The Platform perspective governing container cluster architecture and data pipelines',
            'The Operations perspective focused on incident response and SLA telemetry alarms',
            'The Security perspective implementing network firewalls and cryptographic key rotation',
          ],
          answerIndex: 0,
          rationale: 'The AWS CAF People perspective bridges technology and business by driving cloud fluency, workforce upskilling, organizational design, and cultural change management.',
        },
      },
      {
        heading: '1.3 AWS Well-Architected Framework Six Pillars',
        keyTerms: ['Operational Excellence', 'Security Pillar', 'Reliability Pillar', 'Performance Efficiency', 'Cost Optimization', 'Sustainability Pillar'],
        content: 'The AWS Well-Architected Framework defines six architectural pillars: (1) Operational Excellence (operations as code, frequent small reversible changes, game days, learning from failure); (2) Security (strong identity foundation, traceability, security at all layers, automating best practices, protecting data in transit/rest); (3) Reliability (recover automatically, test recovery procedures, scale horizontally across AZs, manage change via automation); (4) Performance Efficiency (democratize advanced technologies, go global in minutes, use serverless architectures, experiment often); (5) Cost Optimization (Cloud Financial Management, consumption model, measure overall efficiency, analyze expenditure); and (6) Sustainability (minimize environmental impact via right-sized managed/Graviton hardware, high utilization, and lower-carbon Regions).',
        examples: [
          'Migrating batch compute jobs to ARM-based AWS Graviton instances and maximizing utilization to lower energy footprint exemplifies the Sustainability pillar.',
          'Running automated infrastructure-as-code deployments via CloudFormation in small reversible releases exemplifies Operational Excellence.',
        ],
        nonExamples: [
          'Confusing high availability and automatic failover across Multi-AZs (Reliability) with choosing faster NVMe instance families (Performance Efficiency).',
          'Forgetting Sustainability as the sixth pillar introduced alongside the original five.',
        ],
        misconception: 'Assuming Performance Efficiency and Cost Optimization cannot coexist, when serverless or Graviton architectures frequently improve performance, cost, AND sustainability simultaneously.',
        dataRows: [
          ['Operational Excellence', 'Operations as code, small reversible releases, post-incident learning', 'Performing manual ad-hoc console edits directly in production'],
          ['Reliability vs. Perf Eff', 'Reliability = automatic recovery/Multi-AZ; Perf = right-fit tech/serverless', 'Labeling Multi-AZ disaster recovery as Performance Efficiency'],
          ['Sustainability Pillar', 'Minimize energy/carbon via utilization, managed services, Graviton', 'Leaving oversized idle GPU fleets running 24/7 with 2% utilization'],
        ],
        retrieval: [
          'Which Well-Architected pillar emphasizes "perform operations as code" and "make frequent, small, reversible changes"?',
          'What is the sixth Well-Architected pillar focused on reducing energy and carbon footprint per unit of work?',
        ],
        transfer: 'Match keywords to exact pillars: IaC/runbooks -> Operational Excellence; Multi-AZ failover -> Reliability; serverless/global speed -> Performance Efficiency; Graviton/energy -> Sustainability.',
        check: {
          prompt: 'An architecture team adopts Infrastructure as Code, automates runbooks, and schedules quarterly failure game days to refine incident procedures. Which Well-Architected pillar is emphasized?',
          choices: [
            'Operational Excellence',
            'Cost Optimization through Reserved Instance billing commitments and budgets',
            'Sustainability through ARM processor energy reduction and carbon tracking',
            'Performance Efficiency through global content caching and managed AI engines',
          ],
          answerIndex: 0,
          rationale: 'Operational Excellence focuses on running and monitoring systems cleanly through operations as code, frequent small reversible changes, automated runbooks, and game-day learning.',
        },
      },
      {
        heading: '1.4 Cloud Migration 7 Rs & Cloud Economics (TCO)',
        keyTerms: ['Rehost (Lift-and-Shift)', 'Relocate', 'Replatform (Lift-and-Reshape)', 'Refactor / Re-architect', 'Repurchase (Drop-and-Shop)', 'Retire & Retain'],
        content: 'AWS classifies application migration strategies into the 7 Rs: Rehost ("lift-and-shift" moving servers as-is to EC2 with minimal change for speed), Relocate (hypervisor-level VMware Cloud on AWS move with zero app/hardware re-architecture), Replatform ("lift, tinker, and shift" keeping core code while moving to managed RDS or Elastic Beanstalk), Refactor/Re-architect (rebuilding cloud-native with microservices, Lambda, and DynamoDB for maximum agility), Repurchase ("drop and shop" replacing a custom app with SaaS like Salesforce/Workday), Retire (decommissioning unneeded legacy apps to save immediately), and Retain (revisit later when compliance or depreciation favors staying on-premises for now). Cloud Economics compares full Total Cost of Ownership (TCO)—including power, cooling, real estate, patching labor, and hardware refresh cycles—against right-sized AWS variable spend.',
        examples: [
          'Moving an on-premises PostgreSQL app onto EC2 while switching its self-managed database to Amazon RDS without rewriting app code is Replatforming.',
          'Replacing a homegrown on-premises HR portal with a commercial cloud SaaS HR subscription is Repurchasing.',
        ],
        nonExamples: [
          'Calling a full microservices serverless rewrite into Lambda and DynamoDB "Rehosting" confuses Refactoring with lift-and-shift.',
          'Comparing raw server purchase price alone against AWS hourly spend ignores data-center power, cooling, staff, and refresh TCO.',
        ],
        misconception: 'Confusing Replatform (small cloud optimizations like adopting RDS without rewriting core code) with Refactor (major cloud-native re-architecting).',
        dataRows: [
          ['Rehost vs. Replatform', 'Rehost = as-is lift-and-shift; Replatform = swap DB to managed RDS', 'Calling an unchanged EC2 lift-and-shift migration Refactoring'],
          ['Repurchase vs. Refactor', 'Repurchase = switch to SaaS; Refactor = rewrite cloud-native code', 'Labeling a commercial CRM SaaS adoption as Replatforming'],
          ['Retire vs. Retain', 'Retire = shut down obsolete apps; Retain = keep on-prem for now', 'Paying to migrate unused legacy servers instead of Retiring them'],
        ],
        retrieval: [
          'How does Replatforming differ from Rehosting and Refactoring during an AWS migration?',
          'Which of the 7 Rs applies when a company switches from a legacy on-premises CRM to a commercial SaaS CRM?',
        ],
        transfer: 'Anchor the 7 Rs quickly: As-is = Rehost; VMware hypervisor move = Relocate; Managed RDS tweak = Replatform; Cloud-native rewrite = Refactor; Buy SaaS = Repurchase; Turn off = Retire; Keep for now = Retain.',
        check: {
          prompt: 'A company migrates a Java web application to AWS without changing its core business logic, swapping only its self-managed MySQL server for Amazon RDS to cut database patching overhead. Which 7 Rs strategy is this?',
          choices: [
            'Replatform (lift and reshape)',
            'Repurchase by abandoning custom Java code for a turnkey SaaS product',
            'Retire by permanently shutting down the application without replacement',
            'Retain by keeping both the Java tier and MySQL database entirely on-premises',
          ],
          answerIndex: 0,
          rationale: 'Replatforming ("lift, tinker, and shift") preserves core application architecture while making targeted optimizations—such as adopting managed Amazon RDS—to gain cloud operational benefits quickly.',
        },
      },
    ],
  },
  {
    unit: 2,
    summary: 'Covers the AWS Shared Responsibility Model, IAM users/roles/policies/root protection, AWS Organizations/SCPs, KMS/Secrets Manager/Shield/WAF, and GuardDuty/Inspector/Macie/CloudTrail/Artifact.',
    objective: 'Apply the AWS Shared Responsibility Model, least-privilege IAM governance, cryptographic protection, and automated threat/compliance services.',
    sections: [
      {
        heading: '2.1 AWS Shared Responsibility Model Across Service Tiers',
        keyTerms: ['Security OF the Cloud', 'Security IN the Cloud', 'Physical Data Centers', 'Guest OS Patching', 'Managed RDS Boundary', 'Customer Data Encryption'],
        content: 'The AWS Shared Responsibility Model divides security cleanly: AWS owns "Security OF the Cloud" (physical data-center guards/biometrics, Regions/AZs/Edge hardware, physical networking, hypervisor virtualization, and managed service underlying OS). The Customer owns "Security IN the Cloud" (customer data classification and encryption, IAM users/roles/MFA, S3 bucket policies, Security Group/NACL rules, and client/server-side encryption choices). Where the OS line sits shifts by service tier: on IaaS like Amazon EC2, the customer patches the guest OS and configures host firewalls; on managed services like Amazon RDS, AWS patches the database engine OS while the customer still manages schema, users, and encryption; on abstract services like Amazon S3 or DynamoDB, AWS handles infrastructure and OS while the customer controls data permissions and encryption.',
        examples: [
          'Patching Linux kernel vulnerabilities on a self-managed Amazon EC2 instance is the Customer\'s responsibility.',
          'Securing physical biometric locks, backup generators, and server hardware decommissioning inside an AWS Availability Zone is AWS\'s responsibility.',
        ],
        nonExamples: [
          'Expecting AWS Support to patch an Apache web server running inside a customer\'s EC2 instance violates the Shared Responsibility boundary.',
          'Assuming AWS automatically makes every S3 bucket compliant with customer IAM least-privilege policies without customer configuration.',
        ],
        misconception: 'Assuming AWS handles guest OS patching on Amazon EC2 instances just because AWS patches the underlying hypervisor and managed Amazon RDS nodes.',
        dataRows: [
          ['AWS Responsibility', 'Physical security, hardware disposal, virtualization host, AZ networks', 'Expecting customers to inspect physical AWS data-center badge logs'],
          ['Customer (Always)', 'Customer data, IAM access/MFA, S3 bucket policies, Security Groups', 'Blaming AWS when an engineer leaves an S3 bucket publicly readable'],
          ['EC2 vs. RDS Patching', 'EC2 guest OS = Customer; RDS underlying OS/engine = AWS (managed)', 'Confusing EC2 guest OS patching with managed RDS OS maintenance'],
        ],
        retrieval: [
          'Who is responsible for patching the guest operating system on an Amazon EC2 instance versus an Amazon RDS database instance?',
          'Which responsibilities ALWAYS belong to the customer regardless of whether they use EC2, RDS, or S3?',
        ],
        transfer: 'Ask two questions on every Shared Responsibility item: (1) Is it physical/hardware/hypervisor? -> AWS. (2) Is it customer data, IAM, SG/NACL, or EC2 guest OS? -> Customer.',
        check: {
          prompt: 'Under the AWS Shared Responsibility Model, which security task remains strictly the customer\'s responsibility when deploying web servers on Amazon EC2?',
          choices: [
            'Patching the EC2 guest OS',
            'Destroying failed physical hard drives inside AWS Availability Zone data centers',
            'Maintaining biometric badge readers and perimeter guards at AWS facilities',
            'Patching the bare-metal Nitro virtualization hypervisor across host racks',
          ],
          answerIndex: 0,
          rationale: 'On Amazon EC2 (IaaS), AWS secures the physical facility, hardware, and virtualization layer ("Security OF the Cloud"), while the customer patches the guest OS, apps, IAM, and firewall rules ("Security IN the Cloud").',
        },
      },
      {
        heading: '2.2 IAM Users, Roles, Policies, Root Hardening, Identity Center & SCPs',
        keyTerms: ['AWS Account Root User', 'IAM Role (Temporary STS)', 'Least Privilege', 'Explicit Deny', 'IAM Identity Center', 'Organizations SCP'],
        content: 'AWS Identity and Access Management (IAM) governs authentication and authorization at no extra charge. Best practices lock away the AWS Account Root User immediately (enable hardware/virtual MFA, delete root access keys, never use root for daily tasks), enforce Least Privilege via JSON IAM policies (where an Explicit Deny ALWAYS overrides any Allow), grant temporary credentials via IAM Roles to EC2 instances, Lambda functions, and federated users rather than hardcoding static access keys, and centralize workforce SSO across multi-account environments with AWS IAM Identity Center. AWS Organizations groups multiple accounts into Organizational Units (OUs) and enforces maximum permission guardrails using Service Control Policies (SCPs)—which restrict even account administrators without ever granting permissions by themselves.',
        examples: [
          'Attaching an IAM Role (instance profile) to an EC2 instance gives the application temporary STS credentials to read an S3 bucket with zero hardcoded keys.',
          'Applying an Organizations SCP denying non-approved Regions prevents any IAM user or admin inside child accounts from launching resources outside those Regions.',
        ],
        nonExamples: [
          'Storing long-lived IAM user access keys inside GitHub source code or EC2 configuration files exposes permanent credentials.',
          'Expecting an Organizations SCP alone to grant S3 read permission without an accompanying IAM identity policy fails because SCPs only set upper guardrails.',
        ],
        misconception: 'Thinking an Organizations Service Control Policy (SCP) grants permissions directly rather than acting purely as a maximum permission boundary filter.',
        dataRows: [
          ['IAM Role vs. IAM User', 'Role = temporary STS creds for EC2/Lambda/SSO; User = long-term', 'Hardcoding static IAM user access keys onto an EC2 application host'],
          ['IAM Evaluation Rule', 'Implicit Deny -> Explicit Allow -> Explicit Deny ALWAYS wins', 'Assuming an IAM Allow policy overrides an explicit SCP or policy Deny'],
          ['Root User Best Practice', 'Enable MFA, delete root access keys, use IAM Identity Center/roles', 'Sharing root email/password across developers for daily console work'],
        ],
        retrieval: [
          'Why should an application running on Amazon EC2 access Amazon S3 through an IAM Role instead of embedded IAM user access keys?',
          'If an IAM policy explicitly Allows S3 access while an AWS Organizations SCP explicitly Denies S3 access, what is the effective outcome?',
        ],
        transfer: 'Memorize three IAM laws: (1) Lock root with MFA & zero root keys, (2) Use IAM Roles for compute/cross-account temporary creds, (3) Explicit Deny ALWAYS wins.',
        check: {
          prompt: 'An application running on Amazon EC2 needs read access to an Amazon S3 bucket without storing long-term access keys on the instance disk. Which IAM construct satisfies AWS best practices?',
          choices: [
            'An IAM Role attached to EC2',
            'The AWS Account Root User password embedded inside an environment variable',
            'A permanent IAM User access key pair committed into the code repository',
            'An AWS Organizations Service Control Policy granting public S3 read access',
          ],
          answerIndex: 0,
          rationale: 'Attaching an IAM Role (instance profile) to the EC2 instance delivers automatically rotated temporary STS security credentials without storing static access keys on disk.',
        },
      },
      {
        heading: '2.3 Encryption & Edge Defense (KMS, Secrets Manager, Shield & WAF)',
        keyTerms: ['AWS KMS', 'AWS Secrets Manager', 'AWS Certificate Manager', 'AWS Shield Standard/Advanced', 'AWS WAF', 'AWS Network Firewall'],
        content: 'AWS protects data in transit and at rest with purpose-built security services. AWS Key Management Service (KMS) creates and manages cryptographic encryption keys with auditable usage across S3, EBS, and RDS (whereas AWS CloudHSM provides dedicated single-tenant FIPS 140-2 Level 3 hardware modules). AWS Secrets Manager securely stores and AUTOMATICALLY ROTATES database passwords and API credentials (unlike basic Systems Manager Parameter Store). AWS Certificate Manager (ACM) provisions and renews public TLS/SSL certificates for CloudFront and ALBs. At the network edge, AWS Shield protects against Layer 3/4 DDoS attacks (Shield Standard is free and automatic for all customers; Shield Advanced adds 24/7 Shield Response Team support and DDoS cost protection), while AWS WAF filters Layer 7 HTTP/HTTPS attacks such as SQL injection, XSS, and bad bots.',
        examples: [
          'Configuring AWS WAF rules on an Application Load Balancer or CloudFront distribution blocks SQL injection and cross-site scripting payloads.',
          'Enabling AWS Secrets Manager automatic 30-day rotation refreshes Amazon RDS database credentials without application downtime.',
        ],
        nonExamples: [
          'Deploying AWS Shield Standard alone to block Layer 7 HTTP SQL injection queries fails because Shield addresses L3/L4 DDoS while WAF handles L7 inspection.',
          'Confusing AWS KMS (key management) with AWS Secrets Manager (storing and rotating database passwords/API secrets).',
        ],
        misconception: 'Thinking customers must pay extra to activate baseline DDoS protection, when AWS Shield Standard is enabled automatically at no additional charge for all AWS accounts.',
        dataRows: [
          ['Shield vs. WAF', 'Shield = L3/L4 DDoS (Standard free); WAF = L7 HTTP SQLi/XSS rules', 'Using AWS Shield Standard to write custom HTTP SQL-injection rules'],
          ['KMS vs. Secrets Manager', 'KMS = cryptographic keys; Secrets Manager = rotating DB passwords', 'Using KMS directly to store and auto-rotate RDS username/passwords'],
          ['ACM (Certificate Mgr)', 'Free public TLS/SSL certificates auto-renewed on CloudFront & ALB', 'Manually renewing public ALB TLS certs every 90 days by hand'],
        ],
        retrieval: [
          'Which AWS service filters Layer 7 web attacks like SQL injection versus Layer 3/4 volumetric DDoS attacks?',
          'Why choose AWS Secrets Manager over standard plain-text configuration files for Amazon RDS passwords?',
        ],
        transfer: 'Map security tools cleanly: L3/L4 DDoS -> Shield; L7 SQLi/XSS -> WAF; Encryption keys -> KMS; Auto-rotating DB credentials -> Secrets Manager; TLS certs -> ACM.',
        check: {
          prompt: 'A public e-commerce site behind Amazon CloudFront needs to block Layer 7 HTTP SQL injection and cross-site scripting requests before they reach origin web servers. Which AWS service provides this filtering?',
          choices: [
            'AWS WAF',
            'AWS Key Management Service managing symmetric disk encryption keys',
            'AWS Artifact downloading third-party SOC 2 compliance audit reports',
            'Amazon Macie scanning archival S3 objects for personal credit card numbers',
          ],
          answerIndex: 0,
          rationale: 'AWS Web Application Firewall (WAF) integrates directly with CloudFront, Application Load Balancers, and API Gateway to filter Layer 7 HTTP/HTTPS exploits including SQL injection and XSS.',
        },
      },
      {
        heading: '2.4 Threat Detection, Auditing & Compliance (GuardDuty, Inspector, Macie, CloudTrail, Artifact)',
        keyTerms: ['Amazon GuardDuty', 'Amazon Inspector', 'Amazon Macie', 'AWS CloudTrail', 'AWS Artifact', 'AWS Security Hub'],
        content: 'CLF-C02 heavily tests distinguishing five core detective and compliance services: AWS CloudTrail records every AWS API call and console action ("who did what, when, and from where") for governance auditing; Amazon GuardDuty provides continuous ML-powered threat detection analyzing CloudTrail, VPC Flow Logs, and DNS logs for compromised credentials or crypto-mining; Amazon Inspector performs automated vulnerability scanning on EC2 instances, ECR container images, and Lambda functions for CVEs and unintended network reachability; Amazon Macie uses ML to discover and protect sensitive Personally Identifiable Information (PII, SSNs, credit cards) stored inside Amazon S3 buckets; and AWS Artifact provides self-service on-demand downloads of AWS compliance reports (SOC, PCI-DSS, ISO 27001) and legal agreements (BAA). AWS Security Hub aggregates findings from all of them into a single posture dashboard.',
        examples: [
          'Auditing which IAM user deleted a production S3 bucket at 02:14 UTC uses AWS CloudTrail event history.',
          'Scanning 40 Amazon S3 buckets automatically to locate accidentally uploaded customer Social Security numbers uses Amazon Macie.',
        ],
        nonExamples: [
          'Using Amazon CloudWatch performance CPU metrics to discover who terminated an EC2 instance misses AWS CloudTrail API audit logs.',
          'Deploying Amazon Macie to scan EC2 Linux packages for missing CVE security patches confuses Macie (S3 PII) with Amazon Inspector (EC2/ECR CVEs).',
        ],
        misconception: 'Confusing AWS CloudTrail (API audit logs: WHO made API calls) with Amazon CloudWatch (operational metrics, logs, and alarms: HOW resources perform).',
        dataRows: [
          ['CloudTrail vs. CloudWatch', 'CloudTrail = WHO called AWS APIs; CloudWatch = CPU/app metrics', 'Searching CloudWatch CPU graphs to learn who deleted an IAM role'],
          ['GuardDuty vs. Inspector', 'GuardDuty = live threat detection; Inspector = CVE/software scans', 'Using GuardDuty to audit unpatched RPM packages inside EC2 images'],
          ['Macie vs. Artifact', 'Macie = finds PII inside S3; Artifact = downloads SOC/ISO/PCI docs', 'Using AWS Artifact to scan customer S3 buckets for credit cards'],
        ],
        retrieval: [
          'Which AWS service discovers sensitive PII inside S3 buckets, and which downloads AWS SOC 2 and ISO 27001 audit reports?',
          'How does AWS CloudTrail differ from Amazon GuardDuty and Amazon Inspector?',
        ],
        transfer: 'Lock the five detective cues: API Who/When = CloudTrail; Live Threat = GuardDuty; EC2/ECR CVEs = Inspector; S3 PII = Macie; Compliance PDFs = Artifact.',
        check: {
          prompt: 'A compliance auditor requests copies of AWS\'s latest SOC 2 Type II and ISO 27001 third-party audit reports to verify infrastructure compliance. Where can the customer download these reports on demand?',
          choices: [
            'AWS Artifact',
            'Amazon GuardDuty continuous threat intelligence detection console',
            'Amazon Inspector automated EC2 software vulnerability scanner',
            'Amazon CloudWatch real-time application latency metric dashboard',
          ],
          answerIndex: 0,
          rationale: 'AWS Artifact is the self-service portal for on-demand access to AWS security and compliance reports (such as SOC, ISO, and PCI-DSS) as well as online compliance agreements.',
        },
      },
    ],
  },
  {
    unit: 3,
    summary: 'Covers AWS Global Infrastructure, Compute (EC2/Lambda/Containers), VPC networking and DNS/CDN, Storage (S3/EBS/EFS/Glacier), Databases (RDS/Aurora/DynamoDB/Redshift), Integration (SQS/SNS), Observability, and AWS AI/ML.',
    objective: 'Select the right AWS global architecture, compute, VPC networking, storage, database, decoupling, observability, and AI services for specific workloads.',
    sections: [
      {
        heading: '3.1 Global Infrastructure & Core Compute (EC2, Lambda, Containers, Beanstalk)',
        keyTerms: ['Region & Availability Zone', 'Edge Location', 'AWS Local Zones & Outposts', 'Amazon EC2', 'AWS Lambda Serverless', 'ECS / EKS / Fargate'],
        content: 'AWS Global Infrastructure spans geographic Regions, each containing multiple isolated Availability Zones (AZs—one or more discrete data centers with independent power, cooling, and low-latency fiber) plus hundreds of Edge Locations for CloudFront caching and Route 53 DNS; AWS Local Zones place select compute near metro areas for single-digit millisecond latency, while AWS Outposts runs AWS-managed racks on-premises. Compute options scale across control vs. management: Amazon EC2 provides full-control virtual servers; AWS Lambda runs event-driven serverless functions billed per millisecond/request (max 15-minute execution); Amazon ECS/EKS orchestrate Docker/Kubernetes containers with AWS Fargate providing serverless container compute; AWS Elastic Beanstalk deploys web apps rapidly while still giving full underlying EC2 control; and Amazon Lightsail offers simple predictable-price virtual servers for small websites.',
        examples: [
          'Deploying stateless web servers behind an Application Load Balancer across two Availability Zones provides automatic fault tolerance if one data center loses power.',
          'Triggering an AWS Lambda function automatically whenever a user uploads an invoice image to S3 eliminates idle 24/7 server charges.',
        ],
        nonExamples: [
          'Running a 4-hour continuous video rendering job directly inside a single AWS Lambda invocation fails Lambda\'s 15-minute execution limit.',
          'Treating a CloudFront Edge Location as a full AWS Region capable of hosting an Amazon RDS multi-AZ database cluster.',
        ],
        misconception: 'Assuming an AWS Availability Zone is always a single building, or assuming Regions automatically replicate customer data across national borders without customer consent.',
        dataRows: [
          ['Region vs. AZ vs. Edge', 'Region = geo area; AZ = isolated DC cluster; Edge = CDN/DNS PoP', 'Assuming AWS replicates customer data across Regions automatically'],
          ['EC2 vs. Lambda vs. Fargate', 'EC2 = VMs; Lambda = <=15m serverless; Fargate = serverless containers', 'Using Lambda for a continuous 6-hour stateful monolith server'],
          ['Beanstalk vs. Lightsail', 'Beanstalk = PaaS w/ full EC2 access; Lightsail = simple fixed-bundle VPS', 'Confusing Elastic Beanstalk PaaS orchestration with Lightsail bundles'],
        ],
        retrieval: [
          'What is the difference between deploying across multiple Availability Zones versus multiple AWS Regions?',
          'When is AWS Fargate preferred over managing Amazon EC2 worker nodes manually for ECS or EKS containers?',
        ],
        transfer: 'Pick compute by operational overhead: Full OS control = EC2; Event-driven <=15 min = Lambda; Serverless containers = Fargate; Fast PaaS web deploy = Beanstalk; On-prem AWS rack = Outposts.',
        check: {
          prompt: 'A media platform wants to resize uploaded profile pictures automatically every time an object lands in Amazon S3, paying strictly for milliseconds of execution with zero servers to patch. Which compute service fits best?',
          choices: [
            'AWS Lambda',
            'Dedicated physical Amazon EC2 Bare Metal instances running continuously',
            'An on-premises AWS Outposts rack installed inside a corporate closet',
            'Amazon Lightsail fixed monthly virtual private server web hosting',
          ],
          answerIndex: 0,
          rationale: 'AWS Lambda is a serverless, event-driven compute service that triggers directly from S3 object uploads, scales automatically, requires zero OS patching, and bills strictly for requests and compute duration.',
        },
      },
      {
        heading: '3.2 VPC Networking, 5 Reserved IPs, SGs vs. NACLs, Route 53, CloudFront & Direct Connect',
        keyTerms: ['Amazon VPC CIDR', '5 Reserved Subnet IPs', 'Stateful Security Group', 'Stateless Network ACL', 'Amazon Route 53', 'CloudFront & Direct Connect'],
        content: 'Amazon VPC isolates customer cloud resources inside private virtual networks. Every VPC subnet reserves exactly FIVE IPv4 addresses (.0 network, .1 VPC router, .2 Amazon DNS, .3 future use, .255 broadcast)—so a /24 subnet provides 256 - 5 = 251 usable IPs and a /26 provides 59 usable IPs. Public subnets route outbound traffic through an Internet Gateway (IGW), while private subnets reach outbound patches securely through a NAT Gateway. Two firewall layers guard VPCs: Security Groups attach to instances/ENIs, support ALLOW rules only, and are STATEFUL (return traffic passes automatically); Network ACLs attach to subnets, support ALLOW and DENY rules evaluated in numbered order, and are STATELESS (inbound and outbound rules must both be configured). Globally, Amazon Route 53 provides 100% SLA DNS routing, Amazon CloudFront caches static/dynamic content at Edge Locations, AWS Direct Connect builds dedicated private fiber to AWS (bypassing the public internet), and Site-to-Site VPN creates encrypted IPsec tunnels rapidly over the public internet.',
        examples: [
          'Blocking a single abusive external IP address explicitly at the subnet boundary requires a Network ACL Deny rule because Security Groups support Allow rules only.',
          'Choosing AWS Direct Connect links a financial data center to AWS over dedicated private fiber for consistent low latency and lower egress cost.',
        ],
        nonExamples: [
          'Trying to add an explicit Deny rule for a malicious IP inside an EC2 Security Group fails because Security Groups only evaluate Allow rules.',
          'Calculating 254 usable hosts in an AWS /24 VPC subnet forgets AWS reserves 5 IPs (not 2), leaving 251 usable IPs.',
        ],
        misconception: 'Assuming Security Groups and Network ACLs both support explicit Deny rules or both track return traffic statefully.',
        dataRows: [
          ['AWS Subnet Reserved IPs', 'Usable IPs = 2^(32-CIDR) - 5 (/24 = 251, /26 = 59, /28 = 11)', 'Using traditional on-prem -2 math (254) inside an AWS VPC subnet'],
          ['Security Group vs. NACL', 'SG = Instance, Allow-only, Stateful; NACL = Subnet, Allow+Deny, Stateless', 'Trying to block one rogue IP with a Security Group Deny rule'],
          ['VPN vs. Direct Connect', 'VPN = fast encrypted over internet; Direct Connect = dedicated private fiber', 'Expecting Direct Connect fiber provisioning to finish in 10 minutes'],
        ],
        retrieval: [
          'How many usable IPv4 addresses exist inside an AWS VPC /26 subnet, and why is it fewer than on-premises /26?',
          'Why must a stateless Network ACL have BOTH inbound and outbound rules whereas a stateful Security Group automatically permits return traffic?',
        ],
        transfer: 'Remember the AWS VPC pair: -5 reserved IPs per subnet, and SG (Instance/Stateful/Allow) vs. NACL (Subnet/Stateless/Allow+Deny).',
        check: {
          prompt: 'A cloud engineer creates a /26 IPv4 subnet inside an Amazon VPC. Accounting for AWS-reserved IP addresses, how many usable IPv4 addresses remain for EC2 instances and ENIs in that subnet?',
          choices: [
            '59 usable IPv4 addresses',
            '62 usable IPv4 addresses matching traditional on-premises routers',
            '64 usable IPv4 addresses because VPC routers consume zero addresses',
            '251 usable IPv4 addresses spanning the full Class C address space',
          ],
          answerIndex: 0,
          rationale: 'A /26 CIDR block contains 2^6 = 64 addresses, and AWS reserves 5 addresses in every VPC subnet (.0, .1, .2, .3, and broadcast), leaving exactly 64 - 5 = 59 usable IPs.',
        },
      },
      {
        heading: '3.3 Storage (S3, EBS, EFS, Glacier) & Databases (RDS, Aurora, DynamoDB, ElastiCache, Redshift)',
        keyTerms: ['Amazon S3 (11 9s)', 'Amazon EBS vs. EFS', 'S3 Glacier Deep Archive', 'Amazon RDS & Aurora', 'Amazon DynamoDB', 'ElastiCache & Redshift'],
        content: 'AWS storage maps cleanly to access pattern: Amazon S3 is infinitely scalable object storage offering 99.999999999% (11 nines) durability across storage classes from S3 Standard and Intelligent-Tiering down to Glacier Instant/Flexible Retrieval and Glacier Deep Archive (lowest cost, 12-hour retrieval); Amazon EBS provides high-performance block storage attached to a single EC2 instance within one Availability Zone; and Amazon EFS provides elastic shared POSIX NFS file storage mountable simultaneously by hundreds of Linux EC2 instances across multiple AZs. AWS purpose-built databases match data model: Amazon RDS automates relational engines (PostgreSQL, MySQL, SQL Server, Oracle); Amazon Aurora delivers cloud-native MySQL/PostgreSQL compatibility up to 5x/3x faster with 6-way cross-AZ storage replication; Amazon DynamoDB provides single-digit millisecond serverless NoSQL key-value/document scale; Amazon ElastiCache (Redis/Valkey/Memcached) accelerates sub-millisecond in-memory caching; and Amazon Redshift runs petabyte-scale OLAP data warehousing.',
        examples: [
          'Mounting one shared Linux file system concurrently across 20 EC2 web servers in three Availability Zones calls for Amazon EFS.',
          'Offloading frequent repetitive SQL product-catalog reads into microsecond in-memory RAM calls for Amazon ElastiCache.',
        ],
        nonExamples: [
          'Attempting to install a Windows C: boot operating system directly onto Amazon S3 object storage fails because OS boot disks require block storage (EBS).',
          'Using Amazon Redshift OLAP data warehouse for high-frequency single-row e-commerce shopping-cart writes confuses OLAP analytics with DynamoDB/RDS OLTP.',
        ],
        misconception: 'Assuming an Amazon EBS volume can be freely attached across different Availability Zones at the same time like Amazon EFS.',
        dataRows: [
          ['S3 vs. EBS vs. EFS', 'S3 = Object (HTTP); EBS = Block (1 AZ/EC2); EFS = Shared Linux NFS (Multi-AZ)', 'Trying to mount an EBS volume simultaneously across three AZs'],
          ['RDS/Aurora vs. DynamoDB', 'RDS/Aurora = Relational SQL; DynamoDB = Serverless ms NoSQL', 'Choosing DynamoDB when complex multi-table SQL joins are mandatory'],
          ['ElastiCache vs. Redshift', 'ElastiCache = Sub-ms in-memory cache; Redshift = Petabyte OLAP BI', 'Using Redshift as a real-time sub-millisecond session cache'],
        ],
        retrieval: [
          'Which AWS storage service provides shared multi-AZ POSIX file storage for Linux EC2 fleets versus single-AZ block storage?',
          'Which AWS database fits petabyte-scale business-intelligence analytics versus single-digit millisecond serverless NoSQL?',
        ],
        transfer: 'Anchor storage & DB picks: Object = S3; Block/1-AZ = EBS; Multi-AZ Linux NFS = EFS; Relational = RDS/Aurora; NoSQL = DynamoDB; In-Memory = ElastiCache; Warehouse = Redshift.',
        check: {
          prompt: 'A Linux application fleet running on 15 EC2 instances spread across three Availability Zones requires a single shared POSIX file system mounted concurrently by every node. Which AWS storage service meets this need?',
          choices: [
            'Amazon EFS',
            'Amazon EBS standard gp3 single-instance block volume inside one AZ',
            'Amazon S3 Glacier Deep Archive cold archival object storage vault',
            'EC2 ephemeral Instance Store NVMe scratch disk cleared on stop',
          ],
          answerIndex: 0,
          rationale: 'Amazon Elastic File System (EFS) is a serverless, elastic NFS file system designed to be mounted simultaneously by multiple Linux EC2 instances across multiple Availability Zones.',
        },
      },
      {
        heading: '3.4 Integration (SQS/SNS/EventBridge), Observability & AWS AI/ML Services',
        keyTerms: ['Amazon SQS (Decoupling)', 'Amazon SNS (Pub/Sub)', 'Amazon EventBridge', 'Amazon CloudWatch', 'AWS Config & Systems Manager', 'SageMaker & Bedrock'],
        content: 'Resilient cloud architectures decouple tightly coupled tiers using messaging services: Amazon SQS (Simple Queue Service) buffers messages asynchronously between producers and consumers so sudden spikes never drop orders; Amazon SNS (Simple Notification Service) pushes fan-out pub/sub notifications to HTTP endpoints, Lambda, SQS queues, SMS, or email; Amazon EventBridge routes event-driven rules across AWS and SaaS sources; and AWS Step Functions orchestrates stateful serverless workflows visually. Observability & management combine Amazon CloudWatch (metrics, dashboards, alarms, logs), AWS Config (continuous resource configuration history and compliance rule evaluation), AWS Systems Manager (Session Manager shell access without SSH ports, Patch Manager, Parameter Store), and AWS CloudFormation (Infrastructure as Code templates). Managed AI/ML spans Amazon SageMaker (build, train, deploy custom ML models), Amazon Bedrock (serverless API access to foundation generative AI models), Amazon Comprehend (NLP sentiment/entities), Amazon Rekognition (image/video analysis), Amazon Textract (OCR forms), and Amazon Polly/Transcribe (text-to-speech / speech-to-text).',
        examples: [
          'Inserting an Amazon SQS queue between a checkout API and a slower invoice-generator service prevents traffic spikes from crashing invoicing.',
          'Using AWS Systems Manager Session Manager lets engineers open audited Linux/Windows shells on private EC2 instances with port 22 and port 3389 completely closed.',
        ],
        nonExamples: [
          'Using Amazon SNS alone as a durable pull-based work queue where workers poll at their own pace confuses push fan-out (SNS) with queued buffering (SQS).',
          'Using AWS CloudTrail to inspect whether an S3 bucket\'s configuration complied with an encryption rule over the past 90 days confuses API logs with AWS Config.',
        ],
        misconception: 'Confusing Amazon Polly (text-to-speech) with Amazon Transcribe (speech-to-text) or Amazon Comprehend (NLP sentiment analysis).',
        dataRows: [
          ['SQS vs. SNS', 'SQS = Pull-based decoupling queue; SNS = Push fan-out pub/sub', 'Using SNS push alone to buffer spikes for slow polling workers'],
          ['CloudWatch vs. AWS Config', 'CloudWatch = Performance metrics/alarms; Config = Resource config compliance', 'Checking CloudWatch CPU metrics to see historical SG rule edits'],
          ['SageMaker vs. Bedrock', 'SageMaker = Custom ML build/train/deploy; Bedrock = Foundation GenAI APIs', 'Confusing Textract (document OCR) with Rekognition (images/video)'],
        ],
        retrieval: [
          'How do Amazon SQS and Amazon SNS differ when designing a decoupled microservices order-processing pipeline?',
          'Which AWS service tracks historical resource configuration changes and flags non-compliant security-group edits?',
        ],
        transfer: 'Pair integration/AI triggers: Buffer spikes = SQS; Fan-out alerts = SNS; Config history = AWS Config; Portless shell/patching = Systems Manager; Custom ML = SageMaker; Foundation GenAI = Bedrock.',
        check: {
          prompt: 'An order-intake API experiences sudden 10x traffic bursts that overwhelm a downstream fulfillment microservice. Which AWS service buffers incoming orders asynchronously so workers process them safely at their own pace?',
          choices: [
            'Amazon SQS',
            'Amazon Route 53 authoritative domain name resolution routing',
            'AWS Artifact third-party regulatory audit documentation portal',
            'Amazon Rekognition automated computer-vision object detection',
          ],
          answerIndex: 0,
          rationale: 'Amazon Simple Queue Service (SQS) decouples producers from consumers by durably queuing messages during traffic spikes so downstream workers pull and process jobs reliably without dropping requests.',
        },
      },
    ],
  },
  {
    unit: 4,
    summary: 'Covers EC2/Compute pricing models (On-Demand, Savings Plans, Reserved, Spot, Dedicated), S3 tiers and data transfer economics, AWS cost management tools, Support plans, and Trusted Advisor.',
    objective: 'Optimize cloud spending across compute, storage, and transfer tiers while mapping AWS cost governance tools and Support plan SLAs accurately.',
    sections: [
      {
        heading: '4.1 Compute Pricing Models (On-Demand, Savings Plans, Reserved, Spot, Dedicated)',
        keyTerms: ['On-Demand Pricing', 'Compute Savings Plans', 'Reserved Instances (1/3 yr)', 'Amazon EC2 Spot (up to 90%)', 'Dedicated Hosts', 'Dedicated Instances'],
        content: 'AWS compute pricing trades flexibility against deep commitment or interruptibility discounts: On-Demand bills per second/hour with zero commitment for short-term unpredictable workloads; Savings Plans (1-year or 3-year $/hour commitment, up to 66%-72% off) offer Compute Savings Plans (flexible across EC2 families, Regions, Fargate, and Lambda) and EC2 Instance Savings Plans (higher discount tied to one family/Region); Reserved Instances (Standard or Convertible, 1- or 3-year) apply discounts to steady-state EC2/RDS capacity; Spot Instances deliver up to 90% off spare AWS capacity with a 2-minute interruption warning—ideal strictly for fault-tolerant, stateless, or batch jobs; Dedicated Hosts rent an entire physical server exposing sockets/cores for bring-your-own per-socket/per-core software licenses (BYOL); and Dedicated Instances run on hardware isolated to a single AWS account without socket-level license visibility.',
        examples: [
          'Running fault-tolerant Monte Carlo risk simulations that checkpoint every 60 seconds on EC2 Spot Instances cuts compute spend by up to 90%.',
          'Committing to a 1-year Compute Savings Plan discounts steady workloads seamlessly even when teams modernize from EC2 to AWS Fargate or Lambda.',
        ],
        nonExamples: [
          'Hosting a single-node mission-critical production payment database on EC2 Spot Instances risks sudden 2-minute termination during peak traffic.',
          'Purchasing Dedicated Instances instead of Dedicated Hosts when a vendor license requires binding specifically to physical CPU socket counts.',
        ],
        misconception: 'Confusing Dedicated Instances with Dedicated Hosts—ONLY Dedicated Hosts give visibility and control over physical sockets and cores required by strict BYOL server licenses.',
        dataRows: [
          ['Savings Plans vs. RI', 'Compute Savings Plan = flexible across EC2/Fargate/Lambda; RI = fixed', 'Buying a 3-year Standard RI when migrating to Lambda next quarter'],
          ['Spot Instances', 'Up to 90% off; 2-min interruption warning; batch/stateless only', 'Running an un-replicated production checkout database on Spot'],
          ['Dedicated Host vs. Inst', 'Dedicated Host = physical socket/core BYOL visibility; Inst = single-tenant', 'Picking Dedicated Instances for per-socket Windows/Oracle BYOL'],
        ],
        retrieval: [
          'Why is a Compute Savings Plan often more flexible than a Standard Reserved Instance for modernizing teams?',
          'Which EC2 purchasing option is required when existing enterprise software licenses are bound strictly to physical CPU sockets and cores?',
        ],
        transfer: 'Match workload pattern to pricing: Unpredictable short = On-Demand; Steady + flexible = Compute Savings Plan; Interruptible batch = Spot; Per-socket BYOL = Dedicated Host.',
        check: {
          prompt: 'A genomics lab runs stateless, checkpointed DNA-alignment batch jobs overnight that can safely pause and resume if interrupted. Which EC2 purchasing option delivers the deepest cost savings?',
          choices: [
            'Amazon EC2 Spot Instances',
            'On-Demand Instances billed with zero upfront commitment discounts',
            'Dedicated Hosts rented per physical server for per-socket licensing',
            'Dedicated Instances isolated on single-tenant hardware without discounts',
          ],
          answerIndex: 0,
          rationale: 'Amazon EC2 Spot Instances utilize spare AWS compute capacity at up to 90% off On-Demand pricing, making them the most economical choice for stateless, fault-tolerant, checkpointed batch jobs.',
        },
      },
      {
        heading: '4.2 S3 Storage Tiers, Free Tier & Data Transfer Pricing',
        keyTerms: ['S3 Intelligent-Tiering', 'S3 Standard-IA', 'S3 Glacier Deep Archive', 'Data Ingress Free', 'Data Egress Billed', 'AWS Free Tier Categories'],
        content: 'Understanding AWS data transfer and storage economics prevents surprise bills: Inbound data transfer from the internet into AWS (data ingress) is generally FREE, whereas outbound data transfer from AWS out to the public internet (data egress) and cross-Region replication are billed per GB (while intra-AZ private-IP traffic inside the same AZ is typically free, and cross-AZ traffic carries a small per-GB fee). Amazon S3 pricing scales sharply by access frequency—S3 Standard (~$0.023/GB) vs. S3 Standard-IA (~$0.0125/GB) vs. S3 Glacier Deep Archive (~$0.00099/GB for 7-year compliance archives, with 12-hour retrieval), while S3 Intelligent-Tiering moves objects automatically across tiers when access patterns are unknown or unpredictable. AWS Free Tier offers three categories: Always Free (e.g., 1 million Lambda requests/month, 25 GB DynamoDB), 12 Months Free (e.g., 750 hours/month t2/t3.micro EC2), and Short-Term Trials.',
        examples: [
          'Moving 10 TB of 7-year tax compliance PDFs from S3 Standard ($230/mo) to S3 Glacier Deep Archive ($9.90/mo) saves $220.10 every month.',
          'Enabling S3 Intelligent-Tiering optimizes storage bills automatically for an analytics lake with unpredictable seasonal object access.',
        ],
        nonExamples: [
          'Putting frequently accessed daily website thumbnails into S3 Glacier Deep Archive incurs minimum 180-day storage duration fees and 12-hour retrieval delays.',
          'Assuming uploading 5 TB of backup data INTO Amazon S3 incurs heavy internet ingress transfer charges, when internet ingress is free.',
        ],
        misconception: 'Assuming both inbound and outbound internet data transfers carry identical per-GB charges on AWS, when inbound internet transfer is free and outbound internet egress is billed.',
        dataRows: [
          ['Ingress vs. Egress', 'Internet -> AWS (Ingress) = $0; AWS -> Internet (Egress) = Billed/GB', 'Budgeting large internet ingress fees for uploading backups to S3'],
          ['Unknown S3 Access', 'S3 Intelligent-Tiering auto-moves objects with zero retrieval fee', 'Guessing manual lifecycle dates for totally erratic object patterns'],
          ['AWS Free Tier Types', 'Always Free (Lambda/DynamoDB), 12 Months Free (EC2/S3), Trials', 'Assuming 750 hrs/mo EC2 micro stays Always Free forever after year 1'],
        ],
        retrieval: [
          'How does AWS typically price data transfer INTO AWS from the internet versus OUT of AWS to the internet?',
          'Which S3 storage class automatically optimizes cost when object access patterns are unpredictable?',
        ],
        transfer: 'Remember three AWS billing laws: Ingress = Free, Egress = Paid; Unknown access = S3 Intelligent-Tiering; Lowest-cost 7-yr archive = Glacier Deep Archive.',
        check: {
          prompt: 'A company uploads 5 TB of historical logs from an on-premises data center into Amazon S3 over the public internet and rarely accesses them, needing 12-hour retrieval for audits. Which pair is most accurate?',
          choices: [
            'Free ingress; S3 Glacier Deep Archive',
            'High per-GB ingress charge paired with S3 Standard-IA minimum storage',
            'Free outbound internet egress paired with multi-AZ Amazon EFS volumes',
            'Per-request ingress surcharge paired with unencrypted EC2 Instance Store',
          ],
          answerIndex: 0,
          rationale: 'Data transfer from the internet into AWS is free, and S3 Glacier Deep Archive delivers the lowest long-term archival storage cost when 12-hour retrieval times satisfy infrequent audit needs.',
        },
      },
      {
        heading: '4.3 Cost Management Tools (Cost Explorer, Budgets, Pricing Calculator, Consolidated Billing)',
        keyTerms: ['AWS Pricing Calculator', 'AWS Cost Explorer', 'AWS Budgets', 'Cost & Usage Report (CUR)', 'Consolidated Billing', 'Cost Allocation Tags'],
        content: 'CLF-C02 distinguishes four core AWS financial tools by timeline and granularity: AWS Pricing Calculator estimates MONTHLY COSTS BEFORE deploying a new architecture; AWS Cost Explorer visualizes historical spending (up to 13 months) and forecasts future spend (up to 12 months) with Savings Plans recommendations; AWS Budgets sets custom cost or usage thresholds and sends automated SNS/email ALERTS (or executes IAM/SCP budget actions) when actual or forecasted spend exceeds limits; and AWS Cost and Usage Reports (CUR) publish the most granular line-item CSV/Parquet billing datasets to S3 for Athena/QuickSight analysis. Through AWS Organizations Consolidated Billing, one payer account receives a single combined invoice, shares Reserved Instance/Savings Plan discounts across linked accounts, and pools volume tier discounts across the enterprise—while Cost Allocation Tags attribute shared bills accurately back to departments or projects.',
        examples: [
          'Configuring an AWS Budget alarm at 80% of monthly sandbox spend emails engineering leads before runaway test instances blow the budget.',
          'Estimating the projected monthly bill of a proposed 3-tier web architecture prior to migration uses the AWS Pricing Calculator.',
        ],
        nonExamples: [
          'Using AWS Cost Explorer to send automated threshold alerts when monthly spend crosses $5,000 confuses visualization/forecasting with AWS Budgets.',
          'Using AWS Budgets to model a brand-new unbuilt workload\'s hypothetical price confuses live-spend alerting with AWS Pricing Calculator.',
        ],
        misconception: 'Assuming AWS Organizations Consolidated Billing charges an extra fee, when Consolidated Billing is included free with AWS Organizations and reduces spend through volume tier pooling.',
        dataRows: [
          ['Before vs. After Build', 'Before deploy = Pricing Calculator; After deploy = Cost Explorer', 'Using Cost Explorer to estimate a brand-new account with zero history'],
          ['Alerts vs. Granular Data', 'Threshold alerts = AWS Budgets; Deepest CSV/Parquet = CUR', 'Asking Pricing Calculator to send live over-budget email notifications'],
          ['Consolidated Billing', 'One invoice, volume-tier pooling, shared RI/Savings Plan discounts', 'Paying separately per child account and losing cross-account RI sharing'],
        ],
        retrieval: [
          'Which AWS tool sends proactive email or SNS alerts when actual or forecasted monthly spend exceeds a defined dollar threshold?',
          'What three financial benefits does AWS Organizations Consolidated Billing provide across linked accounts?',
        ],
        transfer: 'Map financial tools cleanly: Pre-deploy estimate = Pricing Calculator; Charts/forecast = Cost Explorer; Threshold alerts = Budgets; Line-item raw data = CUR; Dept chargeback = Cost Allocation Tags.',
        check: {
          prompt: 'A finance manager wants automated email and SNS alerts whenever actual OR forecasted monthly spend in the development AWS account exceeds $2,500. Which AWS tool provides this capability?',
          choices: [
            'AWS Budgets',
            'AWS Pricing Calculator modeling theoretical pre-migration workloads',
            'AWS Artifact retrieving audited third-party ISO compliance reports',
            'AWS CloudTrail recording individual IAM user API call histories',
          ],
          answerIndex: 0,
          rationale: 'AWS Budgets tracks actual and forecasted cloud cost or usage against user-defined thresholds and triggers automated email, SNS, or action notifications whenever limits are crossed.',
        },
      },
      {
        heading: '4.4 AWS Support Plans (Basic to Enterprise), TAM & AWS Trusted Advisor',
        keyTerms: ['Basic Support (Free)', 'Developer Support', 'Business Support (<1 hr)', 'Enterprise On-Ramp (<30 min)', 'Enterprise Support (<15 min + TAM)', 'AWS Trusted Advisor'],
        content: 'AWS offers five Support Plan tiers scaling from Basic to Enterprise: Basic (free for all accounts — 24/7 billing/account support, forums, Health Dashboard, core Trusted Advisor checks, ZERO technical support cases); Developer (email technical support during business hours, <12 hr system-impaired response, no 24/7 phone/chat); Business (24/7 phone/email/chat support, <1 hr production-system-down SLA, full Trusted Advisor checks, Infrastructure Event Management available for fee, AWS Support API); Enterprise On-Ramp (<30 min business-critical SLA, shared pool of Technical Account Managers, 1 IEM/year, Concierge support); and Enterprise Support (<15 min business-critical system-down SLA, DEDICATED Technical Account Manager [TAM], Infrastructure Event Management included, Concierge support, Well-Architected reviews). AWS Trusted Advisor inspects live accounts across five pillars—Cost Optimization, Performance, Security, Fault Tolerance, and Service Limits—with full checks unlocked at Business Support and above.',
        examples: [
          'Requiring a <15-minute response SLA for business-critical outages plus a dedicated Technical Account Manager (TAM) mandates AWS Enterprise Support.',
          'Unlocking ALL AWS Trusted Advisor checks and 24/7 phone/chat technical support at the lowest cost tier selects AWS Business Support.',
        ],
        nonExamples: [
          'Choosing AWS Developer Support for a 24/7 production e-commerce site needing 1-hour emergency phone escalation fails because Developer covers business-hours email only.',
          'Expecting a dedicated named TAM under Business or Developer Support confuses Business with Enterprise Support.',
        ],
        misconception: 'Assuming AWS Trusted Advisor full checks are included in Basic or Developer Support, when Basic/Developer receive only core security/service-quota checks and full checks start at Business Support.',
        dataRows: [
          ['Lowest Full TA + 24/7', 'Business Support: <1 hr prod down, 24/7 phone/chat, full Trusted Advisor', 'Picking Developer Support when 24/7 phone or full Trusted Advisor is needed'],
          ['Dedicated TAM + <15 min', 'Enterprise Support ONLY (On-Ramp shares a TAM pool with <30 min SLA)', 'Selecting Enterprise On-Ramp when a dedicated single TAM is required'],
          ['Trusted Advisor 5 Checks', 'Cost Optimization, Performance, Security, Fault Tolerance, Service Quotas', 'Confusing Trusted Advisor (live config checks) with Inspector (EC2 CVEs)'],
        ],
        retrieval: [
          'What is the lowest-cost AWS Support plan that unlocks 24/7 phone/chat engineering support and the full suite of AWS Trusted Advisor checks?',
          'Which support tier provides a <15-minute critical outage SLA and a dedicated Technical Account Manager (TAM)?',
        ],
        transfer: 'Anchor Support SLAs sharply: Basic = $0/billing only; Dev = biz-hr email (<12h); Business = lowest 24/7 + full Trusted Advisor (<1h); On-Ramp = shared TAM (<30m); Enterprise = dedicated TAM (<15m).',
        check: {
          prompt: 'A growing SaaS company running production workloads needs the most cost-effective AWS Support plan that provides 24/7 phone and chat support, <1-hour production-down response, and full AWS Trusted Advisor checks. Which plan fits?',
          choices: [
            'AWS Business Support',
            'AWS Basic Support included automatically at zero monthly cost',
            'AWS Developer Support offering business-hours email case support',
            'AWS Enterprise Support including a dedicated Technical Account Manager',
          ],
          answerIndex: 0,
          rationale: 'AWS Business Support is the lowest-cost tier providing 24/7 phone/email/chat access to Cloud Support Engineers, a <1-hour production-system-down SLA, AWS Support API access, and all Trusted Advisor checks.',
        },
      },
    ],
  },
];

function buildAwsDiagrams(chapters) {
  const specs = [
    {
      id: 'aws-diag-01',
      unit: 1,
      secIdx: 3,
      title: 'AWS Cloud Migration 7 Rs & Well-Architected Alignment Map',
      caption: 'Decision guide matching legacy workload urgency and modernization goals across all 7 Rs of cloud migration.',
      asciiDiagram: [
        '[Legacy On-Premises Application Portfolio]',
        '   +--> No longer needed? -------------------> 1. RETIRE (Immediate savings)',
        '   +--> Must stay on-prem for now? ----------> 2. RETAIN (Revisit later)',
        '   +--> Replace with commercial SaaS? -------> 3. REPURCHASE (Drop & Shop)',
        '   +--> VMware hypervisor move as-is? -------> 4. RELOCATE (VMware Cloud on AWS)',
        '   +--> Fast lift-and-shift to EC2? ---------> 5. REHOST (Fastest migration)',
        '   +--> Minor cloud optimization (e.g. RDS)? -> 6. REPLATFORM (Lift & Reshape)',
        '   +--> Full cloud-native Lambda/DynamoDB? --> 7. REFACTOR (Max agility/scale)',
      ].join('\n'),
      altText: 'Text-accessible decision tree routing legacy applications to Retire, Retain, Repurchase, Relocate, Rehost, Replatform, or Refactor based on business urgency and modernization scope.',
      keyTakeaways: [
        'Rehost delivers the fastest migration; Replatform adopts managed services like RDS without rewriting code.',
        'Refactor yields the highest cloud-native agility and elasticity at the highest upfront engineering effort.',
      ],
    },
    {
      id: 'aws-diag-02',
      unit: 2,
      secIdx: 0,
      title: 'AWS Shared Responsibility Model Boundary Across EC2, RDS & S3',
      caption: 'Illustrates how Security IN the Cloud (Customer) versus Security OF the Cloud (AWS) shifts across IaaS, managed databases, and abstract storage.',
      asciiDiagram: [
        'Responsibility Layer          | Amazon EC2 (IaaS) | Amazon RDS (Managed) | Amazon S3 (Abstract)',
        '------------------------------+-------------------+----------------------+---------------------',
        'Customer Data & Encryption    | CUSTOMER          | CUSTOMER             | CUSTOMER',
        'IAM Users, Roles & Policies   | CUSTOMER          | CUSTOMER             | CUSTOMER',
        'Security Groups / Bucket ACLs | CUSTOMER          | CUSTOMER             | CUSTOMER',
        'Guest OS & DB Patching        | CUSTOMER          | AWS                  | AWS',
        'Hypervisor & Virtualization   | AWS               | AWS                  | AWS',
        'Physical AZ Data Centers/HW   | AWS               | AWS                  | AWS',
      ].join('\n'),
      altText: 'Text-accessible matrix showing AWS always owns physical facilities and virtualization, Customer always owns data and IAM, while OS patching shifts from Customer on EC2 to AWS on RDS and S3.',
      keyTakeaways: [
        'Customer ALWAYS owns data protection, IAM least privilege, and access policies across every AWS service.',
        'Guest OS patching belongs to the Customer on EC2 but shifts to AWS on managed RDS and serverless S3/Lambda.',
      ],
    },
    {
      id: 'aws-diag-03',
      unit: 3,
      secIdx: 1,
      title: 'Multi-AZ Amazon VPC Architecture: Public vs. Private Subnets & Firewalls',
      caption: 'Shows how Internet Gateway, NAT Gateway, stateless NACLs, and stateful Security Groups isolate web and database tiers across two Availability Zones.',
      asciiDiagram: [
        '[Internet] <---> [CloudFront + WAF + Shield] <---> [Internet Gateway (IGW)]',
        '                                                          |',
        '   +===================== Amazon VPC (10.0.0.0/16) =======+=====================+',
        '   |  AZ-a: Public Subnet (/24 = 251 IPs)   |  AZ-b: Public Subnet (/24 = 251)  |',
        '   |   [NACL: Stateless] -> [ALB + NAT GW]  |   [NACL: Stateless] -> [ALB+NAT]  |',
        '   |                   |                    |                    |              |',
        '   |  AZ-a: Private Subnet (App & RDS Pri)  |  AZ-b: Private Subnet (App & Stby)|',
        '   |   [SG: Stateful Allow-Only] -> [EC2]   |   [SG: Stateful Allow-Only]->[EC2]|',
        '   |   [SG: Port 5432 Only] ------> [RDS]   |   [Multi-AZ Sync Replica] -> [RDS]|',
        '   +========================================+===================================+',
      ].join('\n'),
      altText: 'Text-accessible VPC diagram spanning two Availability Zones with CloudFront, WAF, IGW, public subnets hosting ALB and NAT Gateways, and private subnets isolating EC2 and Multi-AZ RDS behind NACLs and Security Groups.',
      keyTakeaways: [
        'Every AWS VPC subnet reserves 5 IPs (.0, .1, .2, .3, broadcast), yielding 251 usable IPs in a /24.',
        'Security Groups are stateful and Allow-only at the instance level; NACLs are stateless and Allow+Deny at the subnet level.',
      ],
    },
    {
      id: 'aws-diag-04',
      unit: 4,
      secIdx: 3,
      title: 'AWS Support Plan SLA Escalation & Trusted Advisor Matrix',
      caption: 'Compares response times, engineering access, TAM coverage, and Trusted Advisor unlocks across all five AWS Support tiers.',
      asciiDiagram: [
        'Support Tier        | Tech Access      | Fastest Critical SLA | TAM Coverage   | Trusted Advisor',
        '--------------------+------------------+----------------------+----------------+----------------',
        'Basic (Free)        | Billing/Acct only| N/A (No tech cases)  | None           | Core checks',
        'Developer           | Biz-hr Email     | <12 hr (Sys impaired)| None           | Core checks',
        'Business            | 24/7 Phone/Chat  | <1 hr (Prod down)    | None           | FULL checks',
        'Enterprise On-Ramp  | 24/7 Phone/Chat  | <30 min (Crit down)  | Shared TAM pool| FULL checks',
        'Enterprise          | 24/7 Phone/Chat  | <15 min (Crit down)  | Dedicated TAM  | FULL checks',
      ].join('\n'),
      altText: 'Text-accessible comparison table of Basic, Developer, Business, Enterprise On-Ramp, and Enterprise AWS Support plans covering engineering channels, fastest SLAs, TAM availability, and Trusted Advisor access.',
      keyTakeaways: [
        'Business Support is the lowest tier with 24/7 phone/chat technical support and full Trusted Advisor checks.',
        'Enterprise Support is uniquely required for a dedicated TAM and <15-minute business-critical outage SLA.',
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

module.exports = { AWS_CHAPTER_SPECS, buildAwsDiagrams };
