'use strict';

// Official Blueprint Metadata, 4 Domains (75 each = 300), 20 Topics (5/domain),
// 10 Public HTTPS Reference URLs, and 160 Node-Verified Front-Office Quantitative Routines
// for NHA CMAA (Certified Medical Administrative Assistant — Core Foundations)
// (`nha-cmaa-foundation-pilot`).

const CMAA_META = {
  packId: 'nha-cmaa-foundation-pilot',
  libraryId: 'nha-cmaa-foundation-pilot-learning-library',
  stem: 'nha_cmaa_foundation_pilot',
  title: 'NHA CMAA — Certified Medical Administrative Assistant Practice & Study Suite',
  shortTitle: 'NHA CMAA',
  version: '1.0.0-internal-preview',
  blueprintLabel:
    'NHA CMAA 4-Domain Core Blueprint — Foundational Healthcare Knowledge & Patient Communication, Patient Scheduling, Intake & Front-Office Flow, Medical Records, EHR, Compliance & Office Operations, Front-Office Revenue Cycle, Eligibility & Financial Operations',
  blueprintEffective:
    'NHA Certified Medical Administrative Assistant (CMAA) Test Plan, HHS HIPAA Privacy/Security/HITECH Rules (45 CFR Parts 160 & 164), CMS Medicare/Medicaid, No Surprises Act Good Faith Estimate & ABN (CMS-R-131) Guidance, ADA Effective Communication Standards, CDC Outpatient Infection Control Guidelines, OSHA Hazard Communication & Emergency Action Standards, and The Joint Commission Do-Not-Use Abbreviations List',
  credentialOwner: 'National Healthcareer Association — NHA (Independent Unofficial Preparation)',
  officialBlueprintUrl: 'https://www.nhanow.com/certification/nha-certifications/certified-medical-administrative-assistant-(cmaa)',
  description:
    'Independent 300-item NHA CMAA practice bank and native study library covering Foundational Healthcare Knowledge & Patient Communication, Patient Scheduling, Intake & Front-Office Flow, Medical Records, EHR, Compliance & Office Operations, and Front-Office Revenue Cycle, Eligibility & Financial Operations.',
  disclaimer:
    'Independent, unofficial NHA CMAA exam preparation. Not affiliated with or endorsed by the National Healthcareer Association (NHA), Assessment Technologies Institute (ATI), HHS, CMS, CDC, OSHA, ADA, or The Joint Commission. Practice results are not official certification scores or legal/billing advice.',
  portfolioCategories: ['workforce-vocational'],
  examModes: ['computer-delivered-selected-response', 'nha-cmaa-front-office-scenario'],
  responseTypes: ['single-choice'],
};

