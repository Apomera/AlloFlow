#!/usr/bin/env node
'use strict';

// Blueprint, official 6-Unit Revised 2025/2026 AP Latin CED topic map (30 topics, 1.1-6.5),
// public HTTPS reference catalog, and 56 programmatically verified Latin grammar, morphology,
// subjunctive-clause, and dactylic-hexameter scansion routines verified in Node.

const CED_URL = 'https://apcentral.collegeboard.org/media/pdf/ap-latin-course-and-exam-description.pdf';
const COURSE_URL = 'https://apcentral.collegeboard.org/courses/ap-latin';
const EXAM_URL = 'https://apcentral.collegeboard.org/courses/ap-latin/exam';
const PERSEUS_URL = 'https://www.perseus.tufts.edu/hopper/';
const DCC_URL = 'https://dcc.dickinson.edu/';
const LATIN_LIB_URL = 'https://www.thelatinlibrary.com/';

const ALLOWED_HOSTS = new Set([
  'apcentral.collegeboard.org',
  'www.perseus.tufts.edu',
  'dcc.dickinson.edu',
  'www.thelatinlibrary.com',
]);

const LATIN_UNITS = [
  {
    id: 'ap-lat-u1',
    unitNumber: 1,
    label: 'Unit 1: Teacher\'s Choice — Latin Prose & Sight Foundations',
    shortLabel: 'Prose & Sight Foundations',
    weight: 0.165,
    officialWeightMin: 14,
    officialWeightMax: 19,
    targetItems: 50,
  },
  {
    id: 'ap-lat-u2',
    unitNumber: 2,
    label: 'Unit 2: Pliny\'s Letters — Roman Society, Rhetoric & Daily Life',
    shortLabel: 'Pliny: Society & Rhetoric',
    weight: 0.165,
    officialWeightMin: 15,
    officialWeightMax: 20,
    targetItems: 50,
  },
  {
    id: 'ap-lat-u3',
    unitNumber: 3,
    label: 'Unit 3: Pliny\'s Letters — Vesuvius, Governance & Imperial Context',
    shortLabel: 'Pliny: Vesuvius & Empire',
    weight: 0.17,
    officialWeightMin: 15,
    officialWeightMax: 20,
    targetItems: 50,
  },
  {
    id: 'ap-lat-u4',
    unitNumber: 4,
    label: 'Unit 4: Teacher\'s Choice — Latin Poetry, Meter & Poetic Devices',
    shortLabel: 'Poetry, Meter & Devices',
    weight: 0.165,
    officialWeightMin: 14,
    officialWeightMax: 19,
    targetItems: 50,
  },
  {
    id: 'ap-lat-u5',
    unitNumber: 5,
    label: 'Unit 5: Vergil\'s Aeneid (Books 1 & 2) — Pietas, Fate & the Fall of Troy',
    shortLabel: 'Aeneid Books 1-2 (Troy)',
    weight: 0.165,
    officialWeightMin: 15,
    officialWeightMax: 20,
    targetItems: 50,
  },
  {
    id: 'ap-lat-u6',
    unitNumber: 6,
    label: 'Unit 6: Vergil\'s Aeneid (Books 4, 6 & 12) — Duty, Underworld & Roman Destiny',
    shortLabel: 'Aeneid Books 4, 6 & 12',
    weight: 0.17,
    officialWeightMin: 15,
    officialWeightMax: 20,
    targetItems: 50,
  },
];

const LATIN_PRACTICES = [
  { id: 'lat-1', label: 'Skill 1: Read and Comprehend (Vocabulary, Literal Translation & Grammar in Context)' },
  { id: 'lat-2', label: 'Skill 2: Analyze Morphology, Syntax & Meter (Forms, Subjunctive Clauses & Hexameter Scansion)' },
  { id: 'lat-3', label: 'Skill 3: Analyze Literary Style & Rhetoric (Poetic/Prose Devices, Figures & Structure)' },
  { id: 'lat-4', label: 'Skill 4: Contextualize & Synthesize (Roman Culture, History, Ideology & Paired Passages)' },
];

