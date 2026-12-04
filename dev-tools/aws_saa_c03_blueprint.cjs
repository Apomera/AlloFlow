#!/usr/bin/env node
'use strict';

// Public AWS Certified Solutions Architect - Associate (SAA-C03) Foundation Pilot blueprint:
// 4 Official SAA-C03 Domains (90 + 78 + 72 + 60 = 300 items = 30% / 26% / 24% / 20%),
// 4 Native Chapters / 20 Topics (5 per domain), 6 Architecture Reasoning Skills (SAA1-SAA6),
// and reputable public HTTPS AWS documentation references.
// 100% original text-accessible cloud architecture scenarios & quantitative sizing items; zero copyrighted AWS exam content.

const AWS_SAA_EXAM_URL = 'https://aws.amazon.com/certification/certified-solutions-architect-associate/';
const AWS_WELL_ARCHITECTED_URL = 'https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html';
const AWS_IAM_GUIDE_URL = 'https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html';
const AWS_VPC_GUIDE_URL = 'https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html';
const AWS_S3_GUIDE_URL = 'https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html';
const AWS_RDS_GUIDE_URL = 'https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Welcome.html';
const AWS_AUTOSCALING_GUIDE_URL = 'https://docs.aws.amazon.com/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html';

const ALLOWED_HOSTS = new Set([
  'aws.amazon.com',
  'docs.aws.amazon.com',
]);

const SAA_SKILLS = [
  { id: 'SAA1', label: 'Identity, Least-Privilege Governance & Multi-Account Guardrails: Evaluate IAM roles, STS federation, permission boundaries, S3 bucket policies, and AWS Organizations SCPs.' },
  { id: 'SAA2', label: 'Network Perimeter, Encryption & Data Protection: Design segmented VPC subnets, stateful SGs vs stateless NACLs, WAF/Shield, KMS envelope encryption, and private endpoints.' },
  { id: 'SAA3', label: 'Decoupled Event-Driven & Multi-AZ Resilient Design: Architect SQS/SNS/EventBridge/Step Functions workflows, ALB/NLB/GWLB routing, and Multi-AZ / Multi-Region database failover.' },
  { id: 'SAA4', label: 'Disaster Recovery, Availability SLAs & CIDR Capacity Math: Quantify RTO/RPO tiers, serial/parallel availability SLAs, AWS-reserved CIDR host counts, and failover routing.' },
  { id: 'SAA5', label: 'Storage, Compute, Database & Edge Performance Tuning: Right-select S3/EBS/EFS/FSx tiers, EC2/Lambda/ECS compute, ElastiCache/DAX/Aurora scaling, and CloudFront/Global Accelerator.' },
  { id: 'SAA6', label: 'Cloud FinOps, Lifecycle Tiering & Network Transfer Optimization: Minimize TCO across Savings Plans/Spot, S3 Intelligent-Tiering/Glacier break-even, DynamoDB capacity modes, and VPC Endpoints.' },
];

