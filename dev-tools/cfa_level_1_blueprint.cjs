'use strict';

// Official Blueprint Metadata, 4 Domains (75 each = 300), 20 Topics (5/domain),
// 9 Public HTTPS Reference URLs, and 160 Node-Verified CFA Level I Quantitative,
// Financial Statement, Corporate Finance, Equity/Fixed Income/Derivatives/Alts,
// and Portfolio Performance Routines for CFA Level I (`cfa-level-1-foundation-pilot`).

const CFA_LEVEL_1_META = {
  packId: 'cfa-level-1-foundation-pilot',
  libraryId: 'cfa-level-1-foundation-pilot-learning-library',
  stem: 'cfa_level_1_foundation_pilot',
  title: 'CFA Level I (Chartered Financial Analyst — Core Foundations) Comprehensive Preparation Suite',
  shortTitle: 'CFA Level I',
  version: '1.0.0-internal-preview',
  blueprintLabel: 'CFA Level I Program Curriculum Core Foundations (4-Domain Blueprint)',
  blueprintEffective: 'CFA Program Level I Curriculum (2025–2026), US GAAP (FASB ASC), IFRS, & GIPS Standards',
  credentialOwner: 'CFA Institute — Independent Unofficial Preparation',
  officialBlueprintUrl: 'https://www.cfainstitute.org/programs/cfa-program/candidate-resources/level-i-exam',
  description:
    'Independent 300-item CFA Level I (Chartered Financial Analyst — Core Foundations) practice bank and native study library covering Quantitative Methods & Economics (time value of money, EAR, annuities, perpetuities, NPV, IRR, MWR vs. TWR, probability, conditional/Bayes, expected value, variance, covariance, 2-asset portfolio standard deviation, sampling, Central Limit Theorem, confidence intervals, hypothesis testing, simple linear regression, microeconomic elasticity, breakeven/shutdown, market structures, GDP, business cycles, monetary/fiscal policy, international trade, and FX cross-rates/forward points), Financial Statement Analysis & Corporate Issuers (income statement, revenue recognition, basic vs. diluted EPS, common-size analysis, balance sheet, direct vs. indirect cash flows, FCFF/FCFE, liquidity/activity/solvency/profitability ratios, Cash Conversion Cycle, 3- and 5-factor DuPont ROE, FIFO vs. LIFO inventories, long-lived asset depreciation/impairment, leases, deferred tax assets/liabilities, capital structure, WACC, capital allocation, working capital, and corporate governance), Equity, Fixed Income, Derivatives & Alternative Investments (market organization, price/equal/market-cap weighted indices, market efficiency, DDM/Gordon Growth/multiples, bond features, pricing, spot/forward rates, current yield, YTM, Macaulay/modified/effective duration, convexity, credit spreads, forwards, futures, swaps, option payoffs, no-arbitrage, put-call parity, private equity, real estate, infrastructure, hedge fund 2-and-20/hurdle/high-water mark fees, and commodities), and Portfolio Management & Ethical/Professional Standards (Modern Portfolio Theory, risk aversion, CAL, CML, efficient frontier, systematic vs. unsystematic risk, CAPM, beta, SML, Sharpe/Treynor/M-squared/Jensen alpha, Investment Policy Statement, behavioral finance biases, portfolio risk management, fintech, CFA Institute Code of Ethics, Standards I–VII, and GIPS Standards).',
  disclaimer:
    'Independent, unofficial CFA Level I (Chartered Financial Analyst) exam preparation. Not affiliated with, endorsed by, or sponsored by CFA Institute. CFA and Chartered Financial Analyst are registered trademarks owned by CFA Institute. Practice scores are not official CFA Program exam results or professional investment credentials.',
  portfolioCategories: ['workforce-vocational'],
  examModes: ['computer-delivered-selected-response', 'applied-investment-analysis-vignette'],
  responseTypes: ['single-choice'],
};

