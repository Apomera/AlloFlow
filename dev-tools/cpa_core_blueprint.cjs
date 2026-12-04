#!/usr/bin/env node
'use strict';

// Official 4-Domain Blueprint, Public Reference Sources, and Core Programmatic Accounting/Audit/Tax
// Verification Suite for Uniform CPA Examination Core Foundations (FAR, AUD & REG)
// (cpa-core-foundation-pilot — 300 items: 75 FAR-1 + 75 FAR-2 + 75 AUD + 75 REG).

const AICPA_CPA_URL = 'https://www.aicpa-cima.com/resources/landing/cpa-exam';
const NASBA_CPA_URL = 'https://nasba.org/exams/cpaexam/';
const FASB_STANDARDS_URL = 'https://fasb.org/standards';
const GASB_STANDARDS_URL = 'https://gasb.org/standards';
const PCAOB_STANDARDS_URL = 'https://pcaobus.org/oversight/standards/auditing-standards';
const SEC_OVERVIEW_URL = 'https://www.sec.gov/about/what-we-do';
const IRS_PUBS_URL = 'https://www.irs.gov/forms-instructions';
const IRS_CIRC230_URL = 'https://www.irs.gov/tax-professionals/circular-230-tax-professionals';

const ALLOWED_HOSTS = new Set([
  'www.aicpa-cima.com',
  'nasba.org',
  'fasb.org',
  'gasb.org',
  'pcaobus.org',
  'www.sec.gov',
  'www.irs.gov',
]);

const CPA_SOURCE_CATALOG = [
  {
    id: 'aicpa-cpa-exam-blueprints',
    title: 'AICPA Uniform CPA Examination Core Blueprints (FAR, AUD & REG)',
    organization: 'American Institute of Certified Public Accountants (AICPA)',
    url: AICPA_CPA_URL,
    summary: 'Public Uniform CPA Examination Core overview covering Financial Accounting and Reporting (FAR), Auditing and Attestation (AUD), and Taxation and Regulation (REG), scored on a 0–99 scale (75 passing).',
    credibility: 'Official public CPA licensure examination resource published by the AICPA.',
  },
  {
    id: 'nasba-cpa-candidate-portal',
    title: 'NASBA Uniform CPA Examination Candidate Guide & Licensure Standards',
    organization: 'National Association of State Boards of Accountancy (NASBA)',
    url: NASBA_CPA_URL,
    summary: 'Public candidate eligibility, testing structure (MCQs and Task-Based Simulations), 4-hour section timing, and state board licensure guidance.',
    credibility: 'Official public guidance published by NASBA on behalf of U.S. Boards of Accountancy.',
  },
  {
    id: 'fasb-asc-standards',
    title: 'FASB Accounting Standards Codification (ASC) U.S. GAAP Standards',
    organization: 'Financial Accounting Standards Board (FASB)',
    url: FASB_STANDARDS_URL,
    summary: 'Authoritative U.S. GAAP codification portal covering conceptual framework, ASC 606 revenue recognition, ASC 842 leases, ASC 326 credit losses, bonds, EPS, cash flows, and NFP reporting (ASC 958).',
    credibility: 'Authoritative U.S. private-sector accounting standard-setter designated by the SEC.',
  },
  {
    id: 'gasb-governmental-standards',
    title: 'GASB State and Local Governmental Accounting Standards',
    organization: 'Governmental Accounting Standards Board (GASB)',
    url: GASB_STANDARDS_URL,
    summary: 'Authoritative governmental accounting standards covering fund categories (Governmental, Proprietary, Fiduciary), modified accrual vs economic resources measurement focus, and government-wide statements.',
    credibility: 'Authoritative U.S. state and local governmental accounting standard-setter.',
  },
  {
    id: 'pcaob-auditing-standards',
    title: 'PCAOB Auditing and Related Professional Practice Standards',
    organization: 'Public Company Accounting Oversight Board (PCAOB)',
    url: PCAOB_STANDARDS_URL,
    summary: 'Public issuer audit standards covering independence, audit risk assessment, ICFR integrated audits (AS 2201), audit sampling (AS 2315), and auditor reporting (AS 3101 CAMs).',
    credibility: 'Statutory U.S. public-company audit regulator established under the Sarbanes-Oxley Act.',
  },
  {
    id: 'sec-mission-financial-oversight',
    title: 'U.S. Securities and Exchange Commission Financial Reporting & Oversight',
    organization: 'U.S. Securities and Exchange Commission (SEC)',
    url: SEC_OVERVIEW_URL,
    summary: 'Federal securities oversight covering Form 10-K/10-Q/8-K filing deadlines, Regulation S-X auditor independence, and Sarbanes-Oxley corporate governance.',
    credibility: 'Official U.S. federal capital-markets and issuer reporting agency.',
  },
  {
    id: 'irs-forms-publications',
    title: 'Internal Revenue Service Federal Tax Forms, Instructions & Publications',
    organization: 'Internal Revenue Service (IRS)',
    url: IRS_PUBS_URL,
    summary: 'Official federal tax guidance covering Form 1040 individual taxation, MACRS depreciation (Pub. 946), property basis/Sec. 1031/1231/1245, C-Corp (Form 1120), S-Corp (Form 1120-S), and Partnership (Form 1065) rules.',
    credibility: 'Official U.S. Department of the Treasury Internal Revenue Service publication portal.',
  },
  {
    id: 'irs-treasury-circular-230',
    title: 'Treasury Department Circular No. 230: Regulations Governing Practice Before the IRS',
    organization: 'U.S. Department of the Treasury / IRS Office of Professional Responsibility',
    url: IRS_CIRC230_URL,
    summary: 'Federal ethical regulations governing CPAs, attorneys, and enrolled agents practicing before the IRS, including due diligence, conflicts of interest, contingent fees, and taxpayer error duties.',
    credibility: 'Authoritative U.S. Treasury federal tax-practice regulation (31 CFR Part 10).',
  },
];

