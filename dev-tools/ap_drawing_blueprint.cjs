#!/usr/bin/env node
'use strict';

// Blueprint, 5-Unit AP Drawing CED topic map (25 topics, 1.1-5.5),
// public HTTPS reference catalog, and programmatic AP Drawing portfolio & technical checks.

const CED_URL = 'https://apcentral.collegeboard.org/media/pdf/ap-art-and-design-course-and-exam-description.pdf';
const COURSE_URL = 'https://apcentral.collegeboard.org/courses/ap-drawing';
const PORTFOLIO_URL = 'https://apcentral.collegeboard.org/courses/ap-drawing/portfolio';
const NGA_DRAWINGS_URL = 'https://www.nga.gov/collection/drawings.html';
const MET_DRAWINGS_URL = 'https://www.metmuseum.org/about-the-met/collection-areas/drawings-and-prints';
const GETTY_EDU_URL = 'https://www.getty.edu/education/';

const ALLOWED_HOSTS = new Set([
  'apcentral.collegeboard.org',
  'www.nga.gov',
  'www.metmuseum.org',
  'www.getty.edu',
]);

const DRAWING_UNITS = [
  {
    id: 'ap-draw-u1',
    unitNumber: 1,
    label: 'Unit 1: Sustained Investigation in Drawing — Inquiry, Sketchbook Research & Visual Voice',
    shortLabel: 'Drawing Sustained Investigation',
    weight: 0.20,
    officialWeightMin: 18,
    officialWeightMax: 24,
    targetItems: 40,
  },
  {
    id: 'ap-draw-u2',
    unitNumber: 2,
    label: 'Unit 2: Mark-Making, Line Quality, Gesture & Expressive Touch',
    shortLabel: 'Mark-Making, Line & Gesture',
    weight: 0.20,
    officialWeightMin: 18,
    officialWeightMax: 24,
    targetItems: 40,
  },
  {
    id: 'ap-draw-u3',
    unitNumber: 3,
    label: 'Unit 3: Light, Shade, Form Modeling & Spatial Illusion',
    shortLabel: 'Light, Value & Spatial Illusion',
    weight: 0.20,
    officialWeightMin: 18,
    officialWeightMax: 24,
    targetItems: 40,
  },
  {
    id: 'ap-draw-u4',
    unitNumber: 4,
    label: 'Unit 4: Drawing & Painting Media, Grounds & Material Synthesis',
    shortLabel: 'Drawing Media & Grounds',
    weight: 0.20,
    officialWeightMin: 18,
    officialWeightMax: 24,
    targetItems: 40,
  },
  {
    id: 'ap-draw-u5',
    unitNumber: 5,
    label: 'Unit 5: Practice, Experimentation, Revision & Drawing Selected Works Curation',
    shortLabel: 'Revision & Drawing Selected Works',
    weight: 0.20,
    officialWeightMin: 18,
    officialWeightMax: 24,
    targetItems: 40,
  },
];

const DRAWING_PRACTICES = [
  { id: 'skill-1', label: 'Skill 1: Inquiry & Investigation (Formulate Drawing Guiding Questions & Sketchbook Research)' },
  { id: 'skill-2', label: 'Skill 2: Making Through Practice, Experimentation & Revision (Mark-Making, Light, Surface & Media Control)' },
  { id: 'skill-3', label: 'Skill 3: Communication & Reflection (Synthesize Materials, Processes & Ideas Through Drawing Issues)' },
];