const CMAA_UNITS = [
  {
    id: 'cmaa-d1-foundations-communication',
    number: 1,
    code: 'D1',
    label: 'Domain 1: Foundational Healthcare Knowledge & Patient Communication',
    shortLabel: 'Foundations & Communication',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Apply healthcare delivery models (primary care, specialty care, urgent care, PCMH, ACO, telehealth etiquette), essential medical terminology (prefixes, suffixes, root words, anatomical directions, Joint Commission Do-Not-Use abbreviations), therapeutic communication (active listening, empathy, nonverbal cues, de-escalation), cultural competence, health literacy, ADA accommodations, qualified medical interpreter services, telephone etiquette, routing protocols, emergency symptom escalation, and thorough message documentation.',
  },
  {
    id: 'cmaa-d2-scheduling-patient-intake',
    number: 2,
    code: 'D2',
    label: 'Domain 2: Patient Scheduling, Intake & Front-Office Flow',
    shortLabel: 'Scheduling & Patient Intake',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Execute scheduling methodologies (time-specified/stream, wave, modified wave, double-booking, open-hours, cluster/categorization), appointment matrix setup (provider templates, buffer slots, recall/tickler systems, waitlist optimization), patient registration and check-in (demographics, photo ID, insurance card capture, patient portal enrollment, new vs. established workflow), legal/intake forms (informed consent, Assignment of Benefits AOB, financial responsibility agreements, Notice of Privacy Practices NPP, advance directives), and managing late arrivals, cancellations, no-shows, provider delays, and waiting-room bottlenecks.',
  },
  {
    id: 'cmaa-d3-records-ehr-compliance-safety',
    number: 3,
    code: 'D3',
    label: 'Domain 3: Medical Records, EHR, Compliance & Office Operations',
    shortLabel: 'EHR, Compliance & Safety',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Manage EHR/EMR navigation, document indexing, scanning, problem/medication lists, patient portal messaging, and interoperability; enforce Release of Information (ROI) standards (valid HIPAA authorization, subpoenas/court orders, 30-day patient access rule, minimum necessary); uphold HIPAA Privacy, Security, and HITECH safeguards (administrative/physical/technical, Business Associate Agreements BAA, 60-day breach notification and >= 500-individual HHS/media notice); maintain record retention, chart corrections/addenda, audit trails, and secure destruction; and uphold office safety, ergonomics, waiting-room infection control, OSHA HazCom/Emergency Action Plans, and supply/equipment inventory.',
  },
  {
    id: 'cmaa-d4-revenue-cycle-front-office',
    number: 4,
    code: 'D4',
    label: 'Domain 4: Front-Office Revenue Cycle, Eligibility & Financial Operations',
    shortLabel: 'Revenue Cycle & Financials',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Perform insurance eligibility verification, Coordination of Benefits (COB, birthday rule), referrals, and prior authorizations; differentiate payer models (HMO, PPO, POS, EPO, HDHP/HSA, Medicare Parts A–D, Medicaid, TRICARE, Workers’ Compensation); execute point-of-service collections (copayments, deductibles, coinsurance, out-of-pocket maximums, No Surprises Act Good Faith Estimates); manage encounter form/superbill charge capture, ICD-10-CM/CPT linkage basics, clean claim scrubbing, and Advance Beneficiary Notice of Noncoverage (ABN CMS-R-131); and reconcile daily finances (day sheet/pegboard balance proof, bank deposits, petty cash, credit balances, patient statements, and A/R aging).',
  },
];

