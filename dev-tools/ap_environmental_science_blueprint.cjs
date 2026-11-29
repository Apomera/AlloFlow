#!/usr/bin/env node
'use strict';

const CED_URL = 'https://apcentral.collegeboard.org/media/pdf/ap-environmental-science-course-and-exam-description.pdf';
const COURSE_URL = 'https://apstudents.collegeboard.org/courses/ap-environmental-science';
const EXAM_URL = 'https://apcentral.collegeboard.org/courses/ap-environmental-science/exam';
const EPA_URL = 'https://www.epa.gov/environmental-topics';
const NOAA_URL = 'https://www.noaa.gov/education/resource-collections';
const USGS_URL = 'https://www.usgs.gov/educational-resources';
const EIA_URL = 'https://www.eia.gov/energyexplained/';
const OPENSTAX_URL = 'https://openstax.org/details/books/biology-2e';

const ALLOWED_HOSTS = new Set([
  'apcentral.collegeboard.org',
  'apstudents.collegeboard.org',
  'www.epa.gov',
  'www.noaa.gov',
  'www.usgs.gov',
  'www.eia.gov',
  'openstax.org',
]);

const APES_UNITS = [
  {
    id: 'living-world-ecosystems',
    number: 1,
    label: 'Unit 1: The Living World: Ecosystems',
    shortLabel: 'Ecosystems',
    weight: 0.07,
    officialWeightMin: 0.06,
    officialWeightMax: 0.08,
    topics: [
      '1.1 Introduction to Ecosystems',
      '1.2 Terrestrial Biomes',
      '1.3 Aquatic Biomes',
      '1.4 The Carbon Cycle',
      '1.5 The Nitrogen Cycle',
      '1.6 The Phosphorus Cycle',
      '1.7 The Hydrologic (Water) Cycle',
      '1.8 Primary Productivity',
      '1.9 Trophic Levels',
      '1.10 Energy Flow and the 10% Rule',
      '1.11 Food Chains and Food Webs',
    ],
    sectionGroups: [
      { index: 1, heading: 'Ecosystems, Terrestrial Biomes, and Aquatic Biomes', topics: ['1.1', '1.2', '1.3'] },
      { index: 2, heading: 'Biogeochemical Cycles: Carbon, Nitrogen, Phosphorus, and Water', topics: ['1.4', '1.5', '1.6', '1.7'] },
      { index: 3, heading: 'Primary Productivity, Trophic Levels, and Energy Flow', topics: ['1.8', '1.9', '1.10', '1.11'] },
    ],
    referenceUrl: NOAA_URL,
    referenceOrg: 'National Oceanic and Atmospheric Administration (NOAA)',
  },
  {
    id: 'living-world-biodiversity',
    number: 2,
    label: 'Unit 2: The Living World: Biodiversity',
    shortLabel: 'Biodiversity',
    weight: 0.07,
    officialWeightMin: 0.06,
    officialWeightMax: 0.08,
    topics: [
      '2.1 Introduction to Biodiversity',
      '2.2 Ecosystem Services',
      '2.3 Island Biogeography',
      '2.4 Ecological Tolerance',
      '2.5 Natural Disruptions to Ecosystems',
      '2.6 Adaptations',
      '2.7 Ecological Succession',
    ],
    sectionGroups: [
      { index: 1, heading: 'Biodiversity Scales and Ecosystem Services', topics: ['2.1', '2.2'] },
      { index: 2, heading: 'Island Biogeography and Ecological Tolerance', topics: ['2.3', '2.4'] },
      { index: 3, heading: 'Natural Disruptions, Adaptations, and Succession', topics: ['2.5', '2.6', '2.7'] },
    ],
    referenceUrl: USGS_URL,
    referenceOrg: 'U.S. Geological Survey (USGS)',
  },
  {
    id: 'populations',
    number: 3,
    label: 'Unit 3: Populations',
    shortLabel: 'Populations',
    weight: 0.125,
    officialWeightMin: 0.10,
    officialWeightMax: 0.15,
    topics: [
      '3.1 Generalist and Specialist Species',
      '3.2 K-Selected and r-Selected Species',
      '3.3 Survivorship Curves',
      '3.4 Carrying Capacity',
      '3.5 Population Growth and Resource Availability',
      '3.6 Age Structure Diagrams',
      '3.7 Total Fertility Rate',
      '3.8 Human Population Dynamics',
      '3.9 Demographic Transition',
    ],
    sectionGroups: [
      { index: 1, heading: 'Life-History Strategies and Survivorship Curves', topics: ['3.1', '3.2', '3.3'] },
      { index: 2, heading: 'Carrying Capacity and Population Growth Models', topics: ['3.4', '3.5'] },
      { index: 3, heading: 'Human Demography, Fertility, and Demographic Transition', topics: ['3.6', '3.7', '3.8', '3.9'] },
    ],
    referenceUrl: OPENSTAX_URL,
    referenceOrg: 'OpenStax, Rice University',
  },
  {
    id: 'earth-systems-and-resources',
    number: 4,
    label: 'Unit 4: Earth Systems and Resources',
    shortLabel: 'Earth Systems',
    weight: 0.125,
    officialWeightMin: 0.10,
    officialWeightMax: 0.15,
    topics: [
      '4.1 Plate Tectonics',
      '4.2 Soil Formation and Erosion',
      '4.3 Soil Composition and Properties',
      '4.4 Earths Atmosphere',
      '4.5 Global Wind Patterns',
      '4.6 Watersheds',
      '4.7 Solar Radiation and Earths Seasons',
      '4.8 Earths Geography and Climate',
      '4.9 El Nino and La Nina',
    ],
    sectionGroups: [
      { index: 1, heading: 'Plate Tectonics, Soil Formation, and Soil Properties', topics: ['4.1', '4.2', '4.3'] },
      { index: 2, heading: 'Atmospheric Structure, Global Winds, and Watersheds', topics: ['4.4', '4.5', '4.6'] },
      { index: 3, heading: 'Solar Insolation, Geographic Climate Controls, and ENSO', topics: ['4.7', '4.8', '4.9'] },
    ],
    referenceUrl: USGS_URL,
    referenceOrg: 'U.S. Geological Survey (USGS)',
  },
  {
    id: 'land-and-water-use',
    number: 5,
    label: 'Unit 5: Land and Water Use',
    shortLabel: 'Land & Water Use',
    weight: 0.125,
    officialWeightMin: 0.10,
    officialWeightMax: 0.15,
    topics: [
      '5.1 The Tragedy of the Commons',
      '5.2 Clearcutting',
      '5.3 The Green Revolution',
      '5.4 Impacts of Agricultural Practices',
      '5.5 Irrigation Methods',
      '5.6 Pest Control Methods',
      '5.7 Meat Production Methods',
      '5.8 Impacts of Overfishing',
      '5.9 Impacts of Mining',
      '5.10 Impacts of Urbanization',
      '5.11 Ecological Footprints',
      '5.12 Introduction to Sustainability',
      '5.13 Methods to Reduce Urban Runoff',
      '5.14 Integrated Pest Management',
      '5.15 Sustainable Agriculture',
      '5.16 Aquaculture',
      '5.17 Sustainable Forestry',
    ],
    sectionGroups: [
      { index: 1, heading: 'Commons Governance, Agriculture, Irrigation, and Pest Control', topics: ['5.1', '5.2', '5.3', '5.4', '5.5', '5.6'] },
      { index: 2, heading: 'Meat Production, Overfishing, Mining, Urbanization, and Footprints', topics: ['5.7', '5.8', '5.9', '5.10', '5.11'] },
      { index: 3, heading: 'Sustainability, Stormwater Runoff, IPM, Aquaculture, and Forestry', topics: ['5.12', '5.13', '5.14', '5.15', '5.16', '5.17'] },
    ],
    referenceUrl: EPA_URL,
    referenceOrg: 'U.S. Environmental Protection Agency (EPA)',
  },
  {
    id: 'energy-resources-and-consumption',
    number: 6,
    label: 'Unit 6: Energy Resources and Consumption',
    shortLabel: 'Energy Resources',
    weight: 0.125,
    officialWeightMin: 0.10,
    officialWeightMax: 0.15,
    topics: [
      '6.1 Renewable and Nonrenewable Resources',
      '6.2 Global Energy Consumption',
      '6.3 Fuel Types and Uses',
      '6.4 Distribution of Natural Energy Resources',
      '6.5 Fossil Fuels',
      '6.6 Nuclear Power',
      '6.7 Energy from Biomass',
      '6.8 Solar Energy',
      '6.9 Hydroelectric Power',
      '6.10 Geothermal Energy',
      '6.11 Hydrogen Fuel Cell',
      '6.12 Wind Energy',
      '6.13 Energy Conservation',
    ],
    sectionGroups: [
      { index: 1, heading: 'Global Energy Mix, Fossil Fuels, and Resource Distribution', topics: ['6.1', '6.2', '6.3', '6.4', '6.5'] },
      { index: 2, heading: 'Nuclear Power, Biomass, Solar, and Hydroelectric Systems', topics: ['6.6', '6.7', '6.8', '6.9'] },
      { index: 3, heading: 'Geothermal, Hydrogen Fuel Cells, Wind, and Conservation', topics: ['6.10', '6.11', '6.12', '6.13'] },
    ],
    referenceUrl: EIA_URL,
    referenceOrg: 'U.S. Energy Information Administration (EIA)',
  },
  {
    id: 'atmospheric-pollution',
    number: 7,
    label: 'Unit 7: Atmospheric Pollution',
    shortLabel: 'Air Pollution',
    weight: 0.085,
    officialWeightMin: 0.07,
    officialWeightMax: 0.10,
    topics: [
      '7.1 Introduction to Air Pollution',
      '7.2 Photochemical Smog',
      '7.3 Thermal Inversion',
      '7.4 Atmospheric CO2 and Particulates',
      '7.5 Indoor Air Pollutants',
      '7.6 Reduction of Air Pollutants',
      '7.7 Acid Rain',
      '7.8 Noise Pollution',
    ],
    sectionGroups: [
      { index: 1, heading: 'Criteria Air Pollutants, Smog Chemistry, and Thermal Inversions', topics: ['7.1', '7.2', '7.3'] },
      { index: 2, heading: 'Particulates, Carbon Dioxide Sources, and Indoor Air Quality', topics: ['7.4', '7.5'] },
      { index: 3, heading: 'Emission Controls, Acid Deposition, and Noise Pollution', topics: ['7.6', '7.7', '7.8'] },
    ],
    referenceUrl: EPA_URL,
    referenceOrg: 'U.S. Environmental Protection Agency (EPA)',
  },
  {
    id: 'aquatic-and-terrestrial-pollution',
    number: 8,
    label: 'Unit 8: Aquatic and Terrestrial Pollution',
    shortLabel: 'Water & Waste Pollution',
    weight: 0.085,
    officialWeightMin: 0.07,
    officialWeightMax: 0.10,
    topics: [
      '8.1 Sources of Pollution',
      '8.2 Human Impacts on Ecosystems',
      '8.3 Endocrine Disruptors',
      '8.4 Human Impacts on Wetlands and Mangroves',
      '8.5 Eutrophication',
      '8.6 Thermal Pollution',
      '8.7 Persistent Organic Pollutants (POPs)',
      '8.8 Bioaccumulation and Biomagnification',
      '8.9 Solid Waste Disposal',
      '8.10 Waste Reduction Methods',
      '8.11 Sewage Treatment',
      '8.12 Lethal Dose 50% (LD50)',
      '8.13 Dose Response Curve',
      '8.14 Pollution and Human Health',
      '8.15 Pathogens and Infectious Diseases',
    ],
    sectionGroups: [
      { index: 1, heading: 'Pollution Sources, Wetlands, Eutrophication, and Thermal Pollution', topics: ['8.1', '8.2', '8.3', '8.4', '8.5', '8.6'] },
      { index: 2, heading: 'POPs, Biomagnification, Solid Waste, and Sewage Treatment', topics: ['8.7', '8.8', '8.9', '8.10', '8.11'] },
      { index: 3, heading: 'Toxicology (LD50), Dose-Response Curves, and Pathogens', topics: ['8.12', '8.13', '8.14', '8.15'] },
    ],
    referenceUrl: EPA_URL,
    referenceOrg: 'U.S. Environmental Protection Agency (EPA)',
  },
  {
    id: 'global-change',
    number: 9,
    label: 'Unit 9: Global Change',
    shortLabel: 'Global Change',
    weight: 0.19,
    officialWeightMin: 0.15,
    officialWeightMax: 0.20,
    topics: [
      '9.1 Stratospheric Ozone Depletion',
      '9.2 Reducing Ozone Depletion',
      '9.3 The Greenhouse Effect',
      '9.4 Increases in the Greenhouse Gases',
      '9.5 Global Climate Change',
      '9.6 Ocean Warming',
      '9.7 Ocean Acidification',
      '9.8 Invasive Species',
      '9.9 Endangered Species',
      '9.10 Human Impacts on Biodiversity',
    ],
    sectionGroups: [
      { index: 1, heading: 'Stratospheric Ozone Depletion and Montreal Protocol Recovery', topics: ['9.1', '9.2'] },
      { index: 2, heading: 'Greenhouse Gases, Climate Change, and Ocean Impacts', topics: ['9.3', '9.4', '9.5', '9.6', '9.7'] },
      { index: 3, heading: 'Invasive Species, Endangered Species, and Biodiversity Conservation', topics: ['9.8', '9.9', '9.10'] },
    ],
    referenceUrl: NOAA_URL,
    referenceOrg: 'National Oceanic and Atmospheric Administration (NOAA)',
  },
];

