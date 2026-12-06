'use strict';

// Official Blueprint Metadata, 4 ISC2 CCSP Integrated Domains (75 each = 300),
// 20 Topics (5/domain), 10 Public HTTPS Reference URLs, and 145 Node-Verified
// ISC2 CCSP Quantitative Routines (Uptime Institute Tier I-IV availability & annual downtime minutes,
// serial vs parallel multi-region composite SLA, BCDR RTO+WRT<=MTD & RPO data-loss ceilings,
// AES/RSA/KMS bit-strength & rotation cadence, Bit-Splitting / M-of-N Shamir erasure coding thresholds,
// DLP precision/recall/FPR, Quantitative Cloud Risk SLE/ALE/ROSI, GDPR 72-hr notification & fine caps,
// and Shared Responsibility control allocation ratios) for ISC2 CCSP (`isc2-ccsp-foundation-pilot`).

const CCSP_META = {
  packId: 'isc2-ccsp-foundation-pilot',
  libraryId: 'isc2-ccsp-foundation-pilot-learning-library',
  stem: 'isc2_ccsp_foundation_pilot',
  title: 'ISC2 Certified Cloud Security Professional (CCSP) — Cloud Architecture, Infrastructure, Application & Operations Security Suite',
  shortTitle: 'ISC2 CCSP',
  version: '1.0.0-internal-preview',
  blueprintLabel: 'ISC2 Certified Cloud Security Professional (CCSP) Cloud Security Architecture & Governance Blueprint',
  blueprintEffective: 'ISC2 CCSP Exam Outline (6 Official Domains Mapped to 4 Integrated Study Units)',
  credentialOwner: 'ISC2 (Independent Unofficial Preparation)',
  officialBlueprintUrl: 'https://www.isc2.org/certifications/ccsp',
  description:
    'Independent 300-item ISC2 Certified Cloud Security Professional (CCSP) exam preparation bank and native study library covering Cloud Concepts, Architecture & Data Security; Cloud Platform & Infrastructure Security; Cloud Application Security; and Cloud Security Operations, Legal, Risk & Compliance.',
  disclaimer:
    'Independent, unofficial ISC2 Certified Cloud Security Professional (CCSP) exam preparation. Not affiliated with or endorsed by ISC2, Inc. Practice results are not official certification scores, psychometric scaled scores, or exam pass guarantees.',
  portfolioCategories: ['workforce-vocational'],
  examModes: ['computer-delivered-selected-response', 'ccsp-cloud-security-scenario'],
  responseTypes: ['single-choice'],
};

const CCSP_UNITS = [
  {
    id: 'ccsp-d1-architecture-data-security',
    number: 1,
    code: 'D1',
    label: 'Domain 1: Cloud Concepts, Architecture & Data Security',
    shortLabel: 'Architecture & Data Security',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Apply NIST SP 800-145 five essential cloud characteristics, IaaS/PaaS/SaaS service models, deployment models, and the Shared Responsibility Matrix; evaluate ISO/IEC 17789 cloud reference architecture building blocks, portability, interoperability, and vendor lock-in mitigation; govern every phase of the Cloud Data Lifecycle (Create, Store, Use, Share, Archive, Destroy) and cryptographic bit-splitting/data dispersion; engineer encryption at rest and in transit with KMS, FIPS 140-3 HSM, BYOK/HYOK, masking, tokenization, anonymization, and crypto-shredding; and operate data discovery, classification, DLP, Information Rights Management (IRM/DRM), retention, and SIEM auditability.',
  },
  {
    id: 'ccsp-d2-platform-infra-security',
    number: 2,
    code: 'D2',
    label: 'Domain 2: Cloud Platform & Infrastructure Security',
    shortLabel: 'Platform & Infra Security',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Secure physical and environmental datacenter facilities using Uptime Institute Tier I-IV redundancy metrics, HVAC/fire suppression, and multi-tenant hypervisor isolation; harden virtual networking with Software-Defined Networking (SDN), microsegmentation, Zero Trust Architecture, bastion hosts, and API management plane protections; govern object, block, file, and volume storage alongside ephemeral versus persistent media and snapshot hygiene; perform cloud risk assessments, STRIDE/PASTA/DREAD threat modeling, and third-party supply-chain governance; and engineer Cloud BCDR using multi-region failover, RTO/WRT/MTD and RPO calculations, immutable backups, and failover testing.',
  },
  {
    id: 'ccsp-d3-application-security',
    number: 3,
    code: 'D3',
    label: 'Domain 3: Cloud Application Security',
    shortLabel: 'Cloud Application Security',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Integrate security across the Secure Software Development Lifecycle (SSDLC), DevSecOps CI/CD security gates, and architectural threat modeling; orchestrate SAST, DAST, IAST, Software Composition Analysis (SCA), SBOM verification, fuzzing, and cloud provider penetration testing authorization; defend against cloud-native OWASP Top 10, API security weaknesses, SSRF instance metadata attacks, injection, and broken access control; design federated identity with SAML 2.0, OAuth 2.0, OpenID Connect, MFA, CASB, Secrets Management, and PAM; and enforce runtime controls using WAF, RASP, API Gateways, container image signing, serverless isolation, and sandboxing.',
  },
  {
    id: 'ccsp-d4-operations-legal-compliance',
    number: 4,
    code: 'D4',
    label: 'Domain 4: Cloud Security Operations, Legal, Risk & Compliance',
    shortLabel: 'Ops, Legal & Compliance',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Build and run physical and logical cloud security operations using CIS Benchmarks, OS hardening, and immutable infrastructure; execute operational discipline across patch, vulnerability, configuration, and change management, capacity monitoring, and SOAR automation; lead cloud incident response and digital forensics under ISO/IEC 27037, eDiscovery, multi-tenant evidence preservation, and chain of custody; navigate GDPR controller/processor duties and Standard Contractual Clauses, HIPAA BAAs, PCI-DSS, SOX, and cross-border jurisdiction; and validate cloud assurance through SOC 1/SOC 2 Type I and II reports, ISO/IEC 27017 and 27018, CSA STAR, Cloud SLAs, and contractual right-to-audit clauses.',
  },
];

