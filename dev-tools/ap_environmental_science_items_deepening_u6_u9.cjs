#!/usr/bin/env node
'use strict';

// Additive deepening module for AP Environmental Science — Units 6-9 (+53 original items).
// Unit 6: +15 (6.1-6.13), Unit 7: +10 (7.1-7.8), Unit 8: +16 (8.1-8.15), Unit 9: +12 (9.1-9.10).
// Includes 9 programmatically verified quantitative APES math items registered in ap_environmental_science_blueprint.cjs.

const APES_DEEPENING_U6_U9 = [
  // ================= UNIT 6: ENERGY RESOURCES AND CONSUMPTION (+15 items, 6.1-6.13) =================
  {
    unit: 6, topicId: '6.1', practiceId: 'SP1', cognitiveProcess: 'distinguish', difficulty: 'foundational',
    prompt: 'Why is firewood harvested faster than a forest regrows classified as a potentially depletable renewable resource, whereas anthracite coal is classified as nonrenewable?',
    answer: 'Forests regenerate within human decades if managed; coal requires millions of geologic years to form.',
    distractors: [
      'Coal regenerates inside power-plant boilers every winter while trees never regrow after logging.',
      'Both coal and solar radiation are strictly nonrenewable resources fixed at identical stock sizes.',
      'Firewood releases zero carbon molecules when burned because wood contains strictly liquid hydrogen.',
    ],
    rationale: 'Renewable resources replenish on human timescales (years to decades for biomass, continuously for solar/wind) yet can be overharvested locally, whereas fossil fuels and nuclear uranium exist in finite geologic stocks.',
    wrongReasons: [
      'fossil coal takes hundreds of millions of years of geologic burial to form, whereas managed trees regrow over decades.',
      'solar energy is perpetually renewable on human timescales, contrasting sharply with finite nonrenewable coal seams.',
      'wood biomass is carbon-based organic matter that emits CO2 upon combustion, though regrowth can reabsorb carbon.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'SP5', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'As a low-income agrarian country industrializes and urbanizes rapidly, how does its primary household and national energy mix typically shift?',
    answer: 'It transitions away from subsistence wood/dung biomass toward commercial coal, oil, gas, and grid electricity.',
    distractors: [
      'Industrializing cities abandon electric grids entirely to cook strictly over open dung fires.',
      'Per-capita energy consumption drops by ninety percent once factories and highways expand.',
      'Commercial fossil-fuel use vanishes immediately before any power plants or roads are built.',
    ],
    rationale: 'Economic development moves households up the "energy ladder"—replacing smoky traditional biomass with higher-energy-density commercial fuels, grid power, and motorized transport—driving rising per-capita energy demand.',
    wrongReasons: [
      'urbanizing economies expand electric grids and clean cooking fuels rather than reverting to open dung fires.',
      'industrial manufacturing, freight, and household appliances typically multiply per-capita energy consumption.',
      'rapidly industrializing economies historically expand fossil electricity and transport fuel use alongside emerging renewables.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'SP6', cognitiveProcess: 'calculate', difficulty: 'moderate',
    prompt: 'An electric water heater consumes 102,360 BTU of electrical energy over a week. Using the standard conversion 1 kWh = 3,412 BTU, how many kilowatt-hours did the heater use?',
    answer: '30 kilowatt-hours of electrical energy.',
    distractors: [
      '300 kilowatt-hours of electrical energy.',
      '3.0 kilowatt-hours of electrical energy.',
      '105.8 kilowatt-hours of electrical energy.',
    ],
    rationale: 'Dimensional analysis cancels BTU units cleanly: 102,360 BTU × (1 kWh / 3,412 BTU) = 30 kWh—a core APES energy-unit conversion routine.',
    wrongReasons: [
      '300 kWh overstates electricity use tenfold by misplacing a decimal point during division.',
      '3.0 kWh understates energy consumption tenfold by dividing by 34,120 instead of 3,412 BTU/kWh.',
      '105.8 kWh adds or divides by 1,000 instead of applying the exact 3,412 BTU-per-kWh factor.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'SP2', cognitiveProcess: 'explain', difficulty: 'foundational',
    prompt: 'Why are Earth’s major petroleum and natural gas reserves concentrated in specific sedimentary basins (such as the Persian Gulf and Permian Basin) rather than distributed uniformly across all continents?',
    answer: 'Fossil hydrocarbons require ancient marine plankton burial, heat, pressure, and impermeable caprock traps.',
    distractors: [
      'Petroleum forms daily inside modern granite mountain peaks exposed to dry alpine wind.',
      'International treaties buried all global oil tanks strictly inside desert countries in 1920.',
      'Hydrocarbons occur solely where ancient volcanic lava melted living oak trees into diesel.',
    ],
    rationale: 'Oil and gas originate from marine microorganisms buried under anoxic marine sediments millions of years ago, cooked within a narrow thermal window, and trapped beneath folded impermeable rock layers.',
    wrongReasons: [
      'igneous granite peaks lack the ancient organic marine sediments required to generate crude oil.',
      'geologic history over tens to hundreds of millions of years—not modern treaties—governed fossil basin formation.',
      'coal forms from terrestrial swamp plants, whereas oil and gas derive mainly from buried marine plankton.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'SP6', cognitiveProcess: 'calculate', difficulty: 'moderate',
    prompt: 'A coal-fired steam power plant generates 500 MWh of net electricity while operating at 40% thermal-to-electric conversion efficiency. How much thermal energy from coal fuel must enter the boiler?',
    answer: '1,250 MWh of coal thermal energy input.',
    distractors: [
      '200 MWh of coal thermal energy input.',
      '700 MWh of coal thermal energy input.',
      '2,000 MWh of coal thermal energy input.',
    ],
    rationale: 'Since electrical output = thermal input × efficiency, thermal input = 500 MWh / 0.40 = 1,250 MWh—with the remaining 750 MWh dissipated as waste heat under the second law of thermodynamics.',
    wrongReasons: [
      '200 MWh multiplies 500 MWh by 0.40, absurdly implying thermal input is smaller than electricity produced.',
      '700 MWh adds 40% to 500 MWh rather than dividing 500 MWh by the 0.40 conversion efficiency.',
      '2,000 MWh corresponds to a lower 25% efficiency rather than the stated 40% plant efficiency.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'SP6', cognitiveProcess: 'calculate', difficulty: 'moderate',
    prompt: 'A nuclear waste sample contains 480 grams of Strontium-90, which has a half-life of 29 years. How many grams of Strontium-90 remain undecayed after 116 years?',
    answer: '30 grams of Strontium-90 remaining.',
    distractors: [
      '60 grams of Strontium-90 remaining.',
      '120 grams of Strontium-90 remaining.',
      '15 grams of Strontium-90 remaining.',
    ],
    rationale: 'Dividing elapsed time by half-life gives 116 / 29 = 4 half-lives; halving four times yields 480 / 2⁴ = 480 / 16 = 30 grams remaining.',
    wrongReasons: [
      '60 grams reflects only three half-lives (87 years) rather than four full 29-year half-lives.',
      '120 grams reflects only two half-lives (58 years) instead of 116 years.',
      '15 grams applies five half-lives (145 years) rather than four half-lives.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'SP7', cognitiveProcess: 'evaluate', difficulty: 'moderate',
    prompt: 'What primary environmental advantage AND primary unresolved waste challenge distinguish nuclear fission power from coal-fired electricity?',
    answer: 'Nuclear emits virtually zero operational CO2 or SO2, yet generates long-lived high-level radioactive spent fuel.',
    distractors: [
      'Nuclear reactors emit twice as much sulfur dioxide as coal while leaving zero radioactive waste.',
      'Spent uranium rods decay completely into harmless garden soil within seventy-two hours.',
      'Nuclear power plants require zero cooling water and never release thermal heat to rivers.',
    ],
    rationale: 'Splitting Uranium-235 heats steam turbines without combustion air pollutants or operational carbon emissions, yet requires secure dry-cask and deep geologic storage of radioactive waste for thousands of years alongside thermal-water management.',
    wrongReasons: [
      'nuclear fission involves zero fossil combustion, so operational SO2 and CO2 emissions are virtually absent.',
      'high-level fission products and actinides remain dangerously radioactive for centuries to hundreds of thousands of years.',
      'nuclear steam condensers require substantial cooling water and can cause thermal pollution without cooling towers.',
    ],
  },
  {
    unit: 6, topicId: '6.7', practiceId: 'SP3', cognitiveProcess: 'evaluate', difficulty: 'moderate',
    prompt: 'Why do environmental scientists warn that large-scale corn ethanol biofuel production is not automatically carbon-neutral or ecologically benign?',
    answer: 'Farm diesel, synthetic nitrogen, land clearing, and refinery heat erode net carbon gains.',
    distractors: [
      'Corn plants cannot absorb atmospheric carbon dioxide during summer photosynthesis.',
      'Ethanol fuel refuses to burn inside internal combustion engines under any blend ratio.',
      'Growing corn monocultures eliminates soil erosion and dead-zone nitrogen runoff entirely.',
    ],
    rationale: 'Life-cycle energy return on investment (EROI) for corn ethanol is modest once fossil fuels for tilling, Haber-Bosch fertilizer, distillation, and indirect land-use change are counted—alongside Gulf hypoxia from fertilizer runoff.',
    wrongReasons: [
      'growing corn does absorb CO2 photosynthetically; life-cycle emissions stem from fossil inputs and land conversion.',
      'E10 and E85 ethanol blends burn readily in standard and flex-fuel spark-ignition engines.',
      'intensive corn monocultures heavily increase nitrogen fertilizer leaching into waterways such as the Mississippi.',
    ],
  },
  {
    unit: 6, topicId: '6.8', practiceId: 'SP1', cognitiveProcess: 'distinguish', difficulty: 'foundational',
    prompt: 'How does passive solar home design differ fundamentally from an active photovoltaic (PV) rooftop solar system?',
    answer: 'Passive solar uses orientation and thermal mass; PV cells convert sunlight directly into power.',
    distractors: [
      'Passive solar relies on silicon inverter arrays while PV panels rely strictly on south-facing brick floors.',
      'Both passive and active solar systems require burning natural gas inside basement furnaces.',
      'Passive solar generates high-voltage AC power for export onto regional utility grids.',
    ],
    rationale: 'Passive solar architecture captures winter sunlight through south-facing glazing and heat-storing stone/concrete floors with roof overhangs shading summer sun, whereas active PV semiconductors generate DC electricity converted to AC.',
    wrongReasons: [
      'this reverses the two technologies: silicon cells and inverters define active PV, whereas thermal mass defines passive solar.',
      'neither passive solar architecture nor photovoltaic panels burns natural gas during solar energy capture.',
      'passive solar supplies direct space heating rather than generating exportable alternating-current electricity.',
    ],
  },
  {
    unit: 6, topicId: '6.9', practiceId: 'SP2', cognitiveProcess: 'evaluate', difficulty: 'moderate',
    prompt: 'Although large hydroelectric dams supply dispatchable low-carbon electricity and flood control, what major downstream ecological disruption do they routinely cause?',
    answer: 'Dams trap fertile silt, block migratory salmon, and alter downstream flow and temperatures.',
    distractors: [
      'Hydroelectric turbines emit massive plumes of sulfur dioxide and particulate coal ash.',
      'Reservoirs permanently double natural sediment delivery to coastal marshes and deltas.',
      'Dams enable ocean salmon to swim upstream twice as fast without fish ladders.',
    ],
    rationale: 'Impounding rivers halts nutrient-bearing silt (starving downstream deltas of sediment), fragments spawning runs for anadromous fish, floods upstream valleys, and can emit methane from rotting submerged vegetation.',
    wrongReasons: [
      'falling water spins turbines without burning fossil fuels, so dams emit no operational SO2 or coal fly ash.',
      'reservoirs trap sediment behind the dam wall, depriving downstream floodplains and coastal deltas of silt.',
      'tall concrete dams block fish migration unless specialized fish ladders or bypass channels are engineered.',
    ],
  },
  {
    unit: 6, topicId: '6.10', practiceId: 'SP1', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'Why is Iceland able to supply nearly all of its heating and substantial electricity from high-temperature geothermal plants, whereas most flat continental interiors rely mainly on ground-source heat pumps?',
    answer: 'Iceland sits directly atop a divergent volcanic plate boundary with shallow magma heat.',
    distractors: [
      'Iceland sits at the Equator where intense tropical sunlight melts deep arctic permafrost.',
      'Geothermal steam turbines require burning imported anthracite coal underground.',
      'Continental interiors possess zero subsurface rock temperatures above absolute zero.',
    ],
    rationale: 'Utility-scale geothermal steam power requires accessible high-temperature reservoirs near tectonic ridges, rifts, or hotspots (Iceland, Ring of Fire), whereas residential ground-source heat pumps work almost anywhere using steady shallow ground temperatures.',
    wrongReasons: [
      'Iceland lies near the Arctic Circle; its geothermal heat comes from Mid-Atlantic Ridge volcanism, not equatorial sunlight.',
      'geothermal plants harness Earth’s internal radioactive decay and magma heat rather than underground coal combustion.',
      'shallow earth everywhere stays near moderate ~10–15°C temperatures suitable for ground-source heat pumps.',
    ],
  },
  {
    unit: 6, topicId: '6.11', practiceId: 'SP3', cognitiveProcess: 'evaluate', difficulty: 'moderate',
    prompt: 'A hydrogen fuel-cell bus emits only water vapor at its tailpipe. Why do energy analysts still examine how the hydrogen fuel was produced before labeling the bus "zero-carbon"?',
    answer: 'Most hydrogen uses steam methane reforming, emitting CO2 unless powered by renewables.',
    distractors: [
      'Hydrogen fuel cells emit solid lead dust and sulfur dioxide directly through exhaust pipes.',
      'Water vapor released by buses immediately destroys the stratospheric ozone layer within hours.',
      'Hydrogen gas occurs naturally in giant pure underground oceans ready to pump directly into buses.',
    ],
    rationale: 'Hydrogen is an energy carrier rather than a primary fuel: "gray" hydrogen reformed from natural gas releases CO2 upstream, whereas "green" hydrogen split from water via wind or solar electricity achieves low life-cycle emissions.',
    wrongReasons: [
      'hydrogen fuel cells combine H2 and O2 electrochemically, producing strictly electricity, heat, and clean water vapor at the tailpipe.',
      'tailpipe water vapor condenses rapidly in the lower troposphere rather than depleting stratospheric ozone.',
      'free molecular H2 is scarce in nature and must be manufactured using external primary energy.',
    ],
  },
  {
    unit: 6, topicId: '6.12', practiceId: 'SP6', cognitiveProcess: 'calculate', difficulty: 'moderate',
    prompt: 'An offshore 5.0 MW wind turbine operates at a 40% annual capacity factor across all 8,760 hours in a year. If an average home uses 10 MWh per year, how many homes can this single turbine power annually?',
    answer: '1,752 homes powered per year.',
    distractors: [
      '4,380 homes powered per year.',
      '876 homes powered per year.',
      '350 homes powered per year.',
    ],
    rationale: 'Annual output = 5.0 MW × 8,760 hr/yr × 0.40 = 17,520 MWh/yr; dividing by 10 MWh/home yields 17,520 / 10 = 1,752 homes powered per year.',
    wrongReasons: [
      '4,380 homes ignores the 40% capacity factor, wrongly assuming the turbine runs at full 5.0 MW output 100% of the year.',
      '876 homes uses a 20% capacity factor (or 2.5 MW turbine) instead of 40% at 5.0 MW.',
      '350 homes understates annual output fivefold by omitting the turbine’s 5.0 MW nameplate rating.',
    ],
  },
  {
    unit: 6, topicId: '6.13', practiceId: 'SP6', cognitiveProcess: 'calculate', difficulty: 'foundational',
    prompt: 'A school replaces 20 old 60-watt incandescent hallway bulbs with 10-watt LED bulbs that run 5 hours per day for 30 days. How many kilowatt-hours of electricity does this retrofit save in one month?',
    answer: '150 kilowatt-hours saved per month.',
    distractors: [
      '180 kilowatt-hours saved per month.',
      '30 kilowatt-hours saved per month.',
      '15 kilowatt-hours saved per month.',
    ],
    rationale: 'Each bulb saves 60 W - 10 W = 50 W = 0.05 kW; across 20 bulbs that is 1.0 kW saved, and over 5 × 30 = 150 hours the monthly savings equal 1.0 kW × 150 hr = 150 kWh.',
    wrongReasons: [
      '180 kWh calculates total old incandescent consumption (1.2 kW × 150 hr) without subtracting the 30 kWh used by new LEDs.',
      '30 kWh equals the remaining electricity consumed by the 20 LED bulbs rather than the electricity saved.',
      '15 kWh understates monthly savings tenfold by misplacing a decimal during watts-to-kilowatts conversion.',
    ],
  },
  {
    unit: 6, topicId: '6.13', practiceId: 'SP7', cognitiveProcess: 'apply', difficulty: 'foundational',
    prompt: 'How does Combined Heat and Power (cogeneration) raise total fuel-use efficiency at a university campus or industrial plant from ~35% to ~75–80%?',
    answer: 'Waste thermal exhaust from electricity turbines is captured to heat campus buildings and hot water.',
    distractors: [
      'Cogeneration cools turbine steam straight into rivers so zero thermal heat is recovered.',
      'Cogeneration violates thermodynamics by creating extra natural gas inside cooling towers.',
      'Cogeneration shuts off all campus electricity generators whenever outside air turns cold.',
    ],
    rationale: 'Conventional power plants vent ~60–65% of fuel energy as waste heat; cogeneration pipes that leftover steam into nearby district heating or industrial drying loops, displacing separate boilers.',
    wrongReasons: [
      'dumping waste heat into rivers describes low-efficiency once-through cooling rather than heat-capturing cogeneration.',
      'cogeneration obeys thermodynamics strictly by putting unavoidable waste heat to productive space-heating work.',
      'cogeneration is especially valuable in cold seasons when both electric power and building heat are needed together.',
    ],
  },

  // ================= UNIT 7: ATMOSPHERIC POLLUTION (+10 items, 7.1-7.8) =================
  {
    unit: 7, topicId: '7.1', practiceId: 'SP1', cognitiveProcess: 'distinguish', difficulty: 'foundational',
    prompt: 'Under the U.S. Clean Air Act, how does a primary air pollutant (such as SO2 or NO from a smokestack) differ from a secondary air pollutant (such as tropospheric ozone O3 or sulfuric acid H2SO4)?',
    answer: 'Primary pollutants enter air directly from sources; secondary pollutants form via atmospheric chemical reactions.',
    distractors: [
      'Primary pollutants are always harmless natural gases; secondary pollutants come strictly from volcanoes.',
      'Secondary pollutants exit vehicle tailpipes directly before sunlight ever touches exhaust plumes.',
      'Primary pollutants exist exclusively indoors while secondary pollutants occur strictly in the stratosphere.',
    ],
    rationale: 'Primary pollutants (CO, NOx, SO2, primary PM, VOCs) are emitted straight from tailpipes, stacks, or fires, whereas secondary pollutants (ground-level O3, HNO3, H2SO4, PANs) synthesize chemically in the atmosphere.',
    wrongReasons: [
      'primary criteria pollutants like carbon monoxide, lead, and sulfur dioxide are hazardous regulated pollutants.',
      'ground-level ozone and acid sulfates form in sunlit or humid air from precursor gases rather than exiting tailpipes directly.',
      'both primary and secondary pollutants occur across outdoor urban airsheds within the lower troposphere.',
    ],
  },
  {
    unit: 7, topicId: '7.2', practiceId: 'SP2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'Why do tropospheric ozone (photochemical smog) concentrations in sunny car-dependent cities typically peak during mid-afternoon rather than at dawn?',
    answer: 'Morning rush-hour NOx and VOCs react under intense midday UV sunlight to build ozone by afternoon.',
    distractors: [
      'Vehicle traffic halts completely after 7:00 AM while trees emit nitric oxide at noon.',
      'Stratospheric ozone falls straight onto freeways every afternoon whenever wind slows down.',
      'Midday sunlight destroys all volatile organic compounds instantly without forming oxidants.',
    ],
    rationale: 'Photochemical smog follows a diurnal cycle: morning traffic injects NO and VOCs, NO oxidizes to NO2, and strong midday solar UV splits NO2 to yield free oxygen atoms that combine with O2 into irritating ground-level O3.',
    wrongReasons: [
      'commuter exhaust supplies NOx and anthropogenic VOCs, while midday UV photolysis drives peak ozone synthesis.',
      'urban smog ozone forms chemically inside the lower troposphere rather than falling out of the stratosphere.',
      'sunlight energizes—rather than prevents—photochemical reactions between VOCs and nitrogen oxides.',
    ],
  },
  {
    unit: 7, topicId: '7.3', practiceId: 'SP2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'During a winter thermal inversion over a mountain-ringed valley city, why do fine particulate (PM2.5) and carbon monoxide alerts spike sharply near street level?',
    answer: 'A warm air lid caps cooler valley air below, blocking vertical mixing and trapping exhaust.',
    distractors: [
      'Rapid upward convection sweeps all vehicle exhaust out of the valley within ten minutes.',
      'Cold upper air sinks continuously to blow city smog horizontally across neighboring oceans.',
      'Thermal inversions occur solely over flat tropical oceans far from hills or highways.',
    ],
    rationale: 'Normally air cools with height so warm exhaust rises and disperses; when a warm inversion lid sits over cold trapped surface air inside a basin, vertical mixing stalls and pollutants concentrate to hazardous levels.',
    wrongReasons: [
      'thermal inversions suppress vertical convection rather than accelerating upward pollutant dispersal.',
      'stable stagnant valley air—not strong cleansing winds—characterizes inversion pollution episodes.',
      'mountain valleys and coastal basins (like Los Angeles, Salt Lake City, and Mexico City) are classic inversion traps.',
    ],
  },
  {
    unit: 7, topicId: '7.4', practiceId: 'SP1', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'Why do environmental health standards regulate fine particulate matter (PM2.5, diameter <= 2.5 micrometers) more stringently than coarse dust (PM10)?',
    answer: 'Microscopic PM2.5 bypasses nose/throat filters, lodging deep inside lung alveoli and entering the bloodstream.',
    distractors: [
      'PM2.5 grains are visible gravel pebbles that bounce harmlessly off closed eyeglasses.',
      'Coarse PM10 particles pass straight through human skin cells into coronary arteries instantly.',
      'Fine combustion soot dissolves immediately into beneficial oxygen inside nasal passages.',
    ],
    rationale: 'Tiny combustion particulates from diesel exhaust, coal stacks, and wildfire smoke evade upper-airway cilia, penetrating deep alveolar tissue to trigger asthma, cardiovascular inflammation, and premature mortality.',
    wrongReasons: [
      'PM2.5 particles are smaller than a thirtieth the width of a human hair—completely invisible individually.',
      'coarse PM10 generally traps higher in the upper respiratory tract, whereas PM2.5 penetrates deep lung tissue.',
      'fine particulates carry toxic heavy metals and polycyclic hydrocarbons rather than turning into oxygen.',
    ],
  },
  {
    unit: 7, topicId: '7.4', practiceId: 'SP5', cognitiveProcess: 'analyze', difficulty: 'foundational',
    prompt: 'Why does atmospheric CO2 concentration in the Mauna Loa Keeling Curve exhibit a regular annual sawtooth oscillation superimposed on its steep upward multi-decade trend?',
    answer: 'Northern Hemisphere forests absorb CO2 during spring–summer growth and release CO2 via autumn–winter decay.',
    distractors: [
      'Volcanic eruptions in Hawai‘i switch on strictly every October and switch off every May.',
      'Fossil-fuel power plants worldwide shut down completely for six months each summer.',
      'Ocean tides evaporate liquid carbon dioxide into space every July solstice.',
    ],
    rationale: 'Because Earth’s landmass and deciduous forest cover concentrate heavily in the Northern Hemisphere, seasonal net photosynthesis pulls CO2 slightly downward each May–September before autumn respiration lifts it again—atop steady fossil-fuel buildup.',
    wrongReasons: [
      'Mauna Loa sensors filter local volcanic plumes, and global volcanic emissions lack a strict seasonal calendar.',
      'industrial energy use continues year-round; seasonal vegetation metabolism drives the annual sawtooth wiggle.',
      'Earth’s gravity retains atmospheric CO2 continuously rather than venting it to space on summer solstices.',
    ],
  },
  {
    unit: 7, topicId: '7.5', practiceId: 'SP1', cognitiveProcess: 'identify', difficulty: 'foundational',
    prompt: 'A basement radon test detects elevated radioactive Radon-222 gas seeping through foundation cracks. What is the natural source of indoor radon and its main chronic health risk?',
    answer: 'Radioactive decay of natural uranium in underlying bedrock/soil, elevating lung cancer risk.',
    distractors: [
      'Leaking kitchen microwave ovens, causing acute sunburn on exposed skin.',
      'Off-gassing from new nylon carpeting, causing immediate mercury poisoning.',
      'Incomplete natural-gas stove combustion, causing sudden carbon-monoxide suffocation.',
    ],
    rationale: 'Radon-222 is an odorless radioactive noble gas produced by uranium decay in granite and shale bedrock; trapped inside tight basements, its alpha-emitting decay daughters damage lung tissue—making sub-slab ventilation vital.',
    wrongReasons: [
      'microwave ovens use non-ionizing electromagnetic waves and emit zero radioactive radon gas.',
      'carpets and pressed wood off-gas volatile organic compounds such as formaldehyde—not radioactive radon.',
      'incomplete gas combustion emits carbon monoxide and NO2 rather than geological Radon-222.',
    ],
  },
  {
    unit: 7, topicId: '7.6', practiceId: 'SP7', cognitiveProcess: 'apply', difficulty: 'moderate',
    prompt: 'Match two major air-pollution control technologies—wet limestone scrubbers on coal plants and three-way catalytic converters on gasoline cars—to the primary pollutants each reduces.',
    answer: 'Wet scrubbers capture SO2 (and particulates); catalytic converters convert CO, NOx, and unburned hydrocarbons.',
    distractors: [
      'Catalytic converters remove sulfur from coal stacks while wet scrubbers run inside car mufflers.',
      'Both devices eliminate 100% of CO2 emissions by turning carbon into solid gold dust.',
      'Wet scrubbers increase acid rain while catalytic converters inject leaded gasoline into exhaust.',
    ],
    rationale: 'Flue-gas desulfurization (wet limestone scrubbers) reacts alkaline CaCO3 slurry with acidic SO2 into solid gypsum, while platinum-rhodium catalytic converters oxidize CO/hydrocarbons and reduce NOx to N2, CO2, and H2O.',
    wrongReasons: [
      'this swaps the two technologies: scrubbers treat stationary coal flue gas, whereas catalytic converters fit vehicle exhausts.',
      'neither wet scrubbers nor catalytic converters eliminate CO2—in fact catalytic converters oxidize CO into CO2.',
      'wet scrubbers cut SO2 acid precursors dramatically, and lead actually poisons catalytic converters (requiring unleaded fuel).',
    ],
  },
  {
    unit: 7, topicId: '7.7', practiceId: 'SP6', cognitiveProcess: 'calculate', difficulty: 'foundational',
    prompt: 'Long-term acid deposition lowers a granite mountain lake’s pH from 7.4 down to 4.4. By what factor has the lake’s hydrogen-ion concentration [H+] increased?',
    answer: '1,000 times higher hydrogen-ion concentration.',
    distractors: [
      '3 times higher hydrogen-ion concentration.',
      '30 times higher hydrogen-ion concentration.',
      '100 times higher hydrogen-ion concentration.',
    ],
    rationale: 'Because pH is a base-10 logarithmic scale (pH = -log10[H+]), a 3.0-unit pH drop from 7.4 to 4.4 corresponds to a 10³ = 1,000-fold increase in [H+], mobilizing toxic soil aluminum.',
    wrongReasons: [
      '3 times treats the logarithmic pH scale as a simple linear subtraction (7.4 - 4.4 = 3).',
      '30 times multiplies the 3-unit pH drop by 10 instead of raising 10 to the third power.',
      '100 times corresponds to a 2.0-unit pH drop (10²) rather than a full 3.0-unit drop.',
    ],
  },
  {
    unit: 7, topicId: '7.7', practiceId: 'SP2', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'Why are lakes resting on granite bedrock in New York’s Adirondacks far more vulnerable to fish kills from acid rain than lakes resting on limestone (CaCO3) bedrock?',
    answer: 'Limestone dissolves basic carbonate ions that buffer incoming acid; granite has very low buffering capacity.',
    distractors: [
      'Granite bedrock attracts twice as many coal-plant thunderclouds as limestone plains.',
      'Limestone dissolves sulfuric acid into pure liquid aluminum that doubles trout spawning.',
      'Granite lakes maintain constant pH 10 automatically regardless of nitric acid inputs.',
    ],
    rationale: 'Calcium carbonate in limestone soils neutralizes H+ ions (high acid-neutralizing capacity), whereas quartz-rich granite lacks carbonate buffers—allowing acid rain to plummet lake pH and leach lethal aluminum ions from soils.',
    wrongReasons: [
      'bedrock chemistry alters watershed acid neutralization rather than steering storm clouds toward granite hills.',
      'dissolved aluminum is actually toxic to fish gills in acidified granite waters—limestone neutralizes acidity before aluminum mobilizes.',
      'granite’s poor buffering lets pH drop sharply under acid rain rather than holding alkaline pH 10.',
    ],
  },
  {
    unit: 7, topicId: '7.8', practiceId: 'SP6', cognitiveProcess: 'calculate', difficulty: 'foundational',
    prompt: 'Installing a vegetated highway sound barrier reduces neighborhood noise from 75 decibels (dB) down to 55 dB. By what factor did sound intensity decrease?',
    answer: '100 times lower sound intensity (a 20-dB logarithmic drop).',
    distractors: [
      '20 times lower sound intensity (subtracting 55 from 75 linearly).',
      '2 times lower sound intensity (dividing 20 dB by 10 linearly).',
      '1,000 times lower sound intensity (a 30-dB logarithmic drop).',
    ],
    rationale: 'Each 10-decibel change changes sound intensity by a factor of 10: a 20-dB drop (75 -> 55 dB) equals 10^(20/10) = 10² = 100-fold reduction in acoustic intensity.',
    wrongReasons: [
      '20 times treats the logarithmic decibel scale linearly instead of computing powers of 10 per 10 dB.',
      '2 times divides the 20-dB drop by 10 without raising base 10 to that exponent.',
      '1,000 times corresponds to a 30-dB reduction (10³) rather than the measured 20-dB reduction.',
    ],
  },

  // ================= UNIT 8: AQUATIC AND TERRESTRIAL POLLUTION (+16 items, 8.1-8.15) =================
  {
    unit: 8, topicId: '8.1', practiceId: 'SP1', cognitiveProcess: 'distinguish', difficulty: 'foundational',
    prompt: 'How do regulators distinguish point-source water pollution from nonpoint-source water pollution under the Clean Water Act?',
    answer: 'Point sources discharge from a single identifiable pipe or outfall; nonpoint sources wash diffusely off wide landscapes.',
    distractors: [
      'Nonpoint sources exit single factory discharge pipes while point sources come strictly from rainfall.',
      'Point-source discharges are impossible to locate or permit under federal environmental statutes.',
      'Nonpoint runoff contains zero agricultural fertilizers, motor oil, or urban lawn herbicides.',
    ],
    rationale: 'Factory outflow pipes and sewage-plant discharges are point sources regulated via NPDES permits, whereas diffuse runoff from thousands of farm fields, feedlots, and city streets represents harder-to-regulate nonpoint pollution.',
    wrongReasons: [
      'this reverses the two definitions: single identifiable discharge pipes are point sources, while broad runoff is nonpoint.',
      'point sources are specifically the easiest discharges to identify, sample, and regulate with numeric permits.',
      'diffuse farm fertilizers, manure, road salt, and lawn pesticides are classic nonpoint-source pollutants.',
    ],
  },
  {
    unit: 8, topicId: '8.2', practiceId: 'SP2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'When a marine crude-oil spill coats coastal salt marshes and seabirds, which paired ecological impacts follow immediately?',
    answer: 'Oil strips insulating plumage waterproofing, coats benthic gills/roots, and releases toxic volatile hydrocarbons.',
    distractors: [
      'Crude oil dissolves completely into pure potable water within five minutes of reaching shore.',
      'Thick surface slicks increase sunlight penetration so submerged seagrasses grow twice as tall.',
      'Oil coats bird feathers with buoyant warmth that improves diving efficiency in cold currents.',
    ],
    rationale: 'Floating oil slicks block gas exchange and light, destroy feather waterproofing (causing hypothermia), poison marine larvae with aromatic hydrocarbons, and smother benthic marsh roots and intertidal invertebrates.',
    wrongReasons: [
      'heavy crude hydrocarbons resist dissolving in water and persist in marsh sediments for years.',
      'opaque surface oil slicks block sunlight and impair marine photosynthesis rather than accelerating seagrass growth.',
      'oiled feathers mat together, destroying insulation and buoyancy so seabirds suffer hypothermia and drowning.',
    ],
  },
  {
    unit: 8, topicId: '8.3', practiceId: 'SP1', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'Why can trace concentrations of endocrine disruptors (such as atrazine, BPA, or phthalates) in freshwater streams harm amphibians and fish even at doses far below lethal levels?',
    answer: 'They mimic or block natural hormones, disrupting reproduction, sex ratios, and growth.',
    distractors: [
      'They freeze river water solid at 20°C so fish become encased in transparent ice.',
      'They act solely as harmless vitamins that accelerate amphibian limb regeneration.',
      'They evaporate completely before ever entering aquatic food webs or sediments.',
    ],
    rationale: 'Because vertebrate hormones act at parts-per-billion concentrations, synthetic hormone mimics or blockers can feminize male frogs, impair fertility, and alter thyroid/metabolic development without causing immediate death.',
    wrongReasons: [
      'endocrine disruptors interfere biochemically with hormone receptors rather than changing water’s freezing point.',
      'hormone-disrupting chemicals impair normal reproductive and developmental physiology rather than acting as vitamins.',
      'agricultural herbicides and plasticizers leach steadily into rivers and persist in aquatic organisms.',
    ],
  },
  {
    unit: 8, topicId: '8.4', practiceId: 'SP2', cognitiveProcess: 'explain', difficulty: 'foundational',
    prompt: 'When coastal developers clear tropical mangrove forests for resorts or shrimp ponds, which vital ecological functions are lost simultaneously?',
    answer: 'Storm-surge wave buffering, reef-fish nurseries, sediment trapping, and carbon storage.',
    distractors: [
      'Subarctic permafrost stabilization and alpine glacier snowpack formation.',
      'Deep-ocean hydrothermal vent sulfur chemosynthesis along abyssal trenches.',
      'Dry desert sand-dune migration across inland continental rain shadows.',
    ],
    rationale: 'Tangled mangrove prop roots anchor muddy shorelines against cyclone waves, filter upland runoff protecting coral reefs, shelter juvenile fish/crustaceans, and lock massive carbon stocks inside anoxic peat sediments.',
    wrongReasons: [
      'mangroves grow strictly along frost-free tropical and subtropical tidal coasts rather than arctic permafrost.',
      'hydrothermal chemosynthesis occurs miles deep along ocean ridges unrelated to coastal mangrove trees.',
      'mangroves are salt-tolerant intertidal coastal wetlands rather than arid inland desert dunes.',
    ],
  },
  {
    unit: 8, topicId: '8.5', practiceId: 'SP2', cognitiveProcess: 'sequence', difficulty: 'moderate',
    prompt: 'Which causal sequence correctly explains how agricultural nitrogen and phosphorus runoff creates a summer hypoxic "dead zone" in the Gulf of Mexico?',
    answer: 'Excess nutrients -> algal bloom -> algae die and sink -> aerobic decomposers consume dissolved oxygen -> hypoxia.',
    distractors: [
      'Excess nutrients -> algae produce permanent toxic ozone -> water boils -> fish migrate inland.',
      'Algae die first -> oxygen doubles permanently -> fertilizers vanish -> coral reefs expand rapidly.',
      'Nutrient runoff blocks all bacteria from respiring -> dissolved oxygen hits 100% saturation.',
    ],
    rationale: 'Cultural eutrophication sparks explosive surface algal blooms that shade submerged plants; as massive algal mats die and sink, aerobic bacterial decomposition strips bottom-water dissolved oxygen below 2 mg/L (hypoxia), suffocating benthic life.',
    wrongReasons: [
      'algal blooms deplete dissolved oxygen via microbial decay rather than generating ozone or boiling seawater.',
      'cultural eutrophication crashes bottom dissolved oxygen—it does not double oxygen or expand sensitive coral reefs.',
      'blooming dead algae actually stimulate intense aerobic bacterial respiration that drains dissolved oxygen.',
    ],
  },
  {
    unit: 8, topicId: '8.6', practiceId: 'SP2', cognitiveProcess: 'explain', difficulty: 'foundational',
    prompt: 'Why does heated cooling-water discharge from a thermoelectric power plant (thermal pollution) create a double physiological squeeze on downstream trout?',
    answer: 'Warmer water holds less dissolved oxygen while simultaneously accelerating cold-blooded fish metabolic oxygen demand.',
    distractors: [
      'Warmer water holds twice as much dissolved oxygen while putting fish into zero-oxygen hibernation.',
      'Heated discharge freezes river rapids so trout cannot swim upstream to cool tributaries.',
      'Thermal pollution converts dissolved nitrogen gas into solid ice crystals along riverbeds.',
    ],
    rationale: 'Gas solubility in water decreases as temperature rises, yet ectothermic fish respire faster in warmer water—simultaneously shrinking oxygen supply and raising metabolic oxygen demand, often triggering thermal shock.',
    wrongReasons: [
      'oxygen solubility drops—not doubles—as water warms, and warmer temperatures raise ectothermic fish respiration.',
      'thermal effluent warms receiving streams rather than freezing rapids into solid ice.',
      'heated water accelerates dissolved-gas escape rather than turning nitrogen into solid ice crystals.',
    ],
  },
  {
    unit: 8, topicId: '8.7', practiceId: 'SP1', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'Why have banned Persistent Organic Pollutants (POPs) such as PCBs and DDT been detected inside Arctic polar-bear fat tissue thousands of kilometers from where they were applied?',
    answer: 'POPs resist chemical breakdown, travel poleward via atmospheric condensation, and dissolve in fatty tissue.',
    distractors: [
      'Polar bears travel south every winter to eat agricultural pesticides directly inside tropical sheds.',
      'POPs break down into harmless table salt within twenty-four hours of leaving factory chimneys.',
      'Arctic ocean currents block all airborne contaminants from ever crossing 50°N latitude.',
    ],
    rationale: 'Under the "grasshopper effect" (global distillation), semi-volatile, fat-soluble, long-lived POPs evaporate in warm regions, condense in cold polar latitudes, resist biodegradation, and accumulate across Arctic marine food webs.',
    wrongReasons: [
      'polar bears stay inside Arctic sea-ice habitats; long-range atmospheric and ocean transport delivers POPs northward.',
      'resistance to photolysis and microbial decay over decades is the defining hazard of Persistent Organic Pollutants.',
      'global wind circulation and cold condensation actively transport semi-volatile POPs into high-latitude ecosystems.',
    ],
  },
  {
    unit: 8, topicId: '8.8', practiceId: 'SP1', cognitiveProcess: 'distinguish', difficulty: 'foundational',
    prompt: 'How does bioaccumulation differ from biomagnification for a fat-soluble toxin such as methylmercury in an aquatic lake?',
    answer: 'Bioaccumulation is buildup within one organism over its lifetime; biomagnification is increasing concentration up trophic levels.',
    distractors: [
      'Biomagnification occurs inside one single plant leaf while bioaccumulation happens strictly in nonliving gravel.',
      'Both terms describe toxins shrinking tenfold in concentration at every higher predator level.',
      'Bioaccumulation happens strictly to water-soluble vitamins excreted rapidly in urine.',
    ],
    rationale: 'Individual fish steadily absorb fat-soluble methylmercury faster than they excrete it (bioaccumulation); because each predator eats many contaminated prey across its life, tissue concentrations amplify sharply up the food chain (biomagnification).',
    wrongReasons: [
      'this reverses individual versus food-chain scales and ignores living organisms in bioaccumulation.',
      'lipophilic persistent toxins magnify upward—not shrink—reaching highest parts-per-million levels in apex predators.',
      'water-soluble compounds excrete readily in urine and do not bioaccumulate or biomagnify efficiently.',
    ],
  },
  {
    unit: 8, topicId: '8.9', practiceId: 'SP7', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'What key engineering barriers distinguish a modern EPA-regulated sanitary landfill from an open municipal dump?',
    answer: 'Impermeable clay/plastic bottom liners, leachate collection pipes, methane capture wells, and daily soil cover.',
    distractors: [
      'Perforated gravel floors designed to drain liquid landfill leachate swiftly into drinking aquifers.',
      'Open-air daily trash burning to vent unburned plastics directly into nearby neighborhoods.',
      'Locating landfills strictly atop permeable coastal wetlands to speed tidal flushing.',
    ],
    rationale: 'Sanitary landfills isolate municipal solid waste from groundwater and vectors using compacted clay and HDPE geomembrane liners, leachate pumps, anaerobic methane-to-energy gas wells, and clay caps after closure.',
    wrongReasons: [
      'sanitary landfills explicitly prevent leachate from reaching aquifers through impermeable liners and collection pipes.',
      'uncontrolled open burning releases dioxins and particulates and is banned in modern sanitary landfills.',
      'siting rules keep sanitary landfills away from wetlands, floodplains, and shallow permeable drinking aquifers.',
    ],
  },
  {
    unit: 8, topicId: '8.10', practiceId: 'SP7', cognitiveProcess: 'evaluate', difficulty: 'foundational',
    prompt: 'Within the waste-management hierarchy ("Reduce, Reuse, Recycle"), why does source reduction rank above recycling even when curbside recycling is widely available?',
    answer: 'Avoiding waste upfront saves all mining, manufacturing, shipping, and reprocessing impacts.',
    distractors: [
      'Recycling requires zero collection trucks, sorting electricity, or melting heat.',
      'Source reduction forces cities to double landfill tonnage to keep trash trucks busy.',
      'Aluminum and paper can be recycled infinitely with zero collection infrastructure.',
    ],
    rationale: 'While recycling saves major energy compared with virgin ore (especially aluminum), collecting, sorting, and remanufacturing still consume energy and emit pollution—making avoiding unnecessary material use first the cleanest strategy.',
    wrongReasons: [
      'curbside recycling still requires collection fleets, material-recovery sorting facilities, and remelting energy.',
      'source reduction shrinks—rather than doubles—total waste tonnage headed for both landfills and recycling plants.',
      'paper fibers shorten after several cycles, and all recycling relies on substantial collection and sorting systems.',
    ],
  },
  {
    unit: 8, topicId: '8.11', practiceId: 'SP1', cognitiveProcess: 'sequence', difficulty: 'moderate',
    prompt: 'In a municipal wastewater treatment plant, what distinct removal step happens during primary, secondary, and tertiary treatment in sequence?',
    answer: 'Primary settles solids; secondary uses aerobic microbes for BOD; tertiary strips N/P and disinfects.',
    distractors: [
      'Primary sprays UV light first; secondary dumps raw sludge into rivers; tertiary adds solid rocks.',
      'Secondary filters large branches with bar screens while primary relies strictly on chlorine gas.',
      'All three stages skip biological microbes because bacteria cannot decompose dissolved sewage.',
    ],
    rationale: 'Primary treatment physically separates grit and suspended solids; secondary treatment aerates wastewater so aerobic bacteria digest dissolved organic waste (slashing BOD); optional tertiary polishing strips nitrates/phosphates before chlorination or UV disinfection.',
    wrongReasons: [
      'UV or chlorine disinfection happens at the very end after solids and organic matter are removed, not first.',
      'bar screens and grit chambers belong to primary physical treatment, whereas microbial digestion defines secondary treatment.',
      'aerobic microbial digestion inside aeration tanks is the central engine of secondary sewage treatment.',
    ],
  },
  {
    unit: 8, topicId: '8.12', practiceId: 'SP6', cognitiveProcess: 'calculate', difficulty: 'foundational',
    prompt: 'An agricultural herbicide has an acute oral LD50 of 15 mg/kg of body mass. What total ingested dose would correspond to the LD50 for an 80 kg adult?',
    answer: '1,200 milligrams (1.2 grams) total dose.',
    distractors: [
      '120 milligrams (0.12 grams) total dose.',
      '5.3 milligrams (0.0053 grams) total dose.',
      '95 milligrams (0.095 grams) total dose.',
    ],
    rationale: 'Multiplying LD50 concentration by body mass gives 15 mg/kg × 80 kg = 1,200 mg (or 1.2 g)—remembering that a lower LD50 value signals higher acute toxicity.',
    wrongReasons: [
      '120 mg understates the lethal median dose tenfold by dropping a zero during multiplication.',
      '5.3 mg divides body mass by LD50 (80 / 15) instead of multiplying mg/kg by kilograms.',
      '95 mg adds 15 and 80 instead of multiplying the per-kilogram dose by body mass.',
    ],
  },
  {
    unit: 8, topicId: '8.12', practiceId: 'SP5', cognitiveProcess: 'compare', difficulty: 'foundational',
    prompt: 'Chemical A has an acute LD50 of 4 mg/kg in lab rats, while Chemical B has an LD50 of 400 mg/kg. Which chemical is more acutely toxic, and by what factor?',
    answer: 'Chemical A is 100 times more acutely toxic because a far smaller dose kills 50% of test animals.',
    distractors: [
      'Chemical B is 100 times more acutely toxic because 400 is larger than 4.',
      'Both chemicals share identical acute toxicity because both report a 50% mortality endpoint.',
      'Chemical A is completely nontoxic because its LD50 number stays below 10 mg/kg.',
    ],
    rationale: 'LD50 is inversely related to acute toxicity: needing only 4 mg/kg versus 400 mg/kg to cause 50% mortality means Chemical A is 100 times more potent acutely.',
    wrongReasons: [
      'a higher LD50 means a much larger dose is required to cause harm—so Chemical B is 100 times LESS acutely toxic.',
      'the 50% endpoint is constant by definition; the dose required to reach 50% mortality measures relative toxicity.',
      'a very small LD50 (< 10 mg/kg) denotes extreme acute toxicity rather than safety.',
    ],
  },
  {
    unit: 8, topicId: '8.13', practiceId: 'SP2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'On a classic S-shaped (sigmoidal) toxicology dose-response curve, what does the "threshold dose" represent?',
    answer: 'The lowest exposure level above which measurable harmful physiological effects first appear.',
    distractors: [
      'The maximum dose at which 100% of exposed individuals have already died.',
      'The fixed concentration that cures chronic disease in half of test subjects.',
      'Zero exposure on every chemical curve, since no threshold ever exists in toxicology.',
    ],
    rationale: 'Below a chemical’s threshold dose, cellular detoxification and repair mechanisms prevent detectable harm; above the threshold, adverse responses climb sharply across the steep middle segment toward ED50/LD50.',
    wrongReasons: [
      '100% mortality lies at the upper plateau (LD100), whereas threshold sits at the lower onset of measurable effect.',
      'toxicological dose-response curves plot adverse or lethal responses rather than therapeutic cures.',
      'many non-carcinogenic toxins exhibit measurable threshold doses below which physiological repair prevents observable harm.',
    ],
  },
  {
    unit: 8, topicId: '8.14', practiceId: 'SP1', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'Why is dysentery and cholera transmission tightly linked to untreated sewage contamination of drinking water rather than strictly airborne transmission?',
    answer: 'Fecal-oral bacterial and protozoan pathogens enter surface wells when sewage and drinking supplies mix.',
    distractors: [
      'Cholera bacteria travel exclusively inside dry desert dust storms miles above Earth.',
      'Clean chlorinated municipal tap water generates dysentery bacteria spontaneously.',
      'Boiling contaminated drinking water multiplies cholera pathogens tenfold instantly.',
    ],
    rationale: 'Pathogens like Vibrio cholerae spread via fecal-oral waterborne routes—making basic sanitation, pit-latrine separation from wells, filtration, and disinfection among the highest-impact environmental health interventions.',
    wrongReasons: [
      'cholera is primarily a waterborne enteric pathogen rather than a high-altitude dry dust contaminant.',
      'municipal filtration and chlorination destroy waterborne pathogens rather than generating them.',
      'bringing unsafe water to a rolling boil reliably kills cholera and dysentery pathogens.',
    ],
  },
  {
    unit: 8, topicId: '8.15', practiceId: 'SP2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'How is global climate warming projected to alter the geographic range of vector-borne infectious diseases such as malaria, dengue, and Zika?',
    answer: 'Warmer temperatures and shifting rainfall expand mosquito habitats poleward and into higher mountain elevations.',
    distractors: [
      'Warming temperatures freeze tropical Aedes and Anopheles mosquitoes out of equatorial regions.',
      'Mosquito vectors immediately vanish worldwide whenever average temperatures rise by 1.5°C.',
      'Climate warming affects strictly marine whales and never alters terrestrial insect ranges.',
    ],
    rationale: 'Because mosquito survival, biting rates, and pathogen incubation speed depend on warmth and standing water, milder winters and warming highland climates expose previously too-cool regions to vector-borne outbreaks.',
    wrongReasons: [
      'warming expands—not freezes out—thermally suitable habitat for tropical and subtropical mosquitoes.',
      'warmer temperatures generally shorten mosquito reproductive and parasite-incubation cycles rather than eliminating vectors.',
      'ectothermic insect vectors respond rapidly to rising ambient temperatures across both latitude and altitude.',
    ],
  },

  // ================= UNIT 9: GLOBAL CHANGE (+12 items, 9.1-9.10) =================
  {
    unit: 9, topicId: '9.1', practiceId: 'SP1', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'Why can a single chlorine radical released from a chlorofluorocarbon (CFC) molecule destroy tens of thousands of stratospheric ozone (O3) molecules?',
    answer: 'Chlorine acts as a catalyst—breaking O3 into O2 and regenerating free Cl repeatedly without being consumed.',
    distractors: [
      'Each chlorine atom fuses permanently with one ozone molecule and sinks instantly to Earth.',
      'CFCs burn fossil coal inside the stratosphere to smother ozone under black soot.',
      'Chlorine blocks all UV-B photons directly, making stratospheric ozone unnecessary.',
    ],
    rationale: 'UV photolysis splits Cl off inert CFCs in the stratosphere; Cl strips an oxygen atom from O3 (forming ClO + O2), and free O then strips O off ClO, regenerating Cl to repeat the catalytic cycle thousands of times.',
    wrongReasons: [
      'chlorine regenerates at the end of each catalytic loop rather than being consumed after a single ozone reaction.',
      'ozone depletion is driven by halogen free-radical photochemistry—not coal soot combustion.',
      'ozone itself absorbs biological UV-B/UV-C radiation; depleting O3 raises surface UV-B skin-cancer and phytoplankton risks.',
    ],
  },
  {
    unit: 9, topicId: '9.2', practiceId: 'SP7', cognitiveProcess: 'evaluate', difficulty: 'moderate',
    prompt: 'Why did the 1987 Montreal Protocol succeed in phasing out CFCs—and why did nations later adopt the 2016 Kigali Amendment targeting their HFC replacements?',
    answer: 'HFCs spared stratospheric ozone yet proved to be potent greenhouse gases with high global warming potential.',
    distractors: [
      'HFCs contained double the chlorine of CFCs and doubled the Antarctic ozone hole by 2010.',
      'The Montreal Protocol failed completely so global CFC production tripled after 1995.',
      'Kigali forced countries to switch back to old ozone-depleting CFC-12 refrigerants.',
    ],
    rationale: 'Montreal phased out chlorine/bromine ozone-depleting chemicals globally (allowing ozone recovery by mid-century), yet chlorine-free hydrofluorocarbons (HFCs) trap thousands of times more infrared heat than CO2—prompting Kigali’s phasedown.',
    wrongReasons: [
      'HFCs contain hydrogen, fluorine, and carbon—zero chlorine—so they do not catalyze stratospheric ozone loss.',
      'the Montreal Protocol is widely regarded as the most successful international environmental treaty, slashing ODS over 98%.',
      'Kigali replaces high-GWP HFCs with climate-friendly low-GWP refrigerants rather than reverting to banned CFCs.',
    ],
  },
  {
    unit: 9, topicId: '9.3', practiceId: 'SP1', cognitiveProcess: 'explain', difficulty: 'foundational',
    prompt: 'How does Earth’s natural greenhouse effect keep global average surface temperature near +15°C instead of roughly -18°C?',
    answer: 'Atmosphere lets shortwave sunlight reach Earth while greenhouse gases absorb and reradiate outgoing longwave infrared.',
    distractors: [
      'Greenhouse gases bounce 100% of incoming visible sunlight back into deep space before hitting land.',
      'Nitrogen (N2) and oxygen (O2) act as the two strongest heat-trapping greenhouse gases.',
      'Stratospheric ozone conducts molten magma heat directly down into polar oceans.',
    ],
    rationale: 'Triatomic and polyatomic greenhouse molecules (H2O, CO2, CH4, N2O) are transparent to incoming shortwave solar radiation yet absorb outgoing terrestrial infrared radiation and re-emit part downward, warming the lower atmosphere.',
    wrongReasons: [
      'reflecting all visible sunlight would plunge Earth into a frozen snowball state rather than warming the surface.',
      'diatomic N2 and O2 (99% of dry air) are essentially transparent to infrared radiation and are not greenhouse gases.',
      'radiative infrared absorption—not magma conduction—produces the atmospheric greenhouse effect.',
    ],
  },
  {
    unit: 9, topicId: '9.4', practiceId: 'SP6', cognitiveProcess: 'calculate', difficulty: 'foundational',
    prompt: 'Agricultural fertilizer soils on a regional farm belt emit 4 metric tons of nitrous oxide (N2O), which has a 100-year Global Warming Potential (GWP) of 265. What is this emission in metric tons of CO2-equivalent (CO2e)?',
    answer: '1,060 metric tons of CO2-equivalent.',
    distractors: [
      '269 metric tons of CO2-equivalent.',
      '66.25 metric tons of CO2-equivalent.',
      '112 metric tons of CO2-equivalent.',
    ],
    rationale: 'Multiplying gas mass by its 100-year GWP gives 4 metric tons × 265 = 1,060 metric tons CO2e—illustrating why curbing agricultural N2O delivers outsized climate benefit per ton.',
    wrongReasons: [
      '269 metric tons adds 4 + 265 instead of multiplying mass by the gas’s global warming potential.',
      '66.25 metric tons divides 265 by 4 instead of multiplying emissions by GWP.',
      '112 metric tons uses methane’s GWP (~28) instead of nitrous oxide’s GWP of 265.',
    ],
  },
  {
    unit: 9, topicId: '9.4', practiceId: 'SP5', cognitiveProcess: 'compare', difficulty: 'moderate',
    prompt: 'Even though methane (CH4) has a ~28x higher 100-year GWP than CO2 and water vapor (H2O) is the most abundant greenhouse gas, why does CO2 drive the largest share of long-term anthropogenic warming?',
    answer: 'Huge fossil-fuel CO2 volume persists for centuries, whereas water vapor acts as a short-lived temperature feedback.',
    distractors: [
      'CO2 has a higher per-molecule GWP than CFCs, HFCs, and nitrous oxide combined.',
      'Atmospheric water vapor remains trapped aloft for ten thousand years without ever raining out.',
      'Human combustion releases zero carbon dioxide compared with natural volcanic plumes.',
    ],
    rationale: 'Water vapor cycles out as rain within ~9 days (scaling as a feedback to temperature), and CH4 oxidizes in ~12 years, whereas tens of billions of tons of annual fossil CO2 linger for centuries—setting the planetary thermostat.',
    wrongReasons: [
      'CO2 defines the baseline GWP of 1—far lower per molecule than CH4, N2O, or fluorinated gases, yet emitted in vastly larger mass.',
      'water vapor has an atmospheric residence time of roughly one to two weeks before condensing as precipitation.',
      'human fossil-fuel combustion emits roughly 60–100 times more CO2 per year than all global volcanoes combined.',
    ],
  },
  {
    unit: 9, topicId: '9.5', practiceId: 'SP2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'Why is the Arctic ice-albedo loop classified as a positive (amplifying) climate feedback?',
    answer: 'Melting bright reflective sea ice exposes dark ocean water that absorbs more sunlight and accelerates further warming.',
    distractors: [
      'Melting sea ice creates whiter ocean surfaces that reflect more sunlight and cool the planet back down.',
      'Positive feedback means an ecologically desirable outcome that stabilizes global glaciers automatically.',
      'Dark ocean water reflects ninety-five percent of incoming summer sunlight back into space.',
    ],
    rationale: 'In systems science, "positive" means self-amplifying (not beneficial): replacing high-albedo snow/ice (~0.85) with low-albedo dark seawater (~0.06) boosts solar heat absorption, driving Arctic amplification.',
    wrongReasons: [
      'open seawater is much darker—not brighter—than white sea ice, so melting reduces planetary albedo.',
      'positive feedback destabilizes a system by amplifying initial change rather than implying a beneficial outcome.',
      'fresh snow and ice reflect ~80–90% of sunlight, whereas dark open ocean absorbs over 90% of solar energy.',
    ],
  },
  {
    unit: 9, topicId: '9.5', practiceId: 'SP2', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'What are the two primary physical mechanisms driving measurable global mean sea-level rise over the past century?',
    answer: 'Thermal expansion of warming ocean water plus meltwater from land-based glaciers and ice sheets.',
    distractors: [
      'Melting of floating Arctic sea ice plus increased urban stormwater paving alone.',
      'Submarine volcanic islands sinking overnight across the entire Pacific basin.',
      'Evaporation of fresh river water reducing total ocean volume across tropical coastlines.',
    ],
    rationale: 'As oceans absorb over 90% of excess trapped heat, seawater expands in volume (thermal expansion), while melting Greenland/Antarctic ice sheets and mountain glaciers add new water mass—unlike floating sea ice, which already displaces its own mass.',
    wrongReasons: [
      'floating sea ice obeys Archimedes’ principle and contributes negligibly to sea-level rise directly upon melting.',
      'modern global sea-level rise tracks ocean warming and land-ice mass loss rather than sudden volcanic island sinking.',
      'net evaporation removes surface water rather than raising global sea level.',
    ],
  },
  {
    unit: 9, topicId: '9.6', practiceId: 'SP2', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'How do marine heatwaves cause widespread "coral bleaching" across tropical reefs such as the Great Barrier Reef?',
    answer: 'Heat-stressed corals expel symbiotic zooxanthellae algae, whitening and starving if heat lasts.',
    distractors: [
      'Warm seawater coats living reefs in industrial chlorine bleach dumped by cargo vessels.',
      'Warmer currents freeze coral calcium skeletons into solid glacial icebergs.',
      'Zooxanthellae algae multiply tenfold during heatwaves, doubling coral skeletal color.',
    ],
    rationale: 'Corals rely on mutualistic dinoflagellate algae (zooxanthellae) for up to 90% of their energy and vivid color; prolonged sea-surface heat stress triggers expulsion of the algae, leaving pale calcium skeletons vulnerable to starvation and death.',
    wrongReasons: [
      'coral bleaching is a thermal-stress physiological breakdown of symbiosis rather than literal chemical bleach dumping.',
      'marine heatwaves involve abnormally elevated—not freezing—tropical sea-surface temperatures.',
      'heat stress forces corals to expel symbiotic algae rather than promoting healthy algal proliferation.',
    ],
  },
  {
    unit: 9, topicId: '9.7', practiceId: 'SP1', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'How does rising atmospheric CO2 chemically drive ocean acidification and hinder shell-building marine organisms such as oysters and pteropods?',
    answer: 'Dissolved CO2 forms carbonic acid, releasing H+ ions that bind carbonate (CO3²-) needed for CaCO3 shells.',
    distractors: [
      'Dissolved CO2 converts seawater into strong alkaline lye (pH 12) that thickens oyster shells.',
      'Ocean acidification is caused solely by acid-mine runoff rather than atmospheric CO2 uptake.',
      'Increased H+ ions manufacture extra free carbonate ions that double reef calcification speed.',
    ],
    rationale: 'Seawater absorbs ~25% of human CO2 emissions: CO2 + H2O -> H2CO3 -> H+ + HCO3-; excess H+ lowers pH and reacts with CO3²- to form bicarbonate, depleting the carbonate ions calcifiers need to build calcium carbonate shells.',
    wrongReasons: [
      'dissolving CO2 lowers ocean pH toward acidity rather than raising it toward alkaline pH 12.',
      'global-scale ocean pH decline is driven directly by atmospheric CO2 equilibration across the entire ocean surface.',
      'excess H+ ions tie up free carbonate ions into bicarbonate, making shell calcification harder rather than faster.',
    ],
  },
  {
    unit: 9, topicId: '9.8', practiceId: 'SP2', cognitiveProcess: 'explain', difficulty: 'foundational',
    prompt: 'Why do introduced invasive species—such as zebra mussels in the Great Lakes or Burmese pythons in the Everglades—often outcompete native wildlife rapidly?',
    answer: 'They combine generalist traits and high reproduction while escaping their native predators and diseases.',
    distractors: [
      'Invasive species are always fragile K-selected specialists requiring one rare endemic plant.',
      'Native ecosystems deliberately invite invasive predators to restore balanced mammal counts.',
      'Invasive organisms cannot survive outside temperature-controlled indoor zoological aquariums.',
    ],
    rationale: 'Released from co-evolved natural enemies ("enemy release"), prolific r-selected or generalist invaders exploit open niches, clog infrastructure, alter food webs, and drive steep declines in native biodiversity.',
    wrongReasons: [
      'successful invaders typically exhibit broad environmental tolerance and rapid reproduction rather than fragile specialization.',
      'Burmese pythons decimated over 90% of small-mammal populations across Everglades marshes rather than restoring balance.',
      'by definition, invasive species establish self-sustaining wild populations that spread aggressively outdoors.',
    ],
  },
  {
    unit: 9, topicId: '9.9', practiceId: 'SP7', cognitiveProcess: 'compare', difficulty: 'moderate',
    prompt: 'How do the international CITES treaty and the U.S. Endangered Species Act (ESA) play complementary roles in protecting threatened wildlife?',
    answer: 'CITES bans cross-border wildlife trafficking; the ESA protects domestic species and habitat.',
    distractors: [
      'CITES manages domestic U.S. national highway speeds while the ESA regulates global ivory customs.',
      'Both laws legalize unrestricted commercial hunting of critically endangered rhinoceroses.',
      'The ESA covers strictly marine fish while CITES covers strictly domestic farm cattle.',
    ],
    rationale: 'CITES (Convention on International Trade in Endangered Species) curbs global trafficking in ivory, pangolin scales, and rare orchids, whereas the U.S. ESA prohibits harming listed species domestically and mandates habitat recovery plans.',
    wrongReasons: [
      'this swaps international versus domestic scopes: CITES governs international wildlife trade, while the ESA is U.S. federal law.',
      'both legal frameworks strictly prohibit unauthorized taking and commercial trafficking of endangered species.',
      'both CITES and the ESA protect terrestrial and aquatic wild flora and fauna—not domesticated livestock.',
    ],
  },
  {
    unit: 9, topicId: '9.10', practiceId: 'SP1', cognitiveProcess: 'analyze', difficulty: 'foundational',
    prompt: 'Across Earth’s terrestrial and freshwater biomes, which threat inside the HIPPCO framework (Habitat loss, Invasive species, Population growth, Pollution, Climate change, Overexploitation) remains the single largest primary driver of biodiversity loss?',
    answer: 'Habitat destruction and fragmentation from agriculture, deforestation, and urban expansion.',
    distractors: [
      'Volcanic lava flows covering ninety percent of global tropical forests every decade.',
      'Natural genetic drift inside large contiguous national parks with intact food webs.',
      'Scientific wildlife banding programs conducted by university conservation biologists.',
    ],
    rationale: 'Clearing forests, draining wetlands, and bisecting landscapes with highways strips away living space and fragments populations—amplifying vulnerability to invasive species, poaching, pollution, and climate shifts.',
    wrongReasons: [
      'volcanic eruptions affect localized geologic belts rather than ninety percent of global tropical forests.',
      'large intact national parks preserve high genetic diversity and protect against drift-driven extinction.',
      'conservation monitoring and banding programs guide species recovery rather than driving biodiversity loss.',
    ],
  },
];

module.exports = { APES_DEEPENING_U6_U9 };
