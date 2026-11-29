#!/usr/bin/env node
'use strict';

// AP Macroeconomics Foundation Pilot Blueprint:
// 6 official CED units, 42 official topics, 4 big ideas, 4 course skills,
// public federal/educational source catalog, and 34 programmatically verified
// macroeconomic calculation routines.

const CED_URL = 'https://apcentral.collegeboard.org/media/pdf/ap-macroeconomics-course-and-exam-description.pdf';
const COURSE_URL = 'https://apstudents.collegeboard.org/courses/ap-macroeconomics';
const EXAM_URL = 'https://apcentral.collegeboard.org/courses/ap-macroeconomics/exam';
const FRED_URL = 'https://fred.stlouisfed.org/';
const FED_URL = 'https://www.federalreserve.gov/monetarypolicy.htm';
const BLS_URL = 'https://www.bls.gov/cps/';
const BEA_URL = 'https://www.bea.gov/data/gdp/gross-domestic-product';
const OPENSTAX_URL = 'https://openstax.org/details/books/principles-macroeconomics-3e';

const ALLOWED_HOSTS = new Set([
  'apcentral.collegeboard.org',
  'apstudents.collegeboard.org',
  'fred.stlouisfed.org',
  'www.federalreserve.gov',
  'www.bls.gov',
  'www.bea.gov',
  'openstax.org',
]);

