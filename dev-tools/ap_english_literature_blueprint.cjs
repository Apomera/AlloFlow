#!/usr/bin/env node
'use strict';

// Public AP English Literature & Composition CED blueprint metadata:
// 9 Units cycling Short Fiction I/II/III, Poetry I/II/III, Longer Fiction or Drama I/II/III,
// 6 Big Ideas (CHR, SET, STR, NAR, FIG, LAN), 31 Skills (1.A-7.E), 36 structured unit topics (1.1-9.4).
// 100% original study framework; zero copyrighted College Board questions, passages, literary works, or rubrics.

const CED_URL = 'https://apcentral.collegeboard.org/media/pdf/ap-english-literature-and-composition-course-and-exam-description.pdf';
const COURSE_URL = 'https://apstudents.collegeboard.org/courses/ap-english-literature-and-composition';
const EXAM_URL = 'https://apcentral.collegeboard.org/courses/ap-english-literature-and-composition/exam';
const OPENSTAX_WRITING_URL = 'https://openstax.org/details/books/writing-guide';
const PURDUE_OWL_LIT_URL = 'https://owl.purdue.edu/owl/subject_specific_writing/writing_in_literature/index.html';
const LOC_URL = 'https://www.loc.gov/collections/';
const EDSITEMENT_URL = 'https://edsitement.neh.gov/';

const ALLOWED_HOSTS = new Set([
  'apcentral.collegeboard.org',
  'apstudents.collegeboard.org',
  'openstax.org',
  'owl.purdue.edu',
  'www.loc.gov',
  'edsitement.neh.gov',
]);

const APELIT_BIG_IDEAS = [
  { id: 'CHR', label: 'Character', description: 'Characters in literature allow readers to study and explore a range of values, beliefs, assumptions, biases, and cultural norms represented by those characters.' },
  { id: 'SET', label: 'Setting', description: 'Setting and the details associated with it not only depict a time and place, but also convey values associated with that setting.' },
  { id: 'STR', label: 'Structure', description: 'The arrangement of the parts and sections of a text, the relationship of the parts to each other, and the sequence in which the text reveals information are all structural choices made by a writer that contribute to the reader\'s interpretation of a text.' },
  { id: 'NAR', label: 'Narration', description: 'A narrator\'s or speaker\'s perspective controls the details and emphases that affect how readers experience and interpret a text.' },
  { id: 'FIG', label: 'Figurative Language', description: 'Comparisons, representations, and associations shift meaning from the literal to the figurative and invite readers to interpret a text.' },
  { id: 'LAN', label: 'Literary Argumentation', description: 'Readers establish and communicate their interpretations of literature through arguments supported by textual evidence.' },
];

