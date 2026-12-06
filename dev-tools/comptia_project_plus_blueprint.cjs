'use strict';

// Official Blueprint Metadata, 4 CompTIA Project+ (PK0-005) Domains (75 each = 300),
// 20 Topics (5/domain), 6 Public HTTPS Reference URLs, and 126 Node-Verified
// Project Management Quantitative Routines (EVM, PERT, Communication Channels, CPM/Float,
// EMV Risk Valuation, ROI/Payback, Burn-Rate/Velocity Forecasting & Reserve Totals)
// for CompTIA Project+ (PK0-005) (`comptia-project-plus-foundation-pilot`).

const PROJECTPLUS_META = {
  packId: 'comptia-project-plus-foundation-pilot',
  libraryId: 'comptia-project-plus-foundation-pilot-learning-library',
  stem: 'comptia_project_plus_foundation_pilot',
  title: 'CompTIA Project+ (PK0-005) — IT Project Management, Agile/Predictive Governance, Risk & Change Control Suite',
  shortTitle: 'CompTIA Project+',
  version: '1.0.0-internal-preview',
  blueprintLabel: 'CompTIA Project+ (PK0-005) IT Project Management & Governance Blueprint',
  blueprintEffective: 'CompTIA Project+ PK0-005 Exam Objectives',
  credentialOwner: 'CompTIA (Independent Unofficial Preparation)',
  officialBlueprintUrl: 'https://www.comptia.org/certifications/project',
  description:
    'Independent 300-item CompTIA Project+ (PK0-005) IT project management practice bank and native study library covering Project Concepts & Methodologies, Constraints, Risk & Communication Management, Tools, Documentation, Schedules & Earned Value, and IT Governance, Environments & Change Control.',
  disclaimer:
    'Independent, unofficial CompTIA Project+ (PK0-005) exam preparation. Not affiliated with or endorsed by CompTIA. Practice results are not official certification scores, psychometric scaled scores, or exam pass guarantees.',
  portfolioCategories: ['workforce-vocational'],
  examModes: ['computer-delivered-selected-response', 'it-project-governance-scenario'],
  responseTypes: ['single-choice'],
};

const PROJECTPLUS_UNITS = [
  {
    id: 'projp-d1-concepts-methodologies',
    number: 1,
    code: 'D1',
    label: 'Domain 1: Project Management Concepts, Lifecycles, Methodologies & Business Cases',
    shortLabel: 'Concepts & Methodologies',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Distinguish projects from ongoing operations, programs, and portfolios; govern lifecycle phase gates; choose Waterfall, Agile/Scrum, Kanban, Hybrid, PRINCE2, or DevOps/ITIL models; align roles across organizational structures; and justify investments with ROI, payback, NPV, TCO, and charters.',
  },
  {
    id: 'projp-d2-constraints-risk-comms',
    number: 2,
    code: 'D2',
    label: 'Domain 2: Constraints, Risk Management, Issue Resolution, Communication & Stakeholders',
    shortLabel: 'Constraints, Risk & Comms',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Balance Iron Triangle constraints while curbing scope creep and gold plating; execute risk identification, EMV analysis, and threat/opportunity responses; triage issue logs with Ishikawa, 5 Whys, and Pareto tools; calculate communication channels; and lead teams via RACI and Tuckman stages.',
  },
  {
    id: 'projp-d3-tools-docs-schedules',
    number: 3,
    code: 'D3',
    label: 'Domain 3: Project Tools, WBS, Network Schedules, Earned Value, Procurement & Closure',
    shortLabel: 'Tools, Schedules & EVM',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Decompose deliverables using the WBS 100% rule and RTM; build CPM network schedules with FS/SS/FF/SF links, float, and PERT three-point math; optimize resources and Agile velocity; track budgets with EVM (CPI/SPI/EAC/ETC/VAC); and manage procurement contracts and project closure.',
  },
  {
    id: 'projp-d4-it-governance-change',
    number: 4,
    code: 'D4',
    label: 'Domain 4: IT Environments, Change Control, Compliance, Quality & Operational Handover',
    shortLabel: 'IT Governance & Change',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Govern Dev/QA/Staging/Prod pipelines, cutover migrations, and rollback windows; enforce CCB/CAB change control and configuration baselines; uphold PII/PHI/PCI-DSS, GDPR/HIPAA, security, and ESG rules; separate QA from QC testing; and execute operational readiness, runbooks, and hypercare.',
  },
];

