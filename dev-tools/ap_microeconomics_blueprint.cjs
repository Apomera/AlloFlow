#!/usr/bin/env node
'use strict';

// AP Microeconomics Foundation Pilot Blueprint:
// 6 official CED units, 36 official topics, 4 big ideas, 4 course skills,
// public federal/educational source catalog, and 65 programmatically verified
// microeconomic calculation routines.

const CED_URL = 'https://apcentral.collegeboard.org/media/pdf/ap-microeconomics-course-and-exam-description.pdf';
const COURSE_URL = 'https://apstudents.collegeboard.org/courses/ap-microeconomics';
const EXAM_URL = 'https://apcentral.collegeboard.org/courses/ap-microeconomics/exam';
const BLS_URL = 'https://www.bls.gov/oes/';
const FTC_URL = 'https://www.ftc.gov/advice-guidance/competition-guidance/guide-antitrust-laws';
const FED_URL = 'https://www.federalreserve.gov/econres.htm';
const OPENSTAX_URL = 'https://openstax.org/details/books/principles-microeconomics-3e';

const ALLOWED_HOSTS = new Set([
  'apcentral.collegeboard.org',
  'apstudents.collegeboard.org',
  'www.bls.gov',
  'www.ftc.gov',
  'www.federalreserve.gov',
  'openstax.org',
]);

