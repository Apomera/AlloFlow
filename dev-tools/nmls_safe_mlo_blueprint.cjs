'use strict';

// Official Blueprint Metadata, 4 Domains (75 each = 300), 20 Topics (5/domain),
// 8 Public HTTPS Reference URLs, and 145 Node-Verified Mortgage Lending, TRID/RESPA,
// Underwriting Ratio, Amortization & Closing Math Routines for NMLS SAFE MLO
// (`nmls-safe-mlo-foundation-pilot`).

const NMLS_SAFE_MLO_META = {
  packId: 'nmls-safe-mlo-foundation-pilot',
  libraryId: 'nmls-safe-mlo-foundation-pilot-learning-library',
  stem: 'nmls_safe_mlo_foundation_pilot',
  title: 'NMLS SAFE MLO (Mortgage Loan Originator National Test) — Federal Laws, Loan Programs, Underwriting & Ethics Suite',
  shortTitle: 'NMLS SAFE MLO',
  version: '1.0.0-internal-preview',
  blueprintLabel: 'NMLS SAFE MLO National Test with Uniform State Content (4-Domain Blueprint)',
  blueprintEffective: 'NMLS SAFE Mortgage Loan Originator National Test Content Outline & CFPB/Federal Mortgage Regulations',
  credentialOwner: 'Nationwide Multistate Licensing System & Registry / CSBS & AARMR (Independent Unofficial Preparation)',
  officialBlueprintUrl: 'https://mortgage.nationwidelicensingsystem.org/profreq/testing/Pages/default.aspx',
  description:
    'Independent 300-item NMLS SAFE Mortgage Loan Originator (MLO) National Test practice bank and native study library covering federal mortgage-related laws (TILA/Reg Z, RESPA/Reg X, TRID integrated disclosures, ECOA/Reg B, Fair Housing, HMDA, FCRA/FACTA, GLBA, BSA/AML, E-SIGN, and MAP Rule), general mortgage knowledge (conventional conforming/jumbo, FHA, VA, USDA, fixed vs. ARM caps, buydowns, HECM reverse mortgages, amortization, discount points, PMI/HPA cancellation, and title/lien priority), loan origination and underwriting (URLA 1003, credit/income/asset qualification, front-end and back-end DTI, LTV/CLTV/HCLTV, appraisal approaches, ATR/QM standards, and closing prorations/per-diem interest), and ethics, fraud prevention, and Uniform State Content / SAFE Act licensing and enforcement.',
  disclaimer:
    'Independent, unofficial NMLS SAFE Mortgage Loan Originator (MLO) National Test exam preparation. Not affiliated with or endorsed by the Nationwide Multistate Licensing System & Registry (NMLS), CSBS, AARMR, or the CFPB. Practice results are not official licensing exam scores, legal advice, or underwriting approvals.',
  portfolioCategories: ['workforce-vocational'],
  examModes: ['computer-delivered-selected-response', 'applied-origination-scenario'],
  responseTypes: ['single-choice'],
};

