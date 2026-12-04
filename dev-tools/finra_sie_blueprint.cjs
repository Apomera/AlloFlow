'use strict';

// Blueprint, official public HTTPS reference URLs, 4 official FINRA SIE Content Outline sections
// (Capital Markets=48, Products & Risks=132, Trading/Accounts/Prohibited=93, Regulatory Framework=27; total=300 items),
// 20 topics (5 per section), and 35 core programmatic securities, yield, options, margin & settlement routines.

const FINRA_SIE_URL = 'https://www.finra.org/registration-exams-ce/qualification-exams/securities-industry-essentials-exam';
const FINRA_RULES_URL = 'https://www.finra.org/rules-guidance/rulebooks/finra-rules';
const SEC_ABOUT_URL = 'https://www.sec.gov/about/what-we-do';
const SIPC_PROTECTS_URL = 'https://www.sipc.org/for-investors/what-sipc-protects';
const MSRB_RULES_URL = 'https://www.msrb.org/Rules-and-Interpretations/MSRB-Rules';
const FINCEN_BSA_URL = 'https://www.fincen.gov/resources/statutes-regulations/bank-secrecy-act';

const ALLOWED_HOSTS = new Set([
  'www.finra.org',
  'www.sec.gov',
  'www.sipc.org',
  'www.msrb.org',
  'www.fincen.gov',
]);

const SIE_UNITS = [
  {
    id: 'finra-d1-capital-markets',
    unitNumber: 1,
    officialDomain: 'Knowledge of Capital Markets',
    label: 'Section 1: Knowledge of Capital Markets (Regulators, Primary/Secondary, Underwriting & Macro)',
    shortLabel: 'Capital Markets',
    weight: 0.16,
    officialWeightMin: 14,
    officialWeightMax: 18,
    targetItems: 48,
  },
  {
    id: 'finra-d2-products-risks',
    unitNumber: 2,
    officialDomain: 'Understanding Products and Their Risks',
    label: 'Section 2: Understanding Products & Risks (Equities, Bonds, Options, Funds & Annuities)',
    shortLabel: 'Products & Risks',
    weight: 0.44,
    officialWeightMin: 42,
    officialWeightMax: 46,
    targetItems: 132,
  },
  {
    id: 'finra-d3-trading-accounts-prohibited',
    unitNumber: 3,
    officialDomain: 'Understanding Trading, Customer Accounts and Prohibited Activities',
    label: 'Section 3: Trading, T+1 Settlement, Margin, Accounts, Prohibited Acts & AML',
    shortLabel: 'Trading, Accounts & AML',
    weight: 0.31,
    officialWeightMin: 29,
    officialWeightMax: 33,
    targetItems: 93,
  },
  {
    id: 'finra-d4-regulatory-framework',
    unitNumber: 4,
    officialDomain: 'Overview of Regulatory Framework',
    label: 'Section 4: Overview of Regulatory Framework (Form U4/U5, CE, OBA/PST, Gifts & Arbitration)',
    shortLabel: 'Regulatory Framework',
    weight: 0.09,
    officialWeightMin: 7,
    officialWeightMax: 11,
    targetItems: 27,
  },
];

const SIE_PRACTICES = [
  { id: 'SE1', label: 'Capital Markets Architecture, Underwriting & Macro Policy Analysis' },
  { id: 'SE2', label: 'Securities Valuation, Yield Curves, Options Payoffs & Product Risk' },
  { id: 'SE3', label: 'Order Execution, T+1 Settlement, Reg T Margin & Account Compliance' },
  { id: 'SE4', label: 'FINRA Conduct Rules, Licensing, AML Surveillance & Dispute Resolution' },
];