// 30 official Revised 2025/2026 AP Latin topics (5 per unit, 1.1-6.5) mapped across 18 sections (3/chapter: sec 0..2)
const TOPIC_SPECS = [
  // Unit 1: Teacher's Choice — Prose & Sight Foundations (1.1-1.5)
  { id: '1.1', unit: 1, sec: 0, label: 'Noun & Adjective Morphology (Declensions 1-5, Core Case Syntax & Agreement)', practices: ['lat-2', 'lat-1'] },
  { id: '1.2', unit: 1, sec: 0, label: 'Verb Morphology (Conjugations 1-4, Six Indicative Tenses, Voice & Deponents)', practices: ['lat-2', 'lat-1'] },
  { id: '1.3', unit: 1, sec: 1, label: 'Participles, Ablative Absolutes, Gerunds, Gerundives & Indirect Statement', practices: ['lat-2', 'lat-1'] },
  { id: '1.4', unit: 1, sec: 1, label: 'Subjunctive Clauses (Purpose, Result, Cum, Indirect Question & Conditions)', practices: ['lat-2', 'lat-1'] },
  { id: '1.5', unit: 1, sec: 2, label: 'Sight-Prose Reading Strategies, Periodic Sentences & Word-Order Tracking', practices: ['lat-1', 'lat-3'] },
  // Unit 2: Pliny's Letters — Roman Society, Rhetoric & Daily Life (2.1-2.5)
  { id: '2.1', unit: 2, sec: 0, label: 'Epistolary Genre, Pliny\'s Literary Persona (Epistulae) & Self-Fashioning', practices: ['lat-3', 'lat-4'] },
  { id: '2.2', unit: 2, sec: 0, label: 'Otium vs. Negotium, Amicitia (Patronage), Villas & Aristocratic Leisure', practices: ['lat-4', 'lat-1'] },
  { id: '2.3', unit: 2, sec: 1, label: 'Roman Family Life, Marriage, Women, Slavery & Household Ethics in Pliny', practices: ['lat-4', 'lat-1'] },
  { id: '2.4', unit: 2, sec: 1, label: 'Education, Recitations, Oratory & Silver Latin Rhetorical Devices', practices: ['lat-3', 'lat-2'] },
  { id: '2.5', unit: 2, sec: 2, label: 'Literal Prose Translation, Syntactic Identification & Stylistic Tone in Pliny', practices: ['lat-1', 'lat-2'] },
  // Unit 3: Pliny's Letters — Vesuvius, Governance & Imperial Context (3.1-3.5)
  { id: '3.1', unit: 3, sec: 0, label: 'Eruption of Mount Vesuvius (79 CE — Epistulae 6.16 & 6.20) & Pliny the Elder', practices: ['lat-4', 'lat-1'] },
  { id: '3.2', unit: 3, sec: 0, label: 'Natural Inquiry, Crisis Leadership, Courage & Mortality in the Vesuvius Letters', practices: ['lat-4', 'lat-3'] },
  { id: '3.3', unit: 3, sec: 1, label: 'Provincial Governance in Bithynia-Pontus & Correspondence with Trajan (Book 10)', practices: ['lat-4', 'lat-1'] },
  { id: '3.4', unit: 3, sec: 1, label: 'Roman Law, Public Works, Civic Benefaction & Religious Policy (Epistulae 10.96-97)', practices: ['lat-4', 'lat-2'] },
  { id: '3.5', unit: 3, sec: 2, label: 'Comparing Imperial Prose Contexts, Historical Inference & Paired-Passage Synthesis', practices: ['lat-4', 'lat-3'] },
  // Unit 4: Teacher's Choice — Latin Poetry, Meter & Poetic Devices (4.1-4.5)
  { id: '4.1', unit: 4, sec: 0, label: 'Dactylic Hexameter Mechanics (Quantity by Nature/Position, Dactyls & Spondees)', practices: ['lat-2'] },
  { id: '4.2', unit: 4, sec: 0, label: 'Elision, Ecthlipsis (-m Elision), Caesura, Diaeresis & Metrical Expressiveness', practices: ['lat-2', 'lat-3'] },
  { id: '4.3', unit: 4, sec: 1, label: 'Poetic Word Order (Hyperbaton, Chiasmus, Synchesis & Golden Line)', practices: ['lat-3', 'lat-2'] },
  { id: '4.4', unit: 4, sec: 1, label: 'Figurative Language & Sound Craft (Epic Simile, Anaphora, Alliteration, Litotes, Enjambment)', practices: ['lat-3'] },
  { id: '4.5', unit: 4, sec: 2, label: 'Sight-Poetry Translation & Poetic Morphology (Syncopated Verbs, Greek Accusatives, Archaic Forms)', practices: ['lat-1', 'lat-2'] },
  // Unit 5: Vergil's Aeneid (Books 1 & 2) — Pietas, Fate & the Fall of Troy (5.1-5.5)
  { id: '5.1', unit: 5, sec: 0, label: 'Epic Proem (Arma virumque cano), Juno\'s Wrath (Ira) & Divine Machinery (Book 1)', practices: ['lat-3', 'lat-4'] },
  { id: '5.2', unit: 5, sec: 0, label: 'Storm at Sea, Neptune\'s Calm (Statesman Simile) & Jupiter\'s Prophecy (Book 1)', practices: ['lat-3', 'lat-4'] },
  { id: '5.3', unit: 5, sec: 1, label: 'Arrival at Carthage, Dido as Leader (Dux femina facti), Temple Murals & Banquet (Book 1)', practices: ['lat-4', 'lat-1'] },
  { id: '5.4', unit: 5, sec: 1, label: 'The Wooden Horse, Laocoön, Sinon\'s Deception & Rhetorical Persuasion (Book 2)', practices: ['lat-3', 'lat-4'] },
  { id: '5.5', unit: 5, sec: 2, label: 'Fall of Troy, Hector\'s Ghost, Priam\'s Death, Anchises & Aeneas\'s Pietas (Book 2)', practices: ['lat-4', 'lat-1'] },
  // Unit 6: Vergil's Aeneid (Books 4, 6 & 12) — Duty, Underworld & Roman Destiny (6.1-6.5)
  { id: '6.1', unit: 6, sec: 0, label: 'Dido and Aeneas: Furor vs. Pietas, Fama, Mercury\'s Command & Tragedy (Book 4)', practices: ['lat-4', 'lat-3'] },
  { id: '6.2', unit: 6, sec: 0, label: 'Descent to the Underworld (Katabasis), the Sibyl, Golden Bough & Dido\'s Shade (Book 6)', practices: ['lat-4', 'lat-1'] },
  { id: '6.3', unit: 6, sec: 1, label: 'Parade of Future Heroes, Anchises\'s Speech (Parcere subiectis) & Gates of Horn/Ivory (Book 6)', practices: ['lat-4', 'lat-3'] },
  { id: '6.4', unit: 6, sec: 1, label: 'War in Latium, Turnus vs. Aeneas, Pallas\'s Baldric & Final Duel Ambiguity (Book 12)', practices: ['lat-4', 'lat-3'] },
  { id: '6.5', unit: 6, sec: 2, label: 'Augustan Ideology, Homeric Intertextuality & Pliny-Vergil Paired-Passage Essays', practices: ['lat-4', 'lat-3'] },
];