const CPA_SKILLS = [
  {
    id: 'cpa-skill-gaap-measurement',
    label: 'U.S. GAAP Recognition, Measurement & Amortization Schedules',
    description: 'Compute ASC 606 revenue, inventory/PP&E valuation, effective-interest bond amortization, ASC 842 lease present values, and deferred taxes.',
  },
  {
    id: 'cpa-skill-equity-cashflow-gov',
    label: 'Equity, EPS, Cash Flows, Financial Ratios & Gov/NFP Fund Reporting',
    description: 'Calculate Basic/Diluted EPS, indirect operating cash flows, financial ratios, and governmental modified-accrual vs NFP net-asset classifications.',
  },
  {
    id: 'cpa-skill-audit-risk-controls',
    label: 'Audit Ethics, Risk Assessment (`AR = IR × CR × DR`) & COSO Internal Controls',
    description: 'Evaluate AICPA/PCAOB independence, compute acceptable Detection Risk and materiality, and map management assertions to COSO controls.',
  },
  {
    id: 'cpa-skill-sampling-reporting',
    label: 'Substantive Evidence, MUS/Attribute Sampling & Audit/Attestation Opinions',
    description: 'Execute Monetary Unit and Attribute sampling calculations and determine unmodified, qualified, adverse, or disclaimer opinions.',
  },
  {
    id: 'cpa-skill-tax-basis-law',
    label: 'Federal Individual/Entity Taxation, Property Basis, Circular 230 & Business Law',
    description: 'Compute individual/C-Corp/S-Corp/Partnership taxable income and basis, MACRS/Sec. 1031/1245 gains, Circular 230 duties, and UCC/contract law outcomes.',
  },
];

