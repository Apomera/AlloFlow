#!/usr/bin/env node
'use strict';

// Full AP Environmental Science study layers:
// - 9 Quick Reference Cards (1 per unit)
// - 36 Glossary Terms (4 per unit)
// - 6 Misconception Families & 4-stage Remediation Playbooks
// - 9 Unscored FRQ Planning Workshops (1 per unit, covering all 3 APES FRQ task forms)
// - Builders for flashcards, memoryAids, topicDiagnosticRoutes, studySessionPlans,
//   spacedReviewPlans, unitReviewRoutes, reviewLadders, and practiceForms.

const { APES_UNITS, unitReferences } = require('./ap_environmental_science_blueprint.cjs');

const WORKSHOP_REVIEW_NOTE = 'Original unscored AP Environmental Science planning workshop with a synthetic stimulus. AlloFlow does not score written responses. Not an official College Board free-response question, rubric, or score; independent subject-expert, accessibility, and rights review remain pending.';

function buildQuickReferenceCards() {
  const specs = [
    {
      unit: 1,
      title: 'Ecosystems, Biogeochemical Cycles & Energy Accounting',
      purpose: 'Anchors biome climate drivers, carbon/nitrogen/phosphorus/water reservoirs, NPP = GPP - R, and 10% trophic transfer math.',
      checklist: [
        'Identify whether the prompt tracks one-way energy flow (lost as heat) or cyclical matter transfer (conserved across reservoirs).',
        'Check whether a productivity problem gives GPP or NPP before solving NPP = GPP - R.',
        'Count exact trophic transfer arrows before multiplying by 0.1 per step (primary = 1 arrow, secondary = 2, tertiary = 3).',
      ],
      formulas: [
        'Net Primary Productivity: NPP = GPP - R (GPP = NPP + R).',
        '10% Ecological Transfer Rule: Energy at tier n = Producer Energy x (0.10)^(n - 1).',
        'Nitrogen pathway: N2 -> NH4+ (fixation) -> NO2-/NO3- (nitrification) -> biomass (assimilation) -> N2 (anaerobic denitrification).',
        'Phosphorus boundary: Weathering of rock -> soil/water -> biota -> sediment (NO significant atmospheric gas phase).',
      ],
      decisionRules: [
        'When a prompt describes rapid nutrient loss after clearing tropical rainforest -> cite nutrient storage in biomass + heavy rainfall leaching.',
        'When a freshwater lake blooms after detergent or eroded soil input -> identify phosphorus as the limiting nutrient.',
        'When an apex predator is removed and producer biomass drops -> trace a top-down trophic cascade through released herbivores.',
      ],
      cautions: [
        'Do not add producer respiration R to GPP when calculating NPP; always subtract R.',
        'Do not confuse nitrification (aerobic NH4+ -> NO3-) with denitrification (anaerobic NO3- -> N2).',
        'Do not assume open-ocean surface waters have high productivity per square meter just because total ocean area is huge.',
      ],
    },
    {
      unit: 2,
      title: 'Biodiversity, Island Biogeography & Ecological Succession',
      purpose: 'Guides classification of ecosystem services, reserve design from island biogeography, tolerance curves, and primary vs. secondary succession.',
      checklist: [
        'Check both species richness (count of species) and species evenness (balance of abundances) before comparing biodiversity.',
        'Test one binary question for succession: does intact mineral soil remain after the disturbance (secondary) or only bare rock (primary)?',
        'Distinguish individual short-term acclimation from multi-generational genetic adaptation via natural selection.',
      ],
      formulas: [
        'Island Biogeography: Higher richness on Large + Near islands (high immigration, low extinction); lowest on Small + Far.',
        'Ecosystem Services: Provisioning (goods), Regulating (floods/climate/filtration), Supporting (soil/nutrients), Cultural (recreation).',
        'Tolerance Curve zones: Zone of Intolerance -> Zone of Physiological Stress -> Optimal Range -> Stress -> Intolerance.',
      ],
      decisionRules: [
        'When asked to design a terrestrial wildlife reserve -> select large contiguous area + vegetated corridors to minimize edge effects.',
        'When a sensitive stream insect disappears as DO falls -> classify it as a narrow-tolerance bioindicator.',
        'When lava cools or glaciers expose bare granite -> assign primary succession led by soil-forming lichens and mosses.',
      ],
      cautions: [
        'Wildfires leave mineral soil and seed banks intact, initiating secondary succession—not primary succession.',
        'Population rebound after a genetic bottleneck restores headcount without immediately restoring lost allelic diversity.',
        'Organisms do not intentionally mutate their DNA to meet an environmental need.',
      ],
    },
    {
      unit: 3,
      title: 'Population Dynamics, Survivorship & Human Demography',
      purpose: 'Secures r/K strategy classification, logistic carrying capacity math, Rule of 70 calculations, age pyramids, and DTM stages.',
      checklist: [
        'Divide per-1,000 vital rates (CBR, CDR, I, E) by 10 to convert to percentage r(%) before using the Rule of 70.',
        'Check whether the survivorship y-axis is logarithmic before reading Type I, II, or III mortality patterns.',
        'Verify whether a country has a wide youth base creating population momentum even if TFR nears 2.1.',
      ],
      formulas: [
        'Natural Growth Rate (%): r = (CBR - CDR) / 10; With migration: r = [(CBR + I) - (CDR + E)] / 10.',
        'Rule of 70 Doubling Time: Td (years) = 70 / r(%) ; Annual Rate r(%) = 70 / Td.',
        'Logistic Growth: dN/dt = rN(1 - N/K), peaking in absolute additions at N = K/2.',
        'Replacement Fertility: ~2.1 children/woman in developed nations (higher where child mortality is elevated).',
      ],
      decisionRules: [
        'When CDR plunges while CBR stays high -> identify DTM Stage 2 rapid population growth.',
        'When an age pyramid is narrower at ages 0-14 than 35-54 -> predict population aging, shrinking workforce, and Stage 4/5 transition.',
        'When a limiting factor worsens with crowding (disease, competition) -> classify as density-dependent.',
      ],
      cautions: [
        'Never plug raw (CBR - CDR) per 1,000 directly into 70 / r without dividing by 10 first.',
        'Logistic dN/dt equals zero at N = K and peaks at N = K/2—not at N = K.',
        'High offspring count (Type III r-selected) means high early mortality, not high survival.',
      ],
    },
    {
      unit: 4,
      title: 'Plate Tectonics, Soils, Atmospheric Cells & ENSO',
      purpose: 'Connects geologic plate hazards, soil texture permeability, Hadley/Coriolis circulation, rain shadows, seasons, and El Nino/La Nina.',
      checklist: [
        'Verify whether a climate question is driven by 23.5-degree axial tilt (seasons), Hadley subsidence (30-deg deserts), or mountain rain shadows.',
        'In ENSO scenarios, locate the warm water pool first to predict where low pressure and heavy rainfall shift.',
        'Check soil percentages on sand vs. clay to predict permeability (high in sand) vs. water/nutrient retention (high in clay).',
      ],
      formulas: [
        'Dry Troposphere Composition: ~78% N2, ~21% O2, ~0.93% Ar, ~0.04% CO2.',
        'Soil Horizons top to bottom: O (organic) -> A (topsoil) -> B (subsoil) -> C (parent rock) -> R (bedrock).',
        'Coriolis Deflection: Right in Northern Hemisphere, Left in Southern Hemisphere.',
        'ENSO Shift: El Nino = weak trades, warm/wet/low-upwelling Peru, dry Indonesia; La Nina = strong trades, cold/high-upwelling Peru, wet Indonesia.',
      ],
      decisionRules: [
        'When an oceanic plate meets a continental plate -> predict subduction trench, volcanic mountain arc, and deep earthquakes.',
        'When moist ocean air crosses coastal mountains -> predict wet windward slopes and arid leeward rain shadow.',
        'When a watershed is steep, clayey, and paved -> predict sharp flashy flood peaks and low groundwater recharge.',
      ],
      cautions: [
        'Earth seasons are caused by 23.5-degree axial tilt, never by Earth orbital distance from the Sun.',
        'Stratospheric temperature rises with height due to ozone UV absorption, opposite to the cooling troposphere.',
        'Watershed divides follow natural elevation ridges rather than county or state borders.',
      ],
    },
    {
      unit: 5,
      title: 'Land & Water Use, Agriculture, Mining & Sustainability',
      purpose: 'Pairs land-use impacts (erosion, salinization, AMD, sprawl, bycatch) with sustainable management practices (IPM, drip, LID, SMCRA).',
      checklist: [
        'Compute percent change strictly as [(New - Old) / Old] x 100 using the starting baseline in the denominator.',
        'Evaluate both ecological benefits AND trade-offs when comparing CAFOs vs. pasture, aquaculture, or Green Revolution inputs.',
        'Link every proposed sustainability solution to its physical/biological mechanism.',
      ],
      formulas: [
        'Percent Change: [(Final - Initial) / Initial] x 100.',
        'Irrigation Efficiency: Flood/Furrow (~50-60%) < Spray (~70-80%) < Drip (~90-95%).',
        'Acid Mine Drainage: Exposed FeS2 (pyrite) + O2 + H2O -> H2SO4 (sulfuric acid) + leached toxic heavy metals.',
        'Urban Stormwater LID: Permeable pavement + bioswales + green roofs + smart-growth infill -> higher infiltration, lower runoff.',
      ],
      decisionRules: [
        'When shared open-access fisheries or aquifers collapse -> identify Tragedy of the Commons and propose quotas/permits/pricing.',
        'When white mineral crusts kill irrigated arid crops -> diagnose evaporative soil salinization.',
        'When coastal wells turn salty under urban pumping -> diagnose saltwater intrusion from lowered freshwater head.',
      ],
      cautions: [
        'CAFOs use less land per kg beef than free-range grazing, though they concentrate waste lagoons and antibiotics.',
        'IPM uses monitoring, biological predators, and crop rotations first, reserving targeted pesticides only as a last resort.',
        'Prescribed low-intensity burns protect fire-adapted forests from extreme crown wildfires rather than destroying them.',
      ],
    },
    {
      unit: 6,
      title: 'Energy Conversions, Nuclear Half-Life & Renewables',
      purpose: 'Reinforces quantitative power/energy math (kWh, efficiency chains, capacity factors, half-lives) and source trade-offs.',
      checklist: [
        'Keep power (kW, MW) separate from energy (kWh = kW x hours; MWh = MW x hours).',
        'Multiply sequential step efficiencies together rather than averaging them.',
        'Count integer half-lives n = t / t_1/2 and divide initial mass by 2^n.',
      ],
      formulas: [
        'Electrical Energy & Cost: kWh = kW x hours ; Cost = kWh x ($/kWh).',
        'Multi-Stage Efficiency: Total Efficiency = e1 x e2 x e3.',
        'Radioactive Decay: Remaining Mass = Initial Mass / (2^n), where n = elapsed time / half-life.',
        'Annual Wind/Power Output: Annual MWh = Nameplate MW x 8,760 hr/yr x Capacity Factor.',
      ],
      decisionRules: [
        'When evaluating hydrogen fuel cells -> check upstream H2 source (methane reforming emits CO2 vs. renewable electrolysis low-carbon).',
        'When comparing coal ranks -> sequence Peat -> Lignite -> Bituminous -> Anthracite (highest carbon/energy).',
        'When asked for the fastest, lowest-cost carbon cut -> prioritize conservation (insulation, LEDs, heat pumps, CAFE, cogeneration).',
      ],
      cautions: [
        'Do not divide radioactive mass linearly by n half-lives; always divide by 2^n.',
        'Align daily vs. monthly time units before dividing demand by daily solar insolation (kWh/m2/day).',
        'Nuclear fission and wind/solar emit zero operational SO2/NOx/CO2, though each carries waste, siting, or intermittency considerations.',
      ],
    },
    {
      unit: 7,
      title: 'Air Pollutants, Smog, Acid Rain & Control Technologies',
      purpose: 'Clarifies Clean Air Act criteria pollutants, photochemical smog timing, inversions, indoor hazards, and logarithmic pH/dB math.',
      checklist: [
        'Identify whether an air pollutant is primary (emitted directly) or secondary (formed chemically in air like O3 or H2SO4).',
        'Apply base-10 powers immediately for pH (10^delta_pH) and decibels (10^(delta_dB / 10)).',
        'Match each emission-control device to the exact pollutant it removes.',
      ],
      formulas: [
        'Six NAAQS Criteria Pollutants: SO2, NO2, CO, PM (PM10/PM2.5), O3 (tropospheric), Pb.',
        'Photochemical Smog: NOx + VOCs + heat + UV sunlight -> Tropospheric O3 + PANs (peaks early afternoon).',
        'pH Acidity Ratio: [H+]_2 / [H+]_1 = 10^(pH_1 - pH_2).',
        'Decibel Intensity Ratio: I_2 / I_1 = 10^((dB_2 - dB_1) / 10).',
      ],
      decisionRules: [
        'When temperature rises with altitude over a valley -> diagnose a thermal inversion trapping surface pollutants.',
        'When coal SO2 must be cut -> select wet limestone scrubbers; for fly ash -> electrostatic precipitators or baghouses; for car NOx/CO/VOCs -> catalytic converter.',
        'When a granite lake acidifies while a nearby limestone lake stays pH 7 -> cite CaCO3 buffering vs. unbuffered Al3+ leaching.',
      ],
      cautions: [
        'Never treat pH or decibels linearly (2 pH units = 100x [H+], not 2x; 30 dB = 1,000x intensity, not 30x).',
        'Radon-222 comes from natural bedrock uranium decay seeping into basements, not from household appliances.',
        'Dry-sweeping asbestos releases deadly airborne fibers; encapsulate intact material or use certified wet abatement.',
      ],
    },
    {
      unit: 8,
      title: 'Water Pollution, Waste Management, Sewage & Toxicology',
      purpose: 'Integrates BOD oxygen sags, eutrophication, biomagnification math, landfill/sewage stages, and inverse LD50 toxicology.',
      checklist: [
        'Check whether a toxin prompt tracks one organism over time (bioaccumulation) or rising concentration across trophic tiers (biomagnification).',
        'Verify LD50 direction: LOWER LD50 = MORE acutely toxic; multiply mg/kg by kg body mass for total dose.',
        'Match wastewater pollutants to primary (solids), secondary (BOD organics), tertiary (N/P nutrients), or disinfection (pathogens).',
      ],
      formulas: [
        'LD50 Total Dose: Total Mass (mg) = LD50 (mg/kg) x Body Mass (kg).',
        'Biomagnification: Top Predator Concentration = Base Concentration x Factor_1 x Factor_2.',
        'Eutrophication Cascade: Excess N/P -> Algal Bloom -> Algae Die -> Aerobic Bacteria Decompose -> Hypoxia (DO < 2 mg/L).',
        'Waste Hierarchy (best to last): Reduce -> Reuse -> Recycle / Compost -> Waste-to-Energy -> Sanitary Landfill.',
      ],
      decisionRules: [
        'When DO plunges directly below a sewage pipe while BOD spikes -> diagnose aerobic microbial decomposition (oxygen sag curve).',
        'When warm cooling discharge kills fish without toxins -> cite lower O2 solubility + higher fish metabolic demand.',
        'When synthetic chemicals alter fish sex hormones at ppb levels -> diagnose endocrine disruptors.',
      ],
      cautions: [
        'Do not read a higher LD50 number as more toxic—4 mg/kg is 100x more toxic than 400 mg/kg.',
        'Threshold dose is the lowest dose showing measurable harm, NOT the 50% mortality LD50.',
        'Secondary sewage treatment lowers BOD dramatically but does not remove all dissolved N and P without tertiary polishing.',
      ],
    },
    {
      unit: 9,
      title: 'Global Change: Ozone, Climate, Oceans & HIPPCO Conservation',
      purpose: 'Separates stratospheric ozone depletion from climate warming, quantifies GWP and ocean acidification, and aligns HIPPCO threats with conservation law.',
      checklist: [
        'Keep stratospheric ozone depletion (CFCs -> UV-B -> Montreal Protocol) strictly separate from greenhouse warming (CO2/CH4/N2O -> IR -> mitigation).',
        'Multiply gas metric tons by 100-year GWP to convert CH4 or N2O into CO2-equivalent (CO2e).',
        'Match conservation threats to domestic ESA habitat protection vs. international CITES trade rules.',
      ],
      formulas: [
        'CO2 Equivalent: CO2e = Gas Mass x GWP (e.g., CH4 100-yr GWP ~ 28; N2O ~ 273-298).',
        'Ocean Acidification: CO2 + H2O -> H2CO3 -> H+ + HCO3- (H+ consumes CO3^2-, starving CaCO3 calcifiers).',
        'Ocean pH Shift (8.2 -> 8.1): [H+] ratio = 10^0.1 = 1.26 (~26% rise in acidity).',
        'HIPPCO Drivers: Habitat loss (#1), Invasive species, Population growth, Pollution, Climate change, Overexploitation.',
      ],
      decisionRules: [
        'When explaining global sea-level rise -> cite thermal expansion of warming oceans + melting land-based glaciers/ice sheets (NOT floating sea ice).',
        'When Arctic warming outpaces global averages -> cite positive ice-albedo feedback as dark water replaces reflective snow/ice.',
        'When blocking new aquatic invaders -> prioritize prevention (mid-ocean ballast exchange, UV treatment, inspections).',
      ],
      cautions: [
        'Do not claim the ozone hole lets extra heat in to cause global warming.',
        'Do not claim melting floating Arctic sea ice directly raises sea level via displacement.',
        'Climate adaptation (seawalls) manages local flood harm but cannot halt open-ocean acidification; only cutting CO2 does.',
      ],
    },
  ];

  return specs.map((spec) => {
    const unit = APES_UNITS[spec.unit - 1];
    return {
      id: `ap-apes-reference-${String(spec.unit).padStart(2, '0')}`,
      domainId: unit.id,
      domainLabel: unit.shortLabel,
      title: spec.title,
      purpose: spec.purpose,
      checklistLabel: 'Before answering',
      formulasLabel: 'Core equations & frameworks',
      checklist: spec.checklist,
      formulas: spec.formulas,
      decisionRules: spec.decisionRules,
      cautions: spec.cautions,
      originalStudyAid: true,
      officialExamReference: false,
      releaseEligible: false,
    };
  });
}

