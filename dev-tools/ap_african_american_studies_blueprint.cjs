#!/usr/bin/env node
'use strict';

// Public AP African American Studies CED blueprint metadata:
// 4 Official Units, 74 Official Topics (1.1-1.11, 2.1-2.24, 3.1-3.18, 4.1-4.21),
// 4 Interdisciplinary Themes, 3 Disciplinary Skills (AAS1-AAS3),
// and reputable public HTTPS source catalog.
// 100% original study framework; zero copyrighted College Board sources, questions, or rubrics.

const CED_URL = 'https://apcentral.collegeboard.org/media/pdf/ap-african-american-studies-course-and-exam-description.pdf';
const COURSE_URL = 'https://apstudents.collegeboard.org/courses/ap-african-american-studies';
const EXAM_URL = 'https://apcentral.collegeboard.org/courses/ap-african-american-studies/exam';
const NMAAHC_URL = 'https://nmaahc.si.edu/';
const LOC_URL = 'https://www.loc.gov/collections/';
const NARA_URL = 'https://www.archives.gov/research/catalog';
const OPENSTAX_USH_URL = 'https://openstax.org/details/books/us-history';

const ALLOWED_HOSTS = new Set([
  'apcentral.collegeboard.org',
  'apstudents.collegeboard.org',
  'nmaahc.si.edu',
  'www.loc.gov',
  'www.archives.gov',
  'openstax.org',
]);

const APAAS_THEMES = [
  { id: 'MIG', label: 'Migration and the African Diaspora', description: 'Forced and voluntary migrations connected African societies, the Americas, Europe, and the Caribbean, forging dynamic diasporic communities and identities.' },
  { id: 'INT', label: 'Intersections of Identity', description: 'Race, gender, class, region, ethnicity, and faith intersect to shape diverse Black experiences, institutions, and intellectual debates.' },
  { id: 'CRE', label: 'Creativity, Expression, and the Arts', description: 'Literature, visual art, photography, music, scholarship, and spiritual traditions preserve memory, challenge stereotypes, and imagine Black futures.' },
  { id: 'RES', label: 'Resistance and Resilience', description: 'African-descended peoples sustained everyday agency, maroon autonomy, abolitionism, institution building, and freedom movements across centuries.' },
];

const APAAS_SKILLS = [
  { id: 'AAS1', label: 'Applying Disciplinary Knowledge: Explain course concepts, developments, patterns, and processes across the African diaspora.' },
  { id: 'AAS2', label: 'Source Analysis: Evaluate written, visual, musical, and quantitative sources in historical and cultural context.' },
  { id: 'AAS3', label: 'Argumentation: Develop, compare, and support interdisciplinary claims using specific textual, visual, and historical evidence.' },
];