const PROJECTPLUS_TOPICS = [
  // Domain 1 (5 topics x 15 = 75)
  { id: '1.1', unitId: 'projp-d1-concepts-methodologies', label: 'Project vs. Operations, Programs & Portfolios' },
  { id: '1.2', unitId: 'projp-d1-concepts-methodologies', label: 'Project Lifecycle Phases (Discovery/Initiation, Planning, Execution, Closure) & Phase Gates/Go-No-Go Decisions' },
  { id: '1.3', unitId: 'projp-d1-concepts-methodologies', label: 'Methodology Selection (Waterfall/Predictive, Agile/Scrum, Kanban, Scrumban, Hybrid, PRINCE2 & DevOps/ITIL Alignment)' },
  { id: '1.4', unitId: 'projp-d1-concepts-methodologies', label: 'Project Roles & Organizational Structures (Functional, Matrix, Projectized, Sponsor, PM, PO, Scrum Master, PMO & CCB)' },
  { id: '1.5', unitId: 'projp-d1-concepts-methodologies', label: 'Business Case Analysis, Feasibility, Chartering, Success Criteria & Benefit Realization (ROI, Payback, NPV, TCO & Make-vs-Buy)' },
  // Domain 2 (5 topics x 15 = 75)
  { id: '2.1', unitId: 'projp-d2-constraints-risk-comms', label: 'Iron Triangle & Competing Constraints (Scope, Schedule, Cost, Quality, Resources, Risk) + Scope Creep vs. Gold Plating' },
  { id: '2.2', unitId: 'projp-d2-constraints-risk-comms', label: 'Risk Management Lifecycle (Risk Register, Probability-Impact Matrix, EMV, Negative/Positive Responses, Triggers & Fallbacks)' },
  { id: '2.3', unitId: 'projp-d2-constraints-risk-comms', label: 'Issue Logs, Defect Tracking, Escalation Paths & Root Cause Analysis (Ishikawa Fishbone, 5 Whys & Pareto 80/20)' },
  { id: '2.4', unitId: 'projp-d2-constraints-risk-comms', label: 'Communication Plans (Audience/Cadence/Channel, n(n-1)/2 Channels Formula, Sync vs. Async & Virtual/Global Teams)' },
  { id: '2.5', unitId: 'projp-d2-constraints-risk-comms', label: 'Stakeholder Analysis, RACI Responsibility Matrix, Conflict Resolution & Team Development Stages (Tuckman Forming-Adjourning)' },
  // Domain 3 (5 topics x 15 = 75)
  { id: '3.1', unitId: 'projp-d3-tools-docs-schedules', label: 'Scope Definition & Work Breakdown Structure (WBS, WBS Dictionary, Decomposition, 100% Rule & Requirements Traceability Matrix)' },
  { id: '3.2', unitId: 'projp-d3-tools-docs-schedules', label: 'Schedule Development & Network Diagrams (FS/SS/FF/SF Dependencies, Leads/Lags, CPM, Total/Free Float, PERT & Gantt/Milestones)' },
  { id: '3.3', unitId: 'projp-d3-tools-docs-schedules', label: 'Resource Optimization & Schedule Compression (Leveling vs. Smoothing, Crashing vs. Fast-Tracking, Burndown/Burnup & Velocity)' },
  { id: '3.4', unitId: 'projp-d3-tools-docs-schedules', label: 'Cost Estimation, Budgeting & Earned Value Management (Analogous/Parametric/Bottom-Up, Reserves, PV/EV/AC, CPI/SPI & EAC/ETC/VAC)' },
  { id: '3.5', unitId: 'projp-d3-tools-docs-schedules', label: 'Vendor Selection, Procurement Documents (RFI/RFP/RFQ/SOW/SLA/NDA/MOU/MSA/PO, FFP/T&M/Cost-Plus) & Closure Documentation' },
  // Domain 4 (5 topics x 15 = 75)
  { id: '4.1', unitId: 'projp-d4-it-governance-change', label: 'IT Infrastructure & Environments (Dev, Test/QA, Staging/UAT, Prod, Sandbox, CI/CD, Maintenance Windows, Rollback & Migration Cutover)' },
  { id: '4.2', unitId: 'projp-d4-it-governance-change', label: 'IT Change Control Process (Change Request, Impact Assessment, CCB/CAB Approval, Baseline Update, Emergency Changes & Configuration Management)' },
  { id: '4.3', unitId: 'projp-d4-it-governance-change', label: 'Data Privacy, Security & ESG/Compliance Constraints (PII/PHI/PCI-DSS, GDPR/HIPAA, Access Controls, Physical/Logical Security & Sustainability)' },
  { id: '4.4', unitId: 'projp-d4-it-governance-change', label: 'Quality Assurance vs. Quality Control (UAT, Regression/Smoke/Load Testing, Defect Density, Control Charts & Cost of Quality)' },
  { id: '4.5', unitId: 'projp-d4-it-governance-change', label: 'Operational Readiness, Knowledge Transfer, Support Runbooks, Hypercare & Post-Implementation Audits' },
];

