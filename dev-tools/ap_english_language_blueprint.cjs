#!/usr/bin/env node
'use strict';

// Public AP English Language & Composition CED blueprint metadata (9 Units, 4 Big Ideas,
// Reading + Writing/Revision skills 1.A-8.C, 36 structured unit topics 1.1-9.4).
// 100% original study framework; zero copyrighted College Board questions, passages, or rubrics.

const CED_URL = 'https://apcentral.collegeboard.org/media/pdf/ap-english-language-and-composition-course-and-exam-description.pdf';
const COURSE_URL = 'https://apstudents.collegeboard.org/courses/ap-english-language-and-composition';
const EXAM_URL = 'https://apcentral.collegeboard.org/courses/ap-english-language-and-composition/exam';
const OPENSTAX_WRITING_URL = 'https://openstax.org/details/books/writing-guide';
const PURDUE_OWL_URL = 'https://owl.purdue.edu/owl/general_writing/academic_writing/index.html';
const LOC_URL = 'https://www.loc.gov/collections/';
const NARA_URL = 'https://www.archives.gov/research/catalog';

const ALLOWED_HOSTS = new Set([
  'apcentral.collegeboard.org',
  'apstudents.collegeboard.org',
  'openstax.org',
  'owl.purdue.edu',
  'www.loc.gov',
  'www.archives.gov',
]);

const APEL_BIG_IDEAS = [
  { id: 'RHS', label: 'Rhetorical Situation', description: 'Individuals write within a particular situation and make strategic writing choices based on exigence, audience, writer, purpose, context, and message.' },
  { id: 'CLE', label: 'Claims and Evidence', description: 'Writers make claims about subjects, rely on evidence that supports reasoning to justify claims, and acknowledge or respond to alternative perspectives.' },
  { id: 'REO', label: 'Reasoning and Organization', description: 'Writers guide understanding of a text\'s lines of reasoning and claims through that text\'s organization, transitions, and methods of development.' },
  { id: 'STL', label: 'Style', description: 'The rhetorical situation informs the strategic stylistic choices writers make in diction, syntax, punctuation, tone, and rhetorical comparisons.' },
];

const APEL_SKILLS = [
  { id: '1.A', category: 'RHS-R', bigIdea: 'RHS', mode: 'reading', label: 'Identify and describe components of the rhetorical situation: exigence, audience, writer, purpose, context, and message.' },
  { id: '1.B', category: 'RHS-R', bigIdea: 'RHS', mode: 'reading', label: 'Explain how an argument demonstrates understanding of an audience\'s beliefs, values, or needs.' },
  { id: '2.A', category: 'RHS-W', bigIdea: 'RHS', mode: 'writing', label: 'Write introductions and conclusions appropriate to the purpose and context of the rhetorical situation.' },
  { id: '2.B', category: 'RHS-W', bigIdea: 'RHS', mode: 'writing', label: 'Demonstrate an understanding of an audience\'s beliefs, values, or needs when drafting and revising.' },
  { id: '3.A', category: 'CLE-R', bigIdea: 'CLE', mode: 'reading', label: 'Identify and explain claims and evidence within an argument.' },
  { id: '3.B', category: 'CLE-R', bigIdea: 'CLE', mode: 'reading', label: 'Identify and describe the overarching thesis of an argument and any indication it provides of the argument\'s structure.' },
  { id: '3.C', category: 'CLE-R', bigIdea: 'CLE', mode: 'reading', label: 'Explain ways claims are qualified through modifiers, counterarguments, and alternative perspectives.' },
  { id: '4.A', category: 'CLE-W', bigIdea: 'CLE', mode: 'writing', label: 'Develop a paragraph that includes a claim and evidence supporting the claim.' },
  { id: '4.B', category: 'CLE-W', bigIdea: 'CLE', mode: 'writing', label: 'Write a thesis statement that requires proof or defense and may preview the structure of the argument.' },
  { id: '4.C', category: 'CLE-W', bigIdea: 'CLE', mode: 'writing', label: 'Qualify a claim using modifiers, counterarguments, or alternative perspectives.' },
  { id: '5.A', category: 'REO-R', bigIdea: 'REO', mode: 'reading', label: 'Describe the line of reasoning and explain whether it supports an argument\'s overarching thesis.' },
  { id: '5.B', category: 'REO-R', bigIdea: 'REO', mode: 'reading', label: 'Explain how the organization of a text creates unity and coherence and reflects a line of reasoning.' },
  { id: '5.C', category: 'REO-R', bigIdea: 'REO', mode: 'reading', label: 'Recognize and explain the use of methods of development to accomplish a purpose.' },
  { id: '6.A', category: 'REO-W', bigIdea: 'REO', mode: 'writing', label: 'Develop a line of reasoning and commentary that explains it throughout an argument.' },
  { id: '6.B', category: 'REO-W', bigIdea: 'REO', mode: 'writing', label: 'Use transitional elements to guide the reader through the line of reasoning of an argument.' },
  { id: '6.C', category: 'REO-W', bigIdea: 'REO', mode: 'writing', label: 'Use appropriate methods of development to advance an argument.' },
  { id: '7.A', category: 'STL-R', bigIdea: 'STL', mode: 'reading', label: 'Explain how word choice, comparisons, and syntax contribute to the specific tone or style of a text.' },
  { id: '7.B', category: 'STL-R', bigIdea: 'STL', mode: 'reading', label: 'Explain how writers create, combine, and place independent and dependent clauses to show relationships between ideas.' },
  { id: '7.C', category: 'STL-R', bigIdea: 'STL', mode: 'reading', label: 'Explain how grammar and mechanics contribute to the clarity and effectiveness of an argument.' },
  { id: '8.A', category: 'STL-W', bigIdea: 'STL', mode: 'writing', label: 'Strategically use words, comparisons, and syntax to convey a specific tone or style in an argument.' },
  { id: '8.B', category: 'STL-W', bigIdea: 'STL', mode: 'writing', label: 'Write sentences that clearly convey ideas and arguments through clause arrangement and subordination.' },
  { id: '8.C', category: 'STL-W', bigIdea: 'STL', mode: 'writing', label: 'Use established conventions of grammar and mechanics to communicate clearly and effectively.' },
];

