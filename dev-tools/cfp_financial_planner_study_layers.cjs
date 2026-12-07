'use strict';

// Study Layers for CFP (Certified Financial Planner — Core Foundations)
// (`cfp-financial-planner-foundation-pilot`):
// 4 quickReference, 30 glossary, 6 playbooks, 4 unique unscored CFP planning workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { CFP_UNITS, CFP_TOPICS } = require('./cfp_financial_planner_blueprint.cjs');

function buildCfpStudyLayers({ items, chapters }) {
  const byTopic = (tid) => items.filter((it) => it.topicId === tid).map((it) => it.id);

  const quickReference = [
    {
      id: 'cfp-qr-01',
      unitId: CFP_UNITS[0].id,
      title: 'D1 Quick Reference: CFP Code of Ethics, 7-Step Process, Ratios (28%/36%/Emergency), Education & Consumer Law',
      formulas: [
        'Net Worth = FMV Assets - Liabilities · Emergency Fund = Liquid Cash / Monthly Nondiscretionary Expenses (3 mo dual; 6 mo single)',
        'Housing Ratio 1 (Front-End) = PITI / Gross Monthly Income <= 28% · Housing Ratio 2 (Back-End) = (PITI + All Debt) / Gross <= 36%',
        'Total Savings Rate = (Employee + Employer Contributions) / Gross Income · Consumer Debt Ratio = Non-Mortgage Debt / Net Income <= 15%-20%',
        'Education Real Rate = [(1 + r_inv) / (1 + i_tuition)] - 1 · FAFSA SAI Cap: Parent 529 = 5.64% vs. Student UTMA/UGMA = 20.0%',
        'AOTC = 100%(first $2k) + 25%(next $2k) = $2,500/student (40% refundable, 4 yrs) · LLC = 20% of $10k = $2,000/return (nonrefundable)',
      ],
      decisionRules: [
        'Fiduciary Duty (Loyalty + Care + Client Instructions) applies at ALL TIMES when giving Financial Advice; "Fee-Only" bars sales-related compensation by the CFP professional AND any Related Party.',
        'Execute the 7-Step Process in strict order: 1 Understand -> 2 Select Goals -> 3 Analyze Current & Alternatives -> 4 Develop -> 5 Present -> 6 Implement -> 7 Monitor (written scope required for Financial Planning).',
        'Separate consumer statutes cleanly: TILA = Credit cards ($50 max fraud); EFTA = Debit cards ($50 in 2d / $500 in 60d); Ch. 7 = Means Test liquidation (10-yr credit) vs. Ch. 13 = 3-5 yr repayment (keep home).',
      ],
      cautions: [
        'Never divide Housing Ratios 1 or 2 by Net Take-Home Pay (always GROSS income), and never double-dip the same $4,000 tuition bill for both AOTC and a tax-free 529 withdrawal.',
        'Disclosing a material conflict and obtaining informed consent NEVER excuses failing to manage the conflict in the client\'s best interest.',
      ],
    },
    {
      id: 'cfp-qr-02',
      unitId: CFP_UNITS[1].id,
      title: 'D2 Quick Reference: Risk/Life/MEC, Disability/LTC/HSA/COBRA, 80% Coinsurance, Form 1040, QBI & Charitable Caps',
      formulas: [
        'Capital Retention Life Need = Annual Income Gap / Safe Real Return · Section 79 Group Term Life Tax-Free Exclusion = $50,000',
        'Homeowners 80% Coinsurance: Required = 0.80 * Rebuild Cost (excl. land) · Payout = [(Carried / Required) * Loss] - Deductible',
        'Form 1040: Gross Income - Above-the-Line Adjustments = AGI - Max(Std, Itemized) - QBI = Taxable Income · Medical Floor = 7.5% AGI',
        'Section 199A QBI = 20% * min(QBI, Taxable Income before QBI & Net Cap Gains) · Rental $25k Active Allowance phases out $100k-$150k MAGI',
        'Public Charity AGI Caps: Cash = 60% AGI · Appreciated LTCG Property (> 1 yr, FMV) = 30% AGI (5-year carryforward; sell loss stock first)',
      ],
      decisionRules: [
        'Match DI taxability to premium funding: After-Tax employee premiums -> 100% tax-free benefits; Employer/Section 125 pre-tax premiums -> 100% taxable benefits.',
        'Apply the MEC 7-Pay rule: failing 7-Pay turns pre-death withdrawals and policy loans into LIFO ordinary income + 10% penalty before 59 1/2 (while death benefit stays income-tax-free).',
        'Use Marginal Tax Rate for incremental planning decisions, flag ISO exercise-and-hold as the classic AMT preference trigger, and remember engineering/architecture are exempt from Section 199A SSTB phase-out.',
      ],
      cautions: [
        'Never include land value in the Homeowners 80% Coinsurance rebuild calculation, and never assume a Personal Umbrella drops down to cover a missing underlying auto liability limit gap.',
        'Never buy a substantially identical security inside an IRA within 30 days of a taxable loss sale—doing so permanently destroys the disallowed wash-sale loss.',
      ],
    },
    {
      id: 'cfp-qr-03',
      unitId: CFP_UNITS[2].id,
      title: 'D3 Quick Reference: MPT/Sharpe/Treynor/Duration, Asset Location, Qualified Plans/Vesting, Pro-Rata/NUA & Social Security',
      formulas: [
        'Sharpe = (Rp - Rf) / SD (R^2 < 0.70) · Treynor = (Rp - Rf) / Beta & Alpha = Rp - [Rf + B(Rm - Rf)] (R^2 >= 0.70) · %dP = -ModDur * dY',
        'Exact Fisher Real Return = [(1 + r) / (1 + i)] - 1 · Tax-Equivalent Yield = Muni Yield / (1 - Marginal Rate)',
        'IRA Pro-Rata Non-Taxable % = Nondeductible Basis / Dec 31 Combined (Trad + Rollover + SEP + SIMPLE IRAs; 401(k) EXCLUDED!)',
        'Social Security Early Reduction: 5/9% first 36 mo (20%) + 5/12% beyond (30% at 60 mo) · Delayed Credits: +8%/yr past FRA to 70 (+24% FRA 67)',
        'Provisional Income = MAGI + Muni Interest + 50% SS (Single $25k/$34k; MFJ $32k/$44k -> 50%/85% taxable) · RMD = Prior Dec 31 / Divisor',
      ],
      decisionRules: [
        'Locate assets by tax efficiency: Ordinary-income bonds/REITs/TIPS -> Traditional IRA; Highest-growth equities -> Roth; Index ETFs & Munis -> Taxable.',
        'Enforce ERISA vesting & testing: DC = 3-yr cliff / 2-6 graded; DB = 5-yr cliff / 3-7 graded; Top-Heavy > 60% Key Employees; ADP = 2x (<2%), +2% (2-8%), 1.25x (>8%); Gov 457(b) = NO 10% early penalty.',
        'Preserve NUA by taking a lump-sum distribution (never rolling company stock into an IRA first): pay ordinary tax on basis now, LTCG on NUA at sale (no 3.8% NIIT), and use QCDs (>= age 70 1/2) to satisfy RMDs outside AGI.',
      ],
      cautions: [
        'Municipal bond interest IS added back into Social Security Provisional Income, and spousal benefits peak at 50% of PIA at FRA with ZERO delayed retirement credits.',
        'A Roth IRA conversion carries its own SEPARATE 5-year 10%-penalty recapture clock per conversion under age 59 1/2.',
      ],
    },
    {
      id: 'cfp-qr-04',
      unitId: CFP_UNITS[3].id,
      title: 'D4 Quick Reference: Property Titling, Incapacity Docs, Trusts (ILIT/QTIP/CRUT), Transfer Tax/DSUE & Buy-Sell/QDRO/SNT',
      formulas: [
        'Community Property Basis = 100% Double Step-Up at 1st death · Common-Law Spousal JTWROS = 50% Estate / 50% Step-Up · Non-Spouse = Consideration Rule',
        'Annual Gift Exclusion = $19k/donee ($38k married gift-splitting via Form 709) · Direct Tuition & Direct Medical = Unlimited Exclusion',
        'DSUE Portability (Form 706 due 9 mo) = Deceased Unused Exemption + Survivor Exemption (GSTT Exemption is NOT Portable!)',
        'Dual-Basis Loss Gift (FMV < Basis): Sale < FMV -> FMV Loss · Sale > Basis -> Basis Gain · Sale Between FMV & Basis -> $0 Gain/Loss!',
        'Buy-Sell Life Policies: Cross-Purchase = n*(n - 1) policies + Full Survivor Basis Step-Up · Entity-Purchase = n policies (No C-Corp Step-Up)',
      ],
      decisionRules: [
        'Separate Probate Avoidance (JTWROS, TBE, POD/TOD, Revocable Trust) from Estate Tax Removal (ILIT past 3-yr lookback, Bypass Trust, GRAT/QPRT outliving term).',
        'Match trusts to goals: QTIP = blended-family marital control (in survivor estate); Bypass = exemption capture (excluded); CRAT = fixed $/no additions vs. CRUT = % revalued/additions allowed (5%-50% payout, >= 10% charity remainder).',
        'Execute special circumstances cleanly: QDRO (ERISA 401k direct -> 0% early penalty, NEVER for IRAs); Post-2018 Alimony = 0 ded/0 tax; First-Party (d)(4)(A) SNT = Medicaid Payback vs. Third-Party SNT = No Payback.',
      ],
      cautions: [
        'Pour-Over Wills still pass unfunded assets through probate, and only a Last Will and Testament can nominate guardians for minor children.',
        'Rolling QDRO 401(k) funds into an alternate payee\'s personal IRA before taking a pre-59 1/2 distribution destroys the QDRO 10%-penalty exemption.',
      ],
    },
  ];

  const glossary = [
    { term: 'Fiduciary Duty at All Times', definition: 'CFP Board Standard requiring certificants to uphold Duties of Loyalty, Care, and Following Lawful Client Instructions whenever providing Financial Advice, not merely formal Financial Planning.', unitId: CFP_UNITS[0].id },
    { term: 'Fee-Only Related Party Rule', definition: 'CFP Board compensation standard barring a certificant from claiming "Fee-Only" if either the certificant or any Related Party receives sales-related compensation such as commissions or 12b-1 trails.', unitId: CFP_UNITS[0].id },
    { term: '7-Step Financial Planning Process', definition: 'Mandatory CFP Practice Standard sequence: (1) Understand Circumstances, (2) Identify/Select Goals, (3) Analyze Current & Alternatives, (4) Develop, (5) Present, (6) Implement, and (7) Monitor.', unitId: CFP_UNITS[0].id },
    { term: 'Housing Ratios 1 & 2 (28%/36%)', definition: 'Household solvency benchmarks limiting Front-End PITI to <= 28% of Gross Monthly Income and Back-End total debt service (PITI + recurring non-mortgage debt) to <= 36% of Gross Monthly Income.', unitId: CFP_UNITS[0].id },
    { term: 'FAFSA Student Aid Index (SAI)', definition: 'Federal financial aid assessment treating parent-owned 529 plans gently (max 5.64%) while assessing student-owned UTMA/UGMA custodial assets harshly at 20%.', unitId: CFP_UNITS[0].id },
    { term: 'AOTC vs. Lifetime Learning Credit', definition: 'Federal tuition credits: AOTC yields up to $2,500 per student (100% first $2k + 25% next $2k, 40% refundable, 4 undergrad years), whereas LLC yields 20% of $10k ($2,000 per return, nonrefundable, unlimited years).', unitId: CFP_UNITS[0].id },
    { term: 'TILA (Reg Z) vs. EFTA (Reg E)', definition: 'Consumer fraud liability statutes capping unauthorized credit card liability at $50 (TILA) versus debit card liability at $50 within 2 business days, $500 within 60 days, and unlimited thereafter (EFTA).', unitId: CFP_UNITS[0].id },
    { term: 'Chapter 7 vs. Chapter 13 Bankruptcy', definition: 'Insolvency elections: Chapter 7 liquidates non-exempt assets subject to the Means Test (10-yr credit report), while Chapter 13 uses a 3-to-5-year wage-earner repayment plan allowing debtors to retain homes (7-yr report).', unitId: CFP_UNITS[0].id },
    { term: 'Modified Endowment Contract (MEC)', definition: 'Cash-value life insurance policy that fails the TAMRA 7-Pay overfunding test, permanently subjecting lifetime withdrawals and policy loans to LIFO ordinary income taxation plus a 10% penalty before age 59 1/2.', unitId: CFP_UNITS[1].id },
    { term: 'Own-Occupation vs. Any-Occupation DI', definition: 'Disability definitions where Own-Occupation pays full benefits if unable to perform one\'s specific specialty even while working elsewhere, whereas Any-Occupation requires inability to work in any suitable occupation.', unitId: CFP_UNITS[1].id },
    { term: 'Activities of Daily Living (ADLs)', definition: 'Six core functional tasks (bathing, dressing, toileting, transferring, continence, eating); tax-qualified LTC benefits trigger upon inability to perform >= 2 of 6 ADLs for 90+ days or severe cognitive impairment.', unitId: CFP_UNITS[1].id },
    { term: 'Homeowners 80% Coinsurance Clause', definition: 'Property policy rule requiring dwelling coverage >= 80% of rebuild replacement cost (excluding land) to avoid a partial-loss penalty calculated as [(Carried / Required) * Loss] - Deductible.', unitId: CFP_UNITS[1].id },
    { term: 'Personal Umbrella SIR', definition: 'Self-Insured Retention deductible borne by an umbrella policyholder when a covered personal-injury claim (such as libel or slander) is excluded entirely by underlying auto or homeowners policies.', unitId: CFP_UNITS[1].id },
    { term: 'ISO AMT Preference Adjustment', definition: 'Alternative Minimum Tax add-back triggered by the bargain spread (FMV minus strike price) when an employee exercises Incentive Stock Options and holds the shares past year-end.', unitId: CFP_UNITS[1].id },
    { term: 'Section 199A QBI Deduction', definition: 'Pass-through business deduction equal to 20% of the lesser of Qualified Business Income or Taxable Income before QBI/net capital gains, phasing out for high-income SSTBs (with engineering and architecture exempt).', unitId: CFP_UNITS[1].id },
    { term: 'Charitable AGI Caps (60%/30%)', definition: 'Annual itemized deduction ceilings for public charity gifts: 60% of AGI for cash donations and 30% of AGI for appreciated long-term capital gain property donated at Fair Market Value, with 5-year carryforward.', unitId: CFP_UNITS[1].id },
    { term: 'R-Squared Performance Gate', definition: 'Coefficient of determination (correlation squared) dictating metric selection: use Sharpe Ratio (total volatility SD) when R^2 < 0.70, and Treynor Ratio or Jensen\'s Alpha (systematic Beta) when R^2 >= 0.70.', unitId: CFP_UNITS[2].id },
    { term: 'Tax-Aware Asset Location', definition: 'Placement of tax-inefficient ordinary-income assets (corporate bonds, REITs, TIPS) in Traditional IRAs, highest-growth equities in Roth accounts, and index ETFs plus municipal bonds in taxable brokerage accounts.', unitId: CFP_UNITS[2].id },
    { term: 'Duration Immunization', definition: 'Fixed-income matching strategy setting a bond portfolio\'s Macaulay Duration equal to the client\'s exact target time horizon so interest-rate price risk and reinvestment risk offset each other.', unitId: CFP_UNITS[2].id },
    { term: 'Top-Heavy & ADP/ACP Testing', definition: 'Qualified plan nondiscrimination rules triggering Top-Heavy mandates (> 60% Key Employee balances) and capping HCE 401(k) deferrals relative to NHCE averages (2x / +2% / 1.25x) unless Safe Harbor rules are met.', unitId: CFP_UNITS[2].id },
    { term: 'IRA Pro-Rata Aggregation Rule', definition: 'IRS rule aggregating all Traditional, Rollover, SEP, and SIMPLE IRAs on December 31 (excluding 401(k)s) so Roth conversions recover nondeductible basis proportionally across combined balances.', unitId: CFP_UNITS[2].id },
    { term: 'Net Unrealized Appreciation (NUA)', definition: 'Lump-sum qualified plan distribution strategy taxing employer stock cost basis as ordinary income today while taxing built-in NUA at preferential long-term capital gains rates upon sale (exempt from 3.8% NIIT).', unitId: CFP_UNITS[2].id },
    { term: 'Social Security Provisional Income', definition: 'Combined income formula (MAGI + Tax-Exempt Municipal Interest + 50% of Social Security) determining 50% or 85% benefit taxability across $25k/$34k (Single) and $32k/$44k (MFJ) non-indexed cliffs.', unitId: CFP_UNITS[2].id },
    { term: 'Qualified Charitable Distribution (QCD)', definition: 'Direct IRA-to-charity transfer available at age >= 70 1/2 (up to $108,000/yr) that counts toward Required Minimum Distributions while excluding the distribution from AGI and Social Security Provisional Income.', unitId: CFP_UNITS[2].id },
    { term: 'Community Property Double Step-Up', definition: 'IRC Section 1014(b)(6) tax rule stepping up BOTH the decedent\'s half and the surviving spouse\'s half of Community Property to 100% Fair Market Value at the first spouse\'s death.', unitId: CFP_UNITS[3].id },
    { term: 'ILIT 3-Year Lookback & Crummey Power', definition: 'Irrevocable Life Insurance Trust rules pulling an existing transferred policy back into the gross estate if death occurs within 3 years, and using temporary Crummey withdrawal notices to qualify premium gifts for the annual exclusion.', unitId: CFP_UNITS[3].id },
    { term: 'QTIP vs. Bypass (Credit Shelter) Trust', definition: 'Marital estate trusts where a QTIP pays all income to the spouse while preserving remainder for first-marriage children (included in survivor\'s estate), whereas a Bypass Trust locks in the first spouse\'s exemption (excluded from survivor\'s estate).', unitId: CFP_UNITS[3].id },
    { term: 'DSUE Portability vs. GSTT Exemption', definition: 'Estate election filed on a timely Form 706 (9 months) transferring a deceased spouse\'s unused federal estate exemption (DSUE) to the surviving spouse—while unused Generation-Skipping Transfer Tax exemption is strictly NOT portable.', unitId: CFP_UNITS[3].id },
    { term: 'Cross-Purchase vs. Entity-Purchase Buy-Sell', definition: 'Business succession structures where Cross-Purchase requires n*(n - 1) policies and gives surviving owners a full basis step-up, whereas Entity-Purchase uses n company-owned policies without increasing C-Corp survivors\' basis.', unitId: CFP_UNITS[3].id },
    { term: 'First-Party vs. Third-Party SNT', definition: 'Special Needs Trusts preserving SSI/Medicaid where a First-Party (d)(4)(A) trust uses the disabled beneficiary\'s own funds (< age 65) and requires Medicaid payback, while a Third-Party trust uses family funds with zero payback.', unitId: CFP_UNITS[3].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'cfp-pb-01',
      unitId: CFP_UNITS[0].id,
      title: 'Eliminating Fiduciary Scope Myths, 7-Step Sequence Swaps, Gross vs. Net Ratio Errors & Education Credit Double-Dipping',
      misconception: 'Restricting CFP Fiduciary Duty to written plans only, dividing Housing Ratios by Net Pay, assessing parent 529s at 20% on FAFSA, or applying TILA $50 flat credit card caps to delayed debit card fraud.',
      remediationSteps: [
        'Apply CFP Fiduciary Duty (Loyalty + Care + Client Instructions) to EVERY act of Financial Advice, ban "Fee-Only" whenever any Related Party takes commissions, and sequence all 7 planning steps strictly.',
        'Lock ratio denominators: Emergency Fund = Nondiscretionary Monthly Expenses; Housing 28%/36% and Savings Rate = GROSS Income; Consumer Debt = NET Income.',
        'Separate education rules (Parent 529 = 5.64% vs. Student UTMA = 20%; AOTC = $2,500/student vs. LLC = $2,000/return; zero double-dipping) and credit/debit fraud (TILA $50 vs. EFTA $50/$500/unlimited).',
      ],
      practiceItemIds: [...byTopic('1.1').slice(0, 2), ...byTopic('1.2').slice(0, 2), ...byTopic('1.3').slice(0, 2), ...byTopic('1.4').slice(0, 2), ...byTopic('1.5').slice(0, 2)],
    },
    {
      id: 'cfp-pb-02',
      unitId: CFP_UNITS[1].id,
      title: 'Fixing MEC Death-Benefit Myths, Disability Premium Tax Traps, 80% Coinsurance Math & Umbrella Gap Misconceptions',
      misconception: 'Claiming MEC status taxes life insurance death benefits, thinking employer-paid DI benefits are tax-free, including land in 80% coinsurance, or expecting an umbrella to drop down over an underlying auto limit gap.',
      remediationSteps: [
        'Separate MEC lifetime LIFO + 10% (< 59.5) taxation on loans/withdrawals from the still income-tax-free Section 101(a) death benefit, and deduct $50k on Section 79 group term life.',
        'Mirror disability taxes cleanly: Employee After-Tax premiums = 100% Tax-Free benefits; Employer/Pre-Tax Section 125 premiums = 100% Taxable ordinary benefits.',
        'Compute Homeowners 80% Coinsurance on structure rebuild cost ONLY (excluding land) and subtract the deductible AFTER scaling; verify Umbrella underlying minimums to prevent uninsured gaps.',
      ],
      practiceItemIds: [...byTopic('2.1').slice(0, 3), ...byTopic('2.2').slice(0, 3), ...byTopic('2.3').slice(0, 4)],
    },
    {
      id: 'cfp-pb-03',
      unitId: CFP_UNITS[1].id,
      title: 'Clearing Marginal vs. Effective Rate Confusion, ISO AMT Triggers, Wash-Sale Basis Errors & QBI/Charity Caps',
      misconception: 'Using Effective Rate for deduction savings, ignoring ISO exercise-and-hold AMT adjustments, donating depreciated stock directly to charity, or misclassifying engineers as Section 199A SSTBs.',
      remediationSteps: [
        'Use Marginal Tax Rate for every incremental deduction/Roth decision, keep Above-the-Line adjustments distinct from Itemized deductions (7.5% medical floor, $10k SALT cap), and flag ISO exercise-and-hold as AMT.',
        'Net Short-Term and Long-Term separately before cross-netting ($3,000 annual ordinary loss cap, indefinite carryforward), add disallowed +/- 30-day Wash-Sale losses to replacement basis, and exempt engineering/architecture from SSTB phase-out.',
        'Apply public charity AGI caps cleanly (60% Cash / 30% Appreciated LTCG Property, 5-yr carryforward) and always SELL depreciated stock first to harvest the capital loss before donating cash.',
      ],
      practiceItemIds: [...byTopic('2.4').slice(0, 5), ...byTopic('2.5').slice(0, 5)],
    },
    {
      id: 'cfp-pb-04',
      unitId: CFP_UNITS[2].id,
      title: 'Fixing Sharpe vs. Treynor R-Squared Errors, Asset Location Blunders & DC vs. DB Vesting/SEP/SIMPLE Swaps',
      misconception: 'Using Treynor/Alpha on low-R^2 concentrated portfolios, placing municipal bonds inside Traditional IRAs, confusing DC vs. DB vesting schedules, or applying 25% instead of 20% to sole-proprietor SEP limits.',
      remediationSteps: [
        'Gate portfolio ratios by R-Squared (R^2 < 0.70 -> Sharpe/SD; R^2 >= 0.70 -> Treynor/Alpha/Beta), match Macaulay Duration = Horizon for immunization, and place ordinary-income bonds/REITs in Traditional IRAs while keeping index ETFs/munis in taxable accounts.',
        'Lock ERISA vesting ceilings (DC = 3-yr cliff / 2-6 graded; DB = 5-yr cliff / 3-7 graded; employee deferrals & Safe Harbor always 100% vested) and Top-Heavy (> 60% Key Employees) / ADP limits.',
        'Distinguish small-business plans: SEP-IRA = 20% of net self-employment earnings (25% W-2); SIMPLE IRA = 25% penalty within first 2 years; Governmental 457(b) = 0% early-withdrawal penalty upon separation.',
      ],
      practiceItemIds: [...byTopic('3.1').slice(0, 3), ...byTopic('3.2').slice(0, 3), ...byTopic('3.3').slice(0, 4)],
    },
    {
      id: 'cfp-pb-05',
      unitId: CFP_UNITS[2].id,
      title: 'Eliminating Backdoor Roth Pro-Rata Oversights, NUA Rollover Mistakes & Social Security Provisional Income Traps',
      misconception: 'Ignoring SEP/Rollover IRAs during Backdoor Roth conversions, rolling employer stock into an IRA before attempting NUA, omitting municipal bond interest from Provisional Income, or giving spousal Social Security +8%/yr delayed credits.',
      remediationSteps: [
        'Aggregate Traditional + Rollover + SEP + SIMPLE IRAs on December 31 for Pro-Rata taxation (401(k)s excluded -> reverse-roll pre-tax IRAs into a 401(k) to clear), and keep NUA stock out of IRAs via a qualifying lump-sum distribution.',
        'Compute exact Social Security adjustments: 5/9% for first 36 months early (20%) + 5/12% beyond (30% at 60 mo); +8%/yr delayed credits up to age 70 for worker/survivor ONLY (never spousal 50% cap).',
        'Include tax-exempt municipal bond interest inside Provisional Income ($25k/$34k Single; $32k/$44k MFJ), and recommend QCDs (age >= 70 1/2) to satisfy RMDs cleanly outside AGI.',
      ],
      practiceItemIds: [...byTopic('3.4').slice(0, 5), ...byTopic('3.5').slice(0, 5)],
    },
    {
      id: 'cfp-pb-06',
      unitId: CFP_UNITS[3].id,
      title: 'Resolving Titling Step-Up Errors, Trust Estate Inclusion Swaps, GSTT Non-Portability & QDRO/SNT Integration Traps',
      misconception: 'Giving JTWROS a 100% double step-up, assuming Pour-Over Wills bypass probate, porting GSTT exemption via Form 706, rolling QDRO cash into an IRA before pre-59.5 withdrawal, or swapping First-Party and Third-Party SNT payback rules.',
      remediationSteps: [
        'Contrast Community Property (100% Double Step-Up) vs. Spousal JTWROS (50% Step-Up) vs. Non-Spousal JTWROS (Consideration-Furnished Rule), and remember Wills alone nominate minor guardians while Durable POAs operate during incapacity.',
        'Track Trust estate status strictly: Revocable & QTIP = IN estate; ILIT (past 3-yr rule), Bypass, and outlived GRAT/QPRT = OUT of estate; CRAT = fixed $/no additions vs. CRUT = % revalued/additions allowed.',
        'Separate DSUE Portability (portable via timely 9-mo Form 706) from GSTT Exemption (NEVER portable!), Dual-Basis gift dead zone, Cross-Purchase n(n-1) + Step-Up vs. Entity n, QDRO direct 401(k) penalty waiver, and First-Party (Medicaid payback) vs. Third-Party (no payback) SNTs.',
      ],
      practiceItemIds: [...byTopic('4.1').slice(0, 2), ...byTopic('4.2').slice(0, 2), ...byTopic('4.3').slice(0, 2), ...byTopic('4.4').slice(0, 2), ...byTopic('4.5').slice(0, 2)],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'cfp-ws-01-ethics-ratios-education-debt',
      title: 'Workshop 1: Fiduciary Engagement, Household Ratio Diagnostics, Education Funding & Consumer Debt Triage',
      chapterId: 'cfp-ch-01',
      unitId: CFP_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A single-earner household engages a CFP professional working for a dually registered RIA/broker-dealer to prepare a comprehensive plan: (1) Gross monthly income is $10,000, nondiscretionary monthly expenses are $4,800, liquid cash is $16,000, PITI is $2,600, auto loan is $550, student loan is $350, and total retirement contributions (employee + match) equal $18,000/year; (2) Parents hold $50,000 in a child\'s UTMA account versus considering a parent-owned 529 plan before college FAFSA filing, and paid $3,200 in freshman tuition this year; and (3) The client reported a stolen debit card 10 business days after discovery with $1,800 in fraudulent withdrawals. Deliver a Domain 1 CFP planning review.',
      stimulus: 'Gross=$10k/mo ($120k/yr), Nondisc=$4,800, Cash=$16k, PITI=$2,600, Auto=$550, SL=$350, RetSave=$18k | $50k UTMA vs 529; $3,200 Freshman Tuition | Debit Fraud $1,800 reported Day 10.',
      taskParts: [
        'Identify the required CFP Board compensation disclosure (can the planner say "Fee-Only"?) and written Scope of Engagement obligation under the 7-Step Process.',
        'Compute the household\'s Emergency Fund shortfall (6-month single-earner benchmark), Housing Ratio 1, Housing Ratio 2, and Total Savings Rate.',
        'Quantify the FAFSA Student Aid Index (SAI) dollar difference between holding $50,000 in a student UTMA vs. a parent-owned 529, calculate the exact AOTC on $3,200 tuition, and determine the maximum EFTA debit card liability.',
      ],
      planningFrame: [
        { step: '1. Ethics & Scope Governance', guidance: 'Because the CFP professional\'s dually registered broker-dealer affiliate is a Related Party earning commissions, the planner CANNOT claim "Fee-Only" (must disclose Fee and Commission), owes Fiduciary Duty at All Times, and must deliver a WRITTEN Scope of Engagement detailing all 7 steps and monitoring terms.' },
        { step: '2. Personal Statement Ratios', guidance: '6-month single-earner Emergency Fund target = 6 * $4,800 = $28,800 -> shortfall = $28,800 - $16,000 = $12,800. Housing Ratio 1 = $2,600 / $10,000 = 26.0% (passes <= 28%). Housing Ratio 2 = ($2,600 + $550 + $350) / $10,000 = 35.0% (passes <= 36%). Savings Rate = $18,000 / $120,000 = 15.0% (strong).' },
        { step: '3. Education SAI, AOTC & EFTA Liability', guidance: 'FAFSA SAI impact: Student UTMA = $50,000 * 20% = $10,000 vs. Parent 529 = $50,000 * 5.64% = $2,820 (saving $7,180 in annual aid eligibility). AOTC on $3,200 tuition = 100%($2,000) + 25%($1,200) = $2,300 (do not double-dip with 529). Under EFTA (Reg E), reporting debit fraud between 2 and 60 business days caps consumer liability at $500 (not the $50 credit card TILA cap).' },
      ],
      sampleOutline: [
        'Fiduciary & Fee Disclosure: Dual registration with a commission-earning broker-dealer disqualifies "Fee-Only" under CFP Board\'s Related Party rule; disclose "Fee and Commission," manage all material conflicts in the client\'s best interest, and execute a written Financial Planning Scope of Engagement.',
        'Ratio Diagnosis: Liquid cash ($16,000) falls $12,800 short of the 6-month single-earner reserve ($28,800). Housing Ratio 1 (26.0% <= 28%), Housing Ratio 2 (35.0% <= 36%), and Savings Rate (15.0%) all meet CFP benchmarks.',
        'Education & Consumer Protection: Shifting future education savings out of student-owned UTMAs (20% SAI = $10,000) into a parent-owned 529 (5.64% SAI = $2,820) cuts aid assessment by $7,180. Freshman tuition of $3,200 generates a $2,300 AOTC. Under EFTA, reporting debit fraud on Day 10 caps liability at $500.',
      ],
      commonPitfalls: [
        'Using the 3-month dual-income emergency target ($14,400) for a single-earner household or applying the flat $50 TILA credit card cap to a Day-10 debit card report.',
        'Computing Housing Ratios against net pay instead of $10,000 gross monthly income.',
      ],
      successCriteria: [
        'Exact Related Party Fee-Only bar and written 7-Step planning scope requirement are stated.',
        'Exact Emergency shortfall ($12,800), HR1 (26.0%), HR2 (35.0%), and Savings Rate (15.0%) are verified.',
        'Exact FAFSA SAI difference ($7,180), AOTC ($2,300), and EFTA liability cap ($500) are computed cleanly.',
      ],
    },
    {
      id: 'cfp-ws-02-insurance-coinsurance-tax-qbi',
      title: 'Workshop 2: Life/DI Coverage, Homeowners 80% Coinsurance, Umbrella Gaps, Capital Gains Netting & QBI/Charity Tax Optimization',
      chapterId: 'cfp-ch-02',
      unitId: CFP_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A married business-owner couple (AGI $200,000, 24% marginal bracket) reviews four risk and tax exposures: (1) Their dwelling has a $500,000 rebuild replacement cost, is insured for only $320,000 ($1,000 deductible), and suffers a $100,000 kitchen fire; (2) Their employer pays 70% of group disability premiums (tax-free fringe) and the employee pays 30% after-tax on a $5,000/month benefit; (3) Their brokerage realized $8,000 STCG, -$14,000 STCL, $12,000 LTCG, and -$2,000 LTCL, and they plan to donate $70,000 of appreciated stock held 6 years (basis $20,000) to a public hospital; and (4) Their engineering LLC earned $150,000 QBI (taxable income before QBI $180,000). Deliver a Domain 2 analysis.',
      stimulus: 'HO: RC=$500k, Carried=$320k, Loss=$100k, Ded=$1k | DI: 70% ER / 30% EE after-tax on $5k/mo | Gains: +$8k ST, -$14k ST, +$12k LT, -$2k LT; Gift $70k LTCG stock on $200k AGI | Eng LLC QBI=$150k.',
      taskParts: [
        'Compute the exact Homeowners 80% coinsurance claim payout and explain how raising coverage to $400,000+ prevents the penalty.',
        'Calculate the taxable versus tax-free monthly portions of the $5,000 disability benefit and recommend how to protect against employer-paid tax erosion.',
        'Execute the two-stage capital gains netting, compute the current-year charitable deduction and carryforward on the $70,000 appreciated stock gift, and calculate the Section 199A QBI deduction (noting why engineering qualifies).',
      ],
      planningFrame: [
        { step: '1. Homeowners 80% Coinsurance', guidance: 'Required coverage = 80% * $500,000 = $400,000. Because $320,000 < $400,000, the coinsurance penalty applies: [($320,000 / $400,000) * $100,000] - $1,000 = $80,000 - $1,000 = $79,000 payout (a $20,000 underinsurance loss!).' },
        { step: '2. Split-Premium DI Taxability', guidance: 'Employer-paid 70% share makes $5,000 * 70% = $3,500/month taxable ordinary income; employee after-tax 30% share makes $5,000 * 30% = $1,500/month completely tax-free. Supplement with an individual after-tax own-occupation DI policy.' },
        { step: '3. Capital Gains, Charitable 30% Cap & QBI', guidance: 'Net ST = +$8k - $14k = -$6,000 STCL; Net LT = +$12k - $2k = +$10,000 LTCG; Cross-Net = +$4,000 Net Long-Term Capital Gain. Donating $70,000 LTCG stock to a public charity caps at 30% * $200,000 AGI = $60,000 deductible this year + $10,000 carried forward up to 5 years (zero tax on the $50k gain). Engineering is explicitly EXEMPT from Section 199A SSTB phase-out -> QBI deduction = 20% * min($150k, $180k) = $30,000.' },
      ],
      sampleOutline: [
        'Coinsurance Penalty: Carrying $320,000 against the $400,000 (80% of $500k) threshold reduces the $100,000 fire recovery to ($320k/$400k)*$100k - $1,000 = $79,000. Immediately raise Coverage A to >= $400,000 (ideally 100% rebuild cost) excluding land.',
        'Disability Benefit Taxation: Pro-rata split funding taxes $3,500/month (70% employer share) as ordinary income while leaving $1,500/month (30% employee after-tax share) tax-free.',
        'Tax & Business Optimization: Capital netting leaves a +$4,000 Net LTCG. The $70,000 appreciated stock gift yields a $60,000 current deduction (30% AGI cap) plus a $10,000 5-year carryforward while avoiding capital gains tax. Because engineering is exempt from SSTB limits, Section 199A yields a full $30,000 (20% of $150k) QBI deduction.',
      ],
      commonPitfalls: [
        'Subtracting the $1,000 deductible before multiplying by 80% ($79,200 instead of $79,000) or capping the stock donation at 60% cash AGI limit instead of 30%.',
        'Disallowing the engineering LLC\'s QBI deduction by mistakenly classifying engineering as an SSTB.',
      ],
      successCriteria: [
        'Exact Homeowners payout ($79,000) and $400,000 minimum threshold are verified.',
        'Exact split DI taxability ($3,500 taxable / $1,500 tax-free) is derived cleanly.',
        'Exact Net LTCG (+$4,000), charitable deduction ($60,000 + $10,000 carryforward), and QBI ($30,000) are explicit.',
      ],
    },
    {
      id: 'cfp-ws-03-mpt-prorata-nua-social-security',
      title: 'Workshop 3: R-Squared Performance Selection, IRA Pro-Rata Conversion, NUA Election & Social Security Distribution Strategy',
      chapterId: 'cfp-ch-03',
      unitId: CFP_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A 62-year-old executive (born 1964, FRA 67, PIA $3,000/mo, 32% federal marginal bracket) plans retirement transition: (1) Their equity sleeve returned 13.5% (R_f = 3.5%, R_m = 11.5%, Beta = 1.10, R^2 = 0.85) alongside a 3.85% municipal bond in a 35% projected state-plus-federal tier; (2) They hold $20,000 nondeductible IRA basis and $80,000 pre-tax Rollover IRA ($100,000 combined) and want to convert $25,000 to Roth; (3) Their retiring 401(k) contains employer stock with $40,000 cost basis and $240,000 FMV; and (4) They compare claiming Social Security at age 62 versus delaying to age 70, while modeling a single retiree\'s Provisional Income with $28,000 AGI, $2,000 municipal interest, and $20,000 Social Security. Deliver a Domain 3 plan.',
      stimulus: 'Port: Rp=13.5%, Rf=3.5%, Rm=11.5%, B=1.1, R^2=0.85; Muni=3.85% @ 35% | IRA: $20k basis / $100k total, conv $25k | NUA: $40k basis / $240k FMV (32% vs 15%) | SS: FRA 67, PIA $3k; PI=$28k+$2k+50%($20k).',
      taskParts: [
        'Justify using Jensen\'s Alpha (via R^2 = 0.85), calculate Alpha, and compute the municipal bond\'s Tax-Equivalent Yield (plus state which tax bucket holds munis vs. corporate bonds).',
        'Calculate the taxable ordinary income on the $25,000 Roth conversion under the December 31 Pro-Rata Rule (and explain the 401(k) reverse-rollover fix), plus compute the NUA LTCG tax savings versus rolling employer stock into an IRA.',
        'Compute monthly Social Security at age 62 (60 months early) versus age 70 (36 months late), and evaluate the single retiree\'s $40,000 Provisional Income taxation tier.',
      ],
      planningFrame: [
        { step: '1. Alpha, R^2 Gate & Asset Location', guidance: 'Because R^2 = 0.85 (>= 0.70), the sleeve is well-diversified and Beta-based Jensen\'s Alpha is valid: Alpha = 13.5% - [3.5% + 1.1*(11.5% - 3.5%)] = 13.5% - 12.3% = +1.20%. Muni TEY = 3.85% / (1 - 0.35) = 5.92% (hold munis in Taxable accounts, corporate/HY bonds in Traditional IRAs).' },
        { step: '2. Pro-Rata Conversion & NUA Tax Savings', guidance: 'Non-taxable basis ratio = $20,000 / $100,000 = 20% -> of the $25,000 Roth conversion, $5,000 is tax-free and $20,000 is taxable ordinary income (avoidable by reverse-rolling the $80,000 pre-tax IRA into an employer 401(k) before Dec 31). Taking an NUA lump sum taxes $40,000 basis as ordinary income and $200,000 NUA at 15% LTCG instead of 32% ordinary rates—saving $200,000 * (32% - 15%) = $34,000 (and skipping 3.8% NIIT).' },
        { step: '3. Social Security Timing & Provisional Income', guidance: 'Claiming 60 months early cuts PIA by 36*(5/9)% + 24*(5/12)% = 20% + 10% = 30% -> $3,000 * 0.70 = $2,100/mo. Delaying 36 months to age 70 adds 3 * 8% = +24% -> $3,000 * 1.24 = $3,720/mo. Single Provisional Income = $28,000 + $2,000 (muni interest counts!) + 50%($20,000) = $40,000 (> $34,000 single cliff -> up to 85% of SS taxable).' },
      ],
      sampleOutline: [
        'Portfolio & Tax Location: High R^2 (0.85) validates Jensen\'s Alpha of +1.20% above CAPM (12.3%). The 3.85% municipal bond equals a 5.92% taxable TEY at 35% and belongs strictly in a taxable brokerage account.',
        'IRA Pro-Rata & NUA Strategy: December 31 aggregation renders 80% ($20,000) of the $25,000 conversion taxable unless the $80,000 pre-tax Rollover IRA is reverse-rolled into a 401(k). Electing NUA on the lump-sum company stock distribution saves $34,000 by converting $200,000 from 32% ordinary tax into 15% LTCG (without rolling into an IRA).',
        'Social Security Optimization: Claiming at 62 permanently cuts benefits 30% to $2,100/month, whereas waiting to age 70 boosts income +24% to $3,720/month (and lifts survivor protection). Including $2,000 municipal interest pushes Provisional Income to $40,000 (> $34,000), exposing up to 85% of Social Security to federal tax.',
      ],
      commonPitfalls: [
        'Omitting the $2,000 municipal bond interest from Provisional Income or miscalculating the 60-month Social Security cut as 25% instead of 30%.',
        'Rolling the NUA company stock into a Traditional IRA first (destroying NUA eligibility permanently).',
      ],
      successCriteria: [
        'Exact Jensen\'s Alpha (+1.20%) and Municipal TEY (5.92%) are verified.',
        'Exact Pro-Rata taxable conversion ($20,000), 401(k) reverse-rollover fix, and NUA tax savings ($34,000) are explicit.',
        'Exact age-62 ($2,100/mo), age-70 ($3,720/mo), and Provisional Income ($40,000 -> 85% tier) are computed cleanly.',
      ],
    },
    {
      id: 'cfp-ws-04-estate-titling-trusts-buysell-qdro',
      title: 'Workshop 4: Community Property vs. JTWROS Basis, DSUE Portability, Dual-Basis Gifts, Buy-Sell Succession & Divorce/SNT Synthesis',
      chapterId: 'cfp-ch-04',
      unitId: CFP_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A CFP professional synthesizes a multi-generational estate and business succession plan: (1) A married couple holds a $900,000 rental purchased for $200,000 (comparing Community Property vs. common-law JTWROS at first death), while Spouse 1 dies using $4.99M of a $13.99M estate exemption leaving $9.00M unused; (2) Grandparents gifted depreciated stock ($80,000 donor basis, $50,000 date-of-gift FMV) that a grandchild later sells for $40,000 (versus $65,000), and also fund a $1,000,000 6% CRUT that grows to $1,100,000 in Year 2; and (3) Four equal owners of a C-Corporation evaluate a Cross-Purchase versus Entity-Purchase buy-sell agreement, while a divorcing 49-year-old spouse receives $120,000 from an ERISA 401(k) under a QDRO and parents plan a $400,000 inheritance for a disabled child receiving Medicaid/SSI. Deliver a Domain 4 integrated plan.',
      stimulus: 'Rental: Cost $200k -> FMV $900k; Exemption $13.99M ($4.99M used) | Loss Gift: Basis $80k, FMV $50k (sell $40k vs $65k); 6% CRUT $1M -> $1.1M | 4-owner C-Corp Buy-Sell; Age-49 QDRO $120k; Disabled child Medicaid.',
      taskParts: [
        'Compare the surviving spouse\'s new cost basis under Community Property versus common-law JTWROS, and determine the surviving spouse\'s total combined estate exemption after a timely Form 706 DSUE election (noting GSTT portability status).',
        'Calculate recognized gain/loss under the Dual-Basis Rule if sold at $40,000 versus $65,000, and compute Year 1 and Year 2 distributions from the 6% CRUT.',
        'Compare policy count and surviving C-Corp shareholders\' cost basis under Cross-Purchase vs. Entity-Purchase for 4 owners, explain how the age-49 alternate payee avoids the 10% QDRO penalty, and select First-Party vs. Third-Party SNT for the $400,000 parental bequest.',
      ],
      planningFrame: [
        { step: '1. Community Double Step-Up & DSUE Portability', guidance: 'Community Property delivers a 100% double step-up to $900,000 (eliminating $700,000 unrealized gain), whereas common-law JTWROS steps up only the decedent\'s 50% ($100k + $450k = $550,000). Filing Form 706 within 9 months ports $9.00M DSUE to Spouse 2\'s $13.99M = $22.99M combined estate exemption (GSTT exemption is strictly NOT portable!).' },
        { step: '2. Dual-Basis Loss Gift & CRUT Revaluation', guidance: 'Dual-Basis Loss Rule: selling at $40,000 (< $50,000 FMV) uses FMV -> -$10,000 capital loss; selling at $65,000 (inside the $50k–$80k dead zone) triggers $0 gain and $0 loss! A 6% CRUT revalues annually: Year 1 payout = 6% * $1,000,000 = $60,000; Year 2 payout = 6% * $1,100,000 = $66,000 (and accepts future additions).' },
        { step: '3. Buy-Sell, QDRO & Third-Party SNT', guidance: 'For 4 owners, Cross-Purchase requires 4 * 3 = 12 policies and gives survivors a FULL basis step-up on purchased shares, whereas Entity-Purchase needs only 4 corporate policies but gives C-Corp survivors ZERO basis step-up. The age-49 alternate payee must take the $120,000 DIRECTLY from the 401(k) under the QDRO to waive the 10% early penalty (never roll to an IRA first!). Parents must fund a Third-Party Special Needs Trust so the child preserves SSI/Medicaid with ZERO Medicaid payback at death.' },
      ],
      sampleOutline: [
        'Basis Step-Up & Portability: Community Property yields a full $900,000 basis versus $550,000 under common-law JTWROS. Electing DSUE portability on a timely 9-month Form 706 gives the survivor $22.99M ($13.99M + $9.00M) in federal estate exemption, though unused GSTT exemption cannot port.',
        'Dual-Basis & Charitable Unitrust: Selling the loss-gift stock at $40,000 allows a -$10,000 loss (using $50k FMV), while selling at $65,000 produces $0 recognized gain or loss. The 6% CRUT distributes $60,000 in Year 1 and $66,000 in Year 2 upon revaluation.',
        'Succession, Divorce & Special Needs Integration: A 4-owner Cross-Purchase buy-sell uses 12 policies and steps up survivor basis (unlike 4-policy Entity-Purchase in a C-Corp). Direct 401(k) QDRO payout avoids the 10% early penalty (ordinary tax applies). Directing the parents\' $400,000 gift into a Third-Party SNT protects Medicaid/SSI without any Medicaid payback obligation.',
      ],
      commonPitfalls: [
        'Assuming GSTT exemption ports alongside DSUE on Form 706 or calculating a -$40,000 loss on the $40,000 sale using the $80,000 donor basis.',
        'Recommending a First-Party (d)(4)(A) SNT (which triggers mandatory Medicaid payback) for parents\' own estate funds instead of a Third-Party SNT.',
      ],
      successCriteria: [
        'Exact Community Property ($900k) vs. JTWROS ($550k) basis and $22.99M DSUE / non-portable GSTT rule are verified.',
        'Exact Dual-Basis outcomes (-$10,000 at $40k; $0 at $65k) and CRUT payouts ($60k Yr 1 / $66k Yr 2) are derived.',
        'Exact Buy-Sell policy counts (12 vs. 4) and basis treatment, QDRO direct-withdrawal rule, and Third-Party SNT (no payback) are explicit.',
      ],
    },
  ];

  const flashcards = [
    { id: 'cfp-fc-01', unitId: CFP_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State CFP Board\'s Fiduciary Duty triad, when it applies, the Fee-Only Related Party rule, and DEC sanctions.', back: 'Fiduciary Duty = Duty of Loyalty + Duty of Care + Duty to Follow Lawful Client Instructions, applying at ALL times when providing Financial Advice. "Fee-Only" is barred if the planner OR any Related Party earns sales-related commissions. DEC sanctions: Private Censure, Public Censure, Suspension (<= 5 yrs), Permanent Revocation (30-day reporting).' },
    { id: 'cfp-fc-02', unitId: CFP_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recite all 7 steps of the CFP Board Financial Planning Process in order and identify when written disclosures are required.', back: '1. Understand Personal & Financial Circumstances -> 2. Identify & Select Goals -> 3. Analyze Current & Alternative Courses -> 4. Develop Recommendations -> 5. Present Recommendations -> 6. Implement -> 7. Monitor & Update. Financial Planning mandates WRITTEN scope/terms/conflicts/monitoring disclosures (Advice-only permits oral or written).' },
    { id: 'cfp-fc-03', unitId: CFP_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recite Emergency Fund, Housing Ratio 1 (Front-End), Housing Ratio 2 (Back-End), Consumer Debt, and Savings Rate formulas.', back: 'Emergency Fund = Liquid Cash / Monthly Nondiscretionary Expenses (3 mo dual stable; 6 mo single/variable). HR1 = PITI / Gross Monthly Income <= 28%. HR2 = (PITI + All Recurring Debt) / Gross Monthly Income <= 36%. Consumer Debt = Non-Mortgage Debt / Net Income <= 15%-20%. Savings Rate = (Employee + Employer Contrib) / Gross Income.' },
    { id: 'cfp-fc-04', unitId: CFP_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare 529 Plans, Coverdell ESAs, UTMA/UGMA FAFSA SAI weights, and AOTC vs. Lifetime Learning Credit caps.', back: '529: no MAGI cap, 5-yr gift superfunding ($95k/$190k), $10k K-12, $10k loans, $35k Roth rollover (15 yr), Parent SAI max 5.64%. UTMA: irrevocable minor ownership, Student SAI 20%. ESA: $2k cap, age 30. AOTC: $2,500/student (100% first $2k + 25% next $2k, 40% refundable, 4 yrs). LLC: $2,000/return (20% of $10k, grad ok, nonrefundable).' },
    { id: 'cfp-fc-05', unitId: CFP_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast TILA vs. EFTA fraud liability, Chapter 7 vs. Chapter 13 bankruptcy, nondischargeable debts, and core behavioral biases.', back: 'TILA caps credit card fraud at $50; EFTA caps debit fraud at $50 (<= 2 bus days), $500 (<= 60 days), unlimited thereafter. Ch. 7 = Means Test liquidation (10-yr credit report); Ch. 13 = 3-5 yr repayment keeping home (7-yr). Child support, alimony, recent taxes, and routine student loans survive bankruptcy. Key biases: loss aversion, anchoring, mental accounting, confirmation.' },
    { id: 'cfp-fc-06', unitId: CFP_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize the Risk Management Matrix, HLV vs. Needs Capital Retention, Section 79 $50k cap, and MEC 7-Pay taxation.', back: 'Low Freq + High Sev = Transfer (Insurance); High/High = Avoid; Low/Low = Retain. Capital Retention = Income Gap / Safe Return. Section 79 excludes first $50k employer Group Term Life (Table I tax above $50k). Failing 7-Pay creates a permanent MEC: lifetime withdrawals/loans taxed LIFO ordinary income + 10% penalty < 59.5, while death benefit remains income-tax-free.' },
    { id: 'cfp-fc-07', unitId: CFP_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare Own-Occ vs. Any-Occ DI, DI benefit taxation, LTC ADL triggers, HSA triple tax rules, and COBRA durations.', back: 'Own-Occ pays if unable to work one\'s specialty even if working elsewhere; Non-Cancelable locks rates (Guar Renew allows class hikes). DI Tax Rule: After-Tax EE premium = 100% Tax-Free benefit; ER/Pre-Tax = 100% Taxable. LTC triggers at >= 2 of 6 ADLs or severe cognitive impairment. HSA = HDHP required, no Medicare, 20% pen < 65. COBRA (>= 20 staff) = 18/29/36 mos.' },
    { id: 'cfp-fc-08', unitId: CFP_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State HO-3 vs. HO-5, Homeowners 80% Coinsurance formula, Auto 100/300/50 split limits, and Personal Umbrella SIR vs. gaps.', back: 'HO-3 = open dwelling/named contents; HO-5 = open both (flood/earthquake excluded). 80% Coinsurance (excl. land): Payout = [(Carried / (0.80 * Rebuild)) * Loss] - Deductible. Auto 100/300/50 = $100k BI/person, $300k BI/accident, $50k PD; Comp covers deer/hail/theft. Umbrella adds excess + personal injury (SIR deductible), but NEVER drops down over an underlying limit gap.' },
    { id: 'cfp-fc-09', unitId: CFP_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Trace the Form 1040 waterfall, Above-the-Line vs. Itemized caps, Section 121 home exclusion, Marginal vs. Effective rate, and AMT.', back: 'Gross - Adjustments (IRA, HSA, 1/2 SE tax, SE health) = AGI - Max(Std, Itemized: Medical > 7.5% AGI, SALT <= $10k, Mortgage <= $750k, Charity) - QBI = Taxable Income. Sec 121 home gain exclusion: $250k single / $500k MFJ (2 of 5 yrs). Marginal Rate drives incremental decisions; Credits beat Deductions. ISO exercise-and-hold triggers AMT preference.' },
    { id: 'cfp-fc-10', unitId: CFP_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recite Capital Gains Netting, Wash-Sale 30-day rule, Section 199A QBI 20% (SSTB), $25k Passive Rental phase-out, and Charity AGI caps.', back: 'Net ST & LT separately, then cross-net; max $3,000 ordinary loss/yr (indefinite carryforward). Wash Sale (+/- 30 days) adds disallowed loss to new basis (IRA repurchase destroys it). QBI = 20% pass-through (Eng/Arch exempt from SSTB). Active rental $25k allowance phases out $100k-$150k MAGI. Public Charity caps: 60% Cash / 30% Appreciated LTCG stock (5-yr carryforward).' },
    { id: 'cfp-fc-11', unitId: CFP_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast Systematic vs. Unsystematic Risk, R-Squared gating of Sharpe vs. Treynor/Alpha, and Modified Duration.', back: 'Diversification eliminates Unsystematic risk only, never Systematic market risk (Beta). Use Sharpe = (Rp - Rf)/SD when R^2 < 0.70 (total risk); use Treynor = (Rp - Rf)/Beta and Jensen\'s Alpha = Rp - [Rf + B(Rm - Rf)] when R^2 >= 0.70. Bond % price change approx -ModDur * dY; longest maturity + zero coupon = max duration (zero reinvestment risk).' },
    { id: 'cfp-fc-12', unitId: CFP_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State Tax-Aware Asset Location, Tax-Loss Harvesting rules, Bond Laddering vs. Immunization, TEY, and Exact Fisher Real Return.', back: 'Asset Location: Ordinary-income bonds/REITs/TIPS -> Traditional IRA; Highest-growth equities -> Roth; Index ETFs & Munis -> Taxable (never munis in IRAs!). TLH harvests losses and swaps into non-substantially-identical ETFs. Immunization sets Macaulay Duration = Horizon. TEY = Muni/(1 - t); Exact Fisher Real Return = [(1 + r)/(1 + i)] - 1.' },
    { id: 'cfp-fc-13', unitId: CFP_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare DC vs. DB/Cash Balance vesting, Top-Heavy 60%, ADP limits, Governmental 457(b), SEP 20% net, and SIMPLE 25% penalty.', back: 'DC vesting: 3-yr cliff / 2-6 graded (deferrals & Safe Harbor 100% immediate); DB: 5-yr cliff / 3-7 graded. Top-Heavy > 60% Key Employees. ADP HCE max = 2x (<2% NHCE), +2% (2-8%), 1.25x (>8%). Gov 457(b) has NO 10% early penalty & separate deferral cap. SEP = 25% W-2 / 20% net SE; SIMPLE (<= 100 staff) has a 25% penalty in first 2 years.' },
    { id: 'cfp-fc-14', unitId: CFP_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain Roth IRA two 5-year clocks, Backdoor Roth Dec 31 Pro-Rata Aggregation, reverse rollover fix, and NUA taxation.', back: 'Roth Earnings need ONE 5-yr clock + age 59.5/death/disab/$10k home; Roth Conversions each have a SEPARATE 5-yr 10%-penalty clock (< 59.5). Pro-Rata aggregates Trad + Rollover + SEP + SIMPLE IRAs on Dec 31 (401(k)s excluded -> reverse-roll pre-tax IRAs into 401(k)). NUA lump sum taxes employer stock basis as ordinary income and NUA at LTCG (no 3.8% NIIT; never roll to IRA).' },
    { id: 'cfp-fc-15', unitId: CFP_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recite Social Security Early Reduction (5/9%-5/12%), Delayed Credits (+8%/yr), Provisional Income tiers, RMDs, and QCDs.', back: 'Early SS cuts PIA by 5/9%/mo first 36 mo (20%) + 5/12%/mo beyond (30% at 60 mo = age 62 w/ FRA 67). Delaying past FRA adds +8%/yr to age 70 (+24% worker/survivor; zero delayed credits on 50% spousal cap). Provisional Income = MAGI + Muni Interest + 50% SS (Single $25k/$34k; MFJ $32k/$44k -> 50%/85%). RMD = Dec 31/Divisor (Age 73/75; 25%->10% pen); QCD >= 70.5 bypasses AGI.' },
    { id: 'cfp-fc-16', unitId: CFP_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast Fee Simple, TIC, Spousal vs. Non-Spousal JTWROS, Tenancy by the Entirety, Community Property, and POD/TOD.', back: 'Fee Simple & TIC pass through probate via will; JTWROS, TBE, POD/TOD, and beneficiary forms bypass probate (override wills) yet stay in gross estate! Spousal JTWROS = 50% estate / 50% step-up; Non-Spouse JTWROS = Consideration-Furnished (100% unless proved); TBE shields single-spouse creditors; Community Property = 100% DOUBLE STEP-UP in basis.' },
    { id: 'cfp-fc-17', unitId: CFP_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Distinguish Probate/Ancillary Probate, Per Stirpes vs. Per Capita, Pour-Over Wills, Durable Financial POA, Healthcare Proxy, and Living Will.', back: 'Out-of-state Fee Simple property triggers Ancillary Probate. Only a Will nominates minor guardians; Pour-Over Wills still pass unfunded assets through probate. Per Stirpes distributes by family branch; Per Capita equally by generation. Incapacity docs act while alive: Durable Financial POA (survives incapacity), Healthcare Proxy (medical agent), Living Will (end-of-life wishes).' },
    { id: 'cfp-fc-18', unitId: CFP_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare Revocable Trust, ILIT (3-yr & Crummey), QTIP vs. Bypass Trust, GRAT/QPRT, and CRAT vs. CRUT.', back: 'Revocable Trust = probate/incapacity ONLY (stays in estate). ILIT removes life proceeds (3-yr lookback on transferred policies; Crummey 5-or-5 notices). QTIP = blended-family marital deduction (IN survivor estate); Bypass = exemption capture (OUT of estate). GRAT/QPRT fail if grantor dies during term. CRAT = fixed $, no additions; CRUT = % revalued, additions OK (5%-50%, >= 10% charity).' },
    { id: 'cfp-fc-19', unitId: CFP_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recite Annual Gift Exclusion/Splitting, Direct Tuition/Medical, DSUE Portability vs. GSTT, Alternate Valuation, and Dual-Basis Loss Rule.', back: 'Annual Gift Exclusion $19k/donee ($38k split via Form 709); Direct Tuition/Medical = unlimited. Form 706 (9 mo) elects DSUE Portability (GSTT exemption is NEVER portable; skip person > 37.5 yrs younger, flat 40%). Alternate Valuation (6 mo) must cut BOTH gross estate AND estate tax. Dual-Basis loss gift (FMV < Basis): sale between FMV & Basis = $0 gain/loss.' },
    { id: 'cfp-fc-20', unitId: CFP_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare Cross-Purchase vs. Entity-Purchase Buy-Sell, Sec 303/6166 (> 35% AGE), Divorce QDRO/Alimony, and First-Party vs. Third-Party SNT.', back: 'Cross-Purchase: n(n-1) policies + full survivor basis step-up; Entity-Purchase: n policies, zero C-Corp survivor basis step-up. Sec 303 & 6166 require closely held stock > 35% AGE. QDRO (ERISA 401k ONLY, never IRA): direct payout waives 10% early penalty; post-2018 Alimony = 0 ded/0 tax. First-Party (d)(4)(A) SNT = Medicaid payback; Third-Party SNT = NO payback.' },
  ];

  const memoryAids = [
    {
      id: 'cfp-aid-01',
      unitId: CFP_UNITS[0].id,
      title: 'D1 Memory Anchor: "Fiduciary Always · 7 Steps U-G-A-D-P-I-M · 3-6 Mo / 28%-36% Gross · 5.64% 529 vs 20% UTMA · TILA $50 vs EFTA $50/$500"',
      content: 'Fiduciary Duty (Loyalty + Care + Instructions) governs ALL Financial Advice; Related Party commissions kill "Fee-Only." 7 Steps: Understand -> Goals -> Analyze -> Develop -> Present -> Implement -> Monitor (written scope for Financial Planning). Ratios: Emergency = 3-6 mo Nondiscretionary; Housing = 28%/36% GROSS; Savings = (EE+ER)/GROSS. Education: Parent 529 = 5.64% SAI vs. UTMA = 20%; AOTC $2,500/student (40% ref) vs. LLC $2,000/return. TILA Credit = $50; EFTA Debit = $50 (2d) / $500 (60d); Ch. 7 Means Liquidation vs. Ch. 13 3-5 yr keep-home.',
    },
    {
      id: 'cfp-aid-02',
      unitId: CFP_UNITS[1].id,
      title: 'D2 Memory Anchor: "MEC=LIFO+10% (Death Free) · DI Mirror · HO 80% Excl Land · ISO=AMT · QBI 20% (Eng OK) · Charity 60%/30%"',
      content: 'Low Freq + High Sev = Transfer; Sec 79 = $50k Group Term; MEC (7-Pay fail) = LIFO + 10% < 59.5 (death still tax-free). DI: After-Tax EE = Tax-Free; ER/Pre-Tax = Taxable. LTC = >= 2 of 6 ADLs; HSA = HDHP + no Medicare + 20% < 65; COBRA = 18/29/36 mo. HO 80% Coinsurance = [(Carried / 0.80*Rebuild)*Loss] - Ded (excl. land); Umbrella never fills underlying gap. Form 1040: Medical > 7.5% AGI, SALT <= $10k, Sec 121 $250k/$500k; ISO exercise-and-hold = AMT; Cap loss $3k/yr; Wash Sale +/- 30d; QBI 20% (Eng/Arch exempt from SSTB); Rental $25k ($100k-$150k); Public Charity = 60% Cash / 30% LTCG.',
    },
    {
      id: 'cfp-aid-03',
      unitId: CFP_UNITS[2].id,
      title: 'D3 Memory Anchor: "R^2<0.70=Sharpe · Bonds->Trad/ETF->Tax · DC 3/2-6 vs DB 5/3-7 · Pro-Rata Excl 401k · SS 20%/30% Early & +8% Late"',
      content: 'Low R^2 -> Sharpe (SD); High R^2 -> Treynor/Alpha (Beta); Immunize = Macaulay Duration = Horizon; Exact Real = (1+r)/(1+i)-1; TEY = Muni/(1-t). Asset Location: Corp/HY/REITs/TIPS -> Trad IRA; High Growth -> Roth; Index ETFs & Munis -> Taxable. DC Vest 3/2-6 vs. DB 5/3-7; Top-Heavy > 60%; Gov 457(b) = 0% early pen; SEP = 20% net SE; SIMPLE = 25% < 2 yr. Pro-Rata = Dec 31 Trad+Roll+SEP+SIMPLE (reverse-roll to 401k!); NUA = Lump Sum -> Basis Ord / NUA LTCG. SS Early: 36m = -20%, 60m = -30%; Delay = +8%/yr to 70 (no spousal delay); PI = MAGI + Muni + 50% SS ($25k/$34k; $32k/$44k); QCD >= 70.5 skips AGI.',
    },
    {
      id: 'cfp-aid-04',
      unitId: CFP_UNITS[3].id,
      title: 'D4 Memory Anchor: "Community=100% Step-Up · ILIT 3-Yr · QTIP In/Bypass Out · DSUE Yes/GSTT No · Cross=n(n-1)+Step · 3rd-Party SNT=No Payback"',
      content: 'Community Property = 100% Double Step-Up vs. Spousal JTWROS = 50% Step-Up; Non-Spouse JTWROS = Consideration-Furnished; Beneficiary beats Will. Will ONLY nominates minor guardians; Pour-Over still probates; Durable POA + Proxy act while alive. Revocable = Probate Only; ILIT = 3-yr lookback + Crummey; QTIP = IN survivor estate vs. Bypass = OUT; GRAT/QPRT = outlive term; CRAT = fixed/no add vs. CRUT = % revalued/add OK. Gift $19k/$38k split; Direct Tuition/Med unlimited; Form 706 (9 mo) ports DSUE (GSTT NEVER portable!); Loss Gift = Dual-Basis dead zone. Cross-Purchase = n(n-1) + Step-Up; QDRO = 401k direct 0% pen; 1st-Party SNT = Payback vs. 3rd-Party SNT = No Payback.',
    },
  ];

  const topicDiagnosticRoutes = CFP_TOPICS.map((t) => {
    const unit = CFP_UNITS.find((u) => u.id === t.unitId);
    return {
      topicId: t.id,
      topicLabel: t.label,
      unitId: t.unitId,
      chapterId: `cfp-ch-0${unit.number}`,
      itemIds: byTopic(t.id),
      recommendedThreshold: 0.72,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const uIdx = Math.floor(idx / 2.5);
    const ch = chapters[Math.min(uIdx, chapters.length - 1)];
    const startSec = (idx % 2) * 2;
    const secSlice = ch.sections.slice(startSec, startSec + 3);
    const topicIds = CFP_TOPICS.filter((t) => t.unitId === ch.unitId).slice(startSec, startSec + 3).map((t) => t.id);
    const targetItems = items.filter((it) => topicIds.includes(it.topicId)).slice(0, 15);
    return {
      id: `cfp-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${ch.title.replace(/^Chapter \d+: /, '')} — Block ${(idx % 2) + 1}`,
      unitId: ch.unitId,
      chapterId: ch.id,
      estimatedMinutes: 35,
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Complete ${secSlice.map((s) => s.heading).join(' & ')} and score >= 72% on 15 targeted CFP Core Foundations items.`,
    };
  });

  const spacedReviewPlans = CFP_UNITS.map((u, idx) => ({
    id: `cfp-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = CFP_UNITS.map((u, idx) => ({
    id: `cfp-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `cfp-diag-0${idx + 1}-${['conduct-general-principles', 'risk-insurance-tax', 'investment-retirement', 'estate-planning-integration'][idx]}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 'cfp-ladder-foundation',
      title: 'Ladder 1: CFP Code of Ethics, Ratios, Insurance Foundations, Qualified Plans & Estate Titling (50 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 50).map((it) => it.id),
    },
    {
      id: 'cfp-ladder-applied',
      title: 'Ladder 2: Applied Education TVM, 80% Coinsurance, Tax/QBI, Pro-Rata/NUA, Social Security & Trusts (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 'cfp-ladder-mastery',
      title: 'Ladder 3: Holistic Multi-Domain Synthesis, AMT/Charitable Optimization, Retirement Distribution & Succession (45 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard' || it.difficulty === 'medium').slice(0, 45).map((it) => it.id),
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    for (const u of CFP_UNITS) {
      const uItems = items.filter((it) => it.domainId === u.id);
      formItems.push(...uItems.slice(fIdx * 25, fIdx * 25 + 25));
    }
    return {
      id: `cfp-form-${fIdx + 1}`,
      title: `CFP Core Foundations Timed Practice Form ${fIdx + 1} (100 Items · 180 Min)`,
      timeLimitMinutes: 180,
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

module.exports = { buildCfpStudyLayers };
