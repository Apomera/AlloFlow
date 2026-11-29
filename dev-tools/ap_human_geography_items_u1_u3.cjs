#!/usr/bin/env node
'use strict';

// Original AP Human Geography selected-response items for Units 1, 2, and 3.
// Counts: Unit 1 = 22 items (1.1..1.7), Unit 2 = 36 items (2.1..2.12), Unit 3 = 30 items (3.1..3.8).
// Total in this module: 88 original items.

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

const ITEMS_U1_U3 = Object.freeze([
  // ==================== UNIT 1: THINKING GEOGRAPHICALLY (22 items) ====================
  // Topic 1.1 (4 items, including 2 math items)
  item(
    1, '1.1', 'SK1',
    'A maritime shipping company needs a wall chart that preserves true compass bearings across open ocean corridors, even if polar landmasses appear stretched. Which map projection best fits this need?',
    'A Mercator projection that preserves local shape and constant compass direction',
    [
      'A Gall-Peters equal-area projection that stretches equatorial landmasses vertically',
      'A Goode Homolosine interrupted projection designed to split ocean basins apart',
      'A Robinson compromise projection that curves every meridian without true bearings',
    ],
    'The Mercator projection renders lines of constant compass bearing as straight rhumb lines, making it practical for ocean navigation despite extreme area inflation near the poles.',
    [
      'Gall-Peters prioritizes accurate relative land area rather than preserving straight-line compass navigation bearings.',
      'Goode Homolosine interrupts ocean basins to reduce continental distortion, which disrupts continuous maritime routes.',
      'Robinson moderates area and shape distortion for general world reference rather than preserving exact navigation angles.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'foundational' }
  ),
  item(
    1, '1.1', 'SK3',
    'On a 1:50,000 topographic map used by trail planners, the straight-line distance between two river bridges measures exactly 6 centimeters. What is the corresponding ground distance?',
    '3.0 kilometers between the two bridges',
    [
      '0.3 kilometers between the two bridges',
      '12.0 kilometers between the two bridges',
      '30.0 kilometers between the two bridges',
    ],
    'Multiplying 6 centimeters by the 50,000 scale factor yields 300,000 centimeters, which converts directly to 3,000 meters or 3.0 kilometers on the ground.',
    [
      '0.3 kilometers underestimates the distance by a factor of ten by misplacing a decimal during metric conversion.',
      '12.0 kilometers would require either 24 centimeters on this map or a smaller-scale 1:200,000 map.',
      '30.0 kilometers overstates the ground distance tenfold by dividing centimeters by 10,000 instead of 100,000.',
    ],
    { cognitiveProcess: 'calculate', difficulty: 'moderate', mathCheckId: 'math-u1-scale-1' }
  ),
  item(
    1, '1.1', 'SK3',
    'A regional transit map is drawn at a representative fraction of 1:250,000. If a proposed rail spur measures 4 centimeters on the map, how long is the spur in reality?',
    '10 kilometers along the planned corridor',
    [
      '1 kilometer along the planned corridor',
      '25 kilometers along the planned corridor',
      '40 kilometers along the planned corridor',
    ],
    'At 1:250,000 scale, each centimeter represents 2.5 kilometers on the ground, so 4 centimeters equals 1,000,000 centimeters or exactly 10 kilometers.',
    [
      '1 kilometer corresponds to a much larger-scale 1:25,000 map rather than a 1:250,000 regional sheet.',
      '25 kilometers results from confusing 250,000 centimeters per centimeter with 25 kilometers directly.',
      '40 kilometers assumes 10 kilometers per centimeter, which belongs to a 1:1,000,000 scale map.',
    ],
    { cognitiveProcess: 'calculate', difficulty: 'moderate', mathCheckId: 'math-u1-scale-2' }
  ),
  item(
    1, '1.1', 'SK4',
    'A public health agency publishes a world map in which each country is resized proportionally to its total number of hospital beds rather than its physical land area. Which thematic map type is this?',
    'A cartogram distorting area to emphasize quantitative magnitude',
    [
      'An isoline map linking points of equal hospital elevation',
      'A dot-density map placing one point for every clinic address',
      'A reference political map displaying exact coastlines and borders',
    ],
    'A cartogram intentionally scales the area of geographic units in proportion to a selected statistical variable, allowing immediate visual comparison of totals across places.',
    [
      'Isoline maps connect locations sharing equal continuous values such as air pressure or rainfall rather than resizing polygons.',
      'Dot-density maps keep true land outlines intact and scatter dots inside regions to show spatial clustering.',
      'Reference maps prioritize locational accuracy of borders and landmarks rather than warping area by a health metric.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),

  // Topic 1.2 (3 items)
  item(
    1, '1.2', 'SK1',
    'After a coastal hurricane, forestry analysts compare satellite images captured before and after the storm to measure canopy loss across inaccessible marshes. Which geospatial method are they using?',
    'Remote sensing through orbital electromagnetic imagery',
    [
      'Door-to-door qualitative census interviews with timber buyers',
      'Manual metes-and-bounds surveying using wooden boundary stakes',
      'Hand-drawn perceptual sketch maps from local commuters',
    ],
    'Remote sensing collects data about Earth surface features from satellites or aircraft without direct physical contact, enabling rapid change detection across broad or flooded areas.',
    [
      'Qualitative interviews gather personal perspectives rather than continuous optical measurements across inaccessible coastal wetlands.',
      'Metes-and-bounds surveying marks property corners on foot and cannot measure regional hurricane canopy loss quickly.',
      'Perceptual sketch maps capture mental impressions of neighborhoods rather than objective pre- and post-storm reflectance.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),
  item(
    1, '1.2', 'SK2',
    'A municipal water utility overlays underground pipe age, soil acidity, elevation slope, and neighborhood household density in one digital map to predict main breaks. Which technology makes this multi-layer overlay possible?',
    'A Geographic Information System combining georeferenced layers',
    [
      'A standalone Global Positioning System receiver logging one waypoint',
      'A static printed Mercator atlas showing international borders',
      'A single-variable bar chart listing annual municipal water sales',
    ],
    'A Geographic Information System (GIS) stores, integrates, and analyzes multiple georeferenced thematic layers simultaneously to uncover spatial correlations and prioritize infrastructure maintenance.',
    [
      'A GPS receiver determines latitude, longitude, and elevation coordinates but does not perform multi-layer spatial overlay analysis.',
      'A static printed world atlas lacks interactive digital layers and street-level utility infrastructure data.',
      'A non-spatial bar chart summarizes aggregate revenue without mapping where aging pipes intersect corrosive soils.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'foundational' }
  ),
  item(
    1, '1.2', 'SK4',
    'Why do urban geographers frequently combine census-tract income tables with open-ended neighborhood resident interviews when studying park access?',
    'Quantitative statistics show broad spatial disparities while qualitative interviews explain lived barriers',
    [
      'Qualitative interviews automatically replace the need for accurate population counts',
      'Census tables measure personal feelings while interviews compute exact parcel acreage',
      'Combining both methods eliminates every form of map projection distortion',
    ],
    'Pairing quantitative census data with qualitative fieldwork lets geographers verify both measurable spatial inequality and human experiences such as perceived safety or transit reliability.',
    [
      'Interviews provide rich context but cannot substitute for systematic population counts across an entire metropolitan area.',
      'Census tables supply numerical demographic attributes whereas interviews capture perceptions, not surveyed land acreage.',
      'Projection distortion arises from flattening a curved Earth and is unaffected by qualitative interview notes.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),

  // Topic 1.3 (3 items)
  item(
    1, '1.3', 'SK2',
    'A grocery chain evaluates five vacant suburban parcels by mapping drive-time polygons, competitor store locations, and median household spending within three miles. Which real-world use of geographic data is illustrated?',
    'Commercial site selection guided by spatial market analysis',
    [
      'Boundary demarcation between two sovereign coastal states',
      'Linguistic dialect mapping along historical trade rivers',
      'Calculating national crude death rates from hospital logs',
    ],
    'Businesses apply geospatial data—such as drive-time catchments, competitor spacing, and local spending power—to select profitable retail sites and optimize distribution.',
    [
      'Boundary demarcation places physical markers on international borders rather than evaluating suburban retail parcels.',
      'Dialect mapping tracks regional pronunciation and vocabulary shifts rather than supermarket revenue catchments.',
      'National mortality statistics do not resolve parcel-level drive-time competition among grocery stores.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'foundational' }
  ),
  item(
    1, '1.3', 'SK3',
    'A state emergency agency uses cell-phone mobility pings and flood-depth models to reroute evacuation buses before a levee breaches. What is a key ethical concern geographers raise about this data use?',
    'Individual location privacy risks when fine-grained movement data are aggregated',
    [
      'Satellite imagery cannot detect standing water during daytime hours',
      'Evacuation buses always travel slower when guided by digital road maps',
      'Geospatial layers automatically erase historical municipal property deeds',
    ],
    'High-resolution mobile tracking can save lives during disasters, yet it also raises serious privacy and surveillance concerns because movement trails can re-identify individuals.',
    [
      'Optical and radar remote sensing routinely detect floodwater extent during both day and cloudy conditions.',
      'Real-time traffic and flood routing generally shortens evacuation times rather than slowing vehicles.',
      'Digital emergency routing layers read parcel maps without altering or erasing official property records.',
    ],
    { cognitiveProcess: 'evaluate', difficulty: 'moderate' }
  ),
  item(
    1, '1.3', 'SK5',
    'After a decennial national census reveals rapid population growth in suburban southern counties and decline in rural northern counties, what political decision directly relies on those geographic data?',
    'Reallocating legislative representation and redrawing voting district boundaries',
    [
      'Redefining the latitude of the equator on international atlases',
      'Converting all rural townships into maritime exclusive economic zones',
      'Replacing local zoning ordinances with global trade tariffs',
    ],
    'Governments rely on spatial census counts to reapportion legislative seats, redraw electoral districts, and distribute public funding for schools, clinics, and roads.',
    [
      'The equator is a fixed physical reference circle unaffected by demographic shifts inside a country.',
      'Exclusive economic zones apply strictly to offshore ocean waters under international maritime law.',
      'Domestic census counts guide internal public allocation and representation rather than setting international tariffs.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'moderate' }
  ),

  // Topic 1.4 (3 items)
  item(
    1, '1.4', 'SK1',
    'A logistics report praises Rotterdam for its deep-water harbor channels and flat port land while also highlighting its Rhine River rail links to inland German factories. How do geographers classify these two sets of features?',
    'Harbor depth and flat land are site factors, while inland river-rail links are situation factors',
    [
      'Harbor depth and flat land are situation factors, while inland river-rail links are site factors',
      'Both sets of features represent absolute location defined solely by latitude coordinates',
      'Both sets of features represent perceptual region boundaries drawn by tourists',
    ],
    'Site refers to internal physical and built characteristics at a location, whereas situation refers to external connectivity and relative position to surrounding markets and routes.',
    [
      'Reversing site and situation swaps internal physical harbor traits with external transport connectivity to inland markets.',
      'Absolute location gives exact geographic coordinates rather than describing physical harbor depth or regional connectivity.',
      'Perceptual regions reflect shared mental identity rather than measurable port infrastructure and freight corridors.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),
  item(
    1, '1.4', 'SK2',
    'Subsea fiber-optic cables allow architectural engineers in Manila and Toronto to co-edit building blueprints simultaneously in real time. Which spatial concept best explains this change in interaction?',
    'Time-space compression reducing effective communication friction across distance',
    [
      'Environmental determinism forcing cities to share identical local climates',
      'Distance decay eliminating all collaboration beyond ten kilometers',
      'Toponymic shift renaming both cities after telecommunications companies',
    ],
    'Time-space compression describes how transport and telecommunications innovations drastically shorten the time needed to interact across vast absolute distances.',
    [
      'Environmental determinism claims climate dictates cultural outcomes and does not explain instantaneous digital collaboration.',
      'Distance decay predicts weaker interaction at greater distance, the opposite of rapid real-time global teamwork.',
      'Toponymic shift concerns changes in place names rather than telecommunications connectivity between firms.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'foundational' }
  ),
  item(
    1, '1.4', 'SK2',
    'Commuter surveys show that 65 percent of patrons at a neighborhood library live within two kilometers, 25 percent live two to five kilometers away, and only 10 percent live farther than five kilometers. Which spatial principle is demonstrated?',
    'Distance decay as interaction intensity declines with growing travel distance',
    [
      'Possibilism as residents construct an underground library in arid bedrock',
      'Sequent occupance as successive empires rebuild the same civic plaza',
      'Clustered density proving the city has zero suburban bus routes',
    ],
    'Distance decay observes that the frequency and strength of spatial interaction generally decrease as the physical distance and travel cost between origin and destination increase.',
    [
      'Possibilism examines how societies adapt to physical constraints rather than declining patronage across travel distance.',
      'Sequent occupance traces layered historical imprints on a landscape over time, not daily commuter distance falloff.',
      'Declining visitation with distance occurs even when transit exists because longer trips still consume time and effort.',
    ],
    { cognitiveProcess: 'interpret', difficulty: 'foundational' }
  ),

  // Topic 1.5 (3 items)
  item(
    1, '1.5', 'SK1',
    'Nineteenth-century writers once claimed that warm tropical climates inevitably prevented societies from building complex cities. Why do contemporary human geographers reject this argument?',
    'It reflects environmental determinism, ignoring human innovation, history, and possibilism',
    [
      'It reflects possibilism, which argues climate has zero influence on agriculture',
      'It ignores that all ancient cities arose exclusively inside polar tundra zones',
      'It relies too heavily on modern GIS overlays and satellite thermal sensors',
    ],
    'Contemporary geographers reject environmental determinism as simplistic and biased, favoring possibilism because technology, institutions, and culture shape how societies adapt to environments.',
    [
      'Possibilism recognizes environmental constraints while emphasizing human agency; it is the framework that replaced determinism.',
      'Ancient urban hearths arose in river valleys across Mesopotamia, Egypt, South Asia, and Mesoamerica, not polar tundra.',
      'Nineteenth-century environmental determinists worked long before satellite thermal sensors or digital GIS existed.',
    ],
    { cognitiveProcess: 'evaluate', difficulty: 'foundational' }
  ),
  item(
    1, '1.5', 'SK2',
    'Dutch engineers reclaimed fertile farmland below sea level using dikes, pumping windmills, and storm-surge barriers to create polders. Which geographic perspective best interprets this landscape?',
    'Possibilism showing technology actively modifying coastal physical constraints',
    [
      'Environmental determinism proving coastal lowlands cannot support farming',
      'Distance decay reducing trade between neighboring agricultural villages',
      'Cultural placelessness caused by uniform international fast-food chains',
    ],
    'Polder construction exemplifies possibilism because human engineering transformed shallow seabed into arable land while still requiring ongoing flood management.',
    [
      'Successful farming on reclaimed polders directly contradicts the deterministic claim that low-lying coasts forbid agriculture.',
      'Distance decay measures declining interaction over distance rather than physical modification of coastal wetlands.',
      'Dutch polders create a highly distinctive regional cultural landscape rather than uniform corporate placelessness.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'foundational' }
  ),
  item(
    1, '1.5', 'SK4',
    'A desert metropolis expands golf courses and lawn subdivisions by pumping a deep fossil aquifer three times faster than natural rainfall recharges it. How would a geographer evaluate this practice under sustainability principles?',
    'Unsustainable resource extraction that compromises water security for future residents',
    [
      'Fully sustainable possibilism because deep pumps eliminate ecological limits permanently',
      'Renewable closed-loop stewardship because irrigation water never evaporates in deserts',
      'An example of environmental determinism preventing any urban growth in dry basins',
    ],
    'Sustainability requires meeting current human needs without exhausting natural systems for future generations; mining non-renewable groundwater faster than recharge depletes the aquifer.',
    [
      'Possibilism acknowledges that technology expands options but does not erase finite ecological limits like aquifer depletion.',
      'Evaporation rates are especially high in arid climates, meaning surface lawn irrigation loses substantial water to the air.',
      'The city is actively growing despite aridity, which contradicts determinism while illustrating unsustainable water management.',
    ],
    { cognitiveProcess: 'evaluate', difficulty: 'moderate' }
  ),

  // Topic 1.6 (3 items)
  item(
    1, '1.6', 'SK5',
    'A published atlas shows the entire continent of Africa with each individual country shaded by its percentage of households using solar microgrids. What is the scale of analysis of this map?',
    'National scale, because data are aggregated and reported by individual country',
    [
      'Global scale, because solar panels are manufactured across multiple continents',
      'Regional scale, because the map extent frames the African continent as a whole',
      'Local scale, because microgrids serve individual rural villages on the ground',
    ],
    'Scale of analysis is defined by the geographic unit at which data are grouped and displayed—here each country—not by the broader continental framing of the map.',
    [
      'Global scale presents a single worldwide aggregate rather than distinguishing individual national values.',
      'Continental framing defines the map extent, whereas country-by-country shading establishes a national scale of analysis.',
      'Local scale would map individual villages, municipalities, or census tracts rather than national averages.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'moderate' }
  ),
  item(
    1, '1.6', 'SK5',
    'National statistics report that 94 percent of residents in Country L have high-speed internet, yet county-level maps reveal a rural mountain belt below 48 percent. What geographic lesson does this contrast illustrate?',
    'Coarser scales of analysis aggregate away localized disparities visible at finer scales',
    [
      'Local census counts are always less accurate than national averages',
      'Large-scale maps cover wider continents than small-scale maps do',
      'Changing scale of analysis alters the physical broadband cables installed in counties',
    ],
    'Aggregating data to the national scale smooths out regional highs and lows, so shifting to a subnational or local scale is essential to uncover spatial inequities.',
    [
      'County-level data capture real subnational disparities rather than indicating measurement error in local counts.',
      'Large-scale maps show smaller areas in sharper detail, the reverse of covering wider continents.',
      'Shifting analytical scale changes how geographers observe patterns without physically altering installed infrastructure.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),
  item(
    1, '1.6', 'SK3',
    'Which sequence orders scales of analysis accurately from coarsest aggregation to finest aggregation?',
    'Global -> World-regional -> National -> Subnational -> Local',
    [
      'Local -> National -> Subnational -> World-regional -> Global',
      'National -> Global -> Local -> Subnational -> World-regional',
      'World-regional -> Global -> Subnational -> Local -> National',
    ],
    'Moving from global totals down through world regions, sovereign countries, provinces/states, and local counties or neighborhoods progresses steadily from coarsest to finest aggregation.',
    [
      'Starting with local and ending with global reverses the requested order from finest to coarsest aggregation.',
      'Placing national above global and local above subnational scrambles the geographic nesting hierarchy.',
      'Placing world-regional before global and national after local breaks logical containment of spatial units.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),

  // Topic 1.7 (3 items)
  item(
    1, '1.7', 'SK1',
    'A regional commuter rail authority maps every suburb from which at least 15 percent of employed workers travel daily into downtown Chicago. Which type of region does this commuter shed define?',
    'A functional region organized around a central node by movement flows',
    [
      'A formal region defined by uniform bedrock geology across every county',
      'A perceptual region shaped solely by historic folk songs and stereotypes',
      'A climatic biome region defined by average July precipitation totals',
    ],
    'Functional (nodal) regions are defined by spatial interaction—such as commuting, delivery networks, or media signals—radiating around a focal center or node.',
    [
      'Formal regions rely on uniform internal characteristics rather than daily directional flows to a central downtown node.',
      'Perceptual regions rest on subjective cultural identity rather than measured 15-percent commuting thresholds.',
      'Climatic biome zones are physical formal regions determined by temperature and moisture, not commuter travel.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),
  item(
    1, '1.7', 'SK2',
    'When geography students in five U.S. states draw the boundaries of "the South" on blank outlines, their borders overlap heavily in Alabama and Georgia yet diverge sharply in Virginia, Texas, and Missouri. Why do those boundaries disagree?',
    'Perceptual regions rest on personal and cultural identity rather than fixed legal borders',
    [
      'The U.S. Census Bureau prohibits drawing lines across state boundaries',
      'Formal physical regions have no measurable geographic characteristics anywhere',
      'Functional commuter regions disappear outside major metropolitan airports',
    ],
    'Perceptual (vernacular) regions exist in collective cultural perceptions, so residents agree strongly on core areas while debating transitional border zones.',
    [
      'Census regions follow state lines for federal tabulation, but students were mapping informal vernacular identity.',
      'Formal physical regions do have measurable traits such as climate or elevation, unlike subjective vernacular zones.',
      'Airport commuter sheds are functional regions and do not explain cultural disagreements over vernacular labels.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),
  item(
    1, '1.7', 'SK5',
    'A province where 84 percent of residents speak French and follow a unified provincial civil law code is mapped by a cultural geographer. Which regional classification best applies?',
    'A formal region unified by measurable shared cultural and legal traits',
    [
      'A functional region defined strictly by one private grocery warehouse',
      'A perceptual region lacking any measurable linguistic or administrative data',
      'A global-scale trade corridor crossing three separate ocean basins',
    ],
    'Formal (uniform) regions share one or more measurable cultural, political, or physical attributes throughout the defined area, such as language majority and provincial jurisdiction.',
    [
      'A grocery warehouse catchment is a functional region defined by distribution flows rather than shared language and law.',
      'Linguistic census percentages and codified provincial law provide objective formal criteria rather than pure perception.',
      'A single province is a subnational formal region rather than an intercontinental maritime trade corridor.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),

  // ==================== UNIT 2: POPULATION AND MIGRATION (36 items) ====================
  // Topic 2.1 (3 items, ALL 3 verified math items!)
  item(
    2, '2.1', 'SK3',
    'Country Alpha has a total population of 1,200,000 residents living across a total land area of 4,000 square kilometers, of which 800 square kilometers are arable farmland. What is Country Alpha’s arithmetic density?',
    '300 people per square kilometer',
    [
      '150 people per square kilometer',
      '1,500 people per square kilometer',
      '3,000 people per square kilometer',
    ],
    'Arithmetic density divides total population by total land area: 1,200,000 residents divided by 4,000 square kilometers equals exactly 300 people per square kilometer.',
    [
      '150 people per square kilometer divides by 8,000 instead of the stated 4,000 square kilometers of total land.',
      '1,500 people per square kilometer is the physiological density using 800 arable square kilometers rather than total area.',
      '3,000 people per square kilometer introduces a tenfold place-value error when dividing 1,200,000 by 4,000.',
    ],
    { cognitiveProcess: 'calculate', difficulty: 'foundational', mathCheckId: 'math-u2-arith-density' }
  ),
  item(
    2, '2.1', 'SK3',
    'Country Alpha has 1,200,000 total residents, 4,000 square kilometers of total territory, and 800 square kilometers of arable farmland. What is Country Alpha’s physiological density?',
    '1,500 people per square kilometer of arable land',
    [
      '300 people per square kilometer of arable land',
      '500 people per square kilometer of arable land',
      '2,400 people per square kilometer of arable land',
    ],
    'Physiological density divides total population by arable land area: 1,200,000 residents divided by 800 square kilometers of arable land equals 1,500 people per arable square kilometer.',
    [
      '300 people per square kilometer uses total land area (arithmetic density) rather than arable farmland.',
      '500 people per square kilometer does not match 1,200,000 divided by 800 arable square kilometers.',
      '2,400 people per square kilometer would correspond to only 500 square kilometers of arable farmland.',
    ],
    { cognitiveProcess: 'calculate', difficulty: 'moderate', mathCheckId: 'math-u2-phys-density' }
  ),
  item(
    2, '2.1', 'SK3',
    'Within Country Alpha’s 800 square kilometers of arable farmland, exactly 40,000 people work directly as farmers. What is Country Alpha’s agricultural density?',
    '50 farmers per square kilometer of arable land',
    [
      '10 farmers per square kilometer of arable land',
      '200 farmers per square kilometer of arable land',
      '500 farmers per square kilometer of arable land',
    ],
    'Agricultural density divides the number of farmers by arable land area: 40,000 farmers divided by 800 square kilometers of arable land equals 50 farmers per arable square kilometer.',
    [
      '10 farmers per square kilometer erroneously divides 40,000 farmers by 4,000 total square kilometers instead of arable land.',
      '200 farmers per square kilometer overstates the ratio fourfold by dividing by 200 instead of 800.',
      '500 farmers per square kilometer introduces a tenfold decimal error when dividing 40,000 by 800.',
    ],
    { cognitiveProcess: 'calculate', difficulty: 'moderate', mathCheckId: 'math-u2-ag-density' }
  ),

  // Topic 2.2 (3 items)
  item(
    2, '2.2', 'SK2',
    'A country displays low arithmetic density across its vast desert interior but extremely high physiological density along one narrow irrigated river valley. What consequence is most likely?',
    'Intense pressure on arable soils, freshwater, and urban land along the river corridor',
    [
      'Evenly distributed schools, hospitals, and highways across the uninhabited desert',
      'Abundant surplus farmland making food imports unnecessary during droughts',
      'Zero risk of agricultural runoff or soil salinization in the river valley',
    ],
    'High physiological density concentrates population pressure onto limited productive farmland and water supplies, straining infrastructure and raising ecological vulnerability along the valley.',
    [
      'Public services cluster where residents live along the river rather than spreading evenly across empty desert.',
      'High physiological density indicates scarce arable land per person, often increasing reliance on food imports.',
      'Intensive farming and dense settlement along an arid river increase rather than eliminate salinization and runoff risks.',
    ],
    { cognitiveProcess: 'predict', difficulty: 'moderate' }
  ),
  item(
    2, '2.2', 'SK5',
    'How does rapid population concentration in coastal metropolitan areas affect political representation inside a federal democracy after a national census?',
    'Urban districts gain legislative seats and infrastructure influence while depopulating rural areas lose seats',
    [
      'Rural regions automatically receive extra seats to offset lower voter turnout',
      'Coastal cities lose voting rights until their arithmetic density falls below rural averages',
      'National parliaments freeze district boundaries permanently for a full century',
    ],
    'Population redistribution shifts political power during census reapportionment, transferring legislative seats and public investment toward faster-growing metropolitan corridors.',
    [
      'Population-based reapportionment allocates representation proportionally to residents rather than rewarding depopulation.',
      'High urban density expands rather than revokes metropolitan citizens’ representation in representative assemblies.',
      'Constitutional democracies periodically reapportion seats after censuses instead of freezing boundaries for a century.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'moderate' }
  ),
  item(
    2, '2.2', 'SK2',
    'Country B has a much lower agricultural density than Country A even though both countries harvest similar volumes of wheat per hectare. Which explanation best accounts for this difference?',
    'Country B relies heavily on mechanized equipment and capital-intensive commercial farming',
    [
      'Country B lacks enough arable soil to employ any commercial farm workers',
      'Country A exports all of its farm machinery to industrial neighbors',
      'Country B prohibits urban residents from purchasing domestically grown grain',
    ],
    'Low agricultural density paired with high yields signals advanced agricultural mechanization, where tractors, combines, and technology allow a small farm workforce to cultivate vast acreage.',
    [
      'Matching wheat output per hectare shows Country B has productive farmland rather than a shortage of arable soil.',
      'High agricultural density in Country A reflects labor-intensive farming rather than exporting tractors abroad.',
      'Domestic purchasing bans would not explain how fewer farmers achieve equal grain output per hectare.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),

  // Topic 2.3 (3 items, 2 verified math items)
  item(
    2, '2.3', 'SK3',
    'In Country M, 24 percent of residents are under age 15, 60 percent are aged 15 to 64, and 16 percent are aged 65 or older. What is Country M’s total dependency ratio?',
    '66.7 dependents per 100 working-age residents',
    [
      '40.0 dependents per 100 working-age residents',
      '26.7 dependents per 100 working-age residents',
      '150.0 dependents per 100 working-age residents',
    ],
    'Total dependency ratio sums youth and elderly shares (24 + 16 = 40), divides by the working-age share (60), and multiplies by 100: (40 / 60) * 100 = 66.7.',
    [
      '40.0 adds the youth and elderly percentages directly without dividing by the 60 percent working-age share.',
      '26.7 calculates only the elderly dependency ratio (16 / 60 * 100) and omits youth dependents.',
      '150.0 inverts the fraction by dividing working-age residents by dependents instead of dependents by working-age.',
    ],
    { cognitiveProcess: 'calculate', difficulty: 'moderate', mathCheckId: 'math-u2-dep-ratio' }
  ),
  item(
    2, '2.3', 'SK3',
    'A regional census counts 525,000 males and 500,000 females residing in an industrial boom province. What is the province’s sex ratio?',
    '105 males per 100 females',
    [
      '95 males per 100 females',
      '102 males per 100 females',
      '125 males per 100 females',
    ],
    'Sex ratio equals males divided by females multiplied by 100: (525,000 / 500,000) * 100 = 105 males per 100 females, common in male-skewed labor boom regions.',
    [
      '95 reverses the ratio by dividing females by males rather than males by females.',
      '102 miscalculates the surplus of 25,000 males over 500,000 females as two percent instead of five percent.',
      '125 confuses 25,000 extra males with an extra 25 males per 100 females.',
    ],
    { cognitiveProcess: 'calculate', difficulty: 'foundational', mathCheckId: 'math-u2-sex-ratio' }
  ),
  item(
    2, '2.3', 'SK4',
    'A small college town’s population pyramid displays an unusually wide bulge in both males and females aged 18 to 24, with much narrower bars for ages 0 to 14 and 30 to 44. What best explains this local pyramid?',
    'A large transient university student cohort concentrated in young adulthood',
    [
      'A sudden ten-year nationwide ban on marriage across the entire country',
      'Extreme infant mortality eliminating every child born during the last decade',
      'Rapid aging of a retired resort community attracting residents over age 70',
    ],
    'At the local scale of analysis, specialized institutions such as universities, military bases, or retirement communities produce sharp cohort bulges on age-sex pyramids.',
    [
      'A national marriage ban would appear across every city nationwide rather than isolating one college town’s 18-to-24 bulge.',
      'High infant mortality would not generate a massive influx of 18-to-24-year-olds relative to older adults.',
      'Retirement resorts produce wide top bars above age 65 rather than a narrow-based bulge centered on ages 18 to 24.',
    ],
    { cognitiveProcess: 'interpret', difficulty: 'foundational' }
  ),

  // Topic 2.4 (3 items, ALL 3 verified math items!)
  item(
    2, '2.4', 'SK3',
    'Country N reports a Crude Birth Rate (CBR) of 28 per 1,000 and a Crude Death Rate (CDR) of 8 per 1,000. Excluding migration, what is Country N’s Rate of Natural Increase (RNI)?',
    '2.0 percent annual natural increase',
    [
      '0.2 percent annual natural increase',
      '3.6 percent annual natural increase',
      '20.0 percent annual natural increase',
    ],
    'Rate of Natural Increase converts the per-1,000 difference into a percentage: (CBR - CDR) / 10 = (28 - 8) / 10 = 2.0 percent per year.',
    [
      '0.2 percent erroneously divides the difference by 100 instead of 10 when converting per 1,000 to percent.',
      '3.6 percent adds CBR and CDR together instead of subtracting deaths from births.',
      '20.0 percent fails to divide the per-1,000 difference of 20 by 10 to express it per 100.',
    ],
    { cognitiveProcess: 'calculate', difficulty: 'foundational', mathCheckId: 'math-u2-rni' }
  ),
  item(
    2, '2.4', 'SK3',
    'If Country N maintains its Rate of Natural Increase of 2.0 percent per year, approximately how many years will it take for its population to double according to the Rule of 70?',
    '35 years to double in population',
    [
      '14 years to double in population',
      '70 years to double in population',
      '140 years to double in population',
    ],
    'The Rule of 70 estimates doubling time by dividing 70 by the annual percentage growth rate: 70 / 2.0 = 35 years.',
    [
      '14 years would correspond to an extraordinarily high 5.0 percent annual growth rate.',
      '70 years applies when annual natural increase is 1.0 percent rather than 2.0 percent.',
      '140 years multiplies 70 by 2.0 instead of dividing 70 by the growth rate.',
    ],
    { cognitiveProcess: 'calculate', difficulty: 'foundational', mathCheckId: 'math-u2-doubling' }
  ),
  item(
    2, '2.4', 'SK3',
    'Over one calendar year, a province records 42,000 births, 24,000 deaths, 9,000 in-migrants, and 15,000 out-migrants. What is the province’s net total population change for that year?',
    'A net gain of 12,000 residents',
    [
      'A net gain of 18,000 residents',
      'A net gain of 24,000 residents',
      'A net loss of 6,000 residents',
    ],
    'Natural change equals 42,000 - 24,000 = +18,000, and net migration equals 9,000 - 15,000 = -6,000, combining to a total population change of +12,000 residents.',
    [
      'A net gain of 18,000 reflects only natural increase and omits the net out-migration of 6,000 residents.',
      'A net gain of 24,000 erroneously adds the 6,000 migration gap instead of subtracting net out-migration.',
      'A net loss of 6,000 reports only net migration while ignoring the positive natural increase of 18,000.',
    ],
    { cognitiveProcess: 'calculate', difficulty: 'moderate', mathCheckId: 'math-u2-pop-change' }
  ),

  // Topic 2.5 (3 items)
  item(
    2, '2.5', 'SK1',
    'A country experiences rapidly declining birth rates as rural families move to cities, secondary school completion for girls climbs past 75 percent, and death rates remain low near 7 per 1,000. Which DTM stage best fits this country?',
    'Stage 3, marked by moderating growth as birth rates fall',
    [
      'Stage 1, marked by high fluctuating birth and death rates',
      'Stage 2, marked by high birth rates and plunging death rates',
      'Stage 5, marked by natural decrease with deaths exceeding births',
    ],
    'Stage 3 of the Demographic Transition Model is defined by declining birth rates driven by urbanization, education, and lower infant mortality while death rates stay low.',
    [
      'Stage 1 features pre-industrial high mortality and high fertility with minimal sustained natural increase.',
      'Stage 2 maintains high birth rates near Stage 1 levels while only mortality falls sharply.',
      'Stage 5 occurs later when birth rates drop below death rates and natural increase turns negative.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),
  item(
    2, '2.5', 'SK2',
    'In the Epidemiologic Transition Model, how do the leading causes of mortality shift as a country advances from Stage 2 to Stage 4?',
    'Infectious diseases decline while chronic degenerative conditions predominate',
    [
      'Famine and epidemic cholera replace cancer and stroke as leading causes of death',
      'Childhood infectious mortality doubles because urban density stops all vaccination',
      'Accidental deaths disappear completely once life expectancy surpasses 75 years',
    ],
    'Vaccines, clean water, and antibiotics curb infectious pandemics in early stages, leaving longer-lived Stage 4 populations primarily affected by chronic degenerative diseases.',
    [
      'Famine and cholera characterize Stage 1-2 mortality profiles rather than Stage 4 developed societies.',
      'Urban public-health campaigns typically expand vaccination coverage and reduce childhood infectious deaths.',
      'Higher life expectancy shifts disease burdens toward chronic conditions without eliminating injuries or accidents.',
    ],
    { cognitiveProcess: 'compare', difficulty: 'moderate' }
  ),
  item(
    2, '2.5', 'SK3',
    'Germany (Stage 4/5) reports a Crude Death Rate of 12 per 1,000 while Kenya (Stage 2/3) reports a Crude Death Rate of 5 per 1,000. Which demographic factor explains this apparent paradox?',
    'Germany has a much larger proportion of elderly residents than youthful Kenya',
    [
      'Kenya has far more cardiologists and intensive-care beds per capita than Germany',
      'Germany’s crude death rate includes emigrants who moved to other European states',
      'Crude death rates exclude infant deaths in countries with high fertility rates',
    ],
    'Crude death rates are unadjusted for age structure, so an aging Stage 4-5 society with many citizens over 70 naturally records more annual deaths per 1,000 than a young Stage 2-3 society.',
    [
      'Germany has high healthcare spending and longer life expectancy; its higher CDR reflects age composition, not medical failure.',
      'Crude death rates count only deaths within the resident population and never include emigrants.',
      'Crude death rates include deaths across every age group, including infants, in all countries.',
    ],
    { cognitiveProcess: 'interpret', difficulty: 'moderate' }
  ),

  // Topic 2.6 (3 items)
  item(
    2, '2.6', 'SK1',
    'What central relationship did Thomas Malthus argue in 1798 would eventually check human population growth?',
    'Exponential population growth would outpace arithmetic increases in food production',
    [
      'Arithmetic population growth would fall behind exponential expansion of urban housing',
      'Global fertility would automatically drop to zero before farmland became scarce',
      'Industrial trade agreements would eliminate all regional food shortages permanently',
    ],
    'Malthus contended that human populations grow geometrically while agricultural output rises only arithmetically, creating recurring subsistence crises unless checked.',
    [
      'Malthus argued population grows geometrically (exponentially) and food arithmetically, not the reverse.',
      'Malthus did not anticipate widespread voluntary fertility decline via modern contraception and women’s education.',
      'Malthus viewed food supply limits as binding rather than arguing trade would abolish scarcity permanently.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    2, '2.6', 'SK2',
    'Why do critics such as Ester Boserup argue that Malthus’s strict food-ceiling prediction has not materialized globally over the past two centuries?',
    'Farm innovation and higher yields outpaced Malthus’s linear food limit',
    [
      'Global human population stopped growing completely after 1850',
      'Arable land doubled in physical area on every continent every decade',
      'Human societies abandoned grain farming entirely in favor of hunting',
    ],
    'Boserup argued that population pressure stimulates agricultural intensification and technological innovation—such as fertilizers, irrigation, and high-yield crops—outpacing Malthus’s linear assumption.',
    [
      'World population grew from roughly 1 billion in 1800 to over 8 billion today rather than halting in 1850.',
      'Productivity gains came primarily from higher yields per hectare rather than doubling continental land area every decade.',
      'Modern food supply relies more heavily on intensive commercial grain farming, not a return to hunting.',
    ],
    { cognitiveProcess: 'evaluate', difficulty: 'moderate' }
  ),
  item(
    2, '2.6', 'SK4',
    'How do contemporary neo-Malthusians broaden Thomas Malthus’s original eighteenth-century argument?',
    'They warn that rapid growth stresses freshwater, energy, biodiversity, and climate systems',
    [
      'They claim food supply is now unlimited because oceans provide infinite drinking water',
      'They argue only countries in Stage 5 face any environmental resource constraints',
      'They reject every form of demographic data in favor of political borders',
    ],
    'Neo-Malthusians extend Malthus’s carrying-capacity warning beyond grain harvests to encompass finite freshwater, arable topsoil, fossil energy, ecosystems, and climate stability.',
    [
      'Neo-Malthusians emphasize ecological limits rather than claiming freshwater and food supplies are unlimited.',
      'Neo-Malthusians examine resource pressure across both rapidly growing developing regions and high-consuming developed states.',
      'Neo-Malthusians actively integrate demographic projections alongside ecological footprint metrics to evaluate resource pressure.',
    ],
    { cognitiveProcess: 'compare', difficulty: 'moderate' }
  ),

  // Topic 2.7 (3 items)
  item(
    2, '2.7', 'SK1',
    'A European government offers 18 months of paid parental leave, free public daycare, and progressive child tax credits to families having a second or third child. Which population policy is this?',
    'A pronatalist policy designed to encourage higher fertility rates',
    [
      'An antinatalist policy designed to curb rapid Stage 2 population growth',
      'An immigration quota policy aimed at closing national borders to students',
      'A forced resettlement policy relocating urban households to farms',
    ],
    'Pronatalist policies lower the financial and career costs of raising children to encourage births in low-fertility, aging societies.',
    [
      'Antinatalist policies discourage large families to slow high population growth, the opposite of child subsidies.',
      'Parental leave and daycare target domestic family formation rather than restricting student visas.',
      'These voluntary family benefits incentivize childbearing without forcibly moving households to rural areas.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),
  item(
    2, '2.7', 'SK2',
    'China’s decades-long One-Child Policy slowed overall population growth rapidly, yet it also generated which long-term demographic consequence?',
    'A skewed sex ratio at birth and a rapidly rising old-age dependency ratio',
    [
      'An immediate return to Stage 1 high birth rates and wide pyramid bases',
      'A surplus of young entry-level workers outnumbering retired seniors ten to one',
      'Zero rural-to-urban migration into coastal manufacturing cities',
    ],
    'Strict birth limits interacted with son preference to skew sex ratios while sharply shrinking younger cohorts relative to retiring generations (the 4-2-1 family structure).',
    [
      'The policy drove fertility well below replacement rather than pushing the country back to Stage 1.',
      'Smaller youth cohorts shrink rather than expand the ratio of young workers supporting each retiree.',
      'Massive rural-to-urban labor migration occurred concurrently during China’s coastal industrialization.',
    ],
    { cognitiveProcess: 'evaluate', difficulty: 'moderate' }
  ),
  item(
    2, '2.7', 'SK5',
    'Why do several low-fertility countries with generous pronatalist cash bonuses still struggle to raise Total Fertility Rate back to the 2.1 replacement level?',
    'One-time cash payouts rarely offset high urban housing, childcare, and career costs',
    [
      'Cash bonuses automatically raise crude death rates above crude birth rates',
      'Replacement-level fertility requires every woman to have at least six children',
      'Pronatalist policies are legally prohibited from funding public preschools',
    ],
    'Sustained fertility recovery depends on affordable housing, reliable childcare, and gender-equitable workplaces rather than modest one-time financial payouts alone.',
    [
      'Family bonuses do not cause higher mortality rates among existing residents.',
      'Replacement-level fertility in low-mortality societies is approximately 2.1 children per woman, not six.',
      'Many pronatalist governments specifically invest in subsidized preschools and childcare networks.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),

  // Topic 2.8 (3 items)
  item(
    2, '2.8', 'SK2',
    'Across developing regions, expanding girls’ completion of secondary school correlates strongly with declining Total Fertility Rates. Which mechanism best explains this demographic link?',
    'Educated women delay marriage, enter formal employment, and exercise greater reproductive choice',
    [
      'Secondary schooling legally forbids graduates from living in rural agricultural villages',
      'Educated women experience higher infant mortality that lowers surviving family size',
      'School attendance replaces all maternal healthcare clinics in rural districts',
    ],
    'Secondary education widens economic opportunities, raises age at first marriage and childbirth, and strengthens women’s knowledge and autonomy regarding family planning.',
    [
      'Education expands life choices rather than legally barring women from rural residence.',
      'Maternal education consistently reduces infant mortality rather than increasing child death rates.',
      'Expanded secondary schooling complements maternal healthcare clinics rather than replacing clinical services.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    2, '2.8', 'SK3',
    'Data from Region S show that over 20 years, female labor-force participation rose from 28 percent to 64 percent while TFR fell from 4.6 to 2.2 and IMR dropped by half. What combined demographic impact follows?',
    'Slower population growth paired with greater investment per child’s health and schooling',
    [
      'An immediate shift back to Stage 1 demographic stagnation and famine',
      'Elimination of all urban housing demand across the region within five years',
      'A sharp rise in the youth dependency ratio relative to working-age adults',
    ],
    'As women’s economic roles expand and child survival improves, families choose fewer children, lowering youth dependency and raising per-child health and educational investment.',
    [
      'Falling IMR and TFR indicate progression through Stage 3 toward Stage 4, not a reversal to Stage 1.',
      'Growing young-adult cohorts entering cities still sustain urban housing demand through demographic momentum.',
      'Declining TFR shrinks the youth share, lowering rather than raising the youth dependency ratio.',
    ],
    { cognitiveProcess: 'interpret', difficulty: 'moderate' }
  ),
  item(
    2, '2.8', 'SK2',
    'How does improved maternal healthcare and access to voluntary contraception influence both women’s status and demographic transition?',
    'It lowers maternal and infant mortality while letting couples space births intentionally',
    [
      'It forces countries to adopt coercive population quotas in Stage 4',
      'It lowers female life expectancy by increasing teenage childbirth rates',
      'It prevents women from participating in tertiary or quaternary urban jobs',
    ],
    'Accessible reproductive healthcare saves mothers’ and infants’ lives and lets families plan birth timing, accelerating the shift from high-fertility to low-fertility stability.',
    [
      'Voluntary family planning achieves fertility declines without coercive state quotas.',
      'Maternal care and contraception raise female life expectancy and reduce high-risk adolescent pregnancies.',
      'Controlling birth spacing enables greater, not lower, participation in formal employment.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),

  // Topic 2.9 (3 items, 1 verified math item)
  item(
    2, '2.9', 'SK3',
    'In an aging Stage 5 country, 24 percent of the population is aged 65 or older and 60 percent is of working age (15 to 64). What is the country’s old-age dependency ratio?',
    '40.0 older dependents per 100 working-age residents',
    [
      '14.4 older dependents per 100 working-age residents',
      '24.0 older dependents per 100 working-age residents',
      '60.0 older dependents per 100 working-age residents',
    ],
    'Old-age dependency ratio divides the 65-and-older share by the working-age share and multiplies by 100: (24 / 60) * 100 = 40.0 older dependents per 100 working-age people.',
    [
      '14.4 multiplies 24 percent by 60 percent instead of dividing elderly share by working-age share.',
      '24.0 simply repeats the elderly percentage of total population rather than relating it to working-age adults.',
      '60.0 reports the working-age population share itself instead of the ratio of elderly to workers.',
    ],
    { cognitiveProcess: 'calculate', difficulty: 'moderate', mathCheckId: 'math-u2-old-age-dep' }
  ),
  item(
    2, '2.9', 'SK2',
    'Which fiscal and labor-market pressure most directly confronts governments in rapidly aging countries such as Japan and Italy?',
    'A shrinking taxpaying workforce supporting rising public pension and elder-care costs',
    [
      'Severe overcrowding of elementary schools across rural farming villages',
      'Rapid doubling of the total population every thirty years via natural increase',
      'Excess entry-level construction workers unable to find urban jobs',
    ],
    'As longevity rises and fertility stays low, fewer working-age taxpayers must finance expanding retirement pensions and chronic healthcare systems.',
    [
      'Aging low-fertility societies face declining school enrollments and rural school closures, not elementary overcrowding.',
      'Stage 5 countries experience slow or negative natural change rather than rapid thirty-year population doubling.',
      'Aging economies commonly confront shortages of entry-level and caregiving workers rather than a youth labor glut.',
    ],
    { cognitiveProcess: 'predict', difficulty: 'foundational' }
  ),
  item(
    2, '2.9', 'SK5',
    'How do rural towns inside an aging country often experience population aging differently from major global cities in the same country?',
    'Youth out-migration leaves rural towns aging even faster than cities that attract young workers',
    [
      'Rural towns grow younger because seniors migrate exclusively to inner-city universities',
      'National median age guarantees identical age pyramids in every municipality',
      'Major cities lose all residents aged 20 to 39 whenever national TFR drops below 2.1',
    ],
    'Subnational scale reveals sharper rural aging because young adults migrate to cities for university and jobs, leaving rural towns with higher elderly shares and shrinking tax bases.',
    [
      'Young adults, not retirees, predominantly migrate into university and job-rich metropolitan centers.',
      'National averages mask substantial local variation between youthful urban districts and aging rural villages.',
      'Cities continue drawing domestic and international young-adult migrants even when national fertility is low.',
    ],
    { cognitiveProcess: 'compare', difficulty: 'moderate' }
  ),

  // Topic 2.10 (3 items)
  item(
    2, '2.10', 'SK1',
    'A software technician leaves a town with 19 percent unemployment and frequent electrical blackouts to accept a salaried position in a booming regional tech hub. How do geographers classify the unemployment and the salaried job?',
    'Unemployment and blackouts are push factors, while the salaried tech job is an economic pull factor',
    [
      'Unemployment is an intervening opportunity, while the tech job is a forced push factor',
      'Both unemployment and the tech job represent environmental pull factors',
      'Blackouts represent chain migration, while the tech job represents distance decay',
    ],
    'Push factors motivate migrants to leave an origin place (joblessness, unreliable infrastructure), whereas pull factors attract them toward a specific destination (higher wages, employment).',
    [
      'Unemployment pushes people out of an origin rather than serving as a midway opportunity, and voluntary salary offers are pull factors.',
      'Job scarcity and urban salaried employment are economic rather than environmental drivers.',
      'Power failures do not describe kinship-based chain migration, nor does a job offer represent distance decay.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),
  item(
    2, '2.10', 'SK2',
    'A migrant family departs a drought-stricken village intending to reach a coastal metropolis 800 kilometers away, but settles permanently in a mid-sized factory city 300 kilometers along the highway after finding steady jobs there. What concept explains this stop?',
    'An intervening opportunity that fulfills the migrants’ goals closer to home',
    [
      'An intervening obstacle such as an impassable mountain border wall',
      'Forced displacement ordered by a supranational military tribunal',
      'Counter-urbanization from a megacity back into a remote pastoral village',
    ],
    'An intervening opportunity is an attractive economic or social prospect encountered en route that persuades migrants to settle before reaching their originally intended destination.',
    [
      'An intervening obstacle blocks or slows migration through hardship or legal barriers rather than offering steady jobs.',
      'Settling voluntarily for factory wages is an economic choice rather than tribunal-ordered displacement.',
      'Moving from a drought-hit village to a mid-sized industrial city is rural-to-urban movement, not counter-urbanization.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'foundational' }
  ),
  item(
    2, '2.10', 'SK1',
    'Which generalization from Ravenstein’s laws of migration best matches modern rural-to-urban movement in newly industrializing countries?',
    'Most migrants travel relatively short distances, and long-distance migrants typically head toward major economic hubs',
    [
      'Retired elderly households make up the vast majority of long-distance international labor migrants',
      'Migration flows operate strictly in one direction with zero return or counterstream movement',
      'Small farming villages attract far more long-distance migrants than growing industrial cities',
    ],
    'Ravenstein observed that distance decay favors short-distance moves, long-distance migrants target major urban centers, young adults dominate economic streams, and flows generate counterstreams.',
    [
      'Young working-age adults, rather than elderly retirees, predominate in long-distance economic migration flows.',
      'Ravenstein explicitly noted that every major migration stream generates a smaller counterstream in the opposite direction.',
      'Major commercial and industrial cities act as primary magnets for long-distance migrants.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),

  // Topic 2.11 (3 items)
  item(
    2, '2.11', 'SK1',
    'Following ethnic persecution, 40,000 civilians cross an international border into a neighboring country and apply for legal protection under international law. How are they classified before their legal status is formally adjudicated?',
    'Asylum seekers fleeing persecution across an international border',
    [
      'Internally displaced persons residing inside their home provinces',
      'Voluntary guest workers recruited by seasonal agricultural firms',
      'Transnational suburban commuters crossing a metropolitan county line',
    ],
    'Asylum seekers are forced migrants who have entered another country seeking protection as refugees and are awaiting formal legal determination of their claim.',
    [
      'Internally displaced persons remain within their country of citizenship rather than crossing an international border.',
      'Guest workers migrate voluntarily under temporary labor contracts rather than fleeing ethnic persecution.',
      'Daily suburban commuters undertake cyclic local travel rather than international forced migration.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'moderate' }
  ),
  item(
    2, '2.11', 'SK2',
    'Over three decades, residents from a single valley in Mexico settle in the same Chicago neighborhood after early pioneers share housing leads and job referrals with relatives back home. Which voluntary migration pattern is illustrated?',
    'Chain migration sustained by kinship and hometown social networks',
    [
      'Forced trafficking organized by colonial plantation owners',
      'Seasonal transhumance herding sheep between alpine pastures',
      'Step migration stopping permanently inside a rural desert oasis',
    ],
    'Chain migration occurs when immigrants follow established family and community ties to specific destination neighborhoods, lowering settlement risk and forming ethnic enclaves.',
    [
      'Voluntary kinship-guided job referrals differ fundamentally from coerced human trafficking.',
      'Transhumance is cyclic seasonal livestock herding rather than permanent international urban settlement.',
      'The scenario highlights direct hometown-to-neighborhood social networks rather than stopping midway in a rural oasis.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'foundational' }
  ),
  item(
    2, '2.11', 'SK1',
    'How does seasonal pastoral transhumance differ from permanent rural-to-urban migration?',
    'Transhumance is seasonal livestock herding, whereas rural-to-urban migration permanently relocates residence',
    [
      'Transhumance always crosses international oceans, whereas rural-to-urban migration stays on one farm',
      'Transhumance involves forced exile by courts, whereas urban migration is prohibited by law',
      'Transhumance eliminates livestock herding while urban migration increases pastoral nomadism',
    ],
    'Transhumance is periodic seasonal mobility (typically moving herds between highland summer and lowland winter pastures), whereas migration entails a permanent or long-term change of home.',
    [
      'Transhumance generally occurs regionally between seasonal elevations rather than across international oceans.',
      'Pastoral transhumance is a traditional ecological livelihood strategy rather than court-ordered forced exile.',
      'Transhumance depends on active livestock herding rather than eliminating pastoral livelihoods.',
    ],
    { cognitiveProcess: 'compare', difficulty: 'foundational' }
  ),

  // Topic 2.12 (3 items, 1 verified math item)
  item(
    2, '2.12', 'SK3',
    'Country P has a total population of 3,000,000. In one year it receives 45,000 immigrants and records 15,000 emigrants. What is Country P’s net migration rate per 1,000 residents?',
    'Net inflow of +10.0 migrants per 1,000 residents',
    [
      'Net outflow of -10.0 migrants per 1,000 residents',
      'Net inflow of +20.0 migrants per 1,000 residents',
      'Net inflow of +15.0 migrants per 1,000 residents',
    ],
    'Net migration equals 45,000 - 15,000 = +30,000; dividing by 3,000,000 residents and multiplying by 1,000 yields exactly +10.0 per 1,000 residents.',
    [
      '-10.0 reverses the sign by subtracting immigrants from emigrants even though inflows exceeded outflows.',
      '+20.0 adds immigrants and emigrants together (60,000) instead of computing the net difference.',
      '+15.0 divides gross immigration (45,000) by population without subtracting the 15,000 emigrants.',
    ],
    { cognitiveProcess: 'calculate', difficulty: 'moderate', mathCheckId: 'math-u2-net-mig-rate' }
  ),
  item(
    2, '2.12', 'SK2',
    'When thousands of physicians and engineers trained at public universities in a low-income country emigrate permanently to higher-wage hospitals and tech firms abroad, what dual effect occurs?',
    'The origin suffers brain drain in critical services while remittances may rise for origin households',
    [
      'The origin doubles its local hospital staffing while the destination loses skilled engineers',
      'Both origin and destination countries immediately lose all international telecommunications',
      'Remittances vanish completely whenever skilled professionals earn higher salaries abroad',
    ],
    'Skilled emigration causes brain drain that can strain domestic healthcare and engineering capacity in origin states, even while migrants often remit income back to families.',
    [
      'Emigration reduces domestic physician supply in the origin while expanding skilled staffing in the destination.',
      'Diaspora links typically expand rather than sever international communications and financial ties.',
      'Higher overseas earnings frequently increase rather than eliminate remittances sent back to origin households.',
    ],
    { cognitiveProcess: 'evaluate', difficulty: 'moderate' }
  ),
  item(
    2, '2.12', 'SK4',
    'How can large-scale working-age immigration affect a Stage 4 or Stage 5 destination country’s demographic profile?',
    'It adds working-age taxpayers, slows labor-force shrinkage, and temporarily moderates old-age dependency',
    [
      'It immediately pushes the destination country back into Stage 1 high infant mortality',
      'It eliminates all demand for urban transit, housing, and multilingual schools',
      'It guarantees that every immigrant returns to their origin within six months',
    ],
    'Because economic migrants are disproportionately young working-age adults, immigration replenishes labor supply and tax contributions in aging Stage 4-5 economies.',
    [
      'Immigration does not reverse modern sanitation or healthcare systems to Stage 1 mortality levels.',
      'Growing metropolitan populations typically increase rather than eliminate demand for housing and public services.',
      'Permanent and long-term immigration settles many families indefinitely rather than guaranteeing six-month return.',
    ],
    { cognitiveProcess: 'predict', difficulty: 'moderate' }
  ),

  // ==================== UNIT 3: CULTURAL PATTERNS AND PROCESSES (30 items) ====================
  // Topic 3.1 (4 items)
  item(
    3, '3.1', 'SK1',
    'A field geographer documents woven cedar baskets, timber longhouses, and oral inheritance laws among a coastal indigenous society. How are these cultural elements categorized?',
    'Baskets and longhouses are material culture, whereas oral inheritance laws are nonmaterial culture',
    [
      'Baskets and longhouses are nonmaterial culture, whereas oral inheritance laws are material culture',
      'All three elements represent placelessness imposed by global shipping corporations',
      'All three elements represent environmental determinism dictated solely by ocean tides',
    ],
    'Material culture consists of tangible physical artifacts like architecture and tools, whereas nonmaterial culture encompasses intangible beliefs, norms, languages, and legal traditions.',
    [
      'Reversing material and nonmaterial mislabels physical architecture as intangible and oral legal rules as physical objects.',
      'Indigenous architectural and legal traditions express deep local identity rather than standardized global placelessness.',
      'Cultural laws and craftsmanship reflect creative social choices rather than automatic determination by tides.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),
  item(
    3, '3.1', 'SK4',
    'During fieldwork, a researcher evaluates communal land-sharing customs in an Andean village by examining how they manage high-altitude frost risk rather than comparing them unfavorably to U.S. suburban deeds. Which approach is the researcher practicing?',
    'Cultural relativism interpreting practices within their own cultural and ecological context',
    [
      'Ethnocentrism ranking outside traditions as inferior to one’s home norms',
      'Cultural assimilation forcing villagers to abandon communal pasture rights',
      'Cartographic generalization removing small villages from regional atlases',
    ],
    'Cultural relativism analyzes a group’s customs on their own functional and historical terms rather than judging them against the observer’s own cultural expectations.',
    [
      'Ethnocentrism judges other cultures by one’s own standard, the exact bias this researcher deliberately avoids.',
      'Observational fieldwork seeks understanding rather than coercing villagers to give up heritage institutions.',
      'Cartographic generalization simplifies map geometry and is unrelated to ethical field interpretation.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'foundational' }
  ),
  item(
    3, '3.1', 'SK2',
    'How does traditional local (folk) culture typically differ from globalized popular culture in its spatial distribution?',
    'Local folk culture clusters tightly in homogeneous communities, whereas popular culture spreads widely across diverse urban markets',
    [
      'Local folk culture diffuses instantaneously worldwide via streaming platforms while popular culture stays isolated',
      'Popular culture varies dramatically from one small rural valley to the next with zero corporate standardization',
      'Local folk culture depends exclusively on multinational franchises and uniform suburban strip malls',
    ],
    'Folk traditions are rooted in specific local environments and slow interpersonal transmission, while popular culture spreads rapidly across heterogeneous urban populations through media and commerce.',
    [
      'Rapid global streaming transmission characterizes popular culture rather than localized traditional folk practices.',
      'High valley-to-valley variation without corporate standardization describes folk culture, not mass popular culture.',
      'Multinational franchises and uniform malls are hallmarks of globalized popular culture.',
    ],
    { cognitiveProcess: 'compare', difficulty: 'foundational' }
  ),
  item(
    3, '3.1', 'SK4',
    'A travel blogger dismisses a host country’s traditional floor-seating dining etiquette as "primitive" because it differs from table-and-chair dining at home. Which concept does this reaction illustrate?',
    'Ethnocentrism judging another society’s norms through one’s own cultural lens',
    [
      'Cultural relativism respecting diverse domestic spatial arrangements',
      'Syncretism merging two dining traditions into a hybrid restaurant style',
      'Multiculturalism celebrating multiple heritage customs inside one city',
    ],
    'Ethnocentrism evaluates unfamiliar customs as inferior by treating one’s own culture as the default benchmark of superiority.',
    [
      'Cultural relativism seeks contextual understanding instead of labeling unfamiliar etiquette as primitive.',
      'Syncretism blends elements from multiple traditions rather than rejecting another group’s customs.',
      'Multiculturalism values coexistence of distinct traditions rather than disparaging differences.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),

  // Topic 3.2 (4 items)
  item(
    3, '3.2', 'SK4',
    'In central Mexico City, archaeologists excavated the Aztec Templo Mayor steps immediately beside a Spanish colonial cathedral and modern subway kiosks. Which cultural-landscape concept best explains this scene?',
    'Sequent occupance showing cumulative imprints of successive societies on one site',
    [
      'Placelessness proving colonial and indigenous cultures left identical buildings',
      'Environmental determinism forcing all eras to build subterranean rail stations',
      'Contagious diffusion erasing every pre-colonial stone foundation',
    ],
    'Sequent occupance captures how consecutive cultures inhabit, modify, and layer architecture atop earlier settlements, creating a readable historical landscape.',
    [
      'Distinct Aztec, Spanish colonial, and modern layers create a deeply specific sense of place rather than placelessness.',
      'Subway kiosks and temples represent historical cultural choices across eras, not environmental determinism.',
      'The excavated Aztec steps directly show that pre-colonial foundations remained preserved beneath later layers.',
    ],
    { cognitiveProcess: 'interpret', difficulty: 'foundational' }
  ),
  item(
    3, '3.2', 'SK4',
    'Which visible feature of a city’s cultural landscape most directly reflects religious beliefs shaping spatial land use?',
    'Cemetery layouts, pilgrimage shrines, and temples oriented toward sacred directions',
    [
      'Standardized asphalt highway lane widths set by national traffic engineers',
      'Subsurface granite bedrock formations predating human settlement',
      'Atmospheric barometric pressure readings plotted on daily weather charts',
    ],
    'Sacred architecture, burial grounds, shrines, and symbolic orientation visibly encode religious values and cosmology onto the human-built landscape.',
    [
      'Standardized highway lane widths reflect civil-engineering safety standards rather than religious cosmology.',
      'Pre-human bedrock geology is part of the physical environment rather than a religious imprint.',
      'Barometric pressure charts depict meteorological systems rather than built cultural landscapes.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'foundational' }
  ),
  item(
    3, '3.2', 'SK2',
    'Across four continents, international airport terminals display nearly identical glass concourses, duty-free luxury boutiques, and global coffee chains. Which cultural-landscape concept do geographers apply to these interchangeable spaces?',
    'Placelessness produced by standardized global commercial design',
    [
      'Vernacular folk architecture tailored to local timber and stone',
      'Centripetal ethnonationalism rooted in indigenous sacred groves',
      'Agricultural long-lot geometry following historic riverbanks',
    ],
    'Placelessness occurs when uniform corporate architecture and globalized consumer spaces erode local distinctiveness so distant sites look interchangeable.',
    [
      'Vernacular folk architecture draws on local materials and climate to create unmistakable regional character.',
      'Sacred groves and local nationalism foster deep place attachment rather than standardized commercial concourses.',
      'Long-lot surveys organize rural agricultural parcels rather than international airport retail interiors.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),
  item(
    3, '3.2', 'SK4',
    'How can gender norms become visible inside the cultural landscape of a neighborhood or city?',
    'Through gendered public plazas, childcare access, lighting, and storefront signs',
    [
      'Through uniform gravitational pull measured across coastal harbors',
      'Through identical latitude lines crossing rural and urban blocks',
      'Through deep tectonic faults beneath metropolitan subway tunnels',
    ],
    'Cultural norms surrounding gender influence how public plazas, transit safety, commercial venues, religious spaces, and workplaces are built and accessed by women and men.',
    [
      'Gravitational force is a uniform physical property unaffected by human gender roles.',
      'Latitude lines are mathematical reference coordinates rather than cultural landscape features.',
      'Tectonic faults are geologic structures rather than human-designed social spaces.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),

  // Topic 3.3 (4 items)
  item(
    3, '3.3', 'SK2',
    'Immigrant families from southern China and Vietnam establish herbal pharmacies, bilingual banks, and community halls clustered across twelve contiguous blocks of a North American city. What spatial cultural pattern have they created?',
    'An ethnic enclave reinforcing community support and distinctive sense of place',
    [
      'A uniform national border separating two sovereign republics',
      'A rural agricultural hearth domesticating wild cereal grains',
      'An uninhabited greenbelt restricting all commercial storefronts',
    ],
    'Ethnic enclaves concentrate cultural institutions, businesses, and housing in identifiable urban districts, providing social support networks and visible cultural identity.',
    [
      'Urban enclaves sit inside a single municipality rather than forming sovereign international borders.',
      'Urban commercial blocks are residential and retail districts, not ancient crop domestication hearths.',
      'Greenbelts preserve open parkland around cities rather than housing bustling bilingual commercial streets.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),
  item(
    3, '3.3', 'SK5',
    'Why do place names such as "Saint-Laurent," "Baton Rouge," and "Des Moines" appear prominently along the Mississippi and St. Lawrence watersheds?',
    'Historical French exploration, fur trade, and colonial settlement left lasting toponyms',
    [
      'Modern French airlines renamed every U.S. river city in the 1990s',
      'Physical river meanders automatically generate French spelling conventions',
      'Contemporary residents in all three areas speak French as their sole language',
    ],
    'Toponyms preserve historical geography on the map, documenting past waves of exploration, colonization, and indigenous or immigrant settlement long after demographic shifts.',
    [
      'These French river toponyms date back to seventeenth- and eighteenth-century colonial settlements, not 1990s airlines.',
      'Place names are human linguistic choices rather than automatic products of physical river shapes.',
      'Toponyms often endure for centuries even where current majority languages have shifted.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    3, '3.3', 'SK2',
    'In a multiethnic republic, a widely celebrated national sports team and an inclusive civic holiday bring diverse neighborhoods together, whereas state bans on minority-language schools spark regional protests. How do geographers label these opposing forces?',
    'The shared holiday acts as a centripetal force, while the school ban acts as a centrifugal force',
    [
      'The shared holiday acts as a centrifugal force, while the school ban acts as a centripetal force',
      'Both the holiday and the school ban function as environmental push factors',
      'Both events illustrate stimulus diffusion altering local culinary recipes',
    ],
    'Centripetal forces unify diverse cultural groups around shared civic bonds, whereas centrifugal forces deepen cultural alienation and threaten social cohesion.',
    [
      'Reversing centripetal and centrifugal misidentifies unifying symbols as divisive and exclusionary bans as unifying.',
      'Civic holidays and language laws are cultural-political forces rather than natural environmental hazards.',
      'Neither civic solidarity nor language bans describes adapting a foreign culinary concept.',
    ],
    { cognitiveProcess: 'compare', difficulty: 'foundational' }
  ),
  item(
    3, '3.3', 'SK4',
    'Why do residents often oppose demolishing a century-old neighborhood market hall even when developers promise a larger, modern concrete shopping center?',
    'The historic hall anchors local memory, social interaction, and shared sense of place',
    [
      'Modern concrete shopping centers are legally banned from selling fresh produce',
      'Historic market halls always have lower arithmetic density than empty parking lots',
      'Demolishing old buildings permanently lowers a city’s elevation above sea level',
    ],
    'Sense of place grows from emotional attachment, heritage architecture, and everyday community life tied to specific sites, which generic redevelopment can disrupt.',
    [
      'Modern supermarkets routinely sell fresh produce; opposition centers on cultural heritage and affordability, not produce bans.',
      'Density comparisons with parking lots do not explain emotional and cultural attachment to neighborhood landmarks.',
      'Replacing a building does not alter physical topographic elevation above sea level.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),

  // Topic 3.4 (4 items)
  item(
    3, '3.4', 'SK1',
    'A fast-food chain originating in the United States opens branches in Japan that introduce teriyaki rice burgers and green-tea desserts tailored to local tastes. Which diffusion process does this menu adaptation represent?',
    'Stimulus diffusion adapting an underlying commercial concept to local culture',
    [
      'Relocation diffusion preserving an identical menu strictly for U.S. expatriates',
      'Reverse-hierarchical diffusion spreading from tiny mountain villages to Tokyo',
      'Contagious diffusion occurring without any corporate marketing or branding',
    ],
    'Stimulus diffusion transfers a core idea or business format while local adopters modify specific traits—such as ingredients and flavor profiles—to suit cultural preferences.',
    [
      'Adapting menu items specifically for Japanese consumers alters the trait rather than keeping it unchanged for migrants.',
      'Global corporate franchises entering Tokyo first follow top-down corporate expansion rather than rural-to-urban spread.',
      'Franchise menu localization involves deliberate corporate strategy rather than unbranded person-to-person spread.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),
  item(
    3, '3.4', 'SK2',
    'A regional street-dance style begins in small working-class neighborhoods, spreads to regional music festivals, and is eventually adopted by international pop stars in London and Seoul. Which diffusion pattern fits this upward trajectory?',
    'Reverse-hierarchical diffusion moving from grassroots or smaller locales to major hubs',
    [
      'Classic hierarchical diffusion descending from global fashion capitals to villages',
      'Relocation diffusion requiring all original dancers to move permanently overseas',
      'Environmental determinism limiting music styles to coastal river deltas',
    ],
    'Reverse-hierarchical diffusion occurs when a cultural innovation originates in lower-order settlements or marginalized groups and diffuses upward into prominent cities and elites.',
    [
      'Classic hierarchical diffusion flows top-down from global elites to smaller places rather than bottom-up.',
      'Digital festivals and media spread the dance widely without requiring every originator to relocate abroad.',
      'Urban street dance reflects creative social diffusion rather than physical environmental determinism.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'moderate' }
  ),
  item(
    3, '3.4', 'SK2',
    'A viral short-form cooking challenge spreads rapidly from user to user across an online platform regardless of whether participants live in megacities or rural towns. Which form of expansion diffusion is shown?',
    'Contagious diffusion spreading broadly through direct peer-to-peer contact',
    [
      'Relocation diffusion carried only by permanent international refugees',
      'Hierarchical diffusion restricted exclusively to licensed chefs in world cities',
      'Cultural divergence preventing anyone outside the hearth from viewing videos',
    ],
    'Contagious diffusion spreads quickly and widely across a connected population without privileging rank order or city size, much like person-to-person transmission.',
    [
      'Online video sharing spreads ideas without requiring physical permanent migration of participants.',
      'Equal adoption across rural towns and megacities directly contradicts rank-ordered hierarchical gating.',
      'Rapid cross-regional participation demonstrates cultural diffusion rather than isolating divergence.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),
  item(
    3, '3.4', 'SK1',
    'When nineteenth-century Swedish immigrants settled in rural Minnesota and built traditional timber churches and celebrated Midsummer festivals unchanged from home, which diffusion process occurred?',
    'Relocation diffusion as migrants physically carried their traditions to a new region',
    [
      'Stimulus diffusion transforming Swedish festivals into tropical carnival parades',
      'Hierarchical diffusion mandated by federal urban zoning boards',
      'Placelessness removing all Scandinavian heritage markers from Minnesota',
    ],
    'Relocation diffusion happens when people physically move from a hearth to a new area, bringing language, religion, and architectural customs with them.',
    [
      'Maintaining traditions largely intact reflects relocation rather than modifying the core concept via stimulus diffusion.',
      'Immigrant communities built heritage churches voluntarily rather than obeying federal zoning mandates.',
      'Distinctive timber churches and festivals enhanced regional sense of place rather than creating placelessness.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'foundational' }
  ),

  // Topic 3.5 (4 items)
  item(
    3, '3.5', 'SK2',
    'Why do Spanish and Portuguese dominate as official languages across Central and South America today?',
    'Iberian colonialism and imperial administration diffused European languages across the Americas',
    [
      'Pre-Columbian Andean empires voluntarily imported Spanish textbooks via Pacific steamships',
      'South American climate zones prevented indigenous languages from developing spoken vocabularies',
      'Twentieth-century United Nations treaties mandated Portuguese across every Pacific island',
    ],
    'European colonization after 1492 imposed Iberian administrative, religious, and commercial systems across Latin America, diffusing Spanish and Portuguese widely through relocation and power.',
    [
      'Steamships did not exist in pre-Columbian America, and Iberian languages arrived through European conquest and rule.',
      'Hundreds of complex indigenous languages thrived across South America prior to and after European arrival.',
      'Portuguese spread to Brazil through sixteenth-century colonial settlement, not twentieth-century UN treaties.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    3, '3.5', 'SK1',
    'Along historical Indian Ocean trading ports, Bantu-speaking coastal merchants and Arab traders developed Swahili as a shared commercial language. What linguistic role did Swahili fulfill?',
    'A regional lingua franca facilitating trade among speakers of different native languages',
    [
      'An isolated mountain dialect understood by fewer than fifty herding families',
      'A dead classical script preserved only on ancient stone monuments',
      'An ethnic religion strictly prohibiting maritime commerce with outsiders',
    ],
    'A lingua franca is a common working language adopted to bridge communication across linguistically diverse trading or administrative communities.',
    [
      'Swahili served wide coastal trade networks across East Africa rather than an isolated handful of families.',
      'Swahili remained a vibrant spoken commercial and literary language rather than an extinct stone script.',
      'Swahili is a language shaped by maritime exchange, not an anti-trade ethnic religion.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),
  item(
    3, '3.5', 'SK1',
    'During plantation-era colonial contact in the Caribbean, simplified trade vocabularies between enslaved Africans and European colonists evolved over generations into Haitian Creole, learned by children as a complete first language. What distinguishes a creole from a pidgin?',
    'A creole gains native first-language speakers, whereas a pidgin is a simplified second-language code',
    [
      'A pidgin has millions of native childhood speakers while a creole is used only in written telegrams',
      'A creole contains zero vocabulary borrowed from colonial or indigenous languages',
      'A pidgin is always an official UN working language while creoles cannot be spoken aloud',
    ],
    'Pidgins originate as simplified auxiliary codes with no native speakers; once a generation acquires the contact code as its mother tongue with expanded grammar, it becomes a creole.',
    [
      'This reverses the definition: creoles acquire native childhood speakers, whereas pidgins serve as secondary contact codes.',
      'Creole languages specifically blend lexical and grammatical structures from multiple contact languages.',
      'Creoles are full spoken natural languages used daily by millions, not silent written codes.',
    ],
    { cognitiveProcess: 'compare', difficulty: 'moderate' }
  ),
  item(
    3, '3.5', 'SK2',
    'How did overland Silk Road caravan networks historically accelerate cultural diffusion across Eurasia?',
    'Merchants carried Buddhism, paper-making, spices, and art across East, South, and West Asia',
    [
      'Caravan treaties banned any exchange of religious ideas or agricultural seeds',
      'High-speed fiber-optic lines ran beside camel routes across Central Asian deserts',
      'Silk Road cities isolated themselves completely from maritime Indian Ocean ports',
    ],
    'Long-distance Silk Road trade connected oasis cities across Eurasia, diffusing religions, technologies, crops, and languages alongside commercial goods.',
    [
      'Trade routes actively transmitted religious texts, crops, and inventions rather than banning cultural exchange.',
      'Fiber-optic telecommunications are modern technologies, not historical Silk Road infrastructure.',
      'Overland Silk Road routes linked into Indian Ocean and Mediterranean maritime trade networks.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),

  // Topic 3.6 (4 items)
  item(
    3, '3.6', 'SK2',
    'How do global streaming platforms and multinational media studios promote cultural convergence among teenagers in Tokyo, Sao Paulo, and Toronto?',
    'Shared music, slang, fashion, and digital trends diffuse simultaneously across urbanized markets',
    [
      'Streaming platforms require every viewer to abandon their local spoken language overnight',
      'Digital media increase physical ocean distance between continents',
      'Media companies broadcast exclusively rural folk dances without urban pop music',
    ],
    'Instantaneous digital distribution and global marketing expose urban youth worldwide to shared popular culture, accelerating cultural convergence in entertainment and consumption.',
    [
      'Viewers often consume global media via subtitles or bilingual skills without instantly abandoning home languages.',
      'Digital media compress effective interaction time rather than changing physical ocean distances.',
      'Commercial streaming platforms heavily distribute globalized urban pop culture alongside niche local content.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    3, '3.6', 'SK5',
    'Why do global multinational corporations sometimes spark cultural divergence or local resistance movements even as they expand globalization?',
    'Local communities mobilize to protect heritage languages, small shops, and local traditions',
    [
      'Globalization forbids municipal governments from funding local museums or festivals',
      'Multinational firms refuse to operate inside countries with more than one ethnic group',
      'Cultural divergence occurs only when internet access is completely absent',
    ],
    'Perceived threats of cultural homogenization frequently motivate local revitalization efforts—such as language-immersion schools, slow-food guilds, and heritage zoning—strengthening local identity.',
    [
      'Cities and provinces routinely fund cultural heritage programs specifically in response to globalization.',
      'Multinational corporations actively operate across highly diverse multiethnic markets throughout the world.',
      'Communities actively use digital tools and social media to organize heritage preservation and local pride.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),
  item(
    3, '3.6', 'SK3',
    'Survey data indicate that 78 percent of scientific journals and international aviation air-traffic protocols operate in English, even in countries where fewer than 5 percent of citizens speak English at home. What contemporary process does this illustrate?',
    'English serving as a global lingua franca across commerce, science, and media',
    [
      'Forced relocation of all international pilots to London and New York',
      'Complete extinction of all Asian and European national languages',
      'Expansion of an ethnic religion limited to one island homeland',
    ],
    'Global trade, aviation safety, scientific publishing, and internet standards reinforce English as the leading contemporary global lingua franca alongside local native tongues.',
    [
      'Pilots learn standardized English aviation phrases worldwide without relocating permanently to English-speaking countries.',
      'Millions of speakers retain vibrant national and local languages while using English selectively for international work.',
      'English operates as a secular global working language rather than a localized ethnic religion.',
    ],
    { cognitiveProcess: 'interpret', difficulty: 'foundational' }
  ),
  item(
    3, '3.6', 'SK2',
    'How does rapid rural-to-urban migration in developing countries influence contemporary cultural diffusion?',
    'Cities bring diverse rural groups into close contact, accelerating language shift and hybrid culture',
    [
      'Urbanization isolates each migrant family permanently from outside media and trade',
      'Moving to megacities eliminates all exposure to global consumer brands',
      'Rural migrants uniformly erase every urban infrastructure network they encounter',
    ],
    'Dense urban neighborhoods, workplaces, and schools multiply interpersonal contact across regional groups while linking residents closely to national and global media.',
    [
      'Cities intensify social and media connectivity rather than isolating migrant households.',
      'Megacities serve as primary entry points for global brands and popular culture.',
      'Migrants utilize and adapt urban transit, housing, and informal markets rather than erasing infrastructure.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),

  // Topic 3.7 (3 items)
  item(
    3, '3.7', 'SK1',
    'Christianity, Islam, and Buddhism spread far beyond their geographic hearths into diverse continents, whereas Hinduism and Judaism remain tied closely to specific cultural heritages or homelands. What accounts for this spatial contrast?',
    'Universalizing faiths seek global converts, while ethnic faiths tie to one homeland or group',
    [
      'Ethnic religions have fewer than ten thousand followers anywhere on Earth',
      'Universalizing religions prohibit their followers from translating sacred texts',
      'Hinduism and Judaism originated in Antarctica before diffusing northward',
    ],
    'Universalizing religions appeal to all peoples regardless of ethnicity and spread via missionaries, trade, and conquest, whereas ethnic religions do not actively proselytize and spread mainly by relocation.',
    [
      'Hinduism has over a billion adherents, showing that ethnic religions can be demographically massive.',
      'Universalizing faiths like Christianity and Buddhism widely translated scriptures to reach diverse linguistic groups.',
      'Hinduism originated in South Asia and Judaism in Southwest Asia, not Antarctica.',
    ],
    { cognitiveProcess: 'compare', difficulty: 'foundational' }
  ),
  item(
    3, '3.7', 'SK2',
    'A map of the Indo-European language family shows Romance languages (Spanish, French, Italian) clustering across southern Europe and Latin America, while Germanic languages cluster across northern Europe and North America. What historical processes explain these two branches?',
    'Roman rule shaped Romance hearths, and later European colonialism spread both overseas',
    [
      'Indo-European languages cannot be spoken south of the equator',
      'All Romance and Germanic languages evolved independently from Sino-Tibetan scripts',
      'Twentieth-century air travel created the Latin alphabet for the first time',
    ],
    'Regional divergence of spoken Latin across the Roman Empire formed the Romance branch, and early modern European colonization carried both Romance and Germanic branches globally.',
    [
      'Spanish, Portuguese, and English are widely spoken across the Southern Hemisphere in South America and Oceania.',
      'Indo-European and Sino-Tibetan are two completely separate major language families.',
      'The Latin alphabet originated in antiquity millennia before twentieth-century aviation.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),
  item(
    3, '3.7', 'SK4',
    'A dialect atlas draws a boundary line across eastern North America separating regions where most residents say "pop" from regions where most say "soda." What is this linguistic boundary called?',
    'An isogloss marking the geographic edge of a specific dialect feature',
    [
      'A superimposed international boundary drawn by colonial treaties',
      'An isoline showing equal annual snowfall measured in millimeters',
      'A shatterbelt dividing two competing military alliances',
    ],
    'An isogloss maps the spatial limit of a particular pronunciation, vocabulary term, or grammatical usage within a language region.',
    [
      'Superimposed boundaries are sovereign political borders imposed by outside powers, not soft linguistic usage zones.',
      'Snowfall isolines (isohyets) map physical climate measurements rather than spoken vocabulary.',
      'Shatterbelts are geopolitically unstable regions caught between rival great powers.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),

  // Topic 3.8 (3 items)
  item(
    3, '3.8', 'SK1',
    'Children of immigrant parents speak the host country’s majority language fluently at university and adopt local workplace dress while continuing to cook ancestral recipes and observe heritage holidays at home. Which cultural contact outcome is shown?',
    'Acculturation adopting selected host-society traits while preserving heritage identity',
    [
      'Complete assimilation erasing all ancestral customs and home languages',
      'Cultural isolation refusing any interaction with host schools or workplaces',
      'Environmental determinism forcing identical diets across every climate',
    ],
    'Acculturation involves two-way or selective adaptation to a host society without surrendering the group’s distinct heritage traditions and identity.',
    [
      'Complete assimilation would eliminate ancestral recipes, holidays, and distinct cultural identity over time.',
      'Attending host universities and adopting workplace norms demonstrates active engagement rather than isolation.',
      'Retaining heritage cuisine inside a new climate shows cultural choice rather than environmental determinism.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),
  item(
    3, '3.8', 'SK2',
    'In Punjab during the late fifteenth century, Sikhism emerged with a distinct monotheistic theology, sacred scripture, and egalitarian community kitchen reflecting interaction between Hindu and Islamic traditions in South Asia. Which cultural process does this illustrate?',
    'Syncretism combining elements of interacting traditions into a new cultural form',
    [
      'Placelessness replacing regional architecture with standardized corporate malls',
      'Assimilation converting every regional resident into a single pre-existing sect',
      'Language extinction wiping out Punjabi spoken literature permanently',
    ],
    'Syncretism synthesizes ideas, symbols, or practices from distinct cultural or religious traditions to produce an original, coherent new tradition.',
    [
      'Sikhism established deeply meaningful sacred spaces such as Amritsar’s Golden Temple rather than placelessness.',
      'Sikhism formed a distinct faith rather than absorbing believers unchanged into a single prior sect.',
      'Sikh scripture (Guru Granth Sahib) actually strengthened literary preservation of the Punjabi Gurmukhi script.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'moderate' }
  ),
  item(
    3, '3.8', 'SK5',
    'An indigenous nation in New Zealand partners with public broadcasters to run Maori-language immersion preschools, smartphone dictionary apps, and prime-time television programming. Which effect of contemporary cultural interaction does this exemplify?',
    'Language revitalization using modern media to counter cultural homogenization',
    [
      'Forced assimilation eliminating indigenous vocabulary from public schools',
      'Environmental determinism restricting Maori speech to volcanic islands',
      'Relocation diffusion moving all Maori speakers permanently to Europe',
    ],
    'Communities leverage modern telecommunications, public policy, and early-childhood immersion to revive endangered languages and sustain multiculturalism alongside globalization.',
    [
      'Immersion preschools and public broadcasting actively restore rather than suppress indigenous language use.',
      'Media revitalization reflects deliberate community policy and technology, not physical determinism.',
      'Domestic broadcasting strengthens heritage speech within New Zealand rather than relocating speakers abroad.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'foundational' }
  ),
]);

module.exports = { ITEMS_U1_U3 };
