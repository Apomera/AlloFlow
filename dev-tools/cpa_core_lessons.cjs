#!/usr/bin/env node
'use strict';

// Uniform CPA Core Foundations (FAR, AUD & REG) Native Learning Library Chapters (4 chapters x 5 sections = 20 sections),
// 20 zero-warning inline knowledge checks (key strictly shorter than max distractor, zero stem lexical leakage),
// and 4 accessible accounting/audit/tax SVG diagrams + placements.

const { chapterReferences } = require('./cpa_core_blueprint.cjs');

const CPA_CHAPTER_SPECS = [
  {
    domainNumber: 1,
    summary: 'Master U.S. GAAP financial statement presentation, OCI vs Net Income, ASC 606 five-step revenue recognition, inventory and PP&E cost/depreciation/impairment rules, effective-interest bond amortization, ASC 842 lessee accounting, contingencies, and ASC 740 deferred taxes.',
    objective: 'Apply FASB Accounting Standards Codification (ASC) rules to measure, recognize, and amortize revenue, inventory, fixed assets, bonds, leases, contingencies, and income taxes.',
    sections: [
      {
        heading: 'FASB Conceptual Framework, Income Statement, OCI & Balance Sheet Classification',
        content: 'Under FASB Statement of Financial Accounting Concepts No. 8, the two fundamental qualitative characteristics of decision-useful financial information are Relevance (predictive value, confirmatory value, and materiality) and Faithful Representation (completeness, neutrality, and freedom from error), enhanced by comparability, verifiability, timeliness, and understandability. Comprehensive Income equals Net Income plus Other Comprehensive Income (OCI—unrealized gains/losses on Available-for-Sale debt securities, pension prior service cost/gains, effective cash-flow hedge derivatives, and foreign-currency translation adjustments), closed to Accumulated OCI in stockholders\' equity rather than Retained Earnings.',
        keyTerms: ['Relevance & Faithful Representation', 'Other Comprehensive Income (PUFE)', 'AFS Debt vs Equity Fair Value', 'Discontinued Operations (Strategic Shift)', 'Current vs Noncurrent Liabilities'],
        examples: [
          'Recording a $18,000 unrealized gain on Available-for-Sale (AFS) corporate bonds in OCI (net of tax), while recording unrealized gains on marketable equity securities directly in Net Income (ASC 321).',
          'Presenting a disposed geographical business segment representing a strategic shift separately as Discontinued Operations, net of tax, below income from continuing operations.',
        ],
        nonExamples: [
          'Classifying unrealized gains on trading or equity securities inside Other Comprehensive Income instead of Net Income.',
          'Treating a routine change in asset useful life (change in accounting estimate—prospective only!) as a retrospective change in accounting principle.',
        ],
        misconception: 'Putting unrealized fair-value changes on common stock holdings into OCI—under ASC 321, marketable equity securities with readily determinable fair values flow directly through Net Income, whereas AFS *debt* unrealized holding gains/losses enter OCI.',
        dataRows: [
          ['Fundamental Qualities', 'Relevance (predictive/confirmatory/materiality) + Faithful Representation (complete/neutral/free from error)', 'Enhancing qualities: Comparability, Verifiability, Timeliness, Understandability'],
          ['OCI Items', 'Pension adjustments, Unrealized AFS debt, Foreign currency translation, Effective cash-flow hedges', 'Equity securities FV changes go to Net Income, never OCI!'],
          ['Accounting Changes (ASC 250)', 'Principle -> Retrospective to beginning RE; Estimate -> Prospective; Error -> Prior-period restatement', 'Change in depreciation method is treated prospectively as a change in estimate in depreciation'],
        ],
        retrieval: [
          'Which four items enter Other Comprehensive Income rather than Net Income under U.S. GAAP?',
          'How do retrospective changes in accounting principle differ from prospective changes in estimate?',
        ],
        transfer: 'Check first whether a security is debt (AFS -> OCI; Trading -> NI; HTM -> Amortized Cost) or equity (FV -> NI) before computing Net Income vs OCI.',
        check: {
          prompt: 'Under U.S. GAAP, where does an entity report an unrealized holding gain on Available-for-Sale (AFS) corporate debt securities when zero credit loss exists?',
          answerIndex: 0,
          choices: [
            'In Other Comprehensive Income (OCI), accumulating in AOCI within equity.',
            'Directly inside Operating Income above gross profit on the income statement.',
            'As a deferred revenue liability amortized over the bond\'s remaining term.',
            'Inside Cash Flows from Investing Activities as realized cash proceeds.',
          ],
          rationale: 'Under ASC 320, unrealized holding gains and non-credit losses on Available-for-Sale (AFS) debt securities bypass Net Income and are recognized in Other Comprehensive Income (accumulated in AOCI), whereas equity security FV changes enter Net Income.',
        },
      },
      {
        heading: 'ASC 606 Five-Step Revenue Recognition, Standalone Prices & Percentage-of-Completion',
        content: 'ASC 606 governs revenue from contracts with customers across five sequential steps: (1) Identify the contract, (2) Identify distinct performance obligations, (3) Determine the transaction price (constraining variable consideration to the amount probable of no significant reversal), (4) Allocate the transaction price to distinct performance obligations in proportion to their relative Standalone Selling Prices (SSPs), and (5) Recognize revenue as (over time) or when (point in time) each obligation is satisfied. On multi-year construction contracts recognized over time via the cost-to-cost input method, cumulative revenue equals `(Costs Incurred to Date / Total Estimated Contract Costs) × Contract Price`, while any expected total contract loss (`Total Est Costs > Contract Price`) MUST be recognized 100% immediately in the current period!',
        keyTerms: ['ASC 606 Five-Step Model', 'Relative Standalone Selling Price', 'Variable Consideration Constraint', 'Input Cost-to-Cost % Complete', 'Immediate Expected Contract Loss'],
        examples: [
          'Bundling software ($120,000 SSP) and 2-year support ($80,000 SSP) for $180,000 allocates 60% ($108,000) at delivery and 40% ($72,000) ratably over 24 months.',
          'Recognizing 100% of a $150,000 projected overall construction loss immediately in Year 2 as soon as revised total cost estimates ($2.15M) exceed the $2.00M contract price.',
        ],
        nonExamples: [
          'Recognizing nonrefundable upfront gym activation fees immediately on Day 1 when no distinct good or service is transferred until membership months elapse.',
          'Prorating an expected overall construction contract loss by the percentage of completion—GAAP requires immediate 100% recognition of total expected contract losses.',
        ],
        misconception: 'Allocating bundled discounts solely to the maintenance element—unless narrow residual/discount allocation criteria hold, ASC 606 allocates the total transaction price proportionally across all distinct performance obligations by relative SSP.',
        dataRows: [
          ['Relative SSP Allocation', '`Allocated_i = Transaction_Price * (SSP_i / Sum_of_SSPs)`', 'Recognize point-in-time elements upon control transfer; ratable elements over service period'],
          ['Over-Time Cost-to-Cost', '`% Complete = Costs_to_Date / (Costs_to_Date + Est_Costs_to_Complete)`', '`Current Yr Profit = (% Complete * Est Total Gross Profit) - Prior Gross Profit`'],
          ['Unprofitable Contract', '`Total Estimated Costs > Total Contract Price`', 'Recognize 100% of total expected loss immediately + reverse any prior cumulative profit!'],
        ],
        retrieval: [
          'How is transaction price allocated when a bundled contract sells below the sum of standalone selling prices?',
          'How does U.S. GAAP treat a multi-year over-time contract the moment estimated total costs exceed contract price?',
        ],
        transfer: 'Sum standalone selling prices first to compute exact relative percentages, and test `Total Est Costs > Contract Price` before applying `% Complete` on construction items.',
        check: {
          prompt: 'A vendor sells an equipment unit (standalone price $150,000) bundled with a two-year service plan (standalone price $50,000) for a combined contract price of $160,000. How much revenue is recognized upon equipment delivery?',
          answerIndex: 0,
          choices: [
            '$120,000 upon equipment delivery, with $40,000 deferred over two years.',
            '$150,000 upon equipment delivery, with $10,000 deferred over two years.',
            '$160,000 upon equipment delivery because maintenance is incidental.',
            '$80,000 upon equipment delivery using equal fifty-fifty splitting.',
          ],
          rationale: 'Total standalone selling price is $150,000 + $50,000 = $200,000; equipment represents 75% ($150k / $200k), allocating 75% × $160,000 = $120,000 recognized at point-in-time delivery and 25% ($40,000) recognized ratably over the two-year service period.',
        },
      },
      {
        heading: 'Inventory Valuation (FIFO/LIFO/LCNRV), PP&E Capitalization, Depreciation & Impairment',
        content: 'During periods of rising unit costs, FIFO yields the highest ending inventory and highest net income, whereas LIFO yields the highest Cost of Goods Sold (COGS) and lowest taxable income. Non-LIFO inventory (FIFO and Weighted Average) is measured at Lower of Cost or Net Realizable Value (`NRV = Selling Price - Costs of Completion/Disposal`), whereas LIFO and Retail Inventory use Lower of Cost or Market (`Market = middle value of Replacement Cost, NRV ceiling, and NRV - Normal Profit floor`). Depreciable PP&E applies Salvage Value immediately in Straight-Line and Sum-of-the-Years\'-Digits (`SYD`), whereas Double-Declining Balance (`DDB = 2/N × Carrying Value`) ignores salvage initially—never depreciating book value below salvage! Two-step PP&E impairment (ASC 360) tests recoverability using **undiscounted** future cash flows (`Book Value > Undiscounted CF`), then measures the impairment loss using **Fair Value** (`Book Value - Fair Value`).',
        keyTerms: ['FIFO vs LIFO Inflation Effects', 'LCNRV vs Lower of Cost or Market', 'DDB vs SYD vs Straight-Line', 'Two-Step PP&E Impairment (ASC 360)', 'Capitalized Interest'],
        examples: [
          'Machine cost $200,000, salvage $20,000, 5-year life under DDB (40%): Year 1 = $80,000 (BV $120,000); Year 2 = $48,000 (BV $72,000).',
          'Testing Equipment (BV $500k, Undiscounted CFs $520k, Fair Value $430k): Step 1 passes ($520k >= $500k recoverable), so $0 impairment loss is recorded!',
        ],
        nonExamples: [
          'Subtracting salvage value from initial cost before multiplying by 2/N in Year 1 Double-Declining Balance depreciation.',
          'Measuring PP&E impairment loss as `Book Value - Undiscounted Cash Flows` instead of `Book Value - Fair Value` once Step 1 fails.',
        ],
        misconception: 'Recording an ASC 360 PP&E impairment whenever Fair Value drops below Book Value—if Step 1 **undiscounted** expected future cash flows still equal or exceed Book Value, the asset is recoverable and **$0** impairment is recognized!',
        dataRows: [
          ['FIFO vs LIFO (Rising Costs)', 'FIFO: Highest Ending Inv, Lowest COGS, Highest NI; LIFO: Highest COGS, Lowest Tax', 'Periodic vs Perpetual FIFO always yield identical COGS & Ending Inventory!'],
          ['DDB Depreciation', '`Expense = (2 / Useful_Life) * Beginning_Carrying_Value` (ignore salvage until floor)', 'Stop depreciating once Carrying Value reaches Salvage Value'],
          ['ASC 360 Impairment', 'Step 1 Gate (`CV > Undiscounted CFs`): if failed, Step 2 Loss = `CV - Fair Value`', 'Restoration (reversal) of held-for-use PP&E impairment is prohibited under U.S. GAAP'],
        ],
        retrieval: [
          'Why do Periodic FIFO and Perpetual FIFO always produce the exact same Ending Inventory and COGS?',
          'Distinguish the cash-flow metric used in Step 1 of ASC 360 PP&E impairment from the valuation metric used in Step 2.',
        ],
        transfer: 'Never subtract salvage upfront in DDB, and always run the Step 1 undiscounted recoverability gate before computing any ASC 360 impairment loss.',
        check: {
          prompt: 'Equipment with a carrying value of $400,000 generates expected undiscounted future cash flows of $370,000 and has a current fair value of $310,000. Under ASC 360, what impairment loss is recognized?',
          answerIndex: 0,
          choices: [
            '$90,000 impairment loss, writing the asset down to its $310,000 fair value.',
            '$30,000 impairment loss, writing the asset down to $370,000 undiscounted flows.',
            '$0 impairment loss because fair value exceeds seventy-five percent of book.',
            '$60,000 impairment loss, splitting the difference between cash flows and fair value.',
          ],
          rationale: 'Step 1 recoverability fails because carrying value ($400,000) exceeds undiscounted future cash flows ($370,000); Step 2 then measures the impairment loss as Carrying Value minus Fair Value ($400,000 - $310,000 = $90,000), establishing a new $310,000 depreciation base.',
        },
      },
      {
        heading: 'Bonds Payable, Effective-Interest Amortization, Issuance Costs & Extinguishment',
        content: 'Bonds sell at a **discount** (`Proceeds < Face`) when the stated coupon rate is below the market yield, and at a **premium** (`Proceeds > Face`) when the coupon exceeds market yield. Under the U.S. GAAP Effective-Interest Method: `Interest Expense = Beginning Carrying Value × Market Yield per Period`, `Cash Interest Paid = Face Value × Stated Coupon per Period`, and the difference amortizes the discount (increasing carrying value toward Face every period, so interest expense rises over time!) or amortizes the premium (decreasing carrying value toward Face, so interest expense falls over time). Bond issuance costs reduce initial net carrying value as a direct deduction from the bond liability (amortized into interest expense), and early retirement recognizes an ordinary `Gain/Loss on Extinguishment = Net Carrying Value - Reacquisition Price`.',
        keyTerms: ['Discount vs Premium Pricing', 'Effective-Interest Method', 'Carrying Value Trajectory', 'Debt Issuance Costs (Contra-Liability)', 'Gain/Loss on Extinguishment'],
        examples: [
          '$1,000,000 8% semiannual bond issued at $925,600 to yield 10% (`5%` semiannually): Period 1 Interest Expense = `$925,600 × 5% = $46,280`, Cash = `$40,000`, Discount Amortized = `$6,280`, Ending CV = `$931,880`.',
          'Retiring a $500,000 bond with $14,000 unamortized discount and $4,000 unamortized issuance costs (`Net CV = $482,000`) at `98` (`$490,000`) yields an `$8,000` Loss on Extinguishment.',
        ],
        nonExamples: [
          'Multiplying Face Value by Market Rate or Carrying Value by Stated Rate—Interest Expense is ALWAYS `Carrying Value × Market Rate`.',
          'Recording bond issuance costs as an intangible asset rather than a contra-liability deduction from Bonds Payable under U.S. GAAP.',
        ],
        misconception: 'Thinking unamortized bond discount increases carrying value—unamortized discount and unamortized debt issuance costs *subtract* from Face Value (`CV = Face - Unamortized Discount - Unamortized Issuance Costs`), while unamortized premium *adds* to Face Value.',
        dataRows: [
          ['Cash Interest Paid', '`Face Value * (Annual Stated Rate / Periods_per_Year)`', 'Remains constant every interest date over the life of a fixed-rate bond'],
          ['Effective Interest Expense', '`Beginning Carrying Value * (Annual Market Yield / Periods_per_Year)`', 'Rises each period on a Discount bond; falls each period on a Premium bond'],
          ['Early Extinguishment', '`Net CV = Face + Premium - Discount - Unamortized Issuance Costs`', 'Compare `Net CV` against cash paid (`excluding accrued interest`) for Gain/Loss'],
        ],
        retrieval: [
          'Why does semiannual Effective Interest Expense increase each period on a bond issued at a discount?',
          'How do unamortized bond issuance costs affect Net Carrying Value upon early bond retirement?',
        ],
        transfer: 'Anchor every bond schedule row with two products: `Cash = Face × Stated` and `Expense = Carrying Value × Market`, adjusting Carrying Value toward Face.',
        check: {
          prompt: 'On January 1, a company issues $1,000,000 of 6% semiannual bonds (paying June 30 and December 31) for $918,000 to yield an 8% annual market rate. What is June 30 interest expense and ending carrying value?',
          answerIndex: 0,
          choices: [
            '$36,720 interest expense and $924,720 ending carrying value.',
            '$30,000 interest expense and $918,000 ending carrying value.',
            '$40,000 interest expense and $928,000 ending carrying value.',
            '$73,440 interest expense and $961,440 ending carrying value.',
          ],
          rationale: 'Semiannual market yield is 8% / 2 = 4% and semiannual coupon is 6% / 2 = 3%; June 30 Interest Expense = $918,000 × 4% = $36,720 vs Cash Paid = $1,000,000 × 3% = $30,000, amortizing $6,720 of discount to reach $918,000 + $6,720 = $924,720.',
        },
      },
      {
        heading: 'ASC 842 Leases, Contingent Liabilities (ASC 450) & Deferred Income Taxes (ASC 740)',
        content: 'Under **ASC 842**, lessees recognize a Right-of-Use (ROU) Asset and Lease Liability on the balance sheet for BOTH Finance and Operating leases (`short-term <= 12-month election excluded`) equal to the Present Value of remaining lease payments discounted at the rate implicit in the lease (if known) or the lessee\'s incremental borrowing rate. A lease is classified as a **Finance Lease** if ANY of the **OWNES** criteria hold: (O) Ownership transfers, (W) Written purchase option reasonably certain of exercise, (N) Net PV of payments >= substantially all (~90%) of asset FV, (E) Economic life major part (~75%+), or (S) Specialized asset with no alternative use. Finance leases record separate Interest + ROU Amortization, whereas Operating leases record a single straight-line Lease Expense! Under **ASC 450**, accrue a loss contingency ONLY when **Probable AND Reasonably Estimable** (`U.S. GAAP uses the low end of an equally likely range!`), and never accrue gain contingencies. Under **ASC 740**, future taxable amounts create **Deferred Tax Liabilities (`DTLs`)** and future deductible amounts create **Deferred Tax Assets (`DTAs`)** measured at **enacted future tax rates**.',
        keyTerms: ['ASC 842 OWNES Criteria', 'Finance vs Operating Lessee Expense', 'ASC 450 Probable & Low-End Range', 'ASC 740 DTA / DTL Enacted Rate', 'Valuation Allowance (>50% More Likely Than Not)'],
        examples: [
          'Accruing $2,000,000 under U.S. GAAP when legal counsel deems a lawsuit loss probable within an equally likely range of $2,000,000 to $3,500,000 (disclosing the extra $1.5M exposure).',
          'Recording a $25,200 DTL (`$120,000 MACRS excess depreciation × 21% enacted future rate`) and establishing a DTA Valuation Allowance when it is more likely than not (`> 50%`) part of a DTA will go unrealized.',
        ],
        nonExamples: [
          'Accruing the midpoint ($2.75M) of an equally likely litigation loss range—IFRS uses the midpoint, whereas U.S. GAAP (ASC 450) accrues the **minimum (low end)** when no single point is best!',
          'Leaving a 5-year office Operating Lease off the lessee\'s balance sheet—ASC 842 capitalizes ROU Asset + Lease Liability on the balance sheet for Operating leases > 12 months.',
        ],
        misconception: 'Thinking Operating Leases stay off the balance sheet—under ASC 842, both Finance and Operating leases > 12 months put an ROU Asset and Lease Liability on the balance sheet; they differ on the **income statement** (front-loaded Interest + Amortization vs single straight-line Lease Expense) and cash flow classification.',
        dataRows: [
          ['ASC 842 Lessee (>12m)', 'Both Finance & Operating recognize `ROU Asset` & `Lease Liability = PV(payments)`', 'Finance (`OWNES`): Interest + Amort; Operating: single straight-line Lease Expense'],
          ['ASC 450 Contingencies', 'Probable + Estimable -> Accrue & Disclose (low end of equal range); Reasonably Possible -> Disclose only; Remote -> Ignore (except guarantees)', 'Gain contingencies: NEVER accrue before realized!'],
          ['ASC 740 Deferred Tax', 'Future Taxable (MACRS > Book) -> `DTL`; Future Deductible (Warranty/Unearned Rev) -> `DTA`', 'Multiply temporary difference by **enacted** future tax rate; Permanent diffs (muni interest, fines) = 0 deferred tax'],
        ],
        retrieval: [
          'What five criteria (`OWNES`) classify a lease as a Finance Lease under ASC 842, and how does an Operating Lease\'s income statement expense differ?',
          'Under U.S. GAAP ASC 450, what dollar amount is accrued when a probable loss falls in an equally likely range of $400,000 to $700,000?',
        ],
        transfer: 'Check `OWNES` on every lease, pick the **low end** of equally likely probable U.S. GAAP contingencies, and ignore permanent differences (`muni interest, fines`) when computing DTAs/DTLs.',
        check: {
          prompt: 'Legal counsel advises that an ongoing patent lawsuit loss is probable and estimates all outcomes between $600,000 and $1,000,000 are equally likely. Under U.S. GAAP (ASC 450), what liability must be accrued?',
          answerIndex: 0,
          choices: [
            '$600,000 accrued liability, with footnote disclosure of the additional $400,000 exposure.',
            '$800,000 accrued liability using the arithmetic midpoint of the range.',
            '$1,000,000 accrued liability under maximum balance-sheet conservatism.',
            '$0 accrued liability until a final non-appealable verdict is paid in cash.',
          ],
          rationale: 'When a loss contingency is probable and estimated as a range where no single amount within the range is a better estimate than any other, U.S. GAAP (ASC 450) requires accruing the minimum (low end) of the range ($600,000) and disclosing the upper $1,000,000 bound in the notes.',
        },
      },
    ],
  },
  {
    domainNumber: 2,
    summary: 'Master stockholders\' equity, treasury stock, Basic and Diluted EPS, indirect/direct Statements of Cash Flows, financial ratio analysis, equity-method vs consolidated reporting, governmental fund accounting (modified accrual vs accrual), and Not-for-Profit net-asset classifications.',
    objective: 'Prepare and analyze equity transactions, Basic/Diluted EPS, ASC 230 cash flows, financial ratios, GASB governmental fund statements, and ASC 958 Not-for-Profit financial reports.',
    sections: [
      {
        heading: 'Stockholders\' Equity, Treasury Stock (Cost vs Par) & Basic/Diluted EPS (ASC 260)',
        content: 'Under the widely tested **Cost Method**, repurchasing Treasury Stock debits contra-equity `Treasury Stock` for total cash paid (leaving Common Stock and APIC untouched until reissued above/below cost). Stock splits and stock dividends adjust weighted-average shares **retroactively** to the beginning of the earliest period presented! **Basic EPS** equals `(Net Income - Preferred Dividends) / Weighted-Average Common Shares` (deducting declared noncumulative preferred dividends, or 1-year cumulative preferred dividends whether declared or not). **Diluted EPS** tests potentially dilutive securities one by one from most dilutive to least dilutive (excluding anti-dilutive items!): **In-the-money Options/Warrants** use the **Treasury-Stock Method** (`Proceeds = Options × Strike` assumed to buy back shares at the **average market price**), while **Convertible Bonds/Preferred Stock** use the **If-Converted Method** (adding back **after-tax** bond interest `I × [1 - t]` or preferred dividends to the numerator and converted shares to the denominator).',
        keyTerms: ['Treasury Stock Cost Method', 'Small (<20-25%) vs Large Stock Dividend', 'Basic EPS Preferred Dividend Rule', 'Treasury-Stock Method (Options)', 'If-Converted Method & Anti-Dilution'],
        examples: [
          'Small stock dividend (`10%`, < 20-25%): capitalize Retained Earnings at **Fair Market Value**; Large stock dividend (`> 20-25%`): capitalize Retained Earnings at **Par Value**.',
          '40,000 options with $15 strike when average stock price is $25: proceeds $600,000 repurchase 24,000 shares @ $25, adding `16,000` net dilutive shares to Diluted EPS.',
        ],
        nonExamples: [
          'Recognizing a gain or loss on the income statement when a corporation buys or resells its own Treasury Stock—corporations NEVER recognize income-statement gains/losses on own-stock transactions!',
          'Including convertible bonds in Diluted EPS when their per-share incremental effect (`After-Tax Interest / New Shares`) exceeds Basic EPS (anti-dilutive!).',
        ],
        misconception: 'Using the year-end stock price instead of the **average market price** in the Treasury-Stock Method for Diluted EPS options, or forgetting to tax-effect (`1 - tax rate`) convertible bond interest in the If-Converted numerator.',
        dataRows: [
          ['Basic EPS', '`(Net Income - Preferred Divs) / Weighted-Avg Common Shares`', 'Deduct cumulative preferred div even if undeclared; stock splits apply retroactively'],
          ['Options (Treasury-Stock)', '`Incremental Shares = N - (N * Exercise_Price / Avg_Market_Price)`', 'Dilutive ONLY when `Avg_Market_Price > Exercise_Price` (in the money)'],
          ['Convertible Bonds (If-Converted)', 'Add `Interest * (1 - Tax_Rate)` to numerator; add converted shares to denominator', 'Reject as **anti-dilutive** if incremental EPS contribution > Basic EPS'],
        ],
        retrieval: [
          'How do small stock dividends (<20-25%) and large stock dividends (>20-25%) differ in how much Retained Earnings is reclassified?',
          'When are stock options vs convertible bonds excluded as anti-dilutive in Diluted EPS?',
        ],
        transfer: 'Compute Basic EPS first as your anti-dilution benchmark, then test options (`Avg Price > Strike`) and convertibles (`After-Tax Int / Shares < Basic EPS`) in sequence.',
        check: {
          prompt: 'A corporation reports $660,000 net income, $60,000 of cumulative preferred dividends, 150,000 weighted-average common shares, and 20,000 vested options exercisable at $30 when the average market price was $40. What is Diluted EPS?',
          answerIndex: 0,
          choices: [
            '$3.87 per unit ($600,000 numerator divided across 155,000 denominator).',
            '$4.00 per share (options ignored because strike price is below market).',
            '$3.53 per share (adding all 20,000 option shares without buyback offset).',
            '$4.26 per share (omitting cumulative preferred dividends from numerator).',
          ],
          rationale: 'Numerator = $660,000 - $60,000 = $600,000 (Basic EPS = $600k / 150k = $4.00); under the Treasury-Stock Method, 20,000 × $30 = $600,000 proceeds repurchase $600,000 / $40 = 15,000 shares, adding 5,000 incremental shares -> $600,000 / 155,000 = $3.87 per share.',
        },
      },
      {
        heading: 'Statement of Cash Flows (ASC 230): Indirect & Direct Operating, Investing & Financing',
        content: 'ASC 230 classifies cash and cash equivalents (original maturity **<= 3 months** from purchase date!) across three activities: **Operating** (cash effects of Net Income items—interest paid, interest received, dividends received, income taxes, working capital), **Investing** (buying/selling PP&E, intangibles, AFS/HTM debt & equity investments, and making/collecting principal on loans to others), and **Financing** (issuing/repurchasing stock, paying cash dividends to shareholders, and borrowing/repaying debt & finance-lease principal). Under the **Indirect Operating Method**, start with **Net Income**: add non-cash expenses (`Depreciation, Amortization, Bond Discount Amortization`) and **Losses** on PP&E/debt sales; subtract **Gains** and Bond Premium Amortization; subtract increases in operating current assets (`AR, Inventory, Prepaids`); and add increases in operating current liabilities (`AP, Accrued Liabilities, Unearned Revenue`). Significant non-cash investing/financing activities (e.g., converting bonds to stock or signing a lease/mortgage for land) go in supplemental disclosures!',
        keyTerms: ['Cash Equivalents (<= 3 Months Original Maturity)', 'Indirect Operating Adjustments', 'Interest & Dividends Classification (GAAP)', 'Investing Full Sale Proceeds vs Gain', 'Supplemental Non-Cash Disclosures'],
        examples: [
          'Selling equipment (Book Value $40,000) for $55,000 cash: subtract the $15,000 Gain inside Indirect Operating Cash Flows AND report the full **+$55,000** cash inflow in Investing Activities!',
          'Paying $35,000 cash interest on bonds is **Operating** under U.S. GAAP, whereas paying $50,000 cash dividends to common stockholders is **Financing**.',
        ],
        nonExamples: [
          'Classifying Interest Paid as a Financing outflow or Dividends Received as an Investing inflow—under U.S. GAAP both belong in **Operating Activities**!',
          'Treating a 5-year Treasury bond purchased 45 days before its maturity date as a 5-year investment—because its maturity *at the date the company bought it* is <= 3 months, it IS a cash equivalent!',
        ],
        misconception: 'Forgetting to subtract Investing **Gains** (or add Losses) from Net Income in Indirect Operating Cash Flows—leaving the gain inside Net Income while also recording full sale proceeds in Investing double-counts the gain!',
        dataRows: [
          ['Operating (Indirect)', 'Start w/ NI: `+ Depr/Amort + Losses - Gains - ΔOpCA + ΔOpCL`', 'Includes Interest Paid, Interest Received, Dividends Received, & Income Taxes'],
          ['Investing', 'Cash paid/received for PP&E, AFS/HTM/Equity investments, & loan principal', 'Report **total cash proceeds** received on PP&E disposal (not book value)'],
          ['Financing', 'Issuing/buying back stock, **Dividends Paid**, issuing/repaying debt principal', 'Non-cash swaps (bond -> stock, ROU lease inception) disclosed supplementally'],
        ],
        retrieval: [
          'Where do Interest Paid, Dividends Received, and Dividends Paid appear on a U.S. GAAP Statement of Cash Flows?',
          'How is a $20,000 gain on selling land for $110,000 cash handled across Operating and Investing sections?',
        ],
        transfer: 'Flip signs on Operating Assets (`AR up -> Cash down`), match signs on Operating Liabilities (`AP up -> Cash up`), and strip non-operating Gains/Losses out of Net Income.',
        check: {
          prompt: 'A company reports $240,000 net income, $35,000 depreciation expense, a $12,000 gain on sale of equipment (sold for $50,000 cash), an $18,000 increase in accounts receivable, and a $9,000 increase in accounts payable. What is Net Cash Provided by Operating Activities?',
          answerIndex: 0,
          choices: [
            '$254,000 net cash provided by operating activities.',
            '$278,000 net cash provided by operating activities.',
            '$304,000 net cash provided by operating activities.',
            '$272,000 net cash provided by operating activities.',
          ],
          rationale: 'Under the Indirect Method: $240,000 Net Income + $35,000 Depreciation - $12,000 Gain on Equipment Sale - $18,000 AR Increase + $9,000 AP Increase = $254,000 Operating Cash Flow (the $50,000 sale proceeds go to Investing).',
        },
      },
      {
        heading: 'Financial Ratios, Equity Method (20–50%), Consolidations (>50%) & Subsequent Events',
        content: 'Analysts evaluate liquidity, activity, solvency, and profitability ratios—distinguishing **Quick Ratio** (`[Cash + Marketable Securities + Net AR] / Current Liabilities`, strictly excluding Inventory and Prepaids!) from Current Ratio (`CA / CL`), **AR Turnover** (`Net Credit Sales / Average AR`), **Inventory Turnover** (`COGS / Average Inventory`), and **DuPont ROE** (`Net Margin × Asset Turnover × Equity Multiplier`). For intercorporate equity investments: `< 20%` (no significant influence) uses Fair Value Through Net Income (`ASC 321`); **`20%–50%` significant influence** uses the **Equity Method** (`Carry = Cost + % Investee NI - % Dividends Received - FV Excess Amortization`, where dividends *reduce* the investment carrying amount rather than creating income!); and **`> 50%` control** requires full **Consolidation** (`100%` of subsidiary assets/liabilities at acquisition-date Fair Value + Goodwill + Noncontrolling Interest, eliminating 100% of intercompany balances/transactions!). **Recognized Subsequent Events** (Type 1—conditions existing AT the balance-sheet date, like a customer bankruptcy confirming Year-End AR uncollectibility) require **financial-statement adjustment**, whereas **Nonrecognized Subsequent Events** (Type 2—new conditions arising AFTER year-end, like a January warehouse fire) require **footnote disclosure only**.',
        keyTerms: ['Quick (Acid-Test) Ratio', 'DuPont ROE Decomposition', 'Equity Method (Dividends Reduce Investment)', 'Consolidation Eliminations (`CAR IN BIG`)', 'Type 1 vs Type 2 Subsequent Events'],
        examples: [
          'Investor buys 30% of Investee for $500,000; Investee earns $200,000 NI and pays $80,000 total cash dividends: Equity Income = `30% × $200k = $60,000`, Ending Investment = `$500k + $60k - (30% × $80k = $24k) = $536,000`.',
          'Settling a pre-existing December 31 lawsuit in February before 10-K issuance is a **Type 1 Recognized Subsequent Event** adjusting December 31 liabilities.',
        ],
        nonExamples: [
          'Recording cash dividends received from a 30%-owned Equity-Method investee as Dividend Revenue—under the Equity Method, dividends are a return of investment (`Dr Cash / Cr Investment`)!',
          'Accruing a casualty loss on the December 31 balance sheet for a tornado that struck on January 18 (**Type 2 Nonrecognized** -> disclose in notes only!).',
        ],
        misconception: 'Including Inventory or Prepaid Insurance in the numerator of the Quick (Acid-Test) Ratio, or treating Equity-Method dividends as income.',
        dataRows: [
          ['Quick Ratio vs Current', '`Quick = (Cash + Mkt Sec + Net AR) / CL` (excludes Inv & Prepaids)', '`Inventory Turnover = COGS / Avg Inv`; `Days in Inv = 365 / Turnover`'],
          ['Equity Method (20-50%)', '`Investment = Cost + %NI - %Dividends - %Amort_of_FV_Diff`', 'Income statement shows `%NI - %Amort` ONLY; dividends reduce Investment asset'],
          ['Subsequent Events (ASC 855)', 'Existed at BS date -> **Adjust & Disclose**; Arose after BS date -> **Disclose Only**', 'SEC filers evaluate through **issuance date**; non-issuers through **available-to-be-issued date**'],
        ],
        retrieval: [
          'How do cash dividends received affect Net Income and the Investment account under Fair Value (<20%) versus the Equity Method (20-50%)?',
          'Distinguish a Type 1 Recognized Subsequent Event from a Type 2 Nonrecognized Subsequent Event.',
        ],
        transfer: 'Ask on every subsequent event: *"Did the underlying condition exist on December 31?"* (`Yes = Adjust`, `No = Disclose only`).',
        check: {
          prompt: 'On January 1, Parent Corp acquires 30% significant influence in Sub Co for $400,000 (book value equals fair value). During the year, Sub Co earns $150,000 net income and pays $50,000 in total cash dividends. What ending Investment balance does Parent report?',
          answerIndex: 0,
          choices: [
            '$430,000 ending investment ($400,000 + $45,000 share of income - $15,000 share of dividends).',
            '$445,000 ending investment (recording $15,000 dividends as separate dividend revenue).',
            '$460,000 ending investment (adding both $45,000 income and $15,000 dividends).',
            '$400,000 ending investment (carrying equity-method stock at historical cost).',
          ],
          rationale: 'Under the Equity Method (ASC 323), Parent increases the Investment by 30% × $150,000 = $45,000 Equity Income and reduces the Investment by 30% × $50,000 = $15,000 cash dividends received, yielding $400,000 + $45,000 - $15,000 = $430,000.',
        },
      },
      {
        heading: 'State & Local Governmental Accounting (GASB): Fund Structure & Modified Accrual',
        content: 'GASB divides governmental funds into **three fund categories (`11` fund types)**:\n1. **Governmental Funds (`GRaSPP` — General, Special Revenue, Debt Service, Capital Projects, Permanent)**: use the **Current Financial Resources** measurement focus and **Modified Accrual** basis (revenues recognized when **Measurable and Available**—typically collected within `60 days` of year-end; **no fixed assets and no long-term debt** on the balance sheet—capital outlays and debt principal/interest are recorded as *Expenditures*, while bond issuances are *Other Financing Sources*! Fund Balance uses **N-R-C-A-U**: `Nonspendable, Restricted, Committed, Assigned, Unassigned`).\n2. **Proprietary Funds (`SE` — Internal Service & Enterprise)**: use **Economic Resources + Full Accrual** (business-type, has Statement of Cash Flows in 4 categories).\n3. **Fiduciary Funds (`CIPPOE` — Pension/OPEB Trust, Investment Trust, Private-Purpose Trust, Custodial)**: use **Economic Resources + Full Accrual** (excluded from Government-Wide statements!). Government-Wide statements convert `GRaSPP` to full accrual via **CPAS RIDES** reconciliations.',
        keyTerms: ['GRaSPP Modified Accrual (Measurable & Available)', 'SE Proprietary & CIPPOE Fiduciary (Full Accrual)', 'Fund Balance Hierarchy (N-R-C-A-U)', 'Capital Outlay Expenditures vs Fixed Assets', 'Fund-to-Government-Wide Reconciliation'],
        examples: [
          'General Fund buys a $180,000 fire truck for cash: records **$180,000 Capital Outlay Expenditure** (zero fixed asset or depreciation inside the General Fund; capitalized & depreciated in Government-Wide Governmental Activities!).',
          'Reconciling Governmental Fund Balance ($500k) to Government-Wide Net Position: `+$2,000k Net Capital Assets - $1,100k Bonds Payable + $80k Internal Service Fund Net Position = $1,480k`.',
        ],
        nonExamples: [
          'Recording long-term Bonds Payable as a liability inside the Capital Projects or General Fund—Governmental Funds record bond proceeds as **Other Financing Sources**!',
          'Consolidating Pension Trust or Custodial **Fiduciary Funds** into Government-Wide Governmental Activities—Fiduciary resources belong to external parties and are excluded!',
        ],
        misconception: 'Depreciating buildings or accruing unmatured bond interest inside Governmental (`GRaSPP`) Funds—`GRaSPP` funds measure current financial flows only (`Expenditures`), leaving capital assets, depreciation, and long-term debt to Proprietary, Fiduciary, and Government-Wide full-accrual statements.',
        dataRows: [
          ['Governmental (`GRaSPP`)', 'Current Financial Resources + **Modified Accrual** (`Measurable & Available <= 60d`)', 'No fixed assets, no LT debt; uses `Expenditures` & `N-R-C-A-U` Fund Balances'],
          ['Proprietary (`SE`)', 'Economic Resources + **Full Accrual** (`Internal Service` -> Gov Activities; `Enterprise` -> BTA)', '4-section Cash Flow Statement (Operating, Noncapital Fin, Capital/Related Fin, Investing)'],
          ['Fiduciary (`CIPPOE`)', 'Economic Resources + **Full Accrual** (Pension, Investment, Private-Purpose, Custodial)', 'Reported in Fiduciary Fund statements ONLY—**excluded** from Government-Wide statements!'],
        ],
        retrieval: [
          'Which five fund types (`GRaSPP`) use Modified Accrual, and how do they record purchasing a police cruiser or issuing 20-year bonds?',
          'Why are Fiduciary Funds (`CIPPOE`) excluded from the Government-Wide Statement of Net Position?',
        ],
        transfer: 'Identify the fund acronym (`GRaSPP` = Modified Accrual / Expenditures; `SE` & `CIPPOE` = Full Accrual) before selecting asset vs expenditure treatment.',
        check: {
          prompt: 'A city\'s General Fund purchases $220,000 of snowplow equipment using current tax revenues. How is this transaction reported on the General Fund Statement of Revenues, Expenditures, and Changes in Fund Balance?',
          answerIndex: 0,
          choices: [
            'As a $220,000 capital outlay expenditure in the General Fund.',
            'As a $220,000 depreciable fixed asset amortized over ten years in the General Fund.',
            'As an Other Financing Use transferred to the Pension Custodial Fund.',
            'Excluded completely from General Fund statements until the snowplow is sold.',
          ],
          rationale: 'Governmental (GRaSPP) funds use the current financial resources measurement focus and modified accrual basis, recording capital acquisitions in full as Capital Outlay Expenditures rather than capitalizing depreciable fixed assets in the fund.',
        },
      },
      {
        heading: 'Not-for-Profit Accounting (ASC 958): Donor Restrictions, Pledges & Functional Expenses',
        content: 'Private Not-for-Profit (`NFP`) organizations use **Full Accrual U.S. GAAP (`ASC 958`)** and classify Net Assets into **exactly two classes**: **Net Assets Without Donor Restrictions** (including **board-designated** reserves—because only *external donors* can create a donor restriction!) and **Net Assets With Donor Restrictions** (time-restricted, purpose-restricted, or perpetual endowment corpus). Unconditional promises to give (pledges) are recognized immediately as revenue at Present Value net of allowance, whereas **conditional promises** (containing **both** a donor-imposed barrier AND a right of return/release) are NOT recognized until the barrier is overcome! Contributed professional services are recognized (`Dr Expense / Cr Contribution Revenue` at FV) **ONLY** if they (S) create/enhance nonfinancial assets OR (O) require **Specialized skills**, are performed by professionals possessing those skills (`CPA, attorney, nurse, electrician`), and would **Otherwise** need to be purchased (`SOME` criteria). All NFPs must present expenses by **both Nature (salaries, rent) and Function (`Program Services` vs `Supporting Activities`: Management & General + Fundraising)**.',
        keyTerms: ['Two Net Asset Classes (With vs Without Donor Restrictions)', 'Board-Designated = Without Donor Restrictions', 'Unconditional vs Conditional Pledges', 'Contributed Specialized Services (`SOME`)', 'Net Assets Released from Restrictions'],
        examples: [
          'Board votes to set aside $300,000 of unrestricted cash for a future roof: remains inside **Net Assets Without Donor Restrictions**!',
          'Spending $75,000 of a donor\'s pediatric-research grant satisfies the purpose restriction: `Net Assets Released from Restrictions` decreases *With Donor Restrictions* (`-$75k`) and increases *Without Donor Restrictions* (`+$75k`), while all expenses are reported inside *Without Donor Restrictions*!',
        ],
        nonExamples: [
          'Classifying internal Board-designated endowment funds inside *Net Assets With Donor Restrictions*.',
          'Recording $10,000 of contributed revenue when uncertified volunteers stuff fundraising envelopes (fails specialized-skills criteria!).',
        ],
        misconception: 'Reporting restricted program expenses directly inside the *With Donor Restrictions* column—under ASC 958, **all** expenses decrease **Net Assets Without Donor Restrictions**, after reclassifying satisfied amounts via *Net Assets Released from Restrictions*.',
        dataRows: [
          ['Without Donor Restrictions', 'Unrestricted gifts, fee revenue, **Board-designated funds**, and **100% of NFP Expenses**', 'Increases by *Net Assets Released from Restrictions* when purpose/time conditions are met'],
          ['With Donor Restrictions', 'External donor time/purpose grants & perpetual endowments (never internal board votes)', 'Conditional grants (`barrier + right of return`) wait as refundable advances until met'],
          ['Donated Services (`SOME`)', 'Recognize @ FV ONLY if enhancing nonfinancial asset OR Specialized skill Otherwise bought', 'Cash flows: Donor-restricted cash for **long-term** (building/endowment) = **Financing**!'],
        ],
        retrieval: [
          'Why do Board-designated reserves belong in Net Assets Without Donor Restrictions?',
          'When are donated volunteer services recognized as revenue and expense on an NFP\'s Statement of Activities?',
        ],
        transfer: 'Check *who* imposed the restriction (`External Donor = With`, `Internal Board = Without`), and test `Specialized + Otherwise Purchased` on every donated service item.',
        check: {
          prompt: 'A charity\'s Board of Trustees votes to earmark $500,000 of unrestricted operating surplus for a future building expansion, while an external donor contributes $120,000 restricted to next year\'s youth scholarships. How are these classified?',
          answerIndex: 0,
          choices: [
            '$500,000 Without Donor Restrictions and $120,000 With Donor Restrictions.',
            '$620,000 With Donor Restrictions because both amounts are earmarked for future use.',
            '$500,000 With Donor Restrictions and $120,000 Deferred Liability.',
            '$620,000 Without Donor Restrictions until cash is disbursed.',
          ],
          rationale: 'Under ASC 958, only external donors can impose donor restrictions—internal governing-board designations ($500,000) remain part of Net Assets Without Donor Restrictions, whereas the external donor\'s scholarship gift ($120,000) increases Net Assets With Donor Restrictions.',
        },
      },
    ],
  },
  {
    domainNumber: 3,
    summary: 'Master AICPA and PCAOB/SOX auditor independence and ethics, engagement acceptance, materiality, fraud risk (AU-C 240), the Audit Risk Model (DR = AR / [IR × CR]), COSO internal controls and ITGCs, management assertions, Attribute and Monetary Unit Sampling (MUS), audit opinion modifications, and SSARS/SSAEs.',
    objective: 'Apply AICPA AU-C, PCAOB AS, SSARS, and SSAE standards to plan audits, evaluate internal controls, execute statistical sampling, and issue appropriate assurance reports.',
    sections: [
      {
        heading: 'AICPA Code of Conduct, Covered-Member Independence, PCAOB & Sarbanes-Oxley (SOX)',
        content: 'An auditor must maintain independence in both **Fact (state of mind)** and **Appearance** on all audit/attestation engagements (`Compilation under SSARS does NOT require independence, though lack of independence must be disclosed!`). Under the AICPA **Covered Member** rule (engagement team, chain of command, 10+ hr non-attest partners/managers, and partners in the lead engagement partner\'s office), **ANY direct financial interest** (even 1 share of stock, regardless of materiality!) or **material indirect financial interest** impairs independence immediately—extending to spouses/dependents (`immediate family`), while Employment in a **Key Position** (`CEO, CFO, Controller`) by close relatives also impairs independence. Under **Sarbanes-Oxley (`SOX`) & PCAOB** rules for public **Issuers**, audit firms are **prohibited** from providing bookkeeping, valuation, actuarial, internal audit outsourcing, IT financial system design, or management functions to audit clients; the **Audit Committee** (100% independent board directors) pre-approves permissible tax/audit services; **lead/concurring audit partners rotate every `5 years`**; and a **1-year cooling-off period** applies before an engagement member joins the issuer as CEO/CFO/Controller.',
        keyTerms: ['Direct vs Material Indirect Financial Interest', 'Covered Member & Immediate Family', 'SOX Prohibited Non-Audit Services (Issuers)', '5-Year Lead Partner Rotation (Issuers)', 'Compilation Independence Disclosure'],
        examples: [
          'A partner in the Chicago office where the lead audit partner practices owns **1 share ($40)** of audit client stock: she is a Covered Member with a **direct financial interest**, so firm independence is impaired regardless of immateriality!',
          'Issuing a SSARS **Compilation** report when the CPA owns 5% of the non-issuer client is **permitted** as long as a separate paragraph discloses `"We are not independent with respect to XYZ Company"` (without stating why, or stating reasons for all if disclosed).',
        ],
        nonExamples: [
          'Claiming a $200 direct common-stock holding by an engagement senior is permissible because it is immaterial to her net worth—direct financial interests have **zero** materiality threshold!',
          'Allowing a PCAOB audit firm to design and implement a public issuer\'s general ledger ERP system while auditing its 10-K.',
        ],
        misconception: 'Applying a materiality test to **direct** financial interests—materiality applies ONLY to *indirect* financial interests (e.g., owning a diversified mutual fund that holds <5% of client stock); **any** direct financial interest by a Covered Member impairs independence.',
        dataRows: [
          ['Direct Financial Interest', 'Stock, bonds, options held directly by Covered Member or immediate family', '**Zero tolerance** — impairs independence even if $1 immaterial!'],
          ['SOX / PCAOB Issuer Rules', '5-yr lead/concurring partner rotation; 1-yr CEO/CFO cooling-off; Audit Committee pre-approval', 'Bans bookkeeping, IT system design, valuation, actuarial, & internal audit outsourcing'],
          ['Unpaid Prior-Year Fees', 'Fees billed for work > 1 year prior remain unpaid when current audit report is issued', 'Impairs independence (creates an prohibited loan/self-interest threat)!'],
        ],
        retrieval: [
          'Why does a single $25 share of client stock owned by a partner in the lead audit partner\'s office impair independence?',
          'List four non-audit services SOX prohibits a CPA firm from performing for a public issuer audit client, plus the lead partner rotation limit.',
        ],
        transfer: 'Distinguish **Issuer (PCAOB/SOX: 5-yr rotation, strict non-audit ban)** vs **Non-Issuer (AICPA: non-attest allowed if client accepts management responsibility)**, and enforce zero tolerance on direct financial interests.',
        check: {
          prompt: 'Under Sarbanes-Oxley and PCAOB standards for an audit of a publicly traded issuer, after how many consecutive years must the lead engagement partner rotate off the engagement, and who pre-approves permissible audit services?',
          answerIndex: 0,
          choices: [
            'Rotate after 5 consecutive years; the issuer\'s independent Audit Committee pre-approves.',
            'Rotate after 7 consecutive years; the issuer\'s Chief Financial Officer pre-approves.',
            'Rotate after 10 consecutive years; the SEC Chief Accountant pre-approves.',
            'No partner rotation is required unless audit fees exceed ten percent of firm revenue.',
          ],
          rationale: 'Under Sarbanes-Oxley Section 203 and PCAOB/SEC independence rules, both the lead (coordinating) and concurring review audit partners on a public issuer audit must rotate off after 5 consecutive years (with a 5-year time-out), and the independent Audit Committee must pre-approve all audit and permissible non-audit services.',
        },
      },
      {
        heading: 'Predecessor Inquiry, Materiality, Fraud (`AU-C 240`) & Audit Risk (`AR = IR × CR × DR`)',
        content: 'Before **accepting** an initial audit engagement, the successor auditor MUST request **client management\'s permission** to inquire of the **predecessor auditor** regarding management integrity, disagreements on accounting/audit matters, fraud/noncompliance, and reasons for auditor change (`if management refuses permission, generally decline the engagement!`). During planning, auditors establish **Overall Financial-Statement Materiality**, **Performance Materiality** (lower threshold reducing aggregation risk of uncorrected/undetected misstatements), and **Clearly Trivial** thresholds, while performing **mandatory risk-assessment analytical procedures**. Under the **Audit Risk Model (`AR = IR × CR × DR`)**, Audit Risk (`AR`, e.g., 5%) equals **Risk of Material Misstatement (`RMM = Inherent Risk × Control Risk`)** times **Detection Risk (`DR = AR / [IR × CR]`)**: when `RMM` is **High**, acceptable `DR` must be set **Low** by increasing substantive sample sizes, shifting procedures from interim to **year-end**, and using more persuasive external evidence (`Nature, Timing, and Extent`). Under **AU-C 240**, auditors maintain professional skepticism across the **Fraud Triangle (`Incentive/Pressure, Opportunity, Rationalization`)** and presume a fraud risk in **improper revenue recognition** and **management override of controls**.',
        keyTerms: ['Predecessor Auditor Inquiry (Client Permission)', 'Performance Materiality < Overall Materiality', 'Audit Risk Model (`DR = AR / [IR × CR]`)', 'Fraud Triangle (`Incentive, Opportunity, Rationalization`)', 'Nature, Timing & Extent of Substantive Tests'],
        examples: [
          'Target `AR = 5%`, `IR = 80%`, `CR = 50%` (`RMM = 40%`) -> Maximum acceptable `Detection Risk = 0.05 / 0.40 = 12.5%`.',
          'If `CR` rises from `40%` to `80%` (`at IR = 100%, AR = 4%`), acceptable `DR` drops from `10%` down to `5%`, requiring *larger* year-end substantive tests!',
        ],
        nonExamples: [
          'Contacting the predecessor auditor directly without first obtaining the prospective client\'s permission (violates AICPA confidentiality!).',
          'Claiming the auditor changes Inherent Risk (`IR`) or Control Risk (`CR`) by performing more substantive tests—auditors *assess* client `IR` and `CR`, and *control* **`DR`**!',
        ],
        misconception: 'Thinking higher Risk of Material Misstatement (`RMM`) means higher acceptable Detection Risk—`RMM` and acceptable `DR` have a strict **inverse relationship** (`RMM up -> acceptable DR down -> substantive testing UP`)!',
        dataRows: [
          ['Acceptance Inquiry', 'Obtain **client permission** -> ask Predecessor re: integrity, disagreements, internal control/fraud, reason for change', 'Client refusal to permit inquiry -> normally **decline** engagement'],
          ['`DR = AR / (IR × CR)`', 'Inverse link: Higher `RMM (IR×CR)` -> **Lower** acceptable `DR` -> **More** persuasive year-end substantive work', 'Auditor *assesses* `IR` & `CR`; auditor directly *controls* `DR`'],
          ['Fraud vs Error (`AU-C 240`)', '**Intent** distinguishes Fraud (`Fraudulent Financial Reporting` vs `Misappropriation of Assets`) from Error', 'Presumed fraud risks: Revenue Recognition & Management Override (journal entries)'],
        ],
        retrieval: [
          'What four topics must a successor auditor ask the predecessor auditor (with client permission) before accepting an audit?',
          'If `AR = 4%`, `IR = 80%`, and `CR = 50%`, what is maximum acceptable Detection Risk, and how do Nature, Timing, and Extent respond if `CR` rises to `100%`?',
        ],
        transfer: 'Solve `DR = AR / (IR × CR)` first, then remember `Lower Acceptable DR` ALWAYS demands **external evidence (Nature), year-end testing (Timing), and larger samples (Extent)**.',
        check: {
          prompt: 'An auditor sets acceptable Audit Risk at 5%, assesses Inherent Risk at 100%, and assesses Control Risk at 50%. What is maximum acceptable Detection Risk, and what happens if Control Risk increases to 80%?',
          answerIndex: 0,
          choices: [
            '10.0% Detection Risk; rising Control Risk lowers acceptable DR to 6.25%, requiring expanded year-end substantive tests.',
            '10.0% Detection Risk; rising Control Risk raises acceptable DR to 16.0%, allowing smaller interim samples.',
            '2.5% Detection Risk; rising Control Risk raises acceptable DR to 4.0% with fewer confirmations.',
            '50.0% Detection Risk; Control Risk changes never affect substantive sample sizes.',
          ],
          rationale: 'DR = AR / (IR × CR) = 0.05 / (1.00 × 0.50) = 0.10 (10.0%); if CR increases to 0.80, acceptable DR falls inversely to 0.05 / 0.80 = 0.0625 (6.25%), requiring more persuasive year-end substantive procedures and larger samples.',
        },
      },
      {
        heading: 'COSO Internal Control (`CRIME`), Segregation of Duties (`ARC`), ITGCs & Assertions',
        content: 'The **COSO Internal Control Framework** comprises **five integrated components (`CRIME`)**: **Control Environment** (tone at the top, ethics, board oversight), **Risk Assessment**, **Information and Communication**, **Monitoring Activities** (ongoing & separate evaluations), and **Existing Control Activities**. Proper **Segregation of Duties (`ARC`)** separates **Authorization** of transactions, **Recording** (accounting/GL), and **Custody** of physical/cash assets across independent staff (`collusion and management override remain inherent limitations of any internal control system!`). In IT environments, **IT General Controls (`ITGCs`)**—program change management (developers barred from pushing directly to production!), logical access security, and computer operations/backups—underpin automated application controls. Auditors map controls and substantive tests directly to **Relevant Assertions**: **Existence / Occurrence** (vouching **backward** from GL recorded balances to shipping docs to catch **overstatement!**) versus **Completeness** (tracing **forward** from shipping docs/receiving reports into the GL to catch **understatement / unrecorded liabilities!**), plus **Valuation/Allocation**, **Rights & Obligations**, and **Cutoff / Presentation**.',
        keyTerms: ['COSO Five Components (`CRIME`)', 'Segregation of Duties (`Authorization, Recording, Custody`)', 'Vouching (`Existence`) vs Tracing (`Completeness`)', 'IT General Controls (`ITGCs`)', 'Significant Deficiency vs Material Weakness'],
        examples: [
          '**Tracing** a sample of prenumbered December 30 shipping bills of lading *forward* to sales invoices and the Sales Journal tests **Completeness** (catching unbilled shipments).',
          '**Vouching** recorded December Sales Journal entries *backward* to customer POs and shipping docs tests **Occurrence / Existence** (catching fictitious sales!).',
        ],
        nonExamples: [
          'Letting the Accounts Receivable clerk who **records** customer payments also have physical **custody** of incoming mail checks (`enables lapping fraud!`).',
          'Performing Tests of Operating Effectiveness of Controls when the design walkthrough shows controls are completely missing (`assess CR at maximum and go straight to substantive testing!`).',
        ],
        misconception: 'Swapping **Tracing** and **Vouching** directional assertions: **Source Document -> GL = Tracing (`Completeness` / understatement)**; **GL Account -> Source Document = Vouching (`Existence / Occurrence` / overstatement)**!',
        dataRows: [
          ['Segregation (`A-R-C`)', 'Separate **Authorization** (PO/credit), **Recording** (GL/subledger), and **Custody** (cash/warehouse)', 'Inherent limits: Collusion, Management Override, Human Error, Cost-Benefit'],
          ['Vouch vs Trace', '**Vouch (`GL -> Source`)** = Existence/Occurrence; **Trace (`Source -> GL`)** = Completeness', 'Unrecorded Liabilities search: inspect **post-year-end cash disbursements** (`Completeness`!)'],
          ['Control Deficiencies', '**Material Weakness** = reasonable possibility of *material* misstatement not prevented/detected timely', 'Public Issuer **ICFR (AS 2201)**: `>= 1` Material Weakness -> **Adverse Opinion on ICFR**!'],
        ],
        retrieval: [
          'Distinguish the direction and assertion tested by **Tracing** versus **Vouching**.',
          'Which three functional duties (`ARC`) must be segregated to prevent a single employee from perpetrating and concealing theft?',
        ],
        transfer: 'Draw the arrow on every assertion question: `Floor/Shipping Doc -> Ledger = Completeness (Trace)`; `Ledger -> Shipping Doc/Confirmation = Existence (Vouch)`.',
        check: {
          prompt: 'To test whether all goods shipped to customers in late December were billed and recorded in current-year revenue, the auditor selects prenumbered shipping documents and follows them forward into the sales journal. Which assertion is tested?',
          answerIndex: 0,
          choices: [
            'Completeness (tracing upstream source shipping records to ledger entries).',
            'Occurrence (vouching backward from ledger entries to shipping records).',
            'Rights and Obligations (confirming legal title of pledged collateral).',
            'Valuation and Allocation (recalculating allowance for expected credit losses).',
          ],
          rationale: 'Selecting source shipping documents and tracing forward into sales invoices and the general ledger tests the Completeness assertion (ensuring no valid shipment was omitted/understated), whereas vouching backward from the ledger tests Occurrence/Existence.',
        },
      },
      {
        heading: 'Audit Evidence Hierarchy, Confirmations, Analytical Procedures & Audit Sampling (Attribute & MUS)',
        content: 'Audit evidence persuasiveness ranks **auditor\'s direct personal observation/recalculation** and **external independent third-party evidence** (bank confirmations, positive AR confirmations mailed directly to the auditor) far above internal client-prepared schedules or oral inquiry alone! **Positive AR confirmations** require a reply whether the customer agrees or disagrees (`blank positive confirmations` omit the dollar amount, boosting reliability but lowering response rates—follow up non-responses by examining subsequent cash receipts & shipping docs!), whereas **Negative confirmations** reply only upon disagreement (`used ONLY when RMM is low, large number of small homogeneous balances, and low expected exception rate`). **Analytical Procedures** are **mandatory** in **Planning** and **Overall Final Review** (`optional as substantive tests`). **Attribute Sampling** tests internal controls (% deviation rate: if `Sample Deviation Rate + Allowance for Sampling Risk [UDR] <= Tolerable Deviation Rate`, rely on the control!). **Monetary Unit Sampling (`MUS` / `PPS`)** tests **overstatement** of account balances: `Sampling Interval = Book Value / Sample Size`; items with `Book Value >= Interval` are selected 100% and contribute their **exact misstatement** (`no projection`), whereas items `< Interval` project **`Tainting % [(BV - AV) / BV] × Sampling Interval`**!',
        keyTerms: ['Evidence Reliability Hierarchy', 'Positive vs Negative AR Confirmations', 'Mandatory Analytical Procedures (Plan & Final)', 'Attribute Sampling (`UDR <= TDR`)', 'Monetary Unit Sampling (`Tainting % × Interval`)'],
        examples: [
          'MUS Interval = `$10,000`: an item with `Book = $5,000, Audit = $4,000` has `20%` tainting (`$1k / $5k`) -> **Projected Misstatement = `20% × $10,000 = $2,000`**; an item with `Book = $15,000 (>= $10k!), Audit = $12,000` contributes **exact `$3,000`**!',
          'Attribute sample of `100` vouchers finds `2` missing approvals (`2.0%`) with `3.1%` sampling risk allowance -> `UDR = 5.1%`; if Tolerable Deviation Rate is `6.0%`, `5.1% <= 6.0%` supports assessed CR!',
        ],
        nonExamples: [
          'Applying a tainting multiplier (`Interval / BV`) to an MUS sample item whose Book Value (`$18,000`) already equals or exceeds the `$10,000` Sampling Interval!',
          'Using Monetary Unit Sampling (`MUS`) primarily to hunt for **zero-balance or understated** unrecorded accounts payable (`MUS selects dollar units, so $0 items have zero selection probability!`).',
        ],
        misconception: 'Forgetting to add the **Allowance for Sampling Risk** onto the sample deviation rate (`Attribute UDR`) or onto projected misstatement (`MUS Upper Misstatement Limit = Projected + Basic Precision + Incremental Allowance`) before comparing against Tolerable thresholds!',
        dataRows: [
          ['Analytical Procedures', '**Required**: Planning & Overall Final Review; **Optional**: Substantive testing', 'Investigate unexpected ratio/trend fluctuations beyond threshold with corroborating evidence'],
          ['Attribute Sampling (Controls)', '`Upper Deviation Rate (UDR) = Sample_Dev_Rate + Allowance_for_Sampling_Risk`', 'Control reliable ONLY if `UDR <= Tolerable Deviation Rate` (`Risk of Overreliance` = Beta risk)'],
          ['MUS / PPS (Balances)', '`Interval = Total_BV / n`; If `BV < Interval`: `Proj = ((BV - AV)/BV) * Interval`', 'If `BV >= Interval`: use **exact** `(BV - AV)`! Best for **overstatement** (AR/Inventory)'],
        ],
        retrieval: [
          'In which two phases of a financial-statement audit are Analytical Procedures strictly mandatory?',
          'How does Monetary Unit Sampling calculate misstatement differently when an item\'s Book Value is smaller than the Sampling Interval versus larger than the Sampling Interval?',
        ],
        transfer: 'Check `Book Value vs Sampling Interval` first on every MUS problem (`< Interval -> Tainting % × Interval`; `>= Interval -> Exact BV - AV`), and compare `Upper Limit <= Tolerable`!',
        check: {
          prompt: 'In a Monetary Unit Sample with a $10,000 sampling interval, the auditor identifies two overstatements: Account A (book $4,000; audited $3,000) and Account B (book $16,000; audited $12,000). What is total projected/factual misstatement before sampling-risk allowances?',
          answerIndex: 0,
          choices: [
            '$6,500 total ($2,500 projected on Account A plus $4,000 exact on Account B).',
            '$5,000 total ($1,000 raw difference on Account A plus $4,000 on Account B).',
            '$5,000 total ($2,500 projected on Account A plus $2,500 projected on Account B).',
            '$10,000 total (applying full $10,000 interval to each tainted account).',
          ],
          rationale: 'Account A ($4,000 < $10,000 interval) has a 25% tainting factor (($4,000 - $3,000) / $4,000) × $10,000 interval = $2,500 projected misstatement; Account B ($16,000 >= $10,000 interval) represents its own stratum and contributes its exact $4,000 misstatement -> $2,500 + $4,000 = $6,500.',
        },
      },
      {
        heading: 'Audit Opinions, Emphasis/CAM/KOM Paragraphs, SSARS (Prep/Comp/Review) & SSAEs',
        content: 'Auditors choose among **four audit opinions** based on two axes (**GAAP Departure vs Scope Limitation** and **Material vs Material AND Pervasive**):\n- **Unmodified / Unqualified**: clean opinion (`present fairly, in all material respects`).\n- **GAAP Departure (Misstatement)**: Material + NOT Pervasive -> **Qualified (`"except for"`)**; Material + **Pervasive** -> **Adverse (`do NOT present fairly`)**.\n- **Scope Limitation (Inability to Obtain Sufficient Appropriate Evidence)**: Material + NOT Pervasive -> **Qualified (`"except for possible effects"`)**; Material + **Pervasive** (or management refuses written **Management Representation Letter**!) -> **Disclaimer of Opinion (`we do not express an opinion`)**.\nSubstantial doubt about **Going Concern** (`1 year from issuance under U.S. GAAP`) adequately disclosed adds a separate **Going Concern / Emphasis-of-Matter** paragraph to an **Unmodified** opinion! Public issuer PCAOB reports (`AS 3101`) include **Critical Audit Matters (`CAMs`)** communicated to the Audit Committee involving challenging/subjective auditor judgment (`non-issuers only include Key Audit Matters — KAMs — if engaged under AU-C 701`). Under **SSARS** for non-issuer unaudited historical financials: **Preparation** (`no report, no assurance, "no assurance is provided" on each page`), **Compilation** (`report, no assurance, independence NOT required if disclosed`), **Review** (`inquiry + analytical procedures -> Limited / Negative assurance, independence REQUIRED!`).',
        keyTerms: ['GAAP Departure (`Qualified` vs `Adverse`)', 'Scope Limitation (`Qualified` vs `Disclaimer`)', 'Management Rep Letter Refusal (`Disclaimer`)', 'Critical Audit Matters (`PCAOB CAMs`)', 'SSARS Preparation vs Compilation vs Review'],
        examples: [
          'Management refuses to sign the written Management Representation Letter at audit completion: constitutes a pervasive scope limitation requiring a **Disclaimer of Opinion** (or withdrawal)!',
          'Client refuses to capitalize a material ASC 842 warehouse lease (isolated to PP&E/debt, not pervasive): **GAAP Departure -> Qualified ("except for") Opinion**.',
        ],
        nonExamples: [
          'Issuing a Disclaimer of Opinion for a pervasive GAAP misstatement—pervasive GAAP misstatements require an **Adverse Opinion**, whereas pervasive **scope limitations** require a **Disclaimer**!',
          'Performing bank confirmations and physical inventory observation during a standard SSARS **Review**—Reviews rely on **Inquiry and Analytical Procedures** to provide Limited (Negative) assurance.',
        ],
        misconception: 'Confusing **Adverse** (auditor *has* evidence proving financials are pervasively misstated!) with **Disclaimer** (auditor *lacks* evidence across pervasive accounts and therefore expresses *no* opinion!).',
        dataRows: [
          ['GAAP Misstatement', 'Immaterial -> Unmodified | Material only -> **Qualified** | Material + Pervasive -> **Adverse**', 'Explain dollar effect in `Basis for Qualified / Adverse Opinion` paragraph'],
          ['Scope Limitation', 'Immaterial -> Unmodified | Material only -> **Qualified** | Material + Pervasive -> **Disclaimer**', 'Refusal of Management Rep Letter or Lawyer Inquiry -> Scope Limitation (`Disclaimer`)'],
          ['SSARS Non-Issuer Levels', '**Prep**: No report/assurance | **Comp**: Report, no assurance (indep optional w/ disclosure) | **Review**: Inquiry + Analytics = **Limited assurance** (indep required)', 'Prospective Financial Forecasts: Examination (positive) or Agreed-Upon Procedures (no Review!)'],
        ],
        retrieval: [
          'Which opinion is issued for a Material & Pervasive GAAP departure versus a Material & Pervasive Scope Limitation?',
          'Compare Preparation, Compilation, Review, and Audit across Assurance Level, Procedures, and Independence.',
        ],
        transfer: 'Classify every reporting scenario on the `2×2` grid first: `(GAAP Departure vs Scope Limitation) × (Material Only vs Material & Pervasive)`.',
        check: {
          prompt: 'At the conclusion of an audit, the CEO and CFO refuse to sign the written Management Representation Letter despite clean substantive test results. Which audit opinion (if not withdrawing) is required?',
          answerIndex: 0,
          choices: [
            'Disclaimer of Opinion due to a pervasive client-imposed scope limitation.',
            'Adverse Opinion due to a pervasive departure from U.S. GAAP.',
            'Unmodified Opinion with an Other-Matter paragraph noting oral assurances.',
            'Qualified Opinion restricted solely to retained earnings disclosures.',
          ],
          rationale: 'Management\'s refusal to provide the required written Management Representation Letter (AU-C 580) constitutes a client-imposed pervasive scope limitation preventing sufficient appropriate audit evidence, requiring a Disclaimer of Opinion or withdrawal.',
        },
      },
    ],
  },
  {
    domainNumber: 4,
    summary: 'Master federal Individual taxation (Form 1040 gross income, adjustments, itemized deductions, Sec. 199A QBI, and refundable/nonrefundable credits), Property Basis (purchased, gift, inherited), MACRS/Sec. 179/Bonus, Sec. 1231/1245 recapture, Sec. 1031 like-kind exchanges, C-Corp/S-Corp/Partnership taxation, Treasury Circular 230 ethics & IRC penalties, and Business Law (contracts, UCC Art. 2, agency, suretyship, bankruptcy).',
    objective: 'Calculate federal individual and business entity taxable income, property basis and recognized gains, IRC taxpayer/preparer penalties, and resolve common-law, UCC, agency, and bankruptcy disputes.',
    sections: [
      {
        heading: 'Individual Taxation (Form 1040): Gross Income, Above-the-Line Adjustments, Itemized Deductions & QBI',
        content: 'Individual Form 1040 progresses through `Gross Income - Adjustments ("Above-the-Line" -> AGI) - max(Standard Deduction, Itemized Deductions) - Sec. 199A QBI Deduction = Taxable Income`. **Exclusions** from Gross Income include municipal bond interest, life insurance death proceeds, qualified worker\'s compensation, physical-injury damages (`punitive damages are ALWAYS taxable!`), gifts/inheritances, and Sec. 121 principal-residence gain exclusion (`up to $250k Single / $500k MFJ` meeting `2-of-5-year` ownership & use). **Above-the-Line Adjustments** reducing AGI include `50%` of Self-Employment tax, SE health insurance, HSA contributions, traditional IRA/Keogh deductions, student loan interest (`up to $2,500`), educator expenses, and pre-2019 divorce alimony (`post-2018 divorce alimony is neither deductible nor taxable!`). **Schedule A Itemized Deductions** include unreimbursed **Medical > `7.5%` of AGI**, **SALT** (state/local income or sales + property taxes, subject to statutory cap), qualified **Home Mortgage Interest**, **Charitable Contributions** (`cash up to 60% AGI`; appreciated LTCG property at FMV up to `30% AGI`), and **Federal Disaster Area Casualty Losses** (`[$Loss - Insurance - $100 per event] > 10% AGI`). **Sec. 199A QBI** deducts up to **`20%`** of qualified pass-through business income (`excluding W-2 wages & guaranteed payments!`).',
        keyTerms: ['Gross Income Exclusions (Muni, Physical Injury, Sec. 121)', 'Above-the-Line Adjustments to AGI', 'Post-2018 Alimony & Child Support', 'Medical `> 7.5% AGI` & Disaster Casualty `> 10% AGI`', 'Sec. 199A `20%` QBI Deduction'],
        examples: [
          'Taxpayer with `$100,000` AGI incurs `$11,500` unreimbursed medical expenses: deductible Schedule A medical = `$11,500 - (7.5% × $100,000 = $7,500) = $4,000`.',
          'Under a 2024 divorce decree, ex-spouse pays `$24,000` alimony and `$15,000` child support: **$0** is deductible by the payer and **$0** is taxable gross income to the recipient!',
        ],
        nonExamples: [
          'Including guaranteed payments to a partner or S-Corp shareholder W-2 wages inside **Qualified Business Income (`QBI`)**—both are explicitly **excluded** from the 20% Sec. 199A QBI base!',
          'Deducting a non-federally-declared backyard tree storm loss on Schedule A, or forgetting to subtract `$100` per casualty event plus `10%` of AGI on federal disaster losses.',
        ],
        misconception: 'Confusing **Tax Deductions** (which reduce Taxable Income, saving `Deduction × Marginal Rate`) with **Tax Credits** (which reduce tax liability **dollar-for-dollar**, with **refundable** credits like Earned Income Credit / Additional Child Tax Credit / American Opportunity 40% portion paying cash below $0 tax!).',
        dataRows: [
          ['Exclusions vs Taxable', 'Exempt: Muni interest, physical injury, gifts, Sec. 121 home ($250k/$500k)', 'Taxable: Punitive damages, emotional distress (non-physical), unemployment, prizes'],
          ['Itemized Floors (Sched A)', 'Medical: `Unreimbursed - 7.5% AGI`; Fed Disaster Casualty: `(Loss - $100) - 10% AGI`', 'Charitable Cash: `<= 60% AGI` (5-year carryforward for excess)'],
          ['Capital Losses & Wash Sales', 'Individual net capital loss deduction capped at **`$3,000/yr`** (`$1,500 MFS`), indefinite carryforward', '**Wash Sale (`+/- 30 days`)**: loss disallowed & **added to replacement stock basis**!'],
        ],
        retrieval: [
          'How are alimony and child support under a 2025 divorce agreement treated on both spouses\' Form 1040 returns?',
          'What AGI percentage floor applies to Schedule A unreimbursed medical expenses, and what cap applies to net individual capital losses?',
        ],
        transfer: 'Compute **AGI accurately first**, because Medical (`7.5%`), Disaster Casualty (`10%`), Charitable (`60%/30%`), and phaseouts all key off AGI!',
        check: {
          prompt: 'A single taxpayer with $120,000 Adjusted Gross Income pays $14,500 of unreimbursed qualified medical and dental expenses during the year. How much medical expense is included in Schedule A itemized deductions?',
          answerIndex: 0,
          choices: [
            '$5,500 medical deduction after subtracting the 7.5% ($9,000) AGI floor.',
            '$14,500 full medical deduction because AGI is below $200,000.',
            '$2,500 medical deduction after subtracting a 10.0% ($12,000) AGI floor.',
            '$0 medical deduction because medical costs are above-the-line adjustments.',
          ],
          rationale: 'Under IRC Sec. 213, qualified unreimbursed medical and dental expenses are deductible on Schedule A to the extent they exceed 7.5% of AGI: $14,500 - (0.075 × $120,000 = $9,000) = $5,500.',
        },
      },
      {
        heading: 'Property Basis (Gift vs Inherited), MACRS Depreciation, Sec. 1231/1245 & Sec. 1031 Exchanges',
        content: '**Purchased Basis** includes invoice price, sales tax, freight-in, installation, and testing. **Inherited Property (`Sec. 1014`)** receives a **stepped-up (or down) basis to Fair Market Value at date of death** (or 6-month alternate valuation date if elected & lowers estate + tax) with **automatic Long-Term holding period** regardless of how briefly held! **Gifted Property (`Sec. 1015`)** generally carries over **Donor\'s Adjusted Basis (`AB`)**, EXCEPT when **`FMV at gift < Donor\'s AB` (`loss property — Dual-Basis Rule`)**: then Basis for Gain = `Donor AB`, Basis for Loss = `Gift-Date FMV`, and selling *between* `FMV` and `Donor AB` yields **`$0` gain and `$0` loss**! **MACRS** personalty (`5-yr autos/computers, 7-yr furniture/machinery`) uses `200% DB` with the **Half-Year Convention** (`unless >40% placed in service in Q4 -> Mid-Quarter Convention!`), whereas **Residential Rental (`27.5 yrs`)** and **Nonresidential Real (`39 yrs`)** use Straight-Line + **Mid-Month Convention**. **Sec. 1245** recaptures all prior depreciation on depreciable personalty as **Ordinary Income** up to realized gain (`excess gain -> Sec. 1231 LTCG`!). **Sec. 1031 Like-Kind Exchanges** apply **ONLY to Real Property held for business/investment**: `Recognized Gain = min(Realized Gain, Net Boot Received [cash + net debt relief])`, losses are never recognized, and `New Basis = Old AB - Boot Received + Boot Paid + Gain Recognized` (`or FMV_New - Deferred Gain`).',
        keyTerms: ['Inherited FMV Step-Up (`Sec. 1014` — Always LT)', 'Gift Dual-Basis Rule (`FMV < Donor AB`)', 'MACRS Conventions (`Half-Year, Mid-Quarter >40% Q4, Mid-Month`)', 'Sec. 1245 Ordinary Recapture vs Sec. 1231', 'Sec. 1031 Real-Property Like-Kind Boot & Basis'],
        examples: [
          'Aunt gifts stock (`Donor AB = $30,000`, `Gift-Date FMV = $22,000`): sold at `$35k` -> `$5k` gain; sold at `$19k` -> `$3k` loss; sold at **`$26k`** (`between $22k and $30k`) -> **`$0` gain / `$0` loss**!',
          'Sec. 1031 swap of investment land (`AB $150k`, `FMV $250k`) for new land (`FMV $220k`) + `$30k` cash boot: `Realized = $100k`, `Recognized = min($100k, $30k) = $30k`, `New Basis = $220k - $70k deferred = $150k`!',
        ],
        nonExamples: [
          'Applying Sec. 1031 tax-free like-kind deferral to a trade-in of business **trucks or machinery**—post-TCJA, Sec. 1031 applies **exclusively to Real Property** (never personal property or inventory/personal residence)!',
          'Using Short-Term capital treatment when an heir sells inherited stock 3 weeks after the decedent\'s death—inherited property (`Sec. 1014`) is **automatically Long-Term**!',
        ],
        misconception: 'Thinking Sec. 1245 ordinary depreciation recapture applies to losses—Sec. 1245 ONLY recharacterizes *gains* (`up to accumulated depreciation`); if business equipment sells at a **loss**, it is an ordinary **Sec. 1231 loss**!',
        dataRows: [
          ['Inherited vs Gift Basis', '**Inherited**: Date-of-Death `FMV` + auto **Long-Term**; **Gift**: `Donor AB` (unless `FMV < AB` dual-basis)', 'Wash Sale (`+/-30d`): Disallowed loss adds to new basis + tacks old holding period'],
          ['MACRS Classes', '`5-yr` (autos/PCs) & `7-yr` (furniture/equip): 200% DB Half-Yr (`>40% Q4 -> Mid-Quarter`)', '`27.5-yr` Residential & `39-yr` Commercial Real: Straight-Line Mid-Month'],
          ['Sec. 1031 (Real Only)', '`Recognized Gain = min(Realized Gain, Net Boot Received)`; `Recognized Loss = $0`', '`New Basis = FMV_Received - Deferred_Gain + Postponed_Loss`'],
        ],
        retrieval: [
          'What gain or loss is recognized when gifted stock (Donor AB $40,000; Gift FMV $28,000) is sold for $33,000?',
          'After TCJA, which property class qualifies for IRC Sec. 1031 like-kind deferral, and how is recognized gain computed when boot is received?',
        ],
        transfer: 'Always check `FMV vs Donor AB` on gifts, check `Real vs Personal` on Sec. 1031, and recapture `min(Gain, Accum Depr)` as Ordinary under Sec. 1245.',
        check: {
          prompt: 'A taxpayer exchanges an apartment building held for investment (adjusted basis $300,000; fair value $450,000) for another investment office building (fair value $410,000) plus $40,000 cash. Under IRC Sec. 1031, what are the recognized gain and basis of the new building?',
          answerIndex: 0,
          choices: [
            '$40,000 recognized gain and $300,000 basis in the new office building.',
            '$150,000 recognized gain and $410,000 basis in the new office building.',
            '$0 recognized gain and $260,000 basis in the new office building.',
            '$40,000 recognized gain and $340,000 basis in the new office building.',
          ],
          rationale: 'Realized gain is ($410,000 + $40,000) - $300,000 = $150,000; Recognized gain is lesser of realized gain ($150,000) or boot received ($40,000) = $40,000 (deferring $110,000 gain); New Basis = $410,000 FMV - $110,000 deferred gain (or $300k - $40k cash + $40k gain) = $300,000.',
        },
      },
      {
        heading: 'Entity Taxation: C Corporations (Form 1120), S Corporations (1120-S) & Partnerships (1065)',
        content: '**Sec. 351 Corporate Formation** is tax-free if transferors of **property** (`services do NOT count!`) own **`>= 80%`** control immediately after (`cash boot triggers gain; liabilities > basis under Sec. 357(c) trigger gain!`). **C Corporations (`21%` flat tax)** deduct charitable contributions up to **`10%`** of taxable income (5-yr carryforward), offset capital losses **ONLY against capital gains** (`$0` against ordinary income; carry back `3 yrs` / forward `5 yrs`), reconcile Book-to-Tax on **Schedule M-1** (`add Fed tax, 50% meals, fines, excess cap loss; subtract tax-exempt muni interest & excess MACRS`), and claim the **Dividends Received Deduction (`DRD`)**: `< 20%` owned = **`50%`**, `20% to < 80%` = **`65%`**, `>= 80%` = **`100%`**. **S Corporations (`<= 100` eligible U.S. individual/estate/trust shareholders, `1 class of stock`)** and **Partnerships** pass items through on **Schedule K-1** (`taxed whether distributed or not!`). Crucial basis contrast: a Partner\'s outside basis **INCLUDES** the partner\'s share of **Partnership Liabilities**, whereas an S-Corp shareholder\'s debt basis includes **ONLY direct shareholder-to-corporation loans** (never bank loans guaranteed by the shareholder!). Property distributions from a **Partnership** are generally tax-free carryover basis, whereas distributing appreciated property from a **C-Corp or S-Corp** triggers corporate-level **deemed-sale gain (`FMV - AB`)**!',
        keyTerms: ['Sec. 351 `80%` Property Control', 'C-Corp DRD (`50% / 65% / 100%`) & `$0` Net Cap Loss', 'Schedule M-1 Book-to-Tax Reconciliation', 'Partner Outside Basis (Includes Share of Debt) vs S-Corp Direct Loans Only', 'Corporate Appreciated Property Distribution (`FMV - AB` Gain)'],
        examples: [
          'Partner contributes land (`AB $40,000`, `FMV $90,000`) subject to a `$20,000` mortgage to a `50/50` Partnership: Partner\'s basis = `$40,000 - (50% × $20,000 debt relief = $10,000) = $30,000` (`zero gain because relief <= basis`).',
          'S-Corp (`100%` owned by Dana) borrows `$200,000` from a bank personally guaranteed by Dana: Dana gets **`$0`** debt basis until she actually pays the bank out of pocket (only *direct* shareholder loans create S-Corp debt basis!).',
        ],
        nonExamples: [
          'Deducting `$3,000` of net capital losses against a C Corporation\'s ordinary business income—`$3,000` applies to **individuals ONLY**; C-Corps deduct `$0` net capital loss (carry back 3 / forward 5)!',
          'Treating an S-Corp distribution of appreciated land (`AB $60k`, `FMV $100k`) as tax-free like a Partnership—S-Corps recognize **`$40,000` corporate gain** passed through on K-1!',
        ],
        misconception: 'Giving S-Corp shareholders basis for corporate bank debt—that works in **Partnerships (`IRC Sec. 752`)**, NEVER in **S Corporations (`IRC Sec. 1366`)** where only direct bona fide loans from the shareholder to the S-Corp create debt basis!',
        dataRows: [
          ['C Corporation (`1120`)', '21% tax; Charity `<= 10%`; Net Cap Loss = `$0` (`3 back / 5 fwd`); DRD `50% / 65% / 100%`', 'Schedule M-1: `Book NI + Fed Tax + Non-deduct (50% meals, fines) - Exempt Inc`'],
          ['S Corporation (`1120-S`)', '`<= 100` U.S. indiv/trusts, 1 stock class (voting diffs OK); K-1 pass-through', 'Basis = Stock + **Direct Shareholder Loans ONLY**; appreciated dist triggers gain!'],
          ['Partnership (`1065`)', 'No 80% control needed on formation (`Sec. 721`); **Guaranteed Payments** = ordinary inc & deductible', 'Outside Basis **includes % of Partnership Debt**; nonliquidating prop dist = carryover basis'],
        ],
        retrieval: [
          'Contrast C-Corp vs Individual rules for Net Capital Losses and Charitable Contribution percentage caps.',
          'How does corporate/entity bank debt affect an owner\'s basis in a Partnership versus an S Corporation?',
        ],
        transfer: 'Check entity type (`C-Corp` vs `S-Corp` vs `Partnership`) immediately on every debt-basis, capital-loss, or appreciated-distribution problem!',
        check: {
          prompt: 'A C Corporation reports $300,000 financial-statement net income after deducting $70,000 federal income tax expense, $16,000 of total business meals (50% nondeductible), and $6,000 of municipal traffic fines, and after including $20,000 of tax-exempt municipal bond interest. What is Schedule M-1 taxable income?',
          answerIndex: 0,
          choices: [
            '$364,000 taxable income per the corporate book-to-tax reconciliation.',
            '$372,000 taxable income (adding back 100% of business meals).',
            '$294,000 taxable income (forgetting to add back federal income tax expense).',
            '$404,000 taxable income (adding municipal bond interest instead of subtracting it).',
          ],
          rationale: 'Starting from $300,000 book net income on Schedule M-1: add back $70,000 federal income tax expense, $8,000 nondeductible 50% meals ($16k × 50%), and $6,000 nondeductible government fines ($384,000), then subtract $20,000 tax-exempt municipal bond interest = $364,000.',
        },
      },
      {
        heading: 'Treasury Circular 230 Ethics, Tax Preparer Standards, Penalties & Statute of Limitations',
        content: '**Treasury Department Circular No. 230 (`31 CFR Part 10`)** governs CPAs, attorneys, and enrolled agents practicing before the IRS. If a practitioner discovers an error/omission on a client\'s prior return, Circular 230 requires **promptly notifying the client of the noncompliance and its consequences**—but the CPA **does NOT notify the IRS without client consent** and cannot force an amended return (consider withdrawing if fraud continues). **Contingent fees** are **prohibited** for original tax returns (permitted only for IRS audits/examinations, refund claims on challenged positions, or judicial proceedings). Conflicts of interest require **informed written consent signed by each affected client within 30 days** (retained `36 months`). Under **IRC Sec. 6694**, an **undisclosed** tax-return position requires **Substantial Authority (`>= ~40%`)**, an **adequately disclosed (`Form 8275`)** position requires a **Reasonable Basis (`>= ~20%`)**, and **Tax Shelters** require **More Likely Than Not (`> 50%`)**! Taxpayer **Failure-to-File (`FTF`)** penalty is **`5%` per month** (up to `25%`) vs **Failure-to-Pay (`FTP`)** **`0.5%` per month** (up to `25%`; **combined = `5.0%`/mo** when both run simultaneously!). Standard IRS assessment **Statute of Limitations** is **`3 years`** from `max(due date, filing date)`, **`6 years`** for `> 25%` gross-income omission, and **unlimited** for fraud or unfiled returns.',
        keyTerms: ['Circular 230 Client Error Duty & Contingent Fees', 'Written Conflict Consent (`30d` / retain `36m`)', 'Substantial Authority (`~40%`) vs Reasonable Basis (`~20%` Disclosed) vs Shelter (`>50%`)', 'Failure-to-File (`5%/mo`) vs Failure-to-Pay (`0.5%/mo`, Combined `5%/mo`)', '3-Year / 6-Year (`>25%` Omission) / Fraud Unlimited Statute'],
        examples: [
          'Taxpayer files 2 months and 5 days (`= 3 fractional months!`) late with `$10,000` unpaid tax: combined FTF (`4.5%`) + FTP (`0.5%`) = `5.0% × 3 months × $10,000 = $1,500` penalty!',
          'Taking an aggressive non-shelter return position with a `25%` chance of success: permissible ONLY if **adequately disclosed on Form 8275** (`meets >= 20% Reasonable Basis`; fails `~40% Substantial Authority` if undisclosed!).',
        ],
        nonExamples: [
          'Charging a client `"25% of whatever refund I calculate on your original Form 1040"`—Circular 230 strictly **prohibits** contingent fees on original returns!',
          'Calling the IRS tip line directly when a client makes an honest mistake on last year\'s return—notify the **client** promptly and advise correction.',
        ],
        misconception: 'Adding `5.0%` Failure-to-File + `0.5%` Failure-to-Pay to get `5.5%/month`—IRC Sec. 6651(c)(1) reduces the `5.0%` FTF penalty by the `0.5%` FTP penalty during overlapping months so the **combined monthly rate is `5.0%/month`** (and any partial month counts as a **full month**!).',
        dataRows: [
          ['Preparer Standards (`Sec. 6694`)', 'Undisclosed: **Substantial Authority (`~40%`)** | Disclosed (`8275`): **Reasonable Basis (`~20%`)**', 'Tax Shelters / Reportable Transactions: **More Likely Than Not (`> 50%`)**'],
          ['Taxpayer Penalties (`Sec. 6651/6662`)', 'FTF = `5%/mo` | FTP = `0.5%/mo` | Combined = `5.0%/mo` (partial mo = full mo!)', 'Accuracy-Related (`Negligence / Substantial Understatement`): **`20%`** of underpayment'],
          ['Statute of Limitations', 'Standard Assessment = **`3 yrs`** (`from later of due date or filing`) | `>25%` GI Omission = **`6 yrs`**', 'Fraudulent return or No Return Filed = **No limit (open forever)**; Refund claim = `max(3y filed, 2y paid)`'],
        ],
        retrieval: [
          'What probability thresholds govern Undisclosed positions, Disclosed positions (`Form 8275`), and Tax Shelters under IRC Sec. 6694?',
          'How is the combined monthly penalty calculated when a taxpayer both files late and pays late for 2.2 months, and what are the 3/6/unlimited assessment windows?',
        ],
        transfer: 'Round **any partial late month UP** to a full month, cap overlapping `FTF + FTP` at **`5.0%/mo`**, and check `Disclosed (>=20%) vs Undisclosed (>=40%) vs Shelter (>50%)` on preparer items.',
        check: {
          prompt: 'A CPA prepares a non-tax-shelter client\'s federal return containing an uncertain deduction supported by a 25% ("Reasonable Basis") likelihood of being sustained on its merits, falling short of Substantial Authority (~40%). How can the CPA avoid an IRC Sec. 6694 preparer penalty?',
          answerIndex: 0,
          choices: [
            'Adequately disclose the tax position on Form 8275 attached to the return.',
            'Charge a contingent fee equal to thirty percent of the tax savings.',
            'Omit disclosure because any non-frivolous (>5%) position is acceptable undisclosed.',
            'Backdate the client engagement letter after the return is filed.',
          ],
          rationale: 'Under IRC Sec. 6694, an undisclosed non-shelter tax position requires Substantial Authority (~40%+), whereas a position with at least a Reasonable Basis (~20%+) avoids preparer understatement penalties when adequately disclosed on Form 8275.',
        },
      },
      {
        heading: 'Business Law: Common-Law Contracts vs UCC Art. 2 Sales, Agency, Suretyship & Bankruptcy',
        content: 'Contract law splits sharply between **Common Law** (services, real estate, employment, insurance—enforces the **Mirror-Image Rule** where any changed term in a reply is a rejection + counteroffer, and requires **new consideration** to modify!) and **UCC Article 2** (**sale of movable Goods**: accepts contracts with open price, enforces a **Merchant\'s Firm Offer** signed in writing without consideration for up to **`3 months`**, allows **good-faith modifications WITHOUT new consideration**, and replaces Mirror-Image with **UCC 2-207 Battle of the Forms**!). The **Statute of Frauds (`MY LEGS`)** requires a signed writing for Marriage, **> 1 Year** performance, **Land**, Executor, **Goods >= `$500`** (`exceptions: specially manufactured goods, part payment/acceptance, merchant confirmatory memo unobjected within 10 days`), and **Suretyship** (`answering for another\'s debt`, unless main-purpose rule). In **Agency**, a principal is bound by an agent\'s **Express, Implied, OR Apparent Authority** (third parties must receive **Actual Notice** for prior customers and **Constructive Notice** for others when terminating a general agent!). In **Suretyship**, a **Surety** is primarily liable alongside the debtor from default (`no demand on debtor required`), whereas a **Guarantor of Collection** requires exhausting remedies against the debtor first; **Cosureties** share loss pro rata by maximum liability (`Right of Contribution`, plus `Subrogation` and `Exoneration`). Federal **Bankruptcy**: **Chapter 7** = Liquidation (`Automatic Stay`, **SAG WEG CTI** priority claims, non-dischargeable taxes/alimony/child support/fraud/student loans), **Chapter 11** = Corporate/Individual Reorganization (`Debtor-in-Possession`), **Chapter 13** = Individual Wage-Earner 3–5 yr Repayment.',
        keyTerms: ['Common-Law Mirror Image vs UCC Art. 2 Goods', 'Merchant\'s Firm Offer (`<= 3 Months` Signed Writing)', 'Statute of Frauds (`MY LEGS` — Goods >= `$500`)', 'Actual vs Apparent Authority & Notice on Termination', 'Surety vs Guarantor of Collection & Chapter 7/11 Bankruptcy'],
        examples: [
          'Hardware wholesaler signs a letter promising `"We will hold this $8,000 lumber quote firm for 60 days"` with $0 deposit: enforceable **UCC Merchant\'s Firm Offer** (merchant + signed writing + `<= 3 months`) despite zero consideration!',
          'Three cosureties back a `$120,000` loan for max caps of `A=$20k`, `B=$40k`, `C=$60k` (`sum = $120k`); debtor defaults on `$60,000` and `C` pays `$60,000`: `C` recovers **Contribution** of `($20/$120)×$60k = $10,000` from `A` and `($40/$120)×$60k = $20,000` from `B`!',
        ],
        nonExamples: [
          'Demanding new consideration for a good-faith delivery-date modification on a **UCC Article 2 sale of goods** (`Common Law requires new consideration; UCC 2-209 requires only Good Faith!`).',
          'Discharging domestic support obligations (`alimony / child support`), willful fraud debts, or recent trust-fund payroll taxes in a **Chapter 7 Bankruptcy** (`strictly non-dischargeable!`).',
        ],
        misconception: 'Applying UCC Merchant\'s Firm Offer or good-faith consideration-free modification rules to a **real-estate lease or consulting service contract**—those are governed by **Common Law**, where an uncompensated option can be revoked anytime before acceptance and modifications require fresh consideration!',
        dataRows: [
          ['Common Law vs UCC Art. 2', 'Common Law (Services/Real Estate): Mirror-Image + Consideration to Modify | UCC (Goods): Firm Offer (`<=3m`), Good-Faith Modify (`$0` consid)', 'Statute of Frauds (`MY LEGS`): Land, `>1 Yr`, Surety, **Goods >= `$500`**'],
          ['Agency & Suretyship', 'Agent binds Principal via Actual OR **Apparent Authority** (until proper termination notice)', 'Unconditional **Surety** = primarily liable on default; **Cosureties** share pro-rata (`Contribution`)'],
          ['Bankruptcy (Ch. 7 / 11)', 'Filing triggers **Automatic Stay**; Trustee claws back **90-day Preferences** (`1 yr` insiders)', 'Non-dischargeable in Ch. 7: Child Support/Alimony, Fraud, DUI injury, Trust-Fund Taxes, Student Loans'],
        ],
        retrieval: [
          'Contrast Common Law vs UCC Article 2 on (a) irrevocability of firm offers without consideration and (b) contract modifications without new consideration.',
          'How do Cosurety Contribution, Subrogation, and Exoneration operate when a principal debtor defaults?',
        ],
        transfer: 'Always check line 1 of a Business Law prompt: **"Goods (UCC Art. 2) or Services/Real Estate (Common Law)?"**—that single fork decides Mirror-Image, Firm Offer, Modification, and `$500` Statute of Frauds!',
        check: {
          prompt: 'A commercial lumber dealer mails a signed letter offering to sell 500 sheets of plywood for $12,000, stating "This offer is irrevocable for 45 days," with zero payment for the option. Under UCC Article 2, may the dealer revoke on Day 20?',
          answerIndex: 0,
          choices: [
            'No; a merchant\'s signed written assurance on goods stays binding up to three months gratis.',
            'Yes; every option contract under both Common Law and UCC requires cash consideration.',
            'No; signed merchant quotes remain irrevocable for up to six full calendar months without any cash deposit.',
            'Yes; contracts exceeding $5,000 cannot qualify as firm offers under UCC Article 2.',
          ],
          rationale: 'Under UCC Sec. 2-205 (Merchant\'s Firm Offer), an offer by a merchant to buy or sell goods in a signed record that gives assurance it will be held open is irrevocable without consideration for the time stated (45 days), not to exceed three months.',
        },
      },
    ],
  },
];

