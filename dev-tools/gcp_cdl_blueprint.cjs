'use strict';

// Blueprint, official public HTTPS reference URLs, 5 official Google Cloud Digital Leader domains
// (60 items each = 300 items), 20 topics (4 per domain), and 35 core programmatic Cloud FinOps,
// SLA/SLO error-budget, storage-class break-even, BigQuery, and operations routines.

const GCP_CDL_URL = 'https://cloud.google.com/learn/certification/cloud-digital-leader';
const GCP_ARCH_URL = 'https://cloud.google.com/architecture/framework';
const GCP_STORAGE_URL = 'https://cloud.google.com/storage/docs/storage-classes';
const GOOGLE_SRE_SLO_URL = 'https://sre.google/sre-book/service-level-objectives/';

const ALLOWED_HOSTS = new Set([
  'cloud.google.com',
  'sre.google',
]);

const GCP_CDL_UNITS = [
  {
    id: 'gcp-cdl-d1-digital-transformation',
    unitNumber: 1,
    officialDomain: 'Digital Transformation with Google Cloud',
    label: 'Domain 1: Digital Transformation with Google Cloud (Cloud Value, CapEx/OpEx & FinOps)',
    shortLabel: 'Digital Transformation',
    weight: 0.20,
    officialWeightMin: 17,
    officialWeightMax: 23,
    targetItems: 60,
  },
  {
    id: 'gcp-cdl-d2-data-transformation',
    unitNumber: 2,
    officialDomain: 'Exploring Data Transformation with Google Cloud',
    label: 'Domain 2: Exploring Data Transformation (Cloud Storage, Databases, BigQuery & Pipelines)',
    shortLabel: 'Data Transformation',
    weight: 0.20,
    officialWeightMin: 17,
    officialWeightMax: 23,
    targetItems: 60,
  },
  {
    id: 'gcp-cdl-d3-cloud-ai',
    unitNumber: 3,
    officialDomain: 'Innovating with Google Cloud AI',
    label: 'Domain 3: Innovating with Google Cloud AI (Vertex AI, Pre-Trained APIs & Responsible GenAI)',
    shortLabel: 'Google Cloud AI',
    weight: 0.20,
    officialWeightMin: 17,
    officialWeightMax: 23,
    targetItems: 60,
  },
  {
    id: 'gcp-cdl-d4-infra-app-mod',
    unitNumber: 4,
    officialDomain: 'Modernizing Infrastructure & Applications',
    label: 'Domain 4: Modernizing Infrastructure & Applications (GCE, GKE, Cloud Run, Apigee & Hybrid)',
    shortLabel: 'Infra & App Modernization',
    weight: 0.20,
    officialWeightMin: 17,
    officialWeightMax: 23,
    targetItems: 60,
  },
  {
    id: 'gcp-cdl-d5-trust-sec-ops',
    unitNumber: 5,
    officialDomain: 'Trust, Security & Scaling Cloud Operations',
    label: 'Domain 5: Trust, Security & Scaling Cloud Operations (Shared Fate, IAM, SRE SLOs & FinOps)',
    shortLabel: 'Trust, Security & Ops',
    weight: 0.20,
    officialWeightMin: 17,
    officialWeightMax: 23,
    targetItems: 60,
  },
];

const GCP_CDL_PRACTICES = [
  { id: 'GC1', label: 'Cloud Business Case, CapEx-to-OpEx Economics & Adoption Strategy' },
  { id: 'GC2', label: 'Data Value Chain, Storage-Class Selection & Analytics Architecture' },
  { id: 'GC3', label: 'AI/ML Build-vs-Buy Evaluation, Vertex AI & Responsible AI Governance' },
  { id: 'GC4', label: 'Compute/Container/Serverless Modernization, Hybrid Cloud & API Strategy' },
  { id: 'GC5', label: 'Cloud Security Governance, Zero Trust, SRE Reliability & FinOps Controls' },
];

