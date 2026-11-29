#!/usr/bin/env node
'use strict';

// Public AP Spanish Literature and Culture CED blueprint metadata:
// 8 Official Chronological Units, 36 Official Topics (topicsPerUnit: [3,4,5,4,5,5,5,5]),
// 6 Official Overarching Themes, 4 Literary Analysis Skills (SLIT1-SLIT4),
// and reputable public HTTPS source catalog.
// 100% original study framework; zero copyrighted College Board passages, questions, or rubrics.

const CED_URL = 'https://apcentral.collegeboard.org/media/pdf/ap-spanish-literature-and-culture-course-and-exam-description.pdf';
const COURSE_URL = 'https://apstudents.collegeboard.org/courses/ap-spanish-literature-and-culture';
const EXAM_URL = 'https://apcentral.collegeboard.org/courses/ap-spanish-literature-and-culture/exam';
const BVC_URL = 'https://www.cervantesvirtual.com/';
const CERVANTES_URL = 'https://cvc.cervantes.es/';
const RAE_URL = 'https://www.rae.es/';
const LOC_HISPANIC_URL = 'https://www.loc.gov/research-centers/hispanic/about-this-research-center/';

const ALLOWED_HOSTS = new Set([
  'apcentral.collegeboard.org',
  'apstudents.collegeboard.org',
  'www.cervantesvirtual.com',
  'cvc.cervantes.es',
  'www.rae.es',
  'www.loc.gov',
]);

const APSLIT_THEMES = [
  { id: 'LAS', label: 'Las sociedades en contacto', description: 'Asimilación y marginación, diversidad, divisiones socioeconómicas, imperialismo, nacionalismo y regionalismo.' },
  { id: 'GEN', label: 'La construcción del género', description: 'Machismo, relaciones sociales, sistema patriarcal, sexualidad, tradición y ruptura.' },
  { id: 'TIE', label: 'El tiempo y el espacio', description: 'Carpe diem y memento mori, individuo en su entorno, naturaleza y ambiente, relación entre tiempo y espacio, tiempo lineal y circular.' },
  { id: 'REL', label: 'Las relaciones interpersonales', description: 'Amistad y hostilidad, amor y desprecio, comunicación o falta de comunicación, relaciones familiares y de poder.' },
  { id: 'DUA', label: 'La dualidad del ser', description: 'Construcción de la realidad, espiritualidad y religión, imagen pública y privada, introspección y ser y creación literaria.' },
  { id: 'CRE', label: 'La creación literaria', description: 'Intertextualidad, literatura autoconsciente, proceso creativo y texto y sus contextos.' },
];

const APSLIT_SKILLS = [
  { id: 'SLIT1', label: 'Análisis literario: Analyze themes, narrative voice, character development, tone, and genre conventions across prose, poetry, and drama.' },
  { id: 'SLIT2', label: 'Contexto histórico y cultural: Connect literary texts to historical eras, ideological tensions, and aesthetic movements across the Hispanic world.' },
  { id: 'SLIT3', label: 'Recursos retóricos y versificación: Identify and interpret figurative language, rhetorical figures, poetic meter, scansion (sinalefa), and rhyme schemes.' },
  { id: 'SLIT4', label: 'Comparación intertextual y artística: Compare literary perspectives, motifs, and stylistic choices across works, historical periods, and visual art.' },
];