function buildCpaDiagrams(chapters) {
  const specs = [
    {
      id: 'cpa-diagram-01',
      chapterIdx: 0,
      title: 'FAR I Recognition Engine: ASC 606 Revenue, Effective-Interest Bonds & ASC 842 Leases',
      caption: 'Linking relative standalone selling prices, carrying-value effective interest, and OWNES finance vs operating lease rules.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 220" role="img" aria-label="FAR Revenue Bonds and Leases Recognition Engine"><rect width="760" height="220" rx="12" fill="#0f172a"/><rect x="18" y="30" width="230" height="160" rx="8" fill="#1e293b" stroke="#38bdf8"/><text x="133" y="56" fill="#e0f2fe" font-size="13" font-weight="bold" text-anchor="middle">ASC 606 Revenue (5 Steps)</text><text x="133" y="84" fill="#cbd5e1" font-size="11" text-anchor="middle">1. Contract -&gt; 2. Distinct Obligations</text><text x="133" y="108" fill="#cbd5e1" font-size="11" text-anchor="middle">3. Price -&gt; 4. Relative SSP Split</text><text x="133" y="132" fill="#cbd5e1" font-size="11" text-anchor="middle">5. Point-in-Time vs % Complete</text><text x="133" y="158" fill="#38bdf8" font-size="11" text-anchor="middle">Expected Loss = 100% Immediate!</text><rect x="265" y="30" width="230" height="160" rx="8" fill="#1e293b" stroke="#818cf8"/><text x="380" y="56" fill="#e0e7ff" font-size="13" font-weight="bold" text-anchor="middle">Bonds &amp; PP&amp;E Measurement</text><text x="380" y="84" fill="#cbd5e1" font-size="11" text-anchor="middle">Int Exp = Carry * Market Yield</text><text x="380" y="108" fill="#cbd5e1" font-size="11" text-anchor="middle">Cash Paid = Face * Stated Rate</text><text x="380" y="132" fill="#cbd5e1" font-size="11" text-anchor="middle">DDB = (2/N) * BV (Salvage Floor)</text><text x="380" y="158" fill="#a5b4fc" font-size="11" text-anchor="middle">ASC 360: Undisc CF -&gt; BV - FV</text><rect x="512" y="30" width="230" height="160" rx="8" fill="#1e293b" stroke="#34d399"/><text x="627" y="56" fill="#d1fae5" font-size="13" font-weight="bold" text-anchor="middle">ASC 842, 450 &amp; 740</text><text x="627" y="84" fill="#cbd5e1" font-size="11" text-anchor="middle">ROU + Liab = PV(Lease Payments)</text><text x="627" y="108" fill="#cbd5e1" font-size="11" text-anchor="middle">OWNES -&gt; Finance vs Operating</text><text x="627" y="132" fill="#cbd5e1" font-size="11" text-anchor="middle">ASC 450: Probable + Low-End</text><text x="627" y="158" fill="#6ee7b7" font-size="11" text-anchor="middle">DTA/DTL @ Enacted Future Rate</text></svg>',
      textEquivalent: [
        'Panel 1 (ASC 606 Revenue): Allocate transaction price across distinct performance obligations by relative Standalone Selling Price; recognize expected overall contract losses 100% immediately.',
        'Panel 2 (Bonds & PP&E): Compute Effective Interest Expense as Carrying Value × Market Yield vs Cash Paid = Face × Stated; test PP&E impairment recoverability with undiscounted cash flows and measure loss as BV - Fair Value.',
        'Panel 3 (ASC 842, 450 & 740): Capitalize ROU Asset and Lease Liability at PV for both Finance (OWNES) and Operating leases >12m; accrue probable contingencies at the low end of an equal range; measure DTAs/DTLs at enacted future tax rates.',
      ],
    },
    {
      id: 'cpa-diagram-02',
      chapterIdx: 1,
      title: 'FAR II Architecture: Diluted EPS, ASC 230 Cash Flows, GASB Funds & ASC 958 NFPs',
      caption: 'Comparing Treasury-Stock/If-Converted EPS, Indirect Cash Flows, GRaSPP Modified Accrual, and NFP Donor Restrictions.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 220" role="img" aria-label="FAR Equity Cash Flows Governmental and NFP Architecture"><rect width="760" height="220" rx="12" fill="#0f172a"/><rect x="18" y="30" width="172" height="160" rx="8" fill="#1e293b" stroke="#38bdf8"/><text x="104" y="56" fill="#e0f2fe" font-size="12" font-weight="bold" text-anchor="middle">Basic &amp; Diluted EPS</text><text x="104" y="84" fill="#cbd5e1" font-size="11" text-anchor="middle">(NI - Pref) / WA Shares</text><text x="104" y="108" fill="#cbd5e1" font-size="11" text-anchor="middle">Options: Treasury Stock</text><text x="104" y="132" fill="#cbd5e1" font-size="11" text-anchor="middle">Bonds: +Int*(1-t) / Sh</text><text x="104" y="158" fill="#38bdf8" font-size="11" text-anchor="middle">Exclude Anti-Dilutive!</text><rect x="204" y="30" width="172" height="160" rx="8" fill="#1e293b" stroke="#fbbf24"/><text x="290" y="56" fill="#fef3c7" font-size="12" font-weight="bold" text-anchor="middle">ASC 230 Cash Flows</text><text x="290" y="84" fill="#cbd5e1" font-size="11" text-anchor="middle">Op: NI+Depr-Gain-ΔCA+ΔCL</text><text x="290" y="108" fill="#cbd5e1" font-size="11" text-anchor="middle">Inv: PP&amp;E/Sec Proceeds</text><text x="290" y="132" fill="#cbd5e1" font-size="11" text-anchor="middle">Fin: Debt/Stock/Div Paid</text><text x="290" y="158" fill="#fcd34d" font-size="11" text-anchor="middle">Int Paid = Operating!</text><rect x="390" y="30" width="172" height="160" rx="8" fill="#1e293b" stroke="#c084fc"/><text x="476" y="56" fill="#f3e8ff" font-size="12" font-weight="bold" text-anchor="middle">GASB Governmental</text><text x="476" y="84" fill="#cbd5e1" font-size="11" text-anchor="middle">GRaSPP: Mod Accrual</text><text x="476" y="108" fill="#cbd5e1" font-size="11" text-anchor="middle">SE + CIPPOE: Full Accrual</text><text x="476" y="132" fill="#cbd5e1" font-size="11" text-anchor="middle">N-R-C-A-U Fund Bal</text><text x="476" y="158" fill="#d8b4fe" font-size="11" text-anchor="middle">Exclude CIPPOE @ GW</text><rect x="576" y="30" width="166" height="160" rx="8" fill="#1e293b" stroke="#34d399"/><text x="659" y="56" fill="#d1fae5" font-size="12" font-weight="bold" text-anchor="middle">ASC 958 Not-for-Profit</text><text x="659" y="84" fill="#cbd5e1" font-size="11" text-anchor="middle">2 Net Asset Classes</text><text x="659" y="108" fill="#cbd5e1" font-size="11" text-anchor="middle">Board Desig = Without</text><text x="659" y="132" fill="#cbd5e1" font-size="11" text-anchor="middle">All Expenses = Without</text><text x="659" y="158" fill="#6ee7b7" font-size="11" text-anchor="middle">Nature x Function</text></svg>',
      textEquivalent: [
        'Column 1 (Basic & Diluted EPS): Deduct preferred dividends; apply Treasury-Stock Method (Avg Market Price) to options and If-Converted (+after-tax interest) to bonds, dropping anti-dilutive items.',
        'Column 2 (ASC 230 Cash Flows): Indirect Operating adjusts Net Income for Depr/Amort, non-operating Gains/Losses, and working-capital deltas; Interest Paid & Dividends Received are Operating, Dividends Paid is Financing.',
        'Column 3 (GASB Governmental): GRaSPP funds use Modified Accrual (Expenditures, N-R-C-A-U balances); SE Proprietary and CIPPOE Fiduciary use Full Accrual (CIPPOE excluded from Government-Wide).',
        'Column 4 (ASC 958 NFP): Net Assets With vs Without Donor Restrictions (board designations & all expenses sit in Without Donor Restrictions; expenses reported by Nature × Function).',
      ],
    },
    {
      id: 'cpa-diagram-03',
      chapterIdx: 2,
      title: 'AUD Engagement Flow: Risk Model, Assertions, Sampling & Opinion Matrix',
      caption: 'Connecting DR = AR / (IR × CR), Vouching vs Tracing, MUS/Attribute Sampling, and the 2×2 Audit Opinion Matrix.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 220" role="img" aria-label="AUD Audit Risk Assertions Sampling and Opinion Matrix"><rect width="760" height="220" rx="12" fill="#0f172a"/><rect x="18" y="30" width="175" height="160" rx="8" fill="#1e293b" stroke="#38bdf8"/><text x="105" y="56" fill="#e0f2fe" font-size="12" font-weight="bold" text-anchor="middle">1. Risk &amp; Independence</text><text x="105" y="84" fill="#cbd5e1" font-size="11" text-anchor="middle">Direct Fin Int = Zero Tol</text><text x="105" y="108" fill="#cbd5e1" font-size="11" text-anchor="middle">SOX 5-Yr Partner Rotate</text><text x="105" y="132" fill="#cbd5e1" font-size="11" text-anchor="middle">DR = AR / (IR * CR)</text><text x="105" y="158" fill="#38bdf8" font-size="11" text-anchor="middle">RMM Up -&gt; DR Down!</text><rect x="207" y="30" width="175" height="160" rx="8" fill="#1e293b" stroke="#818cf8"/><text x="294" y="56" fill="#e0e7ff" font-size="12" font-weight="bold" text-anchor="middle">2. Controls &amp; Assertions</text><text x="294" y="84" fill="#cbd5e1" font-size="11" text-anchor="middle">COSO (CRIME) + ARC</text><text x="294" y="108" fill="#cbd5e1" font-size="11" text-anchor="middle">Vouch GL-&gt;Doc: Existence</text><text x="294" y="132" fill="#cbd5e1" font-size="11" text-anchor="middle">Trace Doc-&gt;GL: Complete</text><text x="294" y="158" fill="#a5b4fc" font-size="11" text-anchor="middle">ICFR MW -&gt; Adverse ICFR</text><rect x="396" y="30" width="175" height="160" rx="8" fill="#1e293b" stroke="#34d399"/><text x="483" y="56" fill="#d1fae5" font-size="12" font-weight="bold" text-anchor="middle">3. Sampling Math</text><text x="483" y="84" fill="#cbd5e1" font-size="11" text-anchor="middle">Attr: UDR &lt;= Tolerable</text><text x="483" y="108" fill="#cbd5e1" font-size="11" text-anchor="middle">MUS Int = BV / n</text><text x="483" y="132" fill="#cbd5e1" font-size="11" text-anchor="middle">BV&lt;Int: Taint% * Int</text><text x="483" y="158" fill="#6ee7b7" font-size="11" text-anchor="middle">BV&gt;=Int: Exact (BV-AV)</text><rect x="585" y="30" width="157" height="160" rx="8" fill="#1e293b" stroke="#f472b6"/><text x="663" y="56" fill="#fce7f3" font-size="12" font-weight="bold" text-anchor="middle">4. Opinion 2x2</text><text x="663" y="84" fill="#cbd5e1" font-size="11" text-anchor="middle">GAAP Mat -&gt; Qualified</text><text x="663" y="108" fill="#cbd5e1" font-size="11" text-anchor="middle">GAAP Perv -&gt; Adverse</text><text x="663" y="132" fill="#cbd5e1" font-size="11" text-anchor="middle">Scope Mat -&gt; Qualified</text><text x="663" y="158" fill="#f9a8d4" font-size="11" text-anchor="middle">Scope Perv -&gt; Disclaim</text></svg>',
      textEquivalent: [
        'Stage 1 (Risk & Independence): Enforce zero tolerance on direct financial interests, SOX 5-year issuer partner rotation, and DR = AR / (IR × CR) where higher RMM lowers acceptable Detection Risk.',
        'Stage 2 (Controls & Assertions): Segregate Authorization, Recording, and Custody (ARC); Vouching backward (GL -> Source) tests Existence/Occurrence, while Tracing forward (Source -> GL) tests Completeness.',
        'Stage 3 (Sampling Math): Attribute UDR = Sample Rate + Allowance <= Tolerable; MUS projects Tainting % × Interval when BV < Interval and takes exact (BV - AV) when BV >= Interval.',
        'Stage 4 (Opinion 2×2 Matrix): Material-only GAAP or Scope issues yield Qualified opinions; Pervasive GAAP misstatements yield Adverse; Pervasive Scope limitations (including refused Rep Letter) yield Disclaimer.',
      ],
    },
    {
      id: 'cpa-diagram-04',
      chapterIdx: 3,
      title: 'REG Decision Map: Form 1040, Property Basis/1031/1245, Entity Tax & UCC vs Common Law',
      caption: 'Contrasting individual/entity tax rules, gift/inherited/1031 basis, Circular 230 penalties, and UCC Art. 2 vs Common Law.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 220" role="img" aria-label="REG Tax Basis Entity and Business Law Decision Map"><rect width="760" height="220" rx="12" fill="#0f172a"/><rect x="18" y="30" width="175" height="160" rx="8" fill="#1e293b" stroke="#38bdf8"/><text x="105" y="56" fill="#e0f2fe" font-size="12" font-weight="bold" text-anchor="middle">1040 &amp; Basis Rules</text><text x="105" y="84" fill="#cbd5e1" font-size="11" text-anchor="middle">Med &gt; 7.5% AGI | Cap -$3k</text><text x="105" y="108" fill="#cbd5e1" font-size="11" text-anchor="middle">Inherited = FMV (Auto LT)</text><text x="105" y="132" fill="#cbd5e1" font-size="11" text-anchor="middle">Gift: AB (or Dual Basis)</text><text x="105" y="158" fill="#38bdf8" font-size="11" text-anchor="middle">1031 Real: min(Gain,Boot)</text><rect x="207" y="30" width="175" height="160" rx="8" fill="#1e293b" stroke="#fbbf24"/><text x="294" y="56" fill="#fef3c7" font-size="12" font-weight="bold" text-anchor="middle">C-Corp / S-Corp / Ptr</text><text x="294" y="84" fill="#cbd5e1" font-size="11" text-anchor="middle">C-Corp: 21%, DRD 50/65/100</text><text x="294" y="108" fill="#cbd5e1" font-size="11" text-anchor="middle">Ptr Basis: +Share of Debt</text><text x="294" y="132" fill="#cbd5e1" font-size="11" text-anchor="middle">S-Corp: Direct Loans ONLY</text><text x="294" y="158" fill="#fcd34d" font-size="11" text-anchor="middle">Corp Prop Dist = FMV-AB</text><rect x="396" y="30" width="175" height="160" rx="8" fill="#1e293b" stroke="#c084fc"/><text x="483" y="56" fill="#f3e8ff" font-size="12" font-weight="bold" text-anchor="middle">Circ 230 &amp; Penalties</text><text x="483" y="84" fill="#cbd5e1" font-size="11" text-anchor="middle">Undisc 40% | Disc 20%</text><text x="483" y="108" fill="#cbd5e1" font-size="11" text-anchor="middle">FTF 5% | FTP 0.5% (5% cap)</text><text x="483" y="132" fill="#cbd5e1" font-size="11" text-anchor="middle">Statute: 3y / 6y / Inf</text><text x="483" y="158" fill="#d8b4fe" font-size="11" text-anchor="middle">No Contingent Orig 1040!</text><rect x="585" y="30" width="157" height="160" rx="8" fill="#1e293b" stroke="#34d399"/><text x="663" y="56" fill="#d1fae5" font-size="12" font-weight="bold" text-anchor="middle">Business Law Fork</text><text x="663" y="84" fill="#cbd5e1" font-size="11" text-anchor="middle">UCC Goods: Firm &lt;= 3m</text><text x="663" y="108" fill="#cbd5e1" font-size="11" text-anchor="middle">UCC Mod: Good Faith ($0)</text><text x="663" y="132" fill="#cbd5e1" font-size="11" text-anchor="middle">MY LEGS (Goods &gt;= $500)</text><text x="663" y="158" fill="#6ee7b7" font-size="11" text-anchor="middle">Cosurety Pro-Rata</text></svg>',
      textEquivalent: [
        'Block 1 (1040 & Property Basis): Schedule A medical >7.5% AGI, individual net capital loss -$3,000; Inherited basis = DOD FMV (always Long-Term); Gift dual-basis applies when FMV < Donor AB; Sec. 1031 applies strictly to Real Property.',
        'Block 2 (Entities): C-Corp 21% flat tax, DRD 50/65/100%, $0 net capital loss; Partner basis includes share of partnership debt whereas S-Corp debt basis requires direct shareholder loans.',
        'Block 3 (Circular 230 & Penalties): Undisclosed Substantial Authority (~40%) vs Disclosed Reasonable Basis (~20%) vs Shelter (>50%); FTF 5%/mo + FTP 0.5%/mo capped at 5.0%/mo combined; 3-yr / 6-yr (>25% GI) / unlimited fraud statute.',
        'Block 4 (Business Law): UCC Art. 2 (Goods) supports 3-month Merchant Firm Offers and consideration-free good-faith modifications, unlike Common Law (Services/Land) Mirror-Image & pre-existing duty rules.',
      ],
    },
  ];

  const diagrams = specs.map((d) => {
    const ch = chapters[d.chapterIdx];
    return {
      id: d.id,
      chapterId: ch.id,
      domainId: ch.domainId,
      title: d.title,
      caption: d.caption,
      svgMarkup: d.svgMarkup,
      textEquivalent: d.textEquivalent,
      originalDiagram: true,
      essentialVisual: false,
      accessibilityFallback: 'ordered-text-equivalent',
      references: chapterReferences(d.chapterIdx + 1),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  const diagramPlacements = specs.map((d, idx) => {
    const ch = chapters[d.chapterIdx];
    return {
      id: `cpa-diagram-placement-0${idx + 1}`,
      diagramId: d.id,
      chapterId: ch.id,
      sectionId: ch.sections[0].id,
      position: 'after-intro',
    };
  });

  return { diagrams, diagramPlacements };
}

module.exports = { CPA_CHAPTER_SPECS, buildCpaDiagrams };