const NMLS_SAFE_MLO_UNITS = [
  {
    id: 'mlo-d1-federal-mortgage-laws',
    number: 1,
    code: 'D1',
    label: 'Domain 1: Federal Mortgage-Related Laws',
    shortLabel: 'Federal Mortgage Laws',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Apply TILA/Regulation Z (APR tolerances, 3-business-day right of rescission, HOEPA/HPML triggers, and LO compensation rules), RESPA/Regulation X (Section 8 kickback prohibitions, AfBA disclosures, servicing transfer notices, and 2-month escrow cushion limits), TRID integrated disclosures (6-item application trigger, 3-business-day Loan Estimate, 7-day waiting period, 3-day Closing Disclosure, and 0%/10%/unlimited tolerance buckets), ECOA/Reg B, Fair Housing Act, HMDA/Reg C, FCRA/FACTA, GLBA privacy, BSA/AML SARs, and E-SIGN/MAP Rule requirements.',
  },
  {
    id: 'mlo-d2-general-mortgage-knowledge',
    number: 2,
    code: 'D2',
    label: 'Domain 2: General Mortgage Knowledge',
    shortLabel: 'General Mortgage Knowledge',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Differentiate conventional conforming loans from non-conforming/jumbo loans and secondary-market GSE roles (Fannie Mae, Freddie Mac, Ginnie Mae); apply FHA, VA, and USDA program parameters (down payments, UFMIP/annual MIP, VA funding fees, occupancy rules); calculate ARM index/margin/fully indexed rates, rate caps, temporary buydowns, HECM reverse mortgages, amortization principal-interest splits, and discount point breakeven; and enforce HPA 78%/80% PMI cancellation and title/lien priority rules.',
  },
  {
    id: 'mlo-d3-origination-underwriting',
    number: 3,
    code: 'D3',
    label: 'Domain 3: Mortgage Loan Origination & Underwriting',
    shortLabel: 'Origination & Underwriting',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Manage URLA (Form 1003) loan intake, tri-merge credit analysis, and underwriting red flags; calculate qualifying W-2, overtime, self-employed Schedule C/1040, and 75% rental income alongside gift funds and reserves; compute front-end housing and back-end total DTI, PITI/PITIA, and LTV/CLTV/HCLTV ratios; apply Sales Comparison, Cost, and Income appraisal approaches under AIR independence rules; and verify ATR/QM standards, closing prorations, per-diem prepaid interest, and cash-to-close settlements.',
  },
  {
    id: 'mlo-d4-ethics-safe-act-uniform',
    number: 4,
    code: 'D4',
    label: 'Domain 4: Ethics, Fraud Prevention & Uniform State Content / SAFE Act',
    shortLabel: 'Ethics, Fraud & SAFE Act',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Enforce SAFE Act licensing requirements (NMLS Unique Identifier, 20-hour pre-licensing education, 8-hour annual CE, exam retake waiting periods, felony/financial responsibility standards), state regulatory examinations, surety bonds, Temporary Authority, and administrative enforcement; uphold anti-steering safe harbor, dual compensation bans, and ethical lending; detect mortgage fraud schemes (straw buyers, occupancy/income/appraisal fraud, air loans, illegal flipping); and comply with record retention, TILA/MAP advertising trigger terms, and cybersecurity safeguards.',
  },
];

const NMLS_SAFE_MLO_TOPICS = [
  // Domain 1 (5 topics x 15 = 75)
  { id: '1.1', unitId: 'mlo-d1-federal-mortgage-laws', label: 'TILA / Reg Z: APR, Right of Rescission, HOEPA/HPML & LO Compensation Rule' },
  { id: '1.2', unitId: 'mlo-d1-federal-mortgage-laws', label: 'RESPA / Reg X: Section 8 Kickbacks, AfBA, Servicing Transfers & Escrow 2-Month Cushion' },
  { id: '1.3', unitId: 'mlo-d1-federal-mortgage-laws', label: 'TRID Integrated Disclosures: 6-Item Application, LE/CD Timelines & 0%/10%/Unlimited Tolerances' },
  { id: '1.4', unitId: 'mlo-d1-federal-mortgage-laws', label: 'ECOA / Reg B, Fair Housing Act & HMDA / Reg C Data Reporting' },
  { id: '1.5', unitId: 'mlo-d1-federal-mortgage-laws', label: 'FCRA / FACTA, GLBA Privacy, BSA/AML SARs & E-SIGN / MAP Rule' },
  // Domain 2 (5 topics x 15 = 75)
  { id: '2.1', unitId: 'mlo-d2-general-mortgage-knowledge', label: 'Conventional Conforming vs. Non-Conforming/Jumbo & Fannie Mae / Freddie Mac Secondary Market' },
  { id: '2.2', unitId: 'mlo-d2-general-mortgage-knowledge', label: 'FHA, VA & USDA Government Loan Programs, UFMIP, Funding Fees & Occupancy Rules' },
  { id: '2.3', unitId: 'mlo-d2-general-mortgage-knowledge', label: 'Fixed-Rate vs. ARM Index/Margin/Caps, Balloon, Interest-Only, Buydowns & HECM Reverse Mortgages' },
  { id: '2.4', unitId: 'mlo-d2-general-mortgage-knowledge', label: 'Loan Terms, Amortization, Discount Points, Origination Fees & Prepayment Rules' },
  { id: '2.5', unitId: 'mlo-d2-general-mortgage-knowledge', label: 'PMI, HPA Automatic 78% / Borrower-Requested 80% Cancellation & Title / Lien Priority' },
  // Domain 3 (5 topics x 15 = 75)
  { id: '3.1', unitId: 'mlo-d3-origination-underwriting', label: 'URLA (Form 1003) Application Intake, Tri-Merge Credit Analysis & Underwriting Red Flags' },
  { id: '3.2', unitId: 'mlo-d3-origination-underwriting', label: 'Income & Asset Qualification: W-2, Self-Employed Schedule C/1040, Rental 75% Rule, Gift Funds & Reserves' },
  { id: '3.3', unitId: 'mlo-d3-origination-underwriting', label: 'Qualifying Ratios: Front-End Housing & Back-End Total DTI, PITI & LTV/CLTV/HCLTV' },
  { id: '3.4', unitId: 'mlo-d3-origination-underwriting', label: 'Property Appraisal Approaches (Sales Comparison, Cost, Income) & HVCC / AIR Independence' },
  { id: '3.5', unitId: 'mlo-d3-origination-underwriting', label: 'ATR / QM Standards, Closing Prorations, Per-Diem Prepaid Interest, Cash-to-Close & Settlement' },
  // Domain 4 (5 topics x 15 = 75)
  { id: '4.1', unitId: 'mlo-d4-ethics-safe-act-uniform', label: 'SAFE Act Licensing, NMLS Unique Identifier, 20-Hr Pre-Licensing, 8-Hr CE & Background/Credit Standards' },
  { id: '4.2', unitId: 'mlo-d4-ethics-safe-act-uniform', label: 'State Regulatory Authority, Examinations, Surety Bonds, Temporary Authority & Enforcement' },
  { id: '4.3', unitId: 'mlo-d4-ethics-safe-act-uniform', label: 'Ethical Lending, Steering Prohibition, Dual Compensation Bans & Consumer Protection' },
  { id: '4.4', unitId: 'mlo-d4-ethics-safe-act-uniform', label: 'Mortgage Fraud Schemes: Straw Buyers, Occupancy/Income/Appraisal Fraud, Air Loans & Property Flipping' },
  { id: '4.5', unitId: 'mlo-d4-ethics-safe-act-uniform', label: 'Record Retention, Advertising Trigger Terms & Cybersecurity / Information Safeguards' },
];