function buildGlossary(chapters) {
  const rawTerms = [
    // Unit 1
    { unit: 1, sec: 1, term: 'Realized niche', aliases: ['niche partitioning'], definition: 'The actual range of environmental conditions and resources a species occupies in the presence of competitors, predators, and other biotic interactions.' },
    { unit: 1, sec: 2, term: 'Denitrification', aliases: ['anaerobic nitrate reduction'], definition: 'Microbial conversion of soil or wetland nitrate (NO3-) back into atmospheric nitrogen gas (N2) under oxygen-poor conditions.' },
    { unit: 1, sec: 3, term: 'Net primary productivity (NPP)', aliases: ['NPP'], definition: 'Rate at which producers store chemical energy as new biomass after subtracting cellular respiration from gross primary productivity (NPP = GPP - R).' },
    { unit: 1, sec: 3, term: 'Trophic cascade', aliases: ['top-down control'], definition: 'Indirect ecological ripple across multiple trophic levels triggered when adding or removing an apex predator alters herbivore and producer abundance.' },
    // Unit 2
    { unit: 2, sec: 1, term: 'Species evenness', aliases: ['relative abundance balance'], definition: 'Measure of how evenly individuals are distributed among the different species present in a community; paired with richness to gauge biodiversity.' },
    { unit: 2, sec: 1, term: 'Regulating ecosystem services', aliases: ['regulating services'], definition: 'Natural ecosystem processes that moderate environmental hazards and conditions, including flood attenuation, carbon storage, pollination, and water filtration.' },
    { unit: 2, sec: 2, term: 'Island biogeography', aliases: ['MacArthur-Wilson model'], definition: 'Ecological model predicting equilibrium species richness from the balance of colonization (higher near source) and extinction (lower on larger habitats).' },
    { unit: 2, sec: 3, term: 'Primary succession', aliases: ['bare-rock succession'], definition: 'Community establishment beginning on lifeless substrate lacking soil, such as cooled lava or glacial bedrock, initiated by soil-forming pioneer lichens and mosses.' },
    // Unit 3
    { unit: 3, sec: 1, term: 'K-selected species', aliases: ['K-strategist'], definition: 'Species characterized by slow maturation, few offspring, intensive parental care, Type I survivorship, and population stability near carrying capacity.' },
    { unit: 3, sec: 2, term: 'Carrying capacity (K)', aliases: ['K'], definition: 'Maximum population size of a species that a specific environment can sustain over time given available food, water, space, and limiting factors.' },
    { unit: 3, sec: 3, term: 'Rule of 70', aliases: ['doubling time rule'], definition: 'Quantitative shortcut estimating exponential doubling time in years by dividing 70 by the annual percentage growth rate (Td = 70 / r%).' },
    { unit: 3, sec: 3, term: 'Population momentum', aliases: ['demographic momentum'], definition: 'Continued population growth for decades after fertility drops to replacement level because large existing youth cohorts are still entering reproductive years.' },
    // Unit 4
    { unit: 4, sec: 1, term: 'Subduction zone', aliases: ['convergent subduction'], definition: 'Convergent tectonic margin where dense oceanic lithosphere sinks beneath lighter crust into the mantle, forming deep trenches, volcanic arcs, and deep earthquakes.' },
    { unit: 4, sec: 1, term: 'Soil permeability', aliases: ['hydraulic conductivity'], definition: 'Rate at which water and air move downward through soil pore spaces—highest in coarse sandy soils and lowest in dense fine-grained clays.' },
    { unit: 4, sec: 2, term: 'Hadley cell', aliases: ['tropical convection cell'], definition: 'Large-scale atmospheric circulation loop in which warm moist air rises near the equator and dry air descends near 30 degrees north and south latitude.' },
    { unit: 4, sec: 3, term: 'El Nino-Southern Oscillation (ENSO)', aliases: ['El Nino', 'La Nina'], definition: 'Coupled tropical Pacific ocean-atmosphere oscillation shifting trade winds, thermocline depth, Peruvian nutrient upwelling, and global rainfall anomalies.' },
    // Unit 5
    { unit: 5, sec: 1, term: 'Tragedy of the commons', aliases: ['commons dilemma'], definition: 'Depletion of a shared open-access resource when individuals act in short-term self-interest without enforceable extraction limits or cooperative governance.' },
    { unit: 5, sec: 1, term: 'Soil salinization', aliases: ['irrigation salt buildup'], definition: 'Accumulation of water-soluble mineral salts in upper agricultural soil layers caused by evaporation of repeated irrigation water in arid climates.' },
    { unit: 5, sec: 2, term: 'Acid mine drainage (AMD)', aliases: ['AMD'], definition: 'Acidic, heavy-metal-laden runoff formed when mining exposes iron sulfide minerals (pyrite) to oxygen and water, generating sulfuric acid.' },
    { unit: 5, sec: 3, term: 'Integrated Pest Management (IPM)', aliases: ['IPM'], definition: 'Ecosystem-based agricultural strategy combining pest monitoring, crop rotation, biological predators, and physical traps, using targeted pesticides only as a last resort.' },
    // Unit 6
    { unit: 6, sec: 1, term: 'Cogeneration (CHP)', aliases: ['combined heat and power'], definition: 'Simultaneous production of electricity and capture of useful thermal waste heat from a single fuel source, sharply boosting overall fuel efficiency.' },
    { unit: 6, sec: 2, term: 'Radioactive half-life', aliases: ['half-life'], definition: 'Time required for exactly half of the radioactive parent atoms in a sample to decay into daughter isotopes; remaining fraction after n half-lives is 1/(2^n).' },
    { unit: 6, sec: 3, term: 'Capacity factor', aliases: ['plant capacity factor'], definition: 'Ratio of actual electrical energy generated over a period to the theoretical maximum output if a generator ran at 100% nameplate power continuously.' },
    { unit: 6, sec: 3, term: 'Hydrogen fuel cell', aliases: ['PEM fuel cell'], definition: 'Electrochemical device oxidizing hydrogen gas (H2) with atmospheric oxygen (O2) to generate electrical current while emitting only water vapor and heat.' },
    // Unit 7
    { unit: 7, sec: 1, term: 'Photochemical smog', aliases: ['brown smog', 'tropospheric ozone smog'], definition: 'Secondary urban air pollution formed when UV sunlight drives reactions among nitrogen oxides (NOx) and volatile organic compounds (VOCs) to produce O3 and PANs.' },
    { unit: 7, sec: 1, term: 'Thermal inversion', aliases: ['temperature inversion'], definition: 'Atmospheric condition in which a warm air layer overlies cooler surface air, suppressing vertical convection and trapping air pollutants near the ground.' },
    { unit: 7, sec: 2, term: 'Radon-222', aliases: ['indoor radon'], definition: 'Colorless, odorless radioactive noble gas produced by natural uranium decay in rock and soil that seeps through basement cracks and elevates lung-cancer risk.' },
    { unit: 7, sec: 3, term: 'Wet limestone scrubber', aliases: ['flue-gas desulfurization'], definition: 'Smokestack pollution-control unit spraying alkaline calcium carbonate or lime slurry through exhaust gas to neutralize acidic sulfur dioxide (SO2).' },
    // Unit 8
    { unit: 8, sec: 1, term: 'Cultural eutrophication', aliases: ['anthropogenic eutrophication'], definition: 'Rapid nutrient enrichment of water bodies by human nitrogen and phosphorus runoff, triggering algal blooms whose microbial decay depletes dissolved oxygen.' },
    { unit: 8, sec: 2, term: 'Biomagnification', aliases: ['trophic amplification'], definition: 'Progressive multiplication in tissue concentration of persistent fat-soluble toxins (such as DDT, PCBs, or methylmercury) at successively higher trophic levels.' },
    { unit: 8, sec: 2, term: 'Secondary sewage treatment', aliases: ['activated sludge treatment'], definition: 'Biological wastewater stage using aerated microbial communities to decompose dissolved organic wastes and dramatically lower biochemical oxygen demand (BOD).' },
    { unit: 8, sec: 3, term: 'Lethal Dose 50% (LD50)', aliases: ['LD50'], definition: 'Toxicological benchmark representing the single dose (typically in mg/kg body mass) lethal to 50% of a test population; lower LD50 indicates higher acute toxicity.' },
    // Unit 9
    { unit: 9, sec: 1, term: 'Montreal Protocol', aliases: ['ozone treaty'], definition: '1987 universally ratified international treaty phasing out CFCs and halons to restore stratospheric ozone, later expanded by the Kigali Amendment to phase down HFCs.' },
    { unit: 9, sec: 2, term: 'Global Warming Potential (GWP)', aliases: ['GWP'], definition: 'Relative measure of how much heat one metric ton of a greenhouse gas traps over a set timeframe (typically 100 years) compared with one metric ton of CO2.' },
    { unit: 9, sec: 2, term: 'Ocean acidification', aliases: ['marine pH decline'], definition: 'Decline in ocean pH and carbonate ion concentration caused by atmospheric CO2 dissolving in seawater to form carbonic acid (H2CO3), impairing shell-building marine life.' },
    { unit: 9, sec: 3, term: 'HIPPCO', aliases: ['biodiversity loss drivers'], definition: 'Framework summarizing the six major human drivers of biodiversity decline: Habitat loss, Invasive species, Population growth, Pollution, Climate change, and Overexploitation.' },
  ];

  return rawTerms.map((entry, idx) => {
    const chapter = chapters[entry.unit - 1];
    const section = chapter.sections[entry.sec - 1];
    return {
      id: `ap-apes-gloss-${String(idx + 1).padStart(2, '0')}`,
      term: entry.term,
      definition: entry.definition,
      aliases: entry.aliases,
      chapterIds: [chapter.id],
      domainIds: [chapter.domainId],
      linkage: {
        occurrences: [
          {
            chapterId: chapter.id,
            chapterTitle: chapter.title,
            domainId: chapter.domainId,
            domain: chapter.title,
            sectionId: section.id,
            sectionHeading: section.heading,
            occurrences: 1,
          },
        ],
      },
      reviewStatus: 'source-reviewed-editorial-pass',
      references: unitReferences(entry.unit),
    };
  });
}

