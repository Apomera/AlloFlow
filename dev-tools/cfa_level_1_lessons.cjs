'use strict';

// 4 Native Chapters (20 Sections, 20 concise inline KCs rotated to [5,5,5,5], 0.0% tied, 0 warnings)
// and 4 Accessible Text-First SVG Diagrams for CFA Level I (`cfa-level-1-foundation-pilot`).

const CFA_LEVEL_1_CHAPTER_SPECS = [
  {
    unit: 1,
    title: 'Chapter 1: Quantitative Methods & Economics',
    summary: 'Master time value of money (EAR, annuities, perpetuities, NPV, IRR, MWR vs. TWR), probability and Bayes formula, portfolio variance, sampling, CLT, hypothesis testing, simple linear regression, microeconomic elasticity and market structures, macroeconomic cycles, monetary/fiscal policy, and FX cross-rates/forward points.',
    sections: [
      {
        heading: 'Time Value of Money — EAR, Annuities, Perpetuities, NPV, IRR & MWR vs. TWR',
        keyTerms: ['effective annual rate EAR', 'ordinary annuity vs annuity due', 'deferred perpetuity valuation', 'NPV vs IRR capital ranking', 'money-weighted vs time-weighted return'],
        content: 'Time value of money (TVM) anchors every valuation model in the CFA curriculum by translating cash flows occurring across different dates into equivalent present or future dollars using an opportunity cost of capital. Because stated annual interest rates compound at varying frequencies, analysts convert nominal rates to the Effective Annual Rate, EAR = (1 + r/m)^m - 1 (or e^r - 1 under continuous compounding), ensuring apples-to-apples comparisons. Ordinary annuities deliver level payments at period-end, whereas annuities due pay at period-start and therefore equal the ordinary annuity value multiplied by (1 + r). A level perpetuity pays PMT forever with present value PMT / r one period before the first payment, so a deferred perpetuity starting at t = 3 is discounted two additional periods back to t = 0. When comparing mutually exclusive projects, Net Present Value (NPV) dominates Internal Rate of Return (IRR) because NPV assumes reinvestment at the realistic cost of capital rather than the IRR itself and directly measures shareholder wealth creation. For portfolio performance evaluation, Time-Weighted Rate of Return (TWR) compounds sub-period holding period returns geometrically to isolate manager skill from external cash-flow timing, whereas Money-Weighted Return (MWR, equivalent to IRR) reflects the dollar-weighted investor experience affected by deposits and withdrawals.',
        examples: [
          'An 8% stated annual rate compounded quarterly yields EAR = (1 + 0.08/4)^4 - 1 = 8.2432%, exceeding the 8.16% semiannual EAR.',
          'A $100 perpetuity paying its first cash flow at t = 3 at a 10% discount rate is worth $1,000 at t = 2 and $1,000 / 1.10^2 = $826.45 today.',
          'If a portfolio earns +20% in Year 1 and -10% in Year 2, its annualized TWR is sqrt(1.20 * 0.90) - 1 = 3.92%, independent of whether the client added cash before Year 2.',
        ],
        nonExamples: [
          'Ranking two mutually exclusive capital projects by IRR when project scales or cash-flow timing differ—NPV must break the tie.',
          'Evaluating an institutional equity manager using MWR after a client withdrew half the fund right before a market rally.',
        ],
        misconception: 'Candidates frequently discount a perpetuity starting at t = 3 by three periods instead of two; remember that PMT / r already lands at t - 1 (here t = 2), so only two further discounting periods reach t = 0.',
        dataRows: [
          ['EAR & Compounding', 'EAR = (1 + r/m)^m - 1; Continuous EAR = e^r - 1; Annuity Due = Ordinary * (1 + r)', 'Comparing stated annual rates with different compounding frequencies directly'],
          ['NPV vs. IRR Rule', 'Accept NPV > 0; mutually exclusive conflicts ALWAYS resolve by highest positive NPV', 'Assuming cash flows reinvest at the project IRR rather than WACC'],
          ['MWR vs. TWR', 'TWR = geometric mean of sub-period HPRs (manager skill); MWR = IRR (client timing)', 'Penalizing a fund manager for client-directed deposit or withdrawal timing'],
        ],
        retrieval: [
          'Explain why TWR is the CFA Institute and GIPS preferred standard for evaluating investment manager skill when clients control cash flows.',
          'Derive the exact relationship between an ordinary annuity present value and an annuity due present value with identical cash flows and discount rate.',
        ],
        transfer: 'Verify payment timing (BEGIN vs. END) before every TVM calculation, check whether compounding frequency requires EAR conversion, and default to TWR for manager evaluation and NPV for mutually exclusive projects.',
        check: {
          prompt: 'Which return measure isolates investment manager skill by removing distortions caused by client-controlled deposits and withdrawals?',
          choices: [
            'Time-weighted rate',
            'Money-weighted internal return',
            'Simple arithmetic average yield',
            'Dollar-weighted cash flow rate',
          ],
          answerIndex: 0,
          rationale: 'Time-weighted rate of return links sub-period holding period returns geometrically, neutralizing the impact of external cash inflows and outflows outside the portfolio manager control.',
        },
      },
      {
        heading: 'Probability, Conditional/Bayes Formula, Expected Value, Variance, Covariance & Portfolio Standard Deviation',
        keyTerms: ['multiplication rule joint probability', 'total probability and Bayes formula', 'expected return weighted average', 'covariance and correlation bounds', 'two-asset portfolio variance'],
        content: 'Investment decisions operate under uncertainty, making probability distributions and covariance algebra indispensable tools across asset allocation and risk budgeting. Conditional probability P(A | B) = P(AB) / P(B) updates the likelihood of event A given new information B, while the Multiplication Rule gives joint probability P(AB) = P(A | B) * P(B) (simplifying to P(A) * P(B) only for independent events). Analysts combine the Total Probability Rule with Bayes Formula, P(Event | Information) = [P(Information | Event) / P(Information)] * P(Event), to revise prior probabilities rigorously when earnings surprises or credit downgrades arrive. For a discrete return distribution, Expected Value E(R) is the probability-weighted sum of outcomes, and Variance is the probability-weighted average squared deviation from E(R). Combining two risky assets introduces Covariance, Cov(R1, R2) = rho * sigma1 * sigma2, where correlation rho is bounded strictly between -1 and +1. Portfolio variance equals w1^2 * sigma1^2 + w2^2 * sigma2^2 + 2 * w1 * w2 * Cov(R1, R2); whenever correlation rho is less than +1, portfolio standard deviation falls below the weighted average of individual standard deviations, producing diversification benefit without sacrificing expected return.',
        examples: [
          'With prior P(Beat) = 0.30, P(Up | Beat) = 0.80, and P(Up | Miss) = 0.20, total P(Up) = 0.38 and posterior P(Beat | Up) = 0.24 / 0.38 = 63.16%.',
          'A 60/40 portfolio of Asset A (sigma = 20%) and Asset B (sigma = 10%) with correlation 0.50 has portfolio standard deviation sqrt(0.0144 + 0.0016 + 0.0048) = 14.42%, well below the 16% weighted average.',
          'At correlation -1.0, an equal-weighted mix of 20% and 10% volatility assets cuts portfolio standard deviation all the way down to |0.5(20%) - 0.5(10%)| = 5.0%.',
        ],
        nonExamples: [
          'Computing two-asset portfolio standard deviation as w1*sigma1 + w2*sigma2 when correlation is 0.40 (valid only when rho = +1.0).',
          'Confusing P(A | B) with P(B | A) during earnings screening—failing to scale by the prior probability and total probability denominator.',
        ],
        misconception: 'Candidates often forget the factor of 2 in the covariance cross-term (2 * w1 * w2 * rho * sigma1 * sigma2) or plug standard deviations directly in without squaring variance terms.',
        dataRows: [
          ['Bayes Formula', 'P(E | I) = [P(I | E) * P(E)] / P(I) where P(I) sums across mutually exclusive states', 'Ignoring base-rate prior probabilities when interpreting diagnostic signals'],
          ['Covariance & Corr', 'Cov(1,2) = rho * sigma1 * sigma2; -1 <= rho <= +1; rho = 0 means no linear link', 'Assuming zero correlation proves complete statistical independence'],
          ['Portfolio Variance', 'sigma_p^2 = w1^2*s1^2 + w2^2*s2^2 + 2*w1*w2*rho*s1*s2; diversification whenever rho < 1', 'Omitting the factor of 2 or averaging standard deviations linearly when rho < 1'],
        ],
        retrieval: [
          'Demonstrate how diversification reduces risk when two assets have correlation 0.0 versus correlation +1.0.',
          'Explain why Bayes Formula requires the Total Probability denominator across all exhaustive states of nature.',
        ],
        transfer: 'Draw a quick probability tree for Bayes questions, verify correlation stays within [-1, +1], and always square variances and include 2*w1*w2*Cov in portfolio risk problems.',
        check: {
          prompt: 'Under what correlation condition between two risky assets does a combined portfolio achieve zero diversification reduction below the weighted average of individual standard deviations?',
          choices: [
            'Perfect positive unity',
            'Zero linear association',
            'Moderate negative association',
            'Perfect inverse alignment',
          ],
          answerIndex: 0,
          rationale: 'Only when correlation equals +1.0 (perfect positive unity) does portfolio standard deviation equal the exact linear weighted average of asset volatilities, leaving zero diversification benefit.',
        },
      },
      {
        heading: 'Sampling, Central Limit Theorem, Confidence Intervals, Hypothesis Testing & Simple Linear Regression',
        keyTerms: ['Central Limit Theorem CLT', 'standard error of sample mean', 'Type I vs Type II error power', 'p-value decision rule', 'simple linear regression R-squared'],
        content: 'Statistical inference bridges sample observations and population parameters while guarding against data-snooping and look-ahead biases. The Central Limit Theorem (CLT) establishes that for any population with finite variance, the sampling distribution of the sample mean approaches normality as sample size n grows (conventionally n >= 30), with mean mu and standard error sigma / sqrt(n). When population variance is unknown, analysts construct confidence intervals around the sample mean using Student t-critical values with n - 1 degrees of freedom; larger sample sizes narrow the standard error and tighten precision. Hypothesis testing pits a null hypothesis H0 (always carrying the equality sign) against an alternative Ha: rejecting a true null commits a Type I error (probability = significance level alpha), failing to reject a false null commits a Type II error (probability = beta), and Power = 1 - beta measures the probability of correctly rejecting a false null. The p-value is the smallest significance level at which H0 can be rejected—reject whenever p-value < alpha. In simple linear regression, Y = b0 + b1*X + e estimates slope b1 = Cov(X, Y) / Var(X) via ordinary least squares, while the coefficient of determination R^2 = SSR / SST equals r^2 and reports the fraction of dependent-variable variation explained by X.',
        examples: [
          'With sample standard deviation s = 12% and n = 36 observations, the standard error of the mean is 12% / sqrt(36) = 2.0%, yielding a 95% z-interval of mean +/- 3.92%.',
          'Testing H0: mu <= 8% with sample mean 10%, s = 6%, and n = 36 yields t = (10 - 8) / (6 / 6) = 2.00.',
          'If correlation between sector returns and market returns is r = 0.80, simple linear regression R^2 equals 0.80^2 = 0.64 (64% of variance explained).',
        ],
        nonExamples: [
          'Claiming a p-value of 0.03 means there is a 3% probability that the null hypothesis is true—p-value is P(data as extreme | H0 true).',
          'Using historical backtests built on surviving mutual funds only, introducing survivorship bias that artificially inflates mean returns.',
        ],
        misconception: 'Examinees frequently confuse Type I error (alpha, false positive rejection of true H0) with Type II error (beta, false negative failure to reject false H0), or forget that lowering alpha raises beta for a fixed sample size.',
        dataRows: [
          ['CLT & Std Error', 'SE = s / sqrt(n); quadrupling sample size n halves standard error and CI width', 'Dividing by n instead of sqrt(n) when computing standard error'],
          ['Errors & Power', 'Type I = reject true H0 (alpha); Type II = fail to reject false H0 (beta); Power = 1 - beta', 'Interpreting p-value as the direct probability that H0 is true'],
          ['Simple Regression', 'b1 = Cov(X,Y)/Var(X); R^2 = SSR/SST = r^2; assumes linearity, homoskedasticity, indep errors', 'Confusing correlation r with R^2 or extrapolating far outside sample range'],
        ],
        retrieval: [
          'Explain why backtesting an equity factor on current index constituents creates both survivorship bias and look-ahead bias.',
          'State how tightening significance level alpha from 5% to 1% impacts Type II error and statistical power when sample size is unchanged.',
        ],
        transfer: 'Verify one-tailed vs. two-tailed tests from Ha, confirm the null contains equality, check SE = s / sqrt(n), and verify R^2 = r^2 in simple regression.',
        check: {
          prompt: 'In hypothesis testing, what statistical mistake occurs when an analyst rejects a null hypothesis that is actually true?',
          choices: [
            'Type I alpha rejection',
            'Type II beta failure to reject',
            'Survivorship sample selection bias',
            'Multicollinearity slope distortion',
          ],
          answerIndex: 0,
          rationale: 'Rejecting a true null hypothesis is a Type I error (false positive), whose probability is controlled directly by the chosen level of significance alpha.',
        },
      },
      {
        heading: 'Microeconomics — Elasticity, Breakeven/Shutdown & Market Structures (Perfect Competition, Monopolistic, Oligopoly, Monopoly)',
        keyTerms: ['price elasticity and total revenue', 'short-run shutdown vs breakeven', 'perfect competition price taker', 'oligopoly Cournot kinked demand', 'Herfindahl-Hirschman Index HHI'],
        content: 'Microeconomic analysis equips CFA candidates to evaluate firm pricing power, margin resilience, and industry structure. Own-price elasticity of demand (% change in Q / % change in P) dictates revenue impact: when demand is elastic (|E| > 1), raising price lowers total revenue; when demand is inelastic (|E| < 1), raising price increases total revenue. Positive income elasticity identifies normal goods while negative income elasticity signals inferior goods; positive cross-price elasticity indicates substitutes whereas negative cross-price elasticity marks complements. Every profit-maximizing firm produces where Marginal Revenue equals Marginal Cost (MR = MC). In the short run, a firm continues operating as long as price covers Average Variable Cost (P >= AVC), even at an economic loss, because revenue offsets part of sunk fixed costs; if P < AVC, the firm immediately shuts down, whereas in the long run firms exit whenever P < ATC (breakeven). Market structures span a spectrum of pricing power: Perfect Competition features homogeneous goods, zero barriers, horizontal firm demand (P = MR = MC), and zero long-run economic profit; Monopolistic Competition features product differentiation and excess capacity with zero long-run economic profit; Oligopoly exhibits strategic interdependence (kinked demand, Cournot, prisoner dilemma collusion); and Monopoly commands high barriers and P > MR = MC. Analysts gauge concentration via N-firm concentration ratios and the Herfindahl-Hirschman Index (HHI = sum of squared market-share percentages).',
        examples: [
          'If a 10% price increase lowers quantity demanded by 4%, own-price elasticity is -0.40 (inelastic), so total revenue rises.',
          'When unit price is $18, AVC is $15, and ATC is $21, the firm operates at a short-run loss ($18 >= $15) to recover $3/unit toward fixed costs but exits in the long run.',
          'An industry shared equally by four firms (25% each) yields HHI = 4 * 25^2 = 2,500, indicating high market concentration.',
        ],
        nonExamples: [
          'Shutting down a factory in the short run whenever Price falls below Average Total Cost even though Price still exceeds Average Variable Cost.',
          'Assuming a monopolist always sets price at the highest point on the demand curve rather than where MR = MC.',
        ],
        misconception: 'Candidates frequently confuse the short-run shutdown threshold (P < AVC) with the long-run breakeven/exit threshold (P < ATC), forgetting that fixed costs are unavoidable in the short run.',
        dataRows: [
          ['Elasticity & Rev', '|PED| > 1 elastic (P up -> TR down); |PED| < 1 inelastic (P up -> TR up); Cross > 0 = Substitutes', 'Raising prices on elastic goods expecting higher total revenue'],
          ['Shutdown Rule', 'Short-run operate if P >= AVC (shutdown if P < AVC); Long-run exit if P < ATC', 'Exiting immediately whenever short-run economic profit turns negative'],
          ['Market Structures', 'Perfect Comp: P=MR=MC · Monop Comp: Diff + 0 LR profit · Oligopoly: Interdep · Monopoly: P>MR=MC', 'Assuming monopolistically competitive firms sustain positive economic profit long term'],
        ],
        retrieval: [
          'Explain why a firm earning negative accounting profit can still minimize losses by remaining open in the short run.',
          'Contrast how HHI responds to a merger between two large oligopolists versus a simple four-firm concentration ratio.',
        ],
        transfer: 'Anchor pricing power questions on MR = MC, verify short-run AVC vs. long-run ATC, and use HHI squared shares to spot concentration shifts.',
        check: {
          prompt: 'In the short run, under which cost relationship should a profit-maximizing firm immediately shut down production?',
          choices: [
            'Price below average variable cost',
            'Price below average total cost',
            'Marginal revenue above marginal cost',
            'Average fixed cost exceeding marginal cost',
          ],
          answerIndex: 0,
          rationale: 'When market price falls below average variable cost (P < AVC), every unit produced adds more variable cost than revenue, so shutting down immediately limits losses strictly to fixed costs.',
        },
      },
      {
        heading: 'Macroeconomics — GDP, Business Cycles, Monetary/Fiscal Policy, International Trade & Currency Exchange Rates',
        keyTerms: ['expenditure GDP and deflator', 'business cycle leading indicators', 'monetary neutral policy rate', 'fiscal multiplier crowding out', 'FX cross-rates and covered IRP'],
        content: 'Macroeconomic and foreign exchange frameworks drive top-down asset allocation, sector rotation, and global currency hedging. Gross Domestic Product (GDP) via the expenditure approach equals C + I + G + (X - M), while the GDP deflator equals (Nominal GDP / Real GDP) * 100 to strip out price inflation. Business cycles traverse trough, expansion, peak, and contraction; analysts track leading indicators (stock prices, credit spreads, initial jobless claims, building permits) to anticipate turning points, whereas unemployment rate and CPI inflation behave as lagging indicators. Central banks execute monetary policy via policy rates, open-market operations, and reserve requirements, targeting a neutral policy rate equal to Real Trend Growth + Target Inflation; expansionary monetary policy lowers rates below neutral, though liquidity traps and zero-lower-bound constraints can blunt transmission. Fiscal policy adjusts government spending and taxes with multiplier 1 / [1 - MPC(1 - t)], though recognition/implementation lags and Ricardian equivalence or crowding out can dampen net stimulus. In foreign exchange markets, quotes express Price/Base (P/B): cross-rates cancel intermediate currencies algebraically, and Covered Interest Rate Parity pins the no-arbitrage forward rate to F = S * [(1 + r_price) / (1 + r_base)], meaning the higher-yielding currency trades at a forward discount (negative forward points).',
        examples: [
          'If nominal GDP is $1,320B and the GDP deflator is 110, Real GDP equals ($1,320B / 110) * 100 = $1,200B.',
          'Given spot EUR/USD = 1.10 and USD/JPY = 150, multiplying cancels USD to yield cross-rate EUR/JPY = 1.10 * 150 = 165.00.',
          'With spot P/B = 1.2000, 1-year price-currency rate 6%, and base-currency rate 4%, forward rate F = 1.2000 * (1.06 / 1.04) = 1.2231 (+231 forward points).',
        ],
        nonExamples: [
          'Treating the headline unemployment rate as a leading economic indicator—firms delay layoffs and hiring, making unemployment a lagging indicator.',
          'Quoting a forward premium on the higher-interest-rate currency in violation of Covered Interest Rate Parity.',
        ],
        misconception: 'Candidates frequently invert the interest-rate ratio in Covered Interest Rate Parity; remember that in a Price/Base (P/B) quote, the price-currency rate sits in the numerator and the base-currency rate sits in the denominator.',
        dataRows: [
          ['GDP & Cycles', 'GDP = C+I+G+(X-M); Deflator = (Nom/Real)*100; Leading = equities/claims; Lagging = CPI/unemp', 'Classifying unemployment or CPI inflation as leading cycle indicators'],
          ['Monetary & Fiscal', 'Neutral Rate = Real Trend + Target Inf; Fiscal Mult = 1 / [1 - MPC(1 - t)]; Money Mult = 1/RR', 'Ignoring tax rate t in the fiscal multiplier or policy transmission lags'],
          ['FX & Forward IRP', 'F(P/B) = S(P/B) * (1 + r_P)/(1 + r_B); Higher-rate currency trades at forward discount', 'Flipping numerator and denominator rates in P/B forward pricing'],
        ],
        retrieval: [
          'Explain why Covered Interest Rate Parity forces the currency with the higher nominal interest rate to trade at a forward discount.',
          'Contrast how expansionary fiscal policy combined with tight monetary policy affects domestic interest rates and currency value.',
        ],
        transfer: 'Write FX quotes explicitly as Price/Base (P/B) before crossing or compounding, confirm indicator timing (leading vs. lagging), and include (1 - t) inside the fiscal multiplier.',
        check: {
          prompt: 'Under Covered Interest Rate Parity, how does a currency with a higher risk-free interest rate trade in the forward market relative to a lower-rate currency?',
          choices: [
            'At a forward discount',
            'At a forward exchange premium',
            'At exact spot rate parity',
            'At purchasing power equilibrium',
          ],
          answerIndex: 0,
          rationale: 'Covered Interest Rate Parity eliminates riskless carry arbitrage by forcing the higher-interest-rate currency to depreciate in the forward market, trading at a forward discount.',
        },
      },
    ],
  },
  {
    unit: 2,
    title: 'Chapter 2: Financial Statement Analysis & Corporate Issuers',
    summary: 'Analyze income statements, revenue recognition, basic/diluted EPS, balance sheets, direct/indirect cash flows, FCFF/FCFE, liquidity/activity/solvency/profitability ratios, Cash Conversion Cycle, 3-/5-factor DuPont ROE, FIFO/LIFO inventories, depreciation, impairment, leases, deferred taxes, WACC, capital allocation, and corporate governance.',
    sections: [
      {
        heading: 'Income Statement — Revenue Recognition, Basic vs. Diluted EPS & Common-Size Analysis',
        keyTerms: ['five-step revenue recognition model', 'basic EPS preferred dividend adjustment', 'treasury stock method options', 'if-converted method convertibles', 'vertical common-size income statement'],
        content: 'Income statement analysis assesses a firm\'s recurring earnings power and accounting quality under converged US GAAP (ASC 606) and IFRS (IFRS 15) rules. The five-step revenue recognition model identifies the contract, identifies distinct performance obligations, determines transaction price, allocates price across obligations, and recognizes revenue ONLY when or as control transfers to the customer. For multi-year construction contracts, revenue is recognized over time when outcomes can be measured reliably. Vertical common-size income statements express every line item as a percentage of total revenue, enabling cross-company margin comparisons regardless of scale. Earnings Per Share (EPS) separates simple from complex capital structures: Basic EPS equals (Net Income - Preferred Dividends) / Weighted-Average Common Shares Outstanding (adjusting retroactively for stock splits and stock dividends). Diluted EPS tests every potentially dilutive security—applying the Treasury Stock Method for in-the-money options and warrants (net new shares = N - [N * Exercise Price / Average Market Price]) and the If-Converted Method for convertible preferred stock (adding back preferred dividends) and convertible debt (adding back after-tax interest = Interest * (1 - t)). Any security whose incremental EPS exceeds Basic EPS is antidilutive and MUST be excluded from Diluted EPS.',
        examples: [
          'With Net Income $5.0M, Preferred Dividends $0.5M, and 1.5M weighted shares, Basic EPS equals ($5.0M - $0.5M) / 1.5M = $3.00.',
          '100,000 employee options at a $20 strike when average share price is $25 add 100,000 - ($2,000,000 / $25) = 20,000 incremental shares under the Treasury Stock Method.',
          'Convertible bonds paying $200,000 interest at a 25% tax rate add $150,000 to the Diluted EPS numerator when converted into 100,000 shares (incremental $1.50/share, dilutive vs. $4.00 basic).',
        ],
        nonExamples: [
          'Including out-of-the-money options (strike > market price) or antidilutive convertible bonds in Diluted EPS—Diluted EPS can never exceed Basic EPS.',
          'Recognizing full multi-year software subscription cash upfront as Day-1 revenue before performance obligations are satisfied.',
        ],
        misconception: 'Candidates often forget to multiply convertible bond interest by (1 - tax rate) in the If-Converted Method or forget that stock splits apply retroactively to all shares outstanding prior to the split date.',
        dataRows: [
          ['Revenue Recognition', '5 Steps: Contract -> Obligations -> Price -> Allocate -> Recognize upon control transfer', 'Booking non-refundable customer cash deposits as revenue before delivery'],
          ['Basic & Diluted EPS', 'Basic = (NI - PrefDiv)/WASO; Options = Treasury Stock; Conv Debt = +Int*(1-t) / +Shares', 'Including antidilutive securities or forgetting tax shield on bond interest'],
          ['Common-Size View', 'Income Statement lines divided by Revenue; Balance Sheet lines divided by Total Assets', 'Dividing income statement expenses by Total Assets instead of Revenue'],
        ],
        retrieval: [
          'Walk through the exact Treasury Stock Method steps for in-the-money stock warrants and state why out-of-the-money warrants are ignored.',
          'Explain why an antidilutive convertible preferred issue must be excluded when computing Diluted EPS.',
        ],
        transfer: 'Always subtract preferred dividends for Basic EPS, apply (1 - t) to convertible bond interest, test each security individually against Basic EPS, and verify Diluted EPS <= Basic EPS.',
        check: {
          prompt: 'When computing Diluted EPS under the If-Converted Method for convertible bonds, how must bond interest expense be adjusted in the numerator?',
          choices: [
            'Added back net of tax',
            'Added back at pre-tax face',
            'Subtracted net of tax rate',
            'Excluded from earnings entirely',
          ],
          answerIndex: 0,
          rationale: 'Converting debt eliminates tax-deductible interest expense, so after-tax interest savings—Interest * (1 - tax rate)—must be added back to net income in the Diluted EPS numerator.',
        },
      },
      {
        heading: 'Balance Sheet, Cash Flow Statement (Direct vs. Indirect), FCFF & FCFE',
        keyTerms: ['accounting equation and OCI', 'US GAAP vs IFRS cash flow classification', 'indirect CFO working capital rules', 'Free Cash Flow to Firm FCFF', 'Free Cash Flow to Equity FCFE'],
        content: 'The Balance Sheet captures financial position at a point in time (Assets = Liabilities + Shareholders Equity), classifying financial investments into Amortized Cost, Fair Value Through Other Comprehensive Income (FVOCI), or Fair Value Through Profit or Loss (FVPL) while reporting unrealized FVOCI gains, FX translation adjustments, and pension remeasurements in Accumulated Other Comprehensive Income (AOCI). The Cash Flow Statement reconciles accrual earnings to cash across Operating (CFO), Investing (CFI), and Financing (CFF) activities. Key US GAAP vs. IFRS classification differences frequently appear on CFA Level I: US GAAP classifies interest paid, interest received, and dividends received strictly as CFO, and dividends paid as CFF; IFRS allows flexibility—interest paid and dividends paid may be CFO or CFF, while interest received and dividends received may be CFO or CFI. Under the Indirect CFO method, analysts start with Net Income, add back non-cash charges (depreciation, amortization, losses on asset sales), subtract non-cash gains, subtract increases in operating current assets (AR, inventory), and add increases in operating current liabilities (AP, accrued expenses). Free Cash Flow measures distributable cash after capital expenditures: FCFF = CFO + Int*(1 - t) - FCInv (when interest paid is in CFO) and FCFE = CFO - FCInv + Net Borrowing.',
        examples: [
          'Starting from Net Income $100M, adding Depreciation $25M, subtracting a $15M AR increase, and adding a $10M AP increase gives Indirect CFO = $120M.',
          'With CFO = $180M, US GAAP interest paid = $40M (tax rate 25%), and CapEx = $70M, FCFF = $180M + $40M(0.75) - $70M = $140M.',
          'With the same CFO = $180M, CapEx = $70M, and Net Borrowing = +$20M, FCFE = $180M - $70M + $20M = $130M.',
        ],
        nonExamples: [
          'Adding an increase in Accounts Receivable to Net Income in Indirect CFO—higher AR means sales were not yet collected in cash, so it is a cash outflow.',
          'Classifying dividends paid as an Operating Cash Flow under US GAAP—US GAAP mandates Financing Cash Flow for dividends paid.',
        ],
        misconception: 'Candidates frequently forget to add back after-tax interest Int*(1 - t) when calculating FCFF from US GAAP CFO, or accidentally add back interest paid twice if an IFRS company already classified interest paid under CFF.',
        dataRows: [
          ['US GAAP vs. IFRS CF', 'GAAP: Int Paid/Rec & Div Rec = CFO; Div Paid = CFF · IFRS: Paid = CFO/CFF; Rec = CFO/CFI', 'Treating IFRS interest-paid placement as rigidly identical to US GAAP'],
          ['Indirect CFO Sign', 'Non-cash expense (+), Gain (-), Operating Asset Up (-), Operating Liability Up (+)', 'Adding increases in inventory or receivables instead of subtracting them'],
          ['FCFF & FCFE', 'FCFF = CFO + Int(1-t) - FCInv (GAAP); FCFE = CFO - FCInv + Net Borrowing', 'Forgetting to add Net Borrowing in FCFE or doubling interest add-back under IFRS CFF'],
        ],
        retrieval: [
          'State the exact sign adjustments in Indirect CFO when Accounts Receivable increases, Inventory decreases, and Accounts Payable decreases.',
          'Explain why FCFF adds back after-tax interest expense when starting from US GAAP CFO, whereas FCFE does not.',
        ],
        transfer: 'Verify accounting standard (US GAAP vs. IFRS) for interest/dividend placement, apply the asset-up/cash-down rule in Indirect CFO, and check FCFF vs. FCFE capital-provider scope.',
        check: {
          prompt: 'Under US GAAP, in which Cash Flow Statement section must a corporation classify cash interest paid to bondholders and cash dividends paid to shareholders, respectively?',
          choices: [
            'Operating then financing',
            'Financing then operating cash',
            'Investing then financing cash',
            'Operating then investing cash',
          ],
          answerIndex: 0,
          rationale: 'US GAAP strictly classifies cash interest paid as an Operating cash outflow (CFO) and cash dividends paid to equity holders as a Financing cash outflow (CFF).',
        },
      },
      {
        heading: 'Financial Analysis Ratios — Liquidity, Activity, Solvency, Profitability, Cash Conversion Cycle & 3-/5-Factor DuPont ROE',
        keyTerms: ['current quick cash ratios', 'Cash Conversion Cycle DIO DSO DPO', 'interest coverage solvency leverage', 'three-factor DuPont ROE', 'five-factor DuPont tax interest burden'],
        content: 'Ratio analysis transforms raw financial statements into comparable insights across five core dimensions: Activity, Liquidity, Solvency, Profitability, and Valuation. Whenever a ratio pairs an income statement flow with a balance sheet stock (such as ROE, ROA, or Inventory Turnover), analysts use average balance sheet values to align timing. Liquidity ratios step down by asset immediacy: Current Ratio (CA / CL), Quick Ratio ((Cash + Marketable Securities + AR) / CL), and Cash Ratio ((Cash + Marketable Securities) / CL). Working-capital efficiency culminates in the Cash Conversion Cycle: CCC = DIO + DSO - DPO, measuring net days cash remains tied up between paying suppliers and collecting from customers (shorter is better). Solvency ratios measure long-term debt capacity via Debt-to-Equity, Financial Leverage (Average Assets / Average Equity), and Interest Coverage (EBIT / Interest Expense). DuPont decomposition reveals exact drivers of Return on Equity: the 3-Factor model breaks ROE = Net Profit Margin * Asset Turnover * Financial Leverage, while the 5-Factor model separates Net Profit Margin further into Tax Burden (NI / EBT) * Interest Burden (EBT / EBIT) * EBIT Margin (EBIT / Revenue) * Asset Turnover * Financial Leverage—showing immediately whether ROE rose from true operating margin gains or higher debt.',
        examples: [
          'With DIO = 50 days, DSO = 36.5 days, and DPO = 30 days, Cash Conversion Cycle equals 50 + 36.5 - 30 = 56.5 days.',
          'Under 3-Factor DuPont, a firm with 8% Net Profit Margin, 1.5x Asset Turnover, and 2.0x Financial Leverage generates ROE = 8% * 1.5 * 2.0 = 24.0%.',
          'Under 5-Factor DuPont, Tax Burden 0.75 * Interest Burden 0.90 * EBIT Margin 15% * Asset Turnover 1.2 * Leverage 2.0 yields ROE = 24.3%.',
        ],
        nonExamples: [
          'Including prepaid expenses and inventory inside the Quick Ratio numerator—only cash, marketable securities, and receivables qualify.',
          'Assuming a rising Tax Burden ratio (NI / EBT) means the company paid a higher tax rate—higher NI / EBT actually means a LOWER effective tax rate!',
        ],
        misconception: 'The single highest-frequency CFA Level I ratio trap is misreading Tax Burden (NI / EBT) and Interest Burden (EBT / EBIT): both are retention ratios, so a HIGHER ratio indicates a LOWER tax or interest burden!',
        dataRows: [
          ['Liquidity & CCC', 'Quick = (Cash+MktSec+AR)/CL; CCC = DIO + DSO - DPO (lower = faster cash cycle)', 'Adding DPO instead of subtracting DPO in the Cash Conversion Cycle'],
          ['3-Factor DuPont', 'ROE = Net Profit Margin * Asset Turnover * Financial Leverage (Avg Assets / Avg Equity)', 'Using Debt-to-Equity instead of Assets/Equity as the Leverage multiplier'],
          ['5-Factor DuPont', 'ROE = (NI/EBT) * (EBT/EBIT) * (EBIT/Rev) * (Rev/Assets) * (Assets/Equity)', 'Thinking a higher Tax Burden (NI/EBT) reflects a higher effective tax rate'],
        ],
        retrieval: [
          'Explain how a retailer can achieve a negative Cash Conversion Cycle and why that strengthens operating liquidity.',
          'Show algebraically how all intermediate denominators cancel in the 5-Factor DuPont equation to equal Net Income / Average Equity.',
        ],
        transfer: 'Verify CCC subtracts DPO, remember Assets/Equity = 1 + Debt/Equity for Leverage, and check that higher Tax/Interest Burden ratios mean lower taxes/interest.',
        check: {
          prompt: 'In the five-factor DuPont decomposition of ROE, what does an increase in the Tax Burden component (Net Income / EBT) indicate?',
          choices: [
            'Lower effective tax rate',
            'Higher statutory corporate tax rate',
            'Higher financial leverage multiple',
            'Lower operating EBIT profit margin',
          ],
          answerIndex: 0,
          rationale: 'Because Tax Burden equals Net Income / EBT = 1 - Effective Tax Rate, an increase in the ratio signifies that the firm retains a larger share of pre-tax income due to a lower effective tax rate.',
        },
      },
      {
        heading: 'Inventories (FIFO vs. LIFO), Long-Lived Assets (Depreciation/Impairment), Leases & Deferred Tax Assets/Liabilities',
        keyTerms: ['FIFO vs LIFO inflation effects', 'LIFO reserve conversion adjustments', 'depreciation straight-line vs DDB', 'US GAAP vs IFRS impairment reversal', 'deferred tax liabilities vs assets'],
        content: 'Cross-border comparability requires adjusting for US GAAP vs. IFRS accounting choices in inventories, fixed assets, leases, and income taxes. Under rising inventory prices and stable or growing unit volumes, LIFO (permitted under US GAAP ONLY, strictly prohibited under IFRS) yields higher COGS, lower pre-tax income, lower income taxes, higher operating cash flow, and lower ending inventory than FIFO. Analysts convert a LIFO firm to FIFO using the LIFO Reserve: FIFO Inventory = LIFO Inventory + LIFO Reserve, FIFO COGS = LIFO COGS - Change in LIFO Reserve, and Retained Earnings increase by LIFO Reserve * (1 - t) while Cash/DTL adjusts by LIFO Reserve * t. Under IFRS, inventories are carried at Lower of Cost and Net Realizable Value (NRV) with write-down reversals permitted up to original cost; US GAAP prohibits inventory impairment reversals and also forbids upward revaluation or impairment reversals on held-for-use long-lived assets (whereas IFRS allows both). Accelerated depreciation (Double-Declining Balance = 2/Life * Beginning NBV) fronts higher expense and lower net income early versus Straight-Line ((Cost - Salvage) / Life). Under both IFRS 16 and ASC 842, lessees recognize a Right-of-Use (ROU) asset and Lease Liability on-balance-sheet for leases exceeding 12 months. Temporary differences between financial Carrying Amount and Tax Base create Deferred Tax Liabilities (DTL: financial tax expense > taxes payable, e.g., accelerated tax depreciation) or Deferred Tax Assets (DTA: taxes payable > financial tax expense, e.g., warranty reserves or tax-loss carryforwards); a valuation allowance reduces US GAAP DTAs when realization is less likely than not.',
        examples: [
          'Buying 100 units at $10 then 100 units at $14 and selling 150 units yields FIFO COGS = $1,700 (Ending Inv $700) vs. LIFO COGS = $1,900 (Ending Inv $500).',
          'Converting LIFO Inventory of $500M with a $120M LIFO Reserve at a 25% tax rate raises FIFO Inventory to $620M, Retained Earnings by $90M, and DTL by $30M.',
          'A machine with Carrying Amount $80,000 and Tax Base $60,000 at a 25% enacted tax rate creates a DTL of ($80,000 - $60,000) * 0.25 = $5,000.',
        ],
        nonExamples: [
          'Applying LIFO inventory accounting or reversing a prior PP&E impairment loss in an audited US GAAP filing—both are strictly barred under US GAAP.',
          'Deducting salvage value from original cost before multiplying by 2 / Useful Life in Year 1 of Double-Declining Balance depreciation.',
        ],
        misconception: 'Candidates routinely subtract salvage value in Double-Declining Balance depreciation (never subtract salvage from the depreciable base; simply stop depreciating once NBV hits salvage) or mix up when temporary differences yield a DTA versus a DTL.',
        dataRows: [
          ['FIFO vs. LIFO Rising P', 'LIFO (GAAP only): Higher COGS, Lower NI/Taxes/Inv, Higher CFO; FIFO Inv = LIFO Inv + Reserve', 'Using LIFO under IFRS or forgetting (1 - t) when adjusting Retained Earnings'],
          ['Depr & Impairment', 'SL = (Cost-Salv)/Life; DDB = (2/Life)*Beg NBV; IFRS allows reversal, US GAAP forbids it', 'Subtracting salvage value in Year-1 DDB calculation'],
          ['Leases & Def Taxes', 'ROU Asset & Lease Liab on B/S; Asset CA > TB -> DTL; Liab CA > TB -> DTA; Rate drop cuts both', 'Confusing permanent differences (effective tax rate) with temporary differences (DTA/DTL)'],
        ],
        retrieval: [
          'Trace all four balance sheet and income statement adjustments required to restate a US GAAP LIFO company onto a comparable FIFO basis.',
          'Explain how a statutory corporate tax rate reduction affects existing Deferred Tax Liabilities and Deferred Tax Assets.',
        ],
        transfer: 'Verify IFRS vs. US GAAP immediately on LIFO and impairment-reversal prompts, check Asset CA vs. TB for DTL/DTA direction, and never subtract salvage at the start of DDB.',
        check: {
          prompt: 'During a period of steadily rising inventory costs and stable unit volumes, which financial metric is HIGHER under LIFO than under FIFO?',
          choices: [
            'Operating cash flow',
            'Ending balance sheet inventory',
            'Reported gross profit margin',
            'Pre-tax accounting net income',
          ],
          answerIndex: 0,
          rationale: 'Under rising prices, LIFO assigns higher recent costs to COGS, reducing taxable income and income taxes paid, which directly results in higher operating cash flow than FIFO.',
        },
      },
      {
        heading: 'Corporate Issuers — Capital Structure, WACC, Capital Allocation (NPV/IRR/ROIC), Working Capital & Corporate Governance',
        keyTerms: ['Weighted Average Cost of Capital WACC', 'Modigliani-Miller tax shield tradeoff', 'ROIC vs WACC value creation', 'working capital liquidity management', 'principal-agent corporate governance'],
        content: 'Corporate Issuers examines how boards and executives source capital, select value-creating investments, manage short-term liquidity, and align stakeholder incentives. Weighted Average Cost of Capital blends target market-value weights of debt, preferred equity, and common equity: WACC = w_d * r_d * (1 - t) + w_p * r_p + w_e * r_e, applying the marginal tax shield solely to debt because interest is tax-deductible while dividends are not. Under Modigliani-Miller Proposition I without taxes, capital structure is irrelevant; introducing corporate taxes adds the debt tax shield (V_L = V_U + t * D), while static trade-off theory balances marginal tax-shield gains against rising costs of financial distress to determine optimal leverage. Capital allocation evaluates long-term projects using incremental after-tax cash flows—excluding sunk costs while including opportunity costs and cannibalization externalities—creating shareholder value whenever NPV > 0 or Return on Invested Capital (ROIC = NOPAT / Invested Capital) exceeds WACC. Working capital management balances primary liquidity sources (cash, short-term marketable securities, revolving credit lines) against secondary sources (asset sales, debt restructuring, equity issuance). Sound corporate governance mitigates principal-agent conflicts between shareholders and managers through independent boards, one-share-one-vote structures (avoiding entrenched dual-class control), independent audit/compensation committees, and transparent ESG risk oversight.',
        examples: [
          'With 40% target debt at 6% pre-tax yield (25% tax rate) and 60% equity at 11% cost, WACC = 0.40(6%)(0.75) + 0.60(11%) = 1.80% + 6.60% = 8.40%.',
          'A firm earning EBIT of $200M at a 25% tax rate on $1,000M of invested capital achieves ROIC = $150M / $1,000M = 15.0%, creating value whenever WACC < 15.0%.',
          'Under static trade-off theory, adding debt lifts firm value until marginal financial distress costs outweigh the marginal interest tax shield.',
        ],
        nonExamples: [
          'Including a $500,000 market feasibility study already paid last year as an initial cash outflow in a new plant NPV model—sunk costs are irrelevant.',
          'Applying the (1 - t) tax shield to preferred stock dividends or using historical book-value weights instead of target market-value weights in WACC.',
        ],
        misconception: 'Candidates frequently apply the corporate tax shield (1 - t) to preferred equity or treat cannibalization of existing product sales as irrelevant (unlike sunk costs, cannibalization IS an incremental opportunity cost that must be included!).',
        dataRows: [
          ['WACC Mechanics', 'WACC = w_d*r_d*(1-t) + w_p*r_p + w_e*r_e using target market-value weights', 'Applying tax shield to preferred dividends or using book-value weights'],
          ['Capital Allocation', 'Include incremental CFs, opportunity costs & cannibalization; EXCLUDE sunk costs; ROIC > WACC', 'Including prior sunk feasibility fees or ignoring cannibalization losses'],
          ['Structure & Gov', 'MM + Taxes: V_L = V_U + tD; Trade-off balances distress; Independent boards curb agency costs', 'Assuming staggered boards or dual-class shares strengthen minority shareholder rights'],
        ],
        retrieval: [
          'Distinguish primary sources of corporate liquidity from secondary sources and explain why relying on secondary sources signals distress.',
          'Contrast how sunk costs and cannibalization externalities are treated when projecting incremental project cash flows.',
        ],
        transfer: 'Verify WACC uses marginal after-tax debt cost and market weights, exclude sunk costs but include cannibalization, and check governance choices for board independence and shareholder alignment.',
        check: {
          prompt: 'Which capital-allocation cost item must an analyst EXCLUDE when modeling incremental after-tax cash flows for a proposed factory expansion?',
          choices: [
            'Prior sunk research expense',
            'Existing product cannibalization loss',
            'Foregone land sale opportunity',
            'Incremental net working capital outlay',
          ],
          answerIndex: 0,
          rationale: 'Sunk costs already incurred before the investment decision cannot be recovered regardless of project acceptance and must be excluded, whereas opportunity costs, cannibalization, and working capital changes are incremental.',
        },
      },
    ],
  },
  {
    unit: 3,
    title: 'Chapter 3: Equity, Fixed Income, Derivatives & Alternative Investments',
    summary: 'Analyze equity market organization, index weighting, market efficiency, and valuation (DDM/Gordon/multiples); price bonds via spot/forward rates, current yield, and YTM while managing duration, convexity, and credit risk; apply no-arbitrage pricing and put-call parity across derivatives; and evaluate private equity, real estate, infrastructure, hedge fund fees, and commodities.',
    sections: [
      {
        heading: 'Equity Markets — Market Organization, Price/Equal/Market-Cap Indices, Market Efficiency & Equity Valuation (DDM/Gordon/Multiples)',
        keyTerms: ['margin call trigger price', 'price equal market-cap indices', 'weak semi-strong and strong efficiency', 'Gordon Growth Model DDM', 'justified leading P/E multiple'],
        content: 'Equity analysis spans market microstructure, index construction, market efficiency, and intrinsic valuation. Investors execute via market orders (immediate execution, price uncertainty), limit orders (price certainty, execution uncertainty), or stop orders (triggered once price crosses a threshold). Buying on margin magnifies returns and losses; a long margin call occurs when equity falls to maintenance margin at P_call = P0 * [(1 - Initial Margin) / (1 - Maintenance Margin)]. Index weighting alters factor exposure: Price-Weighted indices behave like holding one share of each stock (affected by stock splits), Equal-Weighted indices require periodic rebalancing and tilt toward smaller firms, and Market-Cap Weighted indices reflect true market value while overweighting overvalued momentum leaders. Under the Efficient Market Hypothesis, Weak-Form efficiency invalidates technical analysis, Semi-Strong efficiency incorporates all public data (invalidating routine fundamental analysis of public filings), and Strong-Form incorporates private insider information. Intrinsic equity valuation applies Present Value models—especially the Gordon Growth Model V0 = D1 / (r - g), where D1 = D0*(1 + g) and sustainable growth g = ROE * (1 - Payout)—alongside Justified Leading P/E = Payout / (r - g) and Enterprise Value (EV = Market Cap + Total Debt + Preferred - Cash) multiples for capital-structure-neutral comparisons.',
        examples: [
          'Buying a $60 stock with 50% initial margin and 25% maintenance margin triggers a margin call at $60 * (0.50 / 0.75) = $40.00.',
          'A company paying D0 = $2.00 growing steadily at g = 5% with required return r = 10% has intrinsic value V0 = ($2.00 * 1.05) / (0.10 - 0.05) = $42.00.',
          'With 40% dividend payout, 10% required return, and 6% growth, the stock\'s Justified Leading P/E equals 0.40 / (0.10 - 0.06) = 10.0x.',
        ],
        nonExamples: [
          'Using current dividend D0 instead of next-year dividend D1 = D0*(1 + g) in the Gordon Growth Model numerator.',
          'Assuming a stock split requires rebalancing an Equal-Weighted index without noting that a Price-Weighted index must adjust its divisor.',
        ],
        misconception: 'The classic Gordon Growth trap is plugging D0 ("just paid") directly into the numerator instead of growing it one year to D1, or forgetting to subtract Cash when computing Enterprise Value.',
        dataRows: [
          ['Orders & Margin', 'Long Margin Call = P0*(1-IM)/(1-MM); Limit = price cap; Stop = triggers at threshold', 'Using maintenance margin in the numerator instead of the denominator'],
          ['Indices & EMH', 'Price-Wtd (split divisor); Equal-Wtd (rebalance); Cap-Wtd (momentum); Semi-Strong = public info', 'Thinking technical analysis beats weak-form efficient markets consistently'],
          ['Equity Valuation', 'V0 = D1 / (r - g); g = ROE*(1-Payout); EV = MCap + Debt + Pref - Cash', 'Plugging D0 instead of D1 into V0 or adding Cash instead of subtracting Cash in EV'],
        ],
        retrieval: [
          'Explain why an Equal-Weighted equity index requires frequent rebalancing whereas a Market-Cap Weighted index naturally rebalances with prices.',
          'Distinguish what information sets are reflected under Weak-Form, Semi-Strong-Form, and Strong-Form market efficiency.',
        ],
        transfer: 'Verify "just paid" (D0) vs. "expected next year" (D1) on every DDM item, subtract cash for Enterprise Value, and link each EMH tier cleanly to technical, fundamental, or insider info.',
        check: {
          prompt: 'Which form of market efficiency implies that consistently earning abnormal risk-adjusted returns using publicly available financial statements is impossible?',
          choices: [
            'Semi-strong efficiency',
            'Weak-form historical efficiency',
            'Adaptive behavioral efficiency',
            'Private liquidity efficiency',
          ],
          answerIndex: 0,
          rationale: 'Semi-strong-form efficiency states that security prices fully and rapidly reflect all publicly available information, rendering routine fundamental analysis of public filings unable to earn persistent alpha.',
        },
      },
      {
        heading: 'Fixed Income Features — Bond Pricing, Spot vs. Forward Rates, Current Yield & Yield-to-Maturity',
        keyTerms: ['coupon rate vs YTM discount premium', 'flat price vs full dirty price', 'spot zero-coupon curve pricing', 'implied forward rate bootstrapping', 'current yield vs yield-to-maturity'],
        content: 'Fixed income pricing links promised coupon and principal cash flows to market discount rates across maturities. Bond prices move inversely to Yield-to-Maturity (YTM): when Coupon Rate < YTM, a bond trades at a discount below par; when Coupon Rate = YTM, it trades at par; and when Coupon Rate > YTM, it trades at a premium—converging smoothly toward par at maturity ("pull to par"). Between coupon dates, buyers pay the Full (Dirty) Price equal to the quoted Flat (Clean) Price plus Accrued Interest. Current Yield (Annual Coupon / Flat Price) captures income return only and ignores capital gain/loss amortization to par, whereas YTM is the internal rate of return assuming the bond is held to maturity with no default and all coupons reinvested at the YTM. Arbitrage-free valuation prices each cash flow individually using zero-coupon Spot Rates (z1, z2, ..., zn), eliminating dependence on coupon structure. Implied Forward Rates bridge spot rates across horizons via no-arbitrage compounding: (1 + S2)^2 = (1 + S1) * (1 + f_1y1y), ensuring an investor earns the same cumulative return locking in a 2-year zero or rolling a 1-year zero into a 1-year forward contract.',
        examples: [
          'A 3-year 5% annual-pay $1,000 par bond priced at 7% YTM equals 50/1.07 + 50/1.07^2 + 1050/1.07^3 = $947.51 (discount bond because 5% < 7%).',
          'A 6% coupon bond quoted at $960 flat price has Current Yield = $60 / $960 = 6.25%, which understates YTM because the bond also earns a $40 pull-to-par gain.',
          'Given 1-year spot rate S1 = 4% and 2-year spot rate S2 = 5%, the implied 1-year forward rate one year from now is (1.05^2 / 1.04) - 1 = 6.01%.',
        ],
        nonExamples: [
          'Paying the Flat (Clean) quoted price at settlement between coupon dates—actual settlement requires paying Full (Dirty) Price including accrued interest.',
          'Assuming a callable bond\'s Yield-to-Maturity exceeds its Yield-to-Call when interest rates fall sharply and the bond trades above call price.',
        ],
        misconception: 'Candidates often forget to halve the annual coupon and YTM and double the number of periods for semiannual-pay bonds, or invert flat vs. full price at trade settlement.',
        dataRows: [
          ['Par/Disc/Prem', 'Coupon < YTM -> Discount; Coupon = YTM -> Par; Coupon > YTM -> Premium; Full = Flat + AI', 'Settling a bond trade at flat price without adding accrued interest'],
          ['Yield Measures', 'Current Yield = Coupon / Price (ignores pull to par); YTM assumes hold & reinvest at YTM', 'Using Current Yield as total expected return on deep-discount bonds'],
          ['Spot & Forward', '(1 + S2)^2 = (1 + S1)*(1 + f_1y1y); Spot rates eliminate coupon reinvestment distortion', 'Approximating forward rate linearly as 2*S2 - S1 when exact compounding is tested'],
        ],
        retrieval: [
          'Explain why a bond\'s Full (Dirty) Price jumps up right before a coupon date and drops by the coupon amount on the payment date, while the Flat Price moves smoothly.',
          'Derive the no-arbitrage 1y1y forward rate equation from 1-year and 2-year zero-coupon spot rates.',
        ],
        transfer: 'Check annual vs. semiannual frequency immediately, confirm Discount/Par/Premium from Coupon vs. YTM, and apply (1+S2)^2 / (1+S1) - 1 for forward rates.',
        check: {
          prompt: 'Which fixed-income price includes accrued interest earned since the last coupon payment and represents the exact cash amount exchanged at settlement?',
          choices: [
            'Full dirty price',
            'Flat clean quoted price',
            'Par redemption face value',
            'Call schedule strike price',
          ],
          answerIndex: 0,
          rationale: 'The Full (Dirty) Price equals the Flat (Clean) Price plus accrued interest and is the exact invoice amount the buyer pays the seller upon trade settlement.',
        },
      },
      {
        heading: 'Interest Rate & Credit Risk — Macaulay, Modified & Effective Duration, Convexity & Credit Risk Spreads',
        keyTerms: ['Macaulay vs Modified duration', 'Effective duration embedded options', 'convexity price curvature adjustment', 'investment horizon duration gap', 'credit spread PD and LGD'],
        content: 'Managing fixed-income portfolios demands precise measurement of both interest rate sensitivity and credit default risk. Macaulay Duration measures the present-value-weighted average time (in years) until a bond\'s cash flows are received; Modified Duration equals Macaulay Duration / (1 + YTM / m) and estimates the linear percentage price drop for a 1% parallel rise in yield. Duration rises with longer maturity, lower coupon rate, and lower YTM—meaning long-maturity zero-coupon bonds exhibit the highest interest rate risk. For bonds with embedded options (callable or putable bonds) whose cash flows change when yields shift, analysts MUST use Effective Duration = (V_- - V_+) / (2 * V0 * dy) rather than Modified Duration; callable bonds exhibit negative convexity when yields drop near the call price. Adding Convexity improves price estimates for large yield shifts: %DeltaP approx -ModDur * dy + 0.5 * Convexity * (dy)^2; positive convexity makes option-free bonds rise MORE when yields fall than they drop when yields rise. Comparing Macaulay Duration against Investment Horizon reveals net risk: if Horizon > MacDur, reinvestment risk dominates; if Horizon < MacDur, market price risk dominates; if Horizon = MacDur, the two risks offset (duration gap = 0). Credit risk quantifies Expected Loss = Probability of Default (PD) * Loss Given Default (1 - Recovery Rate), priced into yield spreads alongside liquidity and seniority (secured > senior unsecured > subordinated).',
        examples: [
          'A semiannual bond with Macaulay Duration 6.36 and 6% YTM has Modified Duration = 6.36 / (1 + 0.03) = 6.17.',
          'With Modified Duration 6.0 and Convexity 50, a +100 bps (+0.01) yield rise changes bond price by -6.0(0.01) + 0.5(50)(0.01)^2 = -6.00% + 0.25% = -5.75%.',
          'A corporate issuer with 2.0% annual Probability of Default and 40% Recovery Rate (60% LGD) carries an Expected Loss of 0.02 * 0.60 = 1.20% (120 bps).',
        ],
        nonExamples: [
          'Using Modified Duration to estimate price sensitivity of a callable bond trading near its call price—Effective Duration is mandatory when cash flows are rate-dependent.',
          'Subtracting the convexity adjustment when yields rise—for option-free bonds, +0.5 * Convexity * (dy)^2 is ALWAYS positive regardless of whether dy is positive or negative!',
        ],
        misconception: 'Candidates frequently flip the sign of the convexity term when yields rise; because (dy)^2 is always positive, positive convexity ALWAYS cushions price declines and amplifies price gains!',
        dataRows: [
          ['Duration Types', 'ModDur = MacDur / (1 + YTM/m); EffDur = (V_- - V_+)/(2*V0*dy) for embedded options', 'Applying Modified Duration to callable or putable bonds'],
          ['Convexity & Gap', '%dP = -ModDur*dy + 0.5*Conv*dy^2; Horizon < MacDur -> Price Risk; Horizon > MacDur -> Reinv Risk', 'Making the convexity term negative when interest rates increase'],
          ['Credit Spreads', 'Expected Loss = PD * (1 - Recovery Rate); Senior Secured > Senior Unsecured > Subordinated', 'Multiplying PD by Recovery Rate instead of Loss Given Default (1 - RR)'],
        ],
        retrieval: [
          'Explain why a callable bond experiences price compression and negative convexity when market interest rates fall significantly.',
          'Contrast how an investor with a 2-year horizon versus a 10-year horizon is affected by an immediate yield spike on a 6-year Macaulay Duration bond.',
        ],
        transfer: 'Verify option-free vs. callable before picking Modified vs. Effective Duration, keep +0.5*Conv*(dy)^2 positive for option-free bonds, and use (1 - Recovery) for Expected Loss.',
        check: {
          prompt: 'Which duration measure is specifically required to evaluate interest rate sensitivity for a callable corporate bond whose future cash flows depend on yield changes?',
          choices: [
            'Effective duration',
            'Macaulay cash-flow duration',
            'Modified yield-to-maturity duration',
            'Linear coupon-weighted duration',
          ],
          answerIndex: 0,
          rationale: 'Effective duration recalculates bond prices across benchmark yield shifts while allowing embedded option exercise to alter cash flows, making it mandatory for callable and putable bonds.',
        },
      },
      {
        heading: 'Derivatives — Forwards, Futures, Swaps, Option Payoffs, No-Arbitrage & Put-Call Parity',
        keyTerms: ['forward vs futures counterparty risk', 'no-arbitrage cost of carry pricing', 'interest rate swap fixed vs floating', 'call and put payoff vs profit', 'Put-Call Parity synthetic replication'],
        content: 'Derivatives derive value from underlying assets and are priced strictly by replication and no-arbitrage rather than investor risk aversion. Forward commitments (forwards, futures, swaps) obligate both parties to transact: OTC forwards are customizable with bilateral counterparty default risk, whereas exchange-traded futures are standardized, centrally cleared, and marked-to-market daily via margin accounts. The no-arbitrage forward price equals F0(T) = [S0 - PV(Benefits) + PV(Costs)] * (1 + r)^T, meaning cash dividends reduce forward prices while storage costs raise them; at initiation, forward VALUE is zero, whereas forward PRICE is fixed. Plain-vanilla interest rate swaps exchange fixed payments for floating payments on a notional principal (never exchanged) and behave like a series of off-market forward contracts. Contingent claims (options) grant asymmetric rights: long call payoff = max(0, S_T - K) and long put payoff = max(0, K - S_T), with net profit subtracting the upfront premium (maximum loss for buyers is the premium; call writers face unlimited upside risk). For European options on non-dividend-paying stocks with identical strike K and maturity T, Put-Call Parity links fiduciary call and protective put portfolios strictly: C0 + K / (1 + r)^T = P0 + S0, enabling exact synthetic replication and arbitrage detection.',
        examples: [
          'A $100 stock paying a dividend with PV = $2 at a 5% 1-year risk-free rate has no-arbitrage forward price F0 = ($100 - $2) * 1.05 = $102.90.',
          'Buying a $60-strike call for $5 and holding to S_T = $68 produces payoff max(0, 68 - 60) = $8 and net profit $8 - $5 = +$3.',
          'Under Put-Call Parity with S0 = $50, K = $50, r = 5% (1 yr), and C0 = $8.00, fair European put price is P0 = $8.00 + ($50 / 1.05) - $50 = $5.62.',
        ],
        nonExamples: [
          'Assuming forward contract VALUE at initiation equals the forward PRICE F0—at initiation, value is $0 because neither party pays cash.',
          'Applying European Put-Call Parity with undiscounted strike K instead of PV(K) = K / (1 + r)^T.',
        ],
        misconception: 'Candidates frequently confuse derivative PRICE (the agreed delivery price F0 set at t = 0) with derivative VALUE (zero at t = 0, fluctuating thereafter), or omit discounting strike K in Put-Call Parity.',
        dataRows: [
          ['Forwards & Futures', 'F0 = [S0 - PV(Ben) + PV(Cost)]*(1+r)^T; Value at t=0 is $0; Futures mark-to-market daily', 'Equating initial forward value with forward price F0 or forgetting PV(dividends)'],
          ['Option Payoffs', 'Call = max(0, ST-K); Put = max(0, K-ST); Profit subtracts premium; Short call = unlimited loss', 'Forgetting to subtract the upfront option premium when asked for Profit vs. Payoff'],
          ['Put-Call Parity', 'C + PV(K) = P + S (Fiduciary Call = Protective Put); rearrange for any synthetic position', 'Using face strike K rather than discounted PV(K) in Put-Call Parity'],
        ],
        retrieval: [
          'Derive how to synthesize a long stock position using European calls, European puts, and a risk-free zero-coupon bond via Put-Call Parity.',
          'Explain why higher expected asset volatility increases the value of BOTH European call options and European put options.',
        ],
        transfer: 'Separate Payoff from Profit carefully, check PV(K) discounting in Put-Call Parity, and verify whether dividends/benefits subtract from S0 in forward pricing.',
        check: {
          prompt: 'In European Put-Call Parity (C + PV(K) = P + S), which two portfolios hold identical payoffs at expiration when free of arbitrage?',
          choices: [
            'Fiduciary call & protective put',
            'Covered call and naked equity straddle',
            'Short forward and long iron butterfly',
            'Bull debit spread and bear zero collar',
          ],
          answerIndex: 0,
          rationale: 'Put-Call Parity equates a fiduciary call (long European call plus risk-free bond paying K at T) to a protective put (long underlying stock plus long European put at strike K).',
        },
      },
      {
        heading: 'Alternative Investments — Private Equity, Real Estate, Infrastructure, Hedge Funds (2-and-20/High-Water Mark) & Commodities',
        keyTerms: ['private equity LBO venture J-curve', 'real estate NOI and cap rate', 'hedge fund 2-and-20 high-water mark', 'hard vs soft hurdle rate fees', 'commodity contango vs backwardation'],
        content: 'Alternative investments—private capital, real estate, infrastructure, hedge funds, and commodities—offer low correlation to traditional stocks and bonds alongside illiquidity, fee complexity, and specialized valuation risks. Private Equity spans Venture Capital (early-stage growth equity with high failure rates) and Leveraged Buyouts (acquiring mature cash-generative firms using substantial debt); fund returns typically follow a J-curve (negative early IRRs due to management fees and upfront deployment before harvesting exits), managed via Limited Partner (LP) commitments and General Partner (GP) carried interest with clawback provisions. Real Estate delivers income and inflation hedging, valued via Net Operating Income (NOI) divided by the Capitalization Rate (Value = NOI / Cap Rate) or accessed liquidly via publicly traded REITs. Infrastructure spans brownfield (operational, stable cash flows) versus greenfield (new construction, higher development risk) assets. Hedge funds typically charge a "2-and-20" structure—a 2% management fee on AUM plus a 20% incentive fee on profits—often constrained by a Hurdle Rate (hard hurdle pays incentive only on returns ABOVE the hurdle; soft hurdle pays on ALL profits once cleared) and a High-Water Mark (HWM) preventing GPs from collecting incentive fees twice for recovering prior losses. Commodity futures total return combines collateral yield, spot price change, and roll yield—positive roll yield occurs in backwardation (futures < spot) and negative roll yield occurs in contango (futures > spot).',
        examples: [
          'A $100M hedge fund rising to $120M with 2-and-20 fees calculated independently on ending AUM charges $2.4M management + $4.0M incentive = $6.4M total fees (net investor return 13.6%).',
          'Under an 8% hard hurdle on the same $100M -> $120M gain, the 20% incentive fee applies only to ($20M - $8M) = $12M, cutting incentive fee to $2.4M.',
          'If a fund peaks at a $120M High-Water Mark, drops to $105M, and recovers to $115M, Year-3 incentive fee equals $0 because NAV remains below $120M.',
        ],
        nonExamples: [
          'Charging a 20% performance fee on a recovery from $105M to $115M when a $120M High-Water Mark is active.',
          'Describing contango (futures price > spot price) as generating positive roll yield—rolling long contracts forward in contango buys higher-priced contracts, producing NEGATIVE roll yield.',
        ],
        misconception: 'Candidates frequently confuse Hard vs. Soft Hurdles (hard pays only on excess above the hurdle; soft catches up to the full profit once cleared) or reverse Contango vs. Backwardation roll yields.',
        dataRows: [
          ['Hedge Fund Fees', 'Mgmt = % * AUM; Incentive = % * Gain above HWM/Hard Hurdle (net or indep of mgmt fee)', 'Charging incentive fees on recovery gains still below a prior High-Water Mark'],
          ['Private Cap & RE', 'PE J-curve + GP clawback; Real Estate Value = NOI / Cap Rate; Brownfield < Greenfield risk', 'Multiplying NOI by Cap Rate instead of dividing NOI by Cap Rate'],
          ['Commodities', 'Backwardation (Futures < Spot) -> Positive Roll Yield; Contango (Futures > Spot) -> Negative', 'Claiming contango produces positive roll yield for long futures holders'],
        ],
        retrieval: [
          'Contrast how a 2-and-20 hedge fund incentive fee differs when computed independently of management fees versus net of management fees.',
          'Explain why private equity funds exhibit a J-curve return profile during their early vintage years.',
        ],
        transfer: 'Read hedge fund fee terms line by line (beginning vs. ending AUM, independent vs. net of management fee, hard vs. soft hurdle, active HWM) and verify backwardation = positive roll yield.',
        check: {
          prompt: 'Which hedge fund fee provision prevents a manager from earning incentive fees on portfolio gains that merely recover previous investment losses?',
          choices: [
            'High-water mark',
            'Soft catch-up hurdle rate',
            'Lockup redemption period',
            'Redemption notice window',
          ],
          answerIndex: 0,
          rationale: 'A High-Water Mark records the highest net asset value previously achieved by the fund, ensuring the manager collects new incentive fees only on net profits surpassing that peak.',
        },
      },
    ],
  },
  {
    unit: 4,
    title: 'Chapter 4: Portfolio Management & Ethical / Professional Standards',
    summary: 'Apply Modern Portfolio Theory, risk aversion, CAL, CML, CAPM, beta, SML, Sharpe, Treynor, M-squared, and Jensen alpha; construct Investment Policy Statements incorporating behavioral finance, risk governance, and fintech; and master CFA Institute Code of Ethics, Standards I–VII, and GIPS Standards.',
    sections: [
      {
        heading: 'Modern Portfolio Theory — Risk Aversion, CAL, CML, Efficient Frontier & Systematic vs. Unsystematic Risk',
        keyTerms: ['utility function risk aversion A', 'Capital Allocation Line CAL', 'Capital Market Line CML', 'Markowitz efficient frontier GMVP', 'systematic vs unsystematic risk'],
        content: 'Modern Portfolio Theory (MPT) formalizes how rational, risk-averse investors construct optimal portfolios balancing expected return against variance. Investor utility is modeled as U = E(R) - 0.5 * A * sigma^2, where higher risk aversion A steepens indifference curves and demands greater return per unit of variance (A > 0 risk-averse, A = 0 risk-neutral, A < 0 risk-seeking). Plotting all feasible risky combinations yields the Markowitz Efficient Frontier—the upper envelope extending northeast from the Global Minimum-Variance Portfolio (GMVP) offering the highest expected return for each risk level. Introducing a risk-free asset creates linear Capital Allocation Lines (CALs) connecting R_f to risky portfolios; the optimal tangency line maximizing the Sharpe Ratio slope [E(R_p) - R_f] / sigma_p under homogeneous expectations is the Capital Market Line (CML), where every investor holds a mix of the risk-free asset and the same optimal Market Portfolio (Two-Fund Separation Theorem), borrowing at R_f to move northeast beyond 100% market weight. Crucially, total risk splits into Unsystematic (idiosyncratic, firm-specific) risk—which diversification eliminates cheaply and receives ZERO expected return reward—and Systematic (non-diversifiable market) risk, which alone earns a risk premium in equilibrium.',
        examples: [
          'For a risk-averse investor with A = 3, an asset with E(R) = 12% and sigma = 20% delivers utility U = 0.12 - 0.5(3)(0.20)^2 = 0.12 - 0.06 = 6.0%.',
          'Allocating 70% to a risky portfolio (E(R) = 12%, sigma = 20%) and 30% to a 4% T-bill produces CAL expected return 0.7(12%) + 0.3(4%) = 9.6% and sigma = 0.7(20%) = 14.0%.',
          'Adding 25 uncorrelated stocks eliminates most unsystematic risk, leaving systematic market beta as the sole priced risk factor.',
        ],
        nonExamples: [
          'Using standard deviation in percentage points (20) rather than decimals (0.20) inside U = E(R) - 0.5 * A * sigma^2—always convert returns and volatility to decimals!',
          'Claiming investors earn extra expected return for holding concentrated firm-specific unsystematic risk.',
        ],
        misconception: 'Candidates routinely enter 20 instead of 0.20 in the utility equation or assume the CML prices individual stocks (the CML plots ONLY efficient diversified portfolios along sigma; individual securities are priced on the SML using beta!).',
        dataRows: [
          ['Utility & CAL', 'U = E(R) - 0.5*A*sigma^2 (use decimals!); CAL slope = (E(Rp) - Rf) / sigma_p', 'Plugging whole-number percentages into sigma^2 in the utility formula'],
          ['CML & Frontier', 'CML connects Rf to Market Portfolio (efficient portfolios ONLY); X-axis = total risk sigma', 'Plotting single undiversified stocks on the Capital Market Line'],
          ['Risk Decomposition', 'Total Risk = Systematic (priced, non-diversifiable) + Unsystematic (diversifiable, unpriced)', 'Expecting equilibrium risk premiums for diversifiable firm-specific risk'],
        ],
        retrieval: [
          'Explain why an investor with higher risk aversion A chooses a portfolio further southwest along the same Capital Market Line rather than picking a different risky tangency portfolio.',
          'Contrast the X-axis risk metric and eligible securities of the Capital Market Line (CML) versus the Security Market Line (SML).',
        ],
        transfer: 'Convert E(R) and sigma to decimals in utility problems, check CML = total risk sigma for efficient portfolios only, and remember markets price systematic risk exclusively.',
        check: {
          prompt: 'Which component of total investment risk cannot be eliminated through portfolio diversification and therefore commands an expected return premium?',
          choices: [
            'Systematic market risk',
            'Unsystematic company-specific risk',
            'Idiosyncratic operational execution risk',
            'Diversifiable single-issuer risk',
          ],
          answerIndex: 0,
          rationale: 'Systematic (market) risk reflects economy-wide factors affecting all assets simultaneously, cannot be diversified away, and is the sole risk component compensated with an expected return premium.',
        },
      },
      {
        heading: 'Asset Pricing & Performance — CAPM, Beta, Security Market Line (SML), Sharpe, Treynor, M-Squared & Jensen Alpha',
        keyTerms: ['beta systematic sensitivity', 'CAPM Security Market Line SML', 'Sharpe Ratio vs Treynor Ratio', 'M-squared risk-adjusted return', 'Jensen alpha overvalued undervalued'],
        content: 'The Capital Asset Pricing Model (CAPM) translates systematic risk into an exact required return for any individual asset or portfolio: E(R_i) = R_f + beta_i * [E(R_m) - R_f], where beta_i = Cov(R_i, R_m) / Var(R_m) = rho_i,m * (sigma_i / sigma_m). Portfolio beta is simply the market-value weighted average of constituent betas. Plotting required return against beta generates the Security Market Line (SML), whose intercept is R_f and slope is the equity risk premium [E(R_m) - R_f]. Any security whose forecasted return plots ABOVE the SML delivers positive alpha (undervalued -> Buy!), while any security plotting BELOW the SML carries negative alpha (overvalued -> Sell!). Four complementary risk-adjusted performance metrics evaluate realized portfolios: Sharpe Ratio = (R_p - R_f) / sigma_p (rewards total risk; ideal for standalone portfolios), M-Squared = R_f + [(R_p - R_f) / sigma_p] * sigma_m (expresses Sharpe outperformance in percentage terms relative to the benchmark via M^2 alpha = M^2 - R_m), Treynor Ratio = (R_p - R_f) / beta_p (rewards systematic risk; ideal for diversified sub-portfolios), and Jensen Alpha = R_p - [R_f + beta_p * (R_m - R_f)] (excess return above CAPM expectation).',
        examples: [
          'A stock with correlation 0.75 to the market, sigma_i = 24%, and sigma_m = 15% has beta = 0.75 * (24 / 15) = 1.20.',
          'With R_f = 3%, market return R_m = 9%, and beta = 1.20, CAPM required return is 3% + 1.20 * (9% - 3%) = 10.2%; if the stock is forecast to return 12.0%, it plots ABOVE the SML and is undervalued (+1.8% alpha).',
          'A portfolio returning 14% (sigma = 20%) when R_f = 4%, R_m = 10%, and sigma_m = 16% earns Sharpe = 0.50, M^2 = 4% + 0.50(16%) = 12.0%, and M^2 alpha = +2.0%.',
        ],
        nonExamples: [
          'Labeling a stock plotting ABOVE the Security Market Line as "overvalued"—higher expected return for its beta means the current market price is TOO LOW (undervalued)!',
          'Subtracting R_f twice when the prompt already gives the Equity Risk Premium [E(R_m) - R_f] instead of the total market return E(R_m).',
        ],
        misconception: 'Two frequent CAPM traps: (1) confusing "expected market return" with "market risk premium" (never subtract R_f from a given risk premium!), and (2) reversing SML mispricing—above the SML is UNDERVALUED, below the SML is OVERVALUED.',
        dataRows: [
          ['Beta & CAPM', 'beta = rho*(s_i/s_m); E(R) = Rf + beta*(Rm - Rf); Above SML = Undervalued (Buy!)', 'Subtracting Rf from a prompt that already supplies the Equity Risk Premium'],
          ['Total-Risk Metrics', 'Sharpe = (Rp - Rf)/sigma_p; M^2 = Rf + Sharpe*sigma_m (same ranking as Sharpe in %)', 'Using Sharpe Ratio to evaluate a small satellite sub-portfolio instead of Treynor'],
          ['Sys-Risk Metrics', 'Treynor = (Rp - Rf)/beta_p; Jensen Alpha = Rp - [Rf + beta_p*(Rm - Rf)]', 'Comparing Treynor Ratio on a portfolio with negative beta without adjusting sign'],
        ],
        retrieval: [
          'Explain why a stock plotting above the Security Market Line is considered undervalued rather than overvalued.',
          'State when an institutional allocator should rely on the Treynor Ratio and Jensen Alpha instead of the Sharpe Ratio.',
        ],
        transfer: 'Verify whether the prompt states "market return" or "market risk premium", check SML above = undervalued (buy), and match Sharpe/M^2 to total risk vs. Treynor/Alpha to systematic risk.',
        check: {
          prompt: 'How is an individual equity classified when its forecasted expected return plots strictly ABOVE the Security Market Line?',
          choices: [
            'Undervalued (positive alpha)',
            'Overvalued with negative CAPM alpha',
            'Fairly priced at equilibrium zero alpha',
            'Risk-free with zero systematic beta',
          ],
          answerIndex: 0,
          rationale: 'A security plotting above the Security Market Line offers a higher forecasted return than CAPM requires for its beta, indicating positive alpha and that its current market price is undervalued.',
        },
      },
      {
        heading: 'Investment Policy Statement (IPS), Behavioral Finance Biases, Portfolio Risk Management & Fintech',
        keyTerms: ['IPS RRTTLLU objectives constraints', 'ability vs willingness to take risk', 'cognitive vs emotional biases', 'enterprise risk budgeting and VaR', 'fintech machine learning DLT'],
        content: 'Effective portfolio management starts with a written Investment Policy Statement (IPS) tailored to the client\'s Return and Risk objectives alongside five core constraints (Liquidity, Time Horizon, Taxes, Legal/Regulatory, and Unique Circumstances—often remembered as RRTTLLU). Risk tolerance combines Ability to take risk (objective financial capacity driven by wealth, horizon, and liquidity needs) and Willingness to take risk (subjective psychological comfort); whenever Ability and Willingness conflict, the manager follows the MORE CONSERVATIVE (lower) of the two while educating the client. Behavioral finance separates Cognitive Errors (belief perseverance like conservatism/confirmation/hindsight bias and information-processing errors like anchoring/mental accounting/framing—best moderated via education and data) from Emotional Biases (loss aversion, overconfidence, endowment, regret aversion, status quo—harder to eliminate, often requiring accommodation in portfolio design). Risk governance sets an enterprise risk tolerance, allocates a Risk Budget across exposures, and monitors tail metrics such as Value at Risk (VaR: minimum loss expected over a horizon at a given confidence level, supplemented by stress testing and scenario analysis). Modern Fintech applies big data, supervised/unsupervised machine learning, natural language processing, robo-advisory automation, and distributed ledger technology (blockchain tokenization and smart contracts) while guarding against model overfitting and data privacy risks.',
        examples: [
          'A retired client has high financial Ability to bear volatility ($15M net worth, low spending) but low emotional Willingness (loses sleep over 5% dips); the IPS adopts the lower willingness constraint.',
          'An investor who refuses to sell an inherited losing stock solely to avoid realizing a loss exhibits Loss Aversion and Endowment Bias (emotional biases).',
          'A 1-day 5% VaR of $2.0M means there is a 5% probability the portfolio loses AT LEAST $2.0M in a single trading day (not a maximum loss cap!).',
        ],
        nonExamples: [
          'Overriding a client\'s low financial Ability to take risk just because the client declares an aggressive emotional Willingness to chase high returns.',
          'Interpreting 5% VaR of $2M as the worst possible loss the portfolio could ever suffer in one day—VaR measures the minimum loss inside the 5% tail, not the worst-case bound.',
        ],
        misconception: 'Candidates frequently confuse Cognitive Errors (adaptable through education/analysis) with Emotional Biases (accommodated in portfolio construction), or misstate VaR as a maximum loss rather than a minimum threshold in the loss tail.',
        dataRows: [
          ['IPS & Risk Tol', 'RRTTLLU (Return, Risk, Time, Tax, Liquidity, Legal, Unique); Conflict -> take LOWER of Ability/Willingness', 'Allowing high emotional willingness to override low financial ability'],
          ['Behavioral Biases', 'Cognitive (Conservatism, Anchoring, Framing -> Moderate) vs. Emotional (Loss Aversion, Overconf -> Adapt)', 'Treating deep-seated loss aversion as easily fixed by a single spreadsheet'],
          ['Risk & Fintech', 'VaR = minimum tail loss at confidence p (pair with Stress Tests); ML overfitting vs. DLT smart contracts', 'Claiming VaR defines the absolute maximum loss during a crisis'],
        ],
        retrieval: [
          'Explain the exact portfolio-construction rule when a client\'s Ability to take risk conflicts with their Willingness to take risk.',
          'Distinguish how an advisor addresses Cognitive Errors versus Emotional Biases when constructing an IPS.',
        ],
        transfer: 'Default to the more conservative bound whenever Ability vs. Willingness diverge, classify biases into Cognitive vs. Emotional first, and remember VaR states a minimum tail loss.',
        check: {
          prompt: 'When a client demonstrates high financial ability to bear volatility but low psychological appetite to tolerate losses, which risk tolerance should govern the IPS?',
          choices: [
            'Lower conservative bound',
            'Higher financial capacity bound',
            'Unweighted midpoint risk average',
            'Benchmark equity market volatility',
          ],
          answerIndex: 0,
          rationale: 'When Ability and Willingness to take risk conflict, CFA portfolio management guidance mandates adopting the more conservative (lower) tolerance—here the lower willingness bound—while educating the client.',
        },
      },
      {
        heading: 'CFA Institute Code of Ethics & Standards I–III (Professionalism, Integrity of Capital Markets & Duties to Clients)',
        keyTerms: ['Standard I stricter law rule', 'Standard II mosaic theory MNPI', 'Standard III loyalty fair dealing', 'Standard III(C) suitability IPS', 'Standard III(E) client confidentiality'],
        content: 'Ethics carries the highest standalone weight and decisive pass/fail scrutiny on CFA Level I. The Code of Ethics requires members and candidates to place the integrity of the profession and interests of clients above their own personal interests. Standard I (Professionalism) enforces the "Stricter Law" rule (I(A)): whenever local law conflicts with the Code and Standards, follow the STRICTER requirement; requires Independence and Objectivity (I(B)—rejecting lavish issuer-paid trips or gifts that compromise judgment, though modest client-funded gifts may be disclosed/approved per employer policy); bars Misrepresentation (I(C)—including plagiarism and guaranteeing returns); and prohibits Misconduct (I(D)) reflecting adversely on professional competence or integrity. Standard II (Integrity of Capital Markets) strictly forbids acting or causing others to act on Material Nonpublic Information (MNPI, II(A)) while explicitly PERMITTING Mosaic Theory (combining public data with non-material nonpublic insights through independent research), and bars Market Manipulation (II(B)) such as pump-and-dump or wash trading. Standard III (Duties to Clients) mandates Loyalty, Prudence, and Care (III(A)—including directing soft-dollar brokerage strictly to benefit clients), Fair Dealing (III(B)—disseminating investment recommendations equitably, NOT necessarily equally, across all clients simultaneously), Suitability (III(C)—evaluating investments in the context of the client\'s TOTAL portfolio and updated IPS), Performance Presentation (III(D)—fair, accurate, complete), and Preservation of Confidentiality (III(E)—broken ONLY for illegal client activity, legal requirement, or explicit client permission).',
        examples: [
          'If local securities law permits front-running client orders while Standard VI(B) forbids it, a CFA candidate MUST follow the stricter CFA Standard and abstain.',
          'An analyst combines public SEC filings with non-material observations from factory suppliers and competitor interviews to forecast earnings—permitted under Mosaic Theory (Standard II(A)).',
          'Under Standard III(B) Fair Dealing, an advisor may offer premium personalized phone consultations to higher-fee accounts provided all clients receive investment action changes simultaneously and no tier is disadvantaged.',
        ],
        nonExamples: [
          'Accepting an all-expenses-paid luxury resort trip from a corporate issuer\'s management team when commercial transport is available—violates Standard I(B) Independence and Objectivity.',
          'Releasing a buy recommendation to large institutional accounts two hours before distributing it to retail accounts—violates Standard III(B) Fair Dealing.',
        ],
        misconception: 'Two high-frequency Ethics traps: (1) Fair Dealing requires FAIR treatment, not identical service tiers (premium services are fine if disclosed and do not disadvantage other clients), and (2) Mosaic Theory is NEVER a loophole for trading on a single piece of Material Nonpublic Information.',
        dataRows: [
          ['Standard I', 'Follow STRICTER of law vs. Code; Modest gifts/disclose; Zero plagiarism or return guarantees', 'Assuming permissive local law overrides stricter CFA Standards'],
          ['Standard II', 'MNPI forbidden (must push for public disclosure); Mosaic Theory allowed; Zero manipulation', 'Calling a tip on unannounced M&A earnings "Mosaic Theory"'],
          ['Standard III', 'Clients first + Soft dollars benefit clients; Fair (not equal) dealing; Total-portfolio Suitability', 'Judging suitability of a volatile asset in isolation rather than total portfolio'],
        ],
        retrieval: [
          'Distinguish legitimate Mosaic Theory research from an unlawful Material Nonpublic Information (MNPI) violation under Standard II(A).',
          'List the exact three exceptions that permit disclosing confidential client information under Standard III(E).',
        ],
        transfer: 'Check Stricter Law on every cross-border vignette, distinguish issuer gifts (strict!) from client bonus gifts (disclose/written consent), and evaluate Suitability at the total-portfolio level.',
        check: {
          prompt: 'Under Standard II(A), what analytical practice allows an analyst to reach a material investment conclusion by combining public information with non-material nonpublic insights?',
          choices: [
            'Mosaic theory',
            'Selective pre-release tipping',
            'Front-running order allocation',
            'Directed soft-dollar brokerage',
          ],
          answerIndex: 0,
          rationale: 'Mosaic Theory permits analysts to piece together public data and non-material nonpublic observations through diligent independent analysis without violating the prohibition against trading on MNPI.',
        },
      },
      {
        heading: 'Standards IV–VII (Employers, Investment Analysis, Conflicts, CFA Member Responsibilities) & GIPS Standards',
        keyTerms: ['Standard IV loyalty leaving employer', 'Standard V diligence record retention', 'Standard VI disclosure priority transactions', 'Standard VII CFA designation usage', 'GIPS firm-wide composite verification'],
        content: 'Standards IV through VII and the Global Investment Performance Standards (GIPS) complete the CFA ethical architecture. Standard IV (Duties to Employers) enforces Loyalty (IV(A)—employees may prepare to leave after hours without soliciting clients or taking proprietary models/lists before departure; using public directories or memory AFTER leaving is permitted), Additional Compensation Arrangements (IV(B)—requiring WRITTEN consent from ALL parties before accepting external compensation that might conflict with employer interests), and Responsibilities of Supervisors (IV(C)—detecting and preventing violations via reasonable compliance procedures; merely delegating does not remove responsibility). Standard V (Investment Analysis, Recommendations, and Actions) requires Diligence and Reasonable Basis (V(A)), clear Communication with Clients separating Fact from Opinion and disclosing key risks/process changes (V(B)), and Record Retention (V(C)—recommended 7 years in absence of stricter law; records belong to the firm!). Standard VI (Conflicts of Interest) mandates full Disclosure of Conflicts (VI(A)), Priority of Transactions (VI(B)—clients first, then employer, then personal/beneficial family accounts—note that fee-paying family accounts are treated like regular clients!), and Referral Fees disclosure BEFORE entering any client agreement (VI(C)). Standard VII prohibits compromising CFA exam integrity (VII(A)) and governs CFA designation usage (VII(B)—"CFA" is an adjective only, NEVER a noun, NEVER "CFAs", NEVER "CFA Level II candidate" implying partial designation, and NEVER implying superior returns). Finally, GIPS Standards ensure fair, comparable historical performance presentation: compliance MUST be firm-wide (never cherry-picked composites), requires including ALL actual fee-paying discretionary portfolios in at least one composite (terminated accounts stay in historical records to block survivorship bias), starts with at least 5 years of compliant history (or since inception) building to 10 years, and third-party verification is recommended and performed firm-wide rather than on single composites.',
        examples: [
          'A portfolio manager whose spouse holds a fee-paying client account at the firm must treat the spouse\'s account identically to other clients (NOT subordinated behind other clients) under Standard VI(B).',
          'Writing "Jane Doe, CFA, is a CFA charterholder" complies with Standard VII(B), whereas writing "Jane Doe is a CFA" or "Top-performing CFA" violates it.',
          'A newly formed investment firm claims GIPS compliance firm-wide using its 2-year history since inception, includes all fee-paying discretionary accounts, and commits to building toward a 10-year record.',
        ],
        nonExamples: [
          'Taking a copy of the former employer\'s client contact spreadsheet or Excel valuation templates on departure day—violates Standard IV(A) Loyalty and Standard V(C) Record Retention.',
          'Claiming GIPS compliance for a firm\'s flagship equity composite while excluding an underperforming fixed-income composite—GIPS compliance must be strictly firm-wide.',
        ],
        misconception: 'Three classic exam traps: (1) Fee-paying family accounts are treated as NORMAL CLIENTS (not disadvantaged behind other clients!), (2) "CFA" is strictly an adjective ("CFA charterholder"), never a noun, and (3) GIPS verification is optional/recommended and ALWAYS firm-wide, never composite-specific.',
        dataRows: [
          ['Standards IV & V', 'IV(B): Written consent ALL parties; V(C): Firm owns records (7 yrs); V(B): Separate Fact vs. Opinion', 'Taking proprietary employer models upon resignation or getting verbal-only consent'],
          ['Standards VI & VII', 'VI(B): Clients (incl. fee-paying family) -> Employer -> Personal; VII(B): CFA = adjective ONLY', 'Subordinating a fee-paying spouse account or using "CFA" as a noun ("a CFA")'],
          ['GIPS Standards', 'Firm-wide ONLY; ALL fee-paying discretionary portfolios; 5 yrs -> 10 yrs; Firm-wide verification', 'Claiming partial composite-level GIPS compliance or dropping terminated accounts'],
        ],
        retrieval: [
          'Explain the exact difference between an employee\'s personal brokerage account and a fee-paying family member\'s client account under Standard VI(B) Priority of Transactions.',
          'List four mandatory requirements a firm must satisfy before claiming compliance with the GIPS Standards.',
        ],
        transfer: 'Verify written consent for external compensation (IV(B)), fee-paying family = client (VI(B)), CFA as adjective only (VII(B)), and GIPS = firm-wide + all fee-paying discretionary accounts.',
        check: {
          prompt: 'Which Global Investment Performance Standards (GIPS) rule prevents an asset manager from cherry-picking only top-performing funds when claiming adherence?',
          choices: [
            'Firm-wide adoption scope',
            'Composite-only selective verification',
            'Three-year minimum track record',
            'Exclusion of terminated portfolios',
          ],
          answerIndex: 0,
          rationale: 'GIPS mandates strict firm-wide compliance covering all actual, fee-paying, discretionary portfolios across defined composites, preventing firms from showcasing only winning strategies.',
        },
      },
    ],
  },
];

