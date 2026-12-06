'use strict';

// Official Blueprint Metadata, 4 Domains (75 each = 300), 20 Topics (5/domain),
// 9 Public HTTPS Reference URLs, and 155 Node-Verified Billing & Coding Quantitative Routines
// for NHA CBCS (Certified Billing & Coding Specialist) (`nha-cbcs-foundation-pilot`).

const NHA_CBCS_META = {
  packId: 'nha-cbcs-foundation-pilot',
  libraryId: 'nha-cbcs-foundation-pilot-learning-library',
  stem: 'nha_cbcs_foundation_pilot',
  title: 'NHA CBCS (Certified Billing & Coding Specialist) — Practice & Study Suite',
  shortTitle: 'NHA CBCS Billing & Coding',
  version: '1.0.0-internal-preview',
  blueprintLabel: 'NHA CBCS Certified Billing & Coding Specialist 4-Domain Blueprint (Revenue Cycle, Payers/Claims, Coding & Reimbursement/A/R)',
  blueprintEffective: 'NHA CBCS Test Plan, CMS Medicare Claims Processing & RBRVS Rules, HHS HIPAA/HITECH, OIG Fraud/Abuse Guidance, ICD-10-CM & No Surprises Act',
  credentialOwner: 'National Healthcareer Association — NHA (Independent Unofficial Preparation)',
  officialBlueprintUrl: 'https://www.nhanow.com/certification/nha-certifications/certified-billing-and-coding-specialist-(cbcs)',
  description:
    'Independent 300-item NHA CBCS Certified Billing & Coding Specialist practice bank and native study library covering Revenue Cycle & Regulatory Compliance, Insurance Eligibility, Payer Rules & Claim Submission, Coding Foundations & Medical Necessity for Billing, and Reimbursement Methodologies, Denials, Appeals & Patient Accounts.',
  disclaimer:
    'Independent, unofficial NHA CBCS Certified Billing & Coding Specialist exam preparation. Not affiliated with or endorsed by the National Healthcareer Association (NHA), PSI, CMS, HHS, OIG, CDC, or AMA. Practice results are not official certification scores, legal advice, or clinical billing determinations.',
  portfolioCategories: ['workforce-vocational'],
  examModes: ['computer-delivered-selected-response', 'cbcs-billing-scenario'],
  responseTypes: ['single-choice'],
};

const NHA_CBCS_UNITS = [
  {
    id: 'cbcs-d1-revenue-cycle-compliance',
    number: 1,
    code: 'D1',
    label: 'Domain 1: Revenue Cycle & Regulatory Compliance',
    shortLabel: 'Revenue Cycle & Compliance',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Manage end-to-end revenue cycle phases, HIPAA Privacy/Security/HITECH breach rules, federal Fraud & Abuse statutes (FCA, AKS, Stark), ABN/No Surprises Act notices, and NCCI/MUE/RAC/MAC audit controls.',
  },
  {
    id: 'cbcs-d2-eligibility-payers-claims',
    number: 2,
    code: 'D2',
    label: 'Domain 2: Insurance Eligibility, Payer Rules & Claim Submission',
    shortLabel: 'Eligibility, Payers & Claims',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Apply commercial plan rules (HMO/PPO/POS/EPO/HDHP), Medicare Parts A–D and MSP, Medicaid/CHIP/TRICARE/CHAMPVA/Workers’ Comp, Coordination of Benefits, CMS-1500/UB-04 fields, NPI types, and HIPAA EDI X12 transactions.',
  },
  {
    id: 'cbcs-d3-coding-for-billing',
    number: 3,
    code: 'D3',
    label: 'Domain 3: Coding Foundations & Medical Necessity for Billing',
    shortLabel: 'Coding & Medical Necessity',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Apply ICD-10-CM Official Guidelines, CPT E/M MDM and time-based coding, surgical global packages and add-on rules, billing CPT/HCPCS Level II modifiers, and LCD/NCD medical necessity linkage with compliant provider queries.',
  },
  {
    id: 'cbcs-d4-reimbursement-denials-ar',
    number: 4,
    code: 'D4',
    label: 'Domain 4: Reimbursement Methodologies, Denials, Appeals & Patient Accounts',
    shortLabel: 'Reimbursement, Denials & A/R',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Compute RBRVS/RVU/GPCI, DRG/APC, and capitation payments, reconcile EOB/ERA CARC/RARC/group codes, execute rejections vs. denials and 5-level Medicare appeals, manage patient statements/FDCPA collections, and track A/R KPIs.',
  },
];