const APES_BIG_IDEAS = [
  { id: 'ENG', label: 'Energy Transfer', description: 'Energy conversions underlie all ecological processes, flowing through Earth systems and dissipating as heat.' },
  { id: 'ERT', label: 'Interactions Between Earth Systems', description: 'Earth is one interconnected system where biogeochemical, atmospheric, and geological processes interact across scales.' },
  { id: 'EIN', label: 'Interactions Between Different Species and the Environment', description: 'Humans alter natural systems, and species respond through ecological, evolutionary, and population dynamics.' },
  { id: 'STB', label: 'Sustainability', description: 'Human survival and well-being depend on developing practices that manage natural resources within ecological limits.' },
];

const APES_PRACTICES = [
  { id: 'SP1', label: 'Concept Explanation', description: 'Explain environmental concepts, processes, and models presented in written format.' },
  { id: 'SP2', label: 'Visual Representations', description: 'Analyze visual representations of environmental concepts and processes such as cycles, webs, and graphs.' },
  { id: 'SP3', label: 'Text Analysis', description: 'Analyze sources of information about environmental issues for claims, assumptions, and evidence.' },
  { id: 'SP4', label: 'Scientific Experiments', description: 'Analyze research studies that test environmental principles, controls, variables, and experimental design.' },
  { id: 'SP5', label: 'Data Analysis', description: 'Analyze and interpret quantitative data represented in tables, charts, and environmental monitoring graphs.' },
  { id: 'SP6', label: 'Mathematical Routines', description: 'Apply quantitative methods including dimensional analysis, rates, percentages, energy accounting, and log scales.' },
  { id: 'SP7', label: 'Environmental Solutions', description: 'Propose and justify sustainable solutions to environmental problems using scientific evidence and trade-off analysis.' },
];

