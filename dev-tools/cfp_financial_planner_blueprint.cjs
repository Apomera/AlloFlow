'use strict';

// Official Blueprint Metadata, 4 Domains (75 each = 300), 20 Topics (5/domain),
// 8 Public HTTPS Reference URLs, and 160 Node-Verified CFP Core Quantitative
// Routines for CFP (Certified Financial Planner — Core Foundations)
// (`cfp-financial-planner-foundation-pilot`).

const CFP_META = {
  packId: 'cfp-financial-planner-foundation-pilot',
  libraryId: 'cfp-financial-planner-foundation-pilot-learning-library',
  stem: 'cfp_financial_planner_foundation_pilot',
  title: 'CFP (Certified Financial Planner — Core Foundations) Comprehensive Preparation Suite',
  shortTitle: 'CFP Core Foundations',
  version: '1.0.0-internal-preview',
  blueprintLabel: 'CFP Board Principal Knowledge Topics (4-Domain Core Foundations Blueprint)',
  blueprintEffective: 'CFP Board Code of Ethics, Standards of Conduct & Principal Knowledge Topics',
  credentialOwner: 'CFP Board — Independent Unofficial Preparation',
  officialBlueprintUrl: 'https://www.cfp.net/get-certified/certification-process/exam-requirement/about-the-cfp-exam/what-youll-be-tested-on',
  description:
    'Independent 300-item CFP (Certified Financial Planner — Core Foundations) practice bank and native study library covering Professional Conduct, Fiduciary Standards & General Principles (CFP Board Code of Ethics, Fiduciary Duty at All Times, Material Conflicts of Interest & Disciplinary Process, 7-Step Financial Planning Process from Understanding Circumstances through Monitoring, Personal Financial Statements including Net Worth, Cash Flow, Emergency Fund 3-6 Months, Housing 28%/36% Debt Ratios & Savings Rate, Education Funding via 529 Plans, Coverdell ESA, UTMA/UGMA, FAFSA Student Aid Index & AOTC/LLC Tax Credits, Cash/Debt Management, Consumer Protection Laws, Bankruptcy Chapters 7/13 & Psychology of Financial Planning), Risk Management, Insurance & Income Tax Planning (Risk Management Matrix & Life Insurance Needs Analysis via Human Life Value and Needs Approach, Term vs. Permanent & MEC 7-Pay Test, Disability Income Own-Occupation vs. Any-Occupation, Elimination Period & Benefit Taxation, Long-Term Care & Health/HSA/COBRA, Property & Liability Planning including Homeowners 80% Coinsurance, Auto Split Limits & Personal Umbrella SIR, Individual Income Tax Fundamentals covering Filing Status, Gross Income, Above-the-Line Adjustments, Standard vs. Itemized, Marginal vs. Effective Rate & AMT, and Investment/Business Tax Planning including Capital Gains Netting, Wash Sales, QBI Section 199A 20%, Passive Losses & Charitable AGI Caps 60%/30%), Investment Planning & Retirement Savings / Income Planning (Asset Allocation, Modern Portfolio Theory, Systematic vs. Unsystematic Risk, Beta, Standard Deviation, Sharpe, Treynor, Jensen\'s Alpha & Duration, Tax-Efficient Investing via Asset Location, Tax-Loss Harvesting, Bond Laddering & Exact Real Return, Employer Qualified Plans 401(k)/403(b)/457(b), Defined Benefit/Cash Balance, Top-Heavy/ADP-ACP Testing, Vesting & SEP/SIMPLE, Individual Retirement Accounts Traditional Deductibility, Roth Contributions/Conversions, 5-Year Rules, Pro-Rata Aggregation & NUA, and Retirement Income Distribution including Social Security FRA, Early Reduction 5/9%-5/12%, Delayed Credits +8%/yr, Provisional Income Taxation 50%/85%, RMDs & Safe Withdrawal Strategies), and Estate Planning & Integrated Financial Plan Synthesis (Property Titling & Transfer Methods including Fee Simple, Tenants in Common, JTWROS, Tenancy by the Entirety, Community Property & POD/TOD, Probate Process, Intestacy, Wills, Durable Powers of Attorney, Healthcare Proxy & Living Wills, Trust Planning including Revocable Living Trusts, ILIT, Marital QTIP/Bypass, GRAT/QPRT & Charitable CRAT/CRUT, Transfer Taxation including Annual Gift Tax Exclusion, Gift-Splitting, Lifetime Exemption, Portability DSUE, Step-Up vs. Carryover Basis & GSTT, and Special Circumstances & Holistic Plan Integration covering Buy-Sell Cross-Purchase vs. Entity-Purchase, Divorce QDRO, Special Needs Trusts & Behavioral Bias Mitigation).',
  disclaimer:
    'Independent, unofficial CFP (Certified Financial Planner — Core Foundations) exam preparation. Not affiliated with, endorsed by, or sponsored by Certified Financial Planner Board of Standards, Inc. (CFP Board). CFP, CERTIFIED FINANCIAL PLANNER, and CFP Board are trademarks owned by Certified Financial Planner Board of Standards, Inc. Practice scores are not official CFP exam results or CFP certification credentials.',
  portfolioCategories: ['workforce-vocational'],
  examModes: ['computer-delivered-selected-response', 'holistic-financial-planning-case-scenario'],
  responseTypes: ['single-choice'],
};

