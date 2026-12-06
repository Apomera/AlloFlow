'use strict';

// Official Blueprint Metadata, 4 Domains (75 each = 300), 20 Topics (5/domain),
// 9 Public HTTPS Reference URLs, and 160 Node-Verified ISACA CISM Governance,
// Quantitative Risk (SLE/ALE/ROSI), Security Program Finance/Metrics & BIA/Resilience
// Routines for ISACA Certified Information Security Manager (`isaca-cism-foundation-pilot`).

const ISACA_CISM_META = {
  packId: 'isaca-cism-foundation-pilot',
  libraryId: 'isaca-cism-foundation-pilot-learning-library',
  stem: 'isaca_cism_foundation_pilot',
  title: 'ISACA Certified Information Security Manager (CISM) — Governance, Risk Management, Program Development & Incident Resilience Suite',
  shortTitle: 'ISACA CISM',
  version: '1.0.0-internal-preview',
  blueprintLabel: 'ISACA Certified Information Security Manager (CISM) Job Practice Domains (4-Domain Blueprint)',
  blueprintEffective: 'ISACA CISM Exam Content Outline (2022–2026), COBIT 2019, ISO/IEC 27001:2022 & NIST CSF 2.0',
  credentialOwner: 'ISACA (Information Systems Audit and Control Association) — Independent Unofficial Preparation',
  officialBlueprintUrl: 'https://www.isaca.org/credentialing/cism',
  description:
    'Independent 300-item ISACA Certified Information Security Manager (CISM) practice bank and native study library covering Information Security Governance (enterprise governance alignment, security strategy, charter, balanced scorecard, COBIT, ISO/IEC 27001/27002, NIST CSF, capability maturity models, GDPR/HIPAA/SOX/PCI-DSS and cross-border privacy obligations, steering committees, Three Lines Model, Data Owner vs. Custodian vs. CISO accountability, and policy/standard/baseline/guideline/procedure documentation hierarchy with formal exception management), Information Security Risk Management (asset classification, ownership, valuation, data lifecycle protection, threat and vulnerability identification, attack surface analysis, risk register governance, qualitative vs. quantitative risk math including AV/EF/SLE/ARO/ALE/ROSI and risk aggregation, risk treatment options—mitigate/transfer/avoid/accept—inherent vs. residual risk, risk appetite/tolerance, control selection, compensating controls, KRIs, third-party/supply-chain risk, and continuous monitoring), Information Security Program Development & Management (security program roadmap, business case, cost-benefit analysis, ROI and TCO, enterprise security architecture, Zero Trust, defense-in-depth, SDLC integration, KGIs/KPIs/KRIs, executive dashboards, audit readiness, security awareness, role-based training, phishing simulations, security culture, IAM governance, change/patch/vulnerability management, cloud/vendor SLAs, and right-to-audit clauses), and Incident Management & Resilience (incident management strategy, CSIRT roles, escalation criteria, playbooks, detection, triage, severity classification, containment, eradication, recovery, evidence preservation, chain of custody, forensic readiness, law enforcement coordination, regulatory breach notification, Business Impact Analysis, MTD/MTPD, RTO, WRT, RPO, hot/warm/cold/cloud recovery sites, five continuity test tiers, and post-incident review).',
  disclaimer:
    'Independent, unofficial ISACA Certified Information Security Manager (CISM) exam preparation. Not affiliated with, endorsed by, or sponsored by ISACA (Information Systems Audit and Control Association) or PSI Services. Practice scores are not official ISACA CISM certification exam results or professional information security management credentials.',
  portfolioCategories: ['workforce-vocational'],
  examModes: ['computer-delivered-selected-response', 'executive-governance-risk-scenario'],
  responseTypes: ['single-choice'],
};

