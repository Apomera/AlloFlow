#!/usr/bin/env node
'use strict';

// Shared metadata, CED structure, official URLs, source catalog, and topic-to-section
// routing for the AP Human Geography internal foundation pilot.
// Original structure informed by public AP Human Geography CED metadata only;
// no official questions, rubrics, or prose are reproduced.

const PACK_ID = 'ap-human-geography-foundation-pilot';
const LIBRARY_ID = 'ap-human-geography-foundation-pilot-learning-library';
const VERSION = '1.0.0-internal-preview';
const VERIFIED_AT = '2026-09-20';

const CED_URL = 'https://apcentral.collegeboard.org/media/pdf/ap-human-geography-course-and-exam-description.pdf';
const EXAM_URL = 'https://apcentral.collegeboard.org/courses/ap-human-geography/exam';
const COURSE_URL = 'https://apstudents.collegeboard.org/courses/ap-human-geography';
const CENSUS_URL = 'https://www.census.gov/topics/population.html';
const UN_WPP_URL = 'https://population.un.org/wpp/';
const WORLDBANK_URL = 'https://data.worldbank.org/';
const USGS_URL = 'https://www.usgs.gov/programs/national-geospatial-program';
const UN_SDG_URL = 'https://www.un.org/sustainabledevelopment/';

const ALLOWED_HOSTS = Object.freeze([
  'apcentral.collegeboard.org',
  'apstudents.collegeboard.org',
  'www.census.gov',
  'population.un.org',
  'data.worldbank.org',
  'www.usgs.gov',
  'www.un.org',
]);

const TOPICS_PER_UNIT = Object.freeze([7, 12, 8, 10, 12, 11, 8]);

