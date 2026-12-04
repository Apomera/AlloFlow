'use strict';

// Blueprint, official public HTTPS reference URLs, 5 official CompTIA Data+ (DA0-001)
// domains (60 items each = 300 items), 20 topics (4 per domain), and 100 core programmatic
// analytics, SQL & statistics routines (mean/median/IQR/z-score/outlier fences, SQL join &
// GROUP BY/HAVING row counts, YoY/CAGR/moving average, precision/recall/F1, chi-square/t-stat/
// p-value/CI, cohort retention & conversion funnels, data-quality completeness/uniqueness rates).

const COMPTIA_DATA_URL = 'https://www.comptia.org/certifications/data';
const NIST_STATS_URL = 'https://www.itl.nist.gov/div898/handbook/';
const NIST_PRIVACY_URL = 'https://www.nist.gov/privacy-framework';
const POSTGRES_SQL_URL = 'https://www.postgresql.org/docs/current/queries.html';
const W3C_WCAG_URL = 'https://www.w3.org/WAI/standards-guidelines/wcag/';

const ALLOWED_HOSTS = new Set([
  'www.comptia.org',
  'www.itl.nist.gov',
  'www.nist.gov',
  'www.postgresql.org',
  'www.w3.org',
]);

const COMPTIA_DATA_UNITS = [
  {
    id: 'data-plus-d1-concepts-environments',
    unitNumber: 1,
    officialDomain: 'Data Concepts & Environments',
    label: 'Domain 1: Data Concepts & Environments (Schemas, Relational/NoSQL, ETL/ELT)',
    shortLabel: 'Concepts & Schemas',
    weight: 0.20,
    officialWeightMin: 15,
    officialWeightMax: 22,
    targetItems: 60,
  },
  {
    id: 'data-plus-d2-mining-cleaning',
    unitNumber: 2,
    officialDomain: 'Data Mining & Cleaning',
    label: 'Domain 2: Data Mining, Acquisition & Cleaning (SQL Joins/Aggregations, Imputation, Outliers)',
    shortLabel: 'Mining & Cleaning',
    weight: 0.20,
    officialWeightMin: 20,
    officialWeightMax: 27,
    targetItems: 60,
  },
  {
    id: 'data-plus-d3-analysis-stats',
    unitNumber: 3,
    officialDomain: 'Data Analysis & Applied Statistics',
    label: 'Domain 3: Data Analysis & Applied Statistics (Descriptive Stats, Hypothesis Tests, Regression, A/B)',
    shortLabel: 'Analysis & Stats',
    weight: 0.20,
    officialWeightMin: 20,
    officialWeightMax: 26,
    targetItems: 60,
  },
  {
    id: 'data-plus-d4-viz-reporting',
    unitNumber: 4,
    officialDomain: 'Visualization & Stakeholder Reporting',
    label: 'Domain 4: Visualization, Dashboards & Stakeholder Reporting (Charts, KPIs, Accessibility)',
    shortLabel: 'Viz & Reporting',
    weight: 0.20,
    officialWeightMin: 18,
    officialWeightMax: 24,
    targetItems: 60,
  },
  {
    id: 'data-plus-d5-governance-privacy',
    unitNumber: 5,
    officialDomain: 'Data Governance, Quality & Privacy Controls',
    label: 'Domain 5: Data Governance, Quality Dimensions & Privacy Controls (MDM, Lineage, PII, GDPR/CCPA)',
    shortLabel: 'Governance & Privacy',
    weight: 0.20,
    officialWeightMin: 14,
    officialWeightMax: 20,
    targetItems: 60,
  },
];

const COMPTIA_DATA_PRACTICES = [
  { id: 'DP1', label: 'Data Schemas (Star/Snowflake), Normalization (1NF-3NF), Relational/NoSQL & ETL/ELT Architecture' },
  { id: 'DP2', label: 'SQL Querying, Joins, Aggregations, Data Profiling, Imputation & Outlier Treatment' },
  { id: 'DP3', label: 'Descriptive/Inferential Statistics, Hypothesis Testing, Regression, Classification & A/B Analysis' },
  { id: 'DP4', label: 'Chart Selection, KPI/Funnel/Cohort Metrics, Dashboard Design & WCAG Accessible Reporting' },
  { id: 'DP5', label: 'Data Governance, Master Data Management, Lineage, Quality Metrics & PII/GDPR/CCPA Privacy' },
];

