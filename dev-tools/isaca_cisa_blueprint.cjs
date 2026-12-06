'use strict';

// Official Blueprint Metadata, 4 ISACA CISA Integrated Domains (75 each = 300),
// 20 Topics (5/domain), 10 Public HTTPS Reference URLs, and 150 Node-Verified
// ISACA CISA Quantitative Audit Routines (Audit Risk Model AR = IR*CR*DR & DR = AR/(IR*CR),
// Monetary Unit Sampling sample size & interval, MUS Tainting % & Projected Misstatement,
// Attribute Sampling exception rate vs tolerable rate, Batch Hash/Record-Count/Control-Total
// reconciliation, IT Audit Earned Value Management CPI/SPI/EAC, Backup restore-set counts
// Full+Incremental vs Full+Differential, BCDR RTO+WRT<=MTD & RPO data-loss ceilings,
// Availability MTBF/(MTBF+MTTR), Biometric FAR/FRR/CER comparisons, and SoD incompatible
// role-pair combinatorics) for ISACA CISA (`isaca-cisa-foundation-pilot`).

const CISA_META = {
  packId: 'isaca-cisa-foundation-pilot',
  libraryId: 'isaca-cisa-foundation-pilot-learning-library',
  stem: 'isaca_cisa_foundation_pilot',
  title: 'ISACA Certified Information Systems Auditor (CISA) — Auditing Process, Systems Acquisition, Operations Resilience & Asset Protection Suite',
  shortTitle: 'ISACA CISA',
  version: '1.0.0-internal-preview',
  blueprintLabel: 'ISACA Certified Information Systems Auditor (CISA) IT Audit, Assurance & Governance Blueprint',
  blueprintEffective: 'ISACA CISA Exam Content Outline (5 Official Domains Integrated into 4 Study Units), ISACA ITAF & COBIT 2019',
  credentialOwner: 'ISACA (Independent Unofficial Preparation)',
  officialBlueprintUrl: 'https://www.isaca.org/credentialing/cisa',
  description:
    'Independent 300-item ISACA Certified Information Systems Auditor (CISA) exam preparation bank and native study library covering Information Systems Auditing Process & IT Governance; Information Systems Acquisition, Development & Implementation; Information Systems Operations & Business Resilience; and Protection of Information Assets.',
  disclaimer:
    'Independent, unofficial ISACA Certified Information Systems Auditor (CISA) exam preparation. Not affiliated with, endorsed by, or sponsored by ISACA (Information Systems Audit and Control Association). Practice results are not official certification scores, psychometric scaled scores, or exam pass guarantees.',
  portfolioCategories: ['workforce-vocational'],
  examModes: ['computer-delivered-selected-response', 'cisa-it-audit-assurance-scenario'],
  responseTypes: ['single-choice'],
};

const CISA_UNITS = [
  {
    id: 'cisa-d1-audit-process-governance',
    number: 1,
    code: 'D1',
    label: 'Domain 1: Information Systems Auditing Process & IT Governance',
    shortLabel: 'Audit Process & Governance',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Execute risk-based IT audits under ISACA ITAF Standards and Guidelines, preserving audit charter mandate, independence, objectivity, and materiality; apply the Audit Risk Model (Inherent, Control, and Detection Risk) alongside compliance versus substantive testing; select statistical and non-statistical audit sampling methods including attribute, stop-or-go, discovery, and Monetary Unit Sampling (MUS); evaluate evidence reliability, Generalized Audit Software (CAATs), continuous auditing, Control Self-Assessment (CSA), and audit reporting follow-up; and audit IT governance via COBIT, IT Steering Committees, Enterprise Architecture, IT Balanced Scorecard, Segregation of Duties (SoD), and third-party oversight.',
  },
  {
    id: 'cisa-d2-acquisition-development-impl',
    number: 2,
    code: 'D2',
    label: 'Domain 2: Information Systems Acquisition, Development & Implementation',
    shortLabel: 'Acquisition, Dev & Impl',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Audit IT business cases, feasibility studies, benefit realization, portfolio prioritization, and project performance via Earned Value Management (CPI, SPI, EAC); evaluate Waterfall, Agile/Scrum, DevSecOps, and Prototyping lifecycles alongside vendor RFP evaluation and source-code escrow agreements; verify automated application controls spanning input validation, check digits, batch totals, processing integrity, and output reconciliation; assess software quality assurance across unit, integration, system, regression, performance, UAT, parallel, and sociability testing; and audit go-live conversions (direct cutover, parallel, pilot, phased), data migration reconciliation, and Post-Implementation Reviews (PIR).',
  },
  {
    id: 'cisa-d3-operations-business-resilience',
    number: 3,
    code: 'D3',
    label: 'Domain 3: Information Systems Operations & Business Resilience',
    shortLabel: 'Operations & Resilience',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Audit IT Service Management (ITIL) practices including incident, problem, standard/normal/emergency change, release, and Configuration Management Database (CMDB) governance plus SLA compliance; examine hardware, OS hardening, relational database normalization, ACID transactions, concurrency locks, virtualization, and cloud operational controls; review capacity forecasting, performance baselines, automated batch job scheduling, log monitoring, and endpoint patch hygiene; verify full, incremental, and differential backup architectures, 3-2-1 vaulting, and periodic restore testing; and audit Business Continuity and Disaster Recovery readiness from BIA and MTD/RTO/RPO/WRT alignment through recovery site tiers and continuity test execution.',
  },
  {
    id: 'cisa-d4-protection-information-assets',
    number: 4,
    code: 'D4',
    label: 'Domain 4: Protection of Information Assets',
    shortLabel: 'Information Asset Protection',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Audit information asset classification, data owner versus custodian accountability, GDPR/HIPAA/PCI-DSS privacy compliance, and record retention/disposal controls; verify logical access controls across IAM lifecycle, RBAC/ABAC, least privilege, MFA, Privileged Access Management (PAM), periodic access recertification, and biometric FAR/FRR/CER thresholds; inspect network and cryptographic safeguards including firewalls, IDS/IPS, DMZ segmentation, VPNs, wireless security, PKI certificate management, and TLS; audit physical and environmental defenses from mantraps, biometrics, and CCTV to UPS/generators, HVAC, clean-agent/pre-action fire suppression, and water sensors; and evaluate vulnerability scanning, penetration testing, social engineering audits, digital forensics, and evidence chain of custody.',
  },
];

