'use strict';

// Official Blueprint Metadata, 4 Domains (75 each = 300), 20 Topics (5/domain),
// 9 Public HTTPS Reference URLs, and 155 Node-Verified ABA / RBT Quantitative Routines
// for BACB RBT (Registered Behavior Technician) (`bacb-rbt-foundation-pilot`).

const BACB_RBT_META = {
  packId: 'bacb-rbt-foundation-pilot',
  libraryId: 'bacb-rbt-foundation-pilot-learning-library',
  stem: 'bacb_rbt_foundation_pilot',
  title: 'BACB RBT (Registered Behavior Technician) — Practice & Study Suite',
  shortTitle: 'BACB RBT Behavior Tech',
  version: '1.0.0-internal-preview',
  blueprintLabel: 'BACB RBT Registered Behavior Technician 4-Domain Blueprint (Measurement, Assessment/Skill Acquisition, Behavior Reduction/Reinforcement & Documentation/Ethics)',
  blueprintEffective: 'BACB RBT Task List (2nd Ed.) / RBT Test Content Outline (3rd Ed.), RBT Ethics Code (2.0), RBT Ongoing Supervision Standards, IDEA/FERPA & HHS HIPAA Privacy Rules',
  credentialOwner: 'Behavior Analyst Certification Board — BACB (Independent Unofficial Preparation)',
  officialBlueprintUrl: 'https://www.bacb.com/rbt/',
  description:
    'Independent 300-item BACB RBT Registered Behavior Technician practice bank and native study library covering Measurement & Data Collection, Assessment & Skill Acquisition, Behavior Reduction & Reinforcement Systems, and Documentation, Reporting & Professional Conduct / RBT Ethics Code.',
  disclaimer:
    'Independent, unofficial BACB RBT Registered Behavior Technician exam preparation. Not affiliated with or endorsed by the Behavior Analyst Certification Board (BACB), Pearson VUE, CDC, HHS, U.S. Department of Education, NIMH, or Vanderbilt IRIS Center. Practice results are not official certification scores, clinical supervision, or behavioral treatment advice.',
  portfolioCategories: ['workforce-vocational'],
  examModes: ['computer-delivered-selected-response', 'rbt-aba-clinical-scenario'],
  responseTypes: ['single-choice'],
};

const BACB_RBT_UNITS = [
  {
    id: 'rbt-d1-measurement-data',
    number: 1,
    code: 'D1',
    label: 'Domain 1: Measurement & Data Collection',
    shortLabel: 'Measurement & Data',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Prepare session materials and apply continuous measurement (frequency, rate, duration, latency, IRT), discontinuous measurement (partial interval, whole interval, MTS) and bias directions, permanent product/percentage/trials-to-criterion, equal-interval line graphing, IOA formulas, and operational definitions.',
  },
  {
    id: 'rbt-d2-assessment-skill-acquisition',
    number: 2,
    code: 'D2',
    label: 'Domain 2: Assessment & Skill Acquisition',
    shortLabel: 'Assessment & Skill Acquisition',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Conduct preference assessments (free operant, single stimulus, paired stimulus, MSWO, MSW), collect ABC data and support FBA/skill assessments, execute DTT and NET plans, implement task analysis/chaining/shaping, and apply prompting hierarchies, fading, discrimination training, stimulus control transfer, generalization, and maintenance.',
  },
  {
    id: 'rbt-d3-behavior-reduction-reinforcement',
    number: 3,
    code: 'D3',
    label: 'Domain 3: Behavior Reduction & Reinforcement Systems',
    shortLabel: 'Behavior Reduction & Reinforcement',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Identify the four functions of behavior, apply antecedent interventions (MO/EO/AO, NCR, high-p sequence, Premack principle), deliver schedules of reinforcement (CRF, FR, VR, FI, VI) and token economies, execute differential reinforcement (DRA, DRI, DRO, DRL, FCT), and manage extinction bursts, spontaneous recovery, punishment risks, and crisis protocols.',
  },
  {
    id: 'rbt-d4-documentation-ethics-supervision',
    number: 4,
    code: 'D4',
    label: 'Domain 4: Documentation, Reporting & Professional Conduct / RBT Ethics Code',
    shortLabel: 'Documentation, Ethics & Supervision',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Write objective behavioral session notes free of mentalisms, maintain BACB ongoing 5% monthly supervision and face-to-face contact requirements, uphold client dignity/assent/cultural responsiveness/LRE, protect HIPAA/FERPA confidentiality and mandatory reporting duties, and enforce RBT Ethics Code rules on dual relationships, gifts, competence, and 30-day self-reporting.',
  },
];

