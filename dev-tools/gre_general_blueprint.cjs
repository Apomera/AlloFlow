#!/usr/bin/env node
'use strict';

// Public GRE General Test Foundation Pilot blueprint metadata:
// 6 Content Areas balancing Verbal Reasoning (110 items) and Quantitative Reasoning (110 items),
// 24 Domain Topics (4 per domain), 6 Core Reasoning Skills (GRE1-GRE6), and reputable public HTTPS sources.
// 100% original study framework; zero copyrighted ETS passages, questions, or scoring rubrics.

const GRE_OVERVIEW_URL = 'https://www.ets.org/gre/test-takers/general-test/prepare/content.html';
const GRE_VERBAL_URL = 'https://www.ets.org/gre/test-takers/general-test/prepare/content/verbal-reasoning.html';
const GRE_QUANT_URL = 'https://www.ets.org/gre/test-takers/general-test/prepare/content/quantitative-reasoning.html';
const GRE_AWA_URL = 'https://www.ets.org/gre/test-takers/general-test/prepare/content/analytical-writing.html';
const OPENSTAX_MATH_URL = 'https://openstax.org/subjects/math';
const PURDUE_OWL_ACADEMIC_URL = 'https://owl.purdue.edu/owl/general_writing/academic_writing/index.html';

const ALLOWED_HOSTS = new Set([
  'www.ets.org',
  'openstax.org',
  'owl.purdue.edu',
]);

const GRE_SKILLS = [
  { id: 'GRE1', label: 'Contextual Lexical Precision: Infer precise academic vocabulary meaning from sentence structure, contrast pivots, and tone.' },
  { id: 'GRE2', label: 'Equivalence & Semantic Nuance: Identify synonymous word meanings that preserve identical sentence-level logic and register.' },
  { id: 'GRE3', label: 'Discourse & Argument Analysis: Evaluate passage architecture, authorial attitude, logical inferences, and argument assumptions.' },
  { id: 'GRE4', label: 'Arithmetic & Algebraic Modeling: Apply integer properties, ratios, percents, equations, inequalities, and functions accurately.' },
  { id: 'GRE5', label: 'Geometric & Coordinate Reasoning: Solve plane geometry, circle, solid mensuration, and coordinate-plane relationships.' },
  { id: 'GRE6', label: 'Data, Probability & Quantitative Comparison: Analyze distributions, combinatorics, probability, and comparative quantity bounds.' },
];

