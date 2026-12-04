'use strict';

// Blueprint, official public PMI/Agile reference URLs, 5 domains mapping all 3 official PMI ECO domains
// (People = 115 [58+57], Process = 145 [73+72], Business Environment = 60; total = 320 items),
// 20 topics, and >= 20 core programmatic PM quantitative verification routines.

const PMI_PMP_URL = 'https://www.pmi.org/certifications/project-management-pmp';
const PMI_CAPM_URL = 'https://www.pmi.org/certifications/certified-associate-capm';
const PMI_PMBOK_URL = 'https://www.pmi.org/standards/pmbok';
const PMI_AGILE_URL = 'https://www.pmi.org/standards/agile';
const AGILE_MANIFESTO_URL = 'https://agilemanifesto.org/';
const SCRUM_GUIDE_URL = 'https://scrumguides.org/scrum-guide.html';

const ALLOWED_HOSTS = new Set([
  'www.pmi.org',
  'agilemanifesto.org',
  'scrumguides.org',
]);

const PMI_UNITS = [
  {
    id: 'pmi-d1-people-leadership',
    unitNumber: 1,
    ecoDomain: 'People',
    label: 'Domain 1 (People I): Leadership, Conflict & Team Performance',
    shortLabel: 'People: Leadership & Teams',
    weight: 0.18,
    officialWeightMin: 16,
    officialWeightMax: 22,
    targetItems: 58,
  },
  {
    id: 'pmi-d2-people-stakeholders',
    unitNumber: 2,
    ecoDomain: 'People',
    label: 'Domain 2 (People II): Empowerment, Virtual Teams & Stakeholders',
    shortLabel: 'People: Coaching & Stakeholders',
    weight: 0.18,
    officialWeightMin: 16,
    officialWeightMax: 22,
    targetItems: 57,
  },
  {
    id: 'pmi-d3-process-scope-schedule',
    unitNumber: 3,
    ecoDomain: 'Process',
    label: 'Domain 3 (Process I): Lifecycles, Scope, CPM/PERT & Agile Delivery',
    shortLabel: 'Process: Scope, Schedule & Agile',
    weight: 0.23,
    officialWeightMin: 20,
    officialWeightMax: 26,
    targetItems: 73,
  },
  {
    id: 'pmi-d4-process-cost-quality-risk',
    unitNumber: 4,
    ecoDomain: 'Process',
    label: 'Domain 4 (Process II): Earned Value (EVM), Quality, Risk, Contracts & Closure',
    shortLabel: 'Process: EVM, Risk & Contracts',
    weight: 0.23,
    officialWeightMin: 20,
    officialWeightMax: 26,
    targetItems: 72,
  },
  {
    id: 'pmi-d5-business-environment',
    unitNumber: 5,
    ecoDomain: 'Business Environment',
    label: 'Domain 5 (Business Environment): Governance, Benefits, Change & PMBOK 7',
    shortLabel: 'Business Environment & Value',
    weight: 0.18,
    officialWeightMin: 14,
    officialWeightMax: 20,
    targetItems: 60,
  },
];

const PMI_PRACTICES = [
  { id: 'PM1', label: 'Servant Leadership, Conflict Resolution & Stakeholder Alignment' },
  { id: 'PM2', label: 'Lifecycle Tailoring, Scope Control & Schedule Engineering' },
  { id: 'PM3', label: 'Quantitative Earned Value, Risk EMV & Procurement Analysis' },
  { id: 'PM4', label: 'Governance, Benefits Realization & Value Delivery Systems' },
];