const APEL_UNITS = [
  {
    number: 1,
    id: 'rhetorical-situation-and-claims',
    label: 'Unit 1: Rhetorical Situation & Claims',
    shortLabel: 'Unit 1: Rhetorical Situation',
    examWeightRange: '10%-12%',
    weight: 0.11,
    topics: [
      '1.1 Identifying Exigence, Purpose, and Context',
      '1.2 Speaker Persona, Audience, and Message',
      '1.3 Identifying Claims and Supporting Evidence',
      '1.4 Drafting Focused Claim-Evidence Paragraphs',
    ],
    sectionMap: { '1.1': 0, '1.2': 0, '1.3': 1, '1.4': 2 },
  },
  {
    number: 2,
    id: 'audience-appeals-and-evidence',
    label: 'Unit 2: Audience Appeals & Organizing Evidence',
    shortLabel: 'Unit 2: Audience & Evidence',
    examWeightRange: '10%-12%',
    weight: 0.11,
    topics: [
      '2.1 Analyzing Audience Beliefs, Values, and Needs',
      '2.2 Tailoring Appeals and Evidence to Specific Audiences',
      '2.3 Evaluating Sufficiency and Relevance of Evidence',
      '2.4 Drafting Defensible Thesis Statements and Evidence Plans',
    ],
    sectionMap: { '2.1': 0, '2.2': 0, '2.3': 1, '2.4': 2 },
  },
  {
    number: 3,
    id: 'line-of-reasoning-and-development',
    label: 'Unit 3: Line of Reasoning & Methods of Development',
    shortLabel: 'Unit 3: Reasoning & Development',
    examWeightRange: '10%-12%',
    weight: 0.11,
    topics: [
      '3.1 Tracing a Line of Reasoning and Commentary',
      '3.2 Linking Evidence to Claims in Student Drafts',
      '3.3 Analyzing Narration and Cause-Effect Development',
      '3.4 Revising with Comparison-Contrast and Definition',
    ],
    sectionMap: { '3.1': 0, '3.2': 0, '3.3': 1, '3.4': 2 },
  },
  {
    number: 4,
    id: 'introductions-conclusions-and-thesis',
    label: 'Unit 4: Introductions, Conclusions & Thesis Refinement',
    shortLabel: 'Unit 4: Intros, Conclusions & Thesis',
    examWeightRange: '10%-12%',
    weight: 0.11,
    topics: [
      '4.1 Rhetorical Functions of Introductions and Hooks',
      '4.2 Crafting Conclusions That Extend Exigence',
      '4.3 Refining Thesis Statements to Preview Structure',
      '4.4 Evaluating Exemplification and Classification Development',
    ],
    sectionMap: { '4.1': 0, '4.2': 0, '4.3': 1, '4.4': 2 },
  },
  {
    number: 5,
    id: 'sustaining-reasoning-and-word-choice',
    label: 'Unit 5: Sustaining Reasoning, Commentary & Word Choice',
    shortLabel: 'Unit 5: Commentary & Diction',
    examWeightRange: '10%-12%',
    weight: 0.11,
    topics: [
      '5.1 Sustaining Coherence Across Body Paragraphs',
      '5.2 Strategic Transitions and Organizational Shifts',
      '5.3 Analyzing Connotation, Diction, and Tone',
      '5.4 Revising Word Choice for Precision and Register',
    ],
    sectionMap: { '5.1': 0, '5.2': 1, '5.3': 2, '5.4': 2 },
  },
  {
    number: 6,
    id: 'qualifying-claims-sources-and-tone',
    label: 'Unit 6: Qualifying Claims, Source Integration & Tone',
    shortLabel: 'Unit 6: Sources, Claims & Tone',
    examWeightRange: '10%-12%',
    weight: 0.11,
    topics: [
      '6.1 Assessing Source Credibility, Bias, and Limitations',
      '6.2 Integrating Quotations, Paraphrases, and Attribution',
      '6.3 Adjusting Claims When New Evidence Complicates a View',
      '6.4 Analyzing Tone Shifts, Irony, and Rhetorical Attitude',
    ],
    sectionMap: { '6.1': 0, '6.2': 0, '6.3': 1, '6.4': 2 },
  },
  {
    number: 7,
    id: 'nuance-syntax-and-counterarguments',
    label: 'Unit 7: Nuance, Syntax & Counterarguments',
    shortLabel: 'Unit 7: Syntax & Counterarguments',
    examWeightRange: '10%-12%',
    weight: 0.11,
    topics: [
      '7.1 Qualifying Claims with Modifiers and Conditions',
      '7.2 Integrating and Addressing Counterarguments',
      '7.3 Clause Coordination, Subordination, and Emphasis',
      '7.4 Punctuation, Mechanics, and Syntactic Clarity',
    ],
    sectionMap: { '7.1': 0, '7.2': 0, '7.3': 1, '7.4': 2 },
  },
  {
    number: 8,
    id: 'audience-adaptation-visual-rhetoric-and-style',
    label: 'Unit 8: Audience Adaptation, Visual/Quantitative Rhetoric & Style',
    shortLabel: 'Unit 8: Visual Rhetoric & Style',
    examWeightRange: '10%-12%',
    weight: 0.11,
    topics: [
      '8.1 Adapting Style and Appeals for Skeptical or Mixed Audiences',
      '8.2 Analyzing Visual, Chart, and Quantitative Rhetoric',
      '8.3 Rhetorical Comparisons: Metaphor, Analogy, and Allusion',
      '8.4 Revising Syntax for Parallelism, Rhythm, and Impact',
    ],
    sectionMap: { '8.1': 0, '8.2': 1, '8.3': 2, '8.4': 2 },
  },
  {
    number: 9,
    id: 'complex-synthesis-concession-and-refutation',
    label: 'Unit 9: Complex Synthesis, Concession & Refutation',
    shortLabel: 'Unit 9: Synthesis & Refutation',
    examWeightRange: '10%-14%',
    weight: 0.12,
    topics: [
      '9.1 Weighing Competing Evidence Across Multiple Sources',
      '9.2 Entering Conversations Through Strategic Concession',
      '9.3 Building Evidence-Based Refutation Without Straw-Manning',
      '9.4 Synthesizing Nuanced Arguments for Public Policy Debates',
    ],
    sectionMap: { '9.1': 0, '9.2': 1, '9.3': 1, '9.4': 2 },
  },
];