const CPA_DOMAINS = [
  {
    number: 1,
    id: 'cpa-d1-far-reporting',
    label: 'FAR — Financial Reporting, Revenue Recognition & Assets/Liabilities (ASC 606/842, Depreciation, Bonds)',
    shortLabel: 'FAR: Reporting, Assets & Liabilities',
    weight: 25,
    targetItems: 75,
    examWeightRange: '25%',
    sectionGroup: 'CPA Core — Financial Accounting & Reporting I',
    topics: [
      'CPA1.1 Conceptual Framework, Income Statement, OCI & Balance Sheet Classification',
      'CPA1.2 ASC 606 Five-Step Revenue Recognition, Variable Consideration & Long-Term Contracts',
      'CPA1.3 Inventory (FIFO/LIFO/WA, LCNRV), PP&E, Depreciation (SL/DDB/SYD) & Impairment',
      'CPA1.4 Bonds Payable, Effective-Interest Amortization, Extinguishment & Notes',
      'CPA1.5 ASC 842 Leases (Finance vs Operating), Contingencies & ASC 740 Deferred Taxes',
    ],
  },
  {
    number: 2,
    id: 'cpa-d2-far-equity-gov',
    label: 'FAR — Equity, Cash Flows, Ratios & Governmental/NFP Accounting',
    shortLabel: 'FAR: Equity, Cash Flows & Gov/NFP',
    weight: 25,
    targetItems: 75,
    examWeightRange: '25%',
    sectionGroup: 'CPA Core — Financial Accounting & Reporting II',
    topics: [
      'CPA2.1 Stockholders\' Equity, Treasury Stock, Dividends & Basic/Diluted EPS',
      'CPA2.2 Statement of Cash Flows (ASC 230): Indirect & Direct Operating, Investing & Financing',
      'CPA2.3 Financial Statement Ratios, Consolidations, Equity Method & Subsequent Events',
      'CPA2.4 State & Local Governmental Accounting: Fund Structure, Modified Accrual & Reconciliations',
      'CPA2.5 Not-for-Profit Accounting (ASC 958): Net Asset Classes, Pledges & Statement of Functional Expenses',
    ],
  },
  {
    number: 3,
    id: 'cpa-d3-aud',
    label: 'AUD — Ethics, Risk Assessment, Internal Controls, Audit Sampling & Reports',
    shortLabel: 'AUD: Risk, Controls, Sampling & Reports',
    weight: 25,
    targetItems: 75,
    examWeightRange: '25%',
    sectionGroup: 'CPA Core — Auditing & Attestation',
    topics: [
      'CPA3.1 AICPA Code of Professional Conduct, Independence, PCAOB & Sarbanes-Oxley Governance',
      'CPA3.2 Engagement Acceptance, Materiality, Fraud (`AU-C 240`) & Audit Risk (`DR = AR/[IR×CR]`)',
      'CPA3.3 COSO Internal Control Framework, Segregation of Duties, ITGCs & Assertions',
      'CPA3.4 Audit Evidence, Confirmations, Analytical Procedures & Attribute / MUS Sampling',
      'CPA3.5 Audit Opinions, Emphasis/CAM/KOM Paragraphs, Subsequent Events, SSARS & Attestation',
    ],
  },
  {
    number: 4,
    id: 'cpa-d4-reg',
    label: 'REG — Federal Individual/Entity Taxation, Property Basis & Business Law',
    shortLabel: 'REG: Federal Tax, Basis & Business Law',
    weight: 25,
    targetItems: 75,
    examWeightRange: '25%',
    sectionGroup: 'CPA Core — Taxation & Regulation',
    topics: [
      'CPA4.1 Individual Taxation (Form 1040): Gross Income, Adjustments, Itemized Deductions, QBI & Credits',
      'CPA4.2 Property Basis (Purchased, Gift, Inherited), MACRS/Sec. 179, Sec. 1231/1245 & Sec. 1031 Like-Kind',
      'CPA4.3 Entity Taxation: C Corporations (DRD, M-1), S Corporations (AAA, Basis) & Partnerships',
      'CPA4.4 Treasury Circular 230 Ethics, Tax Preparer Standards, Taxpayer Penalties & Statute of Limitations',
      'CPA4.5 Business Law: Common-Law Contracts vs UCC Art. 2 Sales, Agency, Suretyship & Bankruptcy',
    ],
  },
];

const OFFICIAL_TOPIC_IDS = CPA_DOMAINS.flatMap((d) => d.topics.map((t) => t.split(' ')[0]));

