'use strict';

// Study Layers for NMLS SAFE MLO (`nmls-safe-mlo-foundation-pilot`):
// 4 quickReference, 30 glossary, 6 playbooks, 4 unique unscored applied origination workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { NMLS_SAFE_MLO_UNITS, NMLS_SAFE_MLO_TOPICS } = require('./nmls_safe_mlo_blueprint.cjs');

function buildNmlsSafeMloStudyLayers({ items, chapters }) {
  const byTopic = (tid) => items.filter((it) => it.topicId === tid).map((it) => it.id);

  const quickReference = [
    {
      id: 'mlo-qr-01',
      unitId: NMLS_SAFE_MLO_UNITS[0].id,
      title: 'D1 Quick Reference: TILA/Reg Z, RESPA/Reg X, TRID Clocks & Fair Lending/BSA Numbers',
      formulas: [
        'TILA APR Tolerance: 0.125% (1/8%) Regular · 0.250% (1/4%) Irregular | Refi Rescission: 3 specific business days (3 yrs if omitted)',
        'HOEPA Sec 32: >6.5% APOR (1st) / >8.5% (sub) OR >5% points & fees (HUD Counseling) | HPML: >1.5% APOR (5-yr Escrow + 2nd flip appraisal)',
        'TRID Clocks: 6 Items (ALIENS) -> LE <=3 gen bd -> Open 10 bd -> Wait >=7 spec bd -> Rev LE >=4 bd -> CD >=3 spec bd -> Cure <=60 cal d',
        'TRID Tolerances: 0% (Lender/Affil/Non-Shop/Transfer Tax) · 10% Cumul (Recording + On-List) · Unlimited (Prepaids/Escrow/Off-List)',
        'RESPA: Sec 8 $10k/1yr · AfBA >1% · Escrow Cushion <=1/6th (2 mo) · Surplus >=$50 refund 30d · 15d Goodbye/Hello · 60d grace · 120d foreclosure',
      ],
      decisionRules: [
        'Only THREE Closing Disclosure changes restart a 3-business-day wait: APR inaccurate beyond tolerance, Loan Product change, or Prepayment Penalty added.',
        'ECOA uniquely adds Age, Marital Status ("married/unmarried/separated"), and Public Assistance; Fair Housing uniquely adds Familial Status and Disability.',
        'BSA/AML RMLO SAR threshold is >=$5,000 filed within 30 calendar days, retained 5 years, with ZERO tipping off of the borrower.',
      ],
      cautions: [
        'Before Loan Estimate delivery and intent to proceed, ONLY a bona fide reasonable credit report fee may be charged—NEVER an appraisal fee.',
        'HMDA visual/surname observation on demographic refusal applies ONLY to face-to-face/video applications, never telephone, mail, or online.',
      ],
    },
    {
      id: 'mlo-qr-02',
      unitId: NMLS_SAFE_MLO_UNITS[1].id,
      title: 'D2 Quick Reference: Conventional/FHA/VA/USDA, ARM Caps, Amortization & HPA PMI',
      formulas: [
        'FHA: 3.5% down (>=580) · 1.75% UFMIP · Lifetime MIP (>90% LTV; 11 yrs <=90%) · 31/43 DTI · 6% Seller IPC · Primary Residence',
        'VA: 0% down · COE · No Monthly PMI · 2.15% 1st / 3.30% sub fee (Disabled Exempt) · 41% + Residual Income · 4% Concessions',
        'USDA Sec 502: 0% down · Rural Map + <=115% AMI · 1.0% upfront / 0.35% annual · 29/41 DTI | Conv Fannie IPC: 3% (>90) / 6% (75–90) / 9% (<=75) / 2% Inv',
        'ARM Fully Indexed Rate = Variable Index (SOFR/CMT) + Fixed Margin | Caps = Initial / Periodic / Lifetime | Notices: CHARM <=3bd · 1st 210–240d · Next 60–120d',
        'Month 1 Interest = (Bal × Rate)/12 · 1 Point = 1% Loan · Breakeven = Cost / Savings | HPA PMI (Conv): 80% Req · 78% Auto · Mo 180 Midpoint',
      ],
      decisionRules: [
        'Ginnie Mae guarantees government MBS (FHA/VA/USDA) with explicit U.S. full faith and credit; Fannie Mae (DU) and Freddie Mac (LPA) buy conventional conforming loans.',
        'HPA PMI cancellation uses ORIGINAL property value (lesser of purchase price or initial appraisal) and NEVER applies to FHA annual MIP or LPMI.',
        'QM Prepayment Penalties are allowed ONLY on fixed-rate non-HPML QMs, capped at 2% Yr 1 / 2% Yr 2 / 1% Yr 3 (banned on ARMs, FHA, VA, HOEPA).',
      ],
      cautions: [
        'Always compute ARM lifetime ceilings from the INITIAL start rate (Start + Lifetime Cap), never from a later adjusted rate.',
        'Property tax and special assessment liens hold statutory super-priority ahead of earlier-recorded first mortgages; open HELOCs need Subordination Agreements on first-lien refinances.',
      ],
    },
    {
      id: 'mlo-qr-03',
      unitId: NMLS_SAFE_MLO_UNITS[2].id,
      title: 'D3 Quick Reference: Underwriting Income, DTI/LTV/CLTV/HCLTV, Appraisals & Closing Math',
      formulas: [
        'Income: Biweekly = Pay × 26 / 12 · Semi-Monthly = Pay × 2 · Hourly = Rate × 40 × 52 / 12 · 2-Yr Variable = Sum / 24 (Declining = Lower Year)',
        'Special Income: Self-Emp >=25% (+Depreciation) · Rental = Gross × 0.75 · Non-Taxable Gross-Up = +25% Conv / +15% FHA · Continuance >=3 yrs',
        'Ratios: Front = PITIA / Gross · Back = (PITIA + Debts) / Gross | Purchase LTV = Lesser of Price/Appraisal · CLTV = +Drawn 2nd · HCLTV = +Full HELOC',
        'Appraisal: Sales Comp = CBS / CIA (Adjust Comp ONLY!) · Cost = New − Depr + Land · Income = Gross Rent × GRM',
        'Closing: Per-Diem = (Loan × Rate) / 365 × Days · Arrears Tax = Dr Seller / Cr Buyer · Prepaid = Dr Buyer / Cr Seller · Cash = Down + Costs − EMD − Credits',
      ],
      decisionRules: [
        'Representative Tri-Merge FICO: middle score for a sole applicant; LOWER of the two middle scores for joint co-borrowers.',
        'Auto installment loans with <=10 payments left may be excluded (conventional), but automotive LEASES must ALWAYS be included in back-end DTI.',
        'General QM rules require verifying 8 ATR factors, banning IO/NegAm/Balloon/>30yr terms, capping points & fees at 3%, and granting Safe Harbor below APOR + 1.5%.',
      ],
      cautions: [
        'Never exclude condo HOA dues from front-end PITIA, and never include utilities, groceries, or cell phone bills in back-end DTI.',
        'First regular monthly mortgage payment falls on the 1st of the SECOND following month after closing (e.g., April 18 close with prepaid April interest -> June 1 first payment).',
      ],
    },
    {
      id: 'mlo-qr-04',
      unitId: NMLS_SAFE_MLO_UNITS[3].id,
      title: 'D4 Quick Reference: SAFE Act Licensing, State Authority, Fraud Schemes & Retention Ladder',
      formulas: [
        'SAFE Education: 20-Hr PE (3 Fed / 3 Ethics / 2 Non-Trad / 12 Elec) · 8-Hr Annual CE (3 Fed / 2 Ethics / 2 Non-Trad / 1 Elec; Successive Years Rule)',
        'SAFE Exam & Renewal: Pass >=75% · Fail Waits: 30d / 30d / 180d · 5-Yr Lapse = Retake · Annual Renewal: Nov 1 – Dec 31 · Forms: MU1/MU2/MU3/MU4',
        'Temporary Authority (Sec 106): Max 120 days (Registered Bank >=1 yr OR State Licensed >=30 d; barred by any prior denial, suspension, revocation, or C&D)',
        'Penalties: SAFE State Fine <=$25,000/violation · RESPA Sec 8 <=$10k/1yr · Federal Mortgage Fraud (18 USC 1014) <=$1,000,000 & 30 Years Prison',
        'Retention Ladder: 24 mo MAP Ads · 25 mo ECOA · 3 yrs LE / LO Comp / ATR / HMDA LAR · 5 yrs TRID CD / RESPA AfBA / BSA SAR',
      ],
      decisionRules: [
        'Anti-Steering Safe Harbor requires 3 choices per product type: (1) lowest rate, (2) lowest rate without risky features, and (3) lowest total points & origination.',
        'TILA Trigger Terms (Down%, Term, #Payments, $Payment, $Finance Charge) require disclosing Down Payment + Repayment Terms + APR; stating APR ALONE is NOT a trigger.',
        'GLBA Safeguards requires MFA, encryption, VPN on remote laptops, 30-day FTC breach reporting (>=500 consumers), and verifying wire changes via trusted phone.',
      ],
      cautions: [
        'Felony Bar: NO felony within past 7 years AND NO felony EVER involving fraud, dishonesty, breach of trust, or money laundering (medical debt/score alone cannot auto-deny).',
        'Fine print never cures a deceptive "FIXED" headline on an ARM, and an internal Do-Not-Call request instantly overrides 18-month/3-month EBR windows.',
      ],
    },
  ];

  const glossary = [
    { term: 'Annual Percentage Rate (APR)', definition: 'Standardized TILA Regulation Z measure of the true yearly cost of borrowing combining note interest with amortized prepaid finance charges (0.125% regular / 0.250% irregular tolerance).', unitId: NMLS_SAFE_MLO_UNITS[0].id },
    { term: 'Right of Rescission', definition: 'TILA three-specific-business-day cancellation privilege granted to homeowners on non-purchase-money loans (refinances/HELOANs) secured by a primary residence, extending up to 3 years if omitted.', unitId: NMLS_SAFE_MLO_UNITS[0].id },
    { term: 'HOEPA (Section 32 High-Cost Mortgage)', definition: 'TILA protection triggered when first-lien APR exceeds APOR by >6.5% (8.5% subordinate) or points and fees exceed 5%, mandating HUD counseling and banning balloon/prepayment penalties.', unitId: NMLS_SAFE_MLO_UNITS[0].id },
    { term: 'Higher-Priced Mortgage Loan (HPML)', definition: 'Closed-end principal-dwelling mortgage exceeding APOR by >1.5% (conforming first), >2.5% (jumbo), or >3.5% (subordinate), requiring 5-year escrow accounts and free second flip appraisals.', unitId: NMLS_SAFE_MLO_UNITS[0].id },
    { term: 'Affiliated Business Arrangement (AfBA)', definition: 'RESPA Section 8 disclosure mandatory whenever a referring party or associate holds >1% ownership in a settlement provider, disclosing the tie, estimated charges, and non-required use.', unitId: NMLS_SAFE_MLO_UNITS[0].id },
    { term: 'TRID Six-Item Application (ALIENS)', definition: 'Exact six data points triggering the 3-business-day Loan Estimate clock: property Address, Loan amount, monthly Income, Estimated value, consumer Name, and Social Security Number.', unitId: NMLS_SAFE_MLO_UNITS[0].id },
    { term: 'Disparate Impact', definition: 'Fair-lending violation occurring when a facially neutral mortgage policy disproportionately harms a protected class without a legitimate, less-discriminatory business necessity.', unitId: NMLS_SAFE_MLO_UNITS[0].id },
    { term: 'Suspicious Activity Report (SAR)', definition: 'Confidential FinCEN BSA/AML filing required within 30 calendar days by non-bank mortgage entities for suspected fraud or money laundering >=$5,000, retained 5 years with zero borrower tip-off.', unitId: NMLS_SAFE_MLO_UNITS[0].id },
    { term: 'MAP Rule (Regulation N)', definition: 'FTC/CFPB Mortgage Acts and Practices Advertising Rule banning 19 categories of deceptive commercial mortgage claims (such as fake government seals) and requiring 24-month ad retention.', unitId: NMLS_SAFE_MLO_UNITS[0].id },
    { term: 'Ginnie Mae (GNMA)', definition: 'Wholly owned HUD government corporation guaranteeing timely P&I on mortgage-backed securities pooled exclusively from FHA, VA, and USDA loans backed by explicit U.S. full faith and credit.', unitId: NMLS_SAFE_MLO_UNITS[1].id },
    { term: 'Upfront Mortgage Insurance Premium (UFMIP)', definition: 'Mandatory FHA upfront insurance charge equal to 1.75% of the base loan amount (financeable on top of base principal), paired with annual MIP lasting loan life when initial LTV exceeds 90%.', unitId: NMLS_SAFE_MLO_UNITS[1].id },
    { term: 'VA Residual Income', definition: 'Distinctive VA underwriting metric measuring monthly discretionary cash remaining after taxes, PITI, maintenance/utilities, and recurring debts calibrated by U.S. region and family size.', unitId: NMLS_SAFE_MLO_UNITS[1].id },
    { term: 'Fully Indexed Rate (FIR)', definition: 'Adjustable-rate mortgage benchmark rate computed by adding the fluctuating market Index (e.g., SOFR or CMT) to the constant fixed lender Margin written into the promissory note.', unitId: NMLS_SAFE_MLO_UNITS[1].id },
    { term: 'HECM (Reverse Mortgage)', definition: 'FHA-insured non-recourse Home Equity Conversion Mortgage for primary-residence seniors aged 62+ requiring HUD counseling, offering Tenure, Term, lump-sum, or growing credit-line payouts.', unitId: NMLS_SAFE_MLO_UNITS[1].id },
    { term: 'Discount Points', definition: 'Prepaid interest paid voluntarily at closing (1 point = 1% of loan amount) to permanently lower the promissory note interest rate, evaluated via breakeven months (cost / monthly savings).', unitId: NMLS_SAFE_MLO_UNITS[1].id },
    { term: 'Alienation (Due-on-Sale) Clause', definition: 'Security instrument covenant authorizing the lender to call the entire unpaid loan balance immediately due if the borrower transfers property title without prior lender consent.', unitId: NMLS_SAFE_MLO_UNITS[1].id },
    { term: 'Homeowners Protection Act (HPA)', definition: 'Federal statute mandating conventional PMI cancellation upon written request at 80% LTV, automatic termination at 78% scheduled LTV, and midpoint final termination based on original lesser value.', unitId: NMLS_SAFE_MLO_UNITS[1].id },
    { term: 'Subordination Agreement', definition: 'Written recorded contract in which an existing junior lienholder (such as an open HELOC lender) agrees to remain in second-lien priority behind a newly originated first-mortgage refinance.', unitId: NMLS_SAFE_MLO_UNITS[1].id },
    { term: 'URLA (Form 1003)', definition: 'Uniform Residential Loan Application (Fannie Mae Form 1003 / Freddie Mac Form 65) capturing borrower identity, employment, income, assets, liabilities, legal declarations, and HMDA demographics.', unitId: NMLS_SAFE_MLO_UNITS[2].id },
    { term: 'HCLTV (Home Equity Combined LTV)', definition: 'Collateral equity ratio dividing the first mortgage plus the ENTIRE maximum credit limit of an open subordinate HELOC (drawn and undrawn) by property value.', unitId: NMLS_SAFE_MLO_UNITS[2].id },
    { term: 'PITIA (Monthly Housing Expense)', definition: 'Total proposed monthly housing obligation used in front-end DTI combining Principal, Interest, Property Taxes, Hazard/Flood Insurance, Mortgage Insurance, and mandatory HOA/Condo Association dues.', unitId: NMLS_SAFE_MLO_UNITS[2].id },
    { term: 'Appraiser Independence Requirements (AIR)', definition: 'Federal/GSE valuation firewall (successor to HVCC) barring commissioned MLOs, brokers, and agents from selecting appraisers or coercing target values while permitting factual reconsiderations.', unitId: NMLS_SAFE_MLO_UNITS[2].id },
    { term: 'External (Economic) Obsolescence', definition: 'Incurable appraisal depreciation caused by negative off-site forces outside property boundaries—such as adjacent highways, airports, or industrial plants—reducing market desirability.', unitId: NMLS_SAFE_MLO_UNITS[2].id },
    { term: 'Ability-to-Repay (ATR) / General QM', definition: 'Dodd-Frank Regulation Z mandate requiring good-faith verification of eight borrower repayment factors; General QMs cap points and fees at 3%, ban toxic features, and confer Safe Harbor <1.5% APOR.', unitId: NMLS_SAFE_MLO_UNITS[2].id },
    { term: 'Per-Diem Prepaid Interest', definition: 'Daily interim mortgage interest collected at closing from funding through month-end—calculated as (Loan × Annual Rate) / 365 × Days—setting the first full payment on the 1st of the second following month.', unitId: NMLS_SAFE_MLO_UNITS[2].id },
    { term: 'SAFE Act Temporary Authority (TA)', definition: 'Federal Section 106 transition window granting eligible bank-registered (>=1 yr) or out-of-state licensed (>=30 d) MLOs up to 120 days to originate while a new state license application processes.', unitId: NMLS_SAFE_MLO_UNITS[3].id },
    { term: 'Mortgage Call Report (MCR)', definition: 'Mandatory quarterly NMLS regulatory filing submitted by state-licensed mortgage companies detailing residential loan origination activity (RMLA) and company financial condition (FC).', unitId: NMLS_SAFE_MLO_UNITS[3].id },
    { term: 'Anti-Steering Safe Harbor', definition: 'Regulation Z protection shielding an MLO who presents three loan options per requested product type: lowest interest rate, lowest rate without risky features, and lowest total points and origination fees.', unitId: NMLS_SAFE_MLO_UNITS[3].id },
    { term: 'Straw Buyer vs. Air Loan', definition: 'Two major mortgage fraud felonies: a Straw Buyer lends real credit/identity to buy a real property for a hidden buyer, whereas an Air Loan fabricates a completely nonexistent home and phantom borrower.', unitId: NMLS_SAFE_MLO_UNITS[3].id },
    { term: 'Business Email Compromise (BEC) Wire Fraud', definition: 'Cybersecurity attack spoofing title or agent emails with altered closing wire instructions—prevented solely by confirming wire routing numbers verbally using an independently verified trusted phone number.', unitId: NMLS_SAFE_MLO_UNITS[3].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'mlo-pb-01',
      unitId: NMLS_SAFE_MLO_UNITS[0].id,
      title: 'Eliminating TRID Tolerance Mix-Ups, 3-Day CD Reset Traps & 6-Item Application Errors',
      misconception: 'Putting transfer taxes in the 10% bucket, resetting the 3-day Closing Disclosure wait for seller credits, or collecting appraisal fees before intent to proceed.',
      remediationSteps: [
        'Memorize the 0% bucket explicitly: Lender/Broker charges, Affiliate charges, Non-shoppable third parties (AMC appraisal!), and Transfer Taxes—zero increase allowed without a changed circumstance.',
        'Check the 10% vs. Unlimited split: Recording fees + providers chosen ON the Written List = 10% cumulative; Prepaids, escrows, hazard insurance, and providers chosen OFF the list = Unlimited.',
        'Apply the EXACT 3-Trigger CD Reset Rule: ONLY (1) APR exceeding tolerance, (2) Product Change, or (3) Prepayment Penalty added restart a fresh 3-specific-business-day wait.',
      ],
      practiceItemIds: [...byTopic('1.3').slice(0, 4), ...byTopic('1.1').slice(0, 2)],
    },
    {
      id: 'mlo-pb-02',
      unitId: NMLS_SAFE_MLO_UNITS[0].id,
      title: 'Separating HOEPA vs. HPML, ECOA vs. Fair Housing & BSA $5,000 SAR vs. $10,000 CTR',
      misconception: 'Swapping HPML 5-year escrows with HOEPA counseling triggers, mixing Fair Housing familial/disability with ECOA age/marital, or using $10,000 for mortgage SAR filings.',
      remediationSteps: [
        'Split High-Cost vs. Higher-Priced cleanly: HOEPA Sec 32 (>6.5% APOR / >5% fees) = HUD counseling & strict feature bans; HPML (>1.5% APOR) = 5-year escrow & free 2nd flip appraisal.',
        'Anchor Fair Lending unique classes: ECOA = Age, Marital ("married/unmarried/separated"), Public Assistance (30d notice / 25mo retain); Fair Housing = Familial Status & Disability (HUD).',
        'Lock in BSA RMLO rules: Non-bank mortgage lenders file FinCEN SARs at >=$5,000 within 30 calendar days, retain 5 years, and NEVER disclose to the applicant.',
      ],
      practiceItemIds: [...byTopic('1.1').slice(5, 8), ...byTopic('1.4').slice(0, 2), ...byTopic('1.5').slice(5, 7)],
    },
    {
      id: 'mlo-pb-03',
      unitId: NMLS_SAFE_MLO_UNITS[1].id,
      title: 'Zero-Error FHA/VA/USDA Comparisons, ARM Rate Cap Math & HPA 78%/80% PMI Rules',
      misconception: 'Applying HPA 78% automatic PMI termination to FHA lifetime MIP, adding ARM lifetime caps to Year 6 instead of the start rate, or multiplying HPA 78% by the loan balance.',
      remediationSteps: [
        'Run the 3-step ARM cap check: (1) FIR = Index + Margin, (2) Prior Rate + Initial/Periodic Cap, (3) INITIAL Start Rate + Lifetime Cap—always pick the LOWEST of the three.',
        'Verify HPA PMI strictly on Conventional loans: Original Value = LESSER of purchase price or initial appraisal; 80% = written request, 78% = automatic, Month 180 = midpoint backstop (NEVER FHA MIP!).',
        'Contrast government benchmarks: FHA (3.5%, 1.75% UFMIP, 31/43, 6% IPC), VA (0%, COE, disabled fee-exempt, 41% + Residual, 4% concessions), USDA (0%, rural <=115% AMI, 1% fee, 29/41).',
      ],
      practiceItemIds: [...byTopic('2.2').slice(0, 2), ...byTopic('2.3').slice(1, 3), ...byTopic('2.5').slice(0, 2)],
    },
    {
      id: 'mlo-pb-04',
      unitId: NMLS_SAFE_MLO_UNITS[2].id,
      title: 'Mastering Biweekly/Declining Income, Auto Leases & LTV/CLTV/HCLTV Lesser-Value Math',
      misconception: 'Multiplying biweekly pay by 2, averaging declining self-employed profit, excluding short-remaining auto leases, or dividing purchase LTV by the higher contract price.',
      remediationSteps: [
        'Use exact payroll conversions: Biweekly = Pay × 26 / 12 (26 checks/yr!); Hourly = Rate × 40 × 52 / 12; Declining 2-yr self-employed = LOWER recent year ONLY (never average upward!).',
        'Enforce debt edge cases: Installments <=10 payments may be excluded (conv), but auto LEASES are ALWAYS included; blank credit card = 5% balance; deferred student = 0.5% FHA / 1.0% Fannie.',
        'Apply purchase equity discipline: Denominator is ALWAYS the LESSER of purchase price or appraisal; LTV = 1st, CLTV = 1st + Drawn 2nd, HCLTV = 1st + Full HELOC Credit Limit.',
      ],
      practiceItemIds: [...byTopic('3.1').slice(12, 14), ...byTopic('3.2').slice(0, 4), ...byTopic('3.3').slice(1, 3)],
    },
    {
      id: 'mlo-pb-05',
      unitId: NMLS_SAFE_MLO_UNITS[2].id,
      title: 'Fixing Appraisal CBS/CIA Adjustments, Per-Diem Prepaid Interest & Arrears Tax Prorations',
      misconception: 'Adjusting the subject property instead of the comparable, setting the first mortgage payment one month too early, or reversing arrears versus prepaid tax debits and credits.',
      remediationSteps: [
        'Apply CBS/CIA strictly to comparables: Comparable Better -> Subtract; Comparable Inferior -> Add; NEVER adjust the subject! Cost = New − Depr + Land; Income = Rent × GRM.',
        'Compute per-diem cleanly: (Loan × Rate) / 365 × remaining closing-month days; first full P&I payment falls on the 1st of the SECOND following month (April 18 close -> June 1 payment).',
        'Verify proration direction: ARREARS (unpaid, buyer pays year-end bill) = Debit Seller / Credit Buyer; PREPAID (seller already paid ahead) = Debit Buyer / Credit Seller.',
      ],
      practiceItemIds: [...byTopic('3.4').slice(1, 4), ...byTopic('3.5').slice(3, 7)],
    },
    {
      id: 'mlo-pb-06',
      unitId: NMLS_SAFE_MLO_UNITS[3].id,
      title: 'Securing SAFE Act Hours, Temporary Authority, Fraud Schemes & The 24m/25m/3y/5y Retention Ladder',
      misconception: 'Mixing up PE (3-3-2-12) and CE (3-2-2-1), granting TA to a previously suspended MLO, treating "APR alone" as a trigger term, or scrambling federal retention clocks.',
      remediationSteps: [
        'Lock SAFE numbers: 20-hr PE (3-3-2-12), 8-hr annual CE (3-2-2-1, Successive Years Rule, zero carryover), 75% pass, 30/30/180 fail waits, 5-yr test lapse, 120-day TA (clean history only).',
        'Distinguish fraud fingerprints: Straw Buyer (real home, stand-in) vs. Air Loan (fake home/person) vs. Silent Second (hidden down loan) vs. Dual Contract (two prices) vs. Chunking (multi-lender rush).',
        'Drill the retention ladder: 24 mo (MAP Ads) -> 25 mo (ECOA) -> 3 yrs (LE, LO Comp, ATR/QM, HMDA LAR) -> 5 yrs (TRID CD, RESPA AfBA, BSA SAR); simple rate ads ALWAYS need equally prominent APR.',
      ],
      practiceItemIds: [...byTopic('4.1').slice(1, 4), ...byTopic('4.2').slice(0, 2), ...byTopic('4.5').slice(0, 4)],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'mlo-ws-01-trid-respa-compliance-audit',
      title: 'Workshop 1: TRID Tolerance Cure Audit, Closing Disclosure Resets & RESPA Escrow/AfBA Review',
      chapterId: 'mlo-ch-01',
      unitId: NMLS_SAFE_MLO_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'You are auditing a conventional purchase loan file prior to settlement. On the initial Loan Estimate (delivered in person Monday, May 4), the lender disclosed a $1,200 origination fee (0% bucket), a $600 non-shoppable AMC appraisal fee (0% bucket), $200 recording fees + $1,800 lender-listed title settlement fee ($2,000 total in the 10% bucket), and estimated annual escrow disbursements of $4,200 property taxes + $1,800 hazard insurance. At closing (no valid changed circumstances occurred), the origination fee stays $1,200, the AMC appraisal rises to $750, the 10%-bucket recording + on-list title fees rise to $2,350, the seller adds a $1,500 repair credit, AND the borrower wants to close on Friday, May 8 while also noting your branch owns 8% of the recommended title firm. Perform a complete TRID and RESPA compliance audit.',
      stimulus: 'LE delivered Mon May 4 | 0% bucket: $1,200 orig (stays $1,200), $600 AMC appraisal (rises to $750) | 10% bucket: $2,000 -> $2,350 | Seller adds $1,500 credit | Tax $4,200 + Ins $1,800 | Branch owns 8% of title firm.',
      taskParts: [
        'Calculate the exact dollar TRID tolerance cures owed across BOTH the 0% bucket and the 10% cumulative bucket, and state the post-closing refund cure deadline.',
        'Determine the earliest permissible consummation date from Monday, May 4, and explain whether the $1,500 walkthrough seller credit restarts a 3-business-day Closing Disclosure waiting period.',
        'Compute the maximum lawful RESPA Section 10 escrow cushion and specify the mandatory RESPA Section 8 disclosure triggered by the branch 8% ownership stake in the title firm.',
      ],
      planningFrame: [
        { step: '1. TRID Tolerance Cures', guidance: '0% bucket: Non-shoppable AMC appraisal rose $600 -> $750 = $150 cure! 10% cumulative bucket: $2,000 × 1.10 = $2,200 max allowed; actual $2,350 − $2,200 = $150 cure! Total lender cure = $300 (must refund + send corrected CD within 60 calendar days of closing).' },
        { step: '2. Waiting & CD Reset', guidance: '7 specific business days (incl. Sat, excl. Sun) from Mon May 4: Tue 5, Wed 6, Thu 7, Fri 8, Sat 9, Mon 11, Tue May 12 (Friday May 8 is ILLEGAL!). Seller credit of $1,500 requires updated CD at closing but does NOT trigger a new 3-day wait (only APR > tol, product change, or prepayment penalty added reset the clock).' },
        { step: '3. RESPA Escrow & AfBA', guidance: 'RESPA Sec 10 max cushion = 1/6th (2 mo) of ($4,200 + $1,800) = $6,000 / 6 = $1,000. Branch 8% ownership (>1% threshold!) mandates delivering an Affiliated Business Arrangement (AfBA) Disclosure at or before referral stating ownership, fee estimates, and optional use.' },
      ],
      sampleOutline: [
        'TRID Tolerance Audit ($300 Total Cure): Because the borrower could not shop for the AMC appraisal, its $150 increase ($750 − $600) violates the 0% tolerance bucket requiring a $150 cure. In the 10% cumulative bucket (recording + on-list title), the maximum permitted total is $2,000 × 1.10 = $2,200; the $2,350 actual total creates an additional $150 cure ($2,350 − $2,200). Combined creditor cure equals $300, which must be credited at closing or refunded with a corrected Closing Disclosure within 60 calendar days after consummation.',
        'Consummation Timing & Seller Credit: Friday, May 8 violates the mandatory 7-specific-business-day waiting period after Monday, May 4 initial LE delivery; counting Saturday May 9 and excluding Sunday May 10, the earliest lawful closing date is Tuesday, May 12 (assuming timely CD delivery >=3 specific business days prior). Adding a $1,500 seller repair credit requires delivering an updated Closing Disclosure at closing but does NOT restart the 3-business-day wait because only an out-of-tolerance APR shift, loan product change, or added prepayment penalty restarts the clock.',
        'RESPA Section 10 & Section 8 Compliance: Under RESPA Section 10, total annual escrow disbursements of $6,000 cap the maximum permissible escrow cushion at one-sixth (2 months) = $1,000, with any annual surplus >=$50 refunded within 30 days. Because the branch holds an 8% ownership interest (exceeding the >1% statutory threshold) in the title company, an Affiliated Business Arrangement (AfBA) Disclosure must be delivered at or before referral disclosing the ownership tie, estimated charges, and clarifying the consumer is not required to use the affiliate.',
      ],
      commonPitfalls: [
        'Placing the non-shoppable AMC appraisal into the 10% bucket instead of the 0% bucket, or refunding the full $350 increase on the 10% bucket instead of $150 above the $2,200 cap.',
        'Counting Sunday May 10 toward the 7-business-day TRID waiting period (giving May 11 instead of May 12) or forgetting the >1% AfBA ownership trigger.',
      ],
      successCriteria: [
        'Exact $150 (0% bucket) + $150 (10% bucket) = $300 total tolerance cure and 60-calendar-day cure rule are verified.',
        'Earliest closing date of Tuesday, May 12 (7 specific business days) and non-reset ruling on the $1,500 seller credit are accurate.',
        'RESPA $1,000 max escrow cushion (1/6th of $6,000) and >1% AfBA Disclosure requirement are stated completely.',
      ],
    },
    {
      id: 'mlo-ws-02-loan-program-arm-hpa-comparison',
      title: 'Workshop 2: FHA vs. Conventional HPA Comparison, ARM Cap Modeling & Discount Point Breakeven',
      chapterId: 'mlo-ch-02',
      unitId: NMLS_SAFE_MLO_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A first-time homebuyer with a 710 FICO score is purchasing a $400,000 primary residence (appraised at $410,000) and asks you to compare three financing paths: (1) FHA 30-year fixed with minimum 3.5% down financing the 1.75% UFMIP; (2) Conventional 30-year fixed at 90% LTV ($360,000 loan) with borrower-paid PMI and an option to pay 1.5 discount points to save $108/month; or (3) a Conventional 5/1 ARM starting at 5.00% with a 2.75% margin and 2/2/5 caps where the SOFR index jumps to 5.50% in Year 6 and 8.50% in Year 8 (after Year 7 hits 9.00%). Prepare a complete, quantitative side-by-side borrower briefing.',
      stimulus: 'Purchase $400,000 (Appraised $410,000) | Path 1: FHA 3.5% down + 1.75% UFMIP | Path 2: Conv $360k (90% LTV) + 1.5 pts saving $108/mo | Path 3: 5/1 ARM 5.00% start, 2.75% margin, 2/2/5 caps.',
      taskParts: [
        'Compute exact FHA 3.5% down payment, base loan, 1.75% UFMIP, total financed FHA loan amount, and state how long FHA annual MIP will last.',
        'Compute exact HPA borrower-requested (80%) and automatic (78%) PMI termination principal balances on the conventional loan, plus the 1.5 discount point cost and breakeven months.',
        'Calculate exact Year 6 and Year 8 capped interest rates for the 5/1 ARM and state the mandatory Regulation Z ARM disclosure timelines (CHARM, initial reset, subsequent resets).',
      ],
      planningFrame: [
        { step: '1. FHA Math & MIP', guidance: 'Min down = $400,000 × 3.5% = $14,000 -> Base loan = $386,000. UFMIP = $386,000 × 1.75% = $6,755 -> Total FHA loan = $392,755. Because initial LTV (96.5%) exceeds 90%, annual MIP lasts for the ENTIRE LIFE of the loan (HPA does not apply!).' },
        { step: '2. Conv HPA & Points', guidance: 'HPA original value = LESSER of $400,000 price or $410,000 appraisal = $400,000. 80% request balance = $320,000; 78% automatic balance = $312,000 (midpoint Mo 180 backstop). Points cost = $360,000 × 1.5% = $5,400; Breakeven = $5,400 / $108 = 50 months (4.17 yrs).' },
        { step: '3. ARM Caps & Notices', guidance: 'Yr 6 FIR = 5.50% + 2.75% = 8.25%, capped by +2% initial cap (5% + 2%) = 7.00%. Yr 8 FIR = 8.50% + 2.75% = 11.25%; periodic cap allows 9% + 2% = 11%, but lifetime ceiling (5% + 5%) caps Yr 8 at 10.00%! Notices: CHARM <=3 bd of app; Initial reset 210–240 d; Subsequent 60–120 d.' },
      ],
      sampleOutline: [
        'FHA Financing Analysis: At 3.5% minimum down payment ($14,000), the FHA base loan equals $386,000. Financing the 1.75% UFMIP ($386,000 × 0.0175 = $6,755) yields a total FHA loan amount of $392,755. Crucially, because starting LTV is 96.5% (>90%), FHA annual MIP continues for the entire life of the mortgage unless refinanced later into a conventional loan.',
        'Conventional HPA PMI & Discount Points: Under the Homeowners Protection Act, original value is the LESSER of purchase price ($400,000) or appraisal ($410,000)—$400,000. The buyer may submit a written request for PMI cancellation at $320,000 (80% of $400,000), and the servicer must terminate PMI automatically at $312,000 (78% of $400,000) if current (or Month 180 midpoint). Paying 1.5 discount points on $360,000 costs $5,400 upfront, requiring $5,400 / $108 = 50 months to break even—worthwhile only if the buyer keeps the mortgage past 4.2 years.',
        '5/1 ARM Cap Progression & Notices: At Year 6, the Fully Indexed Rate (5.50% + 2.75% = 8.25%) is restrained by the 2% initial cap to 7.00% (5.00% + 2.00%). By Year 8 (coming off 9.00% in Year 7), although the FIR hits 11.25% and periodic cap would allow 11.00%, the 5% lifetime ceiling above the 5.00% start rate caps Year 8 permanently at 10.00%. The lender must provide the CHARM Booklet within 3 business days of application, the initial adjustment notice 210–240 days before first reset, and subsequent notices 60–120 days prior.',
      ],
      commonPitfalls: [
        'Using the $410,000 appraised value instead of the lesser $400,000 purchase price for HPA PMI balances, or computing FHA 1.75% UFMIP on the $400,000 price instead of the $386,000 base loan.',
        'Allowing the Year 8 ARM rate to reach 11.00% by ignoring the 10.00% lifetime ceiling (5.00% start + 5.00% lifetime cap).',
      ],
      successCriteria: [
        'FHA down payment ($14,000), UFMIP ($6,755), total loan ($392,755), and lifetime MIP rule are exact.',
        'HPA 80% ($320,000) and 78% ($312,000) balances based on $400,000 plus $5,400 points / 50-month breakeven are verified.',
        'ARM Year 6 (7.00%), Year 8 (10.00% lifetime cap), and CHARM / 210–240 d / 60–120 d disclosures are exact.',
      ],
    },
    {
      id: 'mlo-ws-03-underwriting-dti-appraisal-settlement',
      title: 'Workshop 3: Full Underwriting Worksheet — Income, DTI, LTV/CLTV/HCLTV, Appraisal & Closing Settlement',
      chapterId: 'mlo-ch-03',
      unitId: NMLS_SAFE_MLO_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'Underwrite a complete purchase file for a sole applicant buying a $420,000 residence that appraises for $400,000 (with one comparable at $410,000 possessing a superior $15,000 garage the subject lacks). The borrower earns $2,400 biweekly base pay plus verified 2-year increasing overtime ($7,200 Yr 1 / $9,600 Yr 2) and non-taxable Social Security of $2,000/month (Fannie Mae 25% gross-up). Monthly debts include proposed PITIA of $2,400, a $480 auto LEASE with 6 payments remaining, and a $320 installment loan with 8 payments remaining. Financing uses a $300,000 first mortgage (6.00%, closing June 21 with 10 days prepaid interest, 365-day year) plus a $60,000 piggyback HELOC ($20,000 drawn at closing), $9,000 total closing costs, $5,000 earnest money, and a $3,000 seller credit. Complete the full underwriting and settlement math.',
      stimulus: 'Price $420k / Appraised $400k | Biweekly $2,400 + OT $7.2k/$9.6k + Non-Tax SS $2,000 (+25%) | PITIA $2,400 + $480 Lease (6 mo) + $320 Install (8 mo) | 1st $300k @ 6% + $60k HELOC ($20k drawn) | 10d prepaid June 21.',
      taskParts: [
        'Calculate total qualifying gross monthly income (base biweekly + 2-year overtime average + grossed-up non-taxable Social Security) and exact front-end and back-end DTI ratios (justifying lease vs. installment inclusion).',
        'Calculate exact LTV, CLTV, and HCLTV using the lesser-of-price-or-appraisal rule, and verify the CBS comparable appraisal adjustment ($410,000 comparable with $15,000 garage).',
        'Compute exact per-diem and 10-day prepaid interim interest (365-day year), identify the first regular monthly payment date, and calculate Cash to Close (note down payment = $420,000 − $320,000 total drawn loans = $100,000).',
      ],
      planningFrame: [
        { step: '1. Income & DTI', guidance: 'Biweekly = ($2,400×26)/12 = $5,200. OT = ($7,200+$9,600)/24 = $700. Non-taxable SS (+25%) = $2,000×1.25 = $2,500. Total Gross = $8,400/mo! Debts: INCLUDE $480 auto lease (leases always count!); EXCLUDE $320 installment (<=10 mo left). Front DTI = $2,400/$8,400 = 28.57%; Back DTI = ($2,400+$480)/$8,400 = $2,880/$8,400 = 34.29%.' },
        { step: '2. LTV/CLTV/HCLTV & Comp', guidance: 'Purchase denominator = LESSER of $420k price or $400k appraisal = $400,000! LTV = $300k/$400k = 75.0%; CLTV = ($300k+$20k)/$400k = 80.0%; HCLTV = ($300k+$60k)/$400k = 90.0%. CBS Appraisal: Comparable better by $15k garage -> SUBTRACT $15k from comparable = $395,000.' },
        { step: '3. Settlement Math', guidance: 'Per-diem on $300,000 @ 6% / 365 = $18,000 / 365 = $49.3151/day × 10 days = $493.15 prepaid interest. June 21 close -> First regular payment due AUGUST 1! Cash to Close = Down ($100,000) + Costs ($9,000) − EMD ($5,000) − Seller Credit ($3,000) = $101,000.' },
      ],
      sampleOutline: [
        'Qualifying Income & DTI Ratios: Converting biweekly wages yields ($2,400 × 26) / 12 = $5,200.00/mo; 2-year increasing overtime averages ($7,200 + $9,600) / 24 = $700.00/mo; and non-taxable Social Security grossed up 25% under Fannie Mae equals $2,500.00/mo—totaling $8,400.00 gross monthly income. In back-end DTI, the $480 auto lease MUST be included despite having 6 months left, whereas the $320 installment loan with 8 payments remaining is excluded (<=10 months). Front-end DTI = $2,400 / $8,400 = 28.57%; Back-end DTI = ($2,400 + $480) / $8,400 = 34.29%.',
        'Equity Ratios & Appraisal Check: Using the lesser of contract price ($420,000) or appraised value ($400,000), LTV = $300,000 / $400,000 = 75.0%, CLTV (drawn balance) = $320,000 / $400,000 = 80.0%, and HCLTV (full HELOC limit) = $360,000 / $400,000 = 90.0%. On the Sales Comparison grid, because the $410,000 comparable has a superior $15,000 garage (CBS), the appraiser subtracts $15,000 from the comparable to $395,000—never adjusting the subject.',
        'Settlement Prorations & Cash to Close: Daily per-diem interest on $300,000 at 6.00% equals $18,000 / 365 = $49.32/day, producing $493.15 for 10 prepaid days (June 21–30), which sets the very first regular monthly payment on August 1. Because total drawn financing is $320,000 on a $420,000 contract price, required down payment is $100,000; Cash to Close equals $100,000 + $9,000 − $5,000 earnest money − $3,000 seller credit = $101,000.',
      ],
      commonPitfalls: [
        'Multiplying biweekly pay by 2 ($4,800 instead of $5,200) or excluding the 6-month remaining automotive lease alongside the installment loan.',
        'Dividing LTV/CLTV/HCLTV by the $420,000 contract price instead of the $400,000 appraisal, or setting the first payment on July 1 instead of August 1.',
      ],
      successCriteria: [
        'Gross monthly income ($8,400), lease inclusion/installment exclusion, and exact 28.57% / 34.29% DTI ratios are verified.',
        '75% LTV, 80% CLTV, 90% HCLTV (off $400,000 lesser value) and $395,000 CBS comparable adjustment are exact.',
        'Prepaid interest ($493.15), August 1 first payment date, and $101,000 Cash to Close calculation are accurate.',
      ],
    },
    {
      id: 'mlo-ws-04-safe-act-fraud-ads-ethics-audit',
      title: 'Workshop 4: SAFE Act Licensing, Anti-Steering, Fraud Escalation, Trigger-Term Ads & BEC Wire Defense',
      chapterId: 'mlo-ch-04',
      unitId: NMLS_SAFE_MLO_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'As Branch Compliance Manager, resolve four urgent ethical and regulatory situations arising on the same day: (1) A newly hired MLO who worked cleanly as a registered bank MLO for 2 years wants to originate under Temporary Authority while taking her 20-hr PE and SAFE exam; (2) A borrower applying for a 3.5%-down FHA primary home works 90 miles away, keeps his larger current home near work, and asks the MLO to leave a $450/mo private child-support obligation off the URLA; (3) A junior MLO drafts an Instagram graphic reading "FIXED 5.25% RATE! Payments from $1,690/mo — 5% down!" for a 5/1 ARM with no APR or NMLS ID; and (4) Two hours before closing, a buyer forwards an email "from the title closer" changing wire routing numbers for $75,000 cash-to-close. Draft a decisive compliance action memo.',
      stimulus: 'Case 1: 2-yr clean bank MLO -> TA rules | Case 2: 90-mi FHA primary + hide $450 child support | Case 3: Instagram "FIXED 5.25%, $1,690/mo, 5% down" on 5/1 ARM | Case 4: Last-minute emailed wire change for $75k.',
      taskParts: [
        'Confirm Case 1 Temporary Authority eligibility, 120-day limit, and exact 20-hr PE (3-3-2-12) and 75% exam requirements (plus what happens if she fails 3 times).',
        'Identify the two distinct mortgage fraud / ethical violations in Case 2, cite the federal felony exposure (18 USC 1014) and BSA SAR ($5,000 / 30d / zero tip-off) protocol.',
        'Audit Case 3 under Regulation Z trigger terms, MAP Rule (Reg N), and SAFE Act ID rules, and specify the mandatory anti-BEC wire-fraud defense and GLBA Safeguards protocol for Case 4.',
      ],
      planningFrame: [
        { step: '1. SAFE Act & TA', guidance: '2-yr clean registered bank MLO IS eligible for 120-day Temporary Authority once sponsored in NMLS! Must complete 20-hr PE (3 Fed, 3 Ethics, 2 Non-Trad, 12 Elec) and pass SAFE National Test >=75% (30d/30d/180d fail waits) before day 120.' },
        { step: '2. Fraud & BSA SAR', guidance: 'Two schemes: Occupancy Fraud (fake primary 90 mi away) + Undisclosed Liability Fraud (hiding $450 child support). Refuse immediately! Both violate 18 USC 1014 (up to $1M & 30 yrs prison). Escalate to AML Officer for FinCEN SAR (>= $5,000, within 30 cal days, keep 5 yrs, NEVER tip off borrower!).' },
        { step: '3. Ads & BEC Wire', guidance: 'Instagram ad violates: (a) MAP Rule Reg N ("FIXED" on a 5/1 ARM is deceptive; retain ads 24 mo), (b) Reg Z triggers ($1,690/mo & 5% down require Down + Terms + equally prominent APR), (c) SAFE Act/Fair Housing (missing NMLS IDs & Equal Housing logo). Case 4 is BEC wire fraud: HALT wire and verify verbally via independently known trusted phone number (never reply/call email number)!' },
      ],
      sampleOutline: [
        'Case 1 (Temporary Authority & SAFE Licensing): Because the hire held active federal bank MLO registration for at least 1 year with a clean disciplinary record, she qualifies for up to 120 days of Temporary Authority upon state-licensed company NMLS sponsorship. Before Day 120, she must complete 20 hours of NMLS Pre-Licensing Education (3 Federal, 3 Ethics, 2 Non-Traditional, 12 Electives) and score >=75% on the SAFE National Test (remembering retake waits of 30, 30, and 180 days after a third failure).',
        'Case 2 (Occupancy & Omission Fraud / BSA SAR): Refuse both requests immediately—misrepresenting an investment property 90 miles from work as an FHA primary home is Occupancy Fraud, and omitting a known $450/month child-support obligation falsifies the URLA and ATR analysis, exposing perpetrators to 18 USC 1014 penalties up to $1,000,000 and 30 years imprisonment. Escalate confidentially to the AML Officer to evaluate filing a FinCEN SAR within 30 calendar days (>= $5,000 threshold), retain SAR records 5 years, and strictly prohibit tipping off the applicant.',
        'Case 3 & Case 4 (Advertising Compliance & Wire Fraud Defense): Block the Instagram graphic immediately: calling a 5/1 ARM "FIXED" violates the MAP Rule (Reg N, 24-month ad retention), quoting a simple rate plus trigger terms ($1,690/mo, 5% down) mandates displaying down payment, repayment terms, and an equally prominent APR under Reg Z, and SAFE/Fair Housing rules mandate displaying company/MLO NMLS Unique IDs and Equal Housing notice. For Case 4, halt the $75,000 wire immediately as suspected Business Email Compromise (BEC)—direct the buyer to call the title company using a previously verified independent phone number (never the number in the email), and audit systems under GLBA Safeguards MFA and 30-day FTC breach rules (>=500 consumers).',
      ],
      commonPitfalls: [
        'Denying Temporary Authority to a 2-year clean bank MLO or quoting the 8-hour CE breakdown (3-2-2-1) instead of the 20-hour PE breakdown (3-3-2-12).',
        'Telling the borrower in Case 2 that a FinCEN SAR is being filed (illegal tipping off!) or replying directly to the spoofed wire email in Case 4.',
      ],
      successCriteria: [
        '120-day TA eligibility, 20-hr PE (3-3-2-12), 75% test pass, and 30/30/180 retake rules are exact.',
        'Occupancy fraud, omitted debt violation, 18 USC 1014 ($1M/30 yrs), and BSA SAR ($5,000/30d/5yr/zero tip-off) are complete.',
        'MAP Rule, Reg Z trigger/APR prominence, NMLS ID ad fixes, and independent-phone BEC wire verification are exact.',
      ],
    },
  ];

  const flashcards = [
    { id: 'mlo-fc-01', unitId: NMLS_SAFE_MLO_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State TILA Regulation Z APR accuracy tolerances, Right of Rescission rules, and HOEPA vs. HPML triggers.', back: 'TILA APR tolerance is 0.125% regular / 0.250% irregular; 3-day rescission covers primary refinances only (3 yrs if omitted). HOEPA >6.5% APOR or >5% fees requires HUD counseling; HPML >1.5% requires 5-yr escrow.' },
    { id: 'mlo-fc-02', unitId: NMLS_SAFE_MLO_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize RESPA Sections 6, 8, 9, and 10 (kickbacks, AfBA, escrow cushion, servicing transfers, foreclosure).', back: 'Sec 8 bans kickbacks ($10k/1yr) & mandates AfBA >1% ownership; Sec 9 bans seller title coercion; Sec 10 caps escrow cushion at 1/6th (2 mo) & refunds >=$50 surplus in 30d; Sec 6 sets 15d transfer, 60d grace, 5/30 QWR, 120d foreclosure.' },
    { id: 'mlo-fc-03', unitId: NMLS_SAFE_MLO_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'List the 6 TRID application items (ALIENS), key LE/CD waiting clocks, and the 3 CD changes restarting a 3-day wait.', back: 'ALIENS: Address, Loan amount, Income, Estimated value, Name, SSN -> 3 bd LE -> 7 spec bd wait -> 3 spec bd CD -> 60d cure. Only APR out of tolerance, product change, or added prepayment penalty restart the 3-day CD wait.' },
    { id: 'mlo-fc-04', unitId: NMLS_SAFE_MLO_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast TRID 0%, 10% cumulative, and Unlimited tolerance buckets, plus ECOA vs. Fair Housing protected classes.', back: 'TRID: 0% (lender/affil/non-shop/transfer tax), 10% (recording + on-list), Unlimited (prepaids/escrow/off-list). ECOA uniquely adds Age, Marital, Public Assistance (30d action, 25mo retain); Fair Housing adds Familial Status & Disability.' },
    { id: 'mlo-fc-05', unitId: NMLS_SAFE_MLO_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Give exact FCRA bankruptcy limits, BSA/AML SAR triggers, GLBA opt-out/Safeguards, E-SIGN, and MAP Rule timelines.', back: 'FCRA reports Ch 7 up to 10 yrs (most others 7 yrs). BSA RMLO SAR triggers at >=$5,000 within 30d (keep 5 yrs, NO tip-off). GLBA gives NPI opt-out + MFA Safeguards (30d FTC breach >=500); E-SIGN needs affirmative consent; MAP keeps ads 24 mo.' },
    { id: 'mlo-fc-06', unitId: NMLS_SAFE_MLO_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Distinguish Fannie Mae, Freddie Mac, Ginnie Mae, correspondent lenders, and Fannie Mae seller IPC caps.', back: 'Fannie (DU) and Freddie (LPA) buy conventional conforming loans under FHFA limits; Ginnie Mae guarantees government MBS with explicit U.S. full faith. Correspondents fund in own name via warehouse lines. Fannie IPC: 3% (>90), 6% (75–90), 9% (<=75), 2% inv.' },
    { id: 'mlo-fc-07', unitId: NMLS_SAFE_MLO_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare FHA, VA, and USDA minimum down payment, upfront fees, DTI guidelines, and seller concession caps.', back: 'FHA: 3.5% (>=580), 1.75% UFMIP, lifetime MIP (>90% LTV), 31/43, 6% IPC. VA: 0%, COE, no monthly PMI, 2.15%/3.30% fee (disabled exempt), 41% + Residual, 4%. USDA: 0%, rural <=115% AMI, 1% upfront / 0.35% annual, 29/41.' },
    { id: 'mlo-fc-08', unitId: NMLS_SAFE_MLO_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the ARM Fully Indexed Rate formula, 3-number cap structure, Reg Z ARM notice clocks, and HECM reverse basics.', back: 'ARM FIR = Variable Index (SOFR/CMT) + Fixed Margin; caps are Initial/Periodic/Lifetime (lifetime anchored to start rate). Notices: CHARM <=3bd, initial reset 210–240d, subsequent 60–120d. HECM: age >=62, primary, HUD counseling, non-recourse.' },
    { id: 'mlo-fc-09', unitId: NMLS_SAFE_MLO_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Give Month 1 amortization math, discount point breakeven, Alienation vs. Acceleration vs. Defeasance, and QM prepayment caps.', back: 'Month 1 Interest = (Loan × Rate)/12; 1 Point = 1% Loan (Breakeven = Cost / Savings). Alienation = due-on-sale; Acceleration = call on default; Defeasance = release at payoff. QM prepay: fixed non-HPML only, max 2%/2%/1% over 3 yrs.' },
    { id: 'mlo-fc-10', unitId: NMLS_SAFE_MLO_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize HPA conventional PMI cancellation milestones, title insurance policies, deed hierarchy, and lien priority rules.', back: 'HPA (conventional ONLY, lesser original value): 80% written request, 78% automatic, Month 180 midpoint. Lender title shrinks with loan; Owner policy protects buyer equity. General Warranty strongest; Property Taxes hold super-priority; HELOCs need Subordination.' },
    { id: 'mlo-fc-11', unitId: NMLS_SAFE_MLO_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Identify URLA Form 1003, representative FICO score selection, FICO weights, VVOE/credit clocks, and auto lease vs. installment rules.', back: 'URLA is Form 1003; credit uses middle score (single) or LOWER middle score (joint); FICO = 35% payment + 30% utilization. Credit valid 120d, VVOE <=10bd, IRS 4506-C. Installments <=10 mo may exclude; auto LEASES always stay in DTI.' },
    { id: 'mlo-fc-12', unitId: NMLS_SAFE_MLO_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'List exact qualifying formulas for biweekly, hourly, 2-year variable/declining, self-employed, rental, and non-taxable income.', back: 'Biweekly = ×26/12; Hourly = ×40×52/12; 2-yr increasing = sum/24 (declining = LOWER year only). Self-employed >=25% adds back depreciation; Rental = 75% gross; Non-taxable gross-up = +25% Conv / +15% FHA (must continue >=3 yrs).' },
    { id: 'mlo-fc-13', unitId: NMLS_SAFE_MLO_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast Front-End vs. Back-End DTI (including HOA/student/blank-card rules) and Purchase LTV vs. CLTV vs. HCLTV.', back: 'Front = PITIA/Gross (includes HOA, excludes utilities); Back adds debts (blank card = 5%, deferred student = 0.5% FHA / 1% Conv, co-signed = 12 mo proof). Purchase uses LESSER of price/appraisal: LTV = 1st, CLTV = +drawn 2nd, HCLTV = +full HELOC limit.' },
    { id: 'mlo-fc-14', unitId: NMLS_SAFE_MLO_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize the 3 appraisal approaches (CBS/CIA, Cost, GRM), 3 depreciation types, and HVCC/AIR independence boundaries.', back: 'Sales Comp uses CBS/CIA on comparables ONLY; Cost = New − Depr + Land; Income = Rent × GRM. Depreciation: Physical, Functional (layout), External (off-site, incurable). AIR bars MLO appraiser selection/coercion; only factual reconsideration allowed.' },
    { id: 'mlo-fc-15', unitId: NMLS_SAFE_MLO_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State ATR/General QM standards, per-diem prepaid interest math, first-payment timing, tax prorations, and Cash to Close.', back: 'ATR verifies 8 factors; General QM bans IO/NegAm/Balloon/>30yr, caps fees at 3%, and gives Safe Harbor <1.5% APOR. Per-Diem = (Loan×Rate)/365×Days; 1st payment = 1st of 2nd following month. Arrears = Dr Seller/Cr Buyer; Cash = Down+Costs−EMD−Credits.' },
    { id: 'mlo-fc-16', unitId: NMLS_SAFE_MLO_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recite SAFE Act 20-hr PE, 8-hr annual CE, exam pass/retake waits, 5-year test lapse, felony bars, and MU1–MU4 forms.', back: 'PE 20h (3-3-2-12); CE 8h (3-2-2-1, Successive Years, no carry); Test >=75% (30/30/180 waits, expires after 5 unlicensed yrs); Renew Nov 1–Dec 31. Felony bar: <=7 yrs ANY or EVER fraud/dishonesty. MU1 Co, MU2 Control, MU3 Branch, MU4 MLO.' },
    { id: 'mlo-fc-17', unitId: NMLS_SAFE_MLO_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain SAFE Act Temporary Authority (120 days), Surety Bonds, Quarterly MCRs, and State Commissioner enforcement powers.', back: 'Temporary Authority grants <=120 days to clean registered bank (>=1 yr) or state-licensed (>=30 d) MLOs (barred by prior denial/suspension/revocation/C&D). Surety Bonds protect consumers; MCRs file quarterly; state fines hit $25k/violation + exams at licensee cost.' },
    { id: 'mlo-fc-18', unitId: NMLS_SAFE_MLO_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'List the 3 Anti-Steering Safe Harbor options, UDAAP/predatory lending bans, and ethical scope-of-practice boundaries.', back: 'Anti-Steering Safe Harbor needs (1) lowest rate, (2) lowest rate without risky features, and (3) lowest points/origination. Banned: loan flipping, equity stripping, financed single-premium credit life, mandatory arbitration, blank signatures; refer tax/legal to CPA/JD.' },
    { id: 'mlo-fc-19', unitId: NMLS_SAFE_MLO_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast Straw Buyer, Occupancy Fraud, Air Loan, Silent Second, Dual Contracting, Chunking, and 18 USC 1014 penalties.', back: 'Straw = stand-in buyer; Occupancy = fake primary; Air Loan = nonexistent home/person; Silent 2nd = hidden down loan; Dual Contract = two prices; Chunking = multi-lender simultaneous rush. 18 USC 1014 imposes up to $1,000,000 fine and 30 years prison.' },
    { id: 'mlo-fc-20', unitId: NMLS_SAFE_MLO_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recite TILA advertising trigger rules, the 24m/25m/3y/5y federal retention ladder, CAN-SPAM, and BEC wire-fraud safeguards.', back: 'Triggers (Down%, Term, #Pay, $Pay, $FC) mandate Down + Terms + APR (APR alone is NOT a trigger; simple rate needs equal APR). Retain: 24m MAP, 25m ECOA, 3y LE/LO Comp/ATR/HMDA, 5y CD/AfBA/SAR. CAN-SPAM 10bd opt-out; verify wire changes via trusted phone.' },
  ];

  const memoryAids = [
    {
      id: 'mlo-aid-01',
      unitId: NMLS_SAFE_MLO_UNITS[0].id,
      title: 'D1 Memory Anchor: "ALIENS 6 -> 3/7/3 TRID · 0%/10%/Unlim · 0.125/0.250 APR · Sec 8 $10k · 1/6 Cushion · $5k SAR"',
      content: 'TRID = ALIENS 6 items -> 3 bd LE -> 7 spec bd wait -> 3 spec bd CD -> 60d cure; ONLY APR/Product/Prepay reset the 3d CD clock. RESPA = Sec 8 zero kickbacks & >1% AfBA, Sec 10 1/6th cushion. ECOA = 30d / 25mo / Age-Marital-Public Assist; BSA SAR >=$5k in 30d, keep 5 yrs, NO tip-off.',
    },
    {
      id: 'mlo-aid-02',
      unitId: NMLS_SAFE_MLO_UNITS[1].id,
      title: 'D2 Memory Anchor: "FHA 3.5/1.75/31-43 · VA 0/COE/41+Res · USDA 0/29-41 · ARM FIR = I+M · HPA 80/78 Lesser Value"',
      content: 'Government Loans = Primary residence only; Ginnie Mae = Govt MBS full faith. ARM = lowest of FIR (Index+Margin), Prior+Periodic Cap, or Start+Lifetime Cap (notices 3bd / 210–240d / 60–120d). HPA PMI (Conventional ONLY) = 80% request / 78% auto / Mo 180 of lesser original value; Taxes trump first liens.',
    },
    {
      id: 'mlo-aid-03',
      unitId: NMLS_SAFE_MLO_UNITS[2].id,
      title: 'D3 Memory Anchor: "Lower Middle FICO · Biweekly x26/12 · Leases STAY · CBS/CIA · QM 3% / <1.5% · Arrears = Dr Seller"',
      content: 'Income: Biweekly ×26/12, Declining = Lower year, Rent ×0.75, Non-taxable +25% Conv. Ratios: Purchase LTV uses LESSER of price/appraisal; CLTV adds drawn 2nd, HCLTV adds full HELOC. Appraisal: CBS/CIA on comps ONLY. Closing: Per-Diem = Loan×Rate/365; Apr 18 close -> Jun 1 payment; Arrears = Dr Seller/Cr Buyer.',
    },
    {
      id: 'mlo-aid-04',
      unitId: NMLS_SAFE_MLO_UNITS[3].id,
      title: 'D4 Memory Anchor: "20 PE (3-3-2-12) · 8 CE (3-2-2-1) · 75% (30/30/180) · 120d TA · $25k State / $1M Fraud · 24m/25m/3y/5y"',
      content: 'SAFE Act: MU4 individual, Nov 1–Dec 31 renew, 7-yr felony / lifetime fraud ban, 120d TA (clean history only), Quarterly MCR. Anti-Steering = Low Rate / Low Clean Rate / Low Points. Retention Ladder: 24m MAP -> 25m ECOA -> 3y LE/LO Comp/ATR/HMDA -> 5y CD/AfBA/SAR. Verify BEC wires by trusted phone!',
    },
  ];

  const topicDiagnosticRoutes = NMLS_SAFE_MLO_TOPICS.map((t) => {
    const unit = NMLS_SAFE_MLO_UNITS.find((u) => u.id === t.unitId);
    return {
      topicId: t.id,
      topicLabel: t.label,
      unitId: t.unitId,
      chapterId: `mlo-ch-0${unit.number}`,
      itemIds: byTopic(t.id),
      recommendedThreshold: 0.75,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const uIdx = Math.floor(idx / 2.5);
    const ch = chapters[Math.min(uIdx, chapters.length - 1)];
    const startSec = (idx % 2) * 2;
    const secSlice = ch.sections.slice(startSec, startSec + 3);
    const topicIds = NMLS_SAFE_MLO_TOPICS.filter((t) => t.unitId === ch.unitId).slice(startSec, startSec + 3).map((t) => t.id);
    const targetItems = items.filter((it) => topicIds.includes(it.topicId)).slice(0, 15);
    return {
      id: `mlo-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${ch.title.replace(/^Chapter \d+: /, '')} — Block ${(idx % 2) + 1}`,
      unitId: ch.unitId,
      chapterId: ch.id,
      estimatedMinutes: 30,
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Complete ${secSlice.map((s) => s.heading).join(' & ')} and score >= 75% on 15 targeted NMLS SAFE MLO items.`,
    };
  });

  const spacedReviewPlans = NMLS_SAFE_MLO_UNITS.map((u, idx) => ({
    id: `mlo-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = NMLS_SAFE_MLO_UNITS.map((u, idx) => ({
    id: `mlo-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `mlo-diag-0${idx + 1}-${['federal-laws-trid', 'loan-programs-arm-hpa', 'underwriting-appraisal-closing', 'safe-act-ethics-fraud'][idx]}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 'mlo-ladder-foundation',
      title: 'Ladder 1: Federal Laws, Loan Programs, URLA Intake & SAFE Act Basics (50 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 50).map((it) => it.id),
    },
    {
      id: 'mlo-ladder-applied',
      title: 'Ladder 2: TRID Clocks, ARM Caps, DTI/LTV Ratios & Anti-Steering Rules (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 'mlo-ladder-mastery',
      title: 'Ladder 3: Tolerance Cures, Complex Underwriting Math, Fraud & Enforcement (45 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard' || it.difficulty === 'medium').slice(0, 45).map((it) => it.id),
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    for (const u of NMLS_SAFE_MLO_UNITS) {
      const uItems = items.filter((it) => it.domainId === u.id);
      formItems.push(...uItems.slice(fIdx * 25, fIdx * 25 + 25));
    }
    return {
      id: `mlo-form-${fIdx + 1}`,
      title: `NMLS SAFE MLO National Test Timed Form ${fIdx + 1} (100 Items · 150 Min)`,
      timeLimitMinutes: 150,
      itemCount: formItems.length,
      itemIds: formItems.map((it) => it.id),
    };
  });

  return {
    quickReference,
    glossary,
    misconceptionRemediationPlaybooks,
    constructedResponseWorkshops,
    flashcards,
    memoryAids,
    topicDiagnosticRoutes,
    studySessionPlans,
    spacedReviewPlans,
    unitReviewRoutes,
    reviewLadders,
    practiceForms,
  };
}

module.exports = { buildNmlsSafeMloStudyLayers };