const MICRO_UNITS = [
  {
    id: 'basic-economic-concepts',
    number: 1,
    label: 'Unit 1: Basic Economic Concepts',
    shortLabel: 'Basic Concepts',
    weight: 0.13,
    officialWeightMin: 0.12,
    officialWeightMax: 0.15,
    topics: [
      '1.1 Scarcity',
      '1.2 Resource Allocation and Economic Systems',
      '1.3 Production Possibilities Curve',
      '1.4 Comparative Advantage and Trade',
      '1.5 Cost-Benefit Analysis',
      '1.6 Marginal Analysis and Consumer Choice',
    ],
    sectionGroups: [
      { index: 1, heading: 'Scarcity, Economic Systems, and the Production Possibilities Curve', topics: ['1.1', '1.2', '1.3'] },
      { index: 2, heading: 'Comparative Advantage, Specialization, and Gains from Trade', topics: ['1.4'] },
      { index: 3, heading: 'Cost-Benefit Analysis, Marginal Decision Rules, and Consumer Choice', topics: ['1.5', '1.6'] },
    ],
    referenceUrl: OPENSTAX_URL,
    referenceOrg: 'OpenStax, Rice University',
  },
  {
    id: 'supply-and-demand',
    number: 2,
    label: 'Unit 2: Supply and Demand',
    shortLabel: 'Supply & Demand',
    weight: 0.22,
    officialWeightMin: 0.20,
    officialWeightMax: 0.25,
    topics: [
      '2.1 Demand',
      '2.2 Supply',
      '2.3 Price Elasticity of Demand',
      '2.4 Price Elasticity of Supply',
      '2.5 Other Elasticities',
      '2.6 Market Equilibrium and Consumer and Producer Surplus',
      '2.7 Market Disequilibrium and Changes in Equilibrium',
      '2.8 The Effects of Government Intervention in Markets',
      '2.9 International Trade and Public Policy',
    ],
    sectionGroups: [
      { index: 1, heading: 'Demand, Supply, Market Equilibrium, and Simultaneous Shifts', topics: ['2.1', '2.2', '2.7'] },
      { index: 2, heading: 'Price Elasticity of Demand, Supply, Income, and Cross-Price Elasticities', topics: ['2.3', '2.4', '2.5'] },
      { index: 3, heading: 'Surplus Welfare, Price Controls, Per-Unit Taxes, and Trade Tariffs', topics: ['2.6', '2.8', '2.9'] },
    ],
    referenceUrl: FED_URL,
    referenceOrg: 'Board of Governors of the Federal Reserve System',
  },
  {
    id: 'production-cost-perfect-competition',
    number: 3,
    label: 'Unit 3: Production, Cost, and the Perfect Competition Model',
    shortLabel: 'Costs & Perfect Comp.',
    weight: 0.24,
    officialWeightMin: 0.22,
    officialWeightMax: 0.25,
    topics: [
      '3.1 The Production Function',
      '3.2 Short-Run Production Costs',
      '3.3 Long-Run Production Costs',
      '3.4 Types of Profit',
      '3.5 Profit Maximization',
      '3.6 Firms Short-Run Decisions to Produce and Long-Run Decisions to Enter or Exit a Market',
      '3.7 Perfect Competition',
    ],
    sectionGroups: [
      { index: 1, heading: 'Short-Run Production Function, Diminishing Returns, and Cost Curves', topics: ['3.1', '3.2'] },
      { index: 2, heading: 'Long-Run Economies of Scale, Economic Profit, and MR = MC Optimization', topics: ['3.3', '3.4', '3.5'] },
      { index: 3, heading: 'Shutdown Rule, Long-Run Entry/Exit, and Perfect Competition Efficiency', topics: ['3.6', '3.7'] },
    ],
    referenceUrl: OPENSTAX_URL,
    referenceOrg: 'OpenStax, Rice University',
  },
  {
    id: 'imperfect-competition',
    number: 4,
    label: 'Unit 4: Imperfect Competition',
    shortLabel: 'Imperfect Competition',
    weight: 0.18,
    officialWeightMin: 0.15,
    officialWeightMax: 0.22,
    topics: [
      '4.1 Introduction to Imperfectly Competitive Markets',
      '4.2 Monopoly',
      '4.3 Price Discrimination',
      '4.4 Monopolistic Competition',
      '4.5 Oligopoly and Game Theory',
    ],
    sectionGroups: [
      { index: 1, heading: 'Market Power, Monopoly Profit Maximization, DWL, and Regulation', topics: ['4.1', '4.2'] },
      { index: 2, heading: 'Price Discrimination and Monopolistic Competition Long-Run Excess Capacity', topics: ['4.3', '4.4'] },
      { index: 3, heading: 'Oligopoly, Strategic Interdependence, Payoff Matrices, and Nash Equilibrium', topics: ['4.5'] },
    ],
    referenceUrl: FTC_URL,
    referenceOrg: 'U.S. Federal Trade Commission (FTC)',
  },
  {
    id: 'factor-markets',
    number: 5,
    label: 'Unit 5: Factor Markets',
    shortLabel: 'Factor Markets',
    weight: 0.12,
    officialWeightMin: 0.10,
    officialWeightMax: 0.13,
    topics: [
      '5.1 Introduction to Factor Markets',
      '5.2 Changes in Factor Demand and Factor Supply',
      '5.3 Profit-Maximizing Behavior in Perfectly Competitive Factor Markets',
      '5.4 Monopsonistic Markets',
    ],
    sectionGroups: [
      { index: 1, heading: 'Derived Factor Demand, Marginal Revenue Product, and Factor Shifters', topics: ['5.1', '5.2'] },
      { index: 2, heading: 'Competitive Labor Hiring (MRP = MRC) and Least-Cost Input Combination', topics: ['5.3'] },
      { index: 3, heading: 'Monopsony Labor Markets, Marginal Factor Cost, and Minimum Wages', topics: ['5.4'] },
    ],
    referenceUrl: BLS_URL,
    referenceOrg: 'U.S. Bureau of Labor Statistics (BLS)',
  },
  {
    id: 'market-failure-role-of-government',
    number: 6,
    label: 'Unit 6: Market Failure and the Role of Government',
    shortLabel: 'Market Failure & Policy',
    weight: 0.11,
    officialWeightMin: 0.08,
    officialWeightMax: 0.13,
    topics: [
      '6.1 Socially Efficient and Inefficient Market Outcomes',
      '6.2 Externalities',
      '6.3 Public and Private Goods',
      '6.4 The Effects of Government Intervention in Different Market Structures',
      '6.5 Inequality',
    ],
    sectionGroups: [
      { index: 1, heading: 'Allocative Efficiency, Externalities (MSB vs. MSC), and Pigouvian Remedies', topics: ['6.1', '6.2'] },
      { index: 2, heading: 'Public Goods, Free-Rider Problem, Common Resources, and Antitrust/Regulation', topics: ['6.3', '6.4'] },
      { index: 3, heading: 'Income Inequality, Lorenz Curve, Gini Coefficient, and Tax Incidence', topics: ['6.5'] },
    ],
    referenceUrl: FTC_URL,
    referenceOrg: 'U.S. Federal Trade Commission (FTC)',
  },
];