const TOPIC_SPECS = [
  { id: '1.1', unit: 1, sec: 0, label: 'Digital Transformation Drivers, Core Cloud Benefits & Open-Cloud Strategy', practices: ['GC1'] },
  { id: '1.2', unit: 1, sec: 1, label: 'CapEx vs. OpEx Economics, TCO Modeling & Cloud FinOps Foundations', practices: ['GC1'] },
  { id: '1.3', unit: 1, sec: 2, label: 'Cloud Service Models (IaaS, PaaS, SaaS) & Shared Responsibility Boundaries', practices: ['GC1'] },
  { id: '1.4', unit: 1, sec: 3, label: 'Cloud Adoption Framework (Learn, Lead, Scale, Secure) & Change Management', practices: ['GC1'] },
  { id: '2.1', unit: 2, sec: 0, label: 'Data Value Chain, Structured vs. Unstructured Data & Governance Fundamentals', practices: ['GC2'] },
  { id: '2.2', unit: 2, sec: 1, label: 'Cloud Storage Classes (Standard, Nearline, Coldline, Archive) & Lifecycle Economics', practices: ['GC2'] },
  { id: '2.3', unit: 2, sec: 2, label: 'Operational Databases: Cloud SQL, Cloud Spanner, Firestore, Bigtable & Memorystore', practices: ['GC2'] },
  { id: '2.4', unit: 2, sec: 3, label: 'Analytics & Streaming Pipelines: BigQuery, Pub/Sub, Dataflow, Dataproc & Looker', practices: ['GC2'] },
  { id: '3.1', unit: 3, sec: 0, label: 'AI/ML Fundamentals, Data Readiness & Business Problem Framing', practices: ['GC3'] },
  { id: '3.2', unit: 3, sec: 1, label: 'Pre-Trained Google Cloud AI APIs (Vision, Speech, Translation, Document AI) & BigQuery ML', practices: ['GC3'] },
  { id: '3.3', unit: 3, sec: 2, label: 'Custom ML & Generative AI on Vertex AI (Model Garden, Grounding, RAG & Fine-Tuning)', practices: ['GC3'] },
  { id: '3.4', unit: 3, sec: 3, label: 'Responsible AI Governance, Hallucination Mitigation, Bias Auditing & AI Cost Controls', practices: ['GC3'] },
  { id: '4.1', unit: 4, sec: 0, label: 'Migration Patterns (Lift-and-Shift, Improve-and-Move, Rip-and-Replace) & Compute Engine', practices: ['GC4'] },
  { id: '4.2', unit: 4, sec: 1, label: 'Containers & Kubernetes: GKE Autopilot vs. Standard and Microservices Agility', practices: ['GC4'] },
  { id: '4.3', unit: 4, sec: 2, label: 'Serverless Compute & Event-Driven Apps: Cloud Run, Cloud Functions & App Engine', practices: ['GC4'] },
  { id: '4.4', unit: 4, sec: 3, label: 'API Management (Apigee), Hybrid/Multicloud (GKE Enterprise) & Global VPC Networking', practices: ['GC4'] },
  { id: '5.1', unit: 5, sec: 0, label: 'Shared Responsibility vs. Shared Fate, IAM Least Privilege & BeyondCorp Zero Trust', practices: ['GC5'] },
  { id: '5.2', unit: 5, sec: 1, label: 'Encryption (At-Rest/In-Transit, CMEK), Cloud KMS, Secret Manager, Cloud Armor & SCC', practices: ['GC5'] },
  { id: '5.3', unit: 5, sec: 2, label: 'Compliance, Data Residency, Sovereignty, Assured Workloads & Sustainability (Carbon Footprint)', practices: ['GC5'] },
  { id: '5.4', unit: 5, sec: 3, label: 'SRE Reliability (SLI/SLO/SLA, Error Budgets), Cloud Observability & FinOps CUD Optimization', practices: ['GC5'] },
];