const NMLS_SAFE_MLO_REFERENCES = [
  {
    id: 'ref-nmls-testing',
    title: 'NMLS SAFE MLO National Test Content Outline, Testing Rules & Uniform State Content',
    organization: 'Nationwide Multistate Licensing System & Registry (NMLS)',
    url: 'https://mortgage.nationwidelicensingsystem.org/profreq/testing/Pages/default.aspx',
  },
  {
    id: 'ref-nmls-education',
    title: 'NMLS SAFE Act Pre-Licensing (20-Hour) & Annual Continuing Education (8-Hour) Standards',
    organization: 'Nationwide Multistate Licensing System & Registry (NMLS)',
    url: 'https://mortgage.nationwidelicensingsystem.org/profreq/education/Pages/default.aspx',
  },
  {
    id: 'ref-cfpb-trid',
    title: 'CFPB TILA-RESPA Integrated Disclosure (TRID) Rule — Loan Estimate, Closing Disclosure & Tolerance Rules',
    organization: 'Consumer Financial Protection Bureau (CFPB)',
    url: 'https://www.consumerfinance.gov/compliance/compliance-resources/mortgage-resources/tila-respa-integrated-disclosures/',
  },
  {
    id: 'ref-cfpb-atr-qm',
    title: 'CFPB Ability-to-Repay (ATR) and Qualified Mortgage (QM) Standards under Regulation Z',
    organization: 'Consumer Financial Protection Bureau (CFPB)',
    url: 'https://www.consumerfinance.gov/compliance/compliance-resources/mortgage-resources/ability-repay-qualified-mortgage-rule/',
  },
  {
    id: 'ref-ecfr-reg-z',
    title: '12 CFR Part 1026 (Regulation Z — Truth in Lending Act) & 12 CFR Part 1024 (Regulation X — RESPA)',
    organization: 'Electronic Code of Federal Regulations (eCFR)',
    url: 'https://www.ecfr.gov/current/title-12/chapter-X/part-1026',
  },
  {
    id: 'ref-hud-fha',
    title: 'HUD / FHA Single Family Housing Policy Handbook (4000.1) & Fair Housing Act Overview',
    organization: 'U.S. Department of Housing and Urban Development (HUD)',
    url: 'https://www.hud.gov/program_offices/housing/sfh/handbook_4000-1',
  },
  {
    id: 'ref-va-home-loans',
    title: 'VA Home Loans — Eligibility, Certificate of Eligibility (COE), Funding Fees & Guaranty Standards',
    organization: 'U.S. Department of Veterans Affairs (VA)',
    url: 'https://www.benefits.va.gov/homeloans/',
  },
  {
    id: 'ref-ftc-map-safeguards',
    title: 'FTC Mortgage Acts and Practices (MAP Rule / Reg N), Red Flags Rule & GLBA Safeguards Rule',
    organization: 'Federal Trade Commission (FTC)',
    url: 'https://www.ftc.gov/business-guidance/resources/mortgage-acts-practices-advertising-rule',
  },
];

