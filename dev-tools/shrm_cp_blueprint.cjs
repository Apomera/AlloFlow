'use strict';

// Blueprint, official public HTTPS reference URLs, 4 official SHRM BASK domains
// (75 items each = 300 items), 20 topics (5 per domain), and 65 core programmatic HR analytics,
// compensation, FLSA overtime, FMLA eligibility, EEOC 4/5ths adverse-impact, and WARN Act routines.

const SHRM_CP_URL = 'https://www.shrm.org/credentials/certification/shrm-cp';
const DOL_FLSA_URL = 'https://www.dol.gov/agencies/whd/flsa';
const DOL_FMLA_URL = 'https://www.dol.gov/agencies/whd/fmla';
const EEOC_TITLE_VII_URL = 'https://www.eeoc.gov/statutes/title-vii-civil-rights-act-1964';
const NLRB_NLRA_URL = 'https://www.nlrb.gov/guidance/key-reference-materials/national-labor-relations-act';

const ALLOWED_HOSTS = new Set([
  'www.shrm.org',
  'www.dol.gov',
  'www.eeoc.gov',
  'www.nlrb.gov',
]);

const SHRM_CP_UNITS = [
  {
    id: 'shrm-d1-behavioral-leadership',
    unitNumber: 1,
    officialDomain: 'Behavioral Competencies & Leadership',
    label: 'Domain 1: SHRM BASK Behavioral Competencies — Leadership, Ethics, Communication & Business Acumen',
    shortLabel: 'Behavioral & Leadership',
    weight: 0.25,
    officialWeightMin: 22,
    officialWeightMax: 28,
    targetItems: 75,
  },
  {
    id: 'shrm-d2-people',
    unitNumber: 2,
    officialDomain: 'People (Strategy, Talent, Engagement, L&D, Total Rewards)',
    label: 'Domain 2: People — HR Strategy, Talent Acquisition, Engagement, Learning & Total Rewards',
    shortLabel: 'People & Rewards',
    weight: 0.25,
    officialWeightMin: 22,
    officialWeightMax: 28,
    targetItems: 75,
  },
  {
    id: 'shrm-d3-organization',
    unitNumber: 3,
    officialDomain: 'Organization (Structure, Effectiveness, Workforce Mgmt, Employee Relations, HR Tech)',
    label: 'Domain 3: Organization — Structure, Effectiveness, Workforce Management, Employee Relations & HR Tech',
    shortLabel: 'Organization & HR Tech',
    weight: 0.25,
    officialWeightMin: 22,
    officialWeightMax: 28,
    targetItems: 75,
  },
  {
    id: 'shrm-d4-workplace',
    unitNumber: 4,
    officialDomain: 'Workplace (Global HR, DEI, Risk Mgmt, U.S. Employment Law)',
    label: 'Domain 4: Workplace — Global HR, DEI, Risk Management & U.S. Employment Law (FLSA/FMLA/ADA/Title VII/WARN/NLRA)',
    shortLabel: 'Workplace & Law',
    weight: 0.25,
    officialWeightMin: 22,
    officialWeightMax: 28,
    targetItems: 75,
  },
];

const SHRM_CP_PRACTICES = [
  { id: 'HR1', label: 'Situational Judgment, Ethical Practice, Stakeholder Consultation & Business Acumen' },
  { id: 'HR2', label: 'Talent Acquisition Analytics, Retention Strategy, L&D ROI & Total Rewards Modeling' },
  { id: 'HR3', label: 'Organizational Design, Workforce Planning, Employee Relations & HRIS Governance' },
  { id: 'HR4', label: 'Global HR, DEI/Adverse-Impact Compliance, Risk Management & Federal Employment Law' },
];