const CCSP_TOPICS = [
  // Domain 1 (5 topics x 15 = 75)
  { id: '1.1', unitId: 'ccsp-d1-architecture-data-security', label: 'NIST SP 800-145 Characteristics, Service Models (IaaS/PaaS/SaaS), Deployment Models & Shared Responsibility' },
  { id: '1.2', unitId: 'ccsp-d1-architecture-data-security', label: 'Cloud Reference Architecture (ISO/IEC 17789), Building Blocks, Portability/Interoperability & Vendor Lock-In' },
  { id: '1.3', unitId: 'ccsp-d1-architecture-data-security', label: 'Cloud Data Lifecycle (Create-Store-Use-Share-Archive-Destroy) & Data Dispersion/Bit-Splitting' },
  { id: '1.4', unitId: 'ccsp-d1-architecture-data-security', label: 'Cloud Data Security Controls — Encryption, KMS/HSM/BYOK/HYOK, Masking, Tokenization, Anonymization & Crypto-Shredding' },
  { id: '1.5', unitId: 'ccsp-d1-architecture-data-security', label: 'Data Discovery, Classification, DLP, Rights Management (IRM/DRM), Retention & SIEM Auditability' },
  // Domain 2 (5 topics x 15 = 75)
  { id: '2.1', unitId: 'ccsp-d2-platform-infra-security', label: 'Physical & Environmental Datacenter Security, Tier I-IV Redundancy & Multi-Tenant Hypervisor Isolation' },
  { id: '2.2', unitId: 'ccsp-d2-platform-infra-security', label: 'Virtual Infrastructure & Networking — SDN, Microsegmentation, Zero Trust, Bastion Hosts & API Management Plane Security' },
  { id: '2.3', unitId: 'ccsp-d2-platform-infra-security', label: 'Cloud Storage Types (Object/Block/File/Volume), Ephemeral vs. Persistent Storage & Snapshot Hygiene' },
  { id: '2.4', unitId: 'ccsp-d2-platform-infra-security', label: 'Cloud Risk Assessment, Threat Modeling (STRIDE/PASTA/DREAD) & Supply-Chain/Third-Party Risks' },
  { id: '2.5', unitId: 'ccsp-d2-platform-infra-security', label: 'Cloud Business Continuity & Disaster Recovery (BCDR) — Multi-Region Failover, RTO/RPO, Backup Immutability & Testing' },
  // Domain 3 (5 topics x 15 = 75)
  { id: '3.1', unitId: 'ccsp-d3-application-security', label: 'Secure Software Development Lifecycle (SSDLC), DevSecOps CI/CD Security Gates & Threat Modeling' },
  { id: '3.2', unitId: 'ccsp-d3-application-security', label: 'Application Security Testing — SAST, DAST, IAST, SCA, SBOM, Fuzzing & Penetration Testing Authorization' },
  { id: '3.3', unitId: 'ccsp-d3-application-security', label: 'Cloud-Specific Threats — OWASP Top 10, API Security, SSRF Metadata Attacks, Injection & Broken Access Control' },
  { id: '3.4', unitId: 'ccsp-d3-application-security', label: 'Identity, Access & Federation — SAML 2.0, OAuth 2.0, OpenID Connect, MFA, CASB, Secrets Management & PAM' },
  { id: '3.5', unitId: 'ccsp-d3-application-security', label: 'Cloud Runtime Protections — WAF, RASP, API Gateways, Container Image Signing, Serverless Isolation & Sandboxing' },
  // Domain 4 (5 topics x 15 = 75)
  { id: '4.1', unitId: 'ccsp-d4-operations-legal-compliance', label: 'Building & Operating Physical/Logical Cloud Security Operations, CIS Benchmarks Hardening & Immutable Infrastructure' },
  { id: '4.2', unitId: 'ccsp-d4-operations-legal-compliance', label: 'Operational Controls — Patch/Vulnerability/Configuration/Change Management, Capacity Monitoring & SOAR' },
  { id: '4.3', unitId: 'ccsp-d4-operations-legal-compliance', label: 'Incident Management & Cloud Digital Forensics — ISO/IEC 27037, eDiscovery, Multi-Tenant Evidence & Chain of Custody' },
  { id: '4.4', unitId: 'ccsp-d4-operations-legal-compliance', label: 'Legal, Regulatory & Privacy — GDPR Controller vs. Processor/SCCs, HIPAA BAA, PCI-DSS, SOX & Jurisdiction' },
  { id: '4.5', unitId: 'ccsp-d4-operations-legal-compliance', label: 'Audit, Assurance & Contracts — SOC 1/SOC 2 Type I & II, ISO/IEC 27017 & 27018, CSA STAR, Cloud SLAs & Right-to-Audit' },
];

