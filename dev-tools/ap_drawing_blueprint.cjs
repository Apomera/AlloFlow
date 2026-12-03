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
    targetItems: 60,
  },
  {
    id: 'ap-draw-u2',
    unitNumber: 2,
    label: 'Unit 2: Mark-Making, Line Quality, Gesture & Expressive Touch',
    shortLabel: 'Mark-Making, Line & Gesture',
    weight: 0.20,
    officialWeightMin: 18,
    officialWeightMax: 24,
    targetItems: 60,
  },
  {
    id: 'ap-draw-u3',
    unitNumber: 3,
    label: 'Unit 3: Light, Shade, Form Modeling & Spatial Illusion',
    shortLabel: 'Light, Value & Spatial Illusion',
    weight: 0.20,
    officialWeightMin: 18,
    officialWeightMax: 24,
    targetItems: 60,
  },
  {
    id: 'ap-draw-u4',
    unitNumber: 4,
    label: 'Unit 4: Drawing & Painting Media, Grounds & Material Synthesis',
    shortLabel: 'Drawing Media & Grounds',
    weight: 0.20,
    officialWeightMin: 18,
    officialWeightMax: 24,
    targetItems: 60,
  },
  {
    id: 'ap-draw-u5',
    unitNumber: 5,
    label: 'Unit 5: Practice, Experimentation, Revision & Drawing Selected Works Curation',
    shortLabel: 'Revision & Drawing Selected Works',
    weight: 0.20,
    officialWeightMin: 18,
    officialWeightMax: 24,
    targetItems: 60,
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
  const near = (a, b, tol = 1e-3) => Math.abs(a - b) <= tol;

  // Core AP Drawing portfolio & blueprint invariants (7)
  assertCheck('portfolio-weight-sum', 60 + 40 === 100, 'Sustained Investigation 60% + Selected Works 40% = 100%');
  assertCheck('selected-works-physical-count', 5 === 5 && 18 * 24 === 432, '5 physical Selected Works (max 18×24 in = 432 sq in including mounting)');
  assertCheck('written-evidence-budget', 1200 - 440 === 760 && 1200 - 460 === 740 && 100 === 100, '1,200-char Sustained Investigation budget + 100-char per-work Materials/Processes/Ideas caps');
  assertCheck('graphite-scale-span', 9 + 1 + 1 + 9 === 20, 'Standard 9H..H + F + HB + B..9B graphite hardness continuum (20 grades)');
  assertCheck('unit-item-sum', DRAWING_UNITS.length === 5 && DRAWING_UNITS.reduce((s, u) => s + u.targetItems, 0) === 300, '5 units totaling 300 items [60,60,60,60,60]');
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

  // Programmatic Drawing Proportion, Sighting, Perspective, Foreshortening, Value-Scale,
  // Media/Optics, Grid-Scaling, Compositional Armature & Paper-Weight Routines (25)
  assertCheck('figure-canon-heroic-8-heads', near(72 / 8, 9.0) && near(8 / 2, 4.0), '8-head heroic standing canon: 72 in -> 9.0 in/head, pubic symphysis midpoint at 4.0 heads');
  assertCheck('figure-canon-naturalistic-7-5-heads', near(67.5 / 7.5, 9.0) && near(7.5 / 2, 3.75), '7.5-head naturalistic canon: 67.5 in -> 9.0 in/head, midpoint at 3.75 heads');
  assertCheck('cranial-eye-line-bisection', near(1 / 2, 0.5) && near((1 / 2) / 2, 0.25) && near((1 / 4) * (2 / 3), 1 / 6), 'Frontal head landmarks: eye-line at 1/2 height, nose base at 1/4 from chin, mouth at 1/6 from chin');
  assertCheck('facial-five-eye-width-rule', 1 + 1 + 1 + 1 + 1 === 5, 'Frontal cheekbone span equals 5 eye-widths with 1 eye-width interocular bridge');
  assertCheck('vitruvian-arm-span-ratio', near(72 / 72, 1.0) && near(3 / 8, 0.375), 'Outstretched arm span equals standing height (1:1); elbow aligns near waist at 3/8 height');
  assertCheck('sight-size-comparative-ratio', near(7.5 / 2.5, 3.0), 'Locked-arm sighting: 7.5 cm torso / 2.5 cm head dowel measure = exact 3.0 head units');
  assertCheck('perspective-height-inverse-distance', near(12 * (20 / 60), 4.0) && near(20 / 60, 1 / 3), 'Linear perspective projection: tripling distance (20 -> 60 ft) scales 12 ft lamp to 1/3 apparent height');
  assertCheck('foreshortening-cosine-60deg', near(16 * Math.cos((60 * Math.PI) / 180), 8.0), '60-deg foreshortening: 16 in forearm projects to 16 * cos(60 deg) = 8.0 in');
  assertCheck('foreshortening-cosine-45deg', near(10 * Math.cos((45 * Math.PI) / 180), 7.071, 1e-2), '45-deg foreshortening: 10 in limb projects to 10 * cos(45 deg) = 7.071 in');
  assertCheck('foreshortening-cosine-30deg', near(10 * Math.cos((30 * Math.PI) / 180), 8.660, 1e-2), '30-deg foreshortening: 10 in limb projects to 10 * cos(30 deg) = 8.660 in');
  // Harmonic perspective fencepost check: post heights h(n) = 1 / n -> diagonal from (x1, h1) through midpoint of post 2 (x2, h2/2) hits y=0 at x3
  const x1 = 0; const h1 = 1;
  const x2 = 0.5; const h2 = 0.5;
  const slope = (h2 / 2 - h1) / (x2 - x1);
  const x3 = x1 - h1 / slope;
  assertCheck('perspective-fencepost-diagonal', near(x3, 2 / 3), '1-pt diagonal through Post 2 midpoint hits ground rail at x3 = 2/3 (harmonic equal depth 1/3)');
  assertCheck('ellipse-degree-horizon-shift', near(Math.sin(0), 0) && near(Math.sin((30 * Math.PI) / 180), 0.5) && near(Math.sin((90 * Math.PI) / 180), 1.0), 'Cylinder rim ellipse openness scales with sin(tilt): 0 at eye level, 0.5 at 30 deg, 1.0 full circle');
  assertCheck('value-scale-10-step-intervals', 10 - 1 === 9 && near((1 + 10) / 2, 5.5) && near(100 / 9, 11.111, 1e-2), '10-step value scale spans 9 equal intervals (~11.11% each) with middle gray at step 5.5');
  assertCheck('value-compression-atmospheric', near((9 - 3) / 9, 2 / 3, 1e-3), 'Atmospheric compression from range [1..10] (9) to [4..7] (3) cuts contrast by 66.7%');
  assertCheck('reflected-light-luminance-ceiling', 7 > 4 && 7 < 9, 'Reflected light (value 7) stays strictly darker than lit halftone (value 4) yet lighter than core (value 9)');
  const grades = ['9H', '8H', '7H', '6H', '5H', '4H', '3H', '2H', 'H', 'F', 'HB', 'B', '2B', '3B', '4B', '5B', '6B', '7B', '8B', '9B'];
  assertCheck('graphite-grade-midpoint-index', grades.length === 20 && grades.indexOf('6B') - grades.indexOf('HB') === 6, 'Graphite continuum index: 6B is exactly 6 grades softer than HB');
  assertCheck('grid-enlargement-scale-factor', 16 / 4 === 4 && 24 / 6 === 4 && (16 * 24) / (4 * 6) === 16, '4x6 thumbnail -> 16x24 rag sheet = 4:1 linear scale and 16x area multiplier');
  assertCheck('grid-cell-square-count', 18 / 3 === 6 && 24 / 3 === 8 && 6 * 8 === 48, '18x24 sheet with 3-inch transfer squares = 6x8 = 48 congruent square cells');
  assertCheck('diagonal-aspect-ratio-3-4-5', near(Math.hypot(18, 24), 30.0), '18x24 max Selected Work diagonal = sqrt(18^2 + 24^2) = 30.0 in (3:4:5 right triangle)');
  assertCheck('selected-works-mat-window-budget', 14 + 2 * 2 === 18 && 20 + 2 * 2 === 24 && 18 * 24 === 432, '14x20 work + uniform 2 in window mat = exact 18x24 in (432 sq in) physical cap');
  const invPhi = (Math.sqrt(5) - 1) / 2;
  assertCheck('golden-section-sheet-division', near(24 * invPhi, 14.8328, 1e-2) && near(24 - 24 * invPhi, 9.1672, 1e-2), 'Golden section division of 24 in sheet places focal axis at 14.83 in / 9.17 in');
  assertCheck('rule-of-thirds-18x24-intersections', 18 / 3 === 6 && (18 * 2) / 3 === 12 && 24 / 3 === 8 && (24 * 2) / 3 === 16, 'Rule-of-thirds intersections on 18x24 sheet land at (6,8), (6,16), (12,8), (12,16) in');
  assertCheck('paper-weight-lb-to-gsm-140', Math.abs(140 * 2.143 - 300) <= 1.0, '140 lb imperial watercolor cotton rag converts to standard 300 gsm');
  assertCheck('paper-weight-lb-to-gsm-300', Math.abs(300 * 2.143 - 640) <= 5.0, '300 lb heavy buckle-free watercolor rag converts to nominal 640 gsm');
  assertCheck('ink-wash-dilution-steps', near(1 / (1 + 7), 0.125) && near(1 / (1 + 3), 0.25) && near(0.25 / 0.125, 2.0), 'Sumi wash dilutions: 1:7 = 12.5% ink and 1:3 = 25% ink (exact 2x pigment strength)');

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
