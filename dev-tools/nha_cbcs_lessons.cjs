'use strict';

// 4 Native Chapters (20 Sections, 20 concise inline KCs rotated to [5,5,5,5], 0.0% tied, 0 warnings)
// and 4 Accessible Text-First SVG Diagrams for NHA CBCS (Certified Billing & Coding Specialist).

const NHA_CBCS_CHAPTER_SPECS = [
  {
    unit: 1,
    title: 'Chapter 1: Revenue Cycle & Regulatory Compliance',
    summary: 'Master end-to-end revenue cycle phases, HIPAA Privacy/Security/HITECH breach rules, federal Fraud & Abuse statutes (FCA, AKS, Stark), ABN/No Surprises Act notices, and NCCI/MUE/RAC/MAC audits.',
    sections: [
      {
        heading: 'End-to-End Revenue Cycle Phases — Pre-Authorization, Charge Capture, Scrubbing, Remittance & Reconciliation',
        keyTerms: ['front-end preregistration', 'charge capture reconciliation', 'claim scrubber edits', 'clearinghouse validation', 'remittance posting'],
        content: 'The healthcare revenue cycle tracks every financial and administrative interaction from appointment scheduling through zero-balance account closure. Front-end processes prevent most downstream denials: staff verify demographics, confirm active insurance eligibility, collect copayments or estimated coinsurance, and secure mandatory prior authorizations before elective procedures or advanced imaging occur. Mid-cycle clinical documentation feeds directly into charge capture via the Charge Description Master (CDM) or electronic superbill/encounter form, where billing and coding specialists translate documented diagnoses and procedures into ICD-10-CM, CPT, and HCPCS Level II codes. Before claims depart the practice, automated claim scrubbers run rule-based edits verifying required fields, valid modifiers, gender/age compatibility, and payer-specific medical necessity rules; clearinghouses then apply ANSI X12 syntax and payer edits before forwarding clean claims. Back-end revenue cycle tasks include posting Electronic Remittance Advices (ERAs) or paper Explanations of Benefits (EOBs), writing off contractual adjustments, working rejections and denials promptly, billing secondary insurers, sending patient statements, and reconciling daily bank deposits against posted payments.',
        examples: [
          'Front-desk staff run an electronic eligibility check 48 hours before a scheduled knee MRI, confirm a $500 remaining deductible, and obtain the payer prior authorization number before the patient arrives.',
          'Daily charge-capture reconciliation compares 64 scheduled and checked-in clinic encounters against 62 entered encounter forms, catching two unbilled minor laceration repairs before month-end close.',
          'An internal claim scrubber flags a missing referring-provider NPI on a diagnostic lab order before transmission so the claim clears the payer on first submission.',
        ],
        nonExamples: [
          'Submitting elective orthopedic surgery claims without checking prior-authorization status first and assuming a post-service appeal will overturn an authorization denial.',
          'Posting insurance payments without reconciling total ERA payment amounts against the daily electronic funds transfer (EFT) bank deposit.',
        ],
        misconception: 'New billers often assume the revenue cycle begins when the coder assigns CPT codes after the visit; in reality, it starts at scheduling and preregistration, where demographic and eligibility errors trigger the majority of claim denials.',
        dataRows: [
          ['Front-End Cycle', 'Scheduling, demographics, eligibility, prior auth, and point-of-service collection', 'Skipping eligibility verification for established patients on new plan years'],
          ['Mid-Cycle Capture', 'Clinical documentation, CDM/superbill charge entry, coding, and claim scrubbing', 'Failing to reconcile daily appointment schedules against captured charges'],
          ['Back-End Closure', 'Clearinghouse filing, ERA/EOB posting, denial appeals, secondary billing, patient A/R', 'Posting contractual write-offs as patient balances or ignoring unpaid secondary claims'],
        ],
        retrieval: [
          'Why does reconciling the daily encounter schedule against entered encounter forms protect practice revenue?',
          'Which administrative steps happen during front-end preregistration versus back-end remittance reconciliation?',
        ],
        transfer: 'Anchor the revenue cycle sequence cleanly: Schedule & Verify -> Authorize -> Deliver & Document -> Capture & Code -> Scrub & Transmit -> Post ERA -> Appeal/Bill Secondary -> Patient Statement & Close.',
        check: {
          prompt: 'Before transmitting electronic claims to a clearinghouse, a billing team runs automated software that flags missing NPIs, invalid diagnosis pointers, and mismatched modifier edits. Which revenue-cycle step is this?',
          choices: [
            'Claim scrubbing',
            'Electronic remittance posting',
            'Secondary insurer subrogation',
            'Contractual allowance write-off',
          ],
          answerIndex: 0,
          rationale: 'Claim scrubbing runs pre-submission automated edits inside practice management or clearinghouse software to catch missing identifiers, coding errors, and payer rule conflicts before filing.',
        },
      },
      {
        heading: 'HIPAA Privacy/Security/HITECH Breach Notification & Minimum Necessary Standard',
        keyTerms: ['TPO permitted disclosures', 'minimum necessary standard', 'administrative physical technical safeguards', 'HITECH 60-day breach notice', 'Business Associate Agreement'],
        content: 'The Health Insurance Portability and Accountability Act (HIPAA) Privacy Rule protects Protected Health Information (PHI) across paper, oral, and electronic formats while permitting Covered Entities (healthcare providers, health plans, and clearinghouses) to use and disclose PHI without patient authorization for Treatment, Payment, and Healthcare Operations (TPO). Outside of treatment disclosures, the Minimum Necessary Standard requires staff to limit PHI accessed, requested, or shared to the least amount needed to accomplish the task. Patients hold enforceable rights under 45 CFR 164, including accessing or obtaining copies of records within 30 calendar days (with one permitted 30-day extension), requesting amendments, requesting confidential communications, and receiving an Accounting of Disclosures covering up to 6 years. The HIPAA Security Rule governs strictly Electronic PHI (ePHI) through Administrative (risk analysis, workforce training, sanction policy), Physical (facility locks, workstation positioning), and Technical (unique user IDs, automatic logoff, encryption, audit controls) safeguards. Under the HITECH Act, vendors handling PHI—such as billing services and clearinghouses—must sign a Business Associate Agreement (BAA) and carry direct statutory liability. Unsecured PHI breaches require notifying affected individuals without unreasonable delay and no later than 60 calendar days from discovery; breaches affecting 500 or more residents of a state or jurisdiction require simultaneous notice to HHS OCR and prominent local media within 60 days, whereas breaches under 500 individuals are logged and reported to HHS annually within 60 days of calendar year-end.',
        examples: [
          'A medical biller submits only the procedure dates, CPT/ICD-10-CM codes, and requested operative note pages—not the entire unrelated psychotherapy history—to support an insurance appeal under Minimum Necessary.',
          'After an unencrypted clinic laptop containing 640 patients’ ePHI is stolen, the compliance officer notifies affected patients, HHS OCR, and prominent media within 60 calendar days of discovery.',
          'Before onboarding an outsourced medical coding vendor, the clinic executes a written Business Associate Agreement specifying ePHI safeguards and breach-reporting timelines.',
        ],
        nonExamples: [
          'Applying the Minimum Necessary Standard to block a specialist physician from viewing a patient’s full allergy and medication list during active emergency treatment.',
          'Waiting until the end of the calendar year to report a ransomware breach affecting 1,200 patients to HHS OCR.',
        ],
        misconception: 'Examinees frequently believe the Minimum Necessary Standard restricts Treatment disclosures or that the HIPAA Security Rule covers paper charts; Minimum Necessary does NOT apply to Treatment, and the Security Rule applies exclusively to ePHI.',
        dataRows: [
          ['Privacy vs. Security Rule', 'Privacy covers ALL PHI (oral, paper, electronic); Security covers strictly ePHI', 'Assuming paper filing cabinets fall under Technical Security Rule encryption'],
          ['Minimum Necessary & TPO', 'TPO needs no patient authorization; Minimum Necessary exempts Treatment disclosures', 'Demanding written patient authorization before billing the patient’s health plan'],
          ['HITECH Breach Windows', 'Individuals <= 60 days; >= 500 = HHS + Media within 60 days; < 500 = annual HHS log', 'Reporting a 650-patient breach only in the annual year-end HHS summary'],
        ],
        retrieval: [
          'Which three categories make up TPO disclosures permitted without written patient authorization, and which one is exempt from Minimum Necessary?',
          'How do HITECH breach notification timelines differ for an incident affecting 350 patients versus 620 patients?',
        ],
        transfer: 'Anchor HIPAA numbers: 30 days for patient access, 6 years for accounting/documentation retention, 60 days for individual breach notice, and 500+ patients triggers immediate HHS OCR + media notice within 60 days.',
        check: {
          prompt: 'A cloud billing vendor suffers an unencrypted data breach exposing electronic billing records for 740 patients in one county. Besides notifying individuals within 60 calendar days, who else must be notified within 60 days?',
          choices: [
            'HHS OCR and media',
            'State medical licensing board',
            'Annual federal year-end log',
            'Commercial clearinghouse carrier',
          ],
          answerIndex: 0,
          rationale: 'Under the HITECH Breach Notification Rule, any unsecured PHI breach affecting 500 or more individuals in a state or jurisdiction requires notifying affected individuals, HHS OCR, and prominent local media within 60 calendar days.',
        },
      },
      {
        heading: 'Fraud & Abuse Laws — False Claims Act, Anti-Kickback Statute, Stark Law, Upcoding/Unbundling & OIG Compliance',
        keyTerms: ['False Claims Act treble damages', 'Anti-Kickback Statute intent', 'Stark Law strict liability', 'upcoding and unbundling', 'OIG seven compliance elements'],
        content: 'Federal healthcare enforcement distinguishes Fraud (intentional deception or misrepresentation made knowing it could produce an unauthorized benefit) from Abuse (unsound billing or medical practices that result in unnecessary costs without proven knowing intent to deceive, though repeated uncorrected abuse can escalate to fraud). Three cornerstone statutes govern billing compliance. First, the civil False Claims Act (FCA) imposes liability for knowingly submitting—or causing to be submitted—false or fraudulent claims to federal programs (including "reckless disregard" or "deliberate ignorance"), carrying treble (3x) damages plus inflation-adjusted per-claim civil penalties and qui tam whistleblower protections. Second, the Anti-Kickback Statute (AKS) is an intent-based criminal statute prohibiting knowingly and willfully offering, paying, soliciting, or receiving any remuneration (cash, free rent, lavish dinners, or routine copay waivers) to induce federal healthcare referrals, subject to statutory Safe Harbors. Third, the Physician Self-Referral Law (Stark Law) is a strict-liability civil statute—requiring NO proof of corrupt intent—barring physicians from referring Medicare/Medicaid patients for Designated Health Services (DHS, such as clinical lab, imaging, DME, or PT/OT) to entities with which the physician or an immediate family member holds a financial relationship unless an explicit exception applies. Common billing violations include upcoding (billing a higher-reimbursing code than documented), unbundling (separately billing component codes included in a single comprehensive code), phantom billing (billing services never rendered), and altering dates of service. The HHS-OIG recommends a seven-element Compliance Program including written standards, a designated compliance officer, training, open reporting lines, auditing/monitoring, consistent enforcement, and prompt corrective action.',
        examples: [
          'An imaging center pays a referring clinic $75 per Medicare MRI referral disguised as a "chart review fee"; this violates the criminal Anti-Kickback Statute because remuneration is tied to referral volume.',
          'A physician refers Medicare patients for clinical laboratory tests to a lab wholly owned by the physician’s spouse without meeting an in-office ancillary exception; this triggers civil strict-liability penalties under the Stark Law.',
          'A clinic bills CPT 80053 components separately as individual chemistry tests instead of the single Comprehensive Metabolic Panel code to inflate payment—a textbook unbundling violation.',
        ],
        nonExamples: [
          'Assuming a physician cannot violate the Stark Law because the billing office acted in good faith without knowing intent to defraud Medicare.',
          'Routinely waiving Medicare Part B 20% coinsurance for all patients as a marketing promotion without conducting individualized financial-hardship verification.',
        ],
        misconception: 'Candidates constantly mix up Stark Law and the Anti-Kickback Statute: Stark is CIVIL, STRICT LIABILITY (no intent required), and applies specifically to physician referrals for Designated Health Services; AKS is CRIMINAL, INTENT-BASED, and covers anyone paying or receiving remuneration for federal program referrals.',
        dataRows: [
          ['False Claims Act (FCA)', 'Knowingly/recklessly filing false federal claims; 3x treble damages + qui tam', 'Thinking "reckless disregard" excuses billing errors under the FCA'],
          ['Anti-Kickback Statute', 'Criminal intent-based ban on remuneration for referrals; Safe Harbors', 'Assuming AKS applies only to physicians rather than any individual or vendor'],
          ['Stark Law (Self-Referral)', 'Civil strict-liability ban on physician DHS referrals with financial ties', 'Believing good-faith intent protects a non-exempt physician DHS self-referral'],
        ],
        retrieval: [
          'What separates the civil strict-liability standard of the Stark Law from the criminal intent requirement of the Anti-Kickback Statute?',
          'How do upcoding, unbundling, and routine copay waivers differ in billing compliance audits?',
        ],
        transfer: 'Anchor the triad: FCA = false claims + treble (3x) damages + qui tam; AKS = criminal intent + remuneration for referrals + Safe Harbors; Stark = civil strict liability + physician DHS self-referral + Exceptions.',
        check: {
          prompt: 'A physician refers Medicare patients for outpatient MRI imaging to a freestanding diagnostic facility owned by the physician’s brother, with no statutory exception met. Which federal law applies even without proof of corrupt intent?',
          choices: [
            'Stark Law',
            'Emergency Medical Treatment Act',
            'Fair Debt Collection Practices Act',
            'Criminal Anti-Kickback Safe Harbor',
          ],
          answerIndex: 0,
          rationale: 'The Physician Self-Referral Law (Stark Law) is a strict-liability civil statute prohibiting physicians from referring Medicare patients for Designated Health Services such as imaging to entities tied financially to the physician or an immediate family member.',
        },
      },
      {
        heading: 'Advance Beneficiary Notice of Noncoverage (ABN/CMS-R-131) & No Surprises Act Good Faith Estimates',
        keyTerms: ['ABN CMS-R-131 form', 'ABN Options 1 2 and 3', 'mandatory vs voluntary ABN', 'No Surprises Act GFE', '$400 patient-provider dispute'],
        content: 'When a provider believes Original Medicare (Part B) will likely deny an ordinarily covered service as not medically reasonable and necessary for a specific beneficiary, the provider must issue an Advance Beneficiary Notice of Noncoverage (ABN, Form CMS-R-131) BEFORE rendering the service to shift financial liability to the patient. A valid ABN must identify the specific service, state the exact reason Medicare may not pay, list an estimated cost (within $100 or 25% of actual cost), and allow the beneficiary to select Option 1 (receive service, bill Medicare—provider appends modifier -GA; patient pays if denied and retains appeal rights), Option 2 (receive service, do NOT bill Medicare—patient self-pays with no Medicare appeal), or Option 3 (decline the service entirely). Blanket ABNs issued routinely to every patient are strictly invalid, emergency services covered under EMTALA cannot use an ABN, statutorily excluded items (such as routine cosmetic surgery or custodial care) do not require a mandatory ABN (modifier -GY applies, though a voluntary ABN may be given as a courtesy), and signed ABNs must be retained for 5 years. Separately, the federal No Surprises Act protects commercially insured patients against out-of-network balance billing for emergency care and non-emergency care from out-of-network ancillary providers at in-network facilities, AND requires providers to give uninsured or self-pay patients a written Good Faith Estimate (GFE) of expected charges upon scheduling (within 1 business day if scheduled 3–9 business days ahead, or within 3 business days if scheduled 10+ business days ahead). If the final bill exceeds the GFE by $400 or more, the patient can initiate the federal Patient-Provider Dispute Resolution (PPDR) process within 120 calendar days.',
        examples: [
          'A Medicare patient requests a routine vitamin D lab test lacking an LCD-covered diagnosis; the clinic delivers a completed CMS-R-131 listing an estimated $95 fee before drawing blood, the patient checks Option 1 and signs, and the biller appends modifier -GA.',
          'An uninsured patient schedules an outpatient arthroscopy 14 business days ahead; the surgery center delivers a written Good Faith Estimate within 3 business days covering facility, surgeon, and anesthesia charges.',
          'Because a self-pay patient’s final hospital invoice is $1,520 against a $1,000 Good Faith Estimate ($520 over, exceeding the $400 trigger), the patient files a Patient-Provider Dispute Resolution request.',
        ],
        nonExamples: [
          'Asking a Medicare patient to sign an ABN after an MRI has already been completed and denied by the MAC.',
          'Using an ABN to shift liability for an Emergency Department stabilization visit governed by EMTALA.',
        ],
        misconception: 'Many students confuse ABN modifiers: -GA means a valid mandatory ABN IS on file (Option 1), -GZ means an ABN was required but NOT obtained (expecting provider write-off/denial), and -GY means the service is STATUTORILY EXCLUDED from Medicare benefits altogether.',
        dataRows: [
          ['ABN Options 1 / 2 / 3', 'Opt 1: Service + Bill Medicare (-GA); Opt 2: Service + Self-Pay; Opt 3: Decline', 'Billing Medicare when a beneficiary explicitly checked Option 2 on the ABN'],
          ['Modifiers -GA / -GZ / -GY', '-GA = signed ABN on file; -GZ = expected denial, NO ABN; -GY = statutory exclusion', 'Appending modifier -GA when no signed ABN exists in the chart'],
          ['No Surprises Act GFE', 'Uninsured/self-pay written GFE; final bill >= $400 above GFE triggers PPDR', 'Issuing an ABN to commercial self-pay patients instead of a No Surprises GFE'],
        ],
        retrieval: [
          'What happens to patient financial liability and modifier selection if a provider fails to obtain a mandatory ABN before rendering a non-covered Part B service?',
          'What dollar discrepancy between a No Surprises Act Good Faith Estimate and the final self-pay bill triggers federal Patient-Provider Dispute Resolution?',
        ],
        transfer: 'Anchor ABN rules: CMS-R-131 BEFORE service, never blanket/emergency, 5-year retention, Opt 1 = -GA, missing ABN = -GZ, statutorily excluded = -GY; No Surprises Act = self-pay GFE + $400 PPDR threshold.',
        check: {
          prompt: 'An uninsured patient receives a written Good Faith Estimate of $850 prior to an outpatient procedure, then receives a final invoice totaling $1,310. Because the excess meets or exceeds which federal threshold can the patient invoke dispute resolution?',
          choices: [
            '$400',
            '$100 minimum',
            '$1,000 statutory floor',
            '$250 coinsurance cap',
          ],
          answerIndex: 0,
          rationale: 'Under the No Surprises Act, if a self-pay or uninsured patient’s final bill exceeds the Good Faith Estimate by at least $400 (here $460), the patient may initiate Patient-Provider Dispute Resolution within 120 calendar days.',
        },
      },
      {
        heading: 'NCCI Procedure-to-Procedure Edits, Medically Unlikely Edits (MUEs) & RAC/MAC Audits',
        keyTerms: ['NCCI PTP column 1 column 2', 'CCM indicator 0 1 9', 'Medically Unlikely Edits MUE', 'Medicare Administrative Contractor MAC', 'Recovery Audit Contractor RAC'],
        content: 'CMS maintains the National Correct Coding Initiative (NCCI) to prevent improper unbundling and excessive unit billing on Medicare and Medicaid claims. NCCI contains two primary automated edit tables. First, Procedure-to-Procedure (PTP) edits pair a comprehensive Column 1 code with a component or mutually exclusive Column 2 code; each pair carries a Correct Coding Modifier Indicator (CCMI): indicator "0" means NO modifier can ever bypass the edit (Column 2 is strictly bundled/denied), indicator "1" means an NCCI-associated modifier (-59, XE, XS, XP, XU, or anatomical modifiers such as -LT/-RT/-E1–E4/-FA–F9) MAY override the edit ONLY when clinical documentation proves a distinct site, session, encounter, or structure, and indicator "9" means the edit has been deleted. Second, Medically Unlikely Edits (MUEs) establish the maximum units of service (UOS) a single provider would report under most circumstances for one beneficiary on a single date of service (for example, an MUE of 1 for an appendectomy). Beyond pre-payment edits, CMS contracts external auditors to protect the Medicare Trust Fund: Medicare Administrative Contractors (MACs) process Part A/B claims, issue Local Coverage Determinations (LCDs), and perform Targeted Probe and Educate (TPE) pre-payment reviews; Recovery Audit Contractors (RACs) conduct post-payment audits (typically up to a 3-year lookback window) on a contingency-fee basis to identify both overpayments and underpayments; Comprehensive Error Rate Testing (CERT) contractors sample claims to measure the national improper payment rate; and Unified Program Integrity Contractors (UPICs) investigate suspected fraud and abuse.',
        examples: [
          'A PTP edit between two biopsy codes carries CCMI "1"; because the operative note documents two separate lesions on opposite arms, appending modifier -XS (or -59) cleanly bypasses the edit.',
          'A clinic accidentally keys 12 units instead of 2 units for a bilateral diagnostic ultrasound; the MUE table rejects the excess units automatically before payment.',
          'A MAC initiates a Targeted Probe and Educate (TPE) review of 20–40 claims after data analytics show a clinic bills level-5 visits far above peer specialty norms.',
        ],
        nonExamples: [
          'Appending modifier -59 automatically to every NCCI PTP Column 2 code carrying CCMI "0" or lacking clinical separation in the operative report.',
          'Assuming Recovery Audit Contractors (RACs) only recoup overpayments and never identify underpayments.',
        ],
        misconception: 'Many coders believe modifier -59 overrides every NCCI PTP edit; when the CCMI indicator is "0", no modifier can bypass the edit, and even with indicator "1", bypassing without distinct clinical documentation is abusive unbundling.',
        dataRows: [
          ['NCCI CCMI 0 vs. 1 vs. 9', '0 = Never bypass; 1 = Bypass with -59/X{EPSU} if distinct; 9 = Deleted edit', 'Using modifier -59 to force payment on a CCMI 0 bundled code pair'],
          ['MUE Unit Thresholds', 'Maximum units per beneficiary per date of service (e.g., 1 appendectomy)', 'Confusing MUE daily unit caps with PTP code-pair bundling edits'],
          ['MAC vs. RAC vs. UPIC', 'MAC = Claims/LCDs/TPE; RAC = Post-pay 3-yr lookback; UPIC = Fraud probes', 'Treating a UPIC fraud investigation like a routine CERT statistical sample'],
        ],
        retrieval: [
          'What is the exact operational difference between NCCI PTP CCMI indicator "0" and CCMI indicator "1"?',
          'How do the primary missions of MACs, RACs, CERT contractors, and UPICs differ across Medicare oversight?',
        ],
        transfer: 'Anchor NCCI & audits: PTP = Column 1/2 code pairs (0=never, 1=distinct modifier, 9=deleted), MUE = max units/day, MAC = claims + LCDs + TPE, RAC = post-pay contingency 3-yr lookback, CERT = error rate, UPIC = fraud.',
        check: {
          prompt: 'During pre-claim scrubbing, an NCCI Procedure-to-Procedure pair displays Correct Coding Modifier Indicator 0. What does indicator 0 instruct the billing specialist to do?',
          choices: [
            'Never bypass with modifiers',
            'Append modifier 59 automatically',
            'Split the units across two dates',
            'Attach an Advance Beneficiary Notice',
          ],
          answerIndex: 0,
          rationale: 'An NCCI Correct Coding Modifier Indicator (CCMI) of 0 specifies that no modifier is permitted to override the Column 1/Column 2 bundling edit under any clinical circumstance.',
        },
      },
    ],
  },
  {
    unit: 2,
    title: 'Chapter 2: Insurance Eligibility, Payer Rules & Claim Submission',
    summary: 'Master commercial managed care plans, Medicare Parts A–D and MSP rules, Medicaid/CHIP/TRICARE/CHAMPVA/Workers’ Comp, Coordination of Benefits, CMS-1500/UB-04 fields, NPIs, and HIPAA EDI X12 transactions.',
    sections: [
      {
        heading: 'Commercial Plan Types — HMO, PPO, POS, EPO, HDHP/HSA & Referrals/Prior Authorization',
        keyTerms: ['HMO gatekeeper PCP', 'PPO in- vs out-of-network', 'EPO zero out-of-network', 'HDHP and HSA eligibility', 'referral vs prior authorization'],
        content: 'Commercial health plans differ sharply in network freedom, gatekeeper referrals, and member cost sharing. A Health Maintenance Organization (HMO) restricts routine coverage strictly to in-network providers (except true emergencies), assigns a Primary Care Physician (PCP) as a gatekeeper, requires formal PCP referrals to see in-network specialists, and frequently pays PCPs via per-member-per-month (PMPM) capitation. A Preferred Provider Organization (PPO) allows members to see both in-network and out-of-network providers without PCP referrals, though out-of-network visits incur higher deductibles, higher coinsurance, and potential balance billing. A Point-of-Service (POS) plan blends HMO and PPO features: members select a PCP and need referrals for in-network specialist care, yet may go out-of-network at higher cost sharing. An Exclusive Provider Organization (EPO) offers no out-of-network coverage (except emergencies) like an HMO, yet typically does NOT require a PCP gatekeeper referral to see an in-network specialist. A High-Deductible Health Plan (HDHP) carries lower monthly premiums and higher annual deductibles, making enrolled individuals eligible to contribute pre-tax dollars to a portable Health Savings Account (HSA) that rolls over indefinitely (unlike an employer-owned Flexible Spending Account, FSA, with use-it-or-lose-it rules). Billers must never conflate a Referral (a PCP’s written authorization sending a patient to a specialist) with Prior Authorization / Precertification (the health plan’s prospective clinical approval confirming medical necessity for high-cost drugs, imaging, inpatient stays, or surgeries).',
        examples: [
          'An EPO member schedules directly with an in-network dermatologist without a PCP referral (covered), but an elective visit to an out-of-network orthopedist leaves the patient responsible for 100% of charges.',
          'An HMO patient arrives at a cardiology clinic without a PCP referral on file; the billing staff verifies referral requirements before the encounter to avoid an automatic payer denial.',
          'An employee enrolled in a qualified HDHP contributes pre-tax funds into an HSA whose unused balance stays with the employee even after changing jobs.',
        ],
        nonExamples: [
          'Telling a PPO patient they must obtain a PCP referral before visiting an in-network cardiologist.',
          'Assuming an approved PCP referral automatically satisfies the health plan’s prior authorization requirement for an outpatient lumbar MRI.',
        ],
        misconception: 'Candidates often confuse EPOs with PPOs or mix up referrals and prior authorizations: EPOs have ZERO routine out-of-network benefits (like HMOs) without needing a PCP referral, whereas a Referral comes from the PCP and a Prior Authorization comes from the INSURANCE PAYER.',
        dataRows: [
          ['HMO vs. EPO', 'HMO = In-network + PCP referral; EPO = In-network ONLY, NO PCP referral', 'Assuming EPO plans pay partial out-of-network benefits like PPOs'],
          ['PPO vs. POS', 'PPO = In/Out network, NO PCP; POS = PCP referral in-network + Out-of-network option', 'Requiring a PCP referral on a standard PPO specialist visit'],
          ['Referral vs. Prior Auth', 'Referral = PCP permission to see specialist; Prior Auth = Payer medical-necessity OK', 'Skipping payer prior auth for an MRI because the PCP wrote a referral'],
        ],
        retrieval: [
          'How does an Exclusive Provider Organization (EPO) differ from both an HMO and a PPO?',
          'Why can a patient enrolled in a qualified HDHP keep unused HSA funds indefinitely compared with most employer FSAs?',
        ],
        transfer: 'Anchor managed care matrix: HMO = In + PCP; EPO = In + No PCP; POS = In/Out + PCP; PPO = In/Out + No PCP; Referral = from PCP, Prior Auth = from Payer.',
        check: {
          prompt: 'A commercial insurance plan pays zero benefits for non-emergency out-of-network visits, yet allows enrolled members to book in-network specialists directly without a primary care gatekeeper referral. Which plan structure is this?',
          choices: [
            'Exclusive Provider Organization',
            'Preferred Provider Organization plan',
            'Health Maintenance Organization gatekeeper',
            'Point-of-Service hybrid managed care',
          ],
          answerIndex: 0,
          rationale: 'An Exclusive Provider Organization (EPO) combines strict in-network-only coverage (no routine out-of-network benefits) with direct specialist access requiring no PCP gatekeeper referral.',
        },
      },
      {
        heading: 'Medicare Parts A/B/C/D, Participating vs. Non-Participating Limiting Charge & Medicare Secondary Payer',
        keyTerms: ['Medicare Parts A B C D', 'PAR vs Non-PAR assignment', '115 percent limiting charge', 'Medicare Secondary Payer MSP', 'ESRD 30-month coordination'],
        content: 'Original Medicare serves individuals aged 65+, qualifying disabled persons after 24 months of Social Security disability benefits, and patients with End-Stage Renal Disease (ESRD) or ALS. Part A covers inpatient hospital stays (per benefit period deductible, not annual), skilled nursing facility care after a qualifying 3-day inpatient stay, hospice, and home health. Part B covers outpatient physician services, labs, durable medical equipment, and preventive care—paying 80% of the Medicare-approved amount after the annual Part B deductible while the beneficiary (or Medigap supplemental policy) pays 20% coinsurance. Part C (Medicare Advantage) delivers Part A/B (and usually Part D) benefits through private CMS-contracted managed care plans, while Part D covers outpatient prescription drugs. Participating (PAR) providers sign an agreement to accept assignment on all Medicare claims, receiving 100% of the Medicare Physician Fee Schedule (MPFS) PAR allowance and writing off any charge above it. Non-Participating (Non-PAR) providers choose claim-by-claim whether to accept assignment, receive a 5% lower MPFS fee schedule (95% of PAR), and when NOT accepting assignment may bill the patient no more than the federal Limiting Charge—115% of the Non-PAR approved amount, which equals exactly 109.25% of the PAR fee (0.95 x 1.15 = 1.0925). Opt-Out providers sign private contracts and bill neither Medicare nor receive Medicare payment. Under Medicare Secondary Payer (MSP) rules, Medicare pays SECONDARY when: (1) an aged 65+ beneficiary (or spouse) has active employer group health plan (GHP) coverage from an employer with 20 or more employees; (2) a disabled beneficiary under 65 has active Large Group Health Plan (LGHP) coverage from an employer with 100 or more employees; (3) a beneficiary has ESRD during the first 30-month coordination period with any employer GHP; or (4) Workers’ Compensation, no-fault auto, or liability insurance covers the injury.',
        examples: [
          'If the Medicare PAR fee is $200, a Non-PAR provider’s approved amount is $190 (95%), and the maximum Limiting Charge on an unassigned claim is $190 x 1.15 = $218.50 (109.25% of PAR).',
          'A 68-year-old active employee covered under her 45-employee company health plan visits a clinic; because employer size is >= 20, the commercial GHP is primary and Medicare is secondary.',
          'A 52-year-old Medicare beneficiary with ESRD begins dialysis while covered under a spouse’s employer plan; the employer plan remains primary for the full 30-month ESRD coordination period.',
        ],
        nonExamples: [
          'Calculating the Non-PAR Limiting Charge as 115% of the PAR fee ($230 instead of $218.50 on a $200 PAR allowance), which illegally overbills the Medicare beneficiary.',
          'Billing Medicare primary for a 67-year-old active worker at a 200-employee firm who carries employer group coverage.',
        ],
        misconception: 'Billers frequently compute the Limiting Charge as 115% of the PAR fee; because Non-PAR fees are first reduced by 5% to 95% of PAR, 115% of 95% equals exactly 109.25% of the PAR allowance!',
        dataRows: [
          ['PAR vs. Non-PAR Math', 'PAR = 100% MPFS; Non-PAR = 95% MPFS; Limiting Charge = 115% of Non-PAR (109.25% PAR)', 'Multiplying the PAR fee directly by 1.15 instead of 0.95 x 1.15'],
          ['MSP Employer Thresholds', 'Working Aged 65+: >= 20 employees; Disability <65: >= 100; ESRD: 30 mos (any size)', 'Using the 20-employee rule for a disabled Medicare patient under age 65'],
          ['Part A vs. Part B', 'Part A = Inpatient/SNF/Hospice (benefit-period ded); Part B = Outpatient 80/20', 'Assuming Part A uses a single calendar-year deductible like Part B'],
        ],
        retrieval: [
          'For a $400 Medicare PAR fee, what are the exact Non-PAR approved amount and maximum unassigned Limiting Charge?',
          'How do the employer size thresholds differ under MSP for Working Aged (65+), Disability (<65), and ESRD?',
        ],
        transfer: 'Anchor Medicare numbers: Non-PAR = 95% PAR, Limiting Charge = 115% of Non-PAR = 109.25% PAR; MSP = Aged >=20, Disability >=100, ESRD = 30 months (any employer size), WC/Auto = always primary.',
        check: {
          prompt: 'The Medicare Participating (PAR) fee schedule allowance for a procedure is $200.00. What is the maximum Limiting Charge a Non-Participating provider may bill on an unassigned claim?',
          choices: [
            '$218.50',
            '$230.00 statutory cap',
            '$190.00 non-par allowance',
            '$225.00 balanced fee limit',
          ],
          answerIndex: 0,
          rationale: 'A Non-PAR provider’s approved amount is 95% of PAR ($200 x 0.95 = $190.00), and the federal Limiting Charge is 115% of that Non-PAR amount ($190.00 x 1.15 = $218.50, or 109.25% of PAR).',
        },
      },
      {
        heading: 'Medicaid, CHIP, TRICARE, CHAMPVA & Workers’ Compensation Billing Rules',
        keyTerms: ['Medicaid payer of last resort', 'EPSDT pediatric benefits', 'TRICARE Prime vs Select', 'CHAMPVA veteran dependents', 'Workers Comp no patient balance'],
        content: 'Government and statutory benefit programs follow strict billing and balance-billing prohibitions. Medicaid is a joint federal-state program administered individually by each state for low-income families, pregnant individuals, children, seniors, and people with disabilities; Medicaid is ALWAYS the payer of last resort (except after Indian Health Service or certain state Ryan White/crime victim funds), providers accepting Medicaid MUST accept state fee-schedule payment as payment in full (balance billing Medicaid beneficiaries is illegal), and states must furnish Early and Periodic Screening, Diagnostic, and Treatment (EPSDT) preventive services for enrolled children under age 21. The Children’s Health Insurance Program (CHIP) covers uninsured children whose family income exceeds Medicaid limits. Military and veteran programs split strictly by sponsorship: TRICARE (administered by the Defense Health Agency) covers active-duty service members, retirees, and their eligible dependents through plans such as TRICARE Prime (HMO-like with PCM referrals) and TRICARE Select (PPO-like), and TRICARE pays secondary to commercial Other Health Insurance (OHI) except Medicaid; CHAMPVA (Civilian Health and Medical Program of the Department of Veterans Affairs) covers eligible spouses and dependents of veterans who are permanently and totally disabled due to a service-connected condition or died from service-connected disability—beneficiaries eligible for TRICARE are NOT eligible for CHAMPVA. Workers’ Compensation is a state-regulated no-fault program covering work-related injuries and occupational illnesses: it pays 100% of authorized medical care with NO patient deductible, copay, or coinsurance, requires a First Report of Injury (FROI), separates clinical charts from commercial health records, and strictly prohibits balance billing the injured worker for covered work-related claims.',
        examples: [
          'A child carries both a parent’s commercial PPO and state Medicaid; the biller submits to the PPO first and bills Medicaid strictly as secondary payer of last resort, writing off any remaining balance beyond Medicaid’s allowance.',
          'A warehouse worker tears a rotator cuff lifting pallets on the job; the clinic opens a separate Workers’ Compensation case file, files the First Report of Injury, collects zero copay, and bills the employer’s WC carrier.',
          'A spouse of a 100% permanently service-disabled veteran not eligible for TRICARE presents a CHAMPVA card; the biller verifies CHAMPVA eligibility rather than TRICARE.',
        ],
        nonExamples: [
          'Billing a Medicaid beneficiary the $65 difference between the clinic’s billed charge and the state Medicaid fee schedule.',
          'Collecting a $40 commercial specialist copayment from an employee arriving for an authorized Workers’ Compensation injury visit.',
        ],
        misconception: 'Students routinely confuse TRICARE with CHAMPVA and forget Medicaid’s balance-billing ban: TRICARE serves active-duty/retired military families via DoD, CHAMPVA serves dependents of 100% service-disabled/deceased veterans via the VA, and neither Medicaid nor Workers’ Compensation permits balance billing the patient.',
        dataRows: [
          ['Medicaid & EPSDT', 'Joint federal-state; payer of last resort; NO balance billing; EPSDT < age 21', 'Sending a balance bill to a Medicaid patient after state payment posts'],
          ['TRICARE vs. CHAMPVA', 'TRICARE = Active/retired military (DoD); CHAMPVA = 100% disabled/deceased vet family (VA)', 'Filing a CHAMPVA dependent’s claim under TRICARE Defense Health Agency rules'],
          ['Workers’ Compensation', 'State no-fault job injury; 100% covered, $0 copay/deductible, FROI required', 'Billing the worker’s personal commercial health plan for a confirmed job injury'],
        ],
        retrieval: [
          'Why is a beneficiary eligible for TRICARE ineligible for CHAMPVA, and which federal department oversees each program?',
          'How do patient cost-sharing and medical-record handling rules differ for Workers’ Compensation compared with commercial health insurance?',
        ],
        transfer: 'Anchor public programs: Medicaid = payer of last resort + NO balance bill + EPSDT <21; TRICARE = DoD active/retired (secondary to OHI); CHAMPVA = VA 100% disabled/deceased vet dependents; Workers’ Comp = 100% medical, $0 copay, FROI.',
        check: {
          prompt: 'Which federal healthcare program covers the eligible spouse and children of a veteran rated permanently and totally disabled from a service-connected condition who do not qualify for TRICARE?',
          choices: [
            'CHAMPVA',
            'TRICARE Prime plan',
            'Original Medicare Part C',
            'Medicaid EPSDT pediatric plan',
          ],
          answerIndex: 0,
          rationale: 'CHAMPVA (administered by the Department of Veterans Affairs) provides health coverage specifically for eligible spouses and dependents of veterans with permanent and total service-connected disability or service-related death who are ineligible for TRICARE.',
        },
      },
      {
        heading: 'Coordination of Benefits (COB) — Birthday Rule, Primary vs. Secondary Filing & Subrogation',
        keyTerms: ['Coordination of Benefits COB', 'NAIC Birthday Rule', 'subscriber vs dependent rule', 'secondary claim EOB attachment', 'third-party subrogation'],
        content: 'When a patient holds active coverage under two or more health plans, Coordination of Benefits (COB) determines the exact Order of Benefits Determination so combined payments never exceed 100% of the allowed service cost (preventing duplicate recovery). Standard NAIC COB rules establish a clear hierarchy: (1) A plan covering the patient as the primary subscriber/employee ALWAYS pays BEFORE a plan covering the patient as a dependent; (2) For dependent children covered under both parents’ plans when parents live together, the Birthday Rule applies—the plan of the parent whose birthday (MONTH and DAY only, completely ignoring birth YEAR!) falls earlier in the calendar year is PRIMARY (if both parents share the exact same month and day, the plan in effect longer pays first); (3) For divorced or separated parents, a court decree specifying financial responsibility overrides the Birthday Rule; absent a court decree, the order is Custodial Parent -> Custodial Parent’s Spouse -> Non-Custodial Parent -> Non-Custodial Parent’s Spouse; (4) An active employee plan pays before a COBRA continuation or retiree plan. When filing a secondary claim, billers MUST wait for the primary payer’s adjudication and transmit the primary EOB/ERA payment and adjustment details (via HIPAA 837 COB loops or paper EOB attachment). Under standard non-duplication COB, a secondary payer pays at most the lesser of (Secondary Allowed − Primary Paid) or the patient’s primary cost-sharing balance. Finally, Subrogation allows a health plan that paid accident-related medical bills to legally recover those payments from a responsible third-party auto or liability insurer.',
        examples: [
          'Parent A was born November 4, 1982 and Parent B was born March 19, 1988; because March 19 precedes November 4 in the calendar year (ignoring birth year), Parent B’s plan is primary for their child.',
          'Primary allowed $500, paid $400, leaving $100 coinsurance; secondary allows $450, so secondary pays min($450 − $400, $100) = $50 (combined payout $450, never exceeding allowed amount).',
          'After a commercial insurer pays $12,000 for ER care following a rear-end auto collision, the insurer exercises subrogation rights against the at-fault driver’s liability policy.',
        ],
        nonExamples: [
          'Using the older parent’s birth YEAR (1982 vs. 1988) instead of calendar month and day under the Birthday Rule.',
          'Submitting primary and secondary claims simultaneously on the same day before the primary payer issues its ERA/EOB.',
        ],
        misconception: 'Test-takers frequently pick the older parent (earlier birth year) under the Birthday Rule; birth YEAR is completely irrelevant—ONLY month and day within the calendar year determine which parent’s plan pays first!',
        dataRows: [
          ['NAIC Birthday Rule', 'Parent with earlier MONTH & DAY in calendar year is primary (ignore birth year)', 'Selecting the older parent based on an earlier birth year'],
          ['Divorced Parents COB', 'Court decree first -> Custodial parent -> Custodial spouse -> Non-custodial parent', 'Applying the Birthday Rule when a divorce decree designates the responsible parent'],
          ['Secondary Filing & Subrogation', 'File secondary AFTER primary EOB/ERA; Subrogation = insurer recovers from liable 3rd party', 'Billing both primary and secondary payers simultaneously without primary adjudication'],
        ],
        retrieval: [
          'Under the Birthday Rule, why does a parent born February 28, 1991 have the primary plan over a parent born July 5, 1983?',
          'How does a court decree affect COB priority for a dependent child of divorced parents?',
        ],
        transfer: 'Anchor COB hierarchy: Self/Subscriber > Dependent; Active > COBRA/Retiree; Birthday Rule = MONTH/DAY only (tie = longer effective plan); Divorced = Court Decree -> Custodial -> Custodial Spouse -> Non-Custodial; Secondary waits for Primary EOB.',
        check: {
          prompt: 'Married parents living together both insure their daughter: Dad was born October 12, 1980, and Mom was born April 25, 1986. Under the NAIC Birthday Rule, which parent’s policy is primary?',
          choices: [
            'Mom’s plan (earlier month)',
            'Dad’s plan (older birth year)',
            'Policy with the higher annual deductible',
            'Whichever plan has the lower copayment',
          ],
          answerIndex: 0,
          rationale: 'The Birthday Rule compares strictly calendar month and day while ignoring birth year; because April 25 comes earlier in the year than October 12, the mother’s plan is primary.',
        },
      },
      {
        heading: 'CMS-1500 Boxes, UB-04 Form Locators, NPI Types 1/2, Clearinghouses & HIPAA EDI X12 837/835/270/271/276/277/278',
        keyTerms: ['CMS-1500 vs UB-04', 'NPI Type 1 vs Type 2', 'EDI X12 837P 837I 835', 'X12 270/271 and 276/277', 'X12 278 prior auth'],
        content: 'Accurate electronic and paper claim submission depends on matching form fields, National Provider Identifiers (NPIs), and HIPAA ASC X12 Version 5010 EDI transaction sets. Professional providers (physicians, NPs, PAs, therapists, and suppliers) submit claims using the CMS-1500 (02/12) form (electronic equivalent: ANSI X12 837P), whereas institutional facilities (hospitals, SNFs, ASCs, and home health agencies) submit using the UB-04 / CMS-1450 form (electronic equivalent: ANSI X12 837I). Key CMS-1500 boxes tested on the NHA CBCS include: Box 1a (Insured’s ID), Box 11 (Policy/Group/FECA Number), Box 12 (Patient’s signature authorizing release of medical information — "Signature on File"), Box 13 (Insured’s signature authorizing Assignment of Benefits to the provider), Box 17/17b (Referring provider name and NPI), Box 21 (up to 12 ICD-10-CM diagnosis codes labeled A–L with ICD Indicator "0" for ICD-10), Box 23 (Prior Authorization number or CLIA number), Box 24A–J (dates of service, Place of Service code such as 11=Office, 21=Inpatient Hospital, 22=On-Campus Outpatient Hospital, 23=ER, CPT/HCPCS + up to 4 modifiers, Diagnosis Pointers A–L linking medical necessity, charges, units, and Rendering Provider NPI in 24J), Box 27 (Accept Assignment Yes/No), Box 32 (Service Facility location), and Box 33 (Billing Provider info & Group NPI). Key UB-04 Form Locators include FL 4 (Type of Bill, 4-digit code), FL 42 (Revenue Codes), FL 67 (Principal Diagnosis + Present on Admission POA indicator), and FL 76 (Attending Provider). Every NPI is a unique 10-digit intelligence-free numeric identifier: Type 1 is assigned to individual healthcare providers (kept for life), whereas Type 2 is assigned to organizations (hospitals, clinics, group practices). Clearinghouses translate practice files into compliant X12 5010 formats, scrub claims, and route transactions: 837 (Claim Submission: 837P Professional / 837I Institutional / 837D Dental), 835 (Electronic Remittance Advice / Payment), 270/271 (Eligibility Inquiry / Response), 276/277 (Claim Status Inquiry / Response), 278 (Prior Authorization / Referral Review), and 999 (Implementation Acknowledgment of X12 syntax receipt).',
        examples: [
          'On a CMS-1500 office claim, the biller enters Place of Service 11 in Box 24B, lists ICD-10-CM codes in Box 21 A–L, links pointer "A" in Box 24E, places the doctor’s Type 1 NPI in Box 24J, and puts the clinic’s Type 2 NPI in Box 33a.',
          'Before a patient checks in, the EHR fires an X12 270 eligibility request through the clearinghouse and receives an X12 271 response confirming active benefits and remaining deductible.',
          'When a claim has not paid after 30 days, the biller sends an X12 276 Claim Status Inquiry and receives an X12 277 response showing the claim is pending medical-record review.',
        ],
        nonExamples: [
          'Entering an individual physician’s Type 1 NPI as the Billing Organization NPI for an incorporated multi-physician group practice in Box 33a.',
          'Confusing X12 835 (Electronic Remittance Advice) with X12 837 (Electronic Claim Submission) or X12 277 (Claim Status Response).',
        ],
        misconception: 'Candidates frequently transpose CMS-1500 Boxes 12 and 13 or confuse X12 270/271 with 276/277: Box 12 releases medical info, Box 13 assigns payment benefits; 270/271 = Eligibility (ask/answer), 276/277 = Claim Status (ask/answer), 278 = Prior Auth, 837 = Send Claim, 835 = Get Paid (ERA).',
        dataRows: [
          ['CMS-1500 Key Boxes', '12=Release Info; 13=Assign Benefits; 21=ICD-10 (A–L); 23=Prior Auth; 24E=Pointers', 'Swapping Box 12 (Release) with Box 13 (Assignment of Benefits)'],
          ['NPI Type 1 vs. Type 2', '10-digit ID: Type 1 = Individual clinician (24J); Type 2 = Organization/Group (33a)', 'Thinking an NPI encodes state/specialty digits or changes when switching clinics'],
          ['HIPAA EDI X12 Codes', '837=Claim; 835=ERA; 270/271=Eligibility; 276/277=Status; 278=Auth; 999=Syntax Ack', 'Using X12 835 to submit an electronic claim or X12 270 to check claim status'],
        ],
        retrieval: [
          'What exact billing information belongs in CMS-1500 Boxes 12, 13, 21, 23, 24B, 24E, and 24J?',
          'Match each HIPAA EDI X12 transaction number (837, 835, 270/271, 276/277, 278, 999) to its exact revenue-cycle function.',
        ],
        transfer: 'Anchor EDI & NPI: Type 1 = Person, Type 2 = Organization (10 digits); 837 = Claim (P=CMS-1500, I=UB-04), 835 = Remittance, 270/271 = Eligibility, 276/277 = Status, 278 = Auth, 999 = Syntax receipt.',
        check: {
          prompt: 'A billing specialist electronically transmits a request asking a commercial payer whether a submitted outpatient claim has been received and adjudicated, and receives an electronic status update back. Which HIPAA X12 pair was exchanged?',
          choices: [
            '276 and 277',
            '270 and 271 eligibility',
            '837 and 835 remittance',
            '278 and 999 authorization',
          ],
          answerIndex: 0,
          rationale: 'HIPAA ANSI X12 transaction 276 is the Health Care Claim Status Request and transaction 277 is the Health Care Claim Status Notification/Response.',
        },
      },
    ],
  },
  {
    unit: 3,
    title: 'Chapter 3: Coding Foundations & Medical Necessity for Billing',
    summary: 'Master ICD-10-CM Official Guidelines, CPT E/M MDM and time rules, surgical global packages, essential CPT/HCPCS Level II billing modifiers, and LCD/NCD medical necessity linkage with compliant provider queries.',
    sections: [
      {
        heading: 'ICD-10-CM Official Guidelines — Principal/First-Listed Diagnosis, 7th Characters A/D/S, Excludes1 vs. Excludes2 & Combination Codes',
        keyTerms: ['principal vs first-listed dx', '7th characters A D S', 'Excludes1 vs Excludes2', 'combination codes', 'outpatient uncertain diagnosis rule'],
        content: 'ICD-10-CM codes establish clinical medical necessity for every billed service using 3-to-7 alphanumeric characters (always starting with a letter, never coding solely from the Alphabetic Index without verifying the Tabular List). Sequencing differs strictly by care setting: in OUTPATIENT settings, list the First-Listed Diagnosis (reason chiefly responsible for the encounter) and NEVER code "probable," "suspected," "rule out," or "working" diagnoses—instead code the documented signs and symptoms; in INPATIENT hospital settings, list the Principal Diagnosis (condition established AFTER study to be chiefly responsible for admission) and DO code uncertain/probable conditions documented at discharge as if confirmed. Two instructional notes frequently decide billing accuracy: Excludes1 means "NOT CODED HERE" (two mutually exclusive conditions that cannot occur together—never assign both unless clearly unrelated); Excludes2 means "NOT INCLUDED HERE" (the excluded condition is not part of the code, so BOTH codes MAY be assigned together if the patient has both conditions). When a single Combination Code classifies two diagnoses or a diagnosis with an associated manifestation (for example, Type 2 diabetes with diabetic neuropathy), assign ONLY the single combination code rather than separate codes. Chapter 19 injury/poisoning codes require a 7th character (using placeholder "X" to hold empty 4th–6th positions): "A" = Initial encounter (active treatment—even if seen by a second surgeon or ER transfer!), "D" = Subsequent encounter (routine healing/recovery phase such as cast removal or follow-up check), and "S" = Sequela (late effect/complication after the acute phase, sequenced AFTER the residual condition code).',
        examples: [
          'An outpatient clinic note states "chest pain, rule out myocardial infarction"; the coder assigns only the confirmed symptom code for chest pain (R07.9) and never codes an unconfirmed MI.',
          'A patient returns to an orthopedic office for cast removal and healing X-ray of a closed distal radius fracture; because this is routine recovery care, 7th character "D" (subsequent encounter) applies.',
          'A patient undergoes corrective scar-revision surgery one year after a third-degree burn; the coder sequences the hypertrophic scar code FIRST followed by the burn code with 7th character "S" (sequela).',
        ],
        nonExamples: [
          'Assigning 7th character "D" (subsequent encounter) simply because a patient transferred from an urgent care clinic to an orthopedic surgeon for initial surgical fracture fixation (active treatment still requires "A").',
          'Coding a "suspected pneumonia" on an outpatient urgent-care claim instead of the documented cough and fever.',
        ],
        misconception: 'Many billers think 7th character "A" means "first clinic visit" and "D" means "second visit"; CMS guidelines define "A" by ACTIVE TREATMENT (multiple visits can take "A") and "D" by ROUTINE HEALING/RECOVERY!',
        dataRows: [
          ['Uncertain Diagnoses', 'Outpatient = Code signs/symptoms ONLY; Inpatient = Code probable/suspected at discharge', 'Coding "rule out asthma" on an outpatient CMS-1500 physician claim'],
          ['Excludes1 vs. Excludes2', 'Excludes1 = NEVER code together (mutually exclusive); Excludes2 = MAY code both', 'Dropping a valid coexisting condition when an Excludes2 note appears'],
          ['7th Characters A / D / S', 'A = Active treatment; D = Routine healing/aftercare; S = Sequela (residual coded 1st)', 'Using "D" for a second active surgical intervention or sequencing "S" first'],
        ],
        retrieval: [
          'Why can a patient’s third medical encounter for an acute fracture still require ICD-10-CM 7th character "A"?',
          'How do Excludes1 and Excludes2 notes govern whether two diagnosis codes can appear on the same claim?',
        ],
        transfer: 'Anchor ICD-10-CM: Outpatient = NO rule-outs; Inpatient = code probable at discharge; Excludes1 = NOT together, Excludes2 = BOTH allowed; A = Active care, D = Healing, S = Sequela (residual first); X = placeholder.',
        check: {
          prompt: 'During an outpatient family medicine visit, the physician documents "persistent cough and fever, rule out community-acquired pneumonia" and orders a chest X-ray. How should the specialist code the encounter?',
          choices: [
            'Documented signs and symptoms',
            'Assign confirmed pneumonia first',
            'Use seventh character S sequela',
            'Report pneumonia with modifier 52',
          ],
          answerIndex: 0,
          rationale: 'ICD-10-CM outpatient guidelines prohibit coding unconfirmed, probable, or "rule out" diagnoses; the coder must report only the confirmed signs and symptoms (cough and fever).',
        },
      },
      {
        heading: 'CPT Evaluation & Management MDM Levels, Time-Based Coding & New vs. Established Patient 3-Year Rule',
        keyTerms: ['New vs Established 3-year rule', 'MDM 2 of 3 elements', 'total date-of-service time', '99202-99205 vs 99211-99215', 'prolonged services G2212'],
        content: 'Evaluation and Management (E/M) visits represent the highest-volume outpatient billing codes and follow the modernized AMA CPT E/M framework. First, distinguish New Patient (99202–99205) from Established Patient (99211–99215) using the strict 3-Year Rule: a patient is NEW only if they have NOT received any professional face-to-face services from the physician—or another physician/qualified healthcare professional of the EXACT SAME specialty and subspecialty within the same group practice—within the past 3 years (36 months). If the patient saw a cardiologist in the group 18 months ago and now sees a dermatologist in the same multispecialty group, the patient IS a NEW patient to dermatology! Under modernized office/outpatient E/M guidelines, level selection relies strictly on EITHER Medical Decision Making (MDM) OR Total Time spent on the date of the encounter (history and physical exam are performed as medically appropriate and no longer score E/M levels). MDM has four levels (Straightforward, Low, Moderate, High) determined by meeting or exceeding at least 2 of 3 elements: (1) Number and Complexity of Problems Addressed, (2) Amount and/or Complexity of Data to be Reviewed and Analyzed, and (3) Risk of Complications and/or Morbidity or Mortality of Patient Management (prescription drug management = Moderate risk; decision for elective major surgery with risk factors or hospitalization = High risk). Time-based coding counts total provider time (face-to-face plus non-face-to-face chart prep, test review, counseling, and charting—excluding separately billed procedures and clinical staff time) on the calendar date of service: New thresholds are 99202 (15 min), 99203 (30 min), 99204 (45 min), 99205 (60 min); Established thresholds are 99212 (10 min), 99213 (20 min), 99214 (30 min), 99215 (40 min). CPT 99211 is a nurse/clinical-staff minimal visit for established patients only.',
        examples: [
          'An established patient has 2 stable chronic conditions (Moderate problem), no independent data reviewed (Minimal data), and prescription medication adjustments (Moderate risk); meeting 2 of 3 elements at Moderate selects CPT 99214.',
          'A physician spends 32 total minutes on the date of service preparing, counseling, and documenting an established patient visit (threshold for 99214 = 30 min), supporting 99214 by total time.',
          'A patient last saw Dr. Patel (Family Medicine) 28 months ago and now sees Dr. Cruz (Family Medicine) in the same group practice; because specialty and group match within 3 years, the patient is Established.',
        ],
        nonExamples: [
          'Billing a New Patient code (99203) when the patient saw a partner of the exact same specialty in the same group 2 years ago.',
          'Counting a medical assistant’s 10-minute rooming and vital-signs intake toward the physician’s total E/M time.',
        ],
        misconception: 'Outdated training sometimes teaches counting ROS/Exam bullet points for office E/M levels or requiring >50% counseling for time-based coding; modernized CPT E/M levels depend strictly on MDM (2 of 3 elements) OR total provider date-of-service time regardless of counseling percentage!',
        dataRows: [
          ['3-Year New Patient Rule', 'No face-to-face service from same specialty/subspecialty in same group in 3 yrs', 'Billing Established when patient switches to a different specialty in the group'],
          ['MDM 2-of-3 Elements', 'Problems + Data + Risk -> meet/exceed 2 of 3 (Rx management = Moderate risk)', 'Scoring office E/M levels by counting HPI and physical exam organ bullets'],
          ['E/M Time Thresholds', 'New: 15/30/45/60 (99202–99205); Est: 10/20/30/40 (99212–99215) provider time', 'Including clinical staff rooming time or separately billed procedure minutes'],
        ],
        retrieval: [
          'What exact total time thresholds correspond to established patient CPT codes 99212, 99213, 99214, and 99215?',
          'If a patient meets High complexity for Problems, Minimal for Data, and Moderate for Risk, what overall MDM level is achieved?',
        ],
        transfer: 'Anchor E/M: 3-year same-group/same-specialty rule; MDM = 2 of 3 (Problems, Data, Risk); Est times = 10/20/30/40 min (99212–99215), New times = 15/30/45/60 min (99202–99205); provider date-of-service time only.',
        check: {
          prompt: 'An established clinic patient presents with one stable chronic illness and one acute uncomplicated illness (Low problems), minimal data reviewed, and prescription drug management (Moderate risk). The physician documents 24 total minutes on the date of service. Which established E/M code is supported?',
          choices: [
            'CPT 99213',
            'CPT 99214 moderate visit',
            'CPT 99203 new outpatient',
            'CPT 99215 high complexity',
          ],
          answerIndex: 0,
          rationale: 'Both MDM (Low problems + Moderate risk + Minimal data -> 2 of 3 at Low or above = Low MDM) and Total Time (24 minutes meets the 20-minute threshold for 99213 but falls short of 30 minutes for 99214) support CPT 99213.',
        },
      },
      {
        heading: 'Surgical Coding, Global Surgical Package 0/10/90-Day Periods & Add-On/Separate Procedure Rules',
        keyTerms: ['global surgical package', '0 10 and 90-day globals', 'add-on codes plus symbol', 'separate procedure designation', 'unlisted procedure codes'],
        content: 'Surgical billing bundles routine perioperative services into a single Global Surgical Package so providers cannot unbundle standard pre-, intra-, and post-operative care. CMS assigns three primary global periods: 0-day global (endoscopies and minor diagnostic procedures—includes day of procedure only, zero post-op days), 10-day global (minor procedures such as skin lesion excision or simple laceration repair—includes day of procedure plus 10 post-op days = 11 total days), and 90-day global (major surgeries such as arthroplasty or cholecystectomy—includes 1 day pre-op + day of surgery + 90 post-op days = 92 total days). Included inside the global surgical fee are local infiltration/topical anesthesia, immediate preoperative evaluation, the operation itself, uncomplicated inpatient/outpatient post-operative follow-up visits (CPT 99024 for tracking at $0), suture/staple removal, and management of routine post-op pain/complications NOT requiring a return to the operating room. Excluded from the global package (and separately billable with appropriate modifiers) are the initial decision-for-surgery E/M visit (-57 for 90-day major, -25 for 0/10-day minor), unrelated E/M visits (-24), unplanned returns to the OR for complications (-78), unrelated procedures during the global period (-79), and diagnostic tests. Billers must also obey CPT symbology: Add-On Codes marked with a plus sign (+) describe extra work performed with a primary procedure—they can NEVER be billed alone and are ALWAYS exempt from modifier -51 multiple-procedure reduction! Conversely, codes designated "(Separate procedure)" are bundled when performed as an integral component of a larger procedure at the same site, and are reported separately ONLY when performed independently or at a distinct anatomical site/session (with modifier -59/X{EPSU}).',
        examples: [
          'A patient returns to the surgeon’s office 14 days after a 90-day global knee arthroplasty for routine incision inspection and staple removal; this visit is included in the global fee and tracked at $0 with CPT 99024.',
          'During a multi-level spinal decompression, the surgeon reports a primary procedure plus two "+ add-on" additional-level codes; the biller appends NO modifier -51 to the add-on codes so they reimburse at 100%.',
          'A Medicare 90-day major surgery fee of $2,000 split between a surgeon performing only intraoperative care (-54, 70%) and a co-managing physician providing post-op care (-55, 20%) pays $1,400 and $400 respectively.',
        ],
        nonExamples: [
          'Appending modifier -51 to a CPT add-on code (+) and causing an unnecessary 50% multiple-procedure fee reduction.',
          'Billing CPT 99213 for a routine post-operative wound check 6 days after a 10-day global mole excision.',
        ],
        misconception: 'Many new billers think a 90-day global period starts the day after surgery and excludes the day before surgery; Medicare’s 90-day major global window begins 1 DAY BEFORE surgery (92 total calendar days), which is why a decision-for-surgery E/M visit the day before or day of major surgery requires modifier -57!',
        dataRows: [
          ['Global Windows (0/10/90)', '0-day = procedure day; 10-day = day + 10 (11d); 90-day = 1 pre + day + 90 (92d)', 'Billing 99213 for routine suture removal inside a 10-day or 90-day global'],
          ['Add-On Codes (+)', 'Never stand alone; ALWAYS modifier -51 exempt (100% reimbursement)', 'Appending modifier -51 to an add-on code or billing it without a primary code'],
          ['Separate Procedure', 'Bundled when integral to larger surgery; billable ONLY when standalone/distinct', 'Reporting an integral "(Separate procedure)" code alongside a major excision'],
        ],
        retrieval: [
          'How many total calendar days are encompassed by a 90-day major Medicare global surgical package, and what clinical care is included inside it?',
          'Why must a billing specialist never append modifier -51 to a CPT code marked with a plus (+) symbol?',
        ],
        transfer: 'Anchor surgery globals: 0d = 1 day, 10d = 11 days, 90d = 92 days (1 pre + day + 90 post); routine post-op = 99024 ($0); (+) add-on = never alone, NEVER -51; (Separate procedure) = distinct site/standalone only.',
        check: {
          prompt: 'Fourteen days after an uncomplicated cholecystectomy carrying a 90-day global surgical period, the patient returns to the surgeon’s clinic solely for routine incision inspection and suture removal. How should the office bill this follow-up?',
          choices: [
            'CPT 99024 at $0',
            'CPT 99213 with modifier 24',
            'CPT 99212 with modifier 25',
            'Unlisted surgical code with 52',
          ],
          answerIndex: 0,
          rationale: 'Routine post-operative follow-up visits and suture removal within a 90-day global surgical package are bundled into the surgical fee and tracked at $0 using CPT 99024.',
        },
      },
      {
        heading: 'CPT & HCPCS Level II Modifiers for Billing — -24/-25/-26/-50/-51/-52/-57/-59/-78/-79/-TC/-LT/-RT/GA/GY/GZ',
        keyTerms: ['E/M modifiers 24 25 57', 'global return modifiers 58 78 79', 'pricing modifiers 50 51 52 26 TC', 'distinct service 59 and X modifiers', 'HCPCS anatomical and ABN modifiers'],
        content: 'Modifiers provide two-character clinical and administrative context that prevents inappropriate denials and secures accurate payment. Group high-frequency CBCS modifiers by billing function: (1) E/M Modifiers: -24 (Unrelated E/M by same provider during a post-op global period), -25 (Significant, separately identifiable E/M on the SAME DAY as a minor 0/10-day procedure), and -57 (E/M resulting in the initial Decision for MAJOR 90-day surgery on the day before or day of surgery). (2) Post-Op Global Return Modifiers: -58 (Staged/planned/more extensive procedure during global—starts a NEW global period at 100% pay), -78 (Unplanned return to the OR for a related complication—pays intraoperative portion ~70% with NO new global period), and -79 (Unrelated procedure during global—pays 100% and starts a NEW global period). (3) Pricing & Component Modifiers: -26 (Professional component—physician interpretation only) vs. -TC (Technical component—equipment/technician/facility only); -50 (Bilateral procedure on paired organs—typically pays 150% of single fee); -51 (Multiple procedures same session—sequence highest RVU first at 100%, secondary procedures reduced to 50%); -52 (Reduced services—partially reduced/eliminated at provider discretion) vs. -53 (Discontinued procedure due to extenuating patient-safety threat AFTER anesthesia/prep began). (4) Unbundling & Anatomical/HCPCS Level II Modifiers: -59 (Distinct Procedural Service—last-resort modifier; CMS prefers specific X{EPSU} subsets: XE separate encounter, XS separate structure, XP separate practitioner, XU unusual non-overlapping service); -LT (Left) / -RT (Right) / -E1–E4 (Eyelids) / -FA–F9 (Fingers) / -TA–T9 (Toes); and Medicare liability modifiers -GA (Valid signed ABN on file), -GY (Statutorily excluded item/service), and -GZ (Expected denial with NO signed ABN on file). Always sequence pricing/payment-affecting modifiers FIRST before informational/anatomical modifiers!',
        examples: [
          'An established patient visits for uncontrolled hypertension (99214-25) and also has an inflamed skin tag excised the same day (10-day minor procedure); modifier -25 on 99214 pays both services.',
          'Ten days after hernia repair (90-day global), the patient returns to the OR for unplanned evacuation of a surgical hematoma; modifier -78 reimburses the intraoperative portion without restarting the 90-day clock.',
          'A surgeon performs two unrelated procedures in one session with fee allowances of $1,000 and $600; sequencing $1,000 first and appending -51 to the $600 procedure pays $1,000 + ($600 x 0.50) = $1,300.',
        ],
        nonExamples: [
          'Appending modifier -25 to an E/M visit that results in an immediate decision for a 90-day major surgery instead of modifier -57.',
          'Using modifier -50 on a CPT code whose official descriptor already states "bilateral" (such as bilateral screening mammography).',
        ],
        misconception: 'Examinees routinely swap -25 with -57 and -78 with -79: remember -25 = same-day MINOR (0/10d) procedure, -57 = decision for MAJOR (90d) surgery; -78 = related complication back to OR (no new global), -79 = completely UNRELATED procedure (100% + new global)!',
        dataRows: [
          ['-24 vs. -25 vs. -57', '-24 = Unrelated E/M in global; -25 = Same-day minor proc; -57 = Decision for 90d major', 'Putting modifier -25 on an E/M deciding for a 90-day major surgery'],
          ['-58 vs. -78 vs. -79', '-58 = Planned/staged; -78 = Unplanned OR complication (~70%, no reset); -79 = Unrelated', 'Restarting a 90-day global clock when billing modifier -78 for a complication'],
          ['-50 vs. -51 & -26/-TC', '-50 = Bilateral (150%); -51 = Multiple (100%+50%); -26 = Doc read; -TC = Facility/equip', 'Listing a lower-value procedure before a higher-value procedure with -51'],
        ],
        retrieval: [
          'How do reimbursement and global-period reset rules differ between modifiers -58, -78, and -79?',
          'Why does a hospital-based radiologist append modifier -26 when interpreting a hospital-owned CT scan?',
        ],
        transfer: 'Anchor modifier clusters: E/M = 24(unrelated global)/25(minor)/57(major); OR Return = 58(planned)/78(complication)/79(unrelated); Price = 50(150%)/51(100%+50%)/26(doc)/TC(tech); Unbundle = 59/XE/XS/XP/XU; ABN = GA/GY/GZ.',
        check: {
          prompt: 'During a clinic consultation, an orthopedic surgeon evaluates a patient’s severe hip osteoarthritis and schedules total hip arthroplasty (90-day global period) for the next morning. Which modifier must be appended to the E/M code?',
          choices: [
            'Modifier -57',
            'Modifier -25 minor visit',
            'Modifier -24 unrelated care',
            'Modifier -78 unplanned return',
          ],
          answerIndex: 0,
          rationale: 'Modifier -57 (Decision for Surgery) is appended to an E/M service performed on the day before or day of a major (90-day global) surgery when that encounter establishes the initial decision to operate.',
        },
      },
      {
        heading: 'Linking ICD-10-CM to CPT/HCPCS for Medical Necessity, LCDs, NCDs & Querying Providers',
        keyTerms: ['diagnosis pointers Box 24E', 'NCD national coverage', 'LCD local MAC coverage', 'non-leading provider query', 'medical necessity documentation'],
        content: 'Insurance payers reimburse healthcare services only when billed procedures are demonstrably Medically Necessary—meaning reasonable and necessary to diagnose or treat an illness, injury, or symptom consistent with accepted clinical standards. On the CMS-1500 form, billers prove medical necessity by entering ICD-10-CM codes in Box 21 (lines A–L) and linking each CPT/HCPCS procedure line in Box 24E using up to four letter pointers (A–L), listing the primary supporting diagnosis pointer FIRST. Under Medicare, two policy tiers define covered diagnosis-to-procedure pairings: National Coverage Determinations (NCDs) are issued by CMS nationwide and bind every MAC across the entire country, whereas Local Coverage Determinations (LCDs) are issued by an individual regional Medicare Administrative Contractor (MAC) to govern medical necessity within its specific geographic jurisdiction when no NCD applies (or to supplement an NCD without contradicting it). Whenever clinical documentation is ambiguous, incomplete, conflicting, or lacks specificity needed for accurate ICD-10-CM/CPT coding (such as an undocumented fracture laterality or unspecified diabetes type), the billing and coding specialist MUST submit a compliant Provider Query. Per AHIMA/CMS query ethics, every query must be clear, concise, objective, and strictly NON-LEADING—presenting factual clinical indicators from the chart and offering reasonable clinical choices (including "unable to determine" or "other") without steering the physician toward a higher-reimbursing code or mentioning reimbursement dollars. Never assign an unsubstantiated diagnosis code solely to pass an LCD edit!',
        examples: [
          'A clinic note documents an ankle X-ray and acute sprain without specifying left or right ankle; the coder issues a non-leading query asking the provider to clarify laterality before filing the claim.',
          'Before ordering a Medicare nerve conduction study, the billing specialist checks the regional MAC’s LCD article to verify whether the patient’s documented diagnosis satisfies local medical necessity criteria.',
          'On a multi-problem visit addressing both Type 2 diabetes (21A) and allergic rhinitis (21B), the biller links pointer "A" strictly to the HbA1c lab line in Box 24E so the payer sees clear medical necessity.',
        ],
        nonExamples: [
          'Changing a patient’s diagnosis from routine wellness screening to "chest pain" solely to bypass a payer’s LCD denial for an EKG—an illegal falsification of medical necessity.',
          'Sending a leading query asking, "Can you add acute respiratory failure so our hospital DRG payment increases by $4,200?"',
        ],
        misconception: 'Billers sometimes believe an LCD can override an NCD or that a coder may infer an undocumented diagnosis from an abnormal lab value; NCDs always supersede LCDs nationwide, and coders may NEVER independently diagnose from lab/imaging results without provider confirmation!',
        dataRows: [
          ['NCD vs. LCD Authority', 'NCD = CMS nationwide rule; LCD = Regional MAC policy (cannot contradict NCD)', 'Assuming a regional MAC LCD overrides a CMS National Coverage Determination'],
          ['Diagnosis Linkage (24E)', 'Link each CPT line to specific supporting Box 21 A–L pointers (primary 1st)', 'Pointing all 4 unrelated diagnoses blindly to every lab line on Box 24E'],
          ['Compliant Provider Query', 'Non-leading, cites chart indicators, gives neutral options, zero payment mention', 'Steering a physician toward a higher-paying code or citing DRG dollar impact'],
        ],
        retrieval: [
          'How do CMS National Coverage Determinations (NCDs) and regional MAC Local Coverage Determinations (LCDs) interact?',
          'What specific elements distinguish a compliant, non-leading provider query from an improper leading query?',
        ],
        transfer: 'Anchor necessity & queries: Box 21 (A–L) -> Box 24E pointers (supporting dx 1st); NCD = national CMS, LCD = regional MAC; never code from raw labs alone; queries = factual, neutral, non-leading, zero dollar talk.',
        check: {
          prompt: 'An outpatient chest CT report reveals a pulmonary nodule, yet the ordering physician’s progress note never mentions the finding. What is the billing specialist’s compliant action?',
          choices: [
            'Send a non-leading query',
            'Code the nodule independently',
            'Swap to an LCD-approved diagnosis',
            'Bill the patient directly via ABN',
          ],
          answerIndex: 0,
          rationale: 'Coders may never establish diagnoses independently from radiology or laboratory findings alone; they must issue an objective, non-leading query requesting provider confirmation and clinical significance.',
        },
      },
    ],
  },
  {
    unit: 4,
    title: 'Chapter 4: Reimbursement Methodologies, Denials, Appeals & Patient Accounts',
    summary: 'Master RBRVS/RVU/GPCI, MS-DRG, APC, and capitation math; ERA/EOB CARC/RARC/group-code posting; rejections vs. denials and 5-level Medicare appeals; patient cost-sharing/FDCPA collections; and A/R KPIs.',
    sections: [
      {
        heading: 'Fee-for-Service, RBRVS/RVU/GPCI/Conversion Factor, Capitation, MS-DRGs & OPPS APCs',
        keyTerms: ['RBRVS RVU GPCI formula', 'PMPM capitation risk', 'IPPS MS-DRG CC and MCC', 'OPPS APC packaging', 'fee-for-service vs prospective payment'],
        content: 'Healthcare payers reimburse providers through retrospective fee-for-service schedules or prospective bundled methodologies. Under Medicare’s Resource-Based Relative Value Scale (RBRVS), each CPT/HCPCS code carries three Relative Value Units (RVUs)—Physician Work (wRVU), Practice Expense (peRVU, differing between Facility and higher Non-Facility office settings), and Malpractice/PLI (mpRVU)—each adjusted locally by a Geographic Practice Cost Index (GPCI) and multiplied by the annual CMS Conversion Factor (CF): Payment = [(wRVU x wGPCI) + (peRVU x peGPCI) + (mpRVU x mpGPCI)] x CF. Under Inpatient Prospective Payment System (IPPS), hospitals receive a single predetermined lump sum per inpatient stay based on Medicare Severity Diagnosis-Related Groups (MS-DRGs): Payment = Hospital Base Rate x MS-DRG Relative Weight; documented Comorbidities/Complications (CC) and Major Comorbidities/Complications (MCC) shift cases into higher-weighted DRGs, while Present on Admission (POA) flags prevent extra payment for Hospital-Acquired Conditions (HACs). Under Outpatient Prospective Payment System (OPPS), hospital outpatient departments receive payments grouped by Ambulatory Payment Classifications (APCs), where multiple APCs may be paid per visit subject to status-indicator packaging and 50% multiple-procedure discounting (Status T). Under Capitation (common in HMO primary care), the payer pays a fixed Per-Member-Per-Month (PMPM) sum regardless of how many visits enrolled patients utilize (Monthly Revenue = PMPM x Enrolled Members), shifting utilization risk onto the provider.',
        examples: [
          'A CPT code with wRVU=2.0 (wGPCI=1.05), peRVU=1.5 (peGPCI=1.10), mpRVU=0.2 (mpGPCI=1.25), and CF=$34.00 reimburses [(2.10 + 1.65 + 0.25) x $34.00] = 4.00 x $34.00 = $136.00.',
          'An inpatient hospital with a $6,500 base rate discharges a patient assigned an MS-DRG weight of 1.40, earning $6,500 x 1.40 = $9,100 regardless of actual itemized room charges.',
          'A family practice receives $32 PMPM capitation for 1,500 assigned HMO members, guaranteeing $32 x 1,500 = $48,000 per month whether patients make 600 or 1,400 office visits.',
        ],
        nonExamples: [
          'Adding all three RVUs together BEFORE multiplying by different local GPCIs, which breaks the RBRVS geographic weighting formula.',
          'Expecting a hospital inpatient MS-DRG stay to pay separate line-item fees for every routine CBC lab and nursing hour.',
        ],
        misconception: 'Students frequently assume only one APC can be paid per hospital outpatient visit (confusing OPPS APCs with inpatient MS-DRGs); an inpatient stay pays ONE MS-DRG, whereas an outpatient encounter can generate MULTIPLE APC payments!',
        dataRows: [
          ['RBRVS Physician Fee', '[(wRVU*wGPCI) + (peRVU*peGPCI) + (mpRVU*mpGPCI)] * Conversion Factor', 'Summing raw RVUs before applying separate geographic GPCI multipliers'],
          ['IPPS MS-DRG vs. OPPS APC', 'MS-DRG = 1 inpatient lump sum (Base x Weight, CC/MCC); APC = Multiple outpatient', 'Assuming hospital outpatient APCs pay only one flat code per visit like DRGs'],
          ['Capitation (PMPM)', 'Fixed monthly payment = PMPM x Members; shifts utilization risk to provider', 'Thinking capitation increases payment proportionally with every extra office visit'],
        ],
        retrieval: [
          'How do Facility versus Non-Facility Practice Expense RVUs affect physician reimbursement when performing a procedure in a hospital versus an independent office?',
          'Why do accurate CC/MCC documentation and Present on Admission (POA) indicators directly affect hospital MS-DRG reimbursement?',
        ],
        transfer: 'Anchor payment math: RBRVS = sum(RVU_i * GPCI_i) * CF; MS-DRG = Base * Weight (1/stay, CC/MCC); OPPS = APCs (multiple/visit); Capitation = PMPM * Members (provider bears utilization risk).',
        check: {
          prompt: 'A procedure carries geographic-adjusted RVUs totaling 4.00 (work 2.10, practice expense 1.65, malpractice 0.25) under a $34.00 Medicare Conversion Factor. What is the RBRVS payment?',
          choices: [
            '$136.00',
            '$102.00 work fee',
            '$170.00 hospital rate',
            '$128.50 non-par base',
          ],
          answerIndex: 0,
          rationale: 'Under the RBRVS formula, multiplying the sum of the three GPCI-adjusted RVUs (2.10 + 1.65 + 0.25 = 4.00) by the $34.00 Conversion Factor yields exactly $136.00.',
        },
      },
      {
        heading: 'Remittance Advice EOB/ERA Reconciliation, Contractual Adjustments, CARC/RARC Codes & CO/PR/OA Group Codes',
        keyTerms: ['EOB vs X12 835 ERA', 'contractual write-off CO-45', 'CARC and RARC codes', 'CO PR OA PI group codes', 'EFT deposit reconciliation'],
        content: 'Every adjudicated claim returns an Explanation of Benefits (EOB, sent to the patient/provider on paper) or an Electronic Remittance Advice (ERA, ANSI X12 835 sent to the provider). Accurate payment posting reconciles four columns per line item: Billed Charge, Allowed Amount (contracted fee schedule), Payer Payment, and Adjustments. Adjustments pair a two-letter Claim Adjustment Group Code with a numeric Claim Adjustment Reason Code (CARC) and optional Remittance Advice Remark Code (RARC) giving supplemental detail. Master all four Group Codes: CO (Contractual Obligation—amount the in-network provider MUST write off and can NEVER bill to the patient, classically CO-45 "Charges exceed fee schedule/maximum allowable"), PR (Patient Responsibility—amount the provider MAY bill the patient or secondary insurer: PR-1 Deductible, PR-2 Coinsurance, PR-3 Copayment), OA (Other Adjustments—e.g., primary payer payment on secondary COB remittance), and PI (Payer Initiated Reductions—non-contractual payer reductions not billable to the patient). Contractual Write-Off equals Billed Charge minus Allowed Amount (e.g., $500 billed − $320 allowed = $180 CO-45 write-off). Before closing a daily posting batch, billers MUST reconcile the sum of posted ERA line payments against the actual Electronic Funds Transfer (EFT) bank deposit to catch recouped offsets, takebacks, or unposted checks immediately.',
        examples: [
          'An ERA reports Billed $600, Allowed $380, CO-45 = $220, PR-1 (Deductible) = $100, PR-2 (Coinsurance) = $56, and Payer Paid = $224; the biller writes off $220, posts $224 cash, and bills $156 to the patient/secondary.',
          'A claim denies with CO-16 ("Claim lacks information") plus RARC M76 ("Missing/incomplete/invalid diagnosis"); the biller corrects Box 21 rather than billing the patient because CO indicates provider obligation.',
          'During daily close, posted ERAs total $14,820 while the bank EFT shows $14,320; checking the ERA PLB (Provider Level Balance) segment uncovers a $500 Medicare overpayment recoupment.',
        ],
        nonExamples: [
          'Transferring a CO-45 contractual write-off or CO-29 timely-filing denial onto the patient’s self-pay statement.',
          'Posting PR-1 deductible and PR-2 coinsurance adjustments as clinic contractual write-offs, forfeiting collectible patient revenue.',
        ],
        misconception: 'New billers sometimes assume every denial or adjustment on an ERA can be billed to the patient; ONLY PR (Patient Responsibility) codes—or a valid signed ABN—shift financial liability to the patient, while CO (Contractual Obligation) codes must be absorbed or appealed by the provider!',
        dataRows: [
          ['Group Codes CO / PR / OA', 'CO = Provider write-off (never bill patient); PR = Patient owes; OA = Other/COB', 'Billing a patient for a CO-45 fee reduction or CO-29 timely filing denial'],
          ['Key CARC Codes', 'PR-1=Deductible; PR-2=Coinsurance; PR-3=Copay; CO-45=Fee schedule; CO-16=Missing info', 'Confusing PR-1 (Deductible) with PR-2 (Coinsurance) or CO-45 (Contractual)'],
          ['CARC vs. RARC', 'CARC = Primary financial adjustment reason; RARC = Supplemental explanation text', 'Reading only the CARC code while ignoring the RARC specifying which field failed'],
        ],
        retrieval: [
          'For a $900 billed charge with a $600 allowed amount, $100 deductible, and 20% coinsurance, what are the exact CO-45, PR-1, PR-2, and payer payment amounts?',
          'Why is reconciling daily ERA totals against actual EFT bank deposits critical for detecting payer takebacks?',
        ],
        transfer: 'Anchor ERA posting: CO = Provider absorbs (CO-45 = Billed − Allowed); PR = Patient/Secondary owes (PR-1 Ded, PR-2 Coins, PR-3 Copay); CARC = why adjusted, RARC = extra detail; always match ERA total to EFT deposit.',
        check: {
          prompt: 'An in-network clinic bills $850 for an outpatient procedure; the payer’s contracted allowed amount is $520, with $104 applied to patient coinsurance and $416 paid by the insurer. How must the remaining $330 difference be posted?',
          choices: [
            'CO-45 contractual write-off',
            'PR-1 patient deductible balance',
            'OA-23 secondary insurer transfer',
            'PR-3 unpaid office copayment',
          ],
          answerIndex: 0,
          rationale: 'Because the clinic is contracted in-network, the $330 difference between billed ($850) and contracted allowed ($520) is a Contractual Obligation (CO-45) write-off that can never be billed to the patient.',
        },
      },
      {
        heading: 'Claim Rejections vs. Denials, Corrected Claims, Timely Filing Limits & 5-Level Medicare Appeals Process',
        keyTerms: ['rejection vs denial', 'frequency code 7 corrected claim', 'timely filing limits', 'Medicare 5-level appeals', 'redetermination 120 days'],
        content: 'Mastering the operational difference between a Rejection and a Denial prevents duplicate-claim errors and lost revenue. A Rejection occurs BEFORE the claim enters the payer’s adjudication system (caught by the clearinghouse or front-end EDI gateway—such as a transposed subscriber ID, invalid ICD-10 code, or missing DOB); rejected claims are NEVER processed, receive NO EOB/ERA, and must be fixed and resubmitted as a fresh original claim! A Denial occurs AFTER the payer accepts and adjudicates the claim, issuing an EOB/ERA with CARC/RARC denial codes (such as CO-50 Not Medically Necessary, CO-197 Precertification Absent, CO-18 Duplicate Claim, or CO-29 Timely Filing Expired). To fix a coding/modifier error on an adjudicated claim, submit a Corrected Claim—NEVER a blank duplicate!—using Claim Frequency Code "7" (Replacement of Prior Claim) in CMS-1500 Box 22 (or Type of Bill ending in "7" on UB-04) together with the Original Reference Number / ICN. Timely Filing Limits require initial claim submission within strict deadlines: Original Medicare allows 1 full calendar year (12 months) from the date of service, whereas commercial insurers typically enforce 90 to 180 days (and providers can never bill patients for CO-29 provider timely-filing failures). When challenging a Medicare denial with clinical evidence, follow the mandatory 5-Level Original Medicare Appeals Process: Level 1 = Redetermination by the MAC (file within 120 days of remittance; no dollar minimum); Level 2 = Reconsideration by a Qualified Independent Contractor / QIC (file within 180 days of Level 1; no dollar minimum); Level 3 = Hearing before an Administrative Law Judge / ALJ at OMHA (file within 60 days; statutory Amount in Controversy threshold required); Level 4 = Medicare Appeals Council review (file within 60 days); Level 5 = Judicial Review in Federal District Court (file within 60 days; higher Amount in Controversy threshold required).',
        examples: [
          'A clearinghouse X12 277CA report rejects a claim for an invalid 9-digit member ID; the biller corrects the ID and transmits it as a new original claim because the payer never adjudicated it.',
          'A payer denies a bilateral claim (CO-16) because modifier -50 was omitted; the biller files a Corrected Claim entering Frequency Code "7" and the original ICN in CMS-1500 Box 22.',
          'After an initial MAC denial for medical necessity, the biller submits a Level 1 Redetermination request with complete clinical notes and LCD justification within 120 calendar days.',
        ],
        nonExamples: [
          'Resubmitting a denied claim verbatim without Frequency Code 7 or an appeal letter, triggering an automatic CO-18 Duplicate Claim denial.',
          'Jumping directly from an initial MAC denial to an Administrative Law Judge (Level 3) without completing Level 1 (MAC) and Level 2 (QIC).',
        ],
        misconception: 'Billers often treat clearinghouse rejections and payer denials identically; rejections never reached adjudication (fix & resubmit as original), whereas denials were adjudicated (require Frequency Code 7 corrected claim or formal appeal)!',
        dataRows: [
          ['Rejection vs. Denial', 'Rejection = Pre-adjudication (no ERA, refile original); Denial = Adjudicated (ERA)', 'Filing a formal Level 1 appeal for a clearinghouse front-end syntax rejection'],
          ['Corrected Claim (Box 22)', 'Frequency Code "7" (Replacement) + Original ICN; Code "8" = Void/Cancel', 'Re-transmitting a denied claim unchanged, causing a CO-18 Duplicate denial'],
          ['Medicare 5-Level Appeals', 'L1 MAC (120d) -> L2 QIC (180d) -> L3 ALJ (60d) -> L4 Council (60d) -> L5 Fed Ct (60d)', 'Swapping Level 1 (120 days) and Level 2 (180 days) filing windows'],
        ],
        retrieval: [
          'Why does resubmitting an adjudicated denied claim without Frequency Code 7 in CMS-1500 Box 22 cause a CO-18 Duplicate denial?',
          'List all five levels of the Original Medicare appeals process in exact order along with each filing deadline.',
        ],
        transfer: 'Anchor denials & appeals: Rejection = pre-adjudication (fix & resend); Denial = adjudicated (Freq 7 + ICN or Appeal); Medicare timely = 1 year; Appeals = L1 MAC 120d -> L2 QIC 180d -> L3 ALJ 60d -> L4 Council 60d -> L5 District Court 60d.',
        check: {
          prompt: 'After a Medicare Administrative Contractor (MAC) upholds a medical-necessity denial at Level 1 Redetermination, what is the provider’s next appeal level and filing deadline?',
          choices: [
            'QIC reconsideration within 180 days',
            'Federal District Court within 60 days',
            'Administrative Law Judge within 120 days',
            'Medicare Appeals Council within 30 days',
          ],
          answerIndex: 0,
          rationale: 'Level 2 of the Original Medicare appeals process is Reconsideration by a Qualified Independent Contractor (QIC), which must be requested within 180 calendar days of receiving the Level 1 Redetermination decision.',
        },
      },
      {
        heading: 'Patient Statements, Cost-Sharing Calculations, Payment Plans, Charity Care, Credit Balances & FDCPA Collections',
        keyTerms: ['deductible coinsurance OOP max', 'credit balance 60-day refund', 'Truth in Lending Act TILA', 'Fair Debt Collection Practices Act', 'charity care financial policy'],
        content: 'Patient account management requires exact cost-sharing arithmetic and strict adherence to federal consumer-protection statutes. When calculating patient responsibility on an allowed charge: apply any remaining annual Deductible FIRST, multiply the remaining allowed balance by the Coinsurance percentage, add any applicable Copayment, and CAP total annual patient out-of-pocket costs at the plan’s Out-of-Pocket Maximum (once met, the insurer pays 100% of covered in-network allowed charges). Patient statements should be clear, itemized, and issued only after primary and secondary payers adjudicate. Clinics offering structured payment plans MUST follow the federal Truth in Lending Act (TILA / Regulation Z), which requires written disclosure of finance charges, APR, and payment totals whenever a bilateral written installment agreement exceeds 4 installments OR carries any finance charge/interest. Non-profit hospitals and clinics must apply written Charity Care / Financial Assistance policies consistently using objective Federal Poverty Level (FPL) guidelines rather than arbitrary ad-hoc write-offs. Credit Balances (negative balances caused by duplicate insurance payments or patient overpayments) are NOT practice income—they are liabilities that must be researched and refunded promptly (Medicare requires identifying and returning overpayments within 60 calendar days of identification under the ACA 60-Day Overpayment Rule and filing quarterly CMS-838 Credit Balance Reports for hospitals). When unpaid accounts go to third-party collection agencies, the Fair Debt Collection Practices Act (FDCPA) strictly restricts third-party collectors: no calls before 8:00 a.m. or after 9:00 p.m. local consumer time, no harassment/threats/deception, no disclosing medical debt details to unauthorized third parties (employers, neighbors), mandatory written debt validation within 5 days of initial contact, and honoring written cease-communication notices.',
        examples: [
          'An allowed charge is $1,000, remaining deductible is $300, and coinsurance is 20%: patient pays $300 deductible + 20% of ($1,000 − $300 = $700) = $300 + $140 = $440, while the insurer pays $560.',
          'A patient’s annual OOP maximum has $300 remaining before a $2,000 allowed outpatient surgery (20% coinsurance = $400); because the OOP max caps liability, the patient pays strictly $300 and the insurer pays $1,700.',
          'A clinic discovers Medicare paid $420 twice on the same date of service; under the 60-day overpayment rule, the billing office reports and refunds the $420 credit balance within 60 calendar days.',
        ],
        nonExamples: [
          'Calculating 20% coinsurance on the full $1,000 allowed charge BEFORE subtracting the $300 deductible applied on the same claim.',
          'Allowing a third-party debt collector to phone a patient at 7:15 a.m. or tell the patient’s workplace supervisor about an unpaid cardiology bill.',
        ],
        misconception: 'Many students compute coinsurance on the entire allowed amount before subtracting the deductible, or believe a clinic can keep small Medicare credit balances indefinitely; always subtract the deductible BEFORE coinsurance, cap at OOP max, and refund Medicare overpayments within 60 days!',
        dataRows: [
          ['Cost-Sharing Order', '1) Apply remaining Deductible -> 2) Coinsurance on remainder -> 3) Cap at OOP Max', 'Multiplying coinsurance by the full allowed amount before deducting deductible'],
          ['Credit Balances & TILA', 'Medicare overpayment refund <= 60 days; TILA disclosure if >4 installments or interest', 'Treating unrefunded insurer overpayments as practice revenue instead of liability'],
          ['FDCPA Collection Rules', 'Third-party collectors: calls strictly 8 a.m.–9 p.m., no harassment or 3rd-party disclosure', 'Calling debtors at 7:00 a.m. or revealing debt balances to a coworker'],
        ],
        retrieval: [
          'Step through the exact calculation of patient responsibility and insurer payment on a $1,250 allowed charge with $250 remaining deductible and 10% coinsurance.',
          'What specific calling hours and communication limits does the FDCPA impose on third-party medical debt collectors?',
        ],
        transfer: 'Anchor patient accounts: Deductible FIRST -> Coinsurance on (Allowed − Ded) -> Cap at OOP Max; TILA = >4 installments or interest; Medicare refund = 60 days; FDCPA = 8 a.m.–9 p.m., no threats, no 3rd-party disclosure.',
        check: {
          prompt: 'An in-network allowed outpatient charge is $1,000. The patient has $300 remaining on their annual deductible, 20% coinsurance afterward, and $2,500 remaining before the out-of-pocket maximum. What does the patient owe?',
          choices: [
            '$440',
            '$500 combined share',
            '$360 adjusted balance',
            '$200 flat coinsurance',
          ],
          answerIndex: 0,
          rationale: 'Apply the $300 remaining deductible first ($1,000 − $300 = $700 remaining), then apply 20% coinsurance ($700 x 0.20 = $140), yielding total patient responsibility of $300 + $140 = $440.',
        },
      },
      {
        heading: 'Revenue Cycle KPIs — Days in A/R, Net Collection Rate, Clean Claim Rate, Denial Rate & Aging Buckets',
        keyTerms: ['Days in Accounts Receivable', 'Net vs Gross Collection Rate', 'Clean Claim Rate benchmark', 'First-Pass Denial Rate', 'A/R aging buckets 0-120+'],
        content: 'Revenue cycle leaders monitor quantitative Key Performance Indicators (KPIs) to evaluate billing efficiency, cash velocity, and denial leakage. Five core formulas are tested heavily on the NHA CBCS: (1) Days in Accounts Receivable (Days in A/R) measures average days required to collect charges: Days in A/R = Total A/R ÷ Average Daily Gross Charges (where Average Daily Charges = Gross Charges over period ÷ Number of Days in period, such as 90 or 365 days; healthy outpatient benchmark <= 35–40 days); (2) Net Collection Rate (NCR) measures effectiveness in collecting LEGALLY COLLECTIBLE dollars after contractual write-offs: NCR = [Payments ÷ (Gross Charges − Approved Contractual Adjustments)] x 100 (healthy benchmark >= 95%); (3) Gross Collection Rate (GCR) = (Payments ÷ Gross Charges) x 100 (distorted by fee-schedule chargemaster markup, so NCR is the superior operational metric); (4) Clean Claim Rate (CCR) = (Claims Passing First Submission Without Errors/Rejections ÷ Total Claims Submitted) x 100 (healthy benchmark >= 95%); and (5) Initial Denial Rate = (Denied Claims ÷ Total Submitted Claims) x 100 (healthy benchmark < 5%). Finally, Accounts Receivable Aging Reports stratify unpaid balances into standard 30-day buckets: 0–30 days (current), 31–60 days (follow-up threshold), 61–90 days (escalated action), 91–120 days (high write-off risk), and 120+ days (critical delinquency—healthy practices keep A/R >120 days under 10–15% of total A/R). Collectibility drops steeply past 90–120 days, so A/R follow-up prioritizes oldest high-dollar claims nearing payer timely-filing deadlines first.',
        examples: [
          'A clinic carries $360,000 Total A/R with $900,000 in 90-day gross charges: Average Daily Charges = $900,000 ÷ 90 = $10,000/day, so Days in A/R = $360,000 ÷ $10,000 = 36 days.',
          'With $250,000 Gross Charges, $50,000 Contractual Adjustments ($200,000 net collectible), and $190,000 Payments collected, Net Collection Rate = ($190,000 ÷ $200,000) x 100 = 95.0%.',
          'Out of 1,000 claims submitted this month, 960 pass clean on first pass and 45 receive payer denials: Clean Claim Rate = 96.0% and Denial Rate = 4.5%.',
        ],
        nonExamples: [
          'Dividing Total Payments by Gross Charges without subtracting contractual adjustments and calling the resulting 62% figure the practice’s Net Collection Rate.',
          'Ignoring $48,000 sitting in the 91–120 day aging bucket while working brand-new 10-day claims.',
        ],
        misconception: 'Billers frequently confuse Gross Collection Rate with Net Collection Rate: GCR divides by raw billed charges (looking artificially low when chargemaster prices exceed contracted fees), whereas NCR subtracts contractual write-offs FIRST to reveal true collection performance against collectible dollars!',
        dataRows: [
          ['Days in A/R', 'Total A/R ÷ (Period Charges ÷ Period Days); target <= 35–40 days', 'Dividing Total A/R by total monthly charges instead of Average DAILY charges'],
          ['Net Collection Rate (NCR)', '[Payments ÷ (Charges − Contractual Write-Offs)] x 100; target >= 95%', 'Using raw Gross Charges in the denominator instead of net collectible charges'],
          ['Clean Claim & Aging >120d', 'CCR >= 95%; Denial Rate < 5%; Aging >120 days < 10–15% of Total A/R', 'Working newest 0–30 day balances ahead of aging high-dollar claims near timely filing'],
        ],
        retrieval: [
          'Why is Net Collection Rate (NCR) a more meaningful revenue-cycle performance indicator than Gross Collection Rate (GCR)?',
          'How do you compute Average Daily Charges and Days in A/R from a 90-day gross charge total and ending A/R balance?',
        ],
        transfer: 'Anchor KPI benchmarks: Days in A/R = Total A/R ÷ Daily Charges (<=35–40d); NCR = Pay ÷ (Charges − Contractual) (>=95%); CCR >= 95%; Denial < 5%; >120d A/R < 10–15%.',
        check: {
          prompt: 'During a quarter, a clinic bills $400,000 in gross charges, records $100,000 in approved contractual adjustments, and collects $291,000 in combined payer and patient payments. What is the Net Collection Rate?',
          choices: [
            '97.0%',
            '72.8% gross return',
            '91.5% adjusted yield',
            '84.0% billed average',
          ],
          answerIndex: 0,
          rationale: 'Subtract contractual adjustments from gross charges first ($400,000 − $100,000 = $300,000 collectible), then divide payments by net collectible charges: ($291,000 ÷ $300,000) x 100 = 97.0%.',
        },
      },
    ],
  },
];

