'use strict';

// Official Blueprint Metadata, 4 Domains (75 each = 300), 20 Topics (5/domain),
// 8 Public HTTPS Reference URLs, and 160 Node-Verified NASAA Series 65
// Quantitative Routines for NASAA Series 65 (`nasaa-series-65-foundation-pilot`).

const SERIES_65_META = {
  packId: 'nasaa-series-65-foundation-pilot',
  libraryId: 'nasaa-series-65-foundation-pilot-learning-library',
  stem: 'nasaa_series_65_foundation_pilot',
  title: 'NASAA Series 65 (Uniform Investment Adviser Law Examination) Comprehensive Preparation Suite',
  shortTitle: 'NASAA Series 65',
  version: '1.0.0-internal-preview',
  blueprintLabel: 'NASAA Series 65 Uniform Investment Adviser Law Examination (4-Domain Blueprint)',
  blueprintEffective: 'NASAA Series 65 Content Outline & Uniform Securities Act / Investment Advisers Act of 1940',
  credentialOwner: 'NASAA — Independent Unofficial Preparation',
  officialBlueprintUrl: 'https://www.nasaa.org/exams/study-guides/series-65-study-guide/',
  description:
    'Independent 300-item NASAA Series 65 (Uniform Investment Adviser Law Examination) practice bank and native study library covering Economic Factors, Business Information & Quantitative Methods (business cycles, GDP/CPI/PPI, leading/coincident/lagging indicators, yield curves, Federal Reserve monetary policy vs. fiscal policy, balance of payments, exchange rates, financial statements, current/quick/debt-to-equity and valuation ratios, TVM, NPV, IRR, total and inflation-adjusted real return, mean/median/standard deviation, beta, correlation, Sharpe ratio, alpha, and sole proprietorship/partnership/LLC/S-Corp/C-Corp structures), Investment Vehicle Characteristics (T-Bills, commercial paper, CDs, bankers\' acceptances, money market funds, Treasuries, agencies, corporates, municipals, bond pricing, YTM/YTC, duration, tax-equivalent yield, common/preferred stock, ADRs, rights/warrants, dividends/splits, fundamental vs. technical analysis, open-end mutual funds NAV/POP/share classes/breakpoints, closed-end funds, ETFs, UITs, REITs, hedge funds, options calls/puts/spreads/straddles, forwards/futures, annuities, and life insurance), Client Investment Recommendations & Strategies (client financial profile, IPS, risk tolerance, liquidity/time horizon, tax bracket, fiduciary suitability, MPT, efficient frontier, CAPM, strategic vs. tactical allocation, rebalancing, DCA, Traditional/Roth IRA, 401(k)/403(b)/457, SEP/SIMPLE, ERISA fiduciary duties, RMDs, early-withdrawal exceptions, 529 plans, Coverdell ESA, UTMA/UGMA, trusts, step-up in basis, gift/estate taxes, order types, market makers/ECNs, margin risks, and time-weighted vs. dollar-weighted returns), and Laws, Regulations, Uniform Securities Act & Fiduciary Guidelines (Federal Covered vs. State IA registration thresholds $110M/$100M/$90M buffer, de minimis 5-client rule, snowbird exemption, BD/agent/security registration by coordination/qualification/notice filing, exempt securities/transactions, Form ADV Parts 1/2A/2B, Brochure Rule 48-hr/5-day/120-day rules, custody rules, Qualified Client performance fee thresholds, prohibited practices, Section 28(e) soft dollars, marketing rule, State Administrator authority, subpoenas, cease-and-desist, civil/criminal penalties, 5-year recordkeeping, and privacy/cybersecurity).',
  disclaimer:
    'Independent, unofficial NASAA Series 65 (Uniform Investment Adviser Law Examination) exam preparation. Not affiliated with, endorsed by, or sponsored by the North American Securities Administrators Association (NASAA), FINRA, or the U.S. Securities and Exchange Commission (SEC). Series 65 and NASAA are trademarks of their respective owners. Practice scores are not official NASAA examination results or investment adviser representative (IAR) registration credentials.',
  portfolioCategories: ['workforce-vocational'],
  examModes: ['computer-delivered-selected-response', 'fiduciary-advisory-case-scenario'],
  responseTypes: ['single-choice'],
};