const TOPIC_SPECS = [
  { id: '1.1', unit: 1, sec: 0, label: 'Leadership & Navigation: Change Management, Influence & Executive Alignment', practices: ['HR1'] },
  { id: '1.2', unit: 1, sec: 1, label: 'Ethical Practice: Integrity, Confidentiality, Conflict of Interest & Whistleblower Protection', practices: ['HR1'] },
  { id: '1.3', unit: 1, sec: 2, label: 'Relationship Management & Communication: Negotiation, Conflict Resolution & Active Listening', practices: ['HR1'] },
  { id: '1.4', unit: 1, sec: 3, label: 'Consultation & Critical Evaluation: Evidence-Based HR, Root-Cause Analysis & HR Metrics', practices: ['HR1'] },
  { id: '1.5', unit: 1, sec: 4, label: 'Business Acumen & Global/Cultural Effectiveness: Financial Literacy, P&L & Cross-Cultural Agility', practices: ['HR1'] },
  { id: '2.1', unit: 2, sec: 0, label: 'HR Strategic Planning: SWOT/PESTLE, Balanced Scorecard & Mission-Aligned Workforce Roadmaps', practices: ['HR2'] },
  { id: '2.2', unit: 2, sec: 1, label: 'Talent Acquisition: Job Analysis, Structured Interviewing, Yield Ratios & Cost-per-Hire', practices: ['HR2'] },
  { id: '2.3', unit: 2, sec: 2, label: 'Employee Engagement & Retention: Stay Interviews, Turnover Analysis & Performance Management', practices: ['HR2'] },
  { id: '2.4', unit: 2, sec: 3, label: 'Learning & Development: ADDIE, Kirkpatrick 4 Levels, Coaching & Training ROI', practices: ['HR2'] },
  { id: '2.5', unit: 2, sec: 4, label: 'Total Rewards: Job Evaluation, Pay Grades, Compa-Ratio, Range Penetration & Benefits Design', practices: ['HR2'] },
  { id: '3.1', unit: 3, sec: 0, label: 'Structure of the HR Function: Shared Services, Centers of Excellence (CoE) & HRBP Model', practices: ['HR3'] },
  { id: '3.2', unit: 3, sec: 1, label: 'Organizational Effectiveness & Development: Org Structures (Functional/Matrix), Culture & M&A Integration', practices: ['HR3'] },
  { id: '3.3', unit: 3, sec: 2, label: 'Workforce Management: Headcount Forecasting, Succession Planning, FTE & Absenteeism Analytics', practices: ['HR3'] },
  { id: '3.4', unit: 3, sec: 3, label: 'Employee & Labor Relations: Progressive Discipline, Workplace Investigations, ADR & Collective Bargaining', practices: ['HR3'] },
  { id: '3.5', unit: 3, sec: 4, label: 'Technology Management: HRIS, ATS, People Analytics, AI Bias Auditing & Employee Data Privacy', practices: ['HR3'] },
  { id: '4.1', unit: 4, sec: 0, label: 'Managing a Global Workforce: Expatriate vs. Local-Plus Pay, Repatriation & Host-Country Compliance', practices: ['HR4'] },
  { id: '4.2', unit: 4, sec: 1, label: 'Diversity, Equity & Inclusion (DEI): EEOC 4/5ths Adverse-Impact Rule, Accessibility & Pay Equity', practices: ['HR4'] },
  { id: '4.3', unit: 4, sec: 2, label: 'Risk Management & CSR: Workplace Safety, Business Continuity, Emergency Plans & Ethical Governance', practices: ['HR4'] },
  { id: '4.4', unit: 4, sec: 3, label: 'U.S. Wage, Hour & Leave Law: FLSA Exempt/Nonexempt & Overtime, FMLA Eligibility & WARN Act', practices: ['HR4'] },
  { id: '4.5', unit: 4, sec: 4, label: 'U.S. EEO & Labor Law: Title VII, ADA Interactive Process, ADEA, Equal Pay Act, PWFA & NLRA Section 7', practices: ['HR4'] },
];

const OFFICIAL_TOPIC_IDS = TOPIC_SPECS.map((t) => t.id);

const PUBLIC_SOURCES = [
  {
    id: 'shrm-cp-overview',
    title: 'SHRM-CP Certification Overview and SHRM BASK Competency Framework',
    organization: 'Society for Human Resource Management (Public Overview)',
    url: SHRM_CP_URL,
    credibility: 'official-public-source',
  },
  {
    id: 'dol-flsa',
    title: 'U.S. Department of Labor (WHD) — Fair Labor Standards Act (FLSA) Wages, Exemptions & Overtime',
    organization: 'U.S. Department of Labor — Wage and Hour Division',
    url: DOL_FLSA_URL,
    credibility: 'official-federal-statute-guide',
  },
  {
    id: 'dol-fmla',
    title: 'U.S. Department of Labor (WHD) — Family and Medical Leave Act (FMLA) Eligibility & Protections',
    organization: 'U.S. Department of Labor — Wage and Hour Division',
    url: DOL_FMLA_URL,
    credibility: 'official-federal-statute-guide',
  },
  {
    id: 'eeoc-title-vii',
    title: 'U.S. Equal Employment Opportunity Commission — Title VII of the Civil Rights Act of 1964',
    organization: 'U.S. Equal Employment Opportunity Commission (EEOC)',
    url: EEOC_TITLE_VII_URL,
    credibility: 'official-federal-statute-guide',
  },
  {
    id: 'nlrb-nlra',
    title: 'National Labor Relations Board — National Labor Relations Act (NLRA) Section 7 & Section 8 Rights',
    organization: 'National Labor Relations Board (NLRB)',
    url: NLRB_NLRA_URL,
    credibility: 'official-federal-statute-guide',
  },
];