const APSLIT_UNITS = [
  {
    number: 1,
    id: 'la-epoca-medieval',
    label: 'Unit 1: La época medieval',
    shortLabel: 'Unit 1: La época medieval',
    examWeightRange: '8%-12%',
    weight: 0.10,
    topics: [
      '1.1 Contexto histórico y convivencia medieval',
      '1.2 Prosa didáctica medieval: El Conde Lucanor',
      '1.3 El romancero tradicional y la voz fronteriza',
    ],
    sectionMap: { '1.1': 0, '1.2': 1, '1.3': 2 },
  },
  {
    number: 2,
    id: 'el-siglo-xvi',
    label: 'Unit 2: El siglo XVI',
    shortLabel: 'Unit 2: El siglo XVI',
    examWeightRange: '10%-14%',
    weight: 0.12,
    topics: [
      '2.1 El Renacimiento español y el soneto petrarquista',
      '2.2 La novela picaresca y la sátira social',
      '2.3 Crónicas de la conquista y el encuentro de mundos',
      '2.4 Perspectivas indígenas y discurso imperial del siglo XVI',
    ],
    sectionMap: { '2.1': 0, '2.2': 1, '2.3': 2, '2.4': 2 },
  },
  {
    number: 3,
    id: 'el-siglo-xvii',
    label: 'Unit 3: El siglo XVII',
    shortLabel: 'Unit 3: El siglo XVII',
    examWeightRange: '12%-16%',
    weight: 0.14,
    topics: [
      '3.1 El Barroco: culteranismo y conceptismo',
      '3.2 La novela moderna y la metaficción: Don Quijote',
      '3.3 El teatro del Siglo de Oro y el código del honor',
      '3.4 El Barroco americano y la voz intelectual femenina',
      '3.5 Desengaño, fugacidad del tiempo y retórica barroca',
    ],
    sectionMap: { '3.1': 0, '3.2': 1, '3.3': 1, '3.4': 2, '3.5': 0 },
  },
  {
    number: 4,
    id: 'romanticismo-realismo-naturalismo',
    label: 'Unit 4: La literatura romántica, realista y naturalista',
    shortLabel: 'Unit 4: Romanticismo, Realismo y Naturalismo',
    examWeightRange: '10%-14%',
    weight: 0.12,
    topics: [
      '4.1 Poesía romántica: naturaleza, libertad y exilio',
      '4.2 Realismo social y psicología narrativa',
      '4.3 Naturalismo, determinismo y denuncia obrera',
      '4.4 Ensayo político e identidad continental en el siglo XIX',
    ],
    sectionMap: { '4.1': 0, '4.2': 1, '4.3': 1, '4.4': 2 },
  },
  {
    number: 5,
    id: 'generacion-del-98-y-modernismo',
    label: 'Unit 5: La Generación del 98 y el Modernismo',
    shortLabel: 'Unit 5: Generación del 98 y Modernismo',
    examWeightRange: '11%-15%',
    weight: 0.13,
    topics: [
      '5.1 El Modernismo hispanoamericano: estética, símbolo y crítica',
      '5.2 La Generación del 98 y la crisis existencial española',
      '5.3 Paisaje, memoria y reflexión filosófica',
      '5.4 Narrativa modernista y psicología de lo insólito',
      '5.5 Tensión entre esteticismo, identidad hispana y modernidad',
    ],
    sectionMap: { '5.1': 0, '5.2': 1, '5.3': 1, '5.4': 2, '5.5': 0 },
  },
  {
    number: 6,
    id: 'teatro-y-poesia-del-siglo-xx',
    label: 'Unit 6: Teatro y poesía del siglo XX',
    shortLabel: 'Unit 6: Teatro y poesía del siglo XX',
    examWeightRange: '11%-15%',
    weight: 0.13,
    topics: [
      '6.1 Tragedia rural, represión y simbolismo teatral',
      '6.2 Teatro del absurdo y crítica al poder en Hispanoamérica',
      '6.3 Poesía vanguardista, amor y denuncia social',
      '6.4 Voz poética femenina, autonomía e identidad',
      '6.5 Verso libre, imágenes sensoriales y escenografía dramática',
    ],
    sectionMap: { '6.1': 0, '6.2': 0, '6.3': 1, '6.4': 2, '6.5': 1 },
  },
  {
    number: 7,
    id: 'el-boom-latinoamericano',
    label: 'Unit 7: El Boom latinoamericano',
    shortLabel: 'Unit 7: El Boom latinoamericano',
    examWeightRange: '11%-15%',
    weight: 0.13,
    topics: [
      '7.1 Ficción metafísica, laberintos y tiempo circular',
      '7.2 Lo fantástico urbano y la ambigüedad narrativa',
      '7.3 Realismo mágico, mitología rural y denuncia',
      '7.4 Memoria política, violencia y voces marginadas',
      '7.5 Técnicas del Boom: narrador no fiable, fragmentación e intertextualidad',
    ],
    sectionMap: { '7.1': 0, '7.2': 0, '7.3': 1, '7.4': 2, '7.5': 2 },
  },
  {
    number: 8,
    id: 'escritores-contemporaneos-eeuu-espana',
    label: 'Unit 8: Escritores contemporáneos de Estados Unidos y España',
    shortLabel: 'Unit 8: Escritores contemporáneos (EE. UU. y España)',
    examWeightRange: '11%-15%',
    weight: 0.13,
    topics: [
      '8.1 Narrativa chicana y migración laboral',
      '8.2 Identidad fronteriza, memoria e infancia bicultural',
      '8.3 Posmodernismo, género y crítica social en España',
      '8.4 Memoria íntima y estética narrativa contemporánea',
      '8.5 Diálogo intertextual transatlántico contemporáneo',
    ],
    sectionMap: { '8.1': 0, '8.2': 0, '8.3': 1, '8.4': 1, '8.5': 2 },
  },
];

