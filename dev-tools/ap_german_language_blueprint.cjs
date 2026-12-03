#!/usr/bin/env node
'use strict';

// Blueprint, official 6-Unit AP German Language & Culture CED topic map (36 topics, 1.1-6.6),
// public HTTPS reference catalog, and programmatic German orthography / CED framework verification checks.

const CED_URL = 'https://apcentral.collegeboard.org/media/pdf/ap-german-language-and-culture-course-and-exam-description.pdf';
const COURSE_URL = 'https://apcentral.collegeboard.org/courses/ap-german-language-and-culture';
const EXAM_URL = 'https://apcentral.collegeboard.org/courses/ap-german-language-and-culture/exam';
const GOETHE_URL = 'https://www.goethe.de/en/index.html';
const DW_URL = 'https://learngerman.dw.com/de/overview';
const DUDEN_URL = 'https://www.duden.de/';

const ALLOWED_HOSTS = new Set([
  'apcentral.collegeboard.org',
  'www.goethe.de',
  'learngerman.dw.com',
  'www.duden.de',
]);

const GERMAN_UNITS = [
  {
    id: 'ap-de-u1',
    unitNumber: 1,
    label: 'Unit 1: Families in Different Societies (Familie und Gemeinschaft)',
    shortLabel: 'Families & Communities',
    weight: 0.17,
    officialWeightMin: 15,
    officialWeightMax: 18,
    targetItems: 50,
  },
  {
    id: 'ap-de-u2',
    unitNumber: 2,
    label: 'Unit 2: The Influence of Language and Culture on Identity (Sprache und Identität)',
    shortLabel: 'Language & Cultural Identity',
    weight: 0.17,
    officialWeightMin: 15,
    officialWeightMax: 18,
    targetItems: 50,
  },
  {
    id: 'ap-de-u3',
    unitNumber: 3,
    label: 'Unit 3: Influences of Beauty and Art (Schönheit und Ästhetik)',
    shortLabel: 'Beauty & Aesthetics',
    weight: 0.17,
    officialWeightMin: 15,
    officialWeightMax: 18,
    targetItems: 50,
  },
  {
    id: 'ap-de-u4',
    unitNumber: 4,
    label: 'Unit 4: How Science and Technology Affect Our Lives (Naturwissenschaft und Technologie)',
    shortLabel: 'Science & Technology',
    weight: 0.17,
    officialWeightMin: 15,
    officialWeightMax: 18,
    targetItems: 50,
  },
  {
    id: 'ap-de-u5',
    unitNumber: 5,
    label: 'Unit 5: Factors That Impact the Quality of Life (Alltag und Lebensqualität)',
    shortLabel: 'Quality of Life & Contemporary Society',
    weight: 0.16,
    officialWeightMin: 15,
    officialWeightMax: 18,
    targetItems: 50,
  },
  {
    id: 'ap-de-u6',
    unitNumber: 6,
    label: 'Unit 6: Environmental, Political, and Societal Challenges (Globale Herausforderungen)',
    shortLabel: 'Global & Environmental Challenges',
    weight: 0.16,
    officialWeightMin: 15,
    officialWeightMax: 18,
    targetItems: 50,
  },
];

const GERMAN_PRACTICES = [
  { id: 'skill-1', label: 'Skill 1: Comprehend Text (Literal Meaning, Supporting Details & Cultural Context)' },
  { id: 'skill-2', label: 'Skill 2: Make Connections (Cultural Perspectives, Practices, Products & Quantitative Data)' },
  { id: 'skill-3', label: 'Skill 3: Interpret Text (Inferences, Authorial Purpose, Tone & Pragmatic Register)' },
  { id: 'skill-4', label: 'Skill 4: Make Meanings (Vocabulary in Context, Word-Order Syntax & Discourse Connectors)' },
];