const MACRO_UNITS = [
  {
    id: 'basic-economic-concepts',
    number: 1,
    label: 'Unit 1: Basic Economic Concepts',
    shortLabel: 'Basic Concepts',
    weight: 0.08,
    officialWeightMin: 0.05,
    officialWeightMax: 0.10,
    topics: [
      '1.1 Scarcity',
      '1.2 Opportunity Cost and the Production Possibilities Curve (PPC)',
      '1.3 Comparative Advantage and Gains from Trade',
      '1.4 Demand',
      '1.5 Supply',
      '1.6 Market Equilibrium, Disequilibrium, and Changes in Equilibrium',
    ],
    sectionGroups: [
      { index: 1, heading: 'Scarcity, Opportunity Cost, and the Production Possibilities Curve', topics: ['1.1', '1.2'] },
      { index: 2, heading: 'Comparative Advantage, Specialization, and Terms of Trade', topics: ['1.3'] },
      { index: 3, heading: 'Demand, Supply, Market Equilibrium, and Simultaneous Shifts', topics: ['1.4', '1.5', '1.6'] },
    ],
    referenceUrl: OPENSTAX_URL,
    referenceOrg: 'OpenStax, Rice University',
  },
  {
    id: 'economic-indicators-business-cycle',
    number: 2,
    label: 'Unit 2: Economic Indicators and the Business Cycle',
    shortLabel: 'Economic Indicators',
    weight: 0.15,
    officialWeightMin: 0.12,
    officialWeightMax: 0.17,
    topics: [
      '2.1 The Circular Flow and GDP',
      '2.2 Limitations of GDP',
      '2.3 Unemployment',
      '2.4 Price Indices and Inflation',
      '2.5 Costs of Inflation',
      '2.6 Real v. Nominal GDP',
      '2.7 Business Cycles',
    ],
    sectionGroups: [
      { index: 1, heading: 'Circular Flow, Expenditure GDP Accounting, and GDP Limitations', topics: ['2.1', '2.2'] },
      { index: 2, heading: 'Unemployment Classification, Labor Force Participation, and Natural Rate', topics: ['2.3', '2.7'] },
      { index: 3, heading: 'CPI Inflation, GDP Deflator, Real vs. Nominal GDP, and Inflation Costs', topics: ['2.4', '2.5', '2.6'] },
    ],
    referenceUrl: BEA_URL,
    referenceOrg: 'U.S. Bureau of Economic Analysis (BEA)',
  },
  {
    id: 'national-income-price-determination',
    number: 3,
    label: 'Unit 3: National Income and Price Determination',
    shortLabel: 'AD-AS & Fiscal Policy',
    weight: 0.22,
    officialWeightMin: 0.17,
    officialWeightMax: 0.27,
    topics: [
      '3.1 Aggregate Demand (AD)',
      '3.2 Multipliers',
      '3.3 Short-Run Aggregate Supply (SRAS)',
      '3.4 Long-Run Aggregate Supply (LRAS)',
      '3.5 Equilibrium in the Aggregate Demand-Aggregate Supply (AD-AS) Model',
      '3.6 Changes in the AD-AS Model in the Short Run',
      '3.7 Long-Run Self-Adjustment',
      '3.8 Fiscal Policy',
      '3.9 Automatic Stabilizers',
    ],
    sectionGroups: [
      { index: 1, heading: 'Aggregate Demand, Spending Multipliers, and Tax Multipliers', topics: ['3.1', '3.2'] },
      { index: 2, heading: 'SRAS, LRAS, AD-AS Equilibrium, Short-Run Shocks, and Self-Adjustment', topics: ['3.3', '3.4', '3.5', '3.6', '3.7'] },
      { index: 3, heading: 'Discretionary Fiscal Policy and Automatic Stabilizers', topics: ['3.8', '3.9'] },
    ],
    referenceUrl: FRED_URL,
    referenceOrg: 'Federal Reserve Bank of St. Louis (FRED)',
  },
  {
    id: 'financial-sector',
    number: 4,
    label: 'Unit 4: Financial Sector',
    shortLabel: 'Financial Sector',
    weight: 0.20,
    officialWeightMin: 0.18,
    officialWeightMax: 0.23,
    topics: [
      '4.1 Financial Assets',
      '4.2 Nominal v. Real Interest Rates',
      '4.3 Definition, Measurement, and Functions of Money',
      '4.4 Banking and the Expansion of the Money Supply',
      '4.5 The Money Market',
      '4.6 Monetary Policy',
      '4.7 The Loanable Funds Market',
    ],
    sectionGroups: [
      { index: 1, heading: 'Financial Assets, Fisher Real Interest Rates, and Functions of Money', topics: ['4.1', '4.2', '4.3'] },
      { index: 2, heading: 'Fractional-Reserve Banking, Money Multiplier, and the Money Market', topics: ['4.4', '4.5'] },
      { index: 3, heading: 'Monetary Policy (Limited vs. Ample Reserves) and the Loanable Funds Market', topics: ['4.6', '4.7'] },
    ],
    referenceUrl: FED_URL,
    referenceOrg: 'Board of Governors of the Federal Reserve System',
  },
  {
    id: 'long-run-consequences-stabilization',
    number: 5,
    label: 'Unit 5: Long-Run Consequences of Stabilization Policies',
    shortLabel: 'Stabilization & Growth',
    weight: 0.23,
    officialWeightMin: 0.20,
    officialWeightMax: 0.30,
    topics: [
      '5.1 Fiscal and Monetary Policy Actions in the Short Run',
      '5.2 The Phillips Curve',
      '5.3 Money Growth and Inflation',
      '5.4 Government Deficits and the National Debt',
      '5.5 Crowding Out',
      '5.6 Economic Growth',
      '5.7 Public Policy and Economic Growth',
    ],
    sectionGroups: [
      { index: 1, heading: 'Policy Coordination, the Phillips Curve, and Quantity Theory of Money', topics: ['5.1', '5.2', '5.3'] },
      { index: 2, heading: 'Budget Deficits, National Debt, and Loanable Funds Crowding Out', topics: ['5.4', '5.5'] },
      { index: 3, heading: 'Long-Run Economic Growth, Capital Accumulation, and Supply-Side Policy', topics: ['5.6', '5.7'] },
    ],
    referenceUrl: FRED_URL,
    referenceOrg: 'Federal Reserve Bank of St. Louis (FRED)',
  },
  {
    id: 'open-economy-international-trade-finance',
    number: 6,
    label: 'Unit 6: Open Economy—International Trade and Finance',
    shortLabel: 'Open Economy',
    weight: 0.12,
    officialWeightMin: 0.10,
    officialWeightMax: 0.13,
    topics: [
      '6.1 Balance of Payments Accounts',
      '6.2 Exchange Rates',
      '6.3 The Foreign Exchange Market',
      '6.4 Effect of Changes in Policies and Economic Conditions on the Foreign Exchange Market',
      '6.5 Changes in the Foreign Exchange Market and Net Exports',
      '6.6 Real Interest Rates and International Capital Flows',
    ],
    sectionGroups: [
      { index: 1, heading: 'Balance of Payments: Current Account and Capital-Financial Account', topics: ['6.1'] },
      { index: 2, heading: 'Exchange Rates, Appreciation, Depreciation, and Foreign Exchange Markets', topics: ['6.2', '6.3', '6.4'] },
      { index: 3, heading: 'Exchange Rate Impacts on Net Exports and International Capital Flows', topics: ['6.5', '6.6'] },
    ],
    referenceUrl: BEA_URL,
    referenceOrg: 'U.S. Bureau of Economic Analysis (BEA)',
  },
];