const UNITS = Object.freeze([
  {
    id: 'thinking-geographically',
    number: 1,
    label: 'Unit 1: Thinking Geographically',
    shortLabel: 'Thinking Geographically',
    weight: 0.09,
    officialWeightMin: 0.08,
    officialWeightMax: 0.10,
    topics: [
      '1.1 Introduction to Maps',
      '1.2 Geographic Data',
      '1.3 The Power of Geographic Data',
      '1.4 Spatial Concepts',
      '1.5 Human-Environmental Interaction',
      '1.6 Scales of Analysis',
      '1.7 Regional Analysis',
    ],
  },
  {
    id: 'population-and-migration',
    number: 2,
    label: 'Unit 2: Population and Migration Patterns and Processes',
    shortLabel: 'Population and Migration',
    weight: 0.155,
    officialWeightMin: 0.12,
    officialWeightMax: 0.17,
    topics: [
      '2.1 Population Distribution',
      '2.2 Consequences of Population Distribution',
      '2.3 Population Composition',
      '2.4 Population Dynamics',
      '2.5 The Demographic Transition Model',
      '2.6 Malthusian Theory',
      '2.7 Population Policies',
      '2.8 Women and Demographic Change',
      '2.9 Aging Populations',
      '2.10 Causes of Migration',
      '2.11 Forced and Voluntary Migration',
      '2.12 Effects of Migration',
    ],
  },
  {
    id: 'cultural-patterns-and-processes',
    number: 3,
    label: 'Unit 3: Cultural Patterns and Processes',
    shortLabel: 'Cultural Patterns and Processes',
    weight: 0.15,
    officialWeightMin: 0.12,
    officialWeightMax: 0.17,
    topics: [
      '3.1 Introduction to Culture',
      '3.2 Cultural Landscapes',
      '3.3 Cultural Patterns',
      '3.4 Types of Diffusion',
      '3.5 Historical Causes of Diffusion',
      '3.6 Contemporary Causes of Diffusion',
      '3.7 Diffusion of Religion and Language',
      '3.8 Effects of Diffusion',
    ],
  },
  {
    id: 'political-patterns-and-processes',
    number: 4,
    label: 'Unit 4: Political Patterns and Processes',
    shortLabel: 'Political Patterns and Processes',
    weight: 0.15,
    officialWeightMin: 0.12,
    officialWeightMax: 0.17,
    topics: [
      '4.1 Introduction to Political Geography',
      '4.2 Political Processes',
      '4.3 Political Power and Territoriality',
      '4.4 Defining Political Boundaries',
      '4.5 The Function of Political Boundaries',
      '4.6 Internal Boundaries',
      '4.7 Forms of Governance',
      '4.8 Defining Devolutionary Factors',
      '4.9 Challenges to Sovereignty',
      '4.10 Consequences of Centrifugal and Centripetal Forces',
    ],
  },
  {
    id: 'agriculture-and-rural-land-use',
    number: 5,
    label: 'Unit 5: Agriculture and Rural Land-Use Patterns and Processes',
    shortLabel: 'Agriculture and Rural Land Use',
    weight: 0.155,
    officialWeightMin: 0.12,
    officialWeightMax: 0.17,
    topics: [
      '5.1 Introduction to Agriculture',
      '5.2 Settlement Patterns and Survey Methods',
      '5.3 Agricultural Origins and Diffusions',
      '5.4 The Second Agricultural Revolution',
      '5.5 The Green Revolution',
      '5.6 Agricultural Production Regions',
      '5.7 Spatial Organization of Agriculture',
      '5.8 Von Thunen Model',
      '5.9 The Global System of Agriculture',
      '5.10 Consequences of Agricultural Practices',
      '5.11 Challenges of Contemporary Agriculture',
      '5.12 Women in Agriculture',
    ],
  },
  {
    id: 'cities-and-urban-land-use',
    number: 6,
    label: 'Unit 6: Cities and Urban Land-Use Patterns and Processes',
    shortLabel: 'Cities and Urban Land Use',
    weight: 0.15,
    officialWeightMin: 0.12,
    officialWeightMax: 0.17,
    topics: [
      '6.1 The Origin and Influences of Urbanization',
      '6.2 Cities Across the World',
      '6.3 Cities and Globalization',
      '6.4 The Size and Distribution of Cities',
      '6.5 The Internal Structure of Cities',
      '6.6 Density and Land Use',
      '6.7 Infrastructure',
      '6.8 Urban Sustainability',
      '6.9 Urban Data',
      '6.10 Challenges of Urban Changes',
      '6.11 Challenges of Urban Sustainability',
    ],
  },
  {
    id: 'industrial-and-economic-development',
    number: 7,
    label: 'Unit 7: Industrial and Economic Development Patterns and Processes',
    shortLabel: 'Industrial and Economic Development',
    weight: 0.15,
    officialWeightMin: 0.12,
    officialWeightMax: 0.17,
    topics: [
      '7.1 The Industrial Revolution',
      '7.2 Economic Sectors and Patterns',
      '7.3 Measures of Development',
      '7.4 Women and Economic Development',
      '7.5 Theories of Development',
      '7.6 Trade and the World Economy',
      '7.7 Changes as a Result of the World Economy',
      '7.8 Sustainable Development',
    ],
  },
]);

const BIG_IDEAS = Object.freeze([
  {
    id: 'PSO',
    label: 'Patterns and Spatial Organization',
    description: 'Spatial patterns and organization of human society are arranged according to political, historical, cultural, and economic factors.',
  },
  {
    id: 'IMP',
    label: 'Impacts and Interactions',
    description: 'Complex relationships of cause and effect exist among people, their environments, and historical and contemporary actions.',
  },
  {
    id: 'SPS',
    label: 'Spatial Processes and Societal Change',
    description: 'A spatial perspective allows for a focus on the ways phenomena are related to one another in particular places, examining how processes shape human societies over time.',
  },
]);

const COURSE_SKILLS = Object.freeze([
  {
    id: 'SK1',
    label: 'Concepts and Processes',
    description: 'Analyze geographic theories, approaches, concepts, processes, or models in theoretical and applied contexts.',
  },
  {
    id: 'SK2',
    label: 'Spatial Relationships',
    description: 'Analyze geographic patterns, relationships, and outcomes in applied contexts.',
  },
  {
    id: 'SK3',
    label: 'Data Analysis',
    description: 'Analyze and interpret quantitative geographic data represented in maps, tables, charts, graphs, satellite images, and infographics.',
  },
  {
    id: 'SK4',
    label: 'Source Analysis',
    description: 'Analyze and interpret qualitative geographic information represented in maps, images, and landscapes.',
  },
  {
    id: 'SK5',
    label: 'Scale Analysis',
    description: 'Analyze geographic theories, approaches, concepts, processes, and models across geographic scales to explain spatial relationships.',
  },
]);