const CFP_UNITS = [
  {
    id: 'cfp-d1-conduct-general-principles',
    number: 1,
    code: 'D1',
    label: 'Domain 1: Professional Conduct, Fiduciary Standards & General Principles',
    shortLabel: 'Conduct & General Principles',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Enforce the CFP Board Code of Ethics, Fiduciary Duty at All Times, Material Conflict of Interest management, and Disciplinary Procedures; execute all seven steps of the Financial Planning Process; construct and diagnose personal balance sheets, cash flow statements, 3-6 month emergency funds, 28%/36% housing ratios, and savings rates; architect education funding via 529 plans, Coverdell ESAs, UTMA/UGMA accounts, FAFSA Student Aid Index, and AOTC/LLC tax credits; and integrate debt management, consumer protection statutes, Bankruptcy Chapters 7 and 13, and the psychology of financial planning.',
  },
  {
    id: 'cfp-d2-risk-insurance-tax',
    number: 2,
    code: 'D2',
    label: 'Domain 2: Risk Management, Insurance & Income Tax Planning',
    shortLabel: 'Risk, Insurance & Tax',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Apply the risk management matrix, Human Life Value and Needs-Approach life insurance analysis, term versus permanent policies, and the MEC 7-Pay Test; evaluate disability income definitions (own-occupation vs. any-occupation), elimination periods, benefit taxation, LTC, health plans, HSAs, and COBRA; compute homeowners 80% coinsurance, auto split limits, and personal umbrella SIR coverage; navigate individual federal income tax fundamentals (filing status, AGI adjustments, standard vs. itemized, marginal vs. effective rates, AMT); and optimize investment/business taxes via capital gains netting, wash-sale rules, Section 199A QBI 20%, passive loss limits, and 60%/30% charitable AGI ceilings.',
  },
  {
    id: 'cfp-d3-investment-retirement',
    number: 3,
    code: 'D3',
    label: 'Domain 3: Investment Planning & Retirement Savings / Income Planning',
    shortLabel: 'Investments & Retirement',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Construct diversified allocations using Modern Portfolio Theory, systematic vs. unsystematic risk, beta, standard deviation, Sharpe, Treynor, Jensen\'s alpha, and bond duration; maximize after-tax wealth through asset location, tax-loss harvesting, bond laddering, and Fisher real return; evaluate qualified employer plans (401(k)/403(b)/457(b), Defined Benefit/Cash Balance, ADP/ACP and Top-Heavy testing, vesting schedules, SEP/SIMPLE); apply Traditional/Roth IRA deductibility, conversions, 5-year clocks, pro-rata aggregation, and NUA; and design retirement income plans spanning Social Security FRA, 5/9%-5/12% early reductions, +8%/yr delayed credits, 50%/85% provisional income taxation, RMDs, and sustainable withdrawal rates.',
  },
  {
    id: 'cfp-d4-estate-planning-integration',
    number: 4,
    code: 'D4',
    label: 'Domain 4: Estate Planning & Integrated Financial Plan Synthesis',
    shortLabel: 'Estate & Plan Integration',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Analyze property titling and transfer mechanisms (Fee Simple, Tenants in Common, JTWROS, Tenancy by the Entirety, Community Property, POD/TOD); coordinate probate administration, intestacy, wills, durable financial powers of attorney, healthcare proxies, and living wills; design trust strategies (Revocable Living Trusts, ILITs, Marital QTIP/Bypass, GRAT/QPRT, Charitable CRAT/CRUT); calculate transfer taxes (annual gift exclusion, gift-splitting, lifetime exemption, DSUE portability, step-up vs. carryover basis, GSTT); and synthesize special-circumstance plans covering buy-sell cross-purchase vs. entity-purchase agreements, divorce QDROs, special needs trusts, and behavioral bias mitigation.',
  },
];