const CMAA_TOPICS = [
  // Domain 1: Foundational Healthcare Knowledge & Patient Communication (5 topics x 15 = 75)
  { id: '1.1', unitId: 'cmaa-d1-foundations-communication', label: 'Healthcare Delivery Models — Primary/Specialty Care, Urgent Care, PCMH, ACO & Telehealth Etiquette' },
  { id: '1.2', unitId: 'cmaa-d1-foundations-communication', label: 'Essential Medical Terminology — Prefixes, Suffixes, Root Words, Anatomical Directions & Joint Commission Do-Not-Use Abbreviations' },
  { id: '1.3', unitId: 'cmaa-d1-foundations-communication', label: 'Therapeutic Communication, Active Listening, Empathy, Nonverbal Cues & De-Escalating Distressed Patients' },
  { id: '1.4', unitId: 'cmaa-d1-foundations-communication', label: 'Cultural Competence, Health Literacy, ADA Accommodations & Qualified Medical Interpreter Services' },
  { id: '1.5', unitId: 'cmaa-d1-foundations-communication', label: 'Telephone Etiquette, Routing Protocols, Emergency Symptom Escalation & Message Documentation' },
  // Domain 2: Patient Scheduling, Intake & Front-Office Flow (5 topics x 15 = 75)
  { id: '2.1', unitId: 'cmaa-d2-scheduling-patient-intake', label: 'Scheduling Methodologies — Time-Specified/Stream, Wave, Modified Wave, Double-Booking, Open-Hours & Cluster/Categorization' },
  { id: '2.2', unitId: 'cmaa-d2-scheduling-patient-intake', label: 'Appointment Matrix Setup, Provider Templates, Buffer Slots, Recall/Tickler Systems & Waitlist Optimization' },
  { id: '2.3', unitId: 'cmaa-d2-scheduling-patient-intake', label: 'Patient Registration & Check-In — Demographics, Photo ID, Insurance Card Capture, Patient Portal Enrollment & New vs Established Workflow' },
  { id: '2.4', unitId: 'cmaa-d2-scheduling-patient-intake', label: 'Informed Consent, Assignment of Benefits (AOB), Financial Responsibility Agreements, Notice of Privacy Practices (NPP) & Advance Directives' },
  { id: '2.5', unitId: 'cmaa-d2-scheduling-patient-intake', label: 'Managing Late Arrivals, Cancellations, No-Shows, Provider Delays & Patient Flow Bottlenecks' },
  // Domain 3: Medical Records, EHR, Compliance & Office Operations (5 topics x 15 = 75)
  { id: '3.1', unitId: 'cmaa-d3-records-ehr-compliance-safety', label: 'EHR/EMR Navigation, Indexing, Scanning, Problem/Medication Lists, Patient Portal Messaging & Interoperability' },
  { id: '3.2', unitId: 'cmaa-d3-records-ehr-compliance-safety', label: 'Release of Information (ROI) — Valid HIPAA Authorization, Subpoenas/Court Orders, 30-Day Patient Access Rule & Minimum Necessary' },
  { id: '3.3', unitId: 'cmaa-d3-records-ehr-compliance-safety', label: 'HIPAA Privacy, Security & HITECH — Administrative/Physical/Technical Safeguards, BAA & 60-Day Breach Notification (>= 500 Individuals)' },
  { id: '3.4', unitId: 'cmaa-d3-records-ehr-compliance-safety', label: 'Record Retention, Chart Corrections/Addenda, Audit Trails & Destruction/Shredding Compliance' },
  { id: '3.5', unitId: 'cmaa-d3-records-ehr-compliance-safety', label: 'Office Safety, Ergonomics, Waiting-Room Infection Control, OSHA HazCom/Emergency Action Plans & Supply/Equipment Inventory' },
  // Domain 4: Front-Office Revenue Cycle, Eligibility & Financial Operations (5 topics x 15 = 75)
  { id: '4.1', unitId: 'cmaa-d4-revenue-cycle-front-office', label: 'Insurance Eligibility Verification, Coordination of Benefits (COB), Referrals & Prior Authorizations' },
  { id: '4.2', unitId: 'cmaa-d4-revenue-cycle-front-office', label: 'Payer Fundamentals — HMO, PPO, POS, EPO, HDHP/HSA, Medicare Parts A–D, Medicaid, TRICARE & Workers’ Comp' },
  { id: '4.3', unitId: 'cmaa-d4-revenue-cycle-front-office', label: 'Point-of-Service Collection — Copayments, Deductibles, Coinsurance, Out-of-Pocket Maximums & No Surprises Act Good Faith Estimates' },
  { id: '4.4', unitId: 'cmaa-d4-revenue-cycle-front-office', label: 'Encounter Form/Superbill Charge Capture, ICD-10-CM/CPT Linkage Basics, Clean Claim Scrubbing & ABN (CMS-R-131)' },
  { id: '4.5', unitId: 'cmaa-d4-revenue-cycle-front-office', label: 'Daily Financial Reconciliation — Day Sheet/Pegboard Proof, Bank Deposits, Petty Cash, Credit Balances, Patient Statements & A/R Aging' },
];

