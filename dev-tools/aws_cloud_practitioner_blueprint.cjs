'use strict';

// Blueprint, official public AWS reference URLs, 4 official CLF-C02 domains (76/96/108/40 = 320 items),
// 16 skill topics, and programmatic AWS cloud math/availability/pricing/CIDR/Shared Responsibility routines.

const AWS_CLF_OVERVIEW_URL = 'https://aws.amazon.com/certification/certified-cloud-practitioner/';
const AWS_WELL_ARCHITECTED_URL = 'https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html';
const AWS_SHARED_RESP_URL = 'https://aws.amazon.com/compliance/shared-responsibility-model/';
const AWS_IAM_DOCS_URL = 'https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html';
const AWS_VPC_DOCS_URL = 'https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html';
const AWS_PRICING_URL = 'https://aws.amazon.com/pricing/';
const AWS_SUPPORT_URL = 'https://aws.amazon.com/premiumsupport/plans/';

const ALLOWED_HOSTS = new Set([
  'aws.amazon.com',
  'docs.aws.amazon.com',
]);

const AWS_UNITS = [
  {
    id: 'aws-d1-cloud-concepts',
    unitNumber: 1,
    label: 'Domain 1: Cloud Concepts',
    shortLabel: 'Cloud Concepts',
    weight: 0.24,
    officialWeightMin: 20,
    officialWeightMax: 26,
    targetItems: 76,
  },
  {
    id: 'aws-d2-security-compliance',
    unitNumber: 2,
    label: 'Domain 2: Security and Compliance',
    shortLabel: 'Security & Compliance',
    weight: 0.30,
    officialWeightMin: 28,
    officialWeightMax: 32,
    targetItems: 96,
  },
  {
    id: 'aws-d3-cloud-tech-services',
    unitNumber: 3,
    label: 'Domain 3: Cloud Technology and Services',
    shortLabel: 'Cloud Tech & Services',
    weight: 0.34,
    officialWeightMin: 32,
    officialWeightMax: 36,
    targetItems: 108,
  },
  {
    id: 'aws-d4-billing-pricing-support',
    unitNumber: 4,
    label: 'Domain 4: Billing, Pricing, and Support',
    shortLabel: 'Billing, Pricing & Support',
    weight: 0.12,
    officialWeightMin: 10,
    officialWeightMax: 14,
    targetItems: 40,
  },
];

const AWS_PRACTICES = [
  { id: 'AW1', label: 'Cloud Value, CAF & Well-Architected Evaluation' },
  { id: 'AW2', label: 'Shared Responsibility, IAM & Compliance Governance' },
  { id: 'AW3', label: 'AWS Core Compute, VPC, Storage, Database & AI Selection' },
  { id: 'AW4', label: 'Cloud Economics, Pricing Optimization & Support Mapping' },
];

