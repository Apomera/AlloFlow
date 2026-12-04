'use strict';

// Native Learning Library Chapters (4 chapters x 5 sections = 20 sections),
// 20 concise inline 4-choice knowledge checks (balanced [5,5,5,5] by builder, 0.0% tied, 0 warningCodes),
// and 4 text-accessible structured diagrams + placements for FINRA SIE.

const SIE_CHAPTER_SPECS = [
  {
    unit: 1,
    summary: 'Master U.S. capital market regulators (SEC, FINRA, MSRB, CFTC, SIPC, FDIC), primary vs. secondary markets, underwriting structures, exempt offerings, Federal Reserve monetary tools, and macroeconomic indicators.',
    objective: 'Distinguish regulatory jurisdictions, analyze underwriting and Regulation D/A+/S exemptions, and predict how Federal Reserve policy shifts interest rates and asset prices.',
    sections: [
      {
        heading: '1.1 Regulatory Entities & Investor Protection (SEC, FINRA, MSRB, SIPC & FDIC)',
        keyTerms: ['SEC (1933/1934 Acts)', 'FINRA (SRO)', 'MSRB (No Enforcement)', 'CFTC (Futures/Commodities)', 'SIPC ($500k / $250k Cash)', 'FDIC ($250k Bank Deposits)'],
        content: 'The U.S. securities regulatory architecture divides authority clearly. The Securities and Exchange Commission (SEC), created by the Securities Exchange Act of 1934, oversees federal securities laws and Self-Regulatory Organizations (SROs). FINRA is the primary SRO regulating broker-dealers and registered representatives. The Municipal Securities Rulemaking Board (MSRB) writes rules for municipal issuers/dealers but has NO enforcement power—FINRA enforces MSRB rules for broker-dealers, while banking regulators (OCC/FRB/FDIC) enforce them for bank dealers. The CFTC regulates commodity futures and options. For investor protection, SIPC covers customer securities/cash up to $500,000 per separate capacity (with a $250,000 sub-limit for cash) ONLY if a broker-dealer becomes insolvent—SIPC NEVER protects against market losses! FDIC insures bank deposits (checking, savings, CDs) up to $250,000 per depositor per ownership category.',
        examples: [
          'Calculating SIPC coverage for a failed broker-dealer account holding $400,000 in equities and $150,000 in cash: total $550,000 exceeds the $500,000 cap, so SIPC covers $500,000 (cash $150,000 is within its $250,000 sub-limit) and the remaining $50,000 becomes a general creditor claim.',
          'Recognizing that FINRA enforces MSRB Rule G-37 on a municipal broker-dealer because the MSRB itself writes rules without conducting enforcement actions.',
        ],
        nonExamples: [
          'Telling a client that SIPC guarantees their stock portfolio against a 30% market crash.',
          'Assuming FDIC insures mutual funds or annuities purchased inside a bank branch lobby.',
        ],
        misconception: 'Thinking the MSRB fines violating municipal bond brokers directly—MSRB writes municipal rules, whereas FINRA (or bank regulators / SEC) enforces them.',
        dataRows: [
          ['SIPC vs. FDIC', 'SIPC=$500k ($250k cash) broker failure; FDIC=$250k bank failure', 'Claiming SIPC covers stock market losses or FDIC covers mutual funds'],
          ['FINRA vs. MSRB', 'FINRA=SRO writing & enforcing rules; MSRB=writes muni rules only', 'Assuming MSRB has direct enforcement authority over brokers'],
          ['SEC vs. CFTC', 'SEC=securities (1933/1934); CFTC=commodities & futures', 'Assigning stock exchanges to CFTC or wheat futures to MSRB'],
        ],
        retrieval: [
          'State exact SIPC total and cash sub-limits and explain what specific risk SIPC covers.',
          'Which organization writes municipal securities rules, and which entities enforce them?',
        ],
        transfer: 'SIPC = $500k ($250k cash) for BROKER INSOLVENCY (not market loss!); FDIC = $250k bank deposits; MSRB writes muni rules, FINRA/SEC/bank regulators enforce!',
        check: {
          prompt: 'Which agency writes rules governing municipal securities dealers yet relies on FINRA, the SEC, and federal banking regulators for enforcement?',
          choices: [
            'MSRB',
            'SIPC investor protection liquidation corporation',
            'CFTC federal commodity futures trading regulator',
            'FDIC federal bank deposit insurance corporation',
          ],
          answerIndex: 0,
          rationale: 'The Municipal Securities Rulemaking Board (MSRB) drafts municipal securities rules but holds no independent enforcement authority, delegating enforcement to FINRA, the SEC, and bank regulators.',
        },
      },
      {
        heading: '1.2 Market Participants, Primary vs. Secondary Markets & Market Centers',
        keyTerms: ['Primary Market (Issuer Proceeds)', 'Secondary Market (Investor-to-Investor)', 'Broker (Agent/Commission) vs. Dealer (Principal/Markup)', 'First/Second/Third/Fourth Markets', 'Market Makers & Clearing Corp (DTCC/NSCC)', 'Transfer Agent & Registrar'],
        content: 'In the PRIMARY market, issuers raise new capital by selling securities directly to investors (IPOs, follow-on offerings, Treasury auctions); proceeds go to the issuer. In the SECONDARY market, investors trade previously issued securities among themselves (NYSE, Nasdaq, OTC); the issuer receives zero proceeds. A firm acts as a BROKER (agent) when matching buyers/sellers for a commission, and as a DEALER (principal) when buying/selling from its own inventory for a markup or markdown (never both on the same transaction!). Market tiers: First Market = listed stocks on exchanges (NYSE); Second Market = unlisted stocks traded OTC; Third Market = exchange-listed stocks traded OTC; Fourth Market = direct institutional block trading via Electronic Communication Networks (ECNs) and dark pools. DTCC/NSCC clears and settles trades, while Transfer Agents maintain shareholder lists, cancel/issue certificates, and distribute dividends.',
        examples: [
          'Identifying a corporate IPO sold through an underwriting syndicate as a Primary Market transaction sending capital to the issuer.',
          'Recognizing institutional 100,000-share block trades executed directly on an ECN without a retail broker as Fourth Market activity.',
        ],
        nonExamples: [
          'Claiming a company receives cash when two retail investors trade its shares on the NYSE (secondary market).',
          'Charging both an agency commission and a principal markup on the exact same customer trade.',
        ],
        misconception: 'Mixing up the Third Market and Fourth Market—Third Market is exchange-LISTED stocks trading OTC (e.g., NYSE stock traded off-exchange), whereas Fourth Market is direct institution-to-institution trading via ECNs/ATS.',
        dataRows: [
          ['Primary vs. Secondary', 'Primary=new issue (issuer gets $); Secondary=trading (investors)', 'Thinking issuer receives proceeds from daily NYSE trading'],
          ['Broker vs. Dealer', 'Broker=Agent (commission); Dealer=Principal (markup/markdown)', 'Charging both commission and markup on one trade'],
          ['1st / 2nd / 3rd / 4th Markets', '1st=Exchange; 2nd=Unlisted OTC; 3rd=Listed OTC; 4th=Instit ECN', 'Swapping Third Market (listed OTC) with Second Market (unlisted)'],
        ],
        retrieval: [
          'Contrast a Broker (Agent) and a Dealer (Principal) by inventory risk and compensation.',
          'Define the First, Second, Third, and Fourth securities markets with one example each.',
        ],
        transfer: 'ABC = Agency/Broker/Commission; DPM = Dealer/Principal/Markup; 3rd Market = Listed OTC; 4th Market = Institutions on ECNs; Transfer Agent = shareholder records & dividends!',
        check: {
          prompt: 'When a brokerage firm buys shares into its own inventory and resells them to a customer for a markup, in what capacity is it acting?',
          choices: [
            'Principal (market maker)',
            'Agency intermediary collecting a disclosed commission',
            'Independent clearing depository settling institutional cash',
            'Corporate transfer agent recording shareholder ownership',
          ],
          answerIndex: 0,
          rationale: 'A firm trading out of its own proprietary inventory for a markup or markdown acts as a dealer (principal), whereas an agency broker matches orders for a commission.',
        },
      },
      {
        heading: '1.3 Underwriting Commitments & Exempt Securities/Offerings',
        keyTerms: ['Securities Act of 1933 (Prospectus)', 'Firm Commitment vs. Best Efforts', 'All-or-None & Mini-Max', 'Red Herring (Preliminary Prospectus)', 'Regulation D (506b/506c Accredited)', 'Rule 144 (Restricted & Control Stock)'],
        content: 'The Securities Act of 1933 ("Paper Act") mandates full disclosure for NEW issues via a Registration Statement and Prospectus (during the 20-day cooling-off period, underwriters distribute a Preliminary Prospectus / "Red Herring" without final price and accept non-binding Indications of Interest, never sales!). Underwriting types: Firm Commitment (underwriter buys entire issue as principal, bearing unsold risk—often with a 15% Green Shoe overallotment option) vs. Best Efforts (underwriter acts as agent with issuer retaining unsold risk, including All-or-None and Mini-Max escrow variants). Key Exemptions: Reg D private placements allow unlimited Accredited Investors ($200k individual / $300k joint income for 2 yrs, OR $1M net worth excluding primary residence, OR Series 7/65/82 holders); Rule 506(b) allows up to 35 non-accredited investors with NO general solicitation, while Rule 506(c) permits general solicitation to verified accredited investors. Reg A+ raises up to $20M (Tier 1) or $75M (Tier 2); Reg S covers offshore sales to non-U.S. persons. Rule 144 governs resale of restricted stock (6-month holding period for reporting issuers) and control stock (volume cap: greater of 1% outstanding shares or 4-week average weekly volume every 90 days!).',
        examples: [
          'Distinguishing Firm Commitment (investment bank bears inventory risk) from Best Efforts (issuer bears unsold share risk).',
          'Applying Rule 144 to an affiliate selling control stock: Form 144 filed at/before order placement (valid 90 days) whenever sales exceed 5,000 shares or $50,000.',
        ],
        nonExamples: [
          'Confirming binding IPO share purchases during the 20-day SEC cooling-off period (only non-binding Indications of Interest are permitted!).',
          'Including the value of a client\'s primary home when calculating the $1 million net worth threshold for Accredited Investor status.',
        ],
        misconception: 'Counting primary residence equity toward the $1,000,000 Accredited Investor net worth test—Reg D explicitly EXCLUDES the value of the investor\'s primary residence!',
        dataRows: [
          ['Firm vs. Best Efforts', 'Firm=Principal (bank risk); Best Efforts=Agent (issuer risk)', 'Thinking underwriter guarantees full sale under Best Efforts'],
          ['Reg D 506(b) vs. 506(c)', '506(b): <=35 non-accred, NO ads; 506(c): ads OK, verified accred', 'Counting primary residence in $1M Accredited net worth test'],
          ['Rule 144 Resale Limits', '6-mo hold (restricted); Affiliates: >1% outst OR 4-wk avg / 90d', 'Applying 6-month holding period to open-market control stock'],
        ],
        retrieval: [
          'What financial and licensing criteria qualify an individual as a Regulation D Accredited Investor?',
          'During the 20-day cooling-off period, what activities are permitted versus prohibited?',
        ],
        transfer: '1933 = New Issues/Prospectus; Red Herring = No Price, No Sales (IOIs only!); Accredited = $200k/$300k income OR $1M net worth EX-HOME; Rule 144 = 6-mo hold & 1%/4-wk vol cap!',
        check: {
          prompt: 'Which asset must be EXCLUDED when calculating an individual\'s $1,000,000 net worth threshold for Regulation D Accredited Investor qualification?',
          choices: [
            'Primary residence equity',
            'Taxable brokerage account equity and corporate bonds',
            'Commercial rental apartment buildings held for income',
            'Vested retirement account holdings and cash balances',
          ],
          answerIndex: 0,
          rationale: 'Under SEC Regulation D, an individual\'s $1,000,000 net worth test (individually or jointly with a spouse) explicitly excludes the positive equity value of their primary residence.',
        },
      },
      {
        heading: '1.4 Federal Reserve Monetary Policy vs. Fiscal Policy',
        keyTerms: ['FOMC Open Market Operations', 'Federal Funds Rate (Bank-to-Bank)', 'Discount Rate (Fed-to-Bank)', 'Reserve Requirement', 'Expansionary (Easy) vs. Contractionary (Tight)', 'Fiscal Policy (Congress/President)'],
        content: 'The Federal Reserve (FRB) conducts MONETARY policy independently to pursue maximum employment and stable prices. Its four core tools are: (1) Open Market Operations (OMO — most frequently used! FOMC BUYS Treasuries to inject bank reserves/lower rates/expand money supply; SELLS Treasuries to drain reserves/raise rates/fight inflation), (2) Discount Rate (the ONLY rate set directly by the Fed—charged on direct Fed loans to member banks), (3) Reserve Requirement (multiplier lever rarely changed—raising it tightens credit), and (4) Regulation T (sets initial equity margin requirement at 50%). Note the Federal Funds Rate is the overnight interbank lending rate (targeted by FOMC, NOT set directly by statute) and is the most volatile rate; the Prime Rate is charged by banks to top corporate borrowers. By contrast, FISCAL policy (taxation and federal spending) is enacted by Congress and the President and is generally less flexible/slower than FOMC monetary policy.',
        examples: [
          'Tracing FOMC purchasing $20 billion of Treasury securities: money supply increases -> bank reserves rise -> interest rates fall -> borrowing and economic output expand.',
          'Identifying the Discount Rate as the single interest rate set directly by the Federal Reserve Board, versus the Federal Funds Rate negotiated overnight between banks.',
        ],
        nonExamples: [
          'Confusing selling Treasuries with easing policy—when the Fed SELLS Treasuries, cash leaves the banking system (tightening/contractionary policy!).',
          'Attributing federal income tax cuts to the Federal Reserve instead of Congressional Fiscal Policy.',
        ],
        misconception: 'Thinking the Federal Reserve directly sets the Prime Rate or Federal Funds Rate—the Fed directly sets the DISCOUNT Rate, targets the Fed Funds Rate via OMO, and commercial banks set the Prime Rate.',
        dataRows: [
          ['FOMC Open Market Ops', 'Buy Bonds = Big Bucks (Easy/Lower rates); Sell = Shrink (Tight)', 'Thinking Fed buying bonds raises interest rates'],
          ['Key Benchmark Rates', 'Discount=Fed-to-bank (set by Fed); Fed Funds=Bank-to-bank', 'Confusing Federal Funds Rate with commercial Prime Rate'],
          ['Monetary vs. Fiscal', 'Monetary=Fed (money/rates, fast); Fiscal=Congress/Pres (tax/spend)', 'Assigning tax brackets or federal budgets to the Federal Reserve'],
        ],
        retrieval: [
          'Use "Buy = Big Bucks, Sell = Shrink" to explain how FOMC open market operations alter bank reserves and interest rates.',
          'Contrast the Discount Rate, Federal Funds Rate, and Prime Rate.',
        ],
        transfer: 'Fed BUYS Treasuries = Injects Cash / Lowers Rates (Easy); Fed SELLS = Drains Cash / Raises Rates (Tight); Discount Rate = Set by Fed; Fiscal = Congress/President!',
        check: {
          prompt: 'When the Federal Open Market Committee (FOMC) wants to cool inflation by tightening the money supply and nudging interest rates upward, what open-market action does it execute?',
          choices: [
            'Sells U.S. Treasury securities',
            'Purchases Treasury bonds from primary dealers for cash',
            'Lowers the member-bank discount lending rate sharply',
            'Reduces federal income tax brackets through Congress',
          ],
          answerIndex: 0,
          rationale: 'Selling U.S. Treasury securities withdraws cash reserves from primary dealers and commercial banks, contracting the money supply and placing upward pressure on interest rates.',
        },
      },
      {
        heading: '1.5 Economic Indicators, Business Cycles, Inflation & Currency Risk',
        keyTerms: ['Expansion -> Peak -> Contraction -> Trough', 'Recession (2 Qtrs) vs. Depression (6 Qtrs)', 'Leading / Coincident / Lagging Indicators', 'CPI & Stagflation', 'Defensive vs. Cyclical Sectors', 'Strong Dollar vs. Weak Dollar'],
        content: 'The business cycle moves through four phases: Expansion (rising GDP/employment) -> Peak -> Contraction -> Trough. A Recession is defined on the SIE as 2 consecutive quarters (6 months) of declining real GDP; a Depression is 6 consecutive quarters (18 months). Leading indicators change BEFORE the economy turns (S&P 500 stock prices, building permits, new manufacturing orders, average weekly hours, M2 money supply); Coincident indicators move WITH the economy (GDP, industrial production, personal income, nonfarm payrolls); Lagging indicators confirm AFTER a turn (unemployment duration, corporate profits, prime rate, CPI inflation). Constant-dollar GDP adjusts for inflation (CPI measures consumer price inflation; Stagflation combines stagnant growth + high unemployment + high inflation). Defensive stocks (utilities, healthcare, consumer staples) resist downturns, while Cyclicals (autos, airlines, luxury) surge in expansions. A WEAK U.S. dollar boosts U.S. exports (cheaper abroad) and raises U.S. holders\' foreign-stock returns, while a STRONG dollar makes imports cheaper and hurts U.S. exporters.',
        examples: [
          'Classifying S&P 500 stock prices and residential building permits as Leading indicators versus corporate profits and average duration of unemployment as Lagging indicators.',
          'Explaining why a weakening U.S. dollar increases the dollar value of a U.S. investor\'s unhedged European ADR holdings.',
        ],
        nonExamples: [
          'Labeling Gross Domestic Product (GDP) as a Leading indicator—GDP is a Coincident indicator!',
          'Thinking a strong U.S. dollar helps U.S. exporters sell more goods overseas (a strong dollar makes U.S. exports MORE expensive for foreign buyers!).',
        ],
        misconception: 'Thinking unemployment rate is a Leading indicator—initial jobless claims are Leading, whereas duration of unemployment (and overall unemployment rate) is a LAGGING indicator!',
        dataRows: [
          ['Leading vs. Coincident vs. Lagging', 'Lead=S&P 500/permits; Coinc=GDP/income; Lag=CPI/profits/prime', 'Placing stock prices in Lagging or GDP in Leading'],
          ['Recession vs. Depression', 'Recession = 2 consecutive qtrs GDP drop; Depression = 6 qtrs', 'Using 1 quarter or 4 quarters for standard SIE recession rule'],
          ['Currency / Dollar Effects', 'Weak USD = Exports UP, Foreign ADRs UP; Strong USD = Imports cheaper', 'Thinking a strong dollar increases U.S. export competitiveness'],
        ],
        retrieval: [
          'Name three Leading, two Coincident, and two Lagging economic indicators tested on the SIE.',
          'How does a weakening U.S. dollar affect U.S. exporters and U.S. investors holding unhedged foreign ADRs?',
        ],
        transfer: 'Recession=2 Qtrs, Depression=6 Qtrs; S&P 500 & Permits = Leading; GDP = Coincident; Profits/Duration Unemp/CPI = Lagging; Weak Dollar boosts U.S. Exports!',
        check: {
          prompt: 'Which macroeconomic indicator is classified as a LEADING economic indicator because it typically shifts direction ahead of a broader business-cycle turning point?',
          choices: [
            'S&P 500 stock prices and building permits',
            'Average duration of national unemployment spells',
            'Quarterly corporate net earnings and prime bank rate',
            'Trailing Consumer Price Index for urban services',
          ],
          answerIndex: 0,
          rationale: 'Equity prices (S&P 500) and new housing building permits are forward-looking Leading indicators, whereas unemployment duration, corporate profits, prime rate, and CPI are Lagging indicators.',
        },
      },
    ],
  },
  {
    unit: 2,
    summary: 'Master every major SIE product class and its core risks: common/preferred equities, corporate/municipal/Treasury debt yields and duration, options payoffs and hedging, mutual funds/ETFs/UITs, annuities, DPPs, REITs, and structured products.',
    objective: 'Value equities, bonds, options, and packaged funds programmatically and match each security to its distinct risk profile (credit, interest-rate, call, purchasing-power, liquidity).',
    sections: [
      {
        heading: '2.1 Equity Securities (Common, Preferred, Warrants, Rights & ADRs)',
        keyTerms: ['Common Voting (Statutory vs. Cumulative)', 'Preemptive Rights vs. Warrants', 'Preferred (Cumulative/Callable/Convertible)', 'Liquidation Priority', 'ADRs (Currency Risk)', 'Forward & Reverse Stock Splits'],
        content: 'Common stock represents residual corporate ownership carrying voting rights (Statutory = 1 vote per share per board seat; Cumulative = total votes may be concentrated on one seat, benefiting SMALL shareholders!), limited liability, potential dividends, and lowest liquidation priority (Secured Debt -> Unsecured Debt/Debentures -> Subordinated Debt -> Preferred Stock -> Common Stock). Rights (preemptive) are SHORT-term (30–60 days) exercisable BELOW current market price so existing shareholders maintain proportionate ownership; Warrants are LONG-term (years) exercisable ABOVE market price at issuance, often bundled as bond "sweeteners." Preferred stock pays a fixed dividend (no voting rights, interest-rate sensitive like bonds!): Cumulative preferred requires all skipped ("in arrears") dividends paid before common receives a dime; Convertible preferred lets holders convert into common stock (Conversion Ratio = Par / Conversion Price). American Depositary Receipts (ADRs) trade in U.S. dollars on U.S. exchanges representing foreign shares, exposing U.S. investors to CURRENCY risk and foreign political risk without foreign voting control.',
        examples: [
          'Adjusting 200 shares at $60 after a 3-for-2 forward split: shares become 200 × (3/2) = 300 shares, price adjusts to $60 / (3/2) = $40, keeping total market value invariant at $12,000.',
          'Recognizing that cumulative voting lets a small shareholder pool all votes onto a single board candidate.',
        ],
        nonExamples: [
          'Confusing Rights (short-term, below market) with Warrants (long-term, above market at issue).',
          'Placing preferred stockholders ahead of corporate debenture bondholders in bankruptcy liquidation.',
        ],
        misconception: 'Thinking ADRs eliminate foreign currency risk because they trade in U.S. dollars—dividends and underlying foreign shares convert from foreign currency, so ADRs ALWAYS carry currency/exchange-rate risk!',
        dataRows: [
          ['Rights vs. Warrants', 'Rights=Short-term, BELOW market; Warrants=Long-term, ABOVE market', 'Swapping exercise price or expiration horizon of rights/warrants'],
          ['Liquidation Order', 'Secured Debt -> Debentures -> Subordinated -> Preferred -> Common', 'Placing Preferred stockholders ahead of Unsecured Bondholders'],
          ['Stock Split Invariance', 'Forward (3:2): more shares, lower price; Reverse (1:4): fewer, higher', 'Thinking a stock split changes total portfolio market value'],
        ],
        retrieval: [
          'Compare Rights and Warrants across time horizon, initial exercise price vs. market, and purpose.',
          'Recite the corporate bankruptcy liquidation priority order from first paid to last paid.',
        ],
        transfer: 'Rights=Short/Below, Warrants=Long/Above; Cumulative Voting helps SMALL holders; ADRs carry Currency Risk; Liquidation = Secured -> Unsecured -> Subordinated -> Preferred -> Common!',
        check: {
          prompt: 'Which corporate bankruptcy liquidation priority order correctly ranks claimants from FIRST paid to LAST paid?',
          choices: [
            'Secured debt -> Unsecured debt -> Preferred -> Common',
            'Common stock -> Preferred stock -> Unsecured debt -> Secured',
            'Preferred stock -> Secured debt -> Common stock -> Debentures',
            'Unsecured debentures -> Common stock -> Secured debt -> Preferred',
          ],
          answerIndex: 0,
          rationale: 'In corporate liquidation, creditors are paid strictly before equity owners: secured bondholders first, then unsecured/subordinated creditors, followed by preferred stockholders, and common stockholders last.',
        },
      },
      {
        heading: '2.2 Debt Securities, Bond Yield Seesaw, Treasuries & Tax-Equivalent Yield',
        keyTerms: ['Inverse Price-Yield Seesaw', 'Discount vs. Premium Yield Order', 'Current Yield & YTM/YTC', 'Municipal GO vs. Revenue Bonds', 'Tax-Equivalent Yield (TEY)', 'Treasury 1/32 Quotes & Duration'],
        content: 'Bond prices and interest rates move INVERSELY (the Bond Seesaw!): rising market rates push existing bond prices DOWN, and falling rates push prices UP. Longer-maturity and lower-coupon bonds have higher DURATION and greater price volatility! Memorize exact yield ordering: for a DISCOUNT bond (< $1,000), Nominal (Coupon) < Current Yield < YTM < YTC; for a PREMIUM bond (> $1,000), Nominal > Current Yield > YTM > YTC. Current Yield = Annual Interest / Market Price. U.S. Treasuries are quoted in 32nds of a point (e.g., 98-16 = 98.5% of $1,000 = $985.00), exempt from STATE/LOCAL tax (taxed federally): T-Bills (<= 1 yr, zero-coupon discount), T-Notes (2–10 yr, semiannual), T-Bonds (20–30 yr), and TIPS (inflation-adjusted principal!). Municipal bonds are exempt from FEDERAL income tax (and state tax if in-state; NEVER put munis inside an IRA!). Compare munis to taxable corporate bonds via Tax-Equivalent Yield: TEY = Muni Yield / (1 − Tax Bracket). General Obligation (GO) munis are backed by full faith/credit & property taxes (require voter approval); Revenue bonds are backed strictly by project user fees (tolls/airports — no voter approval needed). Investment-grade ratings are BBB−/Baa3 and above; BB+/Ba1 and below are High-Yield ("Junk").',
        examples: [
          'Computing Tax-Equivalent Yield for a 4.08% municipal bond held by an investor in the 32% federal tax bracket: 4.08% / (1 − 0.32) = 4.08% / 0.68 = 6.00% comparable corporate yield.',
          'Converting a Treasury bond quote of 102-08 to dollars: 102 + (8/32) = 102.25% × $1,000 = $1,022.50.',
        ],
        nonExamples: [
          'Recommending tax-free municipal bonds inside a tax-deferred IRA (wastes the tax exemption for lower yield!).',
          'Thinking a callable bond is called when interest rates RISE—issuers call bonds when interest rates FALL to refinance cheaper!',
        ],
        misconception: 'Assuming Yield to Call (YTC) is higher than Yield to Maturity (YTM) on a premium bond—on a premium bond, paying > $1,000 and getting $1,000 back EARLIER hurts the investor, making YTC the LOWEST yield!',
        dataRows: [
          ['Discount vs. Premium Seesaw', 'Discount: Nom < CY < YTM < YTC | Premium: Nom > CY > YTM > YTC', 'Placing YTC highest on a premium bond instead of lowest'],
          ['Tax Rules & TEY', 'Treasuries=Fed taxed only; Munis=Fed exempt; TEY = Muni/(1−Tax)', 'Putting tax-exempt municipal bonds inside an IRA'],
          ['GO vs. Revenue Munis', 'GO=Property tax + Voter approval; Revenue=User fees, no vote', 'Requiring voter referendum for self-supporting toll Revenue bonds'],
        ],
        retrieval: [
          'Calculate Current Yield on a 6% coupon bond trading at $800, and order its Nominal, CY, YTM, and YTC.',
          'Calculate Tax-Equivalent Yield on a 3.80% municipal bond for an investor in the 24% federal tax bracket.',
        ],
        transfer: 'Rates UP -> Prices DOWN; Long Maturity + Low Coupon = Max Volatility; Discount: Nom<CY<YTM<YTC; TEY = Muni / (1 − Tax); Treasuries = 1/32nd; Call risk hits when rates FALL!',
        check: {
          prompt: 'An investor in the 32% federal tax bracket compares a 4.08% tax-exempt municipal bond against taxable corporate bonds. What is the municipal bond\'s Tax-Equivalent Yield (TEY)?',
          choices: [
            '6.00%',
            '2.77% after reducing yield by thirty-two percent',
            '4.40% after adding thirty-two basis points flat',
            '8.16% by doubling the municipal coupon percentage',
          ],
          answerIndex: 0,
          rationale: 'Tax-Equivalent Yield = Muni Yield / (1 − Tax Bracket) = 4.08% / (1 − 0.32) = 4.08% / 0.68 = 6.00%, meaning a corporate bond must yield > 6.00% to beat this muni after federal taxes.',
        },
      },
      {
        heading: '2.3 Options Fundamentals (Calls, Puts, Breakeven, Intrinsic Value & Hedging)',
        keyTerms: ['Call (Right to Buy) vs. Put (Right to Sell)', 'Long = Right / Max Loss Premium', 'Short = Obligation / Max Gain Premium', 'Breakeven: Call-Up / Put-Down', 'Intrinsic Value vs. Time Value', 'Covered Call & Protective Put'],
        content: 'Each standard equity option controls 100 shares and is cleared/guaranteed by the Options Clearing Corporation (OCC); deliver the OCC Options Disclosure Document (ODD) at or before account approval. Four basic positions: (1) Long Call (bullish: right to BUY at strike; BE = Strike + Premium; Max Gain = UNLIMITED; Max Loss = Premium); (2) Short Call (bearish/neutral: obligation to SELL; BE = Strike + Premium; Max Gain = Premium; Max Loss = UNLIMITED if uncovered/naked!); (3) Long Put (bearish: right to SELL at strike; BE = Strike − Premium; Max Gain = (Strike − Premium) × 100; Max Loss = Premium); (4) Short Put (bullish/neutral: obligation to BUY; BE = Strike − Premium; Max Gain = Premium; Max Loss = (Strike − Premium) × 100). Option Premium = Intrinsic Value + Time Value: Calls are In-the-Money (ITM) when Market > Strike ("Call UP"); Puts are ITM when Market < Strike ("Put DOWN"); Intrinsic Value is NEVER negative! Hedging: Protective Put (Long Stock + Long Put) insures downside like an insurance policy; Covered Call (Long Stock + Short Call) generates income in a flat/mildly bullish market (BE = Stock Cost − Premium).',
        examples: [
          'Evaluating a Long 50 Call bought for 4 ($400): Breakeven = $54; if stock rises to $62, Intrinsic Value = $12, net profit = ($62 − $54) × 100 = $800.',
          'Evaluating a Long 50 Put bought for 3.50 ($350): Breakeven = $46.50; maximum possible gain (if stock falls to $0) = ($50 − $3.50) × 100 = $4,650.',
        ],
        nonExamples: [
          'Adding premium to strike when computing a Put breakeven—ALWAYS SUBTRACT premium for Puts ("Call UP, Put DOWN")!',
          'Claiming a Short Naked Put has unlimited loss—a stock cannot fall below $0, so Short Put max loss is capped at (Strike − Premium) × 100, whereas Short Naked CALL has truly UNLIMITED loss!',
        ],
        misconception: 'Thinking a Long Put has unlimited gain or a Short Put has unlimited loss—since stock price floors at $0, ONLY Long Call max gain and Short Naked Call max loss are unlimited!',
        dataRows: [
          ['Call vs. Put Breakeven', 'Call BE = Strike + Prem ("Call UP"); Put BE = Strike − Prem ("Put DOWN")', 'Adding premium to strike on a Put option'],
          ['Max Gain / Max Loss', 'Buyers: Max Loss=Prem; Short Naked Call: Max Loss=UNLIMITED', 'Saying Short Put has unlimited loss (floored at $0!)'],
          ['Hedging Pairs', 'Protective Put=Long Stock+Long Put; Covered Call=Long Stock+Short Call', 'Selling a covered call expecting downside crash protection'],
        ],
        retrieval: [
          'Compute Breakeven, Max Gain, and Max Loss for: (a) Long 1 XYZ Jan 60 Call @ 5, and (b) Short 1 XYZ Jan 40 Put @ 3.',
          'Which single option strategy protects a long stock position against a severe market crash?',
        ],
        transfer: 'Call UP (Strike + Prem), Put DOWN (Strike − Prem); Buyers = Right / Max Loss Premium; Sellers = Obligation / Max Gain Premium; ONLY Naked Short Call has Unlimited Loss!',
        check: {
          prompt: 'An investor buys 1 ABC Oct 50 Put at a premium of 3.50 ($350). What is the investor\'s breakeven stock price at expiration?',
          choices: [
            '$46.50',
            '$53.50 found by adding premium to strike price',
            '$50.00 equal to the exact option exercise strike',
            '$43.00 found by subtracting double the premium',
          ],
          answerIndex: 0,
          rationale: 'Put Breakeven = Strike Price − Premium ("Put Down"): $50.00 − $3.50 = $46.50; the stock must fall below $46.50 at expiration for the long put buyer to profit.',
        },
      },
      {
        heading: '2.4 Investment Companies (Mutual Funds, ETFs, Closed-End Funds & UITs)',
        keyTerms: ['Open-End Mutual Fund (NAV / POP)', 'POP = NAV / (1 − Sales Charge)', 'Share Classes A/B/C & Breakpoints', 'Forward Pricing (4:00 PM ET)', 'ETF vs. Closed-End Fund', 'Unit Investment Trust (UIT)'],
        content: 'The Investment Company Act of 1940 classifies investment companies into three groups: Face-Amount Certificates, Unit Investment Trusts (UITs — fixed, unmanaged portfolio of securities with redeemable units and NO board of directors), and Management Companies (Open-End Mutual Funds and Closed-End Funds). Open-end mutual funds continuously issue and redeem shares directly with the fund at forward-priced NAV calculated once daily at 4:00 PM ET; Public Offering Price (POP) = NAV / (1 − Sales Charge %), with FINRA maximum sales charge of 8.5% (no-load funds have 0% load and <= 0.25% 12b-1 fee). Share Classes: Class A (front-end load, lowest ongoing 12b-1, offers Rights of Accumulation & 13-month Letters of Intent [backdatable 90 days] for Breakpoints—breakpoint sales are strictly PROHIBITED!); Class B (back-end CDSC declining to 0%, converts to Class A); Class C (level annual 12b-1 fee, best for short holding horizons). Closed-End Funds issue a fixed number of shares once via IPO and trade intraday on exchanges at a premium or discount to NAV. ETFs trade intraday on exchanges (can be bought on margin/sold short!), track indexes passively with low expense ratios, and stay tightly near NAV via creation/redemption units.',
        examples: [
          'Calculating Public Offering Price when NAV is $19.00 and front-end sales charge is 5%: POP = $19.00 / (1 − 0.05) = $19.00 / 0.95 = $20.00.',
          'Explaining why a Letter of Intent (LOI) lasts 13 months (and may be backdated up to 90 days) to help a Class A investor qualify for a breakpoint discount.',
        ],
        nonExamples: [
          'Calculating POP by multiplying NAV × 1.05 ($19.95 instead of exact $20.00!)—sales charge is ALWAYS a percentage of POP, NEVER a markup on NAV!',
          'Encouraging a client to buy $49,000 of Class A shares when a lower sales-charge breakpoint begins at $50,000 (illegal "breakpoint sale"!).',
        ],
        misconception: 'Thinking open-end mutual funds can be bought on margin on day one or sold short—new mutual fund purchases require full cash payment (marginable only after 30 days!) and cannot be sold short, unlike ETFs and closed-end funds!',
        dataRows: [
          ['Open-End vs. Closed-End vs. ETF', 'Open=NAV 4PM; Closed=Fixed/Exchange prem-disc; ETF=Intraday/Margin', 'Saying open-end mutual funds trade intraday at market premiums'],
          ['Mutual Fund POP & Loads', 'POP = NAV / (1 − SC%); Max load 8.5%; No-load 12b-1 <= 0.25%', 'Computing POP as NAV × (1 + SC%) instead of NAV / (1 − SC%)'],
          ['Share Classes & LOI', 'A=Front/Long-term/Breakpoints; C=Level/Short-term; LOI=13m (90d back)', 'Recommending Class A just below a breakpoint threshold'],
        ],
        retrieval: [
          'Compute the Public Offering Price (POP) for a mutual fund with NAV $23.50 and a 6% front-end sales charge.',
          'Contrast Open-End Mutual Funds, Closed-End Funds, ETFs, and Unit Investment Trusts (UITs).',
        ],
        transfer: 'POP = NAV / (1 − SC%); FINRA Max Load = 8.5%; LOI = 13 months (90-day backdate); UIT = Fixed Unmanaged; ETF = Intraday + Margin/Short; Open-End = 4 PM Forward Pricing!',
        check: {
          prompt: 'An open-end mutual fund has a Net Asset Value (NAV) of $19.00 per share and a 5% front-end sales charge. What is its Public Offering Price (POP)?',
          choices: [
            '$20.00',
            '$19.95 found by multiplying NAV by one point zero five',
            '$18.05 found by subtracting five percent from NAV',
            '$24.00 found by adding five flat dollars per share',
          ],
          answerIndex: 0,
          rationale: 'Public Offering Price (POP) = NAV / (1 − Sales Charge %) = $19.00 / (1 − 0.05) = $19.00 / 0.95 = $20.00 (the $1.00 charge equals 5% of the $20.00 offering price).',
        },
      },
      {
        heading: '2.5 Annuities, DPPs, REITs, Money Market, Structured Products & Risks',
        keyTerms: ['Fixed vs. Variable Annuity', 'Separate Account & 59.5 Penalty', 'Direct Participation Program (DPP)', 'REIT (90% Income Payout)', 'Money Market (<= 397d / High Liquidity)', 'Systematic vs. Unsystematic Risk'],
        content: 'Fixed annuities are insurance contracts (NOT securities!) where the insurer guarantees principal/rate in its general account (exposing the owner to purchasing-power/inflation risk). Variable annuities ARE securities (require FINRA + state insurance license!) invested in a Separate Account subaccounts where the INVESTOR bears investment risk; earnings grow tax-deferred, withdrawals before age 59½ incur a 10% IRS penalty + ordinary income tax on LIFO earnings, and annuitization converts accumulation units into fixed-number annuity units whose payout fluctuates with AIR (Assumed Interest Rate). Real Estate Investment Trusts (REITs) pass through at least 90% of taxable income to investors (75% assets/income in real estate) and trade liquidly on exchanges (unlike illiquid Direct Participation Programs [DPPs / Limited Partnerships], where General Partners have unlimited liability and Limited Partners enjoy pass-through income/losses with limited liability!). Money market instruments (T-bills, commercial paper <= 270 days exempt from 1933 registration, banker\'s acceptances, negotiable CDs >= $100k) offer ultra-high liquidity and safety. Systematic (market) risk CANNOT be diversified away (interest-rate, inflation, market risk); Unsystematic (business/credit) risk CAN be reduced through diversification.',
        examples: [
          'Distinguishing a Variable Annuity (security, Separate Account, investor investment risk) from a Fixed Annuity (insurance product, General Account, insurer guarantee).',
          'Recognizing that a REIT must distribute >= 90% of net taxable income to avoid corporate-level taxation, and passes through INCOME ONLY (unlike DPPs which pass through both income and losses!).',
        ],
        nonExamples: [
          'Claiming diversification eliminates systematic interest-rate or market risk (diversification reduces ONLY unsystematic/business risk!).',
          'Stating that REITs pass through tax losses to individual shareholders like a Limited Partnership DPP.',
        ],
        misconception: 'Thinking variable annuity withdrawals are taxed at lower long-term capital gains rates—ALL annuity earnings withdrawals are taxed as ORDINARY INCOME (LIFO basis: earnings out first)!',
        dataRows: [
          ['Fixed vs. Variable Annuity', 'Fixed=Insurance/Gen Acct; Variable=Security/Separate Acct/LIFO Ord Inc', 'Calling a Fixed Annuity a security or taxing earnings as cap gains'],
          ['REIT vs. DPP', 'REIT: >=90% income payout, liquid, NO loss pass-through; DPP: illiquid, losses OK', 'Saying REITs pass through tax losses like limited partnerships'],
          ['Systematic vs. Unsystematic', 'Systematic=Market/Inflation/Rate (non-diversifiable); Unsys=Business', 'Claiming holding 30 stocks eliminates systematic market risk'],
        ],
        retrieval: [
          'Contrast Fixed Annuities and Variable Annuities across regulatory status, account type, investment risk, and tax treatment.',
          'How do REITs and DPPs differ in liquidity and pass-through of tax losses?',
        ],
        transfer: 'Variable Annuity = Security + Separate Account + Ordinary Income (LIFO) + 59½ Penalty; REIT = 90% Income (NO losses!); Commercial Paper <= 270d; Diversification cuts UNSYSTEMATIC risk only!',
        check: {
          prompt: 'Which type of investment risk CANNOT be eliminated by diversifying a portfolio across dozens of unrelated domestic stocks and industries?',
          choices: [
            'Systematic (market) risk',
            'Company-specific business management failure risk',
            'Single-issuer corporate bond credit default risk',
            'Concentrated single-factory fire and supply risk',
          ],
          answerIndex: 0,
          rationale: 'Systematic risk (broad market, macroeconomic, interest-rate, and inflation risk) affects the entire financial system and cannot be eliminated through standard equity diversification.',
        },
      },
    ],
  },
  {
    unit: 3,
    summary: 'Master securities order execution, the current SEC T+1 settlement cycle (May 2024!), Reg T 50% margin and 25%/30% maintenance calls, account registrations and retirement plans, prohibited trading practices, and FinCEN AML/CTR/SAR rules.',
    objective: 'Select accurate order types, compute T+1 settlement/ex-dividend dates and Reg T maintenance thresholds, match customer account registrations, and detect prohibited activities and AML red flags.',
    sections: [
      {
        heading: '3.1 Order Types, Bid/Ask Quotes & Execution Mechanics',
        keyTerms: ['Bid (Customer Sells) vs. Ask (Customer Buys)', 'Market Order (Guaranteed Execution)', 'Limit Order (Guaranteed Price)', 'Stop Order (Trigger -> Market)', 'Stop-Limit Order', 'SLOBS / BLISS Placement Rule'],
        content: 'Market makers quote a BID (highest price dealer will buy / customer SELLS at Bid) and an ASK/Offer (lowest price dealer will sell / customer BUYS at Ask); the gap is the Spread. Order types: (1) Market Order guarantees immediate EXECUTION, NOT price; (2) Limit Order guarantees PRICE or better (Buy Limit at/below limit; Sell Limit at/above limit), NOT execution; (3) Stop ("Stop-Loss") Order sits dormant until touched/passed by a trigger trade, then converts into a MARKET order (Buy Stop above market protects SHORT positions; Sell Stop below market protects LONG positions); (4) Stop-Limit converts into a LIMIT order upon trigger (no price surprise, but risks non-execution in a gap!). Master the classic placement grid "SLoBS over BLiSS": Sell Limit & Buy Stop go ABOVE current market; Buy Limit & Sell Stop go BELOW current market! Time qualifiers: Day orders expire at market close; Good-Til-Canceled (GTC) stay open until filled/canceled; Fill-or-Kill (FOK) demands immediate complete fill or cancel; All-or-None (AON) demands full size but NOT immediate.',
        examples: [
          'Using SLoBS / BLiSS for a stock trading at $50: a Sell Stop at $46 sits BELOW market to protect a long position, whereas a Buy Stop at $54 sits ABOVE market to cap loss on a short sale.',
          'Recognizing that a Sell Stop $45 becomes a Market order once a trade prints at or below $45, potentially executing at $44.70 if price gaps lower.',
        ],
        nonExamples: [
          'Placing a Buy Limit order ABOVE the current market price (executes immediately as a market order rather than resting!).',
          'Promising a client that a Sell Stop order guarantees execution at the exact stop price.',
        ],
        misconception: 'Thinking a Stop order guarantees execution AT the stop price—a Stop order triggers a MARKET order once touched, so in a fast gap it can fill significantly worse than the trigger price!',
        dataRows: [
          ['SLoBS / BLiSS Grid', 'ABOVE market: Sell Limit & Buy Stop | BELOW: Buy Limit & Sell Stop', 'Placing a Sell Stop above market or Buy Stop below market'],
          ['Market vs. Limit vs. Stop', 'Market=Sure fill; Limit=Sure price; Stop=Trigger->Market', 'Claiming a Stop order guarantees exact execution price'],
          ['Bid vs. Ask Spread', 'Customer BUYS at Ask (higher); Customer SELLS at Bid (lower)', 'Reversing Bid and Ask from the retail customer perspective'],
        ],
        retrieval: [
          'Use "SLoBS over BLiSS" to place all four pending orders relative to a stock trading at $80.',
          'Compare a Sell Stop $75 with a Sell Stop $75 Limit $74 if the stock gaps overnight to $72.',
        ],
        transfer: 'SLoBS (Sell Limit, Buy Stop) ABOVE market; BLiSS (Buy Limit, Sell Stop) BELOW market; Customer Buys at Ask, Sells at Bid; Stop -> Market Order!',
        check: {
          prompt: 'Which pending order is placed ABOVE the current market price to limit potential upside losses on an existing SHORT stock position?',
          choices: [
            'Buy Stop order',
            'Sell Stop order triggered below current market price',
            'Buy Limit order resting below current market price',
            'All-or-None market order filled immediately at bid',
          ],
          answerIndex: 0,
          rationale: 'Under SLoBS/BLiSS, a Buy Stop sits ABOVE current market price (protecting a short seller by triggering a market buy order if the stock rallies up to the stop price).',
        },
      },
      {
        heading: '3.2 T+1 Settlement (May 2024 SEC Rule), Ex-Dividend Dates & Proxies',
        keyTerms: ['T+1 Regular-Way Settlement', 'Cash Settlement (Same Day T+0)', 'DERP Dividend Sequence', 'Ex-Dividend Date = Record Date (T+1!)', 'Reg T Payment (T+3 / S+2)', 'Corporate Proxies'],
        content: 'CRITICAL MODERN SIE RULE: Effective May 28, 2024, SEC Rule 15c6-1 shortened regular-way settlement for corporate equities, corporate bonds, municipal bonds, and ETFs from T+2 to T+1 (ONE business day after trade date — matching U.S. Treasuries and listed options, which also settle T+1!). Cash settlement settles the SAME business day (T+0, requires seller/buyer agreement). Because regular-way trades now settle T+1, the Ex-Dividend Date for cash dividends shifted to the SAME DAY AS THE RECORD DATE (must buy the stock at least 1 business day BEFORE the Record Date to settle on Record Date and receive the dividend — remember DERP: Declaration -> Ex-Date [= Record Date under T+1!] -> Record Date -> Payable Date; for large stock dividends >= 25%, Ex-Date is the business day AFTER Payable Date!). Under Federal Reserve Regulation T, customer cash payment is due no later than S+2 (two business days after settlement = T+3 under T+1!); failing to pay triggers a 90-day frozen-account restriction (must have cash on hand BEFORE buying!).',
        examples: [
          'Computing regular-way T+1 settlement for an equity trade executed on Friday: skips weekend -> settles Monday (next business day!).',
          'Determining Ex-Dividend Date under T+1 when the Board sets Record Date as Thursday, June 12: Ex-Dividend Date is ALSO Thursday, June 12 (last day to buy with dividend is Wednesday, June 11!).',
        ],
        nonExamples: [
          'Using outdated T+2 regular-way settlement for U.S. stocks or corporate/municipal bonds (SEC moved to T+1 in May 2024!).',
          'Allowing a customer who triggered a Reg T freeriding violation to keep buying stocks without cash upfront during the 90-day freeze.',
        ],
        misconception: 'Still using T+2 settlement or setting Ex-Date 1 business day BEFORE Record Date—since May 28, 2024, regular-way U.S. equity/bond settlement is T+1 and the cash Ex-Dividend Date equals the Record Date!',
        dataRows: [
          ['Regular-Way vs. Cash', 'Regular-Way (Stocks/Corp/Muni/Treas/Options) = T+1; Cash = Same Day', 'Using legacy T+2 settlement for regular-way U.S. equities'],
          ['Ex-Dividend under T+1', 'Cash div Ex-Date = Record Date (buy T-1 before Record); >=25% = Pay+1', 'Setting regular cash Ex-Date two days before Record Date'],
          ['Reg T Payment & Freeze', 'Payment due S+2 (T+3 under T+1); Freeriding -> 90-day cash-in-advance', 'Treating Reg T freeze as a permanent account closure'],
        ],
        retrieval: [
          'Under current SEC T+1 settlement, if a stock trades on Tuesday (no holidays), when does it settle, and when is the Ex-Dividend Date for a Friday Record Date?',
          'What is the consequence of a customer buying and selling a stock in a cash account without paying for it (freeriding)?',
        ],
        transfer: 'T+1 = Regular-Way for Stocks, Corp/Muni/Treasury Bonds & Options; Cash = Same Day; T+1 Ex-Dividend Date = Record Date; Freeriding = 90-day cash-upfront freeze!',
        check: {
          prompt: 'Under current SEC Rule 15c6-1, what is the regular-way settlement cycle for secondary-market trades in U.S. corporate stocks, corporate bonds, and municipal bonds?',
          choices: [
            'T+1 (one business day after trade)',
            'T+2 (two business days after trade date)',
            'T+3 (three business days after trade date)',
            'T+5 (five calendar days after trade date)',
          ],
          answerIndex: 0,
          rationale: 'Effective May 28, 2024, SEC Rule 15c6-1 established T+1 (one business day after trade date) as the regular-way settlement cycle for equities, corporate bonds, municipal bonds, Treasuries, and options.',
        },
      },
      {
        heading: '3.3 Cash vs. Margin Accounts (Reg T 50%, Maintenance & Short Selling)',
        keyTerms: ['Reg T 50% Initial Margin', 'FINRA $2,000 Minimum Equity', 'Long Maintenance 25% (Debit/0.75)', 'Short Maintenance 30% (Credit/1.30)', 'Hypothecation & Loan Consent', 'Short Selling (Locate & Unlimited Risk)'],
        content: 'In a Cash Account, customers pay 100% for purchases (no borrowing, no short selling). In a Margin Account, customers borrow from the broker-dealer by signing a Credit Agreement (interest terms) and Hypothecation Agreement (pledging securities as collateral; optional Loan Consent Agreement lets the firm lend shares to short sellers; rehypothecation is capped at 140% of customer debit balance!). Federal Reserve Regulation T sets Initial Margin at 50% (FINRA minimum initial equity deposit is $2,000, or 100% of purchase if under $2,000). Formulas: Long Equity = Market Value − Debit Balance; Short Equity = Credit Balance − Market Value. FINRA Rule 4210 Maintenance Margin minimums: Long account >= 25% equity -> Maintenance Call triggers if Market Value drops below Debit / 0.75; Short account >= 30% equity -> Maintenance Call triggers if Market Value rises above Credit / 1.30! Special Memorandum Account (SMA) preserves excess equity (Buying Power = 2 × SMA) even if stock subsequently falls. Short selling requires locating borrowable shares under Reg SHO, carries UNLIMITED loss potential, and requires the short seller to pay any dividends owed to the lender.',
        examples: [
          'Computing Long Maintenance Call price on a $30,000 purchase with $15,000 debit: MV = $15,000 / 0.75 = $20,000 (at $20,000, equity is $5,000 = 25% of $20,000!).',
          'Computing Short Maintenance Call price on a short sale with $26,000 total credit balance: MV = $26,000 / 1.30 = $20,000 (at $20,000, equity is $6,000 = 30% of $20,000!).',
        ],
        nonExamples: [
          'Allowing a customer to short sell stocks inside a Cash Account or an IRA (short selling requires a Margin Account!).',
          'Assuming the Loan Consent Agreement is mandatory to open a margin account—Credit & Hypothecation are mandatory, whereas Loan Consent is OPTIONAL!',
        ],
        misconception: 'Thinking a customer buying $1,600 of stock on margin deposits $2,000—the FINRA $2,000 minimum never exceeds 100% of the purchase price, so on a $1,600 purchase the required deposit is $1,600 (100%)!',
        dataRows: [
          ['Reg T & Maintenance', 'Init=50% ($2k min); Long Maint=25% (Debit/0.75); Short=30% (Credit/1.30)', 'Dividing short credit by 0.70 instead of 1.30'],
          ['Margin Agreements', 'Credit + Hypothecation = Mandatory; Loan Consent = OPTIONAL; 140% rehyp', 'Calling Loan Consent mandatory to open a margin account'],
          ['Short Sale Mechanics', 'Margin account + Reg SHO locate; Unlimited risk; Short pays dividends', 'Letting a short seller receive dividends instead of paying them'],
        ],
        retrieval: [
          'Compute the Long Maintenance Call market value for a $15,000 debit balance and the Short Maintenance Call market value for a $26,000 credit balance.',
          'Which margin agreement is optional, and what is the 140% rehypothecation ceiling?',
        ],
        transfer: 'Reg T = 50% ($2k min, max 100% of buy); Long Call = Debit / 0.75; Short Call = Credit / 1.30; Loan Consent = Optional; Short Seller PAYS dividends!',
        check: {
          prompt: 'A customer buys $30,000 of marginable equity on 50% Reg T margin ($15,000 debit balance). Below what total market value will a FINRA 25% maintenance call trigger?',
          choices: [
            '$20,000',
            '$18,750 found by adding twenty-five percent to debit',
            '$22,500 found by multiplying purchase price by seventy-five percent',
            '$11,250 found by multiplying debit balance by seventy-five percent',
          ],
          answerIndex: 0,
          rationale: 'FINRA Rule 4210 requires at least 25% maintenance equity in long margin accounts: Minimum Market Value = Debit / 0.75 = $15,000 / 0.75 = $20,000 ($5,000 equity / $20,000 = 25%).',
        },
      },
      {
        heading: '3.4 Customer Account Registrations, Retirement Plans & Education Accounts',
        keyTerms: ['JTWROS vs. JTIC', 'Transfer on Death (TOD)', 'UGMA/UTMA Custodial Rules', 'Traditional vs. Roth IRA & RMDs', '401(k) & 403(b) ERISA', '529 Plans & Coverdell ESA'],
        content: 'Joint Accounts: Joint Tenants with Right of Survivorship (JTWROS — equal shares, deceased owner\'s share passes automatically to surviving owner bypassing probate) vs. Tenants in Common (JTIC — unequal shares allowed, deceased owner\'s fractional share passes to their ESTATE!). Transfer on Death (TOD) passes individual assets directly to named beneficiaries avoiding probate. Custodial UGMA/UTMA accounts hold irrevocable gifts for ONE minor + ONE custodian (uses minor\'s SSN; NO margin, NO shorting, NO uncovered options; control transfers to minor at state age of majority!). Retirement Plans: Traditional IRA offers potentially tax-deductible contributions, tax-deferred growth, ordinary-income taxation on withdrawal, and Required Minimum Distributions (RMDs starting at age 73 under SECURE 2.0!); Roth IRA uses after-tax contributions, tax-free qualified withdrawals (age 59½ + 5-year rule), and ZERO lifetime RMDs! Qualified employer plans (401(k) for private employers; 403(b) for nonprofits/schools) follow ERISA vesting/nondiscrimination rules (unlike non-qualified deferred comp!). 529 College Savings Plans feature after-tax state-sponsored contributions, high limits, tax-free qualified education withdrawals (college + up to $10k/yr K-12 tuition + $10k lifetime student loan + limited Roth IRA rollover!), and owner retains control vs. Coverdell ESA ($2,000/yr cap, income phase-outs, must use by age 30).',
        examples: [
          'Distinguishing JTIC (fractional ownership passing to deceased tenant\'s estate) from JTWROS (equal ownership passing directly to surviving co-owner).',
          'Recognizing that a UGMA custodian may NOT open a margin account or write naked call options inside the minor\'s custodial account.',
        ],
        nonExamples: [
          'Allowing two parents to serve jointly as co-custodians for two children inside one single UGMA account (strictly 1 minor, 1 custodian per account!).',
          'Claiming Roth IRAs require original owners to take Required Minimum Distributions at age 73 (Roth IRAs have NO lifetime RMDs!).',
        ],
        misconception: 'Thinking a 529 plan beneficiary owns the money at age 18 like UGMA—in a 529 plan, the ACCOUNT OWNER (parent/grandparent) keeps permanent control and can change beneficiaries to another qualifying family member!',
        dataRows: [
          ['JTWROS vs. JTIC', 'JTWROS=Equal -> Survivor; JTIC=Unequal OK -> Deceased\'s Estate', 'Sending a JTWROS decedent\'s share to probate estate'],
          ['UGMA/UTMA Rules', '1 minor + 1 custodian; Irrevocable; Minor SSN; NO margin/naked opt', 'Using parent\'s SSN or allowing margin in a UGMA account'],
          ['Trad IRA vs. Roth vs. 529', 'Trad=RMD age 73; Roth=Tax-free/NO RMD; 529=Owner control/High cap', 'Saying Coverdell ESA allows $50k/yr (capped at $2,000/yr!)'],
        ],
        retrieval: [
          'Compare JTWROS and JTIC on ownership percentages and what happens upon one owner\'s death.',
          'Contrast Traditional IRA, Roth IRA, UGMA/UTMA, and 529 plans on taxes, RMDs, and account control.',
        ],
        transfer: 'JTWROS = Survivor; JTIC = Estate; UGMA = 1 Minor/1 Custodian/Irrevocable/NO Margin; Roth = Tax-Free + NO RMD; Trad IRA RMD = Age 73; Coverdell = $2k/yr!',
        check: {
          prompt: 'In which joint brokerage account registration may co-owners hold unequal percentages (such as 70% and 30%), with a deceased owner\'s share passing to their estate rather than the surviving co-owner?',
          choices: [
            'Tenants in Common (JTIC)',
            'Joint Tenants with Right of Survivorship (JTWROS)',
            'Individual Transfer on Death (TOD) beneficiary account',
            'Uniform Transfers to Minors (UTMA) custodial account',
          ],
          answerIndex: 0,
          rationale: 'Tenants in Common (JTIC) permits unequal fractional ownership interests and directs a deceased tenant\'s share into their probate estate instead of automatically to the surviving co-owner.',
        },
      },
      {
        heading: '3.5 Prohibited Trading Activities & Anti-Money Laundering (BSA / CTR / SAR)',
        keyTerms: ['Insider Trading (Tipper & Tippee)', 'Front-Running & Churning', 'Wash Sales & Painting the Tape', 'Freeriding & Backing Away', 'AML 3 Stages (Placement/Layering/Integration)', 'CTR (> $10,000) & SAR (>= $5,000)'],
        content: 'SIE heavily tests market manipulation and customer abuses: Insider Trading (trading on Material Non-Public Information in breach of fiduciary duty—BOTH tipper and tippee face treble 3x civil penalties + criminal fines/prison under ITSFEA!); Front-Running (broker trading ahead of a large known block customer order); Churning (excessive trading solely to generate commissions); Painting the Tape / Matched Orders / Wash Trades (fictitious volume creating false activity); Backing Away (market maker refusing to honor its firm quote); Freeriding (buying and selling in a cash account without paying); Selling Dividends (urging mutual fund purchase right before ex-date); Guaranteeing against loss or sharing in customer profits/losses without written firm/client approval & proportional capital! Under the Bank Secrecy Act (BSA) and USA PATRIOT Act, firms maintain a Customer Identification Program (CIP — Name, DOB, Physical Address, Tax ID/SSN), check OFAC SDN blocked lists, file Currency Transaction Reports (CTRs) within 15 days for cash transactions > $10,000 in one day, and file confidential Suspicious Activity Reports (SARs) within 30 days for suspicious transactions >= $5,000 (NEVER tip off the client!). Three AML stages: Placement (cash enters system) -> Layering (complex transfers hide trail) -> Integration (laundered funds appear legitimate).',
        examples: [
          'Detecting "structuring" (smurfing) when a client deposits $9,500 cash on Monday and $9,400 cash on Tuesday to evade the > $10,000 CTR threshold -> file a confidential SAR within 30 days without alerting the client!',
          'Distinguishing Front-Running (trading ahead of a customer\'s market-moving block order) from Churning (excessive turnover in a discretionary account for commissions).',
        ],
        nonExamples: [
          'Telling a suspicious client "We just filed a FinCEN SAR on your wire transfers" (strictly illegal tipping off!).',
          'Accepting a P.O. Box alone as the sole residential address for CIP identity verification (CIP requires a physical residential/business street address!).',
        ],
        misconception: 'Thinking a Currency Transaction Report (CTR) is triggered at $10,000 even—a CTR is required for cash transactions STRICTLY GREATER THAN $10,000 ($10,000.01+); structuring deposits just below $10,000 triggers a SAR!',
        dataRows: [
          ['Market Abuses', 'Front-running=ahead of block; Churning=excessive trades; Backing away=dishonor quote', 'Confusing front-running with freeriding in a cash account'],
          ['AML Thresholds', 'CTR: cash > $10,000 (15d); SAR: suspicious >= $5,000 (30d, NO tip-off!)', 'Filing a CTR for a $10,000 wire transfer (CTR = CASH only!)'],
          ['3 Stages of Money Laundering', 'Placement (cash in) -> Layering (obscure trail) -> Integration (clean)', 'Reversing Layering and Integration in AML sequencing'],
        ],
        retrieval: [
          'Distinguish the dollar threshold, filing deadline, and transaction type for a CTR versus a SAR.',
          'Define Front-Running, Churning, Backing Away, and Insider Trading (tipper/tippee penalties).',
        ],
        transfer: 'CTR = Cash > $10k (15 days); SAR = Suspicious >= $5k (30 days, NEVER tell client!); AML = Placement -> Layering -> Integration; CIP = Name, DOB, Physical Address, SSN/TIN!',
        check: {
          prompt: 'Within how many calendar days must a broker-dealer file a confidential Suspicious Activity Report (SAR) with FinCEN after detecting suspected structuring or money laundering of $5,000 or more?',
          choices: [
            '30 calendar days (without tipping off the customer)',
            '15 business days after mailing a copy to the customer',
            '90 calendar days during the annual compliance audit',
            '60 calendar days after asking the customer to explain',
          ],
          answerIndex: 0,
          rationale: 'FinCEN requires broker-dealers to file a SAR within 30 calendar days of detecting suspicious activity of $5,000 or more (60 days if no suspect identified) and strictly prohibits disclosing the filing to the customer.',
        },
      },
    ],
  },
  {
    unit: 4,
    summary: 'Master FINRA licensing and registration (Form U4/U5, CRD, BrokerCheck, Statutory Disqualification), Continuing Education and MQP, Outside Business Activities vs. Private Securities Transactions, the $100 gift limit, MSRB G-37, and customer dispute resolution.',
    objective: 'Apply FINRA registration, disclosure, gift/political-contribution, communication, and arbitration rules cleanly to real-world broker-dealer supervision scenarios.',
    sections: [
      {
        heading: '4.1 Registration, Form U4/U5, CRD, BrokerCheck & Statutory Disqualification',
        keyTerms: ['Form U4 (Registration / 30d Update)', 'Form U5 (Termination / 30d Filing)', 'CRD & FINRA BrokerCheck', 'Fingerprinting (Rule 17f-2)', 'Statutory Disqualification (10-Yr Felony)', 'SIE 4-Year Validity'],
        content: 'Every associated person engaging in securities business registers via Form U4 in the Central Registration Depository (CRD), disclosing 10 years of employment history, 5 years of residency, criminal/regulatory history, bankruptcies/liens, and outside businesses (Form U4 updates must be filed within 30 days—and within 10 days for a statutory disqualification!). Upon termination, the firm MUST file Form U5 within 30 calendar days stating the exact reason for termination and provide a copy to the former representative; FINRA retains jurisdiction over a terminated rep for 2 YEARS! The public inspects rep backgrounds via FINRA BrokerCheck. Under SEC Rule 17f-2, virtually all partners, officers, directors, and employees handling funds/securities/books must be fingerprinted. Statutory Disqualification bars association for ANY felony conviction (or securities-related misdemeanor!) within the past 10 YEARS, SEC/FINRA expulsion/suspension, or willful false statements on Form U4. Note: passing the SIE exam alone remains valid for 4 YEARS (you still need a firm-sponsored top-off like Series 7 or 6 to transact business!).',
        examples: [
          'Recognizing that a non-securities felony (such as felony DUI) 6 years ago triggers Statutory Disqualification because ANY felony within 10 years disqualifies!',
          'Noting that a broker-dealer must submit Form U5 within 30 days of a rep leaving and send a copy directly to the departing representative.',
        ],
        nonExamples: [
          'Thinking a non-financial misdemeanor (like a minor speeding ticket 3 years ago) triggers Statutory Disqualification (ONLY securities/money-related misdemeanors or ANY felony within 10 years qualify!).',
          'Assuming passing the SIE exam alone lets a candidate solicit customer stock trades immediately without a top-off license.',
        ],
        misconception: 'Thinking a terminated rep can avoid FINRA disciplinary action by resigning—FINRA retains full regulatory jurisdiction for 2 full years after Form U5 termination!',
        dataRows: [
          ['Form U4 vs. Form U5', 'U4=Register (update 30d / 10d SD); U5=Terminate (file within 30d)', 'Giving 60 days to file Form U5 after termination'],
          ['Statutory Disqualification', 'ANY felony OR securities-related misdemeanor within 10 years', 'Disqualifying for a minor non-financial misdemeanor'],
          ['SIE & Post-U5 Windows', 'SIE valid 4 years; FINRA post-U5 jurisdiction = 2 years', 'Thinking SIE alone authorizes soliciting retail orders'],
        ],
        retrieval: [
          'Compare Form U4 and Form U5 filing deadlines, and state how long FINRA retains jurisdiction after a rep leaves.',
          'Which criminal convictions within the past 10 years trigger Statutory Disqualification?',
        ],
        transfer: 'U4=Hire (30d update / 10d SD); U5=Fire/Quit (30d file); FINRA retains jurisdiction 2 years; SD = ANY felony OR financial misdemeanor within 10 years; SIE valid 4 years!',
        check: {
          prompt: 'Within how many calendar days must a FINRA member firm file Form U5 with the CRD after terminating a registered representative\'s employment?',
          choices: [
            '30 calendar days',
            '10 business days prior to notice',
            '90 calendar days after exit interview',
            '180 calendar days during annual audit',
          ],
          answerIndex: 0,
          rationale: 'FINRA requires member firms to file Form U5 within 30 calendar days of termination and provide a copy to the former representative; FINRA retains jurisdiction for 2 years.',
        },
      },
      {
        heading: '4.2 Continuing Education (Regulatory & Firm Elements) & MQP',
        keyTerms: ['Annual Regulatory Element (Dec 31)', 'Firm Element (Annual Training Plan)', 'CE Inactive Status (No Compensation!)', 'MQP (Maintaining Qualifications Program — 5 Yr)'],
        content: 'Under modernized FINRA Rule 1240, Continuing Education (CE) has two mandatory pillars: (1) Regulatory Element — completed ANNUALLY by December 31 every calendar year via FINRA online modules tailored to each registration category (failing to complete on time places the rep in "CE Inactive" status, prohibiting ANY securities business or earning commissions/compensation—and remaining CE Inactive for 2 consecutive years terminates the registration!). (2) Firm Element — annual needs-analysis and written training program delivered by the broker-dealer itself covering products, ethics, sales practices, and firm supervisory rules for all covered registered persons. Additionally, under FINRA\'s Maintaining Qualifications Program (MQP), eligible individuals who terminate registration may elect within 2 years of Form U5 to keep their qualifications alive for up to 5 YEARS (instead of expiring after 2 years!) by completing annual CE each year without lapse.',
        examples: [
          'Enforcing CE Inactive restrictions immediately on January 1 if a registered rep missed the December 31 Regulatory Element deadline: zero client orders, zero new commissions until completed!',
          'Enrolling in the MQP after stepping away from a broker-dealer so a Series 7 remains valid for up to 5 years by staying current on annual CE.',
        ],
        nonExamples: [
          'Using outdated pre-2023 CE timing (2nd anniversary + every 3 years)—FINRA moved the Regulatory Element to an ANNUAL December 31 requirement in 2023!',
          'Allowing a CE Inactive representative to keep calling clients and earning commissions while completing overdue modules.',
        ],
        misconception: 'Thinking a CE Inactive rep can keep working for a 30-day grace period—the moment a rep becomes CE Inactive, they are IMMEDIATELY barred from conducting securities activities or earning securities compensation!',
        dataRows: [
          ['Regulatory Element', 'ANNUAL by Dec 31 (FINRA rules); Miss -> CE Inactive (2 yrs = lapse)', 'Using obsolete 2-yr / 3-yr schedule or allowing work while CE Inactive'],
          ['Firm Element', 'Annual needs analysis & written training delivered by the member firm', 'Thinking FINRA administers the Firm Element directly'],
          ['MQP 5-Year Program', 'Keep terminated licenses alive up to 5 years via annual CE', 'Assuming licenses always expire permanently at 2 years without MQP'],
        ],
        retrieval: [
          'How often must registered representatives complete the FINRA Regulatory Element, and what happens if they miss the deadline?',
          'How does the Maintaining Qualifications Program (MQP) extend license validity after leaving a member firm?',
        ],
        transfer: 'Regulatory Element = ANNUAL (Dec 31, FINRA); Firm Element = Annual (Employer); CE Inactive = ZERO business/pay (2 yrs = terminated); MQP = up to 5 years!',
        check: {
          prompt: 'What is the immediate consequence when a registered representative misses the annual December 31 deadline for FINRA\'s Regulatory Element Continuing Education?',
          choices: [
            'CE Inactive status — barred from securities work',
            'Permanent lifetime statutory disqualification from FINRA',
            'Automatic ninety-day paid grace period to keep trading',
            'Immediate criminal prosecution by the SEC and FinCEN',
          ],
          answerIndex: 0,
          rationale: 'Missing the annual December 31 Regulatory Element deadline immediately puts the representative in CE Inactive status, prohibiting securities activities or compensation (2 years inactive terminates registration).',
        },
      },
      {
        heading: '4.3 Outside Business Activities (OBA) vs. Private Securities Transactions (PST)',
        keyTerms: ['OBA — FINRA Rule 3270 (Prior Written Notice)', 'PST ("Selling Away") — FINRA Rule 3280', 'Compensated PST (Written Approval + Supervision)', 'Uncompensated PST (Written Notice + Acknowledgment)', 'Employee Personal Accounts (Rule 3210)'],
        content: 'Master the razor-sharp FINRA distinction between OBA (Rule 3270) and PST (Rule 3280)! An Outside Business Activity (OBA — FINRA Rule 3270) is ANY non-securities employment, business, consulting, or compensated role outside the member firm (e.g., weekend real estate agent, driving rideshare, paid board seat — passive personal investing is NOT an OBA): requires PRIOR WRITTEN NOTICE to the firm (the firm evaluates conflicts and may restrict/prohibit it). A Private Securities Transaction (PST / "Selling Away" — FINRA Rule 3280) is ANY securities transaction OUTSIDE the regular scope of employment with the member firm: if COMPENSATED, the rep MUST obtain PRIOR WRITTEN APPROVAL from the firm, and the firm MUST record the transaction on its books and supervise it! If UNCOMPENSATED, prior written notice + written acknowledgment from the firm suffice. Also under FINRA Rule 3210, before opening a personal brokerage account at ANOTHER broker-dealer, an associated person must obtain PRIOR WRITTEN CONSENT from their employing firm and notify the executing firm in writing of their industry affiliation (duplicate confirms/statements sent on request).',
        examples: [
          'Requiring PRIOR WRITTEN NOTICE under Rule 3270 before a registered rep begins driving part-time for a rideshare service or selling residential homes on weekends.',
          'Requiring PRIOR WRITTEN APPROVAL AND FIRM SUPERVISION under Rule 3280 before a rep helps a neighbor sell private limited-partnership units for a 2% finder\'s fee.',
        ],
        nonExamples: [
          'Allowing a rep to accept a private referral fee for selling a friend\'s startup stock after merely sending an email notice without written firm approval (illegal "selling away"!).',
          'Opening a personal trading account at an outside online brokerage without prior written employer consent under Rule 3210.',
        ],
        misconception: 'Thinking OBA requires written firm APPROVAL while PST only needs notice—it is the EXACT OPPOSITE: OBA (non-securities) requires PRIOR WRITTEN NOTICE, whereas Compensated PST ("selling away" securities) requires PRIOR WRITTEN APPROVAL + firm supervision/books!',
        dataRows: [
          ['OBA (Rule 3270)', 'Non-securities outside job/business -> PRIOR WRITTEN NOTICE', 'Demanding firm books/supervision for weekend pizza delivery'],
          ['PST (Rule 3280)', 'Outside securities: Comp=PRIOR WRITTEN APPROVAL+Supervise; No-comp=Notice', 'Selling outside securities for a fee with only casual verbal notice'],
          ['Outside Personal Acct (3210)', 'Prior written consent of employer + written notice to executing firm', 'Opening a spouse/personal outside brokerage account secretly'],
        ],
        retrieval: [
          'Contrast FINRA Rule 3270 (OBA) and FINRA Rule 3280 (Compensated vs. Uncompensated PST).',
          'What two notifications are required under FINRA Rule 3210 when a rep opens a personal brokerage account at another firm?',
        ],
        transfer: 'OBA (3270, non-securities) = Prior Written NOTICE; Compensated PST (3280, securities) = Prior Written APPROVAL + Record/Supervise; Outside Acct (3210) = Prior Written CONSENT!',
        check: {
          prompt: 'Under FINRA Rule 3280, what is required BEFORE a registered representative participates in a Private Securities Transaction ("selling away") for which they will receive a referral fee?',
          choices: [
            'Prior written firm approval plus firm books and supervision',
            'Verbal mention to a coworker during the weekly team meeting',
            'Filing Form U5 thirty days after collecting the referral fee',
            'No disclosure because the client is a personal family friend',
          ],
          answerIndex: 0,
          rationale: 'FINRA Rule 3280 mandates prior written notice AND prior written firm approval—plus recording on the firm\'s books and full supervisory oversight—before participating in any compensated private securities transaction.',
        },
      },
      {
        heading: '4.4 Gifts ($100 Limit), Non-Cash Compensation & MSRB Rule G-37',
        keyTerms: ['FINRA Rule 3220 ($100 Gift Limit)', 'Business Entertainment Exception (Host Attends!)', 'Promotional Logo Items Exception', 'MSRB Rule G-37 ($250 Political Limit)', '2-Year Municipal Ban ("Pay-to-Play")'],
        content: 'Under FINRA Rule 3220, a member firm or associated person may NOT give gifts or gratuities exceeding $100 per person per year to employees of ANOTHER member firm, institutional client, or financial counterparty where the gift relates to the employer\'s business (keep written gift logs!). Exemptions from the $100 cap: (1) Ordinary and usual business entertainment (meals, sporting events, golf) PROVIDED the host representative ATTENDS and it is neither too frequent nor too extravagant (if you mail $150 concert tickets without attending, it is a GIFT violating the $100 cap!); (2) Personal life-event gifts (wedding, newborn) unrelated to business; (3) Small promotional items bearing the firm\'s logo (pens, mugs). Under MSRB Rule G-37 (Pay-to-Play rule for Municipal Finance Professionals [MFPs]), an MFP may contribute up to $250 per election ONLY to a municipal official for whom the MFP is ENTITLED TO VOTE ($0 if unable to vote for them!). Violating G-37 triggers a mandatory 2-YEAR BAN on the broker-dealer engaging in negotiated municipal underwriting business with that issuer!',
        examples: [
          'Distinguishing $180 hockey tickets attended WITH an institutional trader (permitted reasonable Business Entertainment) from mailing $180 hockey tickets without attending (prohibited Gift > $100!).',
          'Recognizing that a $300 political donation by an MFP to a local mayoral candidate triggers a 2-year ban on negotiated municipal bond underwritings with that city under MSRB Rule G-37.',
        ],
        nonExamples: [
          'Mailing a $150 gourmet gift basket to a mutual fund wholesaler—violates the $100 annual per-person Rule 3220 ceiling.',
          'An MFP donating $250 to a state treasurer candidate in a state where the MFP does NOT reside or vote ($0 allowed unless entitled to vote for that official!).',
        ],
        misconception: 'Thinking any MFP can donate $250 to any municipal candidate nationwide—the $250 de minimis exception applies ONLY when the MFP is legally ENTITLED TO VOTE for that candidate!',
        dataRows: [
          ['FINRA Rule 3220 ($100)', 'Max $100/person/yr gifts; Meals/tickets OK ONLY if host attends', 'Sending $125 concert tickets by courier without attending'],
          ['MSRB Rule G-37', 'Max $250/election ONLY if entitled to vote; Breach = 2-yr muni ban', 'Donating $250 to an out-of-state mayor you cannot vote for'],
          ['Excluded from $100 Cap', 'Promotional logo items, personal family gifts, attended entertainment', 'Counting a $5 company-logo pen toward the $100 cash-gift limit'],
        ],
        retrieval: [
          'When do $180 sporting-event tickets count as permitted Business Entertainment versus a prohibited Rule 3220 Gift?',
          'State the exact dollar limit, voting condition, and penalty under MSRB Rule G-37.',
        ],
        transfer: 'Gift Limit = $100/person/yr (Tickets mailed alone = Gift; Host attends = Entertainment); MSRB G-37 = $250 ONLY if entitled to vote, else 2-YEAR negotiated muni ban!',
        check: {
          prompt: 'Under MSRB Rule G-37, what is the maximum political contribution a Municipal Finance Professional (MFP) may give to an issuer official for whom the MFP is entitled to vote without triggering a 2-year business ban?',
          choices: [
            '$250 per election',
            '$100 per calendar year across all elections',
            '$1,000 per candidate regardless of voting district',
            '$500 per primary with zero voting residency rule',
          ],
          answerIndex: 0,
          rationale: 'MSRB Rule G-37 permits a $250 per-election de minimis contribution ONLY to municipal candidates for whom the MFP is entitled to vote; exceeding it triggers a 2-year negotiated municipal underwriting ban.',
        },
      },
      {
        heading: '4.5 Customer Complaints, Public Communications, Arbitration & Code of Procedure',
        keyTerms: ['Written Customer Complaints (4-Yr Retention)', 'Retail (>25) vs. Correspondence (<=25) vs. Institutional', 'FINRA Arbitration (Binding / No Appeal)', 'Simplified Arbitration (<= $50,000)', 'Mediation (Voluntary / Non-Binding)', 'Code of Procedure (FINRA Rule Violations)'],
        content: 'Any WRITTEN customer complaint (letter, email, text, DM) must be forwarded immediately to a registered principal, logged, reported quarterly to FINRA, and retained for 4 YEARS (note: general books/records = 3 or 6 years; customer complaints = 4 years!). FINRA Rule 2210 divides communications into three tiers: (1) Correspondence (written/electronic sent to <= 25 retail investors within 30 calendar days — post-use review OK); (2) Retail Communication (sent to > 25 retail investors within 30 calendar days — requires PRIOR PRINCIPAL APPROVAL!); (3) Institutional Communication (sent strictly to institutional investors — supervisory procedures, no pre-approval). Never promise guaranteed returns or omit risks! Dispute Resolution: FINRA Arbitration (Code of Arbitration) resolves monetary disputes between customers/members or industry peers—decisions are FINAL AND BINDING with NO standard appeal (awards must be paid within 30 days; Simplified Arbitration for claims <= $50,000 uses 1 arbitrator on papers without a hearing; 6-year eligibility limit). Mediation is voluntary and NON-binding. Code of Procedure handles FINRA disciplinary violations (fines, censure, suspension, bar—decisions ARE appealable to NAC -> SEC -> Federal Court!).',
        examples: [
          'Requiring prior principal approval under Rule 2210 before emailing a new retirement-income flyer to 40 retail clients (> 25 = Retail Communication!).',
          'Contrasting Arbitration (binding, final, no appeal, 30-day payout) with Mediation (voluntary, non-binding) and Code of Procedure (FINRA rule enforcement, appealable to NAC/SEC).',
        ],
        nonExamples: [
          'Deleting an angry client\'s email complaint without alerting the branch principal (all written complaints must be escalated and retained 4 years!).',
          'Telling a client that an unfavorable FINRA Arbitration award can be routinely appealed to the FINRA NAC.',
        ],
        misconception: 'Confusing Code of Arbitration with Code of Procedure—Arbitration settles MONETARY disputes (binding, NO appeal), whereas Code of Procedure disciplines RULE VIOLATIONS (appealable to NAC -> SEC -> Federal Court)!',
        dataRows: [
          ['Rule 2210 Communications', 'Correspondence <=25 retail (post-review); Retail >25 (PRIOR principal)', 'Sending a marketing blast to 35 retail clients without pre-approval'],
          ['Arbitration vs. Mediation', 'Arbitration=Binding/No appeal/30d pay (<= $50k simplified); Med=Non-bind', 'Saying arbitration awards are routinely appealable to NAC'],
          ['Complaints & Code of Proc', 'Written complaints kept 4 yrs; Code of Procedure = Rule violations/Appealable', 'Discarding emailed client complaints or mixing up 4-yr retention'],
        ],
        retrieval: [
          'Distinguish Correspondence, Retail Communication, and Institutional Communication by audience count and principal approval rules.',
          'Contrast FINRA Arbitration, Mediation, and Code of Procedure on purpose, binding status, and right of appeal.',
        ],
        transfer: 'Written Complaints = 4 Years; <=25 Retail = Correspondence, >25 = Retail (Pre-Approve!); Arbitration = Binding/No Appeal (<= $50k Simplified); Code of Procedure = Rule Violations (Appealable)!',
        check: {
          prompt: 'Under FINRA Rule 2210, an email marketing brochure sent to 40 retail customers within a 30-day period falls into which communication category requiring prior principal approval?',
          choices: [
            'Retail communication',
            'Correspondence limited to twenty-five or fewer retail clients',
            'Institutional communication restricted to pension funds',
            'Internal branch memo exempt from supervisory recordkeeping',
          ],
          answerIndex: 0,
          rationale: 'Written or electronic communications distributed to MORE than 25 retail investors within any 30-calendar-day window are classified as Retail Communications and require prior registered principal approval.',
        },
      },
    ],
  },
];

