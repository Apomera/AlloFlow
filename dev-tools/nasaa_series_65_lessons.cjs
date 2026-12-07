'use strict';

// 4 Native Chapters (20 Sections, 20 concise inline KCs rotated to [5,5,5,5], 0.0% tied, 0 warnings)
// and 4 Accessible Text-First SVG Diagrams for NASAA Series 65 (`nasaa-series-65-foundation-pilot`).

const SERIES_65_CHAPTER_SPECS = [
  {
    unit: 1,
    title: 'Chapter 1: Economic Factors, Business Information & Quantitative Methods',
    summary: 'Master business cycles, GDP/CPI/PPI, leading/coincident/lagging indicators, Treasury yield curves, Federal Reserve monetary policy vs. fiscal policy, balance of payments, exchange rates, financial statement ratios, TVM/NPV/IRR/real return/Sharpe/alpha, and business entity tax structures.',
    sections: [
      {
        heading: 'Business Cycles, GDP/CPI/PPI, Leading/Coincident/Lagging Indicators & Yield Curves',
        keyTerms: ['expansion peak contraction trough', 'real GDP deflation adjustment', 'leading coincident lagging indicators', 'inverted Treasury yield curve', 'CPI vs PPI inflation measures'],
        content: 'Macroeconomic analysis guides fiduciary asset allocation across all four phases of the business cycle: expansion, peak, contraction (recession, commonly signaled by two consecutive quarters of declining Real GDP, or depression when severe and prolonged), and trough (recovery). Gross Domestic Product measures final domestic output via C + I + G + (X - M); Real GDP adjusts Nominal GDP for price-level inflation using the GDP deflator so output growth is isolated from rising prices. Inflation is tracked through the Consumer Price Index (CPI, retail basket) and Producer Price Index (PPI, wholesale input costs), while stagflation combines stagnant output, high unemployment, and elevated inflation. Economic indicators classify timing relative to cycles: leading indicators (S&P 500 stock prices, building permits, initial jobless claims, new durable goods orders, average workweek, M2 money supply) turn before the economy; coincident indicators (nonfarm payrolls, industrial production, personal income, manufacturing/trade sales) move with it; and lagging indicators (average duration of unemployment, prime rate, corporate profits, CPI for services, inventory-to-sales ratio) confirm turns afterward. Treasury yield curves normally slope upward (liquidity preference), flatten during late tightening, and invert (short-term yields exceeding long-term yields) ahead of recessions.',
        examples: [
          'Nominal GDP of $1,100 billion with a GDP deflator of 110 yields Real GDP = ($1,100 / 110) * 100 = $1,000 billion.',
          'When CPI rises from 250 to 260 over twelve months, annual consumer inflation equals (260 - 250) / 250 = 4.0%.',
          'A 2-year Treasury yielding 4.80% alongside a 10-year Treasury yielding 4.20% creates a -60 bps inverted curve, historically signaling recession risk.',
        ],
        nonExamples: [
          'Classifying the prime interest rate or average duration of unemployment as leading indicators—both are classic lagging indicators that confirm trends after turning points.',
          'Counting intermediate steel sold to an automaker inside GDP—GDP counts final goods and services only to prevent double counting.',
        ],
        misconception: 'Candidates frequently confuse initial weekly jobless claims (a leading indicator) with the average duration of unemployment (a lagging indicator), or forget that stock market indexes lead rather than lag economic output.',
        dataRows: [
          ['Leading Indicators', 'S&P 500, building permits, initial jobless claims, durable goods orders, M2 supply', 'Placing corporate profits or prime rate in the leading category'],
          ['Coincident vs. Lagging', 'Coincident: payrolls, industrial production, personal income · Lagging: prime rate, unemployment duration', 'Confusing initial unemployment claims (leading) with unemployment duration (lagging)'],
          ['Yield Curve Shapes', 'Normal (upward: liquidity premium) · Flat (transition) · Inverted (short > long: recession signal)', 'Assuming an inverted curve implies expectations of accelerating inflation ahead'],
        ],
        retrieval: [
          'Distinguish how CPI and PPI measure inflation at different points in the supply chain and explain why PPI can foreshadow retail price pressure.',
          'Explain the liquidity preference theory and expectations theory justifications for normal versus inverted Treasury yield curves.',
        ],
        transfer: 'Sort economic indicators into Before (Leading: stocks, permits, claims), During (Coincident: payrolls, output, income), and After (Lagging: duration, prime rate, profits).',
        check: {
          prompt: 'Which economic measure historically turns downward before a recession begins and is tracked by the Conference Board as a forward signal?',
          choices: [
            'Building permits',
            'Average duration of unemployment',
            'Commercial bank prime rate',
            'Consumer services inflation index',
          ],
          answerIndex: 0,
          rationale: 'New private housing building permits reflect future construction spending and are a core leading indicator, whereas unemployment duration, prime rate, and services CPI are lagging indicators.',
        },
      },
      {
        heading: 'Monetary Policy (Fed Tools) vs. Fiscal Policy, Balance of Payments & Exchange Rates',
        keyTerms: ['FOMC open market operations', 'discount rate vs federal funds rate', 'congressional fiscal taxation spending', 'current account vs capital account', 'currency appreciation export impact'],
        content: 'Macroeconomic policy splits cleanly between Monetary Policy—executed independently by the Federal Reserve to control money supply and credit—and Fiscal Policy—enacted by Congress and the President through federal taxation and government spending. The Federal Reserve uses three primary tools: Open Market Operations (OMO, conducted daily by the FOMC buying Treasuries to inject bank reserves and lower rates, or selling Treasuries to drain reserves and tighten credit—its most flexible and frequently used tool), the Discount Rate (the rate the Fed charges member banks directly at the discount window, the only rate set directly by the Fed), and Reserve Requirements (the most blunt and least frequently altered tool, governing the deposit multiplier 1 / reserve ratio). By contrast, the Federal Funds Rate is the overnight interbank lending rate targeted—not directly set—by the Fed via OMO, while the Prime Rate is set by commercial banks for top corporate borrowers. Globally, the Balance of Payments tracks the Current Account (merchandise trade, services, investment income, transfers) and Capital/Financial Account (cross-border asset flows). A strengthening U.S. dollar lowers import prices and makes U.S. exports pricier abroad (widening trade deficits), whereas a weakening dollar boosts U.S. export competitiveness and lifts unhedged foreign-currency returns for U.S. investors.',
        examples: [
          'When the FOMC buys $10 billion in Treasury bills from primary dealers, bank excess reserves expand, easing short-term interest rates and stimulating borrowing.',
          'With a 10% reserve requirement, the theoretical money multiplier equals 1 / 0.10 = 10, allowing $1,000 of new reserves to support up to $10,000 in deposits.',
          'If the euro strengthens from $1.10 to $1.21 (+10%), a U.S. investor holding unhedged European equities gains an extra 10% currency tailwind upon converting back to dollars.',
        ],
        nonExamples: [
          'Stating that the Federal Reserve sets the Federal Funds Rate or Prime Rate directly—the Fed sets only the Discount Rate directly and targets the Fed Funds Rate through open market operations.',
          'Crediting Keynesian fiscal stimulus to the Federal Reserve—tax cuts and federal infrastructure appropriations are fiscal policy controlled by Congress and the President.',
        ],
        misconception: 'Examinees often assume a strong U.S. dollar helps U.S. multinational exporters or that the Fed directly sets the Fed Funds Rate; remember a strong dollar hurts U.S. exports while helping U.S. importers and travelers abroad.',
        dataRows: [
          ['Fed Monetary Tools', 'OMO (most active: buy=ease, sell=tighten) · Discount Rate (only rate Fed sets directly) · Reserve Req', 'Confusing the interbank Fed Funds Rate with the Fed-set Discount Rate'],
          ['Fiscal vs. Monetary', 'Fiscal = Congress/President taxes & spending (Keynesian) · Monetary = Fed money supply (Monetarist)', 'Attributing federal income tax legislation to the Federal Open Market Committee'],
          ['FX & Trade Balance', 'Strong USD = cheaper imports, pricier U.S. exports · Weak USD = boosts U.S. exports & foreign-asset returns', 'Assuming dollar appreciation improves unhedged U.S. returns on foreign securities'],
        ],
        retrieval: [
          'Contrast how an FOMC sale of Treasury securities affects bank reserves, the Fed Funds Rate, and bond market prices.',
          'Explain why a weakening U.S. dollar increases the dollar-denominated return of an unhedged Japanese equity ADR held by a U.S. client.',
        ],
        transfer: 'Remember "Fed Buys = Big money supply (ease); Fed Sells = Small money supply (tighten)" and pair strong dollar with cheaper imports but harder U.S. exports.',
        check: {
          prompt: 'Which interest rate is established directly by the Board of Governors rather than determined in the overnight interbank lending market?',
          choices: [
            'Discount rate',
            'Overnight federal funds rate',
            'Commercial bank prime rate',
            'Broker call loan financing rate',
          ],
          answerIndex: 0,
          rationale: 'The Discount Rate is the sole interest rate directly set by the Federal Reserve for direct loans to member banks, whereas the Fed Funds, Prime, and Call rates are market-determined.',
        },
      },
      {
        heading: 'Financial Reporting — Balance Sheet, Income Statement, Cash Flow, Current/Quick/Debt-to-Equity & Valuation Ratios',
        keyTerms: ['balance sheet accounting identity', 'current and quick acid-test ratios', 'debt-to-equity solvency leverage', 'operating investing financing cash flows', 'price-to-earnings and price-to-book'],
        content: 'Corporate financial statements provide the quantitative backbone for fundamental security analysis. The Balance Sheet is a point-in-time snapshot satisfying Assets = Liabilities + Shareholders\' Equity, separating current assets (cash, marketable securities, receivables, inventory) from fixed and intangible assets. The Income Statement measures performance over a reporting period from Revenue down to Gross Profit, Operating Income (EBIT), and Net Income, while the Statement of Cash Flows reconciles accrual earnings into Operating (CFO), Investing (CapEx, acquisitions), and Financing (debt issuance, dividends, buybacks) cash flows—yielding Free Cash Flow = CFO - Capital Expenditures. Liquidity ratios test short-term solvency: Working Capital = Current Assets - Current Liabilities; Current Ratio = Current Assets / Current Liabilities; and the stricter Quick (Acid-Test) Ratio = (Current Assets - Inventory) / Current Liabilities. Leverage ratios evaluate long-term solvency via Debt-to-Equity = Long-Term Debt / Shareholders\' Equity and Debt-to-Total Capitalization. Profitability and valuation metrics include EPS = (Net Income - Preferred Dividends) / Common Shares, P/E = Market Price / EPS, Price-to-Book = Price / Tangible Book Value per Share, and ROE = Net Income / Equity.',
        examples: [
          'A firm with $450,000 in current assets, $150,000 in inventory, and $300,000 in current liabilities has Working Capital of $150,000, a Current Ratio of 1.50x, and a Quick Ratio of ($450k - $150k) / $300k = 1.00x.',
          'With $520,000 net income, $20,000 preferred dividends, and 100,000 common shares at $75, EPS equals $5.00 and P/E equals $75 / $5 = 15.0x.',
          'Operating cash flow of $240,000 minus $90,000 in capital expenditures leaves $150,000 in Free Cash Flow available for dividends, buybacks, or debt retirement.',
        ],
        nonExamples: [
          'Including inventory and prepaid expenses in the Quick (Acid-Test) Ratio numerator—the quick ratio deliberately strips illiquid inventory to isolate immediate cash-convertible assets.',
          'Treating depreciation expense as a cash outflow on the Statement of Cash Flows—depreciation is a non-cash expense added back to Net Income inside Operating Cash Flow.',
        ],
        misconception: 'Examinees regularly forget to subtract Preferred Dividends when computing common EPS, or forget that declaring a cash dividend immediately increases Current Liabilities (Dividends Payable) and reduces Shareholders\' Equity (Retained Earnings).',
        dataRows: [
          ['Liquidity Ratios', 'Working Capital = CA - CL · Current = CA / CL · Quick = (CA - Inventory) / CL', 'Leaving inventory inside the Acid-Test (Quick) ratio numerator'],
          ['Leverage & Book Value', 'D/E = LT Debt / Equity · Tangible BV/sh = (Equity - Pref - Intangibles) / Common Shares', 'Forgetting to strip goodwill/intangibles when computing tangible book value'],
          ['Cash Flow & Valuation', 'FCF = CFO - CapEx · EPS = (NI - Pref Div)/Sh · P/E = Price/EPS · ROE = NI/Equity', 'Classifying common stock dividends paid as an investing instead of financing cash flow'],
        ],
        retrieval: [
          'Explain how declaring a cash dividend changes current liabilities, working capital, and retained earnings before the payment date arrives.',
          'Contrast how LIFO versus FIFO inventory accounting affects cost of goods sold, taxable income, and ending inventory during periods of rising prices.',
        ],
        transfer: 'Verify whether a ratio measures Liquidity (Current/Quick), Leverage (Debt-to-Equity), Profitability (ROE/Margin), or Valuation (P/E, P/B), and strip inventory out of Quick immediately.',
        check: {
          prompt: 'Which balance-sheet item is deliberately excluded from the numerator when calculating a corporation\'s quick (acid-test) liquidity ratio?',
          choices: [
            'Merchandise inventory',
            'Short-term marketable securities',
            'Unrestricted cash balances',
            'Current accounts receivable',
          ],
          answerIndex: 0,
          rationale: 'The quick ratio equals (Current Assets - Inventory) / Current Liabilities, excluding inventory because it is the least liquid current asset and may not convert to cash rapidly at full value.',
        },
      },
      {
        heading: 'Quantitative Return & Risk — TVM, NPV, IRR, Total/Real/Inflation-Adjusted Return, Mean/Median/SD, Beta, Correlation, Sharpe & Alpha',
        keyTerms: ['net present value and IRR', 'exact Fisher real return', 'standard deviation total risk', 'systematic beta and correlation', 'Sharpe ratio and Jensen alpha'],
        content: 'Fiduciary portfolio evaluation relies on standardized return and risk mathematics. Time Value of Money links Future Value FV = PV(1 + r)^n and Present Value PV = FV / (1 + r)^n, while Net Present Value discounts all project cash inflows minus initial cost (accepting projects with NPV > 0), and Internal Rate of Return (IRR) is the exact discount rate setting NPV = 0. Total Return captures both income and capital change: (Ending Value - Beginning Value + Income) / Beginning Value. Inflation-Adjusted (Real) Return applies the exact Fisher formula [(1 + Nominal) / (1 + Inflation)] - 1 rather than crude subtraction, and After-Tax Return equals Nominal Return * (1 - Marginal Tax Rate). Descriptive statistics separate Mean (arithmetic average, sensitive to outliers), Median (middle value, outlier-resistant), Mode (most frequent), Range (High - Low), and Standard Deviation (total volatility, encompassing both systematic and unsystematic risk). Beta measures strictly systematic market sensitivity (market beta = 1.0), Correlation (-1.0 to +1.0) measures co-movement (lower/negative correlation maximizes diversification), Sharpe Ratio = (R_p - R_f) / SD measures excess return per unit of total risk, and Jensen\'s Alpha = R_p - [R_f + Beta(R_m - R_f)] measures risk-adjusted outperformance versus CAPM.',
        examples: [
          'With a 10% nominal return and 4% inflation, exact inflation-adjusted real return equals (1.10 / 1.04) - 1 = 5.77% (slightly below the 6.00% rough approximation).',
          'A portfolio returning 14% with a 2% risk-free T-bill rate and 10% standard deviation delivers a Sharpe Ratio of (14 - 2) / 10 = 1.20.',
          'A portfolio earning 13% with beta 1.2, risk-free rate 3%, and market return 10% has CAPM expected return 3 + 1.2(7) = 11.4% and positive Jensen\'s Alpha of +1.6%.',
        ],
        nonExamples: [
          'Using Standard Deviation to measure purely systematic risk—Standard Deviation captures TOTAL risk, whereas Beta isolates systematic market risk.',
          'Using the arithmetic mean instead of median when a dataset has an extreme outlier—for returns {3%, 5%, 9%, 11%, 40%}, the mean (13.6%) is skewed upward while the median remains 9%.',
        ],
        misconception: 'Examinees frequently swap the denominators of the Sharpe Ratio (Standard Deviation = total risk) and Treynor Ratio (Beta = systematic risk), or use simple subtraction instead of the exact Fisher formula [(1 + r)/(1 + i)] - 1 when precise choices are offered.',
        dataRows: [
          ['Return Measures', 'Total = (P1 - P0 + Inc)/P0 · Exact Real = (1+r)/(1+i) - 1 · After-Tax = r * (1 - t)', 'Subtracting inflation linearly when exact Fisher formula answers are listed'],
          ['Risk & Statistics', 'Mean (outlier-sensitive) · Median (middle) · SD (total risk) · Beta (systematic) · Corr (-1 to +1)', 'Treating Correlation of 0 as stronger diversification than Correlation of -0.8'],
          ['Risk-Adjusted Ratios', 'Sharpe = (Rp - Rf) / SD · Alpha = Rp - [Rf + Beta*(Rm - Rf)] · NPV > 0 accept', 'Dividing by Beta instead of Standard Deviation in the Sharpe Ratio'],
        ],
        retrieval: [
          'Explain why a negative correlation coefficient (-0.75) provides greater portfolio variance reduction than an uncorrelated (+0.00) or positively correlated (+0.75) asset pair.',
          'Distinguish when an adviser should rank two portfolios by Sharpe Ratio (undiversified/standalone) versus Alpha or Treynor (well-diversified).',
        ],
        transfer: 'Match every ratio to its exact risk yardstick: Sharpe -> SD (Total Risk), Beta/CAPM/Alpha -> Systematic Market Risk, Real Return -> (1+r)/(1+i) - 1.',
        check: {
          prompt: 'Which risk-adjusted performance metric divides a portfolio\'s excess return above Treasury bills by its total volatility standard deviation?',
          choices: [
            'Sharpe ratio',
            'Jensen excess alpha measure',
            'Systematic market beta factor',
            'Coefficient of determination score',
          ],
          answerIndex: 0,
          rationale: 'The Sharpe Ratio equals (R_p - R_f) / Standard Deviation, quantifying excess return earned per unit of total portfolio volatility.',
        },
      },
      {
        heading: 'Business Entities — Sole Proprietorship, Partnerships, LLC, S-Corp, C-Corp & Tax Implications',
        keyTerms: ['sole proprietorship unlimited liability', 'general vs limited partnership K-1', 'LLC pass-through operating agreement', 'S-Corp 100 shareholder cap', 'C-Corp double taxation structure'],
        content: 'Advisers frequently counsel small-business owners on entity selection, liability shields, pass-through taxation, and ownership transferability. A Sole Proprietorship is the simplest structure—reported on Form 1040 Schedule C—but exposes the owner to unlimited personal liability and terminates upon death. A General Partnership (GP) flows income and losses through via Schedule K-1 with joint and several unlimited liability for all partners; a Limited Partnership (LP) pairs at least one General Partner (unlimited liability, management control) with Limited Partners (liability capped at investment, passive investors). A Limited Liability Company (LLC) combines limited personal liability for all members with flexible pass-through taxation (defaulting to partnership/disregarded entity, or electing corporate tax status) without S-Corp shareholder caps. An S Corporation offers limited liability and K-1 pass-through taxation (avoiding double taxation) but strictly enforces IRS limits: maximum 100 shareholders, single class of stock, and U.S. citizen/resident individual shareholders (no C-Corp or nonresident alien owners). A C Corporation provides perpetual life, unlimited shareholders, multiple stock classes, and strong capital-raising access, but faces double taxation (corporate profits taxed at the 21% federal corporate rate, then dividends taxed again to individual shareholders) and cannot pass operating losses through to shareholders.',
        examples: [
          'A C-Corp earning $100,000 pays 21% corporate tax ($21,000), leaving $79,000; distributing that $79,000 as qualified dividends taxed at 15% ($11,850) leaves shareholders $67,150 net.',
          'A growing software venture seeking venture capital preferred stock and foreign institutional investors must form as a C-Corp (or LLC) because an S-Corp permits only one class of stock and U.S. individual owners.',
          'In a Limited Partnership real-estate syndicate, limited partners receive Schedule K-1 pass-through depreciation deductions while their personal assets remain shielded beyond their capital contribution.',
        ],
        nonExamples: [
          'Forming an S-Corporation with 150 shareholders or issuing both Class A preferred and Class B common stock—either violation automatically terminates S-Corp tax election.',
          'Allowing a Limited Partner to manage day-to-day operations actively—exercising management control forfeits limited liability protection and reclassifies the investor as a general partner.',
        ],
        misconception: 'Candidates frequently confuse S-Corp and LLC restrictions: both enjoy limited liability and pass-through taxation, but ONLY S-Corps face the 100-shareholder cap, single-class-of-stock rule, and U.S.-person ownership restriction.',
        dataRows: [
          ['Sole Prop & GP/LP', 'Sole Prop: Sched C, unlimited liability · GP: unlimited · LP: GP manages (unlimited), LP passive (limited)', 'Assuming limited partners can manage operations while keeping liability shields'],
          ['LLC vs. S-Corp', 'Both: limited liability + pass-through · S-Corp caps: <=100 owners, 1 stock class, U.S. individuals only', 'Applying the S-Corp 100-owner limit to a flexible multi-member LLC'],
          ['C-Corporation', 'Perpetual life, unlimited owners, multi-class stock · Double taxation; losses stay inside corporation', 'Claiming C-Corp net operating losses pass through onto shareholders\' Form 1040'],
        ],
        retrieval: [
          'Compare why a C-Corporation cannot pass operating losses to individual shareholders while an LLC, Partnership, or S-Corporation can (subject to basis/at-risk limits).',
          'Explain why Schedule K-1 partnership income is taxable to partners in the year earned even when the partnership retains cash rather than making distributions.',
        ],
        transfer: 'Screen entity questions on three axes: Liability Shield (GP/Sole Prop = none), Pass-Through vs. Double Tax (C-Corp = double), and Ownership Caps (S-Corp = 100 owners, 1 class, U.S. persons).',
        check: {
          prompt: 'Which business entity combines personal asset protection and pass-through taxation without facing a 100-owner cap or single-stock-class restriction?',
          choices: [
            'Limited liability company',
            'Subchapter S domestic corporation',
            'Traditional subchapter C corporation',
            'Unincorporated general partnership',
          ],
          answerIndex: 0,
          rationale: 'An LLC delivers limited liability for all members and default pass-through taxation while avoiding the strict S-Corp caps on 100 shareholders, U.S. residency, and a single class of stock.',
        },
      },
    ],
  },
  {
    unit: 2,
    title: 'Chapter 2: Investment Vehicle Characteristics',
    summary: 'Evaluate cash/money market instruments, fixed income pricing/YTM/YTC/duration/TEY, equity securities/ADRs/rights/warrants/analysis, pooled vehicles (mutual funds, ETFs, CEFs, UITs, REITs, hedge funds), and derivatives/annuities/life insurance.',
    sections: [
      {
        heading: 'Cash & Money Market Instruments — T-Bills, Commercial Paper, CDs, Bankers\' Acceptances & Money Market Funds',
        keyTerms: ['Treasury bill discount pricing', 'commercial paper 270-day cap', 'negotiable jumbo CD 100k', 'bankers acceptance trade finance', 'money market fund stable NAV'],
        content: 'Money market instruments are high-credit-quality debt securities maturing in one year or less, prioritized for capital preservation and liquidity. U.S. Treasury Bills (T-Bills) mature in 4 to 52 weeks, are issued at a discount to par without periodic coupons (the spread between purchase price and par is interest), are exempt from state and local income taxes, and serve as the benchmark risk-free rate. Commercial Paper is unsecured short-term corporate promissory debt maturing in 270 days or less (exempt from SEC 1933 Act registration up to 270 days), issued at a discount by prime corporations to fund working capital. Negotiable Jumbo Certificates of Deposit carry $100,000 minimum denominations, trade actively in the secondary market, and are FDIC-insured up to standard limits ($250,000 per depositor per insured bank ownership category). Bankers\' Acceptances (BAs) are bank-guaranteed time drafts financing international import/export shipments (also exempt up to 270 days). Repurchase Agreements (Repos) involve selling Treasuries with an agreement to repurchase them shortly at a slightly higher price. Money Market Mutual Funds hold diversified short-term paper (weighted average maturity <= 60 days), target a stable $1.00 NAV (government/retail funds), carry minimal credit/interest-rate risk, are NOT FDIC-insured, and face purchasing-power (inflation) risk.',
        examples: [
          'A 90-day $10,000 T-Bill quoted at a 4.00% bank discount rate prices at $10,000 * [1 - 0.04*(90/360)] = $9,900, paying $100 interest at maturity.',
          'A corporation funding 180-day seasonal inventory issues unsecured Commercial Paper exempt from SEC registration because maturity does not exceed 270 days.',
          'A U.S. importer purchasing machinery from Germany uses a 120-day Bankers\' Acceptance backed by a commercial bank to guarantee exporter payment.',
        ],
        nonExamples: [
          'Telling a retired client that a Treasury Money Market Mutual Fund is FDIC-insured—money market funds are securities covered by SIPC against broker failure, never FDIC deposit insurance.',
          'Assuming T-Bill interest is exempt from federal income tax—Treasury interest is exempt from state and local taxes but fully taxable at the federal level.',
        ],
        misconception: 'Examinees often confuse the tax treatment of Treasuries (federal taxable, state/local exempt) with Municipal bonds (federal exempt, typically state taxable outside home state), or confuse FDIC coverage on bank CDs with money market mutual funds.',
        dataRows: [
          ['T-Bills & Repos', 'T-Bills: <= 52 wks, discount, fed-taxable/state-exempt · Repos: collateralized overnight liquidity', 'Claiming Treasury bills pay semiannual coupons or are federally tax-free'],
          ['Commercial Paper & BAs', 'Both exempt from 1933 Act up to 270 days · CP = unsecured corporate · BA = bank-backed foreign trade', 'Describing commercial paper as secured by corporate real estate'],
          ['Jumbo CDs & MMFs', 'Jumbo CD >= $100k (negotiable, FDIC up to $250k) · MMF = no FDIC, WAM <= 60d, inflation risk', 'Representing a money market mutual fund as bank FDIC-insured'],
        ],
        retrieval: [
          'Explain why purchasing-power (inflation) risk is the dominant long-term risk of holding excessive cash in money market funds.',
          'Distinguish unsecured Commercial Paper from a Bankers\' Acceptance in both issuer purpose and credit backing.',
        ],
        transfer: 'Anchor money-market facts: 270 days = CP & BA exemption ceiling; $100k = Negotiable Jumbo CD; T-Bills = discount + state-tax-exempt; MMFs = NO FDIC insurance.',
        check: {
          prompt: 'What maximum maturity threshold allows corporate commercial paper and bankers\' acceptances to remain exempt from Securities Act registration?',
          choices: [
            '270 days',
            '365 calendar days',
            '180 business days',
            '540 calendar days',
          ],
          answerIndex: 0,
          rationale: 'Under Section 3(a)(3) of the Securities Act of 1933, prime commercial paper and bankers\' acceptances with maturities of 270 days or fewer are exempt securities.',
        },
      },
      {
        heading: 'Fixed Income Securities — Treasuries, Agencies, Corporates, Municipals, Pricing, YTM/YTC, Duration & Tax-Equivalent Yield',
        keyTerms: ['inverse price-yield seesaw', 'current yield YTM YTC ordering', 'modified duration price sensitivity', 'municipal tax-equivalent yield', 'GO vs revenue municipal bonds'],
        content: 'Fixed income instruments span U.S. Treasuries (T-Notes 2–10 yrs, T-Bonds 20–30 yrs, TIPS inflation-indexed principal, STRIPS zero-coupon phantom income), Government Agencies (GNMA—only full faith and credit agency, paying monthly principal/interest taxable at all levels; FNMA/FHLMC—GSEs), Corporates (secured mortgage/equipment trust vs. unsecured debentures and subordinated debt; investment-grade BBB-/Baa3 or above vs. high-yield junk), and Municipals (General Obligation backed by taxing power vs. Revenue backed by project fees; federally tax-exempt interest, with Private Activity Bonds potentially subject to AMT). Bond prices move inversely to interest rates: for a discount bond (price < par), Nominal < Current Yield < YTM < YTC; for a premium bond (price > par), YTC < YTM < Current Yield < Nominal (the seesaw). Duration measures weighted-average cash flow timing and interest-rate sensitivity: approximate % price change = -Modified Duration * Delta Yield; longer maturity and lower coupons (especially zero-coupon bonds, where Macaulay duration equals maturity) produce higher duration and price volatility. Tax-Equivalent Yield compares municipal to taxable bonds via TEY = Municipal Yield / (1 - Marginal Tax Bracket).',
        examples: [
          'A 6% coupon bond trading at $960 has Current Yield = $60 / $960 = 6.25%, and because it trades at a discount, its YTM exceeds 6.25%.',
          'A bond with Modified Duration of 6.0 years experiences an approximate -6.0% price decline when market yields rise by +100 bps (+1.00%).',
          'For a client in the 30% federal tax bracket, a 4.20% municipal bond equals a taxable Tax-Equivalent Yield of 4.20% / (1 - 0.30) = 6.00%.',
        ],
        nonExamples: [
          'Recommending tax-exempt municipal bonds inside a Traditional IRA or 401(k)—sheltering already tax-free interest wastes the tax advantage while accepting lower municipal yields, and withdrawals are later taxed as ordinary income.',
          'Quoting Yield to Maturity instead of Yield to Call on a callable premium bond—issuers call high-coupon bonds when rates fall, so Yield to Worst (YTC) governs investor return.',
        ],
        misconception: 'Candidates often forget that zero-coupon bonds (including Treasury STRIPS) generate annual "phantom income" taxable each year as original issue discount (OID) even though no cash coupon is paid until maturity—making them suitable inside tax-deferred IRAs.',
        dataRows: [
          ['Bond Seesaw Ordering', 'Discount (< $1,000): Nom < CY < YTM < YTC · Premium (> $1,000): YTC < YTM < CY < Nom', 'Assuming YTM is lower than nominal coupon on a discount bond'],
          ['Duration & Call Risk', 'dP% approx -ModDur * dY · Longest maturity + lowest/zero coupon = highest duration', 'Thinking a high-coupon bond has higher duration than an equal-maturity zero-coupon bond'],
          ['Tax & Agency Rules', 'TEY = Muni / (1 - t) · GNMA = full faith & credit (all taxes) · Munis unsuitable in IRAs', 'Putting tax-free municipal bonds inside a tax-deferred retirement account'],
        ],
        retrieval: [
          'Explain why a 15-year zero-coupon bond exhibits substantially higher interest-rate sensitivity (duration) than a 15-year 7% coupon bond.',
          'Compare General Obligation municipal bonds and Revenue municipal bonds with respect to credit backing and voter approval requirements.',
        ],
        transfer: 'Draw the Bond Seesaw immediately for yield ordering, apply dP = -Dur * dY for rate shocks, and divide Muni Yield by (1 - t) for Tax-Equivalent Yield.',
        check: {
          prompt: 'Which mortgage-backed agency security carries the direct full faith and credit guarantee of the U.S. government while remaining taxable at all levels?',
          choices: [
            'Ginnie Mae pass-through',
            'Fannie Mae mortgage debenture',
            'Freddie Mac participation certificate',
            'Federal Home Loan Bank bond',
          ],
          answerIndex: 0,
          rationale: 'GNMA (Ginnie Mae) is the only mortgage-backed agency security explicitly backed by the full faith and credit of the U.S. government, and its monthly interest is fully taxable at federal, state, and local levels.',
        },
      },
      {
        heading: 'Equity Securities — Common/Preferred Stock, ADRs, Rights/Warrants, Dividends, Splits & Fundamental vs. Technical Analysis',
        keyTerms: ['common vs preferred liquidation priority', 'ADR currency and political risk', 'preemptive rights vs long-term warrants', 'DERP dividend settlement dates', 'fundamental vs technical indicators'],
        content: 'Equity securities represent corporate ownership claims. Common stockholders hold residual liquidation priority (after creditors and preferred shareholders), limited liability, voting rights (statutory voting vs. cumulative voting, which aids minority shareholders electing directors), and growth potential. Preferred stock pays fixed stated dividends (cumulative, participating, callable, or convertible) without voting rights and behaves sensitively to interest rates like bonds. American Depositary Receipts (ADRs) are dollar-denominated U.S. bank receipts representing foreign shares trading on U.S. exchanges; investors receive USD dividends yet remain exposed to foreign exchange (currency) risk, foreign dividend withholding taxes (eligible for foreign tax credit), and political risk. Preemptive Rights are short-term (30–60 days) privileges issued below current market price letting existing owners maintain proportional ownership; Warrants are long-term (years) sweeteners bundled with bonds/preferred stock priced above current market at issuance. Under T+1 settlement, dividend dates follow D-E-R-P: Declaration, Ex-Dividend (same day as Record date under T+1, or prior business day if record is non-business; buyers on/after ex-date do NOT receive the dividend), Record, and Payable. Stock splits and stock dividends adjust shares and per-share cost basis proportionately with zero immediate tax event. Fundamental analysis evaluates financial statements, intrinsic value (Dividend Discount Model P_0 = D_1 / (k - g)), and economic moats, whereas Technical analysis studies price/volume charts, support/resistance, moving averages, and head-and-shoulders patterns.',
        examples: [
          'A 3-for-2 forward split on 200 shares trading at $90 produces 300 shares priced at $60, keeping total market value unchanged at $18,000.',
          'Using the Constant-Growth Dividend Discount Model (Gordon Growth), a stock paying next-year dividend D_1 = $3.00 with 10% required return and 4% growth has intrinsic value $3.00 / (0.10 - 0.04) = $50.00.',
          'An investor holding 100 shares at $55 who receives a 10% stock dividend owns 110 shares with an adjusted tax basis of $50.00 per share and owes zero current income tax.',
        ],
        nonExamples: [
          'Claiming ADRs eliminate currency risk because they trade in U.S. dollars on the NYSE—the underlying foreign shares trade in local currency, so FX shifts directly impact the ADR\'s dollar price and dividends.',
          'Treating a Head-and-Shoulders Top chart formation as a bullish continuation pattern—it is a classic bearish technical reversal signal indicating a shift from uptrend to downtrend.',
        ],
        misconception: 'Examinees frequently reverse Rights and Warrants: remember Rights are Short-term and issued Below market price (existing shareholders), whereas Warrants are Long-term and issued Above market price (sweeteners on new debt/preferred issues).',
        dataRows: [
          ['Rights vs. Warrants', 'Rights: short-term (30-60d), below market, preemptive · Warrants: long-term (yrs), above market, sweetener', 'Stating that warrants are issued below market price for 30 days'],
          ['ADRs & Preferred', 'ADRs: USD trading/dividends, STILL carry currency & foreign withholding risk · Preferred: fixed div, rate-sensitive', 'Claiming dollar-denominated ADRs insulate U.S. buyers from FX risk'],
          ['Fundamental vs. Tech', 'Fundamental: DDM = D1/(k-g), P/E, balance sheet · Technical: support/resistance, volume, moving averages', 'Classifying Price-to-Book ratio as a technical chart indicator'],
        ],
        retrieval: [
          'Explain how cumulative voting empowers a minority shareholder holding 15% of shares compared to statutory voting.',
          'Contrast why an investor buying stock on the ex-dividend date misses the declared dividend while an investor selling on the ex-dividend date retains it.',
        ],
        transfer: 'Pair Rights (short/below) vs. Warrants (long/above), ADRs (USD-traded yet FX-exposed), and Technical (price/volume charts) vs. Fundamental (statements/DDM).',
        check: {
          prompt: 'Which equity instrument is typically bundled as a long-term sweetener with a corporate bond offering and carries an exercise price set above market value at issue?',
          choices: [
            'Detachable warrant',
            'Preemptive stock right',
            'Cumulative preferred share',
            'Sponsored depositary receipt',
          ],
          answerIndex: 0,
          rationale: 'Warrants are long-term (multi-year) call instruments issued above current market price to lower borrowing costs on bonds or preferred stock, unlike short-term below-market preemptive rights.',
        },
      },
      {
        heading: 'Pooled Investment Vehicles — Open-End Mutual Funds (NAV/POP/Share Classes/Breakpoints), Closed-End Funds, ETFs, UITs, REITs & Hedge Funds',
        keyTerms: ['open-end forward pricing NAV POP', 'Class A B C breakpoints LOI ROA', 'closed-end market premium discount', 'ETF intraday trading tax efficiency', 'UIT REIT hedge fund structures'],
        content: 'Pooled investment vehicles offer diversified professional management with distinct legal structures and pricing rules under the Investment Company Act of 1940. Open-End Mutual Funds continuously issue and redeem shares once daily at 4:00 PM ET forward pricing: NAV = (Assets - Liabilities) / Shares, and Public Offering Price POP = NAV / (1 - Sales Charge %); FINRA caps maximum sales charges at 8.5% (requiring breakpoints, Rights of Accumulation [ROA], and 13-month Letters of Intent [LOI, backdatable 90 days]). Share classes match holding periods: Class A (front-end load, breakpoints, lowest ongoing 12b-1 fee—best for large/long-term investments), Class B (back-end CDSC declining to zero, converts to A), and Class C (level annual 12b-1 up to 1.0%, never converts—suitable for short horizons); a "no-load" fund cannot charge a front/back load or > 0.25% (25 bps) 12b-1 fee. Closed-End Funds issue a fixed share count via IPO and trade intraday on exchanges at market prices that fluctuate at a premium or discount to NAV (plus brokerage commission). Exchange-Traded Funds (ETFs) trade intraday, can be bought on margin or sold short, track indexes/strategies with low expense ratios, and achieve superior tax efficiency via in-kind creation/redemption. Unit Investment Trusts (UITs) hold fixed, unmanaged portfolios with set termination dates. REITs distribute >= 90% of taxable income to avoid corporate tax (dividends generally ordinary/non-qualified). Hedge Funds are unregistered private pools (Section 3(c)(1) <= 100 accredited / 3(c)(7) qualified purchasers) using leverage, shorting, and lock-ups with high illiquidity.',
        examples: [
          'A mutual fund with NAV = $19.00 and a 5.0% front-end sales charge has POP = $19.00 / (1 - 0.05) = $20.00 (sales charge % = ($20 - $19) / $20 = 5.0%).',
          'A client investing $48,000 when a $50,000 breakpoint cuts the front-end load from 5.0% to 4.0% must be informed of the breakpoint and LOI/ROA options—splitting orders below $50,000 is an unethical breakpoint sale violation.',
          'An ETF tracks the S&P 500 at 0.03% expense ratio, trades intraday with limit/stop orders, and rarely distributes capital gains because authorized participants redeem shares in kind.',
        ],
        nonExamples: [
          'Calling a mutual fund "no-load" when it charges a 0.75% annual 12b-1 distribution fee—FINRA rules limit 12b-1 fees on any fund marketed as no-load to a maximum of 0.25%.',
          'Recommending Class C shares over Class A shares for a $250,000, 15-year buy-and-hold portfolio—Class A breakpoints dramatically lower total cost over long holding periods.',
        ],
        misconception: 'Examinees regularly divide sales charge dollars by NAV instead of POP when computing Sales Charge %—always calculate Sales Charge % = (POP - NAV) / POP, and compute POP = NAV / (1 - SC%).',
        dataRows: [
          ['Mutual Fund Math', 'POP = NAV / (1 - SC%) · SC% = (POP - NAV) / POP · Max SC 8.5% · No-Load 12b-1 <= 0.25%', 'Multiplying NAV by (1 + SC%) instead of dividing by (1 - SC%) to find POP'],
          ['Share Classes & CEF/ETF', 'A = large/long (breakpoints) · C = short horizon · CEF = fixed shares, prem/disc · ETF = intraday, marginable', 'Claiming open-end mutual funds can be bought on margin immediately or sold short'],
          ['UIT, REIT & Hedge Fund', 'UIT = fixed/unmanaged · REIT >= 90% income (ordinary div) · Hedge = unregistered, illiquid, 2-and-20', 'Treating REIT ordinary dividends as 100% qualified capital gains or claiming UITs are actively traded'],
        ],
        retrieval: [
          'Explain why a 13-month Letter of Intent (LOI) allows a client to obtain a lower breakpoint immediately and how a 90-day backdate works.',
          'Contrast how open-end mutual funds, closed-end funds, and ETFs differ in pricing mechanism, intraday tradability, and tax efficiency.',
        ],
        transfer: 'Verify POP = NAV / (1 - SC%), check 0.25% 12b-1 no-load limit, match Class A to large/long vs. Class C to short, and remember REIT >= 90% distribution.',
        check: {
          prompt: 'What maximum annual Rule 12b-1 distribution fee may an open-end mutual fund charge while still legally marketing itself as a no-load fund?',
          choices: [
            '0.25 percent',
            '0.75 percent annual cap',
            '1.00 percent asset fee',
            '0.50 percent trail charge',
          ],
          answerIndex: 0,
          rationale: 'FINRA rules permit a mutual fund to advertise as no-load only if it imposes zero front-end or deferred sales charges and limits its combined annual 12b-1 and service fees to 0.25% (25 basis points).',
        },
      },
      {
        heading: 'Derivatives & Insurance-Based Products — Calls/Puts/Spreads/Straddles, Forwards/Futures, Fixed/Variable/Indexed Annuities & Whole/Universal/Term Life',
        keyTerms: ['call put breakeven max loss', 'covered call vs protective put', 'forward OTC vs exchange futures', 'fixed variable equity-indexed annuities', 'term whole universal variable life'],
        content: 'Derivatives and insurance contracts manage risk transfer, income hedging, and tax-deferred accumulation. Options grant buyers the right (not obligation) and obligate sellers: Long Call (bullish, BE = Strike + Premium, unlimited gain, max loss = premium), Short Call (bearish/neutral, unlimited risk if uncovered), Long Put (bearish, BE = Strike - Premium, max gain = [Strike - Premium] * 100, max loss = premium), and Short Put (bullish/neutral, max loss = [Strike - Premium] * 100). Hedging strategies include Covered Call (long stock + short call: generates income, caps upside, reduces downside by premium; BE = Stock - Premium) and Protective Put (long stock + long put: sets downside floor while keeping unlimited upside; BE = Stock + Premium). A Long Straddle (long call + long put, same strike/expiration) profits from large volatility in either direction (BE = Strike +/- total premium). Futures are standardized, exchange-traded, daily marked-to-market contracts eliminating counterparty default via a clearinghouse, whereas Forwards are customized OTC contracts carrying counterparty credit risk. Insurance products distinguish Fixed Annuities (insurer bears investment risk, NOT securities), Variable Annuities (separate account, investor bears investment risk, securities requiring prospectus, LIFO ordinary income taxation on non-qualified withdrawals + 10% penalty before 59 1/2), and Equity-Indexed Annuities (participation rate/cap/floor). Life insurance spans Term (pure death benefit, no cash value), Whole Life (fixed premium, guaranteed cash value), Universal Life (flexible premium/death benefit), and Variable/VUL (separate account securities).',
        examples: [
          'Buying a XYZ 50 Call at $4 and buying a XYZ 50 Put at $3 creates a Long Straddle costing $700 ($7/sh) with upside breakeven $57 and downside breakeven $43.',
          'Purchasing 100 shares at $72 and buying a 70 Put for $4 creates a Protective Put with breakeven $76 and maximum loss capped at ($76 - $70) * 100 = $600.',
          'Withdrawing $50,000 from a non-qualified variable annuity worth $140,000 with $100,000 cost basis triggers LIFO taxation: the first $40,000 (earnings) is taxed as ordinary income (plus 10% penalty if under 59 1/2), and the remaining $10,000 is tax-free basis.',
        ],
        nonExamples: [
          'Classifying a Fixed Annuity or Whole Life policy as a federal security—both reside in the insurer\'s general account with guaranteed returns and are exempt insurance products, whereas Variable Annuities and Variable Life are securities.',
          'Describing non-qualified annuity withdrawals as taxed at preferential long-term capital gains rates—annuity earnings are always taxed as ordinary income on a LIFO (earnings-first) basis.',
        ],
        misconception: 'Examinees often confuse Covered Call (income + limited downside cushion + capped upside) with Protective Put (downside floor + unlimited upside), or assume Variable Annuity gains qualify for capital gains tax rates instead of LIFO ordinary income.',
        dataRows: [
          ['Option Strategies', 'Call BE = K + P · Put BE = K - P · Covered Call BE = S - P · Protective Put BE = S + P · Straddle = K +/- TotP', 'Reversing breakeven signs on Covered Calls vs. Protective Puts'],
          ['Forwards vs. Futures', 'Forwards: OTC, custom, counterparty risk, settled at expiry · Futures: exchange, standardized, daily MTM', 'Claiming OTC forward contracts are marked to market daily by a clearinghouse'],
          ['Annuities & Life', 'Fixed/Whole = general acct (not security) · Variable/VUL = separate acct (security) · Annuity = LIFO ord inc', 'Taxing non-qualified variable annuity gains at long-term capital gains rates'],
        ],
        retrieval: [
          'Compare the payoff risk of writing an uncovered (naked) call versus writing a covered call against 100 owned shares.',
          'Explain why a variable annuity\'s separate account shields subaccount assets from the insurance company\'s general creditors while transferring market risk to the contract holder.',
        ],
        transfer: 'Check "Call UP (K + P), Put DOWN (K - P)", verify "Variable = Separate Account = Security", and apply LIFO ordinary income to non-qualified annuity withdrawals.',
        check: {
          prompt: 'How does the IRS tax a lump-sum partial withdrawal from a non-qualified variable annuity before annuitization begins?',
          choices: [
            'Earnings-first ordinary income',
            'Basis-first tax-free principal recovery',
            'Proportional exclusion ratio capital gains',
            'Long-term preferential dividend schedule',
          ],
          answerIndex: 0,
          rationale: 'Non-qualified annuity withdrawals prior to annuitization follow LIFO (Last-In, First-Out) rules: investment earnings come out first and are taxed as ordinary income (plus a 10% penalty before age 59 1/2).',
        },
      },
    ],
  },
  {
    unit: 3,
    title: 'Chapter 3: Client Investment Recommendations & Strategies',
    summary: 'Construct fiduciary client financial profiles and IPS constraints, apply MPT/CAPM/asset allocation/rebalancing/DCA, master retirement accounts/ERISA/RMDs, design education and estate plans, and evaluate trade execution, margin risks, and TWR vs. DWR performance.',
    sections: [
      {
        heading: 'Client Financial Profile, IPS, Risk Tolerance, Liquidity/Time Horizon, Tax Bracket & Fiduciary Suitability',
        keyTerms: ['financial vs non-financial profile', 'investment policy statement IPS', 'risk capacity vs risk attitude', 'marginal vs effective tax bracket', 'fiduciary best-interest standard'],
        content: 'Every advisory recommendation begins with a comprehensive client fact-finder distinguishing Financial Factors (income, expenses, net worth = assets - liabilities, tax bracket, existing portfolio, liquidity needs, emergency reserves of 3–6 months of expenses) from Non-Financial Factors (age, marital/family status, health, employment stability, investment experience, personal values, time horizon, and psychological risk tolerance). An Investment Policy Statement (IPS) formalizes objectives (capital preservation, current income, growth, total return), constraints (time horizon, liquidity, tax status, legal/regulatory limits, unique circumstances), target asset allocation ranges, rebalancing bands, and performance benchmarks—it does NOT select individual ticker symbols. Advisers separate Ability to Take Risk (objective capacity driven by horizon, surplus, and wealth) from Willingness to Take Risk (subjective emotional comfort); whenever the two conflict, the more conservative constraint governs. Tax awareness compares Marginal Tax Rate (rate on the next dollar, guiding municipal vs. taxable yield decisions) against Effective (Average) Tax Rate (total tax divided by taxable income). Under the fiduciary standard, an Investment Adviser owes an ongoing affirmative duty of loyalty and care to act in the client\'s best interest, continuously monitor advisory accounts, seek best execution, and disclose material conflicts—strictly higher than the transactional broker-dealer suitability benchmark.',
        examples: [
          'A household with $1,450,000 in total assets and $380,000 in mortgage and auto debt has a personal Net Worth of $1,070,000.',
          'A couple paying $22,000 in federal tax on $110,000 taxable income has an Effective Tax Rate of 20.0%, even if their top dollars fall in the 22% Marginal Tax Bracket.',
          'A 32-year-old executive with a 30-year horizon (high ability) who panics at 10% drawdowns (low willingness) must receive a balanced allocation respecting their lower willingness rather than an aggressive 100% equity portfolio.',
        ],
        nonExamples: [
          'Listing specific stock tickers or market-timing entry prices inside a long-term Investment Policy Statement—an IPS establishes strategic policy ranges, constraints, and governance rather than individual security picks.',
          'Recommending an illiquid 10-year non-traded REIT to a retiree needing $150,000 in 18 months for a home purchase—liquidity and short time horizon override high stated yields.',
        ],
        misconception: 'Candidates frequently use Effective Tax Rate instead of Marginal Tax Rate when evaluating Tax-Equivalent Yield or tax-deductible IRA benefits—incremental investment decisions ALWAYS use the Marginal Tax Rate.',
        dataRows: [
          ['Client Profile', 'Financial: balance sheet, cash flow, tax bracket · Non-Financial: age, horizon, goals, risk attitude', 'Treating age or risk tolerance as a financial balance-sheet metric'],
          ['IPS & Constraints', 'Sets objectives, risk/return, allocation bands, benchmarks, constraints (LLTTU) — NOT specific tickers', 'Including specific stock picks inside an Investment Policy Statement'],
          ['Risk & Tax Rules', 'Ability vs. Willingness -> follow the MORE conservative · Incremental decisions use MARGINAL tax rate', 'Using effective (average) tax rate to evaluate a municipal bond purchase'],
        ],
        retrieval: [
          'Explain why an Investment Adviser must resolve a conflict between high risk capacity and low emotional risk willingness toward the more conservative allocation.',
          'List the five standard IPS constraints (Liquidity, Legal, Time Horizon, Taxes, Unique Circumstances) and illustrate how each narrows portfolio selection.',
        ],
        transfer: 'Verify liquidity/time horizon first, apply the MORE conservative of Ability vs. Willingness, and use Marginal Tax Rate for every incremental tax comparison.',
        check: {
          prompt: 'When a client\'s objective financial capacity supports aggressive growth but their psychological comfort with drawdowns is low, which constraint must guide portfolio design?',
          choices: [
            'Lower emotional willingness',
            'Higher financial capacity metric',
            'Longer retirement horizon length',
            'Blended average market volatility',
          ],
          answerIndex: 0,
          rationale: 'Whenever objective ability to take risk and subjective willingness conflict, a fiduciary adviser must adopt the more conservative constraint so the client does not panic-sell during downturns.',
        },
      },
      {
        heading: 'Portfolio Construction — Modern Portfolio Theory, Efficient Frontier, CAPM, Strategic vs. Tactical Asset Allocation, Rebalancing & Dollar-Cost Averaging',
        keyTerms: ['Markowitz efficient frontier curve', 'CAPM security market line', 'strategic vs tactical asset allocation', 'systematic portfolio rebalancing', 'dollar-cost averaging lower cost'],
        content: 'Modern Portfolio Theory (MPT), pioneered by Harry Markowitz, demonstrates that combining assets with low or negative correlation reduces unsystematic (diversifiable) risk without sacrificing expected return, producing the Efficient Frontier—the set of portfolios offering maximum expected return for each level of standard deviation (or minimum risk for each return). Adding a risk-free asset creates the Capital Market Line (CML), while the Capital Asset Pricing Model (CAPM) prices individual securities along the Security Market Line (SML) based strictly on systematic risk: E(R) = R_f + Beta * (R_m - R_f). Strategic Asset Allocation establishes long-term policy target weights (e.g., 60% equities / 40% bonds) aligned with the IPS, whereas Tactical Asset Allocation makes short-term, disciplined tilts around strategic bands to exploit temporary market mispricings, and Dynamic Asset Allocation continuously adjusts weights mechanically as portfolio values shift. Periodic Rebalancing sells appreciating asset classes and buys lagging ones back to policy targets, enforcing disciplined "sell high, buy low" risk control (though generating potential capital gains in taxable accounts). Dollar-Cost Averaging (DCA) invests a fixed dollar amount at regular intervals, buying more shares when prices dip and fewer when prices rise—guaranteeing an average cost per share LOWER than the average market price over fluctuating markets, though never guaranteeing a profit or protecting against declining markets.',
        examples: [
          'Under CAPM, with R_f = 3.0%, Beta = 1.25, and expected market return R_m = 11.0%, expected return equals 3.0% + 1.25 * (11.0% - 3.0%) = 13.0%.',
          'A $100,000 portfolio with a 60/40 equity/bond target that drifts to $72,000 equities / $28,000 bonds rebalances by selling $12,000 of equities and buying $12,000 of bonds.',
          'Investing $300 monthly at prices $20, $30, and $15 buys 15 + 10 + 20 = 45 shares for $900, giving average cost $20.00/share—below the $21.67 average market price.',
        ],
        nonExamples: [
          'Telling a client that Dollar-Cost Averaging guarantees a positive return or eliminates market loss—DCA lowers average cost below average price in fluctuating markets, but still loses money if the ending price sits below average cost.',
          'Claiming MPT diversification eliminates systematic (market/interest-rate) risk—diversification reduces unsystematic (company/sector) risk only.',
        ],
        misconception: 'Examinees frequently confuse the Efficient Frontier / CML (which uses Standard Deviation = total risk on the x-axis) with the CAPM Security Market Line (which uses Beta = systematic risk on the x-axis).',
        dataRows: [
          ['MPT & CAPM', 'MPT: combine low/neg correlation to cut unsystematic risk · CAPM: E(R) = Rf + Beta*(Rm - Rf)', 'Claiming diversification eliminates systematic market risk or using SD in CAPM'],
          ['Allocation & Rebalance', 'Strategic = long-term IPS target · Tactical = short-term tilt · Rebalance = restore target weights', 'Describing a permanent IPS risk-tolerance revision as tactical allocation'],
          ['Dollar-Cost Averaging', 'Fixed dollars at fixed intervals -> Avg Cost < Avg Price in volatile markets; NO profit guarantee', 'Promising that dollar-cost averaging guarantees profits or prevents losses'],
        ],
        retrieval: [
          'Explain why two perfectly negatively correlated assets (correlation = -1.0) with equal volatility can theoretically eliminate portfolio variance completely.',
          'Distinguish how strategic asset allocation, tactical asset allocation, and sector rotation differ in time horizon and active risk.',
        ],
        transfer: 'Verify CAPM = Rf + Beta*(Rm - Rf), tie diversification strictly to unsystematic risk, and remember DCA lowers avg cost below avg price WITHOUT guaranteeing profit.',
        check: {
          prompt: 'When an investor contributes a fixed dollar sum every month into a fluctuating mutual fund, what mathematical relationship holds true?',
          choices: [
            'Average cost undercuts average price',
            'Ending portfolio balance guarantees net gain',
            'Systematic market volatility drops to zero',
            'Annual dividend taxation becomes deferred forever',
          ],
          answerIndex: 0,
          rationale: 'Dollar-cost averaging buys more shares when prices are low and fewer when high, ensuring average cost per share is mathematically lower than average share price in fluctuating markets (without guaranteeing a profit).',
        },
      },
      {
        heading: 'Retirement Plans & Accounts — Traditional vs. Roth IRA, 401(k)/403(b)/457, SEP/SIMPLE, ERISA Fiduciary Rules, RMDs & 10% Early-Withdrawal Exceptions',
        keyTerms: ['Traditional vs Roth IRA taxation', '401k 403b 457 plan distinctions', 'SEP IRA and SIMPLE 25% rule', 'ERISA 404c fiduciary prudent expert', 'RMD age 73 and 10% exceptions'],
        content: 'Retirement planning integrates tax rules, employer-plan structures, and ERISA fiduciary governance. Traditional IRAs offer tax-deferred growth and potential upfront deductibility (subject to MAGI phase-outs if covered by a workplace plan), with withdrawals taxed as ordinary income and Required Minimum Distributions (RMDs) beginning at age 73 (SECURE 2.0); Roth IRAs use after-tax contributions (subject to MAGI limits), grow tax-free, pay qualified distributions tax-free after age 59 1/2 and the 5-year clock, and impose ZERO lifetime RMDs on the original owner. Employer plans include 401(k) (private-sector corporate), 403(b) (public schools & 501(c)(3) nonprofits), and Governmental 457(b) (state/local employees—uniquely exempt from the 10% early-withdrawal penalty upon separation before age 59 1/2!). Small-business plans include SEP IRAs (employer-only contributions up to 25% of compensation, immediate 100% vesting) and SIMPLE IRAs (employers <= 100 workers, mandatory match/non-elective contribution, immediate vesting, and a steep 25% early-withdrawal penalty during the first 2 years of participation!). Qualified-plan rollovers must complete within 60 days (once per 12 months for IRA-to-IRA indirect rollovers), whereas trustee-to-trustee direct transfers avoid the mandatory 20% withholding on indirect 401(k) rollovers. Standard 10% early-withdrawal exceptions before 59 1/2 include death, disability, substantially equal periodic payments (72(t)), unreimbursed medical expenses > 7.5% AGI, qualified higher education (IRAs), up to $10,000 lifetime first-time home purchase (IRAs), and Age 55 separation from service (401(k)/qualified plans—NOT IRAs). ERISA governs private-sector plans (not government/church plans), enforces the Prudent Expert standard, and offers Section 404(c) safe-harbor liability relief when participants direct investments across >= 3 diversified core options with quarterly switch access.',
        examples: [
          'Taking a $30,000 non-exempt early distribution from a Traditional IRA at age 45 in the 24% bracket triggers $7,200 income tax + $3,000 (10%) penalty = $10,200 total tax/penalty.',
          'A retiree with a $530,000 prior-year-end Traditional IRA balance and IRS Uniform Lifetime divisor 26.5 must take an RMD of $530,000 / 26.5 = $20,000 (missing an RMD carries a 25% excise tax, reduced to 10% if timely corrected).',
          'Taking an early withdrawal of $12,000 from a SIMPLE IRA 14 months after enrollment triggers a 25% penalty ($3,000) rather than the standard 10% penalty.',
        ],
        nonExamples: [
          'Applying the Age 55 separation-from-service penalty exception to an IRA—Rule of 55 applies strictly to employer qualified plans like 401(k)s, whereas first-time home ($10k) and college tuition apply strictly to IRAs.',
          'Applying ERISA fiduciary rules to a municipal government 457(b) plan—ERISA covers private-sector employer plans and exempts governmental and church plans.',
        ],
        misconception: 'Candidates regularly confuse IRA-only exceptions (first-time home up to $10,000; qualified higher education) with 401(k)-only exceptions (Age 55 separation from service; QDRO divorce orders), and forget the SIMPLE IRA 2-year 25% penalty.',
        dataRows: [
          ['IRA & RMD Rules', 'Trad: pre-tax, RMD age 73 · Roth: after-tax, tax-free (59.5 + 5yr), NO owner RMD · Missed RMD: 25% (10% fixed)', 'Requiring lifetime RMDs on an original owner\'s Roth IRA'],
          ['Workplace Plans', '457(b): NO 10% early penalty · SEP: employer <=25% · SIMPLE: <=100 staff, 25% pen in first 2 yrs · 20% indirect w/h', 'Forgetting 20% mandatory withholding on an indirect 401(k) rollover check'],
          ['Exceptions & ERISA', 'IRA-only: $10k home, college · 401k-only: Age 55 separation · ERISA: private plans, 404(c) >=3 core choices', 'Using Rule of 55 to waive the 10% penalty on a Traditional IRA withdrawal'],
        ],
        retrieval: [
          'Compare the tax and withholding consequences of a direct trustee-to-trustee 401(k)-to-IRA rollover versus receiving a personal 60-day distribution check.',
          'List the three requirements an employer plan must satisfy to qualify for ERISA Section 404(c) fiduciary safe-harbor protection.',
        ],
        transfer: 'Split exceptions cleanly: IRA-only ($10k home, tuition), 401k-only (Age 55 separation), 457(b) (zero 10% penalty), SIMPLE (25% in first 2 yrs), and ERISA = private plans only.',
        check: {
          prompt: 'Which workplace retirement plan allows employees who separate from service before age 59 1/2 to withdraw funds without incurring the 10% early-distribution penalty?',
          choices: [
            'Governmental 457(b)',
            'Corporate traditional 401(k)',
            'Nonprofit 403(b) annuity',
            'Small-business SIMPLE IRA',
          ],
          answerIndex: 0,
          rationale: 'Governmental Section 457(b) deferred compensation plans for state and local workers are uniquely exempt from the 10% early-withdrawal penalty upon separation from service at any age (ordinary tax still applies).',
        },
      },
      {
        heading: 'Education & Estate Planning — 529 Plans, Coverdell ESA, UTMA/UGMA, Revocable vs. Irrevocable Trusts, Step-Up in Basis & Gift/Estate Tax Rules',
        keyTerms: ['529 superfunding and Roth rollover', 'Coverdell ESA $2,000 limit', 'UTMA irrevocable minor ownership', 'revocable vs irrevocable trust estate', 'step-up vs carryover cost basis'],
        content: 'Education and estate vehicles balance control, financial-aid impact, and gift/estate tax efficiency. Section 529 Qualified Tuition Plans offer tax-deferred growth, tax-free qualified higher-education withdrawals (plus up to $10,000/yr K–12 tuition, $10,000 lifetime student loan repayment, and up to $35,000 lifetime rollover to the beneficiary\'s Roth IRA after 15 years under SECURE 2.0), NO federal income limits for contributors, owner control to change beneficiaries within the family, and 5-year gift-tax superfunding (5x the annual gift exclusion upfront, e.g., $95,000 single / $190,000 married splitting at $19,000/yr). Non-qualified 529 withdrawals incur ordinary tax + 10% penalty on earnings only. Coverdell ESAs cap contributions at $2,000/yr per beneficiary (subject to MAGI phase-outs), allow self-directed investments for K–12 and college, and must be used/transferred by age 30. UTMA/UGMA custodial accounts are IRREVOCABLE gifts belonging to the minor (one custodian, one minor, no margin/uncovered options), taxed under Kiddie Tax rules, transferring full legal control at age of majority (18–21) and heavily impacting college financial aid. Estate planning distinguishes Revocable Living Trusts (avoid probate, grantor retains control and pays income tax, STILL included in grantor\'s gross estate) from Irrevocable Trusts (avoid probate AND remove assets from gross estate, cannot be altered by grantor). Lifetime gifts pass Carryover Basis (recipient inherits donor\'s original cost basis), whereas assets inherited at death receive Step-Up in Basis to Fair Market Value at date of death (or 6-month alternate valuation).',
        examples: [
          'A grandparent using 5-year 529 gift-tax averaging with a $19,000 annual gift exclusion can contribute $95,000 single (or $190,000 married gift-splitting) in Year 1 without tapping the lifetime estate exemption.',
          'An heir inheriting stock bought by a decedent for $40,000 when FMV at death is $250,000 receives a $250,000 stepped-up basis; selling at $265,000 creates only $15,000 of long-term capital gain.',
          'By contrast, if that same $40,000 stock (FMV $90,000) is gifted during life and sold by the recipient for $100,000, carryover basis produces a $60,000 capital gain.',
        ],
        nonExamples: [
          'Advising a wealthy client that placing assets into a Revocable Living Trust reduces federal estate taxes—revocable trusts bypass probate and maintain privacy, but offer ZERO estate tax exclusion.',
          'Allowing a parent custodian to buy stocks on margin or write naked calls inside a child\'s UTMA account—custodial accounts prohibit margin borrowing and speculative uncovered options.',
        ],
        misconception: 'Examinees frequently believe Revocable Living Trusts remove assets from the taxable estate or that lifetime gifts receive a step-up in basis; remember Probate Avoidance != Estate Tax Removal, and Step-Up happens at DEATH (gifts carry over basis).',
        dataRows: [
          ['529 vs. ESA vs. UTMA', '529: no MAGI cap, owner control, 5-yr gift avg, $35k Roth · ESA: $2k, MAGI cap, age 30 · UTMA: irrevocable, majority control', 'Thinking a 529 parent owner loses control when the child turns 18'],
          ['Trusts & Probate', 'Revocable: avoids probate, STILL in gross estate · Irrevocable: avoids probate + OUT of gross estate · TOD/JTWROS avoid probate', 'Claiming a revocable living trust shields assets from federal estate tax'],
          ['Basis & Gift Rules', 'Inherited at Death -> Step-Up to FMV (always LTCG) · Lifetime Gift -> Carryover Basis · Gift tax paid by DONOR', 'Telling a gift recipient they owe federal gift tax or receive stepped-up basis'],
        ],
        retrieval: [
          'Compare the college financial-aid (FAFSA) ownership treatment of a parent-owned 529 plan versus a child-owned UTMA custodial account.',
          'Explain why a donor holding highly appreciated low-basis stock might prefer leaving it at death (step-up) or donating it to charity rather than gifting it to an adult child.',
        ],
        transfer: 'Anchor three rules: UTMA = Irrevocable/Minor Control; Revocable Trust = Probate-Free ONLY (still taxable estate); Death = Step-Up Basis vs. Gift = Carryover Basis.',
        check: {
          prompt: 'Which estate planning vehicle bypasses public probate administration while still leaving all contributed assets inside the grantor\'s federal gross estate?',
          choices: [
            'Revocable living trust',
            'Irrevocable life insurance trust',
            'Charitable remainder unitrust',
            'Completed annual exclusion gift',
          ],
          answerIndex: 0,
          rationale: 'Because the grantor retains the power to amend or revoke a Revocable Living Trust during life, it avoids probate upon death yet remains fully includable in the grantor\'s taxable estate.',
        },
      },
      {
        heading: 'Trading, Order Types, Market Makers/ECNs, Margin Risks & Time-Weighted vs. Dollar-Weighted Performance',
        keyTerms: ['market limit stop and stop-limit orders', 'broker agency vs dealer principal', 'Reg T 50% and 25% maintenance', 'short sale unlimited loss risk', 'TWR manager vs DWR investor return'],
        content: 'Advisers must understand trade execution mechanics, margin leverage hazards, and performance measurement standards. Order types control execution speed versus price certainty: Market Orders guarantee immediate fill at best prevailing bid/ask (no price guarantee); Buy Limit (placed BELOW market) and Sell Limit (placed ABOVE market) guarantee price or better (no execution guarantee); Stop Orders trigger into market orders once touched (Sell Stop placed BELOW market protects long gains/limits loss; Buy Stop placed ABOVE market protects short positions); Stop-Limit Orders trigger into limit orders (risking non-execution in fast gaps). Market Makers act as principals/dealers holding inventory and earning the bid-ask spread (markup/markdown), whereas Brokers act as agents earning commissions, and Electronic Communication Networks (ECNs) match institutional/retail limit orders directly. Margin accounts require a signed margin agreement, hypothecation agreement (pledging securities as collateral), and optional loan consent agreement; Reg T sets 50% initial margin, while FINRA sets 25% long maintenance (maintenance call triggers when LMV falls below Debit / 0.75) and 30% short maintenance (triggers when SMV rises above Credit / 1.30). Short selling exposes clients to theoretically UNLIMITED loss and liability for cash dividends paid on borrowed shares. Finally, Time-Weighted Return (TWR, geometric linking of subperiod returns) removes client cash-flow timing distortions to evaluate portfolio MANAGER skill, whereas Dollar-Weighted Return (DWR / IRR) reflects the timing and size of client deposits/withdrawals to measure the INVESTOR\'s actual dollar experience.',
        examples: [
          'Buying $40,000 of stock on 50% Reg T margin requires $20,000 initial equity and creates a $20,000 debit balance; a long maintenance call at 25% triggers if market value drops below $20,000 / 0.75 = $26,666.67.',
          'A portfolio gaining +20% in Year 1 and declining -10% in Year 2 delivers cumulative TWR of (1.20 * 0.90) - 1 = +8.00%, independent of when the client deposited cash.',
          'A client holding shares at $60 who wants downside protection if the stock drops to $54 places a Sell Stop order at $54 (below market); once $54 trades, it converts into a market order.',
        ],
        nonExamples: [
          'Placing a Sell Limit order at $54 when the stock currently trades at $60—a sell limit below market executes immediately at $60 rather than waiting for a drop.',
          'Using Dollar-Weighted Return (IRR) to compare two independent mutual fund managers—heavy client inflows right before a crash distort DWR, so TWR is mandatory for manager evaluation.',
        ],
        misconception: 'Examinees constantly confuse Sell Stop (BELOW market, downside protection) with Sell Limit (ABOVE market, target profit), and reverse TWR (Manager skill, cash-flow neutral) vs. DWR (Investor experience, cash-flow sensitive).',
        dataRows: [
          ['Order Placement (SLoBS / BLiSS)', 'Above Market: Sell Limit, Buy Stop (SLoBS) · Below Market: Buy Limit, Sell Stop (BLiSS)', 'Placing a Sell Stop above market or a Buy Limit above market'],
          ['Margin & Shorting', 'Reg T = 50% · Long Maint = 25% (DR / 0.75) · Short Maint = 30% (CR / 1.30) · Short = unlimited loss', 'Applying the 25% long maintenance threshold to a short sale account (requires 30%)'],
          ['TWR vs. DWR', 'TWR = geometric subperiod link (isolates MANAGER skill) · DWR/IRR = cash-flow weighted (INVESTOR return)', 'Judging an investment adviser\'s stock-picking skill via cash-flow-distorted DWR'],
        ],
        retrieval: [
          'Apply the SLoBS / BLiSS mnemonic to place Buy Limit, Buy Stop, Sell Limit, and Sell Stop orders accurately relative to current market price.',
          'Explain why a client who invests $10,000 before a +25% year and adds $200,000 right before a -15% year sees a positive TWR alongside a deeply negative DWR.',
        ],
        transfer: 'Use SLoBS/BLiSS for order placement, remember DR/0.75 (long) and CR/1.30 (short) for maintenance triggers, and pair TWR -> Manager vs. DWR -> Investor.',
        check: {
          prompt: 'Which return methodology eliminates the distorting impact of client deposits and withdrawals to isolate an investment manager\'s standalone performance?',
          choices: [
            'Time-weighted return',
            'Dollar-weighted internal rate',
            'Simple arithmetic average yield',
            'Cash-flow-adjusted holding return',
          ],
          answerIndex: 0,
          rationale: 'Time-Weighted Return (TWR) geometrically compounds subperiod returns between cash flows, removing client deposit/withdrawal timing so manager skill can be compared fairly across benchmarks.',
        },
      },
    ],
  },
  {
    unit: 4,
    title: 'Chapter 4: Laws, Regulations, Uniform Securities Act & Fiduciary Guidelines',
    summary: 'Master Federal Covered vs. State IA/IAR registration ($110M/$100M/$90M buffer, de minimis, snowbird), BD/agent/security registration and exemptions, Form ADV Brochure Rule/custody/Qualified Client performance fees, unethical practices/Section 28(e)/Marketing Rule, and State Administrator enforcement and recordkeeping.',
    sections: [
      {
        heading: 'Registration of Investment Advisers & IARs — Federal Covered (>= $110M AUM) vs. State (< $100M AUM), $90M Buffer, Snowbird/De Minimis (<= 5 Clients) & Exclusions',
        keyTerms: ['ABC investment adviser test', 'Federal Covered 110M vs 90M buffer', 'state de minimis 5 retail clients', 'LATE B-P-C statutory exclusions', 'IAR state-only registration rule'],
        content: 'Under both the Investment Advisers Act of 1940 and the Uniform Securities Act (USA), a person is an Investment Adviser if they satisfy the three-prong ABC Test: providing Advice about securities, as a regular Business, for Compensation. Statutory exclusions (LATE + B-P-C) exclude Lawyers, Accountants, Teachers, and Engineers (when advice is solely incidental to their profession with no special advisory fee), Banks/savings institutions, bona fide Publishers of general regular circulation, Broker-Dealers giving incidental advice without special compensation, and advisers solely to U.S. government securities. Jurisdiction divides cleanly by Regulatory Assets Under Management (AUM): State Registration is mandatory below $100 million AUM; SEC (Federal Covered) Registration is optional between $100M and $110M and MANDATORY at >= $110 million AUM (or advising a registered investment company under the 1940 Act, or required to register in >= 15 states, or expecting $100M within 120 days). To prevent frequent switching, an SEC-registered IA stays federal until AUM drops below the $90 million buffer at annual amendment. Federal Covered IAs do NOT register with states—they submit Notice Filings and fees only. Under the USA State De Minimis Exemption, a state-registered IA with NO place of business in a state is exempt there if it has 5 or fewer non-institutional (retail) clients in that state over the preceding 12 months (institutional-only clients are also exempt). Crucially, Investment Adviser Representatives (IARs) ALWAYS register at the state level (never with the SEC): an IAR of a Federal Covered IA registers ONLY in states where the IAR maintains a place of business, whereas an IAR of a State IA registers wherever the IAR has an office OR exceeds de minimis.',
        examples: [
          'An SEC-registered IA whose AUM falls from $115M to $94M remains SEC-registered because it stays above the $90M downward buffer; if it drops to $88M at annual Form ADV update, it must transition to state registration.',
          'A state-registered IA headquartered in Ohio with no Texas office serves 4 retail clients and 12 pension funds in Texas—it is exempt from Texas registration under the de minimis (<= 5 retail) and institutional rules.',
          'An IAR working exclusively from an Atlanta branch for a $400M SEC-registered IA advises 40 retail clients in Florida—the IAR registers ONLY in Georgia (place of business), while the firm notice-files in Florida.',
        ],
        nonExamples: [
          'Claiming a CPA who charges a separate $2,500 fee to build a client\'s ETF allocation is excluded under the LATE accountant exclusion—charging special compensation for securities advice destroys the incidental exclusion.',
          'Stating that an IAR of a $2 billion Federal Covered IA must register in every state where they have more than 5 retail clients—Federal Covered IARs register ONLY in states where they have a place of business.',
        ],
        misconception: 'Examinees routinely mix up State IAR vs. Federal Covered IAR registration: remember a Federal Covered IAR follows the "Place of Business ONLY" rule, whereas a State-registered IA\'s IAR is bound by the 5-client de minimis limit even without an office.',
        dataRows: [
          ['IA AUM Thresholds', '< $100M State · $100M-$110M Optional · >= $110M Mandatory SEC · < $90M Buffer drop back to State', 'Switching an SEC-registered IA back to state registration at $95M AUM'],
          ['De Minimis & Exclusions', 'No office + <= 5 retail clients in 12 mos = exempt · LATE + B-P-C (must be solely incidental, no special fee)', 'Applying the 5-client de minimis exemption when the IA maintains a branch office in the state'],
          ['IAR Registration', 'IARs NEVER register with SEC · Fed Covered IAR = Place of Business ONLY · State IAR = Office OR > 5 clients', 'Registering an IAR directly with the SEC because the firm manages > $110M'],
        ],
        retrieval: [
          'Walk through all three triggers that make an Investment Adviser Federal Covered even if its AUM is below $110 million.',
          'Contrast how the USA treats an investment adviser with no in-state office advising 6 banks versus 6 individual retail investors.',
        ],
        transfer: 'Verify the $110M / $100M / $90M AUM ladder, check "No Office + <= 5 Retail" for de minimis, and apply "Place of Business ONLY" to IARs of Federal Covered Advisers.',
        check: {
          prompt: 'Below what AUM buffer threshold must an existing SEC-registered investment adviser transition back to state registration at its annual Form ADV update?',
          choices: [
            '$90 million',
            '$100 million threshold',
            '$110 million floor',
            '$75 million limit',
          ],
          answerIndex: 0,
          rationale: 'Under Dodd-Frank SEC buffer rules, an already SEC-registered IA remains federally registered unless its AUM drops below $90 million at its annual updating amendment.',
        },
      },
      {
        heading: 'Registration of Broker-Dealers, Agents, Securities — Coordination/Qualification/Notice Filing & Exempt Securities/Transactions',
        keyTerms: ['BD vs agent USA definitions', 'coordination qualification notice filing', 'exempt securities government banks', 'isolated non-issuer and 10-offeree', 'consent to service of process'],
        content: 'The Uniform Securities Act strictly separates Broker-Dealers (firms effecting securities transactions for others\' accounts or their own), Agents (individuals—never firms—representing a BD or issuer in effecting purchases/sales), and Issuers. Crucially, Broker-Dealers have NO de minimis exemption: a BD with no office in a state is exempt only if it deals exclusively with institutions or existing vacationing clients (Snowbird rule: <= 30 days temporary stay or moving pending registration). Employees of issuers selling exempt securities or executing exempt transactions are NOT Agents; clerical/ministerial personnel are never Agents. Every registration requires filing a permanent Consent to Service of Process (Form U-2), appointing the State Administrator to receive legal service; registrations become effective at noon on the 30th day after filing (unless accelerated or delayed) and renew annually on December 31. Securities register at the state level via Notice Filing (Federal Covered Securities: NYSE/Nasdaq listed, mutual funds, Reg D Rule 506 private placements), Coordination (concurrent with a federal 1933 Act registration statement, becoming effective simultaneously), or Qualification (intrastate or non-federal offerings, effective when the Administrator orders). Exempt Securities (permanently exempt by issuer quality: U.S./municipal/Canadian government bonds, bank/insurance securities, <= 270-day commercial paper, nonprofit bonds, employee benefit plans) differ from Exempt Transactions (one-time transaction exemptions: isolated non-issuer trades, unsolicited customer orders, institutional sales, fiduciary/estate sales, private placements to <= 10 retail offerees in 12 months with no retail commissions and investment intent). Remember: NO security or transaction is EVER exempt from anti-fraud provisions!',
        examples: [
          'A mutual fund registered under the Investment Company Act of 1940 is a Federal Covered Security; states cannot merit-review it and may require only Notice Filing, fees, and Consent to Service of Process.',
          'An issuer offering stock exclusively inside one state without federal SEC registration must register those shares with the State Administrator by Qualification.',
          'A private placement under the USA offered to 8 retail investors and 15 institutional banks within 12 months, paying no retail commissions with buyer investment intent, qualifies as an Exempt Transaction.',
        ],
        nonExamples: [
          'Claiming a Broker-Dealer with 4 retail clients in a neighboring state qualifies for the 5-client de minimis exemption—de minimis applies ONLY to Investment Advisers/IARs, NEVER to Broker-Dealers or Agents.',
          'Saying U.S. Treasury bonds are exempt from Uniform Securities Act anti-fraud enforcement—exemptions waive registration and advertising filing only, never anti-fraud liability.',
        ],
        misconception: 'Examinees frequently confuse Registration by Coordination (simultaneous federal 1933 Act + state registration) with Notice Filing (Federal Covered Securities like NYSE stocks, mutual funds, and Reg D 506), or forget that Broker-Dealers have NO de minimis rule.',
        dataRows: [
          ['BD & Agent Rules', 'NO de minimis for BDs/Agents · Agent = individual only · Snowbird = existing client on temporary visit · Renew Dec 31', 'Granting a 5-client de minimis exemption to an out-of-state broker-dealer'],
          ['3 Security Filings', 'Notice Filing = Fed Covered (NYSE, MF, 506) · Coordination = with 1933 Act · Qualification = intrastate/state-only', 'Using Coordination for an open-end mutual fund instead of Notice Filing'],
          ['Exemptions & Fraud', 'Exempt Sec = Govt/Bank/CP<=270d · Exempt Trans = Unsolicited, Inst, <=10 offerees · NEVER exempt from anti-fraud', 'Claiming an exempt Treasury or Reg D 506 offering is immune from state anti-fraud action'],
        ],
        retrieval: [
          'Explain why an individual employed by a state municipality selling the state\'s General Obligation municipal bonds is excluded from the USA definition of an Agent.',
          'Contrast the 10-offeree limit in a USA state private placement with the 35 non-accredited purchaser cap in Federal Regulation D Rule 506(b).',
        ],
        transfer: 'Verify "NO de minimis for BDs", separate Notice (Fed Covered) vs. Coordination (1933 Act) vs. Qualification (state-only), and remember anti-fraud NEVER has an exemption.',
        check: {
          prompt: 'Which state regulatory procedure applies to NYSE-listed shares, open-end mutual funds, and Regulation D Rule 506 private placements?',
          choices: [
            'Notice filing',
            'Registration by qualification',
            'Registration by coordination',
            'Merit review pre-clearance',
          ],
          answerIndex: 0,
          rationale: 'Under NSMIA, NYSE/Nasdaq securities, registered investment companies (mutual funds), and Reg D Rule 506 offerings are Federal Covered Securities subject strictly to state Notice Filing.',
        },
      },
      {
        heading: 'Fiduciary Duty, Disclosure & Contracts — Form ADV Parts 1/2A/2B, Brochure Rule (48-Hr/5-Day Cancellation, 120-Day Annual Offer), Custody Rules & Performance Fees (Qualified Client)',
        keyTerms: ['Form ADV Part 1 2A 2B', '48-hour and 5-day brochure rule', '120-day annual material change', 'custody surprise audit 3-day check', 'Qualified Client 1.1M 2.2M fee'],
        content: 'Investment Advisers owe an ongoing fiduciary duty grounded in written transparency and contract safeguards. Form ADV structures disclosure across Part 1 (regulator-facing census: ownership, AUM, disciplinary history, updated annually within 90 days of fiscal year-end and promptly within 30 days for material changes), Part 2A (plain-English Firm Brochure: fees, strategies, risks, conflicts, custody, brokerage practices), and Part 2B (Brochure Supplement: individual IAR education, business background, disciplinary history, and supervision). Under the Brochure Rule, the adviser must deliver Part 2A at least 48 hours BEFORE signing the advisory contract—OR at contract signing WITH a mandatory 5-business-day penalty-free cancellation right; thereafter, the firm must deliver an updated brochure or Summary of Material Changes within 120 days of fiscal year-end. Advisory contracts MUST be in writing (under the USA), state fees/formula clearly, prohibit assignment without affirmative CLIENT CONSENT (note: changing a minority partner in a partnership only requires notification within a reasonable time, not assignment consent), and bar performance-based fees EXCEPT for Qualified Clients ($1.1M AUM with the adviser OR $2.2M net worth excluding primary residence), registered investment companies, or non-U.S. clients. Custody occurs whenever an IA holds client funds/securities, has general power of attorney, acts as trustee, or collects substantial prepaid fees ($1,200+ for 6+ months SEC / $500+ for 6+ months State—requiring a balance sheet in Part 2A!). Custody requires a Qualified Custodian, quarterly client statements directly from the custodian, annual surprise CPA examination (unless audited pooled fund financials deliver within 120 days), and State minimum net worth of $35,000 ($10,000 for discretion without custody). Inadvertently received client checks payable to third parties must be forwarded/returned within 3 business days to avoid custody.',
        examples: [
          'Delivering Form ADV Part 2A at the exact moment a client signs an advisory agreement is permissible ONLY if the contract grants a 5-business-day penalty-free termination window.',
          'An IA charging a 20% performance fee above the S&P 500 may legally offer that arrangement to a client placing $1.2M under management with the firm (exceeding the $1.1M Qualified Client AUM threshold).',
          'A state-registered IA requiring $750 upfront for 9 months of financial planning exceeds the state $500 / 6-month substantial prepayment trigger and must include an audited balance sheet in Form ADV Part 2A.',
        ],
        nonExamples: [
          'Assigning an advisory firm\'s client contracts to an acquiring RIA using negative consent or without client permission—explicit client consent is mandatory for any contract assignment.',
          'Charging a performance fee to an Accredited Investor with $1.2M net worth and $250,000 AUM—performance fees require Qualified Client status ($1.1M AUM or $2.2M net worth), NOT the lower Accredited Investor threshold.',
        ],
        misconception: 'Examinees frequently confuse Accredited Investor ($1M net worth / $200k income — for Reg D private placements) with Qualified Client ($1.1M AUM / $2.2M net worth — for IA performance fees), and mix up the 90-day Form ADV annual filing deadline with the 120-day client brochure delivery deadline.',
        dataRows: [
          ['Form ADV Timelines', '48 hrs prior OR signing + 5-day free cancel · 90d annual SEC/state update · 120d client summary · 30d material', 'Swapping the 90-day regulator filing deadline with the 120-day client brochure deadline'],
          ['Contracts & Perf Fees', 'Written (USA), no assignment w/o client consent · Perf fees ONLY Qualified Client ($1.1M AUM or $2.2M NW)', 'Allowing performance fees for a standard $1M Accredited Investor'],
          ['Custody & Net Worth', 'Qualified custodian + quarterly stmts + surprise CPA exam · 3-bus-day check return · State NW: $35k custody / $10k disc', 'Treating direct fee deduction from a qualified custodian with client written authorization as triggering a $35k net worth rule'],
        ],
        retrieval: [
          'Compare the substantial prepayment fee triggers requiring a Form ADV Part 2A balance sheet under SEC rules ($1,200 / 6 months) versus State rules ($500 / 6 months).',
          'Explain why a small change in a minority non-controlling partner of an IA partnership requires client notification rather than formal assignment consent.',
        ],
        transfer: 'Memorize the exact Form ADV clock: 48 hrs / 5 days (initial), 30 days (material), 90 days (regulator update), 120 days (client summary); and $1.1M/$2.2M for Qualified Client.',
        check: {
          prompt: 'If an investment adviser delivers Form ADV Part 2A at the exact time a new client signs the advisory contract, what termination right must the client receive?',
          choices: [
            'Five business days penalty-free',
            'Forty-eight hours written notice',
            'Thirty calendar days prorated refund',
            'Ten business days administrative hold',
          ],
          answerIndex: 0,
          rationale: 'Under the Brochure Rule, if Form ADV Part 2A is not delivered at least 48 hours prior to contract execution, the client must receive 5 business days to cancel the agreement without penalty.',
        },
      },
      {
        heading: 'Prohibited & Unethical Business Practices — Churning, Front-Running, Insider Trading, Soft Dollars (Section 28(e)), Testimonials/Marketing Rule, Borrowing/Lending & Conflicts of Interest',
        keyTerms: ['churning excessive commissions', 'front-running and insider trading', 'Section 28(e) soft dollar safe harbor', 'SEC marketing rule testimonials', 'borrowing lending and agency cross'],
        content: 'NASAA Model Rules and SEC regulations prohibit deceptive, manipulative, and conflicted advisory conduct. Churning is excessive trading in a client\'s account primarily to generate commissions rather than serve client objectives (evaluated by turnover rate and commission-to-equity ratio). Front-Running occurs when an adviser or BD trades ahead of a pending large client block order or unpublished research report to profit from the anticipated price move. Insider Trading prohibits trading—or tipping others to trade—on Material Non-Public Information (MNPI), carrying SEC civil penalties up to 3x profit gained or loss avoided (treble damages) plus criminal sanctions. Under Section 28(e) of the Securities Exchange Act of 1934, Soft Dollars permit an IA to pay a broker-dealer slightly higher commissions solely for eligible research and brokerage services that benefit clients (economic reports, valuation software, execution seminars—NEVER office rent, computer hardware, travel, furniture, or overhead!), provided the arrangement is fully disclosed in Form ADV. Under the modernized SEC Investment Adviser Marketing Rule (Rule 206(4)-1), testimonials and endorsements are permitted ONLY with mandatory disclosures (client vs. non-client promoter status, cash/non-cash compensation paid, material conflicts), written promoter agreements for > $1,000 compensation, disqualification screening, and zero cherry-picked performance or false "free" claims (note: state-registered IAs under legacy NASAA rules still restrict testimonials unless adopted). Advisers may NEVER borrow money/securities from a client (unless the client is an institutional lender/bank or affiliate) or lend money to a client (unless the adviser is a lending affiliate/BD offering margin). Principal transactions (trading out of the firm\'s own inventory) require written disclosure AND client consent BEFORE EACH transaction; Agency Cross transactions (representing both buyer and seller) require blanket annual consent and trade-by-trade confirmations, and are prohibited if the IA recommended the trade to BOTH sides.',
        examples: [
          'An IA uses client brokerage commissions under Section 28(e) to receive third-party institutional equity research reports and quantitative stock-screening software—permissible if disclosed in Form ADV.',
          'An IA using soft-dollar credits to pay for Bloomberg terminal desk furniture, office rent, or airfare to a research conference violates Section 28(e) safe harbor.',
          'Before selling a corporate bond from the firm\'s own proprietary inventory to an advisory client (Principal Trade), the IA must disclose its principal capacity in writing and obtain the client\'s affirmative consent before trade completion.',
        ],
        nonExamples: [
          'Accepting a $15,000 personal bridge loan from a long-time retired retail advisory client who voluntarily offers it—borrowing from a non-lending retail client is strictly prohibited regardless of client consent.',
          'Guaranteeing a client a minimum 6% annual return or promising to personally reimburse client market losses—guaranteeing performance or sharing in client profits/losses (outside Qualified Client rules) is illegal.',
        ],
        misconception: 'Examinees often assume soft dollars are completely illegal OR that soft dollars can cover any business expense like rent or travel; remember Section 28(e) strictly covers Research & Brokerage services benefiting clients—never overhead, hardware, or travel.',
        dataRows: [
          ['Soft Dollars 28(e)', 'Allowed: research reports, analysis software, execution · BANNED: rent, furniture, hardware, travel, admin', 'Approving soft-dollar payments for office rent, PCs, or conference airfare'],
          ['Principal vs. Agency Cross', 'Principal: written disclosure + consent BEFORE EACH trade · Agency Cross: blanket consent, NEVER recommend both sides', 'Allowing blanket annual consent for Principal inventory trades'],
          ['Borrowing & Insider', 'NO borrowing from retail clients (bank/affiliate exception) · MNPI tipping/trading = treble civil damages (3x)', 'Permitting an IAR to borrow from a consenting wealthy individual client'],
        ],
        retrieval: [
          'Distinguish the consent timing required for a Principal Transaction versus an Agency Cross Transaction under the Investment Advisers Act.',
          'List three mandatory disclosures required whenever an SEC-registered adviser uses a compensated client testimonial under the modernized Marketing Rule.',
        ],
        transfer: 'Check Section 28(e) ("Research/Execution YES; Rent/Travel/Hardware NO"), require Per-Trade Consent for Principal trades, and ban all retail client borrowing/guarantees.',
        check: {
          prompt: 'Which expenditure qualifies inside the Securities Exchange Act Section 28(e) soft-dollar safe harbor when paid using client brokerage commissions?',
          choices: [
            'Third-party equity research reports',
            'Advisory firm branch office rent',
            'Conference airfare and hotel lodging',
            'Office computer workstation hardware',
          ],
          answerIndex: 0,
          rationale: 'Section 28(e) protects soft-dollar commission arrangements strictly for brokerage execution and third-party investment research benefiting clients—never general overhead such as rent, travel, or hardware.',
        },
      },
      {
        heading: 'State Administrator Authority — Jurisdiction, Subpoenas, Cease-and-Desist, Civil/Criminal Penalties, Recordkeeping (5 Years) & Cybersecurity/Privacy',
        keyTerms: ['USA offer jurisdiction newspaper radio', 'subpoena cease-and-desist injunction', 'civil 3yr-2yr and criminal 5k-3yr', '5-year IA recordkeeping 2yr office', 'Reg S-P privacy and cybersecurity'],
        content: 'The State Securities Administrator enforces the Uniform Securities Act within state borders. Jurisdiction attaches whenever an offer originates in the state, is directed into the state, OR is accepted in the state—EXCEPT bona fide print newspapers with > 2/3 circulation outside the state, or radio/TV broadcasts originating outside the state. Administrators may investigate inside or outside the state, issue administrative subpoenas, enter summary Cease-and-Desist orders (effective immediately, with a hearing granted within 15 days of written request), and deny/suspend/revoke registrations (after notice, hearing opportunity, and written findings of fact—appealable to court within 60 days). Crucially, an Administrator CANNOT issue an Injunction or impose Criminal Penalties directly—they must petition a court for an injunction or refer willful violations to the Attorney General/prosecutor (USA criminal maximum: $5,000 fine and/or 3 years prison, 5-year statute of limitations). Civil liability lets defrauded purchasers sue for rescission (original price + interest + attorney fees minus income received) within the earlier of 3 years from sale or 2 years from discovery; a valid written Right of Rescission offer gives the buyer 30 days to accept or lose the right to sue. Recordkeeping requires Investment Advisers to retain books and records for 5 YEARS (first 2 years in the principal office; corporate articles/minutes kept 3 years after termination), whereas USA Broker-Dealers keep records 3 years. Under Regulation S-P (Privacy) and NASAA Model Cybersecurity/BCP Rules, firms must deliver Initial and Annual privacy notices (unless exempt by not sharing NPI), provide an Opt-Out right before sharing non-public personal information with unaffiliated third parties, maintain written Business Continuity & Succession Plans, and safeguard client data.',
        examples: [
          'An IAR in Illinois emails a fraudulent stock solicitation to a resident in Wisconsin; BOTH the Illinois Administrator (origination) and Wisconsin Administrator (direction) hold jurisdiction.',
          'A State Administrator discovering ongoing Ponzi solicitations may immediately issue a Cease-and-Desist order, and must petition a state court to obtain a binding Injunction.',
          'An SEC- or State-registered IA must preserve trade blotters, client contracts, and Form ADV communications for 5 years from the end of the fiscal year, keeping the first 2 years at the principal office.',
        ],
        nonExamples: [
          'Stating that the State Securities Administrator can sentence a fraudulent IAR to 3 years in prison or issue an injunction unilaterally—both injunctions and criminal convictions require court/prosecutorial action.',
          'Claiming an Investment Adviser may discard client emails and Form ADV files after 3 years—the mandatory IA retention period is 5 years (first 2 years onsite at principal office).',
        ],
        misconception: 'Examinees constantly forget what a State Administrator CANNOT do alone: Administrators CAN issue Subpoenas and Cease-and-Desist orders, but CANNOT issue Injunctions (courts only) or Arrest/Imprison violators (criminal courts only).',
        dataRows: [
          ['Administrator Powers', 'CAN: subpoena, cease-and-desist, deny/revoke (15d hearing, 60d appeal) · CANNOT: injunction or criminal sentence', 'Claiming an Administrator can issue a court injunction or criminal prison term'],
          ['Statutes & Penalties', 'Criminal: max $5k / 3 yrs (5-yr SOL) · Civil rescission: earlier of 3 yrs sale / 2 yrs discovery · 30d rescission offer', 'Confusing the 5-year criminal statute of limitations with the 3-yr/2-yr civil limit'],
          ['Records & Privacy', 'IA records: 5 yrs (2 yrs principal office) · BD (USA): 3 yrs · Reg S-P: opt-out for unaffiliated sharing; BCP/Cyber', 'Applying the 3-year BD recordkeeping clock to an Investment Adviser (requires 5 years)'],
        ],
        retrieval: [
          'Explain the > 2/3 out-of-state circulation test determining whether a print newspaper advertisement triggers a State Administrator\'s jurisdiction.',
          'Distinguish how Regulation S-P treats a "Consumer" versus a "Customer" with respect to initial and annual privacy notice delivery.',
        ],
        transfer: 'Anchor Administrator boundaries (C&D/Subpoena YES; Injunction/Prison COURT ONLY), civil 3yr/2yr vs. criminal $5k/3yr (5yr SOL), and IA 5-yr / 2-yr principal office records.',
        check: {
          prompt: 'Which enforcement remedy requires a State Securities Administrator to petition a court of competent jurisdiction rather than issuing the order directly?',
          choices: [
            'Binding judicial injunction',
            'Administrative cease-and-desist order',
            'Investigative document subpoena',
            'Registration suspension notice',
          ],
          answerIndex: 0,
          rationale: 'While State Administrators directly issue subpoenas, cease-and-desist orders, and registration suspensions, only a court may issue an injunction or impose criminal fines and imprisonment.',
        },
      },
    ],
  },
];

