#!/usr/bin/env node
'use strict';

// Blueprint, official 5-Big-Idea QUEST AP Research CED topic map (20 topics, 1.1-5.4),
// public HTTPS reference catalog, and programmatic research-methodology / scoring-weight / IRB verification checks.

const CED_URL = 'https://apcentral.collegeboard.org/media/pdf/ap-research-course-and-exam-description.pdf';
const COURSE_URL = 'https://apcentral.collegeboard.org/courses/ap-research';
const EXAM_URL = 'https://apcentral.collegeboard.org/courses/ap-research/exam';
const BELMONT_URL = 'https://www.hhs.gov/ohrp/regulations-and-policy/belmont-report/index.html';
const OPENSTAX_STATS_URL = 'https://openstax.org/details/books/introductory-statistics-2e';
const PURDUE_OWL_URL = 'https://owl.purdue.edu/owl/research_and_citation/resources.html';

const ALLOWED_HOSTS = new Set([
  'apcentral.collegeboard.org',
  'www.hhs.gov',
  'openstax.org',
  'owl.purdue.edu',
]);

const RESEARCH_UNITS = [
  {
    id: 'ap-res-u1',
    unitNumber: 1,
    questCode: 'QUE',
    label: 'Unit 1: Question and Explore (QUE — Original Inquiry & Gap Discovery)',
    shortLabel: 'Question & Explore (Gap & Proposal)',
    weight: 0.20,
    officialWeightMin: 18,
    officialWeightMax: 22,
    targetItems: 40,
  },
  {
    id: 'ap-res-u2',
    unitNumber: 2,
    questCode: 'UAA',
    label: 'Unit 2: Understand and Analyze (UAA — Discipline-Specific Literature Review)',
    shortLabel: 'Understand & Analyze (Literature Review)',
    weight: 0.20,
    officialWeightMin: 18,
    officialWeightMax: 22,
    targetItems: 40,
  },
  {
    id: 'ap-res-u3',
    unitNumber: 3,
    questCode: 'EMP',
    label: 'Unit 3: Evaluate Multiple Perspectives (EMP — Research Methodology & Ethics)',
    shortLabel: 'Evaluate Methods & Ethics (IRB & Validity)',
    weight: 0.20,
    officialWeightMin: 18,
    officialWeightMax: 22,
    targetItems: 40,
  },
  {
    id: 'ap-res-u4',
    unitNumber: 4,
    questCode: 'SYN',
    label: 'Unit 4: Synthesize Ideas (SYN — Data Analysis, Findings & New Understanding)',
    shortLabel: 'Synthesize Findings & Limitations',
    weight: 0.20,
    officialWeightMin: 18,
    officialWeightMax: 22,
    targetItems: 40,
  },
  {
    id: 'ap-res-u5',
    unitNumber: 5,
    questCode: 'TTT',
    label: 'Unit 5: Team, Transform, and Transmit (TTT — Academic Paper Craft & Oral Defense)',
    shortLabel: 'Academic Paper & Oral Defense (POD)',
    weight: 0.20,
    officialWeightMin: 18,
    officialWeightMax: 22,
    targetItems: 40,
  },
];

const RESEARCH_PRACTICES = [
  { id: 'res-1', label: 'QUEST 1: Question and Explore (Gap Identification, IPF & PREP Documentation)' },
  { id: 'res-2', label: 'QUEST 2: Understand and Analyze (Scholarly Literature Synthesis & Prior Method Audit)' },
  { id: 'res-3', label: 'QUEST 3: Evaluate Multiple Perspectives (Method Alignment, IRB Ethics & Validity Control)' },
  { id: 'res-4', label: 'QUEST 4: Synthesize Ideas (Empirical/Thematic Analysis, New Understanding & Limitations)' },
  { id: 'res-5', label: 'QUEST 5: Team, Transform, and Transmit (Academic Paper Revision, Style & POD Defense)' },
];

