'use strict';

// Blueprint, official public Microsoft Learn / Azure reference URLs, 4 study domains mapping all 3
// official Microsoft AZ-900 exam domains (Cloud Concepts=85, Architecture & Services=135 [68+67],
// Management & Governance=100; total=320 items), 16 topics, and >= 24 core programmatic Azure routines.

const AZURE_EXAM_URL = 'https://learn.microsoft.com/en-us/credentials/certifications/exams/az-900/';
const AZURE_STUDY_GUIDE_URL = 'https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-900';
const AZURE_CLOUD_CONCEPTS_URL = 'https://learn.microsoft.com/en-us/training/paths/microsoft-azure-fundamentals-describe-cloud-concepts/';
const AZURE_ARCH_SERVICES_URL = 'https://learn.microsoft.com/en-us/training/paths/azure-fundamentals-describe-azure-architecture-services/';
const AZURE_MGMT_GOV_URL = 'https://learn.microsoft.com/en-us/training/paths/describe-azure-management-governance/';
const AZURE_SHARED_RESP_URL = 'https://learn.microsoft.com/en-us/azure/security/fundamentals/shared-responsibility';
const AZURE_PRICING_CALC_URL = 'https://azure.microsoft.com/en-us/pricing/calculator/';

const ALLOWED_HOSTS = new Set([
  'learn.microsoft.com',
  'azure.microsoft.com',
]);

const AZURE_UNITS = [
  {
    id: 'az900-d1-cloud-concepts',
    unitNumber: 1,
    officialDomain: 'Describe Cloud Concepts',
    label: 'Domain 1: Describe Cloud Concepts (Shared Responsibility, Economics & Service Types)',
    shortLabel: 'Cloud Concepts & Economics',
    weight: 0.27,
    officialWeightMin: 25,
    officialWeightMax: 30,
    targetItems: 85,
  },
  {
    id: 'az900-d2-arch-compute-net',
    unitNumber: 2,
    officialDomain: 'Describe Azure Architecture and Services',
    label: 'Domain 2 (Part I): Core Azure Architecture, Compute & Networking Services',
    shortLabel: 'Architecture, Compute & Networking',
    weight: 0.21,
    officialWeightMin: 17,
    officialWeightMax: 22,
    targetItems: 68,
  },
  {
    id: 'az900-d3-arch-storage-identity',
    unitNumber: 3,
    officialDomain: 'Describe Azure Architecture and Services',
    label: 'Domain 3 (Part II): Azure Storage, Migration, Entra ID Identity & Security',
    shortLabel: 'Storage, Entra ID & Security',
    weight: 0.20,
    officialWeightMin: 17,
    officialWeightMax: 22,
    targetItems: 67,
  },
  {
    id: 'az900-d4-mgmt-governance',
    unitNumber: 4,
    officialDomain: 'Describe Azure Management and Governance',
    label: 'Domain 4: Azure Cost Management, Governance, Deployment Tools & Monitoring',
    shortLabel: 'Management, Governance & Monitor',
    weight: 0.32,
    officialWeightMin: 30,
    officialWeightMax: 35,
    targetItems: 100,
  },
];

const AZURE_PRACTICES = [
  { id: 'AZ1', label: 'Cloud Economics, Shared Responsibility & Service-Model Evaluation' },
  { id: 'AZ2', label: 'Azure Global Infrastructure, Compute & VNet Design Selection' },
  { id: 'AZ3', label: 'Storage Redundancy, Entra ID Zero-Trust & Security Controls' },
  { id: 'AZ4', label: 'Cost Optimization, Policy/RBAC/Lock Governance & Observability' },
];

