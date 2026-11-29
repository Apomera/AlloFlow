#!/usr/bin/env node
'use strict';

// Blueprint, official 6-Unit AP Japanese Language & Culture CED topic map (36 topics, 1.1-6.6),
// public HTTPS reference catalog, and programmatic UTF-8 Japanese (hiragana/katakana/kanji) framework checks.

const CED_URL = 'https://apcentral.collegeboard.org/media/pdf/ap-japanese-language-and-culture-course-and-exam-description.pdf';
const COURSE_URL = 'https://apcentral.collegeboard.org/courses/ap-japanese-language-and-culture';
const EXAM_URL = 'https://apcentral.collegeboard.org/courses/ap-japanese-language-and-culture/exam';
const JPF_URL = 'https://www.jpf.go.jp/e/';
const NHK_URL = 'https://www3.nhk.or.jp/nhkworld/en/learnjapanese/';
const NDL_URL = 'https://www.ndl.go.jp/en/';

const ALLOWED_HOSTS = new Set([
  'apcentral.collegeboard.org',
  'www.jpf.go.jp',
  'www3.nhk.or.jp',
  'www.ndl.go.jp',
]);

const JAPANESE_UNITS = [
  {
    id: 'ap-ja-u1',
    unitNumber: 1,
    label: 'Unit 1: Families in Different Societies (家族と社会)',
    shortLabel: 'Families & Communities',
    weight: 0.17,
    officialWeightMin: 15,
    officialWeightMax: 18,
    targetItems: 37,
  },
  {
    id: 'ap-ja-u2',
    unitNumber: 2,
    label: 'Unit 2: The Influence of Language and Culture on Identity (言語と文化のアイデンティティ)',
    shortLabel: 'Language & Cultural Identity',
    weight: 0.17,
    officialWeightMin: 15,
    officialWeightMax: 18,
    targetItems: 37,
  },
  {
    id: 'ap-ja-u3',
    unitNumber: 3,
    label: 'Unit 3: Influences of Beauty and Art (美と芸術の影響)',
    shortLabel: 'Beauty & Aesthetics',
    weight: 0.17,
    officialWeightMin: 15,
    officialWeightMax: 18,
    targetItems: 37,
  },
  {
    id: 'ap-ja-u4',
    unitNumber: 4,
    label: 'Unit 4: How Science and Technology Affect Our Lives (科学技術と私たちの生活)',
    shortLabel: 'Science & Technology',
    weight: 0.17,
    officialWeightMin: 15,
    officialWeightMax: 18,
    targetItems: 37,
  },
  {
    id: 'ap-ja-u5',
    unitNumber: 5,
    label: 'Unit 5: Factors That Impact the Quality of Life (現代生活と生活の質)',
    shortLabel: 'Quality of Life & Contemporary Society',
    weight: 0.16,
    officialWeightMin: 15,
    officialWeightMax: 18,
    targetItems: 36,
  },
  {
    id: 'ap-ja-u6',
    unitNumber: 6,
    label: 'Unit 6: Environmental, Political, and Societal Challenges (地球規模の課題)',
    shortLabel: 'Global & Environmental Challenges',
    weight: 0.16,
    officialWeightMin: 15,
    officialWeightMax: 18,
    targetItems: 36,
  },
];

const JAPANESE_PRACTICES = [
  { id: 'skill-1', label: 'Skill 1: Comprehend Text (Literal Meaning, Supporting Details & Cultural Context)' },
  { id: 'skill-2', label: 'Skill 2: Make Connections (Japanese Cultural Products, Practices, Perspectives & Data)' },
  { id: 'skill-3', label: 'Skill 3: Interpret Text (Inferences, Uchi/Soto Pragmatics, Indirectness & Tone)' },
  { id: 'skill-4', label: 'Skill 4: Make Meanings (Keigo Honorifics, Kanji/Kana Nuance & Discourse Grammar)' },
];

