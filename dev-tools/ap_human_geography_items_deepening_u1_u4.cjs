#!/usr/bin/env node
'use strict';

// Additive deepening module for AP Human Geography — Units 1-4 (+80 original items).
// Unit 1: +18 (1.1-1.7 -> 40 total), Unit 2: +22 (2.1-2.12 -> 58 total),
// Unit 3: +20 (3.1-3.8 -> 50 total), Unit 4: +20 (4.1-4.10 -> 50 total).
// Includes 8 programmatically verified quantitative math items registered in qa_ap_human_geography_foundation.cjs.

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

const ITEMS_DEEPENING_U1_U4 = Object.freeze([
  // ==================== UNIT 1: THINKING GEOGRAPHICALLY (+18 items -> 40 total) ====================
  item(
    1, '1.1', 'SK3',
    'On a 1:100,000 watershed planning map, a meandering creek channel measures exactly 8.5 centimeters from headwaters to confluence. What real-world channel length does this represent?',
    '8.5 kilometers along the watershed channel',
    [
      '0.85 kilometers along the watershed channel',
      '85.0 kilometers along the watershed channel',
      '17.0 kilometers along the watershed channel',
    ],
    'At a 1:100,000 representative fraction, each centimeter on the sheet equals 100,000 centimeters or exactly 1.0 kilometer on the ground, so 8.5 centimeters converts directly to 8.5 kilometers.',
    [
      '0.85 kilometers misplaces the decimal point by dividing centimeters by one million instead of one hundred thousand.',
      '85.0 kilometers overstates the creek length tenfold, which would match a smaller-scale 1:1,000,000 regional map.',
      '17.0 kilometers doubles the ground distance as though the representative fraction were 1:200,000 rather than 1:100,000.',
    ],
    { cognitiveProcess: 'calculate', difficulty: 'moderate', mathCheckId: 'math-u1-scale-3' }
  ),
  item(
    1, '1.1', 'SK4',
    'A meteorologist draws smooth curved lines across a regional weather chart so every point along a given curve shares identical barometric air pressure. Which thematic map format is displayed?',
    'An isoline map linking locations of equal continuous values',
    [
      'A dot-density map placing one point per ten thousand residents',
      'A proportional-symbol map scaling circles by city airport volume',
      'A choropleth map shading discrete counties by median income',
    ],
    'Isoline (isopleth) maps—such as contour elevation maps, isotherms, and isobars—connect locations sharing identical values of a continuously varying geographic phenomenon across space.',
    [
      'Dot-density maps represent discrete counts using uniform dots scattered inside enumeration units rather than continuous curves.',
      'Proportional-symbol maps resize point icons such as circles or squares to compare totals at discrete cities or hubs.',
      'Choropleth maps shade bounded administrative polygons in graduated hues rather than tracing smooth equal-value contours.',
    ],
    { cognitiveProcess: 'identify', difficulty: 'foundational' }
  ),
  item(
    1, '1.1', 'SK1',
    'Why does a large-scale city parcel map (1:5,000) reveal individual building footprints and crosswalks, whereas a small-scale continental map (1:25,000,000) omits local streets altogether?',
    'Larger representative fractions zoom in closely on smaller areas with high spatial detail',
    [
      'Small-scale maps always use satellite radar that hides roads beneath cloud layers',
      'Large-scale maps cover entire hemispheres while deleting minor urban landmarks',
      'Cartographers legally forbid showing street grids on any map with a metric ratio',
    ],
    'Cartographic scale is a ratio: 1/5,000 is mathematically much larger than 1/25,000,000, meaning large-scale maps depict small geographic extents in fine detail while small-scale maps generalize broad areas.',
    [
      'Map generalization stems from scale resolution limits rather than radar interference from atmospheric cloud cover.',
      'Covering an entire hemisphere requires a very small representative fraction rather than a large-scale parcel sheet.',
      'Metric ratios appear on both city parcel maps and continental atlases with no legal prohibition on street lines.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    1, '1.2', 'SK2',
    'How do urban foresters combine airborne remote sensing imagery with a Geographic Information System (GIS) to target heat-mitigation tree planting?',
    'They overlay thermal satellite layers with census income and canopy data to locate hot, low-shade blocks',
    [
      'They replace all ground tree inventories with hand-drawn mental maps collected from tourists',
      'They rely strictly on GPS coordinates without storing demographic or environmental attributes',
      'They erase census tract borders so every neighborhood receives identical sapling shipments',
    ],
    'Remote sensing captures overhead thermal and vegetation reflectance across wide areas, and GIS stacks those raster layers against demographic polygons to pinpoint priority urban heat islands.',
    [
      'Tourist mental maps capture subjective wayfinding impressions rather than calibrated surface temperature and canopy metrics.',
      'GPS provides precise point positioning, whereas GIS integrates layered spatial attributes for multi-variable site analysis.',
      'Effective urban forestry uses tract-level data to target underserved hot corridors instead of distributing trees uniformly.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'moderate' }
  ),
  item(
    1, '1.2', 'SK4',
    'Why do municipal planners supplement quantitative census tables with qualitative field observations, resident interviews, and landscape photography when redesigning a public plaza?',
    'Qualitative sources reveal lived attachment, safety perceptions, and informal uses numbers miss',
    [
      'Qualitative interviews mathematically eliminate sampling error in national population censuses',
      'Census counts forbid measuring age, income, or household size inside downtown districts',
      'Landscape photographs automatically generate exact property-tax valuations without appraisals',
    ],
    'Quantitative statistics show who lives nearby, whereas qualitative ethnographic narratives and visual field notes illuminate sense of place, informal gathering norms, and accessibility barriers.',
    [
      'Qualitative fieldwork enriches contextual interpretation rather than mathematically removing census sampling variance.',
      'Decennial censuses routinely report downtown age structure, household income, and tenure patterns in numerical tables.',
      'Photographs document physical conditions visually but cannot substitute for formal parcel market-value assessments.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),
  item(
    1, '1.3', 'SK3',
    'A regional retail chain analyzes GIS drive-time rings, competitor locations, and household spending layers before choosing between two suburban highway exits. What geographic capability does this illustrate?',
    'Geospatial site-selection analysis guiding private commercial investment decisions',
    [
      'Boundary delimitation establishing sovereign international maritime Exclusive Economic Zones',
      'Historical toponym classification tracing colonial street-naming traditions over centuries',
      'Environmental determinism proving climate solely controls corporate retail revenue',
    ],
    'Businesses apply GIS spatial overlays of demographics, commuter traffic, and competitor footprints to optimize store siting, delivery logistics, and market-area forecasting.',
    [
      'Exclusive Economic Zones govern sovereign ocean resources under international law rather than suburban retail siting.',
      'Toponym analysis studies the cultural origins of place names rather than modeling consumer drive-time catchments.',
      'Site-selection modeling evaluates human transport and socioeconomic patterns rather than asserting rigid climatic determinism.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'foundational' }
  ),
  item(
    1, '1.3', 'SK2',
    'Why can a choropleth map shaded by raw county totals—such as total emergency-room visits—mislead policymakers compared with a rate-normalized choropleth?',
    'Populous counties appear darkest solely from large population size rather than higher per-capita risk',
    [
      'Raw county counts automatically convert choropleth maps into interrupted sinusoidal projections',
      'Normalizing counts per 10,000 residents hides high-incidence hotspots inside sparsely populated counties',
      'Raw counts always place rural agricultural counties in the highest shading bracket by default',
    ],
    'Choropleth maps should display standardized rates, ratios, or densities (such as cases per 100,000 residents) because raw counts mainly mirror underlying population totals across unequal counties.',
    [
      'Data classification choices do not alter the underlying geometric map projection used to draw county polygons.',
      'Rate normalization actually exposes elevated per-capita risk in smaller counties that raw counts conceal.',
      'Populous metropolitan counties—not lightly settled rural counties—dominate raw event totals on unnormalized maps.',
    ],
    { cognitiveProcess: 'evaluate', difficulty: 'moderate' }
  ),
  item(
    1, '1.4', 'SK1',
    'A town sits on a flat limestone terrace beside a river ford and lies midway along an interstate linking two port cities. How do geographers distinguish these two descriptions?',
    'The terrace and ford describe site; the highway link to port cities describes situation',
    [
      'The terrace and ford describe relative situation; the highway link describes physical site',
      'Both phrases describe absolute mathematical coordinates measured in latitude and longitude',
      'Both phrases describe perceptual vernacular regions drawn from tourist slogans',
    ],
    'Site refers to internal physical and built characteristics of a location itself (landform, water access, soil), whereas situation refers to relative location and connectivity to surrounding markets and routes.',
    [
      'This reverses the two core spatial concepts: physical terrain is site, while external transport connectivity is situation.',
      'Absolute coordinates specify exact degrees and minutes on the graticule rather than terrain or highway connectivity.',
      'Vernacular regions reflect shared mental perceptions rather than physical site features and intercity highway links.',
    ],
    { cognitiveProcess: 'distinguish', difficulty: 'foundational' }
  ),
  item(
    1, '1.4', 'SK2',
    'When high-speed fiber-optic cables and container ships slash communication and freight times between Tokyo and Los Angeles without altering physical mileage, which spatial concept is illustrated?',
    'Time-space compression reducing effective friction of distance between distant hubs',
    [
      'Complete elimination of absolute latitude and longitude coordinates across the Pacific',
      'Strengthened distance decay causing trade interaction to fall toward zero each decade',
      'Physical continental drift pulling North America thousands of kilometers closer to Japan',
    ],
    'Time-space compression captures how transport and digital innovations shrink travel and messaging times, effectively weakening distance decay and binding far-flung global cities tightly together.',
    [
      'Absolute graticule coordinates remain fixed on Earth’s surface regardless of faster freight or telecommunications.',
      'Faster shipping and digital links weaken—rather than intensify—the friction of distance between Pacific hubs.',
      'Tectonic plate motion shifts continents only centimeters per year, playing no role in modern trade acceleration.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'foundational' }
  ),
  item(
    1, '1.4', 'SK2',
    'In a coastal metropolitan area, medical clinics cluster tightly near central transit stations while rural farms sit evenly spaced across drained polder fields. Which pair of spatial pattern terms describes these two distributions?',
    'Clustered (agglomerated) clinics versus dispersed (regular) rural farmsteads',
    [
      'Dispersed clinics versus densely clustered linear farmsteads along one pier',
      'Randomly scattered clinics versus hierarchical central-place skyscrapers',
      'Identical uniform density across both downtown transit hubs and outer polders',
    ],
    'Spatial distribution distinguishes density (how many per area) from concentration/pattern—here clinics exhibit clustered concentration near transit while evenly spaced polder farms show a dispersed, regular pattern.',
    [
      'Reversing clustered and dispersed mislabels tight downtown agglomeration and evenly spaced rural agricultural holdings.',
      'Clinics intentionally locate near high-accessibility transit nodes rather than appearing at random across space.',
      'Downtown transit corridors and open polder farmland exhibit sharply contrasting spatial concentrations and densities.',
    ],
    { cognitiveProcess: 'analyze', difficulty: 'moderate' }
  ),
  item(
    1, '1.5', 'SK1',
    'During the late nineteenth century, some writers argued that humid tropical climates permanently prevented societies from building complex cities or industries. How do modern geographers evaluate that claim?',
    'They reject it as flawed environmental determinism and emphasize human possibilism instead',
    [
      'They endorse it as proven spatial law supported by contemporary equatorial megacities',
      'They classify it as a valid GIS raster algorithm used for municipal zoning ordinances',
      'They treat it as an accurate summary of Von Thunen’s agricultural bid-rent rings',
    ],
    'Modern human geography rejects environmental determinism—which ignored human agency and rationalized imperialism—in favor of possibilism, recognizing that technology, trade, and culture shape how societies adapt to environments.',
    [
      'Thriving tropical metropolises such as Singapore, Jakarta, and Lagos decisively refute deterministic climate claims.',
      'Environmental determinism was an outdated philosophical assumption rather than a modern geospatial software algorithm.',
      'Von Thunen modeled transport costs and land rent around markets rather than claiming climate dictates civilization.',
    ],
    { cognitiveProcess: 'evaluate', difficulty: 'foundational' }
  ),
  item(
    1, '1.5', 'SK2',
    'How do desalination plants in arid Persian Gulf cities and Dutch dike-and-polder engineering beneath sea level similarly illustrate possibilism?',
    'Both use technology and capital investment to overcome physical environmental limits',
    [
      'Both prove physical terrain rigidly forbids permanent urban settlement near coastlines',
      'Both rely exclusively on untouched natural rainfall without engineered infrastructure',
      'Both eliminate all long-term ecological trade-offs and energy costs automatically',
    ],
    'Possibilism highlights how societies modify and adapt to environmental constraints through engineering—turning desert coasts and tidal marshes into dense cities—while still managing energy and sustainability trade-offs.',
    [
      'Dubai, Doha, and Amsterdam are major global urban centers built directly across formerly constrained coastal environments.',
      'Desalination plants and storm-surge barriers represent intensive human engineering rather than untouched rainfall reliance.',
      'Possibilist engineering carries significant energy, brine-disposal, and sea-level maintenance costs requiring ongoing management.',
    ],
    { cognitiveProcess: 'compare', difficulty: 'moderate' }
  ),
  item(
    1, '1.5', 'SK2',
    'Why do sustainability geographers emphasize circular waste recovery and renewable energy grids over linear "extract-use-discard" resource models?',
    'Regenerating materials keeps consumption within ecological carrying capacity for future generations',
    [
      'Circular systems abolish all international trade so cities produce zero manufactured goods',
      'Linear extraction permanently doubles finite fossil-fuel reserves whenever consumption rises',
      'Renewable grids require eliminating all urban public transit and high-density housing',
    ],
    'Sustainability seeks to meet present human needs without compromising future ecosystems by closing material loops, curbing nonrenewable depletion, and minimizing pollution sinks.',
    [
      'Circular manufacturing redesigns supply chains for reuse and recycling rather than shutting down international commerce.',
      'Finite fossil fuels decline with extraction rather than regenerating when linear consumption accelerates.',
      'Compact transit-oriented cities actually improve per-capita energy efficiency and pair closely with renewable power grids.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),
  item(
    1, '1.6', 'SK5',
    'A national health report shows a country’s average life expectancy is 79 years, yet a neighborhood-level map inside its capital reveals a 14-year gap between affluent and low-income tracts. What principle of scale of analysis does this reveal?',
    'National aggregates mask sharp subnational spatial inequalities visible only at local scale',
    [
      'Local-scale data are always less accurate than national averages for hospital siting',
      'Changing scale of analysis alters the true lifespan of individual residents overnight',
      'National averages always match every single census tract inside a sovereign state',
    ],
    'Scale of analysis determines the level of geographic aggregation (global, national, regional, local); zooming from national to census-tract scale uncovers localized disparities hidden by countrywide averages.',
    [
      'Local-scale tract data are indispensable precisely because they pinpoint underserved neighborhoods for targeted clinics.',
      'Shifting analytical scale changes how existing observations are grouped visually rather than altering individuals’ actual health.',
      'Substantial socioeconomic and environmental variation ensures local census tracts frequently diverge sharply from national means.',
    ],
    { cognitiveProcess: 'analyze', difficulty: 'moderate' }
  ),
  item(
    1, '1.6', 'SK5',
    'When analysts regroup identical household-income points into differently shaped district polygons and obtain noticeably different regional poverty rates, what geospatial phenomenon occurs?',
    'The Modifiable Areal Unit Problem (MAUP) caused by arbitrary spatial aggregation boundaries',
    [
      'Map projection distortion caused by projecting a curved globe onto a flat cylinder',
      'Relocation diffusion driven by residents physically moving between coastal cities',
      'Absolute distance decay reversing the gravitational pull between neighboring towns',
    ],
    'The Modifiable Areal Unit Problem (MAUP) demonstrates that summary statistics for spatial data can shift significantly depending on how aggregation zones are sized or redrawn—a key pitfall in election and demographic mapping.',
    [
      'Projection distortion alters shape, area, or direction on flat maps rather than changing statistical averages across polygons.',
      'MAUP changes reported statistics purely by redrawing analytical boundaries while every household stays in place.',
      'Distance decay models declining interaction over mileage rather than statistical sensitivity to polygon boundary placement.',
    ],
    { cognitiveProcess: 'identify', difficulty: 'challenge' }
  ),
  item(
    1, '1.6', 'SK5',
    'An analyst sees that Province X has both a high share of retirees and high per-capita coffee sales, and concludes that retirees drink the most coffee there—even though young commuters actually buy nearly all the coffee. Which scale error did the analyst commit?',
    'Ecological fallacy—inferring individual behavior solely from aggregated regional averages',
    [
      'Possibilism—claiming cultural preferences override provincial climate boundaries',
      'Hierarchical diffusion—assuming coffee shops open first in small mountain hamlets',
      'Primate-city bias—overcounting capital-city residents in national census ratios',
    ],
    'Ecological fallacy happens when someone assumes statistical correlations observed at an aggregated regional scale (such as a province or county) automatically hold true for specific individuals inside that region.',
    [
      'Possibilism addresses human-environment adaptation rather than statistical misinterpretation across scales of aggregation.',
      'Hierarchical diffusion normally flows downward from major urban nodes to smaller towns rather than explaining correlation errors.',
      'Primate-city ratios compare the population of a country’s largest city to its second city, not individual consumer behavior.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'challenge' }
  ),
  item(
    1, '1.7', 'SK1',
    'Compare a metropolitan commuter rail shed centered on Chicago with the informal cultural area residents call "the Midwest." How are these two regions classified?',
    'The rail shed is a functional (nodal) region; "the Midwest" is a perceptual (vernacular) region',
    [
      'The rail shed is a formal uniform region; "the Midwest" is a functional nodal region',
      'Both regions are strictly formal regions defined by fixed sovereign national borders',
      'The rail shed is a vernacular region; "the Midwest" is defined by one transit timetable',
    ],
    'Functional regions organize around a central node linked by commuting, delivery, or broadcast flows that weaken with distance, whereas perceptual (vernacular) regions reflect subjective mental identities with fuzzy edges.',
    [
      'Commuter flows centered on a hub define a functional region, whereas shared mental identity defines a vernacular region.',
      'Neither a commuter rail catchment nor an informal cultural identity corresponds to fixed sovereign national boundaries.',
      'Transit timetables define measurable functional connectivity rather than informal subjective regional impressions.',
    ],
    { cognitiveProcess: 'compare', difficulty: 'foundational' }
  ),
  item(
    1, '1.7', 'SK5',
    'Why do regional geographers emphasize that regional boundaries—such as between "Eastern Europe" and "Central Europe" or between the U.S. "South" and "Midwest"—are frequently transitional and contested?',
    'Cultural, linguistic, and economic traits grade gradually across space and shift with perspective',
    [
      'Physical rivers and mountain chains always separate every human cultural trait into sharp lines',
      'Regional borders are fixed permanently by satellite GPS coordinates that never change over time',
      'Geographers prohibit overlapping regions so every town can belong to only one region worldwide',
    ],
    'Unlike surveyed legal borders, cultural and economic regions rarely end abruptly; transition zones blend traits across space, and shifting political alignments (such as EU expansion) continually reshape regional labels.',
    [
      'Cultural dialects, religions, and economies routinely span across rivers and ridges rather than stopping at sharp lines.',
      'Human regions evolve continuously through migration, trade, and geopolitics rather than freezing at fixed coordinates.',
      'Any single city simultaneously belongs to multiple overlapping formal, functional, and vernacular regions across scales.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),

  // ==================== UNIT 2: POPULATION AND MIGRATION (+22 items -> 58 total) ====================
  item(
    2, '2.1', 'SK3',
    'A river-valley nation holds 9,000,000 residents across 30,000 square kilometers of total territory, of which only 4,500 square kilometers are arable farmland. What is its physiological population density?',
    '2,000 people per square kilometer of arable land',
    [
      '300 people per square kilometer of arable land',
      '450 people per square kilometer of arable land',
      '6,000 people per square kilometer of arable land',
    ],
    'Physiological density divides total population by arable land area: 9,000,000 / 4,500 = 2,000 people per square kilometer of arable land, signaling far greater pressure on farmland than its 300/km² arithmetic density.',
    [
      '300 people per square kilometer measures arithmetic density across all 30,000 square kilometers, including non-arable terrain.',
      '450 people per square kilometer miscomputes the ratio by mixing total territory size with arable acreage.',
      '6,000 people per square kilometer overstates physiological pressure threefold by undercounting arable area to 1,500 square kilometers.',
    ],
    { cognitiveProcess: 'calculate', difficulty: 'moderate', mathCheckId: 'math-u2-phys-density-2' }
  ),
  item(
    2, '2.1', 'SK2',
    'Why do roughly three-quarters of Earth’s human population cluster within the ecumene of East Asia, South Asia, Southeast Asia, and Europe rather than evenly across all landmasses?',
    'Temperate climates, fertile alluvial plains, freshwater access, and coastal trade corridors attract dense settlement',
    [
      'International migration treaties forbid human settlement outside the Northern Hemisphere',
      'Polar ice caps and arid interior deserts yield the highest rain-fed grain surpluses on Earth',
      'Historical trade routes bypassed river deltas entirely to build capitals strictly on glaciers',
    ],
    'Human settlement favors physical environments with reliable freshwater, fertile river valleys, moderate growing seasons, and navigable coastal plains, while deserts, high mountains, and polar regions remain sparsely inhabited.',
    [
      'No international treaty restricts global settlement to the Northern Hemisphere; South America, Africa, and Oceania hold large populations.',
      'Arid deserts and polar ice sheets severely limit rain-fed farming and therefore remain outside the dense agricultural ecumene.',
      'Ancient and modern population cores concentrated heavily along fertile river valleys and coastal harbors rather than glaciers.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    2, '2.2', 'SK2',
    'Country A and Country B both report high physiological density (~1,800 people/km² of arable land), yet Country A has very low agricultural density (4 farmers/km²) while Country B has very high agricultural density (320 farmers/km²). What explains this contrast?',
    'Country A uses mechanized, capital-intensive farming; Country B relies on labor-intensive smallholder farming',
    [
      'Country A has banned commercial grain agriculture while Country B imports 100% of its food',
      'Country B operates robotic tractors across vast estates while Country A farms strictly by hand',
      'Both countries must share identical GDP per capita because their physiological densities match',
    ],
    'Agricultural density (farmers per unit of arable land) reflects technology and economic development: mechanized economies like the Netherlands or Japan feed dense populations with few farmers, whereas developing economies employ many rural farmworkers.',
    [
      'Low agricultural density reflects high labor productivity per farmer rather than prohibiting domestic commercial grain farming.',
      'This reverses the two cases: abundant mechanization produces low agricultural density, whereas manual smallholder farming produces high density.',
      'Physiological density measures pressure on farmland rather than income; wealthy and lower-income nations can share high physiological ratios.',
    ],
    { cognitiveProcess: 'analyze', difficulty: 'challenge' }
  ),
  item(
    2, '2.3', 'SK3',
    'An aging rural province reports that 18% of its residents are under age 15, 32% are aged 65 and older, and 50% are in the working-age cohort (15–64). What is its total dependency ratio?',
    '100 dependents per 100 working-age residents',
    [
      '50 dependents per 100 working-age residents',
      '64 dependents per 100 working-age residents',
      '36 dependents per 100 working-age residents',
    ],
    'Summing the dependent cohorts gives 18% + 32% = 50% of the population; dividing by the 50% working-age share and multiplying by 100 yields exactly 100 dependents per 100 working-age residents.',
    [
      '50 dependents per 100 working-age residents sums the dependent share directly without dividing by the 50% working-age base.',
      '64 dependents per 100 working-age residents captures only the elderly dependency component (32 / 50 × 100) while omitting youth.',
      '36 dependents per 100 working-age residents captures only the youth dependency component (18 / 50 × 100) while omitting seniors.',
    ],
    { cognitiveProcess: 'calculate', difficulty: 'moderate', mathCheckId: 'math-u2-dep-ratio-2' }
  ),
  item(
    2, '2.3', 'SK4',
    'A municipality’s population pyramid displays an unusually sharp horizontal bulge exclusively in the 20–34 male cohort, with very narrow bars for children and seniors. Which local economic setting best explains this shape?',
    'A remote mining, oilfield, or military-base town employing predominantly young male contract workers',
    [
      'A Sunbelt retirement resort community designed strictly for residents over age 70',
      'A classic Stage 2 agrarian village experiencing booming fertility across large families',
      'A suburban school district dominated by young dual-income families with preschoolers',
    ],
    'Distinctive local population pyramids mirror specialized local economies: resource extraction towns, construction camps, and military garrisons skew sharply toward young adult males, whereas retirement towns bulge at the top.',
    [
      'Retirement communities produce top-heavy inverted pyramids bulging in the 65+ cohorts rather than the 20–34 male band.',
      'Stage 2 agrarian villages show wide triangular bases filled with children under age 15 rather than narrow youth cohorts.',
      'Family-oriented suburbs exhibit balanced male-female parent cohorts paired with a broad base of school-age children.',
    ],
    { cognitiveProcess: 'analyze', difficulty: 'moderate' }
  ),
  item(
    2, '2.4', 'SK3',
    'A developing nation records a crude birth rate (CBR) of 18 per 1,000 and a crude death rate (CDR) of 6 per 1,000 in a given year. Excluding migration, what is its rate of natural increase (RNI)?',
    '1.2 percent annual natural population growth',
    [
      '12.0 percent annual natural population growth',
      '2.4 percent annual natural population growth',
      '0.6 percent annual natural population growth',
    ],
    'Rate of natural increase converts per-1,000 vital rates to a percentage: RNI = (CBR - CDR) / 10 = (18 - 6) / 10 = 1.2 percent annual growth.',
    [
      '12.0 percent forgets to convert births minus deaths per 1,000 residents into a per-100 percentage by dividing by 10.',
      '2.4 percent results from adding CBR and CDR (18 + 6) / 10 instead of subtracting deaths from births.',
      '0.6 percent reflects only the crude death rate percentage rather than the net difference between births and deaths.',
    ],
    { cognitiveProcess: 'calculate', difficulty: 'foundational', mathCheckId: 'math-u2-rni-2' }
  ),
  item(
    2, '2.4', 'SK3',
    'Using the Rule of 70, approximately how many years will it take a country’s population to double if its rate of natural increase holds steady at 1.4 percent per year?',
    '50 years to double at constant growth',
    [
      '35 years to double at constant growth',
      '70 years to double at constant growth',
      '98 years to double at constant growth',
    ],
    'Under the Rule of 70, doubling time equals 70 divided by the annual percentage growth rate: 70 / 1.4 = 50 years (assuming constant fertility, mortality, and zero net migration).',
    [
      '35 years corresponds to a faster 2.0 percent annual growth rate (70 / 2.0) rather than 1.4 percent.',
      '70 years corresponds to a slower 1.0 percent annual growth rate rather than 1.4 percent.',
      '98 years multiplies 70 by 1.4 instead of dividing 70 by the annual percentage growth rate.',
    ],
    { cognitiveProcess: 'calculate', difficulty: 'foundational', mathCheckId: 'math-u2-doubling-2' }
  ),
  item(
    2, '2.4', 'SK3',
    'In a regional public-health survey, 15,000 live births occur in one year and 450 of those infants die before reaching their first birthday. What is the region’s infant mortality rate (IMR)?',
    '30 deaths per 1,000 live births',
    [
      '3 deaths per 1,000 live births',
      '45 deaths per 1,000 live births',
      '300 deaths per 1,000 live births',
    ],
    'Infant mortality rate equals (infant deaths under age 1 / live births) × 1,000 = (450 / 15,000) × 1,000 = 30 deaths per 1,000 live births—a sensitive indicator of prenatal care, sanitation, and maternal health.',
    [
      '3 deaths per 1,000 live births expresses the fraction as a percentage (3%) rather than multiplying by 1,000 live births.',
      '45 deaths per 1,000 live births divides by 10,000 live births instead of the reported 15,000 live births.',
      '300 deaths per 1,000 live births misplaces the decimal point tenfold, implying nearly a third of newborns died.',
    ],
    { cognitiveProcess: 'calculate', difficulty: 'moderate', mathCheckId: 'math-u2-imr-2' }
  ),
  item(
    2, '2.5', 'SK1',
    'How does the Epidemiological Transition Model (ETM) correspond directly to Stage 2 and Stage 3–4 of the Demographic Transition Model (DTM)?',
    'Stage 2 sees receding pandemics and falling death rates; Stages 3–4 shift toward chronic degenerative diseases',
    [
      'Stage 2 experiences rising famine mortality while Stage 4 returns to medieval bubonic plague waves',
      'Stage 3 eliminates all heart disease and cancer through universal rural subsistence farming',
      'The ETM predicts zero change in leading causes of death as countries urbanize and industrialize',
    ],
    'As sanitation, vaccines, and clean water slash infectious deaths in DTM Stage 2 (receding pandemics), longer lifespans in Stages 3 and 4 shift primary mortality toward cardiovascular disease, cancer, and delayed degenerative conditions.',
    [
      'DTM Stage 2 is defined by sharply falling mortality from sanitation and medicine, not returning medieval plagues in Stage 4.',
      'Longer-lived urban populations in Stage 3–4 experience rising shares of chronic heart disease and cancer rather than eliminating them.',
      'The core insight of Abdel Omran’s ETM is that dominant mortality causes transform predictably alongside demographic modernization.',
    ],
    { cognitiveProcess: 'compare', difficulty: 'moderate' }
  ),
  item(
    2, '2.5', 'SK5',
    'Why do several demographers describe Japan, South Korea, and Italy as entering Stage 5 of the Demographic Transition Model despite high living standards?',
    'Sustained sub-replacement fertility causes crude death rates in an elderly population to exceed birth rates',
    [
      'Widespread collapse of modern hospitals has pushed infant mortality back above 200 per 1,000',
      'Government laws prohibit marriages for citizens under age 45 to curb rural overcrowding',
      'Massive immigration of young families has pushed their crude birth rates above 40 per 1,000',
    ],
    'In DTM Stage 5, prolonged total fertility rates far below 2.1 combine with large elderly cohorts so that deaths gradually outnumber births, producing negative natural increase unless offset by immigration.',
    [
      'Japan, South Korea, and Italy maintain among the world’s lowest infant mortality rates and highest life expectancies.',
      'Low fertility reflects high childcare/housing costs, career trade-offs, and shifting norms rather than legal marriage bans.',
      'High young-family immigration would raise birth rates and sustain growth rather than causing Stage 5 natural decline.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),
  item(
    2, '2.6', 'SK1',
    'Why did Thomas Malthus’s 1798 prediction of inevitable global mass starvation fail to materialize on the timeline he projected, yet why do neo-Malthusians still raise alarms today?',
    'Farm yields and lower fertility outpaced food fears, yet neo-Malthusians warn of resource stress',
    [
      'Global population shrank steadily after 1800 while human food supplies vanished across Europe',
      'Malthus correctly assumed synthetic fertilizers and contraception would double global wheat yields',
      'Neo-Malthusians argue Earth has unlimited freshwater and fossil fuels for infinite consumption',
    ],
    'Malthus underestimated mechanized farming, Green Revolution hybrids, global food trade, and Stage 3–4 fertility drops, while neo-Malthusians focus on finite aquifers, biodiversity loss, soil degradation, and climate disruption.',
    [
      'World population rose rapidly from roughly 1 billion in 1800 to over 8 billion alongside expanding global food output.',
      'Malthus failed to foresee chemical fertilizers, hybrid seeds, and widespread modern contraception slowing birth rates.',
      'Neo-Malthusians warn specifically about ecological limits and resource scarcity—not unlimited freshwater or fossil fuels.',
    ],
    { cognitiveProcess: 'evaluate', difficulty: 'moderate' }
  ),
  item(
    2, '2.6', 'SK2',
    'How does Ester Boserup’s model of agricultural intensification directly challenge Malthusian pessimism?',
    'She argues population pressure stimulates farmers to adopt shorter fallows, irrigation, and innovations to raise yields',
    [
      'She argues rising population density automatically forces societies back to nomadic hunting and gathering',
      'She claims famine is the sole historical mechanism capable of balancing human numbers with land',
      'She contends industrial countries must abolish all urban cities to expand rain-fed pastureland',
    ],
    'In Boserup’s view ("necessity is the mother of invention"), growing population pressure motivates societies to invest more labor and technology—such as multicropping, terracing, and fertilization—expanding local food supply.',
    [
      'Boserup argued rising population drives intensification toward higher-yield farming rather than retreating to foraging.',
      'Relying on famine ("positive checks") is classic Malthusian theory, directly opposite Boserup’s innovation thesis.',
      'Boserup focused on rural agricultural intensification rather than dismantling industrial urban centers.',
    ],
    { cognitiveProcess: 'compare', difficulty: 'moderate' }
  ),
  item(
    2, '2.7', 'SK2',
    'Compare France’s subsidized childcare, generous parental leave, and family tax credits with China’s historic 1979–2015 One-Child Policy. What policy categories do they represent?',
    'France uses pronatalist incentives to lift births; historic China used antinatalist birth caps',
    [
      'Both represent coercive antinatalist restrictions punishing families for having more than one child',
      'France enforces antinatalist fines while historic China paid cash bonuses for fourth children',
      'Neither policy sought to influence national birth rates or future age-structure balance',
    ],
    'Governments tailor population policy to demographic goals: aging Stage 4–5 states adopt pronatalist subsidies to encourage births, whereas rapidly expanding Stage 2–3 states historically used antinatalist limits or family-planning campaigns.',
    [
      'French family allowances encourage larger families through voluntary incentives rather than coercively penalizing births.',
      'This reverses the two national cases: France encourages higher fertility while China’s One-Child Policy restricted births.',
      'Both programs were explicit state demographic interventions targeting national fertility and future workforce ratios.',
    ],
    { cognitiveProcess: 'compare', difficulty: 'foundational' }
  ),
  item(
    2, '2.7', 'SK2',
    'What unintended long-term demographic consequences emerged in China decades after enacting the One-Child Policy?',
    'A rapidly aging workforce, shrinking labor pool ("4-2-1" family burden), and skewed male-heavy sex ratios',
    [
      'An explosion of rural fertility pushing China’s total fertility rate above 6.0 children per woman',
      'Complete elimination of senior-care pension demands across every Chinese city by 2020',
      'A dramatic surplus of young female factory workers outnumbering males by three to one',
    ],
    'Decades of strict birth quotas combined with traditional son preference created a skewed sex ratio at birth and accelerated population aging, leaving single adult children supporting two parents and four grandparents.',
    [
      'China’s total fertility rate plunged well below the 2.1 replacement threshold rather than rebounding above 6.0.',
      'Rapid aging sharply intensified—rather than eliminated—pension and elder-care fiscal pressures across China.',
      'Son preference under strict limits resulted in a significant male surplus rather than a three-to-one female majority.',
    ],
    { cognitiveProcess: 'analyze', difficulty: 'moderate' }
  ),
  item(
    2, '2.8', 'SK2',
    'Across countries as diverse as Bangladesh, Kerala (India), and Brazil, what social change most consistently drives sharp, voluntary declines in Total Fertility Rate (TFR)?',
    'Expanding girls’ secondary education, women’s paid labor access, and voluntary reproductive healthcare',
    [
      'Eliminating girls’ primary schools so teenagers marry earlier in rural farming households',
      'Raising infant mortality rates so families stop investing in prenatal maternal clinics',
      'Banning rural-to-urban migration so extended families depend strictly on child farm labor',
    ],
    'Educated women with career opportunities and access to voluntary contraception typically marry later, space births further apart, and invest heavily in fewer children—lowering TFR without coercive mandates.',
    [
      'Limiting girls’ schooling and encouraging early marriage correlate strongly with higher rather than lower fertility rates.',
      'High infant mortality often prompts families to have more children as insurance rather than lowering fertility.',
      'Urbanization and non-farm employment raise child-rearing costs and typically reduce desired family size sharply.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    2, '2.9', 'SK2',
    'How does a rising median age and expanding 65+ population cohort reshape municipal budgets and land-use priorities in Stage 4–5 societies?',
    'Spending shifts toward healthcare, pensions, and accessible transit while underenrolled schools close or repurpose',
    [
      'Cities must double elementary-school construction every decade while closing geriatric hospitals',
      'Tax bases automatically expand because retirees earn higher taxable salaries than young workers',
      'Housing demand shifts exclusively toward sprawling five-bedroom exurban homes for large families',
    ],
    'Population aging alters public-service geography: pension and medical outlays grow faster than working-age payroll taxes, while communities convert surplus classrooms into senior centers and prioritize walkable, barrier-free transit.',
    [
      'Shrinking youth cohorts typically cause school consolidations while healthcare and assisted-living demand surges.',
      'Retirees draw down pensions and generally pay lower payroll taxes than prime-age workers, straining fiscal balances.',
      'Aging households often downsize toward accessible single-level apartments or transit-linked condos rather than large exurban homes.',
    ],
    { cognitiveProcess: 'analyze', difficulty: 'moderate' }
  ),
  item(
    2, '2.9', 'SK5',
    'Why can a country experience acute labor shortages and empty villages in its rural interior while its national capital still grows steadily?',
    'Youth out-migration drains rural areas rapidly, concentrating remaining working-age adults in urban job hubs',
    [
      'National fertility laws forbid rural provinces from operating hospitals or maternity wards',
      'Retirees migrate exclusively from coastal cities to high-altitude remote farm villages',
      'Subnational demographic rates must always remain identical across every region of a country',
    ],
    'Internal rural-to-urban migration selectively draws young adults (ages 18–35) to major cities for university and jobs, leaving rural provinces older, less fertile, and shrinking even while capitals expand.',
    [
      'Rural depopulation reflects selective youth migration for jobs and schooling rather than bans on rural hospitals.',
      'Aging rural villages shrink mainly because young workers leave, not because urban retirees flood remote farms.',
      'Subnational scale analysis routinely reveals stark demographic divergence between booming metros and depopulating hinterlands.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),
  item(
    2, '2.10', 'SK3',
    'During one year, a country of 4,000,000 people records 28,000 immigrants entering and 52,000 emigrants departing. What is its net migration rate per 1,000 residents?',
    'Net outflow of -6.0 migrants per 1,000 residents',
    [
      'Net inflow of +6.0 migrants per 1,000 residents',
      'Net outflow of -24.0 migrants per 1,000 residents',
      'Net outflow of -2.0 migrants per 1,000 residents',
    ],
    'Net migration equals immigrants minus emigrants (28,000 - 52,000 = -24,000). Dividing -24,000 by 4,000,000 residents and multiplying by 1,000 yields exactly -6.0 migrants per 1,000 residents.',
    [
      '+6.0 migrants per 1,000 reverses the sign by subtracting immigrants from emigrants despite more residents leaving than arriving.',
      '-24.0 migrants per 1,000 reports net headcount in thousands without dividing by the country’s 4-million-person population.',
      '-2.0 migrants per 1,000 understates net outflow threefold by misdividing total net emigrants against population.',
    ],
    { cognitiveProcess: 'calculate', difficulty: 'moderate', mathCheckId: 'math-u2-net-mig-2' }
  ),
  item(
    2, '2.10', 'SK1',
    'A migrant sets out from a rural highland village aiming for a distant coastal capital, but stops permanently in an intermediate industrial city after securing a well-paid factory job there. Which migration concept does this illustrate?',
    'An intervening opportunity redirecting a migrant before reaching the original destination',
    [
      'An intervening obstacle such as an impassable border wall blocking all movement',
      'Forced transhumance following seasonal alpine livestock pastures every summer',
      'Reverse brain drain returning retired engineers back to their original hometown',
    ],
    'Intervening opportunities are favorable pull factors—such as jobs, affordable housing, or family support—encountered along a migration route that cause a mover to settle closer than originally planned.',
    [
      'Intervening obstacles are barriers like oceans, mountains, costs, or visa restrictions rather than attractive factory jobs.',
      'Transhumance is cyclical seasonal pastoral movement with livestock rather than permanent industrial factory relocation.',
      'Brain drain describes emigration of highly skilled professionals rather than a rural mover stopping at an intermediate job hub.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'foundational' }
  ),
  item(
    2, '2.11', 'SK1',
    'How does international law distinguish an asylum seeker or refugee from an internally displaced person (IDP)?',
    'Refugees cross an international border fleeing persecution or conflict; IDPs remain inside their home country',
    [
      'IDPs cross international oceans voluntarily for university study while refugees never leave their hometown',
      'Refugees migrate strictly for seasonal farm wages while IDPs hold diplomatic passports abroad',
      'Both categories apply exclusively to retirees relocating for warmer winter resort climates',
    ],
    'Under the 1951 Refugee Convention framework, refugees flee conflict or persecution across a sovereign border seeking international protection, whereas IDPs are forcibly uprooted yet remain within their own country’s borders.',
    [
      'This reverses border crossing: IDPs stay inside their home state, whereas refugees and asylum seekers cross national borders.',
      'Seasonal wage migrants move voluntarily for work rather than fleeing persecution or armed conflict under humanitarian law.',
      'Amenity retirees relocate voluntarily for lifestyle preferences rather than experiencing forced displacement.',
    ],
    { cognitiveProcess: 'distinguish', difficulty: 'foundational' }
  ),
  item(
    2, '2.11', 'SK2',
    'When earlier immigrants establish housing, social clubs, and small businesses in a host city and subsequently sponsor relatives and neighbors from their home village to join them, which migration process operates?',
    'Chain migration lowering information and settlement costs for later arrivals',
    [
      'Step migration forcing every migrant to move strictly into unpopulated arctic frontier zones',
      'Guest-worker deportation barring relatives from visiting destination countries permanently',
      'Counterurbanization emptying dense metropolitan neighborhoods back into subsistence farms',
    ],
    'Chain migration unfolds through kinship and hometown social networks: pioneer migrants send remittances, share job leads, and sponsor family visas, producing recognizable ethnic neighborhoods in receiving cities.',
    [
      'Step migration describes moving progressively up the urban hierarchy (village to town to metropolis), not arctic frontier settlement.',
      'Chain migration expands family reunification networks rather than deporting workers or banning relatives.',
      'Counterurbanization involves net residential outflow from major cities toward rural or exurban communities.',
    ],
    { cognitiveProcess: 'identify', difficulty: 'foundational' }
  ),
  item(
    2, '2.12', 'SK2',
    'How can large-scale emigration of doctors, nurses, and engineers simultaneously create both a major loss and a partial economic offset for a lower-income sending country?',
    'It drains scarce skilled labor (brain drain), yet migrant remittances boost household incomes and foreign exchange',
    [
      'It immediately doubles rural hospital staffing while eliminating all international wire transfers',
      'It eliminates all unemployment in sending towns without reducing university-trained health workers',
      'It permanently prevents emigrants from sending money or technical expertise back home',
    ],
    'Skilled emigration causes brain drain that can weaken public clinics and universities at home, yet steady financial remittances—and occasional returnees ("brain gain")—support families and national foreign-currency reserves.',
    [
      'Out-migration of doctors and nurses reduces domestic clinical capacity rather than doubling rural hospital staff.',
      'Losing trained specialists specifically shrinks skilled public-sector capacity even if overall labor pressure eases slightly.',
      'Global remittances represent hundreds of billions of dollars annually sent back by diaspora workers to home countries.',
    ],
    { cognitiveProcess: 'evaluate', difficulty: 'moderate' }
  ),

  // ==================== UNIT 3: CULTURAL PATTERNS AND PROCESSES (+20 items -> 50 total) ====================
  item(
    3, '3.1', 'SK1',
    'A visitor from an urban society judges a pastoral nomadic community’s kinship laws solely by her own country’s legal standards, whereas an anthropologist interprets those customs within the community’s ecological and social setting. Which pair of perspectives is contrasted?',
    'Ethnocentrism versus cultural relativism',
    [
      'Cultural relativism versus linguistic imperialism',
      'Sequent occupance versus environmental determinism',
      'Acculturation versus absolute location theory',
    ],
    'Ethnocentrism evaluates other cultures using one’s own cultural norms as the default benchmark, whereas cultural relativism seeks to understand beliefs and practices within their own cultural context.',
    [
      'This reverses the first speaker’s judgmental stance and substitutes linguistic imperialism for contextual cultural interpretation.',
      'Sequent occupance tracks layered historical imprints on a landscape rather than cross-cultural evaluative perspectives.',
      'Acculturation describes mutual cultural borrowing through contact rather than judging or interpreting unfamiliar customs.',
    ],
    { cognitiveProcess: 'distinguish', difficulty: 'foundational' }
  ),
  item(
    3, '3.1', 'SK4',
    'How do geographers distinguish a culture’s material artifacts (such as adobe courtyard homes or woven textiles) from its nonmaterial culture (such as hospitality norms or legal ethics)?',
    'Material culture consists of tangible physical objects; nonmaterial culture comprises beliefs, values, and norms',
    [
      'Material culture exists strictly inside modern industrial cities; nonmaterial culture exists only in villages',
      'Material culture can never diffuse across borders; nonmaterial culture requires shipping containers',
      'Nonmaterial culture describes physical stone bridges while material culture describes spoken dialects',
    ],
    'Material culture encompasses visible, physical creations—architecture, tools, dress, cuisine—whereas nonmaterial culture encompasses intangible ideas, languages, faiths, customs, and institutional norms.',
    [
      'Every human society—whether urban or rural—produces both tangible artifacts and intangible belief systems.',
      'Both physical goods and intangible beliefs diffuse rapidly across borders via trade, migration, and media.',
      'Stone bridges are physical material artifacts, whereas spoken dialects belong to intangible nonmaterial culture.',
    ],
    { cognitiveProcess: 'distinguish', difficulty: 'foundational' }
  ),
  item(
    3, '3.2', 'SK4',
    'In Mexico City’s historic Zócalo square, a Spanish Baroque cathedral stands atop the excavated foundation stones of the Aztec Templo Mayor beside twentieth-century modernist government offices. Which cultural-landscape concept does this site exemplify?',
    'Sequent occupance—successive societies leaving cumulative architectural layers on one place',
    [
      'Placelessness—uniform suburban strip malls erasing all distinct local history',
      'Environmental determinism—volcanic soils dictating Baroque cathedral spires',
      'Pure folk isolation—zero external cultural contact over five hundred years',
    ],
    'Sequent occupance describes how successive cultural groups occupy the same territory over time, each modifying the landscape and leaving visible architectural, linguistic, and land-use imprints.',
    [
      'Placelessness refers to homogenized commercial landscapes lacking historic distinctiveness, opposite the Zócalo’s rich heritage.',
      'Baroque cathedral design reflects Spanish colonial architectural traditions rather than volcanic soil chemistry.',
      'The juxtaposition of Aztec, Spanish colonial, and modern Mexican structures proves intense cross-cultural interaction.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'foundational' }
  ),
  item(
    3, '3.2', 'SK4',
    'How do gendered cultural landscapes—such as separated family dining sections, women-only subway cars, or care-centered neighborhood parks—reflect societal norms?',
    'Built spaces mirror and reinforce cultural expectations about privacy, safety, and gender roles',
    [
      'Architectural layouts operate purely by structural physics with zero connection to social norms',
      'Gendered spaces appear identically in every neighborhood across all countries worldwide',
      'Urban zoning codes legally prohibit cultural preferences from influencing building layouts',
    ],
    'Cultural landscapes materialize social identities and power relations: decisions about domestic courtyards, transit cars, monuments, and childcare facilities express how communities negotiate gender, class, and ethnicity in space.',
    [
      'Floor plans and public-space designs actively encode cultural values regarding privacy, mobility, and civic inclusion.',
      'Spatial expressions of gender vary dramatically across cultures, religions, and urban policy traditions.',
      'Zoning and architectural standards routinely reflect prevailing cultural assumptions about household structure and public life.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),
  item(
    3, '3.2', 'SK4',
    'Why do identical fast-food franchises, highway signage, and big-box retail plazas appearing along suburban arterials from Toronto to Perth illustrate "placelessness"?',
    'Standardized corporate design erodes vernacular architecture and unique local sense of place',
    [
      'Corporate franchises use exclusively historic local building materials quarried on site',
      'Suburban retail strips eliminate all car traffic in favor of traditional medieval footpaths',
      'Big-box corridors make every city’s regional history instantly recognizable from highway signs',
    ],
    'Coined by geographer Edward Relph, placelessness describes homogenized, mass-produced commercial landscapes that look virtually interchangeable anywhere, weakening distinct regional identity.',
    [
      'Franchise architecture relies on standardized corporate templates and branding rather than vernacular local craftsmanship.',
      'Highway strip plazas are explicitly engineered around automobile parking and arterial road speed rather than footpaths.',
      'Standardized chain signs deliberately conceal local distinctiveness in favor of instant brand familiarity.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    3, '3.3', 'SK2',
    'Why do immigrant ethnic enclaves—such as Koreatowns, Little Italys, or Little Saigons—persist in gateway cities long after initial arrival waves?',
    'They sustain familiar languages, specialty grocers, religious institutions, credit networks, and cultural belonging',
    [
      'Municipal charters legally bar all descendants of immigrants from ever moving to other districts',
      'Enclaves forbid residents from speaking the host country’s language or attending public schools',
      'Host governments prohibit ethnic businesses from selling food or services to outside visitors',
    ],
    'Voluntary ethnic neighborhoods provide social capital, mutual-aid associations, heritage schools, and specialized retail that ease economic adaptation while preserving cultural identity and community pride.',
    [
      'Modern voluntary enclaves persist through cultural affinity and economic networks rather than legal residency bars.',
      'Enclave residents routinely engage bilingually with host-country schools, workplaces, and civic institutions.',
      'Many historic enclaves thrive economically specifically by welcoming broader metropolitan diners and shoppers.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    3, '3.3', 'SK4',
    'How can place names (toponyms) such as "San Francisco," "Baton Rouge," and "Milwaukee" serve as primary evidence for historical geographers?',
    'They preserve linguistic traces of Indigenous nations and successive European settlement waves',
    [
      'They prove only English-speaking colonists ever inhabited North American river basins',
      'They measure exact annual rainfall and soil acidity at each municipal boundary',
      'They demonstrate that international borders never shifted across North America since 1500',
    ],
    'Toponyms act as linguistic fossils on the map—reflecting Indigenous Algonquian heritage ("Milwaukee"), Spanish missions ("San Francisco"), and French colonial settlement ("Baton Rouge").',
    [
      'Spanish, French, and Indigenous place names directly document multicultural settlement well beyond English colonists.',
      'Toponyms encode cultural, historical, and descriptive origins rather than quantitative meteorological measurements.',
      'Layered Indigenous, Spanish, French, and U.S. place names highlight repeated territorial transfers over centuries.',
    ],
    { cognitiveProcess: 'analyze', difficulty: 'foundational' }
  ),
  item(
    3, '3.4', 'SK1',
    'When a popular smartphone dance challenge debuts among celebrity accounts in Seoul and Los Angeles, jumps quickly to major world capitals, and only later reaches small rural towns, which diffusion pattern is occurring?',
    'Hierarchical diffusion leaping first between major high-connectivity nodes',
    [
      'Relocation diffusion requiring celebrities to move physically into every rural village',
      'Contagious diffusion spreading strictly door-to-door regardless of city size or status',
      'Reverse stimulus diffusion erasing the dance completely once it leaves South Korea',
    ],
    'Hierarchical diffusion spreads downward from influential centers, elites, or large global cities to mid-sized cities and eventually smaller towns—bypassing intervening rural space initially.',
    [
      'Digital media spreads trends without requiring originators to physically relocate to every adopting community.',
      'Contagious diffusion spreads evenly outward to nearby neighbors regardless of urban rank or social prominence.',
      'The trend expanded globally in recognizable form rather than disappearing upon leaving its cultural hearth.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'foundational' }
  ),
  item(
    3, '3.4', 'SK1',
    'A multinational burger chain enters India and adapts its core fast-food model by substituting spiced chickpea and paneer patties for beef to respect local dietary customs. Which type of diffusion does this adaptation represent?',
    'Stimulus diffusion—adopting the underlying concept while modifying specific traits locally',
    [
      'Relocation diffusion—abandoning the fast-food restaurant format completely in India',
      'Pure cultural assimilation—forcing local diners to adopt identical U.S. beef menus',
      'Environmental determinism—monsoon rainfall preventing beef refrigeration inside cities',
    ],
    'Stimulus diffusion occurs when a core idea or business model spreads to a new culture, which retains the underlying innovation while altering specific components to fit local religious or cultural norms.',
    [
      'The fast-food service concept thrived in India through menu adaptation rather than disappearing.',
      'Customizing patties to respect Hindu and vegetarian traditions exemplifies localization rather than forced assimilation.',
      'Menu substitutions reflect Hindu religious taboos and vegetarian demand rather than monsoon refrigeration failure.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'foundational' }
  ),
  item(
    3, '3.4', 'SK2',
    'How does contagious diffusion differ from relocation diffusion in the way a trait moves away from its cultural hearth?',
    'Contagious diffusion spreads rapidly outward while staying strong at the hearth; relocation carries the trait via moving people',
    [
      'Contagious diffusion requires permanent overseas migration while relocation spreads purely via radio broadcasts',
      'Relocation diffusion always erases the trait completely inside the origin hearth within one year',
      'Contagious diffusion skips neighboring towns while relocation reaches only major stock-exchange capitals',
    ],
    'In contagious expansion diffusion, the trait multiplies outward to nearby adopters while persisting in its hearth; in relocation diffusion, migrants physically carry traits to new territories (such as Amish communities moving to Pennsylvania).',
    [
      'This reverses the two mechanisms: physical migration drives relocation diffusion, whereas person-to-person contact drives contagious spread.',
      'Migrants carry traits to new regions, yet the trait often continues enduring within the origin homeland as well.',
      'Skipping intervening towns toward top-tier capitals defines hierarchical diffusion rather than contagious or relocation movement.',
    ],
    { cognitiveProcess: 'compare', difficulty: 'moderate' }
  ),
  item(
    3, '3.5', 'SK2',
    'How did European colonial empires between 1500 and 1900 profoundly reshape the global map of languages and religions?',
    'Relocation and institutional dominance spread English, Spanish, French, Portuguese, and Christianity across continents',
    [
      'Colonial administrators universally banned European languages and revived every Indigenous script',
      'European empires restricted Christianity strictly to Western Europe to prevent overseas conversion',
      'Colonization erased all trade links between Europe, Africa, and the Americas for four centuries',
    ],
    'Imperial administration, missionary schools, and settler migration diffused Indo-European languages and Christian denominations worldwide—often marginalizing Indigenous tongues while sparking creole languages and syncretic faiths.',
    [
      'Colonial schools and legal systems routinely privileged European imperial languages over Indigenous tongues.',
      'Catholic and Protestant missionary orders actively propagated Christianity across the Americas, Africa, and Oceania.',
      'Mercantilist and industrial colonialism intensified intercontinental shipping, migration, and cultural contact.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    3, '3.5', 'SK1',
    'How does a simplified trade pidgin evolve over generations into a full creole language such as Haitian Creole or Tok Pisin?',
    'Children grow up speaking it as their native mother tongue, expanding its grammar and vocabulary',
    [
      'Government dictionaries delete all verbs so speakers rely strictly on hand gestures',
      'Trade partners stop communicating permanently, causing the spoken dialect to vanish',
      'Colonial universities replace every local word with ancient classical Latin sentences',
    ],
    'A pidgin begins as a simplified contact language for commerce among speakers of different tongues; once a generation acquires it as a first native language with complete syntax and rich expression, linguists classify it as a creole.',
    [
      'Creolization enriches grammatical complexity and expressive vocabulary rather than stripping out verbs.',
      'Creoles thrive as vibrant community mother tongues rather than disappearing when trade pauses.',
      'Creoles fuse lexical and grammatical features of contact languages (such as French and West African languages), not classical Latin.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),
  item(
    3, '3.6', 'SK2',
    'Why has English become the primary global lingua franca in aviation, scientific publishing, software, and international diplomacy?',
    'British imperial spread followed by U.S. economic, technological, and media power embedded English globally',
    [
      'English possesses the simplest spelling system and zero irregular verbs compared to all languages',
      'The United Nations outlawed speaking French, Mandarin, Arabic, or Spanish in member countries',
      'English is the native first language of over 80 percent of Earth’s human population',
    ],
    'Lingua francas rise through geopolitical and commercial reach rather than linguistic simplicity: first British colonial networks and later U.S. finance, computing, and entertainment cemented English as a bridge language.',
    [
      'English has famously complex spelling and numerous irregular verbs; geopolitical power—not grammar ease—drove its spread.',
      'The UN uses six official languages and strongly encourages linguistic diversity rather than outlawing non-English tongues.',
      'Mandarin and Spanish exceed or rival English in native speakers; English leads largely because of vast second-language adoption.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    3, '3.6', 'SK2',
    'How do global streaming platforms and social media simultaneously encourage cultural convergence while also supporting cultural revitalization?',
    'Global hits spread shared pop norms, yet low-cost digital tools also help minority communities share heritage media',
    [
      'Streaming platforms broadcast exclusively in endangered Indigenous languages with zero English content',
      'Social media completely blocks local musicians from uploading videos outside New York and London',
      'Digital networks eliminate all physical cultural differences across every continent within one year',
    ],
    'While dominant media fosters cultural convergence around global brands and genres, smartphones, podcasts, and YouTube also allow dispersed diasporas and Indigenous youth (e.g., Maori, Welsh, Navajo) to teach and celebrate endangered traditions.',
    [
      'Commercial streaming remains heavily weighted toward major global languages even as niche heritage channels grow.',
      'Low-cost mobile uploading empowers regional creators worldwide (K-pop, Afrobeats, local folk revival) to reach global audiences.',
      'Local traditions, dialects, and religious identities remain resilient and frequently hybridize rather than vanishing overnight.',
    ],
    { cognitiveProcess: 'analyze', difficulty: 'moderate' }
  ),
  item(
    3, '3.7', 'SK1',
    'Why do universalizing religions (Christianity, Islam, Buddhism) generally span wider global distributions than ethnic religions (Hinduism, Judaism, Shinto)?',
    'Universalizing faiths actively seek converts across ethnicities, whereas ethnic faiths tie closely to specific peoples or homelands',
    [
      'Ethnic religions are forbidden by international treaties from constructing houses of worship outside Asia',
      'Universalizing religions have existed for fewer than fifty years and spread solely through television',
      'Ethnic religions actively send armed missionary expeditions to convert every continent',
    ],
    'Universalizing religions carry messages intended for all humanity and diffuse widely via missionaries, trade, and migration, whereas ethnic religions remain rooted in ancestral identity, sacred landscapes, and cultural continuity.',
    [
      'Hindu temples and Jewish synagogues thrive worldwide via diaspora relocation without any treaty prohibition.',
      'Buddhism, Christianity, and Islam diffused over millennia across land and sea routes long before modern television.',
      'Active global proselytizing is a hallmark of universalizing religions rather than ethnic faiths.',
    ],
    { cognitiveProcess: 'compare', difficulty: 'foundational' }
  ),
  item(
    3, '3.7', 'SK2',
    'How do the sacred landscapes of Hinduism along the Ganges River, Islam’s annual hajj to Mecca, and Buddhism’s shrines at Bodh Gaya reflect religious geography?',
    'Sacred sites anchor spiritual pilgrimages, shape urban morphology, and link faith identity to specific places',
    [
      'All three religions reject physical pilgrimage sites in favor of identical windowless concrete offices',
      'Religious geography affects only rural monasteries and never influences urban architecture or economies',
      'Sacred sites automatically shift geographic coordinates each century to match national capitals',
    ],
    'Religions inscribe meaning onto Earth through pilgrimage centers, shrines, burial customs, and architecture—transforming holy cities like Varanasi, Mecca, Jerusalem, and Bodh Gaya into powerful focal points of identity and mobility.',
    [
      'All three traditions maintain deeply revered physical pilgrimage centers visited by millions of believers.',
      'Pilgrimage tourism, temple precincts, mosque domes, and sacred quarters profoundly shape major urban economies and skylines.',
      'Sacred hearths remain anchored at historic spiritual sites rather than relocating whenever political capitals move.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),
  item(
    3, '3.7', 'SK1',
    'In linguistic classification, why are English, Hindi, Spanish, and Russian grouped within the same language family (Indo-European) despite sounding mutually unintelligible today?',
    'Historical linguists trace them back to a shared ancestral proto-language before millennia of spatial divergence',
    [
      'Speakers of English, Hindi, and Russian can converse fluently without translation using identical grammar',
      'All four languages were invented simultaneously in 1945 by a United Nations committee',
      'They share identical writing alphabets and identical official government status in Europe',
    ],
    'A language family unites branches and individual languages that evolved from a common ancient hearth (Proto-Indo-European) through migration, isolation, and sound shifts over thousands of years.',
    [
      'Millennia of geographic separation and drift made Indo-European branches like Germanic, Romance, Slavic, and Indo-Iranian mutually unintelligible.',
      'Natural language families emerged organically over thousands of years rather than from modern committee invention.',
      'Hindi uses Devanagari script and Russian uses Cyrillic—shared ancestry does not require sharing one alphabet.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),
  item(
    3, '3.8', 'SK1',
    'A second-generation immigrant family adopts the host society’s workplace norms and language fluently while continuing to celebrate ancestral holidays, cook traditional meals, and speak their heritage tongue at home. Which outcome of cultural contact does this illustrate?',
    'Acculturation—adopting select host traits while preserving core heritage identity',
    [
      'Complete assimilation—erasing all distinct ancestral language, cuisine, and holiday traditions',
      'Total cultural isolation—refusing any economic or linguistic participation in host society',
      'Linguistic extinction—losing both the heritage language and the host country’s language',
    ],
    'Acculturation involves two-way or selective adaptation in which newcomers adopt practical host-society customs while retaining meaningful heritage practices, unlike full assimilation where minority distinctions disappear.',
    [
      'Full assimilation implies losing distinctive heritage language and customs, whereas this family actively preserves them.',
      'Fluent workplace participation and bilingual engagement directly contradict total cultural isolation.',
      'Maintaining bilingual fluency expands linguistic repertoire rather than causing linguistic extinction.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'foundational' }
  ),
  item(
    3, '3.8', 'SK2',
    'How does cultural syncretism—exemplified by Sikhism in South Asia, Día de los Muertos in Mexico, or Cajun cuisine in Louisiana—differ from cultural homogenization?',
    'Syncretism fuses elements from multiple traditions into new hybrid forms; homogenization flattens diversity into sameness',
    [
      'Syncretism bans all cross-cultural borrowing while homogenization celebrates ancient local dialects',
      'Homogenization creates new blended religious rituals while syncretism eliminates local food traditions',
      'Both terms describe identical processes that destroy regional cuisine and folk music',
    ],
    'When interacting cultures blend beliefs, ingredients, or artistry into distinctive new traditions (syncretism), cultural diversity evolves creatively—contrasting with homogenization, which replaces local variety with uniform global products.',
    [
      'Syncretism thrives specifically on creative cross-cultural blending, whereas homogenization reduces local distinctiveness.',
      'This reverses the two definitions: syncretism generates blended forms, while homogenization spreads uniform sameness.',
      'Syncretism actively enriches regional cuisine, music, and ritual rather than erasing local creativity.',
    ],
    { cognitiveProcess: 'compare', difficulty: 'moderate' }
  ),
  item(
    3, '3.8', 'SK2',
    'Why do governments and Indigenous communities in Wales, New Zealand (Aotearoa), and Hawai‘i invest in bilingual immersion schools and public street signage?',
    'To reverse language endangerment and preserve cultural identity against global linguistic homogenization',
    [
      'To prohibit residents from learning English or participating in international higher education',
      'To replace modern digital telecommunications with handwritten parchment scrolls',
      'To reduce tourism by making highway maps unreadable to all domestic citizens',
    ],
    'Endangered languages carry unique ecological knowledge, history, and identity; immersion schooling, broadcast media, and bilingual landscapes revitalize Welsh, Te Reo Māori, and ʻŌlelo Hawaiʻi alongside global languages.',
    [
      'Bilingual revitalization builds additive fluency in both heritage tongues and English rather than banning English.',
      'Language revitalization actively leverages mobile apps, radio, and streaming video rather than rejecting digital tools.',
      'Bilingual signage displays both the heritage and majority language clearly, enriching cultural pride and heritage tourism.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),

  // ==================== UNIT 4: POLITICAL PATTERNS AND PROCESSES (+20 items -> 50 total) ====================
  item(
    4, '4.1', 'SK1',
    'Compare Japan (predominantly ethnic Japanese within one state), the Kurdish people (spread across Turkey, Iraq, Iran, and Syria), and Belgium (Flemish and Walloon communities sharing one state). Which political-geography labels fit them in order?',
    'Nation-state, stateless nation, and multinational state',
    [
      'Stateless nation, multinational state, and autonomous enclave',
      'Multinational state, nation-state, and sovereign microstate',
      'Autonomous territory, colonial protectorate, and irredentist empire',
    ],
    'A nation-state aligns cultural nation closely with sovereign territory (Japan); a stateless nation shares identity without its own sovereign state (Kurds); a multinational state contains multiple distinct nations under one government (Belgium).',
    [
      'Japan is a sovereign state rather than a stateless nation, and the Kurds lack an independent sovereign state.',
      'Japan is one of the closest real-world approximations of a nation-state, whereas Belgium is distinctly multinational.',
      'None of these three contemporary examples represents a colonial protectorate or imperial annexation.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),
  item(
    4, '4.1', 'SK1',
    'Why does the Korean nation—divided politically between North Korea and South Korea—illustrate a multistate nation?',
    'One culturally and linguistically linked nation lives divided across two separate sovereign states',
    [
      'Dozens of unrelated ethnic nations share one single federal constitution on the peninsula',
      'Koreans possess zero sovereign territory anywhere on Earth and live exclusively as refugees',
      'Both states merged under a single sovereign monarchy recognized by the United Nations in 1953',
    ],
    'A multistate nation occurs when a single cultural nation spans the borders of two or more sovereign states—as seen across the Korean Peninsula following post-1945 Cold War partition.',
    [
      'Multiple distinct nations living inside one state define a multinational state rather than a multistate nation.',
      'Koreans govern two sovereign states on the peninsula rather than lacking statehood altogether.',
      'The 1953 armistice solidified a heavily militarized division along the DMZ rather than reunifying the peninsula.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'foundational' }
  ),
  item(
    4, '4.2', 'SK2',
    'How did post-1945 decolonization and the 1991 dissolution of the Soviet Union similarly reshape the global political map?',
    'Both multiplied the number of sovereign states as empires fractured along nationalist lines',
    [
      'Both merged all African and Eurasian countries into two single continental monarchies',
      'Both abolished the United Nations and ended recognition of national sovereignty worldwide',
      'Both eliminated all ethnic border disputes by drawing strictly straight geometric parallels',
    ],
    'Self-determination movements across Asia and Africa after 1945 and nationalist independence across fifteen former Soviet republics in 1991 dramatically expanded the roster of UN member states—while leaving complex border legacies.',
    [
      'Both waves fragmented imperial blocs into dozens of new independent republics rather than creating continental monarchies.',
      'Newly independent states eagerly joined the United Nations to affirm their sovereign international recognition.',
      'Post-colonial and post-Soviet independence often inherited contested borders that sparked ongoing territorial tensions.',
    ],
    { cognitiveProcess: 'compare', difficulty: 'moderate' }
  ),
  item(
    4, '4.2', 'SK2',
    'Why do political geographers describe regions such as the Balkans, the Caucasus, and Cold War Southeast Asia as "shatterbelts"?',
    'Internal ethnic or political divisions intersect with competing outside great-power rivalries',
    [
      'They sit inside calm, homogeneous interiors completely insulated from foreign alliances',
      'They consist solely of uninhabited polar glaciers managed under scientific neutrality treaties',
      'They enjoy permanent regional customs unions that prohibit any outside military presence',
    ],
    'A shatterbelt is a strategically contested region caught between colliding external great powers and fractured internally by cultural, religious, or political divisions—making borders chronically unstable.',
    [
      'Insulated, stable domestic interiors lack the external superpower pressure and internal fragmentation defining shatterbelts.',
      'Shatterbelts are densely populated geopolitical fault lines rather than uninhabited polar ice sheets.',
      'External military and diplomatic rivalries actively penetrate shatterbelts rather than being excluded by customs unions.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),
  item(
    4, '4.3', 'SK2',
    'Why do maritime chokepoints such as the Strait of Hormuz, the Strait of Malacca, and the Suez Canal command extraordinary geopolitical leverage?',
    'Narrow navigable passages carry huge shares of global oil and container traffic, making disruption costly',
    [
      'They contain the world’s highest agricultural wheat yields per square kilometer',
      'International law forbids commercial cargo vessels from passing through narrow straits',
      'Closing a major strait has zero effect on global energy prices or manufacturing supply chains',
    ],
    'Chokepoints are narrow strategic waterways or land corridors essential to global energy and merchandise shipping; any blockade, piracy surge, or conflict immediately reverberates across world markets and naval strategy.',
    [
      'Chokepoints derive strategic importance from maritime trade bottlenecks rather than agricultural crop productivity.',
      'UNCLOS specifically protects innocent and transit passage through international straits to keep commerce moving.',
      'Even brief blockages (such as the 2021 Suez Canal grounding) trigger billions in global shipping delays and price spikes.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    4, '4.3', 'SK2',
    'How does neocolonialism operate in formally independent developing nations compared with nineteenth-century direct colonial rule?',
    'External powers or corporations exert leverage through debt, trade terms, and investment without formal annexation',
    [
      'Foreign monarchs appoint colonial viceroys and dissolve independent constitutions permanently',
      'Developing states refuse all foreign loans, mining contracts, and export commodity sales',
      'Former imperial powers transfer all multinational bank headquarters to rural developing villages',
    ],
    'Neocolonialism describes indirect economic, financial, or diplomatic dependence—such as unequal commodity trade, structural-adjustment debt conditions, or foreign control of extractive infrastructure—despite formal sovereign independence.',
    [
      'Formal annexation and appointed colonial viceroys characterized classic direct colonialism rather than modern neocolonialism.',
      'Neocolonial leverage works precisely through asymmetric participation in global debt, resource extraction, and trade markets.',
      'Multinational financial headquarters remain heavily concentrated in core global cities rather than relocating to developing villages.',
    ],
    { cognitiveProcess: 'compare', difficulty: 'moderate' }
  ),
  item(
    4, '4.4', 'SK1',
    'When colonial diplomats at the 1884–1885 Berlin Conference drew straight lines across African territories without regard for existing Yoruba, Somali, or Bakongo homelands, which boundary type did they create?',
    'Superimposed geometric boundaries cutting across preexisting cultural landscapes',
    [
      'Antecedent boundaries drawn centuries before human settlement reached the continent',
      'Relic boundaries that ceased functioning legally after African unification in 1880',
      'Consequent boundaries negotiated carefully by local ethnic councils to match dialects',
    ],
    'Superimposed boundaries are imposed by outside powers across already settled cultural landscapes, ignoring local ethnic and linguistic divisions—often using straight geometric latitude/longitude lines.',
    [
      'Antecedent boundaries precede dense human cultural settlement, whereas Africa held vibrant preexisting states and communities.',
      'Berlin Conference borders remained legally active colonial—and later postcolonial—state frontiers rather than obsolete relics.',
      'Consequent (ethnographic) boundaries deliberately trace cultural divisions, the exact opposite of Berlin’s arbitrary lines.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'foundational' }
  ),
  item(
    4, '4.4', 'SK1',
    'Although the Berlin Wall fell in 1989 and Germany reunified in 1990, subtle differences in transit networks, architecture, and voting patterns remain visible along the former Cold War line. How do geographers classify that former border?',
    'A relic boundary—no longer legally enforced yet still visible in the cultural landscape',
    [
      'An open frontier zone completely unclaimed by any modern European sovereign state',
      'A superimposed maritime boundary regulated under UNCLOS Exclusive Economic Zones',
      'An antecedent physical border formed by an impassable mountain glacier',
    ],
    'A relic boundary (like Hadrian’s Wall or the former East–West German border) no longer divides sovereign jurisdictions, yet endures visibly through memorials, infrastructure legacies, and regional socioeconomic contrasts.',
    [
      'Modern reunified Germany exercises complete sovereign jurisdiction across both former western and eastern Länder.',
      'The inner-German border was a fortified overland Cold War frontier rather than an oceanic UNCLOS zone.',
      'The Berlin Wall was built across an existing metropolis in 1961 rather than forming before human settlement.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'foundational' }
  ),
  item(
    4, '4.5', 'SK1',
    'Under the United Nations Convention on the Law of the Sea (UNCLOS), how does a coastal state’s authority inside its 12-nautical-mile Territorial Sea differ from its 200-nautical-mile Exclusive Economic Zone (EEZ)?',
    'The Territorial Sea carries sovereignty; the EEZ grants resource rights with open navigation',
    [
      'The EEZ bans all foreign cargo ships and commercial aircraft from crossing ocean space',
      'The Territorial Sea allows any foreign navy to drill offshore oil wells freely without permission',
      'Neither zone grants coastal countries exclusive fishing or seabed-mineral jurisdiction',
    ],
    'UNCLOS grants coastal states sovereign legal control over the 12-nm territorial sea (subject to innocent passage), whereas the 200-nm EEZ secures exclusive fishing, energy, and seabed resource rights while preserving high-seas freedom of navigation.',
    [
      'Foreign commercial ships and overflights retain freedom of navigation through another country’s Exclusive Economic Zone.',
      'Coastal states hold exclusive sovereignty over both seabed resources and territorial security inside the 12-nm zone.',
      'Securing exclusive fishing and offshore energy rights up to 200 nautical miles is the central purpose of the UNCLOS EEZ.',
    ],
    { cognitiveProcess: 'distinguish', difficulty: 'moderate' }
  ),
  item(
    4, '4.5', 'SK1',
    'What sequential order of boundary-making steps do political geographers trace from initial diplomatic treaty to physical border enforcement?',
    'Definition (treaty text), delimitation (drawing on maps), demarcation (ground markers), and administration',
    [
      'Demarcation (fences first), administration, definition (treaty last), and delimitation',
      'Administration first, followed by eliminating all written treaties and official maps',
      'Delimitation on tourist brochures without any diplomatic treaty or customs enforcement',
    ],
    'Formal international boundaries proceed logically from legal definition in a treaty, to cartographic delimitation on official maps, to physical demarcation on the ground (posts, walls, buoys), and ongoing border administration.',
    [
      'States negotiate written legal boundaries and map lines before erecting physical monuments or fences on the terrain.',
      'Lawful boundary administration depends directly on prior written treaties and accurate cartographic delimitation.',
      'Sovereign boundaries require binding diplomatic treaties and customs governance rather than unofficial tourist brochures.',
    ],
    { cognitiveProcess: 'sequence', difficulty: 'moderate' }
  ),
  item(
    4, '4.6', 'SK3',
    'Following a decennial census, a country of 9,600,000 residents allocates 12 single-member parliamentary districts with equal target population. How many residents should each redrawn district contain?',
    '800,000 residents per parliamentary district',
    [
      '600,000 residents per parliamentary district',
      '960,000 residents per parliamentary district',
      '1,200,000 residents per parliamentary district',
    ],
    'Dividing the national population evenly across 12 equal-population legislative districts yields 9,600,000 / 12 = 800,000 residents per district to uphold equal per-voter representation ("one person, one vote").',
    [
      '600,000 residents per district would divide 9.6 million people into 16 seats rather than the mandated 12 districts.',
      '960,000 residents per district divides the population by 10 instead of 12, leaving two seats unaccounted for.',
      '1,200,000 residents per district corresponds to only 8 legislative districts across the country.',
    ],
    { cognitiveProcess: 'calculate', difficulty: 'foundational', mathCheckId: 'math-u4-apportionment-2' }
  ),
  item(
    4, '4.6', 'SK2',
    'In partisan gerrymandering, how do mapmakers combine "packing" and "cracking" to maximize their own party’s legislative seat share?',
    'They pack opponents into a few safe seats while cracking remaining opponents into narrow losses',
    [
      'They draw compact square grids strictly along county lines regardless of voter registration',
      'They guarantee every legislative district ends in an exact 50–50 partisan tie on election day',
      'They transfer legislative seats permanently from populous urban states to uninhabited parks',
    ],
    'Packing wastes excess opposition votes inside a tiny number of lopsided safe seats, while cracking splits the remaining opposition across surrounding districts where the mapmaking party wins steady majorities.',
    [
      'Compact county-respecting maps designed by nonpartisan commissions work specifically to prevent partisan gerrymandering.',
      'Partisan mapmakers avoid 50–50 toss-ups in favor of engineered safe majorities for their own party.',
      'Gerrymandering manipulates internal district lines while keeping roughly equal total population per district.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),
  item(
    4, '4.7', 'SK1',
    'Why do large, ethnically or regionally diverse countries such as Canada, India, and Nigeria adopt federal governance rather than purely unitary systems?',
    'Sharing power with regional provinces accommodates diverse languages, cultures, and local needs',
    [
      'Federal systems abolish all national militaries and central currencies completely',
      'Unitary states are legally prohibited from governing territories larger than small islands',
      'Federalism guarantees every province speaks the exact same language and shares one climate',
    ],
    'Federal states divide sovereignty between a central government and subnational states or provinces—helping manage vast distances, multilingual regions, and regional autonomy demands while preserving national unity.',
    [
      'Federal governments retain central authority over national defense, foreign policy, and unified currency.',
      'Large countries like China and France operate unitary frameworks despite substantial territorial extent.',
      'Federalism is chosen specifically to manage regional diversity rather than enforcing linguistic or climatic uniformity.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    4, '4.7', 'SK2',
    'Why do compact, relatively homogeneous countries such as Japan, Sweden, and Uruguay typically function effectively under unitary governments?',
    'Uniform national policies administer efficiently across shared cultural norms and short internal distances',
    [
      'Unitary governments prohibit local cities from operating schools, buses, or fire departments',
      'Compact states lack sufficient population to hold democratic parliamentary elections',
      'Unitary systems automatically prevent any regional economic differences from ever emerging',
    ],
    'Where cultural cohesion is strong and transport distances are manageable, unitary systems streamline uniform education, health, and infrastructure standards nationwide—though local municipalities still manage day-to-day services.',
    [
      'Unitary states routinely delegate day-to-day municipal administration to cities and towns while keeping ultimate legal supremacy central.',
      'Japan, Sweden, and Uruguay are stable multiparty democracies with active national and municipal elections.',
      'Even compact unitary nations still navigate regional urban–rural economic gaps requiring national fiscal transfers.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),
  item(
    4, '4.8', 'SK2',
    'How can physical geography, ethnic nationalism, and uneven economic development interact to drive devolution in a country like Spain (Catalonia and the Basque Country) or the United Kingdom (Scotland)?',
    'Distinct regional identity plus fiscal grievances fuel demands for regional parliaments or exit',
    [
      'Wealthy regions voluntarily surrender all local tax revenue to central ministries to end local languages',
      'Devolution occurs strictly when central capitals move overseas onto coral atolls',
      'Improved regional rail links automatically erase centuries-old regional languages within five years',
    ],
    'Devolution transfers power downward from central governments to subnational units (like the Scottish Parliament or Spanish autonomous communities) in response to distinct cultural identities, economic imbalances, or physical separation.',
    [
      'Affluent regions like Catalonia often demand greater fiscal autonomy precisely because they resent net tax outflows to central treasuries.',
      'Devolution is a domestic political-constitutional redistribution of authority rather than an overseas capital relocation.',
      'Regional identities and languages such as Catalan, Basque, and Scottish heritage remain vibrant despite modern rail connectivity.',
    ],
    { cognitiveProcess: 'analyze', difficulty: 'moderate' }
  ),
  item(
    4, '4.8', 'SK2',
    'When devolution escalates beyond regional autonomy into complete state fragmentation along hostile ethnic lines—as in Yugoslavia during the 1990s—which term do political geographers apply?',
    'Balkanization into smaller, often mutually antagonistic successor states',
    [
      'Supranational integration pooling sovereign currencies into one continental parliament',
      'Centripetal consolidation uniting rival neighbors through shared civic infrastructure',
      'Maritime delimitation expanding a coastal nation’s territorial waters smoothly',
    ],
    'Balkanization describes the violent or hostile breakup of a larger multinational state into smaller rival states, named after recurring ethnic-nationalist fragmentation across the Balkan Peninsula.',
    [
      'Supranational integration moves in the opposite direction by uniting sovereign states into shared regional institutions.',
      'Centripetal consolidation strengthens national cohesion rather than fracturing a state into hostile successor republics.',
      'Maritime delimitation governs ocean boundaries under UNCLOS rather than inland state disintegration.',
    ],
    { cognitiveProcess: 'identify', difficulty: 'foundational' }
  ),
  item(
    4, '4.9', 'SK2',
    'How do supranational organizations such as the European Union (EU), ASEAN, and the Arctic Council simultaneously empower member states while challenging traditional Westphalian sovereignty?',
    'Members gain collective market and security clout by voluntarily ceding select trade, regulatory, or currency powers',
    [
      'Supranational blocs forcibly conquer member capitals and abolish all national parliaments immediately',
      'Member states keep 100% unilateral control over shared tariffs while enjoying zero treaty obligations',
      'Supranational treaties apply exclusively to private tourism clubs rather than sovereign governments',
    ],
    'Supranationalism trades narrow unilateral autonomy for shared economic scale, border mobility, environmental stewardship, or collective defense—requiring members to abide by common standards, courts, or monetary policy (like the Eurozone).',
    [
      'States join organizations like the EU and ASEAN voluntarily through ratified treaties while retaining national parliaments.',
      'Shared customs unions and single markets require members to honor collective tariff schedules and regulatory rules.',
      'Supranational organizations are formal intergovernmental bodies established by sovereign states to manage trade, law, and security.',
    ],
    { cognitiveProcess: 'evaluate', difficulty: 'moderate' }
  ),
  item(
    4, '4.9', 'SK5',
    'How do transnational corporations, encrypted social media networks, and cross-border climate emissions challenge the traditional territorial sovereignty of individual nation-states?',
    'Capital flows, digital mobilization, and greenhouse gases cross national borders faster than single-state laws can contain',
    [
      'National customs posts can easily block atmospheric carbon dioxide and encrypted satellite signals',
      'Transnational firms legally replace every country’s constitution with corporate employee handbooks',
      'Modern globalization has eliminated all international borders and dissolved every national government',
    ],
    'Contemporary sovereignty faces cross-border pressures from global supply chains, tax competition, viral digital networks, and planetary ecological crises—requiring multilateral treaties alongside domestic governance.',
    [
      'Atmospheric emissions and global digital networks transcend physical border checkpoints, demanding international cooperation.',
      'Sovereign states still write national laws and courts even as mobile corporate capital complicates tax and labor regulation.',
      'Nation-states remain the primary legal actors in global politics even while sharing space with transnational forces.',
    ],
    { cognitiveProcess: 'analyze', difficulty: 'moderate' }
  ),
  item(
    4, '4.10', 'SK2',
    'Which pair accurately contrasts a centripetal force strengthening state cohesion with a centrifugal force threatening state stability?',
    'Inclusive rail links and civic unity (centripetal) vs ethnic exclusion and regional gaps (centrifugal)',
    [
      'Religious persecution and separatist militias (centripetal) versus shared disaster relief (centrifugal)',
      'Severe economic inequality and linguistic suppression (centripetal) versus unified transport grids (centrifugal)',
      'Both national unity festivals and violent border insurgencies act strictly as centripetal forces',
    ],
    'Centripetal forces pull a diverse state together (shared civic institutions, equitable infrastructure, inclusive identity), whereas centrifugal forces pull it apart (sectarian discrimination, sharp regional poverty gaps, separatist conflict).',
    [
      'This reverses the two concepts: persecution and militias pull states apart (centrifugal), while shared relief builds solidarity.',
      'Economic polarization and linguistic repression generate centrifugal resentment, whereas integrated transit supports cohesion.',
      'Violent insurgencies destabilize territorial authority and act as classic centrifugal forces rather than unifying bonds.',
    ],
    { cognitiveProcess: 'compare', difficulty: 'foundational' }
  ),
  item(
    4, '4.10', 'SK5',
    'Why can the exact same cultural symbol—such as adopting a single official national language—function as a centripetal force in one state yet a centrifugal force in another?',
    'It unites a linguistically homogeneous nation-state but alienates minority nations inside a multilingual state',
    [
      'Official languages operate strictly on maritime islands and have no effect inside continental countries',
      'Every multilingual citizen automatically forgets regional heritage once a national law passes',
      'Language policies never influence school funding, public employment, or regional voting behavior',
    ],
    'Context and scale determine whether a policy binds or divides: a single official language streamlines administration in homogeneous states, whereas imposing one majority tongue in a multinational state can spark minority devolution movements.',
    [
      'Language policy is a major political force inside continental states such as Canada, Belgium, Spain, and India.',
      'Restrictive language laws often strengthen—rather than erase—defensive minority nationalism and cultural mobilization.',
      'Official-language rules directly shape civil-service jobs, schooling, and courts, making them potent political flashpoints.',
    ],
    { cognitiveProcess: 'evaluate', difficulty: 'challenge' }
  ),
]);

module.exports = { ITEMS_DEEPENING_U1_U4 };
