#!/usr/bin/env node
'use strict';

// Public AP World History: Modern (c. 1200-present) CED framework metadata and
// reputable public historical reference catalog. No official College Board
// questions, passages, or rubrics are reproduced.

const CED_URL = 'https://apcentral.collegeboard.org/media/pdf/ap-world-history-modern-course-and-exam-description.pdf';
const COURSE_URL = 'https://apstudents.collegeboard.org/courses/ap-world-history-modern';
const EXAM_URL = 'https://apcentral.collegeboard.org/courses/ap-world-history/exam';
const OPENSTAX_WH1_URL = 'https://openstax.org/details/books/world-history-volume-1';
const OPENSTAX_WH2_URL = 'https://openstax.org/details/books/world-history-volume-2';
const LOC_URL = 'https://www.loc.gov/collections/';
const UNESCO_URL = 'https://whc.unesco.org/en/list/';
const SMITHSONIAN_URL = 'https://www.si.edu/explore/history';
const NARA_URL = 'https://www.archives.gov/research/catalog';

const ALLOWED_HOSTS = new Set([
  'apcentral.collegeboard.org',
  'apstudents.collegeboard.org',
  'openstax.org',
  'www.loc.gov',
  'whc.unesco.org',
  'www.si.edu',
  'www.archives.gov',
]);

