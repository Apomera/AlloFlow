#!/usr/bin/env node
'use strict';

// Public AP 2-D Art and Design CED blueprint metadata:
// 5 Structured Studio & Portfolio Inquiry Units, 25 Official-Aligned Topics (1.1-5.5, 5 per unit),
// 4 AP 2-D Art and Design Skills (ART2D1-ART2D4), and reputable public HTTPS source catalog.
// 100% original studio study framework; zero copyrighted College Board artworks, questions, or rubrics.

const CED_URL = 'https://apcentral.collegeboard.org/media/pdf/ap-art-and-design-course-and-exam-description.pdf';
const COURSE_URL = 'https://apstudents.collegeboard.org/courses/ap-2-d-art-and-design';
const PORTFOLIO_URL = 'https://apcentral.collegeboard.org/courses/ap-2-d-art-and-design/portfolio';
const NGA_ELEMENTS_URL = 'https://www.nga.gov/learn/teachers/lessons-activities/elements-of-art.html';
const GETTY_FORMAL_URL = 'https://www.getty.edu/education/teachers/building_lessons/formal_analysis.html';
const SMITHSONIAN_URL = 'https://www.si.edu/';
const COPYRIGHT_FAIR_USE_URL = 'https://www.copyright.gov/fair-use/';

const ALLOWED_HOSTS = new Set([
  'apcentral.collegeboard.org',
  'apstudents.collegeboard.org',
  'www.nga.gov',
  'www.getty.edu',
  'www.si.edu',
  'www.copyright.gov',
]);

const AP2D_BIG_IDEAS = [
  { id: 'INQ', label: 'Investigate Materials, Processes, and Ideas', description: 'Formulate open-ended artistic inquiries that evolve through visual research, documentation, and deliberate studio decisions.' },
  { id: 'MAK', label: 'Make Art and Design Through Practice, Experimentation, and Revision', description: 'Apply 2-D elements and principles iteratively, testing technical craft, composition, color, and surface to strengthen meaning.' },
  { id: 'PRE', label: 'Present and Synthesize 2-D Visual Solutions', description: 'Curate cohesive Sustained Investigation sequences and Selected Works supported by concise, evidence-based written commentary.' },
];

const AP2D_SKILLS = [
  { id: 'ART2D1', label: 'Inquiry & Sustained Investigation Design: Formulate researchable guiding questions, plan iterative series, and document studio process.' },
  { id: 'ART2D2', label: '2-D Visual Analysis & Design Principles: Evaluate figure-ground, balance, hierarchy, rhythm, gestalt, color, and value systems.' },
  { id: 'ART2D3', label: 'Material, Process & Technical Craft Decisions: Select and refine graphic, photographic, printmaking, collage, and mixed-media techniques.' },
  { id: 'ART2D4', label: 'Critique, Revision & Portfolio Synthesis: Align materials, processes, and ideas across Selected Works, critiques, and written evidence.' },
];