const APELIT_SKILLS = [
  { id: '1.A', category: 'CHR', bigIdea: 'CHR', label: 'Identify and describe what specific textual details reveal about a character, that character\'s perspective, and that character\'s motives.' },
  { id: '1.B', category: 'CHR', bigIdea: 'CHR', label: 'Explain the function of a character changing or remaining unchanged.' },
  { id: '1.C', category: 'CHR', bigIdea: 'CHR', label: 'Explain the function of contrasting characters.' },
  { id: '1.D', category: 'CHR', bigIdea: 'CHR', label: 'Describe how textual details reveal nuances and complexities in characters\' relationships with one another.' },
  { id: '1.E', category: 'CHR', bigIdea: 'CHR', label: 'Explain how a character\'s own choices, actions, and speech reveal complexities in that character, and explain the function of those complexities.' },
  { id: '2.A', category: 'SET', bigIdea: 'SET', label: 'Identify and describe specific textual details that convey or reveal a setting.' },
  { id: '2.B', category: 'SET', bigIdea: 'SET', label: 'Explain the function of setting in a narrative.' },
  { id: '2.C', category: 'SET', bigIdea: 'SET', label: 'Describe the relationship between a character and a setting.' },
  { id: '3.A', category: 'STR', bigIdea: 'STR', label: 'Identify and describe how plot orders events in a narrative.' },
  { id: '3.B', category: 'STR', bigIdea: 'STR', label: 'Explain the function of a particular sequence of events in a plot.' },
  { id: '3.C', category: 'STR', bigIdea: 'STR', label: 'Explain the function of structure in a text.' },
  { id: '3.D', category: 'STR', bigIdea: 'STR', label: 'Explain the function of contrasts within a text.' },
  { id: '3.E', category: 'STR', bigIdea: 'STR', label: 'Explain the function of a significant event or related set of significant events in a plot.' },
  { id: '3.F', category: 'STR', bigIdea: 'STR', label: 'Explain the function of conflict in a text.' },
  { id: '4.A', category: 'NAR', bigIdea: 'NAR', label: 'Identify and describe the narrator or speaker of a text.' },
  { id: '4.B', category: 'NAR', bigIdea: 'NAR', label: 'Identify and explain the function of point of view in a narrative.' },
  { id: '4.C', category: 'NAR', bigIdea: 'NAR', label: 'Identify and describe details, diction, or syntax in a text that reveal a narrator\'s or speaker\'s perspective.' },
  { id: '4.D', category: 'NAR', bigIdea: 'NAR', label: 'Explain how a narrator\'s reliability affects a narrative.' },
  { id: '5.A', category: 'FIG-W', bigIdea: 'FIG', label: 'Distinguish between the literal and figurative meanings of words and phrases.' },
  { id: '5.B', category: 'FIG-W', bigIdea: 'FIG', label: 'Explain the function of specific words and phrases in a text.' },
  { id: '5.C', category: 'FIG-W', bigIdea: 'FIG', label: 'Identify and explain the function of a symbol.' },
  { id: '5.D', category: 'FIG-W', bigIdea: 'FIG', label: 'Identify and explain the function of an image or imagery.' },
  { id: '6.A', category: 'FIG-C', bigIdea: 'FIG', label: 'Identify and explain the function of a simile.' },
  { id: '6.B', category: 'FIG-C', bigIdea: 'FIG', label: 'Identify and explain the function of a metaphor.' },
  { id: '6.C', category: 'FIG-C', bigIdea: 'FIG', label: 'Identify and explain the function of personification.' },
  { id: '6.D', category: 'FIG-C', bigIdea: 'FIG', label: 'Identify and explain the function of an allusion.' },
  { id: '7.A', category: 'LAN', bigIdea: 'LAN', label: 'Develop a paragraph that includes a claim that requires defense with evidence from the text and the evidence itself.' },
  { id: '7.B', category: 'LAN', bigIdea: 'LAN', label: 'Develop a thesis statement that conveys a defensible claim about an interpretation of literature and that may establish a line of reasoning.' },
  { id: '7.C', category: 'LAN', bigIdea: 'LAN', label: 'Develop commentary that establishes and explains relationships among textual evidence, the line of reasoning, and the thesis.' },
  { id: '7.D', category: 'LAN', bigIdea: 'LAN', label: 'Select and use relevant and sufficient evidence to both develop and support a line of reasoning.' },
  { id: '7.E', category: 'LAN', bigIdea: 'LAN', label: 'Demonstrate control over the elements of composition to communicate clearly.' },
];