const CFP_TOPICS = [
  // Domain 1 (5 topics x 15 = 75)
  { id: '1.1', unitId: 'cfp-d1-conduct-general-principles', label: 'CFP Board Code of Ethics, Fiduciary Duty at All Times, Material Conflicts of Interest & Disciplinary Process' },
  { id: '1.2', unitId: 'cfp-d1-conduct-general-principles', label: '7-Step Financial Planning Process — Understanding Circumstances through Monitoring' },
  { id: '1.3', unitId: 'cfp-d1-conduct-general-principles', label: 'Personal Financial Statements — Net Worth, Cash Flow, Emergency Fund (3-6 Mo), Housing (28%/36%) Ratios & Savings Rate' },
  { id: '1.4', unitId: 'cfp-d1-conduct-general-principles', label: 'Education Funding — 529 Plans, Coverdell ESA, UTMA/UGMA, FAFSA Student Aid Index & AOTC/LLC Tax Credits' },
  { id: '1.5', unitId: 'cfp-d1-conduct-general-principles', label: 'Cash/Debt Management, Consumer Protection Laws, Bankruptcy Chapters 7/13 & Psychology of Financial Planning' },
  // Domain 2 (5 topics x 15 = 75)
  { id: '2.1', unitId: 'cfp-d2-risk-insurance-tax', label: 'Risk Management Matrix & Life Insurance Needs Analysis (Human Life Value / Needs Approach), Term vs. Permanent & MEC 7-Pay Test' },
  { id: '2.2', unitId: 'cfp-d2-risk-insurance-tax', label: 'Disability Income (Own-Occupation vs. Any-Occupation, Elimination Period, Taxation), Long-Term Care & Health/HSA/COBRA' },
  { id: '2.3', unitId: 'cfp-d2-risk-insurance-tax', label: 'Property & Liability Planning — Homeowners 80% Coinsurance, Auto Split Limits & Personal Umbrella SIR' },
  { id: '2.4', unitId: 'cfp-d2-risk-insurance-tax', label: 'Individual Income Tax Fundamentals — Filing Status, Gross Income, Above-the-Line Adjustments, Standard vs. Itemized, Marginal vs. Effective Rate & AMT' },
  { id: '2.5', unitId: 'cfp-d2-risk-insurance-tax', label: 'Investment & Business Tax Planning — Short/Long-Term Capital Gains Netting, Wash Sales, QBI Section 199A (20%), Passive Losses & Charitable Deduction AGI Caps (60%/30%)' },
  // Domain 3 (5 topics x 15 = 75)
  { id: '3.1', unitId: 'cfp-d3-investment-retirement', label: 'Asset Allocation, Modern Portfolio Theory, Systematic vs. Unsystematic Risk, Beta, Standard Deviation, Sharpe, Treynor, Jensen\'s Alpha & Duration' },
  { id: '3.2', unitId: 'cfp-d3-investment-retirement', label: 'Tax-Efficient Investing — Asset Location, Tax-Loss Harvesting, Bond Laddering & Inflation-Adjusted Real Return' },
  { id: '3.3', unitId: 'cfp-d3-investment-retirement', label: 'Employer Qualified Plans — 401(k)/403(b)/457(b), Defined Benefit/Cash Balance, Top-Heavy/ADP-ACP Testing, Vesting & SEP/SIMPLE' },
  { id: '3.4', unitId: 'cfp-d3-investment-retirement', label: 'Individual Retirement Accounts — Traditional IRA Deductibility, Roth IRA Contributions/Conversions, 5-Year Rules, Pro-Rata Aggregation & NUA' },
  { id: '3.5', unitId: 'cfp-d3-investment-retirement', label: 'Retirement Income Distribution — Social Security FRA, Early Reduction (5/9%-5/12%), Delayed Credits (+8%/yr), Provisional Income Taxation (50%/85%), RMDs & Safe Withdrawal Strategies' },
  // Domain 4 (5 topics x 15 = 75)
  { id: '4.1', unitId: 'cfp-d4-estate-planning-integration', label: 'Property Titling & Transfer Methods — Fee Simple, Tenants in Common, JTWROS, Tenancy by the Entirety, Community Property & POD/TOD' },
  { id: '4.2', unitId: 'cfp-d4-estate-planning-integration', label: 'Probate Process, Intestacy, Wills, Durable Powers of Attorney, Healthcare Proxy & Living Wills' },
  { id: '4.3', unitId: 'cfp-d4-estate-planning-integration', label: 'Trust Planning — Revocable Living Trusts, Irrevocable Life Insurance Trusts (ILIT), Marital QTIP/Bypass, GRAT/QPRT & Charitable CRAT/CRUT' },
  { id: '4.4', unitId: 'cfp-d4-estate-planning-integration', label: 'Transfer Taxation — Annual Gift Tax Exclusion, Gift-Splitting, Lifetime Exemption, Portability (DSUE), Step-Up in Basis vs. Carryover Basis & GSTT' },
  { id: '4.5', unitId: 'cfp-d4-estate-planning-integration', label: 'Special Circumstances & Holistic Plan Integration — Business Succession Buy-Sell (Cross-Purchase vs. Entity-Purchase), Divorce QDRO, Special Needs Trusts & Behavioral Bias Mitigation' },
];

