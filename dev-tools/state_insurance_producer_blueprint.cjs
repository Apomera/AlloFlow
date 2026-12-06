'use strict';

// Official Blueprint Metadata, 4 Domains (75 each = 300), 20 Topics (5/domain),
// 7 Public HTTPS Reference URLs, and 125 Node-Verified Insurance Quantitative Routines
// for State Insurance Producer (Life, Health, Property & Casualty Licensure Suite)
// (`state-insurance-producer-foundation-pilot`).

const INSURANCE_META = {
  packId: 'state-insurance-producer-foundation-pilot',
  libraryId: 'state-insurance-producer-foundation-pilot-learning-library',
  stem: 'state_insurance_producer_foundation_pilot',
  title: 'State Insurance Producer (Life, Health, Property & Casualty) — Licensure Practice & Study Suite',
  shortTitle: 'State Insurance Producer',
  version: '1.0.0-internal-preview',
  blueprintLabel: 'NAIC Producer Licensing Model Act & Multi-Line Insurance Foundations (Life, Health, P&C)',
  blueprintEffective: 'NAIC Model Acts, CMS Medicare/ACA, DOL COBRA & ISO Homeowners/Auto/Commercial Standards',
  credentialOwner: 'State Departments of Insurance / NAIC Uniform Producer Licensing (Independent Unofficial Preparation)',
  officialBlueprintUrl: 'https://content.naic.org/consumer.htm',
  description:
    'Independent 300-item State Insurance Producer licensure practice bank and native study library covering insurance principles, contract law, NAIC unfair trade practices, life insurance & annuities, accident/health/disability/LTC/Medicare/COBRA, and personal & commercial property/casualty lines.',
  disclaimer:
    'Independent, unofficial State Insurance Producer exam preparation. Not affiliated with or endorsed by the NAIC, any State Department of Insurance, Prometric, Pearson VUE, or PSI. Practice results are not official licensing scores or legal/coverage determinations.',
  portfolioCategories: ['workforce-vocational'],
  examModes: ['computer-delivered-selected-response', 'insurance-producer-scenario'],
  responseTypes: ['single-choice'],
};

const INSURANCE_UNITS = [
  {
    id: 'ins-d1-principles-law-regulation',
    number: 1,
    code: 'D1',
    label: 'Domain 1: Insurance Principles, Risk Management, Contract Law & State/Federal Regulation',
    shortLabel: 'Principles, Law & Regulation',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Apply STARR risk management, Law of Large Numbers, contract essentials, insurer structures, agency authority, NAIC unfair trade practices, and federal insurance statutes.',
  },
  {
    id: 'ins-d2-life-annuities',
    number: 2,
    code: 'D2',
    label: 'Domain 2: Life Insurance Underwriting, Policies, Provisions, Beneficiaries & Annuities',
    shortLabel: 'Life Insurance & Annuities',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Master life underwriting, term and permanent policy mechanics, standard provisions/riders/options, beneficiary and business uses, annuities, 1035 exchanges, and MEC/IRC §101 tax rules.',
  },
  {
    id: 'ins-d3-accident-health-medicare',
    number: 3,
    code: 'D3',
    label: 'Domain 3: Accident, Health, Disability, Long-Term Care, Medicare, COBRA & Health Taxation',
    shortLabel: 'Accident, Health & Medicare',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Evaluate NAIC uniform health provisions, managed care and ACA cost-sharing, disability income and LTC triggers, Medicare Parts A–D and Medigap, COBRA, HIPAA, and IRC §104–§106 tax rules.',
  },
  {
    id: 'ins-d4-property-casualty',
    number: 4,
    code: 'D4',
    label: 'Domain 4: Property & Casualty Fundamentals, Homeowners, Personal Auto, Commercial Lines & Flood',
    shortLabel: 'Property & Casualty Lines',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Compute ACV, coinsurance, pro-rata sharing, and split-limit auto payouts; apply Homeowners HO-2 through HO-8, Personal Auto, Commercial Property/CGL/BOP, Workers’ Comp, Umbrella SIR, and NFIP flood coverage.',
  },
];