const OFFICIAL_TOPIC_IDS = APSLIT_UNITS.flatMap((u) => u.topics.map((t) => t.split(' ')[0]));

const APSLIT_SOURCE_CATALOG = [
  {
    id: 'src-cb-spanlit-ced',
    title: 'AP Spanish Literature and Culture Course and Exam Description (CED)',
    organization: 'College Board',
    credibility: 'Official public curriculum framework specifying the 8 chronological units, 6 themes, literary terms, and exam format.',
    url: CED_URL,
  },
  {
    id: 'src-cb-spanlit-course',
    title: 'AP Spanish Literature and Culture Course Overview',
    organization: 'College Board',
    credibility: 'Official public course overview outlining literary analysis, contextualization, and intertextual comparison goals.',
    url: COURSE_URL,
  },
  {
    id: 'src-cb-spanlit-exam',
    title: 'AP Spanish Literature and Culture Exam Information',
    organization: 'College Board',
    credibility: 'Official public exam format description covering 65 interpretive MCQs and the 4 free-response literary analysis essays.',
    url: EXAM_URL,
  },
  {
    id: 'src-bvc-archive',
    title: 'Biblioteca Virtual Miguel de Cervantes — Archivo Literario Hispánico',
    organization: 'Fundación Biblioteca Virtual Miguel de Cervantes',
    credibility: 'Premier public digital library providing scholarly editions and historical context for classic Hispanic prose, poetry, and drama.',
    url: BVC_URL,
  },
  {
    id: 'src-cervantes-cvc',
    title: 'Centro Virtual Cervantes — Estudios Literarios y Retórica',
    organization: 'Instituto Cervantes',
    credibility: 'Public international cultural institution offering critical essays on Spanish literary movements, versification, and authors.',
    url: CERVANTES_URL,
  },
  {
    id: 'src-rae-portal',
    title: 'Real Academia Española (RAE) — Diccionario y Normativa Filológica',
    organization: 'Real Academia Española',
    credibility: 'Public pan-Hispanic linguistic authority documenting historical Spanish lexicon, poetic terminology, and grammatical usage.',
    url: RAE_URL,
  },
  {
    id: 'src-loc-hispanic',
    title: 'Library of Congress Hispanic Reading Room',
    organization: 'Library of Congress',
    credibility: 'Public federal research archive housing literary recordings, manuscripts, and historical references across the Hispanic world.',
    url: LOC_HISPANIC_URL,
  },
];

