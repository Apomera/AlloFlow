#!/usr/bin/env node
'use strict';

// Public GED Complete (RLA, Mathematical Reasoning, Science & Social Studies) Foundation Pilot blueprint:
// 4 Official GED Subject Tests (80 + 85 + 70 + 65 = 300 items),
// 4 Native Chapters / 20 Topics (5 per subject test), 6 Reasoning Skills (GS1-GS6),
// and reputable public HTTPS sources (GED Testing Service, Purdue OWL, OpenStax, U.S. National Archives).
// 100% original text-accessible passages, scenarios, and math/science/civics problems; zero copyrighted GED content.

const GED_SUBJECTS_URL = 'https://www.ged.com/about_test/test_subjects/';
const GED_STUDY_GUIDES_URL = 'https://www.ged.com/educators-admins/teaching/classroom_materials/study_guides/';
const PURDUE_OWL_GRAMMAR_URL = 'https://owl.purdue.edu/owl/general_writing/grammar/index.html';
const OPENSTAX_ALGEBRA_URL = 'https://openstax.org/books/elementary-algebra-2e/pages/1-introduction';
const OPENSTAX_BIOLOGY_URL = 'https://openstax.org/books/biology-2e/pages/4-introduction';
const NARA_CONSTITUTION_URL = 'https://www.archives.gov/founding-docs/constitution';

const ALLOWED_HOSTS = new Set([
  'www.ged.com',
  'owl.purdue.edu',
  'openstax.org',
  'www.archives.gov',
]);

const GED_SKILLS = [
  { id: 'GS1', label: 'Close Reading, Main Idea & Textual Evidence: Synthesize central claims, inferences, tone, and structure across workplace, civic, literary, and scientific texts.' },
  { id: 'GS2', label: 'Argument Evaluation, Conventions & Extended Response: Weigh competing evidence, spot logical fallacies, edit grammar/mechanics, and plan source-based essays.' },
  { id: 'GS3', label: 'Quantitative Problem Solving & Data Statistics: Compute ratios, percents, rates, scientific notation, probability, and descriptive statistics with and without a calculator.' },
  { id: 'GS4', label: 'Algebraic Functions & Geometric Measurement: Solve linear, inequality, system, and quadratic models alongside perimeter, area, surface area, volume, and Pythagorean geometry.' },
  { id: 'GS5', label: 'Scientific Inquiry, Experimental Design & Quantitative Science: Evaluate hypotheses, variables, genetics, cellular homeostasis, energy/motion laws, and chemical equations.' },
  { id: 'GS6', label: 'Constitutional Civics, Historical Sources & Economic Analysis: Apply separation of powers, primary-source sourcing, supply/demand, opportunity cost, and demographic data.' },
];

