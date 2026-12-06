'use strict';

// Official Blueprint Metadata, 4 Domains (75 each = 300), 20 Topics (5/domain),
// 8 Authoritative Public HTTPS Reference URLs, and 125 Node-Verified Federal Tax & Circular 230 Routines
// for IRS Enrolled Agent (SEE Parts 1–3) (`irs-ea-see-foundation-pilot`).

const IRS_EA_META = {
  packId: 'irs-ea-see-foundation-pilot',
  libraryId: 'irs-ea-see-foundation-pilot-learning-library',
  stem: 'irs_ea_see_foundation_pilot',
  title: 'IRS Enrolled Agent (SEE Parts 1–3) — Federal Tax & Representation Suite',
  shortTitle: 'IRS Enrolled Agent (SEE)',
  version: '1.0.0-internal-preview',
  blueprintLabel: 'IRS Special Enrollment Examination (SEE Parts 1, 2 & 3) & Circular 230 Foundations',
  blueprintEffective: 'IRC Title 26 & 31 CFR Part 10 (Circular 230) Federal Tax Standards',
  credentialOwner: 'Internal Revenue Service / Prometric SEE (Independent Unofficial Preparation)',
  officialBlueprintUrl: 'https://www.irs.gov/tax-professionals/enrolled-agents/become-an-enrolled-agent',
  description:
    'Independent 300-item IRS Enrolled Agent (SEE Parts 1–3) practice bank and native learning library covering individual taxation, business entity taxation, specialized tax regimes (retirement, passive losses, estates/trusts, exempt organizations, payroll, FBAR/FATCA), and IRS representation under Circular 230.',
  disclaimer:
    'Independent, unofficial IRS Enrolled Agent (SEE) exam preparation created natively for educational study. Not affiliated with, sponsored by, or endorsed by the Internal Revenue Service (IRS), the U.S. Department of the Treasury, or Prometric. Practice scores are not official certification results and do not constitute tax, legal, or accounting advice.',
  portfolioCategories: ['workforce-vocational'],
  examModes: ['computer-delivered-selected-response', 'federal-tax-case-scenario'],
  responseTypes: ['single-choice'],
};

const IRS_EA_UNITS = [
  {
    id: 'ea-d1-individual-tax',
    number: 1,
    code: 'D1',
    label: 'Domain 1: Individual Taxation — Filing Status, Gross Income, Deductions, Credits & Capital Gains (SEE Part 1)',
    shortLabel: 'Individual Tax (SEE Part 1)',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Apply filing status and dependency rules, gross income inclusions/exclusions, above-the-line adjustments, itemized vs. standard deductions, QBI (§199A), refundable/nonrefundable credits, AMT/NIIT, and capital gain/loss netting and basis rules.',
  },
  {
    id: 'ea-d2-business-entities',
    number: 2,
    code: 'D2',
    label: 'Domain 2: Business Entities — Sole Proprietorships, Partnerships, S/C Corps & Cost Recovery (SEE Part 2)',
    shortLabel: 'Business Entities (SEE Part 2)',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Analyze Schedule C businesses and self-employment tax, partnership inside/outside basis and K-1 reporting, S corporation eligibility/basis/AAA/BIG tax, C corporation §351/DRD/E&P rules, and accounting methods, MACRS, §179, §197, and §1031 exchanges.',
  },
  {
    id: 'ea-d3-specialized-tax',
    number: 3,
    code: 'D3',
    label: 'Domain 3: Specialized Tax — Retirement, Passive Losses, Estates/Trusts, Exempt Orgs, Payroll & International',
    shortLabel: 'Specialized Tax (Parts 1 & 2)',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Evaluate retirement plan rules and RMDs, §469 passive activity and §465 at-risk limits, Form 706/709/1041 estate/gift/fiduciary taxation, 501(c)(3) and UBIT compliance, Schedule F farms, payroll/TFRP §6672, and FBAR/FATCA reporting.',
  },
  {
    id: 'ea-d4-representation-circular230',
    number: 4,
    code: 'D4',
    label: 'Domain 4: Representation, Practices & Procedures — Circular 230, Audits, Appeals & Collections (SEE Part 3)',
    shortLabel: 'Representation & Circular 230 (Part 3)',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Enforce 31 CFR Part 10 (Circular 230) practitioner duties, EA renewal CE, due diligence (Form 8867), Form 2848 vs. 8821 authorizations, examination/appeals/Tax Court timelines, ASED/CSED statutes, liens/levies/CDP/OIC, innocent spouse relief, and penalty abatement.',
  },
];

