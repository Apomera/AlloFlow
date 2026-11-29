#!/usr/bin/env node
'use strict';

// Full AP Macroeconomics study layers:
// - 6 Quick Reference Cards (1 per unit)
// - 24 Glossary Terms (4 per unit)
// - 6 Misconception Families & 4-stage Remediation Playbooks
// - 6 Unscored FRQ Planning Workshops (1 per unit)
// - 18 Flashcards, 6 Memory Aids, 18 topicDiagnosticRoutes, 8 studySessionPlans,
//   6 spacedReviewPlans, 6 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { MACRO_UNITS, unitReferences } = require('./ap_macroeconomics_blueprint.cjs');

const WORKSHOP_REVIEW_NOTE = 'Original unscored AP Macroeconomics planning workshop with a synthetic stimulus. AlloFlow does not score written responses or drawings. Not an official College Board free-response question, rubric, or score; independent subject-expert, accessibility, and rights review remain pending.';

function buildQuickReferenceCards() {
  const specs = [
    {
      unit: 1,
      title: 'PPC Trade-Offs, Comparative Advantage & Supply-Demand Shifts',
      purpose: 'Anchors concave vs. linear PPCs, output vs. input opportunity-cost fractions, terms of trade bounds, and double-shift indeterminacy.',
      checklist: [
        'Check whether a comparative-advantage table lists OUTPUT produced (other over) or INPUT hours required (input over).',
        'Verify whether a PPC shock changes resource utilization (point movement) or total capacity/technology (curve shift).',
        'Track P and Q separately on simultaneous demand-and-supply shifts to identify the indeterminate variable.',
      ],
      formulas: [
        'Output Problem Opp. Cost of X = (Units of Y foregone) / (Units of X gained).',
        'Input Problem Opp. Cost of X = (Hours/Inputs for X) / (Hours/Inputs for Y).',
        'Mutually Beneficial Terms of Trade: Low Opp. Cost < Trade Price < High Opp. Cost.',
        'Linear Market Equilibrium: Set Qd(P) = Qs(P) to solve for P*, then substitute for Q*.',
      ],
      decisionRules: [
        'When specialized inputs shift between sectors -> draw a bowed-out concave PPC showing increasing opportunity cost.',
        'When an economy cuts unemployment from 9% to 4% -> move from an interior point toward the existing PPC boundary.',
        'When Demand shifts right and Supply shifts right -> Q unambiguously rises while P is indeterminate.',
      ],
      cautions: [
        'Do not confuse absolute advantage (producing more total units) with comparative advantage (lower opportunity cost).',
        'Do not say a price change shifts demand or supply; own-price moves quantity along the curve.',
        'Do not mistake a non-binding ceiling (above equilibrium) or floor (below equilibrium) for a market distortion.',
      ],
    },
    {
      unit: 2,
      title: 'GDP Accounting, Unemployment Rates, CPI & Real Output Deflation',
      purpose: 'Secures expenditure GDP boundaries, labor-force definitions, discouraged-worker effects, CPI vs. GDP deflator math, and inflation redistribution.',
      checklist: [
        'Ask whether a transaction represents newly produced final domestic output before adding it to C, I, G, or NX.',
        'Verify that only actively job-seeking unemployed adults enter the Labor Force denominator.',
        'Divide the index difference by the STARTING price index when computing percentage inflation.',
      ],
      formulas: [
        'Expenditure GDP = C + I + G + (X - M).',
        'GDP Deflator = (Nominal GDP / Real GDP) x 100 ; Real GDP = (Nominal GDP / Deflator) x 100.',
        'CPI = (Current Basket Cost / Base Basket Cost) x 100 ; Inflation % = [(CPI_2 - CPI_1) / CPI_1] x 100.',
        'Unemployment Rate = (Unemployed / Labor Force) x 100 ; LFPR = (Labor Force / Working-Age Pop) x 100.',
      ],
      decisionRules: [
        'When unemployed workers become discouraged and stop searching -> both UR and LFPR decline.',
        'When imported consumer goods spike in price -> domestic CPI rises while domestic GDP deflator stays unchanged.',
        'When unexpected inflation surges -> fixed-rate borrowers gain real purchasing power while fixed-rate lenders lose.',
      ],
      cautions: [
        'Exclude stocks, bonds, used goods, intermediate inputs, and government transfer payments from GDP.',
        'Full employment equals the natural rate (frictional + structural), never 0% unemployment.',
        'Disinflation (slower positive inflation) is NOT deflation (falling aggregate price level).',
      ],
    },
    {
      unit: 3,
      title: 'AD-AS Equilibrium, Multipliers, Self-Adjustment & Fiscal Policy',
      purpose: 'Connects MPC/MPS spending and tax multipliers, sticky-wage SRAS self-adjustment, stagflation, discretionary fiscal policy, and automatic stabilizers.',
      checklist: [
        'Check whether a fiscal shock is direct spending (multiply by 1/MPS) or lump-sum taxes/transfers (multiply by -MPC/MPS).',
        'Look for "assuming no policy action in the long run" -> adjust nominal wages and shift SRAS back to vertical LRAS.',
        'Separate discretionary congressional acts (G, T changes with lags) from automatic stabilizers (progressive taxes, UI).',
      ],
      formulas: [
        'MPC + MPS = 1 ; Spending Multiplier k = 1 / MPS = 1 / (1 - MPC).',
        'Tax / Transfer Multiplier k_T = -MPC / MPS (always 1 smaller in magnitude than k).',
        'Balanced-Budget Multiplier: Equal +$X in G and +$X in lump-sum T shifts AD by +$X (k_BB = 1).',
        'Gap Closure: Needed Delta G = Gap / k ; Needed Delta T = Gap / k_T.',
      ],
      decisionRules: [
        'When Y < Yf (recessionary gap) with no policy -> nominal wages fall -> SRAS shifts right back to Yf at lower PL.',
        'When Y > Yf (inflationary gap) with no policy -> nominal wages rise -> SRAS shifts left back to Yf at higher PL.',
        'When input energy costs spike -> SRAS shifts left -> stagflation (higher PL, lower Y, higher unemployment).',
      ],
      cautions: [
        'Never apply the spending multiplier (1/MPS) to a lump-sum tax cut.',
        'Long-run self-adjustment shifts SRAS via nominal wages, never AD.',
        'Higher aggregate demand alone does not shift vertical LRAS rightward.',
      ],
    },
    {
      unit: 4,
      title: 'Fisher Equation, Banking T-Accounts, Money Market & Ample Reserves',
      purpose: 'Integrates inverse bond pricing, cash-deposit vs. OMO money creation, money market graphs, ample-reserves IORB policy, and loanable funds.',
      checklist: [
        'Separate nominal interest rate (Money Market y-axis) from real interest rate (Loanable Funds y-axis).',
        'Check deposit source before multiplying: cash deposit expands M1 by Excess Reserves x (1/rr); Fed bond buy expands M1 by Full Injection x (1/rr).',
        'Identify monetary regime: limited reserves uses OMO; ample reserves uses administered rates (IORB and discount rate).',
      ],
      formulas: [
        'Fisher Equation: Real Interest Rate (r) = Nominal Interest Rate (i) - Expected Inflation (pi_e).',
        'Simple Money Multiplier = 1 / rr ; Required Reserves = rr x Demand Deposits ; Excess = Total - Required.',
        'Cash Deposit Max M1 Expansion = Excess Reserves x (1 / rr) ; Fed Bond Buy Max M1 = Bond Buy x (1 / rr).',
        'Bond Price Rule: Market Interest Rate UP <-> Existing Fixed-Coupon Bond Price DOWN.',
      ],
      decisionRules: [
        'When reserves are ample (flat reserve demand segment) -> raise IORB to lift policy rate; lower IORB to cut policy rate.',
        'When reserves are limited (downward-sloping reserve demand) -> Fed buys bonds to expand MS and cut rates.',
        'When households save a larger share of income -> SLF shifts right -> real interest rate falls -> investment rises.',
      ],
      cautions: [
        'Do not count credit-card limits inside M1; credit cards are short-term debt.',
        'Do not multiply a customer cash deposit directly by 1/rr for M1 expansion—subtract the initial cash withdrawn from circulation.',
        'Do not use small open market operations to change the policy rate inside an ample-reserves flat-curve regime.',
      ],
    },
    {
      unit: 5,
      title: 'Phillips Curve, Quantity Theory, Deficits, Crowding Out & Growth',
      purpose: 'Unifies AD-AS to Phillips curve translation, MV = PY long-run neutrality, deficit crowding out in loanable funds, and productivity growth.',
      checklist: [
        'Apply the Phillips mirror: AD shifts move ALONG SRPC; SRAS or expected-inflation shifts SHIFT SRPC.',
        'Check whether a fiscal question asks about annual budget deficit (flow) or cumulative national debt (stock).',
        'Verify whether a growth policy expands physical capital, human capital, or technology (shifts LRAS/PPC right).',
      ],
      formulas: [
        'Equation of Exchange: M x V = P x Y ; Percentage form: %dM + %dV = %dP + %dY.',
        'Long-Run Monetary Neutrality: With constant V and Y at Yf, %dP = %dM.',
        'Real GDP per Capita = Real GDP / Population.',
        'Rule of 70 Growth Doubling Time: Years to Double = 70 / Annual Growth Rate (%).',
      ],
      decisionRules: [
        'When AD shifts right -> move up and left along SRPC (higher inflation, lower unemployment).',
        'When SRAS shifts left -> shift SRPC right/up (higher inflation AND higher unemployment).',
        'When Treasury issues bonds to finance a deficit -> DLF shifts right -> real r rises -> private I crowded out -> slower LRAS growth.',
      ],
      cautions: [
        'Never shift SRPC when only AD changes; AD changes move along an unchanged SRPC.',
        'A smaller annual deficit still increases total national debt; only a surplus reduces total debt.',
        'Printing money raises nominal GDP in the long run without expanding real productive capacity Yf.',
      ],
    },
    {
      unit: 6,
      title: 'Balance of Payments, Foreign Exchange, Net Exports & Capital Flows',
      purpose: 'Links CA + CFA = 0 accounting, currency appreciation/depreciation graphs, relative real interest rates, and open-economy AD transmission.',
      checklist: [
        'Put goods, services, investment income, and transfers in Current Account; put stock, bond, and factory ownership purchases in CFA.',
        'Place the priced currency in the vertical-axis denominator (Market for Dollars -> Foreign Currency / $).',
        'Trace real interest rate shifts through capital flows -> FX demand -> appreciation/depreciation -> Net Exports -> AD.',
      ],
      formulas: [
        'Balance of Payments Identity (floating FX): Current Account (CA) + Capital & Financial Account (CFA) = 0.',
        'Current Account = (Exports - Imports) + Net Investment Income + Net Transfers.',
        'Dollar Cost of Foreign Good = Foreign Price / (Foreign Currency per Dollar).',
        'Open-Economy Chain: Domestic Real r UP -> Capital Inflow -> Currency Appreciates -> NX DOWN -> AD Left.',
      ],
      decisionRules: [
        'When domestic real interest rates rise above foreign rates -> foreign investors buy domestic assets -> currency appreciates -> NX falls.',
        'When domestic inflation exceeds trading-partner inflation -> demand for domestic currency falls and supply rises -> currency depreciates.',
        'When a domestic currency depreciates -> exports become cheaper abroad and imports costlier at home -> NX rises and AD shifts right.',
      ],
      cautions: [
        'Do not place interest or dividend payments inside the Financial Account; income payments belong in the Current Account.',
        'Two currencies cannot both appreciate against each other simultaneously.',
        'Currency appreciation shrinks net exports (X - M) rather than boosting export sales.',
      ],
    },
  ];

  return specs.map((spec) => {
    const unit = MACRO_UNITS[spec.unit - 1];
    return {
      id: `ap-macro-reference-${String(spec.unit).padStart(2, '0')}`,
      domainId: unit.id,
      domainLabel: unit.shortLabel,
      title: spec.title,
      purpose: spec.purpose,
      checklistLabel: 'Before answering',
      formulasLabel: 'Core equations & frameworks',
      checklist: spec.checklist,
      formulas: spec.formulas,
      decisionRules: spec.decisionRules,
      cautions: spec.cautions,
      originalStudyAid: true,
      officialExamReference: false,
      releaseEligible: false,
    };
  });
}