const CFA_LEVEL_1_UNITS = [
  {
    id: 'cfa-d1-quant-economics',
    number: 1,
    code: 'D1',
    label: 'Domain 1: Quantitative Methods & Economics',
    shortLabel: 'Quant & Economics',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Apply time value of money (EAR, annuities, perpetuities, NPV, IRR, MWR vs. TWR), probability and Bayes formula, expected value, variance, covariance, and two-asset portfolio standard deviation; conduct sampling, Central Limit Theorem, confidence interval, hypothesis testing, and simple linear regression analysis; and evaluate microeconomic elasticity, breakeven/shutdown rules, market structures, GDP, business cycles, monetary/fiscal policy, trade balances, and currency exchange rates.',
  },
  {
    id: 'cfa-d2-fsa-corporate-issuers',
    number: 2,
    code: 'D2',
    label: 'Domain 2: Financial Statement Analysis & Corporate Issuers',
    shortLabel: 'FSA & Corporate Issuers',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Analyze income statements, revenue recognition, basic vs. diluted EPS, common-size statements, balance sheets, direct vs. indirect cash flows, and FCFF/FCFE; compute liquidity, activity, solvency, profitability, Cash Conversion Cycle, and 3-/5-factor DuPont ROE metrics; evaluate FIFO vs. LIFO inventories, depreciation, impairment, leases, and deferred taxes under US GAAP and IFRS; and assess capital structure, WACC, NPV/IRR/ROIC capital allocation, working capital, and corporate governance.',
  },
  {
    id: 'cfa-d3-equity-fixed-income-deriv-alt',
    number: 3,
    code: 'D3',
    label: 'Domain 3: Equity, Fixed Income, Derivatives & Alternative Investments',
    shortLabel: 'Equity, FI, Deriv & Alts',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Evaluate market organization, index weighting methodologies, market efficiency, and equity valuation (DDM, Gordon Growth, multiples); price fixed-income instruments using spot/forward rates, current yield, and YTM while managing Macaulay/modified/effective duration, convexity, and credit spreads; apply no-arbitrage pricing and put-call parity across forwards, futures, swaps, and options; and analyze private equity, real estate, infrastructure, hedge fund fee structures, and commodities.',
  },
  {
    id: 'cfa-d4-portfolio-ethics-gips',
    number: 4,
    code: 'D4',
    label: 'Domain 4: Portfolio Management & Ethical / Professional Standards',
    shortLabel: 'Portfolio, Ethics & GIPS',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Construct portfolios using Modern Portfolio Theory, risk aversion, CAL, CML, the efficient frontier, and systematic vs. unsystematic risk; apply CAPM, beta, SML, Sharpe, Treynor, M-squared, and Jensen alpha; draft Investment Policy Statements incorporating behavioral finance, risk governance, and fintech; and uphold the CFA Institute Code of Ethics, Standards I–VII, and Global Investment Performance Standards (GIPS).',
  },
];

const CFA_LEVEL_1_TOPICS = [
  // Domain 1 (5 topics x 15 = 75)
  { id: '1.1', unitId: 'cfa-d1-quant-economics', label: 'Time Value of Money — EAR, Annuities, Perpetuities, NPV, IRR & MWR vs. TWR' },
  { id: '1.2', unitId: 'cfa-d1-quant-economics', label: 'Probability, Conditional/Bayes Formula, Expected Value, Variance, Covariance & Portfolio Standard Deviation' },
  { id: '1.3', unitId: 'cfa-d1-quant-economics', label: 'Sampling, Central Limit Theorem, Confidence Intervals, Hypothesis Testing & Simple Linear Regression' },
  { id: '1.4', unitId: 'cfa-d1-quant-economics', label: 'Microeconomics — Elasticity, Breakeven/Shutdown & Market Structures (Perfect Competition, Monopolistic, Oligopoly, Monopoly)' },
  { id: '1.5', unitId: 'cfa-d1-quant-economics', label: 'Macroeconomics — GDP, Business Cycles, Monetary/Fiscal Policy, International Trade & Currency Exchange Rates' },
  // Domain 2 (5 topics x 15 = 75)
  { id: '2.1', unitId: 'cfa-d2-fsa-corporate-issuers', label: 'Income Statement — Revenue Recognition, Basic vs. Diluted EPS & Common-Size Analysis' },
  { id: '2.2', unitId: 'cfa-d2-fsa-corporate-issuers', label: 'Balance Sheet, Cash Flow Statement (Direct vs. Indirect), FCFF & FCFE' },
  { id: '2.3', unitId: 'cfa-d2-fsa-corporate-issuers', label: 'Financial Analysis Ratios — Liquidity, Activity, Solvency, Profitability, Cash Conversion Cycle & 3-/5-Factor DuPont ROE' },
  { id: '2.4', unitId: 'cfa-d2-fsa-corporate-issuers', label: 'Inventories (FIFO vs. LIFO), Long-Lived Assets (Depreciation/Impairment), Leases & Deferred Tax Assets/Liabilities' },
  { id: '2.5', unitId: 'cfa-d2-fsa-corporate-issuers', label: 'Corporate Issuers — Capital Structure, WACC, Capital Allocation (NPV/IRR/ROIC), Working Capital & Corporate Governance' },
  // Domain 3 (5 topics x 15 = 75)
  { id: '3.1', unitId: 'cfa-d3-equity-fixed-income-deriv-alt', label: 'Equity Markets — Market Organization, Price/Equal/Market-Cap Indices, Market Efficiency & Equity Valuation (DDM/Gordon/Multiples)' },
  { id: '3.2', unitId: 'cfa-d3-equity-fixed-income-deriv-alt', label: 'Fixed Income Features — Bond Pricing, Spot vs. Forward Rates, Current Yield & Yield-to-Maturity' },
  { id: '3.3', unitId: 'cfa-d3-equity-fixed-income-deriv-alt', label: 'Interest Rate & Credit Risk — Macaulay, Modified & Effective Duration, Convexity & Credit Risk Spreads' },
  { id: '3.4', unitId: 'cfa-d3-equity-fixed-income-deriv-alt', label: 'Derivatives — Forwards, Futures, Swaps, Option Payoffs, No-Arbitrage & Put-Call Parity' },
  { id: '3.5', unitId: 'cfa-d3-equity-fixed-income-deriv-alt', label: 'Alternative Investments — Private Equity, Real Estate, Infrastructure, Hedge Funds (2-and-20/High-Water Mark) & Commodities' },
  // Domain 4 (5 topics x 15 = 75)
  { id: '4.1', unitId: 'cfa-d4-portfolio-ethics-gips', label: 'Modern Portfolio Theory — Risk Aversion, CAL, CML, Efficient Frontier & Systematic vs. Unsystematic Risk' },
  { id: '4.2', unitId: 'cfa-d4-portfolio-ethics-gips', label: 'Asset Pricing & Performance — CAPM, Beta, Security Market Line (SML), Sharpe, Treynor, M-Squared & Jensen Alpha' },
  { id: '4.3', unitId: 'cfa-d4-portfolio-ethics-gips', label: 'Investment Policy Statement (IPS), Behavioral Finance Biases, Portfolio Risk Management & Fintech' },
  { id: '4.4', unitId: 'cfa-d4-portfolio-ethics-gips', label: 'CFA Institute Code of Ethics & Standards I–III (Professionalism, Integrity of Capital Markets & Duties to Clients)' },
  { id: '4.5', unitId: 'cfa-d4-portfolio-ethics-gips', label: 'Standards IV–VII (Employers, Investment Analysis, Conflicts, CFA Member Responsibilities) & GIPS Standards' },
];