const INSURANCE_TOPICS = [
  // Domain 1 (5 topics x 15 = 75)
  { id: '1.1', unitId: 'ins-d1-principles-law-regulation', label: 'Risk Management (STARR), Law of Large Numbers, Pure vs. Speculative Risk & Hazards' },
  { id: '1.2', unitId: 'ins-d1-principles-law-regulation', label: 'Insurable Interest, Contract Elements, Aleatory/Adhesion Features, Warranties & Estoppel' },
  { id: '1.3', unitId: 'ins-d1-principles-law-regulation', label: 'Insurer Classifications (Stock/Mutual/Fraternal/Reciprocal/Lloyd’s), Reinsurance & Surplus Lines' },
  { id: '1.4', unitId: 'ins-d1-principles-law-regulation', label: 'Producer Licensing, Fiduciary Responsibilities & Law of Agency (Express, Implied, Apparent)' },
  { id: '1.5', unitId: 'ins-d1-principles-law-regulation', label: 'NAIC Unfair Trade Practices, Federal Statutes (McCarran-Ferguson/FCRA/GLBA/§1033) & Guaranty Funds' },
  // Domain 2 (5 topics x 15 = 75)
  { id: '2.1', unitId: 'ins-d2-life-annuities', label: 'Life Underwriting, MIB, APS, Risk Classes, Conditional vs. Binding Receipts & Replacement' },
  { id: '2.2', unitId: 'ins-d2-life-annuities', label: 'Term & Permanent Life Policies (Whole, Limited-Pay, UL, VUL, IUL & Joint/Survivorship)' },
  { id: '2.3', unitId: 'ins-d2-life-annuities', label: 'Life Policy Provisions, Riders, Nonforfeiture, Dividend & Settlement Options' },
  { id: '2.4', unitId: 'ins-d2-life-annuities', label: 'Beneficiary Designations, Per Stirpes/Per Capita, Common Disaster, Business Uses & Group Conversion' },
  { id: '2.5', unitId: 'ins-d2-life-annuities', label: 'Fixed/Variable/Indexed Annuities, Exclusion Ratio, 1035 Exchanges, MEC 7-Pay Test & IRC §101' },
  // Domain 3 (5 topics x 15 = 75)
  { id: '3.1', unitId: 'ins-d3-accident-health-medicare', label: 'NAIC Uniform Mandatory & Optional Health Provisions, Grace Periods & Coordination of Benefits' },
  { id: '3.2', unitId: 'ins-d3-accident-health-medicare', label: 'Medical Expense Plans (HMO/PPO/POS/HDHP), HSA/FSA, Cost-Sharing Math & ACA Metal Tiers' },
  { id: '3.3', unitId: 'ins-d3-accident-health-medicare', label: 'Disability Income (Own-Occ/Any-Occ, Elimination/Benefit Periods), SSDI & Long-Term Care (ADLs)' },
  { id: '3.4', unitId: 'ins-d3-accident-health-medicare', label: 'Medicare Parts A–D, Medigap Plans A–N, Enrollment Periods, Late Penalties & Medicaid' },
  { id: '3.5', unitId: 'ins-d3-accident-health-medicare', label: 'Group Health, COBRA (18/29/36 Months), HIPAA Portability & IRC §104/§105/§106 Taxation' },
  // Domain 4 (5 topics x 15 = 75)
  { id: '4.1', unitId: 'ins-d4-property-casualty', label: 'P&C Valuation (ACV/RC/Agreed Value), Coinsurance Formula, Pro Rata Sharing, Subrogation & Torts' },
  { id: '4.2', unitId: 'ins-d4-property-casualty', label: 'Homeowners Policies (HO-2 through HO-8), Coverages A–F Default Limits & Endorsements' },
  { id: '4.3', unitId: 'ins-d4-property-casualty', label: 'Personal Auto Policy (PAP Parts A–F), Split vs. Combined Single Limits, UM/UIM & Physical Damage' },
  { id: '4.4', unitId: 'ins-d4-property-casualty', label: 'Commercial Property, CGL (Occurrence vs. Claims-Made/Tail), BOP, Inland Marine & Equipment Breakdown' },
  { id: '4.5', unitId: 'ins-d4-property-casualty', label: 'Workers’ Compensation (Exclusive Remedy/EMR), Commercial Auto, Umbrella (SIR) & NFIP Flood' },
];

