#!/usr/bin/env node
'use strict';

// Public AP Art History CED blueprint metadata:
// 10 Official Content Areas / Units (30,000 BCE - Present), 39 Official Topics (1.1-10.4),
// 5 Big Ideas (CUL, INT, MPT, PAA, THR), 8 Art Historical Thinking Skills (APAHS1-APAHS8),
// and reputable public HTTPS source catalog.
// 100% original study framework; zero copyrighted College Board images, questions, or rubrics.

const CED_URL = 'https://apcentral.collegeboard.org/media/pdf/ap-art-history-course-and-exam-description.pdf';
const COURSE_URL = 'https://apstudents.collegeboard.org/courses/ap-art-history';
const EXAM_URL = 'https://apcentral.collegeboard.org/courses/ap-art-history/exam';
const NGA_URL = 'https://www.nga.gov/';
const MET_TOAH_URL = 'https://www.metmuseum.org/toah';
const SMITHSONIAN_ART_URL = 'https://www.si.edu/explore/art';
const UNESCO_URL = 'https://whc.unesco.org/en/list/';

const ALLOWED_HOSTS = new Set([
  'apcentral.collegeboard.org',
  'apstudents.collegeboard.org',
  'www.nga.gov',
  'www.metmuseum.org',
  'www.si.edu',
  'whc.unesco.org',
]);

const APAH_THEMES = [
  { id: 'CUL', label: 'Culture', description: 'Cultural practices, belief systems, patronage, and physical settings shape artistic form, content, and function across global traditions.' },
  { id: 'INT', label: 'Interactions with Other Cultures', description: 'Trade, migration, conquest, pilgrimage, and diplomacy foster artistic exchange, hybridity, and stylistic transformation within and across regions.' },
  { id: 'MPT', label: 'Materials, Processes, and Techniques', description: 'Available natural and engineered materials, workshop techniques, and structural innovations govern how artworks and architecture are built and experienced.' },
  { id: 'PAA', label: 'Purpose and Audience', description: 'Artworks and monuments communicate political authority, sacred devotion, social identity, or critique tailored to specific patrons and viewers.' },
  { id: 'THR', label: 'Theories and Interpretations of Art', description: 'Archaeological discovery, conservation science, and evolving critical frameworks continuously reshape scholarly interpretations of artworks over time.' },
];

const APAH_SKILLS = [
  { id: 'APAHS1', label: 'Visual Analysis: Analyze visual elements of works of art including form, style, materials, and techniques.' },
  { id: 'APAHS2', label: 'Contextual Analysis: Analyze contextual elements of a work of art and connect context to visual form and content.' },
  { id: 'APAHS3', label: 'Comparison of Works of Art: Compare two or more works of art across form, function, content, and cultural context.' },
  { id: 'APAHS4', label: 'Artistic Traditions: Analyze relationships between a work of art and a related artistic tradition, style, or practice.' },
  { id: 'APAHS5', label: 'Visual Analysis of Unknown Works: Analyze visual elements of an unfamiliar or unattributed work of art.' },
  { id: 'APAHS6', label: 'Attribution of Unknown Works: Attribute an unfamiliar work of art to an artist, culture, style, or object type using visual evidence.' },
  { id: 'APAHS7', label: 'Art Historical Interpretations: Analyze competing or evolving scholarly interpretations of works of art.' },
  { id: 'APAHS8', label: 'Argumentation: Develop and defend art historical arguments supported by specific visual and contextual evidence.' },
];

