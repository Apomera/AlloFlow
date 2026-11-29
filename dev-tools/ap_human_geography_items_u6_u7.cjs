#!/usr/bin/env node
'use strict';

// Original AP Human Geography selected-response items for Units 6 and 7.
// Counts: Unit 6 = 34 items (6.1..6.11), Unit 7 = 32 items (7.1..7.8).
// Total in this module: 66 original items.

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

const ITEMS_U6_U7 = Object.freeze([
  // ==================== UNIT 6: CITIES AND URBAN LAND USE (34 items) ====================
  // Topic 6.1 (3 items)
  item(
    6, '6.1', 'SK2',
    'How did the combination of agricultural surpluses, river trade, and industrial steam railroads historically drive the growth of early industrial cities?',
    'Reliable food surpluses freed rural labor while rail hubs concentrated factories, markets, and migrants',
    [
      'Steam railroads eliminated all need for food supplies inside dense urban neighborhoods',
      'Industrial cities grew solely on mountain glaciers far from rivers and farming valleys',
      'Urbanization halted worldwide until commercial passenger airplanes arrived in 1950',
    ],
    'Cities depend on agricultural surpluses to feed non-farming residents and on transportation corridors—rivers, ports, and railroads—to assemble raw materials, labor, and customers.',
    [
      'Railroads hauled rural food to feed cities rather than removing human dependence on agriculture.',
      'Early industrial hubs clustered near navigable rivers, ports, coal basins, and fertile hinterlands, not glaciers.',
      'Rapid industrial urbanization transformed Europe and North America throughout the nineteenth century.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    6, '6.1', 'SK1',
    'Which pair of site and situation factors best explains why New York City rose to become North America’s premier commercial metropolis?',
    'A deep sheltered harbor (site) linked inland via the Hudson River and Erie Canal (situation)',
    [
      'High-altitude alpine cliffs (site) completely isolated from maritime shipping lanes (situation)',
      'Abundant tropical coffee soils (site) bordering an uninhabited desert frontier (situation)',
      'Zero coastal waterways (site) paired with laws barring foreign ships from docking (situation)',
    ],
    'New York combined a natural deep-water harbor site with unrivaled situation connectivity to both Atlantic sea lanes and inland Midwest markets via the Erie Canal and railroads.',
    [
      'New York sits on low coastal islands and a major Atlantic trade corridor rather than isolated alpine cliffs.',
      'Temperate New York lacks tropical coffee climates and sits along the densely settled Atlantic corridor.',
      'Harbor waterways and open international maritime trade were the core engines of New York’s commercial rise.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'foundational' }
  ),
  item(
    6, '6.1', 'SK2',
    'Why did post-1950 automobile ownership and interstate highway construction reshape North American metropolitan landscapes dramatically?',
    'Cheaper suburban land and highway commutes decentralized housing, retail, and offices',
    [
      'Highways compressed every metropolitan resident back into walkable pre-1900 brick tenements',
      'Automobile ownership ended all construction of single-family homes outside downtown cores',
      'Interstate highways physically prevented companies from opening suburban office parks',
    ],
    'Widespread car ownership, federal highway funding, and mortgage policies enabled low-density suburbanization, strip malls, and decentralized edge cities along metropolitan beltways.',
    [
      'Automobiles encouraged outward low-density expansion rather than compressing residents into dense downtown tenements.',
      'Postwar suburbanization massively accelerated single-family detached housing on metropolitan fringes.',
      'Beltway interchanges specifically attracted corporate office parks and edge-city commercial clusters.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),

  // Topic 6.2 (3 items, 1 verified math item)
  item(
    6, '6.2', 'SK3',
    'Country U has a total population of 24,000,000, of whom 16,800,000 live in designated urban areas and 7,200,000 live in rural settlements. What is Country U’s percentage of urbanization?',
    '70 percent urbanized',
    [
      '30 percent urbanized',
      '56 percent urbanized',
      '84 percent urbanized',
    ],
    'Percentage urbanization divides urban population by total population and multiplies by 100: (16,800,000 / 24,000,000) * 100 = 70 percent.',
    [
      '30 percent represents the rural share (7,200,000 / 24,000,000) rather than the urban population percentage.',
      '56 percent miscalculates 16.8 divided by 24 instead of yielding exactly 0.70.',
      '84 percent would require over 20.1 million urban residents out of 24 million total.',
    ],
    { cognitiveProcess: 'calculate', difficulty: 'foundational', mathCheckId: 'math-u6-urban-pct' }
  ),
  item(
    6, '6.2', 'SK1',
    'A sprawling office, retail, and hotel complex rises around the intersection of two outer metropolitan beltways 28 kilometers from downtown, employing more daytime workers than live there overnight. What urban form is this?',
    'An edge city functioning as a suburban commercial and employment node',
    [
      'A medieval walled market village surrounded by feudal grain strips',
      'A peripheral squatter settlement lacking paved roads or commercial offices',
      'A rural exurban wilderness reserve prohibiting all commercial buildings',
    ],
    'Edge cities emerge at suburban freeway nodes with major office space, retail malls, and net daytime commuter inflows, challenging the historic monopoly of the central CBD.',
    [
      'Beltway office-and-retail hubs are late-twentieth-century automobile landscapes, not medieval walled villages.',
      'Edge cities feature high-capital corporate towers and malls rather than informal self-built housing.',
      'Protected wilderness reserves explicitly prohibit dense commercial office complexes and highway hotel hubs.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),
  item(
    6, '6.2', 'SK5',
    'How does contemporary megacity growth differ between developed regions (North America, Western Europe) and developing regions (Sub-Saharan Africa, South Asia)?',
    'Developed regions urbanize slowly at high shares, while developing regions add the fastest megacities',
    [
      'Developing regions have zero cities above one million residents due to low rural migration',
      'Western Europe adds three brand-new 20-million-person metacities every decade',
      'Megacities exceeding 10 million people exist exclusively in Canada and Australia',
    ],
    'Rapid natural increase and rural-to-urban migration concentrate the world’s fastest urban expansion in Asia and Africa, producing massive megacities (> 10M) and metacities (> 20M).',
    [
      'Developing regions contain dozens of rapidly growing multi-million cities including Lagos, Dhaka, Mumbai, and Kinshasa.',
      'European urban populations are already highly urbanized and growing slowly compared with South Asia or Africa.',
      'Neither Canada nor Australia contains a megacity exceeding 10 million residents.',
    ],
    { cognitiveProcess: 'compare', difficulty: 'moderate' }
  ),

  // Topic 6.3 (3 items)
  item(
    6, '6.3', 'SK1',
    'London, New York, and Tokyo anchor global stock exchanges, multinational corporate headquarters, international law firms, and global media broadcasts. How do urban geographers classify these cities?',
    'World cities serving as top-tier command-and-control nodes of the global economy',
    [
      'Isolated colonial garrison towns disconnected from international finance',
      'Primary-sector mining camps dependent on a single open-pit ore vein',
      'Exurban bedroom hamlets with fewer than 50,000 daytime workers',
    ],
    'World (global) cities sit atop the international urban hierarchy because they concentrate advanced producer services, global capital allocation, telecommunications, and cultural influence.',
    [
      'Top-tier world cities are intensely networked hubs of global finance rather than isolated garrison towns.',
      'World cities specialize in quaternary and quinary services rather than primary mineral extraction.',
      'Global financial capitals employ millions of daytime professionals across dense business districts.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),
  item(
    6, '6.3', 'SK2',
    'Why is a city with 14 million residents not automatically ranked at the same world-city tier as Singapore or Zurich, which have smaller populations?',
    'World-city rank reflects global financial and corporate clout rather than sheer population alone',
    [
      'World-city classifications forbid any city with more than 10 million residents from inclusion',
      'Singapore and Zurich have larger land areas than every megacity in Asia',
      'Population size has zero connection to defining a megacity either',
    ],
    'Megacity is strictly a population threshold (> 10 million), whereas world-city status measures multinational corporate headquarters, banking volume, air connectivity, and global influence.',
    [
      'New York, London, and Tokyo are both massive megacities and top-tier alpha world cities.',
      'Singapore and Zurich are physically compact cities whose global importance comes from financial and trade connectivity.',
      'Megacity status is explicitly defined by exceeding 10 million metropolitan residents.',
    ],
    { cognitiveProcess: 'compare', difficulty: 'moderate' }
  ),
  item(
    6, '6.3', 'SK5',
    'How do global connectivity networks among world cities affect inequality within a single country?',
    'World cities draw disproportionate global capital, widening gaps with secondary domestic towns',
    [
      'Global banking hubs redistribute 100 percent of corporate profits evenly to remote rural villages',
      'High-speed international flights reduce commercial office rents downtown to zero',
      'Connecting a city to global capital ends all domestic housing-cost pressures',
    ],
    'Because transnational capital clusters in top-tier global nodes, connected world cities often experience soaring wages and property values while peripheral domestic cities lag behind.',
    [
      'Global capital markets concentrate returns in connected financial nodes unless national fiscal policies actively redistribute them.',
      'High global corporate demand drives downtown commercial rents upward rather than down to zero.',
      'Global real-estate investment frequently intensifies rather than solves housing-affordability pressures in world cities.',
    ],
    { cognitiveProcess: 'evaluate', difficulty: 'moderate' }
  ),

  // Topic 6.4 (4 items, 2 verified math items!)
  item(
    6, '6.4', 'SK3',
    'A country’s urban hierarchy closely follows the rank-size rule, and its largest metropolitan area has a population of 6,000,000. What is the expected population of the country’s fourth-largest city?',
    '1,500,000 residents',
    [
      '2,000,000 residents',
      '1,200,000 residents',
      '600,000 residents',
    ],
    'Under the rank-size rule (P_n = P_1 / n), the fourth-largest city holds one-fourth of the largest city’s population: 6,000,000 / 4 = 1,500,000 residents.',
    [
      '2,000,000 residents is the expected population of the third-largest city (6,000,000 / 3), not the fourth.',
      '1,200,000 residents is the expected population of the fifth-largest city (6,000,000 / 5).',
      '600,000 residents corresponds to the tenth-largest city (6,000,000 / 10).',
    ],
    { cognitiveProcess: 'calculate', difficulty: 'foundational', mathCheckId: 'math-u6-rank-size' }
  ),
  item(
    6, '6.4', 'SK3',
    'Using the gravity model I = (P1 * P2) / d^2 (with populations in thousands), Pair A links cities of 40 and 30 separated by 10 km, while Pair B links cities of 40 and 60 separated by 20 km. How do their predicted interaction scores compare?',
    'Pair A’s interaction is twice as strong as Pair B’s (index 12 versus 6)',
    [
      'Pair B’s interaction is twice as strong as Pair A’s (index 24 versus 12)',
      'Both pairs have identical interaction scores (index 12 versus 12)',
      'Pair A’s interaction is four times stronger than Pair B’s (index 24 versus 6)',
    ],
    'Pair A yields (40 * 30) / 10^2 = 1,200 / 100 = 12, while Pair B yields (40 * 60) / 20^2 = 2,400 / 400 = 6, so Pair A’s predicted interaction is exactly twice as strong.',
    [
      'Doubling the distance in Pair B quadruples the squared denominator (400 vs. 100), cutting Pair B below Pair A.',
      'Pair B’s larger population doubles the numerator, but squaring the doubled distance cuts the score in half to 6.',
      'Pair A’s score is 12 rather than 24, giving a 2-to-1 ratio rather than 4-to-1.',
    ],
    { cognitiveProcess: 'calculate', difficulty: 'moderate', mathCheckId: 'math-u6-gravity' }
  ),
  item(
    6, '6.4', 'SK2',
    'Thailand’s Bangkok metropolitan area holds roughly 11 million residents while its second-largest urban area holds fewer than 2 million, concentrating national government, banking, and ports in one hub. What urban hierarchy pattern is illustrated?',
    'A primate city dominating national demographic, economic, and political life',
    [
      'A balanced rank-size system where the second city holds half the largest city’s population',
      'A decentralized galactic cluster of twenty equal-sized agricultural hamlets',
      'A stateless nomadic frontier with zero permanent urban settlements',
    ],
    'A primate city is more than twice the size of the second-largest city and disproportionately dominates a nation’s economy, transport networks, culture, and governance.',
    [
      'A rank-size system would predict a second city near 5.5 million rather than below 2 million.',
      'Bangkok’s overwhelming concentration contrasts sharply with twenty small equal-sized hamlets.',
      'Bangkok is one of Southeast Asia’s largest permanent urban centers, not a stateless nomadic frontier.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),
  item(
    6, '6.4', 'SK1',
    'In Walter Christaller’s Central Place Theory, why do hexagons—rather than circles—model the ideal market hinterlands of towns across a flat plain?',
    'Hexagons pack seamlessly without leaving unserved gaps or overlapping market areas',
    [
      'Circles cover more land per square kilometer than any polygon can measure',
      'Hexagons force every rural customer to travel twice the maximum range',
      'Christaller assumed every town sat atop a six-sided volcanic crater',
    ],
    'Circles leave either unserved interstitial gaps or overlapping competition zones, whereas tessellating hexagons cover an entire uniform plain efficiently while minimizing travel distance.',
    [
      'Area is measured identically in square kilometers regardless of geometric shape.',
      'Hexagonal packing minimizes rather than doubles customer travel distances across the plain.',
      'Christaller’s model assumes a flat, featureless isotropic plain rather than volcanic craters.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),

  // Topic 6.5 (3 items)
  item(
    6, '6.5', 'SK1',
    'In Homer Hoyt’s Sector Model of North American urban structure, how do industrial zones and high-income residential neighborhoods typically expand outward from the central business district?',
    'In radiating wedges extending along railroads, rivers, and major boulevards',
    [
      'In perfectly uniform concentric circles ignoring every highway and rail line',
      'In random isolated islands banned from connecting to downtown transit',
      'Exclusively inside a single colonial port warehouse district on the waterfront',
    ],
    'Hoyt modified Burgess’s concentric rings by observing that land uses extend outward in pie-shaped sectors anchored along major transport arteries and amenity corridors.',
    [
      'Uniform rings unaffected by transport corridors characterize Burgess’s Concentric Zone Model, not Hoyt’s Sector Model.',
      'Hoyt specifically emphasized continuous expansion along transportation axes rather than disconnected islands.',
      'Colonial port-centered layouts reflect the Southeast Asian McGee model rather than Hoyt’s North American sector framework.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),
  item(
    6, '6.5', 'SK2',
    'How does Harris and Ullman’s Multiple Nuclei Model explain the clustering of hotels near airports, bookstores near universities, and heavy warehouses near freight yards?',
    'Specialized activities cluster around separate nodes for agglomeration or to avoid conflicts',
    [
      'Every urban business must locate inside a single central skyscraper to survive',
      'City governments prohibit any economic activity outside the central business district',
      'Low-income housing always pays higher rent per square meter than corporate banks',
    ],
    'The Multiple Nuclei Model recognizes that modern cities develop multiple specialized centers rather than one CBD, driven by complementary clustering and separation of incompatible land uses.',
    [
      'Multiple nuclei explicitly decentralize specialized functions away from a single monolithic downtown core.',
      'Municipalities zone diverse commercial, airport, and campus districts across metropolitan space.',
      'Corporate offices outbid low-income housing on high-value central sites under bid-rent theory.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    6, '6.5', 'SK4',
    'An urban geographer maps a Sub-Saharan African metropolis containing a formal European-planned colonial CBD, an adjacent open-air traditional market zone, a periodic informal market area, and expanding peripheral informal settlements. Which urban model matches this layout?',
    'The Sub-Saharan African City Model featuring three distinct commercial cores',
    [
      'Burgess’s Concentric Zone Model of 1920s Chicago',
      'The North American Galactic City Model anchored by suburban ring freeways',
      'Christaller’s uniform agricultural hamlet grid without colonial history',
    ],
    'The Sub-Saharan African City Model (de Blij) highlights colonial and indigenous commercial legacies through three distinct CBDs—colonial, traditional, and periodic market zones—surrounded by ethnic neighborhoods and informal fringes.',
    [
      'Burgess’s model centers on a single industrial North American CBD with outer affluent suburbs.',
      'The Galactic City Model reflects auto-dominated North American beltways and edge cities rather than colonial triple CBDs.',
      'Christaller models inter-city regional hierarchies rather than internal colonial African city structure.',
    ],
    { cognitiveProcess: 'interpret', difficulty: 'moderate' }
  ),

  // Topic 6.6 (3 items, 1 verified math item)
  item(
    6, '6.6', 'SK3',
    'A compact inner-ring urban district houses 84,000 residents within 12 square kilometers of land. What is the district’s residential population density?',
    '7,000 residents per square kilometer',
    [
      '700 residents per square kilometer',
      '1,008 residents per square kilometer',
      '14,000 residents per square kilometer',
    ],
    'Dividing 84,000 residents by 12 square kilometers yields an urban residential density of exactly 7,000 people per square kilometer.',
    [
      '700 residents per square kilometer drops a zero when dividing 84,000 by 12.',
      '1,008 multiplies 84 by 12 instead of dividing population by land area.',
      '14,000 residents per square kilometer corresponds to 6 square kilometers rather than 12 square kilometers.',
    ],
    { cognitiveProcess: 'calculate', difficulty: 'foundational', mathCheckId: 'math-u6-density' }
  ),
  item(
    6, '6.6', 'SK2',
    'Why do tall high-rise office and residential towers cluster densely near a city’s central business district while detached single-family homes with yards predominate farther out?',
    'Peak land prices near the accessible core push developers to build vertically under bid-rent theory',
    [
      'Suburban bedrock cannot physically support buildings taller than two stories',
      'Land prices are lowest downtown and rise steadily toward rural farmland',
      'Single-family yards generate more commercial tax revenue per square meter than skyscrapers',
    ],
    'Bid-rent competition makes central accessible parcels extraordinarily expensive per square meter, incentivizing vertical high-density construction downtown and lower-density housing where land is cheaper.',
    [
      'Suburban low-rise patterns reflect zoning and cheaper land rather than weak bedrock geology.',
      'Land values normally peak near the accessible core and fall outward along the bid-rent curve.',
      'Multi-story downtown commercial towers yield far higher economic output per square meter than single-family yards.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    6, '6.6', 'SK2',
    'How does exclusionary single-family residential zoning across inner suburbs influence metropolitan housing density and affordability?',
    'It restricts multi-family apartments, lowering density and pushing up housing prices',
    [
      'It requires every suburban parcel to contain a twenty-story mixed-use transit tower',
      'It eliminates private automobile commuting by banning residential driveways',
      'It converts single-family subdivisions into heavy chemical manufacturing zones',
    ],
    'Restricting land strictly to detached single-family houses caps housing supply in high-demand areas, reinforcing low-density sprawl and pricing out lower-income households.',
    [
      'Single-family zoning specifically prohibits rather than mandates twenty-story mixed-use towers.',
      'Low-density single-family suburbs typically increase automobile dependence rather than banning driveways.',
      'Euclidean residential zoning separates housing away from heavy industrial manufacturing.',
    ],
    { cognitiveProcess: 'evaluate', difficulty: 'moderate' }
  ),

  // Topic 6.7 (3 items)
  item(
    6, '6.7', 'SK2',
    'Why does rapid urbanization in many developing-world megacities frequently outpace municipal infrastructure capacity?',
    'Migrants and informal housing outpace municipal budgets for water, sewers, and transit',
    [
      'Developing-world residents refuse to connect to municipal electricity or clean water',
      'International lenders prohibit cities over 5 million from building paved bus lanes',
      'Rapid urban growth automatically lowers total municipal demand for sanitation',
    ],
    'When informal housing expands faster than formal property-tax revenue and municipal planning, peripheral neighborhoods experience severe deficits in water mains, sewage treatment, and reliable public transit.',
    [
      'Informal-settlement households actively advocate for piped water and power; fiscal and legal tenure hurdles delay hookups.',
      'Development banks frequently finance bus rapid transit (BRT) corridors in large developing cities.',
      'Rapid population inflows sharply increase rather than decrease urban sanitation and water demand.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    6, '6.7', 'SK2',
    'How does investing in dedicated Bus Rapid Transit (BRT) or light-rail corridors improve economic mobility inside a sprawling metropolitan region?',
    'Rapid transit links lower-income neighborhoods to distant jobs without car ownership',
    [
      'Public transit corridors force all employers to relocate outside the country',
      'Dedicated bus lanes double average automobile traffic congestion per commuter',
      'Rapid transit removes all municipal needs for clean drinking-water pipes',
    ],
    'Affordable, high-frequency mass transit shortens commute times between residential districts and employment hubs, widening access to jobs, schools, and healthcare for car-free households.',
    [
      'Improved worker accessibility attracts rather than drives away metropolitan employers.',
      'Shifting commuters from solo cars onto rapid transit reduces per-passenger road congestion.',
      'Transit investment complements water and sanitation utilities rather than replacing them.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'foundational' }
  ),
  item(
    6, '6.7', 'SK4',
    'A metropolitan area is split among 42 independent suburban municipalities, each controlling its own property taxes, zoning, and bus funding. What governance challenge commonly results from this political fragmentation?',
    'Unequal public services between tax-rich suburbs and underfunded working-class cities',
    [
      'Seamless single-budget regional rail planning completed in half the normal time',
      'Identical per-pupil school spending across every district regardless of home values',
      'Complete elimination of municipal borders across the entire metropolitan region',
    ],
    'Jurisdictional fragmentation lets wealthy suburbs capture high property-tax bases while resisting regional affordable housing or shared transit costs, deepening metro-wide inequality.',
    [
      'Coordinating 42 independent councils typically complicates and slows regional rail funding rather than speeding it.',
      'Local property-tax dependence across fragmented suburbs creates wide disparities in per-pupil funding.',
      'Forty-two separate city councils exemplify persistent fragmented borders rather than regional consolidation.',
    ],
    { cognitiveProcess: 'evaluate', difficulty: 'moderate' }
  ),

  // Topic 6.8 (3 items)
  item(
    6, '6.8', 'SK1',
    'Urban planners redesign a suburban parking lot into tree-lined walkable blocks combining ground-floor shops, upper-story apartments, pocket parks, and a commuter rail stop. Which design movement does this project exemplify?',
    'New Urbanism and mixed-use transit-oriented development',
    [
      'Automobile-oriented leapfrog urban sprawl',
      'Exclusionary single-use industrial zoning',
      'Historic redlining restricting mortgage loans by neighborhood',
    ],
    'New Urbanism and smart growth emphasize walkable, human-scale, mixed-use neighborhoods centered on public transit to curb sprawl and strengthen community interaction.',
    [
      'Leapfrog sprawl scatters low-density car-dependent subdivisions across distant farmland rather than compact rail hubs.',
      'Single-use industrial zoning separates housing from commerce instead of mixing apartments above shops.',
      'Redlining was a discriminatory lending practice rather than a walkable mixed-use urban design philosophy.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),
  item(
    6, '6.8', 'SK2',
    'What is a commonly observed economic trade-off when a fast-growing city enacts a strict urban growth boundary (greenbelt) without allowing denser infill housing inside the boundary?',
    'Restricted buildable land pushes home prices and rents upward inside the core',
    [
      'Housing prices immediately drop by half because farmland becomes paved over',
      'Suburban car commutes triple in length inside preserved forest greenbelts',
      'Every downtown skyscraper must be demolished to create wheat fields',
    ],
    'Growth boundaries successfully protect surrounding farmland and curb sprawl, yet capping outward expansion without sufficient upward infill construction tightens housing supply and inflates prices.',
    [
      'Greenbelts specifically preserve surrounding farmland rather than paving it, which tightens buildable land supply.',
      'Containing sprawl aims to shorten rather than triple regional commuting distances.',
      'Compact infill development preserves or adds mid- and high-rise buildings rather than demolishing them for wheat.',
    ],
    { cognitiveProcess: 'evaluate', difficulty: 'moderate' }
  ),
  item(
    6, '6.8', 'SK2',
    'How does planting urban street canopies, installing reflective cool roofs, and expanding permeable rain gardens address environmental sustainability in dense cities?',
    'They mitigate the urban heat island effect and absorb stormwater runoff before it floods sewers',
    [
      'They raise nighttime pavement temperatures by five degrees Celsius across downtown blocks',
      'They increase untreated sewage overflows during summer thunderstorms',
      'They replace all metropolitan public transit with six-lane concrete expressways',
    ],
    'Green infrastructure cools heat-trapping impervious surfaces through shade and evapotranspiration while allowing rainwater to infiltrate soil rather than overwhelming storm drains.',
    [
      'Tree canopies and reflective roofs cool cities rather than amplifying nighttime urban heat islands.',
      'Permeable rain gardens capture runoff locally, reducing rather than increasing combined sewer overflows.',
      'Green infrastructure upgrades streets and roofs without converting transit into concrete expressways.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),

  // Topic 6.9 (3 items)
  item(
    6, '6.9', 'SK3',
    'Census-tract records for District 9 show that over ten years, the share of residents holding bachelor’s degrees jumped from 19 percent to 54 percent, median rent doubled, and long-term low-income renters declined by 40 percent. What urban process do these quantitative data indicate?',
    'Rapid neighborhood gentrification reshaping socioeconomic composition and housing costs',
    [
      'Complete industrial abandonment leaving the district empty and depopulated',
      'Agricultural expansion turning apartment blocks into extensive cattle pastures',
      'Stable long-term affordability preserving identical household incomes across decades',
    ],
    'Rising educational attainment, surging rents, and declining lower-income renter shares across census tracts are classic quantitative indicators of urban gentrification.',
    [
      'Doubling rents and influxes of college-educated residents reflect reinvestment demand rather than abandonment.',
      'Urban census tracts showing rising rents are intensifying residential markets, not converting to cattle ranching.',
      'Doubled rents and a 40-percent drop in low-income renters directly contradict stable housing affordability.',
    ],
    { cognitiveProcess: 'interpret', difficulty: 'foundational' }
  ),
  item(
    6, '6.9', 'SK4',
    'Why must city planners supplement quantitative census-tract data with qualitative field observation and resident interviews when designing a new neighborhood transit plaza?',
    'Fieldwork reveals informal walking paths, gathering norms, and safety gaps unseen in tables',
    [
      'Census bureaus refuse to count residents living within two kilometers of a train station',
      'Qualitative interviews compute exact structural steel tonnage needed for rail bridges',
      'Numerical census data cannot report household income or age distributions',
    ],
    'Combining quantitative demographics with qualitative lived-experience data ensures physical design matches how residents actually walk, gather, and feel safe in daily neighborhood life.',
    [
      'National censuses count residents across all census tracts regardless of proximity to rail stations.',
      'Bridge structural tonnage is calculated by civil engineering specifications rather than resident interviews.',
      'Household income and age distributions are core quantitative variables reported directly in census data.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),
  item(
    6, '6.9', 'SK5',
    'Why is the census-tract scale of analysis more useful than the metropolitan-area average when cities allocate mobile cooling centers during heat waves?',
    'Census tracts pinpoint hot, low-income elderly blocks masked by a cooler metro average',
    [
      'Metropolitan averages measure only rural counties outside city limits',
      'Census tracts cover entire continents in a single uniform color shade',
      'Cooling centers are legally required to serve only one countrywide average temperature',
    ],
    'Neighborhood-scale census tracts expose localized pockets of heat vulnerability—older residents, fewer air conditioners, dense asphalt—that metro-level averages smooth away.',
    [
      'Metropolitan averages include both urban cores and suburbs rather than measuring rural counties alone.',
      'Census tracts are fine-grained local units typically holding a few thousand people, not whole continents.',
      'Effective emergency response targets high-risk local blocks rather than a single national temperature mean.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'moderate' }
  ),

  // Topic 6.10 (3 items)
  item(
    6, '6.10', 'SK2',
    'In mid-twentieth-century U.S. cities, federal housing maps drew red lines around minority neighborhoods, denying residents standard federally backed home mortgages. What long-term urban legacy persists from redlining?',
    'Lower intergenerational home equity, historic disinvestment, and higher environmental burdens',
    [
      'Immediate equalized home equity across every metropolitan neighborhood by 1960',
      'Higher municipal park acreage and cooler summer tree canopies inside redlined blocks',
      'Elimination of all suburban mortgage subsidies for middle-class homebuyers',
    ],
    'Redlining systematically blocked wealth accumulation and capital maintenance in minority districts, leaving persistent spatial disparities in home equity, tree cover, heat exposure, and school funding.',
    [
      'Denying mortgage credit widened rather than equalized racial wealth gaps across subsequent generations.',
      'Studies show historically redlined neighborhoods typically have sparser tree canopies and hotter urban heat islands.',
      'Federal mortgage programs simultaneously subsidized suburban homeownership outside redlined urban tracts.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),
  item(
    6, '6.10', 'SK2',
    'In many rapidly urbanizing cities of Latin America and South Asia, newcomers construct self-built homes on steep hillsides or floodplains without formal land deeds. What dual challenge do these squatter settlements present?',
    'Insecure tenure and utility gaps alongside vibrant informal livelihoods and social ties',
    [
      'Excess luxury skyscraper vacancies paired with zero population growth',
      'Overbuilt municipal subway stations serving empty agricultural pastures',
      'Complete absence of small shops, construction labor, or community ties',
    ],
    'Squatter settlements (favelas, barrios, bustees) suffer hazard exposure, tenure insecurity, and utility gaps yet also house essential urban workers and resilient community economies.',
    [
      'Informal settlements reflect acute affordable-housing shortages and rapid growth, not empty luxury skyscrapers.',
      'Peripheral informal districts typically lack rather than enjoy overbuilt rapid-transit stations.',
      'Informal neighborhoods host active micro-enterprises, service workers, and tight mutual-aid networks.',
    ],
    { cognitiveProcess: 'evaluate', difficulty: 'moderate' }
  ),
  item(
    6, '6.10', 'SK4',
    'How can neighborhood gentrification create competing outcomes for a city government versus long-term low-income tenants?',
    'City budgets gain higher property taxes while low-income tenants face rising rents',
    [
      'City tax revenues collapse to zero while low-income tenants receive free downtown penthouses',
      'Historic brownfields become more toxic while every neighborhood business closes permanently',
      'Property values drop sharply while long-term renters enjoy falling monthly leases',
    ],
    'Gentrification upgrades physical housing stock and expands municipal tax collections, yet rising market rents and property taxes frequently force lower-income residents and heritage shops to relocate.',
    [
      'Rising property assessments generally boost municipal tax receipts rather than collapsing them or granting free penthouses.',
      'Gentrification attracts commercial reinvestment and renovations rather than universal storefront closure.',
      'Gentrification drives property values and rents upward rather than lowering monthly housing costs.',
    ],
    { cognitiveProcess: 'compare', difficulty: 'foundational' }
  ),

  // Topic 6.11 (3 items)
  item(
    6, '6.11', 'SK1',
    'A former chemical-dye factory site sitting vacant near a downtown riverfront undergoes soil remediation so developers can build affordable apartments and a river trail. What urban sustainability practice is illustrated?',
    'Brownfield remediation reclaiming contaminated urban land for compact reuse',
    [
      'Greenfield sprawl clearing prime outlying farmland for cul-de-sac subdivisions',
      'Blockbusting scaring homeowners into selling houses below market value',
      'Rural desertification caused by overgrazing arid rangelands',
    ],
    'Brownfields are abandoned, potentially contaminated former industrial sites; cleaning and redeveloping them restores inner-city neighborhoods while sparing undeveloped rural greenfields.',
    [
      'Greenfield development builds on previously undeveloped rural land, the opposite of reusing a former factory lot.',
      'Blockbusting was a discriminatory real-estate tactic rather than environmental site cleanup.',
      'Desertification degrades rural drylands rather than remediating urban industrial soil.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),
  item(
    6, '6.11', 'SK2',
    'Why do sprawling, low-density suburban regions typically generate larger per-capita ecological footprints than compact, transit-served cities?',
    'Longer car commutes, larger detached homes, and wider pavement raise energy and land use',
    [
      'Compact apartment buildings consume ten times more heating fuel per resident than detached houses',
      'Public rail riders emit far more carbon per kilometer than solo SUV commuters',
      'Low-density suburbs require zero municipal water pipes or electric transmission lines',
    ],
    'Compact multi-family housing shares structural walls, shortens trip lengths, and supports walking and transit, lowering per-capita energy, emissions, and land conversion compared with sprawl.',
    [
      'Shared walls and smaller floor areas make compact apartments more energy-efficient per person, not less.',
      'Electrified mass transit generates substantially lower carbon emissions per passenger-kilometer than solo driving.',
      'Sprawling subdivisions actually require MORE linear pipe and wire per household to span wide lot frontages.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    6, '6.11', 'SK2',
    'Coastal megacities such as Jakarta, Miami, and Lagos confront intensifying sea-level rise, land subsidence, and storm-surge flooding. Which urban sustainability strategy addresses both physical risk and long-term resilience?',
    'Restoring coastal wetlands, upgrading drainage, curbing subsidence, and flood-zone limits',
    [
      'Paving over every remaining coastal wetland to accelerate storm-surge runoff',
      'Pumping deeper municipal aquifers faster beneath downtown skyscrapers',
      'Prohibiting all public weather warnings to keep coastal real-estate prices stable',
    ],
    'Climate-resilient coastal planning pairs nature-based flood buffers (mangroves, marshes) with smart land-use zoning, stormwater infrastructure, and stopping groundwater-driven land sinking.',
    [
      'Destroying coastal wetlands removes natural wave buffers and worsens storm-surge flooding.',
      'Overpumping urban groundwater accelerates land subsidence, causing coastal neighborhoods to sink faster.',
      'Suppressing hazard information heightens human casualties rather than building urban resilience.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'moderate' }
  ),

  // ==================== UNIT 7: INDUSTRIAL AND ECONOMIC DEVELOPMENT (32 items) ====================
  // Topic 7.1 (4 items)
  item(
    7, '7.1', 'SK2',
    'Why did the eighteenth-century Industrial Revolution begin in Great Britain before diffusing across continental Europe and North America?',
    'Britain combined accessible coal and iron, waterways, capital, and rural labor surpluses',
    [
      'Britain possessed the world’s largest tropical rubber and palm-oil plantations on its home island',
      'British factories ran exclusively on solar photovoltaic microgrids in 1760',
      'Continental Europe had outlawed all iron smelting and textile weaving until 1900',
    ],
    'Proximity of coalfields to iron ore, dense canal and port networks, commercial banking capital, and labor freed by the Second Agricultural Revolution catalyzed British mechanization.',
    [
      'Rubber and oil palm grow in equatorial colonies, not Britain’s temperate home climate.',
      'Early British mills ran on waterwheels and coal-fired steam engines, not modern solar photovoltaics.',
      'Belgium, France, Germany, and the United States industrialized vigorously throughout the nineteenth century.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    7, '7.1', 'SK2',
    'How did nineteenth-century industrialization reshape European imperialism in Africa and Asia?',
    'Industrial powers sought raw materials, export markets, and strategic coaling ports',
    [
      'Industrialized states abandoned maritime navies and ended all overseas trade',
      'European empires transferred ownership of their domestic coalfields to colonies',
      'Steamships made raw cotton and mineral ore completely unnecessary for factories',
    ],
    'Mechanized mass production expanded demand for cotton, rubber, copper, tin, and overseas consumers, intensifying imperial competition for resource-rich colonies and shipping routes.',
    [
      'Industrial powers expanded steel steam navies and global trade networks rather than abandoning them.',
      'Colonial extraction flowed primarily from colonies toward imperial industrial cores, not the reverse.',
      'Mechanized mills dramatically increased rather than eliminated demand for raw fiber and metal inputs.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),
  item(
    7, '7.1', 'SK1',
    'Before coal-fired steam engines allowed factories to cluster in industrial cities, where did early British textile mills most commonly locate?',
    'Along fast-flowing rural streams and waterfalls to power waterwheels',
    [
      'Inside arid desert basins far from rivers and timber forests',
      'At international jet-freight airport terminals outside London',
      'On offshore floating oil platforms in the North Sea',
    ],
    'Early mechanized spinning mills depended on hydraulic power from swift upland streams before James Watt’s steam engine liberated factories to locate near coalfields and urban labor.',
    [
      'Britain’s damp temperate hills supplied steady stream flow, not arid deserts.',
      'Commercial aviation emerged over a century after early textile mills.',
      'North Sea offshore oil drilling began in the late twentieth century, not the eighteenth century.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'foundational' }
  ),
  item(
    7, '7.1', 'SK2',
    'What broad demographic and spatial transformation followed wherever the Industrial Revolution diffused during the nineteenth and twentieth centuries?',
    'Rapid urbanization, falling farm-labor shares, and movement into DTM Stages 2 and 3',
    [
      'Permanent return of city dwellers to dispersed subsistence hunting bands',
      'Complete elimination of international shipping and railroad construction',
      'Immediate decline of life expectancy below twenty-five years across Europe',
    ],
    'Industrialization pulled millions from rural farms into manufacturing cities, raised material output and sanitation over time, and propelled societies through demographic transition.',
    [
      'Industrialization accelerated urbanization rather than reversing settlement back to hunting bands.',
      'Railroads, canals, and ocean steamships expanded dramatically alongside nineteenth-century industrial factories.',
      'Despite harsh early factory conditions, rising nutrition and public health lengthened life expectancy over time.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),

  // Topic 7.2 (4 items, 2 verified math items!)
  item(
    7, '7.2', 'SK3',
    'In a coastal metropolitan region, 18 percent of all workers are employed in biotechnology manufacturing and research, compared with 6 percent nationally. What is the region’s Location Quotient (LQ) for biotechnology, and what does it indicate?',
    'Location quotient of 3.0, indicating strong regional specialization and agglomeration',
    [
      'Location quotient of 0.33, indicating biotechnology is nearly absent locally',
      'Location quotient of 12.0, indicating biotechnology employs every worker in the city',
      'Location quotient of 1.0, indicating exact parity with the national employment share',
    ],
    'Location Quotient divides local sector share by national sector share: 0.18 / 0.06 = 3.0; values well above 1.0 signal regional specialization and export-base clustering.',
    [
      '0.33 inverts the ratio by dividing national share by local share instead of local by national.',
      '12.0 subtracts 6 from 18 instead of dividing the two percentage shares.',
      '1.0 occurs only when local and national employment shares are equal (6 percent vs. 6 percent).',
    ],
    { cognitiveProcess: 'calculate', difficulty: 'moderate', mathCheckId: 'math-u7-lq' }
  ),
  item(
    7, '7.2', 'SK3',
    'A smelting plant processes 800 tons of raw copper ore to produce 200 tons of refined copper ingots. Under Alfred Weber’s Least Cost Theory, what is its material index and optimal factory orientation?',
    'Material index of 4.0 (bulk-reducing), favoring location near raw-material mines',
    [
      'Material index of 0.25 (bulk-gaining), favoring location near distant retail malls',
      'Material index of 4.0 (bulk-gaining), favoring location inside dense downtown suburbs',
      'Material index of 0.25 (bulk-reducing), favoring location strictly at inland airports',
    ],
    'Material index equals localized raw-material weight divided by finished product weight: 800 / 200 = 4.0 (> 1), meaning the bulk-reducing smelter minimizes freight cost by locating near mines.',
    [
      '0.25 reverses the ratio by dividing finished copper weight by raw ore weight.',
      'A material index above 1.0 indicates weight loss (bulk-reducing), not bulk-gaining near markets.',
      'Copper smelting loses 75 percent of ore mass as waste slag, yielding an index of 4.0 near mines, not airports.',
    ],
    { cognitiveProcess: 'calculate', difficulty: 'moderate', mathCheckId: 'math-u7-weber-mi' }
  ),
  item(
    7, '7.2', 'SK1',
    'Which sequence accurately matches five workers to the primary, secondary, tertiary, quaternary, and quinary economic sectors in order?',
    'Copper miner -> Automobile welder -> Retail pharmacist -> Data-analytics researcher -> Cabinet minister',
    [
      'Retail pharmacist -> Copper miner -> Cabinet minister -> Automobile welder -> Data researcher',
      'Cabinet minister -> Data researcher -> Retail pharmacist -> Automobile welder -> Copper miner',
      'Automobile welder -> Copper miner -> Data researcher -> Cabinet minister -> Retail pharmacist',
    ],
    'Economic sectors progress from resource extraction (primary), to manufacturing (secondary), consumer services (tertiary), knowledge/information (quaternary), and top executive/policy leadership (quinary).',
    [
      'Placing retail sales in primary and cabinet leadership in tertiary scrambles all five sector definitions.',
      'Starting with cabinet minister and ending with copper miner lists the five sectors completely backward.',
      'Manufacturing belongs in secondary and extraction in primary, not the reverse.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),
  item(
    7, '7.2', 'SK2',
    'Container ships unload imported steel coils and auto parts onto freight trains and interstate trucks at a deep-water seaport where several assembly warehouses cluster. How do economic geographers classify this transfer hub?',
    'A break-of-bulk point where cargo shifts between transport modes',
    [
      'A bulk-reducing open-pit mine extracting raw timber and coal',
      'A subsistence agricultural hearth isolated from commercial logistics',
      'A deglomerated ghost town abandoned after railroad closure',
    ],
    'Break-of-bulk points—such as seaports and intermodal rail yards—transfer freight from one carrier mode to another, attracting factories and warehouses that avoid paying double handling charges.',
    [
      'Seaport intermodal terminals transfer shipped goods rather than operating as open-pit mines.',
      'Global container ports sit at the core of commercial supply chains rather than subsistence isolation.',
      'Clustering assembly warehouses around busy container cranes reflects active agglomeration, not abandonment.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),

  // Topic 7.3 (4 items, 2 verified math items!)
  item(
    7, '7.3', 'SK3',
    'Country E generates an annual Gross Domestic Product (GDP) of $240 billion and has a population of 12 million residents. What is Country E’s GDP per capita?',
    '$20,000 per capita',
    [
      '$2,000 per capita',
      '$28,800 per capita',
      '$200,000 per capita',
    ],
    'GDP per capita divides a country’s total gross domestic product by its total population: $240,000,000,000 / 12,000,000 = $20,000 per resident.',
    [
      '$2,000 per capita drops a zero when dividing 240 billion by 12 million.',
      '$28,800 multiplies 240 by 12 instead of dividing GDP by population.',
      '$200,000 per capita overstates per-person output tenfold by miscounting the zeros in a billion versus a million.',
    ],
    { cognitiveProcess: 'calculate', difficulty: 'foundational', mathCheckId: 'math-u7-gdp-pc' }
  ),
  item(
    7, '7.3', 'SK3',
    'Out of a national labor force of 24.0 million workers, 15.6 million are employed in tertiary services (retail, transport, healthcare, hospitality). What percentage of the workforce is in the tertiary sector?',
    '65 percent in the tertiary sector',
    [
      '35 percent in the tertiary sector',
      '55 percent in the tertiary sector',
      '75 percent in the tertiary sector',
    ],
    'Dividing 15.6 million tertiary workers by 24.0 million total workers equals 0.65, or exactly 65 percent of the workforce.',
    [
      '35 percent represents the remaining non-tertiary workforce (8.4 million / 24.0 million).',
      '55 percent corresponds to 13.2 million workers rather than 15.6 million workers.',
      '75 percent would require 18.0 million tertiary workers out of 24.0 million total.',
    ],
    { cognitiveProcess: 'calculate', difficulty: 'foundational', mathCheckId: 'math-u7-tertiary-share' }
  ),
  item(
    7, '7.3', 'SK1',
    'Which three dimensions are combined to calculate the United Nations Human Development Index (HDI)?',
    'Income (GNI per capita), health (life expectancy), and education (years of schooling)',
    [
      'Total national land area, annual rainfall, and number of coastal ports',
      'Military spending per capita, total coal reserves, and highway lane miles',
      'Crude birth rate, sex ratio at birth, and total number of political parties',
    ],
    'HDI integrates economic income (GNI per capita adjusted for purchasing power) with life expectancy and educational attainment to provide a broader view of human well-being than GDP alone.',
    [
      'Physical land area, rainfall, and port counts describe geography rather than human development outcomes.',
      'Military budgets, coal reserves, and highways do not directly measure citizen health or schooling.',
      'Fertility rates and party counts are demographic or political metrics outside the three HDI pillars.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),
  item(
    7, '7.3', 'SK4',
    'Why can official GDP per capita figures understate everyday economic livelihoods in many low-income developing cities while overstating typical household well-being in unequal oil-exporting states?',
    'GDP excludes untaxed informal-sector work and averages extreme wealth concentration across all citizens',
    [
      'GDP counts only rural subsistence farms and ignores all urban corporations',
      'Official statistics automatically double informal street-vendor earnings every year',
      'Oil-exporting countries are prohibited from reporting population totals to the World Bank',
    ],
    'Because GDP tracks only formal taxed transactions and divides national totals by population, it misses huge informal urban economies and masks steep income inequality.',
    [
      'GDP actually captures formal corporate output well while undercounting untaxed rural subsistence and informal street commerce.',
      'Informal-sector transactions are largely unrecorded rather than doubled in official national accounts.',
      'World Bank data regularly publish population and GDP totals for oil-exporting countries alongside inequality caveats.',
    ],
    { cognitiveProcess: 'evaluate', difficulty: 'moderate' }
  ),

  // Topic 7.4 (4 items)
  item(
    7, '7.4', 'SK3',
    'Country A records a Gender Inequality Index (GII) of 0.06, whereas Country B records a GII of 0.58. How should a geographer interpret these values?',
    'Country A exhibits much greater gender equality than Country B because lower GII scores indicate less inequality',
    [
      'Country B exhibits greater gender equality because higher GII scores signify stronger parity',
      'Both countries have identical maternal mortality and parliamentary representation',
      'Country A has banned women from secondary schools to keep its score near zero',
    ],
    'GII ranges from 0 (complete equality) to 1 (extreme inequality) across reproductive health, empowerment, and labor participation, so scores closer to 0 reflect greater gender equity.',
    [
      'Reversing the GII scale is a classic error: higher GII scores indicate GREATER inequality, not stronger parity.',
      'A 0.52-point gap on the 0-to-1 GII scale reflects major disparities in health, schooling, and representation.',
      'Low GII scores reflect high female educational attainment and health outcomes, not bans on schooling.',
    ],
    { cognitiveProcess: 'interpret', difficulty: 'moderate' }
  ),
  item(
    7, '7.4', 'SK2',
    'In rural Bangladesh and East Africa, microfinance programs provide small, collateral-free loans—often to groups of women—to purchase sewing machines, solar lamps, or market inventory. How do microloans support economic development?',
    'They expand female entrepreneurship and income where banks require land collateral',
    [
      'They finance billion-dollar deep-water container ports operated by foreign navies',
      'They require borrowers to surrender their children’s school attendance before receiving funds',
      'They replace all national currencies with medieval barter tokens',
    ],
    'Microcredit bridges formal banking gaps for low-income women lacking titled property, enabling small-scale enterprises that lift family nutrition, education, and local resilience.',
    [
      'Microloans involve modest small-business working capital rather than billion-dollar sovereign port infrastructure.',
      'Higher household income from microenterprises typically increases rather than reduces children’s school enrollment.',
      'Microfinance operates within national financial systems and mobile banking rather than medieval barter.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'foundational' }
  ),
  item(
    7, '7.4', 'SK2',
    'Which three dimensions are measured by the United Nations Gender Inequality Index (GII)?',
    'Reproductive health, political and educational empowerment, and labor-market participation',
    [
      'Total national steel output, railroad mileage, and wheat export tonnage',
      'Average ocean depth, forest canopy height, and annual earthquake frequency',
      'Number of domestic airports, highway speed limits, and postal zip codes',
    ],
    'GII evaluates gender disparities using maternal mortality and adolescent birth rates (health), parliamentary seats and secondary education (empowerment), and female vs. male workforce participation.',
    [
      'Steel, rail, and grain tonnage measure aggregate industrial-agricultural volume rather than gender disparities.',
      'Physical geographic and tectonic measures do not track social or economic gender inequality.',
      'Transportation and postal metrics provide no measurement of reproductive health or female empowerment.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),
  item(
    7, '7.4', 'SK5',
    'How does rapid growth of export garment and electronics factories in Special Economic Zones affect women’s economic and social roles in newly industrializing countries?',
    'Formal wages boost women’s autonomy and delay marriage, despite low pay or tough conditions',
    [
      'Export factories employ zero female workers anywhere in Asia or Latin America',
      'Factory wages immediately guarantee women equal representation in national parliaments',
      'Formal employment forces urban fertility rates to double above Stage 1 levels',
    ],
    'Export-oriented light manufacturing frequently hires large numbers of young women, bringing independent earnings and shifting family dynamics while raising labor-rights and wage-equity concerns.',
    [
      'Women compose a substantial majority of workers in many global apparel and electronics assembly zones.',
      'Wage employment builds economic agency yet does not automatically secure equal political officeholding.',
      'Independent female earnings and urban living typically accelerate fertility declines rather than doubling births.',
    ],
    { cognitiveProcess: 'evaluate', difficulty: 'moderate' }
  ),

  // Topic 7.5 (4 items)
  item(
    7, '7.5', 'SK1',
    'In Walt Rostow’s five-stage Modernization Model, which stage features rapid growth in a few leading manufacturing industries, rising capital investment, and sustained institutional change toward industrialization?',
    'Stage 3: Takeoff',
    [
      'Stage 1: Traditional Society dominated by subsistence farming',
      'Stage 5: Age of High Mass Consumption dominated by tertiary services',
      'Stage 0: Post-industrial global digital contraction',
    ],
    'Rostow’s Takeoff stage marks the decisive transition from slow pre-industrial agriculture to self-sustaining industrial growth led by key manufacturing sectors and infrastructure investment.',
    [
      'Traditional Society is characterized by subsistence farming, limited technology, and minimal industrial capital.',
      'High Mass Consumption represents the final mature service-and-consumer stage after broad industrialization.',
      'Rostow’s five-stage sequence runs from Stage 1 through Stage 5 without a Stage 0 contraction.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),
  item(
    7, '7.5', 'SK2',
    'How does Immanuel Wallerstein’s World-Systems Theory challenge Walt Rostow’s linear Modernization Model?',
    'Wallerstein argues global core-periphery interdependence can keep periphery states disadvantaged',
    [
      'Wallerstein claims every country develops in total isolation without international trade',
      'Wallerstein argues colonial history had zero impact on modern global wealth patterns',
      'Wallerstein predicts all core countries will revert to subsistence hunting by 2030',
    ],
    'Unlike Rostow’s assumption that every nation climbs an independent internal ladder, Wallerstein views global capitalism as one interconnected hierarchy where core profits rely partly on low-cost periphery inputs.',
    [
      'International trade interdependence is the centerpiece of World-Systems Theory, not isolated self-development.',
      'Wallerstein explicitly traces core-periphery hierarchies back to historical European colonial expansion.',
      'World-Systems Theory allows mobility between tiers over centuries rather than predicting core reversion to hunting.',
    ],
    { cognitiveProcess: 'compare', difficulty: 'moderate' }
  ),
  item(
    7, '7.5', 'SK2',
    'Countries such as Mexico, Brazil, India, and China combine growing industrial manufacturing exports with ongoing internal regional poverty and dependence on core-country financial or technology markets. How does Wallerstein classify these countries?',
    'Semi-periphery states bridging core markets and periphery suppliers',
    [
      'Pure periphery economies exporting zero manufactured goods',
      'Uniform high-income core city-states lacking any rural poverty',
      'Isolated Stage 1 traditional societies untouched by global trade',
    ],
    'Semi-periphery states display traits of both core and periphery—industrializing, exporting manufactured goods, and absorbing offshored factories while still experiencing uneven domestic development.',
    [
      'Major automotive, electronics, and pharmaceutical exports place these countries above raw-material-only periphery status.',
      'Persistent subnational rural poverty distinguishes them from uniform high-income core city-states.',
      'Deep integration into global manufacturing supply chains rules out isolated Stage 1 status.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),
  item(
    7, '7.5', 'SK4',
    'What is a major criticism geographers raise against Rostow’s Stages of Growth model when applied to twenty-first-century developing economies?',
    'It assumes one Western path while ignoring colonial legacies, debt, and ecological limits',
    [
      'It focuses exclusively on African and Latin American indigenous economic models',
      'It predicts that high mass consumption requires zero energy or raw materials',
      'It forbids countries from ever investing in railroads or electricity grids',
    ],
    'Critics note that Rostow generalized from Western European and U.S. history, overlooking structural dependency, unequal terms of trade, and ecological limits to universal mass consumption.',
    [
      'Rostow’s framework was derived primarily from Western industrial history, not indigenous non-Western models.',
      'Rostow’s model actually emphasized resource-intensive growth without accounting for global ecological ceilings.',
      'Rostow explicitly highlighted transport and power infrastructure as preconditions for takeoff.',
    ],
    { cognitiveProcess: 'evaluate', difficulty: 'moderate' }
  ),

  // Topic 7.6 (4 items)
  item(
    7, '7.6', 'SK1',
    'Country X produces solar inverters at a lower opportunity cost than coffee, while Country Y produces highland coffee at a lower opportunity cost than solar inverters. Which economic principle explains why both countries gain by specializing and trading?',
    'Comparative advantage supported by regional complementarity',
    [
      'Complete trade autarky prohibiting cross-border commerce',
      'Neocolonial annexation eliminating sovereign customs borders',
      'Environmental determinism forcing both nations to produce identical goods',
    ],
    'Comparative advantage shows that mutual trade gains arise when each country specializes in goods it produces at lower relative opportunity cost and trades for complementary products.',
    [
      'Autarky rejects trade in favor of self-sufficiency rather than specialized international exchange.',
      'Voluntary mutually beneficial trade operates between sovereign partners without territorial annexation.',
      'Trade gains depend on differentiated specialization rather than producing identical goods.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'foundational' }
  ),
  item(
    7, '7.6', 'SK2',
    'Neoliberal economic policies promoted since the 1980s encourage countries to lower tariffs, privatize state-owned enterprises, and welcome foreign direct investment. What trade-off do critics emphasize regarding these policies?',
    'Open markets can spur exports while exposing local firms to competition and inequality',
    [
      'Lowering tariffs automatically guarantees zero unemployment in every domestic factory',
      'Privatization expands state ownership of every supermarket and bank to 100 percent',
      'Foreign direct investment is legally restricted to non-profit wildlife parks only',
    ],
    'Neoliberal trade liberalization can stimulate foreign investment and lower consumer prices, yet abrupt tariff removal and public-spending cuts can hurt uncompetitive local firms and vulnerable workers.',
    [
      'Foreign competition can displace inefficient domestic factories, creating transitional or structural job losses.',
      'Privatization transfers state-run enterprises to private investors, the exact opposite of 100-percent state ownership.',
      'Foreign direct investment targets commercial factories, energy, finance, and services rather than solely wildlife parks.',
    ],
    { cognitiveProcess: 'evaluate', difficulty: 'moderate' }
  ),
  item(
    7, '7.6', 'SK5',
    'How does a regional trade agreement such as USMCA (between the United States, Mexico, and Canada) reshape cross-border manufacturing geography?',
    'Lower regional tariffs foster integrated supply chains crossing member borders repeatedly',
    [
      'It erects 80-percent import taxes between Ontario and Michigan auto plants',
      'It bans all truck freight along highways connecting Monterrey and Texas',
      'It replaces the U.S. dollar, Canadian dollar, and Mexican peso with one shared currency',
    ],
    'Regional trade blocs lower customs friction across member borders, enabling vertically linked continental production networks such as North American automotive and electronics supply chains.',
    [
      'USMCA lowers rather than imposes steep 80-percent tariffs among its three member economies.',
      'Cross-border trucking corridors between Mexican maquiladoras and U.S. hubs expanded dramatically under trade integration.',
      'Unlike the Eurozone, USMCA is a free-trade agreement whose members retain separate national currencies.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    7, '7.6', 'SK2',
    'How do global financial crises—such as the 2008 banking shock—demonstrate economic interdependence across scales?',
    'Credit freezes in core hubs quickly contract export orders, remittances, and global jobs',
    [
      'Banking shocks stay strictly confined inside one city block with zero global ripple effects',
      'Financial recessions double foreign direct investment into struggling periphery mines',
      'Global interdependence insulates every export factory from overseas consumer demand',
    ],
    'Because global capital markets, supply chains, and remittances link world cities directly to distant factories and households, financial contractions transmit swiftly across continents.',
    [
      'Interconnected banks and trade networks propagate shocks internationally rather than confining them to one block.',
      'Global credit crunches typically curtail rather than double foreign investment inflows.',
      'Export-oriented factories are especially sensitive to falling overseas consumer demand during recessions.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),

  // Topic 7.7 (4 items)
  item(
    7, '7.7', 'SK1',
    'How does post-Fordist flexible manufacturing differ from classic twentieth-century Fordist mass production?',
    'Post-Fordism uses global suppliers, lean delivery, and flexible automation over rigid lines',
    [
      'Post-Fordism requires every component to be hammered by hand inside one giant urban warehouse',
      'Fordism relied exclusively on global air-freight networks and customized smartphone apps',
      'Post-Fordism eliminates all computer automation in favor of seasonal cottage weaving',
    ],
    'Fordism concentrated standardized mass assembly under one roof with large inventories, whereas post-Fordism leverages digital logistics, global outsourcing, lean inventory, and rapid model changes.',
    [
      'Manual single-site crafting describes pre-industrial artisanal workshops rather than post-Fordist logistics.',
      'Classic Fordism operated decades before smartphone apps and global jet-freight supply chains.',
      'Post-Fordism relies heavily on robotics, CAD software, and digital inventory tracking.',
    ],
    { cognitiveProcess: 'compare', difficulty: 'foundational' }
  ),
  item(
    7, '7.7', 'SK2',
    'Along northern Mexico’s border with the United States, tariff-free factories called maquiladoras import U.S. components, assemble finished electronics and auto harnesses with lower-wage labor, and re-export them northward. What global economic shift do maquiladoras represent?',
    'Offshoring within the new international division of labor leveraging border Export Processing Zones',
    [
      'Complete deindustrialization of northern Mexico into low-density sheep pastures',
      'Primary-sector subsistence wheat farming for local border households',
      'Relocation of global financial stock exchanges out of New York into rural desert towns',
    ],
    'Maquiladoras illustrate how multinational firms split production spatially—keeping R&D and corporate headquarters in core hubs while offshoring labor-intensive assembly to accessible semi-periphery zones.',
    [
      'Border maquiladora zones drove rapid industrial expansion and urban growth rather than reverting to sheep pastures.',
      'Electronics and auto-harness assembly belong to export secondary manufacturing, not subsistence farming.',
      'Global stock exchanges remain concentrated in top-tier world cities rather than assembly border zones.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'foundational' }
  ),
  item(
    7, '7.7', 'SK2',
    'When a major semiconductor research campus opens near a research university, local cafés, legal offices, housing builders, and precision labs expand rapidly around it. Which economic-geography mechanism explains these ripple gains?',
    'The multiplier effect radiating outward from a high-tech growth pole (technopole)',
    [
      'Deglomeration driving every service worker out of the metropolitan region',
      'Shifting cultivation rotating high-tech laboratories across tropical slopes',
      'Malthusian subsistence decline triggered by high engineering salaries',
    ],
    'Basic export-oriented industries—especially R&D technopoles—inject outside income that circulates locally, creating multiple non-basic service and supplier jobs via the multiplier effect.',
    [
      'Deglomeration disperses firms away from congested areas rather than multiplying surrounding local jobs.',
      'Shifting cultivation is an agricultural land-rotation practice unrelated to university tech clusters.',
      'High-skill job growth expands urban consumption rather than causing Malthusian subsistence collapse.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'moderate' }
  ),
  item(
    7, '7.7', 'SK5',
    'Why did former heavy-manufacturing belts such as the U.S. Rust Belt and northern England experience sharp factory job losses after 1970?',
    'Deindustrialization from offshoring to lower-wage zones and domestic factory automation',
    [
      'Both regions ran out of paved highways and fresh drinking water completely',
      'National parliaments banned all citizens from purchasing automobiles or appliances',
      'Every factory worker retired simultaneously under a mandatory age-30 law',
    ],
    'Core industrial belts saw secondary employment shrink as standardized manufacturing shifted toward lower-cost overseas zones and robotics raised output per remaining factory worker.',
    [
      'Core industrial belts retained extensive highway and water infrastructure throughout economic restructuring.',
      'Consumer demand for autos and appliances remained strong, increasingly met by globalized supply chains.',
      'Job losses stemmed from structural economic restructuring and automation, not an age-30 retirement law.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),

  // Topic 7.8 (4 items)
  item(
    7, '7.8', 'SK1',
    'How do the United Nations Sustainable Development Goals (SDGs) define the central objective of sustainable economic development?',
    'Advancing inclusive prosperity while protecting climate, water, and future ecosystems',
    [
      'Maximizing short-term coal extraction regardless of air quality or groundwater loss',
      'Halting all primary healthcare and girls’ schooling until GDP reaches zero',
      'Replacing every international conservation park with duty-free plastic factories',
    ],
    'The 17 UN SDGs integrate economic opportunity, clean energy, gender equality, urban resilience, and ecosystem protection so present progress does not undermine future generations.',
    [
      'Unchecked fossil extraction and groundwater depletion violate the intergenerational core of sustainability.',
      'Quality education, gender equity, and healthcare are explicit foundational targets of the UN SDGs.',
      'Sustainable development protects biodiversity and clean production rather than clearing parks for polluting plants.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    7, '7.8', 'SK2',
    'A coastal community in Belize caps daily snorkel-boat permits on its coral reef, trains local residents as certified marine guides, and reinvests park fees into mangrove restoration and village clinics. Which sustainable development strategy is this?',
    'Community-based ecotourism balancing conservation with local livelihoods',
    [
      'Mass cruise-ship resort sprawl dredging coral reefs for concrete mega-piers',
      'Bulk-reducing heavy industrial smelting powered by unwashed coal',
      'Export monoculture clearing coastal forests for single-crop timber exports',
    ],
    'Ecotourism limits visitor ecological footprints, channels revenue directly to host communities, and creates durable financial incentives to preserve fragile ecosystems.',
    [
      'Dredging reefs for mass mega-piers degrades ecosystems rather than capping visitor impacts sustainably.',
      'Coal-fired smelting is an extractive heavy industry unrelated to reef conservation tourism.',
      'Clearing coastal forests for monoculture timber destroys rather than restores mangrove habitats.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),
  item(
    7, '7.8', 'SK4',
    'Why do environmental geographers warn that some self-labeled "eco-resorts" fail to achieve true sustainable development?',
    'Foreign resorts can leak profits abroad while straining local water and displacing residents',
    [
      'True ecotourism prohibits visitors from hiring local guides or eating regional food',
      'Sustainable resorts are legally required to burn diesel generators 24 hours a day',
      'Local communities always refuse clean drinking water funded by conservation fees',
    ],
    'When outside corporations capture most tourism revenue (leakage) and consume scarce water or beachfront land without local governance, "greenwashed" resorts undermine both equity and ecology.',
    [
      'Authentic ecotourism prioritizes local guide employment and regional supply chains to keep revenue local.',
      'Sustainable lodges transition toward solar and efficient systems rather than maximizing diesel combustion.',
      'Community-managed ecotourism specifically aims to fund local utilities, schools, and conservation.',
    ],
    { cognitiveProcess: 'evaluate', difficulty: 'moderate' }
  ),
  item(
    7, '7.8', 'SK5',
    'How does expanding decentralized solar microgrids in off-grid rural African and South Asian villages advance multiple UN Sustainable Development Goals simultaneously?',
    'Clean power runs clinics, evening study, drip pumps, and local shops without diesel smoke',
    [
      'Solar microgrids require constructing nationwide coal railways before powering a single bulb',
      'Off-grid renewable electricity forces rural clinics to close during daylight hours',
      'Decentralized solar panels eliminate all need for local technicians or agricultural markets',
    ],
    'Reliable renewable microgrids link clean energy (SDG 7) directly to health (vaccine refrigeration), education (lighting), gender equity (time savings), and local rural enterprise.',
    [
      'Microgrids bypass costly centralized fossil-fuel railways by generating electricity directly at the village scale.',
      'Solar arrays with battery storage keep vaccine refrigerators and clinics operating reliably day and night.',
      'Village microgrids create new local technician jobs and help farmers process and chill goods for market.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'moderate' }
  ),
]);

module.exports = { ITEMS_U6_U7 };