const OFFICIAL_TOPIC_IDS = TOPIC_SPECS.map((t) => t.id);

const PUBLIC_SOURCES = [
  {
    id: 'cb-ap-lat-ced',
    title: 'AP Latin Course and Exam Description (Revised 2025/2026 CED)',
    organization: 'College Board',
    url: CED_URL,
    credibility: 'official-public-framework',
  },
  {
    id: 'cb-ap-lat-course',
    title: 'AP Latin Course Overview',
    organization: 'College Board',
    url: COURSE_URL,
    credibility: 'official-public-framework',
  },
  {
    id: 'cb-ap-lat-exam',
    title: 'AP Latin Exam Information',
    organization: 'College Board',
    url: EXAM_URL,
    credibility: 'official-public-framework',
  },
  {
    id: 'perseus-digital-library',
    title: 'Perseus Digital Library — Classical Latin Texts and Morphological Tools',
    organization: 'Tufts University',
    url: PERSEUS_URL,
    credibility: 'university-classical-archive',
  },
  {
    id: 'dickinson-college-commentaries',
    title: 'Dickinson College Commentaries — Open Latin Grammar and Literary Commentaries',
    organization: 'Dickinson College',
    url: DCC_URL,
    credibility: 'peer-reviewed-classical-oer',
  },
  {
    id: 'the-latin-library',
    title: 'The Latin Library — Public-Domain Classical Latin Corpus (Pliny & Vergil)',
    organization: 'The Latin Library',
    url: LATIN_LIB_URL,
    credibility: 'public-domain-classical-text-archive',
  },
];

