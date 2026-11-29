#!/usr/bin/env node
'use strict';

// Public AP Spanish Language and Culture CED blueprint metadata:
// 6 Official Units / Cultural Themes, 36 Official Topics (1.1-6.6, 6 per unit),
// 4 AP Spanish Skills (SPL1-SPL4), and reputable public HTTPS source catalog.
// 100% original study framework; zero copyrighted College Board passages, questions, or rubrics.

const CED_URL = 'https://apcentral.collegeboard.org/media/pdf/ap-spanish-language-and-culture-course-and-exam-description.pdf';
const COURSE_URL = 'https://apstudents.collegeboard.org/courses/ap-spanish-language-and-culture';
const EXAM_URL = 'https://apcentral.collegeboard.org/courses/ap-spanish-language-and-culture/exam';
const RAE_URL = 'https://www.rae.es/';
const CERVANTES_URL = 'https://cvc.cervantes.es/';
const LOC_HISPANIC_URL = 'https://www.loc.gov/research-centers/hispanic/about-this-research-center/';
const UN_ES_URL = 'https://www.un.org/es/';

const ALLOWED_HOSTS = new Set([
  'apcentral.collegeboard.org',
  'apstudents.collegeboard.org',
  'www.rae.es',
  'cvc.cervantes.es',
  'www.loc.gov',
  'www.un.org',
]);

const APSPL_THEMES = [
  { id: 'FC', label: 'Families and Communities', description: 'Family structures, intergenerational values, customs, youth programs, and civic belonging across Spanish-speaking societies.' },
  { id: 'PPI', label: 'Personal and Public Identities', description: 'Language variation, bilingualism, heritage, regional and ethnic diversity, collective memory, and digital self-image.' },
  { id: 'BA', label: 'Beauty and Aesthetics', description: 'Visual art, architecture, literature, music, dance, fashion, and socially engaged artistic expression across Hispanic cultures.' },
  { id: 'ST', label: 'Science and Technology', description: 'Digital access, medical innovation, data privacy, scientific ethics, renewable energy, and sustainable engineering.' },
  { id: 'CL', label: 'Contemporary Life', description: 'Work-life rhythms, urban public spaces, educational access, culinary health, leisure, and economic mobility.' },
  { id: 'GC', label: 'Global Challenges', description: 'Climate resilience, water stewardship, migration, human rights, media literacy, and international cooperation.' },
];

const APSPL_SKILLS = [
  { id: 'SPL1', label: 'Interpretive Comprehension: Identify main ideas, literal details, and supporting evidence in authentic Spanish texts and dialogues.' },
  { id: 'SPL2', label: 'Cultural & Contextual Interpretation: Connect cultural products, practices, and perspectives across diverse Spanish-speaking communities.' },
  { id: 'SPL3', label: 'Register, Idiom & Communicative Function: Interpret tone, audience, formal versus informal register, and idiomatic expressions in context.' },
  { id: 'SPL4', label: 'Interdisciplinary Synthesis: Integrate information across written excerpts, dialogues, and structured data tables to evaluate viewpoints.' },
];