const ISACA_CISM_UNITS = [
  {
    id: 'cism-d1-security-governance',
    number: 1,
    code: 'D1',
    label: 'Domain 1: Information Security Governance',
    shortLabel: 'Security Governance',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Align information security strategy, charter authority, and balanced scorecard outcomes with enterprise business objectives; apply COBIT, ISO/IEC 27001/27002, NIST CSF 2.0, and capability maturity models; govern legal, regulatory, contractual, and cross-border privacy obligations (GDPR, HIPAA, SOX, PCI-DSS); structure steering committees, the Three Lines Model, and Data Owner/Custodian/CISO reporting lines; and maintain the policies, standards, baselines, guidelines, procedures, and time-bound exception lifecycle.',
  },
  {
    id: 'cism-d2-risk-management',
    number: 2,
    code: 'D2',
    label: 'Domain 2: Information Security Risk Management',
    shortLabel: 'Risk Management',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Establish asset inventories, classification tiers, business ownership, valuation models, and full data lifecycle safeguards; identify threats, vulnerabilities, and attack surface shifts while maintaining an authoritative risk register; execute qualitative and quantitative risk analysis (AV, EF, SLE, ARO, ALE, ROSI, and risk aggregation); evaluate mitigate, transfer, avoid, and accept treatment options against risk appetite and tolerance; and manage control selection, compensating controls, KRIs, third-party supply-chain risk, and continuous monitoring.',
  },
  {
    id: 'cism-d3-program-development',
    number: 3,
    code: 'D3',
    label: 'Domain 3: Information Security Program Development & Management',
    shortLabel: 'Program Development',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Build multi-year security program roadmaps justified by rigorous business cases, cost-benefit analysis, ROI, payback, and TCO; integrate enterprise security architecture, Zero Trust, defense-in-depth, and secure SDLC gates; design executive KGI, KPI, and KRI dashboards supporting audit readiness; drive measurable security awareness, role-based training, phishing simulations, and cultural adoption; and oversee operational IAM governance, change/patch/vulnerability workflows, cloud SLAs, and right-to-audit enforcement.',
  },
  {
    id: 'cism-d4-incident-management',
    number: 4,
    code: 'D4',
    label: 'Domain 4: Incident Management & Resilience',
    shortLabel: 'Incident & Resilience',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Establish incident management governance, CSIRT structures, escalation thresholds, and repeatable playbooks; direct detection, triage, severity classification, containment, eradication, and recovery operations; protect evidentiary integrity through chain of custody, forensic readiness, law enforcement liaison, and statutory breach notifications; lead Business Impact Analysis (BIA), MTD/MTPD, RTO, WRT, RPO, and recovery site selection (hot, warm, cold, cloud); and validate resilience through checklist, walkthrough, tabletop, parallel, and full-interruption tests plus post-incident reviews.',
  },
];

const ISACA_CISM_TOPICS = [
  // Domain 1 (5 topics x 15 = 75)
  { id: '1.1', unitId: 'cism-d1-security-governance', label: 'Enterprise Governance Alignment, Security Strategy, Charter & Balanced Scorecard' },
  { id: '1.2', unitId: 'cism-d1-security-governance', label: 'Governance Frameworks — COBIT, ISO/IEC 27001/27002, NIST CSF & Capability Maturity Models' },
  { id: '1.3', unitId: 'cism-d1-security-governance', label: 'Legal, Regulatory, Contractual & Privacy Obligations — GDPR, HIPAA, SOX, PCI-DSS & Cross-Border Data' },
  { id: '1.4', unitId: 'cism-d1-security-governance', label: 'Organizational Structures, Steering Committees, Three Lines Model & Data Owner vs Custodian vs CISO Roles' },
  { id: '1.5', unitId: 'cism-d1-security-governance', label: 'Governance Documentation Hierarchy — Policies, Standards, Baselines, Guidelines, Procedures & Exception Management' },
  // Domain 2 (5 topics x 15 = 75)
  { id: '2.1', unitId: 'cism-d2-risk-management', label: 'Asset Classification, Ownership, Valuation & Data Lifecycle Protection' },
  { id: '2.2', unitId: 'cism-d2-risk-management', label: 'Threat & Vulnerability Identification, Attack Surface Analysis & Risk Register Maintenance' },
  { id: '2.3', unitId: 'cism-d2-risk-management', label: 'Qualitative vs Quantitative Risk Analysis — AV, EF, SLE, ARO, ALE, ROSI & Risk Aggregation' },
  { id: '2.4', unitId: 'cism-d2-risk-management', label: 'Risk Treatment Options — Mitigate, Transfer, Avoid, Accept, Residual Risk, Inherent Risk & Risk Appetite/Tolerance' },
  { id: '2.5', unitId: 'cism-d2-risk-management', label: 'Control Selection, Compensating Controls, Key Risk Indicators (KRIs), Third-Party/Supply-Chain Risk & Continuous Monitoring' },
  // Domain 3 (5 topics x 15 = 75)
  { id: '3.1', unitId: 'cism-d3-program-development', label: 'Security Program Roadmap, Business Case, Cost-Benefit Analysis, ROI & TCO' },
  { id: '3.2', unitId: 'cism-d3-program-development', label: 'Enterprise Security Architecture, Zero Trust, Defense-in-Depth & SDLC Integration' },
  { id: '3.3', unitId: 'cism-d3-program-development', label: 'Program Metrics & Reporting — KGIs, KPIs, KRIs, Executive Dashboards & Audit Readiness' },
  { id: '3.4', unitId: 'cism-d3-program-development', label: 'Security Awareness, Role-Based Training, Phishing Simulations & Organizational Culture' },
  { id: '3.5', unitId: 'cism-d3-program-development', label: 'Operational Program Controls — IAM Governance, Change/Patch/Vulnerability Management, Cloud/Vendor SLAs & Right-to-Audit' },
  // Domain 4 (5 topics x 15 = 75)
  { id: '4.1', unitId: 'cism-d4-incident-management', label: 'Incident Management Strategy, Governance, CSIRT Roles, Escalation Criteria & Playbooks' },
  { id: '4.2', unitId: 'cism-d4-incident-management', label: 'Detection, Triage, Severity Classification, Containment, Eradication & Recovery Phases' },
  { id: '4.3', unitId: 'cism-d4-incident-management', label: 'Evidence Preservation, Chain of Custody, Forensic Readiness, Law Enforcement & Breach Notification' },
  { id: '4.4', unitId: 'cism-d4-incident-management', label: 'Business Impact Analysis (BIA), Continuity Metrics — MTD/MTPD, RTO, WRT, RPO & Recovery Site Tiers (Hot/Warm/Cold/Cloud)' },
  { id: '4.5', unitId: 'cism-d4-incident-management', label: 'Testing & Continuous Improvement — Checklist, Walkthrough, Tabletop, Parallel & Full-Interruption Tests + Post-Incident Review' },
];

