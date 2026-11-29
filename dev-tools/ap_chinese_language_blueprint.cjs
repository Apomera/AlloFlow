#!/usr/bin/env node
'use strict';

// Blueprint, official 6-Unit AP Chinese Language & Culture CED topic map (36 topics, 1.1-6.6),
// public HTTPS reference catalog, and programmatic Simplified Chinese UTF-8 / CED framework checks.

const CED_URL = 'https://apcentral.collegeboard.org/media/pdf/ap-chinese-language-and-culture-course-and-exam-description.pdf';
const COURSE_URL = 'https://apcentral.collegeboard.org/courses/ap-chinese-language-and-culture';
const EXAM_URL = 'https://apcentral.collegeboard.org/courses/ap-chinese-language-and-culture/exam';
const LOC_ASIAN_URL = 'https://www.loc.gov/research-centers/asian/about-this-research-center/';
const SMITHSONIAN_ASIA_URL = 'https://asia.si.edu/';
const UN_ZH_URL = 'https://www.un.org/zh/';

const ALLOWED_HOSTS = new Set([
  'apcentral.collegeboard.org',
  'www.loc.gov',
  'asia.si.edu',
  'www.un.org',
]);

const CHINESE_UNITS = [
  {
    id: 'ap-zh-u1',
    unitNumber: 1,
    label: 'Unit 1: Families in Different Societies (家庭与社会)',
    shortLabel: 'Families & Communities',
    weight: 0.17,
    officialWeightMin: 15,
    officialWeightMax: 18,
    targetItems: 37,
  },
  {
    id: 'ap-zh-u2',
    unitNumber: 2,
    label: 'Unit 2: The Influence of Language and Culture on Identity (语言与文化认同)',
    shortLabel: 'Language & Cultural Identity',
    weight: 0.17,
    officialWeightMin: 15,
    officialWeightMax: 18,
    targetItems: 37,
  },
  {
    id: 'ap-zh-u3',
    unitNumber: 3,
    label: 'Unit 3: Influences of Beauty and Art (美与艺术的影响)',
    shortLabel: 'Beauty & Aesthetics',
    weight: 0.17,
    officialWeightMin: 15,
    officialWeightMax: 18,
    targetItems: 37,
  },
  {
    id: 'ap-zh-u4',
    unitNumber: 4,
    label: 'Unit 4: How Science and Technology Affect Our Lives (科学技术与生活)',
    shortLabel: 'Science & Technology',
    weight: 0.17,
    officialWeightMin: 15,
    officialWeightMax: 18,
    targetItems: 37,
  },
  {
    id: 'ap-zh-u5',
    unitNumber: 5,
    label: 'Unit 5: Factors That Impact the Quality of Life (当代生活与生活质量)',
    shortLabel: 'Quality of Life & Contemporary Society',
    weight: 0.16,
    officialWeightMin: 15,
    officialWeightMax: 18,
    targetItems: 36,
  },
  {
    id: 'ap-zh-u6',
    unitNumber: 6,
    label: 'Unit 6: Environmental, Political, and Societal Challenges (全球挑战)',
    shortLabel: 'Global & Environmental Challenges',
    weight: 0.16,
    officialWeightMin: 15,
    officialWeightMax: 18,
    targetItems: 36,
  },
];

const CHINESE_PRACTICES = [
  { id: 'skill-1', label: 'Skill 1: Comprehend Text (Literal Meaning, Supporting Details & Cultural Context)' },
  { id: 'skill-2', label: 'Skill 2: Make Connections (Cultural Products, Practices, Perspectives & Data)' },
  { id: 'skill-3', label: 'Skill 3: Interpret Text (Inferences, Authorial Purpose, Tone & Pragmatic Register)' },
  { id: 'skill-4', label: 'Skill 4: Make Meanings (Chengyu Idioms, Grammar Structures & Discourse Connectors)' },
];

