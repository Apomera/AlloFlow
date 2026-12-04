#!/usr/bin/env node
'use strict';

// CPA Core Foundations — Domain 2: FAR Equity, Cash Flows, Ratios & Governmental/NFP Accounting (75 items)
// Topics: CPA2.1 (15), CPA2.2 (15), CPA2.3 (15), CPA2.4 (15), CPA2.5 (15) = 75 items.

const S2 = 'cpa-skill-equity-cashflow-gov';

const CPA_ITEMS_FAR2 = [
  // ================= CPA2.1 (15 items) =================
  {
    chapter: 2, topicId: 'CPA2.1', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Under the **Cost Method** for Treasury Stock, Nova Corp. (`$1` par common stock originally issued at `$15`) repurchases `10,000` shares at **`$22/share`** (`$220,000`). Later, Nova reissues `4,000` treasury shares at **`$26/share`** (`+$16,000 above cost`), and then reissues the remaining `6,000` treasury shares at **`$18/share`** (`-$24,000 below cost`; prior `APIC — Treasury Stock` was `$0`). What is the final balance in `APIC — Treasury Stock` and the direct charge to **Retained Earnings**?',
    answer: 'Final `APIC — Treasury Stock` = **`$0`**; direct charge to **Retained Earnings = `$8,000`** (`$24,000 shortfall - $16,000 APIC-TS pool`; `$0` Income Statement effect!).',
    distractors: [
      '`$16,000` Gain and `$24,000` Loss (`net -$8,000`) reported on the Income Statement.',
      '`APIC — Treasury Stock` = `-$8,000` debit balance and `$0` to Retained Earnings.',
      'Reduce `APIC — Common Stock` (`from original IPO`) by `$8,000` and `$0` to Retained Earnings.',
    ],
    rationale: '1. Repurchase `10k @ $22`: `Dr Treasury Stock $220k`. 2. Reissue `4k @ $26` (`cost $88k`, cash `$104k`): `Cr APIC — Treasury Stock $16,000`. 3. Reissue `6k @ $18` (`cost $132k`, cash `$108k` -> `$24,000` shortfall): exhaust **`APIC — Treasury Stock` (`Dr $16,000`) down to `$0`**, and debit the remaining **`$8,000` directly to Retained Earnings** (`NEVER recognize income-statement gains/losses on own stock!`).',
    wrongReasons: [
      'corporations NEVER record income-statement gains or losses on transactions in their own shares.',
      '`APIC — Treasury Stock` can never carry a negative debit balance—any excess shortfall hits Retained Earnings.',
      'under the Cost Method, shortfalls exceeding `APIC — Treasury Stock` debit Retained Earnings rather than IPO `APIC — Common`.',
    ],
    verify: () => (4000 * (26 - 22)) - (6000 * (22 - 18)) === -8000,
  },
  {
    chapter: 2, topicId: 'CPA2.1', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Contrast how Retained Earnings is reduced when a company with `100,000` common shares (`$5` par, `$32` current market price) declares (Case A) a **`10%` Small Stock Dividend** (`10,000` shares) versus (Case B) a **`40%` Large Stock Dividend** (`40,000` shares)!',
    answer: 'Case A (`10% < 20-25%` Small): debit Retained Earnings at **Fair Value = `$320,000`** (`10k × $32`); Case B (`40% > 20-25%` Large): debit Retained Earnings at **Par Value = `$200,000`** (`40k × $5`)!',
    distractors: [
      'Case A: `$50,000` (`Par`); Case B: `$1,280,000` (`Fair Value` — reversed!).',
      'Both Case A and Case B debit Retained Earnings at Fair Value (`$320k` and `$1,280k`).',
      'Stock dividends reduce Total Stockholders\' Equity on the declaration date.',
    ],
    rationale: 'Under **ASC 505-20**: **Small Stock Dividends (`< 20%–25%`)** do not materially dilute market price, so capitalize Retained Earnings at **Fair Market Value (`10k × $32 = $320k` -> `$50k Common + $270k APIC`)**; **Large Stock Dividends (`> 20%–25%`, "split-up effected in form of dividend")** capitalize Retained Earnings strictly at **Par Value (`40k × $5 = $200,000`, `$0` APIC)**! Note **Total Equity changes by `$0`** in both cases!',
    wrongReasons: [
      'this completely reverses Small (`FMV`) and Large (`Par`) stock dividend capitalization rules.',
      'capitalizing a 40% stock dividend at `$32` ignores the drop in share price caused by 40% more shares.',
      'stock dividends merely reclassify Retained Earnings into Common Stock/APIC—Total Stockholders\' Equity is unchanged!',
    ],
    verify: () => 10000 * 32 === 320000 && 40000 * 5 === 200000,
  },
  {
    chapter: 2, topicId: 'CPA2.1', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Compute **Weighted-Average Common Shares** for Year 1 **Basic EPS**:\n- Jan 1: `120,000` shares outstanding\n- April 1: Issued `40,000` new shares for cash (`160,000` outstanding)\n- July 1: Executed a **2-for-1 Stock Split** (`320,000` outstanding)\n- Oct 1: Repurchased `24,000` Treasury Shares (`296,000` outstanding through Dec 31).',
    answer: '**`294,000`** weighted-average common shares (`[120k × 2 × 12/12] + [40k × 2 × 9/12] - [24k × 3/12]`).',
    distractors: [
      '`224,000` shares (`applying the July 1 2-for-1 split prospectively from July 1 only!`).',
      '`296,000` shares (`using un-weighted Dec 31 ending share count`).',
      '`306,000` shares (`adding the 24,000 Oct 1 treasury repurchase instead of subtracting!`).',
    ],
    rationale: '**Stock splits and stock dividends apply RETROACTIVELY** to all share activity *prior* to the split (`Jan 1` & `Apr 1`), whereas **post-split** Oct 1 treasury shares are already in post-split units! `Jan 1: 120k × 2 × (12/12) = 240,000` + `Apr 1: 40k × 2 × (9/12) = +60,000` - `Oct 1 TS: 24k × (3/12) = -6,000` = **`294,000` shares**!',
    wrongReasons: [
      'applying a stock split prospectively from July 1 violates ASC 260 retroactive restatement.',
      'using Dec 31 spot shares ignores time-weighting on the April issuance and October buyback.',
      'treasury stock repurchases *reduce* shares outstanding (`-6,000`), never increase them.',
    ],
    verify: () => (120000 * 2) + (40000 * 2 * (9 / 12)) - (24000 * (3 / 12)) === 294000,
  },
  {
    chapter: 2, topicId: 'CPA2.1', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Atlas Corp. reports **`$950,000` Net Income** and `200,000` weighted-average common shares. Atlas has two classes of preferred stock outstanding all year (`neither declared dividends in Year 1`, though `2` years of arrears existed on Class A):\n- **Class A**: `10,000` shares, `$100` par, **`5%` Cumulative** (`$50,000/yr`)\n- **Class B**: `10,000` shares, `$100` par, **`6%` Noncumulative** (`$60,000/yr`).\nWhat is Atlas\'s **Basic EPS** for Year 1?',
    answer: '**`$4.50` per share** (`[$950,000 - $50,000 current-year Class A cumulative ONLY] / 200,000`).',
    distractors: [
      '`$4.20` per share (`deducting undeclared $60,000 Class B noncumulative dividends`).',
      '`$4.00` per share (`deducting 3 years [$150,000] of Class A cumulative arrears!`).',
      '`$4.75` per share (`deducting $0 preferred dividends because none were declared`).',
    ],
    rationale: 'Under **ASC 260**, Basic EPS deducts: (1) **ONLY `1 year` (`current year = $50,000`) of Cumulative Preferred Dividends** whether declared or not (`prior years\' arrears were already deducted in prior years\' EPS!`), and (2) **Noncumulative Preferred Dividends ONLY IF DECLARED (`$0` here!)** -> `($950,000 - $50,000) / 200,000` = **`$4.50/share`**!',
    wrongReasons: [
      'undeclared *noncumulative* preferred dividends (`$60k`) are permanently lost by Class B holders and never deducted.',
      'prior-year cumulative arrears were already subtracted in prior years\' Basic EPS—deduct **1 current year only**!',
      'current-year *cumulative* preferred dividends (`$50k`) MUST be deducted even when the board declares `$0`.',
    ],
    verify: () => (950000 - 50000) / 200000 === 4.5,
  },
  {
    chapter: 2, topicId: 'CPA2.1', practiceId: S2, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Test **Anti-Dilution** in **Diluted EPS (`ASC 260`)**:\n- Basic EPS = **`$5.00`** (`$1,000,000` common earnings / `200,000` WA shares; tax rate = **`25%`**)\n- **Options**: `50,000` vested options @ **`$30` strike** (`Average Market Price = $50`, Year-End Price = `$60`)\n- **Convertible Bonds A**: `$1,000,000` of **`8%` bonds** (`issued at par`) convertible into **`10,000` shares**\n- **Convertible Bonds B**: `$1,000,000` of **`6%` bonds** (`issued at par`) convertible into **`15,000` shares**.\nCompute **Diluted EPS**!',
    answer: '**`$4.45` per share** (`include +20,000 Option shares & Convertible Bonds B [+$45k / +15k sh = $3.00]; EXCLUDE anti-dilutive Bonds A [+$60k / +10k sh = $6.00]!`).',
    distractors: [
      '`$4.51` per share (`including anti-dilutive Bonds A [$6.00/sh], which illegally raises EPS from $4.45 to $4.51!`).',
      '`$4.35` per share (`using $60 year-end price [25k sh] instead of $50 average price [20k sh]`).',
      '`$4.55` per share (`omitting dilutive Bonds B`).',
    ],
    rationale: '1. **Options (`Treasury-Stock` @ `$50` Avg Price!)**: `50,000 - ($1,500,000 / $50) = +20,000` shares (`$0 / 20k = $0.00/sh` -> rank #1): `$1,000,000 / 220,000 = $4.545`. 2. **Compare Convertibles**: **Bonds B** = `($60,000 × 0.75 = $45,000) / 15,000 sh = $3.00/sh < $4.545` (**Dilutive!** -> `$1,045,000 / 235,000 = $4.4468 [~$4.45/share]`), whereas **Bonds A** = `($80,000 × 0.75 = $60,000) / 10,000 sh = $6.00/sh > $4.45` (**Anti-Dilutive — EXCLUDE!**).',
    wrongReasons: [
      'including Bonds A (`$60,000 / 10,000 = $6.00/sh > $4.45`) is anti-dilutive and prohibited under ASC 260.',
      'ASC 260 Treasury-Stock Method strictly uses the `$50` **Average Market Price**, never the `$60` year-end price.',
      'excluding Bonds B (`$3.00/sh < $4.55`) omits a genuinely dilutive security.',
    ],
    verify: () => Math.abs((1000000 + 60000 * 0.75) / (200000 + 20000 + 15000) - 1045000 / 235000) < 1e-9 && (80000 * 0.75) / 10000 > 1045000 / 235000,
  },
  {
    chapter: 2, topicId: 'CPA2.1', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'On May 1, a board declares a **Property Dividend** distributing marketable investment shares (`Carrying Value = $90,000`; `Fair Value on May 1 declaration date = $125,000`) payable June 15 to shareholders. How are the investment disposal gain and Retained Earnings charge measured on May 1?',
    answer: 'Remeasure investment to **`$125,000` Fair Value** (`recognizing a $35,000 Gain in Net Income`) and debit **Retained Earnings for `$125,000`**.',
    distractors: [
      'Debit Retained Earnings for `$90,000` Carrying Value with `$0` gain recognized.',
      'Recognize `$35,000` gain inside Other Comprehensive Income.',
      'Record `$0` until June 15 distribution date.',
    ],
    rationale: 'Under **ASC 505-20 / ASC 845**, nonreciprocal **Property Dividends** to owners are measured at the **Fair Value of the nonmonetary asset distributed on the declaration date (`$125,000`)**: mark the asset from `$90k -> $125k` (`$35,000` Gain in Net Income) and debit `Retained Earnings $125,000 / Cr Property Dividends Payable $125,000`!',
    wrongReasons: [
      'carrying-value recording applies only to common-control spin-offs/pro-rata liquidations, not ordinary property dividends.',
      'property dividend remeasurement gains enter Net Income, not OCI.',
      'binding dividend obligations and fair-value remeasurement trigger on the **Declaration Date (`May 1`)**.',
    ],
    verify: () => 125000 - 90000 === 35000,
  },
  {
    chapter: 2, topicId: 'CPA2.1', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'On January 1 Year 1, TechCorp grants executives **`30,000` Restricted Stock Units (`RSUs`) / Stock Options** with a **grant-date Fair Value of `$16/unit` (`$480,000` total)** vesting cliff-style after a **4-year requisite service period** (`policy: account for forfeitures as they occur; zero forfeitures in Yr 1; Dec 31 Yr 1 market value rises to $24/unit`). What **Year 1 Stock-Based Compensation Expense** (`ASC 718`) does TechCorp record?',
    answer: '**`$120,000`** Compensation Expense (`[$480,000 grant-date FV] / 4 years`, crediting `APIC — Stock Options/RSUs`).',
    distractors: [
      '`$180,000` (`remeasuring equity awards to the $24 Dec 31 market price!`).',
      '`$0` in Years 1–3 and `$480,000` all in Year 4 upon cliff vesting.',
      '`$480,000` expensed 100% on the January 1 Year 1 grant date.',
    ],
    rationale: 'Under **ASC 718**, **equity-classified** stock options and RSUs are measured **once at Grant-Date Fair Value (`30,000 × $16 = $480,000`)**—never remeasured for subsequent stock price moves (`unlike cash-settled SARs liabilities!`)—and expensed ratably over the **4-year service period (`$120,000/yr`)**!',
    wrongReasons: [
      'remeasuring to `$24` year-end fair value applies **only to cash-settled Liability awards (`SARs`)**, never equity options/RSUs!',
      'ignoring Years 1–3 service violates matching across the 4-year requisite service period.',
      'unvested 4-year service awards cannot be expensed 100% on Day 1.',
    ],
    verify: () => (30000 * 16) / 4 === 120000,
  },
  {
    chapter: 2, topicId: 'CPA2.1', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Contrast **Stock Appreciation Rights (`SARs`) settled in CASH** vs **settled in SHARES** under ASC 718.',
    answer: '**Cash-settled SARs** = **Liability** remeasured to **Fair Value at every balance-sheet date** through settlement; **Share-settled SARs** = **Equity (`APIC`)** locked at **Grant-Date Fair Value**.',
    distractors: [
      'Both Cash-settled and Share-settled SARs are locked at Grant-Date Fair Value.',
      'Cash-settled SARs are recorded in OCI; Share-settled SARs are Current Liabilities.',
      'SARs are never expensed until the employee retires.',
    ],
    rationale: 'Because **cash-settled SARs** obligate the company to pay cash equal to stock appreciation (`Price - Base`), ASC 718 classifies them as a **Liability** remeasured at each reporting date through Compensation Expense; **share-settled SARs** settle in fixed equity value and stay at **Grant-Date FV**.',
    wrongReasons: [
      'locking cash-settled SARs at grant date would dramatically misstate the actual cash liability owed when stock triples.',
      'neither SAR type flows through OCI, and share-settled SARs credit APIC Equity.',
      'both accrue ratably over the requisite service period.',
    ],
  },
  {
    chapter: 2, topicId: 'CPA2.1', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A corporation declares a `$300,000` cash distribution when its **Retained Earnings balance is only `$190,000`**. How is this excess `$110,000` distribution classified and recorded?',
    answer: 'A **Liquidating Dividend** (return of capital): debit **Retained Earnings `$190,000`** and debit **Additional Paid-In Capital (`APIC`) `$110,000`**.',
    distractors: [
      'Debit Retained Earnings `$300,000` into a `$110,000` Retained Deficit while `$500k` APIC sits untouched.',
      'Record `$110,000` as Interest Expense on the Income Statement.',
      'Record `$300,000` as Treasury Stock.',
    ],
    rationale: 'Distributions exceeding accumulated/current earnings (`$190,000` Retained Earnings) represent a **return of invested capital (`Liquidating Dividend`)**, reducing **Additional Paid-In Capital (`$110,000`)** rather than earnings!',
    wrongReasons: [
      'dividends in excess of Retained Earnings are returns of paid-in capital (`APIC`), not operating deficits.',
      'shareholder distributions are never income-statement Interest Expense.',
      'no shares were repurchased (`Treasury Stock = $0`).',
    ],
    verify: () => 300000 - 190000 === 110000,
  },
  {
    chapter: 2, topicId: 'CPA2.1', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Compare the balance-sheet and per-share impact of a **2-for-1 Stock Split** on `500,000` issued shares of **`$4.00` par** common stock (`$2,000,000` total Common Stock par, `$5,000,000` Retained Earnings).',
    answer: 'Memo entry only (`$0` journal entry!): issued shares **double to `1,000,000`**, **par value per share halves to `$2.00`**, and total Common Stock (`$2,000,000`) & Retained Earnings (`$5,000,000`) stay **completely unchanged**!',
    distractors: [
      'Debit Retained Earnings `$2,000,000` and keep par value at `$4.00/share`.',
      'Double total Stockholders\' Equity from `$7,000,000` to `$14,000,000`.',
      'Halve issued shares to `250,000` and raise par to `$8.00/share` (`reverse split`).',
    ],
    rationale: 'Unlike a Stock Dividend (which leaves par per share unchanged and transfers Retained Earnings into Common Stock), a **true Stock Split** proportionately adjusts both share count (`× 2 -> 1,000,000`) AND par value per share (`÷ 2 -> $2.00`), leaving every dollar balance in Equity identical!',
    wrongReasons: [
      'transferring Retained Earnings while keeping `$4.00` par describes a *100% large stock dividend*, not a true stock split.',
      'splitting shares never creates new corporate assets or equity dollars.',
      '`250,000 @ $8` is a *1-for-2 reverse stock split*, the opposite of a 2-for-1 split.',
    ],
    verify: () => 500000 * 4 === 1000000 * 2,
  },
  {
    chapter: 2, topicId: 'CPA2.1', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'When a corporation incurs **`$45,000` of legal, SEC registration, and underwriter direct Stock Issuance Costs** while issuing `100,000` shares of `$1` par common stock at `$20/share` (`$2,000,000` gross proceeds), how are the `$45,000` stock issuance costs recorded?',
    answer: 'Direct reduction of **Additional Paid-In Capital (`APIC`)** (`Common Stock = $100,000`, **`APIC = $1,855,000`**, `$0` Income Statement expense!).',
    distractors: [
      'Expensed immediately as `$45,000` General & Administrative Expense (`that is for M&A acquisition legal fees, NOT stock issuance!`).',
      'Capitalized as a 5-year Intangible Organization Cost Asset.',
      'Deducted as a contra-liability (`that is for Bond Issuance Costs!`).',
    ],
    rationale: 'Crucial CPA contrast: **M&A deal legal/finder fees (`ASC 805`)** are **expensed immediately**; **Debt issuance costs (`ASC 835`)** are a **contra-liability amortized to interest**; **Equity Stock issuance costs** directly **reduce `Additional Paid-In Capital` (`$1,900k - $45k = $1,855,000`)** with zero P&L impact!',
    wrongReasons: [
      'expensing applies to M&A deal advisory fees (or aborted offerings), whereas completed equity issuance costs offset APIC.',
      'U.S. GAAP forbids capitalizing stock issuance costs as an asset.',
      'contra-liability presentation applies exclusively to debt issuance costs.',
    ],
    verify: () => 100000 * (20 - 1) - 45000 === 1855000,
  },
  {
    chapter: 2, topicId: 'CPA2.1', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'If a company suffers a **Net Loss from Continuing Operations (`-$300,000`)** in Year 1 (even though it also had `+$500,000` income from Discontinued Operations -> `+$200,000` total Net Income!), how must `40,000` in-the-money employee stock options be treated when computing **Diluted EPS**?',
    answer: '**Exclude all `40,000` options (`Anti-Dilutive!`)**, because **Income from Continuing Operations (`-$300,000` loss!)** is the **control number**—adding shares to a loss denominator *shrinks* loss per share!',
    distractors: [
      'Include the options because total bottom-line Net Income (`+$200,000`) is positive.',
      'Include the options only in Discontinued Operations EPS and exclude from Continuing Operations.',
      'Subtract option shares from `200,000` common shares to make the loss look larger.',
    ],
    rationale: 'Golden **ASC 260 Control-Number Rule**: **Income (Loss) from Continuing Operations** (after preferred dividends) is the benchmark controlling dilution for **ALL** EPS lines (`Continuing, Discontinued, and Net Income`)! Whenever Continuing Operations is a **Net Loss (`-$300k`)**, **100% of potential common shares are anti-dilutive** (spreading a loss over more shares makes `Loss/sh` *smaller*!) and MUST be excluded across the board!',
    wrongReasons: [
      'ASC 260 explicitly designates Continuing Operations—NOT bottom-line Net Income—as the dilution control number!',
      'the exact same share denominator used for Continuing Operations MUST be used for Discontinued Operations and Net Income.',
      'potential shares can never be *subtracted* below weighted-average common shares.',
    ],
  },
  {
    chapter: 2, topicId: 'CPA2.1', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Calculate **Book Value Per Common Share**: Total Assets = `$4,200,000`, Total Liabilities = `$1,700,000` (`Total Equity = $2,500,000`), including `5,000` shares of `6%` Cumulative Preferred Stock (`$100` par, **`$106` liquidation value/share**, plus **`1 year` (`$30,000`) of dividends in arrears**), and `200,000` common shares issued with `10,000` held in Treasury (`190,000` common shares outstanding).',
    answer: '**`$10.21` per common share** (`[$2,500,000 - $530,000 Pref Liquidation - $30,000 Arrears] / 190,000 outstanding`).',
    distractors: [
      '`$10.37` per share (`subtracting $500,000 Preferred Par instead of $530,000 Liquidation Value!`).',
      '`$9.70` per share (`dividing by 200,000 issued shares instead of 190,000 outstanding!`).',
      '`$12.50` per share (`dividing $2,500,000 total equity without subtracting Preferred claims`).',
    ],
    rationale: '**Book Value Per Common Share** = `(Total Stockholders\' Equity - Preferred Liquidation Value - Cumulative Preferred Dividends in Arrears) / Common Shares OUTSTANDING` = `($2,500,000 - [5,000 × $106 = $530,000] - $30,000) / (200,000 - 10,000 = 190,000)` = **`$1,940,000 / 190,000 = $10.21/share`**!',
    wrongReasons: [
      'preferred equity claims use **Liquidation Value (`$106 = $530k`)** whenever stated, rather than `$100` Par (`$500k`).',
      'Treasury shares (`10,000`) have no residual equity claim—always divide by **outstanding (`190,000`)** shares!',
      'preferred liquidation + arrears (`$560,000`) belong to preferred holders, not common holders.',
    ],
    verify: () => Math.abs((2500000 - 5000 * 106 - 30000) / 190000 - 10.210526) < 0.001,
  },
  {
    chapter: 2, topicId: 'CPA2.1', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Under the **Par Value Method** (as opposed to the Cost Method) of accounting for Treasury Stock, **when** does the corporation account for the difference between original issue price and repurchase price?',
    answer: 'Immediately **upon repurchase** of the Treasury Stock (debiting `Treasury Stock` at **Par Value** and removing pro-rata original `APIC — Common Stock`).',
    distractors: [
      'Only when the shares are reissued years later (`Cost Method`).',
      'At fiscal year-end via Other Comprehensive Income.',
      'Never—Par Value Method ignores APIC completely.',
    ],
    rationale: 'Contrast the two GAAP Treasury-Stock methods: **Cost Method** debits `Treasury Stock` at **full cash paid** on buyback (`settling APIC on later reissue/retirement`); **Par Value Method** treats the buyback like a constructive retirement **at buyback date** (`debiting Treasury Stock at Par + removing original pro-rata APIC-Common`, charging any excess to `APIC-TS / Retained Earnings`!). Note **Total Stockholders\' Equity is 100% IDENTICAL under both Cost and Par Value methods**!',
    wrongReasons: [
      'waiting until reissuance describes the *Cost Method*, not the *Par Value Method*.',
      'neither method ever touches OCI.',
      'Par Value Method explicitly removes pro-rata original `APIC — Common Stock` at repurchase.',
    ],
  },
  {
    chapter: 2, topicId: 'CPA2.1', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Verify the Diluted EPS number on this exact two-tier problem (`clean check`):\n- Net Income available to common = **`$900,000`**; Weighted-average common shares = **`180,000`** (`Basic EPS = $5.00`)\n- `40,000` options @ **`$25` strike** (`Average Market Price = $50`)\n- `$1,000,000` of **`8%` Convertible Bonds** (`tax rate = 25%`) convertible into **`20,000` common shares**.\nWhat is **Diluted EPS**?',
    answer: '**`$4.36` per share** (`$960,000 / 220,000` — both Options [`+20k sh`] AND Bonds [`+$60k / +20k sh = $3.00 < $4.50`] are dilutive!).',
    distractors: [
      '`$4.50` per share (`stopping after Options [$900k / 200k] and omitting dilutive $3.00/sh Bonds`).',
      '`$4.45` per share (`forgetting the 25% tax shield on $80,000 bond interest [$980k / 220k]`).',
      '`$5.00` per share (`claiming $3.00/sh Bonds are anti-dilutive`).',
    ],
    rationale: '1. **Basic EPS** = `$900,000 / 180,000 = $5.00`. 2. **Options**: `40,000 - ($1,000,000 / $50 = 20,000) = +20,000` shares -> subtotal `$900,000 / 200,000 = $4.50`. 3. **Convertible Bonds**: after-tax interest saved = `$80,000 × (1 - 0.25) = +$60,000` over `+20,000` shares = **`$3.00/sh < $4.50`** (**Dilutive!**) -> **`($900,000 + $60,000) / (200,000 + 20,000) = $960,000 / 220,000 = $4.3636 (~$4.36/share)`**!',
    wrongReasons: [
      'because `$3.00/sh < $4.50` running EPS, the convertible bonds further dilute EPS down from `$4.50` to `$4.36`!',
      'converting debt eliminates the tax deduction for interest, so only **after-tax** interest (`$60k`, not `$80k`) adds back.',
      'both securities reduce EPS below `$5.00` Basic EPS.',
    ],
    verify: () => {
      const incOpts = 40000 - (40000 * 25) / 50;
      const afterTaxInt = 80000 * 0.75;
      return incOpts === 20000 && afterTaxInt / 20000 < 900000 / 200000 && Math.abs((900000 + afterTaxInt) / 220000 - 4.363636) < 0.001;
    },
  },

  // ================= CPA2.2 (15 items) =================
  {
    chapter: 2, topicId: 'CPA2.2', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'At December 31 Year 1, Pinnacle Corp. holds:\n- Checking & savings accounts: `$140,000` (with `$20,000` legally restricted compensating balance for a 5-year loan!)\n- 90-day Treasury bills bought Nov 15: `$80,000`\n- 5-year U.S. Treasury notes bought **Dec 1 Year 1** that mature **Feb 15 Year 2** (`76 days from purchase!`): `$75,000`\n- Money-market mutual fund: `$50,000`\n- Marketable S&P 500 equity ETF: `$90,000`.\nWhat total **unrestricted Cash and Cash Equivalents** does Pinnacle report?',
    answer: '**`$325,000`** unrestricted Cash and Cash Equivalents (`$120k checking + $80k T-bill + $75k maturing Treasury note + $50k money-market`).',
    distractors: [
      '`$250,000` (`excluding the $75,000 5-year Treasury note bought 76 days before maturity!`).',
      '`$345,000` (`including the $20,000 legally restricted 5-year compensating balance in unrestricted cash`).',
      '`$415,000` (`including the $90,000 equity ETF—equities have no maturity date and are NEVER cash equivalents!`).',
    ],
    rationale: 'Under **ASC 230**: (1) deduct `$20k` legally restricted LT compensating balance (`$140k - $20k = $120k` unrestricted checking), (2) include `$80k` 90-day T-bill, (3) **INCLUDE the `$75,000` 5-year Treasury note bought 76 days before maturity** (`original maturity TO THE PURCHASER <= 3 months!`), (4) include `$50k` money-market fund, and (5) **exclude** equity ETFs (`$90k` — no maturity date!).',
    wrongReasons: [
      '`"original maturity <= 3 months"` is measured from the **date the entity purchased the debt security** (`76 days <= 90 days`), NOT when the U.S. Treasury originally issued it 5 years ago!',
      'legally restricted balances tied to long-term debt are segregated into Restricted Cash (`separate from unrestricted Cash`).',
      'common stock and equity ETFs have no maturity date and are NEVER cash equivalents.',
    ],
    verify: () => (140000 - 20000) + 80000 + 75000 + 50000 === 325000,
  },
  {
    chapter: 2, topicId: 'CPA2.2', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Compute **Net Cash Provided by Operating Activities (`Indirect Method`)**:\n- Net Income: **`$500,000`**\n- Depreciation & Patent Amortization: `$75,000`\n- Amortization of **Bond Premium** (`NOT discount!`): `$8,000`\n- Equity in earnings of `30%`-owned investee (`$60,000` share of NI; **`$20,000` cash dividends received** from investee!)\n- Loss on sale of obsolete machinery: `$14,000`\n- Increase in Accounts Receivable: `$32,000`; Decrease in Inventory: `$19,000`; Decrease in Accounts Payable: `$11,000`.',
    answer: '**`$517,000`** Net Cash Provided by Operating Activities (`$500k + $75k - $8k - [$60k - $20k] + $14k - $32k + $19k - $11k`).',
    distractors: [
      '`$533,000` (`adding $8,000 Bond Premium Amortization instead of subtracting!`).',
      '`$497,000` (`subtracting all $60,000 Equity Earnings and forgetting the $20,000 Operating cash dividend received!`).',
      '`$489,000` (`subtracting the $14,000 Machinery Loss instead of adding it back!`).',
    ],
    rationale: 'Walk every adjustment carefully:\n`+$500,000` NI\n`+$75,000` Depr/Amort\n**`-$8,000` Bond Premium Amort** (`premium amort *reduced* Interest Expense below cash paid!`)\n**`-$40,000` Undistributed Equity Earnings** (`subtract $60k non-cash NI, keep $20k Operating cash dividends received!`)\n`+$14,000` Loss on Machinery\n`-$32,000` AR up + `$19,000` Inv down - `$11,000` AP down = **`$517,000`**!',
    wrongReasons: [
      'Bond *Discount* amortization is added (`+`), whereas Bond *Premium* amortization reduced book interest expense below cash paid and must be **subtracted (`-$8,000`)**!',
      '`$20,000` cash dividends received from an equity investee ARE real **Operating cash inflows**—only the *undistributed* `$40,000` (`$60k - $20k`) is subtracted!',
      'non-operating Losses reduced Net Income without an operating cash outflow and are **added back (`+$14k`)**.',
    ],
    verify: () => 500000 + 75000 - 8000 - (60000 - 20000) + 14000 - 32000 + 19000 - 11000 === 517000,
  },
  {
    chapter: 2, topicId: 'CPA2.2', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Under the **Direct Method (`ASC 230`)** for Operating Cash Flows, Sales Revenue = **`$920,000`**, Beginning Accounts Receivable = `$110,000`, Ending Accounts Receivable = `$145,000`, Beginning Unearned Revenue = `$25,000`, Ending Unearned Revenue = `$40,000`, and `$6,000` of uncollectible AR was **written off** against the Allowance during the year! Compute **Cash Collected from Customers**!',
    answer: '**`$894,000`** Cash Collected from Customers (`$920k - $35k AR increase - $6k write-offs + $15k Unearned increase`).',
    distractors: [
      '`$900,000` (`forgetting that $6,000 of AR write-offs reduced Ending AR without collecting cash!`).',
      '`$870,000` (`subtracting the $15,000 Unearned Revenue increase instead of adding it!`).',
      '`$970,000` (`adding the $35,000 AR increase instead of subtracting`).',
    ],
    rationale: 'Reconstruct the **Gross AR T-account**: `Beg AR ($110k) + Sales ($920k) - Write-Offs ($6k) - Cash CollectedFromAR = End AR ($145k)` -> `Cash from AR = $879,000`! Plus **Unearned Revenue** rose from `$25k -> $40k` (`+$15,000` extra advance cash collected!) = **`$879,000 + $15,000 = $894,000`**!',
    wrongReasons: [
      'writing off `$6,000` (`Dr Allowance / Cr AR`) shrunk Ending AR by `$6,000` *without* bringing in `$6,000` cash—ignoring write-offs overstates collections by `$6,000`!',
      'rising Unearned Revenue (`+$15k`) means customers paid `$15,000` *more* cash upfront than was recognized in Sales.',
      'an increase in AR means credit sales exceeded collections (`subtract`, not add).',
    ],
    verify: () => (110000 + 920000 - 6000 - 145000) + (40000 - 25000) === 894000,
  },
  {
    chapter: 2, topicId: 'CPA2.2', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Under the **Direct Method**, Cost of Goods Sold = **`$600,000`**, Inventory increased from `$80,000` to `$105,000` (`+$25,000`), and Accounts Payable increased from `$50,000` to `$68,000` (`+$18,000`). Compute **Cash Paid to Suppliers for Inventory**!',
    answer: '**`$607,000`** Cash Paid to Suppliers (`$600k COGS + $25k Inv build = $625k Purchases - $18k AP increase`).',
    distractors: [
      '`$593,000` (`subtracting Inv increase and adding AP increase — reversed!`).',
      '`$643,000` (`adding both $25k Inv increase and $18k AP increase`).',
      '`$557,000` (`subtracting both $25k and $18k`).',
    ],
    rationale: 'Step 1 (**Purchases**): `COGS ($600,000) + Increase in Inventory ($25,000) = $625,000` merchandise purchased. Step 2 (**Cash Paid**): `$625,000 Purchases - Increase in Accounts Payable ($18,000 bought on unpaid credit) = $607,000` cash paid!',
    wrongReasons: [
      'building inventory (`+$25k`) consumes cash (`+`), whereas stretching Accounts Payable (`+$18k`) conserves cash (`-`).',
      'rising AP means `$18,000` of purchases were *not* yet paid in cash (`subtract $18k`).',
      'buying `$25,000` extra inventory beyond COGS increases supplier outlays.',
    ],
    verify: () => 600000 + (105000 - 80000) - (68000 - 50000) === 607000,
  },
  {
    chapter: 2, topicId: 'CPA2.2', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Classify each cash transaction into **Operating (`O`)**, **Investing (`I`)**, **Financing (`F`)**, or **Supplemental Non-Cash (`N`)** under U.S. GAAP (`ASC 230`):\n1. Paid `$45,000` interest on 10-year bonds\n2. Paid `$70,000` cash dividends to common shareholders\n3. Collected `$80,000` principal repayment on a loan made to a supplier (`plus $5,000 interest`)\n4. Acquired `$300,000` land by issuing `10,000` shares of common stock.',
    answer: '1 = **Operating**; 2 = **Financing**; 3 = **`$80,000` Investing** (`principal`) & **`$5,000` Operating** (`interest`); 4 = **Supplemental Non-Cash (`N`)**.',
    distractors: [
      '1 = Financing; 2 = Operating; 3 = `$85,000` Financing; 4 = Investing & Financing cash flows.',
      '1 = Operating; 2 = Investing; 3 = `$85,000` Operating; 4 = Excluded without disclosure.',
      'All four items belong in Financing Activities.',
    ],
    rationale: 'Classic CPA ASC 230 rules: **Interest Paid (`#1`)** and **Interest Received (`#3 $5k`)** are **Operating** (`because they enter Net Income!`); **Dividends Paid (`#2`)** is **Financing**; **Collecting Loan Principal (`#3 $80k`)** is **Investing** (`lending to others`); and **Stock-for-Land (`#4`)** involves `$0` cash -> **Supplemental Non-Cash Schedule**!',
    wrongReasons: [
      'under U.S. GAAP, Interest Paid is NEVER Financing (unless capitalized interest -> Investing), and non-cash swaps never appear as phantom cash inflows/outflows on the face.',
      'Dividends Paid go to Financing (never Investing), and non-cash investing/financing swaps *require* supplemental disclosure.',
      'only Dividends Paid (`#2`) is Financing here.',
    ],
  },
  {
    chapter: 2, topicId: 'CPA2.2', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'During Year 2, Plant & Equipment (`Gross`) rose from `$900,000` to `$1,150,000` (`Accumulated Depreciation` rose from `$300,000` to `$355,000`). Year 2 Depreciation Expense was `$95,000`. One old machine costing **`$80,000`** was sold during Year 2 at a **`$12,000` Gain**; all new equipment purchases were paid 100% in cash. Compute **Net Cash Used in Investing Activities**!',
    answer: '**`($278,000)`** Net Cash Used in Investing (`-$330,000 cash paid for new equipment + $52,000 cash proceeds from machine sale`).',
    distractors: [
      '`($250,000)` (`taking simple ΔGross PP&E [$1,150k - $900k] and missing the $80k disposal + $52k proceeds!`).',
      '`($318,000)` (`crediting only the $12,000 Gain instead of $52,000 full cash proceeds!`).',
      '`($238,000)` (`using $92k proceeds by adding Accum Depr instead of subtracting!`).',
    ],
    rationale: '1. **Gross PP&E T-account**: `$900k Beg + Cash Purchases - $80k Sold = $1,150k End` -> **`Cash Purchases = -$330,000`**! 2. **Accum Depr T-account**: `$300k Beg + $95k Depr Exp - AccumDepr_Sold = $355k End` -> `AccumDepr_Sold = $40,000` -> `Machine BV = $80k - $40k = $40,000` + `$12,000 Gain` -> **`Cash Proceeds = +$52,000`**! Net Investing = **`-$330,000 + $52,000 = ($278,000)`**!',
    wrongReasons: [
      '`$1,150k - $900k = $250k` misses the `$80k` machine removed from Gross PP&E (`Purchases were $330k, not $250k!`) and omits `$52k` sale proceeds.',
      'Investing reports **full cash proceeds (`$52,000`)**, NEVER just the `$12,000` gain!',
      'sold machine BV was `$80k - $40k = $40k` (`+$12k gain = $52k`), not `$92k`.',
    ],
    verify: () => {
      const purch = 1150000 - 900000 + 80000;
      const adSold = 300000 + 95000 - 355000;
      const bvSold = 80000 - adSold;
      const proceeds = bvSold + 12000;
      return purch === 330000 && proceeds === 52000 && (-purch + proceeds) === -278000;
    },
  },
  {
    chapter: 2, topicId: 'CPA2.2', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Under **ASC 230**, where do cash purchases and cash sales of **Trading** debt/equity securities (`bought and held principally for near-term resale`) vs **Available-for-Sale (`AFS`) / Held-to-Maturity (`HTM`)** securities appear on the Statement of Cash Flows?',
    answer: '**AFS and HTM** purchases/sales/maturities = **Investing Activities**; **Trading** securities = classified based on **nature and purpose** (typically **Operating** for active dealer/trading operations, or Investing for investment portfolios).',
    distractors: [
      'AFS and HTM purchases are Financing outflows; Trading sales are Supplemental Non-Cash.',
      'All three security categories are strictly Financing Activities.',
      'HTM maturities at par are excluded from the Statement of Cash Flows.',
    ],
    rationale: 'Under `ASU 2016-15 / ASC 230`, **AFS and HTM** debt investments always flow through **Investing Activities** (gross inflows and gross outflows reported separately!), whereas **Trading** securities classify cash flows by the **nature and purpose** for which the securities were acquired (Operating when held for short-term customer/dealer trading).',
    wrongReasons: [
      'purchasing another entity\'s debt/stock is never a Financing activity of the buyer (`Financing = own debt/equity`).',
      'only issuing/retiring the reporting company\'s *own* bonds or stock is Financing.',
      'cash received at HTM bond maturity is an Investing cash inflow.',
    ],
  },
  {
    chapter: 2, topicId: 'CPA2.2', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Under **ASU 2016-18 (*Restricted Cash*, `ASC 230`)**, how is `$50,000` of **Restricted Cash** (held in an escrow account for bond sinking-fund covenants) handled on the **Statement of Cash Flows**?',
    answer: '**Include Restricted Cash with unrestricted Cash & Cash Equivalents** in the beginning and ending Cash totals on the Statement of Cash Flows (`so transfers between unrestricted Cash and Restricted Cash are NOT cash inflows/outflows!`).',
    distractors: [
      'Report transfers into Restricted Cash as Investing outflows and transfers out as Financing inflows.',
      'Omit Restricted Cash from both the Balance Sheet and Statement of Cash Flows.',
      'Deduct Restricted Cash from Operating Net Income.',
    ],
    rationale: '`ASU 2016-18` requires the Statement of Cash Flows to explain the change during the period in **Total Cash, Cash Equivalents, AND Restricted Cash / Restricted Cash Equivalents** combined (with a reconciliation tying back to separate Balance Sheet lines)—meaning internal transfers between unrestricted checking and restricted escrow are **zero net cash flow**!',
    wrongReasons: [
      '`ASU 2016-18` specifically *abolished* treating internal transfers into/out of Restricted Cash as Investing/Financing flows!',
      'Restricted Cash is still reported on the Balance Sheet and reconciled to the Cash Flow bottom line.',
      'moving cash into escrow is not an expense.',
    ],
  },
  {
    chapter: 2, topicId: 'CPA2.2', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Retained Earnings was `$600,000` on January 1 and `$740,000` on December 31 (`Year Net Income = $230,000`). Dividends Payable was `$25,000` on January 1 and `$35,000` on December 31 (`no stock dividends or prior-period adjustments`). How much **Cash Dividends Paid** appears in **Financing Activities**?',
    answer: '**`$80,000`** Cash Dividends Paid (`$90,000 declared - $10,000 increase in Dividends Payable`).',
    distractors: [
      '`$90,000` (`reporting Dividends Declared instead of Cash Dividends Paid!`).',
      '`$100,000` (`adding the $10,000 increase in Dividends Payable instead of subtracting`).',
      '`$140,000` (`reporting the net increase in Retained Earnings`).',
    ],
    rationale: '1. **Retained Earnings T-account**: `$600k Beg + $230k NI - Dividends_Declared = $740k End` -> **`Dividends_Declared = $90,000`**. 2. **Dividends Payable T-account**: `$25k Beg + $90k Declared - Cash_Paid = $35k End` -> **`Cash Dividends Paid = $80,000`** (`Financing outflow`)!',
    wrongReasons: [
      '`$90,000` was *declared*, of which `$10,000` net remained unpaid inside Dividends Payable at Dec 31!',
      'an increase in Dividends Payable means *less* cash was paid than declared (`$90k - $10k = $80k`).',
      '`$140,000` is reinvested earnings, not cash dividends.',
    ],
    verify: () => {
      const decl = 600000 + 230000 - 740000;
      const paid = 25000 + decl - 35000;
      return decl === 90000 && paid === 80000;
    },
  },
  {
    chapter: 2, topicId: 'CPA2.2', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Income Tax Expense on the income statement is **`$140,000`**. Income Taxes Payable **decreased** from `$38,000` to `$26,000` (`-$12,000`), and the Net Noncurrent **Deferred Tax Liability (`DTL`) increased** from `$50,000` to `$69,000` (`+$19,000`). Under the Direct Method (or supplemental Indirect Cash Flow disclosure!), how much **Cash Paid for Income Taxes** occurred during the year?',
    answer: '**`$133,000`** Cash Paid for Income Taxes (`$140k Tax Exp + $12k Taxes Payable paid down - $19k non-cash DTL increase`).',
    distractors: [
      '`$147,000` (`adding the $19k DTL increase and subtracting the $12k Payable decrease — reversed!`).',
      '`$152,000` (`ignoring the $19,000 non-cash Deferred Tax Liability increase!`).',
      '`$140,000` (`reporting accrual GAAP Tax Expense as cash paid`).',
    ],
    rationale: 'Journal entry proof: `Dr Income Tax Expense $140k + Dr Income Taxes Payable $12k ($38k -> $26k) = Cr Net DTL $19k ($50k -> $69k) + Cr Cash $133,000` (`$140k + $12k - $19k = $133,000`)! Note: when an entity uses the **Indirect Method**, GAAP **requires supplemental disclosure** of **Cash Paid for Interest** and **Cash Paid for Income Taxes**!',
    wrongReasons: [
      'an increase in DTL (`+$19k`) is a *non-cash* deferred expense (`reduces cash paid`), whereas paying down Taxes Payable (`-$12k`) *uses* cash!',
      '`$152,000` assumes all `$140k` tax expense was current tax, ignoring `$19k` deferred to future years.',
      '`$140,000` is accrual tax expense, not cash paid.',
    ],
    verify: () => 140000 + (38000 - 26000) - (69000 - 50000) === 133000,
  },
  {
    chapter: 2, topicId: 'CPA2.2', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'When a company prepares its Statement of Cash Flows using the **Direct Method** vs the **Indirect Method**, what supplementary schedule or disclosure is required under **ASC 230**?',
    answer: '**Indirect Method** requires supplemental cash paid for **Interest & Income Taxes** (plus non-cash activities); **Direct Method** is allowed (and encouraged; a separate reconciliation of Net Income to Operating Cash Flow is optional for corporate GAAP unless SEC/GASB applies, whereas **GASB Proprietary Funds REQUIRE both Direct Method AND the Indirect Reconciliation!**).',
    distractors: [
      'U.S. GAAP prohibits the Direct Method for public companies.',
      'Operating Cash Flow totals differ by depreciation between the Direct and Indirect Methods.',
      'Indirect Method omits Investing and Financing sections.',
    ],
    rationale: 'Crucial fact: **Net Cash Provided by Operating Activities is 100% IDENTICAL to the dollar under both Direct and Indirect methods**! Under corporate GAAP (`ASU 2016-15 / ASC 230`), Indirect filers MUST disclose **Cash Paid for Interest and Income Taxes** + non-cash activities (`and under GASB 34 for Proprietary Enterprise/Internal Service funds, the Direct Method + Indirect Reconciliation are BOTH mandatory!`).',
    wrongReasons: [
      'FASB explicitly permits (and historically encouraged) the Direct Method.',
      'both methods arrive at the exact same net Operating Cash Flow dollar figure.',
      'Investing and Financing sections are identical regardless of Direct vs Indirect Operating presentation.',
    ],
  },
  {
    chapter: 2, topicId: 'CPA2.2', practiceId: S2, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Under **ASU 2016-15 (`ASC 230`)**, a company settles a **Zero-Coupon Bond** (`originally issued for $680,000 cash`, `accreted interest over 5 years = $320,000`) by paying **`$1,000,000` cash** at maturity! How MUST that `$1,000,000` maturity payout be split on the Statement of Cash Flows?',
    answer: '**`$320,000` Operating Cash Outflow** (`attributable to accreted discount interest`) and **`$680,000` Financing Cash Outflow** (`repayment of original principal borrowed`)!',
    distractors: [
      '`$1,000,000` Financing Cash Outflow and `$0` Operating Cash Outflow.',
      '`$1,000,000` Operating Cash Outflow and `$0` Financing Cash Outflow.',
      '`$680,000` Investing Cash Outflow and `$320,000` Financing Cash Outflow.',
    ],
    rationale: 'Because a zero-coupon bond paid `$0` periodic cash interest during Years 1–5 (adding `$320,000` non-cash discount amortization back to Operating CF every year!), `ASU 2016-15` requires splitting maturity settlement into **Operating (`-$320,000` accumulated accreted interest)** and **Financing (`-$680,000` original proceeds principal)**!',
    wrongReasons: [
      'putting all `$1,000,000` in Financing would mean `$320,000` of cash interest paid over the bond\'s life *never* reduced Operating Cash Flow!',
      'repaying the `$680,000` original loan principal is strictly Financing, not Operating.',
      'settling the issuer\'s own debt never touches Investing Activities.',
    ],
    verify: () => 1000000 - 680000 === 320000,
  },
  {
    chapter: 2, topicId: 'CPA2.2', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A hurricane destroys a company\'s factory roof, and the insurance carrier pays a **`$450,000` lump-sum settlement**: `$310,000` explicitly reimburses destroyed **building equipment (`PP&E`)** and `$140,000` reimburses **lost business-interruption operating margins & inventory**. How are these insurance proceeds classified on the Statement of Cash Flows?',
    answer: '**`$310,000` Investing Cash Inflow** (`PP&E casualty proceeds`) and **`$140,000` Operating Cash Inflow** (`inventory / business-interruption loss recovery`)!',
    distractors: [
      '`$450,000` Financing Cash Inflow.',
      '`$450,000` Investing Cash Inflow (`even for business interruption`).',
      'Supplemental Non-Cash schedule because insurance is involuntary.',
    ],
    rationale: 'Under **ASC 230 (`ASU 2016-15`)**, insurance settlement cash inflows are classified according to the **nature of the loss/asset insured**: proceeds for damaged/destroyed **PP&E (`$310,000`) = Investing Inflow**, whereas proceeds for **inventory or business interruption (`$140,000`) = Operating Inflow**!',
    wrongReasons: [
      'casualty insurance recoveries are never Financing inflows.',
      'business-interruption and inventory recoveries replace operating cash flows, not PP&E.',
      '`$450,000` was received in real cash, not a non-cash swap.',
    ],
    verify: () => 310000 + 140000 === 450000,
  },
  {
    chapter: 2, topicId: 'CPA2.2', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A bank overdraft of `$18,000` occurs in Account #1 at **First National Bank** while the company simultaneously holds `$95,000` positive cash in Account #2 at **First National Bank** (`with legal right of offset`), AND holds a separate `$12,000` overdraft at **Metro Bank** (`where no other accounts exist`). How are these two overdrafts reported on the Balance Sheet and Statement of Cash Flows?',
    answer: 'Net the `$18,000` First National overdraft against `$95,000` (`=$77,000` Cash); report the **`$12,000` Metro Bank overdraft as a Current Liability** (`Financing Cash Inflow` if treated as short-term bank borrowing under U.S. GAAP!).',
    distractors: [
      'Net both `$18,000` and `$12,000` across different banks (`=$65,000` Cash).',
      'Report both `$18,000` and `$12,000` inside Stockholders\' Equity.',
      'Write off `$12,000` as Bad Debt Expense.',
    ],
    rationale: 'Under **U.S. GAAP**, bank overdrafts may be offset against positive cash **ONLY at the SAME bank when a legal right of offset exists** (`$95k - $18k = $77k`); an unoffset overdraft at a **different bank (`$12k` at Metro Bank)** is reported as a **Current Liability** (`and changes in book overdrafts/short-term bank advances are Financing flows under U.S. GAAP`).',
    wrongReasons: [
      'you can NEVER offset a negative balance at Metro Bank against cash sitting at First National Bank!',
      'bank overdrafts are short-term debt liabilities, never equity.',
      'a company\'s own bank overdraft is money owed to the bank, not customer bad debt.',
    ],
    verify: () => 95000 - 18000 === 77000,
  },
  {
    chapter: 2, topicId: 'CPA2.2', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Parent Corp. pays **`$1,200,000` cash** to acquire `100%` of Target Co. in a business combination, and on closing day Target Co.\'s balance sheet holds **`$180,000` of Cash**! How much **Net Cash Outflow for Acquisition** appears in **Investing Activities** on Parent\'s consolidated Statement of Cash Flows?',
    answer: '**`($1,020,000)`** Net Investing Cash Outflow (`$1,200,000 cash paid LESS $180,000 cash acquired inside Target!`).',
    distractors: [
      '`($1,200,000)` Investing Outflow and `+$180,000` Financing Inflow.',
      '`($1,380,000)` (`adding Target\'s $180k cash to the outflow`).',
      '`$0` Investing Outflow (`treating cash acquisitions as Operating`).',
    ],
    rationale: 'In a consolidated business acquisition (`ASC 230`), the consolidated group parted with `$1,200,000` cash and immediately brought `$180,000` of Target\'s cash into consolidated Cash—so Investing Activities reports **`Cash Paid, Net of Cash Acquired = -($1,200,000 - $180,000) = ($1,020,000)`**!',
    wrongReasons: [
      'reporting `-$1.2M` without netting `$180k` acquired cash wouldn\'t reconcile consolidated beginning-to-ending Cash!',
      'acquiring `$180k` cash *reduces* net cash spent (`$1.02M`), never increases it.',
      'buying a business for cash is always an Investing activity.',
    ],
    verify: () => 1200000 - 180000 === 1020000,
  },

  // ================= CPA2.3 (15 items) =================
  {
    chapter: 2, topicId: 'CPA2.3', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Given December 31 balances: Cash = `$45,000`, Marketable Equity Securities = `$35,000`, Net Accounts Receivable = `$100,000`, Inventory = `$130,000`, Prepaid Insurance = `$20,000`, Accounts Payable = `$75,000`, Accrued Wages = `$25,000`, Current Portion of Long-Term Debt = `$20,000`, and Long-Term Bonds = `$400,000`. Compute **Current Ratio** and **Quick (`Acid-Test`) Ratio**!',
    answer: 'Current Ratio = **`2.75`** (`$330,000 / $120,000`); Quick Ratio = **`1.50`** (`[$45k + $35k + $100k = $180,000] / $120,000`).',
    distractors: [
      'Current Ratio = `3.30`; Quick Ratio = `1.80` (`omitting $20,000 Current Portion of LT Debt from CL!`).',
      'Current Ratio = `2.75`; Quick Ratio = `1.67` (`including $20,000 Prepaid Insurance in Quick assets!`).',
      'Current Ratio = `2.75`; Quick Ratio = `2.58` (`including $130,000 Inventory in Quick assets!`).',
    ],
    rationale: '`Current Assets = $45k + $35k + $100k + $130k + $20k = $330,000`; `Current Liabilities = $75k + $25k + $20k Current Debt = $120,000` -> **Current Ratio = `$330k / $120k = 2.75`**. **Quick Assets** (`Cash + Marketable Sec + Net AR`, **excluding** Inventory & Prepaids!) = `$180,000 / $120,000` = **`1.50`**!',
    wrongReasons: [
      'Current Portion of Long-Term Debt (`$20k` due within 12 months) is a Current Liability (`CL = $120k, not $100k`).',
      'Prepaid Insurance (`$20k`) cannot be converted into cash to pay creditors and is strictly excluded from Quick Assets.',
      'excluding Inventory (`$130k`) is the entire point of the Acid-Test / Quick Ratio!',
    ],
    verify: () => (45 + 35 + 100 + 130 + 20) / (75 + 25 + 20) === 2.75 && (45 + 35 + 100) / 120 === 1.5,
  },
  {
    chapter: 2, topicId: 'CPA2.3', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Compute a company\'s **Cash Conversion Cycle (`CCC` in days, using a `365-day` year)**:\n- Net Credit Sales = `$1,825,000`; Average Net AR = `$200,000`\n- Cost of Goods Sold = `$1,095,000`; Average Inventory = `$180,000`; Average Accounts Payable = `$120,000` (`using COGS for DPO`).',
    answer: '**`60.0 days`** Cash Conversion Cycle (`60.0 Days Inventory + 40.0 Days AR - 40.0 Days Payable`).',
    distractors: [
      '`140.0 days` (`adding 40.0 Days Payable instead of subtracting!`).',
      '`100.0 days` (`Operating Cycle [DIO + DSO] forgetting to subtract 40.0 Days Payable`).',
      '`20.0 days` (`reversing DIO and DPO`).',
    ],
    rationale: '1. **Days in Inventory (`DIO`)**: `Inv Turnover = $1,095k / $180k` -> `DIO = ($180k / $1,095k) × 365 = 60.0 days` (`$3,000/day COGS`). 2. **Days Sales Outstanding (`DSO`)**: `($200k / $1,825k) × 365 = 40.0 days` (`$5,000/day Sales`). (`Operating Cycle = 60 + 40 = 100 days`). 3. **Days Payable Outstanding (`DPO`)**: `($120k / $1,095k) × 365 = 40.0 days`. **`CCC = DIO (60) + DSO (40) - DPO (40) = 60.0 days`**!',
    wrongReasons: [
      'supplier credit (`DPO = 40 days`) finances working capital for free and is **subtracted**, never added!',
      '`100.0 days` (`DIO + DSO`) is the **Operating Cycle** before deducting supplier payment deferral (`DPO`).',
      '`60 + 40 - 40` equals `60.0 days`, not `20.0 days`.',
    ],
    verify: () => {
      const dio = (180000 / 1095000) * 365;
      const dso = (200000 / 1825000) * 365;
      const dpo = (120000 / 1095000) * 365;
      return dio === 60 && dso === 40 && dpo === 40 && (dio + dso - dpo) === 60;
    },
  },
  {
    chapter: 2, topicId: 'CPA2.3', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Using the **3-Step DuPont Return on Equity (`ROE`) Decomposition**, Firm X has **Net Profit Margin = `7.5%`**, **Total Asset Turnover = `1.60x`**, and **Debt-to-Assets Ratio = `50%`** (`meaning Average Assets / Average Equity = 2.00x Equity Multiplier!`). Compute **Return on Assets (`ROA`)** and **Return on Equity (`ROE`)**!',
    answer: '**`ROA = 12.0%`** (`7.5% × 1.60`) and **`ROE = 24.0%`** (`12.0% ROA × 2.00 Equity Multiplier`).',
    distractors: [
      '`ROA = 12.0%` and `ROE = 6.0%` (`multiplying by 0.50 Debt Ratio instead of 1 / [1 - 0.50] = 2.00!`).',
      '`ROA = 4.69%` (`7.5% / 1.60`) and `ROE = 9.38%`.',
      '`ROA = 15.0%` and `ROE = 15.0%`.',
    ],
    rationale: '`ROA = Net Margin × Asset Turnover = 0.075 × 1.60 = 0.12 = 12.0%`. With `50%` Debt-to-Assets, Equity is `50%` of Assets, so **`Equity Multiplier = Assets / Equity = 1 / 0.50 = 2.00x`** -> **`ROE = 12.0% × 2.00 = 24.0%`**!',
    wrongReasons: [
      'financial leverage (`50%` debt) makes `Assets / Equity = 2.0`, doubling positive `ROA` (`12% -> 24%`), not halving it!',
      '`ROA` multiplies Net Margin by Asset Turnover (`NI/Sales × Sales/Assets = NI/Assets`), never divides.',
      '`ROE` equals `ROA` only when a company has `0%` liabilities (`Equity Multiplier = 1.0`).',
    ],
    verify: () => Math.abs(0.075 * 1.6 * (1 / (1 - 0.5)) - 0.24) < 1e-12,
  },
  {
    chapter: 2, topicId: 'CPA2.3', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'On January 1 Year 1, Investor acquires **`25%`** significant influence in Investee for **`$600,000`**. On that date, Investee\'s net book value was `$2,000,000` (`25% × $2.0M = $500,000`), and the `$100,000` excess paid was attributable `$60,000` to an undervalued Patent (`10-year` remaining life) and `$40,000` to Goodwill. In Year 1, Investee reports **`$280,000` Net Income** and pays **`$100,000` total cash dividends**. Compute Investor\'s **Year 1 Equity Income** and **Dec 31 Year 1 Investment Carrying Value**!',
    answer: 'Year 1 Equity Income = **`$64,000`** (`25% × $280k [$70k] - $6,000 Patent FV amort`); Ending Investment = **`$639,000`** (`$600k + $64k - [25% × $100k = $25k div]`).',
    distractors: [
      'Year 1 Equity Income = `$70,000` (`forgetting to amortize the $60k Patent step-up over 10 yrs!`); Ending Investment = `$645,000`.',
      'Year 1 Equity Income = `$60,000` (`amortizing $40k Equity-Method Goodwill over 10 yrs!`); Ending Investment = `$635,000`.',
      'Year 1 Equity Income = `$89,000` (`adding $25k dividends into income`); Ending Investment = `$664,000`.',
    ],
    rationale: 'Under the **Equity Method (`ASC 323`)**: 1. Share of Investee NI = `25% × $280,000 = $70,000`. 2. Subtract amortization of finite-lived **Patent FV basis difference (`$60,000 / 10 yrs = -$6,000`)** (`Equity-Method Goodwill [$40k] is NOT amortized!`) -> **Equity Income = `$64,000`**. 3. Subtract `25% × $100,000 = -$25,000` dividends -> **Ending Investment = `$600,000 + $64,000 - $25,000 = $639,000`**!',
    wrongReasons: [
      'depreciable/amortizable asset FV step-ups (`$60k / 10 = $6k/yr`) MUST reduce Equity Income & Investment!',
      'embedded Goodwill (`$40k`) under the Equity Method is NOT amortized separately.',
      'dividends received (`$25k`) reduce the Investment asset and never enter Equity Income.',
    ],
    verify: () => {
      const eqInc = 280000 * 0.25 - 60000 / 10;
      const endInv = 600000 + eqInc - 100000 * 0.25;
      return eqInc === 64000 && endInv === 639000;
    },
  },
  {
    chapter: 2, topicId: 'CPA2.3', practiceId: S2, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'On January 1, **Parent Corp.** acquires **`80%`** voting control of **Sub Inc.** for **`$1,600,000` cash**, when the Fair Value of the **`20%` Noncontrolling Interest (`NCI`)** is **`$400,000`** (`Total Implied Acquisition FV = $2,000,000`). Sub\'s identifiable net assets have Book Value = `$1,350,000` (`Common + APIC + RE`), except Equipment has a Fair Value `$150,000` higher than Book (`Identifiable Net Assets @ FV = $1,500,000`), and Parent incurred `$45,000` legal M&A fees + `$20,000` stock registration costs. Under **U.S. GAAP (`ASC 805` Acquisition Method)**, what **Consolidated Goodwill** and **Initial NCI** are recorded?',
    answer: '**Goodwill = `$500,000`** (`[$1.6M + $400k NCI = $2.0M] - $1.5M Identifiable FV`); **Initial NCI = `$400,000` in Equity** (`and $45k M&A legal fees expensed immediately!`).',
    distractors: [
      'Goodwill = `$400,000` (`partial goodwill 80% × $500k`) and NCI = `$300,000` (`20% × $1.5M` — optional IFRS partial method, NOT U.S. GAAP!).',
      'Goodwill = `$545,000` (`capitalizing the $45,000 M&A legal fees into Goodwill!`).',
      'Goodwill = `$650,000` (`subtracting $1.35M Book Value instead of $1.50M Fair Value!`).',
    ],
    rationale: '**U.S. GAAP (`ASC 805`) mandates the Full Goodwill (Fair Value) Method**: `Total FV ($1,600k Consideration + $400k FV of NCI = $2,000,000) - 100% Identifiable Net Assets @ FV ($1,350k + $150k = $1,500,000)` = **`$500,000` Consolidated Goodwill**, **`$400,000` NCI inside Consolidated Stockholders\' Equity**, and **`$45,000` M&A legal fees expensed immediately**!',
    wrongReasons: [
      'U.S. GAAP *prohibits* the Partial Goodwill method (`80%` goodwill); NCI must be recorded at full `$400,000` Fair Value.',
      'direct acquisition legal/advisory costs (`$45,000`) are ALWAYS expensed immediately under ASC 805—never added to Goodwill!',
      'Sub\'s Equipment is stepped up `+$150,000` to `100%` Fair Value (`$1.50M`), never left at `$1.35M` Book Value.',
    ],
    verify: () => (1600000 + 400000) - (1350000 + 150000) === 500000,
  },
  {
    chapter: 2, topicId: 'CPA2.3', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'During the year, `100%`-owned **Sub** sold inventory costing **`$120,000`** to **Parent** for **`$160,000`** (`$40,000` intercompany markup). At December 31, **Parent still holds `35%`** of those goods in its warehouse (`65%` were resold to external customers for `$200,000`). On the consolidated worksheet, how much **Intercompany Sales** and **Unrealized Intercompany Ending Inventory Profit** must be eliminated?',
    answer: 'Eliminate **`$160,000` Intercompany Sales** (`100%`) and defer **`$14,000` Unrealized Profit** (`35% unsold × $40,000` -> increasing consolidated COGS & reducing Ending Inventory by `$14,000`).',
    distractors: [
      'Eliminate `$56,000` Intercompany Sales (`35%`) and `$40,000` profit.',
      'Eliminate `$160,000` Intercompany Sales and `$26,000` profit (`65%` sold to outsiders!).',
      'Eliminate `$0` because Parent and Sub are separate legal corporations.',
    ],
    rationale: 'Intercompany inventory eliminations (`ASC 810`): 1. Eliminate **100% of the `$160,000` intercompany sale (`Dr Sales $160k / Cr COGS $160k`)** so consolidated revenue shows only the `$200,000` external sale! 2. Defer the **unrealized profit still sitting in ending inventory**: `35% unsold × ($160k - $120k = $40k markup) = $14,000` (`Dr COGS $14,000 / Cr Inventory $14,000`)!',
    wrongReasons: [
      '`100%` of the `$160,000` internal transfer (`not 35%`) must be removed from Sales, and only `35%` (`$14k`) of profit remains unrealized.',
      'the `65%` (`$26,000`) resold to external third parties IS legitimately **realized**!',
      'consolidated statements report Parent + Sub as a single economic entity, requiring 100% intercompany elimination.',
    ],
    verify: () => (160000 - 120000) * 0.35 === 14000,
  },
  {
    chapter: 2, topicId: 'CPA2.3', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Calendar-year filer Apex Corp. (`year-end Dec 31 Year 1`, `10-K issued Feb 25 Year 2`) experiences two events in **January Year 2**:\n- **Event A (`Jan 14`)**: Major customer who owed `$220,000` on Dec 31 files Chapter 7 liquidation after years of deteriorating solvency (`$0` recovery).\n- **Event B (`Jan 21`)**: Apex\'s uninsured Texas warehouse burns down (`$900,000` loss) due to a lightning strike.\nHow does **ASC 855 (*Subsequent Events*)** treat Events A and B?',
    answer: '**Event A = Type 1 Recognized** (`adjust Dec 31 Year 1 Allowance/Bad Debt by $220,000`); **Event B = Type 2 Nonrecognized** (`disclose $900,000 fire loss in notes ONLY, $0 Dec 31 adjustment`).',
    distractors: [
      'Adjust December 31 Year 1 financial statements for BOTH `$220,000` and `$900,000`.',
      'Disclose BOTH events in footnotes only with `$0` balance-sheet adjustment.',
      'Event A = Disclose only; Event B = Adjust December 31 (`reversed!`).',
    ],
    rationale: '**Event A** confirms customer insolvency that **already existed at December 31 Year 1** (`Type 1 Recognized -> adjust Year 1 statements`); **Event B\'s** lightning strike happened **after** December 31 (`the warehouse stood intact on Dec 31!`), making it a **Type 2 Nonrecognized Subsequent Event -> footnote disclosure only**!',
    wrongReasons: [
      'on December 31 Year 1 the warehouse had not burned—accruing a Year-2 casualty in Year 1 violates cutoff.',
      'ignoring confirmed Dec 31 AR uncollectibility overstates Year 1 assets.',
      'this reverses Type 1 (`existed at BS date`) and Type 2 (`arose after BS date`).',
    ],
  },
  {
    chapter: 2, topicId: 'CPA2.3', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Under **ASC 855**, contrast the cutoff date through which management must evaluate Subsequent Events for an **SEC Public Filer** versus a **Private Non-Issuer**—and state whether **SEC Public Filers** disclose the evaluation date in their footnotes!',
    answer: '**SEC Public Filer**: evaluate through the date financial statements are **Issued** (`and do NOT disclose the evaluation date in notes` to avoid implied re-auditing!); **Private Non-Issuer**: evaluate through the date statements are **Available to be Issued** (`and DO disclose that date in notes!`).',
    distractors: [
      'SEC Public Filers evaluate through Available-to-be-Issued and MUST disclose the date; Private Non-Issuers do neither.',
      'Both SEC Filers and Private Non-Issuers stop evaluating on December 31 at midnight.',
      'SEC Public Filers evaluate for 12 months after filing Form 10-K.',
    ],
    rationale: '`ASU 2010-09` established this classic CPA exam distinction: **Public Filers / Conduit Bond Obligors** evaluate through **Issuance Date** and are **exempt/prohibited from disclosing the evaluation date** (`preventing confusion over subsequent SEC incorporation by reference`), whereas **Non-Issuers** evaluate through **Available-to-be-Issued Date** and **must disclose** both the date and which standard was used!',
    wrongReasons: [
      'this reverses SEC Filers and Private Non-Issuers on both cutoff rule and date-disclosure requirement!',
      'subsequent-event evaluation explicitly covers the post-balance-sheet window up to issuance.',
      'routine subsequent-event evaluation ends upon issuance (unless statements are reissued).',
    ],
  },
  {
    chapter: 2, topicId: 'CPA2.3', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In an acquisition under **ASC 805**, Acquirer pays **`$900,000` cash** for `100%` of Target when Target\'s **Identifiable Net Assets at Fair Value equal `$1,080,000`** (`after re-checking all asset/liability valuations for completeness and accuracy!`). How is this **`$180,000` Bargain Purchase** recorded?',
    answer: 'Recognize a **`$180,000` Gain on Bargain Purchase immediately in current-period Net Income** (`$0` Negative Goodwill on the balance sheet!).',
    distractors: [
      'Record a `$180,000` Negative Goodwill deferred credit liability amortized over 10 years.',
      'Write down Target\'s PP&E below Fair Value by `$180,000` (`legacy pre-ASC 805 rule!`).',
      'Credit `$180,000` to Other Comprehensive Income (`OCI`).',
    ],
    rationale: 'Under **ASC 805**, after re-verifying all identifiable assets acquired and liabilities assumed at `100%` Fair Value (`$1,080,000`), if Fair Value still exceeds consideration transferred (`$900,000`), the acquirer recognizes an immediate **`$180,000` Gain on Bargain Purchase in Continuing Operations Net Income** (`zero` PP&E write-down, `zero` negative goodwill)!',
    wrongReasons: [
      'U.S. GAAP prohibits deferred credit "Negative Goodwill" liabilities.',
      'proportionally reducing PP&E below Fair Value was the *old SFAS 141* rule replaced by ASC 805!',
      'bargain-purchase gains enter Net Income directly, never OCI.',
    ],
    verify: () => 1080000 - 900000 === 180000,
  },
  {
    chapter: 2, topicId: 'CPA2.3', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Under **ASC 830 (*Foreign Currency*)**, distinguish **Remeasurement (`Temporal Method`)** vs **Translation (`Current Rate Method`)** when a foreign subsidiary\'s books are kept in Euros (`EUR`), the parent reports in `USD`, and the **Functional Currency** is `(Case 1) USD` vs `(Case 2) EUR`!',
    answer: '**Case 1 (`Books != Functional [USD]`)**: **Remeasure** via Temporal Method -> gain/loss hits **Net Income (`I/S`)**; **Case 2 (`Books == Functional [EUR] != Reporting [USD]`)**: **Translate** via Current Rate Method -> adjustment hits **Other Comprehensive Income (`CTA` in `AOCI`)**!',
    distractors: [
      'Case 1 Remeasurement goes to OCI; Case 2 Translation goes to Net Income (`reversed!`).',
      'Both Remeasurement and Translation flow through Net Income (`unless hyperinflationary`).',
      'Under Translation, Assets & Liabilities use Historical exchange rates.',
    ],
    rationale: 'Memory anchor: **Remeasurement** (`Local -> Functional`, OR **highly inflationary `>=100%` 3-yr cumulative economy!**) uses Monetary @ Current / Nonmonetary (`PP&E, Inventory`) @ Historical and puts FX gain/loss in **Net Income**! **Translation** (`Functional -> Reporting USD`) translates **100% of Assets & Liabilities @ Year-End Current Rate**, Income Statement @ Weighted-Average Rate, and parks the plug in **OCI**!',
    wrongReasons: [
      'this swaps Remeasurement (`Net Income`) and Translation (`OCI`).',
      'Translation adjustments bypass Net Income into `AOCI` until the foreign sub is sold/liquidated.',
      'under the Current Rate Method (`Translation`), *all* assets and liabilities use the **year-end spot Current Rate**!',
    ],
  },
  {
    chapter: 2, topicId: 'CPA2.3', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'An U.S. importer purchases machinery from Tokyo on **November 15 Year 1** on credit for **`10,000,000 JPY`** due **January 30 Year 2** (`unhedged foreign-currency payable transaction`). Spot rates per `1 JPY`: Nov 15 = **`$0.0068`**, Dec 31 Year 1 = **`$0.0073`**, Jan 30 Year 2 = **`$0.0071`**. What **Foreign Currency Transaction Gain or Loss** does the U.S. importer recognize in **Year 1 Net Income** and **Year 2 Net Income**?',
    answer: 'Year 1 = **`$5,000` FX Transaction Loss** (`payable rose from $68,000 to $73,000`); Year 2 = **`$2,000` FX Transaction Gain** (`settled for $71,000 vs $73,000`).',
    distractors: [
      'Year 1 = `$5,000` FX Gain; Year 2 = `$2,000` FX Loss (`forgetting this is a PAYABLE, not a receivable!`).',
      'Year 1 = `$0` (`deferring until Jan 30 settlement`); Year 2 = `$3,000` Loss.',
      'Record `$5,000` in Year 1 Other Comprehensive Income (`OCI`).',
    ],
    rationale: 'Individual **Foreign Currency Transactions** (`importing/exporting in foreign currency`) remeasure monetary receivables/payables at **each balance-sheet date directly through Net Income**: `10,000,000 JPY` **Payable** went from `$68,000` (`Nov 15`) UP to `$73,000` (`Dec 31` — Yen strengthened, costing MORE USD to pay!) = **`$5,000` Yr 1 Loss**; settling at `$71,000` on Jan 30 beats `$73,000` = **`$2,000` Yr 2 Gain**!',
    wrongReasons: [
      'when `JPY` strengthens (`$0.0068 -> $0.0073`), a `JPY` *Receivable* gains `$5k`, whereas a `JPY` **Payable loses `$5k`**!',
      'ASC 830 requires mark-to-spot remeasurement at December 31 (`cannot defer until settlement`).',
      'unhedged foreign-currency *transaction* gains/losses ALWAYS hit **Net Income**, never OCI (`OCI is for Subsidiary Translation / Cash-Flow Hedges`).',
    ],
    verify: () => {
      const nov = 10000000 * 0.0068;
      const dec = 10000000 * 0.0073;
      const jan = 10000000 * 0.0071;
      return (nov - dec === -5000) && (dec - jan === 2000);
    },
  },
  {
    chapter: 2, topicId: 'CPA2.3', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Under **ASC 810 (*Variable Interest Entities — VIEs*)**, a company holds only `15%` of a special-purpose entity\'s voting stock, yet holds the **power to direct the VIE\'s most significant economic activities** AND **absorbs losses / receives residual returns** that could potentially be significant. Must the `15%` holder consolidate the VIE?',
    answer: '**Yes** — it is the **Primary Beneficiary** under the two-part VIE model (`Power + Economics`), requiring **100% consolidation** regardless of `< 50%` voting stock!',
    distractors: [
      'No — consolidation under U.S. GAAP applies strictly when voting stock exceeds 50%.',
      'No — report at 15% Fair Value under ASC 321.',
      'Consolidate only 15% of each asset and liability (`proportionate consolidation`).',
    ],
    rationale: 'Designed post-Enron (`ASC 810`), the **VIE Consolidation Model** overrides voting percentages whenever equity is insufficient at risk or lacks power: whichever entity has **BOTH (1) Power** over key economic activities AND **(2) Obligation to absorb significant losses / right to significant benefits** is the **Primary Beneficiary** and **MUST consolidate 100%** (recording 85% NCI)!',
    wrongReasons: [
      'the Voting Interest Model (`>50%`) applies ONLY *after* confirming the investee is NOT a VIE.',
      'Primary Beneficiaries cannot hide off-balance-sheet VIE debt at 15% FV.',
      'general U.S. GAAP prohibits 15% proportionate consolidation of VIEs (`consolidate 100% + NCI`).',
    ],
  },
  {
    chapter: 2, topicId: 'CPA2.3', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Calculate **Dividend Payout Ratio** and **Price-to-Earnings (`P/E`) Ratio** when Net Income = `$600,000` (`no preferred stock`), Common Shares (`constant`) = `150,000` (`Basic EPS = $4.00`), Total Common Cash Dividends Declared = `$180,000` (`$1.20/sh`), and Year-End Market Price = `$56.00/share`.',
    answer: 'Dividend Payout Ratio = **`30.0%`** (`$1.20 / $4.00` or `$180k / $600k`); P/E Ratio = **`14.0x`** (`$56.00 / $4.00`).',
    distractors: [
      'Dividend Payout Ratio = `2.14%` (`that is Dividend Yield = $1.20 / $56.00!`); P/E = `46.7x` (`Price / Dividend`).',
      'Dividend Payout Ratio = `70.0%` (`Retention / Plowback Ratio!`); P/E = `14.0x`.',
      'Dividend Payout Ratio = `30.0%`; P/E = `7.14%` (`Earnings Yield = EPS / Price`).',
    ],
    rationale: 'Distinguish the three classic shareholder ratios:\n- **Dividend Payout Ratio** = `Common Dividends / Net Income Available to Common = $180k / $600k` = **`30.0%`** (`Retention Ratio = 70.0%`)\n- **Dividend Yield** = `Dividend per Share / Market Price = $1.20 / $56.00 = 2.14%`\n- **P/E Ratio** = `Market Price per Share / Diluted(Basic) EPS = $56.00 / $4.00` = **`14.0x`**!',
    wrongReasons: [
      '`$1.20 / $56.00 = 2.14%` is **Dividend Yield**, not Dividend Payout Ratio!',
      '`70.0%` (`1 - 30%`) is the **Earnings Retention (`Plowback`) Ratio**.',
      '`$4.00 / $56.00 = 7.14%` is the inverted Earnings-to-Price yield.',
    ],
    verify: () => 180000 / 600000 === 0.30 && 56 / 4 === 14,
  },
  {
    chapter: 2, topicId: 'CPA2.3', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Under **ASC 850 (*Related Party Disclosures*)**, if the CEO\'s wholly owned real-estate LLC leases headquarters office space to the corporation at a verified `$240,000/yr` fair-market rent, may the footnotes assert that *"the lease was consummated on **arm\'s-length** terms equivalent to unrelated parties"* without independent corroboration?',
    answer: '**No** — related-party transactions (`nature of relationship, description, dollar amounts, and balances due`) MUST be disclosed, and management **cannot claim arm\'s-length equivalence unless that claim can be substantiated** (`rarely provable!`).',
    distractors: [
      'Eliminate the `$240,000` rent expense on the corporation\'s standalone income statement.',
      'Omit footnote disclosure whenever the dollar amount is at fair market value.',
      'Reclassify `$240,000` rent expense as a cash dividend.',
    ],
    rationale: 'ASC 850 **requires full footnote disclosure** of material related-party transactions (regardless of whether priced at market!), does *not* eliminate them unless consolidated, and explicitly **forbids** stating transactions were at arm\'s-length competitive terms unless objectively substantiated.',
    wrongReasons: [
      'standalone financial statements record real third-party/unconsolidated related-party expenses (`eliminations apply only inside consolidated groups`).',
      'fair-market pricing NEVER exempts a material related-party lease from ASC 850 disclosure!',
      'bona fide office rent remains lease expense alongside full related-party footnote disclosure.',
    ],
  },
  {
    chapter: 2, topicId: 'CPA2.3', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'On **July 1 Year 1**, Investor owns `10%` of Target (`carried at Fair Value = $120,000` under ASC 321) and buys an **additional `20%`** (`now 30%` -> gains significant influence -> **switches to Equity Method!**) for **`$240,000` cash**. How does **ASU 2016-01 (`ASC 323`)** account for this `10% -> 30%` step-up to the Equity Method on July 1 Year 1?',
    answer: '**Prospectively** from July 1 Year 1 (`add the $240,000 cost to the $120,000 July 1 Fair Value carrying amount = $360,000 initial Equity-Method basis; ZERO retroactive restatement of prior periods!`).',
    distractors: [
      'Retrospectively restate Years 1 and prior as if 30% had been held from inception (`legacy pre-2016 rule!`).',
      'Keep all 30% under ASC 321 Fair Value because initial ownership was 10%.',
      'Write off the initial `$120,000` stake to Retained Earnings.',
    ],
    rationale: 'Under **`ASU 2016-01` (`ASC 323-10-35-33`)**, transitioning from Fair Value (`<20%`) to the **Equity Method (`20–50%`)** is applied **prospectively** from the date significant influence is achieved (`$120k FV + $240k new cash = $360,000` starting Equity-Method cost basis; **retrospective adjustment was eliminated!**).',
    wrongReasons: [
      'retroactive restatement upon crossing `20%` was repealed by `ASU 2016-01`!',
      'crossing `20%` significant influence requires adopting the Equity Method (unless the Fair Value Option is elected).',
      'the prior `10%` stake is already at July 1 Fair Value (`$120k`) and rolls straight into the `$360k` Equity-Method basis.',
    ],
    verify: () => 120000 + 240000 === 360000,
  },

  // ================= CPA2.4 (15 items) =================
  {
    chapter: 2, topicId: 'CPA2.4', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Match all **11 GASB Governmental Fund Types** across the three categories (**`GRaSPP`** Governmental, **`SE`** Proprietary, and **`CIPPOE`** Fiduciary) to their **Measurement Focus** and **Basis of Accounting**!',
    answer: '**`GRaSPP`** (`General, Special Revenue, Debt Service, Capital Projects, Permanent`) = **Current Financial Resources + Modified Accrual**; **`SE`** (`Internal Service, Enterprise`) & **`CIPPOE`** (`Custodial, Investment, Pension/OPEB, Private-Purpose Trust`) = **Economic Resources + Full Accrual**.',
    distractors: [
      '`GRaSPP` = Full Accrual; `SE` = Modified Accrual; `CIPPOE` = Cash Basis.',
      'Permanent Funds belong in Fiduciary (`CIPPOE`) and Enterprise Funds use Modified Accrual.',
      'Internal Service Funds use Modified Accrual and Custodial Funds appear in Government-Wide statements.',
    ],
    rationale: 'Lock in the foundational GASB matrix:\n- **`GRaSPP` (`5` Governmental)**: *Current Financial Resources + Modified Accrual* (`Note: **Permanent** Fund = public benefit where principal stays intact -> Governmental! *Private-Purpose* Trust = private individual/org benefit -> Fiduciary!`)\n- **`SE` (`2` Proprietary)** & **`CIPPOE` (`4` Fiduciary)**: *Economic Resources + Full Accrual*!',
    wrongReasons: [
      'this flips `GRaSPP` (`Modified Accrual`) and `SE` (`Full Accrual`).',
      '**Permanent Funds** benefit the government/citizensery (`GRaSPP` Modified Accrual!), and **Enterprise Funds** (`water/airport utilities`) use **Full Accrual**.',
      'Internal Service Funds use Full Accrual, and `CIPPOE` Fiduciary Funds are **never** included in Government-Wide statements.',
    ],
  },
  {
    chapter: 2, topicId: 'CPA2.4', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A city levies **`$5,000,000`** of property taxes for the current fiscal year ending **June 30** (`estimated uncollectible = 2% [$100,000]`). Taxpayers pay `$4,400,000` in cash by June 30, **`$320,000` in July & August (`within the city\'s 60-day availability window`)**, and `$180,000` is expected in October–December (`after 60 days`). How much **Property Tax Revenue** is recognized in the **General Fund (`Modified Accrual`)** vs **Government-Wide Governmental Activities (`Full Accrual`)**?',
    answer: '**General Fund = `$4,720,000`** (`$4,400k + $320k collected <= 60 days`; `$180k` is Deferred Inflow of Resources!); **Government-Wide = `$4,900,000`** (`$5,000k levy - $100k allowance`).',
    distractors: [
      'General Fund = `$4,900,000`; Government-Wide = `$4,720,000` (`reversed!`).',
      'General Fund = `$4,400,000` (`cash basis ignoring the 60-day rule!`); Government-Wide = `$5,000,000`.',
      'Both General Fund and Government-Wide recognize `$4,720,000`.',
    ],
    rationale: 'Under **GASB Modified Accrual**, property tax revenue must be **Measurable AND Available** (`collected during the year [$4,400k] OR within <= 60 days after year-end [$320k]` = **`$4,720,000`**; the `$180,000` net collectible *after* 60 days is credited to **Deferred Inflows of Resources**!). On **Government-Wide (`Full Accrual`)**, `"60-day availability"` does NOT apply—recognize the full net levy **`$5,000k - $100k = $4,900,000`**!',
    wrongReasons: [
      'this swaps Modified Accrual (`$4,720k`) and Full Accrual (`$4,900k`).',
      '`$320,000` collected within 60 days *is* Available under GASB 33 and included in General Fund revenue; Government-Wide still nets the `$100k` allowance.',
      'Government-Wide reverses the `$180,000` Deferred Inflow into current-year revenue.',
    ],
    verify: () => (4400000 + 320000 === 4720000) && (5000000 * 0.98 === 4900000) && (4900000 - 4720000 === 180000),
  },
  {
    chapter: 2, topicId: 'CPA2.4', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Order the **five GASB 54 Governmental Fund Balance classifications (`N-R-C-A-U`)** from most constrained to least constrained, and identify **which single fund** can report a **positive `Unassigned` Fund Balance**!',
    answer: '**N**onspendable -> **R**estricted (`external/law/grantors`) -> **C**ommitted (`highest formal council ordinance/resolution`) -> **A**ssigned (`intent by committee/official`) -> **U**nassigned; **ONLY the `General Fund`** can have a positive `Unassigned` balance (`other GRaSPP funds can only have negative Deficit Unassigned!`).',
    distractors: [
      'Unrestricted -> Temporarily Restricted -> Permanently Restricted (`legacy pre-ASU 2016-14 NFP terms!`).',
      'Net Investment in Capital Assets -> Restricted -> Unrestricted (`that is Government-Wide / Proprietary NET POSITION, NOT Governmental Fund Balance!`).',
      'All five `GRaSPP` funds routinely carry positive Unassigned Fund Balances.',
    ],
    rationale: 'Crucial GASB terminology trap: **Governmental Funds (`GRaSPP`)** report **5 Fund Balances (`N-R-C-A-U`)** where **only the General Fund** has no overarching special purpose (so only the General Fund can carry **positive `Unassigned`**!). Conversely, **Proprietary (`SE`), Fiduciary, and Government-Wide** statements report **Net Position** (`Net Investment in Capital Assets, Restricted, Unrestricted`)!',
    wrongReasons: [
      'those three labels were old pre-2018 Not-for-Profit classes.',
      '`Net Investment in Capital Assets / Restricted / Unrestricted` are the **3 Net Position** categories for Full-Accrual statements, NEVER `GRaSPP` Fund Balances!',
      'Special Revenue, Debt Service, Capital Projects, and Permanent funds are by definition at least *Assigned/Restricted/Committed* to their fund purpose (`never positive Unassigned`).',
    ],
  },
  {
    chapter: 2, topicId: 'CPA2.4', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Walk the **Encumbrance Lifecycle** in a city\'s General Fund:\n1. On May 10, the city issues a purchase order for `3` patrol vehicles at an **estimated cost of `$150,000`**.\n2. On June 12, all `3` vehicles arrive with an **actual vendor invoice of `$146,000`**.\nWhat journal entries are recorded on June 12 when the vehicles and invoice arrive?',
    answer: '**Reverse Encumbrances for the original `$150,000` estimate** (`Dr Budgetary Fund Balance — Assigned for Encumbrances $150k / Cr Encumbrances $150k`) AND **record actual Expenditures for `$146,000`** (`Dr Expenditures $146k / Cr Vouchers Payable $146k`)!',
    distractors: [
      'Reverse Encumbrances for `$146,000` (`leaving a $4,000 phantom open encumbrance forever!`).',
      'Record `Dr Fixed Assets — Vehicles $146,000` inside the General Fund.',
      'Record `$150,000` Expenditures and `$4,000` Miscellaneous Revenue.',
    ],
    rationale: 'Golden GASB Encumbrance rule: **ALWAYS reverse `Encumbrances` for the EXACT dollar amount originally encumbered (`$150,000`)**, and record **`Expenditures` (`and Vouchers Payable`) for the ACTUAL invoice amount (`$146,000`)**—returning the `$4,000` unspent savings cleanly to available budgetary appropriations!',
    wrongReasons: [
      'reversing only `$146,000` leaves `$4,000` stuck permanently in `Encumbrances` for an order already 100% fulfilled!',
      'General Fund (`GRaSPP`) uses `Expenditures`, never `Fixed Assets`.',
      'spending `$4,000` less than estimated is budgetary savings, never revenue.',
    ],
    verify: () => 150000 - 146000 === 4000,
  },
  {
    chapter: 2, topicId: 'CPA2.4', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A city\'s **Capital Projects Fund** issues **`$10,000,000` face value** of 20-year General Obligation (`GO`) bonds at **`103` (`$10,300,000` cash)** to build a civic library, and per state law immediately transfers the **`$300,000` bond premium** to the **Debt Service Fund**. How are these recorded in the **Capital Projects Fund**?',
    answer: '`Cr Other Financing Sources — Bond Proceeds $10,000,000` + `Cr Other Financing Sources — Bond Premium $300,000`, and `Dr Other Financing Uses — Transfer Out to Debt Service Fund $300,000` (`$0` Bonds Payable liability in the fund!).',
    distractors: [
      '`Cr Bonds Payable $10,000,000` and `Cr Premium on Bonds $300,000` as long-term liabilities in the Capital Projects Fund.',
      '`Cr Bond Revenue $10,300,000` and `Dr Interest Expenditure $300,000`.',
      'Record `$0` in the Capital Projects Fund because 20-year bonds only hit Government-Wide statements.',
    ],
    rationale: 'In `GRaSPP` Governmental Funds, issuing long-term debt brings in current financial resources recorded as **Other Financing Sources (`OFS`)** (`never Bonds Payable or Revenue!`), and interfund transfers of the `$300k` premium to the **Debt Service Fund** are **Other Financing Uses (`Transfer Out`)** / **Other Financing Sources (`Transfer In`)** (`the $10M liability + $300k premium appear on Government-Wide Governmental Activities!`).',
    wrongReasons: [
      'long-term Bonds Payable are NEVER recorded inside Governmental (`GRaSPP`) Funds.',
      'borrowing money is an *Other Financing Source*, not *Revenue*, and transferring premium is an *Interfund Transfer*, not Interest Expenditure.',
      'the `$10,000,000` cash sits in the Capital Projects Fund to pay construction contractors!',
    ],
    verify: () => 10000000 * 1.03 - 10000000 === 300000,
  },
  {
    chapter: 2, topicId: 'CPA2.4', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'In a city\'s **Debt Service Fund (`GRaSPP`)**, General Obligation bond principal (`$500,000`) and semiannual interest (`$200,000`) fall legally **due and payable on July 1 Year 2** (`1 day AFTER the June 30 Year 1 fiscal year-end!`, and monies were not transferred early as mandatory Year 1 payments). How much **Debt Service Expenditure & Matured Liability** is accrued in the Debt Service Fund on **June 30 Year 1**?',
    answer: '**`$0` accrued on June 30 Year 1** in the Debt Service Fund (`under GASB Modified Accrual exception, unmatured principal & interest are recognized ONLY WHEN LEGALLY DUE on July 1 Year 2!`).',
    distractors: [
      '`$200,000` accrued interest expenditure on June 30 Year 1 (`that happens ONLY on Government-Wide Full Accrual!`).',
      '`$700,000` full principal + interest accrued on June 30 Year 1.',
      'Debt Service Funds use Full Accrual accounting.',
    ],
    rationale: 'Famous **GASB Debt Service Modified-Accrual Exception**: unlike corporate GAAP (and unlike Government-Wide statements, which DO accrue the `$200k` interest on June 30!), **Governmental Funds (`Debt Service Fund`) do NOT accrue unmatured principal or interest**—they recognize Debt Service Expenditures **strictly on the date legally due (`July 1 Year 2`)**!',
    wrongReasons: [
      '`$200,000` June 30 interest accrual is a classic **CPAS RIDES** adjustment made *only* on the Government-Wide Statement of Activities, NEVER inside the Debt Service Fund!',
      'neither unmatured principal nor unmatured interest is accrued on June 30 in `GRaSPP`.',
      'Debt Service is one of the 5 `GRaSPP` Modified-Accrual funds.',
    ],
  },
  {
    chapter: 2, topicId: 'CPA2.4', practiceId: S2, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Reconcile **Total Governmental Fund Balances (`$850,000`)** to **Government-Wide Governmental Activities Net Position**:\n- General Capital Assets (`cost $5,000,000`, `accumulated depreciation $1,600,000` -> net `$3,400,000`)\n- Deferred Inflows in General Fund for property taxes collected 75 days after year-end (`earned on full accrual!`): `$110,000`\n- General Obligation Bonds Payable: `$2,100,000`\n- Accrued Unmatured Interest on GO Bonds: `$45,000`\n- Internal Service Fund (`Fleet Maintenance`, serving Police/Fire) Net Position: `$130,000`\n- Municipal Water **Enterprise Fund** Net Position: `$900,000`\n- Police **Pension Trust Fiduciary Fund** Net Position: `$4,000,000`.',
    answer: '**`$2,345,000`** Governmental Activities Net Position (`$850k + $3,400k + $110k - $2,100k - $45k + $130k ISF`; exclude `$900k` Enterprise [Business-Type!] & `$4.0M` Pension Fiduciary!).',
    distractors: [
      '`$3,245,000` (`wrongly adding the $900,000 Enterprise Fund into Governmental Activities instead of Business-Type Activities!`).',
      '`$6,345,000` (`wrongly consolidating the $4,000,000 Pension Trust Fiduciary Fund!`).',
      '`$2,235,000` (`forgetting to add the $110,000 earned property tax Deferred Inflow!`).',
    ],
    rationale: 'Walk **CPAS RIDES** carefully:\n- Start: `$850,000` Gov Fund Balances\n- `+ $3,400,000` Net General Capital Assets\n- `+ $110,000` Unavailable Property Tax Deferred Inflows (`revenue under full accrual!`)\n- `- $2,100,000` GO Bonds Payable\n- `- $45,000` Accrued Bond Interest\n- `+ $130,000` **Internal Service Fund** (`serves Governmental depts -> rolls into Governmental Activities!`)\n= **`$2,345,000`**! (`Enterprise [$900k] goes in the adjacent Business-Type Activities column; Pension Fiduciary [$4.0M] is EXCLUDED completely from Government-Wide!`).',
    wrongReasons: [
      'Enterprise Funds (`Water Utility`) appear in **Business-Type Activities (`BTA`)**, not Governmental Activities.',
      'Fiduciary (`CIPPOE`) funds cannot be used to support government programs and are **excluded** from Government-Wide statements.',
      '`60-day` unavailable tax deferrals (`$110k`) become earned revenue/net position under full accrual.',
    ],
    verify: () => 850000 + 3400000 + 110000 - 2100000 - 45000 + 130000 === 2345000,
  },
  {
    chapter: 2, topicId: 'CPA2.4', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'How many categories appear on a **GASB Proprietary Fund (`Enterprise / Internal Service`) Statement of Cash Flows**, and how do **Interest Paid** and **Capital Asset Purchases** differ from FASB corporate GAAP (`ASC 230`)?',
    answer: '**4 categories** (`Operating`, **`Noncapital Financing`**, **`Capital & Related Financing`**, and `Investing` — Direct Method **mandatory**!); buying PP&E and paying bond principal/interest on capital debt go into **Capital & Related Financing** (NOT Investing/Operating!), while **Interest Received** on investments goes into **Investing**!',
    distractors: [
      '3 categories identical to corporate FASB ASC 230, using the Indirect Method.',
      'Capital PP&E purchases go in Investing and Interest Paid goes in Operating just like FASB.',
      'Governmental General Funds also prepare a 4-section Statement of Cash Flows.',
    ],
    rationale: 'Sharp **GASB vs FASB Cash Flow contrast (`GASB 9 / 34`)**:\n1. **Only Proprietary (`SE`) Funds** prepare a Statement of Cash Flows (`GRaSPP` & Government-Wide do NOT!), and the **Direct Method is MANDATORY**!\n2. **4 sections**: `Operating`, `Noncapital Financing` (operating grants/transfers/notes), **`Capital & Related Financing`** (buying PP&E + capital grants + capital bond principal **AND capital interest paid!**), and `Investing` (investments + **interest/dividends received**!).',
    wrongReasons: [
      'GASB Proprietary Cash Flows have **4** sections (not 3) and **require** the Direct Method.',
      'under GASB, PP&E outlays go in **Capital & Related Financing** (NOT Investing!) and Interest Received goes in **Investing** (NOT Operating!).',
      '`GRaSPP` Governmental Funds never prepare a Statement of Cash Flows.',
    ],
  },
  {
    chapter: 2, topicId: 'CPA2.4', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Under **GASB 34**, which funds qualify as **Major Funds** requiring **separate dedicated columns** on the Governmental and Enterprise Fund financial statements (`10%` AND `5%` quantitative test)?',
    answer: 'The **General Fund is ALWAYS a Major Fund**; any other Governmental or Enterprise fund is Major if its Assets+Deferred Outflows, Liabilities+Deferred Inflows, Revenues, OR Expenditures/Expenses is **`>= 10%` of its category** (`all Gov or all Enterprise`) **AND `>= 5%` of combined (`Gov + Enterprise`)**!',
    distractors: [
      'Internal Service Funds and Pension Fiduciary Funds are subject to the 10% and 5% Major Fund test.',
      'A fund is Major if it meets EITHER the 10% test OR the 5% test alone.',
      'The General Fund is only Major if its tax revenue exceeds 50% of Enterprise Funds.',
    ],
    rationale: 'Three crisp Major-Fund rules: (1) **General Fund = ALWAYS Major**; (2) Only **Governmental (`GRaSPP`)** and **Enterprise** funds are tested (`Internal Service & Fiduciary NEVER tested!`); (3) **BOTH `>= 10%`** of that element\'s `Gov` (or `Enterprise`) total **AND `>= 5%`** of the `Gov + Enterprise` combined total MUST hold on the **same** financial element (`or management may voluntarily designate any important fund as Major`).',
    wrongReasons: [
      'Internal Service Funds are aggregated into a single separate column and Fiduciary Funds are never tested for Major status.',
      'the quantitative test is **`10% AND 5%`** on the same element (`Assets+DO, Liab+DI, Rev, or Exp`), not `OR`!',
      'the General Fund is automatically Major regardless of percentages.',
    ],
  },
  {
    chapter: 2, topicId: 'CPA2.4', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'When a state awards a city a **`$400,000` Expenditure-Driven (Reimbursement) Highway Grant** (`reimbursing eligible paving outlays after the city incurs them`), and the city receives a `$400,000` cash advance on May 1 and incurs **`$260,000`** of qualifying paving costs by June 30 year-end, how much **Grant Revenue** is recognized in Year 1?',
    answer: '**`$260,000`** Grant Revenue (`eligibility occurs as qualifying expenditures are incurred`; the unspent `$140,000` cash advance is a Liability / Unearned Revenue!).',
    distractors: [
      '`$400,000` Grant Revenue on May 1 upon cash receipt.',
      '`$0` Grant Revenue until 100% of the highway project finishes in Year 2.',
      'Record `$400,000` as an Other Financing Source.',
    ],
    rationale: 'Under **GASB 33 (*Nonexchange Transactions*)**, **Voluntary / Government-Mandated Expenditure-Driven Grants** have an **eligibility requirement**: revenue (`$260,000`) is recognized **only as qualifying allowable costs are incurred** (under both Full Accrual and Modified Accrual if available!), leaving the unspent `$140,000` cash advance as a **Liability (`Advance from State`)**!',
    wrongReasons: [
      'cash received *before* eligibility requirements (`incurring paving costs`) are met is a Liability, never Revenue.',
      'partial incurrence (`$260k`) satisfies eligibility pro tanto—no need to wait for 100% completion.',
      'intergovernmental grants are **Nonexchange Revenues**, not Other Financing Sources.',
    ],
    verify: () => 400000 - 260000 === 140000,
  },
  {
    chapter: 2, topicId: 'CPA2.4', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Distinguish how a county accounts for `$12,000,000` of **property taxes collected on behalf of independent local school districts** (`which the county Treasurer merely collects and remits within 30 days` — no county administrative trust agreement) versus a **donor endowment whose investment income maintains the county\'s public parks forever (`principal intact`)**!',
    answer: 'School-district pass-through tax collection = **Custodial Fund (`CIPPOE` Fiduciary)**; Public-park perpetual principal fund = **Permanent Fund (`GRaSPP` Governmental)**!',
    distractors: [
      'School tax pass-through = Special Revenue Fund; Public-park endowment = Private-Purpose Trust Fund.',
      'Both belong inside the County General Fund.',
      'School tax pass-through = Internal Service Fund; Public-park endowment = Enterprise Fund.',
    ],
    rationale: 'Under **GASB 84**: resources held temporarily in a purely custodial capacity for other governments/individuals (*not* in a formal trust) belong in a **Custodial Fund (`Fiduciary` — replaced legacy "Agency Fund", and now HAS a Statement of Changes in Fiduciary Net Position!)**; resources whose principal stays intact to benefit **the government\'s own public programs (`public parks`)** belong in a **Permanent Fund (`GRaSPP`)** (`whereas benefiting *private* scholarships/heirs = Private-Purpose Trust!`).',
    wrongReasons: [
      '**Private-Purpose Trust** benefits *external private individuals/orgs*, whereas **Permanent Fund** benefits *public government programs* (`parks/cemeteries/libraries`)!',
      'taxes belonging to independent school districts are not county revenue and cannot inflate the General Fund.',
      'neither is a fee-for-service Proprietary (`SE`) business operation.',
    ],
  },
  {
    chapter: 2, topicId: 'CPA2.4', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Under **GASB 34**, when a city elects the **Modified Approach** for eligible **Infrastructure Assets** (`roads, bridges, tunnels` tracked in an asset management system and maintained at or above a city-established condition level), how are **annual preservation/maintenance outlays** and **depreciation** treated on Government-Wide statements?',
    answer: '**Zero depreciation** is recorded on the infrastructure (`as long as condition levels are met!`), **preservation/maintenance costs are EXPENSED** as incurred, and **capacity additions/improvements** (`widening 2 lanes to 4 lanes`) are **CAPITALIZED**!',
    distractors: [
      'Depreciate roads over 40 years AND expense all lane-widening additions.',
      'Capitalize routine pothole patching and preservation into Infrastructure Assets.',
      'Omit Infrastructure Assets from the Government-Wide Statement of Net Position.',
    ],
    rationale: 'Under the optional **GASB 34 Infrastructure Modified Approach** (disclosed with RSI condition assessments every 3 years + budget-vs-actual maintenance!), infrastructure stays capitalized indefinitely with **`$0` depreciation**, **all preservation/extend-life costs are expensed**, and **only capacity/efficiency additions (`extra lanes`) are capitalized** (`if condition drops below target -> must revert to standard depreciation prospectively!`).',
    wrongReasons: [
      'electing the Modified Approach eliminates annual depreciation while still capitalizing capacity expansions.',
      'under the Modified Approach, even life-extending resurfacing/preservation is *expensed* (substituting for depreciation!).',
      'historical/estimated Infrastructure Assets remain capitalized on the Government-Wide Statement of Net Position.',
    ],
  },
  {
    chapter: 2, topicId: 'CPA2.4', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'In **Government-Wide Financial Statements (`GASB 34`)**, where must a **Discretely Presented Component Unit** (`e.g., a legally separate Housing Authority for which the Primary Government is financially accountable, whose board is NOT substantively the same and does NOT serve the Primary Government exclusively`) be displayed?',
    answer: 'In **separate column(s) to the right** of the Primary Government (`Total Primary Government = Governmental + Business-Type Activities`), **NOT blended** into Governmental Activities!',
    distractors: [
      'Blended directly inside the City General Fund (`Blended Component Unit`).',
      'Omitted completely like Fiduciary Custodial Funds.',
      'Reported only in Management\'s Discussion and Analysis (`MD&A`).',
    ],
    rationale: 'GASB 14/61 Component Units (`legally separate + financially accountable`): **Blended** (`merged into Primary Gov funds`) ONLY when boards are substantively identical + financial benefit/burden OR the unit serves the Primary Government **exclusively** (`like a city building-financing authority`); **all other Component Units (the default!)** use **Discrete Presentation** in **separate rightmost column(s)** on Government-Wide statements!',
    wrongReasons: [
      'Blending applies strictly when the component unit is essentially part of the primary government (`same board + financial burden OR exclusive service to PG`).',
      'financially accountable Component Units are required on the face of Government-Wide statements.',
      'MD&A is Required Supplementary Information (`RSI`), not a substitute for discrete column presentation.',
    ],
  },
  {
    chapter: 2, topicId: 'CPA2.4', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Where do **Required Budgetary Comparison Schedules** (`Original Budget, Final Budget, and Actual on Budgetary Basis` for the **General Fund** and each **Major Special Revenue Fund** with a legally adopted annual budget) appear in a state/local Annual Comprehensive Financial Report (`ACFR`), and what makes up the **3 main sections of an ACFR**?',
    answer: 'Budgetary Comparisons go in **Required Supplementary Information (`RSI`)** (or optionally as basic financial statements); the **3 ACFR sections** are **1. Introductory, 2. Financial (`MD&A + Basic FS + Notes + RSI`), and 3. Statistical**.',
    distractors: [
      'Budgetary Comparisons are required for Capital Projects, Debt Service, and Enterprise Funds in RSI.',
      'MD&A goes after the Notes inside the Statistical Section.',
      'Only Final Budget is shown; Original Budget is omitted.',
    ],
    rationale: 'GASB 34 requires Budgetary Comparisons (`showing BOTH Original AND Final Budgets + Actual!`) **strictly for the General Fund and Major Special Revenue Funds** (placed in **RSI** after the Notes, or as a Basic Statement), while **MD&A** always **precedes** the Basic Financial Statements inside the **Financial Section** (`Introductory -> Financial -> Statistical`)!',
    wrongReasons: [
      'GASB RSI budgetary comparisons apply *only* to the General Fund and Major Special Revenue Funds (`not Debt Service, Capital Projects, or Enterprise`).',
      '**MD&A** sits at the very *front* of the Financial Section (`RSI` ahead of the Basic Financial Statements!).',
      'GASB explicitly mandates displaying **both** the Original adopted budget and Final amended budget.',
    ],
  },
  {
    chapter: 2, topicId: 'CPA2.4', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'When a city\'s **General Fund** pays **`$85,000`** to the city\'s **Internal Service Motor-Pool Fund** as a fair-value billing for actual police-car fuel and repairs consumed during the year (**Interfund Services Provided and Used** — reciprocal), how does each fund record the `$85,000`?',
    answer: 'General Fund records **`$85,000` Operating `Expenditures`** (`NOT Transfer Out!`); Internal Service Fund records **`$85,000` Operating `Revenues`** (`NOT Transfer In!`).',
    distractors: [
      'General Fund records `Other Financing Uses — Transfer Out`; Internal Service records `Transfer In`.',
      'General Fund records a `$85,000` Loan Payable (`Due to Internal Service Fund`).',
      'Both funds eliminate the `$85,000` on their fund-level statements.',
    ],
    rationale: 'Distinguish GASB\'s **reciprocal vs nonreciprocal** interfund activity: **Interfund Services Provided and Used** (`buying water/electricity/fleet maintenance from an Enterprise or Internal Service Fund at quasi-external arm\'s-length rates`) are recorded just like external vendor bills—**`Expenditures` in `GRaSPP` and `Operating Revenues` in `SE`** (`whereas nonreciprocal subsidies are Transfers Out / Transfers In`)!',
    wrongReasons: [
      '`Transfers Out / In` apply to *nonreciprocal* interfund subsidies without equivalent goods/services.',
      'cash was paid for consumed services (`not an interfund loan`).',
      'fund statements show the full `$85k` expenditure/revenue (`internal ISF profit is adjusted only during Government-Wide consolidation!`).',
    ],
  },

  // ================= CPA2.5 (15 items) =================
  {
    chapter: 2, topicId: 'CPA2.5', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Under **ASU 2016-14 (`ASC 958`)**, what are the **exact three required basic financial statements** for ALL private **Not-for-Profit (`NFP`)** organizations—and how are expenses required to be analyzed?',
    answer: '1. **Statement of Financial Position**, 2. **Statement of Activities**, and 3. **Statement of Cash Flows** — PLUS **ALL NFPs** must present an analysis of expenses by **BOTH Nature (`salaries, rent, depreciation`) AND Function (`Program Services vs Management & General + Fundraising`)**!',
    distractors: [
      'Only Voluntary Health & Welfare Organizations present Functional Expenses (`legacy pre-2018 rule!`).',
      'NFPs report three Net Asset classes: Unrestricted, Temporarily Restricted, and Permanently Restricted.',
      'NFPs use Modified Accrual accounting with Encumbrances.',
    ],
    rationale: '`ASU 2016-14` modernized **ASC 958**: (1) collapsed `3` old classes into **2 Net Asset classes** (`Without Donor Restrictions` & `With Donor Restrictions`), (2) required **ALL NFPs** (not just VHWOs!) to report **Expenses by Nature × Function** (on the face, as a separate Statement of Functional Expenses, or in a schedule in the notes), and (3) mandated **quantitative + qualitative Liquidity & Availability footnote disclosures**!',
    wrongReasons: [
      '`ASU 2016-14` extended mandatory Nature × Function expense reporting to **every** NFP (`hospitals, colleges, museums, charities`).',
      '`Temporarily` and `Permanently Restricted` were merged into **`Net Assets With Donor Restrictions`**.',
      'private NFPs follow **Full Accrual FASB U.S. GAAP (`ASC 958`)**, never GASB Modified Accrual.',
    ],
  },
  {
    chapter: 2, topicId: 'CPA2.5', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Mercy Clinic (`a private NFP`) begins the year with `$400,000` Net Assets Without Donor Restrictions and `$200,000` Net Assets With Donor Restrictions. During the year:\n- Unrestricted patient & gala revenues = `$750,000`\n- Donor contributes `$150,000` restricted strictly to diabetic eye screenings\n- Clinic spends **`$110,000`** conducting diabetic eye screenings (`plus $590,000 general clinic & admin costs = $700,000 total expenses`)\n- Board votes to designate `$90,000` of surplus for a future van.\nCompute **Ending Net Assets Without Donor Restrictions** and **Ending Net Assets With Donor Restrictions**!',
    answer: 'Without Donor Restrictions = **`$560,000`** (`$400k + $750k + $110k released - $700k ALL expenses`; `$90k` board vote stays inside Without!); With Donor Restrictions = **`$240,000`** (`$200k + $150k - $110k released`).',
    distractors: [
      'Without = `$470,000`; With = `$330,000` (`wrongly moving the $90,000 Board designation into With Donor Restrictions!`).',
      'Without = `$560,000`; With = `$350,000` (`forgetting to release $110,000 when eye-screening purpose was satisfied`).',
      'Report the `$110,000` eye-screening expense directly as a deduction in the With Donor Restrictions column (`leaving Without misstated`).',
    ],
    rationale: 'Walk both ASC 958 columns:\n1. **With Donor Restrictions**: `$200k Beg + $150k Donor Gift - $110k Net Assets Released from Restrictions = $240,000` (`zero expenses appear in this column!`).\n2. **Without Donor Restrictions**: `$400k Beg + $750k Unrestricted Rev + $110k Released from Restrictions - $700k (100% of Expenses!) = $560,000` (`of which $90k is disclosed as Board-Designated inside Without Donor Restrictions!`).',
    wrongReasons: [
      'internal Board designations NEVER enter `With Donor Restrictions` (`only external donors restrict!`).',
      'incurring `$110,000` on diabetic eye screenings satisfies the donor purpose restriction (`releasing $110k`).',
      'all NFP expenses are reported exclusively in **Net Assets Without Donor Restrictions**.',
    ],
    verify: () => (400000 + 750000 + 110000 - 700000 === 560000) && (200000 + 150000 - 110000 === 240000),
  },
  {
    chapter: 2, topicId: 'CPA2.5', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Evaluate which of the following three **Donated Services** to a Habitat-style NFP charity are recognized at Fair Value (`Dr Expense / Cr Contribution Revenue`) under **ASC 958-605 (`SOME` rule)**:\n1. Licensed **master electrician** donates `80 hours` (`FV = $8,000`) wiring a family home being constructed by the NFP\n2. **CPA firm** donates the NFP\'s required annual financial-statement audit (`FV = $14,000`)\n3. `40` enthusiastic **college students** donate `400 hours` (`valued at $15/hr = $6,000`) handing out flyers at a park (`not enhancing a nonfinancial asset, no licensed specialized skill`).',
    answer: 'Recognize **`#1 ($8,000)` and `#2 ($14,000)` = `$22,000` total** (`#1` enhances a nonfinancial asset AND is a specialized skill; `#2` is a specialized professional skill otherwise purchased); recognize **`$0` for `#3`** (disclose volunteer hours in notes only!).',
    distractors: [
      'Recognize all `$28,000` (`including $6,000 flyer distribution`) as Contribution Revenue and Expense.',
      'Recognize `$0` for all three because no cash changed hands (`Net Asset impact = $0`).',
      'Recognize `#2` (`$14,000` CPA audit) only and ignore `#1` (`$8,000` wiring).',
    ],
    rationale: 'Even though `Dr Expense / Cr Contribution Revenue` nets to `$0` change in Net Assets (`except #1, which Dr Construction-in-Progress Asset $8,000 / Cr Contribution Revenue -> +$8,000 Net Assets!`), gross revenues and program ratios change materially! Under **ASC 958**, recognize donated services ONLY if they **(A) create/enhance a nonfinancial asset (`#1` building!)** OR **(B) require Specialized skills performed by individuals possessing those skills and would Otherwise be purchased (`#1` & `#2`)**; `#3` general volunteering is **not recognized (`$0`)**!',
    wrongReasons: [
      'general non-specialized volunteer flyer distribution (`#3`) fails `SOME` and may NOT be recorded as revenue/expense.',
      'ASC 958 *mandates* Fair-Value recognition when `SOME` criteria hold (`and #1 increases nonfinancial assets by +$8k!`).',
      '`#1` satisfies *both* nonfinancial asset enhancement and specialized trade skill (`capitalize Dr Building $8k / Cr Contribution Rev $8k`).',
    ],
    verify: () => 8000 + 14000 === 22000,
  },
  {
    chapter: 2, topicId: 'CPA2.5', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A philanthropist hands an NFP a **`$500,000` check** on November 1 under a grant agreement stating: *"The NFP must vaccinate at least `5,000` rural patients by June 30 (`measurable performance barrier`), OR any unapplied funds **must be returned** to the donor (`right of return`)."* By December 31 year-end, `1,800` patients have been vaccinated (`no partial milestone release—5,000 all-or-nothing threshold`). How is the `$500,000` reported on December 31?',
    answer: 'As a **`$500,000` Refundable Advance Liability** (`$0` Contribution Revenue — **Conditional Contribution** under `ASU 2018-08` has BOTH a measurable barrier AND a right of return!).',
    distractors: [
      '`$500,000` Contribution Revenue With Donor Restrictions on November 1.',
      '`$180,000` Contribution Revenue (`1,800 / 5,000`) and `$320,000` Refundable Advance.',
      '`$500,000` Contribution Revenue Without Donor Restrictions.',
    ],
    rationale: 'Under **`ASU 2018-08` (`ASC 958-605`)**, a contribution is **Conditional** when the agreement contains **BOTH (1) a Donor-Imposed Barrier** (`all-or-nothing 5,000-patient threshold`, *not* mere routine reporting!) **AND (2) a Right of Return / Release from Promisor\'s Obligation**! Cash received on a **Conditional Contribution** stays in a **`Refundable Advance` Liability (`$0` revenue)** until the `5,000`-patient barrier is overcome!',
    wrongReasons: [
      'recognizing `$500k` With Donor Restrictions applies to *Unconditional* restricted gifts (purpose restriction with *no* barrier/return), not *Conditional* grants!',
      'when the donor stipulates an all-or-nothing `5,000` threshold (`rather than $100 per patient`), the barrier is not overcome at `1,800`.',
      'conditional cash advances are liabilities until earned.',
    ],
  },
  {
    chapter: 2, topicId: 'CPA2.5', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'On an NFP\'s **Statement of Cash Flows (`ASC 958 & ASC 230`)**, a donor gives **`$1,000,000` cash** explicitly restricted by the donor to **construct a new pediatric surgical wing** (`or permanently fund an endowment`). In which section of the Statement of Cash Flows MUST that `$1,000,000` cash receipt be reported?',
    answer: '**Cash Flows from Financing Activities** (`donor-restricted cash for long-term purposes—buildings or endowments—is ALWAYS Financing, while buying the building goes in Investing!`).',
    distractors: [
      'Cash Flows from Operating Activities (`because contribution revenue appears on the Statement of Activities`).',
      'Cash Flows from Investing Activities (`netting directly against the surgical wing construction cost`).',
      'Supplemental Non-Cash Disclosures.',
    ],
    rationale: 'Classic CPA NFP Cash-Flow trap (`ASC 230-10-45-14`): **unrestricted** cash gifts and **short-term program-restricted** cash gifts go to **Operating Cash Flows**, BUT **cash contributions donor-restricted for LONG-TERM purposes** (`acquiring PP&E, building a wing, or permanent endowment corpus`) MUST be classified as **Financing Cash Inflows** (`and subtracted out of Indirect Operating adjustments so they aren\'t double-counted!`)!',
    wrongReasons: [
      'leaving long-term building/endowment gifts in Operating Cash Flow violates ASC 230 (they cannot be used for current operations!).',
      'receiving donor capital is Financing (`issuing capital`), whereas spending the cash to build the wing is Investing.',
      '`$1,000,000` was received in cash.',
    ],
  },
  {
    chapter: 2, topicId: 'CPA2.5', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Private University (`NFP`) bills **`$20,000,000` Gross Tuition** for the Fall semester, awards **`$4,500,000` of institutional merit/need Tuition Scholarships** (`no work/service required by students!`), and awards **`$800,000` of Graduate Teaching Assistant (`GTA`) tuition waivers** (` strictly in exchange for teaching undergraduate labs!`). How much **Net Tuition Revenue** and **Instructional Compensation Expense** does Private University report?',
    answer: '**Net Tuition Revenue = `$15,500,000`** (`$20.0M - $4.5M non-service scholarships ONLY!`; the `$800k` GTA waiver stays in Tuition Revenue AND is recorded as **`$800,000` Instructional Compensation Expense**!).',
    distractors: [
      'Net Tuition Revenue = `$14,700,000` (`deducting both $4.5M scholarships and $800k GTA waivers`) and `$0` Expense.',
      'Gross Tuition Revenue = `$20,000,000` and `$5,300,000` Bad Debt Expense.',
      'Net Tuition Revenue = `$20,000,000` and `$4,500,000` Fundraising Expense.',
    ],
    rationale: 'Under **ASC 958-605 / ASC 606**:\n- **No-service scholarships / financial aid (`$4,500,000`)** are **price concessions (`contra-revenue`)** reducing Gross Tuition directly (`$20.0M - $4.5M = $15.5M`)—never Bad Debt or Expense!\n- **Service-required GTA / employee waivers (`$800,000`)** represent **payment for employee teaching services**: keep `$800,000` inside Net Tuition Revenue AND record **`$800,000` Compensation Expense**!',
    wrongReasons: [
      'deducting `$800k` GTA waivers from tuition understates both tuition earned and the true labor cost of teaching labs!',
      'planned scholarships are price concessions (`contra-revenue`), NEVER Bad Debt / Credit Loss Expense (`Bad Debt applies only to billed amounts students promised to pay and defaulted on!`).',
      'scholarships are contra-revenue, not Fundraising Expense.',
    ],
    verify: () => 20000000 - 4500000 === 15500000,
  },
  {
    chapter: 2, topicId: 'CPA2.5', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Charity Hospital (`NFP`) provides health services with standard gross charges of **`$12,000,000`**, subject to **`$4,200,000` of Medicare/Insurance Contractual Adjustments**, **`$900,000` of Charity Care** (`provided to qualifying indigent patients where the hospital NEVER expected or pursued payment`), and **`$300,000` of implicit price concessions / uncollectible self-pay balances**. What **Net Patient Service Revenue** appears on the Statement of Activities, and how is the **`$900,000` Charity Care** reported?',
    answer: '**Net Patient Service Revenue = `$6,600,000`** (`$12.0M - $4.2M contractual - $900k charity excluded - $300k implicit concession`); **Charity Care is excluded from both Revenue and Expense**, with management\'s **cost** of providing Charity Care disclosed in the notes!',
    distractors: [
      'Net Patient Service Revenue = `$7,500,000` with `$900,000` Charity Care reported as Operating Expense.',
      'Net Patient Service Revenue = `$12,000,000` with `$5,400,000` Bad Debt Expense.',
      'Charity Care is disclosed in footnotes at `$900,000` gross retail billing rates (`ASU 2010-24 requires COST, not retail charges!`).',
    ],
    rationale: 'Hospital healthcare accounting (`ASC 954`): 1. **Charity Care (`$900k`)** has zero payment expectation from Day 1, so it is **never recognized as revenue or receivables**—and footnote disclosure reports the **direct & indirect COST** of providing charity care (`NOT inflated $900k chargemaster retail rates!`). 2. **Contractual adjustments (`$4.2M`)** and **ASC 606 implicit price concessions (`$300k`)** directly reduce **Net Patient Service Revenue (`$6,600,000`)**!',
    wrongReasons: [
      'Charity Care is excluded from revenue altogether (`never grossed up as Revenue + Charity Expense`).',
      'insurance contractual discounts (`$4.2M`) were never collectible under insurer contracts and reduce revenue directly.',
      '`ASU 2010-24` specifically requires disclosing Charity Care in footnotes at **estimated COST**, not retail billing charges!',
    ],
    verify: () => 12000000 - 4200000 - 900000 - 300000 === 6600000,
  },
  {
    chapter: 2, topicId: 'CPA2.5', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A donor gives `$250,000` cash to **United Way (`Recipient / Intermediary NFP`)** instructing United Way to forward the funds to **Local Food Bank (`Beneficiary`)**. Contrast how United Way records the `$250,000` when (Case 1) the donor **does NOT grant Variance Power** (`and the two NFPs are not financially interrelated`) vs (Case 2) the donor explicitly **GRANTS United Way Variance Power** (`unilateral power to redirect the gift to another charity`)!',
    answer: '**Case 1 (`No Variance Power` — Agent)**: record a **`$250,000` Liability (`Due to Beneficiary`)** (`$0` Contribution Revenue!); **Case 2 (`Variance Power Granted`)**: record **`$250,000` Contribution Revenue** (`With Donor Restrictions`)!',
    distractors: [
      'Case 1 = Contribution Revenue; Case 2 = Refundable Liability (`reversed!`).',
      'Both Case 1 and Case 2 record `$250,000` Contribution Revenue.',
      'Both Case 1 and Case 2 record `$250,000` Liabilities.',
    ],
    rationale: 'Under **ASC 958-605 (*Transfers of Assets to an NFP That Raises or Holds Contributions for Others*)**: without **Variance Power** (or financial interrelatedness), the intermediary is a mere **pass-through Agent** (`Dr Cash / Cr Liability $250k`); **Variance Power** gives the intermediary discretion over who gets the funds -> **`Cr Contribution Revenue $250k`**!',
    wrongReasons: [
      'this reverses Agency (`Liability`) and Variance Power (`Contribution Revenue`).',
      'recording revenue in Case 1 double-counts donations at both United Way and Local Food Bank.',
      'granting Variance Power overrides agency pass-through liability.',
    ],
  },
  {
    chapter: 2, topicId: 'CPA2.5', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Under **ASU 2016-14 (`ASC 958-205`)**, an donor-restricted endowment (`original corpus = $1,000,000`) suffers a severe stock-market drop so its year-end Fair Value falls to **`$890,000`** (`$110,000` **"underwater" endowment**!). In which Net Asset class MUST that `($110,000)` underwater endowment loss be reported?',
    answer: 'Entirely inside **`Net Assets With Donor Restrictions`** (`reducing the endowment\'s With Donor Restrictions balance from $1,000,000 down to $890,000` — NEVER reducing Without Donor Restrictions!).',
    distractors: [
      'Inside `Net Assets Without Donor Restrictions` (`that was the OLD pre-ASU 2016-14 rule!`).',
      'As a `$110,000` Current Liability Payable to the Donor.',
      'Inside Other Comprehensive Income (`NFPs do not use OCI!`).',
    ],
    rationale: 'Major **`ASU 2016-14` change**: previously, underwater endowment deficits hit *Unrestricted* Net Assets; under **current `ASC 958`**, **underwater endowment losses (`-$110,000`) stay 100% inside `Net Assets With Donor Restrictions`** (`carrying the fund at $890,000`, with footnote disclosure of original `$1.0M` gift, `$890k` FV, and `$110k` deficiency)!',
    wrongReasons: [
      'charging *Unrestricted* Net Assets for underwater endowments was repealed by `ASU 2016-14`!',
      'market depreciation on an endowment investment does not create a debt owed back to the donor.',
      'private non-healthcare NFPs report Statement of Activities changes in Net Assets rather than corporate AOCI.',
    ],
    verify: () => 1000000 - 890000 === 110000,
  },
  {
    chapter: 2, topicId: 'CPA2.5', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Under **`ASU 2016-14` (`ASC 958`)**, when a donor contributes `$800,000` restricted to buying MRI equipment, and the NFP **purchases and places the `$800,000` MRI into service** (`absent an explicit donor stipulation requiring restriction over the MRI\'s 8-year life`), **when** is the `$800,000` released from `With Donor Restrictions` into `Without Donor Restrictions`?',
    answer: '**100% (`$800,000`) is released IMMEDIATELY when the MRI is placed in service** under the **Placed-in-Service Approach** (`the legacy over-time implied-restriction option was ELIMINATED!`).',
    distractors: [
      'Release `$100,000/yr` over 8 years matching depreciation (`legacy pre-2018 implied-time option!`).',
      'Never release the `$800,000` until the MRI is scrapped in Year 8.',
      'Release `$800,000` on Day 1 when cash arrives before buying the MRI.',
    ],
    rationale: '`ASU 2016-14` **mandated the Placed-in-Service Approach** (abolishing the old implied-time-restriction option!): unless the donor *explicitly* stipulated maintaining the restriction over the asset\'s life, **placing the long-lived asset in service satisfies the donor restriction 100% on that date** (`releasing $800,000 to Without Donor Restrictions`, where future `$100k/yr` depreciation is also recorded)!',
    wrongReasons: [
      'releasing ratably over depreciation (`implied time restriction`) was explicitly abolished by `ASU 2016-14`!',
      'waiting until retirement delays satisfied restriction release by 8 years.',
      'before the MRI is bought and placed in service, the purpose restriction is not yet satisfied.',
    ],
  },
  {
    chapter: 2, topicId: 'CPA2.5', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'An NFP mails `100,000` direct-mail brochures costing **`$90,000`** that blend a genuine educational guide ("5 Warning Signs of Stroke + Immediate 911 Action Steps") with a fundraising donation slip (**Joint Costs, `ASC 958-720`**). Which **three criteria (`Purpose, Audience, Content — PAC`)** MUST ALL be met to allocate part of the `$90,000` to **Program Services** (`rather than charging 100% to Fundraising`)?',
    answer: '**P**urpose (`accomplishes a bona fide program/management function—e.g., calls audience to specific health action beyond donating`), **A**udience (` NOT selected primarily on ability/likelihood to donate!`), and **C**ontent (`calls for specific program action`). If **ANY ONE** fails -> **100% (`$90,000`) is Fundraising Expense**!',
    distractors: [
      'Meeting ANY ONE of Purpose, Audience, or Content allows allocating 50% to Program Services.',
      'Selecting the mailing list solely from prior $1,000+ wealthy donors passes the Audience criterion.',
      'Joint mailings are always allocated 100% to Program Services.',
    ],
    rationale: 'Charity watchdogs scrutinize `Program % vs Fundraising %`: **ASC 958-720** enforces a strict **3-for-3 (`PAC`: Purpose + Audience + Content)** gate! Notably, if the mailing list was chosen based on **prior donor history or wealth (`ability/likelihood to contribute`)**, the **Audience criterion FAILS** (rebuttably presumed failed!) and **100% of the `$90,000` MUST be reported as Fundraising Expense**!',
    wrongReasons: [
      '`PAC` is an **ALL THREE (`AND`)** requirement—failing even one forces 100% Fundraising classification.',
      'targeting wealthy/prior donors *fails* the Audience criterion!',
      '100% Program allocation is never allowed when a fundraising appeal is included.',
    ],
  },
  {
    chapter: 2, topicId: 'CPA2.5', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An Art Museum (`NFP`) receives a donated 18th-century oil painting (`Fair Value = $2,000,000`) that meets **ASC 958-360 Collection** criteria: (1) held for public exhibition/education/research (not financial gain), (2) protected, cared for, and preserved, and (3) subject to an organizational policy requiring proceeds from any sale of collection items to be used for **new collection acquisitions OR direct care of existing collections**. If the Museum\'s accounting policy is **NOT to capitalize collections**, how is the `$2,000,000` painting gift recorded?',
    answer: '**`$0` Asset and `$0` Contribution Revenue** recognized (`disclose the collection policy and contributed works in the footnotes; purchased works would be reported as decreases in Net Assets!`).',
    distractors: [
      'Mandatory capitalization at `$2,000,000` depreciated over 20 years.',
      'Recognize `$2,000,000` Contribution Revenue and `$2,000,000` Depreciation on Day 1.',
      'Collections cannot qualify if proceeds fund direct care of existing artifacts.',
    ],
    rationale: 'Under **ASC 958-360 (`updated by ASU 2019-03` to include *direct care* of existing collections alongside acquiring new items!)**, museums/historical societies meeting all 3 Collection criteria may elect: (1) capitalize all, (2) capitalize prospective only, OR **(3) capitalize NONE (`$0` asset & `$0` contribution revenue for donated art, with comprehensive footnote disclosure)**!',
    wrongReasons: [
      'ASC 958 explicitly permits electing non-capitalization for qualifying museum collections (and historical treasures with extraordinarily long preserved lives aren\'t depreciated over 20 yrs).',
      'donated non-capitalized collections record neither revenue nor Day-1 expense.',
      '`ASU 2019-03` explicitly aligned FASB with museum ethics to permit using deaccession proceeds for **direct care of existing collections**!',
    ],
  },
  {
    chapter: 2, topicId: 'CPA2.5', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'On December 1 Year 1, Donor signs an **unconditional written multi-year pledge** promising to pay **`$100,000` per year at the end of Years 2, 3, and 4** (`$300,000` gross, unrestricted as to purpose; `Present Value @ 5% risk-adjusted discount rate = $272,325`). In which Net Asset class and at what dollar amount is this pledge recognized on **December 1 Year 1**?',
    answer: 'Recognize **`$272,325` Contribution Revenue in `Net Assets With Donor Restrictions`** (`multi-year pledges carry an **implied TIME restriction** until each future year arrives!`).',
    distractors: [
      '`$272,325` in `Net Assets Without Donor Restrictions` (`ignoring the implied time restriction!`).',
      '`$300,000` undiscounted in `Net Assets With Donor Restrictions`.',
      '`$0` until cash checks arrive in Years 2, 3, and 4.',
    ],
    rationale: 'Two classic ASC 958 multi-year pledge rules: 1. Unconditional pledges due **> 1 year** in the future are measured at **Present Value (`$272,325`, net of uncollectible allowance)** (`discount amortization in Years 2–4 is recorded as **Contribution Revenue**, NOT Interest Income!`). 2. Even when the donor states no *purpose* restriction, future-year pledges carry an **implied TIME restriction** -> **`Net Assets With Donor Restrictions`** until due!',
    wrongReasons: [
      'unconditional promises due in *future periods* always carry an implied time restriction (`With Donor Restrictions`) unless the donor explicitly specifies current-period intent.',
      'pledges due > 1 year must be discounted to Present Value (`$272,325`).',
      'unconditional written promises to give are recognized immediately on the pledge date, not cash basis.',
    ],
    verify: () => Math.round(100000 * ((1 - 1.05 ** -3) / 0.05)) === 272325,
  },
  {
    chapter: 2, topicId: 'CPA2.5', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Under **ASC 958-320**, how does a private **Not-for-Profit (`NFP`)** account for `$40,000` of **investment advisory & custodial management fees** incurred on its endowment portfolio (`earning $190,000 gross dividends & realized/unrealized gains`)?',
    answer: '**Net internal and external direct investment expenses (`$40,000`) directly against Investment Return** on the Statement of Activities (`reporting **$150,000` Net Investment Return**, WITHOUT disclosing the `$40,000` fee amount separately!).',
    distractors: [
      'Report `$190,000` Gross Investment Return and include `$40,000` inside Management & General Expenses (`legacy pre-ASU 2016-14 option!`).',
      'Report `$40,000` inside Fundraising Expenses.',
      'Capitalize `$40,000` into the Endowment Principal permanently.',
    ],
    rationale: '`ASU 2016-14` standardized NFP investment reporting: **direct internal (e.g., CIO salary devoted to managing portfolio) AND external custodial/advisory investment fees (`$40,000`) MUST be netted directly against Investment Return (`$190k - $40k = $150,000 Net Investment Return`)**—and `ASU 2016-14` **eliminated** separate disclosure of netted investment expenses!',
    wrongReasons: [
      'reporting direct investment fees in M&G Expenses was prohibited by `ASU 2016-14` to improve comparability across NFPs using mutual funds vs separate managers.',
      'portfolio management fees are never Fundraising Expenses.',
      'fees reduce net investment return rather than inflating cost basis.',
    ],
    verify: () => 190000 - 40000 === 150000,
  },
  {
    chapter: 2, topicId: 'CPA2.5', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'In an NFP\'s **Liquidity and Availability Footnote Disclosure (`ASU 2016-14`, `ASC 958-210`)**, what two complementary pieces of information MUST every NFP provide to financial-statement users?',
    answer: '(1) **Qualitative** information on how the NFP manages liquid resources (`lines of credit, reserves`) to meet general cash needs over **1 year**, AND (2) **Quantitative** availability of financial assets at the balance-sheet date (`subtracting donor restrictions, collateral locks, & board designations`) available for general expenditures within **1 year**!',
    distractors: [
      'A 10-year actuarial projection of donor mortality rates only.',
      'Only the total balance of PP&E land and buildings.',
      'A list of individual donor home addresses and net worth.',
    ],
    rationale: 'Because `Net Assets Without Donor Restrictions` often includes illiquid **buildings/PP&E** and **board-designated endowments**, `ASU 2016-14` mandated both **qualitative** liquidity management policies AND a **quantitative** reconciliation showing exact **liquid financial assets available to meet general cash expenditures within 1 year** of the balance-sheet date!',
    wrongReasons: [
      'liquidity disclosures focus on **1-year** available financial assets, not 10-year mortality tables.',
      'illiquid PP&E cannot pay next month\'s payroll—the disclosure specifically isolates *financial assets*!',
      'donor privacy precludes listing personal home addresses in GAAP footnotes.',
    ],
  },
];

module.exports = { CPA_ITEMS_FAR2 };
