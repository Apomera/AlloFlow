#!/usr/bin/env node
'use strict';

// Full native study layers for the AP Human Geography Foundation Pilot Learning Library:
// - 7 reasoning-flow diagrams + 7 diagramPlacements
// - 7 quickReference cards (1 per unit)
// - 28 glossary terms (4 per unit with full chapter/section linkage)
// - 6 misconceptionFamilies + 6 four-stage misconceptionRemediationPlaybooks
// - 7 constructedResponseWorkshops (1 per unit, exact Biology/Gov shape)
// - Builders for flashcards, memoryAids, 21 topicDiagnosticRoutes, 9 studySessionPlans,
//   7 spacedReviewPlans, 7 unitReviewRoutes, 3 reviewLadders, and 3 practiceForms.

const {
  PACK_ID,
  UNITS,
  unitReferences,
} = require('./ap_human_geography_meta.cjs');

const WORKSHOP_REVIEW_NOTE = 'Original unscored planning workshop with a synthetic geographic stimulus. AlloFlow does not score written responses. Not an official AP Human Geography free-response question, rubric, or score; independent AP Human Geography subject-expert, accessibility, and rights review remain pending.';

const DIAGRAM_SPECS = Object.freeze([
  {
    unitNumber: 1,
    domainId: 'thinking-geographically',
    title: 'Cartographic representation, spatial analysis, and scale-shifting flow',
    nodes: [
      { id: 'data', label: 'Geospatial data (GIS, remote sensing, census, fieldwork)' },
      { id: 'map', label: 'Map type & projection trade-off (area, shape, distance, direction)' },
      { id: 'pattern', label: 'Spatial pattern (density, concentration, distance decay, regions)' },
      { id: 'scale', label: 'Scale of analysis reveals local vs. national variation' },
    ],
    textEquivalent: [
      'Geographic inquiry starts by combining quantitative geospatial layers (GIS, GPS, satellite imagery, census tables) with qualitative field observations.',
      'Translating Earth onto a flat map requires selecting a thematic map type and projection whose distortion trade-offs fit the analytical purpose.',
      'Spatial patterns are interpreted through site, situation, density, concentration, time-space compression, and formal, functional, or perceptual region boundaries.',
      'Shifting the scale of analysis from global or national to subnational or local uncovers hidden disparities and reframes policy explanations.',
    ],
  },
  {
    unitNumber: 2,
    domainId: 'population-and-migration',
    title: 'Demographic indicators, transition stages, and migration stream flow',
    nodes: [
      { id: 'density', label: 'Distribution & density (arithmetic, physiological, agricultural)' },
      { id: 'rates', label: 'Vital rates (CBR, CDR, TFR, RNI, dependency ratio)' },
      { id: 'transition', label: 'DTM stage, women’s empowerment, & population policy' },
      { id: 'migration', label: 'Push-pull migration reshapes origin & destination' },
    ],
    textEquivalent: [
      'Physical environments and economic opportunities cluster populations unevenly, measurable through arithmetic, physiological, and agricultural densities.',
      'Age-sex pyramids and vital rates (CBR, CDR, TFR, IMR, RNI, Rule of 70) quantify momentum, dependency ratios, and labor-force structure.',
      'Societies progress through Demographic and Epidemiologic Transition stages as medicine, urbanization, women’s schooling, and state policies reshape birth and death rates.',
      'Push-pull factors, intervening obstacles, and legal categories drive forced and voluntary migration streams that generate remittances, brain drain, and cultural change.',
    ],
  },
  {
    unitNumber: 3,
    domainId: 'cultural-patterns-and-processes',
    title: 'Cultural hearth, diffusion pathways, and landscape-contact flow',
    nodes: [
      { id: 'hearth', label: 'Cultural hearth, traits, language, & religious roots' },
      { id: 'diffusion', label: 'Relocation, contagious, hierarchical, & stimulus diffusion' },
      { id: 'landscape', label: 'Cultural landscape, toponyms, & sequent occupance' },
      { id: 'outcome', label: 'Acculturation, assimilation, syncretism, or resistance' },
    ],
    textEquivalent: [
      'Material and nonmaterial cultural traits—including languages and universalizing or ethnic religions—originate in distinct geographic hearths.',
      'Historical trade, colonialism, and modern media move traits across space via relocation, contagious, hierarchical, and stimulus diffusion.',
      'Human settlement imprints values and history onto the physical environment through architecture, sacred sites, signage, and sequent occupance.',
      'Cultural interaction produces varied spatial outcomes ranging from global convergence and assimilation to acculturation, syncretism, and local preservation.',
    ],
  },
  {
    unitNumber: 4,
    domainId: 'political-patterns-and-processes',
    title: 'Territoriality, boundary governance, and cohesion-devolution flow',
    nodes: [
      { id: 'entity', label: 'State, nation, sovereignty, & territoriality' },
      { id: 'boundaries', label: 'Land boundaries, UNCLOS zones, & internal redistricting' },
      { id: 'governance', label: 'Unitary vs. federal power & supranational alliances' },
      { id: 'forces', label: 'Centripetal cohesion vs. centrifugal devolution pressures' },
    ],
    textEquivalent: [
      'Political geography begins by mapping how cultural nations align with or cut across sovereign states, autonomous regions, and strategic choke points.',
      'States define, delimit, demarcate, and administer land boundaries, claim UNCLOS maritime zones up to 200 nautical miles, and redraw internal electoral districts.',
      'Internal power is organized through unitary or federal constitutions while external treaties pool economic and security governance in supranational blocs.',
      'Centripetal forces strengthen national unity, whereas ethnic, geographic, or economic centrifugal pressures drive devolution or territorial fragmentation.',
    ],
  },
  {
    unitNumber: 5,
    domainId: 'agriculture-and-rural-land-use',
    title: 'Agricultural systems, bid-rent location, and global food-system flow',
    nodes: [
      { id: 'systems', label: 'Climate, survey systems, & intensive/extensive practices' },
      { id: 'revolutions', label: 'Agricultural hearths, mechanization, & Green Revolution' },
      { id: 'location', label: 'Von Thunen bid-rent rings & global agribusiness chains' },
      { id: 'sustainability', label: 'Environmental impacts, food security, & women farmers' },
    ],
    textEquivalent: [
      'Physical climates, historical land surveys, and input intensity sort rural landscapes into distinct subsistence and commercial agricultural systems.',
      'Successive agricultural revolutions—from early domestication and Columbian Exchange to mechanization and Green Revolution inputs—expanded global food output.',
      'Von Thunen bid-rent trade-offs between land rent and transport cost, stretched by refrigeration and agribusiness, organize global agricultural commodity chains.',
      'Contemporary food systems confront salinization, groundwater loss, food deserts, and gender gaps in land and credit access for women farmers.',
    ],
  },
  {
    unitNumber: 6,
    domainId: 'cities-and-urban-land-use',
    title: 'Urban hierarchy, internal city structure, and sustainable planning flow',
    nodes: [
      { id: 'hierarchy', label: 'Urbanization, megacities, world cities, & central places' },
      { id: 'models', label: 'Bid-rent gradients & regional internal urban models' },
      { id: 'change', label: 'Suburban sprawl, redlining legacies, & gentrification' },
      { id: 'planning', label: 'New Urbanism, TOD, greenbelts, & resilient infrastructure' },
    ],
    textEquivalent: [
      'Urbanization concentrates population and services across rank-size systems, primate cities, world-city command hubs, and Christaller central-place hinterlands.',
      'Bid-rent competition, transport corridors, and colonial or regional histories shape distinct North American, Latin American, African, and Asian internal city structures.',
      'Metropolitan growth generates social and ecological pressures including sprawl, informal squatter settlements, redlining disparities, heat islands, and gentrification.',
      'Sustainable urban design pairs mixed-use infill, transit-oriented development, brownfield cleanup, and inclusive governance using quantitative and qualitative urban data.',
    ],
  },
  {
    unitNumber: 7,
    domainId: 'industrial-and-economic-development',
    title: 'Industrial location, development metrics, and sustainable globalization flow',
    nodes: [
      { id: 'location', label: 'Economic sectors, Weber least cost, & agglomeration' },
      { id: 'metrics', label: 'GDP/GNI, HDI, GII, & formal/informal labor' },
      { id: 'trade', label: 'Rostow vs. Wallerstein, comparative advantage, & SEZs' },
      { id: 'sustainable', label: 'Post-Fordist restructuring, SDGs, & ecotourism' },
    ],
    textEquivalent: [
      'Industrialization shifted employment across primary through quinary sectors, with Weber’s Least Cost Theory balancing raw-material weight, markets, labor, and agglomeration.',
      'Development is evaluated through multi-dimensional economic, social, and gender measures (GDP/GNI per capita, HDI, and lower-is-better GII).',
      'Comparative advantage, global trade blocs, offshoring to SEZs/EPZs, and core-periphery hierarchies reshape where manufacturing and high-order services cluster.',
      'Sustainable development strategies—including renewable transitions, women’s microloans, ecotourism, and UN SDGs—seek inclusive prosperity within ecological limits.',
    ],
  },
]);