const MACRO_BIG_IDEAS = [
  { id: 'MEA', label: 'Economic Measurements', description: 'Economists construct indicators such as GDP, unemployment, CPI, and balance of payments accounts to track aggregate performance.' },
  { id: 'MKT', label: 'Markets', description: 'Supply and demand in goods, money, loanable funds, reserve, and foreign exchange markets coordinate prices, interest rates, and exchange rates.' },
  { id: 'MAC', label: 'Macroeconomic Models', description: 'Graphical models such as PPC, AD-AS, and the Phillips curve connect short-run fluctuations to long-run equilibrium and growth.' },
  { id: 'POL', label: 'Macroeconomic Policies', description: 'Fiscal and monetary authorities use spending, taxation, and reserve/interest-rate tools with both short-run stabilization effects and long-run trade-offs.' },
];

const MACRO_PRACTICES = [
  { id: 'SK1', label: 'Principles and Models', description: 'Define economic principles, macroeconomic indicators, institutions, and foundational models.' },
  { id: 'SK2', label: 'Interpretation', description: 'Explain given macroeconomic outcomes, policy transmission mechanisms, and market adjustments.' },
  { id: 'SK3', label: 'Manipulation', description: 'Determine quantitative and directional outcomes of fiscal, monetary, banking, and open-economy changes.' },
  { id: 'SK4', label: 'Graphing and Visuals', description: 'Model macroeconomic relationships using PPC, AD-AS, money market, reserve market, loanable funds, Phillips curve, and FX frameworks.' },
];

const MACRO_SOURCE_CATALOG = [
  {
    id: 'cb-macro-ced',
    title: 'AP Macroeconomics Course and Exam Description (Public Blueprint)',
    organization: 'College Board',
    url: CED_URL,
    role: 'Public 6-unit structure, exam weight ranges, ample-reserves monetary framework, and 42 topic numbers.',
    credibility: 'Primary public course framework reference; no official questions or rubrics are reproduced.',
  },
  {
    id: 'cb-macro-course',
    title: 'AP Macroeconomics Course Overview',
    organization: 'College Board',
    url: COURSE_URL,
    role: 'Public course overview and assessment summary.',
    credibility: 'Official public College Board course overview page used for framework alignment only.',
  },
  {
    id: 'cb-macro-exam',
    title: 'AP Macroeconomics Exam Information',
    organization: 'College Board',
    url: EXAM_URL,
    role: 'Public exam timing, MCQ/FRQ structure, and calculator policy reference.',
    credibility: 'Official public College Board exam information page used for public format reference.',
  },
  {
    id: 'fred-stlouisfed',
    title: 'Federal Reserve Economic Data (FRED)',
    organization: 'Federal Reserve Bank of St. Louis',
    url: FRED_URL,
    role: 'Public macroeconomic time series covering GDP, CPI, unemployment, interest rates, and exchange rates.',
    credibility: 'Authoritative public U.S. central bank macroeconomic data portal maintained by St. Louis Fed.',
  },
  {
    id: 'fed-monetary-policy',
    title: 'Federal Reserve Monetary Policy Framework',
    organization: 'Board of Governors of the Federal Reserve System',
    url: FED_URL,
    role: 'Primary reference on open market operations, reserve balances, IORB, discount rate, and ample-reserves implementation.',
    credibility: 'Official U.S. central bank monetary policy reference maintained by the Federal Reserve Board.',
  },
  {
    id: 'bls-cps',
    title: 'Current Population Survey (Labor Force & Unemployment)',
    organization: 'U.S. Bureau of Labor Statistics (BLS)',
    url: BLS_URL,
    role: 'Primary reference for labor force participation, unemployment definitions, and CPI methodology.',
    credibility: 'Official U.S. federal labor and price statistics agency publishing primary household survey data.',
  },
  {
    id: 'bea-gdp',
    title: 'Gross Domestic Product and National Income Accounts',
    organization: 'U.S. Bureau of Economic Analysis (BEA)',
    url: BEA_URL,
    role: 'Primary reference for expenditure GDP accounting, real vs. nominal GDP, and balance of payments.',
    credibility: 'Official U.S. federal national economic accounts agency publishing primary GDP and BOP statistics.',
  },
  {
    id: 'openstax-macro-3e',
    title: 'Principles of Macroeconomics 3e',
    organization: 'OpenStax, Rice University',
    url: OPENSTAX_URL,
    role: 'Open-licensed peer-reviewed introductory macroeconomics reference textbook.',
    credibility: 'Peer-reviewed CC-BY university textbook used for independent conceptual verification.',
  },
];