function buildCfaLevel1Diagrams() {
  return [
    {
      id: 'cfa-diag-01-quant-economics',
      title: 'Domain 1: Quantitative Methods & Economics — TVM, Portfolio Risk, Inference, Micro & FX Parity',
      chapterId: 'cfa-ch-01',
      unitId: 'cfa-d1-quant-economics',
      caption: 'Visual blueprint unifying EAR/annuities/perpetuities/NPV/TWR, Bayes formula and two-asset portfolio variance, CLT/hypothesis testing/regression, elasticity/shutdown/market structures, and GDP/policy/FX covered IRP.',
      altText: 'Diagram summarizing Domain 1 Quantitative Methods and Economics including Effective Annual Rate, Annuities, Perpetuities, NPV versus IRR, MWR versus TWR, Bayes Formula, two-asset portfolio standard deviation, Central Limit Theorem standard error, Type I and Type II errors, simple linear regression R-squared, own-price elasticity, short-run shutdown below AVC, market structures, GDP expenditure and deflator, neutral monetary rate, fiscal multiplier, and Covered Interest Rate Parity FX forward pricing.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="CFA Level I Domain 1 Quantitative Methods and Economics Reference"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Domain 1: Quantitative Methods &amp; Economics</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">TVM, Probability &amp; Statistical Inference</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">EAR = (1 + r/m)^m - 1 · Perpetuity = PMT / r</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">TWR (Manager Skill) vs MWR (Client Timing) · NPV &gt; IRR</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Bayes: P(E|I) = [P(I|E)/P(I)]*P(E) · Cov = rho*s1*s2</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Port Var = w1^2*s1^2 + w2^2*s2^2 + 2*w1*w2*Cov</text><text x="187" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">CLT SE = s / sqrt(n) · Type I (alpha) · Power = 1 - beta</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">Simple Regression: b1 = Cov(X,Y)/Var(X) · R^2 = r^2</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Microeconomics, Macroeconomics &amp; FX</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">MR = MC · Short-Run Shutdown: P &lt; AVC · Exit: P &lt; ATC</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Elasticity: |PED|&gt;1 (P up -&gt; TR down) · HHI = Sum(s_i^2)</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">GDP = C+I+G+(X-M) · Deflator = (Nom/Real)*100</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Neutral Rate = Trend + Inf · Fiscal Mult = 1/[1-MPC(1-t)]</text><text x="533" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Covered IRP: F(P/B) = S(P/B) * (1 + r_P) / (1 + r_B)</text><text x="533" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Higher Interest-Rate Currency Trades at Forward Discount</text></svg>',
    },
    {
      id: 'cfa-diag-02-fsa-corporate-issuers',
      title: 'Domain 2: Financial Statement Analysis & Corporate Issuers — EPS, Cash Flows, DuPont, Accounting & WACC',
      chapterId: 'cfa-ch-02',
      unitId: 'cfa-d2-fsa-corporate-issuers',
      caption: 'Visual blueprint unifying revenue recognition, basic/diluted EPS, US GAAP vs. IFRS cash flows, FCFF/FCFE, Cash Conversion Cycle, 5-Factor DuPont ROE, FIFO/LIFO, DTA/DTL, and WACC/ROIC.',
      altText: 'Diagram summarizing Domain 2 Financial Statement Analysis and Corporate Issuers including five-step revenue recognition, Basic and Diluted EPS with Treasury Stock and If-Converted methods, Indirect CFO, FCFF and FCFE, Cash Conversion Cycle DIO plus DSO minus DPO, 3-Factor and 5-Factor DuPont ROE, LIFO reserve adjustments, DDB versus Straight-Line depreciation, Deferred Tax Assets and Liabilities, WACC after-tax debt shield, ROIC versus WACC, and corporate governance.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="CFA Level I Domain 2 Financial Statement Analysis and Corporate Issuers"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Domain 2: Financial Statement Analysis &amp; Corporate Issuers</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fefce8" stroke="#a16207" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">Statements, Cash Flow &amp; Ratio Drivers</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#854d0e">Basic EPS = (NI - PrefDiv)/WASO · Diluted &lt;= Basic</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">FCFF = CFO + Int(1-t) - FCInv · FCFE = CFO - FCInv + NB</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Cash Conversion Cycle: CCC = DIO + DSO - DPO</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">3-Factor ROE = Net Margin * Asset Turn * Leverage</text><text x="187" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">5-Factor: (NI/EBT)*(EBT/EBIT)*(EBIT/Rev)*AT*Lev</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">Higher Tax Burden (NI/EBT) = Lower Effective Tax Rate</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">GAAP vs. IFRS Topics &amp; Corporate Finance</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">LIFO (GAAP Only): Rising P -&gt; Higher COGS &amp; CFO</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">FIFO Inv = LIFO Inv + Reserve · RE Adj = Res*(1-t)</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Asset CA &gt; TB -&gt; DTL · Liab CA &gt; TB -&gt; DTA</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">WACC = wd*rd*(1-t) + wp*rp + we*re (Market Weights)</text><text x="533" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">Capital Allocation: Exclude Sunk · Include Cannibalization</text><text x="533" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">Value Creation: ROIC &gt; WACC · Independent Board Gov</text></svg>',
    },
    {
      id: 'cfa-diag-03-equity-fi-deriv-alt',
      title: 'Domain 3: Equity, Fixed Income, Derivatives & Alternatives — Valuation, Duration, Put-Call Parity & Fees',
      chapterId: 'cfa-ch-03',
      unitId: 'cfa-d3-equity-fixed-income-deriv-alt',
      caption: 'Visual blueprint unifying equity indices/EMH/Gordon Growth, bond pricing/spot-forward/duration-convexity/credit loss, forwards/options/Put-Call Parity, and hedge fund 2-and-20/HWM/commodities.',
      altText: 'Diagram covering Domain 3 Equity, Fixed Income, Derivatives, and Alternative Investments including Gordon Growth Model, Enterprise Value, Margin Call Price, bond discount versus premium pricing, implied forward rates, Modified and Effective Duration with Convexity, Credit Expected Loss, forward pricing, Put-Call Parity, hedge fund 2-and-20 with hurdle and high-water mark, REIT cap rate, and commodity backwardation versus contango.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="CFA Level I Domain 3 Equity, Fixed Income, Derivatives and Alternative Investments"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Domain 3: Equity, Fixed Income, Derivatives &amp; Alternatives</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eef2ff" stroke="#4338ca" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#312e81">Equity Valuation &amp; Fixed Income Risk</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#4338ca">Gordon Growth: V0 = D1/(r-g) · g = ROE*(1-Payout)</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">EV = MCap + Debt + Pref - Cash · Call = P0*(1-IM)/(1-MM)</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Bond: Full = Flat + AI · (1+S2)^2 = (1+S1)*(1+f_1y1y)</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">%dP = -ModDur*dy + 0.5*Conv*(dy)^2 (EffDur for Calls)</text><text x="187" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">Horizon &lt; MacDur = Price Risk · Horizon &gt; MacDur = Reinv</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">Credit Expected Loss = PD * (1 - Recovery Rate)</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">Derivatives &amp; Alternative Investments</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#c2410c">Put-Call Parity: C + PV(K) = P + S (No-Arbitrage)</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Forward: F0 = [S0 - PV(Ben) + PV(Cost)]*(1+r)^T</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Call Payoff = max(0, ST-K) · Put Payoff = max(0, K-ST)</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Hedge 2-and-20: High-Water Mark + Hard vs Soft Hurdle</text><text x="533" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">PE J-Curve + Clawback · Real Estate = NOI / Cap Rate</text><text x="533" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">Commodities: Backwardation (+Roll) vs Contango (-Roll)</text></svg>',
    },
    {
      id: 'cfa-diag-04-portfolio-ethics-gips',
      title: 'Domain 4: Portfolio Management & Ethical/Professional Standards — MPT, CAPM/SML, IPS, Standards I–VII & GIPS',
      chapterId: 'cfa-ch-04',
      unitId: 'cfa-d4-portfolio-ethics-gips',
      caption: 'Visual blueprint unifying Utility/CAL/CML, CAPM/SML/Sharpe/Treynor/M2/Jensen Alpha, IPS & Behavioral Finance, CFA Code & Standards I–VII, and firm-wide GIPS compliance.',
      altText: 'Diagram summarizing Domain 4 Portfolio Management and Ethics including Utility equation, Capital Allocation Line and Capital Market Line, CAPM and Security Market Line mispricing, Sharpe, Treynor, M-squared, and Jensen Alpha formulas, IPS RRTTLLU constraints and Ability versus Willingness rule, Cognitive versus Emotional biases, CFA Institute Standards I through VII including Stricter Law, Mosaic Theory, Fair Dealing, Priority of Transactions, CFA adjective usage, and firm-wide GIPS compliance.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="CFA Level I Domain 4 Portfolio Management, Code of Ethics, Standards and GIPS"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Domain 4: Portfolio Management, Ethics &amp; GIPS Standards</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#4c1d95">MPT, CAPM, Performance &amp; IPS</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5b21b6">CAPM: E(R) = Rf + beta*(Rm - Rf) · Above SML = Buy</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">U = E(R) - 0.5*A*s^2 · CML (sigma) vs SML (beta)</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Total Risk: Sharpe &amp; M^2 · Systematic: Treynor &amp; Alpha</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">IPS: RRTTLLU · Take LOWER of Ability vs Willingness</text><text x="187" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">Cognitive (Moderate) vs Emotional Biases (Adapt)</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">VaR = Minimum Tail Loss + Stress Testing + Fintech</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">CFA Code, Standards I–VII &amp; GIPS</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">Std I: Stricter Law · Std II: No MNPI / Mosaic OK</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Std III: Clients First · Fair Dealing · Total-Port Suit</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Std IV/V: Written Consent (All) · Firm Owns Records</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Std VI: Clients (incl Fee-Paying Family) -&gt; Firm -&gt; Self</text><text x="533" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">Std VII: "CFA" Adjective Only (Never Noun / Superior)</text><text x="533" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">GIPS: Firm-Wide · All Fee-Paying Discretionary · 5-&gt;10y</text></svg>',
    },
  ];
}

module.exports = { CFA_LEVEL_1_CHAPTER_SPECS, buildCfaLevel1Diagrams };
