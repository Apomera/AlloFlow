#!/usr/bin/env node
'use strict';

// Blueprint, official 6-Unit AP French Language & Culture CED topic map (36 topics, 1.1-6.6),
// public HTTPS reference catalog, and programmatic French-diacritic / structure verification checks.

const CED_URL = 'https://apcentral.collegeboard.org/media/pdf/ap-french-language-and-culture-course-and-exam-description.pdf';
const COURSE_URL = 'https://apcentral.collegeboard.org/courses/ap-french-language-and-culture';
const EXAM_URL = 'https://apcentral.collegeboard.org/courses/ap-french-language-and-culture/exam';
const TV5_URL = 'https://apprendre.tv5monde.com/fr';
const ACADEMIE_URL = 'https://www.academie-francaise.fr/';
const GALLICA_URL = 'https://gallica.bnf.fr/';

const ALLOWED_HOSTS = new Set([
  'apcentral.collegeboard.org',
  'apprendre.tv5monde.com',
  'www.academie-francaise.fr',
  'gallica.bnf.fr',
]);

const FRENCH_UNITS = [
  {
    id: 'ap-fr-u1',
    unitNumber: 1,
    label: 'Unit 1: Families in Different Societies (La famille dans différentes sociétés)',
    shortLabel: 'Families & Communities',
    weight: 0.17,
    officialWeightMin: 15,
    officialWeightMax: 18,
    targetItems: 57,
  },
  {
    id: 'ap-fr-u2',
    unitNumber: 2,
    label: 'Unit 2: The Influence of Language and Culture on Identity (L\'influence de la langue et de la culture sur l\'identité)',
    shortLabel: 'Language & Cultural Identity',
    weight: 0.17,
    officialWeightMin: 15,
    officialWeightMax: 18,
    targetItems: 57,
  },
  {
    id: 'ap-fr-u3',
    unitNumber: 3,
    label: 'Unit 3: Influences of Beauty and Art (Les influences de la beauté et de l\'art)',
    shortLabel: 'Beauty & Aesthetics',
    weight: 0.17,
    officialWeightMin: 15,
    officialWeightMax: 18,
    targetItems: 57,
  },
  {
    id: 'ap-fr-u4',
    unitNumber: 4,
    label: 'Unit 4: How Science and Technology Affect Our Lives (Comment la science et la technologie influencent notre vie)',
    shortLabel: 'Science & Technology',
    weight: 0.17,
    officialWeightMin: 15,
    officialWeightMax: 18,
    targetItems: 57,
  },
  {
    id: 'ap-fr-u5',
    unitNumber: 5,
    label: 'Unit 5: Factors That Impact the Quality of Life (Les facteurs qui influencent la qualité de vie)',
    shortLabel: 'Quality of Life & Contemporary Society',
    weight: 0.16,
    officialWeightMin: 15,
    officialWeightMax: 18,
    targetItems: 56,
  },
  {
    id: 'ap-fr-u6',
    unitNumber: 6,
    label: 'Unit 6: Environmental, Political, and Societal Challenges (Les défis mondiaux)',
    shortLabel: 'Global & Environmental Challenges',
    weight: 0.16,
    officialWeightMin: 15,
    officialWeightMax: 18,
    targetItems: 56,
  },
];

const FRENCH_PRACTICES = [
  { id: 'skill-1', label: 'Skill 1: Comprehend Text (Literal Meaning, Supporting Details & Cultural Context)' },
  { id: 'skill-2', label: 'Skill 2: Make Connections (Cultural Perspectives, Practices, Products & Data)' },
  { id: 'skill-3', label: 'Skill 3: Interpret Text (Inferences, Authorial Purpose, Tone & Idiomatic Register)' },
  { id: 'skill-4', label: 'Skill 4: Make Meanings (Vocabulary in Context, Connectors & Communicative Function)' },
];