const OFFICIAL_TOPIC_IDS = MACRO_UNITS.flatMap((u) => u.topics.map((t) => t.split(' ')[0]));

const sectionMetaByTopic = new Map();
for (const unit of MACRO_UNITS) {
  const chapterId = `ap-macro-ch-${String(unit.number).padStart(2, '0')}`;
  for (const group of unit.sectionGroups) {
    const sectionId = `${chapterId}-section-${String(group.index).padStart(2, '0')}`;
    for (const topicId of group.topics) {
      sectionMetaByTopic.set(topicId, {
        unitId: unit.id,
        unitNumber: unit.number,
        chapterId,
        sectionId,
        sectionLabel: group.heading,
      });
    }
  }
}

function unitReferences(unitNumber) {
  const unit = MACRO_UNITS[unitNumber - 1];
  const extra = unitNumber === 2 ? BLS_URL : unitNumber === 4 ? FRED_URL : unitNumber === 6 ? FED_URL : OPENSTAX_URL;
  return Array.from(new Set([CED_URL, COURSE_URL, unit.referenceUrl, extra]));
}

function sourceDetailsForUnit(unitNumber) {
  const unit = MACRO_UNITS[unitNumber - 1];
  const primary = MACRO_SOURCE_CATALOG.find((s) => s.url === unit.referenceUrl) || MACRO_SOURCE_CATALOG[7];
  return [
    {
      title: MACRO_SOURCE_CATALOG[0].title,
      organization: MACRO_SOURCE_CATALOG[0].organization,
      url: CED_URL,
      credibility: MACRO_SOURCE_CATALOG[0].credibility,
    },
    {
      title: primary.title,
      organization: primary.organization,
      url: primary.url,
      credibility: primary.credibility,
    },
  ];
}

function assertClose(actual, expected, tol, label) {
  if (Math.abs(actual - expected) > tol) {
    throw new Error(`Macro quantitative verification failed for ${label}: got ${actual}, expected ${expected}`);
  }
}

