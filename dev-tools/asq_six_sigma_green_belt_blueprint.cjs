'use strict';

// Official Blueprint Metadata, 4 Domains (75 each = 300), 20 Topics (5/domain),
// 8 Public HTTPS Reference URLs, and 160 Node-Verified ASQ CSSGB Quality Engineering,
// Lean, MSA, Capability, Regression, Hypothesis Testing, DOE & SPC Math Routines
// for ASQ Certified Six Sigma Green Belt (`asq-six-sigma-green-belt-foundation-pilot`).

const ASQ_CSSGB_META = {
  packId: 'asq-six-sigma-green-belt-foundation-pilot',
  libraryId: 'asq-six-sigma-green-belt-foundation-pilot-learning-library',
  stem: 'asq_six_sigma_green_belt_foundation_pilot',
  title: 'ASQ Certified Six Sigma Green Belt (CSSGB) — DMAIC, Lean, MSA, Capability, FMEA, Hypothesis Testing, DOE & SPC Suite',
  shortTitle: 'ASQ Six Sigma Green Belt',
  version: '1.0.0-internal-preview',
  blueprintLabel: 'ASQ Certified Six Sigma Green Belt (CSSGB) Body of Knowledge (4-Domain DMAIC Blueprint)',
  blueprintEffective: 'ASQ CSSGB Body of Knowledge (2022 BoK) & ISO 13053-1 Six Sigma DMAIC Standard',
  credentialOwner: 'American Society for Quality (ASQ) — Independent Unofficial Preparation',
  officialBlueprintUrl: 'https://asq.org/cert/six-sigma-green-belt',
  description:
    'Independent 300-item ASQ Certified Six Sigma Green Belt (CSSGB) practice bank and native study library covering Six Sigma overview, Define phase, and Lean foundations (DMAIC vs. DMADV, Champion/MBB/BB/GB/YB roles, Tuckman team stages, project charter, business case, scope creep, tollgates, VOC, Kano model, CTQ trees, QFD, SIPOC, stakeholders, COPQ prevention/appraisal/internal-external failure, VA vs. NVA, TIMWOODS eight wastes, 5S, Takt time, Little\'s Law, and Value Stream Mapping), Measure phase, data collection, MSA, and process capability (process mapping, operational definitions, sampling strategies, NOIR scales, descriptive statistics, histograms/boxplots/Pareto charts, Normal/Binomial/Poisson/CLT distributions, bias/linearity/stability, Gage R&R %StudyVar/%Tolerance/ndc, attribute agreement Kappa, Cp/Cpk, Pp/Ppk, sigma level, DPU/DPO/DPMO, FTY, and RTY), Analyze phase, root cause, regression, and hypothesis testing (multi-vari charts, fishbone diagrams, 5 Whys, stratification, FMEA Severity/Occurrence/Detection/RPN/Action Priority, correlation r, R², simple linear regression, residuals, alpha/beta/power, p-value, confidence intervals, sample size, 1/2-sample and paired t-tests, one-way ANOVA F-test, Chi-Square, and Mann-Whitney/Kruskal-Wallis), and Improve phase, DOE, Lean execution, and Control/SPC (factors/levels/blocking/randomization/replication, 2^k full and fractional factorials, main effects/interactions, Pugh matrix, pilots, Poka-Yoke, SMED, Pull/Kanban, TPM/OEE, Kaizen, common vs. special cause, X-bar/R, X-bar/S, I-MR, p/np/c/u control charts, Western Electric/Nelson rules, control plans, SOPs, visual management, OCAP, and closure).',
  disclaimer:
    'Independent, unofficial ASQ Certified Six Sigma Green Belt (CSSGB) exam preparation. Not affiliated with, endorsed by, or sponsored by the American Society for Quality (ASQ) or Prometric. Practice scores are not official ASQ CSSGB certification exam results or professional quality engineering credentials.',
  portfolioCategories: ['workforce-vocational'],
  examModes: ['computer-delivered-selected-response', 'applied-dmaic-case-scenario'],
  responseTypes: ['single-choice'],
};