const AP2D_UNITS = [
  {
    number: 1,
    id: 'sustained-investigation-inquiry-process',
    label: 'Unit 1: Sustained Investigation — Inquiry, Guiding Questions & Process Documentation',
    shortLabel: 'Unit 1: Sustained Investigation & Inquiry',
    examWeightRange: '60% Portfolio Section',
    weight: 0.20,
    topics: [
      '1.1 Sustained Investigation Purpose and Guiding Questions',
      '1.2 Portfolio Structure: 15 Digital Images and Process Documentation',
      '1.3 Written Evidence Strategy Within the 1,200-Character Limit',
      '1.4 Iterative Ideation, Sketchbooks, and Thumbnail Research',
      '1.5 Visual Cohesion Versus Repetitive Formula in a Series',
    ],
    sectionMap: { '1.1': 0, '1.2': 1, '1.3': 1, '1.4': 2, '1.5': 3 },
  },
  {
    number: 2,
    id: 'two-d-elements-principles-composition',
    label: 'Unit 2: 2-D Design Elements & Principles — Composition, Hierarchy & Visual Flow',
    shortLabel: 'Unit 2: 2-D Elements & Composition',
    examWeightRange: 'Core 2-D Design Skills',
    weight: 0.20,
    topics: [
      '2.1 Figure-Ground Relationships and Positive-Negative Space',
      '2.2 Balance: Symmetrical, Asymmetrical, and Radial Systems',
      '2.3 Visual Hierarchy, Focal Point, and Directional Eye Flow',
      '2.4 Rhythm, Pattern, Repetition, and Controlled Variation',
      '2.5 Gestalt Principles, Scale, Proportion, and Framing Grids',
    ],
    sectionMap: { '2.1': 0, '2.2': 1, '2.3': 2, '2.4': 2, '2.5': 3 },
  },
  {
    number: 3,
    id: 'color-theory-light-value-systems',
    label: 'Unit 3: Color Theory, Light, Value & Atmospheric Systems',
    shortLabel: 'Unit 3: Color Theory, Light & Value',
    examWeightRange: 'Core 2-D Design Skills',
    weight: 0.20,
    topics: [
      '3.1 Hue, Saturation (Chroma), and Value Structure',
      '3.2 Color Harmonies: Complementary, Analogous, Triadic, and Split',
      '3.3 Simultaneous Contrast, Color Temperature, and Optical Vibration',
      '3.4 Tonal Key, Value Planning, and Spatial Depth',
      '3.5 Additive RGB Versus Subtractive CMYK Color and Print Fidelity',
    ],
    sectionMap: { '3.1': 0, '3.2': 1, '3.3': 1, '3.4': 2, '3.5': 3 },
  },
  {
    number: 4,
    id: 'two-d-media-processes-digital-photo',
    label: 'Unit 4: 2-D Media, Processes & Digital/Photographic Craft',
    shortLabel: 'Unit 4: 2-D Media, Photo & Digital Craft',
    examWeightRange: 'Materials & Processes',
    weight: 0.20,
    topics: [
      '4.1 Graphic Design, Grid Systems, and Typographic Hierarchy',
      '4.2 Photography: Framing, Aperture, Shutter Speed, and Lighting',
      '4.3 Printmaking (Relief, Intaglio, Screenprint) and Collage Layering',
      '4.4 Mixed Media, Surface Supports, and Archival Studio Craft',
      '4.5 Originality, Reference Transformation, and Copyright Ethics',
    ],
    sectionMap: { '4.1': 0, '4.2': 1, '4.3': 2, '4.4': 2, '4.5': 3 },
  },
  {
    number: 5,
    id: 'practice-revision-selected-works',
    label: 'Unit 5: Practice, Experimentation, Revision & Selected Works Curation',
    shortLabel: 'Unit 5: Revision & Selected Works',
    examWeightRange: '40% Portfolio Section',
    weight: 0.20,
    topics: [
      '5.1 Selected Works Requirements: 5 Works and Citation Details',
      '5.2 Synthesis of Materials, Processes, and Ideas (MPI)',
      '5.3 Structured Studio Critique and Actionable Revision',
      '5.4 Portfolio Evaluation Criteria: Inquiry, Iteration, and 2-D Craft',
      '5.5 Concise Written Commentary and Digital Documentation Quality',
    ],
    sectionMap: { '5.1': 0, '5.2': 1, '5.3': 2, '5.4': 2, '5.5': 3 },
  },
];

const OFFICIAL_TOPIC_IDS = AP2D_UNITS.flatMap((u) => u.topics.map((t) => t.split(' ')[0]));

const AP2D_SOURCE_CATALOG = [
  {
    id: 'src-cb-art-design-ced',
    title: 'AP Art and Design Course and Exam Description (CED)',
    organization: 'College Board',
    credibility: 'Official public curriculum framework outlining Sustained Investigation, Selected Works, 2-D design skills, and ethical guidelines.',
    url: CED_URL,
  },
  {
    id: 'src-cb-2d-course',
    title: 'AP 2-D Art and Design Course Overview',
    organization: 'College Board',
    credibility: 'Official public course overview detailing 2-D design inquiry, iterative studio practice, and portfolio communication goals.',
    url: COURSE_URL,
  },
  {
    id: 'src-cb-2d-portfolio',
    title: 'AP 2-D Art and Design Portfolio Exam Overview',
    organization: 'College Board',
    credibility: 'Official public portfolio overview summarizing the 15-image Sustained Investigation (60%) and 5 Selected Works (40%) sections.',
    url: PORTFOLIO_URL,
  },
  {
    id: 'src-nga-elements',
    title: 'Elements of Art and Principles of Design — Teacher Resource',
    organization: 'National Gallery of Art',
    credibility: 'Public national museum educational guide defining visual elements, composition, balance, rhythm, and contrast in 2-D works.',
    url: NGA_ELEMENTS_URL,
  },
  {
    id: 'src-getty-formal',
    title: 'Formal Visual Analysis Teaching Guide',
    organization: 'J. Paul Getty Museum',
    credibility: 'Public museum curriculum resource explaining line, shape, color, value, space, and compositional analysis for studio learners.',
    url: GETTY_FORMAL_URL,
  },
  {
    id: 'src-smithsonian',
    title: 'Smithsonian Institution — Design, Photography, and Visual Arts Collections',
    organization: 'Smithsonian Institution',
    credibility: 'Public national research and museum network documenting graphic design, photography, printmaking, and visual culture.',
    url: SMITHSONIAN_URL,
  },
  {
    id: 'src-us-copyright-fair-use',
    title: 'U.S. Copyright Office Fair Use Index and Guidelines',
    organization: 'U.S. Copyright Office',
    credibility: 'Official federal reference clarifying copyright, transformative use, plagiarism boundaries, and ethical attribution in visual art.',
    url: COPYRIGHT_FAIR_USE_URL,
  },
];