const APSPL_UNITS = [
  {
    number: 1,
    id: 'families-in-different-societies',
    label: 'Unit 1: Families in Different Societies',
    shortLabel: 'Unit 1: Families in Different Societies',
    examWeightRange: '15%-18%',
    weight: 0.17,
    topics: [
      '1.1 Families and Communities',
      '1.2 Family Structure and Roles',
      '1.3 Customs, Values, and Traditions',
      '1.4 Education and Youth in Communities',
      '1.5 Citizenship, Belonging, and Social Networks',
      '1.6 Changing Families Across Generations',
    ],
    sectionMap: { '1.1': 0, '1.2': 0, '1.3': 1, '1.4': 2, '1.5': 2, '1.6': 3 },
  },
  {
    number: 2,
    id: 'language-and-culture-on-identity',
    label: 'Unit 2: The Influence of Language and Culture on Identity',
    shortLabel: 'Unit 2: Language, Culture & Identity',
    examWeightRange: '15%-18%',
    weight: 0.17,
    topics: [
      '2.1 Personal and Public Identities',
      '2.2 Language, Dialect, and Cultural Heritage',
      '2.3 Bilingualism and Cultural Hybridity',
      '2.4 National, Regional, and Ethnic Identities',
      '2.5 Heroes, Historical Figures, and Collective Memory',
      '2.6 Personal Beliefs, Self-Image, and Media',
    ],
    sectionMap: { '2.1': 0, '2.2': 0, '2.3': 1, '2.4': 2, '2.5': 2, '2.6': 3 },
  },
  {
    number: 3,
    id: 'influences-of-beauty-and-art',
    label: 'Unit 3: Influences of Beauty and Art',
    shortLabel: 'Unit 3: Influences of Beauty & Art',
    examWeightRange: '15%-18%',
    weight: 0.16,
    topics: [
      '3.1 Defining Beauty and Aesthetics',
      '3.2 Visual Arts and Architecture',
      '3.3 Literature, Poetry, and Storytelling',
      '3.4 Music, Dance, and Performing Arts',
      '3.5 Fashion, Design, and Cultural Expression',
      '3.6 Art as Social Commentary and Preservation',
    ],
    sectionMap: { '3.1': 0, '3.2': 0, '3.3': 1, '3.4': 2, '3.5': 2, '3.6': 3 },
  },
  {
    number: 4,
    id: 'science-and-technology-in-our-lives',
    label: 'Unit 4: How Science and Technology Affect Our Lives',
    shortLabel: 'Unit 4: Science & Technology',
    examWeightRange: '15%-18%',
    weight: 0.17,
    topics: [
      '4.1 Access to Technology and the Digital Divide',
      '4.2 Innovations in Medicine and Health Care',
      '4.3 Communication, Social Media, and Privacy',
      '4.4 Ethics of Scientific Discovery and Automation',
      '4.5 Renewable Energy and Sustainable Engineering',
      '4.6 Technology in Work, Transit, and Education',
    ],
    sectionMap: { '4.1': 0, '4.2': 1, '4.3': 1, '4.4': 2, '4.5': 3, '4.6': 3 },
  },
  {
    number: 5,
    id: 'factors-impacting-quality-of-life',
    label: 'Unit 5: Factors That Impact the Quality of Life',
    shortLabel: 'Unit 5: Quality of Life',
    examWeightRange: '15%-18%',
    weight: 0.16,
    topics: [
      '5.1 Contemporary Life and Work-Life Balance',
      '5.2 Housing, Urbanization, and Public Spaces',
      '5.3 Education Access and Career Pathways',
      '5.4 Gastronomy, Nutrition, and Public Health',
      '5.5 Leisure, Sports, and Community Wellness',
      '5.6 Economic Opportunity and Social Mobility',
    ],
    sectionMap: { '5.1': 0, '5.2': 1, '5.3': 1, '5.4': 2, '5.5': 2, '5.6': 3 },
  },
  {
    number: 6,
    id: 'environmental-political-societal-challenges',
    label: 'Unit 6: Environmental, Political, and Societal Challenges',
    shortLabel: 'Unit 6: Global Challenges',
    examWeightRange: '15%-18%',
    weight: 0.17,
    topics: [
      '6.1 Climate Change and Ecosystem Conservation',
      '6.2 Water, Agriculture, and Resource Management',
      '6.3 Migration, Borders, and Humanitarian Response',
      '6.4 Human Rights, Equity, and Civic Participation',
      '6.5 Media Literacy and Public Discourse',
      '6.6 Global Cooperation and Sustainable Futures',
    ],
    sectionMap: { '6.1': 0, '6.2': 0, '6.3': 1, '6.4': 2, '6.5': 2, '6.6': 3 },
  },
];

const OFFICIAL_TOPIC_IDS = APSPL_UNITS.flatMap((u) => u.topics.map((t) => t.split(' ')[0]));

const APSPL_SOURCE_CATALOG = [
  {
    id: 'src-cb-spanish-ced',
    title: 'AP Spanish Language and Culture Course and Exam Description (CED)',
    organization: 'College Board',
    credibility: 'Official public curriculum framework defining the 6 cultural themes, communicative modes, and task expectations.',
    url: CED_URL,
  },
  {
    id: 'src-cb-spanish-course',
    title: 'AP Spanish Language and Culture Course Overview',
    organization: 'College Board',
    credibility: 'Official public course overview summarizing interpretive, interpersonal, and presentational communication goals.',
    url: COURSE_URL,
  },
  {
    id: 'src-cb-spanish-exam',
    title: 'AP Spanish Language and Culture Exam Information',
    organization: 'College Board',
    credibility: 'Official public exam structure overview describing print/audio multiple-choice sets and the four free-response tasks.',
    url: EXAM_URL,
  },
  {
    id: 'src-rae-portal',
    title: 'Real Academia Española (RAE) — Pan-Hispanic Linguistic Reference',
    organization: 'Real Academia Española',
    credibility: 'Public pan-Hispanic linguistic institution documenting Spanish orthography, regional lexical norms, and grammar standards.',
    url: RAE_URL,
  },
  {
    id: 'src-cervantes-cvc',
    title: 'Centro Virtual Cervantes — Hispanic Language and Cultural Studies',
    organization: 'Instituto Cervantes',
    credibility: 'Public international cultural institute providing educational resources on Spanish literature, pragmatics, and cultural heritage.',
    url: CERVANTES_URL,
  },
  {
    id: 'src-loc-hispanic',
    title: 'Library of Congress Hispanic Reading Room',
    organization: 'Library of Congress',
    credibility: 'Public federal research archive documenting Hispanic literature, arts, cultural history, and migration studies.',
    url: LOC_HISPANIC_URL,
  },
  {
    id: 'src-un-spanish',
    title: 'Naciones Unidas — Portal en Español',
    organization: 'United Nations',
    credibility: 'Public international Spanish-language portal publishing open reports on sustainability, public health, education, and human rights.',
    url: UN_ES_URL,
  },
];

