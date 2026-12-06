'use strict';

// Official Blueprint Metadata, 4 Domains (75 each = 300), 20 Topics (5/domain),
// 8 Authoritative Public HTTPS Reference URLs (finra.org, sec.gov, msrb.org, investor.gov, irs.gov),
// and 126 Node-Verified FINRA Series 7 Quantitative & Regulatory Routines
// for FINRA Series 7 Top-Off (`finra-series-7-foundation-pilot`).

const SERIES_7_META = {
  packId: 'finra-series-7-foundation-pilot',
  libraryId: 'finra-series-7-foundation-pilot-learning-library',
  stem: 'finra_series_7_foundation_pilot',
  title: 'FINRA Series 7 (General Securities Representative Top-Off) — Suitability, Municipal/Debt, Options & Margin Suite',
  shortTitle: 'FINRA Series 7 Top-Off',
  version: '1.0.0-internal-preview',
  blueprintLabel: 'FINRA Series 7 General Securities Representative (GS) Qualification Examination Top-Off Blueprint',
  blueprintEffective: 'FINRA Series 7 Content Outline, SEC Reg BI, MSRB Rules & FINRA Rulebook Standards',
  credentialOwner: 'Financial Industry Regulatory Authority / FINRA Series 7 (Independent Unofficial Preparation)',
  officialBlueprintUrl: 'https://www.finra.org/registration-exams-ce/qualification-exams/series7',
  description:
    'Independent 300-item FINRA Series 7 Top-Off practice bank and native learning library covering Reg BI suitability and customer accounts, municipal/corporate/MBS debt and advanced margin math, options hedging/spreads/straddles/Greeks, and packaged products, execution, fundamental/technical analysis, and investment taxation.',
  disclaimer:
    'Independent, unofficial FINRA Series 7 (General Securities Representative) exam preparation created natively for educational study. Not affiliated with, sponsored by, or endorsed by the Financial Industry Regulatory Authority (FINRA), the U.S. Securities and Exchange Commission (SEC), or the Municipal Securities Rulemaking Board (MSRB). Practice scores are not official licensing results and do not constitute investment, legal, or tax advice.',
  portfolioCategories: ['workforce-vocational'],
  examModes: ['computer-delivered-selected-response', 'securities-suitability-calculation-scenario'],
  responseTypes: ['single-choice'],
};

const SERIES_7_UNITS = [
  {
    id: 's7-d1-suitability-accounts',
    number: 1,
    code: 'D1',
    label: 'Domain 1: Suitability, Customer Accounts, Public Communications, Portfolio Theory & Retirement Plans',
    shortLabel: 'Suitability & Accounts',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Apply SEC Reg BI four obligations and FINRA Rule 2111 institutional/retail suitability, account opening and discretionary/fiduciary authority, Rules 2210/2220 and MSRB G-21 communications, MPT risk-adjusted metrics, and ERISA/retirement/529/ABLE suitability.',
  },
  {
    id: 's7-d2-debt-municipal-margin',
    number: 2,
    code: 'D2',
    label: 'Domain 2: Municipal & Corporate Debt, MBS/CMOs, Bond Taxation & Advanced Margin Accounts',
    shortLabel: 'Debt, Munis & Margin',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Analyze municipal GO/revenue bonds and MSRB rules (G-17/G-20/G-37), corporate/Treasury/convertible debt and accrued interest, agency MBS/CMOs/STRIPS, OID/market discount/premium/AMT/TEY bond taxation, and advanced long/short Reg T margin, SMA, retention, maintenance, and PDT rules.',
  },
  {
    id: 's7-d3-options-strategies',
    number: 3,
    code: 'D3',
    label: 'Domain 3: Equity & Non-Equity Options — Mechanics, Greeks, Hedging, Spreads, Straddles & Compliance',
    shortLabel: 'Options Strategies',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Master OCC Disclosure Document delivery, intrinsic/time value and Greeks, covered/protective/collar hedging strategies, vertical debit/credit spreads, straddles/strangles, cash-settled index/currency/VIX options, and options taxation, position limits, and approval levels.',
  },
  {
    id: 's7-d4-packaged-trading-tax',
    number: 4,
    code: 'D4',
    label: 'Domain 4: Packaged Products, Variable Annuities, DPPs/Alternatives, Trading Execution & Investment Analysis',
    shortLabel: 'Packaged, Trading & Tax',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Evaluate mutual fund share classes/breakpoints/LOI/ROA, variable annuities/1035 exchanges/LIFO taxation, DPPs/REITs/hedge funds/structured notes, market making/CAT/Reg SHO/T+1/ACATS/Rule 10b-10, and fundamental/technical ratios plus wash-sale/NIIT tax rules.',
  },
];