function buildDiagrams(chapters) {
  const edgeLabels = ['shapes', 'drives', 'governs'];
  const diagrams = DIAGRAM_SPECS.map((spec, index) => {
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
      id: `ap-hg-flow-${String(spec.unitNumber).padStart(2, '0')}`,
      chapterId: chapter.id,
      domainId: spec.domainId,
      title: spec.title,
      type: 'optional-concept-flow',
      diagramType: 'directed-concept-flow',
      learnerPurpose: `Trace the Unit ${spec.unitNumber} sequence connecting spatial inputs and geographic processes to regional and global outcomes.`,
      caption: `An original AP Human Geography Unit ${spec.unitNumber} concept flow summarizing ${spec.title.toLowerCase()}.`,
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
        shortAlt: `Four-step AP Human Geography Unit ${spec.unitNumber} concept flow: ${nodes.map((n) => n.label).join(' -> ')}.`,
        longDescription: `Read from left to right. ${spec.textEquivalent.join(' ')}`,
        textEquivalent: spec.textEquivalent.slice(),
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

  const diagramPlacements = DIAGRAM_SPECS.map((spec, index) => ({
    id: `ap-hg-placement-${String(spec.unitNumber).padStart(2, '0')}`,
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

const QUICK_REFERENCE_CARDS = Object.freeze([
  {
    id: 'ap-hg-reference-01',
    domainId: 'thinking-geographically',
    domainLabel: 'Thinking Geographically',
    title: 'Maps, Spatial Concepts, Scale & Regions',
    purpose: 'Anchors projection distortion trade-offs, geospatial tools, spatial distribution metrics, and scale-of-analysis rules across all seven units.',
    checklistLabel: 'Before answering',
    formulasLabel: 'Core concepts & map rules',
    checklist: [
      'Identify the thematic map type and check whether values are normalized rates/percentages or raw counts.',
      'Separate map scale (1:24,000 large-scale detail vs. 1:50,000,000 small-scale overview) from scale of analysis (data aggregation unit).',
      'Classify regions as formal (uniform trait), functional (nodal flow), or perceptual (vernacular identity).',
    ],
    formulas: [
      'Ground distance = Map distance * Scale denominator (e.g., 4 cm at 1:50,000 = 200,000 cm = 2.0 km).',
      'Projections: Mercator preserves direction/shape (distorts polar area); Gall-Peters preserves area (stretches shape); Robinson balances distortion.',
      'Spatial distribution = Density (frequency per area) + Concentration (clustered vs. dispersed) + Pattern (geometric arrangement).',
      'Geospatial stack: GPS (absolute coordinates), Remote Sensing (aerial/satellite imagery), GIS (layered spatial analysis).',
    ],
    decisionRules: [
      'When a world map shades individual countries separately -> identify the scale of analysis as national, not global.',
      'When technology reduces travel or communication time between distant hubs -> choose time-space compression rather than a change in absolute distance.',
      'When a society adapts arid or mountainous terrain using engineering -> classify as possibilism rather than environmental determinism.',
      'When a zone is defined by commuters, delivery vans, or TV broadcast reach around a hub -> classify as a functional (nodal) region.',
    ],
    cautions: [
      'Large-scale maps show SMALL areas in high detail; small-scale maps show LARGE areas in low detail.',
      'Site describes internal physical/built attributes of a place; situation describes external connectivity to routes and markets.',
      'Choropleth maps using unnormalized raw totals can bias comparisons toward larger geographic units.',
    ],
    originalStudyAid: true,
    officialExamReference: false,
    releaseEligible: false,
  },
  {
    id: 'ap-hg-reference-02',
    domainId: 'population-and-migration',
    domainLabel: 'Population and Migration',
    title: 'Demographic Rates, DTM & Migration Streams',
    purpose: 'Consolidates density formulas, vital-rate calculations, Demographic Transition stages, and forced versus voluntary migration categories.',
    checklistLabel: 'Before answering',
    formulasLabel: 'Core demographic formulas',
    checklist: [
      'Confirm whether a density question asks for total land area (arithmetic), arable land per person (physiological), or arable land per farmer (agricultural).',
      'Check both CBR and CDR before assigning a Demographic Transition Model stage.',
      'Distinguish whether displaced migrants crossed an international border (refugees) or stayed inside their own country (IDPs).',
    ],
    formulas: [
      'Arithmetic Density = Total Population / Total Area; Physiological Density = Total Population / Arable Area; Agricultural Density = Farmers / Arable Area.',
      'Rate of Natural Increase (RNI %) = (CBR - CDR) / 10; Doubling Time (years) ~ 70 / RNI.',
      'Dependency Ratio = ((Pop < 15 + Pop >= 65) / Pop 15-64) * 100; Sex Ratio = (Males / Females) * 100.',
      'Net Migration Rate (per 1,000) = ((Immigrants - Emigrants) / Total Population) * 1,000.',
    ],
    decisionRules: [
      'When CDR falls sharply while CBR stays high -> assign DTM Stage 2 and rapid natural increase.',
      'When CBR falls below CDR in an aging society -> assign DTM Stage 5 and expect pronatalist policies or labor-immigration debates.',
      'When women’s secondary schooling and formal employment expand -> predict later age at first birth and declining TFR.',
      'When migrants follow relatives to an established ethnic neighborhood -> classify as chain migration.',
    ],
    cautions: [
      'A Stage 4 or 5 country can have a higher CDR than a Stage 2 country because of an older age structure, not poorer healthcare.',
      'DTM tracks natural increase (births minus deaths) and does NOT include international migration.',
      'An intervening opportunity stops onward migration via an attractive midpoint job, whereas an intervening obstacle is a barrier.',
    ],
    originalStudyAid: true,
    officialExamReference: false,
    releaseEligible: false,
  },
  {
    id: 'ap-hg-reference-03',
    domainId: 'cultural-patterns-and-processes',
    domainLabel: 'Cultural Patterns and Processes',
    title: 'Cultural Landscapes, Diffusion & Contact Outcomes',
    purpose: 'Clarifies diffusion pathways, religious and linguistic geography, and the boundaries separating acculturation, assimilation, and syncretism.',
    checklistLabel: 'Before answering',
    formulasLabel: 'Diffusion & contact distinctions',
    checklist: [
      'Check whether people physically moved with a cultural trait (relocation) or the trait spread outward while staying strong at its hearth (expansion).',
      'For religions, determine whether the faith actively seeks global converts (universalizing) or ties to one ancestral homeland/group (ethnic).',
      'Check whether minority heritage traits are retained (acculturation), blended into a new form (syncretism), or lost (assimilation).',
    ],
    formulas: [
      'Expansion diffusion subtypes: Contagious (rapid person-to-person), Hierarchical (top-down nodes/elites), Reverse-hierarchical (grassroots up), Stimulus (core idea adapted locally).',
      'Language hierarchy: Language Family -> Language Branch -> Language Group -> Language -> Regional Dialect (bounded by isoglosses).',
      'Contact languages: Lingua Franca (shared trade/working language), Pidgin (simplified contact code), Creole (nativized full language).',
      'Universalizing religions: Christianity, Islam, Buddhism, Sikhism; Ethnic religions: Hinduism, Judaism, Shinto.',
    ],
    decisionRules: [
      'When a global brand modifies menus or designs to fit local religious or cultural norms -> select stimulus diffusion.',
      'When successive empires leave layered buildings and street patterns on one site -> select sequent occupance.',
      'When two cultural traditions fuse into a brand-new practice, language, or faith -> select syncretism.',
      'When identical corporate retail strips make distant towns look interchangeable -> select placelessness.',
    ],
    cautions: [
      'Large total adherent count does not make Hinduism a universalizing religion; missionary appeal and non-ethnic membership define universalizing faiths.',
      'Acculturation preserves core heritage identity; do not confuse it with full assimilation.',
      'Cultural relativism is an analytical lens, not a claim that all practices are identical.',
    ],
    originalStudyAid: true,
    officialExamReference: false,
    releaseEligible: false,
  },
  {
    id: 'ap-hg-reference-04',
    domainId: 'political-patterns-and-processes',
    domainLabel: 'Political Patterns and Processes',
    title: 'Territoriality, Boundaries, UNCLOS & Devolution',
    purpose: 'Organizes political entity classifications, boundary typologies, maritime law zones, redistricting tactics, and governance trade-offs.',
    checklistLabel: 'Before answering',
    formulasLabel: 'Political & maritime rules',
    checklist: [
      'Separate sovereign territory (state) from cultural identity group (nation) before classifying any political entity.',
      'Identify both the boundary’s origin (antecedent, subsequent, consequent, superimposed, geometric, relic) and any dispute type.',
      'Check whether an internal power shift is permanent constitutional federalism, delegated devolution, or supranational treaty pooling.',
    ],
    formulas: [
      'Boundary stages: Definition (treaty) -> Delimitation (map) -> Demarcation (ground markers) -> Administration (enforcement).',
      'UNCLOS maritime zones: 0-12 nm Territorial Sea (full sovereignty); 12-24 nm Contiguous Zone; 0-200 nm Exclusive Economic Zone (resource rights); < 400 nm overlap -> median line.',
      'Electoral geography: Census -> Reapportionment (seat counts) -> Redistricting (district lines); Gerrymandering = Packing + Cracking.',
      'Forces: Centripetal (unifies state) vs. Centrifugal (divides state and fuels devolution or balkanization).',
    ],
    decisionRules: [
      'When a colonial power drew borders cutting through existing ethnic homelands -> classify as superimposed boundary.',
      'When a coastal state disputes offshore fisheries or seabed oil 120 nm from shore -> apply UNCLOS Exclusive Economic Zone rules.',
      'When a central parliament grants a distinct region its own local legislature to quiet separatism -> classify as devolution.',
      'When states eliminate internal tariffs and pool regulatory authority -> classify as supranationalism.',
    ],
    cautions: [
      'An EEZ grants resource rights (fisheries, seabed oil), NOT sovereignty to block foreign commercial navigation.',
      'Reapportionment reassigns the NUMBER of representatives per state; redistricting redraws the MAP boundaries.',
      'The same cultural factor (language or religion) can be centripetal in one country and centrifugal in another.',
    ],
    originalStudyAid: true,
    officialExamReference: false,
    releaseEligible: false,
  },
  {
    id: 'ap-hg-reference-05',
    domainId: 'agriculture-and-rural-land-use',
    domainLabel: 'Agriculture and Rural Land Use',
    title: 'Farming Systems, Von Thunen & Global Food Chains',
    purpose: 'Connects rural survey patterns, agricultural revolutions, von Thunen bid-rent math, agribusiness integration, and sustainability trade-offs.',
    checklistLabel: 'Before answering',
    formulasLabel: 'Von Thunen & system rules',
    checklist: [
      'Classify farming along two independent axes: subsistence vs. commercial AND intensive vs. extensive.',
      'For von Thunen problems, compare perishability/transport cost per kilometer against land rent per hectare.',
      'Identify whether an environmental impact stems from irrigation evaporation (salinization), overgrazing (desertification), or fertilizer runoff (eutrophication).',
    ],
    formulas: [
      'Von Thunen Net Locational Rent: R = Y(p - c) - Y * f * d, where Y = yield/ha, p = market price, c = production cost, f = freight rate/km, d = distance.',
      'Zero-rent outer limit: d_max = (p - c) / f.',
      'Classic von Thunen rings (inner to outer): 1. Dairy & Market Gardening -> 2. Forest/Timber -> 3. Extensive Grains -> 4. Livestock Ranching.',
      'Rural surveys: Metes & Bounds (irregular landmarks), Township & Range (rectilinear grid), Long-Lot (narrow river/road strips).',
    ],
    decisionRules: [
      'When a navigable river or highway crosses a von Thunen plain -> elongate rings along the lower-cost corridor.',
      'When refrigeration and air freight reduce spoilage -> shift perishable production to favorable distant climates at the global scale.',
      'When an arid irrigated basin develops surface salt crusts -> diagnose soil salinization.',
      'When women gain secure land tenure and formal credit -> predict higher farm yields and improved household food security.',
    ],
    cautions: [
      'Intensive does not mean commercial: wet-rice paddy farming is intensive subsistence, while cattle ranching is extensive commercial.',
      'Green Revolution gains raised grain yields dramatically but increased reliance on synthetic fertilizers, pesticides, and groundwater.',
      'A food desert is an economic and spatial fresh-food access gap, not an arid physical desert.',
    ],
    originalStudyAid: true,
    officialExamReference: false,
    releaseEligible: false,
  },
  {
    id: 'ap-hg-reference-06',
    domainId: 'cities-and-urban-land-use',
    domainLabel: 'Cities and Urban Land Use',
    title: 'Urban Hierarchies, City Models & Sustainability',
    purpose: 'Links rank-size and gravity calculations, regional urban land-use models, infrastructure equity, and sustainable city planning.',
    checklistLabel: 'Before answering',
    formulasLabel: 'Urban hierarchy formulas & models',
    checklist: [
      'Check whether an urban hierarchy item tests population size (megacity, rank-size, primate) or global economic control (world city).',
      'Inspect where high-income housing sits (outer ring in Burgess vs. central spine in Griffin-Ford) to identify regional city models.',
      'Pair sustainability goals (smart growth, TOD, greenbelts) with potential housing-affordability and displacement trade-offs.',
    ],
    formulas: [
      'Rank-Size Rule: P_n = P_1 / n (nth-largest city population = largest city population divided by rank n).',
      'Gravity Model Interaction: I = (P_1 * P_2) / d^2 (increases with populations, drops steeply with squared distance).',
      'Urbanization % = (Urban Population / Total Population) * 100; Urban Density = Residents / Urban Area.',
      'Central Place Theory: Threshold = minimum customer base; Range = maximum travel distance.',
    ],
    decisionRules: [
      'When the largest city is more than twice the second-largest city -> classify as a primate city.',
      'When a city features a colonial port zone and mixed commercial/residential sectors -> match the Southeast Asian (McGee) model.',
      'When older inner neighborhoods gain luxury renovations and rising rents displace low-income renters -> identify gentrification.',
      'When redevelopment cleans a contaminated industrial parcel for mixed-use housing -> identify brownfield remediation.',
    ],
    cautions: [
      'Do not swap threshold (minimum customer count) and range (maximum travel distance) in Central Place Theory.',
      'A megacity (> 10 million people) is not automatically an alpha world city.',
      'Greenbelts limit sprawl effectively but can inflate housing costs unless paired with dense, affordable infill.',
    ],
    originalStudyAid: true,
    officialExamReference: false,
    releaseEligible: false,
  },
  {
    id: 'ap-hg-reference-07',
    domainId: 'industrial-and-economic-development',
    domainLabel: 'Industrial and Economic Development',
    title: 'Weber Location, HDI/GII, Trade & Sustainable Growth',
    purpose: 'Integrates economic sectors, industrial location math, composite development indicators, development theories, and global trade restructuring.',
    checklistLabel: 'Before answering',
    formulasLabel: 'Economic & industrial formulas',
    checklist: [
      'Compare raw-material weight against finished-product weight before applying Weber’s Least Cost Theory.',
      'Verify indicator direction: higher HDI is better, whereas LOWER GII indicates greater gender equality.',
      'Distinguish internal linear modernization (Rostow) from global core-periphery structural interdependence (Wallerstein).',
    ],
    formulas: [
      'Material Index = Weight of Localized Raw Materials / Weight of Final Product (> 1 bulk-reducing near raw materials; < 1 bulk-gaining near market).',
      'Location Quotient (LQ) = (Local Sector Share) / (National Sector Share); LQ > 1 signals regional specialization.',
      'GDP per Capita = Total GDP / Total Population; HDI combines GNI per capita, life expectancy, and schooling.',
      'Sectors: Primary (extraction) -> Secondary (manufacturing) -> Tertiary (services) -> Quaternary (info/R&D) -> Quinary (top decision-makers).',
    ],
    decisionRules: [
      'When raw ore or timber loses heavy mass during processing -> locate near raw materials (bulk-reducing).',
      'When water or air-filled volume is added near consumers -> locate near markets (bulk-gaining).',
      'When a country creates duty-free coastal factory zones for foreign investors -> classify as SEZs/EPZs.',
      'When tourism caps visitor loads and funds local conservation and wages -> classify as ecotourism.',
    ],
    cautions: [
      'Lower GII (closer to 0) means GREATER gender equality; never read a high GII as strong equality.',
      'Deindustrialization lowers manufacturing’s share of jobs in core countries but does not eliminate high-value automated manufacturing.',
      'GDP per capita hides subnational inequality and excludes large informal economies.',
    ],
    originalStudyAid: true,
    officialExamReference: false,
    releaseEligible: false,
  },
]);

const GLOSSARY_SPECS = Object.freeze([
  // Unit 1 (4 terms)
  { unit: 1, sectionIndex: 1, term: 'Choropleth map', aliases: ['shaded thematic map'], definition: 'A thematic map that shades defined enumeration areas (such as counties or countries) in proportion to a normalized quantitative variable such as rate or percentage.' },
  { unit: 1, sectionIndex: 1, term: 'Geographic Information System (GIS)', aliases: ['GIS'], definition: 'A computer system that captures, stores, overlays, and analyzes geographically referenced data layers to reveal spatial relationships and guide decision-making.' },
  { unit: 1, sectionIndex: 2, term: 'Time-space compression', aliases: ['spatial compression'], definition: 'The reduction in effective travel and communication time between distant places caused by innovations in transportation and telecommunications.' },
  { unit: 1, sectionIndex: 3, term: 'Scale of analysis', aliases: ['analytical scale'], definition: 'The geographic level—global, regional, national, subnational, or local—at which data are aggregated and interpreted, shaping which spatial patterns appear.' },
  // Unit 2 (4 terms)
  { unit: 2, sectionIndex: 1, term: 'Physiological density', aliases: ['arable population density'], definition: 'The ratio of a country’s total population to its area of arable land, measuring human pressure on productive agricultural land.' },
  { unit: 2, sectionIndex: 2, term: 'Demographic Transition Model', aliases: ['DTM'], definition: 'A five-stage historical model linking industrialization, public health, and social change to shifts in crude birth rates, crude death rates, and natural population growth.' },
  { unit: 2, sectionIndex: 2, term: 'Dependency ratio', aliases: ['age dependency ratio'], definition: 'The ratio of non-working-age dependents (under 15 and 65 or older) to the working-age population (15 to 64), expressed per 100 working-age residents.' },
  { unit: 2, sectionIndex: 3, term: 'Internally displaced person (IDP)', aliases: ['IDP'], definition: 'A person forced to flee home due to armed conflict, persecution, or disaster who relocates within the borders of their own country rather than crossing an international border.' },
  // Unit 3 (4 terms)
  { unit: 3, sectionIndex: 1, term: 'Sequent occupance', aliases: ['layered cultural landscape'], definition: 'The visible succession of cultural imprints left on a place’s landscape as different societies inhabit and modify it over historical eras.' },
  { unit: 3, sectionIndex: 2, term: 'Stimulus diffusion', aliases: ['adaptive diffusion'], definition: 'A form of expansion diffusion in which an underlying cultural idea or innovation spreads to a new area and is adapted locally into a modified product or practice.' },
  { unit: 3, sectionIndex: 2, term: 'Lingua franca', aliases: ['common trade language'], definition: 'A mutually understood working language adopted for commerce, diplomacy, or scholarship by speakers of different native languages.' },
  { unit: 3, sectionIndex: 3, term: 'Cultural syncretism', aliases: ['syncretism'], definition: 'The blending of traits from two or more distinct cultural or religious traditions to form a new, composite cultural practice, belief, or art form.' },
  // Unit 4 (4 terms)
  { unit: 4, sectionIndex: 1, term: 'Stateless nation', aliases: ['nation without a state'], definition: 'A cultural group united by shared language, history, and homeland identity that lacks an internationally recognized independent sovereign state.' },
  { unit: 4, sectionIndex: 2, term: 'Superimposed boundary', aliases: ['imposed border'], definition: 'A political border drawn by an external power without regard for pre-existing ethnic, linguistic, or cultural divisions on the ground.' },
  { unit: 4, sectionIndex: 2, term: 'Exclusive Economic Zone (EEZ)', aliases: ['UNCLOS EEZ'], definition: 'A maritime zone extending up to 200 nautical miles from a coastal state’s baseline in which that state holds exclusive rights to explore and manage marine and seabed resources.' },
  { unit: 4, sectionIndex: 3, term: 'Devolution', aliases: ['regional power transfer'], definition: 'The transfer of selected governmental powers from a central national authority to subnational regional governments in response to ethnic, economic, or geographic pressures.' },
  // Unit 5 (4 terms)
  { unit: 5, sectionIndex: 1, term: 'Green Revolution', aliases: ['Third Agricultural Revolution'], definition: 'The mid-twentieth-century diffusion of high-yield crop varieties, synthetic fertilizers, pesticides, and irrigation that sharply increased grain harvests in developing regions.' },
  { unit: 5, sectionIndex: 2, term: 'Von Thunen model', aliases: ['agricultural bid-rent model'], definition: 'An economic model explaining concentric rural land-use rings around a market based on trade-offs between land rent, crop perishability, and transportation cost.' },
  { unit: 5, sectionIndex: 2, term: 'Commodity chain', aliases: ['global agricultural supply chain'], definition: 'The linked network of input suppliers, farms, processors, transporters, and retailers that brings an agricultural product from raw production to final consumers.' },
  { unit: 5, sectionIndex: 3, term: 'Soil salinization', aliases: ['agricultural salinization'], definition: 'The accumulation of water-soluble salts in upper soil layers caused by repeated irrigation and high evaporation in arid regions, reducing crop fertility.' },
  // Unit 6 (4 terms)
  { unit: 6, sectionIndex: 1, term: 'Primate city', aliases: ['dominant national metropolis'], definition: 'A country’s largest city that holds more than twice the population of the second-largest city and disproportionately concentrates political, economic, and cultural power.' },
  { unit: 6, sectionIndex: 1, term: 'Central Place Theory', aliases: ['Christaller model'], definition: 'A spatial theory explaining the size, spacing, and hexagonal market hinterlands of settlements through the consumer threshold and travel range of goods and services.' },
  { unit: 6, sectionIndex: 3, term: 'Gentrification', aliases: ['urban neighborhood reinvestment'], definition: 'The influx of capital and higher-income residents into previously disinvested urban neighborhoods, renovating housing stock while often raising rents and displacing lower-income residents.' },
  { unit: 6, sectionIndex: 3, term: 'Transit-oriented development (TOD)', aliases: ['TOD'], definition: 'Compact, mixed-use urban design clustering housing, jobs, and civic amenities within walking distance of high-capacity public transit stations.' },
  // Unit 7 (4 terms)
  { unit: 7, sectionIndex: 1, term: 'Weber Least Cost Theory', aliases: ['industrial location theory'], definition: 'An industrial location framework proposing that manufacturers select sites minimizing combined transportation, labor, and agglomeration costs.' },
  { unit: 7, sectionIndex: 2, term: 'Gender Inequality Index (GII)', aliases: ['UN GII'], definition: 'A composite UN index from 0 to 1 measuring gender disparities in reproductive health, empowerment, and labor participation, where lower values signify greater equality.' },
  { unit: 7, sectionIndex: 3, term: 'Special Economic Zone (SEZ)', aliases: ['Export Processing Zone'], definition: 'A designated geographic area within a country offering reduced tariffs, tax incentives, and port infrastructure to attract foreign direct investment and export manufacturing.' },
  { unit: 7, sectionIndex: 3, term: 'Ecotourism', aliases: ['sustainable nature tourism'], definition: 'Low-impact travel to natural areas that supports environmental conservation, respects local cultures, and channels economic benefits directly to host communities.' },
]);

function buildGlossary(chapters) {
  return GLOSSARY_SPECS.map((spec, idx) => {
    const chapter = chapters[spec.unit - 1];
    const section = chapter.sections[spec.sectionIndex - 1];
    const unit = UNITS[spec.unit - 1];
    return {
      id: `ap-hg-gloss-${String(idx + 1).padStart(2, '0')}`,
      term: spec.term,
      definition: spec.definition,
      aliases: spec.aliases.slice(),
      chapterIds: [chapter.id],
      domainIds: [unit.id],
      linkage: {
        occurrences: [
          {
            chapterId: chapter.id,
            chapterTitle: chapter.title,
            domainId: unit.id,
            domain: chapter.title,
            sectionId: section.id,
            sectionHeading: section.heading,
            occurrences: 1,
          },
        ],
      },
      reviewStatus: 'source-reviewed-editorial-pass',
      references: unitReferences(spec.unit).slice(0, 2),
    };
  });
}

const MISCONCEPTION_SPECS = Object.freeze([
  {
    slug: 'scale-confusion',
    label: 'Map Scale vs. Scale of Analysis Confusion',
    description: 'Learners equate the geographic extent of a map frame with its scale of analysis, or mistake a large representative fraction (1:10,000) for a continent-wide small-scale map.',
    remediationMove: 'Check two separate items before answering: the representative fraction size (detail level) and the exact unit of data aggregation (global, regional, national, subnational, or local).',
    title: 'Separating Cartographic Scale from Geographic Scale of Analysis',
    recognitionCue: 'You labeled a world map shaded by individual countries as "global scale" or chose a small-scale map when a prompt asked for street-level neighborhood detail.',
    repairQuestion: 'What exact geographic unit aggregates each data value on the map, and how much ground distance does one centimeter represent?',
    unitFilter: [1, 6],
    stages: [
      { order: 1, id: 'recognize', label: 'Recognize', instruction: 'Inspect the map legend and boundary lines to separate the map frame extent from the smallest unit shaded with its own data value.', requiredOutput: 'Two labeled notes: map frame extent and exact data aggregation unit.' },
      { order: 2, id: 'repair', label: 'Repair', instruction: 'Convert two representative fractions (1:24,000 and 1:2,400,000) into kilometers per centimeter to anchor why larger fractions mean smaller ground areas.', requiredOutput: 'Calculated ground distances showing that 1:24,000 displays 100 times greater linear detail.' },
      { order: 3, id: 'practice', label: 'Targeted practice', instruction: 'Compare a national-level literacy map against a provincial-level map of the same country and write one pattern visible only at the finer scale.', requiredOutput: 'One-sentence scale-shift comparison citing subnational variation masked by the national mean.' },
      { order: 4, id: 'retry', label: 'Retry & transfer', instruction: 'Re-attempt the missed scale item and answer one new regionalization or urban census-tract prompt by stating the scale of analysis before reading options.', requiredOutput: 'Accurate answers on both items with an explicit scale verification line.' },
    ],
  },
  {
    slug: 'density-and-dtm',
    label: 'Density Ratios & Demographic Transition Rate Reversals',
    description: 'Learners swap physiological and agricultural density denominators, or assume Stage 2 growth stems from rising birth rates and that higher Stage 5 CDR means weak healthcare.',
    remediationMove: 'Write numerator and denominator explicitly for density ratios, and pair CBR, CDR, and age structure together before assigning a DTM stage.',
    title: 'Verifying Density Formulas and Demographic Transition Mechanisms',
    recognitionCue: 'You picked an answer claiming Stage 2 birth rates surged or confused farmers per arable area with total population per arable area.',
    repairQuestion: 'Which exact population group sits in the numerator, and is mortality changing because of healthcare quality or an older age structure?',
    unitFilter: [2],
    stages: [
      { order: 1, id: 'recognize', label: 'Recognize', instruction: 'Underline the exact numerator (total people vs. farmers) and denominator (total area vs. arable area) in the prompt.', requiredOutput: 'Formula match pairing the prompt with arithmetic, physiological, or agricultural density.' },
      { order: 2, id: 'repair', label: 'Repair', instruction: 'Plot CBR and CDR across DTM Stages 1-5 and circle why the gap opens in Stage 2 (falling CDR) and inverts in Stage 5 (elderly cohorts).', requiredOutput: 'Five-stage table listing CBR trend, CDR trend, RNI direction, and primary driver.' },
      { order: 3, id: 'practice', label: 'Targeted practice', instruction: 'Compute RNI, Rule of 70 doubling time, and physiological density on a fresh two-country dataset and compare their resource implications.', requiredOutput: 'Verified calculations plus a two-sentence contrast of land pressure and mechanization.' },
      { order: 4, id: 'retry', label: 'Retry & transfer', instruction: 'Re-solve the missed demographic item and apply the same numerator/stage check to a population pyramid policy question.', requiredOutput: 'Correct selections backed by explicit rate and age-cohort reasoning.' },
    ],
  },
  {
    slug: 'diffusion-and-contact',
    label: 'Diffusion Pathways & Cultural Contact Misclassification',
    description: 'Learners confuse stimulus diffusion with relocation diffusion, mistake large ethnic religions for universalizing faiths, or equate acculturation with total assimilation.',
    remediationMove: 'Test physical carrier movement, local adaptation, missionary scope, and whether heritage traits persist before classifying any cultural scenario.',
    title: 'Distinguishing Diffusion Types and Cultural Interaction Outcomes',
    recognitionCue: 'You chose relocation diffusion when a local firm adapted a foreign concept, or labeled partial heritage retention as full assimilation.',
    repairQuestion: 'Did the trait arrive unchanged with migrating people, spread down an urban hierarchy, or adapt its core concept to local culture?',
    unitFilter: [3],
    stages: [
      { order: 1, id: 'recognize', label: 'Recognize', instruction: 'Highlight verbs in the scenario showing migration, person-to-person spread, top-down rollout, or local modification of an idea.', requiredOutput: 'Highlighted verb list mapped to one specific diffusion category.' },
      { order: 2, id: 'repair', label: 'Repair', instruction: 'Build a four-row matrix separating acculturation, assimilation, syncretism, and multiculturalism by what happens to minority cultural traits.', requiredOutput: 'Completed matrix with one original geographic example per row.' },
      { order: 3, id: 'practice', label: 'Targeted practice', instruction: 'Classify two religious diffusion cases (one universalizing, one ethnic) by hearth, conversion practice, and spatial footprint.', requiredOutput: 'Two-case justification explaining why adherent size alone does not decide the category.' },
      { order: 4, id: 'retry', label: 'Retry & transfer', instruction: 'Retry the missed Unit 3 item and solve a fresh cultural landscape or language diffusion question using the verb-and-outcome check.', requiredOutput: 'Correct answers supported by exact diffusion and contact terminology.' },
    ],
  },
  {
    slug: 'political-boundaries-and-sovereignty',
    label: 'Nation-State, Boundary Origin & UNCLOS Sovereignty Mix-ups',
    description: 'Learners treat "nation" and "state" as synonyms, confuse UNCLOS EEZ resource rights with full territorial sovereignty, or swap reapportionment and redistricting.',
    remediationMove: 'Map cultural nation against sovereign state borders separately, and verify exact UNCLOS mileage limits (12 nm vs. 200 nm) before choosing.',
    title: 'Precision in Political Entities, Boundaries, and Maritime Law',
    recognitionCue: 'You labeled a diverse multinational country a nation-state or claimed a coastal state can ban foreign merchant ships throughout its 200-nm EEZ.',
    repairQuestion: 'Does the scenario describe cultural identity, sovereign control, marine resource rights, or electoral line drawing?',
    unitFilter: [4],
    stages: [
      { order: 1, id: 'recognize', label: 'Recognize', instruction: 'Check whether the prompt asks about a cultural group (nation), a legal government (state), a land border origin, or a maritime zone.', requiredOutput: 'Category tag distinguishing cultural, territorial, maritime, or electoral scope.' },
      { order: 2, id: 'repair', label: 'Repair', instruction: 'Sketch the UNCLOS distance bands (12 nm Territorial Sea, 24 nm Contiguous Zone, 200 nm EEZ, median line) alongside permitted navigation rights.', requiredOutput: 'Ordered distance table specifying sovereignty versus resource-only rights.' },
      { order: 3, id: 'practice', label: 'Targeted practice', instruction: 'Contrast a superimposed border with a consequent border and contrast packing with cracking in a hypothetical six-district map.', requiredOutput: 'Side-by-side comparison demonstrating each boundary and redistricting mechanism.' },
      { order: 4, id: 'retry', label: 'Retry & transfer', instruction: 'Retry the missed Unit 4 item and complete one new devolution or supranationalism prompt with explicit sovereignty boundaries.', requiredOutput: 'Accurate answers distinguishing internal devolution from international treaty pooling.' },
    ],
  },
  {
    slug: 'rural-and-urban-bid-rent',
    label: 'Von Thunen Bid-Rent & Regional Urban Model Inversions',
    description: 'Learners equate intensive agriculture with commercial wealth, misorder von Thunen rings, or apply North American suburban wealth rings to Latin American cities.',
    remediationMove: 'Compare input intensity per hectare and transport cost per kilometer first, and verify which world region an urban land-use model represents.',
    title: 'Aligning Bid-Rent Gradients Across Rural and Urban Space',
    recognitionCue: 'You placed ranching near a von Thunen market, confused threshold with range, or put affluent Latin American residents solely in outer squatter zones.',
    repairQuestion: 'Which land use pays the highest rent near the core, and how do regional history and transport corridors alter concentric geometry?',
    unitFilter: [5, 6],
    stages: [
      { order: 1, id: 'recognize', label: 'Recognize', instruction: 'Identify whether the prompt describes rural crop transport costs, central-place service reach, or internal city residential sorting.', requiredOutput: 'Model identification matching the prompt to von Thunen, Christaller, or a regional urban model.' },
      { order: 2, id: 'repair', label: 'Repair', instruction: 'Compute net locational rent at two distances for a perishable crop and an extensive grain, then contrast Burgess with the Griffin-Ford spine-and-periphery pattern.', requiredOutput: 'Worked bid-rent calculation plus a two-column contrast of North American vs. Latin American wealth patterns.' },
      { order: 3, id: 'practice', label: 'Targeted practice', instruction: 'Classify two services by threshold and range and explain how a river or rail corridor warps concentric rings.', requiredOutput: 'Written explanation linking transport corridors to elongated land-use bands.' },
      { order: 4, id: 'retry', label: 'Retry & transfer', instruction: 'Re-attempt the missed Unit 5 or Unit 6 item and solve a new agricultural or urban model scenario without inverting rent gradients.', requiredOutput: 'Correct answers verified by explicit rent, transport, and regional-model checks.' },
    ],
  },
  {
    slug: 'industrial-location-and-index-direction',
    label: 'Weber Material-Weight & Development Index Direction Errors',
    description: 'Learners reverse bulk-reducing versus bulk-gaining plant locations under Weber’s theory or read a higher GII value as greater gender equality.',
    remediationMove: 'Compare input weight to output weight before placing a factory, and verify whether higher or lower numbers signal favorable outcomes on HDI, GII, and IMR.',
    title: 'Correcting Industrial Location Rules and Development Index Scales',
    recognitionCue: 'You placed a soft-drink bottler near a remote syrup plant or interpreted GII = 0.55 as stronger gender equality than GII = 0.08.',
    repairQuestion: 'Does the product get heavier or lighter during manufacturing, and does a value closer to zero mean better or worse performance on this index?',
    unitFilter: [7],
    stages: [
      { order: 1, id: 'recognize', label: 'Recognize', instruction: 'Check the unit of every index in the prompt (HDI higher = better; GII and IMR lower = better) and note whether mass is lost or gained in manufacturing.', requiredOutput: 'Direction key for each index or a material-index ratio (> 1 vs. < 1).' },
      { order: 2, id: 'repair', label: 'Repair', instruction: 'Pair one bulk-reducing industry (copper smelting) and one bulk-gaining industry (beverage bottling) with their least-cost locations and justify each by freight weight.', requiredOutput: 'Two-row Weber justification table showing raw weight, final weight, and optimal site.' },
      { order: 3, id: 'practice', label: 'Targeted practice', instruction: 'Interpret a three-country table showing GDP per capita, HDI, GII, and primary-sector share under both Rostow and Wallerstein lenses.', requiredOutput: 'Three-sentence synthesis comparing economic output against human and gender development.' },
      { order: 4, id: 'retry', label: 'Retry & transfer', instruction: 'Retry the missed Unit 7 item and solve a new SEZ, location quotient, or sustainable-development question verifying every metric’s direction.', requiredOutput: 'Correct answers accompanied by verified metric-direction and weight-ratio notes.' },
    ],
  },
]);

function buildMisconceptions(items) {
  const misconceptionFamilies = [];
  const misconceptionRemediationPlaybooks = [];
  for (const spec of MISCONCEPTION_SPECS) {
    const familyId = `ap-hg-mf-${spec.slug}`;
    const playbookId = `ap-hg-pb-${spec.slug}`;
    const matchingItems = items
      .filter((item) => spec.unitFilter.includes(Number(item.topicIds[0].split('.')[0])))
      .slice(0, 12)
      .map((item) => item.id);
    misconceptionFamilies.push({
      id: familyId,
      label: spec.label,
      description: spec.description,
      remediationMove: spec.remediationMove,
      remediationPlaybookId: playbookId,
      itemIds: matchingItems,
    });
    misconceptionRemediationPlaybooks.push({
      id: playbookId,
      familyId,
      familyLabel: spec.label,
      title: spec.title,
      recognitionCue: spec.recognitionCue,
      repairQuestion: spec.repairQuestion,
      stages: spec.stages.map((stage) => ({ ...stage })),
      status: 'internal-remediation-playbook',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    });
  }
  return { misconceptionFamilies, misconceptionRemediationPlaybooks };
}

const WORKSHOP_SPECS = Object.freeze([
  {
    unit: 1,
    topicIds: ['1.2', '1.6'],
    taskType: 'Geospatial data & scale-of-analysis planning',
    title: 'Evaluate regional health disparities across two scales of analysis',
    prompt: 'Plan a multi-part geographic response that compares national versus county-level clinic access data, selects an appropriate GIS workflow, and states one limitation of the mapped evidence. This is an unscored planning exercise, not an official AP prompt.',
    stimulus: 'Original synthetic scenario: National census data for Country V show an average of 3.2 primary-care clinics per 10,000 residents. When a public health team maps the same metric by county in a GIS, coastal urban counties average 5.8 clinics per 10,000 residents while mountainous northern counties average 0.7 clinics per 10,000 residents, with winter road closures doubling travel times.',
    taskParts: [
      'Identify the two scales of analysis presented in the scenario and explain why the national statistic masks important spatial patterns.',
      'Explain how overlaying two additional GIS data layers could help regional planners prioritize locations for new mobile clinics.',
      'Describe one limitation of relying solely on quantitative county clinic ratios without qualitative local fieldwork.',
    ],
    planningFrame: [
      { label: 'Scale', guidance: 'Name both scales of analysis (national and local/county) and contrast the specific averages reported at each scale.' },
      { label: 'GIS layers', guidance: 'Select two concrete spatial layers—such as road networks, population density, or age distribution—and tie them to site selection.' },
      { label: 'Process', guidance: 'Connect mountain terrain and winter closures to distance decay and friction of distance for rural patients.' },
      { label: 'Qualitative limit', guidance: 'State one community factor—such as language access, trust, or clinic hours—that quantitative ratios cannot measure alone.' },
    ],
    successCriteria: [
      'The plan clearly distinguishes the national scale average (3.2) from the local county disparity (5.8 vs. 0.7).',
      'Two concrete GIS data layers are named and linked logically to reducing patient travel time.',
      'Physical friction of distance in mountainous winter corridors is integrated as a geographic mechanism.',
      'A specific qualitative fieldwork method (interviews or site visits) is justified to complement quantitative counts.',
    ],
    commonPitfalls: [
      'Confusing map scale (1:50,000) with scale of analysis (national vs. county aggregation).',
      'Describing GPS coordinates alone instead of multi-layer GIS spatial overlay analysis.',
      'Assuming county averages mean every resident inside an urban county enjoys effortless clinic access.',
      'Restating numbers from the stimulus without explaining why spatial aggregation hid the rural shortage.',
    ],
    sampleOutline: [
      'Scale shift: National data (3.2/10k) averages out an eight-fold gap between urban coastal (5.8) and mountain northern counties (0.7).',
      'GIS overlay: Combining winter road-network accessibility, elderly population clusters, and topography identifies high-need hub towns.',
      'Qualitative check: Resident interviews reveal clinic operating hours, transport costs, and language barriers invisible in county counts.',
    ],
  },
  {
    unit: 2,
    topicIds: ['2.5', '2.9'],
    taskType: 'Demographic transition & aging-policy analysis',
    title: 'Assess fiscal and migration responses to a Stage 5 aging population',
    prompt: 'Plan an analytical response that classifies a country’s demographic profile, evaluates both a pronatalist policy and an immigration policy, and explains how women’s workforce shifts relate to fertility trends. This is an unscored planning exercise, not an official AP prompt.',
    stimulus: 'Original synthetic scenario: Country K records a Crude Birth Rate of 7 per 1,000, a Crude Death Rate of 12 per 1,000, a Total Fertility Rate of 1.2, and 28 percent of residents aged 65 or older. Over the past 30 years, female university completion rose from 24 percent to 68 percent while urban housing costs tripled in major job centers.',
    taskParts: [
      'Identify Country K’s stage in the Demographic Transition Model and calculate its Rate of Natural Increase using the given vital rates.',
      'Explain how rising female higher education and urban housing costs contributed to the decline in Total Fertility Rate.',
      'Compare one economic benefit and one social or political challenge of using skilled labor immigration versus pronatalist childcare subsidies to offset population aging.',
    ],
    planningFrame: [
      { label: 'Classify & compute', guidance: 'Compute RNI = (7 - 12) / 10 = -0.5% and tie negative RNI plus 28% elderly share to DTM Stage 5.' },
      { label: 'Social drivers', guidance: 'Link expanded female careers, later marriage/childbearing, and high urban housing costs directly to below-replacement TFR.' },
      { label: 'Policy compare', guidance: 'Weigh immediate working-age labor gains from immigration against long-term fertility goals and budget costs of childcare subsidies.' },
      { label: 'Trade-offs', guidance: 'Identify one concrete challenge for each policy (cultural integration debates vs. slow 20-year lag before newborns enter the workforce).' },
    ],
    successCriteria: [
      'RNI is accurately computed as -0.5 percent and linked to Stage 5 natural decrease.',
      'Female educational attainment and urban living costs are connected causally to delayed childbearing and lower TFR.',
      'Immigration and pronatalist subsidies are both evaluated with balanced economic and social reasoning.',
      'The plan notes the demographic time lag inherent in pronatalist policies compared with working-age immigration.',
    ],
    commonPitfalls: [
      'Dividing CBR minus CDR by 100 instead of 10, yielding an incorrect RNI percentage.',
      'Claiming a CDR of 12 proves Country K has poor hospitals rather than an older age pyramid.',
      'Describing only one policy when the prompt explicitly asks to compare immigration and pronatalist subsidies.',
      'Treating the Demographic Transition Model as accounting for international migration automatically.',
    ],
    sampleOutline: [
      'Stage & rate: CBR 7 minus CDR 12 divided by 10 gives -0.5% RNI, placing Country K in DTM Stage 5 with rising old-age dependency.',
      'Fertility drivers: Higher female education expands formal career options while costly urban apartments raise the opportunity cost of large families.',
      'Policy comparison: Immigration supplies working-age taxpayers immediately but can spark political backlash; pronatalist subsidies support families yet take two decades to expand labor supply.',
    ],
  },
  {
    unit: 3,
    topicIds: ['3.4', '3.8'],
    taskType: 'Cultural diffusion & landscape synthesis',
    title: 'Trace diffusion mechanisms and cultural contact in a global port city',
    prompt: 'Plan a structured response that distinguishes two diffusion mechanisms acting on a cuisine, interprets visible landscape evidence, and evaluates whether cultural contact caused syncretism or assimilation. This is an unscored planning exercise, not an official AP prompt.',
    stimulus: 'Original synthetic scenario: Migrant families from coastal Southeast Asia settled in Port City M during the 1980s, opening family noodle shops with bilingual signs near the docks. In the 2010s, local culinary entrepreneurs adapted those spice broths into handheld wheat-tortilla wraps marketed through downtown food trucks and social media across three metropolitan districts.',
    taskParts: [
      'Identify the type of diffusion illustrated by the 1980s dockside noodle shops and contrast it with the diffusion type shown by the 2010s spice-broth wraps.',
      'Describe two visible features of the cultural landscape in Port City M that signal ethnic heritage and sense of place.',
      'Evaluate whether the 2010s food-truck trend best exemplifies cultural syncretism or full assimilation, supporting your claim with evidence from the scenario.',
    ],
    planningFrame: [
      { label: 'Diffusion pair', guidance: 'Match the 1980s migrant shops to relocation diffusion and the 2010s modified wraps to stimulus diffusion.' },
      { label: 'Landscape cues', guidance: 'Point to concrete visible artifacts—bilingual signage, specialized storefronts, or street food trucks—creating a distinct sense of place.' },
      { label: 'Contact claim', guidance: 'Argue for cultural syncretism because Southeast Asian flavor profiles blended with local handheld wrap formats into a new product.' },
      { label: 'Contrast boundary', guidance: 'Explain why this is not full assimilation: the original community shops and bilingual heritage identity remain visible rather than erased.' },
    ],
    successCriteria: [
      'Relocation diffusion (1980s migrants) and stimulus diffusion (2010s adapted wraps) are accurately named and contrasted.',
      'Two specific material landscape markers are tied to ethnic enclave identity and sense of place.',
      'Syncretism is defended by pointing to the fusion of distinct culinary traditions into a novel form.',
      'The distinction between syncretism/acculturation and complete cultural assimilation is explicitly explained.',
    ],
    commonPitfalls: [
      'Labeling the modified wraps as pure relocation diffusion even though local entrepreneurs altered the underlying concept.',
      'Calling the culinary blend complete assimilation when heritage noodle shops and bilingual signs persisted.',
      'Listing abstract beliefs rather than visible cultural landscape features when asked for landscape evidence.',
      'Ignoring the role of contemporary social media in accelerating urban diffusion.',
    ],
    sampleOutline: [
      'Diffusion contrast: 1980s dockside shops reflect relocation diffusion with migrant carriers; 2010s broth-inspired wraps reflect stimulus diffusion adapting the core idea locally.',
      'Landscape evidence: Bilingual storefront signage and concentrated dockside family restaurants establish a visible ethnic enclave and sense of place.',
      'Contact evaluation: Merging Southeast Asian spice broths with local wraps generates syncretism rather than assimilation because heritage traditions remain active.',
    ],
  },
  {
    unit: 4,
    topicIds: ['4.4', '4.8'],
    taskType: 'Political boundaries & devolution analysis',
    title: 'Analyze boundary legacies and devolutionary pressures in a coastal state',
    prompt: 'Plan a geographic response explaining how a colonial boundary created present-day centrifugal pressures, proposing one devolutionary governance reform, and identifying an UNCLOS maritime issue along the coast. This is an unscored planning exercise, not an official AP prompt.',
    stimulus: 'Original synthetic scenario: State R gained independence in 1962 within straight-line borders originally drawn by a European colonial treaty. Its northern peninsula holds a linguistically distinct minority nation and 70 percent of the country’s offshore natural-gas reserves located 85 nautical miles from shore, yet central tax revenues are spent mainly in the southern capital.',
    taskParts: [
      'Classify the historical border of State R using two boundary terms and explain how that boundary contributes to centrifugal forces today.',
      'Explain how two distinct devolutionary factors operate in the northern peninsula and describe one federal or devolutionary reform that could strengthen state cohesion.',
      'Identify which UNCLOS maritime zone contains the offshore natural-gas reserves and explain one potential resource conflict if the peninsula seceded.',
    ],
    planningFrame: [
      { label: 'Boundary type', guidance: 'Name geometric and superimposed boundary origins and tie them to dividing or enclosing distinct cultural nations.' },
      { label: 'Devolution drivers', guidance: 'Pair cultural/linguistic separatism with economic disparity (resource revenues flowing south) and peninsular geography.' },
      { label: 'Governance fix', guidance: 'Propose constitutional federalism, regional revenue sharing, or devolved linguistic autonomy as a centripetal stabilizer.' },
      { label: 'UNCLOS zone', guidance: 'Place 85 nautical miles inside the 200-nm Exclusive Economic Zone (beyond the 12-nm Territorial Sea) and trace a maritime delimitation dispute.' },
    ],
    successCriteria: [
      'Both geometric (straight-line) and superimposed (colonial imposition) boundary classifications are justified.',
      'At least two distinct devolutionary factors (linguistic nationalism, fiscal inequality, or physical separation) are analyzed.',
      'A realistic governance mechanism (revenue sharing or regional parliament) is linked explicitly to centripetal cohesion.',
      'The 85-nautical-mile gas field is accurately placed inside the 200-nm UNCLOS Exclusive Economic Zone.',
    ],
    commonPitfalls: [
      'Placing an 85-nautical-mile offshore deposit inside the 12-nautical-mile Territorial Sea.',
      'Confusing devolution with immediate violent secession rather than a negotiated power transfer.',
      'Naming only one boundary category when the prompt asks for two.',
      'Describing centrifugal tensions without explaining how resource allocation fuels political grievance.',
    ],
    sampleOutline: [
      'Boundary legacy: Straight-line colonial borders are both geometric and superimposed, enclosing a distinct northern nation and fueling centrifugal alienation.',
      'Devolution & cohesion: Ethnolinguistic identity, peninsular separation, and uneven gas-revenue distribution drive devolutionary demands; a federal revenue-sharing assembly could build centripetal legitimacy.',
      'Maritime law: At 85 nm offshore, the gas field lies inside the 200-nm EEZ; secession would trigger an allocational boundary dispute requiring an UNCLOS median-line settlement.',
    ],
  },
  {
    unit: 5,
    topicIds: ['5.8', '5.10'],
    taskType: 'Agricultural location & environmental sustainability',
    title: 'Compare von Thunen location logic with modern irrigation trade-offs',
    prompt: 'Plan an analytical response applying von Thunen’s bid-rent logic to two farm commodities, explaining how cold-chain transport modifies the classic rings, and evaluating an environmental risk in irrigated export farming. This is an unscored planning exercise, not an official AP prompt.',
    stimulus: 'Original synthetic scenario: Around Metro City A, local farms within 15 kilometers specialize in fresh salad greens and greenhouse tomatoes, while farms 180 kilometers west grow winter wheat. Recently, refrigerated rail corridors connected an arid irrigated valley 900 kilometers away, allowing year-round export of fresh berries to Metro City A while lowering valley groundwater tables by 1.5 meters annually.',
    taskParts: [
      'Explain why fresh salad greens locate closer to Metro City A than winter wheat using von Thunen’s bid-rent principles.',
      'Explain how refrigerated rail transport modifies one assumption of von Thunen’s original 1826 model.',
      'Describe one environmental consequence of expanding irrigated berry farming in the arid valley and propose one sustainable farming adjustment.',
    ],
    planningFrame: [
      { label: 'Von Thunen logic', guidance: 'Link high perishability, frequent transport trips, and higher revenue per hectare to outbidding wheat on expensive inner-ring land.' },
      { label: 'Model shift', guidance: 'Identify the violated assumption—uniform slow transport without refrigeration—and show how cold chains expand Ring 1 across regions.' },
      { label: 'Environmental risk', guidance: 'Name aquifer depletion or evaporative soil salinization supported by the 1.5-meter annual water-table drop.' },
      { label: 'Sustainable move', guidance: 'Recommend drip irrigation, drought-adapted varieties, or groundwater metering to lower water extraction.' },
    ],
    successCriteria: [
      'Perishability, transport cost per kilometer, and land-rent competition explain why greens locate inside wheat.',
      'The plan accurately names how refrigerated rail relaxes von Thunen’s uniform-transport and perishability constraints.',
      'Groundwater depletion or soil salinization is linked mechanistically to arid-valley irrigation.',
      'A concrete agricultural conservation measure (such as drip irrigation) directly addresses the stated ecological risk.',
    ],
    commonPitfalls: [
      'Claiming wheat grows farther out only because soils near the city are infertile rather than citing bid-rent economics.',
      'Asserting von Thunen’s model is completely obsolete instead of explaining how its transport-cost logic stretches spatially.',
      'Citing eutrophication when the stimulus specifically highlights arid irrigation and falling groundwater tables.',
      'Suggesting vague sustainability slogans without naming a specific farm-level water practice.',
    ],
    sampleOutline: [
      'Bid-rent placement: Perishable greens carry steep transport costs and high per-hectare value, outbidding extensive winter wheat near Metro City A.',
      'Model modification: Refrigerated rail lowers spoilage and cuts corridor transport cost, stretching fresh-produce zones 900 km away into a favorable growing climate.',
      'Ecological trade-off: Extracting groundwater faster than recharge depletes aquifers and risks salinization; switching from flood to precision drip irrigation curbs water loss.',
    ],
  },
  {
    unit: 6,
    topicIds: ['6.8', '6.10'],
    taskType: 'Urban sustainability & social equity evaluation',
    title: 'Balance transit-oriented infill against gentrification displacement',
    prompt: 'Plan a policy-focused urban geography response evaluating a transit-oriented redevelopment corridor, identifying both ecological gains and displacement risks, and proposing one equity safeguard. This is an unscored planning exercise, not an official AP prompt.',
    stimulus: 'Original synthetic scenario: Metro City B converts a 12-hectare former freight yard adjacent to a historically redlined working-class neighborhood into a light-rail hub with mixed-use six-story apartments, bike lanes, and pocket parks. Within four years, daily transit ridership rises 42 percent and car trips fall, while average two-bedroom rents in surrounding blocks increase 55 percent.',
    taskParts: [
      'Identify two sustainable urban design concepts illustrated by the redevelopment and explain how they reduce per-capita carbon emissions.',
      'Explain why surrounding working-class renters face displacement pressure following the transit investment, referencing gentrification.',
      'Propose one municipal housing policy that could preserve affordability without abandoning compact transit-oriented infill.',
    ],
    planningFrame: [
      { label: 'Sustainability', guidance: 'Name brownfield remediation, mixed-use zoning, or transit-oriented development and tie them to shorter trips and lower auto use.' },
      { label: 'Gentrification link', guidance: 'Connect improved transit accessibility and amenities to rising land values, higher rents, and displacement of lower-income renters.' },
      { label: 'Historical context', guidance: 'Note how historic redlining lowered baseline homeownership equity in the adjacent neighborhood, increasing renter vulnerability.' },
      { label: 'Equity safeguard', guidance: 'Propose inclusionary zoning, community land trusts, or dedicated affordable housing near stations.' },
    ],
    successCriteria: [
      'Two distinct sustainability concepts (such as brownfield remediation and TOD/mixed-use design) are linked to the 42% ridership gain.',
      'Gentrification is traced from rising land-value amenity premiums to the 55% rent surge and displacement risk.',
      'The historical redlining reference is integrated meaningfully to explain low resident wealth buffers.',
      'A realistic anti-displacement housing policy is matched specifically to the compact transit corridor.',
    ],
    commonPitfalls: [
      'Treating transit-oriented development as causing urban sprawl rather than curbing it.',
      'Describing only environmental benefits while ignoring the 55% rent increase and renter displacement.',
      'Recommending low-density outward sprawl as the fix instead of affordability policies within the urban core.',
      'Forgetting that a former freight yard is a brownfield site rather than untouched greenfield farmland.',
    ],
    sampleOutline: [
      'Sustainability: Reclaiming a freight-yard brownfield for mixed-use TOD concentrates jobs and housing near rail, driving the 42% ridership gain and cutting auto emissions.',
      'Displacement risk: Amenity-driven gentrification pushes rents up 55%, disproportionately squeezing renters in a historically redlined district with lower home-equity cushions.',
      'Equity safeguard: Pairing station-area upzoning with mandatory inclusionary affordable units or a community land trust preserves mixed-income access to transit.',
    ],
  },
  {
    unit: 7,
    topicIds: ['7.2', '7.7'],
    taskType: 'Industrial restructuring & global trade synthesis',
    title: 'Evaluate offshoring, SEZ growth, and post-industrial transition',
    prompt: 'Plan a cross-scale economic geography response explaining why a firm moved assembly to a coastal Export Processing Zone, contrasting impacts on both countries, and evaluating one sustainable development metric. This is an unscored planning exercise, not an official AP prompt.',
    stimulus: 'Original synthetic scenario: An appliance manufacturer closes an aging factory in a Midwestern U.S. town (cutting 1,400 secondary-sector jobs) and opens a modern assembly plant inside a coastal Special Economic Zone in Country S, where hourly wages are one-fifth as high, components enter duty-free, and container ships depart daily. Meanwhile, the U.S. headquarters retains 350 quaternary-sector engineering and design roles.',
    taskParts: [
      'Explain two location advantages that drew the assembly plant to Country S’s Special Economic Zone using global trade and Weber concepts.',
      'Contrast one economic consequence for the Midwestern U.S. town with one economic or social consequence for Country S’s coastal zone.',
      'Explain how Wallerstein’s World-Systems Theory interprets the division between design headquarters in the U.S. and assembly in Country S.',
    ],
    planningFrame: [
      { label: 'SEZ pull', guidance: 'Pair lower labor costs and duty-free customs/tax incentives with break-of-bulk container port access.' },
      { label: 'Two-region impact', guidance: 'Contrast deindustrialization and local negative multiplier loss in the U.S. town against FDI job creation and urban migration in Country S.' },
      { label: 'World-Systems', guidance: 'Map high-value quaternary R&D to the Core and export-oriented manufacturing to the Semi-Periphery.' },
      { label: 'Sustainability check', guidance: 'Note one labor or environmental standard needed to align SEZ growth with UN Sustainable Development Goals.' },
    ],
    successCriteria: [
      'Both labor-cost differentials and SEZ policy/port logistics are analyzed as concrete location factors.',
      'Deindustrialization impacts in the core town are contrasted explicitly with export-zone employment and urbanization in Country S.',
      'Wallerstein’s Core vs. Semi-Periphery division of labor accurately classifies quaternary design versus secondary assembly.',
      'The plan distinguishes job loss in manufacturing from the retention of higher-value quaternary roles.',
    ],
    commonPitfalls: [
      'Claiming the firm moved because appliances are bulk-reducing raw materials rather than citing labor and SEZ tariff advantages.',
      'Describing only the U.S. job loss while neglecting impacts inside Country S.',
      'Labeling an industrializing SEZ country with electronics/appliance factories as strictly pre-industrial Periphery rather than Semi-Periphery.',
      'Confusing quaternary engineering and design roles with primary resource extraction.',
    ],
    sampleOutline: [
      'Location factors: Lower labor costs, duty-free SEZ rules, and daily container-port access reduce total assembly and global distribution costs.',
      'Contrasting impacts: The U.S. town experiences deindustrialization and shrinking retail tax bases, while Country S gains formal factory jobs, FDI, and rapid coastal migration.',
      'World-Systems view: Retaining high-margin quaternary engineering in the U.S. (Core) while offshoring standardized secondary assembly to Country S (Semi-Periphery) illustrates the new international division of labor.',
    ],
  },
]);

function buildWorkshops() {
  return WORKSHOP_SPECS.map((spec) => {
    const chapterId = `ap-hg-ch-${String(spec.unit).padStart(2, '0')}`;
    return {
      id: `ap-hg-workshop-${String(spec.unit).padStart(2, '0')}`,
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
  const sectionCards = chapters.flatMap((chapter, chIdx) =>
    chapter.sections.map((section, secIdx) => ({
      id: secIdx === 0
        ? `ap-hg-card-${String(chIdx + 1).padStart(2, '0')}`
        : `ap-hg-card-${String(chIdx + 1).padStart(2, '0')}-s${secIdx + 1}`,
      chapterId: chapter.id,
      sectionId: section.id,
      domainId: chapter.domainId,
      domain: chapter.domain,
      front: secIdx === 0
        ? chapter.objectives[0]
        : `What core geographic processes and boundaries define ${section.heading}?`,
      back: (section.content || '').split('. ').slice(0, 2).join('. ').replace(/\.+$/, '') + '.',
      reviewStatus: 'source-reviewed-editorial-pass',
      references: chapter.references.slice(),
      reviewNote: 'Original AP Human Geography study card; independent subject-expert validation remains pending.',
    }))
  );
  return sectionCards;
}

function buildMemoryAids(chapters) {
  const cues = [
    'Match Map type -> Projection trade-off -> Spatial pattern -> Scale of analysis before picking an answer.',
    'Check Numerator/Denominator for density, pair CBR + CDR for DTM stage, and check international border crossing for refugees vs. IDPs.',
    'Trace Hearth -> Diffusion mechanism (relocation, contagious, hierarchical, stimulus) -> Landscape imprint -> Contact outcome.',
    'Separate cultural Nation from sovereign State -> Classify boundary origin or UNCLOS mileage -> Weigh centripetal vs. centrifugal forces.',
    'Sort Subsistence/Commercial and Intensive/Extensive -> Compare rent vs. transport in von Thunen -> Link farming practice to soil, water, or equity.',
    'Check Urban Hierarchy (world city, primate, rank-size, central place) -> Match regional city model -> Balance sustainability with housing equity.',
    'Compare Raw vs. Final Weight in Weber -> Verify HDI (higher) vs. GII (lower) direction -> Connect trade zones to Core/Semi-Periphery restructuring.',
  ];
  return chapters.map((chapter, index) => ({
    id: `ap-hg-memory-${String(index + 1).padStart(2, '0')}`,
    chapterId: chapter.id,
    type: 'reasoning cue',
    title: `${UNITS[index].shortLabel}: spatial reasoning cue`,
    content: `${cues[index]} Anchor with ${chapter.sections[0].keyTerms.slice(0, 2).join(' and ')}.`,
    tags: chapter.sections[0].keyTerms.slice(0, 4),
    domain: chapter.domain,
    references: chapter.references.slice(),
    reviewStatus: 'source-reviewed-editorial-pass',
    reviewNote: 'Original AP Human Geography memory aid; subject-expert and accessibility review remain pending.',
  }));
}

function buildTopicDiagnosticRoutes(chapters, items, flashcards, memoryAids, playbooks) {
  const routes = [];
  const playbookForUnit = [
    playbooks[0].id, // Unit 1 -> scale-confusion
    playbooks[1].id, // Unit 2 -> density-and-dtm
    playbooks[2].id, // Unit 3 -> diffusion-and-contact
    playbooks[3].id, // Unit 4 -> political-boundaries-and-sovereignty
    playbooks[4].id, // Unit 5 -> rural-and-urban-bid-rent
    playbooks[4].id, // Unit 6 -> rural-and-urban-bid-rent
    playbooks[5].id, // Unit 7 -> industrial-location-and-index-direction
  ];

  chapters.forEach((chapter, chIdx) => {
    const unit = UNITS[chIdx];
    const memoryAidId = memoryAids[chIdx].id;
    const playbookId = playbookForUnit[chIdx];
    chapter.sections.forEach((section, secIdx) => {
      const sectionItems = items.filter((item) => item.learningSectionId === section.id);
      const itemIds = sectionItems.map((item) => item.id);
      const secFlashcards = flashcards.filter((card) => card.sectionId === section.id).map((card) => card.id);
      const secChecks = chapter.knowledgeChecks.filter((check) => check.sectionId === section.id).map((check) => check.id);
      const routeId = `ap-hg-route-u${unit.number}-s${secIdx + 1}`;
      const third = Math.max(1, Math.floor(itemIds.length / 3));
      const foundationIds = itemIds.slice(0, third);
      const depthIds = itemIds.slice(third, third * 2);
      const transferIds = itemIds.slice(third * 2);
      const sets = [
        {
          id: `${routeId}-foundation`,
          stage: 'foundation',
          label: 'Foundation concept check',
          purpose: `Check core definitions, geographic models, and spatial terminology for ${section.heading}.`,
          sectionId: section.id,
          itemIds: foundationIds,
          secureAction: 'Advance to the depth and boundary check.',
          needsRepairAction: `Review ${section.heading}, complete the Recognize and Repair steps in ${playbookId}, then retry this set.`,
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
          label: 'Depth and data analysis check',
          purpose: `Apply quantitative data, spatial relationships, and misconception boundaries in ${section.heading}.`,
          sectionId: section.id,
          itemIds: depthIds.length ? depthIds : itemIds.slice(0, 2),
          secureAction: 'Advance to the scale and transfer check.',
          needsRepairAction: `Work through the worked data table in ${section.heading} and targeted practice in ${playbookId}, then retry.`,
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
          label: 'Scale and transfer check',
          purpose: `Transfer concepts from ${section.heading} to unfamiliar regional scenarios and multi-scale comparisons.`,
          sectionId: section.id,
          itemIds: transferIds.length ? transferIds : itemIds.slice(-2),
          secureAction: 'Record a brief reflection and move to the next section route.',
          needsRepairAction: `Review the transfer move in ${section.heading} and retry with explicit scale-and-process verification.`,
          evidenceUse: 'Learner reflection and deterministic formative routing only.',
          unscored: true,
          automatedScoring: false,
          officialScore: false,
          readinessInference: false,
          releaseEligible: false,
        },
      ];

      routes.push({
        id: routeId,
        unitId: unit.id,
        unitNumber: unit.number,
        chapterId: chapter.id,
        sectionIds: [section.id],
        flashcardIds: secFlashcards,
        memoryAidIds: [memoryAidId],
        knowledgeCheckIds: secChecks,
        topicRouteId: section.id,
        topicLabel: section.heading,
        frameworkTopicIds: Array.from(new Set(sectionItems.flatMap((item) => item.topicIds))),
        itemIds,
        diagnosticSets: sets,
        requiredSetOrder: sets.map((s) => s.id),
        misconceptionBoundary: (section.commonMisconceptions && section.commonMisconceptions[0]) || '',
        studyMove: section.transferMove || '',
        remediationPlaybookId: playbookId,
        routingRules: [
          { signal: 'foundation-needs-repair', action: 'Re-read the lesson section and complete Recognize + Repair before retrying foundation.' },
          { signal: 'depth-needs-repair', action: 'Inspect the worked data table and complete Targeted Practice before retrying depth.' },
          { signal: 'transfer-needs-repair', action: 'Apply the section transfer move to a fresh regional case and retry transfer.' },
          { signal: 'set-secure', action: 'Advance to the next diagnostic set or proceed to the unit review route.' },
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

  return routes;
}

function buildStudySessionPlans(chapters, items, diagrams, playbooks) {
  const playbookForUnit = [
    playbooks[0],
    playbooks[1],
    playbooks[2],
    playbooks[3],
    playbooks[4],
    playbooks[4],
    playbooks[5],
  ];
  const unitPlans = chapters.map((chapter, idx) => {
    const unit = UNITS[idx];
    const unitItemIds = items.filter((item) => item.domainId === unit.id).slice(0, 10).map((item) => item.id);
    const refCard = QUICK_REFERENCE_CARDS[idx];
    const diagram = diagrams[idx];
    const pb = playbookForUnit[idx];
    return {
      id: `${PACK_ID}-session-ch-${String(unit.number).padStart(2, '0')}`,
      title: `${unit.label} guided study session`,
      sessionType: 'unit-launch',
      purpose: `Move through "${unit.label}" (${unit.shortLabel}) from orientation and diagram study to retrieval checks, targeted drills, and trap repair in one bounded 40-minute block.`,
      durationMinutes: 40,
      chapterId: chapter.id,
      itemIds: unitItemIds,
      steps: [
        { order: 1, id: 'orient', label: 'Orient', durationMinutes: 5, action: `Read the chapter takeaways for "${unit.label}" and review the "${refCard.title}" quick-reference checklist.` },
        { order: 2, id: 'study-visual', label: 'Core study and diagram', durationMinutes: 10, action: `Study the three chapter sections and trace "${diagram.title}" step by step using its ordered text equivalent.` },
        { order: 3, id: 'applied-retrieval', label: 'Applied retrieval', durationMinutes: 10, action: `Complete the worked data table in "${chapter.sections[0].heading}" without peeking and answer all three chapter checks.` },
        { order: 4, id: 'targeted-drill', label: 'Targeted question drill', durationMinutes: 10, action: `Complete the 10 linked practice items for "${unit.label}" and flag any item where scale or vocabulary felt close.` },
        { order: 5, id: 'repair-reflect', label: 'Trap repair and reflection', durationMinutes: 5, action: `For any missed item, run "${pb.title}" and log one geographic check for your next session.` },
      ],
      status: 'internal-study-session',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  const mixedItemsA = UNITS.flatMap((u) => items.filter((it) => it.domainId === u.id).slice(0, 2).map((it) => it.id));
  const mixedItemsB = UNITS.flatMap((u) => items.filter((it) => it.domainId === u.id).slice(-2).map((it) => it.id));
  const mixedPlans = [
    {
      id: `${PACK_ID}-session-mixed-01`,
      title: 'Cross-unit spatial & quantitative synthesis session',
      sessionType: 'mixed-interleaved',
      purpose: 'Interleave all seven AP Human Geography units in one 45-minute session emphasizing quantitative calculations, map interpretation, and scale shifts.',
      durationMinutes: 45,
      chapterId: chapters[0].id,
      itemIds: mixedItemsA,
      steps: [
        { order: 1, id: 'orient', label: 'Formula warm-up', durationMinutes: 5, action: 'Review density, RNI, Rule of 70, von Thunen rent, rank-size, gravity model, and location quotient rules across quick-reference cards.' },
        { order: 2, id: 'interleaved-drill', label: 'Interleaved practice', durationMinutes: 20, action: 'Work through the 14 mixed items spanning Units 1-7 without grouping by topic.' },
        { order: 3, id: 'error-audit', label: 'Misconception audit', durationMinutes: 10, action: 'Sort missed items into scale, formula, diffusion, boundary, bid-rent, or index-direction errors.' },
        { order: 4, id: 'workshop-plan', label: 'FRQ outline sprint', durationMinutes: 10, action: 'Draft a four-step planning outline for one unscored constructed-response workshop.' },
      ],
      status: 'internal-study-session',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
    {
      id: `${PACK_ID}-session-mixed-02`,
      title: 'Cumulative multi-unit transfer & policy review session',
      sessionType: 'mixed-interleaved',
      purpose: 'Synthesize human-environment, demographic, cultural, political, agricultural, urban, and global economic links across all seven units.',
      durationMinutes: 45,
      chapterId: chapters[6].id,
      itemIds: mixedItemsB,
      steps: [
        { order: 1, id: 'orient', label: 'Big-idea scan', durationMinutes: 5, action: 'Connect Patterns and Spatial Organization (PSO), Impacts and Interactions (IMP), and Spatial Processes (SPS) across Units 1-7.' },
        { order: 2, id: 'interleaved-drill', label: 'Cumulative mixed set', durationMinutes: 20, action: 'Complete the 14 cumulative transfer items while explicitly stating the scale of analysis for each.' },
        { order: 3, id: 'flashcard-sprint', label: 'Glossary & card recall', durationMinutes: 10, action: 'Retrieve definitions for 10 glossary terms across at least five different units without notes.' },
        { order: 4, id: 'reflect', label: 'Next-step routing', durationMinutes: 10, action: 'Select the two lowest-confidence sections and schedule their spaced-review retries.' },
      ],
      status: 'internal-study-session',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
  ];

  return unitPlans.concat(mixedPlans);
}

function buildSpacedReviewPlans(chapters) {
  return chapters.map((chapter, idx) => {
    const unit = UNITS[idx];
    return {
      id: `${PACK_ID}-spaced-ch-${String(unit.number).padStart(2, '0')}`,
      topicId: chapter.id,
      topicLabel: `${unit.number}. ${unit.label}`,
      unitId: unit.id,
      chapterId: chapter.id,
      cadenceStages: [
        { order: 1, id: 'same-day-retry', label: 'Same-day retry', intervalHours: 0, action: 'Retry missed chapter checks and trace the unit concept-flow diagram', completionEvidence: `Record one corrected rationale for "${unit.label}".` },
        { order: 2, id: 'next-day-recall', label: 'Next-day recall', intervalHours: 24, action: 'Recall chapter takeaways, glossary terms, and flashcards without notes', completionEvidence: 'Retrieve key definitions, models, and quick-reference rules from memory.' },
        { order: 3, id: 'three-day-transfer', label: 'Three-day transfer', intervalHours: 72, action: 'Rework a worked data table or quantitative formula under a shifted scale or region', completionEvidence: 'State how the geographic rule holds or adapts under the new spatial context.' },
        { order: 4, id: 'seven-day-mixed', label: 'Seven-day mixed check', intervalHours: 168, action: 'Run a mixed multi-unit set and verify misconception traps remain closed', completionEvidence: 'Confirm independent accuracy across interleaved AP Human Geography units.' },
      ],
      intervalHours: [0, 24, 72, 168],
      status: 'internal-spaced-review-plan',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });
}

function buildUnitReviewRoutes(chapters, items, topicDiagnosticRoutes) {
  return chapters.map((chapter, idx) => {
    const unit = UNITS[idx];
    const unitItems = items.filter((item) => item.domainId === unit.id).map((item) => item.id);
    const routeIds = topicDiagnosticRoutes.filter((r) => r.chapterId === chapter.id).map((r) => r.id);
    return {
      id: `${PACK_ID}-unit-review-${String(unit.number).padStart(2, '0')}`,
      unitId: unit.id,
      unitNumber: unit.number,
      unitLabel: unit.label,
      chapterId: chapter.id,
      topicDiagnosticRouteIds: routeIds,
      itemIds: unitItems,
      mixedPracticeItemIds: unitItems.slice(0, 12),
      purpose: `Consolidate "${unit.label}" (${unit.shortLabel}) across 3 navigable lessons and ${unitItems.length} linked internal practice items, pairing chapter review with mixed retrieval.`,
      status: 'internal-unit-review-route',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });
}

function buildReviewLadders(items) {
  const byUnit = UNITS.map((u) => items.filter((it) => it.domainId === u.id).map((it) => it.id));
  const pickSlice = (startOffset, perUnit) => {
    const picked = [];
    for (let step = 0; step < perUnit; step += 1) {
      for (let u = 0; u < byUnit.length; u += 1) {
        const list = byUnit[u];
        const candidate = list[(startOffset + step) % list.length];
        if (candidate && !picked.includes(candidate)) picked.push(candidate);
      }
    }
    return picked;
  };
  return [
    {
      id: `${PACK_ID}-ladder-01-foundation`,
      order: 1,
      label: 'Foundation geographic concepts and models',
      studyMode: 'foundation',
      purpose: 'Build reliable foundational recall of spatial terminology, cartographic concepts, demographic indicators, and core models across all seven AP Human Geography units.',
      focus: ['Thinking Geographically', 'Population and Migration', 'Cultural Patterns and Processes', 'Political Patterns and Processes'],
      itemIds: pickSlice(0, 5),
      status: 'internal-review-ladder',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
    {
      id: `${PACK_ID}-ladder-02-application`,
      order: 2,
      label: 'Applied spatial relationships and quantitative data',
      studyMode: 'application',
      purpose: 'Apply geographic formulas, map interpretation, boundary rules, agricultural bid-rent logic, and urban hierarchies across varied regional contexts.',
      focus: ['Population and Migration', 'Agriculture and Rural Land Use', 'Cities and Urban Land Use', 'Industrial and Economic Development'],
      itemIds: pickSlice(5, 5),
      status: 'internal-review-ladder',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
    {
      id: `${PACK_ID}-ladder-03-cumulative-transfer`,
      order: 3,
      label: 'Cumulative multi-scale synthesis and misconception checks',
      studyMode: 'transfer',
      purpose: 'Interleave all seven AP Human Geography units under mixed conditions while actively testing scale-of-analysis shifts and high-frequency distractor traps.',
      focus: ['Map Scale vs. Scale of Analysis', 'Density & DTM Mechanisms', 'Weber Location & GII Direction'],
      itemIds: pickSlice(10, 5),
      status: 'internal-review-ladder',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
  ];
}

function buildPracticeForms(chapters, items) {
  const byUnit = UNITS.map((u) => items.filter((it) => it.domainId === u.id).map((it) => it.id));
  const formSpecs = [
    { suffix: 'a', label: 'A', offset: 0 },
    { suffix: 'b', label: 'B', offset: 6 },
    { suffix: 'c', label: 'C', offset: 12 },
  ];
  return formSpecs.map((spec) => {
    const formItems = [];
    for (let step = 0; step < 6; step += 1) {
      for (let u = 0; u < byUnit.length; u += 1) {
        const list = byUnit[u];
        const candidate = list[(spec.offset + step) % list.length];
        if (candidate && !formItems.includes(candidate)) formItems.push(candidate);
      }
    }
    return {
      id: `${PACK_ID}-form-internal-${spec.suffix}`,
      title: `Internal practice form ${spec.label} (AP Human Geography Foundation Pilot)`,
      formType: 'internal-selected-response-form',
      itemIds: formItems,
      topicIds: chapters.map((ch) => ch.id),
      unitIds: UNITS.map((u) => u.id),
      status: 'internal-practice-form',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });
}

module.exports = {
  buildDiagrams,
  QUICK_REFERENCE_CARDS,
  buildGlossary,
  buildMisconceptions,
  buildWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildTopicDiagnosticRoutes,
  buildStudySessionPlans,
  buildSpacedReviewPlans,
  buildUnitReviewRoutes,
  buildReviewLadders,
  buildPracticeForms,
};