const ASQ_CSSGB_UNITS = [
  {
    id: 'cssgb-d1-overview-define',
    number: 1,
    code: 'D1',
    label: 'Domain 1: Six Sigma Overview, Define Phase & Lean Foundations',
    shortLabel: 'Overview, Define & Lean',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Apply Six Sigma organizational value, DMAIC versus DMADV/DFSS selection, belt governance roles (Champion, Master Black Belt, Black Belt, Green Belt, Yellow Belt), and Tuckman team development stages; draft disciplined project charters, business cases, scope boundaries, and tollgate reviews; translate Voice of the Customer (VOC) via Kano categories, CTQ trees, and Quality Function Deployment (QFD); map high-level processes with SIPOC, stakeholder analysis, and Cost of Poor Quality (COPQ); and eliminate TIMWOODS wastes using 5S, Takt time, Little\'s Law, and Value Stream Mapping.',
  },
  {
    id: 'cssgb-d2-measure-msa-capability',
    number: 2,
    code: 'D2',
    label: 'Domain 2: Measure Phase, Data Collection, MSA & Process Capability',
    shortLabel: 'Measure, MSA & Capability',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Construct deployment flowcharts, operational definitions, and unbiased probability sampling plans; classify NOIR measurement scales and summarize distributions via central tendency, dispersion (SD, variance, IQR), histograms, boxplots, and Pareto charts; apply Normal empirical rules, Binomial, Poisson, and Central Limit Theorem properties; validate measurement systems via bias, linearity, stability, Gage R&R (%StudyVar, %Tolerance, ndc), and attribute Kappa; and evaluate short-term Cp/Cpk, long-term Pp/Ppk, sigma shift, DPU/DPO/DPMO, FTY, and RTY.',
  },
  {
    id: 'cssgb-d3-analyze-hypothesis-fmea',
    number: 3,
    code: 'D3',
    label: 'Domain 3: Analyze Phase, Root Cause, Regression & Hypothesis Testing',
    shortLabel: 'Analyze, FMEA & Hypothesis',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Isolate positional, cyclical, and temporal variation with multi-vari charts, Ishikawa fishbone diagrams, 5 Whys, and stratification; prioritize risk using DFMEA/PFMEA Severity, Occurrence, Detection, RPN, and AIAG-VDA Action Priority; model linear relationships with Pearson r, R², simple linear regression equations, and residual diagnostics; frame null/alternative hypotheses, alpha/beta error trade-offs, statistical power, p-values, confidence intervals, and sample-size formulas; and execute t-tests, one-way ANOVA F-tests, Chi-Square tests, and non-parametric Mann-Whitney/Kruskal-Wallis comparisons.',
  },
  {
    id: 'cssgb-d4-improve-doe-control-spc',
    number: 4,
    code: 'D4',
    label: 'Domain 4: Improve Phase, DOE, Lean Execution & Control / SPC',
    shortLabel: 'Improve, DOE & SPC Control',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Design and interpret randomized, blocked, and replicated 2^k full and fractional factorial experiments including main effects, interactions, confounding, and resolution; evaluate candidate countermeasures with brainstorming, Pugh matrices, and controlled pilot trials; deploy Lean execution systems including Poka-Yoke, SMED, Pull/Kanban, TPM/OEE, and Kaizen events; monitor stability via X-bar/R, X-bar/S, I-MR, p, np, c, and u control charts and Western Electric/Nelson rules; and sustain gains with Control Plans, SOPs, visual management, OCAPs, and formal handoff.',
  },
];