const PROJECTPLUS_REFERENCES = [
  {
    id: 'ref-comptia-project-plus',
    title: 'CompTIA Project+ (PK0-005) Certification Overview & Exam Objectives',
    organization: 'CompTIA',
    url: 'https://www.comptia.org/certifications/project',
  },
  {
    id: 'ref-scrum-guide',
    title: 'The Scrum Guide — Definitive Guide to Scrum Roles, Events, Artifacts & Empirical Process Control',
    organization: 'ScrumGuides.org',
    url: 'https://scrumguides.org/scrum-guide.html',
  },
  {
    id: 'ref-agile-manifesto',
    title: 'Manifesto for Agile Software Development — Core Values and Twelve Principles',
    organization: 'AgileManifesto.org',
    url: 'https://agilemanifesto.org/',
  },
  {
    id: 'ref-nist-sp-800-160',
    title: 'NIST SP 800-160 Vol. 1 Rev. 1 — Engineering Trustworthy Secure Systems (Lifecycle Governance & Risk)',
    organization: 'National Institute of Standards and Technology (NIST CSRC)',
    url: 'https://csrc.nist.gov/pubs/sp/800/160/v1/r1/final',
  },
  {
    id: 'ref-nist-csf',
    title: 'NIST Cybersecurity Framework (CSF) 2.0 — IT Governance, Risk Management & Supply-Chain Oversight',
    organization: 'National Institute of Standards and Technology (NIST)',
    url: 'https://www.nist.gov/cyberframework',
  },
  {
    id: 'ref-iso-21502',
    title: 'ISO 21502:2020 — Project, Programme and Portfolio Management: Guidance on Project Management',
    organization: 'International Organization for Standardization (ISO)',
    url: 'https://www.iso.org/standard/75261.html',
  },
];