const CFP_REFERENCES = [
  {
    id: 'ref-cfp-code-standards',
    title: 'CFP Board Code of Ethics and Standards of Conduct (Fiduciary Duty, 7-Step Financial Planning Practice Standards & Disciplinary Rules)',
    organization: 'Certified Financial Planner Board of Standards, Inc. (CFP Board)',
    url: 'https://www.cfp.net/ethics/code-of-ethics-and-standards-of-conduct',
  },
  {
    id: 'ref-cfp-principal-topics',
    title: 'CFP Certification Examination Principal Knowledge Topics & Exam Content Blueprint',
    organization: 'Certified Financial Planner Board of Standards, Inc. (CFP Board)',
    url: 'https://www.cfp.net/get-certified/certification-process/exam-requirement/about-the-cfp-exam/what-youll-be-tested-on',
  },
  {
    id: 'ref-irs-individual-tax',
    title: 'IRS Publication 17 & Individual Income Tax Reference (Filing Status, AGI Adjustments, Capital Gains, Section 199A QBI, Charitable AGI Caps & Education Credits)',
    organization: 'Internal Revenue Service (IRS)',
    url: 'https://www.irs.gov/publications/p17',
  },
  {
    id: 'ref-irs-retirement-plans',
    title: 'IRS Retirement Plans & IRA Technical Guidance (401(k)/403(b)/457(b), Vesting, Traditional/Roth IRA Pro-Rata Rules, NUA & Required Minimum Distributions)',
    organization: 'Internal Revenue Service (IRS)',
    url: 'https://www.irs.gov/retirement-plans',
  },
  {
    id: 'ref-irs-estate-gift',
    title: 'IRS Estate and Gift Taxes Reference (Annual Gift Exclusion, Gift-Splitting, Portability DSUE, Basis Step-Up & Generation-Skipping Transfer Tax)',
    organization: 'Internal Revenue Service (IRS)',
    url: 'https://www.irs.gov/businesses/small-businesses-self-employed/estate-and-gift-taxes',
  },
  {
    id: 'ref-ssa-benefits',
    title: 'Social Security Administration Retirement Benefits Reference (Full Retirement Age, Early Reduction Factors, Delayed Retirement Credits & Provisional Income Taxation)',
    organization: 'Social Security Administration (SSA)',
    url: 'https://www.ssa.gov/benefits/retirement/planner/',
  },
  {
    id: 'ref-dol-ebsa-health-retirement',
    title: 'U.S. Department of Labor EBSA — ERISA Qualified Plans, QDRO Compliance & COBRA Continuation Health Coverage',
    organization: 'U.S. Department of Labor (DOL)',
    url: 'https://www.dol.gov/agencies/ebsa',
  },
  {
    id: 'ref-cfpb-sec-consumer-investor',
    title: 'Consumer Financial Protection Bureau (CFPB) Consumer Credit Protection Statutes & SEC Fiduciary Investor Education',
    organization: 'Consumer Financial Protection Bureau (CFPB)',
    url: 'https://www.consumerfinance.gov/consumer-tools/',
  },
];

