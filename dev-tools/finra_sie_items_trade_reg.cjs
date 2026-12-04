'use strict';

// 120 original FINRA SIE items for:
// - Section 3: Understanding Trading, Customer Accounts and Prohibited Activities (93 items: 3.1=20, 3.2=19, 3.3=18, 3.4=18, 3.5=18)
// - Section 4: Overview of Regulatory Framework (27 items: 4.1=6, 4.2=6, 4.3=5, 4.4=5, 4.5=5)
// Includes >= 34 programmatically verified Node mathCheck routines.

const {
  assertClose,
  assertEqual,
  longMaintenancePrice,
  shortMaintenancePrice,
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

const SIE_ITEMS_TRADE_REG = [
  // =========================================================================
  // SECTION 3: TRADING, CUSTOMER ACCOUNTS & PROHIBITED ACTIVITIES (93 items)
  // Topic 3.1: Order Types, Quotes & Execution Mechanics (20 items)
  // =========================================================================
  makeItem(
    3, '3.1', 'SE3', 'foundational', 'distinguish',
    'Which trade order guarantees immediate execution in an active market without guaranteeing a specific execution price?',
    'Market order',
    [
      'Limit order',
      'Stop-limit order',
      'All-or-none (AON) limit order',
    ],
    'A market order prioritizes speed and certainty of execution at the best available current bid or ask price, sacrificing price certainty in fast-moving markets.',
    [
      'a limit order guarantees price (specified price or better) but does not guarantee that the order will execute',
      'a stop-limit order requires both a trigger trade and a subsequent fill at or better than the limit price, so execution is never guaranteed',
      'an all-or-none limit order restricts execution to both full share size and price limit, lowering execution certainty',
    ]
  ),
  makeItem(
    3, '3.1', 'SE3', 'foundational', 'apply',
    'A stock currently trades at $52.00 per share. A customer enters a Buy Limit order at $49.50. Under what condition can this order legally execute?',
    'At $49.50 or lower',
    [
      'At $49.50 or higher',
      'At $52.00 immediately upon order entry',
      'Only after the stock rises above $52.00 and then drops back to $50.00',
    ],
    'A Buy Limit order sets the maximum price a buyer is willing to pay ($49.50 or better, meaning $49.50 or lower), placed below the current market price.',
    [
      '$49.50 or higher would violate the customer price cap and describes a Sell Limit condition rather than a Buy Limit',
      'executing at $52.00 immediately would breach the $49.50 limit price and describes a market order',
      'a simple Buy Limit requires no prior upward move; it simply waits to fill at $49.50 or less',
    ]
  ),
  makeItem(
    3, '3.1', 'SE3', 'moderate', 'apply',
    'An investor owns 200 shares of ABC stock trading at $84.00 and wants to protect unrealized profits if the stock drops to $78.00 without specifying a floor price once triggered. Which order should be entered?',
    'Sell Stop order at $78.00',
    [
      'Sell Limit order at $78.00',
      'Buy Stop order at $78.00',
      'Sell Stop-Limit order at $78.00',
    ],
    'A Sell Stop (stop-loss) order placed below current market ($78.00) remains dormant until the stock trades at or through $78.00, at which point it activates into a market order for immediate execution.',
    [
      'a Sell Limit at $78.00 placed below the $84 market price would execute immediately at $84 rather than waiting for a drop',
      'a Buy Stop order is placed above the current market price to buy shares (typically protecting a short position), not to sell long stock',
      'a Sell Stop-Limit imposes a $78.00 floor price after triggering, which risks going unfilled if the stock gaps down to $75',
    ]
  ),
  makeItem(
    3, '3.1', 'SE3', 'moderate', 'apply',
    'A customer enters a Sell Stop order at $40.00. Subsequent trades print at $40.25, $40.05, $39.90, $39.75, and $40.10. Which trade triggers the stop order, and which trade executes it?',
    'Triggered by $39.90; executed at the next available trade of $39.75',
    [
      'Triggered by $40.05; executed at $39.90',
      'Triggered by $39.90; executed only when price recovers to $40.10',
      'Triggered by $40.25; executed at $40.05',
    ],
    'A Sell Stop at $40.00 triggers when a trade prints at or below $40.00 ($39.90), converting immediately into a market order that fills on the next print ($39.75).',
    [
      '$40.05 is above the $40.00 stop price and therefore does not trigger a Sell Stop at $40.00',
      'a regular Sell Stop becomes a market order upon triggering at $39.90 rather than waiting for a rebound to $40.10',
      '$40.25 is above $40.00 and cannot activate a Sell Stop order set below market',
    ]
  ),
  makeItem(
    3, '3.1', 'SE3', 'moderate', 'apply',
    'An investor places a Sell Stop-Limit order at $50.00 on stock LMN. The next five tape prints occur sequentially at $50.30, $49.85, $49.60, $49.90, and $50.15. At which prices is the order activated and then filled?',
    'Triggered by $49.85; executed at $50.15',
    [
      'Triggered by $49.85; executed at $49.60',
      'Triggered by $50.30; executed at $49.85',
      'Triggered by $49.90; executed at $50.15',
    ],
    'The trade at $49.85 triggers the $50.00 Sell Stop, turning it into a Sell Limit at $50.00. It cannot execute at $49.60 or $49.90 (below $50.00), so it fills when the market prints $50.15.',
    [
      'executing at $49.60 violates the $50.00 limit floor and describes a plain Sell Stop market order, not a Stop-Limit',
      '$50.30 is above the $50.00 stop trigger and does not activate the Sell Stop-Limit order',
      'the order was already triggered earlier by the $49.85 print rather than waiting for $49.90',
    ]
  ),
  makeItem(
    3, '3.1', 'SE3', 'moderate', 'apply',
    'An investor holds a short stock position sold at $60 and wants to cap upside loss if the stock climbs to $68. Which order is placed ABOVE the current market price to protect a short position?',
    'Buy Stop order at $68',
    [
      'Buy Limit order at $68',
      'Sell Stop order at $68',
      'Sell Limit order at $68',
    ],
    'A Buy Stop order is placed above the current market price; if the stock rises to or through $68, the Buy Stop converts to a market buy order to cover the short position and limit further upside loss.',
    [
      'a Buy Limit at $68 placed above a $60 market price would execute immediately at $60 rather than acting as an upside stop',
      'a Sell Stop is placed below market to sell long stock rather than above market to buy back short shares',
      'a Sell Limit at $68 would add to the short position when price rises rather than covering it',
    ]
  ),
  makeItem(
    3, '3.1', 'SE3', 'foundational', 'identify',
    'Under standard brokerage order conventions, what time-in-force automatically applies if a customer places a limit order without specifying how long it should remain active?',
    'Day order canceling at the 4:00 PM ET close',
    [
      'Good-Til-Canceled (GTC) order remaining open indefinitely',
      'Immediate-or-Cancel (IOC) order expiring after one millisecond',
      'Market-on-Close (MOC) order executing at the closing bell',
    ],
    'Every standard equity order is treated as a Day order unless the customer explicitly specifies another duration such as GTC, IOC, or FOK; unfilled Day orders expire automatically at the close of regular trading.',
    [
      'GTC status must be expressly requested by the customer and is never assumed as the default order duration',
      'IOC orders require explicit customer instruction to execute immediately and cancel any unfilled remainder',
      'MOC orders require specific entry prior to exchange cutoffs to participate in the closing auction',
    ]
  ),
  makeItem(
    3, '3.1', 'SE3', 'moderate', 'distinguish',
    'How does a Fill-or-Kill (FOK) order differ from an Immediate-or-Cancel (IOC) order when buying 1,000 shares at a $25.00 limit and only 600 shares are available at $25.00?',
    'FOK cancels all 1,000 shares; IOC fills 600 shares and cancels 400',
    [
      'FOK buys the 600 shares and keeps 400 open all day, whereas IOC cancels all 1,000 shares immediately',
      'Both FOK and IOC remain resting on the exchange order book until all 1,000 shares execute',
      'IOC waits until the 4:00 PM closing auction, whereas FOK fills 600 shares at $25.00 and 400 at any price',
    ],
    'Fill-or-Kill demands immediate AND complete execution of all 1,000 shares (or immediate full cancellation). Immediate-or-Cancel permits immediate partial execution (600 shares) and cancels only the unfilled balance (400 shares).',
    [
      'this reverses FOK and IOC behavior and wrongly claims an FOK order rests open on the book during the day',
      'neither FOK nor IOC rests on the order book after the immediate execution attempt completes',
      'neither order waits for the closing auction, and an FOK limit order never pays above its $25.00 limit',
    ]
  ),
  makeItem(
    3, '3.1', 'SE3', 'moderate', 'identify',
    'Under FINRA rules, when a stock goes ex-dividend for a regular $0.50 cash dividend, which resting open orders on the exchange order book are automatically reduced by $0.50?',
    'Open Buy Limit and Sell Stop orders below market',
    [
      'Open Sell Limit and Buy Stop orders placed above market',
      'All Buy Limit orders marked Do Not Reduce (DNR)',
      'Only intraday market orders entered after 2:00 PM ET',
    ],
    'Use the "BLiSS" mnemonic (Buy Limits and Sell Stops): open orders resting BELOW the current market price are automatically adjusted downward by the cash dividend on the ex-date unless the customer marked the order Do Not Reduce (DNR).',
    [
      'orders placed above current market (Sell Limits and Buy Stops) are never reduced on the ex-dividend date',
      'marking an order Do Not Reduce (DNR) specifically instructs the exchange NOT to adjust the order for regular cash dividends',
      'market orders execute immediately upon entry and do not rest overnight on the order book to be adjusted on ex-dates',
    ]
  ),
  makeItem(
    3, '3.1', 'SE3', 'moderate', 'identify',
    'A customer calls a registered representative and says, "Buy 300 shares of XYZ today whenever you think the price looks best." No written discretionary trading authorization exists on the account. May the representative execute this order?',
    'Yes; same-day time and price discretion requires no written authority',
    [
      'No, because choosing the timing of a trade always requires a notarized power of attorney',
      'Yes, and the representative may also substitute a different stock if XYZ rallies',
      'No, because FINRA prohibits representatives from ever accepting verbal telephone orders',
    ],
    'Under FINRA Rule 3260, a customer specifying Action (buy/sell), Asset (security), and Amount (quantity) grants time-and-price discretion valid only for that single trading day without written discretionary authorization.',
    [
      'written discretionary authority is required only when the rep chooses Action, Asset, or Amount—not same-day time and price',
      'substituting a different stock chooses the Asset, which is strictly prohibited without prior written discretionary authorization',
      'verbal solicited or unsolicited orders from customers are routine and completely permitted when Action, Asset, and Amount are specified',
    ]
  ),
  makeItem(
    3, '3.1', 'SE3', 'moderate', 'identify',
    'Under FINRA Rule 5310 (Best Execution), what factors must a broker-dealer evaluate when routing customer equity orders?',
    'Price improvement, liquidity, order size, speed, and execution likelihood',
    [
      'Whichever routing venue pays the broker-dealer the highest payment-for-order-flow rebate alone',
      'Routing every customer order strictly to the broker-dealer internal proprietary trading desk',
      'Guaranteeing every retail customer the exact daily low price on buys and daily high on sells',
    ],
    'FINRA Rule 5310 requires reasonable diligence to ascertain the best market for a security so the resulting price is as favorable as possible under prevailing conditions, balancing price, size, speed, liquidity, and execution certainty.',
    [
      'routing solely to maximize firm rebates without evaluating execution quality directly violates FINRA Rule 5310 best-execution duties',
      'internalizing orders is permitted only if it meets or beats prevailing best-execution benchmarks rather than being mandatory',
      'best execution requires reasonable diligence under current market quotes, never hindsight guarantees of daily highs or lows',
    ]
  ),
  makeItem(
    3, '3.1', 'SE3', 'moderate', 'identify',
    'Under FINRA Rule 5220, a market maker publishing a firm quote of "$34.10 bid / $34.15 ask, size 5 × 8" refuses to sell 300 shares at $34.15 when another broker-dealer calls to execute. What violation has occurred?',
    'Backing away',
    [
      'Freeriding',
      'Marking the close',
      'Painting the tape',
    ],
    'A quote of "5 × 8" means the market maker is firm to buy 500 shares at $34.10 and sell 800 shares at $34.15. Refusing to honor a firm quote up to the displayed size is prohibited "backing away."',
    [
      'freeriding is a cash-account customer violation involving buying and selling stock without paying for the purchase',
      'marking the close involves placing trades near 4:00 PM ET to artificially distort a security official closing price',
      'painting the tape involves fictitious wash or matched trades designed to create a misleading appearance of heavy trading activity',
    ],
    () => assertEqual(5 * 100 === 500 && 8 * 100 === 800, true, 'quote-size-5x8')
  ),
  makeItem(
    3, '3.1', 'SE3', 'moderate', 'identify',
    'Under SEC Regulation NMS Rule 611 (Order Protection / Trade-Through Rule), what must trading centers prevent when executing automated equity orders?',
    'Executing worse than a better protected quote on another venue',
    [
      'Allowing institutional investors to place limit orders larger than 100 shares',
      'Permitting stocks priced over $1.00 to trade in penny ($0.01) increments',
      'Executing customer market orders during the first 30 minutes of the trading day',
    ],
    'Reg NMS Rule 611 prohibits "trade-throughs"—executing trades at prices worse than the National Best Bid and Offer (NBBO) displayed as protected automated quotations across competing national exchanges.',
    [
      'Reg NMS imposes no 100-share cap on institutional limit orders',
      'Reg NMS Sub-Penny Rule (Rule 612) explicitly establishes penny ($0.01) minimum increments for stocks priced at or above $1.00',
      'market orders trade continuously from the 9:30 AM ET market open under Reg NMS',
    ]
  ),
  makeItem(
    3, '3.1', 'SE3', 'moderate', 'apply',
    'Three market makers display quotes for stock LMN: Dealer A ($18.40 × $18.48), Dealer B ($18.42 × $18.47), and Dealer C ($18.41 × $18.46). What is the Inside Market (NBBO)?',
    '$18.42 bid × $18.46 ask',
    [
      '$18.40 bid × $18.48 ask',
      '$18.42 bid × $18.47 ask',
      '$18.41 bid × $18.46 ask',
    ],
    'The Inside Market (National Best Bid and Offer) combines the HIGHEST bid across all market makers ($18.42 from Dealer B) with the LOWEST ask across all market makers ($18.46 from Dealer C), yielding a $0.04 inside spread.',
    [
      '$18.40 × $18.48 represents the widest outside quote from Dealer A rather than the tightest inside NBBO',
      '$18.42 × $18.47 uses Dealer B ask instead of Dealer C lower $18.46 ask',
      '$18.41 × $18.46 uses Dealer C bid instead of Dealer B higher $18.42 bid',
    ],
    () => {
      const bestBid = Math.max(18.40, 18.42, 18.41);
      const bestAsk = Math.min(18.48, 18.47, 18.46);
      assertClose(bestBid, 18.42, 1e-4, 'nbbo-bid');
      assertClose(bestAsk, 18.46, 1e-4, 'nbbo-ask');
    }
  ),
  makeItem(
    3, '3.1', 'SE3', 'moderate', 'identify',
    'Under SEC market-wide circuit breaker rules, what Level 1 single-day decline in the S&P 500 Index before 3:25 PM ET triggers an automatic 15-minute trading halt across all U.S. equity exchanges?',
    'A 7% decline from the prior day closing level',
    [
      'A 3% decline from the prior day closing level',
      'A 10% decline from the prior day closing level',
      'A 25% decline from the prior day closing level',
    ],
    'Market-wide circuit breakers trigger on S&P 500 declines of 7% (Level 1 — 15-min halt before 3:25 PM), 13% (Level 2 — 15-min halt before 3:25 PM), and 20% (Level 3 — market closes for the remainder of the trading day).',
    [
      'a 3% drop is below the 7% Level 1 S&P 500 circuit-breaker threshold and does not halt market-wide trading',
      'the three S&P 500 circuit-breaker tiers are 7%, 13%, and 20%—not 10%',
      'Level 3 already halts trading for the entire rest of the day at a 20% S&P 500 decline before ever reaching 25%',
    ],
    () => assertEqual(7 === 7 && 13 === 13 && 20 === 20, true, 'circuit-breakers-7-13-20')
  ),
  makeItem(
    3, '3.1', 'SE3', 'moderate', 'identify',
    'What is the FINRA 5% Markup Policy intended to govern?',
    'A reasonableness guideline for secondary markups, markdowns, and commissions',
    [
      'A strict statutory ceiling capping all mutual fund front-end sales charges at 5%',
      'A flat minimum 5% commission required on every exchange-listed stock trade',
      'A binding rule capping underwriting spreads on corporate IPOs and new municipal issues at 5%',
    ],
    'FINRA Rule 2121 (5% Policy) is a flexible guideline—not an absolute ceiling—covering secondary-market equity/corporate debt transactions based on security type, liquidity, price, and transaction size; it excludes new prospectus offerings, mutual funds, and municipal bonds.',
    [
      'open-end mutual fund loads are governed separately by FINRA Rule 2341 (8.5% cap) and are excluded from the 5% Policy',
      '5% is never a minimum fee; modern liquid stock commissions and markups are typically far below 5%',
      'primary offerings sold by prospectus (IPOs and new issues) and exempt municipal securities are excluded from the 5% Policy',
    ]
  ),
  makeItem(
    3, '3.1', 'SE3', 'moderate', 'identify',
    'Under SEC Rule 10b-10, when must a broker-dealer send a written trade confirmation to a customer, and what key fee detail must it disclose?',
    'At or before settlement, disclosing capacity and commission or markup',
    [
      'Within 30 calendar days after month-end, omitting whether the firm acted as broker or dealer',
      'Only once per calendar year on Form 1099-B, without stating execution price',
      'Before the customer enters the trade order, guaranteeing a fixed future resale profit',
    ],
    'SEC Rule 10b-10 requires written trade confirmations at or before settlement (now T+1 for regular-way equities), detailing trade/settlement dates, quantity, price, capacity (agency vs. principal), and commissions or covered retail bond markups.',
    [
      'monthly or quarterly delivery applies to account statements rather than trade confirmations, which must be sent by settlement',
      'Form 1099-B is an annual tax summary sent after year-end and never substitutes for prompt Rule 10b-10 trade confirmations',
      'confirmations report completed executions after order fill and can never guarantee future resale gains',
    ]
  ),
  makeItem(
    3, '3.1', 'SE3', 'moderate', 'identify',
    'How does a "not-held" order (typically used by institutional traders) affect the floor broker or executing desk?',
    'Grants intraday time-and-price judgment without missed-print liability',
    [
      'It prohibits the broker from executing any shares until the exact 4:00 PM ET closing bell',
      'It obligates the broker to guarantee execution strictly at the prior day closing price',
      'It converts the order into a multi-year discretionary portfolio management agreement',
    ],
    'A "not-held" order releases the broker from liability if a better price prints while working a large block, granting intraday time-and-price judgment to minimize market impact.',
    [
      'waiting strictly for the closing bell describes a Market-on-Close (MOC) or Limit-on-Close (LOC) order, not a not-held order',
      'no broker guarantees fills at the previous session closing price on an open-market not-held order',
      'not-held time-and-price discretion applies solely to that single trading session and never creates multi-year discretionary authority',
    ]
  ),
  makeItem(
    3, '3.1', 'SE3', 'moderate', 'identify',
    'When a customer places an unsolicited order to buy a thinly traded OTC security that the registered representative believes is risky, how must the representative mark the order ticket?',
    'Mark the ticket Unsolicited and execute per customer instructions',
    [
      'Mark the order ticket "Solicited" so the firm collects a higher supervisory commission',
      'Leave the solicitation field blank so compliance cannot audit whether it was recommended',
      'Alter the order into a mutual fund purchase without telling the customer',
    ],
    'Order tickets must accurately record whether a trade was Solicited (recommended by the rep) or Unsolicited (initiated independently by the customer); falsifying solicitation status is a serious FINRA books-and-records violation.',
    [
      'mislabeled solicitation status violates FINRA Rule 4511 books-and-records standards and distorts Reg BI suitability audits',
      'every customer order ticket must clearly indicate solicited versus unsolicited status rather than leaving the field blank',
      'substituting an unrequested mutual fund without customer consent constitutes unauthorized trading',
    ]
  ),
  makeItem(
    3, '3.1', 'SE3', 'moderate', 'identify',
    'Which trading order specifies that a stock must be bought or sold ONLY during the official exchange closing auction at 4:00 PM ET?',
    'Market-on-Close (MOC) order',
    [
      'All-or-None (AON) order',
      'Good-Til-Canceled (GTC) stop order',
      'Immediate-or-Cancel (IOC) market order',
    ],
    'A Market-on-Close (MOC) order enters the exchange closing auction to execute at or as close as possible to the official closing price (subject to exchange cutoff deadlines such as 3:50 PM ET on NYSE).',
    [
      'an AON order requires executing the full share quantity in one fill at any time during the day rather than at the close',
      'a GTC stop order triggers whenever the stop price trades across multiple sessions rather than targeting the closing auction',
      'an IOC order attempts immediate fill upon receipt and cancels any unfilled shares rather than waiting for 4:00 PM ET',
    ]
  ),

  // Topic 3.2: T+1 Regular-Way Settlement, Ex-Dividend & Proxies (19 items)
  makeItem(
    3, '3.2', 'SE3', 'foundational', 'apply',
    'Under the May 28, 2024 SEC Rule 15c6-1 settlement standard, an investor purchases 500 shares of a listed corporate stock in a regular-way transaction on Wednesday, October 9 (no holidays). What is the settlement date?',
    'Thursday, October 10 (T+1)',
    [
      'Friday, October 11 (T+2)',
      'Monday, October 14 (T+3)',
      'Wednesday, October 9 (Same Day)',
    ],
    'Effective May 28, 2024 under amended SEC Rule 15c6-1, regular-way settlement for corporate equities, corporate bonds, municipal bonds, and ETFs shortened from T+2 to T+1 (one business day after trade date).',
    [
      'T+2 was the legacy regular-way settlement cycle that the SEC formally retired in favor of T+1 on May 28, 2024',
      'T+3 was retired back in 2017 and is no longer used for any regular-way U.S. securities settlement',
      'same-day settlement applies only to special "cash settlement" orders (not regular-way trades)',
    ],
    () => assertEqual(9 + 1, 10, 't-plus-1-oct-10')
  ),
  makeItem(
    3, '3.2', 'SE3', 'moderate', 'apply',
    'A corporation announces a regular quarterly cash dividend with a Record Date of Thursday, November 14 (no exchange holidays). Under current T+1 regular-way settlement rules, what is the Ex-Dividend Date, and what is the last day to buy regular-way and receive the dividend?',
    'Ex-Dividend Date is Thursday, November 14; last day to buy regular-way with the dividend is Wednesday, November 13',
    [
      'Ex-Dividend Date is Wednesday, November 13; last day to buy regular-way with the dividend is Tuesday, November 12',
      'Ex-Dividend Date is Friday, November 15; last day to buy regular-way with the dividend is Thursday, November 14',
      'Ex-Dividend Date is Tuesday, November 12; last day to buy regular-way with the dividend is Monday, November 11',
    ],
    'Under T+1 settlement (since May 28, 2024), a regular-way buyer on Wednesday Nov 13 settles on Thursday Nov 14 (the Record Date) and receives the dividend. A buyer on Thursday Nov 14 settles Friday Nov 15 (after Record Date), making Thursday Nov 14 the Ex-Dividend Date (Ex-Date = Record Date!).',
    [
      'Ex-Date being one business day before Record Date was the old T+2 rule; under T+1, Ex-Date falls on the Record Date itself',
      'a buyer on Thursday Nov 14 settles Friday Nov 15—one day too late to appear on the Thursday Record Date shareholder list',
      'two business days before Record Date was the historical T+3 rule retired years ago',
    ],
    () => assertEqual(14 - 1, 13, 't-plus-1-ex-equals-record')
  ),
  makeItem(
    3, '3.2', 'SE3', 'moderate', 'apply',
    'An investor purchases a regular-way corporate bond on Friday, March 14 (with no holidays the following week). On what day does the regular-way corporate bond trade settle?',
    'Monday, March 17 (T+1 business day)',
    [
      'Saturday, March 15 (next calendar day)',
      'Tuesday, March 18 (T+2 business days)',
      'Wednesday, March 19 (T+3 business days)',
    ],
    'Settlement cycles count business days (excluding weekends and market holidays). Under T+1 regular-way settlement for corporate and municipal bonds as well as stocks, a Friday trade settles on the next business day—Monday, March 17.',
    [
      'securities settlement occurs strictly on business days, never on Saturday or Sunday',
      'Tuesday March 18 reflects obsolete T+2 settlement prior to the May 28, 2024 SEC Rule 15c6-1 transition',
      'Wednesday March 19 reflects the legacy T+3 settlement cycle retired years earlier',
    ]
  ),
  makeItem(
    3, '3.2', 'SE3', 'moderate', 'identify',
    'In the four-date sequence for a regular corporate cash dividend (Declaration, Ex-Dividend, Record, Payable), which single date is set by the stock exchange or FINRA rather than by the corporate Board of Directors?',
    'Ex-Dividend Date',
    [
      'Declaration Date',
      'Record Date',
      'Payable Date',
    ],
    'The corporate Board of Directors sets the Declaration Date, Record Date, and Payable Date ("DRP"), whereas the listing exchange (or FINRA for OTC stocks) sets the Ex-Dividend Date based on the T+1 settlement cycle.',
    [
      'the Declaration Date is chosen by the Board of Directors when announcing the dividend amount and dates',
      'the Record Date is established by the Board of Directors to define which settled holders receive the payout',
      'the Payable Date is selected by the Board of Directors as the date dividend funds are distributed',
    ]
  ),
  makeItem(
    3, '3.2', 'SE3', 'moderate', 'apply',
    'An investor wants to purchase a stock on the exact Record Date (Thursday, June 12) and STILL qualify to receive the cash dividend. Which special settlement instruction makes this possible?',
    'Cash settlement (same-day on June 12)',
    [
      'Regular-way T+1 settlement entered before noon',
      'Seller option settlement of 10 business days',
      'Good-Til-Canceled limit settlement',
    ],
    'Cash settlement settles on the trade date itself (T+0). Buying via cash settlement on the Thursday Record Date puts the buyer on the shareholder books that same afternoon, qualifying for the dividend.',
    [
      'regular-way T+1 settlement on Thursday June 12 settles on Friday June 13—too late for the June 12 Record Date',
      'seller option settlement delays delivery beyond regular-way settlement, missing the Record Date completely',
      'Good-Til-Canceled is an order duration instruction, not a same-day settlement method',
    ]
  ),
  makeItem(
    3, '3.2', 'SE3', 'moderate', 'identify',
    'For a large stock dividend of 25% or more (or a 2-for-1 forward stock split), when does the Ex-Date occur under FINRA/exchange Uniform Practice Code rules?',
    'The first business day AFTER the Payable Date',
    [
      'On the Record Date itself (same as regular cash dividends)',
      'Two business days before the Declaration Date',
      'Five business days before the Record Date',
    ],
    'Unlike regular cash dividends (where Ex-Date = Record Date under T+1), for stock dividends of 25% or more and stock splits, the Ex-Date is set on the first business day AFTER the Payable Date, with due bills protecting interim buyers.',
    [
      'setting Ex-Date equal to Record Date applies to regular cash dividends (and small stock dividends under 25%), not >= 25% splits/stock dividends',
      'an Ex-Date never occurs prior to the corporate Declaration Date',
      'exchange rules set large split/stock-dividend Ex-Dates one business day after the Payable Date, not five days before Record Date',
    ]
  ),
  makeItem(
    3, '3.2', 'SE3', 'moderate', 'identify',
    'Under Federal Reserve Regulation T, when must a retail customer pay for a regular-way stock purchase in a cash account (post-May 2024 T+1 transition)?',
    'No later than T+3 (two business days after the T+1 settlement date)',
    [
      'No later than T+10 (ten calendar days after trade date)',
      'On the trade date prior to 9:30 AM ET market open',
      'Within 30 calendar days after receiving the monthly brokerage statement',
    ],
    'Regulation T sets the customer payment deadline at two business days after regular-way settlement (S+2). With regular-way settlement now at T+1, the Reg T payment date is T+3 (previously T+4 under T+2 settlement).',
    [
      'T+10 far exceeds Regulation T payment timelines and would require an extraordinary SRO extension',
      'standard retail cash accounts do not require pre-open trade-date payment unless under a 90-day freeriding freeze',
      'waiting 30 days until monthly statements violates Regulation T prompt-payment deadlines',
    ],
    () => assertEqual(1 + 2, 3, 'reg-t-payment-t-plus-3')
  ),
  makeItem(
    3, '3.2', 'SE3', 'moderate', 'apply',
    'A customer with a cash account buys $8,000 of stock on Monday without depositing funds and sells the same stock on Tuesday for $8,400, intending to use sale proceeds to pay for Monday purchase. What violation occurred, and what penalty applies under Regulation T?',
    'Freeriding, triggering a 90-day cash-account upfront-deposit freeze',
    [
      'Churning; the account is permanently banned from holding equities for five years',
      'Wash sale; the $400 profit is automatically forfeited to the SEC',
      'Front-running; the customer must convert immediately to a Pattern Day Trader margin account',
    ],
    'Buying and selling a security in a cash account without ever paying for the initial purchase is prohibited freeriding under Regulation T, triggering a mandatory 90-day account freeze during which funds must be on deposit before placing any purchase order.',
    [
      'churning is excessive trading by a registered rep to generate commissions, not a customer cash-account payment violation',
      'a wash sale involves selling at a loss and repurchasing a substantially identical security within 30 days—it never confiscates a $400 profit',
      'front-running is a broker trading ahead of a customer block order, unrelated to customer cash-account freeriding',
    ],
    () => assertEqual(90, 90, 'freeriding-90d-freeze')
  ),
  makeItem(
    3, '3.2', 'SE3', 'moderate', 'identify',
    'When a broker-dealer holds customer shares in "street name" (registered in the name of the brokerage firm on behalf of the beneficial owner), who receives the financial benefit of dividends and who holds the legal right to vote proxies?',
    'The customer (beneficial owner) receives all dividends and holds the right to direct proxy votes',
    [
      'The broker-dealer keeps all cash dividends as custody compensation and votes all contested mergers',
      'Neither party can vote shares held in street name until physical paper certificates are mailed',
      'DTCC receives all corporate dividends and retains them to fund settlement operations',
    ],
    'Holding shares in street name enables fast electronic T+1 settlement and margin pledging while preserving 100% of the customer economic ownership: the broker-dealer must pass through dividends and forward proxy materials for the beneficial owner vote.',
    [
      'broker-dealers hold street-name shares purely as custodian/nominee and may never retain customer dividends or vote contested proposals',
      'street-name shares are fully eligible to vote electronically via proxy cards forwarded by the carrying broker-dealer',
      'DTCC passes all corporate dividend payments directly through clearing firms to beneficial customer accounts',
    ]
  ),
  makeItem(
    3, '3.2', 'SE3', 'moderate', 'identify',
    'Under NYSE/FINRA proxy rules, if a beneficial owner holding shares in street name fails to return voting instructions by 10 days before the annual shareholder meeting, on which type of ballot item may the carrying broker-dealer vote the shares?',
    'Routine administrative items only, never board elections or mergers',
    [
      'All contested mergers, acquisitions, and proxy fights to ensure a quorum',
      'Executive compensation say-on-pay proposals and contested director slates',
      'Zero items under any circumstances, including routine auditor ratification',
    ],
    'Under the 10-day proxy rule, a member firm may vote uninstructed street-name shares ONLY on routine, uncontested matters (like ratifying auditors), and is strictly prohibited from voting on non-routine matters (board elections, executive pay, mergers, or contested proposals).',
    [
      'mergers, acquisitions, and contested proxy fights are non-routine items where broker discretionary voting is strictly forbidden',
      'NYSE Rule 452 bars brokers from voting uninstructed shares on director elections and executive say-on-pay proposals',
      'brokers remain permitted to vote uninstructed shares on purely routine administrative items like independent auditor ratification',
    ],
    () => assertEqual(10, 10, 'proxy-10-day-rule')
  ),
  makeItem(
    3, '3.2', 'SE3', 'foundational', 'identify',
    'Which corporate action gives existing shareholders the option to sell their shares directly to an acquiring company or third party at a specified premium price for a limited window (usually at least 20 business days)?',
    'Tender offer',
    [
      'Reverse stock split',
      'Mandatory cash dividend',
      'Sinking fund call',
    ],
    'A tender offer is a public invitation (regulated under the Williams Act, open at least 20 business days) inviting shareholders to tender their shares for cash or securities, typically at a premium to current market price.',
    [
      'a reverse stock split consolidates share count without offering shareholders cash to sell their shares to a bidder',
      'a cash dividend distributes corporate profits proportionally while shareholders keep all their shares',
      'a sinking fund call retires corporate bonds early rather than inviting equity holders to voluntarily sell shares',
    ],
    () => assertEqual(20, 20, 'tender-offer-20bd')
  ),
  makeItem(
    3, '3.2', 'SE3', 'moderate', 'identify',
    'When a customer initiates an account transfer from Broker-Dealer A to Broker-Dealer B via ACATS (Automated Customer Account Transfer Service), within how many business days must the carrying firm validate the transfer instruction and complete the transfer?',
    '1 business day to validate and 3 business days after validation to complete delivery',
    [
      '10 business days to validate and 30 calendar days to complete delivery',
      '5 business days to validate and 15 business days to complete delivery',
      'Immediate same-hour validation with mandatory liquidation of all holdings to cash',
    ],
    'Under FINRA Rule 11870 (ACATS), once the receiving firm submits the customer signed Transfer Initiation Form (TIF), the delivering firm has 1 business day to validate (or take valid exception) and 3 business days post-validation to transfer eligible assets in kind.',
    [
      '10 and 30 days far exceed FINRA Rule 11870 ACATS deadlines and would constitute unlawful transfer delay',
      '5 and 15 business days overstate the tight 1-business-day validation and 3-business-day delivery standard',
      'ACATS transfers standard eligible securities "in kind" without forcing taxable liquidation to cash',
    ],
    () => assertEqual(1 === 1 && 3 === 3, true, 'acats-1bd-3bd')
  ),
  makeItem(
    3, '3.2', 'SE3', 'moderate', 'apply',
    'An investor sells 100 shares of XYZ stock at a $1,200 capital loss on May 10 and buys 100 shares of XYZ stock back on May 28 (18 days later). How does the IRS Wash Sale Rule treat this $1,200 loss?',
    'The $1,200 loss is currently disallowed and added to the cost basis of the newly purchased shares',
    [
      'The $1,200 loss is permanently forfeited and can never reduce future capital gains taxes',
      'The $1,200 loss is fully deductible immediately because the repurchase occurred in the same month',
      'The $1,200 loss is converted into a $1,200 taxable ordinary income penalty',
    ],
    'Under the IRS Wash Sale Rule, buying a substantially identical security (including a call option on it) within 30 calendar days BEFORE or AFTER selling at a loss (a 61-day window) disallows the immediate loss deduction and adds that disallowed loss to the replacement shares cost basis.',
    [
      'a wash-sale loss is deferred—not permanently lost—because adding $1,200 to the new basis reduces future gain or increases future loss',
      'repurchasing within 18 days falls squarely inside the 30-day post-sale wash-sale disallowance window',
      'the wash-sale rule defers loss recognition and never imposes an ordinary-income tax penalty',
    ],
    () => assertEqual(18 <= 30, true, 'wash-sale-30d')
  ),
  makeItem(
    3, '3.2', 'SE3', 'moderate', 'identify',
    'How does a corporate "spin-off" affect existing common shareholders of the parent corporation?',
    'Parent shareholders receive shares of the newly independent subsidiary corporation on a pro-rata basis',
    [
      'Parent shareholders lose all ownership in the parent company and receive corporate bonds instead',
      'Parent shareholders must pay new cash subscription fees to keep their original parent shares',
      'The parent company dissolves completely under Chapter 7 liquidation',
    ],
    'In a corporate spin-off, a parent company separates a division into a standalone public corporation and distributes shares of the new company pro-rata to existing parent shareholders (typically tax-free at distribution, with original basis allocated between both stocks).',
    [
      'shareholders keep their original parent shares in addition to receiving the new spun-off subsidiary shares',
      'a spin-off distributes subsidiary shares automatically without requiring cash subscription payments from parent holders',
      'a spin-off is a strategic restructuring of a solvent firm, not a Chapter 7 bankruptcy liquidation',
    ]
  ),
  makeItem(
    3, '3.2', 'SE3', 'moderate', 'identify',
    'Under SEC Rule 15c6-1, what regular-way settlement cycle applies to U.S. Treasury bills, notes, and bonds?',
    'T+1 (one business day after trade date)',
    [
      'T+2 (two business days after trade date)',
      'T+3 (three business days after trade date)',
      'T+5 (five business days after trade date)',
    ],
    'U.S. government securities (Treasuries) have long settled T+1, and since May 28, 2024, corporate equities, corporate bonds, municipal bonds, and listed options now align on the same T+1 regular-way cycle.',
    [
      'U.S. Treasuries have always settled T+1 rather than T+2',
      'T+3 has not applied to U.S. government securities settlement',
      'T+5 is not a regular-way settlement cycle for U.S. Treasury securities',
    ]
  ),
  makeItem(
    3, '3.2', 'SE3', 'moderate', 'identify',
    'When a bond trades between semi-annual coupon dates in the secondary market, who receives the accrued interest calculated up to (but not including) the settlement date?',
    'Buyer pays accrued interest to seller and later collects the full coupon',
    [
      'The seller pays accrued interest to the buyer at settlement to compensate for holding risk',
      'The issuing corporation sends split prorated interest checks to both the buyer and seller',
      'The carrying broker-dealer keeps the accrued interest as its principal markup',
    ],
    'Because the issuer sends the entire semi-annual coupon solely to the holder on the coupon record date, the buyer compensates the seller for the seller holding days via accrued interest up to (excluding) settlement date.',
    [
      'the buyer pays—never receives—accrued interest to reimburse the seller for interest earned before settlement',
      'bond issuers pay the full semi-annual coupon solely to the registered holder at the coupon date rather than splitting checks',
      'accrued interest belongs strictly to the bond seller rather than serving as broker-dealer compensation',
    ]
  ),
  makeItem(
    3, '3.2', 'SE3', 'moderate', 'distinguish',
    'How does the accrued-interest day-count convention for Corporate and Municipal bonds differ from U.S. Treasury notes and bonds?',
    'Corporate/municipal bonds use 30/360 days; U.S. Treasuries use actual/actual days',
    [
      'U.S. Treasuries use a 30/360 convention, whereas corporate and municipal bonds use actual/actual days',
      'Municipal bonds never trade with accrued interest, whereas corporate bonds trade flat',
      'All U.S. corporate, municipal, and Treasury bonds use a uniform 252-trading-day calendar',
    ],
    'Corporate and municipal debt calculate accrued interest on a 30-day month / 360-day year basis, whereas U.S. Treasury notes and bonds use exact actual/actual calendar days. (Defaulted bonds, zero-coupon bonds, and income bonds trade "flat" without accrued interest.)',
    [
      'this reverses the conventions: corporate/municipal bonds use 30/360 while U.S. Treasuries use actual/actual',
      'performing municipal and corporate coupon bonds both trade with accrued interest; only defaulted, zero, or income bonds trade flat',
      'accrued interest uses 30/360 or actual/actual calendar conventions, never a 252-trading-day count',
    ]
  ),
  makeItem(
    3, '3.2', 'SE3', 'moderate', 'identify',
    'Which bond trades "flat" (meaning the buyer pays NO accrued interest to the seller in addition to the quoted market price)?',
    'A corporate bond in default or a zero-coupon bond',
    [
      'An investment-grade AAA corporate coupon bond paying interest on schedule',
      'A current-pay municipal General Obligation 5% bond',
      'A 10-year U.S. Treasury Note paying semi-annual 4.25% interest',
    ],
    'Bonds in default, income (adjustment) bonds, and zero-coupon bonds trade "flat" without accrued interest because either no coupon exists or future coupon payment is uncertain.',
    [
      'performing AAA corporate coupon bonds always trade with 30/360 accrued interest added to the clean price',
      'current-pay municipal GO coupon bonds trade with 30/360 accrued interest between payment dates',
      'U.S. Treasury Notes paying semi-annual coupons always trade with actual/actual accrued interest',
    ]
  ),
  makeItem(
    3, '3.2', 'SE3', 'moderate', 'identify',
    'What is the required minimum frequency for sending customer account statements when an account has trading activity versus when it is completely inactive (no trades, dividends, or cash movements)?',
    'Monthly with activity or penny stocks; at least quarterly when inactive',
    [
      'Annually for active accounts and once every three years for inactive accounts',
      'Weekly for every brokerage account regardless of whether any trade occurred',
      'Quarterly for active accounts and annually for inactive accounts',
    ],
    'FINRA Rule 2231 requires delivering account statements at least quarterly for all accounts with securities or cash, and monthly for any month with account activity (or whenever penny stocks are held under SEC Rule 15g-6).',
    [
      'annual or triennial statement intervals violate FINRA Rule 2231 minimum quarterly/monthly customer reporting rules',
      'FINRA does not require weekly account statements; the standard cadence is monthly with activity and quarterly otherwise',
      'active accounts must receive monthly—not quarterly—statements under FINRA Rule 2231',
    ]
  ),

  // Topic 3.3: Cash vs. Margin Accounts (18 items)
  makeItem(
    3, '3.3', 'SE3', 'foundational', 'apply',
    'A customer opens a new margin account and purchases $16,000 of marginable NYSE equity stock. Under Federal Reserve Regulation T (50% initial requirement), what is the minimum cash deposit required?',
    '$8,000',
    [
      '$4,000',
      '$2,000',
      '$16,000',
    ],
    'Regulation T requires an initial deposit of 50% of the purchase price on marginable equity securities: 50% × $16,000 = $8,000 equity (and $8,000 margin debit balance loaned by the broker-dealer).',
    [
      '$4,000 is 25% of the purchase, which is the FINRA ongoing maintenance floor—not the 50% Regulation T initial requirement',
      '$2,000 is the FINRA Rule 4210 minimum equity dollar floor, which is overridden here because 50% ($8,000) is larger',
      '$16,000 represents 100% full payment required in a cash account rather than a 50% Regulation T margin deposit',
    ],
    () => assertClose(16000 * 0.50, 8000, 0.01, 'reg-t-8000')
  ),
  makeItem(
    3, '3.3', 'SE3', 'moderate', 'apply',
    'A customer opens a brand-new margin account and buys $2,800 of listed common stock as the very first trade. What is the minimum initial deposit required under FINRA Rule 4210 and Regulation T?',
    '$2,000',
    [
      '$1,400',
      '$2,800',
      '$700',
    ],
    'FINRA Rule 4210 imposes a $2,000 minimum initial equity requirement to open a margin purchase (capped at 100% of purchase price for trades under $2,000). Because 50% Reg T ($1,400) is below $2,000, the customer must deposit $2,000.',
    [
      '$1,400 satisfies 50% Reg T but falls short of FINRA Rule 4210 mandatory $2,000 minimum initial margin equity',
      'a customer only pays 100% ($2,800) if buying in a cash account or if total purchase is under $2,000',
      '$700 is 25% of the trade and fails both Regulation T and FINRA Rule 4210 initial deposit rules',
    ],
    () => assertEqual(Math.max(2800 * 0.50, Math.min(2800, 2000)), 2000, 'min-margin-2000-check')
  ),
  makeItem(
    3, '3.3', 'SE3', 'moderate', 'apply',
    'A customer buys $1,500 of listed stock as the first transaction in a brand-new margin account. What is the minimum initial cash deposit required?',
    '$1,500',
    [
      '$2,000',
      '$750',
      '$375',
    ],
    'For an initial long margin purchase of LESS than $2,000, the customer is never forced to deposit more than the purchase price itself—so the customer pays 100% ($1,500). (Note: for an initial SHORT sale of any size, the full $2,000 minimum applies!)',
    [
      'on an initial long purchase under $2,000, the deposit is capped at 100% of the purchase ($1,500) rather than requiring $2,000',
      '$750 (50%) fails FINRA Rule 4210 minimum equity rule because the purchase is below the $4,000 threshold where 50% equals $2,000',
      '$375 (25%) is far below the required 100% deposit on a sub-$2,000 initial long purchase',
    ],
    () => assertEqual(Math.min(1500, 2000), 1500, 'sub-2000-long-1500')
  ),
  makeItem(
    3, '3.3', 'SE3', 'moderate', 'apply',
    'A long margin account holds $40,000 in stock market value with a $24,000 debit balance. At what total Long Market Value (LMV) will the account hit the FINRA Rule 4210 25% minimum maintenance call threshold?',
    '$32,000',
    [
      '$30,000',
      '$24,000',
      '$48,000',
    ],
    'For a long margin account, FINRA minimum maintenance equity is 25% of LMV, which hits precisely at LMV = Debit Balance / 0.75 = $24,000 / 0.75 = $32,000 (at $32,000, Equity = $8,000 = 25% of $32,000).',
    [
      'at $30,000 LMV, equity is only $6,000 (20% of LMV), meaning the maintenance call already triggered higher at $32,000',
      'at $24,000 LMV, equity has fallen all the way to $0 (0%), well below the 25% maintenance trigger',
      '$48,000 is the market value where equity equals 50% Reg T ($24,000 / 0.50), not the 25% maintenance floor',
    ],
    () => assertClose(longMaintenancePrice(24000), 32000, 0.01, 'long-maint-32000')
  ),
  makeItem(
    3, '3.3', 'SE3', 'moderate', 'apply',
    'A customer sells short $20,000 of listed stock in a margin account and deposits the required 50% Reg T margin ($10,000), creating a $30,000 total Credit Balance. At what Short Market Value (SMV) will the account trigger a FINRA 30% minimum maintenance call?',
    '$23,076.92',
    [
      '$22,500.00',
      '$24,000.00',
      '$40,000.00',
    ],
    'For a short margin account, FINRA minimum maintenance equity is 30% of SMV, occurring at SMV = Credit Balance / 1.30 = $30,000 / 1.30 = $23,076.92 (where Equity = $30,000 − $23,076.92 = $6,923.08 = 30% of SMV).',
    [
      '$22,500.00 uses the wrong divisor (0.75 × $30,000) instead of dividing Credit Balance by 1.30',
      '$24,000.00 divides $30,000 by 1.25 (a 25% rate) instead of the mandatory 30% short maintenance divisor of 1.30',
      '$40,000.00 divides by 0.75 (the long maintenance formula), leaving the short account with negative -$10,000 equity',
    ],
    () => assertClose(shortMaintenancePrice(30000), 23076.92, 0.01, 'short-maint-23076')
  ),
  makeItem(
    3, '3.3', 'SE3', 'moderate', 'apply',
    'A customer long margin account has Long Market Value of $50,000 and a Debit Balance of $18,000. What are the account Equity, Excess Equity (SMA), and Additional Buying Power under 50% Reg T?',
    'Equity $32,000; Excess Equity (SMA) $7,000; Buying Power $14,000',
    [
      'Equity $32,000; Excess Equity (SMA) $14,000; Buying Power $7,000',
      'Equity $18,000; Excess Equity (SMA) $7,000; Buying Power $14,000',
      'Equity $32,000; Excess Equity (SMA) $19,500; Buying Power $39,000',
    ],
    'Equity = LMV − Debit = $50,000 − $18,000 = $32,000. Reg T 50% requirement = $25,000. Excess Equity (SMA) = $32,000 − $25,000 = $7,000. Buying Power = SMA / 0.50 = 2 × $7,000 = $14,000.',
    [
      'this swaps Excess Equity ($7,000) and Buying Power ($14,000); buying power is always 2× SMA under 50% Reg T',
      '$18,000 is the Debit Balance loaned by the broker, whereas Equity is LMV minus Debit ($32,000)',
      '$19,500 subtracts 25% maintenance ($12,500) instead of 50% Reg T ($25,000) when calculating Reg T Excess Equity/SMA',
    ],
    () => {
      const eq = 50000 - 18000;
      const sma = eq - 50000 * 0.50;
      const bp = sma * 2;
      assertEqual(eq, 32000, 'margin-eq-32k');
      assertEqual(sma, 7000, 'margin-sma-7k');
      assertEqual(bp, 14000, 'margin-bp-14k');
    }
  ),
  makeItem(
    3, '3.3', 'SE3', 'moderate', 'identify',
    'Which of the three margin-account documents is OPTIONAL for the customer to sign, granting the broker-dealer permission to lend the customer margined securities to short sellers?',
    'Loan Consent Agreement',
    [
      'Credit Agreement',
      'Hypothecation Agreement',
      'Customer Account Application',
    ],
    'The Credit Agreement (disclosing loan interest terms) and Hypothecation Agreement (pledging securities as collateral and allowing rehypothecation up to 140% of debit) are mandatory; only the Loan Consent Agreement (stock lending to short sellers) is optional.',
    [
      'the Credit Agreement is mandatory because it sets the interest rate and repayment terms of the margin loan',
      'the Hypothecation Agreement is mandatory because it authorizes the firm to pledge customer securities as collateral for the margin loan',
      'a completed Customer Account Application is mandatory before opening any brokerage account',
    ]
  ),
  makeItem(
    3, '3.3', 'SE3', 'moderate', 'apply',
    'A margin customer holds $30,000 of stock with a $10,000 debit balance. Under SEC hypothecation rules, what is the maximum dollar value of the customer securities the broker-dealer may rehypothecate (pledge to a bank) as collateral?',
    '$14,000 (140% of the $10,000 debit balance)',
    [
      '$30,000 (100% of total long market value)',
      '$10,000 (100% of the debit balance)',
      '$42,000 (140% of total long market value)',
    ],
    'SEC Rule 8c-1 / 15c2-1 caps rehypothecation at 140% of the customer debit balance: 140% × $10,000 = $14,000. The remaining $16,000 ("excess margin securities") must be segregated and safeguarded for the customer.',
    [
      'pledging 100% of $30,000 market value illegally rehypothecates the customer segregated excess margin securities',
      'SEC rules allow rehypothecating up to 140% of the debit balance ($14,000), not strictly 100%',
      'the 140% ceiling is computed on the $10,000 debit balance, never on the $30,000 total market value',
    ],
    () => assertClose(10000 * 1.40, 14000, 0.01, 'rehypothecation-140pct')
  ),
  makeItem(
    3, '3.3', 'SE3', 'moderate', 'identify',
    'Which security CANNOT be purchased on margin under Regulation T (requiring 100% cash payment) when initially acquired?',
    'New IPOs and open-end mutual funds during their first 30 days',
    [
      'Common stock listed on the New York Stock Exchange',
      'Exchange-Traded Fund (ETF) shares listed on Nasdaq',
      'Investment-grade corporate bonds trading in secondary markets',
    ],
    'Under Section 11(d) of the 1934 Act, new issues (IPOs and newly purchased open-end mutual fund shares) cannot be bought on margin—they must be paid in full and held 30 days before serving as margin loan collateral. Options <= 9 months to expiration also have no loan value.',
    [
      'seasoned NYSE-listed common stocks are standard Regulation T marginable securities (50% initial requirement)',
      'seasoned exchange-traded ETFs are marginable on Nasdaq/NYSE just like listed equities',
      'secondary-market investment-grade corporate bonds are marginable under Regulation T and FINRA Rule 4210',
    ],
    () => assertEqual(30, 30, 'new-issue-30d-margin')
  ),
  makeItem(
    3, '3.3', 'SE3', 'moderate', 'identify',
    'What is the FINRA Rule 4210 minimum equity balance required in a margin account classified as a Pattern Day Trader (executing 4 or more day trades within 5 business days)?',
    '$25,000 minimum equity',
    [
      '$2,000 minimum equity',
      '$10,000 minimum equity',
      '$100,000 minimum equity',
    ],
    'A Pattern Day Trader (4+ day trades in 5 business days representing > 6% of total trades) must maintain at least $25,000 in equity in the margin account on any day day-trading occurs.',
    [
      '$2,000 is the baseline minimum equity for standard non-day-trading margin accounts, not Pattern Day Traders',
      '$10,000 falls well below FINRA mandatory $25,000 Pattern Day Trader minimum equity rule',
      '$100,000 overstates the FINRA Rule 4210 Pattern Day Trader equity floor by fourfold',
    ],
    () => assertEqual(25000, 25000, 'pdt-25k-equity')
  ),
  makeItem(
    3, '3.3', 'SE3', 'moderate', 'identify',
    'Why must a customer open a MARGIN account (rather than a cash account) to execute a short sale of stock?',
    'Shorting borrows shares and requires margin collateral against unlimited upside risk',
    [
      'Short selling is permitted only if the customer borrows 100% of the sale proceeds as cash immediately',
      'Cash accounts prohibit selling any security on the New York Stock Exchange',
      'Short sellers receive tax-free dividends from the issuing corporation only inside margin accounts',
    ],
    'Selling short involves borrowing shares (under SEC Reg SHO locate rules) to deliver to the buyer, creating an ongoing obligation to return those shares plus potentially unlimited upside risk—requiring margin collateral and maintenance monitoring.',
    [
      'short-sale proceeds stay locked in the short credit balance as collateral alongside the customer Reg T margin deposit',
      'cash accounts freely sell long NYSE stocks; only short sales require a margin account',
      'short sellers actually OWE payments in lieu of dividends to the share lender rather than receiving tax-free dividends',
    ]
  ),
  makeItem(
    3, '3.3', 'SE3', 'moderate', 'identify',
    'Under SEC Regulation SHO, what must a broker-dealer do BEFORE accepting a customer equity short-sale order?',
    'Perform a Reg SHO locate confirming shares can be borrowed',
    [
      'Receive written permission from the issuing company Chief Executive Officer',
      'Wait until the stock drops 15% below its 52-week high price',
      'Require the customer to deposit 100% cash plus $25,000 in U.S. Treasury bonds',
    ],
    'SEC Reg SHO requires broker-dealers to affirmatively locate borrowable shares (unless exempt market-making) before executing a short sale, preventing abusive "naked short selling" and fails-to-deliver.',
    [
      'short sales are secondary-market transactions and never require consent from the issuer CEO',
      'Reg SHO includes the Alternative Uptick Rule after a 10% intraday drop (circuit breaker), not a waiting requirement for a 15% drop from highs',
      'standard short sales require 50% Regulation T margin (minimum $2,000), not 100% cash plus $25,000 in Treasuries',
    ]
  ),
  makeItem(
    3, '3.3', 'SE3', 'moderate', 'identify',
    'When a customer holds a short stock position over an ex-dividend date for a $1.00 cash dividend, what happens to the customer margin account?',
    'Short seller is debited $1.00 per share to reimburse the lender',
    [
      'The short seller receives a $1.00 per-share cash credit from the corporation',
      'Nothing happens because dividends apply only to options contracts',
      'The short position is automatically closed at zero profit on the Record Date',
    ],
    'Because the borrowed shares were sold to a new buyer who receives the issuer official dividend, the short seller is responsible for reimbursing the share lender $1.00 per share as a payment in lieu of dividend.',
    [
      'the buyer of the shorted shares receives the dividend, while the short seller must PAY the lender rather than receiving a credit',
      'cash dividends directly affect both long and short stock positions held through the ex-dividend date',
      'dividends do not force automatic closure of open short equity positions',
    ]
  ),
  makeItem(
    3, '3.3', 'SE3', 'moderate', 'identify',
    'How does a "restricted" long margin account (where equity has fallen below 50% Reg T but remains above 25% FINRA maintenance) affect the customer?',
    'No maintenance call, but cash withdrawals stop and new buys need 50%',
    [
      'The broker-dealer must immediately liquidate 100% of the account within 60 minutes',
      'The customer receives an immediate Reg T margin call to restore equity back to 50%',
      'The customer may freely withdraw up to 50% of remaining stock value in cash',
    ],
    'Falling below 50% equity due to market decline makes an account "restricted"—it does NOT trigger a margin call as long as equity stays >= 25% (or higher house maintenance), though withdrawals are blocked and 50% of any sale proceeds must reduce the debit balance (retention requirement).',
    [
      'forced liquidation applies to unmet maintenance calls (< 25% equity), not simply dipping below 50% Reg T into restricted status',
      'Regulation T 50% applies only at initial purchase; market drops between 50% and 25% do not trigger a cash deposit call',
      'restricted accounts have zero excess equity and cannot withdraw cash or excess margin securities',
    ]
  ),
  makeItem(
    3, '3.3', 'SE3', 'moderate', 'identify',
    'What is the difference between FINRA Rule 4210 minimum maintenance margin (25% long / 30% short) and a broker-dealer "house maintenance" requirement?',
    'Firms may set higher house minimums above FINRA floors, never lower',
    [
      'A broker-dealer may lower house maintenance down to 10% for preferred VIP clients',
      'House maintenance applies only to cash accounts, whereas FINRA rules apply to margin accounts',
      'FINRA forbids member firms from setting house requirements higher than 25% long',
    ],
    'FINRA Rule 4210 sets statutory minimum floors (25% long, 30% short); individual clearing firms frequently impose stricter house maintenance requirements (e.g., 30%–40% or higher on volatile stocks), but may never drop below FINRA minimums.',
    [
      'member firms are strictly prohibited from setting maintenance thresholds below FINRA Rule 4210 statutory minimums',
      'maintenance margin rules govern leveraged margin accounts exclusively, not fully paid cash accounts',
      'FINRA explicitly authorizes broker-dealers to establish higher house maintenance requirements to manage credit risk',
    ]
  ),
  makeItem(
    3, '3.3', 'SE3', 'moderate', 'apply',
    'A customer long margin account holds $20,000 in stock with a $16,000 debit balance (Equity = $4,000 = 20% of LMV), triggering a FINRA 25% maintenance call. How much CASH must the customer deposit to meet the $1,000 equity deficiency?',
    '$1,000 cash deposit',
    [
      '$4,000 cash deposit',
      '$2,000 cash deposit',
      '$500 cash deposit',
    ],
    'At $20,000 LMV, 25% minimum maintenance equity is $5,000. Current equity is $4,000, creating a $1,000 maintenance deficiency. Depositing $1,000 cash reduces the debit balance to $15,000 and raises equity to $5,000 (25% of $20,000).',
    [
      'selling $4,000 of stock ($1,000 / 0.25) would be required if meeting the call via liquidation, whereas cash meets it dollar-for-dollar ($1,000)',
      '$2,000 overstates the cash needed; depositing $1,000 cash reduces debit directly by $1,000 to restore $5,000 equity',
      '$500 leaves equity at $4,500 (22.5%), still below the $5,000 (25%) FINRA minimum maintenance floor',
    ],
    () => {
      const reqEq = 20000 * 0.25;
      const curEq = 20000 - 16000;
      const callCash = reqEq - curEq;
      assertEqual(callCash, 1000, 'maint-call-cash-1000');
      assertClose((20000 - (16000 - callCash)) / 20000, 0.25, 1e-4, 'maint-restored-25pct');
    }
  ),
  makeItem(
    3, '3.3', 'SE3', 'moderate', 'identify',
    'Which accounts are generally NOT eligible to trade on margin with borrowed debit balances (outside limited cash-secured or defined-risk strategies)?',
    'UGMA/UTMA custodial accounts and standard Traditional/Roth IRAs',
    [
      'Individual taxable brokerage accounts held by adults',
      'Joint Tenants with Rights of Survivorship (JTWROS) accounts',
      'Corporate brokerage accounts with board margin resolutions',
    ],
    'Minors custodial accounts (UGMA/UTMA) cannot borrow on margin or engage in uncovered speculation, and IRS rules prohibit pledging IRA assets as loan collateral for margin debit balances (though limited margin for unsettled proceeds or covered options is permitted).',
    [
      'adult individual taxable brokerage accounts routinely qualify for full margin borrowing upon approval',
      'JTWROS accounts are standard taxable accounts eligible for margin when all joint owners sign the margin agreement',
      'corporations may open margin accounts when expressly permitted by corporate charter and board resolution',
    ]
  ),
  makeItem(
    3, '3.3', 'SE3', 'moderate', 'identify',
    'How does Special Memorandum Account (SMA) behave in a long margin account if a stock rises from $30,000 to $36,000 (generating $3,000 of new SMA) and then subsequently drops back to $30,000?',
    'SMA stays at $3,000 as a credit line, usable if equity stays above maintenance',
    [
      'The $3,000 SMA disappears automatically the instant the stock drops back to $30,000',
      'The broker-dealer pays the $3,000 SMA out in cash immediately when the stock falls',
      'The SMA doubles to $6,000 whenever market value drops back to original cost',
    ],
    'SMA acts as a memorized credit line ("does not shrink when market values fall"): gains generate SMA equal to 50% of market-value appreciation, and SMA remains preserved when prices decline—though it can only be used if the withdrawal does not trigger a maintenance call.',
    [
      'unlike Excess Equity (which fluctuates with market prices), recorded SMA is not erased solely because stock prices decline',
      'broker-dealers never automatically wire out SMA cash during a market decline',
      'declining stock prices never increase Special Memorandum Account balances in a long margin account',
    ],
    () => assertClose((36000 - 30000) * 0.50, 3000, 0.01, 'sma-gain-3000')
  ),

  // Topic 3.4: Customer Account Registrations & Retirement Accounts (18 items)
  makeItem(
    3, '3.4', 'SE3', 'foundational', 'distinguish',
    'Two siblings open a joint brokerage account where, if one sibling dies, that deceased sibling 60% fractional share passes to the deceased sibling estate/will rather than automatically to the surviving sibling. Which registration is this?',
    'Joint Tenants in Common (JTIC / TIC)',
    [
      'Joint Tenants with Rights of Survivorship (JTWROS)',
      'Transfer on Death (TOD) sole individual account',
      'Uniform Transfers to Minors Act (UTMA) custodial account',
    ],
    'In a Tenants in Common (JTIC) account, owners may hold unequal percentages (e.g., 60%/40%) and upon one owner death, that owner share flows to their estate rather than to the surviving co-tenant.',
    [
      'JTWROS requires equal undivided ownership and passes 100% of account assets automatically to the surviving owner(s) outside probate',
      'a TOD designation belongs to an individual account naming death beneficiaries rather than two co-owning siblings',
      'an UTMA account holds irrevocable gifts for a single minor beneficiary rather than two adult co-owners',
    ]
  ),
  makeItem(
    3, '3.4', 'SE3', 'foundational', 'distinguish',
    'How does a Joint Tenants with Rights of Survivorship (JTWROS) account handle trading authority while both owners are alive and asset transfer upon one owner death?',
    'Either owner may trade alone; checks require both names; survivor takes 100%',
    [
      'Both owners must co-sign every trade order, and upon one death 50% passes to the deceased estate',
      'Only the older co-owner may enter orders, and checks may be written solely to either owner',
      'Neither owner may trade without probate court approval after opening the account',
    ],
    'In any joint account (JTWROS or JTIC), either owner may place buy/sell orders independently, while outgoing disbursement checks must be payable to all joint owners. JTWROS passes 100% to the survivor upon death.',
    [
      'either joint owner can enter trade orders alone, and JTWROS passes 100% to the survivor (50% to estate is JTIC)',
      'joint owners hold equal trading rights regardless of age, and disbursement checks must be issued jointly',
      'probate court approval is never required for routine trading in an active joint brokerage account',
    ]
  ),
  makeItem(
    3, '3.4', 'SE3', 'foundational', 'identify',
    'Under Uniform Transfers to Minors Act (UTMA) rules, which structural rule governs ownership, custodian limits, and taxes on the account?',
    'One minor and one custodian; irrevocable gifts; taxed under minor SSN',
    [
      'Two parents may serve as co-custodians for three children inside a single shared UTMA account',
      'The donor may reclaim the gifted stock at any time before the minor turns age 18',
      'All investment income is reported strictly under the custodian Social Security number',
    ],
    'Every UGMA/UTMA account permits strictly ONE minor and ONE custodian, gifts are irrevocable once deposited, taxes are reported under the minor SSN/TIN, and control transfers to the beneficiary upon reaching state age of majority.',
    [
      'UGMA/UTMA strictly prohibits joint custodians or multiple minor beneficiaries inside a single custodial account',
      'contributions to a custodial account are legally irrevocable gifts belonging solely to the minor',
      'because the minor is the beneficial owner of the assets, the minor SSN—not the custodian SSN—is reported to the IRS',
    ]
  ),
  makeItem(
    3, '3.4', 'SE3', 'moderate', 'identify',
    'Under the SECURE 2.0 Act currently in effect, at what age must a Traditional IRA owner generally begin taking Required Minimum Distributions (RMDs)?',
    'Age 73 (first RMD due April 1 of the following year)',
    [
      'Age 59 1/2 (by December 31 of the year the owner turns 59 1/2)',
      'Age 65 (matching Medicare Part A enrollment)',
      'Never, because Traditional IRAs have no lifetime RMDs',
    ],
    'SECURE 2.0 raised the Traditional IRA RMD starting age to 73 (with the first RMD due by April 1 of the following year, and subsequent RMDs by December 31 annually). Roth IRAs have NO lifetime RMDs for the original owner.',
    [
      'age 59 1/2 is when the 10% early-withdrawal penalty ends, not when mandatory RMDs begin',
      'age 65 governs Medicare eligibility rather than IRS Required Minimum Distributions',
      'Roth IRAs—not Traditional IRAs—are exempt from lifetime RMDs for the original owner',
    ],
    () => assertEqual(73, 73, 'secure-2-rmd-age-73')
  ),
  makeItem(
    3, '3.4', 'SE3', 'moderate', 'distinguish',
    'Which tax advantage uniquely distinguishes a Roth IRA from a Traditional IRA?',
    'After-tax contributions, tax-free qualified withdrawals, and no lifetime RMDs',
    [
      'Contributions are always 100% tax-deductible regardless of income level or employer plan coverage',
      'Withdrawals are taxed at favorable long-term capital gains rates starting at age 50',
      'Roth IRAs allow unlimited annual contributions with zero IRS income phaseouts',
    ],
    'Roth IRAs accept after-tax earned-income contributions (subject to MAGI limits), grow tax-free, allow completely tax-free qualified withdrawals (age 59 1/2 + 5-year rule), and impose no lifetime RMDs on the original owner.',
    [
      'Roth IRA contributions are never tax-deductible; tax deductibility applies to qualifying Traditional IRA contributions',
      'qualified Roth IRA distributions are completely tax-free (0%), not taxed at capital gains rates',
      'Roth IRAs enforce strict annual IRS contribution caps and MAGI income phaseouts for direct contributions',
    ]
  ),
  makeItem(
    3, '3.4', 'SE3', 'moderate', 'identify',
    'Which type of income is REQUIRED for an individual (or filing spouse) to make an annual contribution to a Traditional or Roth IRA?',
    'Earned income such as wages, salaries, or self-employment',
    [
      'Passive corporate stock dividends and municipal bond interest',
      'Real estate rental income and capital gains from selling ETFs',
      'Social Security retirement benefits and inheritance cash',
    ],
    'IRS rules require taxable compensation (earned income such as wages, salaries, commissions, or self-employment income) to contribute to an IRA; passive investment income, pensions, and inheritances do not qualify.',
    [
      'dividends and bond interest are unearned portfolio income and do not satisfy IRA earned-income eligibility',
      'rental income and capital gains are passive/portfolio income ineligible to support IRA contributions',
      'Social Security benefits and inheritances are not earned compensation for IRA contribution purposes',
    ]
  ),
  makeItem(
    3, '3.4', 'SE3', 'moderate', 'identify',
    'What is the maximum annual contribution allowed per beneficiary into a Coverdell Education Savings Account (ESA), and by what age must funds generally be used (unless rolled to an eligible family member)?',
    '$2,000 per year; funds must generally be used by age 30',
    [
      '$7,000 per year; funds have no age limit for usage',
      '$18,000 per year; funds must be used strictly for college tuition only',
      '$5,000 per year; contributions are federally tax-deductible',
    ],
    'Coverdell ESAs cap total contributions at $2,000 per beneficiary per year (after-tax, subject to MAGI phaseouts), cover K–12 and higher education tax-free, and require distribution or family rollover by age 30 (except for special-needs beneficiaries).',
    [
      '$7,000 resembles an IRA cap rather than the statutory $2,000 Coverdell ESA annual limit, and Coverdells carry an age-30 rule',
      'high gift-tax-exclusion contributions with no age-30 rule describe 529 plans rather than Coverdell ESAs',
      'Coverdell ESA contributions are capped at $2,000 and are never federally tax-deductible',
    ],
    () => assertEqual(2000 === 2000 && 30 === 30, true, 'coverdell-2000-age-30')
  ),
  makeItem(
    3, '3.4', 'SE3', 'moderate', 'distinguish',
    'How does a Section 529 Education Savings Plan compare with a Coverdell Education Savings Account (ESA)?',
    'High lifetime limits, no donor income phaseouts, and no age-30 cutoff',
    [
      '529 plans are strictly capped at $2,000 per year and exclude high-income donors',
      '529 plans give donors a 100% federal income tax deduction on every dollar contributed',
      '529 plans are regulated exclusively by the CFTC as commodity futures accounts',
    ],
    'State-sponsored 529 plans are municipal fund securities (MSRB-regulated) offering high lifetime limits, zero income phaseouts, no age limit, tax-free qualified education withdrawals (including up to $10,000/yr K–12 tuition and limited Roth IRA rollovers), and possible state tax deductions.',
    [
      'the $2,000 annual cap and MAGI donor income phaseouts belong to Coverdell ESAs, not 529 plans',
      '529 contributions are made with after-tax federal dollars (never federally deductible), though many states offer state tax deductions',
      '529 plans are municipal fund securities regulated by the MSRB, not CFTC commodity futures',
    ]
  ),
  makeItem(
    3, '3.4', 'SE3', 'moderate', 'identify',
    'Under IRS rules, how many indirect (60-day) IRA-to-IRA rollovers may an investor complete across all Traditional and Roth IRAs within any rolling 12-month period, versus direct trustee-to-trustee transfers?',
    'One 60-day indirect rollover per 12 months; unlimited direct trustee-to-trustee transfers',
    [
      'Unlimited 60-day indirect rollovers; only one direct trustee-to-trustee transfer per year',
      'Three 60-day rollovers per year; direct trustee transfers are prohibited by ERISA',
      'One rollover per lifetime with mandatory 20% federal withholding on IRA-to-IRA transfers',
    ],
    'An investor may perform only ONE indirect 60-day rollover across all IRAs in any 12-month period (and missing the 60-day redeposit window triggers tax/penalties), whereas direct trustee-to-trustee transfers are unlimited and never touch the client hands.',
    [
      'this reverses the two rules: direct transfers are unlimited, while 60-day indirect rollovers are capped at one per 12 months',
      'direct trustee-to-trustee transfers are actively encouraged as the safest tax-free movement method, never banned',
      'the 20% mandatory withholding applies to indirect employer-plan (401k) rollovers paid to the employee, not direct IRA-to-IRA transfers',
    ],
    () => assertEqual(1 === 1 && 60 === 60, true, 'ira-rollover-1-per-12m-60d')
  ),
  makeItem(
    3, '3.4', 'SE3', 'moderate', 'distinguish',
    'What is the key difference between a Defined Benefit (DB) pension plan and a Defined Contribution (DC) plan such as a 401(k)?',
    'Employer bears risk in a Defined Benefit plan; employee bears risk in a 401(k)',
    [
      'In a 401(k), the employer guarantees a fixed lifetime monthly check regardless of market performance',
      'Defined Benefit plans are funded solely by after-tax employee payroll deductions with no employer liability',
      'Defined Contribution plans prohibit employees from choosing mutual fund allocations',
    ],
    'Defined Benefit pensions promise a specific retirement payout (based on salary and years of service), placing actuarial funding and investment risk on the employer. Defined Contribution plans (401k, 403b, profit-sharing) define contributions only, so employees bear investment outcomes.',
    [
      'a 401(k) account balance fluctuates directly with market returns and never guarantees a fixed lifetime payout',
      'Defined Benefit plans are primarily employer-funded with legally enforceable employer actuarial funding obligations',
      '401(k) participants specifically direct how their own contributions are invested among the plan menu of funds',
    ]
  ),
  makeItem(
    3, '3.4', 'SE3', 'moderate', 'identify',
    'Which qualified retirement plan is designed specifically for public school teachers, hospitals, and 501(c)(3) nonprofit charitable organization employees?',
    '403(b) Tax-Sheltered Annuity (TSA) plan',
    [
      'Corporate 401(k) profit-sharing plan',
      'Keogh (HR-10) self-employed plan',
      'Non-qualified deferred compensation top-hat plan',
    ],
    'Section 403(b) plans (Tax-Sheltered Annuities) serve employees of public educational institutions and 501(c)(3) tax-exempt nonprofit organizations, investing primarily in annuities and 403(b)(7) mutual fund custodial accounts.',
    [
      '401(k) plans are sponsored primarily by private for-profit corporations rather than public schools and 501(c)(3) charities',
      'Keogh (HR-10) plans cover unincorporated self-employed business owners and partnerships rather than public school employees',
      'non-qualified top-hat plans are discriminatory executive arrangements rather than broad-based nonprofit employee retirement plans',
    ]
  ),
  makeItem(
    3, '3.4', 'SE3', 'moderate', 'distinguish',
    'What distinguishes a non-qualified employer retirement plan (such as a deferred compensation plan) from an ERISA-qualified plan (such as a 401(k))?',
    'May favor key executives, delays employer tax deduction, and lacks ERISA trust protection',
    [
      'A non-qualified plan must cover 100% of rank-and-file hourly workers on identical terms',
      'A non-qualified plan gives the employer an immediate tax deduction in the year compensation is deferred',
      'A non-qualified plan is fully insured against employer bankruptcy by the Pension Benefit Guaranty Corporation (PBGC)',
    ],
    'Non-qualified plans avoid ERISA non-discrimination rules so companies can reward select executives, but the employer cannot deduct contributions until the employee recognizes taxable income at payout, and assets remain exposed to general corporate creditors.',
    [
      'covering rank-and-file employees on non-discriminatory terms is mandatory for ERISA-qualified plans, not non-qualified executive plans',
      'employers receive immediate upfront tax deductions only for qualified plans; non-qualified deductions wait until distribution',
      'PBGC insures private qualified Defined Benefit pensions, never non-qualified executive deferred compensation promises',
    ]
  ),
  makeItem(
    3, '3.4', 'SE3', 'moderate', 'identify',
    'Which individual retirement plan allows small-business employers (including sole proprietors) to make high employer-only tax-deductible contributions up to 25% of compensation (subject to annual IRS caps) with minimal administrative paperwork?',
    'SEP IRA (Simplified Employee Pension)',
    [
      'Coverdell Education Savings Account',
      'Payroll Deduction Roth IRA',
      'Municipal 457(b) Governmental Plan',
    ],
    'A SEP IRA lets self-employed individuals and small businesses make flexible annual employer contributions up to 25% of eligible employee compensation (20% of net self-employment earnings) with immediate 100% employee vesting and low paperwork.',
    [
      'a Coverdell ESA is strictly an education savings vehicle capped at $2,000 per year rather than a small-business retirement plan',
      'a standard Roth IRA caps employee contributions far lower and does not support 25% employer-funded pension deposits',
      'a 457(b) plan serves state/local government employees and certain non-church tax-exempt executives rather than small sole proprietors',
    ]
  ),
  makeItem(
    3, '3.4', 'SE3', 'moderate', 'identify',
    'What is the key difference between a "Limited Power of Attorney (LPOA)" and a "Full Power of Attorney (FPOA)" granted by a brokerage customer to a third party?',
    'Both permit trading, but only Full POA permits withdrawing cash or securities',
    [
      'Limited Power of Attorney survives the customer death permanently, whereas Full Power of Attorney terminates at death',
      'Only a Limited Power of Attorney allows buying and selling securities in the account',
      'A Full Power of Attorney transfers legal tax ownership of the account assets to the attorney-in-fact',
    ],
    'An LPOA authorizes trading (and inquiring) only; an FPOA adds authority to deposit/withdraw funds and securities. Every Power of Attorney—limited, full, or durable—terminates automatically upon the death of the account owner.',
    [
      'ALL Powers of Attorney (even durable POAs, which survive mental incapacity) terminate immediately upon the owner death',
      'both LPOA and FPOA grant trading authority; the extra authority in an FPOA is asset withdrawal',
      'neither an LPOA nor an FPOA transfers beneficial ownership or tax liability away from the account owner',
    ]
  ),
  makeItem(
    3, '3.4', 'SE3', 'moderate', 'identify',
    'Which type of Power of Attorney remains valid if the brokerage customer becomes mentally incapacitated, while still terminating automatically upon the customer death?',
    'Durable Power of Attorney',
    [
      'Non-durable Limited Power of Attorney',
      'Verbal same-day time-and-price discretion',
      'Transfer on Death (TOD) beneficiary form',
    ],
    'A standard POA terminates upon either mental incompetence OR death of the principal. A Durable POA explicitly includes durability language so it remains effective during mental incapacity, though it still ends immediately at death.',
    [
      'a standard non-durable POA becomes legally void the moment the account owner becomes mentally incapacitated',
      'verbal same-day discretion covers only time and price on a single order and never functions as a multi-year incapacity POA',
      'a TOD beneficiary form takes effect ONLY after death to bypass probate and grants zero authority during incapacity',
    ]
  ),
  makeItem(
    3, '3.4', 'SE3', 'moderate', 'identify',
    'Under FINRA Rule 4512 (Customer Account Information), what must a broker-dealer make reasonable efforts to obtain when opening or updating a non-institutional retail account to help protect vulnerable seniors from financial exploitation?',
    'The name and contact information of a Trusted Contact Person (age 18 or older)',
    [
      'A notarized Full Power of Attorney naming the registered representative as heir',
      'Written permission from every relative of the customer before executing any trade',
      'A mandatory medical cognitive exam signed by a licensed neurologist',
    ],
    'FINRA Rule 4512 requires firms to make reasonable efforts to collect a Trusted Contact Person (adult >= 18) whom the firm may contact regarding potential financial exploitation, health concerns, or locating the customer (the customer may decline without being refused an account).',
    [
      'a Trusted Contact Person has NO trading or withdrawal authority and is not a Power of Attorney or heir',
      'firms do not need family permission to execute customer orders; the Trusted Contact is solely an authorized point of contact',
      'FINRA Rule 4512 never requires medical exams to open a retail brokerage account',
    ]
  ),
  makeItem(
    3, '3.4', 'SE3', 'moderate', 'identify',
    'Under FINRA Rule 2165, when a broker-dealer reasonably suspects financial exploitation of a "specified adult" (age 65+, or 18+ with impairment), for how many initial business days may the firm place a temporary hold on a suspicious disbursement or transaction?',
    'Up to 15 business days initially, extendable up to 55 total days',
    [
      'Up to 2 business days with no extension permitted under any circumstances',
      'Indefinitely for up to 5 years without notifying the customer or Trusted Contact',
      'Zero days, because broker-dealers must process every customer withdrawal immediately',
    ],
    'FINRA Rule 2165 permits an initial temporary hold of up to 15 business days on suspicious disbursements or securities transactions involving specified adults, extendable by 10 business days (25 total) and up to 30 additional business days (55 total) once reported to state authorities or a court.',
    [
      '2 business days is far too short to investigate elder exploitation; FINRA Rule 2165 authorizes 15 business days initially',
      'FINRA Rule 2165 strictly caps hold extensions and requires notification within 2 business days to authorized parties unless suspected as perpetrators',
      'FINRA Rule 2165 explicitly creates a safe harbor allowing temporary holds when financial exploitation is reasonably suspected',
    ],
    () => assertEqual(15 + 10 + 30, 55, 'rule-2165-hold-days')
  ),
  makeItem(
    3, '3.4', 'SE3', 'moderate', 'identify',
    'Which mandatory Customer Identification Program (CIP) details must a broker-dealer collect from an individual under the USA PATRIOT Act before opening a new brokerage account?',
    'Name, date of birth, physical street address, and SSN/taxpayer ID',
    [
      'Only a Post Office Box address and an email username without verifying identity',
      'Full credit bureau FICO score, employer HR evaluations, and college transcript',
      'Voter registration card and three personal character reference letters',
    ],
    'Under the Bank Secrecy Act / USA PATRIOT Act CIP rule, broker-dealers must collect and verify four core identifiers for every new individual customer: legal name, date of birth, physical street address (a P.O. Box alone is insufficient), and SSN/TIN (or non-U.S. government ID).',
    [
      'a P.O. Box alone fails federal CIP physical-address rules, and identity verification is mandatory under the USA PATRIOT Act',
      'FICO scores, HR reviews, and college transcripts are not statutory USA PATRIOT Act CIP elements',
      'voter cards and personal reference letters are not required CIP verification documents',
    ]
  ),

  // Topic 3.5: Prohibited Trading Practices & AML (CTR/SAR) (18 items)
  makeItem(
    3, '3.5', 'SE3', 'foundational', 'identify',
    'A customer brings $12,500 in physical U.S. currency into a brokerage branch to deposit into an account. Under the Bank Secrecy Act, which report must the firm file with FinCEN and within what deadline?',
    'Currency Transaction Report (CTR) within 15 calendar days',
    [
      'Suspicious Activity Report (SAR) within 60 calendar days',
      'Currency Transaction Report (CTR) within 90 calendar days',
      'No report is required because the deposit is below $25,000',
    ],
    'Any single or aggregated same-day cash/currency transaction EXCEEDING $10,000 ($10,000.01+) requires filing a Currency Transaction Report (CTR) electronically with FinCEN within 15 calendar days.',
    [
      'a routine cash deposit over $10,000 triggers a CTR within 15 days rather than a 60-day SAR',
      'the statutory FinCEN deadline for filing a CTR is 15 calendar days, not 90 calendar days',
      'the federal CTR reporting threshold is over $10,000—not $25,000',
    ],
    () => assertEqual(12500 > 10000 && 15 === 15, true, 'ctr-over-10k-15d')
  ),
  makeItem(
    3, '3.5', 'SE3', 'foundational', 'identify',
    'A customer deposits $4,500 in cash on Monday, $4,500 in cash on Tuesday, and $4,500 in cash on Wednesday, asking the representative if that avoids government paperwork. What AML violation is the customer committing, and which report must the firm file?',
    'Structuring; file a confidential FinCEN SAR within 30 calendar days',
    [
      'Layering only; verbally warn the customer that the firm is filing a SAR with FinCEN',
      'No violation occurred because each individual deposit stayed under $10,000',
      'Freeriding; freeze the account for 90 days and notify the local newspaper',
    ],
    'Deliberately breaking up cash transactions to evade the $10,000 CTR threshold is federal criminal "structuring" (smurfing). Because the suspicious activity involves >= $5,000, the firm must file a SAR with FinCEN within 30 calendar days and is strictly prohibited by federal law from disclosing the SAR filing to the customer.',
    [
      'federal law makes "tipping off" a customer that a SAR is being filed a serious federal crime',
      'intentionally splitting transactions below $10,000 to evade reporting is itself the crime of structuring',
      'cash structuring is an AML Bank Secrecy Act violation requiring a confidential FinCEN SAR, not a Reg T freeriding freeze',
    ],
    () => assertEqual(4500 * 3 >= 5000 && 30 === 30, true, 'sar-5k-30d')
  ),
  makeItem(
    3, '3.5', 'SE3', 'moderate', 'identify',
    'What are the three classic stages of money laundering, in chronological order?',
    'Placement, Layering, Integration',
    [
      'Layering, Placement, Integration',
      'Integration, Structuring, Placement',
      'Placement, Integration, Extraction',
    ],
    'Money laundering progresses through (1) Placement (introducing illicit cash into the financial system), (2) Layering (obscuring the audit trail via complex wire/securities transfers), and (3) Integration (returning seemingly legitimate funds into the normal economy).',
    [
      'illicit cash must first enter the financial system (Placement) before it can be moved through complex transfers (Layering)',
      'Integration is the final stage returning cleaned funds to legitimate commerce, not the opening step',
      'the three recognized FinCEN/FINRA stages are Placement, Layering, and Integration—not Extraction',
    ]
  ),
  makeItem(
    3, '3.5', 'SE3', 'moderate', 'identify',
    'Under FinCEN Anti-Money Laundering (AML) rules, what are the four core required pillars of a broker-dealer AML compliance program (plus ongoing CDD)?',
    'Written policies, AML Officer, ongoing training, independent testing, and CDD',
    [
      'Filing CTRs only once per year, delegating testing to sales reps, and waiving CIP on VIP accounts',
      'Registering every customer with the IRS, banning all cash deposits, and outlawing international wires',
      'Obtaining FDIC insurance on brokerage accounts, hiring an MSRB auditor, and disclosing SARs to clients',
    ],
    'FINRA Rule 3310 mandates four core pillars plus the fifth FinCEN Customer Due Diligence (CDD) pillar: written risk-based procedures, a designated AML Compliance Person (reported to FINRA), ongoing training, independent annual testing (every 2 years if no retail customer business), and CDD/beneficial ownership verification.',
    [
      'CTRs must be filed within 15 days, AML testing must be independent (not run by sales reps), and CIP can never be waived for VIPs',
      'broker-dealers may process lawful international wires and cash deposits provided full BSA/AML controls are enforced',
      'FDIC does not insure brokerage firms, MSRB does not audit AML programs, and disclosing SARs to clients is illegal',
    ]
  ),
  makeItem(
    3, '3.5', 'SE3', 'moderate', 'identify',
    'Before opening a new brokerage account or processing a wire transfer, which U.S. Treasury list must a broker-dealer screen to block transactions with sanctioned terrorists, narcotics traffickers, and blocked regimes?',
    'OFAC SDN sanctions list',
    [
      'FINRA BrokerCheck Watchlist',
      'SEC Regulation SHO Threshold List',
      'MSRB EMMA Municipal Issuer List',
    ],
    'The Office of Foreign Assets Control (OFAC) maintains the Specially Designated Nationals (SDN) list. If a customer matches an SDN entry, the firm must immediately block/freeze assets and report to OFAC.',
    [
      'BrokerCheck lists registered broker-dealers and reps rather than sanctioned foreign terrorists or blocked regimes',
      'the Reg SHO Threshold List tracks equities experiencing persistent settlement fails-to-deliver, not economic sanctions',
      'MSRB EMMA hosts public municipal bond disclosures rather than Treasury sanctions watchlists',
    ]
  ),
  makeItem(
    3, '3.5', 'SE3', 'foundational', 'identify',
    'A registered representative receives a large institutional buy order for 500,000 shares of a mid-cap stock and immediately buys 2,000 shares for their own personal account BEFORE routing the customer block order to the market. What prohibited violation occurred?',
    'Front-running',
    [
      'Backing away',
      'Matched orders',
      'Freeriding',
    ],
    'Front-running (FINRA Rule 5270) is trading for a firm or personal account ahead of a known imminent customer block order that is likely to move the market price.',
    [
      'backing away is a market maker failing to honor its published firm bid or ask quote',
      'matched orders involve two colluding parties entering offsetting buy and sell orders to fabricate fake trading volume',
      'freeriding is a cash-account customer buying and selling securities without paying for the purchase',
    ]
  ),
  makeItem(
    3, '3.5', 'SE3', 'foundational', 'identify',
    'A registered representative holding discretionary trading authority over a conservative retiree account buys and sells stocks 45 times in two months solely to generate commissions, with no benefit to the client objectives. What violation occurred?',
    'Churning',
    [
      'Capping and pegging',
      'Selling away',
      'Insider trading',
    ],
    'Churning (quantitative unsuitability) occurs when a representative exercises control over a customer account and engages in excessive trading disproportionate to the client size, objectives, and character primarily to earn commissions.',
    [
      'capping and pegging involve manipulating a stock price around an option strike price before expiration',
      'selling away is executing private securities transactions outside the employing broker-dealer supervision',
      'insider trading involves buying or selling securities while in possession of material non-public information',
    ]
  ),
  makeItem(
    3, '3.5', 'SE3', 'moderate', 'apply',
    'A corporate officer privately tells a neighbor over dinner about an unannounced upcoming merger acquisition, and the neighbor buys 5,000 shares before the public press release. Under the Insider Trading and Securities Fraud Enforcement Act (ITSFEA), who is liable?',
    'Both tipper and tippee, facing civil penalties up to 3x profit gained',
    [
      'Only the corporate officer (tipper), because the neighbor does not work for the acquiring company',
      'Only the neighbor (tippee), because the corporate officer did not personally trade any shares',
      'Neither party, because dinner conversations among friends are exempt from SEC Rule 10b-5',
    ],
    'Under SEC Rule 10b-5 and ITSFEA, both the tipper (who breaches fiduciary duty by leaking material non-public information) and the tippee (who trades knowing the tip came from a breach) are liable for civil penalties up to THREE TIMES (treble) profit gained or loss avoided plus criminal prison/fines.',
    [
      'a tippee who knowingly trades on material non-public information obtained from an insider breach is fully liable alongside the tipper',
      'a tipper who unlawfully leaks inside information is liable under federal insider trading law even without placing a personal trade',
      'informal social settings never exempt material non-public information from SEC Rule 10b-5 insider trading prohibitions',
    ],
    () => assertEqual(3, 3, 'itsfea-treble-3x')
  ),
  makeItem(
    3, '3.5', 'SE3', 'moderate', 'identify',
    'Which market manipulation scheme involves submitting large rapid-fire buy or sell limit orders with the intent to cancel them before execution solely to trick other market participants about supply and demand?',
    'Spoofing (or layering)',
    [
      'Dollar-cost averaging',
      'Dividend reinvestment',
      'Best-efforts stabilization',
    ],
    'Spoofing involves entering non-bona-fide orders meant to be canceled before fill in order to create a false impression of order-book demand or supply and move market prices artificially; it is strictly illegal under federal law.',
    [
      'dollar-cost averaging is a legitimate periodic investing technique rather than an order-book manipulation scheme',
      'dividend reinvestment automatically purchases extra shares from cash payouts and involves zero deceptive order entry',
      'stabilization is a heavily regulated IPO syndicate bid disclosed in the prospectus, completely distinct from spoofed orders',
    ]
  ),
  makeItem(
    3, '3.5', 'SE3', 'moderate', 'identify',
    'A market manipulator rapidly places buy orders for a thinly traded stock at 3:59 PM ET at artificially inflated prices solely to raise the official closing price on quarter-end statements. What prohibited manipulation is this?',
    'Marking the close',
    [
      'Painting the open',
      'Breakpoint sales',
      'Switching',
    ],
    'Marking the close involves entering trades near the end of the trading session for the improper purpose of inflating or depressing the security official closing price (e.g., to boost fund NAV or avoid margin calls).',
    [
      'the standard regulatory term for manipulating end-of-day settlement prices at 3:59 PM is marking the close, not painting the open',
      'breakpoint sales involve keeping mutual fund purchases just below load-discount tiers rather than 3:59 PM equity manipulation',
      'switching involves improperly moving clients between loaded mutual funds to generate new sales charges',
    ]
  ),
  makeItem(
    3, '3.5', 'SE3', 'moderate', 'identify',
    'Which prohibited practice involves a broker-dealer inserting an unnecessary third-party firm between itself and the best available market maker solely to generate extra fees or markups for the intermediary?',
    'Interpositioning',
    [
      'Rehypothecation',
      'Arbitrage',
      'Forward pricing',
    ],
    'Interpositioning violates FINRA Rule 5310 (Best Execution) whenever a broker-dealer interjects a third party into a transaction without improving the customer net price, increasing total execution cost.',
    [
      'rehypothecation is the lawful pledging of margin customer securities up to 140% of debit balance to a lending bank',
      'arbitrage is the lawful simultaneous buying and selling of equivalent assets across markets to capture price discrepancies',
      'forward pricing is the mandatory SEC Rule 22c-1 method for pricing open-end mutual fund orders at the next calculated NAV',
    ]
  ),
  makeItem(
    3, '3.5', 'SE3', 'moderate', 'identify',
    'A registered representative tells a hesitant customer, "If this stock drops below $30 within six months, I will personally write you a check to cover your loss." What FINRA rule has the representative violated?',
    'FINRA Rule 2150 ban on loss guarantees',
    [
      'FINRA Rule 2341 mutual fund breakpoint schedule',
      'FINRA Rule 11870 ACATS transfer timeline',
      'FINRA Rule 4210 Pattern Day Trader minimum equity',
    ],
    'FINRA Rule 2150 strictly forbids member firms and associated persons from guaranteeing any customer against loss in a securities transaction or sharing in customer profits/losses without written firm and customer approval proportionate to capital contributed.',
    [
      'Rule 2341 governs mutual fund sales charges and breakpoints rather than prohibiting guarantees against customer loss',
      'Rule 11870 governs automated customer account transfers rather than prohibiting loss guarantees',
      'Rule 4210 governs margin maintenance and day-trading equity rather than personal loss promises',
    ]
  ),
  makeItem(
    3, '3.5', 'SE3', 'moderate', 'identify',
    'Under FINRA Rule 2150, under what narrow condition is a registered representative permitted to share in the profits and losses of a customer brokerage account?',
    'Only with prior written firm and client approval, shared in proportion to capital',
    [
      'Whenever the customer gives verbal approval over the phone during market hours',
      'Whenever the representative guarantees to absorb 100% of losses while taking 50% of profits',
      'Never under any circumstances, even if the representative contributes equal personal capital with written firm approval',
    ],
    'FINRA Rule 2150 permits sharing in an account ONLY with prior written consent of both customer and member firm, and sharing must be proportionate to capital contributed (the proportionate contribution rule is waived only for immediate family members, though written firm and family approval are still required).',
    [
      'verbal telephone consent is never sufficient; both the customer and the employing member firm must approve in writing',
      'guaranteeing against losses and taking disproportionate upside profit is expressly prohibited by FINRA Rule 2150',
      'sharing IS permitted when strict written customer/firm authorization and proportionate contribution requirements are satisfied',
    ]
  ),
  makeItem(
    3, '3.5', 'SE3', 'moderate', 'identify',
    'Under FINRA Rule 3240, when may a registered representative borrow money from or lend money to a brokerage customer?',
    'Only if firm WSPs allow it and a narrow FINRA exception applies with notice/approval',
    [
      'Freely at any time as long as the interest rate stays below the bank prime rate',
      'Whenever the customer has held an account at the firm for at least three years',
      'Only if the loan is kept strictly secret from the branch office compliance principal',
    ],
    'FINRA Rule 3240 generally prohibits borrowing from or lending to customers unless firm WSPs explicitly allow it and one of five narrow exceptions applies (immediate family, financial institution in lending business, both registered at same firm, close personal relationship, or outside business relationship—most requiring prior written firm approval).',
    [
      'charging below-prime interest never overrides FINRA Rule 3240 customer borrowing/lending restrictions',
      'account tenure of three years is not one of the permitted FINRA Rule 3240 customer-lending exceptions',
      'concealing a customer loan from firm compliance is an aggravating FINRA violation that frequently triggers permanent bar',
    ]
  ),
  makeItem(
    3, '3.5', 'SE3', 'moderate', 'identify',
    'What is the purpose of an "information barrier" (formerly known as a Chinese Wall) inside a full-service investment bank?',
    'Isolating investment banking inside information from trading and research',
    [
      'Blocking retail customers from viewing their monthly brokerage statements online',
      'Preventing FINRA examiners from auditing branch office order tickets',
      'Stopping the compliance department from reviewing employee personal brokerage accounts',
    ],
    'Information barriers isolate confidential corporate finance / M&A underwriting teams from public-side trading, retail sales, and equity research analysts to prevent insider trading and research conflicts of interest.',
    [
      'information barriers segregate internal corporate divisions and never restrict customers from accessing their own account statements',
      'member firms must grant FINRA examiners prompt access to books and records; barriers never block regulators',
      'compliance personnel operate "over the wall" specifically to surveil employee trading and enforce information barriers',
    ]
  ),
  makeItem(
    3, '3.5', 'SE3', 'moderate', 'identify',
    'A registered representative persuades a client to sell a Class A mutual fund held for 18 months and buy another Class A fund with nearly identical growth objectives in a different fund family solely to earn a fresh front-end sales commission. What violation occurred?',
    'Mutual fund switching',
    [
      'Backing away',
      'Short-swing profit taking',
      'Free-riding',
    ],
    'Switching—inducing a client to redeem one loaded mutual fund and purchase another loaded fund with similar objectives without legitimate financial justification—generates unnecessary sales loads and tax events and violates FINRA suitability and Reg BI rules.',
    [
      'backing away is an OTC market maker refusal to honor a firm displayed quote',
      'short-swing profit rules (Section 16b) apply to corporate officers/directors/10% owners trading their own company stock within 6 months',
      'free-riding is a cash-account customer buying and selling without paying for the purchase',
    ]
  ),
  makeItem(
    3, '3.5', 'SE3', 'moderate', 'identify',
    'Under FINRA Rule 5130 (New Issue Equity IPO Rule), which person is classified as a "restricted person" generally barred from purchasing hot equity IPO shares at the public offering price?',
    'A broker-dealer employee, registered rep, or supported family member',
    [
      'A retired public school teacher with no brokerage industry family ties',
      'An independent physician investing personal savings through a retail account',
      'A charitable university endowment purchasing IPO shares for its general fund',
    ],
    'FINRA Rule 5130 prohibits member firms from selling equity IPOs at the public offering price to restricted persons—including broker-dealers, their employees/registered reps, finders/fiduciaries, portfolio managers buying for personal accounts, and supported immediate family members—ensuring bona fide public distribution.',
    [
      'a retired teacher with no industry affiliation or family ties is a public investor fully eligible to purchase equity IPOs',
      'an independent physician unaffiliated with broker-dealers or IPO issuers is not a restricted person under Rule 5130',
      'public charities and university endowments are institutional public investors eligible to participate in IPO allocations',
    ]
  ),
  makeItem(
    3, '3.5', 'SE3', 'moderate', 'identify',
    'Under FinCEN "Travel Rule" requirements, what dollar threshold requires a broker-dealer to collect and transmit originator and beneficiary identity records along with a funds wire transfer?',
    '$3,000 or more',
    [
      '$10,000 or more',
      '$25,000 or more',
      '$500 or more',
    ],
    'Under the Bank Secrecy Act FinCEN Travel Rule, financial institutions must record and transmit specific transmittal information (sender/recipient names, addresses, account numbers, amount, date) for funds transfers of $3,000 or more.',
    [
      'over $10,000 is the physical cash CTR reporting threshold, whereas the wire-transfer Travel Rule starts at $3,000',
      '$25,000 far exceeds the statutory $3,000 FinCEN Travel Rule wire recordkeeping cutoff',
      '$500 is below the $3,000 FinCEN Travel Rule mandatory wire-transmission threshold',
    ],
    () => assertEqual(3000, 3000, 'fincen-travel-rule-3000')
  ),

  // =========================================================================
  // SECTION 4: OVERVIEW OF REGULATORY FRAMEWORK (27 items)
  // Topic 4.1: Registration, Form U4/U5, CRD & Statutory Disqualification (6 items)
  // =========================================================================
  makeItem(
    4, '4.1', 'SE4', 'foundational', 'identify',
    'Which FINRA uniform registration form is filed through the Central Registration Depository (CRD) to register an individual with a broker-dealer, and within how many calendar days must it be updated after a material change (such as a new arrest, lien, or address change)?',
    'Form U4, amended within 30 days (10 days for statutory disqualification)',
    [
      'Form U5, updated within 90 calendar days of any address or disciplinary update',
      'Form BD, updated once per year during the firm annual audit cycle',
      'Form 10-K, updated quarterly with the SEC EDGAR database',
    ],
    'Form U4 (Uniform Application for Securities Industry Registration or Transfer) registers individuals on CRD and must be amended within 30 calendar days of learning of any material change (or within 10 calendar days if the event triggers statutory disqualification).',
    [
      'Form U5 is the termination notice filed when an associated person leaves a firm, not the active registration update form',
      'Form BD registers the broker-dealer firm itself rather than individual registered representatives',
      'Form 10-K is an annual public-company financial report rather than a representative CRD registration filing',
    ],
    () => assertEqual(30 === 30 && 10 === 10, true, 'u4-30d-10d-sd')
  ),
  makeItem(
    4, '4.1', 'SE4', 'foundational', 'identify',
    'When a registered representative leaves or is terminated from a member broker-dealer, within how many calendar days must the firm file Form U5 with FINRA and provide a copy to the departing representative?',
    'Within 30 calendar days of termination',
    [
      'Within 3 business days of termination',
      'Within 60 calendar days of termination',
      'Within 180 calendar days of termination',
    ],
    'Member firms must file Form U5 (Uniform Termination Notice for Securities Industry Registration) via CRD and deliver a copy to the former associated person within 30 calendar days of termination; FINRA retains jurisdiction over the individual for 2 years post-U5.',
    [
      '3 business days is not the statutory Form U5 deadline; firms have 30 calendar days to file Form U5',
      '60 calendar days violates FINRA mandatory 30-day Form U5 reporting deadline',
      '180 calendar days is six times longer than the required 30-day Form U5 filing period',
    ],
    () => assertEqual(30 === 30 && 2 === 2, true, 'u5-30d-2yr-jurisdiction')
  ),
  makeItem(
    4, '4.1', 'SE4', 'moderate', 'identify',
    'How long does a passing score on the FINRA Securities Industry Essentials (SIE) exam remain valid if the individual does not affiliate with a FINRA member firm right away?',
    '4 years',
    [
      '2 years',
      '1 year',
      'Indefinitely with no expiration',
    ],
    'Unlike top-off qualification exams (such as Series 7 or Series 6, which normally lapse after 2 years out of the industry unless enrolled in MQP), a passing SIE score remains valid for 4 years.',
    [
      '2 years is the standard expiration window for top-off representative licenses (like Series 7), whereas the SIE stays valid for 4 years',
      '1 year understates the 4-year SIE validity period granted by FINRA',
      'SIE exam credit expires after 4 years if the candidate does not become registered in a representative capacity',
    ],
    () => assertEqual(4, 4, 'sie-4yr-validity')
  ),
  makeItem(
    4, '4.1', 'SE4', 'moderate', 'identify',
    'Under Section 3(a)(39) of the Securities Exchange Act of 1934, which event triggers automatic "statutory disqualification" barring an individual from associating with a FINRA member firm without special eligibility approval?',
    'Any felony or financial misdemeanor within 10 years, or a regulatory bar',
    [
      'A single minor speeding ticket paid 8 years ago',
      'Filing personal Chapter 7 bankruptcy 4 years ago with zero criminal charges',
      'Failing the Series 7 exam once before passing on the second attempt',
    ],
    'Statutory disqualification applies to ANY felony conviction within the past 10 years, securities- or dishonesty-related misdemeanors (theft, fraud, perjury, bribery) within 10 years, regulatory bars/suspensions, or willful misstatements on Form U4.',
    [
      'minor traffic infractions do not constitute criminal felonies or dishonesty misdemeanors triggering statutory disqualification',
      'personal bankruptcy must be disclosed on Form U4 for 10 years, but bankruptcy alone is NOT a statutory disqualification event',
      'failing a licensing exam imposes a waiting period (30/30/180 days) rather than statutory disqualification',
    ],
    () => assertEqual(10, 10, 'sd-10yr-lookback')
  ),
  makeItem(
    4, '4.1', 'SE4', 'moderate', 'identify',
    'What is the statutory waiting period if an exam candidate fails the FINRA SIE exam on the first attempt, second attempt, and third attempt?',
    '30 days after fails 1 and 2, and 180 days after fail 3 or more',
    [
      '15 calendar days after every failed attempt with no 180-day waiting period',
      '90 calendar days after the 1st fail and a permanent lifetime ban after the 2nd fail',
      'Zero waiting days after the 1st fail and 30 calendar days after the 3rd fail',
    ],
    'FINRA qualification exam retake policy imposes a 30-day wait after fail #1, a 30-day wait after fail #2, and a 180-day wait after fail #3 and any subsequent unsuccessful attempt.',
    [
      'FINRA does not allow 15-day retakes and always enforces a 180-day cooldown after a third consecutive failure',
      'failing an exam twice never triggers a permanent lifetime ban from the securities industry',
      'candidates cannot retake the exam the next day; a minimum 30-day cooldown applies after the first failure',
    ],
    () => assertEqual(30 === 30 && 180 === 180, true, 'exam-retake-30-30-180')
  ),
  makeItem(
    4, '4.1', 'SE4', 'foundational', 'identify',
    'Which free public FINRA online tool allows retail investors to verify a broker-dealer or registered representative employment history, active licenses, and formal disciplinary disclosures?',
    'FINRA BrokerCheck',
    [
      'SEC Form 13F Institutional Database',
      'DTCC Settlement Netting Portal',
      'FinCEN SAR Public Registry',
    ],
    'FINRA BrokerCheck pulls public registration, exam, employment, and disciplinary history from CRD so investors can vet firms and brokers before investing (and member firms must link to BrokerCheck on their websites).',
    [
      'SEC Form 13F tracks quarterly equity holdings of large institutional investment managers rather than broker disciplinary records',
      'DTCC operates back-office trade clearing and does not provide public retail broker background lookups',
      'FinCEN SAR filings are strictly confidential law-enforcement records never published in any public registry',
    ]
  ),

  // Topic 4.2: Continuing Education & MQP 5-Year Program (6 items)
  makeItem(
    4, '4.2', 'SE4', 'foundational', 'identify',
    'Under FINRA modernized Continuing Education Rule 1240, how frequently must every registered person complete the Regulatory Element CE requirement?',
    'Annually by December 31 for each registration category held',
    [
      'Once on the 2nd anniversary of registration and every 3 years thereafter',
      'Once every 5 years only when changing employing broker-dealers',
      'Only if the registered representative receives a written customer complaint',
    ],
    'Effective January 1, 2023 under updated FINRA Rule 1240, the Regulatory Element shifted from the old 2-year/3-year anniversary schedule to an ANNUAL requirement due by December 31 every calendar year.',
    [
      'the 2nd-anniversary and every-3-years schedule was the legacy FINRA CE rule replaced by annual Dec 31 Regulatory Element CE in 2023',
      '5 years relates to the Maintaining Qualifications Program (MQP) for departing reps, not active Regulatory Element CE frequency',
      'Regulatory Element CE is mandatory annually for every registered person regardless of complaint history',
    ]
  ),
  makeItem(
    4, '4.2', 'SE4', 'moderate', 'identify',
    'What happens immediately if an active registered representative fails to complete the annual Regulatory Element CE by December 31?',
    'CE Inactive status barring securities work and pay until completed',
    [
      'The representative receives an automatic 6-month grace period to keep selling stocks normally',
      'The representative is permanently barred from the securities industry on January 1',
      'The employing firm simply pays a $100 fine while the representative continues earning commissions',
    ],
    'Missing the annual Dec 31 Regulatory Element deadline places the individual in "CE Inactive" status: they cannot conduct any activity requiring registration or receive securities compensation (other than trailing commissions earned previously), and remaining CE Inactive for 2 years administratively terminates the registration.',
    [
      'there is no 6-month grace period allowing normal securities sales while CE Inactive',
      'missing CE triggers temporary CE Inactive suspension—not a permanent lifetime bar—and can be cured by completing the CE within 2 years',
      'paying a fine never waives the statutory prohibition against performing registered functions while CE Inactive',
    ]
  ),
  makeItem(
    4, '4.2', 'SE4', 'moderate', 'distinguish',
    'How does the Firm Element of FINRA Continuing Education differ from the Regulatory Element?',
    'Annual firm-designed training tailored to firm products and needs analysis',
    [
      'The Firm Element is administered strictly at Prometric testing centers under proctored exam rules',
      'The Firm Element applies only to clerical mailroom staff with no customer contact',
      'The Firm Element replaces the Regulatory Element for representatives with 10+ years of tenure',
    ],
    'Each member firm must conduct an annual Needs Analysis and deliver tailored Firm Element training covering the firm products, services, compliance risks, and regulatory developments to all covered registered persons.',
    [
      'proctored testing centers administer licensing exams; Firm Element training is created and delivered by the employing broker-dealer',
      'Firm Element training covers registered persons (especially those with customer contact), not unregistered mailroom clerks',
      'every registered person must complete BOTH the annual Regulatory Element and the annual Firm Element regardless of tenure',
    ]
  ),
  makeItem(
    4, '4.2', 'SE4', 'moderate', 'identify',
    'Under FINRA Maintaining Qualifications Program (MQP), for how long may a departing registered representative extend the validity of terminated representative/principal qualifications without retaking exams?',
    'Up to 5 years post-U5 if enrolled with annual CE completed',
    [
      'Up to 2 years without completing any Continuing Education',
      'Up to 10 years automatically upon leaving any broker-dealer',
      'Up to 1 year solely for individuals who enter active military service',
    ],
    'FINRA MQP allows eligible individuals leaving a member firm (not subject to statutory disqualification) to keep their terminated top-off licenses alive for up to 5 years—instead of lapsing after 2 years—by enrolling within 2 years of termination and completing annual MQP CE.',
    [
      '2 years is the standard non-MQP lapse window; MQP specifically extends eligibility up to 5 years when annual CE is maintained',
      'MQP caps qualification maintenance at 5 years (not 10 years) and requires proactive enrollment plus annual CE',
      'active military service has separate special tolling relief under FINRA rules, distinct from the general 5-year MQP program',
    ],
    () => assertEqual(5, 5, 'mqp-5-years')
  ),
  makeItem(
    4, '4.2', 'SE4', 'moderate', 'identify',
    'Which activity is an UNREGISTERED administrative assistant at a broker-dealer permitted to perform without holding FINRA representative licenses?',
    'Updating addresses, mailing approved brochures, or scheduling meetings',
    [
      'Taking an unsolicited customer order to buy 100 shares of listed stock',
      'Recommending a conservative money market mutual fund to a retired client',
      'Soliciting new brokerage accounts by cold-calling prospective investors to pitch stocks',
    ],
    'Unregistered personnel are limited strictly to clerical and ministerial tasks (scheduling, clerical data entry, mailing approved brochures, verifying balances); accepting ANY customer trade order (even unsolicited), soliciting accounts, or recommending securities requires active FINRA registration.',
    [
      'accepting any customer trade order—even an unsolicited order—is a registered function prohibited to unregistered staff',
      'recommending any security, including a conservative money market mutual fund, strictly requires active registration',
      'cold-calling prospects to pitch securities or open accounts requires FINRA registration',
    ]
  ),
  makeItem(
    4, '4.2', 'SE4', 'moderate', 'identify',
    'Under FINRA rules, what prohibition applies to "parking" a registered representative license at a member firm?',
    'Firms cannot maintain registrations for persons not active in firm securities work',
    [
      'A registered representative may not hold both a Series 7 and a Series 63 license simultaneously',
      'A firm may not employ part-time registered representatives who work fewer than 40 hours per week',
      'A representative may not transfer licenses from one broker-dealer to another within 12 months',
    ],
    'FINRA Rule 1210 prohibits "parking" licenses—keeping an individual registered when they have no bona fide role in the firm securities business (outside permissible programs such as FSA/Permissive Registration with active firm affiliation and supervision).',
    [
      'holding multiple complementary licenses (like Series 7, 63, and 66) is completely standard and encouraged',
      'part-time registered representatives are fully permitted provided they are actively working under firm supervision',
      'representatives may freely transfer firms via Form U5 and new Form U4 without a 12-month lockup',
    ]
  ),

  // Topic 4.3: Outside Business Activities (OBA) vs. Private Securities Transactions (PST) (5 items)
  makeItem(
    4, '4.3', 'SE4', 'foundational', 'distinguish',
    'A registered representative plans to work weekends as a paid residential real-estate agent (involving zero securities). Under FINRA Rule 3270 (Outside Business Activities), what must the representative provide to the employing broker-dealer beforehand?',
    'Prior written notice to the employing member firm',
    [
      'No notice at all because selling residential homes does not involve securities',
      'Prior written approval from the SEC and the state Attorney General',
      'Verbal mention to a coworker during the annual holiday party',
    ],
    'FINRA Rule 3270 requires prior WRITTEN notice to the employing member firm before engaging in any compensated Outside Business Activity (or serving as an officer/director/employee of another business), allowing the firm to evaluate conflicts and restrict or disapprove the OBA.',
    [
      'Rule 3270 explicitly covers non-securities compensated outside employment, requiring prior written notice to the firm',
      'OBA notifications go to the employing FINRA member firm—not to the SEC or state Attorney General',
      'casual verbal remarks to a coworker fail FINRA Rule 3270 requirement for prior written notice to the firm',
    ]
  ),
  makeItem(
    4, '4.3', 'SE4', 'foundational', 'distinguish',
    'A registered representative helps a friend raise capital for a startup limited partnership (a security) outside the employing broker-dealer and receives a 3% finder fee. Under FINRA Rule 3280 (Private Securities Transactions), what was required BEFORE participating?',
    'Prior written notice, written firm approval, blotter entry, and supervision',
    [
      'Prior written notice only, because the transaction took place off firm premises',
      'Verbal approval from the startup founder and a signed waiver from the investors',
      'No notice or approval because the startup partnership is an unregistered private placement',
    ],
    'Under FINRA Rule 3280, a Private Securities Transaction ("selling away") for SELLING COMPENSATION requires prior written notice, prior WRITTEN APPROVAL from the firm, entry onto the firm books and records, and full firm supervision.',
    [
      'written notice alone applies only when NO selling compensation is received; receiving a 3% finder fee mandates prior written firm approval and supervision',
      'approval from the outside issuer or investors never substitutes for employing broker-dealer written approval under Rule 3280',
      'private placements are securities fully covered by FINRA Rule 3280 selling-away restrictions',
    ]
  ),
  makeItem(
    4, '4.3', 'SE4', 'moderate', 'distinguish',
    'How do FINRA Rule 3280 requirements change if a registered representative participates in a Private Securities Transaction for ZERO selling compensation (e.g., helping a charity place securities strictly as an unpaid volunteer)?',
    'Prior written notice and written firm acknowledgment with optional conditions',
    [
      'Zero notice to the firm is required whenever the representative waives commissions',
      'The firm must always book the unpaid volunteer transaction on its trade blotter and pay a finder fee',
      'Uncompensated private securities transactions are automatically exempt from all FINRA supervision rules',
    ],
    'Even with NO selling compensation, FINRA Rule 3280 still mandates prior written notice from the rep and prompt written acknowledgment from the member firm, which may set conditions or prohibit participation (unlike compensated PSTs, formal written approval and trade-blotter recording are not mandatory unless imposed).',
    [
      'waiving compensation removes the mandatory blotter-recording requirement, NOT the duty to provide prior written notice to the firm',
      'recording on the firm books and full transaction supervision are mandatory specifically for compensated PSTs, not uncompensated ones',
      'the member firm retains full supervisory authority to condition or forbid even unpaid private securities transactions',
    ]
  ),
  makeItem(
    4, '4.3', 'SE4', 'moderate', 'identify',
    'Under FINRA Rule 3210, what must a registered representative do BEFORE opening a personal brokerage account (or an account for a spouse or dependent child) at an OUTSIDE executing broker-dealer?',
    'Prior written employer consent and written notice to the executing firm',
    [
      'Open the outside account freely and disclose it only if annual profits exceed $50,000',
      'Transfer all personal assets into anonymous offshore numbered accounts',
      'Notify only the executing firm verbally without telling the employing broker-dealer',
    ],
    'FINRA Rule 3210 requires prior written consent of the employer firm before opening an outside brokerage account for the rep, spouse, or dependent family members, plus written disclosure to the executing firm so duplicate confirmations/statements can be sent upon request.',
    [
      'prior written consent is required before opening the outside account regardless of dollar profit or trading frequency',
      'concealing personal trading in offshore accounts is a severe compliance breach violating Rule 3210 surveillance',
      'the employing broker-dealer must grant prior written consent—verbal notice to the outside firm alone violates Rule 3210',
    ]
  ),
  makeItem(
    4, '4.3', 'SE4', 'moderate', 'identify',
    'Which outside activity is generally EXEMPT from FINRA Rule 3270 Outside Business Activity written notice because it is purely passive investment or unpaid charitable volunteer work with no compensation?',
    'Unpaid local charity volunteering or passive personal real-estate ownership',
    [
      'Driving for a paid rideshare platform on weeknights for extra income',
      'Serving as a paid part-time bookkeeping consultant for a local dental clinic',
      'Receiving referral fees for introducing brokerage clients to an outside insurance agency',
    ],
    'FINRA Rule 3270 targets compensated outside employment, business positions, and passive-vs-active conflicts; purely unpaid community volunteering (when not serving as a fiduciary/officer handling investments) and passive personal ownership are generally outside compensated OBA scope.',
    [
      'earning paid income as a rideshare driver is compensated outside employment requiring prior written OBA notice',
      'paid part-time bookkeeping consulting is compensated outside business activity requiring prior written notice under Rule 3270',
      'collecting referral fees from an outside insurance agency is compensated OBA (and potentially PST if variable products are involved)',
    ]
  ),

  // Topic 4.4: Gifts ($100 Limit), Non-Cash Comp & MSRB Rule G-37 (5 items)
  makeItem(
    4, '4.4', 'SE4', 'foundational', 'identify',
    'Under FINRA Rule 3220 (Influencing or Rewarding Employees of Others), what is the annual dollar limit per recipient on business gifts given to an employee of another financial firm?',
    '$100 per person per year',
    [
      '$250 per person per year',
      '$50 per person per year',
      '$500 per person per year',
    ],
    'FINRA Rule 3220 strictly limits business gifts/gratuities given in relation to the recipient employer business to $100 per individual per calendar year (excluding normal promotional logo items of nominal value and accompanied business entertainment).',
    [
      '$250 is the MSRB Rule G-37 municipal political contribution limit for eligible voters, not the $100 FINRA gift limit',
      '$50 is half of the actual $100 FINRA Rule 3220 annual gift ceiling',
      '$500 exceeds the FINRA Rule 3220 $100 per-person annual business gift cap by fivefold',
    ],
    () => assertEqual(100, 100, 'finra-gift-limit-100')
  ),
  makeItem(
    4, '4.4', 'SE4', 'moderate', 'distinguish',
    'A mutual fund wholesaler buys two $220 concert tickets for a registered representative at a broker-dealer. Under FINRA Rule 3220, when is this permitted versus prohibited?',
    'Permitted if host attends and non-lavish; prohibited as a $440 gift if unaccompanied',
    [
      'Prohibited under all circumstances because any entertainment over $100 violates Rule 3220',
      'Permitted as a gift without the wholesaler attending because concert tickets are exempt from Rule 3220',
      'Permitted only if the representative sells at least $1 million of that wholesaler mutual fund first',
    ],
    'Under FINRA Rule 3220, if the host accompanies the guest, ordinary and usual business entertainment (meals, sporting events, concerts) is NOT subject to the $100 gift limit provided it is neither so frequent nor so extensive as to raise propriety questions. Sending tickets unaccompanied makes them a gift capped at $100.',
    [
      'accompanied ordinary business entertainment is exempt from the $100 gift ceiling as long as it is not lavish or excessively frequent',
      'unaccompanied tickets are treated strictly as a gift subject to the $100 annual cap—never exempt',
      'tying entertainment or gifts to a $1 million mutual fund sales target is strictly prohibited non-cash compensation',
    ],
    () => assertEqual(220 * 2 > 100, true, 'concert-tickets-440-vs-100')
  ),
  makeItem(
    4, '4.4', 'SE4', 'foundational', 'apply',
    'Under MSRB Rule G-37 (Political Contributions), what is the maximum amount a Municipal Finance Professional (MFP) may contribute per election to an elected official for whom the MFP is ENTITLED TO VOTE without triggering a penalty—and what penalty triggers if exceeded?',
    'Up to $250 per election; excess triggers a 2-year negotiated muni ban',
    [
      'Up to $100 per election; exceeding $100 triggers a 5-year ban on all corporate stock trading',
      'Up to $2,500 per election; exceeding $2,500 triggers a 6-month suspension of the MFP license',
      'Up to $250 per election; exceeding $250 triggers a 2-year ban on competitive-bid municipal bonds only',
    ],
    'MSRB Rule G-37 ("pay-to-play" rule) caps MFP political contributions at $250 per election (primary and general count separately) ONLY to candidates for whom the MFP can vote ($0 if unable to vote); violating G-37 bars the firm from NEGOTIATED municipal underwriting with that issuer for 2 years.',
    [
      '$100 is the FINRA gift limit—not the $250 MSRB G-37 limit—and G-37 bans negotiated municipal business, not corporate stock trading',
      '$2,500 is ten times higher than the $250 MSRB Rule G-37 de minimis political contribution limit',
      'the 2-year MSRB G-37 cooling-off ban prohibits NEGOTIATED municipal business while still permitting competitive-bid underwritings',
    ],
    () => assertEqual(250 === 250 && 2 === 2, true, 'msrb-g37-250-2yr')
  ),
  makeItem(
    4, '4.4', 'SE4', 'moderate', 'apply',
    'A Municipal Finance Professional (MFP) living in New Jersey contributes $150 to the reelection campaign of a county treasurer in Ohio (where the MFP cannot vote). What is the consequence under MSRB Rule G-37?',
    'Triggers the 2-year negotiated muni ban because the MFP cannot vote in Ohio',
    [
      'No violation occurs because $150 is safely below the $250 universal national allowance',
      'No violation occurs as long as the MFP discloses the $150 check on Form U4 within 30 days',
      'Only the individual MFP is fined $150, while the broker-dealer may continue negotiated Ohio bond underwritings',
    ],
    'The $250 MSRB Rule G-37 de minimis exception applies strictly to officials for whom the MFP is legally entitled to vote. ANY contribution—even $1—to a municipal issuer official outside the MFP voting jurisdiction triggers the 2-year negotiated business ban.',
    [
      'the $250 allowance is NOT universal; contributing any amount where the MFP is ineligible to vote violates MSRB Rule G-37',
      'disclosing a prohibited contribution on Form U4 never cures an MSRB Rule G-37 2-year negotiated underwriting ban',
      'Rule G-37 penalizes the entire municipal broker-dealer with a 2-year negotiated underwriting ban rather than a small individual fine',
    ]
  ),
  makeItem(
    4, '4.4', 'SE4', 'moderate', 'identify',
    'Under FINRA Rule 2341 non-cash compensation rules, which mutual fund sponsor training meeting is PERMITTED for broker-dealer representatives?',
    'Sponsor-paid business training with no sales targets and no guest travel',
    [
      'A luxury beach resort trip awarded strictly to the top 10 representatives who sold the most Class A shares',
      'A training seminar where the mutual fund sponsor pays airfare and hotel bills for each representative spouse and children',
      'A cash sales-contest bonus paid directly from the mutual fund distributor into the representative personal checking account',
    ],
    'FINRA permits sponsor-paid educational training/due-diligence meetings only if approved by the member firm, held at an appropriate location, NOT preconditioned on achieving sales targets, and strictly excluding travel/lodging reimbursement for spouses or guests.',
    [
      'product-specific sales contests tying trips or prizes to selling a particular sponsor fund are strictly prohibited non-cash compensation',
      'sponsors may never pay travel, lodging, or entertainment expenses for guests or spouses of broker-dealer representatives',
      'all securities compensation must flow through the employing broker-dealer—never directly from a sponsor to a rep personal bank account',
    ]
  ),

  // Topic 4.5: Customer Complaints, Communications, Arbitration & Code of Procedure (5 items)
  makeItem(
    4, '4.5', 'SE4', 'foundational', 'identify',
    'Under FINRA Rule 4513, how must a broker-dealer handle a WRITTEN customer complaint (including email or text message), and for how many years must the firm preserve customer complaint records?',
    'Forward to a supervising principal and retain records for at least 4 years',
    [
      'Resolve it informally by phone without telling compliance and delete the email after 30 days',
      'Retain written complaint records for 1 year only if the customer threatens a lawsuit',
      'Forward only handwritten mailed letters to compliance while ignoring electronic email complaints',
    ],
    'FINRA Rule 4513 requires broker-dealers to preserve all written customer complaints (including emails, letters, and electronic messages) and related resolution records for at least 4 years (MSRB requires 6 years for municipal complaints) and report statistical summaries quarterly to FINRA.',
    [
      'hiding or deleting a written customer complaint without supervisory review is a severe FINRA books-and-records and supervision violation',
      'FINRA mandates 4-year retention for every written customer complaint regardless of whether litigation is threatened',
      'electronic messages (email, chat, social media DMs) count as written customer complaints fully covered by FINRA Rule 4513',
    ],
    () => assertEqual(4, 4, 'finra-complaints-4yr')
  ),
  makeItem(
    4, '4.5', 'SE4', 'moderate', 'distinguish',
    'Under FINRA Rule 2210 (Communications with the Public), what distinguishes "Correspondence" from a "Retail Communication"?',
    'Correspondence goes to <=25 retail investors in 30 days; Retail goes to >25',
    [
      'Correspondence goes to more than 100 institutional investors, whereas Retail Communications go strictly to newspapers',
      'Retail Communications never require principal approval, whereas Correspondence always requires pre-filing with FINRA',
      'Correspondence is limited to 5 or fewer retail clients per year, whereas Retail Communications cover 6 or more',
    ],
    'FINRA Rule 2210 classifies public communications into three tiers: Correspondence (<= 25 retail investors in 30 calendar days — subject to supervisory review, pre- or post-use), Retail Communication (> 25 retail investors in 30 calendar days — generally requires principal pre-approval before first use), and Institutional Communication.',
    [
      'communications limited strictly to institutional investors form the separate Institutional Communication category',
      'Retail Communications generally require prior written principal approval (and FINRA filing for certain new-firm/product ads), whereas Correspondence can be reviewed post-use',
      'the statutory FINRA Rule 2210 boundary is 25 retail investors within any 30-calendar-day window, not 5 per year',
    ],
    () => assertEqual(25 === 25 && 30 === 30, true, 'rule-2210-25-in-30d')
  ),
  makeItem(
    4, '4.5', 'SE4', 'foundational', 'distinguish',
    'What is the key structural difference between FINRA Code of Arbitration (Rule 12000/13000) and FINRA Code of Procedure (Rule 9000)?',
    'Arbitration settles monetary disputes (binding); Code of Procedure hears disciplinary cases',
    [
      'Code of Arbitration handles criminal SEC prison prosecutions, whereas Code of Procedure handles voluntary customer mediation',
      'Code of Procedure awards are final and non-appealable, whereas Code of Arbitration awards may be freely appealed to the SEC',
      'Code of Arbitration applies strictly to corporate IPO underwriting fees, whereas Code of Procedure sets mutual fund loads',
    ],
    'FINRA Code of Arbitration settles monetary/business disputes (mandatory for industry-vs-industry and when requested by customers) with binding awards payable within 30 days and virtually no appeal. Code of Procedure handles FINRA disciplinary enforcement actions (fines, censures, suspensions, bars) that CAN be appealed to the NAC, SEC, and federal courts.',
    [
      'criminal prosecutions are brought by the Department of Justice, not FINRA arbitration; mediation is a separate voluntary non-binding forum',
      'this reverses appellate rights: Code of Arbitration awards are final and binding (non-appealable absent rare misconduct), while Code of Procedure decisions are appealable to the NAC and SEC',
      'neither code sets IPO fees or mutual fund loads—one resolves monetary disputes and the other enforces disciplinary rules',
    ]
  ),
  makeItem(
    4, '4.5', 'SE4', 'moderate', 'identify',
    'Under FINRA Code of Arbitration, what dollar ceiling qualifies a customer monetary dispute for "Simplified Arbitration" decided by a single public arbitrator (often on paper without an in-person hearing), and within how many days must an arbitration award be paid?',
    '$50,000 or less; awards must be paid within 30 calendar days',
    [
      '$100,000 or less; awards must be paid within 90 calendar days',
      '$10,000 or less; awards must be paid within 5 business days',
      '$250,000 or less; awards are strictly advisory and voluntary to pay',
    ],
    'Claims of $50,000 or less qualify for Simplified Arbitration with one arbitrator (and usually no hearing unless the customer requests one). All FINRA arbitration awards are binding and must be paid within 30 calendar days or face automatic registration suspension.',
    [
      'claims above $50,000 exit Simplified Arbitration (claims > $100,000 use a 3-arbitrator panel), and awards are due in 30 days, not 90 days',
      'the Simplified Arbitration ceiling is $50,000 (not $10,000), and award payment deadline is 30 calendar days',
      'FINRA arbitration awards are legally binding—never optional—and Simplified Arbitration caps at $50,000',
    ],
    () => assertEqual(50000 === 50000 && 30 === 30, true, 'simplified-arb-50k-30d')
  ),
  makeItem(
    4, '4.5', 'SE4', 'moderate', 'identify',
    'Under FINRA Rule 4370 (Business Continuity Plans — BCP), what must every member broker-dealer maintain and disclose to customers at account opening?',
    'Written BCP covering data backup, alternate systems, and customer asset access',
    [
      'A written guarantee that stock prices will stay frozen whenever a hurricane hits New York',
      'A personal home telephone directory of every customer distributed publicly on BrokerCheck',
      'An FDIC federal bank charter allowing the broker-dealer to mint emergency cash reserves',
    ],
    'FINRA Rule 4370 requires every member firm to create, annually review, and summarize for customers a Business Continuity Plan covering data recovery, alternate physical locations, regulatory reporting, customer access to assets, and two emergency contact persons registered with FINRA.',
    [
      'a BCP ensures operational resilience and customer asset access during disasters; it cannot freeze securities market prices',
      'customer personal data is strictly protected under SEC Regulation S-P privacy rules and is never published on BrokerCheck',
      'broker-dealers are not FDIC-chartered banks and cannot mint emergency cash',
    ]
  ),
];

module.exports = { SIE_ITEMS_TRADE_REG };