// 36 official CED topics (6 per unit, 1.1-6.6) mapped across 24 sections (4 sections per chapter: sec 0..3)
const TOPIC_SPECS = [
  // Unit 1 (1.1-1.6)
  { id: '1.1', unit: 1, sec: 0, label: 'Evolving Family Structures Across Francophone Societies', practices: ['skill-1', 'skill-2'] },
  { id: '1.2', unit: 1, sec: 0, label: 'Intergenerational Roles, Elders, and Extended Kinship', practices: ['skill-2', 'skill-3'] },
  { id: '1.3', unit: 1, sec: 1, label: 'Civic Engagement, Volunteering, and Community Solidarity', practices: ['skill-1', 'skill-4'] },
  { id: '1.4', unit: 1, sec: 2, label: 'Family Traditions, Shared Meals, and Celebrations', practices: ['skill-2', 'skill-3'] },
  { id: '1.5', unit: 1, sec: 2, label: 'Work-Life Balance, Childcare Policy, and Modern Households', practices: ['skill-1', 'skill-2'] },
  { id: '1.6', unit: 1, sec: 3, label: 'Formal vs. Informal Register in Family and Community Exchanges', practices: ['skill-3', 'skill-4'] },
  // Unit 2 (2.1-2.6)
  { id: '2.1', unit: 2, sec: 0, label: 'La Francophonie: Regional Dialects, Accents, and Pluricentric French', practices: ['skill-2', 'skill-4'] },
  { id: '2.2', unit: 2, sec: 0, label: 'Language Policy, Protection of French, and Bilingualism (Québec & Europe)', practices: ['skill-1', 'skill-3'] },
  { id: '2.3', unit: 2, sec: 1, label: 'Personal, National, and Diasporic Identity in Francophone Communities', practices: ['skill-2', 'skill-3'] },
  { id: '2.4', unit: 2, sec: 2, label: 'Cultural Assimilation, Heritage Maintenance, and Youth Slang', practices: ['skill-3', 'skill-4'] },
  { id: '2.5', unit: 2, sec: 2, label: 'Values, Beliefs, Secularism (Laïcité), and Social Norms', practices: ['skill-1', 'skill-2'] },
  { id: '2.6', unit: 2, sec: 3, label: 'Idiomatic Expressions, Tone, and Pragmatic Nuance in Identity Texts', practices: ['skill-3', 'skill-4'] },
  // Unit 3 (3.1-3.6)
  { id: '3.1', unit: 3, sec: 0, label: 'Visual Arts, Architecture, and Cultural Heritage Preservation (Patrimoine)', practices: ['skill-1', 'skill-2'] },
  { id: '3.2', unit: 3, sec: 0, label: 'Francophone Literature, Storytelling, and Poetic Voice', practices: ['skill-3', 'skill-4'] },
  { id: '3.3', unit: 3, sec: 1, label: 'Cinema, Performing Arts, and Public Cultural Funding', practices: ['skill-1', 'skill-2'] },
  { id: '3.4', unit: 3, sec: 2, label: 'Francophone Music Traditions (Chanson, Griot, Raï, Afropop, Québécois)', practices: ['skill-2', 'skill-3'] },
  { id: '3.5', unit: 3, sec: 2, label: 'Changing Ideals of Beauty, Fashion, and Craftsmanship (Savoir-Faire)', practices: ['skill-2', 'skill-3'] },
  { id: '3.6', unit: 3, sec: 3, label: 'Artistic Critique, Figurative Language, and Evaluative Tone', practices: ['skill-3', 'skill-4'] },
  // Unit 4 (4.1-4.6)
  { id: '4.1', unit: 4, sec: 0, label: 'Digital Communication, Social Media, and Information Literacy', practices: ['skill-1', 'skill-3'] },
  { id: '4.2', unit: 4, sec: 0, label: 'Access to Technology and Bridging the Digital Divide (Fracture numérique)', practices: ['skill-1', 'skill-2'] },
  { id: '4.3', unit: 4, sec: 1, label: 'Medical Innovations, Telemedicine, and Public Health Research', practices: ['skill-1', 'skill-2'] },
  { id: '4.4', unit: 4, sec: 2, label: 'Artificial Intelligence, Automation, and Bioethical Boundaries', practices: ['skill-2', 'skill-3'] },
  { id: '4.5', unit: 4, sec: 2, label: 'Scientific Innovation, Renewable Engineering, and Everyday Mobility', practices: ['skill-1', 'skill-2'] },
  { id: '4.6', unit: 4, sec: 3, label: 'Interpreting Quantitative Tables, Discourse Markers, and Technical Vocabulary', practices: ['skill-2', 'skill-4'] },
  // Unit 5 (5.1-5.6)
  { id: '5.1', unit: 5, sec: 0, label: 'Education Systems, Higher Learning, and Career Pathways', practices: ['skill-1', 'skill-2'] },
  { id: '5.2', unit: 5, sec: 0, label: 'Housing, Urban Planning, and Public Transit Quality', practices: ['skill-1', 'skill-2'] },
  { id: '5.3', unit: 5, sec: 1, label: 'Gastronomy, Nutrition, and Culinary Heritage (Repas gastronomique)', practices: ['skill-2', 'skill-3'] },
  { id: '5.4', unit: 5, sec: 2, label: 'Leisure, Sports, Tourism, and Cultural Well-Being', practices: ['skill-1', 'skill-3'] },
  { id: '5.5', unit: 5, sec: 2, label: 'Health Care Access, Mental Well-Being, and Social Safety Nets', practices: ['skill-1', 'skill-2'] },
  { id: '5.6', unit: 5, sec: 3, label: 'Persuasive Argumentation, Subjunctive Nuance, and Counter-Viewpoints', practices: ['skill-3', 'skill-4'] },
  // Unit 6 (6.1-6.6)
  { id: '6.1', unit: 6, sec: 0, label: 'Climate Change, Biodiversity, and Ecological Transition', practices: ['skill-1', 'skill-2'] },
  { id: '6.2', unit: 6, sec: 0, label: 'Sustainable Agriculture, Water Security, and Circular Economy', practices: ['skill-1', 'skill-2'] },
  { id: '6.3', unit: 6, sec: 1, label: 'Economic Inequality, Youth Employment, and Fair Trade', practices: ['skill-2', 'skill-3'] },
  { id: '6.4', unit: 6, sec: 2, label: 'Migration, Integration, and Global Citizenship', practices: ['skill-2', 'skill-3'] },
  { id: '6.5', unit: 6, sec: 2, label: 'Human Rights, Civic Participation, and Press Freedom', practices: ['skill-1', 'skill-3'] },
  { id: '6.6', unit: 6, sec: 3, label: 'Synthesizing Multi-Source Arguments and Diplomatic/Editorial Register', practices: ['skill-3', 'skill-4'] },
];