// 4 Official GED Subject Tests (80 + 85 + 70 + 65 = 300 items; 20 topics total, 5 per subject)
const GED_DOMAINS = [
  {
    id: 'ged-rla',
    number: 1,
    sectionGroup: 'reasoning-through-language-arts',
    label: 'Subject 1: Reasoning Through Language Arts (RLA)',
    shortLabel: 'RLA (Reading, Editing & Argument)',
    examWeightRange: '26.7% of GED battery (80 items: informational & literary reading, argument evaluation, editing conventions, extended-response planning)',
    weight: 80 / 300,
    expectedItems: 80,
    topics: [
      'GED1.1 Informational Text Central Ideas, Inferences, Cause-Effect, and Text Structure',
      'GED1.2 Literary Fiction Characterization, Plot Development, Point of View, and Figurative Meaning',
      'GED1.3 Argument Claims, Sufficiency of Evidence, Assumptions, and Logical Fallacies',
      'GED1.4 Standard English Grammar, Sentence Boundaries, Agreement, Modifiers, and Punctuation',
      'GED1.5 Extended-Response Dual-Passage Evidence Comparison, Thesis Craft, and Paragraph Transitions',
    ],
    sectionMap: { 'GED1.1': 0, 'GED1.2': 1, 'GED1.3': 2, 'GED1.4': 3, 'GED1.5': 4 },
  },
  {
    id: 'ged-math',
    number: 2,
    sectionGroup: 'mathematical-reasoning',
    label: 'Subject 2: Mathematical Reasoning',
    shortLabel: 'Mathematical Reasoning',
    examWeightRange: '28.3% of GED battery (85 items: 45% quantitative problem solving & statistics, 55% algebraic functions & geometry)',
    weight: 85 / 300,
    expectedItems: 85,
    topics: [
      'GED2.1 Fractions, Ratios, Proportions, Percents, Unit Rates, Exponents, and Scientific Notation',
      'GED2.2 Mean, Median, Mode, Weighted Averages, Counting Principles, and Compound Probability',
      'GED2.3 Algebraic Expressions, Linear Equations, Multi-Step Inequalities, and Linear Systems',
      'GED2.4 Slope, Linear Graphs, Function Evaluation, Domain/Range, and Quadratic Equations',
      'GED2.5 Polygons, Circles, Composite Area, Prism/Cylinder/Cone/Sphere Volume, and Pythagorean Theorem',
    ],
    sectionMap: { 'GED2.1': 0, 'GED2.2': 1, 'GED2.3': 2, 'GED2.4': 3, 'GED2.5': 4 },
  },
  {
    id: 'ged-science',
    number: 3,
    sectionGroup: 'science',
    label: 'Subject 3: Science',
    shortLabel: 'Science (Life, Physical & Earth)',
    examWeightRange: '23.3% of GED battery (70 items: 40% Life Science, 40% Physical Science, 20% Earth/Space & Experimental Design)',
    weight: 70 / 300,
    expectedItems: 70,
    topics: [
      'GED3.1 Cell Structure, Photosynthesis, Cellular Respiration, Human Body Systems, and Homeostasis',
      'GED3.2 DNA, Mitosis/Meiosis, Mendelian Genetics, Punnett Squares, Natural Selection, and Ecosystems',
      'GED3.3 Kinematics, Newton Laws, Work, Kinetic/Potential Energy, Waves, and Electricity',
      'GED3.4 Atomic Structure, Periodic Trends, Chemical Bonding, Conservation of Mass, and Solutions/pH',
      'GED3.5 Plate Tectonics, Weather/Climate, Biogeochemical Cycles, Astronomy, and Experimental Design',
    ],
    sectionMap: { 'GED3.1': 0, 'GED3.2': 1, 'GED3.3': 2, 'GED3.4': 3, 'GED3.5': 4 },
  },
  {
    id: 'ged-social-studies',
    number: 4,
    sectionGroup: 'social-studies',
    label: 'Subject 4: Social Studies',
    shortLabel: 'Social Studies (Civics, History & Econ)',
    examWeightRange: '21.7% of GED battery (65 items: 50% Civics & Government, 20% U.S. History, 15% Economics, 15% Geography & Data)',
    weight: 65 / 300,
    expectedItems: 65,
    topics: [
      'GED4.1 U.S. Constitution, Separation of Powers, Checks and Balances, Federalism, and Bill of Rights',
      'GED4.2 Elections, Legislative/Judicial Processes, Landmark Supreme Court Precedents, and Civic Duties',
      'GED4.3 U.S. History Primary Sources, Founding Era, Civil War/Reconstruction, Industrialization, and Civil Rights',
      'GED4.4 Scarcity, Opportunity Cost, Supply and Demand, Market Structures, Fiscal/Monetary Policy, and CPI',
      'GED4.5 Human and Physical Geography, Migration, Resource Sustainability, and Civic Statistical Charts',
    ],
    sectionMap: { 'GED4.1': 0, 'GED4.2': 1, 'GED4.3': 2, 'GED4.4': 3, 'GED4.5': 4 },
  },
];

const OFFICIAL_TOPIC_IDS = GED_DOMAINS.flatMap((u) => u.topics.map((t) => t.split(' ')[0]));

