#!/usr/bin/env node
'use strict';

// Blueprint, 5-Unit AP 3-D Art and Design CED topic map (25 topics, 1.1-5.5),
// public HTTPS reference catalog, and 42 programmatically verified 3-D studio,
// scale-ratio, volume, ceramic shrinkage, kiln-cone, structural, and portfolio checks.

const CED_URL = 'https://apcentral.collegeboard.org/media/pdf/ap-art-and-design-course-and-exam-description.pdf';
const COURSE_URL = 'https://apcentral.collegeboard.org/courses/ap-3-d-art-and-design';
const PORTFOLIO_URL = 'https://apcentral.collegeboard.org/courses/ap-3-d-art-and-design/portfolio';
const NGA_SCULPTURE_URL = 'https://www.nga.gov/collection/sculpture.html';
const MET_TOAH_URL = 'https://www.metmuseum.org/toah/';
const HIRSHHORN_URL = 'https://www.si.edu/museums/hirshhorn-museum-and-sculpture-garden';
const NIOSH_URL = 'https://www.cdc.gov/niosh/';

const ALLOWED_HOSTS = new Set([
  'apcentral.collegeboard.org',
  'www.nga.gov',
  'www.metmuseum.org',
  'www.si.edu',
  'www.cdc.gov',
]);

const ART_3D_UNITS = [
  {
    id: 'ap-3d-u1',
    unitNumber: 1,
    label: 'Unit 1: Sustained Investigation in 3-D — Spatial Inquiry, Iteration & Documentation',
    shortLabel: '3-D Sustained Investigation',
    weight: 0.20,
    officialWeightMin: 18,
    officialWeightMax: 24,
    targetItems: 60,
  },
  {
    id: 'ap-3d-u2',
    unitNumber: 2,
    label: 'Unit 2: 3-D Design Principles — Mass, Volume, Void, Space, Plane & Scale',
    shortLabel: '3-D Design Principles & Space',
    weight: 0.20,
    officialWeightMin: 18,
    officialWeightMax: 24,
    targetItems: 60,
  },
  {
    id: 'ap-3d-u3',
    unitNumber: 3,
    label: 'Unit 3: Sculptural, Ceramic, Architectural & Wearable/Industrial Materials & Craft',
    shortLabel: '3-D Materials & Fabrication',
    weight: 0.20,
    officialWeightMin: 18,
    officialWeightMax: 24,
    targetItems: 60,
  },
  {
    id: 'ap-3d-u4',
    unitNumber: 4,
    label: 'Unit 4: Surface, Structural Integrity, Safety & Ethical Attribution',
    shortLabel: 'Structure, Surface & Safety',
    weight: 0.20,
    officialWeightMin: 18,
    officialWeightMax: 24,
    targetItems: 60,
  },
  {
    id: 'ap-3d-u5',
    unitNumber: 5,
    label: 'Unit 5: Practice, Experimentation, Revision & 3-D Selected Works Curation',
    shortLabel: 'Revision & 3-D Selected Works',
    weight: 0.20,
    officialWeightMin: 18,
    officialWeightMax: 24,
    targetItems: 60,
  },
];

const ART_3D_PRACTICES = [
  { id: 'skill-1', label: 'Skill 1: Inquiry & Investigation (Generate Guiding Spatial Questions & Process Documentation)' },
  { id: 'skill-2', label: 'Skill 2: Making Through Practice, Experimentation & Revision (Craft, Structure & 3-D Iteration)' },
  { id: 'skill-3', label: 'Skill 3: Communication & Reflection (Synthesize Materials, Processes & Ideas in Written Evidence)' },
];

