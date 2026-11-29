#!/usr/bin/env node
'use strict';

// Public Digital SAT Foundation Pilot blueprint metadata:
// 8 Official Content Domains (4 Reading & Writing + 4 Math), 24 Domain Topics,
// 6 Core Reasoning Skills (DSAT1-DSAT6), and reputable public HTTPS sources.
// 100% original study framework; zero copyrighted College Board passages, questions, or rubrics.

const SAT_OVERVIEW_URL = 'https://satsuite.collegeboard.org/sat/whats-on-the-test';
const SAT_RW_URL = 'https://satsuite.collegeboard.org/sat/whats-on-the-test/reading-writing';
const SAT_MATH_URL = 'https://satsuite.collegeboard.org/sat/whats-on-the-test/math';
const SAT_FRAMEWORK_URL = 'https://satsuite.collegeboard.org/media/pdf/assessment-framework-for-the-digital-sat-suite.pdf';
const OPENSTAX_MATH_URL = 'https://openstax.org/subjects/math';
const PURDUE_OWL_URL = 'https://owl.purdue.edu/owl/general_writing/grammar/index.html';

const ALLOWED_HOSTS = new Set([
  'satsuite.collegeboard.org',
  'openstax.org',
  'owl.purdue.edu',
]);

const DSAT_SKILLS = [
  { id: 'DSAT1', label: 'Lexical & Rhetorical Structure: Determine precise word meaning in context, text purpose, and cross-text relationships.' },
  { id: 'DSAT2', label: 'Evidence & Inference: Identify central ideas, evaluate textual or quantitative support, and complete logical inferences.' },
  { id: 'DSAT3', label: 'Conventions & Revision: Apply standard English clause boundaries, grammar agreement, transitions, and rhetorical synthesis.' },
  { id: 'DSAT4', label: 'Algebraic Modeling & Equivalence: Formulate, solve, and transform linear, nonlinear, quadratic, and exponential models.' },
  { id: 'DSAT5', label: 'Quantitative Data & Probability: Compute rates, percentages, conditional probabilities, spread, and sampling inference.' },
  { id: 'DSAT6', label: 'Geometric & Trigonometric Reasoning: Apply area, volume, similarity, angle theorems, circle equations, and right-triangle trigonometry.' },
];