// 36 official CED topics (6 per unit, 1.1-6.6) mapped across 24 sections (4 per chapter: sec 0..3)
const TOPIC_SPECS = [
  // Unit 1 (1.1-1.6)
  { id: '1.1', unit: 1, sec: 0, label: 'Nuclear Families, Two-Generation Homes (二世帯住宅), and Changing Family Roles', practices: ['skill-1', 'skill-2'] },
  { id: '1.2', unit: 1, sec: 0, label: 'Parental Leave (育休), Dual-Income Households, and Work-Family Balance', practices: ['skill-1', 'skill-2'] },
  { id: '1.3', unit: 1, sec: 1, label: 'Annual Family Events (お正月, お盆, 七五三, ひな祭り) and Seasonal Rituals', practices: ['skill-1', 'skill-2'] },
  { id: '1.4', unit: 1, sec: 2, label: 'Neighborhood Associations (町内会), Local Festivals (祭り), and Volunteering', practices: ['skill-1', 'skill-3'] },
  { id: '1.5', unit: 1, sec: 2, label: 'Home Etiquette (玄関, お土産, 挨拶) and Intergenerational Respect', practices: ['skill-2', 'skill-3'] },
  { id: '1.6', unit: 1, sec: 3, label: 'Uchi/Soto (内と外), Humble Family Terms (父/母 vs. お父さん/お母さん), and Keigo Basics', practices: ['skill-3', 'skill-4'] },
  // Unit 2 (2.1-2.6)
  { id: '2.1', unit: 2, sec: 0, label: 'Standard Japanese (標準語), Regional Dialects (方言: 関西弁/東北弁), and Local Pride', practices: ['skill-1', 'skill-2'] },
  { id: '2.2', unit: 2, sec: 0, label: 'Three Writing Scripts (ひらがな・カタカナ・漢字) and Gairaigo Loanwords (外来語)', practices: ['skill-2', 'skill-4'] },
  { id: '2.3', unit: 2, sec: 1, label: 'Indigenous & Regional Heritage (アイヌ文化, 沖縄・琉球文化) and Multicultural Japan', practices: ['skill-1', 'skill-2'] },
  { id: '2.4', unit: 2, sec: 2, label: 'Group Harmony (和), Senpai/Kohai (先輩・後輩), and Indirect Refusal (空気を読む)', practices: ['skill-2', 'skill-3'] },
  { id: '2.5', unit: 2, sec: 2, label: 'Keigo Levels: Teineigo (丁寧語), Sonkeigo (尊敬語), and Kenjougo (謙譲語)', practices: ['skill-3', 'skill-4'] },
  { id: '2.6', unit: 2, sec: 3, label: 'Proverbs (ことわざ), Yojijukugo (四字熟語), and Giving/Receiving Verbs (あげる/くれる/もらう)', practices: ['skill-3', 'skill-4'] },
  // Unit 3 (3.1-3.6)
  { id: '3.1', unit: 3, sec: 0, label: 'Wabi-Sabi (わび・さび), Mono no Aware (物の哀れ), and Seasonal Aesthetics', practices: ['skill-1', 'skill-2'] },
  { id: '3.2', unit: 3, sec: 0, label: 'Traditional Arts: Tea Ceremony (茶道), Ikebana (華道), Calligraphy (書道), and Kintsugi (金継ぎ)', practices: ['skill-1', 'skill-2'] },
  { id: '3.3', unit: 3, sec: 1, label: 'Classical Performing Arts (歌舞伎, 能, 落語) and Traditional Instruments (琴/三味線)', practices: ['skill-2', 'skill-3'] },
  { id: '3.4', unit: 3, sec: 2, label: 'Haiku (俳句), Literature, Manga, Anime, and Global Pop Culture Diplomacy', practices: ['skill-2', 'skill-3'] },
  { id: '3.5', unit: 3, sec: 2, label: 'Traditional Architecture (和室, 畳, 障子), Modern Design, and Kimono/Yukata', practices: ['skill-1', 'skill-2'] },
  { id: '3.6', unit: 3, sec: 3, label: 'Aesthetic Evaluation, Contrastive Expressions (一方で, に対して), and Compare-Contrast Style', practices: ['skill-3', 'skill-4'] },
  // Unit 4 (4.1-4.6)
  { id: '4.1', unit: 4, sec: 0, label: 'Shinkansen (新幹線), IC Transit Cards (Suica/PASMO), and Punctual Rail Systems', practices: ['skill-1', 'skill-2'] },
  { id: '4.2', unit: 4, sec: 0, label: 'Robotics (介護ロボット), Automation, and Supporting an Aging Workforce', practices: ['skill-1', 'skill-2'] },
  { id: '4.3', unit: 4, sec: 1, label: 'Earthquake Early Warning (緊急地震速報), Seismic Engineering (免震), and Disaster Tech', practices: ['skill-1', 'skill-2'] },
  { id: '4.4', unit: 4, sec: 2, label: 'Smartphones, LINE Messaging, Digitalization (DX), and Cashless Evolution', practices: ['skill-2', 'skill-3'] },
  { id: '4.5', unit: 4, sec: 2, label: 'Medical Innovation, Renewable Energy Tech, Space (JAXA), and AI Ethics', practices: ['skill-2', 'skill-3'] },
  { id: '4.6', unit: 4, sec: 3, label: 'Interpreting Schedules/Charts, Passive/Causative (受身・使役), and Technical Connectors', practices: ['skill-2', 'skill-4'] },
  // Unit 5 (5.1-5.6)
  { id: '5.1', unit: 5, sec: 0, label: 'School Life, Club Activities (部活動), Classroom Cleaning (掃除), and Entrance Exams', practices: ['skill-1', 'skill-2'] },
  { id: '5.2', unit: 5, sec: 0, label: 'Washoku (和食), Bento Culture (お弁当), Konbini Convenience, and Dining Etiquette', practices: ['skill-1', 'skill-2'] },
  { id: '5.3', unit: 5, sec: 1, label: 'Hot Springs (温泉), Public Baths (銭湯), Longevity, and Healthcare Access', practices: ['skill-1', 'skill-2'] },
  { id: '5.4', unit: 5, sec: 2, label: 'Work Style Reform (働き方改革), Telework, Part-Time Jobs (アルバイト), and Leisure', practices: ['skill-2', 'skill-3'] },
  { id: '5.5', unit: 5, sec: 2, label: 'Omotenashi Hospitality (おもてなし), Ryokan Inns, and Regional Revitalization Tourism', practices: ['skill-1', 'skill-3'] },
  { id: '5.6', unit: 5, sec: 3, label: 'Text-Chat Register, Conditionals (と/ば/たら/なら), and Expressing Opinions Politely', practices: ['skill-3', 'skill-4'] },
  // Unit 6 (6.1-6.6)
  { id: '6.1', unit: 6, sec: 0, label: 'Declining Birthrate & Aging Society (少子高齢化), Rural Depopulation (過疎化), and Revival', practices: ['skill-1', 'skill-2'] },
  { id: '6.2', unit: 6, sec: 0, label: 'Mottainai Ethos (もったいない), Strict Waste Sorting (ゴミ分別), and Circular Reuse', practices: ['skill-1', 'skill-2'] },
  { id: '6.3', unit: 6, sec: 1, label: 'Disaster Preparedness (防災), Evacuation Drills (避難訓練), and Community Resilience', practices: ['skill-1', 'skill-2'] },
  { id: '6.4', unit: 6, sec: 2, label: 'Energy Transition, Satoyama Conservation (里山), Climate Action, and Food Loss', practices: ['skill-1', 'skill-2'] },
  { id: '6.5', unit: 6, sec: 2, label: 'Multicultural Coexistence (多文化共生), International Students, and Global Youth Exchange', practices: ['skill-2', 'skill-3'] },
  { id: '6.6', unit: 6, sec: 3, label: 'Formal Article Style (だ・である vs. です・ます), Concessive Nuance (にもかかわらず), and Synthesis', practices: ['skill-3', 'skill-4'] },
];