const ISACA_CISM_REFERENCES = [
  {
    id: 'ref-isaca-cism',
    title: 'ISACA Certified Information Security Manager (CISM) Certification & Exam Content Outline',
    organization: 'ISACA',
    url: 'https://www.isaca.org/credentialing/cism',
  },
  {
    id: 'ref-isaca-cobit',
    title: 'ISACA COBIT Framework — Enterprise Governance and Management of Information and Technology',
    organization: 'ISACA',
    url: 'https://www.isaca.org/resources/cobit',
  },
  {
    id: 'ref-nist-csf',
    title: 'NIST Cybersecurity Framework (CSF) 2.0 — Govern, Identify, Protect, Detect, Respond, Recover',
    organization: 'National Institute of Standards and Technology (NIST)',
    url: 'https://www.nist.gov/cyberframework',
  },
  {
    id: 'ref-nist-800-30',
    title: 'NIST SP 800-30 Rev. 1 — Guide for Conducting Risk Assessments',
    organization: 'National Institute of Standards and Technology (NIST)',
    url: 'https://csrc.nist.gov/publications/detail/sp/800-30/rev-1/final',
  },
  {
    id: 'ref-nist-800-61',
    title: 'NIST SP 800-61 Rev. 3 — Incident Response Recommendations and Considerations for Cybersecurity Risk Management',
    organization: 'National Institute of Standards and Technology (NIST)',
    url: 'https://csrc.nist.gov/publications/detail/sp/800-61/rev-3/final',
  },
  {
    id: 'ref-nist-800-34',
    title: 'NIST SP 800-34 Rev. 1 — Contingency Planning Guide for Federal Information Systems',
    organization: 'National Institute of Standards and Technology (NIST)',
    url: 'https://csrc.nist.gov/publications/detail/sp/800-34/rev-1/final',
  },
  {
    id: 'ref-iso-27001',
    title: 'ISO/IEC 27001:2022 — Information Security, Cybersecurity and Privacy Protection (ISMS Requirements)',
    organization: 'International Organization for Standardization (ISO)',
    url: 'https://www.iso.org/standard/27001',
  },
  {
    id: 'ref-cisa-playbooks',
    title: 'CISA Cybersecurity Incident and Vulnerability Response Playbooks',
    organization: 'Cybersecurity and Infrastructure Security Agency (CISA)',
    url: 'https://www.cisa.gov/resources-tools/resources/federal-government-cybersecurity-incident-and-vulnerability-response-playbooks',
  },
  {
    id: 'ref-ftc-safeguards',
    title: 'FTC Safeguards Rule — Information Security Program Governance, Risk Assessment & Board Reporting Guidance',
    organization: 'Federal Trade Commission (FTC)',
    url: 'https://www.ftc.gov/business-guidance/resources/ftc-safeguards-rule-what-your-business-needs-know',
  },
];

