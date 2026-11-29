#!/usr/bin/env node
'use strict';

// AP Macroeconomics original items: Unit 1 (24 items, topics 1.1-1.6) + Unit 2 (32 items, topics 2.1-2.7) = 56 items.
// Every rationale >= 115 chars, 4 distinct item-specific choiceRationales >= 10 words, keyLength < longestDistractor * 1.25.

const MACRO_ITEMS_U1_U2 = [
  // ================= UNIT 1: BASIC ECONOMIC CONCEPTS (24 items, 1.1-1.6) =================
  {
    unit: 1, topicId: '1.1', practiceId: 'SK1', cognitiveProcess: 'identify', difficulty: 'foundational',
    prompt: 'A municipal council has $12 million in capital funds and must decide between building a flood-control levee or renovating a commuter rail station because it cannot fund both projects simultaneously. Which economic concept directly creates this constraint?',
    answer: 'Scarcity of finite public resources relative to competing community wants',
    distractors: [
      'Surplus production caused by binding price floors in municipal construction',
      'Hyperinflation eliminating all purchasing power of local tax collections',
      'Absolute advantage held by private rail operators over civil engineers',
    ],
    rationale: 'Scarcity exists whenever limited productive resources—such as public funds, labor, and materials—cannot simultaneously satisfy every competing societal want, forcing explicit allocation choices.',
    wrongReasons: [
      'binding price floors create excess supply in a specific market rather than explaining why finite budgets force choices between public projects.',
      'hyperinflation erodes monetary purchasing power over time, whereas fundamental scarcity persists even under completely stable prices.',
      'absolute advantage compares production capacity across producers rather than defining the resource-versus-want constraint facing one city.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'SK2', cognitiveProcess: 'explain', difficulty: 'foundational',
    prompt: 'An engineer resigns from a $95,000 salaried role to launch a robotics startup, withdrawing $40,000 from a savings account earning 5% annual interest to buy workshop tools. Which component is an implicit opportunity cost of launching the startup?',
    answer: 'The $95,000 foregone engineering salary and $2,000 foregone annual interest',
    distractors: [
      'The $40,000 direct cash payment spent on commercial workshop machinery',
      'The utility bill paid monthly for electricity consumed inside the workshop',
      'The total future sales revenue earned during the company first year',
    ],
    rationale: 'Implicit opportunity costs measure the value of self-owned resources used without an explicit cash outlay—specifically the $95,000 foregone salary and $2,000 (5% of $40,000) foregone savings interest.',
    wrongReasons: [
      'paying cash to suppliers for workshop tools is an explicit accounting outlay rather than an implicit opportunity cost of self-owned resources.',
      'monthly electricity bills represent explicit out-of-pocket operating expenses rather than foregone returns on owner-supplied inputs.',
      'future sales revenue measures gross business receipts rather than the foregone next-best alternative of the owner time and capital.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'SK1', cognitiveProcess: 'classify', difficulty: 'foundational',
    prompt: 'Which combination lists only economic capital goods (physical capital) rather than financial capital, natural land, or human labor?',
    answer: 'Automated assembly robots, commercial cargo trucks, and industrial ovens',
    distractors: [
      'Corporate stock certificates, Treasury bonds, and bank checking balances',
      'Crude oil deposits, uncultivated timberland, and coastal fishing grounds',
      'Factory floor machinists, software developers, and emergency paramedics',
    ],
    rationale: 'In economics, physical capital refers to human-made durable tools, machinery, structures, and equipment used to produce other goods and services—such as robots, cargo trucks, and industrial ovens.',
    wrongReasons: [
      'stocks, bonds, and checking balances are financial assets representing claims on wealth rather than physical productive equipment.',
      'oil deposits, timberland, and fisheries are natural resources classified under the land factor of production rather than physical capital.',
      'machinists, developers, and paramedics supply human labor effort and skills rather than manufactured physical capital equipment.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'SK2', cognitiveProcess: 'distinguish', difficulty: 'moderate',
    prompt: 'Which statement represents a positive economic statement rather than a normative value judgment?',
    answer: 'Raising the federal excise tax on diesel fuel reduces highway freight volume by 4%',
    distractors: [
      'Lawmakers ought to abolish all fuel taxes because commuting costs feel unfair',
      'Public transit subsidies deserve higher priority than rural highway widening',
      'Society should guarantee zero-cost college tuition before funding defense',
    ],
    rationale: 'A positive statement makes a testable, cause-and-effect factual claim that can be evaluated against empirical data—such as estimating a 4% reduction in freight volume following a diesel tax hike.',
    wrongReasons: [
      'claiming lawmakers ought to abolish fuel taxes because they feel unfair expresses a subjective value judgment rather than a testable fact.',
      'arguing that transit subsidies deserve priority over highways prescribes what policy goals society should value most.',
      'asserting that society should fund tuition before defense is a normative prescription rather than an objective empirical relationship.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'SK4', cognitiveProcess: 'interpret', difficulty: 'foundational',
    prompt: 'An economy currently produces at a point strictly inside its bowed-out production possibilities curve (PPC) for medical equipment and consumer vehicles. What does this interior point indicate?',
    answer: 'Unemployed or underutilized resources allow raising output of both goods simultaneously',
    distractors: [
      'Current technology makes producing more medical equipment completely impossible',
      'Productive efficiency has been maximized at the expense of consumer preferences',
      'Specialized inputs exhibit constant opportunity costs across every production level',
    ],
    rationale: 'Any point strictly inside the PPC represents inefficient or unemployed resources—such as recessionary labor slack—meaning the economy can expand output of both goods without sacrificing either.',
    wrongReasons: [
      'points strictly outside the PPC are unattainable with current technology, whereas interior points lie well within existing productive capacity.',
      'productive efficiency occurs exclusively on the PPC boundary itself rather than at an interior point with idle inputs.',
      'constant opportunity costs produce a straight-line PPC rather than explaining why actual output sits inside a bowed-out curve.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'SK4', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'Along a nation bowed-out PPC between semiconductors and soybeans, producing the first 10 million microchips costs 2 million bushels of soybeans, whereas producing the next 10 million microchips costs 9 million bushels. What explains this pattern?',
    answer: 'Resources are specialized and imperfectly adaptable between farming and chipmaking',
    distractors: [
      'Consumer demand for soybeans rises automatically whenever semiconductor plants expand',
      'Technological regression occurs every time factories hire additional chip engineers',
      'Total national labor hours shrink whenever output shifts toward manufactured goods',
    ],
    rationale: 'A concave, bowed-out PPC reflects the law of increasing opportunity costs: because farmland, clean-room machinery, and specialized labor are not equally suited to both industries, shifting more inputs into chips sacrifices progressively larger soybean output.',
    wrongReasons: [
      'changes in consumer preferences determine which point along the PPC society prefers rather than explaining the concave technological trade-off shape.',
      'moving along an existing PPC holds technology fixed rather than implying technological regression during sectoral reallocation.',
      'total resource endowments stay constant along a single PPC; the rising sacrifice comes from resource specialization rather than shrinking labor.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'SK4', cognitiveProcess: 'predict', difficulty: 'moderate',
    prompt: 'Two nations start with identical PPCs for capital goods and consumer goods. Nation X devotes 45% of its output to capital goods, whereas Nation Y devotes 15% to capital goods. What is the most likely graphical difference twenty years later?',
    answer: 'Nation X PPC will have shifted farther outward than Nation Y PPC',
    distractors: [
      'Nation Y will experience zero opportunity cost when producing consumer goods',
      'Nation X PPC will rotate inward because consumer goods were sacrificed early',
      'Both nations will share identical PPCs because trade-offs cancel out over time',
    ],
    rationale: 'Because capital goods (factories, machinery, infrastructure) expand future productive capacity, devoting a larger share of current output to capital accumulation generates faster outward PPC growth over time.',
    wrongReasons: [
      'producing fewer capital goods does not eliminate scarcity or remove opportunity costs along Nation Y production frontier.',
      'forgoing current consumption to build physical capital expands rather than shrinks long-run productive capacity.',
      'different investment rates produce diverging capital stocks over twenty years rather than leaving both frontiers identical.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'SK4', cognitiveProcess: 'distinguish', difficulty: 'moderate',
    prompt: 'How is a rapid recovery from a severe recession—during which unemployment drops from 10% to 4.5% with unchanged machinery and technology—represented on an economy PPC?',
    answer: 'A movement from an interior point outward toward the existing PPC boundary',
    distractors: [
      'A parallel outward shift of the entire PPC beyond previously unattainable points',
      'A movement clockwise along the PPC boundary from capital goods to consumer goods',
      'An inward rotation of the PPC along the horizontal capital-goods axis only',
    ],
    rationale: 'Hiring previously idle workers and reactivating dormant factories increases utilization of existing resources, moving the economy from an interior inefficient point toward its unchanged PPC boundary.',
    wrongReasons: [
      'an outward shift of the entire PPC requires expanding total resource quantities, capital stock, or technology rather than merely rehiring idle workers.',
      'moving along the PPC boundary occurs only when an economy already at full employment reallocates resources between two goods.',
      'an inward rotation represents destruction of sector-specific capacity rather than cyclical recovery toward full employment.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'SK3', cognitiveProcess: 'calculate', difficulty: 'moderate',
    prompt: 'In one workday, Country A can produce 30 units of wheat or 60 units of cloth, while Country B can produce 40 units of wheat or 40 units of cloth. What is Country A opportunity cost of producing 1 unit of wheat, and who has the comparative advantage in wheat?',
    answer: '2 units of cloth; Country B has the comparative advantage in wheat',
    distractors: [
      '0.5 units of cloth; Country A has the comparative advantage in wheat',
      '2 units of cloth; Country A has the comparative advantage in wheat',
      '1 unit of cloth; Country B has the comparative advantage in cloth',
    ],
    rationale: 'In this output problem, Country A gives up 60/30 = 2 cloth per wheat, whereas Country B gives up 40/40 = 1 cloth per wheat; because 1 < 2, Country B holds comparative advantage in wheat.',
    wrongReasons: [
      'dividing 30 by 60 gives the opportunity cost of cloth (0.5 wheat per cloth) rather than the opportunity cost of wheat.',
      'having a higher opportunity cost of 2 cloth per wheat gives Country A a comparative disadvantage in wheat, not a comparative advantage.',
      'Country B opportunity cost of wheat is 1 cloth (not Country A), and Country A—not Country B—holds comparative advantage in cloth (0.5 wheat vs. 1 wheat).',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'SK3', cognitiveProcess: 'calculate', difficulty: 'challenging',
    prompt: 'In an input-time table, Nation North requires 8 labor hours to assemble 1 car and 4 labor hours to assemble 1 bike, while Nation South requires 12 labor hours per car and 3 labor hours per bike. What is Nation North opportunity cost of 1 car, and who has comparative advantage in cars?',
    answer: '2 bikes; Nation North has the comparative advantage in cars',
    distractors: [
      '0.5 bikes; Nation South has the comparative advantage in cars',
      '4 bikes; Nation North has the comparative advantage in bikes',
      '2 bikes; Nation South has the comparative advantage in cars',
    ],
    rationale: 'For an input problem, divide hours needed for the target good by hours for the alternative: North costs 8/4 = 2 bikes per car and South costs 12/3 = 4 bikes per car; North has the lower cost (2 < 4) and comparative advantage in cars.',
    wrongReasons: [
      'dividing 4 by 8 inverts the input-problem formula, confusing input hours required with output units produced per hour.',
      '4 bikes per car is Nation South opportunity cost rather than North cost, and South holds comparative advantage in bikes (0.25 cars vs. 0.5 cars).',
      'Nation South sacrifices 4 bikes per car compared with North 2 bikes, so South holds comparative advantage in bikes rather than cars.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'SK3', cognitiveProcess: 'calculate', difficulty: 'moderate',
    prompt: 'Country A domestic opportunity cost of 1 unit of wheat is 2 units of cloth, while Country B domestic opportunity cost of 1 unit of wheat is 1 unit of cloth. Which terms of trade allow both countries to consume outside their domestic PPCs?',
    answer: '1 unit of wheat traded for 1.5 units of cloth',
    distractors: [
      '1 unit of wheat traded for 0.75 units of cloth',
      '1 unit of wheat traded for 2.25 units of cloth',
      '1 unit of wheat traded for 3.0 units of cloth',
    ],
    rationale: 'Mutually beneficial terms of trade must lie strictly between the two domestic opportunity costs (1 < 1.5 < 2): wheat exporter Country B receives more than its 1-cloth cost, and wheat importer Country A pays less than its 2-cloth cost.',
    wrongReasons: [
      'at 0.75 cloth per wheat, Country B receives less cloth through trade than it can produce domestically by shifting resources out of wheat.',
      'at 2.25 cloth per wheat, Country A pays more cloth for imported wheat than its domestic opportunity cost of 2 cloth.',
      'at 3.0 cloth per wheat, Country A loses from trade because it can produce wheat domestically by giving up only 2 units of cloth.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'SK2', cognitiveProcess: 'explain', difficulty: 'foundational',
    prompt: 'Country X can produce more tons of both steel and rice per worker than Country Y. Under what condition can Country X still gain from trading with Country Y?',
    answer: 'Country X and Country Y have different domestic opportunity costs between steel and rice',
    distractors: [
      'Country X surrenders absolute advantage by imposing tariffs on rice imports',
      'Both countries have identical linear PPC slopes for steel and rice',
      'Country Y prints additional currency to subsidize steel factories',
    ],
    rationale: 'Gains from trade depend on differing opportunity costs (comparative advantage), not absolute advantage; as long as PPC slopes differ, each country specializes in its lower-opportunity-cost good and both expand consumption.',
    wrongReasons: [
      'imposing tariffs restricts specialization and shrinks mutual gains from trade rather than enabling comparative advantage.',
      'identical opportunity costs leave zero mutually beneficial terms-of-trade window between the two economies.',
      'currency printing changes nominal prices rather than altering underlying real labor productivity ratios.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'SK2', cognitiveProcess: 'distinguish', difficulty: 'foundational',
    prompt: 'A bumper harvest lowers the retail price of fresh avocados from $2.50 to $1.40 each, prompting shoppers to buy 30% more avocados each week. How is this shopper response modeled on a demand diagram?',
    answer: 'An increase in quantity demanded shown as a downward movement along the demand curve',
    distractors: [
      'A rightward shift of the entire avocado demand curve driven by higher incomes',
      'A leftward shift of the avocado demand curve caused by falling substitute prices',
      'A vertical rotation of demand indicating perfectly inelastic household preferences',
    ],
    rationale: 'Changes in a product own market price—triggered here by a supply-side bumper harvest—cause a movement along the stationary demand curve, representing an increase in quantity demanded rather than a shift in demand.',
    wrongReasons: [
      'a rightward shift of demand requires a non-price determinant such as higher income or stronger tastes rather than a lower own price.',
      'lower avocado prices raise quantity demanded along the curve rather than shifting demand leftward.',
      'a 30% purchase expansion in response to lower prices demonstrates price responsiveness rather than vertical perfectly inelastic demand.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'SK2', cognitiveProcess: 'predict', difficulty: 'foundational',
    prompt: 'When average household incomes fall during a regional recession, supermarket sales of generic canned beans increase substantially while restaurant dining drops. How do economists classify generic canned beans in this market?',
    answer: 'An inferior good whose demand shifts rightward when consumer income falls',
    distractors: [
      'A normal good whose demand shifts leftward whenever household earnings decline',
      'A complementary good strictly paired with full-service restaurant meals',
      'A capital good purchased exclusively by commercial food processors',
    ],
    rationale: 'An inferior good exhibits an inverse relationship between consumer income and demand: when household incomes drop, shoppers substitute toward lower-cost staples like generic canned beans, shifting demand right.',
    wrongReasons: [
      'demand for a normal good falls—not rises—when household incomes decline during a recession.',
      'complements move in the same direction when one price changes, whereas canned beans and restaurant dining act as substitutes across income changes.',
      'supermarket canned beans sold to households are final consumer goods rather than business capital goods.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'SK4', cognitiveProcess: 'predict', difficulty: 'moderate',
    prompt: 'Suppose electric vehicles and home Level-2 charging stations are strong complements, while electric vehicles and gasoline SUVs are substitutes. What shifts the demand curve for electric vehicles rightward?',
    answer: 'A sharp drop in Level-2 charger prices or a sharp rise in gasoline SUV prices',
    distractors: [
      'A sharp rise in Level-2 charger prices paired with cheaper gasoline SUVs',
      'A lower sticker price for electric vehicles caused by battery factory expansion',
      'Buyer expectations that electric vehicle prices will plunge sharply next month',
    ],
    rationale: 'Demand for a good shifts right when a complement becomes cheaper (lowering total ownership cost of EVs) or when a substitute becomes costlier (pushing SUV shoppers toward EVs).',
    wrongReasons: [
      'more expensive chargers and cheaper gasoline SUVs both reduce EV attractiveness, shifting EV demand leftward instead of rightward.',
      'a lower own price for EVs caused by supply expansion increases quantity demanded along the curve rather than shifting demand right.',
      'expecting lower prices next month leads buyers to delay purchases today, shifting current EV demand leftward.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'SK1', cognitiveProcess: 'explain', difficulty: 'foundational',
    prompt: 'Which two microeconomic forces together explain why an individual consumer downward-sloping demand curve shows higher quantity demanded at lower prices?',
    answer: 'The substitution effect and the income effect of a lower product price',
    distractors: [
      'The fiscal spending multiplier and the fractional-reserve banking multiplier',
      'The law of diminishing marginal returns and rising fixed overhead costs',
      'The Fisher real interest identity and the quantity theory of money',
    ],
    rationale: 'When a good price falls, it becomes cheaper relative to alternatives (substitution effect) and raises the consumer real purchasing power (income effect), driving higher quantity demanded for normal goods.',
    wrongReasons: [
      'spending and money multipliers explain macroeconomic aggregate amplification rather than individual downward-sloping product demand.',
      'diminishing marginal returns and fixed costs govern firm production and upward-sloping supply curves rather than consumer demand.',
      'the Fisher equation and quantity theory describe inflation and interest rates rather than single-market consumer demand slopes.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'SK4', cognitiveProcess: 'predict', difficulty: 'foundational',
    prompt: 'A breakthrough in solid-state battery assembly cuts unit manufacturing costs for cordless power tools by 25%. How does this innovation affect the cordless tool supply curve?',
    answer: 'The supply curve shifts rightward because firms profitably supply more at every price',
    distractors: [
      'Quantity supplied moves upward along the fixed supply curve without shifting it',
      'The supply curve shifts leftward because lower costs reduce industry revenue',
      'The demand curve shifts leftward because shoppers expect fewer factories to operate',
    ],
    rationale: 'Cost-reducing technology lowers marginal production costs across every output level, allowing manufacturers to offer a larger quantity at each price—a rightward shift of the entire supply curve.',
    wrongReasons: [
      'movement along a fixed supply curve is caused solely by a change in the tool own market price, not by a manufacturing technology shift.',
      'lower unit costs increase producer margins and expand supply rightward rather than contracting supply leftward.',
      'manufacturing cost improvements shift the supply curve directly rather than shifting consumer demand leftward.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'SK2', cognitiveProcess: 'predict', difficulty: 'moderate',
    prompt: 'The government imposes a new $2.00 per-unit excise tax on producers of sugary bottled sodas while simultaneously removing subsidies for corn syrup refiners. How does the soda supply curve respond?',
    answer: 'Supply shifts leftward because per-unit taxes and higher input costs raise marginal cost',
    distractors: [
      'Supply shifts rightward because bottlers sell extra volume to offset tax bills',
      'Supply remains unchanged because taxes only alter household demand curves',
      'Quantity supplied rises along the existing supply curve at the same market price',
    ],
    rationale: 'Both a per-unit excise tax levied on sellers and higher sweetener input costs raise marginal production cost at every output level, reducing profitability and shifting the supply curve leftward.',
    wrongReasons: [
      'higher per-unit production taxes shrink margins at each price and contract supply leftward rather than expanding output.',
      'excise taxes levied on producers enter firm cost functions directly and shift the supply curve leftward.',
      'quantity supplied rises along a fixed supply curve only when the product market price increases, not when producer taxes increase.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'SK2', cognitiveProcess: 'distinguish', difficulty: 'moderate',
    prompt: 'Which event causes an upward movement along the existing supply curve for commercial lumber rather than shifting the lumber supply curve?',
    answer: 'A housing construction boom pushes the equilibrium price of lumber higher',
    distractors: [
      'Wildfires destroy 20% of harvestable timber stands across western forests',
      'Sawmills adopt automated laser cutting equipment that speeds board milling',
      'Diesel freight fuel prices double across every regional trucking corridor',
    ],
    rationale: 'A housing boom shifts lumber demand rightward, raising the market price of lumber and inducing sawmills to increase quantity supplied along their existing upward-sloping supply curve.',
    wrongReasons: [
      'wildfire timber destruction reduces available raw-material resources and shifts the entire lumber supply curve leftward.',
      'automated laser milling technology lowers unit production costs and shifts the entire lumber supply curve rightward.',
      'higher diesel transport costs raise input delivery expenses and shift the lumber supply curve leftward.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'SK2', cognitiveProcess: 'predict', difficulty: 'moderate',
    prompt: 'Grain farmers expect wheat prices to jump 40% next autumn after severe overseas droughts. How does this price expectation affect the current summer supply of wheat offered for sale?',
    answer: 'Current supply shifts leftward as farmers store grain to sell later at higher prices',
    distractors: [
      'Current supply shifts rightward as farmers dump entire silos at low summer prices',
      'Current demand shifts leftward as overseas droughts expand global grain inventories',
      'Current supply stays fixed because expectations never enter producer decisions',
    ],
    rationale: 'Because storable commodities like wheat can be held in silos, expecting substantially higher future prices raises the opportunity cost of selling today, shifting current supply leftward.',
    wrongReasons: [
      'rational producers withhold storable output rather than dumping it when they expect markedly higher prices in the near future.',
      'overseas droughts reduce global grain inventories rather than expanding them or lowering current buyer demand.',
      'expected future prices are a core non-price determinant of current supply for storable goods.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'SK3', cognitiveProcess: 'calculate', difficulty: 'moderate',
    prompt: 'A regional bicycle market has demand Qd = 100 - 2P and supply Qs = 20 + 2P, where P is price in dollars and Q is weekly quantity. What are the market-clearing equilibrium price and quantity?',
    answer: 'Equilibrium price is $20 and equilibrium quantity is 60 bicycles per week',
    distractors: [
      'Equilibrium price is $40 and equilibrium quantity is 20 bicycles per week',
      'Equilibrium price is $25 and equilibrium quantity is 50 bicycles per week',
      'Equilibrium price is $30 and equilibrium quantity is 80 bicycles per week',
    ],
    rationale: 'Setting Qd = Qs yields 100 - 2P = 20 + 2P, so 4P = 80 and P* = $20; substituting P* = 20 back into either equation gives Q* = 100 - 40 = 60 bicycles per week.',
    wrongReasons: [
      'at $40, Qd = 20 while Qs = 100, creating an 80-bicycle surplus rather than market-clearing equilibrium.',
      'at $25, Qd = 50 while Qs = 70, leaving a 20-bicycle excess supply rather than equal quantities.',
      'at $30, Qd = 40 while Qs = 80, generating a 40-bicycle surplus instead of clearing the market.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'SK4', cognitiveProcess: 'predict', difficulty: 'moderate',
    prompt: 'In the commercial coffee bean market, severe frost damages Brazilian harvests at the same time a medical study publicizes health benefits of daily coffee drinking. What happens to equilibrium price and quantity?',
    answer: 'Equilibrium price rises unambiguously while equilibrium quantity is indeterminate',
    distractors: [
      'Equilibrium quantity rises unambiguously while equilibrium price is indeterminate',
      'Both equilibrium price and equilibrium quantity fall across global exchanges',
      'Equilibrium price stays constant because supply and demand shifts always cancel',
    ],
    rationale: 'Harvest frost shifts supply leftward (raising P, lowering Q) while positive health news shifts demand rightward (raising P, raising Q); both push price upward, leaving quantity dependent on relative shift sizes.',
    wrongReasons: [
      'supply moving left pulls quantity down while demand moving right pulls quantity up, making quantity—not price—indeterminate.',
      'neither leftward supply nor rightward demand pushes equilibrium price downward; both exert strong upward price pressure.',
      'simultaneous opposite-impact shifts rarely match in exact magnitude, and both shifts reinforce higher equilibrium prices here.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'SK4', cognitiveProcess: 'analyze', difficulty: 'foundational',
    prompt: 'A city enacts a binding rent-control price ceiling set $400 per month below the market-clearing equilibrium rent for one-bedroom apartments. What immediate disequilibrium condition results?',
    answer: 'A persistent housing shortage because quantity demanded exceeds quantity supplied',
    distractors: [
      'A persistent housing surplus because landlords build excess vacant apartments',
      'No market effect because binding ceilings always sit above equilibrium prices',
      'A rightward shift of apartment supply as construction firms earn higher margins',
    ],
    rationale: 'A binding price ceiling holds the legal price below equilibrium, stimulating quantity demanded while discouraging quantity supplied and preventing price rises from eliminating the resulting shortage.',
    wrongReasons: [
      'surpluses arise from binding price floors set above equilibrium rather than price ceilings held below equilibrium.',
      'a ceiling placed above equilibrium is non-binding; a binding ceiling sits strictly below equilibrium and actively causes shortages.',
      'capping rents below market-clearing levels lowers landlord returns and discourages rather than expands new apartment supply.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'SK4', cognitiveProcess: 'predict', difficulty: 'challenging',
    prompt: 'In the smartphone market, global consumer incomes decline (smartphones are normal goods) at the exact same time rare-earth assembly costs fall dramatically. What happens to equilibrium price and quantity?',
    answer: 'Equilibrium price falls unambiguously while equilibrium quantity is indeterminate',
    distractors: [
      'Equilibrium quantity falls unambiguously while equilibrium price stays unchanged',
      'Equilibrium price rises unambiguously while equilibrium quantity increases',
      'Both equilibrium price and equilibrium quantity rise steadily over the quarter',
    ],
    rationale: 'Lower income shifts demand for normal smartphones leftward (lowering P and Q) while cheaper inputs shift supply rightward (lowering P and raising Q); both lower price while pulling quantity in opposite directions.',
    wrongReasons: [
      'falling demand reduces quantity while expanding supply raises quantity, so net quantity change cannot be signed without shift magnitudes.',
      'neither leftward demand nor rightward supply creates upward pressure on equilibrium smartphone prices.',
      'when demand contracts and supply expands simultaneously, price unambiguously drops rather than rising.',
    ],
  },

  // ================= UNIT 2: ECONOMIC INDICATORS AND THE BUSINESS CYCLE (32 items, 2.1-2.7) =================
  {
    unit: 2, topicId: '2.1', practiceId: 'SK3', cognitiveProcess: 'calculate', difficulty: 'foundational',
    prompt: 'In a given year, Country Atlas records Personal Consumption Expenditures = $900B, Gross Private Domestic Investment = $250B, Government Purchases = $300B, Exports = $120B, Imports = $170B, and Pension Transfers = $85B. What is Nominal GDP?',
    answer: '$1,400 billion using the expenditure approach',
    distractors: [
      '$1,485 billion including public pension transfers',
      '$1,500 billion by adding imports to domestic output',
      '$1,570 billion by omitting import subtractions',
    ],
    rationale: 'Expenditure GDP equals C + I + G + (X - M) = 900 + 250 + 300 + (120 - 170) = $1,400 billion; pension transfer payments are excluded because they do not purchase newly produced goods or services.',
    wrongReasons: [
      'adding $85 billion in pension transfers double-counts funds that enter GDP only if and when recipients spend them on Consumption.',
      'imports represent foreign production rather than domestic output and must be subtracted rather than added to exports.',
      'failing to subtract $170 billion in imports overstates domestic production by counting foreign-made goods inside domestic GDP.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'SK1', cognitiveProcess: 'classify', difficulty: 'foundational',
    prompt: 'A domestic appliance manufacturer produces 4,000 refrigerators in November that remain unsold inside its warehouse on December 31. How does this unsold output affect current-year GDP?',
    answer: 'It adds to current-year GDP as positive inventory change inside Investment (I)',
    distractors: [
      'It is excluded from current-year GDP until retail customers purchase the units next year',
      'It is recorded inside Government Purchases (G) as a national reserve asset',
      'It is subtracted from Consumption (C) as a sign of business overproduction',
    ],
    rationale: 'GDP measures output produced during the calendar year regardless of sale date; unsold newly produced goods enter current-year Gross Private Domestic Investment (I) as positive inventory accumulation.',
    wrongReasons: [
      'waiting until next year would misattribute current-year factory production to the wrong calendar year and distort real output growth.',
      'private factory inventories belong to private domestic firms rather than federal, state, or local government purchases.',
      'unsold inventories represent positive production added to Investment rather than a negative deduction from household Consumption.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'SK2', cognitiveProcess: 'explain', difficulty: 'foundational',
    prompt: 'Why does the Bureau of Economic Analysis exclude steel sold by a mill to an automobile factory from direct GDP summation while counting the finished sedan sold to a household?',
    answer: 'To avoid double counting because the steel value is embedded in the final sedan price',
    distractors: [
      'Because domestic steel mills are classified as foreign-owned import producers',
      'Because intermediate industrial inputs generate zero wages or profits for workers',
      'Because GDP includes only consumer services rather than manufactured goods',
    ],
    rationale: 'The market price of the finished automobile already incorporates the value added at every upstream stage including steel milling; counting intermediate steel separately would double-count the same output.',
    wrongReasons: [
      'domestic steel mills produce inside national borders and are excluded as intermediate goods, not because they are imports.',
      'steel mills pay substantial wages, rent, and profits that appear accurately in the income approach and final-good value added.',
      'GDP counts both final manufactured goods and final services produced domestically during the year.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'SK1', cognitiveProcess: 'interpret', difficulty: 'foundational',
    prompt: 'In the macroeconomic circular flow diagram, what flows directly from households to firms through the factor (resource) market?',
    answer: 'Land, labor, capital, and entrepreneurship supplied in exchange for factor incomes',
    distractors: [
      'Final consumer goods and services purchased using after-tax disposable earnings',
      'Corporate income tax receipts collected directly by local municipal treasuries',
      'Newly printed paper currency issued directly by retail households to banks',
    ],
    rationale: 'Households own the productive resources—land, labor, capital, and entrepreneurship—and supply them to firms in factor markets in return for wages, rent, interest, and profits.',
    wrongReasons: [
      'final consumer goods flow from firms to households through the product market rather than from households to firms in factor markets.',
      'tax receipts flow to the public sector rather than representing factor inputs supplied by households to private firms.',
      'central banks—not households—issue currency, and money payments flow from firms to households in the factor market.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'SK2', cognitiveProcess: 'classify', difficulty: 'moderate',
    prompt: 'A U.S. family buys a newly constructed home for $420,000, pays $18,000 for a used minivan from a private neighbor, and purchases $10,000 in corporate stock shares. How much do these three transactions add directly to current U.S. GDP?',
    answer: '$420,000 counted inside Gross Private Domestic Investment (I)',
    distractors: [
      '$448,000 counted across Consumption and Investment combined',
      '$430,000 combining the new home and the corporate stock shares',
      '$18,000 because residential homes are excluded from GDP accounting',
    ],
    rationale: 'New residential construction enters Investment (I) at $420,000; private sales of used vehicles and secondary-market corporate stock trades represent ownership transfers of existing assets and add $0 to current GDP.',
    wrongReasons: [
      'adding used-car purchases and stock shares double-counts prior-year production and mixes purely financial asset transfers into GDP.',
      'buying corporate stock transfers ownership claims without creating new physical output or capital equipment.',
      'new residential construction is explicitly counted in Investment (I), whereas used-vehicle transfers are excluded.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'SK2', cognitiveProcess: 'evaluate', difficulty: 'foundational',
    prompt: 'Two countries report identical real GDP per capita of $42,000, yet residents in Country A average 35-hour workweeks with clean urban air while residents in Country B average 55-hour workweeks alongside heavy smog. What limitation of GDP does this highlight?',
    answer: 'GDP omits the welfare value of leisure time and environmental quality',
    distractors: [
      'GDP overstates living standards by deducting all household medical outlays',
      'GDP counts unpaid volunteer environmental cleanup twice in real output',
      'GDP measures only agricultural output while ignoring urban manufacturing',
    ],
    rationale: 'Because GDP tracks market transactions only, it ignores nonmarket welfare factors such as leisure hours, environmental degradation, health outcomes, and unpaid community work.',
    wrongReasons: [
      'GDP actually includes paid medical spending rather than deducting health outlays from output.',
      'unpaid volunteer work is excluded from GDP entirely rather than counted twice.',
      'GDP captures all final market sectors including manufacturing and services rather than agriculture alone.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'SK2', cognitiveProcess: 'analyze', difficulty: 'foundational',
    prompt: 'If thousands of parents shift from unpaid at-home childcare to hiring licensed commercial daycare centers while taking paid office jobs, how does measured GDP change?',
    answer: 'Measured GDP rises substantially because nonmarket work shifts into market transactions',
    distractors: [
      'Measured GDP stays identical because total childcare hours performed are unchanged',
      'Measured GDP declines because commercial daycare fees are intermediate inputs',
      'Measured GDP falls because household leisure time is automatically taxed',
    ],
    rationale: 'Unpaid household childcare is excluded from GDP, whereas paid daycare services and paid office work generate recorded market income and expenditure, causing measured GDP to jump even though real caregiving existed before.',
    wrongReasons: [
      'national income accounts track paid market activity only, so moving work from unpaid home care into paid markets boosts measured GDP.',
      'daycare purchased by households is a final consumer service entering C rather than an excluded intermediate input.',
      'shifting into paid market jobs raises rather than lowers recorded GDP regardless of tax brackets.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'SK2', cognitiveProcess: 'evaluate', difficulty: 'moderate',
    prompt: 'A hurricane destroys coastal bridges and homes, prompting $35 billion in federally funded reconstruction contracts over the next year. Why can this disaster cause measured GDP to rise despite lower societal wealth?',
    answer: 'GDP records current reconstruction spending without subtracting destroyed capital stock',
    distractors: [
      'GDP values destroyed coastal real estate as positive export revenue',
      'GDP excludes construction wages while counting insurance claims twice',
      'GDP adjusts downward only when hurricanes strike agricultural farmland',
    ],
    rationale: 'GDP measures the annual flow of new production and rebuilding outlays rather than net national wealth; it counts the $35 billion reconstruction boom while failing to subtract the lost existing structures.',
    wrongReasons: [
      'destroyed domestic homes are neither exports nor positive foreign sales in balance of payments accounting.',
      'construction labor wages are explicitly included in GDP, whereas pure insurance payouts are transfers rather than double-counted output.',
      'GDP treats capital destruction identically across coastal cities and farmland by omitting stock losses from flow production.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'SK1', cognitiveProcess: 'identify', difficulty: 'foundational',
    prompt: 'Which economic activity is omitted from official GDP statistics, causing official GDP to understate total economic activity in economies with large informal cash sectors?',
    answer: 'Unreported cash-only home repairs and underground barter transactions',
    distractors: [
      'New commercial hospital wings financed through state municipal bonds',
      'Retail grocery sales paid using debit cards at regional supermarkets',
      'Software subscriptions exported by domestic firms to European clients',
    ],
    rationale: 'Because unreported cash transactions and barter activity escape tax records and business surveys, the underground or informal economy is largely excluded from official GDP estimates.',
    wrongReasons: [
      'new hospital construction represents recorded public or private investment spending fully captured in GDP.',
      'retail supermarket sales are standard final consumption transactions measured directly in C.',
      'software exported to foreign buyers is counted directly in domestic Exports (X).',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'SK3', cognitiveProcess: 'calculate', difficulty: 'foundational',
    prompt: 'A country has a working-age civilian population of 250 million, with 188 million employed and 12 million jobless and actively seeking work. What are its official unemployment rate and labor force participation rate (LFPR)?',
    answer: 'Unemployment rate is 6.0% and LFPR is 80.0%',
    distractors: [
      'Unemployment rate is 4.8% and LFPR is 75.2%',
      'Unemployment rate is 6.4% and LFPR is 80.0%',
      'Unemployment rate is 6.0% and LFPR is 75.2%',
    ],
    rationale: 'Labor force equals 188M + 12M = 200M. The unemployment rate is (12M / 200M) x 100 = 6.0%, and the labor force participation rate is (200M / 250M) x 100 = 80.0%.',
    wrongReasons: [
      '4.8% divides 12M by the entire 250M working-age population instead of the 200M labor force, and 75.2% counts only employed workers.',
      '6.4% erroneously divides 12M unemployed by 188M employed instead of the combined 200M labor force.',
      '75.2% equals 188M / 250M (the employment-population ratio) rather than the 200M / 250M labor force participation rate.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'SK3', cognitiveProcess: 'calculate', difficulty: 'moderate',
    prompt: 'In an economy where the actual unemployment rate is 7.4%, frictional unemployment is 2.8%, and structural unemployment is 1.9%, what are the natural rate of unemployment (NRU) and the cyclical unemployment rate?',
    answer: 'NRU is 4.7% and cyclical unemployment is 2.7%',
    distractors: [
      'NRU is 2.8% and cyclical unemployment is 4.6%',
      'NRU is 7.4% and cyclical unemployment is 0.0%',
      'NRU is 5.5% and cyclical unemployment is 1.9%',
    ],
    rationale: 'The natural rate of unemployment equals frictional plus structural unemployment (2.8% + 1.9% = 4.7%), leaving cyclical unemployment equal to actual minus NRU (7.4% - 4.7% = 2.7%).',
    wrongReasons: [
      '2.8% omits structural unemployment from the natural rate, overstating cyclical joblessness by 1.9 percentage points.',
      'treating actual 7.4% unemployment as NRU ignores the 2.7% cyclical shortfall above frictional and structural levels.',
      'subtracting only structural unemployment from 7.4% misidentifies the natural rate and confuses structural with cyclical unemployment.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'SK1', cognitiveProcess: 'classify', difficulty: 'foundational',
    prompt: 'A recent university graduate spends five weeks interviewing with engineering firms across three cities before accepting a well-matched position. What type of unemployment does this five-week search illustrate?',
    answer: 'Frictional unemployment reflecting voluntary time spent matching skills to openings',
    distractors: [
      'Cyclical unemployment caused by a nationwide collapse in aggregate demand',
      'Structural unemployment caused by permanent obsolescence of engineering degrees',
      'Seasonal unemployment limited strictly to winter agricultural shutdowns',
    ],
    rationale: 'Frictional unemployment arises naturally and temporarily when new entrants or job switchers take time to search and match their qualifications with available job vacancies.',
    wrongReasons: [
      'cyclical unemployment occurs when economy-wide recessions eliminate jobs across industries rather than during routine graduate job search.',
      'structural unemployment reflects a lasting mismatch between worker skills and labor market demand, whereas engineering vacancies exist here.',
      'seasonal unemployment stems from predictable calendar weather or holiday demand cycles rather than post-graduation career matching.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'SK1', cognitiveProcess: 'classify', difficulty: 'foundational',
    prompt: 'Automated optical scanners permanently replace highway toll-booth collectors across a state, leaving displaced collectors without digital-network skills for new job openings. What type of unemployment results?',
    answer: 'Structural unemployment driven by technological skill mismatch',
    distractors: [
      'Frictional unemployment driven by brief voluntary vacation transitions',
      'Cyclical unemployment driven by a temporary two-quarter dip in consumer spending',
      'Discouraged employment caused by rising part-time retail hiring',
    ],
    rationale: 'Structural unemployment persists when technological change or geographic shifts permanently eliminate certain occupations and create a mismatch between displaced workers skills and emerging job requirements.',
    wrongReasons: [
      'frictional unemployment involves short-term search between available jobs matching a worker existing skills rather than permanent job elimination.',
      'cyclical unemployment tracks short-run aggregate demand recessions rather than permanent automation of a specific occupation.',
      'part-time hiring counts as employed in official statistics rather than describing permanent technological displacement.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'SK2', cognitiveProcess: 'evaluate', difficulty: 'moderate',
    prompt: 'Why do labor economists argue that the official U-3 headline unemployment rate can understate true labor-market distress during a deep recession?',
    answer: 'Discouraged workers leave the labor force and involuntary part-time workers count as employed',
    distractors: [
      'Retired seniors and full-time middle school students are counted inside the unemployed total',
      'Employed workers holding two separate jobs are counted twice in the unemployed numerator',
      'Salaried corporate executives are automatically classified as cyclically unemployed',
    ],
    rationale: 'The headline U-3 metric excludes discouraged workers who stopped searching in the past four weeks and counts underemployed part-time workers seeking full-time schedules as fully employed, understating total labor slack.',
    wrongReasons: [
      'retirees and children under age 16 are excluded from the civilian labor force entirely rather than counted as unemployed.',
      'multiple jobholders are counted once as employed rather than being placed into the unemployed numerator.',
      'employed corporate executives count as employed regardless of business-cycle conditions.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'SK3', cognitiveProcess: 'calculate', difficulty: 'foundational',
    prompt: 'The cost of a fixed urban consumer market basket rises from $250 in the base year to $275 in Year 2. What is the Consumer Price Index (CPI) in Year 2?',
    answer: '110, indicating consumer basket prices are 10% above the base year',
    distractors: [
      '125, indicating consumer basket prices rose by $25 percentage points',
      '90.9, dividing the base-year basket cost by the current-year basket cost',
      '25, reporting the raw dollar change without indexing to base 100',
    ],
    rationale: 'CPI equals (Current Basket Cost / Base Basket Cost) x 100 = ($275 / $250) x 100 = 110, showing that the fixed consumer basket costs 10% more than in the base year (CPI = 100).',
    wrongReasons: [
      'adding the raw $25 dollar increase directly to 100 ignores the $250 base cost denominator and overstates the index.',
      'dividing $250 by $275 inverts the CPI formula, wrongly suggesting that prices fell below the base-year level.',
      'CPI is normalized to 100 in the base year rather than reporting raw dollar differences.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'SK3', cognitiveProcess: 'calculate', difficulty: 'foundational',
    prompt: 'An economy Consumer Price Index increases from 120 in Year 1 to 132 in Year 2. What is the annual inflation rate between Year 1 and Year 2?',
    answer: '10.0% annual inflation',
    distractors: [
      '12.0% annual inflation',
      '9.1% annual inflation',
      '32.0% annual inflation',
    ],
    rationale: 'Percentage inflation equals [(CPI_2 - CPI_1) / CPI_1] x 100 = [(132 - 120) / 120] x 100 = (12 / 120) x 100 = 10.0%.',
    wrongReasons: [
      '12.0% subtracts 132 - 120 without dividing by the Year 1 index of 120, which works only when the starting CPI equals 100.',
      '9.1% mistakenly divides the 12-point increase by the ending Year 2 CPI (132) instead of the starting Year 1 CPI (120).',
      '32.0% measures cumulative inflation since the base year (100) rather than the one-year change from Year 1 to Year 2.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'SK2', cognitiveProcess: 'compare', difficulty: 'moderate',
    prompt: 'If the price of imported European olive oil jumps 35% while the prices of all domestically produced U.S. goods remain unchanged, how do the U.S. CPI and U.S. GDP deflator respond?',
    answer: 'The U.S. CPI increases while the U.S. GDP deflator stays unchanged',
    distractors: [
      'The U.S. GDP deflator increases while the U.S. CPI stays unchanged',
      'Both the U.S. CPI and the U.S. GDP deflator increase by 35% identically',
      'Neither the U.S. CPI nor the U.S. GDP deflator changes because oil is food',
    ],
    rationale: 'CPI tracks a basket of goods bought by domestic consumers—including imported retail items like European olive oil—whereas the GDP deflator tracks only goods and services produced inside U.S. borders.',
    wrongReasons: [
      'this reverses the coverage boundary: imports enter consumer baskets (CPI) but are excluded from domestic production (GDP deflator).',
      'the GDP deflator excludes foreign-produced imports, and olive oil is only one small weight inside the overall CPI basket.',
      'food and beverages are major components of the urban consumer market basket tracked directly by the CPI.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'SK2', cognitiveProcess: 'evaluate', difficulty: 'moderate',
    prompt: 'Why can a fixed-weight Consumer Price Index slightly overstate true increases in household cost of living over several years?',
    answer: 'Substitution bias ignores shoppers switching away from pricier goods toward cheaper alternatives',
    distractors: [
      'Fixed weights automatically exclude housing rents and medical bills from urban baskets',
      'Substitution bias assumes consumers buy only luxury imports whenever inflation slows',
      'CPI recalculates all base-year prices downward every month whenever GDP expands',
    ],
    rationale: 'Because a fixed-basket CPI holds item quantities constant, it misses households substituting cheaper products (e.g., chicken for pricier beef) and can under-adjust for quality improvements and new goods, imparting an upward bias.',
    wrongReasons: [
      'housing shelter and medical care are large, explicitly weighted categories inside the official urban CPI market basket.',
      'substitution bias occurs because households switch toward relatively cheaper substitutes, not luxury imports.',
      'CPI uses fixed base-period weights over multi-year intervals rather than artificially slashing base prices during expansions.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'SK1', cognitiveProcess: 'distinguish', difficulty: 'foundational',
    prompt: 'Between 2023 and 2025, an economy annual CPI inflation rate declines steadily from 6.5% to 4.0% to 2.2%. Which macroeconomic term accurately describes this trend?',
    answer: 'Disinflation, because the aggregate price level is still rising at a slower pace',
    distractors: [
      'Deflation, because consumer prices are falling below their 2023 dollar levels',
      'Stagflation, because slowing inflation always requires rising unemployment rates',
      'Hyperinflation, because cumulative prices remain strictly above base index 100',
    ],
    rationale: 'Disinflation describes a decline in the positive rate of inflation—prices continue rising (+2.2%/yr), just less rapidly—whereas deflation requires a negative inflation rate where average prices actually fall.',
    wrongReasons: [
      'deflation occurs only when the inflation rate drops below 0% and the overall price level declines.',
      'stagflation combines rising inflation with falling output and rising unemployment rather than moderating inflation.',
      'hyperinflation refers to extraordinarily rapid, out-of-control inflation (typically exceeding 50% per month), not 2.2% annual inflation.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'SK2', cognitiveProcess: 'predict', difficulty: 'foundational',
    prompt: 'A bank issues a 30-year fixed-rate mortgage at 4.5% nominal interest when expected inflation is 2.0%. Shortly afterward, unanticipated inflation jumps permanently to 7.0%. Who gains and who loses in real terms?',
    answer: 'The homeowner borrower gains real purchasing power while the lending bank loses',
    distractors: [
      'The lending bank gains real purchasing power while the homeowner borrower loses',
      'Both borrower and bank gain equally because nominal mortgage payments stay unchanged',
      'Neither party is affected because fixed-rate loans automatically adjust for CPI jumps',
    ],
    rationale: 'Unanticipated inflation reduces the real interest rate from +2.5% to 4.5% - 7.0% = -2.5%, letting the borrower repay principal in dollars with lower purchasing power at the expense of the fixed-rate lender.',
    wrongReasons: [
      'fixed-rate lenders lose real purchasing power when unexpected inflation erodes the real value of fixed dollar repayments.',
      'unanticipated inflation redistributes real wealth between contracting parties rather than creating net real gains for both.',
      'fixed-rate mortgages hold nominal payments constant and do not index automatically to CPI surprises.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'SK2', cognitiveProcess: 'identify', difficulty: 'foundational',
    prompt: 'Which household group is most directly harmed in real purchasing power by an unexpected surge in annual inflation from 2% to 8%?',
    answer: 'Retirees living on a fixed nominal private pension with no cost-of-living adjustment',
    distractors: [
      'Small-business owners repaying large long-term loans locked at a 3% fixed interest rate',
      'Union workers whose wage contracts automatically index upward with every CPI release',
      'Homeowners holding 30-year fixed-rate mortgages while their nominal salaries rise 9%',
    ],
    rationale: 'Fixed nominal incomes without cost-of-living adjustments buy steadily fewer goods and services as consumer prices surge 8% per year, directly eroding real living standards.',
    wrongReasons: [
      'fixed-rate borrowers repay loans with less valuable dollars, reducing their real debt burden when inflation spikes unexpectedly.',
      'workers with full CPI cost-of-living wage indexing maintain stable real purchasing power despite higher inflation.',
      'homeowners whose nominal wages outpace inflation while holding fixed-rate debt gain on both earnings and debt relief.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'SK1', cognitiveProcess: 'identify', difficulty: 'moderate',
    prompt: 'During an episode of high inflation, restaurants spend substantial labor and printing funds revising printed menus, signage, and digital price catalogs every few weeks. What economic cost of inflation does this illustrate?',
    answer: 'Menu costs arising from the real resources used to update posted prices frequently',
    distractors: [
      'Shoe-leather costs arising from households making frequent trips to withdraw cash',
      'Cyclical unemployment costs caused by falling aggregate price levels in recessions',
      'Comparative advantage losses from binding domestic agricultural price floors',
    ],
    rationale: 'Menu costs represent the real staff time, printing, software, and administrative expenses firms incur to revise and communicate new prices repeatedly during inflationary periods.',
    wrongReasons: [
      'shoe-leather costs measure the time and effort spent minimizing cash holdings when inflation erodes money purchasing power, not price-reprinting expenses.',
      'cyclical unemployment stems from recessionary demand shortfalls rather than frequent upward price revisions.',
      'agricultural price floors are microeconomic market interventions unrelated to economy-wide inflation adjustment expenses.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'SK2', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'If a worker nominal hourly wage increases by 4% during a year in which the CPI rises by 6%, what happened to the worker real wage?',
    answer: 'The worker real wage fell by approximately 2%, reducing purchasing power',
    distractors: [
      'The worker real wage rose by approximately 10% across the calendar year',
      'The worker real wage increased by 4% because nominal pay climbed steadily',
      'The worker real wage remained unchanged because prices and wages both rose',
    ],
    rationale: 'Percentage change in real wage approximately equals percentage change in nominal wage minus inflation (4% - 6% = -2%), meaning the worker paycheck buys roughly 2% fewer goods and services.',
    wrongReasons: [
      'adding nominal wage growth and inflation confuses nominal price increases with real purchasing-power gains.',
      'looking only at the 4% nominal raise commits money illusion by ignoring the 6% rise in consumer living costs.',
      'real wages stay constant only when nominal wages rise at the exact same percentage rate as consumer prices.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'SK3', cognitiveProcess: 'calculate', difficulty: 'foundational',
    prompt: 'A simple economy produces only apples and bread. In the base year (Year 1), prices are $5 per crate of apples and $10 per case of bread. In Year 2, output is 40 crates of apples (priced at $6) and 30 cases of bread (priced at $12). What are Year 2 Nominal GDP and Real GDP?',
    answer: 'Nominal GDP is $600 and Real GDP is $500',
    distractors: [
      'Nominal GDP is $500 and Real GDP is $600',
      'Nominal GDP is $600 and Real GDP is $600',
      'Nominal GDP is $480 and Real GDP is $500',
    ],
    rationale: 'Year 2 Nominal GDP uses Year 2 prices: (40 x $6) + (30 x $12) = $240 + $360 = $600. Year 2 Real GDP uses Year 1 base prices: (40 x $5) + (30 x $10) = $200 + $300 = $500.',
    wrongReasons: [
      'swapping $500 and $600 reverses constant base-year pricing (Real GDP) and current-year pricing (Nominal GDP).',
      'Nominal GDP equals Real GDP only in the base year itself or when prices remain completely unchanged between years.',
      '40 x $6 plus 30 x $12 totals $600 rather than $480.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'SK3', cognitiveProcess: 'calculate', difficulty: 'foundational',
    prompt: 'Using the economy where Year 2 Nominal GDP is $600 and Year 2 Real GDP (in Year 1 base dollars) is $500, what is the Year 2 GDP deflator?',
    answer: '120, reflecting a 20% rise in domestic output prices since the base year',
    distractors: [
      '83.3, dividing Real GDP by Nominal GDP and multiplying by 100',
      '100, because the GDP deflator always remains fixed at 100 across years',
      '110, averaging nominal and real output growth between both years',
    ],
    rationale: 'The GDP deflator equals (Nominal GDP / Real GDP) x 100 = ($600 / $500) x 100 = 120, indicating domestic output prices rose 20% above the Year 1 base level of 100.',
    wrongReasons: [
      '83.3 inverts the deflator ratio by putting Real GDP in the numerator instead of Nominal GDP.',
      'the GDP deflator equals 100 strictly in the chosen base year and varies with domestic price changes in every other year.',
      'averaging nominal and real figures does not isolate the aggregate price ratio measured by the GDP deflator.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'SK3', cognitiveProcess: 'calculate', difficulty: 'moderate',
    prompt: 'Country Veridian reports Nominal GDP of $2,625 billion and a GDP deflator of 125 for the current year. What is Real GDP in base-year dollars?',
    answer: '$2,100 billion in constant base-year dollars',
    distractors: [
      '$3,281.25 billion after multiplying nominal GDP by 1.25',
      '$2,500 billion after subtracting the 125 deflator directly',
      '$2,750 billion after adding the 125 deflator to nominal output',
    ],
    rationale: 'Real GDP removes price-level inflation via (Nominal GDP / GDP Deflator) x 100 = ($2,625B / 125) x 100 = $2,100 billion in base-year dollars.',
    wrongReasons: [
      'multiplying by 1.25 inflates Nominal GDP upward instead of deflating away the 25% price increase.',
      'subtracting the index number 125 directly confuses an index ratio with a dollar amount.',
      'adding 125 to Nominal GDP double-counts inflation instead of converting current dollars into constant base dollars.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'SK2', cognitiveProcess: 'interpret', difficulty: 'foundational',
    prompt: 'Between Year 4 and Year 5, a nation Nominal GDP increases by 9% while its Real GDP increases by 2%. What does this gap primarily indicate?',
    answer: 'Domestic output prices rose by roughly 7% while physical production grew modestly',
    distractors: [
      'Physical output expanded by 11% while average domestic prices dropped 2%',
      'Population grew by 9% while aggregate domestic price levels fell sharply',
      'Nominal GDP declined in real terms because real growth remained positive',
    ],
    rationale: 'Because Nominal GDP growth approximately equals Real GDP growth plus GDP-deflator inflation, a 9% nominal gain paired with 2% real growth implies roughly 7% inflation in domestic output prices.',
    wrongReasons: [
      'physical production grew only 2% (Real GDP), not 11%, and domestic prices rose rather than fell.',
      'comparing nominal and real GDP isolates price-level inflation rather than measuring demographic population growth.',
      'positive 2% real GDP growth means physical output expanded rather than declined.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'SK2', cognitiveProcess: 'explain', difficulty: 'foundational',
    prompt: 'Why do macroeconomists rely on Real GDP rather than Nominal GDP when comparing physical production across different decades?',
    answer: 'Real GDP holds prices constant at base-year levels to isolate output volume changes',
    distractors: [
      'Real GDP includes unpaid household labor and underground cash markets directly',
      'Real GDP measures only foreign exports while excluding domestic consumer spending',
      'Real GDP eliminates every business-cycle fluctuation by averaging twenty-year trends',
    ],
    rationale: 'Nominal GDP rises whenever prices inflate even if physical production is flat; valuing every year quantities at constant base-year prices lets Real GDP measure true changes in output volume.',
    wrongReasons: [
      'Real GDP shares the same market-transaction scope as Nominal GDP and still omits nonmarket household work and underground markets.',
      'Real GDP covers all four expenditure components (C, I, G, and NX) rather than exports alone.',
      'Real GDP fluctuates clearly across recessions and expansions rather than smoothing away business cycles.',
    ],
  },
  {
    unit: 2, topicId: '2.7', practiceId: 'SK1', cognitiveProcess: 'identify', difficulty: 'foundational',
    prompt: 'On a business-cycle graph tracking real GDP over time, what marks the turning point where a contraction ends and a new economic expansion begins?',
    answer: 'The trough, where real output reaches its cyclical low before turning upward',
    distractors: [
      'The peak, where real output sits at its highest cyclical point above trend',
      'The long-run trend line, where cyclical unemployment remains permanently high',
      'The inflationary gap, where actual unemployment sits well below the natural rate',
    ],
    rationale: 'A business cycle progresses from expansion to peak, then contraction (recession) down to the trough—the lowest output turning point from which recovery and expansion begin.',
    wrongReasons: [
      'the peak marks the upper turning point where an expansion ends and a contraction begins, not the end of a recession.',
      'the upward-sloping trend line represents long-run potential output growth where cyclical unemployment is zero.',
      'an inflationary gap occurs near a cyclical peak above potential output rather than at the bottom of a contraction.',
    ],
  },
  {
    unit: 2, topicId: '2.7', practiceId: 'SK2', cognitiveProcess: 'interpret', difficulty: 'moderate',
    prompt: 'During a sharp cyclical contraction, actual real GDP falls well below potential full-employment output (Yf). Which combination of macroeconomic indicators typically accompanies this phase?',
    answer: 'Positive output shortfall (recessionary gap) and rising cyclical unemployment',
    distractors: [
      'Actual unemployment falling below the natural rate alongside accelerating wage booms',
      'Negative cyclical unemployment paired with acute shortages of factory workers',
      'Sustained outward shifts in long-run potential capacity driven by idle plants',
    ],
    rationale: 'When actual output drops below potential output Yf, the economy experiences a recessionary (negative) output gap characterized by weak demand, idle capacity, and rising cyclical unemployment above NRU.',
    wrongReasons: [
      'actual unemployment below NRU and booming wages characterize an overheating inflationary gap near a business-cycle peak.',
      'cyclical unemployment is positive—not negative—during a recession, and labor markets have surplus job seekers rather than acute shortages.',
      'idle plants reflect underutilized existing capacity rather than an outward expansion of potential GDP.',
    ],
  },
  {
    unit: 2, topicId: '2.7', practiceId: 'SK2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'An economy operates at a business-cycle peak where actual real GDP exceeds full-employment potential output (Yf). How can an economy temporarily produce above potential output?',
    answer: 'Firms run overtime shifts and employ workers above normal sustainable utilization',
    distractors: [
      'Potential output Yf represents an absolute physical ceiling that real GDP can never exceed',
      'Cyclical unemployment rises sharply to supply extra workers for weekend shifts',
      'The natural rate of unemployment drops permanently to 0.0% during every peak',
    ],
    rationale: 'Potential output Yf represents sustainable full-employment output, not an absolute physical maximum; during booms, firms temporarily surpass Yf through overtime hours, extra shifts, and pushing unemployment below NRU.',
    wrongReasons: [
      'actual output can temporarily exceed Yf during an inflationary gap, though rising wages and costs make that pace unsustainable long term.',
      'during a boom above Yf, actual unemployment falls below the natural rate rather than cyclical unemployment rising.',
      'frictional and structural turnover still persist during expansions, so the natural rate never falls to zero.',
    ],
  },
  {
    unit: 2, topicId: '2.7', practiceId: 'SK1', cognitiveProcess: 'interpret', difficulty: 'foundational',
    prompt: 'Why does the long-run growth trend line on a standard business-cycle chart slope steadily upward despite recurring recessions?',
    answer: 'Accumulating capital, education, and technology expand potential output over decades',
    distractors: [
      'Central banks print currency every year to raise the real trend line automatically',
      'Short-run recessions permanently increase full-employment output every cycle',
      'Measurement errors in the Consumer Price Index force real GDP upward every decade',
    ],
    rationale: 'While short-run real GDP oscillates around trend across business cycles, long-run potential output grows over decades through physical capital investment, human capital gains, labor growth, and technological progress.',
    wrongReasons: [
      'printing currency raises nominal GDP and prices in the long run without expanding real potential productive capacity.',
      'recessions temporarily depress actual output below trend and can even slow capital accumulation rather than raising potential output.',
      'real GDP uses the GDP deflator rather than CPI, and long-run growth reflects genuine productivity advances.',
    ],
  },
];

module.exports = { MACRO_ITEMS_U1_U2 };