const APES_SOURCE_CATALOG = [
  {
    id: 'cb-apes-ced',
    title: 'AP Environmental Science Course and Exam Description (Public Blueprint)',
    organization: 'College Board',
    url: CED_URL,
    role: 'Public unit structure, exam weight ranges, science practices, and topic numbering only.',
    credibility: 'Primary public course framework reference; no official questions or rubrics are reproduced.',
  },
  {
    id: 'cb-apes-course',
    title: 'AP Environmental Science Course Overview',
    organization: 'College Board',
    url: COURSE_URL,
    role: 'Public course overview and exam format reference.',
    credibility: 'Official public course information page.',
  },
  {
    id: 'epa-topics',
    title: 'Environmental Topics and Regulatory Science Reference',
    organization: 'U.S. Environmental Protection Agency (EPA)',
    url: EPA_URL,
    role: 'Factual cross-checking for criteria air pollutants, water quality, Superfund, waste management, and toxicology.',
    credibility: 'Federal environmental science and regulatory agency public reference.',
  },
  {
    id: 'noaa-education',
    title: 'NOAA Climate, Ocean, and Atmospheric Resource Collections',
    organization: 'National Oceanic and Atmospheric Administration (NOAA)',
    url: NOAA_URL,
    role: 'Factual cross-checking for biogeochemical cycles, ENSO, ocean acidification, and global climate indicators.',
    credibility: 'Federal atmospheric and oceanographic science agency public reference.',
  },
  {
    id: 'usgs-education',
    title: 'USGS Water, Ecosystems, and Earth Science Resources',
    organization: 'U.S. Geological Survey (USGS)',
    url: USGS_URL,
    role: 'Factual cross-checking for watersheds, aquifers, plate tectonics, soil erosion, and biodiversity.',
    credibility: 'Federal earth and biological science agency public reference.',
  },
  {
    id: 'eia-energy',
    title: 'EIA Energy Explained',
    organization: 'U.S. Energy Information Administration (EIA)',
    url: EIA_URL,
    role: 'Factual cross-checking for fossil fuel reserves, electricity generation, renewable energy, and energy units.',
    credibility: 'Federal energy statistics and analytical agency public reference.',
  },
];

