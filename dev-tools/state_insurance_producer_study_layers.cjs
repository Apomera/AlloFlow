'use strict';

// Study Layers for State Insurance Producer (`state-insurance-producer-foundation-pilot`):
// 4 quickReference, 30 glossary, 6 playbooks, 4 unique unscored Producer workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { INSURANCE_UNITS, INSURANCE_TOPICS } = require('./state_insurance_producer_blueprint.cjs');

function buildInsuranceStudyLayers({ items, chapters }) {
  const byTopic = (tid) => items.filter((it) => it.topicId === tid).map((it) => it.id);

  const quickReference = [
    {
      id: 'ins-qr-01',
      unitId: INSURANCE_UNITS[0].id,
      title: 'D1 Quick Reference: STARR Risk, Contract Law, Agency & NAIC Regulation',
      formulas: [
        'STARR Risk Handling = Sharing · Transfer (Insurance) · Avoidance · Retention (Deductible) · Reduction (Loss Control)',
        'Hazards = Physical (tangible defect) · Moral (fraud/dishonesty) · Morale (carelessness/apathy)',
        'Insurable Interest Timing = Life: at Application/Inception | Property & Casualty: at Time of Loss',
        'Domicile = Domestic (this state) · Foreign (another U.S. state) · Alien (another country)',
        'Agency Authority = Express (written) · Implied (necessary unwritten) · Apparent (public reliance on insurer)',
      ],
      decisionRules: [
        'Contract of Adhesion -> courts resolve ambiguous wording in favor of the insured under Reasonable Expectations.',
        'Twisting = misleading replacement across DIFFERENT insurers; Churning = internal replacement inside SAME insurer.',
        'Never commingle client premiums with agency operating funds and NEVER advertise State Guaranty Association protection.',
      ],
      cautions: [
        'Mutual policy dividends are a non-taxable return of overcharged premium and are NEVER guaranteed.',
        '18 U.S.C. §1033 prohibits anyone convicted of a dishonesty felony from working in insurance without written Commissioner consent.',
      ],
    },
    {
      id: 'ins-qr-02',
      unitId: INSURANCE_UNITS[1].id,
      title: 'D2 Quick Reference: Life Underwriting, Policies, Nonforfeiture, Annuities & Tax',
      formulas: [
        'Annuity Exclusion Ratio = Investment in Contract ÷ Expected Return (tax-free principal share of annuitized payouts)',
        'Buy-Sell Policy Count = Cross-Purchase: N × (N − 1) policies | Entity Purchase / Redemption: N policies',
        'UL Death Benefits = Option A (Level Face) vs. Option B (Increasing = Face Amount + Cash Value)',
        'Standard Life Clocks = 2-Yr Incontestability · 2-Yr Suicide · 30/31-Day Grace · 31-Day Group Conversion (to Permanent)',
        'Nonforfeiture Trio = Cash Surrender · Reduced Paid-Up (lifetime) · Extended Term (AUTOMATIC default, same face)',
      ],
      decisionRules: [
        'Conditional Receipt covers from app/exam date ONLY IF applicant was insurable; unpaid C.O.D. delivery needs Statement of Good Health.',
        'IRC §1035 Tax-Free Exchanges: Life->Life, Life->Annuity, Annuity->Annuity, either->LTC — NEVER Annuity->Life.',
        'MEC (fails 7-Pay Test): Death benefit remains tax-free under IRC §101, while lifetime loans/withdrawals become LIFO (+10% < 59½).',
      ],
      cautions: [
        'Insurers CANNOT decline a life applicant solely because of an MIB report—always verify via APS or exam.',
        'Selling Variable Life or Variable Annuities requires BOTH a state Life License AND FINRA Series 6/7 registration.',
      ],
    },
    {
      id: 'ins-qr-03',
      unitId: INSURANCE_UNITS[2].id,
      title: 'D3 Quick Reference: Health Cost-Sharing, DI/LTC, Medicare A–D & COBRA',
      formulas: [
        'Health Insured OOP = min(OOP Max, Deductible + (Covered Bill − Deductible) × Insured Coinsurance %)',
        'Health Grace Periods = 7 Days (Weekly) · 10 Days (Monthly) · 31 Days (Quarterly/Semiannual/Annual)',
        'Claim Clock = Notice 20d · Forms 15d · Proof 90d · Legal Actions: wait >=60d, max 3 yrs',
        'Medicare Late Penalties = Part B: +10% per FULL 12-mo year | Part D: +1% × national base premium per month (>63d gap)',
        'COBRA (>=20 Staff) = 18 mo (term/hours) · 29 mo (SSA disability, 150% mos 19–29) · 36 mo (dep events) · 102% standard',
      ],
      decisionRules: [
        'Tax-Qualified LTC triggers on 2-of-6 ADLs (>=90 days) OR Severe Cognitive Impairment; SSDI requires 5-full-month wait.',
        'Medicare OEP = Oct 15–Dec 7; IEP = 7 months (3-1-3); Medigap OEP = 6 months on Part B (NEVER pair Medigap with Part C!).',
        'DI Taxability (IRC §104–§106): After-tax individual premiums -> tax-free benefits; Employer/pre-tax premiums -> taxable benefits.',
      ],
      cautions: [
        'Unlike life incontestability, health Time Limit on Certain Defenses STILL allows contesting fraudulent misstatements after 2 years.',
        'COB Birthday Rule uses earlier calendar MONTH and DAY—never which parent is older by birth year.',
      ],
    },
    {
      id: 'ins-qr-04',
      unitId: INSURANCE_UNITS[3].id,
      title: 'D4 Quick Reference: Coinsurance, ACV, HO-3 Defaults, PAP Split Limits & NFIP',
      formulas: [
        'Coinsurance Payout = min(Limit, min(1, Insurance Carried ÷ (Value × Req %)) × Loss − Deductible)',
        'Actual Cash Value (ACV) = Replacement Cost − Depreciation | Pro Rata Share = (Limit A ÷ Total Limits) × Loss',
        'HO-3 Default Limits (of Cov A) = Cov B Other Structures 10% · Cov C Contents 50% · Cov D Loss of Use 20%',
        'PAP Split Limits (100/300/50) = $100k BI per person / $300k BI per accident / $50k PD per accident',
        'Workers’ Comp Modified Premium = (Payroll ÷ 100) × Class Rate × EMR | NFIP Caps: Res $250k/$100k · Comm $500k/$500k',
      ],
      decisionRules: [
        'HO-3 = Open-Peril Dwelling / Named-Peril Contents; HO-5 = Open-Peril BOTH; HO-4 = Renters; HO-6 = Condo; HO-8 = Historic/ACV.',
        'PAP: Contact with a deer/bird is Other-Than-Collision (Comprehensive), Defense costs pay OUTSIDE limits, Mexico is excluded.',
        'CGL Claims-Made requires injury >= Retroactive Date AND claim reported during policy term or Extended Reporting Period (Tail).',
      ],
      cautions: [
        'Standard Homeowners and Commercial Property policies EXCLUDE Flood and Earthquake—NFIP enforces a 30-day waiting period.',
        'Umbrella Self-Insured Retention (SIR) applies ONLY on broader drop-down claims not covered by underlying policies.',
      ],
    },
  ];

  const glossary = [
    { term: 'Pure Risk vs. Speculative Risk', definition: 'Pure risk presents only the chance of financial loss or no change (insurable), whereas speculative risk involves the possibility of gain or loss (uninsurable).', unitId: INSURANCE_UNITS[0].id },
    { term: 'Law of Large Numbers', definition: 'Statistical principle stating that as the number of homogeneous exposure units increases, actual loss experience converges closer to predicted expected losses.', unitId: INSURANCE_UNITS[0].id },
    { term: 'Moral vs. Morale Hazard', definition: 'Moral hazard is intentional dishonesty or fraud designed to profit from insurance, whereas Morale hazard is carelessness or indifference created by having coverage.', unitId: INSURANCE_UNITS[0].id },
    { term: 'Contract of Adhesion', definition: 'Take-it-or-leave-it contract drafted solely by the insurer, under which courts construe genuine ambiguities in favor of the policyholder.', unitId: INSURANCE_UNITS[0].id },
    { term: 'Aleatory Contract', definition: 'Agreement in which the dollar values exchanged by the parties may be grossly unequal depending on an uncertain future event.', unitId: INSURANCE_UNITS[0].id },
    { term: 'Waiver and Estoppel', definition: 'Waiver is the voluntary relinquishment of a known legal right; Estoppel bars a party from later reasserting a right it previously waived.', unitId: INSURANCE_UNITS[0].id },
    { term: 'Surplus Lines Insurer', definition: 'Eligible non-admitted insurer writing specialty or distressed risks unavailable in the admitted market through licensed surplus lines brokers, without guaranty fund protection.', unitId: INSURANCE_UNITS[0].id },
    { term: 'Apparent Authority', definition: 'Agency authority created when an insurer’s conduct, symbols, or neglect leads an innocent third party to reasonably believe a producer is authorized to bind coverage.', unitId: INSURANCE_UNITS[0].id },
    { term: 'Twisting vs. Churning', definition: 'Twisting uses misrepresentation to induce replacing a policy with a different insurer; Churning induces internal replacement within the same insurer primarily for commissions.', unitId: INSURANCE_UNITS[0].id },
    { term: 'Conditional Receipt', definition: 'Life insurance premium receipt granting temporary coverage retroactive to the application or medical exam date solely if the applicant is found insurable.', unitId: INSURANCE_UNITS[1].id },
    { term: 'Universal Life (UL)', definition: 'Flexible-premium permanent life policy unbundling mortality charges, expenses, and current interest credits with selectable Option A (level) or Option B (increasing) death benefits.', unitId: INSURANCE_UNITS[1].id },
    { term: 'Incontestability Clause', definition: 'Standard life policy provision barring the insurer from voiding coverage for application misstatements after the policy has been in force for 2 years during the insured’s lifetime.', unitId: INSURANCE_UNITS[1].id },
    { term: 'Extended Term Nonforfeiture', definition: 'Automatic default nonforfeiture option applying net cash value to purchase term coverage equal to the full original face amount for as long as funds last.', unitId: INSURANCE_UNITS[1].id },
    { term: 'Per Stirpes Distribution', definition: 'Beneficiary distribution method ("by the branch") passing a predeceased primary beneficiary’s share down equally to that beneficiary’s living descendants.', unitId: INSURANCE_UNITS[1].id },
    { term: 'Exclusion Ratio', definition: 'Formula (Investment in Contract divided by Expected Return) determining the tax-free return-of-principal percentage of each annuitized nonqualified annuity payout.', unitId: INSURANCE_UNITS[1].id },
    { term: 'Modified Endowment Contract (MEC)', definition: 'Life insurance contract failing the TAMRA 7-Pay Test, permanently subjecting lifetime loans and withdrawals to LIFO ordinary taxation plus a 10% penalty before age 59½.', unitId: INSURANCE_UNITS[1].id },
    { term: 'IRC Section 1035 Exchange', definition: 'Federal tax rule allowing tax-free swaps from Life to Life, Life to Annuity, Annuity to Annuity, or either to qualified LTC, while disallowing Annuity to Life.', unitId: INSURANCE_UNITS[1].id },
    { term: 'Coordination of Benefits (COB)', definition: 'Group health provision preventing overinsurance when covered by two plans, assigning primary coverage for dependent children via the parent Birthday Rule (month/day).', unitId: INSURANCE_UNITS[2].id },
    { term: 'Capitation', definition: 'HMO provider reimbursement model paying primary care physicians a fixed per-member-per-month (PMPM) fee regardless of actual visit volume.', unitId: INSURANCE_UNITS[2].id },
    { term: 'Health Savings Account (HSA)', definition: 'Portable triple-tax-advantaged medical savings account paired with a qualifying HDHP whose unused balances roll over indefinitely.', unitId: INSURANCE_UNITS[2].id },
    { term: 'Elimination Period', definition: 'Waiting-period time deductible in Disability Income or Long-Term Care policies that must pass after onset before benefits begin; longer elimination periods lower premiums.', unitId: INSURANCE_UNITS[2].id },
    { term: 'Activities of Daily Living (ADLs)', definition: 'Six basic self-care tasks (Bathing, Continence, Dressing, Eating, Toileting, Transferring); inability to perform 2 of 6 for >=90 days triggers tax-qualified LTC benefits.', unitId: INSURANCE_UNITS[2].id },
    { term: 'Medigap (Medicare Supplement)', definition: 'Standardized private Plans A through N designed exclusively to fill Original Medicare Part A and Part B cost-sharing gaps; cannot be sold alongside Medicare Advantage.', unitId: INSURANCE_UNITS[2].id },
    { term: 'COBRA Continuation Coverage', definition: 'Federal law requiring employers with >=20 employees to offer temporary group health continuation (18, 29, or 36 months) at up to 102% (150% during disability extension) of full group cost.', unitId: INSURANCE_UNITS[2].id },
    { term: 'Actual Cash Value (ACV)', definition: 'Property valuation formula equal to current Replacement Cost minus physical depreciation at the time of loss.', unitId: INSURANCE_UNITS[3].id },
    { term: 'Coinsurance Clause', definition: 'Property policy condition penalizing underinsurance on partial losses via (Insurance Carried / Required Insurance) × Loss minus Deductible, capped at the policy limit.', unitId: INSURANCE_UNITS[3].id },
    { term: 'Subrogation', definition: 'Insurer’s contractual right after indemnifying an insured to step into the insured’s shoes and recover damages from the negligent third party responsible for the loss.', unitId: INSURANCE_UNITS[3].id },
    { term: 'Split Limits vs. Combined Single Limit', definition: 'Auto liability structure dividing payouts into Per-Person BI / Per-Accident BI / Per-Accident PD (e.g., 100/300/50) versus one flexible combined dollar cap per accident.', unitId: INSURANCE_UNITS[3].id },
    { term: 'Claims-Made CGL & Retroactive Date', definition: 'Commercial liability trigger covering injuries occurring on or after the Retroactive Date solely when first reported during the policy period or an Extended Reporting Period (Tail).', unitId: INSURANCE_UNITS[3].id },
    { term: 'Exclusive Remedy & Self-Insured Retention', definition: 'Exclusive Remedy makes no-fault Workers’ Compensation the sole employee recovery against employers; Self-Insured Retention (SIR) is the insured’s deductible on Umbrella drop-down claims.', unitId: INSURANCE_UNITS[3].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'ins-pb-01',
      unitId: INSURANCE_UNITS[0].id,
      title: 'Separating Insurable Interest Timing, Foreign vs. Alien Domicile & Twisting vs. Churning',
      misconception: 'Reversing Life vs. P&C insurable interest timing, calling overseas carriers "Foreign", or confusing Twisting with Churning.',
      remediationSteps: [
        'Anchor Insurable Interest timing strictly: Life = at Application/Inception only; Property & Casualty = at Time of Loss.',
        'Lock Domicile definitions: Domestic = home state, Foreign = another U.S. state, Alien = foreign country.',
        'Separate Unfair Trade Practices: Twisting crosses to a DIFFERENT insurer via misrepresentation; Churning stays within the SAME insurer for commissions; NEVER advertise State Guaranty Associations.',
      ],
      practiceItemIds: [...byTopic('1.2').slice(0, 2), ...byTopic('1.3').slice(0, 2), ...byTopic('1.5').slice(0, 2)],
    },
    {
      id: 'ins-pb-02',
      unitId: INSURANCE_UNITS[1].id,
      title: 'Mastering Conditional Receipts, Automatic Extended Term & 31-Day Group Conversion',
      misconception: 'Treating a life Conditional Receipt as unconditional binding coverage, selecting Reduced Paid-Up as default nonforfeiture, or converting group life into individual term.',
      remediationSteps: [
        'Verify receipt mechanics: Conditional Receipt pays retroactively ONLY IF the applicant was insurable on app/exam date; unpaid deliveries require Statement of Good Health.',
        'Distinguish Nonforfeiture defaults: Extended Term is the AUTOMATIC default (keeps full original face amount temporarily), while Reduced Paid-Up buys smaller permanent lifetime coverage.',
        'Recall Group Life Conversion: employees have 31 days after termination to convert to Individual PERMANENT insurance without proof of insurability (covered during all 31 days).',
      ],
      practiceItemIds: [...byTopic('2.1').slice(0, 2), ...byTopic('2.3').slice(0, 2), ...byTopic('2.4').slice(0, 2)],
    },
    {
      id: 'ins-pb-03',
      unitId: INSURANCE_UNITS[1].id,
      title: 'Zero-Error Annuity Exclusion Ratio, IRC §1035 Direction & MEC 7-Pay Tax Traps',
      misconception: 'Thinking MECs lose their tax-free death benefit, applying FIFO to annuity withdrawals, or advising a tax-free 1035 swap from an annuity into life insurance.',
      remediationSteps: [
        'Compute Exclusion Ratio cleanly: Investment ÷ Expected Return = tax-free return-of-basis share of annuitized payouts (pre-annuitization withdrawals are LIFO + 10% < 59½).',
        'Enforce one-way IRC §1035 flow: Life->Life, Life->Annuity, Annuity->Annuity, either->LTC are tax-free; Annuity->Life is ALWAYS taxable.',
        'Remember MEC consequences: fails 7-Pay Test -> permanent MEC -> IRC §101 death benefit stays TAX-FREE, while lifetime loans/withdrawals turn LIFO + 10% under 59½.',
      ],
      practiceItemIds: [...byTopic('2.5').slice(0, 6)],
    },
    {
      id: 'ins-pb-04',
      unitId: INSURANCE_UNITS[2].id,
      title: 'Drilling Health Cost-Sharing Math, 7/10/31 Grace Periods & Disability Tax Rules',
      misconception: 'Multiplying coinsurance before subtracting the deductible, applying 31-day grace to monthly health plans, or assuming employer-paid disability benefits are tax-free.',
      remediationSteps: [
        'Apply health cost-sharing in order: Deductible first -> (Remaining Bill × Insured Coinsurance %) -> cap total at Out-of-Pocket Maximum.',
        'Memorize NAIC health grace periods by mode: 7 days Weekly, 10 days Monthly, 31 days Quarterly/Semiannual/Annual.',
        'Use the DI "Tax-Now or Tax-Later" test: Individual after-tax premium -> tax-free benefits (§104); Employer/pre-tax premium -> taxable benefits (§105).',
      ],
      practiceItemIds: [...byTopic('3.1').slice(0, 2), ...byTopic('3.2').slice(0, 2), ...byTopic('3.5').slice(0, 2)],
    },
    {
      id: 'ins-pb-05',
      unitId: INSURANCE_UNITS[2].id,
      title: 'Pinning Medicare Part B/D Late Penalties, Medigap Conflicts & COBRA 18/29/36 Math',
      misconception: 'Prorating Part B penalties for partial years, selling Medigap alongside Medicare Advantage, or forgetting COBRA’s 150% disability-extension cap.',
      remediationSteps: [
        'Calculate Medicare penalties accurately: Part B = +10% for each FULL 12-month period delayed (permanent); Part D = +1% × national base premium per month delayed (>63d gap).',
        'Enforce Medigap compliance: Medigap Plans A–N pair ONLY with Original Medicare A/B (6-month guaranteed-issue OEP upon Part B enrollment)—never sell to Part C enrollees.',
        'Audit COBRA rules (>=20 staff): 18 mos term/hours (102%), 29 mos SSA disability (150% in mos 19–29), 36 mos dependent events, zero COBRA for gross misconduct.',
      ],
      practiceItemIds: [...byTopic('3.4').slice(0, 3), ...byTopic('3.5').slice(0, 3)],
    },
    {
      id: 'ins-pb-06',
      unitId: INSURANCE_UNITS[3].id,
      title: 'Zero-Error P&C Coinsurance, HO-3 Defaults, Auto Split Limits & Claims-Made CGL',
      misconception: 'Subtracting deductibles before coinsurance, classifying deer strikes as Collision, or ignoring the Retroactive Date on Claims-Made CGL.',
      remediationSteps: [
        'Execute Coinsurance strictly: (Did ÷ (Value × Req%)) × Loss − Deductible, capping the ratio at 1.0 and final payout at the policy limit.',
        'Recall HO-3 defaults (B=10%, C=50%, D=20% of Cov A) and PAP rules (100/300/50 caps per person BI / per accident BI / per accident PD; deer strike = Other-Than-Collision).',
        'Verify Claims-Made CGL requires BOTH injury >= Retroactive Date AND claim reported during active term/ERP Tail; verify NFIP Flood 30-day wait and $250k/$100k residential caps.',
      ],
      practiceItemIds: [...byTopic('4.1').slice(0, 2), ...byTopic('4.2').slice(0, 2), ...byTopic('4.3').slice(0, 1), ...byTopic('4.4').slice(0, 1)],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'ins-ws-01-compliance-agency-audit',
      title: 'Workshop 1: Producer Agency Authority, Fiduciary Trust & Unfair Trade Practices Audit',
      chapterId: 'ins-ch-01',
      unitId: INSURANCE_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'During a state Department of Insurance market-conduct review of a multi-line agency, investigators uncover four issues: (1) A newly terminated agent retained blank insurer binder forms and bound a $300,000 homeowners risk for an innocent buyer; (2) An active producer deposited $14,500 in client cash premiums into the agency’s general rent checking account for five days before remitting to the carrier; (3) A senior producer persuaded a retiree to drop an ABC Life Whole Life contract and buy an XYZ Life contract by falsely claiming ABC Life was insolvent and reassuring the buyer that "the State Guaranty Association backs XYZ 100%"; and (4) An underwriter raised an applicant’s auto rate based on a credit-based insurance score without sending any bureau notice. Draft a compliance remediation memorandum.',
      stimulus: 'Terminated agent binding with carrier forms | $14,500 premiums in rent checking | False insolvency claim + switch ABC->XYZ + guaranty fund pitch | Credit-score rate increase with no notice.',
      taskParts: [
        'Determine whether the carrier is legally bound by the terminated agent’s homeowners binder under the Law of Agency (distinguishing Express, Implied, and Apparent authority).',
        'Identify the exact fiduciary violation involving the $14,500 premium deposit and specify compliant trust-account handling.',
        'Name all three NAIC Unfair Trade Practices / statutory violations in the ABC->XYZ life replacement pitch and identify the federal law violated by the auto underwriter.',
      ],
      planningFrame: [
        { step: '1. Apparent Authority', guidance: 'Carrier failed to retrieve official binder forms -> innocent buyer reasonably relied on them -> Carrier IS BOUND under Apparent Authority!' },
        { step: '2. Fiduciary Commingling', guidance: 'Mixing $14,500 client premiums with agency operating/rent funds is illegal Commingling! Client premiums must go promptly into a dedicated Premium Trust Account.' },
        { step: '3. UTP & FCRA Audit', guidance: 'False insolvency = Defamation; misleading switch ABC->XYZ = Twisting (different carrier!); citing Guaranty Fund in sales = Illegal Guaranty Association Advertising; undisclosed credit-score rate hike = FCRA Adverse Action violation!' },
      ],
      sampleOutline: [
        'Apparent Authority Binding: Although the terminated agent’s Express and Implied authority ended at termination, the carrier’s negligence in failing to recover official blank binder forms created Apparent Authority, legally binding the insurer to the innocent homeowner’s binder.',
        'Fiduciary Trust Remediation: Placing $14,500 of client premiums into the agency’s rent checking account constitutes illegal Commingling (and risks felony conversion under 18 U.S.C. §1033 if misappropriated). Immediately institute a segregated Premium Trust Account with same-day deposit controls.',
        'Unfair Trade Practices & Federal FCRA: The producer committed three distinct violations—Defamation (maliciously falsely alleging ABC Life’s insolvency), Twisting (inducing an external replacement across insurers via misrepresentation), and illegal advertising of State Guaranty Association protection. Separately, the auto underwriter violated the federal Fair Credit Reporting Act (FCRA) by taking adverse underwriting action from a consumer credit report without issuing a mandatory Adverse Action Notice.',
      ],
      commonPitfalls: [
        'Labeling the ABC->XYZ external replacement as Churning instead of Twisting (Churning is internal within the same carrier).',
        'Claiming the carrier can void the innocent homeowner’s binder simply because the producer’s written Express contract had already ended.',
      ],
      successCriteria: [
        'Apparent Authority liability of the carrier is clearly established.',
        'Commingling and segregated Premium Trust Account rules are stated accurately.',
        'Defamation, Twisting, prohibited Guaranty Association advertising, and FCRA Adverse Action Notice are all identified.',
      ],
    },
    {
      id: 'ins-ws-02-life-annuity-tax-design',
      title: 'Workshop 2: Life Policy Replacement, Buy-Sell Structuring, Annuity Exclusion Ratio & 1035/MEC Review',
      chapterId: 'ins-ch-02',
      unitId: INSURANCE_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'Three business partners (ages 44, 47, and 51) seek life and retirement structuring advice: (1) They want to compare policy counts and tax treatment between Cross-Purchase vs. Entity Purchase Buy-Sell agreements and Key Person coverage; (2) One partner wants to dump $180,000 into a Single-Premium Whole Life policy and take tax-free policy loans at age 54; and (3) Another partner owns a nonqualified Deferred Annuity ($120,000 after-tax basis, $190,000 value) and asks whether to execute a tax-free IRC §1035 exchange into a Universal Life policy OR annuitize into a Life-Only payout with a $300,000 expected return paying $1,250/month. Draft a producer suitability and tax-rule analysis.',
      stimulus: '3 business partners (Cross vs. Entity Buy-Sell + Key Person) | $180k Single-Premium Whole Life loan at age 54 | Nonqualified Annuity ($120k basis / $190k value) -> 1035 into UL vs. annuitize ($300k expected return, $1,250/mo).',
      taskParts: [
        'Calculate exact policy counts for 3 partners under Cross-Purchase vs. Entity Purchase Buy-Sell and state Key Person premium deductibility and IRC §101 death benefit taxation.',
        'Explain the TAMRA 7-Pay Test / MEC tax impact on the Single-Premium Whole Life loan at age 54 (including death benefit vs. loan treatment).',
        'Evaluate the proposed Annuity -> Universal Life 1035 exchange AND calculate the exact Exclusion Ratio, monthly tax-free basis recovery, and monthly taxable income if annuitized.',
      ],
      planningFrame: [
        { step: '1. Business Life', guidance: '3 partners -> Cross-Purchase needs 3 × (3 − 1) = 6 policies; Entity Purchase needs 3 policies. Key Person premiums are NOT tax-deductible, death benefit is generally IRC §101 tax-free.' },
        { step: '2. MEC 7-Pay Trap', guidance: 'Single-Premium Whole Life fails the 7-Pay Test -> permanent MEC! Death benefit stays tax-free under IRC §101, yet the age-54 policy loan is taxed LIFO (gain first as ordinary income) PLUS a 10% early penalty (<59½)!' },
        { step: '3. 1035 & Exclusion', guidance: 'Annuity -> Life is DISALLOWED under IRC §1035 (triggers tax on $70k gain!). If annuitized: Exclusion Ratio = $120,000 ÷ $300,000 = 40% -> $1,250 × 40% = $500/mo tax-free, $750/mo taxable ordinary income!' },
      ],
      sampleOutline: [
        'Business Succession & Key Person: For 3 equal partners, a Cross-Purchase Buy-Sell requires 3 × (3 − 1) = 6 policies (each partner owns policies on the other two), whereas an Entity Purchase agreement requires only 3 policies owned by the business. Key Person life premiums are nondeductible business expenses, while properly structured death proceeds remain federal income-tax-free under IRC §101.',
        'MEC 7-Pay Warning: Funding a Single-Premium Whole Life contract violates the TAMRA 7-Pay Test, permanently classifying the policy as a Modified Endowment Contract (MEC). While the death benefit stays tax-free under IRC §101, taking a policy loan at age 54 triggers LIFO ordinary income taxation on accumulated gain PLUS a 10% IRS penalty for distributions prior to age 59½.',
        'IRC §1035 & Annuity Exclusion Ratio: Advise strictly against swapping the Deferred Annuity into Universal Life because IRC §1035 does NOT allow tax-free Annuity-to-Life exchanges (the $70,000 gain would be immediately taxable). If annuitized instead, the Exclusion Ratio is $120,000 ÷ $300,000 = 40%, making $500 of each $1,250 monthly check tax-free return of basis and $750 taxable ordinary income until full $120,000 basis recovery.',
      ],
      commonPitfalls: [
        'Claiming MEC status makes the life insurance death benefit taxable (only lifetime loans/withdrawals turn LIFO + 10%).',
        'Assuming IRC §1035 permits bidirectional swaps between life insurance and annuities.',
      ],
      successCriteria: [
        '6 vs. 3 Buy-Sell policy counts and Key Person nondeductible/tax-free rules are exact.',
        'Permanent MEC status, LIFO loan taxation, 10% under-59½ penalty, and preserved IRC §101 death benefit are exact.',
        'Disallowed Annuity->Life 1035 exchange and 40% Exclusion Ratio ($500 tax-free / $750 taxable) are verified.',
      ],
    },
    {
      id: 'ins-ws-03-health-medicare-cobra-audit',
      title: 'Workshop 3: Major Medical Cost-Sharing, Medicare Late Penalties & COBRA Continuation Analysis',
      chapterId: 'ins-ch-03',
      unitId: INSURANCE_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A benefits counselor assists a household navigating three separate health insurance situations: (1) A 58-year-old covered under a PPO ($2,000 deductible, 70/30 coinsurance, $8,000 OOP max) receives a $20,000 covered in-network surgery bill; (2) A 68-year-old spouse who retired at 65 without creditable coverage delayed enrolling in Medicare Part B for 28 months and Part D for 24 months (national base premium $36.78) and now asks whether to buy BOTH a Medicare Advantage (Part C) HMO and Medigap Plan G; and (3) An adult child laid off from a 45-employee firm (full group premium $800/month: $600 employer / $200 employee) wants to know exact federal COBRA duration and maximum monthly rate—plus what changes if SSA certifies disability within 60 days. Prepare a complete calculations and compliance brief.',
      stimulus: 'PPO: $20k bill, $2k ded, 70/30, $8k OOP max | Medicare: 28 mo late Part B, 24 mo late Part D ($36.78 base), wants Part C + Medigap G | COBRA: 45-employee firm, $800 full rate, layoff vs. SSA disability.',
      taskParts: [
        'Calculate exact insured out-of-pocket cost and insurer payment on the $20,000 PPO surgery bill (showing deductible, 30% coinsurance, and OOP max check).',
        'Compute exact permanent Medicare Part B percentage penalty (28 months late) and Part D monthly dollar penalty (24 months late on $36.78 base), and resolve the Part C + Medigap G conflict.',
        'State exact federal COBRA eligibility (>=20 staff), election window (60 days), standard 18-month maximum rate (102%), and 29-month SSA disability extension maximum rate (150% in months 19–29).',
      ],
      planningFrame: [
        { step: '1. PPO Math', guidance: 'Deductible $2,000 first -> remaining $18,000 × 30% insured coinsurance = $5,400 -> Total Insured OOP = $2,000 + $5,400 = $7,400 (< $8,000 max); Insurer pays $12,600!' },
        { step: '2. Medicare Audit', guidance: 'Part B: 28 months = 2 FULL 12-month periods -> +20% permanent surcharge! Part D: 24 × 1% × $36.78 = $8.827 -> rounds to $8.80/month permanent! Medigap Plan G CANNOT be sold alongside Part C Advantage!' },
        { step: '3. COBRA Math', guidance: '45 staff >= 20 -> COBRA applies; 60 days to elect. Layoff = 18 mos at max 102% × $800 = $816/mo! SSA disability within 60d -> extends +11 mos to 29 mos total at max 150% × $800 = $1,200/mo during mos 19–29!' },
      ],
      sampleOutline: [
        'PPO Cost-Sharing Breakdown: Apply the $2,000 deductible first, leaving $18,000 subject to 70/30 coinsurance. The insured pays 30% × $18,000 = $5,400, making total insured out-of-pocket cost $2,000 + $5,400 = $7,400 (below the $8,000 annual OOP maximum), while the insurer pays $12,600.',
        'Medicare Penalties & Medigap Rule: Because Part B assesses +10% per FULL 12-month period without creditable coverage, 28 months triggers a permanent +20% Part B penalty (2 full years). Part D assesses 1% per month × the $36.78 base beneficiary premium = 24% × $36.78 = $8.83, rounded to the nearest dime = $8.80/month for life. Explain strictly that federal law prohibits selling Medigap Plan G to anyone enrolled in Medicare Advantage (Part C)—the spouse must choose EITHER Original Medicare + Medigap + Part D OR a Part C Advantage plan.',
        'COBRA Continuation Math: Because the employer has 45 employees (>=20 threshold), federal COBRA applies with a 60-day election window. Layoff triggers 18 months at up to 102% of the FULL $800 group premium = $816/month. If SSA certifies disability within the first 60 days of COBRA, coverage extends 11 months to 29 months total, and the plan may charge up to 150% × $800 = $1,200/month during months 19–29.',
      ],
      commonPitfalls: [
        'Charging 23.3% or 30% on a 28-month Part B delay instead of counting strictly 2 FULL 12-month periods (20%).',
        'Calculating 102% COBRA on the employee’s $200 payroll share instead of the full $800 combined employer + employee premium.',
      ],
      successCriteria: [
        'PPO insured OOP ($7,400) and insurer share ($12,600) are exact.',
        'Part B (+20%), Part D ($8.80/mo), and Part C vs. Medigap anti-duplication rule are verified.',
        'COBRA 18-mo ($816/mo) and 29-mo disability extension ($1,200/mo in mos 19–29) are verified.',
      ],
    },
    {
      id: 'ins-ws-04-pc-coinsurance-auto-commercial',
      title: 'Workshop 4: Property Coinsurance, HO-3 Limits, Auto Split-Limit Crash & Claims-Made CGL Claim',
      chapterId: 'ins-ch-04',
      unitId: INSURANCE_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A P&C producer reviews four live personal and commercial claims for a client family that also owns a small retail store: (1) Their commercial building worth $500,000 carries $300,000 of property coverage with an 80% coinsurance clause and $2,500 deductible when a fire causes $80,000 in damage; (2) Their HO-3 home carries $400,000 Coverage A and suffers a detached-garage fire plus basement river flooding (no flood policy); (3) Their teen driver carrying 100/300/50 Personal Auto limits causes a crash injuring 3 strangers ($120,000, $80,000, $60,000), totaling a $65,000 SUV, and later hits a deer in a separate incident ($4,750 damage, $250 OTC deductible); and (4) Their store’s Claims-Made CGL policy (Retroactive Date Jan 1, 2024; term Jan 1, 2025–Jan 1, 2026) receives a June 2025 lawsuit over a November 2023 customer fall. Calculate every payout and explain every coverage determination.',
      stimulus: 'Building $500k val, $300k carried, 80% coins, $80k loss, $2.5k ded | HO-3 $400k Cov A + river flood | PAP 100/300/50: BI $120k/$80k/$60k + PD $65k; separate deer hit $4,750 ($250 ded) | Claims-Made CGL Retro 1/1/2024, Nov 2023 injury.',
      taskParts: [
        'Calculate the exact commercial building coinsurance payout showing Required Coverage, Did/Should fraction, and deductible subtraction.',
        'State the HO-3 default Coverage B, C, and D limits for $400,000 Coverage A and explain why basement river flooding is excluded (citing NFIP waiting period and residential limits).',
        'Allocate exact PAP 100/300/50 Liability payouts for all 3 injured parties and the $65,000 SUV (plus out-of-pocket excess), calculate the deer-strike payout under Part D, and determine CGL Claims-Made coverage for the November 2023 injury.',
      ],
      planningFrame: [
        { step: '1. Coinsurance', guidance: 'Should = 80% × $500,000 = $400,000; Did/Should = $300k/$400k = 0.75 -> 0.75 × $80,000 = $60,000 − $2,500 deductible = $57,500 paid!' },
        { step: '2. HO-3 & Flood', guidance: 'Cov A $400k -> Cov B Other Structures = $40k (10%), Cov C Contents = $200k (50%), Cov D Loss of Use = $80k (20%). River flood EXCLUDED under HO-3 -> needs NFIP (30-day wait, max $250k bldg / $100k contents).' },
        { step: '3. Auto & CGL', guidance: 'PAP 100/300/50: BI pays $100k (capped!) + $80k + $60k = $240k (under $300k cap); PD pays $50k (capped!) -> Total $290k paid, insured owes $35k excess ($20k BI + $15k PD)! Deer = OTC -> $4,750 − $250 = $4,500! Claims-Made CGL: Nov 2023 is BEFORE Jan 1, 2024 Retroactive Date -> EXCLUDED!' },
      ],
      sampleOutline: [
        'Commercial Coinsurance Math: Required insurance = 80% × $500,000 = $400,000. Carrying $300,000 creates a 300k/400k = 75% coinsurance ratio: (0.75 × $80,000) − $2,500 deductible = $60,000 − $2,500 = $57,500 paid by the insurer.',
        'HO-3 Limits & Flood Exclusion: On $400,000 Coverage A, HO-3 defaults provide $40,000 Coverage B (detached garage, 10%), $200,000 Coverage C (personal property, 50%), and $80,000 Coverage D (Loss of Use, 20%). Basement river flooding is strictly excluded by HO-3 and requires a separate NFIP Flood policy (30-day standard waiting period; maximum $250,000 residential building / $100,000 contents).',
        'PAP Split-Limit & Claims-Made CGL: Under 100/300/50 split limits, Part A caps the first injured victim at $100,000 (paying $100k + $80k + $60k = $240,000 total BI within the $300k per-accident cap) and caps the SUV at $50,000 PD—totaling $290,000 paid (leaving $20,000 BI + $15,000 PD = $35,000 unpaid excess for the insured or an Umbrella!). Hitting a deer is Other-Than-Collision (Comprehensive), paying $4,750 − $250 = $4,500. Finally, the Claims-Made CGL policy DENIES the June 2025 suit because the November 2023 fall occurred prior to the Jan 1, 2024 Retroactive Date.',
      ],
      commonPitfalls: [
        'Subtracting the $2,500 deductible from $80,000 BEFORE multiplying by 0.75 in the coinsurance calculation.',
        'Covering the November 2023 injury under Claims-Made CGL solely because it was sued during the 2025 policy period.',
      ],
      successCriteria: [
        'Coinsurance payout of $57,500 is calculated with exact Did/Should − Deductible sequence.',
        'HO-3 limits ($40k/$200k/$80k) and NFIP flood exclusion/caps/30-day wait are exact.',
        'PAP payout ($240k BI + $50k PD = $290k; $35k excess), deer OTC payout ($4,500), and Claims-Made Retroactive Date denial are verified.',
      ],
    },
  ];

  const flashcards = [
    { id: 'ins-fc-01', unitId: INSURANCE_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'What do the five letters of STARR stand for in insurance risk management?', back: 'STARR stands for Sharing (pooling risk), Transfer (buying insurance), Avoidance (eliminating exposure), Retention (deductibles/self-insurance), and Reduction (sprinklers/loss control).' },
    { id: 'ins-fc-02', unitId: INSURANCE_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How does Insurable Interest timing differ between Life insurance and Property & Casualty?', back: 'In Life insurance, insurable interest must exist strictly at application/policy inception (not at death); in Property & Casualty insurance, it must exist at the time of loss.' },
    { id: 'ins-fc-03', unitId: INSURANCE_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Distinguish Domestic, Foreign, and Alien insurers in U.S. state regulation.', back: 'A Domestic insurer is chartered in the home state; a Foreign insurer is chartered in another U.S. state; an Alien insurer is chartered in a country outside the United States.' },
    { id: 'ins-fc-04', unitId: INSURANCE_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare Express, Implied, and Apparent Authority under the Law of Agency.', back: 'Express authority is written in the agency contract; Implied authority covers unwritten necessary duties; Apparent authority arises when insurer conduct leads third parties to reasonably believe the agent can bind.' },
    { id: 'ins-fc-05', unitId: INSURANCE_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How do Twisting, Churning, and Rebating differ under NAIC Unfair Trade Practices?', back: 'Twisting uses misrepresentation to replace a policy across different insurers; Churning replaces coverage within the same insurer for commissions; Rebating offers off-policy cash/gifts to induce sales.' },
    { id: 'ins-fc-06', unitId: INSURANCE_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How does a life Conditional Receipt differ from an unconditional Binding Receipt?', back: 'A Conditional Receipt provides retroactive coverage to the application or exam date solely if the applicant was insurable under underwriting rules; a Binding Receipt covers immediately until declined.' },
    { id: 'ins-fc-07', unitId: INSURANCE_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare Universal Life Death Benefit Option A versus Option B.', back: 'Universal Life Option A pays a level face amount (net amount at risk shrinks as cash value grows), whereas Option B pays an increasing death benefit equal to the Face Amount plus Cash Value.' },
    { id: 'ins-fc-08', unitId: INSURANCE_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'List all three permanent life Nonforfeiture Options and identify the automatic default.', back: 'The three Nonforfeiture Options are Cash Surrender, Reduced Paid-Up (smaller permanent coverage for life), and Extended Term—the automatic default preserving the full original face amount temporarily.' },
    { id: 'ins-fc-09', unitId: INSURANCE_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the Group Life Conversion rule and the Per Stirpes vs. Per Capita distinction.', back: 'Group Life allows 31 days after job termination to convert to an individual permanent policy without medical exam; Per Stirpes passes a deceased beneficiary’s share to their heirs, while Per Capita splits among survivors.' },
    { id: 'ins-fc-10', unitId: INSURANCE_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the Annuity Exclusion Ratio formula, IRC §1035 prohibition, and MEC tax impact.', back: 'Exclusion Ratio = Investment ÷ Expected Return; IRC §1035 bars Annuity-to-Life tax-free exchanges; failing the 7-Pay Test creates a permanent MEC whose death benefit stays tax-free while loans/withdrawals turn LIFO + 10% under 59½.' },
    { id: 'ins-fc-11', unitId: INSURANCE_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the NAIC Uniform Health Grace Periods and core claim-handling timelines.', back: 'Health Grace Periods are 7 days (weekly), 10 days (monthly), and 31 days (all other modes); Notice of Claim = 20 days, Claim Forms = 15 days, Proof of Loss = 90 days, Legal Actions = 60 days to 3 years.' },
    { id: 'ins-fc-12', unitId: INSURANCE_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare HMO, PPO, POS, HSA, and the four ACA Metal Tier actuarial values.', back: 'HMOs use PCP gatekeepers and capitation; PPOs allow open networks; POS blends both; HSAs require HDHPs and roll over forever; ACA Metal Tiers average Bronze 60%, Silver 70%, Gold 80%, and Platinum 90%.' },
    { id: 'ins-fc-13', unitId: INSURANCE_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the SSDI waiting period and the two triggers for Tax-Qualified Long-Term Care.', back: 'SSDI requires a 5-full-month waiting period and disability expected to last >=12 months or end in death; Tax-Qualified LTC triggers on inability to perform 2 of 6 ADLs (>=90 days) OR severe cognitive impairment.' },
    { id: 'ins-fc-14', unitId: INSURANCE_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State Medicare Part B and Part D late enrollment penalties and the Medigap overlap ban.', back: 'Part B adds +10% permanently per full 12-month period delayed without creditable coverage; Part D adds +1% of the national base premium per month delayed (>63-day gap); Medigap cannot be sold with Part C.' },
    { id: 'ins-fc-15', unitId: INSURANCE_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize COBRA durations/rates and Disability Income taxability under IRC §104–§106.', back: 'COBRA (>=20 staff) lasts 18 mos (term/hours, 102%), 29 mos (SSA disability, 150% mos 19–29), or 36 mos (dependent events); after-tax DI premiums yield tax-free benefits, while employer/pre-tax premiums yield taxable benefits.' },
    { id: 'ins-fc-16', unitId: INSURANCE_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the P&C Coinsurance Formula, ACV formula, and Pro Rata Other Insurance formula.', back: 'Coinsurance = min(Limit, min(1, Carried ÷ (Value × Req%)) × Loss − Deductible); Actual Cash Value = Replacement Cost minus Depreciation; Pro Rata Share = (Insurer Limit ÷ Total Limits) × Loss.' },
    { id: 'ins-fc-17', unitId: INSURANCE_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare HO-2 through HO-8 and state HO-3 default Coverage B, C, and D percentages.', back: 'HO-2 Broad, HO-3 Open Dwelling/Named Contents (defaults: Cov B 10%, Cov C 50%, Cov D 20% of Cov A), HO-4 Renters, HO-5 Open Both, HO-6 Condo, HO-8 Historic ACV.' },
    { id: 'ins-fc-18', unitId: INSURANCE_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain PAP 100/300/50 Split Limits, Deer Strikes, Defense Costs, and Policy Territory.', back: '100/300/50 caps BI at $100k/person and $300k/accident plus $50k PD/accident; defense costs pay outside limits; striking a deer is Other-Than-Collision; PAP territory covers U.S., PR, and Canada—never Mexico.' },
    { id: 'ins-fc-19', unitId: INSURANCE_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Distinguish CGL Occurrence vs. Claims-Made triggers and BOP eligibility.', back: 'Occurrence CGL covers injuries occurring during the policy period regardless of claim date; Claims-Made requires injury >= Retroactive Date AND claim reported during term or ERP Tail; BOP covers small lower-hazard firms.' },
    { id: 'ins-fc-20', unitId: INSURANCE_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize Workers’ Comp Exclusive Remedy, Umbrella SIR, and NFIP Flood limits/waiting period.', back: 'Workers’ Comp Part 1 pays uncapped no-fault statutory benefits barring employee tort suits; Umbrella SIR is the insured’s deductible on drop-down claims; NFIP enforces a 30-day wait and caps Res at $250k/$100k and Comm at $500k/$500k.' },
  ];

  const memoryAids = [
    {
      id: 'ins-aid-01',
      unitId: INSURANCE_UNITS[0].id,
      title: 'D1 Memory Anchor: "STARR · Life=App / P&C=Loss · Express-Implied-Apparent · Twist Out / Churn In"',
      content: 'STARR = Sharing, Transfer, Avoidance, Retention, Reduction. Moral = Lying, Morale = Lazy. Adhesion -> ambiguities favor insured. Domestic (here), Foreign (other U.S. state), Alien (abroad). Twisting = different carrier; Churning = same carrier; NEVER advertise Guaranty Funds.',
    },
    {
      id: 'ins-aid-02',
      unitId: INSURANCE_UNITS[1].id,
      title: 'D2 Memory Anchor: "2-Yr Incontest/Suicide · Extended Auto · 31d Perm · 1035 No A->L · MEC DB Tax-Free"',
      content: 'Conditional Receipt = insurable-on-date. Extended Term = Auto Nonforfeiture default (same face); Reduced Paid-Up = lifetime. Group Conversion = 31 days to Individual Permanent. Exclusion Ratio = Basis/Expected Return. 1035: Life->Annuity OK, Annuity->Life TAXABLE. MEC: DB stays tax-free, loans LIFO +10% <59½.',
    },
    {
      id: 'ins-aid-03',
      unitId: INSURANCE_UNITS[2].id,
      title: 'D3 Memory Anchor: "7-10-31 Grace · 20-15-90-60-3 Claims · 60-70-80-90 ACA · B+10%/yr D+1%/mo · 18-29-36 COBRA"',
      content: 'Health Grace: 7d Wk / 10d Mo / 31d Other. OOP = min(Max, Ded + (Bill−Ded)×Coins%). SSDI = 5-mo wait; LTC = 2/6 ADLs or Cognitive. Medicare: A Hosp, B Med (+10%/full yr), C Adv (no Medigap!), D Rx (+1%/mo). COBRA >=20 staff: 18/29/36 mos @ 102%/150%.',
    },
    {
      id: 'ins-aid-04',
      unitId: INSURANCE_UNITS[3].id,
      title: 'D4 Memory Anchor: "Did/Should×Loss−Ded · HO-3 B10-C50-D20 · Deer=OTC · Retro+Tail · NFIP 30d 250/100"',
      content: 'Coinsurance = min(Limit, min(1, Did/Should)×Loss−Ded). ACV = RC − Dep. HO-3 = Open A/B + Named C (B=10%, C=50%, D=20%); HO-5 = Open Both. PAP: 100/300/50, Deer = OTC, NO Mexico. Claims-Made = >=Retro + Reported/Tail. WC Exclusive Remedy; Umbrella SIR = drop-down; NFIP 30d wait, Res $250k/$100k.',
    },
  ];

  const topicDiagnosticRoutes = INSURANCE_TOPICS.map((t) => {
    const unit = INSURANCE_UNITS.find((u) => u.id === t.unitId);
    return {
      topicId: t.id,
      topicLabel: t.label,
      unitId: t.unitId,
      chapterId: `ins-ch-0${unit.number}`,
      itemIds: byTopic(t.id),
      recommendedThreshold: 0.75,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const uIdx = Math.floor(idx / 2.5);
    const ch = chapters[Math.min(uIdx, chapters.length - 1)];
    const startSec = (idx % 2) * 2;
    const secSlice = ch.sections.slice(startSec, startSec + 3);
    const topicIds = INSURANCE_TOPICS.filter((t) => t.unitId === ch.unitId).slice(startSec, startSec + 3).map((t) => t.id);
    const targetItems = items.filter((it) => topicIds.includes(it.topicId)).slice(0, 15);
    return {
      id: `ins-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${ch.title.replace(/^Chapter \d+: /, '')} — Block ${(idx % 2) + 1}`,
      unitId: ch.unitId,
      chapterId: ch.id,
      estimatedMinutes: 30,
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Complete ${secSlice.map((s) => s.heading).join(' & ')} and score >= 75% on 15 targeted State Insurance Producer items.`,
    };
  });

  const spacedReviewPlans = INSURANCE_UNITS.map((u, idx) => ({
    id: `ins-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = INSURANCE_UNITS.map((u, idx) => ({
    id: `ins-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `ins-diag-0${idx + 1}-${['starr-contract-authority', 'life-policies-annuities', 'health-medicare-cobra', 'pc-coinsurance-ho3-auto'][idx]}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 'ins-ladder-foundation',
      title: 'Ladder 1: STARR Risk, Contract Essentials, Life Basics, Health Provisions & P&C Core (50 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 50).map((it) => it.id),
    },
    {
      id: 'ins-ladder-applied',
      title: 'Ladder 2: Agency Compliance, Nonforfeiture, Medicare/COBRA & Coinsurance/Split-Limit Math (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 'ins-ladder-mastery',
      title: 'Ladder 3: 1035/MEC Taxation, LTC/Medigap Audits, Claims-Made CGL, WC EMR & Umbrella SIR (45 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard' || it.difficulty === 'medium').slice(0, 45).map((it) => it.id),
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    for (const u of INSURANCE_UNITS) {
      const uItems = items.filter((it) => it.domainId === u.id);
      formItems.push(...uItems.slice(fIdx * 25, fIdx * 25 + 25));
    }
    return {
      id: `ins-form-${fIdx + 1}`,
      title: `State Insurance Producer Multi-Line Timed Form ${fIdx + 1} (100 Items · 120 Min)`,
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

module.exports = { buildInsuranceStudyLayers };