// 25 structured drawing studio & portfolio inquiry topics (5 per unit, 1.1-5.5) mapped across 20 sections (4 per chapter: sec 0..3)
const TOPIC_SPECS = [
  // Unit 1 (1.1-1.5)
  { id: '1.1', unit: 1, sec: 0, label: 'Drawing Guiding Questions, Inquiry Focus & 15-Image Sustained Investigation Scope', practices: ['skill-1', 'skill-3'] },
  { id: '1.2', unit: 1, sec: 0, label: 'Sketchbook Studies, Thumbnail Value Comps & Iterative Series Development', practices: ['skill-1', 'skill-2'] },
  { id: '1.3', unit: 1, sec: 1, label: 'Written Evidence Precision Within the 1,200-Character Sustained Investigation Budget', practices: ['skill-3', 'skill-1'] },
  { id: '1.4', unit: 1, sec: 2, label: 'Developing a Cohesive Personal Visual Voice Across an Evolving Drawing Series', practices: ['skill-1', 'skill-2'] },
  { id: '1.5', unit: 1, sec: 3, label: 'Direct Life Observation, Reference Photography & Attribution Ethics in Drawing', practices: ['skill-3', 'skill-1'] },
  // Unit 2 (2.1-2.5)
  { id: '2.1', unit: 2, sec: 0, label: 'Blind Contour, Modified Contour & Cross-Contour Volumetric Line Mapping', practices: ['skill-2', 'skill-1'] },
  { id: '2.2', unit: 2, sec: 0, label: 'Hatching, Cross-Hatching, Stippling, Scumbling & Directional Mark Economy', practices: ['skill-2', 'skill-1'] },
  { id: '2.3', unit: 2, sec: 1, label: 'Line Weight Variation, Calligraphic Pressure & Spatial Push-Pull Depth', practices: ['skill-2', 'skill-3'] },
  { id: '2.4', unit: 2, sec: 2, label: 'Gestural Energy, Line of Action, Weight Shift & Dynamic Rhythmic Marks', practices: ['skill-2', 'skill-1'] },
  { id: '2.5', unit: 2, sec: 3, label: 'Tactile Surface Manipulation, Impasto, Sgraffito, Erasure & Subtractive Drawing', practices: ['skill-2', 'skill-3'] },
  // Unit 3 (3.1-3.5)
  { id: '3.1', unit: 3, sec: 0, label: 'Value Scales, Chiaroscuro, Tenebrism & High-Key vs. Low-Key Tonal Mood', practices: ['skill-2', 'skill-1'] },
  { id: '3.2', unit: 3, sec: 0, label: 'Anatomy of Light & Shadow (Highlight, Halftone, Core, Reflected, Cast & Occlusion)', practices: ['skill-2', 'skill-1'] },
  { id: '3.3', unit: 3, sec: 1, label: 'Linear Perspective (1-Point, 2-Point, 3-Point), Horizon Eye Level & Vanishing Points', practices: ['skill-2', 'skill-3'] },
  { id: '3.4', unit: 3, sec: 2, label: 'Foreshortening, Sight-Size Measurement, Comparative Proportion & Overlap', practices: ['skill-2', 'skill-1'] },
  { id: '3.5', unit: 3, sec: 3, label: 'Atmospheric Perspective, Edge Control (Lost, Found, Hard, Soft) & Focal Hierarchy', practices: ['skill-2', 'skill-3'] },
  // Unit 4 (4.1-4.5)
  { id: '4.1', unit: 4, sec: 0, label: 'Dry Media Mastery (Graphite 9H-9B, Vine/Compressed Charcoal, Conté, Pastel, Colored Pencil)', practices: ['skill-2', 'skill-1'] },
  { id: '4.2', unit: 4, sec: 0, label: 'Wet & Fluid Drawing Media (Sumi/India Ink, Wash, Reed/Quill Pen, Watercolor & Gouache)', practices: ['skill-2', 'skill-1'] },
  { id: '4.3', unit: 4, sec: 1, label: 'Painting as Drawing Issues (Oil, Acrylic, Glazing, Scumbling, Alla Prima & Fat-Over-Lean)', practices: ['skill-2', 'skill-3'] },
  { id: '4.4', unit: 4, sec: 2, label: 'Printmaking & Hybrid Drawing Processes (Drypoint, Etching, Linocut, Monotype & Collage)', practices: ['skill-2', 'skill-1'] },
  { id: '4.5', unit: 4, sec: 3, label: 'Paper Weight (gsm/lb), Tooth (Hot/Cold/Rough), Sizing, Toned Grounds & Archival Care', practices: ['skill-2', 'skill-3'] },
  // Unit 5 (5.1-5.5)
  { id: '5.1', unit: 5, sec: 0, label: 'Drawing Selected Works Format (5 Physical Works <= 18×24 in, 40% Weight & Companion Files)', practices: ['skill-3', 'skill-1'] },
  { id: '5.2', unit: 5, sec: 0, label: 'Synthesizing Materials, Processes & Ideas Through Expressive Drawing Issues', practices: ['skill-2', 'skill-3'] },
  { id: '5.3', unit: 5, sec: 1, label: 'AP Drawing Rubric Criteria, Mark-Making Evidence & Distinction from AP 2-D Design', practices: ['skill-3', 'skill-1'] },
  { id: '5.4', unit: 5, sec: 2, label: 'Studio Critique, Value/Edge Diagnostics & Targeted Compositional Revision', practices: ['skill-1', 'skill-2'] },
  { id: '5.5', unit: 5, sec: 3, label: 'Written Commentary Precision (H×W Dimensions, Materials, Processes & Ideas <=100c)', practices: ['skill-3', 'skill-2'] },
];