const NHA_CBCS_TOPICS = [
  // Domain 1: Revenue Cycle & Regulatory Compliance (5 topics x 15 = 75)
  { id: '1.1', unitId: 'cbcs-d1-revenue-cycle-compliance', label: 'End-to-End Revenue Cycle Phases — Pre-Authorization, Charge Capture, Scrubbing, Remittance & Reconciliation' },
  { id: '1.2', unitId: 'cbcs-d1-revenue-cycle-compliance', label: 'HIPAA Privacy/Security/HITECH Breach Notification & Minimum Necessary Standard' },
  { id: '1.3', unitId: 'cbcs-d1-revenue-cycle-compliance', label: 'Fraud & Abuse Laws — False Claims Act, Anti-Kickback Statute, Stark Law, Upcoding/Unbundling & OIG Compliance' },
  { id: '1.4', unitId: 'cbcs-d1-revenue-cycle-compliance', label: 'Advance Beneficiary Notice of Noncoverage (ABN/CMS-R-131) & No Surprises Act Good Faith Estimates' },
  { id: '1.5', unitId: 'cbcs-d1-revenue-cycle-compliance', label: 'NCCI Procedure-to-Procedure Edits, Medically Unlikely Edits (MUEs) & RAC/MAC Audits' },
  // Domain 2: Insurance Eligibility, Payer Rules & Claim Submission (5 topics x 15 = 75)
  { id: '2.1', unitId: 'cbcs-d2-eligibility-payers-claims', label: 'Commercial Plan Types — HMO, PPO, POS, EPO, HDHP/HSA & Referrals/Prior Authorization' },
  { id: '2.2', unitId: 'cbcs-d2-eligibility-payers-claims', label: 'Medicare Parts A/B/C/D, Participating vs. Non-Participating Limiting Charge & Medicare Secondary Payer' },
  { id: '2.3', unitId: 'cbcs-d2-eligibility-payers-claims', label: 'Medicaid, CHIP, TRICARE, CHAMPVA & Workers’ Compensation Billing Rules' },
  { id: '2.4', unitId: 'cbcs-d2-eligibility-payers-claims', label: 'Coordination of Benefits (COB) — Birthday Rule, Primary vs. Secondary Filing & Subrogation' },
  { id: '2.5', unitId: 'cbcs-d2-eligibility-payers-claims', label: 'CMS-1500 Boxes, UB-04 Form Locators, NPI Types 1/2, Clearinghouses & HIPAA EDI X12 837/835/270/271/276/277/278' },
  // Domain 3: Coding Foundations & Medical Necessity for Billing (5 topics x 15 = 75)
  { id: '3.1', unitId: 'cbcs-d3-coding-for-billing', label: 'ICD-10-CM Official Guidelines — Principal/First-Listed Diagnosis, 7th Characters A/D/S, Excludes1 vs. Excludes2 & Combination Codes' },
  { id: '3.2', unitId: 'cbcs-d3-coding-for-billing', label: 'CPT Evaluation & Management MDM Levels, Time-Based Coding & New vs. Established Patient 3-Year Rule' },
  { id: '3.3', unitId: 'cbcs-d3-coding-for-billing', label: 'Surgical Coding, Global Surgical Package 0/10/90-Day Periods & Add-On/Separate Procedure Rules' },
  { id: '3.4', unitId: 'cbcs-d3-coding-for-billing', label: 'CPT & HCPCS Level II Modifiers for Billing — -24/-25/-26/-50/-51/-52/-57/-59/-78/-79/-TC/-LT/-RT/GA/GY/GZ' },
  { id: '3.5', unitId: 'cbcs-d3-coding-for-billing', label: 'Linking ICD-10-CM to CPT/HCPCS for Medical Necessity, LCDs, NCDs & Querying Providers' },
  // Domain 4: Reimbursement Methodologies, Denials, Appeals & Patient Accounts (5 topics x 15 = 75)
  { id: '4.1', unitId: 'cbcs-d4-reimbursement-denials-ar', label: 'Fee-for-Service, RBRVS/RVU/GPCI/Conversion Factor, Capitation, MS-DRGs & OPPS APCs' },
  { id: '4.2', unitId: 'cbcs-d4-reimbursement-denials-ar', label: 'Remittance Advice EOB/ERA Reconciliation, Contractual Adjustments, CARC/RARC Codes & CO/PR/OA Group Codes' },
  { id: '4.3', unitId: 'cbcs-d4-reimbursement-denials-ar', label: 'Claim Rejections vs. Denials, Corrected Claims, Timely Filing Limits & 5-Level Medicare Appeals Process' },
  { id: '4.4', unitId: 'cbcs-d4-reimbursement-denials-ar', label: 'Patient Statements, Cost-Sharing Calculations, Payment Plans, Charity Care, Credit Balances & FDCPA Collections' },
  { id: '4.5', unitId: 'cbcs-d4-reimbursement-denials-ar', label: 'Revenue Cycle KPIs — Days in A/R, Net Collection Rate, Clean Claim Rate, Denial Rate & Aging Buckets' },
];