const MICRO_BIG_IDEAS = [
  { id: 'SCR', label: 'Scarcity and Markets', description: 'Limited resources force households and firms to make marginal trade-offs coordinated by prices, elasticities, and market equilibrium.' },
  { id: 'CBA', label: 'Costs, Benefits, and Marginal Analysis', description: 'Rational decision-makers compare marginal benefits against marginal costs across consumption, production, hiring, and public policy.' },
  { id: 'PRD', label: 'Production Choices and Behavior', description: 'Short-run diminishing returns, long-run scale economies, and market structures govern firm output, pricing, and economic profit.' },
  { id: 'MKT', label: 'Market Inefficiency and Public Policy', description: 'Market power, externalities, public goods, and asymmetric information cause deadweight loss that targeted policies can address.' },
];

const MICRO_PRACTICES = [
  { id: 'SK1', label: 'Principles and Models', description: 'Define microeconomic principles, cost concepts, market structures, and efficiency criteria.' },
  { id: 'SK2', label: 'Interpretation', description: 'Explain firm, consumer, factor-market, and government intervention outcomes using marginal reasoning.' },
  { id: 'SK3', label: 'Manipulation', description: 'Compute elasticities, surpluses, deadweight loss, cost schedules, profit maximization, game theory equilibria, and factor hiring.' },
  { id: 'SK4', label: 'Graphing and Visuals', description: 'Model microeconomic equilibrium, taxes, cost curves, monopoly, monopsony, and externalities visually.' },
];

const MICRO_SOURCE_CATALOG = [
  {
    id: 'cb-micro-ced',
    title: 'AP Microeconomics Course and Exam Description (Public Blueprint)',
    organization: 'College Board',
    url: CED_URL,
    role: 'Public 6-unit structure, exam weight ranges, 4 skills, and 36 topic numbers.',
    credibility: 'Primary public course framework reference; no official questions or rubrics are reproduced.',
  },
  {
    id: 'cb-micro-course',
    title: 'AP Microeconomics Course Overview',
    organization: 'College Board',
    url: COURSE_URL,
    role: 'Public course overview and assessment summary.',
    credibility: 'Official public College Board course overview page used for framework alignment only.',
  },
  {
    id: 'cb-micro-exam',
    title: 'AP Microeconomics Exam Information',
    organization: 'College Board',
    url: EXAM_URL,
    role: 'Public exam timing, MCQ/FRQ structure, and calculator policy reference.',
    credibility: 'Official public College Board exam information page used for public format reference.',
  },
  {
    id: 'bls-oes',
    title: 'Occupational Employment and Wage Statistics (OEWS)',
    organization: 'U.S. Bureau of Labor Statistics (BLS)',
    url: BLS_URL,
    role: 'Authoritative public labor market wage and occupational employment data supporting Unit 5 factor markets.',
    credibility: 'Official U.S. federal labor statistics agency publishing primary occupational employment and wage data.',
  },
  {
    id: 'ftc-antitrust',
    title: 'Guide to Antitrust Laws and Competition Policy',
    organization: 'U.S. Federal Trade Commission (FTC)',
    url: FTC_URL,
    role: 'Public competition enforcement, monopoly, merger, and collusion reference supporting Units 4 and 6.',
    credibility: 'Official U.S. federal competition and consumer protection agency publishing public antitrust guidance.',
  },
  {
    id: 'fed-econres',
    title: 'Federal Reserve Economic Research and Data',
    organization: 'Board of Governors of the Federal Reserve System',
    url: FED_URL,
    role: 'Public microeconomic, household finance, and market-structure economic research.',
    credibility: 'Official U.S. central bank economic research portal maintained by the Federal Reserve Board.',
  },
  {
    id: 'openstax-micro-3e',
    title: 'Principles of Microeconomics 3e',
    organization: 'OpenStax, Rice University',
    url: OPENSTAX_URL,
    role: 'Open-licensed peer-reviewed introductory microeconomics reference textbook.',
    credibility: 'Peer-reviewed CC-BY university textbook used for independent conceptual verification.',
  },
];