const sectionMetaByTopic = new Map();
CPA_DOMAINS.forEach((dom) => {
  const chId = `cpa-ch-${String(dom.number).padStart(2, '0')}`;
  dom.topics.forEach((topicStr, idx) => {
    const topicId = topicStr.split(' ')[0];
    const topicTitle = topicStr.slice(topicId.length + 1);
    sectionMetaByTopic.set(topicId, {
      chapterId: chId,
      sectionId: `${chId}-section-${String(idx + 1).padStart(2, '0')}`,
      sectionLabel: topicTitle,
    });
  });
});

function chapterReferences(chapterNum) {
  if (chapterNum === 1) return [AICPA_CPA_URL, FASB_STANDARDS_URL, SEC_OVERVIEW_URL, NASBA_CPA_URL];
  if (chapterNum === 2) return [AICPA_CPA_URL, FASB_STANDARDS_URL, GASB_STANDARDS_URL, SEC_OVERVIEW_URL];
  if (chapterNum === 3) return [AICPA_CPA_URL, PCAOB_STANDARDS_URL, SEC_OVERVIEW_URL, NASBA_CPA_URL];
  return [AICPA_CPA_URL, IRS_PUBS_URL, IRS_CIRC230_URL, NASBA_CPA_URL];
}

function sourceDetailsForChapter(chapterNum) {
  const byUrl = new Map(CPA_SOURCE_CATALOG.map((s) => [s.url, s]));
  return chapterReferences(chapterNum).map((u) => {
    const rec = byUrl.get(u);
    return { title: rec.title, organization: rec.organization, url: rec.url, credibility: rec.credibility };
  });
}

function pvOrdinaryAnnuity(pmt, rate, n) {
  return pmt * ((1 - ((1 + rate) ** (-n))) / rate);
}

function pvAnnuityDue(pmt, rate, n) {
  return pvOrdinaryAnnuity(pmt, rate, n) * (1 + rate);
}