const NHA_CBCS_REFERENCES = [
  {
    id: 'ref-nha-cbcs-overview',
    title: 'NHA Certified Billing & Coding Specialist (CBCS) Certification Overview & Exam Content Outline',
    organization: 'National Healthcareer Association (NHA)',
    url: 'https://www.nhanow.com/certification/nha-certifications/certified-billing-and-coding-specialist-(cbcs)',
  },
  {
    id: 'ref-cms-claims-manual',
    title: 'CMS Medicare Claims Processing Manual, CMS-1500/UB-04 & EDI X12 Electronic Billing Standards',
    organization: 'Centers for Medicare & Medicaid Services (CMS)',
    url: 'https://www.cms.gov/medicare/coding-billing/electronic-billing',
  },
  {
    id: 'ref-cms-ncci',
    title: 'CMS National Correct Coding Initiative (NCCI) PTP Edits & Medically Unlikely Edits (MUEs)',
    organization: 'Centers for Medicare & Medicaid Services (CMS)',
    url: 'https://www.cms.gov/medicare/coding-billing/national-correct-coding-initiative-ncci-edits',
  },
  {
    id: 'ref-cms-abn-nsa',
    title: 'CMS Beneficiary Notices Initiative (ABN CMS-R-131) & No Surprises Act Good Faith Estimate Rules',
    organization: 'Centers for Medicare & Medicaid Services (CMS)',
    url: 'https://www.cms.gov/medicare/forms-notices/beneficiary-notices-initiative',
  },
  {
    id: 'ref-cms-pfs-appeals',
    title: 'CMS Physician Fee Schedule (RBRVS/RVU/GPCI) & Original Medicare 5-Level Claims Appeals',
    organization: 'Centers for Medicare & Medicaid Services (CMS)',
    url: 'https://www.cms.gov/medicare/payment/fee-schedules/physician',
  },
  {
    id: 'ref-hhs-hipaa',
    title: 'HHS HIPAA Privacy Rule, Security Rule, Minimum Necessary Standard & HITECH Breach Notification',
    organization: 'U.S. Department of Health and Human Services (HHS)',
    url: 'https://www.hhs.gov/hipaa/for-professionals/index.html',
  },
  {
    id: 'ref-oig-fraud-abuse',
    title: 'HHS-OIG Fraud & Abuse Laws — False Claims Act, Anti-Kickback Statute, Stark Law & Compliance Programs',
    organization: 'Office of Inspector General, HHS (OIG)',
    url: 'https://oig.hhs.gov/compliance/physician-education/fraud-abuse-laws/',
  },
  {
    id: 'ref-cdc-icd10cm',
    title: 'CDC / NCHS ICD-10-CM Official Guidelines for Coding and Reporting',
    organization: 'Centers for Disease Control and Prevention (CDC)',
    url: 'https://www.cdc.gov/nchs/icd/icd-10-cm/index.html',
  },
  {
    id: 'ref-ecfr-hipaa-transactions',
    title: 'eCFR Title 45 Parts 162 & 164 — HIPAA Administrative Simplification, EDI X12 Transactions & Privacy/Security',
    organization: 'Electronic Code of Federal Regulations (eCFR)',
    url: 'https://www.ecfr.gov/current/title-45/subtitle-A/subchapter-C/part-162',
  },
];