const TOPIC_SPECS = [
  { id: '1.1', unit: 1, sec: 0, label: 'AWS Cloud Value Proposition & Six Cloud Computing Advantages', practices: ['AW1'] },
  { id: '1.2', unit: 1, sec: 1, label: 'AWS Cloud Adoption Framework (CAF) Six Perspectives & Readiness', practices: ['AW1'] },
  { id: '1.3', unit: 1, sec: 2, label: 'AWS Well-Architected Framework Six Pillars & Design Principles', practices: ['AW1'] },
  { id: '1.4', unit: 1, sec: 3, label: 'Cloud Migration 7 Rs Strategies & Total Cost of Ownership (TCO)', practices: ['AW1', 'AW4'] },
  { id: '2.1', unit: 2, sec: 0, label: 'AWS Shared Responsibility Model Across EC2, RDS & Serverless', practices: ['AW2'] },
  { id: '2.2', unit: 2, sec: 1, label: 'IAM Users, Roles, Policies, Root Hardening, Identity Center & SCPs', practices: ['AW2'] },
  { id: '2.3', unit: 2, sec: 2, label: 'Encryption & Edge Defense (KMS, Secrets Manager, Shield, WAF)', practices: ['AW2'] },
  { id: '2.4', unit: 2, sec: 3, label: 'Threat Detection, Auditing & Compliance (GuardDuty, Inspector, Macie, CloudTrail, Artifact)', practices: ['AW2'] },
  { id: '3.1', unit: 3, sec: 0, label: 'Global Infrastructure (Regions, AZs, Edge, Local Zones) & Compute (EC2, Lambda, Containers)', practices: ['AW3'] },
  { id: '3.2', unit: 3, sec: 1, label: 'VPC Networking, CIDR 5 Reserved IPs, Security Groups/NACLs, Route 53, CloudFront & Direct Connect', practices: ['AW3'] },
  { id: '3.3', unit: 3, sec: 2, label: 'Storage (S3, EBS, EFS, Glacier) & Databases (RDS, Aurora, DynamoDB, ElastiCache, Redshift)', practices: ['AW3'] },
  { id: '3.4', unit: 3, sec: 3, label: 'Application Integration (SQS, SNS, EventBridge, Step Functions), Observability & AWS AI/ML', practices: ['AW3'] },
  { id: '4.1', unit: 4, sec: 0, label: 'Compute Purchasing Models (On-Demand, Savings Plans, Reserved, Spot, Dedicated)', practices: ['AW4'] },
  { id: '4.2', unit: 4, sec: 1, label: 'S3 Storage-Class Economics, AWS Free Tier & Data Transfer Pricing', practices: ['AW4'] },
  { id: '4.3', unit: 4, sec: 2, label: 'Cost Management Tools (Cost Explorer, Budgets, Pricing Calculator, Consolidated Billing)', practices: ['AW4'] },
  { id: '4.4', unit: 4, sec: 3, label: 'AWS Support Plans (Basic to Enterprise), TAM & AWS Trusted Advisor', practices: ['AW4'] },
];

const OFFICIAL_TOPIC_IDS = TOPIC_SPECS.map((t) => t.id);

const PUBLIC_SOURCES = [
  {
    url: AWS_CLF_OVERVIEW_URL,
    title: 'AWS Certified Cloud Practitioner (CLF-C02) Certification Overview',
    organization: 'Amazon Web Services (AWS)',
    credibility: 'Official public certification overview detailing the four CLF-C02 domains (Cloud Concepts 24%, Security and Compliance 30%, Cloud Technology and Services 34%, Billing/Pricing/Support 12%).',
  },
  {
    url: AWS_WELL_ARCHITECTED_URL,
    title: 'AWS Well-Architected Framework Documentation',
    organization: 'Amazon Web Services (AWS)',
    credibility: 'Authoritative AWS architectural reference documenting the six pillars: Operational Excellence, Security, Reliability, Performance Efficiency, Cost Optimization, and Sustainability.',
  },
  {
    url: AWS_SHARED_RESP_URL,
    title: 'AWS Shared Responsibility Model',
    organization: 'Amazon Web Services (AWS)',
    credibility: 'Official AWS public security boundary reference defining Security OF the Cloud (AWS) versus Security IN the Cloud (Customer).',
  },
  {
    url: AWS_IAM_DOCS_URL,
    title: 'AWS Identity and Access Management (IAM) User Guide',
    organization: 'Amazon Web Services (AWS)',
    credibility: 'Official technical documentation for IAM users, groups, temporary roles, least-privilege JSON policies, root-user MFA, and AWS Organizations SCPs.',
  },
  {
    url: AWS_VPC_DOCS_URL,
    title: 'Amazon Virtual Private Cloud (VPC) User Guide',
    organization: 'Amazon Web Services (AWS)',
    credibility: 'Official technical reference for VPC CIDR blocks, the 5 AWS-reserved IP addresses per subnet, stateful Security Groups, stateless Network ACLs, and gateways.',
  },
  {
    url: AWS_PRICING_URL,
    title: 'AWS Pricing & Cloud Financial Management Overview',
    organization: 'Amazon Web Services (AWS)',
    credibility: 'Official AWS pricing reference covering On-Demand, Savings Plans, Reserved Instances, Spot Instances, S3 tiers, data-transfer billing, and Cost Explorer/Budgets.',
  },
  {
    url: AWS_SUPPORT_URL,
    title: 'Compare AWS Support Plans',
    organization: 'Amazon Web Services (AWS)',
    credibility: 'Official comparison of Basic, Developer, Business, Enterprise On-Ramp, and Enterprise Support plans including SLA response times, TAM assignment, and Trusted Advisor checks.',
  },
];