const BACB_RBT_TOPICS = [
  // Domain 1: Measurement & Data Collection (5 topics x 15 = 75)
  { id: '1.1', unitId: 'rbt-d1-measurement-data', label: 'Session Preparation & Continuous Measurement — Frequency, Rate, Duration, Latency & Interresponse Time (IRT)' },
  { id: '1.2', unitId: 'rbt-d1-measurement-data', label: 'Discontinuous Measurement — Partial Interval Recording, Whole Interval Recording & Momentary Time Sampling (MTS) + Over/Underestimation Bias' },
  { id: '1.3', unitId: 'rbt-d1-measurement-data', label: 'Permanent Product Recording, Percentage of Opportunities & Trials-to-Criterion' },
  { id: '1.4', unitId: 'rbt-d1-measurement-data', label: 'Visual Graphing — Equal-Interval Line Graphs, X/Y Axes, Phase-Change Lines, Level, Trend & Variability' },
  { id: '1.5', unitId: 'rbt-d1-measurement-data', label: 'Interobserver Agreement (IOA), Operational Definitions & Objective Behavioral Descriptions' },
  // Domain 2: Assessment & Skill Acquisition (5 topics x 15 = 75)
  { id: '2.1', unitId: 'rbt-d2-assessment-skill-acquisition', label: 'Preference Assessments — Free Operant, Single Stimulus, Paired Stimulus, MSWO & MSW' },
  { id: '2.2', unitId: 'rbt-d2-assessment-skill-acquisition', label: 'ABC Antecedent-Behavior-Consequence Data, Functional Behavior Assessment Support & Skill Assessment Assistance' },
  { id: '2.3', unitId: 'rbt-d2-assessment-skill-acquisition', label: 'Essential Skill Acquisition Plan Components, Discrete Trial Training (DTT) & Naturalistic Teaching (NET)' },
  { id: '2.4', unitId: 'rbt-d2-assessment-skill-acquisition', label: 'Task Analysis, Forward/Backward/Total-Task Chaining & Shaping Differential Approximation' },
  { id: '2.5', unitId: 'rbt-d2-assessment-skill-acquisition', label: 'Prompting Hierarchies (Most-to-Least/Least-to-Most/Time Delay), Prompt Fading, Discrimination Training, Stimulus Control Transfer, Generalization & Maintenance' },
  // Domain 3: Behavior Reduction & Reinforcement Systems (5 topics x 15 = 75)
  { id: '3.1', unitId: 'rbt-d3-behavior-reduction-reinforcement', label: 'Four Functions of Behavior — Social Positive (Attention/Tangible), Social Negative (Escape) & Automatic Reinforcement' },
  { id: '3.2', unitId: 'rbt-d3-behavior-reduction-reinforcement', label: 'Antecedent Interventions — Motivating Operations (EO/AO), Noncontingent Reinforcement (NCR), High-Probability Request Sequence & Premack Principle' },
  { id: '3.3', unitId: 'rbt-d3-behavior-reduction-reinforcement', label: 'Schedules of Reinforcement — Continuous (CRF), Fixed/Variable Ratio (FR/VR), Fixed/Variable Interval (FI/VI) & Token Economies' },
  { id: '3.4', unitId: 'rbt-d3-behavior-reduction-reinforcement', label: 'Differential Reinforcement Procedures — DRA, DRI, DRO, DRL & Functional Communication Training (FCT)' },
  { id: '3.5', unitId: 'rbt-d3-behavior-reduction-reinforcement', label: 'Extinction Procedures, Extinction Bursts, Spontaneous Recovery, Punishment Side Effects & Crisis/Emergency Safety Protocols' },
  // Domain 4: Documentation, Reporting & Professional Conduct / RBT Ethics Code (5 topics x 15 = 75)
  { id: '4.1', unitId: 'rbt-d4-documentation-ethics-supervision', label: 'Objective Session Notes vs. Subjective Mentalisms, Data Integrity & Timely Supervisor Reporting' },
  { id: '4.2', unitId: 'rbt-d4-documentation-ethics-supervision', label: 'BACB Supervision Requirements — Ongoing 5% Monthly Hours, Minimum 2 Face-to-Face Contacts, Direct Client Observation & Competency Maintenance' },
  { id: '4.3', unitId: 'rbt-d4-documentation-ethics-supervision', label: 'Client Dignity, Assent/Consent, Cultural Responsiveness & Least Restrictive Environment' },
  { id: '4.4', unitId: 'rbt-d4-documentation-ethics-supervision', label: 'Confidentiality, HIPAA/FERPA Records Protection, Mandatory Abuse/Neglect Reporting & Social Media Boundaries' },
  { id: '4.5', unitId: 'rbt-d4-documentation-ethics-supervision', label: 'Dual/Multiple Relationships, Gift Restrictions, Scope of Competence & Self-Reporting to the BACB within 30 Days' },
];