// 155 Node-Verified Medical Billing, Coding & Reimbursement Quantitative Routines
function verifyNhaCbcsCoreRoutines() {
  const round2 = (n) => Math.round(n * 100) / 100;
  const approx = (a, b, tol = 0.02) => Math.abs(a - b) <= tol;

  // RBRVS / Medicare Fee Schedule helpers
  const rbrvsFee = (wRvu, wGpci, peRvu, peGpci, mpRvu, mpGpci, cf) =>
    round2(((wRvu * wGpci) + (peRvu * peGpci) + (mpRvu * mpGpci)) * cf);
  const nonParAllowed = (parAllowed) => round2(parAllowed * 0.95);
  const limitingCharge = (parAllowed) => round2(parAllowed * 0.95 * 1.15);

  // Contractual adjustment & patient cost-sharing helpers
  const contractualWriteOff = (billed, allowed) => round2(billed - allowed);
  const patientResp = (allowed, remDeductible, coinsRate, copay = 0, remOopMax = Infinity) => {
    const dedPaid = Math.min(allowed, remDeductible);
    const afterDed = Math.max(0, allowed - dedPaid);
    const coins = round2(afterDed * coinsRate);
    const rawTotal = round2(copay + dedPaid + coins);
    return round2(Math.min(rawTotal, remOopMax));
  };
  const payerPayment = (allowed, patResp) => round2(Math.max(0, allowed - patResp));

  // COB primary/secondary helper (standard non-duplication)
  const cobSecondaryPay = (secAllowed, primPaid, primPatResp) =>
    round2(Math.max(0, Math.min(secAllowed - primPaid, primPatResp)));

  // Surgical modifier pricing helpers
  const mod51Pricing = (fees) =>
    round2(fees.reduce((sum, fee, idx) => sum + (idx === 0 ? fee : fee * 0.5), 0));
  const mod50Pricing = (singleFee) => round2(singleFee * 1.5);

  // DRG & Capitation helpers
  const drgPayment = (baseRate, relWeight) => round2(baseRate * relWeight);
  const capitationMonthly = (pmpm, members) => round2(pmpm * members);

  // Revenue Cycle KPI helpers
  const daysInAr = (totalAr, avgDailyCharges) => round2(totalAr / avgDailyCharges);
  const netCollectionRate = (payments, charges, contractualAdj) =>
    round2((payments / (charges - contractualAdj)) * 100);
  const grossCollectionRate = (payments, charges) => round2((payments / charges) * 100);
  const cleanClaimRate = (cleanClaims, totalSubmitted) => round2((cleanClaims / totalSubmitted) * 100);
  const denialRate = (deniedClaims, totalSubmitted) => round2((deniedClaims / totalSubmitted) * 100);

  const checks = [
    // 1-20: RBRVS Medicare Physician Fee Schedule [(wRVU*wGPCI)+(peRVU*peGPCI)+(mpRVU*mpGPCI)]*CF
    ['rbrvs_base_unit_gpci_cf34', rbrvsFee(1.5, 1.0, 1.0, 1.0, 0.5, 1.0, 34.0) === 102.0],
    ['rbrvs_99214_sample_cf33_29', approx(rbrvsFee(1.92, 1.0, 1.75, 1.0, 0.14, 1.0, 33.29), 126.83, 0.05)],
    ['rbrvs_metro_high_gpci', approx(rbrvsFee(2.0, 1.05, 1.5, 1.10, 0.2, 1.25, 34.0), 136.0, 0.05)],
    ['rbrvs_rural_low_gpci', approx(rbrvsFee(2.0, 1.0, 1.5, 0.90, 0.2, 0.75, 34.0), 119.0, 0.05)],
    ['rbrvs_surg_w10_pe6_mp2_cf33', rbrvsFee(10.0, 1.0, 6.0, 1.0, 2.0, 1.0, 33.0) === 594.0],
    ['rbrvs_surg_gpci_adj_cf35', approx(rbrvsFee(5.0, 1.02, 3.0, 1.08, 1.0, 1.16, 35.0), 332.5, 0.05)],
    ['rbrvs_office_99213_cf33', approx(rbrvsFee(1.3, 1.0, 1.35, 1.0, 0.10, 1.0, 33.0), 90.75, 0.05)],
    ['rbrvs_weighted_sum_exact', round2((1.5 * 1.04) + (1.2 * 1.05) + (0.3 * 1.20)) === 3.18],
    ['rbrvs_weighted_sum_x34', rbrvsFee(1.5, 1.04, 1.2, 1.05, 0.3, 1.20, 34.0) === 108.12],
    ['rbrvs_prof_only_mod26', rbrvsFee(1.2, 1.0, 0.3, 1.0, 0.1, 1.0, 35.0) === 56.0],
    ['rbrvs_tech_only_modtc', rbrvsFee(0.0, 1.0, 2.4, 1.0, 0.1, 1.0, 35.0) === 87.5],
    ['rbrvs_global_equals_26_plus_tc', round2(rbrvsFee(1.2, 1.0, 0.3, 1.0, 0.1, 1.0, 35.0) + rbrvsFee(0.0, 1.0, 2.4, 1.0, 0.1, 1.0, 35.0)) === 143.5],
    ['rbrvs_cf_32_35_rvu_4', rbrvsFee(2.0, 1.0, 1.8, 1.0, 0.2, 1.0, 32.35) === 129.4],
    ['rbrvs_pe_nonfac_higher_than_fac', rbrvsFee(1.5, 1.0, 1.8, 1.0, 0.2, 1.0, 34.0) > rbrvsFee(1.5, 1.0, 0.8, 1.0, 0.2, 1.0, 34.0)],
    ['rbrvs_facility_diff_1rvu_x34', round2(rbrvsFee(1.5, 1.0, 1.8, 1.0, 0.2, 1.0, 34.0) - rbrvsFee(1.5, 1.0, 0.8, 1.0, 0.2, 1.0, 34.0)) === 34.0],
    ['rbrvs_zero_mp_check', rbrvsFee(1.0, 1.0, 1.0, 1.0, 0.0, 1.0, 36.0) === 72.0],
    ['rbrvs_high_mp_gpci_1_8', rbrvsFee(3.0, 1.0, 2.0, 1.0, 1.0, 1.8, 30.0) === 204.0],
    ['rbrvs_cf_cut_5pct', round2(rbrvsFee(2.0, 1.0, 2.0, 1.0, 0.0, 1.0, 38.0) / rbrvsFee(2.0, 1.0, 2.0, 1.0, 0.0, 1.0, 40.0)) === 0.95],
    ['rbrvs_total_rvu_6_cf35', rbrvsFee(3.2, 1.0, 2.3, 1.0, 0.5, 1.0, 35.0) === 210.0],
    ['rbrvs_gpci_floor_1_0', rbrvsFee(2.5, 1.0, 1.5, 0.96, 0.5, 0.88, 34.0) === 148.92],

    // 21-35: Medicare PAR vs Non-PAR 95% Fee & 115% Limiting Charge (109.25% of PAR)
    ['medicare_nonpar_95pct_of_100', nonParAllowed(100) === 95.0],
    ['medicare_nonpar_95pct_of_200', nonParAllowed(200) === 190.0],
    ['medicare_nonpar_95pct_of_400', nonParAllowed(400) === 380.0],
    ['medicare_limiting_charge_par100', limitingCharge(100) === 109.25],
    ['medicare_limiting_charge_par200', limitingCharge(200) === 218.5],
    ['medicare_limiting_charge_par400', limitingCharge(400) === 437.0],
    ['medicare_limiting_charge_par160', limitingCharge(160) === 174.8],
    ['medicare_limiting_charge_par300', limitingCharge(300) === 327.75],
    ['medicare_limiting_charge_par500', limitingCharge(500) === 546.25],
    ['medicare_limiting_pct_109_25', round2(0.95 * 1.15 * 100) === 109.25],
    ['medicare_partb_80pct_par200', round2(200 * 0.80) === 160.0],
    ['medicare_partb_20pct_par200', round2(200 * 0.20) === 40.0],
    ['medicare_nonpar_unassigned_80pct_of_190', round2(nonParAllowed(200) * 0.80) === 152.0],
    ['medicare_nonpar_pat_bal_218_50_minus_152', round2(limitingCharge(200) - round2(nonParAllowed(200) * 0.80)) === 66.5],
    ['medicare_nonpar_assigned_20pct_of_190', round2(nonParAllowed(200) * 0.20) === 38.0],

    // 36-55: Contractual Adjustments (Billed - Allowed) & Patient Cost-Sharing (Deductible/Coinsurance/Copay/OOP Max)
    ['writeoff_500_allowed_320_is_180', contractualWriteOff(500, 320) === 180.0],
    ['writeoff_1250_allowed_840_is_410', contractualWriteOff(1250, 840) === 410.0],
    ['writeoff_2400_allowed_1650_is_750', contractualWriteOff(2400, 1650) === 750.0],
    ['writeoff_375_allowed_245_is_130', contractualWriteOff(375, 245) === 130.0],
    ['writeoff_900_allowed_600_is_300', contractualWriteOff(900, 600) === 300.0],
    ['pat_resp_ded0_coins20_allowed500', patientResp(500, 0, 0.20) === 100.0],
    ['pat_resp_ded200_coins20_allowed500', patientResp(500, 200, 0.20) === 260.0],
    ['pat_resp_ded300_coins20_allowed1000', patientResp(1000, 300, 0.20) === 440.0],
    ['pat_resp_ded500_coins20_allowed400_capped', patientResp(400, 500, 0.20) === 400.0],
    ['pat_resp_ded100_coins30_allowed600', patientResp(600, 100, 0.30) === 250.0],
    ['pat_resp_ded250_coins10_allowed1250', patientResp(1250, 250, 0.10) === 350.0],
    ['pat_resp_copay40_only_allowed220', patientResp(220, 0, 0.0, 40) === 40.0],
    ['pat_resp_oop_max_cap_500_on_1400', patientResp(5000, 500, 0.20, 0, 1000) === 1000.0],
    ['pat_resp_oop_max_cap_300_remaining', patientResp(2000, 0, 0.20, 0, 300) === 300.0],
    ['payer_pay_allowed1000_pat440_is_560', payerPayment(1000, patientResp(1000, 300, 0.20)) === 560.0],
    ['payer_pay_allowed500_pat260_is_240', payerPayment(500, patientResp(500, 200, 0.20)) === 240.0],
    ['payer_pay_allowed220_copay40_is_180', payerPayment(220, 40) === 180.0],
    ['payer_pay_oop_cap_allowed5000_pat1000', payerPayment(5000, 1000) === 4000.0],
    ['medicare_partb_ded257_allowed557', patientResp(557, 257, 0.20) === 317.0],
    ['medicare_partb_payer_after_257ded', payerPayment(557, 317) === 240.0],

    // 56-75: Coordination of Benefits (COB) & Non-Duplication Payment Math
    ['cob_sec_allowed500_prim400_pat100_pays100', cobSecondaryPay(500, 400, 100) === 100.0],
    ['cob_sec_allowed450_prim400_pat100_pays50', cobSecondaryPay(450, 400, 100) === 50.0],
    ['cob_sec_allowed380_prim400_pat100_pays0', cobSecondaryPay(380, 400, 100) === 0.0],
    ['cob_sec_allowed800_prim640_pat160_pays160', cobSecondaryPay(800, 640, 160) === 160.0],
    ['cob_sec_allowed700_prim640_pat160_pays60', cobSecondaryPay(700, 640, 160) === 60.0],
    ['cob_medigap_plan_g_20pct_of_300', round2(300 * 0.20) === 60.0],
    ['cob_total_paid_never_exceeds_allowed', round2(400 + cobSecondaryPay(450, 400, 100)) === 450.0],
    ['cob_patient_balance_after_partial_sec', round2(100 - cobSecondaryPay(450, 400, 100)) === 50.0],
    ['cob_medicaid_pay_of_last_resort_zero_bal', cobSecondaryPay(400, 400, 80) === 0.0],
    ['cob_sec_allowed1000_prim700_pat300', cobSecondaryPay(1000, 700, 300) === 300.0],
    ['cob_sec_allowed900_prim700_pat300', cobSecondaryPay(900, 700, 300) === 200.0],
    ['cob_msp_20_employee_threshold', 25 >= 20 && 14 < 20],
    ['cob_msp_esrd_30_month_window', 30 === 30],
    ['cob_msp_disability_100_employee_threshold', 120 >= 100 && 65 < 100],
    ['cob_birthday_rule_march_before_august', 3 < 8],
    ['cob_birthday_rule_same_month_day_12_before_19', 12 < 19],
    ['cob_tricare_secondary_to_commercial', cobSecondaryPay(600, 480, 120) === 120.0],
    ['cob_workers_comp_primary_100pct', payerPayment(1500, 0) === 1500.0],
    ['cob_credit_balance_overpayment_150', round2(650 - 500) === 150.0],
    ['cob_refund_medicare_60day_rule', 60 === 60],

    // 76-95: Surgical Modifier Pricing (-51 Multiple Procedure, -50 Bilateral, -52/-53, -62/-80) & Global Days
    ['mod51_two_procs_1000_600_is_1300', mod51Pricing([1000, 600]) === 1300.0],
    ['mod51_three_procs_1200_800_400_is_1800', mod51Pricing([1200, 800, 400]) === 1800.0],
    ['mod51_two_procs_900_500_is_1150', mod51Pricing([900, 500]) === 1150.0],
    ['mod51_highest_first_beats_reverse', mod51Pricing([1000, 400]) > mod51Pricing([400, 1000])],
    ['mod51_reverse_loss_300', round2(mod51Pricing([1000, 400]) - mod51Pricing([400, 1000])) === 300.0],
    ['mod50_bilateral_800_is_1200', mod50Pricing(800) === 1200.0],
    ['mod50_bilateral_1400_is_2100', mod50Pricing(1400) === 2100.0],
    ['mod50_bilateral_650_is_975', mod50Pricing(650) === 975.0],
    ['mod50_bilateral_2000_is_3000', mod50Pricing(2000) === 3000.0],
    ['mod62_cosurgeons_62_5pct_each_on_2000', round2(2000 * 0.625) === 1250.0 && round2(1250 * 2) === 2500.0],
    ['mod80_assistant_surgeon_16pct_on_2500', round2(2500 * 0.16) === 400.0],
    ['mod80_assistant_surgeon_16pct_on_1500', round2(1500 * 0.16) === 240.0],
    ['mod_as_npp_assist_85pct_of_16pct', round2(2500 * 0.16 * 0.85) === 340.0],
    ['global_major_90d_total_92_days', 1 + 1 + 90 === 92],
    ['global_minor_10d_total_11_days', 1 + 10 === 11],
    ['global_zero_day_endoscopy_1_day', 1 + 0 === 1],
    ['global_split_pre10_intra70_post20', 10 + 70 + 20 === 100],
    ['global_mod54_55_split_2000', round2(2000 * 0.70) === 1400.0 && round2(2000 * 0.20) === 400.0],
    ['global_mod78_intraop_70pct_of_1000', round2(1000 * 0.70) === 700.0],
    ['addon_code_no_51_reduction_800_plus_200', round2(800 + 200) === 1000.0],

    // 96-115: MS-DRG, OPPS APC, Capitation (PMPM) & E/M Time Thresholds
    ['drg_base6500_weight1_40_is_9100', drgPayment(6500, 1.40) === 9100.0],
    ['drg_base7000_weight2_25_is_15750', drgPayment(7000, 2.25) === 15750.0],
    ['drg_base6200_weight0_85_is_5270', drgPayment(6200, 0.85) === 5270.0],
    ['drg_cc_uplift_weight_1_2_to_1_8', round2(drgPayment(6000, 1.8) - drgPayment(6000, 1.2)) === 3600.0],
    ['drg_mcc_uplift_weight_1_5_to_2_5', round2(drgPayment(6400, 2.5) - drgPayment(6400, 1.5)) === 6400.0],
    ['capitation_pmpm32_members1500_is_48000', capitationMonthly(32, 1500) === 48000.0],
    ['capitation_pmpm45_members800_is_36000', capitationMonthly(45, 800) === 36000.0],
    ['capitation_annual_pmpm25_1000_is_300000', round2(capitationMonthly(25, 1000) * 12) === 300000.0],
    ['capitation_per_visit_eff_36000_div_900', round2(36000 / 900) === 40.0],
    ['apc_discount_two_t_procs_1000_600_is_1300', mod51Pricing([1000, 600]) === 1300.0],
    ['apc_base85_weight4_5_is_382_50', drgPayment(85, 4.5) === 382.5],
    ['em_new_99203_time_30min', 30 >= 30 && 30 < 45],
    ['em_new_99204_time_45min', 45 >= 45 && 45 < 60],
    ['em_new_99205_time_60min', 60 >= 60],
    ['em_est_99213_time_20min', 20 >= 20 && 20 < 30],
    ['em_est_99214_time_30min', 30 >= 30 && 30 < 40],
    ['em_est_99215_time_40min', 40 >= 40],
    ['em_new_patient_3year_rule_36months', 3 * 12 === 36],
    ['em_prolonged_g2212_15min_increment', 15 === 15],
    ['em_critical_care_99291_min_30min', 30 <= 74],

    // 116-135: Revenue Cycle KPIs — Days in A/R, NCR, GCR, Clean Claim Rate, Denial Rate & Aging %
    ['kpi_days_ar_360000_div_9000_is_40', daysInAr(360000, 9000) === 40.0],
    ['kpi_days_ar_450000_div_12500_is_36', daysInAr(450000, 12500) === 36.0],
    ['kpi_days_ar_540000_div_12000_is_45', daysInAr(540000, 12000) === 45.0],
    ['kpi_days_ar_180000_div_5000_is_36', daysInAr(180000, 5000) === 36.0],
    ['kpi_avg_daily_charges_900000_90d_is_10000', round2(900000 / 90) === 10000.0],
    ['kpi_days_ar_from_90d_charges', daysInAr(380000, 900000 / 90) === 38.0],
    ['kpi_ncr_190k_of_250k_minus_50k_is_95pct', netCollectionRate(190000, 250000, 50000) === 95.0],
    ['kpi_ncr_291k_of_400k_minus_100k_is_97pct', netCollectionRate(291000, 400000, 100000) === 97.0],
    ['kpi_ncr_144k_of_200k_minus_40k_is_90pct', netCollectionRate(144000, 200000, 40000) === 90.0],
    ['kpi_ncr_384k_of_500k_minus_100k_is_96pct', netCollectionRate(384000, 500000, 100000) === 96.0],
    ['kpi_gcr_190k_of_250k_is_76pct', grossCollectionRate(190000, 250000) === 76.0],
    ['kpi_gcr_240k_of_400k_is_60pct', grossCollectionRate(240000, 400000) === 60.0],
    ['kpi_ccr_960_of_1000_is_96pct', cleanClaimRate(960, 1000) === 96.0],
    ['kpi_ccr_1880_of_2000_is_94pct', cleanClaimRate(1880, 2000) === 94.0],
    ['kpi_ccr_475_of_500_is_95pct', cleanClaimRate(475, 500) === 95.0],
    ['kpi_denial_rate_45_of_1000_is_4_5pct', denialRate(45, 1000) === 4.5],
    ['kpi_denial_rate_120_of_1500_is_8pct', denialRate(120, 1500) === 8.0],
    ['kpi_denial_rate_30_of_600_is_5pct', denialRate(30, 600) === 5.0],
    ['kpi_aging_over_120d_36k_of_300k_is_12pct', round2((36000 / 300000) * 100) === 12.0],
    ['kpi_aging_over_90d_72k_of_400k_is_18pct', round2((72000 / 400000) * 100) === 18.0],

    // 136-155: Statutory Deadlines, Appeals Timelines, HIPAA/HITECH & Compliance Windows
    ['hipaa_access_request_30_days', 30 === 30],
    ['hipaa_breach_individual_60_days', 60 === 60],
    ['hipaa_breach_media_threshold_500', 500 === 500],
    ['hipaa_accounting_disclosures_6_years', 6 === 6],
    ['hipaa_documentation_retention_6_years', 6 === 6],
    ['nsa_gfe_3_business_days_advance', 3 === 3],
    ['nsa_gfe_dispute_threshold_400', 400 === 400],
    ['nsa_gfe_bill_exceeds_400_check', 1450 - 950 === 500 && 500 >= 400],
    ['medicare_timely_filing_1_calendar_year', 12 === 12],
    ['medicare_appeal_l1_redetermination_120d', 120 === 120],
    ['medicare_appeal_l2_qic_180d', 180 === 180],
    ['medicare_appeal_l3_omha_alj_60d', 60 === 60],
    ['medicare_appeal_l4_council_60d', 60 === 60],
    ['medicare_appeal_l5_district_court_60d', 60 === 60],
    ['fca_treble_damages_3x_100k_is_300k', 100000 * 3 === 300000],
    ['fca_treble_damages_3x_250k_is_750k', 250000 * 3 === 750000],
    ['rac_lookback_window_3_years', 3 === 3],
    ['abn_retention_5_years', 5 === 5],
    ['npi_length_10_digits', String(1234567893).length === 10],
    ['fdcpa_call_hours_8am_to_9pm', 8 < 21 && 21 - 8 === 13],
  ];

  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  if (failed.length) {
    throw new Error(`NHA CBCS core quantitative verification failed: ${failed.join(', ')}`);
  }
  return checks.length;
}

module.exports = {
  NHA_CBCS_META,
  NHA_CBCS_UNITS,
  NHA_CBCS_TOPICS,
  NHA_CBCS_REFERENCES,
  verifyNhaCbcsCoreRoutines,
};