const APAH_UNITS = [
  {
    number: 1,
    id: 'global-prehistory',
    label: 'Unit 1: Global Prehistory, 30,000-500 BCE',
    shortLabel: 'Unit 1: Global Prehistory',
    examWeightRange: '4%',
    weight: 0.04,
    topics: [
      '1.1 Cultural Influences on Prehistoric Art',
      '1.2 Materials, Processes, and Techniques in Prehistoric Art',
      '1.3 Theories and Interpretations of Prehistoric Art',
    ],
    sectionMap: { '1.1': 0, '1.2': 1, '1.3': 2 },
  },
  {
    number: 2,
    id: 'ancient-mediterranean',
    label: 'Unit 2: Ancient Mediterranean, 3500 BCE-300 CE',
    shortLabel: 'Unit 2: Ancient Mediterranean',
    examWeightRange: '15%',
    weight: 0.15,
    topics: [
      '2.1 Cultural Contexts of Ancient Mediterranean Art',
      '2.2 Interactions Within and Across Cultures in Ancient Mediterranean Art',
      '2.3 Purpose and Audience in Ancient Mediterranean Art',
      '2.4 Theories and Interpretations of Ancient Mediterranean Art',
    ],
    sectionMap: { '2.1': 0, '2.2': 1, '2.3': 1, '2.4': 2 },
  },
  {
    number: 3,
    id: 'early-europe-and-colonial-americas',
    label: 'Unit 3: Early Europe and Colonial Americas, 200-1750 CE',
    shortLabel: 'Unit 3: Early Europe & Colonial Americas',
    examWeightRange: '21%',
    weight: 0.21,
    topics: [
      '3.1 Cultural Contexts of Early European and Colonial American Art',
      '3.2 Interactions Within and Across Cultures in Early European and Colonial American Art',
      '3.3 Materials, Processes, and Techniques in Early European and Colonial American Art',
      '3.4 Purpose and Audience in Early European and Colonial American Art',
      '3.5 Theories and Interpretations of Early European and Colonial American Art',
    ],
    sectionMap: { '3.1': 0, '3.3': 0, '3.2': 1, '3.4': 1, '3.5': 2 },
  },
  {
    number: 4,
    id: 'later-europe-and-americas',
    label: 'Unit 4: Later Europe and Americas, 1750-1980 CE',
    shortLabel: 'Unit 4: Later Europe & Americas',
    examWeightRange: '21%',
    weight: 0.21,
    topics: [
      '4.1 Interactions Within and Across Cultures in Later European and American Art',
      '4.2 Purpose and Audience in Later European and American Art',
      '4.3 Materials, Processes, and Techniques in Later European and American Art',
      '4.4 Theories and Interpretations of Later European and American Art',
    ],
    sectionMap: { '4.1': 0, '4.2': 1, '4.3': 1, '4.4': 2 },
  },
  {
    number: 5,
    id: 'indigenous-americas',
    label: 'Unit 5: Indigenous Americas, 1000 BCE-1980 CE',
    shortLabel: 'Unit 5: Indigenous Americas',
    examWeightRange: '6%',
    weight: 0.06,
    topics: [
      '5.1 Interactions Within and Across Cultures in Indigenous American Art',
      '5.2 Materials, Processes, and Techniques in Indigenous American Art',
      '5.3 Purpose and Audience in Indigenous American Art',
      '5.4 Theories and Interpretations of Indigenous American Art',
    ],
    sectionMap: { '5.1': 0, '5.2': 0, '5.3': 1, '5.4': 2 },
  },
  {
    number: 6,
    id: 'africa',
    label: 'Unit 6: Africa, 1100-1980 CE',
    shortLabel: 'Unit 6: Africa',
    examWeightRange: '6%',
    weight: 0.06,
    topics: [
      '6.1 Cultural Contexts of African Art',
      '6.2 Purpose and Audience in African Art',
      '6.3 Theories and Interpretations of African Art',
      '6.4 Interactions Within and Across Cultures in African Art',
    ],
    sectionMap: { '6.1': 0, '6.2': 1, '6.4': 1, '6.3': 2 },
  },
  {
    number: 7,
    id: 'west-and-central-asia',
    label: 'Unit 7: West and Central Asia, 500 BCE-1980 CE',
    shortLabel: 'Unit 7: West & Central Asia',
    examWeightRange: '4%',
    weight: 0.04,
    topics: [
      '7.1 Materials, Processes, and Techniques in West and Central Asian Art',
      '7.2 Purpose and Audience in West and Central Asian Art',
      '7.3 Interactions Within and Across Cultures in West and Central Asian Art',
    ],
    sectionMap: { '7.1': 0, '7.2': 1, '7.3': 2 },
  },
  {
    number: 8,
    id: 'south-east-and-southeast-asia',
    label: 'Unit 8: South, East, and Southeast Asia, 300 BCE-1980 CE',
    shortLabel: 'Unit 8: South, East & SE Asia',
    examWeightRange: '8%',
    weight: 0.08,
    topics: [
      '8.1 Materials, Processes, and Techniques in South, East, and Southeast Asian Art',
      '8.2 Purpose and Audience in South, East, and Southeast Asian Art',
      '8.3 Interactions Within and Across Cultures in South, East, and Southeast Asian Art',
      '8.4 Theories and Interpretations of South, East, and Southeast Asian Art',
    ],
    sectionMap: { '8.1': 0, '8.2': 1, '8.3': 1, '8.4': 2 },
  },
  {
    number: 9,
    id: 'the-pacific',
    label: 'Unit 9: The Pacific, 700-1980 CE',
    shortLabel: 'Unit 9: The Pacific',
    examWeightRange: '4%',
    weight: 0.04,
    topics: [
      '9.1 Materials, Processes, and Techniques in Pacific Art',
      '9.2 Interactions Within and Across Cultures in Pacific Art',
      '9.3 Theories and Interpretations of Pacific Art',
      '9.4 Purpose and Audience in Pacific Art',
    ],
    sectionMap: { '9.1': 0, '9.2': 1, '9.4': 1, '9.3': 2 },
  },
  {
    number: 10,
    id: 'global-contemporary',
    label: 'Unit 10: Global Contemporary, 1980 CE-Present',
    shortLabel: 'Unit 10: Global Contemporary',
    examWeightRange: '11%',
    weight: 0.11,
    topics: [
      '10.1 Materials, Processes, and Techniques in Global Contemporary Art',
      '10.2 Purpose and Audience in Global Contemporary Art',
      '10.3 Interactions Within and Across Cultures in Global Contemporary Art',
      '10.4 Theories and Interpretations of Global Contemporary Art',
    ],
    sectionMap: { '10.1': 0, '10.2': 1, '10.3': 1, '10.4': 2 },
  },
];

