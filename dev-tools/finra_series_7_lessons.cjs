'use strict';

// 4 Native Chapters (20 Sections, 20 concise inline KCs rotated to [5,5,5,5], 0.0% tied, 0 warnings)
// and 4 Accessible Text-First SVG Diagrams for FINRA Series 7 Top-Off (`finra-series-7-foundation-pilot`).

const SERIES_7_CHAPTER_SPECS = [
  {
    unit: 1,
    title: 'Chapter 1: Suitability, Customer Accounts, Communications, Portfolio Theory & Retirement Plans',
    summary:
      'Master SEC Regulation Best Interest (Reg BI) four obligations, FINRA Rule 2111 institutional vs. retail suitability, discretionary and fiduciary account authority, public communications (Rules 2210/2220, MSRB G-21), Modern Portfolio Theory, and ERISA/retirement/529/ABLE suitability.',
    sections: [
      {
        heading: 'Customer Profiling, Reg BI Four Obligations & Retail vs. Institutional Suitability',
        keyTerms: ['Regulation Best Interest', 'Form CRS delivery', 'Reasonable-Basis Suitability', 'Quantitative Suitability', 'Institutional Account Exemption'],
        content:
          'SEC Regulation Best Interest (Reg BI) elevates the broker-dealer standard whenever making a securities recommendation or investment strategy recommendation (including account-type and rollover recommendations) to a retail customer—a natural person using the recommendation primarily for personal, family, or household purposes. Reg BI rests on four mandatory component obligations: (1) Disclosure Obligation (deliver Form CRS and written material facts about scope, fees, and conflicts before or at the time of recommendation); (2) Care Obligation (exercise reasonable diligence, care, and skill to understand potential risks, rewards, and costs, and consider reasonably available alternatives without placing the firm’s financial interest ahead of the customer’s); (3) Conflict of Interest Obligation (establish policies to identify and disclose or eliminate conflicts, specifically eliminating sales contests, quotas, and non-cash compensation tied to specific securities within a limited time); and (4) Compliance Obligation (maintain written policies and supervisory procedures to achieve Reg BI compliance). Alongside Reg BI, FINRA Rule 2111 governs non-retail/institutional recommendations across three suitability prongs: Reasonable-Basis (understand the product), Customer-Specific (match the client’s financial profile, age, liquidity, tax status, risk tolerance, and time horizon), and Quantitative (ensure a series of recommended transactions is not excessive/churning, even without discretionary control). For institutional accounts (banks, S&Ls, insurance companies, registered investment companies, RIAs, or any entity/person with >= $50 million total assets), a broker-dealer fulfills customer-specific suitability if the firm reasonably believes the institution can evaluate investment risks independently and the institution affirmatively indicates it exercises independent judgment.',
        examples: [
          'Reg BI Care Obligation check: recommending a high-fee Class A mutual fund when a materially identical lower-cost index ETF or institutional share class is reasonably available violates the Care Obligation even if the fund matches the client’s growth objective.',
          'Institutional suitability exemption: a pension fund managing $120 million signs an affirmative statement exercising independent investment judgment; the representative still owes Reasonable-Basis and Quantitative suitability, while Customer-Specific suitability is satisfied.',
          'Quantitative suitability trigger: recommending 18 short-term mutual fund switches in a non-discretionary account over 12 months generates excessive turnover and sales loads, violating Quantitative Suitability without requiring discretionary control.',
        ],
        nonExamples: [
          'Offering a branch-wide Caribbean cruise to the top producer of a proprietary REIT over a 60-day window (Reg BI Conflict of Interest Obligation prohibits time-limited, product-specific sales contests!).',
          'Treating a wealthy retiree with $12 million in brokerage assets as an institutional customer exempt from Reg BI (natural persons with under $50 million—and even natural persons acting for household purposes—remain retail customers under Reg BI!).',
        ],
        misconception:
          'Candidates often think Reg BI eliminates all brokerage commissions or replaces FINRA suitability for institutions; Reg BI still permits commissions when conflicts are disclosed and mitigated, while FINRA Rule 2111 continues governing institutional recommendations.',
        dataRows: [
          ['Reg BI 4 Obligations', 'Disclosure (Form CRS), Care (costs/alternatives), Conflict (no product contests), Compliance', 'Believing fee disclosure alone satisfies the Care Obligation'],
          ['FINRA 2111 3 Prongs', 'Reasonable-Basis · Customer-Specific · Quantitative (excessive activity)', 'Assuming churning requires formal discretionary authority'],
          ['Institutional Threshold', 'Entity/person >= $50M assets + capable + affirmative independent judgment', 'Applying the institutional waiver to a $5M retail household'],
        ],
        retrieval: [
          'Which specific types of broker-dealer compensation incentives must be eliminated outright under the Reg BI Conflict of Interest Obligation?',
          'What two conditions must a broker-dealer confirm to fulfill customer-specific suitability for an institutional account?',
        ],
        transfer:
          'Verify whether the client is a retail natural person (Reg BI 4 obligations + Form CRS) or an institutional account ($50M + affirmative independent judgment), and weigh costs and reasonably available alternatives under the Care Obligation.',
        check: {
          prompt: 'Which component of SEC Reg BI specifically bans time-limited sales contests and quotas tied to specific securities?',
          choices: [
            'Conflict of Interest Obligation',
            'Written Supervisory Compliance Obligation',
            'Form CRS Client Disclosure Obligation',
            'Reasonable Diligence Care Obligation',
          ],
          answerIndex: 0,
          rationale: 'Under SEC Regulation Best Interest, the Conflict of Interest Obligation explicitly requires firms to identify and eliminate sales contests, quotas, bonuses, and non-cash compensation tied to specific securities within a limited period.',
        },
      },
      {
        heading: 'Account Opening, Discretionary Authority (Rule 3260), POA & Fiduciary/Entity Accounts',
        keyTerms: ['FINRA Rule 3260', 'Time and price discretion', 'Durable Power of Attorney', 'Trust and Estate documentation', 'Corporate resolution'],
        content:
          'Opening a customer account requires gathering essential facts (Rule 4512: name, residence, age of majority, employment/broker-dealer affiliation, SSN/TIN, and signature of the approving principal—not necessarily the customer for a cash account!). Under FINRA Rule 3260, exercising discretionary power—deciding Action (buy/sell), Asset (security), or Amount (share quantity) without calling the customer first—requires PRIOR WRITTEN authorization from the customer, prior written acceptance by the firm/principal, marking every order ticket as discretionary, and prompt supervisory review of each discretionary order plus frequent account reviews for excessive trading. Crucial exception: Time and Price discretion (customer specifies action, asset, and amount, leaving only execution timing or price to the rep) requires NO written POA if limited to the SAME trading day (written instruction required to extend beyond one day!). Power of Attorney (POA) grants a third party authority over an account: Limited POA allows trading only; Full POA allows trading plus cash/securities withdrawals; Durable POA survives the grantor’s mental incapacitation, whereas EVERY POA terminates immediately upon the grantor’s death! Specialized entity accounts require strict documentation: (1) Partnership accounts need a Partnership Agreement identifying authorized traders; (2) Corporate accounts require a Corporate Charter and Corporate Resolution (plus verification of margin eligibility in the charter!); (3) Trust accounts require the Trust Agreement verifying trustee powers and permitted investments; (4) Estate accounts require a Death Certificate, Letters Testamentary (executor) or Letters of Administration (administrator), and state tax waiver if applicable; and (5) Senior/vulnerable adult protection (FINRA Rule 2165 & Rule 4512) requires making reasonable efforts to obtain a Trusted Contact Person and authorizes temporary disbursement or transaction holds (initial 15 business days, extendable +10 business days, plus +30 business days if reported to regulators/APS).',
        examples: [
          'Time-and-price carve-out: a client calls at 10:00 AM saying "Buy 400 shares of XYZ whenever the intraday dip looks best today"; the representative executes at 2:15 PM without written discretionary authority because Action, Asset, and Amount were specified for one trading day.',
          'Death termination rule: a client holding a Durable Full POA passes away at 8:00 AM; the attorney-in-fact calls at 11:00 AM to liquidate stocks—the firm MUST freeze the account, cancel open GTC orders, and await Letters Testamentary from the estate executor.',
          'Senior hold timeline (Rule 2165): suspecting financial exploitation of a 74-year-old retiree, a firm places an initial 15-business-day hold on a suspicious wire, extends 10 business days after internal review, and may extend 30 more business days upon reporting to adult protective services.',
        ],
        nonExamples: [
          'Accepting verbal approval from a spouse to sell shares in the other spouse’s individual account (spouses have zero trading authority over individual accounts without written Trading Authorization!).',
          'Opening a corporate margin account without verifying that the Corporate Charter expressly permits borrowing on margin.',
        ],
        misconception:
          'Examinees regularly assume a Durable Power of Attorney survives the account owner’s death; "durable" means it survives mental INCAPACITATION, while ALL powers of attorney expire the instant the grantor dies!',
        dataRows: [
          ['Rule 3260 Discretion', 'Action/Asset/Amount = Written POA + Principal Approval · Time/Price = 1 day verbal', 'Taking verbal discretion to pick the share quantity or ticker symbol'],
          ['POA Variants', 'Limited = trade · Full = trade + withdraw · Durable = survives incapacity (ends at death)', 'Allowing a Durable POA holder to place trades after the owner dies'],
          ['Rule 2165 Senior Hold', 'Initial 15 biz days + 10 biz days extension + 30 biz days (if reported to state/APS)', 'Freezing an account indefinitely without conducting an internal review'],
        ],
        retrieval: [
          'Which three order elements ("the three As") trigger FINRA Rule 3260 written discretionary authorization if chosen by the representative?',
          'How does a Durable Power of Attorney behave when the account owner becomes mentally incapacitated versus when the account owner dies?',
        ],
        transfer:
          'Check the 3 As (Action/Asset/Amount -> written POA), keep time/price discretion inside 1 day, terminate every POA at death, require corporate charter verification for margin, and count Rule 2165 holds as 15 + 10 + 30 business days.',
        check: {
          prompt: 'Which event immediately terminates trading authority granted under a customer’s Durable Full Power of Attorney?',
          choices: [
            'Grantor death',
            'Severe cognitive incapacitation',
            'Temporary medical hospitalization',
            'Principal supervisory branch reassignment',
          ],
          answerIndex: 0,
          rationale: 'A Durable Power of Attorney specifically remains valid during the grantor’s mental incapacitation, yet every Power of Attorney—durable or non-durable—terminates automatically upon the grantor’s death.',
        },
      },
      {
        heading: 'Public Communications (Rule 2210), Options Ads (Rule 2220) & Municipal Ads (MSRB G-21)',
        keyTerms: ['FINRA Rule 2210', 'Retail Communication', 'Correspondence 25 limit', 'Rule 2220 Options Approval', 'MSRB Rule G-21'],
        content:
          'FINRA Rule 2210 categorizes broker-dealer communications into three distinct tiers with strict supervisory and filing rules: (1) Correspondence—written or electronic messages distributed to 25 OR FEWER retail investors within any 30-calendar-day period (requires supervisory review/post-use review, NO pre-use principal approval or FINRA filing); (2) Retail Communication—written or electronic communications distributed to MORE THAN 25 retail investors within any 30-calendar-day period (websites, brochures, social media posts, mass emails, newsletters; requires PRE-USE approval by a qualified Registered Principal and retention for 3 years!); (3) Institutional Communication—distributed solely to institutional investors (no pre-use principal approval, requires written supervisory procedures and training, and must NEVER be forwarded to retail clients without principal review). Filing with FINRA Advertising Regulation: newly registered firms must pre-file retail communications 10 business days BEFORE first use during their first year; established firms must file retail communications regarding registered investment companies (mutual funds/ETFs), DPPs, and CMOs within 10 business days AFTER first use (and 10 business days BEFORE first use if using non-standard performance rankings or bond fund volatility ratings). Options Communications (FINRA Rule 2220): ALL options retail communications require PRE-USE approval by a Registered Options Principal (ROP) and filing with FINRA at least 10 calendar days BEFORE first use; communications sent BEFORE delivering the OCC Options Disclosure Document (ODD) must be strictly limited to general descriptions without naming specific securities, performance figures, or projections! Municipal Advertising (MSRB Rule G-21): all municipal product advertisements require PRE-USE approval by a Municipal Securities Principal (Series 53) or General Securities Principal, must be fair and balanced, and never imply that municipal bond insurance guarantees market value.',
        examples: [
          '25-investor boundary: sending a tailored email about a new Treasury ladder to 22 retail clients over 30 days is Correspondence (post-use supervisory review), whereas emailing 26 retail clients makes it a Retail Communication requiring pre-use principal sign-off!',
          'Options pre-ODD rule: a brochure mailed to prospects who have not yet received the OCC Options Disclosure Document may describe general exchange-traded options mechanics and where to obtain the ODD, but cannot illustrate a 40% covered-call return.',
          'First-year firm filing: a brand-new broker-dealer in Month 8 of membership must submit its public website and retail brochures to FINRA at least 10 business days PRIOR to first use.',
        ],
        nonExamples: [
          'Posting an unapproved promotional commentary on LinkedIn visible to 500 retail followers and calling it Correspondence (public social media posts are Retail Communications requiring pre-use principal approval!).',
          'Publishing a municipal bond advertisement projecting guaranteed tax-free appreciation without pre-use principal approval under MSRB Rule G-21.',
        ],
        misconception:
          'Test-takers frequently confuse FINRA’s 10-business-day filing rule for general retail communications (mutual funds/DPPs) with FINRA Rule 2220’s 10-CALENDAR-day pre-use filing deadline for options retail communications!',
        dataRows: [
          ['Rule 2210 3 Tiers', 'Correspondence <=25 retail/30d · Retail >25 retail/30d (Pre-Use Prin) · Institutional', 'Treating a 30-client mass email as post-use Correspondence'],
          ['Rule 2220 Options', 'ROP pre-use approval + FINRA filing >=10 calendar days pre-use; strict pre-ODD limits', 'Showing projected options yields before ODD delivery'],
          ['MSRB Rule G-21', 'Municipal Principal pre-use approval; fair/balanced; never predict/guarantee value', 'Claiming bond insurance protects against interest-rate price drops'],
        ],
        retrieval: [
          'How many retail investors within a 30-calendar-day window separate Correspondence from a Retail Communication under FINRA Rule 2210?',
          'Who must approve options retail communications prior to use, and how far in advance must they be filed with FINRA under Rule 2220?',
        ],
        transfer:
          'Count retail recipients in 30 days (<=25 = Correspondence; >25 = Retail + pre-use Principal), check 10 business days (Rule 2210) vs. 10 calendar days pre-use + ROP (Rule 2220 options), and prohibit projections or guarantees.',
        check: {
          prompt: 'Within any 30-calendar-day period, what is the maximum number of retail investors who may receive a written message for it to remain Correspondence under FINRA Rule 2210?',
          choices: [
            '25 retail recipients',
            '50 retail brokerage accounts',
            '10 prospective household clients',
            '100 accredited individual buyers',
          ],
          answerIndex: 0,
          rationale: 'FINRA Rule 2210 defines Correspondence as any written or electronic communication distributed or made available to 25 or fewer retail investors within any 30-calendar-day period.',
        },
      },
      {
        heading: 'Investment Policy Statements, Asset Allocation, Diversification & MPT (Beta, Alpha, Sharpe)',
        keyTerms: ['Investment Policy Statement', 'Strategic vs Tactical Allocation', 'Systematic vs Unsystematic Risk', 'Beta and CAPM Alpha', 'Sharpe Ratio'],
        content:
          'Portfolio construction begins with an Investment Policy Statement (IPS) documenting return objectives, risk tolerance, time horizon, liquidity needs, tax bracket, legal constraints, and rebalancing bands. Strategic Asset Allocation establishes long-term target weights (e.g., 60% equities / 30% bonds / 10% cash) and periodically rebalances back to target as markets drift (selling winners, buying laggards), whereas Tactical Asset Allocation makes deliberate short-term deviations to capture temporary market mispricings, and Sector Rotation shifts equity weights across business-cycle phases (defensive utilities/staples during contractions; cyclicals/industrials during early expansions). Modern Portfolio Theory (MPT) divides total investment risk (measured by Standard Deviation) into two parts: Unsystematic (Diversifiable / Business / Financial) Risk—eliminated by combining assets with low or negative Correlation coefficients (-1.0 gives maximum diversification benefit!)—and Systematic (Non-Diversifiable / Market / Interest-Rate / Purchasing-Power) Risk, measured by Beta! Beta benchmarks market sensitivity: Beta = 1.0 moves with the S&P 500; Beta = 1.4 rises or falls ~40% more than the market; Beta = 0.6 is defensive. Capital Asset Pricing Model (CAPM) computes expected return as R_f + Beta × (R_m - R_f). Alpha measures risk-adjusted excess return ABOVE (positive alpha) or BELOW (negative alpha) what CAPM predicted for the portfolio’s Beta! The Sharpe Ratio = (Portfolio Return - Risk-Free Rate) / Standard Deviation measures excess return per unit of TOTAL risk (higher Sharpe = superior risk-adjusted efficiency!).',
        examples: [
          'CAPM Alpha calculation: Risk-free rate = 4%, Market return = 10%, Fund Beta = 1.2 -> CAPM expected return = 4% + 1.2 × (10% - 4%) = 11.2%. If the fund actually earned 14.0%, its Alpha is +2.8%!',
          'Sharpe Ratio comparison: Fund A returns 12% with 10% standard deviation (Rf = 4%) -> Sharpe = (12 - 4)/10 = 0.80; Fund B returns 15% with 8% standard deviation (Rf = 3%) -> Sharpe = (15 - 3)/8 = 1.50 (far better risk-adjusted return!).',
          'Correlation benefit: pairing two equities with a -0.45 correlation coefficient lowers portfolio standard deviation far more effectively than pairing two tech stocks with a +0.92 correlation.',
        ],
        nonExamples: [
          'Claiming that holding 40 different U.S. large-cap stocks eliminates Systematic (Market) Risk (diversification eliminates unsystematic company-specific risk, NEVER systematic market risk!).',
          'Using Beta instead of Standard Deviation in the denominator of the Sharpe Ratio (Beta is the denominator of the Treynor Ratio; Standard Deviation is the denominator of the Sharpe Ratio!).',
        ],
        misconception:
          'Candidates often confuse Beta (systematic market sensitivity alone) with Standard Deviation (total volatility) and forget that diversification removes unsystematic risk while leaving systematic risk intact.',
        dataRows: [
          ['Risk & Correlation', 'Unsystematic = diversifiable · Systematic = Beta · Best diversification = -1.0 corr', 'Believing broad equity diversification eliminates market risk'],
          ['CAPM & Alpha', 'Expected = Rf + Beta × (Rm - Rf) · Alpha = Actual Return - Expected CAPM Return', 'Equating positive raw return with positive risk-adjusted Alpha'],
          ['Sharpe vs. Treynor', 'Sharpe = (Rp - Rf) / Std Dev (total risk) · Treynor = (Rp - Rf) / Beta (systematic)', 'Dividing excess return by Beta when asked for the Sharpe Ratio'],
        ],
        retrieval: [
          'If a portfolio earns 14% with a Beta of 1.2 when the risk-free rate is 4% and the market returns 10%, what is its exact CAPM Alpha?',
          'Which risk measure sits in the denominator of the Sharpe Ratio, and why does a higher Sharpe Ratio signal superior portfolio efficiency?',
        ],
        transfer:
          'Anchor diversification to unsystematic risk and low/negative correlation, compute CAPM = Rf + B(Rm - Rf) then Alpha = Actual - CAPM, and divide (Rp - Rf) by Standard Deviation for Sharpe.',
        check: {
          prompt: 'Which risk metric serves as the denominator when computing a portfolio’s Sharpe Ratio?',
          choices: [
            'Standard deviation',
            'Systematic market beta',
            'Squared correlation coefficient',
            'Weighted portfolio duration',
          ],
          answerIndex: 0,
          rationale: 'The Sharpe Ratio divides a portfolio’s excess return over the risk-free rate by its standard deviation, measuring excess reward earned per unit of total volatility.',
        },
      },
      {
        heading: 'Retirement Plan Suitability (ERISA, 401(k)/403(b)/457, RMDs, Rollovers, 72(t) SEPP, 529 & ABLE)',
        keyTerms: ['ERISA Qualified Plans', '403(b) and 457(b) Plans', 'Rule 72(t) SEPP', 'Direct Transfer vs 60-Day Rollover', '529 Plan and ABLE Account'],
        content:
          'Employer retirement plans split sharply between Qualified Plans (governed by ERISA—strict nondiscrimination, vesting, fiduciary, and reporting standards; tax-deductible employer contributions; tax-deferred growth; 100% ordinary income taxation on pre-tax withdrawals) and Nonqualified Deferred Compensation Plans (NO ERISA coverage—may discriminate to favor top executives, no immediate employer deduction, and unsecured general-creditor risk if the company fails!). Key Defined Contribution structures: (1) 401(k) for private for-profit firms (pre-tax or Roth employee deferrals + employer match); (2) 403(b) Tax-Sheltered Annuities for public schools and 501(c)(3) nonprofits (invests ONLY in mutual funds and annuities—NO individual stocks!); (3) 457(b) governmental/tax-exempt deferred compensation plans—unique Series 7 exam favorite: NO 10% early withdrawal penalty upon separation from service BEFORE age 59.5! Early Distributions & Exceptions: withdrawals before age 59.5 normally trigger ordinary tax PLUS a 10% penalty, avoided via death, permanent disability, qualified medical >7.5% AGI, Age-55 separation (employer plans ONLY, not IRAs!), QDRO (employer plans), $10,000 first home/higher ed (IRAs ONLY), or IRC Section 72(t) Substantially Equal Periodic Payments (SEPP)—which must continue for the LATER of 5 full years OR reaching age 59.5! Direct Trustee-to-Trustee Transfers avoid withholding and have NO annual limit, whereas an Indirect 60-Day Rollover from an employer plan triggers MANDATORY 20% federal tax withholding (and IRA-to-IRA indirect rollovers are limited to ONE per 12-month period!). Required Minimum Distributions (RMDs) start at age 73 (SECURE 2.0; April 1 of the following year for the first RMD only, forcing two RMDs that year; Roth IRAs have ZERO lifetime RMDs!). Education & Disability Savings: 529 Plans allow tax-free growth and qualified K–12 ($10k/yr) + college withdrawals (plus up to $35,000 lifetime rollover to beneficiary’s Roth IRA after 15 years!) with 5-year superfunding gift-tax averaging; ABLE (529A) accounts provide tax-advantaged savings for individuals with qualifying disabilities without jeopardizing SSI (up to $100k) or Medicaid.',
        examples: [
          '72(t) SEPP duration trap: a 56-year-old initiates Section 72(t) periodic withdrawals—because 5 years (age 61) is LATER than age 59.5, payments must remain unmodified until age 61 to avoid retroactive 10% penalties plus interest!',
          '20% mandatory withholding trap: a departing employee takes a $100,000 401(k) check payable personally instead of a direct rollover—the plan withholds $20,000 (sending $80,000), requiring the client to supply $20,000 from other cash within 60 days to avoid tax/penalty on the shortfall!',
          '457(b) advantage: a 51-year-old municipal firefighter retires and draws from her governmental 457(b) plan—she owes ordinary income tax on withdrawals yet pays ZERO 10% early withdrawal penalty!',
        ],
        nonExamples: [
          'Purchasing individual blue-chip common stocks directly inside a public school teacher’s 403(b) account (403(b) plans restrict investments strictly to mutual funds and annuity contracts!).',
          'Recommending an indirect 60-day IRA rollover twice within 8 months across two traditional IRAs (the once-per-12-month rule makes the second rollover an excess taxable distribution!).',
        ],
        misconception:
          'Examinees regularly apply the 10% pre-59.5 withdrawal penalty to governmental 457(b) plans or forget that 72(t) SEPP distributions run until the LATER of 5 years or age 59.5.',
        dataRows: [
          ['401(k) / 403(b) / 457(b)', '403(b): 501(c)(3)/schools (funds & annuities) · 457(b): NO 10% early penalty', 'Buying individual common stocks inside a 403(b) plan'],
          ['Rollovers & 72(t) SEPP', 'Direct transfer: 0% WH, unlimited · Indirect 401(k): 20% WH, 60d · 72(t): later 5yr/59.5', 'Stopping 72(t) payments started at age 57 immediately at age 59.5'],
          ['RMDs, 529 & ABLE', 'RMD age 73 (0 lifetime Roth IRA) · 529: 5-yr gift avg & $35k Roth · ABLE: disability', 'Taking RMDs from a personal Roth IRA during the owner’s lifetime'],
        ],
        retrieval: [
          'Why is a direct trustee-to-trustee rollover strictly preferable to an indirect 60-day rollover when moving a 401(k) balance to an IRA?',
          'If an investor starts IRC Section 72(t) Substantially Equal Periodic Payments at age 56, at what exact age may payments first be modified without retroactive penalty?',
        ],
        transfer:
          'Verify ERISA vs. nonqualified creditor risk, flag 403(b) mutual-fund/annuity limits and 457(b) zero 10% penalty, protect against 20% indirect withholding, enforce 72(t) later-of-5yr/59.5, and pair 529/ABLE rules.',
        check: {
          prompt: 'Which employer-sponsored retirement plan allows separated participants under age 59.5 to take distributions without incurring the 10% federal early withdrawal penalty?',
          choices: [
            'Governmental 457(b) plan',
            'Private corporate 401(k) plan',
            'Public school 403(b) plan',
            'Employer SIMPLE IRA plan',
          ],
          answerIndex: 0,
          rationale: 'Governmental 457(b) deferred compensation plans are exempt from the 10% early distribution penalty upon separation from service regardless of age, though withdrawals remain subject to ordinary income tax.',
        },
      },
    ],
  },
  {
    unit: 2,
    title: 'Chapter 2: Municipal & Corporate Debt, MBS/CMOs, Bond Taxation & Advanced Margin Accounts',
    summary:
      'Analyze municipal GO/revenue debt and MSRB compliance, corporate/Treasury/convertible valuation and accrued interest, agency MBS/CMOs/STRIPS, bond taxation (OID, market discount, premium, AMT, TEY), and long/short Reg T margin, SMA, retention, maintenance, and PDT rules.',
    sections: [
      {
        heading: 'Municipal Securities & MSRB Rules (GO vs. Revenue, DSCR, Official Statement, Syndicate & G-17/G-20/G-37)',
        keyTerms: ['General Obligation vs Revenue', 'Debt Service Coverage Ratio', 'Official Statement', 'MSRB Syndicate Priority', 'MSRB Rules G-17 G-20 G-37'],
        content:
          'Municipal bonds fund public projects through two primary structures: (1) General Obligation (GO) Bonds—backed by the issuer’s full faith, credit, and taxing power (property/ad valorem taxes for localities; sales/income taxes for states), normally requiring VOTER APPROVAL and subject to statutory debt ceilings (double-barreled bonds combine project revenue plus GO taxing backup); and (2) Revenue Bonds—backed SOLELY by user fees/tolls from the financed facility (airports, water/sewer, hospitals, toll roads), requiring NO voter approval, zero statutory debt limit, a Feasibility Study, and protective Trust Indenture covenants (Rate Covenant, Maintenance Covenant, Additional Bonds Test, and Flow of Funds: Net Revenue Pledge pays O&M expenses first, whereas Gross Revenue Pledge pays Debt Service first!). Credit analysts measure revenue bond safety using the Debt Service Coverage Ratio (DSCR = Net Revenues / Annual Debt Service—typically >= 1.25x–2.0x!). New issues require a Bond Counsel legal opinion (attesting validity and tax-exempt status—unqualified opinion is cleanest!) and an Official Statement (OS, delivered by settlement—not SEC-registered under the 1933 Act!). Municipal underwriting syndicates fill orders in strict priority: (1) Presale (before pricing), (2) Group Net (credits all syndicate members pro rata—highest post-pricing priority!), (3) Designated (buyer picks >=2 members to receive credit), and (4) Member (for a member’s own inventory—lowest priority!). Core MSRB Conduct Rules: Rule G-17 (Fair Dealing—disclose all material facts, including call features, credit ratings, and tax risks); Rule G-20 ($100 per person per year gift/gratuity limit, excluding normal business entertainment); and Rule G-37 (Pay-to-Play—a Municipal Finance Professional [MFP] may contribute max $250 per election ONLY to an issuer official for whom the MFP is entitled to VOTE; violating G-37 triggers a 2-YEAR BAN on negotiated municipal underwriting business with that issuer—competitive bidding remains allowed!).',
        examples: [
          'DSCR calculation: a municipal toll bridge collects $18,000,000 gross revenue, pays $6,000,000 operating/maintenance expenses ($12,000,000 net revenue), and owes $6,000,000 annual principal + interest -> DSCR = $12M / $6M = 2.00x!',
          'MSRB G-37 violation trap: an MFP living in New Jersey contributes $200 to the Mayor of Chicago (whom the MFP CANNOT vote for!) -> automatic 2-year ban on negotiated municipal underwriting with Chicago (the $250 de minimis exception applies ONLY if entitled to vote!).',
          'Syndicate order priority: when an issue is oversubscribed, Group Net orders fill BEFORE Designated orders, and Designated orders fill BEFORE Member orders (mnemonic: P-G-D-M = Pro Golfers Don’t Miss!).',
        ],
        nonExamples: [
          'Submitting a municipal Official Statement to the SEC for 1933 Act registration approval (municipal securities are exempt from 1933 Act registration, though still fully subject to antifraud Rule 10b-5!).',
          'Assuming a Net Revenue Pledge pays bondholders before paying facility operating and maintenance costs (Net pays O&M first; Gross pays Debt Service first!).',
        ],
        misconception:
          'Candidates frequently think MSRB Rule G-37 permits a $250 donation to ANY municipal official nationwide or bans competitive underwriting; the $250 exception requires voting eligibility, and the 2-year ban blocks ONLY NEGOTIATED municipal business!',
        dataRows: [
          ['GO vs. Revenue', 'GO: taxing power, voter vote, debt limit · Revenue: user fees, DSCR, no vote/limit', 'Requiring voter approval before issuing a self-supporting toll revenue bond'],
          ['Syndicate Priority', '1. Presale -> 2. Group Net -> 3. Designated -> 4. Member (P-G-D-M)', 'Filling Member takedown orders ahead of Group Net institutional orders'],
          ['MSRB G-20 & G-37', 'G-20: $100/yr gift limit · G-37: <=$250 IF entitled to vote else 2-yr negotiated ban', 'Believing G-37 bans competitive-bid municipal underwritings'],
        ],
        retrieval: [
          'State the exact four-tier municipal syndicate order allocation priority from highest to lowest.',
          'Under MSRB Rule G-37, what two conditions must be met for an MFP’s $250 political contribution to avoid triggering a two-year ban on negotiated underwriting?',
        ],
        transfer:
          'Separate GO (taxes, votes, debt ceiling) from Revenue (DSCR, net vs. gross flow of funds, feasibility study), apply P-G-D-M syndicate order, and check G-37 ($250 + entitled to vote -> else 2-yr negotiated ban).',
        check: {
          prompt: 'In an oversubscribed municipal underwriting syndicate, which post-pricing order category holds the highest allocation priority after presale orders?',
          choices: [
            'Group Net order',
            'Member inventory takedown order',
            'Designated institutional dealer order',
            'Unsolicited secondary market order',
          ],
          answerIndex: 0,
          rationale: 'Standard municipal syndicate priority allocates bonds in P-G-D-M sequence: Presale first, followed by Group Net (crediting all members pro rata), then Designated, and finally Member orders.',
        },
      },
      {
        heading: 'Corporate & Treasury Debt (Debentures, Convertibles, Call/Put, YTC vs. YTM & Accrued Interest)',
        keyTerms: ['Debentures and Secured Bonds', 'Conversion Ratio and Parity', 'Yield to Call vs Yield to Maturity', 'Accrued Interest 30/360 vs Actual', 'Duration and Call Risk'],
        content:
          'Corporate debt establishes a strict bankruptcy liquidation waterfall: (1) Secured Debt (Mortgage Bonds backed by real estate, Equipment Trust Certificates backed by rolling stock/aircraft, Collateral Trust Bonds backed by pledged securities), (2) Senior Unsecured Debentures, (3) Subordinated Debentures, (4) Preferred Stock, and (5) Common Stock (lowest priority). Convertible Bonds grant bondholders the option to exchange par ($1,000) into common shares at a fixed Conversion Price -> Conversion Ratio = $1,000 / Conversion Price! Parity links bond and stock prices: Stock Parity = Bond Market Price / Conversion Ratio; Bond Parity = Stock Price × Conversion Ratio (convertibles pay lower coupons than non-convertibles and trade with downside bond-floor protection plus upside equity participation!). Callable Bonds favor the ISSUER (who calls when rates FALL, creating Reinvestment/Call Risk and capping upside price appreciation), whereas Putable Bonds favor the BONDHOLDER (who puts when rates RISE). Yield Ordering Rules: for a DISCOUNT bond (<100), Nominal < CY < YTM < YTC (YTM is lower than YTC, so YTM is Yield-to-Worst!); for a PREMIUM bond (>100), Nominal > CY > YTM > YTC (YTC is lower than YTM, so YTC is Yield-to-Worst and MUST be quoted on confirmations!). Accrued Interest: buyers compensate sellers for interest earned from the last coupon date UP TO (but NOT including!) the T+1 settlement date! Corporate and Municipal bonds use a 30/360 calendar (30-day months, 360-day year), whereas U.S. Treasury Notes and Bonds use Actual/Actual days (and trade in 1/32nds of par; T-Bills and Zero-Coupon bonds trade FLAT with zero accrued interest!).',
        examples: [
          'Convertible parity math: a $1,000 convertible debenture with a $25 conversion price converts into 40 shares ($1,000 / $25). If the bond trades at 112 ($1,120), Stock Parity = $1,120 / 40 = $28.00 per share; if the stock trades at $30, Bond Parity = 40 × $30 = $1,200!',
          'Municipal accrued interest (30/360): buying $10,000 par of a 6% municipal bond settling 45 days after the last coupon date -> Accrued Interest = ($10,000 × 0.06) × (45 / 360) = $600 × 0.125 = $75.00 paid by buyer to seller!',
          'Yield-to-Worst disclosure: a callable 7% bond trading at a premium of 108 has a 5.80% YTM and 4.65% YTC—confirmations must display the lower 4.65% YTC because calling at par hurts a premium buyer!',
        ],
        nonExamples: [
          'Charging accrued interest on a U.S. Treasury Bill, a STRIPS zero-coupon bond, or a defaulted income bond (all three trade FLAT without accrued interest!).',
          'Using Actual/Actual day-count conventions when computing accrued interest on a corporate or municipal bond (corporates and munis strictly use 30/360!).',
        ],
        misconception:
          'Students frequently include the settlement date itself when counting accrued interest days or forget that for a premium callable bond, Yield to Call (NOT Yield to Maturity) is the lowest yield (Yield to Worst).',
        dataRows: [
          ['Convertible Math', 'Conv Ratio = $1,000 / Conv Price · Parity Stock = Bond $ / Ratio · Parity Bond = Stock $ × Ratio', 'Dividing market price instead of $1,000 par by conversion price'],
          ['Yield Order & Call', 'Discount: Nom < CY < YTM < YTC · Premium: Nom > CY > YTM > YTC (quote lower YTC!)', 'Quoting higher YTM instead of lower YTC on a premium callable bond'],
          ['Accrued Interest', 'Buyer pays seller up to (excluding) T+1 settlement · Corp/Muni = 30/360 · T-Notes = Actual/Actual', 'Including the settlement day itself or adding accrued interest on zeros'],
        ],
        retrieval: [
          'If a $1,000 convertible bond has a $40 conversion price and trades at 125 ($1,250), what are its conversion ratio and exact stock parity price?',
          'Which day-count convention applies to corporate and municipal accrued interest versus U.S. Treasury notes and bonds?',
        ],
        transfer:
          'Check liquidation seniority, lock Conv Ratio = $1,000 / Conv Price, quote the LOWER of YTM or YTC (YTC for premiums), and count accrued interest up to (not including) T+1 using 30/360 for corp/muni vs. Actual/Actual for Treasuries.',
        check: {
          prompt: 'Which day-count convention governs accrued interest calculations on secondary-market corporate and municipal bond trades?',
          choices: [
            '30/360 calendar basis',
            'Actual over actual days basis',
            '30 over 365 leap-adjusted basis',
            'Actual over 360 money-market basis',
          ],
          answerIndex: 0,
          rationale: 'Corporate and municipal bonds calculate accrued interest using 30-day months and a 360-day year (30/360), whereas U.S. Treasury notes and bonds use Actual/Actual days.',
        },
      },
      {
        heading: 'Mortgage-Backed & Asset-Backed Securities (GNMA/FNMA/FHLMC, Prepayment/Extension, CMOs & STRIPS)',
        keyTerms: ['GNMA Full Faith and Credit', 'Prepayment and Extension Risk', 'CMO PAC vs Support Tranche', 'Z-Tranche Accrual Bond', 'Treasury STRIPS Phantom Income'],
        content:
          'Agency Mortgage-Backed Securities (MBS) pass monthly homeowner principal and interest (P&I) payments through to investors (interest is FULLY taxable at federal, state, and local levels—unlike Treasury securities!). Compare the three major issuers: (1) Ginnie Mae (GNMA)—the ONLY mortgage-backed agency backed directly by the FULL FAITH AND CREDIT of the U.S. government (lowest credit risk); (2) Fannie Mae (FNMA) and (3) Freddie Mac (FHLMC)—publicly/GSE-sponsored enterprises carrying implied backing rather than explicit full faith and credit. Because homeowners can refinance or stay put, MBS carry two symmetrical cash-flow hazards: Prepayment (Contraction) Risk when interest rates FALL (homeowners refinance early, returning principal to reinvest at lower yields) and Extension Risk when interest rates RISE (homeowners keep low-rate mortgages longer, stretching average maturity while bond prices sag!). Collateralized Mortgage Obligations (CMOs) carve mortgage pools into prioritized tranches to reallocate prepayment risk: (1) Plain-Vanilla Sequential-Pay tranches pay principal to Tranche A, then B, then C; (2) Planned Amortization Class (PAC) tranches offer the MOST PREDICTABLE cash flows and lowest prepayment/extension risk because Companion (Support) tranches absorb excess prepayment/extension volatility!; (3) Targeted Amortization Class (TAC) tranches protect mainly against prepayment (one-sided); (4) Z-Tranches (Accrual Bonds) receive ZERO current cash flows until earlier tranches retire, accruing interest internally (highest volatility and phantom tax liability!); and (5) Principal-Only (PO) / Interest-Only (IO) strips (highly speculative—suitable ONLY for sophisticated investors!). Separately, U.S. Treasury STRIPS (Separate Trading of Registered Interest and Principal of Securities) are direct Treasury zero-coupon obligations purchased at deep discount that mature at par: they carry ZERO reinvestment risk, MAXIMUM interest-rate sensitivity (duration = maturity), and annual PHANTOM INCOME taxation (annual OID accretion taxed federally each year despite zero cash payout—best held inside IRAs or 401(k)s!).',
        examples: [
          'CMO suitability match: a conservative retiree wanting monthly mortgage-backed income with minimal prepayment uncertainty belongs in a PAC tranche—NEVER a Support/Companion tranche, Z-tranche, or Inverse Floater!',
          'Interest-rate shift impact: when 30-year mortgage rates plunge from 7% to 5%, GNMA pass-through holders face surging Prepayment Risk as borrowers refinance, shortening average life and forcing reinvestment at 5%.',
          'STRIPS placement: a 20-year Treasury STRIPS zero is ideal inside a Roth IRA or Traditional IRA to fund a known future lump-sum target without paying annual federal tax on phantom imputed interest.',
        ],
        nonExamples: [
          'Telling a client that GNMA pass-through interest is exempt from state and local income taxes like U.S. Treasury bonds (GNMA interest is fully taxable at federal, state, and local levels!).',
          'Recommending an Inverse Floater CMO or Z-tranche to an elderly investor seeking stable monthly retirement income (both carry extreme interest-rate and cash-flow volatility!).',
        ],
        misconception:
          'Examinees often assume Ginnie Mae (GNMA) interest is state tax-exempt because it carries U.S. full faith and credit, or think PAC tranches have zero risk (PACs reduce prepayment risk via Support tranches, yet still carry market and extreme-prepayment risk).',
        dataRows: [
          ['GNMA vs. FNMA/FHLMC', 'GNMA: explicit U.S. full faith & credit · FNMA/FHLMC: GSE implied · ALL fully taxable', 'Claiming GNMA monthly interest is state and local tax-exempt'],
          ['Prepayment vs. Extension', 'Rates FALL -> Prepayment (shortens) · Rates RISE -> Extension (lengthens)', 'Reversing which rate direction causes mortgage extension risk'],
          ['CMOs & STRIPS', 'PAC = most stable (Support absorbs swings) · Z-Tranche & STRIPS = annual phantom tax', 'Placing Treasury STRIPS in a high-bracket taxable account for cash flow'],
        ],
        retrieval: [
          'Which mortgage-backed agency carries the explicit full faith and credit backing of the U.S. government, and how is its interest taxed?',
          'How does a CMO Planned Amortization Class (PAC) tranche achieve more predictable average life than a Companion/Support tranche?',
        ],
        transfer:
          'Remember GNMA = full faith + fully taxable, rates DOWN = Prepayment / rates UP = Extension, PAC = safest CMO (Support/Z/IO/PO/Inverse = high risk), and STRIPS = zero reinvestment risk + phantom federal tax.',
        check: {
          prompt: 'Which collateralized mortgage obligation tranche delivers the most predictable principal repayment schedule by shifting prepayment variability to companion tranches?',
          choices: [
            'PAC tranche',
            'Companion support bond tranche',
            'Accrual Z-tranche mortgage bond',
            'Inverse floating-rate CMO tranche',
          ],
          answerIndex: 0,
          rationale: 'A Planned Amortization Class (PAC) tranche uses dedicated Companion (Support) tranches to absorb early prepayments and extension delays, providing the most stable cash-flow schedule.',
        },
      },
      {
        heading: 'Bond Taxation (OID Amortization, Market Discount, Premium Amortization, AMT & Tax-Equivalent Yield)',
        keyTerms: ['Original Issue Discount OID', 'Secondary Market Discount', 'Mandatory Premium Amortization', 'Private Activity Bond AMT', 'Tax-Equivalent Yield TEY'],
        content:
          'Series 7 heavily tests the tax asymmetry across Corporate, Treasury, and Municipal bonds purchased at Original Issue Discount (OID), Secondary Market Discount, or Premium! (1) Original Issue Discount (OID): for Corporate and Treasury OID/zero-coupon bonds, the investor MUST accrete the discount annually, raising cost basis AND paying annual federal ordinary income tax on the phantom accretion! For MUNICIPAL OID bonds, the investor MUST STILL accrete the discount annually to raise cost basis, yet the accreted municipal OID is FEDERALLY TAX-EXEMPT (resulting in $0 capital gain if held to maturity!). (2) Secondary Market Discount: when ANY bond (Corporate OR Municipal!) is bought at a discount in the SECONDARY market (not OID), the market discount is taxed as ORDINARY INCOME (either annually by election or at sale/maturity)—even for a municipal bond! (3) Bond Premium: for a MUNICIPAL bond bought at a premium (e.g., 108 for 8 years = $10/yr), straight-line amortization of the premium is MANDATORY (reducing cost basis by $10/yr with NO tax deduction—since interest is already tax-free, avoiding an artificial capital loss at maturity!). For a CORPORATE or TREASURY bond bought at a premium, amortization is OPTIONAL—if elected, it reduces both cost basis and annual taxable interest income! (4) Alternative Minimum Tax (AMT): interest on Private Activity Municipal Bonds (industrial development bonds, stadiums, airports benefiting private entities) is federally exempt from regular tax yet is a TAX PREFERENCE ITEM subject to AMT! (5) Tax-Equivalent Yield (TEY): compare tax-free municipal yields to taxable corporate yields using TEY = Muni Yield / (1 - Marginal Federal Tax Bracket) (or convert corporate to after-tax via Corp Yield × (1 - Tax Bracket)!). Also remember: municipal capital GAINS on sale are fully TAXABLE (only coupon/OID interest is tax-exempt!), and never buy municipal bonds inside a tax-deferred IRA or 401(k)!',
        examples: [
          'Municipal premium basis math: an investor buys a $1,000 par municipal bond at 108 ($1,080) with 8 years to maturity -> mandatory annual amortization = $80 / 8 = $10/yr. After 3 years, adjusted cost basis = $1,080 - $30 = $1,050; selling at $1,060 yields a $10 taxable capital gain!',
          'Tax-Equivalent Yield comparison: an investor in the 32% federal bracket evaluates a 3.40% municipal bond vs. a 4.80% corporate bond -> TEY = 3.40% / (1 - 0.32) = 5.00% (> 4.80% corporate), making the municipal bond superior after tax!',
          'Municipal secondary-market discount trap: buying an existing 4% municipal bond at 92 in the secondary market and holding to maturity at 100 produces an $80 gain taxed as ORDINARY INCOME (NOT tax-free and NOT capital gain!).',
        ],
        nonExamples: [
          'Amortizing a municipal bond premium to claim an annual federal income tax deduction (municipal premium amortization is mandatory to lower basis, NEVER deductible!).',
          'Recommending tax-exempt municipal bonds inside a client’s Traditional IRA (converts tax-free municipal interest into 100% taxable ordinary income upon IRA withdrawal while accepting lower yields!).',
        ],
        misconception:
          'Candidates constantly confuse Municipal OID (accreted tax-free!) with Municipal Secondary Market Discount (taxed as ordinary income at maturity/sale!) and forget that municipal premium amortization is mandatory with zero tax deduction.',
        dataRows: [
          ['OID vs. Market Discount', 'Muni OID: accrete tax-free · Corp OID: annual phantom tax · ALL Market Discount: ordinary inc', 'Treating a secondary-market municipal discount as federally tax-free'],
          ['Bond Premium Rules', 'Muni Premium: MANDATORY amort, NO deduction · Corp/Tsy Premium: OPTIONAL, offsets int', 'Deducting annual municipal bond premium amortization on Form 1040'],
          ['TEY & AMT Munis', 'TEY = Muni Yield / (1 - Tax Rate) · Private Activity Muni = AMT preference item', 'Dividing corporate yield by (1 - Tax Rate) instead of multiplying'],
        ],
        retrieval: [
          'If an investor buys a $1,000 municipal bond at $1,080 with 8 years to maturity and sells it 3 years later for $1,060, what is the adjusted cost basis and taxable gain?',
          'How does the federal tax treatment of Municipal Original Issue Discount differ from Municipal Secondary Market Discount?',
        ],
        transfer:
          'Check Muni OID (tax-free accretion) vs. Market Discount (ordinary income even on munis!), Muni Premium (mandatory basis reduction, no deduction), AMT on Private Activity Bonds, and TEY = Muni / (1 - Tax Rate).',
        check: {
          prompt: 'How is the gain realized at maturity taxed when an investor purchases an existing municipal bond at a discount in the secondary market?',
          choices: [
            'Ordinary income',
            'Federally tax-exempt municipal accretion',
            'Preferential long-term capital gain',
            'Non-taxable return of principal',
          ],
          answerIndex: 0,
          rationale: 'While municipal Original Issue Discount accretes tax-free, secondary-market discount on a municipal bond is taxed as ordinary income at sale or maturity (unless elected annually).',
        },
      },
      {
        heading: 'Advanced Margin Math (Long/Short Equity, Reg T 50%, SMA, Restricted Retention, Maintenance & PDT $25k)',
        keyTerms: ['Reg T 50% and $2,000 Min', 'Special Memorandum Account SMA', 'Restricted Account 50% Retention', 'Maintenance Call 25% Long / 30% Short', 'Pattern Day Trader $25,000'],
        content:
          'Margin accounts require three documents: Credit Agreement (terms/interest—mandatory), Hypothecation Agreement (pledges securities as collateral—mandatory), and Loan Consent Agreement (allows firm to lend customer shares to short sellers—OPTIONAL!). Long Margin Equations: LMV - Debit Balance (DR) = Equity (EQ); Reg T Initial Requirement = 50% of purchase (with FINRA $2,000 minimum equity, OR 100% of purchase price if under $2,000!). Special Memorandum Account (SMA) is a line of credit capturing Excess Equity above 50% (plus cash dividends or 50% of sale proceeds in a restricted account!): SMA rises when LMV increases (50 cents per $1 LMV gain), NEVER decreases merely when LMV falls, and grants Buying Power = 2 × SMA (usable ONLY if withdrawal/purchase does not drop equity below 25% maintenance!). Restricted Account: Equity < 50% of LMV (no Reg T call is issued simply from market decline, yet selling stock triggers the 50% RETENTION RULE—50% of sale proceeds must reduce the Debit Balance while 50% credits SMA!). FINRA Rule 4210 Maintenance Minimums: (1) Long Minimum Maintenance = 25% of LMV -> Maintenance Call Market Value = Debit Balance / 0.75! (2) Short Margin Equations: Credit Balance (CR = Sale Proceeds + 50% Reg T Deposit) - Short Market Value (SMV) = Equity! Short Minimum Maintenance = 30% of SMV (for stocks >= $16.67; $5/share for $5–$16.67; greater of $2.50/share or 100% for stocks < $5!) -> Short Maintenance Call Market Value = Credit Balance / 1.30! (Short-sale minimum deposit is ALWAYS $2,000 even if the short sale is only $1,200!). Pattern Day Trader (PDT, FINRA Rule 4210): executing 4 or more day trades within 5 business days (representing >6% of total trades) requires maintaining $25,000 MINIMUM EQUITY before day trading, granting up to 4× maintenance excess as intraday Day-Trading Buying Power!',
        examples: [
          'Long margin SMA & maintenance call: Client buys $40,000 stock on 50% Reg T ($20,000 DR). Stock rises to $48,000 -> EQ = $28,000; 50% Reg T req = $24,000 -> SMA = $4,000 (Buying Power = $8,000). Later, stock drops -> Maintenance Call hits when LMV falls to $20,000 / 0.75 = $26,666.67!',
          'Short margin maintenance call: Client sells short $26,000 of stock and deposits $13,000 Reg T -> Credit Balance = $39,000. Maintenance Call hits when SMV rises to $39,000 / 1.30 = $30,000!',
          'Restricted account 50% retention: in a restricted long account (LMV $32,000, DR $20,000, EQ $12,000 < 50%), selling $10,000 of stock retains $5,000 to cut DR (or releases $5,000 to SMA/withdrawal—still leaving EQ >= 25%!).',
        ],
        nonExamples: [
          'Lowering a customer’s Special Memorandum Account (SMA) balance because the stock price declined 10% (SMA is a high-water credit line that NEVER declines from market drops—only from withdrawals or new purchases!).',
          'Requiring a customer to sign the Loan Consent Agreement before opening a margin account (Credit and Hypothecation are mandatory; Loan Consent is optional!).',
        ],
        misconception:
          'Test-takers frequently invert the long and short maintenance divisors or forget that a $1,500 short sale still requires the full $2,000 FINRA minimum deposit (unlike a $1,500 long purchase, which requires only 100% = $1,500!).',
        dataRows: [
          ['Long Margin Formulas', 'EQ = LMV - DR · Reg T = 50% · SMA = EQ - 50% LMV · Maint Call LMV = DR / 0.75', 'Dividing Debit Balance by 0.25 instead of 0.75 for a long call'],
          ['Short Margin Formulas', 'EQ = CR - SMV · Min Deposit ALWAYS >=$2,000 · Maint Call SMV = CR / 1.30', 'Applying the 100%-under-$2,000 long rule to a $1,400 short sale'],
          ['SMA, Retention & PDT', 'SMA never drops w/ market · Restricted sale = 50% retention · PDT = 4 trades/5d -> $25k eq', 'Allowing a Pattern Day Trader to day trade with $20,000 equity'],
        ],
        retrieval: [
          'What exact market value triggers a FINRA 25% maintenance call on a long margin account with a $24,000 debit balance, and a 30% call on a short account with a $52,000 credit balance?',
          'Which of the three margin agreements is optional for the customer to sign, and what happens to SMA when market value declines?',
        ],
        transfer:
          'Lock LMV - DR = EQ (call at DR / 0.75), CR - SMV = EQ (call at CR / 1.30), SMA = high-water excess equity (BP = 2x SMA), Restricted = 50% retention, and PDT = 4 day trades / 5 biz days -> $25,000 minimum equity.',
        check: {
          prompt: 'At what short market value does a FINRA 30% minimum maintenance call occur in a short margin account carrying a $39,000 credit balance?',
          choices: [
            '$30,000',
            '$52,000 debit-adjusted threshold',
            '$27,300 thirty-percent haircut',
            '$35,100 ten-percent buffer level',
          ],
          answerIndex: 0,
          rationale: 'Under FINRA Rule 4210, the 30% short maintenance call occurs when Short Market Value reaches Credit Balance / 1.30; here $39,000 / 1.30 = $30,000.',
        },
      },
    ],
  },
  {
    unit: 3,
    title: 'Chapter 3: Equity & Non-Equity Options — Mechanics, Greeks, Hedging, Spreads, Straddles & Compliance',
    summary:
      'Master OCC Options Disclosure Document rules, intrinsic/time value and Greeks, covered/protective/collar hedges, vertical debit and credit spreads, straddles and strangles, index/currency/VIX options, and options taxation, limits, and suitability approval levels.',
    sections: [
      {
        heading: 'Equity Options Mechanics, OCC ODD, Exercise/Assignment, Intrinsic/Time Value & Option Greeks',
        keyTerms: ['OCC Disclosure Document ODD', 'Intrinsic vs Time Value', 'Exercise and Random Assignment', 'Delta and Gamma', 'Theta and Vega'],
        content:
          'The Options Clearing Corporation (OCC) issues, guarantees, and standardizes listed equity options (1 contract = 100 shares; American-style exercise any time before expiration on the 3rd Friday of expiration month; exercise cut-off 5:30 PM ET; trading stops 4:00 PM ET; trades settle T+1, exercised stock trades settle T+1!). Opening an options account follows an exact 4-step sequence: (1) Deliver the OCC Options Disclosure Document (ODD) AT OR BEFORE account approval; (2) Obtain Branch Office Manager (BOM) / ROP approval; (3) Enter the initial options order; and (4) Receive the signed Options Agreement back from the customer within 15 CALENDAR DAYS after approval (if not returned by Day 15, only CLOSING transactions are permitted!). Every option premium splits into Intrinsic Value (in-the-money amount: Call IV = max(0, Stock - Strike); Put IV = max(0, Strike - Stock); NEVER negative!) plus Time Value (= Premium - Intrinsic Value; highest at-the-money and erodes rapidly toward expiration!). Option Greeks quantify risk sensitivities: (1) Delta—rate of option price change per $1 move in the underlying stock (Calls: 0 to +1.00; Puts: 0 to -1.00; ATM ~ 0.50; Deep ITM approaches 1.00!); (2) Gamma—rate of change of Delta per $1 stock move (highest for ATM options near expiration!); (3) Theta—daily Time Decay eroding option premium (hurts option buyers, benefits option writers!); (4) Vega—sensitivity to a 1% change in Implied Volatility (higher volatility raises BOTH call and put premiums!); and (5) Rho—sensitivity to interest-rate changes. OCC assigns exercise notices to member firms on a random basis; firms then assign short customers using FIFO, random, or another FINRA-approved fair method.',
        examples: [
          'Intrinsic vs. Time Value: Stock XYZ trades at $57, and an XYZ 50 Call trades at 9.50 -> Intrinsic Value = $57 - $50 = $7.00; Time Value = $9.50 - $7.00 = $2.50!',
          'Delta move calculation: an XYZ 60 Call with a 0.60 Delta trades at $4.00; if XYZ rises $5.00 immediately, the call increases roughly $5.00 × 0.60 = $3.00 to ~$7.00!',
          '15-day Options Agreement rule: if a client trades options after ODD delivery and ROP approval but fails to return the signed Options Agreement by Day 15, the client may ONLY place closing orders until it arrives.',
        ],
        nonExamples: [
          'Delivering the OCC Options Disclosure Document together with the first trade confirmation after account approval (ODD must be delivered AT OR BEFORE account approval!).',
          'Reporting a negative Intrinsic Value of -$4 for an out-of-the-money XYZ 60 Call when XYZ trades at $56 (Intrinsic Value bottoms strictly at $0!).',
        ],
        misconception:
          'Candidates often confuse Theta (time decay, which helps sellers and hurts buyers) with Vega (implied volatility sensitivity, which lifts BOTH calls and puts when volatility spikes!).',
        dataRows: [
          ['Account Sequence', '1. Deliver ODD -> 2. ROP Approval -> 3. Trade -> 4. Signed Agreement <=15 calendar days', 'Permitting new opening trades on Day 18 with no signed agreement'],
          ['Intrinsic & Time Value', 'Call IV = max(0, S - K) · Put IV = max(0, K - S) · TV = Premium - IV (0 at exp)', 'Recording negative intrinsic value for an out-of-the-money option'],
          ['Option Greeks', 'Delta = price/$1 · Gamma = dDelta · Theta = time decay · Vega = implied volatility', 'Claiming rising implied volatility lowers long put option prices'],
        ],
        retrieval: [
          'What is the exact consequence if a newly approved options customer has not returned the signed Options Agreement by Day 15?',
          'Which Option Greek measures sensitivity to Implied Volatility, and which Greek measures daily time-value erosion?',
        ],
        transfer:
          'Verify ODD -> ROP -> Trade -> 15-day agreement, split Premium = Intrinsic (>=0) + Time Value, and map Greeks cleanly: Delta (price), Gamma (curvature), Theta (time), Vega (volatility), Rho (rates).',
        check: {
          prompt: 'Within how many calendar days of options account approval must a customer return the signed Options Agreement to continue placing opening transactions?',
          choices: [
            '15 calendar days',
            '30 calendar settlement days',
            '10 business trading days',
            '45 calendar review days',
          ],
          answerIndex: 0,
          rationale: 'Under FINRA Rule 2360, a customer must return the signed Options Agreement within 15 calendar days after account approval; afterward, only closing transactions are allowed until received.',
        },
      },
      {
        heading: 'Hedging & Income Strategies (Covered Calls, Protective Puts, Collars & Short Stock Hedges)',
        keyTerms: ['Covered Call Income', 'Protective Put Floor', 'Zero-Cost Collar', 'Short Stock Long Call', 'Married Put'],
        content:
          'Combining stock positions with single options creates the core Series 7 hedging and income matrix! (1) Covered Call (Long 100 Shares + Short 1 Call): primary objective is INCOME generation in a flat-to-moderately-bullish market! Breakeven = Stock Cost - Call Premium; Max Gain = (Call Strike - Stock Cost + Call Premium) × 100 (capped if stock rallies above strike!); Max Loss = (Stock Cost - Call Premium) × 100 (substantial downside risk remains—premium provides only a small cushion!). (2) Protective Put / Married Put (Long 100 Shares + Long 1 Put): primary objective is DOWNSIDE PROTECTION (portfolio insurance) while preserving UNLIMITED upside! Breakeven = Stock Cost + Put Premium; Max Gain = Unlimited; Max Loss = (Stock Cost - Put Strike + Put Premium) × 100! (3) Collar (Long 100 Shares + Long OTM Put + Short OTM Call): finances downside put insurance by selling an upside call (often a "zero-cost collar" when call credit = put debit!), capping BOTH downside loss (at put strike) AND upside gain (at call strike)—ideal for concentrated low-basis executive stock! (4) Short Stock + Long Call (Protective Call): hedges a short equity sale against UNLIMITED upside squeeze risk! Breakeven = Short Sale Price - Call Premium; Max Loss = (Call Strike - Short Price + Call Premium) × 100; Max Gain = (Short Price - Call Premium) × 100! (5) Short Stock + Short Put (Covered Put): generates income on a short stock position yet provides ONLY limited premium cushion against unlimited upside short-squeeze loss! Quick Sign Rule: BUYING stock/options = Debit (-); SELLING stock/options = Credit (+); sum stock cost/proceeds and option premiums cleanly using a T-chart (Money Out vs. Money In)!',
        examples: [
          'Covered Call math: Buy 100 XYZ at $48 ($4,800 out) + Sell 1 XYZ 50 Call at $3 ($300 in) -> Net cost $4,500 -> Breakeven = $45; Max Gain if called at $50 = ($50 - $48 + $3) × 100 = $500; Max Loss (stock -> $0) = $4,500!',
          'Protective Put math: Buy 100 XYZ at $52 + Buy 1 XYZ 50 Put at $3 -> Breakeven = $55; Max Loss = ($52 - $50 + $3) × 100 = $500; Max Gain = Unlimited!',
          'Short Stock + Long Call math: Short 100 XYZ at $60 + Buy 1 XYZ 65 Call at $3 -> Breakeven = $57; Max Loss (exercising 65 Call to cover) = ($65 - $60 + $3) × 100 = $800!',
        ],
        nonExamples: [
          'Recommending a Short Put (instead of a Long Call) to cap unlimited upside risk on a Short Stock position (selling a put gives only tiny premium relief while leaving unlimited upside risk exposed!).',
          'Adding the Call Premium instead of subtracting it when computing a Covered Call breakeven (Covered Call receives cash, lowering cost basis to Stock - Premium!).',
        ],
        misconception:
          'Candidates frequently mix up Breakeven signs across Covered Calls (Stock - Prem) vs. Protective Puts (Stock + Prem) and forget that Short Stock is hedged with a LONG CALL (not a short put!).',
        dataRows: [
          ['Covered Call (LS+SC)', 'Goal: Income · BE = S - Prem · Max Gain = (K - S + Prem)×100 · Max Loss = (S - Prem)×100', 'Recommending a covered call to protect against a major crash'],
          ['Protective Put (LS+LP)', 'Goal: Downside Floor · BE = S + Prem · Max Gain = Unlimited · Max Loss = (S - K + Prem)×100', 'Subtracting put premium from stock price to find breakeven'],
          ['Short Stock + Long Call', 'Goal: Cap Unlimited Short Risk · BE = Short - Prem · Max Loss = (K - Short + Prem)×100', 'Writing a short put to cap unlimited short-stock upside risk'],
        ],
        retrieval: [
          'An investor buys 100 shares at $72 and writes 1 75 Call for $4. What are the exact breakeven price and maximum possible dollar gain?',
          'Why is a Collar (long stock + long OTM put + short OTM call) frequently recommended for an investor holding a large, appreciated single-stock position?',
        ],
        transfer:
          'Use the T-chart (Cash Out vs. Cash In): Long Stock + Short Call = Income (BE = S - P), Long Stock + Long Put = Protection (BE = S + P), Short Stock + Long Call = Cap Short Risk (BE = Short - P).',
        check: {
          prompt: 'An investor buys 100 shares of stock at $52 and buys 1 50 Put for $3. What is the maximum possible dollar loss on this protective put position?',
          choices: [
            '$500',
            '$5,500 full net outlay',
            '$300 put premium alone',
            '$200 strike-price gap only',
          ],
          answerIndex: 0,
          rationale: 'If the stock drops below $50, the investor exercises the 50 Put to sell shares at $50 (a $2/share stock loss) plus the $3/share put premium paid, capping maximum loss at ($2 + $3) × 100 = $500.',
        },
      },
      {
        heading: 'Vertical Option Spreads (Bull Call, Bear Call, Bull Put & Bear Put — Debit/Credit, BE & Max Risk)',
        keyTerms: ['Debit vs Credit Vertical Spread', 'Bull Call and Bear Put', 'Bear Call and Bull Put', 'CAL and PSH Breakeven Rules', 'Dominant Leg Rule'],
        content:
          'A Vertical (Price) Spread simultaneously buys and sells options of the SAME class (both calls OR both puts) on the same underlying with the SAME expiration date and DIFFERENT strike prices! Master the four vertical spreads effortlessly using three foolproof Series 7 laws: (1) Dominant Leg Law (which leg costs more?): For CALLS, the LOWER strike has the higher premium (more intrinsic value); for PUTS, the HIGHER strike has the higher premium! Therefore, buying the dominant leg creates a DEBIT spread (wants spread to WIDEN and BOTH options exercised!), whereas selling the dominant leg creates a CREDIT spread (wants spread to NARROW and BOTH options expire worthless!). (2) Market Direction: Buy Low / Sell High = BULLISH (Bull Call Debit = Long Low Call + Short High Call; Bull Put Credit = Short High Put + Long Low Put); Buy High / Sell Low = BEARISH (Bear Put Debit = Long High Put + Short Low Put; Bear Call Credit = Short Low Call + Long High Call)! (3) Universal Formulas (all 4 spreads!): Max Gain + Max Loss ALWAYS = Strike Width × 100! Specifically: Debit Spreads -> Max Loss = Net Debit × 100; Max Gain = (Strike Width - Net Debit) × 100! Credit Spreads -> Max Gain = Net Credit × 100; Max Loss = (Strike Width - Net Credit) × 100! Breakeven Mnemonic: CAL ("Call Add to Lower strike") -> BOTH Bull Call AND Bear Call Breakeven = LOWER Strike + Net Premium! PSH ("Put Subtract from Higher strike") -> BOTH Bull Put AND Bear Put Breakeven = HIGHER Strike - Net Premium!',
        examples: [
          'Bull Call Debit Spread: Buy 1 XYZ 50 Call @ 7 + Sell 1 XYZ 60 Call @ 2 -> Net Debit = 5 ($500 Max Loss); Width = 10 -> Max Gain = (10 - 5) × 100 = $500; Breakeven (CAL) = 50 + 5 = $55!',
          'Bull Put Credit Spread: Sell 1 XYZ 50 Put @ 6 + Buy 1 XYZ 40 Put @ 2 -> Net Credit = 4 ($400 Max Gain); Width = 10 -> Max Loss = (10 - 4) × 100 = $600; Breakeven (PSH) = 50 - 4 = $46!',
          'Bear Call Credit Spread: Sell 1 XYZ 40 Call @ 6 + Buy 1 XYZ 50 Call @ 2 -> Net Credit = 4 ($400 Max Gain); Max Loss = (10 - 4) × 100 = $600; Breakeven (CAL) = 40 + 4 = $44!',
        ],
        nonExamples: [
          'Adding the net credit to the higher strike on a Bull Put Spread (put spreads ALWAYS use PSH: Higher Strike MINUS Net Premium!).',
          'Thinking a Credit Spread profits when the spread widens (credit spreads want the spread to NARROW to $0 so both contracts expire worthless!).',
        ],
        misconception:
          'Examinees often confuse Bull Put (credit, bullish) with Bear Put (debit, bearish); remember: Short the HIGHER-strike Put (collecting net credit) is BULLISH because you want the stock to stay ABOVE the higher strike so both puts expire worthless!',
        dataRows: [
          ['Call Spreads (CAL)', 'Bull Call (Debit): Long Low/Short High · Bear Call (Credit): Short Low/Long High · BE = Low + Net', 'Subtracting net premium from the high call strike for breakeven'],
          ['Put Spreads (PSH)', 'Bull Put (Credit): Short High/Long Low · Bear Put (Debit): Long High/Short Low · BE = High - Net', 'Classifying Long High Put / Short Low Put as a credit spread'],
          ['Max Gain & Loss', 'Debit: Loss = Net, Gain = Width - Net · Credit: Gain = Net, Loss = Width - Net', 'Forgetting that Max Gain + Max Loss always equals Strike Width × 100'],
        ],
        retrieval: [
          'Apply the CAL and PSH rules to find the exact breakeven, max gain, and max loss of Short 1 75 Put @ 4 / Long 1 70 Put @ 1.50.',
          'Why do Debit Spreads require the spread between premiums to widen while Credit Spreads require the spread to narrow?',
        ],
        transfer:
          'Identify Debit vs. Credit by net cash flow, check direction (Long Low/Short High = Bull; Short Low/Long High = Bear), apply CAL (Low + Net) for Calls and PSH (High - Net) for Puts, and check Gain + Loss = Width × 100.',
        check: {
          prompt: 'An investor establishes a bull put credit spread by selling 1 XYZ 50 Put at 6 and buying 1 XYZ 40 Put at 2. What is the breakeven stock price?',
          choices: [
            '$46',
            '$54 upper-strike addition',
            '$44 lower-strike addition',
            '$42 doubled-credit offset',
          ],
          answerIndex: 0,
          rationale: 'The net credit is $6 - $2 = $4. Applying PSH (Put Subtract from Higher strike), the breakeven equals $50 - $4 = $46.',
        },
      },
      {
        heading: 'Straddles & Combinations (Long/Short Straddles & Strangles — Volatility, Dual Breakevens & Risk)',
        keyTerms: ['Long Straddle Volatility Play', 'Short Straddle Neutral Income', 'Dual Breakeven Points', 'Long vs Short Strangle', 'Unlimited Short Straddle Risk'],
        content:
          'Volatility strategies pair a Call AND a Put on the same side of the market (both Long or both Short!) with the SAME expiration date. A STRADDLE uses the EXACT SAME strike price (e.g., 50 Call + 50 Put), whereas a STRANGLE (Combination) uses DIFFERENT strikes (typically both OTM—e.g., 55 Call + 45 Put—making it cheaper to buy yet requiring a bigger stock move to profit!). (1) Long Straddle (Long Call + Long Put, same strike): profits from HIGH VOLATILITY—a sharp breakout in EITHER direction (earnings, FDA verdict, M&A ruling)! Max Loss = Total Combined Premium Paid × 100 (occurs ONLY if stock closes exactly at the strike price at expiration!); Max Gain = Unlimited on the upside (and Strike - Total Premium on the downside to $0); Dual Breakevens: Upper BE = Strike + Total Premium; Lower BE = Strike - Total Premium! (2) Short Straddle (Short Call + Short Put, same strike): profits from LOW VOLATILITY / FLAT MARKET (stock stays tightly pinned near the strike)! Max Gain = Total Combined Premium Received × 100 (best if stock closes right at the strike!); Max Loss = UNLIMITED on the upside (naked call leg!) and substantial on the downside (Strike - Total Premium)! Dual Breakevens are IDENTICAL to the Long Straddle: Strike ± Total Premium (Short profits BETWEEN the two breakevens; Long profits OUTSIDE the two breakevens—mnemonic: "SILO" = Short Inside, Long Outside!). (3) Long/Short Strangles: Upper BE = Call Strike + Total Premium; Lower BE = Put Strike - Total Premium!',
        examples: [
          'Long Straddle math: Buy 1 XYZ 50 Call @ 4 + Buy 1 XYZ 50 Put @ 3 -> Total Debit = 7 ($700 Max Loss at $50). Upper BE = 50 + 7 = $57; Lower BE = 50 - 7 = $43; profits above $57 OR below $43!',
          'Short Straddle risk: Sell 1 XYZ 80 Call @ 5 + Sell 1 XYZ 80 Put @ 5 -> Max Gain = $1,000 (at $80); profitable strictly between $70 and $90 (SILO!); faces UNLIMITED loss if XYZ skyrockets above $90!',
          'Long Strangle math: Buy 1 XYZ 55 Call @ 2 + Buy 1 XYZ 45 Put @ 2 -> Total Debit = 4 ($400 Max Loss between $45 and $55). Upper BE = 55 + 4 = $59; Lower BE = 45 - 4 = $41!',
        ],
        nonExamples: [
          'Recommending a Short Straddle to an investor anticipating a violent biotech FDA decision (violent price swings destroy Short Straddles—use a Long Straddle instead!).',
          'Adding only the Call premium to the Call strike (forgetting the Put premium!) when computing a Straddle or Strangle’s Upper Breakeven (BOTH premiums must be added to Call Strike and subtracted from Put Strike!).',
        ],
        misconception:
          'Test-takers regularly forget to include BOTH the call premium AND the put premium when computing each breakeven of a straddle or strangle, or reverse the profit zones (use SILO: Short Inside, Long Outside!).',
        dataRows: [
          ['Long Straddle', 'Expect BIG move (either way) · Max Loss = Total Prem · Max Gain = Unlimited · BE = K ± Total', 'Recommending a Long Straddle in a quiet, range-bound market'],
          ['Short Straddle', 'Expect FLAT market · Max Gain = Total Prem · Max Loss = Unlimited · Profit INSIDE BEs', 'Claiming a Short Straddle caps maximum risk at the strike price'],
          ['Strangle (Combo)', 'Different strikes (OTM Call & OTM Put) · Upper BE = Call K + Total · Lower BE = Put K - Total', 'Using only one leg’s premium when finding a strangle breakeven'],
        ],
        retrieval: [
          'Using the SILO mnemonic, where is a Short Straddle profitable versus a Long Straddle relative to the two breakeven prices?',
          'Compute the Upper Breakeven, Lower Breakeven, and Maximum Loss of a Long Strangle: Long 1 110 Call @ 3 and Long 1 90 Put @ 2.',
        ],
        transfer:
          'Sum BOTH premiums first (Total = Call + Put), set Upper BE = Call K + Total and Lower BE = Put K - Total, apply SILO (Short Inside, Long Outside), and flag Unlimited upside risk on Short Straddles/Strangles.',
        check: {
          prompt: 'An investor buys 1 XYZ 50 Call at 4 and buys 1 XYZ 50 Put at 3. What are the two breakeven prices for this long straddle?',
          choices: [
            '$43 and $57',
            '$46 and $54 single-leg offsets',
            '$47 and $53 reversed premiums',
            '$50 exact strike and $57 upper',
          ],
          answerIndex: 0,
          rationale: 'Combined premium equals $4 + $3 = $7. A straddle’s dual breakevens add and subtract the total combined premium from the strike: $50 - $7 = $43 and $50 + $7 = $57.',
        },
      },
      {
        heading: 'Non-Equity Options (Index Cash-Settled European, Currency, VIX), Options Tax, Limits & Approval Levels',
        keyTerms: ['Index Options Cash Settlement', 'European-Style Exercise', 'Foreign Currency Options', 'Section 1256 60/40 Tax', 'Options Approval Levels & Limits'],
        content:
          'Non-equity options broaden hedging and macro positioning with distinct settlement and tax mechanics! (1) Broad-Based Index Options (e.g., SPX, OEX, DJX, RUT) & VIX Options: settle in CASH (NOT shares!) on T+1 based on the closing index value (intrinsic value × $100 multiplier), and most (SPX, VIX, NDX) use EUROPEAN-STYLE exercise (exercisable ONLY at expiration, eliminating early-assignment risk—note OEX is American-style!). Broad-based index and VIX options qualify as IRC Section 1256 Contracts—marked to market at year-end and taxed at a favorable hybrid 60% Long-Term / 40% Short-Term capital gain/loss split REGARDLESS of holding period! (2) Foreign Currency (FX) Options (e.g., Euro, British Pound, Japanese Yen—cash-settled in USD on Nasdaq PHLX): use the mnemonic EPIC ("Exporters buy Puts; Importers buy Calls")—a U.S. importer paying Euros in 90 days buys Euro Calls to hedge a rising Euro, whereas a U.S. exporter receiving Euros buys Euro Puts to hedge a falling Euro! (3) Equity Options Taxation: buying/selling/expiring equity options generally produces SHORT-TERM capital gains/losses (unless a LEAP held > 1 year is sold at a gain); if a Call is exercised, the Call premium is ADDED to the stock cost basis (buyer) or sales proceeds (writer); if a Put is exercised, the Put premium is SUBTRACTED from sales proceeds (buyer) or cost basis (writer)! Beware the Equity Wash Sale Rule: selling stock at a loss and buying a CALL option on that stock within 30 days triggers a Wash Sale! (4) Position & Exercise Limits (FINRA Rule 2360): cap the maximum contracts an investor (or group acting in concert) may control on the SAME SIDE of the market—Bullish side = Long Calls + Short Puts; Bearish side = Long Puts + Short Calls! (5) Options Approval Levels: Level 1 = Covered Calls / Cash-Secured Puts; Level 2 = Long Calls & Long Puts; Level 3 = Spreads (requires Margin Account!); Level 4 = Uncovered/Naked Short Calls & Puts (highest suitability & margin equity!).',
        examples: [
          'Section 1256 60/40 tax rule: a trader buys an SPX index call, holds it for only 12 days, and closes it for a $10,000 gain -> taxed as $6,000 Long-Term Capital Gain + $4,000 Short-Term Capital Gain!',
          'Same-side position limit aggregation: an investor holding 15,000 Long Calls and 12,000 Short Puts on the same stock controls 27,000 contracts on the BULLISH side (Long Calls + Short Puts combine; Long Calls + Long Puts do NOT combine!).',
          'Exercised equity option tax basis: an investor buys 1 XYZ 50 Call for $4 and exercises it -> stock cost basis = $50 + $4 = $54/share (holding period starts the day AFTER exercise!).',
        ],
        nonExamples: [
          'Delivering 100 shares of S&P 500 stock upon assignment of an SPX index call option (index options settle strictly in CASH on T+1!).',
          'Allowing an investor to execute debit/credit vertical spreads inside a cash-only account with Level 1 approval (vertical spreads require a MARGIN account and Level 3 approval!).',
        ],
        misconception:
          'Candidates regularly combine Long Calls + Long Puts toward position limits (wrong—same-side limits pair Bullish [Long Call + Short Put] separately from Bearish [Long Put + Short Call]!) or forget that SPX broad-based index options get 60/40 tax treatment.',
        dataRows: [
          ['Index & VIX Options', 'Cash-settled T+1 · SPX/VIX = European · §1256 = 60% LT / 40% ST regardless of hold', 'Assuming SPX options deliver shares or face early assignment'],
          ['FX Options (EPIC)', 'Exporters buy Puts (hedge falling FX) · Importers buy Calls (hedge rising FX)', 'Buying Euro Puts to hedge an upcoming payable denominated in Euros'],
          ['Same-Side Limits & Tax', 'Bullish = LC + SP · Bearish = LP + SC · Exercised Call adds prem / Put subtracts prem', 'Aggregating Long Calls and Long Puts into one position-limit side'],
        ],
        retrieval: [
          'Which two option positions combine on the Bullish side of FINRA Rule 2360 position limits, and which two combine on the Bearish side?',
          'How is a $10,000 profit earned in 20 days on a broad-based SPX index option taxed under IRC Section 1256?',
        ],
        transfer:
          'Check Index = Cash/European/60-40 §1256, FX = EPIC, Equity Exercise = Call adds / Put subtracts premium, Same-Side Limits = (LC+SP) vs. (LP+SC), and Spreads/Naked writing require a Margin account.',
        check: {
          prompt: 'Under IRC Section 1256, how are capital gains from broad-based index options such as SPX taxed regardless of holding period?',
          choices: [
            '60% long-term and 40% short-term',
            '100% ordinary non-capital income rate',
            '100% short-term unless held twelve months',
            '50% tax-exempt and 50% long-term gain',
          ],
          answerIndex: 0,
          rationale: 'Broad-based index options qualify as IRC Section 1256 contracts, automatically receiving hybrid 60% long-term and 40% short-term capital gain or loss taxation regardless of holding duration.',
        },
      },
    ],
  },
  {
    unit: 4,
    title: 'Chapter 4: Packaged Products, Variable Annuities, DPPs/Alternatives, Execution & Investment Analysis',
    summary:
      'Evaluate mutual fund share classes/breakpoints/LOI/ROA, variable annuities/AIR/1035 exchanges/LIFO tax, DPPs/REITs/hedge funds/structured notes, market making/CAT/Reg SHO/T+1/ACATS/Rule 10b-10, and fundamental/technical analysis plus wash-sale/NIIT rules.',
    sections: [
      {
        heading: 'Mutual Fund Share Classes (A/B/C), ROA, 13-Month LOI, Breakpoints, NAV/POP & Expense Ratios',
        keyTerms: ['Class A B C Share Classes', 'Rights of Accumulation ROA', 'Letter of Intent 13 Months', 'Breakpoint Sale Violation', 'Forward Pricing NAV and POP'],
        content:
          'Open-end mutual funds continuously issue and redeem shares via FORWARD PRICING (computed once daily at 4:00 PM ET using the next calculated Net Asset Value = (Total Assets - Liabilities) / Shares Outstanding; redemptions must be paid within 7 calendar days!). Public Offering Price (POP) = NAV / (1 - Sales Charge %); Sales Charge % = (POP - NAV) / POP (FINRA maximum sales charge = 8.5%, and only funds offering breakpoints, ROA, and dividend reinvestment at NAV may charge the full 8.5%; a fund calling itself "No-Load" may charge <= 0.25% in 12b-1 distribution fees!). Share Class Suitability: (1) Class A—front-end load, lowest ongoing 12b-1/expense ratio, eligible for volume Breakpoint Discounts -> BEST for LARGE purchases and LONG-TERM investors! (2) Class B—back-end Contingent Deferred Sales Charge (CDSC) declining over 5–7 years, higher 12b-1 fee, converts to Class A -> largely phased out and unsuitable for large breakpoint-eligible sums; (3) Class C—level load (~1% annual 12b-1 fee + 1% 1-year CDSC), NO breakpoints -> BEST ONLY for SHORT-TERM investors! Breakpoint Discounts: (a) Rights of Accumulation (ROA)—combines current appreciation/value of existing family funds plus new purchases (no time limit, retroactive to market value, applies to immediate family—spouse & minor children, NOT unrelated investment clubs!); (b) Letter of Intent (LOI)—non-binding 13-MONTH pledge to reach a breakpoint (may be BACKDATED up to 90 CALENDAR DAYS to include prior purchases; shares held in escrow; market appreciation does NOT satisfy an LOI—cash purchases only!). FINRA Rule 2342 strictly prohibits Breakpoint Sales (selling just BELOW a breakpoint—e.g., $49,000 when a $50,000 breakpoint drops the load—or splitting a $100,000 investment across four different fund families to keep full commissions!) and Selling Dividends (urging a client to buy right before an ex-dividend date—creating an immediate taxable distribution without economic gain!).',
        examples: [
          'POP & Sales Charge math: a Class A fund has an NAV of $23.75 and a 5% front-end sales charge -> POP = $23.75 / (1 - 0.05) = $25.00! Sales Charge % check = ($25.00 - $23.75) / $25.00 = 5.00%!',
          'LOI backdating math: a client invested $20,000 60 days ago and signs a $50,000 Letter of Intent today -> backdating 60 days (within the 90-day limit!) leaves 11 months remaining to deposit the other $30,000!',
          'Breakpoint violation: recommending $24,000 each into four separate large-cap fund families ($96,000 total) when investing $96,000 in one family qualifies for a 2.5% breakpoint violates FINRA suitability and anti-breakpoint-sale rules.',
        ],
        nonExamples: [
          'Counting unrealized stock-market appreciation toward fulfilling a signed 13-month Letter of Intent (appreciation counts for ROA, NEVER toward an LOI!).',
          'Urging a taxable client to buy a mutual fund the day before its ex-dividend date to "capture a free dividend" (this is illegal Selling Dividends—the NAV drops by the exact dividend while triggering immediate tax!).',
        ],
        misconception:
          'Candidates constantly divide by NAV instead of POP when computing Sales Charge Percentage, or confuse ROA (market appreciation counts, no time limit) with LOI (13 months, 90-day backdate, cash deposits only—appreciation does NOT count!).',
        dataRows: [
          ['POP & Load Caps', 'POP = NAV / (1 - SC%) · SC% = (POP - NAV) / POP · Max Load 8.5% · No-Load 12b-1 <=0.25%', 'Dividing (POP - NAV) by NAV instead of POP to calculate sales charge %'],
          ['Share Classes', 'Class A: front load, low 12b-1, breakpoints (long/large) · Class C: level load (short-term)', 'Selling Class C shares to a $250,000 15-year buy-and-hold retiree'],
          ['ROA vs. LOI', 'ROA: existing value + appreciation · LOI: 13 mo (90d backdate), cash only, non-binding', 'Telling a client that market gains satisfy an outstanding 13-month LOI'],
        ],
        retrieval: [
          'Compute the Public Offering Price (POP) for a Class A mutual fund with a $19.00 NAV and a 5.0% front-end sales charge.',
          'Contrast how existing market appreciation is treated under Rights of Accumulation (ROA) versus a 13-month Letter of Intent (LOI).',
        ],
        transfer:
          'Lock POP = NAV / (1 - SC%), match Class A to large/long-term and Class C to short-term, enforce ROA (appreciation counts) vs. LOI (13 mo, 90d backdate, cash only), and ban Breakpoint Sales and Selling Dividends.',
        check: {
          prompt: 'Up to how many calendar days may a mutual fund investor backdate a 13-month Letter of Intent to include prior purchases toward a breakpoint discount?',
          choices: [
            '90 calendar days',
            '180 calendar business days',
            '30 calendar grace days',
            '365 full calendar days',
          ],
          answerIndex: 0,
          rationale: 'A 13-month mutual fund Letter of Intent (LOI) may be backdated up to 90 calendar days to incorporate earlier purchases toward a volume breakpoint, shortening the remaining window accordingly.',
        },
      },
      {
        heading: 'Variable Annuities & Variable Life (Accumulation/Annuity Units, AIR, M&E, 1035 Exchanges & LIFO Tax)',
        keyTerms: ['Accumulation vs Annuity Units', 'Assumed Interest Rate AIR', 'Mortality and Expense Risk', 'IRC Section 1035 Exchange', 'Nonqualified LIFO Taxation'],
        content:
          'Variable Annuities are BOTH insurance contracts AND securities (regulated by FINRA, SEC, and state insurance departments—requiring a securities license + state insurance license and prospectus delivery!). Premiums invest into a Separate Account (insulated from the insurer’s general creditors, bearing full investor market risk!) rather than the insurer’s General Account. During the Accumulation Phase, premiums purchase a fluctuating number of Accumulation Units at varying values (tax-deferred growth). Upon Annuitization (converting to lifetime income), Accumulation Units convert into a FIXED NUMBER of Annuity Units whose DOLLAR VALUE fluctuates monthly based on comparing Separate Account net return against the contract’s Assumed Interest Rate (AIR): Net Return > AIR -> next month’s payout RISES; Net Return = AIR -> payout stays FLAT; Net Return < AIR -> payout FALLS! Payout options trade off income vs. survivor protection: Straight Life Annuity yields the HIGHEST monthly check yet stops at death ($0 to heirs); Life with Period Certain or Joint & Last Survivor yields a lower check with survivor guarantees. Key Expenses: Mortality & Expense (M&E) Risk charge (guarantees lifetime payments and death benefit + caps admin costs), administrative/subaccount fees, and declining Surrender Charges (typically 6–8 years). Nonqualified Annuity Taxation: funded with AFTER-TAX dollars (cost basis); random withdrawals BEFORE annuitization follow LIFO (Last-In, First-Out—tax-deferred EARNINGS come out FIRST as 100% ORDINARY INCOME, plus a 10% IRS penalty if under age 59.5!), whereas ANNUITIZED payments split via an Exclusion Ratio (tax-free return of basis + taxable ordinary income)! Under IRC Section 1035, investors may swap Life -> Life, Life -> Annuity, or Annuity -> Annuity TAX-FREE (NEVER Annuity -> Life!). Under FINRA Rule 2330, deferred variable annuity recommendations require principal review within 7 business days of signed application (and placing a variable annuity inside an IRA requires a documented extra benefit beyond tax deferral!). Variable Universal Life (VUL) combines flexible premiums and separate-account subaccounts with a tax-free death benefit (IRC §101).',
        examples: [
          'AIR payout direction: a variable annuity with a 5% AIR earns 8% annualized in Month 1 (payout rises), then earns 3% annualized in Month 2 -> Month 2’s payout FALLS below Month 1’s payout (compare against AIR, NOT against prior month’s return!).',
          'Nonqualified LIFO withdrawal math: an investor deposits $100,000 after-tax into a variable annuity that grows to $140,000, then takes a $50,000 lump-sum withdrawal at age 62 -> first $40,000 is taxable ORDINARY INCOME (LIFO earnings first!), and the remaining $10,000 is tax-free return of cost basis!',
          'Section 1035 one-way street: exchanging an old high-fee variable annuity directly into a lower-cost variable annuity qualifies tax-free under §1035 (subject to FINRA Rule 2330 replacement scrutiny!), whereas exchanging an annuity into a life insurance policy is TAXABLE!',
        ],
        nonExamples: [
          'Applying preferential 15% Long-Term Capital Gain tax rates to earnings withdrawn from a nonqualified variable annuity held 12 years (ALL variable annuity earnings are taxed as ORDINARY INCOME!).',
          'Completing a tax-free IRC Section 1035 exchange from an existing Variable Annuity into a Variable Universal Life policy (Annuity -> Life is NOT permitted tax-free under §1035!).',
        ],
        misconception:
          'Examinees regularly compare Month 2’s return to Month 1’s return when predicting Variable Annuity payouts—ALWAYS compare the current period’s net return directly to the fixed Assumed Interest Rate (AIR)!',
        dataRows: [
          ['AIR Payout Rule', 'Fixed # of Annuity Units · Return > AIR (up) · Return = AIR (flat) · Return < AIR (down)', 'Comparing this month’s return to last month’s return instead of AIR'],
          ['LIFO & Rule 2330', 'Nonqual random withdrawal = LIFO (ordinary tax + 10% <59.5) · Rule 2330 review <=7 biz d', 'Taxing long-held variable annuity gains at 15% capital gain rates'],
          ['IRC §1035 Swaps', 'Tax-free: Life->Life, Life->Annuity, Annuity->Annuity · TAXABLE: Annuity->Life', 'Permitting a tax-free §1035 exchange from an annuity into life insurance'],
        ],
        retrieval: [
          'In a nonqualified variable annuity with $100,000 after-tax basis and $140,000 total value, how is a $30,000 pre-annuitization withdrawal at age 61 taxed?',
          'Which three policy exchanges qualify as tax-free under IRC Section 1035, and which direction is strictly prohibited?',
        ],
        transfer:
          'Check Separate Account (investor risk), Fixed Annuity Units vs. AIR, Nonqualified LIFO -> Ordinary Income (+10% <59.5), §1035 (never Annuity->Life), and FINRA Rule 2330 (7 business days principal review).',
        check: {
          prompt: 'Which insurance contract swap is prohibited from receiving tax-free rollover treatment under IRC Section 1035?',
          choices: [
            'Annuity into life insurance',
            'Life insurance into variable annuity',
            'Fixed annuity into variable annuity',
            'Whole life into variable life policy',
          ],
          answerIndex: 0,
          rationale: 'IRC Section 1035 permits tax-free exchanges of Life-to-Life, Life-to-Annuity, and Annuity-to-Annuity, yet strictly prohibits tax-free exchanges from an Annuity into a Life Insurance policy.',
        },
      },
      {
        heading: 'Direct Participation Programs (Limited Partnerships, Oil & Gas IDC/Depletion, Basis), REITs, Hedge Funds & Notes',
        keyTerms: ['General vs Limited Partner', 'Oil and Gas IDC and Depletion', 'DPP Tax Basis and Recourse Debt', 'Passive Loss Rules', 'REITs Hedge Funds and Structured Notes'],
        content:
          'Direct Participation Programs (DPPs) are typically structured as Limited Partnerships (LPs) passing income, deductions, and credits directly through to investors on Schedule K-1—offering tax advantages alongside SEVERE ILLIQUIDITY (no active secondary market, unsuitable for liquidity-sensitive clients!). Structure: the General Partner (GP) manages operations and bears UNLIMITED personal liability (and fiduciary duty); Limited Partners (LPs) contribute capital, have NO management role (intervening forfeits limited liability!), and enjoy liability capped at their investment plus recourse debt share. Primary DPP Sectors: (1) Real Estate LPs—Raw Land (capital appreciation, zero depreciation), New Construction (depreciation + development risk), Existing Properties (immediate income + depreciation), and Government-Assisted Housing (Low-Income Housing Tax Credits—dollar-for-dollar tax reduction!); (2) Oil & Gas LPs—Exploratory/Wildcatting (highest risk + highest immediate Intangible Drilling Costs [IDC] write-off), Developmental (drilling near proven reserves), and Income Programs (proven wells generating cash flow + Depletion Allowances—note percentage depletion applies to small independent producers!); (3) Equipment Leasing LPs—high depreciation/operating write-offs + residual value risk. DPP Tax Basis & Loss Limits: LP Basis = Cash Contributed + Recourse Debt Assumed + (ONLY for Real Estate LPs!) Qualified Nonrecourse Real Estate Debt! Nonrecourse debt in Oil & Gas or Equipment Leasing adds ZERO at-risk basis! Under IRC §469, DPP Passive Losses offset ONLY Passive Income (NEVER wages or stock dividends/capital gains!), suspending until passive income arrives or the LP interest is sold completely! Alternative Products: (a) REITs (Real Estate Investment Trusts)—liquid exchange-traded (or illiquid non-traded) entities holding >= 75% real estate assets and distributing >= 90% of taxable income (dividends are generally ordinary/non-qualified; pass through income ONLY, NEVER losses!); (b) Hedge Funds—unregistered private pools (Reg D 506(b)/506(c) for Accredited/Qualified Purchasers) using leverage, shorting, and derivatives with "2 and 20" fees and lock-up periods; (c) Structured Notes / Principal-Protected Notes—unsecured debt obligations of an issuing bank linked to an index/basket carrying ISSUER CREDIT RISK (if the issuing bank defaults, even "principal-protected" notes lose money!).',
        examples: [
          'DPP basis distinction: a limited partner puts $50,000 cash into an Oil & Gas LP alongside $40,000 of nonrecourse debt -> At-Risk Basis = $50,000 ONLY (nonrecourse debt counts ONLY for Qualified Real Estate LPs!).',
          'Real Estate LP vs. REIT: a Real Estate LP passes through depreciation LOSSES (passive) but is illiquid; an equity REIT trades liquidly on an exchange and distributes >= 90% of taxable income yet NEVER passes through losses!',
          'Structured note risk: an investor buys a 5-year Principal-Protected Note linked to the S&P 500 issued by Bank X; if Bank X files bankruptcy in Year 3, the investor stands in line as an unsecured general creditor!',
        ],
        nonExamples: [
          'Using a $25,000 Real Estate Limited Partnership passive loss to directly offset $25,000 of W-2 salary or stock dividends (DPP passive losses offset ONLY passive income!).',
          'Recommending an illiquid Oil & Gas Wildcatting LP to a 72-year-old retiree needing near-term liquid income.',
        ],
        misconception:
          'Examinees often think REITs pass through tax losses like Limited Partnerships or that "Principal-Protected" Structured Notes are FDIC-insured; REITs pass through ONLY income (>=90% payout), and Structured Notes carry full unsecured bank-issuer credit risk!',
        dataRows: [
          ['DPP Basis & Losses', 'Basis = Cash + Recourse (+ Qual Nonrecourse ONLY for Real Estate) · Passive losses -> Passive inc only', 'Adding nonrecourse oil-and-gas debt into a limited partner’s at-risk basis'],
          ['Oil & Gas / Real Estate', 'Wildcatting = max IDC write-off · Income = depletion · Gov Housing = tax credits', 'Claiming raw-land real estate partnerships generate depreciation deductions'],
          ['REITs & Structured Notes', 'REIT: >=75% RE assets, >=90% inc dist, NO loss passthrough · Notes: unsecured issuer credit risk', 'Treating a principal-protected structured note as FDIC-insured'],
        ],
        retrieval: [
          'In which single DPP sector does qualified nonrecourse financing increase a limited partner’s tax and at-risk basis?',
          'State two major structural differences between a publicly traded Equity REIT and a Real Estate Limited Partnership (DPP).',
        ],
        transfer:
          'Flag DPP illiquidity and passive-only loss limits, restrict nonrecourse basis strictly to Real Estate LPs, match Oil & Gas IDC vs. Depletion, check REIT 75%/90% (no loss passthrough), and verify bank credit risk on Structured Notes.',
        check: {
          prompt: 'To maintain favorable pass-through tax status under Subchapter M, what minimum percentage of taxable income must a Real Estate Investment Trust (REIT) distribute annually to shareholders?',
          choices: [
            'At least 90%',
            '75% of gross rental revenue',
            '50% of net operating cash flow',
            '100% of total asset appreciation',
          ],
          answerIndex: 0,
          rationale: 'Under IRC Subchapter M, a REIT must invest at least 75% of total assets in real estate and distribute at least 90% of its net taxable income annually to shareholders.',
        },
      },
      {
        heading: 'Order Execution, Market Making, CAT, Reg SHO Short Sales, Circuit Breakers, Rule 10b-10, T+1 & ACATS',
        keyTerms: ['Market Limit Stop Orders', 'Reg SHO Locate and Close-Out', 'Market-Wide Circuit Breakers', 'SEC Rule 10b-10 Confirmations', 'T+1 Settlement and ACATS'],
        content:
          'Mastering order execution and market regulation is essential for Series 7 Function 3! Order Mechanics: Market orders guarantee execution, not price; Limit orders guarantee price or better (Buy Limit BELOW market; Sell Limit ABOVE market—mnemonic "BLiSS" = Buy Limit / Sell Stop below; "SLoBS" = Sell Limit / Buy Stop above!); Stop orders trigger into Market orders once traded at/through the stop price (protecting gains or capping losses—Buy Stop ABOVE market protects short stock; Sell Stop BELOW market protects long stock!); Stop-Limit orders trigger into Limit orders (avoiding bad fills yet risking NO execution!). Note: open Buy Limits and Sell Stops below market are automatically reduced on the Ex-Dividend Date for cash dividends (unless marked DNR—Do Not Reduce!). Market Structure & Surveillance: Market Makers post firm two-sided quotes (Bid = price dealer BUYS from customer; Ask/Offer = price dealer SELLS to customer; Spread = Ask - Bid) under FINRA Best Execution (Rule 5310); Consolidated Audit Trail (CAT) tracks every equity and listed option order lifecycle across all U.S. exchanges and broker-dealers; SEC Regulation SHO governs short sales—requiring affirmative LOCATE of borrowable shares prior to shorting (curbing naked shorting), mandatory close-out of fails-to-deliver (T+4 / 13 consecutive settlement days for threshold securities!), and the Alternative Uptick Rule (Rule 201—triggered when a stock falls >= 10% from prior close, restricting short sales to above the National Best Bid for the rest of that day and the NEXT trading day!). Market-Wide Circuit Breakers halt trading when the S&P 500 drops from prior close: Level 1 (-7%) = 15-min halt (before 3:25 PM ET); Level 2 (-13%) = 15-min halt (before 3:25 PM ET); Level 3 (-20%) = trading halted for the REMAINDER OF THE DAY! Post-Trade Rules: SEC Rule 10b-10 requires sending written Trade Confirmations at or before settlement disclosing capacity (Agent = Commission vs. Principal = Markup/Markdown), execution price, yield (lower of YTM/YTC for callable bonds), and credit-rating/call notices; Regular-Way Settlement for equities, corporate bonds, municipal bonds, and options is T+1 (Reg T payment due T+3 — two business days after T+1 settlement!); ACATS (Automated Customer Account Transfer Service) requires the carrying firm to VALIDATE transfer instructions within 1 business day and COMPLETE the transfer within 3 business days!',
        examples: [
          'SLoBS / BLiSS order placement: Stock XYZ trades at $50. A client owning XYZ places a Sell Stop at $46 (BELOW market—BLiSS!) to cap loss, while a client short XYZ places a Buy Stop at $54 (ABOVE market—SLoBS!) to cap short-squeeze risk!',
          'Reg SHO Rule 201 trigger: Stock ABC closes at $40.00 and drops to $35.80 intraday (-10.5% >= 10%) -> the Alternative Uptick Rule activates immediately for the rest of today AND the entire NEXT trading day!',
          'ACATS timeline: when a client signs a Transfer Initiation Form (TIF) at the receiving firm, the delivering firm must validate within 1 business day and deliver positions within 3 business days (total 4 business days!).',
        ],
        nonExamples: [
          'Placing a Buy Limit order ABOVE the current market price to stop out a short position (a Buy Limit above market executes immediately at market; use a BUY STOP above market!).',
          'Charging BOTH a markup AND a commission on the exact same securities transaction (a broker-dealer acts as either Principal [markup/markdown] OR Agent [commission], never both on one trade!).',
        ],
        misconception:
          'Candidates frequently mix up T+1 settlement (securities delivery) with Reg T payment deadline (T+3, two business days past settlement) or forget that Level 1 (-7%) and Level 2 (-13%) circuit breakers do NOT halt trading at or after 3:25 PM ET!',
        dataRows: [
          ['SLoBS / BLiSS Orders', 'Above Market: Sell Limit / Buy Stop · Below Market: Buy Limit / Sell Stop (reduced ex-div)', 'Using a Buy Limit instead of a Buy Stop above market to hedge a short'],
          ['Reg SHO & Circuit Breakers', 'Reg SHO: Locate + Rule 201 (-10% = rest of day + next day) · Breakers: -7%/-13% (15m) / -20% (day)', 'Halting the market for 15 minutes on a -7% drop at 3:40 PM ET'],
          ['10b-10, T+1 & ACATS', '10b-10: Agent (comm) vs Principal (markup) · T+1 settle (Reg T T+3) · ACATS: 1d val / 3d transfer', 'Allowing a firm to charge both a commission and a markup on one trade'],
        ],
        retrieval: [
          'What exact S&P 500 percentage declines trigger Level 1, Level 2, and Level 3 market-wide circuit breakers, and how long does each halt last?',
          'Under ACATS rules, how many business days does the delivering firm have to validate and then complete a standard customer account transfer?',
        ],
        transfer:
          'Place orders with SLoBS/BLiSS, enforce Reg SHO Locate + 10% Rule 201, check Circuit Breakers (-7%/-13%/-20%), verify Rule 10b-10 capacity, lock T+1 settlement / T+3 Reg T, and count ACATS 1 + 3 business days.',
        check: {
          prompt: 'Under FINRA ACATS rules, how many business days after validation does a delivering broker-dealer have to complete the transfer of standard transferable customer account assets?',
          choices: [
            '3 business days',
            '10 business clearing days',
            '7 calendar compliance days',
            '1 single validation business day',
          ],
          answerIndex: 0,
          rationale: 'FINRA Rule 11870 (ACATS) requires the carrying firm to validate transfer instructions within 1 business day and complete the transfer of assets within 3 business days after validation.',
        },
      },
      {
        heading: 'Fundamental & Technical Analysis (Working Capital, Current/Quick, D/E, EPS, P/E, Chart Patterns) & Tax',
        keyTerms: ['Working Capital and Current Ratio', 'Quick Acid-Test Ratio', 'Debt-to-Equity and P/E Ratio', 'Head and Shoulders Support Resistance', 'Cost Basis FIFO Specific ID Wash Sale'],
        content:
          'Fundamental Analysis evaluates corporate financial statements: the Balance Sheet (snapshot: Assets = Liabilities + Shareholders’ Equity) and Income Statement (period flow: Revenue -> Gross Profit -> EBIT -> Net Income). Core Liquidity & Leverage Ratios: (1) Working Capital = Current Assets - Current Liabilities; (2) Current Ratio = Current Assets / Current Liabilities; (3) Quick (Acid-Test) Ratio = (Current Assets - Inventory) / Current Liabilities (strips out least-liquid inventory!); (4) Debt-to-Equity (Leverage) Ratio = Long-Term Debt / Shareholders’ Equity (or Total Capitalization = LTD + Equity). Profitability & Valuation: (5) Earnings Per Share (EPS) = (Net Income - Preferred Dividends) / Common Shares Outstanding; (6) Price-to-Earnings (P/E) Ratio = Market Price / EPS (high P/E signals Growth stock; low P/E signals Value stock!); (7) Dividend Payout Ratio = Annual Dividend / EPS. Remember key corporate actions: declaring a cash dividend increases Current Liabilities and lowers Working Capital/Equity; issuing bonds increases Assets and Long-Term Debt equally (working capital rises!). Technical Analysis studies price and volume charts: Support = price floor where buyers step in; Resistance = price ceiling where sellers emerge; Breakout ABOVE resistance = Bullish; Breakdown BELOW support = Bearish; Head-and-Shoulders Top = bearish reversal ending an uptrend (Inverted Head-and-Shoulders = bullish reversal ending a downtrend!); High Short Interest = BULLISH technical indicator (short sellers represent future mandatory buying demand!). Investment Taxation: Cost Basis methods for stock sales default to FIFO (First-In, First-Out—often highest taxable gain in rising markets!) unless the investor explicitly elects Specific Identification BEFORE settlement to minimize taxes! Wash Sale Rule (IRC §1091): selling a security at a loss and buying a substantially identical security (including a CALL option or purchasing inside an IRA!) within 30 days BEFORE or 30 days AFTER (61-day window) disallows the loss and adds it to the replacement shares’ basis! Net Investment Income Tax (NIIT) adds 3.8% on the lesser of Net Investment Income or MAGI above $200,000 Single / $250,000 MFJ.',
        examples: [
          'Liquidity ratios math: a manufacturer reports $600,000 Current Assets (including $150,000 Inventory) and $250,000 Current Liabilities -> Working Capital = $350,000; Current Ratio = $600k / $250k = 2.40x; Quick Ratio = ($600k - $150k) / $250k = 1.80x!',
          'EPS & P/E math: Net Income = $10,000,000, Preferred Dividends = $2,000,000, Common Shares = 4,000,000 -> EPS = $8M / 4M = $2.00; at a $36 stock price, P/E Ratio = $36 / $2.00 = 18.0x!',
          'Specific ID vs. FIFO: selling 100 of 300 shares acquired at $20, $35, and $50 when trading at $55—electing Specific Identification of the $50 lot generates only $500 taxable gain vs. $3,500 under default FIFO!',
        ],
        nonExamples: [
          'Including Inventory in the numerator of the Quick (Acid-Test) Ratio (Inventory is excluded from Quick Assets because it cannot be converted rapidly to cash without discounting!).',
          'Interpreting high Short Interest as a bearish technical signal (technicians view elevated Short Interest as BULLISH because every short share must eventually be bought back!).',
        ],
        misconception:
          'Test-takers regularly forget to subtract Preferred Dividends from Net Income before computing Common EPS, or treat high Short Interest as bearish instead of bullish technical buying pressure!',
        dataRows: [
          ['Liquidity & Valuation', 'Current = CA / CL · Quick = (CA - Inv) / CL · EPS = (NI - Pref Div) / Sh · P/E = Price / EPS', 'Keeping Inventory inside the Quick (Acid-Test) Ratio numerator'],
          ['Technical Signals', 'Head & Shoulders Top = bearish reversal · Inverted H&S & High Short Interest = BULLISH', 'Interpreting surging Short Interest as a bearish technical indicator'],
          ['Basis, Wash Sale & NIIT', 'Default FIFO vs. Specific ID · Wash Sale = ±30d (incl. call/IRA) · NIIT = 3.8% >$200k/$250k', 'Buying a call option 15 days after a loss sale expecting no wash sale'],
        ],
        retrieval: [
          'If a company has $480,000 Current Assets, $120,000 Inventory, and $240,000 Current Liabilities, what are its exact Current Ratio and Quick Ratio?',
          'Why do technical analysts consider an unusually high Short Interest ratio to be a bullish market indicator?',
        ],
        transfer:
          'Strip Inventory for Quick Ratio, subtract Preferred Dividends for EPS, read Head-and-Shoulders Top as bearish / High Short Interest as bullish, elect Specific ID over FIFO, and check ±30d wash sales + 3.8% NIIT.',
        check: {
          prompt: 'Which current asset is explicitly excluded from the numerator when calculating a company’s Quick (Acid-Test) Ratio?',
          choices: [
            'Inventory',
            'Marketable short-term securities',
            'Unrestricted cash equivalents',
            'Collectible accounts receivable',
          ],
          answerIndex: 0,
          rationale: 'The Quick (Acid-Test) Ratio measures immediate liquidity using (Current Assets - Inventory) / Current Liabilities, excluding inventory because it is the slowest current asset to convert into cash.',
        },
      },
    ],
  },
];