const OFFICIAL_TOPIC_IDS = APEL_UNITS.flatMap((u) => u.topics.map((t) => t.split(' ')[0]));

const sectionMetaByTopic = new Map();
for (const unit of APEL_UNITS) {
  const chapterId = `ap-el-ch-${String(unit.number).padStart(2, '0')}`;
  for (const topicLabel of unit.topics) {
    const topicId = topicLabel.split(' ')[0];
    const secIdx = unit.sectionMap[topicId] ?? 0;
    const sectionId = `${chapterId}-section-${String(secIdx + 1).padStart(2, '0')}`;
    sectionMetaByTopic.set(topicId, {
      unitNumber: unit.number,
      unitId: unit.id,
      chapterId,
      sectionId,
      sectionIndex: secIdx,
      sectionLabel: `Unit ${unit.number} · Section ${secIdx + 1}`,
      topicLabel,
    });
  }
}

const APEL_SOURCE_CATALOG = [
  {
    id: 'cb-apel-ced',
    title: 'AP English Language and Composition Course and Exam Description (Public Blueprint)',
    organization: 'College Board',
    url: CED_URL,
    role: 'Public unit sequence, 4 Big Ideas (RHS, CLE, REO, STL), reading/writing skills (1.A-8.C), and exam structure only.',
    credibility: 'Primary public course framework published by College Board; zero copyrighted exam passages, questions, or rubrics are reproduced.',
  },
  {
    id: 'cb-apel-course',
    title: 'AP English Language and Composition Course Overview',
    organization: 'College Board',
    url: COURSE_URL,
    role: 'Public course overview, skill categories, and instructional pacing reference.',
    credibility: 'Official public course information portal maintained by College Board.',
  },
  {
    id: 'cb-apel-exam',
    title: 'AP English Language and Composition Exam Information',
    organization: 'College Board',
    url: EXAM_URL,
    role: 'Public exam section structure (Reading/Writing MCQ and Synthesis, Rhetorical Analysis, Argument FRQs).',
    credibility: 'Official public exam overview page published by College Board.',
  },
  {
    id: 'openstax-writing-guide',
    title: 'Writing Guide with Handbook',
    organization: 'OpenStax, Rice University',
    url: OPENSTAX_WRITING_URL,
    role: 'Openly licensed college composition reference for rhetorical analysis, argumentative reasoning, source integration, and editing conventions.',
    credibility: 'Peer-reviewed openly licensed college composition textbook published by Rice University.',
  },
  {
    id: 'purdue-owl-academic',
    title: 'Purdue Online Writing Lab (OWL): Academic Writing and Rhetoric',
    organization: 'Purdue University',
    url: PURDUE_OWL_URL,
    role: 'Public university writing handbook for thesis development, transitions, synthesis, logical fallacies, style, and mechanics.',
    credibility: 'Widely cited public university rhetoric and composition resource maintained by Purdue University.',
  },
  {
    id: 'loc-collections',
    title: 'Library of Congress Digital Collections',
    organization: 'Library of Congress',
    url: LOC_URL,
    role: 'Public archival reference for historical speeches, civic letters, essays, and visual persuasion artifacts.',
    credibility: 'National public library and primary archival institution of the United States.',
  },
  {
    id: 'nara-catalog',
    title: 'National Archives Catalog',
    organization: 'U.S. National Archives and Records Administration (NARA)',
    url: NARA_URL,
    role: 'Public archival reference for public policy documents, civic debates, and primary rhetoric context.',
    credibility: 'Official federal archival repository preserving verified public records.',
  },
];