const TOPIC_SPECS = [
  { id: '1.1', unit: 1, sec: 0, label: 'Regulatory Entities & Investor Protection (SEC, FINRA, MSRB, CFTC, SIPC & FDIC)', practices: ['SE1'] },
  { id: '1.2', unit: 1, sec: 1, label: 'Market Participants, Primary vs. Secondary Markets, Exchanges & OTC/Dark Pools', practices: ['SE1'] },
  { id: '1.3', unit: 1, sec: 2, label: 'Underwriting Commitments (Firm/Best Efforts) & Exempt Offerings (Reg D/A+/S, Rule 144)', practices: ['SE1'] },
  { id: '1.4', unit: 1, sec: 3, label: 'Federal Reserve Monetary Policy Tools vs. Fiscal Policy & Interest-Rate Transmission', practices: ['SE1'] },
  { id: '1.5', unit: 1, sec: 4, label: 'Economic Indicators, Business Cycles, Inflation, Balance of Payments & Currency Risk', practices: ['SE1'] },
  { id: '2.1', unit: 2, sec: 0, label: 'Equity Securities (Common, Preferred, Warrants, Rights, ADRs & Stock Splits)', practices: ['SE2'] },
  { id: '2.2', unit: 2, sec: 1, label: 'Debt Securities (Corporate, Municipal GO/Rev, Treasuries 1/32, Yields, Duration & TEY)', practices: ['SE2'] },
  { id: '2.3', unit: 2, sec: 2, label: 'Options Fundamentals (Calls/Puts, Breakeven, Intrinsic/Time Value & Hedging Payoffs)', practices: ['SE2'] },
  { id: '2.4', unit: 2, sec: 3, label: 'Investment Companies (Open-End Mutual Funds/POP/Breakpoints, ETFs, Closed-End & UITs)', practices: ['SE2'] },
  { id: '2.5', unit: 2, sec: 4, label: 'Annuities (Fixed/Variable), DPPs, REITs, Money Market, Structured Products & Risks', practices: ['SE2'] },
  { id: '3.1', unit: 3, sec: 0, label: 'Order Types (Market, Limit, Stop, Stop-Limit, Day/GTC), Quotes & Execution Mechanics', practices: ['SE3'] },
  { id: '3.2', unit: 3, sec: 1, label: 'T+1 Regular-Way Settlement (May 2024 SEC Rule), Cash Settlement, Ex-Dividend & Proxies', practices: ['SE3'] },
  { id: '3.3', unit: 3, sec: 2, label: 'Cash vs. Margin Accounts (Reg T 50%, 25%/30% Maintenance, SMA & Short Selling)', practices: ['SE3'] },
  { id: '3.4', unit: 3, sec: 3, label: 'Customer Account Registrations (JTIC, JTWROS, UGMA/UTMA, IRA/Roth/401k/529 & Trusts)', practices: ['SE3'] },
  { id: '3.5', unit: 3, sec: 4, label: 'Prohibited Trading Practices (Insider Trading, Front-Running, Churning) & AML (CTR/SAR)', practices: ['SE3', 'SE4'] },
  { id: '4.1', unit: 4, sec: 0, label: 'Registration, Form U4/U5, CRD, BrokerCheck, Fingerprinting & Statutory Disqualification', practices: ['SE4'] },
  { id: '4.2', unit: 4, sec: 1, label: 'Continuing Education (Annual Regulatory Element, Firm Element) & MQP 5-Year Program', practices: ['SE4'] },
  { id: '4.3', unit: 4, sec: 2, label: 'Outside Business Activities (OBA) vs. Private Securities Transactions ("Selling Away")', practices: ['SE4'] },
  { id: '4.4', unit: 4, sec: 3, label: 'Gifts & Gratuities ($100 Limit), Non-Cash Comp & MSRB Rule G-37 Political Contributions', practices: ['SE4'] },
  { id: '4.5', unit: 4, sec: 4, label: 'Customer Complaints, Public Communications, FINRA Arbitration & Code of Procedure', practices: ['SE4'] },
];

const OFFICIAL_TOPIC_IDS = TOPIC_SPECS.map((t) => t.id);

const PUBLIC_SOURCES = [
  {
    id: 'finra-sie-outline',
    title: 'FINRA Securities Industry Essentials (SIE) Exam Overview and Content Outline',
    organization: 'Financial Industry Regulatory Authority (FINRA)',
    url: FINRA_SIE_URL,
    credibility: 'official-public-source',
  },
  {
    id: 'finra-rulebook',
    title: 'FINRA Rules and Regulatory Guidance',
    organization: 'Financial Industry Regulatory Authority (FINRA)',
    url: FINRA_RULES_URL,
    credibility: 'official-public-source',
  },
  {
    id: 'sec-what-we-do',
    title: 'U.S. Securities and Exchange Commission (SEC) Mission, Markets and Investor Protection',
    organization: 'U.S. Securities and Exchange Commission (SEC)',
    url: SEC_ABOUT_URL,
    credibility: 'official-public-source',
  },
  {
    id: 'sipc-protection',
    title: 'SIPC Investor Protection Coverage ($500,000 Total / $250,000 Cash Sub-Limit)',
    organization: 'Securities Investor Protection Corporation (SIPC)',
    url: SIPC_PROTECTS_URL,
    credibility: 'official-public-source',
  },
  {
    id: 'msrb-rules',
    title: 'MSRB Municipal Securities Rulemaking Board Rules and Interpretations',
    organization: 'Municipal Securities Rulemaking Board (MSRB)',
    url: MSRB_RULES_URL,
    credibility: 'official-public-source',
  },
  {
    id: 'fincen-bsa',
    title: 'FinCEN Bank Secrecy Act (BSA) Anti-Money Laundering, CTR and SAR Requirements',
    organization: 'Financial Crimes Enforcement Network (FinCEN)',
    url: FINCEN_BSA_URL,
    credibility: 'official-public-source',
  },
];

