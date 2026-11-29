#!/usr/bin/env node
'use strict';

// AP Environmental Science original items: Unit 1 (22 items) and Unit 2 (20 items) = 42 items.
// Every CED topic 1.1-1.11 and 2.1-2.7 is covered with >= 2 items.
// Choice lengths are carefully balanced (key never >= 1.25x longest distractor).

const APES_ITEMS_U1_U2 = [
  // ================= UNIT 1: THE LIVING WORLD: ECOSYSTEMS (22 items, 1.1-1.11) =================
  {
    unit: 1, topicId: '1.1', practiceId: 'SP1', cognitiveProcess: 'explain', difficulty: 'foundational',
    prompt: 'Two barnacle species overlap in the lower rocky intertidal zone, yet only one occupies the drier upper rock band after competition excludes the other from lower rocks. What ecological concept best explains this realized distribution?',
    answer: 'Resource partitioning and competitive exclusion restrict the displaced barnacle to a narrower realized niche.',
    distractors: [
      'Mutualistic symbiosis requires both barnacle species to share identical feeding times along the tidal gradient.',
      'Primary ecological succession eliminates all abiotic moisture differences across upper and lower intertidal bands.',
      'Biomagnification concentrates dissolved calcium ions selectively in the upper rocky intertidal zone.',
    ],
    rationale: 'When a superior competitor dominates the lower intertidal zone, the displaced species survives in the portion of its fundamental niche free from intense competition, demonstrating competitive exclusion shaping a realized niche.',
    wrongReasons: [
      'mutualism benefits both partners rather than displacing one competitor from its preferred lower intertidal habitat.',
      'primary succession describes colonization of bare substrate over time rather than ongoing interspecific niche partitioning.',
      'biomagnification tracks fat-soluble toxin accumulation across trophic levels rather than spatial competition for rock space.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'SP4', cognitiveProcess: 'predict', difficulty: 'moderate',
    prompt: 'A field study removes nitrogen-fixing bacteria from legume root nodules in experimental plots while keeping matched control plots intact. Which ecosystem response is most likely in the manipulated plots?',
    answer: 'Legume growth declines because the mutualistic supply of bioavailable ammonium is disrupted.',
    distractors: [
      'Legume growth increases because plants no longer lose sugars to parasitic root-dwelling fungi.',
      'Soil nitrate levels double immediately because atmospheric nitrogen diffuses directly into plant leaves.',
      'Herbivore biomass surges because unnodulated roots convert atmospheric nitrogen into soluble phosphorus.',
    ],
    rationale: 'Rhizobium bacteria and legumes form a mutualism in which bacteria fix atmospheric N2 into ammonium for the plant in exchange for carbohydrates; removing the bacteria cuts the plant supply of usable nitrogen.',
    wrongReasons: [
      'the bacteria are mutualists rather than fungi parasites, and losing them deprives the plant of fixed nitrogen.',
      'vascular plants cannot assimilate atmospheric N2 gas directly through stomata without microbial fixation.',
      'nitrogen-fixing bacteria cannot transmute nitrogen into phosphorus, and lower plant growth does not boost herbivore biomass.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'SP1', cognitiveProcess: 'compare', difficulty: 'foundational',
    prompt: 'Why do tropical rainforest soils typically lose fertility rapidly after clearing for row-crop agriculture compared with temperate grassland soils?',
    answer: 'Rapid decomposition and heavy rainfall leach dissolved nutrients while most nutrients reside in living biomass.',
    distractors: [
      'Permafrost layers beneath tropical rainforests prevent crop roots from reaching deeper mineral horizons.',
      'Low annual precipitation leaves tropical soils too saline to dissolve applied nitrogen or potassium fertilizers.',
      'Cold winter temperatures halt microbial decomposition so organic humus builds up faster than crops can use it.',
    ],
    rationale: 'Warm, wet tropical climates drive rapid nutrient uptake by vegetation and intense leaching of thin soils; clearing and burning removes the main nutrient reservoir stored in biomass rather than in deep soil organic matter.',
    wrongReasons: [
      'permafrost characterizes Arctic tundra biomes rather than equatorial tropical rainforests.',
      'tropical rainforests receive high annual precipitation, so nutrient leaching rather than arid salinization drives fertility loss.',
      'tropical rainforests stay warm year-round, accelerating decomposition instead of pausing it during cold winters.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'SP5', cognitiveProcess: 'interpret', difficulty: 'moderate',
    prompt: 'A climatograph shows mean monthly temperatures below 0 degrees Celsius for eight months, a brief summer peak near 8 degrees Celsius, and annual precipitation under 250 mm. Which terrestrial biome matches these data?',
    answer: 'Arctic tundra dominated by low-growing mosses, lichens, and shallow-rooted shrubs above permafrost.',
    distractors: [
      'Temperate deciduous forest dominated by broadleaf hardwoods that shed leaves during moderate winters.',
      'Tropical savanna characterized by warm year-round temperatures and pronounced wet and dry seasons.',
      'Temperate rainforest receiving heavy coastal rainfall that supports towering coniferous canopy trees.',
    ],
    rationale: 'Very cold temperatures, a short cool growing season under 10 degrees Celsius, and low precipitation define tundra, where permafrost restricts deep root systems and favors low mosses, lichens, and sedges.',
    wrongReasons: [
      'temperate deciduous forests experience warmer summers and substantially higher annual precipitation than 250 mm.',
      'tropical savannas maintain warm temperatures all year rather than eight months below freezing.',
      'temperate rainforests receive over 2,000 mm of annual precipitation rather than arid polar totals under 250 mm.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'SP1', cognitiveProcess: 'explain', difficulty: 'foundational',
    prompt: 'Why are estuaries among the most biologically productive aquatic biomes per square meter?',
    answer: 'Rivers deliver nutrient-rich sediments into shallow sunlit brackish waters that support dense primary producers.',
    distractors: [
      'Deep aphotic trenches trap cold hypersaline bottom water where chemosynthetic bacteria replace all algae.',
      'Constant wave scouring removes all submerged vegetation so dissolved oxygen stays near zero year-round.',
      'Complete isolation from tidal exchange prevents saltwater ions from reaching coastal marsh grasses.',
    ],
    rationale: 'Estuaries combine freshwater nutrient runoff, shallow light penetration, and tidal circulation, creating fertile conditions for marsh grasses, phytoplankton, and juvenile fish nurseries.',
    wrongReasons: [
      'estuaries are shallow coastal mixing zones illuminated by sunlight rather than deep aphotic ocean trenches.',
      'submerged grasses and marshes thrive in sheltered estuaries, and wave action does not keep oxygen near zero.',
      'estuaries are defined by active mixing of river freshwater with incoming ocean tides rather than tidal isolation.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'SP2', cognitiveProcess: 'compare', difficulty: 'moderate',
    prompt: 'How does the open-ocean pelagic zone differ from coastal coral reef ecosystems in nutrient availability and primary productivity per unit area?',
    answer: 'Open-ocean surface waters are generally nutrient-poor with low areal productivity, whereas reefs recycle nutrients tightly.',
    distractors: [
      'Open-ocean waters receive continuous river sediment inputs that make their productivity exceed coral reefs.',
      'Coral reefs exist only in the aphotic zone below 2,000 meters where sunlight cannot reach symbiotic algae.',
      'Open-ocean zones have zero dissolved oxygen at the surface because phytoplankton cannot survive in saltwater.',
    ],
    rationale: 'Although the open ocean contributes large total global productivity due to its immense area, its surface waters are often nutrient-limited; coral reefs achieve high local productivity through tight nutrient recycling with zooxanthellae.',
    wrongReasons: [
      'river nutrient plumes stay mostly near continental shelves rather than enriching the central open ocean.',
      'reef-building corals require warm, clear, sunlit photic waters so symbiotic zooxanthellae can photosynthesize.',
      'marine phytoplankton flourish in sunlit open-ocean surface waters and generate substantial dissolved oxygen.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'SP2', cognitiveProcess: 'trace', difficulty: 'moderate',
    prompt: 'Which pair of carbon cycle fluxes moves carbon in opposite directions between the atmosphere and the biosphere on a short seasonal timescale?',
    answer: 'Photosynthesis removes atmospheric CO2 into organic biomass while cellular respiration returns CO2 to the air.',
    distractors: [
      'Lithification of limestone and volcanic outgassing reverse atmospheric CO2 concentrations every growing season.',
      'Fossil fuel combustion and cement calcination both withdraw carbon from the atmosphere into carbonate rocks.',
      'Ocean sediment burial and tectonic subduction rapidly exchange carbon with tree canopies each spring and autumn.',
    ],
    rationale: 'Fast biological cycling—driven by photosynthesis drawing down CO2 during peak growing seasons and cellular respiration releasing CO2 year-round—produces the seasonal sawtooth oscillation observed in atmospheric CO2 records.',
    wrongReasons: [
      'limestone lithification and volcanism operate on multimillion-year geological timescales rather than seasonal cycles.',
      'fossil fuel burning and cement production both release CO2 into the atmosphere rather than withdrawing it.',
      'sediment burial and subduction are slow geological sinks and pathways rather than seasonal exchanges with forests.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'SP1', cognitiveProcess: 'explain', difficulty: 'challenging',
    prompt: 'Why does burning coal or petroleum cause a long-term net increase in atmospheric carbon dioxide rather than a balanced biological loop?',
    answer: 'Combustion oxidizes carbon sequestered in geologic reservoirs for millions of years far faster than sinks rebury it.',
    distractors: [
      'Fossil fuel combustion destroys terrestrial plants ability to absorb carbon dioxide through photosynthetic stomata.',
      'Coal combustion converts dissolved ocean bicarbonate directly into inert nitrogen gas in the upper stratosphere.',
      'Petroleum refining removes oxygen from carbon dioxide molecules so the carbon stays trapped in freshwater aquifers.',
    ],
    rationale: 'Fossil fuels represent long-term geologic carbon sinks formed over millions of years; burning them rapidly transfers ancient carbon into the fast atmosphere-ocean-biosphere cycle faster than geological burial can remove it.',
    wrongReasons: [
      'plants continue to photosynthesize, but terrestrial uptake cannot offset the entire rate of geologic carbon emissions.',
      'coal combustion oxidizes carbon to CO2 rather than transforming bicarbonate into stratospheric nitrogen gas.',
      'refining does not strip oxygen from CO2 to store carbon in aquifers; combustion emits CO2 to the atmosphere.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'SP2', cognitiveProcess: 'trace', difficulty: 'moderate',
    prompt: 'In an agricultural watershed, which microbial sequence converts atmospheric nitrogen gas into nitrate that plants absorb, and later returns nitrogen gas to the atmosphere under waterlogged anoxic soils?',
    answer: 'Nitrogen fixation and nitrification produce nitrate, while anaerobic denitrification converts nitrate back to N2 gas.',
    distractors: [
      'Assimilation and leaching convert N2 gas directly into limestone, while photosynthesis releases ammonium vapor.',
      'Denitrification converts atmospheric N2 into organic amino acids, while ammonification turns soil nitrate into N2.',
      'Transpiration pulls N2 gas into root nodules, while rock weathering oxidizes atmospheric nitrogen into phosphate.',
    ],
    rationale: 'Nitrogen-fixing microbes reduce N2 to ammonia/ammonium, nitrifying bacteria oxidize ammonium to nitrite and nitrate, and denitrifying bacteria in anoxic soils reduce nitrate back to N2 gas.',
    wrongReasons: [
      'assimilation incorporates existing bioavailable nitrogen into biomass and does not convert N2 gas into limestone.',
      'denitrification returns nitrate to N2 gas rather than fixing N2 into amino acids, and ammonification releases ammonium from organic matter.',
      'transpiration moves water through xylem rather than fixing N2, and rock weathering releases phosphorus rather than nitrogen.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'SP7', cognitiveProcess: 'evaluate', difficulty: 'moderate',
    prompt: 'Why does synthetic Haber-Bosch fertilizer application often trigger downstream nitrate contamination more readily than phosphorus contamination in sandy soils?',
    answer: 'Negatively charged nitrate ions are highly water-soluble and leach easily through negatively charged soil particles.',
    distractors: [
      'Nitrate ions bind permanently to quartz sand grains and evaporate rapidly during winter frost periods.',
      'Phosphorus exists primarily as an atmospheric gas that escapes agricultural fields before rainfall occurs.',
      'Denitrifying bacteria convert applied nitrate into heavy insoluble lead compounds in well-aerated sand.',
    ],
    rationale: 'Because clay and organic matter carry net negative surface charges, negatively charged NO3- ions are repelled rather than adsorbed, so infiltrating water easily leaches nitrate into groundwater and streams.',
    wrongReasons: [
      'nitrate does not bind tightly to sand or evaporate directly as nitrate ions; it dissolves and leaches downward.',
      'phosphorus lacks a significant atmospheric gas phase and moves mainly adsorbed to eroded soil particles.',
      'denitrification converts nitrate to nitrogen gases under anoxic conditions, never into lead compounds.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'SP1', cognitiveProcess: 'compare', difficulty: 'foundational',
    prompt: 'Which characteristic distinguishes the phosphorus cycle from both the carbon and nitrogen cycles?',
    answer: 'Phosphorus has no significant atmospheric gas phase and enters ecosystems primarily through weathering of phosphate rocks.',
    distractors: [
      'Phosphorus moves primarily as a stratospheric greenhouse gas that absorbs outgoing infrared radiation.',
      'Phosphorus is fixed directly from the atmosphere by cyanobacteria living inside aquatic plant leaves.',
      'Phosphorus cycles only through volcanic eruptions and cannot be assimilated into nucleic acids or ATP.',
    ],
    rationale: 'Unlike carbon (CO2, CH4) and nitrogen (N2, N2O), phosphorus cycles predominantly through lithosphere, soil, water, and biota via slow rock weathering, assimilation, decomposition, and sedimentation without a major gaseous reservoir.',
    wrongReasons: [
      'phosphorus does not form a major atmospheric greenhouse gas reservoir in the stratosphere or troposphere.',
      'cyanobacteria fix atmospheric nitrogen rather than phosphorus, because atmospheric phosphorus gas is negligible.',
      'phosphorus is essential for DNA, RNA, ATP, and phospholipids and enters ecosystems primarily through rock weathering.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'SP3', cognitiveProcess: 'infer', difficulty: 'moderate',
    prompt: 'Freshwater lakes frequently experience sudden algal blooms after untreated detergent discharge or eroded fertilized topsoil enters the basin. Why is phosphorus typically the limiting nutrient in freshwater lakes?',
    answer: 'Slow rock weathering and low phosphate solubility keep natural dissolved phosphorus scarce relative to algal demand.',
    distractors: [
      'Freshwater algae cannot use dissolved carbon dioxide or sunlight unless phosphate converts them into methane.',
      'Natural freshwater lakes contain zero dissolved nitrogen because atmospheric nitrogen never enters watersheds.',
      'Phosphorus rapidly evaporates from warm lake surfaces during summer afternoons before algae can absorb it.',
    ],
    rationale: 'Because phosphate enters water slowly from rock weathering and binds tightly to sediments, available dissolved phosphate is usually scarce in freshwater systems; excess runoff lifts that constraint and triggers rapid algal growth.',
    wrongReasons: [
      'algae use CO2 and sunlight directly for photosynthesis rather than converting them into methane.',
      'freshwater systems receive nitrogen via precipitation, runoff, and cyanobacterial nitrogen fixation.',
      'phosphate is nonvolatile and remains dissolved or sediment-bound rather than evaporating from lake surfaces.',
    ],
  },
  {
    unit: 1, topicId: '1.7', practiceId: 'SP2', cognitiveProcess: 'predict', difficulty: 'foundational',
    prompt: 'A forested hillside is cleared and paved for a commercial parking complex. How will the local hydrologic cycle respond during an intense rainstorm?',
    answer: 'Surface runoff volume and peak stream discharge increase while soil infiltration and groundwater recharge decrease.',
    distractors: [
      'Evapotranspiration from tree canopies doubles while overland stormwater runoff drops to nearly zero.',
      'Deep aquifer recharge accelerates because asphalt absorbs rainwater faster than porous forest leaf litter.',
      'Precipitation stops completely over the watershed because paved surfaces eliminate atmospheric condensation nuclei.',
    ],
    rationale: 'Impervious pavement blocks rainwater from infiltrating soil pores and removes transpiring vegetation, forcing more precipitation to move rapidly overland as surface runoff and reducing groundwater recharge.',
    wrongReasons: [
      'clearing trees eliminates canopy transpiration and increases rather than reduces overland stormwater runoff.',
      'asphalt is impervious and blocks infiltration rather than absorbing rainwater faster than porous forest soils.',
      'paving a local site alters runoff and urban heat rather than halting regional precipitation entirely.',
    ],
  },
  {
    unit: 1, topicId: '1.7', practiceId: 'SP1', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'What solar-driven pathway returns water directly from terrestrial plants to the atmosphere as water vapor?',
    answer: 'Transpiration pulls soil moisture through roots and stems and releases vapor through leaf stomata.',
    distractors: [
      'Percolation draws atmospheric water vapor downward through fractured bedrock into confined aquifers.',
      'Subduction carries liquid ocean water into the upper mantle where it crystallizes into basalt minerals.',
      'Condensation breaks covalent bonds inside leaf glucose molecules to release liquid water into streams.',
    ],
    rationale: 'Solar energy drives evaporation from leaf mesophyll cells through open stomata, pulling water upward from soil via xylem in the process of transpiration, a major terrestrial flux in the water cycle.',
    wrongReasons: [
      'percolation is downward movement of liquid water through soil and rock toward the water table.',
      'subduction is a plate-tectonic process operating over geologic time rather than a plant-to-atmosphere flux.',
      'condensation is the phase change from vapor to liquid droplets in cooling air, not glucose breakdown.',
    ],
  },
  {
    unit: 1, topicId: '1.8', practiceId: 'SP6', cognitiveProcess: 'calculate', difficulty: 'moderate',
    prompt: 'A temperate marsh exhibits a gross primary productivity (GPP) of 1,850 g C/m2/yr and producer cellular respiration (R) of 720 g C/m2/yr. What is the net primary productivity (NPP) of the marsh?',
    answer: '1,130 g C/m2/yr of fixed carbon remaining available to support primary consumers and decomposers.',
    distractors: [
      '2,570 g C/m2/yr because producer respiration adds extra organic carbon to total photosynthetic fixation.',
      '720 g C/m2/yr because net primary productivity equals the respiratory energy spent by producers.',
      '185 g C/m2/yr because producers convert exactly ten percent of gross productivity into plant biomass.',
    ],
    rationale: 'Net primary productivity equals gross primary productivity minus producer respiration: NPP = GPP - R = 1,850 - 720 = 1,130 g C/m2/yr, representing the energy stored as new producer biomass.',
    wrongReasons: [
      'adding 1,850 and 720 double-counts respiration instead of subtracting the carbon producers respire back as CO2.',
      '720 g C/m2/yr is the respiratory loss R itself rather than the remaining net biomass production.',
      'the 10% rule approximates energy transfer between trophic levels, not the subtraction of respiration from GPP.',
    ],
  },
  {
    unit: 1, topicId: '1.8', practiceId: 'SP6', cognitiveProcess: 'calculate', difficulty: 'moderate',
    prompt: 'Ecologists measure a grassland net primary productivity (NPP) of 940 kcal/m2/yr and producer respiration (R) of 560 kcal/m2/yr. What is the ecosystem gross primary productivity (GPP)?',
    answer: '1,500 kcal/m2/yr because GPP equals net primary productivity plus producer respiration.',
    distractors: [
      '380 kcal/m2/yr because producer respiration must be subtracted from net primary productivity.',
      '94 kcal/m2/yr because only ten percent of net biomass enters gross photosynthetic capture.',
      '526 kcal/m2/yr because gross productivity equals the geometric average of NPP and respiration.',
    ],
    rationale: 'Rearranging NPP = GPP - R gives GPP = NPP + R = 940 + 560 = 1,500 kcal/m2/yr, capturing total solar energy converted into chemical energy by producers before respiratory losses.',
    wrongReasons: [
      'subtracting 560 from 940 reverses the sign in GPP = NPP + R and underestimates total photosynthesis.',
      'dividing NPP by 10 confuses ecological transfer efficiency across trophic levels with the GPP equation.',
      'GPP is the linear sum of NPP and producer respiration rather than an arbitrary geometric average.',
    ],
  },
  {
    unit: 1, topicId: '1.9', practiceId: 'SP2', cognitiveProcess: 'classify', difficulty: 'foundational',
    prompt: 'In a coastal kelp forest, sea urchins graze on giant kelp, sea otters eat sea urchins, and detritivores break down dead organic matter on the seafloor. Which trophic role does the sea otter occupy?',
    answer: 'Secondary consumer because it feeds primarily on herbivorous primary consumers rather than kelp.',
    distractors: [
      'Primary producer because it converts solar radiation directly into chemical energy inside kelp blades.',
      'Primary consumer because it obtains its energy directly by grazing on photosynthetic marine algae.',
      'Decomposer because it secretes extracellular enzymes that mineralize dead sea urchin shells on sediments.',
    ],
    rationale: 'Giant kelp are primary producers, herbivorous sea urchins are primary consumers, and sea otters preying on sea urchins occupy the secondary consumer (third trophic) level.',
    wrongReasons: [
      'sea otters are heterotrophic mammals and cannot photosynthesize solar energy like primary producers.',
      'sea urchins are the primary consumers grazing directly on kelp, whereas otters eat the urchins.',
      'bacteria and fungi act as microbial decomposers, whereas sea otters are predatory secondary consumers.',
    ],
  },
  {
    unit: 1, topicId: '1.9', practiceId: 'SP1', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'Why does the second law of thermodynamics limit most terrestrial food chains to four or five trophic levels?',
    answer: 'Every energy transformation releases substantial low-grade heat, leaving too little usable energy to sustain higher tiers.',
    distractors: [
      'Top carnivores violate conservation of mass by destroying carbon atoms whenever they digest animal tissue.',
      'Primary producers cease photosynthesis once more than three consumer species inhabit the same biome.',
      'Decomposers consume all incoming sunlight before tertiary consumers can hunt herbivorous prey.',
    ],
    rationale: 'Because energy conversions are never 100% efficient, organisms dissipate most consumed energy as metabolic heat and cellular work, leaving progressively smaller energy pools at successive trophic levels.',
    wrongReasons: [
      'matter is conserved in biogeochemical cycles; energy dissipation as heat, not atom destruction, limits chain length.',
      'plant photosynthesis depends on sunlight, water, and nutrients rather than shutting down above three consumer tiers.',
      'decomposers obtain chemical energy from dead organic matter rather than intercepting incoming sunlight directly.',
    ],
  },
  {
    unit: 1, topicId: '1.10', practiceId: 'SP6', cognitiveProcess: 'calculate', difficulty: 'moderate',
    prompt: 'A prairie ecosystem captures 25,000 kcal/m2/yr of net primary productivity in grasses. Assuming the 10% ecological transfer rule at each trophic step, how much energy is available to secondary consumers?',
    answer: '250 kcal/m2/yr after two successive ten-percent transfers through herbivores to secondary consumers.',
    distractors: [
      '2,500 kcal/m2/yr because secondary consumers sit only one trophic transfer above prairie grasses.',
      '25 kcal/m2/yr because producers lose ninety-nine percent of energy before primary consumers graze.',
      '5,000 kcal/m2/yr because energy drops by twenty percent across each trophic transfer step.',
    ],
    rationale: 'Primary consumers (herbivores) receive approximately 10% of 25,000 = 2,500 kcal/m2/yr, and secondary consumers receive approximately 10% of 2,500 = 250 kcal/m2/yr.',
    wrongReasons: [
      '2,500 kcal/m2/yr represents the energy reaching primary consumers rather than secondary consumers.',
      '25 kcal/m2/yr represents three transfers (tertiary consumers) rather than two transfers (secondary consumers).',
      'ecological efficiency averages roughly 10% retained (90% lost), not 80% retained per trophic transfer.',
    ],
  },
  {
    unit: 1, topicId: '1.10', practiceId: 'SP6', cognitiveProcess: 'calculate', difficulty: 'challenging',
    prompt: 'Phytoplankton in a bay fix 400,000 J of net energy per square meter per year. Using the 10% rule, how much energy is available to tertiary consumers (such as predatory ospreys) three trophic steps higher?',
    answer: '400 J/m2/yr after three sequential ten-percent transfers through zooplankton, small fish, and predatory fish.',
    distractors: [
      '4,000 J/m2/yr because tertiary consumers are separated from phytoplankton by only two trophic transfers.',
      '40,000 J/m2/yr because ninety percent of fixed phytoplankton energy reaches top marine predators.',
      '40 J/m2/yr because four separate trophic transfers occur before reaching the tertiary consumer level.',
    ],
    rationale: 'Starting from 400,000 J in producers: primary consumers get 40,000 J, secondary consumers get 4,000 J, and tertiary consumers receive 400,000 x 0.1^3 = 400 J/m2/yr.',
    wrongReasons: [
      '4,000 J/m2/yr corresponds to secondary consumers (two steps above producers) rather than tertiary consumers.',
      '40,000 J/m2/yr is only a single transfer (primary consumers) and ignores two additional metabolic losses.',
      '40 J/m2/yr applies four transfers (quaternary consumers) instead of the three transfers to tertiary consumers.',
    ],
  },
  {
    unit: 1, topicId: '1.11', practiceId: 'SP2', cognitiveProcess: 'predict', difficulty: 'moderate',
    prompt: 'In a temperate forest food web, wolves prey on deer, and deer browse heavily on young aspen saplings. If wolves are extirpated from the valley, which trophic cascade is most likely?',
    answer: 'Deer populations expand, intensifying browsing pressure and reducing aspen sapling recruitment along streams.',
    distractors: [
      'Aspen sapling density doubles immediately because wolves were previously consuming aspen leaves.',
      'Deer populations collapse simultaneously because herbivores depend on wolves to fix soil nitrogen.',
      'Solar energy reaching the forest floor drops to zero because wolf removal halts seasonal daylight.',
    ],
    rationale: 'Removing an apex predator releases herbivorous deer from top-down predation control, allowing overbrowsing that suppresses palatable woody producers like aspen saplings.',
    wrongReasons: [
      'wolves are carnivores rather than browsers, so removing them increases deer browsing on aspen instead of protecting saplings.',
      'wolves do not fix nitrogen for deer; losing a predator typically releases prey populations until food limits them.',
      'predator extirpation alters biological interactions in the food web and has no effect on seasonal solar radiation.',
    ],
  },
  {
    unit: 1, topicId: '1.11', practiceId: 'SP2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'Why is a food web with multiple alternative prey species generally more resilient to a single species loss than a simple linear food chain?',
    answer: 'Consumers can switch to alternative prey pathways, buffering secondary extinctions across remaining trophic levels.',
    distractors: [
      'Complex food webs bypass the 10% energy rule so predators lose zero energy as metabolic heat.',
      'Food webs prevent abiotic disturbances such as droughts or wildfires from affecting producer biomass.',
      'Multiple prey pathways convert heterotrophic predators into photosynthetic producers during prey shortages.',
    ],
    rationale: 'Functional redundancy and omnivory in complex food webs allow predators to shift diets if one prey species declines, dampening cascading collapses compared with strict single-link chains.',
    wrongReasons: [
      'thermodynamic heat losses apply to every trophic transfer regardless of how interconnected a food web is.',
      'food web complexity buffers biotic disruption after disturbance but cannot stop droughts or wildfires from occurring.',
      'predators remain heterotrophs and cannot switch to photosynthesis when a prey species becomes scarce.',
    ],
  },

  // ================= UNIT 2: THE LIVING WORLD: BIODIVERSITY (20 items, 2.1-2.7) =================
  {
    unit: 2, topicId: '2.1', practiceId: 'SP1', cognitiveProcess: 'explain', difficulty: 'foundational',
    prompt: 'After a severe disease wipes out 92% of a small island fox population, the surviving foxes recover in number but show very low genetic diversity. Why does this population bottleneck threaten long-term persistence?',
    answer: 'Reduced allelic variation lowers the chance that some individuals carry traits suited to future pathogens or climate shifts.',
    distractors: [
      'Genetic bottlenecks automatically double the carrying capacity of island habitats by eliminating predator species.',
      'Low genetic diversity increases mutation rates tenfold until all foxes evolve into separate carnivorous families.',
      'Surviving foxes lose the ability to undergo cellular respiration because homozygosity blocks oxygen uptake.',
    ],
    rationale: 'A population bottleneck causes severe genetic drift and loss of alleles; with fewer heritable variants available, the population has reduced adaptive potential against novel diseases or environmental changes.',
    wrongReasons: [
      'bottlenecks alter genetic composition inside the fox population rather than raising island carrying capacity.',
      'low genetic variation reduces standing diversity rather than forcing rapid speciation into new taxonomic families.',
      'reduced heterozygosity affects adaptive resilience and inbreeding load rather than shutting down basic respiration.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'SP5', cognitiveProcess: 'compare', difficulty: 'moderate',
    prompt: 'Forest Plot A and Forest Plot B each contain 5 tree species and 100 total trees. Plot A has 20 trees of each species, whereas Plot B has 92 trees of one species and 2 trees each of the other four. Which plot has greater biodiversity?',
    answer: 'Plot A has higher overall biodiversity because both plots share equal species richness while Plot A has much higher evenness.',
    distractors: [
      'Plot B has higher biodiversity because dominance by one abundant species maximizes habitat specialization.',
      'Both plots have identical biodiversity because species richness is the only component of community diversity.',
      'Plot B has higher genetic diversity because having two trees of four species eliminates interspecific competition.',
    ],
    rationale: 'Community species diversity combines species richness (number of species, both 5 here) and species evenness (relative abundance balance); Plot A has uniform evenness, giving it substantially higher diversity.',
    wrongReasons: [
      'extreme dominance by a single species represents low evenness and lowers overall Shannon or Simpson diversity.',
      'species diversity incorporates both richness and evenness, so equal richness alone does not make communities equally diverse.',
      'having only two individuals of four species increases local extinction risk rather than raising genetic diversity.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'SP1', cognitiveProcess: 'classify', difficulty: 'foundational',
    prompt: 'Conservation planners map ecosystem diversity across a national park containing alpine meadows, riparian corridors, wetlands, and conifer stands. Why does protecting ecosystem diversity reinforce species and genetic diversity?',
    answer: 'Varied habitats preserve distinct ecological niches and selective environments that sustain wider species and gene pools.',
    distractors: [
      'Uniform monoculture landscapes provide identical temperature regimes that maximize evolutionary divergence.',
      'Habitat fragmentation isolates every population into single-pair plots that prevent natural selection.',
      'Protecting multiple ecosystems eliminates abiotic stressors so invasive generalists replace native specialists.',
    ],
    rationale: 'Different habitat types supply diverse physical conditions, resources, and niches, supporting a greater array of specialized species and locally adapted genetic lineages across the landscape.',
    wrongReasons: [
      'monocultures reduce habitat heterogeneity and generally support far fewer species than varied ecosystems.',
      'fragmentation reduces gene flow and increases extinction risk rather than strengthening biodiversity.',
      'ecosystem protection aims to maintain natural regimes supporting native specialists rather than favoring invasives.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'SP1', cognitiveProcess: 'classify', difficulty: 'foundational',
    prompt: 'Coastal mangrove forests absorb storm-surge wave energy, trap suspended sediments, and sequester blue carbon in anoxic mud. Which category of ecosystem services do storm buffering and carbon storage represent?',
    answer: 'Regulating services that moderate natural hazards and stabilize regional climate and water quality.',
    distractors: [
      'Provisioning services that supply marketable timber boards, commercial shrimp harvests, and fuelwood.',
      'Cultural services that provide scenic ecotourism boardwalks, spiritual heritage, and nature photography.',
      'Extractive industrial services that refine crude petroleum into synthetic coastal seawall polymers.',
    ],
    rationale: 'Ecosystem services are grouped into provisioning (harvested goods), regulating (climate moderation, flood control, water filtration), cultural (recreation/aesthetic), and supporting (soil formation, nutrient cycling).',
    wrongReasons: [
      'provisioning services refer to tangible harvested products such as food, timber, or fresh water rather than flood buffering.',
      'cultural services reflect non-material recreational, aesthetic, or spiritual benefits rather than physical surge attenuation.',
      'industrial polymer refining is a manufactured human activity rather than an ecosystem service category.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'SP7', cognitiveProcess: 'evaluate', difficulty: 'moderate',
    prompt: 'A municipality weighs draining a 400-hectare floodplain wetland for commercial warehouses against preserving it as a natural stormwater detention basin. Which economic valuation argument best supports wetland preservation?',
    answer: 'Replacing the wetland regulating services with engineered flood levees and water-treatment plants carries high capital and maintenance costs.',
    distractors: [
      'Wetlands hold zero economic value unless every native plant is harvested annually as a provisioning crop.',
      'Engineered concrete storm drains automatically generate soil formation and native amphibian pollination services.',
      'Draining floodplain wetlands eliminates all seasonal precipitation across the surrounding regional watershed.',
    ],
    rationale: 'Ecosystem service valuation quantifies avoided replacement costs: intact wetlands naturally store floodwaters and filter pollutants, saving municipalities substantial capital and ongoing engineered infrastructure expenses.',
    wrongReasons: [
      'regulating and supporting services create major economic value through avoided flood and water-treatment costs without harvesting.',
      'concrete infrastructure conveys water quickly but does not replicate biological filtration, habitat, or soil formation.',
      'wetland drainage alters flood storage and runoff hydrology rather than stopping regional precipitation.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'SP1', cognitiveProcess: 'classify', difficulty: 'moderate',
    prompt: 'Which pair correctly matches a supporting ecosystem service with a provisioning ecosystem service?',
    answer: 'Nutrient cycling and soil formation are supporting services, whereas freshwater fish and timber are provisioning services.',
    distractors: [
      'Flood attenuation and pollination are provisioning services, whereas harvested lumber is a supporting service.',
      'Hiking recreation and scenic views are supporting services, whereas primary production is a cultural service.',
      'Carbon sequestration and pest control are cultural services, whereas medicinal plants are regulating services.',
    ],
    rationale: 'Supporting services (photosynthesis, nutrient cycling, soil formation) underpin all other services, while provisioning services deliver direct material goods harvested by humans such as fish, crops, timber, and fresh water.',
    wrongReasons: [
      'flood attenuation and pollination are regulating services, while harvested lumber is a provisioning service.',
      'recreation and scenic views are cultural services, whereas primary production is a supporting service.',
      'carbon sequestration and pest control are regulating services, while medicinal plants are provisioning services.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'SP2', cognitiveProcess: 'predict', difficulty: 'foundational',
    prompt: 'According to the theory of island biogeography, which oceanic island is expected to maintain the highest equilibrium species richness?',
    answer: 'A large island close to the mainland, combining high colonization rates with low extinction rates.',
    distractors: [
      'A small island far from the mainland, combining low immigration pressure with narrow habitat diversity.',
      'A small island close to the mainland, where rapid extinction always outpaces incoming dispersers.',
      'A large island far from the mainland, because complete isolation maximizes constant daily immigration.',
    ],
    rationale: 'Island biogeography predicts higher colonization rates on islands near the mainland source pool and lower extinction rates on larger islands with more diverse habitats and bigger population sizes.',
    wrongReasons: [
      'small, distant islands have the lowest immigration and highest extinction rates, yielding the lowest richness.',
      'although near the mainland, a small island suffers higher extinction rates and fewer niches than a large near island.',
      'greater distance from the mainland lowers colonization rates rather than maximizing daily immigration.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'SP7', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'Conservation biologists apply island biogeography to terrestrial habitat fragments surrounded by suburbs. Which reserve design best reduces local extinction risk for wide-ranging forest specialists?',
    answer: 'Protecting a large contiguous forest tract linked to nearby reserves by vegetated wildlife corridors.',
    distractors: [
      'Dividing the same total area into ten isolated narrow strips separated by four-lane paved highways.',
      'Maximizing edge-to-interior perimeter length so invasive edge generalists replace deep-forest birds.',
      'Locating small isolated forest patches as far as possible from regional source populations.',
    ],
    rationale: 'Large contiguous reserves minimize edge effects and support viable interior populations, while wildlife corridors increase immigration and gene flow between patches—mirroring large, near-source island dynamics.',
    wrongReasons: [
      'splitting habitat into small isolated fragments increases edge effects, road mortality, and extinction rates.',
      'maximizing edge habitat favors invasive generalists and nest predators at the expense of forest interior specialists.',
      'greater isolation lowers colonization and genetic rescue from source populations, raising extinction risk.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'SP1', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'Why do endemic specialist species on remote oceanic islands suffer disproportionately severe declines when generalist mainland predators or competitors are introduced?',
    answer: 'Island specialists evolved in narrow niches with few predators and lack defenses against aggressive generalists.',
    distractors: [
      'Island specialists reproduce faster than generalists and therefore exhaust oxygen before invaders arrive.',
      'Introduced generalists can survive only inside one narrow microhabitat and quickly go extinct on islands.',
      'Remote islands have higher immigration rates that constantly replenish endemic specialist gene pools from continents.',
    ],
    rationale: 'Many island endemics evolved in isolation with specialized diets and reduced antipredator defenses; introduced generalists exploit broad food resources and rapidly outcompete or prey upon vulnerable natives.',
    wrongReasons: [
      'specialists typically have slower recovery and narrower resource tolerance than fast-reproducing invasive generalists.',
      'generalists thrive across broad diets and disturbed habitats rather than being restricted to one narrow microhabitat.',
      'remote islands have very low natural immigration rates, which is why endemic populations cannot be rapidly rescued.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'SP2', cognitiveProcess: 'interpret', difficulty: 'foundational',
    prompt: 'A cold-water brook trout thrives between 10 and 16 degrees Celsius, experiences reduced growth and reproduction from 17 to 21 degrees Celsius, and dies above 22 degrees Celsius. What does the 17 to 21 degree Celsius range represent?',
    answer: 'The zone of physiological stress where individuals survive but show impaired growth and reproductive output.',
    distractors: [
      'The optimal range where metabolic efficiency and spawning success reach their peak values.',
      'The zone of intolerance where thermal denaturation immediately eliminates every adult trout.',
      'The carrying capacity boundary where food resources exceed the population growth rate.',
    ],
    rationale: 'Along an abiotic tolerance curve, the zone of physiological stress lies outside the optimal range: organisms can survive temporarily, but energy diverted to homeostasis reduces growth, immunity, and reproduction.',
    wrongReasons: [
      'the optimal range is 10 to 16 degrees Celsius where trout thrive rather than the warmer stress zone.',
      'the zone of intolerance occurs above 22 degrees Celsius (or below the lower lethal limit) where survival fails.',
      'carrying capacity describes maximum sustainable population size rather than an individual thermal stress interval.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'SP5', cognitiveProcess: 'infer', difficulty: 'moderate',
    prompt: 'Stream monitoring shows dissolved oxygen dropping from 9 mg/L to 4.5 mg/L downstream of a farm. Stonefly nymphs disappear while sludge worms persist. What ecological conclusion is best supported?',
    answer: 'Stonefly nymphs have a narrower dissolved-oxygen tolerance range and serve as sensitive bioindicators of water quality.',
    distractors: [
      'Stonefly nymphs are invasive generalists that outcompete sludge worms in anoxic polluted waters.',
      'Dissolved oxygen is a biotic factor that increases whenever warm agricultural runoff enters streams.',
      'Sludge worms require higher dissolved oxygen concentrations than cold-water stonefly nymphs.',
    ],
    rationale: 'Organisms with narrow ecological tolerance to pollution or low oxygen, like stonefly nymphs, disappear early under stress and act as reliable bioindicators, whereas tolerant generalists like sludge worms persist.',
    wrongReasons: [
      'stonefly nymphs disappeared when oxygen fell, showing sensitivity rather than dominance in polluted low-oxygen water.',
      'dissolved oxygen is an abiotic chemical variable, and warm organic runoff decreases rather than increases oxygen.',
      'the persistence of sludge worms at 4.5 mg/L demonstrates wider low-oxygen tolerance than stoneflies, not a higher oxygen need.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'SP1', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'Why does warming coastal ocean water push reef-building corals into their zone of intolerance even when average sea-surface temperature rises by only 1 to 2 degrees Celsius?',
    answer: 'Corals have a narrow thermal tolerance range, and heat stress causes them to expel symbiotic zooxanthellae algae.',
    distractors: [
      'Warm water increases dissolved oxygen concentration until coral polyps suffocate from excess gas bubbles.',
      'Reef corals are migratory generalists that relocate to deep Arctic trenches within a single tidal cycle.',
      'Higher water temperatures double calcium carbonate precipitation, burying living coral polyps overnight.',
    ],
    rationale: 'Tropical corals live close to their upper thermal limit; prolonged 1 to 2 degree Celsius anomalies trigger bleaching—expulsion of photosynthetic zooxanthellae—depriving corals of their primary energy source.',
    wrongReasons: [
      'warmer water holds less dissolved oxygen, not more, and bleaching is driven by symbiont loss rather than excess oxygen.',
      'adult reef corals are sessile marine invertebrates tied to warm shallow photic zones and cannot migrate to Arctic trenches.',
      'warming and ocean acidification generally hinder rather than double healthy coral calcification.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'SP1', cognitiveProcess: 'classify', difficulty: 'foundational',
    prompt: 'Which sequence correctly classifies natural ecosystem disruptions as periodic, episodic, or random?',
    answer: 'Tidal cycles are periodic, El Nino climate swings are episodic, and asteroid impacts or sudden wildfires are random.',
    distractors: [
      'Volcanic eruptions are strictly periodic, daily tides are random, and seasonal monsoons are episodic.',
      'Ice ages are daily periodic events, coastal hurricanes are constant equilibrium states, and tides are random.',
      'Earthquakes occur on exact periodic calendars, whereas seasonal rainfall cycles are completely random.',
    ],
    rationale: 'Periodic disruptions recur at regular predictable intervals (tides, seasons), episodic events occur occasionally at irregular intervals (El Nino, periodic droughts), and random events lack predictable timing (earthquakes, sudden eruptions).',
    wrongReasons: [
      'tides follow regular astronomical periodicity while volcanic eruptions do not occur on fixed periodic schedules.',
      'glacial cycles unfold over tens of thousands of years rather than daily, and tides are regular rather than random.',
      'earthquakes cannot be scheduled on exact periodic calendars, whereas seasonal rainfall follows annual astronomical cycles.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'SP4', cognitiveProcess: 'evaluate', difficulty: 'moderate',
    prompt: 'Long-term sediment cores from a coastal marsh show repeated cycles of sea-level rise and marsh migration over 8,000 years. What does this geological evidence demonstrate about natural ecosystems?',
    answer: 'Natural disturbances can be large enough to reshape habitats, driving species migration and community turnover over time.',
    distractors: [
      'Coastal wetlands remain permanently static in elevation and species composition unless humans construct seawalls.',
      'Natural sea-level shifts prove that contemporary anthropogenic warming has zero effect on coastal marshes.',
      'Marsh plants evolve instantly into pelagic fish whenever coastal water depth increases by one meter.',
    ],
    rationale: 'Paleoecological evidence demonstrates that Earth systems experience natural disturbances across timescales, shifting shorelines and prompting upland migration or community reorganization when space permits.',
    wrongReasons: [
      'the sediment core directly shows dynamic wetland migration over millennia rather than static composition.',
      'past natural sea-level shifts do not negate human-driven warming; modern rapid rates and coastal seawalls now block inland migration.',
      'terrestrial or marsh plants respond by shifting ranges or adapting gradually, never transforming into fish.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'SP1', cognitiveProcess: 'explain', difficulty: 'foundational',
    prompt: 'After a prolonged multi-year drought shifts seed availability toward thicker-shelled nuts, average beak depth increases in a ground finch population over several generations. What process drove this change?',
    answer: 'Natural selection favored existing heritable variation for deeper beaks that yielded higher survival and reproduction.',
    distractors: [
      'Individual adult finches stretched their soft beaks during the drought and passed acquired wear to chicks.',
      'The drought intentionally altered finch DNA so every chick hatched with an identical deep-beak allele.',
      'Genetic drift eliminated all deep-beaked birds randomly regardless of which seeds they could crack open.',
    ],
    rationale: 'Heritable beak-depth variation already existed in the population; finches able to crack hard seeds survived and reproduced at higher rates, shifting allele frequencies across generations via natural selection.',
    wrongReasons: [
      'acquired physical wear during an individual lifetime is not genetically inherited by offspring.',
      'environmental stress does not direct intentional uniform mutations in DNA; selection acts on existing random variation.',
      'genetic drift is chance sampling independent of trait performance, whereas seed-cracking advantage is directional selection.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'SP6', cognitiveProcess: 'predict', difficulty: 'moderate',
    prompt: 'Compare a bacteria species with a 30-minute generation time and large population size against a large mammal with a 10-year generation time facing rapid environmental change. Which outcome is most likely?',
    answer: 'The bacterial population adapts far faster through selection because short generation times and huge populations supply rapid genetic turnover.',
    distractors: [
      'The large mammal adapts faster because individual adults consciously rewrite their chromosomes during climate shifts.',
      'Both populations adapt at identical rates because generation time has no effect on allele-frequency change per decade.',
      'Neither population can adapt because mutations occur only when habitats remain completely unchanging.',
    ],
    rationale: 'Evolutionary pace depends strongly on generation time and population genetic variation; short-lived, abundant microbes cycle through thousands of generations while a slow-reproducing mammal completes just one.',
    wrongReasons: [
      'organisms cannot consciously edit their inherited genome in response to environmental stress.',
      'allele frequencies shift across generations, so species with vastly shorter generation times evolve much faster per year.',
      'mutations arise spontaneously during DNA replication regardless of whether the habitat is stable or changing.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'SP1', cognitiveProcess: 'distinguish', difficulty: 'moderate',
    prompt: 'A rabbit grows thicker white fur each autumn as daylight shortens, whereas over thousands of years arctic hare populations evolved shorter ears that reduce heat loss. How do these two responses differ?',
    answer: 'Seasonal coat thickening is individual phenotypic acclimation, whereas shorter ears reflect population-level genetic adaptation.',
    distractors: [
      'Seasonal fur growth is permanent evolutionary speciation, whereas ear length changes weekly inside each hare.',
      'Both responses are examples of genetic drift because neither trait improves survival in cold climates.',
      'Shorter ears are an immediate behavioral choice, whereas coat color changes require new mutations every October.',
    ],
    rationale: 'Short-term reversible physiological or seasonal adjustments within an individual organism represent acclimation (phenotypic plasticity), whereas heritable structural shifts across generations are evolutionary adaptations.',
    wrongReasons: [
      'reversible seasonal molting does not create a new species, and skeletal ear proportions do not change weekly.',
      'both insulation and reduced surface-area heat loss improve cold survival rather than reflecting neutral drift.',
      'heritable ear proportions evolve over generations via selection, while seasonal molting uses existing regulatory genes.',
    ],
  },
  {
    unit: 2, topicId: '2.7', practiceId: 'SP2', cognitiveProcess: 'compare', difficulty: 'foundational',
    prompt: 'A retreating glacier exposes bare granite bedrock, while a neighboring pine forest burns in a crown fire that leaves ash-rich mineral soil and buried seeds intact. Which succession types follow these two events?',
    answer: 'Primary succession begins on the bare glacial bedrock, whereas secondary succession occurs in the burned forest soil.',
    distractors: [
      'Secondary succession occurs on the bare granite because ice melted, while primary succession follows every wildfire.',
      'Both sites undergo primary succession because all living trees were removed from both landscapes.',
      'Neither site undergoes succession because disturbances permanently halt community colonization.',
    ],
    rationale: 'Primary succession starts on lifeless substrate lacking soil (such as glacial till or fresh lava), requiring pioneer lichens and mosses to build soil; secondary succession proceeds faster where soil and seed banks remain.',
    wrongReasons: [
      'bare rock without soil defines primary succession, whereas intact soil after fire defines secondary succession.',
      'losing canopy trees does not erase soil organic matter and seed banks in the burned forest.',
      'ecological succession is the predictable recovery sequence of communities following natural or human disturbances.',
    ],
  },
  {
    unit: 2, topicId: '2.7', practiceId: 'SP1', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'Why are lichens and mosses critical pioneer species during early primary succession on cooled volcanic basalt?',
    answer: 'They tolerate harsh bare rock, secrete acids that weather minerals, and trap organic debris to initiate soil formation.',
    distractors: [
      'They form dense 30-meter shade canopies immediately, preventing sunlight from reaching mineral surfaces.',
      'They convert atmospheric carbon dioxide directly into deep groundwater aquifers beneath lava flows.',
      'They prey on invasive grasses so hardwood climax trees can germinate directly on unweathered stone.',
    ],
    rationale: 'Pioneer lichens and mosses colonize nutrient-poor exposed rock, chemically and physically weather rock surfaces, and accumulate organic detritus as they die, gradually forming thin soil that allows herbaceous plants to establish.',
    wrongReasons: [
      'lichens and mosses are low-growing pioneers that cannot create tall shade canopies on bare rock.',
      'pioneer organisms build thin surface soils rather than generating deep bedrock aquifers from CO2.',
      'lichens and mosses are autotrophic/symbiotic pioneers rather than predators, and hardwoods require deeper soil.',
    ],
  },
  {
    unit: 2, topicId: '2.7', practiceId: 'SP5', cognitiveProcess: 'interpret', difficulty: 'moderate',
    prompt: 'Over 150 years of secondary succession on an abandoned eastern farm field, how do total biomass, soil organic depth, and species composition typically change?',
    answer: 'Total biomass and soil organic matter increase as fast-growing sun-tolerant herbs give way to shade-tolerant canopy trees.',
    distractors: [
      'Total biomass drops steadily to zero as early annual weeds permanently block shrub and tree seedlings.',
      'Shade-tolerant late-successional oaks colonize plowed dirt first and are later replaced by annual grasses.',
      'Soil depth decreases continuously because root systems dissolve all topsoil into atmospheric nitrogen.',
    ],
    rationale: 'During old-field succession, annual weeds and grasses colonize open sunlit soil, shrubs and fast-growing pines follow, and shade-tolerant hardwoods eventually dominate as biomass and soil organic matter accumulate.',
    wrongReasons: [
      'early weeds improve soil stability and shade conditions that facilitate subsequent shrub and tree establishment rather than dropping biomass to zero.',
      'annual herbs and grasses colonize first; shade-tolerant hardwoods establish later beneath developing canopies.',
      'plant roots stabilize soil and add litter organic matter, deepening topsoil rather than dissolving it into nitrogen.',
    ],
  },
];

module.exports = { APES_ITEMS_U1_U2 };