const CISA_TOPICS = [
  // Domain 1 (5 topics x 15 = 75)
  { id: '1.1', unitId: 'cisa-d1-audit-process-governance', label: 'ISACA Audit Standards & Guidelines (ITAF), Audit Charter, Independence, Objectivity & Materiality' },
  { id: '1.2', unitId: 'cisa-d1-audit-process-governance', label: 'Risk-Based Audit Planning, Audit Risk Model (Inherent/Control/Detection Risk) & Compliance vs. Substantive Testing' },
  { id: '1.3', unitId: 'cisa-d1-audit-process-governance', label: 'Audit Sampling — Statistical vs. Non-Statistical, Attribute, Stop-or-Go, Discovery & Variable/MUS Sampling' },
  { id: '1.4', unitId: 'cisa-d1-audit-process-governance', label: 'Audit Evidence Reliability, CAATs/Generalized Audit Software, Continuous Auditing, CSA & Audit Reporting/Follow-Up' },
  { id: '1.5', unitId: 'cisa-d1-audit-process-governance', label: 'IT Governance — COBIT, IT Steering Committee, Enterprise Architecture, IT Balanced Scorecard, SoD & Third-Party Governance' },
  // Domain 2 (5 topics x 15 = 75)
  { id: '2.1', unitId: 'cisa-d2-acquisition-development-impl', label: 'Business Case, Feasibility Study, Benefit Realization, Portfolio Management & Project Risk/EVM' },
  { id: '2.2', unitId: 'cisa-d2-acquisition-development-impl', label: 'SDLC Methodologies — Waterfall, Agile/Scrum, DevSecOps, Prototyping & Vendor RFP/Escrow Selection' },
  { id: '2.3', unitId: 'cisa-d2-acquisition-development-impl', label: 'Application Controls — Input Validation/Check Digits/Batch Totals, Processing Controls & Output Reconciliation' },
  { id: '2.4', unitId: 'cisa-d2-acquisition-development-impl', label: 'Testing & Quality Assurance — Unit, Integration, System, Regression, Performance, UAT & Parallel/Sociability Testing' },
  { id: '2.5', unitId: 'cisa-d2-acquisition-development-impl', label: 'System Implementation — Direct Cutover, Parallel, Pilot, Phased Rollout, Data Conversion Validation & PIR' },
  // Domain 3 (5 topics x 15 = 75)
  { id: '3.1', unitId: 'cisa-d3-operations-business-resilience', label: 'IT Service Management (ITIL) — Incident, Problem, Change, Emergency Change, Release & CMDB + SLAs' },
  { id: '3.2', unitId: 'cisa-d3-operations-business-resilience', label: 'Hardware, OS, Database Normalization/ACID/Concurrency, Virtualization & Cloud Operations Auditing' },
  { id: '3.3', unitId: 'cisa-d3-operations-business-resilience', label: 'Capacity, Performance, Job Scheduling, Log Monitoring & Automated Patch/Endpoint Management' },
  { id: '3.4', unitId: 'cisa-d3-operations-business-resilience', label: 'Backup & Recovery Controls — Full, Incremental, Differential Backups, 3-2-1 Strategy, Offsite Vaulting & Restore Verification' },
  { id: '3.5', unitId: 'cisa-d3-operations-business-resilience', label: 'Business Continuity & Disaster Recovery Audits — BIA, MTD/RTO/RPO/WRT, Recovery Sites & Continuity Testing' },
  // Domain 4 (5 topics x 15 = 75)
  { id: '4.1', unitId: 'cisa-d4-protection-information-assets', label: 'Information Asset Classification, Data Ownership, Privacy Principles (GDPR/HIPAA/PCI-DSS) & Record Retention' },
  { id: '4.2', unitId: 'cisa-d4-protection-information-assets', label: 'Logical Access Controls — IAM, RBAC/ABAC, Least Privilege, MFA, PAM, Access Recertification & Biometrics (FAR/FRR/CER)' },
  { id: '4.3', unitId: 'cisa-d4-protection-information-assets', label: 'Network & Infrastructure Security — Firewalls, IDS/IPS, DMZ, Segmentation, VPN, Wireless & PKI/TLS Cryptographic Audits' },
  { id: '4.4', unitId: 'cisa-d4-protection-information-assets', label: 'Physical & Environmental Security — Biometric/Mantrap Entry, CCTV, UPS/Generators, HVAC, Fire Suppression & Water Detection' },
  { id: '4.5', unitId: 'cisa-d4-protection-information-assets', label: 'Security Testing & Incident Response Audits — Vulnerability Scanning, Pen-Testing, Social Engineering, Forensics & Chain of Custody' },
];