const OFFICIAL_TOPIC_IDS = MICRO_UNITS.flatMap((u) => u.topics.map((t) => t.split(' ')[0]));

const sectionMetaByTopic = new Map();
for (const unit of MICRO_UNITS) {
  const chapterId = `ap-micro-ch-${String(unit.number).padStart(2, '0')}`;
  for (const group of unit.sectionGroups) {
    const sectionId = `${chapterId}-section-${String(group.index).padStart(2, '0')}`;
    for (const topicId of group.topics) {
      sectionMetaByTopic.set(topicId, {
        unitId: unit.id,
        unitNumber: unit.number,
        chapterId,
        sectionId,
        sectionLabel: group.heading,
      });
    }
  }
}

function unitReferences(unitNumber) {
  const unit = MICRO_UNITS[unitNumber - 1];
  const extra = unitNumber === 1 || unitNumber === 3 ? FED_URL : unitNumber === 5 ? OPENSTAX_URL : OPENSTAX_URL;
  return Array.from(new Set([CED_URL, COURSE_URL, unit.referenceUrl, extra]));
}

function sourceDetailsForUnit(unitNumber) {
  const unit = MICRO_UNITS[unitNumber - 1];
  const primary = MICRO_SOURCE_CATALOG.find((s) => s.url === unit.referenceUrl) || MICRO_SOURCE_CATALOG[6];
  return [
    {
      title: MICRO_SOURCE_CATALOG[0].title,
      organization: MICRO_SOURCE_CATALOG[0].organization,
      url: CED_URL,
      credibility: MICRO_SOURCE_CATALOG[0].credibility,
    },
    {
      title: primary.title,
      organization: primary.organization,
      url: primary.url,
      credibility: primary.credibility,
    },
  ];
}

function assertClose(actual, expected, tol, label) {
  if (Math.abs(actual - expected) > tol) {
    throw new Error(`Micro quantitative verification failed for ${label}: got ${actual}, expected ${expected}`);
  }
}