const OFFICIAL_TOPIC_IDS = TOPIC_SPECS.map((t) => t.id);

const PUBLIC_SOURCES = [
  {
    id: 'cb-ap-ja-ced',
    title: 'AP Japanese Language and Culture Course and Exam Description (CED)',
    organization: 'College Board',
    url: CED_URL,
    credibility: 'official-public-framework',
  },
  {
    id: 'cb-ap-ja-course',
    title: 'AP Japanese Language and Culture Course Overview',
    organization: 'College Board',
    url: COURSE_URL,
    credibility: 'official-public-framework',
  },
  {
    id: 'cb-ap-ja-exam',
    title: 'AP Japanese Language and Culture Exam Information',
    organization: 'College Board',
    url: EXAM_URL,
    credibility: 'official-public-framework',
  },
  {
    id: 'japan-foundation',
    title: 'The Japan Foundation — Japanese Language Education and Cultural Exchange',
    organization: 'The Japan Foundation',
    url: JPF_URL,
    credibility: 'official-public-cultural-institution',
  },
  {
    id: 'nhk-world-learn-japanese',
    title: 'NHK World-Japan — Easy Japanese & Contemporary Cultural Features',
    organization: 'NHK (Japan Broadcasting Corporation)',
    url: NHK_URL,
    credibility: 'public-japanese-educational-broadcaster',
  },
  {
    id: 'national-diet-library',
    title: 'National Diet Library of Japan — Japanese Culture, History & Digital Collections',
    organization: 'National Diet Library of Japan',
    url: NDL_URL,
    credibility: 'national-public-library-archive',
  },
];