const SECTION_HEADINGS_BY_UNIT = {
  1: [
    'Familias extensas, convivencia y roles cambiantes (Topics 1.1-1.2)',
    'Costumbres, valores y celebraciones comunitarias (Topic 1.3)',
    'Educación, juventud y participación ciudadana (Topics 1.4-1.5)',
    'Transformaciones familiares y diálogos generacionales (Topic 1.6)',
  ],
  2: [
    'Identidad personal, lengua y diversidad dialectal (Topics 2.1-2.2)',
    'Bilingüismo, lenguas originarias e hibridez cultural (Topic 2.3)',
    'Identidades regionales, étnicas y memoria colectiva (Topics 2.4-2.5)',
    'Autoimagen, valores personales y redes digitales (Topic 2.6)',
  ],
  3: [
    'Definiciones de la belleza, artes visuales y arquitectura (Topics 3.1-3.2)',
    'Literatura, poesía y narrativa hispánica (Topic 3.3)',
    'Música, danza, moda y expresión cultural (Topics 3.4-3.5)',
    'El arte como crítica social y preservación de la memoria (Topic 3.6)',
  ],
  4: [
    'Acceso tecnológico y brecha digital (Topic 4.1)',
    'Innovación médica, telemedicina y privacidad digital (Topics 4.2-4.3)',
    'Ética científica, automatización y responsabilidad social (Topic 4.4)',
    'Energías renovables, transporte sostenible y educación técnica (Topics 4.5-4.6)',
  ],
  5: [
    'Vida contemporánea y equilibrio laboral (Topic 5.1)',
    'Vivienda, urbanismo, educación y movilidad social (Topics 5.2-5.3)',
    'Gastronomía, salud pública y bienestar comunitario (Topics 5.4-5.5)',
    'Oportunidad económica, emprendimiento y movilidad social (Topic 5.6)',
  ],
  6: [
    'Cambio climático, biodiversidad y gestión del agua (Topics 6.1-6.2)',
    'Migración, fronteras y respuestas humanitarias (Topic 6.3)',
    'Derechos humanos, equidad y alfabetización mediática (Topics 6.4-6.5)',
    'Cooperación global y futuros sostenibles (Topic 6.6)',
  ],
};

const sectionMetaByTopic = new Map();
APSPL_UNITS.forEach((unit) => {
  const chapterId = `ap-spl-ch-${String(unit.number).padStart(2, '0')}`;
  Object.entries(unit.sectionMap).forEach(([topicId, secIdx]) => {
    sectionMetaByTopic.set(topicId, {
      chapterId,
      sectionId: `${chapterId}-section-${String(secIdx + 1).padStart(2, '0')}`,
      sectionLabel: SECTION_HEADINGS_BY_UNIT[unit.number][secIdx],
    });
  });
});

function unitReferences(unitNumber) {
  const base = [CED_URL, COURSE_URL, EXAM_URL, RAE_URL];
  if (unitNumber <= 3) return base.concat([CERVANTES_URL, LOC_HISPANIC_URL]);
  if (unitNumber <= 5) return base.concat([CERVANTES_URL, UN_ES_URL]);
  return base.concat([UN_ES_URL, LOC_HISPANIC_URL]);
}

function sourceDetailsForUnit(unitNumber) {
  const allowed = new Set(unitReferences(unitNumber));
  return APSPL_SOURCE_CATALOG.filter((s) => allowed.has(s.url)).map((s) => ({
    title: s.title,
    organization: s.organization,
    credibility: s.credibility,
    url: s.url,
  }));
}

module.exports = {
  CED_URL,
  COURSE_URL,
  EXAM_URL,
  RAE_URL,
  CERVANTES_URL,
  LOC_HISPANIC_URL,
  UN_ES_URL,
  ALLOWED_HOSTS,
  APSPL_THEMES,
  APSPL_SKILLS,
  APSPL_UNITS,
  OFFICIAL_TOPIC_IDS,
  APSPL_SOURCE_CATALOG,
  sectionMetaByTopic,
  unitReferences,
  sourceDetailsForUnit,
};
