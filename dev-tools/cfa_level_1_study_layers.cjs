'use strict';

// Study Layers for CFA Level I (`cfa-level-1-foundation-pilot`):
// 4 quickReference, 30 glossary, 6 playbooks, 4 unique unscored CFA applied workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { CFA_LEVEL_1_UNITS, CFA_LEVEL_1_TOPICS } = require('./cfa_level_1_blueprint.cjs');

function buildCfaLevel1StudyLayers({ items, chapters }) {
  const byTopic = (tid) => items.filter((it) => it.topicId === tid).map((it) => it.id);

  const quickReference = [
    {
      id: 'cfa-qr-01',
      unitId: CFA_LEVEL_1_UNITS[0].id,
      title: 'D1 Quick Reference: TVM, Portfolio Variance, Statistical Inference, Micro/Macro & FX Parity',
      formulas: [
        'Effective Annual Rate: EAR = (1 + r/m)^m - 1 · Continuous EAR = e^r - 1 · Perpetuity PV = PMT / r',
        'Time-Weighted Return: TWR = [(1 + r1)(1 + r2)...(1 + rn)]^(1/n) - 1 · Fisher Real Rate: (1 + r_nom)/(1 + inf) - 1',
        'Two-Asset Portfolio Variance: sigma_p^2 = w1^2*s1^2 + w2^2*s2^2 + 2*w1*w2*rho*s1*s2 · Bayes: P(E|I) = [P(I|E)*P(E)] / P(I)',
        'Standard Error = s / sqrt(n) · Simple Regression: b1 = Cov(X,Y)/Var(X), R^2 = r^2 · Fiscal Multiplier = 1 / [1 - MPC(1 - t)]',
        'Covered Interest Rate Parity (Price/Base): F(P/B) = S(P/B) * [(1 + r_price) / (1 + r_base)]',
      ],
      decisionRules: [
        'Break mutually exclusive NPV vs. IRR conflicts using highest positive NPV; evaluate manager skill using TWR rather than client-timed MWR.',
        'Short-run profit maximizers produce at MR = MC and continue operating if P >= AVC (shut down immediately if P < AVC; exit long run if P < ATC).',
        'Under Covered IRP, the currency with the higher risk-free interest rate ALWAYS trades at a forward discount.',
      ],
      cautions: [
        'Never discount a deferred perpetuity starting at t = 3 by three periods—PMT / r lands at t = 2, so discount only two additional periods.',
        'Do not mistake p-value for the probability that H0 is true, or confuse lagging indicators (unemployment, CPI) with leading indicators.',
      ],
    },
    {
      id: 'cfa-qr-02',
      unitId: CFA_LEVEL_1_UNITS[1].id,
      title: 'D2 Quick Reference: EPS, Cash Flows, FCFF/FCFE, CCC, DuPont ROE, LIFO/GAAP/IFRS & WACC',
      formulas: [
        'Basic EPS = (NI - PrefDiv) / WASO · Treasury Stock Options Net Shares = N - (N * Strike / Avg Market Price)',
        'FCFF (US GAAP) = CFO + Int*(1 - t) - FCInv · FCFE = CFO - FCInv + Net Borrowing',
        'Cash Conversion Cycle: CCC = DIO + DSO - DPO · Quick Ratio = (Cash + Marketable Securities + AR) / CL',
        '5-Factor DuPont ROE = (NI/EBT) * (EBT/EBIT) * (EBIT/Rev) * (Rev/Assets) * (Assets/Equity)',
        'WACC = w_d * r_d * (1 - t) + w_p * r_p + w_e * r_e · ROIC = [EBIT * (1 - t)] / Invested Capital',
      ],
      decisionRules: [
        'Exclude antidilutive securities from Diluted EPS so Diluted EPS never exceeds Basic EPS; adjust convertible bond interest by (1 - t).',
        'Under rising prices, LIFO (US GAAP only) yields higher COGS, lower net income/taxes/inventory, and higher CFO than FIFO.',
        'In capital allocation, exclude sunk costs but include opportunity costs, cannibalization externalities, and net working capital changes.',
      ],
      cautions: [
        'In 5-Factor DuPont, a HIGHER Tax Burden (NI/EBT) or Interest Burden (EBT/EBIT) means a LOWER tax or interest expense burden!',
        'Never subtract salvage value at the beginning of Double-Declining Balance depreciation, and never apply the (1 - t) tax shield to preferred equity.',
      ],
    },
    {
      id: 'cfa-qr-03',
      unitId: CFA_LEVEL_1_UNITS[2].id,
      title: 'D3 Quick Reference: Equity Valuation, Bond Pricing, Duration/Convexity, Put-Call Parity & Alternatives',
      formulas: [
        'Gordon Growth: V0 = D1 / (r - g) · Sustainable Growth: g = ROE * (1 - Payout) · Margin Call = P0 * (1 - IM)/(1 - MM)',
        'Implied Forward Rate: (1 + S2)^2 = (1 + S1) * (1 + f_1y1y) · Full (Dirty) Price = Flat (Clean) Price + Accrued Interest',
        'Bond Price Change: %DeltaP = -ModDur * dy + 0.5 * Convexity * (dy)^2 · EffDur = (V_- - V_+) / (2 * V0 * dy)',
        'Put-Call Parity: C0 + K / (1 + r)^T = P0 + S0 · Forward Price: F0 = [S0 - PV(Benefits) + PV(Costs)] * (1 + r)^T',
        'Credit Expected Loss = PD * (1 - Recovery Rate) · Real Estate Value = NOI / Cap Rate',
      ],
      decisionRules: [
        'Use Effective Duration (not Modified Duration) for callable and putable bonds because embedded options alter future cash flows.',
        'Compare Investment Horizon vs. Macaulay Duration: Horizon < MacDur -> market price risk dominates; Horizon > MacDur -> reinvestment risk dominates.',
        'Enforce hedge fund High-Water Marks before computing incentive fees, and separate Hard Hurdle (excess only) from Soft Hurdle (full catch-up).',
      ],
      cautions: [
        'Never plug D0 ("just paid") directly into V0 = D1 / (r - g) without multiplying by (1 + g) first.',
        'For option-free bonds, positive convexity +0.5 * Conv * (dy)^2 is ALWAYS positive whether yields rise or fall—never flip its sign!',
      ],
    },
    {
      id: 'cfa-qr-04',
      unitId: CFA_LEVEL_1_UNITS[3].id,
      title: 'D4 Quick Reference: MPT/CML, CAPM/SML, Sharpe/Treynor/M2/Alpha, IPS, Ethics I–VII & GIPS',
      formulas: [
        'Investor Utility: U = E(R) - 0.5 * A * sigma^2 (decimals!) · Beta = Cov(i, m) / Var(m) = rho * (sigma_i / sigma_m)',
        'CAPM: E(R_i) = R_f + beta_i * [E(R_m) - R_f] · Jensen Alpha = R_p - [R_f + beta_p * (R_m - R_f)]',
        'Sharpe Ratio = (R_p - R_f) / sigma_p · Treynor Ratio = (R_p - R_f) / beta_p',
        'M-Squared: M^2 = R_f + [(R_p - R_f) / sigma_p] * sigma_m · M^2 Alpha = M^2 - R_m',
        'IPS Nominal Return Requirement (Additive Approx) = Spending Rate + Expected Inflation + Management Fees',
      ],
      decisionRules: [
        'Above SML = Undervalued (positive alpha, Buy); Below SML = Overvalued (negative alpha, Sell); CML uses sigma (efficient only), SML uses beta (all assets).',
        'When IPS Ability and Willingness to take risk conflict, adopt the MORE CONSERVATIVE (lower) tolerance and educate the client.',
        'Ethics rules: follow the STRICTER of law vs. Code (I(A)); Mosaic Theory OK, MNPI barred (II(A)); fee-paying family = regular client (VI(B)); GIPS = firm-wide ONLY.',
      ],
      cautions: [
        'Read CAPM prompts carefully: never subtract R_f when the prompt already gives "market risk premium" instead of "expected market return".',
        'Under Standard VII(B), "CFA" is strictly an adjective ("CFA charterholder"), NEVER a noun ("a CFA" or "CFAs") and NEVER implies superior returns.',
      ],
    },
  ];

  const glossary = [
    { term: 'Effective Annual Rate (EAR)', definition: 'Annualized compound interest rate accounting for intra-year compounding frequency, calculated as (1 + r/m)^m - 1, enabling fair comparison across quoting conventions.', unitId: CFA_LEVEL_1_UNITS[0].id },
    { term: 'Time-Weighted vs. Money-Weighted Return', definition: 'TWR compounds sub-period returns geometrically to isolate manager skill from external cash flows, while MWR (IRR) reflects dollar-weighted client experience including cash-flow timing.', unitId: CFA_LEVEL_1_UNITS[0].id },
    { term: 'Bayes Formula', definition: 'Probability update rule revising a prior probability into a posterior probability given new evidence: P(Event | Info) = [P(Info | Event) * P(Event)] / P(Info).', unitId: CFA_LEVEL_1_UNITS[0].id },
    { term: 'Central Limit Theorem (CLT)', definition: 'Theorem establishing that sample means from any finite-variance population approach a normal distribution as n grows (n >= 30), with standard error sigma / sqrt(n).', unitId: CFA_LEVEL_1_UNITS[0].id },
    { term: 'Type I Error, Type II Error & Power', definition: 'Type I error rejects a true null hypothesis (probability alpha); Type II error fails to reject a false null (probability beta); Power (1 - beta) measures correct rejection of a false null.', unitId: CFA_LEVEL_1_UNITS[0].id },
    { term: 'Short-Run Shutdown vs. Long-Run Exit', definition: 'In the short run a firm shuts down only if Price < Average Variable Cost (AVC); in the long run a firm exits whenever Price < Average Total Cost (ATC).', unitId: CFA_LEVEL_1_UNITS[0].id },
    { term: 'Covered Interest Rate Parity', definition: 'No-arbitrage FX pricing link F(P/B) = S(P/B) * [(1 + r_price)/(1 + r_base)], forcing the currency with the higher risk-free interest rate to trade at a forward discount.', unitId: CFA_LEVEL_1_UNITS[0].id },
    { term: 'Treasury Stock & If-Converted Methods', definition: 'Diluted EPS adjustments calculating net incremental shares from in-the-money options/warrants (Treasury Stock) and after-tax interest plus shares from convertible debt (If-Converted).', unitId: CFA_LEVEL_1_UNITS[1].id },
    { term: 'FCFF and FCFE', definition: 'Distributable cash metrics after CapEx: Free Cash Flow to the Firm (CFO + Int*(1-t) - FCInv under US GAAP) serves all capital providers, while FCFE (CFO - FCInv + Net Borrowing) serves equity holders.', unitId: CFA_LEVEL_1_UNITS[1].id },
    { term: 'Cash Conversion Cycle (CCC)', definition: 'Working capital efficiency measure equal to DIO + DSO - DPO, capturing the net number of days operating cash remains tied up between paying suppliers and collecting receivables.', unitId: CFA_LEVEL_1_UNITS[1].id },
    { term: 'Five-Factor DuPont Decomposition', definition: 'Expansion of ROE into Tax Burden (NI/EBT) * Interest Burden (EBT/EBIT) * EBIT Margin * Asset Turnover * Financial Leverage, separating tax/financing effects from core operating profitability.', unitId: CFA_LEVEL_1_UNITS[1].id },
    { term: 'LIFO Reserve', definition: 'Footnote disclosure showing the cumulative excess of FIFO inventory over LIFO inventory under US GAAP; adding it converts LIFO inventory to FIFO and adjusts retained earnings by Reserve * (1 - t).', unitId: CFA_LEVEL_1_UNITS[1].id },
    { term: 'Deferred Tax Asset vs. Liability', definition: 'Temporary balance sheet differences between financial Carrying Amount and Tax Base: Asset CA > TB creates a Deferred Tax Liability (DTL), while Liability CA > TB or tax-loss carryforwards create a DTA.', unitId: CFA_LEVEL_1_UNITS[1].id },
    { term: 'Weighted Average Cost of Capital (WACC)', definition: 'Marginal after-tax blended cost of corporate capital using target market-value weights: w_d*r_d*(1-t) + w_p*r_p + w_e*r_e, serving as the hurdle rate for average-risk projects.', unitId: CFA_LEVEL_1_UNITS[1].id },
    { term: 'Gordon Growth Model (DDM)', definition: 'Constant-growth intrinsic equity valuation formula V0 = D1 / (r - g), valid when required return r strictly exceeds perpetual dividend growth rate g = ROE * (1 - Payout).', unitId: CFA_LEVEL_1_UNITS[2].id },
    { term: 'Efficient Market Hypothesis (EMH)', definition: 'Framework categorizing price efficiency into Weak-Form (past prices/volume), Semi-Strong-Form (all public information), and Strong-Form (all public and private insider information).', unitId: CFA_LEVEL_1_UNITS[2].id },
    { term: 'Full (Dirty) vs. Flat (Clean) Bond Price', definition: 'Flat price is the quoted market price excluding accrued interest; Full (Dirty) price equals Flat price plus Accrued Interest and represents actual settlement cash paid.', unitId: CFA_LEVEL_1_UNITS[2].id },
    { term: 'Modified vs. Effective Duration', definition: 'Modified duration estimates linear percentage bond price sensitivity to YTM for option-free bonds, whereas Effective duration measures sensitivity to benchmark yield shifts for bonds with embedded options.', unitId: CFA_LEVEL_1_UNITS[2].id },
    { term: 'Bond Convexity', definition: 'Second-order curvature of the bond price-yield relationship adding +0.5 * Convexity * (dy)^2; positive convexity cushions price drops when yields rise and boosts gains when yields fall.', unitId: CFA_LEVEL_1_UNITS[2].id },
    { term: 'Put-Call Parity', definition: 'No-arbitrage identity for European options on non-dividend-paying stocks with identical strike K and expiry T: C0 + K / (1 + r)^T = P0 + S0 (Fiduciary Call = Protective Put).', unitId: CFA_LEVEL_1_UNITS[2].id },
    { term: 'Hedge Fund High-Water Mark & Hurdle', definition: 'Fee protections requiring managers to recover prior net asset value peaks (High-Water Mark) and clear a minimum return threshold (Hard vs. Soft Hurdle) before collecting incentive fees.', unitId: CFA_LEVEL_1_UNITS[2].id },
    { term: 'Commodity Backwardation vs. Contango', definition: 'Term structures where Backwardation (futures < spot) generates positive roll yield for long futures holders, whereas Contango (futures > spot) generates negative roll yield.', unitId: CFA_LEVEL_1_UNITS[2].id },
    { term: 'Capital Market Line (CML)', definition: 'Optimal Capital Allocation Line tangent to the Markowitz Efficient Frontier plotting expected return against total standard deviation sigma for efficient combinations of T-bills and the Market Portfolio.', unitId: CFA_LEVEL_1_UNITS[3].id },
    { term: 'Security Market Line (SML) & CAPM', definition: 'Linear graphical plot of CAPM required return E(R) = Rf + beta*(Rm - Rf) against systematic beta; securities plotting above the SML are undervalued with positive alpha.', unitId: CFA_LEVEL_1_UNITS[3].id },
    { term: 'Sharpe, Treynor, M-Squared & Jensen Alpha', definition: 'Risk-adjusted performance metrics where Sharpe and M-Squared evaluate excess return per unit of total volatility sigma, while Treynor and Jensen Alpha benchmark against systematic beta.', unitId: CFA_LEVEL_1_UNITS[3].id },
    { term: 'Investment Policy Statement (IPS)', definition: 'Foundational client governance contract specifying Return and Risk objectives (governed by the lower of Ability vs. Willingness) plus Liquidity, Time Horizon, Tax, Legal, and Unique constraints.', unitId: CFA_LEVEL_1_UNITS[3].id },
    { term: 'Cognitive vs. Emotional Behavioral Biases', definition: 'Cognitive errors stem from faulty statistical/information processing (moderated via education), whereas Emotional biases stem from impulse/feelings such as loss aversion (typically accommodated in portfolio design).', unitId: CFA_LEVEL_1_UNITS[3].id },
    { term: 'Mosaic Theory (Standard II(A))', definition: 'Permissible research discipline combining public information with non-material nonpublic insights to reach a material investment conclusion without trading on unlawful MNPI.', unitId: CFA_LEVEL_1_UNITS[3].id },
    { term: 'Priority of Transactions (Standard VI(B))', definition: 'Ethical trading sequence placing client transactions (including fee-paying family accounts) first, followed by employer transactions, and last personal or beneficial accounts.', unitId: CFA_LEVEL_1_UNITS[3].id },
    { term: 'Global Investment Performance Standards (GIPS)', definition: 'Voluntary, firm-wide ethical standards requiring investment managers to include all actual, fee-paying, discretionary portfolios in composites with full historical disclosure to prevent survivorship and cherry-picking bias.', unitId: CFA_LEVEL_1_UNITS[3].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'cfa-pb-01',
      unitId: CFA_LEVEL_1_UNITS[0].id,
      title: 'Eliminating TVM Compounding, Deferred Perpetuity, Portfolio Variance & FX Forward Parity Errors',
      misconception: 'Discounting a perpetuity starting at t = 3 by three periods, omitting the 2*w1*w2*Cov cross-term in portfolio risk, or flipping numerator/denominator interest rates in Covered IRP.',
      remediationSteps: [
        'Verify payment timing (ordinary vs. annuity due) and recall that PMT / r lands one period before the first cash flow (t - 1), then convert nominal rates via EAR = (1 + r/m)^m - 1.',
        'Compute two-asset portfolio standard deviation strictly as sqrt(w1^2*s1^2 + w2^2*s2^2 + 2*w1*w2*rho*s1*s2)—never a linear weighted average unless rho = +1.0.',
        'Write every FX quote explicitly as Price/Base (P/B) so Covered IRP always places (1 + r_price) in the numerator and (1 + r_base) in the denominator.',
      ],
      practiceItemIds: [...byTopic('1.1').slice(0, 4), ...byTopic('1.2').slice(0, 3), ...byTopic('1.5').slice(5, 8)],
    },
    {
      id: 'cfa-pb-02',
      unitId: CFA_LEVEL_1_UNITS[0].id,
      title: 'Fixing Hypothesis Testing (Type I/II & p-Value), Micro Shutdown Rules & Cycle Indicator Timing',
      misconception: 'Interpreting p-value as the probability H0 is true, shutting down whenever P < ATC in the short run, or misclassifying unemployment as a leading macroeconomic indicator.',
      remediationSteps: [
        'Lock statistical definitions: Type I error = rejecting true H0 (alpha); Type II = failing to reject false H0 (beta); Power = 1 - beta; reject H0 whenever p-value < alpha.',
        'Separate short-run shutdown (P < AVC) from long-run breakeven/exit (P < ATC) and verify own-price elasticity revenue direction (|PED| > 1 means price hikes cut total revenue).',
        'Classify macroeconomic indicators cleanly: stock prices, credit spreads, and initial jobless claims lead; industrial production coincides; unemployment rate and CPI lag.',
      ],
      practiceItemIds: [...byTopic('1.3').slice(0, 4), ...byTopic('1.4').slice(0, 4), ...byTopic('1.5').slice(0, 2)],
    },
    {
      id: 'cfa-pb-03',
      unitId: CFA_LEVEL_1_UNITS[1].id,
      title: 'Mastering Diluted EPS Antidilution, Indirect CFO Signs, FCFF/FCFE & 5-Factor DuPont Burden Ratios',
      misconception: 'Including antidilutive securities in Diluted EPS, adding AR/Inventory increases to Indirect CFO, or misreading a rising DuPont Tax Burden (NI/EBT) as a higher tax rate.',
      remediationSteps: [
        'Test every potentially dilutive security individually against Basic EPS (using after-tax interest Int*(1-t) for convertible debt) and drop any security raising EPS.',
        'Apply the cash-flow sign rule: operating asset increase = cash outflow (-), operating liability increase = cash inflow (+); add back Int*(1-t) to US GAAP CFO for FCFF.',
        'Memorize DuPont burden inversion: Tax Burden = NI/EBT = 1 - tax rate and Interest Burden = EBT/EBIT—so HIGHER values indicate LOWER tax or interest drag!',
      ],
      practiceItemIds: [...byTopic('2.1').slice(0, 3), ...byTopic('2.2').slice(0, 4), ...byTopic('2.3').slice(0, 3)],
    },
    {
      id: 'cfa-pb-04',
      unitId: CFA_LEVEL_1_UNITS[1].id,
      title: 'Navigating US GAAP vs. IFRS (LIFO, Impairment, Leases), DTA/DTL Direction & WACC/Sunk Cost Rules',
      misconception: 'Allowing LIFO or PP&E impairment reversals under the wrong regime, subtracting salvage in Year-1 DDB, or including sunk costs and preferred tax shields in corporate finance.',
      remediationSteps: [
        'Lock regime rules: LIFO is US GAAP ONLY (prohibited under IFRS); inventory and held-for-use PP&E impairment reversals are IFRS ONLY (prohibited under US GAAP).',
        'Determine deferred taxes by balance-sheet rule: Asset Carrying Amount > Tax Base -> DTL; Liability Carrying Amount > Tax Base -> DTA; tax rate drops reduce both DTA and DTL.',
        'Compute WACC with market-value weights and debt tax shield r_d*(1-t) ONLY; exclude sunk costs while including cannibalization and opportunity costs in project NPV.',
      ],
      practiceItemIds: [...byTopic('2.4').slice(0, 5), ...byTopic('2.5').slice(0, 5)],
    },
    {
      id: 'cfa-pb-05',
      unitId: CFA_LEVEL_1_UNITS[2].id,
      title: 'Eliminating D0 vs. D1 Gordon Errors, Duration/Convexity Sign Traps, Put-Call Parity & Hedge Fee Mistakes',
      misconception: 'Using D0 instead of D1 in Gordon Growth, flipping the convexity sign when yields rise, using undiscounted K in Put-Call Parity, or ignoring High-Water Marks.',
      remediationSteps: [
        'Always check whether a dividend was "just paid" (D0 -> multiply by 1 + g) or "expected next year" (D1) before dividing by (r - g), and subtract Cash in Enterprise Value.',
        'Use Effective Duration for callable/putable bonds and keep +0.5*Convexity*(dy)^2 strictly POSITIVE for option-free bonds regardless of yield direction.',
        'Discount strike K to PV(K) = K/(1+r)^T in Put-Call Parity, and check High-Water Mark plus Hard vs. Soft Hurdle rules step-by-step on hedge fund fee problems.',
      ],
      practiceItemIds: [...byTopic('3.1').slice(0, 2), ...byTopic('3.2').slice(0, 2), ...byTopic('3.3').slice(0, 3), ...byTopic('3.4').slice(0, 2), ...byTopic('3.5').slice(0, 2)],
    },
    {
      id: 'cfa-pb-06',
      unitId: CFA_LEVEL_1_UNITS[3].id,
      title: 'Clearing SML Mispricing Reversals, Ability vs. Willingness & High-Trap CFA Ethics / GIPS Rules',
      misconception: 'Calling stocks above the SML overvalued, subordinating fee-paying family accounts under Standard VI(B), calling Mosaic Theory MNPI, or claiming composite-only GIPS compliance.',
      remediationSteps: [
        'Anchor CAPM/SML: forecasted return ABOVE SML means higher return than required -> positive alpha -> UNDERVALUED (Buy!); double-check market return vs. market risk premium.',
        'Apply the conservative IPS rule: whenever Ability and Willingness diverge, adopt the LOWER risk tolerance and distinguish Cognitive Errors (moderate) from Emotional Biases (adapt).',
        'Lock Ethics traps: Stricter Law wins (I(A)); Mosaic Theory is legal (II(A)); fee-paying family = regular client (VI(B)); "CFA" is an adjective only (VII(B)); GIPS is strictly firm-wide.',
      ],
      practiceItemIds: [...byTopic('4.1').slice(0, 2), ...byTopic('4.2').slice(0, 2), ...byTopic('4.3').slice(0, 2), ...byTopic('4.4').slice(0, 2), ...byTopic('4.5').slice(0, 2)],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'cfa-ws-01-quant-tvm-portfolio-fx',
      title: 'Workshop 1: Quantitative Methods & Economics — EAR/TWR, Bayes Revision, Portfolio Risk & Covered IRP',
      chapterId: 'cfa-ch-01',
      unitId: CFA_LEVEL_1_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'An institutional multi-asset desk evaluates a global fund offering an 8% stated annual return compounded quarterly alongside a two-year equity sleeve returning +20% in Year 1 and -10% in Year 2 (during which the client added $50M right before Year 2). The allocation committee builds a 60% Equity (sigma = 20%) / 40% Bond (sigma = 10%) portfolio with correlation rho = 0.50, while its quantitative macro model tracks a 30% prior probability of an earnings beat (80% signal accuracy on beats vs. 20% false-positive rate on misses). Finally, the FX desk quotes spot P/B = 1.2000 with 1-year risk-free rates of 6% (price currency) and 4% (base currency). Prepare a complete CFA Level I quantitative brief.',
      stimulus: 'Rate: 8% quarterly | Returns: +20% Yr1, -10% Yr2 (+$50M Yr2 inflow) | 60/40 Portfolio: s1=20%, s2=10%, rho=0.50 | Bayes: P(Beat)=0.30, P(Up|Beat)=0.80, P(Up|Miss)=0.20 | FX: S=1.2000, r_P=6%, r_B=4%.',
      taskParts: [
        'Compute the Effective Annual Rate (EAR) for the 8% quarterly quote, calculate annualized Time-Weighted Return (TWR) across the two years, and explain why TWR outperforms MWR for evaluating the manager.',
        'Calculate the two-asset portfolio standard deviation (and compare against the 16% naive weighted average) and compute the Bayes posterior probability of an earnings beat given a positive signal.',
        'Determine the 1-year no-arbitrage FX forward rate and forward points under Covered Interest Rate Parity, identifying which currency trades at a forward discount.',
      ],
      planningFrame: [
        { step: '1. EAR & TWR vs. MWR', guidance: 'EAR = (1 + 0.08/4)^4 - 1 = (1.02)^4 - 1 = 8.2432%. Annualized TWR = sqrt(1.20 * 0.90) - 1 = sqrt(1.08) - 1 = 3.92%. Because the client controlled the $50M deposit right before the -10% Year-2 drop, MWR would unfairly penalize the manager; TWR neutralizes external cash-flow timing.' },
        { step: '2. Portfolio Risk & Bayes Update', guidance: 'Portfolio variance = (0.60^2)(0.20^2) + (0.40^2)(0.10^2) + 2(0.60)(0.40)(0.50)(0.20)(0.10) = 0.0144 + 0.0016 + 0.0048 = 0.0208 -> sigma_p = sqrt(0.0208) = 14.42% (158 bps below naive 16% due to rho < 1). Total P(Up) = 0.30(0.80) + 0.70(0.20) = 0.38 -> Posterior P(Beat | Up) = 0.24 / 0.38 = 63.16%.' },
        { step: '3. FX Covered IRP Forward Pricing', guidance: 'F(P/B) = 1.2000 * (1.06 / 1.04) = 1.2231. Forward points = (1.2231 - 1.2000) * 10,000 = +231 points. Because the price currency carries the higher 6% rate, it takes MORE price currency per unit of base currency forward—meaning the higher-rate price currency trades at a forward discount!' },
      ],
      sampleOutline: [
        'Compounding & Return Measurement: Converting the 8% quarterly nominal rate produces EAR = (1.02)^4 - 1 = 8.2432%. Compounding +20% and -10% geometrically gives annualized TWR = sqrt(1.20 * 0.90) - 1 = 3.92%. TWR is required under CFA and GIPS best practice here because the $50M client-directed inflow before Year 2 distorts MWR downward independently of manager skill.',
        'Diversification & Bayesian Revision: Portfolio variance equals 0.0144 + 0.0016 + 0.0048 = 0.0208, yielding a portfolio standard deviation of 14.42%—well below the 16.0% linear weighted average because correlation (0.50) is below +1.0. Applying Total Probability gives P(Up) = 0.30(0.80) + 0.70(0.20) = 0.38, so Bayes Formula updates the beat probability to 0.24 / 0.38 = 63.16%.',
        'FX Forward Pricing: Under Covered Interest Rate Parity, F(P/B) = 1.2000 * (1.06 / 1.04) = 1.2231, representing +231 forward points. The higher-yielding 6% price currency trades at a forward discount relative to the 4% base currency to prevent riskless covered interest arbitrage.',
      ],
      commonPitfalls: [
        'Forgetting the factor of 2 in the covariance cross-term (getting 13.56% instead of 14.42%) or averaging standard deviations linearly to 16.0%.',
        'Inverting the Covered IRP ratio to 1.04 / 1.06 (getting 1.1774) and placing a forward premium on the higher-interest-rate currency.',
      ],
      successCriteria: [
        'Exact EAR (8.2432%), TWR (3.92%), and clear rationale for selecting TWR over MWR are verified.',
        'Exact 14.42% portfolio standard deviation and 63.16% Bayes posterior probability are derived cleanly.',
        'Exact 1.2231 forward rate, +231 forward points, and forward-discount identification on the higher-rate currency are explicit.',
      ],
    },
    {
      id: 'cfa-ws-02-fsa-dupont-lifo-wacc',
      title: 'Workshop 2: Financial Statement Analysis & Corporate Issuers — FCFF, CCC, 5-Factor DuPont, LIFO Conversion & WACC',
      chapterId: 'cfa-ch-02',
      unitId: CFA_LEVEL_1_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A US GAAP industrial manufacturer reports CFO = $180M, interest paid = $40M (marginal tax rate 25%), CapEx = $70M, and Net Borrowing = +$20M. Working capital metrics show DIO = 50 days, DSO = 36.5 days, and DPO = 30 days, while its 5-Factor DuPont components are Tax Burden 0.75, Interest Burden 0.90, EBIT Margin 15%, Asset Turnover 1.2x, and Financial Leverage 2.0x. To compare against an IFRS European peer, you note LIFO Ending Inventory = $500M with a LIFO Reserve = $120M. Corporate Finance sets a target capital structure of 40% Debt (6% pre-tax yield) and 60% Common Equity (11% required return) while evaluating a factory upgrade with ROIC = 15% (excluding $2M spent last year on engineering blueprints). Deliver a complete CFA Level I FSA and Corporate Issuers memo.',
      stimulus: 'US GAAP: CFO=$180M, Int=$40M, t=25%, CapEx=$70M, NB=+$20M | DIO=50, DSO=36.5, DPO=30 | 5F DuPont: 0.75, 0.90, 15%, 1.2, 2.0 | LIFO Inv=$500M, Reserve=$120M | WACC: 40% Debt @ 6%, 60% Eq @ 11%.',
      taskParts: [
        'Compute FCFF, FCFE, Cash Conversion Cycle (days), and 5-Factor DuPont ROE (%), and explain how a rise in Tax Burden (NI/EBT) affects ROE.',
        'Restate the US GAAP LIFO inventory balance to an IFRS-comparable FIFO basis, computing exact adjustments to Inventory, Retained Earnings, and Deferred Tax Liability (at 25% tax rate).',
        'Calculate WACC, determine whether the 15% ROIC factory upgrade creates shareholder value, and state how the prior $2M blueprint cost must be treated.',
      ],
      planningFrame: [
        { step: '1. Cash Flow, CCC & 5-Factor DuPont', guidance: 'FCFF = CFO + Int*(1-t) - FCInv = $180M + $40M(0.75) - $70M = $140M. FCFE = CFO - FCInv + Net Borrowing = $180M - $70M + $20M = $130M. CCC = 50 + 36.5 - 30 = 56.5 days. 5-Factor ROE = 0.75 * 0.90 * 0.15 * 1.2 * 2.0 = 24.30%. A HIGHER Tax Burden (NI/EBT) means a LOWER effective tax rate, boosting ROE.' },
        { step: '2. LIFO-to-FIFO Restatements', guidance: 'IFRS forbids LIFO, so convert US GAAP LIFO to FIFO: FIFO Inventory = $500M + $120M = $620M (+$120M). Retained Earnings rise by LIFO Reserve * (1 - t) = $120M * 0.75 = +$90M. Deferred Tax Liability (or cumulative taxes saved) equals $120M * 0.25 = +$30M—preserving Assets = Liabilities + Equity (+120 = +30 + 90)!' },
        { step: '3. WACC, ROIC & Sunk Cost Gate', guidance: 'WACC = 0.40 * 6% * (1 - 0.25) + 0.60 * 11% = 1.80% + 6.60% = 8.40%. Because ROIC (15.0%) exceeds WACC (8.40%) by +660 bps, the project creates substantial economic value. The prior $2M blueprint fee is a SUNK COST and MUST be excluded from incremental NPV cash flows.' },
      ],
      sampleOutline: [
        'Cash Flows, Liquidity Cycle & ROE Decomposition: Adding after-tax interest ($30M) to US GAAP CFO ($180M) and subtracting CapEx ($70M) yields FCFF = $140M, while FCFE equals $180M - $70M + $20M = $130M. The Cash Conversion Cycle is 50 + 36.5 - 30 = 56.5 days. Multiplying all five DuPont drivers (0.75 * 0.90 * 15% * 1.2 * 2.0) generates ROE = 24.30%; rising Tax Burden (NI/EBT) reflects a lower effective tax rate that lifts ROE.',
        'US GAAP LIFO to IFRS FIFO Comparability: Because IFRS prohibits LIFO, adding the $120M LIFO Reserve lifts comparable FIFO Inventory to $620M. On the right-hand side of the balance sheet, Retained Earnings increase by $120M * (1 - 0.25) = $90M and Deferred Tax Liability rises by $120M * 0.25 = $30M, keeping the accounting identity intact.',
        'Capital Cost & Allocation Discipline: Target WACC equals 0.40(6%)(0.75) + 0.60(11%) = 8.40%. With expected ROIC of 15.0% beating WACC by 6.60 percentage points, the expansion creates shareholder wealth. The historical $2M engineering blueprint outlay is a sunk cost and must be excluded from incremental cash-flow projections.',
      ],
      commonPitfalls: [
        'Forgetting to add back Int*(1 - t) = $30M to US GAAP CFO when computing FCFF, or adding DPO (+30) instead of subtracting DPO (-30) in CCC.',
        'Crediting the full $120M LIFO Reserve to Retained Earnings without deducting the $30M (25%) tax effect, or including the $2M sunk blueprint cost.',
      ],
      successCriteria: [
        'Exact FCFF ($140M), FCFE ($130M), CCC (56.5 days), 5-Factor ROE (24.30%), and Tax Burden interpretation are verified.',
        'Exact FIFO Inventory ($620M), Retained Earnings (+$90M), and Tax/DTL (+$30M) adjustments balance cleanly.',
        'Exact WACC (8.40%), positive ROIC-WACC spread (+6.60%), and exclusion of the $2M sunk cost are explicit.',
      ],
    },
    {
      id: 'cfa-ws-03-equity-fi-deriv-alts',
      title: 'Workshop 3: Asset Classes — Gordon Valuation, Duration/Convexity, Put-Call Parity & Hedge Fund 2-and-20 Fees',
      chapterId: 'cfa-ch-03',
      unitId: CFA_LEVEL_1_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'An investment committee reviews four asset-class proposals simultaneously: (1) A mature utility just paid D0 = $2.00/share with stable growth g = 5% and required return r = 10%, trading at $39.00; (2) An option-free corporate bond carries Modified Duration = 6.0 and Convexity = 50, facing a projected +100 bps parallel yield rise (alongside a separate callable bond trading near its call price); (3) A non-dividend stock at S0 = $50 has a 1-year K = $50 European call priced at C0 = $8.00 when the risk-free rate is 5%; and (4) A hedge fund starts Year 1 at $100M, ends Year 1 at $120M under a 2-and-20 structure (fees calculated independently on ending AUM with an 8% hard hurdle and High-Water Mark), drops in Year 2, and ends Year 3 at $115M. Deliver a unified CFA Level I valuation brief.',
      stimulus: 'Utility: D0=$2, g=5%, r=10%, P=$39 | Bond: ModDur=6, Conv=50, dy=+100bp | Options: S0=K=$50, r=5%, 1yr, C0=$8 | Hedge Fund: $100M->$120M Yr1 (2-and-20, 8% hard hurdle, HWM), Yr3=$115M.',
      taskParts: [
        'Compute the utility\'s intrinsic value under the Gordon Growth Model and issue a Buy/Sell verdict against the $39.00 market price.',
        'Estimate the option-free bond\'s exact percentage price change for a +100 bps yield shift (including convexity), and explain which duration measure is required for the separate callable bond.',
        'Derive the no-arbitrage European put price via Put-Call Parity, and calculate the hedge fund\'s Year-1 total fees (with the 8% hard hurdle) and Year-3 incentive fee under the High-Water Mark.',
      ],
      planningFrame: [
        { step: '1. Gordon Growth Equity Valuation', guidance: 'Grow D0 one year first: D1 = $2.00 * 1.05 = $2.10! Intrinsic value V0 = $2.10 / (0.10 - 0.05) = $42.00. Because intrinsic value ($42.00) exceeds market price ($39.00) by $3.00, the stock is UNDERVALUED -> Buy!' },
        { step: '2. Duration, Convexity & Callable Rule', guidance: '%DeltaP = -ModDur * dy + 0.5 * Convexity * (dy)^2 = -6.0(0.01) + 0.5(50)(0.01)^2 = -6.00% + 0.25% = -5.75% (positive convexity cushions the loss by +25 bps!). For the callable bond, Modified Duration fails because cash flows change with yields -> MUST use Effective Duration and watch negative convexity near call price.' },
        { step: '3. Put-Call Parity & Hedge Fund Fees', guidance: 'Put-Call Parity: C + PV(K) = P + S -> P0 = $8.00 + ($50 / 1.05) - $50 = $8.00 + $47.62 - $50 = $5.62. Hedge Fund Year 1: Management Fee = 2% * $120M = $2.4M. Gross gain = $20M; 8% hard hurdle = $8M -> excess above hurdle = $12M -> Incentive Fee = 20% * $12M = $2.4M -> Total Year-1 Fees = $4.8M. Year 3 ($115M) stays below the $120M High-Water Mark -> Year-3 Incentive Fee = $0!' },
      ],
      sampleOutline: [
        'Equity Intrinsic Value: Growing the just-paid dividend one period produces D1 = $2.00 * 1.05 = $2.10, giving Gordon Growth value V0 = $2.10 / (0.10 - 0.05) = $42.00. Trading at $39.00, the shares are undervalued by $3.00 and merit a Buy recommendation.',
        'Fixed Income Risk Estimation: For a +100 bps (+0.01) yield jump, %DeltaP = -6.0(0.01) + 0.5(50)(0.01)^2 = -6.00% + 0.25% = -5.75%, demonstrating how positive convexity softens price declines. Because the separate callable bond\'s cash flows shift when rates drop, Effective Duration—not Modified Duration—is mandatory to capture call-induced negative convexity.',
        'Put-Call Parity & Hedge Fund Fees: Applying C0 + K/(1+r) = P0 + S0 yields P0 = $8.00 + ($50 / 1.05) - $50 = $5.62. For the hedge fund, Year-1 management fee is 2% * $120M = $2.4M and the 20% incentive fee above the 8% ($8M) hard hurdle is 20% * ($20M - $8M) = $2.4M, totaling $4.8M. In Year 3, ending at $115M remains beneath the $120M High-Water Mark, reducing the Year-3 incentive fee to $0.',
      ],
      commonPitfalls: [
        'Plugging D0 = $2.00 directly into Gordon Growth ($40.00 instead of $42.00) or flipping the convexity term to -0.25% (-6.25% instead of -5.75%).',
        'Forgetting to discount K = $50 in Put-Call Parity ($8.00 instead of $5.62) or charging 20% on the full $20M gain under a hard hurdle.',
      ],
      successCriteria: [
        'Exact D1 ($2.10), V0 ($42.00), and undervalued Buy verdict are verified.',
        'Exact -5.75% bond price change (+0.25% convexity cushion) and Effective Duration requirement for callable bonds are explicit.',
        'Exact $5.62 put price, $4.8M Year-1 total hedge fees ($2.4M mgmt + $2.4M incentive), and $0 Year-3 incentive fee under the $120M HWM are exact.',
      ],
    },
    {
      id: 'cfa-ws-04-portfolio-capm-ethics-gips',
      title: 'Workshop 4: Portfolio Management & Ethics — CAPM/SML/M2/Alpha, IPS Governance, Standards I–VII & GIPS Compliance',
      chapterId: 'cfa-ch-04',
      unitId: CFA_LEVEL_1_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'An active equity manager delivered R_p = 14.0% with total volatility sigma_p = 20.0% and beta = 1.25 during a year when R_f = 4.0%, market return R_m = 10.0%, and sigma_m = 16.0%. Separately, an advisor prepares an IPS for a wealthy client with high financial ability to absorb drawdowns but severe loss aversion who refuses to sell an inherited losing stock. Meanwhile, three compliance alerts arise at the firm: (a) a portfolio manager subordinates his spouse\'s fee-paying client account behind all other clients during a hot IPO allocation; (b) a marketing brochure prints "Alex Rivera is a CFA who delivers superior risk-adjusted alpha"; and (c) management proposes claiming GIPS compliance solely for its top-performing Large-Cap Composite while omitting a terminated Small-Cap Composite. Deliver a complete CFA Level I portfolio and ethics review.',
      stimulus: 'Fund: Rp=14%, sp=20%, b=1.25 | Market: Rf=4%, Rm=10%, sm=16% | Client: High ability, low willingness, loss aversion | Alerts: Fee-paying spouse subordinated; "is a CFA" + superior alpha; single-composite GIPS.',
      taskParts: [
        'Compute the portfolio\'s Sharpe Ratio, Treynor Ratio, M-Squared (and M^2 alpha), and Jensen Alpha, and determine whether the manager plotted above or below the Security Market Line.',
        'Resolve the client\'s IPS Ability vs. Willingness conflict and classify the inherited-stock reluctance (Cognitive vs. Emotional bias) with the appropriate behavioral management approach.',
        'Diagnose all three Ethics and GIPS compliance alerts citing the exact CFA Standards (VI(B), VII(B), I(C)) and GIPS rules violated, and state the corrective action for each.',
      ],
      planningFrame: [
        { step: '1. CAPM & Performance Ratios', guidance: 'Sharpe = (14% - 4%) / 20% = 0.50. Treynor = (14% - 4%) / 1.25 = 8.00%. M^2 = 4% + 0.50(16%) = 12.0%, giving M^2 alpha = 12.0% - 10.0% = +2.0%. CAPM expected return = 4% + 1.25(10% - 4%) = 11.5% -> Jensen Alpha = 14.0% - 11.5% = +2.50% (plots strictly ABOVE the SML -> positive alpha outperformance!).' },
        { step: '2. IPS Conflict & Behavioral Finance', guidance: 'When financial Ability (high) conflicts with psychological Willingness (low), adopt the MORE CONSERVATIVE (lower willingness) risk tolerance in the IPS while educating the client. Refusing to sell an inherited losing stock reflects Loss Aversion and Endowment Bias—both EMOTIONAL biases—which are difficult to cure and generally require ACCOMMODATION in portfolio construction.' },
        { step: '3. Ethics Standards & GIPS Fixes', guidance: '(a) Standard VI(B) Priority of Transactions & III(B) Fair Dealing: fee-paying family accounts MUST be treated identically to regular clients—disadvantaging a fee-paying spouse violates Fair Dealing! (b) Standard VII(B) Reference to CFA Institute/Designation & I(C) Misrepresentation: "CFA" must be used strictly as an adjective ("Alex Rivera, CFA" or "CFA charterholder"), NEVER as a noun ("a CFA"), and NEVER implying superior returns. (c) GIPS Compliance MUST be strictly FIRM-WIDE and retain terminated composites in historical records—single-composite cherry-picking is prohibited!' },
      ],
      sampleOutline: [
        'Risk-Adjusted Performance Attribution: The fund achieved a Sharpe Ratio of (14% - 4%) / 20% = 0.50, Treynor Ratio of (14% - 4%) / 1.25 = 8.00%, M-Squared of 4% + 0.50(16%) = 12.0% (M^2 alpha = +2.0%), and Jensen Alpha of 14.0% - [4% + 1.25(6%)] = +2.50%. Positive Jensen Alpha places the fund strictly above the Security Market Line.',
        'IPS Risk Governance & Behavioral Strategy: Because high financial ability clashes with low psychological willingness, the IPS must adopt the lower willingness constraint while gradually educating the client. Holding an inherited loser stems from Emotional Biases (Loss Aversion and Endowment Bias), which advisors should accommodate thoughtfully in portfolio design rather than assuming data alone will eliminate them.',
        'Ethics & GIPS Remediation: First, under Standards VI(B) and III(B), fee-paying family accounts are full clients and must receive fair, non-subordinated IPO allocations alongside other clients. Second, under Standards VII(B) and I(C), revise the brochure to "Alex Rivera, CFA" (adjective only, never noun) and remove any claim tying the designation to superior alpha. Third, reject single-composite GIPS claims—GIPS compliance must apply strictly firm-wide across all fee-paying discretionary portfolios while retaining terminated composites historically.',
      ],
      commonPitfalls: [
        'Approving the subordination of a fee-paying spouse account under Standard VI(B)—only non-fee-paying personal/beneficial accounts sit behind clients; fee-paying family accounts are treated as normal clients!',
        'Assuming GIPS allows claiming compliance on individual flagship composites or excluding terminated funds from historical performance.',
      ],
      successCriteria: [
        'Exact Sharpe (0.50), Treynor (8.00%), M^2 (12.0% / +2.0% alpha), and Jensen Alpha (+2.50%, above SML) are verified.',
        'Conservative lower-willingness IPS rule and Emotional Bias (Loss Aversion/Endowment -> adapt) classification are explicit.',
        'Exact Standards VI(B)/III(B), VII(B)/I(C), and firm-wide GIPS corrections are thoroughly detailed.',
      ],
    },
  ];

  const flashcards = [
    { id: 'cfa-fc-01', unitId: CFA_LEVEL_1_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the formulas for EAR, Annuity Due, Deferred Perpetuity, and explain when TWR beats MWR.', back: 'EAR = (1 + r/m)^m - 1 (continuous: e^r - 1). Annuity Due = Ordinary Annuity * (1 + r). A perpetuity starting at t = 3 equals (PMT / r) / (1 + r)^2. TWR geometrically compounds sub-period HPRs to evaluate manager skill free of client cash-flow timing, whereas MWR equals IRR.' },
    { id: 'cfa-fc-02', unitId: CFA_LEVEL_1_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recite Bayes Formula, Covariance, and the two-asset portfolio standard deviation equation with diversification bounds.', back: 'Bayes: P(E|I) = [P(I|E) * P(E)] / P(I). Covariance = rho * s1 * s2 (-1 <= rho <= +1). Portfolio std dev = sqrt(w1^2*s1^2 + w2^2*s2^2 + 2*w1*w2*rho*s1*s2). Diversification lowers risk below the linear weighted average whenever correlation rho < +1.0.' },
    { id: 'cfa-fc-03', unitId: CFA_LEVEL_1_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Define CLT standard error, Type I vs. Type II error, Power, p-value, and simple linear regression R-squared.', back: 'CLT: sample means approach normality for n >= 30 with SE = s / sqrt(n). Type I error rejects a true H0 (prob = alpha); Type II fails to reject a false H0 (prob = beta); Power = 1 - beta. Reject H0 when p-value < alpha. Simple regression: b1 = Cov(X,Y)/Var(X) and R^2 = r^2.' },
    { id: 'cfa-fc-04', unitId: CFA_LEVEL_1_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast own-price elasticity revenue rules, short-run shutdown vs. long-run exit, and the four market structures.', back: 'Elastic (|PED| > 1): raising price lowers total revenue; Inelastic (|PED| < 1): raising price raises total revenue. Short-run shutdown: P < AVC; Long-run exit: P < ATC. Perfect Comp (P=MR=MC, 0 LR profit), Monop Comp (differentiation, 0 LR profit), Oligopoly (interdependence, HHI), Monopoly (P>MR=MC).' },
    { id: 'cfa-fc-05', unitId: CFA_LEVEL_1_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State Expenditure GDP, Neutral Monetary Rate, Fiscal Multiplier, cycle indicator timing, and Covered IRP.', back: 'GDP = C + I + G + (X - M); Deflator = (Nom/Real)*100. Neutral Rate = Trend Growth + Target Inflation; Fiscal Mult = 1 / [1 - MPC(1 - t)]. Stocks/claims lead; unemployment/CPI lag. Covered IRP: F(P/B) = S(P/B) * (1 + r_P)/(1 + r_B); higher-rate currency trades at a forward discount.' },
    { id: 'cfa-fc-06', unitId: CFA_LEVEL_1_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Outline the 5-step revenue model, Basic EPS, Treasury Stock options dilution, and If-Converted convertible debt.', back: '5 steps: Contract, Performance Obligations, Transaction Price, Allocate, Recognize upon control transfer. Basic EPS = (NI - PrefDiv)/WASO. Options add N - (N*Strike/AvgMkt). Convertible debt adds Int*(1 - t) to numerator and new shares to denominator; exclude antidilutive securities.' },
    { id: 'cfa-fc-07', unitId: CFA_LEVEL_1_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare US GAAP vs. IFRS cash flow classification, Indirect CFO working-capital signs, and FCFF vs. FCFE.', back: 'US GAAP: Interest Paid/Rec & Div Rec = CFO; Div Paid = CFF. IFRS: Paid = CFO/CFF; Rec = CFO/CFI. Indirect CFO adds non-cash charges and operating liability increases, subtracts operating asset increases. FCFF (GAAP) = CFO + Int(1-t) - FCInv; FCFE = CFO - FCInv + Net Borrowing.' },
    { id: 'cfa-fc-08', unitId: CFA_LEVEL_1_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Write the Cash Conversion Cycle and 5-Factor DuPont ROE equations, noting the Tax Burden trap.', back: 'CCC = DIO + DSO - DPO (shorter improves liquidity). 5-Factor DuPont ROE = Tax Burden (NI/EBT) * Interest Burden (EBT/EBIT) * EBIT Margin * Asset Turnover * Financial Leverage (Assets/Equity). Higher Tax Burden (NI/EBT) signifies a LOWER effective tax rate—boosting ROE!' },
    { id: 'cfa-fc-09', unitId: CFA_LEVEL_1_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize FIFO vs. LIFO under inflation, LIFO Reserve conversion, DDB depreciation, and DTL vs. DTA rules.', back: 'Rising prices: LIFO (US GAAP only) gives higher COGS, lower NI/taxes/inventory, and higher CFO. FIFO Inv = LIFO Inv + Reserve; RE += Reserve*(1-t). DDB = (2/Life)*Beg NBV (never subtract salvage upfront). IFRS allows impairment reversals; GAAP forbids. Asset CA > TB -> DTL; Liab CA > TB -> DTA.' },
    { id: 'cfa-fc-10', unitId: CFA_LEVEL_1_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State WACC, MM with taxes vs. Trade-off Theory, incremental project cash-flow rules, and ROIC value creation.', back: 'WACC = wd*rd*(1-t) + wp*rp + we*re using target market-value weights (tax shield on debt ONLY). MM + taxes: V_L = V_U + tD; Trade-off balances distress costs. Capital allocation excludes sunk costs, includes cannibalization and opportunity costs, and creates value when NPV > 0 or ROIC > WACC.' },
    { id: 'cfa-fc-11', unitId: CFA_LEVEL_1_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast equity index weighting methods, EMH tiers, Margin Call trigger price, Gordon Growth, and Enterprise Value.', back: 'Price-Wtd adjusts divisor on splits; Equal-Wtd requires frequent rebalancing; Cap-Wtd tilts to momentum. Weak EMH = past prices; Semi-Strong = public info; Strong = private info. Long Margin Call = P0*(1-IM)/(1-MM). V0 = D1/(r-g) with D1 = D0*(1+g) and g = ROE*(1-Payout). EV = MCap + Debt + Pref - Cash.' },
    { id: 'cfa-fc-12', unitId: CFA_LEVEL_1_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain Par/Discount/Premium bonds, Full vs. Flat Price, Current Yield vs. YTM, and Implied Forward Rates.', back: 'Coupon < YTM = Discount; Coupon = YTM = Par; Coupon > YTM = Premium. Full (Dirty) Price = Flat (Clean) Price + Accrued Interest (paid at settlement). Current Yield = Coupon/Price ignores pull-to-par. Arbitrage-free 1y1y forward rate: (1 + S2)^2 = (1 + S1)*(1 + f_1y1y).' },
    { id: 'cfa-fc-13', unitId: CFA_LEVEL_1_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Differentiate Macaulay, Modified, and Effective Duration, Convexity %DeltaP, Duration Gap, and Credit Expected Loss.', back: 'ModDur = MacDur/(1 + YTM/m); Effective Duration = (V_- - V_+)/(2*V0*dy) is required for callable/putable bonds. %DeltaP = -ModDur*dy + 0.5*Conv*(dy)^2 (convexity term stays positive for option-free bonds!). Horizon < MacDur = price risk; Horizon > MacDur = reinvestment risk. Expected Loss = PD * (1 - Recovery).' },
    { id: 'cfa-fc-14', unitId: CFA_LEVEL_1_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recite forward pricing, forward value at initiation, option payoffs vs. profits, and European Put-Call Parity.', back: 'Forward price F0 = [S0 - PV(Benefits) + PV(Costs)]*(1+r)^T; initial value = $0; futures mark-to-market daily. Long call payoff = max(0, ST-K), put = max(0, K-ST); profit subtracts premium. Put-Call Parity: C0 + K/(1+r)^T = P0 + S0 (Fiduciary Call = Protective Put).' },
    { id: 'cfa-fc-15', unitId: CFA_LEVEL_1_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain PE J-curve, Real Estate Cap Rate, Hedge Fund 2-and-20 with HWM/Hurdle, and Commodity Roll Yield.', back: 'PE shows negative early J-curve IRRs plus GP clawbacks; Real Estate Value = NOI / Cap Rate; Brownfield infrastructure is lower risk than Greenfield. Hedge funds charge 2% mgmt + 20% incentive subject to High-Water Mark (recover peak first) and Hard vs. Soft Hurdle. Backwardation (F < S) gives positive roll yield; Contango gives negative.' },
    { id: 'cfa-fc-16', unitId: CFA_LEVEL_1_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State Investor Utility, CML vs. CAL, Two-Fund Separation, and Systematic vs. Unsystematic Risk.', back: 'Utility U = E(R) - 0.5*A*sigma^2 (use decimals!). CAL connects Rf to any risky mix; CML is the optimal tangency line to the Market Portfolio (X-axis = total risk sigma, efficient portfolios ONLY). Diversification eliminates unsystematic risk; only systematic risk earns an expected return premium.' },
    { id: 'cfa-fc-17', unitId: CFA_LEVEL_1_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Write Beta, CAPM/SML mispricing rules, Sharpe, Treynor, M-Squared, and Jensen Alpha formulas.', back: 'Beta = rho*(s_i/s_m); CAPM: E(R) = Rf + beta*(Rm - Rf). Above SML = Undervalued (+alpha, Buy!); Below SML = Overvalued (-alpha, Sell!). Total risk: Sharpe = (Rp-Rf)/sp and M^2 = Rf + Sharpe*sm. Systematic risk: Treynor = (Rp-Rf)/beta and Jensen Alpha = Rp - [Rf + beta*(Rm-Rf)].' },
    { id: 'cfa-fc-18', unitId: CFA_LEVEL_1_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Outline IPS RRTTLLU, Ability vs. Willingness conflicts, Cognitive vs. Emotional biases, and VaR definition.', back: 'IPS covers Return, Risk, Time Horizon, Taxes, Liquidity, Legal, and Unique constraints. When Ability and Willingness conflict, adopt the LOWER (more conservative) tolerance. Cognitive errors (conservatism, anchoring, framing) are moderated via education; Emotional biases (loss aversion, endowment) are accommodated. VaR = minimum tail loss at confidence p.' },
    { id: 'cfa-fc-19', unitId: CFA_LEVEL_1_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize CFA Standards I–III: Stricter Law, Independence, Mosaic Theory, Fair Dealing, Suitability, Confidentiality.', back: 'I(A): follow STRICTER of law vs. Code. I(B): reject compromising issuer gifts. II(A): never trade/tip MNPI; Mosaic Theory (public + non-material nonpublic) is permitted. III(B): Fair (not equal) dealing across all clients simultaneously. III(C): Total-portfolio Suitability. III(E): break confidentiality only for illegal act, law, or client consent.' },
    { id: 'cfa-fc-20', unitId: CFA_LEVEL_1_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize CFA Standards IV–VII (Consent, Records, Family Accounts, CFA Adjective Rule) and firm-wide GIPS rules.', back: 'IV(B): WRITTEN consent from ALL parties for conflicting external pay. V(C): firm owns records (7 yrs). VI(B): Clients (including fee-paying family accounts!) -> Employer -> Personal. VII(B): "CFA" is strictly an adjective, never noun or implying superior returns. GIPS: strictly FIRM-WIDE, all fee-paying discretionary accounts, 5->10 yrs, retain terminated funds.' },
  ];

  const memoryAids = [
    {
      id: 'cfa-aid-01',
      unitId: CFA_LEVEL_1_UNITS[0].id,
      title: 'D1 Memory Anchor: "EAR Compound · TWR=Skill · 2*w1*w2*Cov · SE=s/sqrt(n) · Shutdown P<AVC · Covered IRP Higher Rate = Forward Discount"',
      content: 'EAR = (1+r/m)^m - 1; Perpetuity PMT/r lands at t-1; NPV beats IRR on mutually exclusive ties; TWR measures manager skill. Bayes updates priors via Total Probability; Portfolio variance needs 2*w1*w2*rho*s1*s2 (diversification whenever rho < +1). CLT SE = s/sqrt(n); Type I = alpha, Power = 1-beta; R^2 = r^2. Short-run shutdown P < AVC, exit P < ATC; |PED|>1 elastic. Covered IRP: F(P/B) = S(P/B)*(1+r_P)/(1+r_B)—higher-rate currency trades at a forward discount.',
    },
    {
      id: 'cfa-aid-02',
      unitId: CFA_LEVEL_1_UNITS[1].id,
      title: 'D2 Memory Anchor: "Diluted<=Basic · GAAP Int Paid=CFO · CCC=DIO+DSO-DPO · Higher Tax Burden=Lower Tax · LIFO GAAP Only · Exclude Sunk"',
      content: 'Basic EPS = (NI-Pref)/WASO; Convertible debt adds Int*(1-t); drop antidilutive issues. GAAP: Int Paid/Rec = CFO, Div Paid = CFF; FCFF = CFO + Int(1-t) - FCInv; FCFE = CFO - FCInv + Net Borrowing. CCC = DIO + DSO - DPO. 5-Factor DuPont: HIGHER Tax Burden (NI/EBT) = LOWER effective tax rate! LIFO (GAAP only): rising prices -> higher COGS & CFO; FIFO Inv = LIFO + Reserve. Asset CA>TB -> DTL. WACC uses market weights & debt shield ONLY; exclude sunk costs, include cannibalization; ROIC > WACC creates value.',
    },
    {
      id: 'cfa-aid-03',
      unitId: CFA_LEVEL_1_UNITS[2].id,
      title: 'D3 Memory Anchor: "V0=D1/(r-g) · Full=Flat+AI · EffDur for Calls · +0.5*Conv*dy^2 Always Plus · C+PV(K)=P+S · HWM Before 20%"',
      content: 'Grow D0 to D1 before dividing by (r-g); EV = MCap + Debt + Pref - Cash; Long Margin Call = P0*(1-IM)/(1-MM). Coupon < YTM = Discount; Full = Flat + AI; (1+S2)^2 = (1+S1)*(1+f_1y1y). Effective Duration for callable/putable bonds; %dP = -ModDur*dy + 0.5*Conv*(dy)^2 (+convexity always cushions!); Expected Loss = PD*(1-RR). Forward F0 = [S0-PV(Ben)+PV(Cost)]*(1+r)^T; Put-Call Parity C + PV(K) = P + S. Hedge funds: clear HWM & Hard Hurdle first; Backwardation = +Roll Yield.',
    },
    {
      id: 'cfa-aid-04',
      unitId: CFA_LEVEL_1_UNITS[3].id,
      title: 'D4 Memory Anchor: "CML=sigma / SML=beta · Above SML=Buy · Lower of Ability/Willingness · Stricter Law · Mosaic OK · Fee Family=Client · GIPS Firm-Wide"',
      content: 'U = E(R) - 0.5*A*s^2 (decimals!); CML plots efficient portfolios on sigma, SML prices all assets on beta (Above SML = Undervalued Buy!). Sharpe & M^2 use total risk; Treynor & Jensen Alpha use beta. IPS: RRTTLLU; take LOWER of Ability vs. Willingness; Cognitive = moderate, Emotional = adapt. Ethics: I(A) Stricter Law; II(A) Mosaic OK, MNPI barred; III(B) Fair (not equal) dealing; IV(B) Written consent ALL parties; VI(B) Fee-paying family = regular client; VII(B) "CFA" adjective only; GIPS = firm-wide ONLY.',
    },
  ];

  const topicDiagnosticRoutes = CFA_LEVEL_1_TOPICS.map((t) => {
    const unit = CFA_LEVEL_1_UNITS.find((u) => u.id === t.unitId);
    return {
      topicId: t.id,
      topicLabel: t.label,
      unitId: t.unitId,
      chapterId: `cfa-ch-0${unit.number}`,
      itemIds: byTopic(t.id),
      recommendedThreshold: 0.70,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const uIdx = Math.floor(idx / 2.5);
    const ch = chapters[Math.min(uIdx, chapters.length - 1)];
    const startSec = (idx % 2) * 2;
    const secSlice = ch.sections.slice(startSec, startSec + 3);
    const topicIds = CFA_LEVEL_1_TOPICS.filter((t) => t.unitId === ch.unitId).slice(startSec, startSec + 3).map((t) => t.id);
    const targetItems = items.filter((it) => topicIds.includes(it.topicId)).slice(0, 15);
    return {
      id: `cfa-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${ch.title.replace(/^Chapter \d+: /, '')} — Block ${(idx % 2) + 1}`,
      unitId: ch.unitId,
      chapterId: ch.id,
      estimatedMinutes: 35,
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Complete ${secSlice.map((s) => s.heading).join(' & ')} and score >= 70% on 15 targeted CFA Level I items.`,
    };
  });

  const spacedReviewPlans = CFA_LEVEL_1_UNITS.map((u, idx) => ({
    id: `cfa-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = CFA_LEVEL_1_UNITS.map((u, idx) => ({
    id: `cfa-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `cfa-diag-0${idx + 1}-${['quant-economics', 'fsa-corporate-issuers', 'equity-fi-deriv-alt', 'portfolio-ethics-gips'][idx]}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 'cfa-ladder-foundation',
      title: 'Ladder 1: Core Definitions, Market Structures, Accounting Standards & CFA Code Foundations (50 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 50).map((it) => it.id),
    },
    {
      id: 'cfa-ladder-applied',
      title: 'Ladder 2: TVM/FX Math, DuPont/FCFF/WACC, Gordon/Duration/Parity & CAPM/Sharpe/Alpha (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 'cfa-ladder-mastery',
      title: 'Ladder 3: Multi-Step Cross-Topic Valuation, GAAP-IFRS Restatements & Nuanced Ethics/GIPS Vignettes (45 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard' || it.difficulty === 'medium').slice(0, 45).map((it) => it.id),
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    for (const u of CFA_LEVEL_1_UNITS) {
      const uItems = items.filter((it) => it.domainId === u.id);
      formItems.push(...uItems.slice(fIdx * 25, fIdx * 25 + 25));
    }
    return {
      id: `cfa-form-${fIdx + 1}`,
      title: `CFA Level I Timed Practice Form ${fIdx + 1} (100 Items · 150 Min)`,
      timeLimitMinutes: 150,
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

module.exports = { buildCfaLevel1StudyLayers };