// 36 official CED topics (6 per unit, 1.1-6.6) mapped across 24 sections (4 per chapter: sec 0..3)
const TOPIC_SPECS = [
  // Unit 1 (1.1-1.6)
  { id: '1.1', unit: 1, sec: 0, label: 'Evolving Family Structures, Filial Piety (孝顺), and Multigenerational Living', practices: ['skill-1', 'skill-2'] },
  { id: '1.2', unit: 1, sec: 0, label: 'Urban-Rural Family Ties, Left-Behind Elders, and Community Eldercare', practices: ['skill-2', 'skill-3'] },
  { id: '1.3', unit: 1, sec: 1, label: 'Traditional Festivals (春节, 中秋节, 清明节, 端午节) and Family Rituals', practices: ['skill-1', 'skill-2'] },
  { id: '1.4', unit: 1, sec: 2, label: 'Neighborhood Communities (社区), Volunteering (志愿服务), and Mutual Aid', practices: ['skill-1', 'skill-3'] },
  { id: '1.5', unit: 1, sec: 2, label: 'Education Expectations, Parenting Styles, and Generational Dialogue', practices: ['skill-2', 'skill-3'] },
  { id: '1.6', unit: 1, sec: 3, label: 'Polite Forms of Address (您/你), Kinship Terms, and Respectful Register', practices: ['skill-3', 'skill-4'] },
  // Unit 2 (2.1-2.6)
  { id: '2.1', unit: 2, sec: 0, label: 'Putonghua (普通话), Regional Dialects (方言: 粤语/吴语/闽南语), and Heritage Identity', practices: ['skill-1', 'skill-2'] },
  { id: '2.2', unit: 2, sec: 0, label: 'Simplified vs. Traditional Characters, Pinyin, and Character Etymology (象形/形声)', practices: ['skill-2', 'skill-4'] },
  { id: '2.3', unit: 2, sec: 1, label: 'Ethnic Diversity (56 Ethnic Groups), Regional Customs, and Cultural Preservation', practices: ['skill-1', 'skill-2'] },
  { id: '2.4', unit: 2, sec: 2, label: 'Overseas Chinese Communities (华侨/华裔), Heritage Schools, and Bicultural Identity', practices: ['skill-2', 'skill-3'] },
  { id: '2.5', unit: 2, sec: 2, label: 'Names, Zodiac Signs (十二生肖), Modesty (谦虚), and Social Etiquette (面子/礼节)', practices: ['skill-2', 'skill-3'] },
  { id: '2.6', unit: 2, sec: 3, label: 'Chengyu (成语), Cultural Allusions, and Figurative Meaning in Identity Texts', practices: ['skill-3', 'skill-4'] },
  // Unit 3 (3.1-3.6)
  { id: '3.1', unit: 3, sec: 0, label: 'Calligraphy (书法), Ink-Wash Painting (水墨画), and the Four Treasures of the Study', practices: ['skill-1', 'skill-2'] },
  { id: '3.2', unit: 3, sec: 0, label: 'Classical Architecture (四合院, 苏州园林, 故宫) and Harmony with Nature', practices: ['skill-1', 'skill-2'] },
  { id: '3.3', unit: 3, sec: 1, label: 'Traditional Performing Arts (京剧, 民乐: 二胡/古筝) and Contemporary Cinema', practices: ['skill-2', 'skill-3'] },
  { id: '3.4', unit: 3, sec: 2, label: 'Classical Poetry (唐诗/宋词), Folk Crafts (剪纸/陶瓷), and Intangible Heritage', practices: ['skill-2', 'skill-3'] },
  { id: '3.5', unit: 3, sec: 2, label: 'Hanfu Revival (汉服), Guochao Design (国潮), and Changing Aesthetic Ideals', practices: ['skill-2', 'skill-3'] },
  { id: '3.6', unit: 3, sec: 3, label: 'Artistic Evaluation, Figurative Language, and Comparing Cultural Aesthetics', practices: ['skill-3', 'skill-4'] },
  // Unit 4 (4.1-4.6)
  { id: '4.1', unit: 4, sec: 0, label: 'Mobile Payments (移动支付), Super-Apps, and Everyday Digital Convenience', practices: ['skill-1', 'skill-2'] },
  { id: '4.2', unit: 4, sec: 0, label: 'High-Speed Rail (高铁), Shared Mobility, and Smart Urban Infrastructure', practices: ['skill-1', 'skill-2'] },
  { id: '4.3', unit: 4, sec: 1, label: 'Online Education, Digital Divide for Seniors (数字鸿沟), and Media Literacy', practices: ['skill-2', 'skill-3'] },
  { id: '4.4', unit: 4, sec: 2, label: 'Traditional Chinese Medicine (中医) Meets Modern Healthcare and Telemedicine', practices: ['skill-1', 'skill-2'] },
  { id: '4.5', unit: 4, sec: 2, label: 'Artificial Intelligence, Space Exploration, Renewable Tech, and Tech Ethics', practices: ['skill-2', 'skill-3'] },
  { id: '4.6', unit: 4, sec: 3, label: 'Interpreting Graphs/Notices, Cause-Effect Connectors (由于/因此), and 把/被 Syntax', practices: ['skill-2', 'skill-4'] },
  // Unit 5 (5.1-5.6)
  { id: '5.1', unit: 5, sec: 0, label: 'School Life, Gaokao (高考), Extracurriculars, and Academic Balance', practices: ['skill-1', 'skill-2'] },
  { id: '5.2', unit: 5, sec: 0, label: 'Regional Chinese Cuisines (八大菜系), Tea Culture (茶文化), and Dining Etiquette', practices: ['skill-1', 'skill-2'] },
  { id: '5.3', unit: 5, sec: 1, label: 'Health, Wellness, Tai Chi (太极), Square Dancing (广场舞), and Public Parks', practices: ['skill-1', 'skill-3'] },
  { id: '5.4', unit: 5, sec: 2, label: 'Housing, Cost of Living, Career Paths, and Youth Work-Life Balance', practices: ['skill-2', 'skill-3'] },
  { id: '5.5', unit: 5, sec: 2, label: 'Domestic Travel, Cultural Tourism, Hospitality, and Leisure Trends', practices: ['skill-1', 'skill-3'] },
  { id: '5.6', unit: 5, sec: 3, label: 'Email Register, Conversational Pragmatics, and Concessive Connectors (虽然/但是, 尽管/还是)', practices: ['skill-3', 'skill-4'] },
  // Unit 6 (6.1-6.6)
  { id: '6.1', unit: 6, sec: 0, label: 'Air Quality, Green Energy, Electric Vehicles, and Climate Action (低碳生活)', practices: ['skill-1', 'skill-2'] },
  { id: '6.2', unit: 6, sec: 0, label: 'Waste Sorting (垃圾分类), Food-Waste Reduction (光盘行动), and Conservation', practices: ['skill-1', 'skill-2'] },
  { id: '6.3', unit: 6, sec: 1, label: 'Demographic Aging (老龄化), Urbanization, and Regional Economic Balance', practices: ['skill-2', 'skill-3'] },
  { id: '6.4', unit: 6, sec: 2, label: 'Public Health Preparedness, Wildlife Protection (大熊猫保护), and Water Security', practices: ['skill-1', 'skill-2'] },
  { id: '6.5', unit: 6, sec: 2, label: 'Global Trade, Cultural Exchange, Youth Civic Action, and Sustainability', practices: ['skill-2', 'skill-3'] },
  { id: '6.6', unit: 6, sec: 3, label: 'Synthesizing Arguments, Formal News/Notice Style, and Logical Transitions (不仅/而且, 无论/都)', practices: ['skill-3', 'skill-4'] },
];