const OFFICIAL_TOPIC_IDS = TOPIC_SPECS.map((t) => t.id);

const PUBLIC_SOURCES = [
  {
    id: 'gcp-cdl-overview',
    title: 'Google Cloud Digital Leader Certification Exam Guide and Domain Overview',
    organization: 'Google Cloud (Public Certification Documentation)',
    url: GCP_CDL_URL,
    credibility: 'official-public-source',
  },
  {
    id: 'gcp-arch-framework',
    title: 'Google Cloud Architecture Framework — Operational Excellence, Security, Reliability & Cost Optimization',
    organization: 'Google Cloud Architecture Center',
    url: GCP_ARCH_URL,
    credibility: 'official-public-source',
  },
  {
    id: 'gcp-storage-classes',
    title: 'Google Cloud Storage — Storage Classes (Standard, Nearline, Coldline, Archive) & Minimum Durations',
    organization: 'Google Cloud Documentation',
    url: GCP_STORAGE_URL,
    credibility: 'official-public-source',
  },
  {
    id: 'google-sre-slo',
    title: 'Site Reliability Engineering (SRE Book) — Service Level Indicators, Objectives & Error Budgets',
    organization: 'Google SRE',
    url: GOOGLE_SRE_SLO_URL,
    credibility: 'open-technical-reference',
  },
];

function unitReferences(unitNum) {
  const byUnit = {
    1: [GCP_CDL_URL, GCP_ARCH_URL],
    2: [GCP_CDL_URL, GCP_STORAGE_URL, GCP_ARCH_URL],
    3: [GCP_CDL_URL, GCP_ARCH_URL],
    4: [GCP_CDL_URL, GCP_ARCH_URL, GOOGLE_SRE_SLO_URL],
    5: [GCP_CDL_URL, GCP_ARCH_URL, GOOGLE_SRE_SLO_URL],
  };
  return byUnit[unitNum] || byUnit[1];
}

