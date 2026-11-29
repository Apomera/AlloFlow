#!/usr/bin/env node
'use strict';

// Original AP Human Geography selected-response items for Units 4 and 5.
// Counts: Unit 4 = 30 items (4.1..4.10), Unit 5 = 36 items (5.1..5.12).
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

const ITEMS_U4_U5 = Object.freeze([
  // ==================== UNIT 4: POLITICAL PATTERNS AND PROCESSES (30 items) ====================
  // Topic 4.1 (3 items)
  item(
    4, '4.1', 'SK1',
    'Japan and Iceland each contain a single dominant cultural group whose historic homeland aligns closely with internationally recognized sovereign borders. Which political-geography classification best fits both countries?',
    'Nation-states where political boundaries align closely with one cultural nation',
    [
      'Stateless nations lacking sovereign diplomatic recognition at the United Nations',
      'Multinational federations divided equally among ten separate language provinces',
      'Supranational trade unions uniting several independent republics',
    ],
    'A nation-state exists when a sovereign state’s territorial boundaries coincide substantially with the settlement area of a single shared cultural nation.',
    [
      'Japan and Iceland hold full international sovereignty and UN membership, unlike stateless nations.',
      'Neither country is structured as a vast federation split among ten equal linguistic provinces.',
      'Supranational unions link multiple sovereign states by treaty rather than describing a single homogeneous state.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),
  item(
    4, '4.1', 'SK1',
    'Ethnic Koreans share common language and historical heritage yet live divided across two internationally recognized sovereign countries—North Korea and South Korea. Which political entity concept applies to the Korean people?',
    'A multistate nation split across more than one sovereign country',
    [
      'A stateless nation with zero internationally recognized governments anywhere',
      'A compact city-state occupying a single metropolitan port island',
      'An autonomous maritime zone administered jointly by UNCLOS courts',
    ],
    'A multistate nation occurs when a single cultural nation forms majorities or major communities across two or more sovereign states.',
    [
      'Koreans govern two sovereign states rather than lacking any sovereign state as a stateless nation does.',
      'The Korean Peninsula spans two full-sized countries rather than a single port city-state.',
      'UNCLOS governs ocean resource zones rather than classifying land-based cultural nations.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),
  item(
    4, '4.1', 'SK2',
    'Greenland manages its own domestic parliament, schools, and local taxation while Denmark retains authority over foreign defense and diplomatic treaties. How do political geographers classify Greenland?',
    'A semi-autonomous region holding broad self-rule within a larger sovereign state',
    [
      'A fully independent nation-state with its own permanent UN Security Council seat',
      'A relic boundary left over from nineteenth-century industrial railroads',
      'A geopolitical shatterbelt wedged between rival continental armies',
    ],
    'Autonomous and semi-autonomous regions exercise extensive internal self-governance over local affairs while remaining constitutionally linked to a sovereign parent state.',
    [
      'Denmark’s retention of foreign defense and treaty power means Greenland is not a fully sovereign independent state.',
      'Relic boundaries are defunct border lines rather than living self-governing territorial jurisdictions.',
      'Shatterbelts are unstable conflict zones caught between competing great powers, not peaceful self-rule arrangements.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'moderate' }
  ),

  // Topic 4.2 (3 items)
  item(
    4, '4.2', 'SK2',
    'Following World War II, nationalist movements across Africa and Asia invoked the principle of self-determination to end European colonial rule. Why did many newly independent states still face intense internal border conflicts?',
    'Decolonized states frequently inherited colonial borders that split ethnic nations or combined rival groups',
    [
      'Colonial empires had drawn every border strictly along pre-colonial ethnic homelands',
      'Self-determination prohibited newly independent countries from writing national constitutions',
      'Decolonization eliminated all linguistic and religious diversity across both continents',
    ],
    'To avoid wider interstate war, newly independent governments largely retained colonial boundaries that cut through existing cultural groups, creating enduring centrifugal challenges.',
    [
      'Colonial powers drew boundaries for imperial convenience and resource access rather than honoring local ethnic geography.',
      'Independent postcolonial states promptly drafted constitutions and established sovereign national institutions.',
      'Decolonization changed political sovereignty without erasing deep historical linguistic and religious diversity.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),
  item(
    4, '4.2', 'SK1',
    'How did the Cold War geopolitical rivalry between the United States and the Soviet Union reshape the world political map after 1991?',
    'The USSR dissolved into fifteen independent republics and reshaped European alliances',
    [
      'All fifteen Soviet republics merged into a single unitary monarchy in Western Europe',
      'European colonial powers re-annexed South America and South Asia after 1991',
      'International political borders were abolished globally in favor of city-states',
    ],
    'The dissolution of the USSR and Yugoslavia fragmented multiethnic socialist federations along ethnic-republic lines, creating newly sovereign states and expanding NATO and EU membership.',
    [
      'The 1991 collapse decentralized the USSR into fifteen separate states rather than forming a Western European monarchy.',
      'Post-1991 geopolitics saw further decolonization and regional integration, not European re-colonization.',
      'Sovereign nation-states remained the primary building blocks of the global political map after 1991.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    4, '4.2', 'SK4',
    'A newly independent resource-exporting country holds formal UN sovereignty yet depends heavily on foreign-owned mining corporations and external creditors that influence its domestic tax laws. Which political-geography term describes this indirect leverage?',
    'Neocolonialism exerting economic leverage without formal territorial rule',
    [
      'Direct imperial annexation governing the territory as an overseas colony',
      'Autarky isolating the country from every international export contract',
      'Irredentism seeking to annex a neighboring linguistic minority province',
    ],
    'Neocolonialism refers to powerful states or multinational corporations exerting indirect economic, financial, or cultural leverage over formally sovereign developing countries.',
    [
      'Direct annexation removes formal sovereignty, whereas this country retains recognized UN statehood.',
      'Autarky pursues economic self-sufficiency without external trade or foreign corporate investment.',
      'Irredentism targets territorial unification with co-ethnics across a border rather than foreign creditor leverage.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'moderate' }
  ),

  // Topic 4.3 (3 items)
  item(
    4, '4.3', 'SK2',
    'Roughly one-fifth of global seaborne petroleum passes through the narrow Strait of Hormuz, where military tension can rapidly disrupt worldwide fuel shipments. How do political geographers classify this waterway?',
    'A strategic maritime choke point vital to global energy transit',
    [
      'A landlocked shatterbelt isolated from international ocean shipping',
      'A relic frontier abandoned after nineteenth-century canal dredging',
      'An agricultural commodity chain linking mountain pastures to local mills',
    ],
    'A choke point is a narrow geographic passage—such as a strait or canal—whose closure or obstruction severely disrupts global trade and military mobility.',
    [
      'The Strait of Hormuz is an active oceanic shipping corridor rather than a landlocked region.',
      'Far from being abandoned, it remains one of the busiest active energy transit waterways on Earth.',
      'Choke points are strategic geopolitical corridors rather than local rural livestock supply chains.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),
  item(
    4, '4.3', 'SK1',
    'Throughout the twentieth century, the Balkan Peninsula experienced repeated border redrawings and political fragmentation while caught between competing empires and Cold War blocs. Which concept best describes this region?',
    'A shatterbelt pressured by rival external powers and internal ethnic divisions',
    [
      'A homogeneous nation-state shielded from all external geopolitical alliances',
      'A core industrial technopole free of any historical border disputes',
      'A uniform climatic formal region defined solely by Mediterranean rainfall',
    ],
    'A shatterbelt is a strategically located, culturally diverse region experiencing sustained political instability due to clashes between competing external powers and local conflicts.',
    [
      'The Balkans hosted diverse overlapping ethnic nations and intense outside intervention, the opposite of an isolated nation-state.',
      'Core technopoles describe high-tech economic clusters rather than geopolitically contested borderlands.',
      'Political fragmentation in the Balkans reflects geopolitical and cultural forces, not uniform rainfall.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'moderate' }
  ),
  item(
    4, '4.3', 'SK2',
    'When a country constructs coastal radar stations, registers offshore oil leases, and patrols airspace above disputed rocky islands, which core geographic concept is it demonstrating?',
    'Territoriality asserting political control over defined space and resources',
    [
      'Cultural relativism accepting competing claims without state enforcement',
      'Time-space compression shortening flight duration between inland cities',
      'Possibilism cultivating irrigated crops inside arid river floodplains',
    ],
    'Territoriality is the willingness and active effort of a state or group to claim, defend, and regulate access to a bounded geographic area and its strategic resources.',
    [
      'Deploying radar and patrolling disputed islands asserts sovereign authority rather than practicing cultural relativism.',
      'Time-space compression reflects transport innovation rather than sovereign defense of maritime claims.',
      'Possibilism addresses human adaptation to physical environments rather than military control over disputed islands.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'foundational' }
  ),

  // Topic 4.4 (3 items)
  item(
    4, '4.4', 'SK1',
    'Long before modern border posts existed, the crest of the Andes Mountains separated sparse highland settlements between what later became Chile and Argentina. Which genetic boundary type best describes a border established before dense cultural settlement?',
    'An antecedent boundary predating intensive human cultural landscapes',
    [
      'A superimposed boundary imposed atop dense urban neighborhoods by outside empires',
      'A relic boundary that no longer marks an active international frontier',
      'A subsequent boundary drawn strictly to separate two modern urban subway lines',
    ],
    'Antecedent boundaries are established prior to major human settlement and cultural landscape development, often following prominent physical barriers.',
    [
      'Superimposed boundaries cut forcibly through pre-existing dense ethnic and cultural settlement patterns.',
      'The Chile-Argentina Andes border remains an active international frontier rather than a defunct relic line.',
      'Subsequent boundaries evolve after cultural landscapes form, rather than predating dense settlement.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),
  item(
    4, '4.4', 'SK2',
    'In 1947, the partition boundary between India and Pakistan was drawn specifically to separate predominantly Hindu-majority and Muslim-majority regions as British rule ended. Which subtype of subsequent boundary is illustrated?',
    'A consequent boundary accommodating existing religious and cultural differences',
    [
      'A geometric boundary following an exact line of latitude regardless of residents',
      'An antecedent boundary established centuries before religions reached South Asia',
      'A relic boundary removed completely during colonial administration',
    ],
    'A consequent boundary is a type of subsequent boundary drawn intentionally to align with existing linguistic, religious, or ethnic divisions in the cultural landscape.',
    [
      'The 1947 partition wound around district religious majorities rather than following a straight latitude parallel.',
      'Dense religious communities existed for centuries before the 1947 line was created, so it is not antecedent.',
      'The border remains a heavily administered active international boundary rather than a relic.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'moderate' }
  ),
  item(
    4, '4.4', 'SK4',
    'More than three decades after German reunification, aerial night photographs of Berlin still reveal subtly different street-lamp color temperatures between former East and West Berlin. What boundary category does the former Berlin Wall path illustrate?',
    'A relic boundary that no longer functions politically yet remains visible in the landscape',
    [
      'A militarized fortified boundary dividing two active sovereign countries today',
      'A geometric maritime boundary defined under UNCLOS continental shelf rules',
      'An antecedent river boundary predating medieval European towns',
    ],
    'Relic boundaries cease to carry legal border enforcement after political unification or change, yet leave recognizable architectural, infrastructure, or landscape traces.',
    [
      'Berlin has been unified within a single sovereign Germany since 1990, ending active border fortifications.',
      'UNCLOS maritime zones govern ocean spaces rather than inland urban streetlighting grids.',
      'The Berlin Wall was erected in 1961 atop a dense modern metropolis rather than predating settlement.',
    ],
    { cognitiveProcess: 'interpret', difficulty: 'foundational' }
  ),

  // Topic 4.5 (3 items, 1 verified math item)
  item(
    4, '4.5', 'SK1',
    'Two neighboring republics sign a treaty describing their shared border in written text, cartographers plot the line on official maps, surveyors erect steel boundary posts, and customs officers check passports at highway crossings. Which sequence correctly names these four stages?',
    'Definition -> Delimitation -> Demarcation -> Administration',
    [
      'Demarcation -> Administration -> Definition -> Delimitation',
      'Delimitation -> Demarcation -> Administration -> Definition',
      'Administration -> Definition -> Delimitation -> Demarcation',
    ],
    'Boundary making progresses logically from legal wording (definition), to mapping (delimitation), to physical ground marking (demarcation), to ongoing management (administration).',
    [
      'Physical posts cannot be placed accurately on the ground before a legal treaty defines and maps the line.',
      'Drafting a legal definition comes first rather than after customs officers already administer crossings.',
      'Customs administration follows legal definition, mapping, and physical demarcation rather than preceding them.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),
  item(
    4, '4.5', 'SK3',
    'Two island states sit exactly 280 nautical miles apart across a narrow strait rich in tuna fisheries. Under UNCLOS rules for overlapping 200-nautical-mile Exclusive Economic Zones, how far from each coast will a standard equidistant median line lie?',
    '140 nautical miles from each coast',
    [
      '200 nautical miles from each coast',
      '12 nautical miles from each coast',
      '70 nautical miles from each coast',
    ],
    'Because two 200-nautical-mile EEZs cannot fit inside a 280-nautical-mile strait, the UNCLOS equidistant median-line principle divides the gap evenly at 280 / 2 = 140 nautical miles from each baseline.',
    [
      '200 nautical miles from both coasts requires at least 400 nautical miles of open sea between baselines.',
      '12 nautical miles defines the inner Territorial Sea rather than the equidistant EEZ median line.',
      '70 nautical miles divides the 280-nautical-mile strait by four rather than in half.',
    ],
    { cognitiveProcess: 'calculate', difficulty: 'moderate', mathCheckId: 'math-u4-eez-overlap' }
  ),
  item(
    4, '4.5', 'SK2',
    'Two countries agree on the exact coordinates of their desert border, yet argue bitterly over pumping rates from a single underground oil reservoir straddling the line. Which category of boundary dispute is occurring?',
    'An allocational dispute over extracting a shared transboundary resource',
    [
      'A definitional dispute over ambiguous wording in an ancient treaty',
      'A locational dispute over where a shifting riverbed lies on a map',
      'A cultural dispute over bilingual road signs inside an inland capital',
    ],
    'Allocational (resource) disputes arise when a valuable natural resource—such as oil, natural gas, groundwater, or fisheries—crosses an otherwise agreed boundary.',
    [
      'Definitional disputes hinge on interpreting treaty wording rather than sharing oil beneath an agreed line.',
      'Locational disputes contest where the physical border sits, whereas both states already agree on the exact coordinates.',
      'Road-sign policies inside an inland capital do not involve transboundary extraction of subsurface oil.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'moderate' }
  ),

  // Topic 4.6 (3 items, 1 verified math item)
  item(
    4, '4.6', 'SK3',
    'Following a decennial census, a U.S. state with 4,200,000 residents is apportioned exactly 6 seats in the House of Representatives. Under the principle of roughly equal district populations, about how many residents should each district contain?',
    '700,000 residents per congressional district',
    [
      '420,000 residents per congressional district',
      '600,000 residents per congressional district',
      '840,000 residents per congressional district',
    ],
    'Dividing the state’s 4,200,000 residents equally across its 6 apportioned House districts yields an ideal target of 4,200,000 / 6 = 700,000 residents per district.',
    [
      '420,000 residents would require the state to be apportioned 10 seats instead of 6 seats.',
      '600,000 residents across 6 districts accounts for only 3,600,000 residents, leaving 600,000 unrepresented.',
      '840,000 residents corresponds to dividing 4,200,000 across only 5 congressional districts.',
    ],
    { cognitiveProcess: 'calculate', difficulty: 'foundational', mathCheckId: 'math-u4-apportionment' }
  ),
  item(
    4, '4.6', 'SK2',
    'Mapmakers redrawing a state’s legislative map split a densely concentrated opposition city into four thin pie-shaped wedges attached to heavily rural surrounding counties so opposition voters lose every district by narrow margins. Which gerrymandering tactic is used?',
    'Cracking to dilute opposition voters across multiple districts',
    [
      'Packing to concentrate opposition voters into a single 90-percent safe district',
      'Reapportionment adding extra federal senators to the state legislature',
      'Devolution granting independent foreign-policy treaties to municipal mayors',
    ],
    'Cracking fractures a cohesive voting bloc across several districts so it forms a losing minority in each one, whereas packing concentrates it into as few districts as possible.',
    [
      'Packing gathers opposing voters together to concede one overwhelming seat rather than splitting them into four losing slices.',
      'Reapportionment allocates seat totals among states and never adds extra U.S. Senators, which remain two per state.',
      'Devolution shifts governmental powers to subnational assemblies rather than manipulating electoral district lines.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'foundational' }
  ),
  item(
    4, '4.6', 'SK4',
    'How does reapportionment differ from redistricting in U.S. electoral geography?',
    'Reapportionment allocates House seat totals per state, while redistricting redraws internal lines',
    [
      'Reapportionment redraws city precincts every month, whereas redistricting occurs only during wars',
      'Redistricting determines total national population while reapportionment counts overseas diplomats only',
      'Both terms are exact synonyms for drawing international maritime borders under UNCLOS',
    ],
    'After each ten-year census, reapportionment distributes the 435 House seats among the 50 states, and states then perform redistricting to adjust internal congressional boundaries.',
    [
      'Both processes occur on a decennial census cycle rather than monthly precinct shifts or wartime intervals.',
      'The census counts national population first, which then drives seat reapportionment and internal redistricting.',
      'Reapportionment and redistricting govern domestic legislative representation rather than UNCLOS ocean law.',
    ],
    { cognitiveProcess: 'compare', difficulty: 'foundational' }
  ),

  // Topic 4.7 (3 items)
  item(
    4, '4.7', 'SK1',
    'In France, the national parliament in Paris sets uniform education curricula, policing standards, and national laws applied across administrative departments. Which form of state governance does this describe?',
    'A unitary state concentrating supreme authority in the central government',
    [
      'A federal state dividing constitutional sovereignty among autonomous provinces',
      'A stateless nation governed without internationally recognized borders',
      'A confederated supranational bloc lacking any central legislature',
    ],
    'Unitary states centralize sovereign lawmaking authority in the national capital, delegating limited administrative duties to local subdivisions that remain subordinate to central power.',
    [
      'Federal states constitutionally guarantee independent lawmaking spheres for subnational provinces or states.',
      'France is a fully sovereign state with recognized borders rather than a stateless nation.',
      'France operates as a single sovereign country with a national parliament, not a loose supranational bloc.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),
  item(
    4, '4.7', 'SK2',
    'Why do geographically vast, culturally diverse countries such as Canada, India, and Nigeria adopt federal systems rather than strictly unitary governance?',
    'Federal power-sharing accommodates regional diversity while maintaining national unity',
    [
      'Federal constitutions abolish all provincial taxes and local school boards',
      'Unitary governance is physically impossible whenever a country borders an ocean',
      'Federalism guarantees that every province has identical population density and GDP',
    ],
    'Federalism allows subnational governments to tailor language, education, and local resource policies to regional populations, easing centrifugal tensions across large multiethnic states.',
    [
      'Federalism specifically empowers provincial taxes and local school systems rather than abolishing them.',
      'Many coastal and island countries such as Japan and the United Kingdom operate as unitary states.',
      'Federal systems often coexist with substantial subnational differences in density and economic output.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    4, '4.7', 'SK5',
    'What is a potential political drawback of a highly decentralized federal system compared with a unitary system during a nationwide crisis?',
    'Fragmented subnational rules can slow national coordination and widen service gaps',
    [
      'Subnational governments are barred from funding local police or road maintenance',
      'Citizens lose the legal right to vote in local or regional elections',
      'Federal countries cannot join international scientific or trade organizations',
    ],
    'While federalism promotes local responsiveness, overlapping state and national jurisdictions can slow uniform emergency policies and produce uneven school or healthcare funding across regions.',
    [
      'Local policing and road maintenance are classic responsibilities actively managed in federal subdivisions.',
      'Federalism typically expands subnational democratic participation by empowering citizens to vote in regional elections.',
      'Major federal countries such as the United States, Germany, and India belong to numerous international organizations.',
    ],
    { cognitiveProcess: 'evaluate', difficulty: 'moderate' }
  ),

  // Topic 4.8 (3 items)
  item(
    4, '4.8', 'SK2',
    'In the United Kingdom, central Parliament established a Scottish Parliament in Edinburgh and a Welsh Senedd with authority over local healthcare and schooling. What political process is illustrated?',
    'Devolution transferring selected legislative powers to regional assemblies',
    [
      'Balkanization fracturing the island into five hostile military dictatorships',
      'Irredentism annexing neighboring territories across the English Channel',
      'Supranationalism surrendering domestic tax policy to a global court',
    ],
    'Devolution grants regional legislatures meaningful domestic autonomy to address distinct national identities and local needs without dissolving the overarching sovereign state.',
    [
      'Peaceful parliamentary power transfer within the UK differs sharply from violent balkanization and breakup.',
      'Irredentism seeks to incorporate cross-border co-ethnics rather than delegating internal domestic authority.',
      'Devolution moves authority downward to subnational regions, not upward to international institutions.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'foundational' }
  ),
  item(
    4, '4.8', 'SK2',
    'Which combination of factors most strongly intensifies devolutionary pressures inside a multinational state?',
    'Physical isolation, minority ethnonationalism, and perceived regional resource exploitation',
    [
      'Equitable nationwide rail networks, shared civic holidays, and balanced regional budgets',
      'Uniform language across every province paired with compact flat terrain',
      'High rates of voluntary interregional marriage and shared national sports leagues',
    ],
    'Devolutionary movements gather momentum when geographic separation, distinct cultural identity, and fiscal grievances reinforce one another inside a peripheral region.',
    [
      'Equitable infrastructure and inclusive civic identity act as centripetal bonds rather than devolutionary strains.',
      'Linguistic homogeneity and easily connected flat terrain typically reinforce unitary central cohesion.',
      'Cross-regional social integration strengthens national unity instead of fueling regional separatism.',
    ],
    { cognitiveProcess: 'evaluate', difficulty: 'foundational' }
  ),
  item(
    4, '4.8', 'SK4',
    'How can uneven economic development fuel devolutionary demands in a wealthy subnational region such as Catalonia in Spain or northern Italy?',
    'Residents resent subsidizing poorer central or southern provinces through national tax transfers',
    [
      'Wealthy regions demand higher central tariffs to block all their own industrial exports',
      'Affluent provinces lack paved highways and seek direct central military rule',
      'High regional wages automatically eliminate all cultural and linguistic identity',
    ],
    'Economic devolution works in both directions: impoverished regions may resent neglect, while affluent regions often seek fiscal autonomy to retain a larger share of their own tax revenues.',
    [
      'Export-oriented wealthy regions generally favor open markets rather than central tariffs blocking their trade.',
      'Affluent regions usually have strong infrastructure and seek greater local autonomy, not central military rule.',
      'Economic prosperity frequently strengthens regional confidence and linguistic pride rather than erasing identity.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),

  // Topic 4.9 (3 items)
  item(
    4, '4.9', 'SK2',
    'Member states of the European Union adopt common external tariffs, harmonize product standards, and allow citizens to work freely across internal borders. How does this supranational integration challenge traditional state sovereignty?',
    'Members pool portions of trade and border authority for shared market gains',
    [
      'Members dissolve their national languages and abolish all domestic city councils',
      'Members lose their right to withdraw from treaties or elect national parliaments',
      'Supranational unions eliminate all ocean shipping between European ports',
    ],
    'Supranational organizations pool selective economic, legal, or security powers above the nation-state, creating collective leverage while constraining unilateral national policy.',
    [
      'EU members retain official national languages, distinct legal traditions, and local municipal governments.',
      'Members retain national parliaments and treaty exit mechanisms, as demonstrated by the United Kingdom’s Brexit.',
      'Single-market customs integration expands rather than eliminates maritime and overland trade across ports.',
    ],
    { cognitiveProcess: 'evaluate', difficulty: 'moderate' }
  ),
  item(
    4, '4.9', 'SK5',
    'How do transnational corporations and instant digital communications challenge the traditional territorial sovereignty of individual states?',
    'Cross-border capital, supply chains, and digital flows complicate national regulation',
    [
      'Transnational firms physically redraw international latitude lines every decade',
      'Digital networks prevent governments from operating customs posts at seaports',
      'Multinational corporations pay 100 percent of every country’s military budget',
    ],
    'Globalized financial flows, offshore supply networks, and encrypted communications operate at a global scale that can outpace purely national legal jurisdictions.',
    [
      'Latitude coordinates are immutable geographic references unaffected by corporate operations.',
      'Governments continue operating physical port customs even while grappling with cross-border digital commerce.',
      'States finance defense through domestic taxation rather than receiving full military budgets from private firms.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),
  item(
    4, '4.9', 'SK1',
    'Which grouping pairs three major contemporary supranational organizations with their primary spheres of cooperation?',
    'NATO (collective military security), EU (economic and political integration), and ASEAN (Southeast Asian economic and regional dialogue)',
    [
      'NATO (global agricultural seed banking), EU (Antarctic whaling), and ASEAN (Arctic icebreaking)',
      'USMCA (European currency union), UN (provincial zoning permits), and African Union (North American rail gauges)',
      'WTO (municipal trash collection), NATO (local school boards), and EU (Pacific island volcanic monitoring)',
    ],
    'Supranational organizations specialize across security (NATO), deep economic-political union (EU), and regional economic-diplomatic coordination (ASEAN, African Union, USMCA).',
    [
      'NATO is a collective defense alliance and neither the EU nor ASEAN focuses on Antarctic whaling or Arctic icebreaking.',
      'USMCA is a North American trade pact, the UN handles international diplomacy, and the AU serves Africa.',
      'The WTO regulates international trade rules rather than municipal sanitation or local education.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),

  // Topic 4.10 (3 items)
  item(
    4, '4.10', 'SK2',
    'When extreme centrifugal forces overwhelm state institutions in a multiethnic federation—as occurred in Yugoslavia during the 1990s—what extreme geopolitical outcome can result?',
    'State fragmentation and balkanization into smaller, often rival successor states',
    [
      'Instantaneous creation of a peaceful continental single-currency union',
      'Complete disappearance of all ethnic identities within two election cycles',
      'Automatic conversion into a high-income unitary nation-state',
    ],
    'Unchecked centrifugal conflict can fracture a sovereign country into smaller independent states (balkanization), frequently accompanied by border disputes and forced displacement.',
    [
      'Severe centrifugal breakdown splinters governance rather than building peaceful continental monetary unions.',
      'Violent ethnic conflict typically hardens and polarizes ethnonationalist identities rather than erasing them.',
      'Fragmentation breaks a state apart rather than consolidating it into a wealthy unitary nation-state.',
    ],
    { cognitiveProcess: 'predict', difficulty: 'foundational' }
  ),
  item(
    4, '4.10', 'SK4',
    'How can equitable national transportation infrastructure—such as an integrated highway and high-speed rail network linking peripheral provinces to the capital—function as a centripetal force?',
    'It reduces regional isolation, lowers internal trade costs, and links local markets',
    [
      'It erects fortified customs checkpoints between neighboring domestic provinces',
      'It guarantees that every peripheral language disappears within ten years',
      'It shifts international maritime borders outward by 200 nautical miles',
    ],
    'Reliable nationwide transport binds distant regions into a single domestic market and civic space, countering geographic isolation and regional grievance.',
    [
      'Internal customs barriers divide a domestic economy, whereas integrated transport links regions smoothly.',
      'Connectivity improves economic inclusion without requiring or guaranteeing eradication of regional languages.',
      'Domestic railroads do not alter UNCLOS offshore maritime boundary distances.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    4, '4.10', 'SK2',
    'Why do political geographers describe state cohesion as dynamic rather than permanent?',
    'Economic shocks, demographic shifts, or reforms continually shift centripetal and centrifugal forces',
    [
      'International treaties require every country to dissolve and reorganize every fifty years',
      'Centripetal forces exist only in island states while centrifugal forces exist only in deserts',
      'Once a country adopts a federal constitution, zero regional tensions can ever emerge',
    ],
    'Political stability evolves continuously as recessions, resource discoveries, migration, and governance reforms strengthen unifying bonds or ignite new regional tensions.',
    [
      'No international treaty forces sovereign states to dissolve and reorganize periodically every fifty years.',
      'Both unifying and divisive forces operate across all physical environments regardless of island or desert terrain.',
      'Federal states still experience ongoing fiscal, cultural, and jurisdictional debates among regions.',
    ],
    { cognitiveProcess: 'evaluate', difficulty: 'moderate' }
  ),

  // ==================== UNIT 5: AGRICULTURE AND RURAL LAND USE (36 items) ====================
  // Topic 5.1 (3 items)
  item(
    5, '5.1', 'SK1',
    'In tropical rainforest zones of the Amazon and Central Africa, small communities clear small forest plots by cutting and burning vegetation, plant crops for a few seasons until soil nutrients decline, and then leave the plot fallow for decades. Which farming practice is this?',
    'Shifting cultivation, an extensive subsistence practice adapted to nutrient-poor tropical soils',
    [
      'Intensive commercial market gardening supplying nearby megacity supermarkets',
      'Mediterranean commercial viticulture reliant on dry summers and irrigated hillsides',
      'Mechanized commercial grain monoculture harvesting thousands of hectares by combine',
    ],
    'Shifting cultivation (swidden or slash-and-burn) uses ash nutrients temporarily and rotates plots across large forest tracts, making it an extensive subsistence system.',
    [
      'Market gardening applies heavy capital and labor on small plots near cities for commercial sale.',
      'Mediterranean agriculture specializes in drought-tolerant olives, grapes, and citrus in mid-latitude dry-summer climates.',
      'Mechanized commercial grain farming relies on heavy machinery and chemical inputs on temperate grasslands.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),
  item(
    5, '5.1', 'SK2',
    'Compare wet-rice paddy cultivation in rural Vietnam with commercial cattle ranching in Montana along the two axes of agricultural classification.',
    'Wet-rice farming is intensive subsistence, whereas Montana cattle ranching is extensive commercial',
    [
      'Wet-rice farming is extensive commercial, whereas Montana cattle ranching is intensive subsistence',
      'Both systems are extensive subsistence practices using zero market sales',
      'Both systems are intensive commercial feedlots confined to urban warehouse roofs',
    ],
    'Intensive versus extensive reflects labor/capital per hectare, while subsistence versus commercial reflects household consumption versus market sale—so wet rice is intensive subsistence and open ranching is extensive commercial.',
    [
      'Swapping both axes mislabels labor-dense small rice paddies as extensive commercial and vast market ranches as subsistence.',
      'Montana cattle ranches produce beef for commercial markets rather than household subsistence.',
      'Neither rural flooded rice paddies nor open-range cattle ranches sit on urban warehouse roofs.',
    ],
    { cognitiveProcess: 'compare', difficulty: 'moderate' }
  ),
  item(
    5, '5.1', 'SK1',
    'Which set of crops is most characteristic of commercial Mediterranean agriculture found in southern Spain, central California, and central Chile?',
    'Olives, wine grapes, citrus fruits, and tree nuts grown for high-value markets',
    [
      'Wet-rice paddies requiring monsoon flooding every summer month',
      'Arctic reindeer herding across permafrost tundra plains',
      'Tropical oil-palm and rubber plantations in equatorial rainforests',
    ],
    'Mediterranean climates feature mild wet winters and warm dry summers suited to specialty horticulture—especially olives, grapes, citrus, figs, and almonds.',
    [
      'Wet-rice paddies thrive in humid monsoon Asia rather than dry-summer Mediterranean basins.',
      'Reindeer pastoralism belongs to subarctic tundra climates, not Mediterranean coasts.',
      'Oil palm and natural rubber require hot, year-round humid equatorial climates.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),

  // Topic 5.2 (3 items)
  item(
    5, '5.2', 'SK4',
    'Satellite imagery of eastern Kansas shows a crisp checkerboard of one-square-mile farm sections divided by straight north-south and east-west gravel roads. Which rural land-survey system created this geometric pattern?',
    'The Public Land Survey System (township and range)',
    [
      'The irregular metes-and-bounds survey anchored to boulders and creek bends',
      'The narrow riverside long-lot survey originating in French colonial settlement',
      'Clustered medieval circular ring-village pastures around a feudal manor',
    ],
    'Enacted under the U.S. Land Ordinance of 1785, the township-and-range system surveyed western lands into uniform rectilinear grids of townships and one-square-mile sections.',
    [
      'Metes and bounds produced irregular polygonal parcels across early eastern U.S. colonies rather than square mile grids.',
      'Long-lot surveys generated narrow parallel strips fronting rivers rather than square checkerboards.',
      'Medieval circular ring villages cluster houses tightly around a central green rather than grid-section roads.',
    ],
    { cognitiveProcess: 'interpret', difficulty: 'foundational' }
  ),
  item(
    5, '5.2', 'SK1',
    'Early colonial deeds in rural Massachusetts described farm borders from "the forked oak tree east to the stone wall along Mill Brook." Which land-survey method is reflected in this description?',
    'Metes and bounds using natural landmarks and compass bearings',
    [
      'Township and range using six-mile baseline squares',
      'Long-lot strips radiating evenly from a central urban plaza',
      'Modern GPS precision-agriculture yield zones',
    ],
    'Metes and bounds defined property boundaries through physical features, distances, and angles, yielding irregular parcel shapes that could spark disputes when trees or streams shifted.',
    [
      'Township and range used uniform rectangular coordinates west of the Appalachians, not colonial Massachusetts oaks.',
      'Long-lot parcels run parallel from rivers or roads rather than describing irregular landmark polygons.',
      'GPS precision zones map modern soil fertility inside fields rather than colonial deed boundaries.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),
  item(
    5, '5.2', 'SK2',
    'How does a dispersed rural settlement pattern on the North American Great Plains contrast with a clustered (nucleated) rural village in rural Europe or South Asia?',
    'Dispersed farms isolate homesteads on wide tracts, while clustered villages group homes tightly',
    [
      'Dispersed farms pack every family into multi-story downtown apartment towers',
      'Clustered villages forbid farmers from cultivating fields outside paved sidewalks',
      'Dispersed settlements exist only where shifting cultivation dominates tropical swamps',
    ],
    'Large mechanized commercial farms in the U.S. and Canada encourage isolated farmsteads spaced across wide sections, whereas clustered villages foster defense, shared labor, and walkable community ties.',
    [
      'Multi-story apartment towers represent high-density urban cores rather than dispersed rural farmsteads.',
      'Residents of clustered rural villages walk or drive daily to surrounding agricultural fields.',
      'Dispersed homesteads are hallmarks of mechanized temperate commercial grain belts, not tropical swamps.',
    ],
    { cognitiveProcess: 'compare', difficulty: 'foundational' }
  ),

  // Topic 5.3 (3 items)
  item(
    5, '5.3', 'SK1',
    'Which pairing correctly matches an independent First Agricultural Revolution hearth with crops first domesticated there?',
    'Mesoamerica (maize, squash, beans) and the Fertile Crescent (wheat, barley)',
    [
      'Mesoamerica (wheat, oats) and the Fertile Crescent (potatoes, cassava)',
      'Western Europe (coffee, cacao) and Antarctica (rice, millet)',
      'East Asia (maize, tomatoes) and Andean South America (soybeans, tea)',
    ],
    'Archaeological evidence confirms independent plant domestication in hearths including the Fertile Crescent (wheat, barley), Mesoamerica (maize, beans, squash), East Asia (rice, millet), and the Andes (potatoes).',
    [
      'Wheat originated in the Fertile Crescent and potatoes in the Andes, swapping Old World and New World hearths.',
      'Coffee originated in East Africa, cacao in the Americas, and Antarctica had no ancient agricultural hearth.',
      'Maize and tomatoes were domesticated in the Americas while soybeans and tea originated in East Asia.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),
  item(
    5, '5.3', 'SK2',
    'How did the Columbian Exchange after 1492 transform global agricultural geography and population growth?',
    'American crops boosted Old World diets while Old World livestock and wheat reshaped the Americas',
    [
      'European empires banned all American crops from being planted outside South America',
      'Horses, cattle, and wheat were native to North America before 1492 and moved solely to Asia',
      'The exchange ended all global agricultural trade by isolating each hemisphere',
    ],
    'Transatlantic biotic diffusion transferred maize, potatoes, and cassava to Afro-Eurasia—fueling population expansion—while bringing wheat, sugarcane, cattle, and horses to the Americas.',
    [
      'Potatoes and maize diffused widely across Europe, Africa, and Asia rather than being restricted to South America.',
      'Modern domesticated horses, cattle, and wheat arrived in the Americas from Afro-Eurasia after 1492.',
      'The Columbian Exchange inaugurated intensive global ecological and commercial integration rather than isolation.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    5, '5.3', 'SK2',
    'Why did early agricultural hearths in the Fertile Crescent, Indus Valley, and Yellow River basin lay the foundation for the first urban civilizations?',
    'Reliable crop surpluses supported permanent settlements, growth, and non-farm specialization',
    [
      'Early farming immediately eliminated all need for river water or fertile alluvial soil',
      'Neolithic villages used diesel tractors to export surplus grain across oceans',
      'Crop domestication forced every resident to migrate weekly as nomadic hunters',
    ],
    'Domesticated grains and livestock generated storable food surpluses that supported denser sedentary villages, social stratification, trade, and early cities.',
    [
      'Early river-valley hearths relied heavily on seasonal alluvial floods and irrigation water.',
      'Diesel machinery and transoceanic grain shipping emerged millennia later during modern industrial eras.',
      'Agriculture anchored permanent sedentary settlements rather than weekly nomadic hunting rounds.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),

  // Topic 5.4 (3 items)
  item(
    5, '5.4', 'SK2',
    'How did the Second Agricultural Revolution in eighteenth- and nineteenth-century Britain interact with the Industrial Revolution?',
    'Mechanized tools, crop rotation, and enclosures boosted yields and freed rural labor for factories',
    [
      'It reversed urbanization by requiring 95 percent of British factory workers to return to hand-plowing',
      'It abolished crop rotation in favor of permanent tropical shifting cultivation',
      'It lowered food output so sharply that Britain remained stuck in DTM Stage 1',
    ],
    'Innovations such as Jethro Tull’s seed drill, four-field crop rotation, selective breeding, and enclosure acts raised agricultural productivity, nourished growing cities, and pushed surplus rural workers into industrial centers.',
    [
      'Higher farm labor productivity reduced the share of workers needed on farms, fueling urban factory growth.',
      'Four-field crop rotation restored soil nitrogen and replaced fallow-heavy medieval practices rather than shifting cultivation.',
      'Expanded food supply lowered famine mortality and propelled Britain into Stage 2 of the Demographic Transition.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    5, '5.4', 'SK1',
    'What ecological purpose did the Norfolk four-course crop rotation (wheat, turnips, barley, clover) serve during the Second Agricultural Revolution?',
    'Clover and root crops restored soil nitrogen and winter fodder without leaving fields empty',
    [
      'Planting identical wheat every year eliminated all need for farm animals',
      'Flooding English hillsides turned dry pastures into tropical wet-rice terraces',
      'Burning clover fields annually increased atmospheric carbon capture in coal mines',
    ],
    'Rotating legumes like clover restored soil nitrogen naturally while turnips provided winter animal feed, keeping fields continuously productive and increasing manure fertilizer.',
    [
      'Continuous single-crop wheat exhausts soil nutrients, the exact problem crop rotation solved.',
      'British temperate fields grew dryland grains and fodder crops rather than flooded tropical rice terraces.',
      'Clover was grazed or plowed into topsoil to restore nutrients, not burned for coal-mine carbon capture.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),
  item(
    5, '5.4', 'SK2',
    'How did the British Enclosure Movement change rural settlement geography during the Second Agricultural Revolution?',
    'Consolidating commons into private farms raised efficiency while displacing small tenants',
    [
      'It divided every large commercial estate into tiny communal hunting trails',
      'It eliminated private land ownership across all English counties',
      'It prohibited farmers from using iron plows or selective livestock breeding',
    ],
    'Enclosures replaced open medieval common fields with fenced private farms suited to capital investment and selective breeding, encouraging landless peasants to migrate to industrial towns.',
    [
      'Enclosure consolidated scattered strips into larger commercial farms rather than breaking estates into hunting trails.',
      'The movement strengthened and formalized private land tenure rather than abolishing it.',
      'Consolidated private holdings actively accelerated adoption of iron plows, drainage, and livestock breeding.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),

  // Topic 5.5 (3 items)
  item(
    5, '5.5', 'SK2',
    'Which technological package drove the dramatic jump in wheat and rice harvests across India, Pakistan, and Mexico during the Green Revolution?',
    'High-yield dwarf seed varieties paired with synthetic fertilizers, pesticides, and irrigation',
    [
      'Returning commercial grain belts to manual wooden digging sticks and rainwater only',
      'Replacing all grain fields with low-density nomadic camel herding',
      'Eliminating every dam and irrigation canal in favor of urban rooftop gardens',
    ],
    'The Green Revolution combined cross-bred high-yielding cereal seeds with synthetic nitrogen fertilizers, chemical pest control, and reliable irrigation to multiply harvests per hectare.',
    [
      'Green Revolution gains depended on modern agronomic inputs rather than returning to manual rainfed tools.',
      'Camel pastoralism is an extensive dryland system unrelated to high-yield cereal breeding.',
      'Expanded dam and groundwater irrigation were central pillars of Green Revolution crop performance.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    5, '5.5', 'SK4',
    'Why did the Green Revolution produce smaller yield breakthroughs in much of Sub-Saharan Africa than in South Asia or Latin America?',
    'Diverse rainfed staples, high input costs, and limited irrigation slowed adoption',
    [
      'Sub-Saharan Africa lacked any indigenous farming traditions before 1970',
      'International treaties banned African nations from importing hybrid seeds',
      'African climates are uniformly frozen permafrost unsuitable for cereals',
    ],
    'Early Green Revolution breeding focused on irrigated wheat and rice rather than rainfed African staples like millet, sorghum, and cassava, while poor rural credit and transport raised fertilizer costs.',
    [
      'Sub-Saharan Africa was an independent ancient agricultural hearth with rich farming traditions.',
      'No international treaty banned seed imports; structural, agronomic, and infrastructure barriers limited uptake.',
      'Sub-Saharan Africa spans diverse tropical, savanna, and highland climates rather than frozen permafrost.',
    ],
    { cognitiveProcess: 'evaluate', difficulty: 'moderate' }
  ),
  item(
    5, '5.5', 'SK2',
    'Which paired economic and ecological trade-off frequently accompanied Green Revolution intensification in Punjab and similar grain regions?',
    'Higher grain harvests paired with aquifer depletion, runoff, and smallholder debt',
    [
      'Lower grain yields paired with complete elimination of all farm machinery',
      'Zero fertilizer use paired with rapid expansion of intact tropical rainforests',
      'Guaranteed debt-free profits for every subsistence tenant without buying inputs',
    ],
    'High-yield varieties required costly purchased seeds, agrochemicals, and electric water pumps, boosting national harvests while stressing aquifers, soils, and low-capital farmers.',
    [
      'Green Revolution regions saw soaring yields and increased mechanization rather than falling harvests.',
      'Synthetic fertilizer consumption rose sharply rather than dropping to zero.',
      'Purchasing patented seeds, fuel, and fertilizers exposed smallholders with limited credit to debt risks.',
    ],
    { cognitiveProcess: 'evaluate', difficulty: 'moderate' }
  ),

  // Topic 5.6 (3 items, 1 verified math item)
  item(
    5, '5.6', 'SK3',
    'A commercial mixed crop-and-livestock farm covers 900 hectares: 360 hectares are planted in corn for hog feed, 270 hectares in soybeans, 180 hectares in alfalfa hay, and 90 hectares in pasture and barns. What percentage of total farm area is planted in corn?',
    '40 percent of total farm area',
    [
      '30 percent of total farm area',
      '36 percent of total farm area',
      '50 percent of total farm area',
    ],
    'Dividing the 360 hectares of corn by the 900 total hectares gives 0.40, or exactly 40 percent of the farm’s land area.',
    [
      '30 percent represents the 270 hectares of soybeans (270 / 900) rather than the 360 hectares of corn.',
      '36 percent treats 360 hectares as if the total farm area were 1,000 hectares instead of 900.',
      '50 percent would require 450 hectares of corn rather than 360 hectares.',
    ],
    { cognitiveProcess: 'calculate', difficulty: 'foundational', mathCheckId: 'math-u5-crop-share' }
  ),
  item(
    5, '5.6', 'SK1',
    'Across the U.S. Midwest, farmers grow corn and soybeans primarily to fatten hogs and beef cattle on the same integrated operations, earning most cash revenue from animal products. Which agricultural production region does this represent?',
    'Mixed crop and livestock farming',
    [
      'Pastoral nomadism migrating seasonally across arid steppes',
      'Tropical plantation monoculture exporting raw latex and cacao',
      'Mediterranean horticulture focused on non-irrigated olive groves',
    ],
    'Mixed crop and livestock systems integrate grain production directly with animal feeding, spreading seasonal workload and recycling manure fertility while capturing higher livestock margins.',
    [
      'Pastoral nomadism relies on mobile herding over arid ranges rather than settled grain-fed farmsteads.',
      'Plantation agriculture concentrates on tropical cash exports rather than temperate grain-and-hog operations.',
      'Mediterranean farming centers on dry-summer specialty tree crops rather than Midwest corn-and-livestock integration.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),
  item(
    5, '5.6', 'SK2',
    'Why do large tropical commercial plantations in Latin America, West Africa, and Southeast Asia often cluster near coastal ports or rail corridors?',
    'Plantations focus on export cash crops for overseas markets, making freight access vital',
    [
      'Plantation workers consume 100 percent of all harvested coffee and bananas locally',
      'Coastal salt spray is biologically required to germinate all tropical tea and cacao',
      'Inland river valleys forbid any commercial ownership of agricultural land',
    ],
    'Plantations focus on single export commodities—such as bananas, sugarcane, coffee, or palm oil—so proximity to seaports and rail spurs lowers export logistics costs.',
    [
      'Plantations are export-oriented commercial estates rather than local subsistence food plots.',
      'Salt spray harms most crops; coastal siting reflects shipping economics, not biological salt dependence.',
      'Inland farms exist widely; port clustering is driven by export transportation efficiency.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),

  // Topic 5.7 (3 items)
  item(
    5, '5.7', 'SK1',
    'A single food corporation owns seed-breeding labs, contract broiler-chicken barns, feed mills, automated slaughterhouses, refrigerated fleets, and supermarket brand packaging. Which spatial-economic strategy does this illustrate?',
    'Vertically integrated agribusiness controlling multiple links of a commodity chain',
    [
      'Subsistence peasant farming bartering surplus eggs at a village square',
      'Extensive nomadic pastoralism moving herds across unfenced commons',
      'Shifting cultivation rotating root crops through rainforest clearings',
    ],
    'Vertical integration unites upstream inputs, farm production, processing, logistics, and retail under coordinated corporate control to capture economies of scale and uniform quality.',
    [
      'Subsistence bartering operates locally without corporate ownership of processing plants and refrigerated fleets.',
      'Nomadic pastoralism relies on mobile grazing rather than contract broiler barns and feed mills.',
      'Shifting cultivation rotates small subsistence forest plots without industrial supply chains.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),
  item(
    5, '5.7', 'SK2',
    'Why has average farm size increased while the total number of independent family farms has fallen sharply in the United States and Canada since 1950?',
    'Economies of scale, machinery costs, and consolidation favor larger capital-intensive farms',
    [
      'Urban residents stopped consuming wheat, dairy, and meat products after 1950',
      'Federal laws made owning fewer than 5,000 acres illegal across North America',
      'Small farms abandoned tractors in favor of shifting hand-hoe cultivation',
    ],
    'Expensive combines, GPS sprayers, and bulk input purchasing reduce per-unit costs across larger acreage, pressuring smaller farms to sell, merge, or enter contract farming.',
    [
      'Total commercial food production and urban demand expanded steadily rather than vanishing after 1950.',
      'Consolidation stemmed from economic scale pressures and capital costs rather than laws banning small farms.',
      'Remaining small farms often pivot to high-value specialty or organic niches rather than shifting hand-hoe cultivation.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),
  item(
    5, '5.7', 'SK2',
    'How do concentrated animal feeding operations (CAFOs) illustrate contemporary spatial organization of agriculture?',
    'They decouple livestock fattening from grazing by clustering herds near feed and plants',
    [
      'They spread small flocks sparsely across millions of hectares of unfenced steppe',
      'They eliminate all grain cultivation by feeding cattle solely on ocean kelp',
      'They restrict meat distribution strictly to farmers within five kilometers',
    ],
    'CAFOs apply industrial intensification to livestock—lowering per-pound meat costs through density and feed efficiency while creating localized manure-runoff and odor externalities.',
    [
      'Sparsely grazed unfenced pastures describe extensive ranching, the opposite of high-density CAFOs.',
      'CAFOs depend heavily on commercial corn and soybean feed supplies rather than ocean kelp.',
      'Meatpacking plants linked to CAFOs ship refrigerated products across national and global markets.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'moderate' }
  ),

  // Topic 5.8 (3 items, ALL 3 verified math items!)
  item(
    5, '5.8', 'SK3',
    'Using von Thunen’s locational rent equation R = Y(p - c) - Y*f*d, a specialty crop yields Y = 10 tons/hectare, sells for p = $25/ton at market, costs c = $10/ton to produce, and costs f = $0.50/ton/km to ship. What is the net locational rent at distance d = 10 kilometers?',
    '$100 per hectare',
    [
      '$150 per hectare',
      '$50 per hectare',
      '$200 per hectare',
    ],
    'Substituting into R = 10(25 - 10) - 10(0.50)(10) gives gross profit $150 minus transport cost $50, leaving a net locational rent of exactly $100 per hectare.',
    [
      '$150 per hectare calculates profit at the market gate (d = 0) without subtracting the $50 shipping cost.',
      '$50 per hectare equals the total transport cost alone rather than the remaining net locational rent.',
      '$200 per hectare adds transport cost to gross profit instead of subtracting shipping expense.',
    ],
    { cognitiveProcess: 'calculate', difficulty: 'moderate', mathCheckId: 'math-u5-vt-rent' }
  ),
  item(
    5, '5.8', 'SK3',
    'In a von Thunen model, a commercial grain sells for $24 per ton at the central market, costs $12 per ton to grow, and incurs $0.60 per ton per kilometer in freight charges. At what maximum distance from the market does net locational rent drop to zero?',
    '20 kilometers from the market',
    [
      '12 kilometers from the market',
      '40 kilometers from the market',
      '60 kilometers from the market',
    ],
    'Net rent reaches zero when freight cost per ton equals market margin per ton: d_max = (p - c) / f = (24 - 12) / 0.60 = 12 / 0.60 = 20 kilometers.',
    [
      '12 kilometers equals the dollar margin (24 - 12) without dividing by the $0.60/km freight rate.',
      '40 kilometers divides total market price ($24) by $0.60 without subtracting the $12 production cost.',
      '60 kilometers miscalculates 12 / 0.60 by multiplying by 5 instead of dividing by 0.60.',
    ],
    { cognitiveProcess: 'calculate', difficulty: 'moderate', mathCheckId: 'math-u5-vt-dmax' }
  ),
  item(
    5, '5.8', 'SK3',
    'In an isolated von Thunen plain, Crop A’s net rent per hectare follows R_A = 180 - 6d and Crop B’s follows R_B = 120 - 2d, where d is kilometers from market. At what distance does Crop B begin to outbid Crop A?',
    '15 kilometers from the market',
    [
      '10 kilometers from the market',
      '30 kilometers from the market',
      '45 kilometers from the market',
    ],
    'Setting 180 - 6d = 120 - 2d gives 60 = 4d, so d = 15 kilometers; inside 15 km Crop A pays higher rent, and beyond 15 km Crop B outbids Crop A.',
    [
      'At 10 kilometers Crop A yields $120/ha while Crop B yields only $100/ha, so Crop A still wins.',
      'At 30 kilometers Crop A has already dropped to $0/ha while Crop B still earns $60/ha.',
      '45 kilometers overshoots the crossover point threefold by miscalculating (180 - 120) / (6 - 2).',
    ],
    { cognitiveProcess: 'calculate', difficulty: 'challenging', mathCheckId: 'math-u5-vt-crossover' }
  ),

  // Topic 5.9 (3 items)
  item(
    5, '5.9', 'SK5',
    'Fresh cut roses grown in highland greenhouses in Ecuador and Kenya arrive in European and U.S. supermarkets within 48 hours via refrigerated cargo jets. What global agricultural process does this illustrate?',
    'Globalized cold-chain networks extending perishable farming to favorable distant climates',
    [
      'Complete collapse of international trade in favor of local medieval self-sufficiency',
      'Shifting cultivation rotating ornamental flower plots through arctic tundra',
      'Environmental determinism proving flowers can never grow in temperate greenhouses',
    ],
    'Air freight and refrigeration shrink distance friction for high-value perishables, linking equatorial highland climates and lower labor costs directly to wealthy Northern Hemisphere markets.',
    [
      'Intercontinental flower air-freight exemplifies global trade integration rather than local self-sufficiency.',
      'Equatorial highland flower farms are capital-intensive commercial greenhouses, not arctic shifting plots.',
      'Temperate greenhouses can grow roses, but equatorial altitude provides year-round sunlight and lower heating costs.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'foundational' }
  ),
  item(
    5, '5.9', 'SK2',
    'Why does heavy dependence on exporting a single unprocessed cash crop—such as cocoa beans or coffee—expose developing countries to economic vulnerability?',
    'World price swings destabilize revenue while high-margin processing occurs abroad',
    [
      'International treaties forbid commodity exporters from building paved domestic roads',
      'Single-crop export farms automatically generate zero demand for soil nutrients',
      'Raw agricultural exports always fetch ten times higher margins than branded finished goods',
    ],
    'Export commodity dependence ties national foreign exchange to volatile world prices while roasting, branding, and retail profits accrue largely in core importing economies.',
    [
      'Infrastructure investment is limited by volatile revenue rather than prohibited by international treaties.',
      'Intensive export monocultures heavily deplete soil nutrients and increase pest vulnerability.',
      'Processed, branded retail foods typically capture far higher value-added margins than raw farm exports.',
    ],
    { cognitiveProcess: 'evaluate', difficulty: 'moderate' }
  ),
  item(
    5, '5.9', 'SK5',
    'How can agricultural subsidies in wealthy core countries affect smallholder grain farmers in periphery countries?',
    'Subsidized surplus grain exported at low prices can undercut local farmers in developing domestic markets',
    [
      'Core-country subsidies automatically double the prices paid to farmers in Sub-Saharan Africa',
      'Subsidies eliminate all refrigerated container ships crossing the Atlantic Ocean',
      'Wealthy countries use farm subsidies to outlaw domestic commercial corn harvests',
    ],
    'When wealthy governments subsidize overproduction, inexpensive exported grains can depress local market prices in importing developing states, squeezing unsubsidized smallholders.',
    [
      'Flooding markets with low-priced subsidized imports tends to depress rather than double local farm prices.',
      'Export subsidies move surplus commodities through global shipping lanes rather than halting container ships.',
      'Agricultural subsidies generally sustain or expand domestic commercial production rather than outlawing it.',
    ],
    { cognitiveProcess: 'evaluate', difficulty: 'moderate' }
  ),

  // Topic 5.10 (3 items)
  item(
    5, '5.10', 'SK2',
    'Heavy runoff of synthetic nitrogen and phosphorus fertilizers from Midwestern commercial grain belts washes down the Mississippi River into the Gulf of Mexico, triggering dense algal blooms that deplete dissolved oxygen. Which environmental impact is occurring?',
    'Cultural eutrophication creating hypoxic coastal dead zones',
    [
      'Arid soil salinization caused by desert groundwater evaporation',
      'Alpine terracing carving level steps into steep mountain ridges',
      'Pastoral nomadism rotating sheep herds across semi-arid steppes',
    ],
    'Excess agricultural nutrients stimulate algal overgrowth; when algae die and decompose, microbial respiration consumes dissolved oxygen, creating aquatic hypoxic dead zones.',
    [
      'Salinization deposits mineral salts in arid topsoil rather than causing algal blooms in marine waters.',
      'Terracing is a slope-stabilizing cultivation technique rather than coastal nutrient pollution.',
      'Pastoral nomadism does not generate massive river-basin synthetic fertilizer runoff.',
    ],
    { cognitiveProcess: 'apply', difficulty: 'foundational' }
  ),
  item(
    5, '5.10', 'SK4',
    'Across the semi-arid Sahel borderlands of West Africa, prolonged drought combined with overgrazing and firewood removal strips vegetative cover and accelerates topsoil erosion. Which land-degradation process is occurring?',
    'Desertification converting fragile semi-arid lands toward desert-like barrenness',
    [
      'Wetland draining for coastal suburban condominium development',
      'Urban heat-island warming inside downtown glass office corridors',
      'Reforestation restoring native canopy across abandoned timber lots',
    ],
    'Desertification degrades semi-arid drylands when unsustainable grazing, cultivation, and deforestation interact with drought to destroy soil structure and vegetation.',
    [
      'Wetland draining affects coastal or marshy landscapes rather than semi-arid Sahelian rangelands.',
      'Urban heat islands occur in paved metropolitan cores rather than rural pastoral drylands.',
      'Reforestation rebuilds vegetative cover, the opposite of arid land degradation.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),
  item(
    5, '5.10', 'SK2',
    'Why have farmers across steep hillsides in the Philippines, southern China, and the Andes carved stepped stone-and-earth terraces for centuries?',
    'Terracing creates level planting surfaces that slow water runoff and curb hillside soil erosion',
    [
      'Terracing speeds rainwater straight downhill to wash topsoil into valleys',
      'Terracing converts high-altitude mountain peaks into flat ocean harbors',
      'Terracing replaces all crop irrigation with mechanized desert center-pivot sprinklers',
    ],
    'Stepped terraces hold rainfall and irrigation water in place on steep slopes, allowing intensive cultivation while preventing rapid sheet and gully erosion.',
    [
      'Terraces deliberately retard rather than accelerate downhill water velocity to keep fertile soil intact.',
      'Mountain terraces are inland agricultural engineering works unrelated to ocean ports.',
      'Center-pivot sprinklers operate on flat plains rather than narrow contour mountain terraces.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),

  // Topic 5.11 (3 items)
  item(
    5, '5.11', 'SK2',
    'A coalition of suburban residents purchases seasonal shares directly from a nearby organic farm in spring and picks up weekly boxes of fresh produce through autumn. Which contemporary agricultural movement is this?',
    'Community-supported agriculture (CSA) linking local consumers directly to farmers',
    [
      'Vertically integrated global plantation monoculture exporting raw sugar',
      'Extensive nomadic transhumance crossing international desert borders',
      'Genetic seed patenting licensing herbicide-resistant soybeans worldwide',
    ],
    'Community-supported agriculture shares production risk upfront with local members, providing small farms predictable cash flow while giving households direct access to seasonal local food.',
    [
      'Global plantations export bulk cash crops internationally rather than distributing weekly local produce boxes.',
      'Transhumance involves mobile livestock herding rather than direct-to-consumer farm subscriptions.',
      'Biotechnology seed licensing governs industrial input intellectual property rather than local farm-share boxes.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),
  item(
    5, '5.11', 'SK4',
    'How do fair-trade coffee certification programs seek to modify conventional global agricultural commodity chains?',
    'By guaranteeing smallholders minimum price floors, safer labor rules, and community premiums',
    [
      'By outlawing coffee exports so producer countries consume their entire harvest domestically',
      'By replacing smallholder cooperatives exclusively with automated corporate mega-plantations',
      'By eliminating all shipping costs across international ocean lanes permanently',
    ],
    'Fair-trade certification operates within international trade to improve producer livelihoods, reward sustainable cultivation, and shield small cooperatives from extreme price crashes.',
    [
      'Fair-trade expands ethical export market access rather than banning international coffee sales.',
      'Fair-trade programs specifically prioritize democratic smallholder cooperatives over corporate mega-plantations.',
      'Certification guarantees producer price floors rather than physically erasing maritime shipping costs.',
    ],
    { cognitiveProcess: 'explain', difficulty: 'foundational' }
  ),
  item(
    5, '5.11', 'SK2',
    'A low-income urban neighborhood contains eight fast-food outlets and corner liquor stores but no full-service grocery store selling affordable fresh produce within two kilometers, and many households lack cars. How do geographers describe this condition?',
    'An urban food desert reflecting unequal spatial and economic access to nutritious food',
    [
      'A physical arid climate zone receiving fewer than 250 millimeters of annual rain',
      'A von Thunen extensive cattle ranching ring bordering downtown skyscrapers',
      'A Green Revolution irrigated wheat corridor exporting surplus grain',
    ],
    'Food deserts describe urban or rural areas where distance, limited transit, and low income restrict household access to fresh, affordable, nutritious groceries.',
    [
      'Food deserts measure socioeconomic food access rather than physical rainfall totals.',
      'Extensive ranching occupies low-rent outer rural lands, not low-income inner-city blocks.',
      'Green Revolution wheat corridors are rural production belts rather than neighborhood retail gaps.',
    ],
    { cognitiveProcess: 'classify', difficulty: 'foundational' }
  ),

  // Topic 5.12 (3 items)
  item(
    5, '5.12', 'SK3',
    'United Nations agricultural surveys show that women perform roughly half of agricultural labor across Sub-Saharan Africa yet receive a far smaller share of formal land titles and bank credit than men. What consequence follows from this institutional gap?',
    'Limited access to credit, improved seeds, and training lowers yields and food security',
    [
      'Women farmers automatically produce higher yields without access to water or tools',
      'Formal land titles have zero effect on whether banks approve agricultural equipment loans',
      'Men perform 100 percent of weeding, harvesting, and food preparation in rural villages',
    ],
    'Because banks typically require formal land deeds as collateral, gender barriers in land ownership prevent women farmers from financing inputs and irrigation that could substantially boost harvests.',
    [
      'Resource gaps constrain productivity even when women supply intense labor and farming skill.',
      'Titled land serves as primary collateral for formal agricultural loans and long-term soil investments.',
      'Field data consistently document women’s major role across planting, weeding, harvesting, and food processing.',
    ],
    { cognitiveProcess: 'evaluate', difficulty: 'moderate' }
  ),
  item(
    5, '5.12', 'SK2',
    'How does the role of women in agriculture typically differ between subsistence-oriented developing economies and highly mechanized developed economies?',
    'Women supply heavy subsistence labor in developing areas, while developed farms use fewer workers with rising female operators',
    [
      'Women perform zero agricultural work anywhere in developing countries while comprising 90 percent of U.S. tractor drivers',
      'Developed countries prohibit women from inheriting farmland or managing agribusiness firms',
      'Subsistence economies pay women farmers the highest corporate salaries in global finance',
    ],
    'In low-income rural regions, women carry major subsistence cultivation duties—often unpaid—whereas in high-income economies, total agricultural employment is small and women increasingly participate as farm operators, agronomists, and food-chain professionals.',
    [
      'Women supply a substantial portion of developing-world farm labor while U.S. farm labor is a tiny share of total employment.',
      'Developed countries grant legal land ownership and business leadership rights to women in agriculture.',
      'Subsistence farming focuses on household nutrition rather than generating high corporate financial salaries.',
    ],
    { cognitiveProcess: 'compare', difficulty: 'moderate' }
  ),
  item(
    5, '5.12', 'SK5',
    'When rural development agencies provide women smallholders with legal land titles, mobile market-price alerts, and microcredit loans, what broader community outcome is commonly documented?',
    'Higher farm yields paired with greater spending on child nutrition, health, and schooling',
    [
      'Immediate abandonment of all local food crops in favor of non-edible lawn turf',
      'Sharp increases in infant mortality across surrounding rural districts',
      'Permanent exclusion of female farmers from local agricultural cooperatives',
    ],
    'Empowering women farmers raises farm productivity and increases the share of household income reinvested into family nutrition, health, and children’s education.',
    [
      'Secure tenure encourages investment in resilient food and cash crops rather than ornamental lawn turf.',
      'Improved household income and nutrition consistently reduce rather than raise infant mortality.',
      'Legal titles and microcredit strengthen women’s leadership inside local producer cooperatives.',
    ],
    { cognitiveProcess: 'predict', difficulty: 'foundational' }
  ),
]);

module.exports = { ITEMS_U4_U5 };
