#!/usr/bin/env node
'use strict';

// Public AP Italian Language and Culture CED blueprint metadata:
// 6 Official Units / Cultural Themes, 36 Official Topics (1.1-6.6, 6 per unit),
// 4 AP Italian Skills (ITL1-ITL4), and reputable public HTTPS source catalog.
// 100% original study framework; zero copyrighted College Board passages, questions, or rubrics.

const CED_URL = 'https://apcentral.collegeboard.org/media/pdf/ap-italian-language-and-culture-course-and-exam-description.pdf';
const COURSE_URL = 'https://apstudents.collegeboard.org/courses/ap-italian-language-and-culture';
const EXAM_URL = 'https://apcentral.collegeboard.org/courses/ap-italian-language-and-culture/exam';
const CRUSCA_URL = 'https://accademiadellacrusca.it/';
const TRECCANI_URL = 'https://www.treccani.it/';
const ISTAT_URL = 'https://www.istat.it/';
const CULTURA_URL = 'https://cultura.gov.it/';

const ALLOWED_HOSTS = new Set([
  'apcentral.collegeboard.org',
  'apstudents.collegeboard.org',
  'accademiadellacrusca.it',
  'www.treccani.it',
  'www.istat.it',
  'cultura.gov.it',
]);

const APITL_THEMES = [
  { id: 'FC', label: 'Families and Communities', description: 'Extended family ties, intergenerational solidarity, regional traditions, youth education, and civic associations across Italy and Italian-speaking communities.' },
  { id: 'PPI', label: 'Personal and Public Identities', description: 'Standard Italian and regional dialects, linguistic minorities, national and local belonging, historical memory, and digital self-expression.' },
  { id: 'BA', label: 'Beauty and Aesthetics', description: 'Italian architectural and artistic heritage, literature, opera, cinema, Made in Italy design and fashion, and art as civic preservation.' },
  { id: 'ST', label: 'Science and Technology', description: 'Digital inclusion, biomedical and aerospace innovation, privacy, ethical automation, renewable energy, and sustainable mobility across Italy.' },
  { id: 'CL', label: 'Contemporary Life', description: 'Work-life rhythms, piazza urbanism and historic borghi, university pathways, Mediterranean diet and gastronomy, sport, and economic mobility.' },
  { id: 'GC', label: 'Global Challenges', description: 'Mediterranean climate resilience, hydrogeological and water stewardship, migration, civil rights, media literacy, and European cooperation.' },
];

const APITL_SKILLS = [
  { id: 'ITL1', label: 'Interpretive Comprehension: Identify main ideas, literal details, and supporting evidence in authentic Italian texts and dialogues.' },
  { id: 'ITL2', label: 'Cultural & Contextual Interpretation: Connect cultural products, practices, and perspectives across diverse Italian-speaking communities.' },
  { id: 'ITL3', label: 'Register, Idiom & Communicative Function: Interpret tone, audience, tu versus Lei register, and idiomatic Italian expressions in context.' },
  { id: 'ITL4', label: 'Interdisciplinary Synthesis: Integrate information across written excerpts, dialogues, and structured data tables to evaluate viewpoints.' },
];

