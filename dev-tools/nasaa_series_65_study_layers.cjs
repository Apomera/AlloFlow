'use strict';

// Study Layers for NASAA Series 65 (`nasaa-series-65-foundation-pilot`):
// 4 quickReference, 30 glossary, 6 playbooks, 4 unique unscored Series 65 advisory workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { SERIES_65_UNITS, SERIES_65_TOPICS } = require('./nasaa_series_65_blueprint.cjs');

function buildSeries65StudyLayers({ items, chapters }) {
  const byTopic = (tid) => items.filter((it) => it.topicId === tid).map((it) => it.id);

  const quickReference = [
    {
      id: 's65-qr-01',
      unitId: SERIES_65_UNITS[0].id,
      title: 'D1 Quick Reference: Macroeconomics, Monetary/Fiscal Policy, Financial Ratios, Quant Risk & Business Entities',
      formulas: [
        'Real GDP = (Nominal GDP / GDP Deflator) * 100 · CPI Inflation = (CPI_1 - CPI_0) / CPI_0 · Money Multiplier = 1 / Reserve Ratio',
        'Working Capital = CA - CL · Current Ratio = CA / CL · Quick (Acid-Test) = (CA - Inventory) / CL · D/E = LT Debt / Equity',
        'EPS = (Net Income - Pref Div) / Common Shares · P/E = Price / EPS · FCF = Operating Cash Flow - CapEx · ROE = NI / Equity',
        'Total Return = (P1 - P0 + Inc) / P0 · Exact Real Return = [(1 + r) / (1 + i)] - 1 · After-Tax Return = r * (1 - t)',
        'Sharpe = (Rp - Rf) / SD (Total Risk) · Jensen Alpha = Rp - [Rf + Beta * (Rm - Rf)] (Systematic Risk) · NPV > 0 Accept',
      ],
      decisionRules: [
        'Sort indicators by cycle timing: Leading (S&P 500, building permits, initial jobless claims, M2), Coincident (payrolls, industrial output), Lagging (prime rate, unemployment duration).',
        'Separate Monetary Policy (Fed: OMO buys=ease/sells=tighten, Discount Rate set directly, Reserve Req) from Fiscal Policy (Congress: taxes & spending).',
        'Match business entities to goals: LLC = limited liability + pass-through w/o S-Corp caps; S-Corp <= 100 U.S. owners & 1 stock class; C-Corp = double taxation, no loss pass-through.',
      ],
      cautions: [
        'Never leave inventory inside the Quick (Acid-Test) Ratio numerator, and never confuse initial weekly claims (leading) with average unemployment duration (lagging).',
        'A stronger U.S. dollar lowers import costs but hurts U.S. export competitiveness and reduces unhedged U.S. investor returns on foreign-currency assets.',
      ],
    },
    {
      id: 's65-qr-02',
      unitId: SERIES_65_UNITS[1].id,
      title: 'D2 Quick Reference: Money Market, Fixed Income Seesaw/Duration/TEY, Equities, Pooled Funds, Options & Annuities',
      formulas: [
        'T-Bill Discount Price = Par * [1 - d * (days/360)] · Current Yield = Annual Coupon / Market Price · TEY = Muni Yield / (1 - t)',
        'Bond Duration Price Impact: % Delta Price approx -Modified Duration * Delta Yield · Conversion Ratio = $1,000 / Conversion Price',
        'Gordon Growth DDM: P_0 = D_1 / (k - g) · Mutual Fund POP = NAV / (1 - Sales Charge %) · Sales Charge % = (POP - NAV) / POP',
        'Options: Long Call BE = K + P · Long Put BE = K - P · Covered Call BE = Stock - P · Protective Put BE = Stock + P · Straddle = K +/- TotP',
        'Non-Qualified Variable Annuity Withdrawal (Pre-Annuitization): LIFO (Earnings First) taxed as Ordinary Income + 10% Penalty < 59 1/2',
      ],
      decisionRules: [
        'Apply the Bond Seesaw: Discount (< Par) => Nominal < CY < YTM < YTC; Premium (> Par) => YTC < YTM < CY < Nominal (quote Yield to Worst on callable premiums).',
        'Match mutual fund share classes: Class A for large/long-term investors (breakpoints/LOI/ROA); Class C for short holding periods; No-Load caps 12b-1 at <= 0.25%.',
        'Distinguish securities from pure insurance: Fixed Annuities & Whole Life (general account = NOT securities) vs. Variable Annuities & Variable Life (separate account = securities).',
      ],
      cautions: [
        'Never recommend tax-exempt municipal bonds inside a Traditional IRA or 401(k), and never tell clients that money market mutual funds carry FDIC deposit insurance.',
        'Always divide NAV by (1 - SC%) for POP (never multiply NAV by 1 + SC%), and remember ADRs still expose U.S. investors to foreign currency risk.',
      ],
    },
    {
      id: 's65-qr-03',
      unitId: SERIES_65_UNITS[2].id,
      title: 'D3 Quick Reference: IPS, CAPM/MPT, Retirement/ERISA/RMDs, 529/Trusts/Basis, Order Types, Margin & TWR vs. DWR',
      formulas: [
        'CAPM: E(R) = Rf + Beta * (Rm - Rf) · Portfolio Beta = Sum(w_i * Beta_i) · Net Worth = Total Assets - Total Liabilities',
        'DCA: Average Cost per Share = Total Dollars Invested / Total Shares Bought (always < Average Price in fluctuating markets)',
        'RMD = Prior Dec 31 Account Balance / IRS Uniform Lifetime Divisor (missed RMD penalty 25%, reduced to 10% if timely corrected)',
        'Margin: Reg T Initial = 50% · Long Maintenance (25%) Call Trigger = Debit / 0.75 · Short Maintenance (30%) Call Trigger = Credit / 1.30',
        'TWR (2-Period) = [(1 + r_1) * (1 + r_2)] - 1 (isolates Manager skill) · DWR = IRR of client cash flows (measures Investor experience)',
      ],
      decisionRules: [
        'Whenever client Ability (capacity) and Willingness (emotional tolerance) conflict, build the portfolio around the MORE conservative constraint.',
        'Split 10% early-withdrawal exceptions strictly: IRA-only ($10k first home, college tuition); 401(k)-only (Age 55 separation); Governmental 457(b) (zero 10% penalty); SIMPLE (25% in first 2 yrs).',
        'Place orders with SLoBS (Above Market: Sell Limit, Buy Stop) and BLiSS (Below Market: Buy Limit, Sell Stop); remember Revocable Trusts avoid probate ONLY (still in gross estate).',
      ],
      cautions: [
        'Never tell clients Dollar-Cost Averaging guarantees a profit or prevents market losses, and never list specific stock tickers inside an Investment Policy Statement.',
        'Inherited assets receive Step-Up in Basis at death (long-term holding), whereas lifetime gifts pass Carryover Basis from donor to recipient.',
      ],
    },
    {
      id: 's65-qr-04',
      unitId: SERIES_65_UNITS[3].id,
      title: 'D4 Quick Reference: IA/IAR/BD Registration, Form ADV Timelines, Custody, Qualified Client, Ethics & Administrator Powers',
      formulas: [
        'IA AUM Ladder: < $100M State Only · $100M-$110M SEC Optional · >= $110M Mandatory SEC · < $90M Buffer Drop Back to State',
        'De Minimis (IA ONLY): No In-State Office + <= 5 Retail Clients in 12 Months (BDs & Agents have ZERO de minimis exemption!)',
        'Form ADV Clock: 48-Hr Prior OR Signing + 5-Day Free Cancel · 30-Day Material Update · 90-Day Annual Filing · 120-Day Client Summary',
        'Qualified Client (Performance Fees): >= $1.1M AUM with IA OR >= $2.2M Net Worth (excl. primary residence) — NOT $1M Accredited Investor!',
        'IA Records: 5 Years Total (First 2 Years in Principal Office) · Civil Rescission: Earlier of 3 Yrs Sale / 2 Yrs Discovery · Criminal: $5k / 3 Yrs (5-Yr SOL)',
      ],
      decisionRules: [
        'IARs NEVER register with the SEC: an IAR of a Federal Covered IA registers ONLY in states where the IAR maintains a place of business.',
        'Section 28(e) soft dollars cover research reports, analytical software, and execution ONLY—never office rent, hardware, furniture, or conference travel.',
        'State Administrators CAN issue subpoenas, cease-and-desist orders, and revocations (15d hearing / 60d appeal), but CANNOT issue injunctions or criminal sentences (courts only).',
      ],
      cautions: [
        'Principal trades require written disclosure and client consent BEFORE EACH transaction (blanket annual consent applies only to Agency Cross trades where the IA did not recommend both sides).',
        'NO security or transaction—even U.S. Treasuries or Reg D Rule 506 private placements—is EVER exempt from Uniform Securities Act anti-fraud jurisdiction.',
      ],
    },
  ];

  const glossary = [
    { term: 'Leading vs. Lagging Indicators', definition: 'Macroeconomic timing metrics where leading indicators (S&P 500, building permits, initial jobless claims, M2) turn ahead of cycles and lagging indicators (prime rate, unemployment duration, corporate profits) confirm after turning points.', unitId: SERIES_65_UNITS[0].id },
    { term: 'Inverted Yield Curve', definition: 'Treasury term-structure shape where short-term yields exceed long-term yields (negative 10Y-2Y spread), historically signaling monetary tightening and impending economic recession.', unitId: SERIES_65_UNITS[0].id },
    { term: 'Open Market Operations (OMO)', definition: 'Primary daily Federal Reserve monetary policy tool whereby the FOMC buys Treasuries to inject bank reserves and lower rates, or sells Treasuries to drain reserves and tighten credit.', unitId: SERIES_65_UNITS[0].id },
    { term: 'Quick (Acid-Test) Ratio', definition: 'Strict short-term corporate liquidity ratio calculated as (Current Assets - Inventory) / Current Liabilities, stripping less-liquid inventory to test immediate cash-convertible solvency.', unitId: SERIES_65_UNITS[0].id },
    { term: 'Exact Fisher Real Return', definition: 'Inflation-adjusted purchasing-power return computed precisely as [(1 + Nominal Return) / (1 + Inflation Rate)] - 1 rather than simple linear subtraction.', unitId: SERIES_65_UNITS[0].id },
    { term: 'Sharpe Ratio vs. Jensen\'s Alpha', definition: 'Risk-adjusted metrics where Sharpe = (Rp - Rf) / SD measures excess return per unit of total volatility, while Jensen\'s Alpha = Rp - [Rf + Beta*(Rm - Rf)] measures CAPM outperformance relative to systematic risk.', unitId: SERIES_65_UNITS[0].id },
    { term: 'S-Corporation Eligibility Limits', definition: 'Pass-through limited-liability corporate election restricted to 100 or fewer shareholders, a single class of stock, and U.S. citizen/resident individual owners (unlike flexible LLCs).', unitId: SERIES_65_UNITS[0].id },
    { term: 'Commercial Paper & Bankers\' Acceptances', definition: 'Short-term discount money market instruments exempt from Securities Act of 1933 registration up to 270 days: Commercial Paper is unsecured corporate debt, while BAs are bank-guaranteed foreign trade drafts.', unitId: SERIES_65_UNITS[1].id },
    { term: 'Modified Duration', definition: 'Interest-rate sensitivity measure estimating percentage bond price change via -Modified Duration * Delta Yield; longest maturities and lowest/zero coupons exhibit the highest duration.', unitId: SERIES_65_UNITS[1].id },
    { term: 'Tax-Equivalent Yield (TEY)', definition: 'Taxable bond yield needed to match a federally tax-exempt municipal bond for an investor in marginal tax bracket t, calculated as Municipal Yield / (1 - t).', unitId: SERIES_65_UNITS[1].id },
    { term: 'Preemptive Rights vs. Warrants', definition: 'Equity privileges where Rights are short-term (30-60 days) and issued below market price to existing owners, whereas Warrants are multi-year sweeteners issued above market price with new debt or preferred stock.', unitId: SERIES_65_UNITS[1].id },
    { term: 'Public Offering Price (POP) & Breakpoints', definition: 'Open-end mutual fund purchase price POP = NAV / (1 - Sales Charge %), reduced at volume breakpoint tiers via Rights of Accumulation (ROA) or a 13-month Letter of Intent (LOI, backdatable 90 days).', unitId: SERIES_65_UNITS[1].id },
    { term: 'Real Estate Investment Trust (REIT)', definition: 'Pass-through real estate pool avoiding corporate taxation by distributing at least 90% of taxable income (mostly ordinary non-qualified dividends) and deriving >= 75% of assets/income from real estate.', unitId: SERIES_65_UNITS[1].id },
    { term: 'Covered Call vs. Protective Put', definition: 'Equity option overlays where a Covered Call (long stock + short call) generates income while capping upside (BE = Stock - Premium), and a Protective Put (long stock + long put) sets a downside floor while keeping unlimited upside (BE = Stock + Premium).', unitId: SERIES_65_UNITS[1].id },
    { term: 'Non-Qualified Variable Annuity LIFO Rule', definition: 'IRS distribution ordering taxing pre-annuitization withdrawals on a Last-In, First-Out basis—investment earnings withdraw first as ordinary income (plus 10% penalty before age 59 1/2) before tax-free basis.', unitId: SERIES_65_UNITS[1].id },
    { term: 'Investment Policy Statement (IPS)', definition: 'Foundational fiduciary charter documenting client objectives, risk tolerance, constraints (liquidity, legal, time horizon, taxes, unique needs), strategic allocation bands, and benchmarks without picking specific tickers.', unitId: SERIES_65_UNITS[2].id },
    { term: 'Efficient Frontier & CAPM', definition: 'Markowitz MPT curve of portfolios maximizing return per unit of standard deviation via low-correlation diversification, paired with CAPM pricing expected return strictly by systematic Beta: E(R) = Rf + Beta*(Rm - Rf).', unitId: SERIES_65_UNITS[2].id },
    { term: 'Dollar-Cost Averaging (DCA)', definition: 'Systematic strategy investing fixed dollar sums at regular intervals so average cost per share stays below average market price in fluctuating markets without guaranteeing profit or preventing loss.', unitId: SERIES_65_UNITS[2].id },
    { term: 'Governmental 457(b) & SIMPLE IRA Rules', definition: 'Workplace plan distinctions: Governmental 457(b) plans waive the 10% early-withdrawal penalty upon separation at any age, whereas SIMPLE IRAs impose a 25% early penalty during the first 2 years of participation.', unitId: SERIES_65_UNITS[2].id },
    { term: 'ERISA Section 404(c) Safe Harbor', definition: 'Private-sector retirement plan fiduciary shield protecting plan sponsors from participant investment-loss liability when offering >= 3 diversified core options with at least quarterly transfer privileges and full disclosure.', unitId: SERIES_65_UNITS[2].id },
    { term: '529 Superfunding & Roth Rollover', definition: 'Section 529 education rules permitting 5-year front-loaded gift-tax averaging ($95k single / $190k married at $19k exclusion), $10k/yr K-12 tuition, and up to $35k lifetime beneficiary Roth IRA rollover after 15 years.', unitId: SERIES_65_UNITS[2].id },
    { term: 'Step-Up vs. Carryover Cost Basis', definition: 'Estate vs. gift tax basis rule where inherited assets step up to Fair Market Value at death (eliminating prior unrealized gain), whereas lifetime gifts transfer the donor\'s original carryover basis.', unitId: SERIES_65_UNITS[2].id },
    { term: 'Time-Weighted (TWR) vs. Dollar-Weighted (DWR)', definition: 'Performance return standards where TWR geometrically links subperiods to neutralize client cash flows and evaluate manager skill, while DWR (IRR) weights cash flows to reflect actual investor dollar return.', unitId: SERIES_65_UNITS[2].id },
    { term: 'Federal Covered IA & $90M Buffer', definition: 'SEC-registered Investment Adviser managing >= $110M AUM (optional $100M-$110M, or advising a 1940 Act mutual fund / >= 15 states), remaining federally registered unless AUM falls below the $90M downward buffer.', unitId: SERIES_65_UNITS[3].id },
    { term: 'State IA De Minimis Exemption', definition: 'Uniform Securities Act exemption allowing an out-of-state Investment Adviser with NO place of business in a state to advise up to 5 retail clients there within 12 months without registering (never applies to BDs/Agents).', unitId: SERIES_65_UNITS[3].id },
    { term: 'Notice Filing vs. Coordination vs. Qualification', definition: 'State security registration pathways: Notice Filing for Federal Covered Securities (NYSE, mutual funds, Reg D 506), Coordination concurrent with 1933 Act SEC registration, and Qualification for intrastate/non-federal issues.', unitId: SERIES_65_UNITS[3].id },
    { term: 'Brochure Rule (Form ADV Part 2A)', definition: 'Fiduciary disclosure mandate requiring Form ADV Part 2A delivery >= 48 hours before contract signing (or at signing with 5 business days penalty-free cancellation) and annual summary of material changes within 120 days of FYE.', unitId: SERIES_65_UNITS[3].id },
    { term: 'Qualified Client Performance Fee Standard', definition: 'Advisers Act Rule 205-3 threshold permitting performance-based advisory fees ONLY for clients with >= $1.1M AUM with the adviser or >= $2.2M net worth excluding primary residence.', unitId: SERIES_65_UNITS[3].id },
    { term: 'Section 28(e) Soft Dollar Safe Harbor', definition: 'Exchange Act safe harbor permitting disclosed higher brokerage commissions solely for third-party investment research and execution services benefiting clients—strictly excluding office rent, hardware, furniture, or travel.', unitId: SERIES_65_UNITS[3].id },
    { term: 'State Administrator Cease-and-Desist vs. Injunction', definition: 'Enforcement boundary under the USA: Administrators may directly issue subpoenas, cease-and-desist orders, and revocations (15d hearing / 60d appeal), but must petition a court for binding injunctions or criminal prosecution.', unitId: SERIES_65_UNITS[3].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 's65-pb-01',
      unitId: SERIES_65_UNITS[0].id,
      title: 'Eliminating Indicator Timing Swaps, Fed Rate Confusion, Quick Ratio Inventory & Fisher Real Return Traps',
      misconception: 'Classifying prime rate or unemployment duration as leading indicators, claiming the Fed directly sets the Fed Funds Rate, leaving inventory in Quick Ratio, or using linear subtraction for exact real return.',
      remediationSteps: [
        'Anchor cycle timing cleanly: Initial Jobless Claims & Building Permits & S&P 500 = Leading; Payrolls & Industrial Output = Coincident; Prime Rate & Unemployment Duration = Lagging.',
        'Distinguish the Discount Rate (only rate the Fed sets directly) from the Fed Funds Rate (interbank rate targeted via FOMC Open Market Operations) and Congressional fiscal policy.',
        'Strip inventory from the Quick Ratio numerator (CA - Inv)/CL, divide Sharpe strictly by SD (total risk), and compute exact real return via [(1 + Nominal)/(1 + Inflation)] - 1.',
      ],
      practiceItemIds: [...byTopic('1.1').slice(0, 3), ...byTopic('1.2').slice(0, 3), ...byTopic('1.3').slice(0, 2), ...byTopic('1.4').slice(0, 2)],
    },
    {
      id: 's65-pb-02',
      unitId: SERIES_65_UNITS[1].id,
      title: 'Fixing Bond Seesaw Reversals, Mutual Fund POP/Sales Charge Math & Municipal-in-IRA Suitability Errors',
      misconception: 'Multiplying NAV by (1 + SC%) for POP, putting tax-free municipal bonds inside Traditional IRAs, claiming money market funds have FDIC insurance, or quoting YTM on callable premium bonds.',
      remediationSteps: [
        'Draw the Bond Seesaw: Discount (< Par) orders Nominal < CY < YTM < YTC, while Premium (> Par) reverses to YTC < YTM < CY < Nominal; compute TEY = Muni / (1 - Marginal Bracket).',
        'Compute mutual fund POP strictly as NAV / (1 - Sales Charge %) and Sales Charge % as (POP - NAV) / POP; enforce <= 0.25% 12b-1 cap for no-load funds and 8.5% FINRA max load.',
        'Never shelter tax-free municipal bonds inside tax-deferred retirement plans, and separate bank FDIC-insured CDs from non-FDIC money market mutual funds.',
      ],
      practiceItemIds: [...byTopic('2.1').slice(0, 2), ...byTopic('2.2').slice(0, 4), ...byTopic('2.4').slice(0, 4)],
    },
    {
      id: 's65-pb-03',
      unitId: SERIES_65_UNITS[1].id,
      title: 'Clearing Rights vs. Warrants Swaps, Option Breakeven Signs & Variable Annuity LIFO Tax Traps',
      misconception: 'Reversing Rights (short/below market) and Warrants (long/above market), confusing Covered Call vs. Protective Put breakevens, or applying capital gains rates to variable annuity withdrawals.',
      remediationSteps: [
        'Pair equity derivatives cleanly: Rights = Short-term (30-60d) & Below market; Warrants = Long-term & Above market; ADRs trade in USD yet retain full foreign exchange currency risk.',
        'Verify option breakevens: Call UP (K + P), Put DOWN (K - P), Covered Call = Stock - Premium (caps upside), Protective Put = Stock + Premium (caps downside), Straddle = K +/- Total Premium.',
        'Classify Fixed Annuities/Whole Life as non-securities (general account) vs. Variable Annuities/VUL as securities (separate account), and tax pre-annuitization non-qualified annuity withdrawals LIFO as ordinary income.',
      ],
      practiceItemIds: [...byTopic('2.3').slice(0, 5), ...byTopic('2.5').slice(0, 5)],
    },
    {
      id: 's65-pb-04',
      unitId: SERIES_65_UNITS[2].id,
      title: 'Fixing Retirement Penalty Exception Mix-Ups, Revocable Trust Estate Myths & TWR vs. DWR Swaps',
      misconception: 'Using Rule of 55 on an IRA, claiming Revocable Living Trusts avoid estate tax, assuming lifetime gifts get a step-up in basis, or using DWR to evaluate manager skill.',
      remediationSteps: [
        'Partition early-withdrawal exceptions: IRA-only ($10k first home, college tuition), 401(k)-only (Age 55 separation), Governmental 457(b) (zero 10% penalty), and SIMPLE IRA (25% penalty within first 2 years).',
        'Separate Probate Avoidance from Estate Tax Removal: Revocable Trusts avoid probate ONLY (remain in gross estate); Irrevocable Trusts avoid both; Death = Step-Up Basis vs. Gift = Carryover Basis.',
        'Apply SLoBS (Above: Sell Limit, Buy Stop) and BLiSS (Below: Buy Limit, Sell Stop), verify DR/0.75 (long 25%) vs. CR/1.30 (short 30%), and pair TWR to Manager Skill vs. DWR to Investor Return.',
      ],
      practiceItemIds: [...byTopic('3.3').slice(0, 4), ...byTopic('3.4').slice(0, 3), ...byTopic('3.5').slice(0, 3)],
    },
    {
      id: 's65-pb-05',
      unitId: SERIES_65_UNITS[3].id,
      title: 'Eliminating IA/IAR/BD Registration Confusion ($110M/$90M Buffer, De Minimis & Federal Covered IAR Place of Business)',
      misconception: 'Giving Broker-Dealers a 5-client de minimis exemption, registering Federal Covered IARs with the SEC or in states without offices, or switching an SEC IA to state registration at $95M AUM.',
      remediationSteps: [
        'Trace the AUM ladder strictly: < $100M State; $100M-$110M Optional; >= $110M Mandatory SEC; existing SEC IA stays federal down to the $90M buffer at annual Form ADV amendment.',
        'Enforce the BD vs. IA split: De minimis (no office + <= 5 retail clients in 12 mos) applies ONLY to State IAs/IARs—NEVER to Broker-Dealers or Agents.',
        'Remember IARs NEVER register with the SEC: Federal Covered IARs register ONLY in states where they have a place of business; securities use Notice (Fed Covered), Coordination (1933 Act), or Qualification (intrastate).',
      ],
      practiceItemIds: [...byTopic('4.1').slice(0, 5), ...byTopic('4.2').slice(0, 5)],
    },
    {
      id: 's65-pb-06',
      unitId: SERIES_65_UNITS[3].id,
      title: 'Clearing Qualified Client vs. Accredited Investor, Section 28(e) Soft Dollars & Administrator Court Boundaries',
      misconception: 'Allowing performance fees for $1M Accredited Investors, approving soft dollars for office rent/travel, using blanket consent for Principal trades, or thinking Administrators issue injunctions.',
      remediationSteps: [
        'Memorize Form ADV deadlines (48-hr / 5-day cancel; 30d material; 90d annual filing; 120d client summary) and require Qualified Client status ($1.1M AUM or $2.2M net worth) for performance fees.',
        'Restrict Section 28(e) soft dollars to research/execution ONLY (ban rent, hardware, travel), require per-trade written consent BEFORE Principal trades, and prohibit borrowing from retail clients.',
        'Enforce Administrator limits (Subpoena & C&D YES; Injunction & Criminal Prison COURT ONLY), IA 5-year recordkeeping (2 yrs principal office), and civil 3-yr/2-yr vs. criminal $5k/3-yr (5-yr SOL).',
      ],
      practiceItemIds: [...byTopic('4.3').slice(0, 4), ...byTopic('4.4').slice(0, 3), ...byTopic('4.5').slice(0, 3)],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 's65-ws-01-macro-ratios-quant-entities',
      title: 'Workshop 1: Macroeconomics, Corporate Ratios, Risk-Adjusted Return & Entity Tax Modeling',
      chapterId: 's65-ch-01',
      unitId: SERIES_65_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'An investment adviser reviews a prospective corporate equity and business-owner client: (1) The 2-year Treasury yields 4.80% while the 10-year Treasury yields 4.20%, and annual CPI rose from 250 to 260; (2) Target company Apex Industrial reports Current Assets $450,000, Inventory $150,000, Current Liabilities $300,000, Operating Cash Flow $240,000, and CapEx $90,000; (3) The client\'s equity sleeve returned 13.0% with Beta 1.20 (R_f = 3.0%, R_m = 10.0%) and 10.0% nominal return across 4.0% inflation; and (4) The client\'s C-Corp earned $100,000 before 21% corporate tax and a 15% qualified dividend payout. Deliver a complete Domain 1 advisory evaluation.',
      stimulus: 'Yields: 2Y=4.80%, 10Y=4.20%; CPI 250->260 | Apex: CA=$450k, Inv=$150k, CL=$300k, CFO=$240k, CapEx=$90k | Port: Rp=13%, Rf=3%, Rm=10%, B=1.2; Nom=10%, Inf=4% | C-Corp: $100k pre-tax, 21% corp, 15% div.',
      taskParts: [
        'Diagnose the yield curve spread (bps) and annual CPI inflation rate (%), and state what FOMC Open Market Operation action eases recessionary conditions.',
        'Compute Apex Industrial\'s Current Ratio, Quick (Acid-Test) Ratio, and Free Cash Flow, plus the exact Fisher inflation-adjusted real return and Jensen\'s Alpha.',
        'Calculate the shareholder\'s net after-tax proceeds under C-Corp double taxation and explain why an LLC or S-Corp election avoids that second layer of tax (noting S-Corp caps).',
      ],
      planningFrame: [
        { step: '1. Yield Curve & CPI Diagnosis', guidance: '10Y - 2Y spread = 4.20% - 4.80% = -60 bps (inverted yield curve, classic recession warning). Annual CPI inflation = (260 - 250) / 250 = 4.0%. To ease monetary conditions, the FOMC BUYS Treasuries via Open Market Operations to inject bank reserves and lower short-term rates.' },
        { step: '2. Corporate Ratios & Quant Metrics', guidance: 'Current Ratio = $450k / $300k = 1.50x; Quick Ratio = ($450k - $150k) / $300k = 1.00x; Free Cash Flow = $240k - $90k = $150,000. Exact Fisher Real Return = (1.10 / 1.04) - 1 = 5.77%. CAPM Expected = 3% + 1.2*(10% - 3%) = 11.4% -> Jensen\'s Alpha = 13.0% - 11.4% = +1.60%.' },
        { step: '3. C-Corp Double Tax vs. Pass-Through Entities', guidance: 'C-Corp pays 21% corporate tax ($21,000), leaving $79,000; paying $79,000 as a 15% qualified dividend incurs $11,850 individual tax, leaving $67,150 net. LLCs and S-Corps avoid double taxation via Schedule K-1 pass-through (noting S-Corps cap at 100 U.S. individual shareholders and 1 stock class).' },
      ],
      sampleOutline: [
        'Macro Signal & Policy Action: The -60 bps 10Y-2Y inversion signals elevated recession risk alongside 4.0% CPI inflation ((260-250)/250). When easing to stimulate growth, the FOMC purchases Treasury securities in the open market to expand bank reserves.',
        'Financial Health & Risk-Adjusted Performance: Apex holds a 1.50x Current Ratio, a 1.00x Quick Ratio (excluding $150,000 inventory), and $150,000 in Free Cash Flow ($240k - $90k). The portfolio\'s exact real return is (1.10/1.04) - 1 = 5.77%, and its Jensen\'s Alpha is 13.0% - [3% + 1.2(7%)] = +1.60% above CAPM.',
        'Business Entity Tax Efficiency: Under C-Corp double taxation, $100,000 shrinks to $79,000 after 21% corporate tax and $67,150 after 15% dividend tax. Converting to an LLC (no shareholder cap) or S-Corp (<= 100 U.S. owners, 1 stock class) achieves limited liability with single-level pass-through taxation.',
      ],
      commonPitfalls: [
        'Keeping $150,000 inventory inside the Quick Ratio numerator (getting 1.50x instead of 1.00x) or subtracting 10% - 4% = 6.00% instead of the exact Fisher 5.77%.',
        'Claiming the FOMC sells Treasuries to ease monetary policy or forgetting that S-Corps cannot issue multiple stock classes.',
      ],
      successCriteria: [
        'Exact -60 bps inverted spread, 4.0% CPI inflation, and FOMC Treasury-buying easing mechanism are identified.',
        'Exact Current Ratio (1.50x), Quick Ratio (1.00x), FCF ($150k), exact Fisher Real Return (5.77%), and Jensen\'s Alpha (+1.60%) are verified.',
        'Exact C-Corp net proceeds ($67,150) and LLC vs. S-Corp pass-through eligibility rules are explicit.',
      ],
    },
    {
      id: 's65-ws-02-bonds-funds-options-annuities',
      title: 'Workshop 2: Fixed Income Duration/TEY, Mutual Fund POP/Share Classes, Options Hedging & Variable Annuity Taxation',
      chapterId: 's65-ch-02',
      unitId: SERIES_65_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A high-income client in the 32% marginal federal tax bracket evaluates four investment vehicles: (1) A 4.00% federally tax-exempt municipal bond (Modified Duration 6.0 years) versus a 5.75% corporate bond; (2) A Class A mutual fund with NAV = $23.75 and 5.0% front-end sales charge where the client plans a $48,000 purchase just below a $50,000 breakpoint; (3) Hedging 100 shares of stock bought at $72 using a $70 Protective Put costing $4/share; and (4) Taking a $50,000 lump-sum withdrawal at age 55 from a non-qualified variable annuity worth $140,000 with $100,000 cost basis. Deliver a Domain 2 suitability and quantitative analysis.',
      stimulus: 'Tax 32%: 4.00% Muni (ModDur 6) vs 5.75% Corp | MF: NAV=$23.75, SC=5%, Order=$48k (BP=$50k) | Hedge: Long 100 @ $72 + Long 70 Put @ $4 | VA (Age 55): Val=$140k, Basis=$100k, W/D=$50k.',
      taskParts: [
        'Calculate the municipal bond\'s Tax-Equivalent Yield, recommend between the municipal and corporate bond for a taxable account (and explain why it is unsuitable for an IRA), and estimate its % price drop for a +100 bps rate jump.',
        'Compute the mutual fund\'s Public Offering Price (POP) and identify the fiduciary breakpoint/LOI disclosure required for the $48,000 order.',
        'Determine the Protective Put breakeven and maximum dollar loss, plus the LIFO taxable ordinary income and 10% early-withdrawal penalty on the age-55 annuity distribution.',
      ],
      planningFrame: [
        { step: '1. Tax-Equivalent Yield & Duration Shock', guidance: 'TEY = 4.00% / (1 - 0.32) = 5.88%, beating the 5.75% taxable corporate bond in a taxable account (never place munis inside an IRA!). Modified Duration price shock for +1.00% yield rise: -6.0 * (+1.00%) = -6.0% approximate price decline.' },
        { step: '2. Mutual Fund POP & Breakpoint Duty', guidance: 'POP = NAV / (1 - SC%) = $23.75 / 0.95 = $25.00 (sales charge = $1.25/sh = 5.0% of POP). At $48,000 just below a $50,000 breakpoint, the adviser MUST inform the client of the breakpoint, Rights of Accumulation (ROA), and 13-month Letter of Intent (LOI) rather than executing an unethical breakpoint sale.' },
        { step: '3. Protective Put & Non-Qualified Annuity LIFO', guidance: 'Protective Put breakeven = $72 + $4 = $76.00; max loss = ($76 - $70) * 100 = $600 (unlimited upside retained). Non-qualified annuity follows LIFO: first $40,000 ($140k - $100k gain) is taxable ordinary income + 10% penalty ($4,000) because age 55 < 59 1/2; remaining $10,000 is tax-free basis recovery.' },
      ],
      sampleOutline: [
        'Municipal vs. Corporate & Rate Risk: At a 32% marginal bracket, the 4.00% municipal bond equals a 5.88% Tax-Equivalent Yield, outperforming the 5.75% corporate bond on an after-tax basis (strictly in a taxable account, never an IRA). A +100 bps rate spike reduces its value by roughly -6.0% (-6.0 * 1.0%).',
        'Mutual Fund Pricing & Breakpoint Compliance: Dividing NAV by (1 - 0.05) produces POP = $23.75 / 0.95 = $25.00. Because $48,000 sits just below the $50,000 breakpoint, fiduciary duty mandates disclosing the fee break, ROA, and 13-month LOI.',
        'Option Floor & Annuity LIFO Taxation: The 70 Protective Put establishes a $76.00 breakeven and caps downside loss at $600 while preserving upside. Under LIFO rules, $40,000 of the $50,000 age-55 variable annuity withdrawal is taxed as ordinary income plus a $4,000 (10%) premature penalty, while $10,000 returns cost basis tax-free.',
      ],
      commonPitfalls: [
        'Multiplying $23.75 * 1.05 = $24.94 instead of dividing $23.75 / 0.95 = $25.00 for POP.',
        'Applying long-term capital gains rates or basis-first FIFO ordering to the non-qualified variable annuity withdrawal.',
      ],
      successCriteria: [
        'Exact TEY (5.88%), taxable-account preference, IRA warning, and -6.0% duration drop are verified.',
        'Exact POP ($25.00) and mandatory breakpoint / LOI / ROA disclosure are explicit.',
        'Exact Protective Put BE ($76), max loss ($600), LIFO taxable gain ($40,000), and 10% penalty ($4,000) are derived cleanly.',
      ],
    },
    {
      id: 's65-ws-03-ips-capm-retirement-estate-margin',
      title: 'Workshop 3: IPS, CAPM/DCA, Retirement RMDs, 529/Step-Up Estate Rules & Margin/TWR Performance',
      chapterId: 's65-ch-03',
      unitId: SERIES_65_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'An adviser updates a comprehensive financial plan for a married couple: (1) Their portfolio holds 60% equities (Beta 1.30) and 40% bonds (Beta 0.50), with R_f = 3.0% and R_m = 11.0%, and they invest $300/month into a fund trading at $20, $30, and $15; (2) A 74-year-old parent holds a $530,000 Traditional IRA (IRS Uniform Lifetime divisor 26.5) and wants to fund a grandchild\'s 529 plan via 5-year superfunding ($19,000 annual gift exclusion) while holding low-basis stock ($40,000 cost, $250,000 FMV) inside a Revocable Living Trust; and (3) Their brokerage margin account holds $40,000 stock at 50% Reg T ($20,000 debit) while their equity manager posted +20% Year 1 and -10% Year 2. Deliver a Domain 3 fiduciary plan.',
      stimulus: 'Port: 60% Eq (B=1.3), 40% Bond (B=0.5), Rf=3%, Rm=11%; DCA $300 @ $20,$30,$15 | RMD: $530k/26.5; 529 5-yr @ $19k; Rev Trust stock $40k->$250k | Margin: $40k / $20k DR; Mgr +20%, -10%.',
      taskParts: [
        'Compute portfolio Beta, CAPM expected return, and compare DCA average cost per share against the simple average share price.',
        'Determine the parent\'s required RMD (and missed-RMD penalty rates), maximum single-donor 5-year 529 contribution, and estate/basis consequences of holding the $250,000 stock in a Revocable Trust until death versus gifting it today.',
        'Calculate the long margin 25% maintenance call market-value trigger and the manager\'s cumulative 2-year Time-Weighted Return (explaining why TWR beats DWR for manager evaluation).',
      ],
      planningFrame: [
        { step: '1. Portfolio Beta, CAPM & DCA Math', guidance: 'Portfolio Beta = 0.60(1.30) + 0.40(0.50) = 0.78 + 0.20 = 0.98. CAPM E(R) = 3.0% + 0.98 * (11.0% - 3.0%) = 10.84%. DCA buys 15 + 10 + 20 = 45 shares for $900 -> Average Cost = $20.00/sh, beating the $21.67 average price (without guaranteeing a profit).' },
        { step: '2. RMD, 529 Superfunding & Revocable Trust Basis', guidance: 'RMD = $530,000 / 26.5 = $20,000 (25% excise penalty if missed; 10% if timely corrected). Single 5-year 529 superfunding = 5 * $19,000 = $95,000 ($190,000 married gift-splitting). A Revocable Trust avoids probate yet stays in the gross estate—holding the $250k stock until death grants Step-Up in Basis to $250,000 (erasing $210k unrealized gain), whereas gifting today transfers $40,000 carryover basis.' },
        { step: '3. Margin Maintenance & TWR', guidance: 'Long 25% maintenance trigger = Debit / 0.75 = $20,000 / 0.75 = $26,666.67 LMV. Cumulative 2-year TWR = (1.20 * 0.90) - 1 = +8.00%; TWR neutralizes client deposit/withdrawal timing to judge manager skill fairly.' },
      ],
      sampleOutline: [
        'Portfolio Risk & DCA Discipline: Weighted Beta equals 0.98 (0.60*1.30 + 0.40*0.50), giving a CAPM expected return of 10.84%. Monthly $300 DCA buys 45 shares for $900, achieving an average cost of $20.00/share versus the $21.67 average market price.',
        'Retirement, 529 & Estate Basis Strategy: The annual RMD is $20,000 ($530,000 / 26.5), with a 25% missed-RMD penalty (10% if timely corrected). Five-year 529 superfunding allows $95,000 single ($190,000 split). Keeping the appreciated stock in the Revocable Trust until death avoids probate and delivers a $250,000 stepped-up basis (still includable in gross estate), unlike a lifetime gift\'s $40,000 carryover basis.',
        'Margin Cushion & Manager Return: With a $20,000 debit, a 25% FINRA maintenance call triggers below $26,666.67 ($20,000 / 0.75). The manager\'s cumulative 2-year TWR equals (1.20 * 0.90) - 1 = +8.00%, isolating standalone investment skill from client cash flows.',
      ],
      commonPitfalls: [
        'Dividing Debit by 0.25 ($80,000) instead of 0.75 ($26,666.67) for the 25% long maintenance trigger, or averaging +20% and -10% arithmetically (+5% per year = +10%) instead of compounding (1.20 * 0.90 - 1 = +8%).',
        'Claiming the Revocable Living Trust removes the $250,000 stock from the federal gross estate.',
      ],
      successCriteria: [
        'Exact Portfolio Beta (0.98), CAPM (10.84%), and DCA avg cost ($20.00) vs. avg price ($21.67) are verified.',
        'Exact RMD ($20,000), 5-yr 529 cap ($95,000/$190,000), and Step-Up ($250k) vs. Carryover ($40k) basis distinction are explicit.',
        'Exact margin trigger ($26,666.67) and cumulative TWR (+8.00%) are derived cleanly.',
      ],
    },
    {
      id: 's65-ws-04-usa-adv-custody-ethics-enforcement',
      title: 'Workshop 4: USA/IAA Registration, Form ADV Brochure Rule, Qualified Client Fees, Section 28(e) & Administrator Powers',
      chapterId: 's65-ch-04',
      unitId: SERIES_65_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A compliance officer audits Horizon Wealth Advisers across four regulatory events: (1) Horizon was SEC-registered at $118M AUM, declined to $94M AUM at annual amendment, and employs an IAR stationed in Ohio who serves 14 retail clients in Michigan with no Michigan office; (2) Horizon delivered Form ADV Part 2A at contract signing, seeks to charge a 15% performance fee to an Accredited Investor ($1.2M net worth, $400k AUM with Horizon), and inadvertently received a $25,000 client check payable to an outside brokerage; (3) A portfolio manager proposes paying soft dollars for third-party equity research software AND $4,000 in branch office rent; and (4) A rival unregistered promoter in another state emails fraudulent offers to Ohio residents, prompting the Ohio Administrator to act. Complete the Domain 4 compliance audit.',
      stimulus: 'IA: SEC-reg $118M -> $94M; OH-only IAR w/ 14 MI retail clients | ADV at signing; Perf fee to $1.2M NW/$400k AUM; $25k 3rd-party check | Soft $: research software + $4k rent | Out-of-state fraud email.',
      taskParts: [
        'Determine whether Horizon remains SEC-registered at $94M AUM and whether its Ohio-based IAR must register in Michigan (contrasting this with a State-registered IA).',
        'Evaluate compliance with the Brochure Rule (signing delivery), Qualified Client performance-fee eligibility, and the 3-business-day custody rule for the inadvertently received third-party check.',
        'Distinguish eligible vs. prohibited Section 28(e) soft-dollar expenses and specify which enforcement actions the Ohio State Administrator can issue directly versus which require court intervention (plus IA recordkeeping length).',
      ],
      planningFrame: [
        { step: '1. $90M Buffer & Federal Covered IAR Rule', guidance: 'At $94M AUM, Horizon stays SEC-registered because it remains above the $90M downward buffer (only dropping below $90M forces state transition). Because Horizon is Federal Covered, its IAR registers ONLY where the IAR has a place of business (Ohio ONLY—NOT Michigan; Horizon notice-files in Michigan). By contrast, an IAR of a State IA with > 5 retail clients in Michigan would have to register there.' },
        { step: '2. Brochure Rule, Qualified Client & Custody Check', guidance: 'Delivering Form ADV Part 2A at signing is lawful ONLY if the client receives 5 business days penalty-free cancellation. The client ($1.2M NW, $400k AUM) is an Accredited Investor, NOT a Qualified Client ($1.1M AUM OR $2.2M NW excl. primary residence)—so performance fees are PROHIBITED. Returning/forwarding the inadvertent third-party check within 3 business days avoids triggering custody.' },
        { step: '3. Section 28(e), Administrator Powers & 5-Year Records', guidance: 'Third-party equity research software qualifies under Section 28(e) (if disclosed), whereas $4,000 branch office rent is STRICTLY PROHIBITED overhead. Ohio holds jurisdiction because fraudulent offers were directed into Ohio; the Administrator CAN issue subpoenas and an immediate Cease-and-Desist order, but MUST petition a court for a binding Injunction or refer willful fraud for criminal prosecution ($5k / 3 yrs). Horizon must retain IA books and records for 5 years (first 2 years in principal office).' },
      ],
      sampleOutline: [
        'Registration & Buffer Analysis: Horizon remains SEC-registered at $94M because it sits above the $90M buffer. Its Ohio-based IAR registers strictly in Ohio (place of business rule for Federal Covered IARs), while Horizon notice-files in Michigan.',
        'Disclosure, Fees & Custody Controls: Contract-signing Form ADV Part 2A delivery requires a 5-business-day penalty-free cancellation right. Performance fees are barred because the client fails both Qualified Client prongs ($1.1M AUM or $2.2M net worth). Forwarding/returning the $25,000 third-party check within 3 business days avoids custody.',
        'Soft Dollars, Enforcement & Records: Research software fits Section 28(e) safe harbor with Form ADV disclosure, while branch rent violates Section 28(e). The Ohio Administrator holds directed-offer jurisdiction and may directly issue subpoenas and a Cease-and-Desist order, but must go to court for an injunction or criminal conviction. All IA records must be preserved 5 years (2 years onsite).',
      ],
      commonPitfalls: [
        'Forcing Horizon to switch to state registration at $94M AUM (forgetting the $90M buffer) or requiring a Federal Covered IAR to register in Michigan without a Michigan office.',
        'Approving performance fees for a $1.2M Accredited Investor or claiming the State Administrator can issue an injunction directly.',
      ],
      successCriteria: [
        'Exact $90M buffer retention and Federal Covered IAR place-of-business rule (Ohio only) are verified.',
        'Exact 5-day cancellation right, Qualified Client rejection ($1.1M/$2.2M), and 3-business-day check rule are explicit.',
        'Exact Section 28(e) split (software YES / rent NO), C&D vs. court injunction boundary, and 5-year/2-year IA recordkeeping rule are complete.',
      ],
    },
  ];

  const flashcards = [
    { id: 's65-fc-01', unitId: SERIES_65_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Classify Leading, Coincident, and Lagging economic indicators and explain an Inverted Yield Curve.', back: 'Leading (turn before): S&P 500, building permits, initial jobless claims, durable goods orders, M2. Coincident (move with): nonfarm payrolls, industrial production, personal income. Lagging (confirm after): prime rate, average unemployment duration, corporate profits. Inverted yield curve (short > long) signals recession risk.' },
    { id: 's65-fc-02', unitId: SERIES_65_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast Federal Reserve Monetary Policy tools with Fiscal Policy, plus how a strong USD affects trade and FX returns.', back: 'Monetary Policy (Fed): Open Market Operations (most active: buy=ease, sell=tighten), Discount Rate (only rate set directly by Fed), Reserve Requirements (bluntest). Fiscal Policy (Congress/President): taxes & spending. Strong USD lowers import costs, hurts U.S. exports, and reduces unhedged U.S. returns on foreign securities.' },
    { id: 's65-fc-03', unitId: SERIES_65_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recite Current Ratio, Quick (Acid-Test) Ratio, Debt-to-Equity, Free Cash Flow, EPS, and Tangible Book Value per Share.', back: 'Current = CA / CL; Quick = (CA - Inventory) / CL (excludes inventory!). Debt-to-Equity = Long-Term Debt / Equity. Free Cash Flow = Operating Cash Flow - CapEx. EPS = (Net Income - Preferred Dividends) / Common Shares. Tangible BV/sh = (Equity - Preferred - Goodwill/Intangibles) / Common Shares.' },
    { id: 's65-fc-04', unitId: SERIES_65_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Write Exact Fisher Real Return, Total Return, Standard Deviation vs. Beta, Sharpe Ratio, and Jensen\'s Alpha.', back: 'Total Return = (P1 - P0 + Inc) / P0. Exact Fisher Real Return = [(1 + r) / (1 + i)] - 1. Standard Deviation = total risk; Beta = systematic market risk; Correlation (-1 to +1, negative maximizes diversification). Sharpe = (Rp - Rf) / SD; Jensen\'s Alpha = Rp - [Rf + Beta*(Rm - Rf)].' },
    { id: 's65-fc-05', unitId: SERIES_65_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare Sole Proprietorship, General/Limited Partnership, LLC, S-Corporation, and C-Corporation.', back: 'Sole Prop & GP: unlimited liability, pass-through. LP: GP manages (unlimited), LP passive (limited). LLC: limited liability + flexible pass-through, NO owner cap. S-Corp: limited liability + pass-through, capped at <= 100 U.S. individual owners & 1 stock class. C-Corp: perpetual, double-taxed, no loss pass-through.' },
    { id: 's65-fc-06', unitId: SERIES_65_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize T-Bills, Commercial Paper, Negotiable Jumbo CDs, Bankers\' Acceptances, and Money Market Funds.', back: 'T-Bills: <= 52 wks, discount pricing, fed-taxable/state-exempt. Commercial Paper (unsecured corp) & Bankers\' Acceptances (bank-backed foreign trade): exempt up to 270 days. Jumbo CD >= $100k (negotiable, FDIC). Money Market Funds: WAM <= 60d, NO FDIC insurance, inflation (purchasing-power) risk.' },
    { id: 's65-fc-07', unitId: SERIES_65_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the Bond Seesaw yield order, Modified Duration impact, Tax-Equivalent Yield, and GNMA vs. Muni tax rules.', back: 'Discount bond: Nominal < CY < YTM < YTC; Premium bond: YTC < YTM < CY < Nominal. % Price Change approx -ModDur * dY (longest maturity + zero/lowest coupon = highest duration). TEY = Muni / (1 - t). GNMA = only full faith & credit agency (fully taxable). Never put munis in IRAs!' },
    { id: 's65-fc-08', unitId: SERIES_65_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast Preemptive Rights vs. Warrants, ADRs, Stock Splits, Gordon Growth DDM, and Fundamental vs. Technical Analysis.', back: 'Rights: short-term (30-60d), issued below market to existing owners. Warrants: multi-year sweeteners issued above market with bonds/preferred. ADRs trade in USD yet keep FX & political risk. Splits adjust shares/basis with zero tax. DDM: P0 = D1/(k-g). Fundamental = statements/ratios; Technical = price/volume charts.' },
    { id: 's65-fc-09', unitId: SERIES_65_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recite Mutual Fund POP, Sales Charge %, Max Load, No-Load 12b-1 cap, Share Classes, ETFs, CEFs, UITs, and REITs.', back: 'POP = NAV / (1 - SC%); SC% = (POP - NAV)/POP; FINRA max load = 8.5%; No-Load 12b-1 <= 0.25%. Class A = large/long (breakpoints, ROA, 13-mo LOI); Class C = short. CEF = fixed shares, prem/disc to NAV. ETF = intraday, marginable, tax-efficient. UIT = fixed/unmanaged. REIT >= 90% income (ordinary div).' },
    { id: 's65-fc-10', unitId: SERIES_65_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State Option breakevens (Call/Put/Covered/Protective/Straddle), Futures vs. Forwards, and Variable Annuity LIFO taxation.', back: 'Call BE = K+P; Put BE = K-P; Covered Call BE = S-P (income, caps upside); Protective Put BE = S+P (downside floor, unlimited upside); Straddle BE = K +/- TotP. Futures = exchange/MTM/clearinghouse; Forwards = OTC/counterparty risk. Variable Annuity = separate account security; non-qual withdrawals taxed LIFO as ordinary income (+10% < 59.5).' },
    { id: 's65-fc-11', unitId: SERIES_65_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Outline IPS contents, Ability vs. Willingness risk conflict resolution, and Marginal vs. Effective tax rate usage.', back: 'An Investment Policy Statement sets objectives, risk/return targets, strategic allocation bands, benchmarks, and LLTTU constraints—NEVER individual stock picks. When Ability (capacity) and Willingness (emotional tolerance) conflict, follow the MORE conservative constraint. Incremental tax decisions always use Marginal Tax Rate.' },
    { id: 's65-fc-12', unitId: SERIES_65_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare MPT Efficient Frontier, CAPM, Strategic vs. Tactical Allocation, Rebalancing, and Dollar-Cost Averaging.', back: 'MPT combines low/negative-correlation assets to eliminate unsystematic risk (not systematic risk). CAPM prices systematic risk: E(R) = Rf + Beta*(Rm - Rf). Strategic = long-term IPS targets; Tactical = short-term tilts; Rebalancing restores target weights. DCA keeps Avg Cost < Avg Price in fluctuating markets but never guarantees profit.' },
    { id: 's65-fc-13', unitId: SERIES_65_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast Traditional vs. Roth IRA, 401(k)/403(b)/457(b), SEP/SIMPLE penalties, ERISA 404(c), and 10% early exceptions.', back: 'Trad IRA: RMD age 73; Roth IRA: tax-free (59.5 + 5yr), NO owner RMD. 457(b): NO 10% early penalty upon separation! SIMPLE: 25% penalty in first 2 years! IRA-only exceptions: $10k first home, college tuition. 401(k)-only: Age 55 separation. Indirect 401(k) rollover triggers 20% withholding. ERISA = private plans only (404(c) >= 3 options).' },
    { id: 's65-fc-14', unitId: SERIES_65_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize 529 Plans, Coverdell ESA, UTMA/UGMA, Revocable vs. Irrevocable Trusts, and Step-Up vs. Carryover Basis.', back: '529: no MAGI limit, owner control, 5-yr gift superfunding ($95k/$190k), $10k K-12, $35k Roth rollover (15 yr). Coverdell ESA: $2k cap, MAGI limits, age 30. UTMA: irrevocable minor ownership, majority transfer, no margin. Revocable Trust avoids probate ONLY (stays in gross estate); Irrevocable avoids both. Death = Step-Up; Gift = Carryover Basis.' },
    { id: 's65-fc-15', unitId: SERIES_65_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recite SLoBS/BLiSS order placement, Reg T & Maintenance margin triggers, Short Sale risks, and TWR vs. DWR.', back: 'SLoBS (Above Market): Sell Limit, Buy Stop. BLiSS (Below Market): Buy Limit, Sell Stop. Margin: Reg T = 50%; Long 25% maintenance trigger = Debit / 0.75; Short 30% trigger = Credit / 1.30. Short sales carry unlimited loss & dividend liability. TWR (geometric) isolates Manager skill; DWR (IRR) measures Investor cash-flow return.' },
    { id: 's65-fc-16', unitId: SERIES_65_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the IA AUM registration ladder ($110M/$100M/$90M), De Minimis rule, LATE exclusions, and Federal Covered IAR rule.', back: 'IA AUM: < $100M State; $100M-$110M Optional; >= $110M Mandatory SEC; existing SEC IA stays federal down to $90M buffer. De Minimis (IA ONLY): no in-state office + <= 5 retail clients in 12 mos. LATE + B-P-C excluded only if solely incidental w/o special fee. IARs NEVER register with SEC; Fed Covered IAR registers ONLY where they have a place of business.' },
    { id: 's65-fc-17', unitId: SERIES_65_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare BD/Agent registration (no de minimis, Snowbird), Notice Filing vs. Coordination vs. Qualification, and Exemptions.', back: 'BDs & Agents have NO de minimis exemption (Snowbird applies only to existing clients visiting <= 30 days); Agent is always an individual. Securities: Notice Filing (Fed Covered: NYSE, mutual funds, Reg D 506), Coordination (with 1933 Act), Qualification (intrastate). USA Private Placement: <= 10 retail offerees in 12 mos. Anti-fraud has ZERO exemptions.' },
    { id: 's65-fc-18', unitId: SERIES_65_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recite Form ADV Parts 1/2A/2B, Brochure Rule clocks, Qualified Client thresholds, Custody safeguards, and State Net Worth.', back: 'ADV Part 1 = census (90d annual update, 30d material); Part 2A = Brochure (48 hrs prior OR signing + 5-day free cancel; 120d annual summary); Part 2B = IAR Supplement. Performance fees require Qualified Client ($1.1M AUM or $2.2M NW excl. home). Custody = qualified custodian, quarterly stmts, surprise CPA exam, 3-bus-day check return, $35k State NW ($10k discretion).' },
    { id: 's65-fc-19', unitId: SERIES_65_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize Section 28(e) Soft Dollars, Principal vs. Agency Cross consent, Marketing Rule testimonials, and Client Borrowing.', back: 'Section 28(e) soft dollars cover disclosed research/execution ONLY—NEVER rent, hardware, furniture, or travel. Principal trades need written disclosure + consent BEFORE EACH trade; Agency Cross allows blanket consent (never recommend both sides). SEC Marketing Rule permits testimonials with mandatory compensation/conflict disclosures. Never borrow from retail clients or guarantee returns.' },
    { id: 's65-fc-20', unitId: SERIES_65_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State Administrator powers vs. court-only actions, USA Civil/Criminal penalties, 5-Year IA Recordkeeping, and Reg S-P.', back: 'Administrators CAN subpoena, issue Cease-and-Desist (15d hearing, 60d court appeal), and deny/revoke, but CANNOT issue Injunctions or Criminal sentences (courts only). Criminal: max $5,000 / 3 yrs (5-yr SOL). Civil rescission: earlier of 3 yrs sale / 2 yrs discovery (30d rescission offer). IA records: 5 yrs (2 yrs principal office); BD (USA): 3 yrs. Reg S-P requires opt-out before unaffiliated NPI sharing.' },
  ];

  const memoryAids = [
    {
      id: 's65-aid-01',
      unitId: SERIES_65_UNITS[0].id,
      title: 'D1 Memory Anchor: "Lead=Permits/Claims/S&P · Lag=Prime/Duration · Fed Buys=Big/Ease · Quick Strips Inventory · Fisher=(1+r)/(1+i)-1"',
      content: 'Leading indicators turn first (S&P 500, building permits, initial claims, M2); Lagging confirm afterward (prime rate, unemployment duration). Fed sets ONLY Discount Rate directly and eases by BUYING Treasuries via OMO; Congress runs Fiscal taxes/spending. Strong USD = cheaper imports, harder exports. Quick = (CA - Inv)/CL; FCF = CFO - CapEx; Sharpe divides by SD (total risk); Alpha compares to CAPM (Beta). S-Corp <= 100 U.S. owners & 1 class; LLC has no cap; C-Corp double-taxes.',
    },
    {
      id: 's65-aid-02',
      unitId: SERIES_65_UNITS[1].id,
      title: 'D2 Memory Anchor: "270d CP/BA · Seesaw Discount Nom<CY<YTM<YTC · TEY=Muni/(1-t) · POP=NAV/(1-SC) · Variable=Security/LIFO"',
      content: 'Commercial Paper & BAs exempt <= 270 days; Jumbo CD >= $100k; MMFs have NO FDIC. Discount bonds: Nom < CY < YTM < YTC (Premium reverses; quote YTC on callable premiums); dP% approx -ModDur * dY; TEY = Muni/(1-t); NEVER put munis in IRAs. Rights = Short/Below; Warrants = Long/Above; ADRs keep FX risk. POP = NAV/(1 - SC%); Max load 8.5%; No-Load 12b-1 <= 0.25%; REIT >= 90%. Call BE = K+P; Put BE = K-P; Non-qual Variable Annuity = LIFO ordinary income + 10% < 59.5.',
    },
    {
      id: 's65-aid-03',
      unitId: SERIES_65_UNITS[2].id,
      title: 'D3 Memory Anchor: "Conservative Risk Wins · 457=No 10% · SIMPLE=25% 2yr · Rev Trust=Probate Only · Death=Step-Up · SLoBS/BLiSS · TWR=Mgr"',
      content: 'Follow the MORE conservative of Ability vs. Willingness; use Marginal Tax Rate for decisions; IPS never lists specific tickers. CAPM = Rf + B(Rm - Rf); DCA gives Avg Cost < Avg Price (no profit guarantee). Roth = NO owner RMD; 457(b) = NO 10% early penalty; SIMPLE = 25% < 2 yrs; IRA-only = $10k home/college; 401k-only = Age 55; ERISA = private plans. 529 = 5-yr gift avg & $35k Roth; Revocable Trust = probate-free ONLY (still taxable estate); Death = Step-Up vs. Gift = Carryover. SLoBS above / BLiSS below; Long maint = DR/0.75; TWR = Manager vs. DWR = Investor.',
    },
    {
      id: 's65-aid-04',
      unitId: SERIES_65_UNITS[3].id,
      title: 'D4 Memory Anchor: "110M SEC / 90M Buffer · <=5 Retail IA Only · 48h/5d/90d/120d ADV · $1.1M/$2.2M Qual Client · C&D Yes/Injunction Court"',
      content: 'SEC IA >= $110M (optional $100M-$110M; stays SEC down to $90M buffer). De Minimis (no office + <= 5 retail) = IA ONLY (ZERO BD de minimis!). Fed Covered IAR registers ONLY at place of business (never with SEC). Securities: Notice (Fed Cov) / Coord (1933) / Qual (State); anti-fraud NEVER exempt. Form ADV: 48-hr prior OR signing + 5-day cancel; 30d material; 90d annual filing; 120d client summary. Perf fees = Qualified Client ($1.1M AUM or $2.2M NW). Sec 28(e) = Research/Exec YES, Rent/Travel NO. Principal = consent BEFORE EACH trade. Admin = C&D/Subpoena YES, Injunction/Prison COURT ONLY. IA Records = 5 yrs (2 yrs office); Civil 3/2 yr; Criminal $5k/3 yr (5-yr SOL).',
    },
  ];

  const topicDiagnosticRoutes = SERIES_65_TOPICS.map((t) => {
    const unit = SERIES_65_UNITS.find((u) => u.id === t.unitId);
    return {
      topicId: t.id,
      topicLabel: t.label,
      unitId: t.unitId,
      chapterId: `s65-ch-0${unit.number}`,
      itemIds: byTopic(t.id),
      recommendedThreshold: 0.72,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const uIdx = Math.floor(idx / 2.5);
    const ch = chapters[Math.min(uIdx, chapters.length - 1)];
    const startSec = (idx % 2) * 2;
    const secSlice = ch.sections.slice(startSec, startSec + 3);
    const topicIds = SERIES_65_TOPICS.filter((t) => t.unitId === ch.unitId).slice(startSec, startSec + 3).map((t) => t.id);
    const targetItems = items.filter((it) => topicIds.includes(it.topicId)).slice(0, 15);
    return {
      id: `s65-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${ch.title.replace(/^Chapter \d+: /, '')} — Block ${(idx % 2) + 1}`,
      unitId: ch.unitId,
      chapterId: ch.id,
      estimatedMinutes: 35,
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Complete ${secSlice.map((s) => s.heading).join(' & ')} and score >= 72% on 15 targeted NASAA Series 65 items.`,
    };
  });

  const spacedReviewPlans = SERIES_65_UNITS.map((u, idx) => ({
    id: `s65-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = SERIES_65_UNITS.map((u, idx) => ({
    id: `s65-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `s65-diag-0${idx + 1}-${['economics-quant-reporting', 'investment-vehicles', 'client-recommendations', 'laws-regulations-ethics'][idx]}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 's65-ladder-foundation',
      title: 'Ladder 1: Core Definitions, Indicators, Money Market, IPS Rules & USA Registration Thresholds (50 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 50).map((it) => it.id),
    },
    {
      id: 's65-ladder-applied',
      title: 'Ladder 2: Applied Ratios, Bond TEY/Duration, POP/Options, CAPM/Retirement & Form ADV/Custody (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 's65-ladder-mastery',
      title: 'Ladder 3: Multi-Step Fiduciary Scenarios, Tax-Adjusted Optimization, Margin/TWR & Enforcement Boundaries (45 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard' || it.difficulty === 'medium').slice(0, 45).map((it) => it.id),
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    for (const u of SERIES_65_UNITS) {
      const uItems = items.filter((it) => it.domainId === u.id);
      formItems.push(...uItems.slice(fIdx * 25, fIdx * 25 + 25));
    }
    return {
      id: `s65-form-${fIdx + 1}`,
      title: `NASAA Series 65 Timed Practice Form ${fIdx + 1} (100 Items · 140 Min)`,
      timeLimitMinutes: 140,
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

module.exports = { buildSeries65StudyLayers };