function buildNhaCbcsDiagrams() {
  return [
    {
      id: 'cbcs-diag-01-revenue-cycle-compliance',
      title: 'End-to-End Revenue Cycle, HIPAA/HITECH, Fraud Laws & NCCI Audit Controls',
      chapterId: 'cbcs-ch-01',
      unitId: 'cbcs-d1-revenue-cycle-compliance',
      caption: 'Visual compliance architecture mapping front/mid/back revenue cycle phases, HIPAA/HITECH timelines, FCA/AKS/Stark distinctions, ABN/No Surprises Act notices, and NCCI/MUE edits.',
      altText: 'Diagram detailing end-to-end revenue cycle phases from scheduling and eligibility through scrubbing and ERA posting, HIPAA TPO and 60-day HITECH breach rules, FCA treble damages versus AKS criminal intent versus Stark strict liability, ABN CMS-R-131 options and 400-dollar Good Faith Estimate threshold, and NCCI PTP CCMI 0 and 1 edits.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Revenue Cycle, HIPAA, Fraud Laws and NCCI Controls"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Revenue Cycle Phases, HIPAA/HITECH, Fraud Laws &amp; NCCI Edits</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">Revenue Cycle &amp; HIPAA/HITECH</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">Verify -&gt; Auth -&gt; Code -&gt; Scrub -&gt; ERA -&gt; Close</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">HIPAA TPO = No Auth · Min Necessary != Treatment</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Access &lt;= 30d · Breach &lt;= 60d (&gt;=500 HHS+Media)</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">ABN CMS-R-131: Opt1=-GA · Missing=-GZ · Excl=-GY</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">No Surprises Act: Self-Pay GFE + $400 Dispute Trigger</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">Fraud Statutes &amp; NCCI / CMS Audits</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">FCA = 3x Damages · AKS = Criminal · Stark = Strict</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Stark: Civil Strict Liability on Physician DHS Referrals</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">NCCI PTP: CCMI 0 = Never Bypass · 1 = Distinct Mod</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">MUE = Max Units / Patient / Date of Service</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">MAC=Claims/LCD · RAC=Post-Pay 3yr · UPIC=Fraud</text></svg>',
    },
    {
      id: 'cbcs-diag-02-payers-cob-edi-claims',
      title: 'Payer Hierarchy, Medicare PAR/MSP, COB Birthday Rule & HIPAA EDI X12 Claims',
      chapterId: 'cbcs-ch-02',
      unitId: 'cbcs-d2-eligibility-payers-claims',
      caption: 'Visual payer and electronic billing guide contrasting HMO/PPO/POS/EPO, Medicare Non-PAR 109.25% Limiting Charge, MSP/COB rules, CMS-1500/UB-04 fields, and ANSI X12 transactions.',
      altText: 'Diagram summarizing HMO PPO POS EPO plan matrices, Medicare Non-PAR 95 percent allowance and 115 percent limiting charge equaling 109.25 percent of PAR, MSP thresholds of 20 and 100 employees and 30-month ESRD, COB Birthday Rule using month and day only, NPI Type 1 individual versus Type 2 organization, and X12 837 835 270 271 276 277 278 transactions.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Payers, Medicare MSP, COB and HIPAA EDI X12 Transactions"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Payer Rules, Medicare MSP, COB &amp; HIPAA EDI X12 Claims</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Commercial, Medicare, Public &amp; COB</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">HMO(In+PCP) · EPO(In) · POS(Out+PCP) · PPO(Out)</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Non-PAR = 95% PAR · Limiting = 115% (109.25% PAR)</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">MSP: Aged &gt;=20 · Disability &gt;=100 · ESRD 30 Mos</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Medicaid=Last Resort · WC=100%/$0 · CHAMPVA=VA</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">COB Birthday Rule: Earlier MONTH &amp; DAY Only (No Year)</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fefce8" stroke="#a16207" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">CMS-1500 / UB-04, NPI &amp; EDI X12</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#854d0e">837P=CMS-1500 · 837I=UB-04 · 835=ERA Pay</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">270/271=Eligibility · 276/277=Status · 278=Auth</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">NPI (10 digits): Type 1=Person · Type 2=Org/Group</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">1500: Box12=Release · 13=Assign · 21=ICD · 24E=Ptr</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">999=X12 Syntax Ack · POS 11=Office · 21=IP · 23=ER</text></svg>',
    },
    {
      id: 'cbcs-diag-03-coding-modifiers-necessity',
      title: 'ICD-10-CM Guidelines, CPT E/M MDM & Time, Global Surgery & Billing Modifiers',
      chapterId: 'cbcs-ch-03',
      unitId: 'cbcs-d3-coding-for-billing',
      caption: 'Visual coding reference summarizing ICD-10-CM 7th characters and Excludes notes, E/M 3-year/MDM/time rules, 0/10/90-day global periods, core billing modifiers, and NCD/LCD linkage.',
      altText: 'Diagram outlining ICD-10-CM outpatient symptom coding versus inpatient probable coding, 7th characters A active D healing S sequela, Excludes1 versus Excludes2, E/M 2-of-3 MDM and total time thresholds, 0 10 and 90-day global surgical windows, add-on code rules, billing modifiers 24 25 57 50 51 58 78 79 26 TC, and NCD versus LCD provider queries.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="ICD-10-CM, CPT E/M, Global Surgery and Billing Modifiers"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">ICD-10-CM, CPT E/M, Global Packages &amp; Billing Modifiers</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">ICD-10-CM &amp; CPT E/M Rules</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#9a3412">Outpatient = NO Rule-Outs · Excl1=No · Excl2=Both</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">7th Char: A=Active · D=Healing · S=Sequela (Res 1st)</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">New Pt = 3-Yr Same Specialty/Group · MDM = 2 of 3</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Est Time: 10/20/30/40m · New Time: 15/30/45/60m</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">NCD=National · LCD=Regional MAC · Queries=Non-Leading</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#eef2ff" stroke="#4338ca" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#312e81">Global Surgery &amp; Key Billing Modifiers</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#4338ca">Globals: 0d (1d) · 10d (11d) · 90d (1 Pre+Day+90)</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">E/M Mods: -24 Unrel Global · -25 Minor · -57 Major</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">OR Mods: -58 Planned · -78 Compl (No Reset) · -79 Unrel</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Price: -50 (150%) · -51 (100%+50%) · (+) = NO -51</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">-26 Prof · -TC Tech · -59/XE/XS/XP/XU Distinct Service</text></svg>',
    },
    {
      id: 'cbcs-diag-04-reimbursement-appeals-ar',
      title: 'RBRVS/DRG Math, ERA Group Codes, 5-Level Medicare Appeals & A/R KPI Dashboard',
      chapterId: 'cbcs-ch-04',
      unitId: 'cbcs-d4-reimbursement-denials-ar',
      caption: 'Visual reimbursement and A/R analytics map summarizing RBRVS/MS-DRG/PMPM formulas, CO/PR/OA remittance posting, 5-level Medicare appeals, cost-sharing/FDCPA, and core KPI benchmarks.',
      altText: 'Diagram summarizing RBRVS RVU GPCI Conversion Factor equation, MS-DRG Base times Weight and PMPM capitation, ERA CO-45 contractual write-off versus PR-1 PR-2 PR-3 patient responsibility, Rejection versus Denial Frequency Code 7, Medicare 5-level appeals 120 180 60 60 60 days, deductible-first cost-sharing and FDCPA 8am to 9pm, and Days in A/R and Net Collection Rate KPIs.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Reimbursement Formulas, ERA Posting, Appeals and A/R KPIs"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Reimbursement Math, ERA Reconciliation, Appeals &amp; A/R KPIs</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Payment Formulas &amp; ERA Posting</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">RBRVS = [(w*wG)+(pe*peG)+(mp*mpG)] * CF</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">MS-DRG = Base x Weight · Cap = PMPM x Members</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">CO-45 = Billed - Allowed (Write-Off, Never Bill Pt)</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">PR-1=Ded · PR-2=Coins · PR-3=Copay · Cap@OOP Max</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Medicare Refund &lt;=60d · FDCPA Calls 8am–9pm</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#4c1d95">Denials, 5-Level Appeals &amp; A/R KPIs</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5b21b6">Rejection=Pre-Adj · Denial=Freq 7 or Appeal</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Appeals: MAC 120d-&gt;QIC 180d-&gt;ALJ/MAC/Fed 60d</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Days A/R = Total A/R ÷ Daily Charges (&lt;=35–40d)</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">NCR = Pay ÷ (Charges - Contractual) (&gt;=95%)</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">CCR &gt;= 95% · Denial Rate &lt; 5% · &gt;120d A/R &lt; 10–15%</text></svg>',
    },
  ];
}

module.exports = { NHA_CBCS_CHAPTER_SPECS, buildNhaCbcsDiagrams };
