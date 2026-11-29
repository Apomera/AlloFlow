#!/usr/bin/env node
'use strict';

// Public AP European History (c. 1450 to the Present) CED blueprint metadata:
// 9 Official Units, 88 Official Topics (1.1-9.15), 7 Themes (INT, ECD, CID, SOP, SCD, NEI, TSI),
// 6 Historical Thinking Skills (HTS1-HTS6), and reputable public HTTPS source catalog.
// 100% original study framework; zero copyrighted College Board questions, passages, or rubrics.

const CED_URL = 'https://apcentral.collegeboard.org/media/pdf/ap-european-history-course-and-exam-description.pdf';
const COURSE_URL = 'https://apstudents.collegeboard.org/courses/ap-european-history';
const EXAM_URL = 'https://apcentral.collegeboard.org/courses/ap-european-history/exam';
const OPENSTAX_WH1_URL = 'https://openstax.org/details/books/world-history-volume-1';
const OPENSTAX_WH2_URL = 'https://openstax.org/details/books/world-history-volume-2';
const LOC_URL = 'https://www.loc.gov/collections/';
const NARA_URL = 'https://www.archives.gov/research/catalog';
const SMITHSONIAN_URL = 'https://www.si.edu/explore/history';
const UNESCO_URL = 'https://whc.unesco.org/en/list/';

const ALLOWED_HOSTS = new Set([
  'apcentral.collegeboard.org',
  'apstudents.collegeboard.org',
  'openstax.org',
  'www.loc.gov',
  'www.archives.gov',
  'www.si.edu',
  'whc.unesco.org',
]);

const APEURO_THEMES = [
  { id: 'INT', label: 'Interaction of Europe and the World', description: 'Motivated by a variety of factors, Europe\'s interaction with the world led to political, economic, social, and cultural exchanges that influenced both European and non-European societies.' },
  { id: 'ECD', label: 'Economic and Commercial Developments', description: 'Economic development, especially the development of capitalism, played an important role in Europe\'s history, often having significant social, political, and cultural effects.' },
  { id: 'CID', label: 'Cultural and Intellectual Developments', description: 'The creation and transmission of knowledge, including the relationship between traditional sources of authority and the development of differing world views, had significant political, intellectual, economic, cultural, and social effects on European and world societies.' },
  { id: 'SOP', label: 'States and Other Institutions of Power', description: 'European states and nations developed governmental and civil institutions from 1450 to the present to organize society and consolidate political power, with a variety of social, cultural, and economic effects.' },
  { id: 'SCD', label: 'Social Organization and Development', description: 'Economic, political, and cultural factors have influenced the form and status of family, class, and social groups in European history, affecting both the individual and society.' },
  { id: 'NEI', label: 'National and European Identity', description: 'Definitions and perceptions of regional, cultural, national, and European identity have developed and been challenged over time, with varied and often profound effects on the political, social, and cultural order in Europe.' },
  { id: 'TSI', label: 'Technological and Scientific Innovations', description: 'Scientific and technological innovations have increased efficiency, improved daily life, and shaped human development and interactions, having both intended and unintended consequences.' },
];

const APEURO_SKILLS = [
  { id: 'HTS1', label: 'Developments and Processes: Identify and explain historical developments and processes.' },
  { id: 'HTS2', label: 'Sourcing and Situation: Analyze sourcing and situation of primary and secondary sources.' },
  { id: 'HTS3', label: 'Claims and Evidence in Sources: Analyze arguments in primary and secondary sources.' },
  { id: 'HTS4', label: 'Contextualization: Analyze the context of historical events, developments, or processes.' },
  { id: 'HTS5', label: 'Making Connections: Using historical reasoning processes (comparison, causation, continuity and change), analyze patterns and connections between and among historical developments and processes.' },
  { id: 'HTS6', label: 'Argumentation: Develop an argument supported by specific historical evidence and reasoning.' },
];