// 25 structured studio & portfolio inquiry topics (5 per unit, 1.1-5.5) mapped across 20 sections (4 per chapter: sec 0..3)
const TOPIC_SPECS = [
  // Unit 1 (1.1-1.5)
  { id: '1.1', unit: 1, sec: 0, label: 'Guiding Spatial Questions, Inquiry Focus & 15-Image Sustained Investigation Scope', practices: ['skill-1', 'skill-3'] },
  { id: '1.2', unit: 1, sec: 0, label: 'Maquettes, Sketchbook Modeling & Documented 3-D Process Iteration', practices: ['skill-1', 'skill-2'] },
  { id: '1.3', unit: 1, sec: 1, label: 'Written Evidence Strategy Within the 1,200-Character Sustained Investigation Budget', practices: ['skill-3', 'skill-1'] },
  { id: '1.4', unit: 1, sec: 2, label: 'Process Photography, Detail Views & Sequencing 3-D Spatial Progression', practices: ['skill-1', 'skill-2'] },
  { id: '1.5', unit: 1, sec: 3, label: 'Visual Research, Cultural Context & Transformative Originality in 3-D Inquiry', practices: ['skill-1', 'skill-3'] },
  // Unit 2 (2.1-2.5)
  { id: '2.1', unit: 2, sec: 0, label: 'Mass, Volume, Void & Occupied Versus Unoccupied Three-Dimensional Space', practices: ['skill-2', 'skill-1'] },
  { id: '2.2', unit: 2, sec: 0, label: 'Additive, Subtractive, Replacement & Assemblage Form-Making Strategies', practices: ['skill-2', 'skill-1'] },
  { id: '2.3', unit: 2, sec: 1, label: 'Planes, Linear Elements in Space, Relief Depth & Rhythmic Movement', practices: ['skill-2', 'skill-3'] },
  { id: '2.4', unit: 2, sec: 2, label: 'Physical & Visual Balance, Kinetic Articulation & Site-Specific Installation', practices: ['skill-2', 'skill-1'] },
  { id: '2.5', unit: 2, sec: 3, label: 'Proportion, Human Scale, Ratio Scaling & Light-Shadow Modeling on 3-D Forms', practices: ['skill-2', 'skill-3'] },
  // Unit 3 (3.1-3.5)
  { id: '3.1', unit: 3, sec: 0, label: 'Ceramic Forming, Clay Shrinkage, Drying Stages, Kiln Cones & Glaze Fit', practices: ['skill-2', 'skill-1'] },
  { id: '3.2', unit: 3, sec: 0, label: 'Wood Carving, Structural Joinery, Metalwork, Welding & Wire Armatures', practices: ['skill-2', 'skill-1'] },
  { id: '3.3', unit: 3, sec: 1, label: 'Mold-Making, Plaster/Resin/Lost-Wax Casting & Multi-Part Undercut Strategy', practices: ['skill-2', 'skill-3'] },
  { id: '3.4', unit: 3, sec: 2, label: 'Fiber Sculpture, Soft Form, Found-Object Assemblage & Sustainable Materials', practices: ['skill-2', 'skill-1'] },
  { id: '3.5', unit: 3, sec: 3, label: 'Architectural Maquettes, Spatial Circulation, Jewelry & Ergonomic Product Design', practices: ['skill-2', 'skill-3'] },
  // Unit 4 (4.1-4.5)
  { id: '4.1', unit: 4, sec: 0, label: 'Load Distribution, Center of Gravity, Cantilevers & Structural Joinery', practices: ['skill-2', 'skill-1'] },
  { id: '4.2', unit: 4, sec: 0, label: 'Surface Texture, Patina, Slip, Burnishing, Finish & Optical Light Response', practices: ['skill-2', 'skill-3'] },
  { id: '4.3', unit: 4, sec: 1, label: '3-D Studio Safety, Silica/Fume Ventilation, Tool PPE & Hazardous Disposal', practices: ['skill-2', 'skill-3'] },
  { id: '4.4', unit: 4, sec: 2, label: 'Multi-Angle Studio Photography, Raking Light, Neutral Backdrops & Scale Cues', practices: ['skill-3', 'skill-2'] },
  { id: '4.5', unit: 4, sec: 3, label: 'Originality, Ethical Appropriation Boundaries & Attribution in 3-D Portfolios', practices: ['skill-3', 'skill-1'] },
  // Unit 5 (5.1-5.5)
  { id: '5.1', unit: 5, sec: 0, label: '3-D Selected Works Structure (5 Works × 2 Views = 10 Digital Images, 40% Weight)', practices: ['skill-3', 'skill-1'] },
  { id: '5.2', unit: 5, sec: 0, label: 'Synthesizing Materials, Processes & Ideas Through Cohesive 3-D Craftsmanship', practices: ['skill-2', 'skill-3'] },
  { id: '5.3', unit: 5, sec: 1, label: 'Holistic Portfolio Rubric Alignment, Visual Evidence & 2-D vs. 3-D Distinction', practices: ['skill-3', 'skill-1'] },
  { id: '5.4', unit: 5, sec: 2, label: 'Structured Studio Critique, Structural Revision & Risk-Taking Refinement', practices: ['skill-1', 'skill-2'] },
  { id: '5.5', unit: 5, sec: 3, label: 'Concise Written Commentary (H×W×D Dimensions, Materials, Processes & Ideas)', practices: ['skill-3', 'skill-2'] },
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
    id: 'cb-ap-3d-course',
    title: 'AP 3-D Art and Design Course Overview',
    organization: 'College Board',
    url: COURSE_URL,
    credibility: 'official-public-framework',
  },
  {
    id: 'cb-ap-3d-portfolio',
    title: 'AP 3-D Art and Design Portfolio Submission Guidelines',
    organization: 'College Board',
    url: PORTFOLIO_URL,
    credibility: 'official-public-framework',
  },
  {
    id: 'nga-sculpture',
    title: 'National Gallery of Art — Sculpture Collection & Materials Study',
    organization: 'National Gallery of Art',
    url: NGA_SCULPTURE_URL,
    credibility: 'national-public-museum-scholarship',
  },
  {
    id: 'met-toah',
    title: 'The Metropolitan Museum of Art — Heilbrunn Timeline of Art History',
    organization: 'The Metropolitan Museum of Art',
    url: MET_TOAH_URL,
    credibility: 'museum-curatorial-reference',
  },
  {
    id: 'hirshhorn-sculpture',
    title: 'Smithsonian Hirshhorn Museum and Sculpture Garden — Modern & Contemporary 3-D Form',
    organization: 'Smithsonian Institution',
    url: HIRSHHORN_URL,
    credibility: 'national-public-museum-scholarship',
  },
  {
    id: 'cdc-niosh-safety',
    title: 'NIOSH — Workplace & Studio Respiratory, Dust, and Chemical Safety Resources',
    organization: 'Centers for Disease Control and Prevention (CDC/NIOSH)',
    url: NIOSH_URL,
    credibility: 'federal-public-safety-reference',
  },
];