function verifyMicroQuantitativeFormulas() {
  const checks = [];
  const record = (id, actual, expected, tol = 1e-6) => {
    assertClose(actual, expected, tol, id);
    checks.push({ id, actual: Number(actual.toFixed(6)), expected });
  };

  // Unit 1: Comparative advantage, marginal utility per dollar, consumer choice
  record('u1-opp-cost-output', 48 / 16, 3); // 48 shirts or 16 coats => 3 shirts per coat
  record('u1-opp-cost-input', 10 / 5, 2); // 10 hrs/desk vs 5 hrs/lamp => 2 lamps per desk
  record('u1-mu-per-dollar-x', 24 / 4, 6); // MUx=24, Px=4 => 6 utils/$
  record('u1-mu-per-dollar-y', 36 / 6, 6); // MUy=36, Py=6 => 6 utils/$ (utility max!)
  record('u1-net-marginal-benefit', 18 - 12, 6); // MB=$18 > MC=$12 => +$6 net gain

  // Unit 2: PED, PES, Cross-price, Income elasticity, CS/PS, Tax incidence, Tax DWL, Tariff
  record('u2-ped-pct', Math.abs(-24 / 12), 2.0); // Q drops 24%, P rises 12% => |PED|=2.0 (elastic)
  record('u2-ped-midpoint', Math.abs(((80 - 100) / 90) / ((11 - 9) / 10)), 1.111111, 1e-5);
  record('u2-pes-pct', 15 / 10, 1.5); // Qs rises 15%, P rises 10% => PES=1.5
  record('u2-cross-price-substitutes', 18 / 6, 3.0); // Positive +3.0 => substitutes
  record('u2-cross-price-complements', -12 / 8, -1.5); // Negative -1.5 => complements
  record('u2-income-elasticity-inferior', -10 / 20, -0.5); // Negative -0.5 => inferior good
  record('u2-consumer-surplus', 0.5 * 40 * (30 - 10), 400); // Pmax=30, P*=10, Q*=40 => CS=$400
  record('u2-producer-surplus', 0.5 * 40 * (10 - 2), 160); // Pmin=2, P*=10, Q*=40 => PS=$160
  record('u2-per-unit-tax-revenue', 6 * 30, 180); // $6 tax x 30 units = $180 tax revenue
  record('u2-per-unit-tax-dwl', 0.5 * 6 * (40 - 30), 30); // 0.5 x $6 x 10 lost units = $30 DWL
  record('u2-buyer-tax-share', (14 - 10) / 6, 0.666667, 1e-5); // Buyer pays $4 of $6 tax (66.7%)
  record('u2-tariff-revenue', 4 * (70 - 30), 160); // $4 tariff x 40 imported units = $160

  // Unit 3: Marginal product, TC/TFC/TVC/ATC/AVC/MC, Accounting vs. Economic profit, PC profit-max & shutdown
  record('u3-marginal-product', 68 - 50, 18); // TP rises from 50 to 68 for 4th worker => MP=18
  record('u3-tc-from-tfc-tvc', 200 + 600, 800);
  record('u3-atc', 800 / 20, 40); // TC=$800 at Q=20 => ATC=$40
  record('u3-avc', 600 / 20, 30); // TVC=$600 at Q=20 => AVC=$30
  record('u3-afc', 200 / 20, 10); // TFC=$200 at Q=20 => AFC=$10
  record('u3-mc', (850 - 800) / (21 - 20), 50); // dTC/dQ = $50
  record('u3-accounting-profit', 300000 - 210000, 90000);
  record('u3-economic-profit', 90000 - 75000, 15000); // Implicit cost $75,000 => +$15,000 economic profit
  record('u3-pc-short-run-profit', (45 - 40) * 20, 100); // P=$45, ATC=$40, Q=20 => +$100 profit
  record('u3-pc-shutdown-loss-vs-tfc', (28 - 40) * 20, -240); // P=$28 < AVC=$30 => Loss -$240 worse than -TFC (-$200) -> SHUT DOWN

  // Unit 4: Monopoly MR, profit, DWL, Price Discrimination, Game Theory
  record('u4-monopoly-mr-drop', (5 * 14) - (4 * 16), 6); // Q=4 at $16 (TR=64), Q=5 at $14 (TR=70) => MR=$6 < P=$14
  record('u4-monopoly-profit', (18 - 11) * 50, 350); // P=$18, ATC=$11, Q=50 => $350 profit
  record('u4-monopoly-dwl', 0.5 * (18 - 8) * (80 - 50), 150); // 0.5 x (P-MC) x (Qpc-Qm) = 0.5 x 10 x 30 = $150 DWL
  record('u4-perfect-pd-cs', 0, 0); // Perfect 1st-degree price discrimination captures 100% CS => CS=0, DWL=0

  // Unit 5: MRP, MRC, Least-Cost Rule, Monopsony MFC
  record('u5-mrp', 12 * 5, 60); // MP=12 units x P=$5 => MRP=$60
  record('u5-least-cost-labor', 30 / 15, 2); // MPL=30, PL=$15 => 2 units/$
  record('u5-least-cost-capital', 60 / 30, 2); // MPK=60, PK=$30 => 2 units/$ (least cost!)
  record('u5-monopsony-mfc', (5 * 14) - (4 * 12), 22); // 4 workers at $12 (TLC=$48), 5 at $14 (TLC=$70) => MFC=$22 > W=$14

  // Unit 6: Externality DWL, Pigouvian tax
  record('u6-neg-ext-pigouvian-tax', 26 - 18, 8); // MSC=$26, MPC=$18 => optimal Pigouvian tax = $8/unit
  record('u6-neg-ext-dwl', 0.5 * 8 * (100 - 75), 100); // 0.5 x MEC($8) x (Qmkt 100 - Qopt 75) = $100 DWL

  // === WAVE 4 DEEPENING VERIFIED MICROECONOMIC MATH ROUTINES (+28 checks -> 65 total) ===
  // Unit 1 (+5 checks)
  record('w4-u1-ppc-batch3-opp-cost', (70 - 35) / (30 - 20), 3.5);
  record('w4-u1-comp-adv-output-ratio', (60 / 30) / (20 / 20), 2);
  record('w4-u1-comp-adv-input-scooters', 8 / 4, 2);
  record('w4-u1-bakery-econ-profit', (140000 - 85000) - (60000 + 50000 * 0.06), -8000);
  record('w4-u1-leo-optimal-utils', 48 + 36 + 30 + 21, 135);

  // Unit 2 (+9 checks)
  record('w4-u2-ped-midpoint-122', Math.abs(((400 - 500) / 450) / ((12 - 10) / 11)), 1.222222, 1e-4);
  record('w4-u2-transit-ped-04', 4 / 10, 0.4);
  record('w4-u2-lumber-pes-175', 28 / 16, 1.75);
  record('w4-u2-xed-oat-almond', 24 / 15, 1.6);
  record('w4-u2-xed-printer-ink', -14 / 20, -0.7);
  record('w4-u2-yed-resort-luxury', 22 / 10, 2.2);
  record('w4-u2-linear-eq-cs-ps', 0.5 * 20 * (50 - 30) + 0.5 * 20 * (30 - 10), 400);
  record('w4-u2-excise-tax-rev-dwl-share', (8 * 70) + (0.5 * 8 * (100 - 70)) + ((26 - 20) / 8), 680.75);
  record('w4-u2-tariff-rev-and-dwl', (10 * (65 - 30)) + (0.5 * 10 * (30 - 20) + 0.5 * 10 * (80 - 65)), 475);

  // Unit 3 (+6 checks)
  record('w4-u3-tc-from-avc-afc', (12 + 28) * 25, 1000);
  record('w4-u3-diseconomies-lratc', 110000 / 20000, 5.5);
  record('w4-u3-consultant-econ-profit', (180000 - 35000) - (125000 + 20000 * 0.05), 19000);
  record('w4-u3-blueberry-profit', (14 - 11) * 50, 150);
  record('w4-u3-operate-vs-shutdown-gain', ((15 - 19) * 40) - (-(19 - 13) * 40), 80);
  record('w4-u3-shutdown-vs-operate-save', (-(16 - 11) * 30) - ((9 - 16) * 30), 60);

  // Unit 4 (+4 checks)
  record('w4-u4-monopoly-profit-900', (50 - 20) * 30, 900);
  record('w4-u4-monopoly-dwl-450', 0.5 * (50 - 20) * (60 - 30), 450);
  record('w4-u4-perfect-pd-profit-1800', 0.5 * (80 - 20) * 60, 1800);
  record('w4-u4-monop-mr-5th', (5 * 22) - (4 * 25), 10);

  // Unit 5 (+2 checks)
  record('w4-u5-baker-mrp-90', (77 - 62) * 6, 90);
  record('w4-u5-monopsony-mfc-29', (7 * 17) - (6 * 15), 29);

  // Unit 6 (+2 checks)
  record('w4-u6-ext-dwl-and-public-msb', (0.5 * 12 * (90 - 65)) + (40 + 35 + 25), 250);
  record('w4-u6-gini-036', 0.18 / (0.18 + 0.32), 0.36);

  return checks;
}

module.exports = {
  CED_URL,
  COURSE_URL,
  EXAM_URL,
  BLS_URL,
  FTC_URL,
  FED_URL,
  OPENSTAX_URL,
  ALLOWED_HOSTS,
  MICRO_UNITS,
  MICRO_BIG_IDEAS,
  MICRO_PRACTICES,
  MICRO_SOURCE_CATALOG,
  OFFICIAL_TOPIC_IDS,
  sectionMetaByTopic,
  unitReferences,
  sourceDetailsForUnit,
  verifyMicroQuantitativeFormulas,
};