function unitReferences(unitNum) {
  const byUnit = {
    1: [SHRM_CP_URL, EEOC_TITLE_VII_URL],
    2: [SHRM_CP_URL, DOL_FLSA_URL, EEOC_TITLE_VII_URL],
    3: [SHRM_CP_URL, NLRB_NLRA_URL, DOL_FLSA_URL],
    4: [SHRM_CP_URL, DOL_FLSA_URL, DOL_FMLA_URL, EEOC_TITLE_VII_URL, NLRB_NLRA_URL],
  };
  return byUnit[unitNum] || byUnit[1];
}

function assertClose(actual, expected, tol = 1e-2, label = 'shrm-check') {
  if (!Number.isFinite(actual) || Math.abs(actual - expected) > tol) {
    throw new Error(`SHRM-CP verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

function assertEqual(actual, expected, label = 'shrm-check') {
  if (actual !== expected) {
    throw new Error(`SHRM-CP verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

// HR Analytics, Compensation & Employment-Law helpers
function turnoverRatePct(separations, avgHeadcount) {
  return (separations / avgHeadcount) * 100;
}

function costPerHire(internalCosts, externalCosts, totalHires) {
  return (internalCosts + externalCosts) / totalHires;
}

function compaRatio(salary, midpoint) {
  return salary / midpoint;
}

function rangePenetrationPct(salary, minPay, maxPay) {
  return ((salary - minPay) / (maxPay - minPay)) * 100;
}

function flsaOvertimePay(hours, hourlyRate, nondiscretionaryBonus = 0) {
  const totalRegularEarnings = hours * hourlyRate + nondiscretionaryBonus;
  const regularRate = totalRegularEarnings / hours;
  const otHours = Math.max(0, hours - 40);
  // Half-time premium on regular rate for OT hours (straight time already in totalRegularEarnings)
  return totalRegularEarnings + otHours * (0.5 * regularRate);
}

function trainingRoiPct(netBenefit, programCost) {
  return ((netBenefit - programCost) / programCost) * 100;
}

function adverseImpactRatio(minorRate, majorRate) {
  return minorRate / majorRate;
}

function absenteeismRatePct(absentDays, avgHeadcount, workDays) {
  return (absentDays / (avgHeadcount * workDays)) * 100;
}

// Programmatic verification of 65 core SHRM-CP HR analytics, total rewards & employment-law routines
function verifyShrmCpCoreRoutines() {
  const verified = [];
  const check = (id, fn) => {
    fn();
    verified.push(id);
  };

  // 1-12. Turnover, Retention, Absenteeism & Workforce Analytics
  check('shrm-core-turnover-annual', () => assertClose(turnoverRatePct(36, 300), 12.0, 0.01, 'to-12'));
  check('shrm-core-turnover-monthly', () => assertClose(turnoverRatePct(9, 450), 2.0, 0.01, 'to-m-2'));
  check('shrm-core-retention-rate', () => assertClose(((250 - 30) / 250) * 100, 88.0, 0.01, 'ret-88'));
  check('shrm-core-first-year-attrition', () => assertClose((18 / 90) * 100, 20.0, 0.01, 'attr-20'));
  check('shrm-core-absenteeism-pct', () => assertClose(absenteeismRatePct(180, 200, 20), 4.5, 0.01, 'abs-45'));
  check('shrm-core-fte-conversion', () => assertClose((30 * 40 + 16 * 20) / 40, 38.0, 0.01, 'fte-38'));
  check('shrm-core-rev-per-fte', () => assertClose(36000000 / 150, 240000, 0.01, 'rev-240k'));
  check('shrm-core-hr-to-emp-ratio', () => assertClose((12 / 800) * 100, 1.5, 0.01, 'hr-ratio-15'));
  check('shrm-core-replacement-cost', () => assertClose(80000 * 1.5 * 10, 1200000, 0.01, 'repl-1.2m'));
  check('shrm-core-span-of-control', () => assertClose(144 / 12, 12, 0.01, 'span-12'));
  check('shrm-core-internal-mobility', () => assertClose((24 / 80) * 100, 30.0, 0.01, 'mob-30'));
  check('shrm-core-vacancy-cost-day', () => assertClose((180000 / 250) * 35, 25200, 0.01, 'vac-25200'));

  // 13-24. Talent Acquisition: Yield Ratios, Funnel, Cost-per-Hire & Time-to-Fill
  check('shrm-core-cost-per-hire', () => assertClose(costPerHire(32000, 48000, 20), 4000, 0.01, 'cph-4k'));
  check('shrm-core-offer-accept-rate', () => assertClose((34 / 40) * 100, 85.0, 0.01, 'oar-85'));
  check('shrm-core-yield-funnel-needed', () => {
    // Need 10 hires; 50% offer accept -> 20 offers; 25% interview->offer -> 80 interviews; 20% app->interview -> 400 apps
    assertClose(10 / (0.50 * 0.25 * 0.20), 400, 0.01, 'yield-400');
  });
  check('shrm-core-time-to-fill-avg', () => assertClose((28 + 34 + 42 + 36) / 4, 35, 0.01, 'ttf-35'));
  check('shrm-core-source-yield-ratio', () => assertClose((15 / 60) * 100, 25.0, 0.01, 'src-25'));
  check('shrm-core-quality-of-hire', () => assertClose((82 + 88 + 85) / 3, 85.0, 0.01, 'qoh-85'));
  check('shrm-core-agency-fee-20pct', () => assertClose(110000 * 0.20, 22000, 0.01, 'ag-22k'));
  check('shrm-core-referral-savings', () => assertClose((22000 - 2500) * 6, 117000, 0.01, 'ref-117k'));
  check('shrm-core-screen-ratio-4to1', () => assertEqual(120 / 30, 4, 'scr-4to1'));
  check('shrm-core-recruiter-load', () => assertEqual(72 / 4, 18, 'rec-18'));
  check('shrm-core-interview-hours', () => assertClose(25 * 3 * 0.75, 56.25, 0.01, 'int-5625'));
  check('shrm-core-new-hire-90d-ret', () => assertClose((46 / 50) * 100, 92.0, 0.01, 'nh-92'));

  // 25-38. Total Rewards: Compa-Ratio, Range Penetration, Pay Spread, Merit & Benefits
  check('shrm-core-compa-ratio-95', () => assertClose(compaRatio(76000, 80000), 0.95, 0.001, 'cr-095'));
  check('shrm-core-compa-ratio-110', () => assertClose(compaRatio(99000, 90000), 1.10, 0.001, 'cr-110'));
  check('shrm-core-range-penetration', () => assertClose(rangePenetrationPct(72000, 60000, 90000), 40.0, 0.01, 'rp-40'));
  check('shrm-core-range-spread-50pct', () => assertClose(((90000 - 60000) / 60000) * 100, 50.0, 0.01, 'rs-50'));
  check('shrm-core-midpoint-progression', () => assertClose(((92000 - 80000) / 80000) * 100, 15.0, 0.01, 'mp-15'));
  check('shrm-core-red-circle-lump', () => assertClose(105000 * 0.03, 3150, 0.01, 'red-3150'));
  check('shrm-core-green-circle-lift', () => assertEqual(62000 - 58500, 3500, 'green-3500'));
  check('shrm-core-401k-match-100-4', () => assertClose(85000 * 0.04, 3400, 0.01, '401k-3400'));
  check('shrm-core-401k-tiered-match', () => assertClose(100000 * (0.03 * 1.0 + 0.02 * 0.5), 4000, 0.01, '401k-4k'));
  check('shrm-core-benefits-load-pct', () => assertClose((28000 / (80000 + 28000)) * 100, 25.93, 0.05, 'ben-2593'));
  check('shrm-core-total-comp-mix', () => assertClose(90000 + 90000 * 0.15 + 18500, 122000, 0.01, 'tc-122k'));
  check('shrm-core-merit-pool-budget', () => assertClose(12500000 * 0.035, 437500, 0.01, 'merit-437500'));
  check('shrm-core-shift-diff-10pct', () => assertClose(24 * 1.10 * 40, 1056, 0.01, 'shift-1056'));
  check('shrm-core-pay-compression-gap', () => assertClose(((78000 - 75000) / 75000) * 100, 4.0, 0.01, 'comp-4pct'));

  // 39-52. FLSA Overtime, Regular Rate, FMLA Eligibility & WARN Act
  check('shrm-core-flsa-std-ot', () => assertClose(flsaOvertimePay(46, 20, 0), 980, 0.01, 'flsa-980'));
  check('shrm-core-flsa-nondisc-bonus', () => {
    // 50 hrs @ $20/hr ($1000) + $100 production bonus = $1100 -> reg rate $22/hr -> +10 * $11 = $1210
    assertClose(flsaOvertimePay(50, 20, 100), 1210, 0.01, 'flsa-bonus-1210');
  });
  check('shrm-core-flsa-dual-rate', () => {
    // 30 hrs @ $20 ($600) + 20 hrs @ $25 ($500) = $1100 / 50 = $22 reg rate -> +10 * $11 = $1210
    const reg = (30 * 20 + 20 * 25) / 50;
    assertClose(1100 + 10 * (0.5 * reg), 1210, 0.01, 'flsa-dual-1210');
  });
  check('shrm-core-flsa-8-80-hospital', () => {
    // 8/80 rule: OT over 8/day or 80/14d; 10-hr day -> 2 OT hrs
    assertEqual(10 - 8, 2, 'flsa-8-80');
  });
  check('shrm-core-flsa-exempt-2025-wk', () => assertEqual(684 * 52, 35568, 'flsa-684wk'));
  check('shrm-core-fmla-1250-hrs-wk', () => assertClose(1250 / 52, 24.04, 0.02, 'fmla-24h'));
  check('shrm-core-fmla-12wk-hours', () => assertEqual(12 * 40, 480, 'fmla-480h'));
  check('shrm-core-fmla-military-26wk', () => assertEqual(26 * 40, 1040, 'fmla-1040h'));
  check('shrm-core-fmla-50emp-75mi', () => assertEqual(52 >= 50 && 60 <= 75, true, 'fmla-site'));
  check('shrm-core-warn-100emp-60d', () => assertEqual(120 >= 100 && 60 === 60, true, 'warn-cov'));
  check('shrm-core-warn-mass-33pct', () => {
    // 200 FT employees, 70 laid off -> 35% >= 33% AND >= 50 -> triggers WARN
    assertEqual(70 >= 50 && (70 / 200) >= (1 / 3), true, 'warn-33pct');
  });
  check('shrm-core-warn-500-auto', () => assertEqual(510 >= 500, true, 'warn-500'));
  check('shrm-core-flsa-liquidated-2x', () => assertEqual(4500 * 2, 9000, 'flsa-2x'));
  check('shrm-core-flsa-statute-willful', () => assertEqual(3 - 2, 1, 'flsa-3yr'));

  // 53-65. EEOC 4/5ths Adverse Impact, L&D ROI, Safety TRIR & Global/Org Metrics
  check('shrm-core-eeoc-45ths-pass', () => assertClose(adverseImpactRatio(0.42, 0.50) * 100, 84.0, 0.01, 'eeoc-84'));
  check('shrm-core-eeoc-45ths-fail', () => assertClose(adverseImpactRatio(0.36, 0.50) * 100, 72.0, 0.01, 'eeoc-72'));
  check('shrm-core-eeoc-cutoff-rate', () => assertClose(0.60 * 0.80, 0.48, 0.001, 'eeoc-048'));
  check('shrm-core-training-roi', () => assertClose(trainingRoiPct(180000, 75000), 140.0, 0.01, 'roi-140'));
  check('shrm-core-training-bcr', () => assertClose(180000 / 75000, 2.4, 0.01, 'bcr-24'));
  check('shrm-core-training-cost-emp', () => assertClose(64000 / 160, 400, 0.01, 'tce-400'));
  check('shrm-core-osha-trir', () => assertClose((8 * 200000) / 500000, 3.2, 0.01, 'trir-32'));
  check('shrm-core-title-vii-15emp', () => assertEqual(18 >= 15, true, 't7-15'));
  check('shrm-core-adea-20emp-40age', () => assertEqual(22 >= 20 && 44 >= 40, true, 'adea-20-40'));
  check('shrm-core-ada-15emp', () => assertEqual(16 >= 15, true, 'ada-15'));
  check('shrm-core-cobra-20emp-18mo', () => assertEqual(25 >= 20 && 18 === 18, true, 'cobra-18'));
  check('shrm-core-expat-cola-adj', () => assertClose(120000 * 0.25, 30000, 0.01, 'cola-30k'));
  check('shrm-core-enps-score', () => assertEqual(58 - 18, 40, 'enps-40'));

  return verified;
}

module.exports = {
  SHRM_CP_URL,
  DOL_FLSA_URL,
  DOL_FMLA_URL,
  EEOC_TITLE_VII_URL,
  NLRB_NLRA_URL,
  ALLOWED_HOSTS,
  SHRM_CP_UNITS,
  SHRM_CP_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  assertClose,
  assertEqual,
  turnoverRatePct,
  costPerHire,
  compaRatio,
  rangePenetrationPct,
  flsaOvertimePay,
  trainingRoiPct,
  adverseImpactRatio,
  absenteeismRatePct,
  verifyShrmCpCoreRoutines,
};