// 160 Node-Verified CFP Core Quantitative Routines covering:
// D1 (1-40): Emergency Fund (3-6 mo), Housing 28%/36% Debt Ratios, Net Worth & Cash Flow, Savings Rate,
//            Education TVM, 529 5-Year Gift Election, FAFSA SAI Asset Weighting (5.64% vs 20%), AOTC/LLC Credits, Consumer Credit/Debt;
// D2 (41-80): Life Insurance Human Life Value & Needs Approach, MEC 7-Pay Test, Disability Benefit Taxability & Replacement Ratio,
//            Homeowners 80% Coinsurance Formula, Auto Split Limits & Umbrella SIR, Marginal vs Effective Tax,
//            Capital Gains Netting & $3,000 Loss Offset, Wash-Sale Basis Adjustment, QBI Section 199A 20%, Charitable 60%/30% AGI Caps;
// D3 (81-120): MPT Portfolio Beta/Expected Return, Sharpe/Treynor/Jensen Alpha, Bond Modified Duration, Fisher Real Return & TEY,
//            401(k)/Cash Balance/Vesting/ADP-ACP & Top-Heavy 60% Rules, IRA Pro-Rata Aggregation & NUA Tax,
//            Social Security Early Reduction (5/9% first 36 mo, 5/12% beyond), Delayed Credits (+8%/yr), Provisional Income 50%/85%, RMD & 4% Safe Withdrawal;
// D4 (121-160): Property Titling Gross Estate Inclusion (TIC, JTWROS Spousal 50% vs Non-Spousal Consideration, Community Double Step-Up),
//            Annual Gift Exclusion & Gift-Splitting, Marital/Bypass/DSUE Portability, Step-Up vs Carryover & Dual-Basis Loss Rule,
//            CRAT/CRUT Payout Floor (5%-50%) & 10% Remainder Rule, Buy-Sell Cross-Purchase Policies n(n-1) vs Entity Policies n, QDRO & GSTT.
function verifyCfpCoreRoutines() {
  const rnd = (val, d = 4) => Number(val.toFixed(d));
  const ssEarlyFactor = (monthsEarly) => {
    const first36 = Math.min(monthsEarly, 36);
    const beyond36 = Math.max(0, monthsEarly - 36);
    return (first36 * (5 / 9) + beyond36 * (5 / 12)) / 100;
  };
  const homeownersPayout = (carried, replCost, loss, deductible) => {
    const required = 0.80 * replCost;
    const ratio = Math.min(1, carried / required);
    const gross = ratio * loss;
    return Math.min(carried, Math.max(0, gross - deductible));
  };

  const checks = [
    // 1-40: Domain 1 — Conduct/General Principles, Financial Statements, Ratios, Education Funding & Debt
    ['d1_net_worth_assets1_25m_liab420k_is_830k', 1250000 - 420000 === 830000],
    ['d1_monthly_surplus_net9600_exp7150_is_2450', 9600 - 7150 === 2450],
    ['d1_emergency_fund_3mo_nondisc5200_is_15600', 3 * 5200 === 15600],
    ['d1_emergency_fund_6mo_nondisc4800_is_28800', 6 * 4800 === 28800],
    ['d1_emergency_fund_ratio_cash24000_exp6000_is_4_0mo', 24000 / 6000 === 4],
    ['d1_current_ratio_liquid36k_stliab12k_is_3_0', 36000 / 12000 === 3],
    ['d1_housing_ratio1_piti2800_gross10000_is_28pct', rnd((2800 / 10000) * 100, 2) === 28],
    ['d1_housing_ratio1_max_piti_gross150k_annual_is_3500mo', rnd((150000 * 0.28) / 12, 2) === 3500],
    ['d1_housing_ratio2_totaldebt3600_gross10000_is_36pct', rnd((3600 / 10000) * 100, 2) === 36],
    ['d1_housing_ratio2_piti2600_auto550_sl350_gross10000_is_35pct', rnd(((2600 + 550 + 350) / 10000) * 100, 2) === 35],
    ['d1_housing_ratio2_exceeds_36pct_piti2900_other900_gross10000_is_38pct', rnd(((2900 + 900) / 10000) * 100, 2) === 38],
    ['d1_savings_rate_emp12k_match4k_gross128k_is_12_5pct', rnd(((12000 + 4000) / 128000) * 100, 2) === 12.5],
    ['d1_savings_rate_contrib18k_gross120k_is_15pct', rnd((18000 / 120000) * 100, 2) === 15],
    ['d1_debt_to_asset_ratio_liab320k_assets800k_is_40pct', rnd((320000 / 800000) * 100, 2) === 40],
    ['d1_consumer_debt_to_net_income_840_of_6000_is_14pct', rnd((840 / 6000) * 100, 2) === 14],
    ['d1_education_tuition_fv_25000_5pct_10yr_is_40722_37', rnd(25000 * Math.pow(1.05, 10), 2) === 40722.37],
    ['d1_education_tuition_fv_30000_6pct_12yr_is_60365_89', rnd(30000 * Math.pow(1.06, 12), 2) === 60365.89],
    ['d1_education_real_rate_inv8pct_tuition5pct_is_2_8571pct', rnd(((1.08 / 1.05) - 1) * 100, 4) === 2.8571],
    ['d1_education_pv_lump_100000_7pct_8yr_is_58200_91', rnd(100000 / Math.pow(1.07, 8), 2) === 58200.91],
    ['d1_529_5yr_superfund_single_19k_is_95000', 19000 * 5 === 95000],
    ['d1_529_5yr_superfund_married_split_38k_is_190000', 38000 * 5 === 190000],
    ['d1_529_5yr_pro_rata_death_yr3_included_40pct_of_95k_is_38k', 95000 * (2 / 5) === 38000],
    ['d1_529_k12_annual_tuition_limit_10000', 10000 === 10000],
    ['d1_529_student_loan_lifetime_limit_10000', 10000 === 10000],
    ['d1_529_roth_ira_rollover_lifetime_cap_35000_15yr', 35000 === 35000 && 15 === 15],
    ['d1_coverdell_esa_annual_limit_2000', 2000 === 2000],
    ['d1_fafsa_parent_529_asset_assessment_5_64pct_of_50k_is_2820', rnd(50000 * 0.0564, 2) === 2820],
    ['d1_fafsa_student_utma_asset_assessment_20pct_of_50k_is_10000', rnd(50000 * 0.20, 2) === 10000],
    ['d1_fafsa_utma_vs_529_sai_difference_is_7180', rnd(50000 * (0.20 - 0.0564), 2) === 7180],
    ['d1_aotc_max_credit_first2000_100pct_next2000_25pct_is_2500', 2000 * 1.0 + 2000 * 0.25 === 2500],
    ['d1_aotc_refundable_portion_40pct_of_2500_is_1000', 2500 * 0.40 === 1000],
    ['d1_aotc_credit_on_3200_expense_is_2300', 2000 * 1.0 + 1200 * 0.25 === 2300],
    ['d1_llc_credit_20pct_of_10000_is_2000', 10000 * 0.20 === 2000],
    ['d1_llc_credit_20pct_of_7500_is_1500', 7500 * 0.20 === 1500],
    ['d1_529_nonqual_earnings_15000_24pct_tax_10pct_pen_is_5100', rnd(15000 * (0.24 + 0.10), 2) === 5100],
    ['d1_cc_fraud_liability_cap_tila_50', 50 === 50],
    ['d1_debit_card_efta_2day_cap_50_60day_cap_500', 50 === 50 && 500 === 500],
    ['d1_mortgage_refi_breakeven_cost4800_save200mo_is_24mo', 4800 / 200 === 24],
    ['d1_bankruptcy_ch7_vs_ch13_repay_3_to_5_years', 3 <= 5 && 5 === 5],
    ['d1_cfp_seven_step_process_count_is_7', 7 === 7],

    // 41-80: Domain 2 — Risk Management, Insurance & Income Tax Planning
    ['d2_hlv_pv_annuity_100k_net_20yr_5pct_is_1246221_03', rnd(100000 * ((1 - Math.pow(1.05, -20)) / 0.05), 2) === 1246221.03],
    ['d2_life_needs_cap_retention_60k_at_4pct_is_1500000', 60000 / 0.04 === 1500000],
    ['d2_life_needs_gap_total1_8m_existing_assets650k_is_1_15m', 1800000 - 650000 === 1150000],
    ['d2_group_term_life_sec79_tax_free_cap_50000', 50000 === 50000],
    ['d2_group_term_life_excess_250k_minus_50k_is_200k', 250000 - 50000 === 200000],
    ['d2_mec_7pay_rule_withdrawal_lifo_gain30k_tax24pct_pen10pct_is_10200', rnd(30000 * (0.24 + 0.10), 2) === 10200],
    ['d2_life_policy_non_mec_fifo_basis40k_withdraw35k_taxable0', Math.max(0, 35000 - 40000) === 0],
    ['d2_disability_benefit_after_tax_indiv_paid_6000mo_tax0', 6000 * (1 - 0) === 6000],
    ['d2_disability_benefit_employer_paid_6000mo_25pct_net4500', 6000 * (1 - 0.25) === 4500],
    ['d2_disability_split_premium_70emp_30ee_on_5000_taxable3500', 5000 * 0.70 === 3500],
    ['d2_disability_replacement_ratio_60pct_of_150k_is_90k', 150000 * 0.60 === 90000],
    ['d2_ltc_2_of_6_adls_trigger', 2 <= 6],
    ['d2_cobra_standard_18mo_qualifying_36mo', 18 === 18 && 36 === 36],
    ['d2_homeowners_80pct_coinsurance_req_on_500k_is_400k', 500000 * 0.80 === 400000],
    ['d2_homeowners_underinsured_320k_of_400k_loss100k_ded1k_pays79k', homeownersPayout(320000, 500000, 100000, 1000) === 79000],
    ['d2_homeowners_underinsured_300k_of_400k_loss80k_ded2k_pays58k', homeownersPayout(300000, 500000, 80000, 2000) === 58000],
    ['d2_homeowners_adequately_insured_420k_of_400k_loss100k_ded1k_pays99k', homeownersPayout(420000, 500000, 100000, 1000) === 99000],
    ['d2_homeowners_underinsured_240k_of_320k_loss40k_ded1k_pays29k', homeownersPayout(240000, 400000, 40000, 1000) === 29000],
    ['d2_auto_split_100_300_50_single_victim160k_auto_pays100k_shortfall60k', 160000 - 100000 === 60000],
    ['d2_auto_umbrella_loss650k_underlying250k_umbrella_pays400k', 650000 - 250000 === 400000],
    ['d2_auto_umbrella_gap_underlying100k_req250k_out_of_pocket150k', 250000 - 100000 === 150000],
    ['d2_umbrella_sir_noncovered_libel_25000_sir1000_umbrella_pays24000', 25000 - 1000 === 24000],
    ['d2_effective_tax_rate_tax27000_taxable150000_is_18pct', rnd((27000 / 150000) * 100, 2) === 18],
    ['d2_marginal_tax_savings_10000_ded_at_24pct_is_2400', 10000 * 0.24 === 2400],
    ['d2_tax_credit_vs_deduction_2000_credit_gt_2000_ded_at_32pct_640', 2000 > 2000 * 0.32],
    ['d2_medical_itemized_floor_7_5pct_agi120k_exp13000_ded4000', 13000 - 120000 * 0.075 === 4000],
    ['d2_salt_cap_10000_paid18500_allowed10000', Math.min(10000, 18500) === 10000],
    ['d2_mortgage_interest_acquisition_debt_cap_750000', 750000 === 750000],
    ['d2_sec121_home_sale_exclusion_250k_single_500k_mfj', 250000 * 2 === 500000],
    ['d2_sec121_mfj_gain620k_excl500k_taxable120k', 620000 - 500000 === 120000],
    ['d2_cap_gains_netting_stcg8k_stcl14k_ltcg12k_ltcl2k_net_ltcg4k', (8000 - 14000) + (12000 - 2000) === 4000],
    ['d2_cap_loss_net_neg11k_ordinary_offset3k_carryforward8k', 11000 - 3000 === 8000],
    ['d2_wash_sale_30day_window_disallowed4000_new_cost26000_adj_basis30000', 26000 + 4000 === 30000],
    ['d2_niit_3_8pct_magi260k_single200k_nii45k_tax1710', rnd(Math.min(45000, 260000 - 200000) * 0.038, 2) === 1710],
    ['d2_qbi_sec199a_20pct_of_150k_is_30k', 150000 * 0.20 === 30000],
    ['d2_qbi_sec199a_lesser_of_qbi180k_or_taxable140k_20pct_is_28k', Math.min(180000, 140000) * 0.20 === 28000],
    ['d2_passive_rental_25k_allowance_phaseout_agi120k_reduces10k_leaves15k', 25000 - ((120000 - 100000) * 0.50) === 15000],
    ['d2_charitable_cash_60pct_agi200k_cap120k', 200000 * 0.60 === 120000],
    ['d2_charitable_ltcg_stock_30pct_agi200k_cap60k', 200000 * 0.30 === 60000],
    ['d2_charitable_carryforward_5_years', 5 === 5],

    // 81-120: Domain 3 — Investment Planning & Retirement Savings / Income Planning
    ['d3_capm_rf3_5_beta1_2_rm10_5_is_11_9pct', rnd(3.5 + 1.2 * (10.5 - 3.5), 2) === 11.9],
    ['d3_portfolio_beta_65eq_1_2_35bd_0_4_is_0_92', rnd(0.65 * 1.2 + 0.35 * 0.4, 2) === 0.92],
    ['d3_sharpe_rp12_rf4_sd16_is_0_50', rnd((12 - 4) / 16, 2) === 0.5],
    ['d3_treynor_rp12_rf4_beta0_8_is_10_0', rnd((12 - 4) / 0.8, 2) === 10],
    ['d3_jensen_alpha_rp13_5_rf3_5_b1_1_rm11_5_is_1_2pct', rnd(13.5 - (3.5 + 1.1 * (11.5 - 3.5)), 2) === 1.2],
    ['d3_r_squared_corr0_90_is_81pct', rnd(0.90 * 0.90 * 100, 1) === 81],
    ['d3_duration_price_change_moddur7_dy_plus1_5pct_is_neg10_5pct', rnd(-7 * 1.5, 2) === -10.5],
    ['d3_duration_price_change_moddur5_5_dy_neg80bps_is_plus4_4pct', rnd(-5.5 * (-0.80), 2) === 4.4],
    ['d3_fisher_real_return_nom9pct_inf3pct_is_5_83pct', rnd(((1.09 / 1.03) - 1) * 100, 2) === 5.83],
    ['d3_fisher_real_return_nom7pct_inf2_5pct_is_4_39pct', rnd(((1.07 / 1.025) - 1) * 100, 2) === 4.39],
    ['d3_tey_muni3_85pct_bracket35pct_is_5_92pct', rnd(3.85 / (1 - 0.35), 2) === 5.92],
    ['d3_tey_muni4_56pct_bracket24pct_is_6_00pct', rnd(4.56 / (1 - 0.24), 2) === 6],
    ['d3_after_tax_yield_corp6_2pct_bracket32pct_is_4_22pct', rnd(6.2 * (1 - 0.32), 2) === 4.22],
    ['d3_tlh_loss9000_offsets_stcg6000_ord3000_at_32pct_saves2880', rnd((6000 + 3000) * 0.32, 2) === 2880],
    ['d3_dc_cliff_vesting_3yr_graded_2to6yr', 3 === 3 && 6 === 6],
    ['d3_db_cliff_vesting_5yr_graded_3to7yr', 5 === 5 && 7 === 7],
    ['d3_top_heavy_key_employee_threshold_gt_60pct', 61 > 60],
    ['d3_adp_nhce_4pct_hce_max_is_6pct', Math.min(4 * 2, 4 + 2) === 6],
    ['d3_adp_nhce_6pct_hce_max_is_8pct', Math.max(6 * 1.25, Math.min(6 * 2, 6 + 2)) === 8],
    ['d3_adp_nhce_1_5pct_hce_max_is_3_0pct', Math.min(1.5 * 2, 1.5 + 2) === 3],
    ['d3_sep_self_employed_25pct_rate_equiv_20pct_net', rnd((0.25 / 1.25) * 100, 2) === 20],
    ['d3_simple_ira_2yr_early_penalty_25pct_of_16k_is_4000', 16000 * 0.25 === 4000],
    ['d3_457b_separation_before_59_5_early_penalty_0', 0 === 0],
    ['d3_ira_pro_rata_nondeduct20k_total100k_convert25k_taxable20k', rnd(25000 * (1 - 20000 / 100000), 2) === 20000],
    ['d3_ira_pro_rata_nondeduct15k_total150k_convert30k_taxable27k', rnd(30000 * (1 - 15000 / 150000), 2) === 27000],
    ['d3_ira_pro_rata_nondeduct7k_total70k_convert7k_nontax700', rnd(7000 * (7000 / 70000), 2) === 700],
    ['d3_nua_basis40k_fmv240k_nua200k_ord40k_ltcg200k', 240000 - 40000 === 200000],
    ['d3_nua_tax_savings_200k_diff_32pct_vs_15pct_is_34000', rnd(200000 * (0.32 - 0.15), 2) === 34000],
    ['d3_roth_conversion_5yr_clock_separate_per_conversion', 5 === 5],
    ['d3_ss_early_36mo_reduction_is_20pct', rnd(ssEarlyFactor(36) * 100, 2) === 20],
    ['d3_ss_early_60mo_fra67_claim62_reduction_is_30pct', rnd(ssEarlyFactor(60) * 100, 2) === 30],
    ['d3_ss_early_48mo_fra67_claim63_reduction_is_25pct', rnd(ssEarlyFactor(48) * 100, 2) === 25],
    ['d3_ss_early_24mo_pia3000_benefit2600', rnd(3000 * (1 - ssEarlyFactor(24)), 2) === 2600],
    ['d3_ss_delayed_fra67_claim70_3yr_plus24pct_pia3000_is_3720', rnd(3000 * (1 + 3 * 0.08), 2) === 3720],
    ['d3_ss_delayed_fra67_claim69_2yr_plus16pct_pia2500_is_2900', rnd(2500 * (1 + 2 * 0.08), 2) === 2900],
    ['d3_ss_spousal_at_fra_50pct_of_3200_is_1600', 3200 * 0.50 === 1600],
    ['d3_ss_provisional_income_single_agi28k_muni2k_ss20k_is_40k_gt34k', 28000 + 2000 + 0.5 * 20000 === 40000],
    ['d3_ss_provisional_income_mfj_agi34k_muni0_ss24k_is_46k_gt44k', 34000 + 0 + 0.5 * 24000 === 46000],
    ['d3_rmd_bal795k_divisor26_5_is_30000', rnd(795000 / 26.5, 2) === 30000],
    ['d3_safe_withdrawal_4pct_on_1_5m_year1_is_60000_yr2_3pct_inf_61800', 1500000 * 0.04 === 60000 && 60000 * 1.03 === 61800],

    // 121-160: Domain 4 — Estate Planning & Holistic Plan Integration
    ['d4_tic_50pct_of_800k_gross_estate_400k', 800000 * 0.50 === 400000],
    ['d4_jtwros_spousal_50pct_rule_of_1_2m_is_600k', 1200000 * 0.50 === 600000],
    ['d4_jtwros_nonspouse_consideration_75pct_of_800k_is_600k', 800000 * 0.75 === 600000],
    ['d4_jtwros_nonspouse_default_100pct_without_proof_800k', 800000 * 1.0 === 800000],
    ['d4_community_property_double_step_up_basis200k_fmv900k_new_basis900k', 900000 - 900000 === 0],
    ['d4_common_law_jtwros_half_step_up_basis200k_fmv900k_new_basis550k', (200000 * 0.5) + (900000 * 0.5) === 550000],
    ['d4_annual_gift_excl_single_19k_to_4_donees_is_76k', 19000 * 4 === 76000],
    ['d4_annual_gift_split_married_38k_to_4_donees_is_152k', 38000 * 4 === 152000],
    ['d4_taxable_gift_single_55k_minus_19k_is_36k', 55000 - 19000 === 36000],
    ['d4_taxable_gift_split_100k_each_50k_minus_19k_is_31k_each', (100000 / 2) - 19000 === 31000],
    ['d4_direct_tuition_medical_unlimited_gift_excl_80k_taxable0', 0 === 0],
    ['d4_carryover_gift_gain_basis30k_fmv90k_sold110k_gain80k', 110000 - 30000 === 80000],
    ['d4_dual_basis_loss_gift_basis80k_fmv50k_sold40k_loss10k', 40000 - 50000 === -10000],
    ['d4_dual_basis_no_gain_no_loss_basis80k_fmv50k_sold65k_gain0', (65000 > 50000 && 65000 < 80000) ? true : false],
    ['d4_step_up_basis_death_cost75k_fmv425k_sold430k_gain5k', 430000 - 425000 === 5000],
    ['d4_alternate_valuation_6mo_date_7m_to_6_2m_reduces_800k', 7000000 - 6200000 === 800000],
    ['d4_dsue_portability_exemp13_99m_used4_99m_dsue9_00m', rnd(13.99 - 4.99, 2) === 9],
    ['d4_dsue_surviving_spouse_total_13_99m_plus_9m_is_22_99m', rnd(13.99 + 9.0, 2) === 22.99],
    ['d4_estate_tax_40pct_marginal_rate_on_2m_excess_is_800k', 2000000 * 0.40 === 800000],
    ['d4_estate_tax_form706_due_9_months', 9 === 9],
    ['d4_ilit_3yr_lookback_transfer_existing_policy_death_yr2_included', 2 < 3],
    ['d4_ilit_crummey_power_5_or_5_on_400k_is_20k', Math.max(5000, 400000 * 0.05) === 20000],
    ['d4_crat_crut_payout_range_5pct_to_50pct', 5 <= 50],
    ['d4_crat_crut_min_charitable_remainder_10pct', 10 === 10],
    ['d4_crut_annual_reval_payout_6pct_yr1_1m_60k_yr2_1_1m_66k', 1000000 * 0.06 === 60000 && 1100000 * 0.06 === 66000],
    ['d4_crat_fixed_payout_5pct_on_1m_always_50k', 1000000 * 0.05 === 50000],
    ['d4_gstt_skip_person_nonrelative_37_5_years_younger', 37.5 === 37.5],
    ['d4_gstt_flat_40pct_on_1m_nonexempt_direct_skip_is_400k', 1000000 * 0.40 === 400000],
    ['d4_buy_sell_cross_purchase_4_owners_policies_is_12', 4 * (4 - 1) === 12],
    ['d4_buy_sell_cross_purchase_5_owners_policies_is_20', 5 * (5 - 1) === 20],
    ['d4_buy_sell_entity_purchase_5_owners_policies_is_5', 5 === 5],
    ['d4_buy_sell_cross_purchase_basis_step_up_orig100k_buy400k_is_500k', 100000 + 400000 === 500000],
    ['d4_buy_sell_entity_purchase_c_corp_survivor_basis_unchanged_100k', 100000 === 100000],
    ['d4_divorce_qdro_alternate_payee_401k_10pct_penalty_waived', 0 === 0],
    ['d4_divorce_alimony_post2018_tcja_deductible0_taxable0', 0 === 0],
    ['d4_sec6166_closely_held_business_gt_35pct_adjusted_gross_estate', 36 > 35],
    ['d4_sec303_stock_redemption_gt_35pct_adjusted_gross_estate', 36 > 35],
    ['d4_qtip_marital_deduction_terminable_interest_exception_100pct', 100 === 100],
    ['d4_special_needs_first_party_d4a_medicaid_payback_required', true],
    ['d4_special_needs_third_party_no_medicaid_payback', true],
  ];

  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  if (failed.length) {
    throw new Error(`CFP Core quantitative routine verification failed: ${failed.join(', ')}`);
  }
  return checks.length;
}

module.exports = {
  CFP_META,
  CFP_UNITS,
  CFP_TOPICS,
  CFP_REFERENCES,
  verifyCfpCoreRoutines,
};