const SECTION_HEADINGS_BY_UNIT = {
  1: [
    'Convivencia medieval, Reconquista y sociedades en contacto (Topic 1.1)',
    'Prosa didáctica y estructura enmarcada: El Conde Lucanor (Topic 1.2)',
    'Romancero tradicional, métrica octosílaba y voz fronteriza (Topic 1.3)',
  ],
  2: [
    'Renacimiento español, soneto endecasílabo y carpe diem (Topic 2.1)',
    'Novela picaresca, antihéroe y sátira social: Lazarillo de Tormes (Topic 2.2)',
    'Crónicas de Indias, visión de los vencidos y choque imperial (Topics 2.3-2.4)',
  ],
  3: [
    'Estética barroca: culteranismo, conceptismo y desengaño (Topics 3.1, 3.5)',
    'Metaficción en Don Quijote y drama del Siglo de Oro (Topics 3.2-3.3)',
    'Barroco americano y crítica de género en Sor Juana Inés de la Cruz (Topic 3.4)',
  ],
  4: [
    'Romanticismo hispánico: subjetividad, naturaleza y exilio (Topic 4.1)',
    'Realismo social, psicología y determinismo naturalista (Topics 4.2-4.3)',
    'Ensayo decimonónico e identidad americana en José Martí (Topic 4.4)',
  ],
  5: [
    'Modernismo hispanoamericano: simbolismo, música verbal y crítica (Topics 5.1, 5.5)',
    'Generación del 98: crisis existencial, nivola y paisaje castellano (Topics 5.2-5.3)',
    'Narrativa modernista y naturaleza implacable en Horacio Quiroga (Topic 5.4)',
  ],
  6: [
    'Tragedia rural simbólica y teatro hispanoamericano del absurdo (Topics 6.1-6.2)',
    'Vanguardia, verso libre y poesía social del siglo XX (Topics 6.3, 6.5)',
    'Voz poética femenina, cuerpo y autonomía en el siglo XX (Topic 6.4)',
  ],
  7: [
    'Borges, Cortázar y Fuentes: laberintos, tiempo circular y lo fantástico (Topics 7.1-7.2)',
    'Realismo mágico y oralidad rural en García Márquez y Rulfo (Topic 7.3)',
    'Memoria política, voces femeninas y técnicas del Boom (Topics 7.4-7.5)',
  ],
  8: [
    'Literatura chicana, migración laboral e infancia bicultural (Topics 8.1-8.2)',
    'Posmodernismo, género y memoria íntima en la España contemporánea (Topics 8.3-8.4)',
    'Diálogo intertextual transatlántico y comparaciones contemporáneas (Topic 8.5)',
  ],
};

const sectionMetaByTopic = new Map();
APSLIT_UNITS.forEach((unit) => {
  const chapterId = `ap-slit-ch-${String(unit.number).padStart(2, '0')}`;
  Object.entries(unit.sectionMap).forEach(([topicId, secIdx]) => {
    sectionMetaByTopic.set(topicId, {
      chapterId,
      sectionId: `${chapterId}-section-${String(secIdx + 1).padStart(2, '0')}`,
      sectionLabel: SECTION_HEADINGS_BY_UNIT[unit.number][secIdx],
    });
  });
});

function unitReferences(unitNumber) {
  const base = [CED_URL, COURSE_URL, EXAM_URL, BVC_URL];
  if (unitNumber <= 4) return base.concat([CERVANTES_URL, RAE_URL]);
  return base.concat([CERVANTES_URL, LOC_HISPANIC_URL]);
}

function sourceDetailsForUnit(unitNumber) {
  const allowed = new Set(unitReferences(unitNumber));
  return APSLIT_SOURCE_CATALOG.filter((s) => allowed.has(s.url)).map((s) => ({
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
  BVC_URL,
  CERVANTES_URL,
  RAE_URL,
  LOC_HISPANIC_URL,
  ALLOWED_HOSTS,
  APSLIT_THEMES,
  APSLIT_SKILLS,
  APSLIT_UNITS,
  OFFICIAL_TOPIC_IDS,
  APSLIT_SOURCE_CATALOG,
  sectionMetaByTopic,
  unitReferences,
  sourceDetailsForUnit,
};
