'use strict';

// Study Layers for NHA CBCS Certified Billing & Coding Specialist (`nha-cbcs-foundation-pilot`):
// 4 quickReference, 30 glossary, 6 playbooks, 4 unique unscored CBCS billing/coding workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { NHA_CBCS_UNITS, NHA_CBCS_TOPICS } = require('./nha_cbcs_blueprint.cjs');

function buildNhaCbcsStudyLayers({ items, chapters }) {
  const byTopic = (tid) => items.filter((it) => it.topicId === tid).map((it) => it.id);

  const quickReference = [
    {
      id: 'cbcs-qr-01',
      unitId: NHA_CBCS_UNITS[0].id,
      title: 'D1 Quick Reference: Revenue Cycle, HIPAA/HITECH, Fraud Laws, ABN & NCCI',
      formulas: [
        'HIPAA/HITECH Windows: Patient Access <= 30d · Breach Notice <= 60d (>=500 = HHS + Media) · Retention = 6 yrs',
        'False Claims Act (FCA) Liability = 3x Treble Damages + Per-Claim Civil Penalties + Qui Tam Whistleblower Awards',
        'No Surprises Act Good Faith Estimate (GFE): Self-Pay Trigger >= $400 Excess -> PPDR within 120 Days',
        'ABN (CMS-R-131): Retain 5 yrs · Estimate within $100 or 25% · Opt 1 (-GA), Missing ABN (-GZ), Stat Excl (-GY)',
        'NCCI PTP CCMI Indicators: 0 = NEVER bypass · 1 = Bypass with -59/X{EPSU} if distinct · 9 = Deleted edit',
      ],
      decisionRules: [
        'HIPAA TPO (Treatment, Payment, Operations) needs NO patient authorization; Minimum Necessary exempts Treatment.',
        'Stark Law = Civil STRICT LIABILITY (physician DHS self-referrals); Anti-Kickback Statute = Criminal INTENT-BASED (any remuneration for referrals).',
        'CMS Auditors: MAC = Claims/LCDs/TPE; RAC = Post-pay contingency (3-yr lookback); CERT = Error rate; UPIC = Fraud.',
      ],
      cautions: [
        'Never issue blanket ABNs to every Medicare patient, never use ABNs for EMTALA emergency care, and never obtain an ABN after the service is rendered.',
        'Never append modifier -59 automatically to bypass NCCI CCMI "0" pairs or pairs lacking clinical separation in the operative report.',
      ],
    },
    {
      id: 'cbcs-qr-02',
      unitId: NHA_CBCS_UNITS[1].id,
      title: 'D2 Quick Reference: Commercial Plans, Medicare PAR/MSP, COB & EDI X12',
      formulas: [
        'Medicare Non-PAR Allowance = 95% × PAR Fee | Non-PAR Limiting Charge = 115% × Non-PAR = 109.25% × PAR Fee',
        'Medicare Part B Standard Split = 80% Medicare / 20% Beneficiary (or Medigap) after Annual Part B Deductible',
        'MSP Employer Size Thresholds: Working Aged (65+) >= 20 · Disability (<65) >= 100 · ESRD = 30 Months (Any Size)',
        'Standard Non-Duplication COB Secondary Pay = min(Secondary Allowed − Primary Paid, Primary Patient Balance)',
        'NPI Length = 10 Intelligence-Free Digits: Type 1 = Individual Clinician (Box 24J) · Type 2 = Organization (Box 33a)',
      ],
      decisionRules: [
        'Plan Matrix: HMO (In + PCP) · EPO (In, No PCP) · POS (In/Out + PCP) · PPO (In/Out, No PCP); Referral = PCP, Prior Auth = Payer.',
        'COB Birthday Rule: Compare ONLY calendar MONTH & DAY (ignore birth YEAR!); Divorced = Court Decree -> Custodial -> Custodial Spouse -> Non-Custodial.',
        'HIPAA X12 Map: 837P=CMS-1500 · 837I=UB-04 · 835=ERA · 270/271=Eligibility · 276/277=Status · 278=Prior Auth · 999=Syntax Ack.',
      ],
      cautions: [
        'Never balance bill Medicaid beneficiaries (payer of last resort) or collect commercial copays/deductibles on authorized Workers’ Compensation claims.',
        'Never confuse CMS-1500 Box 12 (Release of Medical Info) with Box 13 (Assignment of Benefits), and never file secondary claims before primary adjudication.',
      ],
    },
    {
      id: 'cbcs-qr-03',
      unitId: NHA_CBCS_UNITS[2].id,
      title: 'D3 Quick Reference: ICD-10-CM, CPT E/M, Global Surgery & Billing Modifiers',
      formulas: [
        'E/M Total Provider Date-of-Service Time: New 99202–99205 = 15/30/45/60m · Est 99212–99215 = 10/20/30/40m',
        'Global Surgical Windows: 0-Day = 1 day · 10-Day Minor = 11 days · 90-Day Major = 92 days (1 Pre + Surgery + 90 Post)',
        'Bilateral Modifier -50 = 150% of Single Fee | Multiple Procedures -51 = 100% Highest RVU + 50% Each Additional',
        'Surgical Split Modifiers: -54 Intraop (~70%) · -55 Post-op (~20%) · -56 Pre-op (~10%) | Assistant -80 = 16% · Co-Surgeon -62 = 62.5% each',
        'New Patient 3-Year Rule = No face-to-face service from same specialty/subspecialty in same group within 36 months',
      ],
      decisionRules: [
        'ICD-10-CM: Outpatient = NO rule-out/suspected codes (code symptoms); Inpatient = Code probable at discharge; Excludes1 = Never together, Excludes2 = Both OK.',
        '7th Characters: A = Active treatment (not just 1st visit); D = Routine healing/aftercare; S = Sequela (code residual condition FIRST).',
        'Modifier Triads: E/M (-24 Unrel Global / -25 Same-Day Minor / -57 Major Decision); OR Return (-58 Planned / -78 Complication, No Reset / -79 Unrelated, New Global).',
      ],
      cautions: [
        'Never append modifier -51 to CPT Add-On Codes (+), and never bill an add-on code without its required primary procedure code.',
        'Never independently diagnose from raw lab/radiology results or send a leading provider query mentioning DRG/CPT reimbursement dollars.',
      ],
    },
    {
      id: 'cbcs-qr-04',
      unitId: NHA_CBCS_UNITS[3].id,
      title: 'D4 Quick Reference: RBRVS/DRG Math, ERA Codes, Appeals, Cost-Sharing & KPIs',
      formulas: [
        'RBRVS Fee = [(wRVU × wGPCI) + (peRVU × peGPCI) + (mpRVU × mpGPCI)] × Conversion Factor',
        'MS-DRG Payment = Hospital Base Rate × DRG Relative Weight | Capitation = PMPM × Enrolled Members',
        'Contractual Write-Off (CO-45) = Billed Charge − Contracted Allowed Amount | Patient = Ded + Coins(Allowed − Ded) capped at OOP Max',
        'Days in A/R = Total A/R ÷ (Gross Charges ÷ Period Days) [Target <= 35–40d] | NCR = Payments ÷ (Charges − Contractual) [>= 95%]',
        'Clean Claim Rate (CCR) = Clean First-Pass ÷ Submitted [>= 95%] | Denial Rate = Denied ÷ Submitted [< 5%]',
      ],
      decisionRules: [
        'ERA Group Codes: CO = Contractual Obligation (provider write-off, NEVER bill patient); PR = Patient Responsibility (PR-1 Ded, PR-2 Coins, PR-3 Copay); OA = Other/COB.',
        'Rejection = Pre-adjudication (fix & refile original); Denial = Adjudicated (Corrected Claim Freq Code 7 + ICN or Formal Appeal).',
        'Medicare 5-Level Appeals: L1 MAC (120d) -> L2 QIC (180d) -> L3 ALJ/OMHA (60d) -> L4 Council (60d) -> L5 Federal District Court (60d).',
      ],
      cautions: [
        'Always subtract remaining Deductible BEFORE applying Coinsurance percentage, and always cap total annual patient cost-sharing at the OOP Maximum.',
        'Refund identified Medicare credit balances/overpayments within 60 days; FDCPA bars third-party collection calls before 8 a.m. or after 9 p.m. and bans 3rd-party disclosure.',
      ],
    },
  ];

  const glossary = [
    { term: 'Charge Description Master (CDM)', definition: 'Comprehensive hospital pricing and coding master file mapping every billable clinical service, supply, and revenue code to CPT/HCPCS identifiers and standard chargemaster rates.', unitId: NHA_CBCS_UNITS[0].id },
    { term: 'Claim Scrubbing', definition: 'Automated pre-submission software verification checking claims for missing demographics, invalid NPIs, coding/modifier edits, and payer medical-necessity rules prior to clearinghouse transmission.', unitId: NHA_CBCS_UNITS[0].id },
    { term: 'Treatment, Payment & Operations (TPO)', definition: 'Three core HIPAA Privacy Rule purposes allowing Covered Entities to use and disclose Protected Health Information without obtaining separate written patient authorization.', unitId: NHA_CBCS_UNITS[0].id },
    { term: 'Minimum Necessary Standard', definition: 'HIPAA Privacy Rule requirement limiting PHI access, use, and disclosure to the smallest amount needed for payment or operational tasks, while explicitly exempting clinical treatment disclosures.', unitId: NHA_CBCS_UNITS[0].id },
    { term: 'Business Associate Agreement (BAA)', definition: 'Legally required HIPAA/HITECH contract binding external vendors handling PHI (such as billing services or clearinghouses) to safeguard data and report breaches promptly.', unitId: NHA_CBCS_UNITS[0].id },
    { term: 'False Claims Act (FCA)', definition: 'Federal civil statute penalizing anyone who knowingly or recklessly submits false claims to government health programs with treble (3x) damages, per-claim fines, and qui tam whistleblower protections.', unitId: NHA_CBCS_UNITS[0].id },
    { term: 'Physician Self-Referral Law (Stark Law)', definition: 'Strict-liability civil statute prohibiting physicians from referring Medicare/Medicaid patients for Designated Health Services to entities with which they or immediate family hold financial ties unless exempt.', unitId: NHA_CBCS_UNITS[0].id },
    { term: 'Advance Beneficiary Notice (ABN / CMS-R-131)', definition: 'Written notice delivered BEFORE service informing an Original Medicare beneficiary why Medicare may deny an ordinarily covered Part B service and outlining payment options (Options 1–3).', unitId: NHA_CBCS_UNITS[0].id },
    { term: 'Good Faith Estimate (GFE)', definition: 'Written No Surprises Act itemized cost estimate furnished to uninsured or self-pay patients prior to scheduled care; final bills exceeding the GFE by $400 or more trigger federal dispute resolution.', unitId: NHA_CBCS_UNITS[0].id },
    { term: 'NCCI PTP & MUE Edits', definition: 'CMS automated correct-coding edits pairing comprehensive Column 1 and bundled Column 2 procedures (with CCMI 0/1/9) alongside Medically Unlikely Edits capping maximum daily units per beneficiary.', unitId: NHA_CBCS_UNITS[0].id },
    { term: 'Exclusive Provider Organization (EPO)', definition: 'Commercial managed care plan covering strictly in-network care (except emergencies) with zero routine out-of-network benefits, yet requiring no PCP gatekeeper referral for specialists.', unitId: NHA_CBCS_UNITS[1].id },
    { term: 'Non-PAR Limiting Charge', definition: 'Federal statutory ceiling prohibiting Non-Participating Medicare providers on unassigned claims from charging beneficiaries more than 115% of the Non-PAR approved fee (109.25% of PAR).', unitId: NHA_CBCS_UNITS[1].id },
    { term: 'Medicare Secondary Payer (MSP)', definition: 'Federal statutory rules requiring employer group health plans (aged >=20, disability >=100, ESRD 30 months), Workers’ Comp, or auto liability to pay primary ahead of Medicare.', unitId: NHA_CBCS_UNITS[1].id },
    { term: 'CHAMPVA vs. TRICARE', definition: 'VA-administered CHAMPVA covers eligible dependents of 100% permanently service-disabled or deceased veterans who are ineligible for DoD-administered TRICARE active/retired military plans.', unitId: NHA_CBCS_UNITS[1].id },
    { term: 'NAIC Birthday Rule', definition: 'Standard Coordination of Benefits rule designating the parent whose birthday (calendar MONTH and DAY only, ignoring birth year) occurs earlier in the year as primary for dependent children.', unitId: NHA_CBCS_UNITS[1].id },
    { term: 'Subrogation', definition: 'Legal contractual right enabling a health insurer that paid accident-related medical claims to recover its disbursements from a liable third party’s auto or general liability insurer.', unitId: NHA_CBCS_UNITS[1].id },
    { term: 'National Provider Identifier (NPI)', definition: 'Unique 10-digit intelligence-free HIPAA standard identifier assigned to individual clinicians (Type 1) or healthcare organizations and group practices (Type 2).', unitId: NHA_CBCS_UNITS[1].id },
    { term: 'HIPAA EDI X12 837 / 835', definition: 'Standard electronic transaction sets for submitting healthcare claims (837P Professional / 837I Institutional) and receiving Electronic Remittance Advices with payment details (835).', unitId: NHA_CBCS_UNITS[1].id },
    { term: 'Excludes1 vs. Excludes2', definition: 'ICD-10-CM Tabular List notes where Excludes1 means mutually exclusive ("not coded here"—never code both) and Excludes2 means "not included here" (both codes may be billed if present).', unitId: NHA_CBCS_UNITS[2].id },
    { term: 'ICD-10-CM 7th Characters A / D / S', definition: 'Episode-of-care extensions for injuries where A denotes active treatment, D denotes routine healing/aftercare, and S denotes late-effect sequela sequenced after the residual condition.', unitId: NHA_CBCS_UNITS[2].id },
    { term: 'Medical Decision Making (MDM)', definition: 'Primary CPT E/M leveling methodology evaluating Problems Addressed, Data Reviewed/Analyzed, and Management Risk, where meeting or exceeding 2 of 3 elements establishes the visit level.', unitId: NHA_CBCS_UNITS[2].id },
    { term: 'Global Surgical Package', definition: 'Bundled surgical reimbursement encompassing routine pre-, intra-, and post-operative care across 0-day (endoscopy), 10-day (minor), or 90-day (major: 1 pre + surgery + 90 post) windows.', unitId: NHA_CBCS_UNITS[2].id },
    { term: 'CPT Add-On Code (+)', definition: 'Supplemental procedure code describing extra work performed with a designated primary procedure; never reported standalone and always exempt from modifier -51 multiple-procedure reductions.', unitId: NHA_CBCS_UNITS[2].id },
    { term: 'NCD vs. LCD', definition: 'Medicare medical-necessity policies where National Coverage Determinations (NCDs) bind CMS nationwide and Local Coverage Determinations (LCDs) govern regional MAC jurisdictions.', unitId: NHA_CBCS_UNITS[2].id },
    { term: 'RBRVS & GPCI', definition: 'Medicare’s Resource-Based Relative Value Scale pricing physician services by weighting Work, Practice Expense, and Malpractice RVUs with regional Geographic Practice Cost Indices times a Conversion Factor.', unitId: NHA_CBCS_UNITS[3].id },
    { term: 'MS-DRG & CC/MCC', definition: 'Inpatient hospital prospective payment classification multiplying a hospital base rate by a diagnosis-group relative weight adjusted upward for documented Comorbidities/Complications (CC/MCC).', unitId: NHA_CBCS_UNITS[3].id },
    { term: 'CARC / RARC & Group Codes', definition: 'ERA adjustment architecture pairing Group Codes (CO contractual write-off, PR patient responsibility, OA other) with numeric Reason Codes (CARC) and supplemental Remark Codes (RARC).', unitId: NHA_CBCS_UNITS[3].id },
    { term: 'Claim Rejection vs. Denial', definition: 'Rejections fail pre-adjudication syntax/front-end edits with no ERA (fix and refile original), whereas Denials complete adjudication with an ERA requiring a Frequency Code 7 correction or formal appeal.', unitId: NHA_CBCS_UNITS[3].id },
    { term: 'Fair Debt Collection Practices Act (FDCPA)', definition: 'Federal consumer law prohibiting third-party debt collectors from calling outside 8 a.m.–9 p.m., harassing debtors, or disclosing unpaid medical balances to unauthorized third parties.', unitId: NHA_CBCS_UNITS[3].id },
    { term: 'Days in A/R & Net Collection Rate', definition: 'Core revenue-cycle KPIs measuring average collection speed (Total A/R divided by Average Daily Charges, <=35–40d) and percentage of net collectible dollars recovered after contractual write-offs (>=95%).', unitId: NHA_CBCS_UNITS[3].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'cbcs-pb-01',
      unitId: NHA_CBCS_UNITS[0].id,
      title: 'Separating Stark Law Strict Liability, AKS Criminal Intent, ABN Modifiers & NCCI CCMI 0/1',
      misconception: 'Confusing Stark Law with the Anti-Kickback Statute, appending modifier -GA without a signed ABN, or applying modifier -59 to bypass NCCI CCMI "0" edits.',
      remediationSteps: [
        'Anchor statute triggers cleanly: Stark Law = civil STRICT LIABILITY (no intent required) on physician DHS self-referrals; AKS = criminal INTENT-BASED ban on remuneration for federal referrals.',
        'Lock Medicare liability modifiers: -GA = signed mandatory ABN on file (Option 1), -GZ = expected denial with NO ABN on file, -GY = statutorily excluded benefit.',
        'Inspect NCCI PTP CCMI before unbundling: "0" NEVER permits a modifier bypass; "1" allows -59/X{EPSU} strictly when clinical documentation proves a distinct site, encounter, or structure.',
      ],
      practiceItemIds: [...byTopic('1.3').slice(0, 2), ...byTopic('1.4').slice(0, 2), ...byTopic('1.5').slice(0, 2)],
    },
    {
      id: 'cbcs-pb-02',
      unitId: NHA_CBCS_UNITS[1].id,
      title: 'Zero-Error Medicare Non-PAR Limiting Charge (109.25%), MSP Thresholds & COB Birthday Rule',
      misconception: 'Computing the Limiting Charge as 115% of the PAR fee, using birth year under the Birthday Rule, or mixing up MSP employer thresholds.',
      remediationSteps: [
        'Compute Medicare Non-PAR fees in two steps: Non-PAR Allowed = PAR × 0.95, then Limiting Charge = Non-PAR × 1.15 (always exactly 109.25% of PAR!).',
        'Verify MSP thresholds strictly: Working Aged 65+ (>= 20 employees), Disabled <65 (>= 100 employees), ESRD (30-month coordination period regardless of employer size).',
        'Apply NAIC COB hierarchy: Self > Dependent; Court Decree > Birthday Rule; Birthday Rule compares MONTH & DAY only (never birth year!), and always wait for Primary EOB before billing secondary.',
      ],
      practiceItemIds: [...byTopic('2.2').slice(0, 3), ...byTopic('2.4').slice(0, 3)],
    },
    {
      id: 'cbcs-pb-03',
      unitId: NHA_CBCS_UNITS[1].id,
      title: 'Mastering CMS-1500 Boxes, NPI Type 1/2 & HIPAA EDI X12 Transaction Sets',
      misconception: 'Transposing CMS-1500 Boxes 12 and 13, mixing up Type 1 vs. Type 2 NPIs, or confusing X12 270/271, 276/277, 835, and 837.',
      remediationSteps: [
        'Anchor CMS-1500 core boxes: Box 12 = Release of Info, Box 13 = Assignment of Benefits, Box 21 = ICD-10 (A–L), Box 23 = Prior Auth, Box 24E = Diagnosis Pointers, Box 24J = Rendering Type 1 NPI, Box 33a = Billing Type 2 NPI.',
        'Separate institutional vs. professional claims: CMS-1500 = X12 837P (Professional); UB-04 = X12 837I (Institutional facility with Revenue Codes in FL 42).',
        'Drill X12 pairs: 270/271 = Eligibility (ask/answer), 276/277 = Claim Status (ask/answer), 278 = Prior Auth, 837 = Claim, 835 = Remittance/ERA, 999 = Syntax Acknowledgment.',
      ],
      practiceItemIds: [...byTopic('2.5').slice(0, 6)],
    },
    {
      id: 'cbcs-pb-04',
      unitId: NHA_CBCS_UNITS[2].id,
      title: 'Eliminating ICD-10-CM 7th-Character, Excludes1/2 & Outpatient Rule-Out Coding Errors',
      misconception: 'Coding "rule out" diagnoses on outpatient claims, assigning 7th character "D" to a second active surgical visit, or rejecting valid coexisting codes under Excludes2.',
      remediationSteps: [
        'Apply the setting split: Outpatient claims NEVER code probable/suspected/rule-out conditions (code signs/symptoms); Inpatient discharge summaries DO code probable/suspected conditions as confirmed.',
        'Remember Excludes1 = "NOT CODED HERE" (mutually exclusive—never both) vs. Excludes2 = "NOT INCLUDED HERE" (may code BOTH if documented).',
        'Assign 7th characters by phase of care: "A" = active treatment (even across multiple visits/transfers), "D" = routine healing/recovery, "S" = sequela sequenced AFTER the residual condition.',
      ],
      practiceItemIds: [...byTopic('3.1').slice(0, 4), ...byTopic('3.5').slice(0, 2)],
    },
    {
      id: 'cbcs-pb-05',
      unitId: NHA_CBCS_UNITS[2].id,
      title: 'Locking E/M Time/MDM Rules, Global Windows & High-Risk Billing Modifiers (-25/-57/-78/-79/-51)',
      misconception: 'Using modifier -25 for a major 90-day surgery decision, appending -51 to CPT add-on codes, or restarting the global clock on a -78 unplanned OR return.',
      remediationSteps: [
        'Select office E/M strictly by MDM (2 of 3 elements: Problems, Data, Risk) OR total date-of-service provider time (Est 10/20/30/40m; New 15/30/45/60m); apply 3-year same-group/same-specialty rule.',
        'Separate surgery E/M modifiers: -25 = significant E/M same day as 0/10-day MINOR procedure; -57 = decision for 90-day MAJOR surgery (day before or day of); -24 = unrelated E/M inside global.',
        'Lock OR return & pricing modifiers: -78 = unplanned complication (intraop % only, NO global reset), -79 = unrelated (100% + NEW global), -51 = multiple procedures (highest RVU 1st; NEVER on + add-on codes).',
      ],
      practiceItemIds: [...byTopic('3.2').slice(0, 2), ...byTopic('3.3').slice(0, 2), ...byTopic('3.4').slice(0, 2)],
    },
    {
      id: 'cbcs-pb-06',
      unitId: NHA_CBCS_UNITS[3].id,
      title: 'Zero-Error ERA Posting (CO vs. PR), Cost-Sharing Math, 5-Level Appeals & Net Collection Rate',
      misconception: 'Billing patients for CO-45 write-offs, applying coinsurance before deducting the deductible, resubmitting denied claims without Frequency Code 7, or confusing GCR with NCR.',
      remediationSteps: [
        'Enforce ERA group-code boundaries: CO (Contractual Obligation, e.g., CO-45 = Billed − Allowed) is ALWAYS written off by the provider; ONLY PR (PR-1 Ded, PR-2 Coins, PR-3 Copay) shifts to the patient.',
        'Compute patient share in strict order: 1) Remaining Deductible, 2) Coinsurance × (Allowed − Deductible), 3) Cap total annual share at OOP Maximum.',
        'Separate Rejections (refile original) from Denials (Freq Code 7 + ICN or Appeals: MAC 120d -> QIC 180d -> ALJ/Council/Fed Ct 60d), and compute NCR = Payments ÷ (Charges − Contractual).',
      ],
      practiceItemIds: [...byTopic('4.2').slice(0, 2), ...byTopic('4.3').slice(0, 2), ...byTopic('4.4').slice(0, 1), ...byTopic('4.5').slice(0, 1)],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'cbcs-ws-01-compliance-hipaa-abn-ncci',
      title: 'Workshop 1: Revenue Cycle Compliance Audit — HITECH Breach, Stark/AKS, ABN/GFE & NCCI Edits',
      chapterId: 'cbcs-ch-01',
      unitId: NHA_CBCS_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'As lead compliance specialist for a multispecialty clinic, you uncover four urgent audit findings in one week: (1) A billing vendor loses an unencrypted flash drive exposing ePHI for 615 clinic patients in one county; (2) An orthopedic partner refers Medicare physical therapy patients to a clinic wholly owned by his spouse without an exception, claiming "no corrupt intent"; (3) Front-desk staff billed an uninsured patient $1,420 after issuing a $950 Good Faith Estimate, and separately handed a Medicare beneficiary an ABN AFTER an uncovered screening test was performed; and (4) A biller appended modifier -59 to force payment on an NCCI PTP pair displaying CCMI "0". Draft the complete corrective compliance action plan.',
      stimulus: '615-patient unencrypted breach | Medicare PT referral to spouse-owned clinic (no exception) | Self-pay $1,420 vs $950 GFE + post-service Medicare ABN | Modifier -59 on NCCI CCMI 0.',
      taskParts: [
        'Specify every mandatory HITECH Breach Notification recipient and statutory deadline for the 615-patient breach and verify the Business Associate Agreement obligation.',
        'Identify the exact federal fraud/abuse statute violated by the spouse-owned physical therapy referral and explain why "good-faith lack of intent" is NOT a legal defense.',
        'Evaluate both patient-notice defects (the $470 GFE discrepancy vs. federal threshold and the invalid post-service ABN + required modifier) and resolve the NCCI CCMI "0" unbundling error.',
      ],
      planningFrame: [
        { step: '1. HITECH Breach', guidance: '615 patients >= 500 threshold -> notify (a) affected individuals, (b) HHS OCR, AND (c) prominent local media without unreasonable delay and <= 60 calendar days! Verify BAA liability.' },
        { step: '2. Stark Law', guidance: 'Physical Therapy is a Designated Health Service (DHS) + immediate family financial tie + Medicare referral = STARK LAW violation! Stark is CIVIL STRICT LIABILITY (intent is irrelevant!).' },
        { step: '3. GFE, ABN & NCCI', guidance: '$1,420 - $950 = $470 excess (>= $400 NSA threshold -> patient can invoke PPDR within 120d!). Post-service ABN is INVALID (must precede service) -> append -GZ and absorb write-off! NCCI CCMI "0" = NEVER bypass with -59 -> remove Column 2 code and refund any overpayment within 60d!' },
      ],
      sampleOutline: [
        'HITECH Breach Response: Because 615 affected individuals exceeds the 500-person threshold in a single jurisdiction, the clinic (and vendor under its BAA) must notify affected patients, HHS Office for Civil Rights (OCR), and prominent local media without unreasonable delay and no later than 60 calendar days from discovery, while enforcing encryption safeguards.',
        'Stark Law Violation: Physical therapy is a Medicare Designated Health Service (DHS) and a spouse constitutes an immediate family member. Because the Physician Self-Referral Law (Stark Law) is a strict-liability civil statute requiring zero proof of corrupt intent, all non-exempt Medicare referrals to the spouse-owned clinic must halt immediately and affected claims must be evaluated for self-disclosure/refund.',
        'No Surprises Act, ABN & NCCI Remediation: First, the $1,420 invoice exceeds the $950 Good Faith Estimate by $470 (above the $400 trigger), entitling the self-pay patient to invoke Patient-Provider Dispute Resolution within 120 calendar days. Second, an ABN signed AFTER a service is invalid; the clinic cannot shift liability to the Medicare beneficiary and must report modifier -GZ (or write off the charge). Third, an NCCI PTP edit with CCMI "0" can NEVER be overridden with modifier -59; remove the bundled Column 2 code and refund any resulting Medicare overpayment within 60 calendar days.',
      ],
      commonPitfalls: [
        'Waiting for the annual calendar-year HHS breach log when more than 500 patients are affected.',
        'Confusing Stark Law strict liability with Anti-Kickback Statute intent or appending modifier -GA on a post-service ABN.',
      ],
      successCriteria: [
        '60-day notice to individuals, HHS OCR, and media for >= 500 breach is stated accurately.',
        'Stark Law strict liability on spouse-owned DHS referral is clearly distinguished from intent-based AKS.',
        '$470 >= $400 PPDR trigger, invalid post-service ABN (-GZ/write-off), and CCMI "0" non-bypass rule are exact.',
      ],
    },
    {
      id: 'cbcs-ws-02-payers-medicare-cob-edi',
      title: 'Workshop 2: Medicare Non-PAR Math, MSP Priority, COB Birthday Rule & CMS-1500/X12 Audit',
      chapterId: 'cbcs-ch-02',
      unitId: NHA_CBCS_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'You are auditing three front-end billing accounts before electronic clearinghouse transmission: (1) A Non-Participating provider performs an outpatient procedure with a $400.00 Medicare PAR fee schedule allowance on an unassigned claim (patient’s Part B deductible is already met); (2) A married couple living together covers their 9-year-old son under both employer PPOs—Father was born December 8, 1979 (Plan allows $800, pays 80% = $640) and Mother was born May 14, 1985 (Plan allows $720); and (3) A 66-year-old active employee at a 45-person firm has employer GHP plus Original Medicare, and the clerk entered the clinic’s Type 2 NPI in CMS-1500 Box 24J while submitting X12 835 to check eligibility. Resolve all calculations and claim corrections.',
      stimulus: 'Non-PAR unassigned $400 PAR fee (ded met) | Child COB: Dad 12/08/1979 vs Mom 05/14/1985 (allowed $720/$800) | 66yo active worker @ 45-emp firm + Box 24J Type 2 NPI + X12 835 eligibility.',
      taskParts: [
        'Calculate the exact Medicare Non-PAR approved amount, Medicare 80% payment, maximum federal Limiting Charge, and exact patient balance on the $400.00 PAR fee procedure.',
        'Determine primary vs. secondary payer under the NAIC Birthday Rule for the 9-year-old child, and compute exact secondary payment assuming primary paid $576 (80% of $720, leaving $144 coinsurance) and secondary allows $800.',
        'Determine MSP primary payer for the 66-year-old active employee, correct the CMS-1500 Box 24J / 33a NPI placement, and replace X12 835 with the exact HIPAA EDI transaction pair for eligibility verification.',
      ],
      planningFrame: [
        { step: '1. Non-PAR Math', guidance: 'Non-PAR Allowed = $400 × 0.95 = $380.00 -> Medicare pays 80% of $380 = $304.00 -> Limiting Charge = $380 × 1.15 = $437.00 (109.25% of $400!) -> Patient pays $437.00 - $304.00 = $133.00!' },
        { step: '2. COB Birthday Rule', guidance: 'Ignore birth YEAR! May 14 precedes December 8 -> MOTHER’s plan is PRIMARY! Mom’s plan paid $576 (leaving $144 patient coinsurance). Father’s secondary allows $800 -> min($800 - $576 = $224, $144) = $144 paid by Father’s secondary -> $0 patient balance!' },
        { step: '3. MSP, NPI & EDI', guidance: '66yo active employee at 45-employee firm (>= 20 threshold!) -> Employer GHP is PRIMARY, Medicare is SECONDARY! Box 24J = Rendering Physician TYPE 1 NPI; Box 33a = Billing Group TYPE 2 NPI! Eligibility = X12 270/271 (835 is ERA payment, 837P is claim)!' },
      ],
      sampleOutline: [
        'Medicare Non-PAR Limiting Charge Math: The Non-PAR approved allowance equals 95% of $400.00 = $380.00. Medicare Part B pays 80% of the Non-PAR allowance ($380.00 × 0.80 = $304.00). On an unassigned claim, the federal Limiting Charge equals 115% of $380.00 = $437.00 (exactly 109.25% of the $400 PAR fee), making the beneficiary’s maximum balance $437.00 − $304.00 = $133.00.',
        'COB Birthday Rule & Secondary Payment: Because the NAIC Birthday Rule compares ONLY calendar month and day (ignoring birth year), Mother’s plan (May 14) is PRIMARY and Father’s plan (December 8) is SECONDARY. After Mother’s plan adjudicates and pays $576 on its $720 allowance (leaving $144 coinsurance), bill Father’s plan with Mother’s EOB attached; Father’s plan pays min($800 − $576, $144) = $144, leaving $0 patient balance.',
        'MSP, NPI & X12 Corrections: Because the 66-year-old active employee’s firm employs 45 workers (>= 20-employee Working Aged MSP threshold), the employer group plan MUST be billed PRIMARY and Medicare SECONDARY. On CMS-1500, place the rendering clinician’s Type 1 NPI in Box 24J and the clinic’s Type 2 Organizational NPI in Box 33a. Finally, transmit HIPAA X12 270/271 for electronic eligibility verification (reserving 837P for professional claims and 835 for ERA remittance).',
      ],
      commonPitfalls: [
        'Computing Limiting Charge as 115% of $400 ($460) instead of 115% of $380 ($437).',
        'Selecting Father’s plan as primary because 1979 is an earlier birth year than 1985.',
      ],
      successCriteria: [
        '$380 Non-PAR fee, $304 Medicare payment, $437 Limiting Charge, and $133 patient balance are exact.',
        'Mother primary (May 14 < Dec 8) and $144 secondary payment ($0 patient balance) are exact.',
        'Employer GHP primary (>= 20 MSP), Box 24J Type 1 vs. Box 33a Type 2 NPI, and X12 270/271 are accurate.',
      ],
    },
    {
      id: 'cbcs-ws-03-coding-em-surgery-modifiers',
      title: 'Workshop 3: Multi-Encounter Coding & Modifier Audit — ICD-10-CM, E/M, Global Surgery & Queries',
      chapterId: 'cbcs-ch-03',
      unitId: NHA_CBCS_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'Review four outpatient coding scenarios flagged during pre-bill quality audit: (1) A patient who saw Dr. Lin (Dermatology) 20 months ago returns to Dr. Gomez (Cardiology) in the same multispecialty group for 48 total provider minutes evaluating chest discomfort ("rule out angina" with confirmed exertional dyspnea and ECG review); (2) A patient 18 days post 90-day global hip replacement returns to the OR for unplanned evacuation of a surgical hematoma; (3) A surgeon performs three unrelated procedures in one session priced at $1,200, $800, and $400 plus one CPT "+ add-on" code priced at $250; and (4) A pathology report identifies basal cell carcinoma, yet the surgeon’s note only lists "skin lesion, site unspecified." Determine exact coding, pricing, and query actions.',
      stimulus: 'Derm 20m ago -> Cardio 48m "rule out angina" + dyspnea | Day 18/90 unplanned OR hematoma | 3 procs ($1,200/$800/$400) + add-on ($250) | Unspecified site + path basal cell.',
      taskParts: [
        'Classify patient status (New vs. Established) for the Cardiology visit under the 3-year rule, select the exact time-based E/M code for 48 minutes, and explain how to code "rule out angina" vs. dyspnea on an outpatient claim.',
        'Select the exact surgical modifier for the Day-18 unplanned return to the OR, state whether a new 90-day global clock starts, and calculate total reimbursement for the three procedures ($1,200/$800/$400) plus the $250 add-on code.',
        'Draft a compliant, non-leading provider query resolving the unspecified anatomic site and pathology confirmation without violating coding ethics.',
      ],
      planningFrame: [
        { step: '1. E/M & ICD-10', guidance: 'Dermatology != Cardiology (different specialty!) -> NEW patient under 3-year rule! 48 total minutes meets 45-min threshold for CPT 99204 (below 60m for 99205)! Outpatient rule = NEVER code "rule out angina" -> code confirmed exertional dyspnea only!' },
        { step: '2. OR Return & -51/+', guidance: 'Unplanned OR return for related surgical complication inside 90d global = Modifier -78 (pays intraop portion ~70%, NO new global period reset!). Pricing: $1,200 (100%) + $800×0.50 ($400, -51) + $400×0.50 ($200, -51) + $250 (100% add-on, NO -51!) = $2,050!' },
        { step: '3. Non-Leading Query', guidance: 'Cite pathology finding + operative note neutrally, ask provider to specify exact anatomic site/laterality and confirm final diagnosis with neutral options ("unable to determine"), mentioning ZERO reimbursement figures!' },
      ],
      sampleOutline: [
        'E/M Status, Time & Outpatient Diagnosis: Because Dermatology and Cardiology are different specialties, the patient is a NEW patient to Cardiology despite visiting the same multispecialty group 20 months ago. Total provider date-of-service time of 48 minutes meets the 45-minute threshold for CPT 99204. Per ICD-10-CM outpatient guidelines, do NOT report "rule out angina"; assign only the confirmed symptom code for exertional dyspnea.',
        'Global Complication & Multiple/Add-On Pricing: Append modifier -78 (Unplanned Return to the OR for a Related Procedure) to the hematoma evacuation—it reimburses the intraoperative percentage (~70%) and does NOT restart a new 90-day global period. For the multi-procedure session, sequence highest RVU first at 100% ($1,200), apply modifier -51 at 50% to the second ($400) and third ($200) procedures, and bill the "+ add-on" code at 100% ($250) with NO modifier -51, totaling $1,200 + $400 + $200 + $250 = $2,050.',
        'Compliant Provider Query: Issue a concise, non-leading written query citing the surgical excision note and confirmed pathology report showing basal cell carcinoma, asking the physician to clarify the exact anatomical site/laterality and confirm the final malignancy diagnosis (offering neutral response options including "other" or "unable to determine") with zero mention of fee impact.',
      ],
      commonPitfalls: [
        'Classifying the patient as Established simply because they visited another specialty in the same group practice.',
        'Applying a 50% modifier -51 reduction to the $250 "+ add-on" code ($1,925 instead of $2,050) or restarting a new 90-day global for modifier -78.',
      ],
      successCriteria: [
        'New patient status (different specialty), CPT 99204 (48 min >= 45 min), and symptom-only outpatient coding are exact.',
        'Modifier -78 (no global reset) and $2,050 multi-procedure + add-on pricing ($1,200 + $400 + $200 + $250) are exact.',
        'Query is strictly non-leading, factual, requests site/diagnosis confirmation, and omits reimbursement dollars.',
      ],
    },
    {
      id: 'cbcs-ws-04-reimbursement-era-appeals-kpis',
      title: 'Workshop 4: RBRVS/ERA Reconciliation, Patient Cost-Sharing, Medicare Appeals & Quarterly A/R KPI Audit',
      chapterId: 'cbcs-ch-04',
      unitId: NHA_CBCS_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'Your clinic director requests an end-of-quarter financial and A/R audit covering four datasets: (1) Compute RBRVS payment for CPT X with wRVU=3.0 (wGPCI=1.00), peRVU=2.0 (peGPCI=1.00), mpRVU=1.0 (mpGPCI=1.80) at CF=$30.00; (2) Reconcile an ERA where Billed=$1,500, Contracted Allowed=$1,000, patient has $200 remaining deductible, 20% coinsurance, and $300 remaining on annual OOP Max; (3) A claim denied CO-50 by the MAC 95 days ago was accidentally re-filed unchanged causing CO-18—determine the proper recovery path; and (4) Quarterly clinic metrics show Total A/R=$450,000, 90-Day Gross Charges=$1,125,000, Contractual Adjustments=$225,000, Payments=$855,000, Clean Claims=1,880 of 2,000 submitted, and Denied Claims=120 of 2,000. Compute every KPI and compare against industry benchmarks.',
      stimulus: 'RBRVS w3/pe2/mp1(1.8)*30 | ERA $1,500 billed/$1,000 allowed, $200 ded, 20% coins, $300 rem OOP Max | Day-95 CO-50 + CO-18 | A/R $450k, 90d Chg $1.125M, Adj $225k, Pay $855k, 1,880/2,000 clean, 120 denied.',
      taskParts: [
        'Calculate the exact RBRVS reimbursement for CPT X using separate GPCI multipliers.',
        'Compute exact CO-45 contractual write-off, uncapped patient share vs. OOP-capped patient responsibility, and exact insurer payment on the $1,500/$1,000 ERA.',
        'Correct the Day-95 CO-50/CO-18 appeal error using the Medicare 5-level appeals rules, AND compute Average Daily Charges, Days in A/R, Net Collection Rate, Clean Claim Rate, and Denial Rate against target benchmarks.',
      ],
      planningFrame: [
        { step: '1. RBRVS Math', guidance: '[(3.0×1.0) + (2.0×1.0) + (1.0×1.8)] × $30 = (3.0 + 2.0 + 1.8) × $30 = 6.8 × $30 = $204.00!' },
        { step: '2. ERA & OOP Cap', guidance: 'CO-45 write-off = $1,500 - $1,000 = $500. Uncapped patient = $200 ded + 20%×($1,000-$200=$800)=$160 -> $360, BUT remaining OOP Max = $300 -> Patient pays STRICTLY $300 ($200 PR-1 + $100 PR-2), Insurer pays $1,000 - $300 = $700!' },
        { step: '3. Appeals & KPIs', guidance: 'Day 95 is inside 120-day Level 1 MAC Redetermination window! File L1 Redetermination with records (NOT duplicate CO-18!). Daily Chg = $1,125,000/90 = $12,500 -> Days A/R = $450,000/$12,500 = 36.0d (PASS <=40d). NCR = $855,000/($1,125,000-$225,000=$900,000) = 95.0% (PASS >=95%). CCR = 1,880/2,000 = 94.0% (slightly below 95% target!). Denial = 120/2,000 = 6.0% (ABOVE <5% target—needs front-end scrubbing fix!).' },
      ],
      sampleOutline: [
        'RBRVS Fee Calculation: Multiplying each RVU by its matching GPCI gives (3.0 × 1.00) + (2.0 × 1.00) + (1.0 × 1.80) = 6.80 geographically adjusted RVUs; multiplying by the $30.00 Conversion Factor yields exactly $204.00.',
        'ERA Posting & OOP Maximum Cap: Contractual write-off (CO-45) equals $1,500 − $1,000 = $500 (never billed to patient). Uncapped patient share would be $200 deductible + 20% of $800 ($160) = $360; however, because only $300 remains before the annual Out-of-Pocket Maximum, patient responsibility is strictly capped at $300 ($200 PR-1 + $100 PR-2) and the payer remits $1,000 − $300 = $700.',
        'Medicare Appeal & KPI Audit: Because 95 days falls inside the 120-day Level 1 deadline, stop refiling duplicate claims (CO-18) and immediately submit a Level 1 MAC Redetermination appeal with supporting clinical documentation. Quarterly KPIs: Average Daily Charges = $1,125,000 ÷ 90 = $12,500; Days in A/R = $450,000 ÷ $12,500 = 36.0 days (meets <= 40d benchmark); Net Collection Rate = $855,000 ÷ ($1,125,000 − $225,000) = 95.0% (meets >= 95% benchmark); Clean Claim Rate = 1,880 ÷ 2,000 = 94.0% (below 95% target); Denial Rate = 120 ÷ 2,000 = 6.0% (exceeds < 5% target—prioritize claim scrubber edits and prior-auth controls).',
      ],
      commonPitfalls: [
        'Forgetting to cap the $360 calculated deductible/coinsurance at the patient’s $300 remaining Out-of-Pocket Maximum.',
        'Dividing $855,000 payments by $1,125,000 gross charges (76.0% GCR) instead of $900,000 net collectible charges (95.0% NCR).',
      ],
      successCriteria: [
        'RBRVS payment of $204.00 is exact.',
        '$500 CO-45 write-off, $300 OOP-capped patient balance, and $700 payer payment are exact.',
        'Level 1 MAC Redetermination (within 120d) and all 5 KPIs (Daily $12,500, Days A/R 36.0d, NCR 95.0%, CCR 94.0%, Denial 6.0%) with benchmark verdicts are exact.',
      ],
    },
  ];

  const flashcards = [
    { id: 'cbcs-fc-01', unitId: NHA_CBCS_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'List the three phases of the healthcare revenue cycle and explain why front-end verification drives clean claims.', back: 'Front-end covers scheduling, demographics, eligibility, prior auth, and POS collection; mid-cycle covers documentation, charge capture, coding, and scrubbing; back-end covers clearinghouse filing, ERA posting, appeals, and A/R closure.' },
    { id: 'cbcs-fc-02', unitId: NHA_CBCS_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize HIPAA TPO, Minimum Necessary, patient access deadline, and HITECH 500+ breach notice rules.', back: 'TPO (Treatment, Payment, Operations) needs no patient authorization; Minimum Necessary exempts Treatment; patient record access deadline is 30 days; unsecured breaches affecting 500+ residents require notifying individuals, HHS OCR, and media within 60 days.' },
    { id: 'cbcs-fc-03', unitId: NHA_CBCS_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast the False Claims Act (FCA), Anti-Kickback Statute (AKS), and Stark Law.', back: 'FCA imposes civil treble (3x) damages and qui tam awards for knowing/reckless false federal claims; AKS is a criminal intent-based ban on remuneration for referrals (with Safe Harbors); Stark Law is a civil strict-liability ban on physician DHS self-referrals.' },
    { id: 'cbcs-fc-04', unitId: NHA_CBCS_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Distinguish ABN modifiers -GA, -GZ, and -GY and state the No Surprises Act GFE dispute threshold.', back: 'On Original Medicare claims, -GA indicates a valid pre-service signed ABN (Option 1), -GZ indicates an expected denial with NO ABN on file, and -GY indicates a statutory exclusion; under the No Surprises Act, a final self-pay bill >= $400 above the GFE triggers PPDR.' },
    { id: 'cbcs-fc-05', unitId: NHA_CBCS_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast NCCI PTP CCMI indicators 0 vs. 1, MUEs, and the roles of MAC, RAC, and UPIC contractors.', back: 'NCCI PTP CCMI 0 never allows a modifier bypass whereas 1 permits -59/X{EPSU} with distinct clinical documentation; MUEs cap daily units per beneficiary; MACs process claims/LCDs/TPE, RACs audit post-pay (3-yr lookback), and UPICs investigate fraud.' },
    { id: 'cbcs-fc-06', unitId: NHA_CBCS_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare HMO, PPO, POS, and EPO network/referral rules and distinguish a referral from prior authorization.', back: 'HMOs require in-network care plus PCP referrals, EPOs require in-network care with NO PCP referral, PPOs cover in/out-of-network without referrals, and POS plans mix PCP referrals with out-of-network options; referrals come from the PCP while prior auth comes from the payer.' },
    { id: 'cbcs-fc-07', unitId: NHA_CBCS_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State Medicare Non-PAR Limiting Charge math and the three Medicare Secondary Payer (MSP) thresholds.', back: 'Non-PAR allowance is 95% of PAR and the unassigned Limiting Charge is 115% of Non-PAR (109.25% of PAR); Medicare pays secondary for Working Aged 65+ (>= 20 employees), Disability <65 (>= 100 employees), ESRD (30-month window, any size), and Workers’ Comp/auto.' },
    { id: 'cbcs-fc-08', unitId: NHA_CBCS_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Differentiate Medicaid, TRICARE, CHAMPVA, and Workers’ Compensation billing and balance-billing rules.', back: 'Medicaid is payer of last resort with EPSDT (<21) and zero balance billing; TRICARE (DoD) serves active/retired military families while CHAMPVA (VA) serves 100% disabled/deceased veteran dependents; Workers’ Comp covers 100% of job injuries with $0 patient copay.' },
    { id: 'cbcs-fc-09', unitId: NHA_CBCS_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain the NAIC COB Birthday Rule, divorced-parent COB order, and third-party subrogation.', back: 'The Birthday Rule assigns primary coverage to the parent with the earlier calendar MONTH and DAY (completely ignoring birth year); for divorced parents, a court decree overrides all else, followed by custodial parent; subrogation lets insurers recover accident payouts from liable third parties.' },
    { id: 'cbcs-fc-10', unitId: NHA_CBCS_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Map CMS-1500 Boxes 12, 13, 21, 23, 24E, 24J, 33a and HIPAA EDI X12 codes 837/835/270/271/276/277/278.', back: 'CMS-1500: 12=Release Info, 13=Assign Benefits, 21=ICD-10 (A–L), 23=Prior Auth, 24E=Pointers, 24J=Type 1 Rendering NPI, 33a=Type 2 Billing NPI; EDI X12: 837=Claim, 835=ERA, 270/271=Eligibility, 276/277=Status, 278=Prior Auth, 999=Syntax Ack.' },
    { id: 'cbcs-fc-11', unitId: NHA_CBCS_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State ICD-10-CM rules for outpatient uncertain diagnoses, Excludes1 vs. Excludes2, and 7th characters A/D/S.', back: 'Outpatient claims never code probable/rule-out diagnoses (code confirmed signs/symptoms); Excludes1 means mutually exclusive (never both) whereas Excludes2 permits coding both; 7th character A = active treatment, D = routine healing, and S = sequela sequenced after the residual condition.' },
    { id: 'cbcs-fc-12', unitId: NHA_CBCS_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the CPT E/M 3-Year New Patient Rule, MDM 2-of-3 rule, and New vs. Established total time thresholds.', back: 'A patient is New only if they had no face-to-face service from the same specialty/subspecialty in the same group within 3 years; office E/M selects strictly via MDM (2 of 3: Problems, Data, Risk) OR total date-of-service provider time (New 15/30/45/60m; Est 10/20/30/40m).' },
    { id: 'cbcs-fc-13', unitId: NHA_CBCS_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast 0/10/90-day global surgical windows and state the two absolute rules for CPT Add-On Codes (+).', back: 'Global periods span 0-day (1 day), 10-day minor (11 days), and 90-day major (1 pre-op + surgery + 90 post-op = 92 days; track routine follow-up with CPT 99024 at $0); CPT Add-On Codes (+) can never be billed alone and are always exempt from modifier -51.' },
    { id: 'cbcs-fc-14', unitId: NHA_CBCS_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Distinguish E/M modifiers (-24/-25/-57), OR return modifiers (-58/-78/-79), and pricing modifiers (-50/-51/-26/-TC).', back: '-24=Unrelated E/M in global, -25=Same-day minor proc, -57=Decision for 90d major surgery; -58=Planned/staged (new global), -78=Unplanned OR complication (~70%, NO global reset), -79=Unrelated (100%, new global); -50=150% bilateral, -51=100%+50%, -26=Prof, -TC=Tech.' },
    { id: 'cbcs-fc-15', unitId: NHA_CBCS_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Differentiate CMS NCDs from regional MAC LCDs and list requirements for a compliant provider query.', back: 'NCDs are nationwide CMS medical-necessity rules that always supersede regional MAC LCDs; compliant provider queries must be factual, concise, strictly non-leading with neutral response options, and never mention DRG/CPT reimbursement impact.' },
    { id: 'cbcs-fc-16', unitId: NHA_CBCS_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the Medicare RBRVS equation and contrast IPPS MS-DRGs, OPPS APCs, and PMPM capitation.', back: 'RBRVS Fee = [(wRVU × wGPCI) + (peRVU × peGPCI) + (mpRVU × mpGPCI)] × Conversion Factor; MS-DRG pays one inpatient lump sum (Base × Weight, lifted by CC/MCC), OPPS pays multiple outpatient APCs, and capitation pays fixed PMPM × Members.' },
    { id: 'cbcs-fc-17', unitId: NHA_CBCS_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Interpret ERA Group Codes CO, PR, and OA along with CARC codes CO-45, PR-1, PR-2, PR-3, and CO-16.', back: 'CO (Contractual Obligation, e.g., CO-45 Billed − Allowed, CO-16 missing info) must be absorbed/resolved by the provider and NEVER billed to the patient; PR (PR-1 Deductible, PR-2 Coinsurance, PR-3 Copay) transfers to the patient or secondary; OA marks COB/other adjustments.' },
    { id: 'cbcs-fc-18', unitId: NHA_CBCS_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast Rejections vs. Denials, Corrected Claim Frequency Code 7, and all 5 Original Medicare appeal levels.', back: 'Rejections fail pre-adjudication (no ERA; fix & refile original), whereas Denials are adjudicated (submit Frequency Code 7 + original ICN in Box 22 or appeal); Medicare appeals run L1 MAC (120d) -> L2 QIC (180d) -> L3 ALJ (60d) -> L4 Council (60d) -> L5 Federal District Court (60d).' },
    { id: 'cbcs-fc-19', unitId: NHA_CBCS_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Outline patient cost-sharing order, Medicare’s 60-day overpayment refund rule, TILA triggers, and FDCPA rules.', back: 'Apply Deductible first, then Coinsurance on (Allowed − Deductible), capped at OOP Max; refund Medicare credit balances within 60 days; TILA disclosures apply to >4 installments or interest; FDCPA restricts 3rd-party calls to 8 a.m.–9 p.m. with zero harassment or 3rd-party disclosure.' },
    { id: 'cbcs-fc-20', unitId: NHA_CBCS_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State formulas and benchmarks for Days in A/R, Net Collection Rate, Clean Claim Rate, and Denial Rate.', back: 'Days in A/R = Total A/R ÷ Avg Daily Charges (<= 35–40d); Net Collection Rate = Payments ÷ (Charges − Contractual Write-Offs) (>= 95%); Clean Claim Rate >= 95%; Initial Denial Rate < 5%; Aging >120 days < 10–15% of total A/R.' },
  ];

  const memoryAids = [
    {
      id: 'cbcs-aid-01',
      unitId: NHA_CBCS_UNITS[0].id,
      title: 'D1 Memory Anchor: "TPO No Auth · 60d/500+ Media · Stark=Strict / AKS=Intent · GA/GZ/GY · CCMI 0=Never"',
      content: 'Access <= 30d; Breach <= 60d (>=500 HHS + Media); Retain 6 yrs. FCA = 3x damages + qui tam; AKS = Criminal Intent; Stark = Civil Strict Liability DHS. ABN CMS-R-131 before service (5 yrs): -GA signed, -GZ missing, -GY statutory excl. NSA GFE >= $400 -> PPDR. NCCI CCMI 0 = never bypass, 1 = distinct mod.',
    },
    {
      id: 'cbcs-aid-02',
      unitId: NHA_CBCS_UNITS[1].id,
      title: 'D2 Memory Anchor: "Non-PAR=95% / Limit=109.25% · MSP 20/100/30m · Birthday=M/D Only · 837/835/270/276/278"',
      content: 'HMO(In+PCP), EPO(In, No PCP), POS(Out+PCP), PPO(Out, No PCP). Non-PAR = 95% PAR; Limiting Charge = 115% of Non-PAR (109.25% PAR). MSP: Aged >=20, Disab >=100, ESRD 30m. Medicaid=Last Resort, WC=$0 copay, CHAMPVA=VA. Birthday Rule = MONTH/DAY only! 837=Claim, 835=ERA, 270/271=Elig, 276/277=Status, 278=Auth.',
    },
    {
      id: 'cbcs-aid-03',
      unitId: NHA_CBCS_UNITS[2].id,
      title: 'D3 Memory Anchor: "Outpt=No Rule-Out · A=Active/D=Heal/S=Seq · Est 10/20/30/40 · 25=Minor/57=Major · +=No 51"',
      content: 'Excludes1 = Never both; Excludes2 = Both OK. New Pt = 3 yrs same specialty/group; MDM = 2 of 3; Est 10/20/30/40m, New 15/30/45/60m. Global 0/10/90 (1 pre+day+90=92d); 99024=$0. -24 Unrel E/M, -25 Minor, -57 Major; -58 Planned, -78 Complication (no reset), -79 Unrel. (+) Add-on = never alone, NEVER -51. NCD beats LCD.',
    },
    {
      id: 'cbcs-aid-04',
      unitId: NHA_CBCS_UNITS[3].id,
      title: 'D4 Memory Anchor: "RBRVS Sum(RVU*GPCI)*CF · CO=Write-Off / PR=Patient · 120-180-60-60-60 · Days<=40 / NCR>=95%"',
      content: 'CO-45 = Billed − Allowed (never bill pt); PR-1 Ded -> PR-2 Coins -> Cap @ OOP Max! Rejection = refile original; Denial = Freq 7 + ICN or Appeals (MAC 120d -> QIC 180d -> ALJ/Council/Fed Ct 60d). Refund Medicare <= 60d; FDCPA 8a–9p. Days A/R <= 35–40d; NCR >= 95%; CCR >= 95%; Denial < 5%.',
    },
  ];

  const topicDiagnosticRoutes = NHA_CBCS_TOPICS.map((t) => {
    const unit = NHA_CBCS_UNITS.find((u) => u.id === t.unitId);
    return {
      topicId: t.id,
      topicLabel: t.label,
      unitId: t.unitId,
      chapterId: `cbcs-ch-0${unit.number}`,
      itemIds: byTopic(t.id),
      recommendedThreshold: 0.75,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const uIdx = Math.floor(idx / 2.5);
    const ch = chapters[Math.min(uIdx, chapters.length - 1)];
    const startSec = (idx % 2) * 2;
    const secSlice = ch.sections.slice(startSec, startSec + 3);
    const topicIds = NHA_CBCS_TOPICS.filter((t) => t.unitId === ch.unitId).slice(startSec, startSec + 3).map((t) => t.id);
    const targetItems = items.filter((it) => topicIds.includes(it.topicId)).slice(0, 15);
    return {
      id: `cbcs-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${ch.title.replace(/^Chapter \d+: /, '')} — Block ${(idx % 2) + 1}`,
      unitId: ch.unitId,
      chapterId: ch.id,
      estimatedMinutes: 30,
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Complete ${secSlice.map((s) => s.heading).join(' & ')} and score >= 75% on 15 targeted NHA CBCS items.`,
    };
  });

  const spacedReviewPlans = NHA_CBCS_UNITS.map((u, idx) => ({
    id: `cbcs-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = NHA_CBCS_UNITS.map((u, idx) => ({
    id: `cbcs-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `cbcs-diag-0${idx + 1}-${['revenue-cycle-compliance', 'payers-cob-edi-claims', 'coding-modifiers-necessity', 'reimbursement-appeals-ar'][idx]}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 'cbcs-ladder-foundation',
      title: 'Ladder 1: Revenue Cycle, HIPAA, Commercial Plans, ICD-10-CM & ERA Basics (50 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 50).map((it) => it.id),
    },
    {
      id: 'cbcs-ladder-applied',
      title: 'Ladder 2: Stark/AKS, ABN/GFE, MSP/COB, E/M Time/MDM, Modifiers & Appeals (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 'cbcs-ladder-mastery',
      title: 'Ladder 3: Multi-Rule NCCI/RAC, Non-PAR Math, Global Modifiers, RBRVS/DRG & A/R KPIs (45 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard' || it.difficulty === 'medium').slice(0, 45).map((it) => it.id),
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    for (const u of NHA_CBCS_UNITS) {
      const uItems = items.filter((it) => it.domainId === u.id);
      formItems.push(...uItems.slice(fIdx * 25, fIdx * 25 + 25));
    }
    return {
      id: `cbcs-form-${fIdx + 1}`,
      title: `NHA CBCS Certified Billing & Coding Timed Form ${fIdx + 1} (100 Items · 120 Min)`,
      timeLimitMinutes: 120,
      itemCount: formItems.length,
      itemIds: formItems.map((it) => it.id),
    };
  });

  return {
    quickReference,
    glossary,
    misconceptionRemediationPlaybooks,
    constructedResponseWorkshops,
    flashcards,
    memoryAids,
    topicDiagnosticRoutes,
    studySessionPlans,
    spacedReviewPlans,
    unitReviewRoutes,
    reviewLadders,
    practiceForms,
  };
}

module.exports = { buildNhaCbcsStudyLayers };
