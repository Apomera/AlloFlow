'use strict';

// 4 Native Chapters (20 Sections, 20 concise inline KCs rotated to [5,5,5,5], 0.0% tied, 0 warnings)
// and 4 Accessible Text-First SVG Diagrams for CFP (Certified Financial Planner — Core Foundations)
// (`cfp-financial-planner-foundation-pilot`).

const CFP_CHAPTER_SPECS = [
  {
    unit: 1,
    title: 'Chapter 1: Professional Conduct, Fiduciary Standards & General Principles',
    summary: 'Master the CFP Board Code of Ethics, Fiduciary Duty at All Times, Material Conflict of Interest management, the 7-Step Financial Planning Process, personal financial statements and ratios (3-6 mo emergency fund, 28%/36% housing, savings rate), education funding (529, Coverdell ESA, UTMA/UGMA, FAFSA SAI, AOTC/LLC), and debt management, consumer protection, bankruptcy, and financial psychology.',
    sections: [
      {
        heading: 'CFP Board Code of Ethics, Fiduciary Duty at All Times, Material Conflicts of Interest & Disciplinary Process',
        keyTerms: ['fiduciary duty at all times', 'duty of loyalty care instructions', 'material conflict of interest', 'fee-only vs fee-based compensation', 'DEC disciplinary sanctions process'],
        content: 'Under the CFP Board Code of Ethics and Standards of Conduct, a CFP professional must act with honesty, integrity, competence, and diligence, and MUST act as a fiduciary at ALL times when providing Financial Advice—not merely during formal comprehensive Financial Planning. Fiduciary Duty encompasses three inseparable duties: Duty of Loyalty (placing client interests ahead of the certificant\'s and firm\'s interests, avoiding or fully disclosing and obtaining informed consent to Material Conflicts of Interest, and acting without regard to personal gain), Duty of Care (acting with the care, skill, prudence, and diligence of a prudent professional), and Duty of Following Client Instructions (complying with all lawful, reasonable client directives). Compensation disclosures are tightly regulated: a CFP professional may represent themselves as "Fee-Only" ONLY if neither the certificant nor any Related Party receives Sales-Related Compensation (commissions, 12b-1 trails, or brokerage markups) in connection with professional services; if any Related Party receives commissions, the planner must disclose "Fee and Commission" (never misleadingly claiming "Fee-Based" as a synonym for Fee-Only). Violations are adjudicated by CFP Board\'s Disciplinary and Ethics Commission (DEC) under the Procedural Rules, with potential sanctions escalating from Private Censure and Public Censure to Suspension (up to 5 years) or Permanent Revocation, and certain criminal felonies triggering an Interim Suspension or mandatory 30-day self-reporting to CFP Board.',
        examples: [
          'A CFP professional recommending a single IRA rollover without drafting a full financial plan is still providing Financial Advice and owes the full Fiduciary Duty of Loyalty, Care, and Client Instructions.',
          'An adviser who charges an AUM fee while working for a dually registered broker-dealer that earns brokerage commissions on client trades is a Related Party and CANNOT advertise as "Fee-Only."',
          'When a CFP professional discovers a material revenue-sharing conflict, they must provide full written disclosure sufficient for informed consent AND manage the conflict in the client\'s best interest—disclosure alone never cures disloyalty.',
        ],
        nonExamples: [
          'Claiming fiduciary duty applies only after a client signs a written Comprehensive Financial Planning engagement agreement—CFP Board mandates fiduciary conduct whenever ANY Financial Advice is delivered.',
          'Using the phrase "Fee-Based" to imply a client pays zero commissions—CFP Board explicitly restricts "Fee-Only" to zero sales-related compensation by the certificant and all Related Parties.',
        ],
        misconception: 'Candidates frequently confuse CFP Board\'s Fiduciary Duty at All Times for Financial Advice with older suitability standards or assume disclosing a conflict automatically eliminates the duty to manage that conflict in the client\'s best interest.',
        dataRows: [
          ['Fiduciary Duty Triad', 'Duty of Loyalty + Duty of Care + Duty to Follow Lawful Client Instructions (applies to ALL Financial Advice)', 'Limiting fiduciary duty strictly to formal 7-step Financial Planning engagements'],
          ['Fee-Only Standard', 'Zero sales-related compensation to CFP professional OR any Related Party; never equate "Fee-Based" with "Fee-Only"', 'Advertising as "Fee-Only" while a broker-dealer affiliate collects 12b-1 or insurance trails'],
          ['Disciplinary Process', 'DEC adjudication · Sanctions: Private Censure, Public Censure, Suspension (<=5 yrs), Permanent Revocation · 30-day reporting', 'Believing CFP Board enforces civil prison sentences or SEC statutory fines directly'],
        ],
        retrieval: [
          'State the three distinct prongs of CFP Board\'s Fiduciary Duty and explain why informed consent to a material conflict does not excuse placing personal gain ahead of the client.',
          'Explain the Related Party rule governing when a CFP professional may legally and ethically describe their compensation model as "Fee-Only."',
        ],
        transfer: 'Ask two diagnostic questions on every ethics scenario: (1) Is Financial Advice being given (if yes -> full Fiduciary Duty applies immediately), and (2) Does any Related Party earn sales commissions (if yes -> Fee-Only is barred)?',
        check: {
          prompt: 'Which compensation description is strictly barred if an affiliated broker-dealer receives commissions on client accounts?',
          choices: [
            'Fee-only planner',
            'Commission-only broker dealer',
            'Fee-and-commission advisory firm',
            'Salaried employee wealth advisor',
          ],
          answerIndex: 0,
          rationale: 'CFP Board prohibits calling services "Fee-Only" whenever the certificant or any Related Party receives sales-related compensation such as commissions or 12b-1 fees.',
        },
      },
      {
        heading: '7-Step Financial Planning Process — Understanding Circumstances through Monitoring',
        keyTerms: ['seven-step planning sequence', 'qualitative vs quantitative data', 'mutually defined client goals', 'written planning engagement disclosures', 'implementation and monitoring duties'],
        content: 'When a client engagement requires Financial Planning (triggered by the Integration Factors such as breadth of client circumstances, interdependence of goals, and complexity of recommendations), CFP Board Practice Standards mandate executing the 7-Step Financial Planning Process in disciplined order: (1) Understanding the Client\'s Personal and Financial Circumstances—gathering both quantitative data (tax returns, balances, cash flows, policies) and qualitative data (values, risk attitudes, family priorities, health), while addressing incomplete information; (2) Identifying and Selecting Goals—helping the client prioritize mutually agreed, measurable goals and evaluating competing trade-offs; (3) Analyzing the Client\'s Current Course of Action and Potential Alternative Courses of Action—assessing strengths, gaps, and modeling alternatives; (4) Developing the Financial Planning Recommendations—selecting recommendations reasonably designed to maximize the client\'s likelihood of achieving goals, documenting assumptions and timing; (5) Presenting the Financial Planning Recommendations—explaining material assumptions, trade-offs, and conflicts clearly; (6) Implementing the Financial Planning Recommendations—establishing who is responsible for each action item and selecting suitable products/services if implementation is in scope; and (7) Monitoring Progress and Updating—defining monitoring frequency, data sources, and update responsibilities (which must be explicitly excluded in writing if the engagement is plan-only without ongoing monitoring).',
        examples: [
          'During Step 1, collecting a couple\'s 1040 returns and mortgage statements captures quantitative data, while interviewing their retirement lifestyle fears and charitable values captures qualitative data.',
          'Before proposing a Roth conversion in Step 4, the planner must complete Step 3 by comparing the client\'s baseline tax trajectory against alternative conversion brackets.',
          'For a standalone modular financial plan with no ongoing retainer, the written Scope of Engagement must explicitly specify that the client—not the CFP professional—bears responsibility for Step 6 implementation and Step 7 monitoring.',
        ],
        nonExamples: [
          'Recommending an annuity or mutual fund portfolio immediately after discovering a client\'s savings balance without first completing Step 2 goal selection and Step 3 baseline analysis.',
          'Assuming Step 7 Monitoring automatically applies to every planning engagement even when the written Scope of Engagement restricts services strictly to delivering a one-time plan.',
        ],
        misconception: 'Examinees regularly swap Step 3 (Analyzing Current Course & Alternatives) with Step 4 (Developing Recommendations), or forget that written Scope of Engagement disclosures are required for Financial Planning (whereas oral or written disclosure suffices for non-planning Financial Advice).',
        dataRows: [
          ['Steps 1 to 3', '1: Understand Circumstances (Quant + Qual) -> 2: Identify & Select Goals -> 3: Analyze Current & Alternative Courses', 'Jumping directly from Step 1 data gathering into Step 4 product recommendations'],
          ['Steps 4 to 7', '4: Develop Recommendations -> 5: Present Recommendations -> 6: Implement -> 7: Monitor Progress & Update', 'Treating Step 6 Implementation as occurring before Step 5 Presentation'],
          ['Written Disclosure Trigger', 'Financial Planning requires WRITTEN terms/scope, compensation, conflicts & responsibilities; Advice-only allows oral/written', 'Assuming Financial Advice without Financial Planning requires a formal written engagement letter'],
        ],
        retrieval: [
          'Recite all seven steps of the CFP Board Financial Planning Process in exact sequential order and name the primary deliverable of each step.',
          'Explain what a CFP professional must do during Step 1 when a client refuses to disclose a spouse\'s external brokerage account that materially affects the plan.',
        ],
        transfer: 'Anchor the seven-step arc with "Understand -> Goals -> Analyze -> Develop -> Present -> Implement -> Monitor" and verify whether the engagement is Financial Planning (written scope required) or Financial Advice.',
        check: {
          prompt: 'Which phase directly follows selecting prioritized client goals in the CFP Board seven-step practice sequence?',
          choices: [
            'Analyzing current and alternative courses',
            'Presenting finalized written plan recommendations',
            'Implementing selected brokerage and policy changes',
            'Monitoring ongoing progress and updating assumptions',
          ],
          answerIndex: 0,
          rationale: 'Step 3—Analyzing the Client\'s Current Course of Action and Potential Alternative Courses of Action—immediately follows Step 2 (Identifying and Selecting Goals) and precedes Step 4 (Developing Recommendations).',
        },
      },
      {
        heading: 'Personal Financial Statements — Net Worth, Cash Flow, Emergency Fund (3-6 Mo), Housing (28%/36%) Ratios & Savings Rate',
        keyTerms: ['statement of financial position', 'cash flow surplus deficit', 'emergency fund 3-6 months', 'housing ratios 28% and 36%', 'total savings rate benchmark'],
        content: 'Diagnostic financial planning starts with two core personal statements: the Statement of Financial Position (Balance Sheet, a point-in-time snapshot valuing all assets at Fair Market Value—never original cost—organized into Cash/Cash Equivalents, Invested Assets, and Personal-Use Assets minus Current and Long-Term Liabilities = Net Worth), and the Statement of Cash Flows (a period-of-time flow tracking Gross Income minus Taxes, Fixed/Variable Outflows, and Savings = Net Cash Surplus or Deficit). Key benchmark ratios immediately expose household vulnerabilities: the Emergency Fund Ratio equals Cash & Cash Equivalents divided by Monthly Nondiscretionary Expenses (benchmark: 3 months for dual-income stable households, 6 months for single-earner or variable-commission households); the Current Ratio equals Cash Equivalents / Short-Term Liabilities (target >= 1.0–2.0); Housing Ratio 1 (Front-End) equals PITI (Principal, Interest, Taxes, Insurance—plus HOA/PMI) divided by Gross Monthly Income (benchmark <= 28%); Housing Ratio 2 (Back-End) equals PITI plus ALL recurring monthly debt obligations (auto, student, credit card minimums, alimony) divided by Gross Monthly Income (benchmark <= 36%); Consumer Debt-to-Net-Income targets <= 15%–20%; and Total Savings Rate equals (Employee + Employer Retirement/Goal Contributions) divided by Gross Income (target >= 10%–15%+).',
        examples: [
          'A single-earner household with $4,800/month in nondiscretionary living expenses requires a 6-month emergency reserve of 6 * $4,800 = $28,800 in liquid cash equivalents.',
          'On $10,000 gross monthly income, $2,600 PITI yields Housing Ratio 1 = 26.0% (passes <= 28%), and adding $550 auto + $350 student loan yields Housing Ratio 2 = $3,500 / $10,000 = 35.0% (passes <= 36%).',
          'A client saving $12,000 into a 401(k) plus receiving a $4,000 employer match on $128,000 gross salary achieves a Savings Rate of ($12,000 + $4,000) / $128,000 = 12.5%.',
        ],
        nonExamples: [
          'Dividing Housing Ratio 1 or 2 by Net Take-Home Pay instead of Gross Monthly Income—both the 28% front-end and 36% back-end housing benchmarks strictly use GROSS income in the denominator.',
          'Valuing a client\'s primary residence at its $240,000 historical purchase price rather than its $460,000 Fair Market Value on the Statement of Financial Position.',
        ],
        misconception: 'Examinees frequently divide the Emergency Fund by Total Monthly Spending (including discretionary vacations) instead of Monthly Nondiscretionary Expenses, or forget to include employer 401(k) matching dollars inside the Savings Rate numerator.',
        dataRows: [
          ['Liquidity & Emergency', 'Emergency Fund = Liquid Cash / Monthly Nondiscretionary Expenses (3 mo dual stable; 6 mo single/variable)', 'Counting illiquid 401(k) balances or home equity inside the emergency reserve'],
          ['Housing Ratios 28%/36%', 'Front-End (HR1) = PITI / Gross Income <= 28% · Back-End (HR2) = (PITI + Other Debt) / Gross Income <= 36%', 'Using net after-tax income instead of gross income in the 28%/36% denominator'],
          ['Savings & Net Worth', 'Net Worth = FMV Assets - Liabilities · Savings Rate = (Client + Employer Contributions) / Gross Income', 'Recording real estate or stock holdings at original cost basis on a personal balance sheet'],
        ],
        retrieval: [
          'Explain how a single $10,000 cash down payment toward a $50,000 vehicle financed with a $40,000 loan affects Assets, Liabilities, and Net Worth on the day of purchase.',
          'Contrast which household profiles justify a 3-month versus a 6-month emergency fund benchmark and identify which accounts qualify as Cash Equivalents.',
        ],
        transfer: 'Check the denominator on every ratio: Emergency Fund uses Nondiscretionary Monthly Expenses; Housing 28%/36% and Savings Rate use GROSS income; Consumer Debt uses NET income.',
        check: {
          prompt: 'Which denominator is required when computing both the 28% front-end and 36% back-end household housing debt benchmarks?',
          choices: [
            'Gross monthly income',
            'Net after-tax take-home wages',
            'Monthly nondiscretionary living outlays',
            'Discretionary net cash flow surplus',
          ],
          answerIndex: 0,
          rationale: 'Both Housing Ratio 1 (PITI <= 28%) and Housing Ratio 2 (PITI + recurring debt <= 36%) measure debt obligations strictly as a percentage of Gross Monthly Income.',
        },
      },
      {
        heading: 'Education Funding — 529 Plans, Coverdell ESA, UTMA/UGMA, FAFSA Student Aid Index & AOTC/LLC Tax Credits',
        keyTerms: ['529 five-year gift superfunding', 'Coverdell ESA 2000 limit', 'UTMA irrevocable minor ownership', 'FAFSA Student Aid Index weighting', 'AOTC vs LLC tax credits'],
        content: 'Comprehensive education planning coordinates multi-year tuition inflation TVM projections (computing the inflation-adjusted real rate r_real = [(1 + r_inv) / (1 + i_tuition)] - 1) with tax-advantaged vehicles, financial aid formulas, and tax credits. Section 529 Plans offer tax-deferred growth, tax-free qualified withdrawals (college tuition/fees/room/board/books, up to $10,000/yr K-12 tuition, up to $10,000 lifetime student loan repayment, and up to $35,000 lifetime beneficiary Roth IRA rollover for accounts open >= 15 years subject to annual IRA limits), NO donor MAGI phase-out, high owner control, and 5-year gift-tax superfunding (5 * annual gift exclusion = $95,000 single / $190,000 married split at $19,000—with pro-rata estate add-back if the donor dies during the 5-year window). Coverdell ESAs allow $2,000/year per beneficiary (subject to MAGI phase-outs) with broad K-12 expenses and self-directed investments, requiring full use by age 30 (unless special needs). UTMA/UGMA custodial accounts are irrevocable gifts taxed under Kiddie Tax rules that transfer control to the child at state majority age (18–21). On the FAFSA Student Aid Index (SAI), parent-owned 529 plans are assessed lightly as a parent asset (max 5.64%), whereas student-owned UTMA/UGMA accounts are assessed harshly at 20% (and grandparent-owned 529 distributions are no longer counted as untaxed student income under FAFSA Simplification). Federal education credits forbid double-dipping on the same expenses: the American Opportunity Tax Credit (AOTC) provides up to $2,500 per eligible student (100% of first $2,000 + 25% of next $2,000; 40% refundable up to $1,000; first 4 years of undergrad, >= half-time, no felony drug bar), whereas the Lifetime Learning Credit (LLC) provides 20% of up to $10,000 ($2,000 max per TAX RETURN, nonrefundable, unlimited years including graduate/continuing courses).',
        examples: [
          'A $50,000 parent-owned 529 raises FAFSA SAI by at most $50,000 * 5.64% = $2,820, whereas a $50,000 student UTMA raises SAI by $50,000 * 20% = $10,000—a $7,180 financial aid penalty.',
          'Paying $3,200 of qualified freshman tuition generates an AOTC of 100%($2,000) + 25%($1,200) = $2,300 (with up to 40% refundable if tax liability is zero).',
          'A donor who makes a $95,000 5-year 529 superfunding gift and passes away in Year 3 must include 2/5 ($38,000) of the gift back into their federal gross estate.',
        ],
        nonExamples: [
          'Claiming both the AOTC and tax-free 529 distributions for the exact same $4,000 tuition bill—IRS coordination rules strictly prohibit double-dipping; carve out $4,000 of tuition for AOTC first and pay the remaining expenses from the 529.',
          'Allowing a parent to reclaim funds from a child\'s UTMA account when the child decides not to attend college—UTMA transfers are irrevocable legal gifts owned by the minor.',
        ],
        misconception: 'Examinees routinely forget that AOTC is calculated PER STUDENT (up to $2,500 each, 40% refundable) while the Lifetime Learning Credit is capped at $2,000 PER TAX RETURN (nonrefundable), and often misapply the 20% student FAFSA weighting to parent-owned 529s.',
        dataRows: [
          ['529 vs. Coverdell vs. UTMA', '529: no MAGI cap, 5-yr gift avg, 5.64% SAI, $35k Roth · ESA: $2k cap, age 30 · UTMA: irrevocable, 20% SAI', 'Treating parent-owned 529 assets as student assets assessed at 20% on FAFSA'],
          ['AOTC vs. LLC Credits', 'AOTC: $2,500/student (100% first $2k + 25% next $2k, 40% refundable, 4 yrs) · LLC: $2,000/return (20% of $10k, grad ok)', 'Claiming the $2,000 Lifetime Learning Credit separately for each of three students on one return'],
          ['Non-Qualified 529 Penalty', 'Earnings portion ONLY taxed as ordinary income + 10% penalty (10% penalty waived for scholarships, death, disability)', 'Taxing the entire 529 withdrawal (including after-tax principal contributions) as ordinary income'],
        ],
        retrieval: [
          'Explain how a family coordinates $4,000 of freshman tuition with a 529 plan to maximize the $2,500 AOTC without triggering an IRS double-benefit violation.',
          'Compare the estate-inclusion treatment if a donor dies in Year 3 of a 5-year 529 superfunding election versus dying in Year 6.',
        ],
        transfer: 'Memorize the education numbers: 5.64% Parent 529 vs. 20% Student UTMA; AOTC = $2,500/student (40% refundable, 4 yrs); LLC = $2,000/return (grad/unlimited); 529 = 5-yr superfund & $35k Roth rollover (15 yrs).',
        check: {
          prompt: 'What maximum assessment percentage applies to a parent-owned Section 529 account when calculating the FAFSA Student Aid Index?',
          choices: [
            '5.64%',
            '20.00% student rate',
            '12.50% blended rate',
            '35.00% family rate',
          ],
          answerIndex: 0,
          rationale: 'Parent-owned Section 529 plans are treated as parental assets on the FAFSA and assessed at a maximum rate of 5.64%, far lower than the 20% assessment applied to student-owned UTMA/UGMA accounts.',
        },
      },
      {
        heading: 'Cash/Debt Management, Consumer Protection Laws, Bankruptcy Chapters 7/13 & Psychology of Financial Planning',
        keyTerms: ['TILA FCRA FDCPA EFTA', 'Chapter 7 vs Chapter 13', 'nondischargeable bankruptcy debts', 'behavioral finance cognitive biases', 'client communication money scripts'],
        content: 'Sound household cash and credit counseling protects clients from predatory lending, insolvency, and behavioral sabotage. Federal consumer protection statutes enforce clear boundaries: Truth in Lending Act (TILA / Reg Z) requires APR disclosure and caps unauthorized CREDIT card liability at $50; Electronic Fund Transfer Act (EFTA / Reg E) governs DEBIT/ATM cards ($50 cap if reported within 2 business days, $500 if within 60 days, unlimited thereafter); Fair Credit Reporting Act (FCRA) governs credit bureau accuracy and negative-item reporting limits (7 years general, 10 years Chapter 7 bankruptcy); Equal Credit Opportunity Act (ECOA) bars credit discrimination by race, sex, marital status, or age; and Fair Debt Collection Practices Act (FDCPA) regulates third-party collectors (8 AM–9 PM calls, no harassment). When debt becomes unmanageable, Bankruptcy offers Chapter 7 Liquidation (subject to the Means Test, discharging unsecured credit cards/medical bills while keeping exempt homestead/ERISA retirement assets) or Chapter 13 Wage-Earner Reorganization (3-to-5-year court repayment plan enabling debtors to retain non-exempt homes/cars and cure mortgage arrears). Crucially, student loans (absent undue hardship), child support/alimony, recent income taxes, and fraud/DUI judgments are generally NONDISCHARGEABLE; ERISA qualified plans enjoy unlimited federal protection while Traditional/Roth IRAs carry inflation-adjusted statutory protection. Finally, Psychology of Financial Planning integrates Behavioral Finance (loss aversion, anchoring, mental accounting, confirmation bias, overconfidence, herding, status quo/framing), Klontz Money Scripts (money avoidance, worship, status, vigilance), and active listening / motivational interviewing to sustain behavioral follow-through.',
        examples: [
          'A client discovers a fraudulent $2,400 charge on a credit card and reports it 10 days later; under TILA, maximum statutory liability is capped at $50 (whereas a debit card reported on Day 10 carries up to $500 liability under EFTA).',
          'A homeowner who fell behind on mortgage payments but earns steady wages selects Chapter 13 over Chapter 7 to stop foreclosure and catch up arrears across a 3-to-5-year repayment plan.',
          'A client who refuses to sell a losing stock until it gets back to their $80 purchase price exhibits anchoring and loss aversion (disposition effect), which the CFP professional reframes around forward after-tax opportunity cost.',
        ],
        nonExamples: [
          'Advising a debtor that filing Chapter 7 bankruptcy will wipe out overdue child support and recent federal income tax debt—domestic support obligations and recent tax liabilities survive bankruptcy.',
          'Applying FDCPA third-party debt-collection restrictions to an original lender\'s internal billing staff calling about their own unpaid account—FDCPA governs third-party collection agencies.',
        ],
        misconception: 'Candidates frequently confuse credit card TILA ($50 cap) with debit card EFTA ($50 within 2 days / $500 within 60 days / unlimited after 60 days), or confuse Chapter 7 (liquidation, means test, 10-yr credit report) with Chapter 13 (3-5 yr wage-earner repayment, 7-yr credit report).',
        dataRows: [
          ['Consumer Credit Laws', 'TILA: APR + $50 credit cap · EFTA: debit $50 (2d)/$500 (60d) · FCRA: credit reports · FDCPA: 3rd-party collectors', 'Applying the $50 flat credit card cap to a debit card reported stolen 20 days later'],
          ['Bankruptcy Ch. 7 vs. 13', 'Ch. 7: Means Test liquidation (10-yr credit) · Ch. 13: 3-5 yr repayment, keep home (7-yr) · Child support/taxes survive', 'Assuming Chapter 7 discharges child support, alimony, or routine federal student loans'],
          ['Financial Psychology', 'Loss aversion (pain > gain), Anchoring (past price), Mental accounting (siloed buckets), Confirmation, Money Scripts', 'Confronting emotional biases with raw spreadsheets instead of empathetic reframing & IPS rules'],
        ],
        retrieval: [
          'Compare statutory consumer fraud liability limits under TILA (credit cards) versus EFTA (debit cards) across 2-day, 15-day, and 75-day reporting delays.',
          'Distinguish between Cognitive Errors (e.g., anchoring, mental accounting, framing) and Emotional Biases (e.g., loss aversion, overconfidence, status quo), and note how CFP professionals adapt advice for each.',
        ],
        transfer: 'Split credit vs. debit (TILA $50 vs. EFTA $50/$500/unlimited), Chapter 7 (liquidation + Means Test) vs. Chapter 13 (3-5 yr keep-home plan), and pair every behavioral trap with an IPS/automation antidote.',
        check: {
          prompt: 'Which federal statute caps consumer liability at $50 for unauthorized debit card transfers reported within two business days?',
          choices: [
            'Electronic Fund Transfer Act',
            'Truth in Lending Statute',
            'Fair Credit Reporting Statute',
            'Equal Credit Opportunity Statute',
          ],
          answerIndex: 0,
          rationale: 'The Electronic Fund Transfer Act (EFTA / Regulation E) governs debit cards and electronic transfers, capping liability at $50 if reported within 2 business days and $500 if reported within 60 days.',
        },
      },
    ],
  },
  {
    unit: 2,
    title: 'Chapter 2: Risk Management, Insurance & Income Tax Planning',
    summary: 'Master risk management matrices, life insurance needs analysis (Human Life Value and Needs Approach), term vs. permanent policies and MEC 7-Pay rules, disability own-occ/any-occ and taxation, LTC/health/HSA/COBRA, homeowners 80% coinsurance, auto split limits and umbrella SIR, individual income tax fundamentals, and capital gains netting, wash sales, QBI Section 199A, passive losses, and charitable AGI caps.',
    sections: [
      {
        heading: 'Risk Management Matrix & Life Insurance Needs Analysis (Human Life Value / Needs Approach), Term vs. Permanent & MEC 7-Pay Test',
        keyTerms: ['risk matrix frequency severity', 'human life value vs needs', 'term whole universal variable life', 'MEC 7-pay LIFO taxation', 'Section 79 50k group term'],
        content: 'Risk management classifies exposures across Frequency and Severity: High Frequency / High Severity -> Avoidance; High Frequency / Low Severity -> Reduction (loss control) & Retention; Low Frequency / Low Severity -> Retention (deductibles); Low Frequency / High Severity -> Transfer (insurance). Life insurance sizing uses two primary methods: Human Life Value (HLV, computing the present value of the breadwinner\'s future after-tax earnings net of personal maintenance) and the Needs Approach (summing immediate cash needs, debt payoff, education, and survivor income gaps minus existing liquid/Social Security resources, using Capital Retention = Annual Income Gap / Safe Yield to preserve principal). Policy architecture separates Term Life (pure temporary protection, level/convertible, no cash value) from Permanent Life: Whole Life (fixed premiums, guaranteed cash value, participating mutual dividends), Universal Life (flexible premiums/adjustable death benefit, Option A level vs. Option B increasing), and Variable/VUL (separate-account securities subaccounts, market risk borne by owner). Death benefits are generally income-tax-free under IRC Section 101(a) (absent transfer-for-value), while employer Group Term Life above $50,000 triggers Table I imputed income under Section 79. Non-MEC permanent life policies allow tax-free FIFO withdrawals up to cost basis and policy loans; however, failing the TAMRA 7-Pay Test (overfunding in the first 7 years) permanently reclassifies the policy as a Modified Endowment Contract (MEC), subjecting pre-death withdrawals and loans to LIFO ordinary income taxation PLUS a 10% penalty before age 59 1/2 (though death benefits remain income-tax-free).',
        examples: [
          'A surviving spouse needing $60,000/year indefinitely at a 4.0% safe real return requires Capital Retention principal of $60,000 / 0.04 = $1,500,000.',
          'An executive with $250,000 of employer-paid Group Term Life pays income tax on Table I imputed cost for the $200,000 coverage exceeding the $50,000 Section 79 exclusion.',
          'Taking a $30,000 policy loan at age 52 from a MEC holding $40,000 of gain triggers ordinary income tax on $30,000 PLUS a $3,000 (10%) premature penalty, whereas a non-MEC loan is tax-free while the policy stays in force.',
        ],
        nonExamples: [
          'Treating a Modified Endowment Contract\'s death benefit as taxable ordinary income—MEC status penalizes lifetime LIFO withdrawals and loans, NOT the income-tax-free Section 101(a) death benefit.',
          'Purchasing insurance for high-frequency, low-severity routine losses (such as $100 appliance repairs)—retention via higher deductibles is economically superior to transferring predictable minor losses.',
        ],
        misconception: 'Examinees frequently assume MEC status makes the life insurance death benefit taxable, or forget that mutual whole life policy dividends are a tax-free return of excess premium until cumulative dividends exceed basis.',
        dataRows: [
          ['Risk Matrix Quadrants', 'Low Freq + High Sev = Transfer (Insurance) · High Freq + High Sev = Avoid · Low/Low = Retain', 'Buying low-deductible insurance for high-frequency, low-severity everyday losses'],
          ['Life Policy Taxation', 'Death benefit = tax-free (Sec 101) · Non-MEC = FIFO + tax-free loans · MEC (7-Pay fail) = LIFO + 10% < 59.5', 'Assuming MEC classification destroys the income-tax-free death benefit'],
          ['Needs & Section 79', 'Capital Retention = Income Gap / Return · HLV = PV of net future earnings · Sec 79 = $50k tax-free group term', 'Forgetting to subtract existing liquid/investment assets when calculating the Needs gap'],
        ],
        retrieval: [
          'Contrast how pre-death policy loans and withdrawals are taxed under a standard Whole Life policy versus a Modified Endowment Contract (MEC).',
          'Compare Option A (Level Death Benefit) and Option B (Increasing Death Benefit) inside a Universal Life policy regarding net amount at risk and mortality charges.',
        ],
        transfer: 'Map every risk to Frequency/Severity (Low Freq + High Sev = Insure), separate Non-MEC (FIFO/tax-free loans) from MEC (LIFO + 10% < 59.5, death still tax-free), and deduct $50k under Section 79.',
        check: {
          prompt: 'How are lifetime policy loans taxed when taken at age 50 from a cash-value life contract that failed the 7-Pay Test?',
          choices: [
            'LIFO earnings with 10% penalty',
            'FIFO cost basis completely tax-free',
            'Long-term capital gains without penalty',
            'Tax-free loan unless policy lapses',
          ],
          answerIndex: 0,
          rationale: 'Failing the 7-Pay Test permanently classifies the policy as a Modified Endowment Contract (MEC), taxing lifetime withdrawals and loans on a LIFO (gain-first) ordinary-income basis plus a 10% penalty prior to age 59 1/2.',
        },
      },
      {
        heading: 'Disability Income (Own-Occupation vs. Any-Occupation, Elimination Period, Taxation), Long-Term Care & Health/HSA/COBRA',
        keyTerms: ['own-occupation vs any-occupation', 'elimination period deductible', 'disability benefit taxability rule', 'LTC 2-of-6 ADLs trigger', 'HSA triple tax advantage COBRA'],
        content: 'Disability income (DI) protects a client\'s most valuable asset—earning power. Definition strength determines claim quality: Own-Occupation (strongest—pays full benefits if unable to perform the material duties of one\'s own specialty, even while working elsewhere, essential for surgeons/attorneys), Modified Own-Occupation (unable to perform own occupation AND not gainfully employed), and Any-Occupation (strictest—requires inability to perform any occupation suited by education, training, or experience, similar to Social Security SSDI). The Elimination Period acts as a time deductible (commonly 90–180 days, paired with the household emergency fund; longer elimination periods lower premiums), while key riders include Non-Cancelable (premiums guaranteed fixed) vs. Guaranteed Renewable (rates can rise by class), Residual/Partial Disability, Future Increase Option (FIO), and COLA. Disability benefit taxation follows a clean golden rule: benefits paid from AFTER-TAX employee dollars are 100% TAX-FREE; benefits paid from PRE-TAX or employer-paid dollars are 100% TAXABLE ordinary income (split premiums trigger pro-rata taxation). Long-Term Care (LTC) tax-qualified policies trigger benefits upon inability to perform >= 2 of 6 Activities of Daily Living (bathing, dressing, toileting, transferring, continence, eating) for >= 90 days OR severe cognitive impairment; premiums are deductible up to age-based IRS caps as medical expenses. Health planning integrates High-Deductible Health Plans (HDHPs) paired with Health Savings Accounts (HSAs—triple tax advantage: deductible contributions, tax-free growth, tax-free qualified medical withdrawals; rolls over indefinitely; after age 65 non-medical withdrawals incur ordinary tax without the 20% penalty) and COBRA continuation (employers with >= 20 workers; 18 months for termination/reduced hours, 29 months for SSA disability, 36 months for divorce/death/dependent aging out at up to 102% of premium).',
        examples: [
          'A physician paying $4,200/year in personal after-tax dollars for an individual own-occupation DI policy receives 100% of the $10,000/month disability benefit completely free of federal income tax.',
          'When an employer pays 70% of group DI premiums (tax-free to employee) and the employee pays 30% with after-tax wages, 70% ($3,500) of a $5,000 monthly claim is taxable and 30% ($1,500) is tax-free.',
          'An employee laid off from a 120-person company elects COBRA continuation for up to 18 months at 102% of the full group premium, whereas a divorcing spouse qualifies for up to 36 months.',
        ],
        nonExamples: [
          'Continuing to contribute to a Health Savings Account after enrolling in Medicare Part A or B—Medicare enrollment immediately disqualifies new HSA contributions (existing balances remain usable tax-free).',
          'Assuming an employer-paid group long-term disability plan covering 60% of gross salary replaces 60% of net pay—because employer-paid DI benefits are taxable income, after-tax replacement drops sharply.',
        ],
        misconception: 'Examinees regularly confuse Non-Cancelable DI policies (carrier can NEVER raise premiums or cancel) with Guaranteed Renewable policies (carrier cannot cancel individually but CAN raise premiums for an entire occupational class), and forget the 20% non-qualified HSA penalty before age 65.',
        dataRows: [
          ['DI Definitions & Riders', 'Own-Occ (strongest) > Modified Own-Occ > Any-Occ (SSDI) · Non-Cancelable = fixed rate; Guar Renew = class hike ok', 'Confusing Guaranteed Renewable with Non-Cancelable premium guarantees'],
          ['DI Benefit Tax Rule', 'After-tax employee premium = 100% tax-free benefit · Employer/pre-tax cafeteria premium = 100% taxable benefit', 'Paying group DI premiums pre-tax through Section 125 without realizing benefits become taxable'],
          ['LTC, HSA & COBRA', 'LTC: >=2 of 6 ADLs or cognitive · HSA: HDHP required, triple-tax, 20% pen <65 · COBRA: >=20 staff, 18/29/36 mos', 'Contributing to an HSA after enrolling in Medicare Part A or using an FSA balance for long-term investing'],
        ],
        retrieval: [
          'Explain why paying group disability premiums via a Section 125 pre-tax payroll deduction causes future disability benefits to become taxable income.',
          'List the six Activities of Daily Living (ADLs) and specify the exact triggering threshold for a tax-qualified Long-Term Care policy.',
        ],
        transfer: 'Apply the DI tax mirror ("Deduct/Pre-Tax In = Taxable Out; After-Tax In = Tax-Free Out"), pair LTC with 2-of-6 ADLs, HSA with HDHP + no Medicare, and COBRA with 20+ employees (18/29/36 mos).',
        check: {
          prompt: 'How are monthly disability benefits taxed when an employer pays 100% of group disability premiums as a non-taxable fringe benefit?',
          choices: [
            'Fully taxable ordinary income',
            'Entirely exempt from federal income taxation',
            'Taxed at preferential long-term capital gain rates',
            'Split evenly between taxable income and basis recovery',
          ],
          answerIndex: 0,
          rationale: 'Because the employer paid the disability premiums with pre-tax business dollars not included in the employee\'s W-2 income, 100% of the disability benefit payments are taxable as ordinary income.',
        },
      },
      {
        heading: 'Property & Liability Planning — Homeowners 80% Coinsurance, Auto Split Limits & Personal Umbrella SIR',
        keyTerms: ['homeowners 80% coinsurance formula', 'HO-3 open-perils vs named', 'auto split limits 100-300-50', 'personal umbrella SIR gap', 'replacement cost vs ACV'],
        content: 'Property and casualty planning shields household net worth against catastrophic property loss and tort lawsuits. Homeowners policies follow standard ISO forms: HO-3 (Special Form—most common for single-family homes: open-perils on Dwelling Coverage A & Other Structures B, named-perils on Personal Property Coverage C, Loss of Use D, Personal Liability E, Medical Payments F), HO-4 (Renters), HO-5 (open-perils on BOTH dwelling and personal property), and HO-6 (Condo). Flood and earthquake are strictly excluded from standard HO policies and require separate coverage (NFIP/endorsements). To receive full Replacement Cost (without depreciation) on partial dwelling losses, the homeowner MUST insure the structure for at least 80% of its Replacement Cost Value (excluding land). If underinsured (< 80%), the Coinsurance Penalty formula restricts payment to: [(Coverage Carried / (0.80 * Replacement Cost)) * Loss] - Deductible (never exceeding coverage carried, or paying ACV if greater). Personal Auto Policies (PAP) express split liability limits as Bodily Injury per person / Bodily Injury per accident / Property Damage per accident (e.g., 100/300/50 = $100k per person, $300k per accident total BI, $50k PD), alongside Medical Payments (Part B), Uninsured/Underinsured Motorists (Part C), and Collision vs. Comprehensive/Other-Than-Collision (Part D—theft, hail, deer, falling trees). Personal Umbrella Liability Policies sit atop underlying auto and homeowners liability limits (typically requiring $250k/$500k auto and $300k HO underlying minimums) to provide $1M–$5M+ excess protection plus broader personal-injury coverage (libel, slander, false arrest) subject to a Self-Insured Retention (SIR)—a deductible paid by the insured when the underlying policy provides zero coverage; maintaining underlying limits BELOW the umbrella\'s required minimum creates a dangerous uninsured retention gap.',
        examples: [
          'A home with $500,000 replacement cost requires 80% ($400,000) coverage; carrying only $320,000 on a $100,000 fire loss with a $1,000 deductible pays [($320,000 / $400,000) * $100,000] - $1,000 = $80,000 - $1,000 = $79,000.',
          'Under 100/300/50 auto split limits, if one injured pedestrian wins a $160,000 bodily injury judgment, the insurer pays $100,000 (per-person cap), leaving $60,000 exposed unless an umbrella covers it.',
          'A client carrying a $1M umbrella requiring $250k underlying auto liability who only buys $100k auto liability must personally pay the $150,000 coverage gap on a $650,000 judgment before the umbrella pays $400,000.',
        ],
        nonExamples: [
          'Including the $200,000 market value of the residential land lot inside the 80% Homeowners Replacement Cost calculation—land does not burn down, so coinsurance applies strictly to the dwelling rebuild cost.',
          'Filing a hail-damage or stolen-vehicle claim under Auto Collision coverage—theft, fire, vandalism, hail, glass, and hitting a deer fall under Comprehensive (Other-Than-Collision).',
        ],
        misconception: 'Examinees regularly forget to subtract the deductible AFTER multiplying by the (Carried / Required) coinsurance fraction, or mistakenly think a Personal Umbrella policy drops down to pay an uninsured gap caused by failing to carry required underlying auto limits.',
        dataRows: [
          ['80% Coinsurance Rule', 'Required = 0.80 * Rebuild Cost (excl. land) · Payout = [(Carried / Required) * Loss] - Deductible', 'Including land value in replacement cost or subtracting deductible before coinsurance ratio'],
          ['HO Forms & Auto Parts', 'HO-3 (open dwell/named contents) · HO-5 (open both) · Auto 100/300/50 (BI person/BI acc/PD) · Comp = deer/hail/theft', 'Assuming standard HO-3 policies cover surface flood water or earth movement'],
          ['Umbrella & SIR', 'Excess above required underlying auto/HO limits · SIR applies to perils umbrella covers that underlying excludes (libel)', 'Assuming an umbrella drops down to plug a missing underlying liability limit gap'],
        ],
        retrieval: [
          'Compute the exact claim payment for a $400,000 rebuild-cost home insured for $240,000 experiencing a $40,000 roof fire with a $1,000 deductible.',
          'Contrast when an insured pays a Self-Insured Retention (SIR) under an umbrella policy versus facing an uninsured liability gap.',
        ],
        transfer: 'Run the 80% test immediately ("0.80 * Structure Only -> Ratio * Loss - Deductible"), decode Auto A/B/C as BI-Per-Person / BI-Per-Accident / Property-Damage, and check Umbrella underlying minimums.',
        check: {
          prompt: 'Which ISO homeowners policy form covers both the dwelling structure and personal contents on an open-perils basis?',
          choices: [
            'HO-5 comprehensive form',
            'HO-3 standard special dwelling form',
            'HO-4 tenant renters contents form',
            'HO-6 condominium unit-owners form',
          ],
          answerIndex: 0,
          rationale: 'HO-5 provides open-perils (all-risks except named exclusions) protection on both Dwelling (Coverage A) and Personal Property (Coverage C), whereas HO-3 covers contents on a narrower named-perils basis.',
        },
      },
      {
        heading: 'Individual Income Tax Fundamentals — Filing Status, Gross Income, Above-the-Line Adjustments, Standard vs. Itemized, Marginal vs. Effective Rate & AMT',
        keyTerms: ['above-the-line AGI adjustments', 'standard vs itemized deductions', 'SALT 10k and 7.5% medical floor', 'marginal vs effective tax rate', 'alternative minimum tax ISO preference'],
        content: 'Federal individual income taxation follows the Form 1040 waterfall: Gross Income (wages, business, interest, dividends, capital gains—excluding municipal bond interest, life insurance death proceeds, gifts/inheritances, and IRC Section 121 primary home sale gain exclusion of $250,000 single / $500,000 MFJ when owned and used 2 of the past 5 years) minus Above-the-Line Adjustments (deductible Traditional IRA, HSA, 1/2 self-employment tax, SE health insurance, SEP/SIMPLE/Solo 401(k), student loan interest up to $2,500) equals Adjusted Gross Income (AGI). Taxpayers then deduct the GREATER of the Standard Deduction or Itemized Deductions (medical expenses exceeding 7.5% of AGI; State and Local Taxes SALT capped at $10,000; mortgage interest on up to $750,000 acquisition debt; charitable gifts) minus the Section 199A QBI deduction to reach Taxable Income. Filing status hierarchy favors Married Filing Jointly (widest brackets, highest standard deduction) and Qualifying Surviving Spouse (2 years post-death with dependent child), followed by Head of Household (unmarried, pays > 50% upkeep for qualifying dependent), Single, and Married Filing Separately (narrowest brackets, phase-out penalties). Planners strictly separate Marginal Tax Rate (rate on the NEXT dollar of income/deduction—used for all incremental tax decisions) from Effective/Average Tax Rate (Total Tax / Taxable or Total Income), and remember a $1 Tax Credit cuts tax dollar-for-dollar (superior to a $1 deduction worth $1 * Marginal Rate). Finally, the Alternative Minimum Tax (AMT) operates as a parallel calculation adding back preference items—most notably the bargain element upon exercising Incentive Stock Options (ISOs) when shares are held past year-end, private activity municipal bond interest, and SALT—requiring the taxpayer to pay the higher of Regular Tax or Tentative Minimum Tax.',
        examples: [
          'A taxpayer with $120,000 AGI and $13,000 in unreimbursed medical bills deducts only the amount exceeding 7.5% of AGI ($9,000): $13,000 - $9,000 = $4,000 itemized medical deduction.',
          'In the 32% marginal bracket, a $2,000 tax credit slashes federal tax by the full $2,000, whereas a $2,000 itemized deduction saves only $2,000 * 32% = $640.',
          'A married couple selling their primary home of 6 years for a $620,000 capital gain excludes $500,000 under Section 121 and pays long-term capital gains tax only on the remaining $120,000.',
        ],
        nonExamples: [
          'Deducting charitable contributions or mortgage interest above the line to reduce AGI—both are below-the-line itemized deductions that yield zero incremental tax benefit if the taxpayer takes the standard deduction.',
          'Using the client\'s 18% Effective Tax Rate to calculate tax savings from a $10,000 deductible Traditional IRA contribution—incremental deductions always save tax at the Marginal Tax Rate (e.g., 24% = $2,400).',
        ],
        misconception: 'Examinees frequently confuse Above-the-Line adjustments (which reduce AGI and remain usable WITH the standard deduction) with Itemized deductions, or forget that exercising ISOs and holding the shares creates an AMT preference adjustment on the bargain spread.',
        dataRows: [
          ['Form 1040 Waterfall', 'Gross Income - Adjustments = AGI · AGI - Max(Std, Itemized) - QBI = Taxable Income · Tax - Credits = Tax Due', 'Putting HSA or 1/2 SE tax inside itemized deductions instead of above-the-line adjustments'],
          ['Key Thresholds', 'Medical > 7.5% AGI · SALT <= $10,000 · Mortgage <= $750k acq debt · Sec 121 Home Sale: $250k/$500k (2 of 5 yrs)', 'Allowing home equity loan interest used for vacations/credit cards as deductible mortgage interest'],
          ['Rates & AMT Triggers', 'Marginal = next-dollar rate (planning) · Effective = total tax / income · AMT add-backs: ISO bargain spread, PABs', 'Using Effective Tax Rate instead of Marginal Tax Rate to value a deduction or Roth conversion'],
        ],
        retrieval: [
          'Explain why lowering AGI via an above-the-line HSA or SEP contribution often produces a cascading tax benefit beyond the marginal rate alone.',
          'Contrast how exercising and holding Incentive Stock Options (ISOs) affects Regular Taxable Income versus Alternative Minimum Taxable Income (AMTI).',
        ],
        transfer: 'Trace every item on the 1040 ladder (Above-the-Line vs. Itemized vs. Credit), price incremental choices at the Marginal Rate, and flag ISO exercise-and-hold as the classic CFP AMT trigger.',
        check: {
          prompt: 'Which equity-compensation event creates an immediate Alternative Minimum Tax preference adjustment even without triggering regular taxable income?',
          choices: [
            'Exercising ISOs and holding shares',
            'Selling nonqualified stock options at vest',
            'Receiving vested restricted stock units',
            'Holding unexercised incentive option grants',
          ],
          answerIndex: 0,
          rationale: 'Exercising Incentive Stock Options (ISOs) and holding the shares past December 31 creates no regular taxable income, yet the bargain spread (FMV minus strike price) is a direct AMT adjustment.',
        },
      },
      {
        heading: 'Investment & Business Tax Planning — Short/Long-Term Capital Gains Netting, Wash Sales, QBI Section 199A (20%), Passive Losses & Charitable Deduction AGI Caps (60%/30%)',
        keyTerms: ['capital gains netting 3k cap', '30-day wash sale basis', 'Section 199A QBI 20% deduction', 'passive activity loss 25k rental', 'charitable AGI caps 60% 30%'],
        content: 'Advanced CFP tax planning optimizes investment realization, pass-through business income, and charitable giving. Capital gains and losses follow strict two-stage netting: net Short-Term (<= 1 year, taxed at ordinary rates) separately from Long-Term (> 1 year, preferential 0%/15%/20% rates plus 3.8% NIIT above $200k single / $250k MFJ MAGI), then net the opposite-sign results together. Net capital losses offset up to $3,000 of ordinary income per year ($1,500 MFS) with unlimited carryforward (retaining ST/LT character—never carried back by individuals). Under the Wash-Sale Rule, selling a security at a loss and buying a substantially identical security within 30 days BEFORE or AFTER the sale (61-day window—including inside an IRA!) disallows the current loss and adds it to the replacement lot\'s cost basis (tacking the holding period). Pass-through business owners (Sole Props, Partnerships, S-Corps—never C-Corps) may claim the Section 199A Qualified Business Income (QBI) deduction equal to 20% of the LESSER of QBI or Taxable Income before QBI/net capital gains; above statutory taxable-income thresholds, W-2 wage/UBIA property limits apply and Specified Service Trades or Businesses (SSTBs—law, health, accounting, financial services, consulting, athletics, NOT engineering/architecture) phase out completely. Passive Activity Losses (PALs—limited partnerships and rental real estate) offset ONLY passive income (suspended until full taxable disposition), EXCEPT the $25,000 Active Participation Rental Allowance (phasing out $1 for every $2 of MAGI between $100,000 and $150,000). Charitable itemized deductions to public charities are capped at 60% of AGI for Cash and 30% of AGI for Appreciated LTCG Property (> 1 year, deducted at FMV without recognizing gain), with a 5-year carryforward (private non-operating foundations cap at 30% cash / 20% LTCG).',
        examples: [
          'Netting $8,000 STCG, -$14,000 STCL (net -$6,000 STCL) against $12,000 LTCG, -$2,000 LTCL (net +$10,000 LTCG) produces a final Net Long-Term Capital Gain of +$4,000.',
          'A taxpayer with $120,000 MAGI who actively participates in rental real estate loses 50% * ($120,000 - $100,000) = $10,000 of the $25,000 allowance, deducting up to $15,000 against ordinary income.',
          'Donating $70,000 of appreciated stock held 5 years (basis $20,000) to a public university on $200,000 AGI yields a $60,000 current deduction (30% AGI cap) with $10,000 carried forward up to 5 years—while permanently avoiding capital gains tax on the $50,000 appreciation.',
        ],
        nonExamples: [
          'Claiming the Section 199A QBI 20% deduction on C-Corporation dividends or W-2 employee wages—QBI applies strictly to qualified domestic pass-through business profits.',
          'Donating depreciated stock (worth $15,000, cost basis $40,000) directly to charity—always SELL loss stock first to harvest the $25,000 capital loss and donate the $15,000 cash proceeds instead.',
        ],
        misconception: 'Examinees frequently forget that engineering and architecture are explicitly EXEMPT from the Section 199A SSTB phase-out, or forget that purchasing a substantially identical security inside an IRA within 30 days of a taxable loss permanently destroys (rather than defers) the disallowed wash-sale loss.',
        dataRows: [
          ['Cap Gains & Wash Sales', 'Net ST, net LT, then cross-net · Max $3,000 ordinary loss/yr (indef carryforward) · Wash Sale = +/- 30 days (basis add-on)', 'Carrying individual capital losses backward to prior years or ignoring pre-sale 30-day purchases'],
          ['QBI 199A & Passive Loss', 'QBI = 20% of min(QBI, TI-cap gains); SSTB phase-out (Eng/Arch exempt) · Rental $25k phases out $100k-$150k MAGI', 'Classifying engineering/architecture as SSTBs or applying QBI to C-Corp profits'],
          ['Charitable AGI Caps', 'Public Charity: Cash 60% AGI · Appreciated LTCG Property 30% AGI (FMV, 5-yr carryforward) · Sell loss stock first', 'Donating loss property directly to charity and forfeiting the harvestable capital loss'],
        ],
        retrieval: [
          'Trace the exact tax outcome when an investor harvests a $4,000 loss on an index ETF on December 10 and repurchases the identical ETF on December 28 for $26,000.',
          'Explain why a high-bracket donor should gift long-term appreciated stock to a public charity (30% AGI cap) rather than selling it and gifting cash, yet do the exact opposite for depreciated stock.',
        ],
        transfer: 'Keep the four tax caps sharp: $3,000 net capital loss; +/- 30-day Wash Sale; 20% QBI (SSTB excludes Eng/Arch); $100k–$150k Rental $25k phase-out; 60% Cash / 30% LTCG Public Charity (5-yr carryforward).',
        check: {
          prompt: 'Which maximum AGI percentage limits an itemized deduction for donating long-term appreciated stock directly to a public charity?',
          choices: [
            '30% of AGI',
            '60% of AGI ceiling',
            '20% of AGI ceiling',
            '50% of AGI ceiling',
          ],
          answerIndex: 0,
          rationale: 'Donating appreciated long-term capital gain property (held > 1 year) at Fair Market Value to a public charity is capped at 30% of AGI (versus 60% for cash), with a 5-year carryforward.',
        },
      },
    ],
  },
  {
    unit: 3,
    title: 'Chapter 3: Investment Planning & Retirement Savings / Income Planning',
    summary: 'Master Modern Portfolio Theory, systematic vs. unsystematic risk, Sharpe/Treynor/Jensen\'s Alpha and duration, tax-efficient asset location, tax-loss harvesting, bond laddering and Fisher real return, employer qualified plans (401(k)/403(b)/457(b), DB/Cash Balance, ADP/ACP, Top-Heavy, vesting, SEP/SIMPLE), Traditional/Roth IRA pro-rata and NUA rules, and Social Security FRA/early/delayed/provisional-income math, RMDs, and sustainable withdrawals.',
    sections: [
      {
        heading: 'Asset Allocation, Modern Portfolio Theory, Systematic vs. Unsystematic Risk, Beta, Standard Deviation, Sharpe, Treynor, Jensen\'s Alpha & Duration',
        keyTerms: ['MPT efficient frontier correlation', 'systematic vs unsystematic risk', 'Sharpe vs Treynor vs Alpha', 'R-squared diversification gauge', 'modified duration convexity'],
        content: 'Portfolio architecture balances risk-adjusted return across asset classes through Modern Portfolio Theory (MPT). Combining securities with low or negative correlation (-1.0 to +1.0) shifts portfolios northwest onto the Efficient Frontier, eliminating Unsystematic Risk (company-specific, business, financial, call risk) while leaving Systematic Risk (market, interest-rate, inflation/purchasing-power, reinvestment, currency risk—measured by Beta). Selecting the right performance metric requires inspecting R-Squared (coefficient of determination = correlation^2): when a portfolio is NOT well-diversified (low R^2 < 0.70), use the Sharpe Ratio = (R_p - R_f) / Standard Deviation (total risk); when well-diversified (high R^2 >= 0.70), use the Treynor Ratio = (R_p - R_f) / Beta (systematic risk) and Jensen\'s Alpha = R_p - [R_f + Beta*(R_m - R_f)] (excess return above CAPM SML). Fixed income interest-rate risk is quantified by Modified Duration: approximate % price change = -Modified Duration * Delta Yield (duration rises with longer maturity, lower/zero coupons, and lower market yields), while positive Convexity cushions price drops and amplifies rallies on non-callable bonds (whereas callable bonds exhibit negative convexity when rates drop).',
        examples: [
          'A portfolio returning 12.0% with R_f = 4.0%, Standard Deviation = 16.0%, and Beta = 0.80 yields Sharpe = (12 - 4)/16 = 0.50 and Treynor = (12 - 4)/0.80 = 10.0.',
          'With correlation r = 0.90 against the S&P 500, R-Squared = 0.90^2 = 81% (high diversification -> Treynor and Jensen\'s Alpha are statistically reliable).',
          'A non-callable Treasury bond with Modified Duration of 7.0 years drops approximately -7.0 * (+1.50%) = -10.5% when market yields jump +150 bps.',
        ],
        nonExamples: [
          'Using Treynor Ratio or Jensen\'s Alpha to evaluate a concentrated 4-stock technology portfolio with R-Squared of 0.35—low R^2 signals heavy unsystematic risk, so Sharpe Ratio (total risk) must be used.',
          'Claiming broad global equity diversification eliminates systematic market risk—diversification removes unsystematic risk only.',
        ],
        misconception: 'Examinees frequently forget the R-Squared gating rule separating Sharpe (total risk / low R^2) from Treynor & Alpha (systematic risk / high R^2 >= 0.70), or forget that zero-coupon bonds carry the longest Macaulay duration (equal to maturity) and zero reinvestment risk.',
        dataRows: [
          ['Risk Decomposition', 'Total Risk (SD) = Systematic (Beta: market, rate, inflation) + Unsystematic (diversifiable: business, credit)', 'Claiming diversification removes interest-rate or systematic market beta risk'],
          ['Performance Ratios', 'Sharpe = (Rp-Rf)/SD (low R^2) · Treynor = (Rp-Rf)/Beta (high R^2) · Alpha = Rp - CAPM (high R^2)', 'Applying Treynor or Alpha when R-Squared is low (< 0.70)'],
          ['Bond Duration Rules', '% dP approx -ModDur * dY · Higher Duration: Longer maturity, lower/zero coupon, lower YTM · Callable = neg convexity', 'Assuming higher-coupon bonds have greater duration sensitivity than zero-coupon bonds'],
        ],
        retrieval: [
          'Explain why R-Squared determines whether a CFP professional relies on the Sharpe Ratio versus the Treynor Ratio and Jensen\'s Alpha.',
          'Compare how interest-rate risk and reinvestment-rate risk move in opposite directions for a coupon-paying bondholder versus a zero-coupon STRIPS investor.',
        ],
        transfer: 'Check R-Squared first (< 0.70 -> Sharpe/SD; >= 0.70 -> Treynor/Alpha/Beta), verify zero-coupon = max duration + zero reinvestment risk, and compute dP% = -ModDur * dY.',
        check: {
          prompt: 'Which performance measure is most appropriate for ranking a concentrated five-stock portfolio with an R-squared of 0.32?',
          choices: [
            'Sharpe ratio',
            'Treynor systematic reward index',
            'Jensen excess alpha statistic',
            'Capital market beta slope',
          ],
          answerIndex: 0,
          rationale: 'Because an R-squared of 0.32 indicates substantial unsystematic risk, the Sharpe Ratio—which divides excess return by total volatility (Standard Deviation)—is the proper performance metric rather than Beta-based Treynor or Alpha.',
        },
      },
      {
        heading: 'Tax-Efficient Investing — Asset Location, Tax-Loss Harvesting, Bond Laddering & Inflation-Adjusted Real Return',
        keyTerms: ['tax-aware asset location', 'tax-loss harvesting swap', 'bond laddering barbell immunization', 'exact Fisher real return', 'tax-equivalent municipal yield'],
        content: 'Maximizing client terminal wealth depends on after-tax, inflation-adjusted real returns—not headline pre-tax performance. Tax-Aware Asset Location places tax-inefficient, high-ordinary-income assets (taxable corporate/high-yield bonds, REITs distributing ordinary dividends, TIPS generating phantom inflation income, actively traded high-turnover funds) inside Tax-Deferred accounts (Traditional IRA/401(k)), places highest-expected-growth equities inside Tax-Free Roth accounts (capturing tax-free compounding with no owner RMDs), and holds tax-efficient assets (broad equity index ETFs with qualified dividends and LTCG deferral, plus federally tax-exempt Municipal Bonds) inside Taxable Brokerage accounts. Tax-Loss Harvesting systematically sells depreciated taxable lots to offset short-term/long-term capital gains plus up to $3,000 of ordinary income while immediately redeploying into a correlated but NOT substantially identical ETF (e.g., S&P 500 -> Russell 1000) to avoid the 30-day Wash-Sale trap while maintaining market exposure. Fixed-income structures include Bond Laddering (equal maturities spaced annually to balance reinvestment and rate risk while supplying predictable liquidity), Barbells (short + long maturities), Bullets (clustered around a single target liability date), and Duration Immunization (matching portfolio Macaulay Duration to the client\'s exact time horizon so price risk and reinvestment risk cancel out). Finally, compare bonds across tax brackets via Tax-Equivalent Yield TEY = Muni Yield / (1 - Marginal Tax Rate) and preserve purchasing power via exact Fisher Real Return = [(1 + Nominal Return) / (1 + Inflation Rate)] - 1.',
        examples: [
          'Moving $200,000 of REITs and taxable high-yield bonds into a Traditional IRA while shifting $200,000 of broad S&P 500 ETFs and municipal bonds into a taxable brokerage account preserves the exact same household asset allocation while slashing annual tax drag.',
          'At a 35% federal marginal bracket, a 3.85% municipal bond delivers a Tax-Equivalent Yield of 3.85% / (1 - 0.35) = 5.92%, beating a 5.50% taxable corporate bond.',
          'A portfolio earning 9.0% nominal return amid 3.0% inflation delivers an exact Fisher real return of (1.09 / 1.03) - 1 = 5.83% (not simply 6.00%).',
        ],
        nonExamples: [
          'Holding municipal bonds inside a Traditional IRA or 401(k)—sheltering already tax-free municipal interest converts future distributions into ordinary income while sacrificing yield.',
          'Harvesting a loss on an S&P 500 mutual fund and buying a different issuer\'s identical S&P 500 ETF the next day—the IRS treats virtually identical index trackers as substantially identical under wash-sale scrutiny unless tracking distinct indexes.',
        ],
        misconception: 'Examinees often confuse Asset Allocation (the household mix of stocks/bonds/cash across all accounts) with Asset Location (which tax bucket—Taxable, Traditional, or Roth—holds each asset class), or forget that Immunization matches Macaulay Duration—NOT maturity—to the investment horizon.',
        dataRows: [
          ['Asset Location Map', 'Tax-Deferred: Corp/HY bonds, REITs, TIPS · Roth: High-growth equities · Taxable: Index ETFs, Munis, Low-turnover', 'Placing tax-exempt municipal bonds inside a Traditional IRA or high-turnover REITs in taxable'],
          ['Bond Strategies', 'Ladder = spaced liquidity · Barbell = short+long · Bullet = single date · Immunization = Macaulay Duration = Horizon', 'Matching bond maturity instead of Macaulay Duration to immunize a coupon bond portfolio'],
          ['TEY & Real Return', 'TEY = Muni Yield / (1 - t) · After-Tax Yield = Taxable * (1 - t) · Exact Real Return = [(1 + r)/(1 + i)] - 1', 'Subtracting inflation linearly when exact Fisher real return choices are provided'],
        ],
        retrieval: [
          'Explain why placing TIPS and REITs inside a Traditional IRA while keeping municipal bonds and index ETFs in a taxable account improves after-tax wealth without changing total portfolio risk.',
          'Describe how a Duration-Immunized bond portfolio protects a client funding a fixed tuition payment due in exactly 6.0 years regardless of a parallel interest-rate shift.',
        ],
        transfer: 'Route assets by tax drag (Ordinary/Phantom -> Traditional; Highest Growth -> Roth; Index ETFs/Munis -> Taxable), match Macaulay Duration = Horizon for immunization, and compute exact Fisher real return.',
        check: {
          prompt: 'Which portfolio holding is most appropriately positioned inside a tax-deferred Traditional IRA rather than a taxable brokerage account?',
          choices: [
            'High-yield corporate bonds',
            'Federally tax-exempt municipal bonds',
            'Buy-and-hold broad index ETFs',
            'Low-turnover qualified dividend equities',
          ],
          answerIndex: 0,
          rationale: 'High-yield corporate bonds generate regular ordinary taxable interest, making them prime candidates for tax-deferred Traditional IRAs, whereas municipal bonds and low-turnover index ETFs belong in taxable accounts.',
        },
      },
      {
        heading: 'Employer Qualified Plans — 401(k)/403(b)/457(b), Defined Benefit/Cash Balance, Top-Heavy/ADP-ACP Testing, Vesting & SEP/SIMPLE',
        keyTerms: ['401k 403b 457b plan rules', 'defined benefit vs cash balance', 'ADP ACP and top-heavy 60%', '3yr cliff 2-6yr graded vesting', 'SEP 20% net vs SIMPLE 25%'],
        content: 'Employer retirement plans divide into Defined Contribution (DC—employee bears investment risk; favors younger workers; 401(k), Profit-Sharing, Money Purchase, ESOP, 403(b) for nonprofits/public schools, Governmental 457(b) with NO 10% early-withdrawal penalty upon separation and separate deferral bucket!) and Defined Benefit (DB—employer bears investment risk and guarantees a formula benefit; favors older, high-income business owners close to retirement; Cash Balance hybrid plans maintain hypothetical accounts with guaranteed pay + interest credits). ERISA nondiscrimination and protection rules strictly enforce: Minimum Vesting for employer matching/profit-sharing in DC plans (3-Year Cliff or 2-to-6-Year Graded—employee deferrals are ALWAYS 100% immediately vested; DB plans allow 5-Year Cliff or 3-to-7-Year Graded); Top-Heavy Testing (triggered when Key Employees hold > 60% of plan assets, mandating accelerated 3-yr cliff / 2-6 yr graded vesting and 3% minimum DC / 2% DB non-key contributions); and ADP/ACP Testing restricting Highly Compensated Employee (HCE) 401(k) deferral averages relative to Non-HCEs (NHCE < 2% -> 2x; NHCE 2%–8% -> NHCE + 2%; NHCE > 8% -> 1.25x)—bypassed cleanly via a Safe Harbor 401(k) (3% nonelective or 4% basic match, 100% immediately vested). For small businesses, SEP-IRAs are employer-only discretionary up to 25% of W-2 pay (effectively 20% of net self-employment earnings after 1/2 SE tax), 100% immediate vesting, establishable up to tax-filing deadline plus extensions; SIMPLE IRAs (<= 100 employees) require 100% immediate vesting, mandatory 2% nonelective or 3% match, and enforce a harsh 25% early-withdrawal penalty within the FIRST 2 YEARS of participation.',
        examples: [
          'If NHCEs average 4.0% deferrals in a non-Safe Harbor 401(k), the ADP test caps HCE average deferrals at 4.0% + 2.0% = 6.0% (whereas NHCE 1.5% caps HCEs at 2 * 1.5% = 3.0%).',
          'A 56-year-old solo consultant with high stable cash flow seeking $180,000+ in annual tax-deductible retirement contributions should pair a Cash Balance / Defined Benefit plan with a Solo 401(k).',
          'A participant withdrawing $16,000 from a SIMPLE IRA 14 months after first participation at age 45 pays ordinary income tax PLUS a 25% ($4,000) early-withdrawal penalty.',
        ],
        nonExamples: [
          'Applying the 3-year cliff vesting schedule to an employee\'s own 401(k) salary deferrals or Safe Harbor employer match—both employee deferrals and Safe Harbor contributions are ALWAYS 100% immediately vested.',
          'Combining a Governmental 457(b) deferral limit with a 403(b) deferral limit—governmental 457(b) plans have a SEPARATE annual deferral cap, allowing dual-eligible public/hospital workers to double-defer.',
        ],
        misconception: 'Examinees frequently mix up DC vesting (3-yr cliff / 2-6 yr graded) with DB vesting (5-yr cliff / 3-7 yr graded), or forget that self-employed SEP-IRA contributions cap at 20% of net adjusted Schedule C earnings (not 25%) because the contribution itself reduces the calculation base.',
        dataRows: [
          ['DC vs. DB & 457(b)', 'DC: worker bears risk (younger) · DB/Cash Balance: employer bears risk (older owners) · Gov 457(b): NO 10% pen & separate cap', 'Applying the 10% early-withdrawal penalty to a separated worker\'s governmental 457(b) distribution'],
          ['Vesting & Testing', 'DC: 3-yr cliff / 2-6 graded · DB: 5-yr cliff / 3-7 graded · Top-Heavy > 60% Key · ADP: 2x (<2%), +2% (2-8%), 1.25x (>8%)', 'Subjecting Safe Harbor 401(k) contributions or employee deferrals to a 6-year graded vesting schedule'],
          ['SEP vs. SIMPLE IRA', 'SEP: employer-only, 25% W-2 / 20% net SE, 100% vested · SIMPLE (<=100 staff): 2% or 3% match, 25% pen first 2 yrs', 'Using 25% instead of 20% of net self-employment earnings for a sole proprietor\'s maximum SEP'],
        ],
        retrieval: [
          'Explain why a 58-year-old physician with two young staff members benefits far more from a Cash Balance Defined Benefit plan than a standalone SEP-IRA.',
          'Compare Safe Harbor 401(k) employer match vesting requirements against traditional Profit-Sharing employer contribution vesting limits.',
        ],
        transfer: 'Anchor the plan numbers: DC 3/2-6 vs. DB 5/3-7; Top-Heavy > 60%; ADP (2x / +2% / 1.25x); Gov 457(b) = 0% early penalty + double deferral; SEP = 20% net SE; SIMPLE = 25% penalty < 2 yrs.',
        check: {
          prompt: 'Which vesting ceiling governs employer profit-sharing contributions inside a standard non-Safe-Harbor Defined Contribution 401(k) plan?',
          choices: [
            '3-year cliff or 2-to-6-year graded',
            '5-year cliff or 3-to-7-year graded schedule',
            'Immediate 100% vesting on all employer matches',
            '7-year cliff or 4-to-10-year graded schedule',
          ],
          answerIndex: 0,
          rationale: 'Under ERISA/PPA rules, employer matching and non-elective contributions in Defined Contribution plans must vest at least as fast as a 3-year cliff or 2-to-6-year graded schedule (whereas 5-year cliff / 3-to-7-year graded applies to Defined Benefit plans).',
        },
      },
      {
        heading: 'Individual Retirement Accounts — Traditional IRA Deductibility, Roth IRA Contributions/Conversions, 5-Year Rules, Pro-Rata Aggregation & NUA',
        keyTerms: ['Traditional IRA active participant', 'Roth IRA two 5-year clocks', 'backdoor Roth pro-rata rule', 'Net Unrealized Appreciation NUA', 'qualified charitable distribution QCD'],
        content: 'Individual Retirement Account planning turns on active-participant deductibility, Roth ordering and 5-year clocks, pro-rata aggregation, and employer-stock NUA elections. Traditional IRA contributions are 100% deductible if NEITHER spouse is an active participant in a workplace plan; if covered (or spousal-covered), deductibility phases out by MAGI (while non-deductible contributions remain permitted on Form 8606 with zero income ceiling). Roth IRA direct contributions face MAGI phase-outs, have NO owner RMDs, and distribute in favorable ordering: (1) Regular Contributions (always tax- and penalty-free), (2) Conversion Principal (FIFO by year; subject to a separate 5-year 10% recapture penalty clock PER CONVERSION if under age 59 1/2), and (3) Earnings (tax- and penalty-free ONLY after age 59 1/2 / death / disability / $10k first home AND satisfying ONE unified 5-year tax-year clock starting Jan 1 of the first Roth contribution/conversion year). Executing a "Backdoor Roth" conversion triggers the IRS Pro-Rata Aggregation Rule: ALL Traditional, Rollover, SEP, and SIMPLE IRAs are aggregated on December 31 of the conversion year (excluding 401(k)s!), making the non-taxable fraction equal Total Nondeductible Basis / Total Dec 31 Combined IRA Balance. Separately, Net Unrealized Appreciation (NUA) lets employees holding highly appreciated employer stock inside a 401(k)/ESOP execute a lump-sum distribution (after a triggering event: separation, age 59 1/2, death, or disability), paying ordinary income tax ONLY on the stock\'s original cost basis while deferring tax on the NUA until sale—when the NUA is taxed at preferential Long-Term Capital Gains rates (and exempted from the 3.8% NIIT, though without step-up in basis on the NUA at death).',
        examples: [
          'A client with $20,000 nondeductible IRA basis and $80,000 pre-tax Rollover IRA ($100,000 combined Dec 31 balance) converts $25,000 to Roth: 20% ($5,000) is tax-free basis recovery and 80% ($20,000) is taxable ordinary income.',
          'Rolling an $80,000 pre-tax Traditional IRA UP into a current employer\'s 401(k) before December 31 clears the IRA aggregation denominator, allowing a clean, nearly tax-free Backdoor Roth conversion.',
          'Taking an NUA lump-sum distribution of employer stock with $40,000 basis and $240,000 FMV taxes $40,000 as ordinary income today and taxes the $200,000 NUA at 15% LTCG instead of 32% ordinary rates—saving $34,000.',
        ],
        nonExamples: [
          'Converting a brand-new $7,000 nondeductible Traditional IRA tax-free while leaving a $63,000 pre-tax SEP-IRA untouched on December 31—SEP-IRAs ARE aggregated under the pro-rata rule, making 90% ($6,300) taxable.',
          'Rolling appreciated company stock from a 401(k) into a Traditional IRA before trying to claim NUA—rolling into an IRA permanently forfeits NUA eligibility and converts all future gains into ordinary income.',
        ],
        misconception: 'Examinees regularly forget that SEP and SIMPLE IRAs count inside the December 31 Pro-Rata Aggregation Rule (while 401(k)s do NOT), and confuse the single unified 5-year clock for tax-free Roth earnings with the separate per-conversion 5-year penalty clock for under-59 1/2 conversion withdrawals.',
        dataRows: [
          ['Roth 5-Year Clocks', 'Earnings Clock: ONE 5-yr clock (Jan 1 first Roth) + 59.5/death/disab/$10k · Conversion Clock: SEPARATE 5-yr per conversion (<59.5)', 'Assuming a 50-year-old can withdraw Roth conversion principal penalty-free after 2 years because an older Roth existed'],
          ['Pro-Rata Aggregation', 'Non-Taxable % = Total Basis / Dec 31 (Trad + Rollover + SEP + SIMPLE IRAs) · 401(k)s excluded (reverse rollover clears it)', 'Ignoring existing Rollover or SEP-IRA balances when computing Backdoor Roth taxability'],
          ['NUA Stock Election', 'Lump-sum trigger -> Pay ordinary tax on COST BASIS now; NUA taxed at LTCG upon sale (no 3.8% NIIT; no death step-up on NUA)', 'Rolling company stock into an IRA first or claiming NUA receives a full basis step-up at death'],
        ],
        retrieval: [
          'Calculate the exact taxable portion of a $30,000 Roth conversion when a client holds $15,000 nondeductible basis inside a $150,000 combined Traditional + SEP-IRA balance on December 31.',
          'List the four qualifying triggering events required for an NUA lump-sum distribution and explain why an employee must empty their entire qualified plan balance within a single tax year.',
        ],
        transfer: 'Verify Dec 31 IRA aggregation (Trad + Rollover + SEP + SIMPLE; reverse-roll into 401(k) to clear), separate Roth\'s two 5-year clocks, and lock NUA = Lump-Sum -> Basis Ordinary / NUA LTCG.',
        check: {
          prompt: 'Which retirement account is excluded from the December 31 IRS pro-rata aggregation calculation during a Backdoor Roth IRA conversion?',
          choices: [
            'Employer 401(k) plan',
            'Rollover Traditional IRA account',
            'Self-employed SEP-IRA account',
            'Employer-sponsored SIMPLE IRA',
          ],
          answerIndex: 0,
          rationale: 'The IRS pro-rata rule aggregates all Traditional, Rollover, SEP, and SIMPLE IRAs on December 31, while excluding employer qualified plans such as 401(k)s—which is why reverse-rolling pre-tax IRAs into a 401(k) avoids pro-rata taxation.',
        },
      },
      {
        heading: 'Retirement Income Distribution — Social Security FRA, Early Reduction (5/9%-5/12%), Delayed Credits (+8%/yr), Provisional Income Taxation (50%/85%), RMDs & Safe Withdrawal Strategies',
        keyTerms: ['Social Security early reduction 5/9-5/12', 'delayed retirement credits +8%/yr', 'provisional income 50% 85% tiers', 'RMD divisor and QCD age 70.5', 'sequence of returns 4% rule'],
        content: 'Distribution planning converts accumulated capital and Social Security entitlements into lifelong inflation-adjusted cash flow. Social Security Full Retirement Age (FRA) is 67 for anyone born in 1960 or later. Claiming early (as early as age 62) permanently reduces the Primary Insurance Amount (PIA) by 5/9 of 1% per month for the first 36 months early (20% cut at 36 months) PLUS 5/12 of 1% per month beyond 36 months (reaching a full 30% cut at 60 months early—claiming at 62 with FRA 67). Conversely, delaying past FRA earns Delayed Retirement Credits of +8.0% simple per year (2/3 of 1% per month) up to age 70 (+24% for FRA 67)—which ALSO elevates the surviving spouse\'s lifetime survivor benefit (whereas spousal benefits cap at 50% of the worker\'s PIA at FRA without delayed credits). Social Security benefit taxation hinges on Provisional (Combined) Income = MAGI + Tax-Exempt Municipal Bond Interest + 50% of Social Security Benefits: for Single filers, $25,000–$34,000 exposes up to 50% of benefits to tax and > $34,000 exposes up to 85%; for MFJ, $32,000–$44,000 exposes up to 50% and > $44,000 exposes up to 85% (non-indexed statutory cliffs!). Required Minimum Distributions (RMDs) under SECURE 2.0 begin at age 73 (rising to 75 for 1960+ births), computed as Prior Dec 31 Balance / IRS Uniform Lifetime Divisor (still-working exception applies to current 401(k) if <= 5% owner; missed-RMD penalty is 25%, dropping to 10% if timely corrected; Roth IRAs and Roth 401(k)s have zero owner RMDs). Qualified Charitable Distributions (QCDs) allow IRA owners age >= 70 1/2 to transfer up to $108,000/yr directly to charity, satisfying RMDs while excluding the amount from AGI and Provisional Income! Finally, portfolio withdrawal planning manages Sequence-of-Returns Risk (early retirement bear markets permanently depleting capital) using the Bengen 4% initial inflation-adjusted withdrawal rule, dynamic guardrails (Guyton-Klinger), cash-bucket strategies, and tax-bracket fill sequencing (Taxable -> Tax-Deferred -> Tax-Free, or Roth conversions in low-bracket gap years).',
        examples: [
          'With FRA 67 and PIA $3,000, claiming at age 62 (60 months early) reduces the benefit by 36*(5/9)% + 24*(5/12)% = 20% + 10% = 30% -> $2,100/month, whereas delaying to age 70 adds 3 * 8% = +24% -> $3,720/month.',
          'A single retiree with $28,000 AGI, $2,000 tax-exempt municipal interest, and $20,000 Social Security has Provisional Income = $28,000 + $2,000 + $10,000 = $40,000 (> $34,000), exposing up to 85% of Social Security to tax.',
          'A 75-year-old with a $795,000 Traditional IRA (Uniform Lifetime divisor 26.5) has a $30,000 RMD; directing $30,000 as a QCD to a qualified charity satisfies the full RMD with $0 added to AGI.',
        ],
        nonExamples: [
          'Excluding tax-exempt municipal bond interest when calculating Social Security Provisional Income—municipal interest is explicitly ADDED BACK into Provisional Income and can push benefits into the 85% taxable tier.',
          'Assuming a spousal benefit increases by +8%/year if the spouse waits from FRA 67 to age 70—spousal benefits peak at 50% of the higher earner\'s PIA at the spouse\'s FRA with ZERO delayed retirement credits.',
        ],
        misconception: 'Examinees frequently forget that municipal bond interest counts in Social Security Provisional Income, confuse the still-working RMD exception (applies only to the current employer\'s 401(k) for <= 5% owners, NEVER to Traditional IRAs), or believe Roth 401(k)s still require lifetime RMDs (SECURE 2.0 eliminated owner RMDs on Roth 401(k)s).',
        dataRows: [
          ['Social Security Math', 'Early: 5/9% first 36 mo (20%) + 5/12% beyond (30% at 60 mo) · Delay past FRA: +8%/yr to 70 (+24% FRA 67)', 'Applying +8%/yr delayed retirement credits to a 50% spousal benefit past FRA'],
          ['Provisional Income', 'PI = MAGI + Muni Interest + 50% SS · Single: $25k/$34k (50%/85%) · MFJ: $32k/$44k (50%/85%) · QCD avoids PI', 'Omitting tax-exempt municipal bond interest from the Provisional Income calculation'],
          ['RMDs & Withdrawals', 'RMD = Prior Dec 31 / Divisor (Age 73/75; 25%->10% pen; no Roth 401k/IRA RMD) · QCD >= 70.5 · 4% + inflation', 'Applying the still-working 401(k) RMD deferral to a 10% company owner or a Traditional IRA'],
        ],
        retrieval: [
          'Calculate the exact monthly Social Security benefit for a worker born in 1962 (FRA 67, PIA $2,800) who claims at age 63 (48 months early) versus age 70 (36 months late).',
          'Explain why a 73-year-old taking the Standard Deduction gains far greater tax efficiency from a Qualified Charitable Distribution (QCD) than taking an RMD and donating cash.',
        ],
        transfer: 'Master the SS clock (36 mo = -20%, 48 mo = -25%, 60 mo = -30%; Delay = +8%/yr to 70), include Muni interest in Provisional Income ($25k/$34k Single; $32k/$44k MFJ), and use QCDs (>= 70.5) to bypass AGI.',
        check: {
          prompt: 'By what total percentage is a worker\'s Social Security benefit permanently reduced if FRA is 67 and benefits begin at age 62?',
          choices: [
            '30% reduction',
            '20% permanent reduction',
            '25% permanent reduction',
            '40% permanent reduction',
          ],
          answerIndex: 0,
          rationale: 'Claiming 60 months early reduces PIA by 36 * (5/9)% = 20% for the first 36 months plus 24 * (5/12)% = 10% for the remaining 24 months, totaling a permanent 30% reduction.',
        },
      },
    ],
  },
  {
    unit: 4,
    title: 'Chapter 4: Estate Planning & Integrated Financial Plan Synthesis',
    summary: 'Master property titling (Fee Simple, TIC, JTWROS, TBE, Community Property, POD/TOD), probate, intestacy, wills, durable POAs, healthcare proxies and living wills, trusts (Revocable, ILIT, QTIP/Bypass, GRAT/QPRT, CRAT/CRUT), transfer taxation (annual exclusion, gift-splitting, lifetime exemption, DSUE portability, step-up vs. carryover basis, GSTT), and holistic integration (buy-sell cross-purchase vs. entity-purchase, divorce QDRO, special needs trusts, and behavioral mitigation).',
    sections: [
      {
        heading: 'Property Titling & Transfer Methods — Fee Simple, Tenants in Common, JTWROS, Tenancy by the Entirety, Community Property & POD/TOD',
        keyTerms: ['fee simple and tenants in common', 'JTWROS consideration furnished rule', 'tenancy by the entirety spouses', 'community property double step-up', 'POD and TOD beneficiary transfers'],
        content: 'Property titling overrides wills and dictates probate exposure, creditor protection, gross estate inclusion, and income-tax basis step-up. Fee Simple Absolute grants complete individual ownership passing through probate via will or intestacy. Tenants in Common (TIC) permits unequal shares among any number of owners with NO right of survivorship—each owner\'s fractional interest passes through their probate estate via will and receives a basis step-up on that fraction. Joint Tenancy with Right of Survivorship (JTWROS) requires equal shares and automatically transfers ownership at death outside probate to surviving joint tenants; for federal gross estate inclusion, Spousal JTWROS follows the strict 50% Qualified Joint Interest Rule (50% included, 50% basis step-up), whereas Non-Spousal JTWROS triggers the Consideration-Furnished Rule (100% included in the first decedent\'s gross estate unless the survivor proves personal contribution!). Tenancy by the Entirety (TBE) is restricted strictly to married couples in recognizing states, carrying right of survivorship, requiring mutual consent to sever, and shielding the asset from individual creditors of only one spouse. Community Property (9 states: AZ, CA, ID, LA, NV, NM, TX, WA, WI) splits marital earnings 50/50 (each spouse may bequeath their half via will) and delivers the crown-jewel tax advantage: a 100% DOUBLE STEP-UP IN BASIS on BOTH halves of community property at the first spouse\'s death (eliminating capital gains for the surviving spouse). Finally, Payable on Death (POD—bank accounts) and Transfer on Death (TOD—brokerage/deeds) designations, plus life insurance and retirement beneficiary designations, bypass probate cleanly while remaining 100% includable in the decedent\'s gross estate.',
        examples: [
          'A California married couple buys a community-property rental for $200,000 that grows to $900,000 at the first spouse\'s death: BOTH halves step up to $900,000 (100% double step-up), whereas common-law JTWROS steps up only the decedent\'s half ($100k + $450k = $550,000).',
          'Two unmarried siblings buy an $800,000 vacation home as JTWROS with Sister A funding 75% and Sister B funding 25%; if Sister A dies first with proof of contribution, 75% ($600,000) enters A\'s gross estate (100% if B cannot prove contribution).',
          'A divorced client updates their will to leave everything to their children but forgets to remove an ex-spouse as primary beneficiary on a $500,000 IRA—the IRA beneficiary designation legally supersedes the will.',
        ],
        nonExamples: [
          'Assuming a JTWROS account removes the asset from the federal gross estate—JTWROS avoids PROBATE, NOT federal estate tax inclusion.',
          'Attempting to leave Tenancy by the Entirety (TBE) real estate to a child from a prior marriage via a will—TBE automatically passes by right of survivorship to the surviving spouse and cannot be unilaterally severed.',
        ],
        misconception: 'Examinees regularly confuse Probate Avoidance (JTWROS, TBE, POD/TOD, Beneficiary Designations) with Gross Estate Tax Exclusion—none of those titling choices exclude assets from the federal gross estate! And always remember Community Property\'s 100% double step-up vs. common-law JTWROS\'s 50% half step-up.',
        dataRows: [
          ['Probate vs. Survivorship', 'Probate: Fee Simple, TIC, Community Prop (willable 50%) · Non-Probate: JTWROS, TBE, POD/TOD, Beneficiaries', 'Assuming a will can override a JTWROS deed, POD bank account, or IRA beneficiary form'],
          ['Gross Estate & Step-Up', 'Spousal JTWROS = 50% estate / 50% step-up · Non-Spouse JTWROS = 100% unless proved · Community = 50% estate / 100% step-up!', 'Giving common-law JTWROS a 100% double step-up in basis at the first spouse\'s death'],
          ['Creditor Protection', 'TBE (spouses only): shields against unilateral creditors of ONE spouse; cannot sever unilaterally', 'Claiming TIC or JTWROS prevents an individual creditor from attaching a debtor\'s share'],
        ],
        retrieval: [
          'Compute the surviving spouse\'s new cost basis on a $900,000 home originally bought for $200,000 under common-law JTWROS versus Community Property.',
          'Explain why adding an adult child as a JTWROS co-owner on a parent\'s brokerage account creates immediate creditor exposure and potential unintended disinheritance risks compared to a TOD designation.',
        ],
        transfer: 'Check Titling on four axes: Probate (TIC/Fee Simple YES; JTWROS/TBE/POD NO), Will Override (Beneficiary/Survivorship beats Will), Estate Inclusion (still included!), and Basis (Community = 100% Double Step-Up).',
        check: {
          prompt: 'Which marital asset ownership regime grants a 100% double step-up in cost basis on both halves at the first spouse\'s death?',
          choices: [
            'Community property',
            'Tenancy by the entirety',
            'Common-law joint tenancy JTWROS',
            'Equal-share tenancy in common',
          ],
          answerIndex: 0,
          rationale: 'Under IRC Section 1014(b)(6), both the decedent\'s half and the surviving spouse\'s half of Community Property receive a full 100% step-up in basis to Fair Market Value at the first spouse\'s death.',
        },
      },
      {
        heading: 'Probate Process, Intestacy, Wills, Durable Powers of Attorney, Healthcare Proxy & Living Wills',
        keyTerms: ['probate ancillary administration', 'per stirpes vs per capita', 'holographic and pour-over wills', 'durable financial power of attorney', 'healthcare proxy vs living will'],
        content: 'Core estate documents manage incapacity during life and asset distribution at death. Probate is the court-supervised process validating a will, appointing an Executor (or Administrator under Intestacy), paying creditors/taxes, and transferring probate title—it provides orderly creditor cut-off and court oversight, yet entails public record, legal/executor fees, delays, and Ancillary Probate in every additional state where out-of-state real estate is owned individually. Dying Intestate distributes probate assets strictly by state statutory formula (often splitting between spouse and children, and letting a court select minor guardians). Wills—including Simple Wills, Pour-Over Wills (pouring probate stragglers into a Revocable Trust—still subject to probate!), Holographic Wills (entirely handwritten, valid only in certain states), and Nuncupative Wills (oral deathbed)—control probate assets, name executors, and nominate guardians for minor children, using distribution clauses such as Per Stirpes (by branch/representation, passing a deceased child\'s share down to their issue) versus Per Capita (equal shares among surviving descendants of the same generation). A Codicil amends a will formally. Crucially, incapacity planning requires documents that operate WHILE ALIVE (because wills have zero effect until death): a Durable Power of Attorney for Property/Finances (survives incapacity—whereas a non-durable POA terminates at incapacity; a Springing POA activates only upon certified incapacity), a Durable Power of Attorney for Healthcare / Healthcare Proxy (designates an agent to make medical decisions if incapacitated), and a Living Will / Advance Medical Directive (states end-of-life medical-support wishes directly).',
        examples: [
          'A Florida resident who owns a Colorado ski condo in Fee Simple triggers Ancillary Probate in Colorado unless the condo is retitled into a Revocable Living Trust or Colorado TOD deed.',
          'Under a Per Stirpes will for three children where Child C predeceased leaving two grandchildren, Child A takes 1/3, Child B takes 1/3, and Child C\'s two children split C\'s 1/3 (1/6 each).',
          'A client suffers a stroke and enters a coma; their spouse cannot access an individually titled brokerage account using the client\'s will—only a Durable Financial Power of Attorney (or successor trustee of a funded Revocable Trust) grants legal authority during incapacity.',
        ],
        nonExamples: [
          'Relying on a Pour-Over Will to keep an individually titled house out of probate—assets passing via a Pour-Over Will MUST still go through probate before pouring into the trust.',
          'Executing a non-durable (general) Power of Attorney to prepare for Alzheimer\'s incapacity—a non-durable POA automatically terminates the exact moment the principal becomes incapacitated.',
        ],
        misconception: 'Examinees frequently assume a Pour-Over Will avoids probate (it does NOT—funding the revocable trust during life avoids probate), or confuse a Living Will (end-of-life medical directive) with a Revocable Living Trust (probate-avoidance asset-holding trust).',
        dataRows: [
          ['Probate & Ancillary', 'Probate: court oversight, public, fees, creditor cutoff · Out-of-state Fee Simple real estate triggers Ancillary Probate', 'Assuming a Pour-Over Will bypasses probate for unfunded personal accounts'],
          ['Wills & Distribution', 'Names Executor & Minor Guardians · Per Stirpes = by family branch · Per Capita = equal by headcount · Codicil amends', 'Believing a trust or beneficiary form can legally nominate guardians for minor children (Will only)'],
          ['Incapacity Documents', 'Durable Financial POA (survives incapacity; Springing triggers later) · Healthcare Proxy (agent) · Living Will (life support)', 'Confusing a non-durable POA (dies at incapacity) with a Durable POA, or Living Will with Living Trust'],
        ],
        retrieval: [
          'Distinguish the exact role of a Durable Financial POA, a Healthcare Proxy, and a Living Will during an extended client medical coma.',
          'Explain why parents of minor children still need a formal Will even after funding 100% of their accounts into a Revocable Living Trust.',
        ],
        transfer: 'Anchor incapacity vs. death: Wills act ONLY at death (and are essential to name Minor Guardians); Durable POA + Healthcare Proxy + Living Will act ONLY while alive; Pour-Over Wills still pass through probate.',
        check: {
          prompt: 'Which estate planning instrument is legally necessary to nominate a guardian for minor children upon both parents\' deaths?',
          choices: [
            'Last will and testament',
            'Funded revocable living trust',
            'Durable financial power of attorney',
            'Transfer-on-death brokerage designation',
          ],
          answerIndex: 0,
          rationale: 'Only a valid Last Will and Testament allows parents to nominate guardians for minor children; revocable trusts, durable powers of attorney, and TOD designations govern property rather than child custody.',
        },
      },
      {
        heading: 'Trust Planning — Revocable Living Trusts, Irrevocable Life Insurance Trusts (ILIT), Marital QTIP/Bypass, GRAT/QPRT & Charitable CRAT/CRUT',
        keyTerms: ['revocable trust probate only', 'ILIT 3-year lookback Crummey', 'QTIP marital vs bypass trust', 'GRAT and QPRT freeze trusts', 'CRAT fixed vs CRUT revalued'],
        content: 'Trusts split legal title (Trustee) from beneficial enjoyment (Beneficiaries) across lifetime, marital, wealth-transfer, and charitable objectives. A Revocable Living Trust (Grantor Trust) avoids probate (including ancillary probate) and provides seamless incapacity management, yet offers ZERO estate-tax reduction, ZERO income-tax separation (grantor reports on 1040), and ZERO creditor shield during life. An Irrevocable Life Insurance Trust (ILIT) removes large life insurance death benefits from the insured\'s gross estate when the ILIT is the initial applicant/owner—transferring an EXISTING policy into an ILIT triggers the IRC Section 2035 3-Year Lookback Rule; annual premium gifts qualify for the annual gift exclusion only via Crummey withdrawal powers (commonly capped at the "5 or 5" lapse safe harbor: greater of $5,000 or 5% of trust corpus). Marital estate planning pairs a Bypass (Credit Shelter / B) Trust (utilizing the decedent\'s estate exemption while providing surviving spouse income/HEMS principal—excluded from survivor\'s estate) with a QTIP Marital (C) Trust (qualifying for the unlimited marital deduction via executor election while paying ALL income annually to the spouse and locking final remainder to children from a first marriage—included in survivor\'s estate). Wealth-transfer freeze trusts shift future appreciation tax-free: a GRAT (Grantor Retained Annuity Trust—fixed annuity back to grantor; outperforms Section 7520 hurdle rate; fails estate removal if grantor dies during term) and a QPRT (Qualified Personal Residence Trust—discounted gift of home remainder while living there for a fixed term; fails if grantor dies during term). Charitable Split-Interest Trusts provide an immediate charitable income-tax deduction (PV of remainder >= 10% of initial transfer) while paying 5%–50% annual income: a CRAT pays a FIXED dollar annuity (no additional contributions allowed), whereas a CRUT pays a FIXED PERCENTAGE of annually revalued trust assets (allows additional contributions and provides inflation hedge); CLATs/CLUTs reverse the order, paying charity first and family remainder later.',
        examples: [
          'A grantor transfers a $2,000,000 existing life policy into a new ILIT and dies 28 months later: under the 3-Year Lookback Rule, the full $2,000,000 death benefit is pulled back into the grantor\'s gross estate.',
          'A $1,000,000 CRUT with a 6% payout distributes $60,000 in Year 1 and $66,000 in Year 2 if trust value grows to $1,100,000, whereas a 5% CRAT pays a fixed $50,000 every year regardless of investment growth.',
          'A blended-family spouse uses a QTIP Marital Trust to guarantee lifetime income for a second spouse while ensuring the remaining trust principal passes strictly to children from the first marriage.',
        ],
        nonExamples: [
          'Making additional contributions into an existing Charitable Remainder Annuity Trust (CRAT)—only a CRUT permits additional contributions after initial funding.',
          'Assuming a GRAT or QPRT removes assets from the gross estate if the grantor dies midway through the retained income/occupancy term—outliving the term is mandatory for estate exclusion.',
        ],
        misconception: 'Examinees regularly confuse CRAT (Fixed Dollar, NO additions) with CRUT (Annually Revalued %, Additions YES), or forget that a QTIP Trust is INCLUDED in the surviving spouse\'s gross estate while a Bypass (B) Trust is EXCLUDED.',
        dataRows: [
          ['Revocable vs. ILIT', 'Revocable = probate/incapacity ONLY (no tax/creditor shield) · ILIT = estate-free life proceeds (3-yr rule; Crummey 5-or-5)', 'Transferring an existing policy into an ILIT and assuming immediate estate exclusion'],
          ['Marital QTIP vs. Bypass', 'QTIP: unlimited marital ded, all income to spouse, grantor picks remainder (in survivor estate) · Bypass: uses exemption, excluded', 'Confusing Bypass (excluded from survivor estate) with QTIP (included in survivor estate)'],
          ['GRAT/QPRT & CRAT/CRUT', 'GRAT/QPRT: must outlive term! · CRAT = fixed $, no additions · CRUT = % revalued, additions OK · Both: 5%-50% & >=10% rem', 'Allowing ongoing annual additions to a CRAT or ignoring the 10% charitable remainder floor'],
        ],
        retrieval: [
          'Explain why an ILIT trustee sends annual written Crummey withdrawal notices to beneficiaries each time the grantor contributes cash to pay life insurance premiums.',
          'Contrast how a QTIP Trust differs from a General Power of Appointment (A) Marital Trust in protecting children from a prior marriage.',
        ],
        transfer: 'Match every trust to its signature constraint: Revocable = Probate Only; ILIT = 3-Yr Lookback + Crummey; QTIP = Blended Family (in survivor estate); GRAT/QPRT = Must Outlive Term; CRAT = Fixed/No Add vs. CRUT = Revalued/Add OK.',
        check: {
          prompt: 'Which charitable trust structure recalculates its annual beneficiary payout as a fixed percentage of trust fair market value each year and allows future additions?',
          choices: [
            'Charitable remainder unitrust',
            'Charitable remainder annuity trust',
            'Qualified terminable interest trust',
            'Grantor retained annuity trust',
          ],
          answerIndex: 0,
          rationale: 'A Charitable Remainder Unitrust (CRUT) pays a fixed percentage (5%–50%) of annually revalued assets and accepts additional contributions, whereas a CRAT pays a fixed dollar annuity and forbids additions.',
        },
      },
      {
        heading: 'Transfer Taxation — Annual Gift Tax Exclusion, Gift-Splitting, Lifetime Exemption, Portability (DSUE), Step-Up in Basis vs. Carryover Basis & GSTT',
        keyTerms: ['annual gift exclusion and splitting', 'lifetime exemption and DSUE portability', 'dual-basis gift loss rule', 'alternate valuation 6-month rule', 'generation-skipping transfer tax GSTT'],
        content: 'Federal transfer taxes unify Gift Tax, Estate Tax, and Generation-Skipping Transfer Tax (GSTT) at a top 40% marginal rate above the unified Lifetime Exemption (indexed annually, e.g., $13.99M per person for 2025). The Annual Gift Tax Exclusion ($19,000 per donee per year for 2025) requires a Present Interest gift (hence Crummey powers in trusts); Married Gift-Splitting doubles this to $38,000 per donee even when funded by one spouse (requiring Form 709 filing). Unlimited gift-tax exclusions also cover Direct Tuition payments to educational institutions and Direct Medical payments to providers (never reimbursed to the donee!), plus unlimited marital transfers to a U.S. Citizen spouse (non-citizen spouses use a capped annual exclusion and QDOT trusts). At death, Form 706 is due within 9 months (6-month automatic extension); an executor may elect Portability on a timely Form 706 to transfer a deceased spouse\'s unused exclusion (DSUE) to the surviving spouse (note: DSUE is NOT inflation-indexed and is forfeited if the survivor remarries and outlives the second spouse; GSTT exemption is NOT portable!). Executors may elect Alternate Valuation Date (6 months post-death) ONLY if it reduces BOTH the Gross Estate AND the Estate Tax due. Cost basis diverges sharply: Inherited assets receive a Step-Up (or Step-Down) to FMV at death (automatic long-term holding), whereas Lifetime Gifts carry over the donor\'s basis (plus a fraction of gift tax paid on appreciation), subject to the Dual-Basis Loss Rule when FMV < Donor Basis at gifting (sold below FMV -> use FMV for loss; sold above Donor Basis -> use Donor Basis for gain; sold in between -> ZERO gain/loss!). Finally, GSTT imposes an ADDITIONAL flat 40% tax on transfers exceeding the GSTT exemption to Skip Persons (grandchildren, or unrelated persons > 37.5 years younger than the transferor—unless the Predeceased Ancestor Exception applies).',
        examples: [
          'A married couple electing gift-splitting on Form 709 can gift $38,000 to each of 4 children ($152,000 total) completely free of taxable gift reporting against their lifetime exemption.',
          'A parent gifts stock with $80,000 basis and $50,000 FMV: if the child sells at $40,000, the deductible loss is $40,000 - $50,000 = -$10,000; if sold at $65,000 (between $50k and $80k), recognized gain/loss is $0!',
          'If Spouse 1 dies using $4.99M of a $13.99M exemption and files Form 706 electing portability, the $9.00M DSUE joins Spouse 2\'s $13.99M exemption to shield $22.99M (though Spouse 1\'s unused GSTT exemption cannot port).',
        ],
        nonExamples: [
          'Writing a $45,000 check directly to a grandchild so the grandchild can pay university tuition—to qualify for the unlimited educational exclusion, payment MUST go directly to the educational institution.',
          'Electing the 6-month Alternate Valuation Date on an estate that owes $0 federal estate tax simply to lower asset values—Alternate Valuation is strictly prohibited unless it reduces BOTH Gross Estate AND actual Estate Tax payable.',
        ],
        misconception: 'Examinees constantly forget that GSTT exemption is NOT portable between spouses (only the estate/gift DSUE is portable), and often miss the Dual-Basis "No-Gain/No-Loss Dead Zone" when gifted loss property is sold between FMV and Donor Basis.',
        dataRows: [
          ['Gift Exclusions', '$19k/donee ($38k split via Form 709, present interest) · Unlimited: Direct Tuition, Direct Medical, U.S. Spouse', 'Reimbursing a grandchild for college tuition instead of paying the university directly'],
          ['Basis & Valuation', 'Death = FMV Step-Up (LT) · Gift = Carryover; Dual-Basis Loss (FMV < Basis -> dead zone in between) · Alt Val 6 mo (cuts tax)', 'Using Donor Basis to deduct a built-in loss on gifted stock whose FMV dropped before the gift'],
          ['Portability & GSTT', 'DSUE Portable via timely Form 706 (9 mo) · GSTT: flat 40%, skip person > 37.5 yrs younger, GSTT NOT portable!', 'Assuming a surviving spouse inherits the deceased spouse\'s unused GSTT exemption via Form 706'],
        ],
        retrieval: [
          'Trace all three sale outcomes ($40,000, $65,000, and $95,000) under the Dual-Basis Rule when a donee receives gifted stock with an $80,000 donor basis and $50,000 date-of-gift FMV.',
          'List the two mandatory conditions required before an executor may legally elect the 6-month Alternate Valuation Date on Form 706.',
        ],
        transfer: 'Check transfer rules cleanly: Direct Tuition/Medical = Unlimited; Gift-Splitting = Form 709; Loss Gift = Dual Basis Dead Zone; Form 706 = 9 Months + DSUE Portable (GSTT NEVER portable!); Skip Person = > 37.5 yrs younger.',
        check: {
          prompt: 'What recognized gain or loss occurs if a donee sells gifted stock for $65,000 after receiving it with an $80,000 donor basis and $50,000 FMV?',
          choices: [
            'Zero gain or loss',
            '$15,000 deductible capital loss',
            '$15,000 taxable capital gain',
            '$30,000 deductible capital loss',
          ],
          answerIndex: 0,
          rationale: 'Under the Dual-Basis Rule for gifted loss property (FMV < donor basis), selling between the $50,000 date-of-gift FMV and the $80,000 donor basis produces neither recognized gain nor deductible loss ($0).',
        },
      },
      {
        heading: 'Special Circumstances & Holistic Plan Integration — Business Succession Buy-Sell (Cross-Purchase vs. Entity-Purchase), Divorce QDRO, Special Needs Trusts & Behavioral Bias Mitigation',
        keyTerms: ['cross-purchase vs entity-purchase', 'Section 6166 and 303 liquidity', 'divorce QDRO and TCJA alimony', 'first-party vs third-party SNT', 'holistic multi-domain trade-offs'],
        content: 'Capstone CFP integration unites business succession, family transitions, disability planning, and behavioral coaching into one coherent plan. Business Buy-Sell Agreements guarantee valuation and liquidity upon death/disability via two main structures: Cross-Purchase (each of n owners buys life insurance on every other owner -> requires n*(n - 1) policies, e.g., 4 owners = 12 policies; surviving owners receive a FULL COST BASIS STEP-UP on the purchased shares, avoiding corporate AMT/creditor exposure) versus Entity-Purchase / Stock Redemption (the company owns n policies—4 owners = 4 policies; simpler administration, yet surviving C-Corp shareholders receive ZERO basis step-up on their existing shares, and corporate-owned insurance may increase estate valuation under Connelly v. U.S.!). Estates rich in closely held business stock (> 35% of Adjusted Gross Estate) unlock IRC Section 303 (capital-gain stock redemption to pay estate taxes/admin costs) and IRC Section 6166 (installment estate tax deferral over up to 14 years: 4 years interest-only + 10 annual installments). Divorce planning enforces strict statutory rules: dividing an ERISA 401(k)/pension requires a Qualified Domestic Relations Order (QDRO)—allowing the Alternate Payee to take a direct distribution FREE of the 10% early-withdrawal penalty even under age 59 1/2 (ordinary income tax still applies unless rolled to an IRA; IRAs divide via Transfer Incident to Divorce without a QDRO, where early withdrawals DO trigger 10% penalty!); under TCJA (post-2018 decrees), Alimony is NEITHER deductible by the payor NOR taxable to the recipient (and child support is never deductible/taxable). Special Needs Planning protects means-tested SSI/Medicaid eligibility via Special Needs Trusts (SNTs): a First-Party (d)(4)(A) SNT (funded with the disabled individual\'s own inheritance/lawsuit funds, established before age 65) REQUIRES a Medicaid Payback clause at death, whereas a Third-Party SNT (funded by parents/grandparents) requires ZERO Medicaid payback and passes remainder to family; ABLE Accounts allow tax-free disability savings without jeopardizing Medicaid (SSI exempt up to $100,000). Holistic integration resolves cross-domain conflicts—balancing debt payoff, emergency reserves, insurance gaps, tax brackets, retirement liquidity, estate titling, and behavioral bias guardrails.',
        examples: [
          'A 5-partner firm requires 5 * 4 = 20 life policies under a Cross-Purchase buy-sell (delivering a full basis step-up to survivors) versus just 5 policies under an Entity-Purchase agreement.',
          'A 48-year-old ex-spouse receiving $120,000 directly from a former spouse\'s 401(k) pursuant to a court-approved QDRO pays ordinary income tax but avoids the $12,000 (10%) premature distribution penalty.',
          'Parents leaving $400,000 for an adult child receiving SSI and Medicaid direct the bequest into a Third-Party Special Needs Trust rather than outright to the child, preserving government benefits with zero Medicaid payback at the child\'s death.',
        ],
        nonExamples: [
          'Rolling QDRO 401(k) proceeds into the alternate payee\'s personal Traditional IRA first and then withdrawing $40,000 at age 48—rolling into an IRA forfeits the QDRO 10%-penalty waiver and triggers a $4,000 early penalty.',
          'Leaving a direct outright inheritance to a disabled beneficiary on SSI/Medicaid—even a modest outright bequest disqualifies means-tested benefits until spent down or placed in a First-Party SNT with Medicaid payback.',
        ],
        misconception: 'Examinees frequently reverse First-Party vs. Third-Party Special Needs Trusts (First-Party = beneficiary\'s own money -> Medicaid Payback REQUIRED; Third-Party = parents\' money -> NO Medicaid Payback), or apply the QDRO 10%-penalty waiver to IRA transfers incident to divorce (QDROs apply strictly to ERISA qualified plans, never IRAs!).',
        dataRows: [
          ['Buy-Sell Structures', 'Cross-Purchase: n(n-1) policies, FULL basis step-up · Entity-Purchase: n policies, NO C-Corp survivor basis step-up · Sec 303/6166 > 35% AGE', 'Assuming Entity-Purchase redemption increases surviving C-Corp shareholders\' cost basis'],
          ['Divorce QDRO & Alimony', 'QDRO (ERISA 401k/DB ONLY): alternate payee avoids 10% pen if taken direct · IRA: Transfer Incident (10% pen applies!) · Post-2018 Alimony: 0 ded/0 tax', 'Using a QDRO for an IRA or rolling QDRO cash into an IRA before taking a penalty-free distribution'],
          ['Special Needs & ABLE', 'First-Party (d)(4)(A) SNT: own funds, <65, MEDICAID PAYBACK · Third-Party SNT: family funds, NO payback · ABLE <= $100k SSI', 'Requiring a Medicaid payback provision inside a parent-funded Third-Party Special Needs Trust'],
        ],
        retrieval: [
          'Compare the number of life insurance policies required and the surviving owners\' stock basis consequences for a 4-owner C-Corporation choosing Cross-Purchase versus Entity-Purchase.',
          'Explain the critical timing mistake a 50-year-old divorcing spouse makes if they roll QDRO 401(k) funds into an IRA before withdrawing cash for a home down payment.',
        ],
        transfer: 'Lock the four integration pairs: Cross-Purchase = n(n-1) + Basis Step-Up vs. Entity = n + No C-Corp Step-Up; Sec 303/6166 > 35% AGE; QDRO = 401(k) direct penalty-free (never IRA); First-Party SNT = Payback vs. Third-Party SNT = No Payback.',
        check: {
          prompt: 'How many individual life insurance policies are required to fully fund a traditional Cross-Purchase buy-sell agreement among five equal business owners?',
          choices: [
            '20 life policies',
            '5 corporate-owned life policies',
            '10 cross-owned life policies',
            '25 joint-survivor life policies',
          ],
          answerIndex: 0,
          rationale: 'In a traditional Cross-Purchase buy-sell agreement, each of the n owners buys a policy on every other owner, requiring n * (n - 1) = 5 * 4 = 20 individual policies (versus n = 5 under Entity-Purchase).',
        },
      },
    ],
  },
];