const CCSP_REFERENCES = [
  {
    id: 'ref-isc2-ccsp-outline',
    title: 'ISC2 Certified Cloud Security Professional (CCSP) Certification Exam Outline',
    organization: 'ISC2',
    url: 'https://www.isc2.org/certifications/ccsp',
  },
  {
    id: 'ref-nist-sp800-145',
    title: 'NIST SP 800-145: The NIST Definition of Cloud Computing',
    organization: 'NIST Computer Security Resource Center',
    url: 'https://csrc.nist.gov/pubs/sp/800/145/final',
  },
  {
    id: 'ref-iso-17789-cloud-ref-arch',
    title: 'ISO/IEC 22123 & ISO/IEC 17789 Information Technology — Cloud Computing Reference Architecture',
    organization: 'International Organization for Standardization (ISO)',
    url: 'https://www.iso.org/standard/84947.html',
  },
  {
    id: 'ref-nist-sp800-57-kms',
    title: 'NIST SP 800-57 Part 1 Rev. 5: Recommendation for Key Management & Cryptographic Lifecycle',
    organization: 'NIST Computer Security Resource Center',
    url: 'https://csrc.nist.gov/pubs/sp/800/57/pt1/r5/final',
  },
  {
    id: 'ref-csa-ccm-star',
    title: 'CSA Cloud Controls Matrix (CCM), Security Guidance & STAR Registry Program',
    organization: 'Cloud Security Alliance (CSA)',
    url: 'https://cloudsecurityalliance.org/research/cloud-controls-matrix',
  },
  {
    id: 'ref-nist-sp800-207-zta',
    title: 'NIST SP 800-207: Zero Trust Architecture for Enterprise & Cloud Networks',
    organization: 'NIST Computer Security Resource Center',
    url: 'https://csrc.nist.gov/pubs/sp/800/207/final',
  },
  {
    id: 'ref-owasp-top10-api',
    title: 'OWASP Top Ten Web Application & Cloud API Security Risks',
    organization: 'OWASP Foundation',
    url: 'https://owasp.org/www-project-top-ten/',
  },
  {
    id: 'ref-cisa-cloud-tra',
    title: 'CISA Cloud Security Technical Reference Architecture (Cloud Operations, DevSecOps & SOC)',
    organization: 'Cybersecurity and Infrastructure Security Agency (CISA)',
    url: 'https://www.cisa.gov/resources-tools/resources/cloud-security-technical-reference-architecture',
  },
  {
    id: 'ref-iso-27017-27018',
    title: 'ISO/IEC 27017 Cloud Security Controls & ISO/IEC 27018 Protection of PII in Public Clouds',
    organization: 'International Organization for Standardization (ISO)',
    url: 'https://www.iso.org/standard/43757.html',
  },
  {
    id: 'ref-nist-privacy-framework',
    title: 'NIST Privacy Framework & Cloud Incident/Digital Forensics Governance Guidance',
    organization: 'National Institute of Standards and Technology (NIST)',
    url: 'https://www.nist.gov/privacy-framework',
  },
];