function buildGlossary(chapters) {
  const rawTerms = [
    // Unit 1
    { unit: 1, sec: 1, term: 'Production possibilities curve (PPC)', aliases: ['production possibilities frontier'], definition: 'Graphical boundary showing maximum attainable combinations of two goods an economy can produce with fixed resources and technology.' },
    { unit: 1, sec: 1, term: 'Increasing opportunity cost', aliases: ['bowed-out PPC'], definition: 'Rising sacrifice of one good required to produce each additional unit of another good because productive inputs are specialized rather than identical.' },
    { unit: 1, sec: 2, term: 'Comparative advantage', aliases: ['lower opportunity cost'], definition: 'Ability of an individual or nation to produce a good at a lower domestic opportunity cost than a trading partner, forming the basis for mutually beneficial trade.' },
    { unit: 1, sec: 3, term: 'Market equilibrium', aliases: ['market-clearing price'], definition: 'Price-quantity combination where quantity demanded equals quantity supplied, leaving zero persistent shortage or surplus.' },
    // Unit 2
    { unit: 2, sec: 1, term: 'Gross Domestic Product (GDP)', aliases: ['nominal GDP'], definition: 'Total market value of all final goods and services produced within a country geographic borders during a specific calendar year.' },
    { unit: 2, sec: 2, term: 'Natural rate of unemployment (NRU)', aliases: ['full-employment unemployment rate'], definition: 'Sum of frictional and structural unemployment when an economy operates at potential output with zero cyclical unemployment.' },
    { unit: 2, sec: 3, term: 'GDP deflator', aliases: ['implicit price deflator'], definition: 'Broad aggregate price index equal to (Nominal GDP / Real GDP) x 100 that tracks price changes across all domestically produced final goods and services.' },
    { unit: 2, sec: 3, term: 'Consumer Price Index (CPI)', aliases: ['cost-of-living index'], definition: 'Price index measuring percentage changes in the cost of a fixed market basket of urban consumer goods and services, including imported retail products.' },
    // Unit 3
    { unit: 3, sec: 1, term: 'Spending multiplier', aliases: ['expenditure multiplier'], definition: 'Ratio 1 / (1 - MPC) = 1 / MPS showing the maximum cumulative shift in aggregate demand triggered by a one-dollar change in autonomous spending.' },
    { unit: 3, sec: 1, term: 'Tax multiplier', aliases: ['lump-sum tax multiplier'], definition: 'Ratio -MPC / MPS showing the maximum shift in aggregate demand from a one-dollar change in lump-sum taxes, one smaller in magnitude than the spending multiplier.' },
    { unit: 3, sec: 2, term: 'Stagflation', aliases: ['negative supply shock'], definition: 'Simultaneous rise in the aggregate price level and unemployment caused by a leftward shift of short-run aggregate supply from higher input costs.' },
    { unit: 3, sec: 3, term: 'Automatic stabilizers', aliases: ['built-in fiscal stabilizers'], definition: 'Existing tax and transfer programs—such as progressive income taxes and unemployment insurance—that cushion aggregate demand swings without new legislation.' },
    // Unit 4
    { unit: 4, sec: 1, term: 'Fisher equation', aliases: ['real interest rate formula'], definition: 'Macroeconomic identity stating that the real interest rate approximately equals the nominal interest rate minus expected inflation (r = i - pi_e).' },
    { unit: 4, sec: 2, term: 'Money multiplier', aliases: ['deposit expansion multiplier'], definition: 'Reciprocal of the required reserve ratio (1 / rr) giving the theoretical maximum expansion in demand deposits per dollar of excess banking reserves.' },
    { unit: 4, sec: 3, term: 'Interest on Reserve Balances (IORB)', aliases: ['administered policy rate'], definition: 'Administered interest rate paid by the central bank on commercial bank reserves, serving as the primary policy lever in an ample-reserves regime.' },
    { unit: 4, sec: 3, term: 'Loanable funds market', aliases: ['saving-investment market'], definition: 'Financial market where national saving supplies funds and private/government borrowing demands funds to determine the equilibrium real interest rate.' },
    // Unit 5
    { unit: 5, sec: 1, term: 'Short-run Phillips curve (SRPC)', aliases: ['inflation-unemployment trade-off'], definition: 'Downward-sloping curve showing the inverse short-run relationship between inflation and unemployment for a given expected inflation rate.' },
    { unit: 5, sec: 1, term: 'Quantity theory of money', aliases: ['equation of exchange'], definition: 'Long-run framework based on M x V = P x Y implying that sustained money-supply growth above real output growth drives proportional price-level inflation.' },
    { unit: 5, sec: 2, term: 'Crowding out', aliases: ['deficit interest-rate offset'], definition: 'Reduction in interest-sensitive private business investment caused when government deficit borrowing drives up real interest rates in loanable funds.' },
    { unit: 5, sec: 3, term: 'Labor productivity', aliases: ['output per worker hour'], definition: 'Quantity of real output produced per worker or hour worked, determined by physical capital, human capital, and technology, driving long-run growth.' },
    // Unit 6
    { unit: 6, sec: 1, term: 'Current account (CA)', aliases: ['trade and income balance'], definition: 'Balance of payments section recording net exports of goods and services, net cross-border investment income, and net unilateral transfers.' },
    { unit: 6, sec: 1, term: 'Capital and Financial Account (CFA)', aliases: ['financial account'], definition: 'Balance of payments section tracking cross-border purchases and sales of real assets (factories, land) and financial assets (stocks, bonds).' },
    { unit: 6, sec: 2, term: 'Currency appreciation', aliases: ['stronger exchange rate'], definition: 'Increase in the value of one currency relative to another in the foreign exchange market, making imports cheaper and domestic exports more expensive.' },
    { unit: 6, sec: 3, term: 'International financial capital flows', aliases: ['cross-border capital mobility'], definition: 'Movement of funds across national borders by investors seeking higher real interest rates, linking monetary and fiscal policy to exchange rates and net exports.' },
  ];

  return rawTerms.map((entry, idx) => {
    const chapter = chapters[entry.unit - 1];
    const section = chapter.sections[entry.sec - 1];
    return {
      id: `ap-macro-gloss-${String(idx + 1).padStart(2, '0')}`,
      term: entry.term,
      definition: entry.definition,
      aliases: entry.aliases,
      chapterIds: [chapter.id],
      domainIds: [chapter.domainId],
      linkage: {
        occurrences: [
          {
            chapterId: chapter.id,
            chapterTitle: chapter.title,
            domainId: chapter.domainId,
            domain: chapter.title,
            sectionId: section.id,
            sectionHeading: section.heading,
            occurrences: 1,
          },
        ],
      },
      reviewStatus: 'source-reviewed-editorial-pass',
      references: unitReferences(entry.unit),
    };
  });
}