const APEURO_UNITS = [
  {
    number: 1,
    id: 'renaissance-and-exploration',
    label: 'Unit 1: Renaissance and Exploration (c. 1450-c. 1648)',
    shortLabel: 'Unit 1: Renaissance & Exploration',
    examWeightRange: '10%-15%',
    weight: 0.11,
    topics: [
      '1.1 Contextualizing Renaissance and Discovery',
      '1.2 Italian Renaissance',
      '1.3 Northern Renaissance',
      '1.4 Printing',
      '1.5 New Monarchies',
      '1.6 Technological Advances and the Age of Exploration',
      '1.7 Rivals on the World Stage',
      '1.8 Colonial Expansion and Columbian Exchange',
      '1.9 The Slave Trade',
      '1.10 The Commercial Revolution',
      '1.11 Causation in the Renaissance and Age of Discovery',
    ],
    sectionMap: {
      '1.1': 0, '1.2': 0, '1.3': 0, '1.4': 0,
      '1.5': 1, '1.6': 1, '1.7': 1,
      '1.8': 2, '1.9': 2, '1.10': 2, '1.11': 2,
    },
  },
  {
    number: 2,
    id: 'age-of-reformation',
    label: 'Unit 2: Age of Reformation (c. 1450-c. 1648)',
    shortLabel: 'Unit 2: Age of Reformation',
    examWeightRange: '10%-15%',
    weight: 0.11,
    topics: [
      '2.1 Contextualizing 16th- and 17th-Century Challenges and Developments',
      '2.2 Luther and the Protestant Reformation',
      '2.3 Protestant Reform Continues',
      '2.4 Wars of Religion',
      '2.5 The Catholic Reformation',
      '2.6 16th-Century Society and Politics',
      '2.7 Art of the 16th Century: Mannerism and Baroque Art',
      '2.8 Causation in the Age of Reformation and the Wars of Religion',
    ],
    sectionMap: {
      '2.1': 0, '2.2': 0, '2.3': 0,
      '2.4': 1, '2.5': 1,
      '2.6': 2, '2.7': 2, '2.8': 2,
    },
  },
  {
    number: 3,
    id: 'absolutism-and-constitutionalism',
    label: 'Unit 3: Absolutism and Constitutionalism (c. 1648-c. 1815)',
    shortLabel: 'Unit 3: Absolutism & Constitutionalism',
    examWeightRange: '10%-15%',
    weight: 0.11,
    topics: [
      '3.1 Contextualizing State Building',
      '3.2 The English Civil War and the Glorious Revolution',
      '3.3 Continuities and Changes to Economic Practice and Development',
      '3.4 Economic Development and Mercantilism',
      '3.5 The Dutch Golden Age',
      '3.6 Balance of Power',
      '3.7 Absolutist Approaches to Power',
      '3.8 Comparison in the Age of Absolutism and Constitutionalism',
    ],
    sectionMap: {
      '3.1': 0, '3.2': 0, '3.5': 0,
      '3.3': 1, '3.4': 1,
      '3.6': 2, '3.7': 2, '3.8': 2,
    },
  },
  {
    number: 4,
    id: 'scientific-philosophical-and-political-developments',
    label: 'Unit 4: Scientific, Philosophical, and Political Developments (c. 1648-c. 1815)',
    shortLabel: 'Unit 4: Scientific Rev. & Enlightenment',
    examWeightRange: '10%-15%',
    weight: 0.11,
    topics: [
      '4.1 Contextualizing the Scientific Revolution and the Enlightenment',
      '4.2 The Scientific Revolution',
      '4.3 The Enlightenment',
      '4.4 18th-Century Society and Demographics',
      '4.5 18th-Century Culture and Arts',
      '4.6 Enlightened and Other Approaches to Power',
      '4.7 Causation in the Age of the Scientific Revolution and the Enlightenment',
    ],
    sectionMap: {
      '4.1': 0, '4.2': 0,
      '4.3': 1, '4.5': 1,
      '4.4': 2, '4.6': 2, '4.7': 2,
    },
  },
  {
    number: 5,
    id: 'conflict-crisis-and-reaction',
    label: 'Unit 5: Conflict, Crisis, and Reaction in the Late 18th Century (c. 1648-c. 1815)',
    shortLabel: 'Unit 5: French Rev. & Napoleon',
    examWeightRange: '10%-15%',
    weight: 0.11,
    topics: [
      '5.1 Contextualizing 18th-Century States',
      '5.2 The Rise of Global Markets',
      '5.3 Britain\'s Ascendency',
      '5.4 The French Revolution',
      '5.5 The French Revolution\'s Effects',
      '5.6 Napoleon\'s Rise, Dominance, and Defeat',
      '5.7 The Congress of Vienna',
      '5.8 Romanticism',
      '5.9 Continuity and Change in 18th-Century States',
    ],
    sectionMap: {
      '5.1': 0, '5.2': 0, '5.3': 0,
      '5.4': 1, '5.5': 1, '5.6': 1,
      '5.7': 2, '5.8': 2, '5.9': 2,
    },
  },
  {
    number: 6,
    id: 'industrialization-and-its-effects',
    label: 'Unit 6: Industrialization and Its Effects (c. 1815-c. 1914)',
    shortLabel: 'Unit 6: Industrialization & Reform',
    examWeightRange: '10%-15%',
    weight: 0.11,
    topics: [
      '6.1 Contextualizing Industrialization and Its Origins and Effects',
      '6.2 The Spread of Industry Throughout Europe',
      '6.3 Second Wave Industrialization and Its Effects',
      '6.4 Social Effects of Industrialization',
      '6.5 The Concert of Europe and European Conservatism',
      '6.6 Reactions and Revolutions',
      '6.7 Ideologies of Change and Reform Movements',
      '6.8 19th-Century Social Reform',
      '6.9 Institutional Responses and Reform',
      '6.10 Causation in the Age of Industrialization',
    ],
    sectionMap: {
      '6.1': 0, '6.2': 0, '6.3': 0, '6.4': 0,
      '6.5': 1, '6.6': 1, '6.7': 1,
      '6.8': 2, '6.9': 2, '6.10': 2,
    },
  },
  {
    number: 7,
    id: 'nineteenth-century-perspectives-and-politics',
    label: 'Unit 7: 19th-Century Perspectives and Political Developments (c. 1815-c. 1914)',
    shortLabel: 'Unit 7: Nationalism & Imperialism',
    examWeightRange: '10%-15%',
    weight: 0.11,
    topics: [
      '7.1 Contextualizing 19th-Century Perspectives and Political Developments',
      '7.2 Nationalism',
      '7.3 National Unification and Diplomatic Tensions',
      '7.4 Darwinism, Social Darwinism',
      '7.5 The Age of Progress and Modernity',
      '7.6 New Imperialism: Motivations and Methods',
      '7.7 Imperialism\'s Global Effects',
      '7.8 19th-Century Culture and Arts',
      '7.9 Causation in 19th-Century Perspectives and Political Developments',
    ],
    sectionMap: {
      '7.1': 0, '7.2': 0, '7.3': 0,
      '7.4': 1, '7.5': 1, '7.8': 1,
      '7.6': 2, '7.7': 2, '7.9': 2,
    },
  },
  {
    number: 8,
    id: 'twentieth-century-global-conflicts',
    label: 'Unit 8: 20th-Century Global Conflicts (c. 1914-present)',
    shortLabel: 'Unit 8: 20th-Century Global Conflicts',
    examWeightRange: '10%-15%',
    weight: 0.11,
    topics: [
      '8.1 Contextualizing 20th-Century Global Conflicts',
      '8.2 World War I',
      '8.3 The Russian Revolution and Its Effects',
      '8.4 Versailles Conference and Peace Settlement',
      '8.5 Global Economic Crisis',
      '8.6 Fascism and Totalitarianism',
      '8.7 Europe During the Interwar Period',
      '8.8 World War II',
      '8.9 The Holocaust',
      '8.10 20th-Century Cultural, Intellectual, and Artistic Developments',
      '8.11 Continuity and Changes in an Age of Global Conflict',
    ],
    sectionMap: {
      '8.1': 0, '8.2': 0, '8.3': 0, '8.4': 0,
      '8.5': 1, '8.6': 1, '8.7': 1,
      '8.8': 2, '8.9': 2, '8.10': 2, '8.11': 2,
    },
  },
  {
    number: 9,
    id: 'cold-war-and-contemporary-europe',
    label: 'Unit 9: Cold War and Contemporary Europe (c. 1914-present)',
    shortLabel: 'Unit 9: Cold War & Contemporary Europe',
    examWeightRange: '10%-15%',
    weight: 0.12,
    topics: [
      '9.1 Contextualizing Cold War and Contemporary Europe',
      '9.2 Rebuilding Europe',
      '9.3 The Cold War',
      '9.4 Two Super Powers Emerge',
      '9.5 Postwar Nationalism, Ethnic Conflict, and Atrocities',
      '9.6 Contemporary Western Democracies',
      '9.7 The Fall of Communism',
      '9.8 20th-Century Feminism',
      '9.9 Decolonization',
      '9.10 The European Union',
      '9.11 Migration and Immigration',
      '9.12 Technology',
      '9.13 Globalization',
      '9.14 20th- and 21st-Century Culture, Arts, and Demographic Trends',
      '9.15 Continuity and Change in the 20th and 21st Centuries',
    ],
    sectionMap: {
      '9.1': 0, '9.2': 0, '9.3': 0, '9.4': 0, '9.5': 0,
      '9.6': 1, '9.7': 1, '9.8': 1, '9.9': 1, '9.10': 1,
      '9.11': 2, '9.12': 2, '9.13': 2, '9.14': 2, '9.15': 2,
    },
  },
];

