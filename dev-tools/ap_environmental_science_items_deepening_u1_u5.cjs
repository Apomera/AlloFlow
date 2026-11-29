#!/usr/bin/env node
'use strict';

// Additive deepening module for AP Environmental Science — Units 1-5 (+67 original items).
// Unit 1: +14 (1.1-1.11), Unit 2: +10 (2.1-2.7), Unit 3: +12 (3.1-3.9),
// Unit 4: +12 (4.1-4.9), Unit 5: +19 (5.1-5.17).
// Includes 13 programmatically verified quantitative APES math items registered in ap_environmental_science_blueprint.cjs.

const APES_DEEPENING_U1_U5 = [
  // ================= UNIT 1: THE LIVING WORLD: ECOSYSTEMS (+14 items, 1.1-1.11) =================
  {
    unit: 1, topicId: '1.1', practiceId: 'SP1', cognitiveProcess: 'apply', difficulty: 'foundational',
    prompt: 'Two closely related warbler species forage in the same spruce forest—one feeding strictly on outer branch tips and the other strictly near the lower trunk. Which ecological process reduces direct competition between them?',
    answer: 'Resource partitioning across distinct microhabitats within the same tree canopy.',
    distractors: [
      'Competitive exclusion eliminating both bird species from the spruce stand simultaneously.',
      'Primary succession converting spruce needles directly into bare volcanic bedrock.',
      'Obligate parasitism in which outer-branch birds feed on lower-trunk birds’ blood.',
    ],
    rationale: 'Resource partitioning allows competing species with overlapping needs to coexist by dividing food, space, or foraging time into specialized realized niches rather than directly displacing one another.',
    wrongReasons: [
      'competitive exclusion drives one competitor to local extinction rather than enabling stable coexistence in the same trees.',
      'primary succession describes community colonization on barren substrate rather than foraging division among canopy birds.',
      'parasitism involves one organism living on or inside a host rather than two birds eating insects in separate tree zones.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'SP2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'Why do tropical rainforest soils typically lose fertility within only a few years after forest clearing for row-crop agriculture despite supporting lush standing biomass?',
    answer: 'Rapid decomposition and heavy rain store nutrients in living plants and leach cleared soils.',
    distractors: [
      'Subzero permafrost locks tropical humus permanently beneath impenetrable glacial ice.',
      'Tropical rainforests receive less annual precipitation than subtropical sand deserts.',
      'Rainforest tree roots release metallic salts that sterilize topsoil within forty-eight hours.',
    ],
    rationale: 'Warm, humid rainforest conditions accelerate microbial breakdown so roots reabsorb nutrients almost immediately; once trees are cleared, intense rainfall rapidly leaches soluble minerals out of thin acidic oxisols.',
    wrongReasons: [
      'permafrost characterizes arctic tundra biomes rather than warm equatorial tropical rainforests.',
      'tropical rainforests receive among Earth’s highest annual rainfall totals—typically exceeding 200 centimeters per year.',
      'low post-clearing fertility results from rapid nutrient uptake and rainfall leaching rather than root salt secretion.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'SP1', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'Why are coastal estuaries—where freshwater rivers mix with tidal ocean water—among the most biologically productive aquatic biomes on Earth?',
    answer: 'Rivers deliver rich terrestrial sediments and nutrients into shallow, sunlit brackish waters.',
    distractors: [
      'Complete absence of tidal mixing prevents dissolved oxygen from entering shallow bays.',
      'Extreme abyssal depths keep estuarine floors permanently dark and near freezing.',
      'Hypersaline brine kills all rooted marsh grasses and phytoplankton across river deltas.',
    ],
    rationale: 'Estuaries trap mineral-rich river runoff in shallow, well-lit, tide-circulated waters, fueling dense marsh grasses, seagrass beds, and plankton that serve as nurseries for commercial fish and shellfish.',
    wrongReasons: [
      'daily tidal circulation actively aerates estuarine waters and flushes nutrients between marshes and bays.',
      'estuaries are shallow coastal transition zones penetrated by sunlight rather than deep dark abyssal trenches.',
      'salt-tolerant halophytes and euryhaline species thrive specifically in fluctuating brackish estuarine salinity.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'SP1', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'Compare the residence time of carbon in fast biological exchange (photosynthesis and cellular respiration) versus slow geological sinks (carbonate rock and fossil fuels).',
    answer: 'Biological exchange cycles carbon over days to decades; sedimentary rock locks carbon for millions of years.',
    distractors: [
      'Photosynthesis permanently removes carbon into granite crusts within twenty-four hours.',
      'Fossil-fuel seams form from decomposing leaves every single autumn in temperate parks.',
      'Atmospheric carbon dioxide never exchanges with surface ocean water or marine phytoplankton.',
    ],
    rationale: 'The short-term biological carbon cycle balances rapid plant uptake and respiration across seasons, whereas limestone formation and fossil-fuel burial sequester carbon for geologic epochs—which combustion rapidly releases.',
    wrongReasons: [
      'photosynthetic sugars cycle quickly back into the atmosphere via respiration, fire, and microbial decomposition.',
      'coal, oil, and natural gas require millions of years of burial, heat, and pressure under anoxic sediments.',
      'surface oceans absorb substantial atmospheric CO2 via air-sea diffusion and biological carbon pumps.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'SP1', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'Which microbial transformation in the nitrogen cycle returns biologically available nitrate (NO3-) from waterlogged soils back into inert atmospheric nitrogen gas (N2)?',
    answer: 'Denitrification carried out by anaerobic soil bacteria in low-oxygen sediments.',
    distractors: [
      'Nitrogen fixation by Rhizobium bacteria inside legume root nodules converting N2 to NH3.',
      'Nitrification by aerobic microbes oxidizing ammonia step-by-step into nitrite and nitrate.',
      'Assimilation by crop roots absorbing dissolved nitrate to synthesize plant amino acids.',
    ],
    rationale: 'In anoxic wetlands or saturated soils, denitrifying bacteria use nitrate as an alternate electron acceptor during respiration, releasing N2 (and sometimes N2O) back to the atmosphere and closing the cycle.',
    wrongReasons: [
      'nitrogen fixation converts inert atmospheric N2 gas into usable ammonia—the opposite direction of denitrification.',
      'nitrification oxidizes ammonium into nitrite and nitrate in oxygen-rich soils rather than producing N2 gas.',
      'assimilation incorporates inorganic soil nitrate into living plant proteins rather than venting nitrogen gas.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'SP1', cognitiveProcess: 'explain', difficulty: 'foundational',
    prompt: 'Why is phosphorus frequently the primary limiting nutrient in freshwater lakes and terrestrial soils compared with nitrogen or carbon?',
    answer: 'Phosphorus lacks a significant atmospheric gas phase and releases slowly via rock weathering.',
    distractors: [
      'Atmospheric phosphorus gas makes up 78 percent of Earth’s troposphere worldwide.',
      'Lightning bolts synthesize millions of tons of soluble phosphate vapor during every storm.',
      'Plants cannot use phosphate ions for DNA, cell membranes, or ATP energy transfer.',
    ],
    rationale: 'Unlike carbon and nitrogen, phosphorus cycles almost entirely through sedimentary rock weathering, soil solution, and aquatic sediments without a major gaseous reservoir—making bioavailable phosphate naturally scarce.',
    wrongReasons: [
      'diatomic nitrogen gas (N2)—not phosphorus—comprises roughly 78 percent of Earth’s lower atmosphere.',
      'lightning fixes atmospheric nitrogen into nitrates, whereas phosphate enters ecosystems chiefly from weathered apatite rock.',
      'phosphorus is indispensable for nucleic acids (DNA/RNA), phospholipid bilayers, and cellular ATP molecules.',
    ],
  },
  {
    unit: 1, topicId: '1.7', practiceId: 'SP2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'When a forested hillside is cleared and paved for an interstate highway and parking lots, how do infiltration, surface runoff, and evapotranspiration change across the watershed?',
    answer: 'Infiltration and evapotranspiration drop sharply while rapid peak surface runoff increases.',
    distractors: [
      'Groundwater recharge doubles immediately while storm runoff vanishes across concrete slabs.',
      'Transpiration surges because asphalt absorbs and transpires more water than mature oaks.',
      'All three fluxes remain completely unchanged whenever vegetation is replaced by pavement.',
    ],
    rationale: 'Removing tree canopy eliminates plant transpiration, while impervious pavement blocks rainwater percolation into soil—channeling storm volume rapidly overland into streams and raising flash-flood and erosion risk.',
    wrongReasons: [
      'impervious asphalt prevents rainwater from percolating downward, shrinking aquifer recharge while amplifying storm runoff.',
      'inanimate pavement cannot transpire water vapor the way leafy forest canopies do via stomata.',
      'land-cover conversion fundamentally alters the watershed water budget by shifting stored groundwater toward flash runoff.',
    ],
  },
  {
    unit: 1, topicId: '1.8', practiceId: 'SP6', cognitiveProcess: 'calculate', difficulty: 'moderate',
    prompt: 'Field ecologists measure a temperate salt marsh’s gross primary productivity (GPP) at 2,400 kcal/m²/yr and producer cellular respiration (R) at 950 kcal/m²/yr. What is its net primary productivity (NPP)?',
    answer: '1,450 kcal/m²/yr stored as biomass available to consumers.',
    distractors: [
      '3,350 kcal/m²/yr stored as biomass available to consumers.',
      '1,900 kcal/m²/yr stored as biomass available to consumers.',
      '950 kcal/m²/yr stored as biomass available to consumers.',
    ],
    rationale: 'Net primary productivity equals gross primary productivity minus autotroph respiration: NPP = GPP - R = 2,400 - 950 = 1,450 kcal/m²/yr, representing energy accumulated in plant tissue for herbivores.',
    wrongReasons: [
      'adding GPP and respiration (2,400 + 950) double-counts metabolic heat losses instead of subtracting respiration.',
      '1,900 kcal/m²/yr subtracts only half of autotroph respiration rather than the full 950 kcal/m²/yr reported.',
      '950 kcal/m²/yr restates plant cellular respiration rather than the remaining net biomass energy.',
    ],
  },
  {
    unit: 1, topicId: '1.8', practiceId: 'SP6', cognitiveProcess: 'calculate', difficulty: 'moderate',
    prompt: 'A boreal spruce forest records net primary productivity (NPP) of 1,250 g C/m²/yr while losing 850 g C/m²/yr through plant cellular respiration (R). What is the forest’s gross primary productivity (GPP)?',
    answer: '2,100 g C/m²/yr fixed in total by photosynthesis.',
    distractors: [
      '400 g C/m²/yr fixed in total by photosynthesis.',
      '1,675 g C/m²/yr fixed in total by photosynthesis.',
      '2,500 g C/m²/yr fixed in total by photosynthesis.',
    ],
    rationale: 'Rearranging NPP = GPP - R gives GPP = NPP + R = 1,250 + 850 = 2,100 g C/m²/yr—capturing total photosynthetic carbon fixation before producers oxidize a share for metabolism.',
    wrongReasons: [
      'subtracting respiration from NPP (1,250 - 850) wrongly reduces NPP twice instead of recovering total gross fixation.',
      '1,675 g C/m²/yr adds only half of plant respiration to NPP rather than all 850 g C/m²/yr.',
      '2,500 g C/m²/yr simply doubles NPP rather than adding the measured 850 g C/m²/yr respiration term.',
    ],
  },
  {
    unit: 1, topicId: '1.9', practiceId: 'SP1', cognitiveProcess: 'explain', difficulty: 'foundational',
    prompt: 'Why are detritivores (such as earthworms) and decomposers (such as fungi and bacteria) essential across every trophic level of a forest food web?',
    answer: 'They break down dead organic matter and waste, recycling inorganic nutrients to producers.',
    distractors: [
      'They convert solar photons directly into glucose inside deep subterranean cave soils.',
      'They eliminate all heat loss so energy cycles endlessly back from hawks to oak leaves.',
      'They prey strictly on live apex carnivores to double top-level predator biomass.',
    ],
    rationale: 'Unlike energy—which flows one way and dissipates as heat—matter cycles continuously because detritivores and decomposers mineralize dead biomass back into soil nitrates, phosphates, and carbon dioxide for plants.',
    wrongReasons: [
      'sunlight-driven photosynthesis is performed by autotrophs rather than heterotrophic fungi or soil earthworms.',
      'second-law thermodynamic heat losses prevent energy from cycling backward; only chemical matter recycles.',
      'decomposers consume nonliving detritus across all trophic levels rather than hunting living apex carnivores.',
    ],
  },
  {
    unit: 1, topicId: '1.10', practiceId: 'SP6', cognitiveProcess: 'calculate', difficulty: 'moderate',
    prompt: 'A coastal kelp bed captures 65,000 kcal of net primary energy in a season. Applying the 10% ecological transfer rule across three transfers (producers -> herbivores -> secondary -> tertiary consumers), how much energy reaches tertiary consumers?',
    answer: '65 kcal available to tertiary consumers.',
    distractors: [
      '650 kcal available to tertiary consumers.',
      '6,500 kcal available to tertiary consumers.',
      '6.5 kcal available to tertiary consumers.',
    ],
    rationale: 'Each trophic transfer retains roughly 10% (losing ~90% mainly as metabolic heat): 65,000 -> 6,500 (primary) -> 650 (secondary) -> 65 kcal (tertiary consumers).',
    wrongReasons: [
      '650 kcal reflects only two trophic transfers (stopping at secondary consumers) rather than three transfers.',
      '6,500 kcal reflects just one trophic step to primary herbivores rather than tertiary predators.',
      '6.5 kcal applies four trophic reductions (reaching quaternary consumers) instead of three.',
    ],
  },
  {
    unit: 1, topicId: '1.10', practiceId: 'SP6', cognitiveProcess: 'calculate', difficulty: 'moderate',
    prompt: 'In a grassland food chain following the 10% energy-transfer rule, secondary consumers (insect-eating birds) require 180 kcal of assimilated energy. How much net producer energy must grasses supply at the base?',
    answer: '18,000 kcal of net grass producer energy.',
    distractors: [
      '1,800 kcal of net grass producer energy.',
      '180,000 kcal of net grass producer energy.',
      '3,600 kcal of net grass producer energy.',
    ],
    rationale: 'Working backward across two trophic transfers (secondary -> primary -> producers) divides by 0.10 twice: 180 / 0.10 = 1,800 kcal in herbivores, and 1,800 / 0.10 = 18,000 kcal in grasses.',
    wrongReasons: [
      '1,800 kcal covers only the primary herbivore level rather than tracing a second step back to grasses.',
      '180,000 kcal divides by 0.10 three times, as if birds were tertiary rather than secondary consumers.',
      '3,600 kcal multiplies by 20 rather than scaling by a factor of 100 across two 10% transfers.',
    ],
  },
  {
    unit: 1, topicId: '1.11', practiceId: 'SP2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'In a rocky intertidal kelp web, sea otters eat sea urchins, and sea urchins graze giant kelp. If commercial trapping removes sea otters, which trophic cascade unfolds?',
    answer: 'Urchin populations explode and overgraze kelp forests into barren rocky reefs.',
    distractors: [
      'Kelp biomass doubles immediately because urchins starve without otter predators.',
      'Urchin numbers collapse to zero while kelp spreads across inland mountain deserts.',
      'Removing an apex predator never alters herbivore abundance or primary producer cover.',
    ],
    rationale: 'Sea otters act as a keystone predator exerting top-down control: eliminating otters releases sea urchins from predation, triggering unchecked grazing that collapses three-dimensional kelp habitat and fish diversity.',
    wrongReasons: [
      'removing otter predation boosts—rather than starves—sea urchins, causing heavy grazing losses of kelp.',
      'urchins prosper without otters, and marine kelp cannot colonize dry terrestrial mountain slopes.',
      'trophic cascades show how losing a keystone predator ripples dramatically down through herbivores and producers.',
    ],
  },
  {
    unit: 1, topicId: '1.11', practiceId: 'SP2', cognitiveProcess: 'compare', difficulty: 'foundational',
    prompt: 'Why is a complex forest food web with multiple alternative prey pathways generally more resilient to a single insect blight than a simple three-link linear food chain?',
    answer: 'Omnivores and predators can switch among alternate prey, buffering against total collapse.',
    distractors: [
      'Complex food webs eliminate the second law of thermodynamics so zero energy leaves as heat.',
      'Insects cannot infect plants inside biodiverse forests with more than ten animal species.',
      'Simple linear food chains contain far more genetic and species redundancy than complex webs.',
    ],
    rationale: 'High species redundancy and branching feeding links give consumers dietary flexibility when one prey species declines, dampening population crashes compared with specialized linear chains.',
    wrongReasons: [
      'every food web—simple or complex—loses metabolic heat at every trophic transfer under thermodynamics.',
      'blights can still strike individual tree species in diverse forests, though surrounding species buffer ecosystem function.',
      'complex food webs—not simple three-link chains—provide functional redundancy and alternate energy channels.',
    ],
  },

  // ================= UNIT 2: THE LIVING WORLD: BIODIVERSITY (+10 items, 2.1-2.7) =================
  {
    unit: 2, topicId: '2.1', practiceId: 'SP1', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'Two forest plots each contain exactly 10 tree species (equal species richness). Plot A has 10% of each species, whereas Plot B is 91% one pine species and 1% each of the other nine. Which plot has higher biodiversity, and why?',
    answer: 'Plot A has higher biodiversity because it combines equal species richness with high species evenness.',
    distractors: [
      'Plot B has higher biodiversity because monoculture dominance maximizes ecological stability.',
      'Both plots have identical biodiversity indices because species richness is the sole metric.',
      'Plot B has higher genetic diversity because one pine species replaces nine distinct taxa.',
    ],
    rationale: 'Biodiversity indices (such as Shannon diversity) integrate both species richness (number of species) and species evenness (relative abundance); evenly balanced Plot A resists specialist pests far better than pine-dominated Plot B.',
    wrongReasons: [
      'heavy dominance by a single species lowers evenness and raises vulnerability to species-specific pests or blights.',
      'measuring species richness alone misses severe unevenness in population shares across the community.',
      'dominance by one species narrows community-level taxonomic and functional breadth relative to Plot A.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'SP1', cognitiveProcess: 'classify', difficulty: 'foundational',
    prompt: 'How do ecologists classify honeybee pollination of orchards and coastal mangrove buffering of hurricane storm surges within the four ecosystem-service categories?',
    answer: 'Regulating services that stabilize ecological processes and moderate natural hazards.',
    distractors: [
      'Provisioning services because both represent raw timber or fish harvested for retail sale.',
      'Cultural services because neither affects physical agricultural yields or shoreline flood height.',
      'Nonrenewable mineral services extracted strictly through subterranean open-pit mining.',
    ],
    rationale: 'The four ecosystem-service categories are provisioning (food, water, timber), regulating (pollination, flood control, climate/water purification), supporting (soil formation, photosynthesis), and cultural (recreation, spiritual value).',
    wrongReasons: [
      'provisioning covers tangible harvested goods like lumber or fruit, whereas pollination and flood attenuation regulate processes.',
      'pollination directly enables fruit yields and mangroves physically damp storm waves—far beyond purely recreational value.',
      'ecosystem services arise from living ecological systems rather than nonrenewable subterranean mineral extraction.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'SP7', cognitiveProcess: 'evaluate', difficulty: 'moderate',
    prompt: 'Why did New York City invest over $1 billion to protect forested Catskill watersheds rather than spending $8–10 billion to construct a giant chemical filtration plant?',
    answer: 'Intact watershed soils and wetlands supply natural water-purification regulating services far more cheaply.',
    distractors: [
      'Forested watersheds automatically desalinate ocean tides into freshwater without rainfall.',
      'Federal Clean Water rules prohibit large cities from owning mechanical water-treatment filters.',
      'Paving Catskill headwaters would have purified reservoir runoff faster than forest soils.',
    ],
    rationale: 'Preserving riparian buffers, wetlands, and forest soils harnessed regulating water-filtration ecosystem services—delivering clean drinking water at a fraction of engineered gray-infrastructure capital and operating costs.',
    wrongReasons: [
      'Catskill reservoirs capture inland freshwater precipitation rather than desalinating Atlantic seawater.',
      'many U.S. cities operate mechanical filtration plants; New York qualified for an EPA filtration waiver via watershed protection.',
      'paving headwaters increases polluted stormwater runoff and sediment loading rather than purifying drinking water.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'SP2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'Under MacArthur and Wilson’s Theory of Island Biogeography, which ocean island is predicted to maintain the highest equilibrium species richness?',
    answer: 'A large island situated close to the mainland source pool.',
    distractors: [
      'A tiny volcanic atoll situated thousands of kilometers from any continent.',
      'A small isolated island swept annually by complete lava resurfacing.',
      'A distant island with zero incoming wind, bird, or ocean-current dispersal.',
    ],
    rationale: 'Close proximity raises the immigration rate of colonizing species from the mainland, while large island area provides diverse habitats and bigger populations that lower local extinction rates—maximizing equilibrium richness.',
    wrongReasons: [
      'tiny, remote atolls experience both low colonization rates and high stochastic extinction rates.',
      'small size and frequent catastrophic lava disturbance sharply depress equilibrium species counts.',
      'zero dispersal cuts immigration to zero, preventing new species from offsetting local extinctions.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'SP7', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'How do conservation biologists apply island biogeography principles when designing protected nature reserves inside a fragmented agricultural landscape?',
    answer: 'They favor large connected reserves linked by wildlife corridors over tiny isolated fragments.',
    distractors: [
      'They slice one large forest into dozens of tiny highway-ringed squares to maximize edge exposure.',
      'They place reserves as far apart as possible so animals can never exchange genes between patches.',
      'They remove native buffer vegetation so invasive weeds colonize core habitat rapidly.',
    ],
    rationale: 'Habitat islands behave like oceanic islands: larger contiguous parks reduce edge effects and extinction risk, while wildlife corridors facilitate immigration and gene flow across otherwise hostile farmland or highways.',
    wrongReasons: [
      'fragmenting habitat into tiny highway-ringed patches multiplies edge disturbance and accelerates local extinction.',
      'isolating patches blocks dispersal and genetic rescue, worsening inbreeding depression in small populations.',
      'buffer zones protect sensitive interior habitat from invasive weeds, pesticides, and microclimate drying.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'SP2', cognitiveProcess: 'analyze', difficulty: 'foundational',
    prompt: 'Cold-water brook trout thrive between 10°C and 16°C, survive with reduced reproduction up to 20°C, and die above 24°C. How do ecologists describe the 16°C–20°C range on the trout’s tolerance curve?',
    answer: 'The zone of physiological stress where individuals survive but growth and reproduction decline.',
    distractors: [
      'The optimal range where metabolic efficiency and spawning success reach peak levels.',
      'The zone of intolerance where every single trout dies immediately upon exposure.',
      'A biogeochemical sink converting cold stream water into solid sedimentary limestone.',
    ],
    rationale: 'An ecological tolerance curve spans an optimal range, flanking zones of physiological stress (lowered fitness, stunted growth, reduced fecundity), and outer zones of intolerance where survival ceases.',
    wrongReasons: [
      'peak spawning and metabolic efficiency occur inside the 10°C–16°C optimal range rather than warm stressed water.',
      'lethal thermal intolerance begins above 24°C, whereas trout still persist—albeit stressed—between 16°C and 20°C.',
      'ecological tolerance curves plot organismal fitness against abiotic gradients rather than mineral rock formation.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'SP6', cognitiveProcess: 'calculate', difficulty: 'foundational',
    prompt: 'Following prolonged coastal drought and storm erosion, a tidal marsh contracts from 480 hectares to 360 hectares over twenty years. What is the percent change in marsh area?',
    answer: '-25 percent (a 25 percent net decline in marsh area).',
    distractors: [
      '-33 percent (a one-third net decline in marsh area).',
      '-120 percent (a complete loss exceeding original area).',
      '+25 percent (a net expansion of coastal marsh area).',
    ],
    rationale: 'Percent change equals ((new - original) / original) × 100 = ((360 - 480) / 480) × 100 = (-120 / 480) × 100 = -25 percent.',
    wrongReasons: [
      '-33 percent divides the 120-hectare loss by the final 360-hectare size instead of the original 480 hectares.',
      '-120 percent reports raw hectares lost rather than scaling the change relative to starting marsh acreage.',
      '+25 percent reverses the sign even though marsh acreage shrank from 480 down to 360 hectares.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'SP1', cognitiveProcess: 'distinguish', difficulty: 'moderate',
    prompt: 'How do ecologists categorize a seasonal spring snowmelt flood, a multi-year ENSO drought, and an asteroid impact on the timescale of natural ecosystem disruptions?',
    answer: 'Periodic (annual cycle), episodic (irregular recurring event), and random/catastrophic, respectively.',
    distractors: [
      'All three occur strictly every twelve months on an identical astronomical calendar.',
      'Periodic asteroid impacts, episodic daily tides, and random seasonal spring snowmelts.',
      'Purely anthropogenic industrial disasters with zero natural geological or climatic drivers.',
    ],
    rationale: 'Natural disturbances span periodic cycles (tides, seasonal snowmelt), episodic irregular events (ENSO droughts, hurricanes, wildfires), and random rare catastrophes (volcanic eruptions, asteroid impacts).',
    wrongReasons: [
      'ENSO cycles recur irregularly every 2–7 years and major asteroid impacts occur randomly across millions of years.',
      'this scrambles the timescales: spring snowmelt is periodic, whereas asteroid impacts are rare random catastrophes.',
      'snowmelt, ENSO variability, and bolide impacts are natural Earth-system disturbances independent of industrial factories.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'SP1', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'Why does a large population with high standing genetic diversity adapt more effectively to sudden warming or a novel pathogen than a tiny bottlenecked population?',
    answer: 'Greater allelic variety increases the odds some individuals carry beneficial heritable traits.',
    distractors: [
      'Individual animals consciously rewrite their own DNA overnight whenever temperatures rise.',
      'Bottlenecked populations mutate ten thousand times faster without experiencing inbreeding.',
      'Natural selection acts strictly on learned behavior and never depends on heritable alleles.',
    ],
    rationale: 'Natural selection acts on preexisting heritable variation within a population: wider genetic diversity boosts the likelihood that resistant or heat-tolerant alleles survive and spread across generations.',
    wrongReasons: [
      'individuals cannot willfully alter their own DNA sequences in response to environmental stress.',
      'severe population bottlenecks strip away rare alleles and elevate inbreeding depression rather than aiding adaptation.',
      'evolutionary adaptation requires heritable genetic variation transmitted from surviving parents to offspring.',
    ],
  },
  {
    unit: 2, topicId: '2.7', practiceId: 'SP1', cognitiveProcess: 'compare', difficulty: 'foundational',
    prompt: 'Why does secondary succession after a forest wildfire or abandoned pasture proceed much faster than primary succession on newly cooled basalt lava?',
    answer: 'Intact soil, microbial communities, and buried seed banks remain in place after disturbance.',
    distractors: [
      'Newly cooled basalt lava already contains thick fertile loam and mature oak roots.',
      'Wildfires permanently sterilize Earth’s atmosphere so pioneer lichens can never colonize.',
      'Secondary succession skips grasses and shrubs to sprout 100-year-old redwoods in one week.',
    ],
    rationale: 'Primary succession must first weather bare rock into soil via lichens and mosses over centuries, whereas secondary succession starts on preexisting organic soil with dormant seeds and mycorrhizal fungi.',
    wrongReasons: [
      'fresh volcanic lava consists of barren mineral rock devoid of topsoil, humus, or established tree roots.',
      'forest fires leave ash-enriched mineral soils that pioneer herbs and fire-adapted pines colonize rapidly.',
      'secondary succession still progresses through grasses, shrubs, and fast-growing pioneer trees over decades.',
    ],
  },

  // ================= UNIT 3: POPULATIONS (+12 items, 3.1-3.9) =================
  {
    unit: 3, topicId: '3.1', practiceId: 'SP1', cognitiveProcess: 'compare', difficulty: 'foundational',
    prompt: 'Compare the extinction vulnerability of a broad generalist (such as the raccoon) with a narrow specialist (such as the giant panda) when human land use fragments forests.',
    answer: 'Specialists face higher risk because narrow diets and habitats leave few fallback options.',
    distractors: [
      'Generalists go extinct first because eating varied foods prevents surviving near suburban edges.',
      'Specialists thrive better in paved cities because they require strictly one rare bamboo species.',
      'Diet breadth and habitat flexibility have zero influence on species persistence under disturbance.',
    ],
    rationale: 'Generalist species tolerate wide temperature, habitat, and dietary ranges—thriving in disturbed edges—whereas specialists depend on narrow ecological niches easily disrupted by deforestation or climate change.',
    wrongReasons: [
      'dietary and habitat flexibility actually helps generalists like raccoons and coyotes expand into human-modified landscapes.',
      'dependence on a single rare food source makes specialists highly vulnerable when habitat shrinks or shifts.',
      'ecological niche width is one of the strongest predictors of resilience versus extinction risk under disturbance.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'SP1', cognitiveProcess: 'compare', difficulty: 'moderate',
    prompt: 'Why do K-selected species (such as elephants and whales) recover far more slowly from overharvesting than r-selected species (such as mosquitoes or dandelions)?',
    answer: 'Late sexual maturity, few offspring per birth, and long parental care cap annual growth rate.',
    distractors: [
      'K-selected mammals lay thousands of unguarded eggs every summer across temporary puddles.',
      'r-selected weeds require twenty years of maternal nursing before producing a single seed.',
      'K-selected species lack carrying-capacity limits and double every seventy-two hours.',
    ],
    rationale: 'K-selected organisms invest heavily in a small number of slow-maturing young near carrying capacity (K), yielding low intrinsic growth rates (r) that make recovery from poaching or bycatch agonizingly slow.',
    wrongReasons: [
      'producing thousands of unguarded offspring rapidly is the defining life-history trait of r-selected species.',
      'extended maternal care and delayed maturity characterize K-selected mammals rather than fast-reproducing weeds.',
      'rapid exponential doubling characterizes r-selected opportunist pests rather than slow-growing K-selected megafauna.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'SP2', cognitiveProcess: 'analyze', difficulty: 'foundational',
    prompt: 'Sea turtles lay hundreds of eggs on beaches, most hatchlings are eaten within days, yet the few turtles reaching adulthood live for decades. Which survivorship curve does this pattern represent?',
    answer: 'Type III survivorship—steep early mortality followed by high survival among mature adults.',
    distractors: [
      'Type I survivorship—high juvenile survival with mortality concentrated strictly in old age.',
      'Type II survivorship—identical constant death probability across every single year of life.',
      'Zero survivorship—complete extinction of every cohort before reaching reproductive maturity.',
    ],
    rationale: 'Type III curves plunge sharply during vulnerable larval or hatchling stages and flatten out once survivors grow large enough to evade most predators—typical of oysters, marine fish, and sea turtles.',
    wrongReasons: [
      'Type I curves (like humans and elephants) reflect intensive parental care and low infant mortality.',
      'Type II curves (like many songbirds and squirrels) form a straight diagonal line on a log-survival plot.',
      'sufficient sea turtles reach adulthood to sustain populations unless human poaching or bycatch disrupts adult survival.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'SP6', cognitiveProcess: 'calculate', difficulty: 'moderate',
    prompt: 'A restored elk herd has an intrinsic per-capita growth rate r = 0.25/yr and habitat carrying capacity K = 2,000 elk. At a current population of N = 400 elk, what is the logistic growth rate (dN/dt)?',
    answer: '80 elk added per year under logistic growth.',
    distractors: [
      '100 elk added per year under logistic growth.',
      '20 elk added per year under logistic growth.',
      '400 elk added per year under logistic growth.',
    ],
    rationale: 'Using dN/dt = rN(1 - N/K): dN/dt = 0.25 × 400 × (1 - 400/2,000) = 100 × (1 - 0.20) = 100 × 0.80 = 80 elk per year.',
    wrongReasons: [
      '100 elk/yr computes unconstrained exponential growth (rN) while omitting the density-dependent braking term (1 - N/K).',
      '20 elk/yr multiplies by N/K (0.20) instead of remaining unused capacity (1 - N/K = 0.80).',
      '400 elk/yr restates the current herd size rather than the annual net increment dN/dt.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'SP2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'When an introduced reindeer herd on an Arctic island grows far above carrying capacity (overshoot) and strips slow-growing winter lichens, what typically happens next to both population and K?',
    answer: 'Starvation triggers a sharp population dieback and degraded forage lowers future carrying capacity.',
    distractors: [
      'Reindeer numbers stabilize permanently above K without any drop in lichen cover.',
      'Carrying capacity triples immediately as overgrazing creates richer permafrost soils.',
      'Every density-dependent limiting factor disappears once a herd exceeds carrying capacity.',
    ],
    rationale: 'Overshooting carrying capacity exhausts food reserves, causing a steep crash (dieback); if overgrazing damages slow-regenerating vegetation or soil, the habitat’s sustainable carrying capacity K drops below its original level.',
    wrongReasons: [
      'populations cannot persist indefinitely above carrying capacity once essential forage stocks are depleted.',
      'severe overgrazing strips slow-growing tundra lichens and degrades—rather than enriches—habitat capacity.',
      'food scarcity and disease intensify sharply as density-dependent limits above carrying capacity.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'SP6', cognitiveProcess: 'calculate', difficulty: 'challenge',
    prompt: 'A coastal fishery follows logistic growth with r = 0.30/yr and carrying capacity K = 1,200 metric tons. At what stock biomass is maximum sustainable yield (MSY) achieved, and what annual growth rate occurs there?',
    answer: 'At N = 600 metric tons (K/2), generating 90 metric tons per year.',
    distractors: [
      'At N = 1,200 metric tons (K), generating 360 metric tons per year.',
      'At N = 300 metric tons (K/4), generating 180 metric tons per year.',
      'At N = 600 metric tons (K/2), generating 180 metric tons per year.',
    ],
    rationale: 'Logistic growth peaks at N = K/2 = 600 metric tons, where dN/dt = r(K/2)(1 - 0.5) = 0.30 × 600 × 0.50 = 90 metric tons/yr—the theoretical maximum sustainable annual harvest.',
    wrongReasons: [
      'at N = K (1,200 tons), crowding pushes (1 - N/K) to zero so net annual population growth falls to zero.',
      'at N = 300 tons, dN/dt equals 0.30 × 300 × 0.75 = 67.5 tons/yr—below both the 90-ton peak and 180 tons.',
      '180 tons/yr omits the (1 - N/K) = 0.50 logistic braking factor at K/2.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'SP2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'Long-term boreal trapping records show Canada lynx numbers rising and crashing roughly one to two years after snowshoe hare peaks and crashes. What ecological dynamic drives this lagged cycle?',
    answer: 'Tight predator-prey coupling and hare food depletion create recurring delayed oscillations.',
    distractors: [
      'Lynx migrate to Antarctica every odd year while hares hibernate underground for decades.',
      'Atmospheric oxygen swings drop to zero every decade across Canadian spruce forests.',
      'Predator populations always peak ten years before their primary herbivore prey increases.',
    ],
    rationale: 'Abundant hares boost lynx reproduction after a biological lag; high lynx predation combined with winter twig overbrowsing then crashes hare numbers, starving lynx shortly afterward and resetting the cycle.',
    wrongReasons: [
      'both lynx and snowshoe hares remain year-round boreal forest residents rather than migrating to Antarctica.',
      'boreal atmospheric oxygen remains steady near 21 percent and does not drive ten-year mammal population cycles.',
      'predator abundance lags behind—rather than precedes—peaks in their primary prey population.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'SP2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'Even if a rapidly growing country with a very broad-based age-structure pyramid drops immediately to replacement fertility (2.1 children/woman), why will its total population still grow for several decades?',
    answer: 'Population momentum—huge youth cohorts entering childbearing age keep births above deaths.',
    distractors: [
      'Crude death rates automatically fall to zero for fifty years whenever fertility reaches 2.1.',
      'Replacement fertility forces every family to have at least six surviving children.',
      'Age-structure diagrams reverse instantly so elderly cohorts outnumber teenagers overnight.',
    ],
    rationale: 'Population momentum occurs because large numbers of children already born move into reproductive years over the next 20–40 years, producing more total births than deaths even at replacement fertility.',
    wrongReasons: [
      'mortality never falls to zero; births exceed deaths purely because reproductive-age cohorts are disproportionately large.',
      'replacement-level fertility averages roughly 2.1 children per woman—not six children per household.',
      'age-structure shifts unfold gradually over decades as existing birth cohorts age upward through the pyramid.',
    ],
  },
  {
    unit: 3, topicId: '3.7', practiceId: 'SP5', cognitiveProcess: 'explain', difficulty: 'foundational',
    prompt: 'Why is global replacement-level fertility slightly higher than 2.0 children per woman (roughly 2.1 in developed nations and higher where child mortality is elevated)?',
    answer: 'Some children die before reproductive age and slightly more boys than girls are born.',
    distractors: [
      'Half of all human births produce twins that are excluded from national demographic surveys.',
      'Replacement fertility counts strictly male offspring while omitting daughters from censuses.',
      'Modern medical care requires three births per couple to replace one retiring parent.',
    ],
    rationale: 'To replace two parents across generations, average births must exceed 2.0 slightly to offset pre-reproductive mortality and the natural ~105:100 male-to-female birth ratio.',
    wrongReasons: [
      'twins account for a small fraction of births and are counted normally in demographic fertility statistics.',
      'replacement-level fertility specifically measures whether each woman produces one surviving daughter on average.',
      'where child survival is high, 2.1—not 3.0—births per woman suffices for long-run generational replacement.',
    ],
  },
  {
    unit: 3, topicId: '3.8', practiceId: 'SP6', cognitiveProcess: 'calculate', difficulty: 'foundational',
    prompt: 'A country’s human population is growing at a steady rate of 1.75 percent per year. Using the Rule of 70, how many years will it take for the population to double?',
    answer: '40 years to double at 1.75 percent annual growth.',
    distractors: [
      '25 years to double at 1.75 percent annual growth.',
      '70 years to double at 1.75 percent annual growth.',
      '122.5 years to double at 1.75 percent annual growth.',
    ],
    rationale: 'Applying the Rule of 70: doubling time = 70 / r(%) = 70 / 1.75 = 40 years (assuming growth rate remains constant).',
    wrongReasons: [
      '25 years corresponds to a substantially faster 2.8 percent annual growth rate (70 / 2.8) rather than 1.75 percent.',
      '70 years corresponds to a slower 1.0 percent annual growth rate rather than 1.75 percent.',
      '122.5 years multiplies 70 by 1.75 instead of dividing 70 by the annual percentage growth rate.',
    ],
  },
  {
    unit: 3, topicId: '3.8', practiceId: 'SP6', cognitiveProcess: 'calculate', difficulty: 'moderate',
    prompt: 'A nation records a crude birth rate (CBR) of 22 per 1,000, a crude death rate (CDR) of 8 per 1,000, and zero net migration. What are its annual natural growth rate (%) and Rule-of-70 doubling time?',
    answer: '1.4 percent annual growth and a 50-year doubling time.',
    distractors: [
      '14.0 percent annual growth and a 5-year doubling time.',
      '3.0 percent annual growth and a 23.3-year doubling time.',
      '0.8 percent annual growth and an 87.5-year doubling time.',
    ],
    rationale: 'Natural growth rate (%) = (CBR - CDR) / 10 = (22 - 8) / 10 = 1.4 percent; applying the Rule of 70 gives 70 / 1.4 = 50 years to double.',
    wrongReasons: [
      '14.0 percent forgets to divide per-1,000 rates by 10 to convert into a percentage before computing doubling time.',
      '3.0 percent adds CBR and CDR ((22 + 8) / 10) instead of subtracting deaths from births.',
      '0.8 percent uses only the crude death rate percentage rather than the net difference between births and deaths.',
    ],
  },
  {
    unit: 3, topicId: '3.9', practiceId: 'SP2', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'Why does total population grow most rapidly during Stage 2 (transitional) of the Demographic Transition Model even though birth rates have not risen above Stage 1?',
    answer: 'Sanitation, clean water, and medicine slash death rates sharply while birth rates stay high.',
    distractors: [
      'Death rates climb sharply above birth rates due to collapsing urban sewer networks.',
      'Industrialization immediately pushes birth rates down to zero within five years.',
      'Net emigration removes half the working-age population every single decade.',
    ],
    rationale: 'In Stage 2, public health improvements rapidly lower infant and infectious mortality while cultural norms and agrarian labor incentives keep birth rates high—opening a wide gap (CBR >> CDR) that drives rapid growth.',
    wrongReasons: [
      'if death rates rose above birth rates, total population would shrink rather than expand rapidly.',
      'birth rates decline noticeably later in Stage 3 after urbanization and expanded women’s schooling take hold.',
      'heavy net emigration would slow population growth rather than driving Stage 2’s characteristic expansion.',
    ],
  },

  // ================= UNIT 4: EARTH SYSTEMS AND RESOURCES (+12 items, 4.1-4.9) =================
  {
    unit: 4, topicId: '4.1', practiceId: 'SP1', cognitiveProcess: 'apply', difficulty: 'foundational',
    prompt: 'Along the western coast of South America, dense oceanic Nazca crust dives beneath lighter continental South American crust, forming the Peru-Chile Trench and Andes volcanoes. Which plate boundary operates here?',
    answer: 'An oceanic-continental convergent subduction boundary.',
    distractors: [
      'A divergent mid-ocean ridge creating brand-new basalt seafloor.',
      'A transform fault sliding two continental blocks horizontally with zero volcanism.',
      'An intraplate hotspot completely unrelated to tectonic plate edges.',
    ],
    rationale: 'When denser basaltic oceanic crust collides with buoyant granitic continental crust, subduction forms deep ocean trenches, powerful megathrust earthquakes, and continental volcanic arcs such as the Andes.',
    wrongReasons: [
      'divergent seafloor spreading pulls plates apart to form mid-ocean ridges rather than deep subduction trenches.',
      'transform faults like the San Andreas generate shallow earthquakes horizontally without subduction volcanoes.',
      'the Andes trace the active Nazca–South American plate edge rather than an isolated mid-plate mantle plume.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'SP1', cognitiveProcess: 'sequence', difficulty: 'foundational',
    prompt: 'Moving vertically downward from leaf litter on a temperate forest floor to solid unweathered rock, which soil-horizon order do soil scientists observe?',
    answer: 'O (organic litter), A (topsoil), E/B (eluviated/subsoil), C (weathered parent rock), R (bedrock).',
    distractors: [
      'R (bedrock at surface), C (parent rock), B (subsoil), A (topsoil), O (deep organic litter).',
      'A (topsoil), O (litter beneath topsoil), R (bedrock above clay), B (subsoil), C (humus).',
      'B (subsoil), O (humus), R (solid granite), E (leached silt), A (deepest mineral layer).',
    ],
    rationale: 'Soils develop from the surface downward as organic matter accumulates (O), mixes with weathered minerals (A), leaches clays/minerals into subsoil (E/B), grades into fractured parent material (C), and rests on bedrock (R).',
    wrongReasons: [
      'this inverts the profile completely, placing unweathered bedrock at the forest surface and leaf litter deepest.',
      'organic leaf litter (O) rests directly atop topsoil (A), and solid bedrock (R) always forms the basal horizon.',
      'subsoil (B) lies beneath topsoil (A), and bedrock (R) lies at the very bottom beneath weathered C-horizon fragments.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'SP6', cognitiveProcess: 'calculate', difficulty: 'foundational',
    prompt: 'A laboratory sieve-and-settling test of a farm’s topsoil measures 45% sand and 35% silt by mineral mass. What percentage of the mineral fraction is clay, and which general texture class fits best?',
    answer: '20 percent clay, placing the soil squarely in balanced agricultural loam.',
    distractors: [
      '10 percent clay, classifying the sample as pure coarse beach sand.',
      '40 percent clay, classifying the sample as heavy impermeable clay.',
      '80 percent clay, classifying the sample as solid unweathered bedrock.',
    ],
    rationale: 'Soil mineral fractions sum to 100%: 100% - (45% sand + 35% silt) = 20% clay—the classic ~40/40/20 loam zone prized for balancing water retention, drainage, aeration, and nutrient-holding capacity.',
    wrongReasons: [
      '10 percent clay yields a total of only 90 percent instead of the required 100 percent mineral sum.',
      '40 percent clay would push total mineral shares to 120 percent, violating mass balance.',
      '80 percent equals the combined share of sand plus silt (45% + 35%) rather than the remaining clay fraction.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'SP4', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'Compare the permeability and water-holding capacity of a coarse sandy soil versus a fine-grained clay soil in an experimental percolation column.',
    answer: 'Sand drains rapidly (high permeability, low retention); clay holds water tightly (low permeability, high retention).',
    distractors: [
      'Clay drains water ten times faster than coarse sand while holding zero capillary moisture.',
      'Sand and clay have identical pore diameters and identical water-infiltration rates.',
      'Coarse sand blocks rainwater completely, creating permanent standing puddles atop beach dunes.',
    ],
    rationale: 'Large mineral grains in sand form wide connected pores that drain swiftly yet dry quickly, whereas microscopic clay platelets have huge surface area and tiny pores that impede drainage while retaining water and cations.',
    wrongReasons: [
      'microscopic clay pores restrict percolation strongly while binding water films tightly—opposite rapid sand drainage.',
      'particle size differs by orders of magnitude between sand (0.05–2 mm) and clay (<0.002 mm), driving huge drainage contrasts.',
      'coarse beach sand is highly permeable, letting rainwater infiltrate swiftly rather than pooling on dunes.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'SP1', cognitiveProcess: 'compare', difficulty: 'moderate',
    prompt: 'Moving above the stratosphere into Earth’s upper atmosphere, how do temperature trends and physical phenomena contrast between the mesosphere and the overlying thermosphere?',
    answer: 'The mesosphere cools to Earth’s coldest layer (burning meteors); the thermosphere warms absorbing solar X-rays.',
    distractors: [
      'The mesosphere hosts daily rainstorms while the thermosphere freezes below -200°C permanently.',
      'Dense liquid oceans circulate inside the mesosphere while ozone layers sit strictly in the exosphere.',
      'Both upper layers maintain identical sea-level barometric pressure and uniform 20°C temperatures.',
    ],
    rationale: 'Lacking ozone UV absorption, the mesosphere drops below -90°C (where incoming meteors vaporize), whereas sparse oxygen/nitrogen molecules in the thermosphere absorb high-energy solar UV/X-rays, creating high kinetic temperatures and polar auroras.',
    wrongReasons: [
      'liquid rainstorms remain confined to the lowest troposphere, and the thermosphere reaches very high kinetic temperatures.',
      'Earth’s ozone layer resides in the stratosphere rather than the exosphere, and upper atmospheric air is extremely thin.',
      'atmospheric air pressure falls exponentially with altitude, making upper layers millions of times thinner than sea-level air.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'SP2', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'How do Hadley convection cells and the Coriolis effect together produce the subtropical desert belts near 30°N and 30°S latitude and the prevailing easterly trade winds?',
    answer: 'Sinking dry air warms near 30° latitude while Earth’s rotation deflects surface return winds westward.',
    distractors: [
      'Rising wet air at 30° latitude dumps monsoon rain while Earth’s rotation halts wind movement.',
      'Polar ice sheets push cold air straight southward along exact meridians with zero deflection.',
      'Equatorial ocean tides pull dry desert air vertically downward into the Amazon basin.',
    ],
    rationale: 'Intense equatorial heating lifts moist air that rains out near 0° latitude; dry upper air flows poleward and descends near 30°N/30°S (suppressing clouds and forming deserts), while Coriolis deflection turns equatorward return winds into easterlies.',
    wrongReasons: [
      'rising moist air drives equatorial rainforests near 0° latitude, whereas descending dry air creates arid belts near 30°.',
      'Earth’s rotation deflects moving air rightward in the Northern Hemisphere and leftward in the Southern Hemisphere.',
      'equatorial zones feature rising low-pressure air and abundant rainfall—not sinking dry desert air.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'SP6', cognitiveProcess: 'calculate', difficulty: 'moderate',
    prompt: 'An urban watershed contains 500,000 m² of impervious roofs and pavement. During a sudden cloudburst dropping 0.04 meters (4 cm) of rain with 100% runoff off impervious surfaces, how much stormwater volume enters storm drains?',
    answer: '20,000 cubic meters of stormwater runoff.',
    distractors: [
      '200,000 cubic meters of stormwater runoff.',
      '2,000 cubic meters of stormwater runoff.',
      '500,000 cubic meters of stormwater runoff.',
    ],
    rationale: 'Multiplying impervious catchment area by rainfall depth in consistent meters gives volume: 500,000 m² × 0.04 m = 20,000 m³ of rapid runoff requiring retention ponds or permeable pavement.',
    wrongReasons: [
      '200,000 m³ multiplies by 0.4 meters (40 cm) instead of the 0.04-meter (4 cm) storm depth.',
      '2,000 m³ misplaces the decimal point tenfold downward during the area-by-depth multiplication.',
      '500,000 m³ assumes an entire 1.0-meter wall of rain rather than a 4-centimeter storm.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'SP2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'In comparing two adjacent watersheds receiving identical rainfall, Watershed X has steep bedrock slopes and sparse vegetation while Watershed Y has gentle forested soils. How will their stream hydrographs differ?',
    answer: 'Watershed X shows a sharper, earlier peak discharge; Watershed Y shows a lower, broader peak.',
    distractors: [
      'Watershed Y floods twice as violently because tree roots repel rainwater off gentle soil.',
      'Watershed X retains all storm water underground for months with zero stream rise.',
      'Slope gradient and plant cover have zero measurable effect on stream discharge timing.',
    ],
    rationale: 'Steep, barren terrain speeds overland flow straight into channels (producing flashy flood peaks), whereas gentle slopes, leaf interception, and porous forest soil slow runoff and sustain steady baseflow.',
    wrongReasons: [
      'forest canopies intercept droplets and root channels boost soil infiltration, damping flood peaks rather than amplifying them.',
      'steep bare rock offers minimal infiltration capacity, rushing water swiftly into streams as flash runoff.',
      'watershed slope, soil permeability, and vegetation cover are the primary physical controls of hydrograph shape.',
    ],
  },
  {
    unit: 4, topicId: '4.7', practiceId: 'SP1', cognitiveProcess: 'explain', difficulty: 'foundational',
    prompt: 'Why does the Northern Hemisphere experience summer in June even though Earth is slightly farther from the Sun (aphelion) in early July?',
    answer: 'Earth’s 23.5° axial tilt aims the Northern Hemisphere toward the Sun, raising sun angle and day length.',
    distractors: [
      'Earth stops rotating on its axis each June so sunlight focuses strictly on Europe.',
      'The Sun doubles its nuclear fusion output every Northern Hemisphere summer month.',
      'Earth’s orbital distance shrinks by fifty percent every June before stretching back in December.',
    ],
    rationale: 'Seasons stem from Earth’s 23.5° axial tilt—not orbital distance: when the Northern Hemisphere tilts sunward, solar rays strike more directly (higher insolation per m²) across longer daylight hours.',
    wrongReasons: [
      'Earth rotates steadily every 24 hours year-round, producing daily day-night cycles across all longitudes.',
      'solar output stays nearly constant across seasons; opposite hemispheres experience winter while the North has summer.',
      'Earth’s nearly circular orbit varies by only ~3% in distance and actually reaches closest approach (perihelion) in January.',
    ],
  },
  {
    unit: 4, topicId: '4.8', practiceId: 'SP2', cognitiveProcess: 'analyze', difficulty: 'foundational',
    prompt: 'As moist Pacific air rises up the western (windward) slope of the Cascade Mountains and descends the eastern (leeward) slope, why is western Washington rainforest while eastern Washington is semi-arid?',
    answer: 'Orographic uplift cools and condenses rain on the windward slope; descending dry air warms in the rain shadow.',
    distractors: [
      'Mountains pull ocean currents inland strictly across eastern deserts while blocking western rain.',
      'Descending leeward air cools below freezing and dumps heavier precipitation than windward slopes.',
      'Rain shadows occur solely at the Equator where prevailing winds never cross mountain chains.',
    ],
    rationale: 'Forced upward over mountains, moist air expands and cools adiabatically, condensing rain on the windward flank; stripped of moisture, air warms adiabatically while descending the leeward side, creating an arid rain shadow.',
    wrongReasons: [
      'marine ocean moisture arrives from the Pacific onto western windward slopes rather than crossing mountains into eastern deserts.',
      'sinking air compresses and warms adiabatically, raising moisture capacity and suppressing rainfall on leeward slopes.',
      'rain-shadow deserts occur across mid-latitude ranges worldwide (Cascades, Sierra Nevada, Andes, Himalayas).',
    ],
  },
  {
    unit: 4, topicId: '4.9', practiceId: 'SP2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'During a strong El Niño event, trade winds weaken across the equatorial Pacific and warm surface water pools off Peru. How does this shift impact Peruvian coastal fisheries and western Pacific rainfall?',
    answer: 'Suppressed upwelling collapses Peruvian anchovies while drought hits Indonesia and Australia.',
    distractors: [
      'Cold nutrient upwelling doubles off Peru while torrential monsoons flood eastern Australia.',
      'Equatorial trade winds triple in speed, pushing warm water tightly against New Guinea.',
      'El Niño reverses Earth’s axial tilt so South America enters permanent arctic winter.',
    ],
    rationale: 'Warm surface water deepens the thermocline off South America, halting nutrient-rich cold upwelling that feeds phytoplankton and anchovies, while shifting tropical convection eastward dries out Indonesia and Australia.',
    wrongReasons: [
      'strong upwelling off Peru and heavy Australian rainfall characterize La Niña—the opposite phase of ENSO.',
      'intensified easterly trade winds piling warm water westward define La Niña rather than El Niño.',
      'ENSO is a coupled ocean-atmosphere oscillation inside the tropical Pacific unrelated to Earth’s axial tilt.',
    ],
  },
  {
    unit: 4, topicId: '4.9', practiceId: 'SP2', cognitiveProcess: 'compare', difficulty: 'moderate',
    prompt: 'How do La Niña conditions differ from El Niño conditions in the eastern tropical Pacific Ocean off South America?',
    answer: 'Stronger trade winds boost cold upwelling off Peru and cool eastern Pacific surface waters.',
    distractors: [
      'Trade winds collapse completely so eastern Pacific waters warm by 4°C above average.',
      'Upwelling halts entirely while heavy coastal flooding deluges Peru’s Atacama Desert.',
      'La Niña eliminates all temperature differences between the western and eastern Pacific.',
    ],
    rationale: 'La Niña amplifies normal Walker circulation: stronger easterlies push warm surface water far westward, shoaling the eastern thermocline to strengthen cold, nutrient-laden upwelling and productive fisheries off Peru.',
    wrongReasons: [
      'weakened trade winds and warm eastern Pacific anomalies are the defining signature of El Niño, not La Niña.',
      'suppressed upwelling and heavy Peruvian coastal rains characterize El Niño episodes rather than La Niña.',
      'La Niña sharpens—rather than erases—the east-to-west sea-surface temperature gradient across the Pacific.',
    ],
  },

  // ================= UNIT 5: LAND AND WATER USE (+19 items, 5.1-5.17) =================
  {
    unit: 5, topicId: '5.1', practiceId: 'SP7', cognitiveProcess: 'apply', difficulty: 'foundational',
    prompt: 'Unregulated open-access fishing boats exhaust an offshore cod stock because each captain profits privately from catching extra fish while sharing depletion losses with everyone. Which solution best resolves this Tragedy of the Commons?',
    answer: 'Enforcing science-based catch quotas, licensing, or community co-management with monitoring.',
    distractors: [
      'Paying government fuel subsidies so twice as many unrestricted trawlers fish year-round.',
      'Removing all harvest reporting rules so captains fish without knowing stock size.',
      'Assuming voluntary unmonitored goodwill always prevents depletion in open-access fisheries.',
    ],
    rationale: 'Preventing commons depletion requires aligning private incentives with sustainable yield through enforceable harvest limits (catch shares/quotas), regulated access, or Elinor Ostrom-style local cooperative governance.',
    wrongReasons: [
      'subsidizing excess fleet capacity accelerates overfishing and worsens commons collapse.',
      'eliminating catch monitoring removes the scientific feedback required to cap harvests below MSY.',
      'when rivals can freely capture unharvested fish, unmonitored open access routinely drives competitive overexploitation.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'SP2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'Beyond losing timber shade and wildlife corridors, how does clearcutting a steep forested watershed immediately affect adjacent trout streams?',
    answer: 'Soil erosion spikes stream turbidity and removed shade raises water temperature, lowering dissolved oxygen.',
    distractors: [
      'Stream temperatures drop sharply because exposed dark soil reflects 100% of solar heat.',
      'Dissolved oxygen triples as eroded silt blankets gravel spawning beds completely.',
      'Clearcutting halts rainwater runoff permanently, drying out every downstream estuary.',
    ],
    rationale: 'Removing tree roots destabilizes slopes, washing fine sediment into gravel spawning beds, while removing riparian canopy exposes streams to direct solar heating—reducing cold-water dissolved oxygen capacity.',
    wrongReasons: [
      'removing overhanging riparian trees exposes stream surfaces to direct sunlight, warming—not cooling—stream water.',
      'warmer water holds less dissolved oxygen, and suspended sediment clogs fish gills and smothers eggs.',
      'loss of tree interception and transpiration actually increases rapid storm runoff and stream flooding.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'SP3', cognitiveProcess: 'evaluate', difficulty: 'moderate',
    prompt: 'How did the twentieth-century Green Revolution raise global cereal production dramatically, and which environmental externality accompanied its mechanization and monoculture?',
    answer: 'Hybrids, fertilizers, and irrigation lifted yields while raising fossil use and runoff.',
    distractors: [
      'Replacing all tractors with hand hoes doubled wheat harvests while ending fertilizer use.',
      'Planting fifty diverse heirloom species per acre eliminated groundwater pumping completely.',
      'Green Revolution farms operated strictly without synthetic nitrogen or fossil fuels.',
    ],
    rationale: 'Dwarf high-yield hybrids paired with Haber-Bosch nitrogen fertilizers, pesticides, and diesel machinery multiplied grain calories per hectare—yet heightened reliance on fossil fuels, groundwater extraction, and chemical runoff.',
    wrongReasons: [
      'mechanized tractors, combines, and synthetic agrochemicals—not hand hoes—drove Green Revolution yield jumps.',
      'Green Revolution systems favored uniform high-yield monocultures requiring reliable irrigation rather than polycultures.',
      'synthetic nitrogen fertilizer manufacturing and farm machinery depended heavily on natural gas and diesel energy.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'SP1', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'Why does intensive annual moldboard tilling across dry flat plains accelerate soil degradation compared with no-till farming?',
    answer: 'Tilling breaks root structure, exposes bare topsoil to wind/water erosion, and oxidizes soil carbon.',
    distractors: [
      'Tilling permanently fuses sand grains into solid nutrient-rich basalt bedrock.',
      'No-till farming requires burning all crop residue so soil stays bare all winter.',
      'Deep plowing traps twice as much atmospheric carbon inside topsoil as undisturbed roots.',
    ],
    rationale: 'Repeated plowing shatters soil aggregates, strips protective plant mulch, accelerates wind and sheet erosion, and exposes buried organic humus to microbial oxidation—releasing CO2 and lowering fertility.',
    wrongReasons: [
      'tillage loosens and pulverizes topsoil aggregates rather than fusing them into solid rock.',
      'no-till agriculture explicitly leaves prior crop stalks and mulch on the surface to shield soil from erosion.',
      'disturbing soil accelerates organic carbon oxidation to CO2, whereas no-till retains substantially more soil carbon.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'SP6', cognitiveProcess: 'calculate', difficulty: 'moderate',
    prompt: 'An orchard’s crop roots need 9,000 m³ of absorbed water per season. Flood irrigation delivers water at 50% efficiency, whereas drip irrigation operates at 90% efficiency. How much total irrigation water does switching to drip save?',
    answer: '8,000 cubic meters of water saved per season.',
    distractors: [
      '4,000 cubic meters of water saved per season.',
      '10,000 cubic meters of water saved per season.',
      '3,600 cubic meters of water saved per season.',
    ],
    rationale: 'Required withdrawal = crop need / efficiency: flood needs 9,000 / 0.50 = 18,000 m³, while drip needs 9,000 / 0.90 = 10,000 m³, saving 18,000 - 10,000 = 8,000 m³ of water.',
    wrongReasons: [
      '4,000 m³ miscalculates flood withdrawal or uses a 40% straight subtraction on 10,000 m³.',
      '10,000 m³ equals the total water still applied by drip irrigation rather than the volume saved.',
      '3,600 m³ multiplies 9,000 m³ by (0.90 - 0.50) instead of dividing required root water by each system’s efficiency.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'SP7', cognitiveProcess: 'compare', difficulty: 'foundational',
    prompt: 'Although drip irrigation achieves ~90–95% water efficiency and curbs soil salinization, why do many low-income smallholder farms still rely on furrow or flood irrigation?',
    answer: 'Pressurized drip tubing, filters, and emitters require high upfront capital and maintenance.',
    distractors: [
      'Furrow ditches waste zero water to evaporation in hot arid afternoon winds.',
      'Drip lines deliberately flood entire fields knee-deep to wash salts onto root crowns.',
      'Agronomists prohibit drip irrigation on orchards, vineyards, and vegetable rows.',
    ],
    rationale: 'Gravity-fed furrow canals are cheap to dig initially despite 35–50% evaporation/runoff losses, whereas drip systems demand upfront financing for pumps, sediment filters, and replaceable tubing.',
    wrongReasons: [
      'open furrow and flood canals lose large shares of water to surface evaporation and deep seepage.',
      'drip emitters release small precise droplets directly at roots, minimizing waterlogging and salt accumulation.',
      'orchards, vineyards, and high-value vegetables are actually the premier crops adopting drip irrigation worldwide.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'SP2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'Why does repeated heavy spraying of a single broad-spectrum chemical insecticide frequently trap farms on a "pesticide treadmill"?',
    answer: 'Resistant pest mutants survive and reproduce while beneficial natural predators are wiped out.',
    distractors: [
      'Pesticides permanently sterilize crop pollen so fields stop producing edible leaves.',
      'Beneficial ladybugs multiply tenfold whenever sprayed with broad-spectrum neurotoxins.',
      'Chemical sprays mutate into organic compost within ten minutes of touching insects.',
    ],
    rationale: 'Strong selection favors rare genetically resistant pest individuals while broad-spectrum sprays kill slower-reproducing predatory insects, forcing farmers to apply escalating doses or newer toxic compounds.',
    wrongReasons: [
      'the pesticide treadmill describes escalating insect resistance and predator loss rather than crop sterility.',
      'broad-spectrum insecticides kill beneficial natural enemies alongside target pests, fueling secondary pest outbreaks.',
      'persistent synthetic pesticides select for resistant pest lineages rather than turning harmlessly into compost.',
    ],
  },
  {
    unit: 5, topicId: '5.7', practiceId: 'SP5', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'Why does producing one kilogram of edible beef require dramatically more grain, freshwater, and land—and emit far more greenhouse gases—than producing one kilogram of chicken or lentils?',
    answer: 'Ruminant cattle have higher feed-conversion losses, slower growth, and enteric methane emissions.',
    distractors: [
      'Lentil plants require twenty kilograms of imported beef meal per kilogram of dry beans.',
      'Beef cattle convert 100% of grass calories directly into lean muscle with zero heat loss.',
      'Poultry farms emit ten times more enteric methane per kilogram of protein than beef cattle.',
    ],
    rationale: 'Eating higher on the food chain multiplies ecological footprint via the 10% trophic transfer loss, and ruminant digestion in cattle adds potent enteric CH4 emissions alongside large pasture/feedlot cropland and irrigation demands.',
    wrongReasons: [
      'legumes like lentils are primary producers that fix their own soil nitrogen directly without consuming animal feed.',
      'warm-blooded mammals lose most ingested feed energy as metabolic heat and waste rather than muscle gain.',
      'chickens are non-ruminant birds with far lower feed-conversion ratios and minimal enteric methane relative to cattle.',
    ],
  },
  {
    unit: 5, topicId: '5.8', practiceId: 'SP2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'Why is commercial bottom trawling across continental-shelf seabeds particularly destructive to marine biodiversity beyond removing target fish?',
    answer: 'Heavy weighted nets scrape benthic corals/sponges flat and capture large amounts of non-target bycatch.',
    distractors: [
      'Bottom trawling selectively catches strictly one adult fish species with zero seabed contact.',
      'Dragging weighted chains across coral reefs doubles reef height within a single month.',
      'Bottom trawling occurs exclusively in freshwater mountain lakes with no benthic life.',
    ],
    rationale: 'Heavy otter boards and chains dragged across the ocean floor bulldoze slow-growing cold-water corals, seagrass beds, and juvenile nursery habitats while sweeping up sea turtles, rays, and undersized fish as bycatch.',
    wrongReasons: [
      'bottom trawling is notoriously non-selective and directly scours benthic substrates with weighted gear.',
      'crushing slow-growing benthic corals and sponges can take decades or centuries to regenerate.',
      'industrial bottom trawlers operate primarily across marine continental shelves and deep seamounts.',
    ],
  },
  {
    unit: 5, topicId: '5.9', practiceId: 'SP1', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'How does acid mine drainage (AMD) form after sulfide-rich coal or metal ore deposits are exposed during surface mining?',
    answer: 'Exposed pyrite (FeS2) reacts with air and water to form sulfuric acid that leaches heavy metals into streams.',
    distractors: [
      'Crushed limestone overburden neutralizes rainwater into alkaline baking-soda springs.',
      'Exposed granite absorbs all dissolved oxygen to create pure drinkable glacial meltwater.',
      'Coal dust reacts with sunlight to synthesize neutral fertilizer pellets along riverbanks.',
    ],
    rationale: 'When mining exposes iron sulfide minerals (pyrite) to oxygen, water, and sulfur-oxidizing bacteria, sulfuric acid forms—plummeting stream pH and dissolving toxic aluminum, iron, and copper into aquatic ecosystems.',
    wrongReasons: [
      'limestone is actually applied during reclamation to neutralize acidity; sulfide ore oxidation generates harsh acid.',
      'acid mine drainage poisons aquatic life with low pH and heavy metals rather than producing pure drinking water.',
      'AMD creates acidic, iron-stained orange streams toxic to macroinvertebrates and fish rather than safe fertilizer.',
    ],
  },
  {
    unit: 5, topicId: '5.10', practiceId: 'SP2', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'Why does rapid groundwater pumping in coastal cities—such as Miami, Jakarta, or coastal California—often trigger saltwater intrusion into municipal freshwater wells?',
    answer: 'Lowering the coastal freshwater water table reduces pressure, letting denser seawater migrate inland.',
    distractors: [
      'Pumping freshwater out of aquifers pulls rain clouds downward from the stratosphere.',
      'Urban asphalt generates pure sodium chloride crystals that dissolve through deep granite.',
      'Saltwater intrusion occurs only when coastal cities stop pumping groundwater completely.',
    ],
    rationale: 'Fresh groundwater normally floats above and pushes back denser ocean saltwater along coastal aquifers; over-pumping drops freshwater hydraulic head (cone of depression), drawing saline water inland into wells.',
    wrongReasons: [
      'aquifer drawdown affects subsurface hydraulic gradients rather than pulling stratospheric clouds downward.',
      'saltwater intrusion stems from marine seawater encroaching into coastal aquifers rather than asphalt creating salt.',
      'reducing pumping and recharging coastal aquifers helps push back—not trigger—saltwater intrusion.',
    ],
  },
  {
    unit: 5, topicId: '5.11', practiceId: 'SP6', cognitiveProcess: 'calculate', difficulty: 'foundational',
    prompt: 'An urban region’s residents average an ecological footprint of 4.8 global hectares (gha) per person, while its regional biocapacity provides 1.6 gha per person. What ratio of local biocapacity is the population consuming?',
    answer: '3.0 times local biocapacity (a steep regional ecological deficit).',
    distractors: [
      '0.33 times local biocapacity (a large ecological surplus available for export).',
      '6.4 times local biocapacity (summing footprint and biological capacity).',
      '3.2 times local biocapacity (subtracting biocapacity from footprint directly).',
    ],
    rationale: 'Dividing ecological footprint by available biocapacity yields 4.8 / 1.6 = 3.0—meaning residents demand three times the biologically productive land and sea area their own region can regenerate.',
    wrongReasons: [
      '0.33 inverts the ratio (1.6 / 4.8), misstating a threefold ecological deficit as a surplus.',
      '6.4 adds footprint and biocapacity (4.8 + 1.6) rather than computing their demand-to-supply ratio.',
      '3.2 equals the raw hectare deficit (4.8 - 1.6 = 3.2 gha/person) rather than the multiplicative ratio.',
    ],
  },
  {
    unit: 5, topicId: '5.11', practiceId: 'SP5', cognitiveProcess: 'compare', difficulty: 'foundational',
    prompt: 'Why is the average per-capita ecological footprint of a resident in a high-income nation substantially larger than that of a resident in a low-income agrarian nation?',
    answer: 'Higher per-capita fossil-fuel energy use, meat consumption, car travel, and manufactured goods.',
    distractors: [
      'High-income residents consume fewer calories and drive zero motor vehicles each year.',
      'Low-income agrarian households burn ten times more aviation fuel and grid electricity per person.',
      'Ecological footprint depends solely on total national population size, ignoring per-capita consumption.',
    ],
    rationale: 'Per-capita ecological footprint tracks the biologically productive land and carbon-absorption forest needed to support one person’s diet, energy, housing, and waste—which rise steeply with affluence and fossil-fuel intensity.',
    wrongReasons: [
      'affluent consumption patterns feature higher per-capita meat intake, car mileage, and energy-intensive housing.',
      'per-capita aviation, electricity, and industrial carbon footprints are dramatically higher in wealthy economies.',
      'per-capita footprint explicitly isolates individual consumption intensity independent of total country headcount.',
    ],
  },
  {
    unit: 5, topicId: '5.12', practiceId: 'SP1', cognitiveProcess: 'apply', difficulty: 'foundational',
    prompt: 'Which combination of environmental indicators best signals whether a region’s resource management is moving toward long-term sustainability?',
    answer: 'Stable biodiversity, regenerating soils/aquifers, falling emissions, and human equity.',
    distractors: [
      'Falling water tables, accelerating deforestation, and rising per-capita coal combustion.',
      'Maximum one-year timber clearcutting paired with zero replanting or watershed protection.',
      'Ignoring soil carbon loss and fisheries collapse as long as quarterly plastic output rises.',
    ],
    rationale: 'Sustainability requires living within ecological regeneration rates—maintaining biodiversity, healthy soils and aquifers, climate stability, and human needs across generations.',
    wrongReasons: [
      'depleting aquifers, clearing forests, and burning more coal indicate unsustainable ecological overshoot.',
      'liquidating forest capital without regeneration sacrifices future productivity for brief short-term profit.',
      'short-term material output masks severe ecological debt when soils, climate, and fisheries degrade.',
    ],
  },
  {
    unit: 5, topicId: '5.13', practiceId: 'SP7', cognitiveProcess: 'apply', difficulty: 'foundational',
    prompt: 'Which urban engineering design directly reduces polluted stormwater runoff into local rivers during intense rainstorms?',
    answer: 'Installing permeable pavements, rain gardens, green roofs, and vegetated bioswales.',
    distractors: [
      'Widening smooth concrete parking lots while removing all street trees and mulch beds.',
      'Piping rooftop gutters straight into untreated highway gutters with zero detention basins.',
      'Draining urban wetlands so rainwater rushes straight to riverbanks in five minutes.',
    ],
    rationale: 'Low-impact green infrastructure slows stormwater velocity, filters motor oil and sediment through plant roots and soil media, and promotes groundwater infiltration rather than overwhelming storm sewers.',
    wrongReasons: [
      'expanding impervious concrete and clearing trees increases peak flash runoff and urban pollutant loading.',
      'direct concrete piping accelerates erosion and flushes heavy metals straight into aquatic habitats.',
      'urban wetlands act as natural sponges; draining them eliminates vital flood storage and biofiltration.',
    ],
  },
  {
    unit: 5, topicId: '5.14', practiceId: 'SP7', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'How does Integrated Pest Management (IPM) control crop insects differently from calendar-based broad-spectrum chemical spraying?',
    answer: 'IPM combines crop rotation, biological predators, monitoring thresholds, and targeted minimal pesticide only as a last resort.',
    distractors: [
      'IPM bans all insect monitoring and sprays double chemical doses every Monday regardless of pest counts.',
      'IPM relies strictly on clearing surrounding hedgerows so beneficial wasps cannot nest nearby.',
      'IPM guarantees 100% elimination of every insect species on Earth using persistent DDT.',
    ],
    rationale: 'IPM aims to keep pest populations below economic injury thresholds—not eradicate all insects—leveraging cultural, mechanical, and biological controls first to cut chemical runoff and delay resistance.',
    wrongReasons: [
      'blind calendar-based spraying is the exact high-impact conventional method IPM is designed to replace.',
      'IPM preserves native hedgerows and flowering strips specifically to shelter predatory wasps and beetles.',
      'IPM tolerates low harmless pest levels below economic thresholds and avoids persistent toxins like DDT.',
    ],
  },
  {
    unit: 5, topicId: '5.15', practiceId: 'SP7', cognitiveProcess: 'apply', difficulty: 'foundational',
    prompt: 'Why do sustainable hillside farmers pair contour plowing, strip cropping, and winter cover crops (such as clover or rye)?',
    answer: 'Rows across slopes slow water flow while cover roots anchor soil and add organic nitrogen.',
    distractors: [
      'Plowing straight down steep slopes speeds water drainage to wash topsoil into reservoirs.',
      'Winter cover crops strip all organic humus out of fields to create bare dust plains.',
      'Strip cropping prevents rain from infiltrating into crop roots throughout the growing season.',
    ],
    rationale: 'Contour furrows act like miniature terraces checking runoff velocity, alternating dense hay and row crops trap sediment, and winter legume cover crops prevent bare-soil erosion while fixing atmospheric nitrogen.',
    wrongReasons: [
      'plowing straight downhill creates gullies that accelerate soil loss—contour plowing runs perpendicular to slope.',
      'cover crops build—rather than strip—soil organic matter, root structure, and microbial diversity.',
      'slowing runoff across vegetated strips actually boosts rainwater infiltration into soil moisture reserves.',
    ],
  },
  {
    unit: 5, topicId: '5.16', practiceId: 'SP7', cognitiveProcess: 'evaluate', difficulty: 'moderate',
    prompt: 'What key environmental advantage AND key ecological risk distinguish marine net-pen aquaculture (fish farming) from wild open-ocean trawling?',
    answer: 'Aquaculture boosts protein efficiency in small space yet risks concentrated waste, escaped fish, and sea-lice outbreaks.',
    distractors: [
      'Aquaculture requires clearing millions of acres of inland desert while producing zero fish waste.',
      'Open-ocean net pens never interact with wild salmon or coastal water quality in any way.',
      'Fish farms eliminate all feed inputs because farmed salmon photosynthesize sunlight directly.',
    ],
    rationale: 'Aquaculture supplies growing seafood demand with high feed-conversion efficiency and less fuel than trawlers, yet dense open coastal pens can leak nutrient waste, spread parasites to wild stocks, and clear mangroves (shrimp ponds)—driving shifts toward recirculating land systems and shellfish/kelp polyculture.',
    wrongReasons: [
      'marine net pens sit directly in coastal waters and generate concentrated uneaten feed and fecal nitrogen waste.',
      'escaped farmed fish can compete or interbreed with wild stocks while dense pens amplify sea-lice transmission.',
      'carnivorous farmed fish such as salmon require formulated fishmeal or plant-oil feeds rather than photosynthesizing.',
    ],
  },
  {
    unit: 5, topicId: '5.17', practiceId: 'SP7', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'Why do forest ecologists conduct planned low-intensity prescribed burns in fire-adapted pine ecosystems rather than suppressing every wildfire indefinitely?',
    answer: 'Controlled burns clear accumulated dead ground fuel, preventing catastrophic crown fires and aiding cone germination.',
    distractors: [
      'Prescribed fires intentionally incinerate mature tree canopies to convert forests into asphalt lots.',
      'Suppressing every small ground fire for a century eliminates dry branches and needle litter permanently.',
      'Fire-adapted pine cones can open only when submerged underwater inside deep reservoirs.',
    ],
    rationale: 'Decades of total fire suppression allow dense understory brush and dead litter to accumulate into ladder fuels that turn inevitable sparks into destructive crown fires; periodic prescribed burns restore low-intensity fire regimes safely.',
    wrongReasons: [
      'prescribed burns target low-intensity understory litter specifically to protect mature canopy trees from lethal crown fire.',
      'long-term fire suppression actually builds up hazardous dead fuel loads that feed mega-wildfires.',
      'serotinous pine cones (such as lodgepole and jack pine) rely on fire heat—not underwater immersion—to release seeds.',
    ],
  },
];

module.exports = { APES_DEEPENING_U1_U5 };