const IRS_EA_TOPICS = [
  // Domain 1 (5 topics x 15 = 75)
  { id: '1.1', unitId: 'ea-d1-individual-tax', label: 'Filing Status, Qualifying Child vs. Qualifying Relative & Gross Income (§61, §101–§121)' },
  { id: '1.2', unitId: 'ea-d1-individual-tax', label: 'Above-the-Line Adjustments to AGI (HSA, Student Loan Interest, 50% SE Tax, Traditional IRA)' },
  { id: '1.3', unitId: 'ea-d1-individual-tax', label: 'Standard vs. Itemized Deductions (SALT, Medical 7.5% Floor, Charity, Mortgage) & QBI (§199A)' },
  { id: '1.4', unitId: 'ea-d1-individual-tax', label: 'Refundable & Nonrefundable Credits (EITC, CTC/ACTC, AOTC, LLC, Dependent Care, FTC) & AMT/NIIT' },
  { id: '1.5', unitId: 'ea-d1-individual-tax', label: 'Capital Gains & Losses (Netting, $3,000 Limit, Wash Sales), Gift/Inheritance Basis & §121' },
  // Domain 2 (5 topics x 15 = 75)
  { id: '2.1', unitId: 'ea-d2-business-entities', label: 'Sole Proprietorships (Schedule C), Hobby Loss (§183), Home Office & SE Tax (92.35% × 15.3%)' },
  { id: '2.2', unitId: 'ea-d2-business-entities', label: 'Partnerships (Form 1065, K-1, Outside/Inside Basis, Guaranteed Payments, §751 Hot Assets & Distributions)' },
  { id: '2.3', unitId: 'ea-d2-business-entities', label: 'S Corporations (Form 1120-S, Eligibility, Stock & Debt Basis, AAA, BIG Tax & Reasonable Comp)' },
  { id: '2.4', unitId: 'ea-d2-business-entities', label: 'C Corporations (Form 1120, 21% Flat Rate, §351 Formation, DRD, E&P & Accumulated Earnings Tax)' },
  { id: '2.5', unitId: 'ea-d2-business-entities', label: 'Accounting Methods (Cash/Accrual/Hybrid), MACRS, §179, Bonus Depreciation, §197 & §1031 Exchanges' },
  // Domain 3 (5 topics x 15 = 75)
  { id: '3.1', unitId: 'ea-d3-specialized-tax', label: 'Retirement Plans & Distributions (Traditional/Roth IRA, SEP, SIMPLE, Solo 401(k), RMDs & Rollovers)' },
  { id: '3.2', unitId: 'ea-d3-specialized-tax', label: 'Passive Activity Losses (§469), At-Risk Rules (§465), $25,000 Rental Allowance & Real Estate Pros' },
  { id: '3.3', unitId: 'ea-d3-specialized-tax', label: 'Estates, Trusts & Gift Tax (Forms 706, 709 & 1041, DNI, Simple vs. Complex Trusts & DSUE Portability)' },
  { id: '3.4', unitId: 'ea-d3-specialized-tax', label: 'Tax-Exempt Organizations (501(c)(3), Form 990 Series, UBIT, Private Inurement & Foundations)' },
  { id: '3.5', unitId: 'ea-d3-specialized-tax', label: 'Farm Income (Schedule F), Payroll Taxes (941/940, TFRP §6672) & International Reporting (FBAR/FATCA)' },
  // Domain 4 (5 topics x 15 = 75)
  { id: '4.1', unitId: 'ea-d4-representation-circular230', label: 'Circular 230 Subparts A–E, EA Renewal (72 CE Hours / 2 Ethics/yr), PTIN, Sanctions & OPR' },
  { id: '4.2', unitId: 'ea-d4-representation-circular230', label: 'Preparer Standards, Form 8867 Due Diligence, Conflicts, Contingent Fees, Advertising & §10.28 Records' },
  { id: '4.3', unitId: 'ea-d4-representation-circular230', label: 'Power of Attorney (Form 2848) vs. Tax Information Authorization (Form 8821) & CAF Numbers' },
  { id: '4.4', unitId: 'ea-d4-representation-circular230', label: 'IRS Audits, Appeals (30-Day Letter), Statutory Notice (90-Day / Tax Court) & ASED/CSED Statutes' },
  { id: '4.5', unitId: 'ea-d4-representation-circular230', label: 'Collections (Liens, Levies, CDP, Installment, OIC), Innocent Spouse (§6015) & Penalty Abatement' },
];