function buildMisconceptions(items) {
  const byUnit = (unitNums) => items.filter((item) => unitNums.includes(Number(item.id.match(/-u(\d+)-/)[1]))).slice(0, 12).map((item) => item.id);

  const specs = [
    {
      slug: 'ozone-vs-climate',
      label: 'Ozone Depletion vs. Global Warming',
      description: 'Learners conflate stratospheric ozone thinning (CFCs allowing extra UV-B radiation) with the enhanced greenhouse effect (CO2, CH4, and N2O trapping outgoing infrared heat).',
      remediationMove: 'Split every atmospheric prompt into two columns: Radiation Type (UV-B vs. Infrared), Chemical Cause (CFCs/halons vs. CO2/CH4/N2O), and Policy (Montreal Protocol vs. carbon mitigation).',
      title: 'Separating Stratospheric Ozone Chemistry from Greenhouse Climate Forcing',
      recognitionCue: 'You chose an option claiming the ozone hole lets extra solar heat enter Earth to drive modern global warming, or that CO2 destroys stratospheric ozone.',
      repairQuestion: 'Does the mechanism involve UV-B photons splitting halogen bonds in the stratosphere or longwave infrared heat trapped in the troposphere?',
      units: [9],
    },
    {
      slug: 'logarithmic-scales-ph-db',
      label: 'Linear Misreading of Logarithmic pH and Decibel Scales',
      description: 'Learners subtract pH units or decibels linearly (claiming pH 4 is 2x more acidic than pH 6, or 90 dB is 30x louder than 60 dB) instead of applying base-10 powers.',
      remediationMove: 'Immediately write 10^(delta pH) for hydrogen ion fold-change and 10^(delta dB / 10) for sound intensity fold-change before comparing options.',
      title: 'Mastering Base-10 Logarithmic Scaling in Acid Rain, Oceans, and Noise',
      recognitionCue: 'You treated a 2-unit pH drop as 2x or 20x instead of 100x, or treated a 0.1-unit ocean pH drop as a negligible 1% linear change instead of ~26% higher [H+].',
      repairQuestion: 'How many full or fractional powers of ten separate the two pH or decibel readings?',
      units: [7, 9],
    },
    {
      slug: 'vital-rates-rule-of-70',
      label: 'Unit Scaling Errors in Population Growth & Rule of 70',
      description: 'Learners plug raw per-1,000 vital rates (CBR - CDR) directly into 70 / r without dividing by 10 to obtain percentage growth, or confuse carrying capacity K with peak growth K/2.',
      remediationMove: 'Write units explicitly on every demography calculation: (per 1,000) / 10 = (% per year), then Td = 70 / r(%).',
      title: 'Eliminating Factor-of-Ten Errors in Demographic Rates and Doubling Time',
      recognitionCue: 'You got a 20% growth rate from CBR = 28 and CDR = 8, or predicted maximum logistic additions at N = K instead of N = K/2.',
      repairQuestion: 'Did I divide per-1,000 birth and death rates by 10 before entering the Rule of 70 denominator?',
      units: [3],
    },
    {
      slug: 'energy-efficiency-half-life',
      label: 'Averaging Efficiencies & Linear Half-Life Decay',
      description: 'Learners average multi-stage energy efficiencies instead of multiplying them, confuse kW (power) with kWh (energy), or divide radioactive mass linearly by half-life count instead of 2^n.',
      remediationMove: 'Apply multiplicative chains (e1 x e2 x e3), unit dimensional analysis (kW x hr = kWh), and halving powers (Mass / 2^n) on every Unit 6 calculation.',
      title: 'Precision Dimensional Analysis for Power, Efficiency Chains, and Half-Lives',
      recognitionCue: 'You averaged 35%, 90%, and 80% into 68.3%, or divided 640 g by 4 half-lives to get 160 g instead of 640 / 16 = 40 g.',
      repairQuestion: 'Does each step act sequentially on what remains (multiply/halve repeatedly) rather than averaging or dividing linearly?',
      units: [6, 1],
    },
    {
      slug: 'eutrophication-ld50-inversion',
      label: 'Eutrophication Oxygen Cause & Inverse LD50 Potency',
      description: 'Learners assume living algae consume oxygen directly during eutrophication or misread a larger LD50 number as higher acute toxicity.',
      remediationMove: 'Trace dead algae -> aerobic decomposer bacteria -> hypoxia, and write "Smaller LD50 = Less Chemical Needed to Kill Half = Higher Toxicity."',
      title: 'Correcting Eutrophication Mechanisms and Inverse Toxicology Benchmarks',
      recognitionCue: 'You selected the chemical with LD50 = 400 mg/kg as more toxic than 4 mg/kg, or attributed dead zones to living daytime algae consuming O2.',
      repairQuestion: 'Which organism actually consumes the dissolved oxygen after a bloom, and which LD50 requires a smaller dose to kill 50%?',
      units: [8],
    },
    {
      slug: 'earth-systems-enso-succession',
      label: 'Seasons, ENSO Reversals & Primary vs. Secondary Succession',
      description: 'Learners attribute seasons to Earth orbital distance, swap El Nino and La Nina impacts on Peru/Indonesia, or call post-fire recovery primary succession.',
      remediationMove: 'Anchor three physical checks: Tilt (23.5 deg) drives seasons; Warm pool location drives ENSO rain; Intact soil = Secondary succession.',
      title: 'Anchoring Physical Earth-System Drivers Across Seasons, ENSO, and Succession',
      recognitionCue: 'You linked Northern summer to closer Sun distance, paired El Nino with stronger Peruvian upwelling, or called burned forest soil primary succession.',
      repairQuestion: 'Is soil still present after the disturbance, where does the warm Pacific pool sit, and which hemisphere tilts toward the Sun?',
      units: [2, 4, 5],
    },
  ];

  const misconceptionFamilies = specs.map((spec) => ({
    id: `ap-apes-mf-${spec.slug}`,
    label: spec.label,
    description: spec.description,
    remediationMove: spec.remediationMove,
    remediationPlaybookId: `ap-apes-pb-${spec.slug}`,
    itemIds: byUnit(spec.units),
  }));

  const misconceptionRemediationPlaybooks = specs.map((spec) => ({
    id: `ap-apes-pb-${spec.slug}`,
    familyId: `ap-apes-mf-${spec.slug}`,
    familyLabel: spec.label,
    title: spec.title,
    recognitionCue: spec.recognitionCue,
    repairQuestion: spec.repairQuestion,
    stages: [
      {
        order: 1,
        id: 'recognize',
        label: 'Recognize',
        instruction: `Inspect the missed prompt and flag the exact wording trigger behind "${spec.label}" before rereading the choices.`,
        requiredOutput: 'A two-line note identifying the tempting distractor clue and the physical or mathematical boundary it violated.',
      },
      {
        order: 2,
        id: 'repair',
        label: 'Repair',
        instruction: spec.remediationMove,
        requiredOutput: 'A written step-by-step correction showing exact units, mechanism arrows, or equation setup.',
      },
      {
        order: 3,
        id: 'practice',
        label: 'Targeted practice',
        instruction: 'Work two contrasting APES scenarios side by side (one classic case and one reversed boundary case) and justify why each wrong choice fails.',
        requiredOutput: 'Two annotated solutions naming the winning mechanism and disqualifying all three distractors.',
      },
      {
        order: 4,
        id: 'retry',
        label: 'Retry & transfer',
        instruction: 'Re-attempt the missed item and solve an unfamiliar item from the same misconception family without notes.',
        requiredOutput: 'Accurate answers on both items paired with a one-sentence verification rule.',
      },
    ],
    status: 'internal-remediation-playbook',
    reviewStatus: 'source-reviewed-editorial-pass',
    releaseEligible: false,
  }));

  return { misconceptionFamilies, misconceptionRemediationPlaybooks };
}

