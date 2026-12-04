#!/usr/bin/env node
'use strict';

// CPA Core Foundations — Domain 1: FAR Financial Reporting, Revenue Recognition & Assets/Liabilities (75 items)
// Topics: CPA1.1 (15), CPA1.2 (15), CPA1.3 (15), CPA1.4 (15), CPA1.5 (15) = 75 items.

const { pvOrdinaryAnnuity, pvAnnuityDue } = require('./cpa_core_blueprint.cjs');
const S1 = 'cpa-skill-gaap-measurement';

const CPA_ITEMS_FAR1 = [
  // ================= CPA1.1 (15 items) =================
  {
    chapter: 1, topicId: 'CPA1.1', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Under FASB Concepts Statement No. 8, which pair constitutes the two **fundamental** qualitative characteristics of useful financial information?',
    answer: 'Relevance and Faithful Representation.',
    distractors: [
      'Comparability and Understandability across industry peer groups.',
      'Conservatism and Historical Cost measurement across asset classes.',
      'Verifiability and Timeliness of quarterly interim disclosures.',
    ],
    rationale: 'FASB SFAC No. 8 defines **Relevance** (predictive value, confirmatory value, materiality) and **Faithful Representation** (completeness, neutrality, freedom from error) as the two fundamental qualitative characteristics; Comparability, Verifiability, Timeliness, and Understandability are enhancing characteristics.',
    wrongReasons: [
      'Comparability and Understandability are enhancing qualitative characteristics rather than fundamental ones.',
      'Conservatism is explicitly excluded from SFAC No. 8 because bias conflicts with neutrality under Faithful Representation.',
      'Verifiability and Timeliness enhance useful information but cannot rescue irrelevant or unfaithful data.',
    ],
  },
  {
    chapter: 1, topicId: 'CPA1.1', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Vanguard Mfg. reports `$420,000` Net Income, `$30,000` unrealized holding gain on Available-for-Sale (AFS) corporate bonds (net of tax), `$18,000` unrealized holding gain on marketable common stock (already inside Net Income), `$12,000` negative foreign-currency translation adjustment (net of tax), and `$50,000` cash dividends declared. What is **Total Comprehensive Income**?',
    answer: '`$438,000` Total Comprehensive Income (`$420k NI + $30k AFS - $12k FX`).',
    distractors: [
      '`$456,000` Total Comprehensive Income (double-counting the `$18,000` equity gain).',
      '`$388,000` Total Comprehensive Income (deducting `$50,000` shareholder dividends).',
      '`$462,000` Total Comprehensive Income (adding the negative FX translation adjustment).',
    ],
    rationale: 'Comprehensive Income includes all non-owner changes in equity: `$420,000` Net Income (which already properly includes the `$18,000` ASC 321 marketable equity gain) + `$30,000` AFS debt OCI - `$12,000` FX translation OCI = **`$438,000`**; owner dividends (`$50,000`) reduce Retained Earnings directly, never Comprehensive Income.',
    wrongReasons: [
      'adding `$18,000` again double-counts marketable equity unrealized gains already recognized inside Net Income under ASC 321.',
      'dividends to owners are equity distributions excluded from Comprehensive Income by definition.',
      'a negative foreign-currency translation adjustment reduces OCI rather than increasing it.',
    ],
    verify: () => 420000 + 30000 - 12000 === 438000,
  },
  {
    chapter: 1, topicId: 'CPA1.1', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'On Year 4 January 1, management revises a delivery fleet\'s total estimated useful life from `8 years` (after 3 years of straight-line depreciation on `$320,000` cost, `$0` salvage -> `$200,000` Jan 1 Yr 4 book value) down to `5 total years` (`2 remaining years`, `$10,000` revised salvage). What is Year 4 depreciation expense?',
    answer: '`$95,000` Year 4 depreciation applied prospectively (`[$200,000 - $10,000] / 2`).',
    distractors: [
      '`$62,000` per year with a `$66,000` retrospective catch-up adjustment to Retained Earnings.',
      '`$40,000` Year 4 depreciation continuing the original eight-year schedule.',
      '`$100,000` Year 4 depreciation ignoring the revised `$10,000` salvage value.',
    ],
    rationale: 'Under ASC 250, revising useful life and salvage value is a **change in accounting estimate** accounted for **prospectively** in current and future periods only (`zero` prior-period restatement): Year 1–3 accumulated depreciation = `3 × ($320k/8) = $120,000` (`BV = $200,000`); Year 4 = `($200,000 - $10,000) / 2 remaining years = $95,000`.',
    wrongReasons: [
      'changes in accounting estimate are never applied retrospectively to beginning Retained Earnings.',
      'continuing the outdated 8-year life ignores the newly determined 2-year remaining economic life.',
      'revised salvage value (`$10,000`) must be deducted from remaining carrying value under Straight-Line.',
    ],
    verify: () => (320000 - 3 * (320000 / 8) - 10000) / 2 === 95000,
  },
  {
    chapter: 1, topicId: 'CPA1.1', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'On October 1, a company commits to a board-approved plan to sell its entire European retail division (a major geographical area of operations meeting **held-for-sale** criteria). Through October 1, the division lost `$140,000` pre-tax from operations, and its carrying value (`$1,900,000`) exceeds Fair Value less Costs to Sell (`$1,660,000`) by `$240,000`. Assuming a `25%` tax rate, what net amount is reported in **Discontinued Operations**?',
    answer: '`($285,000)` net loss from Discontinued Operations (`[$140k + $240k] × [1 - 0.25]`).',
    distractors: [
      '`($105,000)` net loss, deferring the `$240,000` impairment write-down until closing.',
      '`($380,000)` gross loss reported above income tax expense in continuing operations.',
      '`$0` in Discontinued Operations until a binding cash wire closes next year.',
    ],
    rationale: 'Disposing of a major geographical area represents a **strategic shift** qualifying for **Discontinued Operations** once **Held-for-Sale** criteria hold (`ASC 205-20`); both the operating loss (`$140,000`) AND the Held-for-Sale write-down to Fair Value less Costs to Sell (`$240,000`) are combined (`$380,000` pre-tax) and presented **net of `25%` tax benefit (`$95,000`)** = **`($285,000)`**.',
    wrongReasons: [
      'held-for-sale write-downs to `FV - cost to sell` are recognized immediately in the period held-for-sale criteria are met.',
      'Discontinued Operations are always reported net of income taxes (`intraperiod tax allocation`) below continuing operations.',
      'meeting ASC 205-20 Held-for-Sale + Strategic Shift triggers Discontinued Operations presentation prior to closing.',
    ],
    verify: () => (140000 + (1900000 - 1660000)) * (1 - 0.25) === 285000,
  },
  {
    chapter: 1, topicId: 'CPA1.1', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A company has `$5,000,000` of short-term commercial paper maturing February 10 of Year 2 (`Balance Sheet date: Dec 31 Year 1`). On January 22 Year 2 (before financial statements are issued on March 1), the company enters a noncancelable 4-year financing agreement specifically refinancing `$3,500,000` of that debt on a long-term basis. How is the `$5,000,000` classified at December 31 Year 1?',
    answer: '`$1,500,000` Current Liability and `$3,500,000` Noncurrent Liability.',
    distractors: [
      '`$5,000,000` Current Liability because refinancing closed after December 31.',
      '`$5,000,000` Noncurrent Liability because management intended to refinance all of it.',
      '`$5,000,000` Stockholders\' Equity because long-term agreements extinguish debt.',
    ],
    rationale: 'Under U.S. GAAP (`ASC 470-10`), short-term obligations are reclassified as **Noncurrent** to the extent the entity demonstrates **both** intent AND concrete **ability** (via actual post-year-end long-term refinancing or a noncancelable multi-year financing agreement executed *before* FS issuance): `$3.5M` Noncurrent and `$1.5M` Current.',
    wrongReasons: [
      'U.S. GAAP permits reclassification when the binding refinancing agreement is consummated after Dec 31 but prior to issuance.',
      'only `$3,500,000` is backed by demonstrated refinancing capacity; mere unbacked intent cannot reclassify the remaining `$1,500,000`.',
      'refinancing debt with new long-term debt remains a liability unless settled by issuing equity.',
    ],
    verify: () => 5000000 - 3500000 === 1500000,
  },
  {
    chapter: 1, topicId: 'CPA1.1', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'During Year 3, auditors discover Year 1 ending inventory was overstated by `$60,000` (`never self-corrected` because it was a permanent cutoff capitalization error into land, `25%` tax rate). How is this **prior-period error** corrected in Year 3 comparative statements (showing Years 2 and 3)?',
    answer: 'Restate beginning Year 2 Retained Earnings downward by `$45,000` (`net of $15,000 tax`) and reduce Land by `$60,000`.',
    distractors: [
      'Record a `$60,000` operating expense inside Year 3 continuing operations.',
      'Record `$45,000` inside Year 3 Other Comprehensive Income (`OCI`).',
      'Amortize the `$60,000` error prospectively over the next five years.',
    ],
    rationale: 'Under ASC 250, correcting a material **error in prior-period financial statements** requires **Prior-Period Restatement**: because Year 1 precedes the earliest comparative period shown (`Year 2`), adjust opening Year 2 Retained Earnings net of `25%` tax (`$60,000 × 0.75 = $45,000`) and correct the misstated balance-sheet accounts.',
    wrongReasons: [
      'dumping prior-year errors into current-year Net Income distorts Year 3 operating performance.',
      'accounting error corrections adjust Retained Earnings retroactively and never flow through OCI.',
      'prospective amortization applies ONLY to changes in estimate, never to accounting errors.',
    ],
    verify: () => 60000 * (1 - 0.25) === 45000,
  },
  {
    chapter: 1, topicId: 'CPA1.1', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Under ASC 820 (*Fair Value Measurement*), rank the three inputs of the **Fair Value Hierarchy** from highest priority (most reliable) to lowest priority.',
    answer: 'Level 1: Quoted prices in active markets for identical assets -> Level 2: Observable inputs (`similar assets / yield curves`) -> Level 3: Unobservable entity models (`DCF`).',
    distractors: [
      'Level 1: Management DCF forecasts -> Level 2: Historical cost -> Level 3: NYSE closing quotes.',
      'Level 1: Replacement cost -> Level 2: Liquidation value -> Level 3: Par value.',
      'All three levels carry equal priority at management\'s discretion.',
    ],
    rationale: 'ASC 820 mandates maximizing observable market inputs: **Level 1** uses unadjusted quoted prices in active markets for **identical** assets/liabilities (`e.g., NYSE common shares`), **Level 2** uses observable inputs for similar items/matrix pricing, and **Level 3** uses unobservable assumptions (`discounted cash flow models`).',
    wrongReasons: [
      'this inverts Level 1 (`active identical quotes`) and Level 3 (`unobservable internal DCF`).',
      'historical cost and par value are not ASC 820 exit-price fair value hierarchy levels.',
      'entities may NOT ignore available Level 1 active quotes in favor of Level 3 models.',
    ],
  },
  {
    chapter: 1, topicId: 'CPA1.1', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'An SEC **Large Accelerated Filer** (`public float >= $700M`) closes its fiscal year on December 31. Within how many calendar days must it file annual **Form 10-K** and quarterly **Form 10-Q** with the SEC?',
    answer: '`60 days` for Form 10-K and `40 days` for Form 10-Q.',
    distractors: [
      '`90 days` for Form 10-K and `45 days` for Form 10-Q (Non-Accelerated Filer deadlines).',
      '`75 days` for Form 10-K and `40 days` for Form 10-Q (Accelerated Filer deadlines).',
      '`30 days` for Form 10-K and `15 days` for Form 10-Q.',
    ],
    rationale: 'SEC filing deadlines by filer tier: **Large Accelerated (`>= $700M`)**: `60d 10-K / 40d 10-Q`; **Accelerated (`$75M–<$700M`)**: `75d 10-K / 40d 10-Q`; **Non-Accelerated (`< $75M`)**: `90d 10-K / 45d 10-Q`.',
    wrongReasons: [
      '`90d / 45d` applies to Non-Accelerated Filers, not Large Accelerated Filers.',
      '`75d / 40d` applies to regular Accelerated Filers (`$75M to <$700M` public float).',
      'SEC rules do not set 30-day 10-K or 15-day 10-Q deadlines.',
    ],
  },
  {
    chapter: 1, topicId: 'CPA1.1', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A retailer switches inventory costing from **FIFO to Weighted-Average** on January 1 Year 3. Cumulative pre-tax income for all prior years was `$1,400,000` under FIFO versus `$1,280,000` under Weighted-Average (`25%` tax rate). How is this change recorded on January 1 Year 3?',
    answer: 'Retrospective adjustment reducing beginning Retained Earnings by `$90,000` (`$120,000 × 75%`), Inventory by `$120,000`, and DTL by `$30,000`.',
    distractors: [
      'Prospective treatment only with `$0` adjustment to January 1 Retained Earnings.',
      'Recognize a `$120,000` extraordinary loss on the Year 3 income statement.',
      'Reduce beginning Retained Earnings by the full `$120,000` ignoring income taxes.',
    ],
    rationale: 'Switching from FIFO to Weighted-Average is a voluntary **change in accounting principle (`ASC 250`)** requiring **Retrospective Application** to the earliest period presented (`note: changing TO LIFO is usually impracticable -> prospective!`): `$1,400k - $1,280k = $120,000` pre-tax reduction × `(1 - 0.25) = $90,000` net reduction to Retained Earnings.',
    wrongReasons: [
      'prospective treatment applies to changes in estimate (or impracticable *to-LIFO* adoption), not FIFO -> Weighted Average.',
      'U.S. GAAP eliminated the Extraordinary Items category (`ASU 2015-01`) and never runs voluntary principle changes through current NI.',
      'cumulative-effect adjustments to Retained Earnings are always recorded **net of tax** (`$90,000`).',
    ],
    verify: () => (1400000 - 1280000) * 0.75 === 90000,
  },
  {
    chapter: 1, topicId: 'CPA1.1', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which bank-reconciliation items require **adjusting journal entries** on the **depositor\'s (company\'s) general ledger** at month-end?',
    answer: 'Bank service charges, NSF customer checks, and bank-collected notes/interest.',
    distractors: [
      'Deposits in transit and outstanding checks still clearing the Federal Reserve.',
      'Bank teller encoding errors crediting another company\'s account.',
      'Outstanding certified checks already deducted by the bank.',
    ],
    rationale: 'Items on the **"Book side"** of a bank reconciliation (`bank fees, NSF bounced checks, EFT collections, interest earned, book errors`) have already hit the bank statement but **not yet the company\'s Cash GL**—requiring company journal entries! `Deposits in transit` and `outstanding checks` are already in the GL and adjust the **Bank side** only.',
    wrongReasons: [
      'deposits in transit and outstanding checks were already recorded on the company\'s books when mailed/deposited.',
      'bank errors are corrected by notifying the bank, never by falsifying the company\'s Cash GL.',
      'certified checks are deducted immediately by the bank upon certification.',
    ],
  },
  {
    chapter: 1, topicId: 'CPA1.1', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Before year-end adjustments, Accounts Receivable is `$800,000` and Allowance for Credit Losses (`ASC 326 CECL`) has a **debit** balance of `$6,000` (due to higher-than-expected write-offs). An aging/CECL analysis estimates ending uncollectible receivables at `$34,000`. What is current-year **Credit Loss (Bad Debt) Expense** and ending **Net Accounts Receivable**?',
    answer: '`$40,000` Credit Loss Expense and `$766,000` Net Accounts Receivable.',
    distractors: [
      '`$28,000` Credit Loss Expense and `$772,000` Net Accounts Receivable.',
      '`$34,000` Credit Loss Expense and `$766,000` Net Accounts Receivable.',
      '`$40,000` Credit Loss Expense and `$760,000` Net Accounts Receivable.',
    ],
    rationale: 'Aging/CECL targets the **ending credit balance** in the Allowance (`$34,000` Cr): moving from a `$6,000` **debit** balance to a `$34,000` **credit** balance requires a **`$40,000` credit adjustment** (`Dr Credit Loss Expense $40,000 / Cr Allowance $40,000`), leaving Net AR = `$800,000 - $34,000 = $766,000`!',
    wrongReasons: [
      '`$28,000` treats the pre-adjustment `$6,000` balance as a *credit* instead of a *debit*!',
      '`$34,000` ignores the existing `$6,000` debit balance in the Allowance T-account.',
      'ending Allowance is `$34,000` (not `$40,000`), so Net AR is `$800k - $34k = $766,000`.',
    ],
    verify: () => (34000 - (-6000) === 40000) && (800000 - 34000 === 766000),
  },
  {
    chapter: 1, topicId: 'CPA1.1', practiceId: S1, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'A software firm incurs `$450,000` researching & coding an **external-use commercial software product** *before* **Technological Feasibility** (`ASC 985-20`) is established, `$280,000` coding & testing *after* Technological Feasibility up to general customer release, and `$90,000` in post-release marketing. How much is capitalized as Software Development Costs, and if Year 1 sales are `30%` of total expected revenue (`4-year` remaining economic life, `$0` salvage), what is Year 1 amortization?',
    answer: 'Capitalize `$280,000`; Year 1 amortization = **`$84,000`** (`greater of 30% revenue ratio [$84k] or 25% straight-line [$70k]`).',
    distractors: [
      'Capitalize `$730,000`; Year 1 amortization = `$182,500` straight-line.',
      'Capitalize `$280,000`; Year 1 amortization = `$70,000` straight-line only.',
      'Expense all `$820,000` immediately as R&D under ASC 730.',
    ],
    rationale: 'Under **ASC 985-20** (software to be sold/leased externally): expense all costs *prior* to Technological Feasibility as R&D (`$450,000`), **capitalize** costs between Technological Feasibility and General Release (`$280,000`), expense post-release marketing (`$90,000`), and amortize annually at the **GREATER of** % of current-to-total revenue (`30% × $280k = $84,000`) or straight-line (`$280k / 4 = $70,000`) = **`$84,000`**!',
    wrongReasons: [
      'pre-feasibility costs (`$450,000`) must be expensed as R&D, never capitalized.',
      'ASC 985-20 requires taking the *greater* of percentage-of-revenue (`$84k`) or straight-line (`$70k`).',
      'post-feasibility software-for-sale coding costs (`$280,000`) are capitalized rather than expensed.',
    ],
    verify: () => Math.max(280000 * 0.30, 280000 / 4) === 84000,
  },
  {
    chapter: 1, topicId: 'CPA1.1', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Contrast how U.S. GAAP treats **internally developed goodwill / patents** versus **purchased finite-life patents** (`legal life 16 yrs, economic useful life 10 yrs`).',
    answer: 'Expense internal R&D/goodwill as incurred (capitalize only direct legal registration fees); amortize purchased patents over the **shorter** of legal or useful life (`10 years`).',
    distractors: [
      'Capitalize all internal brand marketing as Goodwill and amortize over 40 years.',
      'Amortize purchased patents over the **longer** of legal (`16 yrs`) or useful life (`10 yrs`).',
      'Amortize acquired M&A Goodwill over 15 years for public companies under GAAP.',
    ],
    rationale: 'Under ASC 730/350, internal R&D and internally generated goodwill are **expensed as incurred**; finite-lived purchased intangibles are amortized over the **shorter** of remaining legal life (`16 yrs`) or economic useful life (`10 yrs`), while public-company M&A Goodwill is **indefinite-lived** (tested for impairment, not amortized; private companies have an optional 10-yr election).',
    wrongReasons: [
      'internally generated goodwill and advertising cannot be capitalized as balance-sheet Goodwill.',
      'using 16 years when economic obsolescence hits at Year 10 overstates asset life (`always use SHORTER`).',
      '15-year amortization is the **IRC Sec. 197 tax rule**, whereas public-company GAAP Goodwill is not amortized.',
    ],
  },
  {
    chapter: 1, topicId: 'CPA1.1', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'On a **multi-step Income Statement**, classify where (1) **Freight-In** on merchandise purchases, (2) **Freight-Out** shipping to customers (when shipping is a fulfillment activity), and (3) **Loss on Hurricane Warehouse Damage** appear.',
    answer: '(1) Inventory / Cost of Goods Sold; (2) Selling (Operating) Expense; (3) Non-operating / Unusual Operating item in Continuing Operations (never Extraordinary!).',
    distractors: [
      '(1) Selling Expense; (2) Cost of Goods Sold; (3) Extraordinary Item net of tax.',
      '(1) Financing Expense; (2) Other Comprehensive Income; (3) Retained Earnings.',
      'All three items are deducted below Net Income inside OCI.',
    ],
    rationale: '**Freight-In** is a necessary cost of bringing inventory to salable location (`capitalized into Inventory -> COGS`); **Freight-Out** is a distribution/selling period expense; and **Unusual/Infrequent** disaster losses are reported pre-tax in **Continuing Operations** (`Extraordinary Items were abolished under U.S. GAAP!`).',
    wrongReasons: [
      'this swaps Freight-In (`COGS`) with Freight-Out (`Selling`), and U.S. GAAP abolished Extraordinary Items.',
      'none of these items belong in Financing, OCI, or direct Retained Earnings adjustments.',
      'all three flow into Net Income rather than Other Comprehensive Income.',
    ],
  },
  {
    chapter: 1, topicId: 'CPA1.1', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Under ASC 280 (*Segment Reporting*), a public company\'s operating segment is **quantitatively reportable** if it meets **ANY** of the **`10%` tests** (`>= 10%` of combined internal+external Revenue, `>= 10%` of the greater absolute Profit or Loss, OR `>= 10%` of combined Assets)—and total external revenue of reportable segments must reach at least what overall floor?',
    answer: 'At least **`75%`** of total consolidated external revenue (adding additional segments until `75%` is reached).',
    distractors: [
      'At least **`50%`** of total internal intersegment revenue.',
      'At least **`90%`** of total consolidated long-term liabilities.',
      'Exactly **`100%`** of every subsidiary regardless of size.',
    ],
    rationale: 'ASC 280 applies the three **`10%` materiality thresholds** (`Revenue [including intersegment!], Profit/Loss, Assets`) AND the **`75%` consolidated external revenue sufficiency test**: if reportable segments sum to `< 75%` of external revenue, additional operating segments must be designated reportable until `>= 75%` is covered.',
    wrongReasons: [
      'the sufficiency test is `75%` of consolidated *external* revenue, not `50%` of internal revenue.',
      'segment reporting under ASC 280 does not impose a 90% liability threshold.',
      'immaterial segments once `>= 75%` external revenue is met may be combined into `"All Other."`',
    ],
  },

  // ================= CPA1.2 (15 items) =================
  {
    chapter: 1, topicId: 'CPA1.2', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'List the **five sequential steps** of the **ASC 606** revenue-recognition model in exact order.',
    answer: '1. Identify contract -> 2. Identify performance obligations -> 3. Determine transaction price -> 4. Allocate price -> 5. Recognize revenue when/as satisfied.',
    distractors: [
      '1. Collect cash -> 2. Ship invoice -> 3. Match COGS -> 4. Defer warranty -> 5. Close Retained Earnings.',
      '1. Allocate price -> 2. Identify contract -> 3. Recognize revenue -> 4. Estimate bad debt -> 5. Bill client.',
      '1. Determine standalone price -> 2. Sign PO -> 3. Record OCI -> 4. Pay sales tax -> 5. Audit AR.',
    ],
    rationale: 'ASC 606 (`Topic 606`) harmonizes GAAP/IFRS revenue around **5 steps**: (1) Identify the contract(s) with a customer, (2) Identify the separate performance obligations, (3) Determine the transaction price, (4) Allocate the transaction price to performance obligations (by relative SSP), and (5) Recognize revenue when (or as) each obligation is satisfied.',
    wrongReasons: [
      'cash collection is not required prior to accrual revenue recognition when collectibility is probable.',
      'price allocation (Step 4) cannot precede contract and obligation identification (Steps 1–2).',
      'revenue never flows through OCI, and sales taxes collected on behalf of authorities are excluded from transaction price.',
    ],
  },
  {
    chapter: 1, topicId: 'CPA1.2', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'CloudSys sells an enterprise bundle for **`$270,000`** containing three distinct obligations: Perpetual On-Premises License (`SSP = $180,000`, delivered Jan 1), Implementation Setup (`SSP = $60,000`, completed March 31), and 1-Year Technical Support (`SSP = $60,000`, Jan 1 – Dec 31). How much revenue does CloudSys recognize in **Q1 (Jan 1 – March 31)**?',
    answer: '`$229,500` Q1 revenue (`$162,000 License + $54,000 Setup + $13,500 Q1 Support`).',
    distractors: [
      '`$240,000` Q1 revenue (using unadjusted standalone prices for License and Setup).',
      '`$270,000` Q1 revenue (recognizing 100% upon Setup completion on March 31).',
      '`$67,500` Q1 revenue (spreading all `$270,000` ratably across four quarters).',
    ],
    rationale: 'Sum of SSPs = `$180k + $60k + $60k = $300,000` (`90%` ratio: `$270k / $300k = 0.90`). Allocated prices: License = `$162,000` (`100%` recognized Jan 1), Setup = `$54,000` (`100%` recognized by March 31), Support = `$54,000` (`3/12 = 25%` = **`$13,500`** recognized in Q1) -> **`$162,000 + $54,000 + $13,500 = $229,500`**!',
    wrongReasons: [
      '`$240,000` ignores Step 4 proportional discount allocation (`0.90x`) and omits Q1 support.',
      '`9` months of Technical Support (`$40,500`) remain unsatisfied at March 31 (`Contract Liability`).',
      'License and Setup are distinct obligations satisfied in Q1, not ratable 12-month subscriptions.',
    ],
    verify: () => 162000 + 54000 + (54000 * 3) / 12 === 229500,
  },
  {
    chapter: 1, topicId: 'CPA1.2', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'BuildCo signs a fixed **`$6,000,000`** bridge contract satisfying ASC 606 over-time recognition (`cost-to-cost input method`).\n- **Year 1**: Costs incurred = `$1,500,000`; Estimated costs to complete = `$3,500,000`.\n- **Year 2**: Cumulative costs incurred to date = `$3,900,000`; Estimated costs to complete = `$1,300,000`.\nCompute **Year 1** and **Year 2** Gross Profit recognized!',
    answer: 'Year 1 Gross Profit = **`$300,000`**; Year 2 Gross Profit = **`$300,000`** (`$600k` cumulative - `$300k` Yr 1).',
    distractors: [
      'Year 1 Gross Profit = `$300,000`; Year 2 Gross Profit = `$600,000` (forgetting to subtract Year 1).',
      'Year 1 Gross Profit = `$0`; Year 2 Gross Profit = `$0` until bridge handover.',
      'Year 1 Gross Profit = `$500,000`; Year 2 Gross Profit = `$300,000`.',
    ],
    rationale: '**Year 1**: Total Est Cost = `$1.5M + $3.5M = $5.0M` (`Est Profit = $1.0M`), `% Complete = $1.5M / $5.0M = 30%` -> Yr 1 Profit = `30% × $1.0M = $300,000`. **Year 2**: Total Est Cost = `$3.9M + $1.3M = $5.2M` (`Est Profit = $800,000`), `% Complete = $3.9M / $5.2M = 75%` -> Cumulative Profit = `75% × $800,000 = $600,000` minus `$300,000` Yr 1 = **`$300,000` in Year 2**!',
    wrongReasons: [
      '`$600,000` is *cumulative* 2-year gross profit (`75% × $800k`); `$300,000` was already booked in Year 1!',
      'contracts transferring control over time on customer land recognize revenue/profit progressively via input `% complete`.',
      '`$1.5M / $5.0M` is `30%` of `$1.0M` (`$300k`), not `50%` (`$500k`).',
    ],
    verify: () => {
      const p1 = (1.5 / 5.0) * (6.0 - 5.0);
      const cum2 = (3.9 / 5.2) * (6.0 - 5.2);
      return Math.abs(p1 - 0.3) < 1e-9 && Math.abs((cum2 - p1) - 0.3) < 1e-9;
    },
  },
  {
    chapter: 1, topicId: 'CPA1.2', practiceId: S1, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Continuing BuildCo\'s **`$6,000,000`** contract: suppose in **Year 1** BuildCo properly recognized **`$300,000` Gross Profit**, and in **Year 2** steel inflation pushes Cumulative Costs to `$4,200,000` with `$2,200,000` still needed to finish (**Total Est Cost = `$6,400,000`**, `65.625%` complete). What **Year 2 Gross Profit / (Loss)** MUST BuildCo recognize in Year 2?',
    answer: '**`($700,000)` Loss in Year 2** (`reversing the +$300k Year 1 profit AND recognizing 100% of the -$400k total contract loss!`).',
    distractors: [
      '`($262,500)` Loss in Year 2 (`prorating 65.625% of the -$400k loss`).',
      '`($400,000)` Loss in Year 2 (`forgetting to reverse the +$300k Year 1 profit`).',
      '`($100,000)` Loss in Year 2 (`netting -$400k + $300k in the wrong direction`).',
    ],
    rationale: 'Total Estimated Contract Loss = `$6,000,000 - $6,400,000 = ($400,000)`. Under U.S. GAAP, **100% of an expected overall contract loss is recognized immediately** (never prorated by `% complete`!): to bring cumulative profit/loss from `+$300,000` (end of Year 1) down to **`-$400,000`** (end of Year 2), Year 2 must record **`-$400,000 - $300,000 = ($700,000)`**!',
    wrongReasons: [
      'prorating overall contract losses (`65.625%`) is forbidden—100% of projected contract loss is accrued immediately.',
      'recording only `-$400,000` in Year 2 would leave cumulative 2-year net loss at `-$100,000` (`+$300k - $400k`) instead of `-$400,000`!',
      '`-$100,000` adds `+$300k` instead of reversing it.',
    ],
    verify: () => -400000 - 300000 === -700000,
  },
  {
    chapter: 1, topicId: 'CPA1.2', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A consulting contract pays a `$200,000` base fee PLUS a binary **`$50,000` on-time completion bonus** (`only two outcomes exist`: `80%` probability of finishing on time -> `$50,000`, `20%` probability of missing deadline -> `$0`; probable no significant reversal). Under ASC 606 **Variable Consideration**, which estimation method applies and what is the Transaction Price?',
    answer: '**Most Likely Amount** method -> **`$250,000`** Transaction Price (`binary two-outcome bonus`).',
    distractors: [
      '**Expected Value** probability-weighted method -> **`$240,000`** (`$200k + 80% × $50k`).',
      '**Cost-Recovery** method -> **`$0`** until cash bonus clears.',
      '**Midpoint** method -> **`$225,000`** (`$200k + 50% × $50k`).',
    ],
    rationale: 'ASC 606 specifies two variable-consideration methods: **Expected Value** (probability-weighted sum for *many* continuous/tiered outcomes across a portfolio) vs **Most Likely Amount** when **only two binary outcomes** exist (`all-or-nothing bonus`: `$50,000` @ `80%` vs `$0` @ `20%`) -> **`$200,000 + $50,000 = $250,000`**!',
    wrongReasons: [
      '`$240,000` (`Expected Value`) produces a number (`$40k` bonus) that can *never* actually happen on a single binary contract!',
      'variable consideration probable of no significant reversal is included upfront in Step 3.',
      'ASC 606 never averages binary outcomes 50/50.',
    ],
  },
  {
    chapter: 1, topicId: 'CPA1.2', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Distinguish **Principal (`Gross Revenue`)** versus **Agent (`Net Commission Revenue`)** accounting under ASC 606 when an online marketplace facilitates a `$1,000` hotel booking and retains a `$150` platform fee (`remitting $850 to the hotel`, which sets room prices and fulfills stays).',
    answer: 'Marketplace is an **Agent** (never controls the room prior to transfer) -> recognizes **`$150` Net Commission Revenue**.',
    distractors: [
      'Marketplace is a **Principal** -> recognizes **`$1,000` Gross Revenue** and `$850` COGS.',
      'Marketplace defers `$1,000` permanently inside Additional Paid-In Capital.',
      'Marketplace recognizes `$850` Revenue and `$150` OCI.',
    ],
    rationale: 'Under ASC 606-10-55, the decisive test is **control of the specified good or service before transfer** (indicators: primary responsibility for fulfillment, inventory risk, pricing discretion); because the hotel controls the room, sets price, and fulfills the stay, the portal is an **Agent** recognizing **`$150` net fee revenue**.',
    wrongReasons: [
      'booking `$1,000` gross revenue inflates top-line revenue by `6.67x` when the marketplace never controlled the room.',
      'customer fees are operating revenue rather than shareholder APIC.',
      '`$850` belongs to the hotel principal, not the agent\'s revenue.',
    ],
    verify: () => 1000 - 850 === 150,
  },
  {
    chapter: 1, topicId: 'CPA1.2', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In December, Retailer sells `1,000` jackets at `$100` each (`$100,000` cash; cost `$60` each = `$60,000`) with a **30-day full-refund return policy**. Historical data reliably predicts **`8%` (`80` jackets)** will be returned in January. What **Net Sales Revenue**, **Refund Liability**, and **Inventory Return Asset** does Retailer record at December 31?',
    answer: '`$92,000` Net Revenue, `$8,000` Refund Liability, and `$4,800` Estimated Inventory Return Asset (`80 × $60`).',
    distractors: [
      '`$100,000` Revenue and `$0` Refund Liability until jackets physically arrive back in January.',
      '`$0` Revenue on all `1,000` jackets until the 30-day return window expires.',
      '`$92,000` Revenue, `$8,000` Refund Liability, and `$8,000` Inventory Return Asset.',
    ],
    rationale: 'Under ASC 606 **Sale with a Right of Return**, recognize revenue ONLY for items **not expected to be returned** (`92% × $100k = $92,000`), record a **`$8,000` Refund Liability** (`8% × $100k`), reduce COGS to `920 × $60 = $55,200`, and record a **`$4,800` Right-to-Recover Inventory Asset** (`80 × $60 cost`)!',
    wrongReasons: [
      'ignoring predictable 8% returns overstates December revenue by `$8,000`.',
      'when return rates can be reliably estimated (`8%`), `92%` is recognized at point of sale rather than deferring `100%`.',
      'the Inventory Return Asset is measured at **carrying cost (`$60`)**, NEVER retail selling price (`$100`)!',
    ],
    verify: () => 1000 * 100 * 0.92 === 92000 && 80 * 100 === 8000 && 80 * 60 === 4800,
  },
  {
    chapter: 1, topicId: 'CPA1.2', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Contrast an **Assurance-Type Warranty** (standard 1-year factory defect repair included with every laptop) against a **Service-Type Extended Warranty** (separately priced 3-year accidental-damage protection plan) under ASC 606 & ASC 460.',
    answer: 'Assurance-Type = NOT a separate obligation (`accrue estimated warranty expense + liability at sale`); Service-Type = **distinct performance obligation** (`allocate SSP -> Contract Liability recognized over 3 years`).',
    distractors: [
      'Both warranties are expensed only on a cash basis when customers mail broken laptops.',
      'Assurance-Type defers laptop revenue for 1 year; Service-Type recognizes 100% Day-1 revenue.',
      'Neither warranty creates a balance-sheet liability at date of sale.',
    ],
    rationale: 'Standard defect warranties (**Assurance-Type**) merely guarantee the product meets agreed specs (`ASC 460` expense + liability at sale), whereas separately purchasable or additional-service extended plans (**Service-Type**) are **distinct ASC 606 performance obligations** deferred and earned over the coverage period.',
    wrongReasons: [
      'cash-basis pay-as-you-go warranty accounting violates GAAP accrual matching.',
      'this completely reverses Assurance-Type (`accrue cost`) and Service-Type (`defer allocated revenue`).',
      'Assurance-Type creates an Estimated Warranty Liability and Service-Type creates a Contract Liability.',
    ],
  },
  {
    chapter: 1, topicId: 'CPA1.2', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Manufacturer ships `$80,000` of custom generators **on consignment** (`Consignor = Manufacturer`, `Consignee = Dealer`; manufacturing cost = `$50,000`, freight to Dealer\'s showroom = `$3,000`). By December 31, Dealer has sold **`60%`** of the generators to end buyers. What Revenue and Ending Consignment Inventory does Manufacturer report?',
    answer: '`$48,000` Revenue (`60% × $80k`) and **`$21,200` Ending Inventory** (`40% × [$50,000 + $3,000]`).',
    distractors: [
      '`$80,000` Revenue upon shipment to Dealer and `$0` Ending Inventory.',
      '`$48,000` Revenue and `$20,000` Ending Inventory (expensing all `$3,000` consignor freight).',
      '`$0` Revenue until Dealer\'s 90-day bank note matures.',
    ],
    rationale: 'On a **Consignment** arrangement, control does **not** transfer upon shipment to the Consignee (`Dealer`)—revenue (`60% × $80,000 = $48,000`) is recognized **only as goods are sold to third-party customers**, and freight from Consignor to Consignee (`$3,000`) is an **inventoriable cost** (`40% unsold × $53,000 = $21,200` in Manufacturer\'s inventory; `60% × $53k = $31,800` COGS)!',
    wrongReasons: [
      'shipping to a consignee transfers physical possession without transferring control (`$0` revenue at shipment).',
      'freight to bring consigned goods to the point of sale (`$3,000`) is capitalized into inventory (`40% = $1,200` remains in ending inventory).',
      'accrual revenue triggers when end customers take control of the `60%` sold.',
    ],
    verify: () => 80000 * 0.60 === 48000 && (50000 + 3000) * 0.40 === 21200,
  },
  {
    chapter: 1, topicId: 'CPA1.2', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A coffee chain sells **`$500,000`** of reloadable gift cards during Year 1. Historical data proves **`10%` (`$50,000`)** will never be redeemed (**breakage**, not subject to state escheatment). During Year 1, customers redeem **`$360,000`** (`80%` of the `$450,000` expected to be redeemed!). How much **total gift-card + breakage revenue** is recognized in Year 1?',
    answer: '**`$400,000`** total Year 1 revenue (`$360,000 redeemed + [$360k / $450k = 80%] × $50,000 breakage = $40,000`).',
    distractors: [
      '`$410,000` (`recognizing 100% of $50,000 breakage on Day 1`).',
      '`$360,000` (`deferring 100% of breakage forever`).',
      '`$500,000` (`recognizing gift card sales upfront at cash receipt`).',
    ],
    rationale: 'Under ASC 606 **Proportional Breakage**, expected unredeemed breakage (`$50,000`, when non-escheatable) is recognized **in proportion to the pattern of rights exercised by customers**: customers redeemed `$360,000` out of `$450,000` expected redemptions (**`80%`**), releasing `80% × $50,000 = $40,000` breakage + `$360,000` redemptions = **`$400,000`** (`leaving $100,000 Contract Liability`)!',
    wrongReasons: [
      'breakage is earned proportionally alongside redemptions (`80% = $40k`), never 100% upfront.',
      'when breakage is probable of no significant reversal and non-escheatable, proportional recognition is required rather than permanent deferral.',
      'unredeemed gift cards are a **Contract Liability** (`Deferred Revenue`), never Day-1 revenue.',
    ],
    verify: () => 360000 + (360000 / 450000) * 50000 === 400000,
  },
  {
    chapter: 1, topicId: 'CPA1.2', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Under ASC 340-40 (*Contract Costs*), how does a SaaS company treat **`$18,000` of incremental sales commissions** paid ONLY because a new 3-year enterprise subscription contract was signed, versus **`$12,000` of external legal fees** incurred bidding on the contract (incurred whether won or lost)?',
    answer: 'Capitalize the **`$18,000` incremental sales commission** (amortized over 3 years/benefit period); **expense the `$12,000` legal bid fees** immediately as incurred.',
    distractors: [
      'Capitalize all `$30,000` and amortize over ten years.',
      'Expense the `$18,000` 3-year commission immediately and capitalize `$12,000` legal fees.',
      'Record `$18,000` as a reduction of Common Stock APIC.',
    ],
    rationale: 'ASC 340-40 capitalizes **Incremental Costs of Obtaining a Contract**—costs that would *not* have been incurred if the contract had not been won (`sales commissions = $18,000`; practical expedient allows expensing if amortization period `<= 1 year`, here `3 years > 1 yr` -> capitalize!). Legal/travel proposal costs incurred win-or-lose (`$12,000`) are **expensed immediately**.',
    wrongReasons: [
      'non-incremental bid/proposal legal fees (`$12,000`) would have been incurred even if the deal fell through -> expense.',
      'this reverses incremental commissions (`capitalize >1 yr`) and sunk legal fees (`expense`).',
      'customer contract acquisition costs never reduce stockholders\' equity APIC (unlike stock issuance costs!).',
    ],
  },
  {
    chapter: 1, topicId: 'CPA1.2', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A customer signs a **Bill-and-Hold** agreement in December asking Manufacturer to store completed custom turbines in Manufacturer\'s warehouse until the customer\'s concrete pad dries in February. Which **four additional ASC 606 Bill-and-Hold criteria** MUST all hold for Manufacturer to recognize revenue in December?',
    answer: '(1) Substantive customer reason, (2) turbines separately identified as customer\'s, (3) completely ready for physical transfer now, and (4) Manufacturer **cannot use or redirect** them to another buyer.',
    distractors: [
      'Manufacturer need only print a December invoice while keeping the turbines unfinished in general fungible stock.',
      'Bill-and-Hold revenue is strictly illegal under all circumstances until common-carrier shipping.',
      'Only verbal phone intent is needed even if Manufacturer can sell the turbines to other buyers.',
    ],
    rationale: 'Without physical delivery, ASC 606-10-55-83 permits **Bill-and-Hold** control transfer **ONLY** when all 4 strict gates pass: substantive reason (customer requested), physical segregation/identification, complete readiness for shipment, and **zero ability for the seller to use the product or direct it to another customer**.',
    wrongReasons: [
      'unfinished or fungible inventory violates SEC/ASC 606 Bill-and-Hold rules (a classic SEC accounting fraud enforcement area!).',
      'legitimate customer-requested Bill-and-Hold arrangements meeting all 4 criteria *do* transfer control.',
      'if the seller can redirect units to other customers, control has not transferred.',
    ],
  },
  {
    chapter: 1, topicId: 'CPA1.2', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Distinguish **Functional Intellectual Property (`Right to Use` — e.g., software, film, music)** from **Symbolic Intellectual Property (`Right to Access` — e.g., sports team logo, brand trademark, franchise name)** for ASC 606 license timing.',
    answer: '**Functional IP** (`standalone utility`) is recognized **at a point in time** (when license period starts & copy delivered); **Symbolic IP** (`ongoing brand maintenance`) is recognized **over time** across the license term.',
    distractors: [
      'Functional IP is recognized over 40 years; Symbolic IP is recognized 100% on Day 1.',
      'Both Functional and Symbolic IP are recognized exclusively when license renewals expire.',
      'Symbolic IP creates no revenue and is credited directly to Goodwill.',
    ],
    rationale: '**Functional IP** has significant standalone functionality as it exists at grant (`software code, drug formula, completed movie` -> **Point in Time**), whereas **Symbolic IP** derives utility from the licensor\'s ongoing activities supporting brand value (`sports team logo, character brand` -> **Over Time**).',
    wrongReasons: [
      'this reverses Functional (`point in time`) and Symbolic (`over time`).',
      'waiting until expiration violates accrual matching across both IP categories.',
      'brand/franchise licensing royalties are core operating revenue, not Goodwill.',
    ],
  },
  {
    chapter: 1, topicId: 'CPA1.2', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In Year 2 of a 3-year SaaS contract, the customer signs a **Contract Modification** adding `50` new user seats at the vendor\'s **current standalone selling price (`SSP`)** for those distinct extra seats. How does ASC 606 account for this modification?',
    answer: 'Treat the modification as a **separate new contract** prospectively (`zero` adjustment to historical revenue on the original seats).',
    distractors: [
      'Restate Year 1 audited financial statements retroactively.',
      'Record a cumulative catch-up adjustment on Day 1 of Year 2.',
      'Defer 100% of old and new seats until Year 3 ends.',
    ],
    rationale: 'Under ASC 606-10-25-12, a contract modification is accounted for as a **separate contract** whenever it adds **distinct** goods/services AND the price increases by an amount reflecting their **Standalone Selling Price (`SSP`)** (if distinct *not* at SSP -> prospective termination + replacement; if *not* distinct -> cumulative catch-up!).',
    wrongReasons: [
      'contract modifications never trigger prior-period financial-statement restatements.',
      'cumulative catch-up applies only when remaining goods/services are *not* distinct (e.g., single construction project change order).',
      'satisfied SaaS months remain earned.',
    ],
  },
  {
    chapter: 1, topicId: 'CPA1.2', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'HealthClub charges new members a **`$120` nonrefundable upfront initiation fee** (performing only administrative signup—no distinct good/service transferred!) plus `$50/month` on a 1-year contract where average members renew for a total expected relationship of `2 years` (`no material renewal option`, `1-year` stated contract). Over what period is the `$120` initiation fee recognized?',
    answer: 'Defer `$120` as a Contract Liability and recognize **`$10/month` over the 12-month contract** (`+$50/mo = $60/mo`).',
    distractors: [
      'Recognize the full `$120` on Day 1 because it is nonrefundable.',
      'Credit `$120` directly to Additional Paid-In Capital.',
      'Recognize `$120` only if the member cancels membership.',
    ],
    rationale: 'Under ASC 606, **nonrefundable upfront fees** that transfer no distinct Day-1 good/service (`administrative setup`) represent an advance payment for future membership services and are recognized **over the contract service period** (`$120 / 12 = $10/month`, or longer if tied to a material renewal right).',
    wrongReasons: [
      'nonrefundability alone NEVER justifies Day-1 revenue when zero performance obligation has been satisfied!',
      'customer initiation fees are operating revenue, not equity contributions.',
      'revenue is earned ratably as monthly gym access is provided.',
    ],
    verify: () => 120 / 12 + 50 === 60,
  },

  // ================= CPA1.3 (15 items) =================
  {
    chapter: 1, topicId: 'CPA1.3', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'TechParts has:\n- Jan 1 Beg Inv: `100 units @ $10 = $1,000`\n- Mar 10 Purchase: `200 units @ $12 = $2,400`\n- Sep 20 Purchase: `100 units @ $15 = $1,500` (`Total = 400 units, $4,900`)\nDuring the year, `250 units` were sold (`150 units` in ending inventory). Compute **Ending Inventory** under **FIFO** versus **Periodic LIFO**!',
    answer: 'FIFO Ending Inventory = **`$2,100`**; Periodic LIFO Ending Inventory = **`$1,600`**.',
    distractors: [
      'FIFO Ending Inventory = `$1,600`; Periodic LIFO Ending Inventory = `$2,100`.',
      'FIFO Ending Inventory = `$2,800`; Periodic LIFO Ending Inventory = `$3,300` (COGS values!).',
      'Both FIFO and Periodic LIFO equal `$1,837.50` (`Weighted Average`).',
    ],
    rationale: '`150` ending units: under **FIFO** (`newest remain`!): `100 @ $15 ($1,500) + 50 @ $12 ($600)` = **`$2,100`** (`COGS = $2,800`); under **Periodic LIFO** (`oldest remain`!): `100 @ $10 ($1,000) + 50 @ $12 ($600)` = **`$1,600`** (`COGS = $3,300`)!',
    wrongReasons: [
      'this swaps FIFO (`newest layers in ending inv = $2,100`) and LIFO (`oldest layers in ending inv = $1,600`).',
      '`$2,800` and `$3,300` are **Cost of Goods Sold (`250 units`)**, not Ending Inventory (`150 units`)!',
      '`$1,837.50` (`150 × [$4,900/400 = $12.25]`) is Periodic Weighted-Average ending inventory.',
    ],
    verify: () => (100 * 15 + 50 * 12 === 2100) && (100 * 10 + 50 * 12 === 1600),
  },
  {
    chapter: 1, topicId: 'CPA1.3', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Item Z (`accounted for under FIFO`) has Historical Cost = **`$64`**, Current Replacement Cost = `$56`, Estimated Selling Price = `$70`, Estimated Costs to Complete & Dispose = `$11`, and Normal Profit Margin = `$8`. At what unit value is Item Z reported on the balance sheet under U.S. GAAP?',
    answer: '**`$59`** per unit (`Lower of Cost [$64] or Net Realizable Value [$70 - $11 = $59]`).',
    distractors: [
      '`$56` per unit (using LIFO/Retail Replacement Cost `"Market"`).',
      '`$51` per unit (subtracting the `$8` normal profit floor).',
      '`$64` per unit (because `$70` selling price exceeds `$64` cost).',
    ],
    rationale: 'Under **ASU 2015-11 (`ASC 330`)**, **FIFO and Weighted-Average** inventories use **Lower of Cost or Net Realizable Value (`LCNRV`)**—ignoring Replacement Cost and Normal Profit! `NRV = $70 selling price - $11 disposal cost = $59`; `min($64 Cost, $59 NRV)` = **`$59`** (`$5` write-down). (`Lower of Cost or Market` `$56` applies **only** to LIFO & Retail!).',
    wrongReasons: [
      '`$56` applies the three-way Lower of Cost or Market rule, which U.S. GAAP retains **only** for LIFO and Retail inventory—not FIFO!',
      '`$51` (`NRV - Normal Profit`) is the LCM floor used only for LIFO/Retail when Replacement Cost falls below `$51`.',
      'raw selling price (`$70`) must be reduced by `$11` completion/disposal costs (`NRV = $59 < $64`).',
    ],
    verify: () => Math.min(64, 70 - 11) === 59,
  },
  {
    chapter: 1, topicId: 'CPA1.3', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Now suppose Item Q is accounted for under **LIFO** (`Lower of Cost or Market`): Cost = **`$64`**, Replacement Cost = **`$50`**, Estimated Selling Price = `$70`, Disposal Cost = `$11` (`NRV Ceiling = $59`), and Normal Profit = `$6` (`NRV - Profit Floor = $53`). What unit value is reported for Item Q under **LIFO LCM**?',
    answer: '**`$53`** per unit (`Market = middle of [$50 RC, $59 Ceiling, $53 Floor] = $53 < $64 Cost`).',
    distractors: [
      '`$50` per unit (using unfloored Replacement Cost below the `$53` floor).',
      '`$59` per unit (using the NRV ceiling as Market).',
      '`$64` per unit (leaving Historical Cost unadjusted).',
    ],
    rationale: 'For **LIFO** inventory, **Market** is the **middle value** of `[Replacement Cost = $50, NRV Ceiling = $59, Floor (NRV - Profit) = $53]`: sorting `[$50, $53, $59]` picks **`$53`** as Market (`floored at $53`), and `min($64 Cost, $53 Market)` = **`$53`**!',
    wrongReasons: [
      'Replacement Cost (`$50`) cannot drop designated Market below the `$53` (`NRV - Normal Profit`) floor!',
      '`$59` is the NRV ceiling (`used only if Replacement Cost exceeds $59`).',
      '`$64` Cost exceeds `$53` designated Market, requiring an `$11/unit` write-down.',
    ],
    verify: () => {
      const mkt = [50, 59, 59 - 6].sort((a, b) => a - b)[1];
      return Math.min(64, mkt) === 53;
    },
  },
  {
    chapter: 1, topicId: 'CPA1.3', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'On January 1 Year 1, Orion Corp. buys robotic assembly equipment for **`$300,000`** (`estimated salvage value = $40,000`, `5-year useful life`). Compute **Year 1**, **Year 2**, and **Year 4** depreciation under **Double-Declining Balance (`DDB`)** (`check the salvage floor carefully in Year 4!`).',
    answer: 'Year 1 = `$120,000`, Year 2 = `$72,000`, and Year 4 = **`$24,800`** (`stopping at the $40,000 salvage floor!`, Year 5 = `$0`).',
    distractors: [
      'Year 1 = `$104,000`, Year 2 = `$62,400`, and Year 4 = `$22,464` (`subtracting salvage upfront`).',
      'Year 1 = `$120,000`, Year 2 = `$72,000`, and Year 4 = `$25,920` (`piercing below $40k salvage to $38,880!`).',
      'Year 1 = `$52,000`, Year 2 = `$52,000`, and Year 4 = `$52,000` (`Straight-Line`).',
    ],
    rationale: 'DDB rate = `2 / 5 = 40%` (`ignore salvage initially!`): **Yr 1** = `$300k × 40% = $120,000` (`BV = $180k`); **Yr 2** = `$180k × 40% = $72,000` (`BV = $108k`); **Yr 3** = `$108k × 40% = $43,200` (`BV = $64,800`); **Yr 4**: `40% × $64,800 = $25,920` would push BV to `$38,880 < $40,000 salvage`—so **cap Year 4 at `$64,800 - $40,000 = $24,800`** (`Year 5 = $0`)!',
    wrongReasons: [
      'DDB NEVER subtracts `$40,000` salvage from `$300,000` before multiplying by `40%` in Year 1.',
      'recording `$25,920` in Year 4 violates the rule that Carrying Value (`$64,800 - $25,920 = $38,880`) can never drop below `$40,000` Salvage!',
      '`$52,000/yr` is Straight-Line depreciation, not Double-Declining Balance.',
    ],
    verify: () => {
      let bv = 300000;
      const d1 = bv * 0.4; bv -= d1;
      const d2 = bv * 0.4; bv -= d2;
      const d3 = bv * 0.4; bv -= d3;
      const d4 = Math.min(bv * 0.4, bv - 40000); bv -= d4;
      return d1 === 120000 && d2 === 72000 && d3 === 43200 && d4 === 24800 && bv === 40000;
    },
  },
  {
    chapter: 1, topicId: 'CPA1.3', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Using **Sum-of-the-Years\'-Digits (`SYD`)** on a machine costing **`$220,000`** with **`$10,000` salvage value** and a **`6-year` useful life**, what is **Year 2** depreciation expense?',
    answer: '**`$50,000`** Year 2 SYD depreciation (`[5 / 21] × [$220,000 - $10,000]`).',
    distractors: [
      '`$60,000` (`computing Year 1 [6 / 21] instead of Year 2`).',
      '`$52,381` (`forgetting to subtract the $10,000 salvage value`).',
      '`$35,000` (`using Straight-Line 1/6`).',
    ],
    rationale: 'SYD denominator = `N × (N + 1) / 2 = 6 × 7 / 2 = 21`; Depreciable Base = `$220,000 - $10,000 = $210,000`; **Year 2** has `5` years remaining at start of Year 2 -> **`(5 / 21) × $210,000 = $50,000`** (`Year 1 was 6/21 × $210k = $60,000`)!',
    wrongReasons: [
      '`6 / 21 × $210,000 = $60,000` is *Year 1* depreciation, whereas Year 2 uses `5 / 21`.',
      'unlike DDB, SYD **subtracts salvage value** to establish the `$210,000` depreciable base.',
      '`$210,000 / 6 = $35,000` is Straight-Line.',
    ],
    verify: () => (5 / ((6 * 7) / 2)) * (220000 - 10000) === 50000,
  },
  {
    chapter: 1, topicId: 'CPA1.3', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Compare **ASC 360 PP&E Impairment** across two factories:\n- **Plant Alpha**: Carrying Value = `$900,000`, Expected Undiscounted Future Cash Flows = `$940,000`, Fair Value = `$780,000`.\n- **Plant Beta**: Carrying Value = `$900,000`, Expected Undiscounted Future Cash Flows = `$850,000`, Fair Value = `$710,000`.\nWhat impairment loss is recognized on Plant Alpha and Plant Beta?',
    answer: 'Plant Alpha = **`$0`** (`recoverable: $940k >= $900k`); Plant Beta = **`$190,000`** (`$900k - $710k Fair Value`).',
    distractors: [
      'Plant Alpha = `$120,000` (`$900k - $780k`); Plant Beta = `$190,000`.',
      'Plant Alpha = `$0`; Plant Beta = `$50,000` (`$900k - $850k undiscounted cash flows`).',
      'Plant Alpha = `$40,000` gain; Plant Beta = `$190,000` loss.',
    ],
    rationale: 'ASC 360 **Step 1 (Recoverability)** tests `Carrying Value > Undiscounted Cash Flows`: **Plant Alpha** (`$900k <= $940k`) is recoverable -> **stop, `$0` impairment** (even though FV is `$780k`!). **Plant Beta** (`$900k > $850k`) fails Step 1 -> **Step 2** writes Beta down to **Fair Value (`$710,000`)**, recording **`$190,000` impairment loss**!',
    wrongReasons: [
      'jumping to Fair Value on Plant Alpha skips Step 1 undiscounted recoverability (`$940k >= $900k`).',
      'undiscounted cash flows (`$850k`) are ONLY the Step 1 pass/fail trigger—Step 2 always uses **Fair Value (`$710k`)**!',
      'assets are never written *up* above carrying value under U.S. GAAP.',
    ],
    verify: () => (940000 >= 900000 ? 0 : 900000 - 780000) === 0 && (850000 < 900000 ? 900000 - 710000 : 0) === 190000,
  },
  {
    chapter: 1, topicId: 'CPA1.3', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A company purchases an old warehouse site to build its new corporate headquarters: Land + old building price = `$600,000`, title/closing fees = `$15,000`, razing/demolishing the old unusable building = `$35,000`, proceeds from selling salvaged old bricks = `$6,000`, and architect blueprints for the new HQ = `$48,000`. What cost is capitalized to **Land** vs **New Building**?',
    answer: '**Land = `$644,000`** (`$600k + $15k + $35k - $6k`); **New Building = `$48,000`** (`architect fees`).',
    distractors: [
      'Land = `$615,000`; New Building = `$77,000` (putting old-building demolition into New Building).',
      'Land = `$600,000`; Immediate Expense = `$82,000`.',
      'Land = `$650,000` (recording `$6,000` brick salvage as miscellaneous revenue).',
    ],
    rationale: 'All costs required to acquire **Land** and get it ready for its intended site use—including title fees (`+$15k`) and **net demolition of an existing old structure (`+$35k - $6k salvage = +$29k`)**—are capitalized to **non-depreciable Land (`$644,000`)**, whereas excavation/blueprints (`$48,000`) for the new structure belong to **New Building**!',
    wrongReasons: [
      'razing an existing structure on newly bought land makes the *land* usable (`Land`, not `New Building`).',
      'acquisition closing and site-clearing costs are capitalizable, not period expenses.',
      'proceeds from salvaged demolition materials (`$6,000`) offset Land cost directly rather than creating revenue.',
    ],
    verify: () => 600000 + 15000 + 35000 - 6000 === 644000,
  },
  {
    chapter: 1, topicId: 'CPA1.3', practiceId: S1, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Apex constructs a qualifying self-built manufacturing plant over 12 months (`Weighted-Average Accumulated Expenditures = $2,500,000`). Apex holds a **`$1,500,000` specific construction loan at `8%`** AND two general corporate bonds: `$2,000,000 @ 6%` and `$3,000,000 @ 7%` (`total actual interest incurred = $120k + $120k + $210k = $450,000`). Compute **Capitalized Interest (`ASC 835-20`)**!',
    answer: '**`$186,000`** Capitalized Interest (`$1.5M × 8% [$120k] + remaining $1.0M × 6.6% weighted general rate [$66k] <= $450k actual`).',
    distractors: [
      '`$450,000` (capitalizing 100% of corporate interest regardless of expenditures).',
      '`$200,000` (`applying the 8% construction loan rate to all $2.5M WAAE`).',
      '`$120,000` (`ignoring general debt once specific construction debt is exhausted`).',
    ],
    rationale: 'Weighted-average general rate = `($120,000 + $210,000) / ($2,000,000 + $3,000,000) = $330,000 / $5,000,000 = 6.6%`! **Avoidable Interest** on `$2.5M` WAAE uses the specific loan first (`$1,500,000 × 8% = $120,000`) plus excess `$1,000,000 × 6.6% = $66,000` = **`$186,000`** (`lesser of $186k avoidable or $450k actual = $186,000`)!',
    wrongReasons: [
      'capitalized interest is capped at `min(Avoidable Interest, Actual Interest)`.',
      'only `$1.5M` of specific debt exists at `8%`; the excess `$1.0M` WAAE uses the `6.6%` weighted general rate.',
      'excess WAAE above specific construction borrowings taps general corporate debt.',
    ],
    verify: () => {
      const genRate = (2000000 * 0.06 + 3000000 * 0.07) / 5000000;
      const avoid = 1500000 * 0.08 + (2500000 - 1500000) * genRate;
      return Math.abs(genRate - 0.066) < 1e-9 && Math.round(avoid) === 186000;
    },
  },
  {
    chapter: 1, topicId: 'CPA1.3', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Goods shipped **FOB Shipping Point** on December 29 arrive at Buyer\'s dock on January 3, while separate goods shipped **FOB Destination** by Seller on December 28 arrive at Buyer\'s dock on January 2. Whose December 31 inventory includes each shipment in transit?',
    answer: 'FOB Shipping Point belongs to **Buyer** on Dec 31; FOB Destination belongs to **Seller** on Dec 31.',
    distractors: [
      'FOB Shipping Point belongs to Seller; FOB Destination belongs to Buyer.',
      'Both shipments belong to the common-carrier trucking line on Dec 31.',
      'Both shipments are excluded from both Seller and Buyer until January.',
    ],
    rationale: '**FOB Shipping Point** transfers legal title and control to the **Buyer** the moment goods leave the seller\'s loading dock (`Dec 29 -> Buyer\'s Dec 31 inventory`); **FOB Destination** retains title/control with the **Seller** until goods reach Buyer\'s destination (`Jan 2 -> stays in Seller\'s Dec 31 inventory`).',
    wrongReasons: [
      'this reverses FOB Shipping Point (`transfers at origin`) and FOB Destination (`transfers at arrival`).',
      'common carriers transport freight as bailees without taking inventory ownership.',
      'goods in transit always belong to either Seller or Buyer at year-end.',
    ],
  },
  {
    chapter: 1, topicId: 'CPA1.3', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'An oil producer installs an offshore platform on January 1 (`cost = $4,000,000`, `10-year` life) with a legally binding environmental decommissioning obligation estimated at `$1,000,000` in 10 years (`Present Value @ 6% credit-adjusted risk-free rate = $558,400`). How is this **Asset Retirement Obligation (`ARO`, `ASC 410-20`)** recorded on Day 1 and in Year 1?',
    answer: 'Day 1: increase Platform Asset AND ARO Liability by **`$558,400`**; Year 1: depreciate `$4,558,400 / 10 = $455,840` + record **`$33,504` Accretion Expense** (`$558,400 × 6%`).',
    distractors: [
      'Day 1: accrue `$0` and expense `$1,000,000` all in Year 10.',
      'Day 1: expense `$558,400` immediately; Year 1: `$0` accretion.',
      'Day 1: capitalize undiscounted `$1,000,000` into Platform Asset.',
    ],
    rationale: 'Under **ASC 410-20**, an ARO is capitalized at **Present Value (`$558,400`)** into the host asset\'s carrying cost (`Dr Asset / Cr ARO Liability`), depreciated over the asset\'s `10-year` life (`$455,840/yr`), while the ARO liability grows toward `$1,000,000` via annual **Accretion Expense (`ARO × credit-adjusted risk-free rate = $33,504` in Yr 1)**!',
    wrongReasons: [
      'waiting until Year 10 violates legal obligation recognition and matching.',
      'ARO present value is capitalized into the long-lived asset (`not expensed on Day 1`).',
      'initial ARO measurement uses discounted Present Value (`$558,400`), not undiscounted future dollars.',
    ],
    verify: () => Math.round(558400 * 0.06) === 33504 && (4000000 + 558400) / 10 === 455840,
  },
  {
    chapter: 1, topicId: 'CPA1.3', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Two companies swap delivery vans (`Book Value = $28,000`, `Fair Value = $36,000`) plus `$4,000` cash paid (`receiving a new van worth $40,000`) in a nonmonetary exchange that **LACKS commercial substance** (`ASC 845`). How much gain is recognized by the payer of `$4,000` boot, and what is the new van\'s basis?',
    answer: '**`$0` gain recognized** (`boot was PAID, not received, on a swap lacking commercial substance`); New Van Basis = **`$32,000`** (`$28,000 BV + $4,000 cash paid`).',
    distractors: [
      '`$8,000` full gain recognized and `$40,000` Fair Value basis (`commercial-substance rule`).',
      '`$800` partial gain recognized (`10%` boot received rule applied to payer).',
      '`$4,000` loss recognized and `$28,000` basis.',
    ],
    rationale: 'Under **ASC 845**, if a nonmonetary exchange **has commercial substance**, recognize full `FV - BV` gain (`$8k`); if it **lacks commercial substance** (`note: ALL realized LOSSES are always recognized 100%!`), the party **paying** boot recognizes **`$0` gain** and records `Old BV ($28k) + Cash Paid ($4k) = $32,000` (`only a party RECEIVING <25% boot recognizes proportional gain!`).',
    wrongReasons: [
      '`$8,000` full gain applies ONLY when the exchange possesses commercial substance (or boot >= 25%).',
      'proportional boot gain applies strictly to the *recipient* of cash boot (`<25%`), never the *payer*!',
      'fair value (`$36k`) exceeds book value (`$28k`), so there is an `$8k` deferred gain, not a loss.',
    ],
    verify: () => 28000 + 4000 === 32000,
  },
  {
    chapter: 1, topicId: 'CPA1.3', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A warehouse fire destroys uninsured inventory on May 14. Year-to-date Net Sales = **`$600,000`**, Jan 1 Beginning Inventory = `$110,000`, YTD Net Purchases = `$390,000`, and historical **Gross Profit Margin on Sales = `35%`** (`NOT markup on cost!`). Using the **Gross Profit Method**, estimate the cost of inventory destroyed in the fire!',
    answer: '**`$110,000`** estimated fire loss (`$500,000 Goods Available - [65% × $600,000 = $390,000 COGS]`).',
    distractors: [
      '`$290,000` (`subtracting 35% × $600k = $210k as COGS instead of Gross Profit!`).',
      '`$55,556` (`treating 35% as markup on cost [1.35] instead of margin on sales`).',
      '`$390,000` (`reporting estimated COGS instead of Ending Inventory`).',
    ],
    rationale: 'Goods Available for Sale = `$110,000 + $390,000 = $500,000`. With a **`35%` Gross Profit Margin on Sales**, Cost Ratio = `1 - 0.35 = 65%` -> Estimated COGS = `65% × $600,000 = $390,000` -> Estimated Ending Inventory destroyed = **`$500,000 - $390,000 = $110,000`**!',
    wrongReasons: [
      '`35% × $600k = $210,000` is *Gross Profit*, whereas *COGS* is `65% × $600k = $390,000`!',
      '`$600k / 1.35 = $444,444` applies when given *markup on cost*, whereas prompt stated *margin on sales*.',
      '`$390,000` is the inventory already sold to customers (`COGS`), not the remaining inventory burned.',
    ],
    verify: () => (110000 + 390000) - 600000 * (1 - 0.35) === 110000,
  },
  {
    chapter: 1, topicId: 'CPA1.3', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Classify post-acquisition PP&E outlays between **Capitalize (add to Asset / reduce Accum Depr)** versus **Expense immediately as Repairs & Maintenance**: (1) routine engine oil & filter change (`$1,200`), (2) replacing a factory roof extending building life by 8 years (`$95,000`), and (3) adding a robotic laser arm increasing daily output by 30% (`$60,000`).',
    answer: 'Expense `(1)` (`$1,200` ordinary maintenance); **Capitalize `(2)` (`$95,000`) and `(3)` (`$60,000`)** because they extend useful life or increase capacity/efficiency.',
    distractors: [
      'Expense all three items (`$156,200`) immediately upon cash payment.',
      'Capitalize `(1)` (`$1,200`) and expense `(2)` and `(3)`.',
      'Record `(2)` and `(3)` inside Other Comprehensive Income.',
    ],
    rationale: 'Ordinary repairs maintaining existing operating condition (`$1,200` oil change) are **expensed immediately**, whereas major additions, betterments, or extraordinary replacements that **increase useful life, quantity, or quality/efficiency (`$95k + $60k`)** are **capitalized**.',
    wrongReasons: [
      'expensing major multi-year structural/capacity additions understates assets and current-year income.',
      'routine oil changes provide no future multi-year benefit beyond normal upkeep.',
      'PP&E capitalizations never flow through OCI.',
    ],
  },
  {
    chapter: 1, topicId: 'CPA1.3', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A granite quarry is purchased for **`$2,600,000`**, incurs **`$300,000`** of mine shaft development costs, and has an estimated **`$200,000`** residual land value after extracting **`900,000` estimated tons** of granite. In Year 1, `150,000` tons are extracted and **`120,000` tons are sold** (`30,000` tons remain in stone stockpile inventory). Compute Year 1 **Total Depletion** and **Depletion Included in Year 1 COGS**!',
    answer: 'Total Depletion = `$450,000` (`$3.00/ton × 150k extracted`); **COGS Depletion = `$360,000`** (`$3.00/ton × 120k sold`; `$90,000` stays in Inventory!).',
    distractors: [
      'COGS Depletion = `$450,000` (expensing all extracted tons regardless of unsold inventory).',
      'COGS Depletion = `$386,667` (forgetting to subtract `$200,000` residual value).',
      'COGS Depletion = `$320,000` (forgetting to capitalize `$300,000` shaft development).',
    ],
    rationale: 'Depletion Base = `$2,600,000 cost + $300,000 development - $200,000 residual = $2,700,000` / `900,000 tons` = **`$3.00/ton`**! Extracting `150,000` tons transfers `$450,000` into Extracted Ore Inventory, and selling **`120,000` tons** recognizes **`120,000 × $3.00 = $360,000` in COGS** (`30,000 × $3.00 = $90,000` remains on the balance sheet in Inventory)!',
    wrongReasons: [
      'depletion is a *product cost* attached to extracted units—unsold tons (`30,000`) stay in Ending Inventory (`$90k`), not COGS!',
      'residual land value (`$200k`) reduces the depletable base.',
      'mine development costs (`$300k`) are capitalized into the depletable natural-resource base.',
    ],
    verify: () => {
      const rate = (2600000 + 300000 - 200000) / 900000;
      return rate === 3 && rate * 150000 === 450000 && rate * 120000 === 360000;
    },
  },
  {
    chapter: 1, topicId: 'CPA1.3', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Under **Dollar-Value LIFO**, Base-Year (Jan 1 Yr 1) Inventory is `$200,000` (`index = 1.00`). At Dec 31 Year 1, Ending Inventory at current Year-1 prices is **`$264,000`** and the Year-1 price index is **`1.10`**. What is the **Dollar-Value LIFO** balance reported on the December 31 Year 1 balance sheet?',
    answer: '**`$244,000`** (`$200,000 base layer + [$40,000 base-year increment × 1.10]`).',
    distractors: [
      '`$240,000` (`reporting deflated base-year dollars without multiplying the new layer by 1.10`).',
      '`$264,000` (`applying 1.10 to the entire inventory instead of just the incremental layer`).',
      '`$220,000` (`inflating only the $200k base layer by 1.10`).',
    ],
    rationale: 'Deflate Year-1 inventory to Base-Year dollars: `$264,000 / 1.10 = $240,000` (`+$40,000` real physical layer added above `$200,000` base!). Re-inflate **only the new incremental layer** by `1.10`: `$200,000 × 1.00 + ($40,000 × 1.10 = $44,000)` = **`$244,000`**!',
    wrongReasons: [
      '`$240,000` leaves the `$40,000` Year-1 physical layer in Year-0 dollars instead of multiplying by `1.10`.',
      '`$264,000` is current-cost FIFO/replacement value rather than Dollar-Value LIFO.',
      'the original `$200,000` base layer stays locked at its `1.00` base-year index forever unless liquidated.',
    ],
    verify: () => Math.round(200000 + (264000 / 1.10 - 200000) * 1.10) === 244000,
  },

  // ================= CPA1.4 (15 items) =================
  {
    chapter: 1, topicId: 'CPA1.4', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'On January 1 Year 1, Crest Corp. issues **`$2,000,000`** of `6%` semiannual bonds (`paying $60,000 on June 30 & Dec 31`) for **`$1,836,000`** to yield an **`8%` annual market rate** (`4%` semiannually). Compute **total Year 1 Interest Expense** (`Period 1 + Period 2`) and **December 31 Year 1 Carrying Value**!',
    answer: 'Year 1 Interest Expense = **`$147,418`** (`$73,440 + $73,978`); Dec 31 Carrying Value = **`$1,863,418`**.',
    distractors: [
      'Year 1 Interest Expense = `$146,880` (`doubling Period 1 $73,440 without compounding CV!`); CV = `$1,862,880`.',
      'Year 1 Interest Expense = `$120,000` (`cash coupon only`); CV = `$1,836,000`.',
      'Year 1 Interest Expense = `$160,000` (`Face × 8%`); CV = `$1,876,000`.',
    ],
    rationale: '**Jun 30 (`Period 1`)**: `Exp = $1,836,000 × 4% = $73,440`, `Cash = $60,000`, `Amort = +$13,440` -> **`Jun 30 CV = $1,849,440`**. **Dec 31 (`Period 2`)**: `Exp = $1,849,440 × 4% = $73,977.60 (~$73,978)`, `Cash = $60,000`, `Amort = +$13,977.60` -> **Total Yr 1 Exp = `$147,417.60 (~$147,418)`**, **Dec 31 CV = `$1,863,417.60 (~$1,863,418)`**!',
    wrongReasons: [
      'Period 2 interest must multiply `4%` by the *updated June 30 CV (`$1,849,440`)*, not January 1 `$1,836,000`!',
      '`$120,000` is cash coupon interest paid, ignoring `$27,418` of effective discount amortization.',
      'multiplying `$2,000,000` Face by `8%` violates the Carrying-Value × Market-Yield rule.',
    ],
    verify: () => {
      const i1 = 1836000 * 0.04;
      const cv1 = 1836000 + (i1 - 60000);
      const i2 = cv1 * 0.04;
      const cv2 = cv1 + (i2 - 60000);
      return Math.round(i1 + i2) === 147418 && Math.round(cv2) === 1863418;
    },
  },
  {
    chapter: 1, topicId: 'CPA1.4', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Now test a **Bond Premium**: On January 1, Harbor Inc. issues **`$1,000,000`** of `10%` annual-pay bonds for **`$1,075,816`** to yield **`8%` market interest**. What is Year 1 **Interest Expense**, **Cash Paid**, and **December 31 Year 1 Carrying Value**?',
    answer: 'Interest Expense = **`$86,065`**, Cash Paid = `$100,000`, and Dec 31 Carrying Value = **`$1,061,881`**.',
    distractors: [
      'Interest Expense = `$86,065`, Cash Paid = `$100,000`, and Dec 31 Carrying Value = `$1,089,751` (`adding premium amort!`).',
      'Interest Expense = `$107,582` (`CV × 10% stated`), Cash Paid = `$80,000`.',
      'Interest Expense = `$100,000`, Cash Paid = `$100,000`, and CV = `$1,075,816`.',
    ],
    rationale: '`Interest Expense = $1,075,816 × 8% market = $86,065.28 (~$86,065)`; `Cash Paid = $1,000,000 × 10% stated = $100,000`; **Premium Amortized = `$100,000 - $86,065 = $13,935`**, which **reduces** Carrying Value downward toward `$1,000,000` Face: `$1,075,816 - $13,935 = $1,061,881`!',
    wrongReasons: [
      'amortizing a *premium* pulls Carrying Value **down** toward `$1,000,000` Face, never upward!',
      'this multiplies Carrying Value by the 10% stated rate and Face by the 8% market rate (`backwards!`).',
      'ignoring `$13,935` of premium amortization overstates both interest expense and ending liability.',
    ],
    verify: () => {
      const exp = Math.round(1075816 * 0.08);
      return exp === 86065 && 1075816 - (100000 - exp) === 1061881;
    },
  },
  {
    chapter: 1, topicId: 'CPA1.4', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Delta Corp. retires **`$800,000` face value** of bonds early at a call price of **`102`** (`plus accrued interest already paid separately`). Immediately prior to retirement, unamortized bond discount is **`$22,000`** and unamortized bond issuance costs are **`$6,000`**. What pre-tax **Gain or Loss on Extinguishment of Debt** does Delta recognize?',
    answer: '**`$44,000` Loss on Extinguishment** (`$816,000 reacquisition price vs $772,000 net carrying value`).',
    distractors: [
      '`$38,000` Loss on Extinguishment (`ignoring the $6,000 unamortized issuance costs`).',
      '`$6,000` Gain on Extinguishment (`adding $22k discount + $6k costs to Face instead of subtracting!`).',
      '`$16,000` Loss on Extinguishment (`comparing $816k only against $800k Face`).',
    ],
    rationale: 'Under U.S. GAAP (`ASU 2015-03 / ASC 835-30`), both unamortized discount (`-$22,000`) AND unamortized debt issuance costs (`-$6,000`) reduce **Net Carrying Value** = `$800,000 - $22,000 - $6,000 = $772,000`. Paying `102% × $800,000 = $816,000` to extinguish a `$772,000` liability produces a **`$44,000` Loss on Extinguishment** in Continuing Operations!',
    wrongReasons: [
      'unamortized bond issuance costs are written off as part of net carrying value upon early retirement.',
      'discounts and issuance costs *reduce* carrying value (`$772k`), never increase it (`$828k`).',
      'ignoring both unamortized discount and issuance costs misstates net carrying value by `$28,000`.',
    ],
    verify: () => (800000 * 1.02) - (800000 - 22000 - 6000) === 44000,
  },
  {
    chapter: 1, topicId: 'CPA1.4', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'How are `$35,000` of legal, underwriting, and printing **Bond Issuance Costs** presented on the balance sheet at issuance under U.S. GAAP (`ASC 835-30`)?',
    answer: 'As a **direct deduction (contra-liability) from the carrying amount of Bonds Payable**, amortized into Interest Expense.',
    distractors: [
      'As a noncurrent Deferred Charge Intangible Asset on the left side of the balance sheet.',
      'As a reduction of Additional Paid-In Capital in Stockholders\' Equity.',
      'As an Other Comprehensive Income adjustment.',
    ],
    rationale: 'Under `ASC 835-30`, debt issuance costs are presented on the balance sheet as a **direct deduction from the related debt liability** (just like a bond discount!), reducing initial net carrying value and increasing the effective interest rate (`note: stock issuance costs reduce APIC; debt issuance costs reduce Debt Carrying Value`).',
    wrongReasons: [
      'ASU 2015-03 eliminated presenting term-debt issuance costs as a deferred-charge asset (except revolving credit lines).',
      'reducing APIC applies strictly to *equity stock* issuance costs, never *debt* issuance costs.',
      'debt issuance costs never enter OCI.',
    ],
  },
  {
    chapter: 1, topicId: 'CPA1.4', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A **`$1,000,000`**, `9%` bond dated January 1 (interest payable Jan 1 & July 1) is actually **issued between interest dates on May 1** (`4 months after Jan 1`) at par (`100`) **plus accrued interest**. How much total cash does the issuer collect on May 1, and what is the issuer\'s **net Year 1 Interest Expense** after paying the full `$45,000` July 1 coupon and accruing Dec 31?',
    answer: 'Collects **`$1,030,000`** cash on May 1 (`$1M + 4 mos accrued`); Year 1 net Interest Expense = **`$60,000`** (`8 months`: May 1 – Dec 31!).',
    distractors: [
      'Collects `$1,000,000` cash on May 1; Year 1 net Interest Expense = `$90,000` (`12 months`).',
      'Collects `$1,045,000` cash on May 1; Year 1 net Interest Expense = `$45,000`.',
      'Collects `$1,030,000` cash on May 1; Year 1 net Interest Expense = `$90,000`.',
    ],
    rationale: 'Buyers on May 1 pay upfront for the `4 months` (`Jan–Apr`) they didn\'t hold the bond: `$1,000,000 × 9% × (4/12) = $30,000` (`Credit Interest Payable / Expense -> total cash = $1,030,000`). On July 1, paying `$45,000` leaves net `$15,000` (`2 mos May–Jun`) + Dec 31 accrual `$45,000` (`6 mos Jul–Dec`) = **`$60,000`** (`exact 8 months outstanding: $1M × 9% × 8/12 = $60,000`)!',
    wrongReasons: [
      'bondholders always pay accrued interest for Jan 1–May 1 upfront so everyone receives an identical `$45,000` check on July 1.',
      '`4/12` of `$90,000` is `$30,000` (`not $45,000`, which is 6 months).',
      'the issuer only borrowed money for **8 months (`May–Dec`)**, so net Year 1 interest expense is `$60,000`, not `$90,000`!',
    ],
    verify: () => 1000000 * 0.09 * (4 / 12) === 30000 && 1000000 * 0.09 * (8 / 12) === 60000,
  },
  {
    chapter: 1, topicId: 'CPA1.4', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Under **ASU 2020-06 (`ASC 470-20`)**, when a corporation issues `$1,000,000` of traditional **Convertible Bonds** at par (`100`, no substantial premium or derivative bifurcation required), how are the proceeds recorded at issuance?',
    answer: 'Record the **entire `$1,000,000` as a single Convertible Bonds Payable liability** (`$0` allocated to APIC at issuance!).',
    distractors: [
      'Split `$850,000` to Bonds Payable and `$150,000` to APIC — Conversion Option (IFRS / legacy cash-conversion rule).',
      'Record `$1,000,000` entirely as Common Stock Equity at issuance.',
      'Record `$500,000` Liability and `$500,000` Gain on Issuance.',
    ],
    rationale: 'Contrast **Convertible Bonds** vs **Bonds with Detachable Warrants**: under `ASU 2020-06`, traditional **Convertible Debt** is accounted for as **100% single Debt Liability (`$0` equity split)** until converted! Conversely, **Bonds with Detachable Stock Warrants** (`two separate tradeable instruments`) **DO** allocate proceeds between Debt and `APIC — Warrants` based on relative Fair Values!',
    wrongReasons: [
      '`ASU 2020-06` eliminated legacy beneficial/cash-conversion equity bifurcation under U.S. GAAP (`whereas IFRS IAS 32 still bifurcates`).',
      'convertible bonds remain legal debt obligations until bondholders elect conversion.',
      'issuing debt at par never creates Day-1 income.',
    ],
  },
  {
    chapter: 1, topicId: 'CPA1.4', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Contrast the question above: Company issues `$1,000,000` of bonds **WITH `10,000` Detachable Stock Purchase Warrants** for combined cash proceeds of **`$1,050,000`**. Immediately post-issuance, the bonds alone trade at Fair Value = **`$960,000`** and the detachable warrants trade at Fair Value = **`$40,000`**. How much is credited to **`APIC — Warrants`** and what is the initial **Bond Carrying Value**?',
    answer: 'Credit **`APIC — Warrants = $42,000`** (`4% × $1,050,000`); Initial Bond Carrying Value = **`$1,008,000`** (`$8,000` Bond Premium).',
    distractors: [
      '`APIC — Warrants = $0` and Bond Carrying Value = `$1,050,000` (treating detachable warrants like convertible debt).',
      '`APIC — Warrants = $50,000` (`plugging excess over $1M par`) and Bond CV = `$1,000,000`.',
      '`APIC — Warrants = $40,000` and Bond CV = `$960,000` (`leaving $50k unbalanced!`).',
    ],
    rationale: 'Because **Detachable Warrants** can be traded separately from the bond, ASC 470-20 allocates total `$1,050,000` proceeds by **relative Fair Value** (`Total FV = $960k + $40k = $1,000,000`): Warrants = `($40k / $1,000k = 4%) × $1,050,000 = $42,000` (`Cr APIC — Warrants`), and Bonds = `96% × $1,050,000 = $1,008,000` (`$1M Face + $8,000 Premium`)!',
    wrongReasons: [
      'detachable warrants are separate equity instruments that *always* allocate APIC.',
      'when both Fair Values are known, GAAP uses proportional relative FV (`4% / 96%`), not incremental plugging to par.',
      'journal debits (`$1,050,000` Cash) must balance credits (`$1,008k + $42k = $1,050,000`).',
    ],
    verify: () => (40 / 1000) * 1050000 === 42000 && (960 / 1000) * 1050000 === 1008000,
  },
  {
    chapter: 1, topicId: 'CPA1.4', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'On January 1 Year 1, Buyer acquires delivery equipment by signing a **3-year `$100,000` zero-coupon (non-interest-bearing) note** due lump-sum Dec 31 Year 3 (`no cash price known`; Buyer\'s incremental market borrowing rate = **`10%`**, `PV of $1 for 3 periods @ 10% = 0.75131`). At what cost is the Equipment recorded on Day 1, and what is Year 1 Interest Expense?',
    answer: 'Equipment Cost = **`$75,131`** (`$24,869 Discount on Notes Payable`); Year 1 Interest Expense = **`$7,513`** (`$75,131 × 10%`).',
    distractors: [
      'Equipment Cost = `$100,000` and Year 1 Interest Expense = `$0` (`zero stated coupon`).',
      'Equipment Cost = `$75,131` and Year 1 Interest Expense = `$8,289` (`straight-line $24,869 / 3`).',
      'Equipment Cost = `$100,000` and Year 1 Interest Expense = `$10,000` (`$100k × 10%`).',
    ],
    rationale: 'Under **ASC 835-30 (*Imputation of Interest*)**, long-term (>1 yr) non-interest-bearing notes exchanged for property must be discounted at the prevailing **imputed market rate (`10%`)**: `Equipment & Initial Note CV = $100,000 × 0.75131 = $75,131` (`Discount = $24,869`), and Year 1 Effective Interest = **`$75,131 × 10% = $7,513`** (`increasing Note CV to $82,644`)!',
    wrongReasons: [
      'recording Equipment at `$100,000` buries `$24,869` of financing interest illegally inside depreciable PP&E!',
      'GAAP requires the Effective-Interest Method (`$75,131 × 10% = $7,513`), not straight-line `$8,289`.',
      'multiplying `$100,000` face by `10%` ignores the `$24,869` discount.',
    ],
    verify: () => Math.round(100000 * (1.10 ** -3)) === 75131 && Math.round(75131 * 0.10) === 7513,
  },
  {
    chapter: 1, topicId: 'CPA1.4', practiceId: S1, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'In a **Troubled Debt Restructuring (`TDR`, `ASC 470-60`)**, Debtor owes Bank `$500,000` (`$460,000` principal + `$40,000` accrued interest). Compare Debtor\'s Gain under two alternatives:\n- **Case 1 (Asset Settlement)**: Debtor transfers land (`Book Value = $290,000`, `Fair Value = $370,000`) in full settlement.\n- **Case 2 (Modification of Terms)**: Bank reduces debt to `$420,000` principal + `4` annual interest payments of `$25,000` (`Total Undiscounted Future Cash Flows = $520,000 > $500,000 CV`!).',
    answer: 'Case 1: **`$80,000` Land Disposal Gain** (`$370k FV - $290k BV`) + **`$130,000` Debt Restructuring Gain** (`$500k CV - $370k FV`); Case 2: **`$0` Gain** (`$520k undiscounted CFs >= $500k CV`; prospective lower effective rate!).',
    distractors: [
      'Case 1: `$210,000` single Debt Gain; Case 2: `$80,000` Gain (`$500k - $420k principal`).',
      'Case 1: `$130,000` Gain only (`no Land gain`); Case 2: `$20,000` Loss (`$520k - $500k`).',
      'Both Case 1 and Case 2 recognize `$0` gain until 4 years pass.',
    ],
    rationale: 'In **Case 1 (Asset Transfer)**, Debtor marks Land to `$370k` FV (`$80k` asset gain) and extinguishes `$500k` debt for `$370k` FV (`$130k` restructuring gain). In **Case 2 (Term Modification)**, Debtor compares **Carrying Value (`$500,000`)** against **Total Undiscounted Future Cash Flows (`$420k + $100k = $520,000`)**: because `$520k >= $500k`, Debtor recognizes **`$0` gain** (`and $20k over 4 yrs is prospective lower effective interest; Gain ONLY if Total Undiscounted CFs < $500k CV!`).',
    wrongReasons: [
      'Case 2 compares `$500k` CV against *total undiscounted cash flows* (`$520k`, principal + interest), NOT `$420k` principal alone!',
      'transferring appreciated land (`$370k FV > $290k BV`) always triggers the `$80k` asset disposal gain alongside the `$130k` debt gain.',
      'asset-settlement TDRs recognize gains immediately upon transfer.',
    ],
    verify: () => (370000 - 290000 === 80000) && (500000 - 370000 === 130000) && (420000 + 4 * 25000 > 500000),
  },
  {
    chapter: 1, topicId: 'CPA1.4', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'When a bond\'s **stated coupon rate (`7%`)** is **LESS** than the **prevailing market yield (`9%`)** at issuance, how do (1) Issue Price vs Face, (2) Periodic Interest Expense vs Cash Coupon, and (3) Carrying Value over time behave?',
    answer: '(1) Issues at a **Discount (`< Face`)**, (2) **Interest Expense > Cash Coupon** every period, and (3) **Carrying Value increases** monotonically to Face at maturity.',
    distractors: [
      '(1) Issues at a **Premium (`> Face`)**, (2) Interest Expense < Cash Coupon, and (3) Carrying Value decreases.',
      '(1) Issues at a Discount, (2) Interest Expense < Cash Coupon, and (3) Carrying Value decreases.',
      '(1) Issues at Par (`= Face`), and Carrying Value stays flat while market yield fluctuates.',
    ],
    rationale: 'Because `7%` coupon pays less cash than `9%` market alternatives, investors bid the bond **below Face (`Discount`)**; amortizing that upfront discount represents extra borrowing cost (**`Interest Expense = Cash Coupon + Discount Amort`**), pulling Carrying Value **upward** to `100%` of Face on maturity day.',
    wrongReasons: [
      'Premium (`> Face`) occurs only when Stated Rate **exceeds** Market Yield (`e.g., 9% stated vs 7% market`).',
      'a discount increases interest expense above cash paid and *raises* carrying value toward Face.',
      'a `7%` bond cannot sell at `100` par in a `9%` market.',
    ],
  },
  {
    chapter: 1, topicId: 'CPA1.4', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'On January 1 Year 1, Borrower signs a **5-year `$200,000` fully amortizing `6%` installment mortgage note** requiring `5` equal annual Dec 31 payments of **`$47,479`** (`each payment blends interest + principal`). What is **December 31 Year 1 Interest Expense**, **Year 1 Principal Reduction**, and **December 31 Year 1 Note Balance**?',
    answer: 'Interest Expense = `$12,000`, Principal Reduction = **`$35,479`**, and Ending Note Balance = **`$164,521`**.',
    distractors: [
      'Interest Expense = `$12,000`, Principal Reduction = `$47,479`, and Ending Balance = `$152,521`.',
      'Interest Expense = `$2,849` (`$47,479 × 6%`), Principal Reduction = `$44,630`.',
      'Interest Expense = `$12,000`, Principal Reduction = `$40,000` (`$200k / 5`), and Balance = `$160,000`.',
    ],
    rationale: 'On an amortizing installment note: `Year 1 Interest = $200,000 Beg Principal × 6% = $12,000`; `Principal Paid = $47,479 Total Payment - $12,000 Interest = $35,479`; **Dec 31 Year 1 Principal Balance = `$200,000 - $35,479 = $164,521`** (`so Year 2 interest drops to $164,521 × 6% = $9,871`)!',
    wrongReasons: [
      'deducting the entire `$47,479` payment from principal forgets that `$12,000` went to Year 1 interest!',
      'interest (`6%`) applies to the unpaid `$200,000` loan balance, not the `$47,479` annual payment.',
      'level total-payment mortgages have *rising* principal reductions each year (`$35,479` Yr 1 -> `$44,791` Yr 5), not flat `$40,000`.',
    ],
    verify: () => {
      const int1 = 200000 * 0.06;
      const prin1 = 47479 - int1;
      return int1 === 12000 && prin1 === 35479 && 200000 - prin1 === 164521;
    },
  },
  {
    chapter: 1, topicId: 'CPA1.4', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A bond covenant requires maintaining a minimum **Times Interest Earned (`Interest Coverage`) Ratio** of `4.0x` and **Debt-to-Equity** `<= 1.5x`. If Year-End **Net Income = `$360,000`**, **Income Tax Expense = `$120,000`**, and **Interest Expense = `$100,000`**, what is the company\'s **Times Interest Earned** ratio—and is it in covenant compliance?',
    answer: '**`5.80x`** (`EBIT = [$360k + $120k + $100k = $580,000] / $100,000`) — **in compliance (`>= 4.0x`)**.',
    distractors: [
      '`3.60x` (`dividing $360k Net Income by $100k Interest`) — falsely triggers covenant default!',
      '`4.80x` (`dividing $480k Pre-Tax EBT by $100k Interest without adding back Interest!`).',
      '`2.40x` (`subtracting Tax and Interest from Net Income`).',
    ],
    rationale: '**Times Interest Earned = `EBIT / Interest Expense`**: starting from `$360,000` Net Income, add back **`$120,000` Taxes** (`EBT = $480k`) AND **`$100,000` Interest Expense** (`because EBIT measures earnings available *before* paying that $100k interest!`) = **`$580,000 / $100,000 = 5.80x >= 4.0x`**!',
    wrongReasons: [
      '`Net Income / Interest` (`3.60x`) deducts both taxes and the interest itself before testing whether earnings cover interest!',
      '`EBT / Interest` (`4.80x`) forgets to add back `$100,000` Interest Expense to reach `EBIT` (`$580k`).',
      'subtracting taxes and interest twice produces a meaningless number.',
    ],
    verify: () => (360000 + 120000 + 100000) / 100000 === 5.8,
  },
  {
    chapter: 1, topicId: 'CPA1.4', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Under the **Book Value Method (`GAAP`)** of converting `$500,000` face value of Convertible Bonds (`unamortized premium = $18,000`, so `Carrying Value = $518,000`) into `10,000` shares of `$10` par common stock when the stock trades at `$62/share` (`$620,000` market value), what **Gain or Loss** is recognized on conversion and what is credited to **APIC**?',
    answer: '**`$0` Gain or Loss**; credit Common Stock `$100,000` (`10k × $10 par`) and **APIC `$418,000`** (`plugging exact $518,000 Carrying Value`).',
    distractors: [
      '`$102,000` Loss on Conversion (`$620k stock FV - $518k bond CV`) and APIC `$520,000`.',
      '`$18,000` Gain on Premium Extinguishment and APIC `$400,000`.',
      '`$102,000` Gain in OCI and APIC `$418,000`.',
    ],
    rationale: 'When convertible bonds convert strictly according to their **original conversion terms** (`no "sweetener" induced conversion`), U.S. GAAP uses the **Book Value Method**: **`$0` gain or loss is recognized** regardless of stock market price (`$62`), transferring the bond\'s exact `$518,000` Carrying Value into Common Stock (`$100,000`) + **APIC (`$418,000`)**! (`Note: if an extra "sweetener" inducement is added, the fair value of the extra sweetener IS expensed!`).',
    wrongReasons: [
      'marking standard conversions to `$620k` stock market value (`Market Value Method`) is non-GAAP when following original terms.',
      'unamortized bond premium (`$18k`) rolls directly into APIC with zero gain.',
      'debt-to-equity conversions never create OCI gains.',
    ],
    verify: () => 500000 + 18000 - 10000 * 10 === 418000,
  },
  {
    chapter: 1, topicId: 'CPA1.4', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Contrast **Serial Bonds** against **Term Bonds** on corporate and municipal debt schedules.',
    answer: '**Serial Bonds** mature in staggered principal installments across a series of future years; **Term Bonds** mature 100% on a single lump-sum maturity date.',
    distractors: [
      'Serial Bonds never pay coupon interest; Term Bonds pay daily floating interest.',
      'Serial Bonds are classified 100% as Stockholders\' Equity; Term Bonds are Current Assets.',
      'Term Bonds cannot be called early even if a call provision is in the indenture.',
    ],
    rationale: '**Term Bonds** have one single maturity date for the entire principal issue (often backed by a sinking fund), whereas **Serial Bonds** schedule pre-set principal tranches to mature year-by-year (with the tranche maturing within 12 months classified as a **Current Liability**, unless paid from a restricted noncurrent sinking fund!).',
    wrongReasons: [
      'both Serial and Term bonds carry standard coupon rates (fixed or variable).',
      'both are debt liabilities of the issuer.',
      'callable Term Bonds are routinely redeemed at the stated call price after any call-protection period.',
    ],
  },
  {
    chapter: 1, topicId: 'CPA1.4', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Investor Co. buys `$400,000` face of 5-year bonds at `$378,000` intending and having the financial ability to hold them until maturity (**Held-to-Maturity — `HTM`, `ASC 320`**). At December 31 Year 1, effective-interest discount amortization raises amortized cost to **`$381,800`**, while rising market interest rates push the bond\'s market Fair Value down to **`$369,000`** (`zero credit loss expected`). At what carrying value does Investor report the **HTM** bond at December 31, and what unrealized holding loss hits Net Income or OCI?',
    answer: 'Report at **`$381,800` Amortized Cost** (`$0` unrealized market-rate loss in Net Income and `$0` in OCI!).',
    distractors: [
      'Report at `$369,000` Fair Value with a `$12,800` unrealized loss in OCI (`AFS rule`).',
      'Report at `$369,000` Fair Value with a `$12,800` unrealized loss in Net Income (`Trading rule`).',
      'Report at `$400,000` Face Value on Day 1.',
    ],
    rationale: '**Held-to-Maturity (`HTM`)** debt securities (`debt ONLY—equity has no maturity date!`) are carried at **Amortized Cost (`$381,800`)** less any `ASC 326 CECL` credit-loss allowance; temporary interest-rate-driven Fair Value fluctuations (`$369k`) are **disclosed in footnotes only**, recognizing **`$0`** in Net Income and **`$0`** in OCI!',
    wrongReasons: [
      'reporting at `$369k` FV through OCI applies to **Available-for-Sale (`AFS`)** debt, not **HTM** debt.',
      'reporting at `$369k` FV through Net Income applies to **Trading** debt (or Fair Value Option), not **HTM**.',
      'HTM bonds amortize from `$378,000` cost toward `$400,000` face via effective interest.',
    ],
  },

  // ================= CPA1.5 (15 items) =================
  {
    chapter: 1, topicId: 'CPA1.5', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Under **ASC 842 (*Leases*)**, list the five **`OWNES`** criteria—any **ONE** of which classifies a lease as a **Finance Lease** (for the lessee) and a **Sales-Type Lease** (for the lessor).',
    answer: '**O**wnership transfers; **W**ritten purchase option reasonably certain of exercise; **N**et PV of payments >= substantially all (`~90%`) of FV; **E**conomic life major part (`~75%+`); **S**pecialized asset with no alternative use.',
    distractors: [
      'Only leases exceeding 20 years or $10,000,000 qualify as Finance Leases.',
      'Operating leases are excluded from the balance sheet if the lease term is 3 to 10 years.',
      'Lessees classify a lease as Finance only when ALL FIVE OWNES criteria hold simultaneously.',
    ],
    rationale: 'Meeting **any single one** (`OR` logic!) of the five **OWNES** tests transfers control of the underlying asset economically, making it a **Finance Lease** (`Interest Expense + ROU Amortization`); failing all five (with term `> 12 months`) makes it an **Operating Lease** (`still on the balance sheet, with single straight-line Lease Expense!`).',
    wrongReasons: [
      'ASC 842 has no 20-year or $10M floor—a 3-year lease of a 3.5-year server (`86% >= 75%` life) is a Finance Lease!',
      'ASC 842 requires capitalizing ROU Assets + Lease Liabilities on the balance sheet for **Operating Leases > 12 months** (only `<= 12m` short-term election stays off-BS).',
      'OWNES is a `1-of-5` trigger, never an `all-5` requirement.',
    ],
  },
  {
    chapter: 1, topicId: 'CPA1.5', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'On January 1 Year 1, Lessee signs a **4-year Finance Lease** (`equipment life = 4 years -> meets OWNES!`) with annual payments of **`$60,000` paid at the BEGINNING of each year (`Jan 1 Yr 1, Yr 2, Yr 3, Yr 4` — Annuity Due!)** discounted at `5%` implicit rate. Calculate the **Day-1 Initial ROU Asset**, **Lease Liability IMMEDIATELY AFTER the Jan 1 Year 1 `$60,000` payment**, **Year 1 Interest Expense**, and **Year 1 ROU Amortization** (`no title transfer -> 4-yr straight-line`)!',
    answer: 'Initial ROU = **`$223,395`**; Post-Jan-1 Liability = **`$163,395`**; Yr 1 Interest = **`$8,170`** (`$163,395 × 5%`); Yr 1 ROU Amort = **`$55,849`** (`$223,395 / 4`).',
    distractors: [
      'Initial ROU = `$212,757` (`using Ordinary Annuity instead of Annuity Due!`); Yr 1 Interest = `$10,638`.',
      'Yr 1 Interest = `$11,170` (`charging 5% interest on the $60,000 paid on Day 1!`).',
      'Single straight-line Lease Expense = `$60,000` (`applying Operating Lease income statement rules`).',
    ],
    rationale: 'Annuity Due PV (`4 payments of $60,000 @ 5%`, first paid today at `t = 0`!): `Initial ROU & Liability = $223,394.88 (~$223,395)`; paying `$60,000` immediately on Jan 1 drops **remaining Lease Liability to `$163,395`** (`$0` time has elapsed on that first `$60k`!). Over Year 1: **Interest = `$163,395 × 5% = $8,170`** AND **Finance ROU Amortization = `$223,395 / 4 = $55,849`** (`Total Yr 1 Exp = $64,019`)!',
    wrongReasons: [
      'payments on January 1 (`beginning of period`) require **Annuity Due**, not Ordinary Annuity (`$212,757`).',
      'you never accrue Year-1 interest on the `$60,000` cash already handed to the lessor on January 1 morning!',
      '`$60,000` single straight-line expense applies to *Operating* leases, whereas Finance leases separate Interest (`$8,170`) + Amortization (`$55,849`).',
    ],
    verify: () => {
      const pvDue = pvAnnuityDue(60000, 0.05, 4);
      const remLiab = pvDue - 60000;
      return Math.round(pvDue) === 223395 && Math.round(remLiab * 0.05) === 8170 && Math.round(pvDue / 4) === 55849;
    },
  },
  {
    chapter: 1, topicId: 'CPA1.5', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Compare **ROU Asset amortization life** on a **Finance Lease** under two different `OWNES` triggers: a 5-year lease of a machine with an **`8-year` useful life** (`$0` salvage) when (Case A) **ownership transfers** (`or written purchase option is reasonably certain`) vs (Case B) **neither** applies (`Finance solely because PV >= 90% FV`).',
    answer: 'Case A (`Title / Purchase Option`): amortize over **`8-year` asset useful life**; Case B (`No Title / Option`): amortize over **`5-year` shorter of lease term or useful life**.',
    distractors: [
      'Case A: `5 years`; Case B: `8 years` (`reversed!`).',
      'Both Case A and Case B amortize over `5 years` regardless of title transfer.',
      'Finance Lease ROU Assets are indefinite-lived and never amortized.',
    ],
    rationale: 'If the lessee will **keep the asset permanently** (`O` ownership transfer or `W` reasonably certain purchase option), amortize the ROU Asset over the **underlying asset\'s full useful life (`8 years`)**! Otherwise, the lessee returns the asset at lease end and amortizes over **`min(Lease Term [5], Useful Life [8]) = 5 years`**.',
    wrongReasons: [
      'this reverses the title-transfer rule (`keeping the machine -> 8 yrs`; `returning it -> 5 yrs`).',
      'using 5 years when ownership transfers over-amortizes an 8-year machine the lessee owns forever.',
      'all finite-lived ROU Assets are amortized over their economic consumption period.',
    ],
  },
  {
    chapter: 1, topicId: 'CPA1.5', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'On January 1 Year 1, Lessee enters a **3-year Operating Lease** (`annual Dec 31 payments = $40,000`, `IBR = 6%`, `Ordinary Annuity PV = $106,920`, plus Lessee pays `$5,000` initial direct broker commission and receives a `$2,000` upfront cash lease incentive from Lessor!). What are the **Day-1 Lease Liability** and **Day-1 ROU Asset**?',
    answer: 'Day-1 Lease Liability = **`$106,920`**; Day-1 ROU Asset = **`$109,920`** (`$106,920 Liab + $5,000 IDC - $2,000 Incentive`).',
    distractors: [
      'Day-1 Lease Liability = `$109,920`; Day-1 ROU Asset = `$106,920`.',
      'Day-1 Lease Liability = `$120,000` (`undiscounted`); Day-1 ROU Asset = `$123,000`.',
      'Day-1 Lease Liability = `$0`; Day-1 ROU Asset = `$0` (`Operating Lease`).',
    ],
    rationale: 'Under ASC 842: **Initial Lease Liability** = pure `PV of unpaid lease payments ($106,920)`; **Initial ROU Asset** = `Initial Lease Liability ($106,920) + Prepaid Rent + Initial Direct Costs ($5,000) - Lease Incentives Received ($2,000)` = **`$109,920`** (`total straight-line 3-yr lease cost = [$120k + $5k - $2k] / 3 = $41,000/yr`)!',
    wrongReasons: [
      'Initial Direct Costs and upfront Lessor Incentives adjust the **ROU Asset**, NEVER the future unpaid Lease Liability!',
      'Lease Liabilities > 12 months are always discounted at `6%` (`$106,920`), never undiscounted `$120,000`.',
      '3-year Operating Leases are capitalized on the balance sheet under ASC 842.',
    ],
    verify: () => Math.round(pvOrdinaryAnnuity(40000, 0.06, 3)) === 106920 && (106920 + 5000 - 2000) === 109920,
  },
  {
    chapter: 1, topicId: 'CPA1.5', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Classify how U.S. GAAP (**ASC 450**) treats four Year-End contingencies:\n1. **Probable** environmental cleanup loss with best point estimate `$350,000` (`within $300k–$500k range`)\n2. **Probable** lawsuit loss in an **equally likely** range of `$400,000–$900,000` (`no single best point`)\n3. **Reasonably Possible** `$600,000` regulatory penalty\n4. **Probable** `$1,200,000` plaintiff lawsuit **Gain** winning on appeal.',
    answer: '1. Accrue `$350,000` (best estimate) + disclose excess; 2. Accrue **`$400,000`** (low end!) + disclose up to `$900k`; 3. Accrue `$0` + **disclose in notes**; 4. Accrue **`$0` Gain** (disclose carefully without misleading).',
    distractors: [
      '1. Accrue `$300k`; 2. Accrue `$650k` midpoint; 3. Accrue `$600k`; 4. Accrue `$1,200k` Gain.',
      'Accrue `$0` for all four until cash checks clear.',
      'Accrue `$500k` for #1, `$900k` for #2, and `$1,200k` Gain for #4.',
    ],
    rationale: 'ASC 450 rules: when Probable + Best Point Estimate exists (`#1`), accrue the **best estimate (`$350k`)**; when Probable + **equally likely range** (`#2`), U.S. GAAP accrues the **low end (`$400k`)** (`IFRS accrues $650k midpoint!`); **Reasonably Possible (`#3`)** = **footnote disclosure only (`$0` accrual)**; **Gain Contingencies (`#4`)** = **NEVER accrued before realized**!',
    wrongReasons: [
      'when a best estimate (`$350k`) exists inside a range, accrue `$350k` (not `$300k`); midpoint (`$650k`) is IFRS; Reasonably Possible and Gains are never accrued.',
      'probable + estimable loss contingencies (`#1` & `#2`) MUST be accrued at year-end.',
      'accruing upper bounds or unrealized plaintiff gains violates ASC 450.',
    ],
  },
  {
    chapter: 1, topicId: 'CPA1.5', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In Year 1 (its first year of operations), Vertex Inc. reports **`$500,000` Pre-Tax Book Income**, including:\n- `$30,000` tax-exempt municipal bond interest (`permanent`)\n- `$10,000` nondeductible EPA fine (`permanent`)\n- `$80,000` excess MACRS tax depreciation over book straight-line (`reverses in Years 2–4`)\n- `$20,000` unearned subscription cash taxed in Year 1 when collected, earned for book in Year 2 (`reverses in Year 2`).\nCongress has already enacted tax rates of **`20%` for Year 1** and **`25%` for Years 2–5**. Compute **Current Tax Expense**, **Deferred Tax Liability (`DTL`)**, **Deferred Tax Asset (`DTA`)**, and **Total Income Tax Expense**!',
    answer: 'Current Tax = **`$84,000`** (`$420k TI × 20%`); DTL = **`$20,000`** (`$80k × 25%`); DTA = **`$5,000`** (`$20k × 25%`); Total Tax Expense = **`$99,000`** (`$84k + $20k - $5k`).',
    distractors: [
      'Current Tax = `$84,000`; DTL = `$16,000` (`using 20% Yr 1 rate!`); DTA = `$4,000`; Total Tax = `$96,000`.',
      'Current Tax = `$105,000` (`using 25% on Yr 1 TI`); Total Tax = `$120,000`.',
      'Include `$30,000` muni interest as a `$7,500` Deferred Tax Asset.',
    ],
    rationale: '1. **Year 1 Taxable Income** = `$500k Book - $30k Muni + $10k Fine - $80k Excess MACRS + $20k Unearned Rev = $420,000` × **`20%` Yr 1 rate** = **`$84,000` Current Tax**. 2. **DTAs & DTLs use ENACTED FUTURE RATES (`25%`!)**: `DTL = $80,000 × 25% = $20,000`; `DTA = $20,000 × 25% = $5,000` (`Net DTL = +$15,000`, presented noncurrent!). 3. **Total Tax Expense** = `$84,000 + $15,000 = $99,000` (`Permanent items $30k & $10k create ZERO DTA/DTL`)!',
    wrongReasons: [
      'measuring Year 2–4 reversing items at Year 1\'s `20%` rate violates ASC 740\'s **enacted future tax rate (`25%`)** rule!',
      'Year 1 Form 1120 current tax uses Year 1\'s `20%` statutory rate, not `25%`.',
      'permanent differences (`muni interest, fines, life insurance`) NEVER reverse and NEVER create DTAs or DTLs.',
    ],
    verify: () => {
      const ti = 500000 - 30000 + 10000 - 80000 + 20000;
      const curr = ti * 0.20;
      const dtl = 80000 * 0.25;
      const dta = 20000 * 0.25;
      return ti === 420000 && curr === 84000 && dtl === 20000 && dta === 5000 && (curr + dtl - dta) === 99000;
    },
  },
  {
    chapter: 1, topicId: 'CPA1.5', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Under **ASC 740**, how are **Deferred Tax Assets (`DTAs`)** and **Deferred Tax Liabilities (`DTLs`)** within the same tax-paying jurisdiction classified and netted on a classified U.S. GAAP Balance Sheet?',
    answer: 'All DTAs and DTLs are classified as **Noncurrent** and netted within the same tax jurisdiction into a **single Net Noncurrent DTA or Net Noncurrent DTL**.',
    distractors: [
      'Split into Current DTA/DTL (for inventory/warranty) and Noncurrent DTA/DTL (for PP&E).',
      'Presented gross without netting even within the same federal IRS jurisdiction.',
      'Net federal IRS DTAs directly against foreign UK HMRC DTLs.',
    ],
    rationale: '`ASU 2015-17` simplified **ASC 740** balance-sheet presentation: **100% of DTAs and DTLs are Noncurrent**, and DTAs + DTLs (less valuation allowance) **within the same tax-paying component and jurisdiction** offset into one **Net Noncurrent DTA** or **Net Noncurrent DTL** (`never net across different tax jurisdictions!`).',
    wrongReasons: [
      '`ASU 2015-17` eliminated Current DTA / Current DTL balance-sheet classification completely.',
      'same-jurisdiction federal DTAs and DTLs *must* be netted on the balance sheet.',
      'taxes owed to the UK cannot be offset by U.S. IRS tax attributes (`never net across jurisdictions`).',
    ],
  },
  {
    chapter: 1, topicId: 'CPA1.5', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Under **ASC 740**, what exact probability threshold requires establishing a **Valuation Allowance** against a Deferred Tax Asset (`DTA`)—and what is the **two-step Uncertain Tax Position (`FIN 48`)** threshold?',
    answer: 'Record a **DTA Valuation Allowance** if it is **More Likely Than Not (`> 50%` likelihood)** that some or all of the DTA will NOT be realized; recognize an **Uncertain Tax Benefit** ONLY if it is **More Likely Than Not (`> 50%`)** to be sustained on technical merits upon audit (measured at the largest amount `> 50%` cumulative probability!).',
    distractors: [
      'DTA Valuation Allowance triggers at `> 80%` Probable; Uncertain Tax Positions trigger at `> 20%` Reasonable Basis.',
      'DTA Valuation Allowance triggers at `> 10%` Remote; Uncertain Tax Positions ignore IRS audit detection.',
      'U.S. GAAP prohibits DTA Valuation Allowances on Net Operating Loss carryforwards.',
    ],
    rationale: 'Both key ASC 740 probability gates use **`> 50%` ("More Likely Than Not")**: (1) establish a contra-asset **Valuation Allowance** if `> 50%` likelihood part of a DTA won\'t be realized (`weighing positive vs negative evidence like cumulative 3-yr losses`), and (2) **Uncertain Tax Positions**: Step 1 `> 50%` recognition gate (assuming 100% IRS audit knowledge!) -> Step 2 largest dollar benefit with **`> 50%` cumulative probability**!',
    wrongReasons: [
      '`> 50%` More Likely Than Not (not 80% or 20%) governs both ASC 740 gates.',
      'ASC 740 explicitly *forbids* assuming `"audit lottery"` non-detection—must assume the tax authority examines with full knowledge!',
      'cumulative losses frequently require Valuation Allowances against NOL DTAs.',
    ],
  },
  {
    chapter: 1, topicId: 'CPA1.5', practiceId: S1, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Apply **ASC 740 Uncertain Tax Positions** quantitatively: A company claims a `$100,000` R&D tax credit (`meets >50% Step 1 recognition!`). Management\'s tax counsel estimates settlement outcome probabilities upon IRS exam:\n- `$100,000` sustained: `20%` probability\n- `$80,000` sustained: `25%` probability\n- `$60,000` sustained: `30%` probability\n- `$20,000` sustained: `25%` probability.\nHow much **Tax Benefit** is recognized in the financial statements (`and how much Liability for Unrecognized Tax Benefits is recorded`)?',
    answer: 'Recognize **`$60,000` Tax Benefit** (`cumulative probability 20% + 25% + 30% = 75% > 50%`, whereas `$80k` is only `45% <= 50%!`); record **`$40,000` Unrecognized Tax Benefit Liability**.',
    distractors: [
      'Recognize `$80,000` (`stopping at 45% cumulative probability`).',
      'Recognize `$63,000` (`probability-weighted Expected Value`).',
      'Recognize `$100,000` (`full claimed credit because Step 1 >50% passed`).',
    ],
    rationale: 'ASC 740 Step 2 accumulates probabilities from the **largest** dollar outcome downward until **cumulative probability strictly exceeds `50%`**: `$100k` = `20%` (`<=50%`); `$80k` = `20% + 25% = 45%` (`<=50%`); **`$60,000` = `20% + 25% + 30% = 75% > 50%` -> BINGO!** Recognize **`$60,000`** benefit and accrue **`$40,000`** Unrecognized Tax Benefit Liability!',
    wrongReasons: [
      'at `$80,000`, cumulative probability of getting *at least* `$80k` is only `45%` (`fails > 50%`).',
      'ASC 740 uses largest `> 50%` cumulative threshold, NEVER probability-weighted expected value (`$63k`).',
      '`$100,000` alone has only a `20%` probability of being sustained in full.',
    ],
    verify: () => (0.20 + 0.25 <= 0.50) && (0.20 + 0.25 + 0.30 > 0.50) && (100000 - 60000 === 40000),
  },
  {
    chapter: 1, topicId: 'CPA1.5', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In Year 1 (post-TCJA federal NOL rules), Stark Corp. suffers a **`($400,000)` Net Operating Loss (`NOL`)**. In Year 2, Stark earns **`$350,000`** Taxable Income before the NOL deduction (`enacted tax rate = 21%`). How much of the `$400,000` NOL can Stark deduct in Year 2, what is Year 2 Taxable Income after NOL, and how long does the unused NOL carry forward?',
    answer: 'Deduct **`$280,000` NOL** (`capped at 80% × $350,000 TI!`); Year 2 Taxable Income = **`$70,000`**; remaining **`$120,000` NOL carries forward indefinitely** (`zero carryback`).',
    distractors: [
      'Deduct `$350,000` NOL (`100% offset`), Year 2 TI = `$0`, `$50k` expires in 20 years.',
      'Carry `$400,000` back 2 years for an immediate cash refund.',
      'Deduct `$200,000` (`50% cap`) and forfeit the remaining `$200,000`.',
    ],
    rationale: 'Post-TCJA (`CARES Act 2018-2020 window expired`), corporate (and individual) federal **NOLs** (`non-farming/property-casualty`) have **NO carryback**, **carry forward indefinitely**, and are **limited to `80%` of Taxable Income** in the carryforward year: `min($400,000 NOL, 80% × $350,000 = $280,000)` -> **`$280,000` deducted**, **`$70,000` taxed @ `21%`**, and **`$120,000` NOL carried to Year 3**!',
    wrongReasons: [
      '100% offset + 20-year expiration was the *pre-2018* old NOL law.',
      '2-year carrybacks were repealed for standard corporations.',
      'the statutory taxable-income cap is `80%`, not `50%`, and unused NOLs never forfeit.',
    ],
    verify: () => Math.min(400000, 350000 * 0.80) === 280000 && 350000 - 280000 === 70000 && 400000 - 280000 === 120000,
  },
  {
    chapter: 1, topicId: 'CPA1.5', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In a **Sale-Leaseback (`ASC 842-40`)**, Seller-Lessee sells an office building (`Carrying Value = $2,200,000`, `Fair Value = $3,000,000`) to Buyer-Lessor for `$3,000,000` cash and immediately leases it back for `6 years` (`30-year` remaining building life, no purchase option or repurchase right -> **Operating Leaseback; ASC 606 sale transfer of control PASSED!**). How much of the **`$800,000` gain** does Seller-Lessee recognize at closing?',
    answer: 'Recognize the **entire `$800,000` gain immediately at closing** (`and record the 6-year Operating ROU Asset + Lease Liability at PV`).',
    distractors: [
      'Defer all `$800,000` and amortize `$133,333/yr` over the 6-year leaseback (`old ASC 840 rule!`).',
      'Record `$0` sale and treat the `$3,000,000` cash as a mortgage loan (`failed sale`).',
      'Recognize `$800,000` inside Other Comprehensive Income.',
    ],
    rationale: 'Major **ASC 842 change vs legacy ASC 840**: when a Sale-Leaseback **qualifies as an ASC 606 sale** (`control transfers—meaning Leaseback is Operating, NOT a Finance Leaseback and no seller repurchase option!`) at Fair Value, Seller-Lessee recognizes **100% of the `$800,000` sale gain immediately** (`note: if the leaseback IS a Finance Lease or has a seller call option, the sale FAILS and all $3M is a financing loan!`).',
    wrongReasons: [
      'deferring the gain over the leaseback term was the *old ASC 840* rule superseded by ASC 842!',
      '`failed sale` financing treatment applies ONLY when the leaseback is classified as a **Finance Lease** or Seller-Lessee retains a substantive repurchase option.',
      'realized PP&E sale gains enter Continuing Operations Net Income, never OCI.',
    ],
    verify: () => 3000000 - 2200000 === 800000,
  },
  {
    chapter: 1, topicId: 'CPA1.5', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'From the **Lessor\'s** perspective under **ASC 842**, distinguish a **Sales-Type Lease**, a **Direct Financing Lease**, and an **Operating Lease**.',
    answer: '**Sales-Type**: meets `>= 1` `OWNES` criterion (`derecognizes asset, recognizes Day-1 Selling Profit if collectibility probable`); **Direct Financing**: meets `0` `OWNES` criteria, YET PV of lessee + **third-party residual guarantee** >= ~`90%` FV & collectibility probable (`defers selling profit; rare!`); **Operating**: meets neither (`keeps asset on Lessor BS, depreciates + straight-line rent income`).',
    distractors: [
      'Lessor removes the leased building from its balance sheet on an Operating Lease.',
      'Sales-Type Leases require third-party residual insurance to qualify.',
      'Direct Financing Leases recognize 100% Day-1 manufacturer profit upfront.',
    ],
    rationale: 'Under ASC 842: if **any `OWNES`** criterion holds for the lessee/lessor, it is a **Sales-Type Lease** (`Day-1 profit recognized if collectibility probable`); if **zero `OWNES`** hold, a **third-party residual guarantee** pushing total PV `>= ~90%` FV creates a **Direct Financing Lease** (`selling profit deferred into effective yield`, losses recognized immediately); otherwise it is an **Operating Lease** (`asset stays on Lessor\'s BS`).',
    wrongReasons: [
      'on an Operating Lease, the **Lessor keeps the underlying asset on its own balance sheet** and continues depreciating it!',
      'meeting any `OWNES` test using lessee payments alone is a Sales-Type Lease without third-party insurance.',
      'Direct Financing Leases *defer* any selling profit (reducing Net Investment in Lease) rather than booking Day-1 profit.',
    ],
  },
  {
    chapter: 1, topicId: 'CPA1.5', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'On a Lessee\'s **Statement of Cash Flows (`ASC 842 & ASC 230`)**, contrast where lease cash outflows appear for a **Finance Lease** versus an **Operating Lease**!',
    answer: '**Finance Lease**: **Interest portion = Operating** cash outflow & **Principal reduction = Financing** cash outflow; **Operating Lease**: **100% of lease cash payments = Operating** cash outflow.',
    distractors: [
      'Finance Lease: 100% Investing outflow; Operating Lease: 100% Financing outflow.',
      'Both Finance and Operating Lease cash payments are 100% Financing outflows.',
      'Finance Lease: Interest = Financing & Principal = Operating (`reversed`).',
    ],
    rationale: 'Because a **Finance Lease** mirrors debt-financed asset purchase, cash interest goes to **Operating** and principal repayment goes to **Financing** (while Day-1 ROU/Liability inception is a **supplemental non-cash disclosure**); an **Operating Lease** keeps **100% of periodic lease payments inside Operating Cash Flows**!',
    wrongReasons: [
      'lease payments are never Investing outflows for a lessee (unless upfront prepayments before commencement/purchase).',
      'Operating Lease payments never enter Financing Cash Flows.',
      'under U.S. GAAP, Interest Paid is *always* Operating and Debt Principal Repayment is *always* Financing.',
    ],
  },
  {
    chapter: 1, topicId: 'CPA1.5', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Employer offers employees **compensated vacation days** that **vest / accumulate** across years (`employees earn 1,000 unused days in Year 1 at $280/day = $280,000, payable if they quit`) AND **non-vesting sick pay** (`unused sick days forfeit on termination; management optionally accrues or expenses when taken`). Under **ASC 710**, what liability MUST Employer accrue at December 31 Year 1?',
    answer: 'MUST accrue **`$280,000`** for earned vesting/accumulating **vacation** (`all 4 ASC 710 criteria met`); accrual of **non-vesting accumulating sick pay is NOT required** (optional!).',
    distractors: [
      'Accrue `$0` for vacation until employees actually go to the beach in Year 2.',
      'Mandatory accrual of non-vesting sick pay, while vacation accrual is optional.',
      'Record `$280,000` inside Other Comprehensive Income.',
    ],
    rationale: 'Under **ASC 710 (*Compensated Absences*)**, an employer **MUST accrue** compensated absences at year-end when **all 4 conditions** hold: (1) attributable to **past services already rendered**, (2) rights **vest OR accumulate**, (3) payment is **probable**, and (4) amount is **reasonably estimable** (`$280,000` vacation!). Under a specific ASC 710 exception, **non-vesting sick pay** (`paid only upon contingent future illness`) is **NOT required** to be accrued!',
    wrongReasons: [
      'earned vesting vacation satisfies all four ASC 710 criteria and must be accrued in the year earned.',
      'this reverses mandatory vacation accrual and optional non-vesting sick-pay treatment.',
      'compensated-absence accruals are Operating Compensation Expense, never OCI.',
    ],
    verify: () => 1000 * 280 === 280000,
  },
  {
    chapter: 1, topicId: 'CPA1.5', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Identify whether each book-vs-tax difference creates a **Deferred Tax Asset (`DTA`)**, a **Deferred Tax Liability (`DTL`)**, or **Permanent (`$0` Deferred Tax)**:\n`(A)` Accrued book warranty expense (deductible on tax return only when cash repairs occur next year)\n`(B)` Installment sale gross profit recognized in Year 1 for GAAP, taxed in Years 2–3 as cash is collected\n`(C)` Key-person life insurance proceeds received by the corporation upon an executive\'s death (`corporation is beneficiary`).',
    answer: '`(A)` = **`DTA`** (future tax deduction); `(B)` = **`DTL`** (future taxable cash collections); `(C)` = **Permanent Difference** (`tax-free forever -> $0 DTA/DTL`).',
    distractors: [
      '`(A)` = `DTL`; `(B)` = `DTA`; `(C)` = `DTL` (`reversed`).',
      '`(A)` = Permanent; `(B)` = `DTL`; `(C)` = `DTA`.',
      'All three items create Deferred Tax Liabilities.',
    ],
    rationale: '`(A)` Book expense today / Tax deduction tomorrow = **future deductible amount -> `DTA`**; `(B)` Book income today / Taxed tomorrow = **future taxable amount -> `DTL`**; `(C)` Key-person life insurance death benefits (and premiums paid!) are **Permanent Differences** (`excluded from taxable income forever -> $0 DTA/DTL`)!',
    wrongReasons: [
      'warranties reduce *future* taxable income (`DTA`), installment sales increase *future* taxable income (`DTL`), and life insurance proceeds are never taxed.',
      'accrued warranties always reverse when paid (`temporary`, not permanent).',
      'only `(B)` creates a future taxable obligation (`DTL`).',
    ],
  },
];

module.exports = { CPA_ITEMS_FAR1 };