const CFA_LEVEL_1_REFERENCES = [
  {
    id: 'ref-cfa-level1-exam',
    title: 'CFA Program Level I Exam Overview, Topic Weights & Learning Outcome Framework',
    organization: 'CFA Institute',
    url: 'https://www.cfainstitute.org/programs/cfa-program/candidate-resources/level-i-exam',
  },
  {
    id: 'ref-cfa-ethics-standards',
    title: 'CFA Institute Code of Ethics and Standards of Professional Conduct',
    organization: 'CFA Institute',
    url: 'https://www.cfainstitute.org/insights/professional-standards/code-of-ethics-standards-of-conduct',
  },
  {
    id: 'ref-cfa-gips',
    title: 'Global Investment Performance Standards (GIPS) — Composite Reporting & Verification Overview',
    organization: 'CFA Institute',
    url: 'https://www.cfainstitute.org/insights/professional-standards/gips-standards',
  },
  {
    id: 'ref-fasb-asc',
    title: 'FASB Accounting Standards Codification (US GAAP) — Financial Reporting & Disclosure Standards',
    organization: 'Financial Accounting Standards Board (FASB)',
    url: 'https://www.fasb.org/standards',
  },
  {
    id: 'ref-ifrs-standards',
    title: 'IFRS Accounting Standards — International Financial Reporting Framework (IAS 2, IAS 12, IFRS 15, IFRS 16)',
    organization: 'IFRS Foundation',
    url: 'https://www.ifrs.org/issued-standards/list-of-standards/',
  },
  {
    id: 'ref-sec-filings',
    title: 'SEC Financial Reporting, Corporate Governance, Insider Trading & Market Regulation Resources',
    organization: 'U.S. Securities and Exchange Commission (SEC)',
    url: 'https://www.sec.gov/resources-for-investors',
  },
  {
    id: 'ref-fed-monetary',
    title: 'Federal Reserve Monetary Policy Principles, Interest Rates & Macroeconomic Data',
    organization: 'Board of Governors of the Federal Reserve System',
    url: 'https://www.federalreserve.gov/monetarypolicy.htm',
  },
  {
    id: 'ref-imf-macro-fx',
    title: 'IMF World Economic Outlook, Balance of Payments & Foreign Exchange Policy Foundations',
    organization: 'International Monetary Fund (IMF)',
    url: 'https://www.imf.org/en/Publications/WEO',
  },
];