function buildSeries7Diagrams() {
  return [
    {
      id: 's7-diag-01-suitability-accounts-comms',
      title: 'Reg BI 4 Obligations, Account Authority (Rule 3260/POA), Communications (2210/2220) & MPT',
      chapterId: 's7-ch-01',
      unitId: 's7-d1-suitability-accounts',
      caption: 'Visual decision guide linking SEC Reg BI obligations and FINRA Rule 2111 institutional thresholds with discretionary/POA rules, Rule 2210/2220 communications, CAPM Alpha/Sharpe, and retirement suitability.',
      altText: 'Diagram outlining Reg BI Disclosure, Care, Conflict, and Compliance obligations, FINRA 3260 three-A discretion, Durable POA death termination, Rule 2210 25-retail correspondence limit, Sharpe and CAPM Alpha formulas, and 457b/72t retirement rules.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Series 7 Suitability, Accounts and Communications"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Reg BI Suitability, Accounts, Communications &amp; MPT (Domain 1)</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">Reg BI &amp; Account Governance</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">Reg BI: Disclosure · Care · Conflict · Compliance</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Instit Exemption: &gt;=$50M + Independent Judgment</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Rule 3260: Action/Asset/Amount = Written POA</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Time/Price = 1 Day Verbal · All POAs End at Death</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Senior Hold (Rule 2165): 15 + 10 + 30 Biz Days</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">Rule 2210: &lt;=25 Retail/30d = Corr · &gt;25 = Pre-Use Prin</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Comms, MPT Metrics &amp; Retirement</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Options Ads (2220): ROP + 10 Cal Days Pre-Use</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">CAPM: Rf + Beta(Rm - Rf) · Alpha = Act - CAPM</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">Sharpe Ratio = (Rp - Rf) / Standard Deviation</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">403(b): Funds/Annuities · 457(b): No 10% Penalty</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">72(t) SEPP: Later of 5 Yrs or Age 59.5</text><text x="533" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Indirect 401(k) Rollover: 20% Mandatory WH (60d)</text></svg>',
    },
    {
      id: 's7-diag-02-debt-muni-margin-engine',
      title: 'Municipal & Corporate Debt Valuation, Bond Taxation Matrix & Long/Short Margin Engine',
      chapterId: 's7-ch-02',
      unitId: 's7-d2-debt-municipal-margin',
      caption: 'Side-by-side framework pairing municipal GO/Revenue DSCR, MSRB G-37, convertible parity, accrued interest, and bond taxation with Long/Short Reg T, SMA, retention, and maintenance call formulas.',
      altText: 'Diagram displaying municipal syndicate priority P-G-D-M, convertible ratio and parity, 30/360 vs Actual accrued interest, TEY and OID/premium tax rules, long maintenance call Debit over 0.75, short maintenance call Credit over 1.30, and 25,000 dollar PDT equity.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Series 7 Debt, Munis and Margin"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Municipal/Corporate Debt, Bond Tax &amp; Margin Engine (Domain 2)</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fefce8" stroke="#a16207" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">Munis, Convertibles, MBS &amp; Bond Tax</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Syndicate: Presale -&gt; Group Net -&gt; Desig -&gt; Member</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">G-37: &lt;=$250 IF Vote Else 2-Yr Negotiated Ban</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Conv Ratio = $1,000 / Conv Price · 30/360 Corp/Muni</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">GNMA = Full Faith (Taxable) · CMO PAC = Most Stable</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#854d0e">TEY = Muni / (1 - Tax Rate) · Muni Prem = Mand Amort</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">Muni OID = Tax-Free · Secondary Mkt Disc = Ord Inc</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">Advanced Long &amp; Short Margin Math</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Long: LMV - DR = EQ · Reg T = 50% · BP = 2 × SMA</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#c2410c">Long Maint Call (25%): LMV = Debit / 0.75</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Short: CR - SMV = EQ · Min Deposit ALWAYS $2,000</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#c2410c">Short Maint Call (30%): SMV = Credit / 1.30</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">SMA Never Falls w/ Market · Restricted = 50% Ret</text><text x="533" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">PDT: 4 Day Trades / 5 Biz Days -&gt; $25,000 Min Equity</text></svg>',
    },
    {
      id: 's7-diag-03-options-payoff-matrix',
      title: 'Options Master Matrix: Hedging, Vertical Spreads (CAL/PSH), Straddles (SILO) & §1256 Rules',
      chapterId: 's7-ch-03',
      unitId: 's7-d3-options-strategies',
      caption: 'Unified options strategy reference combining Greeks, covered/protective hedges, all four vertical spreads (CAL/PSH), straddles/strangles (SILO), same-side limits, and Section 1256 index rules.',
      altText: 'Diagram detailing Covered Call and Protective Put breakevens, CAL and PSH vertical spread breakeven formulas, SILO straddle profit zones, Option Greeks, same-side position limits, and 60/40 Section 1256 index option tax.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Series 7 Options Strategy Matrix"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Options Strategies, Spreads, Straddles &amp; Non-Equity Rules (Domain 3)</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#4c1d95">Hedging &amp; Vertical Spreads</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Covered Call (Income): BE = Stock - Call Prem</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Protective Put (Floor): BE = Stock + Put Prem</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Short Stock + Long Call: BE = Short - Call Prem</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#6d28d9">Call Spreads (CAL): BE = Low Strike + Net Prem</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#6d28d9">Put Spreads (PSH): BE = High Strike - Net Prem</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">All Verticals: Max Gain + Max Loss = Width × 100</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfeff" stroke="#0e7490" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#155e75">Straddles, Greeks &amp; Non-Equity</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#0e7490">Straddle BE = Strike ± (Call + Put) · SILO Rule</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Greeks: Delta ($1) · Theta (Time) · Vega (Vol)</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">ODD &lt;= Approval · Signed Agreement &lt;= 15 Cal Days</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">SPX/VIX: Cash T+1 · European · §1256 60/40 Tax</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">FX (EPIC): Exporters Puts · Importers Calls</text><text x="533" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#155e75">Limits: Bull (LC+SP) vs Bear (LP+SC) Same-Side</text></svg>',
    },
    {
      id: 's7-diag-04-packaged-execution-analysis',
      title: 'Packaged Products, Order Execution (SLoBS/BLiSS, Reg SHO, ACATS) & Fundamental/Tax Playbook',
      chapterId: 's7-ch-04',
      unitId: 's7-d4-packaged-trading-tax',
      caption: 'End-to-end Domain 4 blueprint uniting mutual funds, variable annuities, DPPs/REITs, market execution/settlement rules, and financial ratio plus wash-sale/NIIT tax mechanics.',
      altText: 'Diagram covering mutual fund POP and LOI, variable annuity AIR and Section 1035 rules, DPP basis and REIT 90 percent payout, SLoBS/BLiSS order placement, circuit breakers, ACATS 1+3 days, Quick Ratio, EPS, and wash sale rules.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Series 7 Packaged Products, Trading and Analysis"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Packaged Products, Execution &amp; Financial Analysis (Domain 4)</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">Funds, Variable Annuities &amp; DPPs</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">POP = NAV / (1 - SC%) · Max Load 8.5% · LOI 13m/90d</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">VA Payout: Return vs AIR · Nonqual = LIFO Ord Inc</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">§1035 Tax-Free: Never Annuity -&gt; Life Insurance</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">DPP Basis: Cash + Recourse (+ RE Qual Nonrecourse)</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">REIT: &gt;=75% RE Assets · &gt;=90% Inc Dist · No Losses</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">Structured Notes: Unsecured Bank Issuer Credit Risk</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#f0fdf4" stroke="#15803d" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#14532d">Execution, Ratios &amp; Investment Tax</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">SLoBS (Above: SL/BS) · BLiSS (Below: BL/SS)</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Reg SHO: Locate + Rule 201 (-10%) · T+1 / Reg T T+3</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Breakers: -7%/-13% (15m) / -20% · ACATS: 1d + 3d</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#15803d">Quick = (CA - Inv)/CL · EPS = (NI - Pref)/Sh</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">High Short Interest = Bullish · H&amp;S Top = Bearish</text><text x="533" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#14532d">FIFO vs Specific ID · Wash Sale ±30d · NIIT 3.8%</text></svg>',
    },
  ];
}

module.exports = {
  SERIES_7_CHAPTER_SPECS,
  buildSeries7Diagrams,
};