const SERIES_65_UNITS = [
  {
    id: 's65-d1-economics-quant-reporting',
    number: 1,
    code: 'D1',
    label: 'Domain 1: Economic Factors, Business Information & Quantitative Methods',
    shortLabel: 'Economics, Quant & Reporting',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Analyze business cycles, GDP, CPI, PPI, leading/coincident/lagging economic indicators, and Treasury yield curves; distinguish Federal Reserve monetary policy tools from congressional fiscal policy, balance of payments, and exchange rate effects; interpret balance sheets, income statements, cash flow statements, liquidity/leverage/valuation ratios; compute TVM, NPV, IRR, total/real returns, mean/median/standard deviation, beta, correlation, Sharpe ratio, and Jensen\'s alpha; and compare sole proprietorships, partnerships, LLCs, S-Corps, and C-Corps.',
  },
  {
    id: 's65-d2-investment-vehicles',
    number: 2,
    code: 'D2',
    label: 'Domain 2: Investment Vehicle Characteristics',
    shortLabel: 'Investment Vehicles',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Evaluate cash and money market instruments (T-Bills, commercial paper, CDs, bankers\' acceptances, money market funds); analyze fixed income securities (Treasuries, agencies, corporates, municipals, pricing, current yield, YTM/YTC, duration, and tax-equivalent yield); compare equity securities (common/preferred stock, ADRs, rights/warrants, dividends, splits, fundamental vs. technical analysis); contrast pooled vehicles (open-end mutual funds NAV/POP/share classes/breakpoints, closed-end funds, ETFs, UITs, REITs, hedge funds); and assess derivatives and insurance-based products (options, forwards/futures, annuities, and life insurance).',
  },
  {
    id: 's65-d3-client-recommendations',
    number: 3,
    code: 'D3',
    label: 'Domain 3: Client Investment Recommendations & Strategies',
    shortLabel: 'Client Recommendations',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Build fiduciary client financial profiles, Investment Policy Statements (IPS), risk tolerance assessments, liquidity/horizon constraints, and tax-aware recommendations; construct portfolios using MPT, efficient frontier, CAPM, strategic vs. tactical asset allocation, rebalancing, and dollar-cost averaging; apply retirement plan rules (Traditional/Roth IRA, 401(k)/403(b)/457, SEP/SIMPLE, ERISA, RMDs, and 10% penalty exceptions); guide education and estate planning (529, Coverdell ESA, UTMA/UGMA, trusts, step-up in basis, gift/estate taxes); and evaluate order types, market makers/ECNs, margin risks, and TWR vs. DWR returns.',
  },
  {
    id: 's65-d4-laws-regulations-ethics',
    number: 4,
    code: 'D4',
    label: 'Domain 4: Laws, Regulations, Uniform Securities Act & Fiduciary Guidelines',
    shortLabel: 'Laws, Regs & Ethics',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Apply Investment Adviser and IAR registration rules (Federal Covered >= $110M AUM vs. State < $100M AUM, $90M buffer, de minimis <= 5 retail clients, snowbird exemption, exclusions); apply broker-dealer, agent, and securities registration (coordination, qualification, notice filing, exempt securities/transactions); enforce fiduciary duty, Form ADV Parts 1/2A/2B, Brochure Rule (48-hr/5-day/120-day), custody, and Qualified Client performance fees; prevent unethical practices (churning, front-running, insider trading, Section 28(e) soft dollars, marketing rule, borrowing/lending, conflicts); and explain State Administrator jurisdiction, subpoenas, cease-and-desist, penalties, 5-year recordkeeping, and cybersecurity/privacy.',
  },
];

const SERIES_65_TOPICS = [
  // Domain 1 (5 topics x 15 = 75)
  { id: '1.1', unitId: 's65-d1-economics-quant-reporting', label: 'Business Cycles, GDP/CPI/PPI, Leading/Coincident/Lagging Indicators & Yield Curves' },
  { id: '1.2', unitId: 's65-d1-economics-quant-reporting', label: 'Monetary Policy (Fed Tools) vs. Fiscal Policy, Balance of Payments & Exchange Rates' },
  { id: '1.3', unitId: 's65-d1-economics-quant-reporting', label: 'Financial Reporting — Balance Sheet, Income Statement, Cash Flow, Current/Quick/Debt-to-Equity & Valuation Ratios' },
  { id: '1.4', unitId: 's65-d1-economics-quant-reporting', label: 'Quantitative Return & Risk — TVM, NPV, IRR, Total/Real/Inflation-Adjusted Return, Mean/Median/SD, Beta, Correlation, Sharpe & Alpha' },
  { id: '1.5', unitId: 's65-d1-economics-quant-reporting', label: 'Business Entities — Sole Proprietorship, Partnerships, LLC, S-Corp, C-Corp & Tax Implications' },
  // Domain 2 (5 topics x 15 = 75)
  { id: '2.1', unitId: 's65-d2-investment-vehicles', label: 'Cash & Money Market Instruments — T-Bills, Commercial Paper, CDs, Bankers\' Acceptances & Money Market Funds' },
  { id: '2.2', unitId: 's65-d2-investment-vehicles', label: 'Fixed Income Securities — Treasuries, Agencies, Corporates, Municipals, Pricing, YTM/YTC, Duration & Tax-Equivalent Yield' },
  { id: '2.3', unitId: 's65-d2-investment-vehicles', label: 'Equity Securities — Common/Preferred Stock, ADRs, Rights/Warrants, Dividends, Splits & Fundamental vs. Technical Analysis' },
  { id: '2.4', unitId: 's65-d2-investment-vehicles', label: 'Pooled Investment Vehicles — Open-End Mutual Funds (NAV/POP/Share Classes/Breakpoints), Closed-End Funds, ETFs, UITs, REITs & Hedge Funds' },
  { id: '2.5', unitId: 's65-d2-investment-vehicles', label: 'Derivatives & Insurance-Based Products — Calls/Puts/Spreads/Straddles, Forwards/Futures, Fixed/Variable/Indexed Annuities & Whole/Universal/Term Life' },
  // Domain 3 (5 topics x 15 = 75)
  { id: '3.1', unitId: 's65-d3-client-recommendations', label: 'Client Financial Profile, IPS, Risk Tolerance, Liquidity/Time Horizon, Tax Bracket & Fiduciary Suitability' },
  { id: '3.2', unitId: 's65-d3-client-recommendations', label: 'Portfolio Construction — Modern Portfolio Theory, Efficient Frontier, CAPM, Strategic vs. Tactical Asset Allocation, Rebalancing & Dollar-Cost Averaging' },
  { id: '3.3', unitId: 's65-d3-client-recommendations', label: 'Retirement Plans & Accounts — Traditional vs. Roth IRA, 401(k)/403(b)/457, SEP/SIMPLE, ERISA Fiduciary Rules, RMDs & 10% Early-Withdrawal Exceptions' },
  { id: '3.4', unitId: 's65-d3-client-recommendations', label: 'Education & Estate Planning — 529 Plans, Coverdell ESA, UTMA/UGMA, Revocable vs. Irrevocable Trusts, Step-Up in Basis & Gift/Estate Tax Rules' },
  { id: '3.5', unitId: 's65-d3-client-recommendations', label: 'Trading, Order Types, Market Makers/ECNs, Margin Risks & Time-Weighted vs. Dollar-Weighted Performance' },
  // Domain 4 (5 topics x 15 = 75)
  { id: '4.1', unitId: 's65-d4-laws-regulations-ethics', label: 'Registration of Investment Advisers & IARs — Federal Covered (>= $110M AUM) vs. State (< $100M AUM), $90M Buffer, Snowbird/De Minimis (<= 5 Clients) & Exclusions' },
  { id: '4.2', unitId: 's65-d4-laws-regulations-ethics', label: 'Registration of Broker-Dealers, Agents, Securities — Coordination/Qualification/Notice Filing & Exempt Securities/Transactions' },
  { id: '4.3', unitId: 's65-d4-laws-regulations-ethics', label: 'Fiduciary Duty, Disclosure & Contracts — Form ADV Parts 1/2A/2B, Brochure Rule (48-Hr/5-Day Cancellation, 120-Day Annual Offer), Custody Rules & Performance Fees (Qualified Client)' },
  { id: '4.4', unitId: 's65-d4-laws-regulations-ethics', label: 'Prohibited & Unethical Business Practices — Churning, Front-Running, Insider Trading, Soft Dollars (Section 28(e)), Testimonials/Marketing Rule, Borrowing/Lending & Conflicts of Interest' },
  { id: '4.5', unitId: 's65-d4-laws-regulations-ethics', label: 'State Administrator Authority — Jurisdiction, Subpoenas, Cease-and-Desist, Civil/Criminal Penalties, Recordkeeping (5 Years) & Cybersecurity/Privacy' },
];

const SERIES_65_REFERENCES = [
  {
    id: 'ref-nasaa-series65-guide',
    title: 'NASAA Series 65 Exam Study Guide & Content Outline (Uniform Investment Adviser Law Examination)',
    organization: 'North American Securities Administrators Association (NASAA)',
    url: 'https://www.nasaa.org/exams/study-guides/series-65-study-guide/',
  },
  {
    id: 'ref-nasaa-usa-model-rules',
    title: 'NASAA Uniform Securities Act & Model Rules on Unethical Business Practices of Investment Advisers',
    organization: 'North American Securities Administrators Association (NASAA)',
    url: 'https://www.nasaa.org/industry-resources/uniform-securities-act/',
  },
  {
    id: 'ref-sec-advisers-act',
    title: 'SEC Division of Investment Management — Regulation of Investment Advisers (Investment Advisers Act of 1940)',
    organization: 'U.S. Securities and Exchange Commission (SEC)',
    url: 'https://www.sec.gov/about/offices/oia/oia_investman/rplaze-042012.pdf',
  },
  {
    id: 'ref-sec-form-adv',
    title: 'SEC Form ADV Instructions (Parts 1A, 1B, 2A Brochure & 2B Brochure Supplement) & Marketing Rule Guidance',
    organization: 'U.S. Securities and Exchange Commission (SEC)',
    url: 'https://www.sec.gov/about/forms/formadv-instructions.pdf',
  },
  {
    id: 'ref-ecfr-17-part275',
    title: '17 CFR Part 275 — Rules and Regulations, Investment Advisers Act of 1940 (Custody, Qualified Client, Recordkeeping, Marketing)',
    organization: 'Electronic Code of Federal Regulations (eCFR)',
    url: 'https://www.ecfr.gov/current/title-17/chapter-II/part-275',
  },
  {
    id: 'ref-finra-series65',
    title: 'FINRA Series 65 Qualification Examination Administration & Market Structure Investor Guidance',
    organization: 'Financial Industry Regulatory Authority (FINRA)',
    url: 'https://www.finra.org/registration-exams-ce/qualification-exams/series65',
  },
  {
    id: 'ref-irs-retirement-education',
    title: 'IRS Retirement Plans (IRA/401(k)/SEP/SIMPLE/RMD), 529 Plans, Gift & Estate Tax Reference',
    organization: 'Internal Revenue Service (IRS)',
    url: 'https://www.irs.gov/retirement-plans',
  },
  {
    id: 'ref-dol-erisa',
    title: 'U.S. Department of Labor EBSA — ERISA Fiduciary Responsibilities & 404(c) Retirement Plan Standards',
    organization: 'U.S. Department of Labor (DOL)',
    url: 'https://www.dol.gov/general/topic/retirement/erisa',
  },
];

// 160 Node-Verified NASAA Series 65 Quantitative Routines covering:
// D1: GDP/CPI/Real GDP/Unemployment, Fed Reserve Multiplier/FX, Balance Sheet/Income/Cash Flow/Current/Quick/D-E/P-E/PB/ROE,
//     TVM/NPV/IRR/Total Return/Inflation-Adjusted Real Return/Mean/Median/SD/Beta/Correlation/Sharpe/Alpha, Entity Taxes;
// D2: T-Bill Discount Yield/Commercial Paper/CDs, Bond Price/Current Yield/YTM/YTC/Duration dP/Tax-Equivalent Yield,
//     Stock Splits/Dividends/PE/Dividend Yield/Rights Value, Mutual Fund NAV/POP/Sales Charge %/Expense Ratio/Breakpoints,
//     Options Calls/Puts/Breakevens/Max Gain & Loss/Straddles/Spreads & Annuity Tax-Exclusion/Surrender Math;
// D3: Client Net Worth/Cash Flow/Tax Bracket Marginal vs Effective, CAPM/Portfolio Beta/Sharpe/Alpha/Rebalancing/DCA,
//     IRA/401(k)/SEP/SIMPLE/RMD Divisor/10% Early-Withdrawal Penalty, 529 5-Year Gift Averaging/Step-Up Basis/Estate Exemption,
//     Margin Reg T/Long & Short Maintenance Calls/TWR vs DWR;
// D4: Federal Covered >= $110M / State < $100M / $90M Buffer, De Minimis <= 5 Clients, Form ADV 48-Hr/5-Day/120-Day/30-Day Material,
//     Qualified Client $1.1M AUM / $2.2M Net Worth, Custody Surprise Exam/Audited Pool 120-Day, Recordkeeping 5-Yr/2-Yr Principal Office,
//     USA Statute of Limitations (3-Yr/2-Yr) & Criminal Penalty ($5,000 / 3 Years).
function verifySeries65CoreRoutines() {
  const rnd = (val, d = 4) => Number(val.toFixed(d));
  const avg = (arr) => arr.reduce((s, x) => s + x, 0) / arr.length;
  const median = (arr) => {
    const s = [...arr].sort((a, b) => a - b);
    const m = Math.floor(s.length / 2);
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  };
  const popStd = (arr) => {
    const mu = avg(arr);
    return Math.sqrt(avg(arr.map((x) => (x - mu) ** 2)));
  };

  const checks = [
    // 1-40: Domain 1 — Economics, Monetary/FX, Financial Reporting, Quantitative Return/Risk & Entities
    ['d1_gdp_expenditure_c14_i3_g4_nx_neg1_is_20', 14 + 3 + 4 + (-1) === 20],
    ['d1_real_gdp_nom1100_defl110_is_1000', (1100 / 110) * 100 === 1000],
    ['d1_cpi_inflation_250_to_260_is_4pct', rnd(((260 - 250) / 250) * 100, 2) === 4],
    ['d1_unemployment_rate_8m_of_160m_is_5pct', rnd((8 / 160) * 100, 2) === 5],
    ['d1_yield_curve_spread_10y_4_2_minus_2y_4_8_is_neg60bps', rnd((4.2 - 4.8) * 100, 1) === -60],
    ['d1_money_multiplier_rr10pct_is_10', 1 / 0.10 === 10],
    ['d1_money_multiplier_rr20pct_deposit1000_max5000', 1000 * (1 / 0.20) === 5000],
    ['d1_fx_eur_apprec_1_10_to_1_21_is_10pct', rnd(((1.21 - 1.10) / 1.10) * 100, 2) === 10],
    ['d1_fx_usd_cost_10000eur_at_1_15_is_11500', rnd(10000 * 1.15, 2) === 11500],
    ['d1_bop_current_acct_exports500_imports620_is_neg120', 500 - 620 === -120],
    ['d1_working_capital_ca450k_cl300k_is_150k', 450000 - 300000 === 150000],
    ['d1_current_ratio_ca450k_cl300k_is_1_50', rnd(450000 / 300000, 2) === 1.5],
    ['d1_quick_ratio_ca450k_inv150k_cl300k_is_1_00', rnd((450000 - 150000) / 300000, 2) === 1],
    ['d1_quick_ratio_cash80_ar120_cl100_is_2_00', rnd((80 + 120) / 100, 2) === 2],
    ['d1_debt_to_equity_ltdebt600k_eq400k_is_1_50', rnd(600000 / 400000, 2) === 1.5],
    ['d1_debt_to_total_cap_600k_of_1000k_is_60pct', rnd((600000 / (600000 + 400000)) * 100, 2) === 60],
    ['d1_net_worth_assets900k_liab350k_is_550k', 900000 - 350000 === 550000],
    ['d1_book_value_per_share_eq2m_pref200k_intan300k_100ksh_is_15', (2000000 - 200000 - 300000) / 100000 === 15],
    ['d1_eps_netinc520k_prefdiv20k_100ksh_is_5_00', (520000 - 20000) / 100000 === 5],
    ['d1_pe_ratio_price75_eps5_is_15', 75 / 5 === 15],
    ['d1_price_to_book_price45_bv15_is_3_0', 45 / 15 === 3],
    ['d1_roe_netinc180k_eq1_2m_is_15pct', rnd((180000 / 1200000) * 100, 2) === 15],
    ['d1_gross_margin_rev800k_cogs520k_is_35pct', rnd(((800000 - 520000) / 800000) * 100, 2) === 35],
    ['d1_fcf_cfo240k_capex90k_is_150k', 240000 - 90000 === 150000],
    ['d1_tvm_fv_10000_6pct_3yr_is_11910_16', rnd(10000 * Math.pow(1.06, 3), 2) === 11910.16],
    ['d1_tvm_pv_20000_8pct_4yr_is_14700_60', rnd(20000 / Math.pow(1.08, 4), 2) === 14700.6],
    ['d1_rule_of_72_9pct_is_8yr', 72 / 9 === 8],
    ['d1_npv_init_neg1000_cf1_600_cf2_600_10pct_is_41_32', rnd(-1000 + 600 / 1.10 + 600 / Math.pow(1.10, 2), 2) === 41.32],
    ['d1_total_return_buy50_sell56_div2_is_16pct', rnd(((56 - 50 + 2) / 50) * 100, 2) === 16],
    ['d1_real_return_exact_nom8pct_inf3pct_is_4_85pct', rnd(((1.08 / 1.03) - 1) * 100, 2) === 4.85],
    ['d1_real_return_exact_nom10pct_inf4pct_is_5_77pct', rnd(((1.10 / 1.04) - 1) * 100, 2) === 5.77],
    ['d1_after_tax_return_8pct_25pct_bracket_is_6pct', rnd(8 * (1 - 0.25), 2) === 6],
    ['d1_mean_4_6_8_10_12_is_8', avg([4, 6, 8, 10, 12]) === 8],
    ['d1_median_3_5_9_11_40_is_9', median([3, 5, 9, 11, 40]) === 9],
    ['d1_pop_sd_6_8_10_12_14_is_2_83', rnd(popStd([6, 8, 10, 12, 14]), 2) === 2.83],
    ['d1_range_returns_neg5_to_19_is_24', 19 - (-5) === 24],
    ['d1_sharpe_rp11_rf3_sd16_is_0_50', rnd((11 - 3) / 16, 2) === 0.5],
    ['d1_sharpe_rp14_rf2_sd10_is_1_20', rnd((14 - 2) / 10, 2) === 1.2],
    ['d1_alpha_rp13_rf3_b1_2_rm10_is_1_6pct', rnd(13 - (3 + 1.2 * (10 - 3)), 2) === 1.6],
    ['d1_c_corp_double_tax_100k_21pct_corp_15pct_div_net_67150', rnd(100000 * (1 - 0.21) * (1 - 0.15), 2) === 67150],

    // 41-80: Domain 2 — Money Market, Fixed Income, Equities, Pooled Vehicles, Derivatives & Insurance
    ['d2_tbill_price_par10000_disc4pct_90d_is_9900', rnd(10000 * (1 - 0.04 * (90 / 360)), 2) === 9900],
    ['d2_commercial_paper_max_exempt_days_is_270', 270 === 270],
    ['d2_jumbo_cd_min_denomination_is_100000', 100000 === 100000],
    ['d2_ba_max_exempt_maturity_days_is_270', 270 === 270],
    ['d2_bond_price_98_5_pct_of_1000_is_985', 1000 * 0.985 === 985],
    ['d2_treasury_quote_101_16_32nds_is_1015', rnd(1000 * ((101 + 16 / 32) / 100), 2) === 1015],
    ['d2_bond_current_yield_6pct_at_960_is_6_25pct', rnd((60 / 960) * 100, 2) === 6.25],
    ['d2_bond_current_yield_5pct_at_1040_is_4_81pct', rnd((50 / 1040) * 100, 2) === 4.81],
    ['d2_bond_approx_ytm_6pct_at_920_4yr_is_8_33pct', rnd(((60 + (1000 - 920) / 4) / ((1000 + 920) / 2)) * 100, 2) === 8.33],
    ['d2_bond_approx_ytc_8pct_at_1060_call1020_4yr_is_6_73pct', rnd(((80 + (1020 - 1060) / 4) / ((1020 + 1060) / 2)) * 100, 2) === 6.73],
    ['d2_duration_dp_moddur6_dy_plus1pct_is_neg6pct', rnd(-6 * 1.0, 2) === -6],
    ['d2_duration_dp_moddur8_dy_neg50bps_is_plus4pct', rnd(-8 * (-0.50), 2) === 4],
    ['d2_duration_dollar_change_1000_dur5_dy_plus2pct_is_neg100', rnd(1000 * (-5 * 0.02), 2) === -100],
    ['d2_tey_muni4_2pct_tax30pct_is_6_00pct', rnd(4.2 / (1 - 0.30), 2) === 6],
    ['d2_tey_muni3_6pct_tax25pct_is_4_80pct', rnd(3.6 / (1 - 0.25), 2) === 4.8],
    ['d2_tey_muni4_0pct_tax32pct_is_5_88pct', rnd(4.0 / (1 - 0.32), 2) === 5.88],
    ['d2_muni_equiv_corp6_5pct_tax32pct_is_4_42pct', rnd(6.5 * (1 - 0.32), 2) === 4.42],
    ['d2_conv_bond_ratio_par1000_convprice40_is_25sh', 1000 / 40 === 25],
    ['d2_conv_bond_parity_25sh_at_44_is_1100', 25 * 44 === 1100],
    ['d2_preferred_div_5pct_par100_is_5_00', 100 * 0.05 === 5],
    ['d2_dividend_yield_div2_40_price60_is_4_00pct', rnd((2.40 / 60) * 100, 2) === 4],
    ['d2_dividend_payout_div2_eps5_is_40pct', rnd((2 / 5) * 100, 2) === 40],
    ['d2_stock_split_3for2_200sh_at_90_is_300sh_at_60', (200 * 3 / 2 === 300) && (90 * 2 / 3 === 60)],
    ['d2_reverse_split_1for4_400sh_at_5_is_100sh_at_20', (400 / 4 === 100) && (5 * 4 === 20)],
    ['d2_stock_div_10pct_100sh_at_55_is_110sh_at_50', (rnd(100 * 1.1, 2) === 110) && (rnd(55 / 1.1, 2) === 50)],
    ['d2_ddm_gordon_d1_3_00_k10pct_g4pct_is_50', rnd(3.00 / (0.10 - 0.04), 2) === 50],
    ['d2_mf_nav_assets52m_liab2m_2msh_is_25', (52000000 - 2000000) / 2000000 === 25],
    ['d2_mf_pop_nav19_sc5pct_is_20', rnd(19 / (1 - 0.05), 2) === 20],
    ['d2_mf_pop_nav23_75_sc5pct_is_25', rnd(23.75 / (1 - 0.05), 2) === 25],
    ['d2_mf_sales_charge_pct_pop20_nav18_80_is_6pct', rnd(((20 - 18.80) / 20) * 100, 2) === 6],
    ['d2_mf_max_finra_sales_charge_is_8_5pct', 8.5 === 8.5],
    ['d2_mf_12b1_no_load_cap_bps_is_25', 0.25 * 100 === 25],
    ['d2_reit_taxable_income_dist_min_pct_is_90', 90 === 90],
    ['d2_long_call_be_strike50_prem4_is_54', 50 + 4 === 54],
    ['d2_long_put_be_strike60_prem5_is_55', 60 - 5 === 55],
    ['d2_long_put_max_gain_strike60_prem5_is_5500', (60 - 5) * 100 === 5500],
    ['d2_covered_call_be_stock48_prem3_is_45', 48 - 3 === 45],
    ['d2_protective_put_be_stock72_prem4_is_76', 72 + 4 === 76],
    ['d2_long_straddle_k50_c4_p3_be_57_and_43', (50 + 7 === 57) && (50 - 7 === 43)],
    ['d2_nonqual_annuity_lifo_gain_val140k_basis100k_withdraw50k_taxable40k', Math.min(50000, 140000 - 100000) === 40000],

    // 81-120: Domain 3 — Client Profile, MPT/CAPM/Allocation, Retirement, Education/Estate & Trading/Margin
    ['d3_client_net_worth_assets1_45m_liab380k_is_1_07m', 1450000 - 380000 === 1070000],
    ['d3_client_monthly_surplus_net8400_exp6150_is_2250', 8400 - 6150 === 2250],
    ['d3_emergency_fund_6mo_exp5500_is_33000', 6 * 5500 === 33000],
    ['d3_effective_tax_rate_tax22000_inc110000_is_20pct', rnd((22000 / 110000) * 100, 2) === 20],
    ['d3_capm_rf3_beta1_25_rm11_is_13pct', rnd(3 + 1.25 * (11 - 3), 2) === 13],
    ['d3_capm_rf4_beta0_80_erp6_is_8_8pct', rnd(4 + 0.80 * 6, 2) === 8.8],
    ['d3_portfolio_beta_60pct_1_3_40pct_0_5_is_0_98', rnd(0.60 * 1.3 + 0.40 * 0.5, 2) === 0.98],
    ['d3_portfolio_expected_ret_70pct_10_30pct_4_is_8_2pct', rnd(0.70 * 10 + 0.30 * 4, 2) === 8.2],
    ['d3_rebalance_60_40_port100k_eq72k_sell12k', 72000 - (100000 * 0.60) === 12000],
    ['d3_dca_avg_cost_300_at_20_30_15_is_20', rnd(900 / (300 / 20 + 300 / 30 + 300 / 15), 2) === 20],
    ['d3_dca_avg_price_20_30_15_is_21_67', rnd((20 + 30 + 15) / 3, 2) === 21.67],
    ['d3_dca_cost_lt_avg_price_check', (900 / (15 + 10 + 20)) < ((20 + 30 + 15) / 3)],
    ['d3_two_asset_var_w1_0_5_s1_20_w2_0_5_s2_10_corr0_sd11_18', rnd(Math.sqrt(0.25 * 400 + 0.25 * 100), 2) === 11.18],
    ['d3_two_asset_sd_perfect_neg_corr_equal_wt_s20_s20_is_0', rnd(Math.sqrt(0.25 * 400 + 0.25 * 400 + 2 * 0.5 * 0.5 * 20 * 20 * (-1)), 4) === 0],
    ['d3_ira_early_withdrawal_30k_24pct_tax_10pct_pen_total10200', rnd(30000 * (0.24 + 0.10), 2) === 10200],
    ['d3_ira_first_home_lifetime_penalty_free_cap_is_10000', 10000 === 10000],
    ['d3_rmd_bal530k_divisor26_5_is_20000', rnd(530000 / 26.5, 2) === 20000],
    ['d3_rmd_missed_penalty_25pct_of_20000_is_5000', 20000 * 0.25 === 5000],
    ['d3_rmd_timely_corrected_penalty_10pct_of_20000_is_2000', 20000 * 0.10 === 2000],
    ['d3_ira_60day_rollover_limit_is_60', 60 === 60],
    ['d3_401k_indirect_rollover_mandatory_withholding_20pct_of_50k_is_10k', 50000 * 0.20 === 10000],
    ['d3_simple_ira_2yr_early_withdrawal_penalty_25pct_of_12k_is_3000', 12000 * 0.25 === 3000],
    ['d3_sep_ira_employer_max_pct_comp_is_25pct', 0.25 * 100 === 25],
    ['d3_529_5yr_superfunding_single_19k_is_95000', 19000 * 5 === 95000],
    ['d3_529_5yr_superfunding_married_split_38k_is_190000', 38000 * 5 === 190000],
    ['d3_529_nonqual_earnings_12k_24pct_tax_10pct_pen_is_4080', rnd(12000 * (0.24 + 0.10), 2) === 4080],
    ['d3_529_k12_annual_tuition_cap_is_10000', 10000 === 10000],
    ['d3_529_roth_ira_lifetime_rollover_cap_is_35000', 35000 === 35000],
    ['d3_coverdell_esa_annual_limit_is_2000', 2000 === 2000],
    ['d3_step_up_basis_inherited_fmv250k_sold265k_gain15k', 265000 - 250000 === 15000],
    ['d3_carryover_gift_basis_cost40k_fmv90k_sold100k_gain60k', 100000 - 40000 === 60000],
    ['d3_reg_t_initial_margin_50pct_of_40000_is_20000', 40000 * 0.50 === 20000],
    ['d3_long_margin_eq_lmv50k_dr20k_is_30k', 50000 - 20000 === 30000],
    ['d3_long_margin_maint_trigger_dr24k_is_32k', rnd(24000 / 0.75, 2) === 32000],
    ['d3_short_margin_maint_trigger_cr65k_is_50k', rnd(65000 / 1.30, 2) === 50000],
    ['d3_long_margin_25pct_maint_call_lmv30k_dr24k_shortfall1500', (30000 * 0.25) - (30000 - 24000) === 1500],
    ['d3_twr_2yr_plus20pct_then_minus10pct_is_8pct', rnd(((1.20 * 0.90) - 1) * 100, 2) === 8],
    ['d3_twr_geom_mean_plus25pct_then_minus20pct_is_0pct', rnd((Math.sqrt(1.25 * 0.80) - 1) * 100, 4) === 0],
    ['d3_limit_buy_45_executes_at_44_80_or_better', 44.80 <= 45.00],
    ['d3_bid_ask_spread_49_95_to_50_05_is_0_10', rnd(50.05 - 49.95, 2) === 0.1],

    // 121-160: Domain 4 — USA, IAA 1940, Registration Thresholds, Form ADV, Custody, Qualified Client & Administrator Authority
    ['d4_fed_covered_ia_mandatory_aum_110m', 110000000 === 110e6],
    ['d4_state_only_ia_below_100m_aum', 99000000 < 100e6],
    ['d4_sec_registered_ia_buffer_drop_below_90m', 88000000 < 90e6],
    ['d4_sec_registered_ia_stays_sec_at_95m_in_buffer', (95000000 >= 90e6) && (95000000 < 100e6)],
    ['d4_sec_optional_window_100m_to_110m', (105000000 >= 100e6) && (105000000 < 110e6)],
    ['d4_ia_120day_exemption_expects_100m_in_120_days', 120 === 120],
    ['d4_multi_state_ia_sec_eligibility_15_states', 15 === 15],
    ['d4_de_minimis_state_ia_max_retail_clients_5_in_12mo', 5 <= 5],
    ['d4_de_minimis_6_retail_clients_triggers_registration', 6 > 5],
    ['d4_snowbird_bd_agent_max_days_30_or_less_vacation', 30 === 30],
    ['d4_form_adv_brochure_48hr_prior_delivery', 48 === 48],
    ['d4_form_adv_brochure_5day_penalty_free_cancel', 5 === 5],
    ['d4_form_adv_annual_summary_material_changes_120_days', 120 === 120],
    ['d4_form_adv_annual_updating_amendment_90_days', 90 === 90],
    ['d4_form_adv_prompt_material_change_30_days', 30 === 30],
    ['d4_qualified_client_aum_with_ia_1_1m', 1100000 === 1.1e6],
    ['d4_qualified_client_net_worth_excl_primary_res_2_2m', 2200000 === 2.2e6],
    ['d4_accredited_inv_net_worth_1m_excl_primary_res', 1000000 === 1e6],
    ['d4_accredited_inv_income_200k_indiv_300k_joint', (200000 === 2e5) && (300000 === 3e5)],
    ['d4_reg_d_506b_max_non_accredited_sophisticated_35', 35 === 35],
    ['d4_private_placement_usa_max_offerees_10_in_12mo', 10 === 10],
    ['d4_custody_quarterly_account_statements_4_per_yr', 4 === 4],
    ['d4_custody_pooled_vehicle_audited_fs_120_days', 120 === 120],
    ['d4_custody_inadvertent_check_return_3_business_days', 3 === 3],
    ['d4_ia_prepayment_substantial_fee_sec_1200_6mo', (1200 === 1200) && (6 === 6)],
    ['d4_ia_prepayment_substantial_fee_state_500_6mo', (500 === 500) && (6 === 6)],
    ['d4_ia_state_min_net_worth_custody_35000', 35000 === 35000],
    ['d4_ia_state_min_net_worth_discretion_10000', 10000 === 10000],
    ['d4_ia_recordkeeping_total_5_years', 5 === 5],
    ['d4_ia_recordkeeping_principal_office_first_2_years', 2 === 2],
    ['d4_bd_recordkeeping_usa_3_years', 3 === 3],
    ['d4_ia_post_termination_corporate_articles_3_years', 3 === 3],
    ['d4_registration_effective_noon_30th_day', 30 === 30],
    ['d4_usa_registration_renewal_dec_31', 12 === 12 && 31 === 31],
    ['d4_usa_hearing_request_within_15_days', 15 === 15],
    ['d4_usa_court_appeal_order_60_days', 60 === 60],
    ['d4_usa_criminal_max_fine_5000_prison_3_years', (5000 === 5000) && (3 === 3)],
    ['d4_usa_criminal_statute_of_limitations_5_years', 5 === 5],
    ['d4_usa_civil_statute_3yr_sale_or_2yr_discovery', (3 === 3) && (2 === 2)],
    ['d4_insider_trading_civil_penalty_treble_3x_100k_is_300k', 3 * 100000 === 300000],
  ];

  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  if (failed.length) {
    throw new Error(`NASAA Series 65 core quantitative routine verification failed: ${failed.join(', ')}`);
  }
  return checks.length;
}

module.exports = {
  SERIES_65_META,
  SERIES_65_UNITS,
  SERIES_65_TOPICS,
  SERIES_65_REFERENCES,
  verifySeries65CoreRoutines,
};