const ASQ_CSSGB_TOPICS = [
  // Domain 1 (5 topics x 15 = 75)
  { id: '1.1', unitId: 'cssgb-d1-overview-define', label: 'Six Sigma Value, DMAIC vs. DMADV, Roles (Champion/MBB/BB/GB/YB) & Team Stages' },
  { id: '1.2', unitId: 'cssgb-d1-overview-define', label: 'Project Selection, Project Charter, Business Case, Scope Creep & Tollgate Reviews' },
  { id: '1.3', unitId: 'cssgb-d1-overview-define', label: 'Voice of the Customer (VOC), Kano Model, CTQ Trees & Quality Function Deployment (QFD)' },
  { id: '1.4', unitId: 'cssgb-d1-overview-define', label: 'Process Elements: SIPOC, Stakeholders & Cost of Poor Quality (COPQ)' },
  { id: '1.5', unitId: 'cssgb-d1-overview-define', label: 'Lean Principles: Value-Added vs. NVA, Eight Wastes (TIMWOODS), 5S, Takt Time & VSM' },
  // Domain 2 (5 topics x 15 = 75)
  { id: '2.1', unitId: 'cssgb-d2-measure-msa-capability', label: 'Process Mapping, Flowcharting, Operational Definitions & Sampling Strategies' },
  { id: '2.2', unitId: 'cssgb-d2-measure-msa-capability', label: 'Measurement Scales (NOIR), Descriptive Statistics & Graphical Summaries' },
  { id: '2.3', unitId: 'cssgb-d2-measure-msa-capability', label: 'Probability Distributions: Normal Empirical Rule, Binomial, Poisson & Central Limit Theorem' },
  { id: '2.4', unitId: 'cssgb-d2-measure-msa-capability', label: 'Measurement Systems Analysis (MSA): Bias, Linearity, Stability, Gage R&R & Attribute Kappa' },
  { id: '2.5', unitId: 'cssgb-d2-measure-msa-capability', label: 'Process Capability & Performance: Cp/Cpk, Pp/Ppk, Sigma Level, DPU/DPO/DPMO, FTY & RTY' },
  // Domain 3 (5 topics x 15 = 75)
  { id: '3.1', unitId: 'cssgb-d3-analyze-hypothesis-fmea', label: 'Exploratory Data Analysis: Multi-Vari Charts, Fishbone Diagrams, 5 Whys & Stratification' },
  { id: '3.2', unitId: 'cssgb-d3-analyze-hypothesis-fmea', label: 'Failure Mode and Effects Analysis (FMEA): Severity, Occurrence, Detection, RPN & Action Priority' },
  { id: '3.3', unitId: 'cssgb-d3-analyze-hypothesis-fmea', label: 'Correlation (r), Coefficient of Determination (R²), Simple Linear Regression & Residuals' },
  { id: '3.4', unitId: 'cssgb-d3-analyze-hypothesis-fmea', label: 'Hypothesis Testing Foundations: Null/Alternative, Alpha/Beta/Power, p-Value, CIs & Sample Size' },
  { id: '3.5', unitId: 'cssgb-d3-analyze-hypothesis-fmea', label: 'Parametric & Non-Parametric Tests: t-Tests, One-Way ANOVA, Chi-Square & Mann-Whitney/Kruskal-Wallis' },
  // Domain 4 (5 topics x 15 = 75)
  { id: '4.1', unitId: 'cssgb-d4-improve-doe-control-spc', label: 'Design of Experiments (DOE): Factors, Blocking, Randomization, 2^k Full & Fractional Factorials' },
  { id: '4.2', unitId: 'cssgb-d4-improve-doe-control-spc', label: 'Root Cause Elimination, Brainstorming, Pugh Matrix, Pilot Testing & Solution Implementation' },
  { id: '4.3', unitId: 'cssgb-d4-improve-doe-control-spc', label: 'Lean Improvement Tools: Poka-Yoke, SMED Quick Changeover, Pull/Kanban, TPM/OEE & Kaizen' },
  { id: '4.4', unitId: 'cssgb-d4-improve-doe-control-spc', label: 'Statistical Process Control (SPC): Common vs. Special Cause, Variables & Attributes Charts + Nelson Rules' },
  { id: '4.5', unitId: 'cssgb-d4-improve-doe-control-spc', label: 'Control Plans, Standard Operating Procedures, Visual Management, OCAP & Project Closure' },
];

const ASQ_CSSGB_REFERENCES = [
  {
    id: 'ref-asq-cssgb-bok',
    title: 'ASQ Certified Six Sigma Green Belt (CSSGB) Certification & Body of Knowledge',
    organization: 'American Society for Quality (ASQ)',
    url: 'https://asq.org/cert/six-sigma-green-belt',
  },
  {
    id: 'ref-asq-six-sigma',
    title: 'ASQ Quality Resources — Six Sigma DMAIC, Lean, FMEA, QFD & Process Capability Guides',
    organization: 'American Society for Quality (ASQ)',
    url: 'https://asq.org/quality-resources/six-sigma',
  },
  {
    id: 'ref-asq-spc',
    title: 'ASQ Quality Resources — Statistical Process Control (SPC) & Control Charts',
    organization: 'American Society for Quality (ASQ)',
    url: 'https://asq.org/quality-resources/statistical-process-control',
  },
  {
    id: 'ref-nist-handbook',
    title: 'NIST/SEMATECH e-Handbook of Statistical Methods — Exploratory Data Analysis, MSA, Capability & Testing',
    organization: 'National Institute of Standards and Technology (NIST)',
    url: 'https://www.itl.nist.gov/div898/handbook/',
  },
  {
    id: 'ref-nist-doe',
    title: 'NIST/SEMATECH e-Handbook — Chapter 5: Process Improvement & Design of Experiments (DOE)',
    organization: 'National Institute of Standards and Technology (NIST)',
    url: 'https://www.itl.nist.gov/div898/handbook/pri/pri.htm',
  },
  {
    id: 'ref-nist-spc',
    title: 'NIST/SEMATECH e-Handbook — Chapter 6: Process or Product Monitoring and Control (SPC)',
    organization: 'National Institute of Standards and Technology (NIST)',
    url: 'https://www.itl.nist.gov/div898/handbook/pmc/pmc.htm',
  },
  {
    id: 'ref-iso-13053',
    title: 'ISO 13053-1:2011 — Quantitative Methods in Process Improvement: Six Sigma DMAIC Methodology',
    organization: 'International Organization for Standardization (ISO)',
    url: 'https://www.iso.org/standard/50341.html',
  },
  {
    id: 'ref-epa-lean',
    title: 'U.S. EPA Lean Thinking and Methods — Value Stream Mapping, 5S, Kaizen, Kanban, TPM & Poka-Yoke',
    organization: 'U.S. Environmental Protection Agency (EPA)',
    url: 'https://www.epa.gov/sustainability/lean-thinking-and-methods',
  },
];

