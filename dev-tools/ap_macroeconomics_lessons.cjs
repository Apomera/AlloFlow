#!/usr/bin/env node
'use strict';

// Native AP Macroeconomics chapters (6 units x 3 navigable sections = 18 sections),
// 18 zero-leakage inline knowledge checks (balanced A/B/C/D, rationale >= 90 chars,
// key < 1.25x longest distractor), and 6 accessible 4-node concept-flow diagrams
// covering PPC, AD/AS, Money Market, Loanable Funds, Phillips Curve, and Foreign Exchange.

const MACRO_CHAPTER_SPECS = [
  {
    unit: 1,
    summary: 'Scarcity forces every society to weigh opportunity costs along the production possibilities curve, specialize according to comparative advantage, and coordinate prices and quantities through supply and demand.',
    objective: 'Analyze opportunity costs on a PPC, calculate comparative advantage and mutually beneficial terms of trade, and predict equilibrium price and quantity changes.',
    sections: [
      {
        heading: 'Scarcity, Opportunity Cost, and the Production Possibilities Curve',
        content: 'Economic scarcity arises because human wants exceed limited land, labor, capital, and entrepreneurship. Every choice carries an opportunity cost equal to the highest-valued foregone alternative. A production possibilities curve (PPC) illustrates attainable combinations of two goods given fixed resources and technology: points on the curve are productively efficient, interior points reflect unemployed resources, and exterior points are unattainable today. A bowed-out concave PPC reflects increasing opportunity costs as specialized inputs shift between industries, whereas a straight-line PPC reflects constant opportunity costs.',
        keyTerms: ['scarcity', 'opportunity cost', 'production possibilities curve', 'increasing opportunity cost', 'productive efficiency'],
        examples: [
          'Shifting farmland from wheat to computer chips raises marginal opportunity cost because soil is poorly suited to microchip fabrication.',
          'An economy operating inside its PPC during a recession can raise output of both capital and consumer goods without sacrificing either.',
          'Investing more heavily in factories and worker training shifts future PPC outward faster than devoting output solely to current consumption.',
        ],
        nonExamples: [
          'Moving from an interior point to the PPC frontier is recovery toward full employment, not an outward shift of long-run capacity.',
          'Accounting outlay alone omits the implicit value of foregone wages or time included in true opportunity cost.',
          'Productive efficiency on the PPC does not guarantee allocative efficiency unless the chosen mix matches societal preferences.',
        ],
        misconception: 'Students often confuse moving from a point inside the PPC to a point on the PPC (reducing unemployment) with an outward shift of the entire PPC (expanding resources or technology).',
        dataRows: [
          ['Moving along a concave PPC raises steel output by 10 tons while wheat falls by 5, then 12, then 25 tons.', 'Resources are imperfectly adaptable, creating increasing opportunity cost.', 'That the nation is operating inside its frontier with idle labor.'],
          ['Unemployment drops from 9% to 4.5% with unchanged factories and technology.', 'The economy moves from an interior point toward the existing PPC boundary.', 'That the long-run production frontier shifted outward.'],
          ['A nation builds new automated ports and upgrades engineering education.', 'Long-run productive capacity rises, shifting the entire PPC outward.', 'That scarcity has been eliminated permanently.'],
        ],
        retrieval: [
          'Distinguish constant opportunity cost from increasing opportunity cost on a PPC graph.',
          'Explain the graphical difference between cyclical unemployment and long-run economic growth on a PPC.',
          'State how heavier capital-goods production today alters the PPC in future decades.',
          'Contrast productive efficiency with allocative efficiency.',
        ],
        transfer: 'Before drawing a PPC change, ask whether the shock changes utilization of existing inputs (point movement) or changes the stock of resources and technology (curve shift).',
        check: {
          prompt: 'Why does a bowed-out production frontier curve outward away from the origin rather than form a straight line?',
          choices: [
            'Idle workers remain unemployed across every industry at all times',
            'Specialized resources are not equally adaptable across both goods',
            'Technological innovation reduces total labor hours each quarter',
            'Consumers prefer purchasing identical bundles at every income level',
          ],
          answerIndex: 1,
          rationale: 'Because inputs like land, machinery, and worker skills vary in suitability across industries, reallocating resources yields rising marginal opportunity costs and a concave bowed-out PPC.',
        },
      },
      {
        heading: 'Comparative Advantage, Specialization, and Terms of Trade',
        content: 'Absolute advantage identifies the producer able to make more output with identical inputs (or use fewer inputs for identical output), whereas comparative advantage identifies the producer with the lower opportunity cost. Even when one nation holds absolute advantage in every good, both partners gain by specializing in their comparative-advantage product and trading at terms of trade strictly between their two domestic opportunity costs. Always distinguish output problems (other goes over) from input problems (other goes under) before computing opportunity cost.',
        keyTerms: ['absolute advantage', 'comparative advantage', 'terms of trade', 'specialization', 'output vs. input problem'],
        examples: [
          'If Alpha makes 60 cloth or 30 wheat (1 wheat = 2 cloth) and Beta makes 40 cloth or 40 wheat (1 wheat = 1 cloth), Beta specializes in wheat and Alpha in cloth.',
          'Trading 1 wheat for 1.5 cloth lets both Alpha and Beta consume outside their own domestic PPC frontiers.',
          'In an input problem where Country X needs 8 hours per car and 4 hours per bike, 1 car costs 8/4 = 2 bikes.',
        ],
        nonExamples: [
          'Having absolute advantage in both products does not eliminate mutually beneficial gains from trade.',
          'A price of 1 wheat = 2.5 cloth cannot benefit both Alpha (cost 2) and Beta (cost 1) because Alpha can produce wheat more cheaply at home.',
          'Using the output formula on an hours-per-unit input table reverses the opportunity cost fraction.',
        ],
        misconception: 'Many learners invert input-table opportunity costs by applying the output rule (other over) instead of dividing the good hours by the alternative good hours (input goes over).',
        dataRows: [
          ['Nation A produces 30 wheat or 60 cloth; Nation B produces 40 wheat or 40 cloth.', 'Nation B has lower opportunity cost in wheat (1 cloth vs. 2 cloth) and specializes in wheat.', 'That Nation A cannot gain from trading with Nation B.'],
          ['Exchange rate is set at 1 wheat for 1.5 cloth between Nation A (cost 2) and Nation B (cost 1).', 'Both nations consume beyond their individual PPCs because 1 < 1.5 < 2.', 'That Nation B loses because it receives less than 2 cloth per wheat.'],
          ['Worker 1 needs 4 hours per table and 2 hours per chair (input table).', 'One table costs 4/2 = 2 chairs in foregone output.', 'That one table costs 2/4 = 0.5 chairs.'],
        ],
        retrieval: [
          'State the formula difference between output-problem and input-problem opportunity cost calculations.',
          'Explain why one country can hold absolute advantage in both goods yet comparative advantage in only one.',
          'Determine the acceptable range for mutually beneficial terms of trade from two opportunity costs.',
          'Describe how specialization plus trade lets an economy consume outside its domestic PPC.',
        ],
        transfer: 'Verify whether table numbers represent units produced (output) or hours/acres required (input) before calculating a single opportunity cost ratio.',
        check: {
          prompt: 'Alpha produces 30 bushels of grain or 60 bolts of linen per day, while Beta produces 40 bushels of grain or 40 bolts of linen. Which trade ratio lets both nations consume beyond their domestic frontiers?',
          choices: [
            'One bushel exchanged for half a bolt of linen',
            'One bushel exchanged for two and a half bolts',
            'One bushel exchanged for one and a half bolts',
            'One bushel exchanged for three full bolts of linen',
          ],
          answerIndex: 2,
          rationale: 'Alpha domestic cost is 2 linen per grain and Beta domestic cost is 1 linen per grain, so any ratio strictly between 1 and 2—such as 1.5 linen per grain—benefits both traders.',
        },
      },
      {
        heading: 'Demand, Supply, Market Equilibrium, and Simultaneous Shifts',
        content: 'The law of demand links lower prices to higher quantity demanded along a downward-sloping demand curve, while the law of supply links higher prices to higher quantity supplied along an upward-sloping supply curve. Changes in a good own price cause movements along existing curves; non-price determinants—income, tastes, related-good prices, expectations, buyer count for demand; input costs, technology, taxes/subsidies, expectations, seller count for supply—shift curves left or right. When both curves shift simultaneously, either equilibrium price or quantity changes unambiguously while the other becomes indeterminate without shift magnitudes.',
        keyTerms: ['law of demand', 'normal vs. inferior good', 'market equilibrium', 'shortage and surplus', 'indeterminate simultaneous shift'],
        examples: [
          'A price floor set above equilibrium keeps quantity supplied above quantity demanded, creating a persistent surplus.',
          'A fall in semiconductor costs shifts laptop supply right, lowering equilibrium price and raising equilibrium quantity.',
          'When consumer income rises for a normal good while factory wages also rise, equilibrium price unambiguously rises while equilibrium quantity is indeterminate.',
        ],
        nonExamples: [
          'A drop in coffee price increases quantity demanded along the curve rather than shifting the demand curve right.',
          'A price ceiling placed above market equilibrium is non-binding and causes no shortage.',
          'Simultaneous rightward shifts of demand and supply raise quantity unambiguously, not price.',
        ],
        misconception: 'Students frequently say a lower price increases demand when it actually increases quantity demanded along an unchanged demand curve, or forget that simultaneous double shifts leave one variable indeterminate.',
        dataRows: [
          ['Market price is held at $12 when equilibrium price is $18.', 'Quantity demanded exceeds quantity supplied, creating a binding shortage.', 'That supply and demand curves shifted to eliminate equilibrium.'],
          ['Demand shifts right while supply shifts left in the lithium market.', 'Equilibrium price rises unambiguously; equilibrium quantity is indeterminate.', 'That equilibrium quantity must rise because demand increased.'],
          ['Demand for instant noodles falls when household incomes rise.', 'Instant noodles behave as an inferior good in this market.', 'That instant noodles violate the law of demand.'],
        ],
        retrieval: [
          'List five non-price determinants of demand and five non-price determinants of supply.',
          'Distinguish a change in quantity demanded from a change in demand.',
          'Predict price and quantity outcomes when demand shifts right and supply shifts right simultaneously.',
          'Explain when a price ceiling or price floor is binding versus non-binding.',
        ],
        transfer: 'On every double-shift question, record the directional effect of each single shift on P and Q separately; the variable pushed the same way is certain, and the variable pushed opposite ways is indeterminate.',
        check: {
          prompt: 'In the residential solar panel market, household preferences shift strongly toward rooftop panels at the same time silicon wafer input costs fall sharply. What happens to equilibrium price and quantity?',
          choices: [
            'Equilibrium price rises definitely while quantity stays uncertain',
            'Equilibrium quantity rises definitely while price becomes indeterminate',
            'Equilibrium price and quantity both decrease across every region',
            'Equilibrium quantity declines definitely while price stays unchanged',
          ],
          answerIndex: 1,
          rationale: 'Higher preferences shift demand right (raising P and Q) while cheaper inputs shift supply right (lowering P and raising Q), so quantity unambiguously increases and price is indeterminate.',
        },
      },
    ],
  },
  {
    unit: 2,
    summary: 'National income accounts measure total output through GDP, track labor utilization via unemployment rates, monitor purchasing power through CPI and the GDP deflator, and map recurring expansions and recessions.',
    objective: 'Compute nominal GDP, real GDP, GDP deflator, CPI inflation, unemployment rate, and LFPR while interpreting business-cycle phases and indicator limitations.',
    sections: [
      {
        heading: 'Circular Flow, Expenditure GDP Accounting, and GDP Limitations',
        content: 'In the circular flow model, households supply factors of production in resource markets and purchase final output in product markets, while firms pay factor incomes and collect sales revenue—making aggregate expenditure equal aggregate income. Gross Domestic Product (GDP) measures the market value of all final goods and services produced within a nation borders in a given year: GDP = C + I + G + (X - M). GDP excludes intermediate goods (to avoid double counting), purely financial stock/bond transfers, used goods, nonmarket household work, and underground activity, and it does not directly measure leisure, income distribution, or environmental degradation.',
        keyTerms: ['circular flow model', 'expenditure approach', 'gross private domestic investment', 'intermediate goods', 'nonmarket production'],
        examples: [
          'C = $900B, I = $250B, G = $300B, X = $120B, M = $170B gives GDP = 900 + 250 + 300 - 50 = $1,400B.',
          'Unsold newly manufactured cars added to dealer inventory count in current-year Investment (I).',
          'Buying 100 shares of corporate stock on an exchange is a financial asset transfer and adds zero to GDP.',
        ],
        nonExamples: [
          'Social Security checks are government transfer payments, not government purchases (G) of newly produced output.',
          'Flour sold to a commercial bakery is an intermediate good excluded from GDP; only the final retail loaf counts.',
          'A homeowner buying a 15-year-old house adds zero to current GDP (only the broker commission for current service counts).',
        ],
        misconception: 'Learners routinely treat stock purchases as Investment (I) or government transfer payments as Government Spending (G); in national income accounting, I means physical capital, new construction, and inventory changes, and G covers only purchases of goods and services.',
        dataRows: [
          ['Government pays $80B in unemployment benefits and spends $120B building highways.', 'Only the $120B highway outlay enters G directly; transfers affect C only when spent.', 'That G increases by $200B immediately.'],
          ['Automaker produces 5,000 sedans in December that remain unsold on lots on December 31.', 'The market value of the unsold sedans counts as positive inventory investment in current GDP.', 'That unsold cars are ignored until consumers buy them next year.'],
          ['Parents leave paid jobs to provide unpaid childcare at home.', 'Measured GDP falls even though valuable nonmarket caregiving services still occur.', 'That total household welfare dropped by the exact amount of lost GDP.'],
        ],
        retrieval: [
          'Write the expenditure equation for GDP and define all five components.',
          'Explain why intermediate goods, used goods, and transfer payments are excluded from GDP.',
          'Distinguish economic investment (I) from financial investment in stocks or bonds.',
          'Name three well-being dimensions that GDP per capita fails to capture.',
        ],
        transfer: 'To test whether any transaction enters current GDP, ask: was a new final good or service produced inside the domestic border this year?',
        check: {
          prompt: 'Which transaction is counted directly inside the Gross Private Domestic Investment (I) component of current U.S. GDP?',
          choices: [
            'A retiree purchasing existing municipal bonds through an online broker',
            'A logistics firm acquiring newly manufactured electric delivery vans',
            'A federal agency mailing monthly nutrition assistance benefits',
            'A household buying a ten-year-old sedan from a neighbor',
          ],
          answerIndex: 1,
          rationale: 'Economic investment (I) includes newly produced business capital goods, new residential construction, and inventory changes, whereas bonds, transfers, and used goods are excluded from GDP.',
        },
      },
      {
        heading: 'Unemployment Classification, Labor Force Participation, and Natural Rate',
        content: 'The Bureau of Labor Statistics divides the working-age civilian noninstitutional population into employed, unemployed (jobless and actively seeking work within four weeks), and not in the labor force. The unemployment rate equals (Unemployed / Labor Force) x 100, and the labor force participation rate equals (Labor Force / Working-Age Population) x 100. Economists classify unemployment as frictional (voluntary/search transitions), structural (skill or geographic mismatch), or cyclical (recessionary demand shortfall). The natural rate of unemployment (NRU) equals frictional plus structural unemployment—meaning cyclical unemployment is zero at full employment.',
        keyTerms: ['unemployment rate', 'labor force participation rate', 'frictional unemployment', 'structural unemployment', 'natural rate of unemployment'],
        examples: [
          'With 188 million employed, 12 million unemployed, and 50 million outside the labor force, LF = 200M, UR = 12/200 = 6.0%, and LFPR = 200/250 = 80.0%.',
          'When discouraged workers stop searching, both numerator and denominator shrink, making the official headline unemployment rate fall even though employment did not rise.',
          'If actual unemployment is 7.4% while frictional is 2.8% and structural is 1.9%, NRU is 4.7% and cyclical unemployment is 2.7%.',
        ],
        nonExamples: [
          'Full employment does NOT mean 0% unemployment; frictional and structural unemployment remain positive.',
          'Part-time workers seeking full-time jobs are counted as employed in the headline U-3 rate, not unemployed.',
          'Retirees, full-time non-searching students, and discouraged workers are excluded from the labor force denominator.',
        ],
        misconception: 'Students often assume discouraged workers raise the headline unemployment rate or believe full employment means zero unemployment; in reality, discouraged workers exit the labor force and lower the official rate, while full employment equals the natural rate.',
        dataRows: [
          ['2 million unemployed workers stop looking for jobs and become discouraged.', 'Both unemployed and labor force fall by 2M, lowering both UR and LFPR.', 'That 2 million new jobs were created in the economy.'],
          ['Actual unemployment is 3.8% while estimated NRU is 4.5%.', 'The economy is operating above potential output with an inflationary gap.', 'That cyclical unemployment is positive.'],
          ['Coal miners lose positions permanently as utilities switch to solar and natural gas.', 'Long-term skill and geographic mismatch represents structural unemployment.', 'That the job losses are temporary frictional transitions.'],
        ],
        retrieval: [
          'Compute unemployment rate and LFPR given employed, unemployed, and working-age population counts.',
          'Distinguish frictional, structural, and cyclical unemployment with concrete examples.',
          'Explain why discouraged workers and involuntary part-time workers cause the headline rate to understate labor slack.',
          'Relate the natural rate of unemployment to potential output (Yf) across the business cycle.',
        ],
        transfer: 'In labor-market questions, always check who is inside the Labor Force (Employed + Actively Searching Unemployed) before dividing.',
        check: {
          prompt: 'During a prolonged downturn, 500,000 jobless adults stop actively looking for work because they believe no openings exist. How do the official headline jobless metric and participation ratio respond immediately?',
          choices: [
            'Both the headline rate and labor force participation rise sharply',
            'The headline rate stays constant while participation moves upward',
            'Both the headline rate and labor force participation decline',
            'The headline rate climbs higher while participation drops downward',
          ],
          answerIndex: 2,
          rationale: 'When discouraged workers exit the labor force, both the unemployed numerator and the labor force denominator drop by the same count, reducing the official unemployment rate and the LFPR.',
        },
      },
      {
        heading: 'CPI Inflation, GDP Deflator, Real vs. Nominal GDP, and Inflation Costs',
        content: 'Nominal GDP values output at current-year prices, whereas Real GDP values output at constant base-year prices to isolate physical volume changes. The GDP deflator equals (Nominal GDP / Real GDP) x 100 and covers all domestically produced final goods; the Consumer Price Index (CPI) tracks a fixed market basket of urban consumer goods (including imports) as (Current Basket Cost / Base Basket Cost) x 100. Inflation is the percentage increase in a price index. Unanticipated inflation redistributes purchasing power from fixed-rate lenders and fixed-income savers to fixed-rate borrowers, while CPI can overstate true cost-of-living gains due to substitution bias and unmeasured quality improvements.',
        keyTerms: ['real GDP', 'GDP deflator', 'Consumer Price Index (CPI)', 'unanticipated inflation', 'substitution bias'],
        examples: [
          'If Nominal GDP is $2,625B and the GDP deflator is 125, Real GDP = (2,625 / 125) x 100 = $2,100B.',
          'When CPI moves from 120 to 132, annual inflation is ((132 - 120) / 120) x 100 = 10.0%, not 12%.',
          'A homeowner with a 4% fixed mortgage gains in real terms when unexpected inflation jumps from 2% to 7%.',
        ],
        nonExamples: [
          'Subtracting CPI values (132 - 120 = 12) gives index points rather than the percentage inflation rate (10%).',
          'Disinflation (inflation slowing from 6% to 3%) is still rising prices, NOT deflation (falling aggregate price level).',
          'Imported smartphones appear in U.S. CPI baskets but do NOT enter the U.S. GDP deflator.',
        ],
        misconception: 'Many students subtract two CPI numbers instead of dividing by the starting CPI, or confuse disinflation (slower positive inflation) with deflation (negative inflation).',
        dataRows: [
          ['CPI rises from 200 in Year 1 to 210 in Year 2.', 'Annual inflation rate is (10 / 200) x 100 = 5.0%.', 'That prices rose by 10% between Year 1 and Year 2.'],
          ['Prices of imported consumer electronics surge by 25%.', 'U.S. CPI rises directly because consumers buy imported goods; U.S. GDP deflator does not.', 'That both CPI and the U.S. GDP deflator rise identically.'],
          ['Unexpected inflation reaches 6% while a bank holds 5% fixed-rate loans.', 'Real interest rate turns negative (-1%), benefiting borrowers and hurting the lender.', 'That fixed-rate lenders benefit because nominal dollars still arrive on schedule.'],
        ],
        retrieval: [
          'Calculate Real GDP from Nominal GDP and the GDP deflator.',
          'Explain two structural differences between CPI and the GDP deflator.',
          'Identify who gains and who loses from unanticipated inflation versus unanticipated deflation.',
          'Distinguish inflation, disinflation, and deflation clearly.',
        ],
        transfer: 'Always compute percentage change as [(New - Old) / Old] x 100 and check whether a price shock hits domestic production (GDP deflator) or consumer baskets including imports (CPI).',
        check: {
          prompt: 'An economy records Nominal GDP of $2,625 billion and a GDP deflator of 125 in the same calendar year. What is Real GDP expressed in base-year dollars?',
          choices: [
            '$3,281.25 billion after multiplying by the index',
            '$2,500 billion after subtracting the index value',
            '$2,100 billion after dividing by the index ratio',
            '$2,750 billion after adding the price index level',
          ],
          answerIndex: 2,
          rationale: 'Real GDP equals (Nominal GDP / GDP Deflator) x 100, which yields ($2,625 billion / 125) x 100 = $2,100 billion in constant base-year dollars.',
        },
      },
    ],
  },
  {
    unit: 3,
    summary: 'Aggregate demand, short-run aggregate supply, and long-run aggregate supply determine real output and the price level, while expenditure multipliers, sticky-wage self-adjustment, and fiscal tools govern macroeconomic stabilization.',
    objective: 'Calculate spending and tax multipliers, model short-run shocks and long-run self-adjustment in AD-AS, and design discretionary or automatic fiscal policy responses.',
    sections: [
      {
        heading: 'Aggregate Demand, Spending Multipliers, and Tax Multipliers',
        content: 'Aggregate Demand (AD) slopes downward because of the wealth effect, interest-rate effect, and exchange-rate effect—never simply microeconomic substitution. Shifts in C, I, G, or NX move AD left or right. Because one person spending becomes another person income, autonomous spending changes amplify through the spending multiplier k = 1 / MPS = 1 / (1 - MPC). Lump-sum taxes and transfers operate through the tax multiplier k_T = -MPC / MPS, which is always one smaller in magnitude than the spending multiplier because households save the MPS share of an initial tax cut.',
        keyTerms: ['aggregate demand', 'marginal propensity to consume (MPC)', 'spending multiplier', 'tax multiplier', 'balanced-budget multiplier'],
        examples: [
          'With MPC = 0.80 (MPS = 0.20), the spending multiplier is 1 / 0.20 = 5 and the tax multiplier is -0.80 / 0.20 = -4.',
          'To close a $200B recessionary gap when MPC = 0.75 (k = 4), policymakers can raise G by $50B or cut lump-sum taxes by $66.67B.',
          'Raising both G and lump-sum taxes by $40B raises AD by $40B x 5 - $40B x 4 = +$40B (balanced-budget multiplier = 1).',
        ],
        nonExamples: [
          'A lower overall price level moves the economy downward along an existing AD curve rather than shifting AD right.',
          'A $50B tax cut does NOT shift AD by as much as a $50B increase in government purchases because part of the tax cut is saved.',
          'The income-substitution story for a single good does not explain why the aggregate demand curve slopes downward.',
        ],
        misconception: 'Students frequently apply the spending multiplier (1/MPS) to lump-sum tax cuts or transfers instead of using -MPC/MPS, overstating the initial AD shift by one full round of spending.',
        dataRows: [
          ['MPC = 0.75 and government raises infrastructure spending by $30B.', 'Spending multiplier is 4, so maximum AD shift is +$120B.', 'That real GDP rises by only $30B because households pay taxes.'],
          ['MPC = 0.75 and government cuts lump-sum income taxes by $30B.', 'Tax multiplier is -3, so maximum AD shift is +$90B.', 'That a $30B tax cut shifts AD by +$120B like government spending.'],
          ['Aggregate price level drops from 110 to 102 with unchanged C, I, G, NX shifters.', 'Real wealth rises and interest rates fall, moving down along AD.', 'That the AD curve shifted right due to lower prices.'],
        ],
        retrieval: [
          'Explain the three macroeconomic reasons why the AD curve slopes downward.',
          'Derive the spending multiplier and tax multiplier when MPC = 0.80.',
          'Explain why an equal increase in G and lump-sum taxes still expands AD.',
          'Calculate the exact tax cut or spending increase needed to close a $180B recessionary gap when MPC = 0.75.',
        ],
        transfer: 'Always check whether an autonomous change is direct spending (G, I, X: multiply by 1/MPS) or a tax/transfer change (multiply by -MPC/MPS).',
        check: {
          prompt: 'In an economy where households spend 75 cents of every extra disposable dollar, how much must Congress cut lump-sum taxes to eliminate a $180 billion recessionary shortfall?',
          choices: [
            'Reduce lump-sum taxes by $45 billion immediately',
            'Reduce lump-sum taxes by $60 billion immediately',
            'Reduce lump-sum taxes by $135 billion immediately',
            'Reduce lump-sum taxes by $180 billion immediately',
          ],
          answerIndex: 1,
          rationale: 'With MPC = 0.75 and MPS = 0.25, the tax multiplier magnitude is MPC / MPS = 0.75 / 0.25 = 3, so closing a $180 billion gap requires a $180B / 3 = $60 billion tax cut.',
        },
      },
      {
        heading: 'SRAS, LRAS, AD-AS Equilibrium, Short-Run Shocks, and Self-Adjustment',
        content: 'Short-Run Aggregate Supply (SRAS) slopes upward because nominal wages and many input prices are sticky in the short run, so higher output prices boost profit margins and output. Long-Run Aggregate Supply (LRAS) is vertical at full-employment output (Yf), determined solely by labor, capital, land, and technology—independent of the price level. Negative supply shocks shift SRAS left, causing stagflation (higher prices and higher unemployment). Without policy intervention, long-run self-adjustment closes gaps via flexible nominal wages: recessionary gaps push nominal wages down (SRAS shifts right), while inflationary gaps push nominal wages up (SRAS shifts left) until Y = Yf.',
        keyTerms: ['sticky nominal wages', 'stagflation', 'recessionary gap', 'inflationary gap', 'long-run self-adjustment'],
        examples: [
          'A sharp spike in global crude oil prices shifts SRAS left, raising the price level and lowering real GDP (stagflation).',
          'In an inflationary gap (Y > Yf), tight labor markets drive nominal wages higher as contracts renew, shifting SRAS left back to Yf at a permanently higher price level.',
          'A drop in business confidence shifts AD left into a recessionary gap; with no policy, falling nominal wages eventually shift SRAS right to restore Yf at a lower price level.',
        ],
        nonExamples: [
          'An increase in AD alone does NOT shift LRAS right; long-run output depends on productive capacity, not nominal spending.',
          'A drop in nominal wages shifts SRAS right—not AD right—because unit production costs fall.',
          'Stagflation cannot be cured simultaneously on both inflation and unemployment by shifting AD alone.',
        ],
        misconception: 'A classic AP error is claiming that long-run self-adjustment shifts AD back to Yf; in the standard AD-AS model, self-adjustment operates through nominal wage flexibility shifting SRAS back to LRAS.',
        dataRows: [
          ['Real GDP is $18T while full-employment output Yf is $19.2T and policymakers take no action.', 'High unemployment puts downward pressure on nominal wages, shifting SRAS right back to Yf.', 'That AD automatically shifts right without any change in spending determinants.'],
          ['Economy faces a positive aggregate demand shock pushing Y above Yf.', 'Short-run PL and Y rise; in the long run, rising nominal wages shift SRAS left to Yf at an even higher PL.', 'That real GDP stays permanently above Yf in the long run.'],
          ['Input energy prices surge 40% across manufacturing and freight.', 'SRAS shifts left, producing higher inflation alongside higher unemployment.', 'That SRAS shifts right because energy firms earn higher revenue.'],
        ],
        retrieval: [
          'Explain why SRAS slopes upward while LRAS is vertical at Yf.',
          'Trace the short-run and long-run self-adjustment path starting from an inflationary gap.',
          'Explain why a negative supply shock creates a policy dilemma for demand-side stabilization.',
          'Identify three shifters that move both SRAS and LRAS rightward together.',
        ],
        transfer: 'Whenever an AP prompt says "assuming no policy action, what happens in the long run," move SRAS—never AD—back to the intersection with vertical LRAS via nominal wages.',
        check: {
          prompt: 'An economy currently operates above its full-employment real output level with tight labor markets. Assuming policymakers take no corrective action, how does the macroeconomy return to long-run equilibrium?',
          choices: [
            'Nominal wages rise over time, shifting short-run aggregate supply leftward',
            'Household consumption falls spontaneously, shifting aggregate demand leftward',
            'Potential capacity expands automatically, shifting long-run supply rightward',
            'Nominal wages decline rapidly, shifting short-run aggregate supply rightward',
          ],
          answerIndex: 0,
          rationale: 'In an inflationary gap, labor scarcity bids up nominal wages as contracts reset, raising business unit costs and shifting SRAS left until output returns to Yf at a higher price level.',
        },
      },
      {
        heading: 'Discretionary Fiscal Policy and Automatic Stabilizers',
        content: 'Discretionary fiscal policy involves deliberate congressional and executive changes in government purchases (G), taxes (T), or transfers to stabilize AD: expansionary fiscal policy (higher G, lower T, higher transfers) closes recessionary gaps, while contractionary fiscal policy (lower G, higher T) cools inflationary gaps. Discretionary actions suffer from recognition, legislative, and implementation lags. By contrast, automatic stabilizers—progressive income tax brackets and unemployment insurance—counteract business-cycle swings automatically without new legislation: during recessions, tax collections fall and safety-net transfers rise, cushioning disposable income and AD.',
        keyTerms: ['expansionary fiscal policy', 'contractionary fiscal policy', 'automatic stabilizers', 'progressive income tax', 'fiscal policy lags'],
        examples: [
          'During a recession, laid-off workers automatically claim unemployment benefits while households drop into lower marginal tax brackets.',
          'Cutting federal highway spending and raising income tax rates shifts AD left to restrain demand-pull inflation.',
          'Because automatic stabilizers trigger immediately without congressional votes, they bypass legislative implementation lags.',
        ],
        nonExamples: [
          'Federal Reserve interest-rate changes are monetary policy, never fiscal policy.',
          'A constitutional balanced-budget mandate forcing tax hikes during a recession would be pro-cyclical, undermining automatic stabilizers.',
          'Passing a one-time stimulus bill is discretionary fiscal policy rather than an automatic stabilizer.',
        ],
        misconception: 'Students sometimes misclassify central bank bond purchases as fiscal policy or claim that automatic stabilizers require a new act of Congress during a recession.',
        dataRows: [
          ['Economy enters recession without any new bills signed into law.', 'Progressive tax revenues drop and unemployment outlays rise, pushing the budget toward deficit automatically.', 'That Congress must pass emergency tax legislation for automatic stabilizers to operate.'],
          ['Output sits well above Yf with accelerating demand-pull inflation.', 'Contractionary fiscal policy cuts G or raises taxes to shift AD leftward.', 'That lowering income tax rates will cool demand-pull inflation.'],
          ['A recessionary gap equals $160B and Congress passes $40B in new spending (MPC = 0.75).', 'With k = 4, AD shifts right by $160B (ignoring crowding out), closing the gap.', 'That $40B in spending can close only $40B of a recessionary gap.'],
        ],
        retrieval: [
          'Compare expansionary and contractionary fiscal policy tools for recessionary versus inflationary gaps.',
          'Explain how progressive income taxes and unemployment insurance act as automatic stabilizers.',
          'Contrast discretionary fiscal lags with the immediate response of automatic stabilizers.',
          'Explain why a strict annually balanced budget rule worsens recessions.',
        ],
        transfer: 'Verify who acts: Congress/President changing G or T = fiscal policy; Central Bank changing reserves or policy rates = monetary policy.',
        check: {
          prompt: 'How do existing progressive income tax brackets and unemployment benefits dampen a sudden economic downturn before lawmakers pass any new legislation?',
          choices: [
            'Tax revenue climbs rapidly while public benefit payouts contract',
            'Tax liabilities shrink automatically while safety-net payouts expand',
            'Central bankers immediately purchase corporate equity shares',
            'Nominal wage contracts automatically double across every sector',
          ],
          answerIndex: 1,
          rationale: 'As incomes fall in a recession, progressive taxes take a smaller share and unemployment claims rise automatically, cushioning disposable income and limiting the drop in aggregate demand.',
        },
      },
    ],
  },
  {
    unit: 4,
    summary: 'Financial markets channel savings into investment, commercial banks expand money through fractional-reserve lending, and central banks steer interest rates through limited-reserve or ample-reserve monetary frameworks.',
    objective: 'Apply the Fisher equation, compute bank balance-sheet money creation, and analyze interest rates in the money market, reserve market, and loanable funds market.',
    sections: [
      {
        heading: 'Financial Assets, Fisher Real Interest Rates, and Functions of Money',
        content: 'Financial assets—money, bonds, stocks, and bank deposits—differ in liquidity, risk, and rate of return; bond prices move inversely to prevailing nominal interest rates because existing fixed-coupon payments become less attractive when newly issued bonds pay higher yields. By the Fisher equation, the real interest rate equals the nominal interest rate minus expected inflation (r = i - pi_e). Money serves three functions: medium of exchange, unit of account, and store of value. M1 includes currency in circulation, checkable demand deposits, and liquid savings deposits (the most liquid measure of money).',
        keyTerms: ['liquidity', 'bond price-interest rate inverse relationship', 'Fisher equation', 'functions of money', 'M1 money supply'],
        examples: [
          'If a bond yields 7.5% nominally and expected inflation is 3.0%, the expected real interest rate is 4.5%.',
          'When market interest rates jump from 4% to 6%, the resale market price of an existing 4% fixed-coupon bond falls.',
          'Comparing apartment rents in dollars illustrates money functioning as a unit of account.',
        ],
        nonExamples: [
          'Credit cards are short-term loans, NOT part of the M1 money supply.',
          'Rising market interest rates lower existing bond prices; they do NOT raise existing bond prices.',
          'Real interest rates adjust nominal rates for inflation rather than adding inflation to nominal rates.',
        ],
        misconception: 'Learners frequently think higher interest rates raise the market price of previously issued bonds, or mistakenly include credit-card limits inside M1.',
        dataRows: [
          ['Nominal interest rate is 6.5% while expected inflation rises from 2.5% to 4.0%.', 'Expected real interest rate falls from 4.0% to 2.5% unless nominal rates adjust upward.', 'That higher expected inflation raises the real return on fixed-rate bonds.'],
          ['Market interest rates fall sharply after central bank easing.', 'Resale prices of existing higher-coupon bonds increase.', 'That existing fixed-coupon bonds lose market value when rates drop.'],
          ['A shopper swipes a credit card to buy groceries.', 'The shopper creates a short-term liability rather than spending M1 directly at the swipe.', 'That credit-card balances count inside the M1 money supply.'],
        ],
        retrieval: [
          'Explain why existing bond prices and market interest rates move inversely.',
          'Use the Fisher equation to solve for real, nominal, or expected inflation rates.',
          'Define the three functions of money and distinguish commodity money from fiat money.',
          'State what assets belong in M1 and why credit cards are excluded.',
        ],
        transfer: 'Whenever interest rates change, immediately check the inverse effect on existing bond prices and separate nominal yields from real inflation-adjusted yields.',
        check: {
          prompt: 'When prevailing market interest rates climb from 3% to 5%, what happens to the resale price of previously issued bonds carrying a fixed 3% coupon?',
          choices: [
            'Resale prices rise because older bonds carry lower default risk',
            'Resale prices fall so their effective yield matches newer issues',
            'Resale prices remain fixed at face value until maturity arrives',
            'Resale prices double because investors prefer lower coupon payments',
          ],
          answerIndex: 1,
          rationale: 'Bond prices and market interest rates move inversely: when newly issued bonds pay 5%, sellers of existing 3% bonds must discount their price to remain competitive.',
        },
      },
      {
        heading: 'Fractional-Reserve Banking, Money Multiplier, and the Money Market',
        content: 'In a fractional-reserve banking system, banks hold a required fraction (rr) of demand deposits as reserves and may lend excess reserves. Each new loan creates new checkable deposits up to the simple money multiplier (1 / rr), though currency drains and voluntary excess reserves reduce actual expansion below the theoretical maximum. Watch the critical cash-deposit nuance: depositing cash already in circulation changes M1 by zero initially (cash leaves circulation and enters deposits), so maximum M1 expansion equals Excess Reserves x (1/rr), whereas a central bank bond purchase injects brand-new reserves so maximum M1 expansion equals Injection x (1/rr). In the money market, downward-sloping money demand (MD) and vertical money supply (MS) determine the nominal interest rate.',
        keyTerms: ['required vs. excess reserves', 'money multiplier', 'bank T-account', 'money demand', 'nominal interest rate'],
        examples: [
          'A $5,000 cash deposit with rr = 20% creates $1,000 required reserves, $4,000 excess reserves, and $4,000 x 5 = $20,000 maximum new loans and M1 growth.',
          'A $100M central bank open market bond purchase with rr = 10% expands M1 by up to $100M x 10 = $1,000M.',
          'Higher real GDP or a higher price level shifts money demand right, raising the equilibrium nominal interest rate.',
        ],
        nonExamples: [
          'A customer cash deposit does NOT increase M1 on day one because cash and demand deposits are both already inside M1.',
          'The money market vertical axis displays the nominal interest rate—not the real interest rate.',
          'Changes in the nominal interest rate move along the MD curve rather than shifting MD.',
        ],
        misconception: 'The single most tested AP banking trap is multiplying a cash deposit by 1/rr instead of multiplying ONLY its excess reserves by 1/rr when asked for the maximum change in the money supply.',
        dataRows: [
          ['Household deposits $5,000 cash into a checking account when rr = 0.20.', 'Initial M1 change is $0; excess reserves are $4,000; maximum M1 increase is $20,000.', 'That M1 increases by $25,000 from the cash deposit.'],
          ['Central bank buys $100M in Treasuries from banks when rr = 0.10.', 'All $100M enters excess reserves directly, so maximum M1 increase is $1,000M.', 'That banks must keep $10M of the Fed bond sale as required reserves immediately.'],
          ['Real GDP expands rapidly while money supply stays constant.', 'Transaction demand for money shifts MD right, pushing the nominal interest rate up.', 'That the vertical money supply curve shifts right automatically.'],
        ],
        retrieval: [
          'Distinguish maximum M1 expansion from a household cash deposit versus an open market purchase.',
          'Identify two real-world leakages that keep actual money creation below 1 / rr.',
          'Label both axes of the money market graph and name three shifters of money demand.',
          'Trace how an increase in money supply affects nominal interest rates, investment, and AD.',
        ],
        transfer: 'On every T-account problem, identify the exact source of the deposit first: household cash (subtract initial deposit from total deposits created) vs. Fed bond purchase (all new reserves).',
        check: {
          prompt: 'When the required reserve ratio is 20%, a depositor places $5,000 in pocket currency into a checking account at a bank holding zero initial excess reserves. What is the maximum total expansion in M1 across the entire banking system?',
          choices: [
            '$25,000 across checking deposits and vault currency',
            '$20,000 generated through successive rounds of lending',
            '$4,000 limited strictly to the first commercial bank',
            '$5,000 matching the original currency deposit exactly',
          ],
          answerIndex: 1,
          rationale: 'Depositing currency shifts M1 composition without changing M1 initially; required reserves are $1,000 and excess reserves are $4,000, so max M1 expansion is $4,000 x (1 / 0.20) = $20,000.',
        },
      },
      {
        heading: 'Monetary Policy (Limited vs. Ample Reserves) and the Loanable Funds Market',
        content: 'AP Macroeconomics tests both limited-reserves and ample-reserves monetary frameworks. Under limited reserves, the central bank shifts vertical money supply via open market operations (buying bonds raises MS and lowers interest rates; selling bonds lowers MS and raises rates), discount-rate changes, or reserve-requirement changes. Under ample reserves (the current Federal Reserve regime), banks hold abundant reserves along the flat lower portion of the reserve demand curve, so small open market operations do not change the policy rate; instead, the Fed adjusts administered rates—primarily Interest on Reserve Balances (IORB) and the discount rate—to move the federal funds rate directly. Meanwhile, the loanable funds market pairs private/public savings supply (SLF) with borrowing demand (DLF) to determine the real interest rate.',
        keyTerms: ['open market operations', 'ample reserves framework', 'interest on reserve balances (IORB)', 'loanable funds market', 'real interest rate'],
        examples: [
          'In an ample-reserves regime, raising IORB lifts the flat floor of the reserve demand curve, raising the federal funds rate immediately.',
          'In a limited-reserves regime, an open market purchase injects reserves, lowering the nominal interest rate and stimulating interest-sensitive I and C.',
          'Higher household saving shifts loanable funds supply right, lowering the real interest rate and raising equilibrium investment quantity.',
        ],
        nonExamples: [
          'In an ample-reserves economy, open market bond purchases along the flat demand segment do NOT lower the policy rate.',
          'The loanable funds market determines the REAL interest rate, whereas the money market determines the NOMINAL interest rate.',
          'Higher government deficit borrowing shifts loanable funds demand right (or supply left), raising real rates—not lowering them.',
        ],
        misconception: 'Students often use open market operations to change interest rates in an ample-reserves reserve-market diagram, forgetting that administered rates (IORB and the discount rate) are the active policy levers when reserves are ample.',
        dataRows: [
          ['Reserve supply intersects the flat horizontal portion of reserve demand (ample reserves).', 'Lowering IORB shifts the lower flat segment down, cutting the policy rate.', 'That a modest open market bond purchase lowers the policy rate.'],
          ['Reserve supply intersects the downward-sloping portion of reserve demand (limited reserves).', 'Open market bond purchases shift reserve supply right, reducing the policy rate.', 'That IORB is the sole tool able to shift the policy rate.'],
          ['Firms expect higher future profitability from artificial-intelligence capital.', 'Demand for loanable funds shifts right, raising the real interest rate and investment quantity.', 'That higher investment demand shifts loanable funds supply left.'],
        ],
        retrieval: [
          'Contrast how the central bank lowers the policy rate under limited reserves versus ample reserves.',
          'Explain why IORB establishes a floor for the federal funds rate in the reserve market.',
          'Compare the axes and shifters of the money market versus the loanable funds market.',
          'Trace how an increase in private saving affects the real interest rate and long-run capital accumulation.',
        ],
        transfer: 'Check the monetary regime named in the stem first: limited reserves -> open market operations shift MS/SR; ample reserves -> administered rate (IORB/discount rate) shifts the flat demand floor/ceiling.',
        check: {
          prompt: 'When a central bank operates in an ample-reserves system and seeks to tighten financial conditions against high inflation, which primary lever lifts the target policy rate immediately?',
          choices: [
            'Lowering the statutory reserve requirement ratio on checking accounts',
            'Lifting the administered IORB yield paid on depository balances',
            'Purchasing short-term Treasury bills from primary bond dealers',
            'Expanding congressional infrastructure grants across rural counties',
          ],
          answerIndex: 1,
          rationale: 'In an ample-reserves framework, reserves sit on the flat portion of reserve demand, so raising administered rates—chiefly Interest on Reserve Balances (IORB)—raises the policy rate directly.',
        },
      },
    ],
  },
  {
    unit: 5,
    summary: 'Short-run stabilization policies interact with inflation expectations along the Phillips curve, long-run money growth drives prices via the quantity theory, deficits can crowd out private investment, and capital accumulation drives long-run growth.',
    objective: 'Connect AD-AS shifts to the Phillips curve, apply the quantity theory of money, evaluate deficit crowding out, and identify determinants of long-run economic growth.',
    sections: [
      {
        heading: 'Policy Coordination, the Phillips Curve, and Quantity Theory of Money',
        content: 'Fiscal and monetary policies can reinforce each other during severe recessions or counteract each other when pursuing conflicting goals. The short-run Phillips curve (SRPC) shows an inverse trade-off between inflation and unemployment: AD shifts cause movements ALONG the SRPC (higher AD moves up-left to higher inflation and lower unemployment), whereas SRAS shifts or changes in expected inflation shift the entire SRPC (negative supply shock shifts SRPC right/up). The long-run Phillips curve (LRPC) is vertical at the natural rate of unemployment (NRU), reflecting zero long-run trade-off. By the equation of exchange (M x V = P x Y), with constant velocity and long-run output at Yf, money-supply growth translates one-for-one into long-run inflation (money neutrality).',
        keyTerms: ['short-run Phillips curve', 'long-run Phillips curve', 'equation of exchange (MV = PY)', 'quantity theory of money', 'monetary neutrality'],
        examples: [
          'An expansionary AD shift lowers unemployment and raises inflation, moving up and to the left along an unchanged SRPC.',
          'An adverse oil shock shifts SRAS left and shifts the entire SRPC rightward, creating worse inflation at every unemployment rate.',
          'If money supply grows 8%, velocity is constant (0%), and real GDP grows 3%, the quantity theory predicts 5% inflation.',
        ],
        nonExamples: [
          'An aggregate demand shock moves ALONG the SRPC; it does NOT shift the SRPC curve itself.',
          'Monetary neutrality holds in the long run (Y returns to Yf), NOT in the short run when wages and prices are sticky.',
          'A lower natural rate of unemployment shifts the vertical LRPC leftward, NOT rightward.',
        ],
        misconception: 'The most frequent Phillips curve error is shifting the SRPC for an aggregate demand shock; remember the mirror rule: AD shift = movement ALONG SRPC, SRAS or expected-inflation shift = SHIFT of SRPC in the opposite horizontal direction.',
        dataRows: [
          ['Expansionary fiscal policy shifts AD right in the short run.', 'Economy moves up and left along the existing SRPC (higher inflation, lower unemployment).', 'That the SRPC shifts rightward when AD increases.'],
          ['Supply-chain disruption shifts SRAS left while LRAS stays fixed.', 'SRPC shifts rightward/upward with both higher inflation and higher unemployment.', 'That the vertical LRPC shifts rightward permanently.'],
          ['M = $500B, V = 4, real output Y = 1,000 units.', 'Price level equals (M x V) / Y = 2,000 / 1,000 = 2.0.', 'That doubling M doubles real output Y in the long run.'],
        ],
        retrieval: [
          'State the exact mapping between AD shifts, SRAS shifts, and movements/shifts of the SRPC.',
          'Explain why the LRPC is vertical at the natural rate of unemployment.',
          'Apply M x V = P x Y to solve for price level or percentage inflation.',
          'Explain the concept of long-run monetary neutrality.',
        ],
        transfer: 'Draw AD-AS and the Phillips curve side by side mentally: AD moves you ALONG SRPC; SRAS shifts SRPC in the OPPOSITE direction.',
        check: {
          prompt: 'How is an abrupt surge in global energy costs that shifts short-run aggregate supply leftward represented on a Phillips curve diagram?',
          choices: [
            'A movement downward and right along the original short-run curve',
            'A rightward shift of the entire short-run curve to worse trade-offs',
            'A leftward shift of the vertical long-run curve toward zero joblessness',
            'A movement upward and left along the original short-run curve',
          ],
          answerIndex: 1,
          rationale: 'A negative supply shock raises inflation and unemployment simultaneously, shifting the entire short-run Phillips curve rightward/upward rather than moving along it.',
        },
      },
      {
        heading: 'Budget Deficits, National Debt, and Loanable Funds Crowding Out',
        content: 'A government budget deficit occurs in a single year when government spending exceeds tax revenue (G > T), whereas the national debt is the cumulative stock of all past unpaid deficits minus surpluses. To finance a deficit, the Treasury sells bonds, increasing demand for loanable funds (or reducing national saving supply). This drives up the real interest rate, which reduces interest-sensitive private business investment (I) and household durable spending—a phenomenon called crowding out. Crowding out partially offsets the short-run AD expansion of deficit-financed fiscal policy and slows long-run capital accumulation and potential GDP growth.',
        keyTerms: ['budget deficit vs. national debt', 'deficit financing', 'crowding out', 'private capital investment', 'national saving'],
        examples: [
          'If a government runs a $400B deficit in Year 1 and a $300B deficit in Year 2, the deficit shrank by $100B, yet total national debt still grew by $300B.',
          'Deficit borrowing shifts DLF right, lifting the real interest rate from 3% to 5% and discouraging firms from building new plants.',
          'Because crowding out lowers private capital formation, future outward shifts of LRAS and the PPC are smaller.',
        ],
        nonExamples: [
          'Reducing an annual budget deficit does NOT shrink the national debt; only a budget surplus lowers total debt.',
          'Crowding out does not mean fiscal policy shifts AD leftward; it means net AD expansion is smaller than the simple multiplier predicts.',
          'Central bank accommodation (buying bonds to hold rates down) offsets crowding out rather than causing it.',
        ],
        misconception: 'Students often confuse a smaller annual deficit with a falling national debt, or forget that crowding out harms long-run growth by reducing private physical capital investment.',
        dataRows: [
          ['Federal deficit drops from $900B last year to $600B this year.', 'National debt still rises by $600B, just at a slower annual pace.', 'That the national debt fell by $300B this year.'],
          ['Government finances a $250B spending package solely through Treasury bond sales.', 'Demand for loanable funds shifts right, raising real interest rates and crowding out private investment.', 'That private business investment rises because real interest rates drop.'],
          ['Higher real interest rates persist for several years due to structural deficits.', 'Slower capital accumulation dampens long-run productivity and LRAS growth.', 'That structural deficits shift LRAS rightward automatically.'],
        ],
        retrieval: [
          'Distinguish the flow concept of a budget deficit from the stock concept of national debt.',
          'Trace the loanable funds mechanism connecting deficit borrowing to crowding out.',
          'Explain both the short-run AD effect and the long-run growth effect of crowding out.',
          'Describe how an expansionary monetary action could reduce crowding out during a deep slump.',
        ],
        transfer: 'Trace deficit financing in four links: Deficit -> Treasury borrowing -> DLF right -> Higher real interest rate -> Lower private I (crowding out) -> Slower LRAS growth.',
        check: {
          prompt: 'When a national government funds major new outlays exclusively by issuing Treasury securities in credit markets, what secondary effect weakens the intended boost to total spending and future capacity?',
          choices: [
            'Lower real interest rates encourage firms to postpone hiring workers',
            'Higher real interest rates crowd out private business investment',
            'Falling bond yields trigger rapid deflation across consumer markets',
            'Rising household savings automatically eliminate all public debt',
          ],
          answerIndex: 1,
          rationale: 'Treasury borrowing increases demand for loanable funds, lifting real interest rates and crowding out interest-sensitive private investment, which dampens both short-run AD and long-run capital growth.',
        },
      },
      {
        heading: 'Long-Run Economic Growth, Capital Accumulation, and Supply-Side Policy',
        content: 'Long-run economic growth is measured by sustained increases in real GDP per capita and illustrated by rightward shifts of LRAS and outward shifts of the PPC. Growth depends on labor productivity—driven by physical capital per worker, human capital (education and skills), technological innovation, and sound institutions (property rights, rule of law). Even small differences in annual growth compound dramatically under the Rule of 70 (doubling years = 70 / annual growth rate %). Supply-side public policies—such as investment tax credits, R&D funding, infrastructure modernization, and job training—target productive capacity directly, shifting LRAS rightward without necessarily stoking long-run inflation.',
        keyTerms: ['real GDP per capita', 'labor productivity', 'physical and human capital', 'supply-side fiscal policy', 'Rule of 70'],
        examples: [
          'An economy growing at 3.5% per year doubles real GDP per capita in 70 / 3.5 = 20 years.',
          'If real GDP is $480B across 8 million residents, real GDP per capita is $60,000.',
          'Offering a targeted tax credit for factory automation raises net investment, shifting both AD and LRAS rightward over time.',
        ],
        nonExamples: [
          'Increasing the money supply expands nominal spending, NOT long-run real productive capacity.',
          'Moving from a recessionary gap back to Yf is cyclical recovery, NOT long-run economic growth.',
          'Population growth alone raises total GDP without raising real GDP per capita unless productivity also increases.',
        ],
        misconception: 'Learners often confuse short-run cyclical recovery (moving toward existing LRAS) with long-run economic growth (shifting LRAS and the PPC outward through capital, human capital, or technology).',
        dataRows: [
          ['Real GDP grows 4% while population grows 4% over the same year.', 'Real GDP per capita remains unchanged (0% per-capita growth).', 'That average living standards rose by 4% per person.'],
          ['Government funds public broadband, ports, and STEM workforce apprenticeships.', 'Physical and human capital expand, shifting LRAS and the PPC rightward.', 'That only short-run AD shifts with zero effect on potential output.'],
          ['Economy A grows at 3.5%/yr while Economy B grows at 1.75%/yr.', 'Economy A doubles in 20 years whereas Economy B requires 40 years.', 'That Economy A doubles only twice as slowly as Economy B.'],
        ],
        retrieval: [
          'Name the four core drivers of labor productivity and long-run economic growth.',
          'Show how long-run growth appears on both the PPC and AD-AS diagrams.',
          'Use the Rule of 70 to compare compounding timelines at 2% versus 3.5% annual growth.',
          'Distinguish demand-side stimulus from supply-side growth policies.',
        ],
        transfer: 'Ask whether a policy expands the quantity or quality of labor, physical capital, human capital, or technology; only those shift LRAS and the PPC outward.',
        check: {
          prompt: 'Which public measure most directly expands long-run productive capacity and shifts vertical aggregate supply rightward over the coming decade?',
          choices: [
            'Printing extra currency notes to finance routine transfer payments',
            'Funding modern freight rail corridors and workforce technical training',
            'Raising statutory reserve ratios during a seasonal retail slowdown',
            'Imposing temporary price ceilings on imported consumer appliances',
          ],
          answerIndex: 1,
          rationale: 'Public infrastructure and technical training build physical and human capital, raising labor productivity and shifting LRAS and the production possibilities frontier outward.',
        },
      },
    ],
  },
  {
    unit: 6,
    summary: 'Open economies link domestic goods and financial markets to the rest of the world through balance of payments accounting, floating foreign exchange markets, net exports, and international interest-rate capital flows.',
    objective: 'Reconcile Current Account and Capital-Financial Account balances, graph foreign exchange market shifts, and trace exchange-rate and real-interest-rate transmission to net exports and AD.',
    sections: [
      {
        heading: 'Balance of Payments: Current Account and Capital-Financial Account',
        content: 'The Balance of Payments (BOP) records all international transactions between domestic residents and the rest of the world using double-entry accounting so that Current Account (CA) + Capital and Financial Account (CFA) = 0 under floating exchange rates. The Current Account records trade in goods and services (net exports, X - M), net investment income (dividends/interest), and net unilateral transfers (remittances, foreign aid). The Capital and Financial Account records cross-border purchases and sales of financial assets (bonds, stocks) and real assets (factories, land): foreign purchases of domestic assets create a CFA credit (inflow), while domestic purchases of foreign assets create a CFA debit (outflow).',
        keyTerms: ['balance of payments', 'current account (CA)', 'capital and financial account (CFA)', 'trade deficit', 'financial capital inflow'],
        examples: [
          'Exports = $420B, Imports = $500B, Net Investment Income = +$15B, Net Transfers = -$25B gives CA = -80 + 15 - 25 = -$90B and CFA = +$90B.',
          'A Japanese automaker building an assembly plant in Ohio is a financial inflow (credit) in the U.S. CFA.',
          'A U.S. tourist paying for a hotel in Lisbon counts as a service import (debit) in the U.S. Current Account.',
        ],
        nonExamples: [
          'Foreign investors buying U.S. Treasury bonds enters the Capital and Financial Account, NOT the Current Account.',
          'A trade deficit does NOT mean the Balance of Payments fails to sum to zero; net financial inflows in CFA offset a CA deficit.',
          'Interest and dividend payments earned on past foreign bonds enter the Current Account (investment income), not the CFA.',
        ],
        misconception: 'Students frequently place interest/dividend payments inside the Financial Account (they actually belong in the Current Account as investment income) or confuse asset purchases with trade in goods.',
        dataRows: [
          ['Nation runs a Current Account deficit of -$90B under floating exchange rates.', 'Capital and Financial Account must show a net surplus of +$90B.', 'That the nation lost $90B of gold reserves automatically.'],
          ['European pension fund buys $10B of newly issued U.S. corporate bonds.', 'U.S. CFA records a +$10B credit (financial capital inflow).', 'That U.S. Current Account exports increased by $10B.'],
          ['U.S. resident receives $2,000 in dividends from shares in a Canadian bank.', 'U.S. Current Account records a +$2,000 investment-income credit.', 'That the dividend payment enters the Capital and Financial Account.'],
        ],
        retrieval: [
          'List the three sub-components of the Current Account and two main categories of the CFA.',
          'Explain why CA + CFA = 0 under a floating exchange rate system.',
          'Classify a foreign factory purchase, a tourist trip abroad, and foreign bond interest into CA or CFA.',
          'Compute CFA balance given exports, imports, net income, and net transfers.',
        ],
        transfer: 'Remember the clean boundary: Goods, services, income payments, and gifts = Current Account; buying/selling ownership of assets (stocks, bonds, factories) = Capital and Financial Account.',
        check: {
          prompt: 'A country records $420 billion in merchandise and service exports, $500 billion in imports, +$15 billion in net investment income, and -$25 billion in net transfers under floating exchange rates. What is its Capital and Financial Account balance?',
          choices: [
            'A deficit of -$90 billion matching the trade shortfall',
            'A surplus of +$90 billion offsetting the current shortfall',
            'A surplus of +$80 billion matching merchandise trade only',
            'A balance of $0 because transfers cancel out all inflows',
          ],
          answerIndex: 1,
          rationale: 'The Current Account equals (420 - 500) + 15 - 25 = -$90 billion; because CA + CFA = 0 under floating rates, the Capital and Financial Account must be a +$90 billion surplus.',
        },
      },
      {
        heading: 'Exchange Rates, Appreciation, Depreciation, and Foreign Exchange Markets',
        content: 'An exchange rate states the price of one currency in terms of another (e.g., euros per dollar). When one dollar buys more euros (rising from 1.00 to 1.20 euros per dollar), the dollar has appreciated and the euro has simultaneously depreciated. In the foreign exchange (FX) market for dollars, foreigners supply euros and demand dollars to buy U.S. exports or U.S. financial assets, while U.S. residents supply dollars to buy foreign goods or foreign assets. Four major shifters move FX demand and supply: relative tastes/preferences for goods, relative incomes, relative price levels (inflation), and relative real interest rates.',
        keyTerms: ['currency appreciation', 'currency depreciation', 'foreign exchange market', 'floating exchange rate', 'relative price levels'],
        examples: [
          'If the exchange rate shifts from $1 = 1.00 euro to $1 = 1.20 euros, a 240-euro jacket drops in dollar cost from $240 to $200.',
          'Higher European household income boosts demand for U.S. exports, shifting demand for U.S. dollars right and appreciating the dollar.',
          'Higher U.S. inflation relative to Japan makes U.S. goods pricier, cutting demand for dollars and raising supply of dollars—depreciating the dollar.',
        ],
        nonExamples: [
          'Two currencies cannot both appreciate against each other at the same time; appreciation of currency A is automatically depreciation of currency B.',
          'When labeling the FX market for dollars, the vertical axis must be foreign currency per dollar (e.g., yen/$), never dollars per yen.',
          'Higher domestic inflation causes currency depreciation, NOT appreciation.',
        ],
        misconception: 'Students frequently mix up the vertical axis label in the FX market or claim that higher domestic inflation appreciates the currency; always place the priced currency in the denominator of the vertical axis (e.g., Market for Dollars -> Euros / Dollar).',
        dataRows: [
          ['Exchange rate changes from $1 = 100 yen to $1 = 125 yen.', 'The dollar appreciated 25% and the yen depreciated against the dollar.', 'That the yen appreciated because the yen number got bigger.'],
          ['U.S. inflation climbs to 7% while Swiss inflation stays at 1%.', 'Demand for dollars falls and supply of dollars rises; the dollar depreciates.', 'That higher U.S. prices increase foreign demand for dollars.'],
          ['Canadian incomes surge relative to U.S. incomes.', 'Canadians buy more U.S. exports, raising demand for U.S. dollars and appreciating the dollar.', 'That U.S. residents increase their supply of dollars to buy Canadian goods.'],
        ],
        retrieval: [
          'Verify whether the dollar appreciated or depreciated when euros per dollar move from 0.90 to 1.08.',
          'Label both axes of the Foreign Exchange market for the Japanese yen.',
          'List all four core determinants that shift demand and supply in the FX market.',
          'Calculate the dollar price of a 240-euro import before and after dollar appreciation from 1.00 to 1.20 euros/$.',
        ],
        transfer: 'On every FX graph, check which currency is on the horizontal axis (Quantity of X), put Other/X on the vertical axis, and ask who needs X (Demand) versus who holds X to trade away (Supply).',
        check: {
          prompt: 'If the market exchange rate shifts from 1.00 euro per dollar to 1.20 euros per dollar, how does the U.S. dollar purchase cost of a 240-euro Italian jacket change?',
          choices: [
            'The jacket cost rises from $240 to $288 for American shoppers',
            'The jacket cost drops from $240 to $200 for American shoppers',
            'The jacket cost stays fixed at $240 regardless of exchange quotes',
            'The jacket cost falls from $240 to $120 for American shoppers',
          ],
          answerIndex: 1,
          rationale: 'At 1.20 euros per dollar, the dollar has appreciated; dividing 240 euros by 1.20 euros/$ yields $200, down $40 from the original $240 price.',
        },
      },
      {
        heading: 'Exchange Rate Impacts on Net Exports and International Capital Flows',
        content: 'Currency appreciation makes domestic exports more expensive to foreign buyers and foreign imports cheaper to domestic buyers, reducing net exports (X - M) and shifting Aggregate Demand leftward. Conversely, currency depreciation boosts exports, curtails imports, raises net exports, and shifts AD rightward. Real interest rates tie monetary and fiscal policy directly to exchange rates via international financial capital flows: higher domestic real interest rates attract foreign financial investors seeking higher returns, raising demand for the domestic currency, appreciating it, increasing the CFA surplus, and reducing net exports (the open-economy crowding-out channel).',
        keyTerms: ['net exports channel', 'international capital flows', 'open-economy crowding out', 'real interest rate differential', 'currency-driven AD shift'],
        examples: [
          'Tight Federal Reserve monetary policy raises U.S. real interest rates -> foreign capital inflows rise -> dollar appreciates -> U.S. net exports fall -> AD shifts left further.',
          'Deficit-financed expansionary fiscal policy lifts U.S. real interest rates -> dollar appreciates -> net exports fall, partially offsetting the domestic fiscal boost.',
          'If the Mexican peso depreciates against the dollar, Mexican goods become cheaper for U.S. buyers, raising Mexican net exports and Mexican AD.',
        ],
        nonExamples: [
          'Currency appreciation lowers net exports and AD; it does NOT expand net exports.',
          'Foreign investors respond to higher REAL interest rates (inflation-adjusted return), not nominal rates eaten away by equal inflation.',
          'Open-economy capital inflows from higher real interest rates push the Current Account toward deficit, not surplus.',
        ],
        misconception: 'Students often reverse the net-export effect of a strong currency, thinking a stronger dollar helps domestic exporters; in reality, a stronger dollar makes domestic exports costlier abroad, lowering X, raising M, and reducing AD.',
        dataRows: [
          ['U.S. real interest rate rises from 2% to 4.5% while Eurozone real rate stays 2%.', 'Capital flows into U.S. bonds -> D for $ rises -> $ appreciates -> U.S. NX falls.', 'That higher U.S. real interest rates depreciate the dollar and boost U.S. exports.'],
          ['Central bank cuts real interest rates in an open economy.', 'Capital outflows rise -> currency depreciates -> net exports expand -> AD shifts right.', 'That lower interest rates appreciate the currency and weaken exports.'],
          ['Domestic currency depreciates 15% against major trading partners.', 'Exports become cheaper abroad and imports costlier at home, raising NX and AD.', 'That depreciation makes imported raw materials cheaper for domestic consumers.'],
        ],
        retrieval: [
          'Trace the five-step chain from higher domestic real interest rates to net exports and AD.',
          'Explain why international capital flows amplify monetary policy yet partially offset fiscal policy.',
          'Compare how currency appreciation affects domestic exporters versus domestic importers and tourists.',
          'Link higher domestic real interest rates to changes in both the CFA and the Current Account.',
        ],
        transfer: 'Master the master open-economy chain: Real r UP -> Capital Inflow -> Currency APPRECIATES -> Exports DOWN, Imports UP -> NX DOWN -> AD LEFT.',
        check: {
          prompt: 'When domestic real interest rates climb sharply above foreign real yields, how do cross-border asset flows affect the domestic currency and net export balance?',
          choices: [
            'Financial outflows weaken the currency and lift net exports higher',
            'Financial inflows strengthen the currency and reduce net exports',
            'Financial inflows weaken the currency and leave net exports flat',
            'Financial outflows strengthen the currency and shrink net exports',
          ],
          answerIndex: 1,
          rationale: 'Higher relative real interest rates attract foreign financial capital inflows, increasing demand for the domestic currency, causing appreciation that makes exports costlier and cuts net exports.',
        },
      },
    ],
  },
];