const GRE_UNITS = [
  {
    number: 1,
    sectionGroup: 'verbal-reasoning',
    id: 'verbal-text-completion',
    label: 'Domain 1 (Verbal): Text Completion',
    shortLabel: 'Verbal: Text Completion',
    examWeightRange: '~22% of Verbal Reasoning (single-, double-, and triple-blank synthesis)',
    weight: 40 / 220,
    topics: [
      'V1.1 Single-Blank Context Signals and Precision',
      'V1.2 Contrast, Concession, and Irony Pivots',
      'V1.3 Double-Blank Interdependent Clause Logic',
      'V1.4 Triple-Blank Paragraph Cohesion and Scope',
    ],
    sectionMap: { 'V1.1': 0, 'V1.2': 1, 'V1.3': 2, 'V1.4': 3 },
  },
  {
    number: 2,
    sectionGroup: 'verbal-reasoning',
    id: 'verbal-sentence-equivalence',
    label: 'Domain 2 (Verbal): Sentence Equivalence & Precision',
    shortLabel: 'Verbal: Sentence Equivalence',
    examWeightRange: '~15% of Verbal Reasoning (equivalent meaning and register matching)',
    weight: 30 / 220,
    topics: [
      'V2.1 Synonymous Meaning and Exact Register',
      'V2.2 Contrast and Qualification Equivalence Cues',
      'V2.3 Secondary Academic Meanings in Context',
      'V2.4 Eliminating Near-Synonyms and Tone Traps',
    ],
    sectionMap: { 'V2.1': 0, 'V2.2': 1, 'V2.3': 2, 'V2.4': 3 },
  },
  {
    number: 3,
    sectionGroup: 'verbal-reasoning',
    id: 'verbal-reading-comprehension',
    label: 'Domain 3 (Verbal): Reading Comprehension & Arguments',
    shortLabel: 'Verbal: Reading & Arguments',
    examWeightRange: '~50% of Verbal Reasoning (passages and critical-reasoning arguments)',
    weight: 40 / 220,
    topics: [
      'V3.1 Main Idea, Primary Purpose, and Organization',
      'V3.2 Explicit Details, Evidence, and Sentence Function',
      'V3.3 Logical Inference, Author Tone, and Application',
      'V3.4 Argument Assumptions, Strengthen, Weaken, and Paradox',
    ],
    sectionMap: { 'V3.1': 0, 'V3.2': 1, 'V3.3': 2, 'V3.4': 3 },
  },
  {
    number: 4,
    sectionGroup: 'quantitative-reasoning',
    id: 'quant-arithmetic-algebra',
    label: 'Domain 4 (Quant): Arithmetic, Number Properties & Algebra',
    shortLabel: 'Quant: Arithmetic & Algebra',
    examWeightRange: '~40% of Quantitative Reasoning (number theory, percents, algebra)',
    weight: 40 / 220,
    topics: [
      'Q1.1 Integers, Divisibility, Remainders, and Primes',
      'Q1.2 Fractions, Percents, Ratios, and Work Rates',
      'Q1.3 Linear Equations, Inequalities, and Systems',
      'Q1.4 Quadratics, Exponents, Radicals, and Functions',
    ],
    sectionMap: { 'Q1.1': 0, 'Q1.2': 1, 'Q1.3': 2, 'Q1.4': 3 },
  },
  {
    number: 5,
    sectionGroup: 'quantitative-reasoning',
    id: 'quant-geometry',
    label: 'Domain 5 (Quant): Geometry & Coordinate Plane',
    shortLabel: 'Quant: Geometry & Coordinates',
    examWeightRange: '~25% of Quantitative Reasoning (triangles, circles, solids, lines)',
    weight: 34 / 220,
    topics: [
      'Q2.1 Lines, Angles, Triangles, and Polygons',
      'Q2.2 Circles, Arcs, Sectors, and Inscribed Figures',
      'Q2.3 Three-Dimensional Solids and Volume Scaling',
      'Q2.4 Coordinate Plane: Slope, Distance, and Regions',
    ],
    sectionMap: { 'Q2.1': 0, 'Q2.2': 1, 'Q2.3': 2, 'Q2.4': 3 },
  },
  {
    number: 6,
    sectionGroup: 'quantitative-reasoning',
    id: 'quant-data-analysis',
    label: 'Domain 6 (Quant): Data Analysis, Probability & Comparison',
    shortLabel: 'Quant: Data & Comparisons',
    examWeightRange: '~35% of Quantitative Reasoning (statistics, probability, QC bounds)',
    weight: 36 / 220,
    topics: [
      'Q3.1 Mean, Median, Weighted Averages, and Standard Deviation',
      'Q3.2 Counting, Permutations, Combinations, and Overlapping Sets',
      'Q3.3 Probability, Independence, and Normal Distributions',
      'Q3.4 Quantitative Comparison and Boundary Case Testing',
    ],
    sectionMap: { 'Q3.1': 0, 'Q3.2': 1, 'Q3.3': 2, 'Q3.4': 3 },
  },
];

const OFFICIAL_TOPIC_IDS = GRE_UNITS.flatMap((u) => u.topics.map((t) => t.split(' ')[0]));

