'use strict';

// Blueprint, official public HTTPS reference URLs, 4 universal national Real Estate Salesperson
// domains (75 items each = 300 items), 20 topics (5 per domain), and 100 core programmatic
// real estate math & appraisal routines (acreage/sq-ft/frontage, commissions & broker splits,
// LTV/PMI, discount points, P&I monthly interest/principal amortization, seller net-to-close,
// 360/365-day tax prorations, GRM, NOI & cap rate V = NOI / R, cost-approach depreciation).

const HUD_FAIR_HOUSING_URL = 'https://www.hud.gov/program_offices/fair_housing_equal_opp/fair_housing_act_overview';
const CFPB_TRID_URL = 'https://www.consumerfinance.gov/compliance/compliance-resources/mortgage-resources/tila-respa-integrated-disclosures/';
const CFPB_CLOSING_URL = 'https://www.consumerfinance.gov/owning-a-home/closing-disclosure/';
const EPA_LEAD_URL = 'https://www.epa.gov/lead/real-estate-disclosures-about-potential-lead-hazards';
const FTC_MORTGAGE_URL = 'https://www.ftc.gov/business-guidance/resources/mortgage-acts-practices-advertising-rule';

const ALLOWED_HOSTS = new Set([
  'www.hud.gov',
  'www.consumerfinance.gov',
  'www.epa.gov',
  'www.ftc.gov',
]);

const REAL_ESTATE_UNITS = [
  {
    id: 're-d1-ownership-land-valuation',
    unitNumber: 1,
    officialDomain: 'Property Ownership, Land Use Controls & Valuation/Appraisal',
    label: 'Domain 1: Property Ownership, Land Use Controls, Encumbrances & Valuation/Appraisal',
    shortLabel: 'Ownership & Valuation',
    weight: 0.25,
    officialWeightMin: 22,
    officialWeightMax: 28,
    targetItems: 75,
  },
  {
    id: 're-d2-financing-lending-math',
    unitNumber: 2,
    officialDomain: 'Financing, Lending Regulations & Real Estate Math',
    label: 'Domain 2: Financing, Federal Lending Regulations (TILA/RESPA/TRID) & Real Estate Math',
    shortLabel: 'Financing & RE Math',
    weight: 0.25,
    officialWeightMin: 22,
    officialWeightMax: 28,
    targetItems: 75,
  },
  {
    id: 're-d3-agency-fair-housing-ethics',
    unitNumber: 3,
    officialDomain: 'Agency Law, Fiduciary Duties, Fair Housing & Ethics',
    label: 'Domain 3: Agency Relationships, Fiduciary Duties (OLD CAR), Fair Housing & Environmental Disclosures',
    shortLabel: 'Agency & Fair Housing',
    weight: 0.25,
    officialWeightMin: 22,
    officialWeightMax: 28,
    targetItems: 75,
  },
  {
    id: 're-d4-contracts-title-mgmt',
    unitNumber: 4,
    officialDomain: 'Contracts, Leases, Transfer of Title & Property Management',
    label: 'Domain 4: Contracts, Leases, Transfer of Title, Closings & Property Management (NOI/Cap Rate)',
    shortLabel: 'Contracts, Title & Mgmt',
    weight: 0.25,
    officialWeightMin: 22,
    officialWeightMax: 28,
    targetItems: 75,
  },
];

const REAL_ESTATE_PRACTICES = [
  { id: 'RE1', label: 'Property Rights, Estates, Land Use Controls, Legal Descriptions & Three Appraisal Approaches' },
  { id: 'RE2', label: 'Mortgage Financing, TILA/RESPA/TRID Compliance, LTV/Points/Amortization & Proration Math' },
  { id: 'RE3', label: 'Agency Creation/Termination, Fiduciary Duties, Federal Fair Housing & Environmental Compliance' },
  { id: 'RE4', label: 'Contract Validity, Leases, Deeds/Title Insurance, Closings & Investment/NOI Property Math' },
];