function buildMisconceptions(items) {
  const byUnit = (unitNums) => items.filter((item) => unitNums.includes(Number(item.id.match(/-u(\d+)-/)[1]))).slice(0, 12).map((item) => item.id);

  const specs = [
    {
      slug: 'input-vs-output-trade',
      label: 'Inverting Input-Table Comparative Advantage & PPC Shifts',
      description: 'Learners apply the output opportunity-cost formula to input-hour tables, or confuse moving from inside the PPC to the curve with an outward shift of the PPC itself.',
      remediationMove: 'Write the unit label first: Output table -> Other Over; Input table -> Input Over. Check whether unemployment fell (point move) or capacity grew (curve shift).',
      title: 'Securing Comparative Advantage Fractions and PPC Movement vs. Shift',
      recognitionCue: 'You divided hours in the wrong order on an input table, or shifted the entire PPC outward when cyclical unemployment declined.',
      repairQuestion: 'Do the table numbers measure units produced per day (output) or hours required per unit (input)?',
      units: [1],
    },
    {
      slug: 'gdp-unemployment-cpi-traps',
      label: 'GDP Exclusions, Discouraged Workers & CPI Percentage Math',
      description: 'Learners include stock purchases or transfers inside GDP, predict discouraged workers raise the headline unemployment rate, or subtract CPI levels instead of computing percentage change.',
      remediationMove: 'Test GDP with "newly produced final domestic good/service?"; drop discouraged workers from BOTH numerator and denominator; compute [(New - Old)/Old] x 100.',
      title: 'Eliminating National Income, Labor Force, and Price Index Traps',
      recognitionCue: 'You counted Social Security in G, treated bond purchases as I, raised the unemployment rate when workers stopped looking, or subtracted CPI values directly.',
      repairQuestion: 'Was a new final good produced, is the person actively searching, and did I divide the CPI difference by the starting CPI?',
      units: [2],
    },
    {
      slug: 'multipliers-and-self-adjustment',
      label: 'Tax Multiplier Confusion & AD vs. SRAS Self-Adjustment',
      description: 'Learners apply 1/MPS to lump-sum tax cuts instead of -MPC/MPS, or claim long-run self-adjustment shifts AD instead of nominal wages shifting SRAS back to LRAS.',
      remediationMove: 'Use k = 1/MPS for G/I/X and k_T = -MPC/MPS for lump-sum taxes/transfers; with no policy action, move SRAS via flexible nominal wages back to LRAS.',
      title: 'Distinguishing Spending vs. Tax Multipliers and Long-Run Wage Adjustment',
      recognitionCue: 'You used k = 4 on a tax cut when MPC = 0.75 (instead of -3), or shifted AD left during long-run self-adjustment from an inflationary gap.',
      repairQuestion: 'Does the first dollar go straight into product markets (1/MPS) or pass through household saving first (-MPC/MPS), and does self-adjustment move SRAS?',
      units: [3],
    },
    {
      slug: 'banking-deposit-and-ample-reserves',
      label: 'Cash Deposit Money Creation & Limited vs. Ample Reserves Policy',
      description: 'Learners multiply customer cash deposits by 1/rr instead of Excess Reserves x 1/rr, or prescribe open market bond purchases to shift policy rates inside an ample-reserves flat-demand regime.',
      remediationMove: 'For cash deposits, initial M1 change = $0 so max M1 expansion = ER x (1/rr). Under ample reserves, move administered IORB/discount rate rather than OMO.',
      title: 'Mastering T-Account Money Expansion and Ample-Reserves Monetary Tools',
      recognitionCue: 'You got $25,000 max M1 increase from a $5,000 cash deposit at 20% rr, or picked open market purchases to cut rates in an ample-reserves reserve market.',
      repairQuestion: 'Did the reserves come from pocket currency already inside M1 or from a central bank bond purchase, and are reserves limited or ample?',
      units: [4],
    },
    {
      slug: 'phillips-curve-and-crowding-out',
      label: 'Shifting SRPC on AD Shocks & Deficit vs. Debt / Crowding Out',
      description: 'Learners shift the SRPC during AD shocks instead of moving along it, equate a smaller annual deficit with shrinking national debt, or ignore loanable-funds crowding out.',
      remediationMove: 'Lock in the mirror rule (AD moves ALONG SRPC; SRAS shifts SRPC opposite); remember deficits add to debt stock and push DLF right, raising real r and crowding out I.',
      title: 'Connecting AD-AS to the Phillips Curve and Loanable-Funds Crowding Out',
      recognitionCue: 'You shifted SRPC right after expansionary fiscal policy, said a smaller deficit shrinks total debt, or claimed deficit borrowing lowers real interest rates.',
      repairQuestion: 'Did AD shift (move along SRPC) or did SRAS/expected inflation shift (shift SRPC), and how does Treasury borrowing shift loanable funds?',
      units: [5],
    },
    {
      slug: 'fx-axis-and-appreciation-nx',
      label: 'FX Axis Reversals, BOP Accounts & Appreciation Effect on Net Exports',
      description: 'Learners invert FX vertical axis quotes, put dividends inside CFA, or claim a stronger appreciating currency boosts domestic net exports and aggregate demand.',
      remediationMove: 'Label FX y-axis as Other/Priced; keep income payments in CA and asset ownership in CFA; trace Appreciation -> Exports costlier, Imports cheaper -> NX and AD fall.',
      title: 'Correcting Foreign Exchange Axes, BOP Classification, and Net Export Chains',
      recognitionCue: 'You placed foreign bond dividends in CFA, thought a stronger dollar expands U.S. net exports, or predicted higher real interest rates depreciate the dollar.',
      repairQuestion: 'Does currency appreciation make domestic goods cheaper or more expensive to foreign shoppers, and did investors buy goods/income (CA) or assets (CFA)?',
      units: [6],
    },
  ];

  const misconceptionFamilies = specs.map((spec) => ({
    id: `ap-macro-mf-${spec.slug}`,
    label: spec.label,
    description: spec.description,
    remediationMove: spec.remediationMove,
    remediationPlaybookId: `ap-macro-pb-${spec.slug}`,
    itemIds: byUnit(spec.units),
  }));

  const misconceptionRemediationPlaybooks = specs.map((spec) => ({
    id: `ap-macro-pb-${spec.slug}`,
    familyId: `ap-macro-mf-${spec.slug}`,
    familyLabel: spec.label,
    title: spec.title,
    recognitionCue: spec.recognitionCue,
    repairQuestion: spec.repairQuestion,
    stages: [
      {
        order: 1,
        id: 'recognize',
        label: 'Recognize',
        instruction: `Inspect the missed prompt and flag the exact economic trigger behind "${spec.label}" before rereading the options.`,
        requiredOutput: 'A two-line note identifying the tempting distractor clue and the macroeconomic identity or graph rule it violated.',
      },
      {
        order: 2,
        id: 'repair',
        label: 'Repair',
        instruction: spec.remediationMove,
        requiredOutput: 'A written step-by-step correction showing exact graph axes, curve shifts, or multiplier/BOP equations.',
      },
      {
        order: 3,
        id: 'practice',
        label: 'Targeted practice',
        instruction: 'Work two contrasting AP Macroeconomics scenarios side by side (a standard policy case and its mirror opposite) and explain why every distractor fails.',
        requiredOutput: 'Two annotated solutions naming the winning transmission chain and disqualifying all three distractors.',
      },
      {
        order: 4,
        id: 'retry',
        label: 'Retry & transfer',
        instruction: 'Re-attempt the missed item and solve an unfamiliar item from the same misconception family without notes.',
        requiredOutput: 'Accurate answers on both items paired with a one-sentence verification rule.',
      },
    ],
    status: 'internal-remediation-playbook',
    reviewStatus: 'source-reviewed-editorial-pass',
    releaseEligible: false,
  }));

  return { misconceptionFamilies, misconceptionRemediationPlaybooks };
}