function unitReferences(unitNumber) {
  if (unitNumber === 1 || unitNumber === 2) return [CED_URL, OPENSTAX_WRITING_URL, PURDUE_OWL_URL, LOC_URL];
  if (unitNumber === 3 || unitNumber === 4 || unitNumber === 5) return [CED_URL, OPENSTAX_WRITING_URL, PURDUE_OWL_URL];
  if (unitNumber === 6 || unitNumber === 9) return [CED_URL, OPENSTAX_WRITING_URL, PURDUE_OWL_URL, NARA_URL];
  return [CED_URL, OPENSTAX_WRITING_URL, PURDUE_OWL_URL, LOC_URL];
}

function sourceDetailsForUnit(unitNumber) {
  const urls = new Set(unitReferences(unitNumber));
  return APEL_SOURCE_CATALOG.filter((s) => urls.has(s.url)).map((s) => ({
    title: s.title,
    organization: s.organization,
    url: s.url,
    credibility: s.credibility,
    whyReputable: s.credibility,
  }));
}

module.exports = {
  CED_URL,
  COURSE_URL,
  EXAM_URL,
  OPENSTAX_WRITING_URL,
  PURDUE_OWL_URL,
  LOC_URL,
  NARA_URL,
  ALLOWED_HOSTS,
  APEL_BIG_IDEAS,
  APEL_SKILLS,
  APEL_UNITS,
  OFFICIAL_TOPIC_IDS,
  sectionMetaByTopic,
  APEL_SOURCE_CATALOG,
  unitReferences,
  sourceDetailsForUnit,
};