const APITL_UNITS = [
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
      '2.3 Multilingualism and Cultural Hybridity',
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
      '3.4 Music, Opera, Cinema, and Performing Arts',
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

const OFFICIAL_TOPIC_IDS = APITL_UNITS.flatMap((u) => u.topics.map((t) => t.split(' ')[0]));

const APITL_SOURCE_CATALOG = [
  {
    id: 'src-cb-italian-ced',
    title: 'AP Italian Language and Culture Course and Exam Description (CED)',
    organization: 'College Board',
    credibility: 'Official public curriculum framework defining the 6 cultural themes, communicative modes, and task expectations.',
    url: CED_URL,
  },
  {
    id: 'src-cb-italian-course',
    title: 'AP Italian Language and Culture Course Overview',
    organization: 'College Board',
    credibility: 'Official public course overview summarizing interpretive, interpersonal, and presentational communication goals.',
    url: COURSE_URL,
  },
  {
    id: 'src-cb-italian-exam',
    title: 'AP Italian Language and Culture Exam Information',
    organization: 'College Board',
    credibility: 'Official public exam structure overview describing print/audio multiple-choice sets and the four free-response tasks.',
    url: EXAM_URL,
  },
  {
    id: 'src-accademia-crusca',
    title: 'Accademia della Crusca — Consulenza Linguistica e Storia della Lingua',
    organization: 'Accademia della Crusca',
    credibility: 'Historic Italian linguistic academy documenting standard Italian grammar, neologisms, register, and regional dialectal heritage.',
    url: CRUSCA_URL,
  },
  {
    id: 'src-treccani',
    title: 'Treccani — Enciclopedia Italiana e Vocabolario',
    organization: 'Istituto della Enciclopedia Italiana',
    credibility: 'Authoritative Italian cultural encyclopedia and dictionary covering Italian history, literature, visual art, and contemporary society.',
    url: TRECCANI_URL,
  },
  {
    id: 'src-istat',
    title: 'ISTAT — Istituto Nazionale di Statistica',
    organization: 'Istituto Nazionale di Statistica',
    credibility: 'Official Italian national statistical agency publishing open demographic, family, education, labor, and environmental indicators.',
    url: ISTAT_URL,
  },
  {
    id: 'src-ministero-cultura',
    title: 'Ministero della Cultura (MiC) — Patrimonio Culturale Italiano',
    organization: 'Ministero della Cultura',
    credibility: 'Public Italian cultural ministry documenting national museums, architectural conservation, UNESCO heritage sites, and performing arts.',
    url: CULTURA_URL,
  },
];

const SECTION_HEADINGS_BY_UNIT = {
  1: [
    'Famiglia allargata, convivenza e ruoli generazionali (Topics 1.1-1.2)',
    'Tradizioni regionali, feste e valori comunitari (Topic 1.3)',
    'Scuola, giovani, volontariato e cittadinanza attiva (Topics 1.4-1.5)',
    'Trasformazioni demografiche e nuove forme familiari (Topic 1.6)',
  ],
  2: [
    'Identità linguistica, italiano standard e dialetti regionali (Topics 2.1-2.2)',
    'Plurilinguismo, minoranze storiche e nuove generazioni (Topic 2.3)',
    'Campanilismo, identità nazionale e memoria storica (Topics 2.4-2.5)',
    'Valori personali, immagine pubblica e reti digitali (Topic 2.6)',
  ],
  3: [
    'Estetica, patrimonio architettonico e tutela artistica (Topics 3.1-3.2)',
    'Letteratura italiana, poesia e narrazione dal Trecento a oggi (Topic 3.3)',
    'Opera lirica, cinema, moda e design del Made in Italy (Topics 3.4-3.5)',
    'L’arte come impegno civile, restauro e memoria pubblica (Topic 3.6)',
  ],
  4: [
    'Accesso digitale, banda ultralarga e divario territoriale (Topic 4.1)',
    'Ricerca biomedica, telemedicina e tutela della privacy (Topics 4.2-4.3)',
    'Etica della ricerca, automazione e responsabilità sociale (Topic 4.4)',
    'Energie rinnovabili, mobilità sostenibile e didattica digitale (Topics 4.5-4.6)',
  ],
  5: [
    'Ritmi quotidiani, lavoro agile ed equilibrio vita-lavoro (Topic 5.1)',
    'La piazza, i borghi storici, l’università e il lavoro (Topics 5.2-5.3)',
    'Dieta mediterranea, enogastronomia e benessere collettivo (Topics 5.4-5.5)',
    'Imprenditoria artigiana, mobilità sociale e futuro giovanile (Topic 5.6)',
  ],
  6: [
    'Crisi climatica nel Mediterraneo, acqua e tutela del territorio (Topics 6.1-6.2)',
    'Migrazioni, accoglienza e cooperazione nel Mediterraneo (Topic 6.3)',
    'Diritti civili, parità di genere e alfabetizzazione mediatica (Topics 6.4-6.5)',
    'Cooperazione europea, transizione ecologica e sostenibilità (Topic 6.6)',
  ],
};

const sectionMetaByTopic = new Map();
APITL_UNITS.forEach((unit) => {
  const chapterId = `ap-itl-ch-${String(unit.number).padStart(2, '0')}`;
  Object.entries(unit.sectionMap).forEach(([topicId, secIdx]) => {
    sectionMetaByTopic.set(topicId, {
      chapterId,
      sectionId: `${chapterId}-section-${String(secIdx + 1).padStart(2, '0')}`,
      sectionLabel: SECTION_HEADINGS_BY_UNIT[unit.number][secIdx],
    });
  });
});

function unitReferences(unitNumber) {
  const base = [CED_URL, COURSE_URL, EXAM_URL, CRUSCA_URL];
  if (unitNumber === 1 || unitNumber === 5 || unitNumber === 6) return base.concat([ISTAT_URL, TRECCANI_URL]);
  if (unitNumber === 2 || unitNumber === 3) return base.concat([TRECCANI_URL, CULTURA_URL]);
  return base.concat([ISTAT_URL, CULTURA_URL]);
}

function sourceDetailsForUnit(unitNumber) {
  const allowed = new Set(unitReferences(unitNumber));
  return APITL_SOURCE_CATALOG.filter((s) => allowed.has(s.url));
}

module.exports = {
  CED_URL,
  COURSE_URL,
  EXAM_URL,
  CRUSCA_URL,
  TRECCANI_URL,
  ISTAT_URL,
  CULTURA_URL,
  ALLOWED_HOSTS,
  APITL_THEMES,
  APITL_SKILLS,
  APITL_UNITS,
  OFFICIAL_TOPIC_IDS,
  APITL_SOURCE_CATALOG,
  SECTION_HEADINGS_BY_UNIT,
  sectionMetaByTopic,
  unitReferences,
  sourceDetailsForUnit,
};