function buildMacroWorkshops() {
  const specs = [
    {
      unit: 1, topicIds: ['1.2', '1.3', '1.6'], taskType: 'FRQ Short: Comparative Advantage & PPC',
      title: 'Compute comparative advantage, terms of trade, and capital-investment PPC shifts',
      prompt: 'Plan a complete analytical response determining comparative advantage from a production table, identifying mutually beneficial terms of trade, and graphing capital-goods growth on a PPC. Planning exercise only; not an official AP prompt or scored rubric.',
      stimulus: 'Original synthetic scenario: Using identical labor hours per day, Country Orion can produce either 30 tons of wheat or 60 bolts of cloth, while Country Vega can produce either 40 tons of wheat or 40 bolts of cloth. Both countries exhibit constant opportunity costs. Separately, Orion currently operates inside its PPC with 8% unemployment before launching a major factory automation program.',
      taskParts: [
        'Calculate each country opportunity cost of producing 1 ton of wheat and identify which country holds comparative advantage in wheat versus cloth.',
        'Determine whether a trade ratio of 1 ton of wheat for 1.5 bolts of cloth benefits both countries and explain why using opportunity-cost bounds.',
        'Distinguish how reducing unemployment to 4% appears on Orion PPC compared with how factory automation shifts the PPC over five years.',
      ],
      planningFrame: [
        { label: 'Table Type', guidance: 'Confirm this is an OUTPUT table (units produced per day), so apply Other Over: Opp. Cost of Wheat = Cloth / Wheat.' },
        { label: 'Opportunity Cost', guidance: 'Show Orion: 1 wheat = 60/30 = 2 cloth; Vega: 1 wheat = 40/40 = 1 cloth -> Vega lower cost in wheat, Orion lower cost in cloth (0.5 vs. 1).' },
        { label: 'Terms of Trade', guidance: 'Verify 1 < 1.5 < 2: Vega sells wheat for 1.5 cloth (> 1 domestic cost) and Orion buys wheat for 1.5 cloth (< 2 domestic cost).' },
        { label: 'PPC Distinction', guidance: 'Separate cyclical recovery (movement from interior point to boundary) from capital accumulation (outward shift of the entire PPC).' },
      ],
      successCriteria: [
        'Explicitly computes 1 wheat = 2 cloth for Orion and 1 wheat = 1 cloth for Vega, assigning wheat to Vega and cloth to Orion.',
        'Demonstrates mathematically why 1.5 cloth per wheat lies strictly inside [1, 2], allowing consumption outside both domestic PPCs.',
        'Clearly distinguishes moving from an interior point to the PPC frontier versus shifting the entire PPC outward from capital investment.',
        'Maintains strict distinction between absolute advantage and comparative advantage throughout the outline.',
      ],
      commonPitfalls: [
        'Inverting the output fractions (computing 30/60 = 0.5 cloth per wheat for Orion) and assigning comparative advantage backwards.',
        'Claiming Vega cannot gain from trade because Orion makes more cloth per day.',
        'Drawing an outward PPC shift when unemployment drops from 8% to 4% instead of a point moving toward the curve.',
        'Choosing terms of trade outside the [1, 2] interval such as 1 wheat = 2.5 cloth.',
      ],
      sampleOutline: [
        'Comparative advantage: Orion gives up 2 cloth per wheat (0.5 wheat per cloth); Vega gives up 1 cloth per wheat (1 wheat per cloth). Vega specializes in wheat; Orion specializes in cloth.',
        'Terms of trade: At 1 wheat = 1.5 cloth, Vega earns 0.5 extra cloth per wheat above domestic cost, while Orion saves 0.5 cloth per wheat compared to self-production.',
        'PPC dynamics: Lower unemployment moves Orion from an interior point onto the existing PPC; new factory automation expands physical capital and shifts the entire PPC outward.',
      ],
    },
    {
      unit: 2, topicIds: ['2.1', '2.3', '2.4', '2.6'], taskType: 'FRQ Short: National Income, Inflation & Labor Indicators',
      title: 'Calculate expenditure GDP, real GDP via deflator, CPI inflation, and labor slack',
      prompt: 'Plan a quantitative macroeconomic report reconciling nominal and real output, price indices, and labor force metrics for a two-year economy. Planning exercise only; not an official AP prompt or scored rubric.',
      stimulus: 'Original synthetic scenario: In Year 2, Country Meridian records Consumption = $900B, Gross Private Domestic Investment = $250B, Government Purchases = $300B, Exports = $120B, Imports = $170B, and Social Security transfers = $110B. Its GDP deflator equals 125 (base Year 1 = 100), while its urban CPI rises from 120 to 132. The working-age population is 250M, with 188M employed and 12M actively seeking work.',
      taskParts: [
        'Compute Nominal GDP using the expenditure approach (explaining why Social Security transfers are excluded) and calculate Real GDP in Year 1 dollars.',
        'Calculate the annual CPI inflation rate and identify who gains versus loses on existing 5% fixed-rate mortgage contracts if that inflation was unanticipated.',
        'Calculate the official unemployment rate and labor force participation rate, then explain how both metrics change if 2M unemployed adults become discouraged.',
      ],
      planningFrame: [
        { label: 'Expenditure GDP', guidance: 'Add C + I + G + (X - M) = 900 + 250 + 300 + (120 - 170) = $1,400B; explicitly exclude $110B transfer payments.' },
        { label: 'Deflate & CPI', guidance: 'Compute Real GDP = (1,400 / 125) x 100 = $1,120B; compute CPI inflation = [(132 - 120) / 120] x 100 = 10%.' },
        { label: 'Redistribution', guidance: 'Apply Fisher real rate (5% - 10% = -5%) to show fixed-rate borrowers repay in cheaper dollars while fixed-rate lenders lose real value.' },
        { label: 'Labor Metrics', guidance: 'Compute LF = 200M, UR = 12/200 = 6%, LFPR = 200/250 = 80%; show both drop when 2M exit both numerator and denominator.' },
      ],
      successCriteria: [
        'Calculates Nominal GDP = $1,400B accurately and justifies excluding $110B transfer payments because no current final output is purchased.',
        'Deflates Nominal GDP cleanly to $1,120B and computes exact 10% CPI inflation rather than subtracting 132 - 120 = 12%.',
        'Correctly identifies fixed-rate borrowers as winners and fixed-rate lenders as losers under unanticipated 10% inflation.',
        'Computes UR = 6.0% and LFPR = 80.0% and accurately shows both decline when discouraged workers exit the labor force.',
      ],
      commonPitfalls: [
        'Adding the $110B transfer payments into Government Purchases (G), inflating GDP erroneously to $1,510B.',
        'Reporting CPI inflation as 12% by taking 132 - 120 instead of dividing by the starting CPI of 120.',
        'Claiming discouraged workers cause the official unemployment rate to rise.',
        'Dividing unemployed workers by the total working-age population (250M) instead of the labor force (200M).',
      ],
      sampleOutline: [
        'GDP & Real GDP: Nominal GDP = 900 + 250 + 300 + (120 - 170) = $1,400B (transfers excluded as non-production redistributions). Real GDP = (1,400 / 125) x 100 = $1,120B.',
        'Inflation & mortgages: CPI inflation = (12 / 120) x 100 = 10.0%. With 5% fixed nominal rates, real interest turns negative (-5%), benefiting borrowers and harming lenders.',
        'Labor market: LF = 200M -> UR = 6.0%, LFPR = 80.0%. If 2M become discouraged, UR drops to 10/198 (5.05%) and LFPR drops to 198/250 (79.2%).',
      ],
    },
    {
      unit: 3, topicIds: ['3.2', '3.6', '3.7', '3.8'], taskType: 'FRQ Long: AD-AS Stabilization, Multipliers & Self-Adjustment',
      title: 'Close a recessionary gap with multipliers and contrast long-run wage self-adjustment',
      prompt: 'Plan a comprehensive AD-AS policy brief diagnosing a recessionary gap, computing exact fiscal spending versus tax-cut remedies, and contrasting passive long-run wage adjustment. Planning exercise only; not an official AP prompt or scored rubric.',
      stimulus: 'Original synthetic scenario: Country Solaria operates in short-run macroeconomic equilibrium at Real GDP = $1,820B while full-employment output Yf equals $2,000B. Households consistently spend 75 cents of every additional dollar of disposable income (MPC = 0.75). Policymakers debate discretionary fiscal stimulus versus allowing automatic long-run self-adjustment.',
      taskParts: [
        'Describe the labeled AD-AS diagram showing Solaria initial recessionary gap (Yf = $2,000B, Y1 = $1,820B, PL1) and explain how actual unemployment compares with the natural rate.',
        'Calculate the minimum lump-sum increase in government purchases OR minimum lump-sum tax cut needed to restore Yf, assuming no crowding out or price-level offset.',
        'Assuming policymakers take zero discretionary action instead, explain step by step how nominal wages and SRAS restore long-run equilibrium and state the final price level relative to PL1.',
      ],
      planningFrame: [
        { label: 'AD-AS Setup', guidance: 'Place AD1/SRAS1 intersection at Y1 = $1,820B strictly left of vertical LRAS at Yf = $2,000B; note actual UR > NRU.' },
        { label: 'Multipliers', guidance: 'Compute MPS = 0.25, spending k = 1/0.25 = 4, tax k_T = -0.75/0.25 = -3; apply both to the $180B gap.' },
        { label: 'Fiscal Numbers', guidance: 'Show Delta G = $180B / 4 = +$45B versus Delta T = $180B / (-3) = -$60B; explain why tax cut must be larger.' },
        { label: 'Self-Adjustment', guidance: 'Trace high unemployment -> falling nominal wages -> lower unit production costs -> SRAS shifts right to Yf at a LOWER price level.' },
      ],
      successCriteria: [
        'Places short-run equilibrium accurately left of vertical LRAS with cyclical unemployment pushing actual UR above NRU.',
        'Computes exact +$45B government spending increase OR -$60B lump-sum tax cut using k = 4 and k_T = -3.',
        'Explains that households save 25% of an initial tax cut, making the tax multiplier one unit smaller in magnitude than the spending multiplier.',
        'Traces long-run self-adjustment strictly through falling nominal wages shifting SRAS right back to Yf at a lower price level.',
      ],
      commonPitfalls: [
        'Applying the spending multiplier of 4 to the tax cut and answering -$45B instead of -$60B.',
        'Shifting AD rightward during passive long-run self-adjustment instead of shifting SRAS rightward.',
        'Claiming long-run self-adjustment ends at a higher price level from a recessionary gap.',
        'Confusing the $180B gap with full-employment output $2,000B when dividing by the multiplier.',
      ],
      sampleOutline: [
        'Initial state: AD1 and SRAS1 intersect at Y1 = $1,820B left of vertical LRAS ($2,000B), leaving a $180B recessionary gap and actual unemployment above NRU.',
        'Fiscal math: With MPC = 0.75 (MPS = 0.25), k = 4 and k_T = -3 -> raise G by $45B OR cut lump-sum taxes by $60B to shift AD right by $180B.',
        'No-policy long run: Labor slack pushes nominal wages downward as contracts reset, reducing production costs and shifting SRAS right until Y = $2,000B at a lower price level than PL1.',
      ],
    },
    {
      unit: 4, topicIds: ['4.4', '4.5', '4.6', '4.7'], taskType: 'FRQ Long: Fractional-Reserve Banking & Ample-Reserves Monetary Policy',
      title: 'Analyze bank T-account money expansion and ample-reserves IORB tightening',
      prompt: 'Plan a financial-sector analytical outline combining a commercial bank balance sheet calculation with an ample-reserves central bank policy response to inflation. Planning exercise only; not an official AP prompt or scored rubric.',
      stimulus: 'Original synthetic scenario: First Valley Bank holds $50,000 in demand deposits, $10,000 in actual reserves, and $40,000 in loans under a 20% required reserve ratio. A depositor brings $5,000 of pocket currency into a checking account at First Valley Bank. Separately, the national central bank operates in an ample-reserves system facing a persistent inflationary gap.',
      taskParts: [
        'Calculate First Valley Bank new required reserves, new excess reserves, and the maximum total expansion in the M1 money supply across the entire banking system from the $5,000 cash deposit.',
        'Explain why the central bank uses Interest on Reserve Balances (IORB) rather than small open market bond sales to raise the policy rate under ample reserves, and describe the reserve-market graph shift.',
        'Trace how the higher policy interest rate transmits to nominal/real interest rates, existing bond prices, business investment, and short-run aggregate demand.',
      ],
      planningFrame: [
        { label: 'T-Account Math', guidance: 'Original $50k deposits needed $10k RR ($0 ER). New $5,000 deposit adds $1,000 RR and $4,000 ER; cash deposit changes M1 by $0 initially.' },
        { label: 'Max M1 Expansion', guidance: 'Multiply ONLY excess reserves ($4,000) by 1/0.20 = 5 -> $20,000 max new loans and M1 growth (total deposits grow $25,000).' },
        { label: 'Ample Reserves', guidance: 'Explain that reserve supply meets the flat lower portion of reserve demand, so raising IORB shifts that flat floor upward directly.' },
        { label: 'Transmission', guidance: 'Link higher policy rate -> lower existing bond prices -> higher borrowing costs -> lower I and C -> AD shifts left -> lower PL and Y.' },
      ],
      successCriteria: [
        'Computes $1,000 new RR, $4,000 new ER, and exact $20,000 maximum M1 increase (distinguishing total new deposits $25,000 from net M1 growth $20,000).',
        'Correctly identifies raising IORB (and the discount rate) as the active tightening lever in an ample-reserves reserve-market diagram.',
        'States accurately that higher market interest rates reduce the resale price of previously issued fixed-coupon bonds.',
        'Completes the full monetary transmission chain from higher rates to lower interest-sensitive I/C and leftward AD shift.',
      ],
      commonPitfalls: [
        'Answering $25,000 for maximum M1 expansion by forgetting that $5,000 of currency left circulation when deposited.',
        'Prescribing small open market bond sales to raise the policy rate on the flat ample-reserves segment.',
        'Claiming higher interest rates increase the market resale price of previously issued bonds.',
        'Confusing the reserve market vertical axis (policy/federal funds rate) with the loanable funds axis (real interest rate).',
      ],
      sampleOutline: [
        'Banking math: On the $5,000 cash deposit (rr = 20%), required reserves rise $1,000 and excess reserves rise $4,000; because cash was already in M1, max M1 expansion = $4,000 x 5 = $20,000.',
        'Ample-reserves policy: Because reserves sit on the flat segment of reserve demand, the central bank raises administered IORB, lifting the reserve-demand floor and the equilibrium policy rate.',
        'Macro transmission: Higher market rates lower existing bond prices, discourage borrowing for capital investment and durables, and shift AD left to cool inflation.',
      ],
    },
    {
      unit: 5, topicIds: ['5.2', '5.3', '5.5', '5.6'], taskType: 'FRQ Long: Phillips Curve, Crowding Out & Long-Run Growth',
      title: 'Link deficit fiscal policy to the Phillips curve, crowding out, and capital growth',
      prompt: 'Plan an integrated Unit 5 macro evaluation connecting deficit-financed fiscal expansion to the Phillips curve, loanable funds crowding out, and long-run growth capacity. Planning exercise only; not an official AP prompt or scored rubric.',
      stimulus: 'Original synthetic scenario: Country Borealis begins in long-run equilibrium at 4% unemployment and 2% inflation. To finance a $200B deficit-funded spending surge, the Treasury sells bonds in domestic credit markets. Meanwhile, its central bank expands the money supply by 8% annually while real output grows 3% and velocity stays constant.',
      taskParts: [
        'Show how the deficit-financed AD boost appears immediately on the Phillips curve diagram (labeling SRPC, LRPC at 4%, initial point A, and short-run point B).',
        'Explain using the loanable funds market how Treasury bond sales alter the real interest rate, private capital investment (crowding out), and long-run shifts in LRAS/PPC.',
        'Apply the quantity theory of money (M x V = P x Y) to calculate long-run inflation from 8% money growth and 3% real output growth, and predict how higher expected inflation shifts the SRPC.',
      ],
      planningFrame: [
        { label: 'Phillips Move', guidance: 'AD shifts right -> move UP and LEFT ALONG the unchanged SRPC from A (4%, 2%) to B (<4% unemployment, >2% inflation).' },
        { label: 'Crowding Out', guidance: 'Treasury borrowing shifts DLF right (or SLF left) -> real interest rate rises -> private business investment falls -> smaller rightward LRAS/PPC shift.' },
        { label: 'Quantity Theory', guidance: 'Use %dM + %dV = %dP + %dY -> 8% + 0% = %dP + 3% -> long-run inflation = 5%.' },
        { label: 'Expectations Shift', guidance: 'Higher expected inflation (5% > 2%) shifts the entire SRPC UPWARD/RIGHTWARD while vertical LRPC remains anchored at 4% NRU.' },
      ],
      successCriteria: [
        'Distinguishes clearly between moving up-left ALONG SRPC from the AD boost versus shifting SRPC upward/rightward when inflation expectations adjust.',
        'Traces Treasury deficit financing through DLF right -> higher real interest rate -> crowded-out private investment -> slower capital/LRAS growth.',
        'Computes exact 5% long-run inflation from M x V = P x Y with constant velocity.',
        'Keeps vertical LRPC fixed at 4% NRU throughout demand and money-growth shocks.',
      ],
      commonPitfalls: [
        'Shifting the SRPC immediately in response to the fiscal AD expansion instead of moving along SRPC.',
        'Claiming deficit borrowing shifts DLF left or lowers real interest rates.',
        'Adding 8% + 3% = 11% for inflation instead of subtracting real output growth (%dP = %dM - %dY).',
        'Shifting the vertical LRPC rightward due to higher money growth.',
      ],
      sampleOutline: [
        'Short-run Phillips curve: Fiscal AD expansion lowers unemployment below 4% and raises inflation above 2%, moving up-left ALONG SRPC from A to B.',
        'Crowding out & growth: Deficit bond sales shift DLF right, raising real interest rates and crowding out private physical capital investment, slowing future rightward LRAS and PPC growth.',
        'Quantity theory & expectations: With constant V, %dP = 8% - 3% = 5%; rising inflation expectations shift SRPC upward/rightward back to LRPC at 4% unemployment and 5% inflation.',
      ],
    },
    {
      unit: 6, topicIds: ['6.1', '6.3', '6.5', '6.6'], taskType: 'FRQ Short: Open-Economy Capital Flows, FX Market & Balance of Payments',
      title: 'Trace real interest rate differentials through FX appreciation, net exports, and BOP',
      prompt: 'Plan an open-economy analytical response linking tighter domestic monetary policy to international capital flows, the foreign exchange market, net exports, and Balance of Payments accounts. Planning exercise only; not an official AP prompt or scored rubric.',
      stimulus: 'Original synthetic scenario: The central bank of Country Aurelia raises its policy interest rate significantly to fight inflation, lifting Aurelia real interest rate from 2.0% to 4.5% while trading partner Zephyria keeps its real interest rate at 2.0%. Before the hike, Aurelia currency (the auron) traded at 1.00 zephyr per auron, and both countries maintain floating exchange rates.',
      taskParts: [
        'Explain how the higher real interest rate in Aurelia alters financial capital flows between Aurelia and Zephyria and affects Aurelia Capital and Financial Account (CFA).',
        'Describe the labeled Foreign Exchange market graph for the auron (vertical axis: zephyrs per auron), identifying which curve shifts and whether the auron appreciates or depreciates.',
        'Explain the resulting change in Aurelia exports, imports, Current Account balance, and short-run Aggregate Demand.',
      ],
      planningFrame: [
        { label: 'Capital Flows', guidance: 'Higher real return in Aurelia attracts Zephyrian financial investors buying Aurelian bonds -> financial capital inflow -> Aurelia CFA moves toward surplus.' },
        { label: 'FX Graph', guidance: 'In the Market for Aurons (zephyrs/auron on y-axis), demand for aurons shifts right (and supply shifts left) -> auron appreciates (> 1.00 zephyr/auron).' },
        { label: 'Trade & CA', guidance: 'Appreciated auron makes Aurelian exports costlier in Zephyria (X falls) and Zephyrian imports cheaper in Aurelia (M rises) -> NX and CA move toward deficit.' },
        { label: 'BOP & AD', guidance: 'Confirm CA deficit offsets CFA surplus (CA + CFA = 0) and falling NX shifts Aurelia AD leftward, reinforcing the central bank anti-inflation tightening.' },
      ],
      successCriteria: [
        'Connects higher real interest rates in Aurelia to financial inflows and a Capital and Financial Account surplus.',
        'Labels the FX axes accurately (Quantity of Aurons on x-axis, Zephyrs per Auron on y-axis) and identifies auron appreciation.',
        'Accurately traces currency appreciation to lower exports, higher imports, falling net exports, and a Current Account deficit.',
        'Links declining net exports to a leftward shift in Aurelia AD and verifies CA + CFA = 0.',
      ],
      commonPitfalls: [
        'Putting aurons per zephyr on the vertical axis of the Market for Aurons graph.',
        'Claiming an appreciated auron boosts Aurelian exports because the currency is stronger.',
        'Recording foreign purchases of Aurelian Treasury bonds inside the Current Account instead of CFA.',
        'Predicting that higher domestic real interest rates cause capital outflows and currency depreciation.',
      ],
      sampleOutline: [
        'Capital flows & CFA: Aurelia higher 4.5% real interest rate attracts foreign bond buyers, creating a net financial capital inflow and pushing Aurelia CFA toward surplus.',
        'FX market: In the Market for Aurons (zephyrs per auron), foreign investors increase demand for aurons (D shifts right), causing the auron to appreciate above 1.00 zephyr/auron.',
        'Net exports & AD: A stronger auron makes Aurelian exports pricier abroad and imports cheaper at home, reducing NX, pushing CA toward deficit (offsetting CFA), and shifting AD left.',
      ],
    },
  ];

  return specs.map((spec) => {
    const chapterId = `ap-macro-ch-${String(spec.unit).padStart(2, '0')}`;
    return {
      id: `ap-macro-workshop-${String(spec.unit).padStart(2, '0')}`,
      taskType: spec.taskType,
      title: spec.title,
      prompt: spec.prompt,
      stimulus: spec.stimulus,
      taskParts: spec.taskParts.slice(),
      planningFrame: spec.planningFrame.map((step) => ({ label: step.label, guidance: step.guidance })),
      successCriteria: spec.successCriteria.slice(),
      commonPitfalls: spec.commonPitfalls.slice(),
      sampleOutline: spec.sampleOutline.slice(),
      unitIds: [spec.unit],
      chapterId,
      topicIds: spec.topicIds.slice(),
      references: unitReferences(spec.unit),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      syntheticStimulus: true,
      expertReviewStatus: 'pending',
      releaseEligible: false,
      rights: {
        secureCollegeBoardContentUsed: false,
        copiedOrRephrasedOfficialPrompt: false,
        copiedOfficialRubric: false,
        originalStimulus: true,
        status: 'pending-independent-rights-review',
      },
      accessibility: {
        textFirst: true,
        linearReadingOrder: true,
        promptPartsIndependentlyNavigable: true,
        visualDependence: false,
        handsFreeContentCompatible: true,
      },
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: WORKSHOP_REVIEW_NOTE,
    };
  });
}