const OFFICIAL_FRAMEWORK_TOPIC_IDS = Object.freeze(
  UNITS.flatMap((unit) => unit.topics.map((topicLabel) => topicLabel.split(' ')[0]))
);

const OFFICIAL_FRAMEWORK_TOPIC_SOURCE = Object.freeze({
  cedLabel: 'AP Human Geography Course and Exam Description, Effective Fall 2020',
  url: CED_URL,
  transcribedAt: VERIFIED_AT,
  note: 'Public framework topic numbering only; no CED prose, learning objectives, or essential knowledge statements are reproduced.',
});

const SOURCE_CATALOG = Object.freeze([
  {
    id: 'ap-hg-ced',
    title: 'AP Human Geography Course and Exam Description',
    organization: 'College Board',
    url: CED_URL,
    credibility: 'Public course framework defining the seven units, 68 framework topics, three big ideas, five course skills, and exam structure.',
    sourceType: 'official-blueprint',
    reviewedAt: VERIFIED_AT,
  },
  {
    id: 'ap-hg-exam-overview',
    title: 'AP Human Geography Exam Overview',
    organization: 'College Board',
    url: EXAM_URL,
    credibility: 'Public exam timing, section weights, question formats, and policy reference for AP Human Geography.',
    sourceType: 'official-exam-overview',
    reviewedAt: VERIFIED_AT,
  },
  {
    id: 'ap-hg-course-overview',
    title: 'AP Human Geography Course Overview',
    organization: 'College Board',
    url: COURSE_URL,
    credibility: 'Public student-facing course overview describing unit themes and geographic thinking skills.',
    sourceType: 'official-course-overview',
    reviewedAt: VERIFIED_AT,
  },
  {
    id: 'usgs-geospatial',
    title: 'USGS National Geospatial Program',
    organization: 'U.S. Geological Survey',
    url: USGS_URL,
    credibility: 'Public U.S. government geospatial mapping, cartographic scale, remote sensing, and GIS reference.',
    sourceType: 'public-factual-reference',
    reviewedAt: VERIFIED_AT,
  },
  {
    id: 'us-census-population',
    title: 'U.S. Census Bureau Population Topics',
    organization: 'U.S. Census Bureau',
    url: CENSUS_URL,
    credibility: 'Public federal demographic statistics, population distribution, age-sex composition, and migration definitions.',
    sourceType: 'public-factual-reference',
    reviewedAt: VERIFIED_AT,
  },
  {
    id: 'un-wpp',
    title: 'UN World Population Prospects',
    organization: 'United Nations Department of Economic and Social Affairs',
    url: UN_WPP_URL,
    credibility: 'Global demographic estimates and projections for fertility, mortality, aging, and migration patterns.',
    sourceType: 'public-factual-reference',
    reviewedAt: VERIFIED_AT,
  },
  {
    id: 'world-bank-data',
    title: 'World Bank Open Data',
    organization: 'The World Bank',
    url: WORLDBANK_URL,
    credibility: 'Public international indicators for urbanization, agriculture, trade, GDP per capita, and economic development.',
    sourceType: 'public-factual-reference',
    reviewedAt: VERIFIED_AT,
  },
  {
    id: 'un-sdg',
    title: 'United Nations Sustainable Development Goals',
    organization: 'United Nations',
    url: UN_SDG_URL,
    credibility: 'Public international reference on sustainable urban growth, food security, gender equality, and economic sustainability.',
    sourceType: 'public-factual-reference',
    reviewedAt: VERIFIED_AT,
  },
]);