const OFFICIAL_TOPIC_IDS = APEURO_UNITS.flatMap((u) => u.topics.map((t) => t.split(' ')[0]));

const sectionMetaByTopic = new Map();
for (const unit of APEURO_UNITS) {
  const chapterId = `ap-euro-ch-${String(unit.number).padStart(2, '0')}`;
  for (const topicLabel of unit.topics) {
    const topicId = topicLabel.split(' ')[0];
    const secIdx = unit.sectionMap[topicId] ?? 0;
    const sectionId = `${chapterId}-section-${String(secIdx + 1).padStart(2, '0')}`;
    sectionMetaByTopic.set(topicId, {
      unitNumber: unit.number,
      unitId: unit.id,
      chapterId,
      sectionId,
      sectionIndex: secIdx,
      sectionLabel: `Unit ${unit.number} · Section ${secIdx + 1}`,
      topicLabel,
    });
  }
}

const APEURO_SOURCE_CATALOG = [
  {
    id: 'cb-apeuro-ced',
    title: 'AP European History Course and Exam Description (Public Blueprint)',
    organization: 'College Board',
    url: CED_URL,
    role: 'Public 9-unit chronological sequence (c. 1450 to the present), 88 official topics (1.1-9.15), 7 themes, and 6 Historical Thinking Skills only.',
    credibility: 'Primary public course framework published by College Board; zero copyrighted exam passages, questions, or rubrics are reproduced.',
  },
  {
    id: 'cb-apeuro-course',
    title: 'AP European History Course Overview',
    organization: 'College Board',
    url: COURSE_URL,
    role: 'Public course overview, themes, historical reasoning processes, and pacing reference.',
    credibility: 'Official public course information portal maintained by College Board.',
  },
  {
    id: 'cb-apeuro-exam',
    title: 'AP European History Exam Information',
    organization: 'College Board',
    url: EXAM_URL,
    role: 'Public exam section format (55 MCQ, 3 SAQs, 1 DBQ, 1 LEQ) and timing reference.',
    credibility: 'Official public exam overview page published by College Board.',
  },
  {
    id: 'openstax-world-history-1',
    title: 'World History, Volume 1: to 1500',
    organization: 'OpenStax, Rice University',
    url: OPENSTAX_WH1_URL,
    role: 'Openly licensed college history reference supporting late medieval, Renaissance, printing, and early oceanic exploration context.',
    credibility: 'Peer-reviewed openly licensed university history textbook published by Rice University.',
  },
  {
    id: 'openstax-world-history-2',
    title: 'World History, Volume 2: from 1400',
    organization: 'OpenStax, Rice University',
    url: OPENSTAX_WH2_URL,
    role: 'Openly licensed college history reference covering Reformation, Absolutism, Enlightenment, Industrialization, World Wars, Cold War, and contemporary Europe.',
    credibility: 'Peer-reviewed openly licensed university history textbook published by Rice University.',
  },
  {
    id: 'loc-collections',
    title: 'Library of Congress Digital Collections',
    organization: 'Library of Congress',
    url: LOC_URL,
    role: 'Public primary-source repository for European maps, treaties, broadsides, prints, and modern diplomatic documents.',
    credibility: 'National public library and primary archival institution of the United States.',
  },
  {
    id: 'nara-catalog',
    title: 'National Archives Catalog',
    organization: 'U.S. National Archives and Records Administration (NARA)',
    url: NARA_URL,
    role: 'Public archival records for twentieth-century European alliances, wartime diplomacy, Marshall Plan, and Cold War history.',
    credibility: 'Official federal archival repository preserving verified historical records.',
  },
  {
    id: 'smithsonian-history',
    title: 'Smithsonian Institution: History and Culture',
    organization: 'Smithsonian Institution',
    url: SMITHSONIAN_URL,
    role: 'Public museum research reference for scientific instruments, industrial technology, cultural movements, and material history.',
    credibility: 'Federally supported public research museum complex curating verified historical scholarship.',
  },
  {
    id: 'unesco-whc',
    title: 'UNESCO World Heritage List',
    organization: 'UNESCO',
    url: UNESCO_URL,
    role: 'Public international cultural and architectural reference documenting European Renaissance, Baroque, industrial, and commemorative sites.',
    credibility: 'Specialized United Nations agency curating verified historical and architectural documentation.',
  },
];