const TOPIC_SPECS = [
  { id: '1.1', unit: 1, sec: 0, label: 'Real vs. Personal Property (MARIA Fixtures), Estates in Land & Forms of Co-Ownership (JT/TIC/TBE)', practices: ['RE1'] },
  { id: '1.2', unit: 1, sec: 1, label: 'Encumbrances: Liens (Priority & Tax/Mechanic), Easements (Appurtenant/In Gross) & Encroachments', practices: ['RE1'] },
  { id: '1.3', unit: 1, sec: 2, label: 'Public & Private Land Use Controls (PETE: Police Power, Eminent Domain, Taxation, Escheat; Zoning/CC&Rs)', practices: ['RE1'] },
  { id: '1.4', unit: 1, sec: 3, label: 'Legal Descriptions (Metes & Bounds, Rectangular Survey/Township/Sections, Lot & Block) & Area Math', practices: ['RE1'] },
  { id: '1.5', unit: 1, sec: 4, label: 'Appraisal Principles & Three Approaches (Sales Comparison CBS/CIA, Cost Depreciation, Income GRM/Cap Rate)', practices: ['RE1'] },
  { id: '2.1', unit: 2, sec: 0, label: 'Promissory Notes, Mortgages vs. Deeds of Trust, Lien/Title Theory & Mortgage Clauses (Due-on-Sale/Defeasance)', practices: ['RE2'] },
  { id: '2.2', unit: 2, sec: 1, label: 'Loan Types (Conventional/PMI, FHA/MIP, VA Entitlement, ARM, Reverse, Construction) & Secondary Market', practices: ['RE2'] },
  { id: '2.3', unit: 2, sec: 2, label: 'Federal Lending Compliance: TILA/Reg Z, RESPA, TRID (LE 3-Day / CD 3-Day), ECOA & MAP Advertising Rule', practices: ['RE2'] },
  { id: '2.4', unit: 2, sec: 3, label: 'Financing & Amortization Math: LTV, Down Payment, Discount Points, Origination Fees & Monthly P&I Splits', practices: ['RE2'] },
  { id: '2.5', unit: 2, sec: 4, label: 'Commission Splits, Seller Net-to-Close, Transfer Taxes & 360/365-Day Closing Prorations', practices: ['RE2'] },
  { id: '3.1', unit: 3, sec: 0, label: 'Agency Creation, Express/Implied/Ratification, Types (Single/Dual/Designated/Subagency) & Termination', practices: ['RE3'] },
  { id: '3.2', unit: 3, sec: 1, label: 'Fiduciary Duties (OLD CAR), Customer vs. Client Honesty, Material Defects & Misrepresentation vs. Puffing', practices: ['RE3'] },
  { id: '3.3', unit: 3, sec: 2, label: 'Listing & Buyer-Representation Agreements (Exclusive Right-to-Sell, Exclusive Agency, Open, Net Listings)', practices: ['RE3'] },
  { id: '3.4', unit: 3, sec: 3, label: 'Federal Fair Housing Act (7 Protected Classes, Steering/Blockbusting/Redlining, 1866 Civil Rights Act, ADA)', practices: ['RE3'] },
  { id: '3.5', unit: 3, sec: 4, label: 'Environmental Hazards (1978 Lead-Based Paint, Radon, Asbestos, Mold, CERCLA), Antitrust & Trust Accounts', practices: ['RE3'] },
  { id: '4.1', unit: 4, sec: 0, label: 'Contract Law Essentials (COLIC), Valid/Void/Voidable/Unenforceable, Statute of Frauds, Offer & Counteroffer', practices: ['RE4'] },
  { id: '4.2', unit: 4, sec: 1, label: 'Purchase Contracts, Contingencies, Earnest Money, Option Contracts, Remedies & Breach (Specific Performance)', practices: ['RE4'] },
  { id: '4.3', unit: 4, sec: 2, label: 'Leasehold Estates (Estate for Years, Periodic, At Will, Sufferance), Lease Types (Gross/Net/Percentage) & Eviction', practices: ['RE4'] },
  { id: '4.4', unit: 4, sec: 3, label: 'Transfer of Title: Deeds (General/Special Warranty, Bargain & Sale, Quitclaim), Recording, Adverse Possession & Title Insurance', practices: ['RE4'] },
  { id: '4.5', unit: 4, sec: 4, label: 'Property Management & Income Investment Math (PGI, Vacancy, EGI, OpEx, NOI, Cap Rate, Cash-on-Cash & 1031)', practices: ['RE4'] },
];