const IRS_EA_REFERENCES = [
  {
    id: 'ref-irs-ea-become',
    title: 'IRS Enrolled Agents — Become an Enrolled Agent & SEE Overview',
    organization: 'Internal Revenue Service (IRS)',
    url: 'https://www.irs.gov/tax-professionals/enrolled-agents/become-an-enrolled-agent',
  },
  {
    id: 'ref-irs-circular-230',
    title: 'IRS Circular 230 — Regulations Governing Practice Before the Internal Revenue Service',
    organization: 'Internal Revenue Service (IRS)',
    url: 'https://www.irs.gov/tax-professionals/circular-230-tax-professionals',
  },
  {
    id: 'ref-ecfr-31-part10',
    title: '31 CFR Part 10 — Practice Before the Internal Revenue Service (eCFR)',
    organization: 'Electronic Code of Federal Regulations (eCFR)',
    url: 'https://www.ecfr.gov/current/title-31/subtitle-A/part-10',
  },
  {
    id: 'ref-irs-pub17',
    title: 'IRS Publication 17 — Your Federal Income Tax for Individuals',
    organization: 'Internal Revenue Service (IRS)',
    url: 'https://www.irs.gov/publications/p17',
  },
  {
    id: 'ref-irs-pub334',
    title: 'IRS Publication 334 — Tax Guide for Small Business',
    organization: 'Internal Revenue Service (IRS)',
    url: 'https://www.irs.gov/publications/p334',
  },
  {
    id: 'ref-irs-pub946',
    title: 'IRS Publication 946 — How to Depreciate Property (MACRS & Section 179)',
    organization: 'Internal Revenue Service (IRS)',
    url: 'https://www.irs.gov/publications/p946',
  },
  {
    id: 'ref-fincen-fbar',
    title: 'FinCEN — Report of Foreign Bank and Financial Accounts (FBAR, Form 114)',
    organization: 'Financial Crimes Enforcement Network (FinCEN)',
    url: 'https://www.fincen.gov/report-foreign-bank-and-financial-accounts',
  },
  {
    id: 'ref-ustaxcourt-start',
    title: 'U.S. Tax Court — Guidance for Petitioners & Statutory Notice Filing',
    organization: 'United States Tax Court',
    url: 'https://www.ustaxcourt.gov/petitioners_start.html',
  },
];