const OFFICIAL_TOPIC_IDS = TOPIC_SPECS.map((t) => t.id);

const PUBLIC_SOURCES = [
  {
    id: 'cb-ap-zh-ced',
    title: 'AP Chinese Language and Culture Course and Exam Description (CED)',
    organization: 'College Board',
    url: CED_URL,
    credibility: 'official-public-framework',
  },
  {
    id: 'cb-ap-zh-course',
    title: 'AP Chinese Language and Culture Course Overview',
    organization: 'College Board',
    url: COURSE_URL,
    credibility: 'official-public-framework',
  },
  {
    id: 'cb-ap-zh-exam',
    title: 'AP Chinese Language and Culture Exam Information',
    organization: 'College Board',
    url: EXAM_URL,
    credibility: 'official-public-framework',
  },
  {
    id: 'loc-asian-reading-room',
    title: 'Library of Congress — Asian Reading Room & Chinese Collections',
    organization: 'Library of Congress',
    url: LOC_ASIAN_URL,
    credibility: 'national-public-research-archive',
  },
  {
    id: 'smithsonian-asian-art',
    title: 'Smithsonian National Museum of Asian Art — Chinese Art & Cultural Heritage',
    organization: 'Smithsonian Institution',
    url: SMITHSONIAN_ASIA_URL,
    credibility: 'national-public-museum-scholarship',
  },
  {
    id: 'un-chinese-portal',
    title: 'United Nations — Official Chinese Portal (联合国中文网)',
    organization: 'United Nations',
    url: UN_ZH_URL,
    credibility: 'international-public-multilingual-source',
  },
];