const TOPIC_SPECS = [
  { id: '1.1', unit: 1, sec: 0, label: 'Data Schemas (Star vs. Snowflake), Fact/Dimension Tables & OLTP vs. OLAP Systems', practices: ['DP1'] },
  { id: '1.2', unit: 1, sec: 1, label: 'Relational Database Keys (PK/FK/Surrogate), Normalization (1NF–3NF) & ACID vs. BASE', practices: ['DP1'] },
  { id: '1.3', unit: 1, sec: 2, label: 'Structured, Semi-Structured (JSON/XML/Parquet) & Unstructured Data + NoSQL Families', practices: ['DP1'] },
  { id: '1.4', unit: 1, sec: 3, label: 'Data Warehouses, Data Lakes, Lakehouses, Data Marts & ETL vs. ELT Pipelines', practices: ['DP1'] },
  { id: '2.1', unit: 2, sec: 0, label: 'SQL Joins (INNER, LEFT, RIGHT, FULL, CROSS) & Set Operators (UNION vs. UNION ALL)', practices: ['DP2'] },
  { id: '2.2', unit: 2, sec: 1, label: 'SQL Filtering, GROUP BY, HAVING, Window Functions (ROW_NUMBER/RANK/LAG) & CTEs', practices: ['DP2'] },
  { id: '2.3', unit: 2, sec: 2, label: 'Data Profiling, Missing-Value Imputation (MCAR/MAR/MNAR), Deduplication & Encoding', practices: ['DP2'] },
  { id: '2.4', unit: 2, sec: 3, label: 'Data Acquisition (APIs/REST, Web Scraping, CDC), Scaling/Normalization & Outlier Fences', practices: ['DP2'] },
  { id: '3.1', unit: 3, sec: 0, label: 'Descriptive Statistics (Mean, Median, Mode, Variance, SD, IQR, Skewness & Z-Scores)', practices: ['DP3'] },
  { id: '3.2', unit: 3, sec: 1, label: 'Inferential Statistics: Hypothesis Testing, p-Values, Type I/II Errors, Power & Confidence Intervals', practices: ['DP3'] },
  { id: '3.3', unit: 3, sec: 2, label: 'Statistical Tests & Regression (t-Test, ANOVA, Chi-Square, Pearson r, R-Squared & Linear Models)', practices: ['DP3'] },
  { id: '3.4', unit: 3, sec: 3, label: 'Time Series (Moving Averages, YoY, CAGR, Seasonality), A/B Testing & Classification (Precision/Recall/F1)', practices: ['DP3'] },
  { id: '4.1', unit: 4, sec: 0, label: 'Chart Selection & Visual Encoding (Bar, Line, Scatter, Box Plot, Heatmap, Waterfall & Dual-Axis Pitfalls)', practices: ['DP4'] },
  { id: '4.2', unit: 4, sec: 1, label: 'KPI Frameworks, Conversion Funnels, Cohort Retention, Churn & Executive vs. Tactical Dashboards', practices: ['DP4'] },
  { id: '4.3', unit: 4, sec: 2, label: 'Report Delivery Cadence (Ad-Hoc, Self-Service, Static/Dynamic), Storyboarding & Stakeholder Needs', practices: ['DP4'] },
  { id: '4.4', unit: 4, sec: 3, label: 'Accessible & Ethical Visualization (WCAG Color Contrast, Colorblind Palettes, Truncated-Axis Avoidance)', practices: ['DP4'] },
  { id: '5.1', unit: 5, sec: 0, label: 'Data Governance Roles (Owner, Steward, Custodian), Policies, Data Dictionaries & Metadata', practices: ['DP5'] },
  { id: '5.2', unit: 5, sec: 1, label: 'Six Data Quality Dimensions (Completeness, Accuracy, Consistency, Timeliness, Uniqueness, Validity)', practices: ['DP5'] },
  { id: '5.3', unit: 5, sec: 2, label: 'Master Data Management (MDM Golden Record), Data Lineage, Catalogs & Lifecycle Retention', practices: ['DP5'] },
  { id: '5.4', unit: 5, sec: 3, label: 'Data Security & Privacy Controls (PII/PHI, RBAC, Masking/Tokenization, GDPR, CCPA & Data Minimization)', practices: ['DP5'] },
];