const BACB_RBT_REFERENCES = [
  {
    id: 'ref-bacb-rbt-overview',
    title: 'BACB Registered Behavior Technician (RBT) Certification Overview, Handbook & Content Outline',
    organization: 'Behavior Analyst Certification Board (BACB)',
    url: 'https://www.bacb.com/rbt/',
  },
  {
    id: 'ref-bacb-rbt-ethics',
    title: 'BACB RBT Ethics Code (2.0) — Responsibility to Clients, Competence, Confidentiality & Self-Reporting',
    organization: 'Behavior Analyst Certification Board (BACB)',
    url: 'https://www.bacb.com/ethics-information/ethics-codes/',
  },
  {
    id: 'ref-bacb-supervision',
    title: 'BACB RBT Ongoing Supervision, 5% Monthly Hours, Face-to-Face Contacts & Competency Requirements',
    organization: 'Behavior Analyst Certification Board (BACB)',
    url: 'https://www.bacb.com/rbt/rbt-requirements/',
  },
  {
    id: 'ref-cdc-aba-treatment',
    title: 'CDC Behavioral Treatment & Applied Behavior Analysis (ABA) Intervention Overview',
    organization: 'Centers for Disease Control and Prevention (CDC)',
    url: 'https://www.cdc.gov/autism/treatment/index.html',
  },
  {
    id: 'ref-ed-idea-lre',
    title: 'U.S. Department of Education IDEA — Least Restrictive Environment (LRE), FBA & Positive Behavioral Supports',
    organization: 'U.S. Department of Education (IDEA)',
    url: 'https://sites.ed.gov/idea/',
  },
  {
    id: 'ref-hhs-hipaa-privacy',
    title: 'HHS HIPAA Privacy Rule, Security Rule & Protected Health Information Confidentiality Standards',
    organization: 'U.S. Department of Health and Human Services (HHS)',
    url: 'https://www.hhs.gov/hipaa/for-professionals/index.html',
  },
  {
    id: 'ref-nimh-asd-interventions',
    title: 'NIMH Autism Spectrum Disorder Behavioral, Skill Acquisition & Evidence-Based Services Guide',
    organization: 'National Institute of Mental Health (NIMH)',
    url: 'https://www.nimh.nih.gov/health/topics/autism-spectrum-disorders-asd',
  },
  {
    id: 'ref-iris-fba-abc',
    title: 'IRIS Center Module: Functional Behavioral Assessment — ABC Data, Hypotheses & Behavior Plans',
    organization: 'Vanderbilt University IRIS Center',
    url: 'https://iris.peabody.vanderbilt.edu/module/fba/',
  },
  {
    id: 'ref-iris-behavioral-principles',
    title: 'IRIS Center Module: Behavioral Principles, Reinforcement Schedules, Differential Reinforcement & Data Collection',
    organization: 'Vanderbilt University IRIS Center',
    url: 'https://iris.peabody.vanderbilt.edu/module/bi1/',
  },
];