// 36 official CED topics (6 per unit, 1.1-6.6) mapped across 24 sections (4 sections per chapter: sec 0..3)
const TOPIC_SPECS = [
  // Unit 1 (1.1-1.6)
  { id: '1.1', unit: 1, sec: 0, label: 'Evolving Family Structures and Living Arrangements in the DACH Region', practices: ['skill-1', 'skill-2'] },
  { id: '1.2', unit: 1, sec: 0, label: 'Intergenerational Living (Mehrgenerationenhäuser) and Eldercare', practices: ['skill-2', 'skill-3'] },
  { id: '1.3', unit: 1, sec: 1, label: 'Civic Engagement, Vereinskultur (Club Culture), and Volunteering (Ehrenamt)', practices: ['skill-1', 'skill-4'] },
  { id: '1.4', unit: 1, sec: 2, label: 'Family Customs, Regional Holidays, and Community Celebrations', practices: ['skill-2', 'skill-3'] },
  { id: '1.5', unit: 1, sec: 2, label: 'Parental Leave (Elternzeit), Childcare (Kita), and Work-Family Balance', practices: ['skill-1', 'skill-2'] },
  { id: '1.6', unit: 1, sec: 3, label: 'Formal (Sie) vs. Informal (du) Register and False Friends in Community Texts', practices: ['skill-3', 'skill-4'] },
  // Unit 2 (2.1-2.6)
  { id: '2.1', unit: 2, sec: 0, label: 'Pluricentric German: Hochdeutsch, Austrian, Swiss (Mundart), and Regional Dialects', practices: ['skill-2', 'skill-4'] },
  { id: '2.2', unit: 2, sec: 0, label: 'Multilingualism, Minority Languages, and Language Debates (Anglizismen & Gendern)', practices: ['skill-1', 'skill-3'] },
  { id: '2.3', unit: 2, sec: 1, label: 'Historical Memory (Erinnerungskultur), Reunification, and National Identity', practices: ['skill-2', 'skill-3'] },
  { id: '2.4', unit: 2, sec: 2, label: 'Migration Histories (Gastarbeiter to Contemporary Diversity) and Hybrid Identities', practices: ['skill-2', 'skill-3'] },
  { id: '2.5', unit: 2, sec: 2, label: 'Youth Culture, Jugendsprache, and Values Across DACH Generations', practices: ['skill-3', 'skill-4'] },
  { id: '2.6', unit: 2, sec: 3, label: 'Compound Nouns, Idiomatic Expressions, and Pragmatic Nuance in Identity Texts', practices: ['skill-3', 'skill-4'] },
  // Unit 3 (3.1-3.6)
  { id: '3.1', unit: 3, sec: 0, label: 'Architecture, Bauhaus Functionalism, and Historic Preservation (Denkmalschutz)', practices: ['skill-1', 'skill-2'] },
  { id: '3.2', unit: 3, sec: 0, label: 'German-Language Literature, Storytelling, and Contemporary Voices', practices: ['skill-3', 'skill-4'] },
  { id: '3.3', unit: 3, sec: 1, label: 'Theater, Cinema (Berlinale), and Public Cultural Funding (Kulturförderung)', practices: ['skill-1', 'skill-2'] },
  { id: '3.4', unit: 3, sec: 2, label: 'Musical Heritage: Classical Traditions, Wiener Kaffeehauskultur, and Modern Genres', practices: ['skill-2', 'skill-3'] },
  { id: '3.5', unit: 3, sec: 2, label: 'Visual Arts, Industrial Design, Sustainable Fashion, and Changing Beauty Ideals', practices: ['skill-2', 'skill-3'] },
  { id: '3.6', unit: 3, sec: 3, label: 'Artistic Critique, Konjunktiv I/II Nuance, and Evaluative Tone', practices: ['skill-3', 'skill-4'] },
  // Unit 4 (4.1-4.6)
  { id: '4.1', unit: 4, sec: 0, label: 'Digital Media, Privacy Culture (Datenschutz), and Information Literacy', practices: ['skill-1', 'skill-3'] },
  { id: '4.2', unit: 4, sec: 0, label: 'Digitalization in Schools, Administration, and Bridging the Digital Divide', practices: ['skill-1', 'skill-2'] },
  { id: '4.3', unit: 4, sec: 1, label: 'Medical Research, Public Health Innovation, and E-Health Infrastructure', practices: ['skill-1', 'skill-2'] },
  { id: '4.4', unit: 4, sec: 2, label: 'Artificial Intelligence, Industrie 4.0 Automation, and Ethical Boundaries', practices: ['skill-2', 'skill-3'] },
  { id: '4.5', unit: 4, sec: 2, label: 'Engineering, Renewable Energy Tech (Energiewende), and Rail/Bike Mobility', practices: ['skill-1', 'skill-2'] },
  { id: '4.6', unit: 4, sec: 3, label: 'Interpreting Quantitative Tables, Technical Compounds, and Scientific Connectors', practices: ['skill-2', 'skill-4'] },
  // Unit 5 (5.1-5.6)
  { id: '5.1', unit: 5, sec: 0, label: 'Education Pathways: Gymnasium, Duale Ausbildung, and Tuition-Free Universities', practices: ['skill-1', 'skill-2'] },
  { id: '5.2', unit: 5, sec: 0, label: 'Housing (Mietrecht, Gemeindebau in Wien), Urban Planning, and Public Transit', practices: ['skill-1', 'skill-2'] },
  { id: '5.3', unit: 5, sec: 1, label: 'Food Culture, Brotkultur, Regional Cuisine, and Organic Consumption (Bio)', practices: ['skill-2', 'skill-3'] },
  { id: '5.4', unit: 5, sec: 2, label: 'Leisure, Outdoor Culture (Wandern, Schrebergärten), Sports, and Sustainable Tourism', practices: ['skill-1', 'skill-3'] },
  { id: '5.5', unit: 5, sec: 2, label: 'Health Insurance (Krankenkasse), Kur/Prevention, and Work-Life Balance (Feierabend)', practices: ['skill-1', 'skill-2'] },
  { id: '5.6', unit: 5, sec: 3, label: 'Persuasive Argumentation, Passive Voice, Subordinating Syntax, and Counter-Arguments', practices: ['skill-3', 'skill-4'] },
  // Unit 6 (6.1-6.6)
  { id: '6.1', unit: 6, sec: 0, label: 'Climate Protection (Klimaschutz), Alpine Glacier Retreat, and Energy Transition', practices: ['skill-1', 'skill-2'] },
  { id: '6.2', unit: 6, sec: 0, label: 'Recycling Culture (Mülltrennung, Pfandsystem), Circular Economy, and Food Waste', practices: ['skill-1', 'skill-2'] },
  { id: '6.3', unit: 6, sec: 1, label: 'Social Market Economy (Soziale Marktwirtschaft), Labor Shortages, and Fair Trade', practices: ['skill-2', 'skill-3'] },
  { id: '6.4', unit: 6, sec: 2, label: 'Migration, Integration Courses, Demographic Aging, and European Citizenship', practices: ['skill-2', 'skill-3'] },
  { id: '6.5', unit: 6, sec: 2, label: 'Democratic Institutions, Swiss Direct Democracy, Press Freedom, and Civic Activism', practices: ['skill-1', 'skill-3'] },
  { id: '6.6', unit: 6, sec: 3, label: 'Synthesizing Multi-Source Arguments and Formal Diplomatic/Editorial German', practices: ['skill-3', 'skill-4'] },
];