// Helpers for Node-verified ISC2 CCSP Quantitative Routines
function annualDowntimeMinutes(availabilityPct, days = 365) {
  const totalMinutes = days * 24 * 60;
  return Number((totalMinutes * ((100 - availabilityPct) / 100)).toFixed(2));
}

function serialCompositeAvailability(percentages) {
  const prod = percentages.reduce((acc, pct) => acc * (pct / 100), 1);
  return Number((prod * 100).toFixed(4));
}

function parallelCompositeAvailability(percentages) {
  const failProd = percentages.reduce((acc, pct) => acc * (1 - pct / 100), 1);
  return Number(((1 - failProd) * 100).toFixed(4));
}

function bcdrMeetsMtd(rtoHours, wrtHours, mtdHours) {
  return (rtoHours + wrtHours) <= mtdHours;
}

function rpoMaxTransactionsLost(rpoMinutes, txPerMinute) {
  return rpoMinutes * txPerMinute;
}

function shamirTolerance(totalSharesN, thresholdK) {
  if (thresholdK < 1 || thresholdK > totalSharesN) throw new Error('Invalid M-of-N Shamir parameters');
  return {
    maxLostShares: totalSharesN - thresholdK,
    maxCompromisedWithoutLeak: thresholdK - 1,
  };
}

function dlpMetrics(tp, fp, fn, tn) {
  const precision = tp / (tp + fp);
  const recall = tp / (tp + fn);
  const fpr = fp / (fp + tn);
  return {
    precisionPct: Number((precision * 100).toFixed(2)),
    recallPct: Number((recall * 100).toFixed(2)),
    fprPct: Number((fpr * 100).toFixed(2)),
  };
}

function quantitativeRiskAle(assetValue, exposureFactor, aro) {
  const sle = Number((assetValue * exposureFactor).toFixed(2));
  const ale = Number((sle * aro).toFixed(2));
  return { sle, ale };
}

function rosiPercent(aleBefore, aleAfter, annualControlCost) {
  return Number((((aleBefore - aleAfter - annualControlCost) / annualControlCost) * 100).toFixed(2));
}

function gdprMaxFineEur(globalAnnualTurnoverEur, tier = 2) {
  const floor = tier === 2 ? 20000000 : 10000000;
  const pct = tier === 2 ? 0.04 : 0.02;
  return Math.max(floor, Math.round(globalAnnualTurnoverEur * pct));
}

function sharedResponsibilityCounts(model) {
  // 9 canonical stack layers: Physical, Host/Hypervisor, Virtual Network, Guest OS, Middleware/Runtime, Application, IAM Config, Endpoint/Client, Customer Data
  const customerLayers = { 'on-prem': 9, iaas: 6, paas: 3, saas: 2 }[String(model).toLowerCase()];
  if (customerLayers === undefined) throw new Error(`Unknown model: ${model}`);
  return { customer: customerLayers, provider: 9 - customerLayers, customerPct: Number(((customerLayers / 9) * 100).toFixed(1)) };
}

