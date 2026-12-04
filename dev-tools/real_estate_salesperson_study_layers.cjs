'use strict';

// Native study layers for National Real Estate Salesperson Foundations:
// 4 quickRef, 30 glossary, 6 playbooks, 4 unique unscored real-estate closing & agency workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memory aids,
// 20 topic routes, 10 study sessions, 4 spaced reviews, 4 unit routes, 3 ladders, 3 timed forms.

const { REAL_ESTATE_UNITS, TOPIC_SPECS } = require('./real_estate_salesperson_blueprint.cjs');

function buildRealEstateStudyLayers(chapters, items) {
  const byTopic = (tid) => items.filter((it) => (it.topicIds || []).includes(tid)).map((it) => it.id);
  const byUnit = (u) => items.filter((it) => it.unitId === REAL_ESTATE_UNITS[u - 1].id).map((it) => it.id);

  const quickReference = [
    {
      id: 're-qr-01',
      unitId: REAL_ESTATE_UNITS[0].id,
      title: 'Domain 1 Quick Ref: Ownership, Survey Constants & Appraisal Math',
      formulas: [
        '1 Acre = 43,560 sq ft | 1 Mile = 5,280 ft | 1 Section = 640 acres | 1 Township = 36 sections (23,040 acres)',
        'Sales Comparison: Adjust COMP only — CBS (Comp Better -> Subtract) | CIA (Comp Inferior -> Add)',
        'Cost Approach: Value = Land Value + (Replacement Cost New - Accrued Depreciation); NEVER depreciate land',
        'Income Approach (1-4 units): Value = Monthly Gross Rent x GRM | Commercial: Value = NOI / Cap Rate',
      ],
      decisionRules: [
        'MARIA Fixture Test: Method, Adaptability, Relationship (trade fixtures removable), Intention, Agreement (controls!)',
        'Joint Tenancy requires PITT (Possession, Interest, Time, Title) + Right of Survivorship (supersedes wills)',
        'PETE Sovereign Powers: Police Power (no pay), Eminent Domain (just compensation), Taxation, Escheat',
      ],
      cautions: [
        'Real estate property tax liens ALWAYS hold #1 super-priority ahead of earlier recorded mortgages.',
        'When zoning and valid subdivision CC&Rs conflict, ALWAYS enforce the more restrictive control.',
      ],
    },
    {
      id: 're-qr-02',
      unitId: REAL_ESTATE_UNITS[1].id,
      title: 'Domain 2 Quick Ref: TRID, LTV, Points, Amortization & Prorations',
      formulas: [
        'LTV Max Loan = LTV% x LOWER of (Purchase Price, Appraised Value) | Down Payment = Price - Loan',
        'Discount Points Cost = Loan Amount x (Points / 100) — ALWAYS calculated on LOAN, never sales price',
        'Month 1 Interest = (Loan Balance x Annual Rate) / 12 | Principal = P&I Payment - Monthly Interest',
        'Seller Required Sale Price = (Desired Net + Fixed Costs) / (1 - Commission Rate)',
      ],
      decisionRules: [
        'TRID Timelines: Loan Estimate <= 3 business days after application; Closing Disclosure >= 3 business days before closing',
        'TILA Right of Rescission (3 business days) applies to primary-residence REFINANCES only—NEVER home purchases',
        'Proration Polarity: Unpaid Arrears Tax = Debit Seller, Credit Buyer | Prepaid Tax = Credit Seller, Debit Buyer',
      ],
      cautions: [
        'FHA INSURES loans (3.5% down + MIP); VA GUARANTEES loans (0% down + CRV, no PMI); Conventional >80% requires PMI (auto-cancels at 78%).',
        'RESPA Section 8 strictly prohibits unearned referral kickbacks and caps escrow reserves at 2 months.',
      ],
    },
    {
      id: 're-qr-03',
      unitId: REAL_ESTATE_UNITS[2].id,
      title: 'Domain 3 Quick Ref: OLD CAR Agency, Fair Housing & Antitrust',
      formulas: [
        'OLD CAR Client Duties: Obedience (lawful only), Loyalty, Disclosure, Confidentiality (survives!), Accounting, Reasonable Care',
        '7 Federal Fair Housing Classes: Race, Color, Religion, National Origin, Sex, Disability, Familial Status',
        'Pre-1978 Lead-Based Paint Rule: EPA Pamphlet + Known Disclosure + 10-Day Buyer Inspection Opportunity (3-yr record)',
      ],
      decisionRules: [
        'Civil Rights Act of 1866 bars RACIAL discrimination in ALL real/personal property with ZERO exemptions',
        'Exclusive Right-to-Sell = Broker paid even if owner sells; Exclusive Agency = Owner exempt if owner sells personally',
        'Compensation NEVER determines agency; Disclosed Dual Agency requires informed WRITTEN consent from BOTH parties',
      ],
      cautions: [
        'Age and Marital Status are ECOA credit classes, NOT part of the 7 Federal Fair Housing classes.',
        'Sherman Antitrust forbids Price Fixing (never say "6% is standard"), Market Allocation, Group Boycotts, and Tie-ins.',
      ],
    },
    {
      id: 're-qr-04',
      unitId: REAL_ESTATE_UNITS[3].id,
      title: 'Domain 4 Quick Ref: Contracts, Leases, Deeds & Commercial NOI',
      formulas: [
        'Income Waterfall: PGI - Vacancy + Other = EGI | EGI - Operating Expenses (NO mortgage!) = NOI',
        'IRV Triangle: Value = NOI / Cap Rate | Cap Rate = NOI / Value | Cash Flow = NOI - Annual Debt Service',
        'Cash-on-Cash = Before-Tax Cash Flow / Total Cash Invested | DSCR = NOI / Annual Debt Service',
        'Section 121 Home Exclusion: $250k Single / $500k Married (2 of 5 yrs) | 1031 Exchange: 45-Day ID / 180-Day Close',
      ],
      decisionRules: [
        'COLIC Contract Elements: Competent parties, Offer/Acceptance, Legal purpose, In writing (Statute of Frauds), Consideration',
        'Counteroffer permanently KILLS the original offer; Deed transfers ownership strictly at DELIVERY & ACCEPTANCE',
        'Deed Ladder (Strongest -> Weakest): General Warranty > Special Warranty > Bargain & Sale > Quitclaim (0 warranties)',
      ],
      cautions: [
        'Estate for Years has DEFINITE start/end dates of ANY length (even 30 days) and terminates automatically with no notice.',
        'IRS straight-line depreciation is 27.5 years residential / 39 years commercial on building improvements ONLY (never land).',
      ],
    },
  ];

  const glossary = [
    { term: 'Fixture (MARIA Test)', definition: 'Personal property permanently attached so it becomes real property, evaluated by Method, Adaptability, Relationship, Intention, and Written Agreement.', unitId: REAL_ESTATE_UNITS[0].id },
    { term: 'Trade Fixture', definition: 'Business equipment bolted by a commercial tenant that remains personal property and may be removed before lease expiration if damage is repaired.', unitId: REAL_ESTATE_UNITS[0].id },
    { term: 'Fee Simple Absolute', definition: 'Highest, most complete form of inheritable freehold real property ownership, unlimited in duration and free of defeasible conditions.', unitId: REAL_ESTATE_UNITS[0].id },
    { term: 'Joint Tenancy (PITT)', definition: 'Co-ownership requiring four unities (Possession, Interest, Time, Title) with automatic right of survivorship superseding wills.', unitId: REAL_ESTATE_UNITS[0].id },
    { term: 'Tenancy in Common (TIC)', definition: 'Co-ownership requiring unity of possession only; co-owners may hold unequal shares acquired separately and leave shares to heirs.', unitId: REAL_ESTATE_UNITS[0].id },
    { term: 'Easement Appurtenant', definition: 'Non-possessory right of one parcel (dominant tenement) to cross an adjacent parcel (servient tenement) that runs automatically with the land.', unitId: REAL_ESTATE_UNITS[0].id },
    { term: 'Easement in Gross', definition: 'Personal or commercial right to use another’s land (such as utility power lines) with a servient parcel and no adjacent dominant parcel.', unitId: REAL_ESTATE_UNITS[0].id },
    { term: 'Eminent Domain / Condemnation', definition: 'Sovereign government right (eminent domain) exercised via judicial process (condemnation) to take private property for public use with just compensation.', unitId: REAL_ESTATE_UNITS[0].id },
    { term: 'Escheat', definition: 'Reversion of real estate to the state when a sole owner dies intestate (without a valid will) and leaves no traceable legal heirs.', unitId: REAL_ESTATE_UNITS[0].id },
    { term: 'External Obsolescence', definition: 'Loss in property value caused by negative off-site external forces (such as an adjacent noisy highway), considered almost always incurable.', unitId: REAL_ESTATE_UNITS[0].id },
    { term: 'Hypothecation', definition: 'Pledging real property as loan collateral while the borrower retains physical possession and occupancy during repayment.', unitId: REAL_ESTATE_UNITS[1].id },
    { term: 'Alienation (Due-on-Sale) Clause', definition: 'Mortgage clause empowering the lender to demand full loan payoff immediately if the borrower sells or transfers title without lender consent.', unitId: REAL_ESTATE_UNITS[1].id },
    { term: 'Defeasance Clause', definition: 'Mortgage clause voiding the lender’s lien and requiring a satisfaction of mortgage or deed of reconveyance once the debt is fully repaid.', unitId: REAL_ESTATE_UNITS[1].id },
    { term: 'Private Mortgage Insurance (PMI)', definition: 'Insurance protecting a conventional lender against default on loans exceeding 80% LTV; automatically terminates at 78% of original value under HPA.', unitId: REAL_ESTATE_UNITS[1].id },
    { term: 'Discount Points', definition: 'Prepaid interest equal to 1% of the loan amount per point paid at closing to buy down the borrower’s mortgage interest rate.', unitId: REAL_ESTATE_UNITS[1].id },
    { term: 'TRID (LE & CD)', definition: 'TILA-RESPA Integrated Disclosures requiring a Loan Estimate within 3 business days of application and a Closing Disclosure 3 business days before closing.', unitId: REAL_ESTATE_UNITS[1].id },
    { term: 'RESPA Section 8', definition: 'Federal rule strictly prohibiting unearned referral kickbacks, fee-splitting, and referral bonuses among real estate settlement service providers.', unitId: REAL_ESTATE_UNITS[1].id },
    { term: 'Special Agent', definition: 'Agent authorized to represent a principal in a single specific transaction (such as a listing broker) without authority to bind the principal.', unitId: REAL_ESTATE_UNITS[2].id },
    { term: 'Fiduciary Duties (OLD CAR)', definition: 'Six legal duties owed to a client: Obedience (lawful), Loyalty, Disclosure, Confidentiality, Accounting, and Reasonable Skill & Care.', unitId: REAL_ESTATE_UNITS[2].id },
    { term: 'Latent Defect', definition: 'Hidden material physical defect not discoverable through ordinary visual inspection that must be disclosed to all parties regardless of agency.', unitId: REAL_ESTATE_UNITS[2].id },
    { term: 'Steering', definition: 'Illegal Fair Housing practice of channeling homebuyers or renters toward or away from specific neighborhoods based on protected-class traits.', unitId: REAL_ESTATE_UNITS[2].id },
    { term: 'Blockbusting (Panic Peddling)', definition: 'Illegal Fair Housing practice of inducing owners to sell cheaply by claiming members of a protected class are moving into the neighborhood.', unitId: REAL_ESTATE_UNITS[2].id },
    { term: 'Redlining', definition: 'Illegal discriminatory refusal by lenders or insurers to issue mortgages or policies within specific geographic neighborhoods based on demographics.', unitId: REAL_ESTATE_UNITS[2].id },
    { term: 'Commingling vs. Conversion', definition: 'Commingling illegally mixes client trust funds with personal/operating funds; conversion illegally spends or misappropriates client escrow funds.', unitId: REAL_ESTATE_UNITS[2].id },
    { term: 'Statute of Frauds', definition: 'State law requiring real estate sale contracts and leases lasting longer than one year to be in writing and signed to be legally enforceable.', unitId: REAL_ESTATE_UNITS[3].id },
    { term: 'Equitable Title', definition: 'Interest acquired by a buyer upon execution of a binding purchase contract granting the right to receive legal title upon full performance at closing.', unitId: REAL_ESTATE_UNITS[3].id },
    { term: 'Novation', definition: 'Substituting a new party or new contract with mutual consent that completely releases the original party from further legal liability.', unitId: REAL_ESTATE_UNITS[3].id },
    { term: 'Specific Performance', definition: 'Equitable court remedy compelling a breaching party to perform the exact contracted real estate conveyance due to the uniqueness of land.', unitId: REAL_ESTATE_UNITS[3].id },
    { term: 'General Warranty Deed', definition: 'Strongest deed conveying title with full covenants warranting against defects arising throughout the entire history of the property.', unitId: REAL_ESTATE_UNITS[3].id },
    { term: 'Net Operating Income (NOI)', definition: 'Effective Gross Income minus Operating Expenses (strictly excluding mortgage debt service and income taxes), used to capitalize commercial value.', unitId: REAL_ESTATE_UNITS[3].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 're-pb-01',
      title: 'Fix Sales Comparison CBS/CIA Adjustment Direction Errors',
      unitId: REAL_ESTATE_UNITS[0].id,
      misconception: 'Adjusting the Subject Property instead of the Comparable Sales when features differ.',
      remediationSteps: [
        'Lock the Subject Property as the fixed benchmark—NEVER add or subtract dollars from the Subject.',
        'Compare each feature on the Comparable against the Subject: Comp Better -> Subtract (CBS); Comp Inferior -> Add (CIA).',
        'Verify with a sanity check: a comp with a $15,000 pool sold higher than a pool-less subject, so subtract $15,000 from the comp.',
      ],
      practiceItemIds: byTopic('1.5').slice(0, 6),
    },
    {
      id: 're-pb-02',
      title: 'Eliminate LTV Lower-of-Two & Discount Point Base Mistakes',
      unitId: REAL_ESTATE_UNITS[1].id,
      misconception: 'Computing LTV on the higher contract price when appraisal is lower, or computing discount points off the sale price.',
      remediationSteps: [
        'Compare Contract Price vs. Appraised Value first and circle the LOWER figure as the LTV denominator.',
        'Compute Max Loan = LTV% x Lower Value, then compute Cash Down Payment = Full Contract Price - Max Loan.',
        'Calculate Discount Points and Origination Fees strictly as % of the LOAN AMOUNT—never the purchase price.',
      ],
      practiceItemIds: byTopic('2.4').slice(0, 6),
    },
    {
      id: 're-pb-03',
      title: 'Stop Multiplying Desired Seller Net by (1 + Commission%)',
      unitId: REAL_ESTATE_UNITS[1].id,
      misconception: 'Multiplying a seller’s target net proceeds by 1.06 instead of dividing by (1 - 0.06) = 0.94.',
      remediationSteps: [
        'Add the seller’s desired cash net plus all fixed dollar costs (mortgage payoff, transfer tax, attorney fees).',
        'Divide that total by (1 - Commission Rate)—for 6% commission divide by 0.94; for 5% divide by 0.95.',
        'Always verify backwards: multiply your answer by (1 - Comm%) and subtract fixed costs to confirm exact desired net.',
      ],
      practiceItemIds: byTopic('2.5').slice(0, 6),
    },
    {
      id: 're-pb-04',
      title: 'Untangle Fair Housing (7 Classes + 1866) vs. ECOA Credit Classes',
      unitId: REAL_ESTATE_UNITS[2].id,
      misconception: 'Mixing Age/Marital Status into Fair Housing or applying Mrs. Murphy exemptions to race or licensed brokers.',
      remediationSteps: [
        'Check the 7 Federal Fair Housing classes: Race, Color, Religion, National Origin, Sex, Disability, Familial Status.',
        'Assign Age, Marital Status, and Public Assistance Income strictly to ECOA (lending credit applications).',
        'Apply the zero-exemption hammer: Race (1866 Act), discriminatory advertising, or ANY broker involvement kills every exemption.',
      ],
      practiceItemIds: byTopic('3.4').slice(0, 6),
    },
    {
      id: 're-pb-05',
      title: 'Separate Deed Delivery/Recording & Counteroffer Termination Rules',
      unitId: REAL_ESTATE_UNITS[3].id,
      misconception: 'Believing recording transfers title (instead of Delivery & Acceptance) or that an original offer survives a counteroffer.',
      remediationSteps: [
        'Remember Grantor signs the deed; legal title transfers at Delivery & Acceptance; Recording supplies Constructive Notice.',
        'Treat ANY change to price, closing date, or contingencies as a Counteroffer that permanently kills the original offer.',
        'Distinguish Assignment (original stays liable) from Novation (original party completely released).',
      ],
      practiceItemIds: [...byTopic('4.1').slice(0, 3), ...byTopic('4.4').slice(0, 3)],
    },
    {
      id: 're-pb-06',
      title: 'Keep Mortgage Debt Service Out of NOI & Master IRV Inverse Cap Math',
      unitId: REAL_ESTATE_UNITS[3].id,
      misconception: 'Subtracting annual mortgage P&I when computing NOI or multiplying NOI by Cap Rate to find value.',
      remediationSteps: [
        'Step down the waterfall: PGI - Vacancy + Other = EGI; EGI - Operating Expenses (taxes, ins, mgmt, maint) = NOI.',
        'Place Annual Mortgage Debt Service strictly BELOW NOI (NOI - Debt Service = Before-Tax Cash Flow).',
        'Divide NOI by Cap Rate (V = NOI / R) and verify inverse logic: lower cap rate always yields a higher building value.',
      ],
      practiceItemIds: byTopic('4.5').slice(0, 6),
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 're-ws-01-appraisal-reconciliation',
      title: 'Workshop 1: Appraisal Reconciliation & Low-Appraisal LTV Restructuring',
      chapterId: 're-ch-01',
      unitId: REAL_ESTATE_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A buyer contracts to buy a 2,200 sq ft single-family home for $420,000 with an 80% LTV conventional loan. Comp 1 sold for $412,000 with a $16,000 pool the subject lacks; Comp 2 sold for $386,000 lacking a $12,000 detached workshop the subject has. Draft a reconciliation memo showing: (1) adjusted comp prices via CBS/CIA, (2) reconciled appraised value (weighted 60% Comp 1 / 40% Comp 2), (3) max 80% loan on the lower appraised value, and (4) the exact cash-to-close gap and three lawful contract options.',
      stimulus: 'Contract Price: $420,000 | Target Loan: 80% LTV Conventional | Comp 1: $412,000 (superior $16k pool) | Comp 2: $386,000 (inferior -$12k workshop) | Weights: 60% Comp 1, 40% Comp 2.',
      taskParts: [
        'Apply CBS/CIA strictly to Comp 1 and Comp 2 (never the subject) to compute both adjusted sale prices.',
        'Compute weighted reconciled value (0.60 x Comp1_adj + 0.40 x Comp2_adj).',
        'Calculate maximum 80% LTV loan off the lower appraised value and total buyer cash down payment required.',
        'Propose three compliant renegotiation moves under an appraisal contingency (price drop, cash bridge, or cancellation).',
      ],
      planningFrame: [
        { step: 'Step 1: CBS/CIA Adjustments', guidance: 'Comp 1 better ($16k pool) -> subtract ($396,000); Comp 2 inferior ($12k workshop) -> add ($398,000).' },
        { step: 'Step 2: Weighted Reconciliation', guidance: 'Compute (0.60 x $396,000) + (0.40 x $398,000) = $237,600 + $159,200 = $396,800.' },
        { step: 'Step 3: LTV & Down-Payment Gap', guidance: '80% x $396,800 = $317,440 max loan; at $420,000 price buyer cash down jumps to $102,560 (+$18,560 extra).' },
      ],
      sampleOutline: [
        'Comp 1 adjusted = $412,000 - $16,000 = $396,000; Comp 2 adjusted = $386,000 + $12,000 = $398,000.',
        'Weighted reconciled appraisal = $396,800 (below the $420,000 contract price by $23,200).',
        'Max 80% loan = $317,440 -> if price stays $420,000, buyer needs $102,560 down (vs $84,000 originally planned).',
        'Lawful options under appraisal contingency: reduce price to $396,800, split the $23,200 gap, or terminate cleanly with earnest money refund.',
      ],
      commonPitfalls: [
        'Adding $16,000 to Comp 1 instead of subtracting (reversing CBS).',
        'Multiplying 80% by $420,000 contract price instead of the lower $396,800 appraised value.',
      ],
      successCriteria: [
        'Both comparable adjustments move strictly in CBS/CIA direction on the comps.',
        'Weighted value ($396,800) and max loan ($317,440) are verified arithmetically.',
        'Actionable buyer options respect appraisal contingency timelines and agency duties.',
      ],
    },
    {
      id: 're-ws-02-closing-statement-prorations',
      title: 'Workshop 2: TRID Closing Disclosure Prorations & Seller Net-to-Close Audit',
      chapterId: 're-ch-02',
      unitId: REAL_ESTATE_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A seller wants to net $332,000 after a 6% brokerage commission and $15,800 in fixed payoff/closing charges. Separately, a $450,000 sale closes on June 10 (statutory 360-day year; seller owns closing day) with unpaid annual property taxes of $4,320 in arrears and a 2-point discount fee on the buyer’s $360,000 mortgage. Build an audit worksheet verifying required sale price, tax proration entries, discount-point cost, and TRID CD delivery timing.',
      stimulus: 'Part A: Desired Net $332,000 | Fixed Costs $15,800 | Comm 6%. Part B: Closing June 10 (360-day year, seller owns closing day) | Unpaid Tax $4,320/yr | Buyer Loan $360,000 @ 2 pts.',
      taskParts: [
        'Solve Part A required sale price via (Desired Net + Fixed Costs) / (1 - 0.06) and verify backwards.',
        'Compute exact seller-owned days Jan 1 through June 10 on a 360-day statutory year and dollar proration.',
        'Assign exact Debit/Credit polarity on the Closing Disclosure for unpaid arrears taxes and 2 discount points.',
        'State the mandatory TRID Closing Disclosure 3-business-day delivery rule before consummation.',
      ],
      planningFrame: [
        { step: 'Step 1: Seller Net Reverse-Solve', guidance: '($332,000 + $15,800) / 0.94 = $347,800 / 0.94 = $370,000 exactly (6% = $22,200).' },
        { step: 'Step 2: 360-Day Arrears Proration', guidance: '5 full months (150d) + 10 days = 160 days; ($4,320 / 360) = $12/day x 160 = $1,920 Debit Seller / Credit Buyer.' },
        { step: 'Step 3: Points & TRID Compliance', guidance: '2 points x $360,000 loan = $7,200 Debit Buyer; CD delivered >= 3 business days before closing.' },
      ],
      sampleOutline: [
        'Required sale price = ($332,000 + $15,800) / 0.94 = $370,000 (check: $370,000 - $22,200 comm - $15,800 costs = $332,000).',
        'Statutory tax proration = 160 days x $12/day = $1,920 entered as Debit Seller, Credit Buyer (paid in arrears).',
        'Discount points = 2% of $360,000 loan = $7,200 Debit Buyer (never computed off the $450,000 sales price).',
        'Lender must deliver Closing Disclosure at least 3 business days prior to consummation; verify APR tolerance before signing.',
      ],
      commonPitfalls: [
        'Multiplying $347,800 by 1.06 instead of dividing by 0.94.',
        'Crediting the seller for unpaid taxes accrued in arrears during the seller’s occupancy.',
      ],
      successCriteria: [
        'Required price ($370,000) verified cleanly by backward check.',
        'Tax proration ($1,920) carries correct Debit Seller / Credit Buyer polarity.',
        'Discount points ($7,200) computed strictly off loan amount alongside accurate TRID 3-day rule.',
      ],
    },
    {
      id: 're-ws-03-agency-fair-housing-compliance',
      title: 'Workshop 3: High-Risk Agency, Fair Housing & Lead Disclosure Triage',
      chapterId: 're-ch-03',
      unitId: REAL_ESTATE_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'During a listing appointment for a 1971 duplex, the owner asks you to: (a) refuse families with young children because "upstairs stairs are steep," (b) omit mention of a repaired yet intermittently leaking basement sump crack, and (c) guarantee your brokerage matches the "county-standard 6% rate." Draft a compliant brokerage response addressing Fair Housing, OLD CAR limits, latent defects, pre-1978 lead disclosures, and Sherman Antitrust law.',
      stimulus: '1971 Duplex Listing Intake | Unlawful Family Exclusion Request | Known Intermittent Basement Water Intrusion | "Standard 6% Rate" Remark.',
      taskParts: [
        'Refuse the familial-status restriction citing Federal Fair Housing Act (1988) and explain why Mrs. Murphy does NOT apply when a licensee is hired.',
        'Explain why Obedience covers LAWFUL instructions only and why known latent water intrusion MUST be disclosed to all parties.',
        'List all four mandatory EPA/HUD pre-1978 Lead-Based Paint compliance steps (pamphlet, disclosure, addendum, 10-day inspection right).',
        'Correct the "standard 6%" comment citing Sherman Antitrust price-fixing prohibitions and negotiable brokerage compensation.',
      ],
      planningFrame: [
        { step: 'Step 1: Fair Housing & Lawful Obedience', guidance: 'Cite familial status protection; licensee involvement voids Mrs. Murphy; walk away if owner insists on discriminating.' },
        { step: 'Step 2: Latent Defect & Pre-1978 Lead', guidance: 'Mandate written property disclosure of basement leak + EPA lead pamphlet + 10-day buyer inspection option.' },
        { step: 'Step 3: Antitrust Guardrail', guidance: 'Clarify commissions are always independently negotiable—never fixed or "standard" across brokerages.' },
      ],
      sampleOutline: [
        'Familial status is a Federal Fair Housing protected class; hiring a licensee eliminates the Mrs. Murphy exemption—obedience never covers unlawful discrimination.',
        'Intermittent basement water intrusion is a material latent physical defect that MUST be disclosed honestly to prospective buyers regardless of seller loyalty.',
        'Because the duplex was built in 1971 (pre-1978), seller must provide the EPA lead pamphlet, disclose known lead records, sign the addendum (keep 3 yrs), and grant a 10-day inspection right.',
        'State explicitly that no "county-standard 6%" exists—commissions are strictly negotiable between seller and brokerage under the Sherman Antitrust Act.',
      ],
      commonPitfalls: [
        'Claiming the owner-occupied duplex Mrs. Murphy exemption still protects a licensed broker.',
        'Agreeing to hide basement leaks out of "loyalty" to the seller.',
      ],
      successCriteria: [
        'All four legal frameworks (Fair Housing, Latent Defects, Pre-1978 Lead, Sherman Antitrust) are cited accurately.',
        'Clear refusal to participate in unlawful discrimination or price-fixing statements.',
      ],
    },
    {
      id: 're-ws-04-commercial-noi-deed-closing',
      title: 'Workshop 4: Commercial Investment NOI/Cap Rate & Title Transfer Review',
      chapterId: 're-ch-04',
      unitId: REAL_ESTATE_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'An investor evaluates a 10-unit apartment building renting at $1,600/unit/month (5% vacancy loss, $4,800 annual laundry income, $62,000 operating expenses, $88,000 annual mortgage debt service) in a 7.5% cap-rate market, planning a 1031 exchange with $340,000 total cash invested. Compute PGI, EGI, NOI, Indicated Value, DSCR, Cash-on-Cash return, verify 1031 exchange deadlines, and recommend the strongest deed and title insurance policy.',
      stimulus: '10 Units x $1,600/mo | 5% Vacancy | $4,800 Other Income | $62,000 OpEx | $88,000 Debt Service | 7.5% Cap Rate | $340,000 Cash Invested.',
      taskParts: [
        'Calculate PGI, EGI, and NOI cleanly while strictly excluding the $88,000 mortgage debt service from OpEx.',
        'Compute Indicated Value (NOI / 0.075), DSCR (NOI / Debt Service), and Cash-on-Cash return ((NOI - Debt) / Cash).',
        'Specify IRS Section 1031 45-day written identification and 180-day closing deadlines plus Qualified Intermediary custody.',
        'Recommend General Warranty Deed + Owner’s Title Insurance Policy and confirm title passes at Delivery & Acceptance.',
      ],
      planningFrame: [
        { step: 'Step 1: Income Waterfall', guidance: 'PGI = 10 x $1,600 x 12 = $192,000; Vacancy 5% = $9,600; EGI = $182,400 + $4,800 = $187,200; NOI = $187,200 - $62,000 = $125,200.' },
        { step: 'Step 2: Valuation & Financing Ratios', guidance: 'Value = $125,200 / 0.075 = $1,669,333; DSCR = $125,200 / $88,000 = 1.42x; BTCF = $37,200 -> CoC = $37,200 / $340,000 = 10.94%.' },
        { step: 'Step 3: 1031 & Title Safeguards', guidance: '45-day ID / 180-day close via Qualified Intermediary; demand General Warranty Deed + Owner’s Title Policy.' },
      ],
      sampleOutline: [
        'PGI = $192,000; EGI = $187,200; NOI = $125,200 (mortgage debt service excluded from OpEx).',
        'Indicated Value = $125,200 / 0.075 = $1,669,333; DSCR = 1.42x (healthy >= 1.25x); Cash-on-Cash = $37,200 / $340,000 = 10.94%.',
        'Section 1031 requires Qualified Intermediary escrow, written property ID within 45 days, and closing within 180 days (any non-like-kind boot is taxable).',
        'Require a General Warranty Deed (strongest all-history covenants) + Owner’s Title Insurance Policy; record immediately after Delivery & Acceptance for Constructive Notice.',
      ],
      commonPitfalls: [
        'Deducting the $88,000 mortgage payment inside Operating Expenses (understates NOI and building value massively).',
        'Thinking the investor can hold sale proceeds personally before buying the 1031 replacement property (triggers constructive receipt tax!).',
      ],
      successCriteria: [
        'PGI ($192,000), EGI ($187,200), NOI ($125,200), Value ($1,669,333), DSCR (1.42x), and CoC (10.94%) are exact.',
        '1031 deadlines (45/180 days), General Warranty Deed, and Constructive Notice recording are stated accurately.',
      ],
    },
  ];

  const flashcards = [
    { id: 're-fc-01', unitId: REAL_ESTATE_UNITS[0].id, front: 'MARIA Fixture Test', back: 'Five judicial tests deciding real vs. personal property: Method of attachment, Adaptability, Relationship (trade fixtures removable), Intention, and Written Agreement (strongest!).', reviewStatus: 'source-reviewed-editorial-pass' },
    { id: 're-fc-02', unitId: REAL_ESTATE_UNITS[0].id, front: 'Joint Tenancy (PITT) vs. Tenancy in Common', back: 'Joint Tenancy requires Possession, Interest, Time, and Title with automatic right of survivorship (supersedes wills); Tenancy in Common requires possession only and is inheritable.', reviewStatus: 'source-reviewed-editorial-pass' },
    { id: 're-fc-03', unitId: REAL_ESTATE_UNITS[0].id, front: 'Lien Priority Super-Priority Rule', back: 'Real estate property tax liens and municipal special assessments ALWAYS take #1 repayment priority at foreclosure ahead of earlier recorded mortgages or judgments.', reviewStatus: 'source-reviewed-editorial-pass' },
    { id: 're-fc-04', unitId: REAL_ESTATE_UNITS[0].id, front: 'PETE Sovereign Government Powers', back: 'Police Power (zoning/codes, no pay), Eminent Domain (taking via condemnation with just compensation), Taxation (ad valorem), and Escheat (reversion to state if intestate with no heirs).', reviewStatus: 'source-reviewed-editorial-pass' },
    { id: 're-fc-05', unitId: REAL_ESTATE_UNITS[0].id, front: 'Rectangular Survey & Acreage Constants', back: '1 Acre = 43,560 sq ft; 1 Mile = 5,280 ft; 1 Section = 640 acres (1 sq mile); 1 Township = 36 sections = 23,040 acres. Divide backwards from 640 for fractional tracts.', reviewStatus: 'source-reviewed-editorial-pass' },
    { id: 're-fc-06', unitId: REAL_ESTATE_UNITS[0].id, front: 'Sales Comparison CBS / CIA Rule', back: 'Always adjust the COMPARABLE—never the subject property: Comp Better -> Subtract (CBS); Comp Inferior -> Add (CIA) to align each comparable with the subject.', reviewStatus: 'source-reviewed-editorial-pass' },
    { id: 're-fc-07', unitId: REAL_ESTATE_UNITS[1].id, front: 'Mortgagor vs. Mortgagee & Deed of Trust', back: 'Mortgagor = Borrower who gives the pledge; Mortgagee = Lender who receives it. A Deed of Trust uses 3 parties (Trustor, Beneficiary, Trustee) enabling faster nonjudicial foreclosure.', reviewStatus: 'source-reviewed-editorial-pass' },
    { id: 're-fc-08', unitId: REAL_ESTATE_UNITS[1].id, front: 'Acceleration vs. Alienation (Due-on-Sale)', back: 'Acceleration calls the full loan balance immediately upon payment default; Alienation (Due-on-Sale) calls the balance upon title transfer, blocking unauthorized loan assumption.', reviewStatus: 'source-reviewed-editorial-pass' },
    { id: 're-fc-09', unitId: REAL_ESTATE_UNITS[1].id, front: 'Conventional PMI vs. FHA MIP vs. VA CRV', back: 'Conventional >80% LTV needs PMI (auto-drops at 78% LTV under HPA); FHA INSURES 3.5%-down loans with MIP; VA GUARANTEES 0%-down veteran loans using a CRV with zero PMI.', reviewStatus: 'source-reviewed-editorial-pass' },
    { id: 're-fc-10', unitId: REAL_ESTATE_UNITS[1].id, front: 'TRID 3-Day Windows & TILA Rescission', back: 'TRID requires Loan Estimate within 3 business days of application and Closing Disclosure >= 3 business days before closing; TILA 3-day rescission applies to primary REFINANCES only.', reviewStatus: 'source-reviewed-editorial-pass' },
    { id: 're-fc-11', unitId: REAL_ESTATE_UNITS[1].id, front: 'LTV Base & Discount Points Rule', back: 'Max Loan = LTV% x LOWER of purchase price or appraised value; 1 Discount Point = 1% of the LOAN AMOUNT (never sales price), lowering interest rate ~0.125% per point.', reviewStatus: 'source-reviewed-editorial-pass' },
    { id: 're-fc-12', unitId: REAL_ESTATE_UNITS[1].id, front: 'Seller Net-to-Close Formula', back: 'Required Sale Price = (Desired Seller Net + Fixed Closing/Payoff Costs) / (1 - Commission Rate). Never multiply desired net by (1 + commission rate)!', reviewStatus: 'source-reviewed-editorial-pass' },
    { id: 're-fc-13', unitId: REAL_ESTATE_UNITS[2].id, front: 'OLD CAR Fiduciary Duties', back: 'Obedience (lawful only), Loyalty, Disclosure, Confidentiality (survives agency end!), Accounting (no commingling/conversion), and Reasonable Skill & Care owed strictly to clients.', reviewStatus: 'source-reviewed-editorial-pass' },
    { id: 're-fc-14', unitId: REAL_ESTATE_UNITS[2].id, front: 'Exclusive Right-to-Sell vs. Exclusive Agency', back: 'Both appoint one brokerage; Exclusive Right-to-Sell pays the broker even if the owner sells personally, whereas Exclusive Agency lets the owner sell personally commission-free.', reviewStatus: 'source-reviewed-editorial-pass' },
    { id: 're-fc-15', unitId: REAL_ESTATE_UNITS[2].id, front: '7 Federal Fair Housing Classes & 1866 Act', back: 'Race, Color, Religion, National Origin, Sex, Disability, and Familial Status (NO Age/Marital!). The 1866 Civil Rights Act bars racial discrimination in all property with ZERO exemptions.', reviewStatus: 'source-reviewed-editorial-pass' },
    { id: 're-fc-16', unitId: REAL_ESTATE_UNITS[2].id, front: 'Pre-1978 EPA Lead-Based Paint Rule', back: 'Requires EPA lead pamphlet, disclosure of known lead records, signed addendum (kept 3 yrs), and a 10-day buyer inspection opportunity for target housing built before 1978.', reviewStatus: 'source-reviewed-editorial-pass' },
    { id: 're-fc-17', unitId: REAL_ESTATE_UNITS[3].id, front: 'COLIC Contract Elements & Counteroffer Rule', back: 'Competent parties, Offer/Acceptance, Legal purpose, In writing (Statute of Frauds for sales & >1-yr leases), Consideration. Any counteroffer permanently rejects and kills the original offer.', reviewStatus: 'source-reviewed-editorial-pass' },
    { id: 're-fc-18', unitId: REAL_ESTATE_UNITS[3].id, front: 'Four Leasehold Estates', back: 'Estate for Years (exact start/end dates of any length, no notice), Periodic (auto-renews), Estate at Will (indefinite), and Estate at Sufferance (unauthorized holdover tenant).', reviewStatus: 'source-reviewed-editorial-pass' },
    { id: 're-fc-19', unitId: REAL_ESTATE_UNITS[3].id, front: 'Deed Warranty Ladder & Title Transfer', back: 'General Warranty (all history) > Special Warranty (grantor tenure) > Bargain & Sale > Quitclaim (zero warranties). Title passes at Delivery & Acceptance; Recording gives Constructive Notice.', reviewStatus: 'source-reviewed-editorial-pass' },
    { id: 're-fc-20', unitId: REAL_ESTATE_UNITS[3].id, front: 'NOI Waterfall, IRV Cap Rate & 1031 Deadlines', back: 'PGI - Vacancy + Other = EGI; EGI - OpEx (exclude mortgage!) = NOI; Value = NOI / Cap Rate (inverse!). Section 1031 investment swaps require 45-day ID and 180-day close.', reviewStatus: 'source-reviewed-editorial-pass' },
  ];

  const memoryAids = [
    {
      id: 're-aid-01',
      unitId: REAL_ESTATE_UNITS[0].id,
      title: 'Ownership & Valuation Mnemonics: MARIA · PITT · PETE · DUST · CBS/CIA',
      mnemonic: 'MARIA (Fixtures) · PITT (Joint Tenancy) · PETE (Gov Powers) · DUST (Value) · CBS/CIA (Comps)',
      explanation: 'Pair MARIA (Method, Adaptability, Relationship, Intention, Agreement) with PITT (Possession, Interest, Time, Title), PETE (Police, Eminent Domain, Tax, Escheat), DUST (Demand, Utility, Scarcity, Transferability), and CBS/CIA (Comp Better Subtract / Comp Inferior Add).',
    },
    {
      id: 're-aid-02',
      unitId: REAL_ESTATE_UNITS[1].id,
      title: 'Financing & Closing Anchors: -OR/-EE · 3-3 TRID · Lower-of-Two · Divide (1-Comm%)',
      mnemonic: '-OR Gives (Borrower) / -EE Receives (Lender) · 3-Day LE & CD · Divide by (1 - Comm%)',
      explanation: 'Borrower is Mortgagor/Trustor; Lender is Mortgagee/Beneficiary. LTV uses LOWER of price or appraisal; 1 Point = 1% of LOAN; Seller Net divides by (1 - Comm%); Arrears Tax = Debit Seller / Credit Buyer.',
    },
    {
      id: 're-aid-03',
      unitId: REAL_ESTATE_UNITS[2].id,
      title: 'Agency & Fair Housing Shield: OLD CAR · CRaSH NF · 1866 Zero Exemptions',
      mnemonic: 'OLD CAR (Client Fiduciary) · CRaSH NF (7 Fair Housing Classes) · 1978 Lead 10-Day',
      explanation: 'Obedience (lawful), Loyalty, Disclosure, Confidentiality (survives!), Accounting, Reasonable Care. Fair Housing: Color, Race, Religion, Sex, Handicap/Disability, National Origin, Familial Status—zero exemptions for race (1866) or broker involvement.',
    },
    {
      id: 're-aid-04',
      unitId: REAL_ESTATE_UNITS[3].id,
      title: 'Contracts, Title & NOI Anchors: COLIC · OCEAN · IRV · 45/180 · 27.5/39',
      mnemonic: 'COLIC (Valid Contract) · OCEAN (Adverse Possession) · V = NOI / R · 45/180 (1031)',
      explanation: 'COLIC validates contracts; OCEAN governs adverse possession (Open, Continuous, Exclusive, Adverse, Notorious); IRV divides NOI (never minus mortgage!) by Cap Rate; 1031 = 45d ID / 180d close; IRS dep = 27.5y res / 39y comm.',
    },
  ];

  const topicDiagnosticRoutes = TOPIC_SPECS.map((t, idx) => ({
    id: `re-route-${String(idx + 1).padStart(2, '0')}`,
    topicId: t.id,
    unitId: REAL_ESTATE_UNITS[t.unit - 1].id,
    chapterId: `re-ch-0${t.unit}`,
    sectionId: `re-ch-0${t.unit}-sec-0${t.sec + 1}`,
    title: `Topic ${t.id}: ${t.label}`,
    recommendedItemIds: byTopic(t.id).slice(0, 6),
    itemIds: byTopic(t.id),
    recommendedOrder: idx + 1,
    studyStep: `Review Topic ${t.id} lesson and complete ${byTopic(t.id).length} Real Estate practice items.`,
  }));

  const studySessionPlans = [
    { id: 're-sess-01', title: 'Session 1: Fixtures (MARIA), Freehold Estates & Co-Ownership (PITT vs. TIC)', unitId: REAL_ESTATE_UNITS[0].id, chapterIds: ['re-ch-01'], durationMinutes: 25, practiceItemIds: byTopic('1.1'), steps: ['Review MARIA & PITT matrix', 'Contrast Joint Tenancy severance vs. TIC inheritance', 'Complete 15 Topic 1.1 items'] },
    { id: 're-sess-02', title: 'Session 2: Liens, Easements, PETE Land-Use Controls & Legal Descriptions', unitId: REAL_ESTATE_UNITS[0].id, chapterIds: ['re-ch-01'], durationMinutes: 30, practiceItemIds: [...byTopic('1.2').slice(0, 8), ...byTopic('1.3').slice(0, 8), ...byTopic('1.4').slice(0, 8)], steps: ['Drill property-tax super-priority & easement types', 'Calculate 640-acre fractional sections & 43,560 sq ft lots', 'Complete mixed encumbrance/survey set'] },
    { id: 're-sess-03', title: 'Session 3: Appraisal Triad (CBS/CIA, Cost Depreciation & GRM/Cap Rate)', unitId: REAL_ESTATE_UNITS[0].id, chapterIds: ['re-ch-01'], durationMinutes: 30, practiceItemIds: byTopic('1.5'), steps: ['Drill CBS/CIA strictly on comparables', 'Compute straight-line depreciation & Cost Approach value', 'Finish Workshop 1 & Topic 1.5 items'] },
    { id: 're-sess-04', title: 'Session 4: Mortgages vs. Deeds of Trust, Clauses & FHA/VA/Conventional Loans', unitId: REAL_ESTATE_UNITS[1].id, chapterIds: ['re-ch-02'], durationMinutes: 25, practiceItemIds: [...byTopic('2.1').slice(0, 10), ...byTopic('2.2').slice(0, 10)], steps: ['Contrast Acceleration vs. Alienation & Mortgagor vs. Mortgagee', 'Compare PMI (78%), FHA (3.5%/MIP) & VA (0%/CRV)', 'Complete 20 loan-type items'] },
    { id: 're-sess-05', title: 'Session 5: Federal Lending Laws (TILA/Reg Z, RESPA, TRID, ECOA & MAP)', unitId: REAL_ESTATE_UNITS[1].id, chapterIds: ['re-ch-02'], durationMinutes: 25, practiceItemIds: byTopic('2.3'), steps: ['Memorize 3-day LE & 3-day CD rules', 'Separate TILA Refi Rescission & RESPA Sec 8/9 bans', 'Complete 15 Topic 2.3 items'] },
    { id: 're-sess-06', title: 'Session 6: Financing Math, Commissions, Seller Net & 360/365 Prorations', unitId: REAL_ESTATE_UNITS[1].id, chapterIds: ['re-ch-02'], durationMinutes: 35, practiceItemIds: [...byTopic('2.4').slice(0, 10), ...byTopic('2.5').slice(0, 10)], steps: ['Verify LTV lower-of-two & points-on-loan rules', 'Drill Seller Net /(1-Comm%) & Arrears vs. Prepaid prorations', 'Finish Workshop 2 & 20 math items'] },
    { id: 're-sess-07', title: 'Session 7: Agency Law, OLD CAR Duties & Listing/Buyer Agreements', unitId: REAL_ESTATE_UNITS[2].id, chapterIds: ['re-ch-03'], durationMinutes: 25, practiceItemIds: [...byTopic('3.1').slice(0, 8), ...byTopic('3.2').slice(0, 8), ...byTopic('3.3').slice(0, 8)], steps: ['Drill OLD CAR client vs. customer latent-defect duties', 'Contrast Exclusive Right-to-Sell vs. Exclusive Agency vs. Open', 'Complete 24 agency/listing items'] },
    { id: 're-sess-08', title: 'Session 8: Federal Fair Housing, 1866 Act, Pre-1978 Lead & Antitrust/Escrow', unitId: REAL_ESTATE_UNITS[2].id, chapterIds: ['re-ch-03'], durationMinutes: 30, practiceItemIds: [...byTopic('3.4').slice(0, 10), ...byTopic('3.5').slice(0, 10)], steps: ['Verify 7 Fair Housing classes + 1866 zero-exemption race rule', 'Audit Lead 10-day rule, Antitrust & Commingling vs. Conversion', 'Finish Workshop 3 & 20 compliance items'] },
    { id: 're-sess-09', title: 'Session 9: Contract Essentials (COLIC), Contingencies, Leases & Deeds', unitId: REAL_ESTATE_UNITS[3].id, chapterIds: ['re-ch-04'], durationMinutes: 30, practiceItemIds: [...byTopic('4.1').slice(0, 7), ...byTopic('4.2').slice(0, 7), ...byTopic('4.3').slice(0, 7), ...byTopic('4.4').slice(0, 7)], steps: ['Drill COLIC, Counteroffers, Options & Novation vs. Assignment', 'Contrast 4 Leasehold Estates & 4 Deed warranty tiers', 'Complete 28 contracts/deeds items'] },
    { id: 're-sess-10', title: 'Session 10: Property Management, NOI/Cap Rate Waterfall & Tax (121/1031)', unitId: REAL_ESTATE_UNITS[3].id, chapterIds: ['re-ch-04'], durationMinutes: 30, practiceItemIds: byTopic('4.5'), steps: ['Trace PGI -> EGI -> NOI (zero debt service!) -> V = NOI/R', 'Verify Sec 121 ($250k/$500k), 1031 (45/180d) & 27.5/39y dep', 'Finish Workshop 4 & 15 Topic 4.5 items'] },
  ];

  const spacedReviewPlans = REAL_ESTATE_UNITS.map((u, idx) => ({
    id: `re-spaced-0${idx + 1}`,
    unitId: u.id,
    chapterId: `re-ch-0${u.unitNumber}`,
    title: `Spaced Recall: ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14],
    checkpointItemIds: byUnit(u.unitNumber).slice(0, 20),
    flashcardIds: flashcards.filter((c) => c.unitId === u.id).map((c) => c.id),
  }));

  const unitReviewRoutes = REAL_ESTATE_UNITS.map((u, idx) => ({
    id: `re-unit-route-0${u.unitNumber}`,
    unitId: u.id,
    chapterId: `re-ch-0${u.unitNumber}`,
    title: `${u.label} — Complete Unit Route`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `re-diag-0${u.unitNumber}-${['appraisal-triad', 'trid-closing-math', 'agency-fair-housing', 'deeds-noi-waterfall'][idx]}`,
    topicIds: TOPIC_SPECS.filter((t) => t.unit === u.unitNumber).map((t) => t.id),
    itemIds: byUnit(u.unitNumber),
    mixedPracticeItemIds: byUnit(u.unitNumber).filter((_, i) => i % 3 === 0),
  }));

  const reviewLadders = [
    { id: 're-ladder-easy', level: 'Foundation', title: 'Foundational National Real Estate Recall', description: 'Core definitions across MARIA fixtures, PETE powers, TRID 3-day windows, OLD CAR duties, Fair Housing classes, and deed types.', itemIds: items.filter((it) => it.difficulty === 'easy').map((it) => it.id) },
    { id: 're-ladder-medium', level: 'Applied', title: 'Applied Transaction & Math Scenarios', description: 'Multi-step LTV, discount points, seller net-to-close, 360/365 prorations, CBS/CIA comp adjustments, and commercial NOI/cap rate problems.', itemIds: items.filter((it) => it.difficulty === 'medium').map((it) => it.id) },
    { id: 're-ladder-hard', level: 'Exam Readiness', title: 'High-Complexity Closing, Agency & Investment Audits', description: 'Multi-layered scenarios combining low-appraisal LTV gaps, Month-2 amortization, compound survey tracts, 1866/Mrs. Murphy traps, and 1031 exchanges.', itemIds: items.filter((it) => it.difficulty === 'hard').map((it) => it.id) },
  ];

  const practiceForms = [
    { id: 're-form-a', title: 'Unofficial National Salesperson Practice Form A (80 Items · 120 Min)', timeLimitMinutes: 120, itemCount: 80, itemIds: items.filter((_, i) => i % 3 === 0).slice(0, 80).map((it) => it.id), description: 'Balanced 80-item unofficial national blueprint simulation (20 items per domain; non-predictive practice only).' },
    { id: 're-form-b', title: 'Unofficial National Salesperson Practice Form B (80 Items · 120 Min)', timeLimitMinutes: 120, itemCount: 80, itemIds: items.filter((_, i) => i % 3 === 1).slice(0, 80).map((it) => it.id), description: 'Alternate 80-item balanced simulation spanning appraisal, TRID/math, Fair Housing, and contracts/NOI.' },
    { id: 're-form-c', title: 'Unofficial National Salesperson Sprint Form C (40 Items · 60 Min)', timeLimitMinutes: 60, itemCount: 40, itemIds: items.filter((_, i) => i % 3 === 2).slice(0, 40).map((it) => it.id), description: 'Focused 40-item timed sprint targeting real estate math, prorations, agency compliance, and commercial valuation.' },
  ];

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

module.exports = { buildRealEstateStudyLayers };