const SECTION_SPECS_BY_UNIT = Object.freeze([
  {
    unit: 1,
    sections: [
      { index: 1, heading: 'Maps, projections, and geographic data', topics: ['1.1', '1.2', '1.3'] },
      { index: 2, heading: 'Spatial concepts and human-environmental interaction', topics: ['1.4', '1.5'] },
      { index: 3, heading: 'Scales of analysis and regionalization', topics: ['1.6', '1.7'] },
    ],
  },
  {
    unit: 2,
    sections: [
      { index: 1, heading: 'Population distribution, density, and dynamics', topics: ['2.1', '2.2', '2.3', '2.4'] },
      { index: 2, heading: 'Demographic transition, Malthus, policy, and aging', topics: ['2.5', '2.6', '2.7', '2.8', '2.9'] },
      { index: 3, heading: 'Migration causes, streams, and consequences', topics: ['2.10', '2.11', '2.12'] },
    ],
  },
  {
    unit: 3,
    sections: [
      { index: 1, heading: 'Culture, cultural landscapes, and spatial patterns', topics: ['3.1', '3.2', '3.3'] },
      { index: 2, heading: 'Diffusion mechanisms and historical-contemporary drivers', topics: ['3.4', '3.5', '3.6'] },
      { index: 3, heading: 'Language, religion, and cultural effects of diffusion', topics: ['3.7', '3.8'] },
    ],
  },
  {
    unit: 4,
    sections: [
      { index: 1, heading: 'States, nations, sovereignty, and territoriality', topics: ['4.1', '4.2', '4.3'] },
      { index: 2, heading: 'Political boundaries, maritime law, and redistricting', topics: ['4.4', '4.5', '4.6'] },
      { index: 3, heading: 'Governance, devolution, supranationalism, and cohesion', topics: ['4.7', '4.8', '4.9', '4.10'] },
    ],
  },
  {
    unit: 5,
    sections: [
      { index: 1, heading: 'Agricultural systems, rural surveys, and revolutions', topics: ['5.1', '5.2', '5.3', '5.4', '5.5'] },
      { index: 2, heading: 'Production regions, agribusiness, von Thunen, and commodity chains', topics: ['5.6', '5.7', '5.8', '5.9'] },
      { index: 3, heading: 'Agricultural consequences, food security, and women in farming', topics: ['5.10', '5.11', '5.12'] },
    ],
  },
  {
    unit: 6,
    sections: [
      { index: 1, heading: 'Urbanization, megacities, world cities, and urban hierarchies', topics: ['6.1', '6.2', '6.3', '6.4'] },
      { index: 2, heading: 'Internal urban models, density, infrastructure, and urban data', topics: ['6.5', '6.6', '6.7', '6.9'] },
      { index: 3, heading: 'Urban sustainability, gentrification, and metropolitan challenges', topics: ['6.8', '6.10', '6.11'] },
    ],
  },
  {
    unit: 7,
    sections: [
      { index: 1, heading: 'Industrialization, economic sectors, and industrial location', topics: ['7.1', '7.2'] },
      { index: 2, heading: 'Development measures, gender equity, and development theories', topics: ['7.3', '7.4', '7.5'] },
      { index: 3, heading: 'Global trade, economic restructuring, and sustainable development', topics: ['7.6', '7.7', '7.8'] },
    ],
  },
]);

const SECTION_META_BY_TOPIC = new Map();
for (const unitBlock of SECTION_SPECS_BY_UNIT) {
  const chapterId = `ap-hg-ch-${String(unitBlock.unit).padStart(2, '0')}`;
  for (const sec of unitBlock.sections) {
    const sectionId = `${chapterId}-section-${String(sec.index).padStart(2, '0')}`;
    for (const topicId of sec.topics) {
      SECTION_META_BY_TOPIC.set(topicId, {
        unit: unitBlock.unit,
        chapterId,
        sectionId,
        sectionLabel: sec.heading,
        sectionIndex: sec.index,
      });
    }
  }
}

const UNIT_OBJECTIVE_STEMS = Object.freeze({
  1: 'Interpret maps, geospatial data, spatial concepts, scales of analysis, and regional boundaries',
  2: 'Analyze population distribution, demographic rates, migration drivers, and population-policy impacts',
  3: 'Explain how cultural traits, landscapes, diffusion processes, languages, and religions shape place',
  4: 'Evaluate political territoriality, boundaries, governance systems, devolution, and cohesion forces',
  5: 'Analyze agricultural hearths, rural land-use patterns, production models, and global food systems',
  6: 'Explain urbanization processes, urban hierarchies, internal city structures, and urban sustainability',
  7: 'Evaluate industrial location, development indicators, global trade networks, and sustainable growth',
});