function buildFlashcards(chapters) {
  return chapters.flatMap((chapter, chIndex) =>
    chapter.sections.map((section, secIndex) => ({
      id: secIndex === 0
        ? `ap-macro-card-${String(chIndex + 1).padStart(2, '0')}`
        : `ap-macro-card-${String(chIndex + 1).padStart(2, '0')}-s${secIndex + 1}`,
      chapterId: chapter.id,
      sectionId: section.id,
      domainId: chapter.domainId,
      domain: chapter.domain,
      front: secIndex === 0
        ? chapter.objectives[0]
        : `What core macroeconomic mechanism, formula, or graphical rule governs ${section.heading}?`,
      back: `${(section.content || '').split('. ').slice(0, 2).join('. ').replace(/\.+$/, '')}.`,
      reviewStatus: 'source-reviewed-editorial-pass',
      references: chapter.references.slice(),
      reviewNote: 'Original AP Macroeconomics foundation study card; independent subject-expert review remains pending.',
    }))
  );
}

function buildMemoryAids(chapters) {
  const cues = [
    'Output table = Other Over; Input table = Input Over; Double demand/supply shifts always leave either P or Q indeterminate.',
    'GDP = C + I + G + (X - M) excludes transfers, stocks, used, and intermediate goods; Discouraged workers drop BOTH UR and LFPR.',
    'Spending k = 1/MPS, Tax k_T = -MPC/MPS (one smaller); No-policy long-run self-adjustment ALWAYS moves SRAS via nominal wages.',
    'Cash deposit max M1 = Excess Reserves x (1/rr); Limited reserves = OMO, Ample reserves = IORB; Money Market = nominal i, Loanable Funds = real r.',
    'Phillips mirror: AD moves ALONG SRPC, SRAS shifts SRPC opposite; MV = PY gives long-run inflation; Deficits raise real r and crowd out private I.',
    'CA + CFA = 0; FX y-axis = Other/Priced; Real r UP -> Capital Inflow -> Currency APPRECIATES -> Net Exports DOWN -> AD Left.',
  ];
  return chapters.map((chapter, index) => ({
    id: `ap-macro-memory-${String(index + 1).padStart(2, '0')}`,
    chapterId: chapter.id,
    type: 'reasoning cue',
    title: `${MACRO_UNITS[index].shortLabel}: high-yield reasoning anchor`,
    content: cues[index],
    tags: chapter.sections[0].keyTerms.slice(0, 4),
    domain: chapter.domain,
    references: chapter.references.slice(),
    reviewStatus: 'source-reviewed-editorial-pass',
    reviewNote: 'Original AP Macroeconomics retrieval cue; independent subject-expert and accessibility validation remain pending.',
  }));
}