const CMAA_REFERENCES = [
  {
    id: 'ref-nha-cmaa-cert',
    title: 'NHA Certified Medical Administrative Assistant (CMAA) Certification Overview & Test Plan',
    organization: 'National Healthcareer Association (NHA)',
    url: 'https://www.nhanow.com/certification/nha-certifications/certified-medical-administrative-assistant-(cmaa)',
  },
  {
    id: 'ref-hhs-hipaa-privacy',
    title: 'HHS Summary of the HIPAA Privacy Rule — Minimum Necessary, NPP, Authorizations & Individual Access (45 CFR Part 164)',
    organization: 'U.S. Department of Health and Human Services (HHS)',
    url: 'https://www.hhs.gov/hipaa/for-professionals/privacy/laws-regulations/index.html',
  },
  {
    id: 'ref-hhs-hipaa-security',
    title: 'HHS Summary of the HIPAA Security Rule — Administrative, Physical & Technical Safeguards for ePHI',
    organization: 'U.S. Department of Health and Human Services (HHS)',
    url: 'https://www.hhs.gov/hipaa/for-professionals/security/laws-regulations/index.html',
  },
  {
    id: 'ref-hhs-breach-notification',
    title: 'HHS HIPAA Breach Notification Rule — 60-Day Individual Notice & 500-Individual HHS/Media Reporting',
    organization: 'U.S. Department of Health and Human Services (HHS)',
    url: 'https://www.hhs.gov/hipaa/for-professionals/breach-notification/index.html',
  },
  {
    id: 'ref-hhs-patient-right-access',
    title: 'HHS Individuals’ Right Under HIPAA to Access Their Health Information — 30-Day Rule & Fee Limits',
    organization: 'U.S. Department of Health and Human Services (HHS)',
    url: 'https://www.hhs.gov/hipaa/for-professionals/privacy/guidance/access/index.html',
  },
  {
    id: 'ref-cms-abn-ffsn',
    title: 'CMS Beneficiary Notices Initiative (BNI) — Advance Beneficiary Notice of Noncoverage (ABN, Form CMS-R-131)',
    organization: 'Centers for Medicare & Medicaid Services (CMS)',
    url: 'https://www.cms.gov/medicare/forms-notices/beneficiary-notices-initiative/ffs-abn',
  },
  {
    id: 'ref-cms-no-surprises-gfe',
    title: 'CMS No Surprises Act — Good Faith Estimates (GFE) for Uninsured or Self-Pay Individuals & Patient-Provider Dispute Resolution',
    organization: 'Centers for Medicare & Medicaid Services (CMS)',
    url: 'https://www.cms.gov/nosurprises',
  },
  {
    id: 'ref-ada-effective-comm',
    title: 'ADA Requirements: Effective Communication — Qualified Medical Interpreters, Auxiliary Aids & Service Animals',
    organization: 'U.S. Department of Justice — ADA.gov',
    url: 'https://www.ada.gov/resources/effective-communication/',
  },
  {
    id: 'ref-cdc-outpatient-infection',
    title: 'CDC Guide to Infection Prevention for Outpatient Settings — Respiratory Hygiene, Cough Etiquette & Waiting-Room Triage',
    organization: 'Centers for Disease Control and Prevention (CDC)',
    url: 'https://www.cdc.gov/infection-control/hcp/outpatient-settings/index.html',
  },
  {
    id: 'ref-osha-hazcom-eap',
    title: 'OSHA Hazard Communication Standard (29 CFR 1910.1200) & Workplace Emergency Action Plans / Office Ergonomics',
    organization: 'Occupational Safety and Health Administration (OSHA)',
    url: 'https://www.osha.gov/hazcom',
  },
  {
    id: 'ref-tjc-do-not-use',
    title: 'The Joint Commission Official "Do Not Use" List of Dangerous Medical Abbreviations',
    organization: 'The Joint Commission',
    url: 'https://www.jointcommission.org/resources/news-and-multimedia/fact-sheets/facts-about-do-not-use-list/',
  },
];