const OFFICIAL_TOPIC_IDS = APAH_UNITS.flatMap((u) => u.topics.map((t) => t.split(' ')[0]));

const APAH_SOURCE_CATALOG = [
  {
    id: 'cb-apah-ced',
    title: 'AP Art History Course and Exam Description (Public CED)',
    organization: 'College Board',
    url: CED_URL,
    credibility: 'Official public course framework defining the 10 content areas, 39 topics, 5 big ideas, 8 art historical thinking skills, and 6 FRQ task types.',
  },
  {
    id: 'cb-apah-course',
    title: 'AP Art History Course Overview',
    organization: 'College Board',
    url: COURSE_URL,
    credibility: 'Official public College Board course overview summarizing content areas, global scope, and prerequisite guidance.',
  },
  {
    id: 'cb-apah-exam',
    title: 'AP Art History Exam Information',
    organization: 'College Board',
    url: EXAM_URL,
    credibility: 'Official public exam structure detailing Section I (80 multiple-choice questions) and Section II (6 free-response questions).',
  },
  {
    id: 'met-toah',
    title: 'Heilbrunn Timeline of Art History',
    organization: 'The Metropolitan Museum of Art',
    url: MET_TOAH_URL,
    credibility: 'Peer-curated encyclopedic museum essays and chronologies authored by curatorial specialists covering global art history across all ten content areas.',
  },
  {
    id: 'nga-collections',
    title: 'National Gallery of Art Collections and Learning Resources',
    organization: 'National Gallery of Art',
    url: NGA_URL,
    credibility: 'Public U.S. national art museum providing scholarly catalog entries, technical conservation studies, and essays on European, American, and modern art.',
  },
  {
    id: 'smithsonian-art',
    title: 'Smithsonian Art and Design Archives',
    organization: 'Smithsonian Institution',
    url: SMITHSONIAN_ART_URL,
    credibility: 'Public national museum network including Asian, African, Indigenous American, and contemporary art curatorial research resources.',
  },
  {
    id: 'unesco-whc',
    title: 'UNESCO World Heritage List',
    organization: 'UNESCO World Heritage Centre',
    url: UNESCO_URL,
    credibility: 'Authoritative international heritage documentation covering architectural monuments, archaeological sites, and conservation context worldwide.',
  },
];