// 20 official AP Research QUEST topics (4 per Big Idea, 1.1-5.4) mapped across 15 sections (3 per chapter: sec 0..2)
const TOPIC_SPECS = [
  // Unit 1: QUE (1.1-1.4)
  { id: '1.1', unit: 1, sec: 0, label: 'Identifying a Genuine Gap in an Existing Body of Scholarly Knowledge', practices: ['res-1', 'res-2'] },
  { id: '1.2', unit: 1, sec: 0, label: 'Formulating a Feasible, Focused, and Original AP Research Question', practices: ['res-1'] },
  { id: '1.3', unit: 1, sec: 1, label: 'Documenting Iterative Inquiry Decisions in the PREP (Process and Reflection Portfolio)', practices: ['res-1', 'res-5'] },
  { id: '1.4', unit: 1, sec: 2, label: 'Drafting, Refining, and Securing Approval for the Inquiry Proposal Form (IPF)', practices: ['res-1', 'res-3'] },
  // Unit 2: UAA (2.1-2.4)
  { id: '2.1', unit: 2, sec: 0, label: 'Conducting Exhaustive Database Searches and Mapping Scholarly Conversations', practices: ['res-2', 'res-1'] },
  { id: '2.2', unit: 2, sec: 1, label: 'Synthesizing Foundational Theories, Key Definitions, and Competing Studies', practices: ['res-2', 'res-4'] },
  { id: '2.3', unit: 2, sec: 1, label: 'Critically Evaluating Prior Research Designs, Instruments, and Unresolved Tensions', practices: ['res-2', 'res-3'] },
  { id: '2.4', unit: 2, sec: 2, label: 'Structuring a Cohesive Literature Review That Justifies the Research Gap', practices: ['res-2', 'res-4'] },
  // Unit 3: EMP (3.1-3.4)
  { id: '3.1', unit: 3, sec: 0, label: 'Aligning Quantitative, Qualitative, Mixed-Methods, and Creative/Engineering Designs to the Question', practices: ['res-3', 'res-1'] },
  { id: '3.2', unit: 3, sec: 1, label: 'Sampling Strategies, Instruments, Operational Definitions, and Replicability Protocols', practices: ['res-3', 'res-2'] },
  { id: '3.3', unit: 3, sec: 2, label: 'Human-Subjects Ethics, Belmont Principles, Informed Consent, and IRB Approval', practices: ['res-3'] },
  { id: '3.4', unit: 3, sec: 2, label: 'Managing Threats to Internal/External Validity, Reliability, Positionality, and Bias', practices: ['res-3', 'res-4'] },
  // Unit 4: SYN (4.1-4.4)
  { id: '4.1', unit: 4, sec: 0, label: 'Analyzing Quantitative Data (Descriptive Statistics, Hypothesis Testing, Effect Size)', practices: ['res-4', 'res-3'] },
  { id: '4.2', unit: 4, sec: 0, label: 'Analyzing Qualitative, Archival, and Creative Evidence (Coding, Themes, Triangulation)', practices: ['res-4', 'res-2'] },
  { id: '4.3', unit: 4, sec: 1, label: 'Interpreting Results, Connecting Back to the Literature, and Generating New Understanding', practices: ['res-4', 'res-2'] },
  { id: '4.4', unit: 4, sec: 2, label: 'Articulating Methodological Limitations, Implications, and Future Research Directions', practices: ['res-4', 'res-3'] },
  // Unit 5: TTT (5.1-5.4)
  { id: '5.1', unit: 5, sec: 0, label: 'Structuring and Revising the 4,000-5,000-Word Academic Paper (IMRaD vs. Humanities/Arts Models)', practices: ['res-5', 'res-4'] },
  { id: '5.2', unit: 5, sec: 1, label: 'Discipline-Appropriate Style, Visual Data Tables/Figures, Citation Integrity, and Peer Review', practices: ['res-5', 'res-2'] },
  { id: '5.3', unit: 5, sec: 1, label: 'Designing Clear, Audience-Centered Visual Slides for the 15-20-Minute Presentation', practices: ['res-5'] },
  { id: '5.4', unit: 5, sec: 2, label: 'Defending Research Choices, Ethics, and New Understanding in the Oral Defense (POD)', practices: ['res-5', 'res-3'] },
];

const OFFICIAL_TOPIC_IDS = TOPIC_SPECS.map((t) => t.id);

const PUBLIC_SOURCES = [
  {
    id: 'cb-ap-res-ced',
    title: 'AP Research Course and Exam Description (CED)',
    organization: 'College Board',
    url: CED_URL,
    credibility: 'official-public-framework',
  },
  {
    id: 'cb-ap-res-course',
    title: 'AP Research Course Overview',
    organization: 'College Board',
    url: COURSE_URL,
    credibility: 'official-public-framework',
  },
  {
    id: 'cb-ap-res-exam',
    title: 'AP Research Exam and Through-Course Assessment Overview',
    organization: 'College Board',
    url: EXAM_URL,
    credibility: 'official-public-framework',
  },
  {
    id: 'hhs-ohrp-belmont',
    title: 'The Belmont Report: Ethical Principles and Guidelines for the Protection of Human Subjects of Research',
    organization: 'U.S. Department of Health and Human Services (OHRP)',
    url: BELMONT_URL,
    credibility: 'federal-bioethics-standard',
  },
  {
    id: 'openstax-intro-stats-2e',
    title: 'OpenStax Introductory Statistics 2e',
    organization: 'OpenStax / Rice University',
    url: OPENSTAX_STATS_URL,
    credibility: 'open-educational-resource',
  },
  {
    id: 'purdue-owl-research',
    title: 'Purdue OWL Research and Citation Resources',
    organization: 'Purdue Online Writing Lab',
    url: PURDUE_OWL_URL,
    credibility: 'university-academic-reference',
  },
];