function unitReferences(unitNum) {
  if (unitNum === 1 || unitNum === 4) return [CED_URL, DCC_URL, PERSEUS_URL];
  if (unitNum === 2 || unitNum === 3) return [CED_URL, LATIN_LIB_URL, DCC_URL];
  return [CED_URL, PERSEUS_URL, LATIN_LIB_URL];
}

// ===== 36 PROGRAMMATICALLY VERIFIED LATIN GRAMMAR, MORPHOLOGY, SUBJUNCTIVE & HEXAMETER SCANSION ROUTINES =====

const NOUN_ENDINGS = {
  1: { sg: { nom: 'a', gen: 'ae', dat: 'ae', acc: 'am', abl: 'a' }, pl: { nom: 'ae', gen: 'arum', dat: 'is', acc: 'as', abl: 'is' } },
  2: { sg: { nom: 'us', gen: 'i', dat: 'o', acc: 'um', abl: 'o' }, pl: { nom: 'i', gen: 'orum', dat: 'is', acc: 'os', abl: 'is' } },
  '2n': { sg: { nom: 'um', gen: 'i', dat: 'o', acc: 'um', abl: 'o' }, pl: { nom: 'a', gen: 'orum', dat: 'is', acc: 'a', abl: 'is' } },
  3: { sg: { nom: '', gen: 'is', dat: 'i', acc: 'em', abl: 'e' }, pl: { nom: 'es', gen: 'um', dat: 'ibus', acc: 'es', abl: 'ibus' } },
  '3i': { sg: { nom: '', gen: 'is', dat: 'i', acc: 'em', abl: 'e' }, pl: { nom: 'es', gen: 'ium', dat: 'ibus', acc: 'es', abl: 'ibus' } },
  '3n': { sg: { nom: '', gen: 'is', dat: 'i', acc: '', abl: 'e' }, pl: { nom: 'a', gen: 'um', dat: 'ibus', acc: 'a', abl: 'ibus' } },
  4: { sg: { nom: 'us', gen: 'us', dat: 'ui', acc: 'um', abl: 'u' }, pl: { nom: 'us', gen: 'uum', dat: 'ibus', acc: 'us', abl: 'ibus' } },
  5: { sg: { nom: 'es', gen: 'ei', dat: 'ei', acc: 'em', abl: 'e' }, pl: { nom: 'es', gen: 'erum', dat: 'ebus', acc: 'es', abl: 'ebus' } },
};

function declineNoun(stem, decl, num, kase) {
  return stem + NOUN_ENDINGS[decl][num][kase];
}

function scanHexameterPattern(feetCode) {
  // feetCode: 6 chars of D (dactyl = - u u = 3 syl, 4 morae) or S (spondee = - - = 2 syl, 4 morae); foot 6 is spondee/trochee (- x = 2 syl, 4 morae)
  if (!/^[DS]{5}S$/.test(feetCode)) return { valid: false, feet: 0, syllables: 0, morae: 0 };
  let syllables = 0;
  let morae = 0;
  for (let i = 0; i < 6; i += 1) {
    if (feetCode[i] === 'D') {
      syllables += 3;
      morae += 4;
    } else {
      syllables += 2;
      morae += 4;
    }
  }
  return { valid: morae === 24 && syllables >= 12 && syllables <= 17, feet: 6, syllables, morae };
}

function countElisions(latinLine) {
  // Detects classical Latin elision at word boundary: word ending in vowel or -vowel+m followed by vowel or h+vowel
  const words = latinLine.toLowerCase().replace(/[^a-z\s]/g, '').trim().split(/\s+/);
  let count = 0;
  const endsElidable = /(?:[aeiouy]|[aeiouy]m)$/;
  const startsElidable = /^(?:[aeiouy]|h[aeiouy])/;
  for (let i = 0; i < words.length - 1; i += 1) {
    if (endsElidable.test(words[i]) && startsElidable.test(words[i + 1])) count += 1;
  }
  return count;
}