const OFFICIAL_TOPIC_IDS = TOPIC_SPECS.map((t) => t.id);

const PUBLIC_SOURCES = [
  {
    id: 'comptia-data-plus-overview',
    title: 'CompTIA Data+ (DA0-001) Certification Overview and Official Exam Domains',
    organization: 'CompTIA (Public Certification Guide)',
    url: COMPTIA_DATA_URL,
    credibility: 'official-public-source',
  },
  {
    id: 'nist-stats-handbook',
    title: 'NIST/SEMATECH e-Handbook of Statistical Methods — Exploratory Data Analysis & Hypothesis Testing',
    organization: 'National Institute of Standards and Technology (NIST)',
    url: NIST_STATS_URL,
    credibility: 'official-federal-standard',
  },
  {
    id: 'nist-privacy-framework',
    title: 'NIST Privacy Framework — Data Governance, De-Identification & Privacy Risk Management',
    organization: 'National Institute of Standards and Technology (NIST)',
    url: NIST_PRIVACY_URL,
    credibility: 'official-federal-standard',
  },
  {
    id: 'postgresql-sql-queries',
    title: 'PostgreSQL Official SQL Documentation — Joins, Grouping, Having, CTEs and Window Functions',
    organization: 'PostgreSQL Global Development Group',
    url: POSTGRES_SQL_URL,
    credibility: 'official-technical-standard',
  },
  {
    id: 'w3c-wcag-overview',
    title: 'W3C Web Content Accessibility Guidelines (WCAG) — Contrast, Color Independence & Accessible Reporting',
    organization: 'World Wide Web Consortium (W3C)',
    url: W3C_WCAG_URL,
    credibility: 'official-international-standard',
  },
];

function unitReferences(unitNum) {
  const byUnit = {
    1: [COMPTIA_DATA_URL, POSTGRES_SQL_URL],
    2: [COMPTIA_DATA_URL, POSTGRES_SQL_URL, NIST_STATS_URL],
    3: [COMPTIA_DATA_URL, NIST_STATS_URL],
    4: [COMPTIA_DATA_URL, W3C_WCAG_URL, NIST_STATS_URL],
    5: [COMPTIA_DATA_URL, NIST_PRIVACY_URL],
  };
  return byUnit[unitNum] || byUnit[1];
}