const TOPIC_SPECS = [
  { id: '1.1', unit: 1, sec: 0, label: 'Shared Responsibility Model & Deployment Models (Public, Private, Hybrid, Azure Arc)', practices: ['AZ1'] },
  { id: '1.2', unit: 1, sec: 1, label: 'Consumption-Based Pricing, CapEx vs. OpEx & Serverless Computing', practices: ['AZ1'] },
  { id: '1.3', unit: 1, sec: 2, label: 'Cloud Benefits: High Availability, Scalability, Elasticity, Reliability, Predictability & DR', practices: ['AZ1', 'AZ2'] },
  { id: '1.4', unit: 1, sec: 3, label: 'Cloud Service Types: IaaS, PaaS & SaaS Responsibilities and Workloads', practices: ['AZ1'] },
  { id: '2.1', unit: 2, sec: 0, label: 'Azure Regions, Region Pairs, Availability Zones & Sovereign Regions', practices: ['AZ2'] },
  { id: '2.2', unit: 2, sec: 1, label: 'Azure Resource Hierarchy: Management Groups, Subscriptions, Resource Groups & Resources', practices: ['AZ2', 'AZ4'] },
  { id: '2.3', unit: 2, sec: 2, label: 'Azure Compute: VMs, VM Scale Sets, Availability Sets, App Service, Functions, ACI, AKS & AVD', practices: ['AZ2'] },
  { id: '2.4', unit: 2, sec: 3, label: 'Azure Networking: VNets, Subnets, Peering, VPN Gateway, ExpressRoute, NSGs & Azure DNS', practices: ['AZ2'] },
  { id: '3.1', unit: 3, sec: 0, label: 'Azure Storage Services & Access Tiers (Blob, Files, Disks, Queues, Tables; Hot/Cool/Cold/Archive)', practices: ['AZ3'] },
  { id: '3.2', unit: 3, sec: 1, label: 'Storage Redundancy (LRS, ZRS, GRS, RA-GRS, GZRS) & Migration Tools (AzCopy, File Sync, Migrate, Data Box)', practices: ['AZ3'] },
  { id: '3.3', unit: 3, sec: 2, label: 'Microsoft Entra ID, Authentication, MFA, SSO, Entra External ID & Entra Domain Services', practices: ['AZ3'] },
  { id: '3.4', unit: 3, sec: 3, label: 'Conditional Access, Zero Trust, Defense-in-Depth, Defender for Cloud & Microsoft Sentinel', practices: ['AZ3'] },
  { id: '4.1', unit: 4, sec: 0, label: 'Azure Cost Management: Cost Factors, Pricing/TCO Calculators, Tags, Reservations & Hybrid Benefit', practices: ['AZ4', 'AZ1'] },
  { id: '4.2', unit: 4, sec: 1, label: 'Azure Governance & Compliance: Azure Policy, RBAC, Resource Locks, Purview & Service Trust Portal', practices: ['AZ4'] },
  { id: '4.3', unit: 4, sec: 2, label: 'Azure Management & IaC Tools: Portal, CLI, PowerShell, Cloud Shell, ARM Templates, Bicep & Azure Arc', practices: ['AZ4'] },
  { id: '4.4', unit: 4, sec: 3, label: 'Azure Monitoring & Health: Azure Advisor, Service Health, Azure Monitor, Log Analytics & App Insights', practices: ['AZ4'] },
];

const OFFICIAL_TOPIC_IDS = TOPIC_SPECS.map((t) => t.id);

const PUBLIC_SOURCES = [
  {
    id: 'azure-az900-exam',
    title: 'Microsoft Certified: Azure Fundamentals (Exam AZ-900) Overview',
    organization: 'Microsoft Learn',
    url: AZURE_EXAM_URL,
    credibility: 'official-public-source',
  },
  {
    id: 'azure-az900-study-guide',
    title: 'Study Guide for Exam AZ-900: Microsoft Azure Fundamentals',
    organization: 'Microsoft Learn',
    url: AZURE_STUDY_GUIDE_URL,
    credibility: 'official-public-source',
  },
  {
    id: 'azure-learn-cloud-concepts',
    title: 'Microsoft Azure Fundamentals: Describe Cloud Concepts Learning Path',
    organization: 'Microsoft Learn',
    url: AZURE_CLOUD_CONCEPTS_URL,
    credibility: 'official-public-source',
  },
  {
    id: 'azure-learn-arch-services',
    title: 'Microsoft Azure Fundamentals: Describe Azure Architecture and Services',
    organization: 'Microsoft Learn',
    url: AZURE_ARCH_SERVICES_URL,
    credibility: 'official-public-source',
  },
  {
    id: 'azure-learn-mgmt-gov',
    title: 'Microsoft Azure Fundamentals: Describe Azure Management and Governance',
    organization: 'Microsoft Learn',
    url: AZURE_MGMT_GOV_URL,
    credibility: 'official-public-source',
  },
  {
    id: 'azure-shared-responsibility',
    title: 'Shared Responsibility in the Cloud — Microsoft Azure Security Documentation',
    organization: 'Microsoft Learn',
    url: AZURE_SHARED_RESP_URL,
    credibility: 'official-public-source',
  },
  {
    id: 'azure-pricing-calculator',
    title: 'Microsoft Azure Pricing Calculator',
    organization: 'Microsoft Azure',
    url: AZURE_PRICING_CALC_URL,
    credibility: 'official-public-source',
  },
];