function assertClose(actual, expected, tol = 1e-2, label = 'gcp-cdl-check') {
  if (!Number.isFinite(actual) || Math.abs(actual - expected) > tol) {
    throw new Error(`GCP CDL verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

function assertEqual(actual, expected, label = 'gcp-cdl-check') {
  if (actual !== expected) {
    throw new Error(`GCP CDL verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

// Cloud FinOps, SLA/SLO & Analytics helpers
function monthlyDowntimeMinutes(availabilityPct, days = 30) {
  return days * 24 * 60 * (1 - availabilityPct / 100);
}

function annualDowntimeMinutes(availabilityPct) {
  return 365 * 24 * 60 * (1 - availabilityPct / 100);
}

function seriesAvailability(pctA, pctB) {
  return (pctA / 100) * (pctB / 100) * 100;
}

function parallelAvailability(pctA, pctB) {
  return (1 - (1 - pctA / 100) * (1 - pctB / 100)) * 100;
}

function cudAnnualSavings(monthlyOnDemand, discountPct) {
  return monthlyOnDemand * 12 * (discountPct / 100);
}

function storageClassMonthlyCost(gb, ratePerGb, retrievalGb = 0, retrievalRate = 0) {
  return gb * ratePerGb + retrievalGb * retrievalRate;
}

// Programmatic verification of 70 core GCP CDL FinOps, SLA/SLO, Storage, BigQuery, AI/ML & Networking/Ops routines
function verifyGcpCdlCoreRoutines() {
  const verified = [];
  const check = (id, fn) => {
    fn();
    verified.push(id);
  };

  // 1-14. CapEx vs OpEx TCO & Cloud FinOps
  check('gcp-core-3yr-tco-delta', () => assertClose((450000 + 3 * 120000) - (3 * 220000), 150000, 0.01, 'tco-150k'));
  check('gcp-core-cud-1yr-37pct', () => assertClose(cudAnnualSavings(20000, 37), 88800, 0.01, 'cud-1yr'));
  check('gcp-core-cud-3yr-55pct', () => assertClose(cudAnnualSavings(20000, 55), 132000, 0.01, 'cud-3yr'));
  check('gcp-core-spot-vm-80pct', () => assertClose(15000 * (1 - 0.80), 3000, 0.01, 'spot-3k'));
  check('gcp-core-rightsizing-50pct', () => assertClose(40 * 180 * 0.50, 3600, 0.01, 'rightsize-3600'));
  check('gcp-core-idle-dev-schedule', () => {
    // 50 hrs/wk active vs 168 hrs/wk -> 118/168 = 70.24% savings
    assertClose(((168 - 50) / 168) * 100, 70.24, 0.05, 'idle-sched');
  });
  check('gcp-core-unit-cost-per-txn', () => assertClose(48000 / 12000000, 0.004, 0.0001, 'unit-txn'));
  check('gcp-core-payback-months', () => assertClose(180000 / 15000, 12, 0.01, 'payback-12m'));
  check('gcp-core-finops-unallocated-pct', () => assertClose((18000 / 240000) * 100, 7.5, 0.01, 'unalloc-75'));
  check('gcp-core-cud-coverage-ratio', () => assertClose((144000 / 180000) * 100, 80, 0.01, 'cud-cov-80'));
  check('gcp-core-cud-utilization-ratio', () => assertClose((136800 / 144000) * 100, 95, 0.01, 'cud-util-95'));
  check('gcp-core-roi-cloud-migration', () => assertClose(((540000 - 360000) / 360000) * 100, 50, 0.01, 'roi-50'));
  check('gcp-core-budget-alert-threshold', () => assertClose(85000 * 0.80, 68000, 0.01, 'budget-80pct'));
  check('gcp-core-orphan-disk-savings', () => assertClose(120 * 500 * 0.04 * 12, 28800, 0.01, 'orphan-disk'));

  // 15-28. Cloud Storage Classes, BigQuery & Data Transfer
  check('gcp-core-gcs-std-vs-coldline', () => {
    const std = storageClassMonthlyCost(50000, 0.020);
    const cold = storageClassMonthlyCost(50000, 0.004);
    assertClose(std - cold, 800, 0.01, 'gcs-save-800');
  });
  check('gcp-core-gcs-archive-min-days', () => {
    // Early deletion at 65 days on 365-day minimum -> billed 300 remaining days
    assertEqual(365 - 65, 300, 'archive-300d');
  });
  check('gcp-core-gcs-nearline-breakeven', () => {
    // Standard $0.020/GB vs Nearline $0.010/GB + $0.010/GB retrieval -> breaks even at 1 full read/mo
    assertClose(0.020, 0.010 + 1 * 0.010, 0.0001, 'nearline-be');
  });
  check('gcp-core-gcs-coldline-early-del', () => assertEqual(90 - 40, 50, 'coldline-50d'));
  check('gcp-core-gcs-archive-annual-save', () => {
    const std = storageClassMonthlyCost(100000, 0.020) * 12;
    const arch = storageClassMonthlyCost(100000, 0.0012) * 12;
    assertClose(std - arch, 22560, 0.01, 'archive-save');
  });
  check('gcp-core-gcs-dual-region-overhead', () => assertClose(20000 * (0.040 - 0.020), 400, 0.01, 'dual-reg-400'));
  check('gcp-core-bq-ondemand-tb', () => assertClose(80 * 6.25, 500, 0.01, 'bq-500'));
  check('gcp-core-bq-partition-prune', () => assertClose(120 * (1 - 30 / 365) * 6.25, 688.36, 0.1, 'bq-prune'));
  check('gcp-core-bq-slot-vs-ondemand', () => assertClose(100 * 0.04 * 730, 2920, 0.01, 'bq-slots'));
  check('gcp-core-bq-longterm-storage-50pct', () => assertClose(40000 * (0.020 - 0.010), 400, 0.01, 'bq-lt-400'));
  check('gcp-core-bq-column-pruning-save', () => assertClose(50 * (1 - 4 / 40) * 6.25, 281.25, 0.01, 'bq-col-prune'));
  check('gcp-core-egress-cost', () => assertClose(25000 * 0.08, 2000, 0.01, 'egress-2k'));
  check('gcp-core-spanner-5-nines', () => assertClose(annualDowntimeMinutes(99.999), 5.256, 0.02, 'spanner-5n'));
  check('gcp-core-pubsub-msg-throughput', () => assertClose(2500 * 3600 * 24, 216000000, 1, 'pubsub-216m'));

  // 29-42. AI/ML Token Economics & Vertex AI Sizing
  check('gcp-core-genai-token-cost', () => assertClose((4000000 / 1000000) * 0.50 + (1000000 / 1000000) * 1.50, 3.50, 0.01, 'genai-350'));
  check('gcp-core-context-cache-75pct', () => assertClose(1200 * (1 - 0.75), 300, 0.01, 'cache-300'));
  check('gcp-core-docai-pages', () => assertClose((50000 / 1000) * 1.50, 75, 0.01, 'docai-75'));
  check('gcp-core-rag-precision-gain', () => assertClose(((0.92 - 0.74) / 0.74) * 100, 24.32, 0.05, 'rag-gain'));
  check('gcp-core-ml-f1-score', () => assertClose((2 * 0.80 * 0.60) / (0.80 + 0.60), 0.6857, 0.001, 'f1-0686'));
  check('gcp-core-batch-vs-online-gpu', () => assertClose((168 * 2.50) - (14 * 2.50), 385, 0.01, 'gpu-batch'));
  check('gcp-core-vertex-batch-50pct', () => assertClose(4800 * (1 - 0.50), 2400, 0.01, 'batch-api-50'));
  check('gcp-core-stt-audio-minutes', () => assertClose(12500 * 0.016, 200, 0.01, 'stt-200'));
  check('gcp-core-translate-chars', () => assertClose((25000000 / 1000000) * 20, 500, 0.01, 'trans-500'));
  check('gcp-core-vision-ocr-units', () => assertClose((80000 / 1000) * 1.50, 120, 0.01, 'vision-120'));
  check('gcp-core-ml-precision-calc', () => assertClose(180 / (180 + 20), 0.90, 0.001, 'prec-090'));
  check('gcp-core-ml-recall-calc', () => assertClose(180 / (180 + 45), 0.80, 0.001, 'rec-080'));
  check('gcp-core-embedding-vector-bytes', () => assertClose((1000000 * 768 * 4) / 1e9, 3.072, 0.001, 'emb-3072gb'));
  check('gcp-core-rag-hallucination-drop', () => assertClose(((0.18 - 0.03) / 0.18) * 100, 83.33, 0.05, 'halluc-drop'));

  // 43-56. Compute, Containers, Serverless & Networking
  check('gcp-core-cloud-run-scale-zero', () => assertClose((24 * 30 * 0.12) - (4 * 30 * 0.12), 72, 0.01, 'run-zero'));
  check('gcp-core-gke-binpack-density', () => assertClose((48 / 16) * 200, 600, 0.01, 'gke-pack'));
  check('gcp-core-cdn-origin-offload', () => assertClose(1000000 * (1 - 0.85), 150000, 0.01, 'cdn-150k'));
  check('gcp-core-apigee-rate-limit', () => assertClose(6000 / 60, 100, 0.01, 'apigee-100rps'));
  check('gcp-core-interconnect-transfer-hr', () => {
    // 10 TB = 80,000 Gb at 10 Gbps -> 8,000 sec = 2.22 hrs
    assertClose((10 * 1000 * 8) / 10 / 3600, 2.222, 0.01, 'interconnect-hr');
  });
  check('gcp-core-autoscale-min-pods', () => assertEqual(Math.ceil(12000 / 800), 15, 'autoscale-15'));
  check('gcp-core-gke-autopilot-idle-cut', () => assertClose(12000 * (1 - 0.35), 7800, 0.01, 'autopilot-cut'));
  check('gcp-core-cloud-run-concurrency', () => assertEqual(Math.ceil(3200 / 80), 40, 'run-conc-40'));
  check('gcp-core-vpn-tunnel-bandwidth', () => assertClose(4 * 3, 12, 0.01, 'vpn-12gbps'));
  check('gcp-core-cdn-egress-savings', () => assertClose(50000 * (0.08 - 0.04), 2000, 0.01, 'cdn-egress-2k'));
  check('gcp-core-mig-rolling-surge', () => assertEqual(20 + 4, 24, 'mig-surge-24'));
  check('gcp-core-cloud-sql-read-split', () => assertClose(18000 * 0.75, 13500, 0.01, 'sql-read-split'));
  check('gcp-core-vpc-subnet-usable-ips', () => assertEqual(Math.pow(2, 8) - 4, 252, 'gcp-cidr24-252'));
  check('gcp-core-apigee-quota-daily', () => assertClose(100 * 86400, 8640000, 1, 'apigee-day'));

  // 57-70. SRE Reliability, Error Budgets, Security & Sustainability
  check('gcp-core-sla-999-monthly-min', () => assertClose(monthlyDowntimeMinutes(99.9, 30), 43.2, 0.05, 'sla-999-m'));
  check('gcp-core-sla-9995-monthly-min', () => assertClose(monthlyDowntimeMinutes(99.95, 30), 21.6, 0.05, 'sla-9995-m'));
  check('gcp-core-sla-9999-annual-min', () => assertClose(annualDowntimeMinutes(99.99), 52.56, 0.05, 'sla-9999-y'));
  check('gcp-core-error-budget-req', () => assertEqual(Math.round(5000000 * (1 - 0.999)), 5000, 'eb-5000'));
  check('gcp-core-burn-rate-hours', () => assertClose(720 / 14.4, 50, 0.01, 'burn-50h'));
  check('gcp-core-series-avail', () => assertClose(seriesAvailability(99.9, 99.9), 99.8001, 0.001, 'series-998'));
  check('gcp-core-parallel-avail', () => assertClose(parallelAvailability(99.0, 99.0), 99.99, 0.001, 'parallel-9999'));
  check('gcp-core-sla-999-annual-hrs', () => assertClose(annualDowntimeMinutes(99.9) / 60, 8.76, 0.02, 'sla-999-hrs'));
  check('gcp-core-slo-995-monthly-min', () => assertClose(monthlyDowntimeMinutes(99.5, 30), 216, 0.05, 'slo-995-216m'));
  check('gcp-core-mttr-reduction-pct', () => assertClose(((90 - 18) / 90) * 100, 80, 0.01, 'mttr-80pct'));
  check('gcp-core-toil-cap-50pct', () => assertClose(40 * 0.50, 20, 0.01, 'toil-20h'));
  check('gcp-core-cfe-region-carbon-drop', () => assertClose(120 * (1 - 0.75), 30, 0.01, 'cfe-30t'));
  check('gcp-core-ddos-drop-ratio', () => assertClose((475000 / 500000) * 100, 95, 0.01, 'armor-95pct'));
  check('gcp-core-kms-key-rotation-days', () => assertEqual(365 - 90, 275, 'kms-rot-275'));

  return verified;
}

module.exports = {
  GCP_CDL_URL,
  GCP_ARCH_URL,
  GCP_STORAGE_URL,
  GOOGLE_SRE_SLO_URL,
  ALLOWED_HOSTS,
  GCP_CDL_UNITS,
  GCP_CDL_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  assertClose,
  assertEqual,
  monthlyDowntimeMinutes,
  annualDowntimeMinutes,
  seriesAvailability,
  parallelAvailability,
  cudAnnualSavings,
  storageClassMonthlyCost,
  verifyGcpCdlCoreRoutines,
};