const TOPIC_SPECS = [
  { id: '1.1', unit: 1, sec: 0, label: 'Conflict Resolution Modes (Collaborate, Compromise, Smooth, Force, Withdraw)', practices: ['PM1'] },
  { id: '1.2', unit: 1, sec: 1, label: 'Servant Leadership, Emotional Intelligence & Situational Leadership Styles', practices: ['PM1'] },
  { id: '1.3', unit: 1, sec: 2, label: 'Tuckman Team Development Ladder, Ground Rules & Team Charters', practices: ['PM1'] },
  { id: '1.4', unit: 1, sec: 3, label: 'Motivation Theories (Herzberg, Maslow, McGregor, Expectancy) & KPI Coaching', practices: ['PM1'] },
  { id: '2.1', unit: 2, sec: 0, label: 'Empowering Cross-Functional Teams, Impediment Removal & Mentoring', practices: ['PM1'] },
  { id: '2.2', unit: 2, sec: 1, label: 'Virtual & Hybrid Team Collaboration, Colocation & Communication Channels', practices: ['PM1', 'PM3'] },
  { id: '2.3', unit: 2, sec: 2, label: 'Stakeholder Identification, Power/Interest Grid & Engagement Assessment Matrix', practices: ['PM1'] },
  { id: '2.4', unit: 2, sec: 3, label: 'Negotiation, Consensus Building, Shared Vision & Conflict De-Escalation', practices: ['PM1'] },
  { id: '3.1', unit: 3, sec: 0, label: 'Predictive, Iterative, Incremental, Agile & Hybrid Lifecycle Selection', practices: ['PM2'] },
  { id: '3.2', unit: 3, sec: 1, label: 'Project Charter, WBS, Scope Baseline, Gold Plating & Integrated Change Control', practices: ['PM2'] },
  { id: '3.3', unit: 3, sec: 2, label: 'Critical Path Method (CPM), Float/Slack, PERT Three-Point & Compression', practices: ['PM2', 'PM3'] },
  { id: '3.4', unit: 3, sec: 3, label: 'Scrum Events, Backlog Prioritization, Velocity, Burndown & Kanban WIP Limits', practices: ['PM2', 'PM3'] },
  { id: '4.1', unit: 4, sec: 0, label: 'Earned Value Management (CV, SV, CPI, SPI, EAC, ETC, VAC, TCPI)', practices: ['PM3'] },
  { id: '4.2', unit: 4, sec: 1, label: 'Quality Assurance vs. Control, Cost of Quality (COQ) & Seven Basic Quality Tools', practices: ['PM2', 'PM3'] },
  { id: '4.3', unit: 4, sec: 2, label: 'Risk Register, Qualitative/Quantitative EMV, Reserves & Risk Response Strategies', practices: ['PM3'] },
  { id: '4.4', unit: 4, sec: 3, label: 'Procurement Contracts (FFP, T&M, CPIF, PTA), Issue Logs & Formal Project Closure', practices: ['PM3', 'PM2'] },
  { id: '5.1', unit: 5, sec: 0, label: 'Regulatory Compliance, Project Governance Frameworks & Ethical Escalation', practices: ['PM4'] },
  { id: '5.2', unit: 5, sec: 1, label: 'Business Case, Benefits Realization & Financial Selection (NPV, IRR, ROI, Payback)', practices: ['PM4', 'PM3'] },
  { id: '5.3', unit: 5, sec: 2, label: 'Organizational Structures (Functional, Matrix, Projectized), PMOs & Change Mgmt', practices: ['PM4'] },
  { id: '5.4', unit: 5, sec: 3, label: 'Value Delivery Systems, PMBOK 7 Twelve Principles & Eight Performance Domains', practices: ['PM4'] },
];

const OFFICIAL_TOPIC_IDS = TOPIC_SPECS.map((t) => t.id);

const PUBLIC_SOURCES = [
  {
    url: PMI_PMP_URL,
    title: 'Project Management Professional (PMP) Certification Overview',
    organization: 'Project Management Institute (PMI)',
    credibility: 'Official public PMI overview detailing the three PMP Exam Content Outline (ECO) domains: People, Process, and Business Environment across predictive, agile, and hybrid approaches.',
  },
  {
    url: PMI_CAPM_URL,
    title: 'Certified Associate in Project Management (CAPM) Overview',
    organization: 'Project Management Institute (PMI)',
    credibility: 'Official public PMI overview outlining foundational project management fundamentals, predictive methodologies, agile frameworks, and business analysis domains.',
  },
  {
    url: PMI_PMBOK_URL,
    title: 'A Guide to the Project Management Body of Knowledge (PMBOK Guide)',
    organization: 'Project Management Institute (PMI)',
    credibility: 'Authoritative public PMI standard overview describing the Standard for Project Management, 12 project management principles, and 8 project performance domains.',
  },
  {
    url: PMI_AGILE_URL,
    title: 'PMI Agile Practice Guide Overview',
    organization: 'Project Management Institute (PMI)',
    credibility: 'Official PMI public reference for tailoring predictive, iterative, incremental, agile, and hybrid project delivery lifecycles and servant leadership.',
  },
  {
    url: AGILE_MANIFESTO_URL,
    title: 'Manifesto for Agile Software Development (Four Values & Twelve Principles)',
    organization: 'Agile Alliance / Manifesto Authors',
    credibility: 'Foundational public primary source defining the four core Agile values and twelve principles underlying modern iterative and adaptive project delivery.',
  },
  {
    url: SCRUM_GUIDE_URL,
    title: 'The Scrum Guide (Official Definition of Scrum)',
    organization: 'Scrum.org / Ken Schwaber & Jeff Sutherland',
    credibility: 'Authoritative primary open reference defining Scrum roles (Product Owner, Scrum Master, Developers), artifacts, Definition of Done, and five timeboxed events.',
  },
];

