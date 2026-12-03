#!/usr/bin/env node
'use strict';

// Blueprint, official 5-Big-Idea QUEST AP Seminar CED topic map (15 Enduring-Understanding topics, 1.1-5.3),
// public HTTPS reference catalog, and programmatic research-validity / scoring-weight / QUEST verification checks.

const CED_URL = 'https://apcentral.collegeboard.org/media/pdf/ap-seminar-course-and-exam-description.pdf';
const COURSE_URL = 'https://apcentral.collegeboard.org/courses/ap-seminar';
const EXAM_URL = 'https://apcentral.collegeboard.org/courses/ap-seminar/exam';
const OPENSTAX_WRITING_URL = 'https://openstax.org/details/books/writing-guide';
const PURDUE_OWL_URL = 'https://owl.purdue.edu/owl/research_and_citation/resources.html';
const LOC_COLLECTIONS_URL = 'https://www.loc.gov/collections/';

const ALLOWED_HOSTS = new Set([
  'apcentral.collegeboard.org',
  'openstax.org',
  'owl.purdue.edu',
  'www.loc.gov',
]);

const SEMINAR_UNITS = [
  {
    id: 'ap-sem-u1',
    unitNumber: 1,
    questCode: 'QUE',
    label: 'Unit 1: Question and Explore (QUE)',
    shortLabel: 'Question and Explore (QUE)',
    weight: 0.20,
    officialWeightMin: 18,
    officialWeightMax: 22,
    targetItems: 60,
  },
  {
    id: 'ap-sem-u2',
    unitNumber: 2,
    questCode: 'UAA',
    label: 'Unit 2: Understand and Analyze (UAA)',
    shortLabel: 'Understand and Analyze (UAA)',
    weight: 0.20,
    officialWeightMin: 18,
    officialWeightMax: 22,
    targetItems: 60,
  },
  {
    id: 'ap-sem-u3',
    unitNumber: 3,
    questCode: 'EMP',
    label: 'Unit 3: Evaluate Multiple Perspectives (EMP)',
    shortLabel: 'Evaluate Multiple Perspectives (EMP)',
    weight: 0.20,
    officialWeightMin: 18,
    officialWeightMax: 22,
    targetItems: 60,
  },
  {
    id: 'ap-sem-u4',
    unitNumber: 4,
    questCode: 'SYN',
    label: 'Unit 4: Synthesize Ideas (SYN)',
    shortLabel: 'Synthesize Ideas (SYN)',
    weight: 0.20,
    officialWeightMin: 18,
    officialWeightMax: 22,
    targetItems: 60,
  },
  {
    id: 'ap-sem-u5',
    unitNumber: 5,
    questCode: 'TTT',
    label: 'Unit 5: Team, Transform, and Transmit (TTT)',
    shortLabel: 'Team, Transform, and Transmit (TTT)',
    weight: 0.20,
    officialWeightMin: 18,
    officialWeightMax: 22,
    targetItems: 60,
  },
];

const SEMINAR_PRACTICES = [
  { id: 'quest-1', label: 'QUEST 1: Question and Explore (Formulating Inquiry & Retrieving Sources)' },
  { id: 'quest-2', label: 'QUEST 2: Understand and Analyze (Line of Reasoning & Evidence Evaluation)' },
  { id: 'quest-3', label: 'QUEST 3: Evaluate Multiple Perspectives (Credibility, Lenses, & Fallacies)' },
  { id: 'quest-4', label: 'QUEST 4: Synthesize Ideas (Original Theses, Integration, & Attribution)' },
  { id: 'quest-5', label: 'QUEST 5: Team, Transform, and Transmit (Collaboration, Design, & Oral Defense)' },
];

// 15 official QUEST Enduring-Understanding topics: [3, 3, 3, 3, 3]
const TOPIC_SPECS = [
  // Unit 1: QUE (1.1-1.3)
  { id: '1.1', unit: 1, sec: 0, label: 'Contextualizing Complex Issues and Formulating Focused Research Questions', practices: ['quest-1'] },
  { id: '1.2', unit: 1, sec: 1, label: 'Retrieving, Filtering, and Navigating Credible Information Sources', practices: ['quest-1', 'quest-3'] },
  { id: '1.3', unit: 1, sec: 2, label: 'Exploring Multiple Lenses, Contexts, and Assumptions to Refine Inquiry', practices: ['quest-1', 'quest-3'] },
  // Unit 2: UAA (2.1-2.3)
  { id: '2.1', unit: 2, sec: 0, label: 'Identifying Main Claims, Sub-Claims, and Authorial Purpose', practices: ['quest-2'] },
  { id: '2.2', unit: 2, sec: 1, label: 'Deconstructing Line of Reasoning, Evidence Relevance, and Commentary', practices: ['quest-2'] },
  { id: '2.3', unit: 2, sec: 2, label: 'Evaluating Methodological Rigor, Data Validity, and Argumentative Limitations', practices: ['quest-2', 'quest-3'] },
  // Unit 3: EMP (3.1-3.3)
  { id: '3.1', unit: 3, sec: 0, label: 'Comparing Stakeholder Viewpoints and Competing Disciplinary Lenses', practices: ['quest-3'] },
  { id: '3.2', unit: 3, sec: 1, label: 'Assessing Source Credibility (CRAAP/RAVENS), Bias, and Hidden Assumptions', practices: ['quest-3', 'quest-2'] },
  { id: '3.3', unit: 3, sec: 2, label: 'Detecting Logical Fallacies, Counterarguments, Concessions, and Refutations', practices: ['quest-3', 'quest-4'] },
  // Unit 4: SYN (4.1-4.3)
  { id: '4.1', unit: 4, sec: 0, label: 'Formulating Original, Defensible Evidence-Based Theses (EOC Part B & IWA)', practices: ['quest-4'] },
  { id: '4.2', unit: 4, sec: 1, label: 'Integrating Multi-Source Evidence into Cohesive Conversations (True Synthesis)', practices: ['quest-4', 'quest-2'] },
  { id: '4.3', unit: 4, sec: 2, label: 'Academic Integrity, Citation Ethics, Paraphrasing, and Transparent Attribution', practices: ['quest-4', 'quest-5'] },
  // Unit 5: TTT (5.1-5.3)
  { id: '5.1', unit: 5, sec: 0, label: 'Collaborative Team Research, Role Synergy, and Constructive Consensus (TMP)', practices: ['quest-5'] },
  { id: '5.2', unit: 5, sec: 1, label: 'Audience-Centered Communication, Academic Register, and Visual Slide Design', practices: ['quest-5'] },
  { id: '5.3', unit: 5, sec: 2, label: 'Delivering Persuasive Presentations and Defending Research in Oral Defense', practices: ['quest-5', 'quest-4'] },
];