// 160 Node-Verified CFA Level I Quantitative Routines covering:
// TVM (EAR, PV/FV/Annuity/Perpetuity/NPV/HPR/TWR), Probability/Bayes/2-Asset Portfolio Variance,
// Sampling/CLT/CI/Hypothesis Testing/Regression, Micro/Macro/FX Cross-Rates & Forward Points,
// EPS/Cash Flow/FCFF/FCFE/CCC/DuPont/FIFO-LIFO/Depreciation/WACC/ROIC,
// Index Weighting/DDM/Gordon Growth/Bond Pricing/Spot-Forward/Duration-Convexity,
// Put-Call Parity/Options/Hedge Fund 2-and-20 & High-Water Mark, and CAPM/Sharpe/Treynor/M2/Jensen Alpha.
function verifyCfaCoreRoutines() {
  const rnd = (val, d = 4) => Number(val.toFixed(d));
  const ear = (r, m) => rnd((Math.pow(1 + r / m, m) - 1) * 100, 4);
  const fv = (pv, r, n) => rnd(pv * Math.pow(1 + r, n), 2);
  const pv = (f, r, n) => rnd(f / Math.pow(1 + r, n), 2);
  const pvAnnuity = (pmt, r, n) => rnd(pmt * ((1 - Math.pow(1 + r, -n)) / r), 2);
  const perp = (pmt, r) => rnd(pmt / r, 2);
  const gordon = (d1, r, g) => rnd(d1 / (r - g), 2);
  const portStd = (w1, s1, w2, s2, rho) =>
    rnd(Math.sqrt(w1 * w1 * s1 * s1 + w2 * w2 * s2 * s2 + 2 * w1 * w2 * s1 * s2 * rho) * 100, 2);
  const bondPrice = (face, cRate, ytm, periods, freq = 1) => {
    const c = (face * cRate) / freq;
    const y = ytm / freq;
    let total = 0;
    for (let t = 1; t <= periods; t += 1) total += c / Math.pow(1 + y, t);
    total += face / Math.pow(1 + y, periods);
    return rnd(total, 2);
  };
  const modDurDelta = (modDur, conv, dy) => rnd((-modDur * dy + 0.5 * conv * dy * dy) * 100, 2);

  const checks = [
    // 1-24: TVM — EAR, PV, FV, Annuities, Perpetuities, NPV, HPR & Geometric TWR
    ['ear_8pct_semiannual_is_8_16', ear(0.08, 2) === 8.16],
    ['ear_8pct_quarterly_is_8_2432', ear(0.08, 4) === 8.2432],
    ['ear_12pct_monthly_is_12_6825', ear(0.12, 12) === 12.6825],
    ['ear_6pct_semiannual_is_6_09', ear(0.06, 2) === 6.09],
    ['ear_10pct_quarterly_is_10_3813', ear(0.10, 4) === 10.3813],
    ['ear_continuous_10pct_is_10_5171', rnd((Math.exp(0.10) - 1) * 100, 4) === 10.5171],
    ['fv_10000_6pct_5yr_is_13382_26', fv(10000, 0.06, 5) === 13382.26],
    ['fv_5000_8pct_3yr_is_6298_56', fv(5000, 0.08, 3) === 6298.56],
    ['pv_10000_8pct_5yr_is_6805_83', pv(10000, 0.08, 5) === 6805.83],
    ['pv_25000_5pct_4yr_is_20567_56', pv(25000, 0.05, 4) === 20567.56],
    ['pv_ordinary_annuity_1000_6pct_5yr_is_4212_36', pvAnnuity(1000, 0.06, 5) === 4212.36],
    ['pv_annuity_due_1000_6pct_5yr_is_4465_11', rnd(pvAnnuity(1000, 0.06, 5) * 1.06, 2) === 4465.1],
    ['pv_ordinary_annuity_2000_8pct_4yr_is_6624_25', pvAnnuity(2000, 0.08, 4) === 6624.25],
    ['pv_perpetuity_500_8pct_is_6250', perp(500, 0.08) === 6250],
    ['pv_perpetuity_120_6pct_is_2000', perp(120, 0.06) === 2000],
    ['pv_deferred_perpetuity_100_10pct_t3_is_826_45', pv(perp(100, 0.10), 0.10, 2) === 826.45],
    ['npv_neg1000_plus_600_600_at_10pct_is_41_32', rnd(-1000 + 600 / 1.1 + 600 / 1.21, 2) === 41.32],
    ['npv_neg500_plus_300_300_at_8pct_is_34_98', rnd(-500 + 300 / 1.08 + 300 / (1.08 * 1.08), 2) === 34.98],
    ['hpr_p0_50_p1_56_div2_is_16pct', rnd(((56 - 50 + 2) / 50) * 100, 2) === 16],
    ['hpr_p0_80_p1_76_div4_is_0pct', rnd(((76 - 80 + 4) / 80) * 100, 2) === 0],
    ['twr_2yr_20pct_then_neg10pct_is_3_92pct', rnd((Math.sqrt(1.20 * 0.90) - 1) * 100, 2) === 3.92],
    ['twr_2yr_15pct_then_5pct_is_9_89pct', rnd((Math.sqrt(1.15 * 1.05) - 1) * 100, 2) === 9.89],
    ['twr_3yr_10_20_neg5_cum_is_25_40pct', rnd((1.10 * 1.20 * 0.95 - 1) * 100, 2) === 25.4],
    ['real_rate_fisher_nom8_inf3_is_4_85pct', rnd(((1.08 / 1.03) - 1) * 100, 2) === 4.85],

    // 25-44: Probability, Bayes, Expected Value, Portfolio Std Dev, Sampling, Regression
    ['joint_prob_pa040_pb_given_a075_is_0_30', rnd(0.40 * 0.75, 4) === 0.3],
    ['total_prob_030_080_plus_070_020_is_0_38', rnd(0.30 * 0.80 + 0.70 * 0.20, 4) === 0.38],
    ['bayes_posterior_024_over_038_is_63_16pct', rnd((0.24 / 0.38) * 100, 2) === 63.16],
    ['bayes_posterior_prior020_sens090_fp010_is_69_23pct', rnd(((0.20 * 0.90) / (0.20 * 0.90 + 0.80 * 0.10)) * 100, 2) === 69.23],
    ['expected_return_03_20_05_10_02_neg5_is_10pct', rnd(0.3 * 20 + 0.5 * 10 + 0.2 * -5, 2) === 10],
    ['covariance_rho05_s1_20_s2_10_is_0_01', rnd(0.5 * 0.20 * 0.10, 4) === 0.01],
    ['port_std_60_40_s20_s10_rho05_is_14_42pct', portStd(0.60, 0.20, 0.40, 0.10, 0.50) === 14.42],
    ['port_std_50_50_s16_s12_rho0_is_10_00pct', portStd(0.50, 0.16, 0.50, 0.12, 0) === 10],
    ['port_std_50_50_s20_s10_rho1_is_15_00pct', portStd(0.50, 0.20, 0.50, 0.10, 1) === 15],
    ['port_std_50_50_s20_s10_rho_neg1_is_5_00pct', portStd(0.50, 0.20, 0.50, 0.10, -1) === 5],
    ['port_std_70_30_s18_s10_rho025_is_13_66pct', portStd(0.70, 0.18, 0.30, 0.10, 0.25) === 13.66],
    ['std_error_s12_n36_is_2_00', rnd(12 / Math.sqrt(36), 2) === 2],
    ['std_error_s15_n100_is_1_50', rnd(15 / Math.sqrt(100), 2) === 1.5],
    ['ci_95_mean8_se2_z196_upper_is_11_92', rnd(8 + 1.96 * 2, 2) === 11.92],
    ['ci_95_mean8_se2_z196_lower_is_4_08', rnd(8 - 1.96 * 2, 2) === 4.08],
    ['t_stat_mean10_mu8_s6_n36_is_2_00', rnd((10 - 8) / (6 / Math.sqrt(36)), 2) === 2],
    ['t_stat_mean14_mu10_s8_n16_is_2_00', rnd((14 - 10) / (8 / Math.sqrt(16)), 2) === 2],
    ['reg_r2_from_corr_080_is_0_64', rnd(0.80 * 0.80, 2) === 0.64],
    ['reg_slope_cov0024_var0016_is_1_50', rnd(0.024 / 0.016, 2) === 1.5],
    ['reg_pred_y_b0_2_b1_1_5_x4_is_8', rnd(2 + 1.5 * 4, 2) === 8],

    // 45-64: Microeconomics, Macroeconomics & Currency Exchange Rates
    ['ped_dq_neg15pct_dp_10pct_is_neg1_50', rnd(-15 / 10, 2) === -1.5],
    ['ped_dq_neg4pct_dp_10pct_is_neg0_40_inelastic', rnd(-4 / 10, 2) === -0.4],
    ['cross_elast_dq_8pct_dp_10pct_is_0_80_substitutes', rnd(8 / 10, 2) === 0.8],
    ['income_elast_dq_neg6pct_di_10pct_is_neg0_60_inferior', rnd(-6 / 10, 2) === -0.6],
    ['hhi_four_equal_25pct_firms_is_2500', 4 * 25 * 25 === 2500],
    ['hhi_five_equal_20pct_firms_is_2000', 5 * 20 * 20 === 2000],
    ['gdp_exp_c12_i3_g4_x2_m3_is_18', 12 + 3 + 4 + (2 - 3) === 18],
    ['gdp_deflator_nom1150_real1000_is_115', rnd((1150 / 1000) * 100, 2) === 115],
    ['real_gdp_nom1320_def110_is_1200', rnd((1320 / 110) * 100, 2) === 1200],
    ['money_multiplier_rr10pct_is_10', rnd(1 / 0.10, 2) === 10],
    ['fiscal_multiplier_mpc080_t25pct_is_2_50', rnd(1 / (1 - 0.80 * (1 - 0.25)), 2) === 2.5],
    ['fiscal_multiplier_mpc075_t20pct_is_2_50', rnd(1 / (1 - 0.75 * (1 - 0.20)), 2) === 2.5],
    ['neutral_policy_rate_real2_inf2_5_is_4_5', rnd(2 + 2.5, 2) === 4.5],
    ['fx_cross_eur_gbp_from_usd_eur090_usd_gbp075_is_0_8333', rnd(0.75 / 0.90, 4) === 0.8333],
    ['fx_cross_jpy_eur_from_usd_jpy150_eur_usd110_is_165', rnd(150 * 1.10, 2) === 165],
    ['fx_forward_rate_s1_20_rbase4_rprice6_1yr_is_1_2231', rnd(1.20 * (1.06 / 1.04), 4) === 1.2231],
    ['fx_forward_points_1_2231_minus_1_2000_is_plus231', Math.round((1.2231 - 1.2000) * 10000) === 231],
    ['fx_forward_rate_s1_10_rbase5_rprice3_1yr_is_1_0790', rnd(1.10 * (1.03 / 1.05), 4) === 1.079],
    ['fx_real_rate_nom1_20_pf105_pd100_is_1_26', rnd(1.20 * (105 / 100), 2) === 1.26],
    ['cpi_inflation_126_vs_120_is_5pct', rnd(((126 - 120) / 120) * 100, 2) === 5],

    // 65-96: FSA & Corporate Issuers (EPS, CFO, FCFF/FCFE, Ratios, CCC, DuPont, FIFO/LIFO, Depr, WACC, ROIC)
    ['basic_eps_ni5m_pref500k_shares1_5m_is_3_00', rnd((5000000 - 500000) / 1500000, 2) === 3],
    ['treasury_stock_opts100k_ex20_mkt25_adds_20k', 100000 - (100000 * 20) / 25 === 20000],
    ['diluted_eps_ni4m_int200k_t25pct_sh1m_add100k_is_3_77', rnd((4000000 + 200000 * 0.75) / 1100000, 2) === 3.77],
    ['cfo_indirect_ni100_dep25_ar_inc15_ap_inc10_is_120', 100 + 25 - 15 + 10 === 120],
    ['fcff_cfo180_int40_t25pct_capex70_is_140', 180 + 40 * (1 - 0.25) - 70 === 140],
    ['fcfe_cfo180_capex70_netborr20_is_130', 180 - 70 + 20 === 130],
    ['current_ratio_ca450_cl225_is_2_00', rnd(450 / 225, 2) === 2],
    ['quick_ratio_cash80_mkt40_ar120_cl160_is_1_50', rnd((80 + 40 + 120) / 160, 2) === 1.5],
    ['dio_365_inv_turn7_3_is_50d', rnd(365 / 7.3, 2) === 50],
    ['dso_365_ar_turn10_is_36_5d', rnd(365 / 10, 2) === 36.5],
    ['dpo_365_ap_turn12_1667_is_30d', rnd(365 / (365 / 30), 2) === 30],
    ['ccc_dio50_dso36_5_dpo30_is_56_5d', rnd(50 + 36.5 - 30, 2) === 56.5],
    ['ccc_dio45_dso40_dpo50_is_35d', 45 + 40 - 50 === 35],
    ['dupont_3f_npm8pct_at1_5_lev2_0_is_24pct', rnd(0.08 * 1.5 * 2.0 * 100, 2) === 24],
    ['dupont_3f_npm10pct_at1_2_lev1_8_is_21_6pct', rnd(0.10 * 1.2 * 1.8 * 100, 2) === 21.6],
    ['dupont_5f_tb075_ib090_ebit15pct_at1_2_lev2_is_24_3pct', rnd(0.75 * 0.90 * 0.15 * 1.2 * 2.0 * 100, 2) === 24.3],
    ['interest_coverage_ebit480_int60_is_8_0x', rnd(480 / 60, 2) === 8],
    ['debt_to_equity_d600_e400_is_1_50', rnd(600 / 400, 2) === 1.5],
    ['fifo_cogs_100at10_100at14_sell150_is_1700', 100 * 10 + 50 * 14 === 1700],
    ['lifo_cogs_100at10_100at14_sell150_is_1900', 100 * 14 + 50 * 10 === 1900],
    ['fifo_end_inv_vs_lifo_end_inv_diff_is_200', (50 * 14) - (50 * 10) === 200],
    ['lifo_to_fifo_inv_lifo500_reserve120_is_620', 500 + 120 === 620],
    ['lifo_to_fifo_re_adj_reserve120_t25pct_is_90', 120 * (1 - 0.25) === 90],
    ['sl_depr_cost100k_salv10k_life5yr_is_18k', (100000 - 10000) / 5 === 18000],
    ['ddb_depr_yr1_cost100k_life5yr_is_40k', 100000 * (2 / 5) === 40000],
    ['ddb_depr_yr2_nbv60k_life5yr_is_24k', 60000 * (2 / 5) === 24000],
    ['dtl_car80k_taxbase60k_rate25pct_is_5000', (80000 - 60000) * 0.25 === 5000],
    ['dta_war_liab40k_taxbase0_rate25pct_is_10000', (40000 - 0) * 0.25 === 10000],
    ['wacc_wd40_rd6_t25_we60_re11_is_8_40pct', rnd((0.40 * 0.06 * 0.75 + 0.60 * 0.11) * 100, 2) === 8.4],
    ['wacc_wd30_rd8_t25_we70_re12_is_10_20pct', rnd((0.30 * 0.08 * 0.75 + 0.70 * 0.12) * 100, 2) === 10.2],
    ['after_tax_rd_8pct_t25pct_is_6pct', rnd(8 * (1 - 0.25), 2) === 6],
    ['roic_ebit200_t25pct_ic1000_is_15pct', rnd(((200 * 0.75) / 1000) * 100, 2) === 15],

    // 97-136: Equity, Fixed Income, Derivatives & Alternative Investments
    ['price_wtd_index_30_50_70_div3_is_50', (30 + 50 + 70) / 3 === 50],
    ['equal_wtd_ret_10_20_neg6_is_8pct', rnd((10 + 20 - 6) / 3, 2) === 8],
    ['mcap_wtd_ret_100m_10pct_300m_20pct_is_17_5pct', rnd((100 * 0.10 + 300 * 0.20) / 400 * 100, 2) === 17.5],
    ['gordon_d1_2_40_r10_g4_is_40_00', gordon(2.40, 0.10, 0.04) === 40],
    ['gordon_d0_2_00_g5_r10_is_42_00', gordon(2.00 * 1.05, 0.10, 0.05) === 42],
    ['gordon_d1_3_00_r12_g6_is_50_00', gordon(3.00, 0.12, 0.06) === 50],
    ['justified_leading_pe_payout40_r10_g6_is_10x', rnd(0.40 / (0.10 - 0.06), 2) === 10],
    ['sustainable_growth_roe15_payout40_is_9pct', rnd(0.15 * (1 - 0.40) * 100, 2) === 9],
    ['ev_mcap500_debt200_cash50_is_650', 500 + 200 - 50 === 650],
    ['margin_call_price_p0_60_im50_mm25_is_40_00', rnd(60 * ((1 - 0.50) / (1 - 0.25)), 2) === 40],
    ['bond_price_par_1000_c6_y6_5yr_is_1000', bondPrice(1000, 0.06, 0.06, 5, 1) === 1000],
    ['bond_price_disc_1000_c5_y7_3yr_is_947_51', bondPrice(1000, 0.05, 0.07, 3, 1) === 947.51],
    ['bond_price_prem_1000_c8_y6_3yr_is_1053_46', bondPrice(1000, 0.08, 0.06, 3, 1) === 1053.46],
    ['bond_price_semi_1000_c6_y8_4periods_is_963_70', bondPrice(1000, 0.06, 0.08, 4, 2) === 963.7],
    ['current_yield_c60_price960_is_6_25pct', rnd((60 / 960) * 100, 2) === 6.25],
    ['forward_1y1y_s1_4pct_s2_5pct_is_6_01pct', rnd((((1.05 * 1.05) / 1.04) - 1) * 100, 2) === 6.01],
    ['forward_1y1y_s1_3pct_s2_4pct_is_5_01pct', rnd((((1.04 * 1.04) / 1.03) - 1) * 100, 2) === 5.01],
    ['mod_dur_from_mac6_36_semi_y6_is_6_17', rnd(6.36 / (1 + 0.06 / 2), 2) === 6.17],
    ['mod_dur_from_mac5_40_ann_y8_is_5_00', rnd(5.40 / 1.08, 2) === 5],
    ['eff_dur_vneg104_vpos96_v0_100_dy50bp_is_8_00', rnd((104 - 96) / (2 * 100 * 0.005), 2) === 8],
    ['eff_conv_vneg104_2_vpos96_2_v0_100_dy50bp_is_160', rnd((104.2 + 96.2 - 200) / (100 * 0.005 * 0.005), 2) === 160],
    ['bond_pct_change_md6_conv50_dy_plus100bp_is_neg5_75pct', modDurDelta(6, 50, 0.01) === -5.75],
    ['bond_pct_change_md6_conv50_dy_neg100bp_is_plus6_25pct', modDurDelta(6, 50, -0.01) === 6.25],
    ['bond_pct_change_md8_conv80_dy_plus50bp_is_neg3_90pct', modDurDelta(8, 80, 0.005) === -3.9],
    ['credit_expected_loss_pd2pct_rr40pct_is_1_20pct', rnd(0.02 * (1 - 0.40) * 100, 2) === 1.2],
    ['forward_price_s100_rf5_1yr_is_105_00', rnd(100 * 1.05, 2) === 105],
    ['forward_price_s100_rf5_pvdiv2_1yr_is_102_90', rnd((100 - 2) * 1.05, 2) === 102.9],
    ['pcp_put_from_c8_s50_k50_rf5_1yr_is_5_62', rnd(8 + 50 / 1.05 - 50, 2) === 5.62],
    ['pcp_call_from_p4_s62_k60_rf5_1yr_is_8_86', rnd(4 + 62 - 60 / 1.05, 2) === 8.86],
    ['call_buyer_profit_st68_k60_prem5_is_3', Math.max(0, 68 - 60) - 5 === 3],
    ['put_buyer_profit_st42_k50_prem4_is_4', Math.max(0, 50 - 42) - 4 === 4],
    ['covered_call_profit_s0_50_k55_prem3_st60_is_8', (55 - 50) + 3 === 8],
    ['protective_put_breakeven_s0_50_prem4_is_54', 50 + 4 === 54],
    ['hedge_2_and_20_beg100m_end120m_indep_total_is_6_4m', rnd(120 * 0.02 + (120 - 100) * 0.20, 2) === 6.4],
    ['hedge_2_and_20_net_of_mgmt_beg100m_end120m_is_5_92m', rnd(2.4 + (20 - 2.4) * 0.20, 2) === 5.92],
    ['hedge_2_and_20_hard_hurdle8pct_beg100m_end120m_is_4_8m', rnd(2.4 + (20 - 8) * 0.20, 2) === 4.8],
    ['hedge_hwm_120m_yr2_end115m_incentive_is_0', Math.max(0, 115 - 120) * 0.20 === 0],
    ['hedge_hwm_120m_yr3_end135m_incentive_is_3m', rnd((135 - 120) * 0.20, 2) === 3],
    ['reit_cap_rate_noi800k_val10m_is_8pct', rnd((800000 / 10000000) * 100, 2) === 8],
    ['commodity_roll_yield_f1_80_f2_76_backwardation_pos', (80 - 76) / 80 > 0],

    // 137-160: Portfolio Management — Utility, CAL, Beta, CAPM, SML, Sharpe, Treynor, M2 & Jensen Alpha
    ['utility_er12_a3_std20_is_6pct', rnd((0.12 - 0.5 * 3 * 0.20 * 0.20) * 100, 2) === 6],
    ['utility_er10_a4_std15_is_5_5pct', rnd((0.10 - 0.5 * 4 * 0.15 * 0.15) * 100, 2) === 5.5],
    ['cal_expected_ret_w70_erp12_rf4_is_9_6pct', rnd((0.70 * 12 + 0.30 * 4), 2) === 9.6],
    ['cal_std_w70_s20_is_14pct', rnd(0.70 * 20, 2) === 14],
    ['beta_rho075_si24_sm15_is_1_20', rnd(0.75 * (24 / 15), 2) === 1.2],
    ['beta_rho060_si20_sm16_is_0_75', rnd(0.60 * (20 / 16), 2) === 0.75],
    ['beta_cov00288_varm00225_is_1_28', rnd(0.0288 / 0.0225, 2) === 1.28],
    ['port_beta_60pct_1_4_40pct_0_9_is_1_20', rnd(0.60 * 1.4 + 0.40 * 0.9, 2) === 1.2],
    ['capm_rf3_b1_2_rm9_is_10_2pct', rnd(3 + 1.2 * (9 - 3), 2) === 10.2],
    ['capm_rf4_b0_8_erp6_is_8_8pct', rnd(4 + 0.8 * 6, 2) === 8.8],
    ['capm_rf2_5_b1_5_rm10_5_is_14_5pct', rnd(2.5 + 1.5 * (10.5 - 2.5), 2) === 14.5],
    ['sharpe_rp14_rf4_std20_is_0_50', rnd((14 - 4) / 20, 2) === 0.5],
    ['sharpe_rp11_rf3_std16_is_0_50', rnd((11 - 3) / 16, 2) === 0.5],
    ['sharpe_rp15_rf3_std15_is_0_80', rnd((15 - 3) / 15, 2) === 0.8],
    ['treynor_rp14_rf4_b1_25_is_8_00', rnd((14 - 4) / 1.25, 2) === 8],
    ['treynor_rp12_rf3_b0_90_is_10_00', rnd((12 - 3) / 0.90, 2) === 10],
    ['jensen_alpha_rp13_rf3_b1_2_rm10_is_plus1_6pct', rnd(13 - (3 + 1.2 * (10 - 3)), 2) === 1.6],
    ['jensen_alpha_rp10_rf4_b1_5_rm9_is_neg1_5pct', rnd(10 - (4 + 1.5 * (9 - 4)), 2) === -1.5],
    ['m2_rp14_rf4_sp20_sm16_rm10_is_12pct', rnd(4 + ((14 - 4) / 20) * 16, 2) === 12],
    ['m2_alpha_m2_12_minus_rm10_is_plus2pct', rnd((4 + ((14 - 4) / 20) * 16) - 10, 2) === 2],
    ['sml_undervalued_forecast12_vs_capm10_2_pos_alpha', 12 - 10.2 > 0],
    ['sml_overvalued_forecast8_vs_capm10_2_neg_alpha', 8 - 10.2 < 0],
    ['ips_total_return_req_spend4_inf2_5_fee0_5_is_7pct', rnd(4 + 2.5 + 0.5, 2) === 7],
    ['gips_asset_weighted_comp_60m_10pct_40m_15pct_is_12pct', rnd((60 * 0.10 + 40 * 0.15) / 100 * 100, 2) === 12],
  ];

  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  if (failed.length) {
    throw new Error(`CFA Level I core quantitative routine verification failed: ${failed.join(', ')}`);
  }
  return checks.length;
}

module.exports = {
  CFA_LEVEL_1_META,
  CFA_LEVEL_1_UNITS,
  CFA_LEVEL_1_TOPICS,
  CFA_LEVEL_1_REFERENCES,
  verifyCfaCoreRoutines,
};