function buildSeries65Diagrams() {
  return [
    {
      id: 's65-diag-01-economics-quant-reporting',
      title: 'Domain 1: Economic Factors, Business Information & Quantitative Methods',
      chapterId: 's65-ch-01',
      unitId: 's65-d1-economics-quant-reporting',
      caption: 'Visual blueprint unifying business cycle indicators, Fed monetary vs. fiscal policy, financial statement liquidity/leverage ratios, exact Fisher real return/Sharpe/alpha, and business entity structures.',
      altText: 'Diagram summarizing Domain 1 Economic Factors, Business Information, and Quantitative Methods including leading coincident and lagging indicators, inverted yield curves, Federal Reserve open market operations and discount rate versus congressional fiscal policy, exchange rate impacts, current and quick ratios, debt-to-equity, P/E, free cash flow, exact Fisher real return, Sharpe ratio, Jensen alpha, and sole proprietorship, partnership, LLC, S-Corp, and C-Corp tax rules.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="NASAA Series 65 Domain 1 Economics, Quant and Financial Reporting"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Domain 1: Economics, Financial Reporting &amp; Quant Methods</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">Macroeconomics &amp; Policy Tools</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">Leading: S&amp;P 500, Permits, Initial Claims, M2</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Coincident: Payrolls, Output · Lagging: Prime, Duration</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Fed Monetary: OMO (Buy=Ease), Discount Rate, Reserve Req</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Fiscal: Congress Taxes &amp; Spending · Inverted Curve = Recess</text><text x="187" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">Strong USD: Cheaper Imports, Harder U.S. Exports</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">Real GDP = (Nom GDP / Deflator) * 100 · CPI vs PPI</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Financial Ratios, Quant &amp; Entities</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">Current = CA/CL · Quick = (CA - Inv)/CL · D/E = LTD/Eq</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Exact Real Return = (1 + r)/(1 + i) - 1 · FCF = CFO - CapEx</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Sharpe = (Rp - Rf)/SD · Alpha = Rp - [Rf + B*(Rm - Rf)]</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">SD = Total Risk · Beta = Systematic · Corr (-1 to +1)</text><text x="533" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">LLC/S-Corp/LP = Pass-Through · S-Corp &lt;=100, 1 Class</text><text x="533" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">C-Corp = Double Tax, No Loss Pass-Through</text></svg>',
    },
    {
      id: 's65-diag-02-investment-vehicles',
      title: 'Domain 2: Investment Vehicle Characteristics',
      chapterId: 's65-ch-02',
      unitId: 's65-d2-investment-vehicles',
      caption: 'Visual blueprint unifying money market caps, bond seesaw/duration/TEY, equities/ADRs/rights/warrants, mutual fund POP/share classes/ETFs/REITs, and options/annuities/life insurance.',
      altText: 'Diagram summarizing Domain 2 Investment Vehicle Characteristics including 270-day commercial paper and bankers acceptances, T-Bill discount pricing, bond price-yield seesaw, modified duration, municipal tax-equivalent yield, rights versus warrants, mutual fund POP equals NAV divided by one minus sales charge, 0.25 percent no-load 12b-1 cap, ETFs versus closed-end funds, REIT 90 percent rule, option breakevens, and LIFO ordinary income taxation of non-qualified variable annuities.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="NASAA Series 65 Domain 2 Investment Vehicle Characteristics"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Domain 2: Investment Vehicle Characteristics</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fefce8" stroke="#a16207" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">Money Market, Fixed Income &amp; Equities</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#854d0e">CP &amp; BA &lt;= 270d · Jumbo CD &gt;= $100k · MMF = No FDIC</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Discount Bond: Nom &lt; CY &lt; YTM &lt; YTC (Premium Reverses)</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Duration dP% = -ModDur * dY · TEY = Muni / (1 - t)</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">GNMA = Full Faith (Taxable) · Munis Unsuitable in IRAs</text><text x="187" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">Rights: Short/Below Mkt · Warrants: Long/Above Mkt</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">ADRs Carry FX Risk · Gordon DDM: P0 = D1 / (k - g)</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">Pooled Vehicles, Derivatives &amp; Insurance</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">POP = NAV / (1 - SC%) · Max SC 8.5% · No-Load &lt;= 0.25%</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Class A: Large/Long · Class C: Short · ETF: Intraday/Tax-Eff</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">REIT &gt;= 90% Income · UIT = Fixed · Hedge = Unregistered</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Call BE = K+P · Put BE = K-P · Straddle = K +/- TotP</text><text x="533" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">Futures: Exchange/MTM · Forwards: OTC/Counterparty</text><text x="533" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">Variable Annuity = Security (LIFO Ord Inc + 10% &lt;59.5)</text></svg>',
    },
    {
      id: 's65-diag-03-client-recommendations',
      title: 'Domain 3: Client Investment Recommendations & Strategies',
      chapterId: 's65-ch-03',
      unitId: 's65-d3-client-recommendations',
      caption: 'Visual blueprint unifying IPS/risk constraints, MPT/CAPM/rebalancing/DCA, retirement accounts/RMDs/ERISA, 529/trusts/step-up basis, and order types/margin/TWR vs. DWR.',
      altText: 'Diagram covering Domain 3 Client Investment Recommendations and Strategies including ability versus willingness to take risk, marginal tax rate, Investment Policy Statement constraints, CAPM expected return, dollar-cost averaging, Traditional versus Roth IRA, governmental 457(b) early-withdrawal exemption, SIMPLE 2-year 25 percent penalty, ERISA 404(c), 529 five-year superfunding, revocable versus irrevocable trusts, step-up versus carryover basis, SLoBS and BLiSS order placement, Reg T 50 percent margin, and time-weighted versus dollar-weighted return.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="NASAA Series 65 Domain 3 Client Investment Recommendations and Strategies"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Domain 3: Client Recommendations, Retirement &amp; Estate</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eef2ff" stroke="#4338ca" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#312e81">IPS, MPT, CAPM &amp; Trading</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#4338ca">Risk Conflict: Follow More Conservative Constraint</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">CAPM: E(R) = Rf + B*(Rm - Rf) · DCA: Avg Cost &lt; Avg Price</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">SLoBS (Above): Sell Limit, Buy Stop · BLiSS (Below)</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Margin: Reg T 50% · Long 25% (DR/0.75) · Short 30%</text><text x="187" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">TWR = Manager Skill · DWR (IRR) = Investor Cash Flows</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">IPS Sets Policy Ranges &amp; Constraints — Never Tickers</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">Retirement, Education &amp; Estate</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#c2410c">Roth: No Owner RMD · Trad RMD Age 73 · 457(b): No 10% Pen</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">SIMPLE: 25% Pen &lt;2 Yr · 401k Rule of 55 · IRA $10k Home</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">ERISA = Private Plans Only · 404(c) &gt;= 3 Core Options</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">529: 5-Yr Gift Avg, $35k Roth · ESA $2k · UTMA Irrevocable</text><text x="533" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">Revocable Trust: No Probate, STILL Taxable Estate</text><text x="533" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">Death = Step-Up Basis · Lifetime Gift = Carryover Basis</text></svg>',
    },
    {
      id: 's65-diag-04-laws-regulations-ethics',
      title: 'Domain 4: Laws, Regulations, Uniform Securities Act & Fiduciary Guidelines',
      chapterId: 's65-ch-04',
      unitId: 's65-d4-laws-regulations-ethics',
      caption: 'Visual blueprint unifying Federal vs. State IA thresholds ($110M/$100M/$90M), de minimis, BD/securities filings, Form ADV/Brochure/custody/Qualified Client, unethical practices/28(e), and Administrator powers.',
      altText: 'Diagram summarizing Domain 4 Laws, Regulations, Uniform Securities Act, and Fiduciary Guidelines including Federal Covered 110 million dollar threshold and 90 million dollar buffer, state 5-client de minimis exemption, Federal Covered IAR place-of-business registration, Notice Filing versus Coordination versus Qualification, Form ADV 48-hour and 5-day Brochure Rule, 120-day annual summary, Qualified Client 1.1 million AUM and 2.2 million net worth thresholds, Section 28(e) soft dollars, principal per-trade consent, 5-year IA recordkeeping, and Administrator cease-and-desist versus court injunction limits.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="NASAA Series 65 Domain 4 Laws, Regulations, Uniform Securities Act and Fiduciary Guidelines"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Domain 4: Uniform Securities Act, Advisers Act &amp; Ethics</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#4c1d95">IA, IAR, BD &amp; Security Registration</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5b21b6">SEC IA &gt;= $110M · State &lt; $100M · Buffer &lt; $90M</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">De Minimis: IA No Office &amp; &lt;= 5 Retail (NO BD De Minimis!)</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Fed Covered IAR: Place of Business ONLY (State Reg Only)</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Securities: Notice (Fed Cov) · Coord (1933) · Qual (State)</text><text x="187" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">ADV Brochure: 48-Hr Prior OR Signing + 5-Day Cancel</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">Annual Update: 90d Regulator · 120d Client · 30d Material</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfeff" stroke="#0e7490" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#155e75">Custody, Ethics &amp; Administrator Authority</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#0e7490">Qualified Client: $1.1M AUM OR $2.2M Net Worth</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Custody: Qual Cust + Qtrly Stmts + Surprise CPA ($35k NW)</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Sec 28(e) Soft $: Research/Exec YES · Rent/Travel NO</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Principal: Consent BEFORE EACH · No Retail Borrowing</text><text x="533" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#155e75">Admin: C&amp;D/Subpoena YES · Injunction/Prison COURT ONLY</text><text x="533" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#155e75">IA Records: 5 Yrs (2 Office) · Civil 3/2 Yr · Crim $5k/3 Yr</text></svg>',
    },
  ];
}

module.exports = { SERIES_65_CHAPTER_SPECS, buildSeries65Diagrams };