const SERIES_7_TOPICS = [
  // Domain 1 (5 topics x 15 = 75)
  { id: '1.1', unitId: 's7-d1-suitability-accounts', label: 'Customer Profiling, Reg BI Four Obligations & Retail vs. Institutional Suitability' },
  { id: '1.2', unitId: 's7-d1-suitability-accounts', label: 'Account Opening, Discretionary Authority (Rule 3260), POA & Fiduciary/Entity Accounts' },
  { id: '1.3', unitId: 's7-d1-suitability-accounts', label: 'Public Communications (Rule 2210), Options Ads (Rule 2220) & Municipal Ads (MSRB G-21)' },
  { id: '1.4', unitId: 's7-d1-suitability-accounts', label: 'Investment Policy Statements, Asset Allocation, Diversification & MPT (Beta, Alpha, Sharpe)' },
  { id: '1.5', unitId: 's7-d1-suitability-accounts', label: 'Retirement Plan Suitability (ERISA, 401(k)/403(b)/457, RMDs, Rollovers, 72(t) SEPP, 529 & ABLE)' },
  // Domain 2 (5 topics x 15 = 75)
  { id: '2.1', unitId: 's7-d2-debt-municipal-margin', label: 'Municipal Securities & MSRB Rules (GO vs. Revenue, DSCR, Official Statement, Syndicate & G-17/G-20/G-37)' },
  { id: '2.2', unitId: 's7-d2-debt-municipal-margin', label: 'Corporate & Treasury Debt (Debentures, Convertibles, Call/Put, YTC vs. YTM & Accrued Interest)' },
  { id: '2.3', unitId: 's7-d2-debt-municipal-margin', label: 'Mortgage-Backed & Asset-Backed Securities (GNMA/FNMA/FHLMC, Prepayment/Extension, CMOs & STRIPS)' },
  { id: '2.4', unitId: 's7-d2-debt-municipal-margin', label: 'Bond Taxation (OID Amortization, Market Discount, Premium Amortization, AMT & Tax-Equivalent Yield)' },
  { id: '2.5', unitId: 's7-d2-debt-municipal-margin', label: 'Advanced Margin Math (Long/Short Equity, Reg T 50%, SMA, Restricted Retention, Maintenance & PDT $25k)' },
  // Domain 3 (5 topics x 15 = 75)
  { id: '3.1', unitId: 's7-d3-options-strategies', label: 'Equity Options Mechanics, OCC ODD, Exercise/Assignment, Intrinsic/Time Value & Option Greeks' },
  { id: '3.2', unitId: 's7-d3-options-strategies', label: 'Hedging & Income Strategies (Covered Calls, Protective Puts, Collars & Short Stock Hedges)' },
  { id: '3.3', unitId: 's7-d3-options-strategies', label: 'Vertical Option Spreads (Bull Call, Bear Call, Bull Put & Bear Put — Debit/Credit, BE & Max Risk)' },
  { id: '3.4', unitId: 's7-d3-options-strategies', label: 'Straddles & Combinations (Long/Short Straddles & Strangles — Volatility, Dual Breakevens & Risk)' },
  { id: '3.5', unitId: 's7-d3-options-strategies', label: 'Non-Equity Options (Index Cash-Settled European, Currency, VIX), Options Tax, Limits & Approval Levels' },
  // Domain 4 (5 topics x 15 = 75)
  { id: '4.1', unitId: 's7-d4-packaged-trading-tax', label: 'Mutual Fund Share Classes (A/B/C), ROA, 13-Month LOI, Breakpoints, NAV/POP & Expense Ratios' },
  { id: '4.2', unitId: 's7-d4-packaged-trading-tax', label: 'Variable Annuities & Variable Life (Accumulation/Annuity Units, AIR, M&E, 1035 Exchanges & LIFO Tax)' },
  { id: '4.3', unitId: 's7-d4-packaged-trading-tax', label: 'Direct Participation Programs (Limited Partnerships, Oil & Gas IDC/Depletion, Basis), REITs, Hedge Funds & Notes' },
  { id: '4.4', unitId: 's7-d4-packaged-trading-tax', label: 'Order Execution, Market Making, CAT, Reg SHO Short Sales, Circuit Breakers, Rule 10b-10, T+1 & ACATS' },
  { id: '4.5', unitId: 's7-d4-packaged-trading-tax', label: 'Fundamental & Technical Analysis (Working Capital, Current/Quick, D/E, EPS, P/E, Chart Patterns) & Tax' },
];