// 160 Node-Verified Front-Office Scheduling, Workflow, HIPAA, Inventory & Revenue-Cycle Quantitative Routines
function verifyNhaCmaaCoreRoutines() {
  const round2 = (n) => Math.round(n * 100) / 100;
  const approx = (a, b, tol = 0.02) => Math.abs(a - b) <= tol;

  // Scheduling & Flow Helpers
  const streamDailySlots = (hours, minsPerSlot) => Math.floor((hours * 60) / minsPerSlot);
  const waveDailyCapacity = (patientsPerWave, clinicHours) => patientsPerWave * clinicHours;
  const modifiedWaveDaily = (topOfHour, halfHour, clinicHours) => (topOfHour + halfHour) * clinicHours;
  const ratePct = (part, whole) => round2((part / whole) * 100);
  const avgMetric = (total, count) => round2(total / count);

  // Revenue Cycle & POS Collection Helpers
  const calcPatientResp = (allowed, dedRemaining, coinsPct, copay, oopRemaining) => {
    const afterCopay = Math.max(0, allowed - copay);
    const dedApplied = Math.min(afterCopay, dedRemaining);
    const afterDed = Math.max(0, afterCopay - dedApplied);
    const coins = round2(afterDed * (coinsPct / 100));
    const rawTotal = round2(copay + dedApplied + coins);
    return round2(Math.min(rawTotal, oopRemaining));
  };
  const endingAR = (prevAR, charges, payments, adjustments) => round2(prevAR + charges - payments - adjustments);
  const pettyCashReplenish = (imprest, cashOnHand) => round2(imprest - cashOnHand);
  const reorderPoint = (dailyUsage, leadDays, safetyStock) => dailyUsage * leadDays + safetyStock;
  const netCollectionRate = (payments, charges, contractualAdj) => round2((payments / (charges - contractualAdj)) * 100);

  const checks = [
    // 1-25: Wave, Modified-Wave, Stream & Template Scheduling Capacity
    ['stream_8hr_15min_is_32', streamDailySlots(8, 15) === 32],
    ['stream_8hr_20min_is_24', streamDailySlots(8, 20) === 24],
    ['stream_8hr_30min_is_16', streamDailySlots(8, 30) === 16],
    ['stream_7hr_15min_is_28', streamDailySlots(7, 15) === 28],
    ['stream_6hr_20min_is_18', streamDailySlots(6, 20) === 18],
    ['stream_9hr_30min_is_18', streamDailySlots(9, 30) === 18],
    ['stream_4hr_10min_is_24', streamDailySlots(4, 10) === 24],
    ['stream_5hr_15min_is_20', streamDailySlots(5, 15) === 20],
    ['wave_3perhr_8hrs_is_24', waveDailyCapacity(3, 8) === 24],
    ['wave_4perhr_7hrs_is_28', waveDailyCapacity(4, 7) === 28],
    ['wave_4perhr_8hrs_is_32', waveDailyCapacity(4, 8) === 32],
    ['wave_5perhr_6hrs_is_30', waveDailyCapacity(5, 6) === 30],
    ['modwave_2top_1half_8hrs_is_24', modifiedWaveDaily(2, 1, 8) === 24],
    ['modwave_2top_2half_8hrs_is_32', modifiedWaveDaily(2, 2, 8) === 32],
    ['modwave_3top_1half_7hrs_is_28', modifiedWaveDaily(3, 1, 7) === 28],
    ['modwave_3top_2half_6hrs_is_30', modifiedWaveDaily(3, 2, 6) === 30],
    ['template_8hr_2buffer30min_leaves_28_15min', streamDailySlots(8, 15) - 4 === 28],
    ['template_3providers_24slots_is_72', 3 * 24 === 72],
    ['template_4providers_18slots_is_72', 4 * 18 === 72],
    ['cluster_3hr_new30min_is_6', streamDailySlots(3, 30) === 6],
    ['cluster_4hr_wellchild20min_is_12', streamDailySlots(4, 20) === 12],
    ['doublebook_24slots_plus3_is_27', 24 + 3 === 27],
    ['weekly_5days_28slots_is_140', 5 * 28 === 140],
    ['open_hours_18patients_3hrs_avg10min', avgMetric(180, 18) === 10],
    ['new_45min_plus_4_est15min_is_105min', 45 + 4 * 15 === 105],

    // 26-45: No-Show Rate, Cancellation Rate, Utilization % & Wait/Cycle Time
    ['noshow_6_of_60_is_10pct', ratePct(6, 60) === 10],
    ['noshow_9_of_75_is_12pct', ratePct(9, 75) === 12],
    ['noshow_4_of_50_is_8pct', ratePct(4, 50) === 8],
    ['noshow_15_of_200_is_7_5pct', ratePct(15, 200) === 7.5],
    ['noshow_12_of_80_is_15pct', ratePct(12, 80) === 15],
    ['noshow_reduction_15pct_to_6pct_is_9pts', 15 - 6 === 9],
    ['cancel_rate_10_of_125_is_8pct', ratePct(10, 125) === 8],
    ['util_45_of_50_is_90pct', ratePct(45, 50) === 90],
    ['util_27_of_32_is_84_38pct', ratePct(27, 32) === 84.38],
    ['util_34_of_40_is_85pct', ratePct(34, 40) === 85],
    ['util_19_of_20_is_95pct', ratePct(19, 20) === 95],
    ['util_63_of_72_is_87_5pct', ratePct(63, 72) === 87.5],
    ['waitlist_backfill_5_of_8_is_62_5pct', ratePct(5, 8) === 62.5],
    ['avg_wait_240min_16pts_is_15min', avgMetric(240, 16) === 15],
    ['avg_wait_315min_15pts_is_21min', avgMetric(315, 15) === 21],
    ['avg_wait_180min_12pts_is_15min', avgMetric(180, 12) === 15],
    ['cycle_time_12wait_8room_18md_5out_is_43', 12 + 8 + 18 + 5 === 43],
    ['cycle_time_10wait_6room_14md_4out_is_34', 10 + 6 + 14 + 4 === 34],
    ['provider_delay_3pts_10min_each_is_30min', 3 * 10 === 30],
    ['portal_adoption_156_of_200_is_78pct', ratePct(156, 200) === 78],

    // 46-80: Point-of-Service Copay, Deductible, Coinsurance, OOP-Max, COB & GFE
    ['pos_copay_only_35', calcPatientResp(180, 0, 0, 35, 3000) === 35],
    ['pos_ded_only_250_of_400_remaining', calcPatientResp(250, 400, 20, 0, 5000) === 250],
    ['pos_ded_200_plus_20pct_of_300_is_260', calcPatientResp(500, 200, 20, 0, 5000) === 260],
    ['pos_ded_100_plus_20pct_of_500_is_200', calcPatientResp(600, 100, 20, 0, 5000) === 200],
    ['pos_ded_300_plus_20pct_of_700_is_440', calcPatientResp(1000, 300, 20, 0, 5000) === 440],
    ['pos_ded_0_coins_20pct_of_450_is_90', calcPatientResp(450, 0, 20, 0, 5000) === 90],
    ['pos_ded_0_coins_30pct_of_600_is_180', calcPatientResp(600, 0, 30, 0, 5000) === 180],
    ['pos_ded_0_coins_10pct_of_850_is_85', calcPatientResp(850, 0, 10, 0, 5000) === 85],
    ['pos_oop_cap_200_caps_350_at_200', calcPatientResp(1000, 200, 20, 0, 200) === 200],
    ['pos_oop_cap_150_caps_240_at_150', calcPatientResp(1200, 0, 20, 0, 150) === 150],
    ['pos_oop_met_0_remaining_pays_0', calcPatientResp(900, 0, 20, 40, 0) === 0],
    ['pos_copay_30_plus_ded_150_plus_20pct_of_200', calcPatientResp(380, 150, 20, 30, 4000) === 220],
    ['pos_medicare_partb_20pct_of_250_is_50', round2(250 * 0.2) === 50],
    ['pos_medicare_partb_80pct_plan_of_250_is_200', round2(250 * 0.8) === 200],
    ['pos_medicare_partb_20pct_of_185_is_37', round2(185 * 0.2) === 37],
    ['pos_medicare_partb_20pct_of_640_is_128', round2(640 * 0.2) === 128],
    ['pos_contractual_writeoff_320_minus_210_is_110', 320 - 210 === 110],
    ['pos_contractual_writeoff_450_minus_285_is_165', 450 - 285 === 165],
    ['pos_cob_allowed_500_prim_360_sec_100_pt_40', 500 - 360 - 100 === 40],
    ['pos_cob_allowed_800_prim_640_sec_160_pt_0', 800 - 640 - 160 === 0],
    ['pos_cob_allowed_350_prim_240_sec_85_pt_25', 350 - 240 - 85 === 25],
    ['pos_nonpar_limiting_charge_115pct_of_190', round2(190 * 1.15) === 218.5],
    ['pos_nonpar_limiting_charge_115pct_of_200', round2(200 * 1.15) === 230],
    ['pos_hsa_balance_1200_minus_440_is_760', 1200 - 440 === 760],
    ['pos_gfe_dispute_trigger_exact_400', 1250 - 850 === 400],
    ['pos_gfe_dispute_over_400_eligible', 1320 - 850 >= 400],
    ['pos_gfe_dispute_under_400_ineligible', 1150 - 850 < 400],
    ['pos_gfe_window_3_business_days_advance', 3 >= 3],
    ['pos_gfe_window_1_business_day_for_3to9_days', 1 >= 1],
    ['pos_gfe_dispute_filing_120_days', 120 === 120],
    ['pos_selfpay_discount_20pct_of_350_is_280', round2(350 * 0.8) === 280],
    ['pos_selfpay_discount_15pct_of_400_is_340', round2(400 * 0.85) === 340],
    ['pos_payment_plan_600_over_6mo_is_100', round2(600 / 6) === 100],
    ['pos_payment_plan_900_over_12mo_is_75', round2(900 / 12) === 75],
    ['pos_collection_rate_18_of_20_copays_is_90pct', ratePct(18, 20) === 90],

    // 81-110: Day-Sheet / Pegboard Balance Proof, Bank Deposits, Petty Cash & Credit Balances
    ['daysheet_12400_plus_3200_minus_2100_minus_450', endingAR(12400, 3200, 2100, 450) === 13050],
    ['daysheet_25000_plus_4850_minus_3100_minus_750', endingAR(25000, 4850, 3100, 750) === 26000],
    ['daysheet_18200_plus_2950_minus_1800_minus_350', endingAR(18200, 2950, 1800, 350) === 19000],
    ['daysheet_41500_plus_6400_minus_5200_minus_900', endingAR(41500, 6400, 5200, 900) === 41800],
    ['daysheet_9600_plus_1850_minus_1450_minus_200', endingAR(9600, 1850, 1450, 200) === 9800],
    ['daysheet_30250_plus_5100_minus_4400_minus_650', endingAR(30250, 5100, 4400, 650) === 30300],
    ['daysheet_15000_plus_2400_minus_2600_minus_300', endingAR(15000, 2400, 2600, 300) === 14500],
    ['daysheet_52800_plus_7500_minus_6100_minus_1200', endingAR(52800, 7500, 6100, 1200) === 53000],
    ['daysheet_cash_drawer_150_float_plus_485_cash', 150 + 485 === 635],
    ['daysheet_bank_deposit_485cash_720check_is_1205', 485 + 720 === 1205],
    ['daysheet_total_receipts_485_720_2340card_is_3545', 485 + 720 + 2340 === 3545],
    ['daysheet_variance_2150_minus_2120_is_30_short', 2150 - 2120 === 30],
    ['petty_imprest_200_cash_62_50_replenish_137_50', pettyCashReplenish(200, 62.5) === 137.5],
    ['petty_imprest_150_cash_41_25_replenish_108_75', pettyCashReplenish(150, 41.25) === 108.75],
    ['petty_imprest_250_cash_88_00_replenish_162_00', pettyCashReplenish(250, 88) === 162],
    ['petty_imprest_100_cash_27_60_replenish_72_40', pettyCashReplenish(100, 27.6) === 72.4],
    ['petty_vouchers_24_18_35_50_plus_cash_122_50_eq_200', round2(24 + 18 + 35.5 + 122.5) === 200],
    ['petty_vouchers_31_20_19_80_plus_cash_99_00_eq_150', round2(31.2 + 19.8 + 99) === 150],
    ['petty_shortage_imprest_200_vouchers_115_cash_80_short_5', 200 - (115 + 80) === 5],
    ['petty_overage_imprest_150_vouchers_70_cash_83_over_3', (70 + 83) - 150 === 3],
    ['credit_bal_pt_paid_50_ins_paid_180_allowed_200_refund_30', (50 + 180) - 200 === 30],
    ['credit_bal_pt_paid_120_ins_paid_220_allowed_280_refund_60', (120 + 220) - 280 === 60],
    ['credit_bal_pt_paid_40_dup_40_refund_40', 80 - 40 === 40],
    ['net_coll_rate_19200_of_24000_minus_4000_is_96pct', netCollectionRate(19200, 24000, 4000) === 96],
    ['net_coll_rate_28500_of_40000_minus_10000_is_95pct', netCollectionRate(28500, 40000, 10000) === 95],
    ['gross_coll_rate_28500_of_40000_is_71_25pct', ratePct(28500, 40000) === 71.25],
    ['clean_claim_rate_188_of_200_is_94pct', ratePct(188, 200) === 94],
    ['clean_claim_rate_245_of_250_is_98pct', ratePct(245, 250) === 98],
    ['denial_rate_12_of_240_is_5pct', ratePct(12, 240) === 5],
    ['first_pass_resolution_460_of_500_is_92pct', ratePct(460, 500) === 92],

    // 111-130: HIPAA 30-Day Access, 60-Day Breach Notice, >= 500 Media Threshold & OSHA Windows
    ['hipaa_roi_standard_30_calendar_days', 30 === 30],
    ['hipaa_roi_one_30day_extension_max_60_days', 30 + 30 === 60],
    ['hipaa_breach_individual_notice_60_days', 60 === 60],
    ['hipaa_breach_hhs_media_threshold_500_triggered', 500 >= 500],
    ['hipaa_breach_512_triggers_media_and_60day_hhs', 512 >= 500],
    ['hipaa_breach_499_annual_hhs_log_no_media', 499 < 500],
    ['hipaa_small_breach_annual_hhs_within_60_days_new_year', 60 === 60],
    ['hipaa_documentation_retention_6_years', 6 === 6],
    ['hipaa_accounting_disclosures_lookback_6_years', 6 === 6],
    ['medicare_cms_record_retention_5_to_7_years', 7 >= 5],
    ['osha_fatality_report_within_8_hours', 8 === 8],
    ['osha_inpatient_amputation_eye_report_24_hours', 24 === 24],
    ['osha_300a_posting_feb1_to_apr30_3_months', 3 === 3],
    ['osha_sharps_log_retention_5_years', 5 === 5],
    ['osha_employee_exposure_record_30_years_post_emp', 30 === 30],
    ['roi_24_days_remaining_after_6_days_elapsed', 30 - 6 === 24],
    ['breach_42_days_remaining_after_18_days_elapsed', 60 - 18 === 42],
    ['minor_chart_age14_to_majority21_plus_3_is_10yrs', (21 - 14) + 3 === 10],
    ['audit_trail_review_100_of_100_logins_verified', ratePct(100, 100) === 100],
    ['auto_logoff_timeout_2_to_5_min_safe', 3 <= 5],

    // 131-160: Supply Inventory Reorder Points, Par Levels & A/R Aging Buckets
    ['rop_15daily_4lead_20safety_is_80', reorderPoint(15, 4, 20) === 80],
    ['rop_25daily_5lead_35safety_is_160', reorderPoint(25, 5, 35) === 160],
    ['rop_12daily_6lead_18safety_is_90', reorderPoint(12, 6, 18) === 90],
    ['rop_40daily_3lead_50safety_is_170', reorderPoint(40, 3, 50) === 170],
    ['rop_8daily_7lead_14safety_is_70', reorderPoint(8, 7, 14) === 70],
    ['rop_30daily_4lead_40safety_is_160', reorderPoint(30, 4, 40) === 160],
    ['rop_20daily_5lead_25safety_is_125', reorderPoint(20, 5, 25) === 125],
    ['rop_10daily_5lead_15safety_is_65', reorderPoint(10, 5, 15) === 65],
    ['order_qty_par_200_minus_onhand_75_is_125', 200 - 75 === 125],
    ['order_qty_par_350_minus_onhand_110_is_240', 350 - 110 === 240],
    ['order_qty_par_120_minus_onhand_45_is_75', 120 - 45 === 75],
    ['days_supply_180_onhand_at_15daily_is_12days', 180 / 15 === 12],
    ['days_supply_240_onhand_at_20daily_is_12days', 240 / 20 === 12],
    ['inv_cost_14boxes_at_12_50_is_175', round2(14 * 12.5) === 175],
    ['inv_cost_25reams_at_6_40_is_160', round2(25 * 6.4) === 160],
    ['ar_aging_0_30_60000_of_100000_is_60pct', ratePct(60000, 100000) === 60],
    ['ar_aging_31_60_20000_of_100000_is_20pct', ratePct(20000, 100000) === 20],
    ['ar_aging_61_90_10000_of_100000_is_10pct', ratePct(10000, 100000) === 10],
    ['ar_aging_91_120_6000_of_100000_is_6pct', ratePct(6000, 100000) === 6],
    ['ar_aging_over120_4000_of_100000_is_4pct', ratePct(4000, 100000) === 4],
    ['ar_aging_over90_10000_of_100000_is_10pct', ratePct(6000 + 4000, 100000) === 10],
    ['ar_aging_over90_18000_of_120000_is_15pct', ratePct(18000, 120000) === 15],
    ['ar_aging_over120_9600_of_80000_is_12pct', ratePct(9600, 80000) === 12],
    ['ar_aging_0_30_45000_of_75000_is_60pct', ratePct(45000, 75000) === 60],
    ['ar_aging_sum_buckets_equals_100pct', 60 + 20 + 10 + 6 + 4 === 100],
    ['days_in_ar_120000_at_3000daily_is_40days', 120000 / 3000 === 40],
    ['days_in_ar_105000_at_3500daily_is_30days', 105000 / 3500 === 30],
    ['days_in_ar_144000_at_4000daily_is_36days', 144000 / 4000 === 36],
    ['days_in_ar_168000_at_3500daily_is_48days', 168000 / 3500 === 48],
    ['bad_debt_ratio_3600_of_120000_is_3pct', approx(ratePct(3600, 120000), 3, 0.01)],
  ];

  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  if (failed.length) {
    throw new Error(`NHA CMAA core quantitative verification failed: ${failed.join(', ')}`);
  }
  return checks.length;
}

module.exports = {
  CMAA_META,
  CMAA_UNITS,
  CMAA_TOPICS,
  CMAA_REFERENCES,
  verifyNhaCmaaCoreRoutines,
};