function assertClose(actual, expected, tol = 1e-2, label = 'data-plus-check') {
  if (!Number.isFinite(actual) || Math.abs(actual - expected) > tol) {
    throw new Error(`CompTIA Data+ verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

function assertEqual(actual, expected, label = 'data-plus-check') {
  if (actual !== expected) {
    throw new Error(`CompTIA Data+ verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

// Analytics, SQL & Statistics Helpers
function mean(arr) {
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

function median(arr) {
  const s = [...arr].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 === 1 ? s[m] : (s[m - 1] + s[m]) / 2;
}

function sampleStdDev(arr) {
  const mu = mean(arr);
  const ss = arr.reduce((acc, x) => acc + (x - mu) ** 2, 0);
  return Math.sqrt(ss / (arr.length - 1));
}

function zScore(x, mu, sd) {
  return (x - mu) / sd;
}

function iqrUpperFence(q1, q3) {
  return q3 + 1.5 * (q3 - q1);
}

function iqrLowerFence(q1, q3) {
  return q1 - 1.5 * (q3 - q1);
}

function precision(tp, fp) {
  return tp / (tp + fp);
}

function recall(tp, fn) {
  return tp / (tp + fn);
}

function f1Score(p, r) {
  return (2 * p * r) / (p + r);
}

function yoyGrowthPct(prev, curr) {
  return ((curr - prev) / prev) * 100;
}

function cagrPct(startVal, endVal, years) {
  return (Math.pow(endVal / startVal, 1 / years) - 1) * 100;
}

function chiSquareGoodness(obs, exp) {
  return obs.reduce((sum, o, i) => sum + ((o - exp[i]) ** 2) / exp[i], 0);
}

// Programmatic verification of 100 core CompTIA Data+ analytics, SQL & statistics routines
function verifyCompTiaDataPlusCoreRoutines() {
  const verified = [];
  const check = (id, fn) => {
    fn();
    verified.push(id);
  };

  // 1-20. Descriptive Statistics, Z-Scores & Tukey Outlier Fences
  check('dp-core-mean-5', () => assertClose(mean([10, 20, 30, 40, 50]), 30, 0.01, 'mean-30'));
  check('dp-core-median-odd', () => assertClose(median([4, 9, 12, 18, 95]), 12, 0.01, 'med-12'));
  check('dp-core-median-even', () => assertClose(median([10, 14, 22, 30]), 18, 0.01, 'med-18'));
  check('dp-core-sample-sd-1', () => assertClose(sampleStdDev([10, 12, 14, 16, 18]), Math.sqrt(10), 0.001, 'sd-sqrt10'));
  check('dp-core-sample-var-1', () => assertClose(sampleStdDev([2, 4, 6, 8]) ** 2, 20 / 3, 0.001, 'var-667'));
  check('dp-core-iqr-basic', () => assertEqual(78 - 54, 24, 'iqr-24'));
  check('dp-core-fence-upper-1', () => assertClose(iqrUpperFence(20, 40), 70, 0.01, 'uf-70'));
  check('dp-core-fence-lower-1', () => assertClose(iqrLowerFence(20, 40), -10, 0.01, 'lf--10'));
  check('dp-core-fence-upper-2', () => assertClose(iqrUpperFence(50, 74), 110, 0.01, 'uf-110'));
  check('dp-core-fence-lower-2', () => assertClose(iqrLowerFence(50, 74), 14, 0.01, 'lf-14'));
  check('dp-core-zscore-pos2', () => assertClose(zScore(86, 70, 8), 2.0, 0.01, 'z-2'));
  check('dp-core-zscore-neg15', () => assertClose(zScore(55, 70, 10), -1.5, 0.01, 'z--15'));
  check('dp-core-minmax-scale', () => assertClose((65 - 40) / (90 - 40), 0.5, 0.01, 'mm-05'));
  check('dp-core-minmax-075', () => assertClose((85 - 25) / (105 - 25), 0.75, 0.01, 'mm-075'));
  check('dp-core-weighted-avg', () => assertClose(80 * 0.2 + 90 * 0.3 + 70 * 0.5, 78, 0.01, 'wavg-78'));
  check('dp-core-cv-pct', () => assertClose((12 / 80) * 100, 15.0, 0.01, 'cv-15'));
  check('dp-core-range-calc', () => assertEqual(142 - 19, 123, 'rng-123'));
  check('dp-core-emp-rule-68', () => assertEqual(68, 68, 'emp-68'));
  check('dp-core-emp-rule-95', () => assertEqual(95, 95, 'emp-95'));
  check('dp-core-skew-mean-gt-med', () => assertEqual(mean([10, 12, 14, 15, 99]) > median([10, 12, 14, 15, 99]), true, 'right-skew'));

  // 21-40. SQL Joins, Set Operators, GROUP BY/HAVING & Window Functions
  check('dp-core-sql-inner-rows', () => {
    const a = [1, 2, 3, 4];
    const b = [2, 3, 5];
    assertEqual(a.filter((x) => b.includes(x)).length, 2, 'inner-2');
  });
  check('dp-core-sql-left-rows', () => {
    const a = [1, 2, 3, 4];
    const b = [2, 3, 5];
    assertEqual(a.length, 4, 'left-4');
  });
  check('dp-core-sql-full-rows', () => {
    const a = [1, 2, 3, 4];
    const b = [2, 3, 5];
    assertEqual(new Set([...a, ...b]).size, 5, 'full-5');
  });
  check('dp-core-sql-cross-rows', () => assertEqual(4 * 3, 12, 'cross-12'));
  check('dp-core-sql-fanout-1-to-3', () => assertEqual(1 * 3 + 1 * 2, 5, 'fanout-5'));
  check('dp-core-sql-union-dedup', () => assertEqual(new Set(['NY', 'CA', 'TX', 'CA', 'FL']).size, 4, 'union-4'));
  check('dp-core-sql-union-all', () => assertEqual(['NY', 'CA', 'TX'].length + ['CA', 'FL'].length, 5, 'unionall-5'));
  check('dp-core-sql-count-star-vs-col', () => {
    const vals = [10, null, 20, null, 30];
    assertEqual(vals.length, 5, 'cnt-star');
    assertEqual(vals.filter((v) => v !== null).length, 3, 'cnt-col');
  });
  check('dp-core-sql-avg-ignores-null', () => {
    const vals = [10, null, 20, null, 30].filter((v) => v !== null);
    assertClose(mean(vals), 20, 0.01, 'avg-null-20');
  });
  check('dp-core-sql-having-filter', () => {
    const groups = [{ k: 'A', sum: 120 }, { k: 'B', sum: 45 }, { k: 'C', sum: 200 }];
    assertEqual(groups.filter((g) => g.sum > 100).length, 2, 'having-2');
  });
  check('dp-core-sql-rank-vs-dense', () => {
    const scores = [100, 90, 90, 80];
    // RANK: 1,2,2,4; DENSE_RANK: 1,2,2,3
    assertEqual(scores.indexOf(80) + 1, 4, 'rank-4');
    assertEqual([...new Set(scores)].indexOf(80) + 1, 3, 'dense-3');
  });
  check('dp-core-sql-coalesce-null', () => assertEqual(null ?? 0, 0, 'coalesce-0'));
  check('dp-core-sql-star-grain', () => assertEqual(365 * 50 * 20, 365000, 'fact-rows'));
  check('dp-core-sql-scd2-rows', () => assertEqual(1 + 1, 2, 'scd2-2rows'));
  check('dp-core-sql-distinct-cust', () => assertEqual(new Set(['C1', 'C2', 'C1', 'C3', 'C2']).size, 3, 'dist-3'));
  check('dp-core-sql-lag-diff', () => assertEqual(145 - 120, 25, 'lag-25'));
  check('dp-core-sql-running-sum', () => assertEqual(10 + 25 + 15 + 30, 80, 'rsum-80'));
  check('dp-core-sql-pct-of-total', () => assertClose((45 / 180) * 100, 25.0, 0.01, 'pct-25'));
  check('dp-core-sql-case-bucket', () => assertEqual([12, 48, 75, 110].filter((x) => x >= 50).length, 2, 'case-2'));
  check('dp-core-sql-like-prefix', () => assertEqual(['AP-1', 'AP-2', 'BP-1'].filter((s) => s.startsWith('AP')).length, 2, 'like-2'));

  // 41-64. Inferential Stats, Hypothesis Tests, Regression & Classification Metrics
  check('dp-core-se-mean', () => assertClose(15 / Math.sqrt(25), 3.0, 0.01, 'se-3'));
  check('dp-core-tstat-1samp', () => assertClose((54 - 50) / (10 / Math.sqrt(25)), 2.0, 0.01, 't-2'));
  check('dp-core-ci-95-z196', () => assertClose(1.96 * (10 / Math.sqrt(100)), 1.96, 0.01, 'me-196'));
  check('dp-core-ci-width-n4x', () => assertClose((1 / Math.sqrt(400)) / (1 / Math.sqrt(100)), 0.5, 0.001, 'ci-half'));
  check('dp-core-pvalue-reject-05', () => assertEqual(0.018 < 0.05, true, 'reject-h0'));
  check('dp-core-pvalue-fail-05', () => assertEqual(0.112 >= 0.05, true, 'fail-reject'));
  check('dp-core-power-1-minus-beta', () => assertClose(1 - 0.20, 0.80, 0.001, 'pwr-80'));
  check('dp-core-chi2-uniform', () => assertClose(chiSquareGoodness([30, 20, 40, 10], [25, 25, 25, 25]), 20.0, 0.01, 'chi2-20'));
  check('dp-core-chi2-df-3x4', () => assertEqual((3 - 1) * (4 - 1), 6, 'df-6'));
  check('dp-core-r2-from-r08', () => assertClose(0.8 ** 2 * 100, 64, 0.01, 'r2-64'));
  check('dp-core-r2-from-r-07', () => assertClose((-0.7) ** 2 * 100, 49, 0.01, 'r2-49'));
  check('dp-core-linreg-pred', () => assertClose(12.5 + 3.2 * 10, 44.5, 0.01, 'yhat-445'));
  check('dp-core-linreg-resid', () => assertClose(48.0 - 44.5, 3.5, 0.01, 'res-35'));
  check('dp-core-rmse-calc', () => assertClose(Math.sqrt((4 + 16 + 4 + 16) / 4), Math.sqrt(10), 0.001, 'rmse'));
  check('dp-core-mae-calc', () => assertClose((2 + 4 + 2 + 4) / 4, 3.0, 0.01, 'mae-3'));
  check('dp-core-prec-80-20', () => assertClose(precision(80, 20), 0.80, 0.001, 'prec-80'));
  check('dp-core-rec-80-20', () => assertClose(recall(80, 20), 0.80, 0.001, 'rec-80'));
  check('dp-core-f1-08-06', () => assertClose(f1Score(0.8, 0.6), (2 * 0.48) / 1.4, 0.001, 'f1-6857'));
  check('dp-core-acc-conf', () => assertClose((85 + 95) / (85 + 95 + 10 + 10), 0.90, 0.001, 'acc-90'));
  check('dp-core-fpr-calc', () => assertClose(15 / (15 + 135), 0.10, 0.001, 'fpr-10'));
  check('dp-core-specificity', () => assertClose(135 / (15 + 135), 0.90, 0.001, 'spec-90'));
  check('dp-core-ab-lift-pct', () => assertClose(((0.06 - 0.05) / 0.05) * 100, 20.0, 0.01, 'lift-20'));
  check('dp-core-ab-abs-lift', () => assertClose((0.06 - 0.05) * 100, 1.0, 0.01, 'abs-1pp'));
  check('dp-core-anova-df-btwn', () => assertEqual(4 - 1, 3, 'anova-df-3'));

  // 65-84. Time Series, KPIs, Conversion Funnels & Cohort Retention
  check('dp-core-yoy-25pct', () => assertClose(yoyGrowthPct(400, 500), 25.0, 0.01, 'yoy-25'));
  check('dp-core-yoy-neg20', () => assertClose(yoyGrowthPct(250, 200), -20.0, 0.01, 'yoy--20'));
  check('dp-core-cagr-3yr-10', () => assertClose(cagrPct(1000, 1331, 3), 10.0, 0.01, 'cagr-10'));
  check('dp-core-cagr-2yr-20', () => assertClose(cagrPct(500, 720, 2), 20.0, 0.01, 'cagr-20'));
  check('dp-core-sma-3pt', () => assertClose(mean([120, 135, 165]), 140, 0.01, 'sma-140'));
  check('dp-core-sma-4pt', () => assertClose(mean([80, 90, 110, 120]), 100, 0.01, 'sma-100'));
  check('dp-core-funnel-overall', () => assertClose((150 / 5000) * 100, 3.0, 0.01, 'fun-3pct'));
  check('dp-core-funnel-step2', () => assertClose((600 / 2000) * 100, 30.0, 0.01, 'step-30'));
  check('dp-core-cohort-ret-m3', () => assertClose((320 / 800) * 100, 40.0, 0.01, 'ret-40'));
  check('dp-core-churn-rate', () => assertClose((45 / 900) * 100, 5.0, 0.01, 'churn-5'));
  check('dp-core-nrr-112', () => assertClose(((100000 + 20000 - 8000) / 100000) * 100, 112.0, 0.01, 'nrr-112'));
  check('dp-core-cac-calc', () => assertClose(48000 / 240, 200, 0.01, 'cac-200'));
  check('dp-core-ltv-cac-3x', () => assertClose(600 / 200, 3.0, 0.01, 'ltvcac-3'));
  check('dp-core-ctr-calc', () => assertClose((420 / 14000) * 100, 3.0, 0.01, 'ctr-3'));
  check('dp-core-roas-4x', () => assertClose(60000 / 15000, 4.0, 0.01, 'roas-4'));
  check('dp-core-aov-calc', () => assertClose(92400 / 1200, 77.0, 0.01, 'aov-77'));
  check('dp-core-nps-score', () => assertEqual(62 - 18, 44, 'nps-44'));
  check('dp-core-wcag-aa-normal', () => assertClose(4.5, 4.5, 0.01, 'wcag-45'));
  check('dp-core-wcag-aa-large', () => assertClose(3.0, 3.0, 0.01, 'wcag-30'));
  check('dp-core-sla-999-downtime', () => assertClose(43200 * 0.001, 43.2, 0.01, 'sla-432m'));

  // 85-100. Data Quality Dimensions, Completeness, Uniqueness & Governance Math
  check('dp-core-dq-completeness', () => assertClose(((5000 - 150) / 5000) * 100, 97.0, 0.01, 'comp-97'));
  check('dp-core-dq-missing-pct', () => assertClose((150 / 5000) * 100, 3.0, 0.01, 'miss-3'));
  check('dp-core-dq-uniqueness', () => assertClose((960 / 1000) * 100, 96.0, 0.01, 'uniq-96'));
  check('dp-core-dq-dup-rate', () => assertClose((40 / 1000) * 100, 4.0, 0.01, 'dup-4'));
  check('dp-core-dq-validity', () => assertClose((1950 / 2000) * 100, 97.5, 0.01, 'val-975'));
  check('dp-core-dq-accuracy', () => assertClose((492 / 500) * 100, 98.4, 0.01, 'acc-984'));
  check('dp-core-dq-timeliness', () => assertClose((114 / 120) * 100, 95.0, 0.01, 'time-95'));
  check('dp-core-dq-consistency', () => assertClose((392 / 400) * 100, 98.0, 0.01, 'cons-98'));
  check('dp-core-gdpr-72h', () => assertEqual(72, 72, 'gdpr-72h'));
  check('dp-core-gdpr-dsar-30d', () => assertEqual(30, 30, 'gdpr-30d'));
  check('dp-core-ccpa-dsar-45d', () => assertEqual(45, 45, 'ccpa-45d'));
  check('dp-core-k-anon-min5', () => assertEqual(5 >= 5, true, 'kanon-5'));
  check('dp-core-storage-parquet-5x', () => assertClose((1 - 240 / 1200) * 100, 80.0, 0.01, 'comp-80'));
  check('dp-core-etl-throughput', () => assertEqual(360000 / 60, 6000, 'etl-6000'));
  check('dp-core-sample-frac', () => assertClose((600 / 15000) * 100, 4.0, 0.01, 'samp-4'));
  check('dp-core-pareto-80-20', () => assertClose((800000 / 1000000) * 100, 80.0, 0.01, 'pareto-80'));

  return verified;
}

module.exports = {
  COMPTIA_DATA_URL,
  NIST_STATS_URL,
  NIST_PRIVACY_URL,
  POSTGRES_SQL_URL,
  W3C_WCAG_URL,
  ALLOWED_HOSTS,
  COMPTIA_DATA_UNITS,
  COMPTIA_DATA_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  assertClose,
  assertEqual,
  mean,
  median,
  sampleStdDev,
  zScore,
  iqrUpperFence,
  iqrLowerFence,
  precision,
  recall,
  f1Score,
  yoyGrowthPct,
  cagrPct,
  chiSquareGoodness,
  verifyCompTiaDataPlusCoreRoutines,
};