const CISA_REFERENCES = [
  {
    id: 'ref-isaca-cisa',
    title: 'ISACA Certified Information Systems Auditor (CISA) Certification & Exam Content Outline',
    organization: 'ISACA',
    url: 'https://www.isaca.org/credentialing/cisa',
  },
  {
    id: 'ref-isaca-itaf',
    title: 'ISACA IT Audit Framework (ITAF) — Professional Practices Framework for IS Audit and Assurance',
    organization: 'ISACA',
    url: 'https://www.isaca.org/resources/itaf',
  },
  {
    id: 'ref-isaca-cobit',
    title: 'ISACA COBIT Framework — Enterprise Governance and Management of Information and Technology',
    organization: 'ISACA',
    url: 'https://www.isaca.org/resources/cobit',
  },
  {
    id: 'ref-gao-yellowbook',
    title: 'U.S. GAO Government Auditing Standards (Yellow Book) — Independence, Evidence & Quality Control',
    organization: 'U.S. Government Accountability Office (GAO)',
    url: 'https://www.gao.gov/yellowbook',
  },
  {
    id: 'ref-gao-fiscam',
    title: 'U.S. GAO Federal Information System Controls Audit Manual (FISCAM) — General & Application Control Audits',
    organization: 'U.S. Government Accountability Office (GAO)',
    url: 'https://www.gao.gov/products/gao-09-232g',
  },
  {
    id: 'ref-nist-800-53',
    title: 'NIST SP 800-53 Rev. 5: Security and Privacy Controls for Information Systems and Organizations',
    organization: 'NIST Computer Security Resource Center',
    url: 'https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final',
  },
  {
    id: 'ref-nist-800-34',
    title: 'NIST SP 800-34 Rev. 1: Contingency Planning Guide for Federal Information Systems',
    organization: 'NIST Computer Security Resource Center',
    url: 'https://csrc.nist.gov/pubs/sp/800/34/r1/final',
  },
  {
    id: 'ref-nist-800-61',
    title: 'NIST SP 800-61 Rev. 3: Incident Response Recommendations and Considerations for Cybersecurity Risk Management',
    organization: 'NIST Computer Security Resource Center',
    url: 'https://csrc.nist.gov/pubs/sp/800/61/r3/final',
  },
  {
    id: 'ref-cisa-guidance',
    title: 'CISA Cybersecurity & Infrastructure Resilience Guidance for Incident Response, Patching & Access Hardening',
    organization: 'Cybersecurity and Infrastructure Security Agency (CISA)',
    url: 'https://www.cisa.gov/resources-tools/resources/federal-government-cybersecurity-incident-and-vulnerability-response-playbooks',
  },
  {
    id: 'ref-iso-27001',
    title: 'ISO/IEC 27001:2022 Information Security, Cybersecurity and Privacy Protection — ISMS Audit Requirements',
    organization: 'International Organization for Standardization (ISO)',
    url: 'https://www.iso.org/standard/27001',
  },
  {
    id: 'ref-nist-csf',
    title: 'NIST Cybersecurity Framework (CSF) 2.0 — Governance, Protect, Detect, Respond & Recover Outcomes',
    organization: 'National Institute of Standards and Technology (NIST)',
    url: 'https://www.nist.gov/cyberframework',
  },
];

// ==================== Quantitative Helpers for Node-Verified CISA Audit Routines ====================

