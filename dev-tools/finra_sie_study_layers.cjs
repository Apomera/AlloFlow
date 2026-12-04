'use strict';

// Study layers for FINRA SIE Native Learning Library (canonical ap-native Hub schema):
// 4 quickReference, 30 glossary, 6 misconceptionRemediationPlaybooks,
// 4 unscored FINRA SIE Compliance & Suitability Workshops (100% unique fields matching #387 titles),
// 20 source-reviewed flashcards (back >= 80c, reviewStatus: 'source-reviewed-editorial-pass'),
// 4 memoryAids, 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 timed 75-item practiceForms.

const { SIE_UNITS, TOPIC_SPECS, unitReferences } = require('./finra_sie_blueprint.cjs');

function chId(unitNum) {
  return `sie-ch-${String(unitNum).padStart(2, '0')}`;
}

function unitId(unitNum) {
  return SIE_UNITS[unitNum - 1].id;
}

function buildSieStudyLayers(chapters, items) {
  // 1. Quick Reference Cards (4 — 1 per section)
  const quickReference = [
    {
      id: 'sie-qr-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Capital Markets Quick Reference: Regulators, Offerings & Fed Policy',
      formulas: [
        'SIPC = $500,000 total ($250,000 cash sub-limit) for broker insolvency ONLY | FDIC = $250,000 bank deposit insurance.',
        'Accredited Investor (Reg D): $200k individual / $300k joint income (2 yrs) OR $1,000,000 net worth EXCLUDING primary residence.',
      ],
      decisionRules: [
        'MSRB writes municipal rules (NO enforcement — FINRA/SEC/bank regulators enforce); ABC = Agency/Broker/Commission; DPM = Dealer/Principal/Markup.',
        'Fed BUYS Treasuries = Injects Reserves / Lowers Rates (Easy); Fed SELLS = Drains Reserves / Raises Rates (Tight); Discount Rate = Set by Fed.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'sie-qr-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Products & Risks Quick Reference: Bond Seesaw, Options, Mutual Funds & Annuities',
      formulas: [
        'CY = Annual Coupon / Market Price | TEY = Muni Yield / (1 − Tax Bracket) | POP = NAV / (1 − Sales Charge %) | 1% = 100 bps.',
        'Call BE = Strike + Prem ("Call UP") | Put BE = Strike − Prem ("Put DOWN") | Treasury Quote 98-16 = (98 + 16/32)% × $1,000 = $985.',
      ],
      decisionRules: [
        'Discount Bond: Nom < CY < YTM < YTC | Premium Bond: Nom > CY > YTM > YTC | Call risk spikes when interest rates FALL!',
        'Max FINRA mutual fund load = 8.5%; LOI = 13 months (90-day backdate); REIT >= 90% income (NO loss pass-through); Variable Annuity = Security/LIFO ordinary income.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'sie-qr-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Trading, T+1 Settlement, Reg T Margin, Accounts & AML Quick Reference',
      formulas: [
        'Reg T Initial = 50% ($2,000 FINRA min, max 100% of buy) | Long Maint Call = Debit / 0.75 | Short Maint Call = Credit / 1.30 | Buying Power = 2 × SMA.',
        'Regular-Way Settlement (Stocks/Corp/Muni/Treas/Options) = T+1 (May 2024!) | Cash Settlement = T+0 | Cash-Div Ex-Date = Record Date!',
      ],
      decisionRules: [
        'SLoBS (Sell Limit, Buy Stop) ABOVE market; BLiSS (Buy Limit, Sell Stop) BELOW market; Customer BUYS at Ask, SELLS at Bid.',
        'JTWROS = Survivor; JTIC = Estate; UGMA = 1 Minor/1 Custodian/NO Margin; CTR = Cash > $10,000 (15d); SAR = Suspicious >= $5,000 (30d, NO tip-off!).',
      ],
      references: unitReferences(3),
    },
    {
      id: 'sie-qr-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Regulatory Framework Quick Reference: U4/U5, CE, OBA/PST, Gifts & Arbitration',
      formulas: [
        'Form U4 update <= 30d (10d for Statutory Disqualification) | Form U5 <= 30d | FINRA Post-U5 Jurisdiction = 2 yrs | SIE Valid = 4 yrs | MQP = 5 yrs.',
        'FINRA Gift Cap = $100/person/yr | MSRB G-37 Political Cap = $250/election (ONLY if entitled to vote!) -> 2-yr negotiated muni ban.',
      ],
      decisionRules: [
        'OBA (Rule 3270 non-securities) = Prior Written NOTICE; Compensated PST (Rule 3280 "selling away") = Prior Written APPROVAL + Firm Books/Supervision.',
        'Correspondence <= 25 retail (post-review); Retail > 25 (PRIOR principal approval); Written Complaints = 4 yrs; Arbitration = Binding/No Appeal (<= $50k Simplified).',
      ],
      references: unitReferences(4),
    },
  ];

  // 2. Glossary (30 terms)
  const glossarySpecs = [
    [1, 'SIPC Coverage ($500k / $250k)', 'Securities Investor Protection Corporation coverage protecting customers up to $500,000 ($250,000 cash sub-limit) upon broker-dealer insolvency, never market losses.'],
    [1, 'MSRB (Municipal Securities Rulemaking Board)', 'Self-regulatory board drafting municipal bond rules without direct enforcement authority; enforced by FINRA, SEC, and federal bank regulators.'],
    [1, 'Firm Commitment vs. Best Efforts', 'Underwriting structures distinguishing principal risk (bank buys entire issue under Firm Commitment) from agency risk (issuer keeps unsold shares under Best Efforts).'],
    [1, 'Regulation D (Accredited Investor)', 'Private placement registration exemption permitting unlimited Accredited Investors ($200k/$300k income or $1M net worth excluding primary residence).'],
    [1, 'Rule 144 (Restricted & Control Stock)', 'SEC safe harbor requiring a 6-month holding period for restricted stock of reporting issuers and 90-day volume limits (greater of 1% or 4-wk avg) for affiliates.'],
    [1, 'Open Market Operations (OMO)', 'Primary FOMC monetary policy tool: buying Treasuries injects reserves and lowers rates; selling Treasuries drains reserves and raises rates.'],
    [1, 'Discount Rate vs. Federal Funds Rate', 'Discount Rate is set directly by the Federal Reserve for direct bank borrowing; Federal Funds Rate is the overnight interbank lending rate targeted by FOMC.'],
    [2, 'Preemptive Rights vs. Warrants', 'Rights are short-term (30–60d) options priced below market preserving ownership; Warrants are long-term sweeteners priced above market at issuance.'],
    [2, 'American Depositary Receipt (ADR)', 'U.S. dollar-denominated negotiable receipt trading on U.S. markets representing foreign shares, carrying foreign currency and political risk.'],
    [2, 'Current Yield & Yield to Maturity (YTM)', 'Current Yield divides annual coupon by market price; YTM reflects total annualized return including coupon plus discount gain or premium loss to maturity.'],
    [2, 'Tax-Equivalent Yield (TEY)', 'Formula comparing tax-free municipal bonds to taxable corporate bonds: TEY = Municipal Yield / (1 − Investor Federal Tax Bracket).'],
    [2, 'Duration & Interest-Rate Risk', 'Sensitivity of a bond\'s market price to interest-rate movements; longer maturities and lower coupon rates produce higher duration and price volatility.'],
    [2, 'General Obligation (GO) vs. Revenue Bond', 'GO municipal bonds are backed by full faith, credit, and taxing power (voter approval required); Revenue bonds are backed solely by project user fees.'],
    [2, 'Intrinsic Value vs. Time Value', 'Intrinsic value is the in-the-money profit of an option (never negative); Time value equals Option Premium minus Intrinsic Value and decays toward expiration.'],
    [2, 'Covered Call vs. Protective Put', 'Covered Call (Long Stock + Short Call) earns income in flat markets; Protective Put (Long Stock + Long Put) hedges downside crash risk.'],
    [2, 'Public Offering Price (POP)', 'Open-end mutual fund purchase price including front-end sales load: POP = NAV / (1 − Sales Charge %); FINRA caps sales loads at 8.5%.'],
    [2, 'Letter of Intent (LOI) & Breakpoints', 'Non-binding 13-month pledge (backdatable 90 days) enabling Class A mutual fund buyers to qualify for volume-discount breakpoint sales charges.'],
    [2, 'Variable Annuity (Separate Account)', 'Tax-deferred insurance security whose investment risk resides with the owner; withdrawals follow LIFO ordinary-income taxation plus 10% penalty before age 59½.'],
    [2, 'REIT (Real Estate Investment Trust)', 'Exchange-traded or private real estate vehicle distributing >= 90% of taxable income to shareholders without passing through tax losses.'],
    [3, 'SLoBS / BLiSS Order Placement', 'Order-book mnemonic: Sell Limit & Buy Stop sit ABOVE current market price; Buy Limit & Sell Stop sit BELOW current market price.'],
    [3, 'T+1 Regular-Way Settlement', 'SEC Rule 15c6-1 standard (effective May 28, 2024) settling corporate equities, corporate/muni/Treasury bonds, and options one business day after trade date.'],
    [3, 'Regulation T (50% Initial Margin)', 'Federal Reserve rule setting 50% initial equity requirement on marginable securities purchases and requiring cash-account payment by S+2 (T+3 under T+1).'],
    [3, 'Maintenance Margin (25% Long / 30% Short)', 'FINRA Rule 4210 equity floors triggering maintenance calls below Debit / 0.75 (long accounts) or above Credit / 1.30 (short accounts).'],
    [3, 'JTWROS vs. JTIC', 'Joint account forms: JTWROS transfers a deceased owner\'s equal share automatically to the survivor; JTIC allows unequal shares passing to the decedent\'s estate.'],
    [3, 'Front-Running & Churning', 'Prohibited practices: Front-running trades ahead of a known market-moving block order; Churning executes excessive trades solely to generate commissions.'],
    [3, 'CTR (> $10,000) & SAR (>= $5,000)', 'FinCEN Bank Secrecy Act filings: CTR reports daily cash exceeding $10,000 within 15 days; SAR confidentially reports suspicious activity >= $5,000 within 30 days.'],
    [4, 'Form U4 & Form U5', 'CRD filings for licensing/updates (U4, updated <= 30d / 10d for statutory disqualification) and rep termination (U5, filed <= 30d; 2-yr FINRA jurisdiction).'],
    [4, 'OBA (Rule 3270) vs. PST (Rule 3280)', 'Outside Business Activities (non-securities) require prior written notice; Compensated Private Securities Transactions ("selling away") require prior written approval and supervision.'],
    [4, 'FINRA Rule 3220 ($100 Gift Limit)', 'Prohibits business-related gifts exceeding $100 per person per year to employees of another firm; ordinary host-attended business entertainment is exempt.'],
    [4, 'MSRB Rule G-37 & FINRA Arbitration', 'G-37 caps MFP donations at $250/election ONLY if entitled to vote (2-yr muni ban if violated); FINRA Arbitration resolves monetary disputes via binding, non-appealable awards.'],
  ];
  const glossary = glossarySpecs.map(([u, term, definition], idx) => ({
    id: `sie-gl-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(u),
    chapterId: chId(u),
    term,
    definition,
    references: unitReferences(u),
  }));

  // 3. Misconception Remediation Playbooks (6)
  const misconceptionRemediationPlaybooks = [
    {
      id: 'sie-play-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Separating Regulators, SIPC vs. FDIC & Federal Reserve OMO Direction',
      misconception: 'Assuming MSRB enforces rules, thinking SIPC insures against market drops, or reversing FOMC Buy/Sell Treasury rate effects.',
      diagnosticSignal: 'Missed Section 1 items on SIPC limits, Reg D Accredited net worth, or monetary vs. fiscal policy.',
      remediationSteps: [
        'Pair SIPC ($500k/$250k cash, broker insolvency only) against FDIC ($250k bank deposits) and remember MSRB writes rules while FINRA/SEC/banks enforce.',
        'Exclude primary residence equity from the $1,000,000 Accredited Investor test and keep cooling-off period limited to non-binding Indications of Interest.',
        'Lock in "Buy Bonds = Big Bucks" (Fed buying Treasuries injects cash and lowers rates) vs. "Sell = Shrink" (drains reserves and raises rates).',
      ],
      targetItemIds: items.filter((i) => i.domainId === unitId(1)).slice(0, 6).map((i) => i.id),
      references: unitReferences(1),
    },
    {
      id: 'sie-play-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Mastering the Bond Yield Seesaw, Treasury 1/32 Quotes & TEY Math',
      misconception: 'Reversing YTC/YTM on premium bonds, quoting Treasuries in 1/8ths, or recommending tax-free munis inside an IRA.',
      diagnosticSignal: 'Missed Section 2 debt items on yield ordering, duration volatility, callable bonds, or Tax-Equivalent Yield.',
      remediationSteps: [
        'Sketch the Bond Seesaw: Discount (< $1,000) -> Nom < CY < YTM < YTC; Premium (> $1,000) -> Nom > CY > YTM > YTC (YTC is LOWEST on premium bonds!).',
        'Convert Treasury bond quotes strictly in 32nds (98-16 = 98.5% = $985) and compute TEY = Muni Yield / (1 − Tax Bracket) — NEVER multiply by (1 − Tax)!',
        'Tie longest maturity + lowest coupon to highest interest-rate volatility (duration), and remember issuers call bonds when market interest rates FALL.',
      ],
      targetItemIds: items.filter((i) => i.domainId === unitId(2)).slice(26, 32).map((i) => i.id),
      references: unitReferences(2),
    },
    {
      id: 'sie-play-03',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Zero-Error Options Breakevens, Intrinsic/Time Value & Mutual Fund POP',
      misconception: 'Adding premium on Put breakevens, calling Short Put loss unlimited, or computing mutual fund POP as NAV × (1 + load).',
      diagnosticSignal: 'Missed Section 2 options or packaged-product math items on breakevens, max gain/loss, POP, or variable annuities.',
      remediationSteps: [
        'Use "Call UP" (Strike + Premium) and "Put DOWN" (Strike − Premium) for BOTH buyers and sellers; ONLY Long Call max gain and Short Naked Call max loss are unlimited!',
        'Divide NAV by (1 − Sales Charge %) for mutual fund POP ($19 / 0.95 = $20.00) and cap FINRA front-end loads at 8.5% (no-load 12b-1 <= 0.25%).',
        'Remember Variable Annuities are securities in a Separate Account taxed as LIFO ordinary income (+10% penalty before 59½), while REITs pass through >= 90% income with NO tax losses.',
      ],
      targetItemIds: items.filter((i) => i.domainId === unitId(2)).slice(54, 60).map((i) => i.id),
      references: unitReferences(2),
    },
    {
      id: 'sie-play-04',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Executing SLoBS/BLiSS Orders, May 2024 T+1 Settlement & Reg T Margin Math',
      misconception: 'Using outdated T+2 settlement, confusing Stop vs. Limit triggers, or dividing short margin credit by 0.70 instead of 1.30.',
      diagnosticSignal: 'Missed Section 3 items on order placement, T+1 ex-dividend dates, Reg T 50%, or 25%/30% maintenance calls.',
      remediationSteps: [
        'Plot "SLoBS over BLiSS": Sell Limit & Buy Stop sit ABOVE market; Buy Limit & Sell Stop sit BELOW market; Stop orders trigger MARKET orders.',
        'Lock in May 2024 T+1 Regular-Way Settlement for stocks, corporate/muni/Treasury bonds, and options — making Cash-Dividend Ex-Date EQUAL to Record Date!',
        'Verify margin maintenance formulas: Long Call = Debit / 0.75 (25% floor); Short Call = Credit / 1.30 (30% floor); Loan Consent is OPTIONAL.',
      ],
      targetItemIds: items.filter((i) => i.domainId === unitId(3)).slice(0, 6).map((i) => i.id),
      references: unitReferences(3),
    },
    {
      id: 'sie-play-05',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Differentiating Accounts (JTWROS/JTIC/UGMA/IRA) & Catching AML Red Flags',
      misconception: 'Allowing margin in UGMA accounts, applying RMDs to Roth IRAs, or filing CTRs on $10,000 bank wires.',
      diagnosticSignal: 'Missed Section 3 items on account registrations, retirement/529 plans, prohibited trading, or FinCEN CTR/SAR triggers.',
      remediationSteps: [
        'Contrast JTWROS (equal -> survivor) vs. JTIC (unequal OK -> estate), UGMA (1 minor/1 custodian/NO margin), Roth IRA (tax-free/NO RMD), and Trad IRA (RMD age 73).',
        'Separate Front-Running (ahead of block order), Churning (excessive turnover), Freeriding (90-day freeze), and Backing Away (dishonoring firm quote).',
        'File CTRs ONLY for CASH > $10,000 (15 days); file confidential SARs for suspicious activity/structuring >= $5,000 (30 days) — NEVER tip off the customer!',
      ],
      targetItemIds: items.filter((i) => i.domainId === unitId(3)).slice(57, 63).map((i) => i.id),
      references: unitReferences(3),
    },
    {
      id: 'sie-play-06',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Applying FINRA Licensing, OBA vs. PST, $100 Gifts, G-37 & Arbitration Rules',
      misconception: 'Reversing OBA notice vs. PST approval, mailing $150 tickets as "entertainment," or calling FINRA Arbitration appealable.',
      diagnosticSignal: 'Missed Section 4 items on Form U4/U5, annual CE/MQP, Rule 3270/3280, Rule 3220, MSRB G-37, or Rule 2210.',
      remediationSteps: [
        'Lock timelines: U4 updates <= 30d (10d SD), U5 <= 30d (2-yr FINRA jurisdiction), Annual CE Dec 31 (miss -> CE Inactive, zero pay), MQP = 5 yrs, Complaints = 4 yrs.',
        'Distinguish OBA (3270 non-securities = Prior Written NOTICE) from Compensated PST (3280 selling away = Prior Written APPROVAL + Firm Books/Supervision).',
        'Remember: Gift cap = $100 (host must ATTEND entertainment); G-37 = $250 ONLY if entitled to vote (2-yr ban); Arbitration = Binding/No Appeal; Code of Procedure = Appealable.',
      ],
      targetItemIds: items.filter((i) => i.domainId === unitId(4)).slice(0, 6).map((i) => i.id),
      references: unitReferences(4),
    },
  ];

  // 4. Four Unscored FINRA SIE Compliance & Suitability Workshops (exact titles from #387, 100% unique arrays)
  const constructedResponseWorkshops = [
    {
      id: 'sie-ws-01',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Workshop 1: Bond Yield, Tax-Equivalent & Interest-Rate Risk Analysis',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 25,
      prompt: 'A high-income client in the 32% federal tax bracket is comparing three fixed-income alternatives: (Bond A) A 6% corporate bond trading at a discount of $800; (Bond B) A 4.08% in-state municipal General Obligation bond trading at par ($1,000); and (Bond C) A 25-year U.S. Treasury bond quoted at 98-16. The client also asks whether to hold Bond B inside their Traditional IRA and what happens if the Federal Reserve sells Treasuries.',
      taskParts: [
        '(a) Compute Current Yield on Bond A and order its Nominal, Current Yield, YTM, and YTC from lowest to highest',
        '(b) Calculate Tax-Equivalent Yield on Bond B, convert Bond C\'s 98-16 Treasury quote to exact dollars, and evaluate placing Bond B inside a Traditional IRA',
        '(c) Explain how FOMC selling Treasuries impacts interest rates, bond prices, and which bond carries the highest interest-rate (duration) risk',
      ],
      planningFrame: [
        'Bond A Discount Analysis: Annual coupon = $60; Current Yield = $60 / $800 = 7.50%; because Bond A trades at a discount (< $1,000), yield order climbs Nominal (6.0%) < CY (7.50%) < YTM < YTC',
        'Bond B TEY, Bond C Quote & IRA Trap: TEY = 4.08% / (1 − 0.32) = 4.08% / 0.68 = 6.00% comparable taxable yield; Bond C 98-16 = (98 + 16/32)% × $1,000 = 98.5% × $1,000 = $985.00; NEVER place tax-exempt municipal Bond B inside a Traditional IRA because IRA withdrawals are already taxed as ordinary income (wasting the tax break for lower yield!)',
        'Fed OMO & Duration Risk: FOMC selling Treasuries drains bank reserves -> tightens money supply -> raises interest rates -> pushes ALL existing bond prices DOWN; the 25-year Treasury (Bond C) carries the longest maturity/duration and greatest price volatility',
      ],
      successCriteria: [
        'Computes exact Current Yield of 7.50% on Bond A and orders discount yields accurately (Nominal < CY < YTM < YTC)',
        'Computes exact 6.00% Tax-Equivalent Yield on Bond B, exact $985.00 dollar price for 98-16, and rejects placing a municipal bond in an IRA',
        'Connects FOMC Treasury sales to rising rates/falling bond prices and identifies longest maturity (Bond C) as carrying highest interest-rate/duration risk',
      ],
      sampleOutline: [
        '1. Discount Corporate Bond (Bond A): Annual interest is $60, giving Current Yield = $60 ÷ $800 = 7.50%. Because it trades below par, Nominal (6.00%) < CY (7.50%) < YTM < YTC.',
        '2. Muni TEY, Treasury Quote & IRA Screening: Bond B\'s Tax-Equivalent Yield is 4.08% ÷ (1 − 0.32) = 6.00%, and Bond C\'s quote of 98-16 equals 98.50% of $1,000 = $985.00. Keep Bond B in a taxable account—never inside a Traditional IRA where tax-free interest converts to ordinary taxable income upon distribution.',
        '3. Fed Policy & Duration: Selling Treasuries pulls cash from banks, raising interest rates and lowering existing bond prices; Bond C\'s 25-year maturity gives it the highest duration and price volatility.',
      ],
      commonPitfalls: [
        'Multiplying 4.08% by (1 − 0.32) instead of DIVIDING by (1 − 0.32) in the Tax-Equivalent Yield formula',
        'Interpreting Treasury quote 98-16 as $981.60 instead of 98 and 16/32nds ($985.00)',
        'Recommending tax-exempt municipal bonds inside a tax-deferred IRA',
      ],
      references: unitReferences(2),
    },
    {
      id: 'sie-ws-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Workshop 2: Options Payoff, Breakeven & Hedging Strategy Worksheet',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 25,
      prompt: 'An options-approved customer holds 100 shares of XYZ stock bought at $52 and evaluates three separate single-leg option trades: (Trade 1) Buy 1 XYZ Oct 50 Put @ 3.50 as a protective hedge; (Trade 2) Sell 1 XYZ Oct 60 Call @ 2.50 against the 100 shares as a covered call; and (Trade 3) Speculate separately by selling 1 UNCOVERED (naked) XYZ Oct 60 Call @ 2.50.',
      taskParts: [
        '(a) Compute standalone Breakeven, Max Gain, and Max Loss for a Long 50 Put @ 3.50 and explain how pairing it with 100 shares of XYZ hedges downside crash risk',
        '(b) Compute Breakeven and Max Gain for the Covered Call (Long 100 XYZ @ $52 + Short 60 Call @ 2.50) and identify the market outlook it fits',
        '(c) Contrast the risk profile of Trade 2 (Covered Call) against Trade 3 (Uncovered/Naked Short Call) and identify required OCC pre-approval documentation',
      ],
      planningFrame: [
        'Long 50 Put & Protective Hedge: Standalone Put BE = $50 − $3.50 = $46.50 ("Put Down"); standalone Max Loss = $350 premium; standalone Max Gain = ($50 − $3.50) × 100 = $4,650; paired with 100 long shares at $52, it locks in a $50 floor (combined BE = $52 + $3.50 = $55.50; max loss capped at $5.50/share = $550!)',
        'Covered Call Analysis: Long 100 shares @ $52 + Short 60 Call @ $2.50 -> Breakeven = $52 − $2.50 = $49.50; Max Gain (if called away at $60) = ($60 − $52 + $2.50) × 100 = $1,050; best suited for neutral to mildly bullish income generation (does NOT protect against a major crash!)',
        'Uncovered Call & OCC Compliance: Selling a Naked 60 Call @ $2.50 caps Max Gain at $250 premium while exposing the writer to UNLIMITED loss if XYZ rallies sharply; deliver the OCC Options Disclosure Document (ODD) at or before account approval, obtain ROP approval, and receive signed Options Agreement within 15 days!',
      ],
      successCriteria: [
        'Computes exact Put BE ($46.50), standalone max gain ($4,650) / max loss ($350), and protective-put downside floor protection',
        'Computes exact Covered Call BE ($49.50) and Max Gain ($1,050) and recognizes neutral/mildly bullish income purpose',
        'Identifies UNLIMITED loss risk on a Naked Short Call and cites OCC Options Disclosure Document (ODD) plus 15-day signed Options Agreement rule',
      ],
      sampleOutline: [
        '1. Long 50 Put & Protective Put: Standalone 50 Put @ 3.50 breaks even at $46.50, risks at most $350, and gains up to $4,650. Combined with 100 XYZ shares at $52, the Protective Put caps downside risk at $550 while preserving unlimited upside above $55.50.',
        '2. Covered Call Income Strategy: Writing the 60 Call for 2.50 lowers stock cost basis to $49.50 and caps total gain at $1,050 if XYZ closes >= $60, fitting a flat-to-mildly bullish outlook.',
        '3. Naked Short Call & OCC Controls: Selling an uncovered 60 Call caps profit at $250 against UNLIMITED upside loss; confirm OCC ODD delivery at/before approval, principal sign-off, and signed Options Agreement within 15 days.',
      ],
      commonPitfalls: [
        'Adding 3.50 to 50 ($53.50) instead of subtracting ($46.50) for Put breakeven',
        'Claiming a Covered Call provides full crash protection (it only cushions loss by the small $2.50 premium!)',
        'Confusing Short Put max loss (capped at strike minus premium) with Naked Short Call max loss (UNLIMITED)',
      ],
      references: unitReferences(2),
    },
    {
      id: 'sie-ws-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Workshop 3: Margin Account, T+1 Settlement & Prohibited-Activity Audit',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 25,
      prompt: 'During branch surveillance you review three live events: (Event 1) A customer opens a new Margin Account and buys $30,000 of ABC common stock on Thursday (no holidays), asking which documents are mandatory, when the trade settles under SEC Rule 15c6-1, and at what market value a FINRA 25% maintenance call triggers; (Event 2) A cash-account customer buys $8,000 of XYZ on Monday and sells it Tuesday without ever depositing funds; (Event 3) A registered rep buys 500 shares of DEF for their own account 10 minutes BEFORE entering a client\'s 100,000-share market buy order.',
      taskParts: [
        '(a) Compute Reg T initial deposit, debit balance, T+1 settlement date, mandatory vs. optional margin agreements, and exact FINRA 25% maintenance call market value for Event 1',
        '(b) Identify the exact Reg T violation in Event 2 and state the mandatory 90-day account restriction',
        '(c) Classify the prohibited trading practice in Event 3 and explain why it violates FINRA fair-dealing rules',
      ],
      planningFrame: [
        'Event 1 (Margin & T+1): Reg T 50% initial deposit = $15,000 -> Debit Balance = $15,000; regular-way settlement under May 2024 SEC T+1 rule for a Thursday trade = FRIDAY (next business day!); Credit & Hypothecation agreements are MANDATORY, Loan Consent is OPTIONAL; FINRA 25% Long Maintenance Call triggers below Debit / 0.75 = $15,000 / 0.75 = $20,000',
        'Event 2 (Freeriding): Buying and selling a security in a Cash Account without paying for the purchase is illegal FREERIDING -> triggers a mandatory 90-day frozen-account restriction (customer must have settled cash upfront before placing purchases!)',
        'Event 3 (Front-Running): Trading for a proprietary/personal account ahead of a known market-moving customer block order is illegal FRONT-RUNNING (FINRA Rule 5270), exploiting non-public order-flow knowledge at the customer\'s expense',
      ],
      successCriteria: [
        'Calculates exact $15,000 Reg T deposit, $15,000 debit, Friday T+1 settlement, and $20,000 FINRA maintenance call threshold ($15,000 / 0.75)',
        'Identifies Credit + Hypothecation as mandatory vs. Loan Consent as optional, and names Freeriding with its 90-day cash-in-advance freeze',
        'Identifies Event 3 precisely as Front-Running (trading ahead of a customer block order) rather than churning or wash trading',
      ],
      sampleOutline: [
        '1. Margin & T+1 Audit: On a $30,000 margin purchase, Reg T requires 50% ($15,000) equity leaving a $15,000 debit. Thursday\'s regular-way trade settles Friday (T+1). Credit and Hypothecation agreements are mandatory (Loan Consent optional), and a FINRA 25% maintenance call hits below $15,000 ÷ 0.75 = $20,000.',
        '2. Cash-Account Freeriding: Buying and liquidating $8,000 of XYZ without depositing payment constitutes Freeriding, triggering a mandatory 90-day frozen-account restriction requiring cash upfront before new buys.',
        '3. Front-Running Violation: Purchasing DEF ahead of a client\'s market-moving 100,000-share buy order is illegal Front-Running under FINRA Rule 5270 and requires immediate compliance escalation.',
      ],
      commonPitfalls: [
        'Using legacy T+2 settlement (Monday) instead of current T+1 settlement (Friday) for a Thursday equity trade',
        'Treating the optional Loan Consent Agreement as mandatory to open a margin account',
        'Confusing Front-Running (ahead of a block order) with Churning (excessive account turnover)',
      ],
      references: unitReferences(3),
    },
    {
      id: 'sie-ws-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Workshop 4: Form U4/U5, AML Red Flags & Customer Arbitration Case Review',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 25,
      prompt: 'A branch compliance officer audits four issues in one afternoon: (1) A rep fails to update Form U4 after a felony conviction 4 years ago and also takes a weekend paid real-estate job without notifying the firm; (2) A retail client makes three separate $9,200 cash deposits across three days to avoid bank reporting; (3) An MFP donates $300 to an out-of-state mayoral race while another rep mails $160 concert tickets alone to a fund wholesaler; (4) A client submits a written $35,000 monetary damage claim alleging unauthorized trading.',
      taskParts: [
        '(a) Analyze the Form U4 / Statutory Disqualification breach (10-yr felony rule & 10-day update) and classify the weekend real-estate job under FINRA Rule 3270 vs. 3280',
        '(b) Identify the Bank Secrecy Act AML red flag in the three $9,200 cash deposits and specify exact FinCEN filing type, deadline, and confidentiality rule',
        '(c) Evaluate both the $300 political donation (MSRB G-37) and mailed $160 tickets (FINRA 3220), and route the $35,000 written customer claim through FINRA dispute resolution',
      ],
      planningFrame: [
        'U4, Statutory Disqualification & OBA: ANY felony within 10 years triggers Statutory Disqualification (and requires a 10-day Form U4 amendment, not 30 days!); weekend non-securities real estate is an Outside Business Activity (OBA, Rule 3270) requiring PRIOR WRITTEN NOTICE to the firm',
        'AML Structuring & SAR: Splitting cash deposits into $9,200 increments just under the > $10,000 CTR trigger is illegal STRUCTURING (smurfing) -> file a confidential FinCEN SAR (>= $5,000 suspicious) within 30 calendar days and NEVER tip off the customer!',
        'G-37, Gifts & Simplified Arbitration: $300 to an out-of-state mayor violates MSRB Rule G-37 ($0 allowed if not entitled to vote; $250 max even if voting!) -> 2-year negotiated muni underwriting ban; mailing $160 tickets without attending violates FINRA Rule 3220 ($100 gift limit); log/keep written complaint 4 years -> $35,000 claim (<= $50,000) qualifies for binding, non-appealable FINRA Simplified Arbitration (1 arbitrator on written papers!)',
      ],
      successCriteria: [
        'Flags the 4-year-old felony as a Statutory Disqualification requiring 10-day Form U4 reporting and classifies real estate as an OBA (prior written notice)',
        'Recognizes cash structuring, mandates a confidential FinCEN SAR within 30 days, and strictly prohibits tipping off the customer',
        'Identifies the 2-year G-37 municipal ban, the $100 gift violation on unattended tickets, 4-year complaint retention, and binding Simplified Arbitration (<= $50,000)',
      ],
      sampleOutline: [
        '1. Registration & OBA Audit: A felony within 10 years causes Statutory Disqualification requiring a 10-day Form U4 update (failing to disclose is itself disqualifying). Weekend real-estate sales constitute a non-securities OBA requiring prior written notice under Rule 3270.',
        '2. AML Structuring Response: Three $9,200 cash deposits represent structuring to evade > $10,000 CTR reporting. File a confidential SAR with FinCEN within 30 calendar days (>= $5,000 suspicious threshold) without tipping off the client.',
        '3. Gifts, G-37 & Arbitration: The $300 out-of-state contribution breaches MSRB Rule G-37, triggering a 2-year negotiated municipal business ban; mailed $160 tickets without host attendance breach the $100 Rule 3220 gift cap. Escalate/retain the written complaint for 4 years and process the $35,000 claim under binding, non-appealable FINRA Simplified Arbitration (<= $50,000).',
      ],
      commonPitfalls: [
        'Assuming only financial felonies trigger Statutory Disqualification (ANY felony within 10 years qualifies!)',
        'Calling the customer to ask why they deposited $9,200 cash and mentioning a SAR filing (illegal tipping off!)',
        'Classifying mailed unattended $160 tickets as exempt Business Entertainment (host must attend!)',
      ],
      references: unitReferences(4),
    },
  ];

  // 5. Flashcards (20 — 1 per topic, every back >= 80c, reviewStatus: 'source-reviewed-editorial-pass')
  const flashcardSpecs = [
    [1, 'State exact SIPC vs. FDIC protection limits and explain MSRB\'s unique enforcement boundary.', 'SIPC protects up to $500,000 ($250,000 cash) ONLY upon broker-dealer insolvency (never market losses); FDIC insures bank deposits up to $250,000. MSRB writes municipal rules with NO enforcement power (FINRA/SEC/banks enforce).'],
    [1, 'Contrast Primary vs. Secondary markets, Broker vs. Dealer, and the Third vs. Fourth markets.', 'Primary market sends new-issue proceeds to the issuer; Secondary trades investor-to-investor. Broker=Agent (commission); Dealer=Principal (markup/markdown). Third Market=exchange-listed OTC; Fourth Market=institutional ECN blocks.'],
    [1, 'State Regulation D Accredited Investor criteria, cooling-off rules, and Rule 144 resale limits.', 'Accredited = $200k/$300k income (2 yrs) OR $1M net worth EXCLUDING primary home (or Series 7/65/82). Cooling-off allows Red Herring + non-binding IOIs only. Rule 144 = 6-mo restricted hold; affiliate 90d vol cap = greater of 1% or 4-wk avg.'],
    [1, 'Explain how FOMC Open Market Operations move rates and contrast Discount vs. Fed Funds rates.', 'Fed BUYS Treasuries = injects bank reserves / lowers rates (easy); Fed SELLS Treasuries = drains reserves / raises rates (tight). Discount Rate is set directly by the Fed; Fed Funds Rate is overnight interbank lending targeted by FOMC.'],
    [1, 'Contrast Leading, Coincident, and Lagging indicators, Recession length, and Weak USD effects.', 'Leading = S&P 500, building permits; Coincident = GDP, personal income; Lagging = CPI, corporate profits, unemployment duration. Recession = 2 consecutive quarters GDP drop (Depression = 6). Weak USD boosts U.S. exports and foreign ADRs.'],
    [2, 'Compare Preemptive Rights vs. Warrants, liquidation priority, and forward stock-split invariance.', 'Rights are short-term/below market; Warrants are long-term/above market. Liquidation order: Secured -> Unsecured -> Subordinated -> Preferred -> Common. Forward splits raise share count and cut price proportionally with zero change in total value.'],
    [2, 'Recite Discount vs. Premium bond yield ordering, TEY formula, and Treasury 1/32nd pricing.', 'Discount (<$1k): Nominal < CY < YTM < YTC; Premium (>$1k): Nominal > CY > YTM > YTC. TEY = Muni Yield / (1 − Tax Bracket). Treasury quotes use 32nds (98-16 = 98.5% = $985); call risk rises when market interest rates FALL.'],
    [2, 'State Call vs. Put breakevens, max gain/loss rules, and Protective Put vs. Covered Call roles.', 'Call BE = Strike + Prem ("Call UP"); Put BE = Strike − Prem ("Put DOWN"). Buyers risk at most premium; ONLY Long Call max gain and Short Naked Call max loss are unlimited! Protective Put hedges crash risk; Covered Call earns flat-market income.'],
    [2, 'Compute Mutual Fund POP and contrast Open-End Funds, Closed-End Funds, ETFs, and UITs.', 'POP = NAV / (1 − Sales Charge %); FINRA max load = 8.5% (no-load 12b-1 <= 0.25%); LOI = 13 mos (90d backdate). Open-end = 4 PM forward NAV; Closed-end = fixed/exchange prem-disc; ETF = intraday/marginable; UIT = fixed unmanaged portfolio.'],
    [2, 'Contrast Fixed vs. Variable Annuities, REITs vs. DPPs, and Systematic vs. Unsystematic risk.', 'Fixed Annuity = insurance/general account; Variable Annuity = security/separate account/LIFO ordinary income (+10% < 59½). REIT = >=90% income, liquid, NO tax losses; DPP = illiquid, passes losses. Diversification reduces UNSYSTEMATIC risk only.'],
    [3, 'Recite the SLoBS / BLiSS order placement rule and explain why Stop orders differ from Limit orders.', 'ABOVE market: Sell Limit & Buy Stop (SLoBS); BELOW market: Buy Limit & Sell Stop (BLiSS). Limit orders guarantee price (not fill); Stop orders convert to MARKET orders once triggered (guaranteeing fill, NOT exact price!).'],
    [3, 'State the current May 2024 SEC regular-way settlement cycle, Ex-Dividend rule, and Freeriding penalty.', 'Effective May 28, 2024 (SEC Rule 15c6-1), regular-way settlement for equities, corporate/muni/Treasury bonds, and options is T+1; cash-dividend Ex-Date equals Record Date! Cash-account Freeriding triggers a 90-day cash-in-advance freeze.'],
    [3, 'Recite Reg T initial margin, mandatory vs. optional agreements, and Long/Short maintenance formulas.', 'Reg T initial = 50% ($2,000 FINRA min, max 100% of buy). Credit & Hypothecation agreements are mandatory (140% rehyp cap); Loan Consent is OPTIONAL. Long Maint Call (25%) = Debit / 0.75; Short Maint Call (30%) = Credit / 1.30.'],
    [3, 'Compare JTWROS vs. JTIC, UGMA restrictions, Traditional vs. Roth IRAs, and 529 vs. Coverdell ESA.', 'JTWROS passes equal share to survivor; JTIC allows unequal shares passing to estate. UGMA = 1 minor/1 custodian/irrevocable/NO margin. Trad IRA = RMD age 73; Roth = tax-free/NO RMD. 529 = owner control/high cap vs. Coverdell $2,000/yr cap.'],
    [3, 'Define Front-Running, Churning, AML 3 stages, and exact FinCEN CTR vs. SAR rules.', 'Front-running trades ahead of a block order; Churning trades excessively for commissions. AML stages: Placement -> Layering -> Integration. CTR = CASH > $10,000 (15d); SAR = suspicious >= $5,000 (30d) — NEVER tip off the client!'],
    [4, 'State Form U4/U5 deadlines, post-U5 FINRA jurisdiction, SIE validity, and Statutory Disqualification.', 'Update Form U4 <= 30 days (10 days for SD); file Form U5 <= 30 days (FINRA retains 2-year jurisdiction). SIE stays valid 4 years. Statutory Disqualification = ANY felony OR securities-related misdemeanor within 10 years.'],
    [4, 'Contrast FINRA Annual Regulatory Element, Firm Element, CE Inactive status, and the 5-Year MQP.', 'Regulatory Element is due ANNUALLY by Dec 31 (missing triggers CE Inactive: ZERO business/pay; 2 yrs inactive terminates license); Firm Element is annual employer training; MQP preserves terminated licenses up to 5 years via annual CE.'],
    [4, 'Distinguish OBA (Rule 3270) from Compensated PST (Rule 3280) and outside personal accounts (Rule 3210).', 'OBA (non-securities outside work) requires PRIOR WRITTEN NOTICE; Compensated PST ("selling away" outside securities) requires PRIOR WRITTEN APPROVAL plus firm books and supervision; outside personal accounts require prior written employer consent.'],
    [4, 'State the FINRA Rule 3220 gift cap, Business Entertainment exception, and MSRB Rule G-37 limits.', 'FINRA caps business gifts at $100/person/yr; ordinary business entertainment is exempt ONLY if the host attends (mailed tickets = Gift!). MSRB G-37 caps MFP donations at $250/election ONLY if entitled to vote (violation = 2-year muni ban).'],
    [4, 'Compare Rule 2210 communication tiers, complaint retention, and Arbitration vs. Code of Procedure.', 'Correspondence <= 25 retail (post-review); Retail > 25 (PRIOR principal approval); Written complaints kept 4 years. Arbitration resolves money disputes (binding, NO appeal, <= $50k Simplified); Code of Procedure disciplines rule breaches (appealable).'],
  ];
  const flashcards = flashcardSpecs.map(([u, front, back], idx) => ({
    id: `sie-fc-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(u),
    chapterId: chId(u),
    topicId: TOPIC_SPECS[idx].id,
    reviewStatus: 'source-reviewed-editorial-pass',
    front,
    back,
    references: unitReferences(u),
  }));

  // 6. Memory Aids (4 — 1 per section)
  const memoryAids = [
    {
      id: 'sie-ma-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Regulators, Agency/Principal & FOMC OMO Mnemonic',
      mnemonic: 'ABC (Agent/Broker/Commission) vs DPM (Dealer/Principal/Markup); Fed BUY = Big Bucks, SELL = Shrink',
      explanation: 'Separates agency commissions from principal markups and maps FOMC bond purchases directly to expanding reserves/falling rates (and bond sales to tightening/rising rates).',
      references: unitReferences(1),
    },
    {
      id: 'sie-ma-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Bond Yield Seesaw, Call-Up/Put-Down & POP Recall Cue',
      mnemonic: 'Discount Climbs (Nom<CY<YTM<YTC); Call UP / Put DOWN; POP = NAV ÷ (1 − SC%); TEY = Muni ÷ (1 − Tax)',
      explanation: 'Eliminates premium/discount yield inversions, options breakeven sign errors, and mutual fund / municipal tax-equivalent division mistakes.',
      references: unitReferences(2),
    },
    {
      id: 'sie-ma-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'SLoBS/BLiSS, T+1 Settlement, Margin & AML Mnemonic',
      mnemonic: 'SLoBS Above / BLiSS Below; T+1 = Ex-Date on Record Date; Long ÷ 0.75 / Short ÷ 1.30; CTR >$10k / SAR $5k',
      explanation: 'Anchors pending order zones, May 2024 T+1 equity/bond settlement, FINRA 25%/30% maintenance formulas, and FinCEN cash/suspicious thresholds.',
      references: unitReferences(3),
    },
    {
      id: 'sie-ma-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'OBA Notice vs. PST Approval, $100 Gift & G-37 Cue',
      mnemonic: 'OBA = Notice (3270) | Comp PST = Approval (3280) | $100 Gift (Host Attends!) | G-37 = $250 Vote -> 2-Yr Ban',
      explanation: 'Locks in FINRA conduct rules, Form U4/U5 30-day clocks, 4-year complaint retention, and non-appealable binding FINRA Arbitration.',
      references: unitReferences(4),
    },
  ];

  // 7. Topic Diagnostic Routes (20 — 1 per topic)
  const topicDiagnosticRoutes = TOPIC_SPECS.map((t) => {
    const u = t.unit;
    const ch = chapters[u - 1];
    const sec = ch.sections[t.sec];
    const relatedItems = items.filter((it) => it.topicIds.includes(t.id)).map((it) => it.id);
    return {
      id: `sie-route-${t.id.replace('.', '-')}`,
      topicId: t.id,
      domainId: unitId(u),
      chapterId: ch.id,
      sectionId: sec.id,
      title: `Topic ${t.id}: ${t.label}`,
      itemIds: relatedItems,
      recommendedCheckId: ch.knowledgeChecks[t.sec].id,
      references: unitReferences(u),
    };
  });

  // 8. Study Session Plans (10)
  const d1 = items.filter((i) => i.domainId === unitId(1));
  const d2 = items.filter((i) => i.domainId === unitId(2));
  const d3 = items.filter((i) => i.domainId === unitId(3));
  const d4 = items.filter((i) => i.domainId === unitId(4));
  const studySessionPlans = [
    { id: 'sie-sess-01', title: 'Session 1: Regulators, SIPC/FDIC, Primary/Secondary & Underwriting', domainIds: [unitId(1)], chapterIds: [chId(1)], durationMinutes: 35, itemIds: d1.slice(0, 30).map((i) => i.id) },
    { id: 'sie-sess-02', title: 'Session 2: Federal Reserve Monetary Policy, Fiscal Policy & Macro Indicators', domainIds: [unitId(1)], chapterIds: [chId(1)], durationMinutes: 30, itemIds: d1.slice(30, 48).map((i) => i.id) },
    { id: 'sie-sess-03', title: 'Session 3: Equities, Preferred Stock, Rights/Warrants, ADRs & Splits', domainIds: [unitId(2)], chapterIds: [chId(2)], durationMinutes: 35, itemIds: d2.slice(0, 26).map((i) => i.id) },
    { id: 'sie-sess-04', title: 'Session 4: Corporate/Muni/Treasury Bonds, Yield Seesaw, Duration & TEY', domainIds: [unitId(2)], chapterIds: [chId(2)], durationMinutes: 40, itemIds: d2.slice(26, 54).map((i) => i.id) },
    { id: 'sie-sess-05', title: 'Session 5: Options Breakevens, Intrinsic/Time Value & Hedging Strategies', domainIds: [unitId(2)], chapterIds: [chId(2)], durationMinutes: 40, itemIds: d2.slice(54, 82).map((i) => i.id) },
    { id: 'sie-sess-06', title: 'Session 6: Mutual Funds/POP/Breakpoints, ETFs, Annuities, REITs & DPPs', domainIds: [unitId(2)], chapterIds: [chId(2)], durationMinutes: 40, itemIds: d2.slice(82, 132).map((i) => i.id) },
    { id: 'sie-sess-07', title: 'Session 7: Order Types (SLoBS/BLiSS), Quotes & May 2024 T+1 Settlement', domainIds: [unitId(3)], chapterIds: [chId(3)], durationMinutes: 40, itemIds: d3.slice(0, 39).map((i) => i.id) },
    { id: 'sie-sess-08', title: 'Session 8: Reg T 50% Margin, 25%/30% Maintenance Calls & Short Selling', domainIds: [unitId(3)], chapterIds: [chId(3)], durationMinutes: 35, itemIds: d3.slice(39, 57).map((i) => i.id) },
    { id: 'sie-sess-09', title: 'Session 9: Customer Accounts, IRAs/529s, Prohibited Acts & FinCEN AML', domainIds: [unitId(3)], chapterIds: [chId(3)], durationMinutes: 40, itemIds: d3.slice(57, 93).map((i) => i.id) },
    { id: 'sie-sess-10', title: 'Session 10: Form U4/U5, Annual CE/MQP, OBA/PST, $100 Gifts, G-37 & Arbitration', domainIds: [unitId(4)], chapterIds: [chId(4)], durationMinutes: 35, itemIds: d4.slice(0, 27).map((i) => i.id) },
  ];

  // 9. Spaced Review Plans (4 — 1 per section)
  const spacedReviewPlans = SIE_UNITS.map((u, idx) => ({
    id: `sie-spaced-0${idx + 1}`,
    domainId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review: ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.domainId === u.id).map((f) => f.id),
    checkIds: chapters[idx].knowledgeChecks.map((k) => k.id),
  }));

  // 10. Unit Review Routes (4 — 1 per section)
  const unitReviewRoutes = SIE_UNITS.map((u, idx) => ({
    id: `sie-unit-route-0${idx + 1}`,
    domainId: u.id,
    chapterId: chapters[idx].id,
    title: `Complete ${u.shortLabel} Mastery Route`,
    sectionIds: chapters[idx].sections.map((s) => s.id),
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    workshopId: constructedResponseWorkshops[idx === 0 ? 0 : idx === 1 ? 1 : idx === 2 ? 2 : 3].id,
    itemIds: items.filter((i) => i.domainId === u.id).map((i) => i.id),
  }));

  // 11. Review Ladders (3)
  const reviewLadders = [
    {
      id: 'sie-ladder-01',
      title: 'Tier 1 — Core Regulators, Equity/Debt Terms, Order Basics & Licensing',
      difficultyFilter: 'foundational',
      itemIds: items.filter((i) => i.difficulty === 'foundational').slice(0, 80).map((i) => i.id),
    },
    {
      id: 'sie-ladder-02',
      title: 'Tier 2 — Applied Bond Yields, Options Payoffs, POP & Reg T Margin Math',
      difficultyFilter: 'applied',
      itemIds: items.filter((i) => i.difficulty === 'applied').slice(0, 80).map((i) => i.id),
    },
    {
      id: 'sie-ladder-03',
      title: 'Tier 3 — Full-Blueprint SIE Compliance, Suitability & Calculation Sprint',
      difficultyFilter: 'mixed',
      itemIds: items.filter((_, idx) => idx % 4 === 0).map((i) => i.id),
    },
  ];

  // 12. Timed Practice Forms (3 — 75-item FINRA SIE exam-length simulations, 105 min: 12/33/23/7 = 75 exact blueprint weights!)
  const practiceForms = [
    {
      id: 'sie-form-01',
      title: 'Timed FINRA SIE Practice Form A (75 Weighted Items — 105 min)',
      timedMinutes: 105,
      officialExam: false,
      itemIds: [
        ...d1.slice(0, 12),
        ...d2.slice(0, 33),
        ...d3.slice(0, 23),
        ...d4.slice(0, 7),
      ].map((i) => i.id),
    },
    {
      id: 'sie-form-02',
      title: 'Timed FINRA SIE Practice Form B (75 Weighted Items — 105 min)',
      timedMinutes: 105,
      officialExam: false,
      itemIds: [
        ...d1.slice(12, 24),
        ...d2.slice(33, 66),
        ...d3.slice(23, 46),
        ...d4.slice(7, 14),
      ].map((i) => i.id),
    },
    {
      id: 'sie-form-03',
      title: 'Timed FINRA SIE Capstone Form C (75 Weighted Items — 105 min)',
      timedMinutes: 105,
      officialExam: false,
      itemIds: [
        ...d1.slice(24, 36),
        ...d2.slice(66, 99),
        ...d3.slice(46, 69),
        ...d4.slice(14, 21),
      ].map((i) => i.id),
    },
  ];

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

module.exports = { buildSieStudyLayers };