const APWH_UNITS = [
  {
    id: 'global-tapestry',
    number: 1,
    label: 'Unit 1: The Global Tapestry (c. 1200-c. 1450)',
    shortLabel: 'Global Tapestry',
    weight: 0.09,
    officialWeightMin: 0.08,
    officialWeightMax: 0.10,
    topics: [
      '1.1 Developments in East Asia',
      '1.2 Developments in Dar al-Islam',
      '1.3 Developments in South and Southeast Asia',
      '1.4 State Building in the Americas',
      '1.5 State Building in Africa',
      '1.6 Developments in Europe',
      '1.7 Comparison in the Period from c. 1200 to c. 1450',
    ],
    sectionGroups: [
      { index: 1, heading: 'East Asia, Dar al-Islam, and South/Southeast Asia (c. 1200-1450)', topics: ['1.1', '1.2', '1.3'] },
      { index: 2, heading: 'State Building in the Americas and Africa (c. 1200-1450)', topics: ['1.4', '1.5'] },
      { index: 3, heading: 'European Feudalism and Cross-Regional Comparisons (c. 1200-1450)', topics: ['1.6', '1.7'] },
    ],
    referenceUrl: OPENSTAX_WH1_URL,
    referenceOrg: 'OpenStax, Rice University (World History Vol. 1)',
    secondaryUrl: UNESCO_URL,
  },
  {
    id: 'networks-of-exchange',
    number: 2,
    label: 'Unit 2: Networks of Exchange (c. 1200-c. 1450)',
    shortLabel: 'Networks of Exchange',
    weight: 0.09,
    officialWeightMin: 0.08,
    officialWeightMax: 0.10,
    topics: [
      '2.1 The Silk Roads',
      '2.2 The Mongol Empire and the Making of the Modern World',
      '2.3 Exchange in the Indian Ocean',
      '2.4 Trans-Saharan Trade Routes',
      '2.5 Cultural Consequences of Connectivity',
      '2.6 Environmental Consequences of Connectivity',
      '2.7 Comparison of Economic Exchange',
    ],
    sectionGroups: [
      { index: 1, heading: 'Silk Roads and the Mongol Empire (c. 1200-1450)', topics: ['2.1', '2.2'] },
      { index: 2, heading: 'Indian Ocean Maritime and Trans-Saharan Networks', topics: ['2.3', '2.4'] },
      { index: 3, heading: 'Cultural, Environmental, and Comparative Consequences of Trade', topics: ['2.5', '2.6', '2.7'] },
    ],
    referenceUrl: OPENSTAX_WH1_URL,
    referenceOrg: 'OpenStax, Rice University (World History Vol. 1)',
    secondaryUrl: UNESCO_URL,
  },
  {
    id: 'land-based-empires',
    number: 3,
    label: 'Unit 3: Land-Based Empires (c. 1450-c. 1750)',
    shortLabel: 'Land-Based Empires',
    weight: 0.135,
    officialWeightMin: 0.12,
    officialWeightMax: 0.15,
    topics: [
      '3.1 Empires Expand',
      '3.2 Empires: Administration',
      '3.3 Empires: Belief Systems',
      '3.4 Comparison in Land-Based Empires',
    ],
    sectionGroups: [
      { index: 1, heading: 'Gunpowder Expansion Across Eurasia (c. 1450-1750)', topics: ['3.1'] },
      { index: 2, heading: 'Imperial Bureaucracy, Tax Collection, and Legitimation', topics: ['3.2'] },
      { index: 3, heading: 'Imperial Belief Systems and Cross-Empire Comparisons', topics: ['3.3', '3.4'] },
    ],
    referenceUrl: OPENSTAX_WH2_URL,
    referenceOrg: 'OpenStax, Rice University (World History Vol. 2)',
    secondaryUrl: SMITHSONIAN_URL,
  },
  {
    id: 'transoceanic-interconnections',
    number: 4,
    label: 'Unit 4: Transoceanic Interconnections (c. 1450-c. 1750)',
    shortLabel: 'Transoceanic Interconnections',
    weight: 0.135,
    officialWeightMin: 0.12,
    officialWeightMax: 0.15,
    topics: [
      '4.1 Technological Innovations from 1450 to 1750',
      '4.2 Exploration: Causes and Events from 1450 to 1750',
      '4.3 Columbian Exchange',
      '4.4 Maritime Empires Established',
      '4.5 Maritime Empires Maintained and Developed',
      '4.6 Internal and External Challenges to State Power',
      '4.7 Changing Social Hierarchies from 1450 to 1750',
      '4.8 Continuity and Change from 1450 to 1750',
    ],
    sectionGroups: [
      { index: 1, heading: 'Maritime Technologies, Exploration, and the Columbian Exchange', topics: ['4.1', '4.2', '4.3'] },
      { index: 2, heading: 'Maritime Empires, Mercantilism, and Coerced Labor Systems', topics: ['4.4', '4.5'] },
      { index: 3, heading: 'Resistance to Imperial Power, Social Hierarchies, and Continuity/Change', topics: ['4.6', '4.7', '4.8'] },
    ],
    referenceUrl: OPENSTAX_WH2_URL,
    referenceOrg: 'OpenStax, Rice University (World History Vol. 2)',
    secondaryUrl: LOC_URL,
  },
  {
    id: 'revolutions',
    number: 5,
    label: 'Unit 5: Revolutions (c. 1750-c. 1900)',
    shortLabel: 'Revolutions',
    weight: 0.14,
    officialWeightMin: 0.12,
    officialWeightMax: 0.15,
    topics: [
      '5.1 The Enlightenment',
      '5.2 Nationalism and Revolutions in the Period from 1750 to 1900',
      '5.3 Industrial Revolution Begins',
      '5.4 Industrialization Spreads in the Period from 1750 to 1900',
      '5.5 Technology of the Industrial Age',
      '5.6 Industrialization: Government Role from 1750 to 1900',
      '5.7 Economic Developments and Innovations in the Industrial Age',
      '5.8 Reactions to the Industrial Economy from 1750 to 1900',
      '5.9 Society and the Industrial Age',
      '5.10 Continuity and Change in the Industrial Age',
    ],
    sectionGroups: [
      { index: 1, heading: 'Enlightenment Ideals, Atlantic Revolutions, and Nationalism', topics: ['5.1', '5.2'] },
      { index: 2, heading: 'Industrial Origins, Global Spread, Technologies, and State-Sponsored Reform', topics: ['5.3', '5.4', '5.5', '5.6'] },
      { index: 3, heading: 'Industrial Capitalism, Reform Movements, Social Change, and Continuity', topics: ['5.7', '5.8', '5.9', '5.10'] },
    ],
    referenceUrl: OPENSTAX_WH2_URL,
    referenceOrg: 'OpenStax, Rice University (World History Vol. 2)',
    secondaryUrl: LOC_URL,
  },
  {
    id: 'consequences-of-industrialization',
    number: 6,
    label: 'Unit 6: Consequences of Industrialization (c. 1750-c. 1900)',
    shortLabel: 'Consequences of Industrialization',
    weight: 0.14,
    officialWeightMin: 0.12,
    officialWeightMax: 0.15,
    topics: [
      '6.1 Rationales for Imperialism from 1750 to 1900',
      '6.2 State Expansion from 1750 to 1900',
      '6.3 Indigenous Responses to State Expansion from 1750 to 1900',
      '6.4 Global Economic Development from 1750 to 1900',
      '6.5 Economic Imperialism from 1750 to 1900',
      '6.6 Causes of Migration in an Interconnected World',
      '6.7 Effects of Migration',
      '6.8 Causation in the Imperial Age',
    ],
    sectionGroups: [
      { index: 1, heading: 'Imperial Ideologies, Territorial Expansion, and Indigenous Resistance', topics: ['6.1', '6.2', '6.3'] },
      { index: 2, heading: 'Export Economies and Economic Imperialism', topics: ['6.4', '6.5'] },
      { index: 3, heading: 'Global Migrations, Ethnic Enclaves, and Imperial Causation', topics: ['6.6', '6.7', '6.8'] },
    ],
    referenceUrl: OPENSTAX_WH2_URL,
    referenceOrg: 'OpenStax, Rice University (World History Vol. 2)',
    secondaryUrl: NARA_URL,
  },
  {
    id: 'global-conflict',
    number: 7,
    label: 'Unit 7: Global Conflict (c. 1900-present)',
    shortLabel: 'Global Conflict',
    weight: 0.09,
    officialWeightMin: 0.08,
    officialWeightMax: 0.10,
    topics: [
      '7.1 Shifting Power After 1900',
      '7.2 Causes of World War I',
      '7.3 Conducting World War I',
      '7.4 The Economy in the Interwar Period',
      '7.5 Unresolved Tensions After World War I',
      '7.6 Causes of World War II',
      '7.7 Conducting World War II',
      '7.8 Mass Atrocities After 1900',
      '7.9 Causation in Global Conflict',
    ],
    sectionGroups: [
      { index: 1, heading: 'Early-Twentieth-Century Power Shifts and World War I', topics: ['7.1', '7.2', '7.3'] },
      { index: 2, heading: 'Interwar Economic Crises, Unresolved Mandates, and World War II Origins', topics: ['7.4', '7.5', '7.6'] },
      { index: 3, heading: 'Total War in World War II, Mass Atrocities, and Conflict Causation', topics: ['7.7', '7.8', '7.9'] },
    ],
    referenceUrl: OPENSTAX_WH2_URL,
    referenceOrg: 'OpenStax, Rice University (World History Vol. 2)',
    secondaryUrl: NARA_URL,
  },
  {
    id: 'cold-war-and-decolonization',
    number: 8,
    label: 'Unit 8: Cold War and Decolonization (c. 1900-present)',
    shortLabel: 'Cold War & Decolonization',
    weight: 0.09,
    officialWeightMin: 0.08,
    officialWeightMax: 0.10,
    topics: [
      '8.1 Setting the Stage for the Cold War and Decolonization',
      '8.2 The Cold War',
      '8.3 Effects of the Cold War',
      '8.4 Spread of Communism After 1900',
      '8.5 Decolonization After 1900',
      '8.6 Newly Independent States',
      '8.7 Global Resistance to Established Power Structures After 1900',
      '8.8 End of the Cold War',
      '8.9 Causation in the Age of the Cold War and Decolonization',
    ],
    sectionGroups: [
      { index: 1, heading: 'Cold War Ideologies, Alliances, Proxy Conflicts, and Communism', topics: ['8.1', '8.2', '8.3', '8.4'] },
      { index: 2, heading: 'Decolonization Pathways and Newly Independent States', topics: ['8.5', '8.6'] },
      { index: 3, heading: 'Global Resistance, Cold War Collapse, and Historical Causation', topics: ['8.7', '8.8', '8.9'] },
    ],
    referenceUrl: OPENSTAX_WH2_URL,
    referenceOrg: 'OpenStax, Rice University (World History Vol. 2)',
    secondaryUrl: NARA_URL,
  },
  {
    id: 'globalization',
    number: 9,
    label: 'Unit 9: Globalization (c. 1900-present)',
    shortLabel: 'Globalization',
    weight: 0.09,
    officialWeightMin: 0.08,
    officialWeightMax: 0.10,
    topics: [
      '9.1 Advances in Technology and Exchange After 1900',
      '9.2 Technological Advances and Limitations After 1900: Disease',
      '9.3 Technological Advances: Debates About the Environment After 1900',
      '9.4 Economics in the Global Age',
      '9.5 Calls for Reform and Responses After 1900',
      '9.6 Globalized Culture After 1900',
      '9.7 Resistance to Globalization After 1900',
      '9.8 Institutions Developing in a Globalized World',
      '9.9 Continuity and Change in a Globalized World',
    ],
    sectionGroups: [
      { index: 1, heading: 'Twentieth-Century Technology, Global Health, and Environmental Debates', topics: ['9.1', '9.2', '9.3'] },
      { index: 2, heading: 'Globalized Free-Market Economics, Rights Reforms, and Culture', topics: ['9.4', '9.5', '9.6'] },
      { index: 3, heading: 'Anti-Globalization Resistance, International Institutions, and Continuity/Change', topics: ['9.7', '9.8', '9.9'] },
    ],
    referenceUrl: OPENSTAX_WH2_URL,
    referenceOrg: 'OpenStax, Rice University (World History Vol. 2)',
    secondaryUrl: UNESCO_URL,
  },
];