const APELIT_UNITS = [
  {
    number: 1,
    id: 'short-fiction-i',
    genre: 'short-fiction',
    label: 'Unit 1: Short Fiction I',
    shortLabel: 'Unit 1: Short Fiction I',
    examWeightRange: '10%-12%',
    weight: 0.11,
    topics: [
      '1.1 Interpreting Character Description and Perspective',
      '1.2 Setting as Physical and Social Context',
      '1.3 Plot Sequence, Conflict, and Exposition',
      '1.4 Narrator Role, Point of View, and Literary Claims',
    ],
    sectionMap: { '1.1': 0, '1.2': 0, '1.3': 1, '1.4': 2 },
  },
  {
    number: 2,
    id: 'poetry-i',
    genre: 'poetry',
    label: 'Unit 2: Poetry I',
    shortLabel: 'Unit 2: Poetry I',
    examWeightRange: '10%-12%',
    weight: 0.11,
    topics: [
      '2.1 Speaker Voice and Character in Poetry',
      '2.2 Poetic Structure, Stanzas, and Contrasts',
      '2.3 Word Choice, Imagery, and Simile/Metaphor',
      '2.4 Drafting Claims and Evidence in Poetry Analysis',
    ],
    sectionMap: { '2.1': 0, '2.2': 1, '2.3': 2, '2.4': 2 },
  },
  {
    number: 3,
    id: 'longer-fiction-or-drama-i',
    genre: 'longer-fiction-drama',
    label: 'Unit 3: Longer Fiction or Drama I',
    shortLabel: 'Unit 3: Longer Fiction/Drama I',
    examWeightRange: '10%-12%',
    weight: 0.11,
    topics: [
      '3.1 Character Motives, Values, and Growth Over Extended Works',
      '3.2 Setting Details Reflecting Social Norms and Values',
      '3.3 Plot Conflicts, Turning Points, and Structural Arcs',
      '3.4 Building a Defensible Thesis and Line of Reasoning',
    ],
    sectionMap: { '3.1': 0, '3.2': 0, '3.3': 1, '3.4': 2 },
  },
  {
    number: 4,
    id: 'short-fiction-ii',
    genre: 'short-fiction',
    label: 'Unit 4: Short Fiction II',
    shortLabel: 'Unit 4: Short Fiction II',
    examWeightRange: '10%-12%',
    weight: 0.11,
    topics: [
      '4.1 Protagonists, Antagonists, and Character Relationships',
      '4.2 Setting Shifts, Atmosphere, and Mood',
      '4.3 Narrative Contrasts, Juxtaposition, and Pacing',
      '4.4 Narrative Distance, Tone, and Perspective Shifts',
    ],
    sectionMap: { '4.1': 0, '4.2': 1, '4.3': 1, '4.4': 2 },
  },
  {
    number: 5,
    id: 'poetry-ii',
    genre: 'poetry',
    label: 'Unit 5: Poetry II',
    shortLabel: 'Unit 5: Poetry II',
    examWeightRange: '10%-12%',
    weight: 0.11,
    topics: [
      '5.1 Closed and Open Poetic Forms, Meter, and Line Breaks',
      '5.2 Connotation, Literal vs. Figurative Meaning, and Allusion',
      '5.3 Extended Metaphor, Personification, and Conceit',
      '5.4 Developing Commentary Linking Poetic Devices to Meaning',
    ],
    sectionMap: { '5.1': 0, '5.2': 1, '5.3': 1, '5.4': 2 },
  },
  {
    number: 6,
    id: 'longer-fiction-or-drama-ii',
    genre: 'longer-fiction-drama',
    label: 'Unit 6: Longer Fiction or Drama II',
    shortLabel: 'Unit 6: Longer Fiction/Drama II',
    examWeightRange: '10%-12%',
    weight: 0.11,
    topics: [
      '6.1 Foil Characters, Alliances, and Changing Relationships',
      '6.2 Non-Linear Plot Structures, Flashbacks, and Foreshadowing',
      '6.3 Unreliable Narration, Irony, and Bias',
      '6.4 Symbols, Motifs, and Thematic Commentary',
    ],
    sectionMap: { '6.1': 0, '6.2': 1, '6.3': 2, '6.4': 2 },
  },
  {
    number: 7,
    id: 'short-fiction-iii',
    genre: 'short-fiction',
    label: 'Unit 7: Short Fiction III',
    shortLabel: 'Unit 7: Short Fiction III',
    examWeightRange: '10%-12%',
    weight: 0.11,
    topics: [
      '7.1 Dynamic vs. Static Characters and Sudden Epiphanies',
      '7.2 Setting Changes Reflecting Internal Conflict',
      '7.3 Narrative Pacing, Suspense, and Structural Resolution',
      '7.4 Complex Symbols, Irony, and Nuanced Literary Claims',
    ],
    sectionMap: { '7.1': 0, '7.2': 0, '7.3': 1, '7.4': 2 },
  },
  {
    number: 8,
    id: 'poetry-iii',
    genre: 'poetry',
    label: 'Unit 8: Poetry III',
    shortLabel: 'Unit 8: Poetry III',
    examWeightRange: '10%-12%',
    weight: 0.11,
    topics: [
      '8.1 Structural Shifts, Volta, and Juxtaposition in Poetry',
      '8.2 Ambiguity, Paradox, and Irony in Poetic Diction',
      '8.3 Conceits, Allusions, and Complex Symbols in Verse',
      '8.4 Qualifying Interpretations and Counterarguments in Poetry',
    ],
    sectionMap: { '8.1': 0, '8.2': 1, '8.3': 1, '8.4': 2 },
  },
  {
    number: 9,
    id: 'longer-fiction-or-drama-iii',
    genre: 'longer-fiction-drama',
    label: 'Unit 9: Longer Fiction or Drama III',
    shortLabel: 'Unit 9: Longer Fiction/Drama III',
    examWeightRange: '10%-14%',
    weight: 0.12,
    topics: [
      '9.1 Complex, Ambiguous, and Conflicted Character Arcs',
      '9.2 Dramatic Structure, Subplots, and Resolution vs. Ambiguity',
      '9.3 Multiple Perspectives, Competing Voices, and Irony',
      '9.4 Synthesizing Sophisticated Literary Arguments Across a Work',
    ],
    sectionMap: { '9.1': 0, '9.2': 1, '9.3': 1, '9.4': 2 },
  },
];

const OFFICIAL_TOPIC_IDS = APELIT_UNITS.flatMap((u) => u.topics.map((t) => t.split(' ')[0]));