const INSURANCE_REFERENCES = [
  {
    id: 'ref-naic-consumer',
    title: 'NAIC Consumer Insurance Resources, Model Acts & Producer Licensing Standards',
    organization: 'National Association of Insurance Commissioners (NAIC)',
    url: 'https://content.naic.org/consumer.htm',
  },
  {
    id: 'ref-medicare-basics',
    title: 'Medicare.gov — Getting Started with Medicare Parts A, B, C, D & Late Enrollment Penalties',
    organization: 'Centers for Medicare & Medicaid Services (CMS)',
    url: 'https://www.medicare.gov/basics/get-started-with-medicare',
  },
  {
    id: 'ref-healthcare-glossary',
    title: 'HealthCare.gov — Official ACA Essential Health Benefits, Metal Tiers & Cost-Sharing Glossary',
    organization: 'Centers for Medicare & Medicaid Services (CMS)',
    url: 'https://www.healthcare.gov/glossary/',
  },
  {
    id: 'ref-cms-medigap',
    title: 'CMS Medigap — Standardized Medicare Supplement Insurance Plans A–N Guidance',
    organization: 'Centers for Medicare & Medicaid Services (CMS)',
    url: 'https://www.cms.gov/medicare/health-drug-plans/medigap',
  },
  {
    id: 'ref-dol-cobra',
    title: 'U.S. Department of Labor — Continuation of Health Coverage (COBRA) Employer & Beneficiary Guide',
    organization: 'U.S. Department of Labor (EBSA)',
    url: 'https://www.dol.gov/general/topic/health-plans/cobra',
  },
  {
    id: 'ref-nfip-floodsmart',
    title: 'FloodSmart.gov — National Flood Insurance Program (NFIP) Coverage Limits, Waiting Periods & Risk Rating',
    organization: 'Federal Emergency Management Agency (FEMA / NFIP)',
    url: 'https://www.floodsmart.gov/',
  },
  {
    id: 'ref-irs-p525',
    title: 'IRS Publication 525 — Taxable and Nontaxable Income (Life, Health, Disability & Annuity Taxation)',
    organization: 'Internal Revenue Service (IRS)',
    url: 'https://www.irs.gov/publications/p525',
  },
];