const APAAS_UNITS = [
  {
    number: 1,
    id: 'origins-of-the-african-diaspora',
    label: 'Unit 1: Origins of the African Diaspora',
    shortLabel: 'Unit 1: Origins of the African Diaspora',
    examWeightRange: '20%-25%',
    weight: 0.22,
    topics: [
      '1.1 What Is African American Studies?',
      '1.2 The African Continent: A Varied Landscape',
      '1.3 Population Growth and Ethnolinguistic Diversity',
      '1.4 Africa\'s Ancient Societies',
      '1.5 The Sudanic Empires: Ghana, Mali, and Songhai',
      '1.6 Learning Traditions',
      '1.7 Indigenous Cosmologies and Religious Syncretism',
      '1.8 Culture and Trade in Southern and East Africa',
      '1.9 West Central Africa: The Kingdom of Kongo',
      '1.10 Kinship and Political Leadership',
      '1.11 Global Africans',
    ],
    sectionMap: {
      '1.1': 0, '1.2': 0,
      '1.3': 1, '1.4': 1,
      '1.5': 2, '1.6': 2,
      '1.7': 3, '1.8': 3,
      '1.9': 4, '1.10': 4,
      '1.11': 5,
    },
  },
  {
    number: 2,
    id: 'freedom-enslavement-and-resistance',
    label: 'Unit 2: Freedom, Enslavement, and Resistance',
    shortLabel: 'Unit 2: Freedom, Enslavement & Resistance',
    examWeightRange: '30%-35%',
    weight: 0.32,
    topics: [
      '2.1 African Explorers in the Americas',
      '2.2 Departure Zones in Africa and the Slave Trade to the United States',
      '2.3 Capture and the Impact of the Slave Trade on West African Societies',
      '2.4 African Resistance on Slave Ships and the Antislavery Movement',
      '2.5 Slave Auctions and the Domestic Slave Trade',
      '2.6 Labor, Culture, and Economy',
      '2.7 Slavery and American Law: Slave Codes and Landmark Cases',
      '2.8 The Social Construction of Race and the Reproduction of Status',
      '2.9 Creating African American Culture',
      '2.10 Black Pride, Identity, and the Question of Naming',
      '2.11 The Stono Rebellion and Fort Mose',
      '2.12 Legacies of the Haitian Revolution',
      '2.13 Resistance and Revolts in the United States',
      '2.14 Black Organizing in the North: Freedom, Women\'s Rights, and Education',
      '2.15 Maroon Societies and Autonomous Black Communities',
      '2.16 Diasporic Solidarity: African Americans and the Emigration Movement',
      '2.17 African Americans in Indigenous Territory',
      '2.18 Debates About Emigration, Colonization, and Belonging in America',
      '2.19 Black Political Thought: Radical Resistance',
      '2.20 Race to the Promised Land: Abolitionism and the Underground Railroad',
      '2.21 Legacies of Resistance in African American Art and Photography',
      '2.22 Gender and Resistance in Slave Narratives',
      '2.23 The Civil War and Black Communities',
      '2.24 Freedom Days: Commemorating the Ongoing Struggle for Freedom',
    ],
    sectionMap: {
      '2.1': 0, '2.2': 0, '2.3': 0, '2.4': 0,
      '2.5': 1, '2.6': 1, '2.7': 1, '2.8': 1,
      '2.9': 2, '2.10': 2, '2.11': 2, '2.12': 2,
      '2.13': 3, '2.14': 3, '2.15': 3, '2.16': 3,
      '2.17': 4, '2.18': 4, '2.19': 4, '2.20': 4,
      '2.21': 5, '2.22': 5, '2.23': 5, '2.24': 5,
    },
  },
  {
    number: 3,
    id: 'the-practice-of-freedom',
    label: 'Unit 3: The Practice of Freedom',
    shortLabel: 'Unit 3: The Practice of Freedom',
    examWeightRange: '20%-25%',
    weight: 0.23,
    topics: [
      '3.1 The Reconstruction Amendments',
      '3.2 Social Life: Reuniting Black Families and the Freedmen\'s Bureau',
      '3.3 Black Codes, Land, and Labor',
      '3.4 The Defeat of Reconstruction',
      '3.5 Disenfranchisement and Jim Crow Laws',
      '3.6 White Supremacist Violence and the Red Summer',
      '3.7 The Color Line and Double Consciousness in American Society',
      '3.8 Lifting as We Climb: Uplift Ideologies and Black Women\'s Rights and Leadership',
      '3.9 Black Organizations and Institutions',
      '3.10 HBCUs, Black Greek Letter Organizations, and Black Education',
      '3.11 The New Negro Movement and the Harlem Renaissance',
      '3.12 Photography and Social Change',
      '3.13 Envisioning Africa in Harlem Renaissance Poetry',
      '3.14 Symphony in Black: Black Performance in Music, Theater, and Film',
      '3.15 Black History Education and African American Studies',
      '3.16 The Great Migration',
      '3.17 Afro-Caribbean Migration',
      '3.18 The Universal Negro Improvement Association',
    ],
    sectionMap: {
      '3.1': 0, '3.2': 0, '3.3': 0,
      '3.4': 1, '3.5': 1, '3.6': 1,
      '3.7': 2, '3.8': 2, '3.9': 2,
      '3.10': 3, '3.15': 3,
      '3.11': 4, '3.12': 4, '3.13': 4, '3.14': 4,
      '3.16': 5, '3.17': 5, '3.18': 5,
    },
  },
  {
    number: 4,
    id: 'movements-and-debates',
    label: 'Unit 4: Movements and Debates',
    shortLabel: 'Unit 4: Movements & Debates',
    examWeightRange: '20%-25%',
    weight: 0.23,
    topics: [
      '4.1 The Negritude and Negrismo Movements',
      '4.2 Anticolonialism and Black Political Thought',
      '4.3 African Americans and the Second World War: The Double V Campaign and the G.I. Bill',
      '4.4 Discrimination, Segregation, and the Origins of the Civil Rights Movement',
      '4.5 Redlining and Housing Discrimination',
      '4.6 Major Civil Rights Organizations',
      '4.7 Black Women\'s Leadership and Grassroots Organizing in the Civil Rights Movement',
      '4.8 Faith and the Sound of the Civil Rights Movement',
      '4.9 The Black Power Movement',
      '4.10 The Black Arts Movement',
      '4.11 The Black Panther Party for Self-Defense',
      '4.12 Black Is Beautiful and Afrocentricity',
      '4.13 The Black Feminist Movement, Womanism, and Intersectionality',
      '4.14 The Social Cohesion and Multiple Perspectives Within Black Communities',
      '4.15 Economic Growth and Black Political Representation',
      '4.16 Demographic and Religious Diversity in Contemporary Black Communities',
      '4.17 The Evolution of African American Music: From Spirituals to Hip-Hop',
      '4.18 Black Life and Culture in Science, Medicine, and Technology',
      '4.19 Black Studies, Black Futures, and Afrofuturism',
      '4.20 The Continuing Struggle for Freedom and Justice',
      '4.21 Global Black Diaspora in the 21st Century',
    ],
    sectionMap: {
      '4.1': 0, '4.2': 0, '4.3': 0,
      '4.4': 1, '4.5': 1, '4.6': 1,
      '4.7': 2, '4.8': 2,
      '4.9': 3, '4.10': 3, '4.11': 3, '4.12': 3,
      '4.13': 4, '4.14': 4, '4.15': 4, '4.16': 4,
      '4.17': 5, '4.18': 5, '4.19': 5, '4.20': 5, '4.21': 5,
    },
  },
];