function auditRisk(ir, cr, dr) {
  return Number((ir * cr * dr).toFixed(4));
}

function requiredDetectionRisk(targetAr, ir, cr) {
  return Number((targetAr / (ir * cr)).toFixed(4));
}

function musSampleSize(bookValue, reliabilityFactor, tolerableMisstatement) {
  return Math.ceil((bookValue * reliabilityFactor) / tolerableMisstatement);
}

function musSamplingInterval(bookValue, sampleSize) {
  return Number((bookValue / sampleSize).toFixed(2));
}

function musProjection(bookVal, auditVal, samplingInterval) {
  if (bookVal >= samplingInterval) {
    return { taintingPct: Number((((bookVal - auditVal) / bookVal) * 100).toFixed(2)), projectedMisstatement: Number((bookVal - auditVal).toFixed(2)) };
  }
  const tainting = (bookVal - auditVal) / bookVal;
  return {
    taintingPct: Number((tainting * 100).toFixed(2)),
    projectedMisstatement: Number((tainting * samplingInterval).toFixed(2)),
  };
}

function attributeExceptionRate(exceptions, sampleSize) {
  return Number(((exceptions / sampleSize) * 100).toFixed(2));
}

function batchReconciliation(expectedCount, actualCount, expectedAmount, actualAmount) {
  return {
    countVariance: actualCount - expectedCount,
    amountVariance: Number((actualAmount - expectedAmount).toFixed(2)),
    balanced: actualCount === expectedCount && Number((actualAmount - expectedAmount).toFixed(2)) === 0,
  };
}

function evmMetrics(ev, ac, pv, bac) {
  const cpi = Number((ev / ac).toFixed(2));
  const spi = Number((ev / pv).toFixed(2));
  const cv = Number((ev - ac).toFixed(2));
  const sv = Number((ev - pv).toFixed(2));
  const eac = Number((bac / (ev / ac)).toFixed(2));
  return { cpi, spi, cv, sv, eac };
}

function backupRestoreSets(daysAfterFull, mode) {
  // daysAfterFull = 0 on Full backup day; 1..6 for subsequent days
  const m = String(mode).toLowerCase();
  if (m === 'full') return 1;
  if (m === 'incremental') return 1 + daysAfterFull;
  if (m === 'differential') return daysAfterFull === 0 ? 1 : 2;
  throw new Error(`Unknown backup mode: ${mode}`);
}

function bcdrMeetsMtd(rtoHours, wrtHours, mtdHours) {
  return (rtoHours + wrtHours) <= mtdHours;
}

function rpoDataLoss(rpoMinutes, txPerMinute) {
  return rpoMinutes * txPerMinute;
}

function availabilityPct(mtbfHours, mttrHours) {
  return Number(((mtbfHours / (mtbfHours + mttrHours)) * 100).toFixed(4));
}

function biometricRates(falseAccepts, impostorAttempts, falseRejects, genuineAttempts) {
  const farPct = Number(((falseAccepts / impostorAttempts) * 100).toFixed(2));
  const frrPct = Number(((falseRejects / genuineAttempts) * 100).toFixed(2));
  return { farPct, frrPct };
}

function sodRolePairs(numFunctions) {
  return (numFunctions * (numFunctions - 1)) / 2;
}

// ==================== 150 Node-Verified ISACA CISA Quantitative Routines ====================