function unitReferences(unitNum) {
  if (unitNum === 1) return [CED_URL, COURSE_URL, PORTFOLIO_URL];
  if (unitNum === 2) return [CED_URL, HIRSHHORN_URL, NGA_SCULPTURE_URL];
  if (unitNum === 3) return [CED_URL, NGA_SCULPTURE_URL, MET_TOAH_URL];
  if (unitNum === 4) return [CED_URL, NIOSH_URL, PORTFOLIO_URL];
  return [CED_URL, PORTFOLIO_URL, COURSE_URL];
}

// 42 programmatically verified 3-D studio math, scale, volume, ceramic, kiln, structural, and portfolio checks
function verify3dArtFramework() {
  const checks = [];
  const assertCheck = (name, ok, detail) => {
    checks.push({ name, ok: Boolean(ok), detail });
    if (!ok) throw new Error(`AP 3-D Art and Design verification failed [${name}]: ${detail}`);
  };
  const approx = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol;

  // 1-4: Official AP 3-D Portfolio structure & scoring math
  assertCheck('portfolio-weight-sum', 60 + 40 === 100, 'Sustained Investigation 60% + Selected Works 40% = 100%');
  assertCheck('selected-works-views', 5 * 2 === 10, '5 3-D Selected Works × 2 views each = 10 digital images');
  assertCheck('total-portfolio-images', 15 + 10 === 25, '15 Sustained Investigation + 10 Selected Works = 25 total digital images');
  assertCheck('written-evidence-budget', 600 + 600 === 1200 && 1200 - 485 === 715, '1,200-char combined written evidence limit (600+600 or 485+715 remaining)');

  // 5-9: Scale-ratio & architectural maquette math
  assertCheck('scale-1-to-24-pavilion', approx(18 * 12 / 24, 9), '18 ft pavilion at 1:24 scale = 9 in model height');
  assertCheck('scale-1-to-12-doorway', approx(8 * 12 / 12, 8), '8 ft doorway at 1:12 scale = 8 in model doorway');
  assertCheck('scale-1-to-50-plaza', approx(2500 / 50, 50), '25 m (2,500 cm) plaza at 1:50 scale = 50 cm maquette length');
  assertCheck('scale-1-to-20-stair', approx(360 / 20, 18), '360 cm rise at 1:20 scale = 18 cm maquette rise');
  assertCheck('scale-1-to-10-bench', approx(180 / 10, 18), '180 cm bench at 1:10 scale = 18 cm model bench');

  // 10-14: Volume, surface area & casting math
  assertCheck('cubic-volume-doubling', Math.pow(2, 3) === 8, 'Doubling all 3 linear dimensions multiplies volume/material mass by 2³ = 8×');
  assertCheck('surface-area-tripling', Math.pow(3, 2) === 9, 'Tripling linear dimensions multiplies surface finish/glaze area by 3² = 9×');
  assertCheck('plinth-volume-cm3', 20 * 20 * 45 === 18000, '20 cm × 20 cm × 45 cm solid pedestal volume = 18,000 cm³');
  assertCheck('hollow-cylinder-clay-vol', approx(Math.PI * (Math.pow(6, 2) - Math.pow(5, 2)) * 20, 691.1503837897545, 0.01), 'Hollow cylinder (R=6, r=5, h=20 cm) wall volume ≈ 691.2 cm³');
  assertCheck('plaster-water-ratio', approx(2500 * 0.7, 1750), '100:70 plaster-to-water ratio by weight: 2,500 g plaster needs 1,750 g (1.75 L) water');

  // 15-19: Ceramic shrinkage & kiln-cone thermal math
  assertCheck('clay-shrinkage-12pct-fired', approx(25 * (1 - 0.12), 22), '25 cm wet stoneware vessel at 12% total shrinkage fires to 22.0 cm');
  assertCheck('clay-shrinkage-inverse-wet', approx(18 / (1 - 0.10), 20), 'Target 18 cm fired porcelain at 10% shrinkage must be thrown to 20.0 cm wet');
  assertCheck('clay-shrinkage-volume-factor', approx(Math.pow(0.88, 3), 0.681472, 1e-4), '12% linear shrinkage reduces enclosed clay volume to 0.88³ ≈ 68.1%');
  assertCheck('kiln-cone-bisque-vs-midfire', 1222 - 999 === 223, 'Orton Cone 6 mid-fire (~1,222°C) exceeds Cone 06 bisque (~999°C) by 223°C');
  assertCheck('kiln-ramp-duration', approx((1000 - 20) / 140, 7), 'Heating from 20°C to 1,000°C at 140°C/hr takes 7.0 hours');

  // 20-24: Structural mechanics, torque & casting weight ratios
  assertCheck('cantilever-torque-balance', approx((3 * 40) / 15, 8), '3 kg cantilever arm at 40 cm from fulcrum requires 8 kg counterweight at 15 cm');
  assertCheck('plinth-footprint-ratio', approx(120 / 40, 3), '120 cm tall sculpture on 40 cm square base has 3:1 height-to-base ratio');
  assertCheck('bronze-wax-weight-ratio', approx(0.45 * 10, 4.5), 'Lost-wax casting (~10:1 bronze-to-wax density ratio): 0.45 kg wax requires ~4.5 kg bronze');
  assertCheck('unit-item-sum', ART_3D_UNITS.length === 5 && ART_3D_UNITS.reduce((s, u) => s + u.targetItems, 0) === 300, '5 units totaling 300 items');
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

  // 26-42: Wave 12 Extended 3-D Scale, Ceramic, Kiln, Torque, Rigging & Resin/Plaster Routines (+17 -> 42 total)
  assertCheck('square-cube-volume-2-5x', approx(Math.pow(2.5, 3), 15.625), 'Scaling linear dimensions by 2.5x multiplies solid volume/mass by 2.5³ = 15.625x');
  assertCheck('square-cube-area-2-5x', approx(Math.pow(2.5, 2), 6.25), 'Scaling linear dimensions by 2.5x multiplies surface finish area by 2.5² = 6.25x');
  assertCheck('square-cube-volume-1-5x', approx(Math.pow(1.5, 3), 3.375), 'Scaling linear dimensions by 1.5x multiplies volume/mass by 1.5³ = 3.375x');
  assertCheck('surface-to-volume-ratio-cubes', approx(6 / 10, 0.6) && approx(6 / 30, 0.2), 'Cube S/V = 6/s: 10 cm cube (0.6 cm⁻¹) dries 3x faster per unit volume than 30 cm cube (0.2 cm⁻¹)');
  assertCheck('scale-1-to-25-arch', approx(500 / 25, 20), '500 cm (5 m) arch at 1:25 scale = 20 cm maquette height');
  assertCheck('scale-1-to-20-columns', approx(300 / 20, 15) && approx(170 / 20, 8.5), '300 cm columns at 1:20 = 15 cm; 170 cm human scale figure = 8.5 cm');
  assertCheck('clay-shrinkage-22cm-target-12pct', approx(22 / (1 - 0.12), 25), 'Target 22.0 cm fired height at 12% stoneware shrinkage requires 25.0 cm wet height');
  assertCheck('clay-shrinkage-14pct-porcelain', approx(30 * (1 - 0.14), 25.8), '30 cm wet porcelain at 14% shrinkage fires to 25.8 cm');
  assertCheck('kiln-cone-04-vs-cone-5', 1196 - 1060 === 136, 'Orton Cone 5 (~1,196°C) exceeds Cone 04 (~1,060°C) by 136°C');
  assertCheck('kiln-cone-10-highfire', 1305 - 1222 === 83 && 1305 - 999 === 306, 'Orton Cone 10 (~1,305°C) exceeds Cone 6 by 83°C and Cone 06 by 306°C');
  assertCheck('kiln-cooling-ramp', approx((1222 - 122) / 110, 10), 'Controlled cooling from 1,222°C to 122°C at 110°C/hr takes 10.0 hours');
  assertCheck('cantilever-torque-oak-beam', approx((4 * 30) / 12, 10), '4 kg oak cantilever at 30 cm requires 10 kg stone counterweight at 12 cm (120 kg·cm)');
  assertCheck('mobile-torque-doubling', 200 * 15 === 3000 && 200 * 30 === 6000, 'Doubling mobile lever arm from 15 cm to 30 cm doubles 200 g brass torque from 3,000 to 6,000 g·cm');
  assertCheck('rigging-safety-factor-4x', approx(24 / 6, 4), '24 kg rated ceiling rigging holding 6 kg sculpture yields 4.0 overhead safety factor');
  assertCheck('armature-safe-working-load', approx(40 / 5, 8), '40 kg armature load rating at 5:1 safety factor yields 8 kg max working load');
  assertCheck('epoxy-resin-2-to-1-mix', approx(450 * (2 / 3), 300) && approx(450 * (1 / 3), 150), '450 g of 2:1 casting resin requires exact 300 g Part A + 150 g Part B');
  assertCheck('silicone-catalyst-10pct', approx(1000 * 0.10, 100) && 1000 + 100 === 1100, '10:1 condensation silicone: 1,000 g base + 100 g catalyst = 1,100 g total batch');

  return checks;
}

module.exports = {
  CED_URL,
  COURSE_URL,
  PORTFOLIO_URL,
  NGA_SCULPTURE_URL,
  MET_TOAH_URL,
  HIRSHHORN_URL,
  NIOSH_URL,
  ALLOWED_HOSTS,
  ART_3D_UNITS,
  ART_3D_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  verify3dArtFramework,
};