const MACRO_DIAGRAM_SPECS = [
  {
    unitNumber: 1,
    domainId: 'basic-economic-concepts',
    title: 'PPC opportunity cost, comparative advantage, and market equilibrium flow',
    nodes: [
      { id: 'scarcity', label: 'Scarcity & bowed-out PPC (increasing opp. cost)' },
      { id: 'trade', label: 'Lower opp. cost -> comparative advantage & trade' },
      { id: 'curves', label: 'Demand & supply shifters move market curves' },
      { id: 'equil', label: 'New equilibrium P & Q (or indeterminate double shift)' },
    ],
    textEquivalent: [
      'Limited resources force trade-offs modeled by a concave PPC where specialized inputs create increasing marginal opportunity costs.',
      'Comparing domestic opportunity costs identifies comparative advantage and sets mutually beneficial terms of trade outside each domestic PPC.',
      'Non-price determinants shift demand or supply curves, whereas own-price changes create movements along fixed curves.',
      'Single shifts move P and Q deterministically, whereas simultaneous demand and supply shifts make one equilibrium variable indeterminate.',
    ],
  },
  {
    unitNumber: 2,
    domainId: 'economic-indicators-business-cycle',
    title: 'National income accounting, labor slack, inflation indices, and cycle phases',
    nodes: [
      { id: 'gdp', label: 'Expenditure GDP = C + I + G + (X - M)' },
      { id: 'deflator', label: 'Deflate nominal output -> Real GDP & CPI inflation' },
      { id: 'labor', label: 'Labor force -> UR = U/LF & NRU = Frict + Struct' },
      { id: 'cycle', label: 'Expansion, peak, recessionary gap, & trough phases' },
    ],
    textEquivalent: [
      'GDP totals final domestic output across C, I, G, and net exports while excluding intermediate goods, used items, financial transfers, and nonmarket work.',
      'Dividing nominal GDP by the GDP deflator (times 100) yields real GDP; CPI tracks percentage price changes in an urban consumer basket.',
      'Unemployment rate divides active job seekers by the labor force; full employment occurs at NRU when cyclical unemployment equals zero.',
      'Comparing actual real GDP and unemployment to potential output Yf and NRU diagnoses recessionary versus inflationary business-cycle phases.',
    ],
  },
  {
    unitNumber: 3,
    domainId: 'national-income-price-determination',
    title: 'AD-AS equilibrium, expenditure multipliers, self-adjustment, and fiscal tools',
    nodes: [
      { id: 'shocks', label: 'AD (C, I, G, NX) & SRAS (input costs) shocks' },
      { id: 'multipliers', label: 'Multipliers: k = 1/MPS & tax k_T = -MPC/MPS' },
      { id: 'gaps', label: 'Short-run recessionary, inflationary, or stagflation gap' },
      { id: 'adjust', label: 'Fiscal policy (G, T, stabilizers) OR wage SRAS self-adjustment' },
    ],
    textEquivalent: [
      'Autonomous spending changes shift AD while sticky nominal wages and resource prices determine short-run aggregate supply (SRAS).',
      'Spending changes amplify by 1/MPS, whereas lump-sum tax and transfer changes amplify by -MPC/MPS because part of the tax change is saved.',
      'Short-run intersections off vertical LRAS create recessionary gaps (Y < Yf), inflationary gaps (Y > Yf), or stagflation when SRAS shifts left.',
      'Policymakers close gaps via discretionary fiscal policy and automatic stabilizers, or wait for flexible nominal wages to shift SRAS back to LRAS.',
    ],
  },
  {
    unitNumber: 4,
    domainId: 'financial-sector',
    title: 'Money Market, Ample-Reserves Monetary Policy, and Loanable Funds transmission',
    nodes: [
      { id: 'banking', label: 'Fractional reserves (1/rr) & Fisher real rate (r = i - pi)' },
      { id: 'money-mkt', label: 'Money Market (MS/MD) -> nominal interest rate' },
      { id: 'reserves', label: 'Reserve Market: OMO (limited) vs. IORB (ample reserves)' },
      { id: 'loanable', label: 'Loanable Funds (SLF/DLF) -> real rate, I, & AD' },
    ],
    textEquivalent: [
      'Banks expand checkable deposits via excess reserves times 1/rr, while the Fisher equation links nominal rates, expected inflation, and real interest rates.',
      'In the money market, vertical money supply and downward-sloping money demand establish the equilibrium nominal interest rate.',
      'Central banks steer policy rates using open market operations under limited reserves or administered rates (IORB and discount rate) under ample reserves.',
      'In the loanable funds market, saving supply and borrowing demand set the real interest rate, driving private investment and aggregate demand.',
    ],
  },
  {
    unitNumber: 5,
    domainId: 'long-run-consequences-stabilization',
    title: 'Phillips Curve mirror, Quantity Theory, Crowding Out, and Long-Run Growth',
    nodes: [
      { id: 'phillips', label: 'Phillips Curve: AD moves along SRPC; SRAS shifts SRPC' },
      { id: 'quantity', label: 'Quantity Theory (MV = PY) -> long-run money neutrality' },
      { id: 'crowding', label: 'Deficits -> DLF right -> real r UP -> private I crowded out' },
      { id: 'growth', label: 'Capital, human capital, & tech -> LRAS & PPC shift right' },
    ],
    textEquivalent: [
      'AD shocks move the economy along the downward-sloping SRPC, whereas SRAS or inflation-expectation shocks shift SRPC around vertical LRPC at NRU.',
      'By M x V = P x Y, sustained money-supply growth exceeding real output growth raises the long-run price level without raising Yf.',
      'Deficit-financed Treasury borrowing raises real interest rates in loanable funds, crowding out private investment and slowing capital accumulation.',
      'Policies expanding physical capital, human capital, infrastructure, and technology raise labor productivity and shift LRAS and the PPC outward.',
    ],
  },
  {
    unitNumber: 6,
    domainId: 'open-economy-international-trade-finance',
    title: 'Balance of Payments, Foreign Exchange Market, Net Exports, and Capital Flows',
    nodes: [
      { id: 'bop', label: 'Balance of Payments: Current Account + CFA = 0' },
      { id: 'fx', label: 'FX Market (tastes, income, inflation, real r) -> FX rate' },
      { id: 'nx', label: 'Appreciation -> X down, M up -> Net Exports & AD down' },
      { id: 'capflow', label: 'Higher real r -> capital inflow -> currency appreciates' },
    ],
    textEquivalent: [
      'Under floating exchange rates, every Current Account deficit or surplus is offset by an equal and opposite Capital and Financial Account balance.',
      'Relative tastes, incomes, inflation rates, and real interest rates shift currency demand and supply in the foreign exchange market.',
      'Currency appreciation makes domestic exports costlier abroad and imports cheaper at home, reducing net exports and shifting AD leftward.',
      'Higher domestic real interest rates attract foreign financial inflows, appreciating the domestic currency and transmitting policy globally.',
    ],
  },
];