const APWH_THEMES = [
  { id: 'ENV', label: 'Humans and the Environment', description: 'The environment shapes human societies, and as populations grow and change, these populations in turn shape their environments.' },
  { id: 'CDI', label: 'Cultural Developments and Interactions', description: 'The development of ideas, beliefs, and religions illustrates how groups in society view themselves and interact with others.' },
  { id: 'GOV', label: 'Governance', description: 'A variety of internal and external factors contribute to state formation, expansion, administrative consolidation, and decline.' },
  { id: 'ECN', label: 'Economic Systems', description: 'As societies develop, they affect and are affected by the ways that they produce, exchange, and consume goods and services.' },
  { id: 'SIO', label: 'Social Interactions and Organization', description: 'The process by which societies group their members and the norms that govern interactions between these groups influence political and economic life.' },
  { id: 'TEC', label: 'Technology and Innovation', description: 'Human adaptation and innovation have resulted in increased efficiency, comfort, and security, while reshaping trade, warfare, and society.' },
];

const APWH_SKILLS = [
  { id: 'HTS1', label: 'Developments and Processes', description: 'Identify and explain historical developments and processes across world regions and chronological periods.' },
  { id: 'HTS2', label: 'Sourcing and Situation', description: 'Analyze sourcing and historical situation—point of view, purpose, audience, and context—of primary and secondary sources.' },
  { id: 'HTS3', label: 'Claims and Evidence in Sources', description: 'Analyze historical arguments, claims, and supporting evidence within primary and secondary sources.' },
  { id: 'HTS4', label: 'Contextualization', description: 'Situate specific historical events within broader regional, interregional, or global historical developments.' },
  { id: 'HTS5', label: 'Making Connections', description: 'Use historical reasoning processes (comparison, causation, continuity and change over time) to analyze patterns.' },
  { id: 'HTS6', label: 'Argumentation', description: 'Develop and corroborate defensible historical claims using specific evidence and complex reasoning.' },
];

