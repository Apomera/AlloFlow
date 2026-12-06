'use strict';

// Study Layers for IRS Enrolled Agent (SEE Parts 1–3) (`irs-ea-see-foundation-pilot`):
// 4 quickReference, 30 glossary, 6 playbooks, 4 unique unscored Federal Tax & Representation workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { IRS_EA_UNITS, IRS_EA_TOPICS } = require('./irs_ea_see_blueprint.cjs');

function buildIrsEaStudyLayers({ items, chapters }) {
  const byTopic = (tid) => items.filter((it) => it.topicId === tid).map((it) => it.id);

  const quickReference = [
    {
      id: 'ea-qr-01',
      unitId: IRS_EA_UNITS[0].id,
      title: 'D1 Quick Reference: Form 1040, Deductions, QBI, Credits, Capital Gains & NIIT',
      formulas: [
        'Medical Expense Floor = Unreimbursed Qualified Expenses - (7.5% × AGI) | SALT Cap = $10,000 ($5,000 MFS)',
        'QBI (§199A) = Lesser of 20% × Qualified Business Income OR 20% × (Taxable Income - Net Capital Gain)',
        'AOTC = 100% of first $2,000 + 25% of next $2,000 ($2,500/student, 40% refundable) | LLC = 20% × $10,000 ($2,000/return)',
        'NIIT (Form 8960) = 3.8% × Lesser of Net Investment Income OR (MAGI - $200k Single / $250k MFJ / $125k MFS)',
        'Capital Loss Cap = $3,000/yr ($1,500 MFS) w/ indefinite CF | Wash Sale = ±30d (61d) | §121 = $250k/$500k (2 of 5 yrs)',
      ],
      decisionRules: [
        'Qualifying Surviving Spouse applies for the 2 tax years AFTER the year of a spouse’s death (MFJ in year of death).',
        'If one MFS spouse itemizes Schedule A deductions, the other MFS spouse must also itemize ($0 standard deduction).',
        'Inherited property (§1014) receives date-of-death FMV basis and automatic long-term holding regardless of holding duration.',
      ],
      cautions: [
        'Student loan interest ($2,500 cap) and EITC are generally unavailable on Married Filing Separately returns.',
        'Personal home sale losses and donated personal volunteer time are completely nondeductible.',
      ],
    },
    {
      id: 'ea-qr-02',
      unitId: IRS_EA_UNITS[1].id,
      title: 'D2 Quick Reference: SE Tax, Partner/S-Corp Basis, C-Corp DRD/E&P, MACRS & §1031',
      formulas: [
        'SE Tax (Sch SE) = (Schedule C Net Profit × 92.35%) × 15.3% (trigger >=$400); deduct 50% above-the-line on Sch 1',
        'Partner Outside Basis: Beg + Income + Debt Share Inc -> (-) Distributions & Debt Relief -> (-) Nondeductibles -> (-) Losses',
        'S-Corp Debt Basis = Direct Shareholder Loans ONLY (Bank guarantees = $0); Restore Debt Basis BEFORE Stock Basis',
        'C-Corp DRD: 50% (<20% owned) | 65% (20%–79% owned) | 100% (>=80% owned) | Flat Rate = 21% | Charity Cap = 10% TI',
        '§1031 Real Property: Gain Recognized = Lesser(Realized Gain, Net Boot) | New Basis = FMV Received - Deferred Gain',
      ],
      decisionRules: [
        'MACRS switches from Half-Year to Mid-Quarter Convention whenever >40% of personal property is placed in service in Q4.',
        'Section 179 cannot exceed active business taxable income (carries forward); Bonus Depreciation can create an NOL.',
        'C-corp capital losses offset ONLY capital gains (3-year carryback / 5-year carryforward; $0 ordinary income offset).',
      ],
      cautions: [
        'Post-TCJA §1031 like-kind deferral applies strictly to business/investment REAL PROPERTY—never equipment or securities.',
        'Built-In Gains (BIG) tax hits former C corporations at 21% on pre-conversion appreciation recognized within 5 years.',
      ],
    },
    {
      id: 'ea-qr-03',
      unitId: IRS_EA_UNITS[2].id,
      title: 'D3 Quick Reference: Retirement, 4-Tier Loss Gate, Trusts/Estates, 990, TFRP & FBAR',
      formulas: [
        '4-Tier Loss Gate: 1. Basis -> 2. At-Risk (§465) -> 3. Passive (§469) -> 4. Excess Business Loss (§461(l))',
        'Rental $25k Active Allowance: Reduced by 50% of MAGI over $100,000 ($0 at $150,000+) | RE Pro = >50% time & >750 hrs',
        'Form 1041 Exemptions: Estate = $600 | Simple Trust = $300 | Complex Trust = $100 | Dist. Deduction <= DNI',
        'FUTA (Form 940) = 0.6% effective × $7,000 = $42/employee (employer-only) | TFRP (§6672) = 100% Employee Trust Fund WH',
        'FBAR (FinCEN 114) > $10,000 aggregate any time (April 15 / auto Oct 15) | SIMPLE <2yr early penalty = 25%',
      ],
      decisionRules: [
        'IRA-only 10% penalty exceptions ($10k first home, higher ed) do not apply to 401(k)s; Age-55 separation applies only to employer plans.',
        'Form 706 is due 9 months after date of death and MUST be filed timely to elect DSUE portability even for non-taxable estates.',
        'Failing to file required Form 990, 990-EZ, 990-PF, or 990-N for 3 consecutive years triggers automatic exemption revocation.',
      ],
      cautions: [
        'Portfolio income (interest, dividends, stock gains) is NOT passive income and cannot be offset by passive losses.',
        'Filing FATCA Form 8938 with Form 1040 never satisfies the separate FinCEN Form 114 FBAR e-filing requirement.',
      ],
    },
    {
      id: 'ea-qr-04',
      unitId: IRS_EA_UNITS[3].id,
      title: 'D4 Quick Reference: Circular 230, CE, Form 2848/8821, Appeals, Statutes & Penalties',
      formulas: [
        'EA CE Cycle (Form 8554): >=72h per 3 yrs | >=16h/yr | >=2h Ethics/yr | Retain CE docs 4 yrs | Form 8867 docs 3 yrs',
        'Audit Pipeline: 30-Day Letter -> Appeals (<=$25k Small / >$25k Formal) -> 90-Day Letter (150 Foreign) -> U.S. Tax Court',
        'Statutes: ASED = 3 yrs (6 yrs >25% gross omission; none fraud/unfiled) | RSED = 3yr/2yr | CSED = 10 yrs',
        'Collections: CDP Request <= 30 days (Tax Ct review) | Bank Levy Hold = 21 days | Streamlined IA <= $50k / 72 mo',
        'Penalties: FTF 5%/mo (4.5% w/ FTP; cap 25%) | FTP 0.5%/mo (cap 25%) | Accuracy (§6662) 20% | Civil Fraud (§6663) 75%',
      ],
      decisionRules: [
        'Circular 230 §10.28 requires returning client records needed for federal tax compliance even during a fee dispute.',
        'Form 2848 (Representation; max +3 future years) and Form 8821 (Info-Only) never revoke each other.',
        'First-Time Abate (3-year clean history) covers FTF, FTP, and FTD penalties—never 20% accuracy-related penalties.',
      ],
      cautions: [
        'Practitioners may NEVER endorse or negotiate a client’s IRS refund check (§10.31) or charge contingent fees for original returns (§10.27).',
        'Missing the unextendable 90-day Statutory Notice deadline forfeits pre-payment access to U.S. Tax Court.',
      ],
    },
  ];

  const glossary = [
    { term: 'Adjusted Gross Income (AGI)', definition: 'Gross income under IRC §61 minus above-the-line Schedule 1 adjustments; serves as the benchmark governing credit phaseouts, IRA limits, medical expense floors, and NIIT.', unitId: IRS_EA_UNITS[0].id },
    { term: 'Head of Household (HOH)', definition: 'Filing status for unmarried (or considered unmarried) taxpayers who pay more than half the cost of maintaining a home for a qualifying person, granting lower brackets and a higher standard deduction.', unitId: IRS_EA_UNITS[0].id },
    { term: 'Qualified Business Income (§199A)', definition: 'Below-the-line deduction of up to 20% of qualified domestic pass-through business income, available alongside the standard deduction and subject to W-2 wage/UBIA and SSTB phaseouts.', unitId: IRS_EA_UNITS[0].id },
    { term: 'American Opportunity Tax Credit (AOTC)', definition: 'Partially refundable education credit up to $2,500 per eligible undergraduate student (40% or $1,000 refundable) for the first four years of at-least-half-time postsecondary education.', unitId: IRS_EA_UNITS[0].id },
    { term: 'Net Investment Income Tax (NIIT)', definition: '3.8% surtax on Form 8960 applied to the lesser of net investment income or modified AGI exceeding $200,000 (Single/HOH), $250,000 (MFJ/QSS), or $125,000 (MFS).', unitId: IRS_EA_UNITS[0].id },
    { term: 'Wash Sale Rule (§1091)', definition: 'Disallows a capital loss when substantially identical securities are purchased within 30 days before or 30 days after a loss sale (61-day window), adding the disallowed loss to the replacement shares’ basis.', unitId: IRS_EA_UNITS[0].id },
    { term: 'IRC Section 121 Exclusion', definition: 'Excludes up to $250,000 ($500,000 MFJ) of gain from selling a principal residence owned and used for at least 2 of the preceding 5 years; losses remain nondeductible.', unitId: IRS_EA_UNITS[0].id },
    { term: 'Self-Employment Tax (Schedule SE)', definition: 'Social Security (12.4%) and Medicare (2.9%) tax imposed at 15.3% on 92.35% of net self-employment earnings of $400 or more, paired with an above-the-line deduction for 50% of the tax.', unitId: IRS_EA_UNITS[1].id },
    { term: 'Guaranteed Payments (§707(c))', definition: 'Fixed payments made by a partnership to a partner for services or capital without regard to partnership income; deductible by the partnership and taxable as ordinary self-employment income to the partner.', unitId: IRS_EA_UNITS[1].id },
    { term: 'IRC Section 751 Hot Assets', definition: 'Partnership unrealized receivables and inventory items whose attributable gain on the sale of a partnership interest is recharacterized from capital gain to ordinary income.', unitId: IRS_EA_UNITS[1].id },
    { term: 'Accumulated Adjustments Account (AAA)', definition: 'S corporation equity-tracking account recording cumulative post-election undistributed taxable income; allows tax-free distributions to shareholders and can become negative from losses but not distributions.', unitId: IRS_EA_UNITS[1].id },
    { term: 'Built-In Gains (BIG) Tax (§1374)', definition: 'Entity-level 21% corporate tax imposed on former C corporations that convert to S status and recognize net unrealized C-corp appreciation within the 5-year recognition period.', unitId: IRS_EA_UNITS[1].id },
    { term: 'Dividends-Received Deduction (DRD)', definition: 'Corporate deduction reducing triple taxation on domestic C corporation dividends: 50% for under 20% ownership, 65% for 20%–79% ownership, and 100% for 80% or greater affiliated ownership.', unitId: IRS_EA_UNITS[1].id },
    { term: 'Section 179 Expensing', definition: 'Immediate first-year business asset expensing election for qualifying tangible personal property and eligible realty improvements, capped by both an investment phaseout and active business taxable income.', unitId: IRS_EA_UNITS[1].id },
    { term: 'IRC Section 1031 Like-Kind Exchange', definition: 'Tax-deferred exchange restricted post-TCJA solely to business or investment real property (45-day identification, 180-day closing), recognizing gain only up to net boot received.', unitId: IRS_EA_UNITS[1].id },
    { term: 'Required Minimum Distribution (RMD)', definition: 'Mandatory annual withdrawal from traditional IRAs and employer retirement plans beginning at statutory age (73 under SECURE 2.0), carrying a 25% excise penalty (10% if timely corrected) on shortfalls.', unitId: IRS_EA_UNITS[2].id },
    { term: 'At-Risk Limitation (§465)', definition: 'Second-tier loss limitation restricting deductible business/rental losses to the taxpayer’s economic amount at risk, including cash, property basis, recourse debt, and qualified real estate nonrecourse debt.', unitId: IRS_EA_UNITS[2].id },
    { term: 'Passive Activity Loss (§469)', definition: 'Loss from a rental activity or business lacking material participation; may offset only passive income unless freed by the $25,000 rental allowance, Real Estate Professional status, or a complete unrelated sale.', unitId: IRS_EA_UNITS[2].id },
    { term: 'Distributable Net Income (DNI)', definition: 'Form 1041 fiduciary metric capping both the trust or estate’s income distribution deduction and the taxable income passed through to beneficiaries on Schedule K-1.', unitId: IRS_EA_UNITS[2].id },
    { term: 'DSUE Portability Election', definition: 'Election made by filing a timely Form 706 allowing a surviving spouse to inherit and use the Deceased Spousal Unused Exclusion amount of a predeceased spouse.', unitId: IRS_EA_UNITS[2].id },
    { term: 'Unrelated Business Income Tax (UBIT)', definition: 'Corporate-rate tax reported on Form 990-T when a tax-exempt organization earns $1,000 or more gross income from a regularly carried-on trade or business unrelated to its exempt mission.', unitId: IRS_EA_UNITS[2].id },
    { term: 'Trust Fund Recovery Penalty (§6672)', definition: '100% personal, non-dischargeable penalty assessed against any responsible person who willfully fails to collect or remit withheld employee income and FICA payroll taxes.', unitId: IRS_EA_UNITS[2].id },
    { term: 'FBAR (FinCEN Form 114)', definition: 'Annual electronic report filed with FinCEN (separate from Form 1040) whenever a U.S. person holds financial interest or signature authority over foreign financial accounts exceeding $10,000 aggregate at any time.', unitId: IRS_EA_UNITS[2].id },
    { term: 'Treasury Circular 230 (31 CFR Part 10)', definition: 'Federal regulations governing eligibility, ethical duties, continuing education, advertising, fees, and OPR disciplinary sanctions for practitioners representing taxpayers before the IRS.', unitId: IRS_EA_UNITS[3].id },
    { term: 'Form 8867 Paid Preparer Due Diligence', definition: 'Mandatory checklist and 3-year documentation protocol verifying client eligibility for EITC, CTC/ACTC/ODC, AOTC, and Head of Household filing status under IRC §6695(g).', unitId: IRS_EA_UNITS[3].id },
    { term: 'Form 2848 vs. Form 8821', definition: 'Form 2848 grants an eligible practitioner Power of Attorney to represent and bind a taxpayer before the IRS, whereas Form 8821 authorizes any appointee solely to inspect or receive confidential tax information.', unitId: IRS_EA_UNITS[3].id },
    { term: 'Statutory Notice of Deficiency (90-Day Letter)', definition: 'Formal certified-mail IRS notice giving a taxpayer 90 unextendable days (150 days if outside the U.S.) to petition the U.S. Tax Court without prepaying the disputed tax.', unitId: IRS_EA_UNITS[3].id },
    { term: 'ASED vs. CSED', definition: 'Assessment Statute Expiration Date (ordinarily 3 years from filing, 6 years for >25% gross income omission) limits IRS assessment, whereas Collection Statute Expiration Date (10 years from assessment) limits collection.', unitId: IRS_EA_UNITS[3].id },
    { term: 'Collection Due Process (CDP) Hearing', definition: 'Formal Appeals hearing requested on Form 12153 within 30 days of an NFTL or Final Notice of Intent to Levy that stays levy action, tolls CSED, and preserves U.S. Tax Court review.', unitId: IRS_EA_UNITS[3].id },
    { term: 'Offer in Compromise (Form 656)', definition: 'Formal IRS settlement resolving unpaid tax liabilities for less than full balance based on Doubt as to Collectibility, Doubt as to Liability, or Effective Tax Administration.', unitId: IRS_EA_UNITS[3].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'ea-pb-01',
      unitId: IRS_EA_UNITS[0].id,
      title: 'Separating Above-the-Line Adjustments, Schedule A Floors, QBI & NIIT Bases',
      misconception: 'Applying the 3.8% NIIT to all net investment income regardless of MAGI excess, or assuming §199A QBI reduces AGI or requires itemizing.',
      remediationSteps: [
        'Anchor NIIT strictly to 3.8% × LESSER of Net Investment Income OR (MAGI minus $200k Single / $250k MFJ / $125k MFS).',
        'Verify medical expenses deduct only above 7.5% AGI, SALT caps at $10k/$5k MFS, and MFS spouses must both itemize if one itemizes.',
        'Confirm §199A QBI is a below-the-line deduction (after AGI) available even when claiming the Standard Deduction, capped at 20% of taxable income before net capital gain.',
      ],
      practiceItemIds: [...byTopic('1.2').slice(0, 2), ...byTopic('1.3').slice(0, 2), ...byTopic('1.4').slice(0, 2)],
    },
    {
      id: 'ea-pb-02',
      unitId: IRS_EA_UNITS[0].id,
      title: 'Eliminating Capital Loss, Wash Sale, Gift Dual-Basis & Inherited Holding Errors',
      misconception: 'Believing heirs must hold inherited stock 12 months for long-term treatment, or carrying individual capital losses back 3 years.',
      remediationSteps: [
        'Lock individual capital loss rules: $3,000/yr ($1,500 MFS) ordinary offset with indefinite carryforward and ZERO carryback (3-back/5-forward is C corporations ONLY!).',
        'Add disallowed wash-sale losses (±30 days = 61-day window) directly to replacement share basis and tack on the prior holding period.',
        'Apply Gift Dual-Basis only when gift-date FMV < donor basis; apply Date-of-Death FMV + AUTOMATIC Long-Term holding to all inherited §1014 assets.',
      ],
      practiceItemIds: [...byTopic('1.5').slice(0, 6)],
    },
    {
      id: 'ea-pb-03',
      unitId: IRS_EA_UNITS[1].id,
      title: 'Mastering Partnership Debt Basis vs. S-Corp Direct Loan Basis & SE Tax 92.35%',
      misconception: 'Granting S corporation shareholders debt basis for personally guaranteed bank loans, or multiplying Schedule C net profit directly by 15.3%.',
      remediationSteps: [
        'Always apply the 92.35% factor BEFORE 15.3% on Schedule SE, and deduct exactly 50% of SE tax on Schedule 1.',
        'Contrast entity debt strictly: Partnership third-party debt INCREASES partner outside basis; S-corp third-party debt (even personally guaranteed!) gives $0 shareholder debt basis—only DIRECT shareholder loans count!',
        'Order pass-through basis consistently: (+) Income -> (-) Distributions -> (-) Nondeductibles -> (-) Losses; restore S-corp debt basis before stock basis.',
      ],
      practiceItemIds: [...byTopic('2.1').slice(0, 2), ...byTopic('2.2').slice(0, 2), ...byTopic('2.3').slice(0, 2)],
    },
    {
      id: 'ea-pb-04',
      unitId: IRS_EA_UNITS[1].id,
      title: 'Pinning C-Corp DRD/E&P Rules, Section 179 vs. Bonus & §1031 Real-Property Exchanges',
      misconception: 'Using Section 179 to create a business NOL, or attempting a §1031 like-kind exchange on business vehicles or machinery.',
      remediationSteps: [
        'Memorize C-corp benchmarks: 21% flat tax, >=80% §351 control, 50%/65%/100% DRD tiers, 10% charity cap, and E&P -> Return of Capital -> Capital Gain distribution waterfall.',
        'Separate §179 (capped at active business taxable income; carries forward) from Bonus Depreciation (no income limit; can generate an NOL) and §197 (15-year straight-line goodwill).',
        'Restrict §1031 strictly to real property (45d ID / 180d close); recognize gain equal to the lesser of realized gain or net boot received.',
      ],
      practiceItemIds: [...byTopic('2.4').slice(0, 3), ...byTopic('2.5').slice(0, 3)],
    },
    {
      id: 'ea-pb-05',
      unitId: IRS_EA_UNITS[2].id,
      title: 'Navigating 4-Tier Loss Limits, Retirement Exceptions, 1041 Exemptions & FBAR vs. FATCA',
      misconception: 'Offsetting portfolio dividends with passive losses, applying Age-55 separation to IRAs, or attaching FBAR to Form 1040.',
      remediationSteps: [
        'Clear losses in exact order (Basis -> §465 At-Risk -> §469 Passive -> §461(l)), never mix passive losses with portfolio dividends, and phase out the $25k rental allowance 50% from $100k to $150k MAGI.',
        'Segregate IRA-only ($10k first home/college) from 401(k)-only (Age 55/QDRO) early-withdrawal exceptions, and flag the 25% SIMPLE 2-year early penalty.',
        'File FBAR (FinCEN 114, >$10k aggregate including signature authority) electronically with FinCEN—completely separate from FATCA Form 8938 on Form 1040.',
      ],
      practiceItemIds: [...byTopic('3.1').slice(0, 2), ...byTopic('3.2').slice(0, 2), ...byTopic('3.5').slice(0, 2)],
    },
    {
      id: 'ea-pb-06',
      unitId: IRS_EA_UNITS[3].id,
      title: 'Zero-Error Circular 230 Ethics, Form 2848/8821, 90-Day Tax Court & Penalty Abatement',
      misconception: 'Holding client tax records during a fee dispute, requesting FTA on a 20% accuracy penalty, or treating an Equivalent Hearing as granting Tax Court review.',
      remediationSteps: [
        'Return all client records needed for federal tax compliance immediately even when fees are unpaid (§10.28), obtain written conflict waivers within 30 days (keep 36 mo), and satisfy 72h/16h/2h EA CE rules.',
        'Keep Form 2848 (Representation, max +3 future years) separate from Form 8821 (Info-Only); never assume one revokes the other.',
        'Respect unextendable 90-day (150-day foreign) Tax Court and 30-day CDP deadlines, and apply First-Time Abate ONLY to FTF/FTP/FTD penalties (never §6662 20% accuracy penalties).',
      ],
      practiceItemIds: [...byTopic('4.1').slice(0, 2), ...byTopic('4.2').slice(0, 2), ...byTopic('4.5').slice(0, 2)],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'ea-ws-01-individual-1040-triage',
      title: 'Workshop 1 (SEE Part 1): Form 1040 Comprehensive Filing Status, Deductions, NIIT & Capital Loss Plan',
      chapterId: 'ea-ch-01',
      unitId: IRS_EA_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A Single taxpayer reports $240,000 MAGI (including $50,000 of qualified dividends and interest), $12,000 of unreimbursed medical expenses, $16,500 of state and property taxes, a $10,000 net long-term capital loss from stock sales (including a $1,800 loss on shares repurchased 18 days later for $9,200), and $310,000 gain from selling her primary residence owned and lived in for 4 years. Prepare a structured SEE Part 1 tax advisory memo computing each Schedule A, Schedule D, §121, and Form 8960 (NIIT) impact.',
      stimulus: 'Single | MAGI $240,000 (NII $50,000) | Medical $12,000 | SALT $16,500 | Capital Loss $10,000 + $1,800 wash-sale repurchase ($9,200, 18 days) | Primary home gain $310,000 (4 yrs).',
      taskParts: [
        'Compute exact Schedule A deductible medical expenses (using the 7.5% AGI floor) and deductible SALT under the $10,000 cap.',
        'Determine the disallowed wash sale adjustment and replacement share basis, plus the allowable current-year capital loss offset and carryforward.',
        'Compute the taxable gain after IRC §121 principal residence exclusion and the exact 3.8% Net Investment Income Tax on Form 8960.',
      ],
      planningFrame: [
        { step: '1. Schedule A Floors', guidance: 'Medical: 7.5% × $240,000 = $18,000 floor -> $12,000 < $18,000 yields $0 deductible! SALT: capped strictly at $10,000 (not $16,500).' },
        { step: '2. Wash Sale & Sch D', guidance: 'Repurchasing within 18 days (<30d) triggers §1091 wash sale -> $1,800 loss disallowed, new basis = $9,200 + $1,800 = $11,000. Remaining $10,000 net loss offsets $3,000 ordinary income + $7,000 LT carryforward!' },
        { step: '3. §121 & 3.8% NIIT', guidance: '§121 Single exclusion = $250,000 -> $310,000 - $250,000 = $60,000 taxable LTCG. NIIT = 3.8% × lesser($50,000 NII, $240,000 - $200,000 = $40,000) = 3.8% × $40,000 = $1,520!' },
      ],
      sampleOutline: [
        'Schedule A Deductions: At $240,000 AGI, the 7.5% medical threshold equals $18,000, so $12,000 of medical bills produces a $0 deduction; State and Local Taxes of $16,500 are capped at $10,000 for a Single filer.',
        'Capital Losses & Wash Sale: Because identical shares were repurchased 18 days after the loss sale (inside the 61-day §1091 window), the $1,800 loss is disallowed and added to the replacement cost ($9,200 + $1,800 = $11,000 adjusted basis). Of the $10,000 allowable net long-term capital loss, $3,000 offsets ordinary income this year and $7,000 carries forward indefinitely.',
        'Section 121 & NIIT: Owning and using the home 4 of the last 5 years qualifies for the $250,000 Single §121 exclusion, leaving $60,000 taxable gain ($310,000 - $250,000). On Form 8960, 3.8% NIIT applies to the lesser of $50,000 NII or $40,000 excess MAGI ($240,000 - $200,000), yielding $1,520.',
      ],
      commonPitfalls: [
        'Multiplying 3.8% NIIT by the full $50,000 NII instead of the smaller $40,000 MAGI excess.',
        'Forgetting to add the $1,800 disallowed wash sale loss into the replacement stock’s $11,000 basis.',
      ],
      successCriteria: [
        'Medical floor ($0 deductible) and SALT cap ($10,000) are exact.',
        'Wash sale basis ($11,000) and $3,000 offset / $7,000 carryforward are verified.',
        'Section 121 taxable gain ($60,000) and NIIT ($1,520) are calculated accurately.',
      ],
    },
    {
      id: 'ea-ws-02-entity-basis-1031-plan',
      title: 'Workshop 2 (SEE Part 2): S-Corp Debt Basis Trap, Schedule SE Math & §1031 Boot Exchange',
      chapterId: 'ea-ch-02',
      unitId: IRS_EA_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'An entrepreneur operates two separate ventures: (1) A Schedule C consulting practice earning $100,000 net profit; (2) A 100%-owned S corporation with $25,000 beginning stock basis, a $15,000 direct loan from the owner, a $60,000 bank line personally guaranteed by the owner, and a $55,000 current-year ordinary loss; and (3) An investment warehouse (adjusted basis $320,000) swapped in a §1031 exchange for a new commercial building (FMV $460,000) plus $40,000 cash boot. Draft a SEE Part 2 business tax analysis memo.',
      stimulus: 'Sch C Net $100,000 | S-Corp: Stock Basis $25k, Direct Loan $15k, Guaranteed Bank Loan $60k, Ordinary Loss $55k | §1031: Old Basis $320k -> New Bldg $460k + $40k Cash.',
      taskParts: [
        'Calculate exact Schedule SE net earnings, total Self-Employment Tax, and the 50% above-the-line Schedule 1 deduction for the $100,000 Schedule C profit.',
        'Determine the allowable vs. suspended S corporation loss on Form 7203, explaining why the $60,000 bank guarantee creates zero basis unlike a partnership.',
        'Calculate Realized Gain, Recognized Gain, Deferred Gain, and New Adjusted Basis for the §1031 commercial real-estate exchange (and state the 45-day / 180-day deadlines).',
      ],
      planningFrame: [
        { step: '1. Schedule SE Math', guidance: '$100,000 × 92.35% = $92,350 net SE earnings -> × 15.3% = $14,129.55 SE tax -> 50% Schedule 1 deduction = $7,064.78!' },
        { step: '2. S-Corp Basis Limit', guidance: 'Total S-corp basis = $25,000 stock + $15,000 direct loan = $40,000 ($60,000 bank guarantee = $0!). Allowed loss = $40,000 (stock -> $0, debt -> $0); $15,000 suspended indefinitely!' },
        { step: '3. §1031 Exchange', guidance: 'Amount realized = $460k + $40k = $500k -> Realized Gain = $500k - $320k = $180k; Recognized Gain = $40k boot; Deferred = $140k; New Basis = $460k - $140k = $320k (45d ID / 180d close)!' },
      ],
      sampleOutline: [
        'Schedule SE Computation: Multiply $100,000 net profit by 92.35% to get $92,350 SE earnings; multiply by 15.3% for $14,129.55 total SE tax; claim 50% ($7,064.78) as an above-the-line Schedule 1 adjustment to AGI.',
        'S Corporation Loss Limitation: Only $25,000 stock basis plus the $15,000 direct shareholder loan ($40,000 total) provides loss basis—the $60,000 personal guarantee of corporate bank debt adds $0 basis (unlike partnership recourse debt). Thus $40,000 of the loss is deductible (reducing stock and debt basis to $0) and $15,000 suspends indefinitely.',
        'Section 1031 Real-Property Exchange: Realized gain equals $500,000 ($460,000 building + $40,000 cash) minus $320,000 basis = $180,000. Gain is recognized up to net boot received ($40,000), deferring $140,000 and setting replacement building basis at $320,000 ($460,000 FMV - $140,000 deferred gain), provided the 45-day identification and 180-day closing windows are met.',
      ],
      commonPitfalls: [
        'Including the $60,000 personally guaranteed S-corp bank loan in debt basis to deduct all $55,000.',
        'Omitting the 92.35% Schedule SE adjustment factor before multiplying by 15.3%.',
      ],
      successCriteria: [
        'SE earnings ($92,350), SE tax ($14,129.55), and 50% deduction ($7,064.78) are exact.',
        'S-corp allowed loss ($40,000), suspended loss ($15,000), and $0 guarantee basis rule are verified.',
        '§1031 realized ($180k), recognized ($40k), deferred ($140k), and new basis ($320k) plus 45d/180d rules are exact.',
      ],
    },
    {
      id: 'ea-ws-03-specialized-passive-fbar-tfrp',
      title: 'Workshop 3 (SEE Specialized): Passive Rental Phaseout, Form 1041 DNI, TFRP §6672 & FBAR/FATCA',
      chapterId: 'ea-ch-03',
      unitId: IRS_EA_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'Review four specialized client compliance issues discovered during an annual review: (1) An actively participating landlord with $120,000 MAGI incurs a $22,000 net rental real estate loss; (2) A complex trust earns $42,000 Distributable Net Income (DNI) and distributes $48,000 to beneficiaries; (3) A financially distressed corporation fails to remit $18,500 in withheld employee FICA/income taxes plus $6,500 in employer-matching FICA; and (4) A U.S. corporate treasurer has signature-only authority over a foreign subsidiary bank account peaking at $18,000 (and zero personal ownership). Prepare a compliance action memo.',
      stimulus: 'Rental: MAGI $120k, Loss $22k | Complex Trust: DNI $42k, Dist $48k | Unpaid Payroll: $18.5k Emp WH + $6.5k Er FICA | Foreign Account: $18k Peak, Signature Authority Only.',
      taskParts: [
        'Compute the deductible vs. suspended rental real estate loss under the §469 $25,000 active-participation phaseout.',
        'Identify the complex trust’s Form 1041 statutory exemption ($100) and maximum income distribution deduction capped by DNI ($42,000).',
        'Quantify the corporate officer’s personal IRC §6672 Trust Fund Recovery Penalty exposure and distinguish FBAR (FinCEN 114) vs. FATCA (Form 8938) filing duties for the signature-only foreign account.',
      ],
      planningFrame: [
        { step: '1. §469 Rental Cap', guidance: 'Phaseout = ($120,000 - $100,000) × 50% = $10,000 -> Max allowance = $25,000 - $10,000 = $15,000 currently deductible; $7,000 suspends as passive loss!' },
        { step: '2. Form 1041 & §6672', guidance: 'Complex trust gets $100 exemption (Simple = $300, Estate = $600) and max distribution deduction = $42,000 (DNI ceiling!). §6672 TFRP = 100% of withheld employee trust fund ONLY = $18,500 (excludes $6,500 employer FICA!).' },
        { step: '3. FBAR vs. FATCA', guidance: 'Signature authority over >$10,000 foreign bank account REQUIRES FinCEN Form 114 (FBAR, e-filed with FinCEN by April 15 / auto Oct 15)! FATCA Form 8938 is NOT required because Form 8938 excludes signature-only accounts!' },
      ],
      sampleOutline: [
        'Passive Rental Loss Allowance: Under §469(i), the $25,000 active-participation allowance drops by $0.50 per dollar above $100,000 MAGI ($10,000 reduction at $120,000 MAGI), allowing $15,000 currently deductible against nonpassive income and suspending $7,000.',
        'Fiduciary Return & Payroll TFRP: On Form 1041, a complex trust claims a $100 exemption and its distribution deduction is capped at $42,000 DNI (not the $48,000 cash distributed). Under IRC §6672, a willful responsible officer faces a personal, non-dischargeable 100% Trust Fund Recovery Penalty of $18,500—covering withheld employee income/FICA taxes exclusively and excluding the $6,500 employer-matching FICA share.',
        'FBAR vs. FATCA: Because the foreign account exceeded $10,000 ($18,000 peak), the treasurer MUST e-file FinCEN Form 114 (FBAR) directly with FinCEN—signature authority alone triggers FBAR. However, FATCA Form 8938 is NOT required because Form 8938 requires a personal financial interest (and sits below the $50k/$75k threshold).',
      ],
      commonPitfalls: [
        'Adding the $6,500 employer-matching FICA into the §6672 TFRP total ($25,000 instead of $18,500).',
        'Assuming signature-only authority with zero personal ownership is exempt from FBAR (FinCEN 114).',
      ],
      successCriteria: [
        'Deductible rental loss ($15,000) and suspended amount ($7,000) are exact.',
        'Complex trust $100 exemption, $42,000 DNI ceiling, and $18,500 §6672 TFRP scope are verified.',
        'Mandatory FinCEN Form 114 filing vs. exempt Form 8938 distinction is explained cleanly.',
      ],
    },
    {
      id: 'ea-ws-04-circular230-audit-cdp-defense',
      title: 'Workshop 4 (SEE Part 3): Circular 230 Fee Dispute, Form 2848/8821, 90-Day Notice & CDP Defense',
      chapterId: 'ea-ch-04',
      unitId: IRS_EA_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'An Enrolled Agent inherits a client facing four urgent Part 3 representation issues: (1) The client’s prior preparer refuses to return the client’s original Forms W-2 and 1099 until a $1,500 disputed invoice is paid; (2) A mortgage broker holds a previously filed Form 8821 while you file a new Form 2848; (3) The client received a certified Statutory Notice of Deficiency 60 days ago proposing a $38,000 balance plus a 20% §6662 accuracy penalty; and (4) For an older assessed tax year, the IRS sent a Final Notice of Intent to Levy 18 days ago and froze a bank account. Draft an Enrolled Agent representation and compliance brief.',
      stimulus: 'Prior Preparer: Withholding W-2s over $1,500 fee dispute | Prior Form 8821 + New Form 2848 | 90-Day Letter (Day 60): $38k + 20% Accuracy Penalty | Final Levy Notice (Day 18) + Bank Freeze.',
      taskParts: [
        'Cite Circular 230 §10.28 regarding the return of client records during a fee dispute and verify whether filing a new Form 2848 revokes the mortgage broker’s Form 8821.',
        'State the exact remaining statutory deadline to petition the U.S. Tax Court (including Small Tax Case eligibility <=$50,000) and evaluate whether First-Time Abate (FTA) applies to the 20% accuracy penalty.',
        'Execute immediate Collection Due Process (Form 12153) defense within the 30-day deadline and note the 21-day bank levy holding period.',
      ],
      planningFrame: [
        { step: '1. §10.28 & 2848/8821', guidance: 'Circular 230 §10.28 MANDATES returning client records (W-2/1099) immediately despite a fee dispute! Filing Form 2848 grants representation and does NOT revoke the broker’s separate Form 8821.' },
        { step: '2. 90-Day & Accuracy Pen', guidance: '30 days remain (Day 60 of unextendable 90-day clock!) -> petition U.S. Tax Court pre-payment (eligible for <=$50k S-Case!). FTA NEVER covers 20% §6662 accuracy penalties—must argue Reasonable Cause / Good Faith!' },
        { step: '3. CDP 30d & 21d Levy', guidance: 'File Form 12153 CDP Hearing Request within the remaining 12 days (<=30-day window!) to stay levy, toll 10-yr CSED, and preserve Tax Court review; act within the 21-day bank levy hold to request levy release/IA/OIC!' },
      ],
      sampleOutline: [
        'Circular 230 & Authorization Rules: Under Circular 230 §10.28, the former preparer violates federal ethics rules by holding original Forms W-2 and 1099 hostage over a $1,500 fee dispute and must return all records required for tax compliance promptly. Filing your new Form 2848 authorizes full IRS representation (up to 3 future years) and does NOT revoke the mortgage broker’s Form 8821.',
        'Statutory Notice & Accuracy Penalty: Because the 90-day Statutory Notice of Deficiency cannot be extended, only 30 days remain to petition the U.S. Tax Court without prepaying the $38,000 tax (qualifying for simplified Small Tax Case procedure <=$50,000 per year). First-Time Abate (FTA) is unavailable for the 20% §6662 accuracy-related penalty—pursue Reasonable Cause and Good Faith defense under §6664(c).',
        'CDP Hearing & Bank Levy Hold: Immediately submit Form 12153 requesting a timely Collection Due Process (CDP) hearing before Day 30 expires (12 days left), halting collection, tolling CSED, and preserving Tax Court review; negotiate levy release or a Streamlined Installment Agreement / OIC during the mandatory 21-day bank levy holding period.',
      ],
      commonPitfalls: [
        'Requesting First-Time Abate (FTA) to waive a 20% accuracy-related penalty.',
        'Assuming a new Form 2848 automatically revokes a prior Form 8821 or that the IRS can extend the 90-day Tax Court clock.',
      ],
      successCriteria: [
        'Circular 230 §10.28 record-return rule and 2848/8821 non-revocation independence are cited.',
        '30 days remaining on the unextendable 90-day Tax Court clock, <=$50k S-Case, and FTA inapplicability to 20% accuracy penalties are exact.',
        'Timely <=30-day Form 12153 CDP filing and 21-day bank levy holding period are applied properly.',
      ],
    },
  ];

  const flashcards = [
    { id: 'ea-fc-01', unitId: IRS_EA_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How does the Qualifying Child support test differ from the Qualifying Relative support test?', back: 'A Qualifying Child simply must not provide more than half of their own support, whereas for a Qualifying Relative the taxpayer personally must provide more than half of the individual’s total support.' },
    { id: 'ea-fc-02', unitId: IRS_EA_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'What is the medical expense AGI floor, SALT deduction cap, and MFS itemizing rule on Schedule A?', back: 'Unreimbursed medical expenses deduct only above 7.5% of AGI; SALT caps at $10,000 ($5,000 MFS); and if one Married Filing Separately spouse itemizes, the other spouse must also itemize with a $0 standard deduction.' },
    { id: 'ea-fc-03', unitId: IRS_EA_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare the American Opportunity Tax Credit (AOTC) and Lifetime Learning Credit (LLC) ceilings and refundability.', back: 'AOTC provides up to $2,500 per eligible student for the first four undergraduate years (40% or $1,000 refundable), whereas LLC provides a nonrefundable 20% credit up to $2,000 per tax return for unlimited years.' },
    { id: 'ea-fc-04', unitId: IRS_EA_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the exact base formula and MAGI thresholds for the 3.8% Net Investment Income Tax (Form 8960).', back: 'NIIT equals 3.8% multiplied by the LESSER of Net Investment Income or MAGI exceeding $200,000 (Single/HOH), $250,000 (MFJ/QSS), or $125,000 (MFS).' },
    { id: 'ea-fc-05', unitId: IRS_EA_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize individual capital loss limits, wash sale windows, inherited basis, and §121 home exclusions.', back: 'Individuals offset up to $3,000/yr ($1,500 MFS) with indefinite carryforward; wash sales span ±30 days (61d) adding disallowed loss to new basis; inherited property takes DOD FMV + auto LT; §121 excludes $250k/$500k (2 of 5 yrs).' },
    { id: 'ea-fc-06', unitId: IRS_EA_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How is Schedule SE self-employment tax computed and deducted for a sole proprietor under the OASDI cap?', back: 'Multiply Schedule C net profit (when >= $400) by 92.35% to find net SE earnings, multiply by 15.3% (12.4% OASDI + 2.9% Medicare) for SE tax, and deduct 50% of SE tax above the line on Schedule 1.' },
    { id: 'ea-fc-07', unitId: IRS_EA_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How does entity third-party debt affect basis in a Partnership versus an S Corporation?', back: 'A partner’s share of partnership liabilities INCREASES outside basis (and debt relief acts as a cash distribution), whereas S corporation third-party debt—even when personally guaranteed—adds $0 shareholder debt basis; only direct loans count.' },
    { id: 'ea-fc-08', unitId: IRS_EA_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'List the S corporation eligibility rules and the Built-In Gains (BIG) tax rate and window.', back: 'S corps must be domestic with <=100 eligible shareholders (individuals, estates, qualifying trusts—no corps/partnerships/NRAs) and one economic stock class (voting diffs OK); former C corps pay 21% BIG tax for 5 years.' },
    { id: 'ea-fc-09', unitId: IRS_EA_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State C corporation tax rate, DRD tiers, charitable limit, capital loss rules, and distribution waterfall.', back: 'C corps pay a flat 21% rate; DRD is 50% (<20%), 65% (20–79%), or 100% (>=80%); charity caps at 10% TI; capital losses carry back 3 yrs / forward 5 yrs ($0 ordinary offset); distributions flow E&P -> ROC -> Capital Gain.' },
    { id: 'ea-fc-10', unitId: IRS_EA_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare Section 179 vs. Bonus Depreciation, MACRS realty lives, §197 amortization, and §1031 exchanges.', back: 'Section 179 caps at active business income (carries forward), whereas Bonus Depreciation can create an NOL; MACRS realty is 27.5 yrs residential / 39 yrs commercial; §197 goodwill is 15 yrs; §1031 covers real property only (45d/180d).' },
    { id: 'ea-fc-11', unitId: IRS_EA_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast IRA-only vs. 401(k)-only 10% early withdrawal exceptions and the SIMPLE IRA 2-year penalty.', back: 'IRA-only exceptions include $10,000 first-time homebuyer, higher education, and unemployed health insurance; 401(k)-only exceptions include Age-55 separation and QDROs; early SIMPLE withdrawals within 2 years incur a 25% penalty.' },
    { id: 'ea-fc-12', unitId: IRS_EA_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'List the 4-tier pass-through loss limitation order and the $25,000 rental real estate phaseout.', back: 'Losses clear (1) Basis, (2) §465 At-Risk, (3) §469 Passive Activity, and (4) §461(l) Excess Business Loss; the $25,000 active-participation rental allowance phases out 50% between $100,000 and $150,000 MAGI.' },
    { id: 'ea-fc-13', unitId: IRS_EA_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State Form 706 due date, DSUE portability rule, and Form 1041 exemptions for estates and trusts.', back: 'Form 706 is due 9 months after date of death and must be filed timely to elect surviving-spouse DSUE portability; Form 1041 statutory exemptions are $600 for an Estate, $300 for a Simple Trust, and $100 for a Complex Trust.' },
    { id: 'ea-fc-14', unitId: IRS_EA_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Give the Form 990 filing thresholds, 3-year automatic revocation rule, and UBIT filing threshold.', back: 'Form 990-N covers <=$50k gross receipts, 990-EZ covers <$200k receipts AND <$500k assets, full 990 covers >=$200k/$500k (990-PF all private foundations); missing 3 consecutive years auto-revokes status; UBIT Form 990-T applies at >=$1,000 gross.' },
    { id: 'ea-fc-15', unitId: IRS_EA_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Define the IRC §6672 Trust Fund Recovery Penalty and contrast FBAR (FinCEN 114) vs. FATCA (Form 8938).', back: 'TFRP §6672 assesses 100% of unpaid withheld employee income/FICA taxes (not employer FICA) personally on willful responsible persons; FBAR (>$10k aggregate including signature authority) e-files with FinCEN, while FATCA Form 8938 attaches to Form 1040.' },
    { id: 'ea-fc-16', unitId: IRS_EA_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State Enrolled Agent renewal CE requirements, CE retention period, and who holds unlimited IRS representation rights.', back: 'Attorneys, CPAs, and Enrolled Agents hold unlimited representation rights; EAs complete 72 CE hours per 3-year cycle with >=16 hours and >=2 ethics hours every year, retaining CE records for 4 years.' },
    { id: 'ea-fc-17', unitId: IRS_EA_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize Circular 230 §10.28 client records, §10.29 conflict waivers, §10.27 contingent fees, and Form 8867.', back: '§10.28 requires returning client records even during fee disputes; §10.29 requires written conflict waivers within 30 days (kept 36 mo); §10.27 bars contingent fees on original returns; Form 8867 covers EITC, CTC/ODC, AOTC, and HOH (kept 3 yrs).' },
    { id: 'ea-fc-18', unitId: IRS_EA_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare Form 2848 (POA) vs. Form 8821 (TIA), future-year limits, and revocation vs. withdrawal rules.', back: 'Form 2848 authorizes eligible practitioners to represent/bind taxpayers (listing specific forms and up to 3 future years); Form 8821 grants info-only access to anyone; 2848 and 8821 never revoke each other; taxpayers REVOKE while reps WITHDRAW.' },
    { id: 'ea-fc-19', unitId: IRS_EA_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the 30-Day Appeals vs. 90-Day Tax Court rules and the ASED, RSED, and CSED statutory periods.', back: '30-Day Letters open Appeals (<=$25k Small Case / >$25k Formal); 90-Day Letters (150 foreign) grant unextendable pre-pay Tax Court access (<=$50k S-Case); ASED is 3 yrs (6 yrs >25% omission; none fraud/unfiled), RSED 3yr/2yr, CSED 10 yrs.' },
    { id: 'ea-fc-20', unitId: IRS_EA_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast Lien vs. Levy, 30-day CDP rights, civil penalty rates, and First-Time Abate (FTA) eligibility.', back: 'A Lien is a legal claim while a Levy seizes assets (21-day bank hold); timely 30-day CDP preserves Tax Court review; penalties are FTF 5%/mo (4.5% w/ FTP), FTP 0.5%/mo, Accuracy 20%, Fraud 75%; 3-yr clean FTA covers FTF/FTP/FTD only.' },
  ];

  const memoryAids = [
    {
      id: 'ea-aid-01',
      unitId: IRS_EA_UNITS[0].id,
      title: 'D1 Memory Anchor: "7.5% Med · $10k SALT · 20% QBI · 3.8% Lesser NIIT · $3k Loss / 61d Wash"',
      content: 'Medical > 7.5% AGI; SALT <= $10k ($5k MFS); MFS spouses itemize together; QBI = 20% below-the-line w/ standard deduction; AOTC $2,500/student (40% ref) vs. LLC $2,000/return; NIIT = 3.8% × lesser(NII, excess MAGI); Cap loss $3k CF forever; Inherited = DOD FMV + Auto LT; §121 = $250k/$500k (2 of 5 yrs).',
    },
    {
      id: 'ea-aid-02',
      unitId: IRS_EA_UNITS[1].id,
      title: 'D2 Memory Anchor: "92.35% SE · Ptr Debt YES / S-Corp Debt NO · 50-65-100 DRD · §1031 Real Only"',
      content: 'SE Tax = Net × 92.35% × 15.3% (50% Sch 1). Partnerships include entity debt in basis; S corps give $0 basis for bank guarantees (direct loans ONLY!). S-corp BIG tax = 21% for 5 yrs. C corp = 21% flat, 50/65/100% DRD, 10% charity, 3-back/5-fwd cap loss. MACRS >40% Q4 = Mid-Qtr; 27.5 Res / 39 Comm / 15 §197; §1031 = Real Property 45d/180d.',
    },
    {
      id: 'ea-aid-03',
      unitId: IRS_EA_UNITS[2].id,
      title: 'D3 Memory Anchor: "B-A-P-E Loss Gate · 600-300-100 Trusts · 3-Yr 990 Revoke · $10k FinCEN FBAR"',
      content: 'Losses clear Basis -> At-Risk -> Passive -> Excess; Rental $25k phases out $100k–$150k; RE Pro >50% & >750 hrs. SIMPLE <2yr = 25% penalty; IRA-only ($10k home/college) vs. 401(k)-only (Age 55). 1041 exemptions: $600 Estate / $300 Simple / $100 Complex (cap at DNI). 3 missed 990s = auto revoke. §6672 = 100% employee trust fund WH. FBAR >$10k (FinCEN, includes signature).',
    },
    {
      id: 'ea-aid-04',
      unitId: IRS_EA_UNITS[3].id,
      title: 'D4 Memory Anchor: "72-16-2 CE · §10.28 Return Records · 30d Appeals / 90d Tax Ct · 5 / 0.5 / 20 / 75"',
      content: 'EA CE = 72h/3yr (>=16h/yr, >=2h ethics/yr, keep 4yr). Return client records despite fee dispute (§10.28); conflict waiver <=30d (keep 36m); Form 8867 = EITC/CTC/AOTC/HOH (keep 3yr). 2848 (+3 future yrs) != 8821. 30-Day Appeals -> 90-Day (150 foreign) Tax Court. ASED 3/6/unlimited; CSED 10yr. CDP <=30d; Bank Levy 21d. Penalties 5% FTF / 0.5% FTP / 20% Acc / 75% Fraud; FTA skips Accuracy!',
    },
  ];

  const topicDiagnosticRoutes = IRS_EA_TOPICS.map((t) => {
    const unit = IRS_EA_UNITS.find((u) => u.id === t.unitId);
    return {
      topicId: t.id,
      topicLabel: t.label,
      unitId: t.unitId,
      chapterId: `ea-ch-0${unit.number}`,
      itemIds: byTopic(t.id),
      recommendedThreshold: 0.75,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const uIdx = Math.floor(idx / 2.5);
    const ch = chapters[Math.min(uIdx, chapters.length - 1)];
    const startSec = (idx % 2) * 2;
    const secSlice = ch.sections.slice(startSec, startSec + 3);
    const topicIds = IRS_EA_TOPICS.filter((t) => t.unitId === ch.unitId).slice(startSec, startSec + 3).map((t) => t.id);
    const targetItems = items.filter((it) => topicIds.includes(it.topicId)).slice(0, 15);
    return {
      id: `ea-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${ch.title.replace(/^Chapter \d+: /, '')} — Block ${(idx % 2) + 1}`,
      unitId: ch.unitId,
      chapterId: ch.id,
      estimatedMinutes: 35,
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Complete ${secSlice.map((s) => s.heading).join(' & ')} and score >= 75% on 15 targeted IRS EA SEE items.`,
    };
  });

  const spacedReviewPlans = IRS_EA_UNITS.map((u, idx) => ({
    id: `ea-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = IRS_EA_UNITS.map((u, idx) => ({
    id: `ea-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `ea-diag-0${idx + 1}-${['individual-tax-flow', 'entity-basis-comparison', 'specialized-tax-controls', 'circular230-audit-collections'][idx]}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 'ea-ladder-foundation',
      title: 'Ladder 1: Filing Status, Schedule C/SE, Retirement Basics & Circular 230 Core (50 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 50).map((it) => it.id),
    },
    {
      id: 'ea-ladder-applied',
      title: 'Ladder 2: QBI/NIIT, Partner & S-Corp Basis, Passive Phaseouts & Audits/Appeals (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 'ea-ladder-mastery',
      title: 'Ladder 3: §1031 Boot, BIG Tax, DNI/DSUE, TFRP §6672, CDP & Penalty Mastery (45 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard' || it.difficulty === 'medium').slice(0, 45).map((it) => it.id),
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    for (const u of IRS_EA_UNITS) {
      const uItems = items.filter((it) => it.domainId === u.id);
      formItems.push(...uItems.slice(fIdx * 25, fIdx * 25 + 25));
    }
    return {
      id: `ea-form-${fIdx + 1}`,
      title: `IRS Enrolled Agent (SEE Parts 1–3) Timed Form ${fIdx + 1} (100 Items · 210 Min)`,
      timeLimitMinutes: 210,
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

module.exports = { buildIrsEaStudyLayers };