const sectionMetaByTopic = new Map();
for (const unit of APELIT_UNITS) {
  const chapterId = `ap-lit-ch-${String(unit.number).padStart(2, '0')}`;
  for (const topicLabel of unit.topics) {
    const topicId = topicLabel.split(' ')[0];
    const secIdx = unit.sectionMap[topicId] ?? 0;
    const sectionId = `${chapterId}-section-${String(secIdx + 1).padStart(2, '0')}`;
    sectionMetaByTopic.set(topicId, {
      unitNumber: unit.number,
      unitId: unit.id,
      genre: unit.genre,
      chapterId,
      sectionId,
      sectionIndex: secIdx,
      sectionLabel: `Unit ${unit.number} · Section ${secIdx + 1}`,
      topicLabel,
    });
  }
}

const APELIT_SOURCE_CATALOG = [
  {
    id: 'cb-aplit-ced',
    title: 'AP English Literature and Composition Course and Exam Description (Public Blueprint)',
    organization: 'College Board',
    url: CED_URL,
    role: 'Public 9-unit spiral (Short Fiction, Poetry, Longer Fiction/Drama I-III), 6 Big Ideas (CHR, SET, STR, NAR, FIG, LAN), and Skills 1.A-7.E only.',
    credibility: 'Primary public course framework published by College Board; zero copyrighted exam passages, poems, questions, or rubrics are reproduced.',
  },
  {
    id: 'cb-aplit-course',
    title: 'AP English Literature and Composition Course Overview',
    organization: 'College Board',
    url: COURSE_URL,
    role: 'Public course overview, literary analysis skill categories, and instructional pacing reference.',
    credibility: 'Official public course information portal maintained by College Board.',
  },
  {
    id: 'cb-aplit-exam',
    title: 'AP English Literature and Composition Exam Information',
    organization: 'College Board',
    url: EXAM_URL,
    role: 'Public exam section structure (55 MCQ in 60 minutes and FRQ 1 Poetry Analysis, FRQ 2 Prose Fiction Analysis, FRQ 3 Literary Argument).',
    credibility: 'Official public exam overview page published by College Board.',
  },
  {
    id: 'openstax-writing-guide',
    title: 'Writing Guide with Handbook',
    organization: 'OpenStax, Rice University',
    url: OPENSTAX_WRITING_URL,
    role: 'Openly licensed college composition and textual analysis guide for thesis design, textual evidence, commentary, and analytical prose.',
    credibility: 'Peer-reviewed openly licensed college textbook published by Rice University.',
  },
  {
    id: 'purdue-owl-literature',
    title: 'Purdue Online Writing Lab (OWL): Writing in Literature',
    organization: 'Purdue University',
    url: PURDUE_OWL_LIT_URL,
    role: 'Public university literary analysis reference covering close reading, poetic form, fiction craft, dramatic elements, and thesis commentary.',
    credibility: 'Widely cited public university literary writing guide maintained by Purdue University.',
  },
  {
    id: 'loc-collections',
    title: 'Library of Congress Digital Collections',
    organization: 'Library of Congress',
    url: LOC_URL,
    role: 'Public archival reference for historical literary contexts, public-domain poetry, drama, and fiction traditions.',
    credibility: 'National public library and primary archival institution of the United States.',
  },
  {
    id: 'neh-edsitement',
    title: 'NEH EDSITEment Literature and Language Arts Resources',
    organization: 'National Endowment for the Humanities',
    url: EDSITEMENT_URL,
    role: 'Public humanities instructional reference for close reading of short fiction, poetry, and drama.',
    credibility: 'Peer-reviewed public humanities education portal supported by the National Endowment for the Humanities.',
  },
];

function unitReferences(unitNumber) {
  if (unitNumber === 1 || unitNumber === 4 || unitNumber === 7) {
    return [CED_URL, PURDUE_OWL_LIT_URL, OPENSTAX_WRITING_URL, EDSITEMENT_URL];
  }
  if (unitNumber === 2 || unitNumber === 5 || unitNumber === 8) {
    return [CED_URL, PURDUE_OWL_LIT_URL, LOC_URL, EDSITEMENT_URL];
  }
  return [CED_URL, PURDUE_OWL_LIT_URL, OPENSTAX_WRITING_URL, LOC_URL];
}

function sourceDetailsForUnit(unitNumber) {
  const urls = new Set(unitReferences(unitNumber));
  return APELIT_SOURCE_CATALOG.filter((s) => urls.has(s.url)).map((s) => ({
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
  PURDUE_OWL_LIT_URL,
  LOC_URL,
  EDSITEMENT_URL,
  ALLOWED_HOSTS,
  APELIT_BIG_IDEAS,
  APELIT_SKILLS,
  APELIT_UNITS,
  OFFICIAL_TOPIC_IDS,
  APELIT_SOURCE_CATALOG,
  sectionMetaByTopic,
  unitReferences,
  sourceDetailsForUnit,
};