const DSAT_UNITS = [
  {
    number: 1,
    sectionGroup: 'reading-writing',
    id: 'craft-and-structure',
    label: 'Domain 1 (RW): Craft and Structure',
    shortLabel: 'RW: Craft & Structure',
    examWeightRange: '~28% of Reading & Writing (13-15 Qs)',
    weight: 0.125,
    topics: [
      'RW1.1 Words in Context',
      'RW1.2 Text Structure and Purpose',
      'RW1.3 Cross-Text Connections',
    ],
    sectionMap: { 'RW1.1': 0, 'RW1.2': 1, 'RW1.3': 2 },
  },
  {
    number: 2,
    sectionGroup: 'reading-writing',
    id: 'information-and-ideas',
    label: 'Domain 2 (RW): Information and Ideas',
    shortLabel: 'RW: Information & Ideas',
    examWeightRange: '~26% of Reading & Writing (12-14 Qs)',
    weight: 0.125,
    topics: [
      'RW2.1 Central Ideas and Details',
      'RW2.2 Command of Evidence (Textual and Quantitative)',
      'RW2.3 Logical Inferences',
    ],
    sectionMap: { 'RW2.1': 0, 'RW2.2': 1, 'RW2.3': 2 },
  },
  {
    number: 3,
    sectionGroup: 'reading-writing',
    id: 'standard-english-conventions',
    label: 'Domain 3 (RW): Standard English Conventions',
    shortLabel: 'RW: Standard English Conventions',
    examWeightRange: '~26% of Reading & Writing (11-15 Qs)',
    weight: 0.125,
    topics: [
      'RW3.1 Clause Boundaries and Punctuation',
      'RW3.2 Verb Tense, Agreement, and Pronouns',
      'RW3.3 Modifiers, Parallelism, and Possessives',
    ],
    sectionMap: { 'RW3.1': 0, 'RW3.2': 1, 'RW3.3': 2 },
  },
  {
    number: 4,
    sectionGroup: 'reading-writing',
    id: 'expression-of-ideas',
    label: 'Domain 4 (RW): Expression of Ideas',
    shortLabel: 'RW: Expression of Ideas',
    examWeightRange: '~20% of Reading & Writing (8-12 Qs)',
    weight: 0.125,
    topics: [
      'RW4.1 Rhetorical Synthesis from Research Notes',
      'RW4.2 Logical Transitions',
      'RW4.3 Precision, Concision, and Cohesion',
    ],
    sectionMap: { 'RW4.1': 0, 'RW4.2': 1, 'RW4.3': 2 },
  },
  {
    number: 5,
    sectionGroup: 'math',
    id: 'algebra',
    label: 'Domain 5 (Math): Algebra',
    shortLabel: 'Math: Algebra',
    examWeightRange: '~35% of Math (13-15 Qs)',
    weight: 0.125,
    topics: [
      'M1.1 Linear Equations and Expressions in One Variable',
      'M1.2 Linear Functions, Slope, Intercepts, and Models',
      'M1.3 Systems of Linear Equations and Linear Inequalities',
    ],
    sectionMap: { 'M1.1': 0, 'M1.2': 1, 'M1.3': 2 },
  },
  {
    number: 6,
    sectionGroup: 'math',
    id: 'advanced-math',
    label: 'Domain 6 (Math): Advanced Math',
    shortLabel: 'Math: Advanced Math',
    examWeightRange: '~35% of Math (13-15 Qs)',
    weight: 0.125,
    topics: [
      'M2.1 Equivalent Expressions, Factoring, and Rational Operations',
      'M2.2 Nonlinear Equations, Quadratics, and Discriminants',
      'M2.3 Exponential, Polynomial, and Radical Functions',
    ],
    sectionMap: { 'M2.1': 0, 'M2.2': 1, 'M2.3': 2 },
  },
  {
    number: 7,
    sectionGroup: 'math',
    id: 'problem-solving-and-data-analysis',
    label: 'Domain 7 (Math): Problem-Solving and Data Analysis',
    shortLabel: 'Math: Problem-Solving & Data',
    examWeightRange: '~15% of Math (5-7 Qs)',
    weight: 0.125,
    topics: [
      'M3.1 Ratios, Rates, Proportions, and Unit Conversions',
      'M3.2 Percentages, Growth Factors, and Probability',
      'M3.3 Distributions, Center, Spread, Margin of Error, and Inference',
    ],
    sectionMap: { 'M3.1': 0, 'M3.2': 1, 'M3.3': 2 },
  },
  {
    number: 8,
    sectionGroup: 'math',
    id: 'geometry-and-trigonometry',
    label: 'Domain 8 (Math): Geometry and Trigonometry',
    shortLabel: 'Math: Geometry & Trig',
    examWeightRange: '~15% of Math (5-7 Qs)',
    weight: 0.125,
    topics: [
      'M4.1 Area, Perimeter, Volume, and Similar Figures',
      'M4.2 Lines, Angles, Triangles, and Pythagorean Relations',
      'M4.3 Right-Triangle Trigonometry, Radians, and Circles',
    ],
    sectionMap: { 'M4.1': 0, 'M4.2': 1, 'M4.3': 2 },
  },
];

const OFFICIAL_TOPIC_IDS = DSAT_UNITS.flatMap((u) => u.topics.map((t) => t.split(' ')[0]));