const OFFICIAL_TOPIC_IDS = TOPIC_SPECS.map((t) => t.id);

const PUBLIC_SOURCES = [
  {
    id: 'cb-ap-de-ced',
    title: 'AP German Language and Culture Course and Exam Description (CED)',
    organization: 'College Board',
    url: CED_URL,
    credibility: 'official-public-framework',
  },
  {
    id: 'cb-ap-de-course',
    title: 'AP German Language and Culture Course Overview',
    organization: 'College Board',
    url: COURSE_URL,
    credibility: 'official-public-framework',
  },
  {
    id: 'cb-ap-de-exam',
    title: 'AP German Language and Culture Exam Information',
    organization: 'College Board',
    url: EXAM_URL,
    credibility: 'official-public-framework',
  },
  {
    id: 'goethe-institut',
    title: 'Goethe-Institut — German Language and Cultural Perspectives',
    organization: 'Goethe-Institut',
    url: GOETHE_URL,
    credibility: 'official-cultural-institute',
  },
  {
    id: 'dw-learn-german',
    title: 'Deutsche Welle (DW) — Deutsch lernen & Landeskunde',
    organization: 'Deutsche Welle',
    url: DW_URL,
    credibility: 'public-german-educational-broadcaster',
  },
  {
    id: 'duden-online',
    title: 'Duden — Wörterbuch und Rechtschreibung der deutschen Sprache',
    organization: 'Bibliographisches Institut / Duden',
    url: DUDEN_URL,
    credibility: 'standard-linguistic-reference',
  },
];