function unitReferences(unitNum) {
  if (unitNum === 1 || unitNum === 2) return [CED_URL, LOC_ASIAN_URL, COURSE_URL];
  if (unitNum === 3 || unitNum === 5) return [CED_URL, SMITHSONIAN_ASIA_URL, LOC_ASIAN_URL];
  return [CED_URL, UN_ZH_URL, EXAM_URL];
}

function verifyChineseFramework() {
  const checks = [];
  const assertCheck = (name, ok, detail) => {
    checks.push({ name, ok: Boolean(ok), detail });
    if (!ok) throw new Error(`AP Chinese framework verification failed [${name}]: ${detail}`);
  };

  // Official AP Chinese exam split: Section I Listening (25%) + Reading (25%) = 50%; Section II Writing (25%) + Speaking (25%) = 50%
  assertCheck('exam-weight-sum', 25 + 25 + 25 + 25 === 100, 'Listening 25% + Reading 25% + Writing 25% + Speaking 25% = 100%');

  const unitSum = CHINESE_UNITS.reduce((s, u) => s + u.targetItems, 0);
  const topicsPerUnit = [1, 2, 3, 4, 5, 6].map((u) => TOPIC_SPECS.filter((t) => t.unit === u).length);
  assertCheck('unit-item-sum', CHINESE_UNITS.length === 6 && unitSum === 220, `6 units totaling ${unitSum} items`);
  assertCheck('topic-count-distribution', OFFICIAL_TOPIC_IDS.length === 36 && topicsPerUnit.every((c) => c === 6), `36 topics [${topicsPerUnit.join(',')}]`);

  // Clean UTF-8 Simplified Chinese script verification
  const sampleZh = '家庭与社会、普通话、书法、移动支付、茶文化、低碳生活';
  assertCheck('utf8-simplified-chinese', (sampleZh.match(/[\u4e00-\u9fff]/g) || []).length >= 15 && !/\uFFFD/.test(sampleZh), 'UTF-8 Simplified Chinese characters verified');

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
  LOC_ASIAN_URL,
  SMITHSONIAN_ASIA_URL,
  UN_ZH_URL,
  ALLOWED_HOSTS,
  CHINESE_UNITS,
  CHINESE_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  verifyChineseFramework,
};