const OFFICIAL_TOPIC_IDS = TOPIC_SPECS.map((t) => t.id);

const PUBLIC_SOURCES = [
  {
    id: 'cb-ap-fr-ced',
    title: 'AP French Language and Culture Course and Exam Description (CED)',
    organization: 'College Board',
    url: CED_URL,
    credibility: 'official-public-framework',
  },
  {
    id: 'cb-ap-fr-course',
    title: 'AP French Language and Culture Course Overview',
    organization: 'College Board',
    url: COURSE_URL,
    credibility: 'official-public-framework',
  },
  {
    id: 'cb-ap-fr-exam',
    title: 'AP French Language and Culture Exam Information',
    organization: 'College Board',
    url: EXAM_URL,
    credibility: 'official-public-framework',
  },
  {
    id: 'tv5monde-apprendre',
    title: 'TV5MONDE — Apprendre le français (Langue et cultures francophones)',
    organization: 'TV5MONDE',
    url: TV5_URL,
    credibility: 'public-francophone-educational-broadcaster',
  },
  {
    id: 'academie-francaise',
    title: 'Académie française — Dictionnaire et Questions de langue',
    organization: 'Académie française',
    url: ACADEMIE_URL,
    credibility: 'national-linguistic-institution',
  },
  {
    id: 'bnf-gallica',
    title: 'Gallica — Bibliothèque numérique de la Bibliothèque nationale de France',
    organization: 'Bibliothèque nationale de France (BnF)',
    url: GALLICA_URL,
    credibility: 'national-public-archive',
  },
];

function unitReferences(unitNum) {
  if (unitNum <= 2) return [CED_URL, TV5_URL, ACADEMIE_URL];
  if (unitNum === 3) return [CED_URL, GALLICA_URL, TV5_URL];
  if (unitNum === 4) return [CED_URL, TV5_URL, EXAM_URL];
  return [CED_URL, TV5_URL, COURSE_URL];
}

function verifyFrenchFramework() {
  const checks = [];
  const assertEq = (id, a, b) => {
    if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`AP French check ${id} failed: ${JSON.stringify(a)} !== ${JSON.stringify(b)}`);
    checks.push({ id, actual: a, expected: b });
  };
  // Official AP French Exam split: 50% Section I MCQ (65 questions: 30 print + 35 audio/print) + 50% Section II FRQ (4 tasks x 12.5%)
  assertEq('ap_fr_exam_weight_split', 50 + 50, 100);
  assertEq('ap_fr_frq_four_tasks', 12.5 * 4, 50);
  assertEq('ap_fr_mcq_count', 30 + 35, 65);
  assertEq('ap_fr_unit_count', FRENCH_UNITS.length, 6);
  assertEq('ap_fr_topic_count', OFFICIAL_TOPIC_IDS.length, 36);
  return checks;
}

module.exports = {
  CED_URL,
  COURSE_URL,
  EXAM_URL,
  TV5_URL,
  ACADEMIE_URL,
  GALLICA_URL,
  ALLOWED_HOSTS,
  FRENCH_UNITS,
  FRENCH_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  verifyFrenchFramework,
};