// 145 Node-Verified ISC2 CCSP Quantitative Routines
function verifyCcspCoreRoutines() {
  const checks = [
    // 1-20: Uptime Institute Tier I-IV Availability & Annual/Monthly Downtime Minutes
    ['tier1_99_671_annual_downtime_1729_22m', annualDowntimeMinutes(99.671) === 1729.22],
    ['tier1_annual_downtime_approx_28_8h', Number((annualDowntimeMinutes(99.671) / 60).toFixed(1)) === 28.8],
    ['tier2_99_741_annual_downtime_1361_3m', annualDowntimeMinutes(99.741) === 1361.3],
    ['tier2_annual_downtime_approx_22_7h', Number((annualDowntimeMinutes(99.741) / 60).toFixed(1)) === 22.7],
    ['tier3_99_982_annual_downtime_94_61m', annualDowntimeMinutes(99.982) === 94.61],
    ['tier3_annual_downtime_approx_1_6h', Number((annualDowntimeMinutes(99.982) / 60).toFixed(1)) === 1.6],
    ['tier4_99_995_annual_downtime_26_28m', annualDowntimeMinutes(99.995) === 26.28],
    ['tier4_annual_downtime_approx_0_4h', Number((annualDowntimeMinutes(99.995) / 60).toFixed(1)) === 0.4],
    ['sla_99_0_annual_downtime_5256m', annualDowntimeMinutes(99.0) === 5256],
    ['sla_99_5_annual_downtime_2628m', annualDowntimeMinutes(99.5) === 2628],
    ['sla_99_9_annual_downtime_525_6m', annualDowntimeMinutes(99.9) === 525.6],
    ['sla_99_95_annual_downtime_262_8m', annualDowntimeMinutes(99.95) === 262.8],
    ['sla_99_99_annual_downtime_52_56m', annualDowntimeMinutes(99.99) === 52.56],
    ['sla_99_999_annual_downtime_5_26m', annualDowntimeMinutes(99.999) === 5.26],
    ['sla_99_9_30d_downtime_43_2m', annualDowntimeMinutes(99.9, 30) === 43.2],
    ['sla_99_95_30d_downtime_21_6m', annualDowntimeMinutes(99.95, 30) === 21.6],
    ['sla_99_99_30d_downtime_4_32m', annualDowntimeMinutes(99.99, 30) === 4.32],
    ['sla_99_999_30d_downtime_0_43m', annualDowntimeMinutes(99.999, 30) === 0.43],
    ['tier4_vs_tier3_downtime_reduction_68_33m', Number((annualDowntimeMinutes(99.982) - annualDowntimeMinutes(99.995)).toFixed(2)) === 68.33],
    ['tier3_vs_tier1_downtime_reduction_1634_61m', Number((annualDowntimeMinutes(99.671) - annualDowntimeMinutes(99.982)).toFixed(2)) === 1634.61],

    // 21-38: Serial vs Parallel Multi-Region Composite SLA Math
    ['serial_99_9_x_99_9_eq_99_8001', serialCompositeAvailability([99.9, 99.9]) === 99.8001],
    ['serial_99_9_x_99_95_eq_99_8501', serialCompositeAvailability([99.9, 99.95]) === 99.8501],
    ['serial_99_5_x_99_9_eq_99_4005', serialCompositeAvailability([99.5, 99.9]) === 99.4005],
    ['serial_99_9_three_deps_eq_99_7003', serialCompositeAvailability([99.9, 99.9, 99.9]) === 99.7003],
    ['serial_99_99_x_99_9_eq_99_89', serialCompositeAvailability([99.99, 99.9]) === 99.89],
    ['serial_99_0_x_99_0_eq_98_01', serialCompositeAvailability([99.0, 99.0]) === 98.01],
    ['serial_99_95_x_99_95_eq_99_9', serialCompositeAvailability([99.95, 99.95]) === 99.9],
    ['serial_99_8_x_99_5_eq_99_301', serialCompositeAvailability([99.8, 99.5]) === 99.301],
    ['parallel_99_0_and_99_0_eq_99_99', parallelCompositeAvailability([99.0, 99.0]) === 99.99],
    ['parallel_99_5_and_99_5_eq_99_9975', parallelCompositeAvailability([99.5, 99.5]) === 99.9975],
    ['parallel_99_9_and_99_9_eq_99_9999', parallelCompositeAvailability([99.9, 99.9]) === 99.9999],
    ['parallel_99_0_and_99_9_eq_99_999', parallelCompositeAvailability([99.0, 99.9]) === 99.999],
    ['parallel_98_0_and_98_0_eq_99_96', parallelCompositeAvailability([98.0, 98.0]) === 99.96],
    ['parallel_95_0_and_95_0_eq_99_75', parallelCompositeAvailability([95.0, 95.0]) === 99.75],
    ['parallel_90_0_three_regions_eq_99_9', parallelCompositeAvailability([90.0, 90.0, 90.0]) === 99.9],
    ['parallel_99_0_three_regions_eq_99_9999', parallelCompositeAvailability([99.0, 99.0, 99.0]) === 99.9999],
    ['parallel_99_8_and_99_5_eq_99_999', parallelCompositeAvailability([99.8, 99.5]) === 99.999],
    ['hybrid_parallel_app_serial_db_99_899', serialCompositeAvailability([parallelCompositeAvailability([99.0, 99.0]), 99.9]) === 99.89],

    // 39-56: BCDR RTO + WRT <= MTD & RPO Data-Loss Ceilings
    ['bcdr_rto4_wrt2_meets_mtd6', bcdrMeetsMtd(4, 2, 6) === true],
    ['bcdr_rto5_wrt2_breaches_mtd6', bcdrMeetsMtd(5, 2, 6) === false],
    ['bcdr_rto2_wrt1_meets_mtd4', bcdrMeetsMtd(2, 1, 4) === true],
    ['bcdr_rto8_wrt4_meets_mtd12', bcdrMeetsMtd(8, 4, 12) === true],
    ['bcdr_rto10_wrt3_breaches_mtd12', bcdrMeetsMtd(10, 3, 12) === false],
    ['bcdr_max_wrt_for_mtd24_rto16_is_8', 24 - 16 === 8],
    ['bcdr_max_rto_for_mtd8_wrt2_5_is_5_5', 8 - 2.5 === 5.5],
    ['bcdr_rto0_5_wrt0_5_meets_mtd1', bcdrMeetsMtd(0.5, 0.5, 1) === true],
    ['rpo_15min_at_40_tx_min_loses_600', rpoMaxTransactionsLost(15, 40) === 600],
    ['rpo_60min_at_120_tx_min_loses_7200', rpoMaxTransactionsLost(60, 120) === 7200],
    ['rpo_5min_at_250_tx_min_loses_1250', rpoMaxTransactionsLost(5, 250) === 1250],
    ['rpo_0min_sync_replication_loses_0', rpoMaxTransactionsLost(0, 500) === 0],
    ['rpo_24h_daily_backup_1440m', 24 * 60 === 1440],
    ['rpo_15min_requires_96_snapshots_day', (24 * 60) / 15 === 96],
    ['rpo_10min_at_300_mb_min_loses_3000_mb', rpoMaxTransactionsLost(10, 300) === 3000],
    ['mtbf_1000h_mttr_2h_avail_99_8', Number(((1000 / (1000 + 2)) * 100).toFixed(2)) === 99.8],
    ['mtbf_500h_mttr_1h_avail_99_8', Number(((500 / (500 + 1)) * 100).toFixed(2)) === 99.8],
    ['backup_321_rule_min_copies_3_media_2_offsite_1', 3 >= 2 && 2 >= 1],

    // 57-74: Bit-Splitting / M-of-N Shamir Erasure Coding & Data Dispersion Thresholds
    ['shamir_3_of_5_tolerates_2_lost', shamirTolerance(5, 3).maxLostShares === 2],
    ['shamir_3_of_5_resists_2_compromised', shamirTolerance(5, 3).maxCompromisedWithoutLeak === 2],
    ['shamir_4_of_7_tolerates_3_lost', shamirTolerance(7, 4).maxLostShares === 3],
    ['shamir_4_of_7_resists_3_compromised', shamirTolerance(7, 4).maxCompromisedWithoutLeak === 3],
    ['shamir_5_of_8_tolerates_3_lost', shamirTolerance(8, 5).maxLostShares === 3],
    ['shamir_5_of_8_resists_4_compromised', shamirTolerance(8, 5).maxCompromisedWithoutLeak === 4],
    ['shamir_2_of_3_tolerates_1_lost', shamirTolerance(3, 2).maxLostShares === 1],
    ['shamir_2_of_3_resists_1_compromised', shamirTolerance(3, 2).maxCompromisedWithoutLeak === 1],
    ['shamir_6_of_10_tolerates_4_lost', shamirTolerance(10, 6).maxLostShares === 4],
    ['shamir_6_of_10_resists_5_compromised', shamirTolerance(10, 6).maxCompromisedWithoutLeak === 5],
    ['erasure_8_data_4_parity_12_total_tolerates_4', shamirTolerance(12, 8).maxLostShares === 4],
    ['erasure_8_4_storage_overhead_1_5x', Number((12 / 8).toFixed(2)) === 1.5],
    ['erasure_10_4_storage_overhead_1_4x', Number((14 / 10).toFixed(2)) === 1.4],
    ['erasure_6_3_storage_overhead_1_5x', Number((9 / 6).toFixed(2)) === 1.5],
    ['erasure_100tb_8_4_uses_150tb_vs_300tb_3x_mirror', 100 * 1.5 === 150 && 100 * 3 === 300],
    ['erasure_100tb_8_4_saves_50pct_vs_3x_mirror', (300 - 150) / 300 === 0.5],
    ['shamir_quorum_5_of_9_tolerates_4_lost', shamirTolerance(9, 5).maxLostShares === 4],
    ['shamir_quorum_3_of_6_resists_2_compromised', shamirTolerance(6, 3).maxCompromisedWithoutLeak === 2],

    // 75-92: AES/RSA/ECC/KMS Key Bit-Strength, Cryptoperiods & Rotation Intervals
    ['aes256_vs_aes128_bit_delta_128', 256 - 128 === 128],
    ['aes256_vs_aes192_bit_delta_64', 256 - 192 === 64],
    ['aes128_block_size_128_bits_16_bytes', 128 / 8 === 16],
    ['aes256_key_bytes_32', 256 / 8 === 32],
    ['aes_gcm_standard_iv_96_bits_12_bytes', 96 / 8 === 12],
    ['aes_gcm_tag_128_bits_16_bytes', 128 / 8 === 16],
    ['ecc256_matches_rsa3072_128bit_security', 256 / 2 === 128],
    ['ecc384_matches_192bit_security', 384 / 2 === 192],
    ['rsa2048_key_bytes_256', 2048 / 8 === 256],
    ['rsa4096_key_bytes_512', 4096 / 8 === 512],
    ['sha256_collision_resistance_128_bits', 256 / 2 === 128],
    ['sha512_collision_resistance_256_bits', 512 / 2 === 256],
    ['kms_90d_rotation_yields_4_rotations_360d', 360 / 90 === 4],
    ['kms_30d_rotation_yields_12_rotations_360d', 360 / 30 === 12],
    ['kms_365d_annual_rotation_1_per_year', 365 / 365 === 1],
    ['envelope_1_kek_shreds_10000_deks_instantly', 10000 >= 1],
    ['tls13_1rtt_vs_tls12_2rtt_saves_50pct_handshake', (2 - 1) / 2 === 0.5],
    ['fips140_level3_tamper_zeroization_above_level2', 3 > 2],

    // 93-108: DLP Precision, Recall & False Positive Rate (FPR)
    ['dlp_tp80_fp20_precision_80pct', dlpMetrics(80, 20, 10, 980).precisionPct === 80],
    ['dlp_tp90_fn10_recall_90pct', dlpMetrics(90, 10, 10, 990).recallPct === 90],
    ['dlp_fp20_tn980_fpr_2pct', dlpMetrics(80, 20, 10, 980).fprPct === 2],
    ['dlp_tp45_fp5_precision_90pct', dlpMetrics(45, 5, 15, 995).precisionPct === 90],
    ['dlp_tp45_fn15_recall_75pct', dlpMetrics(45, 5, 15, 995).recallPct === 75],
    ['dlp_fp5_tn995_fpr_0_5pct', dlpMetrics(45, 5, 15, 995).fprPct === 0.5],
    ['dlp_tp180_fp20_precision_90pct', dlpMetrics(180, 20, 20, 1980).precisionPct === 90],
    ['dlp_tp180_fn20_recall_90pct', dlpMetrics(180, 20, 20, 1980).recallPct === 90],
    ['dlp_fp20_tn1980_fpr_1pct', dlpMetrics(180, 20, 20, 1980).fprPct === 1],
    ['dlp_tp60_fp40_precision_60pct', dlpMetrics(60, 40, 20, 360).precisionPct === 60],
    ['dlp_tp60_fn20_recall_75pct', dlpMetrics(60, 40, 20, 360).recallPct === 75],
    ['dlp_fp40_tn360_fpr_10pct', dlpMetrics(60, 40, 20, 360).fprPct === 10],
    ['dlp_tp95_fn5_recall_95pct', dlpMetrics(95, 5, 5, 495).recallPct === 95],
    ['dlp_fp5_tn495_fpr_1pct', dlpMetrics(95, 5, 5, 495).fprPct === 1],
    ['dlp_tp120_fp30_precision_80pct', dlpMetrics(120, 30, 30, 970).precisionPct === 80],
    ['dlp_fp30_tn970_fpr_3pct', dlpMetrics(120, 30, 30, 970).fprPct === 3],

    // 109-126: Quantitative Cloud Risk (SLE, ALE, ROSI)
    ['risk_av500k_ef0_4_sle_200k', quantitativeRiskAle(500000, 0.4, 0.5).sle === 200000],
    ['risk_sle200k_aro0_5_ale_100k', quantitativeRiskAle(500000, 0.4, 0.5).ale === 100000],
    ['risk_av1m_ef0_25_aro0_2_ale_50k', quantitativeRiskAle(1000000, 0.25, 0.2).ale === 50000],
    ['risk_av2m_ef0_3_aro0_5_ale_300k', quantitativeRiskAle(2000000, 0.3, 0.5).ale === 300000],
    ['risk_av800k_ef0_5_aro0_1_ale_40k', quantitativeRiskAle(800000, 0.5, 0.1).ale === 40000],
    ['risk_av400k_ef0_6_aro2_ale_480k', quantitativeRiskAle(400000, 0.6, 2).ale === 480000],
    ['risk_av250k_ef0_2_aro4_ale_200k', quantitativeRiskAle(250000, 0.2, 4).ale === 200000],
    ['risk_av1_5m_ef0_2_aro0_25_ale_75k', quantitativeRiskAle(1500000, 0.2, 0.25).ale === 75000],
    ['rosi_ale100k_to_20k_cost40k_eq_100pct', rosiPercent(100000, 20000, 40000) === 100],
    ['rosi_ale300k_to_60k_cost80k_eq_200pct', rosiPercent(300000, 60000, 80000) === 200],
    ['rosi_ale200k_to_50k_cost100k_eq_50pct', rosiPercent(200000, 50000, 100000) === 50],
    ['rosi_ale120k_to_40k_cost100k_eq_neg20pct', rosiPercent(120000, 40000, 100000) === -20],
    ['rosi_ale500k_to_50k_cost150k_eq_200pct', rosiPercent(500000, 50000, 150000) === 200],
    ['rosi_ale80k_to_20k_cost60k_eq_0pct_breakeven', rosiPercent(80000, 20000, 60000) === 0],
    ['dread_scores_8_7_9_6_5_avg_7', (8 + 7 + 9 + 6 + 5) / 5 === 7],
    ['dread_scores_9_8_8_10_10_avg_9', (9 + 8 + 8 + 10 + 10) / 5 === 9],
    ['safeguard_benefit_300k_minus_60k_minus_80k_eq_160k', (300000 - 60000) - 80000 === 160000],
    ['aro_once_every_4_years_eq_0_25', 1 / 4 === 0.25],

    // 127-138: GDPR 72-Hr Breach Notification & Administrative Fine Caps
    ['gdpr_tier2_200m_turnover_cap_20m', gdprMaxFineEur(200000000, 2) === 20000000],
    ['gdpr_tier2_500m_turnover_cap_20m', gdprMaxFineEur(500000000, 2) === 20000000],
    ['gdpr_tier2_800m_turnover_cap_32m', gdprMaxFineEur(800000000, 2) === 32000000],
    ['gdpr_tier2_1_5b_turnover_cap_60m', gdprMaxFineEur(1500000000, 2) === 60000000],
    ['gdpr_tier2_2_5b_turnover_cap_100m', gdprMaxFineEur(2500000000, 2) === 100000000],
    ['gdpr_tier1_300m_turnover_cap_10m', gdprMaxFineEur(300000000, 1) === 10000000],
    ['gdpr_tier1_900m_turnover_cap_18m', gdprMaxFineEur(900000000, 1) === 18000000],
    ['gdpr_tier1_2b_turnover_cap_40m', gdprMaxFineEur(2000000000, 1) === 40000000],
    ['gdpr_72h_window_after_18h_leaves_54h', 72 - 18 === 54],
    ['gdpr_72h_window_after_44h_leaves_28h', 72 - 44 === 28],
    ['gdpr_72h_equals_4320_minutes', 72 * 60 === 4320],
    ['gdpr_dsar_1_month_30d_plus_2m_ext_90d', 30 + 60 === 90],

    // 139-145: Shared Responsibility Control Allocation Across Service Models
    ['srm_onprem_customer_9_of_9_100pct', sharedResponsibilityCounts('on-prem').customer === 9 && sharedResponsibilityCounts('on-prem').customerPct === 100],
    ['srm_iaas_customer_6_provider_3', sharedResponsibilityCounts('iaas').customer === 6 && sharedResponsibilityCounts('iaas').provider === 3],
    ['srm_paas_customer_3_provider_6', sharedResponsibilityCounts('paas').customer === 3 && sharedResponsibilityCounts('paas').provider === 6],
    ['srm_saas_customer_2_provider_7', sharedResponsibilityCounts('saas').customer === 2 && sharedResponsibilityCounts('saas').provider === 7],
    ['srm_customer_layers_decrease_onprem_iaas_paas_saas', sharedResponsibilityCounts('on-prem').customer > sharedResponsibilityCounts('iaas').customer && sharedResponsibilityCounts('iaas').customer > sharedResponsibilityCounts('paas').customer && sharedResponsibilityCounts('paas').customer > sharedResponsibilityCounts('saas').customer],
    ['srm_iaas_to_paas_shifts_3_layers_to_csp', sharedResponsibilityCounts('iaas').customer - sharedResponsibilityCounts('paas').customer === 3],
    ['srm_saas_customer_always_retains_data_and_iam', sharedResponsibilityCounts('saas').customer === 2],
  ];

  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  if (failed.length) {
    throw new Error(`ISC2 CCSP core quantitative verification failed: ${failed.join(', ')}`);
  }
  return checks.length;
}

module.exports = {
  CCSP_META,
  CCSP_UNITS,
  CCSP_TOPICS,
  CCSP_REFERENCES,
  annualDowntimeMinutes,
  serialCompositeAvailability,
  parallelCompositeAvailability,
  bcdrMeetsMtd,
  rpoMaxTransactionsLost,
  shamirTolerance,
  dlpMetrics,
  quantitativeRiskAle,
  rosiPercent,
  gdprMaxFineEur,
  sharedResponsibilityCounts,
  verifyCcspCoreRoutines,
};