const OFFICIAL_TOPIC_IDS = APAAS_UNITS.flatMap((u) => u.topics.map((t) => t.split(' ')[0]));

const APAAS_SOURCE_CATALOG = [
  {
    id: 'cb-apaas-ced',
    title: 'AP African American Studies Course and Exam Description (Public CED)',
    organization: 'College Board',
    url: CED_URL,
    credibility: 'Official public course framework defining the 4 units, 74 topics, interdisciplinary themes, disciplinary skills, and Individual Student Project structure.',
  },
  {
    id: 'cb-apaas-course',
    title: 'AP African American Studies Course Overview',
    organization: 'College Board',
    url: COURSE_URL,
    credibility: 'Official public College Board course page describing the interdisciplinary scope spanning African history, literature, arts, and social sciences.',
  },
  {
    id: 'cb-apaas-exam',
    title: 'AP African American Studies Exam Information',
    organization: 'College Board',
    url: EXAM_URL,
    credibility: 'Official public exam overview detailing the 60-MCQ Section I, 4 free-response questions, and Individual Student Project.',
  },
  {
    id: 'smithsonian-nmaahc',
    title: 'National Museum of African American History and Culture (NMAAHC)',
    organization: 'Smithsonian Institution',
    url: NMAAHC_URL,
    credibility: 'Premier public national museum offering curated exhibitions, primary-source archives, and scholarship on African diaspora and African American history and culture.',
  },
  {
    id: 'loc-collections',
    title: 'Library of Congress Digital Collections',
    organization: 'Library of Congress',
    url: LOC_URL,
    credibility: 'Authoritative federal archive preserving Black newspapers, WPA narratives, abolitionist broadsides, civil rights photography, and musical recordings.',
  },
  {
    id: 'nara-catalog',
    title: 'National Archives Catalog',
    organization: 'National Archives and Records Administration',
    url: NARA_URL,
    credibility: 'Official U.S. government archive preserving Freedmen\'s Bureau records, military service rolls, constitutional amendments, and federal civil rights documents.',
  },
  {
    id: 'openstax-us-history',
    title: 'OpenStax U.S. History (Peer-Reviewed Open Textbook)',
    organization: 'OpenStax, Rice University',
    url: OPENSTAX_USH_URL,
    credibility: 'Openly licensed, peer-reviewed collegiate history text providing verified historical context for Reconstruction, Jim Crow, the Great Migration, and modern movements.',
  },
];

