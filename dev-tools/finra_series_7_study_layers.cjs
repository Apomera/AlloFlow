'use strict';

// Study Layers for FINRA Series 7 Top-Off (`finra-series-7-foundation-pilot`):
// 4 quickReference, 30 glossary, 6 playbooks, 4 unique unscored Series 7 case workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { SERIES_7_UNITS, SERIES_7_TOPICS } = require('./finra_series_7_blueprint.cjs');

function buildSeries7StudyLayers({ items, chapters }) {
  const byTopic = (tid) => items.filter((it) => it.topicId === tid).map((it) => it.id);

  const quickReference = [
    {
      id: 's7-qr-01',
      unitId: SERIES_7_UNITS[0].id,
      title: 'D1 Quick Reference: Reg BI, Rule 3260/POA, Rules 2210/2220, MPT Ratios & Retirement Rules',
      formulas: [
        'Reg BI 4 Obligations: Disclosure (Form CRS) · Care (costs/alternatives) · Conflict (ban product contests) · Compliance',
        'CAPM Expected Return = Rf + Beta × (Rm - Rf) | Alpha = Actual Return - CAPM Expected Return',
        'Sharpe Ratio = (Portfolio Return - Risk-Free Rate) / Standard Deviation | Treynor = (Rp - Rf) / Beta',
        'Rule 2210: Correspondence <=25 retail/30d | Retail >25 retail/30d (Pre-Use Principal) | Rule 2220 Options = ROP + 10 cal days',
        'Rule 2165 Senior Hold = 15 + 10 + 30 biz days | 72(t) SEPP = Later of 5 yrs or Age 59.5 | Indirect 401(k) Rollover = 20% WH',
      ],
      decisionRules: [
        'Rule 3260 requires prior written POA + principal approval for Action, Asset, or Amount; Time & Price discretion is 1-day verbal.',
        'Durable Power of Attorney survives mental incapacitation, yet EVERY Power of Attorney terminates immediately upon grantor death.',
        'Governmental 457(b) plans waive the 10% early penalty on separation from service; 403(b) plans invest only in mutual funds and annuities.',
      ],
      cautions: [
        'Institutional suitability exemption (>=$50M + affirmative independent judgment) satisfies only Customer-Specific—never Reasonable-Basis.',
        'Options retail communications distributed before ODD delivery may never name specific securities or show performance projections.',
      ],
    },
    {
      id: 's7-qr-02',
      unitId: SERIES_7_UNITS[1].id,
      title: 'D2 Quick Reference: Municipal DSCR/G-37, Convertibles, Accrued Interest, Bond Tax & Margin Math',
      formulas: [
        'DSCR = Net Revenues / Annual Debt Service | Syndicate Priority: 1. Presale -> 2. Group Net -> 3. Designated -> 4. Member',
        'Conversion Ratio = $1,000 / Conversion Price | Stock Parity = Bond Price / Ratio | Bond Parity = Stock Price × Ratio',
        'Tax-Equivalent Yield (TEY) = Muni Yield / (1 - Tax Rate) | Accrued Interest: Corp/Muni 30/360 · Treasuries Actual/Actual',
        'Long Margin: EQ = LMV - DR | SMA = EQ - 50% LMV | BP = 2 × SMA | Long Maint Call (25%): LMV = DR / 0.75',
        'Short Margin: EQ = CR - SMV | Short Maint Call (30%): SMV = CR / 1.30 | PDT = 4 Day Trades / 5 Biz Days -> $25,000 Equity',
      ],
      decisionRules: [
        'MSRB Rule G-37 caps MFP donations at $250 ONLY if entitled to vote for the official; violations trigger a 2-year ban on NEGOTIATED deals.',
        'Discount bonds: Nom < CY < YTM < YTC (quote YTM); Premium bonds: Nom > CY > YTM > YTC (quote lower YTC as Yield-to-Worst).',
        'Municipal OID accretes tax-free, secondary market discount is ordinary income even on munis, and muni premium amortization is mandatory with $0 deduction.',
      ],
      cautions: [
        'GNMA carries U.S. full faith and credit yet its monthly interest is fully taxable at federal, state, and local levels.',
        'SMA never drops merely from a stock price decline, and a $1,200 short sale still requires the full $2,000 FINRA minimum deposit.',
      ],
    },
    {
      id: 's7-qr-03',
      unitId: SERIES_7_UNITS[2].id,
      title: 'D3 Quick Reference: Options Hedges, Vertical Spreads (CAL/PSH), Straddles (SILO) & Non-Equity Rules',
      formulas: [
        'Covered Call (LS+SC): BE = Stock - Prem | Protective Put (LS+LP): BE = Stock + Prem | Short Stock + Long Call: BE = Short - Prem',
        'Call Spreads (CAL): BE = Lower Strike + Net Prem | Put Spreads (PSH): BE = Higher Strike - Net Prem',
        'All Vertical Spreads: Max Gain + Max Loss = Strike Width × 100 | Debit Loss = Net Debit | Credit Gain = Net Credit',
        'Straddle BE = Strike ± (Call Prem + Put Prem) | Strangle: Upper = Call K + Total, Lower = Put K - Total | SILO (Short Inside, Long Outside)',
        'Section 1256 (SPX/VIX): 60% Long-Term / 40% Short-Term | Same-Side Limits: Bullish (LC + SP) vs. Bearish (LP + SC)',
      ],
      decisionRules: [
        'Deliver OCC ODD at or before account approval; receive signed Options Agreement within 15 calendar days (else closing orders only).',
        'Debit spreads profit when the spread widens (both exercised); Credit spreads profit when the spread narrows (both expire worthless).',
        'FX Options (EPIC): Exporters buy Puts to hedge falling foreign currency; Importers buy Calls to hedge rising foreign currency.',
      ],
      cautions: [
        'Short Straddles and Short Strangles expose the writer to UNLIMITED upside risk from the uncovered short call leg.',
        'Buying a call option within 30 days of selling the underlying stock at a loss triggers an IRC §1091 wash sale.',
      ],
    },
    {
      id: 's7-qr-04',
      unitId: SERIES_7_UNITS[3].id,
      title: 'D4 Quick Reference: Funds/POP/LOI, Variable Annuities, DPPs/REITs, SLoBS/BLiSS, Ratios & Tax',
      formulas: [
        'Mutual Fund POP = NAV / (1 - SC%) | SC% = (POP - NAV) / POP | Max Load = 8.5% | No-Load 12b-1 <= 0.25% | LOI = 13 mo (90d backdate)',
        'Variable Annuity Payout: Compare Net Return directly to AIR | Nonqual Withdrawals = LIFO (100% Ordinary Income first + 10% <59.5)',
        'Working Capital = CA - CL | Current Ratio = CA / CL | Quick Ratio = (CA - Inventory) / CL | D/E = LT Debt / Equity',
        'EPS = (Net Income - Preferred Dividends) / Common Shares | P/E Ratio = Market Price / EPS',
        'Circuit Breakers: -7% (15m) / -13% (15m) / -20% (Day) | T+1 Settlement (Reg T T+3) | ACATS: 1 Biz Day Val / 3 Biz Days Transfer',
      ],
      decisionRules: [
        'ROA includes market appreciation with no deadline; 13-month LOI counts cash deposits only (up to 90-day backdate, non-binding).',
        'IRC §1035 permits tax-free Life->Life, Life->Annuity, and Annuity->Annuity swaps—NEVER Annuity->Life.',
        'DPP at-risk basis includes qualified nonrecourse debt ONLY for Real Estate LPs; REITs distribute >=90% taxable income and pass zero losses.',
      ],
      cautions: [
        'Use SLoBS (Sell Limit / Buy Stop above market) and BLiSS (Buy Limit / Sell Stop below market); never charge both markup and commission.',
        'High Short Interest is a BULLISH technical signal (pent-up buying demand), and Head-and-Shoulders Top is a bearish reversal.',
      ],
    },
  ];

  const glossary = [
    { term: 'Regulation Best Interest (Reg BI)', definition: 'SEC rule requiring broker-dealers making recommendations to retail customers to satisfy Disclosure, Care, Conflict of Interest, and Compliance obligations without putting firm interests ahead of the client.', unitId: SERIES_7_UNITS[0].id },
    { term: 'Form CRS (Client Relationship Summary)', definition: 'Concise disclosure document delivered to retail investors summarizing brokerage/advisory services, fees, conflicts of interest, standard of conduct, and disciplinary history.', unitId: SERIES_7_UNITS[0].id },
    { term: 'FINRA Rule 3260 (Discretionary Accounts)', definition: 'Rule mandating prior written customer authorization and principal acceptance whenever a representative chooses Action, Asset, or Amount, with a one-day verbal exception for Time and Price.', unitId: SERIES_7_UNITS[0].id },
    { term: 'Durable Power of Attorney', definition: 'Written third-party authorization that remains effective if the grantor becomes mentally incapacitated, yet terminates immediately upon the grantor’s death.', unitId: SERIES_7_UNITS[0].id },
    { term: 'FINRA Rule 2210 (Public Communications)', definition: 'Supervisory standard dividing communications into Correspondence (<=25 retail/30d), Retail Communications (>25 retail/30d requiring pre-use principal approval), and Institutional Communications.', unitId: SERIES_7_UNITS[0].id },
    { term: 'Sharpe Ratio', definition: 'Risk-adjusted performance metric dividing portfolio excess return over the risk-free rate by total portfolio standard deviation; higher values indicate better return per unit of total risk.', unitId: SERIES_7_UNITS[0].id },
    { term: 'CAPM Alpha', definition: 'Measure of active portfolio performance equal to actual portfolio return minus the return predicted by the Capital Asset Pricing Model given the portfolio’s systematic Beta.', unitId: SERIES_7_UNITS[0].id },
    { term: 'Section 72(t) SEPP', definition: 'Substantially Equal Periodic Payments exception waiving the 10% early IRA/plan penalty if unchanged payments continue for the later of 5 full years or attaining age 59.5.', unitId: SERIES_7_UNITS[0].id },
    { term: 'Debt Service Coverage Ratio (DSCR)', definition: 'Municipal revenue bond safety metric computed as Net Revenues divided by total annual principal and interest debt service; ratios above 1.25x–2.0x signal strong credit coverage.', unitId: SERIES_7_UNITS[1].id },
    { term: 'MSRB Rule G-37 (Pay-to-Play)', definition: 'Municipal rule capping Municipal Finance Professional donations at $250 per election only for issuer officials the MFP can vote for, imposing a 2-year negotiated underwriting ban on violations.', unitId: SERIES_7_UNITS[1].id },
    { term: 'Convertible Bond Parity', definition: 'Equivalence relationship where Stock Parity equals Bond Market Price divided by Conversion Ratio ($1,000 / Conversion Price) and Bond Parity equals Stock Price multiplied by Conversion Ratio.', unitId: SERIES_7_UNITS[1].id },
    { term: 'Planned Amortization Class (PAC) CMO', definition: 'Mortgage-backed CMO tranche offering the most predictable principal repayment schedule because Companion (Support) tranches absorb excess prepayment and extension fluctuations.', unitId: SERIES_7_UNITS[1].id },
    { term: 'Tax-Equivalent Yield (TEY)', definition: 'Yield a taxable corporate bond would need to equal a tax-exempt municipal bond’s after-tax return, calculated as Municipal Yield divided by (1 minus Marginal Federal Tax Rate).', unitId: SERIES_7_UNITS[1].id },
    { term: 'Special Memorandum Account (SMA)', definition: 'High-water line of credit inside a margin account capturing excess equity above 50% Reg T; never decreases from stock price declines and generates 2× SMA buying power.', unitId: SERIES_7_UNITS[1].id },
    { term: 'FINRA Rule 4210 Maintenance Call', definition: 'Minimum equity threshold requiring at least 25% equity on long margin accounts (call at Debit / 0.75) and 30% equity on short margin accounts (call at Credit / 1.30).', unitId: SERIES_7_UNITS[1].id },
    { term: 'Pattern Day Trader (PDT)', definition: 'Margin customer executing 4 or more day trades within 5 business days (>6% of total trades), required to maintain at least $25,000 minimum equity before day trading.', unitId: SERIES_7_UNITS[1].id },
    { term: 'OCC Options Disclosure Document (ODD)', definition: 'Mandatory risk disclosure booklet ("Characteristics and Risks of Standardized Options") that must be delivered to every options customer at or before account approval.', unitId: SERIES_7_UNITS[2].id },
    { term: 'Option Greeks (Delta, Gamma, Theta, Vega)', definition: 'Risk metrics measuring option sensitivity to underlying price (Delta), Delta acceleration (Gamma), daily time decay (Theta), and 1% implied volatility shifts (Vega).', unitId: SERIES_7_UNITS[2].id },
    { term: 'Covered Call vs. Protective Put', definition: 'Covered Call (long stock + short call) generates income with BE = Stock - Prem; Protective Put (long stock + long put) creates a downside floor with BE = Stock + Prem.', unitId: SERIES_7_UNITS[2].id },
    { term: 'Vertical Debit vs. Credit Spread', definition: 'Same-expiration, different-strike same-class option spread where Debit spreads profit when the spread widens and Credit spreads profit when the spread narrows; Gain + Loss = Width × 100.', unitId: SERIES_7_UNITS[2].id },
    { term: 'Long vs. Short Straddle', definition: 'Simultaneous Call and Put at the exact same strike and expiration with dual breakevens (Strike ± Total Premium); Long profits outside (high volatility), Short profits inside (flat market) with unlimited risk.', unitId: SERIES_7_UNITS[2].id },
    { term: 'IRC Section 1256 Contracts', definition: 'Broad-based index and VIX options marked to market annually and taxed at a favorable hybrid 60% long-term and 40% short-term capital gain/loss rate regardless of holding period.', unitId: SERIES_7_UNITS[2].id },
    { term: 'Rights of Accumulation (ROA) vs. LOI', definition: 'ROA combines current market value (including appreciation) of family funds with new purchases for breakpoints; a 13-month LOI (90-day backdate) counts cash purchases only.', unitId: SERIES_7_UNITS[3].id },
    { term: 'Assumed Interest Rate (AIR)', definition: 'Benchmark conservative return used to calculate variable annuity monthly payouts; payouts rise when net separate-account return exceeds AIR and fall when net return trails AIR.', unitId: SERIES_7_UNITS[3].id },
    { term: 'IRC Section 1035 Exchange', definition: 'Tax-free insurance swap permitting Life-to-Life, Life-to-Annuity, and Annuity-to-Annuity exchanges while strictly prohibiting tax-free exchanges from an Annuity into Life Insurance.', unitId: SERIES_7_UNITS[3].id },
    { term: 'Direct Participation Program (DPP)', definition: 'Pass-through limited partnership (real estate, oil/gas, equipment leasing) offering K-1 deductions alongside high illiquidity and passive-only loss limitations under IRC §469.', unitId: SERIES_7_UNITS[3].id },
    { term: 'SEC Regulation SHO', definition: 'Short-sale rule requiring affirmative share locate prior to shorting, mandatory fail-to-deliver close-outs, and the Rule 201 Alternative Uptick circuit breaker after a 10% intraday drop.', unitId: SERIES_7_UNITS[3].id },
    { term: 'SEC Rule 10b-10 Trade Confirmation', definition: 'Post-trade disclosure sent at or before T+1 settlement detailing broker capacity (agent commission vs. principal markup), price, yield-to-worst on callable bonds, and material call features.', unitId: SERIES_7_UNITS[3].id },
    { term: 'ACATS (FINRA Rule 11870)', definition: 'Automated Customer Account Transfer Service requiring delivering broker-dealers to validate transfer instructions within 1 business day and complete standard asset delivery within 3 business days.', unitId: SERIES_7_UNITS[3].id },
    { term: 'Quick (Acid-Test) Ratio', definition: 'Strict corporate liquidity ratio equal to (Current Assets minus Inventory) divided by Current Liabilities, measuring ability to meet short-term obligations without liquidating inventory.', unitId: SERIES_7_UNITS[3].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 's7-pb-01',
      unitId: SERIES_7_UNITS[0].id,
      title: 'Separating Reg BI Obligations, Rule 3260 Discretion, Durable POA & Rule 2210/2220 Windows',
      misconception: 'Assuming a Durable POA survives death, or treating a 30-client retail email as Correspondence or filing options ads 10 business days after use.',
      remediationSteps: [
        'Lock Reg BI Conflict bans (no product-specific limited-time sales contests) and verify institutional exemption requires >=$50M + affirmative independent judgment.',
        'Apply the 3 As for Rule 3260 (Action/Asset/Amount = written POA; Time/Price = 1-day verbal) and terminate EVERY POA (including Durable!) at the grantor’s death.',
        'Separate Rule 2210 (<=25 retail/30d = Correspondence; >25 = Pre-Use Principal) from Rule 2220 Options Retail Ads (ROP pre-use + 10 CALENDAR days pre-use FINRA filing).',
      ],
      practiceItemIds: [...byTopic('1.1').slice(0, 2), ...byTopic('1.2').slice(0, 2), ...byTopic('1.3').slice(0, 2)],
    },
    {
      id: 's7-pb-02',
      unitId: SERIES_7_UNITS[1].id,
      title: 'Eliminating Bond Taxation (Muni OID vs. Market Discount vs. Premium) & Accrued Interest Errors',
      misconception: 'Treating secondary-market municipal bond discount as federally tax-free, or deducting mandatory municipal bond premium amortization.',
      remediationSteps: [
        'Distinguish Muni OID (accreted tax-free!) from Secondary Market Discount (taxed as ORDINARY INCOME even on municipal bonds!).',
        'Enforce Municipal Premium Amortization as MANDATORY straight-line basis reduction with $0 tax deduction (whereas corporate/Treasury premium amortization is optional and offsets taxable interest).',
        'Calculate accrued interest up to (excluding!) T+1 settlement using 30/360 for corporate/municipal bonds and Actual/Actual for U.S. Treasuries.',
      ],
      practiceItemIds: [...byTopic('2.2').slice(0, 2), ...byTopic('2.3').slice(0, 2), ...byTopic('2.4').slice(0, 2)],
    },
    {
      id: 's7-pb-03',
      unitId: SERIES_7_UNITS[1].id,
      title: 'Zero-Error Long & Short Margin Math: SMA High-Water, 50% Retention & 0.75 / 1.30 Maintenance',
      misconception: 'Lowering SMA when stock drops, dividing by 0.25 on long maintenance calls, or applying the 100%-under-$2,000 rule to a $1,400 short sale.',
      remediationSteps: [
        'Memorize Long Maintenance Call LMV = Debit / 0.75 (25% min) and Short Maintenance Call SMV = Credit / 1.30 (30% min).',
        'Remember SMA is a high-water credit line that rises with excess equity (BP = 2 × SMA) and NEVER declines merely from market drops; restricted sales retain 50% to pay down DR.',
        'Require the full $2,000 minimum deposit on ANY short sale regardless of size, and enforce $25,000 minimum equity for Pattern Day Traders (4+ day trades in 5 business days).',
      ],
      practiceItemIds: [...byTopic('2.5').slice(0, 6)],
    },
    {
      id: 's7-pb-04',
      unitId: SERIES_7_UNITS[2].id,
      title: 'Mastering Vertical Spreads (CAL/PSH) & Straddle/Strangle Dual Breakevens (SILO)',
      misconception: 'Confusing Bull Put (credit) with Bear Put (debit), or forgetting to sum BOTH call and put premiums for straddle/strangle breakevens.',
      remediationSteps: [
        'Use CAL (Call Add to Lower strike) for BOTH Bull Call and Bear Call breakevens, and PSH (Put Subtract from Higher strike) for BOTH Bull Put and Bear Put breakevens.',
        'Verify Max Gain + Max Loss = Strike Width × 100 on every vertical spread; Debit spreads widen to win, Credit spreads narrow to expire worthless.',
        'Sum BOTH Call + Put premiums for Straddles (Strike ± Total) and Strangles (Call K + Total / Put K - Total), and apply SILO (Short Inside, Long Outside).',
      ],
      practiceItemIds: [...byTopic('3.3').slice(0, 3), ...byTopic('3.4').slice(0, 3)],
    },
    {
      id: 's7-pb-05',
      unitId: SERIES_7_UNITS[2].id,
      title: 'Pinning Covered/Protective Hedges, Section 1256 60/40 Index Options & Same-Side Position Limits',
      misconception: 'Using a short put to cap unlimited short-stock risk, or adding Long Calls + Long Puts together toward FINRA position limits.',
      remediationSteps: [
        'Hedge Short Stock upside risk with a LONG CALL (BE = Short - Prem), hedge Long Stock downside with a LONG PUT (BE = Stock + Prem), and generate income with a COVERED CALL (BE = Stock - Prem).',
        'Apply IRC §1256 60% LT / 40% ST tax treatment and T+1 cash settlement (European style) to SPX and VIX broad-based index options.',
        'Aggregate FINRA Rule 2360 position limits strictly by market bias: Bullish side = Long Calls + Short Puts; Bearish side = Long Puts + Short Calls.',
      ],
      practiceItemIds: [...byTopic('3.2').slice(0, 3), ...byTopic('3.5').slice(0, 3)],
    },
    {
      id: 's7-pb-06',
      unitId: SERIES_7_UNITS[3].id,
      title: 'Navigating Mutual Fund POP/LOI, Variable Annuity AIR/1035, DPP Basis & SLoBS/BLiSS Orders',
      misconception: 'Dividing sales charge by NAV instead of POP, comparing VA returns to last month instead of AIR, or placing a Buy Limit above market to protect a short.',
      remediationSteps: [
        'Compute Mutual Fund POP = NAV / (1 - SC%) and SC% = (POP - NAV) / POP; keep market appreciation inside ROA ONLY (never LOI).',
        'Compare Variable Annuity net return directly against AIR, tax nonqualified LIFO withdrawals as ordinary income (+10% <59.5), and block Annuity -> Life §1035 swaps.',
        'Place orders with SLoBS (Sell Limit / Buy Stop above) and BLiSS (Buy Limit / Sell Stop below), and strip Inventory from the Quick Ratio.',
      ],
      practiceItemIds: [...byTopic('4.1').slice(0, 2), ...byTopic('4.2').slice(0, 2), ...byTopic('4.4').slice(0, 2)],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 's7-ws-01-regbi-accounts-retirement',
      title: 'Workshop 1 (Domain 1): Reg BI Suitability, Durable POA Termination, Rule 2210 Comms & 72(t)/MPT Case',
      chapterId: 's7-ch-01',
      unitId: SERIES_7_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A registered representative manages four client events in one week: (1) A 56-year-old corporate executive wants to roll $300,000 from her 401(k) into an IRA and begin IRC Section 72(t) SEPP withdrawals immediately, while asking whether a check payable to her personally is faster; (2) A retail equity fund earned 14.0% with a Beta of 1.2 and 10% standard deviation when the risk-free rate is 4.0% and the S&P 500 returned 10.0%; (3) The attorney-in-fact holding a Durable Full POA calls at 2:00 PM to liquidate stocks after the elderly account owner passed away that morning; and (4) The rep plans to email a product commentary to 30 retail clients within two weeks. Prepare a structured Series 7 supervisory compliance memo.',
      stimulus: 'Age 56 401(k) Rollover + 72(t) SEPP | Fund 14% ret, Beta 1.2, SD 10%, Rf 4%, Mkt 10% | Durable POA Grantor Deceased | Mass Email to 30 Retail Clients.',
      taskParts: [
        'Advise on direct rollover vs. 20% mandatory indirect withholding and determine the exact minimum age through which 72(t) SEPP payments must continue unmodified.',
        'Calculate the fund’s CAPM expected return, exact Alpha, and Sharpe Ratio to evaluate risk-adjusted efficiency under the Reg BI Care Obligation.',
        'State the required account action upon learning of the Durable POA grantor’s death and classify the 30-client email under FINRA Rule 2210.',
      ],
      planningFrame: [
        { step: '1. Rollover & 72(t) SEPP', guidance: 'Direct trustee-to-trustee rollover avoids 20% mandatory federal withholding (60-day indirect check withholds $60,000!). Starting 72(t) SEPP at age 56 requires continuing until LATER of 5 yrs (age 61) or 59.5 -> Age 61!' },
        { step: '2. CAPM Alpha & Sharpe', guidance: 'CAPM = 4% + 1.2 × (10% - 4%) = 11.2% -> Alpha = 14.0% - 11.2% = +2.80%! Sharpe = (14.0 - 4.0) / 10.0 = 1.00!' },
        { step: '3. POA & Rule 2210', guidance: 'Durable POA terminates IMMEDIATELY at death -> refuse trade, freeze account, cancel open orders, await Letters Testamentary! Emailing 30 retail clients (>25 in 30d) = Retail Communication requiring PRE-USE Principal approval!' },
      ],
      sampleOutline: [
        'Retirement Rollover & 72(t) Suitability: Execute a direct trustee-to-trustee transfer into the IRA to avoid the mandatory 20% federal withholding ($60,000) triggered by taking a personal check. Because the client initiates Section 72(t) SEPP at age 56, distributions must continue unchanged until the LATER of 5 full years or age 59.5—requiring unmodified payments until age 61 to prevent retroactive 10% penalties plus interest.',
        'MPT Performance Metrics: Under CAPM, expected return = 4% + 1.2 × (10% - 4%) = 11.2%, yielding positive Alpha of +2.80% (14.0% - 11.2%). Dividing excess return (10.0%) by standard deviation (10.0%) produces a Sharpe Ratio of 1.00.',
        'POA Termination & Rule 2210 Supervision: All Powers of Attorney—including Durable POAs—expire instantly at the grantor’s death; reject the attorney-in-fact’s sell order, freeze the account, cancel open orders, and require a Death Certificate and Letters Testamentary. Sending an email to 30 retail clients within 30 calendar days exceeds the 25-investor Correspondence ceiling, classifying it as a Retail Communication requiring pre-use Registered Principal approval.',
      ],
      commonPitfalls: [
        'Allowing the Durable POA holder to execute liquidations because the POA was labeled "durable."',
        'Stopping 72(t) SEPP payments at age 59.5 instead of waiting 5 full years until age 61.',
      ],
      successCriteria: [
        '20% indirect withholding avoidance and Age 61 72(t) SEPP end date are exact.',
        'CAPM (11.2%), Alpha (+2.80%), and Sharpe Ratio (1.00) are calculated accurately.',
        'Immediate death termination of Durable POA and >25 Retail Communication pre-use approval rule are cited.',
      ],
    },
    {
      id: 's7-ws-02-muni-convertible-margin',
      title: 'Workshop 2 (Domain 2): Municipal TEY/Premium Tax, Convertible Parity & Long/Short Margin Maintenance Audit',
      chapterId: 's7-ch-02',
      unitId: SERIES_7_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'An affluent client in the 32% federal tax bracket asks you to analyze three fixed-income and margin positions: (1) Comparing a 3.40% tax-exempt municipal bond (purchased at 108 with 8 years remaining) against a 4.80% taxable corporate bond; (2) Evaluating a $1,000 par convertible bond with a $25 conversion price trading at 112 while the common stock trades at $30; and (3) Checking two margin accounts—a Long account with $48,000 LMV and $20,000 Debit Balance, and a Short account with $39,000 Credit Balance and $24,000 SMV. Draft a Series 7 quantitative advisory brief.',
      stimulus: '32% Bracket | 3.40% Muni @ 108 (8yr) vs 4.80% Corp | $1,000 Conv Bond @ 112 ($25 conv price, stock $30) | Long Margin ($48k LMV / $20k DR) | Short Margin ($39k CR / $24k SMV).',
      taskParts: [
        'Compute the municipal bond’s Tax-Equivalent Yield, identify the superior after-tax choice, and calculate adjusted cost basis after 3 years of mandatory premium amortization.',
        'Compute the convertible bond’s conversion ratio, stock parity price, and bond parity value to determine whether an immediate arbitrage spread exists.',
        'Compute Long Equity, Long SMA, Long Buying Power, Long 25% Maintenance Call LMV, and Short 30% Maintenance Call SMV.',
      ],
      planningFrame: [
        { step: '1. TEY & Muni Basis', guidance: 'TEY = 3.40% / (1 - 0.32) = 5.00% (> 4.80% corp -> Muni wins!). Mandatory straight-line amortization = ($1,080 - $1,000) / 8 = $10/yr (NO deduction!) -> Basis after 3 yrs = $1,080 - $30 = $1,050!' },
        { step: '2. Convertible Parity', guidance: 'Conv Ratio = $1,000 / $25 = 40 shares. Stock Parity = $1,120 / 40 = $28.00 (< $30 stock). Bond Parity = 40 × $30 = $1,200 (> $1,120 bond -> trading at $80 discount to parity, arbitrage buy bond / convert / sell stock!).' },
        { step: '3. Long & Short Margin', guidance: 'Long: EQ = $48k - $20k = $28k; 50% Reg T = $24k -> SMA = $4,000 (BP = $8,000); Long Maint Call LMV = $20,000 / 0.75 = $26,666.67! Short: Short Maint Call SMV = $39,000 / 1.30 = $30,000!' },
      ],
      sampleOutline: [
        'Municipal TEY & Premium Basis: Dividing 3.40% by (1 - 0.32) produces a 5.00% Tax-Equivalent Yield, outperforming the 4.80% corporate bond after federal taxes. Because municipal premium amortization is mandatory with zero tax deduction, the $80 premium amortizes at $10/year over 8 years, reducing adjusted cost basis to $1,050 after 3 years.',
        'Convertible Arbitrage Parity: At a $25 conversion price, the bond converts into 40 common shares ($1,000 / $25). With the stock at $30, Bond Parity equals $1,200 (40 × $30) while the bond trades at only $1,120 (Stock Parity = $28.00), creating an $80 arbitrage profit by buying the bond, converting to 40 shares, and selling at $30.',
        'Long & Short Margin Controls: In the long account, Equity = $28,000 ($48,000 - $20,000), Excess Equity / SMA = $4,000 ($28,000 - $24,000), Buying Power = $8,000 (2 × $4,000), and a FINRA 25% maintenance call triggers if LMV drops to $26,666.67 ($20,000 / 0.75). In the short account, a FINRA 30% maintenance call triggers if SMV rises to $30,000 ($39,000 / 1.30).',
      ],
      commonPitfalls: [
        'Claiming an annual tax deduction for the $10/year municipal bond premium amortization.',
        'Dividing Debit Balance by 0.25 or Credit Balance by 0.30 instead of 0.75 (long) and 1.30 (short).',
      ],
      successCriteria: [
        '5.00% TEY and $1,050 adjusted municipal basis (mandatory, non-deductible) are exact.',
        '40-share conversion ratio, $28 stock parity, and $1,200 bond parity are verified.',
        'Long SMA ($4,000), BP ($8,000), Long Call ($26,666.67), and Short Call ($30,000) are exact.',
      ],
    },
    {
      id: 's7-ws-03-options-hedges-spreads-straddle',
      title: 'Workshop 3 (Domain 3): Vertical Spreads (CAL/PSH), Long Straddle Volatility & §1256 Index Option Desk Review',
      chapterId: 's7-ch-03',
      unitId: SERIES_7_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'An options-approved margin customer asks your desk to price and risk-check three multi-leg positions before entering orders: (1) Bull Put Credit Spread: Sell 1 ABC 50 Put @ 6 and Buy 1 ABC 40 Put @ 2; (2) Long Straddle ahead of an FDA ruling: Buy 1 BIO 65 Call @ 3.50 and Buy 1 BIO 65 Put @ 2.50; and (3) Closing a 15-day holding in SPX broad-based index calls for a $10,000 gain, while also checking whether the customer’s 15,000 Long Calls + 12,000 Short Puts on ABC combine under FINRA position limits. Prepare a complete Series 7 options risk summary.',
      stimulus: 'Bull Put: Short 50P @ 6 / Long 40P @ 2 | Long Straddle: Long 65C @ 3.50 / Long 65P @ 2.50 | SPX 15-Day Gain $10,000 | ABC: 15k LC + 12k SP.',
      taskParts: [
        'Calculate Net Credit, Breakeven (PSH), Maximum Gain, and Maximum Loss for the ABC Bull Put Spread, and state what spread behavior maximizes profit.',
        'Calculate Total Cost/Max Loss, Upper Breakeven, Lower Breakeven, and profit zone (SILO) for the BIO Long Straddle.',
        'Apply IRC Section 1256 to the 15-day SPX index option profit and evaluate same-side FINRA Rule 2360 position-limit aggregation for the 15,000 LC + 12,000 SP.',
      ],
      planningFrame: [
        { step: '1. Bull Put Spread', guidance: 'Net Credit = 6 - 2 = 4 -> Max Gain = $400; Width = 10 -> Max Loss = (10 - 4) × 100 = $600; PSH Breakeven = 50 - 4 = $46! Profits when spread NARROWS and both puts expire worthless above $50!' },
        { step: '2. Long Straddle', guidance: 'Total Debit = 3.50 + 2.50 = 6.00 -> Max Loss = $600 (at $65); Upper BE = 65 + 6 = $71; Lower BE = 65 - 6 = $59; SILO -> Long profits OUTSIDE ($71+ or $59-) with unlimited upside!' },
        { step: '3. §1256 & Limits', guidance: 'SPX = broad-based index (§1256 cash-settled European) -> $10,000 taxed as $6,000 Long-Term (60%) + $4,000 Short-Term (40%) despite 15-day hold! Position Limits: Long Calls + Short Puts are BOTH BULLISH -> combine to 27,000 same-side contracts!' },
      ],
      sampleOutline: [
        'ABC Bull Put Credit Spread: Net Credit equals $4 ($6 - $2), capping Maximum Gain at $400 if ABC stays at or above $50 and both puts expire worthless (spread narrows to zero). Maximum Loss equals (10 - 4) × 100 = $600 at or below $40, and applying PSH sets Breakeven at $46 ($50 - $4).',
        'BIO Long Straddle: Combined debit equals $6.00 ($3.50 + $2.50), fixing Maximum Loss at $600 if BIO closes precisely at $65. Dual breakevens sit at $59 ($65 - $6) and $71 ($65 + $6); under SILO, this long volatility play profits outside those bounds with unlimited upside.',
        'SPX §1256 Tax & Position Limits: Broad-based SPX index options settle in cash (T+1, European-style) and qualify under IRC §1256, taxing the 15-day $10,000 profit as $6,000 Long-Term (60%) and $4,000 Short-Term (40%). Under FINRA Rule 2360, Long Calls and Short Puts share the Bullish side of the market, aggregating to 27,000 same-side contracts.',
      ],
      commonPitfalls: [
        'Adding the $4 net credit to the $40 strike ($44) instead of subtracting from the $50 strike ($46) on a put spread.',
        'Taxing the 15-day SPX index option gain at 100% short-term rates or failing to combine Long Calls with Short Puts.',
      ],
      successCriteria: [
        'Bull Put Max Gain ($400), Max Loss ($600), and Breakeven ($46) are exact.',
        'Long Straddle Max Loss ($600), Lower BE ($59), and Upper BE ($71) are verified.',
        '§1256 60/40 split ($6k LT / $4k ST) and 27,000 bullish same-side limit aggregation are exact.',
      ],
    },
    {
      id: 's7-ws-04-packaged-execution-ratios',
      title: 'Workshop 4 (Domain 4): Mutual Fund POP/LOI, Variable Annuity LIFO/1035, ACATS & Financial Ratio Triage',
      chapterId: 's7-ch-04',
      unitId: SERIES_7_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'Complete a four-part Domain 4 review for a brokerage client portfolio: (1) A Class A mutual fund has a $23.75 NAV and a 5.0% front-end load, and the client invested $20,000 60 days ago and wants to sign a $50,000 Letter of Intent; (2) At age 62, the client withdraws $50,000 from a nonqualified variable annuity ($100,000 after-tax basis, $140,000 current value) and asks to §1035-exchange the remaining annuity into a Variable Universal Life policy; (3) The client transfers the brokerage account via ACATS while holding a short stock position at $60 needing an upside stop order; and (4) Evaluate an issuer with $600,000 Current Assets ($150,000 Inventory), $250,000 Current Liabilities, $10M Net Income, $2M Preferred Dividends, 4M Common Shares, and a $36 stock price.',
      stimulus: 'Fund: $23.75 NAV, 5% Load, $20k 60d ago + $50k LOI | VA: $100k basis, $140k val, $50k withdrawal, Annuity->VUL swap | Short @ $60 + ACATS | CA $600k (Inv $150k), CL $250k, NI $10M, Pref $2M, 4M Sh, Price $36.',
      taskParts: [
        'Compute the mutual fund Public Offering Price (POP), verify LOI backdating eligibility/remaining timeframe, and confirm whether market appreciation counts toward the LOI.',
        'Determine the exact LIFO tax breakdown of the $50,000 nonqualified variable annuity withdrawal and rule on the proposed Annuity -> VUL §1035 exchange.',
        'Specify the exact stop order (SLoBS/BLiSS) protecting the $60 short stock, state the ACATS 1-day/3-day timeline, and compute Current Ratio, Quick Ratio, EPS, and P/E Ratio.',
      ],
      planningFrame: [
        { step: '1. Fund POP & LOI', guidance: 'POP = $23.75 / (1 - 0.05) = $25.00! Backdating 60 days is valid (<=90-day cap!), leaving 11 months of the 13-month LOI to deposit $30,000 in CASH (market appreciation does NOT count toward an LOI!).' },
        { step: '2. VA LIFO & §1035', guidance: 'Nonqualified VA withdrawals are LIFO: first $40,000 ($140k - $100k) = 100% ORDINARY INCOME (no 10% penalty at age 62!), remaining $10,000 = tax-free return of basis! Annuity -> VUL is PROHIBITED tax-free under §1035!' },
        { step: '3. Orders, ACATS & Ratios', guidance: 'Short @ $60 -> BUY STOP above $60 (SLoBS!). ACATS: 1 biz day validate + 3 biz days deliver! Current = $600k/$250k = 2.40x; Quick = ($600k-$150k)/$250k = 1.80x; EPS = ($10M-$2M)/4M = $2.00; P/E = $36/$2 = 18.0x!' },
      ],
      sampleOutline: [
        'Mutual Fund POP & LOI: Dividing $23.75 NAV by 0.95 yields a $25.00 POP. Because the prior $20,000 purchase occurred within 90 calendar days (60 days ago), backdating the 13-month LOI is permitted, leaving 11 months to contribute $30,000 in new cash deposits (market appreciation counts for ROA, not LOI).',
        'Variable Annuity LIFO & §1035: Pre-annuitization withdrawals from a nonqualified variable annuity follow LIFO, taxing the entire $40,000 gain as ordinary income (zero 10% penalty since age 62 > 59.5) and treating the remaining $10,000 as tax-free return of basis. Exchanging an Annuity into a Variable Universal Life policy is NOT tax-free under IRC §1035.',
        'Execution, ACATS & Fundamental Ratios: Protect the $60 short stock using a Buy Stop placed ABOVE $60 (SLoBS). Under ACATS, the delivering firm validates in 1 business day and completes asset transfer within 3 business days. Financial ratios equal 2.40x Current Ratio ($600k / $250k), 1.80x Quick Ratio ($450k / $250k), $2.00 Common EPS (($10M - $2M) / 4M), and 18.0x P/E Ratio ($36 / $2.00).',
      ],
      commonPitfalls: [
        'Allowing market appreciation to fulfill the remaining $30,000 of a 13-month Letter of Intent.',
        'Forgetting to subtract $2M preferred dividends from $10M net income when calculating Common EPS.',
      ],
      successCriteria: [
        'POP ($25.00), 11-month remaining LOI window, and cash-only LOI rule are exact.',
        'LIFO $40k ordinary income / $10k tax-free basis and §1035 Annuity->Life prohibition are verified.',
        'Buy Stop above $60, ACATS 1+3 days, Current (2.40x), Quick (1.80x), EPS ($2.00), and P/E (18.0x) are exact.',
      ],
    },
  ];

  const flashcards = [
    { id: 's7-fc-01', unitId: SERIES_7_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'List the four component obligations of SEC Regulation Best Interest (Reg BI) and what Conflict bans.', back: 'Reg BI requires (1) Disclosure (Form CRS + fees/conflicts), (2) Care (diligence, costs, alternatives), (3) Conflict of Interest (banning time-limited, product-specific sales contests/quotas), and (4) Compliance written policies.' },
    { id: 's7-fc-02', unitId: SERIES_7_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'What are the "3 As" of FINRA Rule 3260 discretionary authority, and when is verbal discretion allowed?', back: 'Choosing Action (buy/sell), Asset (security), or Amount (quantity) requires prior written customer POA and principal acceptance; Time and Price discretion alone is allowed verbally for the same trading day only.' },
    { id: 's7-fc-03', unitId: SERIES_7_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare FINRA Rule 2210 Correspondence vs. Retail Communications and Rule 2220 Options Retail Ads.', back: 'Rule 2210 Correspondence reaches <=25 retail investors in 30 days (post-use review); Retail reaches >25 (pre-use Principal approval); Rule 2220 Options Retail Ads need ROP pre-use approval and 10-calendar-day pre-use FINRA filing.' },
    { id: 's7-fc-04', unitId: SERIES_7_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the formulas for CAPM Expected Return, Alpha, and the Sharpe Ratio.', back: 'CAPM Expected Return = Rf + Beta × (Rm - Rf); Alpha = Actual Return - CAPM Expected Return; Sharpe Ratio = (Portfolio Return - Risk-Free Rate) / Standard Deviation (excess return per unit of total risk).' },
    { id: 's7-fc-05', unitId: SERIES_7_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast 403(b) investment limits, 457(b) early penalty rules, 72(t) SEPP duration, and indirect 401(k) rollovers.', back: '403(b) plans hold only mutual funds and annuities; governmental 457(b) plans waive the 10% early penalty on separation; 72(t) SEPP runs until the later of 5 years or age 59.5; indirect 401(k) rollovers trigger 20% mandatory withholding.' },
    { id: 's7-fc-06', unitId: SERIES_7_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the municipal syndicate order priority (P-G-D-M) and MSRB Rule G-37 pay-to-play limits.', back: 'Municipal syndicate priority is (1) Presale, (2) Group Net, (3) Designated, and (4) Member. MSRB G-37 allows an MFP max $250 per election ONLY if entitled to vote for the official; violations trigger a 2-year negotiated business ban.' },
    { id: 's7-fc-07', unitId: SERIES_7_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Give the formulas for Convertible Ratio, Stock Parity, Bond Parity, and accrued interest day counts.', back: 'Conversion Ratio = $1,000 / Conversion Price; Stock Parity = Bond Price / Ratio; Bond Parity = Stock Price × Ratio. Accrued interest counts up to (excluding) T+1 using 30/360 for corporate/muni and Actual/Actual for Treasuries.' },
    { id: 's7-fc-08', unitId: SERIES_7_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast GNMA vs. FNMA/FHLMC backing, Prepayment vs. Extension risk, and CMO PAC vs. Z-Tranches.', back: 'GNMA is the only MBS backed by U.S. full faith and credit (yet fully taxable); falling rates trigger Prepayment risk while rising rates cause Extension risk; PAC CMOs are most predictable via Support tranches, while Z-tranches accrue phantom tax.' },
    { id: 's7-fc-09', unitId: SERIES_7_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast Municipal OID, Municipal Secondary Market Discount, Municipal Bond Premium, and TEY.', back: 'Muni OID accretes tax-free; Muni secondary-market discount is taxed as ordinary income; Muni bond premium amortization is mandatory with zero tax deduction; Tax-Equivalent Yield = Muni Yield / (1 - Marginal Federal Tax Rate).' },
    { id: 's7-fc-10', unitId: SERIES_7_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State Long and Short Margin maintenance call formulas, SMA rules, restricted retention, and PDT equity.', back: 'Long 25% call LMV = Debit / 0.75; Short 30% call SMV = Credit / 1.30; SMA never drops from market declines (BP = 2 × SMA); restricted sales retain 50% to cut Debit; Pattern Day Traders (4 trades/5d) require $25,000 minimum equity.' },
    { id: 's7-fc-11', unitId: SERIES_7_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the 4-step options account opening sequence and define Delta, Gamma, Theta, and Vega.', back: 'Sequence: (1) Deliver ODD at/before approval, (2) ROP approval, (3) Initial trade, (4) Signed Options Agreement <=15 calendar days (else closing only). Delta = price/$1; Gamma = dDelta; Theta = time decay; Vega = implied volatility.' },
    { id: 's7-fc-12', unitId: SERIES_7_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Give the breakeven formulas for Covered Calls, Protective Puts, and Short Stock + Long Call hedges.', back: 'Covered Call (income) BE = Stock Cost - Call Premium; Protective Put (downside floor) BE = Stock Cost + Put Premium; Short Stock + Long Call (caps unlimited upside risk) BE = Short Sale Price - Call Premium.' },
    { id: 's7-fc-13', unitId: SERIES_7_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How do CAL, PSH, and Strike Width govern all four vertical option spreads?', back: 'CAL: Call Spreads (Bull/Bear Call) BE = Lower Strike + Net Premium. PSH: Put Spreads (Bull/Bear Put) BE = Higher Strike - Net Premium. Across all 4 vertical spreads, Max Gain + Max Loss = Strike Width × 100.' },
    { id: 's7-fc-14', unitId: SERIES_7_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the dual breakeven formulas and SILO profit zones for Long/Short Straddles and Strangles.', back: 'Straddle BEs = Strike ± (Call + Put); Strangle Upper BE = Call Strike + Total, Lower BE = Put Strike - Total. Under SILO (Short Inside, Long Outside), Long profits from big breakouts and Short profits in flat markets with unlimited upside risk.' },
    { id: 's7-fc-15', unitId: SERIES_7_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize SPX/VIX §1256 taxation, FX options (EPIC), and same-side position limits.', back: 'Broad-based index/VIX options are cash-settled (T+1, European) and taxed 60% LT / 40% ST under §1256. FX uses EPIC (Exporters buy Puts, Importers buy Calls). Same-side limits group Bullish (LC + SP) separately from Bearish (LP + SC).' },
    { id: 's7-fc-16', unitId: SERIES_7_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Give Mutual Fund POP and Sales Charge % formulas and contrast ROA vs. 13-Month Letter of Intent.', back: 'POP = NAV / (1 - SC%) and SC% = (POP - NAV) / POP (max load 8.5%; no-load 12b-1 <=0.25%). ROA counts current market value including appreciation; a 13-month LOI (90-day backdate) counts new cash deposits only.' },
    { id: 's7-fc-17', unitId: SERIES_7_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain Variable Annuity AIR payouts, LIFO withdrawal taxation, FINRA Rule 2330, and IRC §1035 swaps.', back: 'Compare Separate Account net return directly to AIR (above = payout up, below = down); nonqualified withdrawals follow LIFO (ordinary income first + 10% <59.5); Rule 2330 requires 7-biz-day principal review; §1035 bans Annuity -> Life.' },
    { id: 's7-fc-18', unitId: SERIES_7_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast DPP at-risk basis, Oil & Gas IDC vs. Depletion, REIT 75%/90% rules, and Structured Note risk.', back: 'DPP basis = Cash + Recourse (+ Qualified Nonrecourse ONLY for Real Estate LPs); Wildcatting maximizes IDC while Income programs yield Depletion; REITs hold >=75% RE, pay >=90% income, pass $0 losses; Structured Notes carry issuer bank credit risk.' },
    { id: 's7-fc-19', unitId: SERIES_7_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recall SLoBS/BLiSS order placement, Reg SHO Rule 201, Circuit Breakers, T+1, and ACATS timelines.', back: 'SLoBS (Above: Sell Limit / Buy Stop) and BLiSS (Below: Buy Limit / Sell Stop). Reg SHO Rule 201 triggers at -10% (rest of day + next day). Circuit Breakers halt at -7%/-13% (15m) and -20% (day). Regular settlement is T+1 (Reg T T+3); ACATS is 1d val / 3d transfer.' },
    { id: 's7-fc-20', unitId: SERIES_7_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State Quick Ratio, EPS, P/E, Head-and-Shoulders vs. High Short Interest, and Wash Sale / NIIT triggers.', back: 'Quick = (CA - Inv) / CL; EPS = (NI - Pref Div) / Common Shares; P/E = Price / EPS. Head-and-Shoulders Top = bearish reversal; High Short Interest = bullish buying demand. Wash Sale = ±30d (incl. calls/IRAs); NIIT = 3.8% above $200k/$250k MAGI.' },
  ];

  const memoryAids = [
    {
      id: 's7-aid-01',
      unitId: SERIES_7_UNITS[0].id,
      title: 'D1 Memory Anchor: "D-C-C-C Reg BI · 3 As Rule 3260 · <=25 Corr · 457(b) Zero Penalty"',
      content: 'Reg BI = Disclosure, Care, Conflict (ban product contests), Compliance. Institutional exemption = >=$50M + independent judgment. Rule 3260 = Action/Asset/Amount (written POA); Time/Price = 1-day verbal. ALL POAs end at death! Rule 2210 <=25 retail = Corr; Rule 2220 Options = ROP + 10 cal days pre-use. Sharpe divides by Std Dev; 457(b) waives 10% early penalty; 72(t) = later of 5yr or 59.5.',
    },
    {
      id: 's7-aid-02',
      unitId: SERIES_7_UNITS[1].id,
      title: 'D2 Memory Anchor: "P-G-D-M Syndicate · G-37 $250 Vote · Muni Prem Mand · DR/0.75 & CR/1.30"',
      content: 'Syndicate = Presale -> Group Net -> Designated -> Member. G-37 = $250 ONLY if entitled to vote (else 2-yr negotiated ban). Conv Ratio = $1,000 / Conv Price; 30/360 Corp/Muni vs. Actual/Actual Tsy. GNMA = full faith + taxable; PAC = safest CMO. Muni OID = tax-free, Secondary Market Disc = ordinary, Muni Prem = mandatory amort ($0 ded). Long call = DR / 0.75; Short call = CR / 1.30; PDT = $25k.',
    },
    {
      id: 's7-aid-03',
      unitId: SERIES_7_UNITS[2].id,
      title: 'D3 Memory Anchor: "CAL & PSH Spreads · SILO Straddles · EPIC FX · §1256 60/40 · 15-Day ODD"',
      content: 'ODD <= Approval -> Trade -> Signed Agreement <= 15 cal days. Covered Call BE = S - P; Protective Put BE = S + P; Short Stock + Long Call BE = Short - P. Call Spreads (CAL) = Low + Net; Put Spreads (PSH) = High - Net; Gain + Loss = Width × 100. Straddle BE = K ± Total (SILO = Short Inside, Long Outside). SPX/VIX = Cash/European/60-40 §1256. Limits: Bull (LC+SP) vs. Bear (LP+SC).',
    },
    {
      id: 's7-aid-04',
      unitId: SERIES_7_UNITS[3].id,
      title: 'D4 Memory Anchor: "POP = NAV/(1-SC) · VA AIR & LIFO · SLoBS/BLiSS · 7-13-20 Breakers · ACATS 1+3"',
      content: 'POP = NAV / (1 - SC%); Max Load 8.5%; ROA counts appreciation, 13m/90d LOI counts cash only. VA compares return directly to AIR; nonqual LIFO = ordinary income; §1035 never Annuity -> Life. Real Estate LP ONLY adds qual nonrecourse basis; REIT = 75%/90% ($0 losses). SLoBS above / BLiSS below; Breakers -7%/-13%/-20%; T+1 / ACATS 1+3d; Quick strips Inventory; High Short Interest = Bullish.',
    },
  ];

  const topicDiagnosticRoutes = SERIES_7_TOPICS.map((t) => {
    const unit = SERIES_7_UNITS.find((u) => u.id === t.unitId);
    return {
      topicId: t.id,
      topicLabel: t.label,
      unitId: t.unitId,
      chapterId: `s7-ch-0${unit.number}`,
      itemIds: byTopic(t.id),
      recommendedThreshold: 0.75,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const uIdx = Math.floor(idx / 2.5);
    const ch = chapters[Math.min(uIdx, chapters.length - 1)];
    const startSec = (idx % 2) * 2;
    const secSlice = ch.sections.slice(startSec, startSec + 3);
    const topicIds = SERIES_7_TOPICS.filter((t) => t.unitId === ch.unitId).slice(startSec, startSec + 3).map((t) => t.id);
    const targetItems = items.filter((it) => topicIds.includes(it.topicId)).slice(0, 15);
    return {
      id: `s7-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${ch.title.replace(/^Chapter \d+: /, '')} — Block ${(idx % 2) + 1}`,
      unitId: ch.unitId,
      chapterId: ch.id,
      estimatedMinutes: 35,
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Complete ${secSlice.map((s) => s.heading).join(' & ')} and score >= 75% on 15 targeted FINRA Series 7 items.`,
    };
  });

  const spacedReviewPlans = SERIES_7_UNITS.map((u, idx) => ({
    id: `s7-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = SERIES_7_UNITS.map((u, idx) => ({
    id: `s7-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: [
      's7-diag-01-suitability-accounts-comms',
      's7-diag-02-debt-muni-margin-engine',
      's7-diag-03-options-payoff-matrix',
      's7-diag-04-packaged-execution-analysis',
    ][idx],
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 's7-ladder-foundation',
      title: 'Ladder 1: Reg BI, Municipal Basics, Option Mechanics & Mutual Fund Core (50 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 50).map((it) => it.id),
    },
    {
      id: 's7-ladder-applied',
      title: 'Ladder 2: Rule 3260/2210, Bond Tax/Convertibles, Hedges/Spreads & Execution (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 's7-ladder-mastery',
      title: 'Ladder 3: Advanced Margin Calls, Vertical/Straddle Math, §1256, DPPs & Ratios (45 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard' || it.difficulty === 'medium').slice(0, 45).map((it) => it.id),
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    for (const u of SERIES_7_UNITS) {
      const uItems = items.filter((it) => it.domainId === u.id);
      formItems.push(...uItems.slice(fIdx * 25, fIdx * 25 + 25));
    }
    return {
      id: `s7-form-${fIdx + 1}`,
      title: `FINRA Series 7 Top-Off Timed Form ${fIdx + 1} (100 Items · 180 Min)`,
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

module.exports = { buildSeries7StudyLayers };