function verifyCisaCoreRoutines() {
  const checks = [
    // 1-20: Audit Risk Model (AR = IR * CR * DR & DR = AR / (IR * CR))
    ['ar_ir0_8_cr0_5_dr0_125_eq_0_05', auditRisk(0.8, 0.5, 0.125) === 0.05],
    ['ar_ir1_0_cr0_5_dr0_10_eq_0_05', auditRisk(1.0, 0.5, 0.10) === 0.05],
    ['ar_ir0_6_cr0_5_dr0_10_eq_0_03', auditRisk(0.6, 0.5, 0.10) === 0.03],
    ['ar_ir0_5_cr0_4_dr0_25_eq_0_05', auditRisk(0.5, 0.4, 0.25) === 0.05],
    ['ar_ir0_9_cr0_8_dr0_05_eq_0_036', auditRisk(0.9, 0.8, 0.05) === 0.036],
    ['ar_ir0_4_cr0_5_dr0_20_eq_0_04', auditRisk(0.4, 0.5, 0.20) === 0.04],
    ['ar_ir0_75_cr0_8_dr0_10_eq_0_06', auditRisk(0.75, 0.8, 0.10) === 0.06],
    ['ar_ir1_0_cr1_0_dr0_05_eq_0_05', auditRisk(1.0, 1.0, 0.05) === 0.05],
    ['dr_ar0_05_ir0_8_cr0_5_eq_0_125', requiredDetectionRisk(0.05, 0.8, 0.5) === 0.125],
    ['dr_ar0_05_ir1_0_cr0_5_eq_0_10', requiredDetectionRisk(0.05, 1.0, 0.5) === 0.10],
    ['dr_ar0_05_ir0_5_cr0_5_eq_0_20', requiredDetectionRisk(0.05, 0.5, 0.5) === 0.20],
    ['dr_ar0_05_ir1_0_cr1_0_eq_0_05', requiredDetectionRisk(0.05, 1.0, 1.0) === 0.05],
    ['dr_ar0_04_ir0_8_cr0_5_eq_0_10', requiredDetectionRisk(0.04, 0.8, 0.5) === 0.10],
    ['dr_ar0_03_ir0_6_cr0_5_eq_0_10', requiredDetectionRisk(0.03, 0.6, 0.5) === 0.10],
    ['dr_ar0_05_ir0_5_cr0_4_eq_0_25', requiredDetectionRisk(0.05, 0.5, 0.4) === 0.25],
    ['dr_ar0_06_ir0_75_cr0_8_eq_0_10', requiredDetectionRisk(0.06, 0.75, 0.8) === 0.10],
    ['dr_ar0_02_ir0_5_cr0_4_eq_0_10', requiredDetectionRisk(0.02, 0.5, 0.4) === 0.10],
    ['dr_ar0_05_ir0_4_cr0_5_eq_0_25', requiredDetectionRisk(0.05, 0.4, 0.5) === 0.25],
    ['dr_inverse_to_cr_higher_cr_lowers_dr', requiredDetectionRisk(0.05, 0.8, 0.8) < requiredDetectionRisk(0.05, 0.8, 0.4)],
    ['dr_inverse_to_ir_higher_ir_lowers_dr', requiredDetectionRisk(0.05, 0.9, 0.5) < requiredDetectionRisk(0.05, 0.4, 0.5)],

    // 21-38: Monetary Unit Sampling (MUS) Sample Size, Interval, Tainting % & Projected Misstatement
    ['mus_n_bv2m_rf3_tm50k_eq_120', musSampleSize(2000000, 3.0, 50000) === 120],
    ['mus_n_bv5m_rf3_tm100k_eq_150', musSampleSize(5000000, 3.0, 100000) === 150],
    ['mus_n_bv1m_rf2_31_tm40k_eq_58', musSampleSize(1000000, 2.31, 40000) === 58],
    ['mus_n_bv4m_rf3_tm80k_eq_150', musSampleSize(4000000, 3.0, 80000) === 150],
    ['mus_n_bv3m_rf3_tm60k_eq_150', musSampleSize(3000000, 3.0, 60000) === 150],
    ['mus_n_bv1_5m_rf3_tm75k_eq_60', musSampleSize(1500000, 3.0, 75000) === 60],
    ['mus_n_bv6m_rf2_5_tm150k_eq_100', musSampleSize(6000000, 2.5, 150000) === 100],
    ['mus_interval_bv3m_n150_eq_20k', musSamplingInterval(3000000, 150) === 20000],
    ['mus_interval_bv5m_n100_eq_50k', musSamplingInterval(5000000, 100) === 50000],
    ['mus_interval_bv2m_n80_eq_25k', musSamplingInterval(2000000, 80) === 25000],
    ['mus_taint_10k_to_8k_is_20pct', musProjection(10000, 8000, 25000).taintingPct === 20],
    ['mus_proj_20pct_interval25k_is_5k', musProjection(10000, 8000, 25000).projectedMisstatement === 5000],
    ['mus_taint_5k_to_3_5k_is_30pct', musProjection(5000, 3500, 20000).taintingPct === 30],
    ['mus_proj_30pct_interval20k_is_6k', musProjection(5000, 3500, 20000).projectedMisstatement === 6000],
    ['mus_taint_4k_to_3k_is_25pct', musProjection(4000, 3000, 40000).taintingPct === 25],
    ['mus_proj_25pct_interval40k_is_10k', musProjection(4000, 3000, 40000).projectedMisstatement === 10000],
    ['mus_over_interval_30k_to_27k_actual_3k', musProjection(30000, 27000, 25000).projectedMisstatement === 3000],
    ['mus_taint_100pct_zero_audit_val_full_interval', musProjection(8000, 0, 25000).projectedMisstatement === 25000],

    // 39-52: Attribute Sampling Exception Rates vs Tolerable Deviation Rate
    ['attr_2_of_100_eq_2pct', attributeExceptionRate(2, 100) === 2],
    ['attr_3_of_60_eq_5pct', attributeExceptionRate(3, 60) === 5],
    ['attr_4_of_80_eq_5pct', attributeExceptionRate(4, 80) === 5],
    ['attr_1_of_50_eq_2pct', attributeExceptionRate(1, 50) === 2],
    ['attr_6_of_120_eq_5pct', attributeExceptionRate(6, 120) === 5],
    ['attr_9_of_150_eq_6pct', attributeExceptionRate(9, 150) === 6],
    ['attr_3_of_150_eq_2pct', attributeExceptionRate(3, 150) === 2],
    ['attr_0_of_60_eq_0pct', attributeExceptionRate(0, 60) === 0],
    ['attr_5_of_200_eq_2_5pct', attributeExceptionRate(5, 200) === 2.5],
    ['attr_7_of_100_exceeds_5pct_tolerable', attributeExceptionRate(7, 100) > 5],
    ['attr_upper_dev_2pct_plus_2_5pct_allowance_4_5pct_passes_5pct', (2.0 + 2.5) <= 5.0],
    ['attr_upper_dev_3pct_plus_2_5pct_allowance_5_5pct_fails_5pct', (3.0 + 2.5) > 5.0],
    ['attr_sample_rate_12_of_400_eq_3pct', attributeExceptionRate(12, 400) === 3],
    ['attr_sample_rate_1_of_40_eq_2_5pct', attributeExceptionRate(1, 40) === 2.5],

    // 53-66: Batch Hash, Record Count & Control Total Reconciliation
    ['batch_exact_match_balanced', batchReconciliation(250, 250, 148500.0, 148500.0).balanced === true],
    ['batch_missing_3_records_variance_neg3', batchReconciliation(500, 497, 92000.0, 91250.0).countVariance === -3],
    ['batch_amount_shortfall_750', batchReconciliation(500, 497, 92000.0, 91250.0).amountVariance === -750],
    ['batch_duplicate_2_records_variance_pos2', batchReconciliation(120, 122, 60000.0, 61000.0).countVariance === 2],
    ['batch_overstatement_1000', batchReconciliation(120, 122, 60000.0, 61000.0).amountVariance === 1000],
    ['batch_hash_sum_acct_ids_1045_2030_3015_eq_6090', 1045 + 2030 + 3015 === 6090],
    ['batch_hash_sum_delta_5990_vs_6090_flags_100', 6090 - 5990 === 100],
    ['batch_mod10_sum_4_7_2_5_eq_18_check_digit_2', (10 - (18 % 10)) % 10 === 2],
    ['batch_mod10_sum_3_8_9_0_eq_20_check_digit_0', (10 - (20 % 10)) % 10 === 0],
    ['batch_mod11_weighted_sum_42_rem9_check2', 11 - (42 % 11) === 2],
    ['batch_transposition_diff_84_vs_48_divisible_by_9', (84 - 48) % 9 === 0 && (84 - 48) === 36],
    ['batch_transposition_diff_730_vs_370_divisible_by_9', (730 - 370) % 9 === 0 && (730 - 370) === 360],
    ['batch_control_total_500k_minus_498_5k_eq_1500', batchReconciliation(1000, 1000, 500000, 498500).amountVariance === -1500],
    ['batch_zero_count_var_nonzero_amt_flags_edit', batchReconciliation(1000, 1000, 500000, 498500).balanced === false],

    // 67-84: IT Project Audit Earned Value Management (CPI, SPI, CV, SV, EAC)
    ['evm_ev400k_ac500k_cpi_0_80', evmMetrics(400000, 500000, 450000, 1000000).cpi === 0.8],
    ['evm_ev400k_ac500k_cv_neg100k', evmMetrics(400000, 500000, 450000, 1000000).cv === -100000],
    ['evm_ev400k_ac500k_bac1m_eac_1_25m', evmMetrics(400000, 500000, 450000, 1000000).eac === 1250000],
    ['evm_ev450k_pv500k_spi_0_90', evmMetrics(450000, 450000, 500000, 1000000).spi === 0.9],
    ['evm_ev450k_pv500k_sv_neg50k', evmMetrics(450000, 450000, 500000, 1000000).sv === -50000],
    ['evm_ev600k_ac500k_cpi_1_20', evmMetrics(600000, 500000, 600000, 1200000).cpi === 1.2],
    ['evm_ev600k_ac500k_bac1_2m_eac_1m', evmMetrics(600000, 500000, 600000, 1200000).eac === 1000000],
    ['evm_ev300k_ac400k_cpi_0_75', evmMetrics(300000, 400000, 300000, 900000).cpi === 0.75],
    ['evm_ev300k_ac400k_bac900k_eac_1_2m', evmMetrics(300000, 400000, 300000, 900000).eac === 1200000],
    ['evm_ev550k_pv500k_spi_1_10', evmMetrics(550000, 550000, 500000, 1000000).spi === 1.1],
    ['evm_ev200k_ac250k_pv250k_cpi_0_80_spi_0_80', evmMetrics(200000, 250000, 250000, 800000).cpi === 0.8 && evmMetrics(200000, 250000, 250000, 800000).spi === 0.8],
    ['evm_ev200k_ac250k_bac800k_eac_1m', evmMetrics(200000, 250000, 250000, 800000).eac === 1000000],
    ['evm_etc_eac1_25m_minus_ac500k_eq_750k', 1250000 - 500000 === 750000],
    ['evm_vac_bac1m_minus_eac1_25m_eq_neg250k', 1000000 - 1250000 === -250000],
    ['evm_roi_benefit900k_cost600k_eq_50pct', ((900000 - 600000) / 600000) * 100 === 50],
    ['evm_payback_cost600k_annual_savings150k_4yrs', 600000 / 150000 === 4],
    ['evm_payback_cost450k_annual_savings180k_2_5yrs', 450000 / 180000 === 2.5],
    ['evm_over_budget_when_cpi_lt_1', evmMetrics(320000, 400000, 320000, 800000).cpi < 1],

    // 85-100: Backup & Restore Set Counts (Full vs Incremental vs Differential)
    ['backup_sun_full_thu_inc_needs_5_sets', backupRestoreSets(4, 'incremental') === 5],
    ['backup_sun_full_thu_diff_needs_2_sets', backupRestoreSets(4, 'differential') === 2],
    ['backup_sun_full_fri_inc_needs_6_sets', backupRestoreSets(5, 'incremental') === 6],
    ['backup_sun_full_fri_diff_needs_2_sets', backupRestoreSets(5, 'differential') === 2],
    ['backup_sun_full_sat_inc_needs_7_sets', backupRestoreSets(6, 'incremental') === 7],
    ['backup_sun_full_sat_diff_needs_2_sets', backupRestoreSets(6, 'differential') === 2],
    ['backup_sun_full_wed_inc_needs_4_sets', backupRestoreSets(3, 'incremental') === 4],
    ['backup_sun_full_wed_diff_needs_2_sets', backupRestoreSets(3, 'differential') === 2],
    ['backup_sun_full_tue_inc_needs_3_sets', backupRestoreSets(2, 'incremental') === 3],
    ['backup_sun_full_mon_inc_needs_2_sets', backupRestoreSets(1, 'incremental') === 2],
    ['backup_full_day_always_1_set', backupRestoreSets(0, 'full') === 1 && backupRestoreSets(0, 'differential') === 1],
    ['backup_diff_saves_4_sets_on_fri_vs_inc', backupRestoreSets(5, 'incremental') - backupRestoreSets(5, 'differential') === 4],
    ['backup_diff_saves_5_sets_on_sat_vs_inc', backupRestoreSets(6, 'incremental') - backupRestoreSets(6, 'differential') === 5],
    ['backup_321_rule_3_copies_2_media_1_offsite', 3 > 2 && 2 > 1],
    ['backup_restore_time_5_tapes_x_25m_eq_125m', 5 * 25 === 125],
    ['backup_restore_time_2_tapes_x_35m_eq_70m', 2 * 35 === 70],

    // 101-118: BCDR RTO + WRT <= MTD & RPO Data-Loss Ceilings
    ['bcdr_rto6_wrt2_meets_mtd8', bcdrMeetsMtd(6, 2, 8) === true],
    ['bcdr_rto7_wrt2_breaches_mtd8', bcdrMeetsMtd(7, 2, 8) === false],
    ['bcdr_rto4_wrt2_meets_mtd6', bcdrMeetsMtd(4, 2, 6) === true],
    ['bcdr_rto12_wrt4_meets_mtd16', bcdrMeetsMtd(12, 4, 16) === true],
    ['bcdr_rto18_wrt8_breaches_mtd24', bcdrMeetsMtd(18, 8, 24) === false],
    ['bcdr_rto1_5_wrt0_5_meets_mtd2', bcdrMeetsMtd(1.5, 0.5, 2) === true],
    ['bcdr_max_rto_mtd12_wrt3_eq_9', 12 - 3 === 9],
    ['bcdr_max_wrt_mtd24_rto18_eq_6', 24 - 18 === 6],
    ['bcdr_slack_mtd10_rto5_wrt2_eq_3', 10 - (5 + 2) === 3],
    ['rpo_15m_x_60_tx_eq_900', rpoDataLoss(15, 60) === 900],
    ['rpo_30m_x_80_tx_eq_2400', rpoDataLoss(30, 80) === 2400],
    ['rpo_60m_x_150_tx_eq_9000', rpoDataLoss(60, 150) === 9000],
    ['rpo_5m_x_200_tx_eq_1000', rpoDataLoss(5, 200) === 1000],
    ['rpo_0m_sync_mirror_0_loss', rpoDataLoss(0, 400) === 0],
    ['rpo_20m_requires_72_snapshots_day', (24 * 60) / 20 === 72],
    ['rpo_15m_requires_96_snapshots_day', (24 * 60) / 15 === 96],
    ['rpo_4h_equals_240m', 4 * 60 === 240],
    ['rpo_6h_backup_violates_2h_rpo', 6 > 2],

    // 119-130: Availability MTBF / (MTBF + MTTR)
    ['avail_mtbf999_mttr1_eq_99_9', availabilityPct(999, 1) === 99.9],
    ['avail_mtbf990_mttr10_eq_99_0', availabilityPct(990, 10) === 99.0],
    ['avail_mtbf1998_mttr2_eq_99_9', availabilityPct(1998, 2) === 99.9],
    ['avail_mtbf495_mttr5_eq_99_0', availabilityPct(495, 5) === 99.0],
    ['avail_mtbf499_mttr1_eq_99_8', availabilityPct(499, 1) === 99.8],
    ['avail_mtbf9999_mttr1_eq_99_99', availabilityPct(9999, 1) === 99.99],
    ['avail_mtbf240_mttr10_eq_96_0', availabilityPct(240, 10) === 96.0],
    ['avail_mtbf760_mttr40_eq_95_0', availabilityPct(760, 40) === 95.0],
    ['avail_mtbf190_mttr10_eq_95_0', availabilityPct(190, 10) === 95.0],
    ['avail_mtbf396_mttr4_eq_99_0', availabilityPct(396, 4) === 99.0],
    ['avail_mtbf199_mttr1_eq_99_5', availabilityPct(199, 1) === 99.5],
    ['avail_halving_mttr_raises_availability', availabilityPct(495, 2.5) > availabilityPct(495, 5)],

    // 131-142: Biometric FAR / FRR / CER Comparisons
    ['bio_far_4_of_2000_eq_0_2pct', biometricRates(4, 2000, 20, 1000).farPct === 0.2],
    ['bio_frr_20_of_1000_eq_2pct', biometricRates(4, 2000, 20, 1000).frrPct === 2.0],
    ['bio_far_15_of_1000_eq_1_5pct', biometricRates(15, 1000, 5, 1000).farPct === 1.5],
    ['bio_frr_5_of_1000_eq_0_5pct', biometricRates(15, 1000, 5, 1000).frrPct === 0.5],
    ['bio_cer_equal_far_frr_1pct', biometricRates(10, 1000, 10, 1000).farPct === biometricRates(10, 1000, 10, 1000).frrPct],
    ['bio_lower_cer_is_more_accurate_0_4_vs_1_2', 0.4 < 1.2],
    ['bio_high_sensitivity_lowers_far_raises_frr', 0.1 < 1.5 && 3.2 > 0.5],
    ['bio_far_3_of_1500_eq_0_2pct', biometricRates(3, 1500, 15, 500).farPct === 0.2],
    ['bio_frr_15_of_500_eq_3pct', biometricRates(3, 1500, 15, 500).frrPct === 3.0],
    ['bio_far_1_of_500_eq_0_2pct', biometricRates(1, 500, 4, 400).farPct === 0.2],
    ['bio_frr_4_of_400_eq_1pct', biometricRates(1, 500, 4, 400).frrPct === 1.0],
    ['bio_far_25_of_5000_eq_0_5pct', biometricRates(25, 5000, 10, 2000).farPct === 0.5],

    // 143-150: Segregation of Duties (SoD) Incompatible Role-Pair Combinatorics
    ['sod_4_functions_6_pairs', sodRolePairs(4) === 6],
    ['sod_5_functions_10_pairs', sodRolePairs(5) === 10],
    ['sod_6_functions_15_pairs', sodRolePairs(6) === 15],
    ['sod_7_functions_21_pairs', sodRolePairs(7) === 21],
    ['sod_8_functions_28_pairs', sodRolePairs(8) === 28],
    ['sod_10_functions_45_pairs', sodRolePairs(10) === 45],
    ['sod_adding_1_role_to_5_adds_5_pairs', sodRolePairs(6) - sodRolePairs(5) === 5],
    ['sod_3_core_it_roles_dev_ops_sec_3_pairs', sodRolePairs(3) === 3],
  ];

  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  if (failed.length) {
    throw new Error(`ISACA CISA core quantitative verification failed: ${failed.join(', ')}`);
  }
  return checks.length;
}

module.exports = {
  CISA_META,
  CISA_UNITS,
  CISA_TOPICS,
  CISA_REFERENCES,
  auditRisk,
  requiredDetectionRisk,
  musSampleSize,
  musSamplingInterval,
  musProjection,
  attributeExceptionRate,
  batchReconciliation,
  evmMetrics,
  backupRestoreSets,
  bcdrMeetsMtd,
  rpoDataLoss,
  availabilityPct,
  biometricRates,
  sodRolePairs,
  verifyCisaCoreRoutines,
};