const APWH_REASONING_PROCESSES = [
  { id: 'RP1', label: 'Comparison', description: 'Describe and explain relevant similarities and differences between specific historical developments across regions or eras.' },
  { id: 'RP2', label: 'Causation', description: 'Explain short-term and long-term historical causes and effects, distinguishing primary from secondary factors.' },
  { id: 'RP3', label: 'Continuity and Change Over Time', description: 'Analyze enduring historical continuities alongside turning points and transformations across periods.' },
];

const APWH_SOURCE_CATALOG = [
  {
    id: 'cb-apwh-ced',
    title: 'AP World History: Modern Course and Exam Description (Public Blueprint)',
    organization: 'College Board',
    url: CED_URL,
    role: 'Public unit sequence, exam weight ranges, themes, historical thinking skills, and topic numbering only.',
    credibility: 'Primary public course framework reference; no official questions, passages, or rubrics are reproduced.',
  },
  {
    id: 'cb-apwh-course',
    title: 'AP World History: Modern Course Overview',
    organization: 'College Board',
    url: COURSE_URL,
    role: 'Public course overview and exam design reference.',
    credibility: 'Official public course information page maintained by College Board.',
  },
  {
    id: 'openstax-wh1',
    title: 'World History, Volume 1: to 1500',
    organization: 'OpenStax, Rice University',
    url: OPENSTAX_WH1_URL,
    role: 'Factual cross-checking for c. 1200-1450 Afro-Eurasian and American state building and trade networks.',
    credibility: 'Peer-reviewed openly licensed college textbook published by Rice University.',
  },
  {
    id: 'openstax-wh2',
    title: 'World History, Volume 2: from 1400',
    organization: 'OpenStax, Rice University',
    url: OPENSTAX_WH2_URL,
    role: 'Factual cross-checking for c. 1450-present empires, revolutions, industrialization, global wars, decolonization, and globalization.',
    credibility: 'Peer-reviewed openly licensed college textbook published by Rice University.',
  },
  {
    id: 'loc-collections',
    title: 'Library of Congress Digital Collections',
    organization: 'Library of Congress',
    url: LOC_URL,
    role: 'Public archival reference for Atlantic revolutions, early modern maps, industrial era, and modern global documents.',
    credibility: 'National public library and primary archival institution of the United States.',
  },
  {
    id: 'nara-catalog',
    title: 'National Archives Catalog',
    organization: 'U.S. National Archives and Records Administration (NARA)',
    url: NARA_URL,
    role: 'Public archival verification for twentieth-century conflicts, treaties, Cold War diplomacy, and global institutions.',
    credibility: 'Official federal archival repository preserving verified historical records.',
  },
  {
    id: 'unesco-whc',
    title: 'UNESCO World Heritage List Historical Sites',
    organization: 'United Nations Educational, Scientific and Cultural Organization (UNESCO)',
    url: UNESCO_URL,
    role: 'Public reference for historical monuments, trade cities (Timbuktu, Kilwa, Angkor, Samarkand), and cultural heritage.',
    credibility: 'International intergovernmental cultural heritage documentation registry.',
  },
  {
    id: 'smithsonian-history',
    title: 'Smithsonian Institution History and Culture Resources',
    organization: 'Smithsonian Institution',
    url: SMITHSONIAN_URL,
    role: 'Public museum scholarship reference for early modern empires, material culture, and maritime trade.',
    credibility: 'National public museum and historical research complex.',
  },
];