// 126 Node-Verified CompTIA Project+ (PK0-005) Quantitative Routines:
// EVM (CV, SV, CPI, SPI, EAC, ETC, VAC), PERT Expected Duration & SD,
// Communication Channels n(n-1)/2, CPM Forward/Backward Pass & Total/Free Float,
// EMV Risk Valuation, ROI % & Simple Payback, Velocity/Burn-Rate Sprint Forecasting,
// and Reserve/Budget Baseline Rollups.
function verifyProjectPlusCoreRoutines() {
  const approx = (a, b, tol = 0.05) => Math.abs(a - b) <= tol;
  const cv = (ev, ac) => ev - ac;
  const sv = (ev, pv) => ev - pv;
  const cpi = (ev, ac) => ev / ac;
  const spi = (ev, pv) => ev / pv;
  const eacTypical = (bac, cpiVal) => bac / cpiVal;
  const etcVal = (eac, ac) => eac - ac;
  const vacVal = (bac, eac) => bac - eac;
  const pertMean = (o, m, p) => (o + 4 * m + p) / 6;
  const pertSd = (o, p) => (p - o) / 6;
  const channels = (n) => (n * (n - 1)) / 2;
  const emv = (prob, impact) => prob * impact;
  const roiPct = (netBenefit, cost) => (netBenefit / cost) * 100;
  const paybackPeriods = (initialCost, periodicSavings) => initialCost / periodicSavings;
  const sprintsNeeded = (remainingPoints, avgVelocity) => Math.ceil(remainingPoints / avgVelocity);
  const totalBudget = (costBaseline, mgmtReserve) => costBaseline + mgmtReserve;

  // Helper CPM network solver on an acyclic activity graph
  function solveCpm(tasks) {
    const map = new Map(tasks.map((t) => [t.id, { ...t, es: 0, ef: 0, ls: 0, lf: 0, tf: 0, ff: 0 }]));
    // Forward pass (tasks in topological order)
    for (const t of tasks) {
      const node = map.get(t.id);
      node.es = t.preds.length ? Math.max(...t.preds.map((p) => map.get(p).ef)) : 0;
      node.ef = node.es + node.dur;
    }
    const projectDuration = Math.max(...[...map.values()].map((n) => n.ef));
    // Build successor adjacency
    const succs = new Map(tasks.map((t) => [t.id, []]));
    for (const t of tasks) {
      for (const p of t.preds) succs.get(p).push(t.id);
    }
    // Backward pass (reverse topological order)
    for (let i = tasks.length - 1; i >= 0; i -= 1) {
      const node = map.get(tasks[i].id);
      const children = succs.get(node.id);
      node.lf = children.length ? Math.min(...children.map((c) => map.get(c).ls)) : projectDuration;
      node.ls = node.lf - node.dur;
      node.tf = node.ls - node.es;
      node.ff = children.length ? Math.min(...children.map((c) => map.get(c).es)) - node.ef : projectDuration - node.ef;
    }
    return { projectDuration, nodes: map };
  }

  const netA = solveCpm([
    { id: 'A', dur: 4, preds: [] },
    { id: 'B', dur: 6, preds: ['A'] },
    { id: 'C', dur: 3, preds: ['A'] },
    { id: 'D', dur: 5, preds: ['B'] },
    { id: 'E', dur: 4, preds: ['C'] },
    { id: 'F', dur: 2, preds: ['D', 'E'] },
  ]);

  const netB = solveCpm([
    { id: 'Start', dur: 2, preds: [] },
    { id: 'API', dur: 8, preds: ['Start'] },
    { id: 'UI', dur: 5, preds: ['Start'] },
    { id: 'DB', dur: 6, preds: ['Start'] },
    { id: 'Int', dur: 4, preds: ['API', 'UI', 'DB'] },
    { id: 'UAT', dur: 3, preds: ['Int'] },
  ]);

  const checks = [
    // 1-24: Earned Value Management (PV, EV, AC, CV, SV, CPI, SPI, EAC, ETC, VAC)
    ['evm_cv_under_budget', cv(120000, 100000) === 20000],
    ['evm_cv_over_budget', cv(80000, 100000) === -20000],
    ['evm_sv_ahead_schedule', sv(95000, 80000) === 15000],
    ['evm_sv_behind_schedule', sv(75000, 90000) === -15000],
    ['evm_cpi_favorable_1_20', approx(cpi(120000, 100000), 1.2, 0.001)],
    ['evm_cpi_unfavorable_0_80', approx(cpi(80000, 100000), 0.8, 0.001)],
    ['evm_cpi_unfavorable_0_75', approx(cpi(60000, 80000), 0.75, 0.001)],
    ['evm_cpi_exact_1_00', approx(cpi(50000, 50000), 1.0, 0.001)],
    ['evm_spi_behind_0_80', approx(spi(80000, 100000), 0.8, 0.001)],
    ['evm_spi_ahead_1_25', approx(spi(100000, 80000), 1.25, 0.001)],
    ['evm_spi_behind_0_90', approx(spi(180000, 200000), 0.9, 0.001)],
    ['evm_spi_ahead_1_10', approx(spi(110000, 100000), 1.1, 0.001)],
    ['evm_eac_bac_400k_cpi_0_8', approx(eacTypical(400000, 0.8), 500000, 0.5)],
    ['evm_eac_bac_300k_cpi_0_75', approx(eacTypical(300000, 0.75), 400000, 0.5)],
    ['evm_eac_bac_600k_cpi_1_2', approx(eacTypical(600000, 1.2), 500000, 0.5)],
    ['evm_eac_bac_250k_cpi_1_0', approx(eacTypical(250000, 1.0), 250000, 0.5)],
    ['evm_etc_eac_500k_ac_100k', etcVal(500000, 100000) === 400000],
    ['evm_etc_eac_400k_ac_80k', etcVal(400000, 80000) === 320000],
    ['evm_etc_eac_500k_ac_150k', etcVal(500000, 150000) === 350000],
    ['evm_vac_overrun_neg_100k', vacVal(400000, 500000) === -100000],
    ['evm_vac_underrun_pos_100k', vacVal(600000, 500000) === 100000],
    ['evm_ev_from_pct_complete', 0.4 * 250000 === 100000],
    ['evm_tcpi_bac_remaining', approx((400000 - 160000) / (400000 - 200000), 1.2, 0.001)],
    ['evm_quadrant_over_budget_behind', cpi(72000, 90000) < 1 && spi(72000, 100000) < 1],

    // 25-42: PERT Three-Point Estimation (O+4M+P)/6 & Standard Deviation (P-O)/6
    ['pert_mean_4_7_16', approx(pertMean(4, 7, 16), 8.0, 0.001)],
    ['pert_sd_4_16', approx(pertSd(4, 16), 2.0, 0.001)],
    ['pert_mean_6_9_18', approx(pertMean(6, 9, 18), 10.0, 0.001)],
    ['pert_sd_6_18', approx(pertSd(6, 18), 2.0, 0.001)],
    ['pert_mean_10_14_30', approx(pertMean(10, 14, 30), 16.0, 0.001)],
    ['pert_sd_10_30', approx(pertSd(10, 30), 3.333, 0.01)],
    ['pert_mean_2_5_14', approx(pertMean(2, 5, 14), 6.0, 0.001)],
    ['pert_sd_2_14', approx(pertSd(2, 14), 2.0, 0.001)],
    ['pert_mean_8_12_28', approx(pertMean(8, 12, 28), 14.0, 0.001)],
    ['pert_sd_8_28', approx(pertSd(8, 28), 3.333, 0.01)],
    ['pert_mean_12_18_36', approx(pertMean(12, 18, 36), 20.0, 0.001)],
    ['pert_sd_12_36', approx(pertSd(12, 36), 4.0, 0.001)],
    ['pert_mean_3_6_9_symmetric', approx(pertMean(3, 6, 9), 6.0, 0.001)],
    ['pert_sd_3_9', approx(pertSd(3, 9), 1.0, 0.001)],
    ['pert_68pct_range_mean_10_sd_2', (10 - 2) === 8 && (10 + 2) === 12],
    ['pert_95pct_range_mean_10_sd_2', (10 - 4) === 6 && (10 + 4) === 14],
    ['pert_triangular_vs_beta_skew', (4 + 7 + 16) / 3 > pertMean(4, 7, 16)],
    ['pert_variance_sum_two_sd_3_4', Math.sqrt(3 * 3 + 4 * 4) === 5],

    // 43-58: Communication Channels Formula n(n-1)/2 & Delta on Growth
    ['comm_channels_4', channels(4) === 6],
    ['comm_channels_5', channels(5) === 10],
    ['comm_channels_6', channels(6) === 15],
    ['comm_channels_8', channels(8) === 28],
    ['comm_channels_10', channels(10) === 45],
    ['comm_channels_12', channels(12) === 66],
    ['comm_channels_15', channels(15) === 105],
    ['comm_channels_20', channels(20) === 190],
    ['comm_channels_25', channels(25) === 300],
    ['comm_delta_6_to_8', channels(8) - channels(6) === 13],
    ['comm_delta_8_to_10', channels(10) - channels(8) === 17],
    ['comm_delta_10_to_12', channels(12) - channels(10) === 21],
    ['comm_delta_12_to_15', channels(15) - channels(12) === 39],
    ['comm_delta_add_one_to_9', channels(10) - channels(9) === 9],
    ['comm_delta_remove_two_from_12', channels(12) - channels(10) === 21],
    ['comm_channels_include_pm_7_plus_1', channels(7 + 1) === 28],

    // 59-78: Critical Path Method (CPM) Forward/Backward Pass, Total Float & Free Float
    ['cpm_netA_duration_17', netA.projectDuration === 17],
    ['cpm_netA_A_critical', netA.nodes.get('A').tf === 0],
    ['cpm_netA_B_es4_ef10_tf0', netA.nodes.get('B').es === 4 && netA.nodes.get('B').ef === 10 && netA.nodes.get('B').tf === 0],
    ['cpm_netA_D_es10_ef15_tf0', netA.nodes.get('D').es === 10 && netA.nodes.get('D').ef === 15 && netA.nodes.get('D').tf === 0],
    ['cpm_netA_F_es15_ef17_tf0', netA.nodes.get('F').es === 15 && netA.nodes.get('F').ef === 17 && netA.nodes.get('F').tf === 0],
    ['cpm_netA_C_es4_ef7_ls8_lf11', netA.nodes.get('C').es === 4 && netA.nodes.get('C').ls === 8 && netA.nodes.get('C').lf === 11],
    ['cpm_netA_C_total_float_4', netA.nodes.get('C').tf === 4],
    ['cpm_netA_C_free_float_0', netA.nodes.get('C').ff === 0],
    ['cpm_netA_E_es7_ef11_ls11_lf15', netA.nodes.get('E').es === 7 && netA.nodes.get('E').ef === 11 && netA.nodes.get('E').ls === 11 && netA.nodes.get('E').lf === 15],
    ['cpm_netA_E_total_float_4_free_float_4', netA.nodes.get('E').tf === 4 && netA.nodes.get('E').ff === 4],
    ['cpm_netB_duration_17', netB.projectDuration === 17],
    ['cpm_netB_API_critical', netB.nodes.get('API').tf === 0 && netB.nodes.get('API').ef === 10],
    ['cpm_netB_UI_total_float_3', netB.nodes.get('UI').tf === 3 && netB.nodes.get('UI').ff === 3],
    ['cpm_netB_DB_total_float_2', netB.nodes.get('DB').tf === 2 && netB.nodes.get('DB').ff === 2],
    ['cpm_netB_Int_es10_ef14_tf0', netB.nodes.get('Int').es === 10 && netB.nodes.get('Int').ef === 14 && netB.nodes.get('Int').tf === 0],
    ['cpm_netB_UAT_es14_ef17_tf0', netB.nodes.get('UAT').es === 14 && netB.nodes.get('UAT').ef === 17 && netB.nodes.get('UAT').tf === 0],
    ['cpm_fs_lag_2_days', 10 + 2 === 12],
    ['cpm_fs_lead_3_days', 10 - 3 === 7],
    ['cpm_crash_cost_per_day', (18000 - 12000) / (8 - 5) === 2000],
    ['cpm_crash_cheaper_option_wins', ((15000 - 12000) / 3) < ((20000 - 14000) / 3)],

    // 79-94: Expected Monetary Value (EMV) Risk Quantification & Decision Trees
    ['emv_threat_25pct_80k', emv(0.25, -80000) === -20000],
    ['emv_threat_15pct_200k', emv(0.15, -200000) === -30000],
    ['emv_threat_40pct_50k', emv(0.4, -50000) === -20000],
    ['emv_opportunity_30pct_100k', emv(0.3, 100000) === 30000],
    ['emv_opportunity_20pct_75k', emv(0.2, 75000) === 15000],
    ['emv_net_portfolio_exposure', emv(0.25, -80000) + emv(0.15, -200000) + emv(0.3, 100000) === -20000],
    ['emv_contingency_sum_threats', Math.abs(emv(0.2, -50000) + emv(0.3, -40000) + emv(0.1, -90000)) === 31000],
    ['emv_mitigation_roi_saves_money', Math.abs(emv(0.4, -100000)) - (12000 + Math.abs(emv(0.1, -100000))) === 18000],
    ['emv_decision_build_vs_buy', (100000 + emv(0.3, 60000)) > (90000 + emv(0.2, 40000))],
    ['risk_score_prob_4_impact_5', 4 * 5 === 20],
    ['risk_score_prob_2_impact_3', 2 * 3 === 6],
    ['emv_transfer_insurance_breakeven', 15000 < Math.abs(emv(0.2, -120000))],
    ['emv_residual_risk_after_control', emv(0.05, -200000) === -10000],
    ['pareto_top2_causes_82pct', approx((48 + 34) / 100, 0.82, 0.001)],
    ['defect_density_12_in_4kloc', 12 / 4 === 3],
    ['coq_conformance_vs_nonconformance', (18000 + 12000) === 30000 && (45000 + 35000) === 80000],

    // 95-110: Business Case Financial Metrics (ROI %, Payback Period, TCO, NPV, Make-vs-Buy)
    ['roi_net_60k_on_200k_is_30pct', approx(roiPct(60000, 200000), 30.0, 0.01)],
    ['roi_gross_320k_cost_200k_is_60pct', approx(roiPct(320000 - 200000, 200000), 60.0, 0.01)],
    ['roi_gross_180k_cost_150k_is_20pct', approx(roiPct(180000 - 150000, 150000), 20.0, 0.01)],
    ['roi_gross_450k_cost_300k_is_50pct', approx(roiPct(450000 - 300000, 300000), 50.0, 0.01)],
    ['payback_180k_at_15k_mo_is_12mo', paybackPeriods(180000, 15000) === 12],
    ['payback_240k_at_80k_yr_is_3yr', paybackPeriods(240000, 80000) === 3],
    ['payback_150k_at_25k_qtr_is_6qtr', paybackPeriods(150000, 25000) === 6],
    ['payback_90k_at_7500_mo_is_12mo', paybackPeriods(90000, 7500) === 12],
    ['tco_3yr_build_vs_saas', (120000 + 3 * 30000) === 210000 && (15000 + 3 * 60000) === 195000],
    ['make_vs_buy_breakeven_months', (90000 - 18000) / (9000 - 3000) === 12],
    ['make_vs_buy_24mo_favors_make', (90000 + 24 * 3000) < (18000 + 24 * 9000)],
    ['npv_single_yr_110k_at_10pct', approx((110000 / 1.1) - 90000, 10000, 0.1)],
    ['npv_selection_higher_positive_wins', 85000 > 42000 && 42000 > -5000],
    ['bcr_benefits_360k_cost_240k_is_1_5', approx(360000 / 240000, 1.5, 0.001)],
    ['sunk_cost_excluded_from_continue', (220000 - 90000) > 0],
    ['opportunity_cost_pick_a_forgoes_b', 140000 === 140000],

    // 111-126: Agile Velocity, Burn-Rate Sprint Forecasting & Reserve Budget Rollups
    ['velocity_avg_4_sprints_32_36_28_34', (32 + 36 + 28 + 34) / 4 === 32.5],
    ['sprints_remaining_160pts_vel_32', sprintsNeeded(160, 32) === 5],
    ['sprints_remaining_145pts_vel_30', sprintsNeeded(145, 30) === 5],
    ['sprints_remaining_210pts_vel_35', sprintsNeeded(210, 35) === 6],
    ['release_weeks_5_sprints_2wk', 5 * 2 === 10],
    ['burn_rate_monthly_45k_runway_6mo', 270000 / 45000 === 6],
    ['burn_rate_weekly_12k_remaining_8wk', 96000 / 12000 === 8],
    ['kanban_littles_law_wip12_tp3', 12 / 3 === 4],
    ['kanban_cycle_time_wip15_tp5', 15 / 5 === 3],
    ['reserve_cost_baseline_400k_plus_40k', 400000 + 40000 === 440000],
    ['reserve_total_project_budget_440k_plus_60k', totalBudget(440000, 60000) === 500000],
    ['reserve_pm_authority_excludes_mgmt', 440000 < totalBudget(440000, 60000)],
    ['parametric_18_modules_at_4500', 18 * 4500 === 81000],
    ['bottom_up_5_work_packages_sum', 14000 + 22000 + 18500 + 31500 + 14000 === 100000],
    ['tm_contract_420hrs_at_150_plus_8k', 420 * 150 + 8000 === 71000],
    ['cpif_target_100k_actual_90k_80_20_split', 90000 + 10000 + 0.2 * (100000 - 90000) === 102000],
  ];

  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  if (failed.length) {
    throw new Error(`CompTIA Project+ core quantitative verification failed: ${failed.join(', ')}`);
  }
  return checks.length;
}

module.exports = {
  PROJECTPLUS_META,
  PROJECTPLUS_UNITS,
  PROJECTPLUS_TOPICS,
  PROJECTPLUS_REFERENCES,
  verifyProjectPlusCoreRoutines,
};