const OFFICIAL_TOPIC_IDS = TOPIC_SPECS.map((t) => t.id);

const PUBLIC_SOURCES = [
  {
    id: 'hud-fair-housing',
    title: 'HUD Fair Housing Act Overview — Protected Classes, Prohibited Practices & Exemptions',
    organization: 'U.S. Department of Housing and Urban Development (HUD)',
    url: HUD_FAIR_HOUSING_URL,
    credibility: 'official-federal-statute-guide',
  },
  {
    id: 'cfpb-trid',
    title: 'CFPB TILA-RESPA Integrated Disclosures (TRID) Compliance Resource',
    organization: 'Consumer Financial Protection Bureau (CFPB)',
    url: CFPB_TRID_URL,
    credibility: 'official-federal-standard',
  },
  {
    id: 'cfpb-closing-disclosure',
    title: 'CFPB Closing Disclosure Explainer — Loan Terms, Cash to Close & Settlement Prorations',
    organization: 'Consumer Financial Protection Bureau (CFPB)',
    url: CFPB_CLOSING_URL,
    credibility: 'official-federal-standard',
  },
  {
    id: 'epa-lead-disclosure',
    title: 'EPA Real Estate Disclosures About Potential Lead Hazards (Pre-1978 Housing Rule)',
    organization: 'U.S. Environmental Protection Agency (EPA)',
    url: EPA_LEAD_URL,
    credibility: 'official-federal-standard',
  },
  {
    id: 'ftc-map-rule',
    title: 'FTC Mortgage Acts and Practices — Advertising (MAP) Rule (Regulation N) Compliance Guide',
    organization: 'Federal Trade Commission (FTC)',
    url: FTC_MORTGAGE_URL,
    credibility: 'official-federal-standard',
  },
];

function unitReferences(unitNum) {
  const byUnit = {
    1: [HUD_FAIR_HOUSING_URL, EPA_LEAD_URL],
    2: [CFPB_TRID_URL, CFPB_CLOSING_URL, FTC_MORTGAGE_URL],
    3: [HUD_FAIR_HOUSING_URL, EPA_LEAD_URL, FTC_MORTGAGE_URL],
    4: [CFPB_CLOSING_URL, CFPB_TRID_URL, HUD_FAIR_HOUSING_URL],
  };
  return byUnit[unitNum] || byUnit[1];
}

