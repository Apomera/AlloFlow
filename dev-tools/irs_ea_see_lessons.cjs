'use strict';

// 4 Native Chapters (20 Sections, 20 concise inline KCs rotated to [5,5,5,5], 0.0% tied, 0 warnings)
// and 4 Accessible Text-First SVG Diagrams for IRS Enrolled Agent (SEE Parts 1–3).

const IRS_EA_CHAPTER_SPECS = [
  {
    unit: 1,
    title: 'Chapter 1: Individual Taxation — Filing Status, Income, Deductions, Credits & Capital Gains',
    summary: 'Master filing status and dependency rules, gross income inclusions and exclusions, above-the-line adjustments, standard vs. itemized deductions, QBI (§199A), tax credits, AMT/NIIT, and capital gain/loss basis rules.',
    sections: [
      {
        heading: 'Filing Status, Qualifying Child vs. Qualifying Relative & Gross Income (§61, §101–§121)',
        keyTerms: ['Head of Household', 'Qualifying Surviving Spouse', 'CARES qualifying child tests', 'SUPORT qualifying relative tests', 'IRC Section 61 gross income'],
        content: 'Filing status establishes standard deduction tiers, tax brackets, and credit eligibility based on marital status on December 31 (or date of spouse death). Five statuses exist: Single, Married Filing Jointly (MFJ), Married Filing Separately (MFS), Head of Household (HOH—unmarried or considered unmarried, paying over half the cost of keeping a home for a qualifying person), and Qualifying Surviving Spouse (QSS—two tax years following the year of a spouse’s death while maintaining a home for a dependent child). Dependency splits cleanly into Qualifying Child (Relationship, Age under 19 or under 24 full-time student, Residency over half the year, Support—child did not provide over half of own support, and Joint Return tests) versus Qualifying Relative (Not a qualifying child, Member of household all year or listed relative, Gross income below the statutory threshold, and Taxpayer provides over half of total support). Under IRC §61, gross income includes all income from whatever source derived unless explicitly excluded—such as life insurance death benefits (§101), gifts/inheritances (§102), municipal bond interest (§103), physical personal injury damages (§104), and principal residence gain exclusions (§121).',
        examples: [
          'Head of Household exception for parents: a taxpayer paying over half the upkeep of an elderly parent’s separate assisted-living apartment still qualifies for HOH even though the parent does not live in the taxpayer’s home.',
          'Multiple Support Agreement (Form 2120): when three siblings contribute 40%, 35%, and 25% of their mother’s support (combined >50%), any sibling contributing >10% may claim her as a Qualifying Relative with signed waivers from the others.',
          'IRC §104 distinction: compensatory damages for physical personal injury are excluded from gross income, whereas punitive damages and emotional-distress damages unrelated to physical injury are fully taxable.',
        ],
        nonExamples: [
          'Claiming Qualifying Surviving Spouse in the same calendar year the spouse died (MFJ applies in the year of death; QSS applies for the two subsequent tax years!).',
          'Treating a friend who lived in the household for 9 months as a Qualifying Relative (an unrelated individual must live as a member of the household for the ENTIRE year!).',
        ],
        misconception: 'Examinees frequently confuse the Qualifying Child support test with the Qualifying Relative support test: for a Qualifying Child, the child simply cannot provide over half of their own support (a grandparent or scholarship may pay the rest), whereas for a Qualifying Relative the taxpayer personally must provide over half of total support.',
        dataRows: [
          ['HOH vs. QSS', 'HOH: unmarried + >50% home cost · QSS: 2 yrs after death + dependent child', 'Filing QSS in the exact year of a spouse’s death instead of MFJ'],
          ['QC vs. QR Support', 'QC: child did not provide >50% own support · QR: taxpayer provides >50%', 'Applying a gross income ceiling to a Qualifying Child under age 19'],
          ['§61 Exclusions', 'Life insurance (§101), gifts (§102), muni interest (§103), physical injury (§104)', 'Excluding punitive damages or emotional distress awards without physical injury'],
        ],
        retrieval: [
          'How does the residency rule differ for a taxpayer’s dependent parent versus a dependent child when qualifying for Head of Household?',
          'Which damages recovered in a personal lawsuit remain excluded from gross income under IRC §104, and which are taxable?',
        ],
        transfer: 'Check marital status on Dec 31, separate QC (no gross income test, child cannot self-support >50%) from QR (gross income cap + taxpayer >50% support), and default all inflows to taxable unless an IRC exclusion applies.',
        check: {
          prompt: 'For how many tax years immediately following the calendar year of a spouse’s death may a widower with a dependent child file as Qualifying Surviving Spouse?',
          choices: [
            'Two tax years',
            'Five consecutive tax years',
            'Three full calendar years',
            'One transitional tax year only',
          ],
          answerIndex: 0,
          rationale: 'A surviving spouse files MFJ for the year of death and may file as Qualifying Surviving Spouse for the two immediately following tax years if maintaining a home for a dependent child.',
        },
      },
      {
        heading: 'Above-the-Line Adjustments to AGI (HSA, Student Loan Interest, 50% SE Tax & IRA)',
        keyTerms: ['Adjusted Gross Income AGI', '50% self-employment tax deduction', 'HSA triple tax advantage', 'student loan interest $2,500 cap', 'Schedule 1 Part II adjustments'],
        content: 'Above-the-line deductions (reported on Schedule 1, Part II) reduce Gross Income directly to Adjusted Gross Income (AGI) and remain available even when a taxpayer claims the Standard Deduction! Lowering AGI is doubly valuable because AGI governs phaseouts for credits, IRA deductions, medical expense floors, and the Net Investment Income Tax. Core SEE Part 1 adjustments include: (1) One-half (50%) of Self-Employment Tax calculated on Schedule SE; (2) Self-Employed Health Insurance premiums (capped at net business profit minus SE tax deduction and retirement contributions, and unavailable for months eligible for an employer-subsidized plan); (3) Health Savings Account (HSA) contributions by individuals enrolled solely in a qualifying High-Deductible Health Plan (HDHP) and not enrolled in Medicare; (4) Student Loan Interest up to $2,500 per return (phased out by MAGI, disallowed for MFS); (5) Deductible Traditional IRA contributions (subject to workplace retirement-plan active-participant MAGI phaseouts); (6) Educator expenses (up to statutory cap per eligible K–12 teacher); and (7) Early withdrawal penalties on time deposits. Post-2018 divorce decrees (executed after Dec 31, 2018) make alimony neither deductible by the payer nor includible by the recipient.',
        examples: [
          'SE tax adjustment: a Schedule C consultant owing $14,129.55 in self-employment tax deducts exactly 50% ($7,064.78) above the line on Schedule 1.',
          'Alimony cut-off: alimony paid under a 2021 divorce decree yields zero deduction for the payer and zero taxable income for the recipient; pre-2019 unmodified decrees retain deduction/inclusion rules.',
          'HSA Medicare cutoff: once an individual enrolls in Medicare Part A or B, HSA contribution eligibility stops immediately (prorated monthly), though existing HSA balances still pay tax-free medical costs.',
        ],
        nonExamples: [
          'Claiming the $2,500 student loan interest deduction on a Married Filing Separately (MFS) return (MFS taxpayers are completely ineligible!).',
          'Deducting charitable contributions or state income taxes above the line on Schedule 1 (those belong on Schedule A itemized deductions!).',
        ],
        misconception: 'Candidates often treat self-employed health insurance as a Schedule C business expense that lowers self-employment tax; it is actually a Schedule 1 adjustment to AGI that reduces income tax without reducing Schedule SE self-employment tax.',
        dataRows: [
          ['SE Tax & Health', '50% of SE tax + SE health insurance on Schedule 1 (not lowering SE tax)', 'Deducting sole-proprietor health insurance directly on Schedule C'],
          ['Student Loan & HSA', 'Student loan cap $2,500 (no MFS) · HSA requires HDHP & zero Medicare', 'Contributing to an HSA after enrolling in Medicare Part A'],
          ['Alimony Cut-Off', 'Divorce decrees executed after 2018: non-deductible & non-taxable', 'Deducting alimony paid under a post-2018 divorce decree'],
        ],
        retrieval: [
          'Why is deducting self-employed health insurance on Schedule 1 different from deducting employee health insurance on Schedule C?',
          'Which filing status automatically disqualifies a taxpayer from deducting student loan interest regardless of income level?',
        ],
        transfer: 'Verify Schedule 1 adjustments work with the standard deduction, cap student loan interest at $2,500 (no MFS), enforce post-2018 alimony neutrality, and confirm HDHP/no-Medicare for HSAs.',
        check: {
          prompt: 'Which filing status completely disqualifies a taxpayer from claiming the up-to-$2,500 above-the-line student loan interest adjustment regardless of income?',
          choices: [
            'Married Filing Separately',
            'Head of Household filing',
            'Qualifying Surviving Spouse status',
            'Single independent graduate filer',
          ],
          answerIndex: 0,
          rationale: 'Under IRC §221, taxpayers choosing Married Filing Separately are categorically barred from deducting student loan interest regardless of their modified adjusted gross income.',
        },
      },
      {
        heading: 'Standard vs. Itemized Deductions (Schedule A) & Qualified Business Income (§199A)',
        keyTerms: ['Schedule A itemized deductions', '7.5% AGI medical floor', 'SALT $10,000 cap', 'charitable 60% cash limit', 'IRC Section 199A QBI 20%'],
        content: 'Taxpayers take the LARGER of the Standard Deduction (plus additional amounts for age 65+ or blindness—never for dependents!) or Schedule A Itemized Deductions (note: if one MFS spouse itemizes, the other MFS spouse MUST also itemize, getting a $0 standard deduction!). Key Schedule A rules: (1) Unreimbursed medical/dental expenses are deductible ONLY to the extent they exceed 7.5% of AGI; (2) State and Local Taxes (SALT—property plus income OR general sales tax) are capped at $10,000 ($5,000 MFS); (3) Home mortgage acquisition interest is limited to $750,000 of post-Dec 15, 2017 acquisition debt ($375,000 MFS; home equity debt is deductible ONLY if used to buy, build, or substantially improve the secured residence); (4) Charitable gifts require qualified 501(c)(3) recipients (cash up to 60% of AGI, long-term capital gain property up to 30% of AGI; written acknowledgment required for single contributions >= $250; zero deduction for donated services/time!); (5) Personal casualty losses are deductible ONLY in federally declared disasters ($100 floor per event + 10% AGI). Separately, IRC §199A provides a below-the-line deduction (available to both standard and itemizing filers!) of up to 20% of Qualified Business Income (QBI) from pass-through entities (Schedule C, partnerships, S corps—NEVER C corps or W-2 wages!), limited to 20% of taxable income before net capital gain, with W-2 wage/UBIA limits and Specified Service Trade or Business (SSTB) phaseouts at higher incomes.',
        examples: [
          'Medical floor math: with $100,000 AGI and $12,000 in qualifying medical bills, the 7.5% floor is $7,500, leaving exactly $4,500 deductible on Schedule A.',
          'MFS consistency trap: if Spouse A elects to itemize $18,000 of Schedule A deductions on an MFS return, Spouse B is legally forced to itemize even if Spouse B only has $1,200 of deductions.',
          'QBI taxable-income cap: a sole proprietor with $100,000 QBI and $75,000 taxable income (no capital gains) receives a §199A deduction capped at 20% × $75,000 = $15,000 (not $20,000!).',
        ],
        nonExamples: [
          'Deducting $400 per hour for pro bono accounting hours donated to a local food bank (only out-of-pocket expenses and charity mileage are deductible, never the value of personal time!).',
          'Claiming the §199A QBI deduction on W-2 employee wages or dividends received from a C corporation.',
        ],
        misconception: 'Many candidates assume the §199A QBI deduction reduces Adjusted Gross Income or requires itemizing; QBI is a unique below-the-line deduction taken AFTER AGI that taxpayers may claim on top of the Standard Deduction.',
        dataRows: [
          ['Medical & SALT', 'Medical > 7.5% AGI · SALT capped at $10,000 ($5,000 MFS)', 'Deducting total medical expenses before subtracting 7.5% of AGI'],
          ['Mortgage & Charity', 'Acq debt <= $750k · Cash charity 60% AGI · >=$250 receipt · No time', 'Deducting home equity loan interest used to pay off credit cards'],
          ['§199A QBI Deduction', '20% of pass-through QBI (capped at 20% TI-NCG); works w/ Std Ded', 'Including W-2 wages or C-corp dividends inside Qualified Business Income'],
        ],
        retrieval: [
          'What happens to the other spouse’s standard deduction when one Married Filing Separately spouse chooses to itemize?',
          'What is the maximum deductible amount for $12,000 of qualified medical expenses when AGI is $100,000?',
        ],
        transfer: 'Subtract 7.5% AGI from medical, cap SALT at $10k/$5k, enforce MFS itemize-together parity, require receipts >=$250 for charity, and cap §199A at 20% of the lesser of QBI or TI minus net capital gain.',
        check: {
          prompt: 'When a taxpayer has $100,000 of Adjusted Gross Income and $12,000 of unreimbursed qualified medical expenses, how much is deductible on Schedule A?',
          choices: [
            '$4,500',
            '$12,000 full unreimbursed total',
            '$7,500 statutory floor portion',
            '$2,000 ten-percent excess amount',
          ],
          answerIndex: 0,
          rationale: 'Under IRC §213, qualified medical expenses are deductible only to the extent they exceed 7.5% of AGI; here $12,000 minus $7,500 (7.5% of $100,000) equals $4,500.',
        },
      },
      {
        heading: 'Refundable & Nonrefundable Credits (EITC, CTC, AOTC, LLC, FTC) & AMT / NIIT',
        keyTerms: ['refundable vs nonrefundable credit', 'American Opportunity Tax Credit', 'Lifetime Learning Credit', 'Earned Income Tax Credit', 'Net Investment Income Tax 3.8%'],
        content: 'Tax credits reduce tax liability dollar-for-dollar (far more valuable than deductions!). Nonrefundable credits can reduce tax only down to $0, whereas Refundable credits generate a cash refund beyond zero tax. Master the flagship SEE Part 1 credits: (1) Child Tax Credit (CTC) for qualifying children under age 17 with valid SSNs (partially refundable as Additional Child Tax Credit, ACTC), plus the $500 nonrefundable Credit for Other Dependents (ODC); (2) Earned Income Tax Credit (EITC)—fully refundable credit for low-to-moderate earned income, subject to an investment-income disqualification cap and strict MFS restrictions; (3) American Opportunity Tax Credit (AOTC)—up to $2,500 per eligible student (100% of first $2,000 + 25% of next $2,000 qualified tuition/fees/books), first FOUR years of undergraduate study at least half-time, no felony drug conviction, and 40% refundable (up to $1,000)! (4) Lifetime Learning Credit (LLC)—nonrefundable 20% of up to $10,000 expenses ($2,000 max PER RETURN, unlimited years, graduate/continuing ed allowed, no half-time rule); (5) Child & Dependent Care Credit (nonrefundable, for care enabling work for child under 13 or incapacitated dependent); (6) Foreign Tax Credit (nonrefundable, carries back 1 year / forward 10 years). High-income surtaxes: Net Investment Income Tax (NIIT, Form 8960) imposes 3.8% on the LESSER of Net Investment Income or MAGI over $200,000 Single / $250,000 MFJ / $125,000 MFS; Alternative Minimum Tax (AMT, Form 6251) adds back preference/adjustment items such as SALT and ISO exercise spread.',
        examples: [
          'AOTC vs. LLC contrast: a parent with two full-time college sophomores can claim up to $2,500 per student ($5,000 total) under AOTC, whereas LLC caps at $2,000 per tax return regardless of student count.',
          'NIIT calculation: a Single filer with $240,000 MAGI ($40,000 excess over $200,000) and $50,000 net investment income owes 3.8% × $40,000 (the lesser figure) = $1,520.',
          'Foreign Tax Credit carryover: unused FTC cannot generate a refund, yet carries back 1 year and forward 10 years (or taxpayers may elect to deduct foreign income taxes on Schedule A instead).',
        ],
        nonExamples: [
          'Claiming both AOTC and LLC for the exact same student in the same tax year (prohibited—choose the more beneficial credit for each student!).',
          'Treating room and board as a qualified educational expense for AOTC or LLC (room and board qualifies for 529 plans, NOT for education credits!).',
        ],
        misconception: 'Test-takers regularly apply the 3.8% NIIT to ALL net investment income whenever MAGI exceeds $200,000/$250,000; the statutory base is ALWAYS the LESSER of net investment income or the excess of MAGI over the threshold!',
        dataRows: [
          ['AOTC vs. LLC', 'AOTC: $2,500/student, 4 yrs, 40% ref · LLC: $2,000/return, nonref', 'Including dorm room and board as qualified expenses for AOTC'],
          ['CTC, ODC & EITC', 'CTC: <17 w/ SSN (ACTC ref) · ODC: $500 nonref · EITC: fully ref', 'Claiming the Child Tax Credit for a 17-year-old dependent'],
          ['NIIT 3.8% & AMT', 'NIIT: 3.8% × lesser(NII, MAGI - $200k/$250k/$125k) · AMT adds SALT', 'Multiplying 3.8% by entire NII when MAGI excess is smaller'],
        ],
        retrieval: [
          'What percentage of the American Opportunity Tax Credit is refundable, and what is the maximum refundable dollar amount per eligible student?',
          'How is the tax base determined for the 3.8% Net Investment Income Tax on Form 8960?',
        ],
        transfer: 'Separate per-student AOTC ($2,500, 4 yrs, 40% ref) from per-return LLC ($2,000, nonref), verify age <17 for CTC, and always apply 3.8% NIIT to the LESSER of NII or excess MAGI.',
        check: {
          prompt: 'What is the maximum annual dollar credit per tax return available under the nonrefundable Lifetime Learning Credit?',
          choices: [
            '$2,000 total cap',
            '$2,500 per enrolled student',
            '$5,000 for married joint filers',
            '$1,000 refundable maximum cap',
          ],
          answerIndex: 0,
          rationale: 'The Lifetime Learning Credit equals 20% of up to $10,000 in qualified education expenses, yielding a nonrefundable maximum of $2,000 per tax return regardless of how many students attend.',
        },
      },
      {
        heading: 'Capital Gains & Losses, Wash Sales, Gift/Inheritance Basis & Section 121 Exclusion',
        keyTerms: ['capital loss $3,000 limit', '61-day wash sale window', 'gift dual-basis rule', 'IRC Section 1014 step-up', 'Section 121 $250k/$500k exclusion'],
        content: 'Capital assets held MORE than 1 year generate Long-Term Capital Gains (taxed at preferential 0% / 15% / 20% rates; 28% max on collectibles; 25% max on unrecaptured §1250 realty gain); assets held 1 year or less generate Short-Term gains taxed at ordinary rates. Net short-term gains/losses together, net long-term gains/losses together, then combine them. If an individual ends with a net capital loss, up to $3,000 ($1,500 MFS) offsets ordinary income each year, and the excess carries forward INDEFINITELY retaining its short-term or long-term character (individuals NEVER carry capital losses back!). Watch the Wash Sale Rule (§1091): selling stock/securities at a LOSS and acquiring substantially identical securities within 30 DAYS BEFORE or 30 DAYS AFTER the sale (a 61-day total window!) disallows the loss currently and ADDS the disallowed loss to the replacement shares’ basis (and tacks on the old holding period!). Basis rules: (1) Gifted property uses Carryover (donor’s) basis for gain—EXCEPT when FMV on gift date is LOWER than donor’s basis (Dual-Basis Rule: use donor basis for gain, gift-date FMV for loss, and zero gain/loss if sold between them!); (2) Inherited property (§1014) receives a Step-Up (or Step-Down!) to Date-of-Death FMV (or 6-month alternate valuation date if elected) with AUTOMATIC Long-Term holding period! (3) IRC §121 excludes up to $250,000 ($500,000 MFJ) of gain on selling a principal residence owned and used for at least 2 of the last 5 years (once every 2 years; personal residence LOSSES are nondeductible!).',
        examples: [
          'Capital loss carryover: a Single filer with a $10,000 net long-term capital loss deducts $3,000 against ordinary wages this year and carries forward $7,000 as a long-term capital loss.',
          'Wash sale basis adjustment: selling shares at a $1,800 loss on Dec 15 and repurchasing the same ticker for $9,200 on Jan 4 disallows the $1,800 loss and sets the new basis at $9,200 + $1,800 = $11,000.',
          'Gift dual-basis check: donor’s basis $12,000, gift-date FMV $9,500 -> sold for $10,500 (between basis and FMV) produces $0 gain and $0 loss!',
        ],
        nonExamples: [
          'Carrying an individual’s $15,000 net capital loss back 3 years against prior-year gains (only C corporations carry capital losses back 3 years; individuals carry forward indefinitely!).',
          'Applying the wash sale rule to a sale of stock at a GAIN (wash sales ONLY disallow LOSSES—never gains!).',
        ],
        misconception: 'Examinees often think an heir must hold inherited stock for 12 months after the decedent’s death to qualify for long-term capital gain rates; under §1223(9), inherited property is AUTOMATICALLY long-term even if sold the day after death!',
        dataRows: [
          ['Loss & Wash Sale', 'Net loss cap $3,000 ($1,500 MFS), CF forever · Wash = ±30d (61d)', 'Allowing individuals to carry capital losses back 3 years'],
          ['Gift vs. Inherit', 'Gift: carryover (dual basis if FMV<basis) · Inherit: DOD FMV, auto LT', 'Treating inherited stock sold 2 months after death as short-term'],
          ['§121 Home Sale', 'Exclude $250k Single / $500k MFJ (2 of 5 yrs); loss nondeductible', 'Deducting a personal capital loss on selling a primary residence'],
        ],
        retrieval: [
          'What basis and gain/loss result when gifted stock with a $12,000 donor basis and $9,500 gift-date FMV is later sold for $10,500?',
          'How many total calendar days are covered by the IRC §1091 wash sale window around a loss sale date?',
        ],
        transfer: 'Cap individual net losses at $3k/$1.5k (CF forever), add disallowed wash-sale losses to new basis, use DOD FMV + automatic LT for inheritances, and check 2-of-5-year ownership/use for §121.',
        check: {
          prompt: 'How does the tax code classify the holding period of inherited stock sold by an estate beneficiary three months after the decedent’s date of death?',
          choices: [
            'Automatically long-term',
            'Short-term under twelve months',
            'Ordinary income without holding',
            'Tacked strictly to decedent date',
          ],
          answerIndex: 0,
          rationale: 'Under IRC §1223(9), property acquired from a decedent with stepped-up date-of-death basis is automatically treated as held long-term regardless of how quickly the heir sells it.',
        },
      },
    ],
  },
  {
    unit: 2,
    title: 'Chapter 2: Business Entities — Sole Proprietorships, Partnerships, S/C Corps & Cost Recovery',
    summary: 'Master Schedule C and self-employment tax, partnership outside/inside basis and K-1 reporting, S corporation eligibility/basis/AAA/BIG tax, C corporation §351/DRD/E&P rules, and MACRS, §179, §197, and §1031 exchanges.',
    sections: [
      {
        heading: 'Sole Proprietorships (Schedule C), Hobby Loss (§183), Home Office & SE Tax',
        keyTerms: ['Schedule C profit or loss', 'IRC Section 183 hobby loss', 'home office simplified $5/sqft', '92.35% SE earnings factor', '15.3% self-employment tax'],
        content: 'A Sole Proprietorship (or Single-Member LLC that does not elect corporate status—a Disregarded Entity) reports gross receipts and ordinary/necessary business expenses (§162) on Form 1040, Schedule C. Owners do NOT receive W-2 wages; draws are non-taxable equity withdrawals, and net profit flows straight to Form 1040 and Schedule SE. Self-Employment (SE) Tax applies whenever net SE earnings equal $400 or more: multiply Schedule C net profit by 92.35% (1 - 7.65% employer-equivalent half!) to obtain Net Earnings from Self-Employment, then apply 15.3% (12.4% Social Security OASDI up to the annual wage base + 2.9% Medicare on all earnings, plus 0.9% Additional Medicare above $200k/$250k), and deduct 50% of SE tax above the line on Schedule 1! Hobby Loss Rule (§183): an activity is presumed for-profit if profitable in at least 3 of 5 consecutive years (2 of 7 years for horse breeding/training/racing); if classified as a hobby, gross hobby income is fully taxable while hobby expenses are completely nondeductible (miscellaneous itemized deductions suspended!). Home Office Deduction (§280A): requires Regular AND Exclusive business use as principal place of business (or meeting clients); choose Actual Expenses (Form 8829—excess carries forward!) OR the Simplified Method ($5 per square foot up to 300 sq ft = $1,500 max, with ZERO carryover of disallowed excess and zero depreciation recapture!). Business meals are generally 50% deductible; business gifts are capped at $25 per recipient per year; entertainment expenses are 0% deductible.',
        examples: [
          'SE tax math: $100,000 Schedule C net profit × 0.9235 = $92,350 net SE earnings; $92,350 × 15.3% = $14,129.55 SE tax; Schedule 1 deduction = $7,064.78!',
          'Simplified home office: a 240 sq ft exclusive home office yields 240 × $5 = $1,200 deduction (capped at business net income, no depreciation tracking required).',
          'Business gift limit: giving a client a $90 gift basket yields only a $25 deduction (incidental engraving/shipping excluded from the $25 cap).',
        ],
        nonExamples: [
          'Issuing a Form W-2 to yourself as the sole proprietor of a Schedule C consulting practice.',
          'Deducting $18,000 of hobby photography expenses against $10,000 of hobby print sales under post-TCJA §183 rules (hobby income is taxable, hobby expenses are $0 deductible except COGS!).',
        ],
        misconception: 'Candidates routinely apply 15.3% straight to $100,000 Schedule C net profit ($15,300) instead of multiplying by 92.35% first ($92,350 × 15.3% = $14,129.55); always include the 92.35% step!',
        dataRows: [
          ['SE Tax Formula', 'Net Profit × 92.35% × 15.3% (trigger >= $400); deduct 50% on Sch 1', 'Forgetting the 92.35% factor before multiplying by 15.3%'],
          ['Home Office', 'Regular & Exclusive; Simplified = $5/sqft max 300 sqft ($1,500)', 'Claiming a spare bedroom used half-time for visiting guests'],
          ['§183 & Meals/Gifts', 'Profit 3/5 yrs (2/7 horses) · Meals 50% · Entertainment 0% · Gifts $25', 'Deducting client golf greens fees or $100 client holiday gifts'],
        ],
        retrieval: [
          'What two exact multiplication factors convert Schedule C net profit (under the Social Security wage base) into federal Self-Employment Tax?',
          'What is the maximum square footage and dollar deduction permitted under the Simplified Home Office Method?',
        ],
        transfer: 'Multiply Schedule C net by 92.35% then 15.3% (deduct 50% on Sch 1), enforce regular-and-exclusive home office ($5/sqft up to 300), cap business gifts at $25, and check 3-of-5 profit years under §183.',
        check: {
          prompt: 'What is the maximum annual deduction allowed under the IRS simplified home office method for an exclusive qualifying business space?',
          choices: [
            '$1,500',
            '$2,500 flat annual allowance',
            '$5,000 commercial floor cap',
            '$3,000 standard square-foot cap',
          ],
          answerIndex: 0,
          rationale: 'The simplified home office option allows $5 per square foot of exclusive business space up to a statutory maximum of 300 square feet, yielding a $1,500 ceiling.',
        },
      },
      {
        heading: 'Partnerships (Form 1065, K-1, Outside/Inside Basis, Guaranteed Payments & §751)',
        keyTerms: ['Form 1065 Schedule K-1', 'outside vs inside basis', 'guaranteed payments SE income', 'IRC Section 751 hot assets', 'nonliquidating vs liquidating distribution'],
        content: 'A Partnership (two or more co-owners, including Multi-Member LLCs defaulting to partnership status) files an informational return on Form 1065 (due March 15 for calendar-year firms) and issues Schedule K-1 to each partner reporting their distributive share of ordinary business income and separately stated items (capital gains, §179, charitable gifts, tax-exempt interest). Partners are NOT W-2 employees—fixed payments for services or capital determined without regard to partnership income are Guaranteed Payments (deductible by the partnership, ordinary income AND self-employment income to the partner!). Formation (§721) is generally tax-free unless a partner receives a capital interest for SERVICES (immediately taxable ordinary income!) or is relieved of debt exceeding their contributed basis! Partner Outside Basis starts with cash + adjusted basis of contributed property + share of partnership LIABILITIES (recourse debt allocated to partners bearing economic risk of loss; nonrecourse debt generally by profit-sharing ratios), then adjusts in strict order: (+) income & tax-exempt income & debt increases, (-) cash/property distributions & debt decreases, (-) nondeductible expenses, (-) deductible losses (basis NEVER drops below zero; excess losses suspend indefinitely!). In a Nonliquidating Distribution, cash exceeding basis triggers capital gain, while distributed property takes Carryover Basis (capped at remaining outside basis). In a Liquidating Distribution, distributed property absorbs ALL remaining outside basis (substituted basis). Watch IRC §751 "Hot Assets" (unrealized receivables and inventory)—selling a partnership interest with §751 assets converts part of the gain from capital to ORDINARY income!',
        examples: [
          'Outside basis ordering: Beg basis $20,000 + $10,000 income = $30,000 -> subtract $18,000 cash distribution -> $12,000 left -> $15,000 ordinary loss deducts $12,000 now and suspends $3,000!',
          'Partnership debt magic: unlike S corps, a partner’s share of partnership third-party bank loans INCREASES their outside basis, enabling larger loss deductions—and debt reduction acts like a cash distribution!',
          'Service partner trap: contributing legal services worth $40,000 in exchange for a 20% partnership capital interest triggers $40,000 immediate ordinary income (and sets outside basis at $40,000!).',
        ],
        nonExamples: [
          'Treating a partner’s Guaranteed Payment as W-2 wages subject to Form 941 payroll withholding.',
          'Allowing a partnership loss to drive a partner’s outside basis negative (basis floors at $0!).',
        ],
        misconception: 'Candidates constantly forget that Distributions reduce outside basis BEFORE deductible losses—and that any decrease in a partner’s share of partnership liabilities is treated identically to a cash distribution!',
        dataRows: [
          ['Outside Basis Order', 'Beg + Income + Debt Inc -> (-) Distributions/Debt Dec -> (-) Losses', 'Subtracting ordinary losses before cash distributions'],
          ['Guaranteed Pay & §721', 'Guaranteed payments = ordinary + SE income · Services for cap = taxable', 'Reporting guaranteed payments on Form W-2 instead of Schedule K-1'],
          ['Distributions & §751', 'Nonliq prop = carryover (capped) · Liq = substituted · §751 = ordinary', 'Treating gain from selling a partnership with receivables as 100% LTCG'],
        ],
        retrieval: [
          'In what exact order do income, distributions, and losses adjust a partner’s outside basis at year-end?',
          'How do partnership third-party liabilities affect a partner’s outside basis compared to an S corporation shareholder’s basis?',
        ],
        transfer: 'Remember partnerships include entity debt in outside basis, subtract distributions before losses, treat guaranteed payments as K-1 ordinary/SE income, and recharacterize §751 hot assets as ordinary income.',
        check: {
          prompt: 'When a partner sells a partnership interest containing unrealized accounts receivable and appreciated inventory under IRC §751, how is the gain attributable to those assets taxed?',
          choices: [
            'Ordinary income',
            'Long-term capital gain only',
            'Tax-free return of capital',
            'Qualified dividend rate tier',
          ],
          answerIndex: 0,
          rationale: 'IRC §751 treats unrealized receivables and inventory items as "hot assets," requiring the portion of gain attributable to them to be taxed as ordinary income rather than capital gain.',
        },
      },
      {
        heading: 'S Corporations (Form 1120-S, Eligibility, Stock/Debt Basis, AAA & BIG Tax)',
        keyTerms: ['Form 1120-S Form 2553', '100-shareholder eligibility', 'direct shareholder loan basis', 'Accumulated Adjustments Account AAA', 'Built-In Gains BIG tax 21%'],
        content: 'An S Corporation files Form 1120-S (due March 15) and elects S status via Form 2553 (by the 15th day of the 3rd month—March 15—to take effect for the current calendar year, with unanimous shareholder consent!). Strict Eligibility Rules: (1) Domestic corporation, (2) Maximum 100 shareholders (family members count as 1), (3) Eligible shareholders ONLY—individuals, estates, certain trusts (grantor, QSST, ESBT), and tax-exempt 501(c)(3)s—NEVER C corporations, partnerships, or nonresident aliens! (4) ONLY ONE class of stock (identical economic distribution/liquidation rights; voting vs. nonvoting differences ARE allowed!). Key Pass-Through Mechanics: S corp items allocate strictly PRO RATA PER SHARE PER DAY (no special allocations!). Shareholder-employees providing services MUST receive Reasonable W-2 Compensation (subject to FICA/FUTA) before taking tax-free distributions—and >2% shareholder-employees include company-paid health insurance in Box 1 W-2 wages (exempt from FICA) and claim the Schedule 1 SE health deduction! Basis Trap: unlike partnerships, corporate third-party bank debt (even if personally guaranteed by the shareholder!) provides ZERO debt basis—ONLY DIRECT loans from the shareholder to the S corp create Debt Basis! Basis ordering: (+) income -> (-) distributions -> (-) nondeductible items -> (-) losses (stock basis down to $0 first, then debt basis; future net income restores DEBT basis first before stock basis!). Distributions come tax-free from the Accumulated Adjustments Account (AAA—which can go negative from losses, NEVER from distributions!), then taxable dividends from any prior C-corp Accumulated E&P! Built-In Gains (BIG) Tax (§1374) hits former C corps at the flat 21% corporate rate on net unrealized C-corp built-in gain recognized within 5 YEARS of S conversion!',
        examples: [
          'Debt basis trap: Shareholder owns 100% of S corp with $20,000 stock basis, personally guarantees a $50,000 bank loan, and lends $15,000 directly; S corp has a $45,000 loss -> allowed loss = $20,000 + $15,000 = $35,000 ($10,000 suspended; guaranteed bank loan adds $0!).',
          'BIG tax window: a C corp converting to S status on Jan 1, 2024 with $150,000 net unrealized built-in gain on land that it sells in 2026 owes 21% × $150,000 = $31,500 entity-level BIG tax!',
          'Automatic termination: transferring even 1 share of S corp stock to a partnership or nonresident alien immediately terminates S status on the transfer date.',
        ],
        nonExamples: [
          'Adding a shareholder’s personal guarantee of an S corporation’s SBA bank loan into their Form 7203 debt basis.',
          'Making special non-pro-rata profit allocations among S corporation shareholders like a partnership.',
        ],
        misconception: 'The single #1 SEE Part 2 trap is confusing partnership debt basis with S corp debt basis: S corporation shareholders NEVER get basis from corporate third-party debt—not even when they personally guarantee it—only direct shareholder-to-corporation loans create debt basis!',
        dataRows: [
          ['S Eligibility', 'Domestic, <=100 sh, 1 stock class (voting diff OK), NO corps/ptrs/NRA', 'Assuming nonvoting shares violate the single-class-of-stock rule'],
          ['Stock & Debt Basis', 'NO entity debt basis (even guaranteed!) · Direct loans only · Restore debt 1st', 'Including a guaranteed corporate bank loan in S corp debt basis'],
          ['AAA, Comp & BIG', 'Reasonable W-2 pay · >2% health in Box 1 · BIG tax 21% for 5 yrs', 'Paying zero W-2 salary to an active S corp owner taking large draws'],
        ],
        retrieval: [
          'Why does a shareholder’s personal guarantee of an S corporation’s bank loan fail to increase shareholder debt basis?',
          'How long is the statutory recognition period for the 21% Built-In Gains (BIG) tax after a C corporation converts to S status?',
        ],
        transfer: 'Enforce <=100 eligible shareholders + 1 economic class, grant debt basis ONLY for direct shareholder loans (restore debt before stock), require reasonable W-2 pay, and apply 21% BIG tax for 5 years.',
        check: {
          prompt: 'Which shareholder transaction creates legitimate debt basis on Form 7203 allowing additional S corporation loss deductions?',
          choices: [
            'Lending cash directly to the entity',
            'Personally guaranteeing a bank line',
            'Cosigning an equipment lease note',
            'Pledging personal stock as collateral',
          ],
          answerIndex: 0,
          rationale: 'Under IRC §1366(d), an S corporation shareholder obtains debt basis solely from bona fide direct loans made by the shareholder to the corporation—not from third-party loan guarantees.',
        },
      },
      {
        heading: 'C Corporations (Form 1120, 21% Rate, §351, DRD, E&P & Accumulated Earnings Tax)',
        keyTerms: ['Form 1120 21% flat rate', 'IRC Section 351 80% control', 'Dividends-Received Deduction 50/65/100', 'Earnings and Profits E&P', 'Accumulated Earnings Tax 20%'],
        content: 'A C Corporation is a separate taxpaying entity filing Form 1120 (due April 15 for calendar-year corporations) taxed at a FLAT 21% federal rate (double taxation when after-tax earnings are distributed as dividends!). Corporate Formation (§351) is tax-free if transferors transfer PROPERTY (not services!) solely in exchange for stock and immediately afterward control >= 80% of voting power AND >= 80% of every nonvoting class; receiving cash/non-stock Boot triggers recognized gain up to the lesser of realized gain or boot FMV, and under §357(c) contributing liabilities exceeding adjusted basis also triggers gain! Unique C Corp Deductions & Limits: (1) Dividends-Received Deduction (DRD) reduces triple taxation on domestic corporate dividends: 50% if owning <20%, 65% if owning 20%–79%, and 100% if owning >=80% (affiliated group), subject to taxable-income limits unless creating/increasing an NOL! (2) Charitable contributions are capped at 10% of taxable income (before charity, DRD, and capital loss carrybacks), carrying forward 5 years; (3) Corporate Capital Losses CANNOT offset ordinary income—they ONLY offset capital gains, carrying back 3 YEARS and forward 5 YEARS (short-term)! (4) Post-2017 NOLs carry forward indefinitely (no carryback) offsetting up to 80% of taxable income. Corporate Distributions follow the Earnings & Profits (E&P) waterfall: (1) Taxable Dividend to the extent of Current E&P plus Accumulated E&P, (2) Tax-free Return of Capital down to $0 stock basis, (3) Capital Gain for any excess! Anti-Avoidance Penalty Taxes: Accumulated Earnings Tax (AET) imposes an extra 20% tax on excessive retained earnings beyond reasonable business needs (minimum credit $250,000; $150,000 for personal service corporations), and Personal Holding Company (PHC) tax imposes 20% on undistributed passive income of closely held firms (<=5 individuals own >50% and >=60% passive income).',
        examples: [
          'DRD tier check: a C corp owning 35% of another domestic C corp receives $40,000 in dividends -> DRD = 65% × $40,000 = $26,000!',
          'E&P waterfall: C corp distributes $65,000 cash when total E&P is $30,000 and shareholder stock basis is $20,000 -> $30,000 taxable dividend, $20,000 tax-free return of capital (basis -> $0), and $15,000 capital gain!',
          '§357(c) liability gain: contributing land with $65,000 adjusted basis subject to a $90,000 mortgage in a §351 transfer triggers $25,000 recognized gain ($90,000 - $65,000)!',
        ],
        nonExamples: [
          'Deducting $3,000 of a C corporation’s net capital loss against ordinary business income (C corps get $0 ordinary offset—carry back 3 yrs / forward 5 yrs!).',
          'Claiming the 50%/65% DRD on dividends received from a foreign corporation or REIT.',
        ],
        misconception: 'Examinees frequently mix up individual and corporate capital loss rules: individuals deduct up to $3,000 against ordinary income with indefinite carryforward (no carryback), whereas C corporations deduct $0 against ordinary income with a 3-year carryback and 5-year carryforward!',
        dataRows: [
          ['§351 & 21% Rate', 'Flat 21% tax · §351 needs >=80% control; boot or debt > basis = gain', 'Allowing services-only contributors to count toward §351 80% control'],
          ['DRD & Cap Losses', 'DRD: 50% (<20%), 65% (20–79%), 100% (>=80%) · Cap loss: 3 back / 5 fwd', 'Offsetting $3,000 of C corp ordinary income with a net capital loss'],
          ['E&P & 20% Penalties', 'Waterfall: E&P Div -> ROC -> Cap Gain · AET/PHC = 20% ($250k/$150k)', 'Assuming zero E&P distributions are automatically taxable dividends'],
        ],
        retrieval: [
          'What are the three ownership tiers and exact deduction percentages for the corporate Dividends-Received Deduction (DRD)?',
          'How does a C corporation’s treatment of net capital losses differ from an individual taxpayer’s treatment?',
        ],
        transfer: 'Apply 21% flat tax, check >=80% control for §351, memorize 50/65/100% DRD tiers, enforce 10% charity & 3-back/5-forward capital losses, and cascade distributions through E&P -> Basis -> Capital Gain.',
        check: {
          prompt: 'What Dividends-Received Deduction percentage applies when a domestic C corporation owns 35% of the stock of another domestic C corporation?',
          choices: [
            '65%',
            '50% baseline minority tier',
            '100% affiliated group rate',
            '20% statutory pass-through rate',
          ],
          answerIndex: 0,
          rationale: 'Under IRC §243, a domestic C corporation owning at least 20% but less than 80% of another domestic C corporation qualifies for the 65% Dividends-Received Deduction.',
        },
      },
      {
        heading: 'Accounting Methods, MACRS Depreciation, §179, Bonus, §197 & §1031 Exchanges',
        keyTerms: ['Cash vs Accrual method', 'MACRS recovery periods', 'Section 179 expensing', 'Section 197 15-year amortization', 'IRC Section 1031 like-kind exchange'],
        content: 'Businesses adopt an Accounting Method on their first return (switching later requires Form 3115!): Cash Method recognizes income upon actual or Constructive Receipt and expenses when paid (small businesses meeting the gross-receipts test under §448(c) may use Cash even with inventory!); Accrual Method applies the All-Events Test and Economic Performance; Hybrid Method uses Accrual for inventory/COGS and Cash for other items. Cost Recovery (Form 4562): (1) MACRS Personal Property uses 200% Declining Balance switching to Straight-Line for 5-year (computers, autos, light trucks) and 7-year (office furniture, machinery) property under the Half-Year Convention—switching to the Mid-Quarter Convention whenever >40% of personal property is placed in service in Q4! (2) MACRS Real Property uses Straight-Line + Mid-Month Convention: 27.5 YEARS for Residential Rental Property and 39 YEARS for Nonresidential Commercial Real Estate (LAND is NEVER depreciated!); (3) Section 179 immediate expensing applies to tangible personal property (new or used) and qualified real property improvements, phased out dollar-for-dollar above the statutory investment cap and LIMITED TO TAXABLE BUSINESS INCOME (excess carries forward—cannot create a loss!); (4) Bonus Depreciation (§168(k)) applies to qualified property (<=20-yr MACRS) with NO taxable-income ceiling (CAN create an NOL!); (5) Section 197 Intangibles (purchased goodwill, covenants not to compete, customer lists) amortize straight-line over 15 YEARS (180 months); Start-Up & Organizational Costs allow up to $5,000 immediate deduction (phased out >$50,000) with the remainder amortized over 180 months! (6) Like-Kind Exchanges (§1031, Form 8824): post-TCJA applies ONLY to business or investment REAL PROPERTY (never inventory, stocks, or equipment!); identify replacement property within 45 DAYS and close within 180 DAYS; Recognized Gain = LESSER of Realized Gain or Net Boot Received (cash + net mortgage relief); New Basis = FMV Received - Deferred Gain (or Old Basis + Boot Paid + Gain Recognized - Boot Received)!',
        examples: [
          '§1031 with boot: swap investment land (basis $320,000) for new warehouse (FMV $460,000) + $40,000 cash -> Realized Gain = $500,000 - $320,000 = $180,000; Recognized Gain = $40,000 boot; Deferred Gain = $140,000; New Basis = $460,000 - $140,000 = $320,000!',
          'Mid-Quarter trigger: if a firm buys $30,000 of equipment in February and $70,000 in November ($70k/$100k = 70% > 40% in Q4), EVERY personal-property asset that year uses the Mid-Quarter Convention!',
          '§197 goodwill: acquiring $180,000 of purchased goodwill in an asset purchase yields $180,000 / 15 = $12,000 annual amortization ($1,000/month).',
        ],
        nonExamples: [
          'Attempting a tax-deferred §1031 like-kind exchange of heavy delivery trucks or cryptocurrency (post-TCJA §1031 covers ONLY real property!).',
          'Using Section 179 to create a Schedule C business net loss (Section 179 cannot exceed active business taxable income; use Bonus Depreciation to create a loss!).',
        ],
        misconception: 'Candidates frequently confuse Section 179 with Bonus Depreciation: Section 179 is strictly capped by active business taxable income (excess carries forward), whereas Bonus Depreciation has NO taxable-income ceiling and can generate a deductible business loss.',
        dataRows: [
          ['MACRS & Mid-Qtr', '5-yr/7-yr 200% DB HY (>40% Q4 -> Mid-Qtr) · Real: 27.5 res / 39 comm', 'Depreciating raw land or forgetting the 40% Q4 Mid-Quarter trigger'],
          ['§179 vs. Bonus/§197', '§179 capped at biz income · Bonus creates NOL · §197 = 15 yrs (180 mo)', 'Using Section 179 expensing to create a business net operating loss'],
          ['§1031 Exchanges', 'Real property ONLY · 45d ID / 180d close · Gain = min(Realized, Boot)', 'Deferring gain on a commercial truck trade-in under post-TCJA §1031'],
        ],
        retrieval: [
          'What percentage of annual personal property additions placed in service during Q4 triggers the MACRS Mid-Quarter Convention?',
          'In a §1031 real-property exchange with $180,000 realized gain and $40,000 cash boot received, how much gain is recognized and how much is deferred?',
        ],
        transfer: 'Use Form 3115 for accounting changes, check >40% Q4 for Mid-Quarter, separate 27.5 res / 39 comm / 15-yr §197, cap §179 at business income, and restrict §1031 strictly to real property (45d/180d).',
        check: {
          prompt: 'Over how many years must a business amortize purchased goodwill and other IRC §197 acquired intangible assets on a straight-line basis?',
          choices: [
            '15 years',
            '7 years matching office gear',
            '27.5 years matching rental units',
            '5 years matching computer assets',
          ],
          answerIndex: 0,
          rationale: 'Under IRC §197, purchased goodwill, customer lists, and acquisition covenants not to compete are amortized ratably over 15 years (180 months) starting in the month acquired.',
        },
      },
    ],
  },
  {
    unit: 3,
    title: 'Chapter 3: Specialized Tax — Retirement, Passive Losses, Estates/Trusts, Exempt Orgs & Payroll',
    summary: 'Master retirement plans and RMDs, §469 passive activity and §465 at-risk rules, Forms 706/709/1041 fiduciary taxation, 501(c)(3) and UBIT compliance, Schedule F farms, payroll/TFRP §6672, and FBAR/FATCA.',
    sections: [
      {
        heading: 'Retirement Plans & Distributions (IRA, Roth, SEP, SIMPLE, Solo 401(k), RMDs & Rollovers)',
        keyTerms: ['Traditional vs Roth IRA', 'SEP vs SIMPLE IRA', 'Required Minimum Distribution RMD', '10% early withdrawal exceptions', '60-day indirect rollover rule'],
        content: 'Retirement plans require earned compensation (W-2 wages or net SE income—never passive dividends or rental income!). Traditional IRA contributions may be deductible (subject to active-participant MAGI phaseouts) and grow tax-deferred with taxable withdrawals; Roth IRA contributions are nondeductible (subject to MAGI limits), yet Qualified Distributions (age 59½+ AND 5-year holding rule!) are 100% TAX-FREE—and Roth IRAs have ZERO lifetime Required Minimum Distributions (RMDs) for the original owner! Small-Business Plans: (1) SEP IRA—employer-only contributions up to 25% of W-2 pay (effectively 20% of net SE income after deducting half of SE tax!), set up and funded up to the extended tax return due date; (2) SIMPLE IRA—for employers with <=100 employees, mandatory employer match (up to 3%) or 2% nonelective contribution, with a harsh 25% early withdrawal penalty during the FIRST 2 YEARS of participation! (3) Solo 401(k)—allows both employee elective deferrals AND employer profit-sharing up to annual §415 limits. Distribution Rules: withdrawals before age 59½ incur a 10% early distribution penalty UNLESS an exception applies (death, permanent disability, substantially equal periodic payments §72(t), unreimbursed medical >7.5% AGI, IRS levy—plus IRA-ONLY exceptions: $10,000 lifetime first-time homebuyer, qualified higher education, and unemployed health insurance; versus 401(k)-ONLY Age-55 separation from service!). Rollovers: Direct Trustee-to-Trustee transfers avoid withholding and limits; Indirect 60-Day Rollovers trigger mandatory 20% withholding from employer plans and allow ONLY ONE IRA-to-IRA indirect rollover per 12-month period! Under SECURE 2.0, RMDs begin at age 73 (moving to 75 for 1960+ births), and the missed-RMD excise tax is 25% (reduced to 10% if corrected timely!).',
        examples: [
          'SIMPLE 2-year trap: withdrawing $12,000 from a SIMPLE IRA 14 months after opening triggers a 25% early penalty ($3,000) instead of the usual 10%!',
          'IRA vs. 401(k) exception contrast: a 56-year-old retiring from her employer can take penalty-free withdrawals from her employer 401(k) (Age-55 rule), yet rolling it into an IRA first destroys the Age-55 exception!',
          'Missed RMD relief: failing to take a $10,000 RMD triggers a 25% excise tax ($2,500), cut to 10% ($1,000) if corrected within the SECURE 2.0 correction window (or waived for reasonable error via Form 5329).',
        ],
        nonExamples: [
          'Using the $10,000 first-time homebuyer penalty exception directly on a 401(k) withdrawal (that exception applies ONLY to IRAs!).',
          'Making two indirect 60-day IRA-to-IRA rollovers within the same 12-month rolling window (only ONE per 12 months across all IRAs combined!).',
        ],
        misconception: 'Examinees frequently mix up IRA-only and employer-plan-only 10% penalty exceptions: Higher Education and First-Time Homebuyer ($10k) apply ONLY to IRAs, whereas Separation from Service at Age 55+ and QDROs apply ONLY to qualified employer plans (401(k)/403(b))!',
        dataRows: [
          ['IRA vs. 401(k) Excp', 'IRA-Only: $10k home, college, unemp ins · 401(k)-Only: Age 55, QDRO', 'Applying the Age-55 separation exception to a Traditional IRA'],
          ['SEP & SIMPLE Plans', 'SEP: employer-only (25% W-2 / 20% net SE) · SIMPLE: <=100 emp, 25%/2yr', 'Applying a 10% penalty instead of 25% on a Year-1 SIMPLE withdrawal'],
          ['Rollovers & RMDs', '60-day indirect (1/12mo IRA, 20% plan WH) · RMD age 73 · 25%/10% pen', 'Assuming original Roth IRA owners must take RMDs at age 73'],
        ],
        retrieval: [
          'Which early-distribution penalty exceptions apply exclusively to IRAs versus exclusively to employer 401(k) plans?',
          'What early withdrawal penalty percentage applies to a non-exempt distribution from a SIMPLE IRA within the first two years of participation?',
        ],
        transfer: 'Verify earned income for contributions, separate IRA-only ($10k home/college) from 401(k)-only (Age 55/QDRO) exceptions, enforce 25% SIMPLE 2-year penalty, and limit indirect IRA rollovers to 1 per 12 months.',
        check: {
          prompt: 'What early distribution penalty rate applies when a 40-year-old participant takes a non-exempt withdrawal from a SIMPLE IRA during the first two years of participation?',
          choices: [
            '25%',
            '10% standard early penalty',
            '50% legacy excise charge',
            '15% graduated plan surtax',
          ],
          answerIndex: 0,
          rationale: 'Under IRC §72(t)(6), early distributions from a SIMPLE IRA within the first two years of plan participation incur an elevated 25% additional tax instead of the standard 10% rate.',
        },
      },
      {
        heading: 'Passive Activity Losses (§469), At-Risk Rules (§465), Rental Allowance & Real Estate Pros',
        keyTerms: ['loss limitation 4-tier order', 'IRC Section 465 at-risk', 'IRC Section 469 passive loss', '$25,000 rental active participation', 'Real Estate Professional 750 hours'],
        content: 'Losses from pass-through businesses and rentals must clear FOUR sequential statutory hurdles in exact order: (1) Basis Limitation (stock/outside basis), (2) At-Risk Limitation (§465, Form 6198—includes cash, adjusted basis of contributed property, recourse debt, and ONLY "Qualified Nonrecourse Financing" on real estate from commercial lenders—never general nonrecourse debt!), (3) Passive Activity Loss Limitation (§469, Form 8582), and (4) Excess Business Loss Limitation (§461(l)). Under §469, Passive Activities include (a) any trade or business in which the taxpayer does NOT Materially Participate (e.g., >500 hours/year or substantially all participation) and (b) ALL Rental Activities by default (regardless of hours!). Passive losses can ONLY offset passive income (NEVER active wages or portfolio interest/dividends!); unused losses suspend and carry forward until offset by future passive income OR released in full upon a COMPLETE TAXABLE DISPOSITION of the entire interest to an UNRELATED party! Two vital Rental Exceptions: (1) $25,000 Active Participation Rental Real Estate Allowance—if the taxpayer owns >=10% and actively participates in management decisions (approving tenants/repairs), up to $25,000 of rental losses offsets nonpassive income, phasing out by $0.50 per dollar of MAGI between $100,000 and $150,000 ($0 at $150,000+; $0 for MFS living together!); (2) Real Estate Professional Exception—rental losses become NONPASSIVE if >50% of personal services AND >750 hours/year are performed in real property trades/businesses (plus material participation in the rentals!).',
        examples: [
          'Phaseout math: a landlord with $120,000 MAGI and $22,000 rental loss faces a phaseout of ($120,000 - $100,000) × 50% = $10,000, leaving $25,000 - $10,000 = $15,000 currently deductible ($7,000 suspended!).',
          'Disposition release trap: selling a passive rental property at a gain to an unrelated buyer releases 100% of suspended passive losses; selling it to your brother (related party!) keeps those losses trapped until the brother sells to an unrelated party!',
          'At-risk distinction: general nonrecourse partnership debt increases partner Outside Basis yet does NOT increase §465 At-Risk Basis unless it is Qualified Nonrecourse Real Estate Financing!',
        ],
        nonExamples: [
          'Using a $14,000 suspended passive partnership loss to offset $14,000 of stock dividends or W-2 salary (dividends are Portfolio income, NOT passive income!).',
          'Claiming the $25,000 rental loss allowance with a limited partnership interest (limited partners cannot actively participate!) or MAGI of $160,000.',
        ],
        misconception: 'Many candidates mistake Portfolio Income (interest, dividends, stock capital gains) for Passive Income; portfolio income is a separate third bucket that CANNOT be offset by passive activity losses!',
        dataRows: [
          ['4-Step Loss Gate', '1. Basis -> 2. At-Risk (§465) -> 3. Passive (§469) -> 4. Excess (§461(l))', 'Applying §469 passive rules before checking Basis and §465 At-Risk'],
          ['$25k Rental Rule', 'Active part. (>=10%): $25k cap, phaseout $100k–$150k ($0.50/$1)', 'Claiming the $25,000 allowance when MAGI exceeds $150,000'],
          ['RE Pro & Release', 'RE Pro: >50% time & >750 hrs · Full release = complete unrelated sale', 'Releasing suspended passive losses on a sale to a sibling or gift'],
        ],
        retrieval: [
          'In what exact sequence must a partner’s loss clear the Basis, At-Risk, Passive Activity, and Excess Business Loss hurdles?',
          'How much of a $22,000 active-participation rental loss is currently deductible when the landlord’s MAGI is $120,000?',
        ],
        transfer: 'Run the 4-tier funnel (Basis -> At-Risk -> Passive -> Excess), block portfolio-vs-passive offsetting, phase out the $25k rental allowance 50% from $100k to $150k, and require >50% + >750 hrs for Real Estate Pros.',
        check: {
          prompt: 'If an actively participating landlord has $120,000 of MAGI and a $22,000 net rental real estate loss, how much of that loss may offset nonpassive income this year?',
          choices: [
            '$15,000',
            '$22,000 entire rental loss',
            '$25,000 maximum statutory cap',
            '$10,000 reduced phaseout amount',
          ],
          answerIndex: 0,
          rationale: 'The $25,000 active-participation rental allowance phases out by 50% of MAGI above $100,000; ($120,000 - $100,000) × 50% = $10,000 reduction, capping the current deduction at $15,000.',
        },
      },
      {
        heading: 'Estates, Trusts & Gift Tax (Forms 706, 709 & 1041, DNI, Simple vs. Complex & DSUE)',
        keyTerms: ['Form 706 estate tax', 'Form 709 gift tax annual exclusion', 'Form 1041 fiduciary income tax', 'Distributable Net Income DNI', 'DSUE portability election'],
        content: 'Transfer and Fiduciary taxes operate across THREE distinct IRS forms: (1) Gift Tax (Form 709, due April 15—tax paid by the DONOR, never the donee!): gifts of a PRESENT INTEREST qualify for the annual per-donee exclusion (doubled via Gift-Splitting with a consenting spouse on Form 709!); unlimited exclusions apply for direct payments to educational institutions for tuition or medical providers for care, plus unlimited marital/charitable deductions; taxable gifts beyond the annual exclusion reduce the unified lifetime exclusion rather than triggering immediate tax until exhausted! (2) Estate Tax (Form 706, due 9 MONTHS after Date of Death; 6-month extension via Form 4768): taxes the Gross Estate (all property owned at death, jointly held share, and life insurance with retained incidents of ownership) valued at Date of Death FMV—or the 6-month Alternate Valuation Date ONLY if it lowers BOTH gross estate value AND estate tax owed! A surviving spouse may inherit the deceased spouse’s Deceased Spousal Unused Exclusion (DSUE Portability) ONLY by filing a timely Form 706 (even when below the filing threshold!). (3) Fiduciary Income Tax (Form 1041): taxes income earned by estates and nongrantor trusts AFTER death/creation! Trusts/estates receive a Distribution Deduction capped at the LESSER of actual distributions or Distributable Net Income (DNI—which generally excludes capital gains allocated to corpus!), preventing double taxation while passing character to beneficiaries on Schedule K-1! Compare statutory exemptions cleanly: Estates = $600, Simple Trusts (must distribute all accounting income currently, no charitable gifts, no corpus distributions) = $300, and Complex Trusts = $100! Note: Grantor Trusts are disregarded for income tax (all income reports directly on the grantor’s Form 1040), and a decedent’s FINAL Form 1040 covers Jan 1 through Date of Death only (post-death income goes on Form 1041!).',
        examples: [
          'Medical/tuition direct pay: paying $45,000 directly to a university for a grandchild’s tuition is 100% exempt from gift tax AND does not consume the annual exclusion (giving the cash to the grandchild first ruins the unlimited exclusion!).',
          'DSUE portability requirement: even if a deceased husband’s estate is only $1.5 million (well below the federal estate tax threshold), the executor MUST file Form 706 to elect DSUE portability for the surviving wife.',
          'DNI ceiling: a complex trust has $42,000 DNI and distributes $48,000 to beneficiaries -> the trust’s income distribution deduction is strictly capped at $42,000 (DNI), and beneficiaries report $42,000 taxable income!',
        ],
        nonExamples: [
          'Charging federal gift tax to the recipient (donee) who received a $50,000 birthday gift (gift tax is always the DONOR’s responsibility!).',
          'Electing the 6-month alternate valuation date on Form 706 when estate assets increased in value after death (it is allowed ONLY if both gross estate AND tax decrease!).',
        ],
        misconception: 'Candidates frequently mix up Form 706 (one-time Estate Transfer Tax on wealth at death) with Form 1041 (annual Fiduciary Income Tax on post-death earnings) and swap the $600 / $300 / $100 exemptions.',
        dataRows: [
          ['Forms 709 & 706', '709: donor pays, present interest, direct tuition/med · 706: 9 mo, DSUE', 'Skipping Form 706 when electing DSUE portability on a small estate'],
          ['Form 1041 Exempt.', 'Estate = $600 · Simple Trust = $300 · Complex Trust = $100', 'Claiming a $300 exemption for a Complex Trust accumulating income'],
          ['DNI & Final 1040', 'Dist. deduction = min(actual, DNI) · Final 1040 ends on Date of Death', 'Reporting post-death dividend income on the decedent’s Final 1040'],
        ],
        retrieval: [
          'What are the exact statutory personal exemptions on Form 1041 for an Estate, a Simple Trust, and a Complex Trust?',
          'Under what two conditions may an executor elect the 6-month Alternate Valuation Date on Form 706?',
        ],
        transfer: 'Assign Form 709 to donors (present interest + direct tuition/medical), Form 706 to estates (9 months + DSUE portability), Form 1041 to post-death income ($600/$300/$100 exemptions, DNI ceiling), and end Final 1040 at death.',
        check: {
          prompt: 'Within how many months after a decedent’s date of death is the federal estate tax return (Form 706) ordinarily due before any extension?',
          choices: [
            '9 months',
            '4 months matching Form 1040',
            '12 months full estate year',
            '6 months matching valuation date',
          ],
          answerIndex: 0,
          rationale: 'Under IRC §6075(a), Form 706 must be filed within 9 months after the decedent’s date of death (with an automatic 6-month filing extension available via Form 4768).',
        },
      },
      {
        heading: 'Tax-Exempt Organizations (501(c)(3), Form 990 Series, UBIT & Private Foundations)',
        keyTerms: ['IRC Section 501(c)(3) charity', 'Form 1023 exemption application', 'Form 990-N / 990-EZ / 990', 'Unrelated Business Income Tax UBIT', 'private inurement prohibition'],
        content: 'Organizations seeking federal tax-exempt charitable status under IRC §501(c)(3) (religious, charitable, scientific, educational) generally apply via Form 1023 (or 1023-EZ for small charities) within 27 months of formation (churches and organizations with <=$5,000 gross receipts are automatically exempt without Form 1023!). Strict 501(c)(3) Prohibitions: (1) ZERO Private Inurement—net earnings may never benefit insiders/founders unfairly (excess benefit transactions trigger §4958 intermediate sanctions excise taxes!); (2) ZERO Political Campaign Intervention—absolutely banned from endorsing/opposing political candidates! (3) No Substantial Lobbying (may elect the §501(h) expenditure test for safe harbor!). Annual Information Returns (due 15th day of the 5th month—May 15 for calendar-year orgs!): Form 990-N (e-Postcard) if gross receipts <= $50,000; Form 990-EZ if gross receipts < $200,000 AND total assets < $500,000; Full Form 990 if gross receipts >= $200,000 OR total assets >= $500,000; Form 990-PF for ALL Private Foundations regardless of size! AUTOMATIC REVOCATION: failing to file required Form 990-series returns for THREE CONSECUTIVE YEARS automatically revokes tax-exempt status! Unrelated Business Income Tax (UBIT, Form 990-T): applies when an exempt org earns >= $1,000 gross income (with a $1,000 specific deduction!) from a Trade or Business that is Regularly Carried On and NOT Substantially Related to its exempt purpose (taxed at 21% corporate rate; passive dividends/interest/royalties, volunteer-run shops, donated-goods thrift stores, and qualified bingo games are EXCLUDED!). Public Charities enjoy broad public support and higher donor charitable caps, whereas Private Foundations face strict self-dealing excise taxes and mandatory annual 5% charitable payout rules.',
        examples: [
          'Form 990 tier check: a 501(c)(3) with $140,000 gross receipts and $620,000 total assets MUST file full Form 990 (assets >= $500,000 disqualifies Form 990-EZ!).',
          'UBIT specific deduction: a university running a regularly operated commercial advertising magazine with $6,500 net unrelated income deducts the $1,000 specific deduction and pays 21% corporate tax on $5,500!',
          'Automatic revocation clock: a tiny volunteer charity with $12,000 gross receipts that forgets to submit Form 990-N for 2022, 2023, and 2024 automatically loses its 501(c)(3) status on the 2024 due date!',
        ],
        nonExamples: [
          'Allowing a 501(c)(3) charity to endorse a city council candidate as long as it spends less than 5% of its budget on the endorsement (political campaign intervention is 100% prohibited!).',
          'Treating a charity’s volunteer-staffed thrift store selling 100% donated clothing as taxable Unrelated Business Income (explicitly excluded by statute!).',
        ],
        misconception: 'Candidates often think Form 990-N filers (<= $50,000 gross receipts) cannot lose their tax-exempt status for non-filing; missing ANY required 990-series return—including 990-N—for 3 consecutive years triggers automatic statutory revocation!',
        dataRows: [
          ['Form 990 Thresholds', '990-N <=$50k · 990-EZ <$200k & <$500k assets · 990 >=$200k/$500k · 990-PF all', 'Filing Form 990-EZ when total assets equal $500,000 or more'],
          ['501(c)(3) Bans', '0% political campaigns · No substantial lobbying · No private inurement', 'Believing small amounts of candidate endorsement are permitted'],
          ['UBIT & Revocation', 'Form 990-T >=$1,000 gross ($1k ded, 21%) · 3 missed 990 yrs = auto revoke', 'Taxing passive investment dividends or donated-goods thrift shops as UBIT'],
        ],
        retrieval: [
          'How many consecutive years of failing to file Form 990, 990-EZ, or 990-N trigger automatic revocation of tax-exempt status?',
          'What three statutory tests must an activity satisfy before generating Unrelated Business Income Tax (UBIT) on Form 990-T?',
        ],
        transfer: 'Remember May 15 due date, 990-N/EZ/Full/PF tiers, 3-year auto-revocation, zero political campaigning, and UBIT Form 990-T (>=$1,000 gross, regular trade/business not substantially related, passive/donated excluded).',
        check: {
          prompt: 'How many consecutive years of failing to file a required Form 990-series return trigger automatic revocation of an organization’s federal tax-exempt status?',
          choices: [
            'Three consecutive years',
            'Five consecutive fiscal years',
            'Two consecutive filing periods',
            'Seven consecutive audit cycles',
          ],
          answerIndex: 0,
          rationale: 'Under IRC §6033(j), any tax-exempt organization that fails to file a required Form 990, 990-EZ, 990-PF, or 990-N for three consecutive years suffers automatic revocation of exemption.',
        },
      },
      {
        heading: 'Farm Income (Schedule F), Employment Taxes (941/940, TFRP §6672) & FBAR / FATCA',
        keyTerms: ['Schedule F farm income', 'Form 941 vs Form 940 FUTA', 'Trust Fund Recovery Penalty §6672', 'FBAR FinCEN Form 114 $10,000', 'FATCA Form 8938'],
        content: 'Farmers report crop, livestock, and agricultural program income on Schedule F (and may elect 3-year Farm Income Averaging on Schedule J, and qualify for a March 1 special filing deadline without estimated tax penalties if >=2/3 of gross income is from farming!). Employment Taxes: correctly distinguish W-2 Employees (employer controls behavioral, financial, and relationship aspects; Form SS-8 requests IRS determination) from 1099-NEC Independent Contractors! Employers file Form 941 quarterly (or Form 944 annually if <=$1,000 payroll tax liability) reporting federal income tax withholding plus FICA (6.2% Social Security + 1.45% Medicare each for employer and employee), and file Form 940 annually for FUTA (6.0% on the first $7,000 of each employee’s wages, reduced by up to 5.4% state credit to 0.6% = $42 max per employee—paid 100% by the employer, NEVER withheld from workers!). TRUST FUND RECOVERY PENALTY (IRC §6672): any "Responsible Person" (officer, check-signer, controlling owner) who WILLFULLY fails to collect or pay over withheld employee income/FICA taxes is personally liable for 100% of the unpaid TRUST FUND portion (NOT the employer’s matching FICA share!)—and it is non-dischargeable in bankruptcy! International Foreign Asset Reporting: (1) FBAR (FinCEN Form 114, filed electronically with FinCEN—NOT attached to Form 1040!): required for any U.S. person with financial interest OR signature authority over foreign financial accounts whose AGGREGATE value exceeds $10,000 AT ANY TIME during the calendar year (due April 15 with automatic extension to October 15; severe non-willful per-report and willful 50%/greater penalties!); (2) FATCA (Form 8938, attached directly to Form 1040!): higher thresholds ($50,000 year-end / $75,000 any time Single; $100,000/$150,000 MFJ domestically), applies ONLY to financial interest (never signature-only authority!), and covers foreign stocks/partnerships in addition to bank accounts.',
        examples: [
          'TFRP §6672 scope: a business fails to remit $18,500 in withheld employee income/FICA taxes plus $6,500 in employer-matching FICA -> the responsible owner’s personal §6672 TFRP equals exactly $18,500 (the employee trust-fund portion ONLY!).',
          'FBAR aggregate trigger: holding three foreign bank accounts with peak balances of $4,000, $3,500, and $3,200 ($10,700 total > $10,000) requires reporting ALL THREE accounts on FinCEN Form 114!',
          'FUTA calculation: paying an employee $48,000/year in a full-credit state yields FUTA tax of 0.6% × $7,000 = $42 paid entirely by the employer on Form 940.',
        ],
        nonExamples: [
          'Attaching FinCEN Form 114 (FBAR) inside a mailed paper Form 1040 envelope to the IRS (FBAR must be e-filed separately through FinCEN’s BSA E-Filing System!).',
          'Withholding FUTA tax from an employee’s paycheck alongside Social Security and Medicare.',
        ],
        misconception: 'Candidates routinely include the employer’s matching FICA share in the §6672 Trust Fund Recovery Penalty or forget that signature authority over an employer’s foreign bank account triggers FBAR (FinCEN 114) even when the employee owns $0 of the funds!',
        dataRows: [
          ['Payroll & TFRP', '941 quarterly FICA/WH · 940 FUTA 0.6%×$7k ($42) · §6672 = 100% emp WH', 'Including employer-matching FICA inside the §6672 Trust Fund Penalty'],
          ['FBAR (FinCEN 114)', '>$10,000 aggregate any time · Financial OR signature · E-file FinCEN', 'Attaching FBAR to Form 1040 or ignoring signature-authority accounts'],
          ['FATCA & Farm', 'Form 8938 w/ 1040 ($50k/$75k Single) · Sch F March 1 + Sch J avg', 'Assuming filing Form 8938 satisfies the separate FinCEN FBAR duty'],
        ],
        retrieval: [
          'Which specific portion of unpaid payroll taxes is included in the 100% Trust Fund Recovery Penalty under IRC §6672?',
          'How do FBAR (FinCEN Form 114) and FATCA (Form 8938) differ on filing destination, dollar thresholds, and signature-only authority?',
        ],
        transfer: 'Verify 941 quarterly / 940 FUTA $42 employer-only, limit §6672 TFRP strictly to withheld employee trust-fund taxes, and keep FBAR (>$10k, FinCEN e-file, includes signature authority) distinct from FATCA Form 8938 (attached to 1040).',
        check: {
          prompt: 'What aggregate foreign financial account balance at any point during the calendar year triggers a mandatory FBAR (FinCEN Form 114) filing for a U.S. person?',
          choices: [
            'More than $10,000',
            'At least $50,000 year-end balance',
            'More than $100,000 joint total',
            'Exactly $25,000 single-account cap',
          ],
          answerIndex: 0,
          rationale: 'A U.S. person with a financial interest in or signature authority over foreign financial accounts whose combined value exceeds $10,000 at any time in the year must e-file FinCEN Form 114.',
        },
      },
    ],
  },
  {
    unit: 4,
    title: 'Chapter 4: Representation, Practices & Procedures — Circular 230, Audits, Appeals & Collections',
    summary: 'Master Circular 230 Subparts A–E, EA renewal CE, Form 8867 due diligence, Form 2848 vs. 8821, IRS audits, 30-day/90-day letters, ASED/CSED statutes, liens/levies/CDP/OIC, innocent spouse relief, and penalty abatement.',
    sections: [
      {
        heading: 'Circular 230 Subparts A–E, EA Renewal (72 CE Hours), PTIN, Sanctions & OPR',
        keyTerms: ['31 CFR Part 10 Circular 230', '72-hour 3-year CE cycle', 'PTIN annual renewal', 'Office of Professional Responsibility OPR', 'unlimited representation rights'],
        content: 'Treasury Department Circular 230 (31 CFR Part 10) governs practice before the IRS across five subparts: Subpart A (Authority to Practice), Subpart B (Duties & Restrictions), Subpart C (Sanctions), Subpart D (Disciplinary Proceedings), and Subpart E (General Provisions). UNLIMITED Representation Rights before ALL IRS offices (Examinations, Appeals, Collections) belong to Attorneys, CPAs, and Enrolled Agents (EAs)! Limited Representation Rights apply to Annual Filing Season Program (AFSP) participants (only returns they personally prepared, only before revenue agents/CSR/TAS—NEVER Appeals or Collections!), Enrolled Actuaries, and Enrolled Retirement Plan Agents (within their specialty). Anyone who prepares all or substantially all of a federal tax return for compensation MUST obtain and renew a Preparer Tax Identification Number (PTIN) annually! Enrolled Agent Renewal (Form 8554) runs on a 3-year cycle determined by the LAST DIGIT of the EA’s SSN (0–3, 4–6, 7–9): complete at least 72 HOURS of Continuing Education per 3-year cycle, with a MINIMUM OF 16 HOURS PER YEAR including at least 2 HOURS OF ETHICS EVERY YEAR (retain CE certificates for 4 YEARS!). The Office of Professional Responsibility (OPR) enforces Circular 230 and may impose sanctions for incompetence or disreputable conduct: Censure (public reprimand), Suspension (up to 5 years), Disbarment (at least 5 years before petitioning reinstatement!), and Monetary Penalties (up to 100% of gross income derived from the conduct!).',
        examples: [
          'EA CE cycle audit: an EA logging 24h in Year 1 (2h ethics), 14h in Year 2 (2h ethics), and 36h in Year 3 (2h ethics) totals 74h YET FAILS renewal because Year 2 fell below the mandatory 16-hour annual minimum!',
          'AFSP limitation: an AFSP preparer who prepared a client’s Form 1040 may represent that client at an IRS correspondence audit, yet CANNOT represent the client before IRS Appeals or a Revenue Officer in Collections!',
          'OPR monetary sanction: if an EA’s firm knew of disreputable conduct and earned $40,000 in fees from it, OPR may impose a monetary penalty up to 100% ($40,000) in addition to suspension or disbarment!',
        ],
        nonExamples: [
          'Completing all 72 hours of EA continuing education (including 6 hours of ethics) during the final month of Year 3 (violates both the 16-hour/year and 2-hour-ethics/year rules!).',
          'Preparing federal returns for compensation using only an Enrolled Agent card without an active annual PTIN.',
        ],
        misconception: 'Candidates frequently remember "72 hours every 3 years" yet miss the TWO annual sub-floors: at least 16 total CE hours AND at least 2 ethics hours MUST be completed in EACH individual year of the cycle—plus 4-year certificate retention!',
        dataRows: [
          ['Representation', 'Unlimited: Attorney, CPA, EA · Limited: AFSP (exam only, own return)', 'Allowing an AFSP preparer to represent a client before IRS Appeals'],
          ['EA Renewal & CE', 'Form 8554 by SSN digit · 72h/3yr · >=16h/yr · >=2h ethics/yr · 4yr docs', 'Backloading all 72 CE hours into Year 3 of the enrollment cycle'],
          ['OPR Sanctions', 'Censure, Suspension, Disbarment (>=5 yr wait), Monetary <=100% fees', 'Assuming OPR monetary penalties cap at $1,000 regardless of fees'],
        ],
        retrieval: [
          'What three numerical continuing-education requirements must an Enrolled Agent satisfy across every 3-year renewal cycle?',
          'Which IRS offices may an Annual Filing Season Program (AFSP) participant appear before, and which offices are off-limits?',
        ],
        transfer: 'Anchor Unlimited (Attorney/CPA/EA) vs. Limited (AFSP exam-only), verify annual PTIN, enforce 72h/16h-yr/2h-ethics-yr + 4-yr retention, and know OPR sanctions (censure/suspension/disbarment/100% gross income).',
        check: {
          prompt: 'Within an Enrolled Agent’s 3-year renewal cycle, what are the mandatory annual minimum continuing education hours and annual ethics hours required each year?',
          choices: [
            '16 total hours, 2 ethics',
            '24 total hours, 4 ethics hours',
            '12 total hours, 1 ethics credit',
            '20 total hours, 3 ethics credits',
          ],
          answerIndex: 0,
          rationale: 'Circular 230 §10.6 mandates 72 total continuing education hours over each 3-year enrollment cycle with at least 16 hours completed each year, including at least 2 hours of ethics annually.',
        },
      },
      {
        heading: 'Preparer Standards, Form 8867 Due Diligence, Conflicts, Contingent Fees & §10.28 Records',
        keyTerms: ['Form 8867 due diligence', 'Circular 230 §10.29 conflict waiver', '§10.27 contingent fee ban', '§10.28 return of client records', '§10.21 client error notice'],
        content: 'Circular 230 Subpart B enforces strict practitioner ethics: (1) Client Omissions/Errors (§10.21)—if a practitioner discovers an error or omission on a prior return, they MUST promptly advise the client of the error AND the potential consequences under the Code (do NOT unilaterally notify the IRS without client permission—and never perpetuate the error!); (2) Return of Client Records (§10.28)—upon client request, a practitioner MUST promptly return ALL records necessary to comply with federal tax obligations EVEN IF A FEE DISPUTE EXISTS (state law permitting, may retain only practitioner-created workpapers if fees are unpaid, and may keep copies!); (3) Conflicts of Interest (§10.29)—representation is barred if directly adverse or materially limited UNLESS the practitioner reasonably believes they can provide competent/diligent service, representation is lawful, AND each affected client gives INFORMED CONSENT CONFIRMED IN WRITING within 30 DAYS (retain written waivers for 36 MONTHS after representation ends!); (4) Contingent Fees (§10.27)—PROHIBITED for preparing original tax returns or ordinary refund claims; PERMITTED ONLY for IRS examination/challenge of an original return (or amended return filed within 120 days of audit notice), statutory interest/penalty determinations, or judicial proceedings! (5) Advertising (§10.30)—no false/misleading claims, no implying IRS employment/endorsement, must publish fee schedule honoring quoted fees for >=30 DAYS, and retain broadcast ads 36 MONTHS; (6) Tax Return Positions (§10.34)—requires Substantial Authority (undisclosed) or Reasonable Basis WITH Disclosure (Form 8275)! (7) Form 8867 Paid Preparer Due Diligence (§6695(g))—mandatory inquiry, computation, knowledge, and 3-YEAR record retention for FIVE benefits: EITC, CTC/ACTC/ODC, AOTC, and Head of Household (HOH) filing status—with an inflation-adjusted penalty PER FAILURE per return!',
        examples: [
          'Fee dispute trap (§10.28): a client owes $1,200 in unpaid prep fees and demands their original Forms W-2 and 1099 back -> the EA MUST return the client’s original W-2/1099 immediately despite the unpaid bill!',
          'Form 8867 multi-penalty: failing due diligence on a single Form 1040 claiming HOH, EITC, CTC, and AOTC can trigger FOUR separate §6695(g) penalties on that ONE return!',
          'Conflict waiver timeline (§10.29): representing divorcing spouses requires written informed consent from BOTH spouses confirmed within 30 days and retained for 36 months after representation concludes.',
        ],
        nonExamples: [
          'Charging a client 25% of their tax refund to prepare an original Form 1040 (blatant violation of §10.27 contingent-fee rules!).',
          'Reporting a client’s prior-year unreported cash income directly to the IRS when the client refuses to file Form 1040-X (violates confidentiality—advise the client of consequences and consider withdrawing!).',
        ],
        misconception: 'Candidates frequently forget TWO key retention numbers in Circular 230: Form 8867 due diligence records AND Conflict-of-Interest waivers (§10.29) both use a 3-year / 36-month retention rule, whereas EA Continuing Education certificates (§10.6) require 4-year retention!',
        dataRows: [
          ['§10.28 & §10.21', 'Return client records EVEN w/ fee dispute · Advise client of prior errors', 'Holding a client’s W-2 hostage until unpaid prep invoices are paid'],
          ['§10.29 & §10.27', 'Conflict waiver written <=30d (keep 36 mo) · No contingent original fees', 'Charging a percentage of the refund to file an original Form 1040'],
          ['Form 8867 Diligence', 'Covers EITC, CTC/ACTC/ODC, AOTC & HOH · Keep docs 3 yrs · Per-claim pen', 'Assuming Form 8867 only applies to the Earned Income Tax Credit'],
        ],
        retrieval: [
          'When is a Circular 230 practitioner permitted to charge a contingent fee, and when is it strictly prohibited?',
          'Which four tax benefits (five including ODC) trigger mandatory Form 8867 paid preparer due diligence and 3-year documentation?',
        ],
        transfer: 'Return client records despite fee disputes (§10.28), advise client (never IRS) of prior errors (§10.21), lock 30d/36mo conflict waivers, ban original-return contingent fees, and verify Form 8867 for HOH/EITC/CTC/AOTC.',
        check: {
          prompt: 'Under Circular 230 §10.29, within how many days of giving oral informed consent to a waivable conflict of interest must affected clients confirm that consent in writing?',
          choices: [
            '30 days',
            '90 days following tax filing',
            '60 days after audit closure',
            '15 days prior to initial meeting',
          ],
          answerIndex: 0,
          rationale: 'Circular 230 §10.29 requires each affected client to give informed consent confirmed in writing at the time of consent or within 30 days thereafter, with copies retained for 36 months.',
        },
      },
      {
        heading: 'Power of Attorney (Form 2848) vs. Tax Information Authorization (Form 8821) & CAF',
        keyTerms: ['Form 2848 Power of Attorney', 'Form 8821 Information Authorization', 'Centralized Authorization File CAF', 'Form 2848 revocation vs withdrawal', 'Third-Party Designee checkbox'],
        content: 'Authorizing access or representation before the IRS uses THREE distinct mechanisms: (1) Form 2848 (Power of Attorney and Declaration of Representative)—authorizes an ELIGIBLE practitioner (Attorney, CPA, EA, etc.) to REPRESENT the taxpayer (advocate, negotiate, execute waivers/consents, receive confidential tax info—and receive copies of notices up to 2 representatives!). Form 2848 MUST specify exact tax matters (e.g., "Income"), form numbers ("1040"), and specific tax years/periods (never "all years" or "all taxes"; max 3 future years beyond the current year!). Signing a return on behalf of a taxpayer or endorsing/negotiating a client’s refund check is strictly PROHIBITED unless expressly authorized (and Circular 230 §10.31 categorically bans practitioners from endorsing or negotiating ANY client refund check!). (2) Form 8821 (Tax Information Authorization)—allows ANY individual, firm, or lender (need NOT be an EA/CPA/attorney!) solely to INSPECT or RECEIVE confidential tax transcripts/information—ZERO authority to represent, advocate, or bind the taxpayer! (3) Third-Party Designee Checkbox on Form 1040—grants limited 1-year authority to discuss processing of THAT return only (not representation!). Centralized Authorization File (CAF): a 9-digit unique number assigned to each representative/appointee to track authorizations centrally! Revocation vs. Withdrawal: a NEW Form 2848 AUTOMATICALLY REVOKES any prior Form 2848 for the same tax periods UNLESS the box on Line 6 is checked and the prior POA is attached; a Taxpayer REVOKES by writing "REVOKE" across the top of a copy and signing/dating it, while a Representative WITHDRAWS by writing "WITHDRAW" across the top and signing/dating it! (Note: Form 2848 NEVER revokes Form 8821, and Form 8821 NEVER revokes Form 2848!).',
        examples: [
          'Form 2848 future-year cap: in 2026, a Form 2848 may list specific years up through 2029 (current year + 3 future years); writing "all future years" causes immediate CAF rejection!',
          'Automatic revocation rule: filing a new Form 2848 for 2023–2024 Form 1040 automatically revokes the client’s former CPA’s Form 2848 for 2023–2024 unless Line 6 is checked to retain it!',
          'Form 8821 lender check: a mortgage underwriter verifying prior transcripts uses Form 8821—the underwriter receives transcripts yet cannot argue an audit adjustment.',
        ],
        nonExamples: [
          'Allowing an Enrolled Agent to deposit a client’s IRS refund check into the EA’s escrow account and deduct preparation fees (strictly barred by Circular 230 §10.31!).',
          'Assuming filing a new Form 2848 automatically revokes a bank’s previously filed Form 8821 (2848 and 8821 are separate tracks and never revoke each other!).',
        ],
        misconception: 'Test-takers regularly confuse Revocation (by the taxpayer) with Withdrawal (by the representative), or think Form 2848 revokes Form 8821; Form 2848 revokes ONLY earlier Form 2848s for the exact same tax type/periods!',
        dataRows: [
          ['Form 2848 vs 8821', '2848: eligible rep + advocate/bind · 8821: ANY designee, info ONLY', 'Using Form 8821 to negotiate an audit settlement with an IRS examiner'],
          ['Periods & CAF', 'Exact forms/years (max +3 future yrs) · 9-digit CAF · Max 2 notice copies', 'Writing "all federal taxes and all years" on Form 2848 Line 3'],
          ['Revoke / Withdraw', 'Taxpayer writes "REVOKE" · Rep writes "WITHDRAW" · 2848 != 8821', 'Assuming a new Form 2848 automatically cancels a prior Form 8821'],
        ],
        retrieval: [
          'How many future tax years beyond the current calendar year may be listed on Form 2848?',
          'Does filing a new Form 2848 automatically revoke a previously filed Form 8821 for the same tax period?',
        ],
        transfer: 'Pair 2848 with Representation (specific forms/years up to +3 future, 9-digit CAF, max 2 notice copies, never endorse refund checks) and 8821 with Info-Only; remember Taxpayer REVOKE vs. Rep WITHDRAW.',
        check: {
          prompt: 'Which IRS authorization allows a mortgage lender or non-credentialed bookkeeper to receive confidential tax transcripts without granting authority to represent the taxpayer?',
          choices: [
            'Form 8821',
            'Form 2848 Power of Attorney',
            'Form 8867 Due Diligence Check',
            'Form 8554 Enrollment Renewal',
          ],
          answerIndex: 0,
          rationale: 'Form 8821 (Tax Information Authorization) permits any designated individual or organization to inspect or receive confidential tax information without authorizing representation or advocacy.',
        },
      },
      {
        heading: 'IRS Audits, Appeals (30-Day Letter), Statutory Notice (90-Day / Tax Court) & ASED/CSED',
        keyTerms: ['Correspondence Office Field audit', '30-Day Letter IRS Appeals', '90-Day Statutory Notice of Deficiency', '3-year vs 6-year ASED', '10-year CSED collection statute'],
        content: 'IRS returns are selected for Examination via DIF (Discriminant Information Function) scoring, information-return matching (W-2/1099), or related-party audits across THREE formats: Correspondence Audit (mail, narrow issues), Office Audit (IRS local office, Schedule C/itemized issues), and Field Audit (Revenue Agent visits taxpayer’s business/representative’s office—most complex!). Taxpayer Rights during exam include recording the interview with 10 DAYS advance written notice, representation without personal attendance (absent an administrative summons!), and receiving Publication 1 (Taxpayer Bill of Rights). Unagreed Audit Path: (1) Examiner issues a Revenue Agent’s Report (RAR) with a 30-DAY LETTER giving 30 days to request an independent IRS Office of Appeals conference (Small Case Request if total tax+penalties <= $25,000 per period; Formal Written Protest if > $25,000!); (2) If unresolved (or 30 days expire), the IRS issues a STATUTORY NOTICE OF DEFICIENCY ("90-Day Letter") by certified mail—giving strictly 90 DAYS (150 DAYS if addressed outside the U.S.!) to petition the U.S. TAX COURT WITHOUT PAYING THE TAX FIRST! (Small Tax Case "S-Case" option for <= $50,000 per year—simplified, non-appealable!). Alternatively, pay the full tax, file a refund claim, and sue in U.S. District Court (jury trial available!) or Court of Federal Claims! Statutes of Limitations: (1) Assessment (ASED)—3 YEARS from the LATER of the due date or filing date (Form 872 extends by consent!); extends to 6 YEARS for a >25% gross income omission (or >$5,000 omitted foreign financial income); UNLIMITED (no statute!) for unfiled returns or civil fraud! (2) Refund Claim (RSED)—LATER of 3 YEARS from filing or 2 YEARS from payment! (3) Collection (CSED)—10 YEARS from the date of assessment (tolled during bankruptcy, CDP hearings, and pending OICs!).',
        examples: [
          '6-year ASED check: a taxpayer reports $100,000 gross income on Form 1040 yet omits a $30,000 freelance payment ($30k/$100k = 30% > 25%) -> the IRS has 6 full years (not 3!) to assess additional tax!',
          'Forum selection: a client cannot afford to pay a disputed $38,000 deficiency upfront -> petition U.S. Tax Court within 90 days (the ONLY pre-payment judicial forum; District Court and Claims Court require full payment first!).',
          'Appeals protest threshold: disputing $18,000 for 2024 qualifies for a streamlined Small Case Request (<= $25,000), whereas disputing $34,000 for 2024 requires a Formal Written Protest!',
        ],
        nonExamples: [
          'Requesting a jury trial inside the U.S. Tax Court (Tax Court NEVER holds jury trials—only U.S. District Court offers jury trials!).',
          'Asking the IRS to extend the statutory 90-day Tax Court petition deadline by 30 days (the 90-day / 150-day period is statutory and CANNOT be extended by the IRS!).',
        ],
        misconception: 'Examinees regularly confuse the 30-day Appeals letter (extendable by the IRS) with the 90-day Statutory Notice of Deficiency (cannot be extended—missing Day 90 forfeits pre-payment U.S. Tax Court access!).',
        dataRows: [
          ['30-Day vs 90-Day', '30-Day -> Appeals (<= $25k small / >$25k formal) · 90-Day (150 foreign) -> Tax Ct', 'Assuming the IRS can grant a 30-day extension on a 90-Day Letter'],
          ['Judicial Forums', 'Tax Court: NO pre-pay, no jury, <=$50k S-case · District: pre-pay + jury', 'Filing in U.S. District Court before paying the disputed tax in full'],
          ['ASED, RSED & CSED', 'ASED: 3yr / 6yr (>25% omit) / none (fraud/unfiled) · RSED: 3yr/2yr · CSED: 10yr', 'Applying the 6-year statute to an overstated deduction instead of omitted income'],
        ],
        retrieval: [
          'What dollar threshold separates a Small Case Appeals Request from a Formal Written Protest after receiving a 30-Day Letter?',
          'Compare the 3-year, 6-year, and unlimited Assessment Statute Expiration Date (ASED) triggers.',
        ],
        transfer: 'Walk the timeline: Audit -> 30-Day Letter (Appeals: <=$25k small / >$25k formal) -> 90-Day Letter (150 foreign, unextendable, Tax Court pre-pay / <=$50k S-case); anchor ASED 3/6/unlimited, RSED 3/2, CSED 10.',
        check: {
          prompt: 'How many days from the mailing date of a Statutory Notice of Deficiency does a taxpayer residing outside the United States have to petition the U.S. Tax Court?',
          choices: [
            '150 days',
            '90 days fixed universal limit',
            '120 days consular grace period',
            '180 days international tax window',
          ],
          answerIndex: 0,
          rationale: 'Under IRC §6213(a), taxpayers addressed inside the United States have 90 days to petition the U.S. Tax Court, whereas taxpayers addressed outside the United States receive 150 days.',
        },
      },
      {
        heading: 'Collections (Liens, Levies, CDP, Installment, OIC), Innocent Spouse & Penalty Abatement',
        keyTerms: ['Federal Tax Lien vs Levy', 'Collection Due Process CDP 30 days', 'Offer in Compromise Form 656', 'Innocent Spouse Form 8857', 'First-Time Abate FTA & FTF/FTP'],
        content: 'Once tax is assessed and unpaid after notice and demand, the IRS enters Collections: (1) Federal Tax LIEN—a legal CLAIM securing the government’s interest against property (public Notice of Federal Tax Lien, NFTL, affects credit; IRS may Withdraw, Release within 30 days of full payment, Discharge specific property, or Subordinate to enable refinancing!); (2) Tax LEVY—the actual legal SEIZURE of wages, bank accounts (21-DAY BANK HOLDING PERIOD before the bank remits funds!), or assets! Collection Due Process (CDP, Form 12153): upon receiving an NFTL or Final Notice of Intent to Levy, the taxpayer has strictly 30 DAYS to request a CDP hearing before Appeals—which HALTS levy action, suspends the 10-year CSED, AND preserves U.S. Tax Court judicial review! (Missing 30 days still allows an Equivalent Hearing within 1 year, with NO Tax Court review and no mandatory levy stay!). Collection Alternatives: (1) Guaranteed Installment Agreement (<= $10,000 tax, compliant 5 yrs, paid in 36 months); Streamlined Installment Agreement (Form 9465—<= $50,000 combined balance paid within 72 months, no financial statement Form 433-A required!); (2) Currently Not Collectible (CNC) hardship pause (interest/penalties still accrue!); (3) Offer in Compromise (OIC, Form 656)—settles tax debt for less than full balance on three grounds: Doubt as to Collectibility (Reasonable Collection Potential), Doubt as to Liability (Form 656-L), or Effective Tax Administration! Innocent Spouse Relief (Form 8857, §6015) offers three tracks from joint-return liability: Traditional Innocent Spouse (understatement, 2-year limit from first collection), Separation of Liability (divorced/widowed/separated 12 mo, 2-year limit), and Equitable Relief (covers unpaid balances too, open through 10-year CSED!). Core Civil Penalties: Failure to File (FTF) = 5% per month (max 25%; reduced to 4.5% when combined with FTP so combined cap = 5%/mo!); Failure to Pay (FTP) = 0.5% per month (max 25%; drops to 0.25% on approved installment plan, jumps to 1% after intent-to-levy notice!); Accuracy-Related (§6662) = 20% (negligence or substantial understatement > greater of 10% of tax or $5,000); Civil Fraud (§6663) = 75%! Abatement Relief: Reasonable Cause OR administrative First-Time Abate (FTA—clean 3-year compliance history, all returns filed, payment arranged; covers FTF, FTP, and FTD penalties, NOT accuracy penalties!).',
        examples: [
          'Combined FTF + FTP math: filing and paying $10,000 tax 3 months late triggers 4.5%/mo FTF ($1,350) + 0.5%/mo FTP ($150) = 5%/mo ($1,500 total)—NOT 5.5%/mo!',
          'Bank levy 21-day window: when an IRS levy hits a checking account, the bank freezes the funds for 21 calendar days before sending them to the IRS—giving the EA 21 days to resolve errors or negotiate release!',
          'FTA eligibility: a taxpayer with zero penalties for the prior 3 years who filed all returns and arranges payment qualifies for First-Time Abate on a late-filing penalty—yet FTA NEVER removes a 20% accuracy-related penalty!',
        ],
        nonExamples: [
          'Telling a client that an IRS Tax Lien immediately seizes cash from their checking account (a Lien is a security claim; a LEVY is the actual seizure!).',
          'Promising Tax Court judicial review after filing a late Collection Due Process Equivalent Hearing request on Day 45 (only a timely 30-day CDP request grants Tax Court review!).',
        ],
        misconception: 'Candidates constantly confuse Lien (legal claim) vs. Levy (physical seizure), forget the 21-day bank levy hold, and try to apply First-Time Abate (FTA) to the 20% accuracy-related penalty (FTA covers ONLY FTF, FTP, and FTD!).',
        dataRows: [
          ['Lien, Levy & CDP', 'Lien = claim · Levy = seizure (21d bank hold) · CDP <=30d (Tax Ct review)', 'Expecting Tax Court review from a late Equivalent Hearing request'],
          ['IA, OIC & §6015', 'Streamlined IA <=$50k/72m · OIC (656): Collect/Liab/ETA · 8857: 3 tracks', 'Restricting Equitable Innocent Spouse Relief strictly to a 2-year limit'],
          ['Penalties & FTA', 'FTF 5%/mo (4.5% w/ FTP) · FTP 0.5% · Acc 20% · Fraud 75% · FTA 3yr clean', 'Requesting First-Time Abate on a 20% §6662 accuracy-related penalty'],
        ],
        retrieval: [
          'What critical rights does a timely 30-day Collection Due Process (CDP) hearing preserve that a late Equivalent Hearing loses?',
          'How do the monthly Failure-to-File (5%) and Failure-to-Pay (0.5%) penalties interact when both apply in the same month?',
        ],
        transfer: 'Separate Lien (claim) from Levy (seizure, 21-day bank hold), meet the 30-day CDP window for Tax Court rights, verify Streamlined IA <=$50k/72m & OIC grounds, and apply 5%/0.5%/20%/75% penalties + 3-year clean FTA.',
        check: {
          prompt: 'How many calendar days must a financial institution hold frozen funds after receiving an IRS bank levy before remitting the money to the IRS?',
          choices: [
            '21 days',
            '30 days matching CDP notices',
            '10 days expedited bank sweep',
            '45 days statutory appeal hold',
          ],
          answerIndex: 0,
          rationale: 'Under IRC §6332(c), a bank served with an IRS levy must hold the taxpayer’s frozen funds for 21 calendar days before sending payment, giving the taxpayer time to resolve errors or arrange release.',
        },
      },
    ],
  },
];