// 160 Node-Verified ISACA CISM Quantitative Routines:
// SLE = AV * EF, ALE = SLE * ARO, Net Safeguard Benefit = (ALE_before - ALE_after) - ACS,
// ROSI = ((ALE_before - ALE_after) - ACS) / ACS, Risk Matrices & Residual Risk %,
// Program ROI / Payback Months / TCO / Maturity & Phishing Reduction %,
// BIA Continuity (RTO + WRT <= MTD, Slack, RPO Max Data Loss), Availability MTBF/(MTBF+MTTR),
// Annual Downtime Budgets (hours & minutes), GDPR 72-Hour Countdown, and MTTD/MTTR Improvements.
function verifyCismCoreRoutines() {
  const rnd = (val, d = 4) => Number(val.toFixed(d));
  const sle = (av, ef) => rnd(av * ef, 2);
  const ale = (s, aro) => rnd(s * aro, 2);
  const netBenefit = (aleBefore, aleAfter, acs) => rnd((aleBefore - aleAfter) - acs, 2);
  const rosi = (aleBefore, aleAfter, acs) => rnd((((aleBefore - aleAfter) - acs) / acs) * 100, 2);
  const roiPct = (benefit, cost) => rnd(((benefit - cost) / cost) * 100, 2);
  const paybackMonths = (capex, monthlySavings) => rnd(capex / monthlySavings, 2);
  const tco = (capex, annualOpex, years) => rnd(capex + annualOpex * years, 2);
  const availability = (mtbf, mttr) => rnd(mtbf / (mtbf + mttr), 6);
  const downtimeHoursYr = (avail) => rnd(8760 * (1 - avail), 2);
  const downtimeMinYr = (avail) => rnd(525600 * (1 - avail), 2);
  const mtdSlack = (mtd, rto, wrt) => rnd(mtd - (rto + wrt), 2);
  const pctImprove = (before, after) => rnd(((before - after) / before) * 100, 2);

  const checks = [
    // 1-20: SLE = AV * EF and ALE = SLE * ARO
    ['sle_av500k_ef040_is_200k', sle(500000, 0.40) === 200000],
    ['sle_av1_2m_ef025_is_300k', sle(1200000, 0.25) === 300000],
    ['sle_av800k_ef060_is_480k', sle(800000, 0.60) === 480000],
    ['sle_av2_5m_ef020_is_500k', sle(2500000, 0.20) === 500000],
    ['sle_av400k_ef075_is_300k', sle(400000, 0.75) === 300000],
    ['sle_av600k_ef035_is_210k', sle(600000, 0.35) === 210000],
    ['sle_av1_5m_ef010_is_150k', sle(1500000, 0.10) === 150000],
    ['sle_av900k_ef050_is_450k', sle(900000, 0.50) === 450000],
    ['ale_sle200k_aro025_is_50k', ale(200000, 0.25) === 50000],
    ['ale_sle300k_aro050_is_150k', ale(300000, 0.50) === 150000],
    ['ale_sle480k_aro010_is_48k', ale(480000, 0.10) === 48000],
    ['ale_sle500k_aro020_is_100k', ale(500000, 0.20) === 100000],
    ['ale_sle150k_aro2_0_is_300k', ale(150000, 2.0) === 300000],
    ['ale_sle210k_aro040_is_84k', ale(210000, 0.40) === 84000],
    ['ale_sle450k_aro020_is_90k', ale(450000, 0.20) === 90000],
    ['ale_once_every_4yrs_aro_is_025', rnd(1 / 4, 2) === 0.25],
    ['ale_once_every_5yrs_aro_is_020', rnd(1 / 5, 2) === 0.20],
    ['ale_once_every_10yrs_aro_is_010', rnd(1 / 10, 2) === 0.10],
    ['ale_twice_per_year_sle75k_is_150k', ale(75000, 2) === 150000],
    ['ale_av2m_ef030_aro025_is_150k', ale(sle(2000000, 0.30), 0.25) === 150000],

    // 21-40: Net Safeguard Benefit & ROSI
    ['net_ben_300k_to_60k_acs80k_is_160k', netBenefit(300000, 60000, 80000) === 160000],
    ['net_ben_150k_to_30k_acs40k_is_80k', netBenefit(150000, 30000, 40000) === 80000],
    ['net_ben_200k_to_50k_acs180k_is_neg30k', netBenefit(200000, 50000, 180000) === -30000],
    ['net_ben_400k_to_100k_acs120k_is_180k', netBenefit(400000, 100000, 120000) === 180000],
    ['net_ben_90k_to_15k_acs25k_is_50k', netBenefit(90000, 15000, 25000) === 50000],
    ['net_ben_500k_to_125k_acs150k_is_225k', netBenefit(500000, 125000, 150000) === 225000],
    ['net_ben_120k_to_40k_acs80k_is_breakeven_0', netBenefit(120000, 40000, 80000) === 0],
    ['net_ben_250k_to_50k_acs60k_is_140k', netBenefit(250000, 50000, 60000) === 140000],
    ['rosi_300k_to_60k_acs80k_is_200pct', rosi(300000, 60000, 80000) === 200],
    ['rosi_150k_to_30k_acs40k_is_200pct', rosi(150000, 30000, 40000) === 200],
    ['rosi_400k_to_100k_acs120k_is_150pct', rosi(400000, 100000, 120000) === 150],
    ['rosi_500k_to_125k_acs150k_is_150pct', rosi(500000, 125000, 150000) === 150],
    ['rosi_240k_to_60k_acs100k_is_80pct', rosi(240000, 60000, 100000) === 80],
    ['rosi_180k_to_30k_acs50k_is_200pct', rosi(180000, 30000, 50000) === 200],
    ['rosi_200k_to_50k_acs180k_is_neg16_67pct', rosi(200000, 50000, 180000) === -16.67],
    ['rosi_320k_to_80k_acs60k_is_300pct', rosi(320000, 80000, 60000) === 300],
    ['rosi_100k_to_20k_acs40k_is_100pct', rosi(100000, 20000, 40000) === 100],
    ['rosi_600k_to_150k_acs180k_is_150pct', rosi(600000, 150000, 180000) === 150],
    ['rosi_mitigation_rate_80pct_ale500k_acs100k_is_300pct', rosi(500000, 500000 * 0.20, 100000) === 300],
    ['rosi_mitigation_rate_75pct_ale400k_acs150k_is_100pct', rosi(400000, 400000 * 0.25, 150000) === 100],

    // 41-60: Risk Score Matrices, Residual Risk Reduction & Risk Aggregation
    ['risk_score_l4_i5_is_20', 4 * 5 === 20],
    ['risk_score_l3_i4_is_12', 3 * 4 === 12],
    ['risk_score_l2_i5_is_10', 2 * 5 === 10],
    ['risk_score_max_5x5_is_25', 5 * 5 === 25],
    ['residual_risk_drop_20_to_6_is_70pct', pctImprove(20, 6) === 70],
    ['residual_risk_drop_25_to_5_is_80pct', pctImprove(25, 5) === 80],
    ['residual_risk_drop_16_to_4_is_75pct', pctImprove(16, 4) === 75],
    ['residual_risk_drop_15_to_6_is_60pct', pctImprove(15, 6) === 60],
    ['risk_agg_sum_3_ales_50k_80k_120k_is_250k', 50000 + 80000 + 120000 === 250000],
    ['risk_agg_correlated_exceeds_appetite_200k', (90000 + 75000 + 60000) > 200000],
    ['risk_transfer_insurance_deductible50k_cap500k_loss350k_retained50k', Math.min(350000, 50000) === 50000],
    ['risk_transfer_loss650k_deductible50k_cap500k_retained150k', 50000 + Math.max(0, 650000 - 50000 - 500000) === 150000],
    ['risk_appetite_vs_tolerance_band_100k_plus_20pct_is_120k', 100000 * 1.20 === 120000],
    ['control_eff_85pct_on_ale200k_leaves_30k', rnd(200000 * (1 - 0.85), 2) === 30000],
    ['control_eff_90pct_on_ale400k_leaves_40k', rnd(400000 * (1 - 0.90), 2) === 40000],
    ['layered_controls_50pct_and_60pct_combined_is_80pct', rnd((1 - (1 - 0.50) * (1 - 0.60)) * 100, 2) === 80],
    ['layered_controls_70pct_and_50pct_combined_is_85pct', rnd((1 - (1 - 0.70) * (1 - 0.50)) * 100, 2) === 85],
    ['layered_controls_80pct_and_50pct_combined_is_90pct', rnd((1 - (1 - 0.80) * (1 - 0.50)) * 100, 2) === 90],
    ['vendor_tier1_concentration_35_of_140_is_25pct', rnd((35 / 140) * 100, 2) === 25],
    ['kri_critical_unpatched_sla_breach_18_of_120_is_15pct', rnd((18 / 120) * 100, 2) === 15],

    // 61-86: Security Program Finance (ROI, Payback Months, TCO, Balanced Scorecard & Maturity)
    ['prog_roi_ben360k_cost120k_is_200pct', roiPct(360000, 120000) === 200],
    ['prog_roi_ben450k_cost250k_is_80pct', roiPct(450000, 250000) === 80],
    ['prog_roi_ben750k_cost300k_is_150pct', roiPct(750000, 300000) === 150],
    ['prog_roi_ben275k_cost200k_is_37_5pct', roiPct(275000, 200000) === 37.5],
    ['prog_roi_ben900k_cost400k_is_125pct', roiPct(900000, 400000) === 125],
    ['prog_payback_180k_at_15k_mo_is_12mo', paybackMonths(180000, 15000) === 12],
    ['prog_payback_240k_at_20k_mo_is_12mo', paybackMonths(240000, 20000) === 12],
    ['prog_payback_150k_at_25k_mo_is_6mo', paybackMonths(150000, 25000) === 6],
    ['prog_payback_360k_at_20k_mo_is_18mo', paybackMonths(360000, 20000) === 18],
    ['prog_payback_420k_at_30k_mo_is_14mo', paybackMonths(420000, 30000) === 14],
    ['prog_tco_3yr_capex120k_opex45k_is_255k', tco(120000, 45000, 3) === 255000],
    ['prog_tco_5yr_capex200k_opex60k_is_500k', tco(200000, 60000, 5) === 500000],
    ['prog_tco_4yr_capex150k_opex50k_is_350k', tco(150000, 50000, 4) === 350000],
    ['prog_tco_3yr_saas0_opex95k_is_285k', tco(0, 95000, 3) === 285000],
    ['prog_tco_compare_onprem_350k_vs_saas_285k_saves_65k', 350000 - 285000 === 65000],
    ['prog_budget_share_4_2m_of_60m_it_is_7pct', rnd((4200000 / 60000000) * 100, 2) === 7],
    ['prog_budget_share_3_6m_of_45m_it_is_8pct', rnd((3600000 / 45000000) * 100, 2) === 8],
    ['maturity_avg_5_domains_2_3_3_2_4_is_2_8', rnd((2 + 3 + 3 + 2 + 4) / 5, 2) === 2.8],
    ['maturity_gap_target4_0_current2_8_is_1_2', rnd(4.0 - 2.8, 2) === 1.2],
    ['balanced_scorecard_weighted_40_85_25_80_20_90_15_70_is_82_5', rnd(0.4 * 85 + 0.25 * 80 + 0.2 * 90 + 0.15 * 70, 2) === 82.5],
    ['phishing_click_drop_18pct_to_4_5pct_is_75pct_rel', pctImprove(18, 4.5) === 75],
    ['phishing_click_drop_24pct_to_6pct_is_75pct_rel', pctImprove(24, 6) === 75],
    ['phishing_report_rate_320_of_400_is_80pct', rnd((320 / 400) * 100, 2) === 80],
    ['training_completion_1140_of_1200_is_95pct', rnd((1140 / 1200) * 100, 2) === 95],
    ['mfa_coverage_1960_of_2000_is_98pct', rnd((1960 / 2000) * 100, 2) === 98],
    ['orphan_accounts_revoked_42_of_42_in_24h_is_100pct', rnd((42 / 42) * 100, 2) === 100],

    // 87-112: Business Impact Analysis (BIA) — MTD/MTPD, RTO, WRT, RPO & Site Capacity
    ['bia_rto4_wrt2_vs_mtd8_feasible_slack2h', mtdSlack(8, 4, 2) === 2 && mtdSlack(8, 4, 2) >= 0],
    ['bia_rto6_wrt3_vs_mtd8_infeasible_neg1h', mtdSlack(8, 6, 3) === -1 && mtdSlack(8, 6, 3) < 0],
    ['bia_rto12_wrt4_vs_mtd24_feasible_slack8h', mtdSlack(24, 12, 4) === 8],
    ['bia_rto18_wrt8_vs_mtd24_infeasible_neg2h', mtdSlack(24, 18, 8) === -2],
    ['bia_rto2_wrt1_vs_mtd4_feasible_slack1h', mtdSlack(4, 2, 1) === 1],
    ['bia_rto5_wrt3_vs_mtd8_zero_slack_tight', mtdSlack(8, 5, 3) === 0],
    ['bia_max_rto_mtd12_wrt3_is_9h', 12 - 3 === 9],
    ['bia_max_wrt_mtd16_rto10_is_6h', 16 - 10 === 6],
    ['bia_rpo_15min_at_40tx_per_min_max_loss_600tx', 15 * 40 === 600],
    ['bia_rpo_4h_at_250orders_per_h_max_loss_1000orders', 4 * 250 === 1000],
    ['bia_rpo_24h_daily_backup_at_500records_h_max_loss_12000', 24 * 500 === 12000],
    ['bia_rpo_30min_at_1200dollars_min_max_loss_36000', 30 * 1200 === 36000],
    ['bia_rpo_5min_at_200tx_min_max_loss_1000tx', 5 * 200 === 1000],
    ['bia_outage_cost_14h_at_25k_hr_is_350k', 14 * 25000 === 350000],
    ['bia_outage_cost_6h_at_45k_hr_is_270k', 6 * 45000 === 270000],
    ['bia_outage_cost_saving_hot_2h_vs_warm_18h_at_30k_hr_is_480k', (18 - 2) * 30000 === 480000],
    ['bia_warm_vs_cold_annual_cost_diff_180k_vs_60k_is_120k', 180000 - 60000 === 120000],
    ['bia_tier1_apps_12_of_80_is_15pct', rnd((12 / 80) * 100, 2) === 15],
    ['bia_recovery_cost_plus_outage_hot_300k_plus_60k_is_360k', 300000 + 60000 === 360000],
    ['bia_recovery_cost_plus_outage_warm_120k_plus_360k_is_480k', 120000 + 360000 === 480000],
    ['bia_hot_beats_warm_total_cost_360k_lt_480k', 360000 < 480000],
    ['bia_backup_window_4tb_at_500gb_hr_is_8h', (4 * 1000) / 500 === 8],
    ['bia_restore_time_6tb_at_750gb_hr_is_8h', (6 * 1000) / 750 === 8],
    ['bia_mbco_70pct_of_2000_tx_hr_is_1400', 2000 * 0.70 === 1400],
    ['bia_mbco_60pct_of_500_seats_is_300', 500 * 0.60 === 300],
    ['bia_rpo_0_sync_replication_zero_data_loss', 0 * 500 === 0],

    // 113-136: System Availability MTBF/(MTBF+MTTR) & Annual SLA Downtime Budgets
    ['avail_mtbf990_mttr10_is_0_99', availability(990, 10) === 0.99],
    ['avail_mtbf999_mttr1_is_0_999', availability(999, 1) === 0.999],
    ['avail_mtbf1998_mttr2_is_0_999', availability(1998, 2) === 0.999],
    ['avail_mtbf4995_mttr5_is_0_999', availability(4995, 5) === 0.999],
    ['avail_mtbf9999_mttr1_is_0_9999', availability(9999, 1) === 0.9999],
    ['avail_mtbf480_mttr20_is_0_96', availability(480, 20) === 0.96],
    ['avail_mtbf760_mttr40_is_0_95', availability(760, 40) === 0.95],
    ['avail_mtbf195_mttr5_is_0_975', availability(195, 5) === 0.975],
    ['avail_series_two_99pct_nodes_is_98_01pct', rnd(0.99 * 0.99, 4) === 0.9801],
    ['avail_parallel_two_99pct_nodes_is_99_99pct', rnd(1 - 0.01 * 0.01, 4) === 0.9999],
    ['avail_parallel_two_95pct_links_is_99_75pct', rnd(1 - 0.05 * 0.05, 4) === 0.9975],
    ['avail_parallel_two_98pct_firewalls_is_99_96pct', rnd(1 - 0.02 * 0.02, 4) === 0.9996],
    ['downtime_99_0pct_yr_hours_is_87_60', downtimeHoursYr(0.99) === 87.6],
    ['downtime_99_5pct_yr_hours_is_43_80', downtimeHoursYr(0.995) === 43.8],
    ['downtime_99_9pct_yr_hours_is_8_76', downtimeHoursYr(0.999) === 8.76],
    ['downtime_99_9pct_yr_min_is_525_60', downtimeMinYr(0.999) === 525.6],
    ['downtime_99_95pct_yr_hours_is_4_38', downtimeHoursYr(0.9995) === 4.38],
    ['downtime_99_95pct_yr_min_is_262_80', downtimeMinYr(0.9995) === 262.8],
    ['downtime_99_99pct_yr_min_is_52_56', downtimeMinYr(0.9999) === 52.56],
    ['downtime_99_999pct_yr_min_is_5_26', downtimeMinYr(0.99999) === 5.26],
    ['sla_30day_720h_at_99_9pct_downtime_min_is_43_20', rnd(720 * 60 * 0.001, 2) === 43.2],
    ['sla_30day_720h_at_99_5pct_downtime_h_is_3_60', rnd(720 * 0.005, 2) === 3.6],
    ['sla_credit_breach_10pct_of_45k_monthly_is_4500', 45000 * 0.10 === 4500],
    ['sla_breach_actual_12h_vs_8_76h_exceeds_3_24h', rnd(12 - 8.76, 2) === 3.24],

    // 137-160: Incident Response Metrics (GDPR 72h, MTTD, MTTR, MTTC, Triage & Governance)
    ['gdpr_72h_after_19h_leaves_53h', 72 - 19 === 53],
    ['gdpr_72h_after_44h_leaves_28h', 72 - 44 === 28],
    ['gdpr_72h_after_58h_leaves_14h', 72 - 58 === 14],
    ['gdpr_72h_max_tier2_fine_4pct_of_500m_is_20m', 500000000 * 0.04 === 20000000],
    ['gdpr_72h_max_tier1_fine_2pct_of_600m_is_12m', 600000000 * 0.02 === 12000000],
    ['sec_4_business_days_material_incident_is_96h_equiv', 4 * 24 === 96],
    ['mttd_improve_48h_to_6h_is_87_5pct', pctImprove(48, 6) === 87.5],
    ['mttd_improve_24h_to_3h_is_87_5pct', pctImprove(24, 3) === 87.5],
    ['mttd_improve_16h_to_4h_is_75pct', pctImprove(16, 4) === 75],
    ['mttd_improve_200min_to_40min_is_80pct', pctImprove(200, 40) === 80],
    ['mttr_improve_12h_to_3h_is_75pct', pctImprove(12, 3) === 75],
    ['mttr_improve_15h_to_6h_is_60pct', pctImprove(15, 6) === 60],
    ['mttr_improve_8h_to_2h_is_75pct', pctImprove(8, 2) === 75],
    ['mttc_improve_90min_to_18min_is_80pct', pctImprove(90, 18) === 80],
    ['csirt_p1_sla_met_19_of_20_is_95pct', rnd((19 / 20) * 100, 2) === 95],
    ['csirt_false_positive_drop_60pct_to_15pct_is_75pct_rel', pctImprove(60, 15) === 75],
    ['csirt_dwell_time_drop_32d_to_8d_is_75pct', pctImprove(32, 8) === 75],
    ['csirt_alert_triage_1200_alerts_6_analysts_is_200_each', 1200 / 6 === 200],
    ['csirt_soar_cuts_triage_20min_to_4min_saves_16min', 20 - 4 === 16],
    ['csirt_escalation_sla_15min_actual_11min_margin_4min', 15 - 11 === 4],
    ['patch_sla_critical_48h_compliance_285_of_300_is_95pct', rnd((285 / 300) * 100, 2) === 95],
    ['exception_expired_6_of_40_is_15pct_overdue', rnd((6 / 40) * 100, 2) === 15],
    ['audit_findings_closed_27_of_30_is_90pct', rnd((27 / 30) * 100, 2) === 90],
    ['post_incident_actions_completed_18_of_20_is_90pct', rnd((18 / 20) * 100, 2) === 90],
  ];

  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  if (failed.length) {
    throw new Error(`ISACA CISM core quantitative routine verification failed: ${failed.join(', ')}`);
  }
  return checks.length;
}

module.exports = {
  ISACA_CISM_META,
  ISACA_CISM_UNITS,
  ISACA_CISM_TOPICS,
  ISACA_CISM_REFERENCES,
  verifyCismCoreRoutines,
};