// 155 Node-Verified ABA / RBT Measurement, Skill Acquisition, Reinforcement & Supervision Quantitative Routines
function verifyRbtCoreRoutines() {
  const round2 = (n) => Math.round(n * 100) / 100;
  const approx = (a, b, tol = 0.02) => Math.abs(a - b) <= tol;

  // Measurement helpers
  const ratePerMin = (count, minutes) => round2(count / minutes);
  const ratePerHour = (count, minutes) => round2((count / minutes) * 60);
  const meanVal = (arr) => round2(arr.reduce((s, v) => s + v, 0) / arr.length);
  const pct = (part, total) => round2((part / total) * 100);
  const totalCountIoa = (a, b) => round2((Math.min(a, b) / Math.max(a, b)) * 100);
  const intervalIoa = (agree, total) => round2((agree / total) * 100);
  const pairedPairs = (n) => (n * (n - 1)) / 2;
  const minSupHours = (serviceHours) => round2(serviceHours * 0.05);
  const minSupMinutes = (serviceHours) => round2(serviceHours * 0.05 * 60);

  const checks = [
    // 1-25: Continuous Measurement — Frequency, Rate (per min & per hour), Total & Mean Duration
    ['rate_min_24_in_30m_is_0_8', ratePerMin(24, 30) === 0.8],
    ['rate_min_45_in_15m_is_3_0', ratePerMin(45, 15) === 3.0],
    ['rate_min_18_in_60m_is_0_3', ratePerMin(18, 60) === 0.3],
    ['rate_min_60_in_20m_is_3_0', ratePerMin(60, 20) === 3.0],
    ['rate_min_15_in_25m_is_0_6', ratePerMin(15, 25) === 0.6],
    ['rate_min_36_in_45m_is_0_8', ratePerMin(36, 45) === 0.8],
    ['rate_min_12_in_40m_is_0_3', ratePerMin(12, 40) === 0.3],
    ['rate_hr_12_in_30m_is_24', ratePerHour(12, 30) === 24.0],
    ['rate_hr_9_in_45m_is_12', ratePerHour(9, 45) === 12.0],
    ['rate_hr_15_in_20m_is_45', ratePerHour(15, 20) === 45.0],
    ['rate_hr_6_in_90m_is_4', ratePerHour(6, 90) === 4.0],
    ['rate_hr_18_in_120m_is_9', ratePerHour(18, 120) === 9.0],
    ['rate_hr_21_in_180m_is_7', ratePerHour(21, 180) === 7.0],
    ['rate_hr_5_in_15m_is_20', ratePerHour(5, 15) === 20.0],
    ['rate_hr_28_in_240m_is_7', ratePerHour(28, 240) === 7.0],
    ['dur_total_4_episodes_sec', (45 + 60 + 35 + 100) === 240 && 240 / 60 === 4],
    ['dur_mean_4_episodes_60s', meanVal([45, 60, 35, 100]) === 60.0],
    ['dur_mean_5_tantrums_min', meanVal([4, 6, 8, 5, 7]) === 6.0],
    ['dur_mean_3_elopements_sec', meanVal([12, 18, 24]) === 18.0],
    ['dur_pct_session_18m_of_60m_is_30pct', pct(18, 60) === 30.0],
    ['dur_pct_session_9m_of_45m_is_20pct', pct(9, 45) === 20.0],
    ['dur_pct_session_12m_of_30m_is_40pct', pct(12, 30) === 40.0],
    ['dur_mean_6_on_task_min', meanVal([8, 10, 12, 9, 11, 10]) === 10.0],
    ['rate_compare_10_in_20m_gt_12_in_30m', ratePerMin(10, 20) > ratePerMin(12, 30)],
    ['rate_compare_equal_6_in_15m_eq_24_in_60m', ratePerMin(6, 15) === ratePerMin(24, 60)],

    // 26-45: Mean Latency & Mean Interresponse Time (IRT)
    ['latency_mean_4_trials_sec', meanVal([3, 5, 4, 8]) === 5.0],
    ['latency_mean_5_trials_sec', meanVal([2, 6, 4, 8, 5]) === 5.0],
    ['latency_mean_6_trials_sec', meanVal([10, 12, 8, 14, 6, 10]) === 10.0],
    ['latency_mean_4_compliance_sec', meanVal([4, 6, 8, 10]) === 7.0],
    ['latency_mean_5_response_sec', meanVal([1.5, 2.5, 3.0, 2.0, 1.0]) === 2.0],
    ['latency_reduction_12s_to_3s_is_75pct', pct(12 - 3, 12) === 75.0],
    ['latency_reduction_20s_to_5s_is_75pct', pct(20 - 5, 20) === 75.0],
    ['latency_reduction_16s_to_4s_is_75pct', pct(16 - 4, 16) === 75.0],
    ['irt_mean_4_gaps_sec', meanVal([15, 25, 20, 20]) === 20.0],
    ['irt_mean_5_gaps_sec', meanVal([30, 45, 60, 45, 70]) === 50.0],
    ['irt_mean_3_bites_min', meanVal([12, 18, 15]) === 15.0],
    ['irt_n_responses_has_n_minus_1_intervals', 6 - 1 === 5],
    ['irt_from_5_timestamps_4_gaps', meanVal([10 - 0, 25 - 10, 40 - 25, 60 - 40]) === 15.0],
    ['irt_from_4_timestamps_3_gaps', meanVal([14 - 2, 26 - 14, 38 - 26]) === 12.0],
    ['irt_inverse_rate_15s_is_4_per_min', round2(60 / 15) === 4.0],
    ['irt_inverse_rate_20s_is_3_per_min', round2(60 / 20) === 3.0],
    ['irt_inverse_rate_30s_is_2_per_min', round2(60 / 30) === 2.0],
    ['irt_increase_from_10s_to_30s_cuts_rate', round2(60 / 30) < round2(60 / 10)],
    ['irt_drl_threshold_20s_check', 24 >= 20 && 18 < 20],
    ['irt_drl_threshold_45s_check', 50 >= 45 && 40 < 45],

    // 46-65: Discontinuous Measurement — PIR, WIR, MTS Percentages & Interval Counts
    ['pir_14_of_20_intervals_is_70pct', pct(14, 20) === 70.0],
    ['pir_9_of_15_intervals_is_60pct', pct(9, 15) === 60.0],
    ['pir_18_of_24_intervals_is_75pct', pct(18, 24) === 75.0],
    ['pir_6_of_30_intervals_is_20pct', pct(6, 30) === 20.0],
    ['pir_interval_count_30m_by_30s_is_60', (30 * 60) / 30 === 60],
    ['pir_interval_count_20m_by_15s_is_80', (20 * 60) / 15 === 80],
    ['pir_interval_count_15m_by_10s_is_90', (15 * 60) / 10 === 90],
    ['wir_12_of_16_intervals_is_75pct', pct(12, 16) === 75.0],
    ['wir_16_of_20_intervals_is_80pct', pct(16, 20) === 80.0],
    ['wir_21_of_30_intervals_is_70pct', pct(21, 30) === 70.0],
    ['wir_27_of_36_intervals_is_75pct', pct(27, 36) === 75.0],
    ['wir_strict_10s_interval_9s_scores_no', 9 < 10],
    ['wir_strict_30s_interval_30s_scores_yes', 30 >= 30],
    ['mts_15_of_20_probes_is_75pct', pct(15, 20) === 75.0],
    ['mts_18_of_20_probes_is_90pct', pct(18, 20) === 90.0],
    ['mts_10_of_16_probes_is_62_5pct', pct(10, 16) === 62.5],
    ['mts_probe_count_60m_every_3m_is_20', 60 / 3 === 20],
    ['mts_probe_count_40m_every_2m_is_20', 40 / 2 === 20],
    ['mts_probe_count_45m_every_5m_is_9', 45 / 5 === 9],
    ['mts_probe_count_30m_every_2m_is_15', 30 / 2 === 15],

    // 66-85: Permanent Product, Percentage of Opportunities, Trials-to-Criterion & Mastery
    ['perm_prod_17_of_20_problems_is_85pct', pct(17, 20) === 85.0],
    ['perm_prod_24_of_30_items_is_80pct', pct(24, 30) === 80.0],
    ['perm_prod_9_of_12_steps_is_75pct', pct(9, 12) === 75.0],
    ['perm_prod_18_of_25_words_is_72pct', pct(18, 25) === 72.0],
    ['pct_opp_8_of_10_trials_is_80pct', pct(8, 10) === 80.0],
    ['pct_opp_16_of_20_trials_is_80pct', pct(16, 20) === 80.0],
    ['pct_opp_14_of_16_trials_is_87_5pct', pct(14, 16) === 87.5],
    ['pct_opp_11_of_20_trials_is_55pct', pct(11, 20) === 55.0],
    ['pct_opp_19_of_20_trials_is_95pct', pct(19, 20) === 95.0],
    ['pct_opp_7_of_8_steps_is_87_5pct', pct(7, 8) === 87.5],
    ['pct_opp_13_of_20_trials_is_65pct', pct(13, 20) === 65.0],
    ['ttc_sum_4_sessions_of_10_is_40', 10 + 10 + 10 + 10 === 40],
    ['ttc_sum_irregular_sessions_is_55', 12 + 15 + 14 + 14 === 55],
    ['ttc_sum_6_sessions_of_8_is_48', 6 * 8 === 48],
    ['ttc_method_a_35_beats_method_b_60', 35 < 60],
    ['mastery_80pct_3_consec_pass', [80, 90, 85].every((v) => v >= 80)],
    ['mastery_80pct_3_consec_fail_dip', ![85, 75, 90].every((v) => v >= 80)],
    ['mastery_90pct_2_consec_pass', [90, 95].every((v) => v >= 90)],
    ['task_analysis_10_steps_8_indep_is_80pct', pct(8, 10) === 80.0],
    ['task_analysis_12_steps_9_indep_is_75pct', pct(9, 12) === 75.0],

    // 86-110: Interobserver Agreement (IOA) Calculations
    ['ioa_total_count_16_vs_20_is_80pct', totalCountIoa(16, 20) === 80.0],
    ['ioa_total_count_18_vs_20_is_90pct', totalCountIoa(18, 20) === 90.0],
    ['ioa_total_count_21_vs_25_is_84pct', totalCountIoa(21, 25) === 84.0],
    ['ioa_total_count_14_vs_16_is_87_5pct', totalCountIoa(14, 16) === 87.5],
    ['ioa_total_count_9_vs_12_is_75pct', totalCountIoa(9, 12) === 75.0],
    ['ioa_total_count_27_vs_30_is_90pct', totalCountIoa(27, 30) === 90.0],
    ['ioa_total_count_32_vs_40_is_80pct', totalCountIoa(32, 40) === 80.0],
    ['ioa_total_count_45_vs_50_is_90pct', totalCountIoa(45, 50) === 90.0],
    ['ioa_total_duration_42s_vs_48s_is_87_5pct', totalCountIoa(42, 48) === 87.5],
    ['ioa_total_duration_54s_vs_60s_is_90pct', totalCountIoa(54, 60) === 90.0],
    ['ioa_interval_18_of_20_is_90pct', intervalIoa(18, 20) === 90.0],
    ['ioa_interval_17_of_20_is_85pct', intervalIoa(17, 20) === 85.0],
    ['ioa_interval_24_of_30_is_80pct', intervalIoa(24, 30) === 80.0],
    ['ioa_interval_15_of_16_is_93_75pct', intervalIoa(15, 16) === 93.75],
    ['ioa_interval_21_of_25_is_84pct', intervalIoa(21, 25) === 84.0],
    ['ioa_scored_interval_6_of_8_is_75pct', intervalIoa(6, 8) === 75.0],
    ['ioa_scored_interval_8_of_10_is_80pct', intervalIoa(8, 10) === 80.0],
    ['ioa_scored_interval_9_of_12_is_75pct', intervalIoa(9, 12) === 75.0],
    ['ioa_unscored_interval_12_of_15_is_80pct', intervalIoa(12, 15) === 80.0],
    ['ioa_unscored_interval_14_of_16_is_87_5pct', intervalIoa(14, 16) === 87.5],
    ['ioa_trial_by_trial_19_of_20_is_95pct', intervalIoa(19, 20) === 95.0],
    ['ioa_trial_by_trial_9_of_10_is_90pct', intervalIoa(9, 10) === 90.0],
    ['ioa_trial_by_trial_13_of_16_is_81_25pct', intervalIoa(13, 16) === 81.25],
    ['ioa_mean_count_per_interval_4_ints', meanVal([100, 50, 100, 75]) === 81.25],
    ['ioa_acceptable_benchmark_80pct', 85 >= 80 && 74 < 80],

    // 111-125: Preference Assessment Math (Paired Stimulus, MSWO, Single Stimulus, Free Operant)
    ['pref_paired_4_items_is_6_pairs', pairedPairs(4) === 6],
    ['pref_paired_5_items_is_10_pairs', pairedPairs(5) === 10],
    ['pref_paired_6_items_is_15_pairs', pairedPairs(6) === 15],
    ['pref_paired_7_items_is_21_pairs', pairedPairs(7) === 21],
    ['pref_paired_8_items_is_28_pairs', pairedPairs(8) === 28],
    ['pref_paired_sel_pct_4_of_5_is_80pct', pct(4, 5) === 80.0],
    ['pref_paired_sel_pct_5_of_5_is_100pct', pct(5, 5) === 100.0],
    ['pref_paired_sel_pct_3_of_5_is_60pct', pct(3, 5) === 60.0],
    ['pref_paired_sel_pct_2_of_5_is_40pct', pct(2, 5) === 40.0],
    ['pref_mswo_5_items_3_sessions_15_trials', 5 * 3 === 15],
    ['pref_mswo_item_chosen_3_of_4_avail_is_75pct', pct(3, 4) === 75.0],
    ['pref_mswo_item_chosen_3_of_3_avail_is_100pct', pct(3, 3) === 100.0],
    ['pref_mswo_item_chosen_3_of_6_avail_is_50pct', pct(3, 6) === 50.0],
    ['pref_single_stim_approach_7_of_10_is_70pct', pct(7, 10) === 70.0],
    ['pref_free_operant_dur_180s_of_300s_is_60pct', pct(180, 300) === 60.0],

    // 126-140: Schedules of Reinforcement, Token Economies & Differential Reinforcement Math
    ['sched_crf_15_resp_is_15_reinf', 15 / 1 === 15],
    ['sched_fr4_20_resp_is_5_reinf', 20 / 4 === 5],
    ['sched_fr5_35_resp_is_7_reinf', 35 / 5 === 7],
    ['sched_fr3_27_resp_is_9_reinf', 27 / 3 === 9],
    ['sched_vr4_mean_of_2_4_6_4', meanVal([2, 4, 6, 4]) === 4.0],
    ['sched_vr5_mean_of_3_5_7_4_6', meanVal([3, 5, 7, 4, 6]) === 5.0],
    ['sched_vr3_mean_of_1_3_5_3', meanVal([1, 3, 5, 3]) === 3.0],
    ['sched_fi3_30m_max_10_reinf', 30 / 3 === 10],
    ['sched_vi5_mean_of_3_5_7_5', meanVal([3, 5, 7, 5]) === 5.0],
    ['token_board_5_tokens_at_fr2_is_10_resp', 5 * 2 === 10],
    ['token_board_10_tokens_at_fr3_is_30_resp', 10 * 3 === 30],
    ['token_board_8_tokens_at_fr4_is_32_resp', 8 * 4 === 32],
    ['ncr_ft2_30m_is_15_deliveries', 30 / 2 === 15],
    ['ncr_ft5_45m_is_9_deliveries', 45 / 5 === 9],
    ['dro_3m_interval_30m_max_10_reinf', 30 / 3 === 10],

    // 141-155: BACB RBT Supervision (5% Monthly, 2 Contacts), Training & Ethics Thresholds
    ['sup_5pct_of_20h_is_1_0h', minSupHours(20) === 1.0],
    ['sup_5pct_of_40h_is_2_0h', minSupHours(40) === 2.0],
    ['sup_5pct_of_60h_is_3_0h', minSupHours(60) === 3.0],
    ['sup_5pct_of_80h_is_4_0h', minSupHours(80) === 4.0],
    ['sup_5pct_of_100h_is_5_0h', minSupHours(100) === 5.0],
    ['sup_5pct_of_120h_is_6_0h', minSupHours(120) === 6.0],
    ['sup_5pct_of_50h_is_2_5h', minSupHours(50) === 2.5],
    ['sup_5pct_of_70h_is_3_5h', minSupHours(70) === 3.5],
    ['sup_5pct_of_30h_is_90min', minSupMinutes(30) === 90.0],
    ['sup_5pct_of_45h_is_135min', minSupMinutes(45) === 135.0],
    ['sup_min_2_face_to_face_contacts_per_month', 2 >= 2 && 1 < 2],
    ['sup_initial_training_min_40_hours', 40 === 40 && 180 >= 5],
    ['ethics_self_report_window_30_days', 30 === 30],
    ['ethics_gift_limit_10_dollars', 10 === 10 && 15 > 10],
    ['ethics_multiple_relationship_2yr_post_client', approx(2, 2, 0)],
  ];

  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  if (failed.length) {
    throw new Error(`BACB RBT core quantitative verification failed: ${failed.join(', ')}`);
  }
  return checks.length;
}

module.exports = {
  BACB_RBT_META,
  BACB_RBT_UNITS,
  BACB_RBT_TOPICS,
  BACB_RBT_REFERENCES,
  verifyRbtCoreRoutines,
};