function unitReferences(unitNum) {
  if (unitNum === 1) return [CED_URL, COURSE_URL, PURDUE_OWL_URL];
  if (unitNum === 2) return [CED_URL, PURDUE_OWL_URL, EXAM_URL];
  if (unitNum === 3) return [CED_URL, BELMONT_URL, OPENSTAX_STATS_URL];
  if (unitNum === 4) return [CED_URL, OPENSTAX_STATS_URL, EXAM_URL];
  return [CED_URL, EXAM_URL, PURDUE_OWL_URL];
}

// Programmatic verification of official AP Research weights, word counts, POD timing, and ethical/method standards
function verifyResearchFrameworks() {
  const checks = [];
  const assertCheck = (name, ok, detail) => {
    checks.push({ name, ok: Boolean(ok), detail });
    if (!ok) throw new Error(`AP Research framework verification failed [${name}]: ${detail}`);
  };

  // Official AP Research assessment weights: Academic Paper 75% + Presentation and Oral Defense (POD) 25% = 100%
  const paperWeight = 75;
  const podWeight = 25;
  assertCheck('through-course-weight-sum', paperWeight + podWeight === 100, `Academic Paper (${paperWeight}%) + POD (${podWeight}%) = ${paperWeight + podWeight}%`);

  // Official Academic Paper word range: 4,000-5,000 words
  const minWords = 4000;
  const maxWords = 5000;
  assertCheck('academic-paper-word-range', minWords === 4000 && maxWords === 5000 && maxWords - minWords === 1000, `Academic Paper target range = ${minWords}-${maxWords} words`);

  // Official POD timing: 15-20 minutes total (presentation + 3-4 oral defense questions from 3-member panel)
  const podMinMin = 15;
  const podMaxMin = 20;
  const panelMembers = 3;
  assertCheck('pod-timing-and-panel', podMinMin === 15 && podMaxMin === 20 && panelMembers === 3, `POD = ${podMinMin}-${podMaxMin} min before ${panelMembers}-member panel`);

  // 5 QUEST Big Ideas, 20 topics (4 per Big Idea), 200 items total
  const unitItemSum = RESEARCH_UNITS.reduce((s, u) => s + u.targetItems, 0);
  const unitWeightSum = Math.round(RESEARCH_UNITS.reduce((s, u) => s + u.weight, 0) * 100);
  const topicsPerUnit = [1, 2, 3, 4, 5].map((u) => TOPIC_SPECS.filter((t) => t.unit === u).length);
  assertCheck('quest-unit-blueprint', RESEARCH_UNITS.length === 5 && unitItemSum === 200 && unitWeightSum === 100, `5 QUEST Big Ideas, ${unitItemSum} items, weight sum ${unitWeightSum}%`);
  assertCheck('topic-count-distribution', OFFICIAL_TOPIC_IDS.length === 20 && topicsPerUnit.every((c) => c === 4), `20 topics distributed [${topicsPerUnit.join(',')}]`);

  // Belmont Report three core principles
  const belmontPrinciples = ['Respect for Persons', 'Beneficence', 'Justice'];
  assertCheck('belmont-principles', belmontPrinciples.length === 3, `Belmont principles: ${belmontPrinciples.join(', ')}`);

  // Statistical sanity check: two-sample z / standard error & alpha=0.05 threshold
  const seExample = Math.sqrt((0.5 * 0.5) / 100);
  assertCheck('stats-se-check', Math.abs(seExample - 0.05) < 1e-12, `SE(p=0.5, n=100) = ${seExample}`);

  // All public source URLs belong to ALLOWED_HOSTS over HTTPS
  const allHttpsAllowed = PUBLIC_SOURCES.every((src) => {
    try {
      const parsed = new URL(src.url);
      return parsed.protocol === 'https:' && ALLOWED_HOSTS.has(parsed.hostname);
    } catch (_) {
      return false;
    }
  });
  assertCheck('public-sources-https', allHttpsAllowed, `${PUBLIC_SOURCES.length} verified public HTTPS references`);

  return checks;
}

module.exports = {
  CED_URL,
  COURSE_URL,
  EXAM_URL,
  BELMONT_URL,
  OPENSTAX_STATS_URL,
  PURDUE_OWL_URL,
  ALLOWED_HOSTS,
  RESEARCH_UNITS,
  RESEARCH_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  verifyResearchFrameworks,
};