const SECTION_HEADINGS_BY_UNIT = {
  1: [
    'Framing Open-Ended Guiding Questions for Sustained Investigation (Topic 1.1)',
    'Structuring 15 Digital Images and Written Evidence <= 1,200 Characters (Topics 1.2-1.3)',
    'Iterative Sketchbook Research, Thumbnails, and Process Evidence (Topic 1.4)',
    'Building Conceptual Cohesion Without Repetitive Formula (Topic 1.5)',
  ],
  2: [
    'Figure-Ground Dynamics and Positive-Negative Space (Topic 2.1)',
    'Symmetrical, Asymmetrical, and Radial Balance Systems (Topic 2.2)',
    'Visual Hierarchy, Focal Points, Rhythm, and Directional Flow (Topics 2.3-2.4)',
    'Gestalt Grouping, Proportion, Scale, and Compositional Grids (Topic 2.5)',
  ],
  3: [
    'Hue, Saturation (Chroma), and Value Relationships (Topic 3.1)',
    'Color Harmonies, Simultaneous Contrast, and Temperature (Topics 3.2-3.3)',
    'Tonal Key, Value Planning, and Atmospheric Depth (Topic 3.4)',
    'Additive RGB, Subtractive CMYK, and Color Management for Print (Topic 3.5)',
  ],
  4: [
    'Graphic Design Grids, Alignment, and Typographic Hierarchy (Topic 4.1)',
    'Photographic Composition, Exposure Triangle, and Lighting Craft (Topic 4.2)',
    'Printmaking, Collage Layering, Mixed Media, and Archival Craft (Topics 4.3-4.4)',
    'Originality, Transformative Reference Use, and Attribution Ethics (Topic 4.5)',
  ],
  5: [
    'Curating 5 Selected Works and Accurate Media Citations (Topic 5.1)',
    'Synthesizing Materials, Processes, and Ideas (MPI) Intentionally (Topic 5.2)',
    'Structured Studio Critiques, Revision Logs, and Portfolio Criteria (Topics 5.3-5.4)',
    'High-Clarity Written Commentary and Digital Portfolio Documentation (Topic 5.5)',
  ],
};

const sectionMetaByTopic = new Map();
AP2D_UNITS.forEach((unit) => {
  const chapterId = `ap-2d-ch-${String(unit.number).padStart(2, '0')}`;
  Object.entries(unit.sectionMap).forEach(([topicId, secIdx]) => {
    sectionMetaByTopic.set(topicId, {
      chapterId,
      sectionId: `${chapterId}-section-${String(secIdx + 1).padStart(2, '0')}`,
      sectionLabel: SECTION_HEADINGS_BY_UNIT[unit.number][secIdx],
    });
  });
});

function unitReferences(unitNumber) {
  const base = [CED_URL, COURSE_URL, PORTFOLIO_URL];
  if (unitNumber === 1) return base.concat([GETTY_FORMAL_URL, COPYRIGHT_FAIR_USE_URL]);
  if (unitNumber === 2 || unitNumber === 3) return base.concat([NGA_ELEMENTS_URL, GETTY_FORMAL_URL]);
  if (unitNumber === 4) return base.concat([SMITHSONIAN_URL, COPYRIGHT_FAIR_USE_URL]);
  return base.concat([NGA_ELEMENTS_URL, SMITHSONIAN_URL]);
}

function sourceDetailsForUnit(unitNumber) {
  const allowed = new Set(unitReferences(unitNumber));
  return AP2D_SOURCE_CATALOG.filter((s) => allowed.has(s.url));
}

module.exports = {
  CED_URL,
  COURSE_URL,
  PORTFOLIO_URL,
  NGA_ELEMENTS_URL,
  GETTY_FORMAL_URL,
  SMITHSONIAN_URL,
  COPYRIGHT_FAIR_USE_URL,
  ALLOWED_HOSTS,
  AP2D_BIG_IDEAS,
  AP2D_SKILLS,
  AP2D_UNITS,
  OFFICIAL_TOPIC_IDS,
  AP2D_SOURCE_CATALOG,
  SECTION_HEADINGS_BY_UNIT,
  sectionMetaByTopic,
  unitReferences,
  sourceDetailsForUnit,
};