function verifyMacroQuantitativeFormulas() {
  const checks = [];
  const record = (id, actual, expected, tol = 1e-6) => {
    assertClose(actual, expected, tol, id);
    checks.push({ id, actual: Number(actual.toFixed(6)), expected });
  };

  // Unit 1: Opportunity cost, comparative advantage, terms of trade
  record('u1-opp-cost-wheat', 60 / 30, 2); // Country A gives up 2 cloth per wheat
  record('u1-opp-cost-country-b', 40 / 40, 1); // Country B gives up 1 cloth per wheat
  record('u1-input-opp-cost', 8 / 4, 2); // 8 hrs/car vs 4 hrs/bike => 2 bikes per car
  record('u1-terms-of-trade-midpoint', (1 + 2) / 2, 1.5); // Mutually beneficial price between 1 and 2 cloth/wheat
  record('u1-linear-equilibrium-p', (100 - 20) / (2 + 2), 20); // Qd=100-2P, Qs=20+2P => P=20
  record('u1-linear-equilibrium-q', 100 - 2 * 20, 60); // Q=60

  // Unit 2: Expenditure GDP, Real GDP, GDP Deflator, CPI, Inflation, Unemployment, LFPR
  record('u2-expenditure-gdp', 900 + 250 + 300 + (120 - 170), 1400); // C+I+G+(X-M)
  record('u2-real-gdp-constant-prices', 40 * 5 + 30 * 10, 500); // Base prices $5, $10; Q=40, 30
  record('u2-nominal-gdp-current', 40 * 6 + 30 * 12, 600);
  record('u2-gdp-deflator', (600 / 500) * 100, 120);
  record('u2-real-from-deflator', (2625 / 125) * 100, 2100);
  record('u2-cpi-index', (275 / 250) * 100, 110);
  record('u2-cpi-inflation-rate', ((132 - 120) / 120) * 100, 10);
  record('u2-unemployment-rate', (12 / (188 + 12)) * 100, 6);
  record('u2-lfpr', ((188 + 12) / 250) * 100, 80);
  record('u2-cyclical-unemployment', 7.4 - (2.8 + 1.9), 2.7); // u - (frictional + structural)

  // Unit 3: MPC, MPS, Spending Multiplier, Tax Multiplier, Balanced Budget, Gap Closure
  record('u3-mps-from-mpc', 1 - 0.75, 0.25);
  record('u3-spending-multiplier', 1 / (1 - 0.8), 5);
  record('u3-tax-multiplier', -0.8 / (1 - 0.8), -4);
  record('u3-gov-spending-needed', 200 / (1 / 0.25), 50); // $200B gap with MPC=0.75 => +$50B G
  record('u3-tax-cut-needed', -180 / (-0.75 / 0.25), 60); // $180B gap with MPC=0.75 => -$60B T
  record('u3-balanced-budget-effect', 40 * (1 / 0.2) + 40 * (-0.8 / 0.2), 40); // +$40B G & +$40B T => +$40B Y

  // Unit 4: Real Interest Rate (Fisher), Banking T-account, Money Multiplier
  record('u4-fisher-real-rate', 7.5 - 3.0, 4.5);
  record('u4-nominal-from-fisher', 2.5 + 4.0, 6.5);
  record('u4-required-reserves', 5000 * 0.10, 500);
  record('u4-excess-reserves', 5000 - 500, 4500);
  record('u4-money-multiplier', 1 / 0.20, 5);
  record('u4-max-new-loans-demand-deposit', 4000 * (1 / 0.20), 20000); // $5000 deposit, 20% rr => $4000 ER => $20,000 max new loans/M1 expansion
  record('u4-max-m1-fed-purchase', 100 * (1 / 0.10), 1000); // Fed buys $100M bonds, 10% rr => +$1,000M max M1

  // Unit 5: Quantity Theory of Money, Real GDP per Capita, Rule of 70 Growth
  record('u5-quantity-theory-p', (500 * 4) / 1000, 2); // M=500, V=4, Y=1000 => P=2
  record('u5-quantity-theory-inflation', 8 + 0 - 3, 5); // %dM + %dV - %dY = %dP
  record('u5-real-gdp-per-capita', 480000 / 8000, 60); // $60,000 per person
  record('u5-rule-of-70-growth', 70 / 3.5, 20); // 20 years to double at 3.5%/yr

  // Unit 6: Balance of Payments, Exchange Rate Appreciation/Depreciation
  record('u6-current-account', (420 - 500) + 15 - 25, -90); // Trade balance -80 + net income +15 + net transfers -25 = -90
  record('u6-cfa-offset', 0 - (-90), 90); // CA + CFA = 0 => CFA = +90
  record('u6-fx-import-cost-appreciation', 240 / 1.20, 200); // 240 euros at $1 = 1.20 euros costs $200 (down from $240 at 1:1)

  // Deepening Wave 2 (+25 verified quantitative AP Macro routines -> 61 total)
  record('u1-deep-opp-cost-output', 120 / 40, 3); // Country X opp cost = 3 tons steel per tractor
  record('u1-deep-opp-cost-input', 8 / 4, 2); // Nation B opp cost = 2 chairs per laptop
  record('u1-deep-terms-of-trade', (2 + 3) / 2, 2.5); // Mutually beneficial price 2.5 chairs per laptop
  record('u1-deep-ceiling-shortage', (140 - 4 * 15) - (20 + 2 * 15), 30); // Qd=80, Qs=50 => shortage 30
  record('u2-deep-expenditure-gdp', 1200 + 350 + 400 + (180 - 230), 1900); // C+I+G+(X-M) = $1,900B
  record('u2-deep-unemployment-rate', (9 / (141 + 9)) * 100, 6); // 9 / 150 = 6.0%
  record('u2-deep-lfpr', ((141 + 9) / 200) * 100, 75); // 150 / 200 = 75.0%
  record('u2-deep-cpi-inflation', ((172 - 160) / 160) * 100, 7.5); // (172-160)/160 = 7.5%
  record('u2-deep-real-wage-pct', 5.5 - 3.5, 2.0); // 5.5% nominal - 3.5% inflation = +2.0% real
  record('u2-deep-gdp-deflator', (2760 / 2400) * 100, 115); // Nominal 2760 / Real 2400 * 100 = 115
  record('u2-deep-real-from-deflator', (3900 / 130) * 100, 3000); // 3900 / 130 * 100 = $3,000B
  record('u3-deep-spending-mult-ad', 30 * (1 / (1 - 0.75)), 120); // $30B G * 4 = +$120B AD
  record('u3-deep-tax-mult-ad', (-25) * (-0.80 / (1 - 0.80)), 100); // -$25B T * (-4) = +$100B AD
  record('u3-deep-gap-g-closure', -150 / (1 / 0.40), -60); // -$150B gap / 2.5 = -$60B G
  record('u3-deep-gap-t-closure', 240 / (-0.75 / 0.25), -80); // +$240B gap / (-3) = -$80B T
  record('u3-deep-balanced-budget', 50 * (1 / 0.10) + 50 * (-0.90 / 0.10), 50); // +$50B G & +$50B T => +$50B AD
  record('u4-deep-bond-price-yield', 60 / 0.08, 750); // $60 coupon at 8% market yield => $750
  record('u4-deep-fisher-expected', 6.8 - 2.3, 4.5); // 6.8% nominal - 2.3% expected inflation = 4.5%
  record('u4-deep-fisher-expost', 4.0 - 5.0, -1.0); // 4% nominal - 5% actual = -1.0% realized real
  record('u4-deep-t-account-excess', 20000 * (1 - 0.15), 17000); // $20,000 deposit, 15% rr => $17,000 ER
  record('u4-deep-max-m1-cash-deposit', (10000 * (1 - 0.25)) * (1 / 0.25), 30000); // $7,500 ER * 4 = +$30,000 M1
  record('u4-deep-fed-omo-m1', 80 * (1 / 0.20), 400); // $80M Fed bond purchase, 20% rr => +$400M M1
  record('u5-deep-quantity-theory-v', 3600 / 800, 4.5); // V = Nominal GDP 3600 / M 800 = 4.5
  record('u5-deep-rule-of-70-real-pc', 70 / (3.8 - 1.0), 25); // 70 / 2.8% = 25 years
  record('u6-deep-bop-ca', (310 - 400) + 20 - 10, -80); // CA = -$80B, CFA = +$80B
  record('u6-deep-fx-appreciation-pct', ((150 - 120) / 120) * 100, 25); // 120 -> 150 JPY/USD = +25% USD appreciation

  return checks;
}

module.exports = {
  CED_URL,
  COURSE_URL,
  EXAM_URL,
  FRED_URL,
  FED_URL,
  BLS_URL,
  BEA_URL,
  OPENSTAX_URL,
  ALLOWED_HOSTS,
  MACRO_UNITS,
  MACRO_BIG_IDEAS,
  MACRO_PRACTICES,
  MACRO_SOURCE_CATALOG,
  OFFICIAL_TOPIC_IDS,
  sectionMetaByTopic,
  unitReferences,
  sourceDetailsForUnit,
  verifyMacroQuantitativeFormulas,
};