const GED_SOURCE_CATALOG = [
  {
    id: 'ged-test-subjects',
    title: 'GED Test Subjects Overview: RLA, Math, Science, and Social Studies',
    organization: 'GED Testing Service',
    url: GED_SUBJECTS_URL,
    credibility: 'Official public overview defining the four GED exam subjects, question formats, timing, and 100–200 scoring tiers.',
  },
  {
    id: 'ged-study-guides',
    title: 'GED Classroom Study Guides and Assessment Targets',
    organization: 'GED Testing Service',
    url: GED_STUDY_GUIDES_URL,
    credibility: 'Official public educator and learner study guides detailing content domains, no-calculator skills, and formula-sheet conventions.',
  },
  {
    id: 'purdue-owl-grammar',
    title: 'Purdue Online Writing Lab (OWL): General Writing, Grammar, and Mechanics',
    organization: 'Purdue University',
    url: PURDUE_OWL_GRAMMAR_URL,
    credibility: 'Authoritative university writing reference covering sentence boundaries, agreement, modifier placement, punctuation, and argumentative structure.',
  },
  {
    id: 'openstax-elementary-algebra',
    title: 'Elementary Algebra 2e: Foundations, Linear Models, Functions, and Quadratics',
    organization: 'OpenStax (Rice University)',
    url: OPENSTAX_ALGEBRA_URL,
    credibility: 'Peer-reviewed open textbook covering quantitative arithmetic, proportions, linear equations, inequalities, slope, systems, and quadratics.',
  },
  {
    id: 'openstax-biology-2e',
    title: 'Biology 2e: Cell Structure, Energetics, Genetics, and Ecological Systems',
    organization: 'OpenStax (Rice University)',
    url: OPENSTAX_BIOLOGY_URL,
    credibility: 'Peer-reviewed open science textbook supporting cellular energetics, Mendelian inheritance, homeostasis, and scientific method analysis.',
  },
  {
    id: 'nara-us-constitution',
    title: 'America Founding Documents: The Constitution of the United States',
    organization: 'U.S. National Archives and Records Administration (NARA)',
    url: NARA_CONSTITUTION_URL,
    credibility: 'Primary federal archival repository for the U.S. Constitution, Bill of Rights, subsequent amendments, and constitutional history.',
  },
];

const sourceByUrl = new Map(GED_SOURCE_CATALOG.map((s) => [s.url, s]));

const sectionMetaByTopic = new Map();
for (const dom of GED_DOMAINS) {
  const chapterId = `ged-ch-${String(dom.number).padStart(2, '0')}`;
  for (const [topicId, secIdx] of Object.entries(dom.sectionMap)) {
    const topicLabel = dom.topics.find((t) => t.startsWith(topicId + ' ')) || topicId;
    sectionMetaByTopic.set(topicId, {
      chapterNumber: dom.number,
      chapterId,
      domainId: dom.id,
      sectionId: `${chapterId}-section-${String(secIdx + 1).padStart(2, '0')}`,
      sectionLabel: topicLabel.slice(topicId.length + 1),
    });
  }
}

function chapterReferences(chapterNum) {
  const map = {
    1: [GED_SUBJECTS_URL, GED_STUDY_GUIDES_URL, PURDUE_OWL_GRAMMAR_URL],
    2: [GED_SUBJECTS_URL, GED_STUDY_GUIDES_URL, OPENSTAX_ALGEBRA_URL],
    3: [GED_SUBJECTS_URL, GED_STUDY_GUIDES_URL, OPENSTAX_BIOLOGY_URL],
    4: [GED_SUBJECTS_URL, GED_STUDY_GUIDES_URL, NARA_CONSTITUTION_URL],
  };
  return map[chapterNum] || map[1];
}

function sourceDetailsForChapter(chapterNum) {
  return chapterReferences(chapterNum).map((url) => {
    const s = sourceByUrl.get(url);
    return { title: s.title, organization: s.organization, url: s.url, credibility: s.credibility };
  });
}

module.exports = {
  GED_SUBJECTS_URL,
  GED_STUDY_GUIDES_URL,
  PURDUE_OWL_GRAMMAR_URL,
  OPENSTAX_ALGEBRA_URL,
  OPENSTAX_BIOLOGY_URL,
  NARA_CONSTITUTION_URL,
  ALLOWED_HOSTS,
  GED_SKILLS,
  GED_DOMAINS,
  OFFICIAL_TOPIC_IDS,
  GED_SOURCE_CATALOG,
  sectionMetaByTopic,
  chapterReferences,
  sourceDetailsForChapter,
};