function buildMacroDiagrams(chapters) {
  const edgeLabels = ['drives', 'shapes', 'governs'];
  const diagrams = MACRO_DIAGRAM_SPECS.map((spec, index) => {
    const chapter = chapters[index];
    const nodes = spec.nodes.map((node, nodeIndex) => ({
      id: node.id,
      label: node.label,
      detail: spec.textEquivalent[nodeIndex] || node.label,
    }));
    const edges = [0, 1, 2].map((edgeIndex) => ({
      id: `${nodes[edgeIndex].id}-to-${nodes[edgeIndex + 1].id}`,
      from: nodes[edgeIndex].id,
      to: nodes[edgeIndex + 1].id,
      label: edgeLabels[edgeIndex],
    }));
    return {
      id: `ap-macro-flow-${String(spec.unitNumber).padStart(2, '0')}`,
      chapterId: chapter.id,
      domainId: spec.domainId,
      title: spec.title,
      type: 'optional-concept-flow',
      diagramType: 'directed-concept-flow',
      learnerPurpose: `Trace the Unit ${spec.unitNumber} macroeconomic model flow from core determinants through market equilibrium to aggregate outcomes.`,
      caption: `An original AP Macroeconomics Unit ${spec.unitNumber} concept flow summarizing ${spec.title.toLowerCase()}.`,
      spec: {
        format: 'alloflow-diagram-v1',
        layout: 'left-to-right',
        nodes,
        edges,
        renderingHints: {
          connectorStyle: 'arrow',
          allowHorizontalScroll: true,
          minimumTextSize: 'user-scalable',
        },
      },
      accessibility: {
        essentialVisualContent: false,
        shortAlt: `Four-step AP Macroeconomics Unit ${spec.unitNumber} concept flow: ${nodes.map((n) => n.label).join(' -> ')}.`,
        longDescription: `Read from left to right. ${spec.textEquivalent.join(' ')}`,
        textEquivalent: spec.textEquivalent,
        readingOrder: nodes.map((n) => n.id),
        colorIndependent: true,
        shapeIndependentLabels: true,
        fallbackMode: 'ordered-text-equivalent',
        independentReviewStatus: 'pending',
      },
      unscored: true,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
      expertReviewStatus: 'pending',
      rights: {
        originalSpecification: true,
        officialFigureReproduced: false,
        sourceFigureReproduced: false,
        thirdPartyArtworkIncluded: false,
      },
    };
  });

  const diagramPlacements = MACRO_DIAGRAM_SPECS.map((spec, index) => ({
    id: `ap-macro-placement-${String(spec.unitNumber).padStart(2, '0')}`,
    diagramId: diagrams[index].id,
    chapterId: chapters[index].id,
    sectionId: chapters[index].sections[0].id,
    position: 'after-section-content',
    learnerPurpose: diagrams[index].learnerPurpose,
    fallbackMode: 'diagram-text-equivalent',
    requiredForComprehension: false,
    unscored: true,
    reviewStatus: 'source-reviewed-editorial-pass',
    accessibilityReviewStatus: 'pending-independent-review',
    releaseEligible: false,
  }));

  return { diagrams, diagramPlacements };
}

module.exports = { MACRO_CHAPTER_SPECS, MACRO_DIAGRAM_SPECS, buildMacroDiagrams };