// 4 Official AWS SAA-C03 Domains (30% = 90, 26% = 78, 24% = 72, 20% = 60 -> 300 items; 20 topics, 5 per domain)
const SAA_DOMAINS = [
  {
    id: 'saa-d1-secure',
    number: 1,
    sectionGroup: 'design-secure-architectures',
    label: 'Domain 1: Design Secure Architectures',
    shortLabel: 'Secure Architectures (30%)',
    examWeightRange: '30% of SAA-C03 exam (90 items: IAM/Organizations/STS, VPC security controls, KMS/Secrets encryption, S3/OAC/Endpoints, auditing & compliance)',
    weight: 0.30,
    expectedItems: 90,
    topics: [
      'SAA1.1 IAM Roles, STS Temporary Credentials, Permission Boundaries, AWS Organizations, and SCPs',
      'SAA1.2 VPC Security Groups, Network ACLs, AWS WAF, Shield, Network Firewall, and GuardDuty',
      'SAA1.3 AWS KMS Envelope Encryption, Customer-Managed Keys, Secrets Manager, Parameter Store, and ACM',
      'SAA1.4 S3 Block Public Access, Bucket Policies, Pre-Signed URLs, CloudFront OAC, and VPC Endpoints',
      'SAA1.5 CloudTrail Auditing, AWS Config Rules, Security Hub, Amazon Macie, and Cross-Account Access',
    ],
    sectionMap: { 'SAA1.1': 0, 'SAA1.2': 1, 'SAA1.3': 2, 'SAA1.4': 3, 'SAA1.5': 4 },
  },
  {
    id: 'saa-d2-resilient',
    number: 2,
    sectionGroup: 'design-resilient-architectures',
    label: 'Domain 2: Design Resilient Architectures',
    shortLabel: 'Resilient Architectures (26%)',
    examWeightRange: '26% of SAA-C03 exam (78 items: VPC/TGW/DX hybrid networking, SQS/SNS/EventBridge decoupling, ASG/ELB scaling, RDS/Aurora/DynamoDB HA, DR strategies)',
    weight: 0.26,
    expectedItems: 78,
    topics: [
      'SAA2.1 Multi-AZ VPC CIDR Design, Transit Gateway, Direct Connect + VPN Failover, and Route 53 Routing',
      'SAA2.2 Loose Coupling with SQS Standard/FIFO/DLQ, SNS Fanout, EventBridge, and Step Functions',
      'SAA2.3 EC2 Auto Scaling Policies, ALB/NLB/GWLB Load Balancing, Health Checks, and Stateless Sessions',
      'SAA2.4 RDS Multi-AZ Failover, Aurora Global Database, DynamoDB Global Tables, and Point-in-Time Recovery',
      'SAA2.5 Disaster Recovery Tiers (Backup & Restore, Pilot Light, Warm Standby, Active/Active) and AWS Backup',
    ],
    sectionMap: { 'SAA2.1': 0, 'SAA2.2': 1, 'SAA2.3': 2, 'SAA2.4': 3, 'SAA2.5': 4 },
  },
  {
    id: 'saa-d3-performance',
    number: 3,
    sectionGroup: 'design-high-performing-architectures',
    label: 'Domain 3: Design High-Performing Architectures',
    shortLabel: 'High-Performing Architectures (24%)',
    examWeightRange: '24% of SAA-C03 exam (72 items: S3/EFS/FSx storage throughput, EBS gp3/io2 IOPS, EC2/Lambda/Containers, ElastiCache/DAX/Aurora, CloudFront/Global Accelerator/Kinesis)',
    weight: 0.24,
    expectedItems: 72,
    topics: [
      'SAA3.1 High-Throughput Object & File Storage (S3 Multipart/Transfer Acceleration, EFS, FSx Lustre/Windows, Storage Gateway)',
      'SAA3.2 Block Storage IOPS & Throughput Sizing (EBS gp3, io2 Block Express, st1/sc1, Instance Store NVMe, RAID 0)',
      'SAA3.3 Elastic Compute Selection (EC2 Instance Families, Placement Groups, Lambda Concurrency, ECS/EKS Fargate)',
      'SAA3.4 Database & In-Memory Caching Acceleration (ElastiCache Redis/Valkey, DynamoDB DAX, Aurora, Redshift, Athena)',
      'SAA3.5 Edge Caching, Global Accelerator Anycast, Enhanced Networking (ENA/EFA), and Kinesis Streaming',
    ],
    sectionMap: { 'SAA3.1': 0, 'SAA3.2': 1, 'SAA3.3': 2, 'SAA3.4': 3, 'SAA3.5': 4 },
  },
  {
    id: 'saa-d4-cost',
    number: 4,
    sectionGroup: 'design-cost-optimized-architectures',
    label: 'Domain 4: Design Cost-Optimized Architectures',
    shortLabel: 'Cost-Optimized Architectures (20%)',
    examWeightRange: '20% of SAA-C03 exam (60 items: S3 tiering/lifecycle TCO, Savings Plans/Spot/Compute Optimizer, DB/Serverless cost sizing, NAT vs Endpoint transfer savings, FinOps governance)',
    weight: 0.20,
    expectedItems: 60,
    topics: [
      'SAA4.1 Storage Lifecycle Optimization (S3 Intelligent-Tiering, Standard-IA, One Zone-IA, Glacier Tiers, EBS Archive)',
      'SAA4.2 Compute Purchasing & Rightsizing (On-Demand, Savings Plans, Reserved Instances, Spot Fleet, Compute Optimizer)',
      'SAA4.3 Database & Serverless Cost Sizing (DynamoDB On-Demand vs Provisioned, Aurora I/O-Optimized, S3 Bucket Keys)',
      'SAA4.4 Network Data-Transfer Savings (Gateway/Interface Endpoints vs NAT Gateway, CloudFront Origin Shield, Same-AZ Traffic)',
      'SAA4.5 FinOps Governance (AWS Cost Explorer, Budgets, Cost Anomaly Detection, Cost Allocation Tags, Consolidated Billing)',
    ],
    sectionMap: { 'SAA4.1': 0, 'SAA4.2': 1, 'SAA4.3': 2, 'SAA4.4': 3, 'SAA4.5': 4 },
  },
];

const OFFICIAL_TOPIC_IDS = SAA_DOMAINS.flatMap((u) => u.topics.map((t) => t.split(' ')[0]));

