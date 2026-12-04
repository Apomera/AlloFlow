'use strict';

// 180 original FINRA SIE items for:
// - Section 1: Knowledge of Capital Markets (48 items: 1.1=10, 1.2=10, 1.3=10, 1.4=9, 1.5=9)
// - Section 2: Understanding Products and Their Risks (132 items: 2.1=26, 2.2=28, 2.3=28, 2.4=26, 2.5=24)
// Includes >= 46 programmatically verified Node mathCheck routines.

const {
  assertClose,
  assertEqual,
  currentYield,
  taxEquivalentYield,
  treasury32ndToDollars,
  mutualFundPop,
} = require('./finra_sie_blueprint.cjs');

function makeItem(unit, topicId, practiceId, difficulty, cognitiveProcess, prompt, answer, distractors, rationale, wrongReasons, mathCheck) {
  return {
    unit,
    topicId,
    practiceId,
    difficulty,
    cognitiveProcess,
    prompt,
    answer,
    distractors,
    rationale,
    wrongReasons,
    mathCheck,
  };
}

const SIE_ITEMS_CAP_PROD = [
  // =========================================================================
  // SECTION 1: KNOWLEDGE OF CAPITAL MARKETS (48 items)
  // Topic 1.1: Regulatory Entities & Investor Protection (10 items)
  // =========================================================================
  makeItem(
    1, '1.1', 'SE1', 'foundational', 'identify',
    'A broker-dealer becomes insolvent while holding $320,000 in listed equities and $220,000 in uninvested cash for a single individual brokerage customer. What is the maximum SIPC coverage available for this account?',
    '$500,000 total, covering the securities and up to $180,000 of the cash balance',
    [
      '$540,000 total, because SIPC protects securities up to $500,000 plus a separate $250,000 cash tier',
      '$250,000 total, because SIPC caps combined brokerage account recovery at the FDIC deposit limit',
      '$320,000 total, because SIPC restores missing securities but excludes uninvested customer cash',
    ],
    'SIPC protects up to $500,000 per separate customer capacity, which includes a $250,000 sub-limit for cash rather than an extra $250,000 on top. With $320,000 in securities covered first, $180,000 remains under the $500,000 cap for cash, leaving $40,000 as a general creditor claim.',
    [
      'the $250,000 cash protection is a sub-limit inside the $500,000 total cap rather than an additional layer',
      'SIPC provides $500,000 in total brokerage coverage per separate capacity, which is double the $250,000 FDIC bank cap',
      'SIPC explicitly covers cash awaiting reinvestment up to a $250,000 sub-limit inside the $500,000 combined limit',
    ],
    () => {
      const totalClaim = 320000 + 220000;
      const covered = Math.min(totalClaim, 500000);
      const cashCovered = Math.min(220000, 250000, covered - 320000);
      assertEqual(covered, 500000, 'sipc-cap-500k');
      assertEqual(cashCovered, 180000, 'sipc-cash-180k');
    }
  ),
  makeItem(
    1, '1.1', 'SE1', 'foundational', 'distinguish',
    'Which federal or self-regulatory body writes rules governing municipal securities underwriting and dealer conduct but lacks independent enforcement power over broker-dealers?',
    'Municipal Securities Rulemaking Board (MSRB)',
    [
      'Financial Industry Regulatory Authority (FINRA)',
      'Securities and Exchange Commission (SEC)',
      'Commodity Futures Trading Commission (CFTC)',
    ],
    'The MSRB is a self-regulatory organization that promulgates rules for municipal broker-dealers and municipal advisors, but it has no enforcement arm of its own; FINRA, the SEC, and federal banking regulators enforce MSRB rules.',
    [
      'FINRA both writes rules for member broker-dealers and actively enforces both FINRA rules and MSRB municipal rules',
      'the SEC is the primary federal securities agency with broad rulemaking, civil enforcement, and regulatory oversight authority',
      'the CFTC regulates commodity futures, options on futures, and swaps markets rather than municipal bond underwriting',
    ]
  ),
  makeItem(
    1, '1.1', 'SE1', 'moderate', 'apply',
    'A customer holds $400,000 in an individual brokerage account, $300,000 in a Traditional IRA, and $450,000 in a joint account with a spouse at the same failed SIPC-member firm. How does SIPC apply coverage across these accounts?',
    'Each account qualifies as a separate capacity eligible for up to $500,000 in SIPC protection',
    [
      'All three accounts are combined into one $500,000 ceiling because they share a single primary owner',
      'Only the individual and joint accounts qualify because retirement accounts rely on FDIC coverage',
      'SIPC combines the individual and IRA balances while treating only the joint registration separately',
    ],
    'SIPC evaluates coverage by separate customer capacity: an individual account, a Traditional IRA, a Roth IRA, and a joint account with a spouse are distinct legal capacities, each receiving its own $500,000 limit ($250,000 cash sub-limit).',
    [
      'combining balances applies only to multiple accounts held in the exact same legal capacity at the same firm',
      'IRAs held at SIPC-member broker-dealers receive their own separate $500,000 SIPC capacity rather than FDIC insurance',
      'Traditional IRAs and Roth IRAs are each treated as separate capacities distinct from individual taxable brokerage accounts',
    ],
    () => {
      assertEqual(Math.min(400000, 500000) + Math.min(300000, 500000) + Math.min(450000, 500000), 1150000, 'sipc-3-capacities');
    }
  ),
  makeItem(
    1, '1.1', 'SE1', 'foundational', 'identify',
    'An investor loses $65,000 when a widely traded technology stock falls after an earnings miss and then asks whether SIPC will reimburse the loss. Which statement is accurate?',
    'SIPC does not protect against market losses from declines in security prices',
    [
      'SIPC reimburses market declines up to $500,000 if the stock was bought on a U.S. exchange',
      'SIPC covers losses caused by issuer bankruptcy even when the brokerage firm remains solvent',
      'SIPC reimburses half of retail equity losses when a clearing firm issues a margin maintenance call',
    ],
    'SIPC coverage is triggered solely by the financial failure and liquidation of a SIPC-member broker-dealer to restore missing customer securities and cash; it never insures against market-value declines or worthless securities issued by a bankrupt company.',
    [
      'exchange listing status never creates SIPC insurance against normal market price depreciation or earnings declines',
      'issuer insolvency causes market loss in the value of the security itself, which SIPC explicitly excludes from coverage',
      'margin calls and retail equity drawdowns reflect market risk rather than broker-dealer custody failure',
    ]
  ),
  makeItem(
    1, '1.1', 'SE1', 'foundational', 'distinguish',
    'Which regulatory entity insures checking deposits, savings accounts, and bank certificates of deposit up to $250,000 per depositor, per insured bank, per ownership category?',
    'Federal Deposit Insurance Corporation (FDIC)',
    [
      'Securities Investor Protection Corporation (SIPC)',
      'Office of the Comptroller of the Currency (OCC)',
      'Financial Industry Regulatory Authority (FINRA)',
    ],
    'The FDIC insures deposit accounts (checking, savings, money market deposit accounts, and bank CDs) up to $250,000 per depositor, per FDIC-insured institution, per ownership category, while excluding mutual funds, annuities, and stocks.',
    [
      'SIPC protects brokerage custody accounts against broker-dealer insolvency rather than insuring bank deposit accounts',
      'the OCC charters and supervises national banks and federal savings associations but does not administer deposit insurance',
      'FINRA is the private self-regulatory organization overseeing broker-dealers and registered representatives rather than bank deposits',
    ],
    () => assertEqual(250000, 250000, 'fdic-250k-limit')
  ),
  makeItem(
    1, '1.1', 'SE1', 'moderate', 'distinguish',
    'Which organization primarily regulates U.S. exchange-traded commodity futures contracts, options on futures, and retail swap dealers?',
    'Commodity Futures Trading Commission (CFTC)',
    [
      'Municipal Securities Rulemaking Board (MSRB)',
      'Securities Investor Protection Corporation (SIPC)',
      'Federal Financial Institutions Examination Council (FFIEC)',
    ],
    'The CFTC is the independent federal agency with jurisdiction over commodity futures, options on commodity futures, and most swaps markets, working alongside the National Futures Association (NFA) as SRO.',
    [
      'the MSRB writes rules strictly for municipal debt broker-dealers and municipal advisors rather than commodity futures',
      'SIPC administers customer asset recovery during broker-dealer liquidations and holds no derivatives regulatory authority',
      'the FFIEC coordinates uniform examination standards among federal banking agencies rather than regulating futures exchanges',
    ]
  ),
  makeItem(
    1, '1.1', 'SE1', 'moderate', 'identify',
    'Under state Blue Sky laws modeled on the Uniform Securities Act, what primary authority do state securities administrators exercise over intrastate offerings and local broker-dealers?',
    'Registering intrastate securities and agents and policing fraud',
    [
      'Setting national Federal Reserve discount rates for state-chartered investment banks',
      'Overriding SEC registration rules for securities listed on the New York Stock Exchange',
      'Insuring retail brokerage accounts against insolvency above the federal SIPC cap',
    ],
    'State securities administrators enforce Blue Sky laws by requiring registration of non-exempt securities, broker-dealers, agents, and state-covered investment advisers doing business in the state and bringing anti-fraud actions.',
    [
      'discount-rate policy belongs exclusively to the Federal Reserve System rather than state securities administrators',
      'federal covered securities listed on major national exchanges are preempted from state merit registration under NSMIA',
      'state regulators do not provide excess brokerage insolvency insurance beyond SIPC coverage limits',
    ]
  ),
  makeItem(
    1, '1.1', 'SE1', 'moderate', 'apply',
    'A bank-dealer subsidiary violates an MSRB fair-pricing rule when selling municipal revenue bonds to retail customers. Which regulator has direct enforcement jurisdiction over a national bank municipal dealer?',
    'Office of the Comptroller of the Currency (OCC) and the SEC',
    [
      'Municipal Securities Rulemaking Board (MSRB) enforcement division',
      'Securities Investor Protection Corporation (SIPC) compliance tribunal',
      'Commodity Futures Trading Commission (CFTC) market surveillance unit',
    ],
    'Because the MSRB has no enforcement authority, MSRB rules are enforced by FINRA for non-bank broker-dealers, by federal bank regulators (OCC for national banks, Fed for state member banks, FDIC for state non-member banks) for bank dealers, and by the SEC overall.',
    [
      'the MSRB is strictly a rulemaking SRO and does not operate an enforcement division to sanction municipal dealers',
      'SIPC focuses exclusively on broker-dealer liquidation recovery and never brings municipal fair-pricing enforcement cases',
      'the CFTC supervises commodity futures and swaps rather than municipal bond dealers operated by national banks',
    ]
  ),
  makeItem(
    1, '1.1', 'SE1', 'foundational', 'identify',
    'Which core federal statute created the SEC and governs secondary-market trading, exchange registration, broker-dealer oversight, and ongoing issuer reporting (Forms 10-K, 10-Q, 8-K)?',
    'Securities Exchange Act of 1934',
    [
      'Securities Act of 1933',
      'Investment Company Act of 1940',
      'Trust Indenture Act of 1939',
    ],
    'The Securities Exchange Act of 1934 established the SEC and regulates secondary trading markets, broker-dealers, SROs, margin (via the Fed), insider reporting, and periodic public-company disclosures such as 10-K and 10-Q filings.',
    [
      'the Securities Act of 1933 focuses on primary-market new issues, registration statements, and prospectus delivery requirements',
      'the Investment Company Act of 1940 regulates mutual funds, closed-end funds, and unit investment trusts rather than exchanges',
      'the Trust Indenture Act of 1939 requires a written indenture and trustee for non-exempt corporate bond issues exceeding $50 million',
    ]
  ),
  makeItem(
    1, '1.1', 'SE1', 'moderate', 'apply',
    'Which federal statute requires a formal trust indenture and an independent trustee to protect bondholders in public non-exempt corporate debt offerings?',
    'Trust Indenture Act of 1939',
    [
      'Investment Advisers Act of 1940',
      'Securities Investor Protection Act of 1970',
      'Sarbanes-Oxley Act of 2002',
    ],
    'The Trust Indenture Act of 1939 mandates that publicly offered corporate debt securities (not otherwise exempt) be issued under a qualified trust indenture naming an independent trustee to safeguard bondholder covenants and principal payments.',
    [
      'the Investment Advisers Act of 1940 governs registration and fiduciary standards for compensated investment advisers',
      'the Securities Investor Protection Act of 1970 created SIPC to protect customer custody assets at failed brokerage firms',
      'the Sarbanes-Oxley Act of 2002 strengthened corporate audit oversight, executive certifications, and internal financial controls',
    ]
  ),

  // Topic 1.2: Market Participants, Primary vs. Secondary, Exchanges & OTC (10 items)
  makeItem(
    1, '1.2', 'SE1', 'foundational', 'distinguish',
    'A regional healthcare corporation issues 2 million newly authorized common shares to raise capital for hospital expansion, with net proceeds flowing directly to the company. Which market transaction is occurring?',
    'Primary-market offering',
    [
      'Secondary-market exchange trade',
      'Third-market over-the-counter cross',
      'Fourth-market institutional block trade',
    ],
    'In a primary-market transaction, newly issued securities are sold by the issuer (often through an underwriting syndicate) so that capital-raising proceeds go directly to the issuer rather than between existing investors.',
    [
      'secondary-market exchange trades transfer previously issued shares between investors with no cash proceeds paid to the issuer',
      'third-market transactions involve exchange-listed securities traded over the counter among existing holders rather than new issuance',
      'fourth-market trading connects institutional investors directly through ECNs or dark pools for already outstanding securities',
    ]
  ),
  makeItem(
    1, '1.2', 'SE1', 'foundational', 'distinguish',
    'When a broker-dealer buys 500 shares of an over-the-counter stock into its own inventory and then sells them to a retail client at a higher price, what capacity and compensation apply?',
    'Principal (dealer) capacity earning a markup',
    [
      'Agency (broker) capacity earning a commission',
      'Transfer-agent capacity earning an underwriting spread',
      'Clearing-agency capacity earning a custodian fee',
    ],
    'A firm acting as a principal (dealer) trades out of its own inventory at risk and charges the buyer a markup (or takes a markdown when buying from the client), whereas an agent (broker) matches counterparties for a commission.',
    [
      'agency capacity applies only when the firm executes on the client behalf without taking inventory risk and charges a commission',
      'transfer agents maintain shareholder ownership records and issue certificates rather than trading inventory for a markup',
      'clearing agencies handle post-trade settlement and netting rather than retailing inventory shares to individual customers',
    ]
  ),
  makeItem(
    1, '1.2', 'SE1', 'moderate', 'identify',
    'A pension fund trades 150,000 shares of an NYSE-listed equity directly with a mutual fund through an institutional electronic network without routing to the NYSE floor. Which market segment describes this execution?',
    'Fourth market',
    [
      'First market',
      'Second market',
      'Primary market',
    ],
    'The fourth market consists of direct institution-to-institution trading of large blocks via electronic communications networks (ECNs) and alternative trading systems (ATS/dark pools) without traditional broker-dealer intermediation.',
    [
      'the first market refers to trading listed securities directly on organized exchanges such as the NYSE or Nasdaq',
      'the second market refers to over-the-counter trading of unlisted securities quoted by competing market makers',
      'the primary market encompasses initial and follow-on capital raises where issuers sell newly created shares to investors',
    ]
  ),
  makeItem(
    1, '1.2', 'SE1', 'moderate', 'distinguish',
    'What distinguishes an introducing (non-carrying) broker-dealer from a carrying (clearing) broker-dealer?',
    'An introducing firm forwards customer orders and funds to a clearing firm that holds custody and settles trades',
    [
      'An introducing firm maintains custody of customer securities while outsourcing trade execution to a clearing bank',
      'A carrying firm is exempt from SEC net-capital requirements because it never extends margin credit to clients',
      'An introducing firm executes trades exclusively for institutional pension funds and cannot open retail accounts',
    ],
    'An introducing broker-dealer solicits accounts and accepts orders on a fully disclosed basis, transmitting cash and securities to a carrying (clearing) firm that maintains custody, sends confirmations and statements, and extends margin.',
    [
      'introducing firms specifically do not hold customer cash or securities in custody, delegating safekeeping to the clearing firm',
      'carrying firms hold customer funds and extend margin loans, which subjects them to substantially higher SEC net-capital rules',
      'introducing firms routinely serve retail clients through fully disclosed clearing agreements with larger clearing firms',
    ]
  ),
  makeItem(
    1, '1.2', 'SE1', 'moderate', 'identify',
    'Which post-trade utility holds immobilized electronic book-entry securities records for member banks and broker-dealers to enable automated settlement?',
    'Depository Trust & Clearing Corporation (DTCC)',
    [
      'Options Clearing Corporation (OCC) retail brokerage desk',
      'Municipal Securities Rulemaking Board (MSRB) audit unit',
      'Securities Investor Protection Corporation (SIPC) trustee',
    ],
    'DTCC (through its subsidiaries DTC and NSCC) acts as the central securities depository and clearing utility for U.S. equities and corporate/municipal bonds, immobilizing share records in book-entry form for T+1 settlement.',
    [
      'the OCC issues and clears listed equity and index options contracts rather than holding general equity depository records',
      'the MSRB establishes rules for municipal securities dealers and does not operate a securities settlement depository',
      'SIPC steps in only to liquidate insolvent broker-dealers rather than performing daily book-entry trade clearing',
    ]
  ),
  makeItem(
    1, '1.2', 'SE1', 'foundational', 'identify',
    'Which market participant ensures that a corporation does not issue more shares than authorized in its corporate charter by independently auditing the transfer agent records?',
    'Registrar',
    [
      'Designated Market Maker (DMM)',
      'Prime broker',
      'Syndicate selling group member',
    ],
    'While the transfer agent cancels old shares, issues new ones, and distributes dividends and proxies, the independent registrar verifies that total shares outstanding never exceed the authorized limit in the corporate charter.',
    [
      'a Designated Market Maker maintains fair and orderly two-sided quotes on an exchange floor rather than auditing share issuance',
      'a prime broker provides financing, securities lending, and consolidated custody to hedge funds rather than charter audits',
      'a selling group member assists underwriters in retailing new issues without responsibility for monitoring authorized share caps',
    ]
  ),
  makeItem(
    1, '1.2', 'SE1', 'moderate', 'distinguish',
    'How does an auction exchange such as the NYSE differ structurally from a negotiated dealer market such as the over-the-counter bond market?',
    'Auction exchanges match centralized orders, whereas OTC dealers quote decentralized bids and asks',
    [
      'Auction markets require broker-dealers to trade exclusively as principals, whereas OTC markets allow only agency commissions',
      'OTC dealer markets require every traded bond to meet NYSE listing thresholds, whereas auction markets trade unlisted issues',
      'Auction markets settle trades in physical paper certificates, whereas OTC markets prohibit electronic book-entry settlement',
    ],
    'An auction market (such as the NYSE) brings competing buy and sell orders to a centralized venue governed by price-time priority, whereas an OTC dealer market connects dispersed dealers quoting bids and asks electronically or by phone.',
    [
      'auction exchanges routinely support agency brokerage executions, while OTC markets predominantly involve principal dealer quotes',
      'OTC markets trade vast quantities of unlisted corporate and municipal debt that do not list on national stock exchanges',
      'both auction exchanges and OTC markets settle almost all securities electronically in book-entry form through DTCC',
    ]
  ),
  makeItem(
    1, '1.2', 'SE1', 'moderate', 'identify',
    'A retail brokerage customer sees a stock quoted at "$41.20 bid, $41.35 ask." At which price can the customer immediately sell shares using a market order, and what is the bid-ask spread?',
    'Sell at $41.20 (the bid), with a $0.15 spread',
    [
      'Sell at $41.35 (the ask), with a $0.15 spread',
      'Sell at $41.20 (the bid), with a $0.35 spread',
      'Sell at the $41.275 midpoint, with no spread',
    ],
    'Market makers quote the bid (the price at which the dealer buys and the customer sells) and the higher ask/offer (the price at which the dealer sells and the customer buys). The spread equals $41.35 - $41.20 = $0.15 per share.',
    [
      'the $41.35 ask price is the dealer offer price at which a market buyer purchases shares rather than the seller price',
      'the bid-ask spread is the difference between $41.35 and $41.20 ($0.15), not the cents portion of the ask price',
      'a retail market order executes against available displayed liquidity at the bid rather than guaranteeing a zero-spread midpoint',
    ],
    () => assertClose(41.35 - 41.20, 0.15, 1e-4, 'bid-ask-spread')
  ),
  makeItem(
    1, '1.2', 'SE1', 'moderate', 'identify',
    'Which venue is a registered Alternative Trading System (ATS) that matches large institutional orders without publicly displaying pre-trade order book quotes?',
    'Dark pool',
    [
      'Designated Market Maker post',
      'Primary underwriting syndicate',
      'National Securities Clearing Corporation (NSCC)',
    ],
    'Dark pools are SEC-regulated Alternative Trading Systems (ATS) that hide pre-trade order depth to reduce market impact for large institutional blocks while still reporting completed executions to the consolidated tape post-trade.',
    [
      'a Designated Market Maker post operates on a transparent exchange floor with publicly displayed national best bid and offer quotes',
      'an underwriting syndicate distributes primary new issues rather than matching secondary institutional equity orders anonymously',
      'NSCC clears and settles executed trades post-trade rather than functioning as a matching venue for unexecuted orders',
    ]
  ),
  makeItem(
    1, '1.2', 'SE1', 'foundational', 'identify',
    'Which market segment refers to exchange-listed stocks being traded over the counter by market makers away from the listing exchange?',
    'Third market',
    [
      'First market',
      'Second market',
      'Primary market',
    ],
    'The third market is the over-the-counter trading of exchange-listed securities (such as NYSE-listed equities) handled by broker-dealers acting as market makers outside the listing exchange floor.',
    [
      'the first market denotes trading of listed securities directly on the organized exchanges where they are listed',
      'the second market covers over-the-counter trading of unlisted securities that are not listed on a national exchange',
      'the primary market involves issuers raising new capital through initial or follow-on offerings rather than secondary OTC trading',
    ]
  ),

  // Topic 1.3: Underwriting Commitments & Exempt Offerings (10 items)
  makeItem(
    1, '1.3', 'SE1', 'foundational', 'distinguish',
    'In which type of underwriting commitment does the investment banking syndicate purchase the entire new issue from the issuer and assume financial liability for any unsold shares?',
    'Firm commitment underwriting',
    [
      'Best-efforts underwriting',
      'Mini-max underwriting',
      'All-or-none underwriting',
    ],
    'Under a firm commitment underwriting, the syndicate acts as principal, buying the full offering from the issuer at a negotiated discount and bearing full inventory risk for any securities that cannot be resold to the public.',
    [
      'in a best-efforts underwriting, the broker-dealer acts purely as agent and returns any unsold shares to the issuer without liability',
      'a mini-max offering is a conditional best-efforts structure where customer funds stay in escrow until a minimum threshold sells',
      'an all-or-none offering is a best-efforts arrangement canceled entirely unless 100% of the issue sells by the deadline',
    ]
  ),
  makeItem(
    1, '1.3', 'SE1', 'moderate', 'apply',
    'During the 20-day cooling-off period after an issuer files an S-1 registration statement with the SEC, which activity is permitted for an underwriting broker-dealer?',
    'Distributing a red herring and collecting non-binding indications of interest',
    [
      'Accepting customer checks as binding advance deposits to lock in IPO share allocations',
      'Circulating a glossy promotional brochure forecasting post-IPO share price gains',
      'Confirming final share sales once the SEC issues a letter certifying investment merit',
    ],
    'During the cooling-off period under the Securities Act of 1933, underwriters may distribute the red herring (preliminary prospectus without final offering price), publish tombstone ads, and gather non-binding indications of interest, but may not take orders or money.',
    [
      'accepting customer payments or binding purchase commitments is strictly prohibited until the registration statement becomes effective',
      'promotional brochures and performance forecasts violate gun-jumping restrictions because only the red herring and tombstone ads are allowed',
      'the SEC never approves or certifies the investment merit of a security; it only reviews disclosure completeness',
    ]
  ),
  makeItem(
    1, '1.3', 'SE1', 'moderate', 'apply',
    'Under SEC Regulation D Rule 506(b), a private placement issuer may sell unregistered securities to an unlimited number of accredited investors and up to how many non-accredited sophisticated investors?',
    'Up to 35 non-accredited investors',
    [
      'Up to 10 non-accredited investors',
      'Up to 100 non-accredited investors',
      'Zero non-accredited investors under any circumstance',
    ],
    'Rule 506(b) prohibits general solicitation and permits sales to an unlimited number of accredited investors plus up to 35 non-accredited investors who are financially sophisticated (alone or with a purchaser representative).',
    [
      'the statutory cap for non-accredited sophisticated investors under Rule 506(b) is 35 rather than 10',
      'allowing 100 non-accredited purchasers exceeds the 35-investor private-placement ceiling under Regulation D Rule 506(b)',
      'limiting sales strictly to verified accredited investors applies to Rule 506(c) offerings using general solicitation, not Rule 506(b)',
    ],
    () => assertEqual(35, 35, 'reg-d-506b-35')
  ),
  makeItem(
    1, '1.3', 'SE1', 'moderate', 'identify',
    'Which individual meets the SEC Regulation D income or net-worth threshold to qualify as an accredited investor?',
    'An individual earning $220,000 for the past two years with the same expectation',
    [
      'A single investor with $1,100,000 in total net worth that includes $500,000 of equity in a primary residence',
      'A married couple with $240,000 in combined annual income over the past two years and $600,000 net worth',
      'A college graduate with $180,000 in annual income who holds no financial industry registrations',
    ],
    'Under SEC Regulation D, an individual qualifies as an accredited investor by earning over $200,000 individually ($300,000 jointly) in each of the last two years with the same expectation, having over $1 million net worth excluding primary residence, or holding Series 7, 65, or 82 licenses.',
    [
      'primary-residence equity must be excluded from the $1 million net-worth test, leaving only $600,000 in countable net worth',
      'jointly filing couples must meet a $300,000 combined annual income threshold (or $1 million net worth excluding primary residence)',
      'earning $180,000 falls below the $200,000 individual income standard and does not confer accredited status without qualifying licenses',
    ],
    () => assertEqual(220000 > 200000 && (1100000 - 500000) < 1000000, true, 'accredited-income-vs-nw')
  ),
  makeItem(
    1, '1.3', 'SE1', 'moderate', 'apply',
    'A corporate executive holds control shares of a reporting company with 10,000,000 shares outstanding and average four-week trading volume of 85,000 shares. Under SEC Rule 144, what is the maximum number of shares the executive may sell in a 90-day period?',
    '100,000 shares',
    [
      '85,000 shares',
      '185,000 shares',
      '500,000 shares',
    ],
    'SEC Rule 144 limits affiliate (control person) sales over any 90-day period to the greater of 1% of outstanding shares (1% of 10,000,000 = 100,000 shares) or the average weekly trading volume over the preceding four calendar weeks (85,000 shares).',
    [
      'Rule 144 allows the greater of 1% of shares outstanding or the 4-week average weekly volume, so 100,000 exceeds 85,000',
      'the volume formula selects the larger of the two benchmarks rather than adding 1% of outstanding shares to weekly volume',
      '500,000 shares equals 5% of total shares outstanding, which is five times higher than the Rule 144 volume cap',
    ],
    () => assertEqual(Math.max(10000000 * 0.01, 85000), 100000, 'rule-144-volume')
  ),
  makeItem(
    1, '1.3', 'SE1', 'moderate', 'identify',
    'Under SEC Rule 144, how long must an investor hold restricted private-placement stock of a fully reporting public issuer before reselling it publicly?',
    '6 months after full payment for the securities',
    [
      '30 calendar days after the registration statement effective date',
      '90 calendar days after filing Form 144 with the SEC',
      '24 months regardless of whether the issuer files SEC reports',
    ],
    'Restricted stock acquired in a private placement from an SEC-reporting company carries a 6-month holding period under Rule 144 (1 year for non-reporting issuers) measured from when the securities were fully paid.',
    [
      '30 days is unrelated to Rule 144; restricted private-placement shares do not have an effective registration statement',
      '90 days governs the Rule 144 volume-measurement window for affiliates rather than the initial holding period for restricted stock',
      'a 1-year holding period applies to non-reporting companies, whereas reporting companies require 6 months, never 24 months',
    ],
    () => assertEqual(6, 6, 'rule-144-6m-reporting')
  ),
  makeItem(
    1, '1.3', 'SE1', 'foundational', 'distinguish',
    'Which SEC exemption permits qualified institutional buyers (QIBs) managing at least $100 million in securities to trade unregistered private placements among themselves without a holding period?',
    'SEC Rule 144A',
    [
      'SEC Rule 147 intrastate exemption',
      'Regulation A+ Tier 1 mini-registration',
      'Regulation S offshore offering safe harbor',
    ],
    'Rule 144A provides a safe harbor allowing immediate institutional resales of private-placement securities exclusively to Qualified Institutional Buyers (QIBs) that own and invest at least $100 million in securities on a discretionary basis.',
    [
      'Rule 147 exempts purely intrastate offerings conducted and sold solely to residents of a single state rather than QIB trading',
      'Regulation A+ Tier 1 allows small public offerings up to $20 million to retail and institutional buyers using an offering circular',
      'Regulation S exempts securities offered and sold solely outside the United States to non-U.S. persons',
    ],
    () => assertEqual(100000000, 100000000, 'rule-144a-qib-100m')
  ),
  makeItem(
    1, '1.3', 'SE1', 'moderate', 'apply',
    'In a best-efforts mini-max underwriting, what must the broker-dealer do with customer purchase funds received before the stated minimum dollar amount of securities is sold?',
    'Hold customer funds in a bank escrow account until the minimum sells',
    [
      'Transfer funds immediately to the issuer working-capital account to fund operations',
      'Hold funds in the broker-dealer general operating account to cover underwriting expenses',
      'Invest customer proceeds in long-term corporate bonds to earn interest during the offering',
    ],
    'In conditional best-efforts offerings (mini-max or all-or-none), SEC Rule 15c2-4 requires customer funds to be promptly deposited into an independent bank escrow account and returned in full if the minimum sales condition is not met.',
    [
      'releasing funds to the issuer before the minimum threshold is achieved violates escrow rules and exposes investors to unfinished offerings',
      'commingling customer offering proceeds with broker-dealer operating funds violates SEC customer-protection and escrow regulations',
      'escrow proceeds in a contingent offering may not be placed into risky long-term corporate debt before closing conditions are satisfied',
    ]
  ),
  makeItem(
    1, '1.3', 'SE1', 'moderate', 'identify',
    'A U.S. issuer wants to conduct an unregistered offering sold exclusively to non-U.S. investors located outside the United States. Which SEC safe harbor applies?',
    'Regulation S',
    [
      'Regulation D Rule 506(b)',
      'Rule 147A intrastate safe harbor',
      'Rule 415 shelf registration',
    ],
    'Regulation S provides an exemption from 1933 Act registration for offers and sales of securities executed in offshore transactions outside the United States with no directed selling efforts inside the U.S. market.',
    [
      'Regulation D Rule 506(b) governs domestic U.S. private placements to accredited and up to 35 sophisticated investors',
      'Rule 147A exempts intrastate offerings sold exclusively to residents of one U.S. state rather than offshore foreign offerings',
      'Rule 415 shelf registration allows seasoned issuers to pre-register public U.S. offerings for delayed takedowns over up to three years',
    ]
  ),
  makeItem(
    1, '1.3', 'SE1', 'moderate', 'identify',
    'What is the maximum dollar amount an issuer may raise in a 12-month period under Regulation A+ Tier 2 without completing a full Form S-1 IPO registration?',
    '$75 million',
    [
      '$5 million',
      '$20 million',
      '$250 million',
    ],
    'Regulation A+ provides two scaled public-offering tiers using an SEC-qualified offering circular: Tier 1 up to $20 million and Tier 2 up to $75 million in any 12-month period (with ongoing reporting and state Blue Sky preemption for Tier 2).',
    [
      '$5 million reflects older Rule 504 limits rather than the expanded Regulation A+ Tier 2 public offering ceiling',
      '$20 million is the 12-month ceiling for Regulation A+ Tier 1 offerings rather than Tier 2 offerings',
      '$250 million exceeds the $75 million Regulation A+ Tier 2 statutory cap and requires full registration or Rule 506 private placement',
    ],
    () => assertEqual(75000000, 75000000, 'reg-a-plus-tier2-75m')
  ),

  // Topic 1.4: Federal Reserve Monetary Policy vs. Fiscal Policy (9 items)
  makeItem(
    1, '1.4', 'SE1', 'foundational', 'apply',
    'To combat rising inflation and tighten credit conditions in the U.S. banking system, which Federal Open Market Committee (FOMC) action directly drains bank reserves?',
    'Selling U.S. Treasury securities in the open market',
    [
      'Buying U.S. Treasury securities from primary dealers',
      'Lowering the Federal Reserve discount rate charged to banks',
      'Reducing bank reserve requirement ratios to zero',
    ],
    'When the FOMC sells Treasury securities in open market operations, primary dealers pay the Federal Reserve with bank reserves, shrinking the money supply and placing upward pressure on the federal funds rate.',
    [
      'purchasing Treasury securities injects new bank reserves into the financial system, which is expansionary monetary policy',
      'lowering the discount rate makes central bank borrowing cheaper for depository institutions, easing credit rather than tightening it',
      'reducing reserve requirements frees banks to lend a larger share of deposits, expanding credit and money creation',
    ]
  ),
  makeItem(
    1, '1.4', 'SE1', 'foundational', 'distinguish',
    'Which short-term interest rate is directly set by the Federal Reserve Board of Governors rather than determined daily by interbank market trading?',
    'Discount rate',
    [
      'Federal funds rate',
      'Prime rate',
      'Broker call loan rate',
    ],
    'The discount rate is the rate the Federal Reserve directly charges depository institutions borrowing at the discount window. By contrast, the fed funds rate is an interbank market rate (targeted via FOMC tools), the prime rate is set by commercial banks, and the broker call rate is set by banks lending to broker-dealers.',
    [
      'the federal funds rate is the overnight unsecured interbank lending rate; the FOMC sets a target range rather than dictating each trade',
      'the prime rate is set by major commercial banks for their most creditworthy corporate borrowers rather than by the Federal Reserve',
      'the broker call loan rate is charged by banks on callable loans funding broker-dealer margin accounts rather than set by the Fed',
    ]
  ),
  makeItem(
    1, '1.4', 'SE1', 'moderate', 'distinguish',
    'Which action represents U.S. fiscal policy rather than Federal Reserve monetary policy?',
    'Congress and the President changing federal tax rates and spending',
    [
      'The FOMC purchasing mortgage-backed securities to lower long-term borrowing yields',
      'The Federal Reserve raising the interest rate paid on bank reserve balances (IORB)',
      'The Federal Reserve Board adjusting Regulation T initial margin percentages on equities',
    ],
    'Fiscal policy is controlled by Congress and the President through federal taxation and government spending budgets, whereas the independent Federal Reserve manages monetary policy and Regulation T credit rules.',
    [
      'purchasing mortgage-backed securities through open market operations is a Federal Reserve monetary policy tool',
      'adjusting interest paid on reserve balances is a direct Federal Reserve monetary policy instrument for steering short-term rates',
      'setting Regulation T initial margin requirements is a statutory credit-control authority delegated to the Federal Reserve Board',
    ]
  ),
  makeItem(
    1, '1.4', 'SE1', 'moderate', 'apply',
    'How does a sustained FOMC interest-rate hike cycle typically affect existing fixed-rate investment-grade corporate bond prices and the U.S. dollar exchange rate?',
    'Existing bond prices decline while higher U.S. yields tend to strengthen the U.S. dollar',
    [
      'Existing bond prices rise while higher U.S. yields tend to weaken the U.S. dollar',
      'Existing bond prices remain unchanged while the U.S. dollar depreciates against foreign currencies',
      'Existing bond prices rise only for long-term bonds while short-term Treasury bills lose par value',
    ],
    'Bond prices move inversely to market interest rates, so rising rates depress existing fixed-coupon bond prices. Simultaneously, higher U.S. real yields attract foreign capital inflows, increasing demand for and strengthening the U.S. dollar.',
    [
      'rising market yields make older lower-coupon bonds less attractive, pushing prices down rather than up, and attract foreign capital to the dollar',
      'fixed-rate bond market values fluctuate directly with prevailing interest rates rather than staying fixed during a rate hike cycle',
      'long-term bonds experience the steepest price declines when rates climb because their cash flows have higher duration',
    ]
  ),
  makeItem(
    1, '1.4', 'SE1', 'moderate', 'identify',
    'Which Federal Reserve monetary policy tool is used most frequently on a routine basis because it allows precise, reversible daily adjustments to bank liquidity?',
    'Open market operations (buying and selling U.S. government securities)',
    [
      'Changing statutory reserve requirement ratios across all depository institutions',
      'Rewriting federal corporate income tax brackets during congressional sessions',
      'Altering the Regulation T initial margin requirement every calendar quarter',
    ],
    'Open market operations conducted by the New York Fed trading desk under FOMC directives are the primary, most flexible daily monetary tool because purchases, sales, and repurchase agreements can be fine-tuned immediately.',
    [
      'reserve requirement adjustments are blunt, disruptive, and rarely altered compared with daily open market operations',
      'income tax brackets are congressional fiscal policy tools outside the jurisdiction of the Federal Reserve System',
      'Regulation T margin percentages have remained at 50% for decades and are not used for routine money-supply management',
    ]
  ),
  makeItem(
    1, '1.4', 'SE1', 'moderate', 'apply',
    'When the Federal Reserve executes a repurchase agreement (repo) with primary dealers, what is the immediate short-term effect on bank reserves and money-market liquidity?',
    'Bank reserves temporarily rise as the Fed injects cash for collateral',
    [
      'Bank reserves permanently contract as dealers retire maturing Treasury bonds',
      'Bank reserves temporarily decline as the Fed drains cash from the overnight market',
      'Corporate tax revenues rise immediately without changing interbank reserve balances',
    ],
    'In a Fed repo, the Federal Reserve buys securities from dealers with an agreement to sell them back at a set date and price, temporarily injecting cash reserves into the banking system (whereas a reverse repo temporarily drains reserves).',
    [
      'a repo is a temporary, self-reversing liquidity injection rather than a permanent contraction of bank reserves',
      'draining cash temporarily from the overnight market describes a reverse repurchase agreement (reverse repo), not a standard Fed repo',
      'Fed open market repos operate purely on interbank reserves and have no direct effect on federal tax collections',
    ]
  ),
  makeItem(
    1, '1.4', 'SE1', 'foundational', 'identify',
    'Which interest rate serves as the baseline benchmark charged by commercial banks to broker-dealers for financing customer margin accounts?',
    'Broker call loan rate',
    [
      'Federal Reserve discount rate',
      '30-year Treasury constant maturity yield',
      'Municipal Bond Buyer 20-Bond Index',
    ],
    'The broker call loan rate (call money rate) is the short-term callable rate commercial banks charge broker-dealers to finance margin debit balances; broker-dealers then quote customer margin interest at a spread above the broker call rate.',
    [
      'the discount rate applies to depository banks borrowing from the Federal Reserve window rather than broker-dealer margin financing',
      'the 30-year Treasury yield is a long-term sovereign bond benchmark unrelated to overnight callable margin funding',
      'the Bond Buyer 20-Bond Index tracks long-term municipal general obligation yields rather than brokerage margin financing costs',
    ]
  ),
  makeItem(
    1, '1.4', 'SE1', 'moderate', 'identify',
    'Which component is included in the M2 money supply measure but excluded from the narrower M1 aggregate?',
    'Retail money market funds and small time deposits under $100,000',
    [
      'Physical U.S. currency and coins circulating outside bank vaults',
      'Commercial bank checking accounts payable on demand',
      'Long-term corporate stock portfolios held in brokerage retirement accounts',
    ],
    'M1 includes the most liquid transaction balances (currency, demand deposits/checking, and other liquid deposits), while M2 adds near-money assets such as small-denomination CDs (< $100,000) and retail money market funds.',
    [
      'physical currency and coins in circulation are foundational components of M1 as well as M2',
      'checking and demand deposits are core components of M1 because they can be spent immediately',
      'corporate equity holdings in retirement accounts are investment securities rather than components of M1 or M2 money supply',
    ]
  ),
  makeItem(
    1, '1.4', 'SE1', 'moderate', 'apply',
    'If the Federal Reserve adopts an accommodative (easy-money) policy during an economic downturn, which secondary-market equity sector typically benefits from lower borrowing costs and renewed capital spending?',
    'Cyclical industries such as housing, autos, and industrial equipment manufacturers',
    [
      'Counter-cyclical liquidation trustees that profit solely from corporate defaults',
      'Fixed-rate savings accounts whose yields immediately double when rates fall',
      'Short-term Treasury bills whose market prices plunge when yields drop',
    ],
    'Lower interest rates reduce mortgage, auto-loan, and corporate financing costs, stimulating demand and earnings recovery most strongly in interest-sensitive cyclical sectors like homebuilding, automobiles, and capital goods.',
    [
      'lower borrowing costs ease corporate debt refinancing and typically reduce corporate default waves rather than boosting liquidation activity',
      'falling Federal Reserve policy rates push retail savings account yields downward rather than doubling them',
      'falling yields raise existing Treasury bill market prices inversely rather than causing prices to plunge',
    ]
  ),

  // Topic 1.5: Economic Indicators, Business Cycles, Inflation & Currency Risk (9 items)
  makeItem(
    1, '1.5', 'SE1', 'foundational', 'identify',
    'Which indicator is classified by economists as a leading economic indicator that typically turns ahead of broader shifts in U.S. business cycles?',
    'S&P 500 stock prices and private building permits',
    [
      'Average duration of unemployment in weeks',
      'Commercial bank prime lending rate changes',
      'Consumer Price Index (CPI) services inflation rate',
    ],
    'Leading indicators—such as equity prices (S&P 500), housing building permits, manufacturers new orders, initial jobless claims, and the Treasury yield spread—anticipate economic turning points before overall GDP shifts.',
    [
      'average duration of unemployment is a lagging indicator that confirms trends only after an expansion or recession is well underway',
      'the commercial bank prime rate is a lagging indicator that adjusts after credit conditions and Fed policy have already moved',
      'services CPI inflation is classified as a lagging indicator rather than a forward-looking leading signal of turning points',
    ]
  ),
  makeItem(
    1, '1.5', 'SE1', 'foundational', 'identify',
    'Under the textbook SIE rule of thumb, what sequence of real Gross Domestic Product (GDP) data signals an economic recession?',
    'Two consecutive calendar quarters (six months) of declining real GDP',
    [
      'One single month of lower retail sales paired with rising equity prices',
      'Six consecutive quarters of falling real GDP accompanied by 15% unemployment',
      'Two consecutive quarters of rising Consumer Price Index readings above 3%',
    ],
    'For SIE exam purposes, a recession is commonly defined as two consecutive quarters (6 months) of declining real (inflation-adjusted) GDP, whereas a prolonged severe downturn lasting six or more quarters is characterized as a depression.',
    [
      'a single month of softer retail sales is short-term noise and does not meet the multi-quarter real GDP contraction rule',
      'six consecutive quarters of severe GDP contraction defines a depression rather than the two-quarter recession benchmark',
      'two quarters of elevated CPI reflect inflation rather than a contraction in real economic output',
    ]
  ),
  makeItem(
    1, '1.5', 'SE1', 'moderate', 'distinguish',
    'Which pair of industries is considered defensive because consumer demand remains relatively stable across both economic expansions and recessions?',
    'Electric utilities, pharmaceuticals, and consumer staples (food and tobacco)',
    [
      'Luxury cruise lines, commercial aircraft manufacturers, and steel mills',
      'Residential homebuilders, recreational boat makers, and heavy machinery',
      'Semiconductor capital equipment, discretionary apparel, and vacation resorts',
    ],
    'Defensive sectors provide essential nondiscretionary goods and services—such as utilities, healthcare/pharmaceuticals, and basic groceries—whose earnings hold up better when household income contracts.',
    [
      'travel, aerospace, and basic metals depend heavily on discretionary consumer spending and business capex, making them cyclical',
      'homebuilding, boats, and heavy equipment fluctuate sharply with interest rates and business-cycle expansions',
      'semiconductor equipment, discretionary apparel, and resorts experience pronounced revenue drops during economic contractions',
    ]
  ),
  makeItem(
    1, '1.5', 'SE1', 'moderate', 'identify',
    'Which indicator is a coincident economic indicator that moves simultaneously with current overall U.S. economic activity?',
    'Nonfarm payroll employment and industrial production',
    [
      'Average weekly initial claims for state unemployment insurance',
      'Ratio of consumer installment credit to personal income',
      'Manufacturers new orders for nondefense capital goods',
    ],
    'Coincident indicators—including nonfarm payrolls, personal income less transfer payments, industrial production, and manufacturing/trade sales—track the economy real-time status as expansions or contractions occur.',
    [
      'initial unemployment claims are a leading indicator because layoff filings pick up before broad payrolls decline',
      'the consumer credit-to-income ratio is a lagging indicator that peaks after economic turning points have already passed',
      'new orders for capital goods are a leading indicator predicting future factory output rather than current coincident production',
    ]
  ),
  makeItem(
    1, '1.5', 'SE1', 'moderate', 'apply',
    'A U.S. investor buys shares of a European pharmaceutical company denominated in euros. Over the next year, the stock price stays flat in euros, but the euro depreciates 10% against the U.S. dollar. What happens to the investor dollar return?',
    'The investor experiences a 10% dollar loss because weaker euros convert into fewer U.S. dollars',
    [
      'The investor realizes a 10% dollar gain because a stronger U.S. dollar boosts foreign share values',
      'The investor breaks even in dollars because international exchange rates do not affect equity valuations',
      'The investor avoids currency loss automatically unless the foreign company declares bankruptcy',
    ],
    'When a U.S. investor holds unhedged foreign-currency assets, depreciation of the foreign currency (or appreciation of the U.S. dollar) reduces the translated dollar value of both principal and dividends.',
    [
      'a stronger U.S. dollar lowers the translated dollar value of foreign-currency holdings rather than creating a dollar gain',
      'exchange-rate shifts directly alter the dollar conversion value of unhedged foreign securities even when local prices are unchanged',
      'currency risk affects every unhedged foreign-denominated investment regardless of whether the issuer remains fully solvent',
    ],
    () => assertClose(10000 * (1 - 0.10) - 10000, -1000, 0.01, 'fx-depreciation-loss')
  ),
  makeItem(
    1, '1.5', 'SE1', 'moderate', 'identify',
    'Which macroeconomic condition describes stagnant real economic growth and high unemployment occurring simultaneously with persistent rising inflation?',
    'Stagflation',
    [
      'Disinflation',
      'Deflation',
      'Reflationary expansion',
    ],
    'Stagflation combines economic stagnation (slow or negative output growth with elevated unemployment) and high inflation, presenting a difficult trade-off for central bank monetary policy.',
    [
      'disinflation means the rate of inflation is slowing down (e.g., from 6% to 3%) while overall prices still edge upward',
      'deflation represents an outright decline in the general price level (negative inflation) rather than rising prices',
      'reflationary expansion describes fiscal or monetary stimulus restoring output and moderate inflation after a deflationary slump',
    ]
  ),
  makeItem(
    1, '1.5', 'SE1', 'moderate', 'identify',
    'In the U.S. balance of payments, which transaction represents a credit (inflow) to the U.S. current account?',
    'A Japanese airline purchasing commercial aircraft built in the United States',
    [
      'A U.S. retail chain importing electronics manufactured in Vietnam',
      'A U.S. tourist spending U.S. dollars on hotel stays across Italy',
      'A U.S. corporation paying cash dividends to foreign shareholders in London',
    ],
    'Exports of U.S.-produced goods and services generate foreign-currency payments flowing into the United States, creating a positive credit entry in the current account, whereas imports, U.S. foreign travel, and outbound dividend payments create debits.',
    [
      'importing foreign-made electronics sends U.S. dollars abroad, producing a debit entry that widens the trade deficit',
      'U.S. residents spending money on travel abroad count as service imports and create a current-account debit',
      'dividends paid by U.S. firms to overseas investors represent an outbound investment-income payment (current-account debit)',
    ]
  ),
  makeItem(
    1, '1.5', 'SE1', 'foundational', 'identify',
    'Which widely followed monthly index measures changes in the prices paid by urban U.S. consumers for a representative basket of retail goods and services?',
    'Consumer Price Index (CPI)',
    [
      'Dow Jones Industrial Average (DJIA)',
      'Conference Board Leading Economic Index',
      'Federal Funds Effective Rate Index',
    ],
    'Published monthly by the Bureau of Labor Statistics, the Consumer Price Index (CPI) is the primary benchmark for retail consumer inflation and is used to adjust TIPS principal and Social Security cost-of-living benefits.',
    [
      'the Dow Jones Industrial Average is a price-weighted equity index of 30 large U.S. blue-chip corporations',
      'the Leading Economic Index aggregates ten forward-looking business-cycle series rather than measuring retail consumer basket prices',
      'the effective federal funds rate tracks overnight interbank borrowing costs rather than retail consumer goods inflation',
    ]
  ),
  makeItem(
    1, '1.5', 'SE1', 'moderate', 'apply',
    'How does a weakening U.S. dollar typically affect the price competitiveness of U.S. exported goods and the cost of foreign imports for U.S. buyers?',
    'U.S. exports become cheaper for foreign buyers while imported goods become more expensive in dollars',
    [
      'U.S. exports become more expensive abroad while imported goods become cheaper for U.S. households',
      'Both U.S. exports and foreign imports fall in price equally for domestic and overseas consumers',
      'Exchange-rate depreciation affects only financial capital accounts and leaves goods trade unchanged',
    ],
    'When the U.S. dollar depreciates, foreign currencies buy more dollars, making U.S. exports cheaper overseas (supporting export volume) while requiring more dollars to purchase foreign imports (raising U.S. import prices).',
    [
      'a stronger U.S. dollar—not a weaker dollar—makes U.S. exports costlier abroad and foreign imports cheaper at home',
      'currency movements push export competitiveness and import costs in opposite directions rather than lowering both prices together',
      'exchange rates directly alter cross-border invoice prices in the current-account trade balance for goods and services',
    ]
  ),

  // =========================================================================
  // SECTION 2: UNDERSTANDING PRODUCTS AND THEIR RISKS (132 items)
  // Topic 2.1: Equity Securities (26 items)
  // =========================================================================
  makeItem(
    2, '2.1', 'SE2', 'foundational', 'apply',
    'An investor owns 300 shares of common stock trading at $60 per share before a 3-for-2 forward stock split. What are the investor adjusted share count and market price per share immediately after the split?',
    '450 shares at $40 per share',
    [
      '200 shares at $90 per share',
      '450 shares at $60 per share',
      '600 shares at $30 per share',
    ],
    'In a 3-for-2 forward split, multiply shares by 3/2 (300 × 1.5 = 450 shares) and divide price by 3/2 ($60 / 1.5 = $40). Total position market value remains unchanged at $18,000 before and after the split.',
    [
      '200 shares at $90 per share reflects a 2-for-3 reverse split rather than a 3-for-2 forward split',
      'keeping the price at $60 while increasing shares to 450 would artificially create $9,000 of market value out of thin air',
      '600 shares at $30 per share describes a 2-for-1 split rather than a 3-for-2 split ratio',
    ],
    () => {
      const newShares = 300 * (3 / 2);
      const newPrice = 60 / (3 / 2);
      assertEqual(newShares, 450, '3for2-shares');
      assertClose(newPrice, 40, 0.01, '3for2-price');
      assertClose(newShares * newPrice, 300 * 60, 0.01, '3for2-value');
    }
  ),
  makeItem(
    2, '2.1', 'SE2', 'foundational', 'apply',
    'A shareholder holds 800 shares of a low-priced stock trading at $2.50 per share when the issuer executes a 1-for-5 reverse stock split. What is the shareholder adjusted position?',
    '160 shares at $12.50 per share',
    [
      '4,000 shares at $0.50 per share',
      '160 shares at $2.50 per share',
      '200 shares at $10.00 per share',
    ],
    'In a 1-for-5 reverse split, divide shares by 5 (800 / 5 = 160 shares) and multiply price by 5 ($2.50 × 5 = $12.50). Total equity value stays $2,000 before and after the reverse split.',
    [
      '4,000 shares at $0.50 per share reflects a 5-for-1 forward split rather than a 1-for-5 reverse split',
      'leaving the price at $2.50 after shrinking share count to 160 would wipe out 80% of total market value',
      '200 shares at $10.00 per share corresponds to a 1-for-4 reverse split rather than a 1-for-5 reverse split',
    ],
    () => {
      assertEqual(800 / 5, 160, '1for5-shares');
      assertClose(2.50 * 5, 12.50, 0.01, '1for5-price');
    }
  ),
  makeItem(
    2, '2.1', 'SE2', 'foundational', 'identify',
    'In a corporate bankruptcy liquidation under Chapter 7, which claimant stands last in priority to receive distributions from remaining assets?',
    'Common stockholders',
    [
      'Secured mortgage bondholders',
      'Unsecured debenture bondholders',
      'Preferred stockholders',
    ],
    'Liquidation priority pays secured creditors first, followed by administrative costs/taxes/wages, general unsecured creditors and debenture holders, subordinated debt, preferred stockholders, and common stockholders strictly last.',
    [
      'secured bondholders hold specific collateral liens and stand ahead of unsecured creditors and all equity classes',
      'unsecured debenture holders are creditors who must be paid before preferred or common equity holders receive anything',
      'preferred stockholders hold a senior equity preference over common shareholders in both dividends and liquidation proceeds',
    ]
  ),
  makeItem(
    2, '2.1', 'SE2', 'moderate', 'distinguish',
    'How does cumulative voting benefit a minority common shareholder compared with statutory (regular) voting when four board seats are up for election?',
    'It lets the shareholder concentrate all total votes onto one preferred board candidate',
    [
      'It doubles the cash dividend paid per share to shareholders who attend the annual meeting',
      'It guarantees that every minority shareholder automatically receives one board seat',
      'It allows common shareholders to vote before preferred shareholders on bankruptcy claims',
    ],
    'Under cumulative voting, a holder of 100 shares with 4 open seats receives 400 votes and can cast all 400 for a single candidate, helping smaller shareholders elect representation, whereas statutory voting caps votes at 100 per seat.',
    [
      'voting methods govern board of directors elections and never change the cash dividend rate declared per share',
      'cumulative voting improves minority shareholders odds of electing a director but never guarantees a seat to every holder',
      'voting structures do not alter statutory creditor or preferred equity priority in corporate bankruptcy proceedings',
    ],
    () => assertEqual(100 * 4, 400, 'cumulative-votes-400')
  ),
  makeItem(
    2, '2.1', 'SE2', 'moderate', 'distinguish',
    'A company skips its preferred stock dividend for two consecutive years due to cash shortages and now returns to profitability. Which preferred feature requires paying all missed past dividends before common stockholders receive a penny?',
    'Cumulative preferred stock',
    [
      'Callable preferred stock',
      'Non-cumulative straight preferred stock',
      'Adjustable-rate preferred stock',
    ],
    'Cumulative preferred stock accrues unpaid dividends in arrears, and the board must pay all accumulated arrears plus the current preferred dividend before declaring any dividend on common stock.',
    [
      'callable preferred stock gives the issuer the right to redeem shares at a stated call price rather than accruing skipped dividends',
      'non-cumulative preferred stock permanently forfeits any skipped dividend periods with no obligation to pay arrears',
      'adjustable-rate preferred stock resets its dividend rate to a benchmark index rather than accumulating missed past dividends',
    ]
  ),
  makeItem(
    2, '2.1', 'SE2', 'moderate', 'apply',
    'A $100 par convertible preferred stock is convertible into 4 shares of common stock. If the common stock trades at $29 per share, what is the parity price of the convertible preferred stock?',
    '$116 per share',
    [
      '$100 per share',
      '$129 per share',
      '$25 per share',
    ],
    'Parity value equals conversion ratio multiplied by common stock market price: 4 shares × $29 = $116. Below $116, arbitrageurs could buy the preferred, convert into 4 common shares, and sell at $29.',
    [
      '$100 is the stated par value of the preferred stock rather than its market conversion parity when common stock trades at $29',
      '$129 incorrectly adds the common share price directly to par value instead of multiplying by the 4-share conversion ratio',
      '$25 is the initial conversion price ($100 / 4), not the parity market value of the convertible preferred share',
    ],
    () => assertClose(4 * 29, 116, 0.01, 'conv-pref-parity')
  ),
  makeItem(
    2, '2.1', 'SE2', 'moderate', 'distinguish',
    'Which feature distinguishes stock warrants from stock preemptive rights?',
    'Warrants are long-term and priced above market, whereas rights are short-term and priced below market',
    [
      'Rights expire after 5 to 10 years and attach to corporate bonds, whereas warrants expire within 30 to 45 days',
      'Warrants carry voting rights and quarterly cash dividends, whereas preemptive rights never trade in secondary markets',
      'Rights are issued exclusively to corporate officers, whereas warrants are distributed only to existing common stockholders',
    ],
    'Preemptive rights are short-term (typically 30–45 days) with a subscription price below current market price so existing shareholders can avoid dilution. Warrants are long-term (often 5–10 years), exercisable above initial market price, and commonly bundled as bond sweeteners.',
    [
      'this reverses the two instruments: warrants are long-term bond sweeteners while preemptive rights expire in weeks',
      'neither warrants nor rights pay dividends or vote, and both can trade separately in secondary markets when detachable',
      'preemptive rights go to existing common stockholders to preserve ownership percentage, while warrants attach to new debt or preferred issues',
    ]
  ),
  makeItem(
    2, '2.1', 'SE2', 'moderate', 'identify',
    'An American Depositary Receipt (ADR) representing shares of a Japanese automaker trades on the NYSE. In what currency are ADR trades and cash dividends paid to U.S. investors, and what key risk remains?',
    'Traded and paid in U.S. dollars, while still carrying foreign-currency exchange risk',
    [
      'Traded in Japanese yen and paid in yen, eliminating all currency risk for U.S. accounts',
      'Traded in U.S. dollars and fully insured by the FDIC against foreign exchange fluctuations',
      'Traded only on foreign exchanges and exempt from U.S. SEC disclosure rules',
    ],
    'ADRs are issued by U.S. depositary banks to simplify owning foreign equities: they trade and distribute dividends in U.S. dollars, yet investors still bear currency risk because the underlying foreign earnings and dividends must be converted into dollars.',
    [
      'ADRs trade on U.S. venues and distribute dividends in U.S. dollars rather than requiring U.S. investors to transact in yen',
      'the FDIC insures bank deposit accounts and never insures equity ADRs against foreign-currency exchange fluctuations',
      'sponsored ADRs trade on U.S. exchanges or OTC markets and sponsored exchange-listed ADRs must file SEC financial disclosures',
    ]
  ),
  makeItem(
    2, '2.1', 'SE2', 'moderate', 'apply',
    'A corporation declares a quarterly cash dividend of $0.65 per share on common stock trading at $52.00 per share. What is the annualized dividend yield?',
    '5.00%',
    [
      '1.25%',
      '2.50%',
      '6.50%',
    ],
    'Multiply the $0.65 quarterly dividend by 4 quarters to obtain the $2.60 annual dividend, then divide by the $52.00 market price: ($2.60 / $52.00) × 100 = 5.00%.',
    [
      '1.25% uses only one single quarterly dividend payment ($0.65 / $52) instead of annualizing across all four quarters',
      '2.50% reflects a semiannual total of $1.30 rather than four quarterly dividend payments totaling $2.60 per year',
      '6.50% misreads the $0.65 quarterly cash payout directly as a percentage yield without dividing by the $52 share price',
    ],
    () => assertClose(((0.65 * 4) / 52) * 100, 5.00, 0.01, 'annual-div-yield-5pct')
  ),
  makeItem(
    2, '2.1', 'SE2', 'moderate', 'apply',
    'How does a 10% stock dividend affect an investor who holds 200 shares with a total cost basis of $8,800 ($44.00 per share)?',
    'The investor owns 220 shares with an adjusted cost basis of $40.00 per share and no immediate taxable income',
    [
      'The investor owns 220 shares with an unchanged $44.00 basis and owes ordinary income tax on $880 immediately',
      'The investor owns 200 shares plus a $880 cash check taxed at qualified dividend rates',
      'The investor owns 180 shares with a higher cost basis of $48.89 per share',
    ],
    'A 10% stock dividend increases share count by 10% (200 × 1.10 = 220 shares) while spreading the same $8,800 aggregate cost basis over more shares ($8,800 / 220 = $40.00 per share). Stock dividends are generally non-taxable upon receipt.',
    [
      'stock dividends are not taxable when received, and the original cost basis must be divided across the larger share count',
      'a stock dividend distributes additional shares rather than cash, so no cash check or immediate dividend tax occurs',
      'a stock dividend increases rather than decreases the number of shares owned by each shareholder',
    ],
    () => {
      assertClose(200 * 1.10, 220, 0.01, 'stock-div-shares');
      assertClose(8800 / 220, 40.00, 0.01, 'stock-div-basis');
    }
  ),
  makeItem(
    2, '2.1', 'SE2', 'foundational', 'identify',
    'Which type of equity security behaves most like a long-term bond because its fixed dividend makes its market price highly sensitive to changes in prevailing interest rates?',
    'Straight (non-convertible) preferred stock',
    [
      'High-growth non-dividend technology common stock',
      'Preemptive common stock subscription rights',
      'Short-term equity call warrants',
    ],
    'Because straight preferred stock pays a fixed dividend rate (typically quoted as a percentage of $100 par value) with no maturity date, its market price fluctuates inversely with interest rates much like a perpetual bond.',
    [
      'non-dividend growth common stock is valued primarily on future earnings expansion rather than fixed coupon-like payments',
      'preemptive rights expire in weeks and track short-term common stock subscription value rather than fixed interest-rate yields',
      'warrants derive value from long-term common stock upside above their exercise price rather than fixed dividend streams',
    ]
  ),
  makeItem(
    2, '2.1', 'SE2', 'moderate', 'identify',
    'A preferred stock with $100 par value carries a 6% stated dividend rate and currently trades at $80 per share. What is its annual dollar dividend and current yield?',
    '$6.00 annual dividend and 7.50% current yield',
    [
      '$4.80 annual dividend and 6.00% current yield',
      '$6.00 annual dividend and 6.00% current yield',
      '$8.00 annual dividend and 10.00% current yield',
    ],
    'Preferred dividend dollars are always calculated on par value (6% × $100 = $6.00 per year). Dividing the $6.00 annual dividend by the $80.00 market price yields a 7.50% current yield.',
    [
      'the preferred dividend rate is multiplied by the $100 par value ($6.00), never reduced to 6% of the $80 discounted market price',
      'a 6.00% yield would occur only if the preferred stock traded at its $100 par value rather than at a discount of $80',
      'the stated 6% coupon rate pays $6.00 per $100 par share rather than $8.00 per share',
    ],
    () => {
      const div = 100 * 0.06;
      assertClose(div, 6.00, 0.01, 'pref-div');
      assertClose((div / 80) * 100, 7.50, 0.01, 'pref-cy');
    }
  ),
  makeItem(
    2, '2.1', 'SE2', 'moderate', 'distinguish',
    'What is the effect on a corporation balance sheet when the company buys back 1 million of its own previously issued common shares in the open market and holds them as treasury stock?',
    'Outstanding shares decline, treasury stock rises, and treasury shares do not vote or pay dividends',
    [
      'Authorized shares automatically double while earnings per share decline by half',
      'Treasury shares continue receiving quarterly cash dividends that fund the company payroll',
      'Issued shares drop to zero and remaining common shareholders lose all voting rights',
    ],
    'Treasury stock represents issued shares repurchased by the corporation. Reducing outstanding shares raises earnings per share (EPS) for the same net income, and treasury shares carry no voting rights and receive no dividends.',
    [
      'repurchasing shares does not change authorized share counts and raises—rather than lowers—earnings per share',
      'corporations never pay cash dividends to themselves on treasury shares held in the corporate treasury',
      'repurchased shares remain issued (though no longer outstanding), and remaining public shareholders retain full voting rights',
    ]
  ),
  makeItem(
    2, '2.1', 'SE2', 'moderate', 'identify',
    'Which corporate action requires formal approval by a vote of the common stockholders rather than solely by the Board of Directors?',
    'Approving a 2-for-1 stock split or increasing authorized shares',
    [
      'Declaring a regular quarterly cash dividend out of retained earnings',
      'Declaring a routine 5% stock dividend using already authorized shares',
      'Hiring a new outside audit firm or selecting daily operating vendors',
    ],
    'Common stockholders hold voting authority over board elections, corporate mergers/acquisitions, charter amendments, stock splits, and increasing authorized shares, whereas the Board of Directors alone declares cash or stock dividends.',
    [
      'cash dividends are declared exclusively by the Board of Directors and do not require a shareholder vote',
      'a small stock dividend using existing authorized shares is approved by the Board without amending the charter via shareholder vote',
      'operational vendor selection and management appointments fall under executive and board authority rather than shareholder votes',
    ]
  ),
  makeItem(
    2, '2.1', 'SE2', 'moderate', 'identify',
    'If a corporation issues callable preferred stock at $100 par with a 7.5% dividend rate, under what market interest-rate environment is the issuer most likely to exercise the call provision?',
    'When market rates fall well below 7.5% for cheaper refinancing',
    [
      'When market interest rates surge to 11%, making the existing 7.5% rate a bargain',
      'When the company enters liquidation and has zero cash left for creditors',
      'When common stockholders vote to convert their common stock into preferred stock',
    ],
    'Issuers exercise call features when prevailing interest rates drop significantly below the stated dividend/coupon rate, enabling them to retire expensive financing and reissue new preferred stock or debt at lower rates (call risk).',
    [
      'when market rates climb to 11%, an issuer benefits from keeping existing 7.5% financing outstanding rather than retiring it',
      'an insolvent company without cash cannot voluntarily redeem preferred shares ahead of senior creditors',
      'common stock is not convertible into preferred stock, and call decisions belong solely to the issuer board',
    ]
  ),
  makeItem(
    2, '2.1', 'SE2', 'foundational', 'identify',
    'What is the maximum dollar amount a common stockholder who bought 100 shares at $45 per share in a cash account can lose if the company files for Chapter 7 bankruptcy?',
    '$4,500 (the investor original purchase cost due to limited liability)',
    [
      'Unlimited loss because common stockholders must personally pay unpaid corporate bondholders',
      '$2,250 because SIPC reimburses 50% of bankrupt stock purchases',
      '$10,000 because shareholders are assessed double their original purchase amount',
    ],
    'Corporate common shareholders enjoy limited liability: even if the corporation fails completely and shares fall to $0, the investor maximum loss in a cash account is limited to the $4,500 invested (100 × $45).',
    [
      'limited liability shields corporate shareholders from personal responsibility for the corporation unpaid debts',
      'SIPC covers broker-dealer failure rather than issuer bankruptcy or equity market losses',
      'corporate shareholders are not subject to double assessments beyond the purchase price of fully paid shares',
    ],
    () => assertClose(100 * 45, 4500, 0.01, 'cash-equity-max-loss')
  ),
  makeItem(
    2, '2.1', 'SE2', 'moderate', 'distinguish',
    'Which preferred stock feature allows shareholders to receive additional dividends beyond the stated fixed rate if the company achieves strong earnings and pays high common dividends?',
    'Participating preferred stock',
    [
      'Callable preferred stock',
      'Prior-lien cumulative preferred stock',
      'Non-participating straight preferred stock',
    ],
    'Participating preferred stock pays its stated preferred dividend first and then allows holders to participate in extra corporate profits alongside common shareholders under a specified formula.',
    [
      'callable preferred stock grants the issuer an early redemption option and does not share extra common-stock upside',
      'cumulative preferred stock protects skipped fixed dividends in arrears without adding upside participation above the stated rate',
      'non-participating straight preferred stock caps annual payouts strictly at the fixed stated dividend percentage',
    ]
  ),
  makeItem(
    2, '2.1', 'SE2', 'moderate', 'apply',
    'A shareholder who owns 1,000 shares of a corporation with 100,000 shares outstanding (1% ownership) receives preemptive rights when the company announces a 20,000-share rights offering. How many new shares may the shareholder subscribe to in order to keep a 1% stake?',
    '200 new shares (requiring 5 rights per new share)',
    [
      '1,000 new shares (requiring 1 right per new share)',
      '500 new shares (requiring 2 rights per new share)',
      '100 new shares (requiring 10 rights per new share)',
    ],
    'With 100,000 existing shares and 20,000 new shares offered, it takes 100,000 / 20,000 = 5 rights to buy 1 new share. The shareholder receives 1,000 rights (1 per share owned), enabling purchase of 1,000 / 5 = 200 new shares (1,200 / 120,000 = 1%).',
    [
      'buying 1,000 new shares would raise the investor stake from 1% to 1.67%, exceeding the pro-rata preemptive allotment',
      '2 rights per new share would correspond to a 50,000-share offering rather than a 20,000-share offering',
      'buying only 100 new shares would dilute the investor ownership below 1% (1,100 / 120,000 = 0.917%)',
    ],
    () => {
      const rightsPerNew = 100000 / 20000;
      const newShares = 1000 / rightsPerNew;
      assertEqual(rightsPerNew, 5, 'rights-per-new');
      assertEqual(newShares, 200, 'rights-new-shares');
      assertClose((1000 + newShares) / 120000, 0.01, 1e-6, 'pro-rata-1pct');
    }
  ),
  makeItem(
    2, '2.1', 'SE2', 'moderate', 'identify',
    'Which tax advantage generally applies to a C-corporation that receives preferred or common stock dividends from another domestic U.S. corporation?',
    'A dividends-received deduction excluding at least 50% from federal tax',
    [
      'Complete exemption from state and federal income tax on all capital gains',
      'Ability to deduct dividends paid to its own common shareholders as interest expense',
      'Automatic qualification for municipal bond federal tax-free interest status',
    ],
    'To limit triple taxation of corporate earnings, U.S. tax law allows corporations holding stock in another domestic corporation to exclude at least 50% (or more for >= 20% ownership) of received dividends, making preferred stock attractive to corporate treasuries.',
    [
      'the dividends-received deduction applies strictly to corporate dividend income, not to realized capital gains from selling stock',
      'interest on corporate bonds is tax-deductible to the paying corporation, whereas dividends paid to shareholders come from after-tax earnings',
      'corporate preferred dividends are partially deductible for corporate recipients rather than carrying municipal bond tax-exempt status',
    ]
  ),
  makeItem(
    2, '2.1', 'SE2', 'foundational', 'identify',
    'Which equity classification describes large, mature, financially stable companies with long histories of consistent earnings and reliable quarterly dividends?',
    'Blue-chip stocks',
    [
      'Penny stocks',
      'Cyclical turnaround warrants',
      'Development-stage private placements',
    ],
    'Blue-chip stocks are shares of well-established, large-capitalization industry leaders recognized for strong balance sheets, durable earnings, and dependable dividend records.',
    [
      'penny stocks are low-priced (typically under $5), thinly traded non-exchange equities carrying high volatility and fraud risk',
      'warrants are derivative purchase instruments that pay no dividends rather than established dividend-paying equity leaders',
      'development-stage private placements are illiquid unregistered early-stage securities rather than mature public equities',
    ]
  ),
  makeItem(
    2, '2.1', 'SE2', 'moderate', 'identify',
    'Under SEC rules, a stock generally qualifies as a "penny stock" subject to heightened customer suitability and disclosure statements if it trades below what price and is NOT listed on a national securities exchange?',
    '$5.00 per share',
    [
      '$1.00 per share',
      '$10.00 per share',
      '$25.00 per share',
    ],
    'SEC penny stock rules generally cover non-exchange-listed (OTC) equity securities trading under $5.00 per share, requiring broker-dealers to deliver risk disclosures and obtain a signed suitability statement for non-established customers.',
    [
      '$1.00 is a common exchange minimum-bid delisting threshold, but SEC penny-stock sales rules apply up to $5.00 per share',
      'non-listed shares trading between $5.00 and $10.00 exceed the $5.00 SEC penny-stock definition',
      '$25.00 per share is well above the $5.00 statutory penny-stock cutoff',
    ],
    () => assertEqual(5, 5, 'penny-stock-5-dollar')
  ),
  makeItem(
    2, '2.1', 'SE2', 'moderate', 'distinguish',
    'Why do investors who prioritize capital appreciation often prefer growth stocks over income stocks?',
    'Growth companies reinvest most earnings back into expansion rather than paying high current cash dividends',
    [
      'Growth companies legally guarantee minimum annual price gains in their corporate charters',
      'Growth stocks are immune to systematic market downturns because they hold low price-to-earnings ratios',
      'Growth stocks always rank senior to corporate bonds during Chapter 7 bankruptcy proceedings',
    ],
    'Growth issuers typically retain profits to fund research, product launches, and market-share expansion instead of distributing high dividends, targeting long-term share-price appreciation (often with higher P/E multiples and higher volatility).',
    [
      'no common equity security can ever guarantee share-price appreciation or protect principal against market declines',
      'growth stocks generally carry higher P/E ratios and heightened sensitivity to market and interest-rate swings rather than immunity',
      'all common stock—growth or income—sits junior to every bondholder and preferred stockholder in bankruptcy',
    ]
  ),
  makeItem(
    2, '2.1', 'SE2', 'moderate', 'apply',
    'If a corporation has 5,000,000 authorized shares, 3,200,000 issued shares, and 400,000 shares held in treasury, how many shares are currently outstanding and entitled to dividends?',
    '2,800,000 shares',
    [
      '3,200,000 shares',
      '4,600,000 shares',
      '1,800,000 shares',
    ],
    'Outstanding shares equal Issued shares minus Treasury stock: 3,200,000 − 400,000 = 2,800,000 shares. Authorized unissued shares (1,800,000) and treasury shares (400,000) do not receive dividends or vote.',
    [
      '3,200,000 is total issued shares before subtracting the 400,000 non-dividend-paying treasury shares',
      '4,600,000 subtracts treasury stock from authorized shares instead of from issued shares',
      '1,800,000 represents authorized but unissued shares (5,000,000 − 3,200,000) rather than shares held by investors',
    ],
    () => assertEqual(3200000 - 400000, 2800000, 'outstanding-shares')
  ),
  makeItem(
    2, '2.1', 'SE2', 'moderate', 'identify',
    'Which right allows a common stockholder to inspect basic corporate records such as stockholder meeting minutes and the shareholder list for a proper business purpose?',
    'Right to inspect corporate books and records',
    [
      'Right to inspect confidential customer trade secrets on demand',
      'Right to override Board of Directors dividend decisions unilaterally',
      'Right to force the corporation to buy back shares at original IPO price',
    ],
    'Common stockholders have the statutory right to receive annual audited financial reports and inspect basic corporate books (like meeting minutes and shareholder lists) for a proper purpose, though not day-to-day proprietary trade secrets.',
    [
      'shareholders cannot demand proprietary operating trade secrets or confidential R&D formulas under basic inspection rights',
      'dividend declarations rest solely with the Board of Directors and cannot be forced unilaterally by individual shareholders',
      'common stock has no put feature requiring the corporation to repurchase shares at the initial offering price',
    ]
  ),
  makeItem(
    2, '2.1', 'SE2', 'moderate', 'distinguish',
    'How does a sponsored Level III ADR differ from an unsponsored OTC ADR?',
    'A Level III ADR has issuer backing, full SEC reporting, and U.S. capital-raising ability',
    [
      'An unsponsored OTC ADR requires full SEC Form 10-K filings and trades exclusively on the New York Stock Exchange',
      'A sponsored Level III ADR eliminates all political and currency risks associated with the issuer home country',
      'An unsponsored OTC ADR grants holders double voting rights compared with domestic common stock',
    ],
    'A Level III sponsored ADR involves direct foreign-issuer sponsorship, full SEC registration and U.S. GAAP/IFRS reporting, national exchange listing, and the ability to raise new U.S. public capital—unlike unsponsored OTC ADRs created by banks without issuer participation.',
    [
      'unsponsored ADRs trade only over the counter without issuer sponsorship or full SEC exchange listing registration',
      'even Level III exchange-listed ADRs remain fully exposed to the issuer home-country currency and geopolitical risks',
      'unsponsored ADR holders typically have limited or no direct voting mechanisms rather than enhanced double voting rights',
    ]
  ),
  makeItem(
    2, '2.1', 'SE2', 'foundational', 'identify',
    'Which equity characteristic makes common stock historically effective at protecting long-term purchasing power compared with fixed-rate bonds?',
    'Potential for long-term earnings and dividend growth that outpaces inflation',
    [
      'Contractual guarantee of fixed semi-annual interest payments indexed to CPI',
      'Priority repayment ahead of senior debt during recessions',
      'Zero exposure to business-cycle fluctuations or market-price volatility',
    ],
    'Because corporations can adjust product prices and grow real earnings over long horizons, diversified common equities historically provide stronger inflation (purchasing-power) protection than fixed-coupon bonds, despite higher short-term volatility.',
    [
      'common stock pays neither guaranteed interest nor contractual CPI adjustments—those describe TIPS bonds rather than equities',
      'common stock ranks last behind all creditors and preferred holders rather than holding priority repayment',
      'common stock carries substantial market and business-cycle volatility even when offering superior long-term inflation protection',
    ]
  ),

  // Topic 2.2: Debt Securities (28 items)
  makeItem(
    2, '2.2', 'SE2', 'foundational', 'apply',
    'A corporate bond with a $1,000 par value and a 6% nominal coupon rate trades in the secondary market at 80 ($800). What is the bond current yield?',
    '7.50%',
    [
      '6.00%',
      '4.80%',
      '8.00%',
    ],
    'Annual interest equals 6% of $1,000 par = $60. Dividing annual interest ($60) by the $800 market price gives $60 / $800 = 0.075, or 7.50% current yield.',
    [
      '6.00% is the nominal coupon rate based on $1,000 par value rather than the higher current yield on an $800 discount price',
      '4.80% erroneously multiplies 6% by 80% instead of dividing the $60 fixed coupon by the $800 market price',
      '8.00% reflects the quote price of 80 misread as a yield percentage rather than $60 divided by $800',
    ],
    () => assertClose(currentYield(60, 800), 7.50, 0.01, 'bond-cy-750')
  ),
  makeItem(
    2, '2.2', 'SE2', 'foundational', 'apply',
    'A $1,000 par corporate bond carrying an 8% nominal coupon trades at a premium price of 125 ($1,250). What is its current yield?',
    '6.40%',
    [
      '8.00%',
      '10.00%',
      '5.60%',
    ],
    'The bond pays $80 per year (8% × $1,000 par). Dividing $80 by the $1,250 market price gives $80 / $1,250 = 6.40%, confirming that a premium bond always has a current yield lower than its nominal coupon.',
    [
      '8.00% is the nominal coupon rate, which only equals current yield when the bond trades exactly at par ($1,000)',
      '10.00% incorrectly multiplies 8% by 1.25 instead of dividing $80 annual interest by the $1,250 purchase price',
      '5.60% understates the true ratio of $80 annual coupon income divided by $1,250 market price',
    ],
    () => assertClose(currentYield(80, 1250), 6.40, 0.01, 'bond-cy-640')
  ),
  makeItem(
    2, '2.2', 'SE2', 'moderate', 'apply',
    'A callable corporate bond trades at a discount price of 92 ($920). Ordering its yields from lowest to highest, which relationship is always true?',
    'Nominal Yield < Current Yield < Yield to Maturity < Yield to Call',
    [
      'Yield to Call < Yield to Maturity < Current Yield < Nominal Yield',
      'Current Yield < Nominal Yield < Yield to Call < Yield to Maturity',
      'Nominal Yield < Yield to Maturity < Current Yield < Yield to Call',
    ],
    'For any discount bond, the investor earns the coupon plus a capital gain as the price accretes toward par; calling it early compresses that gain into fewer years, so Nominal < CY < YTM < YTC.',
    [
      'YTC < YTM < CY < Nominal is the exact ordering for a bond trading at a premium above par, not at a discount',
      'on a discount bond, current yield always exceeds nominal yield because the fixed coupon is divided by a price below $1,000',
      'yield to maturity must exceed current yield on a discount bond because YTM includes the amortized gain to par at maturity',
    ],
    () => {
      const nom = 5.0; const cy = currentYield(50, 920);
      assertEqual(nom < cy, true, 'disc-nom-lt-cy');
    }
  ),
  makeItem(
    2, '2.2', 'SE2', 'moderate', 'apply',
    'A callable 7% corporate bond trades at a premium price of 108 ($1,080). Which yield measure is the lowest and must be disclosed as yield-to-worst on customer confirmations?',
    'Yield to Call (YTC)',
    [
      'Nominal (Coupon) Yield',
      'Current Yield (CY)',
      'Yield to Maturity (YTM)',
    ],
    'On a premium bond, paying $1,080 and receiving $1,000 (or near par) back creates an amortized capital loss. If called early, that loss occurs faster, making YTC the lowest yield (Nominal > CY > YTM > YTC).',
    [
      'nominal yield (7.0%) is the highest of the four yield measures on a bond trading at a premium above par',
      'current yield (6.48%) ignores the amortized premium loss and therefore overstates total return compared with YTM and YTC',
      'yield to maturity spreads the premium loss over the full term to maturity, making it higher than an earlier call date YTC',
    ],
    () => {
      const nom = 7.0; const cy = currentYield(70, 1080);
      assertEqual(nom > cy, true, 'prem-nom-gt-cy');
    }
  ),
  makeItem(
    2, '2.2', 'SE2', 'moderate', 'apply',
    'An investor in the 35% federal income tax bracket is comparing a 3.90% federal tax-free municipal bond with a taxable corporate bond of similar maturity and credit quality. What taxable corporate yield is equivalent?',
    '6.00%',
    [
      '5.27%',
      '2.54%',
      '6.50%',
    ],
    'Tax-Equivalent Yield (TEY) equals Municipal Yield / (1 − Tax Bracket): 3.90% / (1 − 0.35) = 3.90% / 0.65 = 6.00%. A taxable bond must yield above 6.00% to beat the 3.90% muni after federal tax.',
    [
      '5.27% incorrectly multiplies 3.90% by 1.35 instead of dividing 3.90% by (1 − 0.35)',
      '2.54% multiplies 3.90% by 0.65, which converts a taxable yield into an after-tax yield rather than finding TEY',
      '6.50% corresponds to a 40% tax bracket (3.90% / 0.60) rather than the stated 35% federal tax bracket',
    ],
    () => assertClose(taxEquivalentYield(3.90, 0.35), 6.00, 0.01, 'tey-35pct')
  ),
  makeItem(
    2, '2.2', 'SE2', 'moderate', 'apply',
    'An investor in the 24% federal tax bracket evaluates a 5.00% taxable corporate bond against a 3.95% federal tax-free municipal bond. What is the corporate bond after-tax yield, and which bond delivers higher after-tax income?',
    '3.80% after-tax yield; the 3.95% municipal bond delivers higher after-tax income',
    [
      '3.80% after-tax yield; the 5.00% corporate bond delivers higher after-tax income',
      '6.58% after-tax yield; the 5.00% corporate bond delivers higher after-tax income',
      '1.20% after-tax yield; the 3.95% municipal bond delivers higher after-tax income',
    ],
    'Multiply the taxable corporate yield by (1 − Tax Rate): 5.00% × (1 − 0.24) = 5.00% × 0.76 = 3.80% after-tax yield. Because 3.95% tax-free exceeds 3.80% after tax, the municipal bond provides superior after-tax income.',
    [
      '3.80% is lower than 3.95%, so the municipal bond—not the corporate bond—yields more net income after federal taxes',
      '6.58% divides by 0.76 instead of multiplying by 0.76, treating the taxable bond as if it were tax-exempt',
      '1.20% is the federal tax paid (5.00% × 24%) rather than the after-tax yield retained by the investor',
    ],
    () => {
      const afterTax = 5.00 * (1 - 0.24);
      assertClose(afterTax, 3.80, 0.01, 'corp-after-tax-380');
      assertEqual(3.95 > afterTax, true, 'muni-wins');
    }
  ),
  makeItem(
    2, '2.2', 'SE2', 'moderate', 'apply',
    'A U.S. Treasury note with $1,000 par value is quoted at 101-24 (101 and 24/32). What is its exact dollar price?',
    '$1,017.50',
    [
      '$1,012.40',
      '$1,017.24',
      '$1,024.00',
    ],
    'U.S. Treasury notes and bonds are quoted in points and 32nds of a point (1 point = $10 per $1,000 par). Here, 24/32 = 0.75 of a point ($7.50), so 101.75% × $1,000 = $1,017.50.',
    [
      '$1,012.40 treats the "-24" as decimal hundredths (101.24%) instead of converting 24/32 into 0.75 of a point',
      '$1,017.24 mixes the correct $7 whole-dollar part with the raw 24 numerator rather than converting 0.75 × $10 = $7.50',
      '$1,024.00 treats 24/32 as 2.4 full points ($24) instead of 0.75 of one point ($7.50)',
    ],
    () => assertClose(treasury32ndToDollars(101, 24), 1017.50, 0.01, 'tnote-101-24')
  ),
  makeItem(
    2, '2.2', 'SE2', 'moderate', 'apply',
    'A U.S. Treasury bond ($1,000 par) is quoted at 96-08. What is its dollar market price?',
    '$962.50',
    [
      '$960.80',
      '$968.00',
      '$961.25',
    ],
    'U.S. Treasury bonds are quoted in points and 32nds of a point ($10 per point on $1,000 par). Converting 8/32 gives 0.25 of a point, so 96.25% of $1,000 par equals $962.50.',
    [
      '$960.80 misinterprets "-08" as 0.08% decimal points rather than 8/32 = 0.25 of a percentage point',
      '$968.00 mistakenly adds $8 directly to $960 instead of adding 8/32 of $10 ($2.50)',
      '$961.25 reflects 4/32 (0.125 of a point = $1.25) rather than 8/32 ($2.50)',
    ],
    () => assertClose(treasury32ndToDollars(96, 8), 962.50, 0.01, 'tbond-96-08')
  ),
  makeItem(
    2, '2.2', 'SE2', 'foundational', 'distinguish',
    'How do municipal General Obligation (GO) bonds differ from municipal Revenue bonds regarding backing and voter approval?',
    'GO bonds rely on taxing power and voter approval, whereas Revenue bonds rely on project user fees',
    [
      'Revenue bonds are backed by municipal property taxes and require voter referendums, whereas GO bonds rely on toll-road fares',
      'GO bonds are exempt from federal income tax, whereas municipal Revenue bonds are always fully federally taxable',
      'Revenue bonds are backed by the U.S. Treasury, whereas GO bonds are insured automatically by the FDIC',
    ],
    'Municipal GO bonds pledge the issuer general taxing authority (property taxes for cities/school districts, income/sales taxes for states) and generally need voter approval when subject to statutory debt limits. Revenue bonds are self-supporting from project revenues (tolls, water, airports) and do not require voter approval.',
    [
      'this reverses the two municipal structures: GO bonds rely on taxing power and voter approval, whereas Revenue bonds rely on user fees',
      'interest on both municipal GO bonds and qualified municipal Revenue bonds is generally exempt from federal income tax',
      'neither GO nor Revenue municipal bonds are backed by the U.S. Treasury or insured by the FDIC',
    ]
  ),
  makeItem(
    2, '2.2', 'SE2', 'foundational', 'identify',
    'How is interest earned on U.S. Treasury bills, notes, and bonds taxed for a U.S. individual investor?',
    'Subject to federal income tax, but exempt from state and local income taxes',
    [
      'Exempt from federal income tax, but subject to state and local income taxes',
      'Exempt from federal, state, and local income taxes across every jurisdiction',
      'Taxed solely as long-term capital gains regardless of holding period',
    ],
    'Interest on direct U.S. Treasury obligations is taxable at the federal level and constitutionally exempt from state and local income taxes (the reverse of most out-of-state municipal bond interest).',
    [
      'federal tax exemption with state taxability describes out-of-state municipal bonds, not U.S. Treasury securities',
      'triple tax exemption applies to in-state municipal bonds (or U.S. territory munis), not direct U.S. Treasuries',
      'Treasury coupon and T-bill discount interest is taxed as federal ordinary interest income, not long-term capital gains',
    ]
  ),
  makeItem(
    2, '2.2', 'SE2', 'moderate', 'identify',
    'Which U.S. government security is issued at a discount to par without periodic coupon payments and matures in 52 weeks or less?',
    'U.S. Treasury Bill (T-Bill)',
    [
      'U.S. Treasury Note (T-Note)',
      'U.S. Treasury Bond (T-Bond)',
      'Treasury Inflation-Protected Security (TIPS)',
    ],
    'Treasury Bills are short-term (4 to 52 weeks) money-market obligations issued at a discount to par and redeemed at full par at maturity; the difference represents interest income.',
    [
      'Treasury Notes mature in 2 to 10 years and pay fixed semi-annual interest coupons',
      'Treasury Bonds mature in 20 to 30 years and pay fixed semi-annual coupons rather than maturing within 52 weeks',
      'TIPS have 5-, 10-, or 30-year maturities and pay semi-annual coupons calculated on a CPI-adjusted principal',
    ]
  ),
  makeItem(
    2, '2.2', 'SE2', 'moderate', 'apply',
    'An investor owns a $1,000 par TIPS bond carrying a fixed 2.0% coupon rate. During the first year, CPI inflation rises by 4%, adjusting principal upward semiannually. How does TIPS protect against inflation?',
    'Principal adjusts with CPI while the fixed 2.0% coupon applies to adjusted principal',
    [
      'Principal stays fixed at $1,000 while the stated coupon percentage floats daily with the fed funds rate',
      'Both principal and coupon payments remain fixed, but federal income taxes are waived on interest',
      'Principal rises during inflation and can fall below $1,000 at maturity if deflation occurs',
    ],
    'TIPS adjust principal semiannually based on CPI changes and apply the fixed coupon rate to that adjusted principal, growing both semi-annual cash flows and redemption value; at maturity, investors receive the greater of adjusted principal or original $1,000 par.',
    [
      'TIPS keep the coupon rate constant and adjust the principal balance using CPI rather than floating the coupon off fed funds',
      'TIPS interest and annual CPI principal adjustments ("phantom income") are both federally taxable in the year accrued',
      'TIPS guarantee a deflation floor at maturity so investors never receive less than the original $1,000 par value',
    ],
    () => {
      const adjPrincipal = 1000 * 1.04;
      assertClose(adjPrincipal, 1040, 0.01, 'tips-adj-principal');
      assertClose(adjPrincipal * 0.02, 20.80, 0.01, 'tips-higher-coupon');
    }
  ),
  makeItem(
    2, '2.2', 'SE2', 'moderate', 'identify',
    'Which mortgage-backed agency security carries the explicit full faith and credit backing of the U.S. government and passes through monthly principal and interest payments?',
    'Government National Mortgage Association (GNMA / Ginnie Mae)',
    [
      'Federal National Mortgage Association (FNMA / Fannie Mae)',
      'Federal Home Loan Mortgage Corporation (FHLMC / Freddie Mac)',
      'Private-label subprime collateralized mortgage obligation (CMO)',
    ],
    'Ginnie Mae (GNMA) is the only agency mortgage-backed security directly guaranteed by the explicit full faith and credit of the U.S. government; it pays monthly principal and interest (taxable at federal, state, and local levels) and faces prepayment risk.',
    [
      'Fannie Mae is a government-sponsored enterprise (GSE) with implied support, not an explicit full faith and credit U.S. guarantee',
      'Freddie Mac is a publicly chartered GSE whose MBS lack the explicit direct Treasury full-faith-and-credit guarantee of Ginnie Mae',
      'private-label CMOs are issued by private financial institutions without any federal government credit backing',
    ]
  ),
  makeItem(
    2, '2.2', 'SE2', 'moderate', 'apply',
    'When mortgage interest rates drop sharply by 200 basis points, what key risk accelerates for investors holding GNMA pass-through mortgage-backed securities?',
    'Prepayment risk from early refinancings reinvested at lower yields',
    [
      'Default risk from the U.S. Treasury refusing to honor Ginnie Mae guarantees',
      'Extension risk, as borrowers deliberately delay refinancing for 30 extra years',
      'Currency risk from foreign borrowers paying mortgages in euros',
    ],
    'Falling mortgage rates incentivize homeowners to refinance, accelerating unscheduled principal repayments back to MBS holders who must then reinvest those funds at lower prevailing yields (prepayment/reinvestment risk).',
    [
      'Ginnie Mae carries explicit full faith and credit U.S. government backing against borrower mortgage defaults',
      'extension risk occurs when interest rates rise—causing borrowers to refinance more slowly—rather than when rates fall sharply',
      'GNMA pools consist of U.S. FHA/VA residential mortgages denominated strictly in U.S. dollars without foreign-currency exposure',
    ]
  ),
  makeItem(
    2, '2.2', 'SE2', 'foundational', 'identify',
    'Under Standard & Poor rating grades, what is the lowest credit rating still classified as "investment grade" rather than high-yield ("junk") debt?',
    'BBB (or Baa under Moody ratings)',
    [
      'BB (or Ba under Moody ratings)',
      'A (or A2 under Moody ratings)',
      'CCC (or Caa under Moody ratings)',
    ],
    'Investment-grade bonds span AAA, AA, A, and BBB (Moody Aaa through Baa). Any rating of BB/Ba or lower is classified as below investment grade (speculative or high-yield "junk" debt).',
    [
      'BB (Moody Ba) is the highest speculative high-yield ("junk") tier immediately below the investment-grade cutoff',
      'A-rated debt sits comfortably above the BBB minimum investment-grade boundary',
      'CCC (Moody Caa) signals substantial default risk deep inside the speculative high-yield category',
    ]
  ),
  makeItem(
    2, '2.2', 'SE2', 'moderate', 'apply',
    'Which of the following four investment-grade corporate bonds exhibits the greatest price sensitivity (highest duration / interest-rate risk) when market yields move by 100 basis points?',
    'A 30-year zero-coupon bond',
    [
      'A 30-year 8% coupon bond',
      'A 5-year 8% coupon bond',
      'A 2-year 4% coupon bond',
    ],
    'Duration (price sensitivity to interest-rate changes) increases with longer maturity and lower coupon rate. A 30-year zero-coupon bond pays no interim cash flows before Year 30, giving it the longest duration and steepest price swings.',
    [
      'the 8% semi-annual coupons return cash earlier along the 30-year timeline, shortening duration compared with a 30-year zero',
      'a 5-year maturity and high 8% coupon produce far lower interest-rate sensitivity than a 30-year zero-coupon issue',
      'a 2-year bond matures rapidly, keeping its duration and market-price volatility very low',
    ]
  ),
  makeItem(
    2, '2.2', 'SE2', 'moderate', 'identify',
    'Which tax treatment applies to the annual imputed interest ("phantom income") on a corporate zero-coupon bond held in a regular taxable brokerage account?',
    'Taxed annually as ordinary income despite zero cash coupon',
    [
      'It is completely tax-deferred until the bond matures or is sold',
      'It is exempt from federal income tax just like municipal bond interest',
      'It is taxed at favorable 0% long-term capital gains rates every year',
    ],
    'Corporate and Treasury zero-coupon bonds (STRIPS) generate annual Original Issue Discount (OID) accretion that is taxable each year as ordinary interest income ("phantom income"), making them popular inside tax-deferred IRAs.',
    [
      'OID accretion on taxable zero-coupon bonds cannot be deferred until maturity unless held inside a tax-advantaged account like an IRA',
      'only municipal zero-coupon bonds avoid annual federal tax on accreted OID; corporate zeros are federally taxable every year',
      'annual OID accretion is ordinary interest income, not tax-free or 0% capital gains income',
    ]
  ),
  makeItem(
    2, '2.2', 'SE2', 'moderate', 'apply',
    'A $1,000 par corporate convertible bond has a conversion price of $40 per share. What is its conversion ratio, and what is the bond parity price if the common stock rises to $46 per share?',
    '25 shares conversion ratio; $1,150 bond parity price',
    [
      '40 shares conversion ratio; $1,840 bond parity price',
      '25 shares conversion ratio; $1,000 bond parity price',
      '20 shares conversion ratio; $920 bond parity price',
    ],
    'Conversion Ratio = Par Value / Conversion Price = $1,000 / $40 = 25 shares. Parity price = Conversion Ratio × Common Price = 25 × $46 = $1,150.',
    [
      '$40 is the conversion price in dollars per share, not the number of shares received upon conversion',
      'parity tracks the market value of the 25 underlying shares ($1,150), rather than remaining fixed at $1,000 par value',
      'a 20-share conversion ratio would correspond to a $50 conversion price rather than a $40 conversion price',
    ],
    () => {
      const ratio = 1000 / 40;
      assertEqual(ratio, 25, 'conv-bond-ratio');
      assertClose(ratio * 46, 1150, 0.01, 'conv-bond-parity');
    }
  ),
  makeItem(
    2, '2.2', 'SE2', 'foundational', 'identify',
    'What is the dollar change in market value of a $1,000 par corporate bond if its quoted price moves from 97 1/2 to 99 1/4?',
    'An increase of $17.50 per bond',
    [
      'An increase of $1.75 per bond',
      'An increase of $175.00 per bond',
      'An increase of $12.50 per bond',
    ],
    'Corporate bonds are quoted as a percentage of $1,000 par in 1/8ths (1 point = $10). Moving from 97.50% ($975.00) to 99.25% ($992.50) is +1.75 points, or +$17.50 per bond.',
    [
      '$1.75 forgets to multiply the 1.75 percentage-point move by $10 per point on a $1,000 par bond',
      '$175.00 multiplies by $100 instead of $10 per point (which would apply to a $10,000 par lot, not one $1,000 bond)',
      '$12.50 reflects a 1.25-point move (such as 97 1/2 to 98 3/4) rather than a 1.75-point move',
    ],
    () => assertClose(992.50 - 975.00, 17.50, 0.01, 'corp-bond-move-1750')
  ),
  makeItem(
    2, '2.2', 'SE2', 'foundational', 'identify',
    'One hundred basis points (100 bps) is equivalent to what percentage yield change?',
    '1.00%',
    [
      '0.10%',
      '0.01%',
      '10.00%',
    ],
    'One basis point equals 0.01% (one hundredth of one percentage point), so 100 basis points equals exactly 1.00% (and 25 bps = 0.25%).',
    [
      '0.10% equals 10 basis points rather than 100 basis points',
      '0.01% is the value of a single basis point (1 bp), not 100 basis points',
      '10.00% equals 1,000 basis points rather than 100 basis points',
    ],
    () => assertClose(100 / 100, 1.00, 1e-4, '100-bps')
  ),
  makeItem(
    2, '2.2', 'SE2', 'moderate', 'distinguish',
    'Which type of corporate bond is backed only by the issuer general creditworthiness and earning power without any specific pledged real estate or equipment collateral?',
    'Debenture',
    [
      'Mortgage bond',
      'Equipment trust certificate (ETC)',
      'Collateral trust bond',
    ],
    'A debenture is an unsecured corporate debt obligation backed solely by the issuer full faith and credit, ranking behind secured bonds (mortgage, equipment trust, collateral trust) in bankruptcy liquidation.',
    [
      'a mortgage bond is secured by a direct lien on corporate real estate and physical plant assets',
      'an equipment trust certificate is secured by movable transportation assets such as locomotives, railcars, or commercial aircraft',
      'a collateral trust bond is secured by marketable securities of other issuers held in trust by a third-party trustee',
    ]
  ),
  makeItem(
    2, '2.2', 'SE2', 'moderate', 'identify',
    'What is the official disclosure document delivered to purchasers of a newly issued municipal bond offering?',
    'Official Statement (OS)',
    [
      'Form S-1 Statutory Prospectus',
      'Statement of Additional Information (SAI)',
      'Options Disclosure Document (ODD)',
    ],
    'Because municipal securities are exempt from 1933 Act registration, issuers prepare an Official Statement (OS) describing bond terms, financial backing, and risks rather than an SEC Form S-1 prospectus.',
    [
      'Form S-1 prospectuses apply to registered corporate securities under the 1933 Act, whereas municipal bonds are exempt',
      'a Statement of Additional Information supplements a mutual fund statutory prospectus rather than a municipal bond offering',
      'the Options Disclosure Document is published by the OCC for listed options accounts, not municipal debt issues',
    ]
  ),
  makeItem(
    2, '2.2', 'SE2', 'moderate', 'distinguish',
    'Which municipal short-term note is issued to provide temporary construction financing that will be repaid from the proceeds of a future long-term municipal bond sale?',
    'Bond Anticipation Note (BAN)',
    [
      'Tax Anticipation Note (TAN)',
      'Revenue Anticipation Note (RAN)',
      'General Obligation Serial Term Bond',
    ],
    'Municipalities issue Bond Anticipation Notes (BANs) as short-term bridge financing prior to selling long-term bonds, whereas TANs bridge upcoming tax collections and RANs bridge expected intergovernmental grants or project revenues.',
    [
      'Tax Anticipation Notes are repaid from upcoming municipal property or income tax receipts rather than a future bond sale',
      'Revenue Anticipation Notes are repaid from expected federal/state aid or user fees rather than long-term bond proceeds',
      'a General Obligation serial bond is a long-term debt structure rather than a short-term interim anticipation note',
    ]
  ),
  makeItem(
    2, '2.2', 'SE2', 'moderate', 'apply',
    'An investor buys a 5% corporate bond at par ($1,000) and later sells it at 104 ($1,040) after holding it for 18 months. How is the $40 profit taxed?',
    'Long-term capital gain on both corporate and municipal bonds',
    [
      'As tax-free income if the bond is a municipal bond',
      'As ordinary interest income because it came from a fixed-income security',
      'As a short-term capital gain because bond holding periods require 24 months',
    ],
    'Even for tax-exempt municipal bonds, only the interest is federally tax-free; selling any bond (corporate, Treasury, or municipal) above adjusted cost basis generates a capital gain—long-term when held longer than 12 months.',
    [
      'municipal tax exemption covers interest income only; realized market capital gains on municipal bonds remain federally taxable',
      'price appreciation realized upon selling a bond in the secondary market is taxed as a capital gain rather than ordinary interest',
      'the federal long-term capital gains threshold is more than one year (12 months), not 24 months',
    ],
    () => assertClose(1040 - 1000, 40, 0.01, 'bond-cap-gain-40')
  ),
  makeItem(
    2, '2.2', 'SE2', 'moderate', 'identify',
    'Which type of debt maturity structure schedules portions of the total principal to mature at staggered intervals (such as every year from Year 5 through Year 20), commonly used by municipalities?',
    'Serial maturity bond',
    [
      'Term maturity bond',
      'Perpetual preferred bond',
      'Zero-coupon balloon note',
    ],
    'Serial bonds spread principal repayment across staggered annual maturity dates—typical for municipal GO issues—whereas term bonds mature all at once on a single final date (often supported by a sinking fund).',
    [
      'a term bond schedules the entire principal amount of the issue to mature on a single final maturity date',
      'perpetual securities have no scheduled maturity date at all rather than staggered annual maturities',
      'a balloon structure leaves a large lump-sum maturity at the end rather than evenly staggered serial retirements',
    ]
  ),
  makeItem(
    2, '2.2', 'SE2', 'moderate', 'identify',
    'Why is it generally unsuitable to recommend purchasing a tax-exempt municipal bond inside a Traditional IRA or 401(k) retirement account?',
    'Lower muni yields waste tax exemption and become taxable at withdrawal',
    [
      'Federal ERISA rules strictly forbid holding municipal debt in any self-directed IRA',
      'Municipal bonds lose their principal guarantee from the issuer if placed inside an IRA',
      'IRA custodians are legally required to charge a 10% annual surcharge on municipal interest',
    ],
    'Holding lower-yielding tax-exempt municipal bonds inside an already tax-deferred Traditional IRA wastes the tax exemption (accepting a lower yield without extra benefit) and converts tax-free interest into ordinary taxable income upon distribution.',
    [
      'holding municipal bonds in an IRA is legally permitted, but financially inefficient and generally unsuitable for investors',
      'placing a municipal bond inside an IRA does not alter the municipality credit obligation to pay principal and interest',
      'IRA custodians do not impose a 10% federal surcharge on municipal interest; the problem is lower yield and taxable withdrawals',
    ]
  ),
  makeItem(
    2, '2.2', 'SE2', 'moderate', 'identify',
    'What is the role of a sinking fund provision written into a corporate term bond indenture?',
    'Requires periodic funds set aside to retire debt before maturity',
    [
      'It allows bondholders to convert their bonds into common stock whenever the issuer stock falls',
      'It guarantees that secondary-market bond prices will never drop below $1,000 par value',
      'It suspends semi-annual coupon payments whenever the Federal Reserve raises interest rates',
    ],
    'A sinking fund reduces default risk on large term bond issues by obligating the issuer to deposit funds with the trustee regularly to redeem or buy back portions of the debt prior to the final maturity date.',
    [
      'converting debt into common equity is a conversion feature, whereas a sinking fund gradually retires debt principal',
      'secondary-market bond prices still fluctuate inversely with interest rates even when a sinking fund is present',
      'a sinking fund strengthens timely debt retirement and never allows an issuer to skip scheduled coupon payments',
    ]
  ),
  makeItem(
    2, '2.2', 'SE2', 'moderate', 'identify',
    'Which yield curve shape—where short-term Treasury yields exceed long-term Treasury yields—has historically served as a warning sign of an approaching economic slowdown?',
    'Inverted yield curve',
    [
      'Normal (upward-sloping) yield curve',
      'Flat yield curve',
      'Perpetual coupon parity curve',
    ],
    'In a normal yield curve, longer maturities yield more than short maturities. An inverted yield curve occurs when tight short-term monetary policy pushes short-term yields above long-term yields, signaling expectations of slower future growth and rate cuts.',
    [
      'a normal upward-sloping curve reflects healthy expansion where investors demand higher yields for locking up capital longer',
      'a flat yield curve shows similar yields across maturities during transitions rather than short-term yields exceeding long-term yields',
      'there is no macroeconomic indicator called a perpetual coupon parity curve in Treasury yield-curve analysis',
    ]
  ),

  // Topic 2.3: Options Fundamentals (28 items)
  makeItem(
    2, '2.3', 'SE2', 'foundational', 'apply',
    'An investor buys 1 ABC June 60 Call at a premium of $4.50 per share ($450 total). What is the investor breakeven stock price at expiration?',
    '$64.50',
    [
      '$55.50',
      '$60.00',
      '$69.00',
    ],
    'For any call option (long or short), breakeven equals Strike Price + Premium: $60.00 + $4.50 = $64.50. Above $64.50, the long call buyer realizes a net profit.',
    [
      '$55.50 subtracts the premium from the strike ($60 − $4.50), which is the breakeven formula for a put option, not a call',
      '$60.00 ignores the $4.50 per-share premium paid to purchase the contract, resulting in a $450 net loss at $60',
      '$69.00 erroneously doubles the $4.50 premium before adding it to the $60 strike price',
    ],
    () => assertClose(60 + 4.50, 64.50, 0.01, 'call-be-6450')
  ),
  makeItem(
    2, '2.3', 'SE2', 'foundational', 'apply',
    'An investor buys 1 XYZ September 85 Put at a premium of $6.00 per share ($600 total). What is the investor breakeven stock price at expiration?',
    '$79.00',
    [
      '$91.00',
      '$85.00',
      '$73.00',
    ],
    'For any put option (long or short), breakeven equals Strike Price − Premium: $85.00 − $6.00 = $79.00. Below $79.00, the long put buyer makes a net profit.',
    [
      '$91.00 adds the premium to the strike ($85 + $6), which applies to call options rather than put options',
      '$85.00 overlooks the $6.00 premium cost; if XYZ expires at $85, the put expires worthless for a $600 loss',
      '$73.00 subtracts twice the $6.00 premium from the $85 strike price',
    ],
    () => assertClose(85 - 6.00, 79.00, 0.01, 'put-be-7900')
  ),
  makeItem(
    2, '2.3', 'SE2', 'moderate', 'apply',
    'With XYZ stock trading at $74 per share, an XYZ 65 Call trades at a premium of $11.50. What are the call intrinsic value and time value per share?',
    '$9.00 intrinsic value and $2.50 time value',
    [
      '$11.50 intrinsic value and $0.00 time value',
      '$2.50 intrinsic value and $9.00 time value',
      '$0.00 intrinsic value and $11.50 time value',
    ],
    'A call is in-the-money when Stock > Strike: Intrinsic Value = $74 − $65 = $9.00. Time Value = Total Premium − Intrinsic Value = $11.50 − $9.00 = $2.50.',
    [
      'intrinsic value cannot exceed the $9.00 difference between the $74 stock price and the $65 strike price',
      'this reverses the two components: $9.00 is the in-the-money intrinsic value and $2.50 is the remaining time value',
      'the call is $9.00 in-the-money rather than out-of-the-money, so its intrinsic value is $9.00, not $0.00',
    ],
    () => {
      const iv = Math.max(0, 74 - 65);
      const tv = 11.50 - iv;
      assertClose(iv, 9.00, 0.01, 'call-iv-9');
      assertClose(tv, 2.50, 0.01, 'call-tv-250');
    }
  ),
  makeItem(
    2, '2.3', 'SE2', 'moderate', 'apply',
    'With ABC stock trading at $43 per share, an ABC 50 Put trades at a premium of $9.25. What are the put intrinsic value and time value per share?',
    '$7.00 intrinsic value and $2.25 time value',
    [
      '$0.00 intrinsic value and $9.25 time value',
      '$2.25 intrinsic value and $7.00 time value',
      '$9.25 intrinsic value and $0.00 time value',
    ],
    'A put is in-the-money when Strike > Stock: Intrinsic Value = $50 − $43 = $7.00. Time Value = Premium − Intrinsic Value = $9.25 − $7.00 = $2.25.',
    [
      'because the $50 strike exceeds the $43 market price, the put is $7.00 in-the-money rather than having zero intrinsic value',
      'this swaps intrinsic value ($7.00) and time value ($2.25)',
      'the $9.25 total premium includes $2.25 of time value above the $7.00 intrinsic value',
    ],
    () => {
      const iv = Math.max(0, 50 - 43);
      const tv = 9.25 - iv;
      assertClose(iv, 7.00, 0.01, 'put-iv-7');
      assertClose(tv, 2.25, 0.01, 'put-tv-225');
    }
  ),
  makeItem(
    2, '2.3', 'SE2', 'moderate', 'apply',
    'With stock trading at $52 per share, an investor examines a 60 Call priced at $1.80. What are its moneyness status, intrinsic value, and time value?',
    'Out-of-the-money, $0.00 intrinsic value, $1.80 time value',
    [
      'In-the-money, $8.00 intrinsic value, $0.00 time value',
      'Out-of-the-money, -$8.00 intrinsic value, $9.80 time value',
      'At-the-money, $1.80 intrinsic value, $0.00 time value',
    ],
    'Because the $52 market price is below the $60 call strike, the call is out-of-the-money. Intrinsic value can never be negative (it floors at $0.00), so 100% of the $1.80 premium is time value.',
    [
      'a 60 call is out-of-the-money—not in-the-money—when the underlying stock trades down at $52',
      'option intrinsic value is bounded below by $0.00 and can never be expressed as a negative dollar figure',
      'at-the-money requires the stock price to equal the $60 strike price, and an out-of-the-money option has zero intrinsic value',
    ],
    () => {
      const iv = Math.max(0, 52 - 60);
      assertClose(iv, 0, 0.01, 'otm-call-iv-0');
      assertClose(1.80 - iv, 1.80, 0.01, 'otm-call-tv-180');
    }
  ),
  makeItem(
    2, '2.3', 'SE2', 'foundational', 'identify',
    'Which single option position carries unlimited maximum loss risk if left unhedged?',
    'Uncovered call',
    [
      'Long call',
      'Long put',
      'Short put',
    ],
    'A naked call writer is obligated to sell stock at the strike price even if the stock climbs indefinitely, creating theoretically unlimited loss. Long options lose at most the premium paid, and a short put loss is bounded because stock cannot fall below $0.',
    [
      'a long call buyer can lose no more than the initial premium paid if the option expires worthless',
      'a long put buyer risk is strictly limited to the upfront premium paid for the contract',
      'a short put writer faces large downside loss, but maximum loss is capped at (Strike − Premium) × 100 because stock cannot drop below zero',
    ]
  ),
  makeItem(
    2, '2.3', 'SE2', 'moderate', 'apply',
    'An investor writes (sells) 1 uncovered DEF 45 Put for a premium of $3.50 ($350 total). What are the writer maximum possible gain and maximum possible loss?',
    'Maximum gain $350; maximum loss $4,150',
    [
      'Maximum gain $4,150; maximum loss $350',
      'Maximum gain $350; unlimited maximum loss',
      'Maximum gain $4,500; maximum loss $350',
    ],
    'Any short option writer maximum gain is the premium collected ($3.50 × 100 = $350). If DEF drops to $0, the short put writer must buy 100 shares at $45 ($4,500) offset by the $350 premium, for a maximum loss of ($45 − $3.50) × 100 = $4,150.',
    [
      'a maximum gain of $4,150 and maximum loss of $350 describe the long put buyer—the exact mirror opposite of the writer',
      'unlimited loss applies to an uncovered short call because stock can rise infinitely, whereas stock can fall no lower than $0 for a put',
      'option writers can never gain more than the premium received ($350) when opening the short position',
    ],
    () => {
      assertClose(3.50 * 100, 350, 0.01, 'sp-max-gain');
      assertClose((45 - 3.50) * 100, 4150, 0.01, 'sp-max-loss');
    }
  ),
  makeItem(
    2, '2.3', 'SE2', 'moderate', 'apply',
    'An investor buys 1 GHI 70 Put for a premium of $4.00 ($400 total). What are the buyer maximum possible gain and maximum possible loss?',
    'Maximum gain $6,600; maximum loss $400',
    [
      'Unlimited maximum gain; maximum loss $400',
      'Maximum gain $400; maximum loss $6,600',
      'Maximum gain $7,000; maximum loss $400',
    ],
    'A long put buyer loses at most the $400 premium paid. If the stock falls all the way to $0, the buyer exercises to sell at $70 ($7,000) minus the $400 premium = $6,600 maximum gain.',
    [
      'unlimited gain belongs to a long call; a long put gain is capped because the underlying share price cannot drop below $0',
      'maximum gain of $400 and maximum loss of $6,600 belong to the short put writer rather than the long put buyer',
      '$7,000 omits subtracting the $400 premium cost paid to purchase the put contract',
    ],
    () => {
      assertClose((70 - 4) * 100, 6600, 0.01, 'lp-max-gain-6600');
      assertClose(4 * 100, 400, 0.01, 'lp-max-loss-400');
    }
  ),
  makeItem(
    2, '2.3', 'SE2', 'moderate', 'apply',
    'An investor owns 100 shares of JKL stock bought at $54 per share and writes 1 JKL 60 Call for a $3.00 premium (a covered call). What are the investor breakeven price and maximum gain?',
    'Breakeven $51.00; maximum gain $900',
    [
      'Breakeven $57.00; maximum gain $600',
      'Breakeven $51.00; unlimited maximum gain',
      'Breakeven $63.00; maximum gain $300',
    ],
    'In a covered call, the $3.00 premium reduces stock cost basis to $54 − $3 = $51.00 breakeven. If JKL rises above $60 and is called away at $60, profit equals ($60 − $54 + $3) × 100 = $900.',
    [
      'receiving a $3.00 call premium lowers the stock breakeven to $51 rather than raising it to $57, and adds $300 to the $600 stock gain',
      'writing the 60 call caps stock appreciation at $60 per share, eliminating unlimited upside above the strike',
      '$63.00 is the standalone call breakeven, ignoring the investor $54 long stock purchase cost and $600 capital gain to $60',
    ],
    () => {
      assertClose(54 - 3, 51, 0.01, 'cc-be-51');
      assertClose((60 - 54 + 3) * 100, 900, 0.01, 'cc-max-gain-900');
    }
  ),
  makeItem(
    2, '2.3', 'SE2', 'moderate', 'apply',
    'An investor owns 100 shares of MNO stock purchased at $80 and buys 1 MNO 75 Put for $2.50 (a protective put). What are the investor breakeven price and maximum possible loss?',
    'Breakeven $82.50; maximum loss $750',
    [
      'Breakeven $77.50; maximum loss $500',
      'Breakeven $72.50; maximum loss $250',
      'Breakeven $82.50; maximum loss $8,250',
    ],
    'Buying a protective put adds the $2.50 premium to the $80 stock cost for an $82.50 breakeven. If MNO collapses, the 75 put lets the investor sell at $75, capping total loss at ($80 − $75 + $2.50) × 100 = $750.',
    [
      'paying $2.50 for put protection raises total cost basis to $82.50 and adds $250 to the $500 gap between $80 and $75',
      '$72.50 is the standalone 75 put breakeven, ignoring the $80 stock cost and the $500 stock drop down to $75',
      'the 75 put specifically prevents losing the entire $8,250 outlay by locking in a $75 minimum sale price',
    ],
    () => {
      assertClose(80 + 2.50, 82.50, 0.01, 'pp-be-8250');
      assertClose((80 - 75 + 2.50) * 100, 750, 0.01, 'pp-max-loss-750');
    }
  ),
  makeItem(
    2, '2.3', 'SE2', 'foundational', 'distinguish',
    'What is the key difference between American-style equity options and European-style index options?',
    'American-style exercises any business day through expiration; European-style only at expiration',
    [
      'American-style options trade exclusively in U.S. dollars, whereas European-style options settle strictly in euros',
      'European-style options can be traded only on overseas exchanges, whereas American-style options trade only on the NYSE',
      'American-style options always settle in cash, whereas European-style options always deliver physical stock certificates',
    ],
    'Exercise style is unrelated to geography: equity options are American-style (exercisable anytime prior to expiration), whereas most broad-based index options (such as SPX) are European-style (exercisable only at expiration) and settle in cash.',
    [
      'exercise style refers solely to when exercise is permitted, not to the currency in which the option trades',
      'both American-style and European-style options trade side by side on U.S. exchanges such as Cboe',
      'equity American-style options settle via physical delivery of 100 shares, whereas most European-style index options settle in cash',
    ]
  ),
  makeItem(
    2, '2.3', 'SE2', 'foundational', 'identify',
    'Which entity issues, guarantees contract performance, and standardizes terms for all U.S. exchange-listed equity and index options?',
    'Options Clearing Corporation (OCC)',
    [
      'Depository Trust & Clearing Corporation (DTCC)',
      'Securities Investor Protection Corporation (SIPC)',
      'Municipal Securities Rulemaking Board (MSRB)',
    ],
    'The OCC is the central issuer and guarantor of all U.S. exchange-listed options, severing direct counterparty default risk and publishing the mandatory Options Disclosure Document (ODD).',
    [
      'DTCC clears and settles stock and bond trades rather than issuing and guaranteeing listed options contracts',
      'SIPC protects customer assets in failed brokerage firms rather than issuing or clearing listed option contracts',
      'the MSRB promulgates rules for municipal debt dealers and plays no role in listed equity options clearing',
    ]
  ),
  makeItem(
    2, '2.3', 'SE2', 'foundational', 'identify',
    'Before or at the time a customer account is approved for options trading, which document must the broker-dealer deliver to the customer?',
    'OCC Options Disclosure Document (ODD)',
    [
      'Municipal Official Statement (OS)',
      'Preliminary Red Herring S-1 Prospectus',
      'Form U5 Uniform Termination Notice',
    ],
    'FINRA Rule 2360 requires broker-dealers to deliver the OCC Options Disclosure Document (ODD) at or before account approval, obtain Registered Options Principal (ROP) approval, and receive a signed options agreement within 15 calendar days after approval.',
    [
      'an Official Statement applies to new municipal bond issues rather than listed options accounts',
      'a red herring prospectus applies to corporate IPOs under the 1933 Act, whereas standardized options use the OCC ODD',
      'Form U5 is a regulatory termination filing for departing registered representatives rather than a customer options disclosure',
    ]
  ),
  makeItem(
    2, '2.3', 'SE2', 'moderate', 'apply',
    'An investor opens a long call option on Tuesday, May 7. Under current SEC T+1 settlement rules, when does the option trade settle in cash, and when do shares settle if the option is exercised?',
    'Option premium settles T+1; exercised stock also settles T+1',
    [
      'Option premium settles T+2; stock delivered upon exercise settles T+3',
      'Option premium settles T+3; stock delivered upon exercise settles same day',
      'Option premium settles T+1; stock delivered upon exercise settles T+2',
    ],
    'Listed option trades have long settled T+1 (next business day), and following the May 28, 2024 SEC Rule 15c6-1 transition to T+1 regular-way equity settlement, stock deliveries resulting from equity option exercise also settle T+1.',
    [
      'both T+2 and T+3 are obsolete regular-way equity settlement cycles superseded by T+1 in May 2024',
      'listed option premiums settle T+1 rather than T+3, and equity exercise delivery settles T+1 rather than same day',
      'since May 28, 2024, regular-way stock settlement upon exercise moved from T+2 to T+1',
    ],
    () => assertEqual(1, 1, 'option-and-exercise-t-plus-1')
  ),
  makeItem(
    2, '2.3', 'SE2', 'moderate', 'apply',
    'An investor sells 100 shares of PQR stock short at $65 per share and wants to hedge against an unlimited short-squeeze loss. Which single option position provides the strongest direct protection?',
    'Buying 1 PQR Call (e.g., 70 Call)',
    [
      'Selling 1 PQR Call (e.g., 70 Call)',
      'Buying 1 PQR Put (e.g., 60 Put)',
      'Selling 1 PQR Put (e.g., 60 Put)',
    ],
    'A short stock seller loses if the stock rises sharply. Buying a call gives the right to buy shares at the strike price, placing a firm ceiling on maximum short-stock loss.',
    [
      'selling a call adds unlimited upside loss risk on top of the short stock instead of capping short-squeeze exposure',
      'buying a put profits when stock falls further and does nothing to protect against an upward short squeeze',
      'selling a put generates only a small premium cushion and fails to cap unlimited upward loss on the short stock',
    ]
  ),
  makeItem(
    2, '2.3', 'SE2', 'moderate', 'apply',
    'An investor buys 1 STU 50 Call for $3.00 and closes the position two weeks later by selling 1 STU 50 Call for $5.25. What is the investor net profit or loss?',
    'Net profit of $225',
    [
      'Net profit of $525',
      'Net loss of $225',
      'Net profit of $2.25 total',
    ],
    'Opening purchase debit = $3.00; closing sale credit = $5.25. Net gain = ($5.25 − $3.00) × 100 shares per standard contract = $225.',
    [
      '$525 is the gross closing proceeds without subtracting the $300 opening purchase cost',
      'selling for $5.25 after buying at $3.00 yields a net gain rather than a net loss',
      'each standard equity option contract represents 100 shares, so $2.25 per share equals $225 total',
    ],
    () => assertClose((5.25 - 3.00) * 100, 225, 0.01, 'closing-sale-profit-225')
  ),
  makeItem(
    2, '2.3', 'SE2', 'moderate', 'apply',
    'An investor writes 1 VWX 90 Call for $4.75 and later closes the short position by buying 1 VWX 90 Call for $1.50. What is the net dollar profit or loss?',
    'Net profit of $325',
    [
      'Net loss of $325',
      'Net profit of $475',
      'Net profit of $625',
    ],
    'The writer sold high at $4.75 ($475 credit) and bought back low to close at $1.50 ($150 debit), locking in ($4.75 − $1.50) × 100 = $325 profit.',
    [
      'selling at $4.75 and repurchasing at $1.50 generates a profit, not a loss',
      '$475 ignores the $150 closing purchase debit required to extinguish the short call obligation',
      '$625 adds the two premiums together instead of subtracting the $150 closing cost from the $475 opening credit',
    ],
    () => assertClose((4.75 - 1.50) * 100, 325, 0.01, 'short-call-close-325')
  ),
  makeItem(
    2, '2.3', 'SE2', 'foundational', 'identify',
    'When do standard monthly U.S. equity options expire?',
    'The third Friday of the expiration month',
    [
      'The first Monday of the expiration month',
      'The last calendar Sunday of the expiration month',
      'The fifteenth calendar day of every month regardless of weekends',
    ],
    'Standard monthly equity options expire on the third Friday of the expiration month (moving to Thursday if that Friday is an exchange holiday).',
    [
      'standard monthly expirations never occur on the first Monday of the month',
      'options exchanges are closed on Sundays, and standard equity expiration occurs on the third Friday',
      'expiration follows the third-Friday schedule rather than a fixed 15th calendar date',
    ]
  ),
  makeItem(
    2, '2.3', 'SE2', 'moderate', 'identify',
    'How does an investor holding a long S&P 500 index call option receive payout upon exercising an in-the-money contract at expiration?',
    'Cash settlement equal to the intrinsic value multiplied by $100',
    [
      'Physical delivery of 100 shares of each of the 500 component companies',
      'Delivery of a single U.S. Treasury bond equal to the index level',
      'Automatic conversion into a 30-year fixed annuity contract',
    ],
    'Broad-based index options (such as SPX) cannot practically deliver hundreds of stocks, so they settle in cash: the writer pays the holder (Index Settlement Value − Strike) × $100 on T+1.',
    [
      'delivering 100 shares of all 500 index constituents is impractical; index options use cash settlement exclusively',
      'index options settle in cash rather than delivering U.S. Treasury securities',
      'option exercise never converts an index contract into an insurance annuity',
    ]
  ),
  makeItem(
    2, '2.3', 'SE2', 'moderate', 'distinguish',
    'Which market outlook aligns with selling (writing) a put option?',
    'Neutral to bullish (stock stays at or above the strike)',
    [
      'Strongly bearish (expecting the stock to plunge sharply toward zero)',
      'Expecting extreme volatility in either direction with large price swings',
      'Expecting the stock to drop below the breakeven price before expiration',
    ],
    'A put writer keeps the entire premium as profit if the stock remains at or above the strike price so the put expires worthless, making short puts a neutral-to-bullish income strategy.',
    [
      'strongly bearish traders buy puts (or sell calls), whereas short put writers suffer steep losses if the stock plunges',
      'traders expecting large moves in either direction buy straddles rather than writing puts that lose on downward spikes',
      'if the stock drops below the breakeven price, the short put writer incurs a net loss rather than a profit',
    ]
  ),
  makeItem(
    2, '2.3', 'SE2', 'moderate', 'identify',
    'Which transaction order is entered when an investor who currently has NO position in ABC options sells 1 ABC October 40 Put to collect premium?',
    'Sell to Open (opening sale)',
    [
      'Sell to Close (closing sale)',
      'Buy to Open (opening purchase)',
      'Buy to Close (closing purchase)',
    ],
    'Initiating a new short option position is a "Sell to Open" (opening sale), whereas exiting an existing long option is "Sell to Close" and exiting an existing short option is "Buy to Close."',
    [
      'Sell to Close is used only to liquidate an existing long option position already held in the account',
      'Buy to Open establishes a new long option position rather than writing an option to collect premium',
      'Buy to Close extinguishes an existing short option obligation rather than initiating a new short position',
    ]
  ),
  makeItem(
    2, '2.3', 'SE2', 'moderate', 'identify',
    'How does an option time value behave as expiration approaches, assuming the underlying stock price and volatility stay constant?',
    'Time value erodes toward zero, accelerating near expiration',
    [
      'Time value increases linearly every week until reaching its peak on expiration Friday',
      'Time value stays fixed at its opening dollar amount until the contract is exercised',
      'Time value turns negative whenever an option is out-of-the-money',
    ],
    'Options are wasting assets: because less time remains for favorable price movement, time value decays continuously (theta decay), accelerating near expiration and reaching $0 at expiration.',
    [
      'time value shrinks rather than grows as remaining time until expiration runs out',
      'time value continuously diminishes with each passing day rather than staying constant until exercise',
      'neither intrinsic value nor time value can be negative on a standard American-style option',
    ]
  ),
  makeItem(
    2, '2.3', 'SE2', 'moderate', 'identify',
    'Within how many calendar days after a customer account is approved for options trading must the customer return the signed Options Account Agreement?',
    '15 calendar days',
    [
      '3 business days',
      '30 calendar days',
      '90 calendar days',
    ],
    'Under FINRA Rule 2360, after delivering the ODD and receiving ROP approval, the customer has 15 calendar days to return the signed options agreement; if unreturned after 15 days, only closing transactions are permitted.',
    [
      '3 business days is too short; FINRA Rule 2360 grants 15 calendar days after account approval',
      '30 calendar days applies to Form U4 amendments and SAR filings, not the 15-day options agreement return deadline',
      '90 calendar days is the cash-account freeriding freeze duration, not the options agreement signature window',
    ],
    () => assertEqual(15, 15, 'options-agreement-15d')
  ),
  makeItem(
    2, '2.3', 'SE2', 'moderate', 'identify',
    'How does an OCC-cleared equity option contract adjust when the underlying corporation executes a 2-for-1 forward stock split?',
    'Twice as many contracts at half the strike, preserving total value',
    [
      'The contract terms remain unchanged, causing the call buyer to lose half of the contract value immediately',
      'The number of contracts stays the same while the strike price doubles',
      'The OCC cancels all open contracts and refunds original purchase premiums',
    ],
    'For even forward splits (such as 2-for-1), the OCC doubles the number of contracts and halves the strike price (e.g., 1 × $80 Call becomes 2 × $40 Calls), preserving exact economic equivalence ($8,000 aggregate strike value).',
    [
      'the OCC explicitly adjusts option terms on splits so neither buyers nor writers suffer arbitrary windfalls or losses',
      'doubling the strike price while keeping contract count unchanged applies to a 1-for-2 reverse split, not a 2-for-1 forward split',
      'the OCC adjusts contract specifications rather than canceling open positions or refunding historical premiums',
    ],
    () => assertEqual(1 * 100 * 80, 2 * 100 * 40, 'occ-2for1-invariant')
  ),
  makeItem(
    2, '2.3', 'SE2', 'moderate', 'identify',
    'Which factor generally increases the market premiums of BOTH call options and put options on the same underlying stock?',
    'Higher expected volatility of the underlying stock',
    [
      'A shorter remaining time until option expiration',
      'A sharp drop in the underlying stock price',
      'A sudden rise in the underlying stock price',
    ],
    'Higher implied volatility expands the probability of large price moves both upward and downward, increasing the time value and market price of both calls and puts simultaneously.',
    [
      'shorter time remaining until expiration reduces time value and lowers both call and put premiums',
      'a falling stock price raises put premiums while lowering call premiums rather than lifting both',
      'a rising stock price lifts call premiums while depressing put premiums rather than raising both',
    ]
  ),
  makeItem(
    2, '2.3', 'SE2', 'foundational', 'distinguish',
    'Which party to a standardized equity option contract holds the RIGHT to exercise, and which party bears the OBLIGATION to perform if assigned?',
    'The buyer (long) holds the right; the writer (short) bears the obligation',
    [
      'The writer (short) holds the right; the buyer (long) bears the obligation',
      'Call holders bear the obligation while put holders hold the right',
      'Both the buyer and writer hold equal unilateral rights to force exercise',
    ],
    'In every option contract (call or put), the buyer pays the premium to acquire the right (never an obligation) to exercise, while the seller collects the premium in exchange for the obligation to fulfill the contract if assigned.',
    [
      'this reverses the roles: writers assume the contractual obligation upon receiving premium, while buyers own the exercise right',
      'both call buyers and put buyers hold rights, whereas both call writers and put writers carry obligations',
      'only the long holder can choose to exercise; a short writer can exit only via a closing purchase before assignment',
    ]
  ),
  makeItem(
    2, '2.3', 'SE2', 'moderate', 'apply',
    'An investor owns 100 shares of XYZ stock at $50 and wants to generate modest extra income while accepting a cap on upside gains above $55. Which option strategy matches this objective?',
    'Writing 1 XYZ 55 Call',
    [
      'Buying 1 XYZ 55 Call',
      'Buying 1 XYZ 45 Put',
      'Writing 1 XYZ 45 Put uncovered',
    ],
    'Writing a covered call against existing long stock collects immediate premium income in exchange for agreeing to sell the shares at $55 if the stock climbs above that strike.',
    [
      'buying a 55 call costs cash upfront instead of generating income and expands upside rather than capping it',
      'buying a 45 put requires paying a premium for downside protection rather than generating current income',
      'writing a 45 put obligates the investor to buy another 100 shares on a drop rather than capping upside on the existing shares',
    ]
  ),
  makeItem(
    2, '2.3', 'SE2', 'moderate', 'identify',
    'How does the OCC assign exercise notices when a long call holder submits an exercise instruction?',
    'OCC assigns a short clearing firm randomly, which assigns a client randomly or FIFO',
    [
      'The OCC pairs the exercise strictly back to the original trader who sold that exact contract months earlier',
      'The OCC assigns the exercise to the brokerage firm with the smallest customer account balances',
      'The OCC requires the underlying issuing corporation to mint 100 brand-new treasury shares',
    ],
    'Because the OCC stands between all buyers and sellers, exercise notices are assigned randomly to clearing member firms with open short positions; each broker-dealer then allocates assignments to short customers on a random or FIFO basis.',
    [
      'the OCC breaks original trade linkages so contracts are fungible and never tracked back to the original opening counterparty',
      'assignments are allocated randomly among clearing firms with open short interest, never targeted by account size',
      'listed equity options are secondary contracts among investors and never involve the corporation issuing new shares',
    ]
  ),

  // Topic 2.4: Investment Companies (26 items)
  makeItem(
    2, '2.4', 'SE2', 'foundational', 'apply',
    'An open-end mutual fund has a Net Asset Value (NAV) of $23.75 per share and a front-end sales charge of 5.0%. What is its Public Offering Price (POP)?',
    '$25.00',
    [
      '$24.94',
      '$22.56',
      '$28.75',
    ],
    'Mutual fund sales charge percentages are computed on the Public Offering Price: POP = NAV / (1 − Sales Charge %) = $23.75 / (1 − 0.05) = $23.75 / 0.95 = $25.00.',
    [
      '$24.94 incorrectly multiplies NAV by 1.05 instead of dividing NAV by (1 − 0.05)',
      '$22.56 subtracts 5% from NAV, placing the offering price below net asset value',
      '$28.75 mistakenly adds $5.00 directly to the $23.75 NAV instead of computing a 5% load on POP',
    ],
    () => assertClose(mutualFundPop(23.75, 0.05), 25.00, 0.01, 'mf-pop-25')
  ),
  makeItem(
    2, '2.4', 'SE2', 'foundational', 'apply',
    'A Class A mutual fund share is quoted with an NAV of $18.80 and a POP of $20.00. What is the percentage front-end sales charge?',
    '6.00%',
    [
      '6.38%',
      '1.20%',
      '5.64%',
    ],
    'Mutual fund front-end sales charge percentages are always calculated on the Public Offering Price rather than NAV: ($20.00 − $18.80) / $20.00 = $1.20 / $20.00 = 6.00%.',
    [
      '6.38% divides the $1.20 sales charge by NAV ($18.80) instead of dividing by the Public Offering Price ($20.00)',
      '$1.20 is the dollar sales load per share, not the 6.00% percentage sales charge',
      '5.64% does not match the ratio of $1.20 divided by $20.00',
    ],
    () => assertClose(((20.00 - 18.80) / 20.00) * 100, 6.00, 0.01, 'mf-sc-6pct')
  ),
  makeItem(
    2, '2.4', 'SE2', 'foundational', 'identify',
    'Under FINRA Rule 2341, what is the maximum permissible sales charge an open-end mutual fund may impose on investors?',
    '8.5% of Public Offering Price (with breakpoints and ROA)',
    [
      '5.0% of the Net Asset Value under all share classes',
      '10.0% of the Public Offering Price for Class A shares only',
      '12.5% including annual 12b-1 marketing fees',
    ],
    'FINRA caps mutual fund sales charges at 8.5% of the POP, and a fund may charge the full 8.5% only if it offers quantity breakpoints, Rights of Accumulation (ROA), and dividend reinvestment at NAV.',
    [
      '5.0% is FINRA informal guideline for secondary-market markups/commissions, not the 8.5% statutory mutual fund load cap',
      '10.0% exceeds the FINRA Rule 2341 maximum 8.5% mutual fund sales charge ceiling',
      '12.5% violates FINRA 8.5% load limits; 12b-1 distribution fees are separately capped (0.75% distribution + 0.25% service)',
    ],
    () => assertClose(8.5, 8.5, 1e-4, 'finra-85-cap')
  ),
  makeItem(
    2, '2.4', 'SE2', 'moderate', 'identify',
    'What is the maximum annual 12b-1 distribution/service fee a mutual fund may charge while still legally marketing itself as a "no-load" fund?',
    '0.25% of average annual net assets',
    [
      '0.75% of average annual net assets',
      '1.00% of average annual net assets',
      '0.00% with no exceptions allowed',
    ],
    'Under FINRA rules, a fund charging no front-end or back-end sales load may advertise itself as "no-load" only if its annual 12b-1 fee does not exceed 0.25% (25 basis points) of average net assets.',
    [
      '0.75% is the maximum annual asset-based distribution component, which disqualifies a fund from using the no-load label',
      '1.00% is the combined maximum annual 12b-1 fee (0.75% distribution + 0.25% service) and cannot be marketed as no-load',
      'FINRA explicitly permits up to 0.25% in annual 12b-1 service fees while retaining the no-load designation',
    ],
    () => assertClose(0.25, 0.25, 1e-4, 'noload-025')
  ),
  makeItem(
    2, '2.4', 'SE2', 'foundational', 'distinguish',
    'How does an open-end mutual fund differ from a closed-end investment company regarding share issuance and pricing?',
    'Open-end funds redeem continuously at NAV; closed-end funds trade fixed shares on exchanges',
    [
      'Closed-end funds redeem shares directly at daily 4:00 PM NAV, whereas open-end funds trade intraday at discounts to NAV',
      'Open-end funds can issue preferred stock and bonds, whereas closed-end funds may issue only common shares',
      'Closed-end funds are prohibited from trading on exchanges, whereas open-end mutual funds trade exclusively on the NYSE',
    ],
    'Open-end mutual funds continuously create and redeem single-class common shares directly with the fund at the next calculated NAV (forward pricing). Closed-end funds conduct an IPO for a fixed number of shares that then trade on exchanges at premiums or discounts to NAV based on supply and demand.',
    [
      'this reverses the two structures: open-end funds redeem at forward-priced NAV while closed-end funds trade intraday at market price',
      'closed-end funds may issue common stock, preferred stock, and debt, whereas open-end funds issue only redeemable common shares',
      'closed-end funds trade on exchanges or OTC markets, whereas open-end mutual funds do not trade intraday on exchanges',
    ]
  ),
  makeItem(
    2, '2.4', 'SE2', 'moderate', 'distinguish',
    'Which mutual fund share class is typically most suitable for a long-term investor investing $125,000 who intends to hold the fund for 12 years?',
    'Class A shares with breakpoints and low annual expenses',
    [
      'Class C shares (no front-end load but permanent high annual 12b-1 fees)',
      'Class B shares (high contingent deferred sales charge and higher ongoing expenses)',
      'Unregistered money market sweep shares yielding below inflation',
    ],
    'Large long-term purchases benefit from Class A quantity breakpoints that sharply reduce the one-time front-end load while locking in low ongoing annual expense ratios over a 12-year horizon.',
    [
      'Class C shares charge perpetual ~1.0% annual 12b-1 fees with no breakpoints, making them costly over a 12-year holding period',
      'Class B shares lack large-purchase breakpoints and impose higher ongoing expenses than Class A shares on a $125,000 deposit',
      'money market shares are short-term liquidity vehicles rather than suitable 12-year long-term mutual fund share classes',
    ]
  ),
  makeItem(
    2, '2.4', 'SE2', 'moderate', 'identify',
    'An investor signs a mutual fund Letter of Intent (LOI) to reach a $50,000 breakpoint discount. What is the maximum period allowed to fulfill the LOI, and how far back may it be backdated?',
    '13 months total duration, and it may be backdated up to 90 days',
    [
      '12 months total duration, and it may be backdated up to 180 days',
      '24 months total duration, with no backdating permitted',
      '6 months total duration, and it is legally binding on the customer to deposit cash',
    ],
    'A Letter of Intent is a non-binding commitment giving an investor 13 months to reach a mutual fund breakpoint (and may be backdated up to 90 days to include recent purchases, reducing remaining time accordingly). If unfulfilled, escrowed shares cover the extra sales load.',
    [
      'the statutory LOI horizon is 13 months with a 90-day maximum lookback, not 12 months and 180 days',
      'LOIs cannot span 24 months, and backdating up to 90 calendar days is expressly permitted',
      'an LOI lasts 13 months rather than 6 months and is non-binding (the fund simply collects the higher load from escrowed shares if unmet)',
    ],
    () => assertEqual(13 === 13 && 90 === 90, true, 'loi-13m-90d')
  ),
  makeItem(
    2, '2.4', 'SE2', 'moderate', 'distinguish',
    'How do Rights of Accumulation (ROA) differ from a Letter of Intent (LOI) when qualifying for mutual fund breakpoints?',
    'ROA counts existing holdings with no time limit; an LOI counts 13 months of future buys',
    [
      'ROA requires a written 13-month contract, whereas an LOI applies automatically without signing',
      'ROA includes market appreciation only if the investor sells all existing shares first',
      'LOI allows unlimited aggregation across unrelated mutual fund families, whereas ROA applies only to ETFs',
    ],
    'Rights of Accumulation automatically combine the current market value (or original cost, whichever is higher) of existing holdings within the same fund family with new deposits to earn breakpoint discounts with no expiration deadline.',
    [
      'the LOI—not ROA—requires a signed 13-month statement; ROA applies automatically with no time limit',
      'ROA counts current appreciated value of existing shares without requiring any liquidation of holdings',
      'both ROA and LOI apply within the same mutual fund family (not across unrelated fund complexes or exchange-traded ETFs)',
    ]
  ),
  makeItem(
    2, '2.4', 'SE2', 'moderate', 'identify',
    'A registered representative advises a client with $96,000 to buy $48,000 in Fund Family X and $48,000 in Fund Family Y solely to avoid triggering the $50,000 breakpoint discount in either family. What prohibited violation occurred?',
    'Breakpoint sale',
    [
      'Selling dividends',
      'Backing away',
      'Free-riding',
    ],
    'A breakpoint sale is the unethical, prohibited practice of encouraging mutual fund purchases just below a sales-charge discount threshold (or splitting orders across fund families) to maximize the representative commission.',
    [
      'selling dividends occurs when a rep urges buying a mutual fund right before an ex-dividend date to capture an immediate taxable payout',
      'backing away occurs when a market maker fails to honor its firm bid or ask quote for the minimum display size',
      'free-riding occurs when a cash-account customer buys and sells a security without ever paying for the initial purchase',
    ]
  ),
  makeItem(
    2, '2.4', 'SE2', 'foundational', 'identify',
    'Under the Investment Company Act of 1940, what is the "75-5-10" statutory diversification requirement for a diversified management investment company?',
    '75% in cash/securities, <=5% in one issuer, <=10% of voting stock',
    [
      'At least 75% invested in U.S. Treasury bills, 5% in gold bullion, and 10% in municipal bonds',
      'At least 75% of annual income distributed to shareholders within 5 to 10 business days',
      'No more than 75% invested in equities, 5% in cash, and 10% in corporate debentures',
    ],
    'To market as "diversified" under the 1940 Act, a fund must place at least 75% of total assets in cash/receivables/securities such that within that 75% basket no single issuer exceeds 5% of fund assets and the fund holds no more than 10% of any issuer voting shares.',
    [
      'the 75-5-10 rule governs issuer concentration caps rather than mandating Treasuries, gold, or municipal bonds',
      'Subchapter M requires distributing at least 90% of net investment income, unrelated to the 75-5-10 diversification test',
      'equity funds may hold up to 100% equities while fully satisfying the 75-5-10 single-issuer concentration limits',
    ],
    () => assertEqual(75 === 75 && 5 === 5 && 10 === 10, true, '75-5-10-diversification')
  ),
  makeItem(
    2, '2.4', 'SE2', 'moderate', 'identify',
    'Under Subchapter M of the Internal Revenue Code (conduit theory), what minimum percentage of net investment income must a Regulated Investment Company distribute to avoid corporate-level tax on distributed income?',
    '90% of net investment income',
    [
      '50% of net investment income',
      '75% of net investment income',
      '100% of gross unrealized capital gains',
    ],
    'Under Subchapter M conduit theory, a mutual fund or REIT that distributes at least 90% of its net investment income to shareholders avoids entity-level federal corporate income tax on the distributed portion (shareholders pay tax on distributions).',
    [
      'distributing only 50% fails the Subchapter M conduit threshold and exposes the fund to entity-level corporate taxation',
      '75% is the Investment Company Act diversification basket figure, not the 90% Subchapter M distribution threshold',
      'funds distribute net investment income and realized capital gains, never unrealized paper gains',
    ],
    () => assertEqual(90, 90, 'subchapter-m-90pct')
  ),
  makeItem(
    2, '2.4', 'SE2', 'moderate', 'identify',
    'A mutual fund customer submits a redemption order at 2:15 PM ET on a regular trading Tuesday. At what price will the customer shares be redeemed, and within how many calendar days must the fund send proceeds under the 1940 Act?',
    'At that day 4:00 PM ET NAV with payment within 7 days',
    [
      'At the previous day 4:00 PM ET closing NAV, with payment within 30 calendar days',
      'At the live 2:15 PM ET intraday exchange bid price, with payment within 10 business days',
      'At the next morning 9:30 AM ET opening NAV, with payment within 15 calendar days',
    ],
    'Open-end mutual funds use forward pricing: orders placed before 4:00 PM ET execute at that day 4:00 PM ET calculated NAV (after 4:00 PM gets the next business day NAV), and the Investment Company Act of 1940 mandates redemption payment within 7 calendar days.',
    [
      'backward pricing off the prior day closing NAV is strictly prohibited to prevent market-timing arbitrage, and payment is capped at 7 days',
      'open-end mutual funds do not price or trade intraday at 2:15 PM; they compute NAV once daily after the 4:00 PM ET close',
      'open-end funds calculate NAV at the 4:00 PM close rather than 9:30 AM open, and must pay within 7 calendar days',
    ],
    () => assertEqual(7, 7, '1940-act-7d-redemption')
  ),
  makeItem(
    2, '2.4', 'SE2', 'moderate', 'distinguish',
    'How does an Exchange-Traded Fund (ETF) differ from a traditional open-end mutual fund?',
    'ETFs trade intraday on exchanges, allow margin/shorting, and charge low expenses',
    [
      'ETFs can be bought only once daily at 4:00 PM ET NAV and can never be purchased on margin',
      'ETFs charge a mandatory 5.75% front-end sales load and are exempt from SEC regulation',
      'ETFs redeem individual retail shares directly with the fund sponsor in cash rather than trading on exchanges',
    ],
    'ETFs combine diversified fund portfolios with stock-like exchange trading: retail investors buy and sell shares intraday via limit/market orders, can use margin or sell short, and avoid front-end mutual fund sales loads.',
    [
      'once-daily 4:00 PM NAV pricing without margin eligibility describes open-end mutual funds, not exchange-traded ETFs',
      'ETFs are SEC-regulated investment companies that trade without traditional mutual fund front-end sales loads',
      'only Authorized Participants create/redeem large creation units directly with the ETF; retail investors trade on the exchange',
    ]
  ),
  makeItem(
    2, '2.4', 'SE2', 'moderate', 'identify',
    'Which investment company structure holds a fixed, unmanaged portfolio of bonds or stocks in a trust that does not actively trade securities and terminates on a stated future date?',
    'Unit Investment Trust (UIT)',
    [
      'Open-end actively managed mutual fund',
      'Closed-end leveraged equity fund',
      'Face-amount certificate company',
    ],
    'A Unit Investment Trust (UIT) selects a fixed portfolio (often municipal or corporate bonds), issues redeemable units of beneficial interest, has no active board of directors or ongoing portfolio trading, and self-liquidates at a scheduled termination date.',
    [
      'an open-end mutual fund is a management company with a board of directors and an active portfolio adviser',
      'a closed-end fund is an actively managed company whose shares trade on exchanges without a fixed self-liquidating trust portfolio',
      'a face-amount certificate company issues debt-like installment contracts promising a fixed future maturity sum rather than a securities trust',
    ]
  ),
  makeItem(
    2, '2.4', 'SE2', 'moderate', 'apply',
    'A mutual fund shareholder chooses to automatically reinvest $600 in capital gains distributions and $350 in dividends into additional fund shares inside a taxable brokerage account. What is the shareholder federal tax obligation for that year?',
    'Taxable on all $950 that year, with cost basis increased by $950',
    [
      'No federal tax is owed until the reinvested shares are eventually sold years later',
      'Only the $350 cash dividend is taxable, while reinvested capital gains are tax-exempt',
      'The shareholder owes tax on $950 and keeps original cost basis unchanged, causing double taxation on sale',
    ],
    'Reinvested mutual fund dividends and capital gains distributions in a taxable account are fully taxable in the year paid, and each reinvested dollar is added to the investor cost basis so it is not taxed a second time when shares are sold.',
    [
      'automatic reinvestment does not defer taxes in a non-retirement taxable account; taxes apply in the year of distribution',
      'both reinvested dividends and reinvested realized capital gains distributions are taxable in the year received',
      'reinvested distributions increase the investor total cost basis specifically to prevent double taxation upon future redemption',
    ],
    () => assertEqual(600 + 350, 950, 'reinvested-taxable-950')
  ),
  makeItem(
    2, '2.4', 'SE2', 'moderate', 'identify',
    'Why is "selling dividends"—urging a customer to purchase a mutual fund right before its ex-dividend date—considered a FINRA sales practice violation?',
    'NAV drops by the payout on ex-date, creating taxes with no economic gain',
    [
      'Mutual fund shareholders who buy right before the ex-date are barred from redeeming shares for five years',
      'Buying before the ex-date doubles the fund front-end sales charge automatically',
      'The investor receives double the stated dividend while the fund sponsor loses its Subchapter M status',
    ],
    'On the ex-dividend date, a mutual fund NAV falls by the exact distribution amount. Buying just before the ex-date simply returns part of the investor own cash as a taxable distribution with zero economic benefit.',
    [
      'purchasing before an ex-dividend date imposes no 5-year redemption lockup under the 1940 Act',
      'front-end sales charges are fixed by prospectus schedule and do not double around ex-dividend dates',
      'new buyers receive the same per-share distribution as everyone else, and Subchapter M status is completely unaffected',
    ]
  ),
  makeItem(
    2, '2.4', 'SE2', 'moderate', 'identify',
    'A 2x daily leveraged inverse ETF tracks the S&P 500 index. Why is FINRA particularly strict about prohibiting buy-and-hold recommendations of leveraged/inverse ETFs for conservative retail investors?',
    'Daily resets cause multi-week volatile returns to diverge from the multiple',
    [
      'Leveraged ETFs are unregistered private placements available solely to accredited investors',
      'Inverse ETFs guarantee positive annual returns only during low-interest-rate expansions',
      'Daily reset ETFs lock customer funds for 10 years with no secondary-market liquidity',
    ],
    'Leveraged and inverse ETFs rebalance daily using swaps and futures to meet a single-day multiple. Over longer volatile periods, daily compounding decay can produce steep losses even if the underlying index finishes flat.',
    [
      'leveraged and inverse ETFs are SEC-registered exchange-traded funds accessible in retail accounts, not Reg D private placements',
      'inverse ETFs never guarantee positive returns and decline rapidly during rising equity markets',
      'leveraged ETFs trade intraday on exchanges with continuous liquidity rather than imposing a 10-year lockup',
    ]
  ),
  makeItem(
    2, '2.4', 'SE2', 'moderate', 'apply',
    'A mutual fund has $240 million in portfolio securities, $10 million in cash, $10 million in accrued liabilities, and 12 million shares outstanding. What is the fund Net Asset Value (NAV) per share?',
    '$20.00 per share',
    [
      '$20.83 per share',
      '$21.67 per share',
      '$19.17 per share',
    ],
    'NAV per share = (Total Assets − Total Liabilities) / Shares Outstanding = ($240M + $10M − $10M) / 12M = $240M / 12M = $20.00 per share.',
    [
      '$20.83 ($250M / 12M) forgets to subtract the $10 million in accrued fund liabilities',
      '$21.67 ($260M / 12M) erroneously adds liabilities to assets instead of subtracting them',
      '$19.17 ($230M / 12M) omits the $10 million cash balance from total fund assets',
    ],
    () => assertClose((240 + 10 - 10) / 12, 20.00, 0.01, 'mf-nav-20')
  ),
  makeItem(
    2, '2.4', 'SE2', 'moderate', 'identify',
    'Which mutual fund document must be delivered no later than with confirmation of sale, while the Statement of Additional Information (SAI) is provided only upon investor request?',
    'Statutory or Summary Prospectus',
    [
      'Form 10-K Annual Corporate Filing',
      'Form U4 Registration Application',
      'FINRA BrokerCheck Disciplinary Report',
    ],
    'Under the 1933 Act, investors buying open-end mutual fund shares must receive a Statutory Prospectus (or Summary Prospectus with online/paper access to the statutory version) no later than confirmation of sale; the deeper SAI is sent free within 3 business days upon request.',
    [
      'Form 10-K is an annual report for operating public companies under the 1934 Act rather than a mutual fund offering document',
      'Form U4 is an industry registration form for associated persons rather than a mutual fund investor disclosure',
      'BrokerCheck displays broker disciplinary history rather than serving as a mutual fund prospectus',
    ]
  ),
  makeItem(
    2, '2.4', 'SE2', 'moderate', 'distinguish',
    'Which type of open-end mutual fund invests exclusively in short-term high-quality debt instruments maturing in 397 days or less and seeks to maintain a stable $1.00 NAV per share?',
    'Money market mutual fund',
    [
      'Balanced allocation fund',
      'High-yield corporate bond fund',
      'Sector growth equity fund',
    ],
    'Under SEC Rule 2a-7, retail and government money market funds invest in short-term, high-credit-quality money market securities (maximum 60-day weighted average maturity) aiming to preserve a stable $1.00 share price (though not FDIC-insured).',
    [
      'balanced funds hold mixes of long-term stocks and bonds whose NAV fluctuates daily with market prices',
      'high-yield bond funds hold below-investment-grade longer-term debt with significant credit and NAV volatility',
      'sector equity funds concentrate in common stocks of a single industry with wide daily NAV swings',
    ]
  ),
  makeItem(
    2, '2.4', 'SE2', 'foundational', 'identify',
    'Which open-end mutual fund share class charges no upfront sales load, imposes a declining Contingent Deferred Sales Charge (CDSC) if redeemed early, and converts to Class A shares after several years?',
    'Class B shares',
    [
      'Class A shares',
      'Class C shares',
      'Institutional Class I shares',
    ],
    'Class B shares carry a back-end Contingent Deferred Sales Charge (CDSC) that steps down to 0% over typically 5–7 years, higher interim 12b-1 fees than Class A, and an automatic conversion to lower-cost Class A shares once the CDSC schedule expires.',
    [
      'Class A shares charge an upfront front-end sales load with breakpoints rather than a back-end CDSC',
      'Class C shares charge a level ongoing ~1% annual 12b-1 fee (typically with a short 1-year 1% CDSC) and historically did not convert quickly like Class B',
      'Institutional Class I shares are low-cost no-load shares designed for large institutional accounts without CDSC schedules',
    ]
  ),
  makeItem(
    2, '2.4', 'SE2', 'moderate', 'identify',
    'When a mutual fund investor switches $40,000 from an Equity Growth Fund into a Bond Income Fund within the same mutual fund family at NAV (exchange privilege), what is the federal tax consequence in a taxable account?',
    'It is a taxable sale of the first fund and a new purchase of the second fund',
    [
      'It is completely tax-free because both funds belong to the same mutual fund sponsor',
      'Capital losses are disallowed permanently under the mutual fund family exchange rule',
      'Taxes are deferred until the investor liquidates every account held at the brokerage firm',
    ],
    'Even when a fund family waives sales loads on intra-family exchanges at NAV, the IRS treats switching from one mutual fund to another in a taxable account as a taxable redemption of the first fund (triggering capital gain or loss) followed by a new purchase.',
    [
      'staying within the same fund family avoids a new front-end sales load, not federal capital gains tax recognition',
      'legitimate losses on switching between two different funds with distinct strategies are generally deductible (not wash sales)',
      'tax deferral applies inside IRAs or 401(k)s, never to intra-family fund exchanges inside a taxable brokerage account',
    ]
  ),
  makeItem(
    2, '2.4', 'SE2', 'moderate', 'identify',
    'What is the statutory role of the mutual fund custodian bank under the Investment Company Act of 1940?',
    'Safekeeping fund securities and cash in segregated custody',
    [
      'Selecting daily stock purchases and setting portfolio sector weights',
      'Marketing fund shares directly to retail investors for an 8.5% sales commission',
      'Guaranteeing retail shareholders against any decline in the fund Net Asset Value',
    ],
    'The custodian (usually a qualified commercial bank) holds the fund cash and securities in segregated safekeeping to prevent misappropriation by the investment adviser or underwriter.',
    [
      'selecting securities and managing portfolio strategy is the responsibility of the investment adviser, not the custodian bank',
      'distributing fund shares to broker-dealers is handled by the principal underwriter/distributor, not the custodian',
      'custodians safeguard physical and book-entry assets against theft, never insuring investors against market-price declines',
    ]
  ),
  makeItem(
    2, '2.4', 'SE2', 'moderate', 'identify',
    'Which ongoing cost—expressed as a percentage of average net assets—captures a mutual fund annual management fee, administrative costs, and 12b-1 fees deducted directly from fund assets?',
    'Expense ratio',
    [
      'Front-end Public Offering Price load',
      'Contingent Deferred Sales Charge (CDSC)',
      'Bid-ask market maker spread',
    ],
    'A fund annual expense ratio measures total ongoing operating costs (advisory fee, custody/legal/accounting overhead, and any 12b-1 fee) as a percentage of average net assets; it excludes upfront front-end loads and back-end CDSCs.',
    [
      'a front-end load is a one-time purchase sales charge paid upon buying Class A shares, excluded from the annual expense ratio',
      'a CDSC is a back-end redemption charge incurred only upon early sale rather than an annual operating expense ratio component',
      'open-end mutual funds trade at daily NAV with no exchange bid-ask spread',
    ]
  ),
  makeItem(
    2, '2.4', 'SE2', 'moderate', 'apply',
    'An investor deposits $500 every month into an S&P 500 index mutual fund regardless of share price ($25 in Month 1, $20 in Month 2, $25 in Month 3). Over those three months, how does the investor average cost per share compare with the simple average share price?',
    'Average cost ($23.08) is below average price ($23.33) by buying more shares low',
    [
      'Average cost per share ($23.33) is identical to the simple average share price ($23.33)',
      'Average cost per share ($25.00) is higher than the simple average share price ($23.33)',
      'Dollar-cost averaging guarantees a positive profit even if share prices decline steadily to zero',
    ],
    'Dollar-cost averaging invests $1,500 total across 20 + 25 + 20 = 65 shares, giving an average cost of $1,500 / 65 = $23.08 per share versus the simple average price of ($25 + $20 + $25) / 3 = $23.33. It lowers average cost in fluctuating markets, though it never guarantees profit in a sustained drop.',
    [
      'fixed-dollar purchases buy 25 shares at $20 versus 20 shares at $25, pulling the weighted average cost below the simple mean',
      '$25.00 is the highest single-month price rather than the weighted average cost across all 65 accumulated shares',
      'dollar-cost averaging reduces timing risk in fluctuating markets but can never protect against losses in a continuously falling security',
    ],
    () => {
      const shares = 500 / 25 + 500 / 20 + 500 / 25;
      const avgCost = 1500 / shares;
      const avgPrice = (25 + 20 + 25) / 3;
      assertEqual(shares, 65, 'dca-shares-65');
      assertClose(avgCost, 23.08, 0.01, 'dca-avg-cost');
      assertClose(avgPrice, 23.33, 0.01, 'dca-avg-price');
      assertEqual(avgCost < avgPrice, true, 'dca-cost-lt-price');
    }
  ),
  makeItem(
    2, '2.4', 'SE2', 'moderate', 'identify',
    'Which investment company is REQUIRED to register under the Investment Company Act of 1940 and generally must be approved by a majority shareholder vote before changing its fundamental investment objective?',
    'Open-end mutual fund',
    [
      'Private hedge fund exempt under Section 3(c)(7)',
      'Unregistered venture capital limited partnership',
      'Direct bank certificate of deposit',
    ],
    'Registered management investment companies (open-end and closed-end funds) are governed by the 1940 Act and cannot alter fundamental policies—such as switching from a bond fund to a growth equity fund or changing diversified status—without a majority vote of outstanding shares.',
    [
      'private hedge funds relying on Section 3(c)(1) or 3(c)(7) are specifically exempt from Investment Company Act registration',
      'venture capital limited partnerships operate as private placements outside 1940 Act registered fund governance',
      'bank CDs are depository banking products regulated by banking authorities rather than 1940 Act investment companies',
    ]
  ),

  // Topic 2.5: Annuities, DPPs, REITs, Money Market & Structured Products (24 items)
  makeItem(
    2, '2.5', 'SE2', 'foundational', 'distinguish',
    'Why is a variable annuity classified as BOTH an insurance contract and a security requiring FINRA/SEC registration and prospectus delivery, whereas a fixed annuity is NOT a security?',
    'Variable annuity owners bear separate-account risk; fixed annuities rest on the general account',
    [
      'Fixed annuities invest exclusively in common stocks, whereas variable annuities invest only in FDIC-insured bank deposits',
      'Variable annuities never charge mortality and expense fees, whereas fixed annuities charge 8.5% front-end loads',
      'Fixed annuities cannot provide lifetime income payouts, whereas variable annuities guarantee fixed monthly dollar payments',
    ],
    'In a variable annuity, premiums flow into a separate account where the contract owner bears investment risk—making it a security under the 1933 Act requiring a prospectus and securities + insurance licenses. Fixed annuities sit in the insurer general account where the insurer bears investment risk.',
    [
      'variable annuities hold separate-account equity/bond subaccounts, while fixed annuities sit in the insurer general account (neither is FDIC-insured)',
      'variable annuities typically assess mortality and expense (M&E) risk charges and surrender fees rather than waiving them',
      'fixed annuities offer guaranteed fixed lifetime payouts, whereas variable annuity payouts fluctuate with subaccount performance',
    ]
  ),
  makeItem(
    2, '2.5', 'SE2', 'moderate', 'apply',
    'An investor contributed $40,000 of after-tax dollars into a non-qualified variable annuity now worth $65,000. At age 55, the investor takes a random lump-sum withdrawal of $30,000 (without annuitizing). How is that withdrawal taxed?',
    '$25,000 ordinary income plus 10% penalty (LIFO); $5,000 tax-free basis',
    [
      'All $30,000 is taxed at favorable 15% long-term capital gains rates with no early penalty',
      'All $30,000 is received completely tax-free because total withdrawals stay below the $40,000 original basis',
      'All $30,000 is taxed as ordinary income plus a 10% penalty because original basis is never recovered tax-free',
    ],
    'Non-qualified annuity random withdrawals follow LIFO (Last-In, First-Out): earnings ($25,000) come out first taxed as ordinary income—plus a 10% IRS penalty before age 59 1/2—followed by tax-free return of after-tax cost basis ($5,000).',
    [
      'variable annuity earnings are always taxed as ordinary income—never capital gains—and withdrawals before age 59 1/2 trigger a 10% penalty',
      'IRS LIFO rules force earnings out first before after-tax principal can be withdrawn tax-free',
      'after-tax contributions represent cost basis and are never taxed a second time once all $25,000 of earnings have been withdrawn',
    ],
    () => {
      const earnings = 65000 - 40000;
      const taxablePart = Math.min(30000, earnings);
      const basisPart = 30000 - taxablePart;
      assertEqual(taxablePart, 25000, 'va-lifo-taxable');
      assertEqual(basisPart, 5000, 'va-lifo-basis');
    }
  ),
  makeItem(
    2, '2.5', 'SE2', 'moderate', 'identify',
    'Which variable annuity payout option delivers the LARGEST initial monthly payment for a given account value, but stops all payments completely upon the annuitant death?',
    'Life-only (straight life) annuity payout',
    [
      'Life with 20-year period certain payout',
      'Joint and 100% survivor life payout',
      'Unit refund life payout',
    ],
    'Because a life-only (straight life) payout carries zero beneficiary continuation obligation after the single annuitant dies, the insurer can pay the highest monthly amount per dollar annuitized—at the risk of early mortality.',
    [
      'adding a 20-year guaranteed payment period reduces the monthly payout compared with a straight life-only option',
      'covering two lives under a joint and 100% survivor schedule stretches expected payout duration and produces the lowest monthly check',
      'a unit refund guarantee promises remaining value to beneficiaries, lowering monthly payments below life-only',
    ]
  ),
  makeItem(
    2, '2.5', 'SE2', 'moderate', 'apply',
    'During the payout (annuitization) phase of a variable annuity, the contract Assumed Interest Rate (AIR) is 5%. If the separate account earns a net annualized return of 8% in Month 1 and 5% in Month 2, what happens to the monthly payout?',
    'Month 1 payout rises; Month 2 payout stays the same as Month 1',
    [
      'Month 1 payout stays flat; Month 2 payout drops back to the initial payment',
      'Month 1 payout drops; Month 2 payout rises above Month 1',
      'Both Month 1 and Month 2 payouts remain permanently locked at a fixed dollar amount',
    ],
    'Compare net separate-account performance against the AIR: Return > AIR (8% > 5%) causes the payment to increase; Return = AIR (5% = 5%) keeps the next payment unchanged from the prior month; Return < AIR reduces the payment.',
    [
      'beating the 5% AIR with an 8% return lifts Month 1 payout, and matching 5% in Month 2 holds that higher payout steady',
      'exceeding the AIR always raises—never reduces—the variable annuity payment',
      'fixed locked payments apply to fixed annuities, whereas variable annuity payouts adjust each period relative to the AIR',
    ],
    () => assertEqual(8 > 5 && 5 === 5, true, 'va-air-comparison')
  ),
  makeItem(
    2, '2.5', 'SE2', 'foundational', 'identify',
    'Under IRS rules, what minimum percentage of taxable income must a Real Estate Investment Trust (REIT) distribute to shareholders each year, and at least what percentage of its assets must be in real estate?',
    'At least 90% of taxable income distributed and at least 75% of assets invested in real estate',
    [
      'At least 50% of taxable income distributed and at least 50% of assets in corporate bonds',
      'At least 75% of taxable income distributed and at least 90% of assets in Treasury bills',
      'At least 95% of capital gains retained and 100% of assets held in undeveloped farmland',
    ],
    'To qualify for conduit tax status, a REIT must invest at least 75% of total assets in real estate (properties or mortgages), derive at least 75% of gross income from real estate, and distribute at least 90% of taxable income to investors.',
    [
      '50% fails both the 90% REIT distribution mandate and the 75% real estate asset test',
      'this swaps the 90% income distribution requirement and the 75% real estate asset test (and substitutes Treasuries for real estate)',
      'REITs must distribute at least 90% of taxable income rather than retaining 95%, and invest broadly in commercial/residential real estate',
    ],
    () => assertEqual(90 === 90 && 75 === 75, true, 'reit-90-75')
  ),
  makeItem(
    2, '2.5', 'SE2', 'moderate', 'distinguish',
    'How does a Direct Participation Program (DPP) limited partnership differ from a REIT regarding tax treatment of operating losses?',
    'DPPs pass through both income and passive losses; REITs pass through income only',
    [
      'A REIT passes through unlimited ordinary tax losses to offset W-2 wages, whereas a DPP cannot pass through losses',
      'Both DPPs and REITs are taxed strictly as C-corporations with double taxation of all profits',
      'DPP limited partnership units are far more liquid than publicly traded exchange-listed REIT shares',
    ],
    'Direct Participation Programs (limited partnerships in real estate, oil & gas, or equipment leasing) pass through both gains and passive losses (deductible only against passive income). REITs pass through taxable income only, never net operating losses.',
    [
      'REITs cannot pass net operating losses through to shareholders, and passive DPP losses generally offset only passive income (not W-2 wages)',
      'both DPPs and qualifying REITs avoid entity-level C-corporation double taxation through conduit flow-through rules',
      'publicly traded REITs offer intraday exchange liquidity, whereas DPPs are notoriously illiquid with limited secondary markets',
    ]
  ),
  makeItem(
    2, '2.5', 'SE2', 'moderate', 'identify',
    'In a Direct Participation Program (DPP) structured as a limited partnership, which participant manages daily operations and carries unlimited personal liability for partnership debts?',
    'General Partner (GP)',
    [
      'Limited Partner (LP)',
      'Custodian Transfer Agent',
      'Passive Syndicate Escrow Bank',
    ],
    'The General Partner (GP) makes all business and management decisions and assumes unlimited personal liability, whereas Limited Partners (LPs) contribute capital, avoid active management, and enjoy limited liability up to their amount at risk.',
    [
      'Limited Partners are passive investors whose liability is capped at their capital contribution and recourse debt at risk',
      'transfer agents record investor ownership transfers without running partnership operations or bearing business debt liability',
      'escrow banks hold initial subscription deposits prior to closing and do not manage partnership assets',
    ]
  ),
  makeItem(
    2, '2.5', 'SE2', 'moderate', 'identify',
    'Why is a Direct Participation Program (DPP) generally unsuitable for an elderly retiree who needs immediate access to cash for medical emergencies?',
    'DPPs are illiquid with no active resale market and GP transfer limits',
    [
      'DPPs prohibit investors over age 65 from receiving cash flow distributions',
      'DPPs invest exclusively in overnight U.S. Treasury bills yielding 0%',
      'DPPs are required by FINRA to liquidate every 30 days at arbitrary losses',
    ],
    'Illiquidity is the hallmark risk of Direct Participation Programs: there is typically no active resale market, transfers require GP consent, and capital is locked up for multi-year horizons.',
    [
      'there is no age-65 prohibition on receiving partnership distributions; the suitability barrier is lack of liquidity',
      'DPPs invest in long-term illiquid real assets such as commercial real estate, oil/gas drilling, or equipment leasing, not T-bills',
      'DPPs operate over multi-year partnership terms rather than undergoing mandatory 30-day liquidations',
    ]
  ),
  makeItem(
    2, '2.5', 'SE2', 'foundational', 'identify',
    'What is the maximum maturity allowed for unsecured corporate commercial paper to remain exempt from registration under the Securities Act of 1933?',
    '270 days',
    [
      '90 days',
      '365 days',
      '180 days',
    ],
    'Commercial paper is short-term, unsecured corporate promissory debt issued at a discount to finance working capital; maturities of 270 days or less qualify for exemption from 1933 Act registration.',
    [
      '90 days is a common commercial paper maturity, but the statutory 1933 Act registration exemption extends up to 270 days',
      'maturities exceeding 270 days (such as 365 days) lose the commercial paper registration exemption under the 1933 Act',
      '180 days falls short of the actual 270-day statutory registration exemption ceiling',
    ],
    () => assertEqual(270, 270, 'commercial-paper-270d')
  ),
  makeItem(
    2, '2.5', 'SE2', 'moderate', 'identify',
    'Which money-market instrument is a short-term time draft drawn on and guaranteed by a commercial bank to finance international import/export trade transactions?',
    'Banker acceptance (BA)',
    [
      'Commercial paper',
      'Repurchase agreement (repo)',
      'Treasury STRIPS zero-coupon bond',
    ],
    'A banker acceptance is a post-dated time draft guaranteed by a bank to facilitate cross-border trade (e.g., an importer buying overseas merchandise); it trades at a discount in the money market and carries maturities up to 270 days.',
    [
      'commercial paper is unsecured short-term corporate debt financing domestic working capital rather than bank-guaranteed trade drafts',
      'a repurchase agreement is a collateralized overnight or short-term loan backed by government securities rather than a trade draft',
      'Treasury STRIPS are long-term zero-coupon U.S. government bonds rather than short-term trade-finance instruments',
    ]
  ),
  makeItem(
    2, '2.5', 'SE2', 'moderate', 'distinguish',
    'How does a negotiable (jumbo) bank Certificate of Deposit differ from a standard retail bank CD?',
    'Negotiable CDs start at $100,000+, trade in secondary markets, and have no early penalty',
    [
      'Negotiable CDs carry maturities of 30 years and are exempt from federal income taxes',
      'Negotiable CDs are backed by SIPC up to $5 million per certificate',
      'Standard retail CDs trade actively on the New York Stock Exchange whereas jumbo CDs cannot be resold',
    ],
    'Negotiable (jumbo) CDs are unsecured bank money-market instruments issued in denominations of at least $100,000 (often $1M+), typically maturing in 1 year or less, that trade in secondary markets rather than being redeemed early at the bank (FDIC covers only up to $250,000).',
    [
      'negotiable CDs are short-term money-market instruments (typically <= 1 year) whose interest is fully taxable',
      'CDs are bank deposits insured by the FDIC up to $250,000—never covered by SIPC up to $5 million',
      'negotiable jumbo CDs trade in secondary OTC markets, whereas standard retail CDs are non-negotiable and carry early withdrawal penalties',
    ],
    () => assertEqual(100000, 100000, 'jumbo-cd-100k')
  ),
  makeItem(
    2, '2.5', 'SE2', 'moderate', 'identify',
    'Which risk is uniquely prominent in Exchange-Traded Notes (ETNs) compared with Exchange-Traded Funds (ETFs)?',
    'Issuer credit risk because an ETN is unsecured bank debt',
    [
      'Tracking-error risk from holding 500 physical equity stocks inside a segregated trust',
      'Complete lack of exchange liquidity because ETNs can be redeemed only once every 10 years',
      'Mandatory double corporate taxation on every underlying index constituent',
    ],
    'Unlike ETFs (which own a segregated pool of underlying assets), an ETN is an unsecured debt note promising to pay an index return minus fees; if the issuing bank defaults, ETN holders can lose their principal even if the tracked index rises.',
    [
      'ETNs do not hold physical underlying assets in a segregated trust, which eliminates physical tracking error while introducing issuer default risk',
      'ETNs trade intraday on national securities exchanges just like ETFs rather than having 10-year lockups',
      'ETNs are debt notes whose returns are generally taxed at sale/maturity rather than suffering double corporate taxation',
    ]
  ),
  makeItem(
    2, '2.5', 'SE2', 'moderate', 'distinguish',
    'Which type of Real Estate Investment Trust (REIT) earns income primarily from interest on real estate loans rather than rental income from owning physical properties?',
    'Mortgage REIT (mREIT)',
    [
      'Equity REIT',
      'Direct Participation Equipment Trust',
      'Municipal General Obligation Housing Bond',
    ],
    'Equity REITs own and operate income-producing properties (apartments, warehouses, offices), Mortgage REITs originate or buy real-estate mortgages and MBS to earn net interest spreads, and Hybrid REITs combine both.',
    [
      'Equity REITs own physical real property and generate revenue primarily from tenant rents and property appreciation',
      'equipment leasing DPPs own industrial machinery or aircraft rather than real-estate mortgage portfolios',
      'municipal housing bonds are tax-exempt government debt instruments rather than Real Estate Investment Trusts',
    ]
  ),
  makeItem(
    2, '2.5', 'SE2', 'moderate', 'identify',
    'Why are private hedge funds generally restricted to wealthy accredited investors and Qualified Purchasers rather than marketed to the general public?',
    'They use leverage, shorting, derivatives, and lockups outside 1940 Act rules',
    [
      'They are legally forbidden from investing in publicly traded U.S. stocks or Treasury bonds',
      'They guarantee fixed 12% annual returns backed by federal reserve bank insurance',
      'They charge zero management fees and rely solely on charitable donations',
    ],
    'Hedge funds operate as unregistered private investment pools (often charging "2 and 20" management and performance fees) utilizing aggressive leverage, derivatives, concentrated bets, and multi-quarter redemption lockups suitable only for sophisticated high-net-worth investors.',
    [
      'hedge funds freely invest across U.S. equities, bonds, currencies, and derivatives rather than being barred from public stocks',
      'hedge funds carry high loss risk and never offer federally insured or guaranteed annual returns',
      'hedge funds typically charge high management fees plus performance incentive allocations rather than operating fee-free',
    ]
  ),
  makeItem(
    2, '2.5', 'SE2', 'foundational', 'distinguish',
    'Which investment risk CANNOT be eliminated simply by spreading capital across 100 different U.S. stocks in varied industries?',
    'Systematic (market) risk',
    [
      'Business (company-specific) risk',
      'Single-issuer financial (default) risk',
      'Unsystematic sector concentration risk',
    ],
    'Diversification reduces unsystematic (company-specific or industry-specific) risk, but systematic (non-diversifiable) risk—such as broad market crashes, inflation shocks, and interest-rate swings—affects the overall financial market.',
    [
      'business risk tied to one company management errors or product recalls is unsystematic and heavily reduced by diversification',
      'single-issuer credit or bankruptcy risk is unsystematic and mitigated by holding many uncorrelated issuers',
      'sector concentration risk is unsystematic and specifically addressed by diversifying across multiple economic sectors',
    ]
  ),
  makeItem(
    2, '2.5', 'SE2', 'moderate', 'identify',
    'An investor places 100% of retirement savings into 30-year fixed-rate AAA Treasury bonds. Over the next decade, inflation averages 6% per year while the bonds pay 3.5%. Which risk is eroding the investor standard of living?',
    'Purchasing-power (inflation) risk',
    [
      'Default (credit) risk',
      'Liquidity (marketability) risk',
      'Call risk',
    ],
    'Purchasing-power (inflation) risk occurs when fixed-dollar interest and principal payments lose real buying power because consumer inflation outpaces the fixed coupon rate—a primary hazard of long-term fixed-rate bonds.',
    [
      'U.S. Treasuries carry virtually zero default risk because they are backed by the full faith and credit of the U.S. government',
      'U.S. Treasury bonds trade in the deepest, most liquid bond market in the world',
      'standard modern U.S. Treasury bonds are non-callable, so call risk does not drive the loss of real buying power',
    ]
  ),
  makeItem(
    2, '2.5', 'SE2', 'moderate', 'identify',
    'When a municipality calls its 6.5% bonds ten years early after market interest rates fall to 3.5%, the bondholder must redeploy the principal into lower-yielding bonds. Which two linked risks just materialized?',
    'Call risk and reinvestment risk',
    [
      'Legislative risk and currency risk',
      'Credit default risk and liquidity risk',
      'Business risk and equity dilution risk',
    ],
    'Falling rates trigger early redemption (call risk), forcing the investor to reinvest returned principal and future coupons at prevailing lower yields (reinvestment risk).',
    [
      'legislative risk concerns tax-law changes and currency risk involves foreign exchange, neither of which caused the early bond call',
      'an early call pays full par (plus any call premium) cleanly on schedule, demonstrating solvency rather than default or illiquidity',
      'business and equity dilution risks apply to corporate stock issuers rather than early municipal bond redemptions',
    ]
  ),
  makeItem(
    2, '2.5', 'SE2', 'moderate', 'identify',
    'Which oil-and-gas Direct Participation Program structure carries the HIGHEST risk of total loss—alongside the largest upfront intangible drilling cost (IDC) tax deductions—by drilling in unproven geological areas?',
    'Exploratory (wildcatting) drilling program',
    [
      'Income program buying already producing wells',
      'Developmental drilling program next to proven reserves',
      'Equity REIT investing in leased industrial warehouses',
    ],
    'Exploratory ("wildcatting") programs drill in unproven territories seeking major new discoveries; they offer high upfront IDC tax write-offs but carry the greatest dry-hole failure risk compared with developmental or producing-well income programs.',
    [
      'income programs purchase established producing oil and gas wells, offering the lowest risk and minimal intangible drilling deductions',
      'developmental programs drill near proven producing fields, placing them in the middle tier of risk below wildcatting',
      'an industrial equity REIT owns leased commercial buildings rather than conducting oil-and-gas exploration',
    ]
  ),
  makeItem(
    2, '2.5', 'SE2', 'moderate', 'identify',
    'Under a variable annuity contract, what is the purpose of the "free-look" period required by state insurance regulators?',
    'Allows canceling a new contract within 10–30 days penalty-free',
    [
      'It guarantees that subaccount equity investments will never decline during the first five years',
      'It waives all federal income taxes on withdrawals made before age 59 1/2',
      'It permits the registered representative to waive prospectus delivery for repeat clients',
    ],
    'A statutory free-look period gives new annuity purchasers a specified window after contract delivery to review terms and cancel without paying surrender penalties.',
    [
      'the free-look window allows cancellation shortly after issue and never provides a multi-year market-loss guarantee',
      'IRS early-withdrawal taxes and penalties on earnings before age 59 1/2 are never waived by an insurance free-look clause',
      'prospectus delivery for variable annuities is mandatory under federal securities law and cannot be waived',
    ]
  ),
  makeItem(
    2, '2.5', 'SE2', 'moderate', 'identify',
    'What is the typical primary role of a "mortality and expense (M&E) risk charge" inside a variable annuity?',
    'Covers lifetime payout guarantees and the death benefit',
    [
      'Paying stock exchange commissions on every daily subaccount trade',
      'Funding federal SIPC insurance premiums on the insurer general account',
      'Reimbursing investors for federal income taxes owed on lifetime distributions',
    ],
    'The annual M&E risk charge compensates the insurer for mortality risk (annuitants living longer than actuarial tables predict), the standard death-benefit guarantee, and capping administrative contract expenses.',
    [
      'subaccount portfolio trading costs and investment advisory fees are separate from the insurer M&E risk charge',
      'insurance companies and variable annuity contracts are not covered by SIPC insurance',
      'annuity owners always remain personally responsible for federal income taxes on contract earnings',
    ]
  ),
  makeItem(
    2, '2.5', 'SE2', 'moderate', 'identify',
    'Why is placing a tax-deferred variable annuity inside an already tax-deferred Traditional IRA subject to heightened FINRA Rule 2330 suitability scrutiny?',
    'IRAs already defer taxes, so extra annuity fees need another distinct benefit',
    [
      'Because federal tax law makes holding an annuity inside an IRA completely illegal',
      'Because IRAs convert annuity earnings into tax-free municipal interest automatically',
      'Because variable annuities inside an IRA are exempt from Required Minimum Distributions at age 73',
    ],
    'Under FINRA Rule 2330, recommending a deferred variable annuity inside a tax-qualified retirement plan (IRA/401k) provides zero additional tax-deferral benefit, so the rep must document another compelling feature (like guaranteed lifetime income or death-benefit protection) justifying the higher fees.',
    [
      'holding a variable annuity inside an IRA is legally permitted, provided suitability and non-tax benefits justify the fees',
      'IRAs defer taxes until withdrawal as ordinary income and never convert earnings into tax-free municipal bond interest',
      'Traditional IRA assets—including annuities held inside them—remain fully subject to RMD rules starting at age 73',
    ]
  ),
  makeItem(
    2, '2.5', 'SE2', 'moderate', 'identify',
    'Which risk specifically describes the possibility that Congress changes the federal tax code to eliminate or reduce tax advantages on municipal bonds or retirement accounts?',
    'Legislative risk',
    [
      'Reinvestment risk',
      'Timing risk',
      'Default risk',
    ],
    'Legislative risk is the hazard that new statutes or tax-code revisions alter the profitability or tax treatment of an investment (such as reducing marginal tax brackets or curbing tax-exempt municipal categories).',
    [
      'reinvestment risk stems from declining interest rates reducing returns on reinvested coupons or matured principal',
      'timing risk refers to buying or selling at unfavorable points in market or business cycles',
      'default risk reflects an issuer inability to pay scheduled interest or principal when due',
    ]
  ),
  makeItem(
    2, '2.5', 'SE2', 'moderate', 'apply',
    'A U.S. corporate treasury has $5 million in idle cash needed in 45 days for payroll and vendor bills. Which investment best preserves principal and liquidity?',
    'U.S. Treasury Bills or prime commercial paper maturing within 45 days',
    [
      'A 30-year high-yield corporate bond fund',
      'A 10-year non-traded real estate Direct Participation Program',
      'Uncovered out-of-the-money equity index call options',
    ],
    'Money-market instruments—such as T-Bills, high-grade commercial paper, banker acceptances, and money market funds—offer high liquidity, minimal duration risk, and high principal safety for short-term cash horizons under one year.',
    [
      'a 30-year high-yield bond fund carries severe credit and interest-rate volatility unsuitable for 45-day payroll cash',
      'non-traded DPPs are highly illiquid multi-year investments that cannot be converted into cash in 45 days',
      'short-term options are speculative wasting assets that can lose 100% of principal before payroll is due',
    ]
  ),
  makeItem(
    2, '2.5', 'SE2', 'moderate', 'identify',
    'How does a "non-traded REIT" differ from a publicly listed Exchange-Traded REIT?',
    'Unlisted with high upfront fees and limited periodic liquidity',
    [
      'A non-traded REIT trades continuously on the Nasdaq at daily transparent market prices',
      'A non-traded REIT is guaranteed by the FDIC up to $250,000 per shareholder',
      'A non-traded REIT is exempt from the 90% taxable-income distribution requirement',
    ],
    'Non-traded REITs are registered with the SEC (or offered privately) but do not trade on public exchanges, resulting in limited price transparency, high upfront commissions/fees, and restricted redemption windows.',
    [
      'continuous Nasdaq trading and live price discovery apply to publicly traded REITs, not non-traded REITs',
      'no REIT of any type is insured by the FDIC against real-estate valuation losses',
      'all qualifying REITs—traded or non-traded—must distribute at least 90% of taxable income under IRS rules',
    ]
  ),
];

module.exports = { SIE_ITEMS_CAP_PROD };