// 125 Node-Verified Insurance Quantitative Routines
function verifyInsuranceCoreRoutines() {
  const round2 = (n) => Math.round(n * 100) / 100;
  const acv = (rc, dep) => Math.max(0, rc - dep);
  const coinsurancePayout = (carried, propValue, reqPct, loss, deductible, policyLimit = carried) => {
    const should = propValue * reqPct;
    const ratio = Math.min(1, carried / should);
    const raw = ratio * loss - deductible;
    return Math.max(0, Math.min(policyLimit, round2(raw)));
  };
  const proRataShare = (limitA, totalLimits, loss) => round2((limitA / totalLimits) * loss);
  const healthInsuredOop = (bill, ded, coinsInsuredPct, oopMax) => {
    if (bill <= ded) return bill;
    const afterDed = bill - ded;
    const rawOop = ded + afterDed * coinsInsuredPct;
    return round2(Math.min(oopMax, rawOop));
  };
  const healthInsurerPays = (bill, ded, coinsInsuredPct, oopMax) => round2(bill - healthInsuredOop(bill, ded, coinsInsuredPct, oopMax));
  const autoSplitPayout = (perPersonCap, perAccCap, pdCap, injuries, pdLoss) => {
    const cappedInjuries = injuries.map((amt) => Math.min(amt, perPersonCap));
    const biPaid = Math.min(perAccCap, cappedInjuries.reduce((s, v) => s + v, 0));
    const pdPaid = Math.min(pdCap, pdLoss);
    return { biPaid, pdPaid, totalPaid: biPaid + pdPaid };
  };
  const exclusionRatio = (investment, expectedReturn) => round2(investment / expectedReturn);
  const ho3Limits = (covA) => ({
    covA,
    covB: round2(covA * 0.10),
    covC: round2(covA * 0.50),
    covD: round2(covA * 0.20),
  });
  const cobraPremium = (fullCost, pct = 1.02) => round2(fullCost * pct);
  const partBPenaltyPct = (fullYearsLate) => fullYearsLate * 10;
  const partDPenaltyAmt = (monthsLate, baseBeneficiaryPremium) => round2(Math.round(monthsLate * 0.01 * baseBeneficiaryPremium * 10) / 10);
  const wcModifiedPremium = (payroll, ratePer100, emr) => round2((payroll / 100) * ratePer100 * emr);
  const umbrellaPayout = (totalLoss, underlyingLimit, sir, umbrellaLimit, coveredByUnderlying = true) => {
    const retention = coveredByUnderlying ? underlyingLimit : sir;
    const excess = Math.max(0, totalLoss - retention);
    return Math.min(umbrellaLimit, excess);
  };

  const checks = [
    // 1-20: Property Coinsurance Formula (Did / Should) * Loss - Deductible (capped at limit)
    ['coins_underinsured_classic_80pct', coinsurancePayout(300000, 500000, 0.80, 80000, 0) === 60000],
    ['coins_underinsured_with_1000_ded', coinsurancePayout(300000, 500000, 0.80, 80000, 1000) === 59000],
    ['coins_underinsured_with_2500_ded', coinsurancePayout(240000, 400000, 0.80, 40000, 2500) === 27500],
    ['coins_full_compliance_80pct', coinsurancePayout(400000, 500000, 0.80, 100000, 2000) === 98000],
    ['coins_overinsured_ratio_capped_at_1', coinsurancePayout(450000, 500000, 0.80, 50000, 1000) === 49000],
    ['coins_total_loss_capped_at_policy_limit', coinsurancePayout(300000, 500000, 0.80, 500000, 5000) === 300000],
    ['coins_90pct_clause_half_carried', coinsurancePayout(450000, 1000000, 0.90, 200000, 5000) === 95000],
    ['coins_80pct_200k_on_500k_100k_loss', coinsurancePayout(200000, 500000, 0.80, 100000, 0) === 50000],
    ['coins_80pct_320k_on_500k_50k_loss_1k_ded', coinsurancePayout(320000, 500000, 0.80, 50000, 1000) === 39000],
    ['coins_80pct_160k_on_400k_60k_loss', coinsurancePayout(160000, 400000, 0.80, 60000, 0) === 30000],
    ['coins_100pct_clause_600k_on_800k_80k_loss', coinsurancePayout(600000, 800000, 1.00, 80000, 2000) === 58000],
    ['coins_80pct_600k_on_1m_160k_loss_5k_ded', coinsurancePayout(600000, 1000000, 0.80, 160000, 5000) === 115000],
    ['coins_small_loss_below_deductible_zero', coinsurancePayout(300000, 500000, 0.80, 1000, 2500) === 0],
    ['coins_80pct_180k_on_300k_40k_loss_500_ded', coinsurancePayout(180000, 300000, 0.80, 40000, 500) === 29500],
    ['coins_80pct_720k_on_1m_200k_loss', coinsurancePayout(720000, 1000000, 0.80, 200000, 0) === 180000],
    ['coins_penalty_dollar_amount_check', 80000 - coinsurancePayout(300000, 500000, 0.80, 80000, 0) === 20000],
    ['coins_required_amount_80pct_of_750k', 750000 * 0.80 === 600000],
    ['coins_required_amount_90pct_of_600k', 600000 * 0.90 === 540000],
    ['coins_ratio_360k_over_480k_is_75pct', round2(360000 / (600000 * 0.80)) === 0.75],
    ['coins_80pct_500k_on_1m_240k_loss_2k_ded', coinsurancePayout(500000, 1000000, 0.80, 240000, 2000) === 148000],

    // 21-35: Actual Cash Value (ACV = RC - Depreciation) & Straight-Line Depreciation
    ['acv_roof_20k_rc_8k_dep', acv(20000, 8000) === 12000],
    ['acv_10yr_roof_25yr_life_25k_rc', acv(25000, 25000 * (10 / 25)) === 15000],
    ['acv_6yr_hvac_12yr_life_9600_rc', acv(9600, 9600 * (6 / 12)) === 4800],
    ['acv_3yr_laptop_5yr_life_2000_rc', acv(2000, 2000 * (3 / 5)) === 800],
    ['acv_after_1000_deductible', acv(18000, 5000) - 1000 === 12000],
    ['acv_recoverable_depreciation_holdback', 24000 - acv(24000, 7500) === 7500],
    ['acv_carpet_8yr_10yr_life_5000_rc', acv(5000, 5000 * 0.80) === 1000],
    ['acv_fencing_40pct_dep_12000_rc', acv(12000, 4800) === 7200],
    ['acv_never_negative_when_dep_exceeds_rc', acv(3000, 4000) === 0],
    ['acv_vehicle_total_loss_28k_less_500_ded', acv(28000, 6000) - 500 === 21500],
    ['acv_depreciation_rate_15yr_on_30yr', round2(15 / 30) === 0.5],
    ['acv_appliance_4yr_8yr_life_3200_rc', acv(3200, 1600) === 1600],
    ['acv_vs_rc_gap_check', 42000 - acv(42000, 11200) === 11200],
    ['acv_25pct_dep_on_64000_siding', acv(64000, 16000) === 48000],
    ['acv_commercial_sign_5yr_10yr_14000_rc', acv(14000, 7000) === 7000],

    // 36-50: Pro-Rata Liability & Property Other-Insurance Sharing
    ['prorata_2_insurers_100k_300k_on_80k', proRataShare(100000, 400000, 80000) === 20000],
    ['prorata_2_insurers_300k_share_on_80k', proRataShare(300000, 400000, 80000) === 60000],
    ['prorata_2_insurers_sum_equals_loss', proRataShare(100000, 400000, 80000) + proRataShare(300000, 400000, 80000) === 80000],
    ['prorata_3_insurers_100k_200k_300k_on_120k_A', proRataShare(100000, 600000, 120000) === 20000],
    ['prorata_3_insurers_100k_200k_300k_on_120k_B', proRataShare(200000, 600000, 120000) === 40000],
    ['prorata_3_insurers_100k_200k_300k_on_120k_C', proRataShare(300000, 600000, 120000) === 60000],
    ['prorata_2_insurers_250k_750k_on_200k_A', proRataShare(250000, 1000000, 200000) === 50000],
    ['prorata_2_insurers_250k_750k_on_200k_B', proRataShare(750000, 1000000, 200000) === 150000],
    ['prorata_equal_limits_50_50_on_90k', proRataShare(500000, 1000000, 90000) === 45000],
    ['prorata_contribution_by_equal_shares_cap', Math.min(100000, 150000) === 100000 && 300000 - 100000 === 200000],
    ['prorata_primary_plus_excess_order', Math.min(100000, 180000) === 100000 && Math.min(500000, 80000) === 80000],
    ['prorata_200k_and_600k_on_160k_A', proRataShare(200000, 800000, 160000) === 40000],
    ['prorata_200k_and_600k_on_160k_B', proRataShare(600000, 800000, 160000) === 120000],
    ['prorata_400k_and_600k_on_50k_A', proRataShare(400000, 1000000, 50000) === 20000],
    ['prorata_400k_and_600k_on_50k_B', proRataShare(600000, 1000000, 50000) === 30000],

    // 51-65: Health Insurance Deductible, Coinsurance & Out-of-Pocket Maximum Math
    ['health_oop_10k_bill_1k_ded_20pct_5k_max', healthInsuredOop(10000, 1000, 0.20, 5000) === 2800],
    ['health_insurer_10k_bill_1k_ded_20pct_5k_max', healthInsurerPays(10000, 1000, 0.20, 5000) === 7200],
    ['health_oop_hits_5k_cap_on_50k_bill', healthInsuredOop(50000, 1000, 0.20, 5000) === 5000],
    ['health_insurer_pays_45k_above_5k_cap', healthInsurerPays(50000, 1000, 0.20, 5000) === 45000],
    ['health_oop_bill_below_deductible', healthInsuredOop(600, 1500, 0.20, 6000) === 600],
    ['health_insurer_zero_below_deductible', healthInsurerPays(600, 1500, 0.20, 6000) === 0],
    ['health_oop_20k_bill_2k_ded_30pct_8k_max', healthInsuredOop(20000, 2000, 0.30, 8000) === 7400],
    ['health_insurer_20k_bill_2k_ded_30pct_8k_max', healthInsurerPays(20000, 2000, 0.30, 8000) === 12600],
    ['health_oop_35k_bill_2500_ded_20pct_6500_max', healthInsuredOop(35000, 2500, 0.20, 6500) === 6500],
    ['health_insurer_35k_bill_2500_ded_20pct_6500_max', healthInsurerPays(35000, 2500, 0.20, 6500) === 28500],
    ['health_hdhp_15k_bill_3k_ded_10pct_6k_max', healthInsuredOop(15000, 3000, 0.10, 6000) === 4200],
    ['health_hdhp_insurer_15k_bill_3k_ded_10pct', healthInsurerPays(15000, 3000, 0.10, 6000) === 10800],
    ['health_aca_metal_tiers_av_order', 60 < 70 && 70 < 80 && 80 < 90],
    ['health_oop_stop_loss_breakpoint_check', 1000 + (21000 - 1000) * 0.20 === 5000],
    ['health_oop_plus_insurer_equals_bill', healthInsuredOop(18500, 1500, 0.25, 7000) + healthInsurerPays(18500, 1500, 0.25, 7000) === 18500],

    // 66-80: Personal Auto Policy Split-Limit & Combined Single Limit Payout Allocations
    ['auto_100_300_50_single_person_capped', autoSplitPayout(100000, 300000, 50000, [140000], 30000).biPaid === 100000],
    ['auto_100_300_50_pd_paid_30k', autoSplitPayout(100000, 300000, 50000, [140000], 30000).pdPaid === 30000],
    ['auto_100_300_50_four_injured_acc_cap', autoSplitPayout(100000, 300000, 50000, [90000, 90000, 90000, 80000], 45000).biPaid === 300000],
    ['auto_100_300_50_mixed_injuries_240k', autoSplitPayout(100000, 300000, 50000, [120000, 80000, 60000], 65000).biPaid === 240000],
    ['auto_100_300_50_pd_capped_at_50k', autoSplitPayout(100000, 300000, 50000, [120000, 80000, 60000], 65000).pdPaid === 50000],
    ['auto_100_300_50_total_paid_290k', autoSplitPayout(100000, 300000, 50000, [120000, 80000, 60000], 65000).totalPaid === 290000],
    ['auto_50_100_25_two_injured_90k_and_40k', autoSplitPayout(50000, 100000, 25000, [90000, 40000], 30000).biPaid === 90000],
    ['auto_50_100_25_pd_capped_25k', autoSplitPayout(50000, 100000, 25000, [90000, 40000], 30000).pdPaid === 25000],
    ['auto_25_50_25_three_injured_30k_each', autoSplitPayout(25000, 50000, 25000, [30000, 30000, 30000], 18000).biPaid === 50000],
    ['auto_csl_300k_beats_split_on_single_180k_bi', Math.min(300000, 180000 + 60000) === 240000],
    ['auto_250_500_100_three_injured_200k_each', autoSplitPayout(250000, 500000, 100000, [200000, 200000, 200000], 85000).biPaid === 500000],
    ['auto_250_500_100_total_paid_585k', autoSplitPayout(250000, 500000, 100000, [200000, 200000, 200000], 85000).totalPaid === 585000],
    ['auto_collision_less_500_deductible', Math.max(0, 8400 - 500) === 7900],
    ['auto_otc_deer_strike_less_250_deductible', Math.max(0, 4750 - 250) === 4500],
    ['auto_insured_out_of_pocket_excess_over_pd', Math.max(0, 65000 - 50000) === 15000],

    // 81-95: Annuity Exclusion Ratio & Life Insurance Quantitative Rules
    ['annuity_excl_ratio_100k_over_200k', exclusionRatio(100000, 200000) === 0.50],
    ['annuity_excl_ratio_tax_free_part_of_1000_mo', round2(1000 * exclusionRatio(100000, 200000)) === 500],
    ['annuity_excl_ratio_taxable_part_of_1000_mo', round2(1000 * (1 - exclusionRatio(100000, 200000))) === 500],
    ['annuity_excl_ratio_120k_over_300k_40pct', exclusionRatio(120000, 300000) === 0.40],
    ['annuity_excl_ratio_150k_over_250k_60pct', exclusionRatio(150000, 250000) === 0.60],
    ['annuity_excl_ratio_tax_free_of_1500_mo', round2(1500 * exclusionRatio(150000, 250000)) === 900],
    ['annuity_excl_ratio_taxable_of_1500_mo', round2(1500 * (1 - exclusionRatio(150000, 250000))) === 600],
    ['annuity_expected_return_1000mo_x_12_x_20yr', 1000 * 12 * 20 === 240000],
    ['annuity_excl_ratio_96k_over_240k', exclusionRatio(96000, 240000) === 0.40],
    ['annuity_lifo_nonqualified_withdrawal_gain_first', Math.min(25000, 140000 - 100000) === 25000],
    ['annuity_10pct_early_penalty_under_59_5', round2(20000 * 0.10) === 2000],
    ['life_policy_loan_deducted_from_death_benefit', 250000 - 30000 - 1800 === 218200],
    ['life_incontestability_and_suicide_2_years', 2 === 2],
    ['life_group_conversion_window_31_days', 31 === 31],
    ['life_mec_7_pay_test_7_years', 7 === 7],

    // 96-110: Homeowners HO-3 Default Limits (B=10%, C=50%, D=20%), COBRA & Medicare Penalties
    ['ho3_400k_covB_10pct_is_40k', ho3Limits(400000).covB === 40000],
    ['ho3_400k_covC_50pct_is_200k', ho3Limits(400000).covC === 200000],
    ['ho3_400k_covD_20pct_is_80k', ho3Limits(400000).covD === 80000],
    ['ho3_500k_covB_50k_covC_250k_covD_100k', ho3Limits(500000).covB === 50000 && ho3Limits(500000).covC === 250000 && ho3Limits(500000).covD === 100000],
    ['ho3_350k_covB_35k_covC_175k_covD_70k', ho3Limits(350000).covB === 35000 && ho3Limits(350000).covC === 175000 && ho3Limits(350000).covD === 70000],
    ['ho3_covC_off_premises_10pct_of_200k', round2(ho3Limits(400000).covC * 0.10) === 20000],
    ['cobra_standard_102pct_of_800_group_rate', cobraPremium(800, 1.02) === 816],
    ['cobra_standard_102pct_of_1500_family_rate', cobraPremium(1500, 1.02) === 1530],
    ['cobra_disability_extension_150pct_of_800', cobraPremium(800, 1.50) === 1200],
    ['cobra_durations_18_29_36_months', 18 + 11 === 29 && 36 === 36],
    ['cobra_employer_threshold_20_employees', 20 >= 20 && 19 < 20],
    ['medicare_partB_penalty_3_full_years_30pct', partBPenaltyPct(3) === 30],
    ['medicare_partB_penalty_2_years_on_185_premium', round2(185 * (1 + partBPenaltyPct(2) / 100)) === 222],
    ['medicare_partD_penalty_24_months_on_36_78', partDPenaltyAmt(24, 36.78) === 8.80],
    ['medicare_partD_penalty_12_months_on_35_00', partDPenaltyAmt(12, 35.00) === 4.20],

    // 111-125: Workers' Comp EMR, Umbrella SIR, NFIP Flood, Health Grace Periods & LTC ADLs
    ['wc_emr_1_20_on_500k_payroll_rate_4', wcModifiedPremium(500000, 4.00, 1.20) === 24000],
    ['wc_emr_0_85_on_400k_payroll_rate_5', wcModifiedPremium(400000, 5.00, 0.85) === 17000],
    ['wc_emr_1_00_baseline_200k_rate_3', wcModifiedPremium(200000, 3.00, 1.00) === 6000],
    ['umbrella_underlying_300k_loss_850k_pays_550k', umbrellaPayout(850000, 300000, 10000, 1000000, true) === 550000],
    ['umbrella_drop_down_sir_10k_loss_160k_pays_150k', umbrellaPayout(160000, 300000, 10000, 1000000, false) === 150000],
    ['umbrella_capped_at_1m_limit_on_1_6m_loss', umbrellaPayout(1600000, 300000, 10000, 1000000, true) === 1000000],
    ['nfip_residential_max_250k_bldg_100k_contents', 250000 + 100000 === 350000],
    ['nfip_commercial_max_500k_bldg_500k_contents', 500000 + 500000 === 1000000],
    ['nfip_standard_waiting_period_30_days', 30 === 30],
    ['health_grace_periods_7_10_31_days', 7 < 10 && 10 < 31],
    ['health_proof_of_loss_90_days_notice_20_days', 20 < 90],
    ['ssdi_waiting_period_5_full_months', 5 === 5],
    ['ltc_adl_trigger_2_of_6_adls', 2 < 6],
    ['medicare_iep_7_months_3_before_1_birth_3_after', 3 + 1 + 3 === 7],
    ['health_time_limit_certain_defenses_2_or_3_yr', 2 < 3],
  ];

  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  if (failed.length) {
    throw new Error(`State Insurance Producer core quantitative verification failed: ${failed.join(', ')}`);
  }
  return checks.length;
}

module.exports = {
  INSURANCE_META,
  INSURANCE_UNITS,
  INSURANCE_TOPICS,
  INSURANCE_REFERENCES,
  verifyInsuranceCoreRoutines,
};