function buildRoutingAndStudyPlans(chapters, items, flashcards, memoryAids, quickReference, diagrams, playbooks) {
  const topicDiagnosticRoutes = [];
  chapters.forEach((chapter, chIdx) => {
    const unit = MACRO_UNITS[chIdx];
    const memoryAidId = memoryAids[chIdx].id;
    chapter.sections.forEach((section, secIdx) => {
      const group = unit.sectionGroups[secIdx];
      const secItems = items.filter((item) => item.learningSectionId === section.id);
      const secItemIds = secItems.map((item) => item.id);
      const third = Math.max(1, Math.floor(secItemIds.length / 3));
      const fIds = secItemIds.slice(0, third);
      const dIds = secItemIds.slice(third, third * 2);
      const tIds = secItemIds.slice(third * 2);
      const card = flashcards.find((c) => c.sectionId === section.id);
      const check = chapter.knowledgeChecks[secIdx];
      const pb = playbooks[chIdx % playbooks.length];
      const routeId = `ap-macro-diagnostic-u${unit.number}-s${secIdx + 1}`;
      topicDiagnosticRoutes.push({
        id: routeId,
        unitId: unit.id,
        unitNumber: unit.number,
        chapterId: chapter.id,
        sectionIds: [section.id],
        flashcardIds: card ? [card.id] : [],
        memoryAidIds: [memoryAidId],
        knowledgeCheckIds: check ? [check.id] : [],
        topicRouteId: group.topics[0],
        topicLabel: section.heading,
        frameworkTopicIds: group.topics.slice(),
        learningObjectiveId: `ap-macro-lo-${group.topics[0].replace('.', '-')}`,
        itemIds: secItemIds,
        diagnosticSets: [
          {
            id: `${routeId}-foundation`,
            stage: 'foundation',
            label: 'Foundation concept check',
            purpose: 'Verify core definitions, model axes, and baseline macroeconomic mechanisms.',
            sectionId: section.id,
            itemIds: fIds,
            secureAction: 'Continue to the depth set.',
            needsRepairAction: `Open ${pb.id} at the recognize/repair stage, review ${section.heading}, and retry this set.`,
            evidenceUse: 'Learner reflection and deterministic formative routing only.',
            unscored: true,
            automatedScoring: false,
            officialScore: false,
            readinessInference: false,
            releaseEligible: false,
          },
          {
            id: `${routeId}-depth`,
            stage: 'depth',
            label: 'Depth and quantitative analysis check',
            purpose: 'Verify multiplier, banking, GDP/CPI, or open-economy calculations and curve shifts.',
            sectionId: section.id,
            itemIds: dIds.length ? dIds : fIds,
            secureAction: 'Continue to the transfer set.',
            needsRepairAction: `Open ${pb.id} at the practice stage, rework the section data table, and retry this set.`,
            evidenceUse: 'Learner reflection and deterministic formative routing only.',
            unscored: true,
            automatedScoring: false,
            officialScore: false,
            readinessInference: false,
            releaseEligible: false,
          },
          {
            id: `${routeId}-transfer`,
            stage: 'transfer',
            label: 'Transfer and policy-interaction check',
            purpose: 'Apply models to unfamiliar multi-market policy shocks and long-run trade-offs.',
            sectionId: section.id,
            itemIds: tIds.length ? tIds : secItemIds.slice(-1),
            secureAction: 'Record a reflection and advance to the next section route.',
            needsRepairAction: `Open ${pb.id} at the retry stage and re-check the transfer move for ${section.heading}.`,
            evidenceUse: 'Learner reflection and deterministic formative routing only.',
            unscored: true,
            automatedScoring: false,
            officialScore: false,
            readinessInference: false,
            releaseEligible: false,
          },
        ],
        requiredSetOrder: [`${routeId}-foundation`, `${routeId}-depth`, `${routeId}-transfer`],
        misconceptionBoundary: section.commonMisconceptions[0],
        studyMove: section.transferMove,
        remediationPlaybookId: pb.id,
        routingRules: [
          { signal: 'foundation-needs-repair', action: 'Complete recognize and repair steps, then retry the foundation set.' },
          { signal: 'depth-needs-repair', action: 'Rework the section data table and equations, then retry the depth set.' },
          { signal: 'transfer-needs-repair', action: 'Complete transfer reflection and policy-chain check, then retry.' },
          { signal: 'set-secure', action: 'Advance to the next required set; after transfer, choose the next route.' },
        ],
        routingMode: 'learner-controlled-deterministic-formative',
        unscored: true,
        automatedScoring: false,
        officialScore: false,
        readinessInference: false,
        psychometricInference: false,
        reviewStatus: 'source-reviewed-editorial-pass',
        releaseEligible: false,
      });
    });
  });

  const studySessionPlans = chapters.map((chapter, idx) => {
    const unit = MACRO_UNITS[idx];
    const unitItems = items.filter((item) => item.domainId === unit.id).slice(0, 12).map((item) => item.id);
    const refCard = quickReference[idx];
    const diagram = diagrams[idx];
    const pb = playbooks[idx % playbooks.length];
    return {
      id: `ap-macroeconomics-foundation-pilot-session-ch-${String(unit.number).padStart(2, '0')}`,
      title: `${unit.label} guided study session`,
      sessionType: 'unit-launch',
      purpose: `Move through "${unit.label}" (${unit.shortLabel}) from high-yield quick-reference review and concept flow to worked data analysis, targeted practice, and misconception repair in 40 minutes.`,
      durationMinutes: 40,
      chapterId: chapter.id,
      itemIds: unitItems,
      steps: [
        { order: 1, id: 'orient', label: 'Orient', durationMinutes: 5, action: `Read chapter takeaways for "${unit.label}" and review the "${refCard.title}" quick-reference checklist.` },
        { order: 2, id: 'study-visual', label: 'Core study and diagram', durationMinutes: 10, action: `Study the three chapter sections and trace "${diagram.title}" step by step with its text equivalent.` },
        { order: 3, id: 'applied-retrieval', label: 'Applied retrieval', durationMinutes: 10, action: `Complete the worked data tables and three inline knowledge checks across "${unit.shortLabel}" without peeking.` },
        { order: 4, id: 'targeted-drill', label: 'Targeted question drill', durationMinutes: 10, action: `Complete ${unitItems.length} linked practice items for "${unit.label}" and verify every axis label and calculation.` },
        { order: 5, id: 'repair-reflect', label: 'Trap repair and reflection', durationMinutes: 5, action: `For any missed item, run "${pb.title}" and log one concrete check before your next set.` },
      ],
      status: 'internal-study-session',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  // Add 2 cumulative mixed-unit sessions (8 total)
  const units1to3Sample = MACRO_UNITS.slice(0, 3).flatMap((u) => items.filter((i) => i.domainId === u.id).slice(0, 5).map((i) => i.id));
  const units4to6Sample = MACRO_UNITS.slice(3, 6).flatMap((u) => items.filter((i) => i.domainId === u.id).slice(0, 5).map((i) => i.id));
  studySessionPlans.push(
    {
      id: 'ap-macroeconomics-foundation-pilot-session-mixed-01',
      title: 'Units 1-3 Foundations, Indicators, AD-AS & Fiscal Policy Synthesis',
      sessionType: 'cumulative-mixed',
      purpose: 'Interleave comparative advantage, GDP/CPI/unemployment math, spending/tax multipliers, and AD-AS self-adjustment across a 45-minute block.',
      durationMinutes: 45,
      chapterId: chapters[2].id,
      itemIds: units1to3Sample,
      steps: [
        { order: 1, id: 'orient', label: 'Quick-reference sweep', durationMinutes: 5, action: 'Scan Units 1-3 formula cards: comparative advantage, GDP deflator, CPI, UR/LFPR, and spending vs. tax multipliers.' },
        { order: 2, id: 'mixed-drill', label: 'Interleaved practice', durationMinutes: 25, action: 'Complete the 15 interleaved items spanning Units 1-3 without unit labels.' },
        { order: 3, id: 'repair', label: 'Cross-unit review', durationMinutes: 15, action: 'Audit missed multiplier and GDP/labor calculations and review linked lesson sections.' },
      ],
      status: 'internal-study-session',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
    {
      id: 'ap-macroeconomics-foundation-pilot-session-mixed-02',
      title: 'Units 4-6 Monetary Policy, Phillips Curve, Growth & Open Economy Capstone',
      sessionType: 'cumulative-mixed',
      purpose: 'Interleave banking T-accounts, ample-reserves IORB policy, Phillips curve shifts, crowding out, BOP, and FX capital flows in a 45-minute capstone.',
      durationMinutes: 45,
      chapterId: chapters[5].id,
      itemIds: units4to6Sample,
      steps: [
        { order: 1, id: 'orient', label: 'Quick-reference sweep', durationMinutes: 5, action: 'Review Units 4-6 anchors: money multiplier, IORB vs. OMO, SRPC mirror rule, MV = PY, crowding out, and FX real-rate chains.' },
        { order: 2, id: 'mixed-drill', label: 'Interleaved practice', durationMinutes: 25, action: 'Complete the 15 interleaved items spanning Units 4-6, emphasizing multi-market transmission.' },
        { order: 3, id: 'repair', label: 'Capstone FRQ outline', durationMinutes: 15, action: 'Outline one unscored Unit 5 or Unit 6 FRQ workshop and verify every graph axis label.' },
      ],
      status: 'internal-study-session',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    }
  );

  const spacedReviewPlans = chapters.map((chapter, idx) => {
    const unit = MACRO_UNITS[idx];
    return {
      id: `ap-macroeconomics-foundation-pilot-spaced-ch-${String(unit.number).padStart(2, '0')}`,
      topicId: chapter.id,
      topicLabel: `${unit.number}. ${unit.label}`,
      unitId: unit.id,
      chapterId: chapter.id,
      cadenceStages: [
        { order: 1, id: 'same-day-retry', label: 'Same-day retry', intervalHours: 0, action: 'Retry missed checks and sketch the unit macroeconomic diagram from memory', completionEvidence: `Record one corrected rationale for "${unit.label}".` },
        { order: 2, id: 'next-day-recall', label: 'Next-day recall', intervalHours: 24, action: 'Recall chapter takeaways, glossary terms, and flashcards without notes', completionEvidence: 'Retrieve key equations, graph axes, and policy levers from memory.' },
        { order: 3, id: 'three-day-transfer', label: 'Three-day transfer', intervalHours: 72, action: 'Rework a quantitative calculation or FRQ outline under reversed shock direction', completionEvidence: 'State the short-run and long-run mechanism that holds in a new scenario.' },
        { order: 4, id: 'seven-day-mixed', label: 'Seven-day mixed check', intervalHours: 168, action: 'Run a mixed-unit practice set and verify misconception traps stay closed', completionEvidence: 'Confirm independent accuracy across interleaved AP Macroeconomics models.' },
      ],
      intervalHours: [0, 24, 72, 168],
      status: 'internal-spaced-review-plan',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  const unitReviewRoutes = chapters.map((chapter, idx) => {
    const unit = MACRO_UNITS[idx];
    const unitItemIds = items.filter((i) => i.domainId === unit.id).map((i) => i.id);
    return {
      id: `ap-macroeconomics-foundation-pilot-unit-review-${String(unit.number).padStart(2, '0')}`,
      unitId: unit.id,
      unitNumber: unit.number,
      unitLabel: unit.label,
      chapterId: chapter.id,
      topicDiagnosticRouteIds: chapter.sections.map((s) => s.id),
      itemIds: unitItemIds,
      mixedPracticeItemIds: unitItemIds.slice(0, 12),
      purpose: `Consolidate "${unit.label}" (${unit.shortLabel}) across 3 lessons and ${unitItemIds.length} linked practice items.`,
      status: 'internal-unit-review-route',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  const foundationalIds = items.filter((i) => i.difficulty === 'foundational').slice(0, 40).map((i) => i.id);
  const moderateIds = items.filter((i) => i.difficulty === 'moderate').slice(0, 40).map((i) => i.id);
  const challengingIds = items.filter((i) => i.difficulty === 'challenging' || i.practiceId === 'SK3' || i.practiceId === 'SK4').slice(0, 40).map((i) => i.id);

  const reviewLadders = [
    {
      id: 'ap-macroeconomics-foundation-pilot-ladder-01-foundation',
      order: 1,
      label: 'Foundation indicators, definitions, and core models',
      studyMode: 'foundation',
      purpose: 'Build reliable recall across PPC, comparative advantage, GDP/CPI/unemployment definitions, money functions, and BOP accounts.',
      focus: ['Basic Concepts', 'Economic Indicators', 'Financial Sector'],
      itemIds: foundationalIds,
      status: 'internal-review-ladder',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
    {
      id: 'ap-macroeconomics-foundation-pilot-ladder-02-depth',
      order: 2,
      label: 'Applied graph shifts and policy mechanisms',
      studyMode: 'depth',
      purpose: 'Strengthen graphical analysis across AD-AS, money market, ample-reserves reserve market, loanable funds, Phillips curve, and FX markets.',
      focus: ['AD-AS & Fiscal Policy', 'Financial Sector', 'Stabilization & Growth'],
      itemIds: moderateIds,
      status: 'internal-review-ladder',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
    {
      id: 'ap-macroeconomics-foundation-pilot-ladder-03-transfer',
      order: 3,
      label: 'Quantitative calculations and multi-market policy transfer',
      studyMode: 'transfer',
      purpose: 'Master quantitative AP Macroeconomics routines (multipliers, T-accounts, Fisher, MV=PY, BOP/FX) and multi-market open-economy chains.',
      focus: ['Manipulation', 'Graphing and Visuals', 'Open Economy'],
      itemIds: challengingIds,
      status: 'internal-review-ladder',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
  ];

  const practiceForms = ['A', 'B', 'C'].map((letter, formIdx) => {
    const formItems = [];
    for (let i = formIdx; i < items.length && formItems.length < 60; i += 3) {
      formItems.push(items[i].id);
    }
    return {
      id: `ap-macroeconomics-foundation-pilot-form-internal-${letter.toLowerCase()}`,
      title: `Internal practice form ${letter} (AP Macroeconomics Foundation Pilot)`,
      formType: 'internal-selected-response-form',
      itemIds: formItems,
      topicIds: chapters.map((c) => c.id),
      unitIds: MACRO_UNITS.map((u) => u.id),
      status: 'internal-practice-form',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  return {
    topicDiagnosticRoutes,
    studySessionPlans,
    spacedReviewPlans,
    unitReviewRoutes,
    reviewLadders,
    practiceForms,
  };
}

module.exports = {
  buildQuickReferenceCards,
  buildGlossary,
  buildMisconceptions,
  buildMacroWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
};