const SECTION_HEADINGS_BY_UNIT = {
  1: [
    'Interdisciplinary Field Foundations and African Geographic Diversity',
    'Bantu Migrations, Ethnolinguistic Diversity, and Ancient African Societies',
    'Sudanic Empires (Ghana, Mali, Songhai) and Islamic-Oral Learning Traditions',
    'Indigenous Cosmologies, Syncretism, Swahili Coast, and Great Zimbabwe',
    'Kingdom of Kongo, Matrilineal Kinship, and Female Political Leadership',
    'Global Africans in Early Atlantic, Mediterranean, and Iberian Worlds',
  ],
  2: [
    'African Explorers, Transatlantic Departure Zones, Capture, and Shipboard Resistance',
    'Domestic Slave Trade, Plantation Labor, Slave Codes, and Racial Construction',
    'African American Cultural Creation, Naming, Stono Rebellion, Fort Mose, and Haiti',
    'U.S. Revolts, Northern Black Organizing, Maroon Autonomy, and Diasporic Solidarity',
    'Black-Indigenous Ties, Colonization Debates, Radical Thought, and Underground Railroad',
    'Art, Photography, Gendered Slave Narratives, Civil War Service, and Freedom Days',
  ],
  3: [
    'Reconstruction Amendments, Family Reunification, Freedmen\'s Bureau, and Labor',
    'Rollback of Reconstruction, Jim Crow Disenfranchisement, and Red Summer Violence',
    'Double Consciousness, Black Women\'s Uplift, and Mutual-Aid Institutions',
    'HBCUs, Black Greek Letter Organizations, and Black History Education',
    'New Negro Movement, Harlem Renaissance Arts, Photography, Poetry, and Performance',
    'The Great Migration, Afro-Caribbean Migration, and Garvey\'s UNIA',
  ],
  4: [
    'Negritude, Negrismo, Anticolonial Thought, Double V Campaign, and the G.I. Bill',
    'Redlining, Housing Discrimination, and Early Civil Rights Organizations',
    'Black Women\'s Grassroots Organizing, Faith, and Soundscapes of Civil Rights',
    'Black Power, Black Arts, the Black Panther Party, and Afrocentricity',
    'Black Feminism, Womanism, Intersectionality, Representation, and Diversity',
    'Music from Spirituals to Hip-Hop, STEM Pioneers, Afrofuturism, and Global Diaspora',
  ],
};

const sectionMetaByTopic = new Map();
for (const unit of APAAS_UNITS) {
  const chId = `ap-aas-ch-${String(unit.number).padStart(2, '0')}`;
  const headings = SECTION_HEADINGS_BY_UNIT[unit.number];
  for (const topicLabel of unit.topics) {
    const topicId = topicLabel.split(' ')[0];
    const secIdx = unit.sectionMap[topicId] ?? 0;
    sectionMetaByTopic.set(topicId, {
      unitNumber: unit.number,
      unitId: unit.id,
      chapterId: chId,
      sectionIndex: secIdx,
      sectionId: `${chId}-section-${String(secIdx + 1).padStart(2, '0')}`,
      sectionLabel: headings[secIdx],
    });
  }
}

function unitReferences(unitNumber) {
  if (unitNumber === 1) {
    return [CED_URL, NMAAHC_URL, LOC_URL, OPENSTAX_USH_URL];
  }
  if (unitNumber === 2 || unitNumber === 3) {
    return [CED_URL, NMAAHC_URL, LOC_URL, NARA_URL];
  }
  return [CED_URL, NMAAHC_URL, LOC_URL, NARA_URL, OPENSTAX_USH_URL];
}

function sourceDetailsForUnit(unitNumber) {
  const urls = new Set(unitReferences(unitNumber));
  return APAAS_SOURCE_CATALOG.filter((src) => urls.has(src.url)).slice(0, 3);
}

module.exports = {
  CED_URL,
  COURSE_URL,
  EXAM_URL,
  NMAAHC_URL,
  LOC_URL,
  NARA_URL,
  OPENSTAX_USH_URL,
  ALLOWED_HOSTS,
  APAAS_THEMES,
  APAAS_SKILLS,
  APAAS_UNITS,
  OFFICIAL_TOPIC_IDS,
  APAAS_SOURCE_CATALOG,
  SECTION_HEADINGS_BY_UNIT,
  sectionMetaByTopic,
  unitReferences,
  sourceDetailsForUnit,
};