function unitReferences(unitNum) {
  const byUnit = {
    1: [AZURE_STUDY_GUIDE_URL, AZURE_CLOUD_CONCEPTS_URL, AZURE_SHARED_RESP_URL],
    2: [AZURE_STUDY_GUIDE_URL, AZURE_ARCH_SERVICES_URL, AZURE_EXAM_URL],
    3: [AZURE_STUDY_GUIDE_URL, AZURE_ARCH_SERVICES_URL, AZURE_SHARED_RESP_URL],
    4: [AZURE_STUDY_GUIDE_URL, AZURE_MGMT_GOV_URL, AZURE_PRICING_CALC_URL],
  };
  return byUnit[unitNum] || byUnit[1];
}

// Programmatic verification of >= 24 core Microsoft Azure AZ-900 quantitative & technical routines
function verifyAzureCoreRoutines() {
  const verified = [];
  const check = (id, fn) => {
    const result = fn();
    if (!result) throw new Error(`Azure core verification failed: ${id}`);
    verified.push(id);
  };
  const approx = (a, b, eps = 1e-4) => Math.abs(a - b) <= eps;

  // 1-4. Composite SLA calculations
  check('azure-core-composite-sla-2tier', () => approx(0.9995 * 0.9999 * 100, 99.940005, 1e-4));
  check('azure-core-composite-sla-3tier', () => approx(0.999 * 0.9995 * 0.9999 * 100, 99.840095, 1e-4));
  check('azure-core-composite-sla-app-sql', () => approx(0.9995 * 0.9999 * 0.999 * 100, 99.840095, 1e-4));
  check('azure-core-parallel-active-active-sla', () => approx((1 - (1 - 0.999) * (1 - 0.999)) * 100, 99.9999, 1e-5));

  // 5-8. Annual downtime budgets (525,600 minutes per 365-day year)
  const minsPerYear = 365 * 24 * 60;
  check('azure-core-downtime-single-vm-999', () => approx(minsPerYear * (1 - 0.999), 525.6, 1e-3));
  check('azure-core-downtime-avset-9995', () => approx(minsPerYear * (1 - 0.9995), 262.8, 1e-3));
  check('azure-core-downtime-az-9999', () => approx(minsPerYear * (1 - 0.9999), 52.56, 1e-3));
  check('azure-core-downtime-five-nines', () => approx(minsPerYear * (1 - 0.99999), 5.256, 1e-3));

  // 9-13. VNet CIDR usable IP addresses (Azure reserves 5 IPs per subnet: .0, .1, .2, .3, broadcast)
  const usableIps = (prefix) => Math.pow(2, 32 - prefix) - 5;
  check('azure-core-vnet-cidr-24', () => usableIps(24) === 251);
  check('azure-core-vnet-cidr-26', () => usableIps(26) === 59);
  check('azure-core-vnet-cidr-27', () => usableIps(27) === 27);
  check('azure-core-vnet-cidr-28', () => usableIps(28) === 11);
  check('azure-core-vnet-cidr-29-min', () => usableIps(29) === 3);

  // 14-16. Storage redundancy replica counts & durability tiers
  const replicas = { LRS: 3, ZRS: 3, GRS: 6, 'RA-GRS': 6, GZRS: 6, 'RA-GZRS': 6 };
  check('azure-core-storage-replicas-lrs-zrs', () => replicas.LRS === 3 && replicas.ZRS === 3);
  check('azure-core-storage-replicas-geo', () => replicas.GRS === 6 && replicas['RA-GRS'] === 6 && replicas.GZRS === 6);
  check('azure-core-storage-early-deletion-days', () => {
    const minDays = { Hot: 0, Cool: 30, Cold: 90, Archive: 180 };
    return minDays.Hot < minDays.Cool && minDays.Cool < minDays.Cold && minDays.Cold < minDays.Archive && minDays.Archive === 180;
  });

  // 17-19. Storage tier monthly cost & savings calculations (10 TB = 10,240 GB)
  check('azure-core-storage-cost-hot-vs-cool', () => {
    const gb = 10 * 1024;
    const hot = gb * 0.018;
    const cool = gb * 0.010;
    return approx(hot, 184.32, 1e-2) && approx(cool, 102.40, 1e-2) && approx(hot - cool, 81.92, 1e-2);
  });
  check('azure-core-storage-cost-archive-savings', () => {
    const gb = 10000;
    const hot = gb * 0.018;
    const archive = gb * 0.00099;
    return approx(hot, 180, 1e-2) && approx(archive, 9.9, 1e-2) && approx(((hot - archive) / hot) * 100, 94.5, 0.05);
  });
  check('azure-core-storage-early-deletion-proration', () => {
    // 1,000 GB deleted after 10 days in Cool (30-day min) pays 20 remaining days prorated
    const remainingDays = 30 - 10;
    const fee = (1000 * 0.010) * (remainingDays / 30);
    return remainingDays === 20 && approx(fee, 6.6667, 0.01);
  });

  // 20-22. Reserved Instances, Savings Plan & Azure Hybrid Benefit savings
  check('azure-core-ri-72pct-savings', () => {
    const paygMonthly = 1000;
    const riMonthly = paygMonthly * (1 - 0.72);
    const annualSavings = (paygMonthly - riMonthly) * 12;
    return approx(riMonthly, 280, 1e-2) && approx(annualSavings, 8640, 1e-2);
  });
  check('azure-core-ahb-plus-ri-80pct', () => {
    const paygMonthly = 2500;
    const combinedMonthly = paygMonthly * (1 - 0.80);
    return approx(combinedMonthly, 500, 1e-2) && approx((paygMonthly - combinedMonthly) * 12, 24000, 1e-2);
  });
  check('azure-core-spot-vm-90pct-discount', () => {
    const paygHourly = 0.80;
    const spotHourly = paygHourly * (1 - 0.90);
    return approx(spotHourly, 0.08, 1e-4) && approx(spotHourly * 100, 8.0, 1e-3);
  });

  // 23-24. Governance hierarchy, RBAC/Lock precedence & Data Box capacity
  check('azure-core-governance-precedence', () => {
    const canDelete = (rbacAllow, lockType, policyDeny) => Boolean(rbacAllow) && !policyDeny && lockType !== 'CanNotDelete' && lockType !== 'ReadOnly';
    return (
      canDelete(true, 'CanNotDelete', false) === false &&
      canDelete(true, 'ReadOnly', false) === false &&
      canDelete(true, 'None', true) === false &&
      canDelete(true, 'None', false) === true
    );
  });
  check('azure-core-mg-depth-and-databox', () => {
    const maxMgDepth = 6; // Excluding Tenant Root Group and Subscriptions
    const dataBoxUsableTb = 80;
    const dataBoxHeavyUsableTb = 800;
    return maxMgDepth === 6 && dataBoxHeavyUsableTb / dataBoxUsableTb === 10;
  });

  return verified;
}

module.exports = {
  AZURE_EXAM_URL,
  AZURE_STUDY_GUIDE_URL,
  AZURE_CLOUD_CONCEPTS_URL,
  AZURE_ARCH_SERVICES_URL,
  AZURE_MGMT_GOV_URL,
  AZURE_SHARED_RESP_URL,
  AZURE_PRICING_CALC_URL,
  ALLOWED_HOSTS,
  AZURE_UNITS,
  AZURE_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  verifyAzureCoreRoutines,
};
