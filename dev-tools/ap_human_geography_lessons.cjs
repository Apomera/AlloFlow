#!/usr/bin/env node
'use strict';

// All 7 chapters x 3 navigable lesson sections (= 21 sections) and 21 inline
// knowledge checks for the AP Human Geography Foundation Pilot Learning Library.
// Every section includes structured examples, non-examples, misconceptions,
// a 3-row worked data table, retrieval prompts, and a transfer move.
// 100% original text; no CED prose or official College Board questions reproduced.

const APHG_CHAPTER_LESSONS = Object.freeze([
  // ==================== UNIT 1 ====================
  {
    unit: 1,
    summary: 'Geographic inquiry examines where phenomena occur, why they occur there, and how patterns change across scales. Maps, geospatial technologies, spatial concepts, and regional frameworks form the toolkit used throughout every unit of AP Human Geography.',
    objective: 'Interpret cartographic representations, geospatial data, spatial interactions, human-environmental relationships, and scales of analysis.',
    takeaways: [
      'Every flat map introduces distortion; select a projection based on whether area, shape, distance, or direction matters most for the task.',
      'Separate map scale (ratio of map distance to ground distance) from scale of analysis (global, national, regional, or local data aggregation).',
      'Regions are analytical constructs whose boundaries shift depending on whether you group places by uniform traits, functional nodes, or cultural perception.',
    ],
    sections: [
      {
        heading: 'Maps, projections, and geographic data',
        topics: ['1.1', '1.2', '1.3'],
        content: 'Geographers use reference maps to show locations and physical or political features, and thematic maps—such as choropleth, dot-density, graduated-symbol, isoline, and cartogram maps—to display spatial patterns of data. Because projecting a spherical Earth onto a flat plane always distorts at least one property among area, shape, distance, and direction, mapmakers match projections to purpose: Mercator preserves direction for navigation while exaggerating polar area, Gall-Peters preserves relative area while stretching shape, and Robinson compromises moderately across properties. Modern geographic data combines quantitative measurements from censuses, GPS receivers, remote sensing satellites, and layered GIS databases with qualitative field observations, interviews, and landscape photography to guide decisions in urban planning, disaster response, and public policy.',
        keyTerms: ['choropleth map', 'map projection', 'geographic information system (GIS)', 'remote sensing', 'cartographic scale'],
        rich: {
          examples: [
            'A city planning department overlays flood-zone polygons, transit lines, and household income layers in a GIS to identify neighborhoods needing storm-drain upgrades.',
            'A choropleth map shaded by county-level median age reveals rural aging clusters that a single state average would conceal.',
            'Emergency responders compare pre-storm and post-storm satellite imagery via remote sensing to locate washed-out bridges rapidly.',
          ],
          nonExamples: [
            'A Mercator world map is not a reliable source for comparing the land area of Greenland and Africa because high-latitude landmasses are heavily inflated.',
            'A GPS unit pinpoints absolute coordinates, but by itself it does not analyze multi-layer socioeconomic relationships the way a GIS does.',
            'A choropleth map using raw population counts rather than rates or densities can mislead readers because larger areal units often hold more people simply due to size.',
          ],
          misconception: 'A large-scale map does not cover a large area of the Earth; a large representative fraction such as 1:10,000 shows a small neighborhood in fine detail, whereas a small-scale map such as 1:50,000,000 shows an entire continent with less detail.',
          dataHeaders: ['Observation', 'Supports', 'Does not establish'],
          dataRows: [
            ['A 1:24,000 topographic map shows individual buildings and contour lines.', 'This is a large-scale reference map displaying a compact area in high detail.', 'That a 1:24,000 map is suitable for comparing global migration corridors.'],
            ['A choropleth map uses five equal-interval classes for county poverty rates.', 'Spatial clustering of high-poverty and low-poverty counties can be compared visually.', 'That every household inside a high-poverty county lives below the poverty line.'],
            ['Satellite NDVI imagery shows declining vegetation reflectance around a desert oasis.', 'Remote sensing detects measurable land-cover change across time.', 'The exact local policy or household decision that caused the vegetation decline without field data.'],
          ],
          retrieval: [
            'Contrast reference maps and thematic maps with one concrete example of each.',
            'Explain why Mercator, Gall-Peters, and Robinson projections make different distortion trade-offs.',
            'Distinguish GPS, GIS, and remote sensing in a single workflow such as wildfire response.',
          ],
          transfer: 'Before interpreting any map prompt, identify the map type, check whether values are raw counts or normalized rates, and note what distortion or aggregation boundary might hide local variation.',
        },
        check: {
          prompt: 'An urban analyst wants to compare the percentage of commuters using public transit across 40 neighborhoods while avoiding visual distortion from raw population totals. Which cartographic choice is most appropriate?',
          choices: [
            'A choropleth map shading each neighborhood by its normalized share of bus and rail riders',
            'A Mercator world projection plotting each neighborhood as an equal-sized dot',
            'A reference highway map showing only street names and elevation benchmarks',
            'A cartogram sizing each neighborhood strictly by total land area in square miles',
          ],
          answerIndex: 0,
          rationale: 'Normalizing commuters as a percentage on a choropleth map allows fair comparison across neighborhoods of different populations and land areas.',
        },
      },
      {
        heading: 'Spatial concepts and human-environmental interaction',
        topics: ['1.4', '1.5'],
        content: 'Geographers describe where things sit using absolute location (latitude and longitude) and relative location (position in relation to surrounding places and routes). Place encompasses both site—internal physical and human characteristics like soil, harbors, and architecture—and situation, or connectivity to other places. Spatial distribution is analyzed through density (frequency per unit area), concentration (clustered versus dispersed arrangement), and pattern (geometric layout). Distance decay explains why interaction typically weakens as distance grows, yet time-space compression from telecommunications, aviation, and container shipping shrinks effective travel and communication time. Human-environmental interaction contrasts outdated environmental determinism with possibilism, recognizing that environments set constraints and opportunities while human technology and culture shape outcomes and sustainability.',
        keyTerms: ['site and situation', 'distance decay', 'time-space compression', 'possibilism', 'sustainability'],
        rich: {
          examples: [
            'Singapore thrives through its situation along the Strait of Malacca shipping lane despite a compact island site with limited freshwater.',
            'Fiber-optic cables and video conferencing exemplify time-space compression by letting design teams across continents collaborate instantaneously.',
            'Terraced hillsides in the Andes and drip irrigation in arid Israel illustrate possibilism as societies adapt farming technology to challenging terrain and climate.',
          ],
          nonExamples: [
            'High density does not automatically mean clustered concentration; two neighborhoods can have identical overall density while one clusters apartments near transit and the other spreads homes evenly.',
            'Time-space compression does not erase physical distance equally for everyone; unequal broadband and transport access creates friction of distance for disconnected communities.',
            'Possibilism does not mean humans face zero environmental limits; overdrawing aquifers or building on floodplains still produces ecological and economic costs.',
          ],
          misconception: 'Students often confuse site with situation: site refers to physical and built features inside a place itself (elevation, soil, harbor depth), whereas situation refers to how that place connects to external markets, routes, and neighboring regions.',
          dataHeaders: ['Observation', 'Supports', 'Does not establish'],
          dataRows: [
            ['Two square-kilometer districts each contain 40 grocery stores, but District A puts all 40 along one avenue while District B spreads them evenly.', 'Both districts have equal arithmetic density of stores, but District A has clustered concentration and District B is dispersed.', 'That residents in District A necessarily walk shorter distances from every block.'],
            ['Air-freight transit between two port hubs fell from 14 days by sea to 18 hours by cargo jet.', 'Time-space compression reduced friction of distance for high-value shipments.', 'That the absolute physical distance between the two hubs changed.'],
            ['A coastal desert city relies on desalination plants powered by solar arrays to expand municipal water supply.', 'Possibilism shows technology modifying environmental constraints.', 'That desalination removes all energy, brine-disposal, or sustainability trade-offs.'],
          ],
          retrieval: [
            'Give one site factor and one situation factor for a major port city.',
            'Explain how density, concentration, and pattern measure three distinct aspects of spatial distribution.',
            'Contrast environmental determinism and possibilism using an agricultural example.',
          ],
          transfer: 'When a scenario mentions a city growing or struggling, split your explanation into internal site qualities versus external situation linkages, then check whether technology is compressing distance or altering environmental limits.',
        },
        check: {
          prompt: 'Two counties each cover 500 square kilometers and each contain 25 public clinics. In County X all 25 clinics are located inside one river valley town, while in County Y the clinics are spaced evenly across rural crossroads. Which statement accurately compares them?',
          choices: [
            'County X has a higher clinic density than County Y because its clinics are closer together',
            'Both share identical clinic density, but County X is clustered while County Y is dispersed',
            'County Y demonstrates distance decay while County X demonstrates environmental determinism',
            'Both counties have identical concentration and pattern because their total land areas match',
          ],
          answerIndex: 1,
          rationale: 'Overall density is 25 clinics per 500 square kilometers in both counties, whereas concentration distinguishes County X clustering from County Y dispersion.',
        },
      },
      {
        heading: 'Scales of analysis and regionalization',
        topics: ['1.6', '1.7'],
        content: 'Scale of analysis refers to the geographic level at which data are aggregated and examined—global, world-regional, national, subnational (state or province), or local (county or census tract). Changing the scale of analysis can reveal completely different patterns: a country with high national GDP per capita may contain low-income rural provinces and affluent urban districts when inspected at the subnational or local scale. Regionalization organizes Earth into manageable units using three main region types. Formal (uniform) regions share one or more measurable physical or cultural traits, such as a climate zone or a province where a majority speaks one language. Functional (nodal) regions are organized around a central node linked by flows, such as a metropolitan commuter shed or broadcast area. Perceptual (vernacular) regions exist in collective cultural identity, such as the American Midwest or the Middle East, so their boundaries are contested and overlap.',
        keyTerms: ['scale of analysis', 'formal region', 'functional region', 'perceptual region', 'regionalization'],
        rich: {
          examples: [
            'Examining infant mortality at the national scale shows a low U.S. average, while examining it at the county scale uncovers sharp disparities across rural and urban counties.',
            'A metropolitan transit authority service map centered on a downtown rail hub defines a functional region tied together by daily commuting flows.',
            'The Corn Belt in the U.S. Midwest acts as a formal agricultural region defined by measurable dominance of corn and soybean cultivation.',
          ],
          nonExamples: [
            'A map of the entire world displaying country-level literacy rates is still analyzed at the national scale, not the global scale, because data are aggregated by individual nation-state.',
            'Perceptual regions like "the South" or "Eastern Europe" do not have a single universally agreed legal border.',
            'A functional region is not defined by everyone inside having identical cultural traits; it is defined by interaction with a shared node.',
          ],
          misconception: 'The extent of a map is not the same as its scale of analysis: a world map that shades every individual country separately uses a national scale of analysis, whereas a world map showing one average per continent uses a regional scale of analysis.',
          dataHeaders: ['Observation', 'Supports', 'Does not establish'],
          dataRows: [
            ['National unemployment is 4.2%, while three former mining counties in the same country record 11.8%.', 'Shifting from national to local scale of analysis uncovers uneven economic geography.', 'That national statistics are fabricated or useless for international comparisons.'],
            ['Survey respondents draw three different southern borders for "the Midwest" on blank U.S. maps.', 'The Midwest operates as a perceptual (vernacular) region with contested boundaries.', 'That the region lacks cultural or historical meaning to residents.'],
            ['Delivery vans radiate from one regional warehouse to 38 retail stores within a 120-kilometer radius.', 'The distribution network forms a functional (nodal) region centered on the warehouse.', 'That all 38 towns share identical income levels or languages.'],
          ],
          retrieval: [
            'Explain why a world map shaded by individual countries uses a national scale of analysis.',
            'Classify a subway commuter belt, a Spanish-speaking province, and "the Sun Belt" by region type.',
            'Describe one insight gained when moving from a national to a subnational scale of analysis.',
          ],
          transfer: 'On any data-analysis prompt, name the exact aggregation unit first (global, regional, national, subnational, local) and ask what internal variation that aggregation masks or reveals.',
        },
        check: {
          prompt: 'A geographer presents a map of all of South America in which each individual municipality is shaded by its average household broadband speed. What is the scale of analysis of this map?',
          choices: [
            'Global scale, because internet networks connect every continent',
            'Regional scale, because the map frame shows the South American continent',
            'National scale, because telecommunications laws are written by national parliaments',
            'Local scale, because the underlying data are aggregated and displayed at the city level',
          ],
          answerIndex: 3,
          rationale: 'Scale of analysis is determined by the unit of data aggregation—here individual municipalities—rather than the broader continental extent of the map frame.',
        },
      },
    ],
  },

  // ==================== UNIT 2 ====================
  {
    unit: 2,
    summary: 'Human populations cluster unevenly around water, arable land, temperate climates, and economic hubs. Demographic indicators, transition models, policy choices, and migration streams connect population change to economic development, gender roles, and political stability.',
    objective: 'Calculate and interpret population densities, age-sex pyramids, demographic transition stages, population policies, and migration patterns.',
    takeaways: [
      'Compare arithmetic, physiological, and agricultural density together to diagnose land pressure and farming mechanization.',
      'Demographic Transition Model stages link industrialization, urbanization, healthcare, and women’s empowerment to shifting birth and death rates.',
      'Migration reflects interacting push-pull factors, intervening obstacles or opportunities, and forced versus voluntary legal categories.',
    ],
    sections: [
      {
        heading: 'Population distribution, density, and dynamics',
        topics: ['2.1', '2.2', '2.3', '2.4'],
        content: 'Global population concentrates in four major clusters—East Asia, South Asia, Europe, and Southeast Asia—primarily near fertile river valleys, coastal plains, and moderate climates, while arid, polar, and high-altitude zones remain sparsely settled. Geographers measure crowding with three distinct densities: arithmetic density (people per total land area), physiological density (people per unit of arable land, signaling pressure on farmland), and agricultural density (farmers per unit of arable land, signaling mechanization level). Population composition is visualized through age-sex pyramids, which reveal dependency ratios, sex ratios, and cohort bulges. Population dynamics track Crude Birth Rate (CBR), Crude Death Rate (CDR), Total Fertility Rate (TFR), Infant Mortality Rate (IMR), Rate of Natural Increase (RNI = (CBR - CDR) / 10), and approximate doubling time via the Rule of 70 (70 / RNI).',
        keyTerms: ['physiological density', 'agricultural density', 'dependency ratio', 'rate of natural increase (RNI)', 'population pyramid'],
        rich: {
          examples: [
            'Egypt has a modest arithmetic density across its desert territory, yet an extremely high physiological density because most people live along the narrow Nile Valley.',
            'A country with a CBR of 26 and a CDR of 6 has an RNI of 2.0 percent and an approximate doubling time of 35 years.',
            'A wide-based, narrow-topped population pyramid signals high fertility, a large youth dependency ratio, and rising demand for schools.',
          ],
          nonExamples: [
            'A low agricultural density does not mean a country produces little food; highly mechanized commercial farming produces abundant harvests with relatively few farmers per square kilometer of arable land.',
            'Total Fertility Rate is not identical to Crude Birth Rate; TFR estimates average births per woman over her lifetime, whereas CBR measures annual births per 1,000 total population.',
            'A country with negative RNI does not automatically shrink if net positive immigration exceeds its natural decrease.',
          ],
          misconception: 'Many learners confuse physiological density with agricultural density: physiological density puts the ENTIRE population over arable land to gauge food-land pressure, whereas agricultural density puts ONLY FARMERS over arable land to gauge technology and mechanization.',
          dataHeaders: ['Observation', 'Supports', 'Does not establish'],
          dataRows: [
            ['Country A has 120 people/km2 arithmetic density and 2,400 people/arable km2 physiological density.', 'Only a small share (5%) of Country A’s territory is arable farmland.', 'That Country A cannot import food or sustain its urban population.'],
            ['Country B has a TFR of 1.5 and 22% of residents aged 65 or older.', 'Fertility sits below the 2.1 replacement level and old-age dependency is high.', 'That Country B’s population will immediately drop next year without checking net migration and momentum.'],
            ['A city’s age-sex pyramid shows a sharp bulge in males aged 20-34.', 'Selective labor immigration, a military base, or a major extraction industry may draw young adult men.', 'That the city has an unusually high biological birth ratio of boys to girls.'],
          ],
          retrieval: [
            'Compute arithmetic, physiological, and agricultural density from total population, farmer count, total area, and arable area.',
            'Calculate RNI and doubling time when CBR is 30 and CDR is 10.',
            'Explain what a constricted base and wide upper cohorts on a population pyramid imply for fiscal policy.',
          ],
          transfer: 'When given a demographic table, distinguish rates (per 1,000 or per woman) from absolute counts, then connect the pyramid shape directly to future labor supply, schools, or healthcare costs.',
        },
        check: {
          prompt: 'A country has a total population of 2,000,000, a total land area of 20,000 square kilometers, 1,000 square kilometers of arable land, and 10,000 farmers. What are its physiological density and agricultural density?',
          choices: [
            'Physiological density of 100 people/km2 and agricultural density of 200 farmers/arable km2',
            'Physiological density of 2,000 people/arable km2 and agricultural density of 10 farmers/arable km2',
            'Physiological density of 200 people/arable km2 and agricultural density of 100 farmers/arable km2',
            'Physiological density of 10 people/arable km2 and agricultural density of 2,000 farmers/arable km2',
          ],
          answerIndex: 1,
          rationale: 'Physiological density divides total population by arable land (2,000,000 / 1,000 = 2,000), and agricultural density divides farmers by arable land (10,000 / 1,000 = 10).',
        },
      },
      {
        heading: 'Demographic transition, Malthus, policy, and aging',
        topics: ['2.5', '2.6', '2.7', '2.8', '2.9'],
        content: 'The Demographic Transition Model (DTM) tracks how societies shift from high birth and death rates (Stage 1), to rapidly falling death rates and rapid natural increase (Stage 2), to falling birth rates with urbanization and rising women’s education and employment (Stage 3), to low, stable rates (Stage 4), and potentially below-replacement fertility with natural decrease (Stage 5). The Epidemiologic Transition Model parallels these stages as infectious diseases give way to chronic degenerative conditions. Thomas Malthus warned in 1798 that geometric population growth would outrun arithmetic food production; critics note he underestimated agricultural innovation and fertility decline, while neo-Malthusians point to broader ecological limits such as freshwater, energy, and climate stress. Governments respond with pronatalist incentives in aging Stage 4-5 states or antinatalist family-planning programs in high-growth states, while expanding female literacy, secondary schooling, and reproductive autonomy consistently lowers fertility.',
        keyTerms: ['Demographic Transition Model', 'Epidemiologic Transition', 'neo-Malthusian', 'pronatalist policy', 'aging population'],
        rich: {
          examples: [
            'Expanding paid parental leave, subsidized childcare, and tax credits in low-fertility European and East Asian countries illustrates pronatalist policy.',
            'As girls stay in secondary school longer and enter formal wage employment, average age at first birth rises and TFR declines during Stage 3.',
            'In Stage 2, clean water infrastructure, vaccination campaigns, and antibiotics lower infant mortality rapidly while cultural norms initially keep birth rates high.',
          ],
          nonExamples: [
            'A Stage 4 country can have a slightly higher Crude Death Rate than a Stage 2 country not because healthcare is worse, but because a much larger share of its population is elderly.',
            'The DTM does not account for international migration; a Stage 5 country can still grow overall through immigration.',
            'Antinatalist policy does not always mean coercive limits; voluntary contraception access and female education also lower fertility.',
          ],
          misconception: 'Stage 2 population surges are NOT caused by a sudden jump in birth rates; birth rates stay roughly as high as in Stage 1 while death rates plunge sharply due to sanitation, medicine, and food stability.',
          dataHeaders: ['Observation', 'Supports', 'Does not establish'],
          dataRows: [
            ['Country X shows CBR = 36, CDR = 9, and rapid rural-to-urban migration.', 'Country X exhibits Stage 2 demographic characteristics with rapid natural increase (2.7%).', 'That Country X will never transition to Stage 3 or lacks any urban economy.'],
            ['Country Y has CBR = 8, CDR = 11, and median age = 48 years.', 'Country Y exhibits Stage 5 natural decrease and rising old-age pension pressure.', 'That Country Y has high infant mortality or poor hospital access.'],
            ['Global grain yields tripled between 1960 and 2020 alongside slowing population growth.', 'Agricultural technology and fertility decline countered Malthus’s strict food-ceiling timeline.', 'That regional water scarcity or local food-distribution failures have been eliminated.'],
          ],
          retrieval: [
            'State what drives the transition from Stage 1 to Stage 2 and from Stage 2 to Stage 3 in the DTM.',
            'Explain why an aging Stage 5 country can have a higher CDR than a youthful Stage 2 country.',
            'Compare classic Malthusian arguments with contemporary neo-Malthusian concerns.',
          ],
          transfer: 'Whenever a demographic scenario asks why population is growing or shrinking, identify the DTM stage from both CBR and CDR first, then connect women’s socioeconomic status and state policy to the trend.',
        },
        check: {
          prompt: 'Which demographic mechanism best explains why Stage 2 countries experience their fastest rate of natural increase in the Demographic Transition Model?',
          choices: [
            'Crude birth rates double above Stage 1 levels while crude death rates stay constant',
            'Death rates fall steeply via sanitation and medicine while birth rates remain high',
            'Net immigration surges from Stage 4 industrial economies into rural farming villages',
            'Pronatalist subsidies raise total fertility rates above eight children per woman',
          ],
          answerIndex: 1,
          rationale: 'In Stage 2, declining mortality opens a wide gap below still-high birth rates, generating rapid natural increase without requiring birth rates to rise.',
        },
      },
      {
        heading: 'Migration causes, streams, and consequences',
        topics: ['2.10', '2.11', '2.12'],
        content: 'Migration is permanent or semi-permanent relocation driven by economic, political, social, and environmental push factors (such as unemployment, conflict, persecution, or drought) and pull factors (such as wage differentials, family networks, or political safety). Ravenstein’s laws highlight regularities including short-distance dominance, step migration through progressively larger settlements, counterstreams, and the prominence of young adults in economic migration. Migrants encounter intervening obstacles—such as border barriers, oceans, or visa restrictions—and intervening opportunities like jobs found midway. Forced migration encompasses refugees who cross international borders owing to well-founded fear of persecution, internally displaced persons (IDPs) who remain inside their home state, asylum seekers awaiting legal determination, and historically trafficked or enslaved peoples. Voluntary migration includes transnational labor movement, chain migration along kinship ties, guest-worker programs, and rural-to-urban internal migration, generating remittances, demographic shifts, brain drain in origin regions, and cultural pluralism in destinations.',
        keyTerms: ['push and pull factors', 'intervening obstacle', 'refugee vs. IDP', 'chain migration', 'remittances'],
        rich: {
          examples: [
            'Migrant workers sending monthly electronic transfers back to rural households exemplify remittances that fund schooling and housing in origin regions.',
            'A rural family moving first to a provincial market town and five years later to the national capital illustrates step migration.',
            'Residents fleeing civil war who cross into a neighboring state qualify as refugees, whereas families displaced to a safer province within their own country are IDPs.',
          ],
          nonExamples: [
            'Seasonal pastoral transhumance or daily commuting between suburbs and downtown is periodic or cyclic mobility, not permanent migration.',
            'An intervening opportunity is not a barrier; it is an attractive job or safe settlement encountered along the route that halts onward movement.',
            'Brain drain refers to the emigration of highly educated professionals from an origin country, not simply any out-migration of workers.',
          ],
          misconception: 'Refugees and internally displaced persons both flee danger or persecution, but the legal distinction rests on crossing an international border: refugees cross into another country, while IDPs remain inside their country of citizenship.',
          dataHeaders: ['Observation', 'Supports', 'Does not establish'],
          dataRows: [
            ['Nurses trained in Country M emigrate at high rates to hospitals in Country N.', 'Country M experiences brain drain while Country N addresses health-sector labor shortages.', 'That migrants were legally coerced to leave by their government.'],
            ['Remittances equal 14% of GDP in an origin state with high young-adult emigration.', 'Transnational financial links support household consumption and local investment.', 'That emigration alone builds domestic industrial infrastructure without local policy.'],
            ['New arrivals settle disproportionately in two neighborhoods where relatives from the same town already live.', 'Chain migration lowers settlement costs through kinship and social networks.', 'That immigrants are legally prohibited from living elsewhere in the metro area.'],
          ],
          retrieval: [
            'Distinguish refugees, asylum seekers, and internally displaced persons.',
            'Compare step migration and chain migration with one concrete example of each.',
            'Identify one economic benefit and one demographic challenge migration creates for an origin country.',
          ],
          transfer: 'Classify any migration prompt along three axes—voluntary vs. forced, international vs. internal, and origin vs. destination effects—before selecting the best geographic explanation.',
        },
        check: {
          prompt: 'After severe flooding and localized armed conflict, 180,000 residents leave southern provinces and relocate to temporary shelters in the northern capital of the same country without crossing an international border. How do geographers classify these migrants?',
          choices: [
            'Voluntary guest workers engaged in circular labor migration',
            'Internally displaced persons (IDPs) experiencing forced internal migration',
            'International refugees granted automatic asylum by a neighboring state',
            'Chain migrants drawn primarily by lower urban housing prices',
          ],
          answerIndex: 1,
          rationale: 'Because the residents were compelled to flee hazard and conflict yet stayed within their own country’s borders, they are internally displaced persons.',
        },
      },
    ],
  },

  // ==================== UNIT 3 ====================
  {
    unit: 3,
    summary: 'Culture shapes both tangible landscapes and intangible beliefs, languages, and norms. Spatial diffusion spreads traits through migration and communication networks, producing homogenization in some places and vibrant syncretism or local resistance in others.',
    objective: 'Analyze cultural landscapes, sense of place, diffusion pathways, language and religious geographies, and cultural convergence versus divergence.',
    takeaways: [
      'Read cultural landscapes—architecture, signage, sacred spaces, and sequent occupance—as physical records of historical and contemporary groups.',
      'Match each diffusion case precisely to relocation, contagious, hierarchical, reverse-hierarchical, or stimulus diffusion.',
      'Distinguish universalizing religions from ethnic religions and track acculturation, assimilation, syncretism, and multiculturalism carefully.',
    ],
    sections: [
      {
        heading: 'Culture, cultural landscapes, and spatial patterns',
        topics: ['3.1', '3.2', '3.3'],
        content: 'Culture combines material traits (architecture, foodways, clothing, tools) and nonmaterial traits (beliefs, languages, institutions, norms). Cultural relativism evaluates practices within their own cultural context, whereas ethnocentrism judges other groups by one’s own standards. The cultural landscape—Carl Sauer’s visible imprint of human activity on the physical environment—displays sequent occupance when successive societies layer new buildings, street grids, and sacred sites atop earlier ones. Distinctive toponyms (place names), signage, and ethnic neighborhoods nurture a sense of place, while standardized chain architecture and commercial strips can foster placelessness. Spatial cultural patterns also reflect centripetal forces that unify diverse communities around shared symbols and centrifugal forces that deepen ethnic, linguistic, or religious divisions.',
        keyTerms: ['cultural landscape', 'sequent occupance', 'sense of place', 'placelessness', 'toponym'],
        rich: {
          examples: [
            'Istanbul’s Hagia Sophia—built as an Eastern Orthodox cathedral, converted to an Ottoman mosque, later a museum, and now a mosque again—vividly illustrates sequent occupance.',
            'Bilingual street signs, specialty markets, and community temples in an immigrant district create a distinctive ethnic enclave and sense of place.',
            'Identical highway interchanges lined with the same national fast-food franchises across five regions illustrate placelessness.',
          ],
          nonExamples: [
            'An unvisited mountain peak untouched by human infrastructure or naming is a physical feature, not a cultural landscape, until human meaning or modification appears.',
            'Cultural relativism does not require adopting another society’s practices; it requires analyzing them objectively without assuming one’s own culture is superior.',
            'A toponym alone does not prove the current majority population matches the historical group that originally named the settlement.',
          ],
          misconception: 'Sequent occupance does not mean an earlier culture vanished completely; it means visible layers from multiple historical eras coexist on the same site and reveal cultural succession over time.',
          dataHeaders: ['Observation', 'Supports', 'Does not establish'],
          dataRows: [
            ['A Mexican plaza contains a Spanish colonial cathedral constructed atop Aztec temple foundations next to modern metro entrances.', 'Sequent occupance left layered architectural imprints across eras.', 'That indigenous cultural traditions disappeared from the city.'],
            ['Spanish-language toponyms such as San Antonio and Santa Fe persist across the U.S. Southwest.', 'Historical Spanish colonization and settlement shaped regional naming.', 'That Spanish is the sole language spoken in those cities today.'],
            ['Three suburbs in different climate zones share identical glass office parks and chain storefronts.', 'Standardized globalized commercial design contributes to placelessness.', 'That residents lack local traditions inside homes or civic spaces.'],
          ],
          retrieval: [
            'Contrast ethnocentrism and cultural relativism in geographic fieldwork.',
            'Identify three visible elements of a cultural landscape that reveal religious or linguistic identity.',
            'Explain how sequent occupance connects historical geography to modern cities.',
          ],
          transfer: 'When analyzing a photograph or landscape description, inventory architecture, signage, land use, and place names first, then infer which cultural groups, eras, or centripetal/centrifugal tensions they signify.',
        },
        check: {
          prompt: 'In a coastal Mediterranean port, Roman stone aqueduct arches stand beside medieval Arab market alleys and twentieth-century concrete ferry terminals. Which geographic concept best describes this layered built environment?',
          choices: [
            'Placelessness driven by uniform corporate franchising',
            'Sequent occupance recorded in the cultural landscape',
            'Environmental determinism dictating urban architecture',
            'Cultural assimilation eliminating all material artifacts',
          ],
          answerIndex: 1,
          rationale: 'Sequent occupance describes how successive societies leave cumulative physical imprints on the cultural landscape of a single place.',
        },
      },
      {
        heading: 'Diffusion mechanisms and historical-contemporary drivers',
        topics: ['3.4', '3.5', '3.6'],
        content: 'Cultural traits spread outward from hearths through relocation diffusion (physical movement of people carrying traits with them) and expansion diffusion (traits spreading while remaining strong in the hearth). Expansion diffusion takes three main forms: contagious diffusion spreads rapidly and broadly across adjacent populations; hierarchical diffusion spreads from influential nodes, elites, or large cities down to smaller places (or upward in reverse-hierarchical diffusion from small towns or grassroots groups to major hubs); and stimulus diffusion transfers an underlying concept that is adapted locally into a modified form. Historically, colonialism, imperialism, and long-distance trade routes such as the Silk Road and Atlantic networks drove diffusion, creating lingua francas, pidgins, and creole languages. Today, urbanization, multinational corporations, social media, and time-space compression accelerate cultural convergence while provoking local cultural divergence and preservation movements.',
        keyTerms: ['relocation diffusion', 'hierarchical diffusion', 'stimulus diffusion', 'lingua franca', 'creolization'],
        rich: {
          examples: [
            'A global burger chain replacing beef patties with spiced paneer burgers in India demonstrates stimulus diffusion.',
            'High-fashion designs debuting in Paris and Milan before appearing in regional malls illustrate hierarchical diffusion.',
            'Swahili emerging along East African Indian Ocean trade ports as a shared commercial language exemplifies a lingua franca shaped by trade.',
          ],
          nonExamples: [
            'When a viral short video spreads person-to-person online regardless of city size or social rank, that pattern is contagious diffusion rather than hierarchical diffusion.',
            'A pidgin is not a native first language; it becomes a creole only when a subsequent generation acquires it as a full mother tongue.',
            'Relocation diffusion differs from expansion diffusion because the trait moves physically with migrating carriers rather than remaining anchored solely through communication.',
          ],
          misconception: 'Stimulus diffusion is often confused with relocation diffusion: if a migrant opens a traditional bakery unchanged in a new city, that is relocation diffusion; if local bakers borrow the core idea and redesign the recipe for local ingredients and tastes, that is stimulus diffusion.',
          dataHeaders: ['Observation', 'Supports', 'Does not establish'],
          dataRows: [
            ['A coffee chain debuts a new store format in Tokyo, London, and New York before opening in mid-sized towns two years later.', 'Hierarchical diffusion moving down the urban rank order.', 'That small towns rejected the brand permanently.'],
            ['A video game created in Korea is modified with local folklore characters by developers in Brazil.', 'Stimulus diffusion adapting an underlying cultural product to local context.', 'That Korean developers migrated physically to Brazil.'],
            ['English serves as the working language of international aviation and scientific conferences.', 'English functions as a global lingua franca.', 'That speakers abandon their native home languages entirely.'],
          ],
          retrieval: [
            'Give one real-world example each for relocation, contagious, hierarchical, and stimulus diffusion.',
            'Explain the difference between a pidgin language and a creole language.',
            'Identify one historical driver and one contemporary driver of cultural diffusion.',
          ],
          transfer: 'To classify any diffusion scenario accurately, ask two questions: Did people physically move with the trait? And did the trait stay intact or mutate its underlying idea to fit local preferences?',
        },
        check: {
          prompt: 'A smartphone payment app launches first among technology executives in major world cities, then expands to regional financial hubs, and finally reaches small rural towns five years later. Which diffusion process best fits this spatial sequence?',
          choices: [
            'Relocation diffusion via rural-to-urban resettlement',
            'Hierarchical diffusion descending from high-order urban nodes to smaller settlements',
            'Stimulus diffusion modifying the payment system into paper currency',
            'Reverse-hierarchical diffusion spreading from isolated villages to capitals',
          ],
          answerIndex: 1,
          rationale: 'Spreading sequentially from top-tier global nodes to mid-tier hubs and then smaller towns is the defining spatial signature of hierarchical diffusion.',
        },
      },
      {
        heading: 'Language, religion, and cultural effects of diffusion',
        topics: ['3.7', '3.8'],
        content: 'Languages belong to hierarchical language families (such as Indo-European and Sino-Tibetan), branches, groups, and regional dialects separated by isoglosses. Religions are broadly categorized as universalizing religions (Christianity, Islam, Buddhism, Sikhism), which seek global adherents through missionary work, trade, and conquest, or ethnic religions (Hinduism, Judaism, Shinto), which tie closely to a specific cultural group, ancestry, or sacred homeland and typically spread through relocation diffusion. Cultural contact generates varied outcomes: acculturation occurs when a group adopts selected traits of a host society while retaining core identity; assimilation absorbs a minority group into the dominant culture; syncretism blends elements of two traditions into a new cultural form (such as Sikhism or Afro-Caribbean religions); and multiculturalism affirms coexistence of distinct cultural communities. Globalization threatens endangered indigenous languages while digital media simultaneously aids language revitalization.',
        keyTerms: ['language family', 'universalizing religion', 'ethnic religion', 'acculturation vs. assimilation', 'syncretism'],
        rich: {
          examples: [
            'Buddhism diffusing along Silk Road trade routes from northern India into East and Southeast Asia illustrates expansion of a universalizing religion.',
            'Sikhism emerging in the Punjab region with beliefs blending monotheism and social egalitarianism alongside South Asian spiritual vocabulary exemplifies syncretism.',
            'Immigrants learning the dominant national language for work while speaking their heritage language and celebrating traditional holidays at home illustrate acculturation.',
          ],
          nonExamples: [
            'Hinduism having over a billion adherents does not make it a universalizing religion; its deep ties to South Asian sacred geography and non-proselytizing tradition classify it as an ethnic religion.',
            'Acculturation is not full assimilation because acculturating groups preserve core heritage practices rather than losing distinct cultural identity.',
            'A regional dialect difference is not a separate language family; British and American English share the Germanic branch of the Indo-European family.',
          ],
          misconception: 'Students frequently equate large adherent numbers with universalizing religions; size alone does not determine category—whether a faith actively seeks converts across all ethnic backgrounds distinguishes universalizing from ethnic religions.',
          dataHeaders: ['Observation', 'Supports', 'Does not establish'],
          dataRows: [
            ['Over 90% of global adherents of Religion R live in one cultural hearth, and the faith does not conduct missionary conversion.', 'Religion R displays key traits of an ethnic religion.', 'That Religion R has few total followers worldwide.'],
            ['Second-generation immigrants speak English fluently at school while celebrating lunar festivals and speaking Vietnamese with grandparents.', 'Acculturation retaining heritage identity alongside host-society traits.', 'Complete cultural assimilation or erasure of heritage traditions.'],
            ['A rural indigenous language now has fewer than 800 fluent speakers, most aged over 60, prompting immersion preschools.', 'Language endangerment paired with active cultural revitalization efforts.', 'That globalization makes language preservation impossible.'],
          ],
          retrieval: [
            'Compare the typical diffusion patterns of universalizing and ethnic religions.',
            'Distinguish acculturation, assimilation, syncretism, and multiculturalism.',
            'Explain what an isogloss maps within a language region.',
          ],
          transfer: 'In Unit 3 synthesis prompts, trace how a language or religion spread from its hearth and then label the exact contact outcome—acculturation, assimilation, syncretism, or resistance—supported by the scenario.',
        },
        check: {
          prompt: 'Which outcome best illustrates cultural syncretism rather than complete assimilation?',
          choices: [
            'A minority community abandons its ancestral language, dress, and holidays within two generations to match the majority population',
            'Coastal communities blend West African rhythmic traditions with European liturgical hymns to create a new musical genre',
            'A national government bans minority-language newspapers to promote uniform civic identity',
            'Two neighboring linguistic groups maintain strict residential segregation with zero cultural exchange',
          ],
          answerIndex: 1,
          rationale: 'Syncretism merges elements from multiple cultural traditions to generate a new, distinct cultural form rather than erasing one tradition completely.',
        },
      },
    ],
  },

  // ==================== UNIT 4 ====================
  {
    unit: 4,
    summary: 'Political geography investigates how states claim territory, draw internal and international boundaries, share or centralize authority, and navigate forces of unity, fragmentation, and supranational cooperation.',
    objective: 'Analyze nations, states, territoriality, boundary formation, UNCLOS maritime zones, redistricting, governance forms, devolution, and centripetal-centrifugal forces.',
    takeaways: [
      'Keep political entities sharp: state (sovereign territory), nation (cultural group), nation-state, multinational state, multistate nation, stateless nation, and autonomous region.',
      'Trace boundaries by both creation stage (definition, delimitation, demarcation, administration) and genetic origin (antecedent, subsequent, consequent, superimposed, geometric, relic).',
      'Balance federal vs. unitary governance, devolutionary pressures, and supranational trade-offs between cooperation and sovereignty.',
    ],
    sections: [
      {
        heading: 'States, nations, sovereignty, and territoriality',
        topics: ['4.1', '4.2', '4.3'],
        content: 'A state is a political entity with permanent population, defined borders, sovereign government, and international recognition, whereas a nation is a group of people united by shared culture, history, and attachment to a homeland. When borders align closely with one nation (such as Japan or Iceland), geographers call it a nation-state; more commonly, countries are multinational states (Canada, Nigeria), nations span multiple states (multistate nations such as Koreans or Hungarians), or nations lack a sovereign state of their own (stateless nations such as Kurds or Palestinians). Historical processes—colonialism, imperialism, decolonization, the Berlin Conference, Cold War geopolitics, and self-determination—shaped the modern political map. Territoriality is the attempt to control people and resources by delimiting space, expressed through strategic choke points (such as the Strait of Hormuz or Panama Canal), shatterbelts caught between rival powers, and neocolonial economic dependencies.',
        keyTerms: ['sovereignty', 'nation-state', 'stateless nation', 'shatterbelt', 'choke point'],
        rich: {
          examples: [
            'The Kurds share language, history, and homeland identity across Turkey, Iraq, Iran, and Syria without an internationally recognized independent state, making them a stateless nation.',
            'The Strait of Malacca functions as a strategic maritime choke point because a huge share of East Asian trade and energy passes through its narrow waterway.',
            'Post-World War II decolonization across Africa and Asia invoked self-determination yet frequently inherited colonial borders that split ethnic groups.',
          ],
          nonExamples: [
            'The United States is not a strict nation-state; as a culturally diverse republic with indigenous nations and plural populations, it is a multinational state.',
            'A semi-autonomous region such as Scotland or Hong Kong exercises devolved local authority but does not hold full external state sovereignty.',
            'A shatterbelt is not merely a country with internal protests; it is a strategically contested region pressed by competing external great powers.',
          ],
          misconception: 'In everyday speech people use "nation" and "state" interchangeably, but in AP Human Geography a state is a legal-territorial unit with sovereignty while a nation is a cultural identity group—so every political classification depends on how those two overlap.',
          dataHeaders: ['Observation', 'Supports', 'Does not establish'],
          dataRows: [
            ['Over 97% of citizens in Island State J share one language, heritage, and national identity within sovereign borders.', 'State J closely approximates the nation-state model.', 'That State J has zero minority residents or internal political debates.'],
            ['Ethnic Group K forms a majority in border provinces of three neighboring states with no sovereign homeland.', 'Group K is a stateless nation distributed across multiple states.', 'That every member of Group K supports armed secession.'],
            ['Naval disruption in a 40-kilometer-wide strait spikes global oil shipping insurance rates.', 'The strait operates as a geopolitical choke point.', 'That littoral states control the high seas beyond UNCLOS zones.'],
          ],
          retrieval: [
            'Distinguish a multinational state, a multistate nation, and a stateless nation with one example each.',
            'Explain how colonialism and the principle of self-determination reshaped twentieth-century political maps.',
            'Define shatterbelt and choke point and explain their relevance to territoriality.',
          ],
          transfer: 'Before answering any Unit 4 political-entity question, draw a quick mental Venn diagram of cultural nation versus sovereign state borders to pick the exact classification.',
        },
        check: {
          prompt: 'A culturally distinct population of 12 million people shares a common language and historic mountain homeland split across three neighboring sovereign countries, none of which grants them independent statehood. Which political-geography term best describes this group?',
          choices: [
            'A compact nation-state with complete internal sovereignty',
            'A stateless nation spanning multiple national borders',
            'A supranational federation formed by economic treaty',
            'A relic boundary preserved as a historical monument',
          ],
          answerIndex: 1,
          rationale: 'A cultural group united by shared identity and homeland yet lacking an independent sovereign state of its own is classified as a stateless nation.',
        },
      },
      {
        heading: 'Political boundaries, maritime law, and redistricting',
        topics: ['4.4', '4.5', '4.6'],
        content: 'International boundaries evolve through four steps: definition (treaty wording), delimitation (drawing on maps), demarcation (physical markers or fences), and administration (border policing and customs). Geographers classify boundaries genetically: antecedent boundaries predate dense human settlement; subsequent boundaries evolve alongside cultural landscapes (consequent boundaries specifically accommodate religious or linguistic divides); superimposed boundaries are imposed by outside powers ignoring local cultural groups; geometric boundaries follow straight lines of latitude or longitude; and relic boundaries no longer function politically yet remain visible (such as the former Berlin Wall path). At sea, the United Nations Convention on the Law of the Sea (UNCLOS) grants coastal states a 12-nautical-mile Territorial Sea (full sovereignty), a 24-nautical-mile Contiguous Zone, and a 200-nautical-mile Exclusive Economic Zone (EEZ) for marine resource rights, using the median-line principle when coasts are closer than 400 nautical miles. Domestically, states draw internal voting districts following census reapportionment; gerrymandering manipulates district shapes via packing or cracking to advantage one political party or group.',
        keyTerms: ['superimposed boundary', 'relic boundary', 'UNCLOS Exclusive Economic Zone', 'reapportionment', 'gerrymandering'],
        rich: {
          examples: [
            'Colonial borders drawn at the 1884-85 Berlin Conference across African ethnic territories exemplify superimposed and often geometric boundaries.',
            'Under UNCLOS, a coastal state exercises exclusive fishing and offshore drilling rights up to 200 nautical miles inside its EEZ while foreign commercial ships retain innocent passage.',
            'Concentrating an opposing party’s voters into a single bizarrely shaped district so the ruling party wins four surrounding districts illustrates packing in gerrymandering.',
          ],
          nonExamples: [
            'Reapportionment and redistricting are distinct: reapportionment reallocates how many legislative seats each state receives after a census, while redistricting redraws the actual district boundary lines.',
            'An Exclusive Economic Zone is not full territorial sovereignty; foreign vessels and aircraft may transit an EEZ freely even though seabed and fishery resources belong to the coastal state.',
            'A relic boundary does not actively restrict passport crossings today; it leaves landscape traces such as differing road networks or architectural styles.',
          ],
          misconception: 'Gerrymandering does not always look like a sprawling dragon shape, and packing versus cracking work in opposite ways: packing concentrates opponents into a few super-majority seats to waste their votes, while cracking splits them across many districts so they lose narrowly everywhere.',
          dataHeaders: ['Observation', 'Supports', 'Does not establish'],
          dataRows: [
            ['A 19th-century treaty drew a straight border along 22 degrees north latitude cutting a pastoral tribe in half.', 'The border is both geometric and superimposed.', 'That the border was peacefully demarcated with local consent.'],
            ['Two island states sit 280 nautical miles apart and negotiate a shared mid-channel boundary for offshore gas.', 'UNCLOS applies the median-line principle where 200-nautical-mile EEZs overlap.', 'That either state may close the entire channel to international commercial navigation.'],
            ['Party A wins 51% of statewide votes yet captures 8 of 10 single-member congressional seats after redistricting.', 'Possible gerrymandering through packing and cracking or extreme geographic clustering of voters.', 'Illegal racial gerrymandering without examining district intent, compactness, and demographic data.'],
          ],
          retrieval: [
            'Name the four stages of boundary creation in order from treaty to daily enforcement.',
            'Compare the legal rights of a state in its 12-nm Territorial Sea versus its 200-nm EEZ.',
            'Explain how packing and cracking each alter election outcomes during redistricting.',
          ],
          transfer: 'For boundary questions, separate how the border was created (superimposed, consequent, geometric, relic) from what kind of dispute occurs (definitional, locational, operational, or allocational over shared resources).',
        },
        check: {
          prompt: 'Two coastal countries sit 260 nautical miles apart across a narrow sea rich in natural gas deposits beneath the seabed. Under UNCLOS, how are maritime resource rights between them normally determined?',
          choices: [
            'Both states lose all offshore resource claims because the sea is narrower than 400 nautical miles',
            'A median line equidistant between the two baselines divides their overlapping Exclusive Economic Zones',
            'The country with the larger navy receives a full 200-nautical-mile territorial sea across the channel',
            'The entire sea becomes open high seas available for unrestricted drilling by any landlocked country',
          ],
          answerIndex: 1,
          rationale: 'When two states are less than 400 nautical miles apart, their 200-nautical-mile EEZs overlap and UNCLOS calls for a negotiated equidistant median line.',
        },
      },
      {
        heading: 'Governance, devolution, supranationalism, and cohesion',
        topics: ['4.7', '4.8', '4.9', '4.10'],
        content: 'States organize internal power primarily as unitary states (central government holds supreme authority, common in smaller or more homogeneous countries such as France or Japan) or federal states (power is constitutionally shared between national and subnational governments, suited to large or culturally diverse countries such as Canada, India, or the United States). Devolution transfers powers from a central government to regional authorities in response to physical geography (mountains or islands), ethnic separatism, economic inequality, or terrorism; in extreme cases, devolution escalates to balkanization and state breakup. At the international scale, supranational organizations—such as the United Nations, European Union, African Union, NATO, ASEAN, and USMCA—pool economic, security, or environmental authority, offering trade and peace gains while challenging absolute national sovereignty. Across every scale, centripetal forces (shared civic identity, equitable infrastructure, inclusive institutions) unify a state, while centrifugal forces (ethnic exclusion, regional wealth gaps, weak transport links) strain cohesion.',
        keyTerms: ['unitary vs. federal state', 'devolution', 'supranationalism', 'centripetal force', 'centrifugal force'],
        rich: {
          examples: [
            'Spain granting autonomous parliaments and language protections to Catalonia and the Basque Country exemplifies devolution aimed at easing regional separatism.',
            'European Union member states adopting a common single market and shared customs rules illustrate economic supranationalism.',
            'A nationwide high-speed rail network linking peripheral provinces to the capital acts as a centripetal force strengthening economic and social integration.',
          ],
          nonExamples: [
            'Devolution does not always lead to full independence; it often preserves state unity by conceding regional self-governance in schooling, policing, or taxation.',
            'A single cultural trait such as religion is not automatically centripetal or centrifugal; it can act as a centripetal bond in a homogeneous state or a centrifugal fault line where rival sects feel excluded.',
            'Joining a supranational trade bloc does not abolish a member’s sovereignty completely, as members can negotiate opt-outs or legally withdraw.',
          ],
          misconception: 'Federalism and devolution are related but not identical: federalism embeds power-sharing permanently in a constitution, whereas devolution is a transfer of authority granted by a central parliament (often within a unitary state like the United Kingdom) that can theoretically be altered.',
          dataHeaders: ['Observation', 'Supports', 'Does not establish'],
          dataRows: [
            ['A mountainous island province with a distinct minority language and 30% lower wages demands its own regional assembly.', 'Physical isolation, ethnonationalism, and economic disparity combine as devolutionary pressures.', 'That granting regional autonomy will automatically trigger violent secession.'],
            ['Member states of a regional union eliminate internal tariffs and adopt common product safety standards.', 'Supranational economic integration trades some regulatory autonomy for market access.', 'That member states have merged into a single unitary country.'],
            ['Unequal funding leaves northern rural roads unpaved while southern urban corridors receive modern rail.', 'Spatial economic inequality acts as a centrifugal force.', 'That physical geography alone caused the political grievance.'],
          ],
          retrieval: [
            'Explain why large, multiethnic states often adopt federal systems while compact, homogeneous states often remain unitary.',
            'Identify four distinct drivers of devolution.',
            'Give one example of how the same factor (such as language or religion) can act as a centripetal force in one state and a centrifugal force in another.',
          ],
          transfer: 'When a political case describes tension inside a country, name the exact centrifugal driver, test whether federal power-sharing or devolution addresses it, and consider how supranational ties might amplify or stabilize the conflict.',
        },
        check: {
          prompt: 'Why might a geographically vast country with five distinct linguistic regions and uneven natural-resource wealth adopt a federal system of governance rather than a strictly unitary system?',
          choices: [
            'Federalism eliminates all subnational borders so every province follows identical local school curricula',
            'Sharing authority with regional governments addresses local cultural and economic needs while preserving unity',
            'Federal states are exempt from international maritime treaties and trade tariffs',
            'Unitary states are legally prohibited by the United Nations in countries with more than two languages',
          ],
          answerIndex: 1,
          rationale: 'Federal power-sharing accommodates regional linguistic and economic diversity by granting subnational autonomy, reducing centrifugal separatist pressure.',
        },
      },
    ],
  },

  // ==================== UNIT 5 ====================
  {
    unit: 5,
    summary: 'Agriculture links physical climate, historical innovation, land-survey patterns, and global commodity chains. Understanding farming practices, spatial land-use models like von Thunen, environmental externalities, and women’s agricultural roles illuminates how the world feeds itself.',
    objective: 'Analyze agricultural systems, rural settlement surveys, agricultural revolutions, von Thunen land-use rent, global supply chains, sustainability, and women in agriculture.',
    takeaways: [
      'Distinguish intensive from extensive farming and subsistence from commercial production using capital, labor, land area, and market orientation.',
      'Apply von Thunen’s bid-rent logic to transportation cost, perishability, and land rent while noting how refrigeration and global shipping modify its rings.',
      'Connect Green Revolution gains to trade-offs in groundwater depletion, chemical runoff, biodiversity loss, and uneven access for smallholder women farmers.',
    ],
    sections: [
      {
        heading: 'Agricultural systems, rural surveys, and revolutions',
        topics: ['5.1', '5.2', '5.3', '5.4', '5.5'],
        content: 'Agricultural practices adapt to climate and economic goals. Subsistence farming feeds the farmer’s household, while commercial farming produces for market sale; intensive agriculture applies high labor or capital per unit land (wet rice, market gardening, feedlots), whereas extensive agriculture uses lower inputs across vast tracts (shifting cultivation, pastoral nomadism, extensive ranching). Rural landscapes display clustered, dispersed, or linear settlement patterns alongside historical survey systems: metes and bounds (irregular parcels using physical landmarks), township and range (rectilinear U.S. grid squares), and long-lot systems (narrow strips fronting rivers or roads). Agriculture originated independently in hearths such as the Fertile Crescent, East Asia, Sub-Saharan Africa, and Mesoamerica during the First Agricultural Revolution, later spreading globally via the Columbian Exchange. The Second Agricultural Revolution paired mechanization, crop rotation, and enclosures with the Industrial Revolution, while the mid-twentieth-century Green Revolution introduced high-yield dwarf seed varieties, synthetic fertilizers, pesticides, and irrigation—dramatically boosting grain output in Asia and Latin America but raising environmental and equity costs.',
        keyTerms: ['intensive vs. extensive agriculture', 'township and range', 'Columbian Exchange', 'Second Agricultural Revolution', 'Green Revolution'],
        rich: {
          examples: [
            'Terraced wet-rice paddies in Southeast Asia exemplify intensive subsistence agriculture with heavy labor per hectare.',
            'Square one-mile road grids across Iowa and Kansas preserve the rectilinear U.S. township-and-range survey system.',
            'High-yield semi-dwarf wheat and rice varieties introduced in India and Mexico during the 1960s illustrate Green Revolution innovations.',
          ],
          nonExamples: [
            'Intensive agriculture is not synonymous with commercial agriculture; wet-rice farming can be intensive subsistence while cattle ranching in Wyoming is extensive commercial.',
            'Long-lot surveys do not produce square checkerboard fields; they create narrow parallel strips maximizing water or road frontage.',
            'The Green Revolution did not rely primarily on organic heirloom seeds; it depended heavily on hybrid/high-yield varieties paired with chemical fertilizers and irrigation.',
          ],
          misconception: 'Intensive versus extensive measures the AMOUNT OF LABOR OR CAPITAL APPLIED PER UNIT OF LAND, not whether the farm is rich or poor—so both peasant rice paddies and high-tech Dutch greenhouses are intensive, while both nomadic herding and vast Australian cattle stations are extensive.',
          dataHeaders: ['Observation', 'Supports', 'Does not establish'],
          dataRows: [
            ['Narrow rectangular farm parcels stretch back from the St. Lawrence River so every farm touches the riverbank.', 'Long-lot survey method providing equitable river transport and water access.', 'That the farms use modern mechanized center-pivot irrigation.'],
            ['Wheat output in Region P doubles after adopting hybrid seeds, synthetic nitrogen, and diesel tube-wells, while water tables drop 2 meters per year.', 'Green Revolution yield gains accompanied by groundwater depletion.', 'That Region P returned to shifting cultivation.'],
            ['Maize and potatoes spread from the Americas to Europe and Africa after 1500 while wheat and cattle moved westward.', 'Global crop diffusion through the Columbian Exchange.', 'That maize was first domesticated in Europe.'],
          ],
          retrieval: [
            'Classify market gardening, shifting cultivation, wet-rice farming, and cattle ranching along subsistence/commercial and intensive/extensive axes.',
            'Contrast metes and bounds, township and range, and long-lot rural survey systems.',
            'Identify two benefits and two unintended consequences of the Green Revolution.',
          ],
          transfer: 'When inspecting an agricultural map or satellite image, identify parcel geometry (survey system), climate zone, and input intensity before naming the farming system or revolution involved.',
        },
        check: {
          prompt: 'Aerial imagery of a rural valley in Quebec shows narrow, parallel rectangular farm plots extending perpendicularly away from a navigable river, with farmhouses lined along the riverside road. Which rural survey method produced this landscape?',
          choices: [
            'Township and range rectilinear grid survey',
            'Long-lot survey system',
            'Metes and bounds landmark survey',
            'Circular center-pivot cooperative zoning',
          ],
          answerIndex: 1,
          rationale: 'Long-lot surveys divide land into narrow strips fronting a river or road so every farmer retains access to water and transportation.',
        },
      },
      {
        heading: 'Production regions, agribusiness, von Thunen, and commodity chains',
        topics: ['5.6', '5.7', '5.8', '5.9'],
        content: 'Climate and market distance organize commercial farming into specialized regions such as Mediterranean agriculture (olives, grapes, citrus), mixed crop and livestock farming, dairy belts, commercial grain belts, and tropical plantation economies. Modern agribusiness integrates seed production, processing, cold-chain transport, and retail into vertically integrated commodity chains, leveraging economies of scale that lower per-unit costs while squeezing independent small farms. Johann Heinrich von Thunen’s 1826 model explains rural land use around an isolated market city through bid-rent theory: net rent equals yield times (market price minus production cost) minus transport cost over distance, placing perishable, high-transport-cost goods (dairy, market gardening) in Ring 1, heavy timber in Ring 2, extensive grains in Ring 3, and ranching in Ring 4. Today, refrigeration, interstate highways, and global container shipping stretch von Thunen’s rings to a planetary scale, linking low-latitude export monocultures to distant consumer markets and leaving export-dependent economies vulnerable to price shocks.',
        keyTerms: ['agribusiness', 'economies of scale', 'von Thunen model', 'commodity chain', 'monoculture'],
        rich: {
          examples: [
            'A poultry integrator owning hatcheries, feed mills, processing plants, and refrigerated trucks demonstrates a vertically integrated agribusiness commodity chain.',
            'Under von Thunen’s model, fresh berries and fluid milk outbid wheat near the central city because their perishability and transport cost per kilometer are steep.',
            'Export-oriented coffee or banana plantations in tropical developing states supplying supermarkets in North America and Europe illustrate globalized commodity dependence.',
          ],
          nonExamples: [
            'Von Thunen’s original model assumes an isotropic flat plain, single central market, and uniform transport cost in all directions; adding a navigable river stretches concentric rings into elongated corridors.',
            'High land rent near a city does not make cattle ranching profitable in Ring 1; extensive grazing cannot generate enough revenue per hectare to pay urban-edge land rent.',
            'Economies of scale do not mean small farms vanish everywhere; niche organic, community-supported agriculture (CSA), and specialty farmers survive through direct value-added marketing.',
          ],
          misconception: 'In von Thunen’s model, distance from the market matters because of BOTH perishability/transport cost AND land rent: bulky timber sat in Ring 2 in 1826 because hauling heavy logs by horse cart was extraordinarily expensive before railroads and fossil fuels.',
          dataHeaders: ['Observation', 'Supports', 'Does not establish'],
          dataRows: [
            ['Crop A earns $200/ha at the market with $10/ha/km transport cost; Crop B earns $120/ha with $2/ha/km transport cost.', 'Crop A outbids Crop B within 10 km of the market, while Crop B takes over beyond 10 km.', 'That Crop B generates higher gross revenue per hectare near downtown.'],
            ['A navigable river runs eastward from a von Thunen market city, cutting freight costs along its banks in half.', 'Concentric land-use rings elongate eastward along the low-cost river corridor.', 'That transport costs disappeared completely on land away from the river.'],
            ['A country earns 62% of its foreign exchange from exporting raw cocoa beans to overseas chocolate processors.', 'Commodity dependence where higher value-added processing occurs abroad.', 'That the country lacks arable soil for subsistence crops.'],
          ],
          retrieval: [
            'List the four concentric rings of von Thunen’s original model from closest to farthest from the market.',
            'Calculate net locational rent when yield is 10 tons/ha, price is $25/ton, cost is $10/ton, freight is $0.50/ton/km, and distance is 10 km.',
            'Explain how refrigerated shipping containers reshape von Thunen’s model at the global scale.',
          ],
          transfer: 'On any agricultural location prompt, compare transport cost per kilometer against land rent per hectare first, then check whether a river, highway, or cold-chain technology alters the classic concentric pattern.',
        },
        check: {
          prompt: 'According to von Thunen’s model, why is extensive livestock ranching located in the outermost agricultural ring farthest from the central market?',
          choices: [
            'Livestock require richer alluvial soils that only exist far from urban settlements',
            'Grazing needs broad low-rent land and animals ship more cheaply per hectare than produce',
            'Municipal zoning laws in 1826 strictly prohibited forest management outside Ring 1',
            'Consumers prefer meat produced farther from cities regardless of shipping expenses',
          ],
          answerIndex: 1,
          rationale: 'Extensive ranching needs large tracts of low-rent land and incurs lower per-hectare transport costs than perishable dairy or produce, placing it in the outer ring.',
        },
      },
      {
        heading: 'Agricultural consequences, food security, and women in farming',
        topics: ['5.10', '5.11', '5.12'],
        content: 'Intensive land modification reshapes physical environments through deforestation, wetland draining, terrace construction, irrigation-driven salinization, desertification from overgrazing, aquifer depletion, and fertilizer runoff causing aquatic eutrophication. Contemporary agriculture balances productivity against ecological and social challenges: biotechnology and genetically modified organisms (GMOs) raise yields and pest resistance yet spark debate over seed patents and biodiversity loss; urban farming, organic agriculture, fair-trade certification, value-added specialty crops, and local food movements offer alternatives, while food deserts limit fresh-produce access in low-income urban and rural neighborhoods. Globally, women make up a substantial share of the agricultural labor force—especially in subsistence farming across Sub-Saharan Africa and South Asia—yet frequently face barriers to land titles, formal credit, and agricultural extension services; closing that gender resource gap significantly boosts household food security and yields.',
        keyTerms: ['salinization', 'desertification', 'food desert', 'fair trade', 'women in agriculture'],
        rich: {
          examples: [
            'Evaporation of irrigation water in arid river basins leaves concentrated mineral salts in topsoil, illustrating soil salinization.',
            'Low-income urban census tracts located more than a mile from a full-service supermarket illustrate food deserts.',
            'Extending legal land ownership and microcredit to female smallholder farmers increases investment in soil conservation and child nutrition.',
          ],
          nonExamples: [
            'A food desert is not a physical arid biome; it is a socioeconomic access gap where affordable, nutritious fresh food is distant or absent.',
            'Fair-trade certification does not eliminate international trade; it sets minimum price floors and social-environmental standards for producers inside global supply chains.',
            'Soil salinization and desertification are distinct processes: salinization is salt buildup from evaporation of irrigation water, while desertification is dryland degradation toward desert-like conditions.',
          ],
          misconception: 'Many students assume women do little agricultural work in developing regions because official GDP figures undercount unpaid family farm labor; in reality women perform a major share of planting, weeding, harvesting, and food processing worldwide.',
          dataHeaders: ['Observation', 'Supports', 'Does not establish'],
          dataRows: [
            ['Irrigated cotton fields in an arid basin show white surface crusts and a 35% yield decline over ten years.', 'Evaporative soil salinization degrading farmland productivity.', 'That rainfall increased dramatically in the basin.'],
            ['Female farmers in Country Q grow 60% of household food yet hold only 14% of formal land deeds.', 'Gender disparities in legal land tenure limit women’s access to collateral and credit.', 'That female farmers are less skilled than male farmers.'],
            ['A low-income neighborhood has 12 convenience stores but no supermarket with fresh produce within 2 kilometers.', 'Spatial food-access inequity characteristic of an urban food desert.', 'That residents have zero interest in purchasing fresh vegetables.'],
          ],
          retrieval: [
            'Contrast soil salinization, eutrophication, and desertification as environmental impacts of farming.',
            'Explain how fair-trade, organic, and community-supported agriculture (CSA) movements differ from conventional monoculture.',
            'Describe two institutional barriers women farmers face and how removing them affects food security.',
          ],
          transfer: 'For Unit 5 policy and environmental prompts, link the farming practice directly to its physical mechanism (salt, runoff, groundwater, soil loss) or socioeconomic barrier (land title, credit, market access).',
        },
        check: {
          prompt: 'In an arid river basin, farmers flood fields heavily for two decades without subsurface drainage. High evaporation draws dissolved minerals to the surface, leaving crusty topsoil that stunts crop roots. Which environmental consequence has occurred?',
          choices: [
            'Terracing induced by steep alpine relief',
            'Soil salinization from heavy irrigation in dry climates',
            'Slash-and-burn regeneration of tropical rainforests',
            'Urban heat-island cooling from expanded tree canopies',
          ],
          answerIndex: 1,
          rationale: 'Heavy irrigation paired with high evaporation and poor drainage concentrates salts in the upper soil horizon, causing salinization.',
        },
      },
    ],
  },

  // ==================== UNIT 6 ====================
  {
    unit: 6,
    summary: 'Cities concentrate economic innovation, cultural exchange, and infrastructure while generating spatial sorting, housing inequality, and ecological footprints. Urban geography links global city hierarchies to internal neighborhood structure and sustainable metropolitan design.',
    objective: 'Analyze urbanization trends, world cities, rank-size and central place models, internal urban structure, density gradients, urban data, and sustainability challenges.',
    takeaways: [
      'Compare rank-size distribution, primate cities, gravity-model interaction, and Christaller’s central place thresholds and ranges.',
      'Contrast North American urban models (concentric zone, sector, multiple nuclei, galactic) with Latin American, Sub-Saharan African, and Southeast Asian city structures.',
      'Evaluate smart growth, transit-oriented development, gentrification, redlining legacies, and informal settlements using both quantitative census data and qualitative fieldwork.',
    ],
    sections: [
      {
        heading: 'Urbanization, megacities, world cities, and urban hierarchies',
        topics: ['6.1', '6.2', '6.3', '6.4'],
        content: 'Urbanization—the rising share of a population living in urban areas—reflects site and situation advantages, industrialization, transportation revolutions, and rural-to-urban migration. Today’s fastest urban growth occurs in developing regions, producing megacities (over 10 million residents) and metacities (over 20 million), alongside suburbanization, edge cities, exurbs, and boomburbs in mature economies. World cities (such as New York, London, and Tokyo) sit atop the global urban hierarchy as command-and-control nodes for finance, corporate headquarters, media, and producer services. Geographers analyze city-size systems using the rank-size rule (the nth-largest city holds roughly 1/n the population of the largest city) versus primate cities (one dominant metropolis more than twice the size of the second city), the gravity model (interaction scales directly with population product and inversely with squared distance), and Walter Christaller’s Central Place Theory, where threshold (minimum market size) and range (maximum travel distance) arrange hexagonal service hinterlands.',
        keyTerms: ['megacity', 'world city', 'rank-size rule', 'primate city', 'Central Place Theory'],
        rich: {
          examples: [
            'In a country following the rank-size rule with a largest city of 8 million people, the fourth-largest city is predicted to hold about 2 million residents.',
            'London, Tokyo, and New York anchor global capital flows and multinational law and banking networks as top-tier world cities.',
            'A specialized heart-surgery center requires a high threshold and commands a wide range compared with a neighborhood convenience store.',
          ],
          nonExamples: [
            'A megacity is not automatically a top-tier world city; population size alone defines a megacity, whereas global economic and financial command defines a world city.',
            'Suburbanization is not identical to rural-to-urban migration; suburbanization shifts urban residents outward from dense central cores to lower-density metropolitan rings.',
            'In Central Place Theory, range is NOT the minimum number of customers needed to stay open—that is threshold; range is the maximum distance consumers will travel for a good.',
          ],
          misconception: 'Students often swap threshold and range in Central Place Theory: threshold is a population/demand minimum (how many customers a business needs), whereas range is a spatial distance maximum (how far customers are willing to travel).',
          dataHeaders: ['Observation', 'Supports', 'Does not establish'],
          dataRows: [
            ['Country Z’s capital has 9.6 million people while its second-largest city has 1.4 million people.', 'Country Z exhibits a primate city urban hierarchy.', 'That Country Z is guaranteed to have a low GDP per capita (France and the UK also show primate dominance).'],
            ['City Pair 1 has populations 40k and 30k separated by 10 km; Pair 2 has 40k and 60k separated by 20 km.', 'Gravity model scores are 12 vs. 6, predicting twice as much spatial interaction in Pair 1.', 'The exact mode of transportation commuters prefer.'],
            ['A town supports five gas stations and two pharmacies but zero international airports or symphony halls.', 'Low-order services have small thresholds while high-order services require larger metropolitan thresholds.', 'That residents never travel to a higher-order city for specialized services.'],
          ],
          retrieval: [
            'Distinguish megacities, edge cities, and world cities.',
            'Apply the rank-size rule to estimate the population of the fifth-largest city when the largest holds 5 million residents.',
            'Contrast threshold and range in Christaller’s Central Place Theory.',
          ],
          transfer: 'For urban-hierarchy items, check whether the prompt asks about global economic connectivity (world cities), national size balance (rank-size vs. primate), pairwise flow strength (gravity model), or service spacing (central place).',
        },
        check: {
          prompt: 'In a region modeled by Central Place Theory, a specialty neurosurgery hospital exists only in the metropolitan capital, whereas grocery stores appear in every small town. Which explanation accurately uses Central Place concepts?',
          choices: [
            'Grocery stores have a higher threshold and wider range than specialized hospitals',
            'Specialized hospitals need larger thresholds and draw patients across wider ranges than groceries',
            'Small towns violate the rank-size rule whenever they lack a primate hospital',
            'Grocery stores operate only inside world cities with more than 10 million residents',
          ],
          answerIndex: 1,
          rationale: 'High-order services like neurosurgery require a large customer threshold to stay viable and command a long travel range, whereas low-order groceries have small thresholds and short ranges.',
        },
      },
      {
        heading: 'Internal urban models, density, infrastructure, and urban data',
        topics: ['6.5', '6.6', '6.7', '6.9'],
        content: 'Internal city structure reflects bid-rent competition, transportation history, and cultural context. Classic North American models include Burgess’s Concentric Zone Model (rings radiating from the CBD), Hoyt’s Sector Model (wedges extending along transit corridors), Harris and Ullman’s Multiple Nuclei Model (specialized nodes such as airports and universities), and the Galactic (Peripheral) City Model (ring highways and edge cities). Non-Western models highlight distinct legacies: the Griffin-Ford Latin American City Model features a commercial spine and elite mall corridor contrasted with peripheral squatter settlements (periferico/favelas); the Sub-Saharan African City Model often displays three CBDs (colonial, traditional market, periodic market); and the McGee Southeast Asian City Model centers on an old colonial port zone with alien commercial zones and mixed land use. Residential density generally declines along a density gradient away from the CBD, shaped by zoning, infill development, and infrastructure networks (transit, water, power, broadband). Planners evaluate urban change by combining quantitative census-tract data with qualitative field surveys and resident interviews.',
        keyTerms: ['bid-rent theory', 'Concentric Zone vs. Sector Model', 'Griffin-Ford Latin American model', 'density gradient', 'infrastructure'],
        rich: {
          examples: [
            'Skyscrapers clustering in a central business district where land prices per square meter peak demonstrate bid-rent theory.',
            'In the Griffin-Ford Latin American City Model, high-income residential sectors flank a manicured commercial spine leading to an elite mall, while informal squatter settlements occupy the outer periphery.',
            'Combining census-tract median rent statistics with resident interviews captures both measurable displacement rates and lived neighborhood impacts.',
          ],
          nonExamples: [
            'The highest-income neighborhoods in the Latin American City Model do not sit strictly at the distant rural edge as in Burgess’s model; wealth concentrates along the central spine and inner elite zone.',
            'Infrastructure is not limited to highways; water mains, sewage treatment, electric grids, public transit, and fiber broadband are all critical urban infrastructure.',
            'Quantitative census data alone cannot fully capture informal-economy earnings or residents’ qualitative sense of community belonging.',
          ],
          misconception: 'Unlike Burgess’s North American model where higher-income households move outward to large-lot suburbs, many Latin American and developing-world cities place affluent residences along a central amenity spine while low-income informal settlements expand on the poorly serviced outer periphery.',
          dataHeaders: ['Observation', 'Supports', 'Does not establish'],
          dataRows: [
            ['A city displays affluent residences radiating out from downtown in one wedge along a commuter rail line and industrial warehouses along a freight corridor.', 'Hoyt’s Sector Model driven by transportation corridors.', 'That every neighborhood inside the city has identical income levels.'],
            ['In a rapidly growing city, 35% of residents live in self-built peripheral settlements lacking municipal piped water.', 'Infrastructure lag and informal housing typical of rapid developing-world urbanization.', 'That residents in informal settlements contribute no economic labor to the city.'],
            ['Census tract data show median household income rising 48% in five years while long-term renter share falls sharply.', 'Quantitative evidence consistent with rapid neighborhood gentrification.', 'The exact personal experiences of displaced families without qualitative interviews.'],
          ],
          retrieval: [
            'Compare how the Concentric Zone, Sector, and Multiple Nuclei models explain where industry and housing locate.',
            'Contrast residential wealth patterns in Burgess’s model versus the Griffin-Ford Latin American City Model.',
            'Explain why urban planners pair quantitative census-tract data with qualitative fieldwork.',
          ],
          transfer: 'When shown an urban map or diagram, check the CBD layout, transport corridors, and location of lowest-income housing first to identify which regional urban model applies.',
        },
        check: {
          prompt: 'Which spatial feature distinguishes the Griffin-Ford Latin American City Model from Burgess’s Concentric Zone Model of North American cities?',
          choices: [
            'The complete absence of any central business district or commercial core',
            'An elite commercial spine radiating from the core alongside peripheral low-income squatter zones',
            'Three separate central business districts composed of colonial, traditional, and periodic markets',
            'Uniform single-family detached suburbs surrounding an abandoned port zone',
          ],
          answerIndex: 1,
          rationale: 'The Griffin-Ford model pairs a central CBD and elite commercial spine with lower-income disamenity and peripheral squatter zones, reversing Burgess’s outer-affluence pattern.',
        },
      },
      {
        heading: 'Urban sustainability, gentrification, and metropolitan challenges',
        topics: ['6.8', '6.10', '6.11'],
        content: 'Rapid metropolitan growth creates interconnected social and environmental challenges. Low-density urban sprawl consumes farmland, lengthens commutes, and raises per-capita emissions, whereas urban sustainability strategies—including New Urbanism, mixed-use zoning, transit-oriented development (TOD), greenbelts, urban growth boundaries, and brownfield remediation—promote walkable, compact, lower-carbon cities. Social challenges reflect historical and ongoing spatial inequality: past redlining and discriminatory lending restricted home equity in minority neighborhoods, contributing to persistent racial wealth gaps, food deserts, and environmental injustice. Conversely, reinvestment in older central neighborhoods drives gentrification—upgrading housing stock and municipal tax bases while raising rents and displacing lower-income residents. Developing cities also confront squatter settlements (favelas, barrios, bustees) with insecure land tenure, while all cities face urban heat islands, stormwater runoff, waste management, and fragmented municipal governance across metropolitan regions.',
        keyTerms: ['New Urbanism', 'greenbelt', 'redlining', 'gentrification', 'brownfield remediation'],
        rich: {
          examples: [
            'Rebuilding a former rail yard with apartments above ground-floor shops directly next to a light-rail station illustrates mixed-use, transit-oriented development.',
            'Cleaning contaminated industrial soil on an abandoned factory lot to build a public park and housing demonstrates brownfield remediation.',
            'Historically redlined neighborhoods today often exhibit fewer street trees and hotter summer surface temperatures—an intersection of redlining legacies and the urban heat island effect.',
          ],
          nonExamples: [
            'A greenbelt does not guarantee lower housing prices; by restricting outward developable land without sufficient infill housing supply, it can push housing prices upward.',
            'Gentrification is not purely beneficial or purely destructive; it expands tax revenues and repairs infrastructure while creating displacement pressure for low-income renters.',
            'Squatter settlements are not empty slums devoid of commerce; they often house active informal economies, micro-enterprises, and tight social networks despite lacking formal titles.',
          ],
          misconception: 'Students sometimes view sustainability policies like urban growth boundaries or New Urbanism as free of trade-offs; in reality, restricting outward sprawl without expanding affordable infill supply can raise rents and intensify gentrification.',
          dataHeaders: ['Observation', 'Supports', 'Does not establish'],
          dataRows: [
            ['A city adopts an urban growth boundary and invests in rail corridors, while outer-ring home prices climb 32%.', 'Growth boundaries curb outward sprawl but can tighten housing affordability without denser infill.', 'That urban growth boundaries increase average commuting distances.'],
            ['Property values and coffee-shop permits surge in an older inner-ring district as long-term low-income renters move to distant suburbs.', 'Gentrification producing reinvestment alongside residential displacement.', 'That every long-term homeowner opposed neighborhood infrastructure upgrades.'],
            ['Paved downtown districts measure 4.5 degrees Celsius warmer at night than surrounding forested watersheds.', 'Urban heat island effect intensified by dark impervious surfaces and waste heat.', 'That rural areas experience zero climate warming.'],
          ],
          retrieval: [
            'Explain how mixed-use zoning, transit-oriented development, and greenbelts reduce automobile dependence.',
            'Identify one economic benefit and one social cost associated with gentrification.',
            'Describe how historical redlining connects to contemporary environmental and housing disparities.',
          ],
          transfer: 'On urban policy prompts, evaluate both intended sustainability or economic goals AND secondary equity trade-offs (housing affordability, displacement, or municipal tax-base fragmentation).',
        },
        check: {
          prompt: 'A metropolitan government prohibits suburban subdivisions beyond a designated ring of preserved parkland and farmland while rezoning inner rail stations for five-story mixed-use apartments. Which pair of urban planning strategies is being applied?',
          choices: [
            'Redlining and exclusionary single-family zoning',
            'Greenbelt growth boundary paired with transit-oriented infill',
            'Blockbusting paired with industrial brownfield abandonment',
            'Leapfrog sprawl paired with highway-only edge-city expansion',
          ],
          answerIndex: 1,
          rationale: 'Preserving a surrounding non-developable ring defines a greenbelt/urban growth boundary, while building mixed-use density around rail stations implements transit-oriented infill.',
        },
      },
    ],
  },

  // ==================== UNIT 7 ====================
  {
    unit: 7,
    summary: 'Industrialization and global economic integration transformed where goods are made, how development is measured, and how trade reshapes labor, gender roles, and environmental sustainability across core, semi-periphery, and periphery countries.',
    objective: 'Analyze industrialization, economic sectors, Weber’s location theory, development indicators, gender equity, development theories, global trade restructuring, and sustainable development.',
    takeaways: [
      'Apply Weber’s Least Cost Theory by comparing bulk-reducing (raw-material-oriented) and bulk-gaining (market-oriented) industries alongside labor and agglomeration economies.',
      'Combine economic measures (GDP/GNI per capita, formal vs. informal sector) with social and gender composite indexes (HDI, GII) to evaluate development.',
      'Connect Rostow’s modernization stages, Wallerstein’s world-systems core-periphery structure, comparative advantage, global offshoring, and UN Sustainable Development Goals.',
    ],
    sections: [
      {
        heading: 'Industrialization, economic sectors, and industrial location',
        topics: ['7.1', '7.2'],
        content: 'Beginning in eighteenth-century Britain near coal deposits, iron ore, navigable waterways, and colonial capital networks, the Industrial Revolution mechanized manufacturing and diffused across Western Europe, North America, Russia, and Japan. Economies divide into five sectors: primary (resource extraction and agriculture), secondary (manufacturing and construction), tertiary (retail, transport, and services), quaternary (information processing, finance, and research), and quinary (top-level executive and policy decision-making). Alfred Weber’s Least Cost Theory predicts that factories minimize transportation, labor, and agglomeration costs: bulk-reducing (weight-losing) industries such as copper smelting or paper mills locate near raw materials, whereas bulk-gaining (weight-gaining) industries such as beverage bottling or automotive assembly locate near markets. Break-of-bulk points (ports, rail hubs) minimize transshipment costs, while just-in-time delivery, containerization, and specialized labor clusters reinforce industrial agglomeration.',
        keyTerms: ['economic sectors', 'Weber Least Cost Theory', 'bulk-reducing vs. bulk-gaining', 'break-of-bulk point', 'agglomeration'],
        rich: {
          examples: [
            'A copper smelter built beside an open-pit mine because raw ore is far heavier than refined copper exemplifies a bulk-reducing industry.',
            'Soft-drink bottling plants located near major metropolitan areas because water adds heavy weight to concentrated syrup exemplify a bulk-gaining industry.',
            'Software firms clustering in Silicon Valley or Bengaluru to share specialized engineers, venture capital, and suppliers illustrate agglomeration economies.',
          ],
          nonExamples: [
            'A bulk-gaining industry does not locate near raw materials; shipping heavy finished goods long distances raises transport costs, pulling plants toward consumers.',
            'High tertiary-sector employment does not mean a country has zero manufacturing output; automated factories can maintain high industrial value with a smaller share of total workers.',
            'Deglomeration occurs when congestion, high land rents, and wage inflation outweigh clustering benefits, pushing firms away from overcrowded hubs.',
          ],
          misconception: 'Students often reverse Weber’s rule: if raw materials are heavier than the final product (bulk-reducing, material index > 1), locate near RAW MATERIALS; if the finished product is heavier or bulkier than the inputs (bulk-gaining, material index < 1), locate near the MARKET.',
          dataHeaders: ['Observation', 'Supports', 'Does not establish'],
          dataRows: [
            ['Producing 1 ton of steel requires 2.5 tons of iron ore and coal combined.', 'Bulk-reducing production pulls mills toward raw-material sources or break-of-bulk ports.', 'That labor costs or environmental regulations have zero influence on site choice.'],
            ['Region T has 18% of its workforce in biotech compared with 6% nationally (Location Quotient = 3.0).', 'Strong regional specialization and likely agglomeration in biotechnology.', 'That biotechnology employs a majority of all workers in Region T.'],
            ['An automaker locates component suppliers within 40 km of an assembly plant to receive parts hourly.', 'Just-in-time delivery reducing warehouse inventory costs through local clustering.', 'That the automaker uses zero imported raw materials.'],
          ],
          retrieval: [
            'Classify mining, semiconductor assembly, banking, software research, and corporate CEO governance into the five economic sectors.',
            'Explain Weber’s Least Cost Theory prediction for a bulk-reducing versus a bulk-gaining industry.',
            'Define break-of-bulk point and give one example of how containerization affects port locations.',
          ],
          transfer: 'On any industrial-location prompt, compare input weight versus finished-product weight first, then weigh transport savings against labor wage gaps and agglomeration benefits.',
        },
        check: {
          prompt: 'A beverage manufacturer combines small drums of concentrated flavor syrup with abundant local water to ship heavy cases of bottled drinks to grocery chains. Under Alfred Weber’s Least Cost Theory, where should the bottling plant locate?',
          choices: [
            'Immediately beside the distant syrup refinery to minimize water transport',
            'Near major urban consumer markets because the process is bulk-gaining',
            'In a remote highland watershed far from highways and rail lines',
            'Strictly inside a primary-sector agricultural plantation zone',
          ],
          answerIndex: 1,
          rationale: 'Adding water makes the finished bottled beverage much heavier and bulkier than the shipped syrup, so minimizing transport cost favors locating near consumer markets.',
        },
      },
      {
        heading: 'Development measures, gender equity, and development theories',
        topics: ['7.3', '7.4', '7.5'],
        content: 'Measuring development requires combining economic indicators—GDP, GNP, GNI per capita, formal versus informal sector shares, and income distribution—with social indicators such as literacy, life expectancy, fertility, and infant mortality. Composite measures include the Human Development Index (HDI: GNI per capita, life expectancy, and expected/mean years of schooling) and the Gender Inequality Index (GII: reproductive health, empowerment in parliament/education, and labor-force participation). Expanding women’s education, healthcare, formal employment, and access to microloans directly accelerates household income and demographic transition. Two classic frameworks debate why countries develop unevenly: Walt Rostow’s five-stage Modernization Model portrays linear progression from traditional society through takeoff to high mass consumption, whereas Immanuel Wallerstein’s World-Systems Theory divides the global economy into Core (high-skill, capital-intensive), Semi-Periphery (industrializing intermediary), and Periphery (raw-material and low-wage export) regions shaped by historical dependency and unequal trade.',
        keyTerms: ['Human Development Index (HDI)', 'Gender Inequality Index (GII)', 'microloan', 'Rostow Stages of Growth', 'Wallerstein World-Systems Theory'],
        rich: {
          examples: [
            'Two countries with similar GNI per capita can have noticeably different HDI scores if one invests much more heavily in public healthcare and secondary schooling.',
            'Grameen-style microloans extending small working-capital loans to rural women entrepreneurs help build household assets and local enterprises.',
            'Exporting raw lithium ore from a periphery country to battery factories in a semi-periphery state for luxury electric vehicles designed in a core country illustrates Wallerstein’s three-tier hierarchy.',
          ],
          nonExamples: [
            'A higher Gender Inequality Index (GII) score does NOT mean greater gender equality; GII ranges from 0 (perfect equality) to 1 (complete inequality), so LOWER GII indicates greater equality.',
            'GDP per capita alone does not measure income distribution or informal-sector livelihoods; a resource-rich country with extreme inequality can show high GDP per capita alongside widespread poverty.',
            'Wallerstein’s World-Systems Theory does not assume every periphery state follows the same isolated internal ladder as Rostow’s model; it emphasizes structural interdependence across the global system.',
          ],
          misconception: 'Watch the direction of indexes: higher HDI (closer to 1.0) means HIGHER development, whereas lower GII (closer to 0.0) means GREATER gender equality—reversing the GII scale is one of the most common AP Human Geography errors.',
          dataHeaders: ['Observation', 'Supports', 'Does not establish'],
          dataRows: [
            ['Country A has HDI = 0.91 and GII = 0.07; Country B has HDI = 0.62 and GII = 0.49.', 'Country A combines high human development with low measured gender inequality compared with Country B.', 'That women in Country A face zero wage gaps or occupational barriers.'],
            ['Country C relies on raw mineral exports while importing finished machinery and software from wealthier partners.', 'Periphery position in Wallerstein’s World-Systems framework and commodity dependence.', 'That Country C can never diversify into semi-periphery manufacturing.'],
            ['Informal street vendors and unlicensed workshops account for 55% of urban jobs in Country D.', 'Official GDP figures likely understate actual economic activity while workers lack formal legal protections.', 'That Country D’s urban residents are economically idle.'],
          ],
          retrieval: [
            'Name the three components combined in the Human Development Index (HDI).',
            'Explain why a lower Gender Inequality Index (GII) reflects stronger gender equity.',
            'Contrast Rostow’s Stages of Growth with Wallerstein’s World-Systems Theory on why global inequality persists.',
          ],
          transfer: 'When evaluating a development data table, inspect economic, social, and gender indicators together, double-check whether higher or lower values are favorable (HDI vs. GII/IMR), and note what national averages conceal.',
        },
        check: {
          prompt: 'Country X reports a Human Development Index (HDI) of 0.89 and a Gender Inequality Index (GII) of 0.09, while Country Y reports an HDI of 0.58 and a GII of 0.54. Which interpretation is accurate?',
          choices: [
            'Country Y has greater gender equality than Country X because its GII value is closer to 1.0',
            'Country X shows stronger composite well-being and greater gender parity than Country Y',
            'Both countries have identical schooling and life expectancy because both indexes lie between 0 and 1',
            'Country X must rely primarily on subsistence farming because its GII is low',
          ],
          answerIndex: 1,
          rationale: 'Higher HDI (closer to 1) indicates stronger income, health, and education outcomes, while lower GII (closer to 0) indicates less gender inequality.',
        },
      },
      {
        heading: 'Global trade, economic restructuring, and sustainable development',
        topics: ['7.6', '7.7', '7.8'],
        content: 'International trade reflects comparative advantage and complementarity—countries specialize in goods they produce at lower opportunity cost and exchange through trade agreements (such as the WTO, EU, USMCA, and Mercosur) under neoliberal policies emphasizing tariff reduction and foreign direct investment. Globalization reshaped the international division of labor through post-Fordist flexible production, outsourcing, offshoring to Special Economic Zones (SEZs), Export Processing Zones (EPZs), and Mexican maquiladoras, and multiplier effects around growth poles and technopoles. While manufacturing expanded in newly industrializing semi-periphery economies, older core industrial belts experienced deindustrialization and shifted toward quaternary services. Finally, sustainable development—framed globally by the United Nations Sustainable Development Goals (SDGs)—seeks to meet present human needs without depleting ecosystems for future generations, balancing economic growth with renewable energy, circular resource use, ecotourism, and climate resilience.',
        keyTerms: ['comparative advantage', 'Special Economic Zone (SEZ)', 'post-Fordism', 'deindustrialization', 'ecotourism'],
        rich: {
          examples: [
            'China’s coastal Special Economic Zones (such as Shenzhen) attracting foreign electronics factories with tax incentives and streamlined customs illustrate export-oriented industrialization.',
            'A former steel-mill city losing manufacturing jobs while investing in university hospitals and data analytics firms illustrates deindustrialization and post-industrial restructuring.',
            'Community-managed rainforest lodges in Costa Rica funding conservation and local guide wages exemplify ecotourism aligned with sustainable development.',
          ],
          nonExamples: [
            'Comparative advantage does not require a country to have the lowest absolute cost in every good; trade remains mutually beneficial when each partner specializes in its lowest opportunity-cost good.',
            'Post-Fordist production does not rely on rigid, single-location mass assembly lines making one uniform product; it uses flexible, globally networked supply chains and rapid model customization.',
            'Ecotourism is not identical to mass resort tourism; true ecotourism minimizes ecological impact, supports conservation, and keeps revenue in local communities.',
          ],
          misconception: 'Deindustrialization in core economies does not mean total industrial output collapses to zero; rather, manufacturing’s SHARE of employment falls steeply due to both offshoring and automation while high-tech services expand.',
          dataHeaders: ['Observation', 'Supports', 'Does not establish'],
          dataRows: [
            ['A coastal zone offers duty-free component imports, tax holidays, and dedicated container ports to foreign electronics firms.', 'Export Processing Zone / Special Economic Zone policy targeting foreign direct investment.', 'That wage gains automatically spread evenly to remote inland provinces.'],
            ['Manufacturing employment in Region R fell from 34% in 1975 to 11% in 2025 while healthcare and software jobs doubled.', 'Deindustrialization paired with transition toward tertiary and quaternary sectors.', 'That every displaced factory worker effortlessly moved into high-paid software jobs.'],
            ['A coastal park caps daily visitor numbers, uses solar microgrids, and directs 70% of lodge revenue to local conservation and schools.', 'Sustainable ecotourism balancing economic livelihood with ecological stewardship.', 'That tourism alone can replace all public infrastructure funding nationally.'],
          ],
          retrieval: [
            'Explain how comparative advantage and complementarity encourage international trade.',
            'Compare Fordist mass production with post-Fordist flexible global production.',
            'Describe how SEZs/EPZs, growth poles, and ecotourism represent different economic development strategies.',
          ],
          transfer: 'In global-economy prompts, trace how a policy or corporate shift affects BOTH the core region (deindustrialization, consumer prices, quaternary clustering) AND the semi-periphery/periphery region (jobs, FDI, wages, environmental externalities).',
        },
        check: {
          prompt: 'Why do governments establish Special Economic Zones (SEZs) and Export Processing Zones (EPZs) along major ports or border corridors?',
          choices: [
            'To ban foreign direct investment and isolate domestic farmers from global commodity chains',
            'To attract foreign manufacturing and outbound trade via tax incentives, low tariffs, and infrastructure',
            'To require every factory inside the zone to produce exclusively for local subsistence consumption',
            'To replace quaternary research parks with pre-industrial cottage weaving workshops',
          ],
          answerIndex: 1,
          rationale: 'SEZs and EPZs offer tax breaks, duty-free inputs, and port connectivity to draw foreign direct investment and boost export manufacturing.',
        },
      },
    ],
  },
]);

module.exports = { APHG_CHAPTER_LESSONS };