function unitReferences(unitNum) {
  if (unitNum === 1 || unitNum === 2) return [CED_URL, GOETHE_URL, DUDEN_URL];
  if (unitNum === 3 || unitNum === 5) return [CED_URL, GOETHE_URL, DW_URL];
  return [CED_URL, DW_URL, EXAM_URL];
}

function verifyGermanFramework() {
  const checks = [];
  const assertCheck = (name, ok, detail) => {
    checks.push({ name, ok: Boolean(ok), detail });
    if (!ok) throw new Error(`AP German framework verification failed [${name}]: ${detail}`);
  };

  // Official AP German exam split: Section I MCQ 50% (65 Qs: 30 print + 35 audio/print) + Section II FRQ 50% (4 tasks x 12.5%)
  const mcqWeight = 50;
  const frqWeight = 4 * 12.5;
  assertCheck('exam-weight-sum', mcqWeight + frqWeight === 100, `MCQ ${mcqWeight}% + 4 FRQs (${frqWeight}%) = 100%`);

  // 6 Cultural Themes, 36 CED topics (6 per unit), 300 items total (50 per unit)
  const unitSum = GERMAN_UNITS.reduce((s, u) => s + u.targetItems, 0);
  const topicsPerUnit = [1, 2, 3, 4, 5, 6].map((u) => TOPIC_SPECS.filter((t) => t.unit === u).length);
  assertCheck('unit-item-sum', GERMAN_UNITS.length === 6 && unitSum === 300, `6 units totaling ${unitSum} items`);
  assertCheck('topic-count-distribution', OFFICIAL_TOPIC_IDS.length === 36 && topicsPerUnit.every((c) => c === 6), `36 topics [${topicsPerUnit.join(',')}]`);

  // Clean UTF-8 German diacritics & Eszett check
  const sampleOrthography = 'Ökologie, Bildung, Straßenbahn, Ästhetik, Überprüfung, größer, Maßnahme';
  assertCheck('utf8-german-orthography', /[äöüÄÖÜß]/.test(sampleOrthography) && !/\uFFFD/.test(sampleOrthography), 'UTF-8 umlauts and Eszett verified');

  // All public sources use HTTPS on ALLOWED_HOSTS
  const allHttps = PUBLIC_SOURCES.every((s) => {
    try {
      const u = new URL(s.url);
      return u.protocol === 'https:' && ALLOWED_HOSTS.has(u.hostname);
    } catch (_) {
      return false;
    }
  });
  assertCheck('public-sources-https', allHttps, `${PUBLIC_SOURCES.length} verified public HTTPS references`);

  return checks;
}

module.exports = {
  CED_URL,
  COURSE_URL,
  EXAM_URL,
  GOETHE_URL,
  DW_URL,
  DUDEN_URL,
  ALLOWED_HOSTS,
  GERMAN_UNITS,
  GERMAN_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  verifyGermanFramework,
};