function buildSieDiagrams(chapters) {
  const diagrams = [
    {
      id: 'sie-diag-01-regulators-macro',
      chapterId: chapters[0].id,
      sectionId: chapters[0].sections[0].id,
      title: 'Capital Markets Regulatory Map, SIPC/FDIC Limits & Fed OMO Transmission',
      caption: 'Quick reference pairing U.S. regulatory jurisdiction, insolvency caps, and FOMC monetary-policy direction.',
      accessibilityDescription: 'Structured text reference showing SEC/FINRA/MSRB/CFTC roles, SIPC $500k/$250k vs FDIC $250k limits, and Federal Reserve Buy-vs-Sell open-market interest rate transmission.',
      textVisual: [
        'REGULATORS: SEC (1933/1934 Acts) | FINRA (Broker SRO) | MSRB (Muni rules ONLY -> FINRA/SEC enforce)',
        'PROTECTION: SIPC = $500k ($250k cash) Broker Insolvency (NO market loss) | FDIC = $250k Bank Deposits',
        'FOMC OMO:   BUY Treasuries  -> Bank Reserves UP   -> Rates DOWN -> Economic Expansion (Easy)',
        '            SELL Treasuries -> Bank Reserves DOWN -> Rates UP   -> Cool Inflation (Tight)',
        'INDICATORS: Leading (S&P 500, Permits) -> Coincident (GDP) -> Lagging (CPI, Profits, Unemp Duration)',
      ].join('\n'),
    },
    {
      id: 'sie-diag-02-bond-seesaw-options',
      chapterId: chapters[1].id,
      sectionId: chapters[1].sections[1].id,
      title: 'Bond Yield Seesaw, Options Breakeven Matrix & Mutual Fund POP Formula',
      caption: 'Core valuation formulas uniting inverse bond yields, Call-Up/Put-Down options, and open-end fund pricing.',
      accessibilityDescription: 'Text visual showing Discount vs Premium bond yield ordering, Tax-Equivalent Yield, Call/Put breakevens and max gain/loss, and Mutual Fund Public Offering Price calculation.',
      textVisual: [
        'BOND SEESAW: Discount (<$1,000): Nominal < Current Yield < YTM < YTC',
        '             Premium  (>$1,000): Nominal > Current Yield > YTM > YTC',
        'YIELD MATH:  CY = Annual Coupon / Market Price | TEY = Muni Yield / (1 - Tax Bracket)',
        'OPTIONS:     Call BE = Strike + Prem ("Call UP")  | Put BE = Strike - Prem ("Put DOWN")',
        '             Buyers = Max Loss Premium | ONLY Short Naked Call = UNLIMITED Loss!',
        'MUTUAL FUND: POP = NAV / (1 - Sales Charge %) | Max FINRA Load = 8.5% | LOI = 13 mos',
      ].join('\n'),
    },
    {
      id: 'sie-diag-03-orders-t1-margin',
      chapterId: chapters[2].id,
      sectionId: chapters[2].sections[0].id,
      title: 'SLoBS/BLiSS Order Placement, T+1 Settlement & Reg T Margin Grid',
      caption: 'Trading desk decision guide covering pending order zones, May 2024 T+1 settlement, margin calls, and AML caps.',
      accessibilityDescription: 'Structured text table detailing SLoBS above market and BLiSS below market, T+1 regular-way settlement and Ex-Dividend Date, Reg T 50%/25%/30% margin formulas, and CTR/SAR thresholds.',
      textVisual: [
        'ORDERS:     ABOVE Market -> Sell Limit, Buy Stop (SLoBS) | BELOW Market -> Buy Limit, Sell Stop (BLiSS)',
        'SETTLEMENT: Regular-Way (Stocks/Corp/Muni/Treas/Options) = T+1 (May 2024!) | Cash = T+0 Same Day',
        '            Ex-Dividend Date (Cash Div) = SAME DAY as Record Date under T+1!',
        'MARGIN:     Reg T Initial = 50% ($2k min) | Long Call = Debit / 0.75 | Short Call = Credit / 1.30',
        'AML RULES:  CTR = Cash > $10,000 (15 days) | SAR = Suspicious >= $5,000 (30 days, NEVER tip off!)',
      ].join('\n'),
    },
    {
      id: 'sie-diag-04-conduct-rules',
      chapterId: chapters[3].id,
      sectionId: chapters[3].sections[2].id,
      title: 'FINRA Licensing, OBA vs. PST, Gifts/G-37 & Dispute Resolution Matrix',
      caption: 'Compliance checklist mapping Form U4/U5 timelines, Rule 3270/3280 approvals, gift caps, and Arbitration vs. Code of Procedure.',
      accessibilityDescription: 'Structured compliance matrix summarizing Form U4/U5 30-day rules, annual CE/MQP, OBA notice vs PST approval, $100 gift/$250 G-37 limits, and Arbitration vs Code of Procedure.',
      textVisual: [
        'U4 / U5:    Form U4 update <= 30d (10d SD) | Form U5 <= 30d (2-yr FINRA jurisdiction) | SIE = 4 yrs',
        'CE & MQP:   Regulatory Element = Annual Dec 31 (Miss -> CE Inactive, $0 pay) | MQP = up to 5 yrs',
        'OBA vs PST: OBA (3270 non-sec) = Prior Written NOTICE | Comp PST (3280) = Prior Written APPROVAL',
        'GIFTS/G-37: Gifts <= $100/person/yr (Host attends = Entertainment) | G-37 = $250 (Vote!) -> 2-yr ban',
        'DISPUTES:   Arbitration = Binding/No Appeal (<= $50k Simplified) | Code of Procedure = Appealable',
      ].join('\n'),
    },
  ];

  const diagramPlacements = diagrams.map((d, idx) => ({
    id: `sie-diag-place-${String(idx + 1).padStart(2, '0')}`,
    diagramId: d.id,
    chapterId: d.chapterId,
    sectionId: d.sectionId,
    placement: 'after-worked-examples',
  }));

  return { diagrams, diagramPlacements };
}

module.exports = { SIE_CHAPTER_SPECS, buildSieDiagrams };