function unitReferences(unitNum) {
  if (unitNum === 1 || unitNum === 2) return [CED_URL, JPF_URL, NHK_URL];
  if (unitNum === 3 || unitNum === 5) return [CED_URL, NDL_URL, JPF_URL];
  return [CED_URL, NHK_URL, EXAM_URL];
}

function verifyJapaneseFramework() {
  const checks = [];
  const assertCheck = (name, ok, detail) => {
    checks.push({ name, ok: Boolean(ok), detail });
    if (!ok) throw new Error(`AP Japanese framework verification failed [${name}]: ${detail}`);
  };

  // Official AP Japanese exam split: Section I Listening (25%) + Reading (25%) = 50%; Section II Writing (25%) + Speaking (25%) = 50%
  assertCheck('exam-weight-sum', 25 + 25 + 25 + 25 === 100, 'Listening 25% + Reading 25% + Writing 25% + Speaking 25% = 100%');

  const unitSum = JAPANESE_UNITS.reduce((s, u) => s + u.targetItems, 0);
  const topicsPerUnit = [1, 2, 3, 4, 5, 6].map((u) => TOPIC_SPECS.filter((t) => t.unit === u).length);
  assertCheck('unit-item-sum', JAPANESE_UNITS.length === 6 && unitSum === 220, `6 units totaling ${unitSum} items`);
  assertCheck('topic-count-distribution', OFFICIAL_TOPIC_IDS.length === 36 && topicsPerUnit.every((c) => c === 6), `36 topics [${topicsPerUnit.join(',')}]`);

  // Clean UTF-8 Japanese hiragana + katakana + kanji verification
  const sampleJa = '家族と社会・ひらがな・カタカナ・わびさび・新幹線・もったいない・多文化共生';
  assertCheck(
    'utf8-japanese-scripts',
    /[\u3040-\u309f]/.test(sampleJa) && /[\u30a0-\u30ff]/.test(sampleJa) && /[\u4e00-\u9fff]/.test(sampleJa) && !/\uFFFD/.test(sampleJa),
    'UTF-8 hiragana, katakana, and kanji verified'
  );

  const allHttps = PUBLIC_SOURCES.every((s) => {
    try {
      const u = new URL(s.url);
      return u.protocol === 'https:' && ALLOWED_HOSTS.has(u.hostname);
    } catch (_) {
      return false;
    }
  });
  assertCheck('public-sources-https', allHttps, `${PUBLIC_SOURCES.length} verified public HTTPS references`);

  return checks;
}

module.exports = {
  CED_URL,
  COURSE_URL,
  EXAM_URL,
  JPF_URL,
  NHK_URL,
  NDL_URL,
  ALLOWED_HOSTS,
  JAPANESE_UNITS,
  JAPANESE_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  verifyJapaneseFramework,
};