function unitReferences(unitNumber) {
  if (unitNumber === 1) return [CED_URL, OPENSTAX_WH1_URL, OPENSTAX_WH2_URL, UNESCO_URL];
  if (unitNumber === 2 || unitNumber === 3) return [CED_URL, OPENSTAX_WH2_URL, LOC_URL, UNESCO_URL];
  if (unitNumber === 4 || unitNumber === 5) return [CED_URL, OPENSTAX_WH2_URL, LOC_URL, SMITHSONIAN_URL];
  if (unitNumber === 6 || unitNumber === 7) return [CED_URL, OPENSTAX_WH2_URL, SMITHSONIAN_URL, LOC_URL];
  return [CED_URL, OPENSTAX_WH2_URL, NARA_URL, LOC_URL];
}

function sourceDetailsForUnit(unitNumber) {
  const urls = new Set(unitReferences(unitNumber));
  return APEURO_SOURCE_CATALOG.filter((s) => urls.has(s.url)).map((s) => ({
    title: s.title,
    organization: s.organization,
    url: s.url,
    credibility: s.credibility,
    whyReputable: s.credibility,
  }));
}

module.exports = {
  CED_URL,
  COURSE_URL,
  EXAM_URL,
  OPENSTAX_WH1_URL,
  OPENSTAX_WH2_URL,
  LOC_URL,
  NARA_URL,
  SMITHSONIAN_URL,
  UNESCO_URL,
  ALLOWED_HOSTS,
  APEURO_THEMES,
  APEURO_SKILLS,
  APEURO_UNITS,
  OFFICIAL_TOPIC_IDS,
  APEURO_SOURCE_CATALOG,
  sectionMetaByTopic,
  unitReferences,
  sourceDetailsForUnit,
};