const SECTION_HEADINGS_BY_UNIT = {
  1: [
    'Paleolithic Ritual, Mobility, and Neolithic Settlement',
    'Pigments, Megaliths, Ceramics, and Jade Carving',
    'Archaeological Evidence and Prehistoric Interpretations',
  ],
  2: [
    'Ancient Near Eastern and Egyptian Monumentality',
    'Greek Classical Orders, Etruscan Funerary Art, and Roman Engineering',
    'Cultural Exchange, Imperial Ideology, and Archaeological Context',
  ],
  3: [
    'Late Antique, Byzantine, Islamic Iberia, and Medieval Architecture',
    'Renaissance Humanism, Reformation, Baroque Drama, and Colonial Hybridity',
    'Materials, Patronage, and Evolving Early Modern Interpretations',
  ],
  4: [
    'Enlightenment Neoclassicism, Romanticism, Photography, and Modernist Exchange',
    'Industrial Architecture, Avant-Garde Movements, and Public Patronage',
    'Critical Theory, Postwar Abstraction, Earthworks, and Feminism',
  ],
  5: [
    'Mesoamerican Cosmology, Andean Masonry, and Textile Mastery',
    'North American Ceremonial Earthworks, Regalia, and Sacred Landscapes',
    'Colonial Encounters, Continuity, and Indigenous Curatorial Voices',
  ],
  6: [
    'Royal Courts, Stone Enclosures, and Memory Systems in Africa',
    'Masquerade Performance, Leadership Regalia, and Spiritual Agency',
    'Museum Provenance, Repatriation Debates, and Living Traditions',
  ],
  7: [
    'Sacred Architecture, Calligraphy, Tilework, and Textile Arts',
    'Buddhist, Islamic, and Courtly Patronage Across Trade Routes',
    'Silk Road Synthesis and Conservation of Threatened Heritage',
  ],
  8: [
    'Stupas, Hindu Temples, Scroll Painting, and Ceramic Innovation',
    'Courtly Elegance, Zen Aesthetics, Ukiyo-e Prints, and Pilgrimage Sites',
    'Trans-Asian Artistic Transmission and Modern Historiography',
  ],
  9: [
    'Navigation Charts, Barkcloth, Featherwork, and Megalithic Platforms',
    'Mana, Tapu, Ancestral Performance, and Oceanic Voyaging Networks',
    'Colonial Collection Histories and Pacific Cultural Resurgence',
  ],
  10: [
    'Installation, New Media, Deconstructivist Architecture, and Found Objects',
    'Identity, Diaspora, Memory, and Social Critique in Global Contemporary Art',
    'Global Biennials, Institutional Critique, and Participatory Spectatorship',
  ],
};

const sectionMetaByTopic = new Map();
for (const unit of APAH_UNITS) {
  const chId = `ap-ah-ch-${String(unit.number).padStart(2, '0')}`;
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
  if (unitNumber === 1 || unitNumber === 2 || unitNumber === 7) {
    return [CED_URL, MET_TOAH_URL, UNESCO_URL, SMITHSONIAN_ART_URL];
  }
  if (unitNumber === 3 || unitNumber === 4) {
    return [CED_URL, NGA_URL, MET_TOAH_URL, UNESCO_URL];
  }
  if (unitNumber === 5 || unitNumber === 6 || unitNumber === 8 || unitNumber === 9) {
    return [CED_URL, MET_TOAH_URL, SMITHSONIAN_ART_URL, UNESCO_URL];
  }
  return [CED_URL, NGA_URL, SMITHSONIAN_ART_URL, MET_TOAH_URL];
}

function sourceDetailsForUnit(unitNumber) {
  const urls = new Set(unitReferences(unitNumber));
  return APAH_SOURCE_CATALOG.filter((src) => urls.has(src.url)).slice(0, 3);
}

module.exports = {
  CED_URL,
  COURSE_URL,
  EXAM_URL,
  NGA_URL,
  MET_TOAH_URL,
  SMITHSONIAN_ART_URL,
  UNESCO_URL,
  ALLOWED_HOSTS,
  APAH_THEMES,
  APAH_SKILLS,
  APAH_UNITS,
  OFFICIAL_TOPIC_IDS,
  APAH_SOURCE_CATALOG,
  SECTION_HEADINGS_BY_UNIT,
  sectionMetaByTopic,
  unitReferences,
  sourceDetailsForUnit,
};