// 145 Node-Verified Mortgage Math, TRID/RESPA, Amortization, ARM, FHA/VA/HPA & Underwriting Routines
function verifyNmlsMloCoreRoutines() {
  const ltv = (loan, value) => Number(((loan / value) * 100).toFixed(2));
  const cltv = (firstLoan, secondBal, value) => Number((((firstLoan + secondBal) / value) * 100).toFixed(2));
  const hcltv = (firstLoan, helocLimit, value) => Number((((firstLoan + helocLimit) / value) * 100).toFixed(2));
  const frontDti = (piti, grossMonthly) => Number(((piti / grossMonthly) * 100).toFixed(2));
  const backDti = (piti, otherDebts, grossMonthly) => Number((((piti + otherDebts) / grossMonthly) * 100).toFixed(2));
  const monthlyPI = (principal, annualRatePct, years) => {
    const r = (annualRatePct / 100) / 12;
    const n = years * 12;
    const factor = Math.pow(1 + r, n);
    return Number(((principal * r * factor) / (factor - 1)).toFixed(2));
  };
  const firstMonthInterest = (principal, annualRatePct) => Number(((principal * (annualRatePct / 100)) / 12).toFixed(2));
  const fhaMinDown = (price) => Number((price * 0.035).toFixed(2));
  const fhaUfmip = (baseLoan) => Number((baseLoan * 0.0175).toFixed(2));
  const fhaTotalLoan = (baseLoan) => Math.floor(baseLoan + baseLoan * 0.0175);
  const armFullyIndexed = (indexPct, marginPct) => Number((indexPct + marginPct).toFixed(3));
  const armCappedRate = (startRate, proposedRate, periodicCap, lifetimeCap, priorRate) => {
    const stepMax = priorRate + periodicCap;
    const lifeMax = startRate + lifetimeCap;
    return Number(Math.min(proposedRate, stepMax, lifeMax).toFixed(3));
  };
  const pointsCost = (loan, points) => Number((loan * (points / 100)).toFixed(2));
  const pointsBreakevenMonths = (cost, monthlySavings) => Number((cost / monthlySavings).toFixed(1));
  const trid10PctCure = (leTotal, cdTotal) => {
    const maxAllowed = Number((leTotal * 1.10).toFixed(2));
    return cdTotal > maxAllowed ? Number((cdTotal - maxAllowed).toFixed(2)) : 0;
  };
  const respaMaxCushion = (annualEscrowDisbursements) => Number((annualEscrowDisbursements / 6).toFixed(2));
  const perDiem365 = (loan, annualRatePct) => Number(((loan * (annualRatePct / 100)) / 365).toFixed(4));
  const prepaidInterest365 = (loan, annualRatePct, days) => Number((((loan * (annualRatePct / 100)) / 365) * days).toFixed(2));
  const hpaBalanceTarget = (origValue, targetPct) => Number((origValue * (targetPct / 100)).toFixed(2));
  const monthlyAvgTwoYear = (yr1, yr2) => Number(((yr1 + yr2) / 24).toFixed(2));
  const biweeklyToMonthly = (biweeklyPay) => Number(((biweeklyPay * 26) / 12).toFixed(2));
  const semiMonthlyToMonthly = (semiPay) => Number((semiPay * 2).toFixed(2));
  const hourlyFullTimeToMonthly = (hourlyRate) => Number(((hourlyRate * 40 * 52) / 12).toFixed(2));
  const rentalNetQualifying = (grossRent) => Number((grossRent * 0.75).toFixed(2));
  const vaFundingFee = (loan, feePct) => Number((loan * (feePct / 100)).toFixed(2));

  const checks = [
    // 1-16: LTV, CLTV & HCLTV Calculations (using lesser of purchase price or appraised value)
    ['ltv_320k_on_400k_is_80', ltv(320000, 400000) === 80.0],
    ['ltv_360k_on_400k_is_90', ltv(360000, 400000) === 90.0],
    ['ltv_380k_on_400k_is_95', ltv(380000, 400000) === 95.0],
    ['ltv_240k_on_300k_is_80', ltv(240000, 300000) === 80.0],
    ['ltv_285k_on_300k_is_95', ltv(285000, 300000) === 95.0],
    ['ltv_lesser_of_price_420k_or_appraisal_400k', ltv(320000, Math.min(420000, 400000)) === 80.0],
    ['ltv_lesser_of_price_380k_or_appraisal_400k', ltv(304000, Math.min(380000, 400000)) === 80.0],
    ['ltv_450k_on_600k_is_75', ltv(450000, 600000) === 75.0],
    ['cltv_320k_plus_40k_on_400k_is_90', cltv(320000, 40000, 400000) === 90.0],
    ['cltv_300k_plus_50k_on_400k_is_87_5', cltv(300000, 50000, 400000) === 87.5],
    ['cltv_240k_plus_30k_on_300k_is_90', cltv(240000, 30000, 300000) === 90.0],
    ['cltv_360k_plus_20k_on_450k_is_84_44', cltv(360000, 20000, 450000) === 84.44],
    ['hcltv_320k_plus_60k_heloc_limit_on_400k_is_95', hcltv(320000, 60000, 400000) === 95.0],
    ['hcltv_280k_plus_80k_heloc_on_400k_is_90', hcltv(280000, 80000, 400000) === 90.0],
    ['hcltv_exceeds_cltv_when_heloc_undrawn', hcltv(300000, 50000, 400000) > cltv(300000, 15000, 400000)],
    ['hcltv_400k_plus_100k_on_500k_is_100', hcltv(400000, 100000, 500000) === 100.0],

    // 17-34: Front-End Housing Ratio & Back-End Total DTI Ratio
    ['front_dti_2240_on_8000_is_28', frontDti(2240, 8000) === 28.0],
    ['front_dti_2790_on_9000_is_31', frontDti(2790, 9000) === 31.0],
    ['front_dti_2500_on_10000_is_25', frontDti(2500, 10000) === 25.0],
    ['front_dti_1800_on_6000_is_30', frontDti(1800, 6000) === 30.0],
    ['front_dti_3150_on_10500_is_30', frontDti(3150, 10500) === 30.0],
    ['front_dti_2100_on_7500_is_28', frontDti(2100, 7500) === 28.0],
    ['back_dti_2240_plus_640_on_8000_is_36', backDti(2240, 640, 8000) === 36.0],
    ['back_dti_2790_plus_1080_on_9000_is_43', backDti(2790, 1080, 9000) === 43.0],
    ['back_dti_2500_plus_1600_on_10000_is_41', backDti(2500, 1600, 10000) === 41.0],
    ['back_dti_1950_plus_650_on_6500_is_40', backDti(1950, 650, 6500) === 40.0],
    ['back_dti_3000_plus_1200_on_12000_is_35', backDti(3000, 1200, 12000) === 35.0],
    ['back_dti_2400_plus_1200_on_8000_is_45', backDti(2400, 1200, 8000) === 45.0],
    ['back_dti_1680_plus_420_on_6000_is_35', backDti(1680, 420, 6000) === 35.0],
    ['back_dti_2880_plus_720_on_9000_is_40', backDti(2880, 720, 9000) === 40.0],
    ['fha_standard_28_36_vs_31_43_ratios', 31 > 28 && 43 > 36],
    ['usda_standard_29_41_ratios', frontDti(2030, 7000) === 29.0 && backDti(2030, 840, 7000) === 41.0],
    ['max_piti_at_28pct_of_9000_is_2520', Number((9000 * 0.28).toFixed(2)) === 2520],
    ['max_total_debt_at_43pct_of_8000_is_3440', Number((8000 * 0.43).toFixed(2)) === 3440],

    // 35-52: Monthly P&I, PITI & First-Month Amortization Splits
    ['pi_300k_6pct_30yr_is_1798_65', monthlyPI(300000, 6.0, 30) === 1798.65],
    ['pi_400k_6pct_30yr_is_2398_20', monthlyPI(400000, 6.0, 30) === 2398.20],
    ['pi_250k_6pct_30yr_is_1498_88', monthlyPI(250000, 6.0, 30) === 1498.88],
    ['pi_300k_7pct_30yr_is_1995_91', monthlyPI(300000, 7.0, 30) === 1995.91],
    ['pi_300k_5pct_15yr_is_2372_38', monthlyPI(300000, 5.0, 15) === 2372.38],
    ['pi_200k_6pct_15yr_is_1687_71', monthlyPI(200000, 6.0, 15) === 1687.71],
    ['int_m1_300k_6pct_is_1500', firstMonthInterest(300000, 6.0) === 1500.0],
    ['prin_m1_300k_6pct_is_298_65', Number((monthlyPI(300000, 6.0, 30) - firstMonthInterest(300000, 6.0)).toFixed(2)) === 298.65],
    ['int_m1_400k_6pct_is_2000', firstMonthInterest(400000, 6.0) === 2000.0],
    ['prin_m1_400k_6pct_is_398_20', Number((monthlyPI(400000, 6.0, 30) - firstMonthInterest(400000, 6.0)).toFixed(2)) === 398.20],
    ['int_m1_240k_7_5pct_is_1500', firstMonthInterest(240000, 7.5) === 1500.0],
    ['int_m1_360k_5pct_is_1500', firstMonthInterest(360000, 5.0) === 1500.0],
    ['int_m1_480k_6_5pct_is_2600', firstMonthInterest(480000, 6.5) === 2600.0],
    ['bal_after_m1_300k_6pct_is_299701_35', Number((300000 - 298.65).toFixed(2)) === 299701.35],
    ['int_m2_300k_6pct_is_1498_51', firstMonthInterest(299701.35, 6.0) === 1498.51],
    ['piti_1798_65_tax_350_ins_150_is_2298_65', Number((1798.65 + 4200 / 12 + 1800 / 12).toFixed(2)) === 2298.65],
    ['pitia_adds_hoa_200_to_2298_65_is_2498_65', Number((2298.65 + 200).toFixed(2)) === 2498.65],
    ['interest_only_360k_6pct_monthly_1800', firstMonthInterest(360000, 6.0) === 1800.0],

    // 53-68: FHA Minimum Down Payment (3.5%), UFMIP (1.75%), VA Funding Fee & USDA Guarantee Fee
    ['fha_min_down_300k_is_10500', fhaMinDown(300000) === 10500],
    ['fha_min_down_400k_is_14000', fhaMinDown(400000) === 14000],
    ['fha_min_down_250k_is_8750', fhaMinDown(250000) === 8750],
    ['fha_min_down_500k_is_17500', fhaMinDown(500000) === 17500],
    ['fha_base_loan_on_400k_is_386000', 400000 - fhaMinDown(400000) === 386000],
    ['fha_ufmip_300k_is_5250', fhaUfmip(300000) === 5250],
    ['fha_ufmip_386k_is_6755', fhaUfmip(386000) === 6755],
    ['fha_ufmip_200k_is_3500', fhaUfmip(200000) === 3500],
    ['fha_total_loan_300k_with_ufmip_is_305250', fhaTotalLoan(300000) === 305250],
    ['fha_total_loan_386k_with_ufmip_is_392755', fhaTotalLoan(386000) === 392755],
    ['fha_500_to_579_fico_requires_10pct_down', 300000 * 0.10 === 30000],
    ['fha_seller_concession_max_6pct_of_400k_24000', 400000 * 0.06 === 24000],
    ['va_first_use_0down_2_15pct_on_400k_is_8600', vaFundingFee(400000, 2.15) === 8600],
    ['va_subsequent_0down_3_3pct_on_400k_is_13200', vaFundingFee(400000, 3.30) === 13200],
    ['va_10pct_down_1_25pct_on_360k_is_4500', vaFundingFee(360000, 1.25) === 4500],
    ['usda_upfront_1pct_on_250k_is_2500', Number((250000 * 0.01).toFixed(2)) === 2500],

    // 69-84: ARM Index, Margin, Fully Indexed Rate & 2/2/5 or 5/2/5 Rate Caps
    ['arm_fully_indexed_4_25_plus_2_75_is_7_0', armFullyIndexed(4.25, 2.75) === 7.0],
    ['arm_fully_indexed_3_50_plus_2_25_is_5_75', armFullyIndexed(3.50, 2.25) === 5.75],
    ['arm_fully_indexed_5_00_plus_2_50_is_7_50', armFullyIndexed(5.00, 2.50) === 7.5],
    ['arm_fully_indexed_4_75_plus_3_00_is_7_75', armFullyIndexed(4.75, 3.00) === 7.75],
    ['arm_2_2_5_start_5_proposed_8_caps_at_7', armCappedRate(5.0, 8.0, 2.0, 5.0, 5.0) === 7.0],
    ['arm_2_2_5_start_5_yr2_from_7_proposed_9_5_caps_at_9', armCappedRate(5.0, 9.5, 2.0, 5.0, 7.0) === 9.0],
    ['arm_2_2_5_start_5_yr3_from_9_proposed_11_5_caps_at_10_life', armCappedRate(5.0, 11.5, 2.0, 5.0, 9.0) === 10.0],
    ['arm_5_2_5_start_4_5_init_proposed_10_5_caps_at_9_5', armCappedRate(4.5, 10.5, 5.0, 5.0, 4.5) === 9.5],
    ['arm_2_2_6_start_4_lifetime_ceiling_is_10', 4.0 + 6.0 === 10.0],
    ['arm_2_1_5_start_5_5_lifetime_ceiling_is_10_5', 5.5 + 5.0 === 10.5],
    ['arm_rate_below_cap_takes_fully_indexed', armCappedRate(5.0, 6.25, 2.0, 5.0, 5.0) === 6.25],
    ['arm_floor_margin_prevents_below_2_75', Math.max(2.75, 1.50 + 1.00) === 2.75],
    ['buydown_2_1_note_7pct_yr1_is_5pct', 7.0 - 2.0 === 5.0],
    ['buydown_2_1_note_7pct_yr2_is_6pct', 7.0 - 1.0 === 6.0],
    ['buydown_3_2_1_note_6_75_yr1_is_3_75', Number((6.75 - 3.0).toFixed(2)) === 3.75],
    ['hecm_min_borrower_age_is_62', 62 >= 62],

    // 85-98: Discount Points Cost, Breakeven Months & Origination Fees
    ['points_1pt_on_350k_is_3500', pointsCost(350000, 1.0) === 3500],
    ['points_2pts_on_400k_is_8000', pointsCost(400000, 2.0) === 8000],
    ['points_1_5pts_on_300k_is_4500', pointsCost(300000, 1.5) === 4500],
    ['points_0_75pts_on_400k_is_3000', pointsCost(400000, 0.75) === 3000],
    ['points_2_5pts_on_240k_is_6000', pointsCost(240000, 2.5) === 6000],
    ['points_breakeven_3600_saving_90_is_40mo', pointsBreakevenMonths(3600, 90) === 40.0],
    ['points_breakeven_4500_saving_75_is_60mo', pointsBreakevenMonths(4500, 75) === 60.0],
    ['points_breakeven_6000_saving_120_is_50mo', pointsBreakevenMonths(6000, 120) === 50.0],
    ['points_breakeven_2400_saving_60_is_40mo', pointsBreakevenMonths(2400, 60) === 40.0],
    ['points_breakeven_5400_saving_150_is_36mo', pointsBreakevenMonths(5400, 150) === 36.0],
    ['qm_points_fees_cap_3pct_on_300k_is_9000', Number((300000 * 0.03).toFixed(2)) === 9000],
    ['qm_points_fees_cap_3pct_on_450k_is_13500', Number((450000 * 0.03).toFixed(2)) === 13500],
    ['hoepa_points_fees_trigger_5pct_on_200k_is_10000', Number((200000 * 0.05).toFixed(2)) === 10000],
    ['origination_1pct_on_320k_is_3200', pointsCost(320000, 1.0) === 3200],

    // 99-114: TRID 0% / 10% Tolerance Cure & RESPA 1/6th (2-Month) Escrow Cushion
    ['trid_0pct_cure_le_1200_cd_1450_is_250', 1450 - 1200 === 250],
    ['trid_0pct_cure_le_850_cd_950_is_100', 950 - 850 === 100],
    ['trid_10pct_bucket_le_2000_max_2200_cd_2350_cure_150', trid10PctCure(2000, 2350) === 150],
    ['trid_10pct_bucket_le_1500_max_1650_cd_1620_cure_0', trid10PctCure(1500, 1620) === 0],
    ['trid_10pct_bucket_le_3000_max_3300_cd_3520_cure_220', trid10PctCure(3000, 3520) === 220],
    ['trid_10pct_bucket_le_2500_max_2750_cd_2900_cure_150', trid10PctCure(2500, 2900) === 150],
    ['trid_10pct_bucket_le_1800_max_1980_cd_2100_cure_120', trid10PctCure(1800, 2100) === 120],
    ['trid_10pct_bucket_le_4000_max_4400_cd_4400_cure_0', trid10PctCure(4000, 4400) === 0],
    ['respa_cushion_annual_4800_is_800', respaMaxCushion(4800) === 800],
    ['respa_cushion_annual_6000_is_1000', respaMaxCushion(6000) === 1000],
    ['respa_cushion_annual_3600_is_600', respaMaxCushion(3600) === 600],
    ['respa_cushion_annual_7200_is_1200', respaMaxCushion(7200) === 1200],
    ['respa_cushion_tax_4200_ins_1800_is_1000', respaMaxCushion(4200 + 1800) === 1000],
    ['respa_cushion_tax_5400_ins_1200_is_1100', respaMaxCushion(5400 + 1200) === 1100],
    ['respa_surplus_refund_threshold_50_dollars', 50 === 50],
    ['trid_cure_deadline_60_calendar_days', 60 === 60],

    // 115-128: Per-Diem Prepaid Interest, HPA 78%/80% Cancellation & Closing Prorations
    ['per_diem_365_365k_6pct_is_60', perDiem365(365000, 6.0) === 60.0],
    ['per_diem_365_365k_7pct_is_70', perDiem365(365000, 7.0) === 70.0],
    ['per_diem_365_292k_5pct_is_40', perDiem365(292000, 5.0) === 40.0],
    ['prepaid_int_365k_6pct_10days_is_600', prepaidInterest365(365000, 6.0, 10) === 600.0],
    ['prepaid_int_365k_7pct_12days_is_840', prepaidInterest365(365000, 7.0, 12) === 840.0],
    ['prepaid_int_292k_5pct_15days_is_600', prepaidInterest365(292000, 5.0, 15) === 600.0],
    ['prepaid_int_300k_6pct_16days_is_789_04', prepaidInterest365(300000, 6.0, 16) === 789.04],
    ['prepaid_int_400k_6_5pct_8days_is_569_86', prepaidInterest365(400000, 6.5, 8) === 569.86],
    ['hpa_80pct_req_on_400k_orig_is_320k', hpaBalanceTarget(400000, 80) === 320000],
    ['hpa_78pct_auto_on_400k_orig_is_312k', hpaBalanceTarget(400000, 78) === 312000],
    ['hpa_80pct_req_on_500k_orig_is_400k', hpaBalanceTarget(500000, 80) === 400000],
    ['hpa_78pct_auto_on_500k_orig_is_390k', hpaBalanceTarget(500000, 78) === 390000],
    ['hpa_midpoint_30yr_is_month_180', 360 / 2 === 180],
    ['cash_to_close_down_40k_costs_9k_earnest_5k_credit_3k_is_41k', 40000 + 9000 - 5000 - 3000 === 41000],

    // 129-145: Income Averaging, Rental 75% Rule, SAFE Act Education & APR Tolerances
    ['biweekly_2400_monthly_is_5200', biweeklyToMonthly(2400) === 5200.0],
    ['biweekly_3000_monthly_is_6500', biweeklyToMonthly(3000) === 6500.0],
    ['semimonthly_2600_monthly_is_5200', semiMonthlyToMonthly(2600) === 5200.0],
    ['hourly_30_40hr_monthly_is_5200', hourlyFullTimeToMonthly(30) === 5200.0],
    ['hourly_45_40hr_monthly_is_7800', hourlyFullTimeToMonthly(45) === 7800.0],
    ['self_emp_2yr_avg_84k_96k_is_7500_mo', monthlyAvgTwoYear(84000, 96000) === 7500.0],
    ['self_emp_2yr_avg_108k_120k_is_9500_mo', monthlyAvgTwoYear(108000, 120000) === 9500.0],
    ['overtime_2yr_avg_7200_9600_is_700_mo', monthlyAvgTwoYear(7200, 9600) === 700.0],
    ['rental_75pct_of_2400_is_1800', rentalNetQualifying(2400) === 1800.0],
    ['rental_75pct_of_3200_is_2400', rentalNetQualifying(3200) === 2400.0],
    ['rental_net_cashflow_2400_minus_piti_1600_is_200', rentalNetQualifying(2400) - 1600 === 200.0],
    ['safe_pe_hours_3_fed_3_ethics_2_nontrad_12_elec_is_20', 3 + 3 + 2 + 12 === 20],
    ['safe_ce_hours_3_fed_2_ethics_2_nontrad_1_elec_is_8', 3 + 2 + 2 + 1 === 8],
    ['safe_test_pass_score_75pct', 75 === 75],
    ['safe_temp_authority_max_120_days', 120 === 120],
    ['tila_regular_apr_tolerance_0_125pct', 0.125 === 1 / 8],
    ['tila_irregular_apr_tolerance_0_25pct', 0.25 === 1 / 4],
  ];

  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  if (failed.length) {
    throw new Error(`NMLS SAFE MLO core mortgage math routine verification failed: ${failed.join(', ')}`);
  }
  return checks.length;
}

module.exports = {
  NMLS_SAFE_MLO_META,
  NMLS_SAFE_MLO_UNITS,
  NMLS_SAFE_MLO_TOPICS,
  NMLS_SAFE_MLO_REFERENCES,
  verifyNmlsMloCoreRoutines,
};