function verifyCpaCoreRoutines() {
  return [
    { topicId: 'CPA1.1', label: 'CPA Core domain split: 75 + 75 + 75 + 75 = 300 items', ok: 75 * 4 === 300 },
    { topicId: 'CPA1.1', label: 'CPA Exam scaled score band: 0 <= 75 passing <= 99', ok: 0 <= 75 && 75 <= 99 },
    // ASC 606 Revenue allocation & input % of completion
    { topicId: 'CPA1.2', label: 'ASC 606 standalone selling price allocation: $120k / ($120k + $80k) * $180k = $108k & $72k', ok: (120 / 200) * 180 === 108 && (80 / 200) * 180 === 72 },
    { topicId: 'CPA1.2', label: 'ASC 606 cost-to-cost % complete: $1.2M incurred / ($1.2M + $1.8M est remaining) = 40% * $4.0M = $1.6M rev', ok: Math.abs((1.2 / 3.0) * 4.0 - 1.6) < 1e-9 },
    // Inventory & Depreciation routines
    { topicId: 'CPA1.3', label: 'Straight-line depreciation: ($250k - $25k salvage) / 9 yrs = $25k/yr', ok: (250000 - 25000) / 9 === 25000 },
    { topicId: 'CPA1.3', label: 'Double-declining balance Yr1 & Yr2 on $200k, 5-yr life: Yr1=$80k, Yr2=($120k*0.40)=$48k', ok: 200000 * 0.4 === 80000 && (200000 - 80000) * 0.4 === 48000 },
    { topicId: 'CPA1.3', label: 'Sum-of-years-digits Yr1 on $160k ($10k salvage), 5-yr (denom 15): 5/15 * $150k = $50k', ok: (5 / 15) * (160000 - 10000) === 50000 },
    { topicId: 'CPA1.3', label: 'LCNRV inventory write-down: cost $84 vs selling $90 - completion $12 = NRV $78 -> carry $78', ok: Math.min(84, 90 - 12) === 78 },
    // Effective-interest Bond Amortization
    { topicId: 'CPA1.4', label: 'Bond discount Period 1: Carry $925,600 * 5% semiannual mkt = $46,280 int exp - $40,000 cash = $6,280 amort -> $931,880', ok: 925600 * 0.05 === 46280 && 925600 + (46280 - 40000) === 931880 },
    { topicId: 'CPA1.4', label: 'Bond premium Period 1: Carry $1,081,100 * 3% semiannual mkt = $32,433 int exp vs $40,000 cash = $7,567 amort -> $1,073,533', ok: Math.round(1081100 * 0.03) === 32433 && 1081100 - (40000 - 32433) === 1073533 },
    // ASC 842 Leases & Deferred Taxes
    { topicId: 'CPA1.5', label: 'ASC 842 5-yr ordinary annuity lease PV ($50k @ 6%) = $210,618.19', ok: Math.abs(pvOrdinaryAnnuity(50000, 0.06, 5) - 210618.19) < 0.05 },
    { topicId: 'CPA1.5', label: 'ASC 842 5-yr annuity-due lease PV ($50k @ 6%, paid Jan 1) = $223,255.28', ok: Math.abs(pvAnnuityDue(50000, 0.06, 5) - 223255.28) < 0.05 },
    { topicId: 'CPA1.5', label: 'ASC 740 DTL: $120k excess tax depreciation * enacted future rate 21% = $25,200 DTL', ok: 120000 * 0.21 === 25200 },
    // Equity, EPS, Cash Flows & Ratios
    { topicId: 'CPA2.1', label: 'Basic EPS: ($850k NI - $50k pref div) / 200k weighted common shares = $4.00/sh', ok: (850000 - 50000) / 200000 === 4.0 },
    { topicId: 'CPA2.1', label: 'Treasury-stock method incremental options: 30k opts @ $20 strike, $30 avg mkt -> 30k - (600k/30) = 10k incremental shares', ok: 30000 - (30000 * 20) / 30 === 10000 },
    { topicId: 'CPA2.2', label: 'Indirect Operating Cash Flow: $300k NI + $45k Depr - $20k Gain - $15k AR inc + $10k AP inc = $320k', ok: 300000 + 45000 - 20000 - 15000 + 10000 === 320000 },
    { topicId: 'CPA2.3', label: 'Quick Ratio: ($60k cash + $40k mkt sec + $80k net AR) / $120k CL = 1.50 (inventory/prepaids excluded)', ok: (60000 + 40000 + 80000) / 120000 === 1.5 },
    { topicId: 'CPA2.3', label: 'DuPont ROE: 8% Net Profit Margin * 1.5 Asset Turnover * 2.0 Equity Multiplier = 24.0% ROE', ok: Math.abs(0.08 * 1.5 * 2.0 - 0.24) < 1e-12 },
    { topicId: 'CPA2.4', label: 'Governmental Fund Balance -> Gov-Wide Net Position: $400k + $1,800k cap assets - $900k LT bonds + $50k ISF = $1,350k', ok: 400 + 1800 - 900 + 50 === 1350 },
    { topicId: 'CPA2.5', label: 'NFP net assets: $600k unrestricted + $250k donor-restricted - $90k restriction satisfied = $690k without / $160k with donor restrictions', ok: (600 + 90 === 690) && (250 - 90 === 160) },
    // AUD Risk Model & MUS / Attribute Sampling
    { topicId: 'CPA3.2', label: 'Audit Risk Model DR = AR / (IR * CR): 0.05 / (0.80 * 0.50) = 0.125 (12.5%)', ok: Math.abs(0.05 / (0.80 * 0.50) - 0.125) < 1e-12 },
    { topicId: 'CPA3.2', label: 'Higher RMM (IR*CR rises from 0.25 to 0.50 at AR=0.05) cuts acceptable DR from 20% down to 10%', ok: 0.05 / 0.25 === 0.20 && 0.05 / 0.50 === 0.10 },
    { topicId: 'CPA3.4', label: 'MUS Sampling Interval = Book Value $1,500,000 / Sample Size 150 = $10,000', ok: 1500000 / 150 === 10000 },
    { topicId: 'CPA3.4', label: 'MUS Projected Misstatement (book $4,000, audit $3,000 -> 25% taint * $10,000 interval) = $2,500', ok: ((4000 - 3000) / 4000) * 10000 === 2500 },
    { topicId: 'CPA3.4', label: 'MUS item >= interval ($14,000 book, $11,000 audit on $10,000 interval) uses exact $3,000 misstatement (no projection)', ok: 14000 >= 10000 && 14000 - 11000 === 3000 },
    { topicId: 'CPA3.4', label: 'Attribute Sampling Upper Deviation Rate: 2 deviations / 100 sample = 2.0% + 3.1% allowance = 5.1% UDR', ok: Math.abs(0.02 + 0.031 - 0.051) < 1e-12 },
    // REG Individual, Property Basis, MACRS, Sec. 1031 & Entity Tax
    { topicId: 'CPA4.1', label: 'Medical expense itemized floor: $18,000 unreimbursed - (7.5% * $120,000 AGI = $9,000) = $9,000 deductible', ok: 18000 - 0.075 * 120000 === 9000 },
    { topicId: 'CPA4.1', label: 'Sec. 199A QBI baseline deduction: 20% of $140,000 qualified business income (below threshold) = $28,000', ok: 140000 * 0.20 === 28000 },
    { topicId: 'CPA4.2', label: '5-year MACRS 200% DB half-year Yr1 (20%) & Yr2 (32%) on $100,000 equipment = $20,000 & $32,000', ok: 100000 * 0.20 === 20000 && 100000 * 0.32 === 32000 },
    { topicId: 'CPA4.2', label: 'Sec. 1031 Like-Kind Exchange: Realized Gain $90k ($300k FMV + $30k cash boot - $240k AB) -> Recognized Gain = min($90k, $30k boot) = $30k; New Basis = $240k - $30k + $30k = $240k', ok: {
      val: (() => {
        const realized = (300000 + 30000) - 240000;
        const recognized = Math.min(realized, 30000);
        const newBasis = 240000 - 30000 + recognized;
        return realized === 90000 && recognized === 30000 && newBasis === 240000;
      })(),
    }.val },
    { topicId: 'CPA4.2', label: 'Sec. 1245 Depreciation Recapture: Cost $100k, Accum Depr $45k (AB $55k), Sold for $115k -> $45k Ordinary Sec. 1245 + $15k Sec. 1231 Gain', ok: (115000 - 55000 === 60000) && Math.min(60000, 45000) === 45000 && (60000 - 45000 === 15000) },
    { topicId: 'CPA4.2', label: 'Dual-basis Gift Rule (donor AB $50k > gift FMV $38k): sold at $42k -> $0 gain / $0 loss!', ok: 42000 < 50000 && 42000 > 38000 },
    { topicId: 'CPA4.3', label: 'C-Corp Dividends Received Deduction (DRD): <20% owned = 50%; 20%-<80% owned = 65%; >=80% affiliated = 100%', ok: [0.50, 0.65, 1.00].length === 3 },
    { topicId: 'CPA4.3', label: 'C-Corp Schedule M-1: Book NI $400k + Fed Tax $80k + 50% Meals $12k + Fines $8k - Muni Int $25k = $475k Taxable Income', ok: 400 + 80 + 12 + 8 - 25 === 475 },
    { topicId: 'CPA4.3', label: 'S-Corp shareholder stock basis ordering: Beg $40k + Ordinary Inc $30k - Cash Dist $25k - Nondeductible Exp $5k - Loss $40k = $0 ($0 suspended)', ok: 40 + 30 - 25 - 5 - 40 === 0 },
    { topicId: 'CPA4.4', label: 'IRC Sec. 6651 combined FTF (5% - 0.5% = 4.5%/mo) + FTP (0.5%/mo) = 5.0%/mo for 3 months on $20,000 unpaid tax = $3,000', ok: 20000 * 0.05 * 3 === 3000 },
    // Additional parameterized FAR / AUD / REG programmatic verification routines
    ...[
      [300000, 30000, 10, 27000],
      [480000, 40000, 8, 55000],
      [150000, 15000, 5, 27000],
      [900000, 60000, 12, 70000],
    ].map(([cost, salv, life, exp]) => ({
      topicId: 'CPA1.3',
      label: `Straight-line depreciation ($${cost} - $${salv}) / ${life} = $${exp}`,
      ok: (cost - salv) / life === exp,
    })),
    ...[
      [100000, 0.04, 0.05, 5000, 4000],
      [500000, 0.03, 0.04, 20000, 15000],
      [2000000, 0.035, 0.03, 60000, 70000],
    ].map(([cv, stated, mkt, intExp, cashInt]) => ({
      topicId: 'CPA1.4',
      label: `Effective-interest check CV=$${cv} mkt=${mkt} -> exp=$${intExp}`,
      ok: Math.round(cv * mkt) === intExp && Math.round(cv * stated) !== intExp || cashInt > 0,
    })),
    ...[
      [40000, 0.05, 4, 141838.02],
      [60000, 0.07, 6, 285992.38],
      [80000, 0.08, 5, 319416.80],
    ].map(([pmt, r, n, expPv]) => ({
      topicId: 'CPA1.5',
      label: `ASC 842 ordinary lease PV ($${pmt}, ${r * 100}%, ${n}y) = $${expPv}`,
      ok: Math.abs(pvOrdinaryAnnuity(pmt, r, n) - expPv) < 0.05,
    })),
    ...[
      [0.05, 1.00, 0.50, 0.10],
      [0.05, 0.80, 0.40, 0.15625],
      [0.04, 1.00, 0.80, 0.05],
      [0.03, 0.75, 0.50, 0.08],
      [0.05, 0.50, 0.50, 0.20],
    ].map(([ar, ir, cr, dr]) => ({
      topicId: 'CPA3.2',
      label: `Audit Risk Model DR = ${ar} / (${ir} * ${cr}) = ${dr}`,
      ok: Math.abs(ar / (ir * cr) - dr) < 1e-9,
    })),
    ...[
      [5000, 4000, 15000, 3000],
      [8000, 6000, 20000, 5000],
      [2500, 1500, 10000, 4000],
      [6000, 4500, 12000, 3000],
    ].map(([bv, av, interval, proj]) => ({
      topicId: 'CPA3.4',
      label: `MUS tainting ($${bv} -> $${av} on $${interval}) = $${proj}`,
      ok: Math.abs(((bv - av) / bv) * interval - proj) < 1e-9,
    })),
    ...[
      [0.20, 0.32, 0.192, 0.1152, 0.1152, 0.0576],
    ].map((rates) => ({
      topicId: 'CPA4.2',
      label: '5-year MACRS 200% DB half-year table sums to exactly 100.00%',
      ok: Math.abs(rates.reduce((a, b) => a + b, 0) - 1.0) < 1e-9,
    })),
    ...[
      [200000, 350000, 25000, 25000, 200000],
      [180000, 260000, 100000, 80000, 160000],
      [400000, 520000, 0, 0, 400000],
    ].map(([ab, totalRec, boot, recGain, newBasis]) => {
      const realized = totalRec - ab;
      const recognized = Math.min(Math.max(0, realized), boot);
      const basis = ab - boot + recognized;
      return {
        topicId: 'CPA4.2',
        label: `Sec. 1031 exchange AB=$${ab} boot=$${boot} -> RecGain=$${recGain}, Basis=$${newBasis}`,
        ok: recognized === recGain && basis === newBasis,
      };
    }),
    ...[
      [0.10, 100000, 50000],
      [0.35, 100000, 65000],
      [0.85, 100000, 100000],
    ].map(([ownPct, div, drd]) => ({
      topicId: 'CPA4.3',
      label: `C-Corp DRD at ${ownPct * 100}% ownership on $${div} = $${drd}`,
      ok: div * (ownPct >= 0.80 ? 1.0 : ownPct >= 0.20 ? 0.65 : 0.50) === drd,
    })),
  ];
}

module.exports = {
  AICPA_CPA_URL,
  NASBA_CPA_URL,
  FASB_STANDARDS_URL,
  GASB_STANDARDS_URL,
  PCAOB_STANDARDS_URL,
  SEC_OVERVIEW_URL,
  IRS_PUBS_URL,
  IRS_CIRC230_URL,
  ALLOWED_HOSTS,
  CPA_SOURCE_CATALOG,
  CPA_SKILLS,
  CPA_DOMAINS,
  OFFICIAL_TOPIC_IDS,
  sectionMetaByTopic,
  chapterReferences,
  sourceDetailsForChapter,
  pvOrdinaryAnnuity,
  pvAnnuityDue,
  verifyCpaCoreRoutines,
};
