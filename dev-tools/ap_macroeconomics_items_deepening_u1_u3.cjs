#!/usr/bin/env node
'use strict';

// Additive deepening module for AP Macroeconomics — Units 1-3 (+68 original items).
// Unit 1: +18 (1.1-1.6), Unit 2: +22 (2.1-2.7), Unit 3: +28 (3.1-3.9).
// Includes 16 programmatically verified quantitative Macro routines registered in ap_macroeconomics_blueprint.cjs.

const MACRO_DEEPENING_U1_U3 = [
  // ================= UNIT 1: BASIC ECONOMIC CONCEPTS (+18 items, 1.1-1.6) =================
  {
    unit: 1, topicId: '1.1', practiceId: 'SK1', cognitiveProcess: 'distinguish', difficulty: 'foundational',
    prompt: 'A national parliament debates whether raising highway fuel taxes will reduce gasoline purchases (Statement 1) and whether the government ought to subsidize electric commuter buses (Statement 2). How do economists classify these statements?',
    answer: 'Statement 1 is positive (testable with data); Statement 2 is normative (a value judgment).',
    distractors: [
      'Statement 1 is normative (opinion-based); Statement 2 is positive (empirically testable).',
      'Both statements are purely normative opinions impossible to analyze with economic models.',
      'Both statements are positive laws requiring zero public value judgments or trade-offs.',
    ],
    rationale: 'Positive economics makes objective, falsifiable cause-and-effect predictions testable against empirical data, whereas normative economics prescribes what policymakers "ought" or "should" prioritize based on social values.',
    wrongReasons: [
      'this reverses the two definitions: fuel-tax elasticity is empirically testable (positive), whereas subsidies reflect policy values (normative).',
      'econometric demand studies routinely test how fuel tax hikes alter gasoline volume, making Statement 1 clearly positive.',
      'deciding whether public budgets ought to subsidize buses rests on normative equity and environmental priorities.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'SK1', cognitiveProcess: 'compare', difficulty: 'foundational',
    prompt: 'How does a market economy coordinate the three basic allocation questions ("what, how, and for whom to produce") differently from a centrally planned command economy?',
    answer: 'Decentralized price signals and voluntary exchange allocate goods; command systems rely on state quotas.',
    distractors: [
      'Market economies ban private property while command systems rely strictly on private profit motives.',
      'Command economies use floating stock-exchange prices to set every factory wage automatically.',
      'Market economies eliminate scarcity completely so households never face budget constraints.',
    ],
    rationale: 'In market systems, relative prices convey scarcity and consumer willingness to pay to competing private producers, whereas command economies direct input quotas and output targets through central planning ministries.',
    wrongReasons: [
      'private property rights and profit incentives anchor market economies rather than centrally planned command systems.',
      'command economies replace decentralized market pricing with administrative production directives and fixed official prices.',
      'scarcity persists in every economic system—market, mixed, or command—because productive resources remain finite.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'SK2', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'When a software firm allocates engineers to build a cloud-security module rather than a mobile game, what does macroeconomic analysis identify as the true opportunity cost of the security module?',
    answer: 'The foregone value of the mobile game—the single next-best alternative sacrificed.',
    distractors: [
      'The combined value of every single software idea the firm ever considered in history.',
      'Zero cost as long as the company already owns its desktop computers and office space.',
      'Strictly the office coffee budget spent while engineers drafted security specifications.',
    ],
    rationale: 'Opportunity cost equals the value of the highest-valued foregone alternative—not the sum of every rejected possibility—and applies even to already-owned resources that have productive alternative uses.',
    wrongReasons: [
      'the engineers could have built only one alternative project with those hours, so summing all rejected ideas overstates cost.',
      'self-owned equipment and salaried engineers still carry real opportunity cost whenever diverted from productive alternatives.',
      'minor incidental expenses omit the primary economic sacrifice of foregone output from the next-best engineering project.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'SK4', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'Why is a nation’s Production Possibilities Curve (PPC) between precision microchips and organic wheat typically bowed outward (concave to the origin) rather than a straight diagonal line?',
    answer: 'Specialized inputs are unevenly suited to both goods, creating increasing opportunity costs.',
    distractors: [
      'Labor and farmland transfer seamlessly between chip fabrication and wheat at constant ratios.',
      'Producing more wheat automatically expands semiconductor clean-room capacity simultaneously.',
      'An outward-bowed PPC indicates massive idle unemployment across both economic sectors.',
    ],
    rationale: 'Because fertile loam and clean-room engineers are imperfect substitutes, shifting progressively less-suited resources from wheat into microchips forces larger and larger sacrifices of wheat per extra microchip.',
    wrongReasons: [
      'perfectly adaptable inputs produce a straight-line PPC with constant—not increasing—opportunity costs.',
      'moving along a fixed PPC requires sacrificing one good to produce more of the other rather than expanding both.',
      'idle unemployment appears as a point strictly inside the PPC rather than determining the curve’s bowed shape.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'SK4', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'Economy Alpha devotes 30% of current output to capital goods (machinery and R&D) and 70% to consumer goods, whereas Economy Beta devotes 10% to capital goods and 90% to consumer goods. Assuming identical starting PPCs, what follows over the next decade?',
    answer: 'Alpha’s PPC shifts outward faster, raising future production capacity for both goods.',
    distractors: [
      'Beta’s PPC shifts outward twice as fast because higher consumption builds extra factories.',
      'Alpha’s current PPC shifts inward permanently because capital investment destroys labor skills.',
      'Both economies retain identical PPC positions because investment never alters capital stock.',
    ],
    rationale: 'Choosing a higher capital-goods point along today’s PPC sacrifices immediate consumer comforts to expand physical capital and technology, accelerating outward long-run economic growth (PPC expansion).',
    wrongReasons: [
      'current consumer goods are used up immediately rather than expanding future productive machinery and infrastructure.',
      'building physical capital expands future productive capacity rather than shrinking the economy’s frontier inward.',
      'net capital formation above depreciation is one of the primary engines shifting a nation’s PPC outward over time.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'SK4', cognitiveProcess: 'analyze', difficulty: 'foundational',
    prompt: 'On a country’s Production Possibilities Curve, how does a sudden recession with 11% unemployment appear compared with a severe hurricane that destroys coastal ports and power plants?',
    answer: 'Recession moves production to a point inside the PPC; port destruction shifts the PPC inward.',
    distractors: [
      'Recession shifts the PPC outward while hurricane destruction moves output onto the frontier.',
      'Both events shift the PPC outward because emergency repairs immediately double national wealth.',
      'Both events keep output strictly on the outer boundary with zero lost productive capacity.',
    ],
    rationale: 'Cyclical unemployment underutilizes intact resources (moving from the frontier to an interior inefficient point), whereas physical destruction of capital stock shrinks maximum potential output—shifting the entire PPC inward.',
    wrongReasons: [
      'recessions leave existing factories idle inside an unchanged frontier rather than expanding productive capacity outward.',
      'rebuilding damaged assets replaces lost capital rather than creating net new productive capacity beyond pre-storm levels.',
      'neither idle labor nor destroyed infrastructure permits full-capacity production on the original outer frontier.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'SK3', cognitiveProcess: 'calculate', difficulty: 'moderate',
    prompt: 'Using identical labor hours, Country X can produce either 120 tons of steel or 40 tractors, while Country Y can produce either 80 tons of steel or 40 tractors. What is Country X’s opportunity cost of 1 tractor, and which nation holds comparative advantage in tractors?',
    answer: '3 tons of steel per tractor; Country Y holds comparative advantage in tractors.',
    distractors: [
      '3 tons of steel per tractor; Country X holds comparative advantage in tractors.',
      '0.33 tons of steel per tractor; Country X holds comparative advantage in tractors.',
      '2 tons of steel per tractor; Country Y holds comparative advantage in steel.',
    ],
    rationale: 'In an output table, opp cost = sacrifice / gain: Country X gives up 120 / 40 = 3 tons steel per tractor, while Country Y gives up only 80 / 40 = 2 tons steel per tractor—giving Country Y comparative advantage in tractors and X in steel.',
    wrongReasons: [
      'Country X has a higher opportunity cost for tractors (3 tons vs. 2 tons), so Country Y—not X—holds comparative advantage in tractors.',
      '0.33 tractors per ton of steel computes Country X’s opportunity cost of steel rather than the cost of producing one tractor.',
      '2 tons of steel per tractor is Country Y’s opportunity cost of a tractor, and Y’s lower tractor cost means X specializes in steel.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'SK3', cognitiveProcess: 'calculate', difficulty: 'moderate',
    prompt: 'In an input-hours table, Nation A needs 6 hours per laptop and 2 hours per chair; Nation B needs 8 hours per laptop and 4 hours per chair. What is Nation B’s opportunity cost of 1 laptop, and who has comparative advantage in laptops?',
    answer: '2 chairs per laptop; Nation B holds comparative advantage in laptops.',
    distractors: [
      '2 chairs per laptop; Nation A holds comparative advantage in laptops.',
      '0.5 chairs per laptop; Nation A holds comparative advantage in laptops.',
      '3 chairs per laptop; Nation B holds comparative advantage in chairs.',
    ],
    rationale: 'In an input table ("it goes over" — hours for target divided by hours for alternative): Nation A’s cost of 1 laptop is 6 / 2 = 3 chairs, whereas Nation B’s cost is 8 / 4 = 2 chairs—so Nation B has comparative advantage in laptops despite A’s absolute advantage in both.',
    wrongReasons: [
      'Nation A sacrifices 3 chairs per laptop versus Nation B’s 2 chairs, giving Nation B the lower opportunity cost in laptops.',
      '0.5 laptops per chair inverts the ratio to calculate Nation B’s cost of one chair rather than one laptop.',
      '3 chairs per laptop is Nation A’s laptop cost, and Nation A—not B—holds comparative advantage in chairs (1/3 vs. 1/2 laptop).',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'SK3', cognitiveProcess: 'calculate', difficulty: 'moderate',
    prompt: 'Continuing with Nation A (opp cost = 3 chairs/laptop) and Nation B (opp cost = 2 chairs/laptop), which terms of trade allow BOTH countries to consume outside their domestic PPCs?',
    answer: '1 laptop traded for 2.5 chairs (strictly between 2 and 3 chairs).',
    distractors: [
      '1 laptop traded for 1.5 chairs (below Nation B’s domestic production cost).',
      '1 laptop traded for 3.5 chairs (above Nation A’s domestic production cost).',
      '1 laptop traded for 1.0 chair (benefiting Nation A while hurting Nation B).',
    ],
    rationale: 'Mutually beneficial terms of trade must lie strictly between the two opportunity costs (2 < P < 3): at 2.5 chairs per laptop, Nation B receives more than its 2-chair cost while Nation A pays less than its 3-chair domestic cost.',
    wrongReasons: [
      'at 1.5 chairs per laptop, exporter Nation B would lose 0.5 chairs relative to making chairs domestically and would refuse trade.',
      'at 3.5 chairs per laptop, importer Nation A could build laptops cheaper at home for 3 chairs and would refuse trade.',
      'at 1.0 chair per laptop, Nation B fails to cover its 2-chair opportunity cost and gains nothing from specializing.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'SK4', cognitiveProcess: 'distinguish', difficulty: 'foundational',
    prompt: 'When a sudden frost doubles the retail price of orange juice, shoppers buy fewer cartons of orange juice and buy more apple juice instead. How do economists describe these two market responses?',
    answer: 'A movement up along orange juice demand and a rightward shift of apple juice demand.',
    distractors: [
      'A leftward shift of orange juice demand and a leftward shift of apple juice demand.',
      'A rightward shift of orange juice demand and a movement along apple juice demand.',
      'Simultaneous downward movements along fixed demand curves in both juice markets.',
    ],
    rationale: 'A change in orange juice’s own price causes a decrease in quantity demanded (movement up along its demand curve), while higher price of a substitute shifts the entire demand curve for apple juice rightward.',
    wrongReasons: [
      'an own-price rise moves buyers along the existing orange juice demand curve rather than shifting it, and apple juice demand rises.',
      'higher orange juice prices reduce quantity demanded of orange juice and shift substitute apple juice demand rightward.',
      'the apple juice price did not initiate the shock—the rise in substitute price shifts apple juice’s whole demand curve.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'SK2', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'During a severe recession, average household income drops 8% and consumers buy significantly more generic instant noodles while buying fewer steakhouse dinners. How are these two goods classified?',
    answer: 'Instant noodles are an inferior good; steakhouse dinners are a normal good.',
    distractors: [
      'Instant noodles are a normal good; steakhouse dinners are an inferior good.',
      'Both instant noodles and steakhouse dinners are complementary luxury goods.',
      'Instant noodles and steakhouse dinners are strictly non-economic free goods.',
    ],
    rationale: 'Demand for a normal good moves in the same direction as consumer income (steakhouse dinners fall in recessions), whereas demand for an inferior good rises when income falls (budget staples like instant noodles).',
    wrongReasons: [
      'this reverses the two income-elasticity categories: demand for normal goods falls with lower income, while inferior demand rises.',
      'complements are consumed together (like printers and ink), whereas shoppers substitute away from steaks toward noodles.',
      'both meals require scarce resources and carry positive market prices rather than being free goods.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'SK1', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'Which three microeconomic mechanisms underlie the downward-sloping Law of Demand for a typical consumer good?',
    answer: 'The substitution effect, the income effect, and diminishing marginal utility.',
    distractors: [
      'Increasing marginal returns, binding price floors, and rising producer input costs.',
      'Automatic fiscal stabilizers, open market bond purchases, and reserve ratios.',
      'Comparative advantage, population momentum, and diminishing aggregate supply.',
    ],
    rationale: 'As a good’s price falls, consumers switch toward it from pricier rivals (substitution effect), enjoy greater real purchasing power (income effect), and buy extra units only at lower prices because added satisfaction declines (diminishing marginal utility).',
    wrongReasons: [
      'producer input costs and marginal returns govern supply curves rather than downward-sloping consumer demand.',
      'fiscal stabilizers and monetary tools operate on macro aggregate demand rather than individual market Law of Demand.',
      'comparative advantage governs trade specialization rather than explaining why individual market demand slopes downward.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'SK4', cognitiveProcess: 'apply', difficulty: 'foundational',
    prompt: 'When a major breakthrough cuts the cost of lithium battery cathodes in half while the government simultaneously removes a per-unit manufacturing excise tax on electric bicycles, how does the e-bike supply curve respond?',
    answer: 'Supply shifts rightward (increases) as per-unit production costs fall.',
    distractors: [
      'Supply shifts leftward (decreases) because cheaper parts discourage factory output.',
      'Quantity supplied moves downward along a stationary supply curve without shifting.',
      'Supply becomes perfectly vertical so e-bike producers ignore retail prices entirely.',
    ],
    rationale: 'Lower input prices and lower per-unit taxes both reduce marginal manufacturing costs at every price level, shifting the entire market supply curve rightward and lowering equilibrium price.',
    wrongReasons: [
      'lower component costs and tax relief expand producer profitability, shifting supply rightward rather than leftward.',
      'non-price determinants like input costs and taxes shift the whole supply curve rather than causing a movement along it.',
      'e-bike manufacturers remain responsive to price changes rather than facing an infinitely rigid vertical supply line.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'SK2', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'Farmers can grow either soybeans or corn on the same Midwest acreage. If global corn prices surge 40% while soybean prices stay unchanged, how does the current market supply of soybeans respond?',
    answer: 'Soybean supply shifts leftward as farmers reallocate acreage toward higher-profit corn.',
    distractors: [
      'Soybean supply shifts rightward because higher corn profits leave extra unused tractors.',
      'Soybean demand shifts leftward immediately because cows stop eating soybean meal.',
      'Soybean supply stays completely unchanged since corn and soybeans share no inputs.',
    ],
    rationale: 'Corn and soybeans are substitutes in production sharing identical land and machinery; rising relative profitability in corn pulls acreage out of soybeans, shifting the soybean supply curve leftward.',
    wrongReasons: [
      'higher corn returns incentivize planting more corn and less soy, decreasing—not expanding—soybean supply.',
      'an input-side planting shift operates through farm supply allocation rather than immediately cutting livestock feed demand.',
      'both crops compete directly for the same Midwest farmland, fertilizer, and planting season.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'SK1', cognitiveProcess: 'distinguish', difficulty: 'foundational',
    prompt: 'How does an increase in the retail price of solar inverters affect the solar inverter supply graph differently from a new government per-unit subsidy to inverter manufacturers?',
    answer: 'Higher price moves upward along supply; a per-unit subsidy shifts the supply curve rightward.',
    distractors: [
      'Higher price shifts supply leftward; a per-unit subsidy moves downward along supply.',
      'Both higher retail prices and per-unit subsidies shift the entire supply curve rightward.',
      'Neither retail prices nor production subsidies change quantity supplied in competitive markets.',
    ],
    rationale: 'A change in a good’s own price alters quantity supplied along a fixed curve, whereas non-price cost shifters such as per-unit subsidies lower net marginal cost at every price, shifting the entire supply curve rightward.',
    wrongReasons: [
      'own-price increases move producers up along an existing curve, and subsidies shift supply rightward rather than moving along it.',
      'confusing a movement along supply (own-price change) with a shift of supply (subsidy) is a classic graphical error.',
      'both higher selling prices and production subsidies encourage firms to expand quantity supplied.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'SK3', cognitiveProcess: 'calculate', difficulty: 'moderate',
    prompt: 'A competitive apartment market follows Qd = 140 - 4P and Qs = 20 + 2P (equilibrium P = $20, Q = 60). If city leaders impose a binding price ceiling at P = $15, what market disequilibrium results?',
    answer: 'A persistent shortage of 30 units (Qd = 80 exceeds Qs = 50).',
    distractors: [
      'A persistent surplus of 30 units (Qs = 80 exceeds Qd = 50).',
      'Market equilibrium remains intact at 60 units because $15 is nonbinding.',
      'A persistent shortage of 60 units (Qd = 100 exceeds Qs = 40).',
    ],
    rationale: 'Plugging P = 15 into both equations yields Qd = 140 - 4(15) = 80 and Qs = 20 + 2(15) = 50; since $15 lies below equilibrium $20, the ceiling binds and creates a shortage of 80 - 50 = 30 units.',
    wrongReasons: [
      'a binding price ceiling set below equilibrium stimulates excess demand (shortage) rather than excess supply (surplus).',
      'because $15 lies below the $20 market-clearing price, the ceiling is legally binding and prevents price from rising to clear the market.',
      'evaluating 140 - 60 = 80 and 20 + 30 = 50 yields a 30-unit gap rather than a 60-unit shortage.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'SK4', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'In the market for commercial coffee beans, consumer preference for specialty coffee rises (demand shifts right) at the exact same time a severe frost ruins harvests (supply shifts left). What happens to equilibrium price and quantity?',
    answer: 'Equilibrium price unambiguously rises; equilibrium quantity is indeterminate.',
    distractors: [
      'Equilibrium quantity unambiguously rises; equilibrium price is indeterminate.',
      'Both equilibrium price and equilibrium quantity unambiguously fall together.',
      'Equilibrium price unambiguously falls; equilibrium quantity unambiguously rises.',
    ],
    rationale: 'Both a rightward demand shift and a leftward supply shift push equilibrium price upward, so price definitely rises—whereas higher demand pulls quantity up while lower supply pulls quantity down, making net quantity indeterminate without knowing shift magnitudes.',
    wrongReasons: [
      'demand and supply move quantity in opposite directions here, so quantity—not price—is the indeterminate variable.',
      'higher demand and scarcer supply push price sharply upward rather than lowering equilibrium price.',
      'scarcer harvests paired with stronger buyer demand cannot push market price downward.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'SK4', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'If both demand AND supply for home solar panels shift rightward simultaneously as buyers seek lower bills and panel manufacturing scales up, what is the definite equilibrium outcome?',
    answer: 'Equilibrium quantity unambiguously rises; equilibrium price is indeterminate.',
    distractors: [
      'Equilibrium price unambiguously rises; equilibrium quantity is indeterminate.',
      'Equilibrium quantity unambiguously falls; equilibrium price unambiguously rises.',
      'Both equilibrium price and equilibrium quantity remain frozen at prior values.',
    ],
    rationale: 'Rightward shifts of both curves reinforce each other to expand equilibrium quantity unambiguously, while stronger demand pressures price upward and expanded supply pressures price downward—leaving net price change indeterminate.',
    wrongReasons: [
      'expanding supply offsets upward demand pressure on price, making price indeterminate while quantity definitely increases.',
      'both curves shifting right expand quantity traded rather than shrinking equilibrium quantity.',
      'simultaneous rightward shifts move the intersection definitively to a larger equilibrium quantity.',
    ],
  },

  // ================= UNIT 2: ECONOMIC INDICATORS AND THE BUSINESS CYCLE (+22 items, 2.1-2.7) =================
  {
    unit: 2, topicId: '2.1', practiceId: 'SK3', cognitiveProcess: 'calculate', difficulty: 'foundational',
    prompt: 'National income accounts report Consumption C = $1,200B, Gross Private Domestic Investment I = $350B, Government Purchases G = $400B, Exports X = $180B, Imports M = $230B, and Social Security transfers = $210B. What is expenditure-approach GDP?',
    answer: '$1,900 billion in gross domestic product.',
    distractors: [
      '$2,110 billion in gross domestic product.',
      '$2,360 billion in gross domestic product.',
      '$1,950 billion in gross domestic product.',
    ],
    rationale: 'Expenditure GDP = C + I + G + (X - M) = 1,200 + 350 + 400 + (180 - 230) = 1,950 - 50 = $1,900B; transfer payments ($210B) are excluded because no new current good or service is produced in exchange.',
    wrongReasons: [
      '$2,110 billion mistakenly adds $210 billion of government transfer payments, which are excluded from GDP accounting.',
      '$2,360 billion adds imports (+230) instead of subtracting imports (-230) inside net exports (X - M).',
      '$1,950 billion sums C + I + G while ignoring the -$50 billion net-export trade deficit.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'SK1', cognitiveProcess: 'classify', difficulty: 'moderate',
    prompt: 'Which transaction is counted inside the current year’s U.S. Gross Domestic Product under the expenditure approach?',
    answer: 'A newly constructed warehouse built in Ohio and added to a logistics firm’s capital stock.',
    distractors: [
      'The purchase of 500 existing shares of a technology corporation on the stock exchange.',
      'A homeowner selling a 1998 used sedan directly to a college neighbor for cash.',
      'A bakery buying bulk flour from a domestic mill to bake loaves sold later that week.',
    ],
    rationale: 'New business structures, equipment, and unsold inventory changes count under Gross Private Domestic Investment (I), whereas financial assets, secondhand sales, and intermediate inputs are excluded to prevent double counting.',
    wrongReasons: [
      'buying existing corporate stock transfers financial ownership without producing any newly manufactured good or service.',
      'secondhand vehicle sales were already counted in the original year of manufacture (only dealer brokerage services count).',
      'flour used to make retail bread is an intermediate good whose value is captured inside the final loaf price.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'SK2', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'A domestic automaker manufactures $60 million of SUVs in December that remain unsold on dealership lots on December 31. How are those unsold vehicles recorded in that year’s GDP?',
    answer: 'As positive inventory investment inside Gross Private Domestic Investment (I) that year.',
    distractors: [
      'Excluded completely from GDP until retail households drive them off dealership lots.',
      'Subtracted from Government Purchases (G) as a negative national income penalty.',
      'Double-counted inside both Consumption (C) and Net Exports (X - M) immediately.',
    ],
    rationale: 'GDP measures current-year production regardless of when final sale occurs: newly produced unsold goods enter Investment (I) as positive inventory change, and when sold next year, C rises while inventory I falls by the same amount.',
    wrongReasons: [
      'omitting unsold current-year production would understate that year’s true domestic output and distort next year’s GDP.',
      'private dealership inventories belong to private investment (I) rather than government spending (G).',
      'unsold domestic vehicles are neither household consumption nor foreign exports while sitting on domestic lots.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'SK2', cognitiveProcess: 'evaluate', difficulty: 'foundational',
    prompt: 'Country M and Country N report identical real GDP per capita ($38,000), yet Country M features a 35-hour workweek and clean waterways while Country N requires 55-hour workweeks and spends billions cleaning toxic industrial spills. What limitation of GDP does this highlight?',
    answer: 'GDP omits leisure, unpaid care, and pollution while counting cleanup outlays positively.',
    distractors: [
      'GDP automatically deducts air pollution and lost leisure hours from every quarterly release.',
      'Real GDP per capita measures strictly median household happiness rather than market output.',
      'GDP excludes all hospital care and environmental cleanup contractors from national accounts.',
    ],
    rationale: 'Because GDP tallies formal market transactions only, it ignores unpaid household work, leisure, income inequality, and ecosystem depletion—and even rises when society spends money repairing pollution or disaster damage.',
    wrongReasons: [
      'standard GDP accounts make no subtraction for environmental damage or lost leisure time.',
      'GDP measures aggregate market production per person rather than direct psychological well-being or equity.',
      'paid disaster repairs and medical bills actually add to formal GDP even though they restore rather than expand welfare.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'SK1', cognitiveProcess: 'explain', difficulty: 'foundational',
    prompt: 'If a parent leaves a paid job as a daycare manager ($55,000/year) to care full-time for her own children at home without market pay, what happens to measured GDP?',
    answer: 'Measured GDP falls even though valuable childcare services are still being performed.',
    distractors: [
      'Measured GDP rises by $55,000 because home childcare is imputed at double market wages.',
      'Measured GDP stays identical because BLS tracks unpaid family chores inside Consumption.',
      'Measured GDP drops to zero because household production cancels industrial output.',
    ],
    rationale: 'Official GDP captures market-traded services while omitting nonmarket household production—meaning shifting identical childcare from a paid center into unpaid home care reduces measured GDP without eliminating actual care.',
    wrongReasons: [
      'unpaid parenting and housework are not imputed into official GDP accounts, so measured output declines.',
      'official consumption counts market purchases rather than unpaid domestic tasks performed for one’s own family.',
      'leaving one paid role reduces GDP by that foregone market output rather than zeroing out national production.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'SK2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'Why does ignoring the informal (underground) cash economy distort real GDP per capita comparisons between a heavily formalized economy and a developing nation with widespread cash street markets?',
    answer: 'Official GDP understates actual goods and livelihoods produced outside formal tax records.',
    distractors: [
      'Informal cash markets are counted twice inside official government tax receipts.',
      'Developing economies produce zero food or services unless processed through stock exchanges.',
      'Underground cash trade automatically inflates official nominal GDP above true output.',
    ],
    rationale: 'Because informal agricultural bartering, unlicensed home repairs, and cash street vending bypass tax filings, official GDP underreports true material living standards in economies with large informal sectors.',
    wrongReasons: [
      'unreported cash transactions escape official tax records rather than being double-counted in national accounts.',
      'substantial real food, transport, and repair output occurs daily across informal cash economies.',
      'omitting unrecorded informal output causes official GDP to underestimate—not overestimate—actual production.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'SK3', cognitiveProcess: 'calculate', difficulty: 'foundational',
    prompt: 'A national household labor survey counts 141 million employed workers, 9 million actively job-seeking unemployed workers, and 50 million working-age adults not in the labor force. What is the official unemployment rate?',
    answer: '6.0 percent of the civilian labor force.',
    distractors: [
      '4.5 percent of the civilian labor force.',
      '6.4 percent of the civilian labor force.',
      '29.5 percent of the civilian labor force.',
    ],
    rationale: 'The civilian labor force equals employed + unemployed = 141M + 9M = 150M; dividing unemployed by labor force gives (9 / 150) × 100 = 6.0 percent.',
    wrongReasons: [
      '4.5 percent divides unemployed (9M) by the entire 200M working-age adult population rather than the 150M labor force.',
      '6.4 percent divides unemployed (9M) by employed workers (141M) instead of total labor force (150M).',
      '29.5 percent wrongly counts all 50 million retirees, students, and homemakers as officially unemployed.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'SK3', cognitiveProcess: 'calculate', difficulty: 'foundational',
    prompt: 'Using the same labor survey (141 million employed, 9 million unemployed, 50 million working-age adults not in the labor force), what is the Labor Force Participation Rate (LFPR)?',
    answer: '75.0 percent of the working-age population.',
    distractors: [
      '70.5 percent of the working-age population.',
      '94.0 percent of the working-age population.',
      '25.0 percent of the working-age population.',
    ],
    rationale: 'LFPR = (Labor Force / Working-Age Adult Population) × 100 = (150M / 200M) × 100 = 75.0 percent—measuring the share of eligible adults either working or actively seeking employment.',
    wrongReasons: [
      '70.5 percent computes the employment-to-population ratio (141 / 200), omitting the 9 million unemployed labor-force participants.',
      '94.0 percent measures the employed share of the labor force (141 / 150) rather than participation among all 200M adults.',
      '25.0 percent calculates the share of adults outside the labor force (50 / 200) instead of inside it.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'SK2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'During a protracted downturn, 500,000 unemployed workers stop actively searching for jobs and become discouraged workers, while total employment stays unchanged. How do the official unemployment rate and LFPR change?',
    answer: 'Both the official unemployment rate and the labor force participation rate decrease.',
    distractors: [
      'The official unemployment rate rises sharply while the labor force participation rate stays fixed.',
      'Both the official unemployment rate and the labor force participation rate increase together.',
      'Neither statistic moves because discouraged workers remain counted as officially unemployed.',
    ],
    rationale: 'Because discouraged workers drop out of both the numerator (unemployed) and denominator (labor force), the official U-3 unemployment rate falls artificially—making a decline in LFPR essential to diagnose hidden labor slack.',
    wrongReasons: [
      'dropping out of active search removes workers from the official unemployed count, pushing U-3 down rather than up.',
      'leaving the labor force lowers both the participation rate and the official unemployment percentage simultaneously.',
      'headline U-3 statistics require active job search within the prior four weeks, excluding discouraged workers.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'SK3', cognitiveProcess: 'calculate', difficulty: 'foundational',
    prompt: 'A country’s Consumer Price Index (CPI) rises from 160 in Year 1 to 172 in Year 2. What is the annual CPI inflation rate between Year 1 and Year 2?',
    answer: '7.5 percent annual CPI inflation.',
    distractors: [
      '12.0 percent annual CPI inflation.',
      '7.0 percent annual CPI inflation.',
      '6.5 percent annual CPI inflation.',
    ],
    rationale: 'Computing annual CPI inflation via ((CPI2 - CPI1) / CPI1) × 100 yields ((172 - 160) / 160) × 100 = (12 / 160) × 100 = 7.5 percent over the year.',
    wrongReasons: [
      '12.0 percent simply subtracts the two index numbers (172 - 160) without dividing by the Year-1 base index of 160.',
      '7.0 percent divides the 12-point rise by Year 2’s 172 (~6.98%) instead of the starting Year-1 index 160.',
      '6.5 percent understates the 12 / 160 percentage change by miscomputing the base fraction.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'SK1', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'Why does a fixed-basket Consumer Price Index (CPI) tend to slightly overstate true changes in the cost of living compared with chained price measures?',
    answer: 'Fixed baskets miss consumer substitution toward cheaper goods, quality gains, and newly invented items.',
    distractors: [
      'CPI tracks strictly exported industrial jet turbines while ignoring groceries and rent.',
      'Fixed baskets automatically drop every item whose price rises by more than two percent.',
      'CPI measures deflation exclusively and can never register a positive annual inflation rate.',
    ],
    rationale: 'When beef spikes in price, shoppers shift toward poultry (substitution bias); CPI’s fixed quantities also lag in reflecting smartphone quality improvements and discount retail outlets—causing slight upward bias.',
    wrongReasons: [
      'CPI specifically tracks typical urban household consumer purchases (housing, food, energy, medical care), not jet exports.',
      'fixed-basket CPI retains items whose prices rise—its rigidity is precisely what creates upward substitution bias.',
      'CPI regularly records positive inflation whenever average household market-basket prices climb.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'SK1', cognitiveProcess: 'distinguish', difficulty: 'foundational',
    prompt: 'How does disinflation differ fundamentally from deflation in macroeconomic price-level data?',
    answer: 'Disinflation is a slower positive inflation rate; deflation is a negative inflation rate (falling price level).',
    distractors: [
      'Disinflation means average prices are dropping rapidly; deflation means prices rise 2% yearly.',
      'Both terms describe hyperinflation exceeding fifty percent price increases every month.',
      'Disinflation occurs strictly during wartime booms while deflation happens only in base years.',
    ],
    rationale: 'If annual inflation slows from 7% to 3%, the price level is still rising at a slower pace (disinflation); only when inflation drops below 0% (e.g., -2%) is the aggregate price level actually falling (deflation).',
    wrongReasons: [
      'this reverses the two concepts: falling prices define deflation, whereas slower positive inflation defines disinflation.',
      'hyperinflation represents extreme runaway price rises—opposite both disinflationary moderation and deflation.',
      'both disinflation and deflation can arise across different phases of monetary tightening or deep recessions.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'SK2', cognitiveProcess: 'compare', difficulty: 'moderate',
    prompt: 'If the retail price of imported Japanese motorcycles jumps 20% while domestic U.S. goods stay flat, how do the U.S. CPI and the U.S. GDP Deflator respond?',
    answer: 'The U.S. CPI rises immediately; the U.S. GDP Deflator stays unchanged.',
    distractors: [
      'The U.S. GDP Deflator rises sharply while the U.S. CPI remains completely unchanged.',
      'Both the U.S. CPI and U.S. GDP Deflator fall sharply because imports lower prices.',
      'Neither index changes unless Congress passes a new statutory federal income tax.',
    ],
    rationale: 'CPI includes imported consumer goods bought by domestic households, whereas the GDP Deflator covers strictly domestically produced goods and services (including capital goods and government output, excluding imports).',
    wrongReasons: [
      'the GDP Deflator tracks strictly domestic production and therefore excludes price spikes in foreign-built motorcycles.',
      'higher consumer import prices push the household market-basket CPI upward rather than downward.',
      'price indices reflect actual observed market prices independently of federal income-tax legislation.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'SK3', cognitiveProcess: 'calculate', difficulty: 'foundational',
    prompt: 'A hospital nurse receives a 5.5% nominal annual wage raise during a year in which consumer price inflation averages 3.5%. Approximately how much did her real purchasing-power wage change?',
    answer: 'Increased by approximately 2.0 percent in real terms.',
    distractors: [
      'Increased by approximately 9.0 percent in real terms.',
      'Decreased by approximately 2.0 percent in real terms.',
      'Increased by approximately 5.5 percent in real terms.',
    ],
    rationale: 'Using the Fisher approximation (%Δ real wage ≈ %Δ nominal wage - inflation): 5.5% - 3.5% = +2.0% real purchasing-power gain.',
    wrongReasons: [
      '9.0 percent adds inflation to nominal wage growth instead of subtracting purchasing-power erosion.',
      '-2.0 percent subtracts nominal wage growth from inflation, reversing the direction of real purchasing power.',
      '5.5 percent reports raw nominal pay growth without adjusting for the 3.5% rise in consumer prices.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'SK2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'Suppose inflation unexpectedly surges from 2% to 7% for three years. Who gains and who loses on existing fixed-rate 5% nominal home mortgages?',
    answer: 'Fixed-rate borrowers gain (repaying in cheaper dollars); mortgage lenders lose real return.',
    distractors: [
      'Mortgage lenders gain real return while fixed-rate homeowners lose purchasing power.',
      'Both fixed-rate borrowers and mortgage banks gain identical 5% real interest bonuses.',
      'Unexpected inflation never redistributes real wealth between debtors and fixed creditors.',
    ],
    rationale: 'Unanticipated inflation lowers the realized real interest rate (5% - 7% = -2%), allowing borrowers with fixed nominal payments to repay debt with dollars of reduced purchasing power at creditors’ expense.',
    wrongReasons: [
      'unexpected inflation shrinks real returns earned by fixed-rate lenders rather than benefiting them.',
      'a fixed nominal contract is a zero-sum transfer with respect to inflation surprises—one side’s real gain is the other’s loss.',
      'arbitrary wealth redistribution between fixed-rate borrowers, lenders, and fixed-income savers is a central cost of unanticipated inflation.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'SK1', cognitiveProcess: 'identify', difficulty: 'foundational',
    prompt: 'During high inflation, restaurants pay frequently to reprint menus and families make extra trips to banks to keep less cash idle. What names do macroeconomists give these two resource costs of inflation?',
    answer: 'Menu costs (repricing expenses) and shoe-leather costs (effort to minimize cash holdings).',
    distractors: [
      'Unit-of-account dividends and structural crowding-in bonuses across retail sectors.',
      'Automatic fiscal stabilizers and comparative-advantage specialization savings.',
      'Cyclical unemployment cushions and real-balance wealth windfalls.',
    ],
    rationale: 'Even anticipated inflation imposes real resource losses: firms burn labor updating price tags/catalogs (menu costs), households waste time shifting funds out of depreciating cash (shoe-leather costs), and tax brackets or accounting signals distort (unit-of-account costs).',
    wrongReasons: [
      'high inflation degrades money’s unit-of-account reliability rather than generating dividends or crowding-in bonuses.',
      'automatic stabilizers and comparative advantage are fiscal and trade principles unrelated to cash-holding or repricing waste.',
      'high inflation erodes cash purchasing power rather than creating real-balance wealth windfalls.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'SK3', cognitiveProcess: 'calculate', difficulty: 'foundational',
    prompt: 'In Year 3, an economy records Nominal GDP of $2,760 billion and Real GDP (in Year-1 base dollars) of $2,400 billion. What is the Year-3 GDP Deflator?',
    answer: '115 (indicating a 15 percent cumulative price-level rise since the base year).',
    distractors: [
      '87 (indicating a 13 percent cumulative price-level drop since the base year).',
      '136 (indicating a 36 percent cumulative price-level rise since the base year).',
      '1150 (multiplying the nominal-to-real ratio by 1,000 instead of 100).',
    ],
    rationale: 'GDP Deflator = (Nominal GDP / Real GDP) × 100 = (2,760 / 2,400) × 100 = 1.15 × 100 = 115, showing aggregate domestic prices are 15% above the base-year index of 100.',
    wrongReasons: [
      '87 inverts the formula (Real / Nominal × 100), falsely implying deflation when nominal exceeds real GDP.',
      '136 miscomputes the percentage gap using raw dollar difference ($360B) rather than dividing by $2,400B.',
      '1150 multiplies by 1,000 instead of the standard base-100 index scaling factor.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'SK3', cognitiveProcess: 'calculate', difficulty: 'foundational',
    prompt: 'If a nation’s Nominal GDP reaches $3,900 billion in a year when its GDP Deflator stands at 130, what is its Real GDP?',
    answer: '$3,000 billion in constant base-year dollars.',
    distractors: [
      '$5,070 billion in constant base-year dollars.',
      '$3,770 billion in constant base-year dollars.',
      '$3,000 million in constant base-year dollars.',
    ],
    rationale: 'Rearranging the deflator formula gives Real GDP = (Nominal GDP / GDP Deflator) × 100 = (3,900 / 130) × 100 = 30 × 100 = $3,000 billion.',
    wrongReasons: [
      '$5,070 billion multiplies Nominal GDP by 1.30 instead of dividing out the 30% cumulative price inflation.',
      '$3,770 billion subtracts the 130 index directly from $3,900 billion rather than dividing by 1.30.',
      '$3,000 million drops three orders of magnitude by switching billions into millions.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'SK2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'Suppose Nominal GDP increases by 6% over one year while the GDP Deflator increases by 8% over the same year. What happened to Real GDP?',
    answer: 'Real GDP decreased by approximately 2 percent despite rising nominal dollar output.',
    distractors: [
      'Real GDP increased by approximately 14 percent as prices and output surged together.',
      'Real GDP increased by approximately 2 percent because nominal output always mirrors real growth.',
      'Real GDP remained strictly unchanged whenever nominal GDP exceeds zero.',
    ],
    rationale: 'Using %Δ Nominal GDP ≈ %Δ Real GDP + %Δ Price Level: 6% ≈ %Δ Real GDP + 8%, so %Δ Real GDP ≈ -2%—showing why nominal growth alone can mask an actual contraction in physical output.',
    wrongReasons: [
      'adding 6% and 8% counts inflation as extra physical output instead of subtracting price rises from nominal growth.',
      'because prices rose faster (8%) than nominal spending (6%), physical real production actually shrank by roughly 2%.',
      'real GDP moves independently of the sign of nominal GDP whenever inflation differs from nominal growth.',
    ],
  },
  {
    unit: 2, topicId: '2.7', practiceId: 'SK2', cognitiveProcess: 'analyze', difficulty: 'foundational',
    prompt: 'When an economy is operating at an inflationary peak above potential real GDP (Y > Yf), how does its actual unemployment rate compare with the Natural Rate of Unemployment (NRU)?',
    answer: 'Actual unemployment is below the NRU because cyclical unemployment is negative (tight labor market).',
    distractors: [
      'Actual unemployment equals strictly zero percent because frictional job search disappears.',
      'Actual unemployment is far above the NRU due to surging structural layoffs.',
      'Actual unemployment always remains identical to the NRU across every business-cycle phase.',
    ],
    rationale: 'At potential output (Yf), actual unemployment equals the NRU (frictional + structural, zero cyclical); during an overheated expansion above Yf, intense hiring temporarily pushes actual unemployment below the NRU.',
    wrongReasons: [
      'frictional and structural unemployment persist even in tight booms, keeping actual unemployment above zero percent.',
      'unemployment rising well above the NRU defines a recessionary trough (Y < Yf) rather than an inflationary peak.',
      'actual unemployment fluctuates above the NRU in recessions and below the NRU during overheated expansions.',
    ],
  },
  {
    unit: 2, topicId: '2.7', practiceId: 'SK1', cognitiveProcess: 'sequence', difficulty: 'foundational',
    prompt: 'Across a standard macroeconomic business cycle, what sequence of phases traces one complete wave from an upper turning point back to the next upper turning point?',
    answer: 'Peak -> contraction (recession) -> trough -> expansion (recovery) -> next peak.',
    distractors: [
      'Trough -> contraction -> peak -> depression -> permanent deflationary collapse.',
      'Peak -> expansion -> trough -> contraction -> falling potential output trend.',
      'Expansion -> trough -> peak -> hyperinflation -> stationary zero growth.',
    ],
    rationale: 'Short-run real GDP oscillates around the upward-sloping long-run growth trend: declining from a peak through contraction to a trough, then climbing through expansion to a new peak.',
    wrongReasons: [
      'contraction precedes a trough rather than following it, and business cycles recover through expansions rather than endless collapse.',
      'expansion climbs upward from a trough toward a peak rather than descending from a peak to a trough.',
      'troughs sit at the bottom of contractions rather than immediately following expansions.',
    ],
  },
  {
    unit: 2, topicId: '2.7', practiceId: 'SK2', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'Why does the Natural Rate of Unemployment (NRU) stay positive (typically ~4%–5% in the U.S.) even when an economy operates at full employment on its LRAS curve?',
    answer: 'Frictional job transitions and structural skill/geographic mismatches persist in dynamic economies.',
    distractors: [
      'Cyclical recession layoffs remain permanently elevated at 4%–5% during full employment.',
      'Full employment means 100% of retired seniors and toddlers are working forty-hour weeks.',
      'Minimum-wage laws prohibit employers from ever hiring more than 95% of factory workers.',
    ],
    rationale: 'Full employment corresponds to zero cyclical unemployment—not zero total unemployment—because healthy economies always include workers between jobs (frictional) and industries evolving technologically (structural).',
    wrongReasons: [
      'by definition, cyclical unemployment equals zero when the economy produces at full-employment potential output.',
      'children and retirees lie outside the civilian labor force and are never counted in unemployment statistics.',
      'frictional turnover and ongoing technological skill shifts—not a 95% hiring cap—account for the natural rate.',
    ],
  },

  // ================= UNIT 3: NATIONAL INCOME AND PRICE DETERMINATION (+28 items, 3.1-3.9) =================
  {
    unit: 3, topicId: '3.1', practiceId: 'SK1', cognitiveProcess: 'explain', difficulty: 'foundational',
    prompt: 'Which three macroeconomic channels explain why the Aggregate Demand (AD) curve slopes downward as the aggregate price level falls?',
    answer: 'The real-wealth effect, the interest-rate effect, and the exchange-rate (net-export) effect.',
    distractors: [
      'The substitution effect among single brands, sticky wages, and vertical LRAS limits.',
      'Menu costs, comparative advantage, and diminishing marginal physical returns.',
      'Required reserve ratios, structural unemployment, and constant velocity of money.',
    ],
    rationale: 'A lower aggregate price level boosts the real value of household money balances (wealth effect), reduces money demand to lower interest rates and spur investment (interest-rate effect), and makes domestic exports cheaper abroad (exchange-rate effect).',
    wrongReasons: [
      'individual-good substitution applies to micro demand curves (where other prices stay fixed), not the economy-wide price level.',
      'menu costs and diminishing marginal returns explain supply-side pricing rather than downward-sloping Aggregate Demand.',
      'reserve ratios and structural unemployment do not explain the inverse slope between aggregate price level and real GDP demanded.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'SK4', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'If a major trading partner enters a deep recession (cutting orders for domestic exports) while domestic consumer confidence also plunges, how does the Aggregate Demand curve shift?',
    answer: 'AD shifts leftward because both net exports (X - M) and consumption (C) decline.',
    distractors: [
      'AD shifts rightward because falling exports automatically double domestic household spending.',
      'Real GDP moves upward along a fixed AD curve without any curve shift.',
      'LRAS shifts leftward immediately while AD stays strictly anchored in place.',
    ],
    rationale: 'Non-price-level drops in C, I, G, or X - M shift the entire AD curve leftward at every price level, reducing short-run real output and putting downward pressure on the price level.',
    wrongReasons: [
      'weaker foreign export demand and pessimistic domestic consumers both contract—not expand—aggregate spending.',
      'only an own-price-level change causes movement along AD; confidence and foreign income shocks shift the entire curve.',
      'foreign recessions and consumer pessimism operate directly on spending components (AD) rather than physical LRAS capacity.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'SK2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'How does an increase in expected future corporate profitability paired with a business investment tax credit affect Aggregate Demand in the short run?',
    answer: 'AD shifts rightward as firms expand planned Gross Private Domestic Investment (I).',
    distractors: [
      'AD shifts leftward because business investment tax credits shrink household consumption.',
      'SRAS shifts leftward because new machinery raises per-unit manufacturing energy prices.',
      'Neither AD nor SRAS moves because corporate investment is excluded from GDP.',
    ],
    rationale: 'Higher expected returns and tax credits boost desired capital spending (I), shifting AD rightward immediately (and expanding physical capital over the long run to shift LRAS rightward too).',
    wrongReasons: [
      'business investment incentives stimulate—not contract—autonomous investment expenditure and Aggregate Demand.',
      'modernizing machinery lowers per-unit costs over time rather than shifting SRAS leftward.',
      'Gross Private Domestic Investment (I) is a major direct component of Aggregate Demand (C + I + G + X - M).',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'SK3', cognitiveProcess: 'calculate', difficulty: 'foundational',
    prompt: 'In an economy with Marginal Propensity to Consume (MPC) = 0.75 and no crowding out or price-level rise, Congress increases direct infrastructure spending by $30 billion. What is the maximum total shift in Aggregate Demand?',
    answer: '+$120 billion rightward shift in Aggregate Demand.',
    distractors: [
      '+$90 billion rightward shift in Aggregate Demand.',
      '+$30 billion rightward shift in Aggregate Demand.',
      '+$150 billion rightward shift in Aggregate Demand.',
    ],
    rationale: 'Spending multiplier = 1 / (1 - MPC) = 1 / 0.25 = 4; multiplying initial new spending ($30B) by 4 yields a +$120 billion maximum rightward shift in AD.',
    wrongReasons: [
      '+$90 billion applies the tax multiplier magnitude (3 × $30B) instead of the larger direct spending multiplier (4).',
      '+$30 billion counts only the first round of government construction spending while ignoring induced consumption rounds.',
      '+$150 billion uses a multiplier of 5 (corresponding to MPC = 0.80) rather than 4 for MPC = 0.75.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'SK3', cognitiveProcess: 'calculate', difficulty: 'moderate',
    prompt: 'If households spend 80 cents of every additional disposable dollar (MPC = 0.80), what is the maximum total shift in Aggregate Demand from a $25 billion lump-sum personal income tax cut?',
    answer: '+$100 billion rightward shift in Aggregate Demand.',
    distractors: [
      '+$125 billion rightward shift in Aggregate Demand.',
      '-$100 billion leftward shift in Aggregate Demand.',
      '+$20 billion rightward shift in Aggregate Demand.',
    ],
    rationale: 'Tax multiplier = -MPC / (1 - MPC) = -0.80 / 0.20 = -4; multiplying a -$25B tax change by -4 yields (-4) × (-$25B) = +$100 billion rightward AD shift (smaller than a $25B G hike because households save 20% of the first round).',
    wrongReasons: [
      '+$125 billion uses the direct spending multiplier (5 × $25B), ignoring that households save $5B of the initial $25B tax cut.',
      '-$100 billion gets the sign backward—cutting taxes boosts disposable income and shifts AD rightward, not leftward.',
      '+$20 billion captures only the first-round induced consumption (0.80 × $25B) without subsequent multiplier rounds.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'SK2', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'Why is the simple autonomous spending multiplier smaller in real-world open economies than the textbook closed-economy formula 1 / (1 - MPC)?',
    answer: 'Income taxes, spending on imports, and rising prices/interest rates leak spending out each round.',
    distractors: [
      'Households spend more than 100% of every new dollar strictly on domestic goods.',
      'Banks refuse to accept payroll checks whenever MPC falls below 0.90.',
      'The tax multiplier always exceeds the direct government spending multiplier in magnitude.',
    ],
    rationale: 'Every additional dollar of income faces marginal income taxes and import leakages (marginal propensity to import), and upward-sloping SRAS plus higher interest rates further dampen real multiplied output.',
    wrongReasons: [
      'spending over 100% domestically would enlarge—not shrink—the multiplier; real-world leakages reduce each round’s re-spending.',
      'commercial banks process payroll deposits routinely regardless of household saving ratios.',
      'direct spending multiplier 1/MPS always exceeds tax multiplier |-MPC/MPS| by exactly 1 because first-round G is 100% spent.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'SK2', cognitiveProcess: 'explain', difficulty: 'foundational',
    prompt: 'If households decide to save a larger fraction of each extra dollar of income (MPS rises from 0.20 to 0.25), how do MPC and the spending multiplier change?',
    answer: 'MPC falls from 0.80 to 0.75, and the spending multiplier drops from 5 to 4.',
    distractors: [
      'MPC rises from 0.80 to 0.85, and the spending multiplier jumps from 5 to 6.',
      'MPC stays fixed at 0.80 because MPC and MPS are mathematically unrelated.',
      'MPC falls to 0.75 while the spending multiplier rises from 4 to 5.',
    ],
    rationale: 'Because every extra disposable dollar is either consumed or saved (MPC + MPS = 1), raising MPS to 0.25 cuts MPC to 0.75 and lowers the spending multiplier (1 / MPS) from 1/0.20 = 5 down to 1/0.25 = 4.',
    wrongReasons: [
      'MPC and MPS move inversely because they must sum to 1.0, so higher saving lowers both MPC and the multiplier.',
      'by identity MPC + MPS = 1, directly tying any change in saving propensity to consumption propensity.',
      'higher saving drains more spending per round, shrinking—not enlarging—the spending multiplier.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'SK1', cognitiveProcess: 'explain', difficulty: 'foundational',
    prompt: 'Why does the Short-Run Aggregate Supply (SRAS) curve slope upward from left to right?',
    answer: 'Nominal wages and input contracts stay sticky in the short run, so higher output prices boost profit margins.',
    distractors: [
      'Nominal wages adjust upward instantaneously every morning to match output price changes.',
      'Firms cut real production whenever selling prices rise above fixed labor costs.',
      'Higher price levels immediately expand the nation’s supply of farmland and oil reserves.',
    ],
    rationale: 'Because labor union contracts, salaries, and supplier leases remain fixed in the short run, a higher aggregate price level raises firm revenue relative to sticky per-unit costs—incentivizing greater short-run real output.',
    wrongReasons: [
      'instantaneous wage adjustment eliminates real profit gains and produces a vertical Long-Run Aggregate Supply curve.',
      'wider profit margins between rising output prices and sticky input wages incentivize higher—not lower—output.',
      'price-level changes alter short-run profitability along SRAS without creating new natural land or oil deposits.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'SK4', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'When an unexpected spike in global natural-gas and diesel fuel prices raises freight and electricity expenses economy-wide, how does the SRAS curve shift?',
    answer: 'SRAS shifts leftward, creating stagflation (higher price level and lower real GDP).',
    distractors: [
      'SRAS shifts rightward, lowering the price level while expanding real GDP rapidly.',
      'AD shifts rightward as higher energy bills make factories produce twice as cheaply.',
      'Real GDP moves upward along a stationary SRAS curve with zero cost shift.',
    ],
    rationale: 'Higher economy-wide energy input costs raise per-unit production expenses at every price level, shifting SRAS leftward and generating cost-push inflation alongside rising unemployment (stagflation).',
    wrongReasons: [
      'a rightward SRAS shift comes from falling input costs or productivity breakthroughs—opposite an energy-cost surge.',
      'higher energy costs squeeze supply-side margins rather than expanding Aggregate Demand rightward.',
      'input-price shocks shift the entire SRAS curve rather than causing a movement along a fixed curve.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'SK2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'If workers and employers suddenly revise expected future inflation upward from 2% to 6% during annual contract negotiations, what happens to the SRAS curve?',
    answer: 'SRAS shifts leftward as higher negotiated nominal wages raise per-unit production costs.',
    distractors: [
      'SRAS shifts rightward because workers accept lower nominal wages when expecting high inflation.',
      'LRAS shifts leftward permanently even though labor skills and capital stock stay intact.',
      'SRAS stays fixed until the government cuts income tax rates to zero.',
    ],
    rationale: 'Higher inflation expectations prompt workers to demand larger nominal wage hikes to preserve real pay, pushing firms’ unit costs up at every output level and shifting SRAS leftward.',
    wrongReasons: [
      'workers demand higher—not lower—nominal pay when expecting faster inflation to erode purchasing power.',
      'changing nominal wage expectations alters short-run SRAS without destroying physical capital or labor productivity (LRAS).',
      'inflation expectations act directly on SRAS through wage-setting behavior independent of tax policy.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'SK1', cognitiveProcess: 'explain', difficulty: 'foundational',
    prompt: 'Why is the Long-Run Aggregate Supply (LRAS) curve drawn as a vertical line at full-employment real GDP (Yf)?',
    answer: 'In the long run all wages and prices adjust flexibly, so output depends solely on real resources and technology.',
    distractors: [
      'Central banks legally fix real GDP at one single number regardless of capital or population.',
      'Nominal wages remain frozen permanently for fifty years regardless of price-level changes.',
      'Higher aggregate price levels permanently double worker productivity and factory equipment.',
    ],
    rationale: 'Once nominal wages and input prices adjust fully to match the aggregate price level, real profit margins return to normal and maximum sustainable output is governed strictly by labor, capital, natural resources, and technology.',
    wrongReasons: [
      'LRAS shifts rightward over time as capital, education, and technology grow—it is not legally frozen by central banks.',
      'sticky nominal wages define the upward-sloping short-run SRAS, whereas full price/wage flexibility defines vertical LRAS.',
      'pure price-level inflation leaves real physical equipment, workforce skills, and technology unchanged in the long run.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'SK4', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'Which combination of macroeconomic developments shifts BOTH a nation’s Production Possibilities Curve (PPC) outward AND its Long-Run Aggregate Supply (LRAS) curve rightward?',
    answer: 'Widespread broadband/AI productivity gains, expanded workforce STEM training, and net capital investment.',
    distractors: [
      'A central bank buying short-term bonds purely to push the aggregate price level higher.',
      'A temporary surge in household holiday credit-card spending on imported electronics.',
      'A statutory increase in the required bank reserve ratio during a mild expansion.',
    ],
    rationale: 'Both PPC outward shifts and LRAS rightward shifts represent identical long-run real economic growth driven by more/better physical capital, human capital, labor force size, or technological innovation.',
    wrongReasons: [
      'pure monetary demand stimulus lifts the price level in the long run without expanding real physical LRAS capacity.',
      'temporary consumer credit-card spending shifts short-run AD without expanding long-run productive resources.',
      'raising reserve requirements restricts short-run money/credit rather than expanding long-run real productive capacity.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'SK2', cognitiveProcess: 'compare', difficulty: 'moderate',
    prompt: 'If a nation’s working-age population steadily shrinks due to sustained low birth rates while capital investment merely offsets depreciation, what happens to its LRAS curve?',
    answer: 'LRAS shifts leftward (or grows more slowly) as total available labor inputs decline.',
    distractors: [
      'LRAS shifts sharply rightward because fewer workers automatically double total factory output.',
      'LRAS becomes horizontal because labor scarcity eliminates all long-run output limits.',
      'Only short-run AD moves while LRAS ignores changes in the size of the labor force.',
    ],
    rationale: 'Labor force quantity is a core real determinant of potential output; unless rising automation or human-capital productivity offsets shrinking worker counts, losing labor shifts LRAS leftward.',
    wrongReasons: [
      'fewer workers reduce aggregate productive capacity unless offset by strong per-worker productivity advances.',
      'LRAS remains vertical at full-employment capacity rather than turning horizontal when labor shrinks.',
      'LRAS is explicitly determined by real labor supply, capital stock, resources, and technology.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'SK4', cognitiveProcess: 'analyze', difficulty: 'foundational',
    prompt: 'On an AD-AS diagram, short-run equilibrium (AD = SRAS) sits at real output Y1 = $18 trillion while vertical LRAS sits at Yf = $20 trillion. What macroeconomic gap exists, and how does unemployment compare to the NRU?',
    answer: 'A $2 trillion recessionary gap with actual unemployment above the natural rate.',
    distractors: [
      'A $2 trillion inflationary gap with actual unemployment below the natural rate.',
      'Full-employment long-run equilibrium with zero cyclical unemployment.',
      'A $2 trillion recessionary gap with actual unemployment below the natural rate.',
    ],
    rationale: 'Whenever short-run equilibrium output lies to the left of LRAS (Y1 < Yf), the economy faces a recessionary (negative output) gap accompanied by positive cyclical unemployment (u > NRU).',
    wrongReasons: [
      'an inflationary gap occurs when actual output exceeds potential output (Y1 > Yf), opposite Y1 < Yf here.',
      'long-run equilibrium requires AD, SRAS, and LRAS to intersect simultaneously at Yf = $20 trillion.',
      'producing below potential output leaves idle labor, pushing actual unemployment above—not below—the NRU.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'SK4', cognitiveProcess: 'analyze', difficulty: 'foundational',
    prompt: 'Conversely, when AD intersects SRAS to the right of vertical LRAS (Y1 > Yf), what output gap exists and what pressure builds in labor markets?',
    answer: 'An inflationary gap with acute labor shortages pushing nominal wages upward.',
    distractors: [
      'A recessionary gap with widespread idle factories pushing nominal wages downward.',
      'A permanent deflationary equilibrium with zero wage or price pressures.',
      'A leftward shift of LRAS eliminating the output gap immediately overnight.',
    ],
    rationale: 'Operating above sustainable full-employment capacity (Y1 > Yf) defines an inflationary (positive output) gap where overtime demand and tight labor markets bid nominal wages and input prices upward.',
    wrongReasons: [
      'idle factories and downward wage pressure characterize a recessionary gap (Y1 < Yf) rather than Y1 > Yf.',
      'overheated output above potential generates upward inflationary wage-price pressure rather than deflation.',
      'high demand above potential pushes nominal wages up (shifting SRAS left) rather than destroying real LRAS capacity.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'SK2', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'In an AD-AS model starting in long-run equilibrium, how does a demand-pull inflationary shock differ from a cost-push stagflationary shock in its immediate effect on real GDP?',
    answer: 'Demand-pull inflation raises real GDP above Yf; cost-push inflation reduces real GDP below Yf.',
    distractors: [
      'Both demand-pull and cost-push shocks raise real GDP well above potential Yf.',
      'Cost-push shocks expand real GDP while demand-pull shocks cause deep recessions.',
      'Demand-pull shocks lower the aggregate price level while cost-push shocks freeze prices.',
    ],
    rationale: 'Both shocks raise the aggregate price level, yet rightward AD (demand-pull) expands short-run output and lowers unemployment, whereas leftward SRAS (cost-push) contracts output while raising both inflation and unemployment.',
    wrongReasons: [
      'leftward SRAS cost-push shocks shrink real production rather than pushing output above potential Yf.',
      'this reverses the two output effects: demand surges expand output, whereas supply shocks contract it.',
      'both demand-pull and cost-push inflationary shocks push the aggregate price level upward.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'SK4', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'Starting from long-run equilibrium, a breakthrough in battery storage cuts industrial electricity costs nationwide. What are the immediate short-run effects on the price level, real GDP, and unemployment?',
    answer: 'SRAS shifts right: price level falls, real GDP rises, and unemployment falls.',
    distractors: [
      'SRAS shifts left: price level rises, real GDP falls, and unemployment rises.',
      'AD shifts left: price level falls, real GDP falls, and unemployment rises.',
      'SRAS shifts right: price level rises, real GDP falls, and unemployment rises.',
    ],
    rationale: 'A positive supply shock lowers economy-wide per-unit energy costs, shifting SRAS rightward—allowing firms to produce more real output at lower prices while hiring additional workers.',
    wrongReasons: [
      'falling electricity costs reduce—not raise—unit expenses, shifting SRAS rightward rather than leftward.',
      'cheaper industrial energy acts directly on production costs (SRAS) rather than contracting Aggregate Demand.',
      'a rightward SRAS shift lowers the price level and boosts output/employment rather than causing stagflation.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'SK4', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'Why does a leftward SRAS supply shock (stagflation) create an acute policy dilemma for central banks and fiscal lawmakers who rely on Aggregate Demand tools?',
    answer: 'Boosting AD reduces unemployment but worsens inflation; cutting AD tames inflation but deepens recession.',
    distractors: [
      'Shifting AD rightward simultaneously eliminates both inflation and unemployment immediately.',
      'Fiscal and monetary tools can shift AD only leftward and never rightward.',
      'Stagflation lowers the price level automatically so policymakers need zero trade-off analysis.',
    ],
    rationale: 'Because AD tools move the economy along an upward-sloping SRAS curve, stimulating AD accommodates higher inflation to restore jobs, while restraining AD fights inflation at the cost of deeper job losses.',
    wrongReasons: [
      'stimulating AD raises the price level further along SRAS rather than curing cost-push inflation.',
      'policymakers can shift AD in either direction—the dilemma arises because either direction worsens one half of stagflation.',
      'stagflation pairs rising prices (inflation) with stagnant output/rising unemployment—never falling prices.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'SK2', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'Starting at full employment, a wave of consumer optimism boosts household durable-goods purchases sharply. What are the short-run impacts on real GDP, unemployment, and the price level?',
    answer: 'AD shifts right: real GDP and price level rise while unemployment falls below NRU.',
    distractors: [
      'AD shifts left: real GDP and price level fall while unemployment rises above NRU.',
      'SRAS shifts left: real GDP falls while the price level and unemployment both rise.',
      'LRAS shifts right immediately while the aggregate price level stays permanently fixed.',
    ],
    rationale: 'Higher autonomous consumption shifts AD rightward along the upward-sloping SRAS curve, raising short-run real output and prices while drawing unemployment temporarily below the natural rate.',
    wrongReasons: [
      'optimistic household spending expands—not contracts—Aggregate Demand.',
      'consumer spending optimism is a demand-side shift (AD) rather than a negative cost-push supply shock.',
      'consumer spending optimism shifts short-run AD rather than instantaneously expanding physical LRAS capacity.',
    ],
  },
  {
    unit: 3, topicId: '3.7', practiceId: 'SK4', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'Suppose an economy sits in an inflationary gap (Y1 > Yf) and policymakers take NO fiscal or monetary action. How does the economy self-adjust back to long-run equilibrium?',
    answer: 'Tight labor markets push nominal wages up, shifting SRAS leftward until output returns to Yf at a higher price level.',
    distractors: [
      'Falling nominal wages shift SRAS rightward until output expands permanently beyond Yf.',
      'Households stop buying groceries so AD shifts leftward back to the original lower price level.',
      'LRAS shifts rightward automatically to eliminate every inflationary gap without price rises.',
    ],
    rationale: 'With unemployment below the NRU, employers bid up nominal wages and renewing input contracts adjust higher—shifting SRAS leftward to intersect AD on LRAS at Yf with a permanently higher aggregate price level.',
    wrongReasons: [
      'tight labor markets bid nominal wages upward (shifting SRAS left) rather than pushing wages downward.',
      'classical long-run self-adjustment operates through flexible wages/input prices shifting SRAS rather than spontaneous AD collapse.',
      'overheated demand does not create new long-run productive resources; instead wages rise and shift SRAS leftward.',
    ],
  },
  {
    unit: 3, topicId: '3.7', practiceId: 'SK4', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'Now suppose an economy sits in a recessionary gap (Y1 < Yf) with high unemployment, and policymakers take NO action. How does classical long-run self-adjustment eventually restore Yf?',
    answer: 'Excess labor supply gradually lowers nominal wages/input costs, shifting SRAS rightward to Yf at a lower price level.',
    distractors: [
      'High unemployment bids nominal wages sharply higher, shifting SRAS leftward into hyperinflation.',
      'LRAS shifts leftward permanently to match the recession’s depressed output level.',
      'The central bank prints zero money so AD shifts rightward automatically by itself.',
    ],
    rationale: 'In theory, prolonged labor slack softens renewing nominal wages and resource prices, improving firm margins and shifting SRAS rightward back to Yf at a lower price level—though Keynesians note sticky downward wages make this slow.',
    wrongReasons: [
      'high unemployment puts downward—not upward—pressure on renewing nominal wages and input costs.',
      'recessionary demand slack leaves physical capital and labor force intact rather than shifting LRAS leftward.',
      'self-adjustment restores Yf via falling input costs shifting SRAS rightward rather than spontaneous AD expansion.',
    ],
  },
  {
    unit: 3, topicId: '3.7', practiceId: 'SK2', cognitiveProcess: 'evaluate', difficulty: 'moderate',
    prompt: 'Why did John Maynard Keynes argue against relying solely on passive long-run SRAS self-adjustment during a deep recessionary depression?',
    answer: 'Downwardly sticky nominal wages and contracts make self-adjustment painfully slow, justifying active AD stimulus.',
    distractors: [
      'Nominal wages fall instantly to zero within twenty-four hours of any recessionary downturn.',
      'Keynes argued that government spending always shifts Aggregate Demand leftward.',
      'Keynes believed long-run self-adjustment causes runaway hyperinflation during depressions.',
    ],
    rationale: 'Because workers, unions, and long-term leases resist nominal pay cuts ("downward wage rigidity"), waiting for SRAS to drift rightward can leave millions unemployed for years—motivating countercyclical fiscal stimulus.',
    wrongReasons: [
      'Keynes emphasized the exact opposite: nominal wages are stubbornly sticky downward rather than plunging instantaneously.',
      'Keynes advocated expansionary government spending specifically to shift Aggregate Demand rightward out of slumps.',
      'recessionary self-adjustment pushes prices downward (deflation), not into hyperinflation.',
    ],
  },
  {
    unit: 3, topicId: '3.8', practiceId: 'SK3', cognitiveProcess: 'calculate', difficulty: 'moderate',
    prompt: 'An economy faces a $150 billion inflationary gap while MPC = 0.60 (MPS = 0.40). Assuming no crowding out or price-level friction, what change in government purchases (G) eliminates the gap?',
    answer: 'Decrease government purchases by $60 billion.',
    distractors: [
      'Decrease government purchases by $150 billion.',
      'Decrease government purchases by $100 billion.',
      'Increase government purchases by $60 billion.',
    ],
    rationale: 'Spending multiplier = 1 / MPS = 1 / 0.40 = 2.5; required ΔG = -$150B / 2.5 = -$60 billion to shift AD leftward by $150B and close the inflationary gap.',
    wrongReasons: [
      'cutting G by the full $150 billion ignores the 2.5 multiplier and would overshoot by shifting AD left by $375 billion.',
      'cutting G by $100 billion uses the tax-multiplier magnitude (1.5) instead of the 2.5 direct spending multiplier.',
      'increasing G adds expansionary stimulus to an overheated inflationary gap rather than cooling Aggregate Demand.',
    ],
  },
  {
    unit: 3, topicId: '3.8', practiceId: 'SK3', cognitiveProcess: 'calculate', difficulty: 'moderate',
    prompt: 'An economy faces a $240 billion recessionary gap while MPC = 0.75. Ignoring crowding out, what lump-sum personal tax change closes the entire recessionary gap?',
    answer: 'Cut lump-sum personal taxes by $80 billion.',
    distractors: [
      'Cut lump-sum personal taxes by $60 billion.',
      'Raise lump-sum personal taxes by $80 billion.',
      'Cut lump-sum personal taxes by $240 billion.',
    ],
    rationale: 'Tax multiplier = -MPC / MPS = -0.75 / 0.25 = -3; to shift AD rightward by +$240B, ΔT = +$240B / (-3) = -$80 billion (an $80B lump-sum tax cut).',
    wrongReasons: [
      'cutting taxes by $60 billion uses the direct spending multiplier (4) instead of the smaller tax multiplier magnitude (3).',
      'raising taxes shrinks disposable income and shifts AD leftward, worsening the recessionary gap.',
      'cutting taxes by $240 billion ignores the multiplier and would overstimulate AD by +$720 billion.',
    ],
  },
  {
    unit: 3, topicId: '3.8', practiceId: 'SK3', cognitiveProcess: 'calculate', difficulty: 'challenge',
    prompt: 'Suppose MPC = 0.90, and Congress raises direct government spending by $50 billion while simultaneously raising lump-sum taxes by $50 billion to keep the budget balanced. What is the net maximum shift in Aggregate Demand?',
    answer: '+$50 billion rightward shift (balanced-budget multiplier equals 1).',
    distractors: [
      '$0 net change because the tax hike exactly cancels the spending hike.',
      '+$500 billion rightward shift because only government spending multiplies.',
      '-$50 billion leftward shift because taxes always outweigh spending.',
    ],
    rationale: 'With MPC = 0.90, kG = 1/0.10 = 10 and kT = -0.90/0.10 = -9; net ΔAD = (+$50B × 10) + (+$50B × -9) = +$500B - $450B = +$50B—confirming the balanced-budget multiplier is always +1.',
    wrongReasons: [
      'government spends 100% of the $50B immediately, whereas taxpayers fund $5B of the tax hike from savings—leaving net +$50B expansion.',
      '+$500 billion ignores the -$450 billion contractionary drag from the simultaneous $50B tax increase.',
      'the direct spending multiplier always exceeds the tax multiplier magnitude by 1, producing a positive—not negative—net shift.',
    ],
  },
  {
    unit: 3, topicId: '3.9', practiceId: 'SK1', cognitiveProcess: 'explain', difficulty: 'foundational',
    prompt: 'Why do progressive income taxes and unemployment insurance function as "automatic stabilizers" without requiring any new vote by Congress?',
    answer: 'In recessions, tax collections drop and jobless benefits rise automatically, cushioning disposable income.',
    distractors: [
      'Congress must pass fresh emergency tax statutes every month to activate jobless insurance.',
      'Progressive taxes take a larger percentage of income during recessions to shrink budget deficits.',
      'Automatic stabilizers freeze government spending and tax receipts permanently constant across cycles.',
    ],
    rationale: 'Under existing law, falling recessionary incomes push households into lower marginal tax brackets while raising unemployment benefit payouts—automatically injecting net fiscal support during slumps and draining excess demand during booms.',
    wrongReasons: [
      'requiring new legislative votes defines discretionary fiscal policy—automatic stabilizers work immediately under standing law.',
      'progressive brackets reduce average tax rates as incomes fall in recessions, cushioning—not draining—household spending.',
      'automatic stabilizers intentionally move tax revenues and transfers countercyclically rather than holding them constant.',
    ],
  },
  {
    unit: 3, topicId: '3.9', practiceId: 'SK2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'During a strong economic boom with rising corporate profits and rapid hiring, how do automatic stabilizers naturally affect the federal government’s budget balance?',
    answer: 'Higher progressive tax inflows and lower transfer payouts shrink deficits or expand surpluses.',
    distractors: [
      'Tax revenues plummet while unemployment claims double, widening the federal deficit automatically.',
      'Automatic stabilizers push Aggregate Demand further rightward to overheat the boom.',
      'Budget balances never respond to cyclical swings in employment or taxable earnings.',
    ],
    rationale: 'Rising wages push taxpayers into higher marginal tax brackets while fewer workers claim unemployment or safety-net aid, automatically cooling Aggregate Demand and improving the cyclical budget balance.',
    wrongReasons: [
      'strong hiring reduces—not doubles—unemployment claims while booming incomes expand tax collections.',
      'automatic stabilizers act countercyclically to dampen booms rather than pushing AD further rightward.',
      'tax revenues and safety-net transfers are highly sensitive to cyclical GDP and employment swings.',
    ],
  },
  {
    unit: 3, topicId: '3.9', practiceId: 'SK2', cognitiveProcess: 'compare', difficulty: 'moderate',
    prompt: 'What practical advantage do automatic stabilizers hold over discretionary fiscal stimulus packages (such as passing a new public-works bill) at the onset of a recession?',
    answer: 'They avoid lengthy recognition and legislative decision lags, cushioning spending immediately.',
    distractors: [
      'They eliminate all federal budget deficits permanently regardless of recession severity.',
      'They shift Long-Run Aggregate Supply rightward instantaneously without private investment.',
      'They completely replace the need for a central bank or monetary policy in every economy.',
    ],
    rationale: 'Discretionary fiscal bills often suffer recognition, legislative debate, and project-implementation lags that can arrive too late, whereas automatic tax drops and jobless benefits kick in the very week earnings fall.',
    wrongReasons: [
      'automatic stabilizers temporarily widen cyclical deficits during recessions precisely to cushion Aggregate Demand.',
      'automatic stabilizers stabilize short-run disposable income and AD rather than instantly creating new physical LRAS capital.',
      'central banks remain vital for price stability and rapid interest-rate adjustments alongside fiscal stabilizers.',
    ],
  },
];

module.exports = { MACRO_DEEPENING_U1_U3 };