const GRE_SOURCE_CATALOG = [
  {
    id: 'ets-gre-overview',
    title: 'GRE General Test Content and Structure Overview',
    organization: 'Educational Testing Service (ETS)',
    url: GRE_OVERVIEW_URL,
    credibility: 'Official public overview detailing the shorter GRE General Test structure across Analytical Writing, Verbal Reasoning, and Quantitative Reasoning.',
  },
  {
    id: 'ets-gre-verbal',
    title: 'GRE General Test Verbal Reasoning Measure Overview',
    organization: 'Educational Testing Service (ETS)',
    url: GRE_VERBAL_URL,
    credibility: 'Official public specification of GRE Reading Comprehension, Text Completion, and Sentence Equivalence question formats and skills.',
  },
  {
    id: 'ets-gre-quant',
    title: 'GRE General Test Quantitative Reasoning Measure Overview',
    organization: 'Educational Testing Service (ETS)',
    url: GRE_QUANT_URL,
    credibility: 'Official public specification of GRE Arithmetic, Algebra, Geometry, Data Analysis, Quantitative Comparison, and on-screen calculator rules.',
  },
  {
    id: 'ets-gre-awa',
    title: 'GRE General Test Analytical Writing Measure Overview',
    organization: 'Educational Testing Service (ETS)',
    url: GRE_AWA_URL,
    credibility: 'Official public overview of the 30-minute Analyze an Issue essay task and holistic analytical writing evaluation criteria.',
  },
  {
    id: 'openstax-math',
    title: 'OpenStax Mathematics Open Textbooks',
    organization: 'OpenStax (Rice University)',
    url: OPENSTAX_MATH_URL,
    credibility: 'Peer-reviewed open-access algebra, geometry, combinatorics, and statistics references used to cross-check mathematical properties and proofs.',
  },
  {
    id: 'purdue-owl-academic',
    title: 'Purdue Online Writing Lab: Academic Writing and Logic',
    organization: 'Purdue University',
    url: PURDUE_OWL_ACADEMIC_URL,
    credibility: 'Widely cited academic writing and argument structure reference covering thesis development, evidence framing, and scholarly register.',
  },
];

const SECTION_HEADINGS_BY_UNIT = {
  1: [
    'Single-Blank Context Signals and Lexical Precision',
    'Contrast, Concession, and Irony Pivots',
    'Double-Blank Interdependent Clause Logic',
    'Triple-Blank Paragraph Cohesion and Scope',
  ],
  2: [
    'Synonymous Meaning and Exact Academic Register',
    'Contrast and Qualification Equivalence Cues',
    'Secondary Academic Meanings in Context',
    'Eliminating Near-Synonyms and Tone Traps',
  ],
  3: [
    'Main Idea, Primary Purpose, and Passage Architecture',
    'Explicit Details, Evidence, and Sentence Function',
    'Logical Inference, Author Attitude, and Transfer',
    'Short-Argument Assumptions, Strengthen, and Weaken',
  ],
  4: [
    'Integers, Divisibility, Remainders, and Prime Factorization',
    'Fractions, Percents, Ratios, and Combined Work Rates',
    'Linear Equations, Absolute Value, Inequalities, and Systems',
    'Quadratics, Exponents, Radicals, and Algebraic Functions',
  ],
  5: [
    'Lines, Angles, Special Triangles, and Regular Polygons',
    'Circles, Arcs, Sectors, Chords, and Inscribed Figures',
    'Three-Dimensional Solids, Surface Area, and Volume Scaling',
    'Coordinate Plane: Slope, Midpoint, Distance, and Regions',
  ],
  6: [
    'Mean, Median, Weighted Averages, and Standard Deviation',
    'Counting Principles, Permutations, Combinations, and Sets',
    'Probability Rules, Independence, and Normal Distributions',
    'Quantitative Comparison and Boundary Case Testing (ZONEF)',
  ],
};

const sectionMetaByTopic = new Map();
for (const unit of GRE_UNITS) {
  const chId = `gre-ch-${String(unit.number).padStart(2, '0')}`;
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
  if (unitNumber <= 3) {
    return [GRE_OVERVIEW_URL, GRE_VERBAL_URL, GRE_AWA_URL, PURDUE_OWL_ACADEMIC_URL];
  }
  return [GRE_OVERVIEW_URL, GRE_QUANT_URL, GRE_AWA_URL, OPENSTAX_MATH_URL];
}

function sourceDetailsForUnit(unitNumber) {
  const urls = new Set(unitReferences(unitNumber));
  return GRE_SOURCE_CATALOG.filter((src) => urls.has(src.url)).slice(0, 3);
}

module.exports = {
  GRE_OVERVIEW_URL,
  GRE_VERBAL_URL,
  GRE_QUANT_URL,
  GRE_AWA_URL,
  OPENSTAX_MATH_URL,
  PURDUE_OWL_ACADEMIC_URL,
  ALLOWED_HOSTS,
  GRE_SKILLS,
  GRE_UNITS,
  OFFICIAL_TOPIC_IDS,
  GRE_SOURCE_CATALOG,
  SECTION_HEADINGS_BY_UNIT,
  sectionMetaByTopic,
  unitReferences,
  sourceDetailsForUnit,
};