const DSAT_SOURCE_CATALOG = [
  {
    id: 'cb-dsat-overview',
    title: 'Digital SAT Test Structure and Content Overview',
    organization: 'College Board',
    url: SAT_OVERVIEW_URL,
    credibility: 'Official public overview detailing the two-section, multistage adaptive Digital SAT timing, module counts, and content domains.',
  },
  {
    id: 'cb-dsat-rw',
    title: 'Digital SAT Reading and Writing Section Overview',
    organization: 'College Board',
    url: SAT_RW_URL,
    credibility: 'Official public specification of the four Reading and Writing domains, passage lengths, and question-type distributions.',
  },
  {
    id: 'cb-dsat-math',
    title: 'Digital SAT Math Section and Calculator Overview',
    organization: 'College Board',
    url: SAT_MATH_URL,
    credibility: 'Official public specification of the four Math content domains, built-in graphing calculator access, and student-produced responses.',
  },
  {
    id: 'cb-dsat-framework',
    title: 'Assessment Framework for the Digital SAT Suite',
    organization: 'College Board',
    url: SAT_FRAMEWORK_URL,
    credibility: 'Official public psychometric and content framework defining domain weights, text complexity ranges, and skill progressions.',
  },
  {
    id: 'openstax-math',
    title: 'OpenStax Mathematics Open Textbooks',
    organization: 'OpenStax (Rice University)',
    url: OPENSTAX_MATH_URL,
    credibility: 'Peer-reviewed open-access algebra, geometry, trigonometry, and statistics textbooks used to cross-check mathematical definitions and formulas.',
  },
  {
    id: 'purdue-owl-grammar',
    title: 'Purdue Online Writing Lab: Grammar and Mechanics',
    organization: 'Purdue University',
    url: PURDUE_OWL_URL,
    credibility: 'Widely cited academic writing guide covering standard English punctuation, clause boundaries, modifier placement, and verb agreement.',
  },
];

const SECTION_HEADINGS_BY_UNIT = {
  1: ['Precision Vocabulary in Micro-Passages', 'Passage Architecture and Rhetorical Function', 'Synthesizing Paired Short Texts'],
  2: ['Distilling Main Claims and Explicit Details', 'Evaluating Textual and Quantitative Evidence', 'Completing Text-Anchored Logical Inferences'],
  3: ['Clause Boundaries, Semicolons, Colons, and Dashes', 'Subject-Verb Agreement, Tense, and Pronoun Reference', 'Modifiers, Parallelism, and Possessive Forms'],
  4: ['Goal-Driven Rhetorical Synthesis from Notes', 'Choosing Logical Transitions Across Claims', 'Concision, Tone, and Sentence Cohesion'],
  5: ['Solving One-Variable Linear Equations and Expressions', 'Linear Models, Slopes, Intercepts, and Rate Contexts', 'Linear Systems, Special Solutions, and Inequalities'],
  6: ['Factoring, Polynomial Structure, and Rational Equivalence', 'Quadratics, Vertex Form, and Discriminant Analysis', 'Exponential Growth/Decay, Radicals, and Nonlinear Graphs'],
  7: ['Proportional Reasoning, Unit Rates, and Dimensional Conversion', 'Percent Change, Two-Way Tables, and Conditional Probability', 'Mean, Median, Spread, Margin of Error, and Study Design'],
  8: ['Perimeter, Area, Volume, and Scale-Factor Geometry', 'Parallel Lines, Triangle Similarity, and Pythagorean Triples', 'Right-Triangle Trig, Radians, and Circle Standard Form'],
};

const sectionMetaByTopic = new Map();
for (const unit of DSAT_UNITS) {
  const chId = `dsat-ch-${String(unit.number).padStart(2, '0')}`;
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
  if (unitNumber <= 4) {
    return [SAT_OVERVIEW_URL, SAT_RW_URL, SAT_FRAMEWORK_URL, PURDUE_OWL_URL];
  }
  return [SAT_OVERVIEW_URL, SAT_MATH_URL, SAT_FRAMEWORK_URL, OPENSTAX_MATH_URL];
}

function sourceDetailsForUnit(unitNumber) {
  const urls = new Set(unitReferences(unitNumber));
  return DSAT_SOURCE_CATALOG.filter((src) => urls.has(src.url)).slice(0, 3);
}

module.exports = {
  SAT_OVERVIEW_URL,
  SAT_RW_URL,
  SAT_MATH_URL,
  SAT_FRAMEWORK_URL,
  OPENSTAX_MATH_URL,
  PURDUE_OWL_URL,
  ALLOWED_HOSTS,
  DSAT_SKILLS,
  DSAT_UNITS,
  OFFICIAL_TOPIC_IDS,
  DSAT_SOURCE_CATALOG,
  SECTION_HEADINGS_BY_UNIT,
  sectionMetaByTopic,
  unitReferences,
  sourceDetailsForUnit,
};