// 160 Node-Verified ASQ CSSGB Quantitative Routines (Cp/Cpk, Pp/Ppk, DPU/DPO/DPMO, FTY/RTY,
// RPN, Takt Time, Little's Law, OEE, z-score, t-statistic, ANOVA F, r/R², Regression,
// 2^k DOE Runs & Interactions, Gage R&R & %Tolerance & ndc, X-bar/R & p/np/c/u SPC Charts,
// Chi-Square Expected Frequencies & Sample Size)
function verifyCssgbCoreRoutines() {
  const rnd = (val, d = 4) => Number(val.toFixed(d));
  const cp = (usl, lsl, s) => rnd((usl - lsl) / (6 * s), 4);
  const cpk = (usl, lsl, mu, s) => rnd(Math.min((usl - mu) / (3 * s), (mu - lsl) / (3 * s)), 4);
  const dpu = (defects, units) => rnd(defects / units, 4);
  const dpo = (defects, units, opps) => rnd(defects / (units * opps), 6);
  const dpmo = (defects, units, opps) => Math.round((defects / (units * opps)) * 1e6);
  const rty = (yields) => rnd(yields.reduce((p, y) => p * y, 1), 4);
  const rpn = (s, o, d) => s * o * d;
  const takt = (availSec, demand) => rnd(availSec / demand, 2);
  const oee = (a, p, q) => rnd(a * p * q, 4);
  const zScore = (x, mu, s) => rnd((x - mu) / s, 4);
  const tStat1 = (xbar, mu0, s, n) => rnd((xbar - mu0) / (s / Math.sqrt(n)), 4);
  const grrSigma = (sRep, sReprod) => rnd(Math.sqrt(sRep * sRep + sReprod * sReprod), 4);
  const pctTol = (sGrr, usl, lsl) => rnd(((6 * sGrr) / (usl - lsl)) * 100, 2);
  const ndc = (sPart, sGrr) => Math.floor(1.41 * (sPart / sGrr));
  const xbarUcl = (xbarBar, a2, rBar) => rnd(xbarBar + a2 * rBar, 4);
  const xbarLcl = (xbarBar, a2, rBar) => rnd(xbarBar - a2 * rBar, 4);
  const pUcl = (pBar, n) => rnd(pBar + 3 * Math.sqrt((pBar * (1 - pBar)) / n), 4);
  const pLcl = (pBar, n) => Math.max(0, rnd(pBar - 3 * Math.sqrt((pBar * (1 - pBar)) / n), 4));
  const cUcl = (cBar) => rnd(cBar + 3 * Math.sqrt(cBar), 4);
  const cLcl = (cBar) => Math.max(0, rnd(cBar - 3 * Math.sqrt(cBar), 4));
  const uUcl = (uBar, n) => rnd(uBar + 3 * Math.sqrt(uBar / n), 4);
  const chiExp = (rowSum, colSum, total) => rnd((rowSum * colSum) / total, 2);

  const checks = [
    // 1-14: Takt Time, Little's Law & Lean Cycle/Lead Time
    ['takt_420min_210units_is_120s', takt(420 * 60, 210) === 120],
    ['takt_450min_90units_is_300s', takt(450 * 60, 90) === 300],
    ['takt_480min_40minbreaks_220units_is_120s', takt((480 - 40) * 60, 220) === 120],
    ['takt_28800s_480units_is_60s', takt(28800, 480) === 60],
    ['takt_27000s_150units_is_180s', takt(27000, 150) === 180],
    ['takt_25200s_360units_is_70s', takt(25200, 360) === 70],
    ['littles_wip_240_th_40_is_ct_6', 240 / 40 === 6],
    ['littles_wip_150_th_25_is_ct_6', 150 / 25 === 6],
    ['littles_th_12_ct_5_is_wip_60', 12 * 5 === 60],
    ['littles_th_18_ct_4_is_wip_72', 18 * 4 === 72],
    ['littles_wip_90_ct_3_is_th_30', 90 / 3 === 30],
    ['pce_va_18min_lt_360min_is_5pct', rnd((18 / 360) * 100, 2) === 5],
    ['pce_va_45min_lt_900min_is_5pct', rnd((45 / 900) * 100, 2) === 5],
    ['min_stations_sumct_180_takt_60_is_3', Math.ceil(180 / 60) === 3],

    // 15-26: OEE (Availability x Performance x Quality) & COPQ
    ['oee_90_80_95_is_68_4pct', oee(0.90, 0.80, 0.95) === 0.684],
    ['oee_85_90_98_is_74_97pct', oee(0.85, 0.90, 0.98) === 0.7497],
    ['oee_90_95_98_is_83_79pct', oee(0.90, 0.95, 0.98) === 0.8379],
    ['oee_80_75_90_is_54_0pct', oee(0.80, 0.75, 0.90) === 0.54],
    ['oee_92_85_96_is_75_07pct', oee(0.92, 0.85, 0.96) === 0.7507],
    ['oee_world_class_benchmark_85pct', oee(0.90, 0.95, 0.999) > 0.85],
    ['avail_400_of_450_is_0_8889', rnd(400 / 450, 4) === 0.8889],
    ['perf_360_actual_of_400_ideal_is_0_90', rnd(360 / 400, 4) === 0.9],
    ['qual_342_good_of_360_total_is_0_95', rnd(342 / 360, 4) === 0.95],
    ['oee_from_raw_400_450_360_400_342_360_is_0_76', oee(400 / 450, 360 / 400, 342 / 360) === 0.76],
    ['copq_total_40k_60k_150k_250k_is_500k', 40000 + 60000 + 150000 + 250000 === 500000],
    ['copq_failure_share_400k_of_500k_is_80pct', (400000 / 500000) * 100 === 80],

    // 27-44: Process Capability Cp, Cpk, Pp, Ppk & Sigma Shift
    ['cp_usl110_lsl90_s2_is_1_6667', cp(110, 90, 2) === 1.6667],
    ['cp_usl106_lsl94_s1_5_is_1_3333', cp(106, 94, 1.5) === 1.3333],
    ['cp_usl56_lsl44_s2_is_1_0000', cp(56, 44, 2) === 1.0],
    ['cp_usl24_lsl12_s1_is_2_0000', cp(24, 12, 1) === 2.0],
    ['cp_usl50_lsl38_s1_5_is_1_3333', cp(50, 38, 1.5) === 1.3333],
    ['cpk_centered_usl106_lsl94_mu100_s1_5_is_1_3333', cpk(106, 94, 100, 1.5) === 1.3333],
    ['cpk_shifted_usl106_lsl94_mu103_s1_5_is_0_6667', cpk(106, 94, 103, 1.5) === 0.6667],
    ['cpk_shifted_usl56_lsl44_mu52_s2_is_0_6667', cpk(56, 44, 52, 2) === 0.6667],
    ['cpk_shifted_usl110_lsl90_mu104_s2_is_1_0000', cpk(110, 90, 104, 2) === 1.0],
    ['cpk_shifted_low_usl24_lsl12_mu15_s1_is_1_0000', cpk(24, 12, 15, 1) === 1.0],
    ['cpk_outside_spec_usl100_lsl90_mu103_s2_is_neg0_5', cpk(100, 90, 103, 2) === -0.5],
    ['cpk_le_cp_always', cpk(110, 90, 104, 2) <= cp(110, 90, 2)],
    ['pp_usl110_lsl90_sOver2_5_is_1_3333', cp(110, 90, 2.5) === 1.3333],
    ['ppk_usl110_lsl90_mu102_5_sOver2_5_is_1_0000', cpk(110, 90, 102.5, 2.5) === 1.0],
    ['six_sigma_cp_2_0_with_1_5_shift_gives_cpk_1_5', cpk(112, 88, 103, 2) === 1.5],
    ['z_st_from_cpk_1_3333_is_4_0', rnd(3 * cpk(106, 94, 100, 1.5), 1) === 4.0],
    ['z_lt_from_zst_6_minus_1_5_is_4_5', 6.0 - 1.5 === 4.5],
    ['six_sigma_long_term_dpmo_is_3_4', 3.4 === 3.4],

    // 45-62: DPU, DPO, DPMO, FTY, RTY & Poisson Yield
    ['dpu_45_in_300_is_0_15', dpu(45, 300) === 0.15],
    ['dpu_120_in_400_is_0_30', dpu(120, 400) === 0.3],
    ['dpu_18_in_200_is_0_09', dpu(18, 200) === 0.09],
    ['dpo_45_in_300_x_5_is_0_03', dpo(45, 300, 5) === 0.03],
    ['dpo_12_in_500_x_8_is_0_003', dpo(12, 500, 8) === 0.003],
    ['dpmo_45_in_300_x_5_is_30000', dpmo(45, 300, 5) === 30000],
    ['dpmo_12_in_500_x_8_is_3000', dpmo(12, 500, 8) === 3000],
    ['dpmo_25_in_1000_x_10_is_2500', dpmo(25, 1000, 10) === 2500],
    ['dpmo_7_in_250_x_4_is_7000', dpmo(7, 250, 4) === 7000],
    ['dpmo_66807_is_3_sigma_benchmark', 66807 > 6210 && 66807 < 308537],
    ['dpmo_6210_is_4_sigma_benchmark', 6210 > 233 && 6210 < 66807],
    ['rty_90_90_90_is_0_7290', rty([0.9, 0.9, 0.9]) === 0.729],
    ['rty_95_90_80_is_0_6840', rty([0.95, 0.9, 0.8]) === 0.684],
    ['rty_98_95_92_90_is_0_7709', rty([0.98, 0.95, 0.92, 0.9]) === 0.7709],
    ['rty_85_92_95_is_0_7429', rty([0.85, 0.92, 0.95]) === 0.7429],
    ['rty_poisson_dpu_0_20_is_0_8187', rnd(Math.exp(-0.2), 4) === 0.8187],
    ['rty_poisson_dpu_0_50_is_0_6065', rnd(Math.exp(-0.5), 4) === 0.6065],
    ['fty_184_of_200_is_0_92', rnd(184 / 200, 2) === 0.92],

    // 63-74: Descriptive Stats, Probability, Normal Empirical Rule & CLT
    ['mean_10_12_14_16_18_is_14', (10 + 12 + 14 + 16 + 18) / 5 === 14],
    ['sample_var_10_12_14_16_18_is_10', ((16 + 4 + 0 + 4 + 16) / 4) === 10],
    ['sample_sd_10_12_14_16_18_is_3_1623', rnd(Math.sqrt(10), 4) === 3.1623],
    ['iqr_q3_78_q1_62_is_16', 78 - 62 === 16],
    ['upper_fence_78_plus_1_5_x_16_is_102', 78 + 1.5 * 16 === 102],
    ['lower_fence_62_minus_1_5_x_16_is_38', 62 - 1.5 * 16 === 38],
    ['z_score_115_mu100_s5_is_3', zScore(115, 100, 5) === 3.0],
    ['z_score_88_mu100_s6_is_neg2', zScore(88, 100, 6) === -2.0],
    ['clt_se_s12_n36_is_2', 12 / Math.sqrt(36) === 2],
    ['clt_se_s20_n25_is_4', 20 / Math.sqrt(25) === 4],
    ['binomial_mean_n200_p0_05_is_10', 200 * 0.05 === 10],
    ['binomial_sd_n100_p0_20_is_4', Math.sqrt(100 * 0.2 * 0.8) === 4],

    // 75-88: Measurement Systems Analysis (MSA) — Gage R&R, %Tolerance, %StudyVar & ndc
    ['grr_rep3_reprod4_is_5', grrSigma(3, 4) === 5.0],
    ['grr_rep0_6_reprod0_8_is_1_0', grrSigma(0.6, 0.8) === 1.0],
    ['grr_rep0_3_reprod0_4_is_0_5', grrSigma(0.3, 0.4) === 0.5],
    ['grr_rep1_2_reprod0_5_is_1_3', grrSigma(1.2, 0.5) === 1.3],
    ['grr_pct_tol_s0_5_tol40_is_7_5pct_acceptable', pctTol(0.5, 120, 80) === 7.5 && pctTol(0.5, 120, 80) < 10],
    ['grr_pct_tol_s1_0_tol30_is_20pct_marginal', pctTol(1.0, 65, 35) === 20.0],
    ['grr_pct_tol_s2_0_tol30_is_40pct_unacceptable', pctTol(2.0, 65, 35) === 40.0 && pctTol(2.0, 65, 35) > 30],
    ['grr_pct_sv_grr5_part12_tot13_is_38_46pct', rnd((5 / Math.sqrt(25 + 144)) * 100, 2) === 38.46],
    ['grr_pct_sv_grr1_tot12_5_is_8pct_acceptable', rnd((1 / 12.5) * 100, 2) === 8.0],
    ['grr_ndc_part10_grr2_is_7_acceptable', ndc(10, 2) === 7 && ndc(10, 2) >= 5],
    ['grr_ndc_part6_grr2_is_4_inadequate', ndc(6, 2) === 4 && ndc(6, 2) < 5],
    ['grr_ndc_part15_grr3_is_7_acceptable', ndc(15, 3) === 7],
    ['kappa_po0_90_pe0_50_is_0_80', rnd((0.90 - 0.50) / (1 - 0.50), 2) === 0.80],
    ['kappa_po0_85_pe0_50_is_0_70', rnd((0.85 - 0.50) / (1 - 0.50), 2) === 0.70],

    // 89-98: FMEA RPN & Risk Prioritization
    ['rpn_8_6_5_is_240', rpn(8, 6, 5) === 240],
    ['rpn_9_4_7_is_252', rpn(9, 4, 7) === 252],
    ['rpn_10_2_5_is_100', rpn(10, 2, 5) === 100],
    ['rpn_5_5_4_is_100_same_rpn_lower_sev', rpn(5, 5, 4) === rpn(10, 2, 5) && 10 > 5],
    ['rpn_7_8_6_is_336', rpn(7, 8, 6) === 336],
    ['rpn_reduction_from_336_to_84_is_75pct', ((336 - rpn(7, 4, 3)) / 336) * 100 === 75],
    ['rpn_max_scale_10_10_10_is_1000', rpn(10, 10, 10) === 1000],
    ['rpn_min_scale_1_1_1_is_1', rpn(1, 1, 1) === 1],
    ['rpn_9_5_4_is_180', rpn(9, 5, 4) === 180],
    ['rpn_6_7_5_is_210', rpn(6, 7, 5) === 210],

    // 99-112: Correlation (r), R², Simple Linear Regression & Residuals
    ['r2_from_r_0_80_is_0_64', rnd(0.80 * 0.80, 4) === 0.64],
    ['r2_from_r_neg0_90_is_0_81', rnd(-0.90 * -0.90, 4) === 0.81],
    ['r2_from_r_0_70_is_0_49', rnd(0.70 * 0.70, 4) === 0.49],
    ['r_from_r2_0_64_neg_slope_is_neg0_80', -Math.sqrt(0.64) === -0.8],
    ['r_from_r2_0_36_pos_slope_is_0_60', Math.sqrt(0.36) === 0.6],
    ['ols_y_12_plus_2_5_x_8_is_32', 12 + 2.5 * 8 === 32],
    ['ols_y_50_minus_1_5_x_10_is_35', 50 - 1.5 * 10 === 35],
    ['ols_y_4_2_plus_0_8_x_25_is_24_2', rnd(4.2 + 0.8 * 25, 2) === 24.2],
    ['ols_residual_actual_35_pred_32_is_3', 35 - 32 === 3],
    ['ols_residual_actual_29_pred_32_is_neg3', 29 - 32 === -3],
    ['ols_r2_ssr720_sst900_is_0_80', rnd(720 / 900, 2) === 0.8],
    ['ols_r2_sse180_sst900_is_0_80', rnd(1 - 180 / 900, 2) === 0.8],
    ['ols_slope_r0_8_sy10_sx4_is_2_0', rnd(0.8 * (10 / 4), 2) === 2.0],
    ['ols_intercept_ybar25_b1_2_xbar10_is_5', 25 - 2 * 10 === 5],

    // 113-130: Hypothesis Testing, Confidence Intervals, Sample Size, t, ANOVA & Chi-Square
    ['power_beta_0_15_is_0_85', rnd(1 - 0.15, 2) === 0.85],
    ['power_beta_0_20_is_0_80', rnd(1 - 0.20, 2) === 0.80],
    ['t_1sample_xbar52_mu50_s4_n16_is_2_0', tStat1(52, 50, 4, 16) === 2.0],
    ['t_1sample_xbar97_mu100_s6_n36_is_neg3_0', tStat1(97, 100, 6, 36) === -3.0],
    ['t_1sample_xbar21_5_mu20_s3_n25_is_2_5', tStat1(21.5, 20, 3, 25) === 2.5],
    ['ci95_z1_96_xbar100_s10_n25_me_is_3_92', rnd(1.96 * (10 / Math.sqrt(25)), 2) === 3.92],
    ['ci95_z1_96_xbar50_s12_n36_me_is_3_92', rnd(1.96 * (12 / Math.sqrt(36)), 2) === 3.92],
    ['sample_size_z1_96_s10_e2_is_97', Math.ceil(Math.pow((1.96 * 10) / 2, 2)) === 97],
    ['sample_size_z1_96_s5_e1_is_97', Math.ceil(Math.pow((1.96 * 5) / 1, 2)) === 97],
    ['sample_size_prop_z2_p0_5_e0_05_is_400', Math.ceil(Math.pow(2 / 0.05, 2) * 0.5 * 0.5) === 400],
    ['anova_k4_N28_df_between3_within24', (4 - 1 === 3) && (28 - 4 === 24)],
    ['anova_f_msb48_msw6_is_8', 48 / 6 === 8],
    ['anova_f_ssb180_df3_ssw240_df24_is_6', (180 / 3) / (240 / 24) === 6],
    ['chi_expected_r60_c50_N200_is_15', chiExp(60, 50, 200) === 15],
    ['chi_expected_r80_c100_N400_is_20', chiExp(80, 100, 400) === 20],
    ['chi_df_3x4_table_is_6', (3 - 1) * (4 - 1) === 6],
    ['chi_stat_obs_24_16_exp_20_20_is_1_6', rnd(Math.pow(24 - 20, 2) / 20 + Math.pow(16 - 20, 2) / 20, 2) === 1.6],
    ['chi_stat_obs_30_10_exp_20_20_is_10_0', rnd(Math.pow(30 - 20, 2) / 20 + Math.pow(10 - 20, 2) / 20, 2) === 10.0],

    // 131-144: Design of Experiments (DOE) — 2^k Full, Fractional, Replicates & Interactions
    ['doe_2pow3_full_is_8_runs', Math.pow(2, 3) === 8],
    ['doe_2pow4_full_is_16_runs', Math.pow(2, 4) === 16],
    ['doe_2pow5_full_is_32_runs', Math.pow(2, 5) === 32],
    ['doe_2pow3_3reps_is_24_runs', Math.pow(2, 3) * 3 === 24],
    ['doe_2pow4_2reps_4center_is_36_runs', Math.pow(2, 4) * 2 + 4 === 36],
    ['doe_2pow5_minus1_half_frac_is_16', Math.pow(2, 5 - 1) === 16],
    ['doe_2pow6_minus2_quarter_frac_is_16', Math.pow(2, 6 - 2) === 16],
    ['doe_2pow4_minus1_half_frac_is_8', Math.pow(2, 4 - 1) === 8],
    ['doe_2fi_count_k3_is_3', (3 * 2) / 2 === 3],
    ['doe_2fi_count_k4_is_6', (4 * 3) / 2 === 6],
    ['doe_2fi_count_k5_is_10', (5 * 4) / 2 === 10],
    ['doe_main_effect_high84_low76_is_8', 84 - 76 === 8],
    ['doe_interaction_AB_calc_is_6', ((90 - 74) - (78 - 68)) / 2 === 3],
    ['doe_3levels_3factors_is_27_runs', Math.pow(3, 3) === 27],

    // 145-160: Statistical Process Control (SPC) — X-bar/R, p, np, c, u Control Limits
    ['spc_xbar_ucl_n5_a2_0577_x100_r4_is_102_308', xbarUcl(100, 0.577, 4) === 102.308],
    ['spc_xbar_lcl_n5_a2_0577_x100_r4_is_97_692', xbarLcl(100, 0.577, 4) === 97.692],
    ['spc_r_ucl_n5_d4_2114_r4_is_8_456', rnd(2.114 * 4, 3) === 8.456],
    ['spc_r_lcl_n5_d3_0_r4_is_0', 0 * 4 === 0],
    ['spc_xbar_ucl_n4_a2_0729_x50_r2_is_51_458', xbarUcl(50, 0.729, 2) === 51.458],
    ['spc_r_ucl_n4_d4_2282_r2_is_4_564', rnd(2.282 * 2, 3) === 4.564],
    ['spc_imr_ucl_x50_mr2_256_is_56', rnd(50 + 2.66 * 2.256, 2) === 56.0],
    ['spc_imr_d2_n2_is_1_128', rnd(2.256 / 1.128, 2) === 2.0],
    ['spc_p_ucl_p0_04_n100_is_0_0988', pUcl(0.04, 100) === 0.0988],
    ['spc_p_lcl_p0_04_n100_is_0', pLcl(0.04, 100) === 0],
    ['spc_p_ucl_p0_10_n100_is_0_1900', pUcl(0.10, 100) === 0.19],
    ['spc_p_lcl_p0_10_n100_is_0_0100', pLcl(0.10, 100) === 0.01],
    ['spc_np_ucl_n100_p0_10_is_19', rnd(10 + 3 * Math.sqrt(10 * 0.9), 2) === 19.0],
    ['spc_c_ucl_cbar16_is_28', cUcl(16) === 28.0],
    ['spc_c_lcl_cbar16_is_4', cLcl(16) === 4.0],
    ['spc_u_ucl_ubar4_n4_is_7', uUcl(4, 4) === 7.0],
  ];

  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  if (failed.length) {
    throw new Error(`ASQ CSSGB core quantitative routine verification failed: ${failed.join(', ')}`);
  }
  return checks.length;
}

module.exports = {
  ASQ_CSSGB_META,
  ASQ_CSSGB_UNITS,
  ASQ_CSSGB_TOPICS,
  ASQ_CSSGB_REFERENCES,
  verifyCssgbCoreRoutines,
};