function unitReferences(unitNumber) {
  const factualByUnit = {
    1: USGS_URL,
    2: UN_WPP_URL,
    3: CENSUS_URL,
    4: WORLDBANK_URL,
    5: WORLDBANK_URL,
    6: UN_SDG_URL,
    7: UN_SDG_URL,
  };
  return [CED_URL, COURSE_URL, factualByUnit[unitNumber] || WORLDBANK_URL];
}

function unitSourceDetails(unitNumber) {
  const factualMeta = {
    1: { title: 'USGS National Geospatial Program', organization: 'U.S. Geological Survey', url: USGS_URL },
    2: { title: 'UN World Population Prospects', organization: 'United Nations DESA', url: UN_WPP_URL },
    3: { title: 'U.S. Census Bureau Population Topics', organization: 'U.S. Census Bureau', url: CENSUS_URL },
    4: { title: 'World Bank Open Data', organization: 'The World Bank', url: WORLDBANK_URL },
    5: { title: 'World Bank Open Data', organization: 'The World Bank', url: WORLDBANK_URL },
    6: { title: 'UN Sustainable Development Goals', organization: 'United Nations', url: UN_SDG_URL },
    7: { title: 'UN Sustainable Development Goals', organization: 'United Nations', url: UN_SDG_URL },
  }[unitNumber] || { title: 'World Bank Open Data', organization: 'The World Bank', url: WORLDBANK_URL };

  return [
    {
      title: 'AP Human Geography Course and Exam Description',
      organization: 'College Board',
      url: CED_URL,
      credibility: 'Public course framework used strictly to align unit structure, topic numbering, big ideas, and geographic skills.',
      unit: unitNumber,
    },
    {
      title: factualMeta.title,
      organization: factualMeta.organization,
      url: factualMeta.url,
      credibility: 'Public international or federal statistical reference used for factual verification of original scenarios and concepts.',
      unit: unitNumber,
    },
  ];
}

function buildObjectiveCatalog() {
  const catalog = [];
  for (const unit of UNITS) {
    const stem = UNIT_OBJECTIVE_STEMS[unit.number];
    for (const topicLabel of unit.topics) {
      const topicId = topicLabel.split(' ')[0];
      const topicName = topicLabel.slice(topicId.length + 1);
      const secMeta = SECTION_META_BY_TOPIC.get(topicId);
      if (!secMeta) throw new Error(`Missing section mapping for APHG topic ${topicId}`);
      catalog.push({
        id: `ap-hg-lo-${topicId.replace('.', '-')}`,
        topicId,
        topicLabel,
        domainId: unit.id,
        chapterId: secMeta.chapterId,
        sectionId: secMeta.sectionId,
        sectionLabel: secMeta.sectionLabel,
        label: `${stem} with specific application to ${topicName.toLowerCase()}.`,
        practiceIds: COURSE_SKILLS.map((skill) => skill.id),
        skillIds: COURSE_SKILLS.map((skill) => skill.id),
        nextStep: 'Review the linked AP Human Geography lesson section, check the geographic scale of the evidence, and retry a targeted practice set.',
        status: 'internal-remediation-route',
        officialItem: false,
        releaseEligible: false,
        reviewStatus: 'internal-editorial-draft',
        references: unitReferences(unit.number),
      });
    }
  }
  return catalog;
}

module.exports = {
  PACK_ID,
  LIBRARY_ID,
  VERSION,
  VERIFIED_AT,
  CED_URL,
  EXAM_URL,
  COURSE_URL,
  CENSUS_URL,
  UN_WPP_URL,
  WORLDBANK_URL,
  USGS_URL,
  UN_SDG_URL,
  ALLOWED_HOSTS,
  TOPICS_PER_UNIT,
  UNITS,
  BIG_IDEAS,
  COURSE_SKILLS,
  OFFICIAL_FRAMEWORK_TOPIC_IDS,
  OFFICIAL_FRAMEWORK_TOPIC_SOURCE,
  SOURCE_CATALOG,
  SECTION_SPECS_BY_UNIT,
  SECTION_META_BY_TOPIC,
  unitReferences,
  unitSourceDetails,
  buildObjectiveCatalog,
};