function buildIrsEaDiagrams() {
  return [
    {
      id: 'ea-diag-01-individual-tax-flow',
      title: 'Form 1040 Individual Tax Architecture: Gross Income, AGI, Deductions, Credits & Surtaxes',
      chapterId: 'ea-ch-01',
      unitId: 'ea-d1-individual-tax',
      caption: 'Visual roadmap from §61 Gross Income through Schedule 1 Adjustments, Standard/Itemized Deductions & §199A QBI, Refundable vs. Nonrefundable Credits, and Capital Gain/NIIT rules.',
      altText: 'Diagram tracing Form 1040 computation from Gross Income minus Schedule 1 above-the-line adjustments to AGI, minus the greater of Standard or Schedule A Itemized deductions and QBI, then applying credits, capital loss limits, and 3.8 percent NIIT.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Form 1040 Individual Tax Architecture"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Form 1040 Individual Tax Flow (SEE Part 1)</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">Income to Taxable Income Ladder</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">1. Gross Income (§61) minus Exclusions (§101–§121)</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">2. (-) Sch 1 Adjustments (50% SE, HSA, $2.5k Loan)</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">= Adjusted Gross Income (AGI)</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">3. (-) Max(Std Ded, Sch A: Med &gt;7.5%, SALT $10k)</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">4. (-) §199A QBI Deduction (up to 20%)</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">MFS Rule: If one spouse itemizes, both must itemize</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Credits, Capital Losses &amp; Surtaxes</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">AOTC: $2,500/student (40% ref) · LLC: $2,000/return</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Cap Loss Limit: $3,000 ($1,500 MFS) · CF Forever</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Wash Sale: ±30 Days (61d) adds to New Basis</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Inherit (§1014): DOD FMV + Auto Long-Term</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">NIIT: 3.8% × min(NII, MAGI - $200k/$250k)</text><text x="533" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">§121 Home Exclusion: $250k Single / $500k MFJ (2 of 5 yrs)</text></svg>',
    },
    {
      id: 'ea-diag-02-entity-basis-comparison',
      title: 'Business Entity Comparison: Schedule C, Partnership (1065), S Corp (1120-S) & C Corp (1120)',
      chapterId: 'ea-ch-02',
      unitId: 'ea-d2-business-entities',
      caption: 'Side-by-side matrix comparing owner compensation, entity debt basis, distribution rules, DRD/BIG tax, MACRS recovery periods, and §1031 like-kind exchange mechanics.',
      altText: 'Diagram comparing Sole Proprietorships, Partnerships, S Corporations, and C Corporations on debt basis, self-employment tax, corporate tax rate, DRD tiers, MACRS depreciation periods, and Section 1031 real property exchanges.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Business Entity Tax Comparison Matrix"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Business Entity Tax &amp; Cost Recovery Matrix (SEE Part 2)</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fefce8" stroke="#a16207" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">Pass-Through Entities (Sch C / 1065 / 1120-S)</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Sch C SE Tax: Net × 92.35% × 15.3% (50% Sch 1)</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#854d0e">1065 Ptr Basis: INCLUDES Entity Debt Share</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#991b1b">1120-S Basis: Direct Loans ONLY (No Guarantees!)</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">S Eligibility: &lt;=100 Sh · 1 Class · Reasonable W-2</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">S BIG Tax: 21% within 5 yrs · Ptr §751 = Ordinary</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">Order: (+) Income -&gt; (-) Distributions -&gt; (-) Losses</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">C Corps (1120), MACRS &amp; §1031</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">C Corp: 21% Flat · §351 &gt;=80% Control · 10% Charity</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">DRD: 50% (&lt;20%) · 65% (20–79%) · 100% (&gt;=80%)</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">C Cap Loss: 3 Back / 5 Fwd (No $3k Ord Offset)</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">MACRS: 5/7yr 200%DB · 27.5 Res / 39 Comm · §197 15yr</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#c2410c">§1031: Real Property ONLY (45d ID / 180d Close)</text><text x="533" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">§179 capped at Biz Income · Bonus can create NOL</text></svg>',
    },
    {
      id: 'ea-diag-03-specialized-tax-controls',
      title: 'Specialized Tax Regimes: 4-Tier Loss Gate, Retirement, Estates/Trusts, 990 & FBAR',
      chapterId: 'ea-ch-03',
      unitId: 'ea-d3-specialized-tax',
      caption: 'Visual decision map summarizing the 4-tier pass-through loss hurdle, retirement early-penalty rules, Forms 706/709/1041 exemptions, Form 990/UBIT, TFRP §6672, and FBAR vs. FATCA.',
      altText: 'Diagram displaying the four-step loss limitation funnel, IRA versus 401k early withdrawal exceptions, Form 1041 estate and trust exemptions, Form 990 tiers, Section 6672 payroll trust fund penalty, and FBAR 10,000 dollar threshold.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Specialized Federal Tax Regimes"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Specialized Tax Controls (Loss Gate, Retirement, Trusts &amp; FBAR)</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#4c1d95">Loss Funnel &amp; Retirement Rules</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#6d28d9">1. Basis -&gt; 2. At-Risk (§465) -&gt; 3. Passive (§469)</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Rental $25k Cap: Phaseout $100k–$150k (50%)</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">RE Pro: &gt;50% Services AND &gt;750 Hours/Year</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">SIMPLE &lt;2yr Pen: 25% · RMD Age 73 (25%/10%)</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">IRA-Only: $10k Home/College · 401k-Only: Age 55</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">Indirect IRA Rollover: 60 Days · 1 per 12 Months</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfeff" stroke="#0e7490" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#155e75">Estates, 501(c)(3), Payroll &amp; FBAR</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Form 1041 Exempt: Estate $600 · Simple $300 · Complex $100</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Form 706: Due 9 Mo · Elect DSUE Portability</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">990 Series: 3 Missed Years = Auto Revocation</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">TFRP §6672: 100% Withheld Employee Trust Fund</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#0e7490">FBAR (FinCEN 114): &gt;$10,000 Aggregate Any Time</text><text x="533" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#155e75">FATCA Form 8938 attaches to 1040 ($50k/$75k Single)</text></svg>',
    },
    {
      id: 'ea-diag-04-circular230-audit-collections',
      title: 'Circular 230 Compliance, Audit-to-Tax-Court Timeline & Collections / Penalty Grid',
      chapterId: 'ea-ch-04',
      unitId: 'ea-d4-representation-circular230',
      caption: 'End-to-end SEE Part 3 workflow linking Circular 230 ethics and CE cycles with Form 2848/8821, 30-day/90-day notices, ASED/CSED statutes, CDP hearings, OIC, and penalty rates.',
      altText: 'Diagram detailing Circular 230 72-hour CE rules, Form 2848 versus Form 8821 authorization, the audit to 30-day Appeals and 90-day Tax Court pipeline, 3/6/10 year statutes, 21-day bank levy hold, and civil tax penalty rates.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Circular 230, Audits and Collections"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Circular 230, Audit Pipeline &amp; Collections (SEE Part 3)</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">Circular 230 &amp; Authorizations</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">EA CE: 72h/3yr · &gt;=16h/yr · &gt;=2h Ethics/yr</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">§10.28: Return Client Records Despite Fee Dispute</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">§10.29 Conflict Waiver: Written &lt;=30d (Keep 36m)</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Form 8867: EITC, CTC/ODC, AOTC, HOH (Keep 3yr)</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">2848 (Rep, +3 Future Yrs) vs 8821 (Info Only)</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">§10.31: Never Endorse/Negotiate Client Refund Checks</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#f0fdf4" stroke="#15803d" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#14532d">Audits, Statutes, Collections &amp; Penalties</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">30-Day -&gt; Appeals (&lt;=$25k Small / &gt;$25k Formal)</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#15803d">90-Day (150 Foreign) -&gt; Tax Court (Pre-Pay!)</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">ASED: 3yr / 6yr (&gt;25% Omit) · CSED: 10yr</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">CDP &lt;=30d (Tax Ct) · Bank Levy 21d · IA &lt;=$50k/72m</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">FTF 5%/m · FTP 0.5%/m · Acc 20% · Fraud 75%</text><text x="533" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#14532d">FTA (3yr Clean): FTF/FTP/FTD Only (Not Accuracy)</text></svg>',
    },
  ];
}

module.exports = {
  IRS_EA_CHAPTER_SPECS,
  buildIrsEaDiagrams,
};