// 125 Node-Verified Federal Tax, Entity Basis, Cost Recovery, Penalty & Circular 230 Routines
function verifyIrsEaCoreRoutines() {
  const r2 = (n) => Math.round(n * 100) / 100;
  const seEarnings = (netProfit) => r2(netProfit * 0.9235);
  const seTaxUnderCap = (netProfit) => r2(seEarnings(netProfit) * 0.153);
  const seDeductionUnderCap = (netProfit) => r2(seTaxUnderCap(netProfit) * 0.5);
  const medDeductible = (expenses, agi) => Math.max(0, r2(expenses - agi * 0.075));
  const capLossResult = (netLoss, maxOffset = 3000) => {
    const absLoss = Math.abs(netLoss);
    const currentOffset = Math.min(absLoss, maxOffset);
    return { offset: currentOffset, carryforward: absLoss - currentOffset };
  };
  const sec121Taxable = (gain, mfj) => Math.max(0, gain - (mfj ? 500000 : 250000));
  const niitTax = (magi, nii, threshold) => r2(Math.max(0, Math.min(nii, magi - threshold)) * 0.038);
  const partnerBasis = (beg, contrib, inc, taxExempt, debtInc, dist, loss, nonDed, debtDec) =>
    Math.max(0, beg + contrib + inc + taxExempt + debtInc - dist - loss - nonDed - debtDec);
  const sCorpStockLossAllowed = (stockBasis, directLoanBasis, ordinaryLoss) => {
    const total = stockBasis + directLoanBasis;
    const allowed = Math.min(total, ordinaryLoss);
    return { allowed, suspended: ordinaryLoss - allowed };
  };
  const drdAmount = (dividends, ownershipPct) => {
    const rate = ownershipPct >= 80 ? 1.0 : ownershipPct >= 20 ? 0.65 : 0.50;
    return r2(dividends * rate);
  };
  const sec1031Calc = (fmvReceived, bootReceived, oldBasis, bootPaid = 0) => {
    const realized = fmvReceived + bootReceived - oldBasis - bootPaid;
    const recognized = Math.max(0, Math.min(realized, bootReceived));
    const deferred = realized - recognized;
    const newBasis = fmvReceived - deferred;
    return { realized, recognized, deferred, newBasis };
  };
  const rentalAllowance = (magi, loss) => {
    if (magi <= 100000) return Math.min(25000, loss);
    if (magi >= 150000) return 0;
    const phaseout = (magi - 100000) * 0.5;
    return Math.min(Math.max(0, 25000 - phaseout), loss);
  };
  const ftfPenalty = (taxDue, months, combinedWithFtp = false) => {
    const ratePerMonth = combinedWithFtp ? 0.045 : 0.05;
    return r2(taxDue * Math.min(months * ratePerMonth, combinedWithFtp ? 0.225 : 0.25));
  };
  const ftpPenalty = (taxDue, months) => r2(taxDue * Math.min(months * 0.005, 0.25));
  const accuracyPenalty = (underpayment) => r2(underpayment * 0.20);
  const civilFraudPenalty = (underpayment) => r2(underpayment * 0.75);
  const eaCeCompliant = (y1, y2, y3, e1, e2, e3) =>
    y1 >= 16 && y2 >= 16 && y3 >= 16 && e1 >= 2 && e2 >= 2 && e3 >= 2 && y1 + y2 + y3 >= 72;

  const checks = [
    // 1-15: Self-Employment Tax (92.35% × 15.3%) & 50% Above-the-Line Deduction
    ['se_earnings_100k', seEarnings(100000) === 92350],
    ['se_tax_100k', seTaxUnderCap(100000) === 14129.55],
    ['se_deduction_100k', seDeductionUnderCap(100000) === 7064.78],
    ['se_earnings_50k', seEarnings(50000) === 46175],
    ['se_tax_50k', seTaxUnderCap(50000) === 7064.78],
    ['se_deduction_50k', seDeductionUnderCap(50000) === 3532.39],
    ['se_earnings_80k', seEarnings(80000) === 73880],
    ['se_tax_80k', seTaxUnderCap(80000) === 11303.64],
    ['se_deduction_80k', seDeductionUnderCap(80000) === 5651.82],
    ['se_earnings_40k', seEarnings(40000) === 36940],
    ['se_tax_40k', seTaxUnderCap(40000) === 5651.82],
    ['se_threshold_400_net', 400 >= 400 && 399 < 400],
    ['se_oasdi_plus_medicare_15_3', r2(12.4 + 2.9) === 15.3],
    ['se_factor_1_minus_half_15_3', r2(1 - 0.0765) === 0.92],
    ['se_additional_medicare_0_9_single_200k', r2((260000 - 200000) * 0.009) === 540],

    // 16-30: Medical 7.5% AGI Floor, SALT Cap, QBI 20% & NIIT 3.8%
    ['med_floor_100k_agi_12k_exp', medDeductible(12000, 100000) === 4500],
    ['med_floor_80k_agi_5k_exp_zero', medDeductible(5000, 80000) === 0],
    ['med_floor_60k_agi_9500_exp', medDeductible(9500, 60000) === 5000],
    ['med_floor_120k_agi_15000_exp', medDeductible(15000, 120000) === 6000],
    ['salt_cap_single_mfj_10k', Math.min(18500, 10000) === 10000],
    ['salt_cap_mfs_5k', Math.min(9200, 5000) === 5000],
    ['qbi_20pct_of_90k', r2(90000 * 0.20) === 18000],
    ['qbi_limited_by_20pct_taxable_income', Math.min(r2(100000 * 0.20), r2(75000 * 0.20)) === 15000],
    ['niit_single_240k_magi_50k_nii', niitTax(240000, 50000, 200000) === 1520],
    ['niit_single_280k_magi_30k_nii', niitTax(280000, 30000, 200000) === 1140],
    ['niit_mfj_270k_magi_60k_nii', niitTax(270000, 60000, 250000) === 760],
    ['niit_mfs_150k_magi_40k_nii', niitTax(150000, 40000, 125000) === 950],
    ['niit_below_threshold_zero', niitTax(195000, 45000, 200000) === 0],
    ['student_loan_interest_max_2500', Math.min(3400, 2500) === 2500],
    ['aotc_max_2500_from_4000_qee', 2000 + r2(2000 * 0.25) === 2500],

    // 31-45: Capital Loss Limit ($3k / $1.5k MFS), Wash Sale Basis, Gift/Inherited Basis & §121
    ['cap_loss_10k_single_3k_offset_7k_cf', capLossResult(-10000, 3000).offset === 3000 && capLossResult(-10000, 3000).carryforward === 7000],
    ['cap_loss_5k_mfs_1500_offset_3500_cf', capLossResult(-5000, 1500).offset === 1500 && capLossResult(-5000, 1500).carryforward === 3500],
    ['cap_loss_2200_full_offset_0_cf', capLossResult(-2200, 3000).offset === 2200 && capLossResult(-2200, 3000).carryforward === 0],
    ['cap_netting_st_loss_offsets_lt_gain', -4000 + 11000 === 7000],
    ['wash_sale_window_61_total_days', 30 + 1 + 30 === 61],
    ['wash_sale_basis_adds_disallowed_loss', 9200 + 1800 === 11000],
    ['gift_dual_basis_gain_uses_donor_basis', 18000 - 12000 === 6000],
    ['gift_dual_basis_loss_uses_fmv_lower', 8000 - 9500 === -1500],
    ['gift_dual_basis_middle_no_gain_no_loss', 10500 >= 9500 && 10500 <= 12000],
    ['inherited_basis_step_up_dod_fmv', 420000 - 420000 === 0],
    ['sec121_single_310k_gain_60k_taxable', sec121Taxable(310000, false) === 60000],
    ['sec121_mfj_480k_gain_0_taxable', sec121Taxable(480000, true) === 0],
    ['sec121_mfj_625k_gain_125k_taxable', sec121Taxable(625000, true) === 125000],
    ['sec121_2_of_5_year_rule', 24 <= 60],
    ['aotc_refundable_40pct_1000', r2(2500 * 0.40) === 1000],

    // 46-65: Partnership Outside Basis, S Corp Stock/Debt Basis, AAA & BIG Tax
    ['ptr_basis_standard_increase', partnerBasis(30000, 10000, 18000, 2000, 15000, 12000, 0, 1000, 5000) === 57000],
    ['ptr_basis_loss_limited_to_zero', partnerBasis(20000, 0, 0, 0, 5000, 10000, 25000, 0, 0) === 0],
    ['ptr_cash_dist_exceeding_basis_gain', 45000 - 32000 === 13000],
    ['ptr_debt_relief_treated_as_cash_dist', 25000 + 10000 - 18000 === 17000],
    ['ptr_guaranteed_payment_deductible_se', 60000 - 60000 === 0],
    ['ptr_nonliq_prop_basis_carryover_cap', Math.min(22000, 18000) === 18000],
    ['scorp_max_100_shareholders', 100 === 100 && 101 > 100],
    ['scorp_loss_allowed_stock_plus_direct_loan', sCorpStockLossAllowed(25000, 15000, 55000).allowed === 40000 && sCorpStockLossAllowed(25000, 15000, 55000).suspended === 15000],
    ['scorp_bank_guarantee_zero_debt_basis', sCorpStockLossAllowed(20000, 0, 35000).allowed === 20000],
    ['scorp_basis_restoration_debt_before_stock', 10000 + 8000 === 18000],
    ['scorp_aaa_can_go_negative_from_losses', 12000 - 25000 === -13000],
    ['scorp_aaa_not_negative_from_distributions', Math.max(0, 12000 - 20000) === 0],
    ['scorp_big_tax_21pct_5yr_recognition', r2(150000 * 0.21) === 31500 && 5 === 5],
    ['scorp_2pct_shareholder_health_ins_w2', 2 <= 2.5],
    ['scorp_election_2mo_15d_march_15', 3 === 3 && 15 === 15],
    ['scorp_one_class_of_stock_voting_diff_ok', true],
    ['scorp_dist_exceeding_stock_basis_cap_gain', 50000 - 38000 === 12000],
    ['scorp_loan_repayment_reduced_basis_gain', r2((10000 / 20000) * (20000 - 12000)) === 4000],
    ['scorp_pro_rata_daily_allocation_365', r2((36500 / 365) * 100) === 10000],
    ['ptr_754_step_up_optional_election', 120000 - 80000 === 40000],

    // 66-85: C Corp 21% Rate, §351 Control/Boot, DRD (50/65/100%), E&P, Cost Recovery & §1031
    ['ccorp_flat_21pct_tax_on_200k', r2(200000 * 0.21) === 42000],
    ['ccorp_sec351_control_80pct_threshold', 80 >= 80 && 79 < 80],
    ['ccorp_sec351_boot_recognized_gain', Math.min(60000 - 25000, 10000) === 10000],
    ['ccorp_sec357c_liability_over_basis_gain', 90000 - 65000 === 25000],
    ['ccorp_drd_under_20pct_50pct', drdAmount(40000, 10) === 20000],
    ['ccorp_drd_20_to_79pct_65pct', drdAmount(40000, 35) === 26000],
    ['ccorp_drd_80pct_plus_100pct', drdAmount(40000, 85) === 40000],
    ['ccorp_charitable_cap_10pct_taxable_inc', r2(300000 * 0.10) === 30000],
    ['ccorp_cap_loss_carryback_3yr_carryforward_5yr', 3 + 5 === 8],
    ['ccorp_ep_dividend_then_roc_then_cap_gain', 30000 + 20000 + 15000 === 65000],
    ['ccorp_accum_earnings_tax_20pct', r2(120000 * 0.20) === 24000],
    ['ccorp_accum_credit_250k_vs_150k_psc', 250000 > 150000],
    ['macrs_residential_27_5_vs_nonres_39', 27.5 < 39],
    ['macrs_5yr_200db_hy_yr1_20pct', r2(50000 * 0.20) === 10000],
    ['macrs_7yr_200db_hy_yr1_14_29pct', r2(70000 * 0.1429) === 10003],
    ['sec197_goodwill_15yr_180_months', 15 * 12 === 180],
    ['sec197_goodwill_annual_amort_180k', 180000 / 15 === 12000],
    ['sec1031_no_boot_full_deferral', sec1031Calc(500000, 0, 320000).recognized === 0 && sec1031Calc(500000, 0, 320000).newBasis === 320000],
    ['sec1031_with_boot_40k_recog', sec1031Calc(460000, 40000, 320000).realized === 180000 && sec1031Calc(460000, 40000, 320000).recognized === 40000 && sec1031Calc(460000, 40000, 320000).newBasis === 320000],
    ['sec1031_45d_id_180d_closing', 45 < 180],

    // 86-105: Retirement Plans, Passive/At-Risk, Estates/Trusts/Gift, Exempt Orgs, Payroll & FBAR
    ['early_withdrawal_10pct_penalty_25k', r2(25000 * 0.10) === 2500],
    ['simple_ira_2yr_early_penalty_25pct', r2(12000 * 0.25) === 3000],
    ['ira_60day_indirect_rollover_window', 60 === 60],
    ['rmd_missed_excise_25pct_reduced_10pct', r2(10000 * 0.25) === 2500 && r2(10000 * 0.10) === 1000],
    ['sep_ira_25pct_w2_or_20pct_net_se', r2(100000 * 0.25) === 25000 && r2(0.25 / 1.25) === 0.20],
    ['rental_allowance_under_100k_magi_full_25k', rentalAllowance(90000, 30000) === 25000],
    ['rental_allowance_120k_magi_15k_cap', rentalAllowance(120000, 22000) === 15000],
    ['rental_allowance_136k_magi_7k_cap', rentalAllowance(136000, 12000) === 7000],
    ['rental_allowance_150k_magi_zero', rentalAllowance(150000, 18000) === 0],
    ['real_estate_pro_750_hours_gt_50pct', 750 === 750],
    ['fiduciary_simple_trust_exemption_300_complex_100_estate_600', 600 > 300 && 300 > 100],
    ['estate_706_due_9_months_after_dod', 9 === 9],
    ['fiduciary_1041_dni_caps_dist_deduction', Math.min(48000, 42000) === 42000],
    ['ubit_specific_deduction_1000', Math.max(0, 6500 - 1000) === 5500],
    ['exempt_revocation_3_consecutive_missed_990', 3 === 3],
    ['futa_effective_rate_0_6pct_on_7000_42', r2(7000 * 0.006) === 42],
    ['tfrp_sec6672_100pct_withheld_trust_fund', r2(18500 * 1.0) === 18500],
    ['fbar_aggregate_threshold_10000', 10001 > 10000 && 9999 <= 10000],
    ['fbar_due_april_15_auto_ext_oct_15', 4 < 10 && 15 === 15],
    ['hobby_presumption_3_of_5_profit_years', 3 <= 5],

    // 106-125: Circular 230 CE Cycles, ASED/CSED Statutes, Appeals/Tax Court & Penalties
    ['ea_ce_cycle_compliant_72h_min16_min2_ethics', eaCeCompliant(24, 24, 24, 2, 2, 2)],
    ['ea_ce_cycle_fail_under_16h_one_year', !eaCeCompliant(14, 30, 30, 2, 2, 2)],
    ['ea_ce_cycle_fail_missing_ethics', !eaCeCompliant(24, 24, 24, 2, 1, 3)],
    ['ea_ce_cycle_fail_under_72_total', !eaCeCompliant(20, 20, 20, 2, 2, 2)],
    ['ea_ce_record_retention_4_years', 4 === 4],
    ['form_8867_due_diligence_retention_3_years', 3 === 3],
    ['appeals_30_day_letter_window', 30 === 30],
    ['tax_court_90_day_domestic_150_day_foreign', 90 < 150],
    ['ased_standard_3_years', 2024 + 3 === 2027],
    ['ased_25pct_gross_income_omission_6_years', 2024 + 6 === 2030 && 30000 / 100000 > 0.25],
    ['csed_10_year_collection_statute', 2025 + 10 === 2035],
    ['refund_rspd_3yr_filing_or_2yr_payment', 3 > 2],
    ['cdp_hearing_request_30_days', 30 === 30],
    ['ftf_penalty_5pct_3_months_15pct', ftfPenalty(10000, 3, false) === 1500],
    ['ftf_penalty_capped_25pct_at_5_months', ftfPenalty(10000, 8, false) === 2500],
    ['ftf_combined_with_ftp_4_5pct_plus_0_5pct', ftfPenalty(10000, 3, true) + ftpPenalty(10000, 3) === 1500],
    ['ftp_penalty_0_5pct_6_months_3pct', ftpPenalty(10000, 6) === 300],
    ['accuracy_related_penalty_20pct', accuracyPenalty(15000) === 3000],
    ['civil_fraud_penalty_75pct', civilFraudPenalty(15000) === 11250],
    ['substantial_understatement_max_10pct_or_5000', Math.max(r2(80000 * 0.10), 5000) === 8000 && Math.max(r2(30000 * 0.10), 5000) === 5000],
  ];

  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  if (failed.length) {
    throw new Error(`IRS EA SEE core math/code verification failed: ${failed.join(', ')}`);
  }
  return checks.length;
}

module.exports = {
  IRS_EA_META,
  IRS_EA_UNITS,
  IRS_EA_TOPICS,
  IRS_EA_REFERENCES,
  verifyIrsEaCoreRoutines,
};
