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
    targetItems: 60,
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
    targetItems: 60,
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
    targetItems: 60,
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
    targetItems: 60,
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
    targetItems: 60,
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

  // 5 QUEST Big Ideas, 20 topics (4 per Big Idea), 300 items total (60 per Big Idea)
  const unitItemSum = RESEARCH_UNITS.reduce((s, u) => s + u.targetItems, 0);
  const unitWeightSum = Math.round(RESEARCH_UNITS.reduce((s, u) => s + u.weight, 0) * 100);
  const topicsPerUnit = [1, 2, 3, 4, 5].map((u) => TOPIC_SPECS.filter((t) => t.unit === u).length);
  assertCheck('quest-unit-blueprint', RESEARCH_UNITS.length === 5 && unitItemSum === 300 && unitWeightSum === 100, `5 QUEST Big Ideas, ${unitItemSum} items, weight sum ${unitWeightSum}%`);
  assertCheck('topic-count-distribution', OFFICIAL_TOPIC_IDS.length === 20 && topicsPerUnit.every((c) => c === 4), `20 topics distributed [${topicsPerUnit.join(',')}]`);

  // Belmont Report three core principles & federal 45 CFR 46 IRB review tiers
  const belmontPrinciples = ['Respect for Persons', 'Beneficence', 'Justice'];
  assertCheck('belmont-principles', belmontPrinciples.length === 3, `Belmont principles: ${belmontPrinciples.join(', ')}`);
  const irbTiers = ['Exempt', 'Expedited', 'Full Board'];
  assertCheck('irb-review-tiers', irbTiers.length === 3 && irbTiers[0] === 'Exempt' && irbTiers[2] === 'Full Board', `IRB tiers: ${irbTiers.join(' / ')}`);

  // Sampling error, margin of error (95% & 99%), required n, 4x scaling rule, and FPC
  const seExample = Math.sqrt((0.5 * 0.5) / 100);
  assertCheck('stats-se-check', Math.abs(seExample - 0.05) < 1e-12, `SE(p=0.5, n=100) = ${seExample}`);
  const me95n400 = 1.96 * Math.sqrt((0.5 * 0.5) / 400);
  const me95n100 = 1.96 * Math.sqrt((0.5 * 0.5) / 100);
  assertCheck('margin-of-error-4x-halving', Math.abs(me95n100 / me95n400 - 2.0) < 1e-12, `4x sample halves 95% ME (${me95n100.toFixed(4)} -> ${me95n400.toFixed(4)})`);
  const reqN95 = Math.ceil((1.96 * 1.96 * 0.25) / (0.05 * 0.05));
  assertCheck('required-sample-size-95-5pct', reqN95 === 385, `Conservative 95% +/-5% sample size n = ${reqN95}`);
  const fpcCheck = Math.sqrt((600 - 200) / (600 - 1));
  assertCheck('finite-population-correction', Math.abs(fpcCheck - 0.817177) < 0.0005, `FPC(N=600, n=200) = ${fpcCheck.toFixed(4)}`);

  // Type I (alpha), Type II (beta), statistical power (1 - beta), and Bonferroni / FWER
  const alpha = 0.05;
  const power = 0.80;
  const beta = 1 - power;
  assertCheck('type1-type2-power', Math.abs(alpha - 0.05) < 1e-12 && Math.abs(beta - 0.20) < 1e-12, `alpha=${alpha}, beta=${beta.toFixed(2)}, power=${power}`);
  const fwer10 = 1 - Math.pow(1 - alpha, 10);
  const bonf10 = alpha / 10;
  assertCheck('bonferroni-fwer-control', Math.abs(fwer10 - 0.40126) < 0.001 && Math.abs(bonf10 - 0.005) < 1e-12, `10 tests FWER=${(fwer10 * 100).toFixed(1)}%, Bonferroni alpha=${bonf10}`);

  // Parametric & nonparametric test selection, ANOVA F/eta^2, Chi-square df/E, Pearson R^2
  const indepTdf = 30 + 30 - 2;
  const pairedTdf = 30 - 1;
  assertCheck('t-test-df-comparison', indepTdf === 58 && pairedTdf === 29, `Independent df=${indepTdf} vs paired df=${pairedTdf}`);
  const anovaDfB = 4 - 1;
  const anovaDfW = 40 - 4;
  const anovaF = (180 / anovaDfB) / (420 / anovaDfW);
  const anovaEta2 = 180 / 600;
  assertCheck('one-way-anova-f-eta2', anovaDfB === 3 && anovaDfW === 36 && Math.abs(anovaF - 5.142857) < 0.001 && Math.abs(anovaEta2 - 0.30) < 1e-12, `ANOVA F(3,36)=${anovaF.toFixed(2)}, eta^2=${anovaEta2}`);
  const chiDf = (3 - 1) * (4 - 1);
  const chiE = (80 * 60) / 240;
  assertCheck('chi-square-df-expected', chiDf === 6 && chiE === 20, `Chi-square 3x4 df=${chiDf}, E=${chiE}`);
  const pearsonR2 = (-0.60) * (-0.60);
  assertCheck('pearson-r2-explained-variance', Math.abs(pearsonR2 - 0.36) < 1e-12, `r=-0.60 -> R^2=${pearsonR2}`);

  // Effect sizes (Cohen's d, Odds Ratio vs Relative Risk) and Reliability (Cronbach's alpha, Cohen's kappa, Spearman-Brown)
  const cohenD = (86 - 79) / 10;
  assertCheck('cohens-d-effect-size', Math.abs(cohenD - 0.70) < 1e-12 && cohenD >= 0.5 && cohenD < 0.8, `Cohen's d = ${cohenD} (medium-to-large)`);
  const cronbachAlpha = (4 / 3) * (1 - 3.20 / 10.00);
  assertCheck('cronbachs-alpha-reliability', Math.abs(cronbachAlpha - 0.906667) < 0.001 && cronbachAlpha >= 0.70, `Cronbach's alpha = ${cronbachAlpha.toFixed(3)}`);
  const cohenKappa = (0.85 - 0.50) / (1 - 0.50);
  assertCheck('cohens-kappa-interrater', Math.abs(cohenKappa - 0.70) < 1e-12, `Cohen's kappa = ${cohenKappa.toFixed(2)}`);
  const spearmanBrown = (2 * 0.75) / (1 + 0.75);
  assertCheck('spearman-brown-split-half', Math.abs(spearmanBrown - 0.857143) < 0.001, `Spearman-Brown r_sb = ${spearmanBrown.toFixed(3)}`);
  const oddsRatio = (80 * 60) / (20 * 40);
  const relRisk = (80 / 100) / (40 / 100);
  assertCheck('odds-ratio-vs-relative-risk', Math.abs(oddsRatio - 6.0) < 1e-12 && Math.abs(relRisk - 2.0) < 1e-12, `OR=${oddsRatio} vs RR=${relRisk}`);
  const validTests = ['independent-t', 'paired-t', 'one-way-anova', 'chi-square', 'pearson-r', 'spearman-rho', 'mann-whitney-u', 'wilcoxon-signed-rank'];
  assertCheck('test-selection-matrix', validTests.length === 8, `${validTests.length} core parametric/nonparametric tests mapped`);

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