const OFFICIAL_TOPIC_IDS = APWH_UNITS.flatMap((unit) =>
  unit.topics.map((topicLabel) => topicLabel.split(' ')[0])
);

const sectionMetaByTopic = new Map();
for (const unit of APWH_UNITS) {
  for (const group of unit.sectionGroups) {
    const sectionId = `ap-wh-ch-${String(unit.number).padStart(2, '0')}-section-${String(group.index).padStart(2, '0')}`;
    for (const topicId of group.topics) {
      sectionMetaByTopic.set(topicId, {
        unitNumber: unit.number,
        domainId: unit.id,
        chapterId: `ap-wh-ch-${String(unit.number).padStart(2, '0')}`,
        sectionId,
        sectionLabel: group.heading,
      });
    }
  }
}

function unitReferences(unitNumber) {
  const unit = APWH_UNITS[unitNumber - 1];
  return [CED_URL, COURSE_URL, unit.referenceUrl, unit.secondaryUrl];
}

function sourceDetailsForUnit(unitNumber) {
  const unit = APWH_UNITS[unitNumber - 1];
  return [
    {
      title: `AP World History: Modern CED and ${unit.referenceOrg} factual cross-check`,
      organization: `College Board and ${unit.referenceOrg}`,
      url: CED_URL,
      credibility: 'Public framework defines chronological units and historical thinking skills; peer-reviewed open texts and public archives verify original practice wording.',
      unit: unitNumber,
    },
    {
      title: `${unit.referenceOrg} Public Reference`,
      organization: unit.referenceOrg,
      url: unit.referenceUrl,
      credibility: 'Peer-reviewed open college textbook used strictly for independent factual verification of historical developments.',
      unit: unitNumber,
    },
  ];
}

module.exports = {
  CED_URL,
  COURSE_URL,
  EXAM_URL,
  OPENSTAX_WH1_URL,
  OPENSTAX_WH2_URL,
  LOC_URL,
  UNESCO_URL,
  SMITHSONIAN_URL,
  NARA_URL,
  ALLOWED_HOSTS,
  APWH_UNITS,
  APWH_THEMES,
  APWH_SKILLS,
  APWH_REASONING_PROCESSES,
  APWH_SOURCE_CATALOG,
  OFFICIAL_TOPIC_IDS,
  sectionMetaByTopic,
  unitReferences,
  sourceDetailsForUnit,
};