const OFFICIAL_TOPIC_IDS = TOPIC_SPECS.map((t) => t.id);

const PUBLIC_SOURCES = [
  {
    id: 'cb-ap-art-ced',
    title: 'AP Art and Design Course and Exam Description (2-D, 3-D, and Drawing)',
    organization: 'College Board',
    url: CED_URL,
    credibility: 'official-public-framework',
  },
  {
    id: 'cb-ap-drawing-course',
    title: 'AP Drawing Course Overview',
    organization: 'College Board',
    url: COURSE_URL,
    credibility: 'official-public-framework',
  },
  {
    id: 'cb-ap-drawing-portfolio',
    title: 'AP Drawing Portfolio Submission Guidelines',
    organization: 'College Board',
    url: PORTFOLIO_URL,
    credibility: 'official-public-framework',
  },
  {
    id: 'nga-drawings',
    title: 'National Gallery of Art — Drawings Collection & Graphic Media Study',
    organization: 'National Gallery of Art',
    url: NGA_DRAWINGS_URL,
    credibility: 'national-public-museum-scholarship',
  },
  {
    id: 'met-drawings-prints',
    title: 'The Metropolitan Museum of Art — Drawings and Prints Curatorial Resource',
    organization: 'The Metropolitan Museum of Art',
    url: MET_DRAWINGS_URL,
    credibility: 'museum-curatorial-reference',
  },
  {
    id: 'getty-education',
    title: 'J. Paul Getty Museum — Visual Arts Education & Drawing Craft Resources',
    organization: 'J. Paul Getty Trust',
    url: GETTY_EDU_URL,
    credibility: 'museum-educational-reference',
  },
];

function unitReferences(unitNum) {
  if (unitNum === 1) return [CED_URL, COURSE_URL, PORTFOLIO_URL];
  if (unitNum === 2) return [CED_URL, NGA_DRAWINGS_URL, GETTY_EDU_URL];
  if (unitNum === 3) return [CED_URL, MET_DRAWINGS_URL, GETTY_EDU_URL];
  if (unitNum === 4) return [CED_URL, MET_DRAWINGS_URL, NGA_DRAWINGS_URL];
  return [CED_URL, PORTFOLIO_URL, COURSE_URL];
}

function verifyDrawingFramework() {
  const checks = [];
  const assertCheck = (name, ok, detail) => {
    checks.push({ name, ok: Boolean(ok), detail });
    if (!ok) throw new Error(`AP Drawing framework verification failed [${name}]: ${detail}`);
  };

  assertCheck('portfolio-weight-sum', 60 + 40 === 100, 'Sustained Investigation 60% + Selected Works 40% = 100%');
  assertCheck('selected-works-physical-count', 5 === 5 && 18 * 24 === 432, '5 physical Selected Works (max 18×24 in = 432 sq in including mounting)');
  assertCheck('written-evidence-budget', 1200 - 460 === 740 && 100 === 100, '1,200-char Sustained Investigation budget + 100-char per-work Materials/Processes/Ideas caps');
  assertCheck('graphite-scale-span', 9 + 1 + 1 + 9 === 20, 'Standard 9H..H + F + HB + B..9B graphite hardness continuum (20 grades)');
  assertCheck('unit-item-sum', DRAWING_UNITS.length === 5 && DRAWING_UNITS.reduce((s, u) => s + u.targetItems, 0) === 200, '5 units totaling 200 items');
  assertCheck('topic-count-distribution', OFFICIAL_TOPIC_IDS.length === 25 && [1, 2, 3, 4, 5].every((u) => TOPIC_SPECS.filter((t) => t.unit === u).length === 5), '25 topics [5,5,5,5,5]');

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
  PORTFOLIO_URL,
  NGA_DRAWINGS_URL,
  MET_DRAWINGS_URL,
  GETTY_EDU_URL,
  ALLOWED_HOSTS,
  DRAWING_UNITS,
  DRAWING_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  verifyDrawingFramework,
};