const OFFICIAL_TOPIC_IDS = APES_UNITS.flatMap((unit) =>
  unit.topics.map((topicLabel) => topicLabel.split(' ')[0])
);

const sectionMetaByTopic = new Map();
for (const unit of APES_UNITS) {
  for (const group of unit.sectionGroups) {
    const sectionId = `ap-apes-ch-${String(unit.number).padStart(2, '0')}-section-${String(group.index).padStart(2, '0')}`;
    for (const topicId of group.topics) {
      sectionMetaByTopic.set(topicId, {
        unitNumber: unit.number,
        domainId: unit.id,
        chapterId: `ap-apes-ch-${String(unit.number).padStart(2, '0')}`,
        sectionId,
        sectionLabel: group.heading,
      });
    }
  }
}

function unitReferences(unitNumber) {
  const unit = APES_UNITS[unitNumber - 1];
  return [CED_URL, COURSE_URL, unit.referenceUrl];
}

function sourceDetailsForUnit(unitNumber) {
  const unit = APES_UNITS[unitNumber - 1];
  return [
    {
      title: `AP Environmental Science CED and ${unit.referenceOrg} factual cross-check`,
      organization: `College Board and ${unit.referenceOrg}`,
      url: CED_URL,
      credibility: 'Public framework defines unit scope and science practices; public federal/open references support factual verification of original practice wording.',
      unit: unitNumber,
    },
    {
      title: `${unit.referenceOrg} Public Reference`,
      organization: unit.referenceOrg,
      url: unit.referenceUrl,
      credibility: 'Reputable public scientific reference used strictly for factual accuracy verification.',
      unit: unitNumber,
    },
  ];
}