function unitReferences(unitNum) {
  if (unitNum === 1) return [AWS_CLF_OVERVIEW_URL, AWS_WELL_ARCHITECTED_URL];
  if (unitNum === 2) return [AWS_CLF_OVERVIEW_URL, AWS_SHARED_RESP_URL, AWS_IAM_DOCS_URL];
  if (unitNum === 3) return [AWS_CLF_OVERVIEW_URL, AWS_WELL_ARCHITECTED_URL, AWS_VPC_DOCS_URL];
  return [AWS_CLF_OVERVIEW_URL, AWS_PRICING_URL, AWS_SUPPORT_URL];
}

function assertClose(actual, expected, tol = 1e-6, label = 'check') {
  if (!Number.isFinite(actual) || Math.abs(actual - expected) > tol) {
    throw new Error(`AWS CLF-C02 verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

function assertEqual(actual, expected, label = 'check') {
  if (actual !== expected) {
    throw new Error(`AWS CLF-C02 verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

function awsSubnetUsableHosts(prefixLen) {
  // AWS reserves 5 IPs in every VPC subnet (.0 network, .1 router, .2 DNS, .3 future, .255 broadcast)
  return (2 ** (32 - prefixLen)) - 5;
}

function annualDowntimeMinutes(availabilityFraction) {
  const MINUTES_PER_YEAR = 365 * 24 * 60; // 525,600 minutes
  return MINUTES_PER_YEAR * (1 - availabilityFraction);
}

function verifyAwsCoreRoutines() {
  const checks = [
    ['vpc-slash24-minus5', () => assertEqual(awsSubnetUsableHosts(24), 251, 'aws-vpc-slash24')],
    ['vpc-slash26-minus5', () => assertEqual(awsSubnetUsableHosts(26), 59, 'aws-vpc-slash26')],
    ['vpc-slash28-minus5', () => assertEqual(awsSubnetUsableHosts(28), 11, 'aws-vpc-slash28')],
    ['sla-99-9-downtime', () => assertClose(annualDowntimeMinutes(0.999), 525.6, 0.05, 'sla-99.9')],
    ['sla-99-95-downtime', () => assertClose(annualDowntimeMinutes(0.9995), 262.8, 0.05, 'sla-99.95')],
    ['sla-99-99-downtime', () => assertClose(annualDowntimeMinutes(0.9999), 52.56, 0.05, 'sla-99.99')],
    ['multi-az-parallel-availability', () => {
      // Two independent AZs each 99.9% available -> 1 - (0.001)^2 = 0.999999 (99.9999%)
      assertClose(1 - (0.001 ** 2), 0.999999, 1e-9, 'multi-az-parallel');
    }],
    ['ec2-savings-plan-discount', () => {
      // On-Demand $0.20/hr vs Savings Plan $0.12/hr -> 40% savings; 730 hrs/mo saves $58.40/mo
      assertClose(((0.20 - 0.12) / 0.20) * 100, 40, 1e-6, 'sp-pct');
      assertClose((0.20 - 0.12) * 730, 58.4, 1e-6, 'sp-monthly');
    }],
    ['s3-standard-vs-glacier-deep', () => {
      // 10,000 GB: Standard $0.023/GB = $230/mo vs Deep Archive $0.00099/GB = $9.90/mo -> saves $220.10/mo
      assertClose(10000 * 0.023 - 10000 * 0.00099, 220.10, 1e-6, 's3-tier-savings');
    }],
    ['shared-responsibility-matrix', () => {
      const matrix = {
        ec2PhysicalHost: 'AWS',
        ec2GuestOsPatching: 'Customer',
        rdsOsPatching: 'AWS',
        s3BucketPolicy: 'Customer',
        iamPasswordPolicy: 'Customer',
        azPhysicalSecurity: 'AWS',
      };
      assertEqual(Object.values(matrix).filter((v) => v === 'AWS').length, 3, 'srm-aws');
      assertEqual(Object.values(matrix).filter((v) => v === 'Customer').length, 3, 'srm-cust');
    }],
    ['well-architected-6-pillars', () => {
      const pillars = ['Operational Excellence', 'Security', 'Reliability', 'Performance Efficiency', 'Cost Optimization', 'Sustainability'];
      assertEqual(pillars.length, 6, 'wa-6-pillars');
    }],
    ['migration-7-rs', () => {
      const sevenRs = ['Rehost', 'Relocate', 'Replatform', 'Refactor', 'Repurchase', 'Retire', 'Retain'];
      assertEqual(sevenRs.length, 7, 'migration-7rs');
    }],
    ['caf-6-perspectives', () => {
      const business = ['Business', 'People', 'Governance'];
      const technical = ['Platform', 'Security', 'Operations'];
      assertEqual(business.length + technical.length, 6, 'caf-6-perspectives');
    }],
    ['domain-weight-sum-100', () => {
      const sum = AWS_UNITS.reduce((acc, u) => acc + Math.round(u.weight * 100), 0);
      assertEqual(sum, 100, 'clf-c02-weights');
    }],
    ['vpc-slash25-minus5', () => assertEqual(awsSubnetUsableHosts(25), 123, 'aws-vpc-slash25')],
    ['vpc-slash27-minus5', () => assertEqual(awsSubnetUsableHosts(27), 27, 'aws-vpc-slash27')],
    ['ec2-spot-90pct-discount', () => assertClose(1.00 * (1 - 0.90), 0.10, 1e-6, 'spot-90pct')],
    ['ec2-3yr-all-upfront-72pct', () => assertClose(0.50 * (1 - 0.72), 0.14, 1e-6, 'ri-3yr-72pct')],
    ['aurora-6copies-3azs', () => assertEqual(2 * 3, 6, 'aurora-6-copies')],
    ['lambda-always-free-gbsec', () => assertEqual(400000 / (0.5 * 0.2), 4000000, 'lambda-free-4m-inv')],
    ['support-sla-escalation-order', () => {
      const slasMinutes = { Developer: 720, Business: 60, EnterpriseOnRamp: 30, Enterprise: 15 };
      assertEqual(slasMinutes.Developer > slasMinutes.Business && slasMinutes.Business > slasMinutes.EnterpriseOnRamp && slasMinutes.EnterpriseOnRamp > slasMinutes.Enterprise, true, 'support-sla-order');
    }],
    ['s3-standard-ia-vs-onezone-20pct', () => assertClose(0.0125 * 0.80, 0.010, 1e-6, 'onezone-20pct')],
    ['egress-free-100gb-allowance', () => assertClose((500 - 100) * 0.09, 36.0, 1e-6, 'egress-500gb')],
    ['three-az-parallel-availability', () => assertClose(1 - (0.001 ** 3), 0.999999999, 1e-12, 'three-az-9nines')],
  ];
  for (const [, fn] of checks) fn();
  return checks.map(([name]) => name);
}

module.exports = {
  AWS_CLF_OVERVIEW_URL,
  AWS_WELL_ARCHITECTED_URL,
  AWS_SHARED_RESP_URL,
  AWS_IAM_DOCS_URL,
  AWS_VPC_DOCS_URL,
  AWS_PRICING_URL,
  AWS_SUPPORT_URL,
  ALLOWED_HOSTS,
  AWS_UNITS,
  AWS_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  assertClose,
  assertEqual,
  awsSubnetUsableHosts,
  annualDowntimeMinutes,
  verifyAwsCoreRoutines,
};