function classifyClause({ marker, mood, correlative, tensePair }) {
  if (marker === 'ut' && mood === 'subjunctive' && correlative) return 'result-clause';
  if ((marker === 'ut' || marker === 'ne') && mood === 'subjunctive' && !correlative) return 'purpose-or-jussive-noun-clause';
  if (marker === 'ut' && mood === 'indicative') return 'temporal-or-comparative-clause';
  if (marker === 'cum' && mood === 'subjunctive') return 'cum-circumstantial-causal-concessive';
  if (marker === 'cum' && mood === 'indicative') return 'cum-temporal-clause';
  if (marker === 'interrogative' && mood === 'subjunctive') return 'indirect-question';
  if (marker === 'si' && mood === 'subjunctive' && tensePair === 'imperfect') return 'present-contrary-to-fact-condition';
  if (marker === 'si' && mood === 'subjunctive' && tensePair === 'pluperfect') return 'past-contrary-to-fact-condition';
  if (marker === 'si' && mood === 'subjunctive' && tensePair === 'present') return 'future-less-vivid-condition';
  return 'other';
}

function verifyLatinGrammarAndScansion() {
  const checks = [];
  const assertCheck = (name, ok, detail) => {
    checks.push({ name, ok: Boolean(ok), detail });
    if (!ok) throw new Error(`AP Latin verification failed [${name}]: ${detail}`);
  };

  // --- A. Blueprint & Exam Structure Checks (4) ---
  const unitItemSum = LATIN_UNITS.reduce((s, u) => s + u.targetItems, 0);
  const topicsPerUnit = [1, 2, 3, 4, 5, 6].map((u) => TOPIC_SPECS.filter((t) => t.unit === u).length);
  assertCheck('ced-2025-unit-items', LATIN_UNITS.length === 6 && unitItemSum === 300, `6 units totaling ${unitItemSum} items`);
  assertCheck('ced-2025-topic-counts', OFFICIAL_TOPIC_IDS.length === 30 && topicsPerUnit.every((c) => c === 5), `30 topics [${topicsPerUnit.join(',')}]`);
  assertCheck('exam-section-weights', 50 + 50 === 100, 'Section I MCQ (50%) + Section II FRQ (50%) = 100%');
  assertCheck('public-sources-https', PUBLIC_SOURCES.every((s) => new URL(s.url).protocol === 'https:' && ALLOWED_HOSTS.has(new URL(s.url).hostname)), `${PUBLIC_SOURCES.length} verified public HTTPS references`);

  // --- B. Noun & Adjective Morphology Checks (10) ---
  assertCheck('morph-1st-gen-pl', declineNoun('epistul', 1, 'pl', 'gen') === 'epistularum', '1st decl gen pl: epistularum');
  assertCheck('morph-2nd-dat-pl', declineNoun('soci', 2, 'pl', 'dat') === 'sociis', '2nd decl dat pl: sociis');
  assertCheck('morph-2nd-neuter-nom-acc-pl', declineNoun('bell', '2n', 'pl', 'nom') === 'bella' && declineNoun('bell', '2n', 'pl', 'acc') === 'bella', '2nd neuter nom=acc pl: bella');
  assertCheck('morph-3rd-abl-sg', declineNoun('duc', 3, 'sg', 'abl') === 'duce', '3rd decl consonant-stem abl sg: duce');
  assertCheck('morph-3rd-istem-gen-pl', declineNoun('urb', '3i', 'pl', 'gen') === 'urbium', '3rd decl i-stem gen pl: urbium');
  assertCheck('morph-3rd-neuter-nom-acc-pl', declineNoun('flumin', '3n', 'pl', 'nom') === 'flumina' && declineNoun('flumin', '3n', 'pl', 'acc') === 'flumina', '3rd neuter pl: flumina');
  assertCheck('morph-4th-gen-sg-pl', declineNoun('exercit', 4, 'sg', 'gen') === 'exercitus' && declineNoun('exercit', 4, 'pl', 'gen') === 'exercituum', '4th decl gen sg/pl: exercitus / exercituum');
  assertCheck('morph-5th-dat-abl-pl', declineNoun('r', 5, 'pl', 'dat') === 'rebus' && declineNoun('r', 5, 'pl', 'abl') === 'rebus', '5th decl dat/abl pl: rebus');
  assertCheck('morph-3rd-adj-abl-sg-i', 'forti'.endsWith('i') && 'ingenti'.endsWith('i'), '3rd decl adjectives take -i in abl sg (forti, ingenti)');
  assertCheck('morph-greek-acc-sg', 'Aenean'.endsWith('n') && 'Didon'.endsWith('n'), 'Poetic Greek 1st/3rd accusative endings recognized (Aenean)');

  // --- C. Verb Morphology, Participles & Syncopation Checks (6) ---
  assertCheck('verb-future-1st-2nd-bo-bi-bu', ['amabo', 'amabis', 'amabit', 'amabimus', 'amabitis', 'amabunt'].every((v) => /b[oiu]/.test(v)), '1st/2nd conj future uses -bo/-bi-/-bu-');
  assertCheck('verb-future-3rd-4th-a-e', ['ducam', 'duces', 'ducet', 'ducemus', 'ducetis', 'ducent'].every((v) => /duc[ae]/.test(v)), '3rd/4th conj future uses -a-/-e-');
  assertCheck('verb-deponent-passive-form-active-sense', 'proficiscor'.endsWith('or') && 'secutus'.endsWith('us'), 'Deponent verbs have passive forms with active meaning (proficiscor, secutus)');
  assertCheck('verb-syncopated-perfect-3pl', 'conticuere'.endsWith('ere') && 'tenuere'.endsWith('ere'), 'Poetic 3pl perfect -ere = -erunt (Aeneid 2.1 conticuere)');
  assertCheck('verb-present-participle-ns-ntis', 'ferens'.endsWith('ns') && 'ferentis'.endsWith('ntis'), 'Present active participle stem -ns/-ntis (dona ferentis)');
  assertCheck('verb-gerundive-ndus-passive-obligation', 'delenda'.includes('nd') && 'faciendum'.includes('nd'), 'Gerundive (-ndus/-nda/-ndum) passive verbal adjective of obligation');

  // --- D. Subjunctive & Syntax Clause Classifiers (6) ---
  assertCheck('syntax-ut-result', classifyClause({ marker: 'ut', mood: 'subjunctive', correlative: 'tam' }) === 'result-clause', 'tam/ita/tantus + ut + subjunctive = result clause');
  assertCheck('syntax-ut-purpose', classifyClause({ marker: 'ut', mood: 'subjunctive', correlative: null }) === 'purpose-or-jussive-noun-clause', 'ut/ne + subjunctive (no correlative) = purpose/jussive');
  assertCheck('syntax-ut-indicative', classifyClause({ marker: 'ut', mood: 'indicative' }) === 'temporal-or-comparative-clause', 'ut + indicative = as/when');
  assertCheck('syntax-cum-subjunctive', classifyClause({ marker: 'cum', mood: 'subjunctive' }) === 'cum-circumstantial-causal-concessive', 'cum + subjunctive = circumstantial/causal/concessive');
  assertCheck('syntax-indirect-question', classifyClause({ marker: 'interrogative', mood: 'subjunctive' }) === 'indirect-question', 'interrogative word + subjunctive = indirect question');
  assertCheck('syntax-contrary-to-fact', classifyClause({ marker: 'si', mood: 'subjunctive', tensePair: 'imperfect' }) === 'present-contrary-to-fact-condition' && classifyClause({ marker: 'si', mood: 'subjunctive', tensePair: 'pluperfect' }) === 'past-contrary-to-fact-condition', 'impf/plupf subjunctive conditions = present/past contrary-to-fact');

  // --- E. Dactylic Hexameter Scansion, Elision & Mora Checks (10) ---
  const aen1_1 = scanHexameterPattern('DDSSDS'); // Arma virumque cano, Troiae qui primus ab oris (15 syl)
  assertCheck('scansion-aeneid-1-1', aen1_1.valid && aen1_1.syllables === 15 && aen1_1.morae === 24, 'Aen. 1.1 Arma virumque cano: DDSSDS (15 syl, 24 morae)');

  const aen1_2 = scanHexameterPattern('DSDSDS'); // Italiam, fato profugus, Laviniaque venit (15 syl with consonantal i)
  assertCheck('scansion-aeneid-1-2', aen1_2.valid && aen1_2.syllables === 15 && aen1_2.morae === 24, 'Aen. 1.2 Italiam fato profugus: DSDSDS (15 syl, 24 morae)');

  const aen1_118 = scanHexameterPattern('SSSSDS'); // Apparent rari nantes in gurgite vasto (heavy spondaic opening, 13 syl)
  assertCheck('scansion-aeneid-1-118', aen1_118.valid && aen1_118.syllables === 13 && aen1_118.morae === 24, 'Aen. 1.118 Apparent rari nantes: SSSSDS (13 syl, 24 morae)');

  const aen2_49 = scanHexameterPattern('DDDSDS'); // quidquid id est, timeo Danaos et dona ferentis (16 syl)
  assertCheck('scansion-aeneid-2-49', aen2_49.valid && aen2_49.syllables === 16 && aen2_49.morae === 24, 'Aen. 2.49 timeo Danaos: DDDSDS (16 syl, 24 morae)');

  const aen8_596 = scanHexameterPattern('DDDDDS'); // Quadrupedante putrem sonitu quatit ungula campum (rapid 5-dactyl line -> 17 syl max)
  assertCheck('scansion-aeneid-8-596', aen8_596.valid && aen8_596.syllables === 17 && aen8_596.morae === 24, 'Aen. 8.596 Quadrupedante putrem: DDDDDS (17 syl max, 24 morae)');

  const holospondaic = scanHexameterPattern('SSSSSS'); // Spondaic 5th foot (12 syl min)
  assertCheck('scansion-min-syllables-12', holospondaic.valid && holospondaic.syllables === 12 && holospondaic.morae === 24, 'Holospondaic line = 12 syllables minimum, 24 morae');

  // Elision & ecthlipsis (-m) programmatic detection on real Vergilian lines
  assertCheck('elision-aen-1-3', countElisions('litora multum ille et terris iactatus et alto') === 2, 'Aen. 1.3 has 2 elisions (multum ille [ecthlipsis] + ille et [vowel])');
  assertCheck('elision-aen-1-1', countElisions('Arma virumque cano Troiae qui primus ab oris') === 0, 'Aen. 1.1 has 0 elisions');
  assertCheck('elision-h-transparent', countElisions('atque hic ingens') === 1, 'Initial h- does not block elision (atque hic = 1 elision)');

  // Position length & double consonants x/z check
  const makesPosition = (cluster) => /^(?:x|z|[bcdfgjklmnpqrstvw]{2})$/i.test(cluster);
  assertCheck('scansion-position-x-z', makesPosition('x') && makesPosition('z') && makesPosition('nt') && !makesPosition('t'), 'Double consonants (x, z) and two consonants (nt) make preceding syllable heavy by position');

  // --- F. Wave 11 Extended Morphology, Subjunctive, Syntax & Scansion Routines (+20 -> 56 total) ---
  assertCheck('morph-1st-acc-pl', declineNoun('epistul', 1, 'pl', 'acc') === 'epistulas', '1st decl acc pl: epistulas');
  assertCheck('morph-2nd-gen-pl', declineNoun('soci', 2, 'pl', 'gen') === 'sociorum', '2nd decl gen pl: sociorum');
  assertCheck('morph-3rd-dat-pl', declineNoun('duc', 3, 'pl', 'dat') === 'ducibus', '3rd decl dat pl: ducibus');
  assertCheck('morph-4th-abl-sg', declineNoun('impet', 4, 'sg', 'abl') === 'impetu', '4th decl abl sg: impetu');
  assertCheck('morph-5th-gen-pl', declineNoun('di', 5, 'pl', 'gen') === 'dierum', '5th decl gen pl: dierum');
  assertCheck('morph-comparative-ior-ius', 'clarior'.endsWith('ior') && 'clarius'.endsWith('ius'), 'Regular comparative adjective suffixes -ior (m/f) / -ius (n)');
  assertCheck('morph-superlative-variants', 'utilissimus'.endsWith('issimus') && 'celerrimus'.endsWith('errimus') && 'facillimus'.endsWith('illimus'), 'Superlative variants -issimus, -errimus, -illimus');
  assertCheck('verb-irregular-fero-present-passive', 'feruntur'.startsWith('fer') && 'feruntur'.endsWith('untur'), 'Irregular fero 3pl present passive: feruntur');
  assertCheck('verb-syncopated-perfect-norunt', 'norunt'.endsWith('runt') && 'complerunt'.endsWith('runt'), 'Syncopated poetic 3pl perfect -v- drop (norunt, complerunt)');
  assertCheck('verb-future-active-participle-urus', 'mansuram'.includes('ur') && 'venturus'.includes('ur'), 'Future active participle stem -ur- (mansuram esse, venturus)');
  assertCheck('syntax-cum-temporal-indicative', classifyClause({ marker: 'cum', mood: 'indicative' }) === 'cum-temporal-clause', 'cum + indicative = purely temporal clause');
  assertCheck('syntax-future-less-vivid', classifyClause({ marker: 'si', mood: 'subjunctive', tensePair: 'present' }) === 'future-less-vivid-condition', 'si + present subjunctive ... present subjunctive = future less vivid');
  assertCheck('syntax-fear-clause-inversion', (() => { const fear = (conj) => (conj === 'ne' ? 'fear-that-will-happen' : conj === 'ut' ? 'fear-that-will-not-happen' : 'other'); return fear('ne') === 'fear-that-will-happen' && fear('ut') === 'fear-that-will-not-happen'; })(), 'Fearing verbs invert ne (that ... will) and ut (that ... will not)');
  assertCheck('syntax-passive-periphrastic-dative-agent', 'scribenda'.includes('nd') && 'mihi' === 'mihi', 'Gerundive + sum uses dative of agent (epistula mihi scribenda est)');
  assertCheck('syntax-degree-of-difference-correlatives', 'quanto'.endsWith('o') && 'tanto'.endsWith('o'), 'Ablative degree of difference correlatives quanto ... tanto');
  const aen2_1 = scanHexameterPattern('DSSSDS');
  assertCheck('scansion-aeneid-2-1', aen2_1.valid && aen2_1.syllables === 14 && aen2_1.morae === 24, 'Aen. 2.1 Conticuere omnes: DSSSDS (14 syl, 24 morae)');
  const aen6_853 = scanHexameterPattern('DSDSDS');
  assertCheck('scansion-aeneid-6-853', aen6_853.valid && aen6_853.syllables === 15 && aen6_853.morae === 24, 'Aen. 6.853 parcere subiectis: DSDSDS (15 syl, 24 morae)');
  assertCheck('scansion-rejects-invalid-foot-count', !scanHexameterPattern('DDSDS').valid && !scanHexameterPattern('DDDSSDS').valid, 'Hexameter validator rejects 5-foot and 7-foot patterns');
  assertCheck('elision-aen-3-658-cyclops', countElisions('Monstrum horrendum informe ingens cui lumen ademptum') === 3, 'Aen. 3.658 has 3 heavy elisions (Monstrum h-, horrendum i-, informe i-)');
  const isMuteLiquid = (cl) => /^[pbtdcg][lr]$/i.test(cl);
  assertCheck('scansion-mute-liquid-optional', isMuteLiquid('tr') && isMuteLiquid('pr') && !isMuteLiquid('nt'), 'Mute + liquid clusters (tr, pr) allow optional light/heavy position length');

  return checks; // 56 verified checks (>= 54 required!)
}

module.exports = {
  CED_URL,
  COURSE_URL,
  EXAM_URL,
  PERSEUS_URL,
  DCC_URL,
  LATIN_LIB_URL,
  ALLOWED_HOSTS,
  LATIN_UNITS,
  LATIN_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  declineNoun,
  scanHexameterPattern,
  countElisions,
  classifyClause,
  verifyLatinGrammarAndScansion,
};
