#!/usr/bin/env node
'use strict';

// Uniform CPA Core Foundations (FAR, AUD & REG) Native Study Layers:
// 4 quick-reference cards, 30 glossary terms, 6 misconception playbooks,
// 4 unique unscored CPA Task-Based Simulation (TBS) Workshops, 20 flashcards (back >= 80c),
// 4 memory aids, 20 topic diagnostic routes, 10 study sessions, 4 spaced review plans,
// 4 unit review routes, 3 review ladders, and 3 timed practice forms.

const { CPA_DOMAINS, chapterReferences } = require('./cpa_core_blueprint.cjs');

function buildQuickReferenceCards() {
  const specs = [
    {
      title: 'FAR I: Revenue (ASC 606), Inventory/PP&E, Effective-Interest Bonds & ASC 842 Leases',
      formulas: [
        'ASC 606 Allocation: `Allocated_i = Transaction_Price * (SSP_i / Sum_SSPs)`; Cost-to-Cost `% = Costs_to_Date / Total_Est_Costs` (`Expected Loss = 100% immediate!`).',
        'DDB = `(2 / N) * Beginning_BV` (salvage floor); SYD = `(Remaining_Yrs / [N*(N+1)/2]) * (Cost - Salvage)`; Impairment: `BV > Undisc_CF -> Loss = BV - FV`.',
        'Effective Interest: `Int_Exp = Beg_CV * Market_Rate`; `Cash = Face * Stated_Rate`; `New_CV = Beg_CV + Discount_Amort (- Premium_Amort)`.',
      ],
      decisionRules: [
        'Investments: **AFS Debt** unrealized G/L -> **OCI**; **Trading Debt & All Marketable Equity (`ASC 321`)** unrealized G/L -> **Net Income**!',
        'Inventory: **FIFO / Weighted-Avg** -> Lower of Cost or NRV (`Selling - Disposal`); **LIFO / Retail** -> Lower of Cost or Market (middle of RC, NRV, NRV-Profit).',
        'ASC 842 Lessee (`> 12m`): **Both Finance (`OWNES`) & Operating** record `ROU Asset` + `Lease Liability = PV(payments)`; Operating = single straight-line expense.',
        'ASC 450 Contingencies: accrue **Probable + Estimable** (`low end` of equally likely U.S. GAAP range!); **never** accrue gain contingencies.',
        'ASC 740 Deferred Tax: `Temp_Diff * Enacted_Future_Rate` (`MACRS > Book -> DTL`; `Warranty/Bad Debt -> DTA`); Permanent diffs (`muni, fines`) = `0` DTA/DTL.',
      ],
      cautions: [
        'Bond issuance costs under U.S. GAAP are a **contra-liability** reducing net bond carrying value (never an intangible asset).',
        'U.S. GAAP **prohibits** reversing/writing back a previously recognized ASC 360 impairment loss on PP&E held for use.',
      ],
      checklist: [
        'Check whether lease payments occur at **end of year (Ordinary Annuity)** or **beginning of year / inception (Annuity Due)** before discounting!',
        'Verify `Semiannual` (`rate / 2, periods * 2`) vs `Annual` bond compounding.',
      ],
    },
    {
      title: 'FAR II: Equity, Basic/Diluted EPS, Cash Flows (ASC 230), Ratios & Gov/NFP',
      formulas: [
        'Basic EPS = `(Net_Income - Preferred_Divs) / WA_Common_Shares`; Options Diluted = `N - (N * Strike / Avg_Market_Price)`; Bonds = `+ Int*(1 - t) / New_Shares`.',
        'Indirect Operating CF = `NI + Depr/Amort + Losses - Gains - ΔOp_Curr_Assets + ΔOp_Curr_Liabilities`.',
        'Quick Ratio = `(Cash + Mkt_Sec + Net_AR) / CL` (`excludes Inventory & Prepaids!`); DuPont ROE = `Net_Margin * Asset_Turnover * Equity_Multiplier`.',
      ],
      decisionRules: [
        'Stock Dividends: **Small (`< 20–25%`)** reduces Retained Earnings at **Fair Value**; **Large (`> 20–25%`)** reduces Retained Earnings at **Par Value**.',
        'Equity Method (`20–50%`): `Inv = Cost + %NI - %Dividends - %FV_Amort` (`dividends reduce Investment, never Dividend Income!`).',
        'ASC 230 GAAP Cash Flows: **Interest Paid, Interest Received, & Dividends Received = Operating**; **Dividends Paid = Financing**!',
        'GASB Funds: **`GRaSPP` (`Gov`)** = Modified Accrual (`Expenditures`, no fixed assets/LT debt, `N-R-C-A-U`); **`SE` (`Prop`) & `CIPPOE` (`Fid`)** = Full Accrual (`exclude CIPPOE` from Gov-Wide!).',
        'ASC 958 NFP: **2 Net Asset classes** (`Without` vs `With Donor Restrictions`); **Board-designated = Without**; **100% of Expenses = Without**!',
      ],
      cautions: [
        'Drop any convertible bond or preferred stock whose incremental per-share ratio exceeds Basic EPS (**anti-dilutive**)!',
        'Corporations **never** recognize income-statement gains or losses when buying, reissuing, or retiring their own Treasury Stock.',
      ],
      checklist: [
        'Apply stock splits and stock dividends **retroactively** to the start of the earliest comparative EPS period.',
        'Check ASC 855 Subsequent Events: condition existed at BS date -> **Adjust (`Type 1`)**; arose after BS date -> **Disclose Only (`Type 2`)**.',
      ],
    },
    {
      title: 'AUD: Independence/SOX, Audit Risk (`DR`), COSO Assertions, Sampling & Opinions',
      formulas: [
        'Audit Risk Model: `AR = IR * CR * DR` -> **`Acceptable DR = AR / (IR * CR)`** (`RMM up -> Acceptable DR down -> Substantive N-T-E UP!`).',
        'Attribute Sampling: `Upper_Deviation_Rate (UDR) = (Deviations / n) + Allowance_for_Sampling_Risk` (`rely if UDR <= Tolerable_Rate`).',
        'MUS (`PPS`): `Interval = Total_BV / n`; if `BV < Interval`: `Proj = ((BV - AV) / BV) * Interval`; if `BV >= Interval`: `Exact = BV - AV`.',
      ],
      decisionRules: [
        'Independence: **Zero tolerance** on Covered Member **direct financial interests**; **SOX Issuers**: `5-yr` partner rotation, `1-yr` cooling-off, Audit Committee pre-approval.',
        'Assertions: **Vouching (`GL -> Source Doc`)** tests **Existence / Occurrence** (overstatement); **Tracing (`Source Doc -> GL`)** tests **Completeness** (understatement).',
        'Analytical Procedures: **Mandatory** in **Planning** and **Overall Final Review** (`optional` as substantive tests).',
        'Opinion `2×2`: **GAAP Departure** -> `Qualified` (material) / **`Adverse`** (pervasive); **Scope Limitation** -> `Qualified` (material) / **`Disclaimer`** (pervasive / refused Rep Letter!).',
        'SSARS Non-Issuer: **Prep** (no report/assurance) | **Comp** (report, no assurance, indep optional w/ disclosure) | **Review** (inquiry + analytics = **Limited assurance**, indep required).',
      ],
      cautions: [
        'In a public issuer integrated audit (`PCAOB AS 2201`), even **one Material Weakness** requires an **Adverse Opinion on ICFR** (even if substantive adjustments allow an Unmodified FS opinion!).',
        'Successor auditors **must** obtain **client permission** before contacting the predecessor auditor (`refusal -> generally decline`).',
      ],
      checklist: [
        'Search for **Unrecorded Liabilities (`Completeness`)** by inspecting **post-year-end cash disbursements** and unmatched receiving reports.',
        'Include **Critical Audit Matters (`CAMs`)** on PCAOB public issuer audit reports (`AS 3101`).',
      ],
    },
    {
      title: 'REG: Form 1040, Property Basis/MACRS/1031, C/S/Partnership Tax, Circ 230 & Law',
      formulas: [
        '1040 Limits: Medical `> 7.5% AGI`; Fed Disaster Casualty `(Loss - $100) > 10% AGI`; Net Cap Loss `-$3,000/yr` (`C-Corp = $0!`); QBI = `20%` (`excl W-2 & GP`).',
        'Sec. 1031 (**Real Property ONLY**): `Recognized_Gain = min(Realized_Gain, Net_Boot_Received)`; `New_Basis = FMV_New - Deferred_Gain + Postponed_Loss`.',
        'IRC Sec. 6651 Penalties: `FTF = 5%/mo` (`max 25%`), `FTP = 0.5%/mo` (`max 25%`), **Overlapping = `5.0%/mo` combined** (`round partial months UP!`).',
      ],
      decisionRules: [
        'Basis: **Inherited (`Sec. 1014`)** = DOD `FMV` + **auto Long-Term**; **Gift (`Sec. 1015`)** = `Donor AB` (if `FMV < AB` dual-basis: between `FMV` & `AB` = **`$0` G/L**); **Wash Sale (`+/-30d`)** adds disallowed loss to new basis.',
        'Recapture (`Sec. 1245` personalty): **Ordinary Income** = `min(Realized_Gain, Accum_Depr)`, excess = `Sec. 1231 LTCG` (`losses are Sec. 1231 ordinary!`).',
        'Entities: **C-Corp** `21%`, DRD `50%/65%/100%`, Charity `<=10%`; **Partner Outside Basis** includes `% of Partnership Debt`; **S-Corp Debt Basis** = **Direct Shareholder Loans ONLY**!',
        'Preparer (`Sec. 6694`): Undisclosed = **Substantial Authority (`~40%`)**; Disclosed (`8275`) = **Reasonable Basis (`~20%`)**; Tax Shelter = **`> 50%`**. Statute = `3y / 6y (>25% GI) / Inf (Fraud)`.',
        'Law: **UCC Art. 2 (`Goods`)** = Merchant Firm Offer `<= 3m` (`$0` consid) + Good-Faith Modify (`$0` consid) + SoF `>= $500`; **Common Law (`Services/Land`)** = Mirror-Image + Consideration to Modify.',
      ],
      cautions: [
        'Distributing appreciated property (`FMV > AB`) out of a **C-Corp or S-Corp** triggers corporate-level **deemed-sale gain**, unlike nonliquidating Partnership distributions (`carryover basis`).',
        'Circular 230 **prohibits contingent fees** on original tax returns and requires prompt **client** (not IRS!) notification upon discovering a prior-year error.',
      ],
      checklist: [
        'Check post-2018 divorce date: **Alimony & Child Support = `$0` deduction / `$0` income**.',
        'Calculate Cosurety **Contribution** strictly pro-rata by maximum suretyship exposure `(Cap_i / Sum_Caps) * Default`.',
      ],
    },
  ];

  return specs.map((spec, idx) => {
    const dom = CPA_DOMAINS[idx];
    return {
      id: `cpa-qr-${String(idx + 1).padStart(2, '0')}`,
      domainId: dom.id,
      domain: dom.shortLabel,
      title: spec.title,
      formulas: spec.formulas,
      decisionRules: spec.decisionRules,
      cautions: spec.cautions,
      checklist: spec.checklist,
      references: chapterReferences(dom.number),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });
}

function buildGlossary(chapters) {
  const entries = [
    ['Standalone Selling Price (SSP)', 'Observable or estimated price at which an entity sells a promised good or service separately, used in ASC 606 Step 4 to allocate bundled transaction prices proportionally.', 1],
    ['Effective-Interest Method', 'U.S. GAAP amortization method computing periodic interest expense as Beginning Carrying Value multiplied by the market yield at issuance.', 1],
    ['Right-of-Use (ROU) Asset', 'Lessee asset recognized under ASC 842 representing the lessee\'s right to use an underlying asset over the lease term for both Finance and Operating leases (>12 months).', 1],
    ['Deferred Tax Liability (DTL)', 'ASC 740 balance-sheet obligation arising from future taxable temporary differences (e.g., MACRS tax depreciation exceeding book depreciation) multiplied by enacted future tax rates.', 1],
    ['Lower of Cost or Net Realizable Value (LCNRV)', 'U.S. GAAP valuation rule for FIFO and Weighted-Average inventory comparing cost against NRV (Estimated Selling Price minus Costs of Completion and Disposal).', 1],
    ['Other Comprehensive Income (OCI)', 'Non-owner equity changes bypassing Net Income (unrealized AFS debt gains/losses, pension adjustments, effective cash-flow hedges, and foreign currency translation) closed into AOCI.', 1],
    ['Treasury-Stock Method', 'ASC 260 Diluted EPS calculation assuming proceeds from in-the-money options/warrants repurchase common shares at the average market price during the period.', 2],
    ['If-Converted Method', 'ASC 260 Diluted EPS calculation assuming convertible debt or preferred stock converted at period start (adding after-tax interest or preferred dividends back to numerator).', 2],
    ['Cash Equivalents', 'Short-term, highly liquid investments readily convertible to known cash amounts with an original maturity to the purchaser of three months (90 days) or less.', 2],
    ['Equity Method (ASC 323)', 'Accounting method for 20%–50% significant-influence stock investments recording investor\'s share of investee net income as earnings and dividends received as a reduction of carrying value.', 2],
    ['Modified Accrual Basis', 'GASB accounting basis for Governmental (GRaSPP) funds recognizing revenues when Measurable and Available (<=60 days) and recording capital outlays/debt service as Expenditures.', 2],
    ['Net Assets Without Donor Restrictions', 'ASC 958 NFP net-asset class holding all unrestricted revenues, internal board-designated reserves, net assets released from restrictions, and 100% of NFP expenses.', 2],
    ['Type 1 Recognized Subsequent Event', 'Post-balance-sheet event providing additional evidence about conditions that already existed at the balance-sheet date, requiring financial-statement adjustment prior to issuance.', 2],
    ['Covered Member', 'AICPA independence category (engagement team, chain of command, 10+ hr non-attest partners/managers, same-office partners) barred from any direct financial interest in an attest client.', 3],
    ['Detection Risk (DR)', 'Risk that the auditor\'s substantive procedures fail to detect a material misstatement (`DR = AR / [IR × CR]`), controlled directly by adjusting audit Nature, Timing, and Extent.', 3],
    ['Performance Materiality', 'Amount set by the auditor below Overall Financial-Statement Materiality to reduce the probability that aggregate uncorrected and undetected misstatements exceed materiality.', 3],
    ['Vouching vs Tracing', 'Directional audit tests: Vouching works backward from recorded ledger amounts to source documents (`Existence/Occurrence`); Tracing works forward from source documents to ledgers (`Completeness`).', 3],
    ['Monetary Unit Sampling (MUS)', 'Probability-proportional-to-size substantive variable sampling method treating each $1 as a sampling unit, projecting tainting `% × Interval` on items smaller than the sampling interval.', 3],
    ['Adverse vs Disclaimer Opinion', 'Pervasive audit modifications: Adverse states financials do NOT present fairly due to pervasive GAAP misstatements; Disclaimer expresses NO opinion due to pervasive scope limitations.', 3],
    ['Critical Audit Matter (CAM)', 'PCAOB AS 3101 public-issuer audit report disclosure describing any matter communicated to the Audit Committee involving especially challenging, subjective, or complex auditor judgment.', 3],
    ['Qualified Business Income (QBI) Deduction', 'IRC Sec. 199A deduction allowing eligible non-corporate taxpayers up to 20% of qualified pass-through domestic business income (excluding W-2 wages and partner guaranteed payments).', 4],
    ['Dual-Basis Gift Rule (IRC Sec. 1015)', 'Rule when gifted property\'s FMV at gift date is less than Donor\'s Adjusted Basis: Gain Basis = Donor AB, Loss Basis = Gift FMV, and sales in between recognize $0 gain and $0 loss.', 4],
    ['IRC Sec. 1245 Recapture', 'Tax rule recharacterizing realized gain on the sale of depreciable business personalty as Ordinary Income to the extent of all prior depreciation/Sec. 179 taken.', 4],
    ['IRC Sec. 1031 Like-Kind Exchange', 'Tax-deferred exchange strictly restricted to Real Property held for productive business use or investment, recognizing gain only up to net boot (cash + net debt relief) received.', 4],
    ['Dividends Received Deduction (DRD)', 'C-Corporation deduction excluding 50% (<20% owned), 65% (20% to <80% owned), or 100% (>=80% affiliated) of domestic corporate dividends received to mitigate triple taxation.', 4],
    ['S-Corporation Debt Basis', 'IRC Sec. 1366 rule limiting shareholder debt basis strictly to direct bona fide loans from the shareholder to the S-Corp (excluding guaranteed third-party bank loans).', 4],
    ['Substantial Authority', 'IRC Sec. 6694 standard (~40%+ weight of authorities) required for an undisclosed non-tax-shelter tax return position to avoid tax-preparer understatement penalties.', 4],
    ['Treasury Circular 230', 'Federal regulations (31 CFR Part 10) governing ethical duties, due diligence, conflict waivers, and fee restrictions for CPAs, attorneys, and EAs practicing before the IRS.', 4],
    ['Merchant\'s Firm Offer (UCC 2-205)', 'UCC Article 2 rule making a merchant\'s signed written offer to buy or sell goods irrevocable without consideration for the stated period (up to 3 months maximum).', 4],
    ['Cosurety Right of Contribution', 'Suretyship doctrine allowing a cosurety who pays more than their pro-rata share of a defaulted debt to recover proportional reimbursement from fellow cosureties based on max liability caps.', 4],
  ];

  return entries.map(([term, definition, chNum], idx) => {
    const ch = chapters[chNum - 1];
    return {
      id: `cpa-gloss-${String(idx + 1).padStart(2, '0')}`,
      term,
      definition,
      aliases: [],
      domainId: ch.domainId,
      chapterIds: [ch.id],
      occurrenceRecords: [{ chapterId: ch.id, occurrences: 1 }],
      references: chapterReferences(chNum),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });
}

function buildMisconceptions(items) {
  const specs = [
    {
      id: 'cpa-mc-01',
      domainId: 'cpa-d1-far-reporting',
      title: 'Putting Equity FV Gains in OCI, Subtracting Salvage Upfront in DDB & Accruing Range Midpoints',
      pattern: 'Routing marketable common-stock unrealized gains to OCI, subtracting salvage before Year 1 DDB, or accruing the midpoint of an equally likely U.S. GAAP litigation range.',
      diagnosis: 'Blurring ASC 320 AFS debt with ASC 321 equity, Straight-Line with DDB, and IFRS midpoint rules with U.S. GAAP ASC 450.',
      repairSteps: [
        'Route **AFS Debt** unrealized G/L to **OCI**, and route **all Marketable Equity (`ASC 321`)** unrealized G/L directly to **Net Income**.',
        'Compute DDB as `(2 / N) * Beginning Carrying Value` (applying salvage strictly as an ending floor), and test ASC 360 impairment with **undiscounted** cash flows before measuring loss at **Fair Value**.',
        'Accrue the **minimum (low end)** of an equally likely U.S. GAAP probable contingency range (`ASC 450`), and capitalize ROU Assets + Lease Liabilities on **both** Finance and Operating leases >12m (`ASC 842`).',
      ],
      chapterNumber: 1,
    },
    {
      id: 'cpa-mc-02',
      domainId: 'cpa-d2-far-equity-gov',
      title: 'Double-Counting Investing Gains in Cash Flows, Misclassifying Board Reserves & Depreciating in GRaSPP Funds',
      pattern: 'Leaving PP&E sale gains inside Indirect Operating Cash Flow, putting NFP board-designated reserves in With Donor Restrictions, or recording fixed assets/LT debt inside the General Fund.',
      diagnosis: 'Overlooking non-operating gain removal, donor-vs-board authority in ASC 958, and Modified Accrual focus in GASB Governmental Funds.',
      repairSteps: [
        'In Indirect Operating Cash Flow, **subtract Gains** and **add Losses** on PP&E/debt while reporting **total cash proceeds** in Investing (`Interest Paid = Operating`; `Dividends Paid = Financing`).',
        'Keep **Board-designated funds** and **100% of NFP expenses** inside **Net Assets Without Donor Restrictions** (`ASC 958`).',
        'Record capital purchases and debt service as **Expenditures** (and bond proceeds as *Other Financing Sources*) in **`GRaSPP` Governmental Funds**, excluding **`CIPPOE` Fiduciary Funds** from Government-Wide statements.',
      ],
      chapterNumber: 2,
    },
    {
      id: 'cpa-mc-03',
      domainId: 'cpa-d3-aud',
      title: 'Inverting RMM vs Acceptable Detection Risk (`DR`) & Swapping Vouching vs Tracing Assertions',
      pattern: 'Raising acceptable Detection Risk when Control Risk increases, or tracing from source shipping bills to the GL when asked to test Occurrence/Existence.',
      diagnosis: 'Reversing the inverse `DR = AR / (IR × CR)` algebra and mixing up forward (`Trace`) vs backward (`Vouch`) evidence paths.',
      repairSteps: [
        'Solve **`DR = AR / (IR × CR)`**: when `RMM` rises, acceptable `DR` **falls**, demanding **more external evidence (Nature), year-end testing (Timing), and larger samples (Extent)**.',
        '**Vouch backward (`GL -> Source Doc`)** to test **Existence / Occurrence** (overstatement); **Trace forward (`Source Doc -> GL`)** to test **Completeness** (understatement).',
        'Enforce **zero tolerance** on Covered Member direct financial interests and `5-year` SOX lead-partner rotation on public issuers.',
      ],
      chapterNumber: 3,
    },
    {
      id: 'cpa-mc-04',
      domainId: 'cpa-d3-aud',
      title: 'Projecting MUS Tainting on Items `>= Interval` & Confusing Adverse vs Disclaimer Opinions',
      pattern: 'Applying `Tainting % × Interval` to a `$15,000` account when the MUS interval is `$10,000`, or picking Adverse when management refuses to sign the Representation Letter.',
      diagnosis: 'Overlooking 100%-stratum MUS items and mixing up pervasive GAAP misstatements (`Adverse`) with pervasive scope limitations (`Disclaimer`).',
      repairSteps: [
        'In **MUS**, project `((BV - AV) / BV) * Interval` **ONLY when `BV < Interval`**; when **`BV >= Interval`**, take the **exact `(BV - AV)`** difference with zero projection!',
        'Use the `2×2` Opinion grid: Pervasive **GAAP Misstatement** = **Adverse**; Pervasive **Scope Limitation** (including refused Management Rep Letter!) = **Disclaimer**.',
        'Remember SSARS **Compilation** requires no assurance (and allows disclosed non-independence), whereas **Review** provides **Limited assurance** via Inquiry + Analytics (requiring independence).',
      ],
      chapterNumber: 3,
    },
    {
      id: 'cpa-mc-05',
      domainId: 'cpa-d4-reg',
      title: 'Applying Sec. 1031 to Equipment, Giving S-Corp Basis for Bank Loans & Deducting $3k C-Corp Cap Losses',
      pattern: 'Deferring gain on a truck trade-in under Sec. 1031, adding a bank loan guaranteed by an S-Corp owner to debt basis, or deducting $3,000 of C-Corp net capital losses.',
      diagnosis: 'Applying pre-TCJA or individual/partnership tax rules onto post-TCJA real-property, S-Corp, and C-Corp regimes.',
      repairSteps: [
        'Restrict **Sec. 1031 Like-Kind** strictly to **business/investment Real Property** (`Recognized Gain = min[Realized, Net Boot]`); recapture equipment depreciation as **Sec. 1245 Ordinary Income**.',
        'Include entity bank debt in **Partner Outside Basis (`Sec. 752`)**, NEVER in **S-Corp Debt Basis** (which counts **direct shareholder-to-S-Corp loans ONLY**!).',
        'Cap **Individual** net capital losses at `-$3,000/yr` (indefinite carryforward), whereas **C-Corporations** deduct **`$0`** against ordinary income (`carry back 3 / forward 5`) and trigger **`FMV - AB` gain** when distributing appreciated property.',
      ],
      chapterNumber: 4,
    },
    {
      id: 'cpa-mc-06',
      domainId: 'cpa-d4-reg',
      title: 'Summing FTF + FTP to 5.5%/mo & Mixing Common-Law Mirror Image with UCC Article 2 Goods Rules',
      pattern: 'Computing simultaneous late-filing + late-payment penalties at 5.5%/mo instead of 5.0%/mo, or demanding new consideration to modify a UCC sale-of-goods contract.',
      diagnosis: 'Missing the IRC Sec. 6651(c)(1) `0.5%` FTF offset and blurring Common Law (`Services/Real Estate`) with UCC Article 2 (`Goods`).',
      repairSteps: [
        'Cap overlapping **Failure-to-File (`4.5%`) + Failure-to-Pay (`0.5%`) at `5.0%/month`**, rounding any partial month **UP** to a full month!',
        'Check **Circular 230 & Sec. 6694**: notify the *client* (not IRS) of prior errors, never charge contingent fees on original returns, and require **Substantial Authority (`~40%`)** undisclosed vs **Reasonable Basis (`~20%`)** disclosed on Form 8275.',
        'Fork Business Law immediately: **UCC Art. 2 (`Goods`)** = Merchant Firm Offer `<= 3 mos` (`$0` consideration) + Good-Faith Modification (`$0` consideration) + `$500` SoF; **Common Law (`Services/Land`)** = Mirror-Image + Consideration required to modify.',
      ],
      chapterNumber: 4,
    },
  ];

  const misconceptionFamilies = specs.map((s) => ({
    id: s.id,
    domainId: s.domainId,
    title: s.title,
    pattern: s.pattern,
    diagnosis: s.diagnosis,
    itemIds: items.filter((it) => it.domainId === s.domainId).slice(0, 8).map((it) => it.id),
    references: chapterReferences(s.chapterNumber),
  }));

  const misconceptionRemediationPlaybooks = specs.map((s) => ({
    id: `${s.id}-playbook`,
    familyId: s.id,
    domainId: s.domainId,
    title: `Repair Playbook: ${s.title}`,
    trigger: s.pattern,
    diagnosis: s.diagnosis,
    repairSteps: s.repairSteps,
    practiceItemIds: items.filter((it) => it.domainId === s.domainId).slice(0, 8).map((it) => it.id),
    references: chapterReferences(s.chapterNumber),
    unscored: true,
    releaseEligible: false,
    reviewStatus: 'source-reviewed-editorial-pass',
  }));

  return { misconceptionFamilies, misconceptionRemediationPlaybooks };
}

function buildCpaWorkshops() {
  return [
    {
      id: 'cpa-ws-01',
      title: 'FAR I TBS: ASC 606 Multi-Element Allocation, Effective-Interest Bond Schedule & ASC 842 Lease Rollforward',
      taskType: 'CPA Core Task-Based Simulation (TBS) — FAR Financial Reporting',
      domainId: 'cpa-d1-far-reporting',
      topicIds: ['CPA1.2', 'CPA1.4', 'CPA1.5'],
      estimatedMinutes: 25,
      calculatorUse: 'Unscored CPA four-function / spreadsheet amortization & PV schedule TBS',
      prompt: 'Complete three year-end U.S. GAAP schedules for Apex MedTech Corp.: (A) ASC 606 bundled medical-scanner + maintenance revenue recognition, (B) semiannual effective-interest bond discount amortization, and (C) Year-1 ASC 842 Finance vs Operating lessee expense.',
      stimulus: 'Exhibit 1 (ASC 606 Contract): Delivered Jan 1 Year 1 for `$360,000` cash: Scanner (`SSP = $300,000`, point-in-time) + 3-Year Calibration Plan (`SSP = $100,000`, ratable over 36 months).\nExhibit 2 (Bonds Payable): Issued Jan 1 Year 1 `$1,000,000` face, `8%` stated rate paid June 30 & Dec 31 (`$40,000` each), proceeds `$925,600` yielding `10%` (`5%` semiannually).\nExhibit 3 (ASC 842 Lease): 5-year warehouse lease starting Jan 1 Year 1, `$50,000` paid each Dec 31 (`ordinary annuity PV @ 6% IBR = $210,618`), 25-year building life, no ownership transfer or purchase option (`Operating Lease`).',
      taskParts: [
        'Part A (ASC 606 Revenue & Deferred Balance): Calculate Year-1 total revenue recognized (`Scanner + Year-1 Calibration`) and the Dec 31 Year-1 Contract Liability (Deferred Revenue) balance.',
        'Part B (Semiannual Bond Schedule): Compute June 30 and Dec 31 Year-1 Interest Expense, Discount Amortization, and Dec 31 Year-1 Bond Carrying Value.',
        'Part C (ASC 842 Operating Lease Rollforward): Explain why the warehouse is an Operating Lease (`OWNES`), state Year-1 straight-line Lease Expense, and compute Dec 31 Year-1 Lease Liability AND ROU Asset balances!',
      ],
      planningFrame: [
        'Sum SSPs = `$400,000` (`75%` Scanner = `$270,000` + `25%` 3-yr Plan = `$90,000` -> `$30,000/yr`).',
        'Period 1 (`Jun 30`): `$925,600 * 5% = $46,280` exp (`$6,280` amort -> `CV $931,880`); Period 2 (`Dec 31`): `$931,880 * 5% = $46,594` exp (`$6,594` amort -> `CV $938,474`).',
        'Operating Lease Yr 1: Lease Expense = `$50,000`; Liability interest = `$210,618 * 6% = $12,637`, principal reduction = `$50,000 - $12,637 = $37,363` (`End Liab = $173,255`; `End ROU = $210,618 - $37,363 = $173,255`).',
      ],
      successCriteria: [
        'Recognizes `$300,000` Year-1 revenue (`$270k + $30k`) and `$60,000` ending Contract Liability (`$20k` current, `$40k` noncurrent).',
        'Computes total Year-1 Bond Interest Expense = `$92,874` (`$46,280 + $46,594`) and Dec 31 CV = `$938,474`.',
        'Verifies zero `OWNES` criteria met, `$50,000` straight-line Operating Lease Expense, and `$173,255` ending Lease Liability & ROU Asset.',
      ],
      sampleOutline: '1. ASC 606: Scanner 75% * $360k = $270,000 + Yr1 Service ($90k / 3 = $30,000) = $300,000 Yr1 Rev; $60,000 Deferred Rev.\n2. Bonds: Jun 30 Int = $46,280 (CV -> $931,880); Dec 31 Int = $46,594 (CV -> $938,474); Total Yr1 Int = $92,874.\n3. ASC 842 Operating: Fails all 5 OWNES tests (5/25 = 20% life, $210.6k << FV); Yr1 Lease Exp = $50,000; End Liab & ROU = $210,618 - ($50,000 - $12,637) = $173,255.',
      scoringNotes: 'Unscored CPA FAR Task-Based Simulation; verify relative SSP, two-period compounding CV, and Operating ROU plug amortization.',
      references: chapterReferences(1),
      unscored: true,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'cpa-ws-02',
      title: 'FAR II TBS: Diluted EPS Cascade, Indirect Operating Cash Flow & GASB Fund-to-Gov-Wide Reconciliation',
      taskType: 'CPA Core Task-Based Simulation (TBS) — Equity, Cash Flows & Governmental',
      domainId: 'cpa-d2-far-equity-gov',
      topicIds: ['CPA2.1', 'CPA2.2', 'CPA2.4'],
      estimatedMinutes: 25,
      calculatorUse: 'Unscored CPA Diluted EPS anti-dilution test, ASC 230 & GASB reconciliation TBS',
      prompt: 'Solve three quantitative FAR II schedules: (A) Basic & Diluted EPS testing options and convertible bonds for anti-dilution, (B) Indirect Operating Cash Flow, and (C) GASB Governmental Fund Balance to Government-Wide Net Position reconciliation.',
      stimulus: 'Exhibit 1 (EPS): Net Income `$860,000`; `6%` Cumulative Preferred (`$1,000,000` par = `$60,000` div, undeclared); `200,000` WA common shares; `30,000` options @ `$20` strike (`$30` avg market price); `$500,000` of `8%` bonds (`25%` tax rate) convertible into `6,000` common shares.\nExhibit 2 (Cash Flow): NI `$860,000`, Depr `$95,000`, Gain on Land Sale `$35,000` (`sold for $140,000 cash`), AR `+$40,000`, Inventory `-$15,000`, AP `+$22,000`.\nExhibit 3 (City Governmental Funds): Total Governmental Fund Balances `$620,000`; General Capital Assets (`net of $400k accum depr`) = `$2,400,000`; General Obligation Bonds Payable = `$1,300,000`; Accrued Bond Interest Payable = `$25,000`; Internal Service Fund (`Motor Pool`) Net Position = `$90,000`; Custodial Tax-Agency Fiduciary Net Position = `$310,000`.',
      taskParts: [
        'Part A (Basic & Diluted EPS): Calculate Basic EPS, incremental option shares (`Treasury-Stock Method`), incremental per-share bond effect (`If-Converted Method`), and final Diluted EPS!',
        'Part B (ASC 230 Cash Flows): Compute Net Cash Provided by Operating Activities and state how the `$140,000` land sale appears in Investing Activities.',
        'Part C (GASB Reconciliation): Reconcile `$620,000` Governmental Fund Balance to Government-Wide Governmental Activities Net Position, explaining how the `$310,000` Custodial Fiduciary Fund is treated.',
      ],
      planningFrame: [
        'Basic EPS = `($860k - $60k) / 200k = $4.00/sh`; Options add `30k - ($600k / $30) = +10k` shares (`$800k / 210k = $3.81`); Bonds add `$40k * (1 - 0.25) = +$30k` / `6,000 sh` = **`$5.00/sh > $3.81` -> ANTI-DILUTIVE (exclude!)**.',
        'Operating CF = `$860k + $95k - $35k - $40k + $15k + $22k = $917,000` (`+$140k` Investing inflow).',
        'Gov-Wide Net Position = `$620k + $2,400k - $1,300k - $25k + $90k ISF = $1,785,000` (`exclude $310k Fiduciary!`).',
      ],
      successCriteria: [
        'Deducts `$60,000` cumulative preferred dividends even though undeclared, includes `+10,000` option shares, and **excludes** anti-dilutive `$5.00/sh` bonds to reach **`$3.81` Diluted EPS**.',
        'Calculates **`$917,000`** Operating Cash Flow and **`+$140,000`** Investing inflow.',
        'Computes **`$1,785,000`** Governmental Activities Net Position and excludes the `$310,000` Custodial Fiduciary Fund.',
      ],
      sampleOutline: '1. EPS: Basic = $800k / 200k = $4.00; Options add 10,000 sh -> $800k / 210k = $3.81; Convertible bonds ($30k after-tax / 6k sh = $5.00/sh) are anti-dilutive & excluded -> Diluted EPS = $3.81.\n2. Cash Flow: $860k + $95k - $35k - $40k + $15k + $22k = $917,000 Operating; +$140,000 Investing.\n3. GASB: $620k + $2,400k cap assets - $1,300k GO bonds - $25k accrued int + $90k ISF = $1,785,000 (Custodial Fiduciary $310k excluded from Gov-Wide).',
      scoringNotes: 'Unscored CPA FAR II TBS; check anti-dilutive bond exclusion, working-capital signs, and Fiduciary exclusion.',
      references: chapterReferences(2),
      unscored: true,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'cpa-ws-03',
      title: 'AUD TBS: Audit Risk (`DR`), Assertion Directional Mapping, MUS Workpaper & Opinion Modification',
      taskType: 'CPA Core Task-Based Simulation (TBS) — Auditing & Attestation',
      domainId: 'cpa-d3-aud',
      topicIds: ['CPA3.2', 'CPA3.3', 'CPA3.4', 'CPA3.5'],
      estimatedMinutes: 25,
      calculatorUse: 'Unscored CPA MUS tainting/upper-limit workpaper & opinion evaluation TBS',
      prompt: 'Complete four integrated audit workpapers for a year-end manufacturing audit: (A) Detection Risk & substantive N-T-E response, (B) Inventory/AP assertion procedure mapping, (C) Monetary Unit Sampling (`MUS`) AR evaluation, and (D) Final Audit + ICFR Opinion selection.',
      stimulus: 'Workpaper A (Risk): Target `AR = 4%`. Revenue `IR = 100%`, `CR` revised upward from `40%` to `80%` after walkthrough found developers had direct prod DB write access (`ITGC Material Weakness`).\nWorkpaper B (MUS AR Sample): Total AR Book Value = `$2,400,000`, Sample Size `n = 120`, Tolerable Misstatement = `$95,000`, Basic Precision = `$40,000`, Incremental Allowance = `$14,200`. Three misstatements found:\n  - Customer 1: `BV = $8,000`, `Audited = $6,000`\n  - Customer 2: `BV = $5,000`, `Audited = $4,500`\n  - Customer 3: `BV = $28,000`, `Audited = $21,000`\nWorkpaper C (Completion): Management recorded all proposed audit adjustments so year-end financial statements are fairly stated in accordance with U.S. GAAP; however, the ITGC Material Weakness existed at Dec 31 on this **PCAOB public issuer integrated audit**.',
      taskParts: [
        'Part A (Detection Risk & Assertions): Compute acceptable `DR` before (`CR=40%`) and after (`CR=80%`) the ITGC finding, and specify one **Tracing (`Completeness`)** test for unrecorded AP vs one **Vouching (`Existence`)** test for AR.',
        'Part B (MUS Calculation): Compute the `$` Sampling Interval, Projected/Factual Misstatement across Customers 1, 2, and 3, Total Upper Misstatement Limit (`UML`), and conclude whether AR is materially misstated vs `$95,000` Tolerable.',
        'Part C (PCAOB Integrated Audit Opinions): State the exact opinion issued on (1) the **Financial Statements** and (2) **Internal Control Over Financial Reporting (`ICFR`, `AS 2201`)**!',
      ],
      planningFrame: [
        '`DR` drops from `0.04 / 0.40 = 10%` down to `0.04 / 0.80 = 5%` (`shift to year-end positive confirmations + larger sample`).',
        '`Interval = $2,400,000 / 120 = $20,000`. Cust 1 (`< $20k`): `25% * $20k = $5,000`; Cust 2 (`< $20k`): `10% * $20k = $2,000`; Cust 3 (`$28k >= $20k`!): **exact `$7,000`**! Total Misstatement = `$14,000` + `$40,000` Basic + `$14,200` Inc = **`$68,200 UML <= $95,000`** (`Accept!`).',
        'Financial Statements = **Unmodified / Unqualified** (adjustments booked!) + **Adverse Opinion on ICFR** (`>= 1` Material Weakness at year-end!).',
      ],
      successCriteria: [
        'Calculates `10.0% -> 5.0%` acceptable `DR` and correctly distinguishes post-year-end cash disbursement tracing (`Completeness`) from positive AR confirmations/shipping vouching (`Existence`).',
        'Avoids projecting Customer 3 (`$28,000 >= $20,000` interval -> exact `$7,000`), reaching `$14,000` projected/factual and `$68,200 UML <= $95,000`.',
        'Correctly pairs an **Unmodified Financial-Statement Opinion** with an **Adverse ICFR Opinion** under PCAOB AS 2201.',
      ],
      sampleOutline: '1. Risk & Assertions: DR drops 10% -> 5%; Trace Jan disbursements/receiving reports -> Dec AP (Completeness); Vouch GL AR -> positive confirmations/BOLs (Existence).\n2. MUS: Interval = $20,000; M1 = 25%*$20k = $5,000; M2 = 10%*$20k = $2,000; M3 ($28k >= $20k) = exact $7,000 -> Total = $14,000; UML = $14,000 + $40,000 + $14,200 = $68,200 <= $95,000 Tolerable (accept).\n3. Issuer Reports: Unmodified Opinion on Financial Statements + Adverse Opinion on ICFR due to unremediated Dec 31 Material Weakness.',
      scoringNotes: 'Unscored CPA AUD TBS; verify MUS >= interval cutoff and split FS (Unmodified) vs ICFR (Adverse) opinions.',
      references: chapterReferences(3),
      unscored: true,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'cpa-ws-04',
      title: 'REG TBS: Property Dispositions (Sec. 1031, 1245 & Gift Dual-Basis), S-Corp vs Partnership Basis & Penalties',
      taskType: 'CPA Core Task-Based Simulation (TBS) — Taxation & Regulation',
      domainId: 'cpa-d4-reg',
      topicIds: ['CPA4.2', 'CPA4.3', 'CPA4.4', 'CPA4.5'],
      estimatedMinutes: 25,
      calculatorUse: 'Unscored CPA tax basis, depreciation recapture, entity pass-through & IRC penalty TBS',
      prompt: 'Prepare four federal tax & regulation schedules for taxpayer Jordan Rivera: (A) Sec. 1245 equipment sale, Sec. 1031 warehouse exchange, and gifted stock sale, (B) S-Corp vs Partnership loss-limitation basis comparison, and (C) IRC Sec. 6651 late filing/payment penalty + UCC Firm Offer dispute.',
      stimulus: 'Schedule A (Dispositions):\n1. CNC Machine bought for `$90,000`, `$55,000` MACRS depreciation taken (`AB = $35,000`), sold for `$102,000` cash.\n2. Investment Warehouse (`AB = $280,000`, `FMV = $420,000`, `$60,000` mortgage relieved) swapped for Retail Land (`FMV = $360,000`, `$0` new debt).\n3. Gifted Stock (`Uncle\'s AB = $44,000`, `Gift-Date FMV = $31,000`) sold 8 months later for `$37,000`.\nSchedule B (Pass-Through Entities): Jordan owns `50%` of an entity; beginning capital/stock basis = `$30,000`; entity borrows `$80,000` nonrecourse/recourse bank loan; Jordan also lends `$10,000` directly to the entity; Jordan\'s `50%` K-1 ordinary business loss = `($55,000)`.\nSchedule C (Compliance & Law): Unpaid tax = `$16,000`, return filed and paid `2 months and 10 days` late (`no extension`, non-fraud). Separately, a steel merchant signed a written quote `"$25,000 firm for 40 days"` ($0 deposit) and tried to revoke on Day 18.',
      taskParts: [
        'Part A (Property Gains & Basis): Compute Sec. 1245 Ordinary Income vs Sec. 1231 Gain on the CNC Machine; Recognized Gain + New Basis on the Sec. 1031 Warehouse; and Recognized Gain/Loss on the `$37,000` Gifted Stock sale!',
        'Part B (Partnership vs S-Corp Loss Deductibility): Calculate how much of the `($55,000)` K-1 loss Jordan can deduct before at-risk/PAL rules if the entity is (1) a **General Partnership** vs (2) an **S Corporation**!',
        'Part C (Penalties & UCC 2-205): Compute exact combined IRC Sec. 6651 Failure-to-File + Failure-to-Pay penalties on `$16,000` (`2 mos 10 days` late) and resolve whether the steel merchant\'s Day-18 revocation is valid.',
      ],
      planningFrame: [
        'CNC: `$102k - $35k = $67k` total gain -> **`$55,000` Sec. 1245 Ordinary + `$12,000` Sec. 1231 Gain**; Warehouse: `$60k` net debt relief = boot -> `Realized $140k`, **`Recognized = $60,000`**, `New Basis = $360k - $80k deferred = $280,000`; Gift: `$37k` sits between `$31k` and `$44k` -> **`$0` gain / `$0` loss**!',
        'Partnership basis = `$30k + (50% * $80k = $40k) + $10k = $80,000` -> **full `$55,000` loss clears basis** (`$25k` left); S-Corp basis = `$30k stock + $10k direct loan = $40,000` (`$0` for `$80k` bank loan!) -> **`$40,000` loss allowed, `$15,000` suspended**!',
        '`2 mos 10 days` = **`3` full months** * `5.0%` combined (`4.5% FTF + 0.5% FTP`) * `$16,000` = **`$2,400` penalty**; UCC 2-205 Merchant Firm Offer (`<= 3 mos` signed writing) **bars revocation on Day 18**!',
      ],
      successCriteria: [
        'Splits `$67k` CNC gain into `$55k` Sec. 1245 Ordinary + `$12k` Sec. 1231, treats `$60k` debt relief as Sec. 1031 boot (`$280k` new basis), and recognizes `$0` on the dual-basis gift corridor.',
        'Contrasts `$80,000` Partnership outside basis (`$55k` loss allowed) against `$40,000` S-Corp stock+debt basis (`$40k` allowed / `$15k` suspended).',
        'Rounds `2m 10d` up to `3` months at `5.0%/mo` (`$2,400`) and enforces UCC 2-205 Merchant\'s Firm Offer.',
      ],
      sampleOutline: '1. Property: CNC = $55k Sec. 1245 Ordinary + $12k Sec. 1231; 1031 = $60k Recognized Gain (debt relief boot) & $280k New Basis; Gift = $0 gain / $0 loss ($31k < $37k < $44k).\n2. Basis: Partnership = $30k + $40k bank share + $10k loan = $80k ($55k loss allowed); S-Corp = $30k + $10k direct loan = $40k ($40k loss allowed, $15k suspended).\n3. Penalty & Law: 3 months * 5.0% * $16,000 = $2,400 combined Sec. 6651 penalty; UCC 2-205 binds signed merchant steel offer for 40 days without consideration.',
      scoringNotes: 'Unscored CPA REG TBS; verify Sec. 1245 cap, debt-relief boot, S-Corp vs Partnership debt basis, and 3-month penalty rounding.',
      references: chapterReferences(4),
      unscored: true,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
  ];
}

function buildFlashcards(chapters) {
  const specs = [
    ['Which four items enter Other Comprehensive Income (OCI) under U.S. GAAP, and where do marketable equity FV gains go?', 'Pension adjustments, Unrealized AFS debt security gains/losses, Foreign currency translation adjustments, and Effective cash-flow hedges enter OCI (closed to AOCI); marketable equity FV changes go directly to Net Income (ASC 321).', 1],
    ['How does ASC 606 allocate bundled contract prices, and how are expected overall construction contract losses treated?', 'Allocate transaction price across distinct obligations in proportion to relative Standalone Selling Prices (SSPs); if total estimated contract costs exceed contract price, recognize 100% of the total expected loss immediately.', 1],
    ['How do Double-Declining Balance depreciation and ASC 360 two-step PP&E impairment treat salvage value and cash flows?', 'DDB multiplies (2 / N) by full Beginning Carrying Value without subtracting salvage upfront (stopping at the salvage floor); ASC 360 tests recoverability using undiscounted cash flows, then measures impairment loss as Carrying Value minus Fair Value.', 1],
    ['How does the Effective-Interest Method compute periodic bond interest expense and carrying value?', 'Interest Expense = Beginning Carrying Value × Market Yield per period, while Cash Paid = Face Value × Stated Coupon; amortizing a discount increases Carrying Value and interest expense each period toward Face Value.', 1],
    ['How do ASC 842 Finance vs Operating leases (>12m), ASC 450 contingencies, and ASC 740 deferred taxes operate?', 'Both Finance (OWNES) and Operating leases put ROU Assets & Lease Liabilities on the balance sheet at PV; ASC 450 accrues probable losses at the low end of an equal U.S. GAAP range; ASC 740 multiplies temporary differences by enacted future tax rates.', 1],
    ['How do the Treasury-Stock Method and If-Converted Method compute Diluted EPS under ASC 260?', 'In-the-money options assume exercise proceeds buy back shares at the average market price; convertible bonds add after-tax interest I×(1-t) to numerator and shares to denominator, excluding any security whose incremental ratio exceeds Basic EPS.', 2],
    ['How does ASC 230 classify Interest Paid, Dividends Received, Dividends Paid, and PP&E sale gains on the Statement of Cash Flows?', 'Under U.S. GAAP, Interest Paid, Interest Received, and Dividends Received are Operating Activities; Dividends Paid is Financing; subtract PP&E sale gains in Indirect Operating while reporting full cash sale proceeds in Investing.', 2],
    ['How does the Equity Method (20%–50% significant influence) account for investee earnings and cash dividends received?', 'Increase the Investment account and Equity Income by % of investee Net Income (less FV excess amortization), and reduce the Investment carrying value by % of cash dividends received—never recording dividends as revenue.', 2],
    ['Which GASB fund categories use Modified Accrual vs Full Accrual, and which funds are excluded from Government-Wide statements?', 'Governmental funds (GRaSPP) use Modified Accrual (Measurable & Available <=60d, Expenditures, N-R-C-A-U balances); Proprietary (SE) and Fiduciary (CIPPOE) funds use Full Accrual, with Fiduciary funds excluded from Government-Wide statements.', 2],
    ['What are the two ASC 958 Not-for-Profit net asset classes, and how are board designations and donated services treated?', 'Net Assets Without Donor Restrictions (which holds internal board-designated reserves and 100% of NFP expenses) and With Donor Restrictions; donated services are recognized only if they enhance nonfinancial assets or require specialized skills otherwise purchased.', 2],
    ['What financial-interest and rotation rules govern AICPA Covered Members and Sarbanes-Oxley / PCAOB public issuer audits?', 'Covered Members face zero tolerance for any direct financial interest (even $1) and material indirect interests; SOX/PCAOB issuer audits mandate 5-year lead/concurring partner rotation, 1-year CEO/CFO cooling-off, and Audit Committee pre-approval.', 3],
    ['How does the Audit Risk Model (DR = AR / [IR × CR]) guide substantive audit Nature, Timing, and Extent?', 'When Risk of Material Misstatement (IR × CR) increases, maximum acceptable Detection Risk decreases inversely—requiring more persuasive external evidence (Nature), year-end testing instead of interim (Timing), and larger sample sizes (Extent).', 3],
    ['How do Vouching and Tracing differ in testing direction and management assertion?', 'Vouching works backward from recorded general-ledger balances to supporting shipping/vendor documents to test Existence/Occurrence (overstatement); Tracing works forward from source documents to the ledger to test Completeness (understatement).', 3],
    ['How does Monetary Unit Sampling (MUS) compute misstatements for accounts smaller vs larger than the Sampling Interval?', 'Sampling Interval = Book Value / Sample Size; accounts with Book Value < Interval project Tainting % [(BV - AV)/BV] × Interval, whereas accounts with Book Value >= Interval contribute their exact (BV - AV) misstatement with zero projection.', 3],
    ['How does the 2×2 Audit Opinion matrix distinguish Qualified, Adverse, and Disclaimer opinions, and how do SSARS levels compare?', 'Material-only GAAP or Scope issues yield Qualified opinions; pervasive GAAP departures yield Adverse; pervasive Scope limitations (including refused Rep Letter) yield Disclaimer. SSARS Prep/Comp give no assurance; Review gives Limited assurance (independence required).', 3],
    ['What AGI floors and caps govern Form 1040 Medical Expenses, Net Capital Losses, Post-2018 Alimony, and Sec. 199A QBI?', 'Schedule A medical deducts amounts >7.5% AGI; individual net capital losses cap at -$3,000/yr; post-2018 divorce alimony is neither deductible nor taxable; Sec. 199A deducts up to 20% of pass-through QBI (excluding W-2 wages and guaranteed payments).', 4],
    ['Compare Inherited basis (Sec. 1014), Gift dual-basis (Sec. 1015), Sec. 1245 recapture, and Sec. 1031 Like-Kind Exchanges.', 'Inherited = DOD FMV (always Long-Term); Gift = Donor AB unless FMV < AB (sales between FMV & AB = $0 gain/$0 loss); Sec. 1245 recaptures personalty depreciation as Ordinary Income; Sec. 1031 applies strictly to Real Property (Recognized = min[Realized, Boot]).', 4],
    ['How do C Corporations, S Corporations, and Partnerships differ on Debt Basis, Net Capital Losses, and Appreciated Distributions?', 'C-Corps pay 21% tax, get 50/65/100% DRD, and deduct $0 net capital loss; Partner basis includes share of entity bank debt whereas S-Corp debt basis counts ONLY direct shareholder loans; C/S-Corp appreciated property distributions trigger (FMV - AB) gain.', 4],
    ['What standards govern IRC Sec. 6694 preparer positions, Sec. 6651 late filing/payment penalties, and IRS Statute of Limitations?', 'Undisclosed = Substantial Authority (~40%), Disclosed (Form 8275) = Reasonable Basis (~20%), Tax Shelter = >50%; FTF (5%/mo) + FTP (0.5%/mo) combine at 5.0%/mo (partial month = full month); Statute = 3 yrs standard, 6 yrs (>25% GI omission), unlimited for fraud.', 4],
    ['How do UCC Article 2 (Goods) and Common Law (Services/Real Estate) differ on Firm Offers, Modifications, and Statute of Frauds?', 'UCC Art. 2 enforces signed Merchant Firm Offers up to 3 months without consideration, good-faith modifications without consideration, and Statute of Frauds at Goods >= $500; Common Law requires consideration for options/modifications and enforces Mirror-Image acceptance.', 4],
  ];

  return specs.map(([front, back, chNum], idx) => {
    const ch = chapters[chNum - 1];
    return {
      id: `cpa-fc-${String(idx + 1).padStart(2, '0')}`,
      front,
      back,
      domainId: ch.domainId,
      domain: ch.domain,
      chapterId: ch.id,
      references: chapterReferences(chNum),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });
}

function buildMemoryAids(chapters) {
  const specs = [
    {
      title: 'FAR I Anchor: SSP-SPLIT / DDB-NO-SALV / EFF-INT=CV*MKT / OWNES / LOW-END-GAAP',
      mnemonic: 'SSP / CV*MKT / OWNES / DTL-ENACTED',
      content: 'AFS Debt -> OCI vs Equity -> NI! ASC 606 splits by relative SSP (100% expected contract loss immediate). DDB = `(2/N)*BV` (salvage floor only); Impairment: `BV > Undisc CF -> BV - FV`. Bonds: `Exp = CV*Mkt`, `Cash = Face*Stated` (issuance costs = contra-liability). ASC 842 `OWNES` = Finance (Operating still on BS >12m!); ASC 450 accrues **low end** of equal range; DTA/DTL uses **enacted** future rate!',
      tags: ['asc-606-revenue', 'effective-interest-bonds', 'asc-842-leases', 'asc-450-740'],
    },
    {
      title: 'FAR II Anchor: AVG-MKT-OPTS / INT-PAID=OP / GRaSPP-MOD-EXP / BOARD=WITHOUT',
      mnemonic: 'EPS-AVG / CF-OP / GRaSPP / NFP-2',
      content: 'Options Diluted EPS uses **Average** Market Price; drop anti-dilutive convertibles! Cash Flow: `NI + Depr - Gains + Losses - ΔCA + ΔCL` (`Interest Paid & Div Rec\'d = Operating`; `Div Paid = Financing`). Equity Method (`20–50%`): dividends reduce Investment! `GRaSPP` = Modified Accrual (`Expenditures`, `N-R-C-A-U`), exclude `CIPPOE` from Gov-Wide! NFP: Board-designated & ALL expenses = **Without Donor Restrictions**!',
      tags: ['diluted-eps', 'indirect-cash-flow', 'gasb-graspp', 'nfp-asc-958'],
    },
    {
      title: 'AUD Anchor: ZERO-DIRECT / DR=AR/(IR*CR) / VOUCH-EXIST-TRACE-COMP / MUS-CUTOFF / 2x2-OPINION',
      mnemonic: 'DR-INVERSE / V-E-T-C / MUS-INT / A-vs-D',
      content: 'Direct financial interest = zero tolerance; SOX issuer = `5-yr` partner rotation & `1` MW = **Adverse ICFR**! `RMM up -> Acceptable DR down -> Year-end larger samples`. **Vouch (`GL->Doc`) = Existence**; **Trace (`Doc->GL`) = Completeness**. MUS: `BV < Interval -> Taint% * Interval`; `BV >= Interval -> Exact (BV - AV)`! GAAP Pervasive = **Adverse**; Scope Pervasive (or refused Rep Letter) = **Disclaimer**!',
      tags: ['audit-risk-model', 'vouch-vs-trace', 'mus-sampling', 'audit-opinions'],
    },
    {
      title: 'REG Anchor: MED-7.5% / GIFT-DUAL / 1031-REAL / PTR-vs-SCORP-DEBT / 40-20-50 / UCC-GOODS',
      mnemonic: '1014-FMV / 1031-REAL / S-DIRECT / 5%-CAP / UCC-3M',
      content: 'Medical `>7.5% AGI`; Individual Cap Loss `-$3k` (`C-Corp = $0!`). Inherited = DOD `FMV` (auto LT); Gift `FMV < AB` between = **`$0` G/L**! Sec. 1245 = Ordinary up to Depr; **Sec. 1031 = Real Property ONLY** (`min[Gain, Boot]`). Partner basis **includes** entity bank debt; **S-Corp debt basis = Direct Shareholder Loans ONLY**! Preparer: `40%` undisc / `20%` Form 8275 / `>50%` shelter. `FTF+FTP = 5.0%/mo` (round month UP). **UCC Goods**: `<=3m` Firm Offer & `$0`-consid Good-Faith Modify!',
      tags: ['property-basis-1031', 'scorp-vs-partnership-basis', 'circular-230-penalties', 'ucc-vs-common-law'],
    },
  ];

  return specs.map((spec, idx) => {
    const dom = CPA_DOMAINS[idx];
    const chapter = chapters[idx];
    return {
      id: `cpa-aid-${String(idx + 1).padStart(2, '0')}`,
      chapterId: chapter.id,
      domainId: dom.id,
      domain: dom.shortLabel,
      title: spec.title,
      mnemonic: spec.mnemonic,
      content: spec.content,
      tags: spec.tags,
      references: chapterReferences(dom.number),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });
}

function buildRoutingAndStudyPlans(chapters, items, flashcards, memoryAids, quickReference, diagrams, playbooks) {
  const topicDiagnosticRoutes = [];
  chapters.forEach((chapter, chIdx) => {
    const dom = CPA_DOMAINS[chIdx];
    chapter.sections.forEach((section, secIdx) => {
      const secItems = items.filter((item) => item.learningSectionId === section.id);
      const topicLabel = dom.topics[secIdx];
      const topicId = topicLabel.split(' ')[0];
      topicDiagnosticRoutes.push({
        id: `cpa-route-${topicId.toLowerCase().replace('.', '-')}`,
        topicId,
        domainId: dom.id,
        chapterId: chapter.id,
        sectionId: section.id,
        title: `${topicId}: ${section.heading}`,
        itemIds: secItems.map((it) => it.id),
        flashcardId: flashcards[chIdx * 5 + secIdx]?.id || '',
        memoryAidId: memoryAids[chIdx]?.id || '',
        quickReferenceId: quickReference[chIdx]?.id || '',
        diagramId: diagrams[chIdx]?.id || '',
        playbookId: playbooks[Math.min(playbooks.length - 1, chIdx)]?.id || '',
        unscored: true,
        releaseEligible: false,
        reviewStatus: 'source-reviewed-editorial-pass',
      });
    });
  });

  const studySessionPlans = [
    ...CPA_DOMAINS.map((dom, idx) => {
      const chId = chapters[idx].id;
      const chItems = items.filter((it) => (it.chapterIds || []).includes(chId)).slice(0, 20).map((it) => it.id);
      return {
        id: `cpa-session-${String(idx + 1).padStart(2, '0')}`,
        title: `Core Block ${dom.number}: ${dom.shortLabel}`,
        sessionType: 'CPA Core domain mastery block',
        durationMinutes: 60,
        domainId: dom.id,
        purpose: `Master "${dom.label}" across 5 authoritative lessons, 5 flashcards, 5 inline checks, and ${chItems.length} exam-style CPA scenarios.`,
        itemIds: chItems,
        steps: [
          { order: 1, id: 'lesson', label: 'Study domain GAAP/GAAS/IRC lessons', durationMinutes: 18, action: `Read all five sections of "${dom.shortLabel}" and inspect calculation tables.` },
          { order: 2, id: 'retrieval', label: 'Active flashcard recall', durationMinutes: 8, action: 'Recall all 5 domain flashcards aloud before flipping.' },
          { order: 3, id: 'checks', label: 'Inline knowledge checks', durationMinutes: 8, action: 'Complete all 5 domain knowledge checks and audit distractor traps.' },
          { order: 4, id: 'drill', label: 'Targeted 20-item CPA drill', durationMinutes: 26, action: `Solve ${chItems.length} linked ${dom.shortLabel} problems.` },
        ],
        unscored: true,
        releaseEligible: false,
      };
    }),
    {
      id: 'cpa-session-05',
      title: 'FAR I Amortization & Valuation Lab: ASC 606, Bonds, Leases & Deferred Tax',
      sessionType: 'FAR I Task-Based Simulation & calculation lab',
      durationMinutes: 55,
      domainId: 'cpa-d1-far-reporting',
      purpose: 'Pair ASC 606 SSP splits, effective-interest bond tables, and ASC 842 lease rollforwards with TBS Workshop 1.',
      itemIds: items.filter((it) => ['CPA1.2', 'CPA1.3', 'CPA1.4', 'CPA1.5'].includes(it.topicIds[0])).slice(0, 20).map((it) => it.id),
      steps: [
        { order: 1, id: 'ws', label: 'FAR I Task-Based Simulation', durationMinutes: 25, action: 'Complete Workshop 1 building revenue, bond, and lease schedules.' },
        { order: 2, id: 'drill', label: '20-item FAR I quantitative sprint', durationMinutes: 30, action: 'Solve 20 revenue, depreciation, impairment, bond, lease, and DTA/DTL items.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'cpa-session-06',
      title: 'FAR II Lab: Diluted EPS, ASC 230 Cash Flows & GASB/NFP Fund Accounting',
      sessionType: 'FAR II TBS & governmental/NFP lab',
      durationMinutes: 55,
      domainId: 'cpa-d2-far-equity-gov',
      purpose: 'Master anti-dilutive EPS filtering, Indirect Operating Cash Flow, `GRaSPP` Modified Accrual, and ASC 958 NFP net assets.',
      itemIds: items.filter((it) => it.domainId === 'cpa-d2-far-equity-gov').slice(0, 20).map((it) => it.id),
      steps: [
        { order: 1, id: 'ws', label: 'FAR II Task-Based Simulation', durationMinutes: 25, action: 'Complete Workshop 2 reconciling Diluted EPS, Cash Flows, and GASB Net Position.' },
        { order: 2, id: 'drill', label: '20-item FAR II drill', durationMinutes: 30, action: 'Solve 20 equity, EPS, cash-flow, ratio, governmental, and NFP scenarios.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'cpa-session-07',
      title: 'AUD Risk, COSO Assertions & Statistical Sampling (`MUS` & Attribute) Lab',
      sessionType: 'AUD TBS & sampling lab',
      durationMinutes: 55,
      domainId: 'cpa-d3-aud',
      purpose: 'Connect SOX independence, `DR = AR / (IR × CR)`, Vouching vs Tracing, MUS tainting math, and PCAOB opinions.',
      itemIds: items.filter((it) => it.domainId === 'cpa-d3-aud').slice(0, 20).map((it) => it.id),
      steps: [
        { order: 1, id: 'ws', label: 'AUD Task-Based Simulation', durationMinutes: 25, action: 'Complete Workshop 3 evaluating MUS misstatements and split FS/ICFR opinions.' },
        { order: 2, id: 'drill', label: '20-item AUD drill', durationMinutes: 30, action: 'Solve 20 independence, risk, assertion, sampling, opinion, and SSARS scenarios.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'cpa-session-08',
      title: 'REG Property Basis, Sec. 1031/1245 & Pass-Through Basis (`S-Corp vs Partnership`) Lab',
      sessionType: 'REG TBS & basis calculation lab',
      durationMinutes: 55,
      domainId: 'cpa-d4-reg',
      purpose: 'Master 1040 AGI floors, gift/inherited/1031/1245 basis & recapture, C-Corp M-1/DRD, and S-Corp vs Partnership debt basis.',
      itemIds: items.filter((it) => ['CPA4.1', 'CPA4.2', 'CPA4.3'].includes(it.topicIds[0])).slice(0, 20).map((it) => it.id),
      steps: [
        { order: 1, id: 'ws', label: 'REG Task-Based Simulation', durationMinutes: 25, action: 'Complete Workshop 4 computing Sec. 1245/1031, S-Corp vs Partnership loss limits, and Sec. 6651 penalties.' },
        { order: 2, id: 'drill', label: '20-item federal tax drill', durationMinutes: 30, action: 'Solve 20 individual, property basis, C-Corp, S-Corp, and Partnership items.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'cpa-session-09',
      title: 'REG Circular 230 Ethics, IRC Penalties & Business Law (`UCC vs Common Law`) Sprint',
      sessionType: 'Ethics, penalties & business law sprint',
      durationMinutes: 45,
      domainId: 'cpa-d4-reg',
      purpose: 'Contrast preparer authority thresholds (`40%/20%/>50%`), `5.0%/mo` penalties, UCC Art. 2 vs Common Law, Agency, Suretyship, and Bankruptcy.',
      itemIds: items.filter((it) => ['CPA4.4', 'CPA4.5'].includes(it.topicIds[0])).slice(0, 20).map((it) => it.id),
      steps: [
        { order: 1, id: 'qr', label: 'REG quick-reference & playbook review', durationMinutes: 15, action: 'Review Quick Reference 4 and Playbook 6 penalty and UCC forks.' },
        { order: 2, id: 'drill', label: '20-item ethics & law drill', durationMinutes: 30, action: 'Solve 20 Circular 230, statute-of-limitations, contract/UCC, surety, and bankruptcy items.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'cpa-session-10',
      title: 'Full 72-Item Timed CPA Core Integrated Simulation (120 Minutes)',
      sessionType: 'Full Core-balanced timed rehearsal',
      durationMinutes: 120,
      domainId: 'cpa-d1-far-reporting',
      purpose: 'Rehearse multi-testlet CPA Core pacing (~1.6 min/MCQ) evenly balanced across FAR I (25%), FAR II (25%), AUD (25%), and REG (25%).',
      itemIds: items.filter((_, i) => i % 4 === 0).slice(0, 72).map((it) => it.id),
      steps: [
        { order: 1, id: 'sim', label: '72-item mixed FAR/AUD/REG Core simulation', durationMinutes: 102, action: 'Complete 72 quantitative and conceptual CPA Core items under timed conditions.' },
        { order: 2, id: 'debrief', label: 'Playbook & schedule debrief', durationMinutes: 18, action: 'Map any missed items to Playbooks 1–6 and re-verify amortization/sampling/basis math.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
  ];

  const spacedReviewPlans = CPA_DOMAINS.map((dom, idx) => ({
    id: `cpa-spaced-${String(idx + 1).padStart(2, '0')}`,
    domainId: dom.id,
    title: `${dom.shortLabel} Spaced Retrieval Schedule`,
    diagnosticRouteId: topicDiagnosticRoutes[idx * 5]?.id || '',
    intervals: [
      { step: 1, hoursAfterInitial: 0, label: 'Day 0: Core domain GAAP/GAAS/IRC lessons + 5-item diagnostic bank' },
      { step: 2, hoursAfterInitial: 24, label: 'Day 1: Domain flashcards + missed-calculation retry' },
      { step: 3, hoursAfterInitial: 72, label: 'Day 3: Domain Task-Based Simulation (TBS) workshop + 15-item drill' },
      { step: 4, hoursAfterInitial: 168, label: 'Day 7: Quick-reference formulas + timed testlet pacing check' },
    ],
    unscored: true,
    releaseEligible: false,
  }));

  const unitReviewRoutes = CPA_DOMAINS.map((dom, idx) => {
    const chId = chapters[idx].id;
    const chItemIds = items.filter((i) => (i.chapterIds || []).includes(chId)).map((i) => i.id);
    return {
      id: `cpa-unit-route-${String(idx + 1).padStart(2, '0')}`,
      unitNumber: dom.number,
      domainId: dom.id,
      chapterId: chId,
      title: `Domain ${dom.number} Consolidation: ${dom.shortLabel}`,
      purpose: `Consolidate "${dom.label}" across 5 lessons, 5 inline knowledge checks, and ${chItemIds.length} linked CPA Core items.`,
      itemIds: chItemIds,
      unscored: true,
      releaseEligible: false,
    };
  });

  const foundationalIds = items.filter((i) => i.difficulty === 'foundational').slice(0, 60).map((i) => i.id);
  const moderateIds = items.filter((i) => i.difficulty === 'moderate').slice(0, 60).map((i) => i.id);
  const challengingIds = items.filter((i) => i.difficulty === 'challenging').slice(0, 60).map((i) => i.id);

  const reviewLadders = [
    {
      id: 'cpa-ladder-foundation',
      stage: 'foundation',
      title: 'Ladder 1: Core GAAP Classifications, GASB/NFP Rules, Independence & 1040/UCC Basics',
      description: 'Master OCI vs NI, depreciation/LCNRV, `GRaSPP` vs `ASC 958`, SOX/AICPA independence, Vouch vs Trace, Opinion `2×2`, and UCC vs Common Law.',
      itemIds: foundationalIds.length >= 20 ? foundationalIds : items.slice(0, 60).map((i) => i.id),
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'cpa-ladder-depth',
      stage: 'depth',
      title: 'Ladder 2: ASC 606/842/Bonds, Cash Flows/EPS, Audit Risk/MUS & Basis/Entity Tax',
      description: 'Execute SSP allocations, effective-interest bond tables, ASC 842 PV rollforwards, Indirect Cash Flows, `DR` & MUS sampling, and Sec. 1031/1245/S-Corp/Partnership basis.',
      itemIds: moderateIds.length >= 20 ? moderateIds : items.slice(60, 120).map((i) => i.id),
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'cpa-ladder-transfer',
      stage: 'transfer',
      title: 'Ladder 3: Multi-Step CPA Core Synthesis — Anti-Dilutive EPS, ICFR Splits & Dual-Basis/M-1',
      description: 'Solve 75+ passing-standard multi-step items combining contract losses, anti-dilution cascades, MUS stratum cutoffs, integrated ICFR/FS opinions, and Schedule M-1 / cosurety math.',
      itemIds: challengingIds.length >= 20 ? challengingIds : items.slice(-60).map((i) => i.id),
      unscored: true,
      releaseEligible: false,
    },
  ];

  const practiceForms = [0, 1, 2].map((formIdx) => {
    const formItems = [];
    for (let i = formIdx; i < items.length; i += 3) formItems.push(items[i].id);
    return {
      id: `cpa-form-${formIdx + 1}`,
      title: `CPA Core Foundations (FAR, AUD & REG) Practice Form ${formIdx + 1}`,
      description: `Unofficial ${formItems.length}-question balanced four-domain CPA Core sampler (25% FAR I, 25% FAR II, 25% AUD, 25% REG) for timed pacing practice only; does not predict official 0–99 AICPA/NASBA scaled scores (75 passing score).`,
      estimatedMinutes: 150,
      itemIds: formItems,
      unscored: true,
      officialItem: false,
      scorePrediction: false,
      releaseEligible: false,
    };
  });

  return {
    topicDiagnosticRoutes,
    studySessionPlans,
    spacedReviewPlans,
    unitReviewRoutes,
    reviewLadders,
    practiceForms,
  };
}

module.exports = {
  buildQuickReferenceCards,
  buildGlossary,
  buildMisconceptions,
  buildCpaWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
};