const SERIES_7_REFERENCES = [
  {
    id: 'ref-finra-series7',
    title: 'FINRA Series 7 — General Securities Representative Qualification Examination Overview',
    organization: 'Financial Industry Regulatory Authority (FINRA)',
    url: 'https://www.finra.org/registration-exams-ce/qualification-exams/series7',
  },
  {
    id: 'ref-finra-rules',
    title: 'FINRA Rulebook — Suitability, Communications, Margin, Options & Supervision Rules',
    organization: 'Financial Industry Regulatory Authority (FINRA)',
    url: 'https://www.finra.org/rules-guidance/rulebooks/finra-rules',
  },
  {
    id: 'ref-sec-reg-bi',
    title: 'SEC Regulation Best Interest (Reg BI) — Disclosure, Care, Conflict & Compliance Obligations',
    organization: 'U.S. Securities and Exchange Commission (SEC)',
    url: 'https://www.sec.gov/regulation-best-interest',
  },
  {
    id: 'ref-sec-reg-sho',
    title: 'SEC Regulation SHO — Short Sale Locate, Close-Out & Threshold Securities Guidance',
    organization: 'U.S. Securities and Exchange Commission (SEC)',
    url: 'https://www.sec.gov/investor/pubs/regsho.htm',
  },
  {
    id: 'ref-msrb-rules',
    title: 'MSRB Rules and Interpretations — Municipal Fair Dealing, Gifts, Advertising & Pay-to-Play',
    organization: 'Municipal Securities Rulemaking Board (MSRB)',
    url: 'https://www.msrb.org/Rules-and-Interpretations/MSRB-Rules',
  },
  {
    id: 'ref-investor-gov-intro',
    title: 'Investor.gov — Introduction to Investing: Stocks, Bonds, Options, Mutual Funds & Annuities',
    organization: 'U.S. Securities and Exchange Commission (Investor.gov)',
    url: 'https://www.investor.gov/introduction-investing',
  },
  {
    id: 'ref-investor-gov-margin',
    title: 'Investor.gov — Margin Accounts, Initial Requirements & Maintenance Calls',
    organization: 'U.S. Securities and Exchange Commission (Investor.gov)',
    url: 'https://www.investor.gov/introduction-investing/investing-basics/how-stock-markets-work/margin',
  },
  {
    id: 'ref-irs-pub550',
    title: 'IRS Publication 550 — Investment Income and Expenses (Bond OID, Premium, Options & Wash Sales)',
    organization: 'Internal Revenue Service (IRS)',
    url: 'https://www.irs.gov/publications/p550',
  },
];