// Programmatic verification of all quantitative APES calculations used in items
function verifyApesQuantitativeFormulas() {
  const checks = [
    { id: 'npp-basic', actual: 1850 - 720, expected: 1130, label: 'NPP = GPP - R (1850 - 720 = 1130 g C/m2/yr)' },
    { id: 'gpp-from-npp', actual: 940 + 560, expected: 1500, label: 'GPP = NPP + R (940 + 560 = 1500 kcal/m2/yr)' },
    { id: 'ten-percent-2steps', actual: 25000 * 0.1 * 0.1, expected: 250, label: '10% rule over 2 trophic transfers (25000 -> 250 kcal)' },
    { id: 'ten-percent-3steps', actual: 400000 * 0.1 * 0.1 * 0.1, expected: 400, label: '10% rule over 3 trophic transfers (400000 -> 400 J)' },
    { id: 'rule-of-70-doubling', actual: 70 / 2.5, expected: 28, label: 'Rule of 70 doubling time (70 / 2.5% = 28 years)' },
    { id: 'rule-of-70-rate', actual: 70 / 35, expected: 2, label: 'Rule of 70 growth rate (70 / 35 yr = 2.0%)' },
    { id: 'rni-percent', actual: (28 - 8) / 10, expected: 2.0, label: 'Natural growth rate % = (CBR - CDR)/10 = (28-8)/10 = 2.0%' },
    { id: 'pop-growth-with-migration', actual: ((18 + 4) - (9 + 3)) / 10, expected: 1.0, label: 'Net population growth rate with migration = ((18+4)-(9+3))/10 = 1.0%' },
    { id: 'logistic-growth-rate', actual: Math.round(0.2 * 250 * (1 - 250 / 1000) * 100) / 100, expected: 37.5, label: 'Logistic dN/dt = 0.2 * 250 * (1 - 250/1000) = 37.5 ind/yr' },
    { id: 'percent-change-forest', actual: Math.round(((120 - 150) / 150) * 100), expected: -20, label: 'Percent change forest cover (120-150)/150 = -20%' },
    { id: 'irrigation-water-saved', actual: 10000 * (0.9 - 0.6), expected: 3000, label: 'Drip vs furrow water saved (90% vs 60% of 10000 m3 = 3000 m3)' },
    { id: 'energy-efficiency-chain', actual: Math.round(0.35 * 0.90 * 0.80 * 1000) / 10, expected: 25.2, label: 'Multi-step efficiency 0.35 * 0.90 * 0.80 = 25.2%' },
    { id: 'kwh-monthly-bill', actual: (1.5 * 4 * 30) * 0.15, expected: 27, label: '1.5 kW * 4 hr/day * 30 days = 180 kWh * $0.15 = $27' },
    { id: 'half-life-decay', actual: 640 / (2 ** 4), expected: 40, label: '4 half-lives of 640 g -> 40 g remaining' },
    { id: 'solar-panel-area', actual: (360 / 30) / (6 * 0.20), expected: 10, label: '360 kWh/mo = 12 kWh/day; 12 / (6 kWh/m2/day * 0.20) = 10 m2' },
    { id: 'wind-turbine-output', actual: 2.5 * 8760 * 0.40, expected: 8760, label: '2.5 MW * 8760 hr * 0.40 CF = 8760 MWh/yr' },
    { id: 'ph-fold-change', actual: 10 ** (6.2 - 4.2), expected: 100, label: 'pH drop from 6.2 to 4.2 = 100x higher [H+]' },
    { id: 'decibel-intensity', actual: 10 ** ((90 - 60) / 10), expected: 1000, label: '90 dB vs 60 dB = 1000x greater sound intensity' },
    { id: 'ld50-dose-mass', actual: 12 * 70, expected: 840, label: 'LD50 = 12 mg/kg for 70 kg adult -> 840 mg' },
    { id: 'biomagnification-factor', actual: 0.02 * 25 * 20, expected: 10, label: '0.02 ppm * 25 * 20 = 10 ppm in top predator' },
    { id: 'co2e-methane-gwp', actual: 5 * 28, expected: 140, label: '5 metric tons CH4 * GWP 28 = 140 metric tons CO2e' },
    { id: 'ocean-ph-30pct', actual: Math.round(((10 ** (-8.1) - 10 ** (-8.2)) / (10 ** (-8.2))) * 100), expected: 26, label: 'Ocean pH drop 8.2 to 8.1 increases [H+] by ~26%' },
    // Deepening Wave 2 (+22 quantitative APES routines -> 44 total)
    { id: 'npp-deepening', actual: 2400 - 950, expected: 1450, label: 'NPP = 2400 - 950 = 1450 kcal/m2/yr' },
    { id: 'gpp-deepening', actual: 1250 + 850, expected: 2100, label: 'GPP = 1250 + 850 = 2100 g C/m2/yr' },
    { id: 'ten-percent-deepening-1', actual: 65000 * 0.1 * 0.1 * 0.1, expected: 65, label: '10% rule over 3 transfers (65000 -> 65 kcal)' },
    { id: 'ten-percent-deepening-2', actual: 180 / (0.1 * 0.1), expected: 18000, label: 'Reverse 10% rule over 2 transfers (180 -> 18000 kcal)' },
    { id: 'biodiversity-pct-decline', actual: ((360 - 480) / 480) * 100, expected: -25, label: 'Marsh percent change (360-480)/480 = -25%' },
    { id: 'logistic-deepening', actual: 0.25 * 400 * (1 - 400 / 2000), expected: 80, label: 'Logistic dN/dt = 0.25*400*(1-400/2000) = 80 elk/yr' },
    { id: 'logistic-max-msy', actual: 0.30 * 600 * (1 - 600 / 1200), expected: 90, label: 'MSY at K/2=600: dN/dt = 0.30*600*0.5 = 90 tons/yr' },
    { id: 'rule-of-70-deepening-1', actual: 70 / 1.75, expected: 40, label: 'Rule of 70 doubling time (70 / 1.75% = 40 years)' },
    { id: 'rni-doubling-deepening', actual: 70 / ((22 - 8) / 10), expected: 50, label: 'RNI=(22-8)/10=1.4% -> 70/1.4 = 50 years' },
    { id: 'soil-clay-fraction', actual: 100 - 45 - 35, expected: 20, label: 'Soil clay fraction 100 - 45 - 35 = 20% clay (loam)' },
    { id: 'watershed-runoff-volume', actual: 500000 * 0.04, expected: 20000, label: 'Urban runoff 500,000 m2 * 0.04 m = 20,000 m3' },
    { id: 'drip-efficiency-deepening', actual: (9000 / 0.50) - (9000 / 0.90), expected: 8000, label: 'Flood (18,000 m3) vs drip (10,000 m3) saves 8,000 m3' },
    { id: 'ecological-footprint-ratio', actual: 4.8 / 1.6, expected: 3.0, label: 'Footprint/biocapacity 4.8 / 1.6 = 3.0x' },
    { id: 'btu-to-kwh-conversion', actual: 102360 / 3412, expected: 30, label: '102,360 BTU / 3,412 BTU/kWh = 30 kWh' },
    { id: 'coal-plant-thermal-input', actual: 500 / 0.40, expected: 1250, label: '500 MWh / 0.40 efficiency = 1,250 MWh thermal input' },
    { id: 'half-life-deepening', actual: 480 / (2 ** (116 / 29)), expected: 30, label: 'Sr-90 480 g after 4 half-lives (116 yr) -> 30 g' },
    { id: 'wind-homes-powered', actual: (5.0 * 8760 * 0.40) / 10, expected: 1752, label: '5 MW * 8760 hr * 0.40 / 10 MWh = 1,752 homes' },
    { id: 'led-energy-savings', actual: 20 * ((60 - 10) / 1000) * 5 * 30, expected: 150, label: '20 bulbs * 0.05 kW * 150 hr = 150 kWh/mo saved' },
    { id: 'acid-rain-ph-deepening', actual: 10 ** (7.4 - 4.4), expected: 1000, label: 'pH drop 7.4 to 4.4 = 1,000x higher [H+]' },
    { id: 'decibel-deepening', actual: 10 ** ((75 - 55) / 10), expected: 100, label: '75 dB to 55 dB = 100x lower sound intensity' },
    { id: 'ld50-deepening', actual: 15 * 80, expected: 1200, label: 'LD50 15 mg/kg * 80 kg = 1,200 mg' },
    { id: 'co2e-n2o-gwp', actual: 4 * 265, expected: 1060, label: '4 metric tons N2O * GWP 265 = 1,060 metric tons CO2e' },
  ];
  for (const check of checks) {
    if (Math.abs(check.actual - check.expected) > 1e-6) {
      throw new Error(`APES math verification failed for ${check.id}: got ${check.actual}, expected ${check.expected}`);
    }
  }
  return checks;
}

module.exports = {
  CED_URL,
  COURSE_URL,
  EXAM_URL,
  EPA_URL,
  NOAA_URL,
  USGS_URL,
  EIA_URL,
  OPENSTAX_URL,
  ALLOWED_HOSTS,
  APES_UNITS,
  APES_BIG_IDEAS,
  APES_PRACTICES,
  APES_SOURCE_CATALOG,
  OFFICIAL_TOPIC_IDS,
  sectionMetaByTopic,
  unitReferences,
  sourceDetailsForUnit,
  verifyApesQuantitativeFormulas,
};
