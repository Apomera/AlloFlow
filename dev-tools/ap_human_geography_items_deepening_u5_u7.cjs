#!/usr/bin/env node
'use strict';

// Additive deepening module for AP Human Geography — Units 5-7 (+60 original items).
// Unit 5: +20 (5.1-5.12 -> 56 total), Unit 6: +20 (6.1-6.11 -> 54 total),
// Unit 7: +20 (7.1-7.8 -> 52 total).
// Includes 6 programmatically verified quantitative math items registered in qa_ap_human_geography_foundation.cjs.

function item(unit, topicId, skillId, prompt, answer, distractors, rationale, wrongReasons, extra = {}) {
  return {
    unit,
    topicId,
    skillId,
    prompt,
    answer,
    distractors,
    rationale,
    wrongReasons,
    cognitiveProcess: extra.cognitiveProcess || 'apply',
    difficulty: extra.difficulty || 'moderate',
    mathCheckId: extra.mathCheckId || undefined,
  };
}

const ITEMS_DEEPENING_U5_U7 = Object.freeze([
  // ==================== UNIT 5: AGRICULTURE AND RURAL LAND USE (+20 items -> 56 total) ====================
  item(
    5, '5.1', 'SK2',
    'How do wet-rice terraces in humid subtropical East Asia contrast with cattle ranching across the semi-arid American West in terms of land intensity?',
    'Wet-rice cultivation is intensive (high labor/yield per hectare); cattle ranching is extensive (large land per unit output)',
    [
      'Cattle ranching is intensive urban greenhouse farming; wet-rice farming is extensive desert grazing',
      'Both systems rely exclusively on nomadic camel herds migrating across unowned alpine tundra',
      'Wet-rice farming requires zero irrigation water while semi-arid cattle ranching floods rice paddies',
    ],
    'Intensive agriculture invests high labor or capital on small fertile plots (like paddy rice or market gardening), whereas extensive agriculture spreads low per-hectare input across vast tracts (like pastoral nomadism or open-range ranching).',
    [
      'This reverses the two land-use categories: terraced wet-rice is intensely cultivated per hectare, whereas ranching is extensive.',
      'Neither subtropical paddy rice nor commercial Western ranching operates via nomadic camel herds on tundra.',
      'Wet-rice cultivation depends heavily on engineered paddy irrigation, whereas dryland ranching relies on sparse natural forage.',
    ],
    { cognitiveProcess: 'compare', difficulty: 'foundational' }
  ),
  item(
    5, '5.1', 'SK2',
    'Why do Mediterranean climate regions—such as coastal California, central Chile, southern Spain, and Western Cape South Africa—specialize in olives, grapes, citrus, and tree nuts?',
    'Mild wet winters and long hot dry summers suit drought-tolerant orchard crops and irrigated specialty horticulture',
    [
      'Year-round subzero arctic permafrost freezes soil continuously across all four coastal basins',
      'Daily equatorial monsoon cloudbursts flood Mediterranean orchards with 400 centimeters of rain',
      'Mediterranean zones prohibit export agriculture in favor of pure subsistence shifting cultivation',
    ],
    'Dry-summer subtropical (Mediterranean) climates along western continental margins provide abundant summer sunshine and mild winters ideal for high-value perennial vines, olives, almonds, and irrigated fruits.',
    [
      'Mediterranean coastal zones enjoy warm, frost-rare winters rather than subzero polar permafrost.',
      'Equatorial rainforest regions—not dry-summer Mediterranean coastal zones—receive heavy year-round tropical downpours.',
      'Mediterranean specialty horticulture is among the most commercialized, export-oriented farming systems worldwide.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    5, '5.2', 'SK4',
    'Comparing rural survey patterns across North America, how do Quebec’s French long-lot parcels differ spatially from the U.S. Midwest’s Township-and-Range grid?',
    'Long-lot farms form narrow parallel strips fronting a river or road; Township-and-Range creates uniform square sections',
    [
      'Township-and-Range traces irregular boulder-to-tree boundaries while long lots form perfect hexagons',
      'Long-lot surveys exclude river access completely while Township-and-Range follows winding creek bends',
      'Both systems produce irregular meandering property lines copied directly from medieval English manors',
    ],
    'French long-lot (seigneurial) strips gave every farm equitable waterfront and road frontage in Quebec and Louisiana, whereas the U.S. Land Ordinance of 1785 imposed a geometric rectangular Township-and-Range grid across the Midwest.',
    [
      'Irregular natural landmarks define English metes-and-bounds surveys rather than the geometric Midwest grid.',
      'Providing narrow waterfront access to every household was the primary spatial purpose of French long-lot strips.',
      'Medieval irregular metes-and-bounds prevailed along the U.S. East Coast, contrasting sharply with geometric grids and long lots.',
    ],
    { cognitiveProcess: 'compare', difficulty: 'foundational' }
  ),
  item(
    5, '5.2', 'SK4',
    'Why did colonial New England and many traditional European farming areas develop clustered rural villages, whereas the U.S. Great Plains developed dispersed isolated farmsteads?',
    'Clustered villages aided shared fields and defense; mechanized Plains farms favored isolated lots',
    [
      'Great Plains farmers refused to use roads or farm machinery and needed medieval stone walls',
      'New England settlers received 640-acre isolated homestead squares separated by five miles of desert',
      'Clustered villages can form only in tropical rainforests where crops grow strictly underground',
    ],
    'Settlement morphology reflects history, land tenure, and scale of farming: communal grazing and mutual defense favored nucleated villages, whereas large-scale private rectangular homesteads and machinery dispersed Plains farmhouses widely.',
    [
      'Plains farmsteads expanded specifically alongside railroads, steel plows, and mechanized tractors rather than medieval walls.',
      'Isolated rectangular homestead sections characterized the Western Homestead Act plains rather than colonial New England towns.',
      'Nucleated rural villages occur across temperate Europe, East Asia, and New England—not exclusively in tropical rainforests.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),
  item(
    5, '5.3', 'SK1',
    'Which pairing accurately matches two major independent First Agricultural Revolution hearths with staple crops originally domesticated there?',
    'Fertile Crescent (wheat and barley) and Mesoamerica (maize, squash, and beans)',
    [
      'Fertile Crescent (potatoes and cassava) and Andes Mountains (rice and soybeans)',
      'Sub-Saharan Africa (wheat and sheep) and East Asia (maize and turkeys)',
      'Northern Europe (cacao and llamas) and Australia (barley and coffee)',
    ],
    'Agriculture emerged independently in multiple ancient hearths—including Southwest Asia’s Fertile Crescent (wheat, barley, lentils), Mesoamerica (maize, beans, squash), the Andes (potatoes), East Asia (rice, millet), and Sub-Saharan Africa (sorghum, yams).',
    [
      'Potatoes and cassava originated in South America, while rice and soybeans were domesticated in East Asia.',
      'Maize and turkeys originated in Mesoamerica, whereas wheat and sheep came from Southwest Asia’s Fertile Crescent.',
      'Cacao and llamas are native to the Americas, and coffee originated in Ethiopia rather than Australia.',
    ],
    { cognitiveProcess: 'identify', difficulty: 'foundational' }
  ),
  item(
    5, '5.3', 'SK2',
    'How did the post-1492 Columbian Exchange permanently transform agricultural landscapes on both sides of the Atlantic?',
    'Maize and potatoes spread to Afro-Eurasia while wheat, cattle, horses, and coffee reached the Americas',
    [
      'All American staple crops went extinct while Europe abandoned wheat completely for wild berries',
      'Old World livestock refused to survive in the Americas while potatoes grew only inside Andean caves',
      'Agricultural diffusion halted entirely after 1500 because oceans blocked seed shipments',
    ],
    'Transoceanic exchange redistributed domesticated crops and livestock globally—integrating Irish potatoes, Italian tomatoes, African cassava, Argentine cattle, and Brazilian coffee into regional cuisines and export economies.',
    [
      'New World staples thrived globally and fueled rapid Afro-Eurasian population growth alongside continuing wheat cultivation.',
      'Cattle, horses, pigs, and sheep multiplied rapidly across American grasslands, and potatoes flourished across northern Europe.',
      'Maritime galleons and plantation empires dramatically accelerated intercontinental seed and livestock diffusion after 1492.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    5, '5.4', 'SK2',
    'How did the Second Agricultural Revolution (seventeenth–nineteenth centuries) directly accelerate the Industrial Revolution and urbanization in Great Britain?',
    'Crop rotation, enclosure, and seed drills raised yields while freeing rural workers for factories',
    [
      'Enclosure laws guaranteed every rural peasant ten acres of communal pasture, ending factory migration',
      'Returning to medieval two-field fallow cycles cut wheat output in half and emptied London',
      'Genetically modified herbicide-tolerant soybeans eliminated all British hand plows in 1720',
    ],
    'Higher per-acre yields and labor-saving machinery fed growing urban populations reliably, while parliamentary enclosure displaced cottagers from common lands into industrial textile towns.',
    [
      'Parliamentary enclosure privatized communal pastures into consolidated commercial estates, pushing displaced laborers to cities.',
      'Norfolk four-field rotation eliminated idle fallow years and substantially expanded grain and livestock output.',
      'Genetic engineering emerged in the late twentieth century—more than two centuries after Britain’s Second Agricultural Revolution.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),
  item(
    5, '5.5', 'SK2',
    'Why did the Green Revolution dramatically boost wheat and rice harvests across India and Mexico yet achieve much slower gains across parts of Sub-Saharan Africa?',
    'Hybrids favored irrigated wheat/rice and needed costly fertilizers scarce in rain-fed African farms',
    [
      'African soils are physically incapable of growing sorghum, millet, cassava, or maize',
      'Green Revolution agronomists prohibited sharing hybrid wheat seeds outside Western Europe',
      'Sub-Saharan Africa already possessed universal electric irrigation canals covering every desert basin',
    ],
    'Early Green Revolution research centered on wheat, rice, and maize requiring dependable irrigation, synthetic fertilizers, and transport credit—inputs less accessible across rain-fed, diverse African smallholder crops like sorghum and millet.',
    [
      'Sub-Saharan Africa hosts diverse, resilient indigenous staples like sorghum, millet, yams, and teff well suited to local climates.',
      'Mexico (CIMMYT) and the Philippines (IRRI) actively distributed Green Revolution seeds across Asia and Latin America.',
      'Limited rural irrigation, transport roads, and credit access—not excess canals—constrained early African adoption.',
    ],
    { cognitiveProcess: 'analyze', difficulty: 'moderate' }
  ),
  item(
    5, '5.5', 'SK2',
    'What ecological and socioeconomic trade-offs emerged in regions of heavy Green Revolution adoption such as Punjab, India?',
    'Depleted aquifers, chemical runoff, narrower seed diversity, and smallholder input debt',
    [
      'Elimination of all synthetic chemicals alongside rising water tables in every desert basin',
      'Complete equality of farm wealth as smallholders bought zero purchased inputs',
      'Total collapse of Indian grain harvests forcing permanent reliance on medieval hand sickles',
    ],
    'While preventing widespread famine, input-intensive monoculture drew down tube-well aquifers, caused chemical runoff and soil salinization, narrowed seed biodiversity, and squeezed poorer farmers unable to finance annual seed-and-fertilizer packages.',
    [
      'High-yield varieties required heavier chemical fertilizer application and intensive groundwater pumping rather than less.',
      'Higher capital requirements for seeds, pumps, and agrochemicals disproportionately benefited wealthier commercial farms.',
      'Indian wheat and rice yields multiplied dramatically under the Green Revolution despite mounting ecological strain.',
    ],
    { cognitiveProcess: 'evaluate', difficulty: 'moderate' }
  ),
  item(
    5, '5.6', 'SK2',
    'Why do large tropical commercial plantations—producing bananas, coffee, cacao, tea, or rubber—commonly operate in lower-income equatorial countries while serving consumers mainly in wealthy temperate markets?',
    'Warm tropical climates and low-wage rural labor lower production costs for crops unable to grow in temperate zones',
    [
      'Temperate northern climates grow bananas and cacao far more cheaply than equatorial lowlands',
      'Tropical plantation crops are consumed exclusively inside local subsistence villages with zero exports',
      'Cold-storage ships prohibit carrying tropical fruit across the Equator under international law',
    ],
    'Historically rooted in colonial export enclaves and sustained by global agribusiness, plantations capitalize on equatorial climates and lower land/labor costs to ship high-demand cash crops to temperate core markets.',
    [
      'Frost-sensitive tropical crops like cacao, bananas, and rubber require equatorial heat and humidity absent in northern climates.',
      'Commercial plantations specialize overwhelmingly in export commodities bound for North American, European, and East Asian buyers.',
      'Refrigerated container vessels ("reefers") actively facilitate global year-round export of tropical produce.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    5, '5.7', 'SK2',
    'How does vertical integration in modern poultry or pork agribusiness alter the relationship between family contract growers and multinational food corporations?',
    'One firm controls feed, genetics, processing, and retail contracts while farmers supply barns and bear local debt risk',
    [
      'Independent small farmers set national supermarket meat prices directly without corporate contracts',
      'Multinational firms sell off all slaughterhouses so every urban shopper raises livestock personally',
      'Vertical integration prohibits economies of scale and forces feedlots to shrink below ten animals',
    ],
    'Vertically integrated agribusinesses coordinate every link of the commodity chain—from breeding stock and feed mills to slaughtering and distribution—capturing economies of scale while shifting barn financing and environmental compliance onto contract growers.',
    [
      'Contract growers generally accept fixed integrator pricing and strict production specs rather than setting retail prices.',
      'Vertical integration consolidates processing and distribution under large firms rather than returning livestock raising to cities.',
      'Maximizing economies of scale through large concentrated feeding operations is a core hallmark of modern agribusiness.',
    ],
    { cognitiveProcess: 'analyze', difficulty: 'moderate' }
  ),
  item(
    5, '5.7', 'SK5',
    'Why have average farm sizes grown substantially in the United States, Canada, and Brazil since 1950 while the total number of farms declined?',
    'Mechanization, capital-intensive inputs, and economies of scale favor large consolidated commercial operations',
    [
      'National land-reform laws broke every large commercial grain farm into one-acre garden plots',
      'Farm machinery became obsolete so families abandoned tractors in favor of draft oxen',
      'Urban consumers stopped buying grain, dairy, and oilseeds after 1960',
    ],
    'Expensive combines, precision GPS planters, and bulk commodity pricing reward larger acreage with lower unit costs, driving steady farm consolidation and shrinking rural agricultural employment.',
    [
      'North American and Brazilian agriculture underwent consolidation into larger commercial units rather than fragmentation into tiny plots.',
      'High-horsepower tractors, harvesters, and precision biotech dramatically increased the acreage one operator could manage.',
      'Rising global demand for grain, meat, and biofuels expanded commercial farm output even as farm counts fell.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    5, '5.8', 'SK3',
    'In a Von Thünen bid-rent problem, a specialty dairy farmer produces 8 tons of milk per hectare sold at $40 per ton in the central market, with production cost $15 per ton and freight cost $1.25 per ton per kilometer. What is the farmer’s locational rent at a distance of 12 kilometers?',
    '$80 per hectare at 12 kilometers from market',
    [
      '$200 per hectare at 12 kilometers from market',
      '$120 per hectare at 12 kilometers from market',
      '$40 per hectare at 12 kilometers from market',
    ],
    'Using R = Y(p - c) - YFd: R = 8(40 - 15) - 8(1.25)(12) = 8(25) - 10(12) = 200 - 120 = $80 per hectare—showing how transport outlay reduces net land rent steadily with distance.',
    [
      '$200 per hectare computes net farm revenue directly at the market gate (d = 0) without deducting the $120 transport expense.',
      '$120 per hectare equals the total freight cost over 12 kilometers rather than the remaining locational rent earned.',
      '$40 per hectare understates net profit by half, miscalculating either yield or per-ton transport rate.',
    ],
    { cognitiveProcess: 'calculate', difficulty: 'challenge', mathCheckId: 'math-u5-vt-rent-2' }
  ),
  item(
    5, '5.8', 'SK3',
    'Two competing crops around a Von Thünen market have linear bid-rent curves: Greenhouse Herbs yield R = 240 - 8d ($/ha) and Field Grains yield R = 140 - 3d ($/ha), where d is kilometers from market. At what distance does Field Grain outbid Greenhouse Herbs?',
    '20 kilometers from the central market',
    [
      '10 kilometers from the central market',
      '30 kilometers from the central market',
      '40 kilometers from the central market',
    ],
    'Setting the two bid-rent equations equal gives 240 - 8d = 140 - 3d, so 100 = 5d and d = 20 kilometers; inside 20 km herbs pay higher rent, while beyond 20 km grains outbid herbs.',
    [
      '10 kilometers leaves herbs paying $160/ha versus only $110/ha for grain, well short of the crossover boundary.',
      '30 kilometers exceeds the crossover point—at d = 30 km herbs have already dropped to $0/ha while grain earns $50/ha.',
      '40 kilometers assumes a shallower slope difference than 5 dollars per kilometer between the two crops.',
    ],
    { cognitiveProcess: 'calculate', difficulty: 'challenge', mathCheckId: 'math-u5-vt-crossover-2' }
  ),
  item(
    5, '5.9', 'SK2',
    'How have refrigerated container ships, air freight, and global commodity chains modified Von Thünen’s nineteenth-century concentric rings on a global scale?',
    'Perishable flowers, berries, and dairy now travel across hemispheres, stretching rings into a global core-periphery pattern',
    [
      'Modern refrigeration forced all fresh vegetables to grow strictly within five miles of city hall',
      'Air freight completely eliminated transport costs, making land values identical everywhere on Earth',
      'Global trade ended specialization so every country produces 100% of its own winter produce indoors',
    ],
    'Cold-chain logistics let Kenyan roses, Chilean grapes, and New Zealand dairy reach distant northern supermarkets rapidly—scaling Von Thünen’s logic globally while climate, tariffs, and multiple urban hubs distort simple concentric circles.',
    [
      'Refrigeration expanded—rather than contracted—the distance perishable produce can travel to distant urban consumers.',
      'Air freight lowers transit time yet carries steep fuel costs, so land values and crop siting remain strongly differentiated.',
      'Global commodity chains deepened counter-seasonal specialization rather than ending international produce trade.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'moderate' }
  ),
  item(
    5, '5.9', 'SK2',
    'Why are commodity-dependent developing countries that rely heavily on one or two agricultural exports (such as cocoa or coffee) economically vulnerable in the global food system?',
    'Volatile world commodity prices, droughts, and foreign processing capture keep local export earnings unstable',
    [
      'Global buyers pay double the market price whenever tropical harvests exceed annual demand',
      'Single-crop exporters automatically capture 95% of final supermarket retail value in Europe',
      'Monocrop exports permanently shield rural farmers from weather shocks and plant blights',
    ],
    'Raw agricultural commodities face sharp global price swings, climate risk, and unequal value chains in which overseas roasters, shippers, and retailers capture most value added—spurring fair-trade and value-added local processing efforts.',
    [
      'Bumper global harvests typically push raw commodity prices downward rather than doubling export payouts.',
      'Most retail value accrues to downstream brand roasters, packaging, and supermarkets in importing countries.',
      'Dependence on a single monocrop magnifies vulnerability to fungal blights (such as coffee rust) and drought.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),
  item(
    5, '5.10', 'SK2',
    'How does prolonged flood irrigation in arid agricultural basins—such as Iraq’s Mesopotamian plain or California’s San Joaquin Valley—trigger soil salinization?',
    'Intense surface evaporation leaves dissolved mineral salts behind in topsoil until roots can no longer absorb water',
    [
      'Irrigation canals wash away all natural soil minerals so deserts turn permanently into rainforest',
      'Cold arctic glaciers freeze topsoil salts into solid ice caps across dry river valleys',
      'Salinization occurs strictly in coastal fishing ports and never affects inland irrigated farms',
    ],
    'In hot dry climates with poor subsurface drainage, irrigation water evaporates rapidly from fields, concentrating salts in the root zone and steadily turning once-productive farmland barren.',
    [
      'Evaporating irrigation water concentrates harmful salts at the surface rather than creating fertile rainforest.',
      'Salinization is a warm-climate evaporation process unrelated to polar glaciation.',
      'Inland arid basins like the Aral Sea watershed and Imperial Valley suffer severe irrigation-driven salinization.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),
  item(
    5, '5.10', 'SK2',
    'How do terracing steep hillsides, contour plowing, and drip irrigation reduce environmental degradation in contemporary agriculture?',
    'They curb soil erosion, slow stormwater runoff, and deliver water efficiently directly to plant roots',
    [
      'They maximize topsoil washout into downstream rivers to widen coastal delta swamps',
      'They multiply surface evaporation losses so aquifers empty twice as quickly',
      'They require clearing untouched tropical rainforest every two years to rotate plots',
    ],
    'Conservation practices stabilize slopes against water erosion (terraces and contour rows) and cut evaporation waste sharply (drip tubing), protecting soil fertility and scarce groundwater.',
    [
      'Terraces and contour furrows specifically trap rainwater and retain fertile topsoil on slopes rather than washing it away.',
      'Precision drip irrigation dramatically lowers water evaporation compared with open flood furrows.',
      'Soil-conserving permanent practices reduce pressure to clear new forest land rather than requiring frequent deforestation.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    5, '5.11', 'SK2',
    'Why do urban planners identify low-income neighborhoods lacking full-service supermarkets within reasonable walking or transit distance as "food deserts"?',
    'Limited spatial access to affordable fresh produce worsens diet-related health risks even amid nearby convenience stores',
    [
      'Food deserts are uninhabited Saharan sand dunes where no retail stores of any kind exist',
      'Residents inside food deserts have surplus organic farmers’ markets on every street corner',
      'Food deserts occur exclusively because municipal zoning forbids selling fresh fruit inside cities',
    ],
    'Urban and rural food deserts reflect spatial inequality in retail siting and transit access—leaving carless households reliant on pricier, nutrient-poor processed items unless addressed via community gardens, mobile markets, or transit-linked grocers.',
    [
      'Food deserts describe inhabited low-access residential areas—not arid physical deserts devoid of population.',
      'Abundant local farmers’ markets help alleviate food deserts rather than characterizing areas lacking fresh produce.',
      'Supermarket redlining, store consolidation, and transit gaps—not legal bans on fruit—produce urban food deserts.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    5, '5.12', 'SK2',
    'Across much of Sub-Saharan Africa and South Asia, women perform a major share of agricultural labor yet face persistent productivity gaps. What institutional barrier most often limits women farmers’ yields?',
    'Unequal legal land title, credit access, and extension services restrict investments in tools and inputs',
    [
      'Women farmers universally refuse to grow staple food crops for household nutrition',
      'Climate patterns prevent women-managed plots from receiving seasonal monsoon rainfall',
      'International trade treaties prohibit agricultural cooperatives from accepting female members',
    ],
    'Closing the gender gap in land ownership, microloans, irrigation access, and agricultural training substantially lifts household harvests, child nutrition, and rural resilience across developing regions.',
    [
      'Women farmers produce a huge share of household subsistence and local market food across Africa and Asia.',
      'Yield gaps trace directly to unequal resource and credit access rather than localized rainfall differences.',
      'International development programs actively support women’s farming cooperatives and microcredit initiatives.',
    ],
    { cognitiveProcess: 'analyze', difficulty: 'moderate' }
  ),

  // ==================== UNIT 6: CITIES AND URBAN LAND USE (+20 items -> 54 total) ====================
  item(
    6, '6.1', 'SK1',
    'How do geographers distinguish a "megacity" from a "metacity" (hypercity) in contemporary urbanization data?',
    'A megacity exceeds 10 million metropolitan residents; a metacity exceeds 20 million residents',
    [
      'A megacity holds fewer than 1 million residents; a metacity holds strictly 2 million residents',
      'Megacities exist exclusively in Western Europe while metacities exist strictly in Antarctica',
      'Metacities are historic medieval walled towns while megacities are rural farming villages',
    ],
    'UN-Habitat defines megacities at 10 million+ people (now over thirty worldwide, concentrated heavily in Asia, Africa, and Latin America) and metacities at 20 million+ (such as Tokyo, Delhi, Shanghai, and São Paulo).',
    [
      'Both terms designate giant metropolitan agglomerations far above 1–2 million inhabitants.',
      'Most megacities and metacities today are located in rapidly urbanizing Asia, Africa, and Latin America—not Antarctica.',
      'Both categories describe massive contemporary urban regions rather than small medieval towns or villages.',
    ],
    { cognitiveProcess: 'distinguish', difficulty: 'foundational' }
  ),
  item(
    6, '6.1', 'SK2',
    'What urban form emerges when expanding metropolitan suburbs, edge cities, and commuter corridors merge continuously between Boston and Washington, D.C. ("BosWash") or Tokyo and Osaka ("Tokaido")?',
    'A megalopolis (conurbation) linking multiple interconnected metropolitan areas along one corridor',
    [
      'An isolated primate village detached from national highways and coastal seaports',
      'A single Von Thünen livestock ranch surrounding one uninhabited rail depot',
      'A rural long-lot settlement restricted to small-scale subsistence shifting cultivation',
    ],
    'Jean Gottmann coined "megalopolis" to describe a vast, polycentric chain of coalescing metropolitan areas knitted together by dense rail, highway, air, and economic flows.',
    [
      'A megalopolis fuses multiple large cities along high-speed corridors rather than forming an isolated rural village.',
      'Von Thünen’s outer ranching ring represents sparse rural land use, opposite a dense multi-city megalopolis.',
      'Long-lot corridors are rural agricultural parcel patterns rather than multi-million-person urban chains.',
    ],
    { cognitiveProcess: 'identify', difficulty: 'foundational' }
  ),
  item(
    6, '6.2', 'SK2',
    'Why are urban growth rates currently much faster in Sub-Saharan Africa and South Asia than in Western Europe or North America?',
    'Europe and North America are already 75–85%+ urban, while Africa and South Asia are urbanizing rapidly',
    [
      'Western European countries have banned apartment construction and evacuated all major capitals',
      'Sub-Saharan Africa has already reached 99 percent urbanization with zero rural farming population',
      'North American cities receive zero domestic or international migrants in the twenty-first century',
    ],
    'Because developed regions completed urban transition generations ago, percentage growth rates naturally slow, whereas rapidly modernizing Stage 2–3 countries combine higher natural urban growth with massive rural-to-urban migration.',
    [
      'European cities remain densely populated urban centers even though their annual percentage urbanization rate has plateaued.',
      'Sub-Saharan Africa remains roughly 40–45% urbanized overall, giving it substantial room for rapid urban percentage growth.',
      'North American metropolitan areas continue attracting international migrants while growing at slower percentage rates.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),
  item(
    6, '6.2', 'SK1',
    'How do "edge cities" and "boomburbs" represent distinct patterns of contemporary suburbanization in North America?',
    'Edge cities are suburban office/retail job hubs; boomburbs are fast-growing suburbs over 100,000',
    [
      'Edge cities are historic downtown cathedrals while boomburbs are uninhabited national forest parks',
      'Both terms describe nineteenth-century inner-city tenement slums beside coal canals',
      'Boomburbs forbid single-family subdivisions while edge cities prohibit highway interchanges',
    ],
    'Edge cities (like Tysons Corner or Las Colinas) concentrate corporate offices, malls, and jobs near beltway interchanges, whereas boomburbs (like Gilbert or Plano) expand rapidly as large master-planned suburban cities without a traditional dense urban core.',
    [
      'Both edge cities and boomburbs are late-twentieth-century automobile-era suburban forms rather than historic downtowns or forests.',
      'Inner-city coal-era tenements belong to classic nineteenth-century industrial cores rather than modern beltway suburbs.',
      'Master-planned residential subdivisions define boomburbs, and highway interchanges are the lifeblood of edge cities.',
    ],
    { cognitiveProcess: 'compare', difficulty: 'moderate' }
  ),
  item(
    6, '6.3', 'SK2',
    'Why are London, New York, and Tokyo classified as Alpha++ "world cities" (global cities) even though cities such as Lagos or Dhaka have rival or faster-growing populations?',
    'World-city rank reflects global finance, corporate HQs, and connectivity—not headcount alone',
    [
      'World-city rankings depend exclusively on having the highest physical elevation above sea level',
      'Lagos and Dhaka have zero international airports or maritime port links to world commerce',
      'Only cities with fewer than one million residents qualify for Alpha world-city status',
    ],
    'Global cities act as command-and-control nodes of the world economy—anchoring stock exchanges, multinational headquarters, international law/accounting firms, media, and top-tier air and digital links.',
    [
      'London, New York, and Tokyo all sit near sea level; global economic influence—not altitude—determines world-city rank.',
      'Lagos and Dhaka are major regional commercial ports and emerging hubs, though with smaller global financial command shares.',
      'Leading Alpha global cities are massive multi-million-person metropolises rather than small towns under one million.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),
  item(
    6, '6.4', 'SK3',
    'A country’s urban hierarchy closely follows the Rank-Size Rule, and its largest metropolitan area has 8,400,000 residents. What population does the model predict for the country’s third-largest city?',
    '2,800,000 residents in the third-largest city',
    [
      '4,200,000 residents in the third-largest city',
      '2,100,000 residents in the third-largest city',
      '1,400,000 residents in the third-largest city',
    ],
    'Under the Rank-Size Rule (P_n = P_1 / n), the third-ranked city is predicted to hold one-third the population of the largest city: 8,400,000 / 3 = 2,800,000 residents.',
    [
      '4,200,000 residents equals half the largest city (8,400,000 / 2), which predicts the second-largest city instead of the third.',
      '2,100,000 residents equals one-fourth the largest city (8,400,000 / 4), predicting the fourth-ranked city.',
      '1,400,000 residents equals one-sixth of the primate metropolis, predicting the sixth-ranked city.',
    ],
    { cognitiveProcess: 'calculate', difficulty: 'foundational', mathCheckId: 'math-u6-rank-size-2' }
  ),
  item(
    6, '6.4', 'SK3',
    'Using the basic Gravity Model (Interaction proportional to P1 × P2 / d²), compare spatial interaction between City A (60,000) and City B (60,000) located 10 km apart versus City A (60,000) and City C (60,000) located 20 km apart.',
    'Interaction with City B is four times as strong (index 36 versus 9)',
    [
      'Interaction with City B is twice as strong (index 18 versus 9)',
      'Interaction with both cities is identical (index 36 versus 36)',
      'Interaction with City C is four times as strong (index 36 versus 9)',
    ],
    'Using populations in thousands: A–B = (60 × 60) / 10² = 3,600 / 100 = 36, whereas A–C = (60 × 60) / 20² = 3,600 / 400 = 9; doubling distance quarters interaction under the inverse-square law (36 / 9 = 4).',
    [
      'Twice as strong divides by distance linearly (d) rather than squaring distance (d²) as required by the Gravity Model.',
      'Identical indices ignore the doubling of distance between 10 km and 20 km that sharply weakens interaction.',
      'Reversing the cities contradicts distance decay, since farther City C experiences weaker interaction than closer City B.',
    ],
    { cognitiveProcess: 'calculate', difficulty: 'moderate', mathCheckId: 'math-u6-gravity-2' }
  ),
  item(
    6, '6.4', 'SK1',
    'In Walter Christaller’s Central Place Theory, why do specialty neurosurgery hospitals and opera houses appear only in large metropolitan centers while gas stations and bakeries appear in nearly every small town?',
    'High-order services need a large customer threshold and draw visitors from a wider range',
    [
      'Small rural towns have far larger customer thresholds than major regional metropolises',
      'Shoppers happily drive 300 kilometers daily to buy a loaf of bread but never travel for surgery',
      'Central Place Theory predicts identical service mixes inside every village and capital city',
    ],
    'Christaller explained urban hierarchies via threshold (minimum customer base needed for profitability) and range (maximum travel distance consumers accept): low-order everyday goods have low thresholds/ranges, while high-order specialized services cluster in top centers.',
    [
      'Large metropolitan centers—not small villages—provide the large population threshold needed to sustain rare specialty services.',
      'This reverses consumer travel ranges: shoppers seek convenience goods nearby while traveling long distances for rare specialty care.',
      'Central Place Theory specifically predicts a nested hierarchy of service tiers rather than identical offerings everywhere.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'foundational' }
  ),
  item(
    6, '6.5', 'SK1',
    'Compare Ernest Burgess’s Concentric Zone Model, Homer Hoyt’s Sector Model, and Chauncy Harris & Edward Ullman’s Multiple Nuclei Model of North American cities.',
    'Burgess shows circular rings around one CBD; Hoyt stretches wedges along transport corridors; Multiple Nuclei adds specialized secondary nodes',
    [
      'Burgess models polycentric edge cities; Hoyt places all factories inside circular mountain rings; Multiple Nuclei has only one street',
      'All three models depict colonial walled Latin American plazas surrounded by outer squatter perifericos',
      'Hoyt’s model ignores railroads and highways completely while Burgess’s model omits the central business district',
    ],
    'Classic North American urban models evolved alongside transport technology: Burgess reflected 1920s rail-hub rings, Hoyt highlighted wedge-shaped radial transit sectors, and Harris–Ullman captured automobile-era specialized clusters (airports, universities, office parks).',
    [
      'This scrambles the three models: circular rings belong to Burgess, transport wedges to Hoyt, and specialized nodes to Harris–Ullman.',
      'Colonial central plazas and outer squatter belts characterize the Griffin–Ford Latin American model rather than North American models.',
      'Radial transport corridors define Hoyt’s Sector Model, and a dominant CBD anchors Burgess’s innermost ring.',
    ],
    { cognitiveProcess: 'compare', difficulty: 'moderate' }
  ),
  item(
    6, '6.5', 'SK4',
    'In the Griffin–Ford model of the Latin American city, why does an affluent "elite residential spine" extend outward from the historic central plaza toward a modern suburban mall while informal squatter settlements cluster on the outer periphery?',
    'Elites prize serviced boulevards tied to the CBD while low-income migrants settle outer fringes',
    [
      'Latin American zoning laws force wealthy elites to live inside unserviced hillside shantytowns',
      'Historic colonial plazas were built exclusively on outer highway beltways far from downtown',
      'All Latin American cities follow identical U.S. postwar single-family suburban rings with zero informal housing',
    ],
    'Unlike North American cities where wealth often sits in outer suburbs, the Griffin–Ford model highlights a prestigious commercial-residential spine anchored to the historic CBD alongside a ring of disamenity and peripheral squatter barrios upgrading over time.',
    [
      'Affluent residents concentrate along the well-serviced commercial spine and gated communities rather than unserviced shantytowns.',
      'Spanish colonial Law of the Indies placed the central plaza, cathedral, and civic hub squarely at the historic city core.',
      'Informal peripheral settlements (favelas, barrios, pueblos jóvenes) distinguish Latin American urban morphology sharply from U.S. suburbs.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),
  item(
    6, '6.5', 'SK4',
    'How do the Sub-Saharan African city model (de Blij) and the Southeast Asian city model (McGee) similarly reflect colonial port and administrative legacies?',
    'Both feature distinct colonial commercial cores alongside traditional market zones and rapidly growing peripheral settlements',
    [
      'Both models exclude maritime ports completely and feature exclusively automobile-only edge cities',
      'Both models show zero informal street commerce or traditional open-air markets anywhere inside city limits',
      'Both models assume European powers never constructed rail hubs, colonial offices, or port zones',
    ],
    'De Blij’s Sub-Saharan African model notes three CBDs (colonial, traditional, and informal market) surrounded by ethnic neighborhoods, while McGee’s Southeast Asian model centers on an old colonial port zone flanked by alien commercial districts and suburban growth.',
    [
      'The McGee model centers explicitly on a historic coastal port zone, and neither model represents pure U.S.-style edge cities.',
      'Vibrant traditional markets and informal street sectors are prominent structural features in both regional models.',
      'Colonial administrative grids, ports, and export rail hubs deeply shaped modern African and Southeast Asian city layouts.',
    ],
    { cognitiveProcess: 'compare', difficulty: 'moderate' }
  ),
  item(
    6, '6.6', 'SK2',
    'According to urban bid-rent theory, why do high-rise corporate offices cluster inside the Central Business District (CBD) while single-family detached homes and warehouses locate farther out?',
    'Peak downtown land rents reward vertical offices while land-hungry homes and warehouses sit farther out',
    [
      'Suburban farmland always costs ten times more per square meter than downtown skyscraper parcels',
      'Warehouses require 80-story glass towers in the historic downtown core to load semi-trucks',
      'Bid-rent theory predicts land values rise steadily the farther a parcel lies from all transit hubs',
    ],
    'Because central locations maximize customer and commuter accessibility, intense competition bids up downtown land costs—encouraging vertical commercial towers while pushing space-intensive housing and logistics farther along the density gradient.',
    [
      'Land values normally peak at the Peak Land Value Intersection (PLVI) downtown and decline outward toward suburban fringes.',
      'Single-story sprawling warehouses need cheap highway-side acreage for truck bays rather than pricey downtown high-rise towers.',
      'Land values decline—rather than rise—as accessibility falls with distance from central and suburban employment nodes.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    6, '6.6', 'SK2',
    'How does mixed-use, transit-oriented infill zoning change a city’s residential density gradient compared with strict single-family Euclidean zoning?',
    'It raises medium-density housing near rail stations, curbing outward sprawl and shortening daily car trips',
    [
      'It forces every apartment resident to commute fifty kilometers solely by private pickup truck',
      'It bans grocery stores and cafes from locating within five miles of any residential building',
      'It flattens downtown density completely by replacing train stations with low-density pastures',
    ],
    'Allowing ground-floor retail beneath mid-rise apartments around transit hubs boosts walkability, reduces per-capita greenhouse emissions, and houses more residents without paving outlying farmland.',
    [
      'Transit-oriented development specifically reduces automobile dependence by placing homes directly next to rail and bus lines.',
      'Strict single-use Euclidean zoning separates shops from homes; mixed-use zoning intentionally integrates everyday amenities.',
      'Infill transit zoning increases compact density around stations rather than replacing transit hubs with pastures.',
    ],
    { cognitiveProcess: 'analyze', difficulty: 'moderate' }
  ),
  item(
    6, '6.7', 'SK2',
    'Why do rapidly growing megacities in developing nations often struggle to extend piped water, storm drainage, and rapid rail evenly into peripheral informal settlements?',
    'Population growth outpaces municipal tax revenues, while unclear land titles complicate formal utility installation',
    [
      'Informal settlements sit exclusively inside wealthy gated districts with surplus municipal budgets',
      'Municipal governments possess unlimited tax surpluses yet prohibit clean water pipes by treaty',
      'Peripheral migrants universally refuse electricity, bus stops, and potable municipal water',
    ],
    'When rural-to-urban arrivals settle rapidly on untitled steep slopes or floodplains, cash-strapped cities face steep fiscal and legal hurdles extending trunk sewers, paved roads, and transit—making land-titling and upgrading vital.',
    [
      'Informal barrios and slums house lower-income residents on marginal urban fringes rather than wealthy gated enclaves.',
      'Fiscal constraints and rapid unplanned expansion—not international treaties—limit municipal infrastructure reach.',
      'Residents of informal settlements actively organize and lobby governments for piped water, clinics, and transit links.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),
  item(
    6, '6.8', 'SK2',
    'How do Urban Growth Boundaries (like Portland’s), greenbelts (like London’s), and New Urbanist neighborhoods pursue urban sustainability—and what unintended side effect can strict growth limits create?',
    'They curb sprawl and save farmland, yet tight outer limits can lift rents unless infill grows',
    [
      'They force every city to double outer highway lanes while bulldozing protected parks',
      'They guarantee free zero-cost single-family mansions for every newcomer automatically',
      'They eliminate all public transit lines so residents rely exclusively on suburban cul-de-sacs',
    ],
    'Smart-growth tools preserve open space and encourage compact walkable living, yet constraining peripheral land without permitting ample inner-city infill housing can tighten supply, raise rents, or push leapfrog sprawl beyond the greenbelt.',
    [
      'Greenbelts and New Urbanism explicitly restrain outward highway sprawl and preserve peri-urban farms and parks.',
      'Limiting developable land can actually push housing prices upward unless offset by generous multifamily infill construction.',
      'New Urbanism champions walkable street grids and frequent public transit rather than car-dependent cul-de-sacs.',
    ],
    { cognitiveProcess: 'evaluate', difficulty: 'challenge' }
  ),
  item(
    6, '6.8', 'SK2',
    'Why do city sustainability offices prioritize remediating contaminated former industrial "brownfields" rather than building exclusively on undeveloped suburban "greenfields"?',
    'Cleaning and reusing urban brownfields revitalizes transit-served cores while sparing outer farmland and ecosystems',
    [
      'Brownfields require zero environmental testing and always sit outside municipal utility networks',
      'Greenfield development cleans toxic factory waste automatically by paving distant wetlands',
      'Municipalities prohibit constructing parks or housing on remediated industrial riverfronts',
    ],
    'Although brownfield cleanup requires upfront remediation funding, converting derelict railyards and factory riverfronts into mixed-use neighborhoods or parks uses existing transit/pipes and prevents greenfield sprawl.',
    [
      'Brownfields require careful environmental testing and soil remediation precisely because of prior industrial contamination.',
      'Developing greenfields consumes untouched farms or habitats without cleaning polluted urban industrial parcels.',
      'Major waterfront redevelopments worldwide routinely turn cleaned brownfields into vibrant parks and residential districts.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),
  item(
    6, '6.9', 'SK4',
    'How do city planners combine quantitative census tract indicators (median rent, commute mode) with qualitative community mapping (walk audits, resident stories) before approving a major transit corridor?',
    'Quantitative data locate demand and risk while qualitative audits reveal street-level barriers',
    [
      'Qualitative walk audits replace engineering load calculations on concrete railway bridges',
      'Quantitative census tables record individual residents’ emotional memories of historic plazas',
      'Planners discard quantitative ridership forecasts whenever residents attend public hearings',
    ],
    'Triangulating hard demographic data with lived neighborhood knowledge lets planners align high-capacity transit with ridership demand while catching sidewalk gaps, safety concerns, and small-business displacement early.',
    [
      'Structural bridge safety relies on quantitative civil engineering rather than qualitative pedestrian walk audits.',
      'Census tables measure numerical demographics rather than personal memories or neighborhood aesthetics.',
      'Effective urban governance integrates quantitative forecasts and qualitative public testimony together rather than discarding either.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'moderate' }
  ),
  item(
    6, '6.10', 'SK2',
    'How did mid-twentieth-century U.S. discriminatory practices of "redlining" and "blockbusting" leave lasting spatial legacies across metropolitan neighborhoods?',
    'Denied mortgage capital entrenched racial segregation, wealth gaps, and disinvestment across redlined inner tracts',
    [
      'Redlining poured low-interest home loans preferentially into minority neighborhoods to boost equity',
      'Blockbusting ended suburban white flight permanently by freezing home sales for fifty years',
      'Both practices operated strictly in rural wilderness zones with zero impact on urban homeownership',
    ],
    'HOLC redlining denied federally backed mortgages to predominantly Black and minority neighborhoods while blockbusting panicked white owners into rapid sales—driving decades of disinvestment, wealth inequality, and urban heat disparities.',
    [
      'Redlining systematically withheld mortgage credit and insurance from minority tracts rather than prioritizing loans there.',
      'Blockbusting profited specifically by fueling rapid racial turnover and accelerating white flight to segregated suburbs.',
      'Redlining and blockbusting targeted urban residential neighborhoods directly, shaping home equity across generations.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),
  item(
    6, '6.10', 'SK2',
    'Why does neighborhood "gentrification" generate fierce policy debate inside revitalizing older cities?',
    'Renovation lifts tax bases and amenities, yet higher rents often displace long-term residents',
    [
      'Gentrification lowers downtown rents to zero while demolishing every transit station and coffee shop',
      'Long-term renters uniformly welcome steep rent hikes because eviction eliminates utility bills',
      'Gentrification occurs only in abandoned rural deserts where zero prior residents live',
    ],
    'As affluent households and investors reinvest in formerly disinvested inner neighborhoods, housing stock and municipal revenues improve—yet without inclusionary zoning or tenant protections, historic working-class and cultural communities face displacement.',
    [
      'Gentrification raises housing costs and attracts upscale retail rather than dropping rents to zero.',
      'Involuntary displacement caused by escalating rents and taxes is the central harm opposed by long-term residents.',
      'Gentrification specifically transforms existing lower-income urban neighborhoods rather than uninhabited rural deserts.',
    ],
    { cognitiveProcess: 'evaluate', difficulty: 'foundational' }
  ),
  item(
    6, '6.11', 'SK2',
    'Why do dense paved metropolitan cores frequently register nighttime air temperatures 3°C to 5°C warmer than surrounding rural countryside ("urban heat island effect")?',
    'Dark asphalt, concrete, sparse tree canopy, and waste heat from vehicles and air conditioning absorb and reradiate heat',
    [
      'Rural farmland reflects zero sunlight while urban parks emit constant industrial furnace heat',
      'City skyscrapers block Earth’s gravity, pulling warm stratospheric air permanently down to street level',
      'Urban heat islands disappear completely whenever cities pave over remaining shade parks',
    ],
    'Impervious dark surfaces store daytime solar energy and release it slowly at night while dense traffic and cooling units emit waste heat; green roofs, reflective pavements, and urban trees help mitigate dangerous summer heat.',
    [
      'Vegetated rural fields and shady urban parks actually cool air via evapotranspiration rather than acting as heat sources.',
      'Heat islands stem from surface albedo, low vegetation, and waste heat—not gravitational shifts or stratospheric air.',
      'Paving over parks intensifies the heat island effect, whereas expanding urban tree canopy helps cool neighborhoods.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),

  // ==================== UNIT 7: INDUSTRIAL AND ECONOMIC DEVELOPMENT (+20 items -> 52 total) ====================
  item(
    7, '7.1', 'SK2',
    'How did the diffusion of the Industrial Revolution from Britain to Western Europe, North America, and Meiji Japan reshape global economic geography during the nineteenth century?',
    'Industrial cores gained manufacturing edge while non-industrial regions exported raw inputs',
    [
      'Industrialization immediately equalized factory output across every rural province on Earth by 1830',
      'Britain dismantled its coal-powered textile mills to import finished machinery from tropical colonies',
      'Railroads and steamships slowed international trade so every continent returned to isolated barter',
    ],
    'Uneven industrial diffusion created a stark global divergence: coal-and-rail industrial hubs accumulated capital and manufactured goods, pulling colonies and developing regions into asymmetric raw-material supply roles.',
    [
      'Industrial diffusion proceeded very unevenly, widening wealth gaps sharply between early industrializers and agrarian regions.',
      'Britain exported finished textiles and steam machinery globally while importing raw cotton, wool, and minerals.',
      'Steamships and railways drastically cut freight costs and accelerated global commodity integration.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    7, '7.1', 'SK2',
    'Why did early heavy industries such as iron smelting and steelmaking cluster tightly near coalfields like Britain’s Midlands, Germany’s Ruhr Valley, and America’s Pittsburgh region?',
    'Short hauls for bulky, weight-losing coal and iron ore cut transport costs before power grids',
    [
      'Steel furnaces required warm tropical beaches and banned all access to freshwater rivers',
      'Coal seams occurred exclusively inside historic university towns lacking railway lines',
      'Early blast furnaces weighed less than finished sewing needles, making freight costs irrelevant',
    ],
    'Nineteenth-century metallurgy consumed vast tonnages of bulky coal and iron ore per ton of steel; siting mills atop coalfields and navigable rivers slashed prohibitive overland transport bills.',
    [
      'Blast furnaces needed cool freshwater for steam and cooling plus coal and ore deposits—not tropical resort beaches.',
      'Industrial boomtowns grew directly atop coalfields and rail hubs rather than exclusively inside quiet university towns.',
      'Raw coal and ore were immensely heavier than finished metal, making transport proximity decisive.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    7, '7.2', 'SK3',
    'In Alfred Weber’s Least Cost Theory, a soft-drink bottler ships 150 tons of concentrated syrup and packaging (localized inputs) to a plant that adds ubiquitous local water to produce 600 tons of finished bottled beverages. What is its Material Index and optimal location?',
    '0.25, indicating a bulk-gaining industry best sited near the consumer market',
    [
      '4.00, indicating a bulk-reducing industry best sited near the syrup factory',
      '1.00, indicating a footloose industry completely indifferent to freight weight',
      '0.25, indicating a bulk-reducing industry that must locate inside an iron mine',
    ],
    'Weber’s Material Index divides localized raw input weight by final product weight: 150 / 600 = 0.25 (< 1.0). Because adding local water makes the finished product heavier and bulkier, locating near markets minimizes freight costs.',
    [
      '4.00 inverts the ratio (600 / 150), mistakenly treating a bulk-gaining beverage plant as a weight-losing smelter.',
      'A Material Index of 1.00 occurs only when localized input weight exactly equals finished product weight.',
      'A Material Index below 1.0 identifies bulk-gaining—not bulk-reducing—production oriented toward consumer markets.',
    ],
    { cognitiveProcess: 'calculate', difficulty: 'moderate', mathCheckId: 'math-u7-weber-mi-2' }
  ),
  item(
    7, '7.2', 'SK3',
    'In a metropolitan economy, semiconductor engineering accounts for 12% of regional employment compared with 3% of national employment. What is the region’s Location Quotient (LQ) for semiconductors?',
    '4.0, indicating a strong basic export specialization',
    [
      '0.25, indicating a local deficit requiring semiconductor imports',
      '9.0, indicating nine percent excess employment above national share',
      '1.5, indicating mild local self-sufficiency with no exports',
    ],
    'Location Quotient divides regional sector share by national sector share: 0.12 / 0.03 = 4.0. An LQ well above 1.0 signals a specialized basic industry exporting goods and bringing outside income into the region.',
    [
      '0.25 inverts the formula by dividing national share (3%) by regional share (12%), falsely implying a deficit.',
      '9.0 subtracts 3% from 12% instead of computing the ratio required by the Location Quotient formula.',
      '1.5 drastically understates the fourfold concentration of regional semiconductor jobs relative to the national baseline.',
    ],
    { cognitiveProcess: 'calculate', difficulty: 'moderate', mathCheckId: 'math-u7-lq-2' }
  ),
  item(
    7, '7.2', 'SK1',
    'How do the quaternary and quinary economic sectors differ from secondary manufacturing in a post-industrial knowledge economy?',
    'Quaternary handles data/R&D and quinary covers top executive leadership—not factory assembly',
    [
      'Quaternary workers harvest raw timber and coal while quinary workers operate cotton looms',
      'Secondary manufacturing represents university research labs while quinary jobs involve retail cashiers',
      'Post-industrial economies eliminate all service and information jobs to return strictly to primary mining',
    ],
    'Economic sectors progress from primary extraction and secondary manufacturing through tertiary services to specialized information/R&D (quaternary) and high-level strategic leadership in government, universities, and corporations (quinary).',
    [
      'Timber harvesting and coal mining belong to the primary sector, and cotton weaving belongs to secondary manufacturing.',
      'University research belongs to quaternary/quinary knowledge work, and retail cashiers belong to tertiary consumer services.',
      'Post-industrial economies expand tertiary, quaternary, and quinary shares while primary employment falls to tiny percentages.',
    ],
    { cognitiveProcess: 'distinguish', difficulty: 'foundational' }
  ),
  item(
    7, '7.3', 'SK2',
    'Why does the United Nations Human Development Index (HDI) provide a fuller portrait of well-being than Gross Domestic Product (GDP) per capita alone?',
    'HDI combines per-capita income (GNI PPP) with life expectancy and educational attainment',
    [
      'HDI measures exclusively crude oil exports per barrel while ignoring healthcare and literacy',
      'GDP per capita already tracks neighborhood air quality, school years, and unpaid domestic work',
      'HDI assigns identical scores to every country regardless of infant survival or schooling',
    ],
    'Two countries with similar GNI per capita can have sharply different health and schooling outcomes; combining longevity, expected/mean years of schooling, and PPP-adjusted income captures broader human capability.',
    [
      'HDI explicitly moves beyond commodity exports by weighing health (life expectancy) and schooling alongside income.',
      'GDP per capita measures formal market output only and omits schooling, health distribution, and unpaid caregiving.',
      'HDI ranges from 0 to 1 specifically to highlight substantial cross-national differences in health, education, and income.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    7, '7.3', 'SK3',
    'Country X has a high GNI per capita ($42,000) alongside a very high Gini coefficient (0.58), whereas Country Y has a similar GNI per capita ($40,000) and a low Gini coefficient (0.27). What does this contrast reveal?',
    'Income is concentrated far more unequally inside Country X than inside Country Y despite similar averages',
    [
      'Country X distributes household earnings far more evenly than Country Y across all regions',
      'Country Y suffers complete economic collapse because a lower Gini score indicates higher poverty',
      'Both countries must have identical middle-class wealth because their national averages nearly match',
    ],
    'The Gini coefficient measures internal income inequality from 0 (perfect equality) to 1 (maximum inequality); similar per-capita averages can conceal dramatic disparities in how wealth is shared.',
    [
      'Higher Gini values signify greater inequality—so Country X (0.58) is substantially more unequal than Country Y (0.27).',
      'A lower Gini value (0.27) reflects a more egalitarian income distribution rather than economic collapse.',
      'Per-capita averages can be skewed heavily by top earners, which is precisely why geographers pair them with inequality indices.',
    ],
    { cognitiveProcess: 'analyze', difficulty: 'moderate' }
  ),
  item(
    7, '7.3', 'SK2',
    'Why can formal GDP statistics substantially undercount total economic activity in many low- and middle-income cities across Africa, Asia, and Latin America?',
    'Large informal sectors—street vendors and unlicensed trades—earn livelihoods outside tax rolls',
    [
      'Informal street vendors are legally counted three times inside official corporate stock exchanges',
      'Developing cities contain zero micro-enterprises, repair shops, or neighborhood food stalls',
      'GDP statistics count strictly unpaid household childcare while excluding factory exports',
    ],
    'Because informal workers operate outside formal licensing and taxation, official GDP understates actual goods, services, and household survival strategies—though informal jobs also lack formal social safety nets.',
    [
      'Informal micro-enterprises operate outside formal stock exchanges and tax rolls rather than being triple-counted.',
      'Vibrant informal markets employ a large share of urban workers across rapidly growing developing cities.',
      'Standard GDP excludes unpaid household care while counting formal commercial exports and licensed firms.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),
  item(
    7, '7.4', 'SK2',
    'What three core dimensions compose the UN Gender Inequality Index (GII), where values closer to 0 indicate higher gender parity?',
    'Reproductive health, women’s political/educational empowerment, and female labor-force participation',
    [
      'Annual steel tonnage, container-port crane speed, and highway mileage per capita',
      'Average winter snowfall, arable soil depth, and maritime Exclusive Economic Zone width',
      'Total military aircraft counts, gold bullion reserves, and average commute mileage',
    ],
    'The GII tracks maternal mortality and adolescent birth rates (reproductive health), parliamentary seats and secondary schooling (empowerment), and formal labor-market participation to evaluate gender equity across countries.',
    [
      'Steel output, port cranes, and highways measure physical industrial infrastructure rather than gender equity.',
      'Snowfall, soil depth, and EEZ width are physical or maritime geographic variables unrelated to gender indicators.',
      'Military hardware, gold reserves, and commute lengths do not measure women’s health, education, or economic parity.',
    ],
    { cognitiveProcess: 'identify', difficulty: 'foundational' }
  ),
  item(
    7, '7.4', 'SK2',
    'How have small-scale microloans (microfinance programs pioneered in South Asia) supported grassroots economic development among low-income women entrepreneurs?',
    'Small collateral-free loans fund micro-enterprises, lifting household income and schooling',
    [
      'Microloans build multi-billion-dollar nuclear power plants owned exclusively by national treasuries',
      'Microfinance programs forbid borrowers from selling goods in local village markets',
      'Microloans automatically transform rural borrowers into multinational stockbrokers overnight',
    ],
    'By extending modest working capital to women excluded from conventional banks requiring land collateral, microfinance helps launch micro-enterprises—though scholars caution against predatory high interest rates and over-indebtedness.',
    [
      'Microfinance issues very small personal or group loans to grassroots micro-entrepreneurs rather than financing mega-power plants.',
      'Local village markets and cooperative sales are the primary venues where microloan borrowers generate revenue.',
      'Microloans yield incremental household stability and small-business growth rather than instant multinational wealth.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    7, '7.5', 'SK1',
    'How does Immanuel Wallerstein’s World-Systems Theory fundamentally critique W. W. Rostow’s five-stage Modernization Model?',
    'Wallerstein ties core wealth to unequal global trade; Rostow treats each state as an independent ladder',
    [
      'Rostow argues colonial exploitation permanently traps poor countries while Wallerstein ignores international trade',
      'Both models claim every single country reached High Mass Consumption simultaneously by 1960',
      'Wallerstein focuses strictly on local farm soil quality while Rostow models maritime pirate routes',
    ],
    'Rostow assumed every nation progresses linearly from Traditional Society to High Mass Consumption by copying Western investment; Wallerstein countered that the global capitalist system structurally links core, semiperiphery, and periphery in unequal exchange.',
    [
      'This reverses the two theorists: Rostow proposed linear independent stages, whereas Wallerstein emphasized unequal global core-periphery structure.',
      'Neither model claimed universal High Mass Consumption by 1960; both sought to explain stark global development gaps.',
      'Both models analyze macro-scale economic development rather than farm soil chemistry or maritime piracy.',
    ],
    { cognitiveProcess: 'compare', difficulty: 'moderate' }
  ),
  item(
    7, '7.5', 'SK1',
    'Why are countries such as Mexico, Brazil, India, and Poland frequently placed in Wallerstein’s "semiperiphery" tier?',
    'They mix expanding manufacturing and regional clout with lower-wage extraction and core ties',
    [
      'They possess zero factories, zero universities, and zero urban cities anywhere in their territory',
      'They dominate 100% of global stock exchanges while importing all raw minerals from Western Europe',
      'Wallerstein’s theory forbids any country from ever shifting tiers across centuries',
    ],
    'Semiperipheral countries bridge core and periphery—hosting growing industrial assembly, regional finance, and middle classes while still exporting lower-cost goods to core markets and sourcing raw materials from peripheral regions.',
    [
      'Mexico, Brazil, India, and Poland host huge manufacturing centers, universities, and major metropolitan regions.',
      'Leading global financial dominance belongs to core economies rather than semiperipheral industrializers.',
      'Wallerstein explicitly recognized historical mobility—such as South Korea or Singapore moving from periphery/semiperiphery into the core.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'moderate' }
  ),
  item(
    7, '7.5', 'SK2',
    'How do Dependency Theory and Commodity Dependence explain persistent development hurdles in countries whose exports consist overwhelmingly of unprocessed minerals or agricultural crops?',
    'Exporting low-margin raw inputs while importing costly finished core technology traps nations in unfavorable terms of trade',
    [
      'Unprocessed raw commodities always appreciate faster than advanced semiconductors and pharmaceuticals',
      'Dependency theorists advise poor countries to abolish all domestic factories and schools permanently',
      'Exporting one single unprocessed crop eliminates all vulnerability to international debt crises',
    ],
    'Dependency theorists note that historical colonial trade structures left many states reliant on volatile raw-commodity exports whose long-term prices lag behind high-value manufactured and tech imports, draining foreign exchange.',
    [
      'High-tech manufactures and branded services typically command far higher, stabler profit margins than raw bulk commodities.',
      'Dependency critiques specifically encourage diversifying domestic industry and education rather than abolishing them.',
      'Heavy dependence on a single commodity heightens—rather than eliminates—exposure to price crashes and debt crises.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),
  item(
    7, '7.6', 'SK1',
    'How do the economic principles of "comparative advantage" and "complementarity" drive international trade between two partner countries?',
    'Each state specializes at lower opportunity cost and trades to meet complementary demand',
    [
      'Countries trade strictly when both produce the exact same commodity at identical costs',
      'Comparative advantage forbids countries with strong factories from importing any raw goods',
      'Complementarity requires erecting 200% tariffs so zero merchandise crosses shared borders',
    ],
    'Trade flourishes when two regions have complementary supply and demand—and under comparative advantage, specializing in relatively more efficient sectors allows both trading partners to consume beyond isolated self-sufficiency.',
    [
      'Identical output and identical opportunity costs remove the complementary gains that motivate cross-border exchange.',
      'Even advanced industrial nations gain by importing raw inputs or specialized components where partners hold lower opportunity costs.',
      'Prohibitive tariffs block trade rather than facilitating complementary commercial exchange.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    7, '7.6', 'SK2',
    'How do regional free-trade agreements like USMCA (North America) and MERCOSUR (South America) reshape continental manufacturing supply chains?',
    'Lower tariffs let firms split parts fabrication and final assembly across member borders',
    [
      'Free-trade blocs prohibit automobile parts from crossing borders before final showroom sale',
      'Regional agreements force every member country to shut down all ports and ban exports',
      'USMCA abolished all border customs posts between North America and Antarctica permanently',
    ],
    'Lower tariff barriers and standardized rules of origin encourage integrated cross-border production networks—where engines, wiring harnesses, and final vehicle assembly move seamlessly among member nations.',
    [
      'Modern regional supply chains routinely ship intermediate components across member borders multiple times during assembly.',
      'Regional trade agreements aim to expand cross-border commerce rather than closing national ports.',
      'USMCA governs trade among the United States, Mexico, and Canada—not Antarctica.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'foundational' }
  ),
  item(
    7, '7.7', 'SK2',
    'Why do developing countries establish Special Economic Zones (SEZs), Export Processing Zones (EPZs), and Mexican border maquiladoras?',
    'Tax breaks, streamlined customs, and competitive wages attract foreign export manufacturers and industrial jobs',
    [
      'SEZs impose triple corporate income taxes to discourage foreign electronics firms from investing',
      'Maquiladoras prohibit shipping assembled appliances or auto parts to North American consumers',
      'EPZs restrict employment exclusively to traditional subsistence hand-plowing inside rural parks',
    ],
    'From China’s Shenzhen SEZ to Mexico’s maquiladoras and Vietnam’s industrial parks, export zones lower regulatory and tariff friction to draw foreign direct investment, boost exports, and build manufacturing skills—though labor and environmental oversight varies.',
    [
      'Export zones specifically offer tax holidays and duty-free input imports to lure foreign manufacturers rather than tripling taxes.',
      'Maquiladoras located along the U.S.–Mexico border specifically to assemble components for rapid North American export.',
      'EPZs focus on modern export-oriented factory manufacturing and logistics rather than subsistence farming.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    7, '7.7', 'SK2',
    'Why do high-technology "growth poles" and technopoles—such as Silicon Valley, Research Triangle Park, and Bengaluru—attract dense clusters of competing software and biotech firms?',
    'Proximity to research universities, skilled talent pools, venture capital, and suppliers sparks innovation',
    [
      'High-tech startups depend strictly on shallow coal mines and navigable barge canals for fuel',
      'Municipal zoning prohibits software engineers from collaborating across neighboring corporate offices',
      'Technopoles locate exclusively inside isolated agricultural valleys lacking broadband internet',
    ],
    'Growth poles and technopoles harness agglomeration economies: clustering near elite research universities, specialized engineers, venture investors, and ancillary legal/design firms lowers hiring friction and accelerates knowledge spillovers.',
    [
      'Knowledge-intensive software and biotech clusters depend on fiber-optic links and talent rather than coal mines or barges.',
      'Informal face-to-face collaboration and talent mobility across nearby firms actively fuel technopole innovation.',
      'High-capacity fiber networks, international airports, and research universities anchor modern global technopoles.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),
  item(
    7, '7.7', 'SK2',
    'What regional economic transformation occurred across older industrial belts—such as the U.S. Rust Belt and northern England—following late-twentieth-century deindustrialization?',
    'Factory closures caused job loss and urban shrinkage, prompting pivots toward healthcare, universities, tech, and services',
    [
      'Heavy steel mill employment tripled every decade as all Asian factories relocated to Detroit and Sheffield',
      'Deindustrialized cities immediately abolished all universities and hospitals to reopen coal mines',
      'Plant closures caused zero change in municipal tax revenues, housing vacancies, or regional migration',
    ],
    'Automation and offshoring of routine manufacturing hollowed out traditional steel and auto cities, leaving brownfields and population loss until metro regions like Pittsburgh diversified around "eds and meds" (universities and medical centers) and robotics.',
    [
      'Global restructuring shifted routine steel and assembly jobs away from older Rust Belt hubs rather than tripling mill jobs there.',
      'Universities and healthcare networks ("eds and meds") actually became the primary anchor employers replacing closed mills.',
      'Industrial plant closures dramatically reduced local tax bases, increased vacancies, and drove outward migration.',
    ],
    { cognitiveProcess: 'analyze', difficulty: 'moderate' }
  ),
  item(
    7, '7.8', 'SK2',
    'How does community-based ecotourism—such as locally guided rainforest lodges in Costa Rica or wildlife conservancies in Namibia—promote sustainable economic development?',
    'It generates local service jobs and conservation incentives while limiting ecological disruption and revenue leakage',
    [
      'It clears old-growth rainforest to build sprawling mega-resorts owned strictly by offshore tax havens',
      'It bans all local residents from working as guides or sharing park entrance revenues',
      'It encourages unregulated trophy poaching to expand short-term hotel room occupancy',
    ],
    'Well-managed ecotourism ties local livelihoods directly to intact ecosystems—funding habitat protection, empowering local entrepreneurs, and educating visitors while minimizing pollution and carbon/ecological footprints.',
    [
      'Clearing forests for foreign-owned mega-resorts exemplifies unsustainable mass tourism and profit leakage rather than ecotourism.',
      'Empowering local communities as guides, lodge owners, and conservation stewards is central to genuine ecotourism.',
      'Ecotourism depends directly on protecting living wildlife and biodiversity rather than depleting species.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    7, '7.8', 'SK5',
    'How do the United Nations Sustainable Development Goals (SDGs) integrate economic, social, and environmental priorities across both developed and developing nations?',
    'They link poverty reduction and clean energy with gender equity, climate action, and responsible consumption worldwide',
    [
      'They apply exclusively to low-income countries while exempting high-income economies from climate targets',
      'They prioritize rapid coal-powered GDP growth even if aquifers and fisheries collapse permanently',
      'They prohibit clean-water engineering, solar microgrids, and girls’ secondary schools in rural towns',
    ],
    'Adopted in 2015 as a universal 17-goal framework, the UN SDGs recognize that lasting development requires balancing human prosperity, social inclusion, and planetary ecological boundaries across every income tier.',
    [
      'Unlike the earlier Millennium Development Goals, the SDGs apply universally—including responsible consumption and climate cuts in wealthy states.',
      'The SDGs explicitly seek to decouple human well-being from fossil-fuel emissions and ecological degradation.',
      'Clean water (SDG 6), renewable energy (SDG 7), and quality education/gender equity (SDGs 4–5) sit at the heart of the SDG agenda.',
    ],
    { cognitiveProcess: 'evaluate', difficulty: 'moderate' }
  ),
]);

module.exports = { ITEMS_DEEPENING_U5_U7 };