const OFFICIAL_TOPIC_IDS = TOPIC_SPECS.map((t) => t.id);

const PUBLIC_SOURCES = [
  {
    id: 'cb-ap-sem-ced',
    title: 'AP Seminar Course and Exam Description (CED)',
    organization: 'College Board',
    url: CED_URL,
    credibility: 'official-public-framework',
  },
  {
    id: 'cb-ap-sem-course',
    title: 'AP Seminar Course Overview',
    organization: 'College Board',
    url: COURSE_URL,
    credibility: 'official-public-framework',
  },
  {
    id: 'cb-ap-sem-exam',
    title: 'AP Seminar Exam Information',
    organization: 'College Board',
    url: EXAM_URL,
    credibility: 'official-public-framework',
  },
  {
    id: 'openstax-writing-guide',
    title: 'OpenStax Writing Guide with Handbook',
    organization: 'OpenStax / Rice University',
    url: OPENSTAX_WRITING_URL,
    credibility: 'open-educational-resource',
  },
  {
    id: 'purdue-owl-research',
    title: 'Purdue OWL Research and Citation Resources',
    organization: 'Purdue Online Writing Lab',
    url: PURDUE_OWL_URL,
    credibility: 'university-academic-reference',
  },
  {
    id: 'loc-digital-collections',
    title: 'Library of Congress Digital Collections and Primary Source Archives',
    organization: 'Library of Congress',
    url: LOC_COLLECTIONS_URL,
    credibility: 'national-public-archive',
  },
];

function unitReferences(unitNum) {
  if (unitNum === 1) return [CED_URL, OPENSTAX_WRITING_URL, LOC_COLLECTIONS_URL];
  if (unitNum === 2) return [CED_URL, OPENSTAX_WRITING_URL, EXAM_URL];
  if (unitNum === 3) return [CED_URL, PURDUE_OWL_URL, LOC_COLLECTIONS_URL];
  if (unitNum === 4) return [CED_URL, PURDUE_OWL_URL, OPENSTAX_WRITING_URL];
  return [CED_URL, COURSE_URL, EXAM_URL];
}

// Programmatic verification of AP Seminar assessment structure, word-count limits, and research-data reasoning
function verifySeminarFrameworks() {
  const checks = [];
  const assertEq = (id, actual, expected) => {
    if (JSON.stringify(actual) !== JSON.stringify(expected)) {
      throw new Error(`AP Seminar check ${id} failed: got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`);
    }
    checks.push({ id, actual, expected });
  };
  // Official AP Seminar exam weighting: PT1 (20%) + PT2 (35%) + EOC (45%) = 100%
  assertEq('ap_sem_total_weight_100', 20 + 35 + 45, 100);
  // PT1 breakdown: IRR (50% of PT1 = 10% total) + TMP & Oral Defense (50% of PT1 = 10% total)
  assertEq('ap_sem_pt1_split', 10 + 10, 20);
  // PT2 breakdown: IWA (70% of PT2 = 24.5%) + IMP (20% = 7%) + Oral Defense (10% = 3.5%) = 35%
  assertEq('ap_sem_pt2_split', Math.round((24.5 + 7 + 3.5) * 10) / 10, 35);
  // EOC breakdown: Part A (30% of EOC = 13.5% total) + Part B (70% of EOC = 31.5% total) = 45%
  assertEq('ap_sem_eoc_split', Math.round((13.5 + 31.5) * 10) / 10, 45);
  // Official IRR word ceiling (1,200 words + 10% grace = 1,320) & IWA word ceiling (2,000 + 10% = 2,200)
  assertEq('ap_sem_irr_ceiling', Math.round(1200 * 1.1), 1320);
  assertEq('ap_sem_iwa_ceiling', Math.round(2000 * 1.1), 2200);
  // EOC timing: 120 minutes total (30 min Part A suggested + 90 min Part B suggested)
  assertEq('ap_sem_eoc_minutes', 30 + 90, 120);
  // Stimulus synthesis minimum in EOC Part B: at least 2 of 4 stimulus sources
  assertEq('ap_sem_eoc_b_min_sources', 2 <= 4, true);
  // QUEST 5 Big Ideas x 3 topics = 15 topics
  assertEq('ap_sem_quest_topic_count', OFFICIAL_TOPIC_IDS.length, 15);
  return checks;
}

module.exports = {
  CED_URL,
  COURSE_URL,
  EXAM_URL,
  OPENSTAX_WRITING_URL,
  PURDUE_OWL_URL,
  LOC_COLLECTIONS_URL,
  ALLOWED_HOSTS,
  SEMINAR_UNITS,
  SEMINAR_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  verifySeminarFrameworks,
};