const SAA_SOURCE_CATALOG = [
  {
    id: 'aws-saa-c03-overview',
    title: 'AWS Certified Solutions Architect – Associate (SAA-C03) Official Exam Overview',
    organization: 'Amazon Web Services (AWS)',
    url: AWS_SAA_EXAM_URL,
    credibility: 'Official public AWS certification specification outlining the four SAA-C03 domains (30%/26%/24%/20%), 100–1000 scoring scale, and 720 passing standard.',
  },
  {
    id: 'aws-well-architected',
    title: 'AWS Well-Architected Framework: Six Pillars of Cloud Architecture',
    organization: 'Amazon Web Services (AWS)',
    url: AWS_WELL_ARCHITECTED_URL,
    credibility: 'Authoritative AWS architectural guidance across Operational Excellence, Security, Reliability, Performance Efficiency, Cost Optimization, and Sustainability.',
  },
  {
    id: 'aws-iam-user-guide',
    title: 'AWS Identity and Access Management (IAM) User Guide',
    organization: 'Amazon Web Services (AWS)',
    url: AWS_IAM_GUIDE_URL,
    credibility: 'Primary technical reference for IAM policy evaluation logic, STS temporary roles, permission boundaries, resource policies, and cross-account access.',
  },
  {
    id: 'aws-vpc-user-guide',
    title: 'Amazon Virtual Private Cloud (Amazon VPC) User Guide',
    organization: 'Amazon Web Services (AWS)',
    url: AWS_VPC_GUIDE_URL,
    credibility: 'Primary technical documentation for VPC CIDR blocks, subnet IP reservations, stateful security groups, stateless NACLs, NAT Gateways, and VPC Endpoints.',
  },
  {
    id: 'aws-s3-user-guide',
    title: 'Amazon Simple Storage Service (Amazon S3) User Guide',
    organization: 'Amazon Web Services (AWS)',
    url: AWS_S3_GUIDE_URL,
    credibility: 'Official AWS engineering guide covering S3 consistency, storage classes, lifecycle rules, Block Public Access, Object Lock, KMS Bucket Keys, and multipart performance.',
  },
  {
    id: 'aws-rds-user-guide',
    title: 'Amazon Relational Database Service (Amazon RDS) User Guide',
    organization: 'Amazon Web Services (AWS)',
    url: AWS_RDS_GUIDE_URL,
    credibility: 'Official AWS database architecture guide detailing Multi-AZ synchronous standby failover, asynchronous Read Replicas, Aurora storage quorum, and RDS Proxy.',
  },
  {
    id: 'aws-autoscaling-user-guide',
    title: 'Amazon EC2 Auto Scaling User Guide',
    organization: 'Amazon Web Services (AWS)',
    url: AWS_AUTOSCALING_GUIDE_URL,
    credibility: 'Official AWS elasticity guide covering Launch Templates, Target Tracking, Step and Predictive Scaling, warm pools, and ELB health-check integration.',
  },
];

const sourceByUrl = new Map(SAA_SOURCE_CATALOG.map((s) => [s.url, s]));

const sectionMetaByTopic = new Map();
for (const dom of SAA_DOMAINS) {
  const chapterId = `saa-ch-${String(dom.number).padStart(2, '0')}`;
  for (const [topicId, secIdx] of Object.entries(dom.sectionMap)) {
    const topicLabel = dom.topics.find((t) => t.startsWith(topicId + ' ')) || topicId;
    sectionMetaByTopic.set(topicId, {
      chapterNumber: dom.number,
      chapterId,
      domainId: dom.id,
      sectionId: `${chapterId}-section-${String(secIdx + 1).padStart(2, '0')}`,
      sectionLabel: topicLabel.slice(topicId.length + 1),
    });
  }
}

function chapterReferences(chapterNum) {
  const map = {
    1: [AWS_SAA_EXAM_URL, AWS_IAM_GUIDE_URL, AWS_VPC_GUIDE_URL],
    2: [AWS_SAA_EXAM_URL, AWS_VPC_GUIDE_URL, AWS_RDS_GUIDE_URL, AWS_AUTOSCALING_GUIDE_URL],
    3: [AWS_SAA_EXAM_URL, AWS_S3_GUIDE_URL, AWS_RDS_GUIDE_URL, AWS_AUTOSCALING_GUIDE_URL],
    4: [AWS_SAA_EXAM_URL, AWS_WELL_ARCHITECTED_URL, AWS_S3_GUIDE_URL, AWS_VPC_GUIDE_URL],
  };
  return map[chapterNum] || map[1];
}

function sourceDetailsForChapter(chapterNum) {
  return chapterReferences(chapterNum).map((url) => {
    const s = sourceByUrl.get(url);
    return { title: s.title, organization: s.organization, url: s.url, credibility: s.credibility };
  });
}

module.exports = {
  AWS_SAA_EXAM_URL,
  AWS_WELL_ARCHITECTED_URL,
  AWS_IAM_GUIDE_URL,
  AWS_VPC_GUIDE_URL,
  AWS_S3_GUIDE_URL,
  AWS_RDS_GUIDE_URL,
  AWS_AUTOSCALING_GUIDE_URL,
  ALLOWED_HOSTS,
  SAA_SKILLS,
  SAA_DOMAINS,
  OFFICIAL_TOPIC_IDS,
  SAA_SOURCE_CATALOG,
  sectionMetaByTopic,
  chapterReferences,
  sourceDetailsForChapter,
};