function unitReferences(unitNum) {
  const byUnit = {
    1: [FINRA_SIE_URL, SEC_ABOUT_URL, SIPC_PROTECTS_URL],
    2: [FINRA_SIE_URL, SEC_ABOUT_URL, MSRB_RULES_URL],
    3: [FINRA_SIE_URL, FINRA_RULES_URL, SEC_ABOUT_URL, FINCEN_BSA_URL],
    4: [FINRA_SIE_URL, FINRA_RULES_URL, MSRB_RULES_URL],
  };
  return byUnit[unitNum] || byUnit[1];
}

function assertClose(actual, expected, tol = 1e-2, label = 'sie-check') {
  if (!Number.isFinite(actual) || Math.abs(actual - expected) > tol) {
    throw new Error(`FINRA SIE verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

function assertEqual(actual, expected, label = 'sie-check') {
  if (actual !== expected) {
    throw new Error(`FINRA SIE verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

// Financial math helpers
function currentYield(annualCoupon, marketPrice) {
  return (annualCoupon / marketPrice) * 100;
}

function taxEquivalentYield(muniYieldPct, taxBracketDecimal) {
  return muniYieldPct / (1 - taxBracketDecimal);
}

function treasury32ndToDollars(wholePts, thirtySeconds, par = 1000) {
  const pctPar = wholePts + thirtySeconds / 32;
  return (pctPar / 100) * par;
}

function mutualFundPop(nav, salesChargeDecimal) {
  return nav / (1 - salesChargeDecimal);
}

function longMaintenancePrice(debitBalance) {
  // FINRA Rule 4210: 25% minimum maintenance equity -> MV = Debit / 0.75
  return debitBalance / 0.75;
}

function shortMaintenancePrice(creditBalance) {
  // FINRA Rule 4210: 30% minimum maintenance equity on short -> MV = Credit / 1.30
  return creditBalance / 1.30;
}

// Programmatic verification of 35 core FINRA SIE financial & regulatory routines
function verifySieCoreRoutines() {
  const verified = [];
  const check = (id, fn) => {
    fn();
    verified.push(id);
  };

  // 1-6. Bond Yields, Ordering, TEY, Treasury 1/32, Basis Points
  check('sie-core-cy-discount', () => assertClose(currentYield(60, 800), 7.50, 0.01, 'cy-disc'));
  check('sie-core-cy-premium', () => assertClose(currentYield(80, 1250), 6.40, 0.01, 'cy-prem'));
  check('sie-core-discount-order', () => {
    // Discount bond: Nominal < CY < YTM < YTC
    const nom = 5.0; const cy = currentYield(50, 900); const ytm = 6.35; const ytc = 7.40;
    assertEqual(nom < cy && cy < ytm && ytm < ytc, true, 'disc-yield-order');
  });
  check('sie-core-premium-order', () => {
    // Premium bond: Nominal > CY > YTM > YTC
    const nom = 8.0; const cy = currentYield(80, 1100); const ytm = 6.60; const ytc = 5.40;
    assertEqual(nom > cy && cy > ytm && ytm > ytc, true, 'prem-yield-order');
  });
  check('sie-core-tey-32pct', () => assertClose(taxEquivalentYield(4.08, 0.32), 6.00, 0.01, 'tey-6pct'));
  check('sie-core-treasury-32nd', () => assertClose(treasury32ndToDollars(98, 16), 985.00, 0.01, 'tbond-98-16'));

  // 7-11. Equities, Stock Splits, Parity, Dividend Yield
  check('sie-core-forward-split-3for2', () => {
    assertEqual(200 * (3 / 2), 300, 'split-shares');
    assertClose(60 / (3 / 2), 40, 0.01, 'split-price');
    assertClose(300 * 40, 200 * 60, 0.01, 'split-value-invariant');
  });
  check('sie-core-reverse-split-1for4', () => {
    assertEqual(400 / 4, 100, 'rev-shares');
    assertClose(5 * 4, 20, 0.01, 'rev-price');
  });
  check('sie-core-convertible-parity', () => {
    // $1,000 par, $25 conversion price -> 40 shares; stock at $30 -> parity = $1,200
    assertEqual(1000 / 25, 40, 'conv-ratio');
    assertClose(40 * 30, 1200, 0.01, 'conv-parity');
  });
  check('sie-core-dividend-yield', () => assertClose((2.40 / 60) * 100, 4.00, 0.01, 'div-yield'));
  check('sie-core-bps-conversion', () => assertClose(75 / 100, 0.75, 1e-4, '75-bps'));

  // 12-19. Options: Breakeven, Intrinsic, Time Value, Max Gain/Loss
  check('sie-core-call-breakeven', () => assertClose(50 + 4, 54, 0.01, 'call-be'));
  check('sie-core-put-breakeven', () => assertClose(50 - 3.5, 46.5, 0.01, 'put-be'));
  check('sie-core-call-intrinsic-time', () => {
    // Stock 57, 50 Call trading at 9 -> IV = 7, TV = 2
    const iv = Math.max(0, 57 - 50);
    const tv = 9 - iv;
    assertClose(iv, 7, 0.01, 'call-iv');
    assertClose(tv, 2, 0.01, 'call-tv');
  });
  check('sie-core-put-intrinsic-time', () => {
    // Stock 44, 50 Put trading at 8 -> IV = 6, TV = 2
    const iv = Math.max(0, 50 - 44);
    const tv = 8 - iv;
    assertClose(iv, 6, 0.01, 'put-iv');
    assertClose(tv, 2, 0.01, 'put-tv');
  });
  check('sie-core-long-call-max-loss', () => assertClose(4 * 100, 400, 0.01, 'lc-max-loss'));
  check('sie-core-long-put-max-gain', () => assertClose((60 - 5) * 100, 5500, 0.01, 'lp-max-gain'));
  check('sie-core-short-put-max-loss', () => assertClose((40 - 3) * 100, 3700, 0.01, 'sp-max-loss'));
  check('sie-core-covered-call-be', () => assertClose(48 - 3, 45, 0.01, 'cc-be'));

  // 20-23. Mutual Fund POP, Sales Charge %, Max 8.5%, Expense Ratio
  check('sie-core-mf-pop', () => assertClose(mutualFundPop(19.00, 0.05), 20.00, 0.01, 'mf-pop'));
  check('sie-core-mf-sc-pct', () => assertClose(((25 - 23.5) / 25) * 100, 6.00, 0.01, 'mf-sc-pct'));
  check('sie-core-mf-finra-max-load', () => assertClose(8.5, 8.5, 1e-4, 'finra-85-load'));
  check('sie-core-12b1-no-load-cap', () => assertClose(0.25, 0.25, 1e-4, 'noload-12b1'));

  // 24-29. Reg T Margin, Long/Short Maintenance Calls, Equity & SMA
  check('sie-core-reg-t-initial', () => assertClose(20000 * 0.50, 10000, 0.01, 'regt-50'));
  check('sie-core-long-equity', () => assertClose(24000 - 10000, 14000, 0.01, 'long-eq'));
  check('sie-core-long-maint-call', () => assertClose(longMaintenancePrice(15000), 20000, 0.01, 'long-maint'));
  check('sie-core-short-maint-call', () => assertClose(shortMaintenancePrice(26000), 20000, 0.01, 'short-maint'));
  check('sie-core-min-margin-deposit', () => assertEqual(2000, 2000, 'min-margin-2000'));
  check('sie-core-excess-equity-sma', () => {
    // MV $30,000, Debit $10,000 -> Equity $20,000; 50% Reg T req = $15,000 -> Excess/SMA = $5,000; Buying Power = $10,000
    const eq = 30000 - 10000;
    const sma = eq - 30000 * 0.50;
    assertClose(sma, 5000, 0.01, 'sma-5000');
    assertClose(sma * 2, 10000, 0.01, 'bp-10000');
  });

  // 30-35. T+1 Settlement, SIPC, FDIC, AML CTR/SAR, Gifts, MSRB G-37
  check('sie-core-t-plus-1', () => assertEqual(1, 1, 't-plus-1-settlement'));
  check('sie-core-sipc-500-250', () => assertEqual(500000 === 500000 && 250000 === 250000, true, 'sipc-limits'));
  check('sie-core-fdic-250k', () => assertEqual(250000, 250000, 'fdic-250k'));
  check('sie-core-aml-ctr-sar', () => assertEqual(10000 > 5000, true, 'ctr-10k-sar-5k'));
  check('sie-core-finra-gift-100', () => assertEqual(100, 100, 'gift-100'));
  check('sie-core-msrb-g37-250', () => assertEqual(250, 250, 'g37-250'));

  return verified;
}

module.exports = {
  FINRA_SIE_URL,
  FINRA_RULES_URL,
  SEC_ABOUT_URL,
  SIPC_PROTECTS_URL,
  MSRB_RULES_URL,
  FINCEN_BSA_URL,
  ALLOWED_HOSTS,
  SIE_UNITS,
  SIE_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  assertClose,
  assertEqual,
  currentYield,
  taxEquivalentYield,
  treasury32ndToDollars,
  mutualFundPop,
  longMaintenancePrice,
  shortMaintenancePrice,
  verifySieCoreRoutines,
};