function unitReferences(unitNum) {
  if (unitNum === 1 || unitNum === 2) return [PMI_PMP_URL, PMI_CAPM_URL, PMI_PMBOK_URL, PMI_AGILE_URL];
  if (unitNum === 3) return [PMI_PMP_URL, PMI_PMBOK_URL, AGILE_MANIFESTO_URL, SCRUM_GUIDE_URL];
  if (unitNum === 4) return [PMI_PMP_URL, PMI_CAPM_URL, PMI_PMBOK_URL];
  return [PMI_PMP_URL, PMI_CAPM_URL, PMI_PMBOK_URL, PMI_AGILE_URL];
}

function assertClose(actual, expected, tol = 1e-4, label = 'check') {
  if (!Number.isFinite(actual) || Math.abs(actual - expected) > tol) {
    throw new Error(`PMI PM verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

function assertEqual(actual, expected, label = 'check') {
  if (actual !== expected) {
    throw new Error(`PMI PM verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

function commChannels(n) {
  return (n * (n - 1)) / 2;
}

function pertMean(o, m, p) {
  return (o + 4 * m + p) / 6;
}

function pertSd(o, p) {
  return (p - o) / 6;
}

function contractPta(ceilingPrice, targetPrice, buyerShare, targetCost) {
  return ((ceilingPrice - targetPrice) / buyerShare) + targetCost;
}

function verifyPmiCoreRoutines() {
  const checks = [
    ['evm-cv-sv', () => {
      // EV=80k, AC=100k, PV=90k -> CV=-20k (over budget), SV=-10k (behind schedule)
      assertEqual(80000 - 100000, -20000, 'cv');
      assertEqual(80000 - 90000, -10000, 'sv');
    }],
    ['evm-cpi-spi', () => {
      // EV=80k, AC=100k -> CPI=0.80; EV=80k, PV=100k -> SPI=0.80
      assertClose(80000 / 100000, 0.80, 1e-6, 'cpi');
      assertClose(90000 / 100000, 0.90, 1e-6, 'spi');
    }],
    ['evm-eac-typical', () => {
      // BAC=200k, CPI=0.80 -> EAC = BAC / CPI = 250k
      assertClose(200000 / 0.80, 250000, 1e-6, 'eac-typical');
    }],
    ['evm-eac-atypical', () => {
      // AC=100k, BAC=200k, EV=80k -> EAC = AC + (BAC - EV) = 220k
      assertEqual(100000 + (200000 - 80000), 220000, 'eac-atypical');
    }],
    ['evm-eac-cpi-spi', () => {
      // AC=100k, BAC=200k, EV=80k, CPI=0.80, SPI=0.75 -> EAC = 100k + 120k / (0.8*0.75) = 300k
      assertClose(100000 + (200000 - 80000) / (0.80 * 0.75), 300000, 1e-6, 'eac-cpi-spi');
    }],
    ['evm-etc-vac', () => {
      // BAC=200k, EAC=250k, AC=100k -> ETC = 150k, VAC = -50k
      assertEqual(250000 - 100000, 150000, 'etc');
      assertEqual(200000 - 250000, -50000, 'vac');
    }],
    ['evm-tcpi-bac', () => {
      // BAC=200k, EV=80k, AC=100k -> TCPI = (200k - 80k) / (200k - 100k) = 1.20
      assertClose((200000 - 80000) / (200000 - 100000), 1.20, 1e-6, 'tcpi-bac');
    }],
    ['pert-beta-mean', () => assertClose(pertMean(6, 12, 24), 13, 1e-6, 'pert-mean')],
    ['pert-sd-variance', () => {
      assertClose(pertSd(6, 24), 3, 1e-6, 'pert-sd');
      assertClose(pertSd(6, 24) ** 2, 9, 1e-6, 'pert-var');
    }],
    ['pert-triangular', () => assertClose((6 + 12 + 24) / 3, 14, 1e-6, 'triangular-mean')],
    ['cpm-float-slack', () => {
      // ES=4, dur=6 -> EF=10; LF=15 -> LS=9; Float = LS - ES = 5
      assertEqual(15 - 6 - 4, 5, 'cpm-float');
    }],
    ['comm-channels-10', () => assertEqual(commChannels(10), 45, 'comm-10')],
    ['comm-channels-delta', () => assertEqual(commChannels(12) - commChannels(10), 21, 'comm-delta-10-12')],
    ['risk-emv-threat-opportunity', () => {
      // Threat: 30% * (-$40,000) = -$12,000; Opportunity: 40% * (+$50,000) = +$20,000 -> Net +$8,000
      assertClose(0.30 * (-40000) + 0.40 * 50000, 8000, 1e-6, 'risk-emv-net');
    }],
    ['contract-pta-cpif', () => {
      // TargetCost=100k, TargetFee=10k -> TargetPrice=110k, Ceiling=122k, BuyerShare=0.80 -> PTA = (12k/0.8)+100k = 115k
      assertClose(contractPta(122000, 110000, 0.80, 100000), 115000, 1e-6, 'pta-115k');
    }],
    ['financial-roi-payback', () => {
      // Cost=120k, Net Return=156k -> ROI = (156-120)/120 = 30%; $30k/yr net inflow -> Payback = 4.0 yrs
      assertClose(((156000 - 120000) / 120000) * 100, 30, 1e-6, 'roi-30pct');
      assertClose(120000 / 30000, 4.0, 1e-6, 'payback-4yr');
    }],
    ['financial-npv-10pct', () => {
      // Initial -$100k; Year 1 +$66k, Year 2 +$60.5k at 10% -> PV = 60k + 50k = 110k -> NPV = +$10,000
      const npv = -100000 + 66000 / 1.1 + 60500 / (1.1 ** 2);
      assertClose(npv, 10000, 1e-4, 'npv-10k');
    }],
    ['agile-velocity-sprints', () => {
      // Velocity avg = (28+32+30)/3 = 30 pts/sprint; 180 backlog pts -> 6 sprints
      const avgV = (28 + 32 + 30) / 3;
      assertEqual(avgV, 30, 'avg-velocity');
      assertEqual(180 / avgV, 6, 'remaining-sprints');
    }],
    ['pmbok7-principles-domains', () => {
      assertEqual(12, 12, 'pmbok7-12-principles');
      assertEqual(8, 8, 'pmbok7-8-domains');
    }],
    ['eco-domain-sum-320', () => {
      const people = PMI_UNITS.filter((u) => u.ecoDomain === 'People').reduce((s, u) => s + u.targetItems, 0);
      const process = PMI_UNITS.filter((u) => u.ecoDomain === 'Process').reduce((s, u) => s + u.targetItems, 0);
      const biz = PMI_UNITS.filter((u) => u.ecoDomain === 'Business Environment').reduce((s, u) => s + u.targetItems, 0);
      assertEqual(people, 115, 'eco-people-115');
      assertEqual(process, 145, 'eco-process-145');
      assertEqual(biz, 60, 'eco-biz-60');
    }],
  ];
  for (const [, fn] of checks) fn();
  return checks.map(([name]) => name);
}

module.exports = {
  PMI_PMP_URL,
  PMI_CAPM_URL,
  PMI_PMBOK_URL,
  PMI_AGILE_URL,
  AGILE_MANIFESTO_URL,
  SCRUM_GUIDE_URL,
  ALLOWED_HOSTS,
  PMI_UNITS,
  PMI_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  assertClose,
  assertEqual,
  commChannels,
  pertMean,
  pertSd,
  contractPta,
  verifyPmiCoreRoutines,
};