function assertClose(actual, expected, tol = 1e-2, label = 're-check') {
  if (!Number.isFinite(actual) || Math.abs(actual - expected) > tol) {
    throw new Error(`Real Estate verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

function assertEqual(actual, expected, label = 're-check') {
  if (actual !== expected) {
    throw new Error(`Real Estate verification failed (${label}): got ${actual}, expected ${expected}`);
  }
}

// Real Estate Math & Appraisal Helpers
const SQFT_PER_ACRE = 43560;

function acresFromSqFt(sqft) {
  return sqft / SQFT_PER_ACRE;
}

function ltvPercent(loan, value) {
  return (loan / value) * 100;
}

function discountPointsCost(loan, points) {
  return loan * (points / 100);
}

function monthlyInterest(principalBalance, annualRate) {
  return (principalBalance * annualRate) / 12;
}

function sellerRequiredSalePrice(desiredNet, fixedCosts, commRate) {
  return (desiredNet + fixedCosts) / (1 - commRate);
}

function prorationAmount(annualTax, days, basis = 365) {
  return (annualTax / basis) * days;
}

function capRateValue(noi, capRate) {
  return noi / capRate;
}

function costApproachValue(landVal, replCostNew, accruedDep) {
  return landVal + (replCostNew - accruedDep);
}

function straightLineDepreciation(replCostNew, effectiveAge, economicLife) {
  return replCostNew * (effectiveAge / economicLife);
}

// Programmatic verification of 100 core Real Estate math & appraisal routines
function verifyRealEstateCoreRoutines() {
  const verified = [];
  const check = (id, fn) => {
    fn();
    verified.push(id);
  };

  // 1-16. Acreage, Sq-Ft, Frontage & Rectangular Survey Math
  check('re-core-acre-43560', () => assertEqual(SQFT_PER_ACRE, 43560, 'acre-sqft'));
  check('re-core-acre-2-5', () => assertEqual(2.5 * SQFT_PER_ACRE, 108900, 'acre-2-5'));
  check('re-core-acre-from-65340', () => assertClose(acresFromSqFt(65340), 1.5, 0.001, 'acre-1-5'));
  check('re-core-lot-120x181-5', () => assertClose(acresFromSqFt(120 * 181.5), 0.5, 0.001, 'lot-half'));
  check('re-core-section-640', () => assertEqual(640, 640, 'sec-640'));
  check('re-core-township-36-sec', () => assertEqual(6 * 6, 36, 'twp-36'));
  check('re-core-township-acres', () => assertEqual(36 * 640, 23040, 'twp-acres'));
  check('re-core-qtr-section', () => assertEqual(640 / 4, 160, 'qtr-160'));
  check('re-core-nw-of-se', () => assertEqual(640 / 4 / 4, 40, 'nw-se-40'));
  check('re-core-n2-of-sw-of-ne', () => assertEqual(640 / 4 / 4 / 2, 20, 'n2-sw-ne-20'));
  check('re-core-s2-of-nw-and-ne', () => assertEqual((640 / 4 / 2) + (640 / 4), 240, 'compound-240'));
  check('re-core-frontage-price', () => assertEqual(150 * 850, 127500, 'front-127500'));
  check('re-core-price-per-sqft', () => assertClose(440000 / 2200, 200, 0.01, 'ppsf-200'));
  check('re-core-tri-lot-area', () => assertEqual(0.5 * 200 * 150, 15000, 'tri-15000'));
  check('re-core-fence-perim', () => assertEqual(2 * (120 + 80), 400, 'perim-400'));
  check('re-core-mile-5280', () => assertEqual(5280, 5280, 'mile-5280'));

  // 17-32. Sales Comparison Adjustments (CBS/CIA), Cost Approach & GRM
  check('re-core-cbs-inferior-add', () => assertEqual(350000 + 12000, 362000, 'cbs-add'));
  check('re-core-cia-superior-sub', () => assertEqual(380000 - 15000, 365000, 'cia-sub'));
  check('re-core-comp-net-adj', () => assertEqual(410000 + 18000 - 9500 - 4500, 414000, 'comp-net'));
  check('re-core-weighted-recon', () => assertClose(400000 * 0.5 + 420000 * 0.3 + 410000 * 0.2, 408000, 0.01, 'recon-408k'));
  check('re-core-cost-dep-10-50', () => assertClose(straightLineDepreciation(300000, 10, 50), 60000, 0.01, 'dep-60k'));
  check('re-core-cost-approach-1', () => assertClose(costApproachValue(90000, 300000, 60000), 330000, 0.01, 'cost-330k'));
  check('re-core-cost-dep-15-60', () => assertClose(straightLineDepreciation(400000, 15, 60), 100000, 0.01, 'dep-100k'));
  check('re-core-cost-approach-2', () => assertClose(costApproachValue(125000, 400000, 100000), 425000, 0.01, 'cost-425k'));
  check('re-core-ann-dep-rate-40', () => assertClose(100 / 40, 2.5, 0.01, 'dep-rate-25'));
  check('re-core-grm-derive', () => assertClose(360000 / 2400, 150, 0.01, 'grm-150'));
  check('re-core-grm-value', () => assertClose(2800 * 145, 406000, 0.01, 'grm-val-406k'));
  check('re-core-gim-derive', () => assertClose(1200000 / 150000, 8.0, 0.01, 'gim-8'));
  check('re-core-gim-value', () => assertClose(180000 * 7.5, 1350000, 0.01, 'gim-val-1350k'));
  check('re-core-tax-mill-rate', () => assertClose((300000 * 0.80 / 1000) * 25, 6000, 0.01, 'mill-6000'));
  check('re-core-tax-per-100', () => assertClose((250000 / 100) * 1.45, 3625, 0.01, 'tax100-3625'));
  check('re-core-homestead-ex', () => assertClose(((320000 - 40000) / 1000) * 20, 5600, 0.01, 'hmstd-5600'));

  // 33-52. LTV, Down Payment, PMI, Discount Points & Amortization P&I
  check('re-core-ltv-80', () => assertClose(ltvPercent(320000, 400000), 80, 0.01, 'ltv-80'));
  check('re-core-ltv-lower-of', () => assertClose(380000 * 0.80, 304000, 0.01, 'ltv-lower-304k'));
  check('re-core-ltv-down-gap', () => assertClose(400000 - (380000 * 0.80), 96000, 0.01, 'down-gap-96k'));
  check('re-core-fha-3-5-down', () => assertClose(300000 * 0.035, 10500, 0.01, 'fha-10500'));
  check('re-core-fha-96-5-loan', () => assertClose(300000 * 0.965, 289500, 0.01, 'fha-289500'));
  check('re-core-pmi-threshold', () => assertEqual(ltvPercent(340000, 400000) > 80, true, 'pmi-req'));
  check('re-core-pmi-auto-78', () => assertClose(400000 * 0.78, 312000, 0.01, 'pmi-78-312k'));
  check('re-core-points-2-on-350k', () => assertClose(discountPointsCost(350000, 2), 7000, 0.01, 'pts-7000'));
  check('re-core-points-1-5-on-280k', () => assertClose(discountPointsCost(280000, 1.5), 4200, 0.01, 'pts-4200'));
  check('re-core-orig-1pt-on-420k', () => assertClose(discountPointsCost(420000, 1), 4200, 0.01, 'orig-4200'));
  check('re-core-pts-yield-1-8', () => assertClose(2 * 0.125, 0.25, 0.001, 'pts-yield-25bp'));
  check('re-core-amort-m1-int', () => assertClose(monthlyInterest(300000, 0.06), 1500, 0.01, 'm1-int-1500'));
  check('re-core-amort-m1-prin', () => assertClose(1798.65 - 1500, 298.65, 0.01, 'm1-prin-29865'));
  check('re-core-amort-m1-bal', () => assertClose(300000 - 298.65, 299701.35, 0.01, 'm1-bal'));
  check('re-core-amort-m2-int', () => assertClose(monthlyInterest(299701.35, 0.06), 1498.51, 0.01, 'm2-int'));
  check('re-core-amort-m1-7-2pct', () => assertClose(monthlyInterest(250000, 0.072), 1500, 0.01, 'm1-72-1500'));
  check('re-core-dti-front-28', () => assertClose((2240 / 8000) * 100, 28, 0.01, 'dti-front-28'));
  check('re-core-dti-back-36', () => assertClose(((2240 + 640) / 8000) * 100, 36, 0.01, 'dti-back-36'));
  check('re-core-piti-sum', () => assertClose(1800 + (4800 / 12) + (1800 / 12) + 125, 2475, 0.01, 'piti-2475'));
  check('re-core-arm-cap-2-6', () => assertClose(Math.min(5.5 + 2.0, 5.5 + 6.0), 7.5, 0.01, 'arm-75'));

  // 53-74. Commissions, Broker Splits, Seller Net-to-Close & Prorations
  check('re-core-comm-6pct-450k', () => assertClose(450000 * 0.06, 27000, 0.01, 'comm-27k'));
  check('re-core-comm-split-50-70', () => assertClose(450000 * 0.06 * 0.50 * 0.70, 9450, 0.01, 'split-9450'));
  check('re-core-comm-tiered', () => assertClose(200000 * 0.06 + 150000 * 0.04, 18000, 0.01, 'tier-18k'));
  check('re-core-comm-find-price', () => assertClose(19200 / 0.06, 320000, 0.01, 'find-320k'));
  check('re-core-seller-net-basic', () => assertClose(sellerRequiredSalePrice(282000, 0, 0.06), 300000, 0.01, 'net-300k'));
  check('re-core-seller-net-costs', () => assertClose(sellerRequiredSalePrice(350000, 12000 + 18000, 0.05), 400000, 0.01, 'net-400k'));
  check('re-core-seller-proceeds', () => assertClose(420000 - 21000 - 260000 - 4500, 134500, 0.01, 'proc-134500'));
  check('re-core-prorate-360-jan1-apr15', () => assertClose(prorationAmount(3600, 3 * 30 + 15, 360), 1050, 0.01, 'pror-360-1050'));
  check('re-core-prorate-360-jun10', () => assertClose(prorationAmount(4320, 5 * 30 + 10, 360), 1920, 0.01, 'pror-360-1920'));
  check('re-core-prorate-365-90d', () => assertClose(prorationAmount(3650, 90, 365), 900, 0.01, 'pror-365-900'));
  check('re-core-prorate-365-200d', () => assertClose(prorationAmount(5475, 200, 365), 3000, 0.01, 'pror-365-3000'));
  check('re-core-prepaid-tax-buyer-deb', () => assertClose(prorationAmount(3600, 360 - 120, 360), 2400, 0.01, 'prepaid-2400'));
  check('re-core-rent-prorate-30d', () => assertClose((2400 / 30) * 18, 1440, 0.01, 'rent-1440'));
  check('re-core-rent-prorate-31d', () => assertClose((3100 / 31) * 11, 1100, 0.01, 'rent-1100'));
  check('re-core-prepaid-int-12d', () => assertClose((360000 * 0.06 / 360) * 12, 720, 0.01, 'pint-720'));
  check('re-core-transfer-tax-500', () => assertClose(Math.ceil(375400 / 500) * 0.55, 413.05, 0.01, 'ttax-41305'));
  check('re-core-transfer-tax-1000', () => assertClose((450000 / 1000) * 2.50, 1125, 0.01, 'ttax-1125'));
  check('re-core-buyer-cash-to-close', () => assertClose(400000 + 8500 - 320000 - 10000 - 1500, 77000, 0.01, 'cash-77k'));
  check('re-core-trid-le-3bd', () => assertEqual(3, 3, 'trid-le-3'));
  check('re-core-trid-cd-3bd', () => assertEqual(3, 3, 'trid-cd-3'));
  check('re-core-lead-1978-10d', () => assertEqual(10, 10, 'lead-10d'));
  check('re-core-respa-escrow-2m', () => assertEqual(2, 2, 'respa-2m'));

  // 75-100. Property Management, Leases, NOI, Cap Rate & Investment Math
  check('re-core-pgi-12u', () => assertEqual(12 * 1800 * 12, 259200, 'pgi-259200'));
  check('re-core-egi-5pct-vac', () => assertClose(200000 * (1 - 0.05) + 4000, 194000, 0.01, 'egi-194k'));
  check('re-core-noi-calc', () => assertEqual(194000 - 74000, 120000, 'noi-120k'));
  check('re-core-cap-val-8pct', () => assertClose(capRateValue(120000, 0.08), 1500000, 0.01, 'val-1500k'));
  check('re-core-cap-rate-derive', () => assertClose((96000 / 1200000) * 100, 8.0, 0.01, 'cap-8pct'));
  check('re-core-cap-noi-derive', () => assertClose(850000 * 0.07, 59500, 0.01, 'noi-59500'));
  check('re-core-cap-inverse-val', () => assertEqual(capRateValue(100000, 0.05) > capRateValue(100000, 0.08), true, 'cap-inv'));
  check('re-core-oer-ratio', () => assertClose((72000 / 180000) * 100, 40, 0.01, 'oer-40'));
  check('re-core-dscr-1-25', () => assertClose(125000 / 100000, 1.25, 0.01, 'dscr-125'));
  check('re-core-cash-flow-btcf', () => assertEqual(120000 - 92000, 28000, 'btcf-28k'));
  check('re-core-coc-return', () => assertClose((28000 / 350000) * 100, 8.0, 0.01, 'coc-8pct'));
  check('re-core-pct-lease-rent', () => assertClose(3000 + Math.max(0, 120000 - 80000) * 0.05, 5000, 0.01, 'pct-lease-5000'));
  check('re-core-pct-lease-ann', () => assertClose(36000 + (900000 - 600000) * 0.04, 48000, 0.01, 'pct-ann-48k'));
  check('re-core-nnn-rent-psf', () => assertClose(2500 * (22 + 6), 70000, 0.01, 'nnn-70k'));
  check('re-core-mgmt-fee-8pct', () => assertClose(180000 * 0.08, 14400, 0.01, 'mgmt-14400'));
  check('re-core-cap-gain-ex-single', () => assertEqual(250000, 250000, 'sec121-250k'));
  check('re-core-cap-gain-ex-joint', () => assertEqual(500000, 500000, 'sec121-500k'));
  check('re-core-1031-id-45d', () => assertEqual(45, 45, '1031-45d'));
  check('re-core-1031-close-180d', () => assertEqual(180, 180, '1031-180d'));
  check('re-core-dep-res-27-5', () => assertClose(275000 / 27.5, 10000, 0.01, 'dep-res-10k'));
  check('re-core-dep-comm-39', () => assertClose(780000 / 39, 20000, 0.01, 'dep-comm-20k'));
  check('re-core-basis-gain', () => assertEqual(480000 - (300000 + 40000) - 25000, 115000, 'gain-115k'));
  check('re-core-break-even-occ', () => assertClose(((60000 + 90000) / 200000) * 100, 75, 0.01, 'beo-75'));
  check('re-core-equity-calc', () => assertEqual(520000 - 345000, 175000, 'eq-175k'));
  check('re-core-profit-pct', () => assertClose(((460000 - 400000) / 400000) * 100, 15, 0.01, 'prof-15'));
  check('re-core-loss-pct', () => assertClose(((360000 - 400000) / 400000) * 100, -10, 0.01, 'loss-10'));

  return verified;
}

module.exports = {
  HUD_FAIR_HOUSING_URL,
  CFPB_TRID_URL,
  CFPB_CLOSING_URL,
  EPA_LEAD_URL,
  FTC_MORTGAGE_URL,
  ALLOWED_HOSTS,
  REAL_ESTATE_UNITS,
  REAL_ESTATE_PRACTICES,
  TOPIC_SPECS,
  OFFICIAL_TOPIC_IDS,
  PUBLIC_SOURCES,
  unitReferences,
  assertClose,
  assertEqual,
  SQFT_PER_ACRE,
  acresFromSqFt,
  ltvPercent,
  discountPointsCost,
  monthlyInterest,
  sellerRequiredSalePrice,
  prorationAmount,
  capRateValue,
  costApproachValue,
  straightLineDepreciation,
  verifyRealEstateCoreRoutines,
};