function buildApesWorkshops() {
  const specs = [
    {
      unit: 1, topicIds: ['1.5', '1.8', '1.10'], taskType: 'FRQ 3: Environmental Problem & Calculations',
      title: 'Quantify wetland productivity, trophic transfer, and nitrate removal',
      prompt: 'Plan an analytical response that calculates net primary productivity and trophic energy transfer in a coastal marsh, then evaluates how wetland restoration alters nitrogen cycling. Planning exercise only; not an official AP prompt or scored rubric.',
      stimulus: 'Original synthetic scenario: A restored 200-hectare temperate salt marsh records a gross primary productivity (GPP) of 2,100 g C/m2/yr and producer cellular respiration (R) of 850 g C/m2/yr. Incoming agricultural runoff delivers 14 mg/L nitrate into the marsh, while marsh outflow into the adjacent bay measures 5 mg/L nitrate after flowing through anoxic marsh sediments.',
      taskParts: [
        'Calculate the net primary productivity (NPP) of the salt marsh in g C/m2/yr, and estimate the energy equivalent reaching secondary consumers assuming 10% transfer per trophic step from producers.',
        'Identify the microbial nitrogen-cycle process responsible for permanently removing dissolved nitrate inside anoxic marsh sediments and state its gaseous product.',
        'Propose one watershed-scale agricultural change upstream that would further lower nitrate loading, and explain one economic trade-off for local growers.',
      ],
      planningFrame: [
        { label: 'Setup', guidance: 'Write NPP = GPP - R with units first and count exact trophic arrows from producer to secondary consumer.' },
        { label: 'Cycle link', guidance: 'Match anoxic wetland sediments directly to anaerobic denitrification (NO3- -> N2 gas).' },
        { label: 'Solution', guidance: 'Name a concrete upstream practice such as riparian buffers, cover crops, or precision fertilizer timing.' },
        { label: 'Trade-off', guidance: 'State a realistic cost or acreage trade-off farmers weigh when adopting the upstream practice.' },
      ],
      successCriteria: [
        'NPP is calculated cleanly as 2,100 - 850 = 1,250 g C/m2/yr with explicit units shown.',
        'Secondary consumer transfer applies two 10% steps (1,250 x 0.01 = 12.5 g C/m2/yr equivalent).',
        'Anaerobic denitrification converting nitrate (NO3-) to atmospheric N2 gas is accurately named.',
        'The upstream farming solution includes both its nutrient-reduction mechanism and a plausible economic cost.',
      ],
      commonPitfalls: [
        'Adding GPP and R instead of subtracting producer respiration R from GPP.',
        'Applying only one 10% step (primary consumers) instead of two steps (secondary consumers).',
        'Confusing anaerobic denitrification with nitrogen fixation or aerobic nitrification.',
        'Proposing vague "stop all farming" slogans instead of actionable precision or buffer practices.',
      ],
      sampleOutline: [
        'Math: NPP = 2,100 - 850 = 1,250 g C/m2/yr; secondary consumers receive 1,250 x 0.1 x 0.1 = 12.5 g C/m2/yr equivalent.',
        'Nitrogen process: Anaerobic denitrifying bacteria convert NO3- to harmless N2 gas in waterlogged marsh mud.',
        'Upstream action: Plant winter cereal cover crops to uptake residual nitrate; trade-off is upfront seed and labor expense.',
      ],
    },
    {
      unit: 2, topicIds: ['2.2', '2.3', '2.7'], taskType: 'FRQ 1: Design an Investigation',
      title: 'Design a field study testing wildlife corridor effects on fragmented forest biodiversity',
      prompt: 'Plan an experimental investigation testing whether vegetated corridors increase native songbird richness in suburban forest fragments, and predict post-disturbance succession in cleared corridor plots. Planning exercise only.',
      stimulus: 'Original synthetic scenario: A regional land trust manages twelve isolated 25-hectare deciduous forest fragments surrounded by suburban subdivisions. Planners propose planting 60-meter-wide native shrub-and-tree corridors connecting six of the fragments to a 900-hectare state forest while leaving the other six fragments unconnected.',
      taskParts: [
        'State a testable hypothesis grounded in island biogeography theory, and identify the independent variable, dependent variable, and two controlled variables for a five-year bird survey.',
        'Explain why the six unconnected fragments serve as an essential control group and identify one confounding factor researchers should standardize.',
        'Describe the type of ecological succession that will occur along the newly planted grassy corridor strips and identify one regulating ecosystem service the mature corridor will provide.',
      ],
      planningFrame: [
        { label: 'Hypothesis', guidance: 'Predict higher species richness/immigration in corridor-connected fragments based on island biogeography.' },
        { label: 'Variables', guidance: 'Define manipulation (corridor vs. isolated), measured outcome (native bird species richness), and held constants.' },
        { label: 'Controls', guidance: 'Explain how unconnected matched fragments separate corridor effects from regional weather or migration swings.' },
        { label: 'Succession & Service', guidance: 'Identify secondary succession (soil remains intact) and a regulating service like stormwater filtration or carbon storage.' },
      ],
      successCriteria: [
        'Hypothesis explicitly links corridor connectivity to higher colonization and lower local extinction.',
        'Independent (corridor presence), dependent (native bird richness/evenness), and controlled variables (fragment size, survey season) are clearly separated.',
        'The control group rationale isolates regional year-to-year climate fluctuations from the corridor intervention.',
        'Secondary succession is correctly chosen because topsoil persists, paired with an accurate regulating ecosystem service.',
      ],
      commonPitfalls: [
        'Labeling grass-to-forest corridor growth as primary succession even though soil is present.',
        'Omitting a matched unconnected control group when measuring change over five years.',
        'Listing harvested timber (provisioning) instead of a regulating ecosystem service.',
        'Confusing independent and dependent variables in the experimental design.',
      ],
      sampleOutline: [
        'Hypothesis: Connected fragments will gain significantly higher native forest-interior bird richness than isolated fragments due to higher immigration.',
        'Design: IV = corridor connection; DV = breeding native bird species richness; Controls = 25-ha patch area, identical point-count timing and distance from state forest.',
        'Recovery: Secondary succession progresses from grasses to shrubs to canopy trees on intact soil, delivering stormwater filtration and microclimate cooling.',
      ],
    },
    {
      unit: 3, topicIds: ['3.6', '3.8', '3.9'], taskType: 'FRQ 3: Environmental Problem & Calculations',
      title: 'Project national demographic doubling time and Stage 2-to-3 transition policies',
      prompt: 'Plan a quantitative and policy response calculating natural population growth and doubling time from national vital statistics, then justifying social investments that accelerate demographic transition. Planning exercise only.',
      stimulus: 'Original synthetic scenario: Country M reports a crude birth rate (CBR) of 34 births per 1,000 people, a crude death rate (CDR) of 9 deaths per 1,000 people, zero net migration, a total fertility rate (TFR) of 4.6, and 41% of its population under age 15.',
      taskParts: [
        'Calculate Country M annual percentage natural growth rate and estimate its population doubling time using the Rule of 70 (show all work).',
        'Identify Country M current stage in the Demographic Transition Model and explain why total population would still expand for decades even if TFR fell to 2.1 tomorrow.',
        'Propose two evidence-based social or public-health policies that consistently reduce TFR during Stage 3, explaining the demographic mechanism of each.',
      ],
      planningFrame: [
        { label: 'Growth Math', guidance: 'Divide (CBR - CDR) by 10 to get r(%), then divide 70 by r(%) for doubling years.' },
        { label: 'DTM Stage', guidance: 'Match low CDR + high CBR + 41% youth base to Stage 2 rapid transitional growth.' },
        { label: 'Momentum', guidance: 'Connect the wide under-15 cohort entering childbearing age to sustained population momentum.' },
        { label: 'Policies', guidance: 'Link secondary education for girls and voluntary family planning/maternal healthcare directly to lower desired TFR.' },
      ],
      successCriteria: [
        'Growth rate is accurately calculated as (34 - 9) / 10 = 2.5% per year.',
        'Doubling time is accurately computed via Rule of 70 as 70 / 2.5 = 28 years.',
        'Stage 2 is justified using falling CDR and persistent high CBR, and population momentum is explained via the large youth base.',
        'Two non-coercive social policies (e.g., girls education, accessible contraception/healthcare) are tied to delayed childbearing and lower TFR.',
      ],
      commonPitfalls: [
        'Forgetting to divide (34 - 9) = 25 by 10, yielding an impossible 25% annual growth rate.',
        'Multiplying 70 by 2.5 instead of dividing 70 by 2.5.',
        'Claiming population stops growing instantly the year TFR hits 2.1.',
        'Confusing Stage 2 with Stage 1 (which has high CDR as well as high CBR).',
      ],
      sampleOutline: [
        'Calculations: r = (34 - 9)/10 = 2.5%/yr; Td = 70 / 2.5 = 28 years.',
        'DTM & Momentum: Stage 2 (low CDR, high CBR); 41% under age 15 guarantees decades of population momentum as youth reach reproductive age.',
        'Stage 3 Drivers: Expand secondary schooling for girls (delays marriage/raises career opportunity) and voluntary family-planning clinics (enables birth spacing).',
      ],
    },
    {
      unit: 4, topicIds: ['4.3', '4.6', '4.9'], taskType: 'FRQ 2: Analyze Environmental Problem & Propose Solution',
      title: 'Evaluate coastal watershed flooding and Peruvian upwelling disruption during El Nino',
      prompt: 'Plan an analytical response explaining how El Nino alters eastern Pacific oceanography and rainfall, then proposing watershed-scale soil and runoff management to buffer coastal storm flooding. Planning exercise only.',
      stimulus: 'Original synthetic scenario: Satellite buoys detect equatorial Pacific trade winds weakening sharply and eastern Pacific sea-surface temperatures rising +2.3 degrees C above normal. Coastal river valleys in northern Peru—where hillsides were recently cleared and compacted clay soils dominate—expect heavy convective storms while coastal anchovy fleets report plummeting catches.',
      taskParts: [
        'Explain the ocean-atmosphere mechanism by which weakened trade winds simultaneously reduce Peruvian anchovy harvests and intensify coastal rainfall.',
        'Explain how compacted clay soils and cleared steep watershed slopes amplify flash-flood peak discharge during intense El Nino storms.',
        'Propose two watershed-level land-management practices that reduce storm runoff and sediment erosion, justifying how each alters soil infiltration or flow velocity.',
      ],
      planningFrame: [
        { label: 'ENSO Physics', guidance: 'Connect weak trades -> warm water surging east -> deeper thermocline (no cold nutrient upwelling) + warm moist rising air (heavy rain).' },
        { label: 'Watershed', guidance: 'Link low-permeability clay + steep cleared slopes -> minimal infiltration and rapid flashy overland runoff.' },
        { label: 'Mitigation 1', guidance: 'Propose hillside reforestation or terracing to intercept rain and slow slope flow velocity.' },
        { label: 'Mitigation 2', guidance: 'Propose riparian buffer strips or permeable floodplain detention wetlands to trap silt and store storm peaks.' },
      ],
      successCriteria: [
        'Links weakened trade winds to eastward warm-water pileup, suppressed cold nutrient upwelling, and food-web collapse.',
        'Links warm eastern Pacific sea surfaces to heightened evaporation, convection, and heavy coastal rain.',
        'Explains why low clay permeability and lost root cover raise peak runoff and sediment load.',
        'Proposes two concrete watershed practices with clear physical infiltration or velocity-reduction mechanisms.',
      ],
      commonPitfalls: [
        'Reversing El Nino and La Nina by claiming El Nino strengthens cold Peruvian upwelling.',
        'Claiming clay has high permeability that drains rainwater rapidly underground.',
        'Suggesting concrete channel straightening, which actually accelerates downstream flash flooding.',
        'Ignoring the biological nutrient-upwelling link between the thermocline and anchovy stocks.',
      ],
      sampleOutline: [
        'ENSO: Weakened trades shift warm water eastward, deepening the thermocline (cutting off deep nitrate for phytoplankton/anchovies) while fueling coastal rain.',
        'Runoff: Compacted clay has tiny slow-draining pores and cleared slopes lack roots, producing flashy muddy peak discharges.',
        'Solutions: Contour terracing with native shrubs slows slope velocity; restored floodplain riparian buffers trap silt and absorb flood volume.',
      ],
    },
    {
      unit: 5, topicIds: ['5.5', '5.13', '5.14'], taskType: 'FRQ 3: Environmental Problem & Calculations',
      title: 'Quantify aquifer irrigation savings and design an IPM transition plan',
      prompt: 'Plan a quantitative and management response calculating groundwater savings from switching to drip irrigation in an overdrafted basin, then designing an Integrated Pest Management plan to cut agricultural runoff. Planning exercise only.',
      stimulus: 'Original synthetic scenario: An irrigated vegetable cooperative draws 12,000 m3 of groundwater per growing season from a declining aquifer using conventional furrow irrigation operating at 60% water-use efficiency. Members also apply weekly calendar sprays of a broad-spectrum insecticide, yet aphid outbreaks have worsened while beneficial ladybugs vanished.',
      taskParts: [
        'Calculate how much water currently reaches crop roots at 60% efficiency, and calculate how much total groundwater withdrawal the farm saves if it delivers that exact same root-zone volume using 90%-efficient drip irrigation.',
        'Explain using evolutionary and ecological principles why weekly broad-spectrum spraying worsened aphid outbreaks.',
        'Design a three-step Integrated Pest Management (IPM) protocol that reduces chemical runoff while protecting marketable crop yields.',
      ],
      planningFrame: [
        { label: 'Water Math', guidance: 'Find root need = 12,000 x 0.60 = 7,200 m3; then divide 7,200 / 0.90 = 8,000 m3 needed -> 4,000 m3 saved.' },
        { label: 'Treadmill', guidance: 'Cite selection for pre-existing resistant aphid alleles plus elimination of natural ladybug predators.' },
        { label: 'IPM Steps', guidance: 'Sequence scouting/economic thresholds -> biological/cultural controls -> narrow targeted spray only if threshold exceeded.' },
        { label: 'Check', guidance: 'Verify units (m3) and confirm IPM does not require abandoning crops to uncontrolled pest loss.' },
      ],
      successCriteria: [
        'Root-zone water need is computed accurately as 12,000 x 0.60 = 7,200 m3.',
        'New drip withdrawal is 7,200 / 0.90 = 8,000 m3, saving 12,000 - 8,000 = 4,000 m3 of groundwater.',
        'Pesticide treadmill explanation integrates both natural selection for resistance and secondary loss of natural predators.',
        'IPM sequence includes monitoring thresholds, biological/cultural controls (ladybugs, crop rotation), and last-resort targeted treatment.',
      ],
      commonPitfalls: [
        'Calculating 30% of 12,000 (3,600 m3) instead of holding delivered root-zone water constant (7,200 / 0.90 = 8,000 -> 4,000 m3 saved).',
        'Claiming insecticide caused aphids to mutate intentionally to resist poison.',
        'Defining IPM as zero pest monitoring or banning all interventions permanently.',
        'Omitting units (cubic meters) in numerical calculation steps.',
      ],
      sampleOutline: [
        'Math: Root need = 12,000 x 0.60 = 7,200 m3; Drip withdrawal = 7,200 / 0.90 = 8,000 m3; Net aquifer savings = 4,000 m3/season.',
        'Resistance: Broad sprays killed predatory ladybugs and selected for genetically resistant aphids (pesticide treadmill).',
        'IPM Plan: (1) Weekly pest scouting against economic thresholds; (2) Crop rotation and flowering strips hosting predatory wasps/ladybugs; (3) Targeted narrow insecticidal soap only above threshold.',
      ],
    },
    {
      unit: 6, topicIds: ['6.8', '6.12', '6.13'], taskType: 'FRQ 3: Environmental Problem & Calculations',
      title: 'Size a community solar-plus-wind portfolio and evaluate grid intermittency',
      prompt: 'Plan a quantitative energy analysis calculating annual wind generation and residential electricity savings, then proposing grid-integration measures for renewable intermittency. Planning exercise only.',
      stimulus: 'Original synthetic scenario: A coastal town installs four 2.5 MW wind turbines operating at an average annual capacity factor of 40%. Simultaneously, 500 households each replace an inefficient 1.5 kW electric space heater (running 4 hours/day for 30 winter days at $0.15/kWh) with a heat pump that cuts electricity demand by two-thirds.',
      taskParts: [
        'Calculate the total annual electricity generated (in MWh/yr) by all four 2.5 MW wind turbines across an 8,760-hour year at a 40% capacity factor.',
        'Calculate the monthly electricity cost of one 1.5 kW space heater before upgrade and the combined monthly dollar savings across all 500 upgraded households.',
        'Identify one grid-reliability challenge of high wind penetration and propose two technical strategies utilities use to maintain 24/7 power balance.',
      ],
      planningFrame: [
        { label: 'Wind Math', guidance: 'Total MW = 4 x 2.5 = 10 MW; Annual MWh = 10 MW x 8,760 hr x 0.40 = 35,040 MWh/yr.' },
        { label: 'Bill Math', guidance: 'Per home: 1.5 x 4 x 30 = 180 kWh x $0.15 = $27; 2/3 saved = $18/home x 500 homes = $9,000/mo.' },
        { label: 'Challenge', guidance: 'Name wind intermittency and mismatch between windy overnight hours and evening demand peaks.' },
        { label: 'Grid Tools', guidance: 'Propose utility battery/pumped-hydro storage plus time-of-use smart-grid demand shifting or wider transmission.' },
      ],
      successCriteria: [
        'Four-turbine output is accurately calculated as 4 x 2.5 x 8,760 x 0.40 = 35,040 MWh/yr.',
        'Per-home baseline bill is $27/month (180 kWh), saving $18/home and $9,000/month across 500 homes.',
        'Intermittency/variability is accurately identified without falsely claiming wind emits air pollutants.',
        'Two viable grid-balancing solutions (storage, demand response, regional transmission) are justified.',
      ],
      commonPitfalls: [
        'Forgetting to multiply by 4 turbines or omitting the 40% capacity factor.',
        'Confusing kW power with kWh energy by skipping hours per day or days per month.',
        'Computing remaining bill ($9/home) instead of dollars saved ($18/home).',
        'Claiming wind turbines require fossil fuel combustion inside the nacelle to spin.',
      ],
      sampleOutline: [
        'Wind: 10 MW x 8,760 hr x 0.40 = 35,040 MWh/yr.',
        'Savings: 1.5 kW x 4 hr x 30 d = 180 kWh -> $27/home; cutting demand by 2/3 saves $18/home x 500 = $9,000/month.',
        'Grid integration: Pair utility-scale lithium/pumped-hydro storage with time-of-use EV charging to absorb overnight wind and shave evening peaks.',
      ],
    },
    {
      unit: 7, topicIds: ['7.2', '7.3', '7.6', '7.7'], taskType: 'FRQ 2: Analyze Environmental Problem & Propose Solution',
      title: 'Diagnose a mountain-basin smog inversion and evaluate SO2/NOx control policies',
      prompt: 'Plan a comprehensive air-quality analysis diagnosing why ozone and PM2.5 spike during a valley thermal inversion, comparing acid-rain sensitivity across bedrock types, and recommending emission controls. Planning exercise only.',
      stimulus: 'Original synthetic scenario: A sunny mountain-ringed metropolitan basin experiences a stagnant winter thermal inversion where air at 300 m altitude is 6 degrees C warmer than valley-floor air. Morning rush-hour NO peaks at 8:00 AM while PM2.5 climbs sharply; meanwhile, downwind granite-basin alpine lakes drop from pH 6.2 to 4.2 near an older unscrubbed coal power plant.',
      taskParts: [
        'Explain the physical mechanism by which the 300 m warm layer traps surface pollutants in the mountain basin.',
        'Calculate the fold increase in hydrogen ion concentration [H+] in the alpine lakes as pH drops from 6.2 to 4.2, and explain why granite watersheds acidify far more severely than limestone watersheds.',
        'Propose one vehicle-level control and one coal-plant control technology, naming the specific pollutants each technology removes.',
      ],
      planningFrame: [
        { label: 'Inversion', guidance: 'Contrast cooler dense valley air capped by warmer buoyant air above, plus surrounding mountains blocking lateral winds.' },
        { label: 'Acid Math & Geology', guidance: 'Compute 10^(6.2 - 4.2) = 100x [H+]; contrast unbuffered granite (leaching Al3+) vs. CaCO3 limestone buffering.' },
        { label: 'Vehicle Fix', guidance: 'Name three-way catalytic converters (or EV transit) reducing NOx, CO, and VOCs.' },
        { label: 'Plant Fix', guidance: 'Name wet limestone scrubbers (SO2) and electrostatic precipitators/baghouses (PM2.5/fly ash).' },
      ],
      successCriteria: [
        'Inversion trapping mechanism links vertical density stability and basin topography clearly.',
        'Acidity increase is calculated logarithmically as 10^2 = 100 times greater [H+].',
        'Bedrock contrast links limestone CaCO3 acid-neutralizing capacity vs. granite susceptibility and toxic aluminum leaching.',
        'Control technologies accurately match pollutants (catalytic converter -> NOx/CO/VOC; wet scrubber -> SO2; precipitator -> PM).',
      ],
      commonPitfalls: [
        'Claiming pH 4.2 is 2 times or 20 times more acidic than pH 6.2.',
        'Saying cooler air sitting over warm air causes a thermal inversion.',
        'Matching wet scrubbers to CO2 removal instead of acidic SO2 neutralization.',
        'Proposing taller smokestacks as a solution, which merely exports acid deposition downwind.',
      ],
      sampleOutline: [
        'Inversion: Warm air aloft acts as a buoyant cap over cooler dense surface air while mountains block horizontal dispersion.',
        'Acid Rain: 10^(6.2 - 4.2) = 100x higher [H+]; granite lacks carbonate (CaCO3) buffers found in limestone, allowing pH drop and Al3+ toxicity to fish gills.',
        'Controls: Vehicle catalytic converters reduce NOx/CO/VOCs; coal-plant wet limestone scrubbers neutralize SO2 and baghouses trap PM2.5.',
      ],
    },
    {
      unit: 8, topicIds: ['8.5', '8.8', '8.11', '8.12'], taskType: 'FRQ 1: Design an Investigation',
      title: 'Design a Daphnia bioassay to determine LD50 and evaluate wastewater remediation',
      prompt: 'Plan a controlled aquatic toxicology investigation to measure the LD50 of a runoff herbicide on water fleas (Daphnia magna), then propose wastewater upgrades to protect downstream bay oxygen. Planning exercise only.',
      stimulus: 'Original synthetic scenario: Following heavy spring rains, agricultural runoff containing a newly formulated herbicide enters a stream that also receives effluent from a town wastewater plant equipped only with primary screening and secondary aeration (no tertiary nutrient removal).',
      taskParts: [
        'Design a controlled laboratory dose-response experiment using Daphnia magna to determine the 48-hour LD50 (LC50) of the herbicide, specifying treatment groups, control group, dependent variable, and three controlled variables.',
        'Explain how researchers identify both the threshold dose and the LD50 from the resulting sigmoidal dose-response curve, and note why ED50 sublethal data still matter.',
        'Explain why upgrading the municipal wastewater plant to include tertiary treatment would reduce summer hypoxia in the receiving estuary.',
      ],
      planningFrame: [
        { label: 'Experimental Setup', guidance: 'Include 0 mg/L clean-water control + >=5 serial herbicide concentrations with replicated beakers of equal Daphnia counts.' },
        { label: 'Constants', guidance: 'Hold water temperature, dissolved oxygen, pH, light cycle, and Daphnia age/source constant across all groups.' },
        { label: 'Curve Analysis', guidance: 'Define threshold (first measurable mortality/effect), LD50 (50% mortality), and ED50 (50% sublethal impairment like immobility).' },
        { label: 'Tertiary Link', guidance: 'Explain that secondary treatment leaves dissolved N/P, whereas tertiary nutrient removal prevents estuarine algal blooms and microbial O2 depletion.' },
      ],
      successCriteria: [
        'Experimental design includes a zero-herbicide control, multiple serial concentrations, replication, and measured % mortality after 48 hours.',
        'At least three relevant aquatic constants (temperature, pH, DO, volume, organism age) are explicitly controlled.',
        'Threshold dose, LD50, and sublethal ED50 importance are accurately distinguished.',
        'Tertiary treatment is directly linked to removing dissolved nitrogen/phosphorus to halt cultural eutrophication and hypoxia.',
      ],
      commonPitfalls: [
        'Testing only a single herbicide dose, which cannot generate a dose-response curve or locate LD50.',
        'Omitting a 0 mg/L unexposed control group to verify baseline Daphnia survival.',
        'Confusing threshold dose with LD50 or claiming higher LD50 means higher toxicity.',
        'Saying secondary treatment removes large trash (primary) or 100% of dissolved nitrate (tertiary).',
      ],
      sampleOutline: [
        'Bioassay: 6 treatments (0, 2, 5, 10, 20, 40 mg/L), 3 replicate beakers of 20 Daphnia each; hold temp (20 C), pH (7.2), DO, and light constant; count % mortality at 48 h.',
        'Curve: Plot % mortality vs. log dose; threshold = onset of response, LD50 = dose at 50% mortality; ED50 tracks sublethal swimming/reproduction loss at lower doses.',
        'Tertiary Upgrade: Biological nutrient removal strips residual nitrate/phosphate missed by secondary aeration, curbing bay algal blooms and bacterial oxygen depletion.',
      ],
    },
    {
      unit: 9, topicIds: ['9.4', '9.5', '9.7', '9.10'], taskType: 'FRQ 2: Analyze Environmental Problem & Propose Solution',
      title: 'Synthesize ocean acidification, permafrost feedback, and HIPPCO conservation',
      prompt: 'Plan an integrated Unit 9 response linking rising atmospheric CO2 to ocean acidification chemistry and Arctic permafrost feedback, then justifying global mitigation alongside habitat-connectivity conservation. Planning exercise only.',
      stimulus: 'Original synthetic scenario: Atmospheric monitoring records CO2 surpassing 425 ppm alongside surface ocean pH declining from 8.2 to 8.1 and rapid thawing of northern boreal permafrost. Meanwhile, coastal shellfish hatcheries report malformed oyster larvae and highway expansion is splitting remaining coastal forest reserves.',
      taskParts: [
        'Write or describe the seawater chemical pathway by which rising atmospheric CO2 lowers ocean pH and reduces carbonate ion availability for larval oysters.',
        'Explain why thawing Arctic permafrost represents a positive (amplifying) climate feedback loop rather than a stabilizing negative feedback.',
        'Propose one global climate mitigation policy addressing root ocean acidification and one landscape-scale conservation measure mitigating forest habitat fragmentation (citing HIPPCO).',
      ],
      planningFrame: [
        { label: 'Carbonate Chemistry', guidance: 'Trace CO2 + H2O -> H2CO3 -> H+ + HCO3-, noting H+ consumes CO3^2- needed for CaCO3 shells.' },
        { label: 'Feedback Loop', guidance: 'Trace warming -> permafrost thaw -> microbial decay -> CH4 & CO2 release -> additional warming.' },
        { label: 'Mitigation', guidance: 'Propose fossil-fuel phase-down/carbon pricing/clean electricity to cut CO2 directly (not just local adaptation).' },
        { label: 'Fragmentation Fix', guidance: 'Identify H (habitat loss/fragmentation) in HIPPCO and propose wildlife overpasses/corridors restoring gene flow.' },
      ],
      successCriteria: [
        'Accurately traces CO2 hydration to carbonic acid, rising H+ (~26% from pH 8.2 to 8.1), and depleted CO3^2- impairing CaCO3 shell building.',
        'Explains permafrost thaw as an amplifying positive feedback releasing microbial CO2 and CH4.',
        'Mitigation solution directly cuts CO2 emissions rather than confusing adaptation (seawalls) with arresting ocean acidification.',
        'Conservation measure connects highway fragmentation/edge effects to vegetated corridors or wildlife crossings restoring dispersal and gene flow.',
      ],
      commonPitfalls: [
        'Blaming the stratospheric ozone hole or acid rain SO2 as the primary cause of open-ocean acidification.',
        'Confusing "positive feedback" with "beneficial outcome" instead of self-amplifying warming.',
        'Proposing seawalls or floating sea-ice protection as solutions to dissolved CO2 ocean acidification.',
        'Failing to connect corridors to reduced inbreeding and edge effects under HIPPCO habitat fragmentation.',
      ],
      sampleOutline: [
        'Acidification: CO2 + H2O -> H2CO3 -> H+ + HCO3-; extra H+ lowers pH and binds CO3^2-, starving oyster larvae of carbonate for CaCO3 shells.',
        'Permafrost: Warming thaws frozen peat -> microbes emit CO2 and high-GWP CH4 -> stronger radiative forcing accelerates further thaw.',
        'Solutions: Carbon pricing/clean-grid standards cut global CO2 at its source; wildlife overpasses reconnect highway-split forests to reduce HIPPCO fragmentation and inbreeding.',
      ],
    },
  ];

  return specs.map((spec) => {
    const chapterId = `ap-apes-ch-${String(spec.unit).padStart(2, '0')}`;
    return {
      id: `ap-apes-workshop-${String(spec.unit).padStart(2, '0')}`,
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
  return chapters.flatMap((chapter, chIndex) =>
    chapter.sections.map((section, secIndex) => ({
      id: secIndex === 0
        ? `ap-apes-card-${String(chIndex + 1).padStart(2, '0')}`
        : `ap-apes-card-${String(chIndex + 1).padStart(2, '0')}-s${secIndex + 1}`,
      chapterId: chapter.id,
      sectionId: section.id,
      domainId: chapter.domainId,
      domain: chapter.domain,
      front: secIndex === 0
        ? chapter.objectives[0]
        : `What core environmental mechanism, equation, or boundary governs ${section.heading}?`,
      back: `${(section.content || '').split('. ').slice(0, 2).join('. ').replace(/\.+$/, '')}.`,
      reviewStatus: 'source-reviewed-editorial-pass',
      references: chapter.references.slice(),
      reviewNote: 'Original AP Environmental Science foundation study card; independent subject-expert review remains pending.',
    }))
  );
}

function buildMemoryAids(chapters) {
  const cues = [
    'Energy flows one way (NPP = GPP - R; 10% per trophic arrow), while C, N, P, and H2O cycle—remember Phosphorus has NO gas phase.',
    'Big + Near islands = max species; Soil left after fire = Secondary succession, Bare rock = Primary succession.',
    'Vital rates are per 1,000 -> divide by 10 for r(%), then Rule of 70 = 70 / r(%); logistic growth peaks at K/2.',
    'Tilt (23.5 deg) makes seasons; 30-deg deserts come from dry sinking Hadley air; El Nino = weak trades, warm/wet/low-fish Peru.',
    'Drip (~90%) beats flood (~60%); IPM monitors first and sprays last; exposed pyrite (FeS2) makes sulfuric acid mine drainage.',
    'Multiply stage efficiencies (e1 x e2 x e3); halve mass by 2^n for half-lives; kW x hours = kWh.',
    'pH and dB are base-10 logs (2 pH = 100x [H+]; 30 dB = 1,000x intensity); Scrubbers = SO2, Precipitators = PM, Catalytic = NOx/CO/VOC.',
    'Lower LD50 = MORE toxic; Dead algae -> aerobic bacteria -> hypoxia; Sewage: Primary solids, Secondary BOD, Tertiary N/P.',
    'Ozone hole = CFCs + UV-B (Montreal Protocol) != Climate change = CO2/CH4/N2O + IR; Sea level = thermal expansion + land ice; HIPPCO #1 = Habitat loss.',
  ];
  return chapters.map((chapter, index) => ({
    id: `ap-apes-memory-${String(index + 1).padStart(2, '0')}`,
    chapterId: chapter.id,
    type: 'reasoning cue',
    title: `${APES_UNITS[index].shortLabel}: high-yield reasoning anchor`,
    content: cues[index],
    tags: chapter.sections[0].keyTerms.slice(0, 4),
    domain: chapter.domain,
    references: chapter.references.slice(),
    reviewStatus: 'source-reviewed-editorial-pass',
    reviewNote: 'Original AP Environmental Science retrieval cue; independent subject-expert and accessibility validation remain pending.',
  }));
}

function buildRoutingAndStudyPlans(chapters, items, flashcards, memoryAids, quickReference, diagrams, playbooks) {
  const topicDiagnosticRoutes = [];
  chapters.forEach((chapter, chIdx) => {
    const unit = APES_UNITS[chIdx];
    const memoryAidId = memoryAids[chIdx].id;
    chapter.sections.forEach((section, secIdx) => {
      const group = unit.sectionGroups[secIdx];
      const secItems = items.filter((item) => item.learningSectionId === section.id);
      const secItemIds = secItems.map((item) => item.id);
      const third = Math.max(1, Math.floor(secItemIds.length / 3));
      const fIds = secItemIds.slice(0, third);
      const dIds = secItemIds.slice(third, third * 2);
      const tIds = secItemIds.slice(third * 2);
      const card = flashcards.find((c) => c.sectionId === section.id);
      const check = chapter.knowledgeChecks[secIdx];
      const pb = playbooks[chIdx % playbooks.length];
      const routeId = `ap-apes-diagnostic-u${unit.number}-s${secIdx + 1}`;
      topicDiagnosticRoutes.push({
        id: routeId,
        unitId: unit.id,
        unitNumber: unit.number,
        chapterId: chapter.id,
        sectionIds: [section.id],
        flashcardIds: card ? [card.id] : [],
        memoryAidIds: [memoryAidId],
        knowledgeCheckIds: check ? [check.id] : [],
        topicRouteId: group.topics[0],
        topicLabel: section.heading,
        frameworkTopicIds: group.topics.slice(),
        learningObjectiveId: `ap-apes-lo-${group.topics[0].replace('.', '-')}`,
        itemIds: secItemIds,
        diagnosticSets: [
          {
            id: `${routeId}-foundation`,
            stage: 'foundation',
            label: 'Foundation concept check',
            purpose: 'Verify core definitions, reservoir flows, and baseline environmental mechanisms.',
            sectionId: section.id,
            itemIds: fIds,
            secureAction: 'Continue to the depth set.',
            needsRepairAction: `Open ${pb.id} at the recognize/repair stage, review ${section.heading}, and retry this set.`,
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
            label: 'Depth and quantitative analysis check',
            purpose: 'Verify quantitative routines, data interpretation, and mechanism boundaries.',
            sectionId: section.id,
            itemIds: dIds.length ? dIds : fIds,
            secureAction: 'Continue to the transfer set.',
            needsRepairAction: `Open ${pb.id} at the practice stage, rework the section data table, and retry this set.`,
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
            label: 'Transfer and solution-evaluation check',
            purpose: 'Apply principles to unfamiliar environmental trade-offs and sustainable interventions.',
            sectionId: section.id,
            itemIds: tIds.length ? tIds : secItemIds.slice(-1),
            secureAction: 'Record a reflection and advance to the next section route.',
            needsRepairAction: `Open ${pb.id} at the retry stage and re-check the transfer move for ${section.heading}.`,
            evidenceUse: 'Learner reflection and deterministic formative routing only.',
            unscored: true,
            automatedScoring: false,
            officialScore: false,
            readinessInference: false,
            releaseEligible: false,
          },
        ],
        requiredSetOrder: [`${routeId}-foundation`, `${routeId}-depth`, `${routeId}-transfer`],
        misconceptionBoundary: section.commonMisconceptions[0],
        studyMove: section.transferMove,
        remediationPlaybookId: pb.id,
        routingRules: [
          { signal: 'foundation-needs-repair', action: 'Complete recognize and repair steps, then retry the foundation set.' },
          { signal: 'depth-needs-repair', action: 'Rework the section data table and equations, then retry the depth set.' },
          { signal: 'transfer-needs-repair', action: 'Complete transfer reflection and solution trade-off check, then retry.' },
          { signal: 'set-secure', action: 'Advance to the next required set; after transfer, choose the next route.' },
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

  const studySessionPlans = chapters.map((chapter, idx) => {
    const unit = APES_UNITS[idx];
    const unitItems = items.filter((item) => item.domainId === unit.id).slice(0, 12).map((item) => item.id);
    const refCard = quickReference[idx];
    const diagram = diagrams[idx];
    const pb = playbooks[idx % playbooks.length];
    return {
      id: `ap-environmental-science-foundation-pilot-session-ch-${String(unit.number).padStart(2, '0')}`,
      title: `${unit.label} guided study session`,
      sessionType: 'unit-launch',
      purpose: `Move through "${unit.label}" (${unit.shortLabel}) from high-yield quick-reference review and concept flow to worked data analysis, targeted practice, and misconception repair in 40 minutes.`,
      durationMinutes: 40,
      chapterId: chapter.id,
      itemIds: unitItems,
      steps: [
        { order: 1, id: 'orient', label: 'Orient', durationMinutes: 5, action: `Read chapter takeaways for "${unit.label}" and review the "${refCard.title}" quick-reference checklist.` },
        { order: 2, id: 'study-visual', label: 'Core study and diagram', durationMinutes: 10, action: `Study the three chapter sections and trace "${diagram.title}" step by step with its text equivalent.` },
        { order: 3, id: 'applied-retrieval', label: 'Applied retrieval', durationMinutes: 10, action: `Complete the worked data tables and three inline knowledge checks across "${unit.shortLabel}" without peeking.` },
        { order: 4, id: 'targeted-drill', label: 'Targeted question drill', durationMinutes: 10, action: `Complete ${unitItems.length} linked practice items for "${unit.label}" and verify all units and calculations.` },
        { order: 5, id: 'repair-reflect', label: 'Trap repair and reflection', durationMinutes: 5, action: `For any missed item, run "${pb.title}" and log one concrete check before your next set.` },
      ],
      status: 'internal-study-session',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  // Add 2 cumulative mixed-unit sessions (11 total)
  const units1to5Sample = APES_UNITS.slice(0, 5).flatMap((u) => items.filter((i) => i.domainId === u.id).slice(0, 3).map((i) => i.id));
  const units6to9Sample = APES_UNITS.slice(5, 9).flatMap((u) => items.filter((i) => i.domainId === u.id).slice(0, 4).map((i) => i.id));
  studySessionPlans.push(
    {
      id: 'ap-environmental-science-foundation-pilot-session-mixed-01',
      title: 'Units 1-5 Ecology, Populations, Earth Systems & Land Use Synthesis',
      sessionType: 'cumulative-mixed',
      purpose: 'Interleave foundational ecology, demography math, soil/ENSO Earth systems, and agricultural sustainability across a 45-minute synthesis block.',
      durationMinutes: 45,
      chapterId: chapters[0].id,
      itemIds: units1to5Sample,
      steps: [
        { order: 1, id: 'orient', label: 'Quick-reference sweep', durationMinutes: 5, action: 'Scan Units 1-5 formula cards: NPP, 10% rule, Rule of 70, ENSO, and irrigation efficiency.' },
        { order: 2, id: 'mixed-drill', label: 'Interleaved practice', durationMinutes: 25, action: 'Complete the 15 interleaved items spanning Units 1-5 without unit labels.' },
        { order: 3, id: 'repair', label: 'Cross-unit review', durationMinutes: 15, action: 'Audit missed calculations and review linked lesson sections for any missed topic.' },
      ],
      status: 'internal-study-session',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
    {
      id: 'ap-environmental-science-foundation-pilot-session-mixed-02',
      title: 'Units 6-9 Energy, Pollution & Global Change Capstone Synthesis',
      sessionType: 'cumulative-mixed',
      purpose: 'Interleave energy accounting, air/water pollution controls, toxicology LD50, ozone vs. climate, and HIPPCO conservation in a 45-minute block.',
      durationMinutes: 45,
      chapterId: chapters[8].id,
      itemIds: units6to9Sample,
      steps: [
        { order: 1, id: 'orient', label: 'Quick-reference sweep', durationMinutes: 5, action: 'Review Units 6-9 anchors: kWh/half-life math, pH/dB logs, LD50, GWP, and ESA vs. CITES.' },
        { order: 2, id: 'mixed-drill', label: 'Interleaved practice', durationMinutes: 25, action: 'Complete the 16 interleaved items spanning Units 6-9, emphasizing Unit 9 high-weight themes.' },
        { order: 3, id: 'repair', label: 'Capstone FRQ outline', durationMinutes: 15, action: 'Outline one unscored Unit 9 FRQ workshop and verify every ozone vs. climate distinction.' },
      ],
      status: 'internal-study-session',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    }
  );

  const spacedReviewPlans = chapters.map((chapter, idx) => {
    const unit = APES_UNITS[idx];
    return {
      id: `ap-environmental-science-foundation-pilot-spaced-ch-${String(unit.number).padStart(2, '0')}`,
      topicId: chapter.id,
      topicLabel: `${unit.number}. ${unit.label}`,
      unitId: unit.id,
      chapterId: chapter.id,
      cadenceStages: [
        { order: 1, id: 'same-day-retry', label: 'Same-day retry', intervalHours: 0, action: 'Retry missed checks and trace the unit concept-flow diagram', completionEvidence: `Record one corrected rationale for "${unit.label}".` },
        { order: 2, id: 'next-day-recall', label: 'Next-day recall', intervalHours: 24, action: 'Recall chapter takeaways, glossary terms, and flashcards without notes', completionEvidence: 'Retrieve key equations, pollutants, and environmental laws from memory.' },
        { order: 3, id: 'three-day-transfer', label: 'Three-day transfer', intervalHours: 72, action: 'Rework a quantitative calculation or FRQ outline under changed numbers', completionEvidence: 'State the physical/ecological mechanism that holds in a new scenario.' },
        { order: 4, id: 'seven-day-mixed', label: 'Seven-day mixed check', intervalHours: 168, action: 'Run a mixed-unit practice set and verify misconception traps stay closed', completionEvidence: 'Confirm independent accuracy across interleaved APES domains.' },
      ],
      intervalHours: [0, 24, 72, 168],
      status: 'internal-spaced-review-plan',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  const unitReviewRoutes = chapters.map((chapter, idx) => {
    const unit = APES_UNITS[idx];
    const unitItemIds = items.filter((i) => i.domainId === unit.id).map((i) => i.id);
    return {
      id: `ap-environmental-science-foundation-pilot-unit-review-${String(unit.number).padStart(2, '0')}`,
      unitId: unit.id,
      unitNumber: unit.number,
      unitLabel: unit.label,
      chapterId: chapter.id,
      topicDiagnosticRouteIds: chapter.sections.map((s) => s.id),
      itemIds: unitItemIds,
      mixedPracticeItemIds: unitItemIds.slice(0, 12),
      purpose: `Consolidate "${unit.label}" (${unit.shortLabel}) across 3 lessons and ${unitItemIds.length} linked practice items.`,
      status: 'internal-unit-review-route',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  const foundationalIds = items.filter((i) => i.difficulty === 'foundational').slice(0, 45).map((i) => i.id);
  const moderateIds = items.filter((i) => i.difficulty === 'moderate').slice(0, 45).map((i) => i.id);
  const challengingIds = items.filter((i) => i.difficulty === 'challenging' || i.practiceId === 'SP6' || i.practiceId === 'SP7').slice(0, 45).map((i) => i.id);

  const reviewLadders = [
    {
      id: 'ap-environmental-science-foundation-pilot-ladder-01-foundation',
      order: 1,
      label: 'Foundation core concepts and cycles',
      studyMode: 'foundation',
      purpose: 'Build reliable foundational recall across ecosystems, biodiversity, populations, Earth systems, and pollution basics.',
      focus: ['Ecosystems', 'Biodiversity', 'Populations', 'Earth Systems'],
      itemIds: foundationalIds,
      status: 'internal-review-ladder',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
    {
      id: 'ap-environmental-science-foundation-pilot-ladder-02-depth',
      order: 2,
      label: 'Applied mechanisms, data, and trade-offs',
      studyMode: 'depth',
      purpose: 'Strengthen cause-effect environmental analysis across land use, energy systems, air/water pollution, and global change.',
      focus: ['Land & Water Use', 'Energy Resources', 'Air Pollution', 'Water & Waste Pollution'],
      itemIds: moderateIds,
      status: 'internal-review-ladder',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
    {
      id: 'ap-environmental-science-foundation-pilot-ladder-03-transfer',
      order: 3,
      label: 'Quantitative routines and sustainable solutions',
      studyMode: 'transfer',
      purpose: 'Master APES mathematical calculations (NPP, Rule of 70, kWh, half-life, pH/dB, LD50, GWP) and evidence-based policy solutions.',
      focus: ['Mathematical Routines', 'Environmental Solutions', 'Global Change'],
      itemIds: challengingIds,
      status: 'internal-review-ladder',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
  ];

  // Build 3 balanced 60-item internal practice forms (A, B, C) spanning all 9 units
  const practiceForms = ['A', 'B', 'C'].map((letter, formIdx) => {
    const formItems = [];
    for (let i = formIdx; i < items.length && formItems.length < 60; i += 3) {
      formItems.push(items[i].id);
    }
    return {
      id: `ap-environmental-science-foundation-pilot-form-internal-${letter.toLowerCase()}`,
      title: `Internal practice form ${letter} (AP Environmental Science Foundation Pilot)`,
      formType: 'internal-selected-response-form',
      itemIds: formItems,
      topicIds: chapters.map((c) => c.id),
      unitIds: APES_UNITS.map((u) => u.id),
      status: 'internal-practice-form',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  return {
    topicDiagnosticRoutes,
    studySessionPlans,
    spacedReviewPlans,
    unitReviewRoutes,
    reviewLadders,
    practiceForms,
  };
}

module.exports = {
  buildQuickReferenceCards,
  buildGlossary,
  buildMisconceptions,
  buildApesWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
};