function buildCfpDiagrams() {
  return [
    {
      id: 'cfp-diag-01-conduct-general-principles',
      title: 'Domain 1: Professional Conduct, Fiduciary Standards & General Principles',
      chapterId: 'cfp-ch-01',
      unitId: 'cfp-d1-conduct-general-principles',
      caption: 'Visual blueprint unifying CFP Board Fiduciary Duty at All Times, the 7-Step Financial Planning Process, personal statement benchmarks (3-6 mo emergency fund, 28%/36% housing), education funding (529/FAFSA/AOTC), and consumer credit/bankruptcy/psychology rules.',
      altText: 'Diagram summarizing Domain 1 Professional Conduct, Fiduciary Standards, and General Principles including Duty of Loyalty, Care, and Client Instructions for all Financial Advice, Fee-Only Related Party rule, 7-Step Financial Planning Process, Emergency Fund 3 to 6 months, 28 percent front-end and 36 percent back-end housing ratios, 529 5.64 percent versus UTMA 20 percent FAFSA SAI, AOTC 2500 per student versus LLC 2000 per return, TILA versus EFTA fraud caps, Chapter 7 versus Chapter 13 bankruptcy, and behavioral finance biases.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="CFP Domain 1 Professional Conduct, Fiduciary Standards and General Principles"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Domain 1: Conduct, 7-Step Process, Ratios &amp; Education</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">CFP Ethics &amp; 7-Step Planning Process</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">Fiduciary at ALL Times for Financial Advice</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Loyalty + Care + Client Instructions · Fee-Only = 0 Related Comm</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">1 Understand -&gt; 2 Goals -&gt; 3 Analyze -&gt; 4 Develop</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">5 Present -&gt; 6 Implement -&gt; 7 Monitor (Written Scope)</text><text x="187" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">DEC Sanctions: Private/Public Censure, Susp &lt;=5yr, Revoke</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">30-Day Mandatory Reporting · Psych: Money Scripts &amp; Biases</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Ratios, Education Funding &amp; Consumer Law</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">Emergency: 3-6 Mo Nondisc · Housing: &lt;=28% / &lt;=36% Gross</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Net Worth = FMV Assets - Liab · Savings = (EE+ER)/Gross</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">529: 5.64% SAI, 5-Yr Gift, $35k Roth · UTMA: 20% SAI</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">AOTC: $2,500/Student (40% Ref) · LLC: $2,000/Return</text><text x="533" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">TILA Credit $50 · EFTA Debit $50 (2d) / $500 (60d)</text><text x="533" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Ch 7 Means Liquidation vs Ch 13 3-5 Yr Repayment</text></svg>',
    },
    {
      id: 'cfp-diag-02-risk-insurance-tax',
      title: 'Domain 2: Risk Management, Insurance & Income Tax Planning',
      chapterId: 'cfp-ch-02',
      unitId: 'cfp-d2-risk-insurance-tax',
      caption: 'Visual blueprint unifying life insurance HLV/Needs and MEC 7-Pay rules, disability own-occ/taxation, LTC/HSA/COBRA, homeowners 80% coinsurance, umbrella SIR, individual tax fundamentals, and QBI/capital gains/charitable caps.',
      altText: 'Diagram summarizing Domain 2 Risk Management, Insurance, and Income Tax Planning including Low Frequency High Severity transfer, Human Life Value versus Needs Capital Retention, MEC 7-Pay LIFO plus 10 percent penalty, after-tax versus employer-paid disability taxation, LTC 2 of 6 ADLs, HSA triple tax advantage, COBRA 18 and 36 months, homeowners 80 percent coinsurance formula, auto split limits and umbrella SIR, Form 1040 waterfall, ISO AMT trigger, capital gains netting and 3000 dollar offset, 30-day wash sales, Section 199A 20 percent QBI, 25000 dollar passive rental phase-out, and 60 percent cash versus 30 percent stock charitable AGI caps.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="CFP Domain 2 Risk Management, Insurance and Income Tax Planning"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Domain 2: Risk Management, Insurance &amp; Income Tax</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fefce8" stroke="#a16207" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">Life, Disability, Health &amp; Property/Liability</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#854d0e">Low Freq + High Sev = Transfer · Sec 79 = $50k Group</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">MEC (7-Pay Fail): LIFO Ord Inc + 10% &lt;59.5 (Death Tax-Free)</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">DI: Own-Occ Best · EE After-Tax = Tax-Free; ER = Taxable</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">LTC: &gt;=2 of 6 ADLs · HSA: Triple Tax · COBRA: 18/29/36 Mo</text><text x="187" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">HO 80% Coinsurance: [(Carried / 0.80*RC) * Loss] - Ded</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">Auto BI/BI/PD · Umbrella Excess + SIR (Mind Underlying Gap)</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">Individual, Investment &amp; Business Taxation</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">Gross - Adj = AGI - Max(Std/Item) - QBI = Taxable</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Med &gt;7.5% AGI · SALT &lt;=$10k · Sec 121: $250k/$500k Home</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Marginal Rate = Decisions · AMT Trigger: ISO Exercise &amp; Hold</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Cap Loss: $3k/yr Offset · Wash Sale +/-30d (Basis Add-On)</text><text x="533" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">QBI 199A: 20% Pass-Through (Eng/Arch Exempt from SSTB)</text><text x="533" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">Rental $25k ($100k-$150k) · Charity: 60% Cash / 30% LTCG</text></svg>',
    },
    {
      id: 'cfp-diag-03-investment-retirement',
      title: 'Domain 3: Investment Planning & Retirement Savings / Income Planning',
      chapterId: 'cfp-ch-03',
      unitId: 'cfp-d3-investment-retirement',
      caption: 'Visual blueprint unifying MPT/Sharpe/Treynor/Alpha/Duration, tax-aware asset location and Fisher real return, qualified plan testing/vesting/SEP/SIMPLE, IRA pro-rata and NUA, and Social Security early/delayed/provisional-income/RMD mechanics.',
      altText: 'Diagram summarizing Domain 3 Investment Planning and Retirement Savings and Income Planning including R-squared gating Sharpe versus Treynor and Alpha, modified duration, asset location across Traditional, Roth, and Taxable buckets, exact Fisher real return, DC 3-year cliff and 2-to-6 graded versus DB 5-year cliff and 3-to-7 graded vesting, Top-Heavy 60 percent, ADP testing, SEP 20 percent net versus SIMPLE 25 percent penalty, IRA December 31 pro-rata aggregation, NUA LTCG treatment, Social Security 5/9 and 5/12 percent early cuts, plus 8 percent per year delayed credits, 50 and 85 percent provisional income tiers, and RMDs with QCDs.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="CFP Domain 3 Investment Planning and Retirement Savings and Income"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Domain 3: Investments, Qualified Plans, IRAs &amp; Distribution</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eef2ff" stroke="#4338ca" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#312e81">Portfolio Theory, Location &amp; Tax Efficiency</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#4338ca">Low R^2 -&gt; Sharpe (SD) · High R^2 -&gt; Treynor/Alpha (Beta)</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Duration: %dP = -ModDur * dY · Immunize: MacDur = Horizon</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Location: Bonds/REITs-&gt;Trad · Growth-&gt;Roth · ETFs/Muni-&gt;Tax</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Exact Real = [(1+r)/(1+i)] - 1 · TEY = Muni / (1 - t)</text><text x="187" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">DC Vest: 3/2-6 · DB Vest: 5/3-7 · Top-Heavy &gt;60% Key</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">Gov 457(b): No 10% Pen · SEP: 20% Net · SIMPLE: 25% &lt;2yr</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">IRAs, Social Security &amp; Retirement Income</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#c2410c">Pro-Rata: Trad + Roll + SEP + SIMPLE (401k Excluded!)</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">NUA: Lump Sum -&gt; Basis Ord Inc / NUA LTCG (No 3.8% NIIT)</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">SS Early: 5/9% (36m=20%) + 5/12% (60m=30%) · Delay +8%/yr</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Provisional Inc = MAGI + Muni + 50% SS ($25k/$34k; $32k/$44k)</text><text x="533" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">RMD = Dec 31 / Divisor (Age 73/75) · QCD &gt;=70.5 Skips AGI</text><text x="533" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">Sequence Risk -&gt; 4% Rule, Guardrails &amp; Roth Gap Conversions</text></svg>',
    },
    {
      id: 'cfp-diag-04-estate-planning-integration',
      title: 'Domain 4: Estate Planning & Integrated Financial Plan Synthesis',
      chapterId: 'cfp-ch-04',
      unitId: 'cfp-d4-estate-planning-integration',
      caption: 'Visual blueprint unifying property titling and Community Property double step-up, probate/wills/POAs, trust architectures (Revocable, ILIT, QTIP/Bypass, GRAT/QPRT, CRAT/CRUT), transfer taxes/DSUE/dual basis/GSTT, and buy-sell/QDRO/SNT integration.',
      altText: 'Diagram summarizing Domain 4 Estate Planning and Integrated Financial Plan Synthesis including Fee Simple, TIC, JTWROS spousal 50 percent versus non-spousal consideration-furnished, TBE creditor shield, Community Property 100 percent double step-up, Probate and Per Stirpes wills, Durable POA and Healthcare Proxy, Revocable Living Trust, ILIT 3-year lookback and Crummey, QTIP versus Bypass trusts, GRAT and QPRT term survival, CRAT fixed versus CRUT revalued, Annual gift exclusion and gift-splitting, DSUE portability versus non-portable GSTT, Dual-Basis loss dead zone, Buy-Sell Cross-Purchase n times n minus 1 versus Entity-Purchase, Divorce QDRO, and First-Party versus Third-Party Special Needs Trusts.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="CFP Domain 4 Estate Planning and Integrated Financial Plan Synthesis"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Domain 4: Estate Planning, Trusts, Transfer Tax &amp; Synthesis</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#4c1d95">Titling, Incapacity Docs &amp; Trust Design</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5b21b6">Community Prop = 100% Double Step-Up · JTWROS = 50%</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Will Only = Minor Guardians · Durable POA + Proxy = Incapacity</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Revocable Trust = Probate Only · ILIT = 3-Yr Rule + Crummey</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">QTIP = Blended Family (In Estate) · Bypass = Excluded</text><text x="187" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">GRAT / QPRT: Grantor Must Outlive Term for Exclusion</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">CRAT = Fixed $, No Add · CRUT = % Revalued, Add OK (5-50%)</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfeff" stroke="#0e7490" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#155e75">Transfer Tax &amp; Special-Circumstance Synthesis</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#0e7490">Gift Excl $19k ($38k Split) · Direct Tuition/Med Unlimited</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">DSUE Portable (Form 706 9 mo) · GSTT NOT Portable (37.5 yr)</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Death = Step-Up · Gift = Carryover (Dual-Basis Dead Zone)</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Cross-Purchase: n(n-1) + Step-Up · Entity: n (No C-Corp Step)</text><text x="533" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#155e75">QDRO (401k Direct = 0% Pen) · Post-2018 Alimony = 0 Ded/Tax</text><text x="533" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#155e75">1st-Party SNT = Medicaid Payback · 3rd-Party SNT = No Payback</text></svg>',
    },
  ];
}

module.exports = { CFP_CHAPTER_SPECS, buildCfpDiagrams };