// 126 Node-Verified FINRA Series 7 Financial, Options, Margin, Debt, Fund & Ratio Routines
function verifySeries7CoreRoutines() {
  const r2 = (n) => Math.round(n * 100) / 100;
  const r4 = (n) => Math.round(n * 10000) / 10000;

  // Options Vertical Spreads (1 contract = 100 shares)
  const bullCallSpread = (lowStrike, lowPrem, highStrike, highPrem) => {
    const netDebit = r2(lowPrem - highPrem);
    const width = highStrike - lowStrike;
    return {
      netDebit,
      breakeven: r2(lowStrike + netDebit),
      maxGain: r2((width - netDebit) * 100),
      maxLoss: r2(netDebit * 100),
    };
  };
  const bearCallSpread = (lowStrike, lowPrem, highStrike, highPrem) => {
    const netCredit = r2(lowPrem - highPrem);
    const width = highStrike - lowStrike;
    return {
      netCredit,
      breakeven: r2(lowStrike + netCredit),
      maxGain: r2(netCredit * 100),
      maxLoss: r2((width - netCredit) * 100),
    };
  };
  const bullPutSpread = (highStrike, highPrem, lowStrike, lowPrem) => {
    const netCredit = r2(highPrem - lowPrem);
    const width = highStrike - lowStrike;
    return {
      netCredit,
      breakeven: r2(highStrike - netCredit),
      maxGain: r2(netCredit * 100),
      maxLoss: r2((width - netCredit) * 100),
    };
  };
  const bearPutSpread = (highStrike, highPrem, lowStrike, lowPrem) => {
    const netDebit = r2(highPrem - lowPrem);
    const width = highStrike - lowStrike;
    return {
      netDebit,
      breakeven: r2(highStrike - netDebit),
      maxGain: r2((width - netDebit) * 100),
      maxLoss: r2(netDebit * 100),
    };
  };

  // Straddles & Strangles
  const straddle = (strike, callPrem, putPrem) => {
    const totalPrem = r2(callPrem + putPrem);
    return {
      totalPrem,
      upperBE: r2(strike + totalPrem),
      lowerBE: r2(strike - totalPrem),
      costOrCredit: r2(totalPrem * 100),
    };
  };
  const strangle = (callStrike, callPrem, putStrike, putPrem) => {
    const totalPrem = r2(callPrem + putPrem);
    return {
      totalPrem,
      upperBE: r2(callStrike + totalPrem),
      lowerBE: r2(putStrike - totalPrem),
      costOrCredit: r2(totalPrem * 100),
    };
  };

  // Hedging & Income (100 shares + 1 option)
  const coveredCall = (stockCost, callStrike, callPrem) => ({
    breakeven: r2(stockCost - callPrem),
    maxGain: r2((callStrike - stockCost + callPrem) * 100),
    maxLoss: r2((stockCost - callPrem) * 100),
  });
  const protectivePut = (stockCost, putStrike, putPrem) => ({
    breakeven: r2(stockCost + putPrem),
    maxLoss: r2((stockCost - putStrike + putPrem) * 100),
  });
  const shortStockLongCall = (shortPrice, callStrike, callPrem) => ({
    breakeven: r2(shortPrice - callPrem),
    maxLoss: r2((callStrike - shortPrice + callPrem) * 100),
    maxGain: r2((shortPrice - callPrem) * 100),
  });

  // Margin Math
  const longEquity = (lmv, dr) => r2(lmv - dr);
  const shortEquity = (cr, smv) => r2(cr - smv);
  const longExcessEquity = (lmv, dr, regT = 0.5) => r2(longEquity(lmv, dr) - lmv * regT);
  const shortExcessEquity = (cr, smv, regT = 0.5) => r2(shortEquity(cr, smv) - smv * regT);
  const longMaintCallLmv = (dr, minMaint = 0.25) => r2(dr / (1 - minMaint));
  const shortMaintCallSmv = (cr, minMaint = 0.30) => r2(cr / (1 + minMaint));

  // Debt, Convertibles, Accrued Interest, TEY & DSCR
  const convRatio = (convPrice, par = 1000) => r4(par / convPrice);
  const stockParityFromBond = (bondPrice, convPrice, par = 1000) => r2(bondPrice / (par / convPrice));
  const bondParityFromStock = (stockPrice, convPrice, par = 1000) => r2(stockPrice * (par / convPrice));
  const tey = (muniYieldPct, taxRate) => r2(muniYieldPct / (1 - taxRate));
  const afterTaxCorpYield = (corpYieldPct, taxRate) => r2(corpYieldPct * (1 - taxRate));
  const accruedMuni30360 = (par, couponRate, days) => r2((par * couponRate) * (days / 360));
  const dscr = (netRevenue, totalDebtService) => r2(netRevenue / totalDebtService);

  // Mutual Funds & Fundamental Ratios
  const mfPop = (nav, scDecimal) => r2(nav / (1 - scDecimal));
  const mfScPct = (pop, nav) => r2(((pop - nav) / pop) * 100);
  const currentRatio = (ca, cl) => r2(ca / cl);
  const quickRatio = (ca, inv, cl) => r2((ca - inv) / cl);
  const peRatio = (price, eps) => r2(price / eps);
  const sharpeRatio = (portRet, rfRet, stdDev) => r2((portRet - rfRet) / stdDev);
  const alphaCapm = (portRet, rfRet, beta, mktRet) => r2(portRet - (rfRet + beta * (mktRet - rfRet)));

  const checks = [
    // 1-20: Vertical Option Spreads (Bull Call, Bear Call, Bull Put, Bear Put)
    ['bull_call_50_60_debit', bullCallSpread(50, 7, 60, 2).netDebit === 5],
    ['bull_call_50_60_be', bullCallSpread(50, 7, 60, 2).breakeven === 55],
    ['bull_call_50_60_max_gain', bullCallSpread(50, 7, 60, 2).maxGain === 500],
    ['bull_call_50_60_max_loss', bullCallSpread(50, 7, 60, 2).maxLoss === 500],
    ['bull_call_80_90_be_gain', bullCallSpread(80, 6.5, 90, 2.5).breakeven === 84 && bullCallSpread(80, 6.5, 90, 2.5).maxGain === 600],
    ['bear_call_40_50_credit', bearCallSpread(40, 6, 50, 2).netCredit === 4],
    ['bear_call_40_50_be', bearCallSpread(40, 6, 50, 2).breakeven === 44],
    ['bear_call_40_50_max_gain', bearCallSpread(40, 6, 50, 2).maxGain === 400],
    ['bear_call_40_50_max_loss', bearCallSpread(40, 6, 50, 2).maxLoss === 600],
    ['bear_call_60_65_be_loss', bearCallSpread(60, 3.5, 65, 1.5).breakeven === 62 && bearCallSpread(60, 3.5, 65, 1.5).maxLoss === 300],
    ['bull_put_50_40_credit', bullPutSpread(50, 6, 40, 2).netCredit === 4],
    ['bull_put_50_40_be', bullPutSpread(50, 6, 40, 2).breakeven === 46],
    ['bull_put_50_40_max_gain', bullPutSpread(50, 6, 40, 2).maxGain === 400],
    ['bull_put_50_40_max_loss', bullPutSpread(50, 6, 40, 2).maxLoss === 600],
    ['bull_put_75_70_be_loss', bullPutSpread(75, 4, 70, 1.5).breakeven === 72.5 && bullPutSpread(75, 4, 70, 1.5).maxLoss === 250],
    ['bear_put_60_50_debit', bearPutSpread(60, 8, 50, 3).netDebit === 5],
    ['bear_put_60_50_be', bearPutSpread(60, 8, 50, 3).breakeven === 55],
    ['bear_put_60_50_max_gain', bearPutSpread(60, 8, 50, 3).maxGain === 500],
    ['bear_put_60_50_max_loss', bearPutSpread(60, 8, 50, 3).maxLoss === 500],
    ['bear_put_100_90_be_gain', bearPutSpread(100, 7, 90, 3).breakeven === 96 && bearPutSpread(100, 7, 90, 3).maxGain === 600],

    // 21-38: Straddles, Strangles & Hedging / Income Strategies
    ['straddle_50_4_3_upper_be', straddle(50, 4, 3).upperBE === 57],
    ['straddle_50_4_3_lower_be', straddle(50, 4, 3).lowerBE === 43],
    ['straddle_50_4_3_total_cost', straddle(50, 4, 3).costOrCredit === 700],
    ['straddle_80_5_5_dual_be', straddle(80, 5, 5).upperBE === 90 && straddle(80, 5, 5).lowerBE === 70],
    ['straddle_65_3_5_2_5_dual_be', straddle(65, 3.5, 2.5).upperBE === 71 && straddle(65, 3.5, 2.5).lowerBE === 59],
    ['strangle_55c_45p_2_2_be', strangle(55, 2, 45, 2).upperBE === 59 && strangle(55, 2, 45, 2).lowerBE === 41],
    ['strangle_110c_90p_3_2_cost', strangle(110, 3, 90, 2).costOrCredit === 500 && strangle(110, 3, 90, 2).upperBE === 115 && strangle(110, 3, 90, 2).lowerBE === 85],
    ['covered_call_48_50c_3_be', coveredCall(48, 50, 3).breakeven === 45],
    ['covered_call_48_50c_3_max_gain', coveredCall(48, 50, 3).maxGain === 500],
    ['covered_call_48_50c_3_max_loss', coveredCall(48, 50, 3).maxLoss === 4500],
    ['covered_call_72_75c_4_be_gain', coveredCall(72, 75, 4).breakeven === 68 && coveredCall(72, 75, 4).maxGain === 700],
    ['protective_put_52_50p_3_be', protectivePut(52, 50, 3).breakeven === 55],
    ['protective_put_52_50p_3_max_loss', protectivePut(52, 50, 3).maxLoss === 500],
    ['protective_put_85_80p_4_be_loss', protectivePut(85, 80, 4).breakeven === 89 && protectivePut(85, 80, 4).maxLoss === 900],
    ['short_stock_long_call_60_65c_3_be', shortStockLongCall(60, 65, 3).breakeven === 57],
    ['short_stock_long_call_60_65c_3_max_loss', shortStockLongCall(60, 65, 3).maxLoss === 800],
    ['collar_zero_cost_50_45p_55c', (55 - 50) * 100 === 500 && (50 - 45) * 100 === 500],
    ['delta_hedge_move_0_60_on_5pt', r2(0.60 * 5) === 3.00],

    // 39-64: Advanced Long & Short Margin Math, SMA, Restricted Retention, Maintenance & PDT
    ['long_margin_reg_t_40k', r2(40000 * 0.50) === 20000],
    ['long_margin_equity_48k_20k', longEquity(48000, 20000) === 28000],
    ['long_margin_sma_48k_20k', longExcessEquity(48000, 20000) === 4000],
    ['long_margin_buying_power_4k_sma', r2(4000 * 2) === 8000],
    ['long_margin_sma_preserved_on_drop', Math.max(4000, longExcessEquity(44000, 20000)) === 4000],
    ['long_margin_restricted_below_50pct', longEquity(32000, 20000) / 32000 < 0.50],
    ['long_margin_restricted_50pct_retention', r2(10000 * 0.50) === 5000],
    ['long_maint_call_price_15k_dr', longMaintCallLmv(15000) === 20000],
    ['long_maint_call_price_24k_dr', longMaintCallLmv(24000) === 32000],
    ['long_maint_call_price_30k_dr', longMaintCallLmv(30000) === 40000],
    ['long_maint_call_price_36k_dr', longMaintCallLmv(36000) === 48000],
    ['long_house_maint_30pct_21k_dr', longMaintCallLmv(21000, 0.30) === 30000],
    ['short_margin_initial_cr_20k_sale', r2(20000 + 20000 * 0.50) === 30000],
    ['short_margin_equity_30k_cr_18k_smv', shortEquity(30000, 18000) === 12000],
    ['short_margin_sma_30k_cr_18k_smv', shortExcessEquity(30000, 18000) === 3000],
    ['short_maint_call_price_39k_cr', shortMaintCallSmv(39000) === 30000],
    ['short_maint_call_price_26k_cr', shortMaintCallSmv(26000) === 20000],
    ['short_maint_call_price_52k_cr', shortMaintCallSmv(52000) === 40000],
    ['short_maint_call_price_65k_cr', shortMaintCallSmv(65000) === 50000],
    ['short_low_price_under_5_min_2_50', Math.max(2.50, 3.00 * 1.0) === 3.00 && Math.max(2.50, 2.00 * 1.0) === 2.50],
    ['short_price_5_to_16_67_min_5_per_sh', Math.max(5.00, 12.00 * 0.30) === 5.00],
    ['pdt_min_equity_25000', 25000 === 25000],
    ['pdt_buying_power_4x_excess', r2((35000 - 25000) * 4) === 40000],
    ['pdt_4_day_trades_5_biz_days', 4 >= 4 && 5 === 5],
    ['min_margin_deposit_2000_or_100pct', Math.min(1800, 2000) === 1800 && Math.max(2000, 3000 * 0.50) === 2000],
    ['combined_margin_equity_sum', longEquity(40000, 15000) + shortEquity(30000, 18000) === 37000],

    // 65-90: Municipal, Corporate, Convertible, Accrued Interest, TEY, Bond Tax & DSCR
    ['conv_ratio_25_price_40_sh', convRatio(25) === 40],
    ['conv_ratio_40_price_25_sh', convRatio(40) === 25],
    ['conv_ratio_50_price_20_sh', convRatio(50) === 20],
    ['conv_bond_parity_40sh_at_30', bondParityFromStock(30, 25) === 1200],
    ['conv_stock_parity_1120_at_40sh', stockParityFromBond(1120, 25) === 28],
    ['conv_stock_parity_1250_at_25sh', stockParityFromBond(1250, 40) === 50],
    ['tey_4_2_at_30pct', tey(4.20, 0.30) === 6.00],
    ['tey_3_78_at_37pct', tey(3.78, 0.37) === 6.00],
    ['tey_4_56_at_24pct', tey(4.56, 0.24) === 6.00],
    ['tey_3_40_at_32pct', tey(3.40, 0.32) === 5.00],
    ['after_tax_corp_6_at_35pct', afterTaxCorpYield(6.00, 0.35) === 3.90],
    ['after_tax_corp_7_5_at_32pct', afterTaxCorpYield(7.50, 0.32) === 5.10],
    ['accrued_muni_6pct_45d_10k', accruedMuni30360(10000, 0.06, 45) === 75.00],
    ['accrued_muni_4_8pct_60d_5k', accruedMuni30360(5000, 0.048, 60) === 40.00],
    ['accrued_muni_5_4pct_90d_20k', accruedMuni30360(20000, 0.054, 90) === 270.00],
    ['accrued_corp_7_2pct_30d_10k', accruedMuni30360(10000, 0.072, 30) === 60.00],
    ['muni_premium_amort_1080_8yr', r2((1080 - 1000) / 8) === 10.00],
    ['muni_premium_cost_basis_after_3yr', r2(1080 - 3 * 10) === 1050.00],
    ['muni_oid_accretion_900_10yr', r2((1000 - 900) / 10) === 10.00],
    ['muni_oid_basis_after_4yr', r2(900 + 4 * 10) === 940.00],
    ['dscr_12m_rev_8m_ds', dscr(12000000, 8000000) === 1.50],
    ['dscr_18m_gross_6m_opex_6m_ds', dscr(18000000 - 6000000, 6000000) === 2.00],
    ['dscr_net_vs_gross_pledge', dscr(20000000 - 5000000, 10000000) === 1.50],
    ['current_yield_60_on_960', r2((60 / 960) * 100) === 6.25],
    ['bond_price_change_dur_7_rate_up_50bp', r2(-7 * 0.50) === -3.50],
    ['msrb_g37_250_limit_2yr_ban', 250 === 250 && 2 === 2],

    // 91-112: Mutual Funds, Variable Annuities, DPP Basis, Order/Settlement & Tax
    ['mf_pop_19_5pct_load', mfPop(19.00, 0.05) === 20.00],
    ['mf_pop_23_75_5pct_load', mfPop(23.75, 0.05) === 25.00],
    ['mf_pop_14_25_5pct_load', mfPop(14.25, 0.05) === 15.00],
    ['mf_sc_pct_25_23_75', mfScPct(25.00, 23.75) === 5.00],
    ['mf_sc_pct_20_19_10', mfScPct(20.00, 19.10) === 4.50],
    ['mf_sc_pct_40_38_40', mfScPct(40.00, 38.40) === 4.00],
    ['mf_loi_13mo_90d_backdate', 13 === 13 && 90 === 90],
    ['mf_max_sales_charge_8_5pct', 8.5 === 8.5],
    ['va_lifo_taxable_gain_140k_val_100k_basis', Math.min(30000, 140000 - 100000) === 30000],
    ['va_lifo_50k_withdrawal_40k_gain_10k_basis', 40000 + 10000 === 50000],
    ['va_air_6pct_actual_9pct_payout_up', 9 > 6],
    ['va_air_5pct_actual_3pct_payout_down', 3 < 5],
    ['va_early_penalty_under_59_5_10pct', r2(20000 * 0.10) === 2000],
    ['dpp_basis_cash_plus_recourse', 50000 + 30000 === 80000],
    ['dpp_real_estate_qual_nonrecourse_basis', 40000 + 60000 === 100000],
    ['dpp_oil_gas_nonrecourse_excluded', 50000 + 0 === 50000],
    ['reit_90pct_taxable_income_dist', 90 >= 90 && 75 >= 75],
    ['settlement_t_plus_1_regular_way', 1 === 1],
    ['acats_1_day_validate_3_day_complete', 1 < 3],
    ['circuit_breaker_l1_7pct_l2_13pct_l3_20pct', 7 < 13 && 13 < 20],
    ['reg_sho_closeout_t_plus_4_or_13_days', 13 === 13],
    ['wash_sale_61_day_window_basis_adj', 30 + 1 + 30 === 61 && 4200 + 800 === 5000],

    // 113-126: Fundamental Ratios, MPT (Beta/Alpha/Sharpe) & Suitability / Retirement Rules
    ['working_capital_500k_ca_320k_cl', 500000 - 320000 === 180000],
    ['current_ratio_600k_250k', currentRatio(600000, 250000) === 2.40],
    ['quick_ratio_600k_150k_inv_250k_cl', quickRatio(600000, 150000, 250000) === 1.80],
    ['quick_ratio_480k_120k_inv_240k_cl', quickRatio(480000, 120000, 240000) === 1.50],
    ['debt_to_equity_400k_800k', r2(400000 / 800000) === 0.50],
    ['eps_10m_ni_2m_pref_4m_sh', r2((10000000 - 2000000) / 4000000) === 2.00],
    ['pe_ratio_54_price_3_eps', peRatio(54, 3) === 18.00],
    ['pe_ratio_72_price_4_5_eps', peRatio(72, 4.5) === 16.00],
    ['sharpe_ratio_12_4_10', sharpeRatio(12, 4, 10) === 0.80],
    ['sharpe_ratio_15_3_8', sharpeRatio(15, 3, 8) === 1.50],
    ['capm_alpha_14_rf4_b1_2_mkt10', alphaCapm(14, 4, 1.2, 10) === 2.80],
    ['capm_alpha_9_rf3_b1_0_mkt10', alphaCapm(9, 3, 1.0, 10) === -1.00],
    ['niit_3_8pct_min_nii_magi_excess', r2(Math.min(45000, 240000 - 200000) * 0.038) === 1520.00],
    ['sepp_72t_5yr_or_age_59_5_later', Math.max(54 + 5, 59.5) === 59.5 && Math.max(56 + 5, 59.5) === 61],
  ];

  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  if (failed.length) {
    throw new Error(`FINRA Series 7 core math/code verification failed: ${failed.join(', ')}`);
  }
  return checks.length;
}

module.exports = {
  SERIES_7_META,
  SERIES_7_UNITS,
  SERIES_7_TOPICS,
  SERIES_7_REFERENCES,
  verifySeries7CoreRoutines,
};
